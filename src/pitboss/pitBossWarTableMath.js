// ============================================================
// PIT BOSS: 3D ADMIRALTY WAR TABLE MATH, ASSETS & THEATER CONSTANTS
// ============================================================
// 100% pure JS (zero Three.js or DOM imports). Shared across the WebGL2
// Carved Admiralty War Table 3D engine, camera choreography, raycast hex
// picking, and Node.js unit tests.

import {
  PIT_BOSS_GRID,
  SQRT3,
  axialToOffset,
  hexToUnitPos,
  isHexInBounds
} from './pitBossHex.js';

export const WAR_TABLE_ASSETS = Object.freeze({
  tableMahoganyTrim: 'assets/pitboss/table/table_mahogany_trim.webp',
  tableWarroomFloor: 'assets/pitboss/table/table_warroom_floor.webp',
  cloudStormA: 'assets/pitboss/table/cloud_storm_cell_a.png',
  cloudStormB: 'assets/pitboss/table/cloud_storm_cell_b.png',
  terrainRockCliff: 'assets/pitboss/table/terrain_rock_cliff.webp',
  terrainAtollSand: 'assets/pitboss/table/terrain_atoll_sand.webp',
  vfxExplosionFireball: 'assets/pitboss/table/vfx_explosion_fireball.png',
  vfxWaterPlume: 'assets/pitboss/table/vfx_water_plume.png',
  warroomBulkheadBoards: 'assets/pitboss/table/warroom_bulkhead_boards.webp',
  tableBrassCompassRose: 'assets/pitboss/table/table_brass_compass_rose.png',
  vfxSmokePlume: 'assets/pitboss/table/vfx_smoke_plume.png'
});

export const WAR_TABLE_THEATERS = Object.freeze({
  giuk_gap: Object.freeze({
    id: 'giuk_gap',
    name: 'GIUK GAP',
    shortLabel: 'NORTH ATLANTIC',
    oceanDeep: '#051526',
    oceanShallow: '#103754',
    oceanFoam: '#c8e4f5',
    sunLightColor: '#d9e8ff',
    lampLightColor: '#ffcb80',
    rimLightColor: '#5aa7d8',
    hemiSkyColor: '#7ea3c4',
    hemiGroundColor: '#16120e',
    ambientFog: '#07101c',
    fogDensity: 0.0042,
    lightningChance: 0.24,
    terrainStyle: 'fjord',
    gridGlowColor: '#e6b86a',
    waveAmp: 0.16,
    waveSpeed: 1.05,
    cloudTint: '#b8cde0'
  }),
  red_squall: Object.freeze({
    id: 'red_squall',
    name: 'OPERATION RED SQUALL',
    shortLabel: 'NORWEGIAN SEA',
    oceanDeep: '#04101d',
    oceanShallow: '#0c2b40',
    oceanFoam: '#b6d5ea',
    sunLightColor: '#9fb8d4',
    lampLightColor: '#ffbd68',
    rimLightColor: '#4e89b8',
    hemiSkyColor: '#667f9c',
    hemiGroundColor: '#120f0c',
    ambientFog: '#050b14',
    fogDensity: 0.0052,
    lightningChance: 0.78,
    terrainStyle: 'fjord',
    gridGlowColor: '#f5a642',
    waveAmp: 0.24,
    waveSpeed: 1.38,
    cloudTint: '#8da4bc'
  }),
  north_cape: Object.freeze({
    id: 'north_cape',
    name: 'NORTH CAPE SHOWDOWN',
    shortLabel: 'BARENTS SEA',
    oceanDeep: '#041322',
    oceanShallow: '#0e324a',
    oceanFoam: '#d8eefc',
    sunLightColor: '#cfe0ff',
    lampLightColor: '#ffc878',
    rimLightColor: '#6bb4e8',
    hemiSkyColor: '#829fc2',
    hemiGroundColor: '#141110',
    ambientFog: '#060e19',
    fogDensity: 0.0046,
    lightningChance: 0.52,
    terrainStyle: 'fjord',
    gridGlowColor: '#5ed3f3',
    waveAmp: 0.21,
    waveSpeed: 1.22,
    cloudTint: '#a6bfd6'
  }),
  indian_ocean: Object.freeze({
    id: 'indian_ocean',
    name: 'INDIAN OCEAN',
    shortLabel: 'ENTERPRISE CIC',
    oceanDeep: '#052245',
    oceanShallow: '#0f5c87',
    oceanFoam: '#e4f7ff',
    sunLightColor: '#ffe9b8',
    lampLightColor: '#ffd089',
    rimLightColor: '#56c2eb',
    hemiSkyColor: '#a6d2f0',
    hemiGroundColor: '#1a140e',
    ambientFog: '#071426',
    fogDensity: 0.0032,
    lightningChance: 0.06,
    terrainStyle: 'atoll',
    gridGlowColor: '#f0c46c',
    waveAmp: 0.13,
    waveSpeed: 0.92,
    cloudTint: '#e8f1f8'
  }),
  hormuz: Object.freeze({
    id: 'hormuz',
    name: 'STRAIT OF HORMUZ',
    shortLabel: 'PERSIAN GULF',
    oceanDeep: '#062b38',
    oceanShallow: '#116d78',
    oceanFoam: '#e7fbf7',
    sunLightColor: '#ffdfa0',
    lampLightColor: '#ffc46e',
    rimLightColor: '#3bc4b8',
    hemiSkyColor: '#d9c59a',
    hemiGroundColor: '#1f160d',
    ambientFog: '#0c161c',
    fogDensity: 0.0036,
    lightningChance: 0.04,
    terrainStyle: 'hormuz',
    gridGlowColor: '#f6b952',
    waveAmp: 0.11,
    waveSpeed: 0.88,
    cloudTint: '#e5dbc7'
  })
});

