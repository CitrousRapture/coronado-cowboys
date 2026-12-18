// ============================================================
// PIT BOSS: 1986 CIC TABLETOP CONTROLLER & INTERACTIVE UI
// ============================================================
// Self-contained overlay mounted lazily from The Pit Hub corner button.
// Supports Solo vs Tactical AI and Server-Hosted Async Multiplayer via
// pitBossClient.js + server/pitServer.mjs.

import {
  PIT_BOSS_GRID,
  HEX_FACING_DIRS,
  normFacing,
  facingToRad,
  hexKey,
  hexToUnitPos,
  hexToPixel,
  computeFlightEnvelope,
  bearingBetweenHexes,
  getDeploymentZoneBounds
} from './pitBossHex.js';
import {
  PIT_BOSS_LOANER_CARDS,
  buildPitBossDatasheet,
  getDefaultLoanerSquad
} from './pitBossUnits.js';
import {
  createPitBossMatch,
  createCampaignMatch,
  getUnitEffectiveMoveLimits,
  computeAttackBreakdown,
  resolvePitBossTurn,
  movePieceInPlacement,
  applyPlacementPreset,
  commitPlacementPhase,
  isSurfaceShip,
  collectReplayEventBatch
} from './pitBossEngine.js';
import {
  PIT_BOSS_UI_ASSETS,
  PIT_BOSS_CAMPAIGN_MISSIONS,
  getNextCampaignMission,
  getContactVisibility,
  updateMatchFogOfWar,
  loadCampaignProgress,
  markCampaignMissionCleared
} from './pitBossCampaign.js';
import {
  PIT_UI_ASSETS,
  resolveCardArtAssets
} from '../pit/cardSchema.js';
import { computePitBossAiOrders } from './pitBossAi.js';
import {
  renderPitBossBoard,
  pickHexAtPixel,
  pixelToUnitPos,
  createCicPhosphorState,
  resetCicPhosphorState
} from './pitBossRenderer.js';
import {
  createCicRadarSettings,
  cycleRadarSetting,
  formatNtdsTrackNumber,
  classifyNtdsTrack
} from './pitBossRadarSymbology.js';
import {
  createOceanStageFx,
  resetOceanStageFx,
  renderPitBossOceanStage
} from './pitBossOceanStage.js';
import {
  createPitBossWarTable3D
} from './pitBossWarTable3d.js';
import {
  createPitBossCicAudio
} from '../audio/pitBossCicAudio.js';
import {
  listPitBossMatches,
  createPitBossAsyncMatch,
  joinPitBossAsyncMatch,
  fetchPitBossAsyncMatch,
  submitPitBossAsyncOrders
} from './pitBossClient.js';
import {
  computeSideFormations,
  computeLockedFlightEnvelope,
  computeRigidFormationTargets,
  formatFormationBonusSummary
} from './pitBossFormations.js';
import {
  renderHexKeyBadgeHtml,
  installHexKeyHoverPopover
} from './pitBossHexKeyUi.js';

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function twoD6ChancePct(tn) {
  const counts = { 2: 36, 3: 35, 4: 33, 5: 30, 6: 26, 7: 21, 8: 15, 9: 10, 10: 6, 11: 3, 12: 1 };
  const c = counts[Math.max(2, Math.min(12, Math.round(tn)))] || 1;
  return Math.round((c / 36) * 100);
}

function lerpAngleRad(a, b, t) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

