import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';

import { generateDungeonFloor, ENEMY_ARCHETYPES } from '../src/arpg/abyssArpgEngine.js';
import {
  FLOOR_ARCH_PROFILES,
  getFloorArchProfile,
  buildFloorArchitectureLayout,
} from '../src/arpg/abyssArpgGothicArch.js';
import {
  STANDARD_RIG_SOCKETS,
  registerGlbRigOverride,
  clearGlbRigOverride,
  getRegisteredGlbRigIds,
  registerGlbPropOverride,
  clearGlbPropOverride,
  getRegisteredGlbPropIds,
  registerArpgPbrTextureSet,
  getArpgPbrTextureSet,
  getRegisteredPbrTextureIds,
  attachGearToSocket,
  createSpaceMarineRig,
  createMedievalDemonRig,
  animateSpaceMarineRig,
  animateMedievalDemonRig,
  createMoltenLavaMaterial,
  createStoneGargoyleMesh,
  createGothicSetPieceGroup,
  animateGothicSetPieces,
} from '../src/arpg/abyssArpg3dRenderer.js';
import {
  ARPG_PBR_TEXTURE_MANIFEST,
  ARPG_GLB_PROP_MANIFEST,
} from '../src/arpg/abyssArpgGlbLoader.js';

test('FLOOR_ARCH_PROFILES progresses monotonically from dark gothic stone (Floor 1) to gargoyled lava tubes (Floor 4) and Malakor Lava Pit (Floor 5)', () => {
  assert.equal(FLOOR_ARCH_PROFILES.length, 5);
  assert.equal(getFloorArchProfile(1).id, 'dark_gothic_catacomb');
  assert.equal(getFloorArchProfile(1).lancetArches, true);
  assert.equal(getFloorArchProfile(1).lavaFalls, false);
  assert.equal(getFloorArchProfile(1).wallWarp, 0);

  assert.equal(getFloorArchProfile(2).id, 'scorched_bastion');
  assert.ok(getFloorArchProfile(2).gargoyleDensity > 0);
  assert.equal(getFloorArchProfile(2).chains, true);

  assert.equal(getFloorArchProfile(3).id, 'warped_ossuary_vaults');
  assert.equal(getFloorArchProfile(3).ossuaryRibs, true);

  assert.equal(getFloorArchProfile(4).id, 'gargoyled_lava_tubes');
  assert.equal(getFloorArchProfile(4).lavaTubes, true);
  assert.equal(getFloorArchProfile(4).lavaFalls, true);

  assert.equal(getFloorArchProfile(5).id, 'malakor_lava_pit');
  assert.equal(getFloorArchProfile(5).lavaPitArena, true);

  // Cathedral wall heights tower well above the 2-unit Space Marine across all 5 floors
  for (let f = 1; f <= 5; f++) {
    assert.ok(
      getFloorArchProfile(f).wallHeight >= 3.5,
      `Floor ${f} wallHeight must be >= 3.5 for cathedral scale (got ${getFloorArchProfile(f).wallHeight})`
    );
  }

  // Wall warp and volcanic ember intensity increase toward the inferno
  for (let f = 1; f < 5; f++) {
    assert.ok(
      getFloorArchProfile(f + 1).wallWarp > getFloorArchProfile(f).wallWarp,
      `Floor ${f + 1} wallWarp must exceed Floor ${f}`
    );
  }
  assert.ok(getFloorArchProfile(5).emberDensity > getFloorArchProfile(1).emberDensity * 8);
});

