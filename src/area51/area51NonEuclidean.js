// Coronado Cowboys: Pure-JS Non-Euclidean Spatial Anomaly Engine for Area 51 (Floors 2..5)
// ZERO Three.js imports (mirrors area51MazeGenerator.js) for clean 100% deterministic unit testing.
//
// Per-Stratum Anomalies:
// - Floor 1 (Cold Storage):         'none'            (100% honest Euclidean baseline)
// - Floor 2 (Fractured Excavation): 'five_corner'     (2x2 ring whose turns advance mod 5 -> opens BAY 05)
// - Floor 3 (Calcified Ossuary):    'monolith_portal' (freestanding doorway -> hidden +5000X cathedral vault)
// - Floor 4 (Vascular Labyrinth):   'klein_corridor'  (96u corridor wrapping z -= L with 180-deg parity flip)
// - Floor 5 (Living Core Boss):     'escher_cube'     (110x110x110 6-face Escher cube + phased uHorizonBend)

import { v3 } from './area51MazeGenerator.js';

export const MONOLITH_VAULT_OFFSET_X = 5000;
export const KLEIN_CORRIDOR_LEN = 96;
export const ESCHER_CUBE_HALF = 55;

function sdBox(px, py, pz, bx, by, bz) {
  const qx = Math.abs(px) - bx;
  const qy = Math.abs(py) - by;
  const qz = Math.abs(pz) - bz;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, Math.max(qy, qz)), 0);
}

function sdOctTube(px, py, pz, axis, r, halfL) {
  let a, b, l;
  if (axis === 'x') { a = Math.abs(py); b = Math.abs(pz); l = Math.abs(px) - halfL; }
  else if (axis === 'y') { a = Math.abs(px); b = Math.abs(pz); l = Math.abs(py) - halfL; }
  else { a = Math.abs(px); b = Math.abs(py); l = Math.abs(pz) - halfL; }
  const oct = Math.max(a, Math.max(b, (a + b) * 0.70710678)) - r;
  return Math.hypot(Math.max(oct, 0), Math.max(l, 0)) + Math.min(Math.max(oct, l), 0);
}

/**
 * Create mutable runtime state for a floor's non-Euclidean anomaly descriptor.
 */
export function createAnomalyRuntimeState(anomaly) {
  const desc = anomaly || { type: 'none' };
  return {
    type: desc.type || 'none',
    // Floor 2: 5-Corner Square
    turnCount: 0,
    sectorPhase: 0,
    unlockedBay5: false,
    lastCornerIdx: -1,
    // Floor 3: Bigger-on-the-Inside Monolith
    inVault: false,
    portalCooldown: 0,
    // Floor 4: Parity-Flip Klein Corridor
    parity: 0,
    enteredKlein: false,
    portalRevealed: false,
    invertedUnlocked: false,
    // Floor 5: Escher 6-Face Cube + Horizon Bend
    horizonBend: 0.0,
    // Shared sensory glue & anti-frustration state
    loopCount: 0,
    hintActive: false,
    hintText: '',
    seamFlash: 0.0,
    seamCrossCount: 0
  };
}

/**
 * Evaluate additional open-space cavities & dynamic doors introduced by maze.anomaly.
 * Returns signed distance to solid walls (positive = open flyable air, negative = solid).
 */
