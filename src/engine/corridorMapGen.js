// ============================================================
// SEEDED PROCEDURAL LINEAR CORRIDOR / CANYON MAP GENERATOR
// ============================================================
// Generates a deterministic South-to-North winding maritime canyon / strait
// corridor from a staging basin (y = 0, USS Nimitz CVN-68) through 3
// escalating trench zones with braided multi-path snaking island splits
// into a wide Zone 4 Breakout Basin (full 360-degree dogfight arena).
// Supports dual-altitude gameplay + high-speed forward canyon flight:
//  - Zones 1-3: High-speed forward-scrolling canyon run (no backtracking)
//    with progressive speed multipliers (1.00x -> 1.16x -> 1.34x),
//    snaking 2- and 3-lane braided island channels, and smooth per-zone
//    water + sandstone/ochre/terracotta/basalt color shifts.
//  - Hard Deck (500 FT): Steep canyon walls & braided rock islands require
//    tight low-altitude carving; wall strikes deal heavy hull damage (~3-4
//    strikes = wraps) with smooth elastic deflection back into water.
//    In God Mode, damage is bypassed with a softer gradual pushback once
//    you drift slightly past the rock edge.
//  - Angels 20 (20,000 FT): Fly cleanly OVER canyon lips & islands (+290px
//    overhang) to cut corners, with gentle forced bank-back beyond sky rim.
//  - Zone 4 (Gulf of Oman Breakout Basin): Canyon opens into a massive
//    northern arena that unlocks full 360-degree dogfight flight.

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