test('buildFloorArchitectureLayout is deterministic and generates gothic arches on Floor 1, gargoyle lava-falls on Floor 4, and Lava Pit Arena on Floor 5', () => {
  const f1a = buildFloorArchitectureLayout(generateDungeonFloor(1, 1986));
  const f1b = buildFloorArchitectureLayout(generateDungeonFloor(1, 1986));
  assert.deepEqual(f1a, f1b, 'Floor 1 architectural layout must be strictly deterministic');
  assert.ok(f1a.arches.length > 0, 'Floor 1 must place pointed gothic lancet arches');
  assert.ok(f1a.buttresses.length > 0, 'Floor 1 must place gothic wall buttresses');
  assert.equal(f1a.gargoyles.length, 0, 'Floor 1 grounded gothic catacomb starts with no lava gargoyles');
  assert.equal(f1a.lavaPit, null);

  const f2 = buildFloorArchitectureLayout(generateDungeonFloor(2, 1986));
  assert.ok(f2.gargoyles.length > 0, 'Floor 2 must begin placing perched stone gargoyles');
  assert.ok(f2.chains.length > 0, 'Floor 2 must place draped iron chains');
  assert.ok(f2.lavaChannels.length > 0, 'Floor 2 must include glowing sub-floor basalt fissures');

  const f4 = buildFloorArchitectureLayout(generateDungeonFloor(4, 1986));
  const f4LavaGargoyles = f4.gargoyles.filter((g) => g.spoutsLava);
  assert.ok(f4LavaGargoyles.length > 0, 'Floor 4 impossible lava tubes must place gargoyles pouring molten lava falls');
  assert.ok(f4.props.some((p) => p.type === 'lava_stalagmite'), 'Floor 4 must place volcanic lava-tube stalagmites');
  assert.ok(f4.emberEmitters.length > 0, 'Floor 4 must place volcanic ember emitters');

  const f5 = buildFloorArchitectureLayout(generateDungeonFloor(5, 1986));
  assert.ok(f5.lavaPit, 'Floor 5 must generate the Malakor Obsidian Lava Pit Arena');
  assert.equal(f5.lavaPit.monoliths.length, 8, 'Floor 5 Lava Pit must be ringed by 8 perimeter gargoyle monoliths');
  const monolithGargoyles = f5.gargoyles.filter((g) => g.monolith && g.spoutsLava);
  assert.equal(monolithGargoyles.length, 8, 'All 8 Floor 5 monoliths must have lava-pouring gargoyles');
  const anchorChains = f5.chains.filter((c) => c.heavy);
  assert.equal(anchorChains.length, 4, 'Floor 5 Lava Pit island must be tethered by 4 colossal iron anchor chains');
});

test('createMoltenLavaMaterial and createStoneGargoyleMesh build valid headless Three.js objects with and without lava falls', () => {
  const lavaMat = createMoltenLavaMaterial({ scale: 1.5, speed: 1.2 });
  assert.ok(lavaMat instanceof THREE.ShaderMaterial, 'createMoltenLavaMaterial must return a THREE.ShaderMaterial');
  assert.ok(lavaMat.uniforms.uTime, 'lava shader must define uTime uniform');
  assert.equal(lavaMat.uniforms.uTime.value, 0);
  assert.ok(lavaMat.fragmentShader.includes('uTime'), 'fragment shader must animate with uTime');

  const dryGargoyle = createStoneGargoyleMesh({ scale: 0.9, spoutsLava: false, fallHeight: 1.5 });
  assert.ok(dryGargoyle instanceof THREE.Group, 'dry stone gargoyle must be a THREE.Group');
  assert.equal(dryGargoyle.userData.spoutsLava, false);
  assert.equal(dryGargoyle.userData.lavaFalls.length, 0);
  assert.equal(dryGargoyle.getObjectByName('gargoyle_lava_fall'), undefined);

  let dryMeshes = 0;
  dryGargoyle.traverse((obj) => {
    if (obj instanceof THREE.Mesh) dryMeshes++;
  });
  assert.ok(dryMeshes >= 12, `dry stone gargoyle should have sculpted multi-part geometry (got ${dryMeshes})`);

  const lavaGargoyle = createStoneGargoyleMesh({ scale: 1.25, spoutsLava: true, fallHeight: 2.8 });
  assert.ok(lavaGargoyle instanceof THREE.Group, 'lava-spouting stone gargoyle must be a THREE.Group');
  assert.equal(lavaGargoyle.userData.spoutsLava, true);
  assert.equal(lavaGargoyle.userData.lavaFalls.length, 1);
  assert.ok(lavaGargoyle.getObjectByName('gargoyle_lava_fall'), 'spouting gargoyle must include vertical lava-fall mesh');

  let lavaMeshes = 0;
  lavaGargoyle.traverse((obj) => {
    if (obj instanceof THREE.Mesh) lavaMeshes++;
  });
  assert.ok(lavaMeshes > dryMeshes, 'lava-spouting gargoyle must add molten stream meshes over dry gargoyle');
});