export const WAR_TABLE_CAMERA_PRESETS = Object.freeze({
  diorama: Object.freeze({
    pitchDeg: 44,
    yawDeg: 0,
    distanceScale: 0.90,
    fov: 40,
    label: 'WAR TABLE 3D'
  }),
  tactical: Object.freeze({
    pitchDeg: 78,
    yawDeg: 0,
    distanceScale: 0.96,
    fov: 34,
    label: 'OVERHEAD 3D'
  }),
  cinema: Object.freeze({
    pitchDeg: 24,
    yawDeg: -14,
    distanceScale: 0.44,
    fov: 44,
    label: 'CINEMA DIP'
  })
});

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

/**
 * Resolves the active 3D Admiralty War Table theater visual profile from match state
 * (supporting campaign missions, map themes, titles, or direct theater keys).
 */
export function resolveWarTableTheater(state) {
  if (!state) return WAR_TABLE_THEATERS.indian_ocean;
  if (typeof state === 'string') {
    const key = state.toLowerCase().trim();
    if (WAR_TABLE_THEATERS[key]) return WAR_TABLE_THEATERS[key];
  }

  const missionId = String(
    (state.campaign && state.campaign.missionId)
    || state.campaignMissionId
    || (state.campaign && state.campaign.id)
    || ''
  ).toLowerCase();
  const missionCode = String((state.campaign && state.campaign.code) || '').toLowerCase();
  const mapTheme = String((state.map && state.map.theme) || (typeof state === 'string' ? state : '')).toLowerCase();
  const mapTitle = String((state.map && state.map.title) || (state.campaign && state.campaign.theater) || '').toLowerCase();

  if (
    missionId.includes('m1_giuk')
    || missionId.includes('giuk')
    || missionCode === 'op-01'
    || mapTheme === 'giuk_gap'
    || mapTitle.includes('giuk')
  ) {
    return WAR_TABLE_THEATERS.giuk_gap;
  }

  if (
    missionId.includes('m2_red_squall')
    || missionId.includes('red_squall')
    || missionCode === 'op-02'
    || mapTheme === 'red_squall'
    || mapTitle.includes('norwegian')
    || mapTitle.includes('red squall')
  ) {
    return WAR_TABLE_THEATERS.red_squall;
  }

  if (
    missionId.includes('m3_north_cape')
    || missionId.includes('north_cape')
    || missionCode === 'op-03'
    || mapTheme === 'north_cape'
    || mapTitle.includes('barents')
    || mapTitle.includes('north cape')
  ) {
    return WAR_TABLE_THEATERS.north_cape;
  }

  if (
    mapTheme === 'hormuz'
    || mapTheme === 'persian_gulf'
    || mapTitle.includes('hormuz')
    || mapTitle.includes('persian')
  ) {
    return WAR_TABLE_THEATERS.hormuz;
  }

  return WAR_TABLE_THEATERS.indian_ocean;
}