// Braided snaking island descriptors across Zones 1, 2, and 3.
// Overlapping islands in Z2 (u 0.36..0.44) and Z3 (u 0.62..0.675) open up
// thrilling 3-lane parallel snaking water chutes that wind & unwind together!
function buildBraidBlueprints(rng) {
  const sA = rng() < 0.5 ? 1 : -1;
  const sB = -sA;
  return [
    {
      // Zone 1 Approach Fork: long sandstone shoal ridge splitting the oil-rig lane
      id: 'z1_shoal_fork',
      uStart: 0.105,
      uEnd: 0.215,
      maxHalfW: 118 + rng() * 24,
      baseBias: sA * 0.22,
      snakeAmp: 120 + rng() * 35,
      snakeFreq: 1.85,
      phase: rng() * Math.PI * 2,
      cragAmp: 14
    },
    {
      // Zone 2 Braid West: long snaking rock ridge weaving across left-center
      id: 'z2_braid_west',
      uStart: 0.295,
      uEnd: 0.445,
      maxHalfW: 122 + rng() * 22,
      baseBias: -0.44,
      snakeAmp: 92 + rng() * 26,
      snakeFreq: 2.3,
      phase: rng() * Math.PI * 2,
      cragAmp: 16
    },
    {
      // Zone 2 Braid East: overlaps z2_braid_west (u 0.355..0.445) -> 3-lane braided gorge!
      id: 'z2_braid_east',
      uStart: 0.355,
      uEnd: 0.495,
      maxHalfW: 118 + rng() * 22,
      baseBias: 0.44,
      snakeAmp: 88 + rng() * 26,
      snakeFreq: 2.1,
      phase: rng() * Math.PI * 2,
      cragAmp: 15
    },
    {
      // Zone 3 Zagros Fin A: high-speed terracotta ridge weaving diagonally across the S-turn
      id: 'z3_zagros_a',
      uStart: 0.56,
      uEnd: 0.675,
      maxHalfW: 115 + rng() * 24,
      baseBias: sB * 0.42,
      snakeAmp: 105 + rng() * 28,
      snakeFreq: 2.5,
      phase: rng() * Math.PI * 2,
      cragAmp: 16
    },
    {
      // Zone 3 Zagros Fin B: overlaps z3_zagros_a (u 0.615..0.675) -> high-Mach 3-lane gauntlet!
      id: 'z3_zagros_b',
      uStart: 0.615,
      uEnd: 0.735,
      maxHalfW: 114 + rng() * 22,
      baseBias: -sB * 0.42,
      snakeAmp: 98 + rng() * 28,
      snakeFreq: 2.25,
      phase: rng() * Math.PI * 2,
      cragAmp: 15
    }
  ];
}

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

  const braidBlueprints = buildBraidBlueprints(rng);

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

    // Evaluate all active braided islands at this spine step so the canyon widens
    // organically around single and twin-island forks, keeping every chute flyable!
    const rawIslands = [];
    let totalIslandRockW = 0;
    for (let b = 0; b < braidBlueprints.length; b++) {
      const bp = braidBlueprints[b];
      if (u > bp.uStart && u < bp.uEnd) {
        const iu = (u - bp.uStart) / Math.max(1e-5, bp.uEnd - bp.uStart);
        // Smooth organic taper at southern prow & northern tail + slight mid-island waist pinching
        const env = Math.pow(Math.sin(iu * Math.PI), 0.78);
        const waist = 0.86 + 0.14 * Math.cos(iu * Math.PI * 3.0 + bp.phase);
        const crag = (Math.sin(i * 0.78 + bp.phase) * bp.cragAmp + Math.cos(i * 1.62 + b * 2.1) * (bp.cragAmp * 0.55)) * env;
        const halfW = Math.max(0, bp.maxHalfW * env * waist + crag);
        if (halfW > 10) {
          rawIslands.push({ bp, iu, env, halfW });
          totalIslandRockW += halfW;
        }
      }
    }

    // Sector-shaped channel half-width (automatically swells smoothly around braided islands!)
    let halfWidth = 440;
    let sectorIdx = 0;
    if (y > -640) {
      sectorIdx = 0;
      halfWidth = 1040;
    } else if (u < zoneBreaks.z2StartU) {
      sectorIdx = 1;
      const t = (u - zoneBreaks.z1StartU) / (zoneBreaks.z2StartU - zoneBreaks.z1StartU);
      const braidBoost = totalIslandRockW * 1.15;
      halfWidth = lerp(860, 480, clamp(t, 0, 1)) + Math.sin(u * 42 + p2) * 46 + braidBoost;
    } else if (u < zoneBreaks.z3StartU) {
      sectorIdx = 2;
      const braidBoost = totalIslandRockW * 1.48;
      halfWidth = 375 + Math.sin(u * 48 + p1) * 44 + braidBoost;
    } else if (u < zoneBreaks.z4StartU) {
      sectorIdx = 3;
      const braidBoost = totalIslandRockW * 1.45;
      halfWidth = 400 + Math.cos(u * 46 + p3) * 50 + braidBoost;
    } else {
      sectorIdx = 4;
      const t = (u - zoneBreaks.z4StartU) / Math.max(0.01, 1 - zoneBreaks.z4StartU);
      const flareIn = smoothstep(0, 0.18, t);
      const northTaper = 1 - smoothstep(0.84, 1.0, t) * 0.25;
      halfWidth = lerp(520, breakoutRadius, flareIn) * northTaper;
    }

    // Subtle organic sandstone rock-face cragging along outer canyon walls
    const cragEnv = bendEnv * (1 - breakoutBlend * 0.45);
    const cragL = (Math.sin(i * 0.72 + p1) * 16 + Math.cos(i * 1.55 + p2) * 9) * cragEnv;
    const cragR = (Math.cos(i * 0.68 + p3) * 16 + Math.sin(i * 1.48 + p1) * 9) * cragEnv;
    const leftX = cx - halfWidth - cragL;
    const rightX = cx + halfWidth + cragR;

    // Position braided islands cleanly inside [leftX, rightX] with guaranteed navigable chutes!
    const islands = [];
    const minChute = 155;
    for (let k = 0; k < rawIslands.length; k++) {
      const { bp, iu, env, halfW } = rawIslands[k];
      const snakeOff = Math.sin(iu * Math.PI * bp.snakeFreq + bp.phase) * bp.snakeAmp * env;
      const rawX = cx + bp.baseBias * (halfWidth * 0.62) + snakeOff;
      const minX = leftX + minChute + halfW;
      const maxX = rightX - minChute - halfW;
      if (maxX >= minX) {
        islands.push({
          id: bp.id,
          x: clamp(rawX, minX, maxX),
          halfW
        });
      }
    }

    // If 2 islands overlap at this spine row (3-lane braid!), enforce minimum central chute gap!
    if (islands.length === 2) {
      islands.sort((a, b) => a.x - b.x);
      const minCenterGap = 150;
      const needDist = islands[0].halfW + islands[1].halfW + minCenterGap;
      const curDist = islands[1].x - islands[0].x;
      if (curDist < needDist) {
        const push = (needDist - curDist) * 0.5;
        islands[0].x = Math.max(leftX + minChute + islands[0].halfW, islands[0].x - push);
        islands[1].x = Math.min(rightX - minChute - islands[1].halfW, islands[1].x + push);
      }
    }

    // Backward-compatible primary island fields (widest active island at this row)
    let primaryIsl = null;
    for (let k = 0; k < islands.length; k++) {
      if (!primaryIsl || islands[k].halfW > primaryIsl.halfW) primaryIsl = islands[k];
    }

    spine.push({
      y,
      u,
      cx,
      halfWidth,
      leftX,
      rightX,
      sectorIdx,
      islands,
      islandHalfW: primaryIsl ? primaryIsl.halfW : 0,
      islandX: primaryIsl ? primaryIsl.x : cx
    });
  }

  // Place procedural offshore oil rigs in open water pockets (guaranteed clear of all islands!)
  const oilRigs = [];
  const rimRadars = [];
  const rigUs = [0.055, 0.135, 0.225, 0.34, 0.505, 0.745, 0.825, 0.885, 0.94];
  for (let r = 0; r < rigUs.length; r++) {
    const targetY = -rigUs[r] * (-endY);
    const idx = clamp(Math.round((startY - targetY) / stepY), 0, spine.length - 1);
    const nd = spine[idx];
    const side = (r % 2 === 0 ? 1 : -1);
    const offFrac = nd.sectorIdx === 4 ? 0.58 : 0.44;
    const maxOff = nd.sectorIdx === 4 ? 760 : 260;
    let rigX = nd.cx + side * Math.min(nd.halfWidth * offFrac, maxOff);

    // Ensure rig sits cleanly in open water clear of any nearby island rock
    for (let k = 0; k < nd.islands.length; k++) {
      const isl = nd.islands[k];
      if (Math.abs(rigX - isl.x) < isl.halfW + 105) {
        const altSide = rigX >= isl.x ? 1 : -1;
        rigX = clamp(isl.x + altSide * (isl.halfW + 112), nd.leftX + 110, nd.rightX - 110);
      }
    }

    oilRigs.push({
      id: `hormuz_rig_${r + 1}`,
      x: rigX,
      y: nd.y,
      r: 74,
      flareSide: side,
      sectorIdx: nd.sectorIdx,
      hp: 260,
      maxHp: 260,
      alive: true,
      plane: 0,
      hitFlash: 0
    });
  }

  const radarUs = [0.09, 0.18, 0.28, 0.39, 0.48, 0.58, 0.68, 0.76, 0.85, 0.93];
  for (let r = 0; r < radarUs.length; r++) {
    const targetY = -radarUs[r] * (-endY);
    const idx = clamp(Math.round((startY - targetY) / stepY), 0, spine.length - 1);
    const nd = spine[idx];
    const side = (r % 2 === 0 ? -1 : 1);
    rimRadars.push({
      id: `hormuz_radar_${r + 1}`,
      x: nd.cx + side * (nd.halfWidth + 138),
      y: nd.y,
      side,
      sectorIdx: nd.sectorIdx,
      hp: 180,
      maxHp: 180,
      alive: true,
      plane: 1,
      r: 44,
      hitFlash: 0,
      lockTimer: 0
    });
  }

  const zoneBossGates = {
    1: { triggerY: Math.round(-0.195 * (-endY)), holdY: Math.round(-0.245 * (-endY)) },
    2: { triggerY: Math.round(-0.468 * (-endY)), holdY: Math.round(-0.515 * (-endY)) },
    3: { triggerY: Math.round(-0.716 * (-endY)), holdY: Math.round(-0.765 * (-endY)) },
    4: { triggerY: Math.round(breakoutEntryY - 820), holdY: null }
  };

  // Derived deterministic sub-RNG for architectural canyon set-pieces so existing
  // spine, braided islands, oilRigs, and rimRadars remain 100% identical per seed.
  const setPieceRng = mulberry32(((seed >>> 0) ^ 0x9E3779B9) >>> 0);

  // ------------------------------------------------------------
  // A. OVERHEAD OIL-PIPELINE SPANS (Zones 1-3 narrow canyon reaches)
  // ------------------------------------------------------------
  const pipelineSpans = [];
  const pipeUs = [0.078, 0.168, 0.286, 0.372, 0.486, 0.588, 0.694];
  for (let p = 0; p < pipeUs.length; p++) {
    const jitter = (setPieceRng() - 0.5) * 0.012;
    const targetY = -clamp(pipeUs[p] + jitter, 0.05, 0.74) * (-endY);
    const idx = clamp(Math.round((startY - targetY) / stepY), 0, spine.length - 1);
    const nd = spine[idx];
    const spanWidth = nd.rightX - nd.leftX;
    const anchorPad = 108;
    const beaconSpacing = clamp(Math.round(spanWidth / 6), 125, 195);
    pipelineSpans.push({
      id: `hormuz_pipeline_${p + 1}`,
      y: nd.y,
      u: nd.u,
      cx: nd.cx,
      leftX: nd.leftX,
      rightX: nd.rightX,
      anchorLeftX: nd.leftX - anchorPad,
      anchorRightX: nd.rightX + anchorPad,
      spanWidth,
      sectorIdx: nd.sectorIdx,
      pipeCount: nd.sectorIdx >= 2 ? 3 : 2,
      trussDepthPx: nd.sectorIdx >= 3 ? 44 : 38,
      beaconSpacing,
      hasPumpHouse: p % 2 === 0,
      pumpSide: p % 4 === 0 ? -1 : 1,
      phase: setPieceRng() * Math.PI * 2,
      obstructsWater: false
    });
  }

  // ------------------------------------------------------------
  // B. DUAL-CHANNEL RIVER ISLAND SPLITS & MESA AA/TURRET VANTAGES
  // ------------------------------------------------------------
  const islandMetaMap = new Map();
  for (let i = 0; i < spine.length; i++) {
    const nd = spine[i];
    const rowIsls = nd.islands || [];
    for (let k = 0; k < rowIsls.length; k++) {
      const isl = rowIsls[k];
      if (!islandMetaMap.has(isl.id)) {
        islandMetaMap.set(isl.id, {
          id: isl.id,
          sectorIdx: nd.sectorIdx,
          startY: nd.y,
          endY: nd.y,
          prowX: isl.x,
          sternX: isl.x,
          peakY: nd.y,
          peakX: isl.x,
          peakHalfW: isl.halfW,
          maxLaneCount: rowIsls.length + 1,
          rows: []
        });
      }
      const meta = islandMetaMap.get(isl.id);
      meta.endY = nd.y;
      meta.sternX = isl.x;
      if (rowIsls.length + 1 > meta.maxLaneCount) meta.maxLaneCount = rowIsls.length + 1;
      if (isl.halfW > meta.peakHalfW) {
        meta.peakHalfW = isl.halfW;
        meta.peakY = nd.y;
        meta.peakX = isl.x;
      }
      meta.rows.push({ x: isl.x, y: nd.y, halfW: isl.halfW });
    }
  }

  const islandSplits = [];
  const islandFortifications = [];
  let fortSeq = 0;
  for (const meta of islandMetaMap.values()) {
    const rowCount = meta.rows.length;
    const fortFracs = rowCount >= 28 ? [0.30, 0.55, 0.78] : [0.38, 0.68];
    const fortIds = [];
    for (let f = 0; f < fortFracs.length; f++) {
      const rIdx = clamp(Math.floor(rowCount * fortFracs[f]), 1, Math.max(1, rowCount - 2));
      const row = meta.rows[rIdx];
      if (!row || row.halfW < 42) continue;
      fortSeq++;
      const fortId = `hormuz_island_aa_${fortSeq}`;
      fortIds.push(fortId);
      islandFortifications.push({
        id: fortId,
        islandId: meta.id,
        kind: f % 2 === 0 ? 'aa_turret' : 'radar_vantage',
        x: row.x,
        y: row.y,
        mesaHalfW: row.halfW,
        sectorIdx: meta.sectorIdx,
        hp: 160,
        maxHp: 160,
        alive: true,
        plane: 1,
        r: 34,
        hitFlash: 0,
        turretAngle: (setPieceRng() - 0.5) * Math.PI * 2,
        phase: setPieceRng() * Math.PI * 2
      });
    }
    islandSplits.push({
      id: meta.id,
      sectorIdx: meta.sectorIdx,
      startY: meta.startY,
      endY: meta.endY,
      prowX: meta.prowX,
      sternX: meta.sternX,
      peakY: meta.peakY,
      peakX: meta.peakX,
      peakHalfW: meta.peakHalfW,
      laneCount: meta.maxLaneCount,
      breakerRadius: clamp(Math.round(meta.peakHalfW * 0.42), 28, 58),
      fortificationIds: fortIds
    });
  }

  // ------------------------------------------------------------
  // C. TERRACED ZAGROS CLIFF OVERHANGS (Layered High-Rim Buttresses)
  // ------------------------------------------------------------
  const cliffOverhangs = [];
  const overhangUs = [
    0.06, 0.125, 0.195,
    0.275, 0.335, 0.405, 0.465,
    0.545, 0.598, 0.648, 0.702, 0.748,
    0.835, 0.915
  ];
  for (let o = 0; o < overhangUs.length; o++) {
    const jitter = (setPieceRng() - 0.5) * 0.01;
    const targetY = -clamp(overhangUs[o] + jitter, 0.04, 0.95) * (-endY);
    const idx = clamp(Math.round((startY - targetY) / stepY), 0, spine.length - 1);
    const nd = spine[idx];
    const side = o % 2 === 0 ? -1 : 1;
    const anchorX = side < 0 ? nd.leftX : nd.rightX;
    const isZagros = nd.sectorIdx >= 3;
    cliffOverhangs.push({
      id: `hormuz_overhang_${o + 1}`,
      side,
      y: nd.y,
      u: nd.u,
      anchorX,
      protrudePx: Math.round((isZagros ? 74 : 52) + setPieceRng() * (isZagros ? 34 : 24)),
      lengthY: Math.round((isZagros ? 360 : 270) + setPieceRng() * 110),
      tiers: isZagros ? 3 : 2,
      sectorIdx: nd.sectorIdx,
      seedPhase: setPieceRng() * Math.PI * 2,
      obstructsWater: false
    });
  }

  // ------------------------------------------------------------
  // D. SEARCHLIGHT & RADAR GANTRIES (Yellow/Cyan Sweeping Cones)
  // ------------------------------------------------------------
  const searchlightGantries = [];
  const gantryUs = [
    0.095, 0.185,
    0.295, 0.365, 0.445, 0.505,
    0.555, 0.605, 0.655, 0.705, 0.745, 0.772,
    0.815, 0.865, 0.915, 0.955
  ];
  for (let g = 0; g < gantryUs.length; g++) {
    const targetY = -gantryUs[g] * (-endY);
    const idx = clamp(Math.round((startY - targetY) / stepY), 0, spine.length - 1);
    const nd = spine[idx];
    const side = g % 2 === 0 ? -1 : 1;
    const rimPad = 36;
    const gx = side < 0 ? (nd.leftX - rimPad) : (nd.rightX + rimPad);
    const isHighThreat = nd.sectorIdx >= 3;
    const beamColor = (g % 3 === 0) ? 'cyan' : 'amber';
    searchlightGantries.push({
      id: `hormuz_gantry_${g + 1}`,
      x: gx,
      y: nd.y,
      side,
      sectorIdx: nd.sectorIdx,
      beamColor,
      baseAngle: side < 0 ? 0.12 : Math.PI - 0.12,
      sweepArc: isHighThreat ? 0.72 : 0.56,
      sweepSpeed: (isHighThreat ? 0.95 : 0.68) + setPieceRng() * 0.32,
      sweepPhase: setPieceRng() * Math.PI * 2,
      beamLength: Math.round((isHighThreat ? 490 : 390) + setPieceRng() * 90),
      beamWidthRad: isHighThreat ? 0.24 : 0.20,
      hasRadarDish: g % 2 === 1
    });
  }

  // ------------------------------------------------------------
  // E. BREAKOUT BASIN APPROACH & PERIMETER OFFSHORE FLARE TOWERS
  // ------------------------------------------------------------
  const flareTowers = [];
  const approachUs = [0.752, 0.774, 0.794, 0.812];
  for (let f = 0; f < approachUs.length; f++) {
    const targetY = -approachUs[f] * (-endY);
    const idx = clamp(Math.round((startY - targetY) / stepY), 0, spine.length - 1);
    const nd = spine[idx];
    const inset = nd.sectorIdx >= 4 ? 195 : 108;
    for (const side of [-1, 1]) {
      const fx = side < 0 ? (nd.leftX + inset) : (nd.rightX - inset);
      flareTowers.push({
        id: `hormuz_flare_gate_${f + 1}_${side < 0 ? 'w' : 'e'}`,
        x: fx,
        y: nd.y,
        side,
        sectorIdx: nd.sectorIdx,
        towerHeight: 54 + (f % 2) * 10,
        flameColor: f % 2 === 0 ? 'amber' : 'orange',
        isApproachGate: true,
        phase: setPieceRng() * Math.PI * 2
      });
    }
  }

  // Ring of glowing offshore flare towers framing the Zone 4 Breakout Basin perimeter
  // (guaranteed in navigable water AND >= 760px clear of Mega Platform center!)
  const basinRingCount = 6;
  for (let b = 0; b < basinRingCount; b++) {
    const ang = (b / basinRingCount) * Math.PI * 2 + Math.PI / 6;
    const ringR = 960;
    const fy = Math.round(breakoutCenterY + Math.sin(ang) * ringR);
    const idx = clamp(Math.round((startY - fy) / stepY), 0, spine.length - 1);
    const nd = spine[idx];
    const desiredX = breakoutMouthCx + Math.cos(ang) * ringR;
    const safeMinX = nd.leftX + 135;
    const safeMaxX = nd.rightX - 135;
    if (safeMaxX <= safeMinX) continue;
    const fx = clamp(desiredX, safeMinX, safeMaxX);
    if (Math.hypot(fx - breakoutMouthCx, fy - breakoutCenterY) < 740) continue;
    flareTowers.push({
      id: `hormuz_flare_basin_${b + 1}`,
      x: fx,
      y: nd.y,
      side: fx >= breakoutMouthCx ? 1 : -1,
      sectorIdx: 4,
      towerHeight: 62,
      flameColor: b % 2 === 0 ? 'orange' : 'amber',
      isApproachGate: false,
      phase: setPieceRng() * Math.PI * 2
    });
  }

  // ------------------------------------------------------------
  // F. SEAMLESS STREAMING SECTOR METADATA (Zones 0..4)
  // ------------------------------------------------------------
  const sectors = buildCorridorSectorMetadata({
    spine,
    pipelineSpans,
    islandSplits,
    cliffOverhangs,
    searchlightGantries,
    flareTowers,
    oilRigs,
    rimRadars
  });

  return {
    seed,
    theme: 'hormuz',
    stepY,
    startY,
    endY,
    zoneBreaks,
    zoneBossGates,
    breakoutEntryY,
    breakoutCenterX: breakoutMouthCx,
    breakoutCenterY,
    breakoutRadius,
    breakoutManeuverRadius: 720,
    angelsRimAllowancePx: 290,
    angelsSoftBufferPx: 140,
    hardDeckStrikeDmgRatio: 0.30, // ~3-4 solid wall strikes = wraps
    hardDeckScrapeCdSec: 0.82,
    spine,
    oilRigs,
    rimRadars,
    pipelineSpans,
    islandSplits,
    islandFortifications,
    cliffOverhangs,
    searchlightGantries,
    flareTowers,
    sectors
  };
}

