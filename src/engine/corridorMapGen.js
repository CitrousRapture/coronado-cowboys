// ============================================================
// SEEDED PROCEDURAL LINEAR CORRIDOR / CANYON MAP GENERATOR
// ============================================================
// Generates a deterministic South-to-North winding maritime canyon / strait
// corridor from a staging basin (y = 0) through 3 escalating trench zones
// into a wide Zone 4 Breakout Basin (full 360-degree dogfight arena).
// Supports dual-altitude gameplay + high-speed forward canyon flight:
//  - Zones 1-3: High-speed forward-scrolling canyon run (no backtracking)
//    with progressive speed multipliers (1.00x -> 1.16x -> 1.34x) and
//    smooth per-zone water + sandstone cliff color shifts.
//  - Hard Deck (500 FT): Steep canyon walls & mid-channel rock islands require
//    tight low-altitude carving; wall strikes deal heavy hull damage (~3-4
//    strikes = wraps) and deflect the jet cleanly back into the channel.
//  - Angels 20 (20,000 FT): Fly cleanly OVER the canyon lips (+290px overhang)
//    to cut corners, with gentle forced bank-back beyond the outer sky rim.
//  - Zone 4 (Gulf of Oman Breakout Basin): Canyon opens into a massive northern
//    arena that unlocks full 360-degree dogfight flight.

export const DEFAULT_HORMUZ_SEED = 19860516;

