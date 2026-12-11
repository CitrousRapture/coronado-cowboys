import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_AREA51_CONTROLS,
  CAMERA_MODE_ORDER,
  CAMERA_MODE_LABELS,
  clampChaseDist,
  clampChaseHeight,
  clampCamStiffness,
  clampCamFov,
  nextCameraMode,
  normalizeArea51Controls,
  loadArea51Controls,
  saveArea51Controls
} from '../src/area51/area51Controls.js';

import {
  CAMERA_MODES,
  CAMERA_PRESETS,
  createCameraState,
  resolveCameraSdfWallPull,
  stepThirdPersonCamera,
  applyCameraPortalOffset,
  applyCameraKleinWrap,
  computeAimConvergencePoint
} from '../src/area51/area51Camera.js';

import {
  v3,
  createBasis,
  rotateBasis6DOF,
  generateArea51Floor
} from '../src/area51/area51MazeGenerator.js';

function assertFiniteVec3(vec, label = 'vec3') {
  assert.ok(Array.isArray(vec) && vec.length === 3, `${label} should be length-3 array`);
  for (let i = 0; i < 3; i++) {
    assert.ok(Number.isFinite(vec[i]), `${label}[${i}] must be finite, got ${vec[i]}`);
  }
}

function assertOrthonormal(out, label = 'camera basis') {
  assertFiniteVec3(out.fwd, `${label}.fwd`);
  assertFiniteVec3(out.right, `${label}.right`);
  assertFiniteVec3(out.up, `${label}.up`);
  assert.ok(Math.abs(v3.len(out.fwd) - 1) < 1e-5, `${label}.fwd unit length`);
  assert.ok(Math.abs(v3.len(out.right) - 1) < 1e-5, `${label}.right unit length`);
  assert.ok(Math.abs(v3.len(out.up) - 1) < 1e-5, `${label}.up unit length`);
  assert.ok(Math.abs(v3.dot(out.fwd, out.right)) < 1e-5, `${label} fwd perp right`);
  assert.ok(Math.abs(v3.dot(out.fwd, out.up)) < 1e-5, `${label} fwd perp up`);
  assert.ok(Math.abs(v3.dot(out.right, out.up)) < 1e-5, `${label} right perp up`);
}

