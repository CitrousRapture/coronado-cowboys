import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { TILE_WALL, TILE_FLOOR, TILE_PILLAR } from '../src/arpg/abyssArpgEngine.js';
import {
  GORE_DECAL_CAP,
  WALL_SPLATTER_CAP,
  GIB_CAP,
  BISECTION_PIECE_CAP,
  KILL_CAM_DEFAULTS,
  makeDismemberRng,
  createDismemberSystem,
  resetDismemberFloor,
  computeCutPlane,
  castWallSplatter,
  createBisectionPieces,
  shatterDestructibleProp,
  shouldAutoTriggerKillCam,
  triggerKillCam,
  setManualZoom,
  toggleKillCamEnabled,
  updateKillCam,
  stepDismemberSystem,
  getGoreTelemetry,
} from '../src/arpg/abyssArpgDismember.js';
import {
  MIXAMO_SOCKET_ALIASES,
  attachGearToSocket,
  animateMixamoGlbRig,
  snapshotSkinnedMeshGeometry,
  createBisectedRigHalves,
  createMedievalDemonRig,
} from '../src/arpg/abyssArpg3dRenderer.js';

function makeBoxRoomTiles(size = 9) {
  const tiles = [];
  for (let y = 0; y < size; y++) {
    const row = [];
    for (let x = 0; x < size; x++) {
      if (x === 0 || y === 0 || x === size - 1 || y === size - 1) {
        row.push(TILE_WALL);
      } else {
        row.push(TILE_FLOOR);
      }
    }
    tiles.push(row);
  }
  tiles[4][6] = TILE_PILLAR;
  return tiles;
}

test('computeCutPlane returns normalized cut normals and cauterizes Mk-IV Solar Chainsaw & Plasma kills', () => {
  const rng = makeDismemberRng(42);
  const steelCut = computeCutPlane(0.6, 'chainsaw', 1, false, rng);
  const len = Math.hypot(steelCut.normal[0], steelCut.normal[1], steelCut.normal[2]);
  assert.ok(Math.abs(len - 1.0) < 1e-5, 'cut normal should be unit length');
  assert.equal(steelCut.cauterized, false);
  assert.ok(['diagonal_bisect', 'waist_bisect', 'decapitate'].includes(steelCut.mode));

  const solarCut = computeCutPlane(0.6, 'chainsaw', 4, false, makeDismemberRng(99));
  assert.equal(solarCut.cauterized, true, 'Mk-IV Solar Chainsaw must cauterize cut plane');
  assert.equal(solarCut.glowColor, '#ff8a1f');

  const plasmaCut = computeCutPlane(1.1, 'plasma_rifle', 2, false, makeDismemberRng(101));
  assert.equal(plasmaCut.cauterized, true);
  assert.equal(plasmaCut.glowColor, '#38bdf8');

  const rocketCut = computeCutPlane(0.0, 'micro_rocket', 2, false, makeDismemberRng(11));
  assert.equal(rocketCut.mode, 'explosive_gib');
  assert.ok(rocketCut.impulseScale > 1.4);
});

test('createBisectionPieces spawns top/bottom halves, arterial spray, gibs, puddles, and wall splatters', () => {
  const sys = createDismemberSystem();
  const tiles = makeBoxRoomTiles(9);
  const rng = makeDismemberRng(1986);

  // Place enemy close to the pillar at (6, 4) and east wall at x = 8
  const enemy = {
    id: 7,
    x: 4.9,
    y: 4.5,
    facing: 0,
    rigType: 'geryon_warder',
    archetype: 'geryon_warder',
    maxHp: 140,
    isElite: true,
    isBoss: false,
    radius: 0.48,
    bodyColor: '#5c2220',
    trimColor: '#c97a38',
    eyeColor: '#fde047',
    ichorColor: '#991b1b',
  };

  const res = createBisectionPieces(
    sys,
    enemy,
    { source: 'chainsaw', weaponTier: 1, killAngle: 0.0 },
    tiles,
    rng
  );

  assert.equal(res.halves.length, 2, 'chainsaw bisect spawns top and bottom halves');
  assert.equal(res.halves[0].side, 'top');
  assert.equal(res.halves[1].side, 'bottom');
  assert.ok(res.dropletsSpawned >= 24 && res.dropletsSpawned <= 48);
  assert.ok(res.gibsSpawned >= 6);
  assert.ok(sys.floorDecals.length >= 3);
  assert.ok(res.wallSplattersSpawned >= 1, 'cleaving near pillar/wall stamps vertical wall splatter');
  assert.equal(sys.wallDecals.length, res.wallSplattersSpawned);
  const wd = sys.wallDecals[0];
  assert.ok(Math.abs(wd.nx) + Math.abs(wd.ny) === 1, 'wall splatter normal must be axis-aligned unit vector');
});