test('createGothicSetPieceGroup builds valid Three.js hierarchies for Floors 1..5 including Floor 5 Malakor Lava Pit Arena', () => {
  for (let floorNum = 1; floorNum <= 5; floorNum++) {
    const dungeon = generateDungeonFloor(floorNum, 1986);
    const layout = buildFloorArchitectureLayout(dungeon);
    const group = createGothicSetPieceGroup(layout);

    assert.ok(group instanceof THREE.Group, `Floor ${floorNum} set-pieces must be a THREE.Group`);
    assert.ok(group.children.length > 0, `Floor ${floorNum} set-piece group must be non-empty`);
    assert.equal(group.userData.floorNum, floorNum);

    let meshCount = 0;
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh || obj instanceof THREE.Points) {
        meshCount++;
      }
    });
    assert.ok(meshCount > 10, `Floor ${floorNum} should contain rich architectural meshes (got ${meshCount})`);

    if (floorNum === 1) {
      assert.ok(group.getObjectByName('gothic_arches'), 'Floor 1 must build pointed gothic lancet arches');
      assert.ok(group.getObjectByName('gothic_buttresses'), 'Floor 1 must build gothic buttresses');
      assert.equal(group.getObjectByName('malakor_lava_pit'), undefined);
    }

    if (floorNum === 4) {
      assert.ok(group.getObjectByName('gothic_gargoyles'), 'Floor 4 must build lava-tube gargoyles');
      assert.ok(group.userData.lavaFalls.length > 0, 'Floor 4 must track animated gargoyle lava-falls');
      assert.ok(group.getObjectByName('volcanic_embers') instanceof THREE.Points, 'Floor 4 must build volcanic ember Points');
    }

    if (floorNum === 5) {
      const pitGroup = group.getObjectByName('malakor_lava_pit');
      assert.ok(pitGroup instanceof THREE.Group, 'Floor 5 must build malakor_lava_pit group');
      const sea = pitGroup.getObjectByName('lava_pit_sea');
      assert.ok(sea instanceof THREE.Mesh, 'Floor 5 must include churning lava_pit_sea mesh');
      assert.ok(sea.material instanceof THREE.ShaderMaterial, 'Floor 5 lava sea must use molten lava ShaderMaterial');
      assert.ok(pitGroup.getObjectByName('sacrificial_dais'), 'Floor 5 must build stepped sacrificial_dais');

      const monolithsGroup = pitGroup.getObjectByName('lava_pit_monoliths');
      assert.ok(monolithsGroup instanceof THREE.Group, 'Floor 5 must build lava_pit_monoliths group');
      assert.equal(monolithsGroup.children.length, 8, 'Floor 5 must contain 8 perimeter obsidian monoliths');

      assert.ok(group.userData.lavaFalls.length >= 8, 'Floor 5 must include at least 8 monolith gargoyle lava-falls');
      const anchorChains = group.getObjectByName('anchor_iron_chains');
      assert.ok(anchorChains instanceof THREE.InstancedMesh, 'Floor 5 must include colossal anchor_iron_chains');

      const embers = group.getObjectByName('volcanic_embers');
      assert.ok(embers instanceof THREE.Points, 'Floor 5 must build rising volcanic_embers THREE.Points');

      // Verify live animation tick mutates lava uTime and rising ember positions cleanly
      const posAttr = embers.geometry.getAttribute('position');
      const yBefore = posAttr.array[1];
      animateGothicSetPieces(group, 2.75);
      assert.equal(sea.material.uniforms.uTime.value, 2.75);
      assert.notEqual(posAttr.array[1], yBefore, 'animateGothicSetPieces must move rising volcanic embers');
      assert.ok(Number.isFinite(posAttr.array[1]), 'ember positions must remain finite');
    }
  }
});