test('1. Camera preference defaults, clamping, mode cycling, and save/load persistence', () => {
  assert.equal(DEFAULT_AREA51_CONTROLS.cameraMode, 'first_person');
  assert.equal(DEFAULT_AREA51_CONTROLS.chaseDist, 7.2);
  assert.equal(DEFAULT_AREA51_CONTROLS.chaseHeight, 1.85);
  assert.equal(DEFAULT_AREA51_CONTROLS.camStiffness, 11.5);
  assert.equal(DEFAULT_AREA51_CONTROLS.camFov, 74);
  assert.equal(DEFAULT_AREA51_CONTROLS.camRollLock, false);
  assert.equal(DEFAULT_AREA51_CONTROLS.speedFovKick, true);

  assert.deepEqual(CAMERA_MODE_ORDER, [
    'first_person',
    'third_person_chase',
    'third_person_wide',
    'third_person_orbit'
  ]);
  for (const mode of CAMERA_MODE_ORDER) {
    assert.equal(typeof CAMERA_MODE_LABELS[mode], 'string');
    assert.ok(CAMERA_MODE_LABELS[mode].length > 0);
  }

  // Clamp bounds and non-finite fallbacks
  assert.equal(clampChaseDist(1.0), 4.0);
  assert.equal(clampChaseDist(40.0), 14.0);
  assert.equal(clampChaseDist(NaN), 7.2);
  assert.equal(clampChaseDist(null), 7.2);

  assert.equal(clampChaseHeight(0.1), 0.6);
  assert.equal(clampChaseHeight(12.0), 4.5);
  assert.equal(clampChaseHeight(undefined), 1.85);

  assert.equal(clampCamStiffness(0.5), 4.0);
  assert.equal(clampCamStiffness(99.0), 22.0);
  assert.equal(clampCamStiffness('bad'), 11.5);

  assert.equal(clampCamFov(30), 60);
  assert.equal(clampCamFov(150), 100);
  assert.equal(clampCamFov(NaN), 74);

  // Mode cycling wraps cleanly
  assert.equal(nextCameraMode('first_person'), 'third_person_chase');
  assert.equal(nextCameraMode('third_person_chase'), 'third_person_wide');
  assert.equal(nextCameraMode('third_person_wide'), 'third_person_orbit');
  assert.equal(nextCameraMode('third_person_orbit'), 'first_person');
  assert.equal(nextCameraMode('invalid_mode'), 'first_person');

  // Persistence round-trip with mock storage
  const mem = new Map();
  const mockStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v))
  };

  saveArea51Controls({
    cameraMode: 'third_person_wide',
    chaseDist: 10.5,
    chaseHeight: 2.4,
    camStiffness: 16.0,
    camFov: 84,
    camRollLock: true,
    speedFovKick: false
  }, mockStorage);

  const loaded = loadArea51Controls(mockStorage);
  assert.equal(loaded.cameraMode, 'third_person_wide');
  assert.equal(loaded.chaseDist, 10.5);
  assert.equal(loaded.chaseHeight, 2.4);
  assert.equal(loaded.camStiffness, 16.0);
  assert.equal(loaded.camFov, 84);
  assert.equal(loaded.camRollLock, true);
  assert.equal(loaded.speedFovKick, false);

  // Legacy saved payload missing camera keys retains safe defaults (including speedFovKick: true)
  const normalizedLegacy = normalizeArea51Controls({ lookMode: 'locked', sensitivity: 1.2 });
  assert.equal(normalizedLegacy.cameraMode, 'first_person');
  assert.equal(normalizedLegacy.speedFovKick, true);
  assert.equal(normalizedLegacy.camRollLock, false);
});

