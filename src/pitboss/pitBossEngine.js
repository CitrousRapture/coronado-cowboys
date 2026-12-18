// ============================================================
// PIT BOSS: DETERMINISTIC WEGO + NESTED INITIATIVE BEATS ENGINE
// ============================================================
// Pure JS (zero DOM dependencies) shared identically between Browser Client
// (Solo vs AI + live previews) and Node.js server/pitServer.mjs (authoritative
// async multiplayer turn resolution).
//
// Universal WEGO Turn End resolving across 4 Nested Tactical Beats:
//   Beat 0   : Recon & EW Free-Ruler Cones (E-2C AWACS / EA-6B ECM) + 2D6 Initiative
//   Beat 1   : Lower-Initiative / Line Movement
//   Beat 2   : Higher-Initiative / Ace Movement + Time-Bending Adjustments
//   Beat 2.5 : Out-of-Sequence Ambush & Mach-3 Split-Beat Strikes (F-22 / SR-71)
//   Beat 3   : Free-Ruler Specials, BVR Missiles, Dogfight Guns, Flare Saves & 2D6 Crits
//   Beat 4   : Universal Turn End (Napalm burn ticks, cooldown decay, victory check)

import {
  PIT_BOSS_GRID,
  HEX_FACING_DIRS,
  normFacing,
  facingToRad,
  facingStepDelta,
  radToNearestFacing,
  stepHexInDir,
  isHexInBounds,
  hexKey,
  hexToUnitPos,
  unitDistanceBetweenHexes,
  bearingBetweenHexes,
  computeFlightEnvelope,
  isTargetInFiringArc,
  intersectRulerLineHexes,
  intersectRulerConeHexes,
  intersectRulerCircleHexes,
  resolveRulerBlinkHex,
  createPitBossMap,
  getHexTerrainInfo,
  getDeploymentZoneBounds,
  createDefaultTaskForceShips
} from './pitBossHex.js';
import { buildPitBossDatasheet, getDefaultLoanerSquad } from './pitBossUnits.js';
import {
  computeSideFormations,
  computeRigidFormationTargets,
  computeLockedFlightEnvelope,
  formatFormationBonusSummary
} from './pitBossFormations.js';
import {
  getCampaignMission,
  updateMatchFogOfWar
} from './pitBossCampaign.js';

export const PIT_BOSS_FORMATS = Object.freeze({
  '1v1': Object.freeze({ id: '1v1', label: '1v1 ACE DUEL', unitsPerSide: 1, maxTurns: 16 }),
  '2v2': Object.freeze({ id: '2v2', label: '2v2 ELEMENT CLASH', unitsPerSide: 2, maxTurns: 18 }),
  '4v4': Object.freeze({ id: '4v4', label: '4v4 SQUADRON DROP', unitsPerSide: 4, maxTurns: 22 })
});