export function evalAnomalyExtraSDF(maze, p, runtimeState = null) {
  const an = maze && maze.anomaly;
  if (!an || an.type === 'none') return -1e9;

  const x = p[0], y = p[1], z = p[2];
  let cav = 1e9;

  if (an.type === 'five_corner') {
    // 4th closing edge tunnel connecting corner 3 back to corner 0 (keeps maze.tunnels at N-1 for tree tests)
    if (an.closingTunnel) {
      const t = an.closingTunnel;
      const d = sdOctTube(x - t.pos[0], y - t.pos[1], z - t.pos[2], t.axis, t.radius, t.halfLen);
      if (d < cav) cav = d;
    }
    // BAY 05 secret breach alcove + short link tunnel (open when sectorPhase === 4 or unlockedBay5)
    const bay5Open = runtimeState ? (runtimeState.unlockedBay5 || runtimeState.sectorPhase === 4) : true;
    if (bay5Open && an.bay5Room) {
      const rm = an.bay5Room;
      const dRm = sdBox(x - rm.pos[0], y - rm.pos[1], z - rm.pos[2], rm.half[0], rm.half[1], rm.half[2]);
      if (dRm < cav) cav = dRm;
      if (an.bay5Tunnel) {
        const bt = an.bay5Tunnel;
        const dBt = sdOctTube(x - bt.pos[0], y - bt.pos[1], z - bt.pos[2], bt.axis, bt.radius, bt.halfLen);
        if (dBt < cav) cav = dBt;
      }
    }
    return -cav;
  }

  if (an.type === 'monolith_portal') {
    // Hidden +5000X Cathedral Vault interior cavity
    if (an.vaultPos && an.vaultHalf) {
      const dVault = sdBox(
        x - an.vaultPos[0],
        y - an.vaultPos[1],
        z - an.vaultPos[2],
        an.vaultHalf[0],
        an.vaultHalf[1],
        an.vaultHalf[2]
      );
      if (dVault < cav) cav = dVault;
    }
    return -cav;
  }

  if (an.type === 'klein_corridor') {
    // Extended seamless cylindrical/octagonal corridor past both wrap seams so wrapping never hits an end-cap
    if (an.corridorPos && an.corridorHalfLen) {
      const dCorr = sdOctTube(
        x - an.corridorPos[0],
        y - an.corridorPos[1],
        z - an.corridorPos[2],
        'z',
        an.corridorRadius || 6.2,
        an.corridorHalfLen + 14.0
      );
      if (dCorr < cav) cav = dCorr;
    }
    return -cav;
  }

  if (an.type === 'escher_cube') {
    if (an.center && an.half) {
      const dCube = sdBox(
        x - an.center[0],
        y - an.center[1],
        z - an.center[2],
        an.half[0],
        an.half[1],
        an.half[2]
      );
      if (dCube < cav) cav = dCube;
    }
    return -cav;
  }

  return -1e9;
}

/**
 * Evaluate solid-obstacle overrides inside non-Euclidean spaces (e.g. monolith doorframe pillars,
 * keeping the doorway opening itself 100% clear so the ship flies cleanly through!).
 * Returns distance to solid obstacle (positive = clear of obstacle, negative = inside obstacle).
 */
function evalAnomalySolidObstacle(maze, p) {
  const an = maze && maze.anomaly;
  if (!an || an.type !== 'monolith_portal' || !an.doorPos) return 1e9;

  const checkFrame = (dp) => {
    const lx = p[0] - dp[0];
    const ly = p[1] - dp[1];
    const lz = p[2] - dp[2];
    const hw = an.doorHalf ? an.doorHalf[0] : 4.2;
    const hh = an.doorHalf ? an.doorHalf[1] : 5.4;
    const thick = an.doorHalfThick || 1.05;
    const postW = 1.25;
    // Left pillar, right pillar, and top lintel; center aperture [-hw, +hw] x [-hh, +hh] stays 100% open!
    const dLeft = sdBox(lx + (hw + postW), ly, lz, postW, hh + postW, thick);
    const dRight = sdBox(lx - (hw + postW), ly, lz, postW, hh + postW, thick);
    const dTop = sdBox(lx, ly - (hh + postW), lz, hw + postW * 2, postW, thick);
    return Math.min(dLeft, Math.min(dRight, dTop));
  };

  let dObs = checkFrame(an.doorPos);
  if (an.returnDoorPos) {
    dObs = Math.min(dObs, checkFrame(an.returnDoorPos));
  }
  return dObs;
}

/**
 * Unified non-Euclidean SDF wrapper around base evalTreeMazeSDF.
 * Positive inside navigable open space, negative inside solid rock/bulkheads.
 */