test('2. Chase camera spring convergence without NaN or overshoot, and wide mode pulls farther back', () => {
  const shipPos = [0, 0, 0];
  const shipBasis = createBasis([0, 0, -1], [0, 1, 0]);

  // First-person mode snaps cleanly
  const fpState = createCameraState(shipPos, shipBasis);
  const fpOut = stepThirdPersonCamera({
    camState: fpState,
    shipPos,
    shipVel: [0, 0, 0],
    shipBasis,
    prefs: { ...DEFAULT_AREA51_CONTROLS, cameraMode: CAMERA_MODES.FIRST_PERSON },
    dt: 0.016,
    sdfFn: null
  });
  assert.equal(fpOut.isThirdPerson, false);
  assert.equal(fpOut.wallPullFrac, 1.0);
  assert.deepEqual(fpOut.pos, [0, 0, 0]);
  assertOrthonormal(fpOut, 'first_person');

  // Switch from first-person to chase: should converge monotonically without overshoot
  const chasePrefs = { ...DEFAULT_AREA51_CONTROLS, cameraMode: CAMERA_MODES.CHASE };
  const targetChasePos = [0, chasePrefs.chaseHeight, chasePrefs.chaseDist];
  let prevDistToTarget = v3.len(v3.sub(fpState.pos, targetChasePos));
  let chaseOut = null;
  for (let i = 0; i < 120; i++) {
    chaseOut = stepThirdPersonCamera({
      camState: fpState,
      shipPos,
      shipVel: [0, 0, 0],
      shipBasis,
      prefs: chasePrefs,
      dt: 0.016,
      sdfFn: null
    });
    assertOrthonormal(chaseOut, `chase frame ${i}`);
    const dErr = v3.len(v3.sub(chaseOut.pos, targetChasePos));
    assert.ok(dErr <= prevDistToTarget + 1e-4, `Expected monotone convergence without overshoot at frame ${i}: ${dErr} > ${prevDistToTarget}`);
    prevDistToTarget = dErr;
  }
  assert.equal(chaseOut.isThirdPerson, true);
  assert.ok(prevDistToTarget < 0.05, `Chase camera should converge tightly, remaining error=${prevDistToTarget}`);

  // Wide mode pulls noticeably farther back and higher than chase mode
  const wideState = createCameraState(shipPos, shipBasis);
  const widePrefs = { ...DEFAULT_AREA51_CONTROLS, cameraMode: CAMERA_MODES.WIDE };
  let wideOut = null;
  for (let i = 0; i < 60; i++) {
    wideOut = stepThirdPersonCamera({
      camState: wideState,
      shipPos,
      shipVel: [0, 0, 0],
      shipBasis,
      prefs: widePrefs,
      dt: 0.016,
      sdfFn: null
    });
  }
  const chaseDistActual = v3.len(v3.sub(chaseOut.pos, shipPos));
  const wideDistActual = v3.len(v3.sub(wideOut.pos, shipPos));
  assert.ok(wideDistActual > chaseDistActual * 1.25, `Wide dist (${wideDistActual}) must exceed chase dist (${chaseDistActual})`);
  assert.ok(wideOut.pos[1] > chaseOut.pos[1] * 1.15, `Wide height (${wideOut.pos[1]}) must exceed chase height (${chaseOut.pos[1]})`);
  assert.ok(CAMERA_PRESETS[CAMERA_MODES.WIDE].distScale > 1.3);

  // Speed FOV kick & velocity lag surge forward under high thrust
  const fastState = createCameraState(shipPos, shipBasis);
  let fastOut = null;
  for (let i = 0; i < 45; i++) {
    fastOut = stepThirdPersonCamera({
      camState: fastState,
      shipPos,
      shipVel: [0, 0, -20],
      shipBasis,
      prefs: { ...chasePrefs, speedFovKick: true },
      dt: 0.016,
      sdfFn: null
    });
  }
  assert.ok(fastOut.fov > chasePrefs.camFov + 4.0, `Expected speed FOV kick, got ${fastOut.fov}`);
  assert.ok(fastOut.pos[2] > chaseOut.pos[2] + 0.4, 'Velocity lag should trail slightly farther behind on forward thrust');

  // Orbit mode idles smoothly and responds to orbitDelta
  const orbitState = createCameraState(shipPos, shipBasis);
  const o1 = stepThirdPersonCamera({
    camState: orbitState,
    shipPos,
    shipVel: [0, 0, 0],
    shipBasis,
    prefs: { ...DEFAULT_AREA51_CONTROLS, cameraMode: CAMERA_MODES.ORBIT },
    dt: 0.016,
    sdfFn: null
  });
  const o2 = stepThirdPersonCamera({
    camState: orbitState,
    shipPos,
    shipVel: [0, 0, 0],
    shipBasis,
    prefs: { ...DEFAULT_AREA51_CONTROLS, cameraMode: CAMERA_MODES.ORBIT },
    dt: 0.016,
    sdfFn: null,
    orbitDelta: { dYaw: 0.4, dPitch: 0.15, dZoom: -1.5 }
  });
  assertOrthonormal(o1, 'orbit1');
  assertOrthonormal(o2, 'orbit2');
  assert.deepEqual(o2.lookAt, shipPos);
  assert.ok(Math.abs(o2.pos[0] - o1.pos[0]) > 0.01, 'Orbit camera should move around saucer');
});