test('ARPG seamless PBR architectural texture sets and hero prop GLB drop-in override registries work cleanly', () => {
  const texDir = path.resolve(process.cwd(), 'public/assets/textures/arpg');
  const setEntries = Object.values(ARPG_PBR_TEXTURE_MANIFEST);
  assert.equal(setEntries.length, 6, 'Must define all 6 Gothic-to-Inferno PBR texture sets');
  for (const spec of setEntries) {
    for (const key of ['albedo', 'normal', 'roughness']) {
      const filePath = path.join(texDir, spec[key]);
      assert.ok(fs.existsSync(filePath), `Missing generated PBR texture file: ${spec[key]}`);
      assert.ok(fs.statSync(filePath).size > 1024, `PBR texture file too small: ${spec[key]}`);
    }
  }

  const propManifestPath = path.resolve(process.cwd(), 'public/assets/models/arpg/props/manifest.json');
  assert.ok(fs.existsSync(propManifestPath), 'Props manifest.json must exist for zero-404 hero prop drop-in');
  const propManifest = JSON.parse(fs.readFileSync(propManifestPath, 'utf8'));
  assert.deepEqual(propManifest.supportedProps.sort(), Object.keys(ARPG_GLB_PROP_MANIFEST).sort());
  const propDir = path.dirname(propManifestPath);
  for (const propId of propManifest.available || []) {
    const spec = ARPG_GLB_PROP_MANIFEST[propId];
    assert.ok(spec, `manifest.available prop '${propId}' must exist in ARPG_GLB_PROP_MANIFEST`);
    const glbPath = path.join(propDir, spec.file);
    assert.ok(fs.existsSync(glbPath), `Missing hero prop GLB on disk: ${spec.file}`);
    const stat = fs.statSync(glbPath);
    assert.ok(stat.size > 10000 && stat.size < 2.5 * 1024 * 1024, `Hero prop ${spec.file} size out of optimized range (${stat.size} bytes)`);
    const header = fs.readFileSync(glbPath).subarray(0, 4).toString('ascii');
    assert.equal(header, 'glTF', `${spec.file} must have valid glTF 2.0 binary header`);
  }

  // PBR texture set registration contract
  const dummyTex = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
  registerArpgPbrTextureSet('test_stone_set', { map: dummyTex });
  assert.ok(getRegisteredPbrTextureIds().includes('test_stone_set'));
  assert.equal(getArpgPbrTextureSet('test_stone_set')?.map, dummyTex);

  // Hero prop GLB override registry swaps procedural gargoyles, monoliths, and sarcophagi automatically
  clearGlbPropOverride();
  assert.deepEqual(getRegisteredGlbPropIds(), []);
  assert.throws(() => registerGlbPropOverride('', () => new THREE.Group()), TypeError);
  assert.throws(() => registerGlbPropOverride('prop_gargoyle', null), TypeError);

  try {
    registerGlbPropOverride('prop_gargoyle', () => {
      const g = new THREE.Group();
      g.name = 'custom_tripo_gargoyle';
      g.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.0, 0.5), new THREE.MeshStandardMaterial()));
      return g;
    });
    registerGlbPropOverride('prop_lava_monolith', () => {
      const g = new THREE.Group();
      g.name = 'custom_tripo_monolith';
      g.add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 4.0, 1.0), new THREE.MeshStandardMaterial()));
      return g;
    });
    assert.deepEqual(getRegisteredGlbPropIds().sort(), ['prop_gargoyle', 'prop_lava_monolith']);

    const f5Layout = buildFloorArchitectureLayout(generateDungeonFloor(5, 1986));
    const f5Group = createGothicSetPieceGroup(f5Layout);
    assert.ok(f5Group.getObjectByName('custom_tripo_gargoyle'), 'Floor 5 must mount registered prop_gargoyle override');
    assert.ok(f5Group.getObjectByName('custom_tripo_monolith'), 'Floor 5 must mount registered prop_lava_monolith override');
    assert.ok(f5Group.userData.lavaFalls.length >= 8, 'Custom gargoyle GLB override must preserve animated lava falls');
  } finally {
    clearGlbPropOverride();
  }
  assert.deepEqual(getRegisteredGlbPropIds(), []);
});

