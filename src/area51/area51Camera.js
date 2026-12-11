// Coronado Cowboys: Pure-JS 6-DOF 3rd-Person Camera, SDF Wall-Pull & Aim Convergence Engine
// ZERO Three.js imports so Node unit tests run fast without DOM/WebGL.

import { v3 } from './area51MazeGenerator.js';
import {
  DEFAULT_AREA51_CONTROLS,
  normalizeArea51Controls,
  clampChaseDist,
  clampChaseHeight,
  clampCamStiffness,
  clampCamFov
} from './area51Controls.js';

export const CAMERA_MODES = Object.freeze({
  FIRST_PERSON: 'first_person',
  CHASE: 'third_person_chase',
  WIDE: 'third_person_wide',
  ORBIT: 'third_person_orbit'
});

export const CAMERA_PRESETS = Object.freeze({
  [CAMERA_MODES.FIRST_PERSON]: Object.freeze({
    distScale: 0.0,
    heightScale: 0.0,
    lookAheadDist: 16.0,
    lookAheadUp: 0.0,
    fovOffset: 0.0,
    velLagScale: 0.0,
    stiffnessScale: 1.0
  }),
  [CAMERA_MODES.CHASE]: Object.freeze({
    distScale: 1.0,
    heightScale: 1.0,
    lookAheadDist: 14.0,
    lookAheadUp: 0.35,
    fovOffset: 0.0,
    velLagScale: 0.055,
    stiffnessScale: 1.0
  }),
  [CAMERA_MODES.WIDE]: Object.freeze({
    distScale: 1.38,
    heightScale: 1.22,
    lookAheadDist: 16.5,
    lookAheadUp: 0.45,
    fovOffset: 4.0,
    velLagScale: 0.07,
    stiffnessScale: 0.88
  }),
  [CAMERA_MODES.ORBIT]: Object.freeze({
    distScale: 1.15,
    heightScale: 0.35,
    lookAheadDist: 0.0,
    lookAheadUp: 0.0,
    fovOffset: 0.0,
    velLagScale: 0.0,
    stiffnessScale: 1.0,
    idleYawSpeed: 0.32,
    minDist: 3.5,
    maxDist: 18.0,
    minPitch: -1.15,
    maxPitch: 1.15
  })
});

function clamp(val, lo, hi) {
  return val < lo ? lo : (val > hi ? hi : val);
}

function vLerp(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t
  ];
}

function safeVec3(v, fallback) {
  if (!Array.isArray(v) || v.length < 3) return [fallback[0], fallback[1], fallback[2]];
  const x = Number.isFinite(v[0]) ? v[0] : fallback[0];
  const y = Number.isFinite(v[1]) ? v[1] : fallback[1];
  const z = Number.isFinite(v[2]) ? v[2] : fallback[2];
  return [x, y, z];
}

function safeNorm(v, fallback) {
  const sv = safeVec3(v, fallback);
  const len = Math.hypot(sv[0], sv[1], sv[2]);
  if (len < 1e-6) return [fallback[0], fallback[1], fallback[2]];
  return [sv[0] / len, sv[1] / len, sv[2] / len];
}