export function evalNonEuclideanSDF(maze, p, runtimeState = null, baseEvalFn = null) {
  let dBase = -1e9;
  if (typeof baseEvalFn === 'function') {
    dBase = baseEvalFn(maze, p);
  } else {
    const x = p[0], y = p[1], z = p[2];
    let cav = 1e9;
    for (let i = 0; i < maze.rooms.length; i++) {
      const rm = maze.rooms[i];
      const d = sdBox(x - rm.pos[0], y - rm.pos[1], z - rm.pos[2], rm.half[0], rm.half[1], rm.half[2]);
      if (d < cav) cav = d;
    }
    for (let i = 0; i < maze.tunnels.length; i++) {
      const t = maze.tunnels[i];
      const d = sdOctTube(x - t.pos[0], y - t.pos[1], z - t.pos[2], t.axis, t.radius, t.halfLen);
      if (d < cav) cav = d;
    }
    dBase = -cav;
  }

  const dExtra = evalAnomalyExtraSDF(maze, p, runtimeState);
  let dOpen = Math.max(dBase, dExtra);

  // Subtract freestanding monolith doorframe posts (leaving center portal aperture open!)
  const dObs = evalAnomalySolidObstacle(maze, p);
  if (dObs < dOpen) dOpen = dObs;

  return dOpen;
}

export function evalNonEuclideanNormal(maze, p, runtimeState = null, baseEvalFn = null) {
  const e = 0.08;
  const dx = evalNonEuclideanSDF(maze, [p[0] + e, p[1], p[2]], runtimeState, baseEvalFn) - evalNonEuclideanSDF(maze, [p[0] - e, p[1], p[2]], runtimeState, baseEvalFn);
  const dy = evalNonEuclideanSDF(maze, [p[0], p[1] + e, p[2]], runtimeState, baseEvalFn) - evalNonEuclideanSDF(maze, [p[0], p[1] - e, p[2]], runtimeState, baseEvalFn);
  const dz = evalNonEuclideanSDF(maze, [p[0], p[1], p[2] + e], runtimeState, baseEvalFn) - evalNonEuclideanSDF(maze, [p[0], p[1], p[2] - e], runtimeState, baseEvalFn);
  const l = Math.hypot(dx, dy, dz) || 1;
  return [dx / l, dy / l, dz / l];
}

/**
 * Non-Euclidean collision resolver with smooth wall sliding.
 */
export function resolveNonEuclideanCollision(maze, pos, vel, dt, shipRadius = 1.45, runtimeState = null, baseEvalFn = null) {
  const nextPos = [pos[0] + vel[0] * dt, pos[1] + vel[1] * dt, pos[2] + vel[2] * dt];
  const dWall = evalNonEuclideanSDF(maze, nextPos, runtimeState, baseEvalFn);
  if (dWall >= shipRadius) {
    return { pos: nextPos, vel, hitWall: false, impactSpeed: 0 };
  }
  const n = evalNonEuclideanNormal(maze, nextPos, runtimeState, baseEvalFn);
  const pen = shipRadius - dWall;
  const pushed = [
    nextPos[0] + n[0] * (pen + 0.02),
    nextPos[1] + n[1] * (pen + 0.02),
    nextPos[2] + n[2] * (pen + 0.02)
  ];
  const vn = vel[0] * n[0] + vel[1] * n[1] + vel[2] * n[2];
  let outVel = vel;
  let impactSpeed = 0;
  if (vn < 0) {
    impactSpeed = Math.abs(vn);
    outVel = [
      vel[0] - n[0] * vn * 1.35,
      vel[1] - n[1] * vn * 1.35,
      vel[2] - n[2] * vn * 1.35
    ];
  }
  return { pos: pushed, vel: outVel, hitWall: true, impactSpeed };
}

/**
 * Floor 2: 5-Corner Square step.
 * Tracks corner-to-corner transitions around a 2x2 ring; every 90-degree turn advances sectorPhase mod 5.
 * On sectorPhase === 4 (after 4 turns in the same direction), unlocks the BAY 05 breach housing the Seal!
 */
