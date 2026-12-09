// Area 51 First-Person 3D Descent-to-Diablo Physics, 6-DOF Orthonormal Basis & Exact Analytical 4-Stratum Abyss SDF
// Stratum I   (y =  0 to -22): 1995 Descent 1/2 Industrial Black-Site Mine (Bay 01, Shaft A, Central Hub, Turbine Well)
// Stratum II  (y = -22 to -52): Breached Excavation & Fractured Chasm (Shaft B, Bay 03 Drilling Core, Abyssal Breach Shaft)
// Stratum III (y = -52 to -74): Diablo 1/2 Gothic Cathedral Catacombs (Landing Crypt, Pointed-Arch Nave & Transepts)
// Stratum IV  (y = -74 to -88): Ground Zero — The Accidental Portal to Hell & Rift Core

export const S4_SPORT_BASELINE = Object.freeze({
  shipRadius: 1.45,
  accel: 38.0,
  damping: 2.35,
  pitchRate: 1.72,
  yawRate: 1.82,
  rollRate: 2.25,
  maxShield: 100,
  maxFlux: 100,
  fluxRegen: 5.8,
  laserCooldown: 0.13,
  laserSpeed: 74.0,
  laserDamage: 18,
  orbCooldown: 0.55,
  orbSpeed: 48.0,
  orbDamage: 58,
  startingOrbs: 10
});

export const DRILL_CORE_POS = Object.freeze([0, -22, -104]);
export const RIFT_CORE_POS = Object.freeze([0, -60, -188]);
export const HELL_PORTAL_POS = Object.freeze([0, -58, -210]);

export const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  scale: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  rotAxis: (v, axis, ang) => {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const k = v3.norm(axis);
    const kv = v3.dot(k, v);
    const kxv = v3.cross(k, v);
    return [
      v[0] * c + kxv[0] * s + k[0] * kv * (1 - c),
      v[1] * c + kxv[1] * s + k[1] * kv * (1 - c),
      v[2] * c + kxv[2] * s + k[2] * kv * (1 - c)
    ];
  }
};

export function createBasis(fwdVec = [0, 0, -1], upVec = [0, 1, 0]) {
  const fwd = v3.norm(fwdVec);
  const right = v3.norm(v3.cross(fwd, upVec));
  const up = v3.norm(v3.cross(right, fwd));
  return { fwd, right, up };
}

export function rotateBasis6DOF(basis, pitchRad, yawRad, rollRad) {
  let { fwd, right, up } = basis;
  if (Math.abs(pitchRad) > 1e-6) {
    fwd = v3.rotAxis(fwd, right, pitchRad);
    up = v3.rotAxis(up, right, pitchRad);
  }
  if (Math.abs(yawRad) > 1e-6) {
    fwd = v3.rotAxis(fwd, up, yawRad);
    right = v3.rotAxis(right, up, yawRad);
  }
  if (Math.abs(rollRad) > 1e-6) {
    up = v3.rotAxis(up, fwd, -rollRad);
    right = v3.rotAxis(right, fwd, -rollRad);
  }
  fwd = v3.norm(fwd);
  right = v3.norm(v3.cross(fwd, up));
  up = v3.norm(v3.cross(right, fwd));
  return { fwd, right, up };
}

/**
 * Returns 0.0 at Stratum I (pure Descent industrial top) smoothly rising to 1.0 in Stratum IV (Diablo Hell Portal Sanctum).
 * Drives the procedural sketchbook-to-brimstone shader, lighting mood, alien arch glyph hue, and audio drone.
 */
export function getStratumDepthFactor(y, z = 0) {
  const depthTerm = Math.max(0, Math.min(1, (-y - 12) / 52));
  const reachTerm = Math.max(0, Math.min(1, (-z - 104) / 96)) * 0.35;
  return Math.max(0, Math.min(1, depthTerm * 0.82 + reachTerm));
}

