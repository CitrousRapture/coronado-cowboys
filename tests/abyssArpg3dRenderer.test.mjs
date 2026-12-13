import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import {
  ENEMY_RIG_TYPES,
  ENEMY_ARCHETYPES,
} from '../src/arpg/abyssArpgEngine.js';

import {
  ARPG_3D_RENDER_MODES,
  MIXAMO_SOCKET_ALIASES,
  registerGlbRigOverride,
  clearGlbRigOverride,
  attachGearToSocket,
  computeMarinePose,
  computeDemonPose,
  getMarineTierStyle,
  createSpaceMarineRig,
  applyMarineTierVisuals,
  animateSpaceMarineRig,
  createMedievalDemonRig,
  animateMedievalDemonRig,
  createBisectedRigHalves,
  engineAngleToThreeYaw,
  applyTnLWispyMaterial,
  recomputeTnLWispMask,
  updateTnLWispyUniforms,
  createVelocityWhipState,
  computeVelocityWhipState,
} from '../src/arpg/abyssArpg3dRenderer.js';

function assertAllNumbersFinite(obj, label) {
  for (const [key, val] of Object.entries(obj)) {
    if (typeof val === 'number') {
      assert.ok(Number.isFinite(val), `${label}.${key} must be finite (got ${val})`);
    }
  }
}

test('ARPG_3D_RENDER_MODES defines pbr and d2_retro render modes cleanly', () => {
  assert.ok(ARPG_3D_RENDER_MODES.pbr, 'pbr render mode must exist');
  assert.ok(ARPG_3D_RENDER_MODES.d2_retro, 'd2_retro render mode must exist');

  assert.equal(ARPG_3D_RENDER_MODES.pbr.id, 'pbr');
  assert.equal(ARPG_3D_RENDER_MODES.pbr.resolutionScale, 1.0);
  assert.equal(ARPG_3D_RENDER_MODES.pbr.pixelSnap, false);
  assert.equal(ARPG_3D_RENDER_MODES.pbr.ditherStrength, 0.0);

  assert.equal(ARPG_3D_RENDER_MODES.d2_retro.id, 'd2_retro');
  assert.equal(ARPG_3D_RENDER_MODES.d2_retro.resolutionScale, 0.5);
  assert.equal(ARPG_3D_RENDER_MODES.d2_retro.pixelSnap, true);
  assert.ok(ARPG_3D_RENDER_MODES.d2_retro.ditherStrength > 0.5, 'd2_retro must enable 4x4 Bayer dithering');
  assert.ok(
    ARPG_3D_RENDER_MODES.d2_retro.doreGloom > ARPG_3D_RENDER_MODES.pbr.doreGloom,
    'd2_retro must increase Gustave Dore contrast gloom'
  );
});