test('3. SDF wall-pull clamps camera in tight 5.7m tunnel and against back wall (never sdf < 0.75)', () => {
  // Analytical 5.7m half-width arched tunnel along Z with closed back wall at z = +2.5
  const tightTunnelSdf = (p) => {
    const dLat = 5.7 - Math.abs(p[0]);
    const dFloor = p[1] + 6.5;
    const dRoof = 5.2 - p[1];
    const dBackWall = 2.5 - p[2];
    return Math.min(dLat, dFloor, dRoof, dBackWall);
  };

  // Back wall test: ship at z = 0 facing -Z, back wall at z = +2.5; desired camera at z = +7.2 is deep inside rock!
  const shipPos = [0, 0, 0];
  const shipBasis = createBasis([0, 0, -1], [0, 1, 0]);
  const direct = resolveCameraSdfWallPull(shipPos, [0, 1.85, 7.2], tightTunnelSdf, 0.85, 20);
  assert.equal(direct.hitWall, true);
  assert.ok(direct.clampedFrac < 0.3, `Expected strong wall pull, got clampedFrac=${direct.clampedFrac}`);
  assert.ok(tightTunnelSdf(direct.pos) >= 0.84, `Direct wall pull must keep margin, got sdf=${tightTunnelSdf(direct.pos)}`);

  // Step full chase camera inside tight tunnel right near side wall and back wall
  const camState = createCameraState(shipPos, shipBasis);
  const prefs = { ...DEFAULT_AREA51_CONTROLS, cameraMode: CAMERA_MODES.CHASE };
  const testPositions = [
    [0, 0, 0],         // against back wall
    [4.1, 2.2, -10],   // hugging right upper corner of 5.7m tunnel
    [-4.1, -3.5, -18], // hugging left lower corner of 5.7m tunnel
    [0, 0, -25]        // open tunnel center (eases back out smoothly)
  ];
  for (const pos of testPositions) {
    for (let f = 0; f < 15; f++) {
      const out = stepThirdPersonCamera({
        camState,
        shipPos: pos,
        shipVel: [0, 0, -8],
        shipBasis,
        prefs,
        dt: 0.016,
        sdfFn: tightTunnelSdf
      });
      const clearance = tightTunnelSdf(out.pos);
      assert.ok(
        clearance >= 0.75,
        `Camera clipped wall at shipPos=${pos} frame=${f}: camPos=${out.pos}, sdf=${clearance}`
      );
      assertOrthonormal(out, `tight tunnel shipPos=${pos}`);
    }
  }
});

test('4. Floor 1 real carved SDF wall-pull near rear hangar doors and inside Tunnel 0', async () => {
  const { buildCarvedGraphFromMaze, buildCarvedSdfField, CARVED_STRATA } = await import('../src/area51/area51CarvedRock.js');

  const maze = generateArea51Floor(1, 1986);
  const graph = buildCarvedGraphFromMaze(maze);
  const carvedSdf = buildCarvedSdfField(graph, CARVED_STRATA[1], true);
  // Live gameplay sign convention: positive = open air, negative = solid granite
  const sdfFn = (p) => -carvedSdf.evalFullSDF(p[0], p[1], p[2]);

  const startRoom = maze.rooms[0];
  const shipBasis = createBasis([0, 0, -1], [0, 1, 0]);
  const prefs = { ...DEFAULT_AREA51_CONTROLS, cameraMode: CAMERA_MODES.CHASE };

  // 4a. Near rear hangar doors (+Z wall of Room 0; halfL = 21.0, so rear wall is around startRoom.pos[2] + 21)
  const nearRearDoorPos = [startRoom.pos[0], startRoom.pos[1], startRoom.pos[2] + 18.2];
  assert.ok(sdfFn(nearRearDoorPos) >= 1.2, `Test ship near rear hangar door must be in open air, got ${sdfFn(nearRearDoorPos)}`);

  const rearCamState = createCameraState(nearRearDoorPos, shipBasis);
  let rearOut = null;
  for (let i = 0; i < 20; i++) {
    rearOut = stepThirdPersonCamera({
      camState: rearCamState,
      shipPos: nearRearDoorPos,
      shipVel: [0, 0, 0],
      shipBasis,
      prefs,
      dt: 0.016,
      sdfFn
    });
    const dRear = sdfFn(rearOut.pos);
    assert.ok(dRear >= 0.75, `Floor 1 rear hangar door camera clipped granite: sdf=${dRear}, pos=${rearOut.pos}`);
    assertOrthonormal(rearOut, 'floor1 rear door');
  }
  assert.ok(rearOut.wallPullFrac < 0.75, `Expected rear hangar wall pull, got wallPullFrac=${rearOut.wallPullFrac}`);

  // 4b. Inside Tunnel 0 (flying along tunnel center and hugging tunnel wall)
  const t0 = maze.tunnels[0];
  const ra = maze.rooms[t0.fromId];
  const rb = maze.rooms[t0.toId];
  const tunnelDir = v3.norm(v3.sub(rb.pos, ra.pos));
  const tunnelBasis = createBasis(tunnelDir, [0, 1, 0]);
  const tunnelCamState = createCameraState(t0.pos, tunnelBasis);

  for (let k = 0; k <= 12; k++) {
    const u = k / 12;
    const centerPt = [
      ra.pos[0] + (rb.pos[0] - ra.pos[0]) * u,
      ra.pos[1] + (rb.pos[1] - ra.pos[1]) * u,
      ra.pos[2] + (rb.pos[2] - ra.pos[2]) * u
    ];
    // Test both center line and lateral offset near Tunnel 0 granite wall
    const offsets = [
      [0, 0, 0],
      v3.scale(tunnelBasis.right, 3.2),
      v3.scale(tunnelBasis.right, -3.2)
    ];
    for (const off of offsets) {
      const sp = v3.add(centerPt, off);
      if (sdfFn(sp) < 1.35) continue;
      const out = stepThirdPersonCamera({
        camState: tunnelCamState,
        shipPos: sp,
        shipVel: v3.scale(tunnelDir, 12),
        shipBasis: tunnelBasis,
        prefs,
        dt: 0.016,
        sdfFn
      });
      const dCam = sdfFn(out.pos);
      assert.ok(dCam >= 0.75, `Floor 1 Tunnel 0 camera clipped at u=${u}: sdf=${dCam}, camPos=${out.pos}`);
      assertOrthonormal(out, `floor1 tunnel0 u=${u}`);
    }
  }
});