function buildCorridorSectorMetadata({
  spine,
  pipelineSpans = [],
  islandSplits = [],
  cliffOverhangs = [],
  searchlightGantries = [],
  flareTowers = [],
  oilRigs = [],
  rimRadars = []
}) {
  const sectors = [];
  for (let sIdx = 0; sIdx <= 4; sIdx++) {
    let spineStartIdx = -1;
    let spineEndIdx = -1;
    for (let i = 0; i < spine.length; i++) {
      if (spine[i].sectorIdx === sIdx) {
        if (spineStartIdx === -1) spineStartIdx = i;
        spineEndIdx = i;
      }
    }
    const spec = HORMUZ_ZONE_SPECS[sIdx] || HORMUZ_ZONE_SPECS[0];
    sectors.push({
      sectorIdx: sIdx,
      name: spec.name,
      short: spec.short,
      startY: spineStartIdx >= 0 ? spine[spineStartIdx].y : 0,
      endY: spineEndIdx >= 0 ? spine[spineEndIdx].y : 0,
      spineStartIdx,
      spineEndIdx,
      isBreakout: sIdx >= 4,
      loaded: spineStartIdx >= 0,
      setPieceCounts: {
        pipelineSpans: pipelineSpans.filter((p) => p.sectorIdx === sIdx).length,
        islandSplits: islandSplits.filter((p) => p.sectorIdx === sIdx).length,
        cliffOverhangs: cliffOverhangs.filter((p) => p.sectorIdx === sIdx).length,
        searchlightGantries: searchlightGantries.filter((p) => p.sectorIdx === sIdx).length,
        flareTowers: flareTowers.filter((p) => p.sectorIdx === sIdx).length,
        oilRigs: oilRigs.filter((p) => p.sectorIdx === sIdx).length,
        rimRadars: rimRadars.filter((p) => p.sectorIdx === sIdx).length
      }
    });
  }
  return sectors;
}