test('castWallSplatter hits wall face accurately and misses open space', () => {
  const tiles = makeBoxRoomTiles(11);
  const hitEast = castWallSplatter(tiles, 8.6, 5.5, 0.9, 1, 0, 2.5);
  assert.equal(hitEast.hit, true);
  assert.equal(hitEast.tileX, 10);
  assert.equal(hitEast.nx, -1);
  assert.equal(hitEast.ny, 0);

  const missCenter = castWallSplatter(tiles, 5.5, 5.5, 0.9, 0, -1, 1.8);
  assert.equal(missCenter.hit, false);
});

test('sliding bisected halves bounce, slide with friction, and paint persistent Carmageddon blood skid smears', () => {
  const sys = createDismemberSystem({ killCamEnabled: false });
  const tiles = makeBoxRoomTiles(14);
  const rng = makeDismemberRng(777);

  createBisectionPieces(
    sys,
    {
      id: 11,
      x: 4.5,
      y: 6.5,
      facing: 0,
      rigType: 'malebranche',
      maxHp: 90,
      ichorColor: '#a31616',
    },
    { source: 'chainsaw', weaponTier: 2, killAngle: 0 },
    tiles,
    rng
  );

  // Give top half a brisk horizontal slide near ground so it paints blood smears cleanly
  const top = sys.halves[0];
  top.z = 0.05;
  top.vz = -1.8;
  top.vx = 5.4;
  top.vy = 0.4;

  for (let step = 0; step < 50; step++) {
    stepDismemberSystem(sys, tiles, 0.03, rng);
  }

  assert.ok(top.bounces >= 1, 'tumbling half should bounce off flagstones');
  assert.ok(sys.stats.floorSmears >= 2, 'sliding half should drag blood skid-smear decals');
  const smears = sys.floorDecals.filter((d) => d.type === 'smear');
  assert.ok(smears.length >= 2);
  assert.ok(sys.floorDecals.length <= GORE_DECAL_CAP);
  assert.ok(sys.wallDecals.length <= WALL_SPLATTER_CAP);
  assert.ok(sys.gibs.length <= GIB_CAP);
  assert.ok(sys.halves.length <= BISECTION_PIECE_CAP);
});

test('shatterDestructibleProp spawns stone/wood rubble and glowing coals for braziers', () => {
  const sys = createDismemberSystem();
  const rng = makeDismemberRng(505);

  const sarcRes = shatterDestructibleProp(sys, { kind: 'sarcophagus', x: 5, y: 5 }, 0.4, 1.2, rng);
  assert.ok(sarcRes.debrisSpawned >= 12);
  assert.equal(sarcRes.coalsSpawned, 0);

  const brazierRes = shatterDestructibleProp(sys, { kind: 'brazier', x: 6, y: 5 }, 1.2, 1.0, rng);
  assert.ok(brazierRes.debrisSpawned >= 12);
  assert.ok(brazierRes.coalsSpawned >= 4, 'smashed brazier must scatter burning coal chunks');
  assert.equal(sys.stats.propsSmashed, 2);
});