test('5. Floor 3 Monolith +5000X portal offset preserves exact relative camera offset with zero spring whip', () => {
  const shipBasis = createBasis([0, 0, -1], [0, 1, 0]);
  const prefs = { ...DEFAULT_AREA51_CONTROLS, cameraMode: CAMERA_MODES.CHASE };
  let shipPos = [12, 4, -64];
  const camState = createCameraState(shipPos, shipBasis);

  for (let i = 0; i < 30; i++) {
    stepThirdPersonCamera({
      camState,
      shipPos,
      shipVel: [0, 0, -14],
      shipBasis,
      prefs,
      dt: 0.016,
      sdfFn: null
    });
  }

  const relBefore = v3.sub(camState.pos, shipPos);
  const lookRelBefore = v3.sub(camState.lookAt, shipPos);

  // Teleport across Floor 3 Monolith Portal (+5000X, +0Y, -12.6Z)
  const dx = 5000;
  const dy = 0;
  const dz = -12.6;
  shipPos = [shipPos[0] + dx, shipPos[1] + dy, shipPos[2] + dz];
  applyCameraPortalOffset(camState, dx, dy, dz);

  const relAfterImmediate = v3.sub(camState.pos, shipPos);
  const lookRelAfterImmediate = v3.sub(camState.lookAt, shipPos);
  assert.ok(v3.len(v3.sub(relAfterImmediate, relBefore)) < 1e-9, 'Relative pos offset must be identical immediately after portal');
  assert.ok(v3.len(v3.sub(lookRelAfterImmediate, lookRelBefore)) < 1e-9, 'Relative lookAt offset must be identical immediately after portal');

  // Next frame after portal crossing must have zero spring whip jump
  const outNext = stepThirdPersonCamera({
    camState,
    shipPos,
    shipVel: [0, 0, -14],
    shipBasis,
    prefs,
    dt: 0.016,
    sdfFn: null
  });
  const relAfterStep = v3.sub(outNext.pos, shipPos);
  assert.ok(v3.len(v3.sub(relAfterStep, relBefore)) < 0.25, `No spring whip after +5000X portal: delta=${v3.len(v3.sub(relAfterStep, relBefore))}`);
  assertOrthonormal(outNext, 'post-portal');
});