export function createSeededRng(seed) {
  let a = (Number(seed) >>> 0) || 0x19860516;
  return function nextRand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function roll2D6(rng) {
  const d1 = 1 + Math.floor(rng() * 6);
  const d2 = 1 + Math.floor(rng() * 6);
  return {
    d1,
    d2,
    total: d1 + d2,
    isBoxcars: d1 === 6 && d2 === 6,
    isSnakeEyes: d1 === 1 && d2 === 1
  };
}

function getStartingSlots(format, side, cols = PIT_BOSS_GRID.cols, rows = PIT_BOSS_GRID.rows) {
  const count = format === '1v1' ? 1 : (format === '4v4' ? 4 : 2);
  const midR = Math.floor(rows / 2);
  const rowsList = count === 1
    ? [midR]
    : (count === 2
      ? [Math.max(2, midR - 3), Math.min(rows - 3, midR + 3)]
      : [
          Math.max(1, midR - 5),
          Math.max(2, midR - 2),
          Math.min(rows - 3, midR + 2),
          Math.min(rows - 2, midR + 5)
        ]);
  const zone = getDeploymentZoneBounds({ cols, rows }, side);
  if (side === 'p1') {
    const col = Math.max(zone.minCol + 1, zone.maxCol - 1);
    return rowsList.map((row) => ({ col, row, facing: 0 })); // Facing East (+X)
  }
  const col = Math.min(zone.maxCol - 1, zone.minCol + 1);
  return rowsList.map((row) => ({ col, row, facing: 3 })); // Facing West (-X)
}

function createUnitInstance(card, side, idx, slot) {
  const sheet = buildPitBossDatasheet(card);
  return {
    id: `${side}_u${idx}`,
    side,
    slotIndex: idx,
    col: slot.col,
    row: slot.row,
    facing: slot.facing,
    altitude: (slot.altitude === 0 || slot.altitude === 1) ? slot.altitude : 1, // 0 = Hard Deck, 1 = Angels 20
    hull: sheet.maxHull,
    maxHull: sheet.maxHull,
    alive: true,
    flares: sheet.maxFlares,
    maxFlares: sheet.maxFlares,
    abCooldown: 0,
    specialCooldown: 0,
    hexesMovedThisTurn: 0,
    weapons: sheet.weapons.map((w) => ({ ...w })),
    // Status & BattleTech Critical Hit trackers
    statuses: {
      painted: 0,
      jammed: 0,
      disoriented: 0,
      chronoEvade: 0
    },
    crits: {
      avionicsGlint: 0,      // +1 TN next turn
      starboardFlameout: false, // permanent -1 maxMove + smoke
      controlTear: false,    // permanent -1 turnClicks
      radarLoss: 0           // blocks BVR radar locks next turn
    },
    sheet
  };
}

const CARRIER_SHIP_STATS = Object.freeze({ maxHp: 240, armor: 3, evasivenessMod: -1 });
const CRUISER_SHIP_STATS = Object.freeze({ maxHp: 170, armor: 2, evasivenessMod: -1 });
const ESCORT_SHIP_STATS = Object.freeze({ maxHp: 120, armor: 1, evasivenessMod: 0 });

export const SHIP_CLASS_STATS = Object.freeze({
  carrier: CARRIER_SHIP_STATS,
  cruiser: CRUISER_SHIP_STATS,
  frigate: ESCORT_SHIP_STATS,
  destroyer: ESCORT_SHIP_STATS,
  escort: ESCORT_SHIP_STATS,
  default: ESCORT_SHIP_STATS
});

function inferShipClassKey(ship) {
  if (!ship || typeof ship !== 'object') return 'default';
  const rawCls = String(ship.shipClass || '').trim().toLowerCase();
  if (rawCls && SHIP_CLASS_STATS[rawCls]) return rawCls;
  const tag = `${ship.hullCode || ''} ${ship.shortName || ''} ${ship.label || ''}`.toLowerCase();
  if (/(cvn|cvhg|carrier|minsk|kuznetsov|enterprise)/.test(tag)) return 'carrier';
  if (/(cgn|cg-|cruiser|kirov|ticonderoga|bunker hill)/.test(tag)) return 'cruiser';
  if (/(ddg|destroyer|udaloy)/.test(tag)) return 'destroyer';
  if (/(ffg|frigate|perry|rentz)/.test(tag)) return 'frigate';
  return 'default';
}

export function isSurfaceShip(entity) {
  return Boolean(entity && typeof entity === 'object' && (entity.shipClass || entity.isShip));
}

function computeShipDamageLevel(hp, maxHp, alive) {
  if (!alive || hp <= 0) return 3;
  const ratio = maxHp > 0 ? hp / maxHp : 0;
  if (ratio < 0.60) return 2;
  if (ratio < 0.85) return 1;
  return 0;
}

/**
 * Initializes combat stats on a surface warship while preserving any already-set
 * values on deserialization.
 */
export function initializeShipCombatStats(ship) {
  if (!ship || typeof ship !== 'object') return ship;
  const clsKey = inferShipClassKey(ship);
  const base = SHIP_CLASS_STATS[clsKey] || SHIP_CLASS_STATS.default;
  const maxHp = Number.isFinite(Number(ship.maxHp)) && Number(ship.maxHp) > 0
    ? Math.round(Number(ship.maxHp))
    : base.maxHp;
  const rawHp = Number.isFinite(Number(ship.hp)) ? Math.round(Number(ship.hp)) : maxHp;
  const hp = Math.max(0, Math.min(maxHp, rawHp));
  const alive = typeof ship.alive === 'boolean' ? ship.alive : hp > 0;
  const effectiveHp = alive ? hp : 0;
  const onFire = typeof ship.onFire === 'boolean'
    ? ship.onFire
    : (!alive || (effectiveHp <= maxHp * 0.65 && effectiveHp > 0));
  const damageLevel = Number.isInteger(ship.damageLevel)
    ? Math.max(0, Math.min(3, ship.damageLevel))
    : computeShipDamageLevel(effectiveHp, maxHp, alive);

  ship.isShip = true;
  if (!ship.shipClass) ship.shipClass = clsKey === 'default' ? 'frigate' : clsKey;
  ship.maxHp = maxHp;
  ship.hp = effectiveHp;
  ship.armor = Number.isFinite(Number(ship.armor)) ? Number(ship.armor) : base.armor;
  ship.evasivenessMod = Number.isFinite(Number(ship.evasivenessMod))
    ? Number(ship.evasivenessMod)
    : base.evasivenessMod;
  ship.alive = alive;
  ship.onFire = onFire;
  ship.damageLevel = damageLevel;
  ship.sunkTurn = ship.sunkTurn !== undefined ? ship.sunkTurn : null;
  return ship;
}

function applyShipDamageState(ship, turnNum, { forceIgnite = false } = {}) {
  if (!ship) return;
  const maxHp = Number.isFinite(ship.maxHp) && ship.maxHp > 0 ? ship.maxHp : SHIP_CLASS_STATS.default.maxHp;
  ship.hp = Math.max(0, Math.min(maxHp, Math.round(ship.hp)));
  if (ship.hp <= 0) {
    ship.hp = 0;
    ship.alive = false;
    ship.onFire = true;
    ship.damageLevel = 3;
    if (ship.sunkTurn == null) ship.sunkTurn = turnNum;
  } else {
    ship.alive = true;
    ship.damageLevel = computeShipDamageLevel(ship.hp, maxHp, true);
    if (forceIgnite || ship.hp <= maxHp * 0.65) {
      ship.onFire = true;
    }
  }
}

function getTargetDisplayName(target) {
  if (!target) return 'UNKNOWN';
  if (target.sheet && target.sheet.callsign) return target.sheet.callsign;
  return target.shortName || target.label || target.hullCode || target.id || 'WARSHIP';
}

function ensureMapShipsInitialized(map) {
  if (!map || !Array.isArray(map.ships)) return;
  for (const ship of map.ships) {
    initializeShipCombatStats(ship);
  }
  syncMapCarriersFromShips(map);
}

function syncMapCarriersFromShips(map) {
  if (!map || !Array.isArray(map.ships)) return;
  map.carriers = map.ships.filter((s) => s.shipClass === 'carrier');
}

/**
 * Validates moving a friendly ship or aircraft to (col, row) during Pre-Match Deployment.
 * Surface ships require open water hexes free of other ships; aircraft may deploy over ships or islands.
 */
export function validatePiecePlacement(state, side, { pieceKind, pieceId, col, row }) {
  if (!state || !state.map) return { valid: false, reason: 'invalid_state' };
  const { cols, rows } = state.map;
  if (!isHexInBounds(col, row, cols, rows)) {
    return { valid: false, reason: 'out_of_bounds' };
  }
  const zone = getDeploymentZoneBounds(state.map, side);
  if (col < zone.minCol || col > zone.maxCol || row < zone.minRow || row > zone.maxRow) {
    return { valid: false, reason: 'outside_deployment_zone' };
  }

  if (pieceKind === 'ship') {
    const info = getHexTerrainInfo(state.map, col, row);
    if (info.isIsland) {
      return { valid: false, reason: 'ship_blocked_by_island' };
    }
    const ships = Array.isArray(state.map.ships) ? state.map.ships : [];
    const clash = ships.find((s) => s.id !== pieceId && s.col === col && s.row === row);
    if (clash) {
      return { valid: false, reason: 'hex_occupied_by_ship' };
    }
    return { valid: true, reason: null };
  }

  // Aircraft placement
  const clashUnit = (state.units || []).find(
    (u) => u.alive && u.side === side && u.id !== pieceId && u.col === col && u.row === row
  );
  if (clashUnit) {
    return { valid: false, reason: 'hex_occupied_by_unit' };
  }
  return { valid: true, reason: null };
}

/**
 * Applies a validated ship or aircraft position/heading/altitude change during Placement Mode.
 */
export function movePieceInPlacement(state, side, { pieceKind, pieceId, col, row, facing, altitude }) {
  if (!state || !state.map) return { ok: false, reason: 'invalid_state' };

  if (pieceKind === 'ship') {
    const ships = Array.isArray(state.map.ships) ? state.map.ships : [];
    const ship = ships.find((s) => s.id === pieceId && s.side === side);
    if (!ship) return { ok: false, reason: 'piece_not_found' };
    const nextCol = Number.isInteger(col) ? col : ship.col;
    const nextRow = Number.isInteger(row) ? row : ship.row;
    const check = validatePiecePlacement(state, side, { pieceKind: 'ship', pieceId, col: nextCol, row: nextRow });
    if (!check.valid) return { ok: false, reason: check.reason };
    ship.col = nextCol;
    ship.row = nextRow;
    if (facing !== undefined) ship.facing = normFacing(facing);
    syncMapCarriersFromShips(state.map);
    return { ok: true, piece: ship };
  }

  const unit = (state.units || []).find((u) => u.id === pieceId && u.side === side && u.alive);
  if (!unit) return { ok: false, reason: 'piece_not_found' };
  const nextCol = Number.isInteger(col) ? col : unit.col;
  const nextRow = Number.isInteger(row) ? row : unit.row;
  const check = validatePiecePlacement(state, side, { pieceKind: 'unit', pieceId, col: nextCol, row: nextRow });
  if (!check.valid) return { ok: false, reason: check.reason };
  unit.col = nextCol;
  unit.row = nextRow;
  if (facing !== undefined) unit.facing = normFacing(facing);
  if (altitude === 0 || altitude === 1) unit.altitude = altitude;
  return { ok: true, piece: unit };
}

/**
 * Applies a quick tactical formation preset ('default' | 'forward_cap' | 'screened')
 * for a side's ships and aircraft during Pre-Match Deployment.
 */
export function applyPlacementPreset(state, side = 'p1', presetId = 'default') {
  if (!state || !state.map) return false;
  const { cols, rows } = state.map;
  const zone = getDeploymentZoneBounds(state.map, side);
  const midR = Math.floor(rows / 2);
  const defaultFacing = side === 'p1' ? 0 : 3;
  const dirSign = side === 'p1' ? 1 : -1;
  const edgeCol = side === 'p1' ? zone.maxCol : zone.minCol;
  const backCol = side === 'p1' ? Math.min(2, zone.maxCol) : Math.max(zone.minCol, cols - 3);

  const ships = (state.map.ships || []).filter((s) => s.side === side);
  const units = (state.units || []).filter((u) => u.side === side && u.alive);

  const placeShipSafely = (ship, desiredCol, desiredRow, facing = defaultFacing) => {
    const candidates = [
      [desiredCol, desiredRow],
      [desiredCol, Math.max(1, desiredRow - 1)],
      [desiredCol, Math.min(rows - 2, desiredRow + 1)],
      [desiredCol - dirSign, desiredRow],
      [backCol, midR]
    ];
    for (const [c, r] of candidates) {
      const res = movePieceInPlacement(state, side, { pieceKind: 'ship', pieceId: ship.id, col: c, row: r, facing });
      if (res.ok) return true;
    }
    return false;
  };

  if (presetId === 'forward_cap') {
    const car = ships.find((s) => s.shipClass === 'carrier');
    const cr = ships.find((s) => s.shipClass === 'cruiser');
    const fr = ships.find((s) => s.shipClass === 'frigate');
    if (car) placeShipSafely(car, backCol + dirSign, midR);
    if (cr) placeShipSafely(cr, edgeCol - dirSign * 2, Math.max(2, midR - 4));
    if (fr) placeShipSafely(fr, edgeCol, Math.min(rows - 3, midR + 3));
    const slots = getStartingSlots(state.format, side, cols, rows);
    units.forEach((u, i) => {
      const sl = slots[i % slots.length];
      movePieceInPlacement(state, side, {
        pieceKind: 'unit',
        pieceId: u.id,
        col: edgeCol,
        row: sl.row,
        facing: defaultFacing,
        altitude: 1
      });
    });
    return true;
  }

  if (presetId === 'screened') {
    const car = ships.find((s) => s.shipClass === 'carrier');
    const cr = ships.find((s) => s.shipClass === 'cruiser');
    const fr = ships.find((s) => s.shipClass === 'frigate');
    if (car) placeShipSafely(car, backCol, midR);
    if (cr) placeShipSafely(cr, backCol + dirSign * 2, Math.max(2, midR - 2));
    if (fr) placeShipSafely(fr, backCol + dirSign * 2, Math.min(rows - 3, midR + 2));
    const slots = getStartingSlots(state.format, side, cols, rows);
    units.forEach((u, i) => {
      const sl = slots[i % slots.length];
      movePieceInPlacement(state, side, {
        pieceKind: 'unit',
        pieceId: u.id,
        col: backCol + dirSign * 3,
        row: sl.row,
        facing: defaultFacing,
        altitude: i % 2 === 0 ? 1 : 0
      });
    });
    return true;
  }

  // Default balanced Task Group formation
  const defaults = createDefaultTaskForceShips(cols, rows).filter((s) => s.side === side);
  ships.forEach((ship) => {
    const d = defaults.find((x) => x.id === ship.id || x.shipClass === ship.shipClass);
    if (d) placeShipSafely(ship, d.col, d.row, d.facing);
  });
  const slots = getStartingSlots(state.format, side, cols, rows);
  units.forEach((u, i) => {
    const sl = slots[i % slots.length];
    movePieceInPlacement(state, side, {
      pieceKind: 'unit',
      pieceId: u.id,
      col: sl.col,
      row: sl.row,
      facing: sl.facing,
      altitude: 1
    });
  });
  return true;
}

/**
 * Locks pre-match Task Force placement and enters Turn 1 WEGO combat plotting.
 */
export function commitPlacementPhase(state, side = 'p1') {
  if (!state) return state;
  if (state.phase !== 'combat') {
    state.phase = 'combat';
    const ships = (state.map && Array.isArray(state.map.ships) ? state.map.ships : []).filter((s) => s.side === side);
    const shipSummary = ships.map((s) => `${s.shortName || s.label}(${s.col},${s.row})`).join(' • ');
    state.combatLog.push({
      turn: 1,
      beat: 'DEPLOY',
      text: `TASK FORCE LOCKED${shipSummary ? ` • ${shipSummary}` : ''} • WEAPONS FREE FOR TURN 1!`
    });
    updateMatchFogOfWar(state);
  }
  return state;
}

/**
 * Creates a fresh Pit Boss tabletop match state ready for Pre-Match Placement or Turn 1 plotting.
 */
export function createPitBossMatch({
  format = '2v2',
  p1Cards = null,
  p2Cards = null,
  p1Units = null,
  p2Units = null,
  p1Name = 'BLUE SQUADRON',
  p2Name = 'RED AGGRESSORS',
  mapTheme = 'pacific',
  cols = null,
  rows = null,
  ships = null,
  islands = null,
  clouds = null,
  mapTitle = null,
  maxTurns = null,
  fogOfWarEnabled = false,
  campaign = null,
  seed = 19860516,
  startInPlacement = false
} = {}) {
  const fmt = PIT_BOSS_FORMATS[format] || PIT_BOSS_FORMATS['2v2'];
  const need = fmt.unitsPerSide;
  const map = createPitBossMap(mapTheme, {
    cols: Number.isInteger(cols) ? cols : undefined,
    rows: Number.isInteger(rows) ? rows : undefined,
    ships: Array.isArray(ships) ? ships : undefined,
    islands: Array.isArray(islands) ? islands : undefined,
    clouds: Array.isArray(clouds) ? clouds : undefined,
    title: mapTitle || undefined
  });
  ensureMapShipsInitialized(map);

  const normalizeSquad = (rawCards, side) => {
    const defaults = getDefaultLoanerSquad(fmt.id, side);
    const list = Array.isArray(rawCards) && rawCards.length > 0 ? rawCards.slice(0, need) : [];
    while (list.length < need) {
      list.push(defaults[list.length % defaults.length]);
    }
    return list;
  };

  let units;
  if (Array.isArray(p1Units) && Array.isArray(p2Units)) {
    units = [
      ...p1Units.map((spec, i) => createUnitInstance(spec.card, 'p1', i, spec)),
      ...p2Units.map((spec, i) => createUnitInstance(spec.card, 'p2', i, spec))
    ];
  } else {
    const blueCards = normalizeSquad(p1Cards, 'p1');
    const redCards = normalizeSquad(p2Cards, 'p2');
    const p1Slots = getStartingSlots(fmt.id, 'p1', map.cols, map.rows);
    const p2Slots = getStartingSlots(fmt.id, 'p2', map.cols, map.rows);
    units = [
      ...blueCards.map((c, i) => createUnitInstance(c, 'p1', i, p1Slots[i])),
      ...redCards.map((c, i) => createUnitInstance(c, 'p2', i, p2Slots[i]))
    ];
  }

  const p1BV = units.filter((u) => u.side === 'p1').reduce((s, u) => s + u.sheet.bv, 0);
  const p2BV = units.filter((u) => u.side === 'p2').reduce((s, u) => s + u.sheet.bv, 0);

  const state = {
    schemaVersion: 3,
    format: campaign ? `${units.filter((u) => u.side === 'p1').length}v${units.filter((u) => u.side === 'p2').length}` : fmt.id,
    formatLabel: campaign ? `${campaign.code} • ${campaign.title}` : fmt.label,
    maxTurns: Number.isInteger(maxTurns) ? maxTurns : fmt.maxTurns,
    turn: 1,
    phase: startInPlacement ? 'placement' : 'combat', // 'placement' | 'combat'
    status: 'active', // 'active' | 'finished'
    winnerSide: null,
    endReason: null,
    seed: (Number(seed) >>> 0) || 19860516,
    p1Name: String(p1Name || 'BLUE SQUADRON').slice(0, 28),
    p2Name: String(p2Name || 'RED AGGRESSORS').slice(0, 28),
    p1BV,
    p2BV,
    bonusScore: { p1: 0, p2: 0 },
    fogOfWarEnabled: Boolean(fogOfWarEnabled),
    fogOfWar: null,
    campaign: campaign ? { ...campaign } : null,
    map,
    units,
    napalmHexes: [], // [{ col, row, ownerSide, turnsLeft, damage }]
    combatLog: [
      {
        turn: 0,
        beat: 'SETUP',
        text: campaign
          ? `${campaign.code} ${campaign.title} (${map.cols}x${map.rows}, ${map.cols * PIT_BOSS_GRID.nmPerHex} NM) • FOG OF WAR LIVE • ${campaign.objective}`
          : `CIC BOARD LIVE (${map.cols}x${map.rows}) • ${fmt.label} • BLUE ${p1BV} BV vs RED ${p2BV} BV`
      }
    ],
    lastReplay: null
  };

  updateMatchFogOfWar(state);
  return state;
}

/**
 * Launches one of the 3 single-player 1986 USN vs Soviet Navy campaign missions
 * on the expanded 48x32 (96 NM) theater with Visual + Radar Fog of War active.
 */
export function createCampaignMatch(missionId, { seed = 19860516, startInPlacement = false } = {}) {
  const m = getCampaignMission(missionId);
  return createPitBossMatch({
    format: '4v4',
    p1Units: m.p1Units,
    p2Units: m.p2Units,
    p1Name: m.p1Name,
    p2Name: m.p2Name,
    mapTheme: m.mapTheme,
    cols: m.cols,
    rows: m.rows,
    ships: m.ships,
    islands: m.islands,
    clouds: m.clouds,
    mapTitle: m.theater,
    maxTurns: m.maxTurns,
    fogOfWarEnabled: true,
    campaign: {
      missionId: m.id,
      index: m.index,
      code: m.code,
      title: m.title,
      subtitle: m.subtitle,
      theater: m.theater,
      briefing: m.briefing,
      objective: m.objective,
      matchupSummary: m.matchupSummary
    },
    seed,
    startInPlacement
  });
}

export function getUnitEffectiveMoveLimits(unit, useAfterburner = false, formationBonus = null) {
  const s = unit.sheet;
  const flamePenalty = unit.crits && unit.crits.starboardFlameout ? 1 : 0;
  const abAllowed = Boolean(useAfterburner && unit.abCooldown <= 0);
  const abExtra = abAllowed ? s.abBonus : 0;
  const formMoveExtra = (formationBonus && formationBonus.moveBonus) || 0;
  const formTurnExtra = (formationBonus && formationBonus.turnBonus) || 0;
  const minMove = Math.max(1, s.minMove);
  const maxMove = Math.max(minMove, s.maxMove - flamePenalty + abExtra + formMoveExtra);
  const turnPenalty = unit.crits && unit.crits.controlTear ? 1 : 0;
  const turnClicks = Math.max(1, s.turnClicks - turnPenalty + formTurnExtra);
  return { minMove, maxMove, turnClicks, abUsed: abAllowed };
}

/**
 * Computes transparent BattleTech 2D6 Target Number & modifier breakdown,
 * including live Hex-Edge Formation Link bonuses & named formation shape perks.
 */
export function computeAttackBreakdown(attacker, target, weapon, map, {
  isMidMoveAmbush = false,
  specialRulerDist = null,
  isSplash = false,
  attackerFormation = null,
  targetFormation = null,
  allUnits = null
} = {}) {
  if (!attacker || !target || !weapon) {
    return { valid: false, reason: 'invalid_args', totalTN: 99, modifiers: [], dmgMult: 1, dmgBonusPct: 0, targetFlareBonus: 0 };
  }

  const targetIsShip = isSurfaceShip(target);
  const targetAltitude = targetIsShip ? 0 : (target.altitude === 0 || target.altitude === 1 ? target.altitude : 0);

  let attForm = attackerFormation;
  let tgtForm = targetIsShip ? null : targetFormation;
  if ((!attForm || (!tgtForm && !targetIsShip)) && Array.isArray(allUnits)) {
    const computed = computeSideFormations(allUnits);
    if (!attForm) attForm = computed.byUnitId.get(attacker.id) || null;
    if (!tgtForm && !targetIsShip) tgtForm = computed.byUnitId.get(target.id) || null;
  }

  const distUnits = Number.isFinite(specialRulerDist)
    ? specialRulerDist
    : unitDistanceBetweenHexes(attacker, target);

  if (!isSplash && weapon.arc && !isTargetInFiringArc(attacker, target, weapon.arc)) {
    return { valid: false, reason: 'out_of_arc', distUnits, totalTN: 99, modifiers: [], dmgMult: 1, dmgBonusPct: 0, targetFlareBonus: 0 };
  }

  // Shared Link 11 / Diamond sensor fusion lets linked wingmen pierce stealth/cloud cover
  const hasSharedSensorLink = Boolean(attForm && attForm.sharedLock);

  // BVR radar lock restrictions
  if (weapon.kind === 'radar_missile') {
    if (attacker.statuses.jammed > 0) {
      return { valid: false, reason: 'ecm_jammed', distUnits, totalTN: 99, modifiers: [], dmgMult: 1, dmgBonusPct: 0, targetFlareBonus: 0 };
    }
    if (attacker.crits.radarLoss > 0) {
      return { valid: false, reason: 'radar_damaged', distUnits, totalTN: 99, modifiers: [], dmgMult: 1, dmgBonusPct: 0, targetFlareBonus: 0 };
    }
    if (
      !targetIsShip &&
      target.sheet &&
      target.sheet.timeTrait &&
      target.sheet.timeTrait.id === 'ghost_vector' &&
      targetAltitude === 1 &&
      target.statuses &&
      target.statuses.painted <= 0 &&
      !hasSharedSensorLink
    ) {
      return { valid: false, reason: 'stealth_cloak', distUnits, totalTN: 99, modifiers: [], dmgMult: 1, dmgBonusPct: 0, targetFlareBonus: 0 };
    }
  }

  const rangeExtra = (attForm && attForm.rangeBonusUnits) || 0;
  const shortR = (weapon.shortR || 2.5) + rangeExtra * 0.5;
  const medR = (weapon.medR || 4.5) + rangeExtra * 0.8;
  const longR = (weapon.longR || 6.5) + rangeExtra;

  if (distUnits > longR + 0.45) {
    return { valid: false, reason: 'out_of_range', distUnits, totalTN: 99, modifiers: [], dmgMult: 1, dmgBonusPct: 0, targetFlareBonus: 0 };
  }

  let bracket = 'SHORT';
  let rangeMod = 0;
  if (distUnits > medR) {
    bracket = 'LONG';
    rangeMod = 4;
  } else if (distUnits > shortR) {
    bracket = 'MED';
    rangeMod = 2;
  }

  const modifiers = [
    { label: 'SKILL', val: attacker.sheet.baseSkill },
    { label: `RNG ${bracket}`, val: rangeMod }
  ];

  // Target Movement Modifier (aircraft speed evasion) or Surface Ship hull signature modifier
  let tmm = 0;
  let shipMod = 0;
  if (targetIsShip) {
    const clsStats = SHIP_CLASS_STATS[inferShipClassKey(target)] || SHIP_CLASS_STATS.default;
    const evasMod = Number.isFinite(Number(target.evasivenessMod))
      ? Number(target.evasivenessMod)
      : clsStats.evasivenessMod;
    if (evasMod !== 0) {
      shipMod = evasMod;
      modifiers.push({ label: evasMod < 0 ? 'CAPITAL HULL' : 'SURFACE EVADE', val: evasMod });
    }
  } else {
    const moved = target.hexesMovedThisTurn || 0;
    if (moved >= 6) tmm = 3;
    else if (moved >= 4) tmm = 2;
    else if (moved >= 2) tmm = 1;
    if (tmm > 0) modifiers.push({ label: `TMM(${moved})`, val: tmm });
  }

  let altMod = 0;
  if (attacker.altitude > targetAltitude) {
    altMod = -1;
    modifiers.push({ label: 'ANG20 DIVE', val: -1 });
  } else if (attacker.altitude < targetAltitude) {
    altMod = 1;
    modifiers.push({ label: 'CLIMB SHOT', val: 1 });
  }

  // Terrain cover (surface warships sit on open water, skipping aircraft island/cloud cover)
  let coverMod = 0;
  if (!targetIsShip) {
    const terr = getHexTerrainInfo(map, target.col, target.row);
    if (targetAltitude === 0 && terr.isIsland && !(isSplash && attacker.sheet.timeTrait.id === 'iron_hand_strike')) {
      coverMod = 1;
      modifiers.push({ label: 'ISLAND COVER', val: 1 });
    } else if (targetAltitude === 1 && terr.isCloud && target.statuses && target.statuses.painted <= 0 && !hasSharedSensorLink) {
      coverMod = 1;
      modifiers.push({ label: 'CLOUD COVER', val: 1 });
    }
  }

  let statusMod = 0;
  if (attacker.statuses.jammed > 0) {
    statusMod += 2;
    modifiers.push({ label: 'ECM JAM', val: 2 });
  }
  if (attacker.statuses.disoriented > 0) {
    statusMod += 1;
    modifiers.push({ label: 'SONIC SHAKE', val: 1 });
  }
  if (attacker.crits.avionicsGlint > 0) {
    statusMod += 1;
    modifiers.push({ label: 'AVIONICS CRIT', val: 1 });
  }
  if (!targetIsShip && target.statuses && target.statuses.painted > 0) {
    statusMod -= 1;
    modifiers.push({ label: 'AWACS PAINT', val: -1 });
  }
  if (!targetIsShip && target.statuses && target.statuses.chronoEvade > 0 && weapon.flaresBlock) {
    statusMod += 2;
    modifiers.push({ label: 'CHRONO PHASE', val: 2 });
  }
  if (isMidMoveAmbush || attacker.sheet.timeTrait.id === 'supercruise_ambush') {
    statusMod -= 1;
    modifiers.push({ label: 'AMBUSH', val: -1 });
  }
  if (attacker.sheet.timeTrait.id === 'sea_control_hunter' && targetAltitude === 0) {
    statusMod -= 1;
    modifiers.push({ label: 'DECK HUNTER', val: -1 });
  }

  // Hex-Edge Formation Link & Shape TN Modifiers
  let formMod = 0;
  if (attForm) {
    if ((weapon.kind === 'gun' || weapon.kind === 'ir_missile') && attForm.gunTnMod !== 0) {
      formMod += attForm.gunTnMod;
      modifiers.push({ label: 'GUN LINK', val: attForm.gunTnMod });
    }
    if (weapon.kind === 'radar_missile' && attForm.radarTnMod !== 0) {
      formMod += attForm.radarTnMod;
      modifiers.push({ label: 'LINK 11', val: attForm.radarTnMod });
    }
    if (attForm.allTnMod !== 0) {
      formMod += attForm.allTnMod;
      modifiers.push({ label: attForm.shapeShort || 'DIAMOND', val: attForm.allTnMod });
    }
  }
  if (tgtForm && tgtForm.defenseTnMod > 0) {
    formMod += tgtForm.defenseTnMod;
    modifiers.push({ label: 'FORM COVER', val: tgtForm.defenseTnMod });
  }

  const dmgBonusPct = (attForm && attForm.dmgBonusPct) || 0;
  const dmgMult = Number((1 + dmgBonusPct / 100).toFixed(3));
  const targetFlareBonus = (tgtForm && tgtForm.flareBonus) || 0;

  const totalTN = Math.max(3, Math.min(12, attacker.sheet.baseSkill + rangeMod + tmm + shipMod + altMod + coverMod + statusMod + formMod));
  return {
    valid: true,
    targetKind: targetIsShip ? 'ship' : 'unit',
    distUnits: Number(distUnits.toFixed(2)),
    distNM: Number((distUnits * PIT_BOSS_GRID.nmPerHex).toFixed(1)),
    bracket,
    totalTN,
    modifiers,
    dmgBonusPct,
    dmgMult,
    targetFlareBonus
  };
}

/**
 * Validates and normalizes a player's turn order packet against live board rules.
 * Ensures legal flight paths, legal free-ruler parameters, optional 1-2 turn queue,
 * and synchronized rigid-body LOCK FLIGHT formation paths.
 */
export function sanitizeTurnOrders(match, side, rawOrders) {
  const src = rawOrders && typeof rawOrders === 'object' ? rawOrders : {};
  const byUnit = src.units && typeof src.units === 'object' ? src.units : {};
  const map = match.map;
  const cleanUnits = {};
  const formations = computeSideFormations(match.units, side);

  // First identify any valid LOCK FLIGHT packs requested by this side
  const lockedOverrides = new Map();
  const sideUnitsById = new Map(
    match.units.filter((u) => u.side === side && u.alive).map((u) => [u.id, u])
  );

  for (const pack of formations.packs) {
    const packIds = new Set(pack.memberIds);
    // Find which pack member (if any) was nominated as lockedFlightLeadId by >= 2 pack members
    const votesByLead = new Map();
    for (const mId of pack.memberIds) {
      const r = byUnit[mId];
      if (r && typeof r.lockedFlightLeadId === 'string' && packIds.has(r.lockedFlightLeadId)) {
        if (!votesByLead.has(r.lockedFlightLeadId)) votesByLead.set(r.lockedFlightLeadId, []);
        votesByLead.get(r.lockedFlightLeadId).push(mId);
      }
    }
    for (const [leadId, voters] of votesByLead.entries()) {
      if (voters.length < 2) continue;
      const leadUnit = sideUnitsById.get(leadId);
      if (!leadUnit) continue;
      const memberUnits = voters.map((id) => sideUnitsById.get(id)).filter(Boolean);
      if (memberUnits.length < 2) continue;

      const leadRaw = byUnit[leadId] || {};
      const leadUsesAB = Boolean(leadRaw.useAfterburner && memberUnits.every((m) => m.abCooldown <= 0));
      const lockedEnv = computeLockedFlightEnvelope({
        leadUnit,
        memberUnits,
        getLimitsFn: (u, ab) => getUnitEffectiveMoveLimits(u, ab, null),
        formationByUnitId: formations.byUnitId,
        useAfterburner: leadUsesAB,
        cols: map.cols,
        rows: map.rows
      });
      if (!lockedEnv || lockedEnv.destinations.size === 0) continue;

      let chosenLead = null;
      if (Number.isInteger(leadRaw.destCol) && Number.isInteger(leadRaw.destRow)) {
        const f = leadRaw.destFacing !== undefined ? normFacing(leadRaw.destFacing) : null;
        if (f !== null && lockedEnv.destinations.has(`${leadRaw.destCol},${leadRaw.destRow},${f}`)) {
          chosenLead = lockedEnv.destinations.get(`${leadRaw.destCol},${leadRaw.destRow},${f}`);
        } else {
          const list = lockedEnv.byHex.get(hexKey(leadRaw.destCol, leadRaw.destRow));
          if (list && list.length > 0) chosenLead = list[0];
        }
      }
      if (!chosenLead) {
        const all = Array.from(lockedEnv.destinations.values());
        all.sort((a, b) => a.turnsUsed - b.turnsUsed || b.steps - a.steps);
        chosenLead = all[0];
      }
      if (!chosenLead || !chosenLead.formationTargets) continue;

      const sharedAltitude = leadRaw.altitude === 0 ? 0 : (leadRaw.altitude === 1 ? 1 : leadUnit.altitude);
      const leadPath = Array.isArray(chosenLead.path) && chosenLead.path.length > 0
        ? chosenLead.path
        : [{ col: chosenLead.col, row: chosenLead.row, facing: chosenLead.facing }];

      for (const m of memberUnits) {
        const target = chosenLead.formationTargets.get(m.id);
        if (!target) continue;
        // Build synchronized rigid-body path for smooth replay flight in formation
        const rigidPath = [];
        for (const stepPt of leadPath) {
          const stepRig = computeRigidFormationTargets(
            leadUnit,
            [m],
            stepPt.col,
            stepPt.row,
            stepPt.facing,
            map.cols,
            map.rows
          );
          if (stepRig.valid && stepRig.targetsByUnitId.has(m.id)) {
            const mp = stepRig.targetsByUnitId.get(m.id);
            rigidPath.push({ col: mp.col, row: mp.row, facing: mp.facing });
          }
        }
        if (rigidPath.length === 0) {
          rigidPath.push({ col: m.col, row: m.row, facing: m.facing });
        }
        const lastPt = rigidPath[rigidPath.length - 1];
        if (lastPt.col !== target.col || lastPt.row !== target.row || lastPt.facing !== target.facing) {
          rigidPath.push({ col: target.col, row: target.row, facing: target.facing });
        }

        lockedOverrides.set(m.id, {
          destCol: target.col,
          destRow: target.row,
          destFacing: target.facing,
          steps: chosenLead.steps,
          path: rigidPath,
          altitude: sharedAltitude,
          useAfterburner: leadUsesAB,
          lockedFlightLeadId: leadId,
          lockedPackId: pack.packId,
          lockedShapeShort: pack.shape ? pack.shape.shortLabel : 'FORM'
        });
      }
    }
  }

  for (const unit of match.units) {
    if (unit.side !== side || !unit.alive) continue;
    const raw = byUnit[unit.id] || {};
    const formBonus = formations.byUnitId.get(unit.id) || null;
    const locked = lockedOverrides.get(unit.id) || null;

    let chosenDest = null;
    let abUsed = false;
    let targetAltitude = raw.altitude === 0 ? 0 : (raw.altitude === 1 ? 1 : unit.altitude);

    if (locked) {
      chosenDest = {
        col: locked.destCol,
        row: locked.destRow,
        facing: locked.destFacing,
        steps: locked.steps,
        path: locked.path
      };
      abUsed = locked.useAfterburner;
      targetAltitude = locked.altitude;
    } else {
      const useAfterburner = Boolean(raw.useAfterburner && unit.abCooldown <= 0);
      const limits = getUnitEffectiveMoveLimits(unit, useAfterburner, formBonus);
      abUsed = limits.abUsed;
      const env = computeFlightEnvelope({
        col: unit.col,
        row: unit.row,
        facing: unit.facing,
        minMove: limits.minMove,
        maxMove: limits.maxMove,
        turnClicks: limits.turnClicks,
        cols: map.cols,
        rows: map.rows
      });

      // Resolve chosen legal destination hex + facing (fallback to clean straight-ish move)
      if (Number.isInteger(raw.destCol) && Number.isInteger(raw.destRow)) {
        const f = raw.destFacing !== undefined ? normFacing(raw.destFacing) : null;
        if (f !== null && env.destinations.has(`${raw.destCol},${raw.destRow},${f}`)) {
          chosenDest = env.destinations.get(`${raw.destCol},${raw.destRow},${f}`);
        } else {
          const list = env.byHex.get(hexKey(raw.destCol, raw.destRow));
          if (list && list.length > 0) chosenDest = list[0];
        }
      }
      if (!chosenDest) {
        // Pick the first legal forward move from the envelope
        const all = Array.from(env.destinations.values());
        all.sort((a, b) => a.turnsUsed - b.turnsUsed || b.steps - a.steps);
        chosenDest = all[0] || {
          col: unit.col,
          row: unit.row,
          facing: unit.facing,
          steps: 0,
          turnsUsed: 0,
          path: [{ col: unit.col, row: unit.row, facing: unit.facing }]
        };
      }
    }

    const validWeapon = unit.weapons.find((w) => w.id === raw.weaponId && (w.ammo === -1 || w.ammo > 0));
    const weaponId = validWeapon ? validWeapon.id : (unit.weapons[0] ? unit.weapons[0].id : 'vulcan');
    const targetShipId = typeof raw.targetShipId === 'string' && raw.targetShipId ? raw.targetShipId : null;
    const targetUnitId = typeof raw.targetUnitId === 'string' && raw.targetUnitId
      ? raw.targetUnitId
      : targetShipId;
    const autoFlare = raw.autoFlare !== false;

    // Validate Free-Ruler Special activation
    let rulerOrder = null;
    if (raw.useRulerSpecial && unit.specialCooldown <= 0 && unit.sheet.rulerSpecial) {
      const sp = unit.sheet.rulerSpecial;
      const angleRad = Number.isFinite(Number(raw.rulerAngleRad))
        ? Number(raw.rulerAngleRad)
        : facingToRad(chosenDest.facing);
      const rawDist = Number.isFinite(Number(raw.rulerDistUnits))
        ? Number(raw.rulerDistUnits)
        : sp.rangeUnits * 0.75;
      const distUnits = Math.max(0.8, Math.min(sp.rangeUnits, rawDist));
      rulerOrder = {
        specialId: sp.id,
        kind: sp.kind,
        angleRad,
        distUnits
      };
    }

    cleanUnits[unit.id] = {
      unitId: unit.id,
      useAfterburner: abUsed,
      destCol: chosenDest.col,
      destRow: chosenDest.row,
      destFacing: chosenDest.facing,
      steps: chosenDest.steps,
      path: chosenDest.path,
      altitude: targetAltitude,
      weaponId,
      targetUnitId,
      targetShipId,
      autoFlare,
      rulerOrder,
      lockedFlightLeadId: locked ? locked.lockedFlightLeadId : null,
      lockedPackId: locked ? locked.lockedPackId : null,
      lockedShapeShort: locked ? locked.lockedShapeShort : null
    };
  }

  // Optional 1-to-2 additional queued future-turn opening orders (kept lightweight)
  const queuedTurns = Array.isArray(src.queuedTurns)
    ? src.queuedTurns.slice(0, 2).map((q) => (q && typeof q === 'object' ? q : null)).filter(Boolean)
    : [];

  return {
    side,
    turn: match.turn,
    units: cleanUnits,
    queuedTurns
  };
}

function rollCriticalHit(rng, target, baseDmg) {
  const critRoll = roll2D6(rng);
  const t = critRoll.total;
  let critId = 'avionics_glint';
  let label = 'AVIONICS GLINT (+1 TN)';
  let bonusDmg = 0;

  if (t <= 5) {
    critId = 'avionics_glint';
    label = 'AVIONICS GLINT (+1 TN NEXT TURN)';
    target.crits.avionicsGlint = Math.max(target.crits.avionicsGlint, 2);
  } else if (t <= 7) {
    critId = 'starboard_flameout';
    label = 'STARBOARD FLAMEOUT (-1 MAX MOVE)';
    target.crits.starboardFlameout = true;
  } else if (t <= 9) {
    critId = 'control_tear';
    label = 'CONTROL SURFACE TEAR (-1 TURN CLICK)';
    target.crits.controlTear = true;
  } else if (t <= 11) {
    critId = 'radar_loss';
    label = 'FIRE-CONTROL RADAR LOSS (NO BVR)';
    target.crits.radarLoss = Math.max(target.crits.radarLoss, 2);
  } else {
    critId = 'fuel_detonation';
    const heavyMit = target.sheet.timeTrait.id === 'iron_hand_strike' ? 0.25 : 0.5;
    bonusDmg = Math.max(8, Math.round(baseDmg * heavyMit));
    label = `FUEL DETONATION (+${bonusDmg} BONUS DMG!)`;
  }

  return { critRoll, critId, label, bonusDmg };
}

function recordShipSunkBonus(state, ship, attackerSide, beat, events) {
  if (!state || !ship || ship.alive) return;
  if (!state.bonusScore || typeof state.bonusScore !== 'object') {
    state.bonusScore = { p1: 0, p2: 0 };
  }
  const isFlagship = ship.shipClass === 'carrier' || Boolean(ship.radarHub);
  const bonusPts = isFlagship ? 500 : (ship.shipClass === 'cruiser' ? 300 : 200);
  if (attackerSide === 'p1' || attackerSide === 'p2') {
    state.bonusScore[attackerSide] = (state.bonusScore[attackerSide] || 0) + bonusPts;
  }
  const shipLabel = getTargetDisplayName(ship);
  events.push({
    beat,
    type: 'ship_sunk',
    shipId: ship.id,
    targetShipId: ship.id,
    side: ship.side,
    attackerSide: attackerSide || null,
    isFlagship,
    bonusScore: bonusPts,
    col: ship.col,
    row: ship.row,
    text: isFlagship
      ? `FLAGSHIP SUNK! ${shipLabel} slips beneath the waves (+${bonusPts} FLEET BONUS)`
      : `WARSHIP SUNK! ${shipLabel} breaks up and goes under (+${bonusPts} FLEET BONUS)`
  });
}

function pickAutoTarget(attacker, units, preferredId, weapon, ships = null) {
  const hostiles = units.filter((u) => u.alive && u.side !== attacker.side);
  const hostileShips = Array.isArray(ships)
    ? ships.filter((s) => s.alive !== false && s.side !== attacker.side)
    : [];
  if (hostiles.length === 0 && hostileShips.length === 0) return null;

  if (preferredId) {
    const prefUnit = hostiles.find((u) => u.id === preferredId);
    if (prefUnit) return prefUnit;
    const prefShip = hostileShips.find((s) => s.id === preferredId);
    if (prefShip) return prefShip;
  }

  const arc = (weapon && weapon.arc) || 'nose';
  const maxRange = weapon && Number.isFinite(weapon.longR) ? weapon.longR + 0.45 : Infinity;

  // Prefer closest hostile aircraft inside firing arc first
  if (hostiles.length > 0) {
    hostiles.sort((a, b) => {
      const aArc = isTargetInFiringArc(attacker, a, arc) ? 0 : 1;
      const bArc = isTargetInFiringArc(attacker, b, arc) ? 0 : 1;
      if (aArc !== bArc) return aArc - bArc;
      return unitDistanceBetweenHexes(attacker, a) - unitDistanceBetweenHexes(attacker, b);
    });
    const bestAir = hostiles[0];
    const bestAirInArc = isTargetInFiringArc(attacker, bestAir, arc);
    const bestAirInRange = unitDistanceBetweenHexes(attacker, bestAir) <= maxRange;
    if (bestAirInArc && bestAirInRange) {
      return bestAir;
    }
  }

  // Fallback to enemy surface ships in firing arc and weapon range when no aircraft are in arc/range
  if (hostileShips.length > 0) {
    const shipsInArcAndRange = hostileShips
      .filter((s) => isTargetInFiringArc(attacker, s, arc) && unitDistanceBetweenHexes(attacker, s) <= maxRange)
      .sort((a, b) => unitDistanceBetweenHexes(attacker, a) - unitDistanceBetweenHexes(attacker, b));
    if (shipsInArcAndRange.length > 0) {
      return shipsInArcAndRange[0];
    }
  }

  if (hostiles.length > 0) return hostiles[0];
  if (hostileShips.length > 0) {
    hostileShips.sort((a, b) => unitDistanceBetweenHexes(attacker, a) - unitDistanceBetweenHexes(attacker, b));
    return hostileShips[0];
  }
  return null;
}

function executeSingleAttack({
  attacker,
  target,
  weapon,
  order,
  targetOrder,
  state,
  rng,
  events,
  beat,
  isMidMoveAmbush = false,
  specialRulerDist = null,
  isSplash = false,
  bonusDamage = 0,
  forceIgniteShip = false,
  attackerFormation = null,
  targetFormation = null
}) {
  const targetIsShip = isSurfaceShip(target);
  if (!attacker || !attacker.alive || !target || target.alive === false) return null;
  if (targetIsShip) initializeShipCombatStats(target);

  const brk = computeAttackBreakdown(attacker, target, weapon, state.map, {
    isMidMoveAmbush,
    specialRulerDist,
    isSplash,
    attackerFormation,
    targetFormation: targetIsShip ? null : targetFormation
  });
  if (!brk.valid) {
    const blockedEvt = {
      beat,
      type: 'attack_blocked',
      attackerId: attacker.id,
      targetId: target.id,
      weaponId: weapon.id,
      weaponLabel: weapon.shortLabel || weapon.label,
      reason: brk.reason,
      text: `${attacker.sheet.callsign} ${weapon.shortLabel}: ${brk.reason.replace(/_/g, ' ').toUpperCase()}`
    };
    if (targetIsShip) {
      blockedEvt.targetKind = 'ship';
      blockedEvt.targetShipId = target.id;
    }
    events.push(blockedEvt);
    return null;
  }

  // Consume ammo if finite
  if (weapon.ammo > 0) weapon.ammo = Math.max(0, weapon.ammo - 1);

  const roll = roll2D6(rng);
  const hit = !roll.isSnakeEyes && (roll.isBoxcars || roll.total >= brk.totalTN);

  if (targetIsShip) {
    let finalDmg = 0;
    let critInfo = null;
    const wasAlive = target.alive !== false;

    if (hit) {
      const rawDmg = Math.round(((weapon.damage || 18) + bonusDamage) * (brk.dmgMult || 1));
      finalDmg = Math.max(4, rawDmg - (target.armor || 0));

      if (roll.isBoxcars) {
        const critBonus = Math.max(10, Math.round(finalDmg * 0.35));
        finalDmg += critBonus;
        critInfo = {
          critRoll: roll,
          critId: 'magazine_hit',
          label: `SUPERSTRUCTURE CRIT (+${critBonus} BONUS DMG!)`,
          bonusDmg: critBonus
        };
      }

      target.hp = Math.max(0, target.hp - finalDmg);
      applyShipDamageState(target, state.turn, { forceIgnite: Boolean(forceIgniteShip || critInfo) });
    }

    const shipSunk = !target.alive;
    const shipLabel = getTargetDisplayName(target);
    const modStr = brk.modifiers.map((m) => `${m.label} ${m.val >= 0 ? '+' : ''}${m.val}`).join(' ');
    const dmgTag = brk.dmgBonusPct > 0 ? ` (+${brk.dmgBonusPct}% FORM)` : '';
    const outcomeStr = hit
      ? `HIT -${finalDmg} HP (${target.hp}/${target.maxHp})${dmgTag}${critInfo ? ` • CRIT: ${critInfo.label}` : ''}${target.onFire && target.alive ? ' • ABLAZE!' : ''}${shipSunk ? ' • SUNK!' : ''}`
      : 'MISS';

    const evt = {
      beat,
      type: 'attack',
      attackerId: attacker.id,
      targetId: target.id,
      targetKind: 'ship',
      targetShipId: target.id,
      from: { col: attacker.col, row: attacker.row, altitude: attacker.altitude },
      to: { col: target.col, row: target.row, altitude: 0 },
      weaponId: weapon.id,
      weaponKind: weapon.kind,
      weaponLabel: weapon.shortLabel || weapon.label,
      distNM: brk.distNM,
      roll,
      tn: brk.totalTN,
      targetTN: brk.totalTN,
      modifiers: brk.modifiers,
      dmgBonusPct: brk.dmgBonusPct || 0,
      hit,
      flareSaved: false,
      flareRoll: null,
      flareBonus: 0,
      crit: critInfo,
      damage: finalDmg,
      targetHpAfter: target.hp,
      targetMaxHp: target.maxHp,
      targetHullAfter: target.hp,
      shipDamageLevel: target.damageLevel,
      shipOnFire: target.onFire,
      shipSunk,
      splashed: shipSunk,
      text: `${attacker.sheet.callsign} [${weapon.shortLabel}] -> ${shipLabel} (${brk.distNM} NM) • 2D6=${roll.d1}+${roll.d2}=${roll.total} vs TN ${brk.totalTN} [${modStr}] -> ${outcomeStr}`
    };
    events.push(evt);
    if (wasAlive && shipSunk) {
      recordShipSunkBonus(state, target, attacker.side, beat, events);
    }
    return evt;
  }

  // Defensive Flare Save for incoming missiles (boosted by Mutual Cover / Gold Universal)
  let flareSaved = false;
  let flareRoll = null;
  const flareBonus = brk.targetFlareBonus || 0;
  if (hit && weapon.flaresBlock && target.flares > 0 && (!targetOrder || targetOrder.autoFlare !== false)) {
    target.flares -= 1;
    flareRoll = roll2D6(rng);
    const flareTN = weapon.flareTN || 7;
    if (flareRoll.total + flareBonus >= flareTN) {
      flareSaved = true;
    }
  }

  let finalDmg = 0;
  let critInfo = null;
  let splashed = false;

  if (hit && !flareSaved) {
    const rawDmg = Math.round(((weapon.damage || 18) + bonusDamage) * (brk.dmgMult || 1));
    const armorFactor = 1 - (target.sheet.armorMit || 0);
    finalDmg = Math.max(4, Math.round(rawDmg * armorFactor));
    const prevHull = target.hull;
    target.hull = Math.max(0, target.hull - finalDmg);

    // Check BattleTech Critical Hit threshold (Boxcars OR >= 35% of remaining hull)
    if (target.hull > 0 && (roll.isBoxcars || finalDmg >= Math.max(24, Math.ceil(prevHull * 0.35)))) {
      critInfo = rollCriticalHit(rng, target, finalDmg);
      if (critInfo.bonusDmg > 0) {
        finalDmg += critInfo.bonusDmg;
        target.hull = Math.max(0, target.hull - critInfo.bonusDmg);
      }
    }

    if (target.hull <= 0) {
      target.alive = false;
      splashed = true;
    }
  }

  const modStr = brk.modifiers.map((m) => `${m.label} ${m.val >= 0 ? '+' : ''}${m.val}`).join(' ');
  const dmgTag = brk.dmgBonusPct > 0 ? ` (+${brk.dmgBonusPct}% FORM)` : '';
  const flareTag = flareBonus > 0 ? `+${flareBonus}` : '';
  const outcomeStr = flareSaved
    ? `FLARED! (${flareRoll.d1}+${flareRoll.d2}${flareTag}=${flareRoll.total + flareBonus})`
    : (hit
      ? `HIT -${finalDmg} HULL${dmgTag}${critInfo ? ` • CRIT: ${critInfo.label}` : ''}${splashed ? ' • SPLASHED!' : ''}`
      : 'MISS');

  const evt = {
    beat,
    type: 'attack',
    attackerId: attacker.id,
    targetId: target.id,
    from: { col: attacker.col, row: attacker.row, altitude: attacker.altitude },
    to: { col: target.col, row: target.row, altitude: target.altitude },
    weaponId: weapon.id,
    weaponKind: weapon.kind,
    weaponLabel: weapon.shortLabel || weapon.label,
    distNM: brk.distNM,
    roll,
    targetTN: brk.totalTN,
    modifiers: brk.modifiers,
    dmgBonusPct: brk.dmgBonusPct || 0,
    hit,
    flareSaved,
    flareRoll,
    flareBonus,
    damage: finalDmg,
    targetHullAfter: target.hull,
    crit: critInfo,
    splashed,
    text: `${attacker.sheet.callsign} [${weapon.shortLabel}] -> ${target.sheet.callsign} (${brk.distNM} NM) • 2D6=${roll.d1}+${roll.d2}=${roll.total} vs TN ${brk.totalTN} [${modStr}] -> ${outcomeStr}`
  };
  events.push(evt);
  return evt;
}

/**
 * Resolves one full Universal WEGO Round across 4 Nested Initiative Beats.
 * Pure deterministic function: does not mutate the input match object.
 */
export function resolvePitBossTurn(match, rawP1Orders, rawP2Orders) {
  const next = JSON.parse(JSON.stringify(match));
  if (next.status !== 'active') {
    return { nextState: next, replay: next.lastReplay };
  }
  ensureMapShipsInitialized(next.map);
  if (!next.bonusScore || typeof next.bonusScore !== 'object') {
    next.bonusScore = { p1: 0, p2: 0 };
  }

  const formationsStart = computeSideFormations(next.units);
  const p1Orders = sanitizeTurnOrders(next, 'p1', rawP1Orders);
  const p2Orders = sanitizeTurnOrders(next, 'p2', rawP2Orders);
  const allOrders = { ...p1Orders.units, ...p2Orders.units };

  const turnSeed = (next.seed ^ Math.imul(next.turn, 0x9e3779b1)) >>> 0;
  const rng = createSeededRng(turnSeed);
  const events = [];
  const turnNum = next.turn;

  // Reset per-turn motion flags
  for (const u of next.units) {
    u.hexesMovedThisTurn = 0;
    u.statuses.chronoEvade = 0;
  }

  // ---------------- BEAT 0: RECON, EW CONES & ROUND INITIATIVE ----------------
  for (const u of next.units) {
    if (!u.alive) continue;
    const ord = allOrders[u.id];
    if (!ord || !ord.rulerOrder) continue;
    const sp = u.sheet.rulerSpecial;
    if (sp.id !== 'aps138_paint_cone' && sp.id !== 'alq99_jam_cone') continue;

    u.specialCooldown = sp.cooldown + 1; // decremented in Beat 4
    const hitHexes = intersectRulerConeHexes({
      originCol: u.col,
      originRow: u.row,
      angleRad: ord.rulerOrder.angleRad,
      rangeUnits: sp.rangeUnits,
      halfAngleDeg: sp.halfAngleDeg,
      cols: next.map.cols,
      rows: next.map.rows
    });
    const hitSet = new Set(hitHexes.map((h) => hexKey(h.col, h.row)));
    const affected = [];
    for (const target of next.units) {
      if (!target.alive || target.side === u.side) continue;
      if (hitSet.has(hexKey(target.col, target.row))) {
        if (sp.id === 'aps138_paint_cone') {
          target.statuses.painted = Math.max(target.statuses.painted, 2);
        } else {
          target.statuses.jammed = Math.max(target.statuses.jammed, 2);
        }
        affected.push(target.sheet.callsign);
      }
    }

    events.push({
      beat: 'BEAT 0',
      type: 'ruler_cone',
      unitId: u.id,
      side: u.side,
      specialId: sp.id,
      label: sp.name,
      origin: { col: u.col, row: u.row },
      angleRad: ord.rulerOrder.angleRad,
      rangeUnits: sp.rangeUnits,
      halfAngleDeg: sp.halfAngleDeg,
      hexes: hitHexes,
      affected,
      text: `${u.sheet.callsign} sweeps ${sp.name} (${hitHexes.length} hexes)${affected.length ? ` • LOCKED: ${affected.join(', ')}` : ' • CLEAR'}`
    });
  }

  // Roll Round Initiative (2D6 + Avg Agility + E-2C AWACS +2 + best active Formation Init bonus)
  const calcInitBonus = (side) => {
    const alive = next.units.filter((u) => u.alive && u.side === side);
    if (alive.length === 0) return 0;
    const avgTurn = alive.reduce((s, u) => s + u.sheet.turnClicks, 0) / alive.length;
    const hasAwacs = alive.some((u) => u.sheet.timeTrait.id === 'awacs_databank');
    let bestFormInit = 0;
    for (const u of alive) {
      const fb = formationsStart.byUnitId.get(u.id);
      if (fb && fb.initBonus > bestFormInit) bestFormInit = fb.initBonus;
    }
    return Math.round(avgTurn) + (hasAwacs ? 2 : 0) + bestFormInit;
  };
  const p1InitRoll = roll2D6(rng);
  const p2InitRoll = roll2D6(rng);
  const p1InitBonus = calcInitBonus('p1');
  const p2InitBonus = calcInitBonus('p2');
  const p1InitTotal = p1InitRoll.total + p1InitBonus;
  const p2InitTotal = p2InitRoll.total + p2InitBonus;
  const initWinner = p1InitTotal >= p2InitTotal ? 'p1' : 'p2';
  const initLoser = initWinner === 'p1' ? 'p2' : 'p1';

  events.push({
    beat: 'BEAT 0',
    type: 'initiative',
    p1Roll: p1InitRoll,
    p1Bonus: p1InitBonus,
    p1Total: p1InitTotal,
    p2Roll: p2InitRoll,
    p2Bonus: p2InitBonus,
    p2Total: p2InitTotal,
    winnerSide: initWinner,
    text: `INITIATIVE: BLUE ${p1InitTotal} (${p1InitRoll.d1}+${p1InitRoll.d2}+${p1InitBonus}) vs RED ${p2InitTotal} (${p2InitRoll.d1}+${p2InitRoll.d2}+${p2InitBonus}) -> ${initWinner === 'p1' ? 'BLUE' : 'RED'} MOVES LAST IN BEAT 2!`
  });

  // Partition units into Beat 1 (Line + Initiative Loser) vs Beat 2 (Initiative Winner + Stealth Ghost Vector)
  // LOCKED FLIGHTS move together on their SLOWEST member's Beat (Beat 1 if any member is Beat 1).
  const getNaturalBeat = (u) => {
    const isGhost = u.sheet.timeTrait.id === 'ghost_vector';
    if (isGhost || (u.side === initWinner && u.sheet.beatClass !== 'line') || (u.sheet.beatClass === 'ace' && u.side === initWinner)) {
      return 2;
    }
    return 1;
  };

  const lockedGroupBeat = new Map();
  for (const u of next.units) {
    if (!u.alive) continue;
    const ord = allOrders[u.id];
    if (!ord || !ord.lockedFlightLeadId) continue;
    const gKey = `${u.side}:${ord.lockedFlightLeadId}`;
    const nb = getNaturalBeat(u);
    if (!lockedGroupBeat.has(gKey)) {
      lockedGroupBeat.set(gKey, nb);
    } else {
      lockedGroupBeat.set(gKey, Math.min(lockedGroupBeat.get(gKey), nb));
    }
  }

  const beat1Units = [];
  const beat2Units = [];
  for (const u of next.units) {
    if (!u.alive) continue;
    const ord = allOrders[u.id];
    if (ord && ord.lockedFlightLeadId) {
      const gKey = `${u.side}:${ord.lockedFlightLeadId}`;
      if (lockedGroupBeat.get(gKey) === 2) {
        beat2Units.push(u);
      } else {
        beat1Units.push(u);
      }
      continue;
    }
    const nb = getNaturalBeat(u);
    if (nb === 2) {
      beat2Units.push(u);
    } else if (u.side === initWinner && beat2Units.length === 0) {
      beat2Units.push(u);
    } else {
      beat1Units.push(u);
    }
  }

  const orderBeatUnitsForLockedFlights = (unitList) => {
    const ordered = [];
    const visited = new Set();
    for (const u of unitList) {
      if (visited.has(u.id)) continue;
      const ord = allOrders[u.id];
      if (ord && ord.lockedFlightLeadId) {
        const leadId = ord.lockedFlightLeadId;
        const gSide = u.side;
        const group = unitList.filter((m) => {
          if (visited.has(m.id)) return false;
          const mOrd = allOrders[m.id];
          return m.side === gSide && mOrd && mOrd.lockedFlightLeadId === leadId;
        });
        // Place the Flight Lead first so simultaneous replay broadcasts and camera focus anchor cleanly on Lead
        group.sort((a, b) => (a.id === leadId ? -1 : (b.id === leadId ? 1 : 0)));
        for (const m of group) {
          visited.add(m.id);
          ordered.push(m);
        }
      } else {
        visited.add(u.id);
        ordered.push(u);
      }
    }
    return ordered;
  };

  const orderedBeat1 = orderBeatUnitsForLockedFlights(beat1Units);
  const orderedBeat2 = orderBeatUnitsForLockedFlights(beat2Units);

  const runMoveUnit = (u, beatLabel) => {
    const ord = allOrders[u.id];
    if (!ord) return;
    const start = { col: u.col, row: u.row, facing: u.facing, altitude: u.altitude };
    const path = Array.isArray(ord.path) && ord.path.length > 0 ? ord.path : [{ col: ord.destCol, row: ord.destRow, facing: ord.destFacing }];

    // SR-71 Mach 3 Flash splits its move unless flying in a locked formation
    let execPath = path;
    let deferredEgress = null;
    if (!ord.lockedFlightLeadId && u.sheet.timeTrait.id === 'mach3_flash' && path.length >= 4) {
      const midIdx = Math.floor(path.length * 0.5);
      execPath = path.slice(0, midIdx + 1);
      deferredEgress = path.slice(midIdx);
    }

    const endPt = execPath[execPath.length - 1];
    u.col = endPt.col;
    u.row = endPt.row;
    u.facing = normFacing(endPt.facing);
    u.altitude = ord.altitude;
    u.hexesMovedThisTurn += Math.max(0, execPath.length - 1);
    if (ord.useAfterburner) {
      u.abCooldown = 3; // 2 full cool turns after this one
    }

    // Drop Napalm Wake fire on crossed hexes if burning Afterburner on A-6/SR-71
    if (ord.useAfterburner && execPath.length >= 2) {
      const tailHex = execPath[execPath.length - 2];
      if (u.sheet.aircraftId === 'a6' || u.sheet.aircraftId === 'sr71') {
        next.napalmHexes.push({
          col: tailHex.col,
          row: tailHex.row,
          ownerSide: u.side,
          turnsLeft: 2,
          damage: 14
        });
      }
    }

    const lockTag = ord.lockedFlightLeadId ? ` [LOCK ${ord.lockedShapeShort || 'FORM'}]` : '';
    events.push({
      beat: beatLabel,
      type: 'move',
      unitId: u.id,
      callsign: u.sheet.callsign,
      side: u.side,
      from: start,
      to: { col: u.col, row: u.row, facing: u.facing, altitude: u.altitude },
      path: execPath,
      useAfterburner: ord.useAfterburner,
      lockedFlightLeadId: ord.lockedFlightLeadId || null,
      lockedShapeShort: ord.lockedShapeShort || null,
      lockedGroupKey: ord.lockedFlightLeadId ? `${u.side}:${ord.lockedFlightLeadId}` : null,
      text: `${u.sheet.callsign} flies ${Math.max(0, execPath.length - 1)} hex${ord.useAfterburner ? ' [BURNER]' : ''}${lockTag} -> (${u.col},${u.row}) ${HEX_FACING_DIRS[u.facing].label} • ${u.altitude === 1 ? 'ANG20' : 'DECK'}`
    });

    return deferredEgress;
  };

  // ---------------- BEAT 1: LOWER INITIATIVE / LINE MOVEMENT ----------------
  const sr71EgressMap = new Map();
  for (const u of orderedBeat1) {
    const eg = runMoveUnit(u, 'BEAT 1');
    if (eg) sr71EgressMap.set(u.id, eg);
  }

  // ---------------- BEAT 2: ACE / HIGHER INITIATIVE MOVEMENT & TIME-BENDING TRAITS ----------------
  for (const u of orderedBeat2) {
    const eg = runMoveUnit(u, 'BEAT 2');
    if (eg) sr71EgressMap.set(u.id, eg);
  }

  // Apply Time-Bending Beat 2 adjustments across all eligible jets (skipped if flying rigidly LOCKED)
  for (const u of next.units) {
    if (!u.alive) continue;
    const ord = allOrders[u.id];
    if (ord && ord.lockedFlightLeadId) continue;
    const traitId = u.sheet.timeTrait.id;

    // X-29 Drift Slip: automatically bends final facing +/-1 click toward locked target's actual Beat 1 position
    if (traitId === 'drift_slip') {
      const tgt = pickAutoTarget(u, next.units, ord && ord.targetUnitId, { arc: '360' }, next.map.ships);
      if (tgt) {
        const desired = radToNearestFacing(bearingBetweenHexes(u, tgt));
        const delta = facingStepDelta(u.facing, desired);
        if (delta !== 0) {
          const step = delta > 0 ? 1 : -1;
          const prevF = u.facing;
          u.facing = normFacing(u.facing + step);
          events.push({
            beat: 'BEAT 2',
            type: 'time_trait',
            unitId: u.id,
            traitId,
            to: { col: u.col, row: u.row, facing: u.facing, altitude: u.altitude },
            text: `✦ ${u.sheet.callsign} [DRIFT SLIP] bends late facing ${HEX_FACING_DIRS[prevF].label} -> ${HEX_FACING_DIRS[u.facing].label} onto ${getTargetDisplayName(tgt)}!`
          });
        }
      }
    }

    // F/A-18 High-Alpha Nose: free +/-1 facing snap toward closest hostile inside 2.6 hex-units
    if (traitId === 'high_alpha_nose') {
      const tgt = pickAutoTarget(u, next.units, ord && ord.targetUnitId, { arc: '360' }, next.map.ships);
      if (tgt && unitDistanceBetweenHexes(u, tgt) <= 2.8) {
        const desired = radToNearestFacing(bearingBetweenHexes(u, tgt));
        const delta = facingStepDelta(u.facing, desired);
        if (delta !== 0) {
          const prevF = u.facing;
          u.facing = normFacing(u.facing + (delta > 0 ? 1 : -1));
          events.push({
            beat: 'BEAT 2',
            type: 'time_trait',
            unitId: u.id,
            traitId,
            to: { col: u.col, row: u.row, facing: u.facing, altitude: u.altitude },
            text: `✦ ${u.sheet.callsign} [HIGH-ALPHA NOSE] snaps nose ${HEX_FACING_DIRS[prevF].label} -> ${HEX_FACING_DIRS[u.facing].label} at close range!`
          });
        }
      }
    }

    // F-14A Swept-Wing Snap: conditional +1 pursuit hex if designated target is inside forward cone
    if (traitId === 'swept_wing_snap') {
      const tgt = pickAutoTarget(u, next.units, ord && ord.targetUnitId, { arc: 'forward_cone' }, next.map.ships);
      if (tgt && isTargetInFiringArc(u, tgt, 'forward_cone') && unitDistanceBetweenHexes(u, tgt) > 1.8) {
        const stepPos = stepHexInDir(u.col, u.row, u.facing);
        if (isHexInBounds(stepPos.col, stepPos.row, next.map.cols, next.map.rows)) {
          const prev = { col: u.col, row: u.row, facing: u.facing, altitude: u.altitude };
          u.col = stepPos.col;
          u.row = stepPos.row;
          u.hexesMovedThisTurn += 1;
          events.push({
            beat: 'BEAT 2',
            type: 'time_trait',
            unitId: u.id,
            traitId,
            from: prev,
            to: { col: u.col, row: u.row, facing: u.facing, altitude: u.altitude },
            text: `✦ ${u.sheet.callsign} [SWEPT-WING SNAP] surges +1 pursuit hex onto (${u.col},${u.row})!`
          });
        }
      }
    }

    // S-4 Chrono Phase: Free-Ruler blink relocation at end of Beat 2
    if (traitId === 'chrono_phase' && ord && ord.rulerOrder && ord.rulerOrder.kind === 'blink') {
      const sp = u.sheet.rulerSpecial;
      u.specialCooldown = sp.cooldown + 1;
      const fromPos = { col: u.col, row: u.row, facing: u.facing, altitude: u.altitude };
      const dest = resolveRulerBlinkHex({
        originCol: u.col,
        originRow: u.row,
        angleRad: ord.rulerOrder.angleRad,
        distUnits: ord.rulerOrder.distUnits,
        cols: next.map.cols,
        rows: next.map.rows
      });
      u.col = dest.col;
      u.row = dest.row;
      u.facing = dest.facing;
      u.statuses.chronoEvade = 1;
      events.push({
        beat: 'BEAT 2',
        type: 'ruler_blink',
        unitId: u.id,
        side: u.side,
        from: fromPos,
        to: { col: u.col, row: u.row, facing: u.facing, altitude: u.altitude },
        text: `✦ ${u.sheet.callsign} [CHRONO PHASE] warps via Element-115 vector -> (${u.col},${u.row}) (+2 Missile Evasion)!`
      });
    }
  }

  // Recompute live Hex-Edge Formations & Visual/Radar Fog of War post-movement!
  updateMatchFogOfWar(next);
  const formationsPostMove = computeSideFormations(next.units);
  for (const pack of formationsPostMove.packs) {
    const names = pack.members.map((m) => m.sheet.callsign).join('+');
    const leadBonus = formationsPostMove.byUnitId.get(pack.memberIds[0]);
    const summary = formatFormationBonusSummary(leadBonus);
    events.push({
      beat: 'BEAT 2',
      type: 'formation_active',
      side: pack.side,
      packId: pack.packId,
      shapeId: pack.shape ? pack.shape.id : 'pair',
      memberIds: pack.memberIds.slice(),
      text: `⬡ ${pack.side === 'p1' ? 'BLUE' : 'RED'} ${pack.shape ? pack.shape.name : 'FORMATION'} [${names}]${summary ? ` • ${summary}` : ''}`
    });
  }

  // ---------------- BEAT 2.5: OUT-OF-SEQUENCE AMBUSH & SPLIT-BEAT STRIKES ----------------
  const firedPrimary = new Set();
  for (const u of next.units) {
    if (!u.alive) continue;
    const traitId = u.sheet.timeTrait.id;
    if (traitId !== 'supercruise_ambush' && traitId !== 'mach3_flash') continue;
    const ord = allOrders[u.id];
    if (!ord || ord.rulerOrder) continue; // If firing a ruler special, resolve in 3A

    const weapon = u.weapons.find((w) => w.id === ord.weaponId && (w.ammo === -1 || w.ammo > 0)) || u.weapons[0];
    const tgt = pickAutoTarget(u, next.units, ord.targetUnitId, weapon, next.map.ships);
    if (tgt) {
      const evt = executeSingleAttack({
        attacker: u,
        target: tgt,
        weapon,
        order: ord,
        targetOrder: allOrders[tgt.id],
        state: next,
        rng,
        events,
        beat: 'BEAT 2.5',
        isMidMoveAmbush: true,
        attackerFormation: formationsPostMove.byUnitId.get(u.id) || null,
        targetFormation: isSurfaceShip(tgt) ? null : (formationsPostMove.byUnitId.get(tgt.id) || null)
      });
      if (evt) firedPrimary.add(u.id);
    }

    // Complete SR-71 Mach-3 Flash post-fire high-speed egress!
    if (traitId === 'mach3_flash' && sr71EgressMap.has(u.id)) {
      const egressPath = sr71EgressMap.get(u.id);
      const fromPos = { col: u.col, row: u.row, facing: u.facing, altitude: u.altitude };
      const endPt = egressPath[egressPath.length - 1];
      u.col = endPt.col;
      u.row = endPt.row;
      u.facing = normFacing(endPt.facing);
      u.hexesMovedThisTurn += Math.max(0, egressPath.length - 1);
      events.push({
        beat: 'BEAT 2.5',
        type: 'move',
        unitId: u.id,
        side: u.side,
        from: fromPos,
        to: { col: u.col, row: u.row, facing: u.facing, altitude: u.altitude },
        path: egressPath,
        useAfterburner: true,
        text: `✦ ${u.sheet.callsign} [MACH 3 FLASH] completes post-fire supersonic egress -> (${u.col},${u.row})!`
      });
    }
  }

  // ---------------- BEAT 3A: COMBAT FREE-RULER SPECIAL TEMPLATES ----------------
  for (const u of next.units) {
    if (!u.alive) continue;
    const ord = allOrders[u.id];
    if (!ord || !ord.rulerOrder) continue;
    const sp = u.sheet.rulerSpecial;
    if (sp.id === 'aps138_paint_cone' || sp.id === 'alq99_jam_cone' || sp.kind === 'blink') continue;

    u.specialCooldown = sp.cooldown + 1;
    firedPrimary.add(u.id);

    let hitHexes = [];
    let rulerPayload = {
      beat: 'BEAT 3A',
      type: `ruler_${sp.kind}`,
      unitId: u.id,
      side: u.side,
      specialId: sp.id,
      label: sp.name,
      origin: { col: u.col, row: u.row },
      angleRad: ord.rulerOrder.angleRad,
      distUnits: ord.rulerOrder.distUnits,
      rangeUnits: sp.rangeUnits
    };

    if (sp.kind === 'line') {
      hitHexes = intersectRulerLineHexes({
        originCol: u.col,
        originRow: u.row,
        angleRad: ord.rulerOrder.angleRad,
        rangeUnits: sp.rangeUnits,
        halfWidthUnits: sp.halfWidthUnits || 0.34,
        cols: next.map.cols,
        rows: next.map.rows
      });
      rulerPayload.halfWidthUnits = sp.halfWidthUnits || 0.34;
    } else if (sp.kind === 'cone') {
      hitHexes = intersectRulerConeHexes({
        originCol: u.col,
        originRow: u.row,
        angleRad: ord.rulerOrder.angleRad,
        rangeUnits: sp.rangeUnits,
        halfAngleDeg: sp.halfAngleDeg || 26,
        cols: next.map.cols,
        rows: next.map.rows
      });
      rulerPayload.halfAngleDeg = sp.halfAngleDeg || 26;
    } else if (sp.kind === 'circle') {
      const orig = hexToUnitPos(u.col, u.row);
      const cx = orig.x + Math.cos(ord.rulerOrder.angleRad) * ord.rulerOrder.distUnits;
      const cy = orig.y + Math.sin(ord.rulerOrder.angleRad) * ord.rulerOrder.distUnits;
      hitHexes = intersectRulerCircleHexes({
        centerX: cx,
        centerY: cy,
        radiusUnits: sp.radiusUnits || 1.35,
        cols: next.map.cols,
        rows: next.map.rows
      });
      rulerPayload.centerX = cx;
      rulerPayload.centerY = cy;
      rulerPayload.radiusUnits = sp.radiusUnits || 1.35;
    }

    rulerPayload.hexes = hitHexes;
    rulerPayload.text = `${u.sheet.callsign} deploys FREE-RULER [${sp.name}] across ${hitHexes.length} hexes!`;
    events.push(rulerPayload);

    // Ignite Napalm / Burning Hexes if special leaves fire
    if (sp.burnTurns && sp.burnTurns > 0) {
      for (const h of hitHexes.slice(0, 7)) {
        next.napalmHexes.push({
          col: h.col,
          row: h.row,
          ownerSide: u.side,
          turnsLeft: sp.burnTurns + 1,
          damage: 16
        });
      }
    }

    // Resolve attack checks against every hostile unit and surface ship caught in the highlighted hexes!
    const hitMap = new Map(hitHexes.map((h) => [hexKey(h.col, h.row), h.distUnits]));
    const airVictims = next.units.filter((t) => t.alive && t.side !== u.side && hitMap.has(hexKey(t.col, t.row)));
    const shipVictims = (Array.isArray(next.map.ships) ? next.map.ships : [])
      .filter((s) => s.alive !== false && s.side !== u.side && hitMap.has(hexKey(s.col, s.row)));
    const combinedVictims = [...airVictims, ...shipVictims];
    const maxVictims = sp.kind === 'cone' ? 2 : combinedVictims.length;

    const syntheticWeapon = {
      id: sp.id,
      label: sp.name,
      shortLabel: sp.name.split(' ')[0],
      kind: sp.kind === 'cone' ? 'ir_missile' : 'special',
      arc: '360',
      shortR: sp.rangeUnits * 0.45,
      medR: sp.rangeUnits * 0.78,
      longR: sp.rangeUnits + 0.8,
      damage: sp.damage || 24,
      ammo: -1,
      flaresBlock: sp.kind === 'cone',
      flareTN: 8
    };

    for (const v of combinedVictims.slice(0, maxVictims)) {
      const vIsShip = isSurfaceShip(v);
      const extraDeck = (sp.id === 'harpoon_salvo' && (vIsShip || v.altitude === 0)) ? 6 : 0;
      const evt = executeSingleAttack({
        attacker: u,
        target: v,
        weapon: syntheticWeapon,
        order: ord,
        targetOrder: vIsShip ? null : allOrders[v.id],
        state: next,
        rng,
        events,
        beat: 'BEAT 3A',
        isMidMoveAmbush: sp.id === 'thrust_vector_slash',
        specialRulerDist: hitMap.get(hexKey(v.col, v.row)),
        isSplash: sp.kind === 'circle',
        bonusDamage: extraDeck,
        forceIgniteShip: Boolean(vIsShip && sp.burnTurns && sp.burnTurns > 0),
        attackerFormation: formationsPostMove.byUnitId.get(u.id) || null,
        targetFormation: vIsShip ? null : (formationsPostMove.byUnitId.get(v.id) || null)
      });
      if (!vIsShip && evt && evt.hit && sp.id === 'sonic_corridor' && v.alive) {
        v.statuses.disoriented = Math.max(v.statuses.disoriented, 2);
      }
    }
  }

  // ---------------- BEAT 3B: STANDARD BVR & DOGFIGHT WEAPONS ----------------
  // Sort so BVR radar missiles fire cleanly before close-in guns
  const shooters = next.units.filter((u) => u.alive && !firedPrimary.has(u.id));
  for (const u of shooters) {
    const ord = allOrders[u.id];
    if (!ord) continue;
    const weapon = u.weapons.find((w) => w.id === ord.weaponId && (w.ammo === -1 || w.ammo > 0)) || u.weapons[0];
    if (!weapon) continue;
    const tgt = pickAutoTarget(u, next.units, ord.targetUnitId, weapon, next.map.ships);
    if (!tgt) continue;
    executeSingleAttack({
      attacker: u,
      target: tgt,
      weapon,
      order: ord,
      targetOrder: isSurfaceShip(tgt) ? null : allOrders[tgt.id],
      state: next,
      rng,
      events,
      beat: weapon.kind === 'radar_missile' ? 'BEAT 3A' : 'BEAT 3B',
      attackerFormation: formationsPostMove.byUnitId.get(u.id) || null,
      targetFormation: isSurfaceShip(tgt) ? null : (formationsPostMove.byUnitId.get(tgt.id) || null)
    });
  }

  // ---------------- BEAT 4: UNIVERSAL TURN END (BURN, DECAY, VICTORY) ----------------
  // Napalm / fire hex ticks
  const napalmByKey = new Map();
  for (const nh of next.napalmHexes) {
    const k = hexKey(nh.col, nh.row);
    if (!napalmByKey.has(k) || nh.turnsLeft > napalmByKey.get(k).turnsLeft) {
      napalmByKey.set(k, nh);
    }
  }
  const activeNapalm = Array.from(napalmByKey.values());
  for (const u of next.units) {
    if (!u.alive) continue;
    const fire = activeNapalm.find((h) => h.col === u.col && h.row === u.row);
    if (fire && u.altitude === 0) {
      const dmg = fire.damage || 16;
      u.hull = Math.max(0, u.hull - dmg);
      if (u.hull <= 0) u.alive = false;
      events.push({
        beat: 'BEAT 4',
        type: 'burn',
        unitId: u.id,
        damage: dmg,
        targetHullAfter: u.hull,
        splashed: !u.alive,
        text: `${u.sheet.callsign} scorched in Napalm hex (${u.col},${u.row}) -${dmg} HULL${!u.alive ? ' • SPLASHED!' : ''}`
      });
    }
  }
  // Surface warships sitting inside hostile Napalm hexes burn and take hull damage
  for (const s of (Array.isArray(next.map.ships) ? next.map.ships : [])) {
    if (!s.alive) continue;
    const fire = activeNapalm.find((h) => h.col === s.col && h.row === s.row && h.ownerSide !== s.side);
    if (fire) {
      const dmg = fire.damage || 16;
      s.hp = Math.max(0, s.hp - dmg);
      applyShipDamageState(s, turnNum, { forceIgnite: true });
      const shipLabel = getTargetDisplayName(s);
      events.push({
        beat: 'BEAT 4',
        type: 'burn',
        targetKind: 'ship',
        targetId: s.id,
        targetShipId: s.id,
        damage: dmg,
        targetHpAfter: s.hp,
        targetMaxHp: s.maxHp,
        targetHullAfter: s.hp,
        shipDamageLevel: s.damageLevel,
        shipOnFire: s.onFire,
        shipSunk: !s.alive,
        splashed: !s.alive,
        text: `${shipLabel} burns in Napalm slick (${s.col},${s.row}) -${dmg} HP (${s.hp}/${s.maxHp})${!s.alive ? ' • SUNK!' : ' • ABLAZE!'}`
      });
      if (!s.alive) {
        recordShipSunkBonus(next, s, fire.ownerSide, 'BEAT 4', events);
      }
    }
  }
  next.napalmHexes = activeNapalm
    .map((h) => ({ ...h, turnsLeft: h.turnsLeft - 1 }))
    .filter((h) => h.turnsLeft > 0);

  // Decay cooldowns & temporary statuses; S-3B Sea Control Flare recovery on even turns
  for (const u of next.units) {
    if (u.abCooldown > 0) u.abCooldown -= 1;
    if (u.specialCooldown > 0) u.specialCooldown -= 1;
    if (u.statuses.painted > 0) u.statuses.painted -= 1;
    if (u.statuses.jammed > 0) u.statuses.jammed -= 1;
    if (u.statuses.disoriented > 0) u.statuses.disoriented -= 1;
    if (u.crits.avionicsGlint > 0) u.crits.avionicsGlint -= 1;
    if (u.crits.radarLoss > 0) u.crits.radarLoss -= 1;
    if (u.alive && u.sheet.timeTrait.id === 'sea_control_hunter' && turnNum % 2 === 0 && u.flares < u.maxFlares) {
      u.flares += 1;
    }
  }

  // Keep map.carriers synced with mutated ship combat state
  syncMapCarriersFromShips(next.map);

  // Victory / Match End Evaluation
  const p1Alive = next.units.filter((u) => u.side === 'p1' && u.alive);
  const p2Alive = next.units.filter((u) => u.side === 'p2' && u.alive);

  if (p1Alive.length === 0 && p2Alive.length === 0) {
    next.status = 'finished';
    next.winnerSide = 'draw';
    next.endReason = 'MUTUAL ELIMINATION';
  } else if (p2Alive.length === 0) {
    next.status = 'finished';
    next.winnerSide = 'p1';
    next.endReason = 'RED SQUADRON SPLASHED';
  } else if (p1Alive.length === 0) {
    next.status = 'finished';
    next.winnerSide = 'p2';
    next.endReason = 'BLUE SQUADRON SPLASHED';
  } else if (next.turn >= next.maxTurns) {
    next.status = 'finished';
    const p1Pct = next.units.filter((u) => u.side === 'p1').reduce((s, u) => s + u.hull / u.maxHull, 0);
    const p2Pct = next.units.filter((u) => u.side === 'p2').reduce((s, u) => s + u.hull / u.maxHull, 0);
    const p1Bonus = (next.bonusScore && next.bonusScore.p1) || 0;
    const p2Bonus = (next.bonusScore && next.bonusScore.p2) || 0;
    next.winnerSide = p1Pct > p2Pct
      ? 'p1'
      : (p2Pct > p1Pct ? 'p2' : (p1Bonus > p2Bonus ? 'p1' : (p2Bonus > p1Bonus ? 'p2' : 'draw')));
    next.endReason = 'BINGO FUEL • DECISION ON HULL INTEGRITY';
  } else {
    next.turn += 1;
  }

  updateMatchFogOfWar(next);

  const replay = {
    turn: turnNum,
    seed: turnSeed,
    initWinner,
    events,
    endStatus: next.status,
    winnerSide: next.winnerSide
  };
  next.lastReplay = replay;

  // Append concise log lines (cap to last 60 lines)
  for (const ev of events) {
    next.combatLog.push({ turn: turnNum, beat: ev.beat, text: ev.text });
  }
  if (next.combatLog.length > 60) {
    next.combatLog = next.combatLog.slice(next.combatLog.length - 60);
  }

  return { nextState: next, replay };
}

/**
 * Collects a simultaneous replay batch starting at `startIdx`.
 * Consecutive `move` events belonging to the same locked flight (`beat`, `side`,
 * and `lockedFlightLeadId`) are grouped into one synchronized batch so all
 * locked wingmen fly together in tight formation during WEGO replay.
 */
export function collectReplayEventBatch(events, startIdx = 0) {
  if (!Array.isArray(events) || startIdx < 0 || startIdx >= events.length) {
    return {
      batch: [],
      leadEvent: null,
      nextIdx: Math.max(0, startIdx),
      isLockedFlightBatch: false,
      displayEvent: null
    };
  }

  const first = events[startIdx];
  if (!first || first.type !== 'move' || !first.lockedFlightLeadId) {
    return {
      batch: first ? [first] : [],
      leadEvent: first || null,
      nextIdx: startIdx + 1,
      isLockedFlightBatch: false,
      displayEvent: first || null
    };
  }

  const batch = [first];
  let idx = startIdx + 1;
  while (idx < events.length) {
    const nxt = events[idx];
    if (
      !nxt
      || nxt.type !== 'move'
      || nxt.beat !== first.beat
      || nxt.side !== first.side
      || nxt.lockedFlightLeadId !== first.lockedFlightLeadId
    ) {
      break;
    }
    batch.push(nxt);
    idx += 1;
  }

  const leadEvent = batch.find((m) => m.unitId === first.lockedFlightLeadId) || batch[0];
  const isLockedFlightBatch = batch.length >= 2;
  if (!isLockedFlightBatch) {
    return {
      batch,
      leadEvent,
      nextIdx: idx,
      isLockedFlightBatch: false,
      displayEvent: leadEvent
    };
  }

  const callsigns = batch.map((m) => m.callsign || m.unitId);
  const anyBurn = batch.some((m) => Boolean(m.useAfterburner));
  const steps = Math.max(0, (Array.isArray(leadEvent.path) ? leadEvent.path.length : 1) - 1);
  const facingLabel = leadEvent.to && HEX_FACING_DIRS[leadEvent.to.facing]
    ? HEX_FACING_DIRS[leadEvent.to.facing].label
    : '';
  const altLabel = leadEvent.to && leadEvent.to.altitude === 1 ? 'ANG20' : 'DECK';
  const shapeTag = leadEvent.lockedShapeShort || 'FORM';

  const displayEvent = {
    ...leadEvent,
    flightMoves: batch,
    unitIds: batch.map((m) => m.unitId),
    callsigns,
    useAfterburner: anyBurn,
    actorCallsign: `${leadEvent.callsign || 'LEAD'} FLIGHT (${batch.length})`,
    label: `LOCKED ${shapeTag}`,
    text: `${callsigns.join(' + ')} fly ${steps} hex in locked ${shapeTag} formation${anyBurn ? ' [BURNER]' : ''} -> (${leadEvent.to.col},${leadEvent.to.row}) ${facingLabel} • ${altLabel}`
  };

  return {
    batch,
    leadEvent,
    nextIdx: idx,
    isLockedFlightBatch: true,
    displayEvent
  };
}