/**
 * Computes centered 3D War Table dimensions for any hex grid (14x9, 28x19, 48x32, etc.).
 * Keeps the carved mahogany table basin tightly normalized (~54 to 68 world units wide)
 * so both compact duels and 96 NM campaign charts frame cleanly under war-room lighting.
 */
export function computeWarTableDimensions(cols = PIT_BOSS_GRID.cols, rows = PIT_BOSS_GRID.rows) {
  const safeCols = Math.max(4, Math.round(Number(cols) || PIT_BOSS_GRID.cols));
  const safeRows = Math.max(4, Math.round(Number(rows) || PIT_BOSS_GRID.rows));

  const maxCenterU = (safeCols - 1) + (safeRows > 1 ? 0.5 : 0);
  const maxCenterV = (safeRows - 1) * (SQRT3 * 0.5);

  // Full hex footprint in hex-unit space (center-to-center = 1.0, circumradius = 1/sqrt(3))
  const footprintU = maxCenterU + 1.0;
  const footprintV = maxCenterV + (2 / SQRT3);

  // Normalize basin width cleanly across 14x9, 28x19, and 48x32 charts
  const targetBasinWidth = 62.0;
  const spacing = clamp(targetBasinWidth / Math.max(1, footprintU), 1.15, 3.65);
  const hexRadius = spacing / SQRT3;

  // Breathing water margin between outer hexes and the recessed gunmetal basin lip
  const basinMarginU = Math.max(0.62, Math.min(1.15, 0.72 + (24 / safeCols) * 0.16));
  const tableWidth = (footprintU + basinMarginU * 2) * spacing;
  const tableDepth = (footprintV + basinMarginU * 2) * spacing;

  const centerU = maxCenterU * 0.5;
  const centerV = maxCenterV * 0.5;
  const originX = -centerU * spacing;
  const originZ = -centerV * spacing;

  // Carved mahogany table rail & bevel proportions scaled harmoniously with basin size
  const railWidth = Number(clamp(Math.min(tableWidth, tableDepth) * 0.088, 2.8, 4.2).toFixed(3));
  const railHeight = Number(clamp(railWidth * 0.74, 2.1, 3.1).toFixed(3));
  const basinFloorY = -1.15;

  return {
    cols: safeCols,
    rows: safeRows,
    spacing,
    hexRadius,
    tableWidth,
    tableDepth,
    outerWidth: tableWidth + railWidth * 2,
    outerDepth: tableDepth + railWidth * 2,
    originX,
    originZ,
    railWidth,
    railHeight,
    basinFloorY
  };
}

/**
 * Maps continuous Pit Boss hex-unit space (ux, uy) onto the 3D War Table XZ plane.
 */
export function hexUnitToTableXZ(ux, uy, dims) {
  const d = dims || computeWarTableDimensions();
  return {
    x: d.originX + Number(ux) * d.spacing,
    z: d.originZ + Number(uy) * d.spacing
  };
}

/**
 * Convenience helper mapping integer offset hex (col, row) directly onto the 3D War Table XZ plane.
 */
export function hexToTableXZ(col, row, dims) {
  const u = hexToUnitPos(col, row);
  return hexUnitToTableXZ(u.x, u.y, dims);
}

/**
 * Inverse mapping from 3D War Table XZ world coordinates back to continuous hex-unit space.
 */
export function tableXZToHexUnit(x, z, dims) {
  const d = dims || computeWarTableDimensions();
  const inv = 1 / Math.max(1e-6, d.spacing);
  return {
    ux: (Number(x) - d.originX) * inv,
    uy: (Number(z) - d.originZ) * inv
  };
}

/**
 * Picks the exact nearest pointy-top odd-r hex from a 3D War Table XZ hit point
 * using cubic/axial rounding identical to pitBossHex.js pixelToHex.
 */