test('6. Floor 4 Klein Corridor Z-wrap preserves relative camera offset without basis flip or NaN', () => {
  // Player rolled slightly inside Klein corridor
  const shipBasis = rotateBasis6DOF(createBasis([0, 0, -1], [0, 1, 0]), 0, 0, 0.35);
  const prefs = { ...DEFAULT_AREA51_CONTROLS, cameraMode: CAMERA_MODES.CHASE, camRollLock: false };
  const shipPosBefore = [2.0, -1.5, -140.4];
  const camState = createCameraState(shipPosBefore, shipBasis);

  for (let i = 0; i < 30; i++) {
    stepThirdPersonCamera({
      camState,
      shipPos: shipPosBefore,
      shipVel: [0, 0, -15],
      shipBasis,
      prefs,
      dt: 0.016,
      sdfFn: null
    });
  }

  const relBefore = v3.sub(camState.pos, shipPosBefore);
  const upBefore = [...camState.up];
  const rightBefore = [...camState.right];
  const fwdBefore = [...camState.fwd];

  // Wrap z by +96 across Klein seam with parityFlipped = true
  const zDelta = 96;
  const shipPosAfter = [shipPosBefore[0], shipPosBefore[1], shipPosBefore[2] + zDelta];
  applyCameraKleinWrap(camState, shipPosBefore, shipPosAfter, zDelta, true);

  const relAfter = v3.sub(camState.pos, shipPosAfter);
  assert.ok(v3.len(v3.sub(relAfter, relBefore)) < 1e-9, 'Relative camera offset must remain identical across Klein wrap');
  assert.deepEqual(camState.up, upBefore, 'Klein wrap must NOT flip camera up vector');
  assert.deepEqual(camState.right, rightBefore, 'Klein wrap must NOT flip camera right vector');
  assert.deepEqual(camState.fwd, fwdBefore, 'Klein wrap must NOT flip camera fwd vector');

  // Next frame steps cleanly with zero NaN and zero basis inversion
  const outNext = stepThirdPersonCamera({
    camState,
    shipPos: shipPosAfter,
    shipVel: [0, 0, -15],
    shipBasis,
    prefs,
    dt: 0.016,
    sdfFn: null
  });
  assertOrthonormal(outNext, 'post-klein');
  assert.ok(v3.dot(outNext.up, upBefore) > 0.95, 'Camera up must stay continuous post Klein wrap');
  assert.ok(v3.len(v3.sub(v3.sub(outNext.pos, shipPosAfter), relBefore)) < 0.25);
});