function sdBox(px, py, pz, bx, by, bz) {
  const qx = Math.abs(px) - bx;
  const qy = Math.abs(py) - by;
  const qz = Math.abs(pz) - bz;
  const ox = Math.max(qx, 0);
  const oy = Math.max(qy, 0);
  const oz = Math.max(qz, 0);
  return Math.hypot(ox, oy, oz) + Math.min(Math.max(qx, Math.max(qy, qz)), 0);
}

function sdOctTubeZ(px, py, pz, r, halfL) {
  const ax = Math.abs(px);
  const ay = Math.abs(py);
  const oct = Math.max(ax, Math.max(ay, (ax + ay) * 0.70710678)) - r;
  const dz = Math.abs(pz) - halfL;
  return Math.hypot(Math.max(oct, 0), Math.max(dz, 0)) + Math.min(Math.max(oct, dz), 0);
}

function sdOctTubeY(px, py, pz, r, halfH) {
  const ax = Math.abs(px);
  const az = Math.abs(pz);
  const oct = Math.max(ax, Math.max(az, (ax + az) * 0.70710678)) - r;
  const dy = Math.abs(py) - halfH;
  return Math.hypot(Math.max(oct, 0), Math.max(dy, 0)) + Math.min(Math.max(oct, dy), 0);
}

/**
 * Exact analytical signed distance to solid walls/obstacles across all 4 Strata of the Area 51 Abyss.
 * Positive inside flyable tunnels/chambers, negative inside solid rock/concrete/doors/cores.
 * Mirrors the 100% procedural Three.js geometry in area51ProceduralWorld.js 1:1.
 */
export function evalMineSDF(p, doorOpenFrac = 0, drillCoreAlive = true, riftCoreAlive = true) {
  const x = p[0];
  const y = p[1];
  const z = p[2];

  // === STRATUM I: DESCENT 1/2 INDUSTRIAL BLACK-SITE MINE ===
  let cav = sdBox(x, y, z + 6.0, 9.0, 6.4, 11.5);                                // Bay 01 Entry Airlock
  cav = Math.min(cav, sdOctTubeZ(x, y, z + 28.0, 5.2, 15.0));                    // Shaft A Octagonal
  cav = Math.min(cav, sdBox(x, y - 2.0, z + 52.0, 15.5, 11.0, 14.0));            // Bay 02 Central Hub
  cav = Math.min(cav, sdOctTubeY(x, y + 13.0, z + 52.0, 6.2, 14.0));             // Vertical Turbine Drop Well 1
  cav = Math.min(cav, sdBox(x, y + 22.0, z + 52.0, 10.5, 6.8, 10.5));            // Lower Well Landing
  cav = Math.min(cav, sdOctTubeZ(x, y + 22.0, z + 74.0, 5.4, 17.0));             // Shaft B Lower Access

  // === STRATUM II: BREACHED EXCAVATION & ABYSSAL DROP CHASM ===
  cav = Math.min(cav, sdBox(x, y + 22.0, z + 104.0, 18.0, 14.0, 18.0));          // Bay 03 Breached Excavation
  cav = Math.min(cav, sdOctTubeY(x, y + 44.0, z + 104.0, 7.6, 17.0));            // Drop Well 2: Fractured Abyssal Chasm

  // === STRATUM III: DIABLO 1/2 GOTHIC CATHEDRAL CATACOMBS ===
  cav = Math.min(cav, sdBox(x, y + 58.0, z + 104.0, 14.0, 11.0, 14.0));          // Crypt Landing Chamber
  cav = Math.min(cav, sdBox(x, y + 58.0, z + 138.0, 11.5, 13.0, 21.0));          // Gothic Cathedral Nave
  cav = Math.min(cav, sdBox(x, y + 58.0, z + 138.0, 22.0, 9.5, 8.0));            // Flanking Transept Alcoves

  // === STRATUM IV: GROUND ZERO — THE ACCIDENTAL PORTAL TO HELL ===
  cav = Math.min(cav, sdBox(x, y + 60.0, z + 188.0, 26.0, 23.0, 30.0));          // Abyssal Hell Portal Sanctum

  let d = -cav;

  // Four structural columns in Bay 02 Central Hub
  const hx = Math.abs(x) - 8.2;
  const hz = Math.abs(z + 52.0) - 7.5;
  d = Math.min(d, sdBox(hx, y - 2.0, hz, 1.35, 11.2, 1.35));

  // Sliding armored blast door at z = -72 in Shaft B
  if (doorOpenFrac < 0.96) {
    const gap = doorOpenFrac * 5.2;
    const dTop = sdBox(x, (y + 22.0) - (2.8 + gap), z + 72.0, 5.8, 2.85, 0.9);
    const dBot = sdBox(x, (y + 22.0) + (2.8 + gap), z + 72.0, 5.8, 2.85, 0.9);
    d = Math.min(d, Math.min(dTop, dBot));
  }

  // Element-115 Drilling Reactor Core in Bay 03
  if (drillCoreAlive) {
    d = Math.min(d, Math.hypot(x, y + 22.0, z + 104.0) - 4.4);
  }

  // Gothic Cathedral Nave fluted pillars (x = ±8.6, z = -124, -138, -152)
  for (const pz of [-124, -138, -152]) {
    const px = Math.abs(x) - 8.8;
    d = Math.min(d, sdBox(px, y + 58.0, z - pz, 1.15, 13.0, 1.15));
  }

  // Abyssal Rift Seal Core hovering in front of the Hell Portal in Stratum IV
  if (riftCoreAlive) {
    d = Math.min(d, Math.hypot(x - RIFT_CORE_POS[0], y - RIFT_CORE_POS[1], z - RIFT_CORE_POS[2]) - 4.8);
  }

  return d;
}