export function pickHexFromTableXZ(x, z, dims) {
  const d = dims || computeWarTableDimensions();
  const relX = Number(x) - d.originX;
  const relZ = Number(z) - d.originZ;
  const hexSize = Math.max(1e-6, d.hexRadius);

  const qf = ((SQRT3 / 3) * relX - (1 / 3) * relZ) / hexSize;
  const rf = ((2 / 3) * relZ) / hexSize;
  const sf = -qf - rf;

  let rq = Math.round(qf);
  let rr = Math.round(rf);
  let rs = Math.round(sf);

  const qDiff = Math.abs(rq - qf);
  const rDiff = Math.abs(rr - rf);
  const sDiff = Math.abs(rs - sf);

  if (qDiff > rDiff && qDiff > sDiff) rq = -rr - rs;
  else if (rDiff > sDiff) rr = -rq - rs;

  const raw = axialToOffset(rq, rr);
  const col = raw.col === 0 ? 0 : raw.col;
  const row = raw.row === 0 ? 0 : raw.row;
  const { ux, uy } = tableXZToHexUnit(x, z, d);
  const inBounds = isHexInBounds(col, row, d.cols, d.rows);

  return { col, row, ux, uy, inBounds };
}

/**
 * Maps an altitude band to crisp 3D War Table Y hover elevation:
 * - waterline / ship (-1, 'waterline', 'ship'): sits cleanly on the ocean swells
 * - Angels 10 / Hard Deck (0, 'deck'): low wave-skimming peg height
 * - Angels 20 / MID (1, 'mid'): clear mid-air separation above clouds & islands
 * - Angels 30 / HIGH (2, 'high'): high-altitude perch
 * Also supports continuous float values (e.g. during climb/dive lerp).
 */
export function altitudeBandToTableY(altBand, dims) {
  const d = dims || computeWarTableDimensions();
  const scale = clamp(d.spacing / 2.25, 0.72, 1.35);

  if (altBand === 'waterline' || altBand === 'ship' || altBand === 'surface') {
    return 0.08 * scale;
  }

  let bandNum = 1;
  if (typeof altBand === 'string') {
    const s = altBand.toLowerCase().trim();
    if (s === 'deck' || s === 'angels10' || s === 'ang10') bandNum = 0;
    else if (s === 'mid' || s === 'angels20' || s === 'ang20') bandNum = 1;
    else if (s === 'high' || s === 'angels30' || s === 'ang30') bandNum = 2;
    else bandNum = Number(altBand);
  } else if (typeof altBand === 'number' && Number.isFinite(altBand)) {
    bandNum = altBand;
  }

  if (bandNum < 0) {
    return 0.08 * scale;
  }

  const deckY = 1.45 * scale;
  const stepY = 1.65 * scale;
  return deckY + clamp(bandNum, 0, 3) * stepY;
}

/**
 * Computes a dramatic, smooth 3D Cinema Dip camera target framing active WEGO
 * combat events or live squadron engagement geometry.
 */