test('Kill-Cam executes 45ms hit-stop -> 0.22x slow-mo -> 1.65x zoom -> clean recovery and respects toggle & caps', () => {
  const sys = createDismemberSystem();
  const triggered = triggerKillCam(sys, 7.5, 4.2, 1.0);
  assert.equal(triggered, true);
  assert.equal(sys.killCam.active, true);
  assert.equal(sys.stats.killCamsTriggered, 1);

  // First 20ms: inside 45ms hit-stop (simDt === 0)
  const hitStopFrame = updateKillCam(sys, 0.02);
  assert.equal(hitStopFrame.inHitStop, true);
  assert.equal(hitStopFrame.timeScale, 0);
  assert.equal(hitStopFrame.simDt, 0);
  assert.ok(hitStopFrame.zoom > 1.05, 'camera begins zooming in during hit-stop');

  // Advance past 45ms hit-stop into 0.22x slow-motion
  updateKillCam(sys, 0.04);
  const slowFrame = updateKillCam(sys, 0.05);
  assert.equal(slowFrame.inHitStop, false);
  assert.ok(
    Math.abs(slowFrame.timeScale - KILL_CAM_DEFAULTS.slowMoScale) < 0.05,
    `expected ~0.22x slow-mo, got ${slowFrame.timeScale}`
  );
  assert.ok(slowFrame.zoom > 1.35);

  // Cooldown blocks rapid re-trigger unless forced
  assert.equal(triggerKillCam(sys, 1, 1, 1.0), false);

  // Advance through rest of slow-mo and recovery
  for (let i = 0; i < 40; i++) {
    updateKillCam(sys, 0.04);
  }
  const recovered = updateKillCam(sys, 0.04);
  assert.equal(recovered.active, false);
  assert.equal(recovered.timeScale, 1.0);
  assert.ok(Math.abs(recovered.zoom - 1.0) < 0.03);

  // Manual zoom clamping & toggle off
  assert.equal(setManualZoom(sys, 1.6), 1.6);
  assert.equal(setManualZoom(sys, 9.9), KILL_CAM_DEFAULTS.maxManualZoom);
  assert.equal(toggleKillCamEnabled(sys, false), false);
  assert.equal(triggerKillCam(sys, 2, 2, 1.0), false);

  // Multi-kill auto-trigger check
  toggleKillCamEnabled(sys, true);
  sys.killCam.cooldown = 0;
  assert.equal(shouldAutoTriggerKillCam(sys, { isBoss: false, isElite: false, maxHp: 60 }, {}), false);
  assert.equal(shouldAutoTriggerKillCam(sys, { isBoss: false, isElite: false, maxHp: 60 }, {}), true);

  const telemetry = getGoreTelemetry(sys);
  assert.equal(typeof telemetry.floorDecals, 'number');
  assert.equal(typeof telemetry.wallDecals, 'number');

  // Floor reset keeps killCamEnabled and manualZoom while clearing gore
  resetDismemberFloor(sys);
  assert.equal(sys.halves.length, 0);
  assert.equal(sys.floorDecals.length, 0);
  assert.equal(sys.killCam.enabled, true);
});

test('Gore decal and wall-splatter caps stay bounded under mass-carnage stress test', () => {
  const sys = createDismemberSystem({ killCamEnabled: false });
  const tiles = makeBoxRoomTiles(9);
  const rng = makeDismemberRng(2026);

  for (let i = 0; i < 95; i++) {
    createBisectionPieces(
      sys,
      {
        id: i + 1,
        x: 6.5,
        y: 4.5,
        facing: (i * 0.7) % 6.28,
        rigType: 'malebranche',
        ichorColor: '#991b1b',
      },
      { source: i % 3 === 0 ? 'micro_rocket' : 'chainsaw', weaponTier: (i % 4) + 1, killAngle: i * 0.4 },
      tiles,
      rng
    );
  }

  assert.ok(sys.floorDecals.length <= GORE_DECAL_CAP);
  assert.ok(sys.wallDecals.length <= WALL_SPLATTER_CAP);
  assert.ok(sys.gibs.length <= GIB_CAP);
  assert.ok(sys.halves.length <= BISECTION_PIECE_CAP);
});

// ---------------------------------------------------------------------------
// Three.js Bisection, SkinnedMesh Snapshot & Mixamo Socket/Animator Tests
// ---------------------------------------------------------------------------