function mulberry32(seed) {
  let a = (seed >>> 0) || 1;
  return function rand() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function hexToRgb(hex) {
  const clean = String(hex || '#000000').replace('#', '');
  const n = parseInt(clean.length === 3
    ? clean.split('').map(c => c + c).join('')
    : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpHex(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const k = clamp(t, 0, 1);
  const r = Math.round(lerp(a[0], b[0], k));
  const g = Math.round(lerp(a[1], b[1], k));
  const bl = Math.round(lerp(a[2], b[2], k));
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

function lerpRgba(a, b, t) {
  const k = clamp(t, 0, 1);
  const r = Math.round(lerp(a[0], b[0], k));
  const g = Math.round(lerp(a[1], b[1], k));
  const bl = Math.round(lerp(a[2], b[2], k));
  const al = lerp(a[3], b[3], k);
  return `rgba(${r}, ${g}, ${bl}, ${al.toFixed(2)})`;
}

// 4 Progressive Hormuz Zones + Staging Basin (Zone 0)
export const HORMUZ_ZONE_SPECS = Object.freeze([
  Object.freeze({
    lvl: 0,
    name: 'STRAIT LAUNCH BASIN • CVN-68',
    short: 'STAGING',
    color: '#4ade80',
    lootMult: 1.0,
    spawnMult: 0.0,
    hpMult: 1.0,
    speedMult: 1.00,
    seaTop: '#0b4a5e',
    seaBot: '#052536',
    landTheme: 'hormuz'
  }),
  Object.freeze({
    lvl: 1,
    name: 'Z1 • OIL RIG APPROACH',
    short: 'Z1 APPROACH',
    color: '#38bdf8',
    lootMult: 1.4,
    spawnMult: 1.05,
    hpMult: 1.18,
    speedMult: 1.00,
    seaTop: '#0b546b',
    seaBot: '#05293c',
    landTheme: 'hormuz'
  }),
  Object.freeze({
    lvl: 2,
    name: 'Z2 • CANYON NARROWS',
    short: 'Z2 NARROWS',
    color: '#facc15',
    lootMult: 2.1,
    spawnMult: 1.42,
    hpMult: 1.72,
    speedMult: 1.16,
    seaTop: '#0d4454',
    seaBot: '#051f2d',
    landTheme: 'hormuz_z2'
  }),
  Object.freeze({
    lvl: 3,
    name: 'Z3 • ZAGROS GORGE',
    short: 'Z3 GORGE',
    color: '#f97316',
    lootMult: 3.2,
    spawnMult: 1.85,
    hpMult: 2.45,
    speedMult: 1.34,
    seaTop: '#2b1e4a',
    seaBot: '#0d1028',
    landTheme: 'hormuz_z3'
  }),
  Object.freeze({
    lvl: 4,
    name: 'Z4 • GULF OF OMAN BREAKOUT',
    short: 'Z4 BREAKOUT',
    color: '#f43f5e',
    lootMult: 4.5,
    spawnMult: 2.25,
    hpMult: 3.25,
    speedMult: 1.48,
    seaTop: '#4a1228',
    seaBot: '#120718',
    landTheme: 'hormuz_z4'
  })
]);

const ZONE_VISUAL_STOPS_DAY = [
  // Zone 1: Sunlit Turquoise Gulf & Golden Persian Sandstone
  {
    seaTop: '#0b546b',
    seaBot: '#05293c',
    reef: [20, 184, 166, 0.42],
    foam: [240, 253, 250, 0.54],
    cliffLower: '#8a5534',
    cliffStroke: '#5e351d',
    cliffMid: '#b37444',
    cliffMidHl: [254, 215, 170, 0.38],
    cliffRimHl: [254, 243, 199, 0.50],
    mesaTint: [218, 174, 108, 0.10],
    shadow: [4, 24, 38, 0.42],
    windStreak: [224, 242, 254, 0.22]
  },
  // Zone 2: Deep Emerald-Teal Narrows & Warm Desert Ochre
  {
    seaTop: '#0d4454',
    seaBot: '#051f2d',
    reef: [16, 156, 146, 0.36],
    foam: [224, 248, 244, 0.48],
    cliffLower: '#7a472a',
    cliffStroke: '#4c2915',
    cliffMid: '#a56235',
    cliffMidHl: [253, 186, 116, 0.36],
    cliffRimHl: [253, 224, 138, 0.46],
    mesaTint: [194, 114, 52, 0.24],
    shadow: [3, 18, 30, 0.48],
    windStreak: [253, 224, 71, 0.24]
  },
  // Zone 3: Dusk Indigo-Violet Gorge & Burnt Terracotta Crimson
  {
    seaTop: '#2b1e4a',
    seaBot: '#0d1028',
    reef: [139, 92, 246, 0.24],
    foam: [254, 215, 170, 0.42],
    cliffLower: '#5c2824',
    cliffStroke: '#381515',
    cliffMid: '#8a3d30',
    cliffMidHl: [251, 146, 60, 0.38],
    cliffRimHl: [253, 186, 116, 0.46],
    mesaTint: [154, 52, 46, 0.36],
    shadow: [12, 8, 28, 0.54],
    windStreak: [251, 146, 60, 0.30]
  },
  // Zone 4: Oil-Fire Midnight Crimson Navy & Smoldering Basalt Cliffs
  {
    seaTop: '#4a1228',
    seaBot: '#120718',
    reef: [244, 63, 94, 0.22],
    foam: [253, 186, 116, 0.36],
    cliffLower: '#361b22',
    cliffStroke: '#1d0d13',
    cliffMid: '#522930',
    cliffMidHl: [248, 113, 113, 0.34],
    cliffRimHl: [251, 146, 60, 0.42],
    mesaTint: [68, 24, 34, 0.52],
    shadow: [8, 4, 16, 0.62],
    windStreak: [251, 113, 133, 0.32]
  }
];

const ZONE_VISUAL_STOPS_NIGHT = [
  {
    seaTop: '#062033',
    seaBot: '#020c18',
    reef: [14, 116, 144, 0.26],
    foam: [186, 230, 253, 0.20],
    cliffLower: '#241815',
    cliffStroke: '#3f2820',
    cliffMid: '#2d201c',
    cliffMidHl: [251, 191, 36, 0.14],
    cliffRimHl: [251, 191, 36, 0.22],
    mesaTint: [30, 24, 22, 0.16],
    shadow: [2, 6, 23, 0.56],
    windStreak: [125, 211, 252, 0.20]
  },
  {
    seaTop: '#071c2b',
    seaBot: '#020a14',
    reef: [13, 148, 136, 0.24],
    foam: [153, 246, 228, 0.18],
    cliffLower: '#261914',
    cliffStroke: '#45281c',
    cliffMid: '#33211a',
    cliffMidHl: [245, 158, 11, 0.16],
    cliffRimHl: [251, 191, 36, 0.24],
    mesaTint: [48, 28, 18, 0.22],
    shadow: [2, 6, 23, 0.60],
    windStreak: [251, 191, 36, 0.22]
  },
  {
    seaTop: '#191030',
    seaBot: '#070616',
    reef: [168, 85, 247, 0.20],
    foam: [253, 186, 116, 0.20],
    cliffLower: '#2a1419',
    cliffStroke: '#4c1d24',
    cliffMid: '#3b1c22',
    cliffMidHl: [249, 115, 22, 0.20],
    cliffRimHl: [251, 146, 60, 0.26],
    mesaTint: [72, 22, 26, 0.30],
    shadow: [5, 3, 16, 0.64],
    windStreak: [249, 115, 22, 0.26]
  },
  {
    seaTop: '#2b0b1a',
    seaBot: '#0a040e',
    reef: [244, 63, 94, 0.22],
    foam: [251, 146, 60, 0.22],
    cliffLower: '#220e16',
    cliffStroke: '#3f1522',
    cliffMid: '#331520',
    cliffMidHl: [244, 63, 94, 0.24],
    cliffRimHl: [251, 113, 133, 0.28],
    mesaTint: [54, 14, 24, 0.42],
    shadow: [4, 2, 10, 0.68],
    windStreak: [244, 63, 94, 0.28]
  }
];

export function generateLinearCorridor(seed = DEFAULT_HORMUZ_SEED, options = {}) {
  const rng = mulberry32(seed);
  const stepY = options.stepY || 80;
  const startY = options.startY !== undefined ? options.startY : 1280;
  const endY = options.endY !== undefined ? options.endY : -44000;
  const totalLen = Math.max(stepY * 10, startY - endY);
  const count = Math.floor(totalLen / stepY) + 1;

  // Normalized zone transition boundaries along u = -y / (-endY)
  const zoneBreaks = {
    z1StartU: 0.015,
    z2StartU: 0.26,
    z3StartU: 0.53,
    z4StartU: 0.78
  };
  const breakoutEntryY = -zoneBreaks.z4StartU * (-endY);

  // Seeded smooth harmonic S-curves so the canyon winds dramatically South -> North
  const p1 = rng() * Math.PI * 2;
  const p2 = rng() * Math.PI * 2;
  const p3 = rng() * Math.PI * 2;
  const amp1 = 680 + rng() * 320;
  const amp2 = 380 + rng() * 210;
  const amp3 = 170 + rng() * 120;
  const sign1 = rng() < 0.5 ? 1 : -1;

  // Compute breakout basin center X cleanly aligned with the mouth of Zone 3
  const baseZero = sign1 * (Math.sin(p1) * amp1 + Math.sin(p2) * amp2 + Math.cos(p3) * amp3);
  const evalRawCx = (uVal) => sign1 * (
    Math.sin(uVal * Math.PI * 5.2 + p1) * amp1 +
    Math.sin(uVal * Math.PI * 10.4 + p2) * amp2 +
    Math.cos(uVal * Math.PI * 16.5 + p3) * amp3
  );
  const breakoutMouthCx = evalRawCx(zoneBreaks.z4StartU) - baseZero;
  const breakoutCenterY = Math.round(lerp(breakoutEntryY - 1200, endY + 1400, 0.5));
  const breakoutRadius = 1360;

  const spine = [];
  for (let i = 0; i < count; i++) {
    const y = startY - i * stepY;
    const u = clamp(-y / Math.max(1, -endY), 0, 1);

    // Keep Carrier staging basin cleanly centered near x = 0 until y < -420,
    // and smoothly straighten into the Zone 4 Breakout Basin center north of z4StartU.
    const bendEnv = clamp((-y - 320) / 1400, 0, 1);
    const rawCx = (evalRawCx(u) - baseZero) * bendEnv;
    const breakoutBlend = smoothstep(zoneBreaks.z4StartU - 0.03, zoneBreaks.z4StartU + 0.05, u);
    const cx = lerp(rawCx, breakoutMouthCx, breakoutBlend);

    // Sector-shaped channel half-width:
    //  - Staging Basin (y > -640): wide 1020px open water around USS Nimitz
    //  - Zone 1 Oil Rig Approach (u 0.015..0.26): 840 -> 470px
    //  - Zone 2 Canyon Narrows (u 0.26..0.53): tight 360..460px canyon trench + split island!
    //  - Zone 3 Zagros Gorge S-Turn (u 0.53..0.78): dramatic 385..520px high-speed S-gorge + basalt pillar
    //  - Zone 4 Gulf of Oman Breakout Basin (u >= 0.78): flares out to 1360px 360-degree boss arena!
    let halfWidth = 440;
    let sectorIdx = 0;
    if (y > -640) {
      sectorIdx = 0;
      halfWidth = 1020;
    } else if (u < zoneBreaks.z2StartU) {
      sectorIdx = 1;
      const t = (u - zoneBreaks.z1StartU) / (zoneBreaks.z2StartU - zoneBreaks.z1StartU);
      halfWidth = lerp(850, 470, clamp(t, 0, 1)) + Math.sin(u * 42 + p2) * 46;
    } else if (u < zoneBreaks.z3StartU) {
      sectorIdx = 2;
      const t = (u - zoneBreaks.z2StartU) / (zoneBreaks.z3StartU - zoneBreaks.z2StartU);
      // Widen around mid-canyon split rock island (t ~ 0.46) so both sub-channels stay flyable
      const islandWiden = Math.exp(-Math.pow((t - 0.46) / 0.14, 2)) * 225;
      halfWidth = 375 + Math.sin(u * 48 + p1) * 44 + islandWiden;
    } else if (u < zoneBreaks.z4StartU) {
      sectorIdx = 3;
      const t = (u - zoneBreaks.z3StartU) / (zoneBreaks.z4StartU - zoneBreaks.z3StartU);
      // Widen around Zone 3 basalt spire island (t ~ 0.52)
      const spireWiden = Math.exp(-Math.pow((t - 0.52) / 0.13, 2)) * 215;
      halfWidth = 405 + Math.cos(u * 46 + p3) * 50 + spireWiden;
    } else {
      sectorIdx = 4;
      const t = (u - zoneBreaks.z4StartU) / Math.max(0.01, 1 - zoneBreaks.z4StartU);
      // Flare dramatically into a wide rounded Breakout Basin!
      const flareIn = smoothstep(0, 0.18, t);
      const northTaper = 1 - smoothstep(0.84, 1.0, t) * 0.25;
      halfWidth = lerp(520, breakoutRadius, flareIn) * northTaper;
    }

    // Subtle organic sandstone rock-face cragging along canyon walls
    const cragEnv = bendEnv * (1 - breakoutBlend * 0.45);
    const cragL = (Math.sin(i * 0.72 + p1) * 16 + Math.cos(i * 1.55 + p2) * 9) * cragEnv;
    const cragR = (Math.cos(i * 0.68 + p3) * 16 + Math.sin(i * 1.48 + p1) * 9) * cragEnv;

    // Two mid-canyon split rock islands with organic rocky cliff cragging:
    //  - Island 1 in Zone 2 Narrows (u in 0.35..0.425)
    //  - Island 2 in Zone 3 Zagros Gorge (u in 0.635..0.70)
    let islandHalfW = 0;
    let islandOffsetX = 0;
    if (u > 0.35 && u < 0.425) {
      const iu = (u - 0.35) / 0.075;
      const islCrag = Math.sin(i * 0.85 + p2) * 16 + Math.cos(i * 1.7 + p3) * 9;
      islandHalfW = Math.max(0, Math.sin(iu * Math.PI) * 144 + islCrag * Math.sin(iu * Math.PI));
      islandOffsetX = Math.sin(iu * Math.PI * 1.4) * 38 + Math.cos(i * 0.45 + p1) * 10;
    } else if (u > 0.635 && u < 0.70) {
      const iu = (u - 0.635) / 0.065;
      const islCrag = Math.cos(i * 0.92 + p1) * 15 + Math.sin(i * 1.85 + p2) * 8;
      islandHalfW = Math.max(0, Math.sin(iu * Math.PI) * 134 + islCrag * Math.sin(iu * Math.PI));
      islandOffsetX = -Math.sin(iu * Math.PI * 1.3) * 40 + Math.sin(i * 0.48 + p3) * 10;
    }

    spine.push({
      y,
      u,
      cx,
      halfWidth,
      leftX: cx - halfWidth - cragL,
      rightX: cx + halfWidth + cragR,
      sectorIdx,
      islandHalfW,
      islandX: cx + islandOffsetX
    });
  }

  // Place procedural offshore oil rigs across the approach & ringing the Zone 4 Breakout Basin!
  const oilRigs = [];
  const rimRadars = [];
  const rigUs = [0.06, 0.13, 0.21, 0.49, 0.74, 0.83, 0.89, 0.94];
  for (let r = 0; r < rigUs.length; r++) {
    const targetY = -rigUs[r] * (-endY);
    const idx = clamp(Math.round((startY - targetY) / stepY), 0, spine.length - 1);
    const nd = spine[idx];
    const side = (r % 2 === 0 ? 1 : -1);
    const offFrac = nd.sectorIdx === 4 ? 0.62 : 0.46;
    const maxOff = nd.sectorIdx === 4 ? 760 : 250;
    const offX = side * Math.min(nd.halfWidth * offFrac, maxOff);
    oilRigs.push({
      id: `hormuz_rig_${r + 1}`,
      x: nd.cx + offX,
      y: nd.y,
      r: 70,
      flareSide: side,
      sectorIdx: nd.sectorIdx
    });
  }

  const radarUs = [0.10, 0.19, 0.30, 0.43, 0.57, 0.66, 0.75, 0.85, 0.93];
  for (let r = 0; r < radarUs.length; r++) {
    const targetY = -radarUs[r] * (-endY);
    const idx = clamp(Math.round((startY - targetY) / stepY), 0, spine.length - 1);
    const nd = spine[idx];
    const side = (r % 2 === 0 ? -1 : 1);
    rimRadars.push({
      id: `hormuz_radar_${r + 1}`,
      x: nd.cx + side * (nd.halfWidth + 135),
      y: nd.y,
      side,
      sectorIdx: nd.sectorIdx
    });
  }

  return {
    seed,
    theme: 'hormuz',
    stepY,
    startY,
    endY,
    zoneBreaks,
    breakoutEntryY,
    breakoutCenterX: breakoutMouthCx,
    breakoutCenterY,
    breakoutRadius,
    angelsRimAllowancePx: 290,
    angelsSoftBufferPx: 140,
    hardDeckStrikeDmgRatio: 0.30, // ~3-4 solid wall strikes = wraps
    hardDeckScrapeCdSec: 0.82,
    spine,
    oilRigs,
    rimRadars
  };
}

export function sampleCorridorAt(corridor, x, y) {
  if (!corridor || !corridor.spine || corridor.spine.length < 2) {
    return {
      cx: 0, halfWidth: 1200, leftX: -1200, rightX: 1200,
      signedOffset: x, absOffset: Math.abs(x),
      wallClearance: 1200 - Math.abs(x), pushDirX: x >= 0 ? -1 : 1,
      rimOverhang: 0, inIsland: false, sectorIdx: 0, progress: 0,
      inBreakoutBasin: false, spineSlopeX: 0
    };
  }
  const { spine, startY, stepY } = corridor;
  const fIdx = clamp((startY - y) / stepY, 0, spine.length - 1);
  const i0 = Math.min(spine.length - 2, Math.floor(fIdx));
  const frac = fIdx - i0;
  const a = spine[i0];
  const b = spine[i0 + 1];

  const cx = lerp(a.cx, b.cx, frac);
  const leftX = lerp(a.leftX, b.leftX, frac);
  const rightX = lerp(a.rightX, b.rightX, frac);
  const halfWidth = (rightX - leftX) * 0.5;
  const midX = (leftX + rightX) * 0.5;
  const islandHalfW = lerp(a.islandHalfW, b.islandHalfW, frac);
  const islandX = lerp(a.islandX, b.islandX, frac);
  const progress = lerp(a.u, b.u, frac);
  const sectorIdx = frac < 0.5 ? a.sectorIdx : b.sectorIdx;
  const spineSlopeX = (b.cx - a.cx) / Math.max(1, stepY); // dCx / d(-Y) heading north

  const signedOffset = x - midX;
  const absOffset = Math.abs(signedOffset);
  const distLeft = x - leftX;
  const distRight = rightX - x;
  let wallClearance = Math.min(distLeft, distRight);
  let pushDirX = distLeft <= distRight ? 1 : -1;
  let inIsland = false;

  if (islandHalfW > 12) {
    const islDx = x - islandX;
    const islClear = Math.abs(islDx) - islandHalfW;
    if (islClear < wallClearance) {
      wallClearance = islClear;
      pushDirX = islDx >= 0 ? 1 : -1;
      inIsland = islClear <= 0;
    }
  }

  const inBreakoutBasin = corridor.breakoutEntryY !== undefined
    ? y <= corridor.breakoutEntryY
    : sectorIdx >= 4;

  return {
    cx,
    halfWidth,
    leftX,
    rightX,
    signedOffset,
    absOffset,
    wallClearance,
    pushDirX,
    rimOverhang: Math.max(0, -Math.min(distLeft, distRight)),
    inIsland,
    islandHalfW,
    islandX,
    sectorIdx,
    progress,
    inBreakoutBasin,
    spineSlopeX
  };
}

/**
 * Linear South-to-North Threat Info for Level 2 (Strait of Hormuz).
 * Maps corridor sector progress (0..4) directly onto the 4-zone difficulty,
 * loot, speed multiplier, and smoothly blended water gradient palette!
 */
export function getCorridorThreatInfo(corridor, x, y) {
  const s = sampleCorridorAt(corridor, x, y);
  const idx = clamp(s.sectorIdx || 0, 0, HORMUZ_ZONE_SPECS.length - 1);
  const spec = HORMUZ_ZONE_SPECS[idx];
  const vis = sampleCorridorVisualPalette(corridor, y, false);
  return {
    lvl: spec.lvl,
    name: spec.name,
    short: spec.short,
    color: spec.color,
    lootMult: spec.lootMult,
    spawnMult: spec.spawnMult,
    hpMult: spec.hpMult,
    speedMult: spec.speedMult,
    seaTop: vis.seaTop,
    seaBot: vis.seaBot,
    landTheme: spec.landTheme,
    deepFactor: spec.lvl === 4 ? clamp((s.progress - 0.78) / 0.22, 0, 1) : 0,
    progress: s.progress,
    inBreakoutBasin: s.inBreakoutBasin
  };
}

/**
 * Smoothly interpolated water & sandstone cliff palette across Zones 1..4.
 * Prevents hard visual seams when flying across zone borders.
 */
export function sampleCorridorVisualPalette(corridor, y, isNight = false) {
  const stops = isNight ? ZONE_VISUAL_STOPS_NIGHT : ZONE_VISUAL_STOPS_DAY;
  if (!corridor) {
    const st = stops[0];
    return {
      zoneFloat: 1,
      primaryZone: 1,
      seaTop: st.seaTop,
      seaBot: st.seaBot,
      reef: lerpRgba(st.reef, st.reef, 0),
      foam: lerpRgba(st.foam, st.foam, 0),
      cliffLower: st.cliffLower,
      cliffStroke: st.cliffStroke,
      cliffMid: st.cliffMid,
      cliffMidHl: lerpRgba(st.cliffMidHl, st.cliffMidHl, 0),
      cliffRimHl: lerpRgba(st.cliffRimHl, st.cliffRimHl, 0),
      mesaTint: lerpRgba(st.mesaTint, st.mesaTint, 0),
      shadow: lerpRgba(st.shadow, st.shadow, 0),
      windStreak: lerpRgba(st.windStreak, st.windStreak, 0)
    };
  }
  const u = clamp(-y / Math.max(1, -corridor.endY), 0, 1);
  const zb = corridor.zoneBreaks || { z2StartU: 0.26, z3StartU: 0.53, z4StartU: 0.78 };
  const blendHalf = 0.045;
  // Continuous zone coordinate in [0..3] corresponding to Zones 1..4
  const z12 = smoothstep(zb.z2StartU - blendHalf, zb.z2StartU + blendHalf, u);
  const z23 = smoothstep(zb.z3StartU - blendHalf, zb.z3StartU + blendHalf, u);
  const z34 = smoothstep(zb.z4StartU - blendHalf, zb.z4StartU + blendHalf, u);
  const zCoord = clamp(z12 + z23 + z34, 0, 3);
  const i0 = Math.min(2, Math.floor(zCoord));
  const i1 = i0 + 1;
  const frac = zCoord - i0;
  const A = stops[i0];
  const B = stops[i1];

  return {
    zoneFloat: zCoord + 1,
    primaryZone: Math.round(zCoord) + 1,
    seaTop: lerpHex(A.seaTop, B.seaTop, frac),
    seaBot: lerpHex(A.seaBot, B.seaBot, frac),
    reef: lerpRgba(A.reef, B.reef, frac),
    foam: lerpRgba(A.foam, B.foam, frac),
    cliffLower: lerpHex(A.cliffLower, B.cliffLower, frac),
    cliffStroke: lerpHex(A.cliffStroke, B.cliffStroke, frac),
    cliffMid: lerpHex(A.cliffMid, B.cliffMid, frac),
    cliffMidHl: lerpRgba(A.cliffMidHl, B.cliffMidHl, frac),
    cliffRimHl: lerpRgba(A.cliffRimHl, B.cliffRimHl, frac),
    mesaTint: lerpRgba(A.mesaTint, B.mesaTint, frac),
    shadow: lerpRgba(A.shadow, B.shadow, frac),
    windStreak: lerpRgba(A.windStreak, B.windStreak, frac)
  };
}

/**
 * High-Speed South-to-North Forward Canyon Flight Step (Zones 0..3):
 * - Always flies northward (dy < 0) so the player never backtracks, like a
 *   high-speed jet-powered 1943 / After Burner trench run!
 * - Forward speed ramps up across Zones 1 -> 2 -> 3 via zoneSpeedMult.
 * - steerX (-1..1) carves sharply left/right across the canyon and banks/tilts
 *   the jet nose smoothly into the turn (~±32 deg from North).
 * - steerY (-1..1, negative = Up/Surge, positive = Down/Airbrake) modulates
 *   forward speed between 0.58x (airbrake) and 1.38x (military surge), or full
 *   afterburner speed when abActive is engaged.
 * - Gentle spine-curve tracking assists lateral follow around winding S-bends.
 */
export function stepCorridorForwardFlight({
  corridor,
  x,
  y,
  heading = -Math.PI * 0.5,
  bank = 0,
  steerX = 0,
  steerY = 0,
  abActive = false,
  inverted = false,
  zoneSpeedMult = 1.0,
  baseSpeed = 320,
  abMult = 1.85,
  abFuelMult = 1.0,
  turnMult = 1.0,
  dt = 0.016
}) {
  const safeDt = Math.max(0, Math.min(0.1, Number.isFinite(dt) ? dt : 0.016));
  const inv = inverted ? -1 : 1;
  const sx = clamp((Number.isFinite(steerX) ? steerX : 0) * inv, -1, 1);
  const sy = clamp((Number.isFinite(steerY) ? steerY : 0) * inv, -1, 1);
  const zMult = Math.max(0.85, Number.isFinite(zoneSpeedMult) ? zoneSpeedMult : 1.0);

  // Forward airspeed throttle: always moving steadily North (-Y)!
  let fwdThrottle = 1.0;
  let moveMult = 0.72 * abFuelMult;
  if (abActive) {
    fwdThrottle = Math.max(1.45, abMult * 0.92);
    moveMult = 2.05 * abFuelMult;
  } else if (sy < -0.06) {
    fwdThrottle = 1.0 + (-sy) * 0.36; // up to 1.36x surge forward
    moveMult = (0.72 + (-sy) * 0.30) * abFuelMult;
  } else if (sy > 0.06) {
    fwdThrottle = 1.0 - sy * 0.42; // airbrake down to 0.58x (still flying north!)
    moveMult = (0.72 - sy * 0.24) * abFuelMult;
  }

  // Canyon forward cruise is tuned slightly faster than open-ocean cruise for adrenaline!
  const forwardSpeed = Math.max(110, baseSpeed * 1.12 * zMult * fwdThrottle);
  const dy = -forwardSpeed * safeDt;

  // Responsive high-G lateral canyon carving + subtle curve-following assist along winding S-bends
  const sample = corridor ? sampleCorridorAt(corridor, x, y) : null;
  const lateralMaxSpeed = baseSpeed * (1.08 + (zMult - 1) * 0.55) * Math.max(0.85, Math.min(1.35, turnMult));
  const curveAssistVx = sample ? clamp(sample.spineSlopeX * forwardSpeed * 0.38, -240, 240) : 0;
  const dx = (sx * lateralMaxSpeed + curveAssistVx) * safeDt;

  // Tilt jet nose smoothly around North (-PI/2) based on lateral carving so guns & silhouette feel jet-carved
  const targetHeading = -Math.PI * 0.5 + sx * 0.54;
  const diff = normalizeAngle(targetHeading - heading);
  const nextHeading = heading + diff * Math.min(1, safeDt * 12.5);

  // Crisp wing roll banking into canyon turns
  const targetBank = clamp(sx * 1.05, -1, 1);
  const bankRate = Math.abs(targetBank) > Math.abs(bank) ? 15.0 : 5.5;
  const nextBank = bank + (targetBank - bank) * Math.min(1, safeDt * bankRate);

  return {
    dx,
    dy,
    heading: nextHeading,
    bank: nextBank,
    forwardSpeed,
    moveMult
  };
}

export function isCorridorWaterAt(corridor, x, y) {
  if (!corridor) return true;
  if (y > corridor.startY - 120 || y < corridor.endY + 120) return false;
  const s = sampleCorridorAt(corridor, x, y);
  return s.wallClearance > 0;
}

/**
 * Hard Deck (500 FT) Canyon Wall Collision & Multi-Strike Deflection:
 * - Grazing within 55px triggers proximity warning.
 * - Hitting a canyon cliff face or island rock bounces the jet cleanly back
 *   into the open water trench, bends heading smoothly along the wall tangent,
 *   and applies heavy wall-strike damage (~30% maxHp, 0.82s scrape cooldown).
 * - When breakoutLocked is true (player is inside Zone 4 360-deg Breakout Basin),
 *   softly prevents slipping back south into the one-way trench!
 */
export function resolveHardDeckCanyonWall(corridor, player, dt = 0.016, { breakoutLocked = false } = {}) {
  const out = {
    nearWall: false,
    wallHit: false,
    damage: 0,
    impactX: player ? player.x : 0,
    impactY: player ? player.y : 0,
    sample: null
  };
  if (!corridor || !player || player.plane !== 0) return out;

  if ((player.canyonScrapeCd || 0) > 0) {
    player.canyonScrapeCd = Math.max(0, player.canyonScrapeCd - dt);
  }

  const s = sampleCorridorAt(corridor, player.x, player.y);
  out.sample = s;
  const jetR = Math.max(18, player.r || 20);

  if (s.wallClearance < jetR + 55) {
    out.nearWall = true;
  }

  // Clamp southern/northern canyon terminal walls (or southern lip of Breakout Basin once unlocked)
  const southClampY = breakoutLocked && corridor.breakoutEntryY !== undefined
    ? (corridor.breakoutEntryY - 160)
    : (corridor.startY - 260);
  if (player.y > southClampY) {
    player.y = southClampY;
    if (Math.sin(player.heading) > 0) player.heading = -Math.PI * 0.5;
  } else if (player.y < corridor.endY + 260) {
    player.y = corridor.endY + 260;
    if (Math.sin(player.heading) < 0) player.heading = Math.PI * 0.5;
  }

  if (s.wallClearance < jetR) {
    const pen = jetR - s.wallClearance;
    out.impactX = player.x - s.pushDirX * (jetR * 0.6);
    out.impactY = player.y;

    // Push jet cleanly back into navigable channel + brief safety cushion
    player.x += s.pushDirX * (pen + 10);

    // Smoothly deflect heading inward along the canyon wall tangent so pilot never gets pinned
    const vx = Math.cos(player.heading || 0);
    const vy = Math.sin(player.heading || 0);
    const outwardDot = vx * (-s.pushDirX);
    if (outwardDot > -0.15) {
      const reflectedVx = s.pushDirX * Math.max(0.38, Math.abs(vx) * 0.65);
      const keepVy = Math.abs(vy) < 0.25 ? -0.75 : vy;
      player.heading = Math.atan2(keepVy, reflectedVx);
    }

    if ((player.canyonScrapeCd || 0) <= 0) {
      player.canyonScrapeCd = corridor.hardDeckScrapeCdSec || 0.82;
      out.wallHit = true;
      out.damage = Math.max(18, Math.round((player.maxHp || 100) * (corridor.hardDeckStrikeDmgRatio || 0.30)));
    }
  }

  return out;
}

/**
 * Angels 20 (20,000 FT) High-Altitude Rim Skimming & Gentle Forced Pushback:
 * - Allows flying up to +290px OVER the canyon lips to cut corners cleanly.
 * - Beyond halfWidth + 290px (or past north/south corridor caps), gently banks
 *   the Tomcat back toward the canyon centerline just like Level 1's soft zone edge!
 * - When breakoutLocked is true, keeps the jet cleanly inside the wide northern Breakout Basin.
 */
export function stepAngels20CorridorPushback(corridor, player, dt = 0.016, { breakoutLocked = false } = {}) {
  const out = { active: false, overRim: false, sample: null };
  if (!corridor || !player || player.plane !== 1) return out;

  const s = sampleCorridorAt(corridor, player.x, player.y);
  out.sample = s;
  out.overRim = s.rimOverhang > 0;

  const maxHighHalfW = s.halfWidth + (corridor.angelsRimAllowancePx || 290);
  const lateralExcess = s.absOffset - maxHighHalfW;
  const southCap = breakoutLocked && corridor.breakoutEntryY !== undefined
    ? (corridor.breakoutEntryY - 120)
    : (corridor.startY - 120);
  const southExcess = player.y - southCap;
  const northExcess = (corridor.endY + 120) - player.y;

  if (lateralExcess > 0 || southExcess > 0 || northExcess > 0) {
    out.active = true;
    const targetX = s.cx;
    const targetY = clamp(player.y, corridor.endY + 600, southCap - 420);
    const backAng = Math.atan2(targetY - player.y, targetX - player.x);
    const diff = normalizeAngle(backAng - (player.heading || 0));
    const bankRate = 3.2 * dt;
    player.heading = (player.heading || 0) + clamp(diff, -bankRate, bankRate);

    // Gentle inward restoring drift so sustained afterburner cannot escape off-map
    if (lateralExcess > 24) {
      player.x += (s.signedOffset >= 0 ? -1 : 1) * Math.min(260, lateralExcess * 1.45) * dt;
    }
    if (southExcess > 24) player.y -= Math.min(260, southExcess * 1.45) * dt;
    if (northExcess > 24) player.y += Math.min(260, northExcess * 1.45) * dt;
  }

  return out;
}