export function computeCinemaFocus(state, activeReplayEvent, dims) {
  const d = dims || computeWarTableDimensions(
    state && state.map ? state.map.cols : PIT_BOSS_GRID.cols,
    state && state.map ? state.map.rows : PIT_BOSS_GRID.rows
  );
  const preset = WAR_TABLE_CAMERA_PRESETS.cinema;
  const baseSpan = Math.max(d.tableWidth, d.tableDepth);
  const defaultDist = baseSpan * preset.distanceScale;

  let fx = 0;
  let fy = altitudeBandToTableY(0.5, d) * 0.65;
  let fz = 0;
  let yawDeg = preset.yawDeg;
  let pitchDeg = preset.pitchDeg;
  let dist = defaultDist;

  const units = (state && Array.isArray(state.units)) ? state.units : [];
  const findUnit = (id) => units.find((u) => u && u.id === id) || null;

  if (activeReplayEvent && typeof activeReplayEvent === 'object') {
    const ev = activeReplayEvent;
    if (ev.type === 'attack' && ev.from && ev.to) {
      const pA = hexToTableXZ(ev.from.col, ev.from.row, d);
      const pB = hexToTableXZ(ev.to.col, ev.to.row, d);
      const isShipStrike = ev.targetKind === 'ship' || Boolean(ev.shipSunk);
      const yA = altitudeBandToTableY(ev.from.altitude ?? 1, d);
      const yB = altitudeBandToTableY(ev.to.altitude ?? (isShipStrike ? 'waterline' : 1), d);
      fx = (pA.x + pB.x) * 0.5;
      fz = (pA.z + pB.z) * 0.5;
      fy = (yA + yB) * 0.45;
      const sep = Math.hypot(pB.x - pA.x, pB.z - pA.z);
      dist = clamp(sep * 1.45 + d.spacing * 5.2, baseSpan * 0.24, baseSpan * 0.58);
      // Offset yaw slightly perpendicular to the firing line so missiles sweep across the frame
      const bearDeg = (Math.atan2(pB.z - pA.z, pB.x - pA.x) * 180) / Math.PI;
      yawDeg = clamp(-bearDeg * 0.22 - 12, -32, 32);
      pitchDeg = ev.shipSunk ? 20 : (ev.splashed ? 22 : 25);
    } else if (ev.type === 'move' && Array.isArray(ev.flightMoves) && ev.flightMoves.length >= 2) {
      let sx = 0;
      let sz = 0;
      let sy = 0;
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;
      for (const fm of ev.flightMoves) {
        const dest = fm.to || (Array.isArray(fm.path) && fm.path[fm.path.length - 1]) || fm.from;
        const orig = fm.from || (Array.isArray(fm.path) && fm.path[0]) || dest;
        if (!dest || !orig) continue;
        const pA = hexToTableXZ(orig.col, orig.row, d);
        const pB = hexToTableXZ(dest.col, dest.row, d);
        const mx = pA.x * 0.35 + pB.x * 0.65;
        const mz = pA.z * 0.35 + pB.z * 0.65;
        sx += mx;
        sz += mz;
        sy += altitudeBandToTableY(dest.altitude ?? 1, d);
        minX = Math.min(minX, pA.x, pB.x);
        maxX = Math.max(maxX, pA.x, pB.x);
        minZ = Math.min(minZ, pA.z, pB.z);
        maxZ = Math.max(maxZ, pA.z, pB.z);
      }
      const n = Math.max(1, ev.flightMoves.length);
      fx = sx / n;
      fz = sz / n;
      fy = (sy / n) * 0.6;
      const spread = Number.isFinite(minX) ? Math.hypot(maxX - minX, maxZ - minZ) : d.spacing * 4;
      dist = clamp(spread * 1.15 + d.spacing * 6.0, baseSpan * 0.30, baseSpan * 0.62);
      yawDeg = preset.yawDeg;
      pitchDeg = 28;
    } else if (ev.type === 'move' && (ev.to || (Array.isArray(ev.path) && ev.path.length > 0))) {
      const dest = ev.to || ev.path[ev.path.length - 1];
      const orig = ev.from || ev.path[0] || dest;
      const pA = hexToTableXZ(orig.col, orig.row, d);
      const pB = hexToTableXZ(dest.col, dest.row, d);
      fx = pA.x * 0.35 + pB.x * 0.65;
      fz = pA.z * 0.35 + pB.z * 0.65;
      fy = altitudeBandToTableY(dest.altitude ?? 1, d) * 0.6;
      const sep = Math.hypot(pB.x - pA.x, pB.z - pA.z);
      dist = clamp(sep * 1.35 + d.spacing * 5.8, baseSpan * 0.28, baseSpan * 0.56);
      yawDeg = preset.yawDeg;
      pitchDeg = 27;
    } else if ((ev.type === 'ruler_line' || ev.type === 'ruler_cone') && ev.origin) {
      const origU = hexToUnitPos(ev.origin.col, ev.origin.row);
      const ang = Number.isFinite(ev.angleRad) ? ev.angleRad : 0;
      const halfRange = (Number(ev.rangeUnits) || 5.0) * 0.45;
      const midP = hexUnitToTableXZ(origU.x + Math.cos(ang) * halfRange, origU.y + Math.sin(ang) * halfRange, d);
      fx = midP.x;
      fz = midP.z;
      fy = altitudeBandToTableY(0.5, d) * 0.5;
      dist = clamp((Number(ev.rangeUnits) || 5.0) * d.spacing * 1.75, baseSpan * 0.30, baseSpan * 0.62);
      pitchDeg = 32;
    } else if (ev.type === 'ruler_circle' && ev.origin) {
      const origU = hexToUnitPos(ev.origin.col, ev.origin.row);
      const ang = Number.isFinite(ev.angleRad) ? ev.angleRad : 0;
      const cxU = Number.isFinite(ev.centerX) ? ev.centerX : (origU.x + Math.cos(ang) * (ev.distUnits || 3.0));
      const cyU = Number.isFinite(ev.centerY) ? ev.centerY : (origU.y + Math.sin(ang) * (ev.distUnits || 3.0));
      const pC = hexUnitToTableXZ(cxU, cyU, d);
      fx = pC.x;
      fz = pC.z;
      fy = 0.6;
      dist = clamp((Number(ev.radiusUnits) || 1.35) * d.spacing * 5.2, baseSpan * 0.25, baseSpan * 0.50);
      pitchDeg = 28;
    } else if (ev.type === 'ruler_blink' && ev.from && ev.to) {
      const pA = hexToTableXZ(ev.from.col, ev.from.row, d);
      const pB = hexToTableXZ(ev.to.col, ev.to.row, d);
      fx = (pA.x + pB.x) * 0.5;
      fz = (pA.z + pB.z) * 0.5;
      fy = altitudeBandToTableY(ev.to.altitude ?? 1, d) * 0.55;
      dist = clamp(Math.hypot(pB.x - pA.x, pB.z - pA.z) * 1.5 + d.spacing * 4.5, baseSpan * 0.26, baseSpan * 0.55);
      pitchDeg = 26;
    } else if ((ev.type === 'burn' || ev.type === 'time_trait') && (ev.to || ev.unitId)) {
      const u = ev.unitId ? findUnit(ev.unitId) : null;
      const col = ev.to ? ev.to.col : (u ? u.col : Math.floor(d.cols * 0.5));
      const row = ev.to ? ev.to.row : (u ? u.row : Math.floor(d.rows * 0.5));
      const p = hexToTableXZ(col, row, d);
      fx = p.x;
      fz = p.z;
      fy = altitudeBandToTableY((ev.to && ev.to.altitude) ?? (u ? u.altitude : 1), d) * 0.6;
      dist = clamp(d.spacing * 6.5, baseSpan * 0.24, baseSpan * 0.48);
      pitchDeg = 25;
    }
  } else {
    // Frame alive combat units cleanly when dipping without a specific replay event
    const alive = units.filter((u) => u && u.alive);
    if (alive.length > 0) {
      let sx = 0;
      let sz = 0;
      let sy = 0;
      let minX = Infinity;
      let maxX = -Infinity;
      let minZ = Infinity;
      let maxZ = -Infinity;
      for (const u of alive) {
        const p = hexToTableXZ(u.col, u.row, d);
        sx += p.x;
        sz += p.z;
        sy += altitudeBandToTableY(u.altitude ?? 1, d);
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.z < minZ) minZ = p.z;
        if (p.z > maxZ) maxZ = p.z;
      }
      fx = sx / alive.length;
      fz = sz / alive.length;
      fy = (sy / alive.length) * 0.5;
      const spread = Math.hypot(maxX - minX, maxZ - minZ);
      dist = clamp(spread * 0.92 + d.spacing * 5.0, baseSpan * 0.32, baseSpan * 0.72);
    }
  }

  // Keep target inside the recessed ocean basin with gentle padding
  const maxX = d.tableWidth * 0.44;
  const maxZ = d.tableDepth * 0.44;
  return {
    x: clamp(fx, -maxX, maxX),
    y: clamp(fy, 0.2, 6.5),
    z: clamp(fz, -maxZ, maxZ),
    yawDeg,
    pitchDeg,
    dist
  };
}