function buildMockMixamoRig() {
  const root = new THREE.Group();
  root.name = 'mock_mixamo_demon';

  const hips = new THREE.Bone();
  hips.name = 'mixamorigHips';
  hips.position.set(0, 0.95, 0);

  const spine = new THREE.Bone();
  spine.name = 'mixamorigSpine';
  spine.position.set(0, 0.16, 0);
  hips.add(spine);

  const spine1 = new THREE.Bone();
  spine1.name = 'mixamorigSpine1';
  spine1.position.set(0, 0.16, 0);
  spine.add(spine1);

  const spine2 = new THREE.Bone();
  spine2.name = 'mixamorigSpine2';
  spine2.position.set(0, 0.16, 0);
  spine1.add(spine2);

  const head = new THREE.Bone();
  head.name = 'mixamorigHead';
  head.position.set(0, 0.24, 0);
  spine2.add(head);

  const leftArm = new THREE.Bone();
  leftArm.name = 'mixamorigLeftArm';
  leftArm.position.set(-0.24, 0.12, 0);
  spine2.add(leftArm);

  const leftForeArm = new THREE.Bone();
  leftForeArm.name = 'mixamorigLeftForeArm';
  leftForeArm.position.set(-0.26, 0, 0);
  leftArm.add(leftForeArm);

  const leftHand = new THREE.Bone();
  leftHand.name = 'mixamorigLeftHand';
  leftHand.position.set(-0.22, 0, 0);
  leftForeArm.add(leftHand);

  const rightArm = new THREE.Bone();
  rightArm.name = 'mixamorigRightArm';
  rightArm.position.set(0.24, 0.12, 0);
  spine2.add(rightArm);

  const rightForeArm = new THREE.Bone();
  rightForeArm.name = 'mixamorigRightForeArm';
  rightForeArm.position.set(0.26, 0, 0);
  rightArm.add(rightForeArm);

  const rightHand = new THREE.Bone();
  rightHand.name = 'mixamorigRightHand';
  rightHand.position.set(0.22, 0, 0);
  rightForeArm.add(rightHand);

  const leftUpLeg = new THREE.Bone();
  leftUpLeg.name = 'mixamorigLeftUpLeg';
  leftUpLeg.position.set(-0.12, -0.05, 0);
  hips.add(leftUpLeg);

  const leftLeg = new THREE.Bone();
  leftLeg.name = 'mixamorigLeftLeg';
  leftLeg.position.set(0, -0.42, 0);
  leftUpLeg.add(leftLeg);

  const rightUpLeg = new THREE.Bone();
  rightUpLeg.name = 'mixamorigRightUpLeg';
  rightUpLeg.position.set(0.12, -0.05, 0);
  hips.add(rightUpLeg);

  const rightLeg = new THREE.Bone();
  rightLeg.name = 'mixamorigRightLeg';
  rightLeg.position.set(0, -0.42, 0);
  rightUpLeg.add(rightLeg);

  root.add(hips);

  return {
    root,
    bones: {
      hips,
      spine,
      spine1,
      spine2,
      head,
      leftArm,
      leftForeArm,
      leftHand,
      rightArm,
      rightForeArm,
      rightHand,
      leftUpLeg,
      leftLeg,
      rightUpLeg,
      rightLeg,
    },
  };
}