test('computeMarinePose produces non-zero stride, chainsaw swing, ranged recoil, and death collapse without NaN', () => {
  // 1. Active walking stride
  const stridePose = computeMarinePose(
    {
      alive: true,
      vx: 4.5,
      vy: 0.4,
      walkPhase: 1.15,
      facing: 0.1,
      aimAngle: 0.35,
      attackAnim: 0,
      attackType: 'none',
      chainsawRevPhase: 3.2,
      deathAnim: 0,
    },
    1.25
  );
  assertAllNumbersFinite(stridePose, 'stridePose');
  assert.ok(Math.abs(stridePose.leftThighPitch) > 0.2, 'walking must drive leftThighPitch');
  assert.ok(Math.abs(stridePose.rightThighPitch) > 0.2, 'walking must drive rightThighPitch');
  assert.ok(stridePose.leftThighPitch * stridePose.rightThighPitch < 0, 'thighs must swing in opposition');
  assert.ok(
    stridePose.leftShinPitch > 0 || stridePose.rightShinPitch > 0,
    'walking must bend knees during stride'
  );
  assert.ok(Math.abs(stridePose.bobY) > 0.01, 'walking must produce vertical stride bob');
  assert.equal(stridePose.scaleFall, 1);

  // 2. Chainsaw cleave swing
  const sawPose = computeMarinePose(
    {
      alive: true,
      vx: 0,
      vy: 0,
      walkPhase: 0,
      facing: 0,
      aimAngle: 0,
      attackAnim: 0.65,
      attackType: 'chainsaw',
      chainsawSwingTimer: 0.16,
      chainsawRevPhase: 18.0,
      deathAnim: 0,
    },
    2.0
  );
  assertAllNumbersFinite(sawPose, 'sawPose');
  assert.ok(Math.abs(sawPose.rightArmYaw) > 0.25, 'chainsaw cleave must sweep rightArmYaw');
  assert.ok(Math.abs(sawPose.rightArmPitch) > 1.0, 'chainsaw cleave must raise rightArmPitch');
  assert.ok(sawPose.chainsawSpin > 10, 'chainsaw cleave must spin blade teeth');

  // 3. Ranged firing recoil
  const idlePose = computeMarinePose({ alive: true, vx: 0, vy: 0, attackAnim: 0, attackType: 'none' }, 2.0);
  const rangedPose = computeMarinePose(
    {
      alive: true,
      vx: 0,
      vy: 0,
      facing: 0,
      aimAngle: 0.2,
      attackAnim: 0.9,
      attackType: 'scattergun',
      rangedPoseTimer: 0.35,
    },
    2.0
  );
  assertAllNumbersFinite(rangedPose, 'rangedPose');
  assert.ok(rangedPose.weaponRecoil > 0.15, 'ranged firing must produce recoil kickback');
  assert.ok(
    Math.abs(rangedPose.leftArmPitch - idlePose.leftArmPitch) > 0.35,
    'ranged firing must raise left weapon arm'
  );

  // 4. Death collapse
  const deadPose = computeMarinePose(
    {
      alive: false,
      vx: 0,
      vy: 0,
      deathAnim: 1.0,
    },
    3.0
  );
  assertAllNumbersFinite(deadPose, 'deadPose');
  assert.ok(deadPose.scaleFall < 0.5, 'death must compress scaleFall');
  assert.ok(deadPose.collapsePitch > 1.0, 'death must tilt body into collapsePitch');
  assert.ok(deadPose.bobY < -0.2, 'death must lower pelvis toward ground');
});

test('computeDemonPose handles all 12 ENEMY_RIG_TYPES with bespoke wing flap, ophanim 3-axis spin, cerberus 3-head snap, and death collapse', () => {
  assert.equal(ENEMY_RIG_TYPES.length, 12);

  for (const rigType of ENEMY_RIG_TYPES) {
    const pose = computeDemonPose(
      {
        rigType,
        heads: rigType === 'cerberus_hound' || rigType === 'cocytus_archfiend' ? 3 : 1,
        walkPhase: 1.35,
        attackAnim: 0.55,
        attackType: rigType === 'cocytus_archfiend' ? 'nova' : 'melee',
        alive: true,
        deathAnim: 0,
      },
      1.7
    );
    assertAllNumbersFinite(pose, `demonPose(${rigType})`);
    assert.equal(pose.collapsePitch, 0, `${rigType} alive must have 0 collapsePitch`);
    assert.equal(pose.scaleY, 1, `${rigType} alive must have scaleY = 1`);

    const dead = computeDemonPose(
      {
        rigType,
        heads: 3,
        walkPhase: 1.35,
        attackAnim: 0,
        alive: false,
        deathAnim: 1.0,
      },
      2.4
    );
    assertAllNumbersFinite(dead, `demonPoseDead(${rigType})`);
    assert.ok(dead.collapsePitch > 1.2, `${rigType} death must collapse forward/back`);
    assert.ok(dead.scaleY < 0.45, `${rigType} death must flatten scaleY`);
  }

  // Active wing flap on winged demons across time
  for (const wingedRig of ['malebranche', 'harpy', 'barbariccia', 'cocytus_archfiend']) {
    const samples = [0.15, 0.45, 0.75, 1.05].map(
      (ts) => computeDemonPose({ rigType: wingedRig, walkPhase: 0.8, attackAnim: 0.4, alive: true }, ts).wingFlap
    );
    const maxAmp = Math.max(...samples.map((v) => Math.abs(v)));
    const spread = Math.max(...samples) - Math.min(...samples);
    assert.ok(maxAmp > 0.25 && spread > 0.25, `${wingedRig} must actively flap wings across time`);
  }

  // Ophanim 3-axis ring counter-rotation
  const oph = computeDemonPose({ rigType: 'ophanim_wheel', attackAnim: 0.5, alive: true }, 2.1);
  assert.ok(Math.abs(oph.ringSpinX) > 0.5, 'ophanim_wheel must spin ringSpinX');
  assert.ok(Math.abs(oph.ringSpinY) > 0.5, 'ophanim_wheel must spin ringSpinY');
  assert.ok(Math.abs(oph.ringSpinZ) > 0.5, 'ophanim_wheel must spin ringSpinZ');
  assert.ok(oph.hoverY > 0.25, 'ophanim_wheel must hover above floor');

  // Cerberus 3-head independent snap
  const cerb = computeDemonPose({ rigType: 'cerberus_hound', heads: 3, walkPhase: 1.0, attackAnim: 0.6, alive: true }, 0.75);
  assert.ok(Math.abs(cerb.headSnap0) > 0.1, 'cerberus headSnap0 must animate');
  assert.ok(Math.abs(cerb.headSnap1) > 0.1, 'cerberus headSnap1 must animate');
  assert.ok(Math.abs(cerb.headSnap2) > 0.1, 'cerberus headSnap2 must animate');
  assert.notEqual(cerb.headSnap0, cerb.headSnap1, 'cerberus 3 heads should have distinct phase offsets');

  // Cocytus Arch-Fiend 6-wing & 3-head boss pose
  const malakor = computeDemonPose({ rigType: 'cocytus_archfiend', heads: 3, attackAnim: 0.5, attackType: 'nova', alive: true }, 1.1);
  assert.ok(Math.abs(malakor.wingFlap) > 0.05, 'Malakor upper wings must flap');
  assert.ok(Math.abs(malakor.secondaryWingFlap) > 0.05, 'Malakor mid wings must flap');
  assert.ok(Math.abs(malakor.tertiaryWingFlap) > 0.05, 'Malakor lower wings must flap');
  assert.ok(Math.abs(malakor.censerOrbit) > 0.5, 'Malakor orbiting soul-censers must revolve');
});