/**
 * Streams the active spine slice and canyon set-pieces around a camera/player latitude `focusY`.
 * Keeps high-speed scrolling and Zone 4 Breakout Basin rendering fast and deterministic.
 */
export function getCorridorStreamingWindow(
  corridor,
  focusY,
  { lookAheadPx = 4200, lookBehindPx = 2400 } = {}
) {
  if (!corridor || !Array.isArray(corridor.spine) || corridor.spine.length === 0) {
    return {
      iStart: 0,
      iEnd: 0,
      minY: focusY - lookAheadPx,
      maxY: focusY + lookBehindPx,
      activeSectors: [],
      pipelineSpans: [],
      islandSplits: [],
      islandFortifications: [],
      cliffOverhangs: [],
      searchlightGantries: [],
      flareTowers: [],
      oilRigs: [],
      rimRadars: []
    };
  }
  const minY = focusY - Math.max(200, lookAheadPx);
  const maxY = focusY + Math.max(200, lookBehindPx);
  const spine = corridor.spine;
  const iStart = clamp(Math.floor((corridor.startY - maxY) / Math.max(1, corridor.stepY)) - 1, 0, spine.length - 1);
  const iEnd = clamp(Math.ceil((corridor.startY - minY) / Math.max(1, corridor.stepY)) + 1, 0, spine.length - 1);
  const inYBand = (y, pad = 260) => y >= minY - pad && y <= maxY + pad;

  const activeSectorSet = new Set();
  for (let i = iStart; i <= iEnd; i++) activeSectorSet.add(spine[i].sectorIdx);

  return {
    iStart,
    iEnd,
    minY,
    maxY,
    activeSectors: Array.from(activeSectorSet).sort((a, b) => a - b),
    pipelineSpans: (corridor.pipelineSpans || []).filter((p) => inYBand(p.y, 240)),
    islandSplits: (corridor.islandSplits || []).filter((s) => s.endY <= maxY + 320 && s.startY >= minY - 320),
    islandFortifications: (corridor.islandFortifications || []).filter((f) => inYBand(f.y, 200)),
    cliffOverhangs: (corridor.cliffOverhangs || []).filter((o) => inYBand(o.y, o.lengthY || 360)),
    searchlightGantries: (corridor.searchlightGantries || []).filter((g) => inYBand(g.y, g.beamLength || 520)),
    flareTowers: (corridor.flareTowers || []).filter((t) => inYBand(t.y, 280)),
    oilRigs: (corridor.oilRigs || []).filter((r) => inYBand(r.y, 240)),
    rimRadars: (corridor.rimRadars || []).filter((r) => inYBand(r.y, 240))
  };
}