function buildTwoBoneSkinnedMesh() {
  const root = new THREE.Group();
  root.name = 'skinned_rig_root';

  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array([
    0, 0, 0,
    0.2, 0, 0,
    0, 2, 0,
    0.2, 2, 0,
    0, 2, 0.2,
    0.2, 2, 0.2,
  ]);
  const skinIndices = new Uint16Array([
    0, 0, 0, 0,
    0, 0, 0, 0,
    1, 0, 0, 0,
    1, 0, 0, 0,
    1, 0, 0, 0,
    1, 0, 0, 0,
  ]);
  const skinWeights = new Float32Array([
    1, 0, 0, 0,
    1, 0, 0, 0,
    1, 0, 0, 0,
    1, 0, 0, 0,
    1, 0, 0, 0,
    1, 0, 0, 0,
  ]);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  geo.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4]);
  geo.computeVertexNormals();

  const bone0 = new THREE.Bone();
  bone0.name = 'mixamorigHips';
  bone0.position.set(0, 0, 0);

  const bone1 = new THREE.Bone();
  bone1.name = 'mixamorigSpine2';
  bone1.position.set(0, 1, 0);
  bone0.add(bone1);

  const mat = new THREE.MeshStandardMaterial({ color: '#7a2520', roughness: 0.6 });
  const skinnedMesh = new THREE.SkinnedMesh(geo, mat);
  skinnedMesh.name = 'demon_skinned_body';
  root.add(bone0);
  root.add(skinnedMesh);

  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton([bone0, bone1]);
  skinnedMesh.bind(skeleton);

  return { root, skinnedMesh, bone0, bone1, skeleton };
}

test('MIXAMO_SOCKET_ALIASES and attachGearToSocket mount weapons onto Mixamo bones and honor explicit sockets', () => {
  assert.ok(MIXAMO_SOCKET_ALIASES.hand_R.includes('mixamorigRightHand'));
  assert.ok(MIXAMO_SOCKET_ALIASES.hand_L.includes('mixamorigLeftHand'));
  assert.ok(MIXAMO_SOCKET_ALIASES.head.includes('mixamorigHead'));
  assert.ok(MIXAMO_SOCKET_ALIASES.shoulders.includes('mixamorigSpine2'));
  assert.ok(MIXAMO_SOCKET_ALIASES.back_wings.includes('mixamorigSpine2'));
  assert.ok(MIXAMO_SOCKET_ALIASES.chest_core.includes('mixamorigSpine1'));

  const mock = buildMockMixamoRig();
  const trident = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6),
    new THREE.MeshStandardMaterial({ color: '#d97706' })
  );
  trident.name = 'infernal_trident';

  const resHandR = attachGearToSocket(mock.root, 'hand_R', trident);
  assert.equal(resHandR.attached, true);
  assert.equal(resHandR.parentName, 'mixamorigRightHand');
  assert.equal(trident.parent, mock.bones.rightHand);

  const crown = new THREE.Group();
  crown.name = 'iron_crown';
  const resHead = attachGearToSocket(mock.root, 'head', crown);
  assert.equal(resHead.attached, true);
  assert.equal(resHead.parentName, 'mixamorigHead');
  assert.equal(crown.parent, mock.bones.head);

  const wings = new THREE.Group();
  const resWings = attachGearToSocket(mock.root, 'back_wings', wings);
  assert.equal(resWings.attached, true);
  assert.equal(resWings.parentName, 'mixamorigSpine2');

  // Explicit rig.sockets[socketName] takes precedence over Mixamo hierarchy lookup
  const explicitAnchor = new THREE.Group();
  explicitAnchor.name = 'custom_explicit_hand_R';
  const wrappedRig = { root: mock.root, sockets: { hand_R: explicitAnchor } };
  const chainsaw = new THREE.Group();
  const resExplicit = attachGearToSocket(wrappedRig, 'hand_R', chainsaw);
  assert.equal(resExplicit.attached, true);
  assert.equal(resExplicit.parentName, 'custom_explicit_hand_R');
  assert.equal(chainsaw.parent, explicitAnchor);
});