test('createSpaceMarineRig builds valid Three.js hierarchy and applyMarineTierVisuals updates Tiers 0..4 cleanly', () => {
  const rig = createSpaceMarineRig();
  assert.ok(rig instanceof THREE.Group, 'Space Marine rig must be a THREE.Group');
  assert.ok(rig.children.length >= 2, 'Space Marine rig must contain shadow and articulated skeleton');

  const expectedColors = [];
  for (let tier = 0; tier <= 4; tier++) {
    const loadout = {
      armorTier: tier,
      helmetTier: tier,
      chainsawTier: tier,
      rangedTier: tier,
      hasArmor: tier > 0,
      hasHelmet: tier > 0,
      hasChainsaw: tier > 0,
      hasRanged: tier > 0,
      highestTier: tier,
    };
    const style = getMarineTierStyle(loadout);
    assert.equal(style.armorTier, tier);
    applyMarineTierVisuals(rig, loadout);

    const { parts, materials } = rig.userData;
    assert.equal(parts.armorPlates.visible, tier > 0, `Tier ${tier} armorPlates visibility`);
    assert.equal(parts.helmetGroup.visible, tier > 0, `Tier ${tier} helmet visibility`);
    assert.equal(parts.pilotHead.visible, tier === 0, `Tier ${tier} pilotHead visibility`);
    assert.equal(parts.chainsawGroup.visible, tier > 0, `Tier ${tier} chainsaw visibility`);
    assert.equal(parts.rangedGroup.visible, tier > 0, `Tier ${tier} ranged weapon visibility`);
    assert.equal(parts.haloWings.visible, tier === 4, `Tier ${tier} solar relic haloWings visibility`);
    assert.equal(parts.relicAura.visible, tier === 4, `Tier ${tier} solar relic aura visibility`);
    expectedColors.push(materials.primary.color.getHexString());
  }

  // Distinct primary armor colors across Tiers 0..4
  assert.equal(new Set(expectedColors).size, 5, 'Tiers 0..4 must produce 5 distinct armor material palettes');

  // Verify animation mutates joints cleanly
  const pose = animateSpaceMarineRig(
    rig,
    { alive: true, vx: 4.0, vy: 1.0, walkPhase: 1.1, facing: 0.4, aimAngle: 0.5, attackAnim: 0.7, attackType: 'chainsaw', hitFlash: 0.1 },
    1.5
  );
  assertAllNumbersFinite(pose, 'animatedMarinePose');
  assert.equal(rig.rotation.y, engineAngleToThreeYaw(0.4));
});