/**
 * Seamlessly extends the Zone 4 Breakout Basin northward by `extraNorthPx` while preserving
 * all earlier spine nodes, clear open-water maneuvering room, and deterministic perimeter props.
 */
export function extendCorridorBreakoutBasin(corridor, extraNorthPx = 2400) {
  if (!corridor || !Array.isArray(corridor.spine) || corridor.spine.length < 2) return corridor;
  const stepY = Math.max(20, corridor.stepY || 80);
  const addSteps = Math.max(1, Math.round(Math.max(stepY, extraNorthPx) / stepY));
  const prevEndIdx = corridor.spine.length - 1;
  const tail = corridor.spine[prevEndIdx];
  const extSeed = (((corridor.seed || DEFAULT_HORMUZ_SEED) >>> 0) ^ ((prevEndIdx * 2654435761) >>> 0)) >>> 0;
  const extRng = mulberry32(extSeed);

  const prevEndY = corridor.endY;
  const newEndY = prevEndY - addSteps * stepY;
  const cx = corridor.breakoutCenterX !== undefined ? corridor.breakoutCenterX : tail.cx;
  const baseHalfW = Math.max(corridor.breakoutRadius || 1360, tail.halfWidth || 1200);

  for (let s = 1; s <= addSteps; s++) {
    const y = tail.y - s * stepY;
    const t = s / addSteps;
    const northTaper = 1 - smoothstep(0.75, 1.0, t) * 0.18;
    const halfWidth = baseHalfW * northTaper;
    const i = prevEndIdx + s;
    const cragL = Math.sin(i * 0.72) * 10 + Math.cos(i * 1.55) * 6;
    const cragR = Math.cos(i * 0.68) * 10 + Math.sin(i * 1.48) * 6;
    corridor.spine.push({
      y,
      u: clamp(-y / Math.max(1, -newEndY), 0, 1),
      cx,
      halfWidth,
      leftX: cx - halfWidth - cragL,
      rightX: cx + halfWidth + cragR,
      sectorIdx: 4,
      islands: [],
      islandHalfW: 0,
      islandX: cx
    });
  }

  corridor.endY = newEndY;
  if (!Array.isArray(corridor.searchlightGantries)) corridor.searchlightGantries = [];
  if (!Array.isArray(corridor.flareTowers)) corridor.flareTowers = [];

  // Add perimeter searchlight gantries and offshore flare towers in the extended northern sector
  const midExtIdx = prevEndIdx + Math.max(1, Math.floor(addSteps * 0.5));
  const midNode = corridor.spine[midExtIdx];
  if (midNode) {
    const extTag = corridor.searchlightGantries.length + 1;
    for (const side of [-1, 1]) {
      corridor.searchlightGantries.push({
        id: `hormuz_gantry_ext_${extTag}_${side < 0 ? 'w' : 'e'}`,
        x: side < 0 ? (midNode.leftX - 36) : (midNode.rightX + 36),
        y: midNode.y,
        side,
        sectorIdx: 4,
        beamColor: side < 0 ? 'cyan' : 'amber',
        baseAngle: side < 0 ? 0.12 : Math.PI - 0.12,
        sweepArc: 0.74,
        sweepSpeed: 0.92 + extRng() * 0.25,
        sweepPhase: extRng() * Math.PI * 2,
        beamLength: 520,
        beamWidthRad: 0.24,
        hasRadarDish: side > 0
      });
      corridor.flareTowers.push({
        id: `hormuz_flare_ext_${corridor.flareTowers.length + 1}`,
        x: side < 0 ? (midNode.leftX + 185) : (midNode.rightX - 185),
        y: midNode.y,
        side,
        sectorIdx: 4,
        towerHeight: 62,
        flameColor: side < 0 ? 'amber' : 'orange',
        isApproachGate: false,
        phase: extRng() * Math.PI * 2
      });
    }
  }

  corridor.sectors = buildCorridorSectorMetadata({
    spine: corridor.spine,
    pipelineSpans: corridor.pipelineSpans,
    islandSplits: corridor.islandSplits,
    cliffOverhangs: corridor.cliffOverhangs,
    searchlightGantries: corridor.searchlightGantries,
    flareTowers: corridor.flareTowers,
    oilRigs: corridor.oilRigs,
    rimRadars: corridor.rimRadars
  });

  return corridor;
}

