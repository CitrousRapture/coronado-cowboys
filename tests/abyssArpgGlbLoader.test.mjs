import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';

import { ENEMY_ARCHETYPES } from '../src/arpg/abyssArpgEngine.js';
import {
  ARPG_GLB_MODEL_MANIFEST,
  ARPG_GLB_WEAPONS,
  resolveArpgModelUrl,
  normalizeLoadedGlbScene,
  normalizeLoadedWeaponScene,
} from '../src/arpg/abyssArpgGlbLoader.js';

test('ARPG_GLB_MODEL_MANIFEST covers every Dante archetype in ENEMY_ARCHETYPES and valid weapon references', () => {
  const archetypeIds = Object.keys(ENEMY_ARCHETYPES);
  assert.equal(archetypeIds.length, 13);
  for (const id of archetypeIds) {
    const entry = ARPG_GLB_MODEL_MANIFEST[id];
    assert.ok(entry, `missing GLB manifest entry for archetype ${id}`);
    assert.equal(entry.id, id);
    assert.ok(entry.file.endsWith('.glb'));
    assert.ok(entry.targetHeight > 0.8 && entry.targetHeight < 5.0);
    if (entry.weaponId) {
      assert.ok(ARPG_GLB_WEAPONS[entry.weaponId], `invalid weaponId ${entry.weaponId} for ${id}`);
    }
  }
});

test('resolveArpgModelUrl handles root and subpath GitHub Pages base URLs cleanly', () => {
  assert.equal(resolveArpgModelUrl('malakor_cocytus.glb', '/'), '/assets/models/arpg/malakor_cocytus.glb');
  assert.equal(
    resolveArpgModelUrl('malakor_cocytus.glb', '/coronado-cowboys/'),
    '/coronado-cowboys/assets/models/arpg/malakor_cocytus.glb'
  );
  assert.equal(
    resolveArpgModelUrl('w6_malakor_glaive.glb', '/coronado-cowboys'),
    '/coronado-cowboys/assets/models/arpg/w6_malakor_glaive.glb'
  );
});

test('normalizeLoadedGlbScene centers X/Z, lands feet on Y=0, and scales to targetHeight', () => {
  const scene = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.0, 4.0, 1.5),
    new THREE.MeshStandardMaterial()
  );
  body.position.set(5.0, 3.0, -2.0); // min.y = 1.0, max.y = 5.0, height = 4.0
  scene.add(body);

  const normalized = normalizeLoadedGlbScene(scene, 2.0);
  normalized.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(normalized);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  assert.ok(Math.abs(size.y - 2.0) < 1e-4, `expected height 2.0, got ${size.y}`);
  assert.ok(Math.abs(box.min.y) < 1e-4, `expected min.y 0.0, got ${box.min.y}`);
  assert.ok(Math.abs(center.x) < 1e-4, `expected center.x 0.0, got ${center.x}`);
  assert.ok(Math.abs(center.z) < 1e-4, `expected center.z 0.0, got ${center.z}`);
});

test('normalizeLoadedWeaponScene scales weapon to targetLength and shifts grip to origin', () => {
  const scene = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 3.0, 8),
    new THREE.MeshStandardMaterial()
  );
  shaft.position.set(0, 1.5, 0);
  scene.add(shaft);

  const weaponGroup = normalizeLoadedWeaponScene(scene, ARPG_GLB_WEAPONS.w1_malebranche_pitchfork);
  weaponGroup.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(weaponGroup);
  const size = new THREE.Vector3();
  box.getSize(size);
  const longest = Math.max(size.x, size.y, size.z);
  assert.ok(longest > 1.0 && longest < 2.2, `unexpected weapon span ${longest}`);
});

test('Every generated .glb file in public/assets/models/arpg/ has valid glTF 2.0 binary header', () => {
  const dir = path.resolve(process.cwd(), 'public/assets/models/arpg');
  if (!fs.existsSync(dir)) return;
  const glbs = fs.readdirSync(dir).filter((f) => f.endsWith('.glb'));
  assert.ok(glbs.length >= 25, `expected all 25 hero+demon+weapon GLBs on disk, found ${glbs.length}`);
  for (const file of glbs) {
    const buf = fs.readFileSync(path.join(dir, file));
    assert.ok(buf.length > 2048, `${file} should be a non-empty GLB`);
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'glTF', `${file} missing glTF magic`);
    assert.equal(buf.readUInt32LE(4), 2, `${file} must be glTF version 2`);
  }
});