test('7. camRollLock levels horizon in rolled level flight and handles near-vertical pitch with zero NaN', () => {
  // 7a. Ship rolled 60 degrees in level flight
  const rolledBasis = rotateBasis6DOF(createBasis([0, 0, -1], [0, 1, 0]), 0, 0, Math.PI / 3);
  const shipPos = [0, 0, 0];

  // With camRollLock: false -> camera up follows rolled ship up
  const freeState = createCameraState(shipPos, rolledBasis);
  let freeOut = null;
  for (let i = 0; i < 60; i++) {
    freeOut = stepThirdPersonCamera({
      camState: freeState,
      shipPos,
      shipVel: [0, 0, 0],
      shipBasis: rolledBasis,
      prefs: { ...DEFAULT_AREA51_CONTROLS, cameraMode: CAMERA_MODES.CHASE, camRollLock: false },
      dt: 0.016,
      sdfFn: null
    });
  }
  assertOrthonormal(freeOut, 'rollLock false');
  assert.ok(Math.abs(freeOut.up[0]) > 0.5, `Expected rolled camera up when camRollLock=false, got ${freeOut.up}`);

  // With camRollLock: true -> camera horizon levels cleanly toward world-up [0, 1, 0]
  const lockedState = createCameraState(shipPos, rolledBasis);
  let lockedOut = null;
  for (let i = 0; i < 60; i++) {
    lockedOut = stepThirdPersonCamera({
      camState: lockedState,
      shipPos,
      shipVel: [0, 0, 0],
      shipBasis: rolledBasis,
      prefs: { ...DEFAULT_AREA51_CONTROLS, cameraMode: CAMERA_MODES.CHASE, camRollLock: true },
      dt: 0.016,
      sdfFn: null
    });
  }
  assertOrthonormal(lockedOut, 'rollLock true level');
  assert.ok(lockedOut.up[1] > 0.92, `Expected world-up aligned camera with camRollLock=true, got up=${lockedOut.up}`);
  assert.ok(Math.abs(lockedOut.right[1]) < 0.05, `Expected level horizon (right.y ~ 0), got right=${lockedOut.right}`);

  // 7b. Near-vertical pitch fwd = [0, 0.99, 0.14] with camRollLock: true -> ZERO NaN, orthonormal, zero gimbal flip
  const nearVertFwd = v3.norm([0, 0.99, 0.14]);
  const nearVertBasis = createBasis(nearVertFwd, [0, 0, -1]);
  const vertState = createCameraState(shipPos, nearVertBasis);
  for (let i = 0; i < 40; i++) {
    const out = stepThirdPersonCamera({
      camState: vertState,
      shipPos,
      shipVel: v3.scale(nearVertFwd, 10),
      shipBasis: nearVertBasis,
      prefs: { ...DEFAULT_AREA51_CONTROLS, cameraMode: CAMERA_MODES.CHASE, camRollLock: true },
      dt: 0.016,
      sdfFn: null
    });
    assertOrthonormal(out, `near-vertical frame ${i}`);
    assertFiniteVec3(out.pos, `near-vertical pos ${i}`);
  }
});

test('8. computeAimConvergencePoint handles target hit, wall hit, occlusion, and horizon fallback', () => {
  const shipPos = [0, 0, 0];
  const shipBasis = createBasis([0, 0, -1], [0, 1, 0]);
  const wallAt40 = (p) => p[2] + 40.0; // open air for z > -40, solid rock for z <= -40

  // 8a. Horizon fallback when unobstructed and no targets
  const horizon = computeAimConvergencePoint({
    shipPos,
    shipBasis,
    maxDist: 90,
    sdfFn: null,
    targets: []
  });
  assert.equal(horizon.hitKind, 'horizon');
  assert.equal(horizon.dist, 90);
  assert.ok(Math.abs(horizon.point[2] - (-90)) < 1e-6);

  // 8b. Wall hit stops cleanly at SDF wall (d <= 0.35)
  const wall = computeAimConvergencePoint({
    shipPos,
    shipBasis,
    maxDist: 90,
    sdfFn: wallAt40,
    targets: []
  });
  assert.equal(wall.hitKind, 'wall');
  assert.ok(Math.abs(wall.dist - 39.65) < 0.35, `Expected wall hit near 39.65m, got ${wall.dist}`);
  assert.ok(Math.abs(wall.point[2] - (-wall.dist)) < 1e-5);

  // 8c. Direct and aim-assisted sphere target hit in front of wall
  const targetHit = computeAimConvergencePoint({
    shipPos,
    shipBasis,
    maxDist: 90,
    sdfFn: wallAt40,
    targets: [
      { pos: [0.4, 0.2, -22], radius: 1.6, alive: true }, // within aim-assist tolerance
      { pos: [0, 0, -34], radius: 2.0, alive: true },     // farther target
      { pos: [0, 0, -10], radius: 2.0, alive: false }     // dead target ignored
    ]
  });
  assert.equal(targetHit.hitKind, 'target');
  assert.deepEqual(targetHit.point, [0.4, 0.2, -22]);
  assert.ok(targetHit.dist > 21.9 && targetHit.dist < 22.2);

  // 8d. Target behind a solid wall is occluded -> returns wall hit instead
  const occluded = computeAimConvergencePoint({
    shipPos,
    shipBasis,
    maxDist: 90,
    sdfFn: wallAt40,
    targets: [
      { pos: [0, 0, -55], radius: 2.5, alive: true }
    ]
  });
  assert.equal(occluded.hitKind, 'wall');
});