test('GLB Character Rig Override & Bone Socket contract supports procedural rigs, custom GLB overrides, and socket gear mounting', () => {
  assert.deepEqual(STANDARD_RIG_SOCKETS, [
    'hand_R',
    'hand_L',
    'head',
    'shoulders',
    'back_wings',
    'chest_core',
  ]);

  clearGlbRigOverride();
  assert.deepEqual(getRegisteredGlbRigIds(), []);

  // Validation guards
  assert.throws(() => registerGlbRigOverride('', () => new THREE.Group()), TypeError);
  assert.throws(() => registerGlbRigOverride(null, () => new THREE.Group()), TypeError);
  assert.throws(() => registerGlbRigOverride('space_marine', 'not_a_fn'), TypeError);

  // 1) Procedural Space Marine rig exposes all 6 STANDARD_RIG_SOCKETS and mounts gear cleanly
  const procMarine = createSpaceMarineRig();
  for (const socketName of STANDARD_RIG_SOCKETS) {
    assert.ok(
      procMarine.userData.sockets?.[socketName] instanceof THREE.Group,
      `Procedural Space Marine must expose THREE.Group socket ${socketName}`
    );
  }
  const relicBlade = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.8), new THREE.MeshStandardMaterial());
  relicBlade.name = 'test_relic_chainsaw';
  const mountRes = attachGearToSocket(procMarine, 'hand_R', relicBlade);
  assert.equal(mountRes.attached, true);
  assert.equal(mountRes.socketName, 'hand_R');
  assert.equal(mountRes.parentName, 'hand_R');
  assert.equal(relicBlade.parent, procMarine.userData.sockets.hand_R);

  // Missing socket and invalid args fail cleanly without throwing
  const missRes = attachGearToSocket(procMarine, 'nonexistent_socket', new THREE.Group());
  assert.equal(missRes.attached, false);
  assert.ok(typeof missRes.reason === 'string' && missRes.reason.includes('nonexistent_socket'));

  // 2) Procedural Demon rigs expose all 6 STANDARD_RIG_SOCKETS
  const procMalakor = createMedievalDemonRig(ENEMY_ARCHETYPES.malakor_cocytus);
  for (const socketName of STANDARD_RIG_SOCKETS) {
    assert.ok(
      procMalakor.userData.sockets?.[socketName] instanceof THREE.Group,
      `Procedural Demon rig must expose THREE.Group socket ${socketName}`
    );
  }

  // 3) Custom mock GLB rig overrides supersede procedural rigs and support standard GLB bone name discovery
  try {
    registerGlbRigOverride('space_marine', () => {
      const glbRoot = new THREE.Group();
      glbRoot.name = 'mock_glb_space_marine';
      const armature = new THREE.Group();
      armature.name = 'Armature';
      glbRoot.add(armature);
      for (const boneName of STANDARD_RIG_SOCKETS) {
        const bone = new THREE.Group();
        bone.name = boneName;
        armature.add(bone);
      }
      return glbRoot;
    });

    registerGlbRigOverride('cocytus_archfiend', () => {
      const glbDemon = new THREE.Group();
      glbDemon.name = 'mock_glb_malakor';
      const rightHandBone = new THREE.Group();
      rightHandBone.name = 'hand_R';
      glbDemon.add(rightHandBone);
      return glbDemon;
    });

    assert.deepEqual(getRegisteredGlbRigIds().sort(), ['cocytus_archfiend', 'space_marine']);

    const customMarine = createSpaceMarineRig();
    assert.equal(customMarine.name, 'mock_glb_space_marine');
    assert.equal(customMarine.userData.isGlbOverride, true);
    assert.ok(customMarine.userData.sockets.head, 'GLB override should auto-discover named bone sockets');

    const helmetProp = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), new THREE.MeshStandardMaterial());
    const glbAttach = attachGearToSocket(customMarine, 'head', helmetProp);
    assert.equal(glbAttach.attached, true);
    assert.equal(glbAttach.socketName, 'head');
    assert.equal(glbAttach.parentName, 'head');
    assert.equal(helmetProp.parent.name, 'head');

    // Direct attachGearToSocket on a raw mock GLB hierarchy without userData.sockets
    const rawGlb = new THREE.Group();
    const rawBone = new THREE.Group();
    rawBone.name = 'back_wings';
    rawGlb.add(rawBone);
    const wingProp = new THREE.Group();
    wingProp.name = 'solar_wings';
    const rawAttach = attachGearToSocket(rawGlb, 'back_wings', wingProp);
    assert.equal(rawAttach.attached, true);
    assert.equal(rawAttach.parentName, 'back_wings');
    assert.equal(wingProp.parent, rawBone);

    // Custom GLB demon override + animation safety
    const customBoss = createMedievalDemonRig(ENEMY_ARCHETYPES.malakor_cocytus);
    assert.equal(customBoss.name, 'mock_glb_malakor');
    assert.equal(customBoss.userData.isGlbOverride, true);
    const bossPose = animateMedievalDemonRig(customBoss, { ...ENEMY_ARCHETYPES.malakor_cocytus, facing: 0.5 }, 1.2);
    assert.ok(bossPose && Number.isFinite(bossPose.wingFlap));
    const marinePose = animateSpaceMarineRig(customMarine, { facing: 0.8, alive: true }, 1.2);
    assert.ok(marinePose && Number.isFinite(marinePose.torsoYaw));

    // Clearing a single override restores procedural fallback while keeping others
    clearGlbRigOverride('space_marine');
    assert.deepEqual(getRegisteredGlbRigIds(), ['cocytus_archfiend']);
    const fallbackMarine = createSpaceMarineRig();
    assert.equal(fallbackMarine.name, 'space_marine_rig');

    // Clearing all overrides leaves registry empty
    clearGlbRigOverride();
    assert.deepEqual(getRegisteredGlbRigIds(), []);
  } finally {
    clearGlbRigOverride();
  }
});