export function stepFiveCornerAnomaly(anomaly, st, pos) {
  if (!anomaly || anomaly.type !== 'five_corner' || !Array.isArray(anomaly.corners) || anomaly.corners.length !== 4) {
    return { seamCrossed: false, intensity: 0 };
  }
  // Find which corner cell the player is clearly inside (within 13.5u of corner center)
  let curIdx = -1;
  let bestD = 13.5;
  for (let i = 0; i < 4; i++) {
    const c = anomaly.corners[i].pos;
    const d = Math.hypot(pos[0] - c[0], pos[1] - c[1], pos[2] - c[2]);
    if (d < bestD) { bestD = d; curIdx = i; }
  }
  if (curIdx === -1) return { seamCrossed: false, intensity: 0 };

  if (st.lastCornerIdx === -1) {
    st.lastCornerIdx = curIdx;
    return { seamCrossed: false, intensity: 0 };
  }
  if (curIdx === st.lastCornerIdx) return { seamCrossed: false, intensity: 0 };

  // Determine signed clockwise (+1) or counter-clockwise (-1) transition between adjacent corners
  const diff = (curIdx - st.lastCornerIdx + 4) % 4;
  st.lastCornerIdx = curIdx;
  if (diff !== 1 && diff !== 3) return { seamCrossed: false, intensity: 0 };

  const stepDir = diff === 1 ? 1 : -1;
  st.turnCount += stepDir;
  st.sectorPhase = ((st.sectorPhase + stepDir) % 5 + 5) % 5;
  st.loopCount = Math.floor(Math.abs(st.turnCount) / 4);

  let intensity = 0.65;
  if (st.sectorPhase === 4 && !st.unlockedBay5) {
    st.unlockedBay5 = true;
    intensity = 1.0;
  }
  if (st.loopCount >= 2 && !st.unlockedBay5) {
    st.hintActive = true;
    st.hintText = 'ANOMALY HINT // MAKE 4 CONTINUOUS TURNS AROUND THE RING TO BREACH BAY 05';
  } else if (st.unlockedBay5) {
    st.hintActive = false;
    st.hintText = 'BAY 05 BREACH OPEN // SHATTER FLOOR 2 SEAL';
  }
  st.seamFlash = 1.0;
  st.seamCrossCount++;
  return { seamCrossed: true, intensity };
}

/**
 * Floor 3: Bigger-on-the-Inside Monolith signed plane-crossing detector.
 * Front face ONLY: flying around the back of the 2m monolith does nothing!
 * Crossing front face teleports pos and active bolts by +portalOffset into the hidden +5000X vault.
 * Crossing the matching return doorway inside the vault teleports cleanly back out.
 */
export function stepMonolithPortalAnomaly(anomaly, st, prevPos, pos, bolts = [], dt = 0.016) {
  if (!anomaly || anomaly.type !== 'monolith_portal' || !anomaly.doorPos) {
    return { pos, seamCrossed: false, intensity: 0 };
  }
  if (st.portalCooldown > 0) {
    st.portalCooldown = Math.max(0, st.portalCooldown - dt);
    return { pos, seamCrossed: false, intensity: 0 };
  }

  const hw = anomaly.doorHalf ? anomaly.doorHalf[0] : 4.2;
  const hh = anomaly.doorHalf ? anomaly.doorHalf[1] : 5.4;
  const off = anomaly.portalOffset || [MONOLITH_VAULT_OFFSET_X, 0, 0];

  const checkCrossing = (doorPos, normalZ) => {
    const prevDz = (prevPos[2] - doorPos[2]) * normalZ;
    const curDz = (pos[2] - doorPos[2]) * normalZ;
    // Must cross strictly from front side (> 0) to back side (<= 0) within doorway opening
    if (prevDz > 0 && curDz <= 0) {
      const t = prevDz / Math.max(1e-6, prevDz - curDz);
      const hitX = prevPos[0] + (pos[0] - prevPos[0]) * t;
      const hitY = prevPos[1] + (pos[1] - prevPos[1]) * t;
      if (Math.abs(hitX - doorPos[0]) <= hw && Math.abs(hitY - doorPos[1]) <= hh) {
        return true;
      }
    }
    return false;
  };

  if (!st.inVault) {
    // Outer ossuary monolith doorway faces +Z (fly -Z through front face to enter cathedral vault)
    if (checkCrossing(anomaly.doorPos, 1)) {
      const nextPos = [pos[0] + off[0], pos[1] + off[1], pos[2] + off[2] + (anomaly.returnDoorPos[2] - anomaly.doorPos[2]) - 0.6];
      const dzShift = nextPos[2] - pos[2];
      for (let i = 0; i < bolts.length; i++) {
        const b = bolts[i];
        if (!b || !b.pos) continue;
        b.pos = [b.pos[0] + off[0], b.pos[1] + off[1], b.pos[2] + dzShift];
      }
      st.inVault = true;
      st.portalCooldown = 0.25;
      st.seamFlash = 1.0;
      st.seamCrossCount++;
      st.hintText = 'OSSUARY VAULT INTERIOR // SHATTER SEAL & EXIT THROUGH MONOLITH';
      return { pos: nextPos, seamCrossed: true, intensity: 1.0 };
    }
  } else if (anomaly.returnDoorPos) {
    // Inner vault return doorway faces -Z (fly +Z through front face to return to ossuary chamber)
    if (checkCrossing(anomaly.returnDoorPos, -1)) {
      const nextPos = [pos[0] - off[0], pos[1] - off[1], anomaly.doorPos[2] + 0.8];
      const dzShift = nextPos[2] - pos[2];
      for (let i = 0; i < bolts.length; i++) {
        const b = bolts[i];
        if (!b || !b.pos) continue;
        b.pos = [b.pos[0] - off[0], b.pos[1] - off[1], b.pos[2] + dzShift];
      }
      st.inVault = false;
      st.portalCooldown = 0.25;
      st.loopCount++;
      st.seamFlash = 1.0;
      st.seamCrossCount++;
      if (st.loopCount >= 2) {
        st.hintActive = true;
        st.hintText = 'ANOMALY HINT // FLY THROUGH THE FRONT FACE OF THE MONOLITH';
      }
      return { pos: nextPos, seamCrossed: true, intensity: 0.9 };
    }
  }

  return { pos, seamCrossed: false, intensity: 0 };
}