test('animateMixamoGlbRig animates Mixamo legs, arms, spine, stagger, and death cleanly with zero NaNs', () => {
  const mock = buildMockMixamoRig();

  // Walk stride
  const walkPose = animateMixamoGlbRig(
    mock.root,
    { alive: true, vx: 3.2, vy: 0.4, walkPhase: 1.25, attackAnim: 0, hitFlash: 0, deathAnim: 0 },
    0.8
  );
  for (const [k, v] of Object.entries(walkPose)) {
    assert.ok(Number.isFinite(v), `walkPose.${k} must be finite`);
  }
  assert.ok(Math.abs(mock.bones.leftUpLeg.rotation.x) > 0.25, 'left thigh must stride');
  assert.ok(Math.abs(mock.bones.rightUpLeg.rotation.x) > 0.25, 'right thigh must stride');
  assert.ok(
    mock.bones.leftUpLeg.rotation.x * mock.bones.rightUpLeg.rotation.x < 0,
    'Mixamo thighs must swing in opposition'
  );
  assert.ok(Math.abs(mock.bones.spine.rotation.x) > 0.02, 'Mixamo spine must lean during walk');

  // Attack windup -> cleave lunge
  const windupPose = animateMixamoGlbRig(
    mock.root,
    { alive: true, vx: 0, vy: 0, walkPhase: 0, attackAnim: 0.85, hitFlash: 0, deathAnim: 0 },
    1.2
  );
  const windupArmX = mock.bones.rightArm.rotation.x;
  const cleavePose = animateMixamoGlbRig(
    mock.root,
    { alive: true, vx: 0, vy: 0, walkPhase: 0, attackAnim: 0.28, hitFlash: 0, deathAnim: 0 },
    1.4
  );
  assert.ok(Number.isFinite(windupPose.rightArmPitch) && Number.isFinite(cleavePose.rightArmPitch));
  assert.notEqual(
    windupArmX,
    mock.bones.rightArm.rotation.x,
    'right arm must swing from windup into cleave'
  );
  assert.ok(cleavePose.torsoLean > windupPose.torsoLean, 'cleave must lean torso forward');

  // Death collapse
  const deadPose = animateMixamoGlbRig(
    mock.root,
    { alive: false, vx: 0, vy: 0, walkPhase: 0, attackAnim: 0, deathAnim: 1.0 },
    2.0
  );
  assert.ok(deadPose.collapsePitch > 1.2, 'death collapse must pitch hips');
  assert.ok(mock.bones.hips.position.y < 0.7, 'death collapse must lower hips toward floor');

  // Partial rig missing most bones must never throw or produce NaN
  const partialRoot = new THREE.Group();
  const lonelyArm = new THREE.Bone();
  lonelyArm.name = 'RightArm';
  partialRoot.add(lonelyArm);
  const partialPose = animateMixamoGlbRig(partialRoot, { alive: true, attackAnim: 0.4 }, 0.5);
  assert.equal(partialPose.boneCount, 1);
  assert.ok(Number.isFinite(lonelyArm.rotation.x));
  assert.ok(Number.isFinite(lonelyArm.rotation.y));
});

test('snapshotSkinnedMeshGeometry bakes posed SkinnedMesh bone transforms into a static BufferGeometry', () => {
  const { skinnedMesh, bone1 } = buildTwoBoneSkinnedMesh();

  // Bend upper bone 90 degrees around Z at pivot (0, 1, 0): rest vertex (0, 2, 0) -> (-1, 1, 0)
  bone1.rotation.z = Math.PI * 0.5;
  const baked = snapshotSkinnedMeshGeometry(skinnedMesh);

  assert.ok(baked instanceof THREE.BufferGeometry);
  assert.equal(baked.getAttribute('skinIndex'), undefined, 'baked geometry must strip skinIndex');
  assert.equal(baked.getAttribute('skinWeight'), undefined, 'baked geometry must strip skinWeight');

  const pos = baked.getAttribute('position');
  // Vertex 0 weighted to bone0 stays at (0, 0, 0)
  assert.ok(Math.abs(pos.getX(0) - 0) < 1e-4);
  assert.ok(Math.abs(pos.getY(0) - 0) < 1e-4);
  // Vertex 2 weighted to bone1 moves from (0, 2, 0) to (-1, 1, 0)
  assert.ok(Math.abs(pos.getX(2) - -1.0) < 1e-3, `expected baked X ~ -1.0, got ${pos.getX(2)}`);
  assert.ok(Math.abs(pos.getY(2) - 1.0) < 1e-3, `expected baked Y ~ 1.0, got ${pos.getY(2)}`);

  // Verify manual fallback path when applyBoneTransform is absent
  const savedApply = skinnedMesh.applyBoneTransform;
  skinnedMesh.applyBoneTransform = null;
  const fallbackBaked = snapshotSkinnedMeshGeometry(skinnedMesh);
  skinnedMesh.applyBoneTransform = savedApply;

  const fpos = fallbackBaked.getAttribute('position');
  assert.ok(Math.abs(fpos.getX(2) - -1.0) < 1e-3, 'manual skinning fallback must match exact X');
  assert.ok(Math.abs(fpos.getY(2) - 1.0) < 1e-3, 'manual skinning fallback must match exact Y');
});