test('createMedievalDemonRig builds valid Three.js hierarchies in headless Node for every archetype in ENEMY_ARCHETYPES', () => {
  const entries = Object.entries(ENEMY_ARCHETYPES);
  assert.ok(entries.length >= 13, 'Expected all 13 medieval demonology archetypes');

  for (const [id, spec] of entries) {
    const rig = createMedievalDemonRig(spec);
    assert.ok(rig instanceof THREE.Group, `${id} rig must be a THREE.Group`);
    assert.equal(rig.userData.rigType, spec.rigType, `${id} must record its rigType`);

    let meshCount = 0;
    rig.traverse((obj) => {
      if (obj instanceof THREE.Mesh) meshCount++;
    });
    assert.ok(meshCount >= 6, `${id} (${spec.rigType}) should contain rich multi-part 3D meshes (got ${meshCount})`);

    if (id === 'cerberean_hound') {
      assert.equal(rig.userData.joints.heads.length, 3, 'cerberean_hound must build 3 snapping heads');
      assert.equal(rig.userData.joints.quadLegs.length, 4, 'cerberean_hound must build 4 quadruped legs');
    }
    if (id === 'stygian_hound') {
      assert.equal(rig.userData.joints.heads.length, 1, 'stygian_hound must build 1 head');
      assert.equal(rig.userData.joints.quadLegs.length, 4, 'stygian_hound must build 4 quadruped legs');
    }
    if (id === 'fallen_ophanim') {
      assert.equal(rig.userData.joints.rings.length, 3, 'fallen_ophanim must build 3 interlocking rings');
    }
    if (id === 'malakor_cocytus') {
      assert.equal(rig.userData.joints.heads.length, 3, 'Malakor boss must build 3 crowned heads');
      assert.equal(rig.userData.joints.wings.length, 3, 'Malakor boss must build 3 wing pairs (6 wings)');
      assert.ok(rig.userData.joints.censerOrbit, 'Malakor boss must include orbiting soul-censers');
    }

    // Run live animation tick in headless Node
    const pose = animateMedievalDemonRig(
      rig,
      { ...spec, facing: 1.2, walkPhase: 2.1, attackAnim: 0.45, hitFlash: 0.08, alive: true, deathAnim: 0 },
      1.8
    );
    assertAllNumbersFinite(pose, `animate(${id})`);
  }
});

test('Mixamo GLB overrides auto-animate via animateMedievalDemonRig and bisect with world-aligned tumbling clip planes', () => {
  try {
    registerGlbRigOverride('malebranche', () => {
      const group = new THREE.Group();
      const hips = new THREE.Bone();
      hips.name = 'mixamorig:Hips';
      hips.position.set(0, 0.9, 0);
      const rLeg = new THREE.Bone();
      rLeg.name = 'mixamorig:RightUpLeg';
      const lLeg = new THREE.Bone();
      lLeg.name = 'mixamorig:LeftUpLeg';
      const rHand = new THREE.Bone();
      rHand.name = 'mixamorig:RightHand';
      hips.add(rLeg, lLeg, rHand);
      group.add(hips);
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 1.6, 0.4),
        new THREE.MeshStandardMaterial({ color: '#5c1f1a' })
      );
      body.position.y = 0.8;
      group.add(body);
      return group;
    });

    assert.ok(Array.isArray(MIXAMO_SOCKET_ALIASES.hand_R));
    const rig = createMedievalDemonRig({ rigType: 'malebranche' });
    assert.equal(rig.userData.isGlbOverride, true);
    assert.ok(rig.userData.sockets.hand_R, 'colon-prefixed mixamorig:RightHand should auto-discover');

    const spear = new THREE.Group();
    const mount = attachGearToSocket(rig, 'hand_R', spear);
    assert.equal(mount.attached, true);
    assert.equal(mount.parentName, 'mixamorig:RightHand');

    const pose = animateMedievalDemonRig(
      rig,
      { rigType: 'malebranche', facing: 0.5, walkPhase: 1.4, attackAnim: 0.3, alive: true },
      1.1
    );
    assertAllNumbersFinite(pose, 'mixamoGlbDemonPose');
    const lLeg = rig.getObjectByName('mixamorig:LeftUpLeg');
    assert.ok(Math.abs(lLeg.rotation.x) > 0.2, 'Mixamo GLB override must auto-drive leg stride');

    // Verify world-space clipping plane tumbles cleanly with topHalf rotation
    const { topHalf, topPlane } = createBisectedRigHalves(
      rig,
      { normal: [0, 1, 0], cutY: 0.95, cauterized: false, glowColor: '#991b1b' },
      '#991b1b'
    );
    topHalf.position.set(4, 1.2, 6);
    topHalf.rotation.set(Math.PI * 0.5, 0, 0);
    topHalf.updateMatrixWorld(true);
    topPlane.copy(topHalf.userData.localCutPlane).applyMatrix4(topHalf.matrixWorld);
    assert.ok(Math.abs(topPlane.normal.y) < 1e-4, 'rotated half plane normal must tilt out of +Y');
    assert.ok(Math.abs(Math.abs(topPlane.normal.z) - 1.0) < 1e-4, '90deg X rotation tilts +Y normal to +Z');
  } finally {
    clearGlbRigOverride();
  }
});

