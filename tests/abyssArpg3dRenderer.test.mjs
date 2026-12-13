import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import {
  ENEMY_RIG_TYPES,
  ENEMY_ARCHETYPES,
} from '../src/arpg/abyssArpgEngine.js';

import {
  ARPG_3D_RENDER_MODES,
  computeMarinePose,
  computeDemonPose,
  getMarineTierStyle,
  createSpaceMarineRig,
  applyMarineTierVisuals,
  animateSpaceMarineRig,
  createMedievalDemonRig,
  animateMedievalDemonRig,
  engineAngleToThreeYaw,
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