export function evalMineNormal(p, doorOpenFrac = 0, drillCoreAlive = true, riftCoreAlive = true) {
  const e = 0.08;
  const dx = evalMineSDF([p[0] + e, p[1], p[2]], doorOpenFrac, drillCoreAlive, riftCoreAlive)
           - evalMineSDF([p[0] - e, p[1], p[2]], doorOpenFrac, drillCoreAlive, riftCoreAlive);
  const dy = evalMineSDF([p[0], p[1] + e, p[2]], doorOpenFrac, drillCoreAlive, riftCoreAlive)
           - evalMineSDF([p[0], p[1] - e, p[2]], doorOpenFrac, drillCoreAlive, riftCoreAlive);
  const dz = evalMineSDF([p[0], p[1], p[2] + e], doorOpenFrac, drillCoreAlive, riftCoreAlive)
           - evalMineSDF([p[0], p[1], p[2] - e], doorOpenFrac, drillCoreAlive, riftCoreAlive);
  return v3.norm([dx, dy, dz]);
}

/**
 * Resolve 6-DOF ship movement against the 4-stratum abyss SDF with smooth wall sliding.
 */
export function resolveMineCollision(pos, vel, dt, doorOpenFrac, drillCoreAlive, shipRadius = S4_SPORT_BASELINE.shipRadius, riftCoreAlive = true) {
  const nextPos = v3.add(pos, v3.scale(vel, dt));
  const dWall = evalMineSDF(nextPos, doorOpenFrac, drillCoreAlive, riftCoreAlive);
  if (dWall >= shipRadius) {
    return { pos: nextPos, vel, hitWall: false, impactSpeed: 0 };
  }
  const n = evalMineNormal(nextPos, doorOpenFrac, drillCoreAlive, riftCoreAlive);
  const pen = shipRadius - dWall;
  const pushed = v3.add(nextPos, v3.scale(n, pen + 0.02));
  const vn = v3.dot(vel, n);
  let outVel = vel;
  let impactSpeed = 0;
  if (vn < 0) {
    impactSpeed = Math.abs(vn);
    outVel = v3.sub(vel, v3.scale(n, vn * 1.35));
  }
  return { pos: pushed, vel: outVel, hitWall: true, impactSpeed };
}

/**
 * 9 procedural enemies spanning all 4 strata:
 * - type 0: Descent Industrial Gunship
 * - type 1: Heavy Black-Site Turret Drone
 * - type 2: Diablo Corrupted Horned Abyssal Sentinel / Hell-Seraph
 */