const DIECAST_AIRCRAFT_SPECS = Object.freeze({
  f14_tomcat: Object.freeze({
    archetype: 'f14_tomcat',
    wingStyle: 'swept_delta',
    twinTail: true,
    twinEngine: true,
    hasRotodome: false,
    propCount: 0,
    lengthScale: 1.08,
    spanScale: 1.06
  }),
  f18_hornet: Object.freeze({
    archetype: 'f18_hornet',
    wingStyle: 'straked_trap',
    twinTail: true,
    twinEngine: true,
    hasRotodome: false,
    propCount: 0,
    lengthScale: 0.96,
    spanScale: 0.94
  }),
  sr71_blackbird: Object.freeze({
    archetype: 'sr71_blackbird',
    wingStyle: 'chined_delta',
    twinTail: true,
    twinEngine: true,
    hasRotodome: false,
    propCount: 0,
    lengthScale: 1.24,
    spanScale: 0.86
  }),
  e2c_hawkeye: Object.freeze({
    archetype: 'e2c_hawkeye',
    wingStyle: 'straight_high',
    twinTail: false,
    twinEngine: false,
    hasRotodome: true,
    propCount: 2,
    lengthScale: 1.02,
    spanScale: 1.18
  }),
  a6_intruder: Object.freeze({
    archetype: 'a6_intruder',
    wingStyle: 'swept_mid',
    twinTail: false,
    twinEngine: true,
    hasRotodome: false,
    propCount: 0,
    lengthScale: 0.98,
    spanScale: 0.96
  }),
  stealth_fighter: Object.freeze({
    archetype: 'stealth_fighter',
    wingStyle: 'diamond_stealth',
    twinTail: true,
    twinEngine: true,
    hasRotodome: false,
    propCount: 0,
    lengthScale: 1.02,
    spanScale: 0.98
  }),
  flanker_fulcrum: Object.freeze({
    archetype: 'flanker_fulcrum',
    wingStyle: 'blended_swept',
    twinTail: true,
    twinEngine: true,
    hasRotodome: false,
    propCount: 0,
    lengthScale: 1.10,
    spanScale: 1.04
  }),
  su24_fencer: Object.freeze({
    archetype: 'su24_fencer',
    wingStyle: 'high_swept_strike',
    twinTail: false,
    twinEngine: true,
    hasRotodome: false,
    propCount: 0,
    lengthScale: 1.06,
    spanScale: 0.96
  }),
  tu95_bear: Object.freeze({
    archetype: 'tu95_bear',
    wingStyle: 'heavy_swept_prop',
    twinTail: false,
    twinEngine: false,
    hasRotodome: false,
    propCount: 4,
    lengthScale: 1.38,
    spanScale: 1.48
  }),
  tu22m_backfire: Object.freeze({
    archetype: 'tu22m_backfire',
    wingStyle: 'heavy_swing_bomber',
    twinTail: false,
    twinEngine: true,
    hasRotodome: false,
    propCount: 0,
    lengthScale: 1.32,
    spanScale: 1.26
  })
});