/**
 * Restores all destructible oil rigs, canyon-rim SAM radars, and island AA turrets to full HP and alive state at mission start.
 */
export function resetCorridorProps(corridor) {
  if (!corridor) return corridor;
  if (Array.isArray(corridor.oilRigs)) {
    for (let i = 0; i < corridor.oilRigs.length; i++) {
      const rig = corridor.oilRigs[i];
      if (!rig) continue;
      const maxHp = Number.isFinite(rig.maxHp) && rig.maxHp > 0 ? rig.maxHp : 260;
      rig.maxHp = maxHp;
      rig.hp = maxHp;
      rig.alive = true;
      rig.plane = 0;
      rig.hitFlash = 0;
    }
  }
  if (Array.isArray(corridor.rimRadars)) {
    for (let i = 0; i < corridor.rimRadars.length; i++) {
      const rad = corridor.rimRadars[i];
      if (!rad) continue;
      const maxHp = Number.isFinite(rad.maxHp) && rad.maxHp > 0 ? rad.maxHp : 180;
      rad.maxHp = maxHp;
      rad.hp = maxHp;
      rad.alive = true;
      rad.plane = 1;
      rad.r = Number.isFinite(rad.r) && rad.r > 0 ? rad.r : 44;
      rad.hitFlash = 0;
      rad.lockTimer = 0;
    }
  }
  if (Array.isArray(corridor.islandFortifications)) {
    for (let i = 0; i < corridor.islandFortifications.length; i++) {
      const fort = corridor.islandFortifications[i];
      if (!fort) continue;
      const maxHp = Number.isFinite(fort.maxHp) && fort.maxHp > 0 ? fort.maxHp : 160;
      fort.maxHp = maxHp;
      fort.hp = maxHp;
      fort.alive = true;
      fort.plane = 1;
      fort.r = Number.isFinite(fort.r) && fort.r > 0 ? fort.r : 34;
      fort.hitFlash = 0;
    }
  }
  return corridor;
}