test('createBisectedRigHalves produces opposing clipping planes, solid cut caps, and cauterized Solar Chainsaw glow', () => {
  // 1) Procedural demon rig with standard steel chainsaw cut
  const demonRig = createMedievalDemonRig({
    rigType: 'malebranche',
    bodyColor: '#6d2a22',
    trimColor: '#c97a38',
    eyeColor: '#fde047',
  });
  const steelCut = computeCutPlane(0.5, 'chainsaw', 1, false, makeDismemberRng(77));
  const steelHalves = createBisectedRigHalves(demonRig, steelCut, '#991b1b');

  assert.ok(steelHalves.topHalf instanceof THREE.Group);
  assert.ok(steelHalves.bottomHalf instanceof THREE.Group);
  assert.ok(steelHalves.topPlane instanceof THREE.Plane);
  assert.ok(steelHalves.bottomPlane instanceof THREE.Plane);
  assert.equal(steelHalves.cauterized, false);

  // Opposing unit normals passing through (0, cutY, 0)
  const dotN = steelHalves.topPlane.normal.dot(steelHalves.bottomPlane.normal);
  assert.ok(Math.abs(dotN + 1.0) < 1e-5, `expected opposing plane normals (dot=-1), got ${dotN}`);
  const cutPt = new THREE.Vector3(0, steelCut.cutY, 0);
  assert.ok(Math.abs(steelHalves.topPlane.distanceToPoint(cutPt)) < 1e-5);
  assert.ok(Math.abs(steelHalves.bottomPlane.distanceToPoint(cutPt)) < 1e-5);

  // Solid flesh cut cap present on both halves, clipped meshes have DoubleSide + clipShadows
  const topCap = steelHalves.topHalf.getObjectByName('bisection_cut_cap');
  const botCap = steelHalves.bottomHalf.getObjectByName('bisection_cut_cap');
  assert.ok(topCap, 'topHalf must include solid cross-section cut cap');
  assert.ok(botCap, 'bottomHalf must include solid cross-section cut cap');
  const fleshCapMesh = topCap.getObjectByName('cut_cap_flesh');
  assert.ok(fleshCapMesh, 'standard chainsaw cut must build glossy wet crimson flesh cap');
  assert.ok(fleshCapMesh.material.roughness <= 0.2, 'flesh cap must be glossy wet low roughness');

  let clippedMeshCount = 0;
  steelHalves.topHalf.traverse((obj) => {
    if (obj.isMesh && !obj.name.startsWith('cut_cap_')) {
      assert.equal(obj.material.side, THREE.DoubleSide);
      assert.equal(obj.material.clipShadows, true);
      assert.equal(obj.material.clippingPlanes.length, 1);
      assert.equal(obj.material.clippingPlanes[0], steelHalves.topPlane);
      clippedMeshCount += 1;
    }
  });
  assert.ok(clippedMeshCount >= 6, 'topHalf must clone all visible demon meshes');

  // 2) Mixamo SkinnedMesh rig with Mk-IV Solar Plasma Chainsaw cauterized cut
  const { root: skinnedRoot, bone1 } = buildTwoBoneSkinnedMesh();
  bone1.rotation.z = 0.45;
  const solarCut = computeCutPlane(0.8, 'chainsaw', 4, false, makeDismemberRng(99));
  assert.equal(solarCut.cauterized, true);

  const solarHalves = createBisectedRigHalves({ root: skinnedRoot }, solarCut, '#991b1b');
  assert.equal(solarHalves.cauterized, true);
  const cauterizedCore = solarHalves.topHalf.getObjectByName('cut_cap_cauterized_core');
  const cauterizedRim = solarHalves.bottomHalf.getObjectByName('cut_cap_cauterized_rim');
  assert.ok(cauterizedCore, 'cauterized cut must build incandescent core disc');
  assert.ok(cauterizedRim, 'cauterized cut must build glowing cauterized rim ring');
  assert.ok(
    cauterizedCore.material.emissiveIntensity >= 2.0,
    `cauterized core emissiveIntensity must be >= 2.0 (got ${cauterizedCore.material.emissiveIntensity})`
  );
  assert.equal(
    cauterizedCore.material.emissive.getHexString(),
    new THREE.Color(solarCut.glowColor).getHexString()
  );

  // Baked SkinnedMesh must now be a static THREE.Mesh (not SkinnedMesh) inside both halves
  let foundStaticBaked = false;
  solarHalves.topHalf.traverse((obj) => {
    if (obj.name === 'demon_skinned_body_top') {
      assert.equal(obj.isSkinnedMesh, undefined);
      assert.equal(obj.isMesh, true);
      foundStaticBaked = true;
    }
  });
  assert.equal(foundStaticBaked, true, 'SkinnedMesh must be baked into static mesh in bisected halves');
});