/**
 * Resolves any USN or Soviet aircraft ID into its sculpted 3D diecast tabletop
 * miniature archetype spec (wing geometry, tail layout, engines, rotodome, props, scale).
 */
export function resolveDiecastAircraftArchetype(aircraftId, side = 'p1') {
  const raw = String(aircraftId || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  if (raw === 'f14') return DIECAST_AIRCRAFT_SPECS.f14_tomcat;
  if (raw === 'f18' || raw === 'fa18') return DIECAST_AIRCRAFT_SPECS.f18_hornet;
  if (raw === 'sr71') return DIECAST_AIRCRAFT_SPECS.sr71_blackbird;
  if (raw === 'e2c') return DIECAST_AIRCRAFT_SPECS.e2c_hawkeye;
  if (raw === 'a6' || raw === 'ea6b') return DIECAST_AIRCRAFT_SPECS.a6_intruder;
  if (raw === 'f22' || raw === 'f35' || raw === 'x29') return DIECAST_AIRCRAFT_SPECS.stealth_fighter;
  if (raw === 'su27' || raw === 'mig29' || raw === 'su34') return DIECAST_AIRCRAFT_SPECS.flanker_fulcrum;
  if (raw === 'su24') return DIECAST_AIRCRAFT_SPECS.su24_fencer;
  if (raw === 'tu95') return DIECAST_AIRCRAFT_SPECS.tu95_bear;
  if (raw === 'tu22m' || raw === 'tu160') return DIECAST_AIRCRAFT_SPECS.tu22m_backfire;

  // Clean fallback by faction or Soviet airframe prefix
  if (
    side === 'p2'
    || raw.startsWith('su')
    || raw.startsWith('mig')
    || raw.startsWith('tu')
    || raw.startsWith('yak')
    || raw.startsWith('il')
  ) {
    return DIECAST_AIRCRAFT_SPECS.flanker_fulcrum;
  }
  return DIECAST_AIRCRAFT_SPECS.f14_tomcat;
}