/**
 * Floor 4: Parity-Flip Klein Corridor wrap & 180-degree inversion step.
 * Wraps z seamlessly across [zEnd, zStart] (length L = 96), toggles parity ^= 1 without mutating
 * the player's 6-DOF basis, and transforms active bolts through the same wrap + 180-deg roll so
 * the player literally flies up behind their own upside-down plasma contrails!
 */
export function stepKleinCorridorAnomaly(anomaly, st, pos, basis, bolts = [], sealAlive = true) {
  if (!anomaly || anomaly.type !== 'klein_corridor') {
    return { pos, seamCrossed: false, intensity: 0, portalReady: !sealAlive };
  }

  const [cx, cy] = anomaly.centerXY;
  const zStart = anomaly.zStart;
  const zEnd = anomaly.zEnd;
  const L = anomaly.length || KLEIN_CORRIDOR_LEN;
  const rad = (anomaly.corridorRadius || 6.2) + 2.5;
  const insideXY = Math.hypot(pos[0] - cx, pos[1] - cy) <= rad;

  if (insideXY && pos[2] < zStart - 4.0 && pos[2] > zEnd + 4.0) {
    st.enteredKlein = true;
  }

  // Check if player has deliberately rolled 180 degrees inverted to match parity === 1
  const isShipInverted = Boolean(basis && basis.up && basis.up[1] < -0.75);
  if (st.parity === 1 && isShipInverted) {
    st.invertedUnlocked = true;
  }
  // Anti-frustration guardrail: after 2 full loops on parity === 1, allow escape smoothly with guide cable
  if (st.loopCount >= 2 && !st.invertedUnlocked) {
    st.hintActive = true;
    st.hintText = 'ANOMALY HINT // ROLL 180° INVERTED [Q/E] IN THE KLEIN CORRIDOR TO ALIGN PORTAL';
  } else if (st.parity === 1 && !st.invertedUnlocked) {
    st.hintText = 'KLEIN PARITY INVERTED // ROLL 180° [Q/E] TO LOCK FLOOR 4 PORTAL';
  } else if (st.invertedUnlocked) {
    st.hintActive = false;
    st.hintText = 'KLEIN ORIENTATION MATCHED // WARP PORTAL MATERIALIZED';
  }

  st.portalRevealed = st.parity === 1 && (st.invertedUnlocked || st.loopCount >= 3);
  const portalReady = !sealAlive && st.portalRevealed;

  // Seamless wrap when crossing far seam (z < zEnd) while portal isn't yet unlocked/ready to enter
  let outPos = pos;
  let seamCrossed = false;
  let intensity = 0;

  if (insideXY && pos[2] < zEnd && !portalReady) {
    outPos = [pos[0], pos[1], pos[2] + L];
    st.parity ^= 1;
    st.loopCount++;
    st.seamFlash = 1.0;
    st.seamCrossCount++;
    seamCrossed = true;
    intensity = 0.95;

    // Transform active plasma bolts/trails through the same wrap + 180-deg parity flip around corridor axis!
    for (let i = 0; i < bolts.length; i++) {
      const b = bolts[i];
      if (!b || !b.pos) continue;
      if (Math.hypot(b.pos[0] - cx, b.pos[1] - cy) <= rad + 4 && b.pos[2] <= zStart + 8 && b.pos[2] >= zEnd - 8) {
        const rx = b.pos[0] - cx;
        const ry = b.pos[1] - cy;
        let nz = b.pos[2] + L;
        if (nz > zStart) nz -= L;
        b.pos = [cx - rx, cy - ry, nz];
        if (b.vel) {
          b.vel = [-b.vel[0], -b.vel[1], b.vel[2]];
        }
      }
    }
  }

  return { pos: outPos, seamCrossed, intensity, portalReady };
}