test('applyTnLWispyMaterial patches procedural demon rigs and mock Mixamo GLB SkinnedMesh hierarchies with aWispWeight and live uniform updates', () => {
  // 1. Procedural wispy demon rigs
  const wispySpecs = [
    ['censer_wraith', 'spectral_wisp'],
    ['harpy', 'demon_wings'],
    ['malebranche', 'demon_wings'],
    ['scourge_fiend', 'hellfire_tendrils'],
    ['cocytus_archfiend', 'hellfire_tendrils'],
  ];

  for (const [rigType, preset] of wispySpecs) {
    const rig = createMedievalDemonRig({ rigType });
    const res = applyTnLWispyMaterial(rig, { preset });
    assert.ok(res.meshCount >= 6, `${rigType} should patch all demon meshes (got ${res.meshCount})`);
    assert.ok(rig.userData.tnlWispy?.uniforms, `${rigType} must store userData.tnlWispy.uniforms`);
    assert.equal(rig.userData.tnlWispy.params.preset, preset);

    let wispMeshCount = 0;
    let maxWeight = 0;
    rig.traverse((obj) => {
      if (!obj.isMesh || obj.name === 'contact_shadow' || obj.name === 'relic_aura') return;
      const attr = obj.geometry.getAttribute('aWispWeight');
      assert.ok(attr, `${rigType} mesh ${obj.name} must have aWispWeight`);
      assert.equal(attr.count, obj.geometry.attributes.position.count);
      for (let i = 0; i < attr.count; i++) {
        const w = attr.getX(i);
        assert.ok(Number.isFinite(w) && w >= 0 && w <= 1, 'aWispWeight must stay in [0, 1]');
        if (w > maxWeight) maxWeight = w;
      }
      wispMeshCount++;
    });
    assert.equal(wispMeshCount, res.meshCount);
    assert.ok(maxWeight > 0.25, `${rigType} should have non-zero wispy tips (max=${maxWeight})`);

    // Step velocity whip + uniform update across frames with zero NaNs
    const whip = createVelocityWhipState(0, 0, 0);
    for (let step = 1; step <= 8; step++) {
      const whipVec = computeVelocityWhipState(
        whip,
        step * 0.14,
        0,
        step * 0.05,
        engineAngleToThreeYaw(0.25),
        step === 5 ? 0.5 : 0,
        0.016
      );
      const uniforms = updateTnLWispyUniforms(rig, step * 0.1, whipVec);
      assert.ok(Number.isFinite(uniforms.uTnlTime.value));
      assert.ok(Number.isFinite(uniforms.uTnlWhip.value.x));
      assert.ok(Number.isFinite(uniforms.uTnlWhip.value.y));
      assert.ok(Number.isFinite(uniforms.uTnlWhip.value.z));
      assert.ok(Number.isFinite(uniforms.uTnlWhip.value.w));
    }
  }

  // 2. Mock Mixamo GLB SkinnedMesh with vertex colors and rear barbed tail
  try {
    registerGlbRigOverride('scourge_fiend', () => {
      const group = new THREE.Group();
      const hips = new THREE.Bone();
      hips.name = 'mixamorig:Hips';
      hips.position.set(0, 0.9, 0);
      const spine = new THREE.Bone();
      spine.name = 'mixamorig:Spine';
      spine.position.set(0, 0.3, 0);
      hips.add(spine);
      group.add(hips);

      const geo = new THREE.BoxGeometry(0.6, 1.4, 2.2, 2, 2, 4);
      const vCount = geo.attributes.position.count;
      const skinIndices = new Uint16Array(vCount * 4);
      const skinWeights = new Float32Array(vCount * 4);
      const colors = new Float32Array(vCount * 3);
      for (let i = 0; i < vCount; i++) {
        skinIndices[i * 4] = 0;
        skinWeights[i * 4] = 1.0;
        const z = geo.attributes.position.getZ(i);
        colors[i * 3] = z < -0.5 ? 1.0 : 0.0;
        colors[i * 3 + 1] = 0.0;
        colors[i * 3 + 2] = 0.0;
      }
      geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
      geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

      const mat = new THREE.MeshStandardMaterial({ color: '#7f1d1d', vertexColors: true });
      const skinned = new THREE.SkinnedMesh(geo, mat);
      skinned.name = 'tripo_demon_skinned';
      skinned.position.set(0, 0.85, -0.3);
      const skeleton = new THREE.Skeleton([hips, spine]);
      skinned.bind(skeleton);
      group.add(skinned);
      return group;
    });

    const glbRig = createMedievalDemonRig({ rigType: 'scourge_fiend' });
    assert.equal(glbRig.userData.isGlbOverride, true);
    const applied = applyTnLWispyMaterial(glbRig, { preset: 'barbed_tail_fiend' });
    assert.equal(applied.meshCount, 1);

    const skinned = glbRig.getObjectByName('tripo_demon_skinned');
    const origMat = skinned.material;
    assert.ok(skinned.geometry.getAttribute('aWispWeight'), 'SkinnedMesh must get aWispWeight');

    // Switch live to vertex_color mode without recreating material
    recomputeTnLWispMask(glbRig, { autoMaskMode: 'vertex_color', stiffness: 0.1 });
    assert.equal(skinned.material, origMat, 'recomputeTnLWispMask must preserve material instance');
    const wAttr = skinned.geometry.getAttribute('aWispWeight');
    let paintedHigh = 0;
    let unpaintedLow = 0;
    for (let i = 0; i < wAttr.count; i++) {
      const cR = skinned.geometry.attributes.color.getX(i);
      const w = wAttr.getX(i);
      if (cR > 0.5 && w > 0.8) paintedHigh++;
      if (cR < 0.5 && w < 0.05) unpaintedLow++;
    }
    assert.ok(paintedHigh > 0 && unpaintedLow > 0, 'vertex_color mode must honor geometry.attributes.color');

    // Switch live to lower_hem and full_wisp
    recomputeTnLWispMask(glbRig, { autoMaskMode: 'lower_hem' });
    assert.equal(glbRig.userData.tnlWispy.params.autoMaskMode, 'lower_hem');
    recomputeTnLWispMask(glbRig, { autoMaskMode: 'full_wisp' });
    assert.equal(glbRig.userData.tnlWispy.params.autoMaskMode, 'full_wisp');
  } finally {
    clearGlbRigOverride();
  }
});