export function createInitialDrones() {
  return [
    // Stratum I (Descent Industrial)
    { id: 0, pos: [-2.4, 0.5, -24],   home: [0, 0.5, -24],     hp: 40, maxHp: 40, type: 0, r: 1.55, alive: true, fireT: 1.8, hitT: 0, phase: 0.4 },
    { id: 1, pos: [6.4, 4.2, -48],    home: [6.4, 4.0, -48],   hp: 55, maxHp: 55, type: 1, r: 1.85, alive: true, fireT: 2.4, hitT: 0, phase: 1.7 },
    { id: 2, pos: [-6.8, -1.5, -56],  home: [-6.8, -1.5, -56], hp: 55, maxHp: 55, type: 0, r: 1.60, alive: true, fireT: 2.9, hitT: 0, phase: 3.1 },
    { id: 3, pos: [0.0, -14.0, -52],  home: [0.0, -14.0, -52], hp: 65, maxHp: 65, type: 1, r: 1.90, alive: true, fireT: 2.1, hitT: 0, phase: 4.5 },
    // Stratum II (Breached Excavation)
    { id: 4, pos: [6.5, -19.5, -98],  home: [6.5, -19.5, -98], hp: 70, maxHp: 70, type: 1, r: 1.95, alive: true, fireT: 1.9, hitT: 0, phase: 0.9 },
    { id: 5, pos: [-7.0, -23.0, -108],home: [-7.0, -23.0, -108],hp: 70, maxHp: 70, type: 0, r: 1.70, alive: true, fireT: 2.6, hitT: 0, phase: 2.2 },
    // Stratum III (Diablo Cathedral Catacombs — Corrupted Abyssal Sentinels)
    { id: 6, pos: [0.0, -57.0, -132], home: [0.0, -57.0, -132],hp: 85, maxHp: 85, type: 2, r: 2.05, alive: true, fireT: 2.0, hitT: 0, phase: 1.2 },
    { id: 7, pos: [-14.0, -58.0, -138],home:[-14.0, -58.0, -138],hp: 85, maxHp: 85, type: 2, r: 2.05, alive: true, fireT: 2.4, hitT: 0, phase: 3.8 },
    // Stratum IV (Hell Portal Sanctum — Abyssal Hell-Seraph Guardian)
    { id: 8, pos: [10.5, -55.0, -182],home: [10.5, -55.0, -182],hp: 105, maxHp: 105, type: 2, r: 2.25, alive: true, fireT: 1.8, hitT: 0, phase: 5.1 }
  ];
}

export function getMineSectorLabel(pos, drillCoreAlive = true, riftCoreAlive = true) {
  if (pos[1] < -44) {
    if (pos[2] > -118) return 'STRATUM III // CRYPT OF THE BREACH (DEPTH -58M)';
    if (pos[2] > -158) return 'STRATUM III // CATHEDRAL NAVE OF BONE & IRON';
    return riftCoreAlive
      ? 'STRATUM IV // GROUND ZERO: THE PORTAL TO HELL'
      : 'STRATUM IV // RIFT SEAL SHATTERED (ENTER THE PORTAL)';
  }
  if (pos[1] < -32) return 'STRATUM II // FRACTURED ABYSSAL BREACH CHASM';
  if (pos[2] > -18) return 'STRATUM I // BAY 01 HANGAR 18 LAUNCH CHUTE';
  if (pos[2] > -40) return 'STRATUM I // SHAFT A OCTAGONAL ACCESS TUNNEL';
  if (pos[1] > -11) return 'STRATUM I // BAY 02 CENTRAL HUB (DIVE INTO FLOOR WELL)';
  if (pos[2] > -86) return 'STRATUM I // SHAFT B ARMORED BLAST DOOR';
  return drillCoreAlive
    ? 'STRATUM II // BAY 03 ELEMENT-115 REACTOR CAVERN'
    : 'STRATUM II // BREACH OPEN (DIVE INTO FLOOR CHASM OR AIRLOCK)';
}