function sanitizeBasis(basis) {
  const fwd = safeNorm(basis?.fwd, [0, 0, -1]);
  const rawUp = safeNorm(basis?.up, [0, 1, 0]);
  let right = v3.cross(fwd, rawUp);
  if (v3.len(right) < 1e-5) {
    const altUp = Math.abs(fwd[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    right = v3.cross(fwd, altUp);
  }
  right = v3.norm(right);
  const up = v3.norm(v3.cross(right, fwd));
  return { fwd, right, up };
}

function buildOrthonormalCameraBasis(viewFwd, preferredUp, fallbackUp = [0, 1, 0]) {
  const fwd = safeNorm(viewFwd, [0, 0, -1]);
  let right = v3.cross(fwd, preferredUp);
  if (v3.len(right) < 1e-5) {
    right = v3.cross(fwd, fallbackUp);
  }
  if (v3.len(right) < 1e-5) {
    const axis = Math.abs(fwd[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    right = v3.cross(fwd, axis);
  }
  right = v3.norm(right);
  const up = v3.norm(v3.cross(right, fwd));
  return { fwd, right, up };
}

function clampVecLen(v, maxLen) {
  const l = v3.len(v);
  if (l <= maxLen || l < 1e-6) return [v[0], v[1], v[2]];
  const s = maxLen / l;
  return [v[0] * s, v[1] * s, v[2] * s];
}

/**
 * Create mutable runtime state for the Area 51 6-DOF / 3rd-person camera controller.
 */
export function createCameraState(initialPos = [0, 0, 0], initialBasis = null) {
  const pos = safeVec3(initialPos, [0, 0, 0]);
  const basis = sanitizeBasis(initialBasis);
  return {
    pos,
    lookAt: v3.add(pos, v3.scale(basis.fwd, 14.0)),
    up: [...basis.up],
    right: [...basis.right],
    fwd: [...basis.fwd],
    currentDist: DEFAULT_AREA51_CONTROLS.chaseDist,
    currentFov: DEFAULT_AREA51_CONTROLS.camFov,
    orbitYaw: 0,
    orbitPitch: 0.22,
    orbitZoomOffset: 0,
    velLag: [0, 0, 0],
    initialized: false,
    _wallLimit: Infinity
  };
}

/**
 * Raymarch from `origin` (shipPos) toward `desiredPos` against an open-air-positive SDF
 * (`sdfFn(p) > 0` in open air, `< 0` inside solid rock). Pulls the camera smoothly inward
 * with 4-step binary refinement whenever `sdfFn(p) < wallMargin`.
 */
export function resolveCameraSdfWallPull(origin, desiredPos, sdfFn, wallMargin = 0.85, steps = 20) {
  const orig = safeVec3(origin, [0, 0, 0]);
  const dest = safeVec3(desiredPos, orig);
  if (typeof sdfFn !== 'function') {
    return { pos: dest, clampedFrac: 1.0, hitWall: false };
  }

  const delta = v3.sub(dest, orig);
  const totalDist = v3.len(delta);
  if (totalDist < 1e-5) {
    return { pos: dest, clampedFrac: 1.0, hitWall: false };
  }

  const nSteps = Math.max(4, Math.floor(Number.isFinite(steps) ? steps : 20));
  const margin = Number.isFinite(wallMargin) ? Math.max(0.05, wallMargin) : 0.85;
  const sampleAt = (t) => [
    orig[0] + delta[0] * t,
    orig[1] + delta[1] * t,
    orig[2] + delta[2] * t
  ];

  let prevSafeT = 0;
  for (let i = 1; i <= nSteps; i++) {
    const t = i / nSteps;
    const p = sampleAt(t);
    const d = sdfFn(p);
    if (!Number.isFinite(d) || d < margin) {
      let lo = prevSafeT;
      let hi = t;
      for (let b = 0; b < 4; b++) {
        const mid = 0.5 * (lo + hi);
        const dm = sdfFn(sampleAt(mid));
        if (Number.isFinite(dm) && dm >= margin) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      return {
        pos: sampleAt(lo),
        clampedFrac: lo,
        hitWall: true
      };
    }
    prevSafeT = t;
  }

  return { pos: dest, clampedFrac: 1.0, hitWall: false };
}

/**
 * Compute desired camera up vector honoring `camRollLock` without gimbal flip near vertical flight.
 */
function computeDesiredUp(viewFwd, shipBasis, camRollLock) {
  const dotSU = v3.dot(shipBasis.up, viewFwd);
  const projShipUp = v3.sub(shipBasis.up, v3.scale(viewFwd, dotSU));
  const safeShipUp = v3.len(projShipUp) > 1e-5
    ? v3.norm(projShipUp)
    : buildOrthonormalCameraBasis(viewFwd, shipBasis.up).up;

  if (!camRollLock) {
    return safeShipUp;
  }

  const maxAbsY = Math.max(Math.abs(viewFwd[1]), Math.abs(shipBasis.fwd[1]));
  // Smoothly release world-up horizon lock as flight approaches vertical (|fwd.y| > 0.88 -> smooth fallback)
  const tVert = clamp((maxAbsY - 0.72) / (0.92 - 0.72), 0, 1);
  const vertFallback = tVert * tVert * (3 - 2 * tVert);
  const lockWeight = 1.0 - vertFallback;

  if (lockWeight <= 1e-4) {
    return safeShipUp;
  }

  const projWorldUp = [
    -viewFwd[0] * viewFwd[1],
    1.0 - viewFwd[1] * viewFwd[1],
    -viewFwd[2] * viewFwd[1]
  ];
  const projLen = v3.len(projWorldUp);
  if (projLen < 1e-4) {
    return safeShipUp;
  }
  const normWorldUp = v3.scale(projWorldUp, 1 / projLen);

  if (lockWeight >= 0.999) {
    return normWorldUp;
  }

  const blended = [
    safeShipUp[0] * (1 - lockWeight) + normWorldUp[0] * lockWeight,
    safeShipUp[1] * (1 - lockWeight) + normWorldUp[1] * lockWeight,
    safeShipUp[2] * (1 - lockWeight) + normWorldUp[2] * lockWeight
  ];
  if (v3.len(blended) < 1e-4) {
    return safeShipUp;
  }
  return v3.norm(blended);
}

function updateWallPullLimit(state, wallHit, safeDist, desiredFullDist, wasInitialized, effStiffness, safeDt) {
  if (typeof state._wallLimit !== 'number' || Number.isNaN(state._wallLimit)) {
    state._wallLimit = Infinity;
  }
  if (!wasInitialized) {
    state._wallLimit = wallHit ? safeDist : Infinity;
    return Math.min(safeDist, state._wallLimit);
  }
  if (wallHit) {
    if (safeDist < state._wallLimit) {
      // Pull inward IMMEDIATELY when wall is closer than current distance
      state._wallLimit = safeDist;
    } else {
      // Wall moved slightly away: ease smoothly outward toward safeDist
      const relaxRate = Math.max(4.5, Math.min(effStiffness * 0.72, 9.0));
      const relaxAlpha = 1 - Math.exp(-relaxRate * safeDt);
      state._wallLimit += (safeDist - state._wallLimit) * relaxAlpha;
    }
  } else if (Number.isFinite(state._wallLimit)) {
    // Left tight tunnel: ease smoothly back out toward open chase distance
    const targetLimit = Math.max(safeDist, desiredFullDist);
    const relaxRate = Math.max(4.5, Math.min(effStiffness * 0.72, 9.0));
    const relaxAlpha = 1 - Math.exp(-relaxRate * safeDt);
    state._wallLimit += (targetLimit - state._wallLimit) * relaxAlpha;
    if (Math.abs(targetLimit - state._wallLimit) < 0.02) {
      state._wallLimit = Infinity;
    }
  }
  return Math.min(safeDist, state._wallLimit);
}

/**
 * Step the Area 51 camera controller across First-Person, 3rd-Person Chase, 3rd-Person Wide,
 * and 3rd-Person Orbit modes with SDF tunnel wall-pull, velocity lag, horizon leveling, and speed FOV kick.
 */
export function stepThirdPersonCamera({
  camState,
  shipPos,
  shipVel = [0, 0, 0],
  shipBasis,
  prefs = DEFAULT_AREA51_CONTROLS,
  dt = 0.016,
  sdfFn = null,
  orbitDelta = null
} = {}) {
  const state = camState || createCameraState(shipPos, shipBasis);
  const pos = safeVec3(shipPos, [0, 0, 0]);
  const vel = safeVec3(shipVel, [0, 0, 0]);
  const basis = sanitizeBasis(shipBasis);
  const cleanPrefs = normalizeArea51Controls(prefs);
  const safeDt = Number.isFinite(dt) ? clamp(dt, 0, 0.1) : 0.016;
  const mode = cleanPrefs.cameraMode;
  const preset = CAMERA_PRESETS[mode] || CAMERA_PRESETS[CAMERA_MODES.CHASE];

  const baseFov = clampCamFov(cleanPrefs.camFov);
  const fwdSpeed = Math.max(0, v3.dot(vel, basis.fwd));
  const speedFrac = clamp(fwdSpeed / 18.0, 0, 1);
  const fovKick = cleanPrefs.speedFovKick ? 8.5 * Math.pow(speedFrac, 1.2) : 0.0;
  const targetFov = baseFov + preset.fovOffset + fovKick;
  const fovAlpha = !state.initialized ? 1.0 : (1 - Math.exp(-8.0 * safeDt));
  state.currentFov = !state.initialized
    ? targetFov
    : state.currentFov + (targetFov - state.currentFov) * fovAlpha;

  // Mode 1: First-Person Cockpit (snap cleanly to shipPos and shipBasis)
  if (mode === CAMERA_MODES.FIRST_PERSON) {
    const lookAt = v3.add(pos, v3.scale(basis.fwd, preset.lookAheadDist));
    state.pos = [...pos];
    state.lookAt = [...lookAt];
    state.fwd = [...basis.fwd];
    state.right = [...basis.right];
    state.up = [...basis.up];
    state.currentDist = 0;
    state.velLag = [0, 0, 0];
    state._wallLimit = Infinity;
    state.initialized = true;
    return {
      pos: [...pos],
      lookAt: [...lookAt],
      up: [...basis.up],
      right: [...basis.right],
      fwd: [...basis.fwd],
      fov: state.currentFov,
      wallPullFrac: 1.0,
      isThirdPerson: false
    };
  }

  const baseDist = clampChaseDist(cleanPrefs.chaseDist);
  const baseHeight = clampChaseHeight(cleanPrefs.chaseHeight);
  const baseStiffness = clampCamStiffness(cleanPrefs.camStiffness);
  const effStiffness = baseStiffness * preset.stiffnessScale;
  const wasInitialized = Boolean(state.initialized);
  const WALL_MARGIN = 0.90;

  // Mode 4: 3rd-Person Orbit (interactive or gentle idle showcase orbit around shipPos)
  if (mode === CAMERA_MODES.ORBIT) {
    const dYaw = orbitDelta && Number.isFinite(orbitDelta.dYaw) ? orbitDelta.dYaw : 0;
    const dPitch = orbitDelta && Number.isFinite(orbitDelta.dPitch) ? orbitDelta.dPitch : 0;
    const dZoom = orbitDelta && Number.isFinite(orbitDelta.dZoom) ? orbitDelta.dZoom : 0;
    if (Math.abs(dYaw) > 1e-6) {
      state.orbitYaw += dYaw;
    } else {
      state.orbitYaw += preset.idleYawSpeed * safeDt;
    }
    state.orbitPitch = clamp(state.orbitPitch + dPitch, preset.minPitch, preset.maxPitch);
    if (!Number.isFinite(state.orbitZoomOffset)) state.orbitZoomOffset = 0;
    const targetDist = clamp(
      baseDist * preset.distScale + state.orbitZoomOffset + dZoom,
      preset.minDist,
      preset.maxDist
    );
    state.orbitZoomOffset = targetDist - baseDist * preset.distScale;

    const cp = Math.cos(state.orbitPitch);
    const sp = Math.sin(state.orbitPitch);
    const sy = Math.sin(state.orbitYaw);
    const cy = Math.cos(state.orbitYaw);
    const desiredPos = [
      pos[0] + sy * cp * targetDist,
      pos[1] + sp * targetDist,
      pos[2] + cy * cp * targetDist
    ];

    const posAlpha = !wasInitialized ? 1.0 : (1 - Math.exp(-effStiffness * safeDt));
    const dampedDesiredPos = !wasInitialized ? desiredPos : vLerp(state.pos, desiredPos, posAlpha);

    const rayVec = v3.sub(dampedDesiredPos, pos);
    const rayDist = v3.len(rayVec);
    const rayDir = rayDist > 1e-5 ? v3.scale(rayVec, 1 / rayDist) : [sy * cp, sp, cy * cp];
    const wallRes = resolveCameraSdfWallPull(pos, dampedDesiredPos, sdfFn, WALL_MARGIN, 20);
    const safeDist = rayDist * wallRes.clampedFrac;

    let finalDist = updateWallPullLimit(state, wallRes.hitWall, safeDist, targetDist, wasInitialized, effStiffness, safeDt);
    let finalPos = rayDist > 1e-5 ? v3.add(pos, v3.scale(rayDir, finalDist)) : [...pos];
    if (typeof sdfFn === 'function' && finalDist > 1e-4) {
      const checkD = sdfFn(finalPos);
      if (!Number.isFinite(checkD) || checkD < WALL_MARGIN) {
        const rePull = resolveCameraSdfWallPull(pos, finalPos, sdfFn, WALL_MARGIN, 8);
        finalPos = rePull.pos;
        finalDist = v3.len(v3.sub(finalPos, pos));
        state._wallLimit = Math.min(state._wallLimit, finalDist);
      }
    }

    const lookAt = [...pos];
    const toTarget = v3.sub(lookAt, finalPos);
    const viewFwd = v3.len(toTarget) > 1e-5 ? v3.norm(toTarget) : [...basis.fwd];
    const camBasis = buildOrthonormalCameraBasis(viewFwd, [0, 1, 0], basis.up);
    const wallPullFrac = rayDist > 1e-5 ? clamp(finalDist / rayDist, 0, 1) : 1.0;

    state.pos = [...finalPos];
    state.lookAt = [...lookAt];
    state.fwd = [...camBasis.fwd];
    state.right = [...camBasis.right];
    state.up = [...camBasis.up];
    state.currentDist = finalDist;
    state.velLag = [0, 0, 0];
    state.initialized = true;

    return {
      pos: [...finalPos],
      lookAt: [...lookAt],
      up: [...camBasis.up],
      right: [...camBasis.right],
      fwd: [...camBasis.fwd],
      fov: state.currentFov,
      wallPullFrac,
      isThirdPerson: true
    };
  }

  // Modes 2 & 3: 3rd-Person Chase and 3rd-Person Wide
  const effDist = baseDist * preset.distScale;
  const effHeight = baseHeight * preset.heightScale;

  // Critically-damped exponential velocity lag: acceleration lets saucer surge forward; braking pulls back gently
  const maxLag = effDist * 0.24;
  const targetLag = clampVecLen(v3.scale(vel, preset.velLagScale), maxLag);
  const lagRate = Math.max(3.5, Math.min(effStiffness * 0.55, 7.5));
  const lagAlpha = !wasInitialized ? 1.0 : (1 - Math.exp(-lagRate * safeDt));
  state.velLag = !wasInitialized
    ? targetLag
    : vLerp(safeVec3(state.velLag, [0, 0, 0]), targetLag, lagAlpha);

  const desiredPos = [
    pos[0] - basis.fwd[0] * effDist + basis.up[0] * effHeight - state.velLag[0],
    pos[1] - basis.fwd[1] * effDist + basis.up[1] * effHeight - state.velLag[1],
    pos[2] - basis.fwd[2] * effDist + basis.up[2] * effHeight - state.velLag[2]
  ];
  const desiredFullDist = v3.len(v3.sub(desiredPos, pos));

  const posAlpha = !wasInitialized ? 1.0 : (1 - Math.exp(-effStiffness * safeDt));
  const dampedDesiredPos = !wasInitialized ? desiredPos : vLerp(state.pos, desiredPos, posAlpha);

  const rayVec = v3.sub(dampedDesiredPos, pos);
  const rayDist = v3.len(rayVec);
  const rayDir = rayDist > 1e-5 ? v3.scale(rayVec, 1 / rayDist) : v3.scale(basis.fwd, -1);
  const wallRes = resolveCameraSdfWallPull(pos, dampedDesiredPos, sdfFn, WALL_MARGIN, 20);
  const safeDist = rayDist * wallRes.clampedFrac;

  let finalDist = updateWallPullLimit(state, wallRes.hitWall, safeDist, desiredFullDist, wasInitialized, effStiffness, safeDt);
  let finalPos = rayDist > 1e-5 ? v3.add(pos, v3.scale(rayDir, finalDist)) : [...pos];
  if (typeof sdfFn === 'function' && finalDist > 1e-4) {
    const checkD = sdfFn(finalPos);
    if (!Number.isFinite(checkD) || checkD < WALL_MARGIN) {
      const rePull = resolveCameraSdfWallPull(pos, finalPos, sdfFn, WALL_MARGIN, 8);
      finalPos = rePull.pos;
      finalDist = v3.len(v3.sub(finalPos, pos));
      state._wallLimit = Math.min(state._wallLimit, finalDist);
    }
  }

  // Look slightly ahead & above saucer silhouette for crisp forward tunnel sightline
  const lookAt = [
    pos[0] + basis.fwd[0] * preset.lookAheadDist + basis.up[0] * preset.lookAheadUp,
    pos[1] + basis.fwd[1] * preset.lookAheadDist + basis.up[1] * preset.lookAheadUp,
    pos[2] + basis.fwd[2] * preset.lookAheadDist + basis.up[2] * preset.lookAheadUp
  ];

  const toLook = v3.sub(lookAt, finalPos);
  const viewFwd = v3.len(toLook) > 1e-5 ? v3.norm(toLook) : [...basis.fwd];
  const desiredUp = computeDesiredUp(viewFwd, basis, cleanPrefs.camRollLock);

  let dampedUp;
  if (!wasInitialized) {
    dampedUp = desiredUp;
  } else {
    let prevUp = safeNorm(state.up, desiredUp);
    if (v3.dot(prevUp, desiredUp) < -0.98) {
      // Break antipodal symmetry cleanly along ship right axis to guarantee zero NaN
      prevUp = safeNorm(v3.add(prevUp, v3.scale(basis.right, 0.2)), desiredUp);
    }
    const upAlpha = 1 - Math.exp(-effStiffness * safeDt);
    dampedUp = safeNorm(vLerp(prevUp, desiredUp, upAlpha), desiredUp);
  }

  const camBasis = buildOrthonormalCameraBasis(viewFwd, dampedUp, basis.up);
  const wallPullFrac = rayDist > 1e-5 ? clamp(finalDist / rayDist, 0, 1) : 1.0;

  state.pos = [...finalPos];
  state.lookAt = [...lookAt];
  state.fwd = [...camBasis.fwd];
  state.right = [...camBasis.right];
  state.up = [...camBasis.up];
  state.currentDist = finalDist;
  state.initialized = true;

  return {
    pos: [...finalPos],
    lookAt: [...lookAt],
    up: [...camBasis.up],
    right: [...camBasis.right],
    fwd: [...camBasis.fwd],
    fov: state.currentFov,
    wallPullFrac,
    isThirdPerson: true
  };
}

/**
 * Shift camera state atomically across Floor 3 Monolith Portal (+5000X) crossings
 * so the relative camera offset stays continuous with zero spring whip or single-frame glitch.
 */
export function applyCameraPortalOffset(camState, dx, dy, dz) {
  if (!camState) return camState;
  const ox = Number.isFinite(dx) ? dx : 0;
  const oy = Number.isFinite(dy) ? dy : 0;
  const oz = Number.isFinite(dz) ? dz : 0;
  if (Array.isArray(camState.pos)) {
    camState.pos = [camState.pos[0] + ox, camState.pos[1] + oy, camState.pos[2] + oz];
  }
  if (Array.isArray(camState.lookAt)) {
    camState.lookAt = [camState.lookAt[0] + ox, camState.lookAt[1] + oy, camState.lookAt[2] + oz];
  }
  return camState;
}

/**
 * Shift camera state seamlessly across Floor 4 Klein Corridor Z-wraps
 * without snapping or inverting the player's 6-DOF camera basis.
 */
export function applyCameraKleinWrap(camState, shipPosBefore, shipPosAfter, zDelta, parityFlipped = false) {
  if (!camState) return camState;
  const dz = Number.isFinite(zDelta)
    ? zDelta
    : (Array.isArray(shipPosBefore) && Array.isArray(shipPosAfter)
      ? (shipPosAfter[2] - shipPosBefore[2])
      : 0);
  const dx = (Array.isArray(shipPosBefore) && Array.isArray(shipPosAfter))
    ? (shipPosAfter[0] - shipPosBefore[0])
    : 0;
  const dy = (Array.isArray(shipPosBefore) && Array.isArray(shipPosAfter))
    ? (shipPosAfter[1] - shipPosBefore[1])
    : 0;
  if (Array.isArray(camState.pos)) {
    camState.pos = [camState.pos[0] + dx, camState.pos[1] + dy, camState.pos[2] + dz];
  }
  if (Array.isArray(camState.lookAt)) {
    camState.lookAt = [camState.lookAt[0] + dx, camState.lookAt[1] + dy, camState.lookAt[2] + dz];
  }
  // Keep camera basis continuous across Klein parity wrap (corridor rolls visually around the player)
  void parityFlipped;
  return camState;
}

/**
 * Cast a forward aim ray from `shipPos` along `shipBasis.fwd` up to `maxDist`, testing
 * optional enemy/boss/seal sphere targets (with gentle aim-assist radius tolerance) and
 * `sdfFn` wall impact (`d <= 0.35`). Used so chin-gun bolts converge accurately onto the
 * 3rd-person world crosshair.
 */
export function computeAimConvergencePoint({
  shipPos,
  shipBasis,
  maxDist = 90,
  sdfFn = null,
  targets = []
} = {}) {
  const origin = safeVec3(shipPos, [0, 0, 0]);
  const dir = safeNorm(shipBasis?.fwd, [0, 0, -1]);
  const limit = Math.max(1.0, Number.isFinite(maxDist) ? maxDist : 90);

  // 1. March SDF wall ray (positive open air, hit when d <= 0.35)
  let hitWall = false;
  let wallDist = limit;
  if (typeof sdfFn === 'function') {
    const wallThresh = 0.35;
    let prevT = 0.0;
    let t = Math.min(0.5, limit);
    for (let iter = 0; iter < 96; iter++) {
      const p = v3.add(origin, v3.scale(dir, t));
      const d = sdfFn(p);
      if (!Number.isFinite(d)) break;
      if (d <= wallThresh) {
        let lo = prevT;
        let hi = t;
        for (let b = 0; b < 4; b++) {
          const mid = 0.5 * (lo + hi);
          const dm = sdfFn(v3.add(origin, v3.scale(dir, mid)));
          if (Number.isFinite(dm) && dm > wallThresh) {
            lo = mid;
          } else {
            hi = mid;
          }
        }
        wallDist = hi;
        hitWall = true;
        break;
      }
      if (t >= limit) break;
      prevT = t;
      const step = Math.max(0.25, Math.min((d - wallThresh) * 0.75, 2.2));
      t = Math.min(limit, t + step);
    }
  }

  // 2. Check optional sphere targets in front of ship and not occluded by walls
  const maxCheckDist = hitWall ? wallDist : limit;
  let bestTargetPoint = null;
  let bestTargetHitT = Infinity;
  let bestTargetDist = Infinity;

  if (Array.isArray(targets)) {
    for (let i = 0; i < targets.length; i++) {
      const tgt = targets[i];
      if (!tgt || tgt.alive === false || tgt.active === false) continue;
      const rawPos = tgt.pos || tgt.center;
      if (!Array.isArray(rawPos) || rawPos.length < 3) continue;
      if (!Number.isFinite(rawPos[0]) || !Number.isFinite(rawPos[1]) || !Number.isFinite(rawPos[2])) continue;
      const tPos = [rawPos[0], rawPos[1], rawPos[2]];
      const toT = v3.sub(tPos, origin);
      const proj = v3.dot(toT, dir);
      if (proj <= 0.5 || proj > maxCheckDist + 4.0) continue;

      const baseR = Number.isFinite(tgt.radius) ? Math.max(0.25, tgt.radius) : 1.8;
      // Gentle aim-assist radius tolerance scaling slightly with distance
      const assistTol = Math.min(1.6, 0.45 + proj * 0.015);
      const effR = baseR + assistTol;
      const lenSq = v3.dot(toT, toT);
      const perpSq = Math.max(0, lenSq - proj * proj);
      if (perpSq > effR * effR) continue;

      const halfChord = Math.sqrt(Math.max(0, effR * effR - perpSq));
      const hitT = Math.max(0.5, proj - halfChord);
      if (hitT <= maxCheckDist && hitT < bestTargetHitT) {
        bestTargetHitT = hitT;
        bestTargetDist = Math.sqrt(lenSq);
        bestTargetPoint = [tPos[0], tPos[1], tPos[2]];
      }
    }
  }

  if (bestTargetPoint) {
    return {
      point: bestTargetPoint,
      dist: bestTargetDist,
      hitKind: 'target'
    };
  }

  if (hitWall) {
    return {
      point: v3.add(origin, v3.scale(dir, wallDist)),
      dist: wallDist,
      hitKind: 'wall'
    };
  }

  return {
    point: v3.add(origin, v3.scale(dir, limit)),
    dist: limit,
    hitKind: 'horizon'
  };
}