test('createBisectedRigHalves succeeds cleanly on T&L-wispy-patched procedural and SkinnedMesh demon rigs', () => {
  // Procedural wispy demon rig
  const wraith = createMedievalDemonRig({ rigType: 'censer_wraith' });
  applyTnLWispyMaterial(wraith, { preset: 'spectral_wisp' });
  updateTnLWispyUniforms(wraith, 2.4, [-0.35, 0.1, 0.25, 0.7]);

  const { topHalf, bottomHalf, topPlane, bottomPlane } = createBisectedRigHalves(
    wraith,
    { normal: [0.15, 0.98, 0], cutY: 0.92, cauterized: true, glowColor: '#ff8a1f' },
    '#38bdf8'
  );

  assert.ok(topHalf instanceof THREE.Group);
  assert.ok(bottomHalf instanceof THREE.Group);
  assert.ok(topHalf.userData.meshCount >= 6);
  assert.ok(bottomHalf.userData.meshCount >= 6);
  assert.ok(topPlane.normal.dot(bottomPlane.normal) < -0.99, 'bisection clip planes must oppose');

  let topWispCarried = 0;
  let botWispCarried = 0;
  topHalf.traverse((obj) => {
    if (!obj.isMesh || obj.name.startsWith('cut_cap_')) return;
    if (obj.geometry.getAttribute('aWispWeight')) topWispCarried++;
    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    assert.equal(mat.clippingPlanes?.[0], topPlane, 'topHalf mesh must clip against topPlane');
  });
  bottomHalf.traverse((obj) => {
    if (!obj.isMesh || obj.name.startsWith('cut_cap_')) return;
    if (obj.geometry.getAttribute('aWispWeight')) botWispCarried++;
    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    assert.equal(mat.clippingPlanes?.[0], bottomPlane, 'bottomHalf mesh must clip against bottomPlane');
  });
  assert.equal(topWispCarried, topHalf.userData.meshCount, 'all topHalf meshes must carry over aWispWeight');
  assert.equal(botWispCarried, bottomHalf.userData.meshCount, 'all bottomHalf meshes must carry over aWispWeight');

  // Verify bisected T&L material shader compilation keeps both aWispWeight and clipping_planes
  let checkedBisectedMat = false;
  topHalf.traverse((obj) => {
    if (checkedBisectedMat || !obj.isMesh || obj.name.startsWith('cut_cap_')) return;
    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    if (mat?.userData?.tnlWispyPatched) {
      const mockShader = {
        uniforms: {},
        vertexShader: THREE.ShaderLib.standard.vertexShader,
        fragmentShader: THREE.ShaderLib.standard.fragmentShader,
      };
      mat.onBeforeCompile(mockShader, null);
      assert.ok(mockShader.vertexShader.includes('attribute float aWispWeight'));
      assert.ok(mockShader.vertexShader.includes('#include <clipping_planes_vertex>'));
      assert.ok(mockShader.fragmentShader.includes('#include <clipping_planes_fragment>'));
      assert.ok(mockShader.fragmentShader.includes('uTnlRimColor'));
      checkedBisectedMat = true;
    }
  });
  assert.equal(checkedBisectedMat, true, 'bisected half should preserve T&L shader hook cleanly');

  // SkinnedMesh Mixamo GLB rig patched with T&L Wispy then bisected
  const hips = new THREE.Bone();
  hips.name = 'mixamorig:Hips';
  const skinGeo = new THREE.BoxGeometry(0.5, 1.5, 1.4, 2, 2, 3);
  const vCount = skinGeo.attributes.position.count;
  const sIdx = new Uint16Array(vCount * 4);
  const sW = new Float32Array(vCount * 4);
  for (let i = 0; i < vCount; i++) {
    sIdx[i * 4] = 0;
    sW[i * 4] = 1.0;
  }
  skinGeo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sIdx, 4));
  skinGeo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sW, 4));
  const skinnedMesh = new THREE.SkinnedMesh(skinGeo, new THREE.MeshStandardMaterial({ color: '#6d2a22' }));
  skinnedMesh.position.y = 0.85;
  skinnedMesh.bind(new THREE.Skeleton([hips]));
  const glbGroup = new THREE.Group();
  glbGroup.add(hips, skinnedMesh);

  applyTnLWispyMaterial(glbGroup, { preset: 'barbed_tail_fiend' });
  const skinHalves = createBisectedRigHalves(
    glbGroup,
    { normal: [0, 1, 0], cutY: 0.9, cauterized: false, glowColor: '#991b1b' },
    '#991b1b'
  );
  let skinnedTopWisp = 0;
  skinHalves.topHalf.traverse((obj) => {
    if (obj.isMesh && !obj.name.startsWith('cut_cap_') && obj.geometry.getAttribute('aWispWeight')) {
      skinnedTopWisp++;
    }
  });
  assert.equal(skinnedTopWisp, 1, 'bisected SkinnedMesh topHalf must retain aWispWeight after snapshot');
});