/**
 * Floor 5: Compute phased non-Euclidean horizon bend for PROC_SURF_VS.
 * Phase 1: 0.0 -> Phase 2: 0.0008 -> Phase 3: 0.0016 -> Portal stabilized (boss dead): snaps back to 0.0.
 */
export function computeEscherHorizonBend(st, bossPhase = 1, bossAlive = true, dt = 0.016) {
  let target = 0.0;
  if (bossAlive) {
    if (bossPhase >= 3) target = 0.0016;
    else if (bossPhase === 2) target = 0.0008;
    else target = 0.0;
  }
  const rate = bossAlive ? 2.2 : 6.0;
  st.horizonBend += (target - st.horizonBend) * Math.min(1, dt * rate);
  if (!bossAlive && Math.abs(st.horizonBend) < 1e-5) st.horizonBend = 0.0;
  return st.horizonBend;
}

/**
 * Unified per-frame non-Euclidean anomaly orchestrator called from area51DescentEngine.js.
 */
export function stepNonEuclideanAnomaly({
  maze,
  anomalyState,
  prevPos,
  pos,
  basis,
  bolts = [],
  sealAlive = true,
  bossPhase = 1,
  bossAlive = true,
  dt = 0.016
}) {
  if (!maze || !maze.anomaly || !anomalyState || maze.anomaly.type === 'none') {
    return { pos, seamCrossed: false, intensity: 0, portalReady: !sealAlive, horizonBend: 0.0 };
  }

  // Decay seam flash over 0.35s
  if (anomalyState.seamFlash > 0) {
    anomalyState.seamFlash = Math.max(0, anomalyState.seamFlash - dt / 0.35);
  }

  const an = maze.anomaly;
  if (an.type === 'five_corner') {
    const res = stepFiveCornerAnomaly(an, anomalyState, pos);
    return { pos, seamCrossed: res.seamCrossed, intensity: res.intensity, portalReady: !sealAlive, horizonBend: 0.0 };
  }
  if (an.type === 'monolith_portal') {
    const res = stepMonolithPortalAnomaly(an, anomalyState, prevPos, pos, bolts, dt);
    return { pos: res.pos, seamCrossed: res.seamCrossed, intensity: res.intensity, portalReady: !sealAlive, horizonBend: 0.0 };
  }
  if (an.type === 'klein_corridor') {
    const res = stepKleinCorridorAnomaly(an, anomalyState, pos, basis, bolts, sealAlive);
    return { pos: res.pos, seamCrossed: res.seamCrossed, intensity: res.intensity, portalReady: res.portalReady, horizonBend: 0.0 };
  }
  if (an.type === 'escher_cube') {
    const hb = computeEscherHorizonBend(anomalyState, bossPhase, bossAlive, dt);
    return { pos, seamCrossed: false, intensity: 0, portalReady: !bossAlive, horizonBend: hb };
  }
  return { pos, seamCrossed: false, intensity: 0, portalReady: !sealAlive, horizonBend: 0.0 };
}