export function sampleCorridorAt(corridor, x, y) {
  if (!corridor || !corridor.spine || corridor.spine.length < 2) {
    return {
      cx: 0, halfWidth: 1200, leftX: -1200, rightX: 1200,
      signedOffset: x, absOffset: Math.abs(x),
      wallClearance: 1200 - Math.abs(x), pushDirX: x >= 0 ? -1 : 1,
      rimOverhang: 0, inIsland: false, islands: [], islandHalfW: 0, islandX: 0,
      sectorIdx: 0, progress: 0, inBreakoutBasin: false, spineSlopeX: 0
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
  const progress = lerp(a.u, b.u, frac);
  const sectorIdx = frac < 0.5 ? a.sectorIdx : b.sectorIdx;
  const spineSlopeX = (b.cx - a.cx) / Math.max(1, stepY);

  // Interpolate matching islands by id across nodes a and b
  const islands = [];
  const aList = a.islands || [];
  const bList = b.islands || [];
  const seenIds = new Set();
  for (let k = 0; k < aList.length; k++) {
    const ia = aList[k];
    seenIds.add(ia.id);
    const ib = bList.find(item => item.id === ia.id);
    const hw = ib ? lerp(ia.halfW, ib.halfW, frac) : ia.halfW * (1 - frac);
    const ix = ib ? lerp(ia.x, ib.x, frac) : ia.x;
    if (hw > 8) islands.push({ id: ia.id, x: ix, halfW: hw });
  }
  for (let k = 0; k < bList.length; k++) {
    const ib = bList[k];
    if (seenIds.has(ib.id)) continue;
    const hw = ib.halfW * frac;
    if (hw > 8) islands.push({ id: ib.id, x: ib.x, halfW: hw });
  }

  const signedOffset = x - midX;
  const absOffset = Math.abs(signedOffset);
  const distLeft = x - leftX;
  const distRight = rightX - x;
  let wallClearance = Math.min(distLeft, distRight);
  let pushDirX = distLeft <= distRight ? 1 : -1;
  let inIsland = false;

  let nearestIsland = null;
  let bestIslClear = Infinity;
  for (let k = 0; k < islands.length; k++) {
    const isl = islands[k];
    const islDx = x - isl.x;
    const islClear = Math.abs(islDx) - isl.halfW;
    if (islClear < bestIslClear) {
      bestIslClear = islClear;
      nearestIsland = isl;
    }
    if (islClear < wallClearance) {
      wallClearance = islClear;
      pushDirX = islDx >= 0 ? 1 : -1;
      inIsland = islClear <= 0;
    }
  }

  // Fallback primary island for convenience (nearest or widest)
  if (!nearestIsland && islands.length > 0) nearestIsland = islands[0];
  const islandHalfW = nearestIsland ? nearestIsland.halfW : 0;
  const islandX = nearestIsland ? nearestIsland.x : cx;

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
    islands,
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
 * - Always flies northward (dy < 0) so the player never backtracks when bossHoldY is null.
 * - Forward speed ramps up across Zones 1 -> 2 -> 3 via zoneSpeedMult.
 * - When bossHoldY is set (active Zone 1..3 boss), smoothly damps northward scroll as player
 *   approaches bossHoldY so y never crosses north of bossHoldY, allowing modest tactical
 *   forward/back throttle inside [bossHoldY, bossHoldY + 340] while preserving crisp lateral dodging.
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
  bossHoldY = null,
  dt = 0.016
}) {
  const safeDt = Math.max(0, Math.min(0.1, Number.isFinite(dt) ? dt : 0.016));
  const inv = inverted ? -1 : 1;
  const sx = clamp((Number.isFinite(steerX) ? steerX : 0) * inv, -1, 1);
  const sy = clamp((Number.isFinite(steerY) ? steerY : 0) * inv, -1, 1);
  const zMult = Math.max(0.85, Number.isFinite(zoneSpeedMult) ? zoneSpeedMult : 1.0);

  let fwdThrottle = 1.0;
  let moveMult = 0.72 * abFuelMult;
  if (abActive) {
    fwdThrottle = Math.max(1.45, abMult * 0.92);
    moveMult = 2.05 * abFuelMult;
  } else if (sy < -0.06) {
    fwdThrottle = 1.0 + (-sy) * 0.36;
    moveMult = (0.72 + (-sy) * 0.30) * abFuelMult;
  } else if (sy > 0.06) {
    fwdThrottle = 1.0 - sy * 0.42;
    moveMult = (0.72 - sy * 0.24) * abFuelMult;
  }

  const forwardSpeed = Math.max(110, baseSpeed * 1.12 * zMult * fwdThrottle);
  let dy = -forwardSpeed * safeDt;
  let effectiveForwardSpeed = forwardSpeed;
  let bossHoldActive = false;

  if (bossHoldY !== null && Number.isFinite(bossHoldY)) {
    const distSouth = y - bossHoldY;
    const pocketBackY = bossHoldY + 340;
    if (distSouth <= 260 || (distSouth <= 340 && sy > 0.06)) {
      bossHoldActive = true;
      const damp = smoothstep(0, 260, distSouth);
      if (sy > 0.06 && !abActive) {
        // Modest tactical retreat inside [bossHoldY, bossHoldY + 340]
        const backRoom = Math.max(0, pocketBackY - y);
        const backDamp = smoothstep(0, 75, backRoom);
        const backSpeed = baseSpeed * 0.58 * sy * backDamp;
        dy = Math.min(backRoom, backSpeed * safeDt);
        effectiveForwardSpeed = 0;
      } else if (sy < -0.06 || abActive) {
        // Modest tactical surge forward up to bossHoldY (never crossing north of bossHoldY)
        const surgeSpeed = Math.max(forwardSpeed * damp, baseSpeed * (abActive ? 0.88 : 0.65 * (-sy)));
        dy = -surgeSpeed * safeDt;
        effectiveForwardSpeed = surgeSpeed;
      } else {
        // Smoothly damp northward auto-scroll down to 0 at bossHoldY
        effectiveForwardSpeed = forwardSpeed * damp;
        dy = effectiveForwardSpeed > 0 ? (-effectiveForwardSpeed * safeDt) : 0;
      }
      // Enforce tactical pocket bounds [bossHoldY, bossHoldY + 340]
      if (y + dy > pocketBackY) {
        dy = pocketBackY - y;
      }
    }
    // Authoritative north gate clamp: never cross north of bossHoldY while zone boss is alive
    if (y + dy < bossHoldY) {
      dy = bossHoldY - y;
      effectiveForwardSpeed = Math.max(0, -dy / Math.max(1e-4, safeDt));
    }
    if (dy === 0) dy = 0;
  }

  const sample = corridor ? sampleCorridorAt(corridor, x, y) : null;
  const lateralMaxSpeed = baseSpeed * (1.08 + (zMult - 1) * 0.55) * Math.max(0.85, Math.min(1.35, turnMult));
  const curveAssistVx = sample ? clamp(sample.spineSlopeX * effectiveForwardSpeed * 0.38, -240, 240) : 0;
  const dx = (sx * lateralMaxSpeed + curveAssistVx) * safeDt;

  const targetHeading = -Math.PI * 0.5 + sx * 0.54;
  const diff = normalizeAngle(targetHeading - heading);
  const nextHeading = heading + diff * Math.min(1, safeDt * 12.5);

  const targetBank = clamp(sx * 1.05, -1, 1);
  const bankRate = Math.abs(targetBank) > Math.abs(bank) ? 15.0 : 5.5;
  const nextBank = bank + (targetBank - bank) * Math.min(1, safeDt * bankRate);

  return {
    dx,
    dy,
    heading: nextHeading,
    bank: nextBank,
    forwardSpeed,
    effectiveForwardSpeed,
    bossHoldActive,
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
 * Hard Deck (500 FT) Canyon Wall & Braided Island Collision + Containment:
 * - Normal mode: positionally authoritative containment so steering can never overpower
 *   solid canyon walls or braided rock islands; pushes cleanly to safe water edge (jetR + 4)
 *   and applies ~30% maxHp damage on the hardDeckScrapeCdSec cooldown with smooth wall alignment.
 * - God Mode: zero hull damage, +36px edge grace, smooth restoring cushion exceeding max lateral
 *   steering, plus a hard max penetration clamp at 115px past the rock edge.
 */
export function resolveHardDeckCanyonWall(corridor, player, dt = 0.016, { breakoutLocked = false, godMode = false } = {}) {
  const out = {
    nearWall: false,
    wallHit: false,
    softPush: false,
    scraping: false,
    wallSide: null,
    inIsland: false,
    damage: 0,
    impactX: player ? player.x : 0,
    impactY: player ? player.y : 0,
    sample: null
  };
  if (!corridor || !player || player.plane !== 0) return out;

  const safeDt = Math.max(0, Math.min(0.1, Number.isFinite(dt) ? dt : 0.016));
  if ((player.canyonScrapeCd || 0) > 0) {
    player.canyonScrapeCd = Math.max(0, player.canyonScrapeCd - safeDt);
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

  if (godMode) {
    // God Mode: zero hull damage + buttery cushion pushback that beats max steering + 115px clamp
    const softEdgeGracePx = 36;
    const maxGodPenPx = 115;
    const pastEdge = -s.wallClearance - softEdgeGracePx;
    if (pastEdge > 0) {
      out.softPush = true;
      out.scraping = true;
      out.wallSide = s.pushDirX > 0 ? 'left' : 'right';
      out.inIsland = s.inIsland;
      const pushSpeed = Math.min(720, 220 + pastEdge * 5.2);
      const pushDist = pushSpeed * safeDt;
      player.x += s.pushDirX * pushDist;

      // Clamp max penetration at 115px past the rock edge so player can never fly off into the desert
      const remainingPen = -s.wallClearance - pushDist;
      if (remainingPen > maxGodPenPx) {
        player.x += s.pushDirX * (remainingPen - maxGodPenPx);
      }

      // Gently bias heading back toward open water
      const inwardAng = Math.atan2(-0.85, s.pushDirX * 0.45);
      const diff = normalizeAngle(inwardAng - (player.heading || -Math.PI * 0.5));
      player.heading = (player.heading || -Math.PI * 0.5) + clamp(diff, -3.2 * safeDt, 3.2 * safeDt);
    }
    return out;
  }

  if (s.wallClearance < jetR) {
    const pen = jetR - s.wallClearance;
    out.impactX = player.x - s.pushDirX * (jetR * 0.6);
    out.impactY = player.y;

    // Positionally authoritative push to safe water edge (jetR + 4) so steering can never overpower rock
    player.x += s.pushDirX * (pen + 4);
    out.softPush = true;
    out.scraping = true;
    out.wallSide = s.pushDirX > 0 ? 'left' : 'right';
    out.inIsland = s.inIsland;

    // Gently align heading along the canyon wall without violent snapping
    const curHeading = Number.isFinite(player.heading) ? player.heading : -Math.PI * 0.5;
    const vx = Math.cos(curHeading);
    const vy = Math.sin(curHeading);
    const outwardDot = vx * (-s.pushDirX);
    if (outwardDot > -0.1) {
      const keepVy = Math.abs(vy) < 0.25 ? -0.85 : vy;
      const tangentHeading = Math.atan2(keepVy, s.pushDirX * 0.32);
      const hDiff = normalizeAngle(tangentHeading - curHeading);
      player.heading = curHeading + hDiff * Math.min(1, 0.35 + safeDt * 10);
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
 * Angels 20 (20,000 FT) & Inverted Mode High-Altitude Rim Skimming & Sky-Fence Containment:
 * - Allows flying up to +290px OVER the canyon lips & freely over all islands.
 * - Beyond halfWidth + 290px, smoothly banks inbound and applies restoring pushback exceeding
 *   max lateral steering, plus a firm sky-fence clamp at halfWidth + 430px.
 */
export function stepAngels20CorridorPushback(corridor, player, dt = 0.016, { breakoutLocked = false } = {}) {
  const out = { active: false, overRim: false, sample: null };
  if (!corridor || !player || player.plane === 0) return out;

  const safeDt = Math.max(0, Math.min(0.1, Number.isFinite(dt) ? dt : 0.016));
  const s = sampleCorridorAt(corridor, player.x, player.y);
  out.sample = s;
  out.overRim = s.rimOverhang > 0;

  const rimAllow = corridor.angelsRimAllowancePx || 290;
  const maxHighHalfW = s.halfWidth + rimAllow;
  const skyFenceHalfW = s.halfWidth + 430;
  const midX = (s.leftX + s.rightX) * 0.5;
  const lateralExcess = s.absOffset - maxHighHalfW;
  const southCap = breakoutLocked && corridor.breakoutEntryY !== undefined
    ? (corridor.breakoutEntryY - 120)
    : (corridor.startY - 120);
  const northCap = corridor.endY + 120;
  const southExcess = player.y - southCap;
  const northExcess = northCap - player.y;

  if (lateralExcess > 0 || southExcess > 0 || northExcess > 0) {
    out.active = true;
    const targetX = s.cx;
    const targetY = clamp(player.y, corridor.endY + 600, southCap - 420);
    const backAng = Math.atan2(targetY - player.y, targetX - player.x);
    const diff = normalizeAngle(backAng - (player.heading || 0));
    const bankRate = 3.6 * safeDt;
    player.heading = (player.heading || 0) + clamp(diff, -bankRate, bankRate);

    if (lateralExcess > 0) {
      const pushDir = s.signedOffset >= 0 ? -1 : 1;
      const pushDist = Math.min(740, 210 + lateralExcess * 4.8) * safeDt;
      player.x += pushDir * pushDist;
      // Firm sky-fence clamp at halfWidth + 430 so player can never escape the canyon corridor
      const clampedOffset = player.x - midX;
      if (Math.abs(clampedOffset) > skyFenceHalfW) {
        player.x = midX + Math.sign(clampedOffset) * skyFenceHalfW;
      }
    }
    if (southExcess > 0) {
      player.y -= Math.min(740, 210 + southExcess * 4.8) * safeDt;
      if (player.y > southCap + 140) player.y = southCap + 140;
    }
    if (northExcess > 0) {
      player.y += Math.min(740, 210 + northExcess * 4.8) * safeDt;
      if (player.y < northCap - 140) player.y = northCap - 140;
    }
  }

  return out;
}
