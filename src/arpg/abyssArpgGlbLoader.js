/**
 * Live Three.js GLB Bestiary Loader & Auto-Wiring Module
 * Loads Tripo3D v3 rigged .glb Dante's Inferno demons and static socketed weapons
 * from public/assets/models/arpg/, normalizes pedestal scale/orientation, mounts
 * weapons onto Mixamo hand_R sockets, applies the Hardware T&L Wispy shader, and
 * registers factories into abyssArpg3dRenderer.js via registerGlbRigOverride().
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import {
  registerGlbRigOverride,
  attachGearToSocket,
  applyTnLWispyMaterial,
} from './abyssArpg3dRenderer.js';

export const ARPG_GLB_WEAPONS = {
  w1_malebranche_pitchfork: {
    id: 'w1_malebranche_pitchfork',
    file: 'w1_malebranche_pitchfork.glb',
    targetLength: 1.55,
    offset: [0, 0.04, 0],
    rot: [Math.PI * 0.45, 0, 0],
  },
  w2_geryon_halberd: {
    id: 'w2_geryon_halberd',
    file: 'w2_geryon_halberd.glb',
    targetLength: 1.78,
    offset: [0, 0.05, 0],
    rot: [Math.PI * 0.45, 0, 0],
  },
  w3_minotaur_axe: {
    id: 'w3_minotaur_axe',
    file: 'w3_minotaur_axe.glb',
    targetLength: 1.68,
    offset: [0, 0.05, 0],
    rot: [Math.PI * 0.45, 0, 0],
  },
  w4_ossuary_flail: {
    id: 'w4_ossuary_flail',
    file: 'w4_ossuary_flail.glb',
    targetLength: 1.25,
    offset: [0, 0.03, 0],
    rot: [Math.PI * 0.45, 0, 0],
  },
  w5_censer_whip: {
    id: 'w5_censer_whip',
    file: 'w5_censer_whip.glb',
    targetLength: 1.35,
    offset: [0, 0.03, 0],
    rot: [Math.PI * 0.45, 0, 0],
  },
  w6_malakor_glaive: {
    id: 'w6_malakor_glaive',
    file: 'w6_malakor_glaive.glb',
    targetLength: 2.75,
    offset: [0, 0.08, 0],
    rot: [Math.PI * 0.45, 0, 0],
  },
};

export const ARPG_GLB_MODEL_MANIFEST = {
  malebranche_harrier: {
    id: 'malebranche_harrier',
    rigType: 'malebranche',
    floor: 1,
    file: 'malebranche_harrier.glb',
    targetHeight: 1.78,
    weaponId: 'w1_malebranche_pitchfork',
    tnlPreset: 'demon_wings',
  },
  stygian_hound: {
    id: 'stygian_hound',
    rigType: 'cerberus_hound',
    floor: 1,
    file: 'stygian_hound.glb',
    targetHeight: 1.12,
    weaponId: null,
    tnlPreset: 'barbed_tail_fiend',
  },
  geryon_warder: {
    id: 'geryon_warder',
    rigType: 'geryon_warder',
    floor: 1,
    file: 'geryon_warder.glb',
    targetHeight: 2.02,
    weaponId: 'w2_geryon_halberd',
    tnlPreset: 'barbed_tail_fiend',
  },
  cerberean_hound: {
    id: 'cerberean_hound',
    rigType: 'cerberus_hound',
    floor: 2,
    file: 'cerberean_hound.glb',
    targetHeight: 1.36,
    weaponId: null,
    tnlPreset: 'hellfire_tendrils',
  },
  phlegethon_wraith: {
    id: 'phlegethon_wraith',
    rigType: 'censer_wraith',
    floor: 2,
    file: 'phlegethon_wraith.glb',
    targetHeight: 1.92,
    weaponId: 'w5_censer_whip',
    tnlPreset: 'spectral_wisp',
  },
  crete_minotaur: {
    id: 'crete_minotaur',
    rigType: 'minotaur',
    floor: 2,
    file: 'crete_minotaur.glb',
    targetHeight: 2.28,
    weaponId: 'w3_minotaur_axe',
    tnlPreset: 'subtle_hem',
  },
  thornwood_harpy: {
    id: 'thornwood_harpy',
    rigType: 'harpy',
    floor: 3,
    file: 'thornwood_harpy.glb',
    targetHeight: 1.82,
    weaponId: null,
    tnlPreset: 'demon_wings',
  },
  fallen_ophanim: {
    id: 'fallen_ophanim',
    rigType: 'ophanim_wheel',
    floor: 3,
    file: 'fallen_ophanim.glb',
    targetHeight: 1.88,
    weaponId: null,
    tnlPreset: 'hellfire_tendrils',
  },
  ossuary_iron_knight: {
    id: 'ossuary_iron_knight',
    rigType: 'ossuary_knight',
    floor: 3,
    file: 'ossuary_iron_knight.glb',
    targetHeight: 2.08,
    weaponId: 'w4_ossuary_flail',
    tnlPreset: 'tattered_cloth',
  },
  scourge_flagellant: {
    id: 'scourge_flagellant',
    rigType: 'scourge_fiend',
    floor: 4,
    file: 'scourge_flagellant.glb',
    targetHeight: 1.8,
    weaponId: 'w5_censer_whip',
    tnlPreset: 'hellfire_tendrils',
  },
  gluttony_bile_choir: {
    id: 'gluttony_bile_choir',
    rigType: 'bile_choir',
    floor: 4,
    file: 'gluttony_bile_choir.glb',
    targetHeight: 2.12,
    weaponId: null,
    tnlPreset: 'subtle_hem',
  },
  barbariccia_fiend: {
    id: 'barbariccia_fiend',
    rigType: 'barbariccia',
    floor: 4,
    file: 'barbariccia_fiend.glb',
    targetHeight: 2.22,
    weaponId: 'w1_malebranche_pitchfork',
    tnlPreset: 'barbed_tail_fiend',
  },
  malakor_cocytus: {
    id: 'malakor_cocytus',
    rigType: 'cocytus_archfiend',
    floor: 5,
    file: 'malakor_cocytus.glb',
    targetHeight: 3.45,
    weaponId: 'w6_malakor_glaive',
    tnlPreset: 'demon_wings',
  },
};

export function resolveArpgModelUrl(filename, baseUrl = null) {
  const base =
    typeof baseUrl === 'string'
      ? baseUrl
      : (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}assets/models/arpg/${filename}`;
}

/**
 * Center a loaded glTF scene on X/Z, sit its feet cleanly at Y = 0, and scale
 * uniformly to targetHeight so all Tripo exports match game proportions.
 */