export function createPitBossController({
  getVault,
  getPilotSession,
  getServerUrl,
  audio = null,
  onClose = null
} = {}) {
  let rootEl = null;
  let canvasEl = null;          // 1986 SPA-25G CIC Phosphor Scope canvas
  let ctx = null;
  let warTableCanvasEl = null;  // 3D Carved Admiralty War Table WebGL2 canvas
  let warTable3d = null;
  let warTableInitTried = false;
  let theaterCanvasEl = null;   // Fallback 2D Ocean Visual Theater (if WebGL unavailable)
  let theaterCtx = null;
  let miniCicCanvasEl = null;   // Live corner AN/SPS-67 radar minimap during Cinema Dip
  let miniCicCtx = null;
  let rafId = null;
  let lastCicLayout = null;
  let animTime = 0;
  let lastFrameTs = 0;
  let lastOceanIdleTs = 0;

  // Layered Theater Dip-Down, 3D War Table & Player-Side AN/SPS-67 CIC Radar controls
  let arenaViewMode = 'wartable'; // 'wartable' (3D Carved Admiralty Table) | 'radar' (SPA-25G CRT)
  let warTablePreset = 'diorama'; // 'diorama' (46 deg) | 'tactical' (78 deg)
  let lastDippedState = false;
  let peekOcean = false;
  let wideScope = false;
  let camAuto = true;
  const cicRadarSettings = createCicRadarSettings({
    phosphorMode: 'amber',
    persistence: 'long',
    hexGridMode: 'faint',
    ftcOn: false,
    fogOfWar: true
  });
  let lastHookTelemetryText = '';
  let replayHoldTimer = 0;
  let showcaseBroadcastEvent = null;
  let lastBroadcastSig = '';
  const cicAudio = createPitBossCicAudio(audio);
  const oceanFx = createOceanStageFx();
  const cicPhosphorState = createCicPhosphorState();

  function isWarTableReady() {
    return Boolean(warTable3d && warTable3d.isSupported && !warTable3d.disposed);
  }

  function ensureWarTableInitialized() {
    if (isWarTableReady()) return warTable3d;
    if (warTableInitTried || !warTableCanvasEl) return null;
    warTableInitTried = true;
    try {
      const inst = createPitBossWarTable3D(warTableCanvasEl, {
        preset: warTablePreset,
        autoCinema: false
      });
      if (inst && inst.isSupported) {
        warTable3d = inst;
        return warTable3d;
      }
      if (inst && typeof inst.dispose === 'function') inst.dispose();
    } catch (err) {
      console.warn('[PitBoss] 3D War Table WebGL init failed; falling back to SPA-25G 2D scope:', err);
    }
    arenaViewMode = 'radar';
    return null;
  }

  // View state: 'lobby' | 'board'
  let view = 'lobby';
  let setupFormat = '2v2';
  let setupTheme = 'pacific';
  let selectedSquadIds = [];
  let asyncMatches = [];
  let asyncLoading = false;
  let statusNotice = '';

  // Active match state
  let matchMode = 'ai'; // 'ai' | 'async'
  let asyncMatchCode = null;
  let playerSide = 'p1';
  let hasCommittedAsync = false;
  let opponentCommittedAsync = false;
  let matchState = null;

  // Plotting, Placement & CIC Scope Pan/Zoom state
  const cicViewport = { zoom: 1.0, panX: 0, panY: 0 };
  let isPanningCic = false;
  let panStartX = 0;
  let panStartY = 0;
  let panOrigX = 0;
  let panOrigY = 0;
  let panMovedDist = 0;
  let selectedPlacementPiece = null; // { kind: 'ship' | 'unit', id: string }
  let placementNotice = '';
  let selectedUnitId = null;
  let selectedEnvelope = null;
  let draftOrders = {};
  let queuedOpeningTurns = [];
  let hoverHex = null;
  let rulerAimMode = false;
  let activeRulerPreview = null;

  // Replay playback state (unit-space poses stay synced across BOTH boards!)
  let replayActive = false;
  let replayData = null;
  let replayBeforeUnits = null;
  let lastReplayBeforeUnits = null;
  let replayEventIdx = 0;
  let replayEventTimer = 0;
  let replayPoseNormByUnit = new Map();
  let replayBannerText = '';

  function getCandidateCards() {
    const vault = typeof getVault === 'function' ? getVault() : null;
    const vaultCards = (vault && Array.isArray(vault.cards)) ? vault.cards : [];
    const seen = new Set();
    const out = [];
    for (const c of vaultCards) {
      if (!c || !c.id || seen.has(c.id)) continue;
      seen.add(c.id);
      out.push({ card: c, source: 'VAULT', sheet: buildPitBossDatasheet(c) });
    }
    for (const c of PIT_BOSS_LOANER_CARDS) {
      if (seen.has(c.id)) continue;
      seen.add(c.id);
      out.push({ card: c, source: 'LOANER', sheet: buildPitBossDatasheet(c) });
    }
    return out;
  }

  function ensureDefaultSquadSelection() {
    const need = setupFormat === '1v1' ? 1 : (setupFormat === '4v4' ? 4 : 2);
    const pool = getCandidateCards();
    const valid = selectedSquadIds.filter((id) => pool.some((p) => p.card.id === id));
    selectedSquadIds = valid.slice(0, need);
    // Top up with diverse loaners / vault cards
    for (const item of pool) {
      if (selectedSquadIds.length >= need) break;
      if (!selectedSquadIds.includes(item.card.id)) {
        selectedSquadIds.push(item.card.id);
      }
    }
  }

  function getSelectedSquadCards() {
    ensureDefaultSquadSelection();
    const pool = getCandidateCards();
    const byId = new Map(pool.map((p) => [p.card.id, p.card]));
    const need = setupFormat === '1v1' ? 1 : (setupFormat === '4v4' ? 4 : 2);
    const chosen = selectedSquadIds.map((id) => byId.get(id)).filter(Boolean);
    if (chosen.length < need) {
      const defaults = getDefaultLoanerSquad(setupFormat, 'p1');
      while (chosen.length < need) chosen.push(defaults[chosen.length % defaults.length]);
    }
    return chosen.slice(0, need);
  }

  function getUnitFormationContext(unitId) {
    if (!matchState || !unitId) return { formations: null, bonus: null, pack: null, members: [], isLocked: false };
    const formations = computeSideFormations(matchState.units, playerSide);
    const bonus = formations.byUnitId.get(unitId) || null;
    const pack = bonus && bonus.packId
      ? (formations.packs.find((p) => p.packId === bonus.packId) || null)
      : null;
    const members = pack ? pack.members : [];
    const ord = draftOrders[unitId];
    const isLocked = Boolean(pack && members.length >= 2 && ord && ord.lockedFlightLeadId && pack.memberIds.includes(ord.lockedFlightLeadId));
    return { formations, bonus, pack, members, isLocked };
  }

  function propagateLockedFlightFromLead(leadUnit, chosenDest) {
    if (!matchState || !leadUnit || !chosenDest) return;
    const ctxInfo = getUnitFormationContext(leadUnit.id);
    if (!ctxInfo.pack || ctxInfo.members.length < 2) return;
    const leadOrd = draftOrders[leadUnit.id];
    if (!leadOrd) return;

    const rigid = chosenDest.formationTargets
      ? { valid: true, targetsByUnitId: chosenDest.formationTargets }
      : computeRigidFormationTargets(
        leadUnit,
        ctxInfo.members,
        chosenDest.col,
        chosenDest.row,
        chosenDest.facing,
        matchState.map.cols,
        matchState.map.rows
      );
    if (!rigid.valid) return;

    const leadPath = Array.isArray(chosenDest.path) && chosenDest.path.length > 0
      ? chosenDest.path
      : [{ col: chosenDest.col, row: chosenDest.row, facing: chosenDest.facing }];

    for (const m of ctxInfo.members) {
      const mOrd = draftOrders[m.id];
      const tgt = rigid.targetsByUnitId.get(m.id);
      if (!mOrd || !tgt) continue;
      const rigidPath = [];
      for (const sp of leadPath) {
        const sr = computeRigidFormationTargets(leadUnit, [m], sp.col, sp.row, sp.facing, matchState.map.cols, matchState.map.rows);
        if (sr.valid && sr.targetsByUnitId.has(m.id)) {
          const mp = sr.targetsByUnitId.get(m.id);
          rigidPath.push({ col: mp.col, row: mp.row, facing: mp.facing });
        }
      }
      if (rigidPath.length === 0) rigidPath.push({ col: m.col, row: m.row, facing: m.facing });
      const lastP = rigidPath[rigidPath.length - 1];
      if (lastP.col !== tgt.col || lastP.row !== tgt.row || lastP.facing !== tgt.facing) {
        rigidPath.push({ col: tgt.col, row: tgt.row, facing: tgt.facing });
      }
      mOrd.destCol = tgt.col;
      mOrd.destRow = tgt.row;
      mOrd.destFacing = tgt.facing;
      mOrd.steps = chosenDest.steps;
      mOrd.path = rigidPath;
      mOrd.altitude = leadOrd.altitude;
      mOrd.useAfterburner = leadOrd.useAfterburner;
      mOrd.lockedFlightLeadId = leadUnit.id;
    }
  }

  function toggleLockFlightForUnit(unit) {
    if (!matchState || !unit) return;
    const ctxInfo = getUnitFormationContext(unit.id);
    if (!ctxInfo.pack || ctxInfo.members.length < 2) return;

    if (ctxInfo.isLocked) {
      // Break Formation Lock across all pack members
      for (const m of ctxInfo.members) {
        if (draftOrders[m.id]) draftOrders[m.id].lockedFlightLeadId = null;
      }
      rebuildSelectedEnvelope();
      cicAudio.brassSwitch();
      if (audio && audio.click) audio.click();
      renderSidebar();
      return;
    }

    // Lock Flight with `unit` as Flight Lead
    const canBurnAll = ctxInfo.members.every((m) => m.abCooldown <= 0);
    const leadOrd = draftOrders[unit.id];
    const useAB = Boolean(leadOrd && leadOrd.useAfterburner && canBurnAll);
    for (const m of ctxInfo.members) {
      if (draftOrders[m.id]) {
        draftOrders[m.id].lockedFlightLeadId = unit.id;
        draftOrders[m.id].altitude = leadOrd ? leadOrd.altitude : unit.altitude;
        draftOrders[m.id].useAfterburner = useAB;
      }
    }
    rebuildSelectedEnvelope();
    cicAudio.radioSquelch();
    if (audio && audio.armed) audio.armed();
    renderSidebar();
  }

  let lastDraftMatchId = null;

  function initDraftOrdersForTurn() {
    // Snapshot previously locked flights within the same match so valid formations stay locked turn-to-turn
    const prevLockedByUnit = new Map();
    const sameMatch = Boolean(matchState && lastDraftMatchId && matchState.id === lastDraftMatchId);
    if (sameMatch && draftOrders && typeof draftOrders === 'object') {
      for (const [uid, ord] of Object.entries(draftOrders)) {
        if (ord && ord.lockedFlightLeadId) {
          prevLockedByUnit.set(uid, ord.lockedFlightLeadId);
        }
      }
    }

    draftOrders = {};
    rulerAimMode = false;
    activeRulerPreview = null;
    if (!matchState) {
      lastDraftMatchId = null;
      return;
    }
    lastDraftMatchId = matchState.id || null;

    const formations = computeSideFormations(matchState.units, playerSide);
    const friendlies = matchState.units.filter((u) => u.alive && u.side === playerSide);
    const hostiles = matchState.units.filter((u) => {
      if (!u.alive || u.side === playerSide) return false;
      return getContactVisibility(matchState, u, playerSide, cicRadarSettings).detected;
    });
    for (const u of friendlies) {
      const formBonus = formations.byUnitId.get(u.id) || null;
      const limits = getUnitEffectiveMoveLimits(u, false, formBonus);
      const env = computeFlightEnvelope({
        col: u.col,
        row: u.row,
        facing: u.facing,
        minMove: limits.minMove,
        maxMove: limits.maxMove,
        turnClicks: limits.turnClicks,
        cols: matchState.map.cols,
        rows: matchState.map.rows
      });
      // Default to clean forward move
      const all = Array.from(env.destinations.values());
      all.sort((a, b) => a.turnsUsed - b.turnsUsed || Math.abs(b.steps - Math.min(3, limits.maxMove)) - Math.abs(a.steps - Math.min(3, limits.maxMove)));
      const d0 = all[0] || { col: u.col, row: u.row, facing: u.facing, steps: 0, path: [{ col: u.col, row: u.row, facing: u.facing }] };
      const focus = hostiles[0] || null;

      draftOrders[u.id] = {
        unitId: u.id,
        useAfterburner: false,
        destCol: d0.col,
        destRow: d0.row,
        destFacing: d0.facing,
        steps: d0.steps,
        path: d0.path,
        altitude: u.altitude,
        weaponId: u.weapons[0] ? u.weapons[0].id : 'vulcan',
        targetUnitId: focus ? focus.id : null,
        autoFlare: true,
        useRulerSpecial: false,
        lockedFlightLeadId: null,
        rulerAngleRad: focus ? bearingBetweenHexes({ col: d0.col, row: d0.row }, focus) : facingToRad(d0.facing),
        rulerDistUnits: u.sheet.rulerSpecial ? u.sheet.rulerSpecial.rangeUnits * 0.72 : 3.5
      };
    }

    // Restore turn-to-turn Flight Lock for packs whose previously locked members remain linked
    if (prevLockedByUnit.size >= 2 && Array.isArray(formations.packs)) {
      for (const pack of formations.packs) {
        if (!pack || !Array.isArray(pack.members) || pack.members.length < 2) continue;
        const lockedMembers = pack.members.filter((m) => prevLockedByUnit.has(m.id));
        if (lockedMembers.length < 2) continue;
        const prevLeadId = prevLockedByUnit.get(lockedMembers[0].id);
        const leadUnit = pack.members.find((m) => m.id === prevLeadId) || pack.members[0];
        if (!leadUnit || !draftOrders[leadUnit.id]) continue;

        for (const m of pack.members) {
          if (draftOrders[m.id]) {
            draftOrders[m.id].lockedFlightLeadId = leadUnit.id;
            draftOrders[m.id].altitude = draftOrders[leadUnit.id].altitude;
            draftOrders[m.id].useAfterburner = false;
          }
        }
        const lockedEnv = computeLockedFlightEnvelope({
          leadUnit,
          memberUnits: pack.members,
          getLimitsFn: (unitItem, ab) => getUnitEffectiveMoveLimits(unitItem, ab, null),
          formationByUnitId: formations.byUnitId,
          useAfterburner: false,
          cols: matchState.map.cols,
          rows: matchState.map.rows
        });
        if (lockedEnv && lockedEnv.destinations.size > 0) {
          const allLocked = Array.from(lockedEnv.destinations.values());
          allLocked.sort((a, b) => a.turnsUsed - b.turnsUsed || b.steps - a.steps);
          propagateLockedFlightFromLead(leadUnit, allLocked[0]);
        }
      }
    }

    selectedUnitId = (selectedUnitId && friendlies.some((u) => u.id === selectedUnitId))
      ? selectedUnitId
      : (friendlies[0] ? friendlies[0].id : null);
    rebuildSelectedEnvelope();
  }

  function rebuildSelectedEnvelope() {
    selectedEnvelope = null;
    if (!matchState || !selectedUnitId) return;
    const u = matchState.units.find((x) => x.id === selectedUnitId && x.alive && x.side === playerSide);
    if (!u) return;
    const ord = draftOrders[u.id];
    const ctxInfo = getUnitFormationContext(u.id);

    // If selected unit belongs to a LOCKED flight, build the rigid-body locked flight envelope!
    if (ctxInfo.isLocked && ctxInfo.members.length >= 2) {
      // Promote currently selected pack member as interactive Flight Lead for intuitive plotting
      for (const m of ctxInfo.members) {
        if (draftOrders[m.id]) draftOrders[m.id].lockedFlightLeadId = u.id;
      }
      const canBurnAll = ctxInfo.members.every((m) => m.abCooldown <= 0);
      const useAB = Boolean(ord && ord.useAfterburner && canBurnAll);
      if (ord) ord.useAfterburner = useAB;
      selectedEnvelope = computeLockedFlightEnvelope({
        leadUnit: u,
        memberUnits: ctxInfo.members,
        getLimitsFn: (unitItem, ab) => getUnitEffectiveMoveLimits(unitItem, ab, null),
        formationByUnitId: ctxInfo.formations.byUnitId,
        useAfterburner: useAB,
        cols: matchState.map.cols,
        rows: matchState.map.rows
      });

      if (ord && selectedEnvelope && selectedEnvelope.destinations.size > 0) {
        let chosen = selectedEnvelope.destinations.get(`${ord.destCol},${ord.destRow},${ord.destFacing}`) || null;
        if (!chosen) {
          const sameHex = selectedEnvelope.byHex.get(hexKey(ord.destCol, ord.destRow));
          if (sameHex && sameHex[0]) {
            chosen = sameHex[0];
          } else {
            const all = Array.from(selectedEnvelope.destinations.values());
            all.sort((a, b) => a.turnsUsed - b.turnsUsed || b.steps - a.steps);
            chosen = all[0];
          }
        }
        if (chosen) {
          propagateLockedFlightFromLead(u, chosen);
        }
      }
      return;
    }

    const limits = getUnitEffectiveMoveLimits(u, Boolean(ord && ord.useAfterburner), ctxInfo.bonus);
    selectedEnvelope = computeFlightEnvelope({
      col: u.col,
      row: u.row,
      facing: u.facing,
      minMove: limits.minMove,
      maxMove: limits.maxMove,
      turnClicks: limits.turnClicks,
      cols: matchState.map.cols,
      rows: matchState.map.rows
    });

    // If current draft destination became invalid after toggling AB off, snap cleanly to nearest legal hex
    if (ord && !selectedEnvelope.destinations.has(`${ord.destCol},${ord.destRow},${ord.destFacing}`)) {
      const sameHex = selectedEnvelope.byHex.get(hexKey(ord.destCol, ord.destRow));
      const fallback = (sameHex && sameHex[0]) || Array.from(selectedEnvelope.destinations.values())[0];
      if (fallback) {
        ord.destCol = fallback.col;
        ord.destRow = fallback.row;
        ord.destFacing = fallback.facing;
        ord.steps = fallback.steps;
        ord.path = fallback.path;
      }
    }
  }

  function isDippedIntoTheater() {
    return view === 'board' && Boolean(replayActive || peekOcean);
  }

  function isPlacementPhase() {
    return Boolean(matchState && matchState.phase === 'placement' && matchState.status === 'active');
  }

  function initPlacementSelection() {
    placementNotice = '';
    if (!matchState) {
      selectedPlacementPiece = null;
      return;
    }
    const ships = (matchState.map && Array.isArray(matchState.map.ships) ? matchState.map.ships : [])
      .filter((s) => s.side === playerSide);
    if (ships.length > 0) {
      selectedPlacementPiece = { kind: 'ship', id: ships[0].id };
      return;
    }
    const unit = matchState.units.find((u) => u.alive && u.side === playerSide);
    selectedPlacementPiece = unit ? { kind: 'unit', id: unit.id } : null;
  }

  function setCicZoom(nextZoom, resetPanIfOne = true) {
    cicViewport.zoom = Math.max(1.0, Math.min(2.4, Math.round(nextZoom * 100) / 100));
    if (resetPanIfOne && cicViewport.zoom <= 1.01) {
      cicViewport.zoom = 1.0;
      cicViewport.panX = 0;
      cicViewport.panY = 0;
    }
    updateBoardChromeLabels();
  }

  function updateHookedTrackTelemetry() {
    if (!rootEl) return;
    const el = rootEl.querySelector('#pbHookedTrackTelemetry');
    const wtEl = rootEl.querySelector('#pbWarTableTelemetry');
    if (!el && !wtEl) return;
    if (!matchState || view !== 'board') {
      if (lastHookTelemetryText !== 'NO TRACK HOOKED') {
        lastHookTelemetryText = 'NO TRACK HOOKED';
        if (el) el.textContent = lastHookTelemetryText;
        if (wtEl) wtEl.textContent = lastHookTelemetryText;
      }
      return;
    }

    const allShips = (matchState.map && Array.isArray(matchState.map.ships))
      ? matchState.map.ships
      : ((matchState.map && Array.isArray(matchState.map.carriers)) ? matchState.map.carriers : []);

    const selOrd = selectedUnitId ? draftOrders[selectedUnitId] : null;
    const isVisibleTrack = (u) => {
      if (!u || !u.alive) return false;
      if (u.side === playerSide) return true;
      return getContactVisibility(matchState, u, playerSide, cicRadarSettings).detected;
    };
    const lockedHostile = (!isPlacementPhase() && selOrd && selOrd.targetUnitId)
      ? matchState.units.find((u) => u.id === selOrd.targetUnitId && isVisibleTrack(u))
      : null;
    const hoveredUnit = hoverHex
      ? matchState.units.find((u) => u.col === hoverHex.col && u.row === hoverHex.row && isVisibleTrack(u))
      : null;
    const hoveredShip = (!hoveredUnit && hoverHex)
      ? allShips.find((s) => s.col === hoverHex.col && s.row === hoverHex.row)
      : null;
    const selPlacement = isPlacementPhase() && selectedPlacementPiece
      ? (selectedPlacementPiece.kind === 'ship'
        ? allShips.find((s) => s.id === selectedPlacementPiece.id)
        : matchState.units.find((u) => u.id === selectedPlacementPiece.id && u.alive))
      : null;
    const selFriendly = selectedUnitId
      ? matchState.units.find((u) => u.id === selectedUnitId && u.alive)
      : null;

    const hooked = hoveredUnit || hoveredShip || lockedHostile || selPlacement || selFriendly;
    let text = 'LINK 11 STANDBY • HOVER OR LOCK CONTACT';
    if (hooked) {
      const ownCar = allShips.find((c) => c.side === playerSide && (c.radarHub || c.shipClass === 'carrier'))
        || allShips.find((c) => c.side === playerSide)
        || { col: playerSide === 'p2' ? 25 : 2, row: 9 };
      const origU = hexToUnitPos(ownCar.col, ownCar.row);
      const tgtU = hexToUnitPos(hooked.col, hooked.row);
      const dx = tgtU.x - origU.x;
      const dy = tgtU.y - origU.y;
      const distNm = (Math.hypot(dx, dy) * PIT_BOSS_GRID.nmPerHex).toFixed(1);
      const brgDeg = String(Math.round(((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360) % 360).padStart(3, '0');
      const isHostile = hooked.side !== playerSide;
      const visInfo = (hooked.sheet && isHostile)
        ? getContactVisibility(matchState, hooked, playerSide, cicRadarSettings)
        : { detected: true, identified: true };
      const isBogey = Boolean(hooked.sheet && isHostile && !visInfo.identified);

      if (cicRadarSettings.symbologyMode === 'raw' && isHostile) {
        text = cicRadarSettings.emissionMode === 'emcon'
          ? `ESM STROBE • BRG ${brgDeg}°T • PASSIVE DF • UNCORRELATED`
          : `RAW ECHO • BRG ${brgDeg}°T • ${distNm} NM • UNCORRELATED`;
      } else if (isBogey) {
        const tn = formatNtdsTrackNumber(hooked, playerSide);
        const altTag = hooked.altitude === 1 ? 'F20' : 'F01';
        text = `HOOK TN ${tn} • UNID RADAR BOGEY • ${altTag} • ${brgDeg}°T • ${distNm} NM • CLOSE TO ID`;
      } else {
        const tn = formatNtdsTrackNumber(hooked, playerSide);
        const cls = classifyNtdsTrack(hooked, playerSide);
        const clsLabel = cls === 'hostile_air'
          ? 'HOSTILE AIR'
          : (cls === 'friendly_air'
            ? 'FRIENDLY AIR'
            : (cls === 'hostile_surface'
              ? 'HOSTILE SRF'
              : (cls === 'friendly_surface' ? 'FRIENDLY SRF' : 'UNKNOWN/JAM')));
        const name = hooked.sheet ? hooked.sheet.callsign : (hooked.shortName || hooked.label || (isHostile ? 'RED CTF' : 'CVN-65'));
        const altTag = hooked.sheet ? (hooked.altitude === 1 ? 'F20' : 'F01') : 'SRF';
        text = `HOOK TN ${tn} • ${clsLabel} • ${name} • ${altTag} • ${brgDeg}°T • ${distNm} NM`;
      }
    }

    if (text !== lastHookTelemetryText) {
      lastHookTelemetryText = text;
      if (el) el.textContent = text;
      if (wtEl) wtEl.textContent = text;
    }
  }

  function updateBoardChromeLabels() {
    if (!rootEl) return;
    if (view === 'board' && arenaViewMode === 'wartable' && !isWarTableReady()) {
      ensureWarTableInitialized();
    }
    const wtReady = isWarTableReady();
    const effectiveMode = (arenaViewMode === 'wartable' && wtReady) ? 'wartable' : 'radar';
    const dipped = isDippedIntoTheater();
    const use3dCinema = Boolean(dipped && wtReady);
    const show3dCanvas = Boolean(view === 'board' && ((effectiveMode === 'wartable') || use3dCinema));

    const cicDeck = rootEl.querySelector('#pitBossCicDeck');
    const theaterHud = rootEl.querySelector('#pitBossTheaterHud');
    const theaterBadge = rootEl.querySelector('#pbTheaterBadge');
    const camBtn = rootEl.querySelector('#pbTheaterCamBtn');
    const returnBtn = rootEl.querySelector('#pbReturnToCicBtn');
    const theaterSkipBtn = rootEl.querySelector('#pbTheaterSkipBtn');
    const arenaModeBtn = rootEl.querySelector('#pbArenaModeBtn');
    const peekBtn = rootEl.querySelector('#pbPeekOceanBtn');
    const wideBtn = rootEl.querySelector('#pbWideScopeBtn');
    const sidebarEl = rootEl.querySelector('#pitBossSidebar');
    const radarBtn = rootEl.querySelector('#pbCicRadarToggleBtn');
    const spsStrip = rootEl.querySelector('#pbSps67ControlStrip');
    const wtStrip = rootEl.querySelector('#pbWarTableControlStrip');
    const wtDioramaBtn = rootEl.querySelector('#pbWtDioramaBtn');
    const wtTacticalBtn = rootEl.querySelector('#pbWtTacticalBtn');
    const wtGridBtn = rootEl.querySelector('#pbWtGridBtn');
    const wtFowBtn = rootEl.querySelector('#pbWtFowBtn');
    const emissionBtn = rootEl.querySelector('#pbRadarEmissionBtn');
    const decayBtn = rootEl.querySelector('#pbRadarDecayBtn');
    const clutterBtn = rootEl.querySelector('#pbRadarClutterBtn');
    const symBtn = rootEl.querySelector('#pbRadarSymBtn');
    const gridBtn = rootEl.querySelector('#pbRadarGridBtn');
    const ftcBtn = rootEl.querySelector('#pbRadarFtcBtn');
    const fowBtn = rootEl.querySelector('#pbRadarFowBtn');
    const zoomResetBtn = rootEl.querySelector('#pbZoomResetBtn');

    if (canvasEl) canvasEl.classList.toggle('hidden', show3dCanvas);
    if (warTableCanvasEl) warTableCanvasEl.classList.toggle('hidden', !show3dCanvas);
    if (spsStrip) spsStrip.classList.toggle('hidden', effectiveMode === 'wartable');
    if (wtStrip) wtStrip.classList.toggle('hidden', effectiveMode !== 'wartable');

    rootEl.classList.toggle('pb-cinema-dip-active', use3dCinema);
    if (cicDeck) {
      if (use3dCinema) {
        cicDeck.style.transform = 'translateY(0)';
        cicDeck.style.opacity = '1';
        cicDeck.style.pointerEvents = 'auto';
      } else {
        cicDeck.style.transform = dipped ? 'translateY(-104%)' : 'translateY(0)';
        cicDeck.style.opacity = dipped ? '0' : '1';
        cicDeck.style.pointerEvents = dipped ? 'none' : 'auto';
      }
    }
    if (wtReady && dipped !== lastDippedState) {
      lastDippedState = dipped;
      if (dipped) {
        warTable3d.setAutoCinema(camAuto);
        warTable3d.setCameraPreset(camAuto ? 'cinema' : 'diorama', false);
      } else {
        warTable3d.setAutoCinema(false);
        warTable3d.setCameraPreset(warTablePreset, false);
      }
    }

    if (theaterHud) {
      theaterHud.classList.toggle('hidden', !dipped);
    }
    if (theaterBadge) {
      theaterBadge.textContent = replayActive
        ? '🎬 ADMIRALTY WAR TABLE • LIVE CINEMA DIP'
        : (isPlacementPhase()
          ? '⚓ ADMIRALTY WAR TABLE • PRE-SORTIE FLEET INSPECTION'
          : '🌊 ADMIRALTY WAR TABLE • CINEMA DIP');
    }
    if (camBtn) {
      camBtn.textContent = camAuto ? 'CAM: CINEMA SWOOP' : 'CAM: TABLE WIDE';
    }
    if (theaterSkipBtn) {
      theaterSkipBtn.classList.toggle('hidden', !replayActive);
    }
    if (returnBtn) {
      returnBtn.classList.toggle('hidden', replayActive);
      returnBtn.textContent = effectiveMode === 'wartable' ? '▲ RETURN TO TABLE' : '▲ RETURN TO CIC';
    }
    if (arenaModeBtn) {
      arenaModeBtn.classList.toggle('hidden', view !== 'board' || !wtReady);
      if (effectiveMode === 'wartable') {
        arenaModeBtn.textContent = '❖ WAR TABLE 3D';
        arenaModeBtn.className = 'px-2.5 py-1.5 rounded bg-gradient-to-b from-[#6e3a0a] to-[#361804] hover:from-[#854910] hover:to-[#472006] border border-[#f5c76e] font-arcade text-[9px] font-black text-[#fff3c4] cursor-pointer whitespace-nowrap shadow-[0_0_12px_rgba(245,180,68,0.38)]';
      } else {
        arenaModeBtn.textContent = '◎ SPA-25G RADAR';
        arenaModeBtn.className = 'px-2.5 py-1.5 rounded bg-[#0c1a2e] hover:bg-[#142a48] border border-sky-400/75 font-arcade text-[9px] font-black text-sky-200 cursor-pointer whitespace-nowrap';
      }
    }
    if (peekBtn) {
      peekBtn.classList.toggle('hidden', view !== 'board');
      peekBtn.textContent = wtReady ? '🎬 CINEMA DIP' : '👁 PEEK OCEAN';
    }
    if (sidebarEl) {
      sidebarEl.classList.toggle('hidden', view !== 'board' || wideScope);
    }
    if (wideBtn) {
      if (wideScope) {
        wideBtn.textContent = '◫ SHOW PANEL';
        wideBtn.className = 'px-2.5 py-1.5 rounded bg-[#4a1800] hover:bg-[#662300] border border-[#ff9d00] font-arcade text-[9px] font-black text-[#fff275] cursor-pointer whitespace-nowrap shadow-[0_0_12px_rgba(255,118,0,0.40)]';
      } else {
        wideBtn.textContent = '◫ WIDE SCOPE';
        wideBtn.className = 'px-2.5 py-1.5 rounded bg-[#141210] hover:bg-[#24201b] border border-[#524739] font-arcade text-[9px] font-black text-[#ffd47a] cursor-pointer whitespace-nowrap';
      }
      wideBtn.classList.toggle('hidden', view !== 'board');
    }
    if (radarBtn) {
      const pMode = cicRadarSettings.phosphorMode;
      if (pMode === 'green') {
        radarBtn.textContent = '◎ P39 GREEN';
        radarBtn.className = 'px-2.5 py-1.5 rounded bg-[#04240d] hover:bg-[#073815] border border-[#22ff5a] font-arcade text-[9px] font-black text-[#c8ffad] cursor-pointer whitespace-nowrap shadow-[0_0_12px_rgba(34,255,90,0.34)]';
      } else if (pMode === 'amber') {
        radarBtn.textContent = '◎ P19 AMBER';
        radarBtn.className = 'px-2.5 py-1.5 rounded bg-[#4a1800] hover:bg-[#662300] border border-[#ff9d00] font-arcade text-[9px] font-black text-[#fff275] cursor-pointer whitespace-nowrap shadow-[0_0_12px_rgba(255,118,0,0.42)]';
      } else {
        radarBtn.textContent = '◎ NIGHT DIM';
        radarBtn.className = 'px-2.5 py-1.5 rounded bg-[#090e18] hover:bg-[#11192a] border border-slate-600/80 font-arcade text-[9px] font-black text-slate-400 cursor-pointer whitespace-nowrap';
      }
      radarBtn.classList.toggle('hidden', view !== 'board' || effectiveMode === 'wartable');
    }

    const baseSw = 'px-2 py-1 rounded border font-arcade text-[8px] font-black tracking-wider cursor-pointer whitespace-nowrap transition';
    const isAmber = cicRadarSettings.phosphorMode === 'amber';
    const litSw = isAmber
      ? `${baseSw} bg-[#4a1900] hover:bg-[#632200] border-[#ff9d00] text-[#fff275] shadow-[0_0_8px_rgba(255,110,0,0.35)]`
      : `${baseSw} bg-[#062a11] hover:bg-[#093d19] border-[#22ff5a]/85 text-[#c8ffad] shadow-[0_0_8px_rgba(34,255,90,0.28)]`;
    const brassLitSw = `${baseSw} bg-[#4d2605] hover:bg-[#663308] border-[#f5c76e] text-[#fff3c4] shadow-[0_0_8px_rgba(245,180,68,0.34)]`;
    const dimSw = `${baseSw} bg-[#141210] hover:bg-[#221e1a] border-[#423a30] text-[#c4b9a8]`;

    if (wtDioramaBtn) {
      wtDioramaBtn.className = warTablePreset === 'diorama' ? brassLitSw : dimSw;
    }
    if (wtTacticalBtn) {
      wtTacticalBtn.className = warTablePreset === 'tactical' ? brassLitSw : dimSw;
    }
    if (wtGridBtn) {
      const gm = cicRadarSettings.hexGridMode || 'faint';
      wtGridBtn.textContent = `GRID: ${gm.toUpperCase()}`;
      wtGridBtn.className = gm === 'on' ? brassLitSw : dimSw;
    }
    if (wtFowBtn) {
      const hasFow = Boolean(matchState && matchState.fogOfWarEnabled);
      wtFowBtn.classList.toggle('hidden', !hasFow);
      wtFowBtn.textContent = cicRadarSettings.fogOfWar ? 'FOW: LIVE' : 'FOW: OFF';
      wtFowBtn.className = cicRadarSettings.fogOfWar ? brassLitSw : dimSw;
    }

    if (gridBtn) {
      const gm = cicRadarSettings.hexGridMode || 'faint';
      gridBtn.textContent = `GRID: ${gm.toUpperCase()}`;
      gridBtn.className = gm === 'on' ? litSw : dimSw;
    }
    if (ftcBtn) {
      ftcBtn.textContent = cicRadarSettings.ftcOn ? 'FTC: ON' : 'FTC: OFF';
      ftcBtn.className = cicRadarSettings.ftcOn ? litSw : dimSw;
    }
    if (fowBtn) {
      const hasFow = Boolean(matchState && matchState.fogOfWarEnabled);
      fowBtn.classList.toggle('hidden', !hasFow);
      fowBtn.textContent = cicRadarSettings.fogOfWar ? 'FOW: LIVE' : 'FOW: OFF';
      fowBtn.className = cicRadarSettings.fogOfWar ? litSw : dimSw;
    }
    if (emissionBtn) {
      const em = cicRadarSettings.emissionMode;
      if (em === 'emcon') {
        emissionBtn.textContent = 'ANT: EMCON';
        emissionBtn.className = `${baseSw} bg-[#5a1400] hover:bg-[#751a00] border-[#ff521b] text-[#ffea78] shadow-[0_0_10px_rgba(255,82,27,0.40)]`;
      } else if (em === '30rpm') {
        emissionBtn.textContent = 'ANT: 30 RPM';
        emissionBtn.className = litSw;
      } else {
        emissionBtn.textContent = 'ANT: 15 RPM';
        emissionBtn.className = dimSw;
      }
    }
    if (decayBtn) {
      const dc = cicRadarSettings.persistence;
      decayBtn.textContent = `DECAY: ${dc.toUpperCase()}`;
      decayBtn.className = dc === 'long' ? litSw : dimSw;
    }
    if (clutterBtn) {
      const cl = cicRadarSettings.clutterGain;
      clutterBtn.textContent = `STC: ${cl.toUpperCase()}`;
      clutterBtn.className = cl === 'high' ? litSw : dimSw;
    }
    if (symBtn) {
      const sm = cicRadarSettings.symbologyMode;
      if (sm === 'ntds') {
        symBtn.textContent = 'SYM: NTDS';
        symBtn.className = litSw;
      } else if (sm === 'raw') {
        symBtn.textContent = 'SYM: RAW';
        symBtn.className = `${baseSw} bg-[#5a1400] hover:bg-[#751a00] border-[#ff5d1f] text-[#ffea78]`;
      } else {
        symBtn.textContent = 'SYM: HYBRID';
        symBtn.className = dimSw;
      }
    }
    if (zoomResetBtn) {
      zoomResetBtn.textContent = `${cicViewport.zoom.toFixed(1)}×`;
    }
    updateHookedTrackTelemetry();
  }

  function renderWegoBroadcastHtml(ev, fallbackText = '') {
    if (!ev && !fallbackText) return '';
    const actorId = (ev && (ev.attackerId || ev.unitId)) || null;
    const actorUnit = (actorId && matchState && Array.isArray(matchState.units))
      ? matchState.units.find((u) => u.id === actorId)
      : null;
    const isHostileActor = Boolean(actorUnit && actorUnit.side !== playerSide);
    const portraitSrc = (actorUnit && !isHostileActor)
      ? resolveCardArtAssets(actorUnit.card || {
        aircraftId: (actorUnit.sheet && actorUnit.sheet.aircraftId) || actorUnit.aircraftId || 'f14',
        rarity: (actorUnit.sheet && actorUnit.sheet.rarity) || 'topgun'
      }).portraitAsset
      : PIT_UI_ASSETS.squadronCrest;
    const beatTag = (ev && ev.beat) ? String(ev.beat).toUpperCase() : 'WEGO';
    const actorCallsign = (ev && ev.actorCallsign)
      || (actorUnit && actorUnit.sheet ? actorUnit.sheet.callsign : (isHostileActor ? 'RED AIR' : 'CVN-65 CIC'));
    const weaponTag = (ev && (ev.weaponLabel || ev.label)) ? String(ev.weaponLabel || ev.label).toUpperCase() : '';
    const text = (ev && ev.text) ? String(ev.text) : String(fallbackText || '');

    let diceHtml = '';
    if (ev && ev.roll && typeof ev.roll.total === 'number') {
      const d1 = Array.isArray(ev.roll.dice) ? ev.roll.dice[0] : Math.max(1, Math.min(6, Math.floor(ev.roll.total / 2)));
      const d2 = Array.isArray(ev.roll.dice) ? ev.roll.dice[1] : Math.max(1, Math.min(6, ev.roll.total - d1));
      const tnStr = typeof ev.tn === 'number' ? ` vs ${ev.tn}+` : '';
      let outcomeText = ev.hit ? `HIT -${ev.damage || 0} HP` : 'MISS';
      let outcomeCls = ev.hit ? 'text-[#fde047] border-amber-400/75 bg-[#361b04]' : 'text-slate-300 border-slate-600/75 bg-[#101624]';
      if (ev.flareSaved) {
        outcomeText = 'DECOYED';
        outcomeCls = 'text-sky-200 border-sky-400/70 bg-[#071c33]';
      } else if (ev.shipSunk) {
        outcomeText = 'WARSHIP SUNK!';
        outcomeCls = 'text-[#fff3c4] border-[#ff521b] bg-[#591105]';
      } else if (ev.splashed) {
        outcomeText = 'SPLASHED!';
        outcomeCls = 'text-[#fff3c4] border-[#f43f5e] bg-[#520a1c]';
      } else if (ev.shipOnFire && ev.hit) {
        outcomeText = `DECK FIRE -${ev.damage || 0}`;
        outcomeCls = 'text-[#ffcf87] border-[#ff7c1f] bg-[#4a1804]';
      }
      diceHtml = `
        <div class="flex items-center gap-1.5 pl-2.5 border-l border-amber-400/35 shrink-0">
          <span class="pb-wego-die font-arcade">${d1}</span>
          <span class="pb-wego-die font-arcade">${d2}</span>
          <span class="font-arcade text-[9.5px] font-black text-[#fff3c4] tabular-nums whitespace-nowrap">${ev.roll.total}${tnStr}</span>
          <span class="px-2 py-0.5 rounded border font-arcade text-[8.5px] font-black tracking-wider whitespace-nowrap ${outcomeCls}">${esc(outcomeText)}</span>
        </div>
      `;
    }

    return `
      <div class="flex items-center gap-2.5 min-w-0">
        <div class="pb-wego-portrait flex items-center justify-center ${isHostileActor ? 'border-rose-400/85 bg-[#2a070d]' : ''}">
          ${isHostileActor
            ? '<span class="font-arcade text-lg text-rose-400 drop-shadow">★</span>'
            : `<img src="${esc(portraitSrc)}" alt="${esc(actorCallsign)}" class="w-full h-full object-cover" />`}
        </div>
        <div class="min-w-0 flex-1 text-left">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="px-1.5 py-0.5 rounded bg-[#421c04] border border-amber-400/70 font-arcade text-[7.5px] font-black tracking-widest text-[#ffd47a]">${esc(beatTag)}</span>
            <span class="font-arcade text-[10px] font-black tracking-wider ${isHostileActor ? 'text-rose-300' : 'text-[#fff3c4]'}">${esc(actorCallsign)}</span>
            ${weaponTag ? `<span class="px-1.5 py-0.5 rounded bg-[#0c1a30] border border-sky-400/55 font-arcade text-[7.5px] font-black text-sky-200">${esc(weaponTag)}</span>` : ''}
          </div>
          <div class="font-mono text-[10px] text-amber-100/90 truncate mt-0.5">${esc(text)}</div>
        </div>
        ${diceHtml}
      </div>
    `;
  }

  function startReplayAnimation(beforeUnitsSnapshot, replay) {
    if (!replay || !Array.isArray(replay.events) || replay.events.length === 0) {
      replayActive = false;
      initDraftOrdersForTurn();
      updateBoardChromeLabels();
      renderSidebar();
      return;
    }
    peekOcean = false;
    showcaseBroadcastEvent = null;
    lastBroadcastSig = '';
    replayActive = true;
    replayHoldTimer = 0;
    replayData = replay;
    replayBeforeUnits = beforeUnitsSnapshot || matchState.units.map((u) => ({ ...u }));
    lastReplayBeforeUnits = replayBeforeUnits.map((u) => ({ ...u }));
    replayEventIdx = 0;
    replayEventTimer = 0;
    replayBannerText = `TURN ${replay.turn} • DIPPING INTO ADMIRALTY WAR TABLE...`;
    replayPoseNormByUnit = new Map();
    oceanFx.triggeredEventKey = null;

    // Seed initial normalized unit-space poses from pre-turn positions
    for (const u of replayBeforeUnits) {
      const up = hexToUnitPos(u.col, u.row);
      replayPoseNormByUnit.set(u.id, {
        col: u.col,
        row: u.row,
        ux: up.x,
        uy: up.y,
        facingRad: facingToRad(u.facing),
        altitude: u.altitude,
        hull: u.hull,
        alive: u.alive
      });
    }
    cicAudio.radioSquelch();
    if (audio && audio.click) audio.click();
    updateBoardChromeLabels();
    renderSidebar();
  }

  function finishReplayAnimation() {
    replayActive = false;
    replayHoldTimer = 0;
    replayData = null;
    replayBannerText = '';
    showcaseBroadcastEvent = null;
    lastBroadcastSig = '';
    oceanFx.triggeredEventKey = null;
    if (matchState && matchState.campaign && matchState.status === 'finished' && matchState.winnerSide === playerSide) {
      markCampaignMissionCleared(matchState.campaign.missionId);
    }
    initDraftOrdersForTurn();
    updateBoardChromeLabels();
    renderSidebar();
  }

  function getEventDurationSec(ev) {
    if (!ev) return 0.45;
    if (ev.type === 'initiative') return 0.90;
    if (ev.type === 'move') return Math.max(0.86, Math.min(1.55, ((ev.path && ev.path.length) || 2) * 0.27));
    if (ev.type === 'ruler_cone' || ev.type === 'ruler_line' || ev.type === 'ruler_circle' || ev.type === 'ruler_blink') return 1.24;
    if (ev.type === 'attack') return (ev.splashed || ev.shipSunk) ? 1.85 : (ev.hit ? 1.48 : 1.18);
    if (ev.type === 'time_trait') return 0.85;
    return 0.65;
  }

  function getCurrentReplayBatchInfo() {
    if (!replayActive || !replayData || !Array.isArray(replayData.events) || replayEventIdx >= replayData.events.length) {
      return { batch: [], leadEvent: null, nextIdx: replayEventIdx, isLockedFlightBatch: false, displayEvent: null, duration: 1 };
    }
    const info = collectReplayEventBatch(replayData.events, replayEventIdx);
    let duration = getEventDurationSec(info.displayEvent);
    if (info.isLockedFlightBatch && info.batch.length > 1) {
      for (const mv of info.batch) {
        duration = Math.max(duration, getEventDurationSec(mv));
      }
    }
    return { ...info, duration };
  }

  function stepReplay(dt) {
    if (!replayActive || !replayData) return;
    const evts = replayData.events;
    if (replayEventIdx >= evts.length) {
      // Brief 0.78s dramatic settle hold so the last explosion/2D6 dice callout finishes cleanly before CIC returns!
      replayHoldTimer += dt;
      if (replayHoldTimer >= 0.78) {
        finishReplayAnimation();
      }
      return;
    }
    const batchInfo = getCurrentReplayBatchInfo();
    const ev = batchInfo.displayEvent || evts[replayEventIdx];
    const batch = batchInfo.batch.length > 0 ? batchInfo.batch : [ev];
    const nextIdx = batchInfo.nextIdx > replayEventIdx ? batchInfo.nextIdx : (replayEventIdx + 1);
    const dur = batchInfo.duration;
    const prevTimer = replayEventTimer;
    const prevProg = Math.min(1, prevTimer / dur);
    replayEventTimer += dt;
    const prog = Math.min(1, replayEventTimer / dur);
    replayBannerText = `${ev.beat} • ${ev.text}`;

    // Phase 1 Audio: Beat onset / weapon launch / radar sweep / supersonic burst / 2D6 dice rattle
    if (prevTimer === 0) {
      if (ev.type === 'initiative') {
        cicAudio.radioSquelch();
      } else if (ev.type === 'move') {
        const anyBurn = batch.some((m) => Boolean(m && m.useAfterburner));
        const altShift = batch.find((m) => m && m.from && m.to && m.from.altitude !== m.to.altitude);
        if (batchInfo.isLockedFlightBatch) cicAudio.radioSquelch();
        if (audio && anyBurn && audio.afterburnerPulse) audio.afterburnerPulse();
        if (audio && altShift && audio.planeSwap) {
          audio.planeSwap(altShift.to.altitude === 1);
        }
      } else if (ev.type === 'ruler_cone') {
        cicAudio.radioSquelch();
        if (audio && audio.rwrLockWarn) audio.rwrLockWarn(0.70);
        if (audio && ev.affected && ev.affected.length > 0 && audio.armed) audio.armed();
      } else if (ev.type === 'ruler_line') {
        cicAudio.missileWhoosh();
        if (audio && ev.specialId === 'sonic_corridor' && audio.sonicBoom) audio.sonicBoom();
        else if (audio && ev.specialId === 'harpoon_salvo' && audio.phoenix) audio.phoenix();
        else if (audio && audio.vulcan) audio.vulcan();
      } else if (ev.type === 'ruler_circle') {
        cicAudio.fireballHit();
        if (audio && audio.explode) audio.explode(true);
      } else if (ev.type === 'ruler_blink') {
        if (audio && audio.a57SonicCone) audio.a57SonicCone();
      } else if (ev.type === 'time_trait') {
        cicAudio.brassSwitch();
        if (audio && (ev.traitId === 'swept_wing_snap' || ev.traitId === 'mach3_flash') && audio.sonicBoom) audio.sonicBoom();
        else if (audio && audio.armed) audio.armed();
      } else if (ev.type === 'attack') {
        cicAudio.diceRattle();
        if (ev.weaponKind === 'gun') {
          cicAudio.cannonBurst();
          if (audio && audio.vulcan) audio.vulcan();
        } else {
          cicAudio.missileWhoosh();
          if (audio && ev.weaponKind === 'ir_missile' && audio.foxTwo) audio.foxTwo();
          else if (audio && ev.weaponId === 'aim54' && audio.phoenix) audio.phoenix();
          else if (audio && audio.sparrow) audio.sparrow();
        }
      }
    }

    // Phase 2 Audio: Impact, chaff decoy save, crit crunch, warship sinking, or splashdown!
    if (prevProg < 0.48 && prog >= 0.48) {
      if (ev.type === 'attack') {
        if (ev.flareSaved) {
          if (audio && audio.chaff) audio.chaff();
        } else if (ev.shipSunk) {
          cicAudio.shipSinking();
          cicAudio.splashdownBoom();
          if (audio && audio.explode) audio.explode(true);
        } else if (ev.splashed) {
          cicAudio.fireballHit();
          cicAudio.splashdownBoom();
          if (audio && audio.explode) audio.explode(true);
          if (audio && audio.waterSplash) audio.waterSplash();
        } else if (ev.crit || ev.shipOnFire) {
          cicAudio.fireballHit();
          if (audio && audio.explode) audio.explode(false);
          if (audio && audio.wingCrunch) audio.wingCrunch(true);
        } else if (ev.hit) {
          cicAudio.fireballHit();
          if (audio && audio.hit) audio.hit(ev.weaponKind === 'gun' ? 'gun' : 'missile');
        } else if (audio && audio.ricochet) {
          audio.ricochet();
        }
      } else if (ev.type === 'burn') {
        cicAudio.fireballHit();
        if (audio && audio.explode) audio.explode(Boolean(ev.splashed));
      }
    }

    // Smoothly interpolate unit position(s) along curved hex spline in unit space (simultaneous for locked flights!)
    if (ev.type === 'move') {
      const easedProg = prog < 0.5
        ? 2 * prog * prog
        : 1 - Math.pow(-2 * prog + 2, 2) * 0.5;
      for (const mv of batch) {
        if (!mv || mv.type !== 'move') continue;
        const pose = replayPoseNormByUnit.get(mv.unitId);
        if (!pose) continue;
        if (Array.isArray(mv.path) && mv.path.length >= 2) {
          const segs = mv.path.length - 1;
          const f = easedProg * segs;
          const idx = Math.min(segs - 1, Math.floor(f));
          const localT = f - idx;
          const a = mv.path[idx];
          const b = mv.path[idx + 1];
          const uA = hexToUnitPos(a.col, a.row);
          const uB = hexToUnitPos(b.col, b.row);
          const nextUx = uA.x + (uB.x - uA.x) * localT;
          const nextUy = uA.y + (uB.y - uA.y) * localT;
          const dx = nextUx - pose.ux;
          const dy = nextUy - pose.uy;
          pose.ux = nextUx;
          pose.uy = nextUy;
          const desiredHeading = Math.hypot(dx, dy) > 0.002 ? Math.atan2(dy, dx) : facingToRad(b.facing);
          pose.facingRad = lerpAngleRad(pose.facingRad, desiredHeading, Math.min(1, dt * 11));
        }
        if (mv.to && prog >= 0.45) {
          pose.altitude = mv.to.altitude;
        }
        if (prog >= 0.99 && mv.to) {
          const uEnd = hexToUnitPos(mv.to.col, mv.to.row);
          pose.col = mv.to.col;
          pose.row = mv.to.row;
          pose.ux = uEnd.x;
          pose.uy = uEnd.y;
          pose.facingRad = facingToRad(mv.to.facing);
          pose.altitude = mv.to.altitude;
        }
      }
    } else if ((ev.type === 'time_trait' || ev.type === 'ruler_blink') && ev.to) {
      const pose = replayPoseNormByUnit.get(ev.unitId);
      if (pose) {
        const uTo = hexToUnitPos(ev.to.col, ev.to.row);
        if (ev.type === 'time_trait' && ev.from) {
          const uFrom = hexToUnitPos(ev.from.col, ev.from.row);
          pose.ux = uFrom.x + (uTo.x - uFrom.x) * prog;
          pose.uy = uFrom.y + (uTo.y - uFrom.y) * prog;
        } else {
          pose.ux = uTo.x;
          pose.uy = uTo.y;
        }
        pose.col = ev.to.col;
        pose.row = ev.to.row;
        pose.facingRad = lerpAngleRad(pose.facingRad, facingToRad(ev.to.facing), Math.min(1, dt * 12));
        pose.altitude = ev.to.altitude;
      }
    } else if ((ev.type === 'attack' || ev.type === 'burn') && prog >= 0.56) {
      const tId = ev.targetId || ev.unitId;
      const pose = replayPoseNormByUnit.get(tId);
      if (pose && Number.isFinite(ev.targetHullAfter)) {
        pose.hull = ev.targetHullAfter;
        if (ev.splashed) pose.alive = false;
      }
    }

    if (replayEventTimer >= dur) {
      replayEventIdx = nextIdx;
      replayEventTimer = 0;
    }
  }

  async function refreshAsyncMatchList() {
    const sess = typeof getPilotSession === 'function' ? getPilotSession() : null;
    if (!sess || !sess.token) {
      asyncMatches = [];
      renderLobby();
      return;
    }
    asyncLoading = true;
    renderLobby();
    const res = await listPitBossMatches(getServerUrl(), sess.token);
    asyncLoading = false;
    if (res && res.ok && Array.isArray(res.matches)) {
      asyncMatches = res.matches;
    }
    renderLobby();
  }

  function launchSoloAiMatch() {
    const p1Cards = getSelectedSquadCards();
    const p2Cards = getDefaultLoanerSquad(setupFormat, 'p2');
    const sess = typeof getPilotSession === 'function' ? getPilotSession() : null;
    const p1Name = (sess && sess.pilot && sess.pilot.callsign) ? `${sess.pilot.callsign} FLIGHT` : 'BLUE SQUADRON';
    matchMode = 'ai';
    asyncMatchCode = null;
    playerSide = 'p1';
    hasCommittedAsync = false;
    opponentCommittedAsync = false;
    queuedOpeningTurns = [];
    cicViewport.zoom = 1.0;
    cicViewport.panX = 0;
    cicViewport.panY = 0;
    matchState = createPitBossMatch({
      format: setupFormat,
      p1Cards,
      p2Cards,
      p1Name,
      p2Name: 'CIC TACTICAL AI',
      mapTheme: setupTheme,
      seed: Date.now() & 0x7fffffff,
      startInPlacement: true
    });
    view = 'board';
    replayActive = false;
    lastReplayBeforeUnits = null;
    lastDippedState = false;
    resetOceanStageFx(oceanFx);
    resetCicPhosphorState(cicPhosphorState);
    if (isWarTableReady()) {
      warTable3d.resetFx();
      warTable3d.setAutoCinema(false);
      warTable3d.setCameraPreset(warTablePreset, true);
    }
    initPlacementSelection();
    initDraftOrdersForTurn();
    updateShellVisibility();
    updateBoardChromeLabels();
    renderSidebar();
    startLoop();
  }

  function launchCampaignMission(missionId) {
    matchMode = 'ai';
    asyncMatchCode = null;
    playerSide = 'p1';
    hasCommittedAsync = false;
    opponentCommittedAsync = false;
    queuedOpeningTurns = [];
    cicViewport.zoom = 1.0;
    cicViewport.panX = 0;
    cicViewport.panY = 0;
    cicRadarSettings.fogOfWar = true;
    matchState = createCampaignMatch(missionId, {
      seed: Date.now() & 0x7fffffff,
      startInPlacement: false
    });
    updateMatchFogOfWar(matchState, cicRadarSettings);
    view = 'board';
    replayActive = false;
    lastReplayBeforeUnits = null;
    lastDippedState = false;
    resetOceanStageFx(oceanFx);
    resetCicPhosphorState(cicPhosphorState);
    if (isWarTableReady()) {
      warTable3d.resetFx();
      warTable3d.setAutoCinema(false);
      warTable3d.setCameraPreset(warTablePreset, true);
    }
    initDraftOrdersForTurn();
    updateShellVisibility();
    updateBoardChromeLabels();
    renderSidebar();
    startLoop();
    if (audio && audio.armed) audio.armed();
  }

  async function hostAsyncServerMatch() {
    const sess = typeof getPilotSession === 'function' ? getPilotSession() : null;
    if (!sess || !sess.token) {
      statusNotice = 'Sign in to a Pilot Account in The Pit Hub to host server async matches.';
      renderLobby();
      return;
    }
    statusNotice = 'Creating async match on Pit Server...';
    renderLobby();
    const res = await createPitBossAsyncMatch(getServerUrl(), sess.token, {
      format: setupFormat,
      mapTheme: setupTheme,
      cards: getSelectedSquadCards()
    });
    if (!res || !res.ok) {
      statusNotice = `Server error: ${(res && res.error) || 'Could not reach Pit Server'}`;
      renderLobby();
      return;
    }
    statusNotice = `Created Match ${res.matchCode}! Share this code with your friend to join.`;
    await openAsyncMatch(res.matchCode);
  }

  async function joinAsyncServerMatch(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) {
      statusNotice = 'Enter a 6-character Match Code first.';
      renderLobby();
      return;
    }
    const sess = typeof getPilotSession === 'function' ? getPilotSession() : null;
    if (!sess || !sess.token) {
      statusNotice = 'Sign in to a Pilot Account in The Pit Hub to join server async matches.';
      renderLobby();
      return;
    }
    statusNotice = `Joining Match ${code}...`;
    renderLobby();
    const res = await joinPitBossAsyncMatch(getServerUrl(), sess.token, code, {
      cards: getSelectedSquadCards()
    });
    if (!res || !res.ok) {
      statusNotice = `Join failed: ${(res && res.error) || 'Invalid match code'}`;
      renderLobby();
      return;
    }
    await openAsyncMatch(res.matchCode || code);
  }

  async function openAsyncMatch(code) {
    const sess = typeof getPilotSession === 'function' ? getPilotSession() : null;
    if (!sess || !sess.token) return;
    const res = await fetchPitBossAsyncMatch(getServerUrl(), sess.token, code);
    if (!res || !res.ok || !res.match) {
      statusNotice = `Could not load match ${code}: ${(res && res.error) || 'Not found'}`;
      renderLobby();
      return;
    }
    matchMode = 'async';
    asyncMatchCode = res.matchCode || code;
    playerSide = res.yourSide || 'p1';
    hasCommittedAsync = Boolean(res.hasCommittedOrders);
    opponentCommittedAsync = Boolean(res.opponentCommitted);
    matchState = res.match;
    view = 'board';
    replayActive = false;
    lastReplayBeforeUnits = null;
    lastDippedState = false;
    resetOceanStageFx(oceanFx);
    resetCicPhosphorState(cicPhosphorState);
    if (isWarTableReady()) {
      warTable3d.resetFx();
      warTable3d.setAutoCinema(false);
      warTable3d.setCameraPreset(warTablePreset, true);
    }
    initDraftOrdersForTurn();
    updateShellVisibility();
    updateBoardChromeLabels();
    renderSidebar();
    startLoop();
  }

  async function commitCurrentTurnOrders() {
    if (!matchState || matchState.status !== 'active' || replayActive) return;

    const payload = {
      side: playerSide,
      turn: matchState.turn,
      units: draftOrders,
      queuedTurns: queuedOpeningTurns
    };

    if (matchMode === 'ai') {
      const beforeSnap = matchState.units.map((u) => ({ ...u }));
      const aiOrd = computePitBossAiOrders(matchState, 'p2');
      const { nextState, replay } = resolvePitBossTurn(matchState, payload, aiOrd);
      matchState = nextState;
      queuedOpeningTurns = [];
      startReplayAnimation(beforeSnap, replay);
      return;
    }

    // Server-hosted async order submission
    const sess = typeof getPilotSession === 'function' ? getPilotSession() : null;
    if (!sess || !sess.token || !asyncMatchCode) return;
    const beforeSnap = matchState.units.map((u) => ({ ...u }));
    hasCommittedAsync = true;
    renderSidebar();

    const res = await submitPitBossAsyncOrders(getServerUrl(), sess.token, asyncMatchCode, payload);
    if (!res || !res.ok) {
      hasCommittedAsync = false;
      statusNotice = `Submit failed: ${(res && res.error) || 'Server error'}`;
      renderSidebar();
      return;
    }

    matchState = res.match;
    hasCommittedAsync = Boolean(res.hasCommittedOrders);
    opponentCommittedAsync = Boolean(res.opponentCommitted);
    queuedOpeningTurns = [];
    if (res.resolved && res.lastReplay) {
      startReplayAnimation(beforeSnap, res.lastReplay);
    } else {
      renderSidebar();
    }
  }

  function applyBoardHexHover(pickedHex, curU) {
    if (!matchState || replayActive) return;
    hoverHex = pickedHex;
    updateHookedTrackTelemetry();

    if (rulerAimMode && selectedUnitId && curU) {
      const u = matchState.units.find((x) => x.id === selectedUnitId && x.alive);
      const ord = u && draftOrders[u.id];
      if (u && ord && u.sheet.rulerSpecial) {
        const sp = u.sheet.rulerSpecial;
        const isBeat0 = sp.id === 'aps138_paint_cone' || sp.id === 'alq99_jam_cone';
        const oCol = isBeat0 ? u.col : ord.destCol;
        const oRow = isBeat0 ? u.row : ord.destRow;
        const origU = hexToUnitPos(oCol, oRow);
        const dx = curU.x - origU.x;
        const dy = curU.y - origU.y;
        const ang = Math.atan2(dy, dx);
        const dist = Math.max(0.8, Math.min(sp.rangeUnits, Math.hypot(dx, dy)));
        activeRulerPreview = {
          originCol: oCol,
          originRow: oRow,
          kind: sp.kind,
          specialId: sp.id,
          label: sp.name,
          angleRad: ang,
          distUnits: dist,
          rangeUnits: sp.rangeUnits,
          halfWidthUnits: sp.halfWidthUnits,
          halfAngleDeg: sp.halfAngleDeg,
          radiusUnits: sp.radiusUnits
        };
      }
    }
  }

  function handleBoardPointerMove(e, targetCanvas, targetLayout) {
    if (!targetCanvas || !targetLayout || !matchState || replayActive) return;
    const rect = targetCanvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    applyBoardHexHover(pickHexAtPixel(px, py, targetLayout), pixelToUnitPos(px, py, targetLayout));
  }

  function handleWarTablePointerMove(e) {
    if (!isWarTableReady() || !matchState || replayActive || isDippedIntoTheater()) return;
    const hit = warTable3d.pickHexAtClient(e.clientX, e.clientY);
    const picked = (hit && hit.inBounds) ? { col: hit.col, row: hit.row } : null;
    const curU = hit ? { x: hit.ux, y: hit.uy } : null;
    applyBoardHexHover(picked, curU);
  }

  function lockDeploymentAndStartCombat() {
    if (!matchState || !isPlacementPhase()) return;
    commitPlacementPhase(matchState, playerSide);
    placementNotice = '';
    initDraftOrdersForTurn();
    if (audio && audio.armed) audio.armed();
    updateBoardChromeLabels();
    renderSidebar();
  }

  function applyBoardHexClick(clickedHex) {
    if (!matchState || replayActive) return;
    if (matchMode === 'async' && hasCommittedAsync) return;

    // 0. Pre-Match Task Force Placement Mode (reposition Ships & Aircraft inside Deployment Zone!)
    if (isPlacementPhase()) {
      if (!clickedHex) return;

      const ownShips = (matchState.map && Array.isArray(matchState.map.ships) ? matchState.map.ships : [])
        .filter((s) => s.side === playerSide);
      const shipHere = ownShips.find((s) => s.col === clickedHex.col && s.row === clickedHex.row);
      const unitHere = matchState.units.find(
        (u) => u.alive && u.side === playerSide && u.col === clickedHex.col && u.row === clickedHex.row
      );

      // Clicking a friendly ship or aircraft selects it (if both occupy same hex, toggle between them!)
      if (shipHere && unitHere) {
        const pickUnit = selectedPlacementPiece && selectedPlacementPiece.kind === 'ship' && selectedPlacementPiece.id === shipHere.id;
        selectedPlacementPiece = pickUnit
          ? { kind: 'unit', id: unitHere.id }
          : { kind: 'ship', id: shipHere.id };
        placementNotice = '';
        if (audio && audio.click) audio.click();
        renderSidebar();
        return;
      }
      if (shipHere && (!selectedPlacementPiece || selectedPlacementPiece.kind !== 'ship' || selectedPlacementPiece.id !== shipHere.id)) {
        selectedPlacementPiece = { kind: 'ship', id: shipHere.id };
        placementNotice = '';
        if (audio && audio.click) audio.click();
        renderSidebar();
        return;
      }
      if (unitHere && (!selectedPlacementPiece || selectedPlacementPiece.kind !== 'unit' || selectedPlacementPiece.id !== unitHere.id)) {
        selectedPlacementPiece = { kind: 'unit', id: unitHere.id };
        placementNotice = '';
        if (audio && audio.click) audio.click();
        renderSidebar();
        return;
      }

      // Otherwise move the selected piece to the clicked deployment hex!
      if (selectedPlacementPiece) {
        const res = movePieceInPlacement(matchState, playerSide, {
          pieceKind: selectedPlacementPiece.kind,
          pieceId: selectedPlacementPiece.id,
          col: clickedHex.col,
          row: clickedHex.row
        });
        if (res.ok) {
          placementNotice = '';
          if (selectedPlacementPiece.kind === 'ship' && res.piece && res.piece.radarHub) {
            resetCicPhosphorState(cicPhosphorState);
          }
          if (audio && audio.click) audio.click();
        } else {
          const z = getDeploymentZoneBounds(matchState.map, playerSide);
          if (res.reason === 'ship_blocked_by_island') {
            placementNotice = 'Surface ships require open water (cannot park on islands/shoals).';
          } else if (res.reason === 'outside_deployment_zone') {
            placementNotice = `Stay inside your Deployment Zone (Cols ${z.minCol}..${z.maxCol}).`;
          } else if (res.reason === 'hex_occupied_by_ship') {
            placementNotice = 'Hex already occupied by another Task Force vessel.';
          } else if (res.reason === 'hex_occupied_by_unit') {
            placementNotice = 'Hex already occupied by another friendly aircraft.';
          } else {
            placementNotice = 'Invalid placement hex.';
          }
        }
        renderSidebar();
      }
      return;
    }

    // 1. If actively aiming Free-Ruler Special, click pins the angle & distance!
    if (rulerAimMode && selectedUnitId && activeRulerPreview) {
      const ord = draftOrders[selectedUnitId];
      if (ord) {
        ord.useRulerSpecial = true;
        ord.rulerAngleRad = activeRulerPreview.angleRad;
        ord.rulerDistUnits = activeRulerPreview.distUnits;
      }
      rulerAimMode = false;
      activeRulerPreview = null;
      if (audio && audio.armed) audio.armed();
      renderSidebar();
      return;
    }

    if (!clickedHex) return;

    // 2. Clicking a friendly unit selects it
    const friendlyHere = matchState.units.find((u) => u.alive && u.side === playerSide && u.col === clickedHex.col && u.row === clickedHex.row);
    if (friendlyHere && friendlyHere.id !== selectedUnitId) {
      selectedUnitId = friendlyHere.id;
      rulerAimMode = false;
      activeRulerPreview = null;
      rebuildSelectedEnvelope();
      if (audio && audio.click) audio.click();
      renderSidebar();
      return;
    }

    // 3. Clicking a spotted enemy unit (Identified or Radar Bogey) or enemy surface warship locks it as primary target
    const enemyHere = matchState.units.find((u) => {
      if (!u.alive || u.side === playerSide || u.col !== clickedHex.col || u.row !== clickedHex.row) return false;
      return getContactVisibility(matchState, u, playerSide, cicRadarSettings).detected;
    });
    if (enemyHere && selectedUnitId && draftOrders[selectedUnitId]) {
      draftOrders[selectedUnitId].targetUnitId = enemyHere.id;
      cicAudio.radioSquelch();
      if (audio && audio.armed) audio.armed();
      renderSidebar();
      return;
    }

    const enemyShipHere = (matchState.map && Array.isArray(matchState.map.ships) ? matchState.map.ships : []).find(
      (s) => s.alive !== false && s.side !== playerSide && s.col === clickedHex.col && s.row === clickedHex.row
    );
    if (enemyShipHere && selectedUnitId && draftOrders[selectedUnitId]) {
      draftOrders[selectedUnitId].targetUnitId = enemyShipHere.id;
      cicAudio.radioSquelch();
      if (audio && audio.armed) audio.armed();
      renderSidebar();
      return;
    }

    // 4. Clicking a reachable hex inside selected unit's flight envelope plots its curved path (re-click pivots nose!)
    if (selectedUnitId && selectedEnvelope && draftOrders[selectedUnitId]) {
      const list = selectedEnvelope.byHex.get(hexKey(clickedHex.col, clickedHex.row));
      if (list && list.length > 0) {
        const ord = draftOrders[selectedUnitId];
        let chosen = null;
        if (ord.destCol === clickedHex.col && ord.destRow === clickedHex.row) {
          const curIdx = list.findIndex((item) => item.facing === ord.destFacing);
          const pickIdx = curIdx >= 0 ? (curIdx + 1) % list.length : 0;
          chosen = list[pickIdx];
        } else {
          chosen = list.find((item) => (item.finalPivot || 0) === 0) || list[0];
        }
        const ctxInfo = getUnitFormationContext(selectedUnitId);
        if (ctxInfo.isLocked) {
          const leadUnit = matchState.units.find((x) => x.id === selectedUnitId && x.alive);
          propagateLockedFlightFromLead(leadUnit, chosen);
        } else {
          ord.destCol = chosen.col;
          ord.destRow = chosen.row;
          ord.destFacing = chosen.facing;
          ord.steps = chosen.steps;
          ord.path = chosen.path;
        }
        if (audio && audio.click) audio.click();
        renderSidebar();
      }
    }
  }

  function handleBoardClick(e, targetCanvas, targetLayout) {
    if (!targetCanvas || !targetLayout || !matchState || replayActive) return;
    if (panMovedDist > 7) return; // Ignore click immediately after a pan drag
    const rect = targetCanvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    applyBoardHexClick(pickHexAtPixel(px, py, targetLayout));
  }

  function handleWarTableClick(e) {
    if (!isWarTableReady() || !matchState || replayActive || isDippedIntoTheater()) return;
    if (warTable3d.wasCameraDragged()) return;
    const hit = warTable3d.pickHexAtClient(e.clientX, e.clientY);
    applyBoardHexClick((hit && hit.inBounds) ? { col: hit.col, row: hit.row } : null);
  }

  function cycleSelectedFacing(delta) {
    if (isPlacementPhase() && selectedPlacementPiece && matchState) {
      const ships = (matchState.map && Array.isArray(matchState.map.ships)) ? matchState.map.ships : [];
      const piece = selectedPlacementPiece.kind === 'ship'
        ? ships.find((s) => s.id === selectedPlacementPiece.id && s.side === playerSide)
        : matchState.units.find((u) => u.id === selectedPlacementPiece.id && u.side === playerSide && u.alive);
      if (!piece) return;
      movePieceInPlacement(matchState, playerSide, {
        pieceKind: selectedPlacementPiece.kind,
        pieceId: selectedPlacementPiece.id,
        facing: normFacing((piece.facing || 0) + delta)
      });
      if (audio && audio.click) audio.click();
      renderSidebar();
      return;
    }
    if (!selectedUnitId || !selectedEnvelope || !draftOrders[selectedUnitId]) return;
    const ord = draftOrders[selectedUnitId];
    const list = selectedEnvelope.byHex.get(hexKey(ord.destCol, ord.destRow));
    if (!list || list.length <= 1) return;

    // Step smoothly in true CCW (delta < 0) or CW (delta > 0) direction around the 6 hex edges
    const step = delta >= 0 ? 1 : -1;
    let chosen = null;
    for (let k = 1; k <= 5; k++) {
      const candFacing = normFacing(ord.destFacing + step * k);
      const hit = list.find((x) => x.facing === candFacing);
      if (hit) {
        chosen = hit;
        break;
      }
    }
    if (!chosen) return;
    const ctxInfo = getUnitFormationContext(selectedUnitId);
    if (ctxInfo.isLocked) {
      const leadUnit = matchState.units.find((x) => x.id === selectedUnitId && x.alive);
      propagateLockedFlightFromLead(leadUnit, chosen);
    } else {
      ord.destFacing = chosen.facing;
      ord.path = chosen.path;
    }
    if (audio && audio.click) audio.click();
    renderSidebar();
  }

  function renderLobby() {
    if (!rootEl) return;
    const host = rootEl.querySelector('#pitBossLobbyPanel');
    if (!host) return;
    ensureDefaultSquadSelection();
    const pool = getCandidateCards();
    const need = setupFormat === '1v1' ? 1 : (setupFormat === '4v4' ? 4 : 2);
    const chosenItems = pool.filter((p) => selectedSquadIds.includes(p.card.id));
    const totalBV = chosenItems.reduce((s, p) => s + p.sheet.bv, 0);
    const sess = typeof getPilotSession === 'function' ? getPilotSession() : null;
    const campProg = loadCampaignProgress();
    const clearedSet = new Set(campProg.clearedIds || []);

    const campaignCardsHtml = PIT_BOSS_CAMPAIGN_MISSIONS.map((m) => {
      const cleared = clearedSet.has(m.id);
      const artUrl = m.artAsset || PIT_BOSS_UI_ASSETS.op01Art;
      return `
        <div class="pb-campaign-card ${cleared ? 'is-cleared' : ''} p-3 flex flex-col justify-between gap-2.5">
          <span class="pit-binder-corner pit-binder-corner-tl" aria-hidden="true"></span>
          <span class="pit-binder-corner pit-binder-corner-tr" aria-hidden="true"></span>
          <span class="pit-binder-corner pit-binder-corner-bl" aria-hidden="true"></span>
          <span class="pit-binder-corner pit-binder-corner-br" aria-hidden="true"></span>

          <div class="relative z-10">
            <div class="flex items-center justify-between gap-1.5 mb-1.5">
              <span class="px-2 py-0.5 rounded bg-[#2d1002] border border-[#ff9d00]/80 font-arcade text-[8px] font-black text-[#fff078] tracking-widest">${esc(m.code)} • 96 NM FOW</span>
              ${cleared
                ? '<span class="px-1.5 py-0.5 rounded bg-[#052911] border border-[#36ff70] font-arcade text-[8px] font-black text-[#9effb9]">✓ CLEARED</span>'
                : `<span class="font-arcade text-[7.5px] font-bold text-[#ffbe76]">${m.p1Units.length}v${m.p2Units.length} • ${m.maxTurns}T</span>`}
            </div>

            <!-- Die-Cut Painted 1986 Cold War Operation Art Window -->
            <div class="pb-campaign-art-window w-full flex items-end p-2 mb-2" style="background-image: linear-gradient(180deg, rgba(6, 10, 20, 0.10) 0%, rgba(6, 10, 20, 0.35) 55%, rgba(6, 10, 20, 0.92) 100%), url('${esc(artUrl)}');">
              <div class="font-stencil text-base sm:text-lg topgun-chrome tracking-wide leading-none drop-shadow">${esc(m.title)}</div>
            </div>

            <div class="text-[10px] text-[#ffcf8c] font-semibold leading-snug">${esc(m.subtitle)}</div>
            <div class="text-[9.5px] text-amber-100/80 leading-snug mt-1">${esc(m.briefing)}</div>
            <div class="mt-1.5 px-2 py-1 rounded bg-[#080402]/90 border border-[#ff8c00]/35 font-mono text-[8.5px] text-[#ffd47a]">${esc(m.matchupSummary)}</div>
          </div>
          <button type="button" data-pb-campaign="${esc(m.id)}" class="pb-campaign-launch-btn relative z-10 w-full py-2 px-2.5 rounded-md font-arcade text-[9.5px] font-black tracking-wider cursor-pointer">
            ${cleared ? `↻ REPLAY ${esc(m.code)}` : `▶ LAUNCH ${esc(m.code)}`}
          </button>
        </div>
      `;
    }).join('');

    host.innerHTML = `
      <div class="flex flex-col gap-3 h-full overflow-y-auto pr-1">
        <!-- 3-MISSION 1986 USN vs SOVIET NAVY SINGLE-PLAYER CAMPAIGN -->
        <div class="pb-campaign-bay shrink-0 p-3" style="background-image: linear-gradient(180deg, rgba(16, 10, 6, 0.86) 0%, rgba(7, 5, 4, 0.94) 100%), url('${esc(PIT_BOSS_UI_ASSETS.cicConsolePanel)}');">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div>
              <div class="font-arcade text-[9.5px] font-black tracking-widest text-[#ffba49]">★ 1986 NORTH ATLANTIC CAMPAIGN // USN vs SOVIET NAVY (${clearedSet.size}/3 CLEARED)</div>
              <div class="text-[10.5px] text-amber-100/85">Expanded 48×32 (96 NM) ocean theaters with live Visual + Radar Fog of War, persistent contact ID, permanent ship signatures, and P19 Amber / P39 Green CRT scope.</div>
            </div>
            <span class="pit-stat-plate pit-stat-plate-dust font-arcade text-[9px] font-black text-[#fff275] whitespace-nowrap">SOLO CAMPAIGN</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            ${campaignCardsHtml}
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        <div class="lg:col-span-7 flex flex-col gap-3">
          <div class="pb-console-module p-3.5" style="background-image: linear-gradient(180deg, rgba(8, 15, 28, 0.88) 0%, rgba(4, 9, 18, 0.96) 100%), url('${esc(PIT_BOSS_UI_ASSETS.cicConsolePanel)}');">
            <span class="pit-binder-corner pit-binder-corner-tl" aria-hidden="true"></span>
            <span class="pit-binder-corner pit-binder-corner-tr" aria-hidden="true"></span>
            <span class="pit-binder-corner pit-binder-corner-bl" aria-hidden="true"></span>
            <span class="pit-binder-corner pit-binder-corner-br" aria-hidden="true"></span>

            <div class="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <div class="font-arcade text-[9.5px] font-black tracking-widest text-[#ffba49]">CIC AIR TASKING ORDER // SORTIE CONFIG</div>
                <div class="text-[11px] text-slate-300">AN/SPS-67 tactical plotting + Hex-Edge Formations + BattleTech 2D6 checks (zero-risk).</div>
              </div>
              <span class="pit-stat-plate pit-stat-plate-dust font-arcade text-[10px] font-black text-[#ffd28a] tabular-nums">SQUAD ${totalBV} BV</span>
            </div>

            <div class="relative z-10 grid grid-cols-3 gap-2 mb-2.5">
              ${['1v1', '2v2', '4v4'].map((f) => `
                <button type="button" data-pb-format="${f}" class="pb-format-btn ${setupFormat === f ? 'is-active' : ''}">${f.toUpperCase()} ${f === '1v1' ? 'DUEL' : (f === '2v2' ? 'ELEMENT' : 'SQUADRON')}</button>
              `).join('')}
            </div>

            <div class="relative z-10 grid grid-cols-2 gap-2 mb-3">
              ${[
                { id: 'pacific', label: 'INDIAN OCEAN • CHART 86-A' },
                { id: 'hormuz', label: 'STRAIT OF HORMUZ • CHART 86-B' }
              ].map((t) => `
                <button type="button" data-pb-theme="${t.id}" class="py-1.5 px-2.5 rounded-md font-arcade text-[9px] font-black border cursor-pointer transition ${
                  setupTheme === t.id
                    ? 'bg-[#092044] border-sky-400/85 text-sky-100 shadow-[0_0_12px_rgba(56,189,248,0.22)]'
                    : 'bg-[#090e1a]/90 border-slate-700/80 text-slate-400 hover:text-amber-200 hover:border-amber-400/50'
                }">${t.label}</button>
              `).join('')}
            </div>

            <div class="relative z-10 font-arcade text-[9px] font-black tracking-widest text-[#7be89c] mb-2">
              SELECT ${need} AIRCRAFT (${selectedSquadIds.length} / ${need}) • HOVER ⬡ HEX KEY FOR EDGE SYNERGIES
            </div>
            <div class="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
              ${pool.map((item) => {
                const picked = selectedSquadIds.includes(item.card.id);
                const sh = item.sheet;
                const art = resolveCardArtAssets(item.card);
                return `
                  <button type="button" data-pb-card="${esc(item.card.id)}" class="pb-aircraft-tile ${picked ? 'is-picked' : ''} p-2 text-left cursor-pointer flex items-center gap-2.5">
                    <div class="pit-pilot-portrait-bezel w-10 h-10 rounded-full overflow-hidden shrink-0 bg-slate-950">
                      <img src="${esc(art.portraitAsset)}" alt="${esc(sh.callsign)}" class="w-full h-full object-cover object-top" />
                    </div>
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center justify-between gap-1">
                        <span class="font-arcade text-[9.5px] font-black ${picked ? 'text-[#c2ffd2]' : 'text-white'} truncate">${picked ? '✓ ' : ''}${esc(sh.callsign)} • ${esc(sh.aircraftId.toUpperCase())}</span>
                        <div class="flex items-center gap-1 shrink-0">
                          ${renderHexKeyBadgeHtml(sh.hexEdges, { size: 19, title: sh.callsign, rarity: sh.rarity })}
                          <span class="font-arcade text-[8px] font-black px-1.5 py-0.5 rounded bg-[#1c0903] border border-[#ff9d00]/65 text-[#ffd28a] whitespace-nowrap">${sh.bv} BV</span>
                        </div>
                      </div>
                      <div class="text-[9px] text-slate-300 truncate mt-0.5">${esc(sh.title)} (${item.source})</div>
                      <div class="flex flex-wrap gap-1 mt-1">
                        <span class="px-1.5 py-0.5 rounded bg-[#07152e] border border-sky-500/45 font-arcade text-[7px] text-sky-200">${esc(sh.timeTrait.beatLabel)}</span>
                        <span class="px-1.5 py-0.5 rounded bg-[#240b03] border border-[#ff8c00]/50 font-arcade text-[7px] text-[#ffc48c]">⚡ ${esc(sh.rulerSpecial.name)}</span>
                      </div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3 pt-3 border-t border-amber-400/25">
              <button id="pbLaunchAiBtn" type="button" class="btn-emerald py-2.5 px-3 rounded-lg font-arcade text-[11px] font-black tracking-wider text-emerald-100 cursor-pointer">
                ▶ LAUNCH CIC VS AI
              </button>
              <button id="pbHostAsyncBtn" type="button" class="pb-campaign-launch-btn py-2.5 px-3 rounded-lg font-arcade text-[11px] font-black tracking-wider cursor-pointer">
                📡 HOST ASYNC MATCH
              </button>
            </div>
          </div>
        </div>

        <div class="lg:col-span-5 flex flex-col gap-3">
          <div class="pb-console-module p-3.5 flex flex-col gap-3" style="background-image: linear-gradient(180deg, rgba(8, 15, 28, 0.88) 0%, rgba(4, 9, 18, 0.96) 100%), url('${esc(PIT_BOSS_UI_ASSETS.cicConsolePanel)}');">
            <span class="pit-binder-corner pit-binder-corner-tl" aria-hidden="true"></span>
            <span class="pit-binder-corner pit-binder-corner-tr" aria-hidden="true"></span>
            <span class="pit-binder-corner pit-binder-corner-bl" aria-hidden="true"></span>
            <span class="pit-binder-corner pit-binder-corner-br" aria-hidden="true"></span>

            <div class="relative z-10 flex items-center justify-between">
              <div class="font-arcade text-[9.5px] font-black tracking-widest text-amber-300">LINK 11 // ASYNC MATCHES</div>
              <button id="pbRefreshAsyncBtn" type="button" class="btn-navy px-2.5 py-1 rounded font-arcade text-[8.5px] font-black text-sky-200 cursor-pointer">↻ REFRESH</button>
            </div>

            ${statusNotice ? `<div class="relative z-10 px-2.5 py-2 rounded bg-[#260c04] border border-[#ff6b1a]/70 text-[10.5px] text-[#ffd4a3] font-semibold">${esc(statusNotice)}</div>` : ''}

            <div class="relative z-10 flex gap-2">
              <input id="pbJoinCodeInput" type="text" maxlength="8" placeholder="MATCH CODE (e.g. SABRE7)" class="flex-1 px-2.5 py-2 rounded-md bg-slate-950/95 border border-amber-400/40 focus:border-amber-300 outline-none font-arcade text-[10px] font-black tracking-widest text-white uppercase" />
              <button id="pbJoinAsyncBtn" type="button" class="btn-navy px-3.5 py-2 rounded-md font-arcade text-[9.5px] font-black text-amber-200 border border-amber-400/55 cursor-pointer whitespace-nowrap">JOIN</button>
            </div>

            ${!sess || !sess.token
              ? `<div class="relative z-10 p-3 rounded-md bg-slate-950/85 border border-slate-700/80 text-[10.5px] text-slate-300">
                   Sign in with a Pilot Account in The Pit Hub to host and resume persistent async turns with friends via <code class="text-[#7be89c]">pitServer.mjs</code>. Solo vs Tactical AI works anytime offline!
                 </div>`
              : (asyncLoading
                ? `<div class="relative z-10 p-3 text-center font-arcade text-[9.5px] text-slate-400">CONTACTING CIC SERVER...</div>`
                : (asyncMatches.length === 0
                  ? `<div class="relative z-10 p-3 rounded-md bg-slate-950/85 border border-slate-700/80 text-[10.5px] text-slate-400">No active async matches yet. Host a match and share the 6-character code with your friend!</div>`
                  : `<div class="relative z-10 flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
                      ${asyncMatches.map((m) => `
                        <div class="p-2.5 rounded-md bg-slate-950/90 border ${m.needsYourOrders ? 'border-[#36ff70]/80' : 'border-slate-700'} flex items-center justify-between gap-2">
                          <div class="min-w-0">
                            <div class="flex items-center gap-1.5">
                              <span class="font-arcade text-[10.5px] font-black text-[#ffb978] tracking-widest">${esc(m.matchCode)}</span>
                              <span class="font-arcade text-[8px] px-1.5 py-0.5 rounded bg-[#04070e] border border-slate-600 text-slate-300">${esc(m.format)} • T${m.turn}</span>
                              ${m.status === 'finished'
                                ? `<span class="font-arcade text-[8px] px-1.5 py-0.5 rounded bg-[#280805] border border-[#ff4d22]/70 text-[#ffa594]">DONE</span>`
                                : (m.needsYourOrders
                                  ? `<span class="font-arcade text-[8px] px-1.5 py-0.5 rounded bg-[#042410] border border-[#36ff70] text-[#9effb9] animate-pulse">YOUR TURN</span>`
                                  : `<span class="font-arcade text-[8px] px-1.5 py-0.5 rounded bg-[#260d04] border border-[#ff6b1a]/60 text-[#ffc48c]">${m.status === 'waiting' ? 'WAIT P2' : 'WAIT OPP'}</span>`)}
                            </div>
                            <div class="text-[10px] text-slate-300 truncate mt-0.5">${esc(m.p1Name)} vs ${esc(m.p2Name || 'OPEN SLOT')}</div>
                          </div>
                          <button type="button" data-pb-open-match="${esc(m.matchCode)}" class="btn-navy px-2.5 py-1.5 rounded font-arcade text-[9px] font-black text-amber-200 cursor-pointer whitespace-nowrap">OPEN</button>
                        </div>
                      `).join('')}
                    </div>`))}
          </div>

          <div class="pb-case3-board rounded-xl p-3.5 text-[10px] text-[#ffe1bd] leading-relaxed">
            <div class="font-arcade text-[9px] font-black text-[#ffba49] tracking-widest pb-1.5 mb-1.5 border-b border-[#ff8c00]/35 flex items-center justify-between">
              <span>CASE III // CIC WATCH BRIEFING</span>
              <span class="text-[7.5px] text-[#ff7c3a]">EDGE-LIT PLEXIGLAS</span>
            </div>
            <div>• <b>WEGO + 4 Nested Beats:</b> Both sides plot moves simultaneously on the AN/SPS-67 console. Beat 0 sweeps AWACS/ECM cones, Beat 1 moves slower jets, Beat 2 resolves fast Aces + Time-Bending traits, Beat 3 drops into the Indian Ocean theater for Free-Ruler specials &amp; BattleTech <code>2D6</code> checks.</div>
            <div class="mt-1">• <b>Hex + Free Ruler:</b> Click highlighted hexes to plot flight curves (re-click to pivot facing). Click <b>⚡ FREE RULER</b> to sweep brass lines, cones, or splash circles across any angle!</div>
          </div>
        </div>
        </div>
      </div>
    `;

    // Wire lobby events
    host.querySelectorAll('[data-pb-campaign]').forEach((btn) => {
      btn.addEventListener('click', () => {
        launchCampaignMission(btn.getAttribute('data-pb-campaign'));
      });
    });
    host.querySelectorAll('[data-pb-format]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setupFormat = btn.getAttribute('data-pb-format');
        ensureDefaultSquadSelection();
        renderLobby();
      });
    });
    host.querySelectorAll('[data-pb-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setupTheme = btn.getAttribute('data-pb-theme');
        renderLobby();
      });
    });
    host.querySelectorAll('[data-pb-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-pb-card');
        const cap = setupFormat === '1v1' ? 1 : (setupFormat === '4v4' ? 4 : 2);
        const idx = selectedSquadIds.indexOf(cid);
        if (idx >= 0) {
          if (selectedSquadIds.length > 1) selectedSquadIds.splice(idx, 1);
        } else {
          if (selectedSquadIds.length >= cap) selectedSquadIds.shift();
          selectedSquadIds.push(cid);
        }
        renderLobby();
      });
    });
    const aiBtn = host.querySelector('#pbLaunchAiBtn');
    if (aiBtn) aiBtn.addEventListener('click', launchSoloAiMatch);
    const hostBtn = host.querySelector('#pbHostAsyncBtn');
    if (hostBtn) hostBtn.addEventListener('click', hostAsyncServerMatch);
    const refBtn = host.querySelector('#pbRefreshAsyncBtn');
    if (refBtn) refBtn.addEventListener('click', refreshAsyncMatchList);
    const joinBtn = host.querySelector('#pbJoinAsyncBtn');
    if (joinBtn) {
      joinBtn.addEventListener('click', () => {
        const inp = host.querySelector('#pbJoinCodeInput');
        joinAsyncServerMatch(inp ? inp.value : '');
      });
    }
    host.querySelectorAll('[data-pb-open-match]').forEach((btn) => {
      btn.addEventListener('click', () => openAsyncMatch(btn.getAttribute('data-pb-open-match')));
    });
  }

  function renderSidebar() {
    if (!rootEl || !matchState) return;
    const hdrMeta = rootEl.querySelector('#pbHeaderMeta');
    if (hdrMeta) {
      const codeTag = asyncMatchCode ? ` • CODE ${asyncMatchCode}` : ' • SOLO AI';
      const phaseTag = isPlacementPhase()
        ? `DEPLOY PHASE • ${matchState.map.cols}x${matchState.map.rows} CHART`
        : `TURN ${matchState.turn}/${matchState.maxTurns}`;
      hdrMeta.textContent = `${matchState.formatLabel} • ${phaseTag}${codeTag} • BLUE ${matchState.p1BV} BV vs RED ${matchState.p2BV} BV`;
    }

    const replayBtn = rootEl.querySelector('#pbReplayLastBtn');
    if (replayBtn) {
      replayBtn.classList.toggle('hidden', !matchState.lastReplay || replayActive || isPlacementPhase());
    }
    const skipBtn = rootEl.querySelector('#pbSkipReplayBtn');
    if (skipBtn) {
      skipBtn.classList.toggle('hidden', !replayActive);
    }

    const sideEl = rootEl.querySelector('#pitBossSidebar');
    if (!sideEl) return;

    // PRE-MATCH PLACEMENT MODE SIDEBAR (Prefilled Task Force Ships + Aircraft!)
    if (isPlacementPhase()) {
      const ownShips = (matchState.map && Array.isArray(matchState.map.ships) ? matchState.map.ships : [])
        .filter((s) => s.side === playerSide);
      const ownUnits = matchState.units.filter((u) => u.side === playerSide && u.alive);
      const placeFormations = computeSideFormations(matchState.units, playerSide);
      if (!selectedPlacementPiece) initPlacementSelection();
      const selKind = selectedPlacementPiece ? selectedPlacementPiece.kind : 'ship';
      const selId = selectedPlacementPiece ? selectedPlacementPiece.id : null;
      const selShip = selKind === 'ship' ? ownShips.find((s) => s.id === selId) : null;
      const selAir = selKind === 'unit' ? ownUnits.find((u) => u.id === selId) : null;
      const zone = getDeploymentZoneBounds(matchState.map, playerSide);

      const activePlacePacksHtml = placeFormations.packs.length > 0
        ? `
          <div class="p-2 rounded bg-[#03180c]/95 border border-[#36ff70]/60 flex flex-col gap-1">
            <div class="font-arcade text-[8px] font-black tracking-widest text-[#8affaa]">⬡ LINKED FORMATIONS (${placeFormations.packs.length})</div>
            ${placeFormations.packs.map((pk) => {
              const b0 = placeFormations.byUnitId.get(pk.memberIds[0]);
              const names = pk.members.map((m) => m.sheet.callsign).join('+');
              const sum = formatFormationBonusSummary(b0);
              return `
                <div class="px-1.5 py-1 rounded bg-[#042412] border border-[#36ff70]/45 text-[8.5px]">
                  <div class="font-arcade font-black text-[#c2ffd2]">${esc(pk.shape ? pk.shape.name : 'FORMATION')} • ${esc(names)}</div>
                  ${sum ? `<div class="text-[8px] text-[#8affaa]/90 mt-0.5">${esc(sum)}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        `
        : `
          <div class="px-2 py-1.5 rounded bg-[#040d18] border border-blue-900/60 text-[8.5px] text-slate-300">
            <span class="font-arcade text-[8px] font-black text-[#8affaa]">⬡ FORMATIONS:</span> Place same-altitude jets on adjacent hexes along matching colored edges to snap Wingman links!
          </div>
        `;

      sideEl.innerHTML = `
        <div class="pb-console-module p-3 flex flex-col gap-2.5" style="background-image: linear-gradient(180deg, rgba(8, 16, 28, 0.90) 0%, rgba(4, 9, 18, 0.96) 100%), url('${esc(PIT_BOSS_UI_ASSETS.cicConsolePanel)}');">
          <span class="pit-binder-corner pit-binder-corner-tl" aria-hidden="true"></span>
          <span class="pit-binder-corner pit-binder-corner-tr" aria-hidden="true"></span>
          <span class="pit-binder-corner pit-binder-corner-bl" aria-hidden="true"></span>
          <span class="pit-binder-corner pit-binder-corner-br" aria-hidden="true"></span>
          <div class="relative z-10 flex items-center justify-between gap-2">
            <div>
              <div class="font-arcade text-[9.5px] font-black tracking-widest text-[#8affaa]">⚓ TASK FORCE DEPLOYMENT</div>
              <div class="text-[9.5px] text-slate-300 mt-0.5">Prefilled &amp; ready. Click any ship or jet, then click a hex in Cols ${zone.minCol}-${zone.maxCol}.</div>
            </div>
            <span class="px-1.5 py-0.5 rounded bg-[#042410] border border-[#36ff70]/70 font-arcade text-[8px] font-black text-[#9effb9] whitespace-nowrap">${matchState.map.cols}×${matchState.map.rows}</span>
          </div>

          <div>
            <div class="font-arcade text-[8px] font-black tracking-widest text-[#ffaa5c] mb-1">SURFACE TASK GROUP (${ownShips.length} SHIPS)</div>
            <div class="grid grid-cols-3 gap-1.5">
              ${ownShips.map((s) => {
                const picked = selKind === 'ship' && selId === s.id;
                const hLbl = HEX_FACING_DIRS[normFacing(s.facing || 0)].label;
                return `
                  <button type="button" data-pb-place-ship="${esc(s.id)}" class="px-1.5 py-1.5 rounded border font-arcade text-[8px] font-black text-left cursor-pointer transition ${
                    picked
                      ? 'bg-[#2a0c04] border-[#ff5d1f] text-[#ffc48c] shadow-[0_0_10px_rgba(255,93,31,0.34)]'
                      : 'bg-[#080d18] border-blue-900/75 text-slate-300 hover:border-[#ff7c3a]/70'
                  }">
                    <div class="truncate">${esc(s.shortName || s.label)}</div>
                    <div class="text-[7px] text-[#7be89c] font-bold">(${s.col},${s.row}) ${hLbl}</div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div>
            <div class="font-arcade text-[8px] font-black tracking-widest text-blue-300 mb-1">CARRIER AIR WING (${ownUnits.length} AIRCRAFT)</div>
            <div class="grid grid-cols-2 gap-1.5">
              ${ownUnits.map((u) => {
                const picked = selKind === 'unit' && selId === u.id;
                const hLbl = HEX_FACING_DIRS[normFacing(u.facing || 0)].label;
                const fb = placeFormations.byUnitId.get(u.id);
                const linkedTag = fb && fb.packSize >= 2 ? ` • ⬡${fb.shapeShort}` : '';
                return `
                  <button type="button" data-pb-place-unit="${esc(u.id)}" class="px-2 py-1.5 rounded border font-arcade text-[8px] font-black text-left cursor-pointer transition ${
                    picked
                      ? 'bg-[#2a0c04] border-[#ff5d1f] text-[#ffc48c] shadow-[0_0_10px_rgba(255,93,31,0.34)]'
                      : 'bg-[#080d18] border-blue-900/75 text-slate-300 hover:border-blue-400/70'
                  }">
                    <div class="flex items-center justify-between gap-1">
                      <span class="truncate">${esc(u.sheet.callsign)}</span>
                      <span class="text-[7px] ${u.altitude === 1 ? 'text-sky-300' : 'text-amber-300'}">${u.altitude === 1 ? 'A20' : 'DCK'}</span>
                    </div>
                    <div class="text-[7px] text-slate-400 font-bold truncate">${esc(u.sheet.aircraftId.toUpperCase())} • (${u.col},${u.row}) ${hLbl}${esc(linkedTag)}</div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          ${selShip || selAir ? `
            <div class="p-2 rounded bg-[#050d1c] border border-blue-500/35 flex flex-col gap-1.5">
              <div class="flex items-center justify-between gap-2">
                <div class="font-arcade text-[9.5px] font-black text-white truncate">
                  ${selShip ? `⚓ ${esc(selShip.label)}` : `✈ ${esc(selAir.sheet.callsign)} • ${esc(selAir.sheet.aircraftName)}`}
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  ${selAir ? renderHexKeyBadgeHtml(selAir.sheet.hexEdges, { size: 22, title: selAir.sheet.callsign, rarity: selAir.sheet.rarity }) : ''}
                  <span class="font-arcade text-[7.5px] font-black text-[#8affaa] whitespace-nowrap">
                    TN ${formatNtdsTrackNumber(selShip || selAir, playerSide)}
                  </span>
                </div>
              </div>
              <div class="text-[8.5px] text-blue-200/85">
                ${selShip
                  ? `${esc(selShip.roleLabel || 'SURFACE VESSEL')} • Open water hexes only`
                  : `${esc(selAir.sheet.role)} • Hover ⬡ Hex Key to inspect matching edges`}
              </div>
              <div class="flex items-center gap-1.5 pt-0.5">
                <button id="pbPlaceRotLeftBtn" type="button" title="Rotate Heading Left (Q)" class="flex-1 py-1 rounded bg-[#0b111f] hover:bg-[#131e36] border border-blue-900/75 font-arcade text-[8.5px] font-black text-blue-200 cursor-pointer">↺ HDG (Q)</button>
                <button id="pbPlaceRotRightBtn" type="button" title="Rotate Heading Right (E)" class="flex-1 py-1 rounded bg-[#0b111f] hover:bg-[#131e36] border border-blue-900/75 font-arcade text-[8.5px] font-black text-blue-200 cursor-pointer">↻ HDG (E)</button>
                ${selAir ? `
                  <button id="pbPlaceAltBtn" type="button" class="flex-1 py-1 rounded border font-arcade text-[8px] font-black cursor-pointer ${
                    selAir.altitude === 1
                      ? 'bg-[#091c3a] border-blue-400/75 text-blue-200'
                      : 'bg-[#2a1104] border-[#ff7c1f]/80 text-[#ffc48c]'
                  }">${selAir.altitude === 1 ? '▲ ANG 20' : '▼ DECK'}</button>
                ` : ''}
              </div>
            </div>
          ` : ''}

          ${activePlacePacksHtml}

          ${placementNotice ? `
            <div class="px-2 py-1.5 rounded bg-[#260904] border border-[#ff4d22]/75 font-arcade text-[8px] text-[#ffa88f]">
              ⚠ ${esc(placementNotice)}
            </div>
          ` : ''}

          <div class="grid grid-cols-3 gap-1.5">
            <button id="pbPresetDefaultBtn" type="button" class="py-1.5 px-1.5 rounded bg-[#091224] hover:bg-[#112242] border border-blue-500/45 font-arcade text-[7.5px] font-black text-blue-200 cursor-pointer">↺ DEFAULT</button>
            <button id="pbPresetForwardBtn" type="button" class="py-1.5 px-1.5 rounded bg-[#241004] hover:bg-[#361806] border border-[#ff7c1f]/70 font-arcade text-[7.5px] font-black text-[#ffc48c] cursor-pointer">⇶ FWD CAP</button>
            <button id="pbPresetScreenedBtn" type="button" class="py-1.5 px-1.5 rounded bg-[#062013] hover:bg-[#09321d] border border-[#36ff70]/60 font-arcade text-[7.5px] font-black text-[#9effb9] cursor-pointer">⛨ SCREEN</button>
          </div>
        </div>

        <button id="pbLockDeploymentBtn" type="button" class="w-full py-2.5 px-3 rounded-lg font-arcade text-[10.5px] font-black tracking-widest border bg-[#083b1a] hover:bg-[#0d5426] border-[#3dff74] text-[#d6ffe1] shadow-[0_0_16px_rgba(54,255,112,0.34)] transition cursor-pointer">
          ✓ LOCK DEPLOYMENT &amp; START TURN 1
        </button>

        <div style="background-color: #100602; background-image: linear-gradient(rgba(255, 96, 26, 0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 96, 26, 0.10) 1px, transparent 1px); background-size: 100% 22px, 44px 100%;" class="flex-1 min-h-[110px] rounded-lg p-2.5 border border-[#ff601a]/55 shadow-[inset_0_0_20px_rgba(255,78,20,0.14)] flex flex-col overflow-hidden">
          <div class="flex items-center justify-between pb-1 mb-1.5 border-b border-[#ff6b1a]/45">
            <span class="font-arcade text-[8.5px] font-black tracking-widest text-[#ffaa5c]">CIC STATUS BOARD // PRE-SORTIE</span>
            <span class="font-arcade text-[7px] font-black tracking-widest text-[#ff5e2b]">CASE III • EDGE-LIT</span>
          </div>
          <div class="flex-1 overflow-y-auto space-y-1 pr-1 font-mono text-[9.5px] leading-snug text-[#ffe1bd]">
            <div class="px-1.5 py-1 rounded bg-[#1a0903]/75 border-l-2 border-[#3dff74]">
              <span class="font-arcade text-[7.5px] text-[#ff9f47] mr-1">[DEPLOY]</span>Board expanded to ${matchState.map.cols}×${matchState.map.rows} (${matchState.map.cols * 2} NM wide). Scroll wheel or +/- to zoom scope, drag to pan!
            </div>
            ${matchState.combatLog.slice(-6).reverse().map((entry) => `
              <div class="px-1.5 py-1 rounded bg-[#1a0903]/75 border-l-2 border-blue-400">
                <span class="font-arcade text-[7.5px] text-[#ff9f47] mr-1">[T${entry.turn} ${esc(entry.beat)}]</span>${esc(entry.text)}
              </div>
            `).join('')}
          </div>
        </div>
      `;

      sideEl.querySelectorAll('[data-pb-place-ship]').forEach((b) => {
        b.addEventListener('click', () => {
          selectedPlacementPiece = { kind: 'ship', id: b.getAttribute('data-pb-place-ship') };
          placementNotice = '';
          if (audio && audio.click) audio.click();
          renderSidebar();
        });
      });
      sideEl.querySelectorAll('[data-pb-place-unit]').forEach((b) => {
        b.addEventListener('click', () => {
          selectedPlacementPiece = { kind: 'unit', id: b.getAttribute('data-pb-place-unit') };
          placementNotice = '';
          if (audio && audio.click) audio.click();
          renderSidebar();
        });
      });
      const rL = sideEl.querySelector('#pbPlaceRotLeftBtn');
      if (rL) rL.addEventListener('click', () => cycleSelectedFacing(-1));
      const rR = sideEl.querySelector('#pbPlaceRotRightBtn');
      if (rR) rR.addEventListener('click', () => cycleSelectedFacing(1));
      const altP = sideEl.querySelector('#pbPlaceAltBtn');
      if (altP && selAir) {
        altP.addEventListener('click', () => {
          movePieceInPlacement(matchState, playerSide, {
            pieceKind: 'unit',
            pieceId: selAir.id,
            altitude: selAir.altitude === 1 ? 0 : 1
          });
          if (audio && audio.click) audio.click();
          renderSidebar();
        });
      }
      const pDef = sideEl.querySelector('#pbPresetDefaultBtn');
      if (pDef) pDef.addEventListener('click', () => {
        applyPlacementPreset(matchState, playerSide, 'default');
        resetCicPhosphorState(cicPhosphorState);
        placementNotice = '';
        if (audio && audio.click) audio.click();
        renderSidebar();
      });
      const pFwd = sideEl.querySelector('#pbPresetForwardBtn');
      if (pFwd) pFwd.addEventListener('click', () => {
        applyPlacementPreset(matchState, playerSide, 'forward_cap');
        resetCicPhosphorState(cicPhosphorState);
        placementNotice = '';
        if (audio && audio.click) audio.click();
        renderSidebar();
      });
      const pScr = sideEl.querySelector('#pbPresetScreenedBtn');
      if (pScr) pScr.addEventListener('click', () => {
        applyPlacementPreset(matchState, playerSide, 'screened');
        resetCicPhosphorState(cicPhosphorState);
        placementNotice = '';
        if (audio && audio.click) audio.click();
        renderSidebar();
      });
      const lockBtn = sideEl.querySelector('#pbLockDeploymentBtn');
      if (lockBtn) lockBtn.addEventListener('click', lockDeploymentAndStartCombat);

      updateHookedTrackTelemetry();
      return;
    }

    const friendlies = matchState.units.filter((u) => u.side === playerSide);
    const selUnit = matchState.units.find((u) => u.id === selectedUnitId && u.alive && u.side === playerSide)
      || friendlies.find((u) => u.alive)
      || null;
    if (selUnit && selUnit.id !== selectedUnitId) {
      selectedUnitId = selUnit.id;
      rebuildSelectedEnvelope();
    }
    const ord = selUnit ? draftOrders[selUnit.id] : null;
    const rawUnitTarget = ord && ord.targetUnitId
      ? matchState.units.find((u) => u.id === ord.targetUnitId && u.alive)
      : null;
    const rawShipTarget = (!rawUnitTarget && ord && ord.targetUnitId && matchState.map && Array.isArray(matchState.map.ships))
      ? matchState.map.ships.find((s) => s.id === ord.targetUnitId && s.alive !== false)
      : null;
    const targetVis = rawUnitTarget
      ? getContactVisibility(matchState, rawUnitTarget, playerSide, cicRadarSettings)
      : (rawShipTarget ? { detected: true, identified: true } : { detected: false, identified: false });
    const targetUnit = (rawUnitTarget && targetVis.detected) ? rawUnitTarget : (rawShipTarget || null);
    const targetDisplayName = targetUnit
      ? (isSurfaceShip(targetUnit)
        ? `${targetUnit.shortName || targetUnit.label || 'WARSHIP'}${targetUnit.onFire ? ' [ON FIRE]' : ''} (${targetUnit.hp}/${targetUnit.maxHp})`
        : (targetVis.identified ? targetUnit.sheet.callsign : `BOGEY ${formatNtdsTrackNumber(targetUnit, playerSide).slice(-3)}`))
      : '';

    const allLiveFormations = computeSideFormations(matchState.units);
    const selFormCtx = selUnit ? getUnitFormationContext(selUnit.id) : { bonus: null, pack: null, members: [], isLocked: false };
    const selFormBonus = selFormCtx.bonus;

    // Preview 2D6 attack breakdown from planned destination hex against locked target
    let tnPreviewHtml = '';
    if (selUnit && ord && targetUnit && !ord.useRulerSpecial) {
      const wep = selUnit.weapons.find((w) => w.id === ord.weaponId) || selUnit.weapons[0];
      const ghostAttacker = { ...selUnit, col: ord.destCol, row: ord.destRow, facing: ord.destFacing, altitude: ord.altitude };
      const brk = computeAttackBreakdown(ghostAttacker, targetUnit, wep, matchState.map, {
        attackerFormation: selFormBonus,
        targetFormation: allLiveFormations.byUnitId.get(targetUnit.id) || null
      });
      if (brk.valid) {
        const pct = twoD6ChancePct(brk.totalTN);
        const mods = brk.modifiers.map((m) => `${m.label} ${m.val >= 0 ? '+' : ''}${m.val}`).join(' • ');
        const dmgTag = brk.dmgBonusPct > 0 ? ` • +${brk.dmgBonusPct}% DMG` : '';
        tnPreviewHtml = `
          <div class="p-2 rounded bg-[#031309] border border-[#36ff70]/55 text-[9.5px] shadow-[inset_0_0_12px_rgba(54,255,112,0.12)]">
            <div class="flex items-center justify-between font-arcade font-black">
              <span class="text-[#8affaa]">LOCK: ${esc(targetDisplayName)} (${brk.distNM} NM)</span>
              <span class="text-[#ffaa4c]">2D6 TN ${brk.totalTN}+ (${pct}%)${dmgTag}</span>
            </div>
            <div class="text-[8.5px] text-[#6ed68d]/85 mt-0.5">${esc(mods)}</div>
          </div>
        `;
      } else {
        tnPreviewHtml = `
          <div class="p-2 rounded bg-[#1c0705] border border-[#ff4d22]/60 text-[9px] font-arcade text-[#ff9375]">
            LOCK ${esc(targetDisplayName)}: ${esc(brk.reason.replace(/_/g, ' ').toUpperCase())} (ADJUST HEX / FACING OR USE FREE RULER!)
          </div>
        `;
      }
    }

    const nextCampMission = (matchState.campaign && matchState.winnerSide === playerSide)
      ? getNextCampaignMission(matchState.campaign.missionId)
      : null;

    const finishedBanner = matchState.status === 'finished' ? `
      <div class="pit-spotlight-stage p-3.5 text-center relative" style="background-image: linear-gradient(180deg, rgba(16, 10, 6, 0.72) 0%, rgba(7, 5, 4, 0.90) 100%), url('${esc(PIT_UI_ASSETS.mintStageBg)}');">
        <span class="pit-binder-corner pit-binder-corner-tl" aria-hidden="true"></span>
        <span class="pit-binder-corner pit-binder-corner-tr" aria-hidden="true"></span>
        <span class="pit-binder-corner pit-binder-corner-bl" aria-hidden="true"></span>
        <span class="pit-binder-corner pit-binder-corner-br" aria-hidden="true"></span>
        <img src="${esc(PIT_UI_ASSETS.squadronCrest)}" alt="Squadron Crest" class="w-14 h-auto mx-auto mb-1.5 drop-shadow" />
        <div class="font-stencil text-xl topgun-chrome">
          ${matchState.winnerSide === playerSide ? '★ VICTORY • MISSION ACCOMPLISHED!' : (matchState.winnerSide === 'draw' ? 'DRAW • BINGO FUEL' : 'SQUADRON SPLASHED')}
        </div>
        <div class="font-arcade text-[9px] text-orange-100/90 mt-0.5">${esc(matchState.endReason || '')}</div>
        <div class="flex items-center justify-center gap-2 mt-2.5">
          ${nextCampMission ? `<button id="pbNextMissionBtn" type="button" data-next-mission="${esc(nextCampMission.id)}" class="pb-campaign-launch-btn px-3 py-1.5 rounded-md font-arcade text-[9.5px] font-black cursor-pointer">▶ NEXT: ${esc(nextCampMission.code)}</button>` : ''}
          <button id="pbPlayAgainBtn" type="button" class="btn-emerald px-3 py-1.5 rounded-md font-arcade text-[9.5px] font-black text-emerald-100 cursor-pointer">${matchState.campaign ? 'CAMPAIGN HQ' : 'NEW SORTIE'}</button>
        </div>
      </div>
    ` : '';

    const sideIntel = matchState.fogOfWar && matchState.fogOfWar[playerSide];
    const enemyShipsCount = (matchState.map && Array.isArray(matchState.map.ships))
      ? matchState.map.ships.filter((s) => s.side !== playerSide).length
      : 0;
    const activeCampArt = matchState.campaign
      ? ((PIT_BOSS_CAMPAIGN_MISSIONS.find((m) => m.id === matchState.campaign.missionId) || {}).artAsset || PIT_BOSS_UI_ASSETS.op01Art)
      : '';
    const campaignBanner = matchState.campaign ? `
      <div class="pb-campaign-bay px-3 py-2 flex flex-col gap-1" style="background-image: linear-gradient(90deg, rgba(16, 8, 4, 0.88) 0%, rgba(16, 8, 4, 0.70) 60%, rgba(16, 8, 4, 0.90) 100%), url('${esc(activeCampArt)}');">
        <div class="flex items-center justify-between gap-2">
          <span class="font-arcade text-[8.5px] font-black tracking-widest text-[#ffca68]">${esc(matchState.campaign.code)} • ${esc(matchState.campaign.title)}</span>
          ${sideIntel ? `<span class="font-mono text-[8.5px] font-bold text-[#fff275] tabular-nums bg-slate-950/80 px-1.5 py-0.5 rounded border border-amber-400/35">ID:${sideIntel.identifiedCount} · BGY:${sideIntel.bogeyCount} · SHP:${enemyShipsCount}</span>` : ''}
        </div>
        <div class="text-[9px] text-amber-100/90 leading-snug">${esc(matchState.campaign.objective)}</div>
      </div>
    ` : '';

    const asyncBanner = matchMode === 'async' ? `
      <div class="pb-console-module px-2.5 py-2 flex items-center justify-between gap-2 text-[9.5px]">
        <div>
          <span class="font-arcade font-black text-[#ffba49]">CODE ${esc(asyncMatchCode)}</span>
          <span class="text-slate-300 ml-1.5">${matchState.status === 'waiting' ? 'Waiting for friend to join...' : (hasCommittedAsync ? 'Orders locked! Waiting on opponent.' : (opponentCommittedAsync ? 'Opponent ready! Plot & resolve!' : 'Plot your WEGO turn.'))}</span>
        </div>
        <button id="pbSyncBoardBtn" type="button" class="btn-navy px-2 py-1 rounded font-arcade text-[8.5px] font-black text-sky-200 cursor-pointer">↻</button>
      </div>
    ` : '';

    const unitTabs = friendlies.map((u) => {
      const uBonus = allLiveFormations.byUnitId.get(u.id);
      const uLocked = Boolean(draftOrders[u.id] && draftOrders[u.id].lockedFlightLeadId);
      const linkBadge = uBonus && uBonus.packSize >= 2 ? (uLocked ? ` 🔒` : ` ⬡`) : '';
      return `
        <button type="button" data-pb-sel-unit="${esc(u.id)}" class="flex-1 min-w-[78px] px-2 py-1.5 rounded-md border font-arcade text-[8.5px] font-black transition cursor-pointer ${
          !u.alive
            ? 'bg-[#05080f] border-slate-800 text-slate-600 line-through'
            : (u.id === selectedUnitId
              ? 'bg-gradient-to-b from-[#4d1e04] to-[#260d02] border-[#ffae42] text-[#fff2a6] shadow-[0_0_12px_rgba(255,138,31,0.34)]'
              : 'bg-[#091120] border-slate-700/80 text-slate-300 hover:border-amber-400/65 hover:text-amber-100')
        }">
          <div>${esc(u.sheet.callsign)}${linkBadge}</div>
          <div class="text-[7.5px] font-bold ${u.hull > u.maxHull * 0.4 ? 'text-[#54ff88]' : 'text-[#ff5d47]'}">${u.alive ? `${u.hull}/${u.maxHull}` : 'KIA'}</div>
        </button>
      `;
    }).join('');

    const sh = selUnit ? selUnit.sheet : null;
    const sp = sh ? sh.rulerSpecial : null;
    const selArt = selUnit ? resolveCardArtAssets({ aircraftId: sh && sh.aircraftId, rarity: (sh && sh.rarity) || 'standard', portraitAsset: selUnit.card && selUnit.card.portraitAsset }) : null;
    const lockedInput = replayActive || matchState.status !== 'active' || (matchMode === 'async' && hasCommittedAsync);

    const formationPanelHtml = (selUnit && selFormBonus && selFormBonus.packSize >= 2)
      ? `
        <div class="p-2 rounded bg-[#03190c]/95 border ${selFormCtx.isLocked ? 'border-[#fde047] shadow-[0_0_12px_rgba(253,224,71,0.22)]' : 'border-[#36ff70]/65'} flex flex-col gap-1.5">
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="font-arcade text-[8.5px] font-black tracking-wider text-[#9effb9]">⬡ ${esc(selFormBonus.shapeName || 'FORMATION LINK')} (×${selFormBonus.packSize})</div>
              <div class="text-[8.5px] text-[#c4ffd6] mt-0.5">${esc(formatFormationBonusSummary(selFormBonus) || selFormBonus.shapePerkDesc || 'Active wingman synergy')}</div>
            </div>
            <button id="pbFlightLockBtn" type="button" ${lockedInput ? 'disabled' : ''} class="px-2 py-1 rounded border font-arcade text-[8px] font-black cursor-pointer whitespace-nowrap transition ${
              selFormCtx.isLocked
                ? 'bg-[#362804] hover:bg-[#4a3706] border-[#fde047] text-[#fef08a]'
                : 'bg-[#07331a] hover:bg-[#0c4a26] border-[#36ff70] text-[#b8ffd0]'
            }">${selFormCtx.isLocked ? '🔓 BREAK LOCK' : '🔒 LOCK FLIGHT'}</button>
          </div>
          ${selFormCtx.isLocked ? `
            <div class="font-arcade text-[7.5px] text-[#fde047]/90">
              RIGID FORMATION LOCKED • MOVES TOGETHER ON SLOWEST MEMBER BEAT
            </div>
          ` : ''}
        </div>
      `
      : '';

    sideEl.innerHTML = `
      ${finishedBanner}
      ${campaignBanner}
      ${asyncBanner}
      <div class="flex flex-wrap gap-1.5">${unitTabs}</div>

      ${selUnit && ord && sh ? `
        <div class="pb-console-module p-3 flex flex-col gap-2" style="background-image: linear-gradient(180deg, rgba(8, 15, 28, 0.90) 0%, rgba(4, 9, 18, 0.97) 100%), url('${esc(PIT_BOSS_UI_ASSETS.cicConsolePanel)}');">
          <span class="pit-binder-corner pit-binder-corner-tl" aria-hidden="true"></span>
          <span class="pit-binder-corner pit-binder-corner-tr" aria-hidden="true"></span>
          <span class="pit-binder-corner pit-binder-corner-bl" aria-hidden="true"></span>
          <span class="pit-binder-corner pit-binder-corner-br" aria-hidden="true"></span>

          <div class="relative z-10 flex items-center justify-between gap-2 pb-1.5 border-b border-amber-400/25">
            <div class="flex items-center gap-2 min-w-0">
              ${selArt ? `<div class="pit-pilot-portrait-bezel w-9 h-9 rounded-full overflow-hidden shrink-0 bg-slate-950"><img src="${esc(selArt.portraitAsset)}" alt="${esc(sh.callsign)}" class="w-full h-full object-cover object-top" /></div>` : ''}
              <div class="min-w-0">
                <div class="font-arcade text-[10.5px] font-black text-white truncate">${esc(sh.callsign)} • ${esc(sh.aircraftName)}</div>
                <div class="font-arcade text-[7.5px] text-amber-200/85 tracking-wider">${esc(sh.role)} • SKILL ${sh.baseSkill}+ • ARMOR ${Math.round(sh.armorMit * 100)}% • FLARES ${selUnit.flares}/${selUnit.maxFlares}</div>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              ${renderHexKeyBadgeHtml(sh.hexEdges, { size: 22, title: sh.callsign, rarity: sh.rarity })}
              <span class="px-1.5 py-0.5 rounded bg-[#260c04] border border-[#ff9d00]/75 font-arcade text-[8px] font-black text-[#ffd28a] whitespace-nowrap">${sh.bv} BV</span>
            </div>
          </div>

          <div class="relative z-10 p-2 rounded bg-[#051024]/88 border border-sky-500/35 text-[9.5px] text-blue-100">
            <span class="font-arcade text-[8px] font-black text-sky-300">✦ ${esc(sh.timeTrait.beatLabel)} • ${esc(sh.timeTrait.name)}:</span>
            <span class="text-slate-200 ml-1">${esc(sh.timeTrait.desc)}</span>
          </div>

          ${formationPanelHtml}

          <div class="relative z-10 grid grid-cols-2 gap-1.5">
            <button id="pbAltToggleBtn" type="button" ${lockedInput ? 'disabled' : ''} class="py-1.5 px-2 rounded border font-arcade text-[8.5px] font-black cursor-pointer ${
              ord.altitude === 1
                ? 'bg-[#091c3a] border-blue-400/75 text-blue-200'
                : 'bg-[#2a1104] border-[#ff7c1f]/80 text-[#ffc48c]'
            }">${ord.altitude === 1 ? '▲ ANGELS 20' : '▼ HARD DECK'}</button>

            <button id="pbAbToggleBtn" type="button" ${lockedInput || selUnit.abCooldown > 0 ? 'disabled' : ''} class="py-1.5 px-2 rounded border font-arcade text-[8.5px] font-black cursor-pointer ${
              ord.useAfterburner
                ? 'bg-[#3b0f05] border-[#ff521b] text-[#ffd4b8] shadow-[0_0_10px_rgba(255,82,27,0.4)]'
                : (selUnit.abCooldown > 0 ? 'bg-[#060911] border-slate-800 text-slate-600' : 'bg-[#0b111f] border-slate-700 text-slate-200 hover:border-[#ff6b1a]')
            }">${selUnit.abCooldown > 0 ? `AB CD ${selUnit.abCooldown}` : (ord.useAfterburner ? '🔥 BURNER ON' : 'BURNER +HEX')}</button>
          </div>

          <div class="relative z-10 flex items-center gap-1.5">
            <button id="pbFaceLeftBtn" type="button" ${lockedInput ? 'disabled' : ''} title="Pivot Nose Left 60° (Q)" class="px-2.5 py-1.5 rounded bg-[#1c0c02] hover:bg-[#331604] border border-[#ff8c00]/75 font-arcade text-[8.5px] font-black text-[#fff078] cursor-pointer whitespace-nowrap">↺ PIVOT (Q)</button>
            <div class="flex-1 text-center py-1 px-1.5 rounded bg-[#0a0806] border border-[#524330] font-arcade text-[8px] font-black text-[#ffd47a] tracking-wider truncate">
              NOSE ${HEX_FACING_DIRS[ord.destFacing].label} • (${ord.destCol},${ord.destRow})
            </div>
            <button id="pbFaceRightBtn" type="button" ${lockedInput ? 'disabled' : ''} title="Pivot Nose Right 60° (E)" class="px-2.5 py-1.5 rounded bg-[#1c0c02] hover:bg-[#331604] border border-[#ff8c00]/75 font-arcade text-[8.5px] font-black text-[#fff078] cursor-pointer whitespace-nowrap">PIVOT (E) ↻</button>
          </div>

          <div class="relative z-10 font-arcade text-[7.5px] text-[#ffcf8c]/85 tracking-wider">
            ${ord.steps} HEX (${(ord.steps * 2).toFixed(0)} NM) • RE-CLICK HEX OR PRESS Q/E TO PIVOT ±1 EDGE${selFormCtx.isLocked ? ' • 🔒 LOCKED WING' : ''}
          </div>

          ${sp ? `
            <button id="pbFreeRulerBtn" type="button" ${lockedInput || selUnit.specialCooldown > 0 ? 'disabled' : ''} class="relative z-10 w-full py-2 px-2.5 rounded border font-arcade text-[9.5px] font-black tracking-wider transition cursor-pointer ${
              rulerAimMode
                ? 'bg-[#ff6a1a] text-slate-950 border-[#ffe0b2] animate-pulse shadow-[0_0_14px_rgba(255,106,26,0.55)]'
                : (ord.useRulerSpecial
                  ? 'bg-[#2e1204] border-[#ff8024] text-[#ffd4a3] shadow-[0_0_10px_rgba(255,128,36,0.28)]'
                  : (selUnit.specialCooldown > 0
                    ? 'bg-[#060911] border-slate-800 text-slate-600'
                    : 'pb-campaign-launch-btn'))
            }">
              ${selUnit.specialCooldown > 0
                ? `⚡ ${esc(sp.name)} (CD ${selUnit.specialCooldown}T)`
                : (rulerAimMode
                  ? `🎯 CLICK SCOPE TO PIN ${esc(sp.name)}!`
                  : (ord.useRulerSpecial ? `✓ FREE RULER PINNED: ${esc(sp.name)} (RE-AIM)` : `⚡ FREE RULER: ${esc(sp.name)}`))}
            </button>
          ` : ''}

          <div class="relative z-10 flex flex-wrap gap-1.5">
            ${selUnit.weapons.map((w) => {
              const empty = w.ammo === 0;
              const activeW = !ord.useRulerSpecial && ord.weaponId === w.id;
              return `
                <button type="button" data-pb-weapon="${esc(w.id)}" ${lockedInput || empty ? 'disabled' : ''} class="flex-1 min-w-[68px] py-1.5 px-1.5 rounded border font-arcade text-[8px] font-black cursor-pointer ${
                  activeW
                    ? 'bg-[#042410] border-[#36ff70]/85 text-[#9effb9] shadow-[0_0_8px_rgba(54,255,112,0.22)]'
                    : (empty ? 'bg-[#05080f] border-slate-800 text-slate-600' : 'bg-[#0a101d] border-slate-700/90 text-slate-300 hover:border-amber-400/70')
                }">
                  <div>${esc(w.shortLabel)}</div>
                  <div class="text-[7px] text-slate-400">${w.damage}D ${w.ammo === -1 ? '∞' : `×${w.ammo}`}</div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="relative z-10 flex items-center justify-between gap-2 pt-1 border-t border-amber-400/20">
            <button id="pbFlareToggleBtn" type="button" ${lockedInput ? 'disabled' : ''} class="px-2 py-1 rounded border font-arcade text-[8px] font-black cursor-pointer ${
              ord.autoFlare ? 'bg-[#04200e] border-[#36ff70]/65 text-[#8affaa]' : 'bg-[#090d16] border-slate-700 text-slate-400'
            }">${ord.autoFlare ? '✦ AUTO-FLARES: ON' : 'AUTO-FLARES: HOLD'}</button>
            ${matchState.turn === 1 ? `
              <button id="pbQueueOpenerBtn" type="button" ${lockedInput ? 'disabled' : ''} class="px-2 py-1 rounded border font-arcade text-[8px] font-black cursor-pointer ${
                queuedOpeningTurns.length > 0 ? 'bg-[#2a1104] border-[#ff7c1f] text-[#ffc48c]' : 'bg-[#090d16] border-slate-700 text-slate-300 hover:border-[#ff7c1f]'
              }">${queuedOpeningTurns.length > 0 ? `★ OPENING PLAN +${queuedOpeningTurns.length}T` : '+ QUEUE OPENING PLAN'}</button>
            ` : ''}
          </div>

          ${tnPreviewHtml}
        </div>
      ` : ''}

      <button id="pbCommitTurnBtn" type="button" ${lockedInput ? 'disabled' : ''} class="w-full py-2.5 px-3 rounded-lg font-arcade text-[11px] font-black tracking-widest border shadow-lg transition cursor-pointer ${
        lockedInput
          ? 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
          : 'btn-emerald text-emerald-100'
      }">
        ${replayActive
          ? 'RESOLVING WEGO BEATS...'
          : (matchMode === 'async' && hasCommittedAsync
            ? '✓ ORDERS LOCKED (WAITING ON OPPONENT)'
            : `✓ COMMIT TURN ${matchState.turn} ORDERS`)}
      </button>

      <div class="pb-case3-board flex-1 min-h-[120px] rounded-xl p-2.5 flex flex-col overflow-hidden">
        <div class="flex items-center justify-between pb-1 mb-1.5 border-b border-[#ff8c00]/45">
          <span class="font-arcade text-[8.5px] font-black tracking-widest text-[#ffba49]">CIC STATUS BOARD // 2D6 LOG</span>
          <span class="font-arcade text-[7px] font-black tracking-widest text-[#ff7c3a]">CASE III • EDGE-LIT</span>
        </div>
        <div class="flex-1 overflow-y-auto space-y-1 pr-1 font-mono text-[9.5px] leading-snug text-[#ffe1bd]">
          ${matchState.combatLog.slice(-18).reverse().map((entry) => `
            <div class="px-1.5 py-1 rounded bg-[#1a0903]/78 border-l-2 ${
              entry.beat === 'BEAT 0' ? 'border-[#3dff74]'
                : (entry.beat === 'BEAT 2.5' ? 'border-[#ff9d2e]'
                  : (String(entry.beat).startsWith('BEAT 3') ? 'border-[#ff4422]' : 'border-blue-400'))
            }">
              <span class="font-arcade text-[7.5px] text-[#ff9f47] mr-1">[T${entry.turn} ${esc(entry.beat)}]</span>${esc(entry.text)}
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Bind sidebar controls
    sideEl.querySelectorAll('[data-pb-sel-unit]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedUnitId = b.getAttribute('data-pb-sel-unit');
        rulerAimMode = false;
        activeRulerPreview = null;
        rebuildSelectedEnvelope();
        renderSidebar();
      });
    });
    const lockFlightBtn = sideEl.querySelector('#pbFlightLockBtn');
    if (lockFlightBtn && selUnit) {
      lockFlightBtn.addEventListener('click', () => toggleLockFlightForUnit(selUnit));
    }
    const altBtn = sideEl.querySelector('#pbAltToggleBtn');
    if (altBtn && ord) {
      altBtn.addEventListener('click', () => {
        const nextAlt = ord.altitude === 1 ? 0 : 1;
        ord.altitude = nextAlt;
        if (selFormCtx.isLocked) {
          for (const m of selFormCtx.members) {
            if (draftOrders[m.id]) draftOrders[m.id].altitude = nextAlt;
          }
        }
        cicAudio.brassSwitch();
        renderSidebar();
      });
    }
    const abBtn = sideEl.querySelector('#pbAbToggleBtn');
    if (abBtn && ord) {
      abBtn.addEventListener('click', () => {
        if (selFormCtx.isLocked && selFormCtx.members.length >= 2) {
          const canBurnAll = selFormCtx.members.every((m) => m.abCooldown <= 0);
          const nextAB = !ord.useAfterburner && canBurnAll;
          for (const m of selFormCtx.members) {
            if (draftOrders[m.id]) draftOrders[m.id].useAfterburner = nextAB;
          }
        } else {
          ord.useAfterburner = !ord.useAfterburner;
        }
        cicAudio.brassSwitch();
        rebuildSelectedEnvelope();
        renderSidebar();
      });
    }
    const fL = sideEl.querySelector('#pbFaceLeftBtn');
    if (fL) fL.addEventListener('click', () => cycleSelectedFacing(-1));
    const fR = sideEl.querySelector('#pbFaceRightBtn');
    if (fR) fR.addEventListener('click', () => cycleSelectedFacing(1));

    const rulerBtn = sideEl.querySelector('#pbFreeRulerBtn');
    if (rulerBtn && ord && selUnit && selUnit.sheet.rulerSpecial) {
      rulerBtn.addEventListener('click', () => {
        if (rulerAimMode) {
          rulerAimMode = false;
          activeRulerPreview = null;
        } else {
          rulerAimMode = true;
          const sp = selUnit.sheet.rulerSpecial;
          const isBeat0 = sp.id === 'aps138_paint_cone' || sp.id === 'alq99_jam_cone';
          activeRulerPreview = {
            originCol: isBeat0 ? selUnit.col : ord.destCol,
            originRow: isBeat0 ? selUnit.row : ord.destRow,
            kind: sp.kind,
            specialId: sp.id,
            label: sp.name,
            angleRad: ord.rulerAngleRad,
            distUnits: ord.rulerDistUnits,
            rangeUnits: sp.rangeUnits,
            halfWidthUnits: sp.halfWidthUnits,
            halfAngleDeg: sp.halfAngleDeg,
            radiusUnits: sp.radiusUnits
          };
        }
        renderSidebar();
      });
    }

    sideEl.querySelectorAll('[data-pb-weapon]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!ord) return;
        ord.weaponId = b.getAttribute('data-pb-weapon');
        ord.useRulerSpecial = false;
        rulerAimMode = false;
        activeRulerPreview = null;
        renderSidebar();
      });
    });

    const flareBtn = sideEl.querySelector('#pbFlareToggleBtn');
    if (flareBtn && ord) {
      flareBtn.addEventListener('click', () => {
        ord.autoFlare = !ord.autoFlare;
        renderSidebar();
      });
    }
    const queueBtn = sideEl.querySelector('#pbQueueOpenerBtn');
    if (queueBtn) {
      queueBtn.addEventListener('click', () => {
        if (queuedOpeningTurns.length >= 2) {
          queuedOpeningTurns = [];
        } else {
          queuedOpeningTurns.push({
            turnOffset: queuedOpeningTurns.length + 1,
            units: JSON.parse(JSON.stringify(draftOrders))
          });
        }
        renderSidebar();
      });
    }

    const commitBtn = sideEl.querySelector('#pbCommitTurnBtn');
    if (commitBtn) commitBtn.addEventListener('click', commitCurrentTurnOrders);

    const syncBtn = sideEl.querySelector('#pbSyncBoardBtn');
    if (syncBtn && asyncMatchCode) syncBtn.addEventListener('click', () => openAsyncMatch(asyncMatchCode));

    const nextMissionBtn = sideEl.querySelector('#pbNextMissionBtn');
    if (nextMissionBtn) {
      nextMissionBtn.addEventListener('click', () => {
        launchCampaignMission(nextMissionBtn.getAttribute('data-next-mission'));
      });
    }

    const playAgainBtn = sideEl.querySelector('#pbPlayAgainBtn');
    if (playAgainBtn) {
      playAgainBtn.addEventListener('click', () => {
        view = 'lobby';
        updateShellVisibility();
        renderLobby();
      });
    }
    updateHookedTrackTelemetry();
  }

  function updateShellVisibility() {
    if (!rootEl) return;
    const lobbyPanel = rootEl.querySelector('#pitBossLobbyPanel');
    const boardPanel = rootEl.querySelector('#pitBossBoardPanel');
    const backLobbyBtn = rootEl.querySelector('#pbBackToLobbyBtn');
    const arenaModeBtn = rootEl.querySelector('#pbArenaModeBtn');
    const peekBtn = rootEl.querySelector('#pbPeekOceanBtn');
    const wideBtn = rootEl.querySelector('#pbWideScopeBtn');
    const radarBtn = rootEl.querySelector('#pbCicRadarToggleBtn');
    if (lobbyPanel) lobbyPanel.classList.toggle('hidden', view !== 'lobby');
    if (boardPanel) boardPanel.classList.toggle('hidden', view !== 'board');
    if (backLobbyBtn) backLobbyBtn.classList.toggle('hidden', view !== 'board');
    if (arenaModeBtn) arenaModeBtn.classList.toggle('hidden', view !== 'board');
    if (peekBtn) peekBtn.classList.toggle('hidden', view !== 'board');
    if (wideBtn) wideBtn.classList.toggle('hidden', view !== 'board');
    if (radarBtn) radarBtn.classList.toggle('hidden', view !== 'board');
    if (view !== 'board') {
      peekOcean = false;
      wideScope = false;
      lastDippedState = false;
    }
    updateBoardChromeLabels();
  }

  function drawCanvasSlot(el, c2d, kind, uiPayload, dt) {
    if (!el || !c2d || !matchState) return null;
    const parent = el.parentElement;
    const cssW = Math.max(200, parent ? parent.clientWidth : window.innerWidth);
    const cssH = Math.max(130, parent ? parent.clientHeight : window.innerHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (el.width !== Math.round(cssW * dpr) || el.height !== Math.round(cssH * dpr)) {
      el.width = Math.round(cssW * dpr);
      el.height = Math.round(cssH * dpr);
    }
    c2d.save();
    c2d.scale(dpr, dpr);
    let layout = null;
    if (kind === 'ocean') {
      layout = renderPitBossOceanStage(c2d, cssW, cssH, matchState, uiPayload, oceanFx, dt, animTime);
    } else {
      layout = renderPitBossBoard(c2d, cssW, cssH, matchState, uiPayload, animTime);
    }
    c2d.restore();
    return layout;
  }

  let lastWtW = 0;
  let lastWtH = 0;

  function renderFrame(ts) {
    if (!rootEl || rootEl.classList.contains('hidden')) {
      rafId = null;
      return;
    }
    const dt = lastFrameTs ? Math.min(0.05, Math.max(0.004, (ts - lastFrameTs) / 1000)) : 0.016;
    lastFrameTs = ts;
    animTime += dt;

    if (view === 'board' && matchState) {
      if (replayActive) stepReplay(dt);

      const batchInfo = replayActive ? getCurrentReplayBatchInfo() : null;
      const activeEvt = batchInfo ? batchInfo.displayEvent : null;
      const activeDur = batchInfo ? batchInfo.duration : 1;
      const selOrd = selectedUnitId ? draftOrders[selectedUnitId] : null;
      const dipped = isDippedIntoTheater();
      const wtReady = isWarTableReady();
      const show3d = Boolean(wtReady && (arenaViewMode === 'wartable' || dipped));

      const sharedUi = {
        mode: replayActive ? 'replay' : (isPlacementPhase() ? 'placement' : 'plot'),
        playerSide,
        selectedUnitId,
        selectedPlacementPiece,
        selectedTargetUnitId: selOrd ? selOrd.targetUnitId : null,
        selectedEnvelope,
        draftOrders,
        hoverHex,
        activeRulerPreview,
        replayPoseNormByUnit,
        activeReplayEvent: activeEvt,
        replayEventIdx,
        replayTurn: replayData ? replayData.turn : matchState.turn,
        replayEventProgress: activeEvt ? Math.min(1, replayEventTimer / activeDur) : 0,
        peekMode: peekOcean,
        camAuto,
        cicViewport,
        cicPhosphorState,
        cicRadarSettings,
        cicRadarMode: cicRadarSettings.phosphorMode,
        cicPhosphorEnabled: cicRadarSettings.phosphorMode !== 'dim'
      };

      if (show3d && warTableCanvasEl) {
        const parent = warTableCanvasEl.parentElement;
        const cssW = Math.max(200, parent ? parent.clientWidth : window.innerWidth);
        const cssH = Math.max(160, parent ? parent.clientHeight : window.innerHeight);
        if (cssW !== lastWtW || cssH !== lastWtH) {
          lastWtW = cssW;
          lastWtH = cssH;
          warTable3d.resize(cssW, cssH);
        }
        warTable3d.render(matchState, sharedUi, dt, animTime);
        if (dipped) {
          drawCanvasSlot(miniCicCanvasEl, miniCicCtx, 'cic', sharedUi, dt);
        }
      } else {
        // Fallback / Classic SPA-25G Radar mode
        if (dipped || !oceanFx.camInit || (animTime - lastOceanIdleTs) >= 0.18) {
          lastOceanIdleTs = animTime;
          drawCanvasSlot(theaterCanvasEl, theaterCtx, 'ocean', sharedUi, dt);
        }
        if (dipped) {
          drawCanvasSlot(miniCicCanvasEl, miniCicCtx, 'cic', sharedUi, dt);
        } else {
          lastCicLayout = drawCanvasSlot(canvasEl, ctx, 'cic', sharedUi, dt);
        }
      }

      const tickerEl = rootEl.querySelector('#pbReplayTicker');
      if (tickerEl) {
        const broadcastEvt = replayActive ? activeEvt : (dipped ? showcaseBroadcastEvent : null);
        const showTicker = Boolean(replayActive || (dipped && showcaseBroadcastEvent));
        tickerEl.classList.toggle('hidden', !showTicker);
        if (showTicker) {
          const sig = broadcastEvt
            ? `${replayEventIdx}:${broadcastEvt.beat || ''}:${broadcastEvt.text || ''}:${broadcastEvt.roll ? broadcastEvt.roll.total : ''}`
            : replayBannerText;
          if (sig !== lastBroadcastSig) {
            lastBroadcastSig = sig;
            tickerEl.innerHTML = renderWegoBroadcastHtml(broadcastEvt, replayBannerText);
          }
        }
      }
    }

    rafId = requestAnimationFrame(renderFrame);
  }

  function startLoop() {
    if (!rafId) {
      lastFrameTs = 0;
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function handleKeyDown(e) {
    if (!rootEl || rootEl.classList.contains('hidden') || view !== 'board') return;
    if (e.key === 'Escape' && peekOcean) {
      peekOcean = false;
      showcaseBroadcastEvent = null;
      lastBroadcastSig = '';
      updateBoardChromeLabels();
      return;
    }
    if (e.key === 'q' || e.key === 'Q') cycleSelectedFacing(-1);
    else if (e.key === 'e' || e.key === 'E') cycleSelectedFacing(1);
    else if (e.key === 'Escape' && rulerAimMode) {
      rulerAimMode = false;
      activeRulerPreview = null;
      renderSidebar();
    }
  }

  function ensureDomMounted() {
    if (rootEl) return;
    installHexKeyHoverPopover();
    rootEl = document.createElement('div');
    rootEl.id = 'pitBossOverlay';
    rootEl.style.backgroundColor = '#02040a';
    rootEl.className = 'fixed inset-0 z-50 hidden select-none overflow-hidden';
    rootEl.innerHTML = `
      <!-- LAYER 0 (UNDERNEATH): Fallback 2D Ocean Visual Theater (used only when WebGL is unavailable) -->
      <div class="absolute inset-0 z-0 overflow-hidden">
        <canvas id="pitBossTheaterCanvas" class="block w-full h-full"></canvas>
      </div>

      <!-- LAYER 2 (THEATER CINEMA HUD): Shown during Cinema Dip / WEGO Replay -->
      <div id="pitBossTheaterHud" class="hidden absolute inset-0 z-20 pointer-events-none p-3 sm:p-4 flex flex-col justify-between">
        <div class="flex items-start justify-between gap-2">
          <span id="pbTheaterBadge" class="pb-hud-pod px-3 py-1.5 rounded-lg font-arcade text-[9px] font-black tracking-widest text-amber-200 whitespace-nowrap">🎬 ADMIRALTY WAR TABLE • CINEMA DIP</span>

          <div id="pbReplayTicker" class="hidden pb-wego-broadcast max-w-[66%] px-3.5 py-2 min-w-[300px]"></div>

          <div class="flex items-center gap-1.5 pointer-events-auto shrink-0">
            <button id="pbTheaterCamBtn" type="button" class="pb-hud-pod px-2.5 py-1.5 rounded-lg hover:border-amber-300 font-arcade text-[9px] font-black text-amber-200 cursor-pointer whitespace-nowrap">CAM: CINEMA SWOOP</button>
            <button id="pbTheaterSkipBtn" type="button" class="hidden btn-navy px-3 py-1.5 rounded-lg font-arcade text-[9.5px] font-black text-sky-100 cursor-pointer whitespace-nowrap shadow-lg">SKIP TO TABLE ▶▶</button>
            <button id="pbReturnToCicBtn" type="button" class="hidden pb-campaign-launch-btn px-3 py-1.5 rounded-lg font-arcade text-[9.5px] font-black cursor-pointer whitespace-nowrap">▲ RETURN TO TABLE</button>
          </div>
        </div>

        <div class="flex items-end justify-end">
          <div class="pb-mini-radar-housing w-[248px] h-[160px] overflow-hidden flex flex-col">
            <div class="px-2.5 py-1 bg-[#140a04] border-b border-amber-400/45 flex items-center justify-between font-arcade text-[7px] font-black tracking-widest text-[#ffba49]">
              <span>◈ AN/SPS-67 RADAR SYNC</span>
              <span class="w-1.5 h-1.5 rounded-full bg-[#ff4b1f] inline-block shadow-[0_0_6px_#ff4b1f]"></span>
            </div>
            <div class="relative flex-1 w-full">
              <canvas id="pitBossMiniCicCanvas" class="block w-full h-full"></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- LAYER 1 (TOP): 1986 USS Enterprise Navy CIC Room, Carved Admiralty War Table & AN/SPS-67 Console -->
      <div id="pitBossCicDeck" style="background: radial-gradient(ellipse at 24% 0%, rgba(18, 56, 134, 0.30), rgba(4, 8, 17, 0.96) 58%, rgba(2, 4, 10, 0.98) 100%); transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease;" class="relative z-10 w-full h-full flex flex-col p-2 sm:p-2.5">
        <div class="w-full h-full flex flex-col gap-2">
          <div class="pb-cic-header flex items-center justify-between gap-2 px-3 py-2 shrink-0 min-w-0" style="background-image: linear-gradient(90deg, rgba(6, 12, 24, 0.84) 0%, rgba(6, 12, 24, 0.56) 50%, rgba(6, 12, 24, 0.86) 100%), url('${esc(PIT_BOSS_UI_ASSETS.cicBulkhead)}');">
            <span class="pit-binder-corner pit-binder-corner-tl" aria-hidden="true"></span>
            <span class="pit-binder-corner pit-binder-corner-tr" aria-hidden="true"></span>
            <span class="pit-binder-corner pit-binder-corner-bl" aria-hidden="true"></span>
            <span class="pit-binder-corner pit-binder-corner-br" aria-hidden="true"></span>

            <div class="relative z-10 flex items-center gap-2.5 min-w-0 flex-1">
              <img src="${esc(PIT_UI_ASSETS.squadronCrest)}" alt="Squadron Crest" class="w-9 h-auto shrink-0 hidden sm:block drop-shadow" />
              <span class="px-2 py-0.5 rounded bg-[#2e0b04] border border-amber-400/75 font-arcade text-[8.5px] font-black tracking-widest text-[#ffd28a] shadow-[0_0_10px_rgba(255,132,31,0.28)] whitespace-nowrap shrink-0">◈ CIC // AN/SPS-67</span>
              <h2 class="font-stencil text-xl sm:text-2xl topgun-chrome tracking-wide leading-none whitespace-nowrap shrink-0">CVN-65 ENTERPRISE CIC</h2>
              <span id="pbHeaderMeta" class="font-arcade text-[8.5px] text-amber-200/80 tracking-wider truncate min-w-0">COMBAT INFORMATION CENTER</span>
            </div>
            <div class="relative z-10 flex items-center gap-1.5 shrink-0">
              <button id="pbArenaModeBtn" type="button" title="Switch between 3D Carved Admiralty War Table and 2D SPA-25G CRT Radar Scope" class="hidden px-2.5 py-1.5 rounded font-arcade text-[9px] font-black cursor-pointer whitespace-nowrap">❖ WAR TABLE 3D</button>
              <button id="pbCicRadarToggleBtn" type="button" class="hidden px-2.5 py-1.5 rounded bg-[#041d0c] hover:bg-[#072c13] border border-[#36ff70]/80 font-arcade text-[9px] font-black text-[#8affaa] cursor-pointer whitespace-nowrap shadow-[0_0_12px_rgba(54,255,112,0.28)]">◎ P19 AMBER</button>
              <button id="pbWideScopeBtn" type="button" title="Toggle Full-Width Arena (Collapse/Show Sidebar)" class="hidden px-2.5 py-1.5 rounded bg-[#141210] hover:bg-[#24201b] border border-[#524739] font-arcade text-[9px] font-black text-[#ffd47a] cursor-pointer whitespace-nowrap">◫ WIDE SCOPE</button>
              <button id="pbPeekOceanBtn" type="button" class="hidden btn-navy px-2.5 py-1.5 rounded font-arcade text-[9px] font-black text-sky-200 cursor-pointer whitespace-nowrap">🎬 CINEMA DIP</button>
              <button id="pbReplayLastBtn" type="button" class="hidden pb-campaign-launch-btn px-2.5 py-1.5 rounded font-arcade text-[9px] font-black cursor-pointer whitespace-nowrap">▶ REPLAY TURN</button>
              <button id="pbSkipReplayBtn" type="button" class="hidden btn-navy px-2.5 py-1.5 rounded font-arcade text-[9px] font-black text-sky-200 cursor-pointer whitespace-nowrap">SKIP ▶▶</button>
              <button id="pbBackToLobbyBtn" type="button" class="hidden btn-navy px-2.5 py-1.5 rounded font-arcade text-[9px] font-black text-amber-200 cursor-pointer whitespace-nowrap">◈ SETUP</button>
              <button id="pbCloseBtn" type="button" class="px-3 py-1.5 rounded bg-gradient-to-b from-[#4a100c] to-[#240705] hover:from-[#661812] hover:to-[#360b08] border border-amber-400/65 font-arcade text-[9.5px] font-black text-[#ffd2b5] cursor-pointer whitespace-nowrap shadow-[0_0_10px_rgba(255,66,34,0.24)]">◀ EXIT TO PIT</button>
            </div>
          </div>

          <div id="pitBossLobbyPanel" class="flex-1 min-h-0 max-w-[1600px] w-full mx-auto"></div>

          <div id="pitBossBoardPanel" class="hidden flex-1 min-h-0 flex flex-col lg:flex-row gap-2.5">
            <div class="pb-scope-housing flex-1 min-w-0 flex flex-col overflow-hidden min-h-[340px]">
              <span class="pit-binder-corner pit-binder-corner-tl" aria-hidden="true"></span>
              <span class="pit-binder-corner pit-binder-corner-tr" aria-hidden="true"></span>
              <span class="pit-binder-corner pit-binder-corner-bl" aria-hidden="true"></span>
              <span class="pit-binder-corner pit-binder-corner-br" aria-hidden="true"></span>
              <div class="relative flex-1 min-h-0">
                <canvas id="pitBossCanvas" class="block w-full h-full cursor-crosshair"></canvas>
                <canvas id="pitBossWarTableCanvas" class="hidden block w-full h-full cursor-crosshair absolute inset-0"></canvas>
              </div>
              <div id="pbWarTableControlStrip" class="hidden pb-wartable-strip shrink-0 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="font-arcade text-[7.5px] font-black tracking-widest text-[#f5c76e] mr-0.5 whitespace-nowrap">WAR TABLE 3D:</span>
                  <button id="pbWtDioramaBtn" type="button" title="Tilted 44 deg Carved Admiralty War Table Diorama" class="px-2 py-1 rounded border font-arcade text-[8px] font-black tracking-wider cursor-pointer whitespace-nowrap">DIORAMA 44°</button>
                  <button id="pbWtTacticalBtn" type="button" title="High 78 deg Overhead 3D Tactical View" class="px-2 py-1 rounded border font-arcade text-[8px] font-black tracking-wider cursor-pointer whitespace-nowrap">OVERHEAD 78°</button>
                  <button id="pbWtGridBtn" type="button" title="Cycle Recessed Hex Grid Glow (Faint / On / Off)" class="px-2 py-1 rounded border font-arcade text-[8px] font-black tracking-wider cursor-pointer whitespace-nowrap">GRID: FAINT</button>
                  <button id="pbWtFowBtn" type="button" title="Toggle Visual + Radar Fog of War Shroud" class="hidden px-2 py-1 rounded border font-arcade text-[8px] font-black tracking-wider cursor-pointer whitespace-nowrap">FOW: LIVE</button>
                  <span class="inline-flex items-center rounded border border-[#614a2b] bg-[#161009] overflow-hidden ml-0.5">
                    <button id="pbWtZoomOutBtn" type="button" title="Zoom Table Out" class="px-1.5 py-1 hover:bg-[#2a1e11] font-arcade text-[8px] font-black text-amber-200 cursor-pointer">−</button>
                    <button id="pbWtResetCamBtn" type="button" title="Reset 3D War Table Camera (Right-Drag Orbit, Shift-Drag Pan)" class="px-2 py-1 hover:bg-[#2a1e11] border-x border-[#614a2b] font-arcade text-[8px] font-black text-[#fff275] cursor-pointer">RESET CAM</button>
                    <button id="pbWtZoomInBtn" type="button" title="Zoom Table In" class="px-1.5 py-1 hover:bg-[#2a1e11] font-arcade text-[8px] font-black text-amber-200 cursor-pointer">+</button>
                  </span>
                </div>
                <div id="pbWarTableTelemetry" class="font-mono text-[9px] font-bold tracking-wider text-[#fff275] bg-[#140802] border border-[#d9b36c]/55 rounded px-2 py-0.5 tabular-nums truncate max-w-full">LINK 11 STANDBY • HOVER OR LOCK CONTACT</div>
              </div>
              <div id="pbSps67ControlStrip" class="pb-spa25-strip shrink-0 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="font-arcade text-[7.5px] font-black tracking-widest text-[#ffba49] mr-0.5 whitespace-nowrap">SPA-25G:</span>
                  <button id="pbRadarGridBtn" type="button" title="Toggle Faint / Off / On Hex Grid" class="px-2 py-1 rounded border font-arcade text-[8px] font-black tracking-wider cursor-pointer whitespace-nowrap">GRID: FAINT</button>
                  <button id="pbRadarClutterBtn" type="button" title="Cycle STC Sea &amp; Rain Clutter Gain" class="px-2 py-1 rounded border font-arcade text-[8px] font-black tracking-wider cursor-pointer whitespace-nowrap">STC: MED</button>
                  <button id="pbRadarFtcBtn" type="button" title="Toggle FTC Rain Squall Edge Filter" class="px-2 py-1 rounded border font-arcade text-[8px] font-black tracking-wider cursor-pointer whitespace-nowrap">FTC: OFF</button>
                  <button id="pbRadarSymBtn" type="button" title="Cycle Hybrid / Pure NTDS Link 11 / Raw Radar Video" class="px-2 py-1 rounded border font-arcade text-[8px] font-black tracking-wider cursor-pointer whitespace-nowrap">SYM: HYBRID</button>
                  <button id="pbRadarEmissionBtn" type="button" title="Cycle Antenna RPM / EMCON Passive ESM" class="px-2 py-1 rounded border font-arcade text-[8px] font-black tracking-wider cursor-pointer whitespace-nowrap">ANT: 15 RPM</button>
                  <button id="pbRadarDecayBtn" type="button" title="Cycle CRT Phosphor Persistence Decay" class="px-2 py-1 rounded border font-arcade text-[8px] font-black tracking-wider cursor-pointer whitespace-nowrap">DECAY: LONG</button>
                  <button id="pbRadarFowBtn" type="button" title="Toggle Visual + Radar Fog of War" class="hidden px-2 py-1 rounded border font-arcade text-[8px] font-black tracking-wider cursor-pointer whitespace-nowrap">FOW: LIVE</button>
                  <span class="inline-flex items-center rounded border border-[#524330] bg-[#14100b] overflow-hidden ml-0.5">
                    <button id="pbZoomOutBtn" type="button" title="Zoom Scope Out" class="px-1.5 py-1 hover:bg-[#262019] font-arcade text-[8px] font-black text-amber-200 cursor-pointer">−</button>
                    <button id="pbZoomResetBtn" type="button" title="Reset Scope Zoom (1.0x Full Chart)" class="px-1.5 py-1 hover:bg-[#262019] border-x border-[#524330] font-arcade text-[8px] font-black text-[#fff275] tabular-nums cursor-pointer">1.0×</button>
                    <button id="pbZoomInBtn" type="button" title="Zoom Scope In (Drag to Pan)" class="px-1.5 py-1 hover:bg-[#262019] font-arcade text-[8px] font-black text-amber-200 cursor-pointer">+</button>
                  </span>
                </div>
                <div id="pbHookedTrackTelemetry" class="font-mono text-[9px] font-bold tracking-wider text-[#fff275] bg-[#140802] border border-[#ff8c00]/55 rounded px-2 py-0.5 tabular-nums truncate max-w-full">LINK 11 STANDBY • HOVER OR LOCK CONTACT</div>
              </div>
            </div>
            <div id="pitBossSidebar" class="w-full lg:w-[348px] xl:w-[368px] shrink-0 flex flex-col gap-2 min-h-0 overflow-y-auto pr-0.5"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(rootEl);

    canvasEl = rootEl.querySelector('#pitBossCanvas');
    ctx = canvasEl ? canvasEl.getContext('2d') : null;
    if (canvasEl) {
      canvasEl.addEventListener('pointerdown', (e) => {
        if (cicViewport.zoom > 1.01) {
          isPanningCic = true;
          panStartX = e.clientX;
          panStartY = e.clientY;
          panOrigX = cicViewport.panX;
          panOrigY = cicViewport.panY;
          panMovedDist = 0;
        } else {
          panMovedDist = 0;
        }
      });
      canvasEl.addEventListener('pointermove', (e) => {
        if (isPanningCic) {
          const dx = e.clientX - panStartX;
          const dy = e.clientY - panStartY;
          panMovedDist = Math.max(panMovedDist, Math.hypot(dx, dy));
          if (panMovedDist > 5) {
            cicViewport.panX = panOrigX + dx;
            cicViewport.panY = panOrigY + dy;
            return;
          }
        }
        handleBoardPointerMove(e, canvasEl, lastCicLayout);
      });
      const endPan = () => {
        isPanningCic = false;
      };
      canvasEl.addEventListener('pointerup', endPan);
      canvasEl.addEventListener('pointerleave', endPan);
      canvasEl.addEventListener('wheel', (e) => {
        if (!matchState || replayActive) return;
        e.preventDefault();
        const step = e.deltaY < 0 ? 0.25 : -0.25;
        setCicZoom(cicViewport.zoom + step);
      }, { passive: false });
      canvasEl.addEventListener('click', (e) => handleBoardClick(e, canvasEl, lastCicLayout));
    }

    warTableCanvasEl = rootEl.querySelector('#pitBossWarTableCanvas');
    if (warTableCanvasEl) {
      warTableCanvasEl.addEventListener('pointermove', handleWarTablePointerMove);
      warTableCanvasEl.addEventListener('click', handleWarTableClick);
    }

    theaterCanvasEl = rootEl.querySelector('#pitBossTheaterCanvas');
    theaterCtx = theaterCanvasEl ? theaterCanvasEl.getContext('2d') : null;
    miniCicCanvasEl = rootEl.querySelector('#pitBossMiniCicCanvas');
    miniCicCtx = miniCicCanvasEl ? miniCicCanvasEl.getContext('2d') : null;

    rootEl.querySelector('#pbCloseBtn').addEventListener('click', close);
    rootEl.querySelector('#pbArenaModeBtn').addEventListener('click', () => {
      if (!isWarTableReady()) ensureWarTableInitialized();
      if (!isWarTableReady()) return;
      arenaViewMode = arenaViewMode === 'wartable' ? 'radar' : 'wartable';
      lastWtW = 0;
      lastWtH = 0;
      updateBoardChromeLabels();
      cicAudio.brassSwitch();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbWtDioramaBtn').addEventListener('click', () => {
      warTablePreset = 'diorama';
      if (isWarTableReady()) warTable3d.setCameraPreset('diorama', false);
      updateBoardChromeLabels();
      cicAudio.brassSwitch();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbWtTacticalBtn').addEventListener('click', () => {
      warTablePreset = 'tactical';
      if (isWarTableReady()) warTable3d.setCameraPreset('tactical', false);
      updateBoardChromeLabels();
      cicAudio.brassSwitch();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbWtGridBtn').addEventListener('click', () => {
      cycleRadarSetting(cicRadarSettings, 'hexGridMode');
      updateBoardChromeLabels();
      cicAudio.brassSwitch();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbWtFowBtn').addEventListener('click', () => {
      cycleRadarSetting(cicRadarSettings, 'fogOfWar');
      if (matchState) updateMatchFogOfWar(matchState, cicRadarSettings);
      updateBoardChromeLabels();
      renderSidebar();
      cicAudio.brassSwitch();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbWtZoomOutBtn').addEventListener('click', () => {
      if (isWarTableReady()) warTable3d.zoomBy(0.18);
      cicAudio.brassSwitch();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbWtResetCamBtn').addEventListener('click', () => {
      if (isWarTableReady()) warTable3d.setCameraPreset(warTablePreset, false);
      cicAudio.brassSwitch();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbWtZoomInBtn').addEventListener('click', () => {
      if (isWarTableReady()) warTable3d.zoomBy(-0.16);
      cicAudio.brassSwitch();
      if (audio && audio.click) audio.click();
    });

    rootEl.querySelector('#pbCicRadarToggleBtn').addEventListener('click', () => {
      cycleRadarSetting(cicRadarSettings, 'phosphorMode');
      updateBoardChromeLabels();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbWideScopeBtn').addEventListener('click', () => {
      wideScope = !wideScope;
      lastWtW = 0;
      lastWtH = 0;
      updateBoardChromeLabels();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbRadarGridBtn').addEventListener('click', () => {
      cycleRadarSetting(cicRadarSettings, 'hexGridMode');
      updateBoardChromeLabels();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbRadarFtcBtn').addEventListener('click', () => {
      cycleRadarSetting(cicRadarSettings, 'ftcOn');
      if (matchState) updateMatchFogOfWar(matchState, cicRadarSettings);
      updateBoardChromeLabels();
      renderSidebar();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbRadarFowBtn').addEventListener('click', () => {
      cycleRadarSetting(cicRadarSettings, 'fogOfWar');
      if (matchState) updateMatchFogOfWar(matchState, cicRadarSettings);
      updateBoardChromeLabels();
      renderSidebar();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbRadarEmissionBtn').addEventListener('click', () => {
      cycleRadarSetting(cicRadarSettings, 'emissionMode');
      if (matchState) updateMatchFogOfWar(matchState, cicRadarSettings);
      updateBoardChromeLabels();
      renderSidebar();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbRadarDecayBtn').addEventListener('click', () => {
      cycleRadarSetting(cicRadarSettings, 'persistence');
      updateBoardChromeLabels();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbRadarClutterBtn').addEventListener('click', () => {
      cycleRadarSetting(cicRadarSettings, 'clutterGain');
      if (matchState) updateMatchFogOfWar(matchState, cicRadarSettings);
      updateBoardChromeLabels();
      renderSidebar();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbRadarSymBtn').addEventListener('click', () => {
      cycleRadarSetting(cicRadarSettings, 'symbologyMode');
      updateBoardChromeLabels();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbZoomOutBtn').addEventListener('click', () => {
      setCicZoom(cicViewport.zoom - 0.35);
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbZoomResetBtn').addEventListener('click', () => {
      setCicZoom(1.0, true);
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbZoomInBtn').addEventListener('click', () => {
      setCicZoom(cicViewport.zoom + 0.35);
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbPeekOceanBtn').addEventListener('click', () => {
      peekOcean = true;
      lastWtW = 0;
      lastWtH = 0;
      updateBoardChromeLabels();
      cicAudio.brassSwitch();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbReturnToCicBtn').addEventListener('click', () => {
      peekOcean = false;
      showcaseBroadcastEvent = null;
      lastBroadcastSig = '';
      lastWtW = 0;
      lastWtH = 0;
      updateBoardChromeLabels();
      cicAudio.brassSwitch();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbTheaterCamBtn').addEventListener('click', () => {
      camAuto = !camAuto;
      if (isWarTableReady() && isDippedIntoTheater()) {
        warTable3d.setAutoCinema(camAuto);
        warTable3d.setCameraPreset(camAuto ? 'cinema' : 'diorama', false);
      }
      cicAudio.brassSwitch();
      updateBoardChromeLabels();
    });
    rootEl.querySelector('#pbTheaterSkipBtn').addEventListener('click', finishReplayAnimation);
    rootEl.querySelector('#pbBackToLobbyBtn').addEventListener('click', () => {
      replayActive = false;
      peekOcean = false;
      showcaseBroadcastEvent = null;
      lastBroadcastSig = '';
      lastDippedState = false;
      view = 'lobby';
      cicAudio.brassSwitch();
      updateShellVisibility();
      renderLobby();
      refreshAsyncMatchList();
    });
    rootEl.querySelector('#pbReplayLastBtn').addEventListener('click', () => {
      if (matchState && matchState.lastReplay) {
        const anchorUnits = lastReplayBeforeUnits
          ? lastReplayBeforeUnits.map((u) => ({ ...u }))
          : matchState.units.map((u) => ({ ...u }));
        startReplayAnimation(anchorUnits, matchState.lastReplay);
      }
    });
    rootEl.querySelector('#pbSkipReplayBtn').addEventListener('click', finishReplayAnimation);
    window.addEventListener('keydown', handleKeyDown);
  }

  function open() {
    ensureDomMounted();
    rootEl.classList.remove('hidden');
    view = 'lobby';
    peekOcean = false;
    showcaseBroadcastEvent = null;
    lastBroadcastSig = '';
    lastDippedState = false;
    statusNotice = '';
    updateShellVisibility();
    renderLobby();
    refreshAsyncMatchList();
  }

  function close() {
    stopLoop();
    peekOcean = false;
    showcaseBroadcastEvent = null;
    lastBroadcastSig = '';
    lastDippedState = false;
    if (warTable3d) {
      warTable3d.dispose();
      warTable3d = null;
      warTableInitTried = false;
      lastWtW = 0;
      lastWtH = 0;
    }
    if (rootEl) {
      rootEl.classList.remove('pb-cinema-dip-active');
      rootEl.classList.add('hidden');
    }
    if (typeof onClose === 'function') onClose();
  }

  const controllerApi = {
    open,
    close,
    launchSoloAiMatch,
    launchCampaignMission,
    setArenaViewMode: (mode) => {
      if (mode !== 'wartable' && mode !== 'radar') return;
      if (mode === 'wartable' && !isWarTableReady()) ensureWarTableInitialized();
      arenaViewMode = (mode === 'wartable' && isWarTableReady()) ? 'wartable' : 'radar';
      lastWtW = 0;
      lastWtH = 0;
      updateBoardChromeLabels();
    },
    setWarTablePreset: (preset, instant = false) => {
      if (preset === 'diorama' || preset === 'tactical') warTablePreset = preset;
      if (isWarTableReady()) warTable3d.setCameraPreset(preset, instant);
      updateBoardChromeLabels();
    },
    setShowcaseEyeLevel: () => {
      if (!isWarTableReady()) ensureWarTableInitialized();
      if (isWarTableReady() && matchState && typeof warTable3d.setShowcaseEyeLevel === 'function') {
        warTable3d.setShowcaseEyeLevel(matchState);
        return true;
      }
      return false;
    },
    dipCinema: (on, instant = false) => {
      peekOcean = Boolean(on);
      if (!on) {
        showcaseBroadcastEvent = null;
        lastBroadcastSig = '';
      }
      lastWtW = 0;
      lastWtH = 0;
      updateBoardChromeLabels();
      if (on && instant && isWarTableReady()) {
        warTable3d.setCameraPreset(camAuto ? 'cinema' : 'diorama', true);
      }
    },
    triggerShowcaseCombat: () => {
      if (!isWarTableReady()) ensureWarTableInitialized();
      if (isWarTableReady() && matchState) {
        warTable3d.triggerShowcaseCombat(matchState);
        const leadBlue = matchState.units.find((u) => u.alive && u.side === playerSide && ((u.sheet && u.sheet.aircraftId === 'f14') || u.aircraftId === 'f14'))
          || matchState.units.find((u) => u.alive && u.side === playerSide);
        const enemyShip = (matchState.map && Array.isArray(matchState.map.ships))
          ? matchState.map.ships.find((s) => s.side !== playerSide)
          : null;
        showcaseBroadcastEvent = {
          beat: 'BEAT 3',
          type: 'attack',
          attackerId: leadBlue ? leadBlue.id : null,
          actorCallsign: leadBlue && leadBlue.sheet ? leadBlue.sheet.callsign : 'COWBOY',
          weaponLabel: 'AIM-54 PHOENIX',
          text: `${leadBlue && leadBlue.sheet ? leadBlue.sheet.callsign : 'COWBOY'} strikes ${enemyShip ? (enemyShip.shortName || enemyShip.label) : 'KIROV'} & FENCER-1 in storm squall!`,
          roll: { dice: [6, 5], total: 11 },
          tn: 7,
          hit: true,
          crit: true,
          damage: 64,
          shipOnFire: true,
          splashed: false
        };
        lastBroadcastSig = '';
        return true;
      }
      return false;
    },
    getWarTableCameraState: () => (isWarTableReady() ? warTable3d.getCameraState() : null),
    getState: () => ({
      view,
      arenaViewMode,
      warTableReady: isWarTableReady(),
      warTablePreset,
      phase: matchState ? matchState.phase : null,
      peekOcean,
      cicViewport: { ...cicViewport },
      selectedPlacementPiece,
      cicRadarMode: cicRadarSettings.phosphorMode,
      cicRadarSettings: { ...cicRadarSettings },
      cicPhosphorEnabled: cicRadarSettings.phosphorMode !== 'dim',
      dipped: isDippedIntoTheater(),
      matchState,
      selectedUnitId,
      rulerAimMode,
      replayActive
    })
  };

  if (typeof window !== 'undefined') {
    window.__pitBossDebug = controllerApi;
  }

  return controllerApi;
}