test('chainsaw_whirlwind produces high-impulse bisection, Mk-IV solar cauterization, boosted gore, and extended-arm Mixamo pose', async () => {
  const { computeMarinePose } = await import('../src/arpg/abyssArpg3dRenderer.js');
  const rng = makeDismemberRng(777);
  const wwCut = computeCutPlane(0.6, 'chainsaw_whirlwind', 4, false, rng);
  assert.equal(wwCut.cauterized, true, 'Mk-IV whirlwind must cauterize cut plane');
  assert.equal(wwCut.glowColor, '#ff8a1f');
  assert.ok(wwCut.impulseScale >= 1.4, `Whirlwind impulseScale should be >= 1.4 (got ${wwCut.impulseScale})`);

  const sysStd = createDismemberSystem();
  const sysWw = createDismemberSystem();
  const enemy = {
    id: 501,
    x: 5.5,
    y: 5.5,
    facing: 0.4,
    radius: 0.45,
    rigType: 'malebranche',
    archetype: 'malebranche_harrier',
    ichorColor: '#991b1b',
    maxHp: 60,
  };
  const stdRes = createBisectionPieces(sysStd, enemy, { source: 'chainsaw', weaponTier: 1, killAngle: 0.4 }, null, makeDismemberRng(55));
  const wwRes = createBisectionPieces(sysWw, enemy, { source: 'chainsaw_whirlwind', weaponTier: 4, killAngle: 0.4 }, null, makeDismemberRng(55));
  assert.equal(wwRes.halves.length, 2, 'Whirlwind kill must bisect into 2 halves');
  assert.ok(wwRes.dropletsSpawned > stdRes.dropletsSpawned, 'Whirlwind must spray more arterial droplets');
  assert.ok(wwRes.gibsSpawned > stdRes.gibsSpawned, 'Whirlwind must burst more gib chunks');

  const marinePose = computeMarinePose({
    alive: true,
    whirlwindActive: true,
    attackType: 'chainsaw_whirlwind',
    attackAnim: 1.0,
    facing: 1.2,
  }, 0.5);
  assert.equal(marinePose.isWhirlwind, true);
  assert.ok(marinePose.rightArmPitch < -1.2, 'Right arm must extend outward horizontally');
  assert.ok(marinePose.rightArmYaw > 0.5, 'Right arm must swing outward for saw reach');

  const { root: mixRoot, bones } = buildMockMixamoRig();
  const mixOut = animateMixamoGlbRig(
    mixRoot,
    { alive: true, whirlwindActive: true, attackType: 'chainsaw_whirlwind', attackAnim: 1.0, walkPhase: 2.0 },
    0.5
  );
  assert.equal(mixOut.whirlwindWeight, 1);
  assert.ok(bones.rightArm.rotation.x < -1.0, 'Mixamo rightArm must extend out for whirlwind chainsaw');
});


