// ============================================================
// PIT BOSS: 1986 CIC TABLETOP CONTROLLER & INTERACTIVE UI
// ============================================================
// Self-contained overlay mounted lazily from The Pit Hub corner button.
// Supports Solo vs Tactical AI and Server-Hosted Async Multiplayer via
// pitBossClient.js + server/pitServer.mjs.

import {
  HEX_FACING_DIRS,
  facingToRad,
  hexKey,
  hexToUnitPos,
  hexToPixel,
  computeFlightEnvelope,
  bearingBetweenHexes
} from './pitBossHex.js';
import {
  PIT_BOSS_LOANER_CARDS,
  buildPitBossDatasheet,
  getDefaultLoanerSquad
} from './pitBossUnits.js';
import {
  createPitBossMatch,
  getUnitEffectiveMoveLimits,
  computeAttackBreakdown,
  resolvePitBossTurn
} from './pitBossEngine.js';
import { computePitBossAiOrders } from './pitBossAi.js';
import {
  renderPitBossBoard,
  pickHexAtPixel,
  pixelToUnitPos,
  createCicPhosphorState,
  resetCicPhosphorState
} from './pitBossRenderer.js';
import {
  createOceanStageFx,
  resetOceanStageFx,
  renderPitBossOceanStage
} from './pitBossOceanStage.js';
import {
  listPitBossMatches,
  createPitBossAsyncMatch,
  joinPitBossAsyncMatch,
  fetchPitBossAsyncMatch,
  submitPitBossAsyncOrders
} from './pitBossClient.js';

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
  let canvasEl = null;        // Full-size 1986 CIC Plotting Table canvas
  let ctx = null;
  let theaterCanvasEl = null; // Full-screen Level 1 Indian Ocean Visual Theater underneath!
  let theaterCtx = null;
  let miniCicCanvasEl = null; // Subtle corner CIC radar minimap during Indian Ocean dip-down
  let miniCicCtx = null;
  let rafId = null;
  let lastCicLayout = null;
  let animTime = 0;
  let lastFrameTs = 0;
  let lastOceanIdleTs = 0;

  // Layered Theater Dip-Down & Player-Side P39 CIC Phosphor Radar controls
  let peekOcean = false;
  let camAuto = true;
  let cicPhosphorEnabled = true;
  let replayHoldTimer = 0;
  const oceanFx = createOceanStageFx();
  const cicPhosphorState = createCicPhosphorState();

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

  // Plotting state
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

  function initDraftOrdersForTurn() {
    draftOrders = {};
    rulerAimMode = false;
    activeRulerPreview = null;
    if (!matchState) return;

    const friendlies = matchState.units.filter((u) => u.alive && u.side === playerSide);
    const hostiles = matchState.units.filter((u) => u.alive && u.side !== playerSide);
    for (const u of friendlies) {
      const limits = getUnitEffectiveMoveLimits(u, false);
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
        rulerAngleRad: focus ? bearingBetweenHexes({ col: d0.col, row: d0.row }, focus) : facingToRad(d0.facing),
        rulerDistUnits: u.sheet.rulerSpecial ? u.sheet.rulerSpecial.rangeUnits * 0.72 : 3.5
      };
    }

    selectedUnitId = friendlies[0] ? friendlies[0].id : null;
    rebuildSelectedEnvelope();
  }

  function rebuildSelectedEnvelope() {
    selectedEnvelope = null;
    if (!matchState || !selectedUnitId) return;
    const u = matchState.units.find((x) => x.id === selectedUnitId && x.alive && x.side === playerSide);
    if (!u) return;
    const ord = draftOrders[u.id];
    const limits = getUnitEffectiveMoveLimits(u, Boolean(ord && ord.useAfterburner));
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

  function updateBoardChromeLabels() {
    if (!rootEl) return;
    const dipped = isDippedIntoTheater();
    const cicDeck = rootEl.querySelector('#pitBossCicDeck');
    const theaterHud = rootEl.querySelector('#pitBossTheaterHud');
    const theaterBadge = rootEl.querySelector('#pbTheaterBadge');
    const camBtn = rootEl.querySelector('#pbTheaterCamBtn');
    const returnBtn = rootEl.querySelector('#pbReturnToCicBtn');
    const theaterSkipBtn = rootEl.querySelector('#pbTheaterSkipBtn');
    const peekBtn = rootEl.querySelector('#pbPeekOceanBtn');
    const radarBtn = rootEl.querySelector('#pbCicRadarToggleBtn');

    if (cicDeck) {
      cicDeck.style.transform = dipped ? 'translateY(-104%)' : 'translateY(0)';
      cicDeck.style.opacity = dipped ? '0' : '1';
      cicDeck.style.pointerEvents = dipped ? 'none' : 'auto';
    }
    if (theaterHud) {
      theaterHud.classList.toggle('hidden', !dipped);
    }
    if (theaterBadge) {
      theaterBadge.textContent = replayActive
        ? '🎬 INDIAN OCEAN THEATER • LIVE BATTLE CHESS'
        : '🌊 INDIAN OCEAN THEATER • SQUADRON HOLDING STATION';
    }
    if (camBtn) {
      camBtn.textContent = camAuto ? 'CAM: AUTO' : 'CAM: WIDE';
    }
    if (theaterSkipBtn) {
      theaterSkipBtn.classList.toggle('hidden', !replayActive);
    }
    if (returnBtn) {
      returnBtn.classList.toggle('hidden', replayActive);
    }
    if (peekBtn) {
      peekBtn.classList.toggle('hidden', view !== 'board');
    }
    if (radarBtn) {
      radarBtn.textContent = cicPhosphorEnabled ? '◎ P39 RADAR: ON' : '◎ P39 RADAR: DIM';
      radarBtn.className = cicPhosphorEnabled
        ? 'px-2.5 py-1.5 rounded-lg bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-400/75 font-arcade text-[9px] font-black text-emerald-200 cursor-pointer whitespace-nowrap'
        : 'px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-600 font-arcade text-[9px] font-black text-slate-400 cursor-pointer whitespace-nowrap';
      radarBtn.classList.toggle('hidden', view !== 'board');
    }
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
    replayActive = true;
    replayHoldTimer = 0;
    replayData = replay;
    replayBeforeUnits = beforeUnitsSnapshot || matchState.units.map((u) => ({ ...u }));
    lastReplayBeforeUnits = replayBeforeUnits.map((u) => ({ ...u }));
    replayEventIdx = 0;
    replayEventTimer = 0;
    replayBannerText = `TURN ${replay.turn} • DIPPING INTO INDIAN OCEAN THEATER...`;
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
    if (audio && audio.click) audio.click();
    updateBoardChromeLabels();
    renderSidebar();
  }

  function finishReplayAnimation() {
    replayActive = false;
    replayHoldTimer = 0;
    replayData = null;
    replayBannerText = '';
    oceanFx.triggeredEventKey = null;
    initDraftOrdersForTurn();
    updateBoardChromeLabels();
    renderSidebar();
  }

  function getEventDurationSec(ev) {
    if (!ev) return 0.45;
    if (ev.type === 'initiative') return 0.90;
    if (ev.type === 'move') return Math.max(0.82, Math.min(1.55, ((ev.path && ev.path.length) || 2) * 0.26));
    if (ev.type === 'ruler_cone' || ev.type === 'ruler_line' || ev.type === 'ruler_circle' || ev.type === 'ruler_blink') return 1.12;
    if (ev.type === 'attack') return ev.splashed ? 1.50 : 1.18;
    if (ev.type === 'time_trait') return 0.80;
    return 0.62;
  }

  function stepReplay(dt) {
    if (!replayActive || !replayData) return;
    const evts = replayData.events;
    if (replayEventIdx >= evts.length) {
      // Brief 0.72s dramatic settle hold so the last explosion/2D6 dice callout finishes cleanly before CIC returns!
      replayHoldTimer += dt;
      if (replayHoldTimer >= 0.72) {
        finishReplayAnimation();
      }
      return;
    }
    const ev = evts[replayEventIdx];
    const dur = getEventDurationSec(ev);
    const prevTimer = replayEventTimer;
    const prevProg = Math.min(1, prevTimer / dur);
    replayEventTimer += dt;
    const prog = Math.min(1, replayEventTimer / dur);
    replayBannerText = `${ev.beat} • ${ev.text}`;

    // Phase 1 Audio: Beat onset / weapon launch / radar sweep / supersonic burst
    if (prevTimer === 0 && audio) {
      if (ev.type === 'move') {
        if (ev.useAfterburner && audio.afterburnerPulse) audio.afterburnerPulse();
        if (ev.from && ev.to && ev.from.altitude !== ev.to.altitude && audio.planeSwap) {
          audio.planeSwap(ev.to.altitude === 1);
        }
      } else if (ev.type === 'ruler_cone') {
        if (audio.rwrLockWarn) audio.rwrLockWarn(0.70);
        if (ev.affected && ev.affected.length > 0 && audio.armed) audio.armed();
      } else if (ev.type === 'ruler_line') {
        if (ev.specialId === 'sonic_corridor' && audio.sonicBoom) audio.sonicBoom();
        else if (ev.specialId === 'harpoon_salvo' && audio.phoenix) audio.phoenix();
        else if (audio.vulcan) audio.vulcan();
      } else if (ev.type === 'ruler_circle') {
        if (audio.explode) audio.explode(true);
      } else if (ev.type === 'ruler_blink') {
        if (audio.a57SonicCone) audio.a57SonicCone();
      } else if (ev.type === 'time_trait') {
        if ((ev.traitId === 'swept_wing_snap' || ev.traitId === 'mach3_flash') && audio.sonicBoom) audio.sonicBoom();
        else if (audio.armed) audio.armed();
      } else if (ev.type === 'attack') {
        if (ev.weaponKind === 'gun' && audio.vulcan) audio.vulcan();
        else if (ev.weaponKind === 'ir_missile' && audio.foxTwo) audio.foxTwo();
        else if (ev.weaponId === 'aim54' && audio.phoenix) audio.phoenix();
        else if (audio.sparrow) audio.sparrow();
      }
    }

    // Phase 2 Audio: Impact, chaff decoy save, crit crunch, or splashdown!
    if (prevProg < 0.48 && prog >= 0.48 && audio) {
      if (ev.type === 'attack') {
        if (ev.flareSaved) {
          if (audio.chaff) audio.chaff();
        } else if (ev.splashed) {
          if (audio.explode) audio.explode(true);
          if (audio.waterSplash) audio.waterSplash();
        } else if (ev.crit) {
          if (audio.explode) audio.explode(false);
          if (audio.wingCrunch) audio.wingCrunch(true);
        } else if (ev.hit) {
          if (audio.hit) audio.hit(ev.weaponKind === 'gun' ? 'gun' : 'missile');
        } else if (audio.ricochet) {
          audio.ricochet();
        }
      } else if (ev.type === 'burn') {
        if (audio.explode) audio.explode(Boolean(ev.splashed));
      }
    }

    // Smoothly interpolate unit position along curved hex spline in unit space
    if (ev.type === 'move' && Array.isArray(ev.path) && ev.path.length >= 2) {
      const segs = ev.path.length - 1;
      const easedProg = prog < 0.5
        ? 2 * prog * prog
        : 1 - Math.pow(-2 * prog + 2, 2) * 0.5;
      const f = easedProg * segs;
      const idx = Math.min(segs - 1, Math.floor(f));
      const localT = f - idx;
      const a = ev.path[idx];
      const b = ev.path[idx + 1];
      const uA = hexToUnitPos(a.col, a.row);
      const uB = hexToUnitPos(b.col, b.row);
      const pose = replayPoseNormByUnit.get(ev.unitId);
      if (pose) {
        const nextUx = uA.x + (uB.x - uA.x) * localT;
        const nextUy = uA.y + (uB.y - uA.y) * localT;
        const dx = nextUx - pose.ux;
        const dy = nextUy - pose.uy;
        pose.ux = nextUx;
        pose.uy = nextUy;
        const desiredHeading = Math.hypot(dx, dy) > 0.002 ? Math.atan2(dy, dx) : facingToRad(b.facing);
        pose.facingRad = lerpAngleRad(pose.facingRad, desiredHeading, Math.min(1, dt * 11));
        if (ev.to && prog >= 0.45) {
          pose.altitude = ev.to.altitude;
        }
        if (prog >= 0.99 && ev.to) {
          const uEnd = hexToUnitPos(ev.to.col, ev.to.row);
          pose.col = ev.to.col;
          pose.row = ev.to.row;
          pose.ux = uEnd.x;
          pose.uy = uEnd.y;
          pose.facingRad = facingToRad(ev.to.facing);
          pose.altitude = ev.to.altitude;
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
      replayEventIdx += 1;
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
    matchState = createPitBossMatch({
      format: setupFormat,
      p1Cards,
      p2Cards,
      p1Name,
      p2Name: 'CIC TACTICAL AI',
      mapTheme: setupTheme,
      seed: Date.now() & 0x7fffffff
    });
    view = 'board';
    replayActive = false;
    lastReplayBeforeUnits = null;
    resetOceanStageFx(oceanFx);
    resetCicPhosphorState(cicPhosphorState);
    initDraftOrdersForTurn();
    updateShellVisibility();
    updateBoardChromeLabels();
    renderSidebar();
    startLoop();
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
    resetOceanStageFx(oceanFx);
    resetCicPhosphorState(cicPhosphorState);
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

  function handleBoardPointerMove(e, targetCanvas, targetLayout) {
    if (!targetCanvas || !targetLayout || !matchState || replayActive) return;
    const rect = targetCanvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    hoverHex = pickHexAtPixel(px, py, targetLayout);

    if (rulerAimMode && selectedUnitId) {
      const u = matchState.units.find((x) => x.id === selectedUnitId && x.alive);
      const ord = u && draftOrders[u.id];
      if (u && ord && u.sheet.rulerSpecial) {
        const sp = u.sheet.rulerSpecial;
        const isBeat0 = sp.id === 'aps138_paint_cone' || sp.id === 'alq99_jam_cone';
        const oCol = isBeat0 ? u.col : ord.destCol;
        const oRow = isBeat0 ? u.row : ord.destRow;
        const origU = hexToUnitPos(oCol, oRow);
        const curU = pixelToUnitPos(px, py, targetLayout);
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

  function handleBoardClick(e, targetCanvas, targetLayout) {
    if (!targetCanvas || !targetLayout || !matchState || replayActive) return;
    if (matchMode === 'async' && hasCommittedAsync) return;
    const rect = targetCanvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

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

    const clickedHex = pickHexAtPixel(px, py, targetLayout);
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

    // 3. Clicking an enemy unit locks it as primary target for selected unit
    const enemyHere = matchState.units.find((u) => u.alive && u.side !== playerSide && u.col === clickedHex.col && u.row === clickedHex.row);
    if (enemyHere && selectedUnitId && draftOrders[selectedUnitId]) {
      draftOrders[selectedUnitId].targetUnitId = enemyHere.id;
      if (audio && audio.armed) audio.armed();
      renderSidebar();
      return;
    }

    // 4. Clicking a reachable hex inside selected unit's flight envelope plots its curved path (re-click cycles legal facings!)
    if (selectedUnitId && selectedEnvelope && draftOrders[selectedUnitId]) {
      const list = selectedEnvelope.byHex.get(hexKey(clickedHex.col, clickedHex.row));
      if (list && list.length > 0) {
        const ord = draftOrders[selectedUnitId];
        let pickIdx = 0;
        if (ord.destCol === clickedHex.col && ord.destRow === clickedHex.row) {
          const curIdx = list.findIndex((item) => item.facing === ord.destFacing);
          pickIdx = curIdx >= 0 ? (curIdx + 1) % list.length : 0;
        }
        const chosen = list[pickIdx];
        ord.destCol = chosen.col;
        ord.destRow = chosen.row;
        ord.destFacing = chosen.facing;
        ord.steps = chosen.steps;
        ord.path = chosen.path;
        if (audio && audio.click) audio.click();
        renderSidebar();
      }
    }
  }

  function cycleSelectedFacing(delta) {
    if (!selectedUnitId || !selectedEnvelope || !draftOrders[selectedUnitId]) return;
    const ord = draftOrders[selectedUnitId];
    const list = selectedEnvelope.byHex.get(hexKey(ord.destCol, ord.destRow));
    if (!list || list.length <= 1) return;
    const curIdx = list.findIndex((x) => x.facing === ord.destFacing);
    const nextIdx = (((curIdx >= 0 ? curIdx : 0) + delta) % list.length + list.length) % list.length;
    const chosen = list[nextIdx];
    ord.destFacing = chosen.facing;
    ord.path = chosen.path;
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

    host.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full overflow-y-auto pr-1">
        <div class="lg:col-span-7 flex flex-col gap-3">
          <div class="rounded-xl p-3.5 bg-slate-950/90 border border-amber-500/45">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <div class="font-arcade text-[9px] font-black tracking-widest text-amber-300">TACTICAL SORTIE CONFIG</div>
                <div class="text-[11px] text-slate-300">Hex movement + brass Free-Ruler templates + BattleTech 2D6 checks (zero-risk friendly testing).</div>
              </div>
              <span class="px-2.5 py-1 rounded-md bg-amber-950/90 border border-amber-400/70 font-arcade text-[10px] font-black text-amber-200 tabular-nums">SQUAD ${totalBV} BV</span>
            </div>

            <div class="grid grid-cols-3 gap-2 mb-2.5">
              ${['1v1', '2v2', '4v4'].map((f) => `
                <button type="button" data-pb-format="${f}" class="py-2 px-2 rounded-lg font-arcade text-[10px] font-black border cursor-pointer transition ${
                  setupFormat === f
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                    : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:text-white'
                }">${f.toUpperCase()} ${f === '1v1' ? 'DUEL' : (f === '2v2' ? 'ELEMENT' : 'SQUADRON')}</button>
              `).join('')}
            </div>

            <div class="grid grid-cols-2 gap-2 mb-3">
              ${[
                { id: 'pacific', label: 'INDIAN OCEAN • CHART 86-A' },
                { id: 'hormuz', label: 'STRAIT OF HORMUZ • CHART 86-B' }
              ].map((t) => `
                <button type="button" data-pb-theme="${t.id}" class="py-1.5 px-2.5 rounded-lg font-arcade text-[9px] font-black border cursor-pointer transition ${
                  setupTheme === t.id
                    ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                    : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:text-white'
                }">${t.label}</button>
              `).join('')}
            </div>

            <div class="font-arcade text-[9px] font-black tracking-widest text-sky-300 mb-2">
              SELECT ${need} AIRCRAFT (${selectedSquadIds.length} / ${need}) • VAULT CARDS + LOANERS
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
              ${pool.map((item) => {
                const picked = selectedSquadIds.includes(item.card.id);
                const sh = item.sheet;
                return `
                  <button type="button" data-pb-card="${esc(item.card.id)}" class="p-2.5 rounded-lg text-left border transition cursor-pointer ${
                    picked
                      ? 'bg-emerald-950/75 border-emerald-400 shadow-md'
                      : 'bg-slate-900/85 border-slate-700/80 hover:border-sky-400/60'
                  }">
                    <div class="flex items-center justify-between gap-1.5">
                      <span class="font-arcade text-[10px] font-black text-white truncate">${picked ? '✓ ' : ''}${esc(sh.callsign)} • ${esc(sh.aircraftId.toUpperCase())}</span>
                      <span class="font-arcade text-[8.5px] font-black px-1.5 py-0.5 rounded bg-slate-950 border border-amber-400/50 text-amber-300 whitespace-nowrap">${sh.bv} BV</span>
                    </div>
                    <div class="text-[9.5px] text-slate-300 truncate mt-0.5">${esc(sh.title)} (${item.source})</div>
                    <div class="flex flex-wrap gap-1 mt-1.5">
                      <span class="px-1.5 py-0.5 rounded bg-sky-950/90 border border-sky-500/40 font-arcade text-[7.5px] text-sky-200">${esc(sh.timeTrait.beatLabel)}</span>
                      <span class="px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-500/40 font-arcade text-[7.5px] text-amber-200">⚡ ${esc(sh.rulerSpecial.name)}</span>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3 pt-3 border-t border-slate-800">
              <button id="pbLaunchAiBtn" type="button" class="py-2.5 px-3 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 border border-emerald-300 font-arcade text-[11px] font-black tracking-wider text-white cursor-pointer shadow-lg">
                ▶ PLAY VS TACTICAL AI
              </button>
              <button id="pbHostAsyncBtn" type="button" class="py-2.5 px-3 rounded-xl bg-amber-600/85 hover:bg-amber-500 border border-amber-300 font-arcade text-[11px] font-black tracking-wider text-slate-950 cursor-pointer shadow-lg">
                📡 HOST ASYNC MATCH
              </button>
            </div>
          </div>
        </div>

        <div class="lg:col-span-5 flex flex-col gap-3">
          <div class="rounded-xl p-3.5 bg-slate-950/90 border border-sky-500/40 flex flex-col gap-3">
            <div class="flex items-center justify-between">
              <div class="font-arcade text-[9.5px] font-black tracking-widest text-sky-300">SERVER-HOSTED ASYNC MATCHES</div>
              <button id="pbRefreshAsyncBtn" type="button" class="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-600 font-arcade text-[8.5px] font-black text-sky-200 cursor-pointer">↻ REFRESH</button>
            </div>

            ${statusNotice ? `<div class="px-2.5 py-2 rounded-lg bg-amber-950/80 border border-amber-400/60 text-[10.5px] text-amber-100 font-semibold">${esc(statusNotice)}</div>` : ''}

            <div class="flex gap-2">
              <input id="pbJoinCodeInput" type="text" maxlength="8" placeholder="MATCH CODE (e.g. VIPER7)" class="flex-1 px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-600 focus:border-amber-400 outline-none font-arcade text-[10px] font-black tracking-widest text-white uppercase" />
              <button id="pbJoinAsyncBtn" type="button" class="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 border border-sky-300 font-arcade text-[9.5px] font-black text-white cursor-pointer whitespace-nowrap">JOIN</button>
            </div>

            ${!sess || !sess.token
              ? `<div class="p-3 rounded-lg bg-slate-900/90 border border-slate-700 text-[10.5px] text-slate-300">
                   Sign in with a Pilot Account in The Pit Hub to host and resume persistent async turns with friends via <code class="text-sky-300">pitServer.mjs</code>. Solo vs Tactical AI works anytime offline!
                 </div>`
              : (asyncLoading
                ? `<div class="p-3 text-center font-arcade text-[9.5px] text-slate-400">CONTACTING CIC SERVER...</div>`
                : (asyncMatches.length === 0
                  ? `<div class="p-3 rounded-lg bg-slate-900/70 border border-slate-800 text-[10.5px] text-slate-400">No active async matches yet. Host a match and share the 6-character code with your friend!</div>`
                  : `<div class="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
                      ${asyncMatches.map((m) => `
                        <div class="p-2.5 rounded-lg bg-slate-900/95 border ${m.needsYourOrders ? 'border-emerald-400/75' : 'border-slate-700'} flex items-center justify-between gap-2">
                          <div class="min-w-0">
                            <div class="flex items-center gap-1.5">
                              <span class="font-arcade text-[10.5px] font-black text-amber-300 tracking-widest">${esc(m.matchCode)}</span>
                              <span class="font-arcade text-[8px] px-1.5 py-0.5 rounded bg-slate-950 border border-slate-600 text-slate-300">${esc(m.format)} • T${m.turn}</span>
                              ${m.status === 'finished'
                                ? `<span class="font-arcade text-[8px] px-1.5 py-0.5 rounded bg-rose-950 border border-rose-400/60 text-rose-200">DONE</span>`
                                : (m.needsYourOrders
                                  ? `<span class="font-arcade text-[8px] px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-400 text-emerald-200 animate-pulse">YOUR TURN</span>`
                                  : `<span class="font-arcade text-[8px] px-1.5 py-0.5 rounded bg-amber-950 border border-amber-500/60 text-amber-200">${m.status === 'waiting' ? 'WAIT P2' : 'WAIT OPP'}</span>`)}
                            </div>
                            <div class="text-[10px] text-slate-300 truncate mt-0.5">${esc(m.p1Name)} vs ${esc(m.p2Name || 'OPEN SLOT')}</div>
                          </div>
                          <button type="button" data-pb-open-match="${esc(m.matchCode)}" class="px-2.5 py-1.5 rounded-lg bg-sky-600/85 hover:bg-sky-500 border border-sky-300 font-arcade text-[9px] font-black text-white cursor-pointer whitespace-nowrap">OPEN</button>
                        </div>
                      `).join('')}
                    </div>`))}
          </div>

          <div class="rounded-xl p-3 bg-slate-950/85 border border-slate-700/80 text-[10px] text-slate-300 leading-relaxed">
            <div class="font-arcade text-[9px] font-black text-amber-300 mb-1">HOW PIT BOSS PLAYS</div>
            <div>• <b>WEGO + 4 Nested Beats:</b> Both sides plot moves simultaneously. Beat 0 sweeps AWACS/ECM cones, Beat 1 moves slower jets, Beat 2 resolves fast Aces + Time-Bending traits, Beat 3 fires Free-Ruler specials &amp; BattleTech <code>2D6</code> checks.</div>
            <div class="mt-1">• <b>Hex + Free Ruler:</b> Click highlighted hexes to plot flight curves (re-click to pivot facing). Click <b>⚡ FREE RULER</b> to drag continuous brass lines, cones, or splash circles across any hex angle!</div>
          </div>
        </div>
      </div>
    `;

    // Wire lobby events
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
      hdrMeta.textContent = `${matchState.formatLabel} • TURN ${matchState.turn}/${matchState.maxTurns}${codeTag} • BLUE ${matchState.p1BV} BV vs RED ${matchState.p2BV} BV`;
    }

    const replayBtn = rootEl.querySelector('#pbReplayLastBtn');
    if (replayBtn) {
      replayBtn.classList.toggle('hidden', !matchState.lastReplay || replayActive);
    }
    const skipBtn = rootEl.querySelector('#pbSkipReplayBtn');
    if (skipBtn) {
      skipBtn.classList.toggle('hidden', !replayActive);
    }

    const sideEl = rootEl.querySelector('#pitBossSidebar');
    if (!sideEl) return;

    const friendlies = matchState.units.filter((u) => u.side === playerSide);
    const selUnit = matchState.units.find((u) => u.id === selectedUnitId && u.alive && u.side === playerSide)
      || friendlies.find((u) => u.alive)
      || null;
    if (selUnit && selUnit.id !== selectedUnitId) {
      selectedUnitId = selUnit.id;
      rebuildSelectedEnvelope();
    }
    const ord = selUnit ? draftOrders[selUnit.id] : null;
    const targetUnit = ord && ord.targetUnitId
      ? matchState.units.find((u) => u.id === ord.targetUnitId && u.alive)
      : null;

    // Preview 2D6 attack breakdown from planned destination hex against locked target
    let tnPreviewHtml = '';
    if (selUnit && ord && targetUnit && !ord.useRulerSpecial) {
      const wep = selUnit.weapons.find((w) => w.id === ord.weaponId) || selUnit.weapons[0];
      const ghostAttacker = { ...selUnit, col: ord.destCol, row: ord.destRow, facing: ord.destFacing, altitude: ord.altitude };
      const brk = computeAttackBreakdown(ghostAttacker, targetUnit, wep, matchState.map);
      if (brk.valid) {
        const pct = twoD6ChancePct(brk.totalTN);
        const mods = brk.modifiers.map((m) => `${m.label} ${m.val >= 0 ? '+' : ''}${m.val}`).join(' • ');
        tnPreviewHtml = `
          <div class="p-2 rounded-lg bg-slate-900/95 border border-sky-500/45 text-[9.5px]">
            <div class="flex items-center justify-between font-arcade font-black">
              <span class="text-sky-200">LOCK: ${esc(targetUnit.sheet.callsign)} (${brk.distNM} NM)</span>
              <span class="text-amber-300">2D6 TN ${brk.totalTN}+ (${pct}%)</span>
            </div>
            <div class="text-[8.5px] text-slate-400 mt-0.5">${esc(mods)}</div>
          </div>
        `;
      } else {
        tnPreviewHtml = `
          <div class="p-2 rounded-lg bg-slate-900/95 border border-rose-500/45 text-[9px] font-arcade text-rose-300">
            LOCK ${esc(targetUnit.sheet.callsign)}: ${esc(brk.reason.replace(/_/g, ' ').toUpperCase())} (ADJUST HEX / FACING OR USE FREE RULER!)
          </div>
        `;
      }
    }

    const finishedBanner = matchState.status === 'finished' ? `
      <div class="p-3 rounded-xl bg-amber-950/90 border-2 border-amber-400 text-center">
        <div class="font-stencil text-xl text-amber-200">
          ${matchState.winnerSide === playerSide ? '★ VICTORY • AIR SUPERIORITY!' : (matchState.winnerSide === 'draw' ? 'DRAW • BINGO FUEL' : 'SQUADRON SPLASHED')}
        </div>
        <div class="font-arcade text-[9px] text-amber-100/85 mt-0.5">${esc(matchState.endReason || '')}</div>
        <button id="pbPlayAgainBtn" type="button" class="mt-2 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 border border-emerald-300 font-arcade text-[9.5px] font-black text-white cursor-pointer">NEW SORTIE</button>
      </div>
    ` : '';

    const asyncBanner = matchMode === 'async' ? `
      <div class="px-2.5 py-2 rounded-lg bg-slate-900/95 border border-amber-400/55 flex items-center justify-between gap-2 text-[9.5px]">
        <div>
          <span class="font-arcade font-black text-amber-300">CODE ${esc(asyncMatchCode)}</span>
          <span class="text-slate-300 ml-1.5">${matchState.status === 'waiting' ? 'Waiting for friend to join...' : (hasCommittedAsync ? 'Orders locked! Waiting on opponent.' : (opponentCommittedAsync ? 'Opponent ready! Plot & resolve!' : 'Plot your WEGO turn.'))}</span>
        </div>
        <button id="pbSyncBoardBtn" type="button" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 font-arcade text-[8.5px] font-black text-sky-200 cursor-pointer">↻</button>
      </div>
    ` : '';

    const unitTabs = friendlies.map((u) => `
      <button type="button" data-pb-sel-unit="${esc(u.id)}" class="flex-1 min-w-[78px] px-2 py-1.5 rounded-lg border font-arcade text-[8.5px] font-black transition cursor-pointer ${
        !u.alive
          ? 'bg-slate-950/60 border-slate-800 text-slate-600 line-through'
          : (u.id === selectedUnitId
            ? 'bg-amber-500/25 border-amber-400 text-amber-200'
            : 'bg-slate-900/90 border-slate-700 text-slate-300 hover:border-sky-400')
      }">
        <div>${esc(u.sheet.callsign)}</div>
        <div class="text-[7.5px] font-bold ${u.hull > u.maxHull * 0.4 ? 'text-emerald-300' : 'text-rose-300'}">${u.alive ? `${u.hull}/${u.maxHull}` : 'KIA'}</div>
      </button>
    `).join('');

    const sh = selUnit ? selUnit.sheet : null;
    const sp = sh ? sh.rulerSpecial : null;
    const lockedInput = replayActive || matchState.status !== 'active' || (matchMode === 'async' && hasCommittedAsync);

    sideEl.innerHTML = `
      ${finishedBanner}
      ${asyncBanner}
      <div class="flex flex-wrap gap-1.5">${unitTabs}</div>

      ${selUnit && ord && sh ? `
        <div class="rounded-xl p-3 bg-slate-950/92 border border-slate-700/90 flex flex-col gap-2">
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="font-arcade text-[11px] font-black text-white">${esc(sh.callsign)} • ${esc(sh.aircraftName)}</div>
              <div class="font-arcade text-[8px] text-sky-300 tracking-wider">${esc(sh.role)} • SKILL ${sh.baseSkill}+ • ARMOR ${Math.round(sh.armorMit * 100)}% • FLARES ${selUnit.flares}/${selUnit.maxFlares}</div>
            </div>
            <span class="px-1.5 py-0.5 rounded bg-amber-950 border border-amber-400/60 font-arcade text-[8.5px] font-black text-amber-300 whitespace-nowrap">${sh.bv} BV</span>
          </div>

          <div class="p-2 rounded-lg bg-sky-950/60 border border-sky-500/40 text-[9.5px] text-sky-100">
            <span class="font-arcade text-[8px] font-black text-sky-300">✦ ${esc(sh.timeTrait.beatLabel)} • ${esc(sh.timeTrait.name)}:</span>
            <span class="text-slate-200 ml-1">${esc(sh.timeTrait.desc)}</span>
          </div>

          <div class="grid grid-cols-3 gap-1.5">
            <button id="pbAltToggleBtn" type="button" ${lockedInput ? 'disabled' : ''} class="py-1.5 px-2 rounded-lg border font-arcade text-[8.5px] font-black cursor-pointer ${
              ord.altitude === 1 ? 'bg-sky-500/25 border-sky-400 text-sky-200' : 'bg-amber-500/25 border-amber-400 text-amber-200'
            }">${ord.altitude === 1 ? '▲ ANGELS 20' : '▼ HARD DECK'}</button>

            <button id="pbAbToggleBtn" type="button" ${lockedInput || selUnit.abCooldown > 0 ? 'disabled' : ''} class="py-1.5 px-2 rounded-lg border font-arcade text-[8.5px] font-black cursor-pointer ${
              ord.useAfterburner
                ? 'bg-orange-500/35 border-orange-300 text-orange-100'
                : (selUnit.abCooldown > 0 ? 'bg-slate-900 border-slate-800 text-slate-600' : 'bg-slate-900 border-slate-600 text-slate-200 hover:border-orange-400')
            }">${selUnit.abCooldown > 0 ? `AB CD ${selUnit.abCooldown}` : (ord.useAfterburner ? '🔥 BURNER ON' : 'BURNER +HEX')}</button>

            <div class="flex gap-1">
              <button id="pbFaceLeftBtn" type="button" ${lockedInput ? 'disabled' : ''} title="Rotate Facing Left (Q)" class="flex-1 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-600 font-arcade text-[9px] font-black text-sky-200 cursor-pointer">↺</button>
              <button id="pbFaceRightBtn" type="button" ${lockedInput ? 'disabled' : ''} title="Rotate Facing Right (E)" class="flex-1 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-600 font-arcade text-[9px] font-black text-sky-200 cursor-pointer">↻</button>
            </div>
          </div>

          <div class="font-arcade text-[8px] text-slate-400 tracking-wider">
            PLOTTED HEX: (${ord.destCol},${ord.destRow}) ${HEX_FACING_DIRS[ord.destFacing].label} • ${ord.steps} HEX (${(ord.steps * 2).toFixed(0)} NM)
          </div>

          ${sp ? `
            <button id="pbFreeRulerBtn" type="button" ${lockedInput || selUnit.specialCooldown > 0 ? 'disabled' : ''} class="w-full py-2 px-2.5 rounded-lg border font-arcade text-[9.5px] font-black tracking-wider transition cursor-pointer ${
              rulerAimMode
                ? 'bg-amber-400 text-slate-950 border-white animate-pulse'
                : (ord.useRulerSpecial
                  ? 'bg-amber-500/30 border-amber-300 text-amber-100'
                  : (selUnit.specialCooldown > 0
                    ? 'bg-slate-900 border-slate-800 text-slate-600'
                    : 'bg-amber-950/75 hover:bg-amber-900/80 border-amber-400/75 text-amber-200'))
            }">
              ${selUnit.specialCooldown > 0
                ? `⚡ ${esc(sp.name)} (CD ${selUnit.specialCooldown}T)`
                : (rulerAimMode
                  ? `🎯 CLICK BOARD TO PIN ${esc(sp.name)}!`
                  : (ord.useRulerSpecial ? `✓ FREE RULER PINNED: ${esc(sp.name)} (CLICK TO RE-AIM)` : `⚡ FREE RULER: ${esc(sp.name)}`))}
            </button>
          ` : ''}

          <div class="flex flex-wrap gap-1.5">
            ${selUnit.weapons.map((w) => {
              const empty = w.ammo === 0;
              const activeW = !ord.useRulerSpecial && ord.weaponId === w.id;
              return `
                <button type="button" data-pb-weapon="${esc(w.id)}" ${lockedInput || empty ? 'disabled' : ''} class="flex-1 min-w-[68px] py-1.5 px-1.5 rounded-lg border font-arcade text-[8px] font-black cursor-pointer ${
                  activeW
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                    : (empty ? 'bg-slate-950 border-slate-800 text-slate-600' : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-sky-400')
                }">
                  <div>${esc(w.shortLabel)}</div>
                  <div class="text-[7px] text-slate-400">${w.damage}D ${w.ammo === -1 ? '∞' : `×${w.ammo}`}</div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
            <button id="pbFlareToggleBtn" type="button" ${lockedInput ? 'disabled' : ''} class="px-2 py-1 rounded-md border font-arcade text-[8px] font-black cursor-pointer ${
              ord.autoFlare ? 'bg-emerald-950/80 border-emerald-400/65 text-emerald-200' : 'bg-slate-900 border-slate-700 text-slate-400'
            }">${ord.autoFlare ? '✦ AUTO-FLARES: ON' : 'AUTO-FLARES: HOLD'}</button>
            ${matchState.turn === 1 ? `
              <button id="pbQueueOpenerBtn" type="button" ${lockedInput ? 'disabled' : ''} class="px-2 py-1 rounded-md border font-arcade text-[8px] font-black cursor-pointer ${
                queuedOpeningTurns.length > 0 ? 'bg-amber-500/25 border-amber-400 text-amber-200' : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
              }">${queuedOpeningTurns.length > 0 ? `★ OPENING PLAN +${queuedOpeningTurns.length}T` : '+ QUEUE OPENING PLAN'}</button>
            ` : ''}
          </div>

          ${tnPreviewHtml}
        </div>
      ` : ''}

      <button id="pbCommitTurnBtn" type="button" ${lockedInput ? 'disabled' : ''} class="w-full py-2.5 px-3 rounded-xl font-arcade text-[11px] font-black tracking-widest border shadow-lg transition cursor-pointer ${
        lockedInput
          ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
          : 'bg-emerald-600 hover:bg-emerald-500 border-emerald-300 text-white'
      }">
        ${replayActive
          ? 'RESOLVING WEGO BEATS...'
          : (matchMode === 'async' && hasCommittedAsync
            ? '✓ ORDERS LOCKED (WAITING ON OPPONENT)'
            : `✓ COMMIT TURN ${matchState.turn} ORDERS`)}
      </button>

      <div class="flex-1 min-h-[120px] rounded-xl p-2.5 bg-slate-950/92 border border-slate-800 flex flex-col overflow-hidden">
        <div class="font-arcade text-[8.5px] font-black tracking-widest text-amber-300/90 mb-1.5">CIC COMBAT &amp; 2D6 DICE LOG</div>
        <div class="flex-1 overflow-y-auto space-y-1 pr-1 font-mono text-[9.5px] leading-snug text-slate-300">
          ${matchState.combatLog.slice(-18).reverse().map((entry) => `
            <div class="px-1.5 py-1 rounded bg-slate-900/75 border-l-2 ${
              entry.beat === 'BEAT 0' ? 'border-emerald-400'
                : (entry.beat === 'BEAT 2.5' ? 'border-amber-400'
                  : (String(entry.beat).startsWith('BEAT 3') ? 'border-rose-400' : 'border-sky-500'))
            }">
              <span class="font-arcade text-[7.5px] text-amber-300 mr-1">[T${entry.turn} ${esc(entry.beat)}]</span>${esc(entry.text)}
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
    const altBtn = sideEl.querySelector('#pbAltToggleBtn');
    if (altBtn && ord) {
      altBtn.addEventListener('click', () => {
        ord.altitude = ord.altitude === 1 ? 0 : 1;
        renderSidebar();
      });
    }
    const abBtn = sideEl.querySelector('#pbAbToggleBtn');
    if (abBtn && ord) {
      abBtn.addEventListener('click', () => {
        ord.useAfterburner = !ord.useAfterburner;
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

    const playAgainBtn = sideEl.querySelector('#pbPlayAgainBtn');
    if (playAgainBtn) {
      playAgainBtn.addEventListener('click', () => {
        view = 'lobby';
        updateShellVisibility();
        renderLobby();
      });
    }
  }

  function updateShellVisibility() {
    if (!rootEl) return;
    const lobbyPanel = rootEl.querySelector('#pitBossLobbyPanel');
    const boardPanel = rootEl.querySelector('#pitBossBoardPanel');
    const backLobbyBtn = rootEl.querySelector('#pbBackToLobbyBtn');
    const peekBtn = rootEl.querySelector('#pbPeekOceanBtn');
    const radarBtn = rootEl.querySelector('#pbCicRadarToggleBtn');
    if (lobbyPanel) lobbyPanel.classList.toggle('hidden', view !== 'lobby');
    if (boardPanel) boardPanel.classList.toggle('hidden', view !== 'board');
    if (backLobbyBtn) backLobbyBtn.classList.toggle('hidden', view !== 'board');
    if (peekBtn) peekBtn.classList.toggle('hidden', view !== 'board');
    if (radarBtn) radarBtn.classList.toggle('hidden', view !== 'board');
    if (view !== 'board') peekOcean = false;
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

      const activeEvt = replayActive && replayData ? replayData.events[replayEventIdx] : null;
      const activeDur = activeEvt ? getEventDurationSec(activeEvt) : 1;
      const selOrd = selectedUnitId ? draftOrders[selectedUnitId] : null;
      const dipped = isDippedIntoTheater();

      const sharedUi = {
        mode: replayActive ? 'replay' : 'plot',
        playerSide,
        selectedUnitId,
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
        cicPhosphorState,
        cicPhosphorEnabled
      };

      // Render the real Indian Ocean theater at full 60 FPS when dipped down (or warming up),
      // and at a light ambient cadence behind the translucent CIC glass while planning turns!
      if (dipped || !oceanFx.camInit || (animTime - lastOceanIdleTs) >= 0.18) {
        lastOceanIdleTs = animTime;
        drawCanvasSlot(theaterCanvasEl, theaterCtx, 'ocean', sharedUi, dt);
      }

      if (dipped) {
        // While dipped into full-screen Indian Ocean glory, sync the sleek corner CIC radar minimap!
        drawCanvasSlot(miniCicCanvasEl, miniCicCtx, 'cic', sharedUi, dt);
      } else {
        // While plotting on the crisp 1986 CIC Plotting Table on top!
        lastCicLayout = drawCanvasSlot(canvasEl, ctx, 'cic', sharedUi, dt);
      }

      const tickerEl = rootEl.querySelector('#pbReplayTicker');
      if (tickerEl) {
        tickerEl.classList.toggle('hidden', !replayActive);
        if (replayActive) tickerEl.textContent = replayBannerText;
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
    rootEl = document.createElement('div');
    rootEl.id = 'pitBossOverlay';
    rootEl.style.backgroundColor = '#040a14';
    rootEl.className = 'fixed inset-0 z-50 hidden select-none overflow-hidden';
    rootEl.innerHTML = `
      <!-- LAYER 0 (UNDERNEATH): Full-Screen Real Level 1 Indian Ocean Visual Theater -->
      <div class="absolute inset-0 z-0 overflow-hidden">
        <canvas id="pitBossTheaterCanvas" class="block w-full h-full"></canvas>
      </div>

      <!-- LAYER 2 (THEATER CINEMA HUD): Shown ONLY when dipped down into the Indian Ocean! -->
      <div id="pitBossTheaterHud" class="hidden absolute inset-0 z-20 pointer-events-none p-3 sm:p-4 flex flex-col justify-between">
        <div class="flex items-start justify-between gap-2">
          <span id="pbTheaterBadge" class="px-3 py-1.5 rounded-lg bg-slate-950/82 border border-sky-400/55 font-arcade text-[9px] font-black tracking-widest text-sky-200 shadow-lg backdrop-blur-sm whitespace-nowrap">🎬 INDIAN OCEAN THEATER • LIVE BATTLE CHESS</span>

          <div id="pbReplayTicker" class="hidden max-w-[54%] px-4 py-1.5 rounded-full bg-slate-950/90 border border-amber-400/80 font-arcade text-[10px] font-black text-amber-200 shadow-2xl truncate text-center"></div>

          <div class="flex items-center gap-1.5 pointer-events-auto shrink-0">
            <button id="pbTheaterCamBtn" type="button" class="px-2.5 py-1.5 rounded-lg bg-slate-950/85 hover:bg-slate-900 border border-amber-400/60 font-arcade text-[9px] font-black text-amber-200 cursor-pointer whitespace-nowrap shadow-lg">CAM: AUTO</button>
            <button id="pbTheaterSkipBtn" type="button" class="hidden px-3 py-1.5 rounded-lg bg-sky-950/92 hover:bg-sky-900 border border-sky-300/80 font-arcade text-[9.5px] font-black text-sky-100 cursor-pointer whitespace-nowrap shadow-lg">SKIP TO CIC ▶▶</button>
            <button id="pbReturnToCicBtn" type="button" class="hidden px-3 py-1.5 rounded-lg bg-amber-950/92 hover:bg-amber-900 border border-amber-300/80 font-arcade text-[9.5px] font-black text-amber-100 cursor-pointer whitespace-nowrap shadow-lg">▲ RETURN TO CIC</button>
          </div>
        </div>

        <div class="flex items-end justify-end">
          <div class="w-[236px] h-[152px] rounded-xl overflow-hidden border border-amber-400/50 bg-slate-950/82 shadow-2xl backdrop-blur-sm flex flex-col">
            <div class="px-2 py-0.5 bg-slate-900/90 border-b border-amber-500/30 font-arcade text-[7px] font-black tracking-widest text-amber-300">◈ CIC RADAR SYNC</div>
            <div class="relative flex-1 w-full">
              <canvas id="pitBossMiniCicCanvas" class="block w-full h-full"></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- LAYER 1 (TOP): Clean 1986 USS Enterprise CIC Plotting Deck (retracts up to dip into Indian Ocean!) -->
      <div id="pitBossCicDeck" style="background: rgba(4, 10, 20, 0.92); transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease;" class="relative z-10 w-full h-full flex flex-col p-3 sm:p-4">
        <div class="max-w-[1440px] w-full h-full mx-auto flex flex-col gap-2.5">
          <div class="flex items-center justify-between gap-2 pb-2 border-b border-amber-500/35 shrink-0 min-w-0">
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <span class="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/70 font-arcade text-[9px] font-black tracking-widest text-amber-200 whitespace-nowrap shrink-0">◈ CIC // PIT BOSS</span>
              <h2 class="font-stencil text-xl sm:text-2xl text-white tracking-wide leading-none whitespace-nowrap shrink-0">ENTERPRISE TACTICAL TABLE</h2>
              <span id="pbHeaderMeta" class="font-arcade text-[9px] text-sky-300/90 tracking-wider truncate min-w-0">SECRET TABLETOP PROTOTYPE</span>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button id="pbCicRadarToggleBtn" type="button" class="hidden px-2.5 py-1.5 rounded-lg bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-400/75 font-arcade text-[9px] font-black text-emerald-200 cursor-pointer whitespace-nowrap">◎ P39 RADAR: ON</button>
              <button id="pbPeekOceanBtn" type="button" class="hidden px-2.5 py-1.5 rounded-lg bg-sky-950/90 hover:bg-sky-900 border border-sky-400/70 font-arcade text-[9px] font-black text-sky-200 cursor-pointer whitespace-nowrap">👁 PEEK OCEAN</button>
              <button id="pbReplayLastBtn" type="button" class="hidden px-2.5 py-1.5 rounded-lg bg-amber-950/90 hover:bg-amber-900 border border-amber-400/70 font-arcade text-[9px] font-black text-amber-200 cursor-pointer whitespace-nowrap">▶ REPLAY TURN</button>
              <button id="pbSkipReplayBtn" type="button" class="hidden px-2.5 py-1.5 rounded-lg bg-sky-950/90 hover:bg-sky-900 border border-sky-400/70 font-arcade text-[9px] font-black text-sky-200 cursor-pointer whitespace-nowrap">SKIP ▶▶</button>
              <button id="pbBackToLobbyBtn" type="button" class="hidden px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-600 font-arcade text-[9px] font-black text-slate-200 cursor-pointer whitespace-nowrap">◈ SETUP</button>
              <button id="pbCloseBtn" type="button" class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-rose-500/60 font-arcade text-[9.5px] font-black text-rose-200 cursor-pointer whitespace-nowrap">◀ EXIT TO PIT</button>
            </div>
          </div>

          <div id="pitBossLobbyPanel" class="flex-1 min-h-0"></div>

          <div id="pitBossBoardPanel" class="hidden flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div class="lg:col-span-8 xl:col-span-9 relative rounded-xl overflow-hidden border border-sky-500/40 bg-slate-950/95 min-h-[340px] shadow-2xl">
              <canvas id="pitBossCanvas" class="block w-full h-full cursor-crosshair"></canvas>
            </div>
            <div id="pitBossSidebar" class="lg:col-span-4 xl:col-span-3 flex flex-col gap-2 min-h-0 overflow-y-auto pr-0.5"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(rootEl);

    canvasEl = rootEl.querySelector('#pitBossCanvas');
    ctx = canvasEl ? canvasEl.getContext('2d') : null;
    if (canvasEl) {
      canvasEl.addEventListener('pointermove', (e) => handleBoardPointerMove(e, canvasEl, lastCicLayout));
      canvasEl.addEventListener('click', (e) => handleBoardClick(e, canvasEl, lastCicLayout));
    }

    theaterCanvasEl = rootEl.querySelector('#pitBossTheaterCanvas');
    theaterCtx = theaterCanvasEl ? theaterCanvasEl.getContext('2d') : null;
    miniCicCanvasEl = rootEl.querySelector('#pitBossMiniCicCanvas');
    miniCicCtx = miniCicCanvasEl ? miniCicCanvasEl.getContext('2d') : null;

    rootEl.querySelector('#pbCloseBtn').addEventListener('click', close);
    rootEl.querySelector('#pbCicRadarToggleBtn').addEventListener('click', () => {
      cicPhosphorEnabled = !cicPhosphorEnabled;
      updateBoardChromeLabels();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbPeekOceanBtn').addEventListener('click', () => {
      peekOcean = true;
      updateBoardChromeLabels();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbReturnToCicBtn').addEventListener('click', () => {
      peekOcean = false;
      updateBoardChromeLabels();
      if (audio && audio.click) audio.click();
    });
    rootEl.querySelector('#pbTheaterCamBtn').addEventListener('click', () => {
      camAuto = !camAuto;
      updateBoardChromeLabels();
    });
    rootEl.querySelector('#pbTheaterSkipBtn').addEventListener('click', finishReplayAnimation);
    rootEl.querySelector('#pbBackToLobbyBtn').addEventListener('click', () => {
      replayActive = false;
      peekOcean = false;
      view = 'lobby';
      updateShellVisibility();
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
    statusNotice = '';
    updateShellVisibility();
    renderLobby();
    refreshAsyncMatchList();
  }

  function close() {
    stopLoop();
    peekOcean = false;
    if (rootEl) {
      rootEl.classList.add('hidden');
    }
    if (typeof onClose === 'function') onClose();
  }

  return {
    open,
    close,
    launchSoloAiMatch,
    getState: () => ({ view, peekOcean, cicPhosphorEnabled, dipped: isDippedIntoTheater(), matchState, selectedUnitId, rulerAimMode, replayActive })
  };
}