export function normalizeLoadedGlbScene(scene, targetHeight = 1.85, yawOffset = 0) {
  const wrapper = new THREE.Group();
  wrapper.name = `glb_normalized_${scene.name || 'model'}`;
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(scene);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxSpan = Math.max(size.y, 1e-4);
  const scale = targetHeight / maxSpan;
  scene.scale.multiplyScalar(scale);
  scene.position.set(
    -center.x * scale,
    -box.min.y * scale,
    -center.z * scale
  );
  if (yawOffset) {
    scene.rotation.y += yawOffset;
  }

  scene.traverse((obj) => {
    if (obj.isMesh || obj.isSkinnedMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  wrapper.add(scene);
  wrapper.userData = {
    ...(wrapper.userData || {}),
    isGlbOverride: true,
    normalizedHeight: targetHeight,
  };
  return wrapper;
}

/**
 * Normalize a standalone static weapon .glb so its grip sits near the origin
 * and its blade extends cleanly along +Y before mounting into a Mixamo hand socket.
 */
export function normalizeLoadedWeaponScene(scene, spec) {
  const weaponGroup = new THREE.Group();
  weaponGroup.name = `glb_weapon_${spec.id}`;
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(scene);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const longest = Math.max(size.x, size.y, size.z, 1e-4);
  const scale = (spec.targetLength || 1.45) / longest;
  scene.scale.multiplyScalar(scale);
  // Shift grip (~30% up from bottom pommel) to origin so the demon holds the handle naturally
  const gripY = box.min.y + size.y * 0.3;
  scene.position.set(-center.x * scale, -gripY * scale, -center.z * scale);

  const rot = spec.rot || [Math.PI * 0.45, 0, 0];
  const off = spec.offset || [0, 0, 0];
  weaponGroup.rotation.set(rot[0], rot[1], rot[2]);
  weaponGroup.position.set(off[0], off[1], off[2]);
  weaponGroup.add(scene);
  return weaponGroup;
}

/**
 * Preload all available .glb demons and socketed weapons and wire them into
 * abyssArpg3dRenderer via registerGlbRigOverride. Gracefully skips missing files.
 */
export async function preloadArpgGlbBestiary(options = {}) {
  const { baseUrl = null, archetypes = null, onProgress = null } = options;
  const loader = new GLTFLoader();

  const loadOne = (url) =>
    new Promise((resolve) => {
      loader.load(
        url,
        (gltf) => resolve(gltf?.scene || null),
        undefined,
        () => resolve(null)
      );
    });

  const weaponTemplates = new Map();
  const weaponSpecs = Object.values(ARPG_GLB_WEAPONS);
  await Promise.all(
    weaponSpecs.map(async (wSpec) => {
      const scene = await loadOne(resolveArpgModelUrl(wSpec.file, baseUrl));
      if (scene) weaponTemplates.set(wSpec.id, { scene, spec: wSpec });
    })
  );

  const demonSpecs = Object.values(ARPG_GLB_MODEL_MANIFEST).filter(
    (s) => !archetypes || archetypes.includes(s.id)
  );
  let loadedCount = 0;
  const loadedIds = [];

  await Promise.all(
    demonSpecs.map(async (spec) => {
      const templateScene = await loadOne(resolveArpgModelUrl(spec.file, baseUrl));
      if (!templateScene) return;

      const factory = () => {
        const cloned = SkeletonUtils.clone(templateScene);
        const rigRoot = normalizeLoadedGlbScene(cloned, spec.targetHeight);
        rigRoot.userData.rigType = spec.rigType;
        rigRoot.userData.archetypeId = spec.id;
        rigRoot.userData.isGlbOverride = true;

        if (spec.weaponId && weaponTemplates.has(spec.weaponId)) {
          const wEntry = weaponTemplates.get(spec.weaponId);
          const weaponClone = normalizeLoadedWeaponScene(
            wEntry.scene.clone(true),
            wEntry.spec
          );
          attachGearToSocket(rigRoot, 'hand_R', weaponClone);
        }

        applyTnLWispyMaterial(rigRoot, { preset: spec.tnlPreset || 'barbed_tail_fiend' });
        return rigRoot;
      };

      registerGlbRigOverride(spec.id, factory);
      loadedIds.push(spec.id);
      loadedCount += 1;
      if (typeof onProgress === 'function') {
        onProgress({ id: spec.id, loaded: loadedCount, total: demonSpecs.length });
      }
    })
  );

  return {
    loadedIds,
    loadedWeapons: Array.from(weaponTemplates.keys()),
    totalRequested: demonSpecs.length,
  };
}
