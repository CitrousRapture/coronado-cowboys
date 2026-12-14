/**
 * Live Three.js GLB Bestiary & Hero Loader + Auto-Wiring Module
 * Loads all 25 Tripo3D v3 sculpted .glb assets from public/assets/models/arpg/:
 *   - 13 Dante's Inferno Demons (65-joint Mixamo bipeds, quadruped hounds, Ophanim)
 *   - 6 Separate Socketed Demon Weapons (Pitchfork, Halberd, Axe, Flail, Censer, Glaive)
 *   - 2 Hero Space Marine Armors (Mk-I Praetor Green & Mk-IV Solar Relic Halo)
 *   - 4 Hero Arsenal Weapons (Ripper Chainsaw, Super Scattergun, Plasma Rifle, E-115 Arc Cannon)
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import {
  registerGlbRigOverride,
  registerGlbPropOverride,
  registerArpgPbrTextureSet,
  attachGearToSocket,
  applyTnLWispyMaterial,
  animateMixamoGlbRig,
} from './abyssArpg3dRenderer.js';

export const ARPG_GLB_WEAPONS = {
  w1_malebranche_pitchfork: {
    id: 'w1_malebranche_pitchfork',
    file: 'w1_malebranche_pitchfork.glb',
    targetLength: 1.55,
    orientation: 'vertical',
    offset: [0, 0.02, 0.04],
    rot: [0.35, 0, 0],
  },
  w2_geryon_halberd: {
    id: 'w2_geryon_halberd',
    file: 'w2_geryon_halberd.glb',
    targetLength: 1.78,
    orientation: 'vertical',
    offset: [0, 0.02, 0.04],
    rot: [0.35, 0, 0],
  },
  w3_minotaur_axe: {
    id: 'w3_minotaur_axe',
    file: 'w3_minotaur_axe.glb',
    targetLength: 1.68,
    orientation: 'vertical',
    offset: [0, 0.02, 0.04],
    rot: [0.35, 0, 0],
  },
  w4_ossuary_flail: {
    id: 'w4_ossuary_flail',
    file: 'w4_ossuary_flail.glb',
    targetLength: 1.25,
    orientation: 'vertical',
    offset: [0, 0.02, 0.04],
    rot: [0.35, 0, 0],
  },
  w5_censer_whip: {
    id: 'w5_censer_whip',
    file: 'w5_censer_whip.glb',
    targetLength: 1.35,
    orientation: 'vertical',
    offset: [0, 0.02, 0.04],
    rot: [0.35, 0, 0],
  },
  w6_malakor_glaive: {
    id: 'w6_malakor_glaive',
    file: 'w6_malakor_glaive.glb',
    targetLength: 2.75,
    orientation: 'vertical',
    offset: [0, 0.04, 0.06],
    rot: [0.32, 0, 0],
  },
  wh1_hero_chainsaw: {
    id: 'wh1_hero_chainsaw',
    file: 'wh1_hero_chainsaw.glb',
    targetLength: 1.24,
    orientation: 'horizontal',
    forwardSign: -1, // Tip of saw blade is at -Z, motor/rear handle is at +Z
    offset: [-0.04, 0.0, 0.1],
    rot: [0, 0, 0],
  },
  wh2_hero_scattergun: {
    id: 'wh2_hero_scattergun',
    file: 'wh2_hero_scattergun.glb',
    targetLength: 1.12,
    orientation: 'horizontal',
    forwardSign: 1,
    offset: [-0.04, 0.02, 0.1],
    rot: [0, 0, 0],
  },
  wh3_hero_plasma: {
    id: 'wh3_hero_plasma',
    file: 'wh3_hero_plasma.glb',
    targetLength: 1.16,
    orientation: 'horizontal',
    forwardSign: 1,
    offset: [-0.04, 0.02, 0.1],
    rot: [0, 0, 0],
  },
  wh4_hero_arc_cannon: {
    id: 'wh4_hero_arc_cannon',
    file: 'wh4_hero_arc_cannon.glb',
    targetLength: 1.26,
    orientation: 'horizontal',
    forwardSign: -1,
    offset: [-0.04, 0.02, 0.1],
    rot: [0, 0, 0],
  },
};

export const ARPG_GLB_HERO_MANIFEST = {
  hero_marine_mk1: {
    id: 'hero_marine_mk1',
    file: 'hero_marine_mk1.glb',
    targetHeight: 1.9,
    yawOffset: -Math.PI * 0.5, // Tripo Mixamo bipeds face +X -> rotate to +Z forward
    tnlPreset: null,
  },
  hero_marine_mk4: {
    id: 'hero_marine_mk4',
    file: 'hero_marine_mk4.glb',
    targetHeight: 2.04,
    yawOffset: -Math.PI * 0.5,
    tnlPreset: null,
  },
};

export const ARPG_GLB_MODEL_MANIFEST = {
  malebranche_harrier: {
    id: 'malebranche_harrier',
    rigType: 'malebranche',
    floor: 1,
    file: 'malebranche_harrier.glb',
    targetHeight: 1.78,
    yawOffset: -Math.PI * 0.5,
    weaponId: 'w1_malebranche_pitchfork',
    tnlPreset: 'demon_wings',
  },
  stygian_hound: {
    id: 'stygian_hound',
    rigType: 'cerberus_hound',
    floor: 1,
    file: 'stygian_hound.glb',
    targetHeight: 1.12,
    yawOffset: -0.7,
    weaponId: null,
    tnlPreset: 'barbed_tail_fiend',
  },
  geryon_warder: {
    id: 'geryon_warder',
    rigType: 'geryon_warder',
    floor: 1,
    file: 'geryon_warder.glb',
    targetHeight: 2.02,
    yawOffset: -Math.PI * 0.5,
    weaponId: 'w2_geryon_halberd',
    tnlPreset: 'barbed_tail_fiend',
  },
  cerberean_hound: {
    id: 'cerberean_hound',
    rigType: 'cerberus_hound',
    floor: 2,
    file: 'cerberean_hound.glb',
    targetHeight: 1.36,
    yawOffset: -0.64,
    weaponId: null,
    tnlPreset: 'hellfire_tendrils',
  },
  phlegethon_wraith: {
    id: 'phlegethon_wraith',
    rigType: 'censer_wraith',
    floor: 2,
    file: 'phlegethon_wraith.glb',
    targetHeight: 1.92,
    yawOffset: -Math.PI * 0.5,
    weaponId: 'w5_censer_whip',
    tnlPreset: 'spectral_wisp',
  },
  crete_minotaur: {
    id: 'crete_minotaur',
    rigType: 'minotaur',
    floor: 2,
    file: 'crete_minotaur.glb',
    targetHeight: 2.28,
    yawOffset: -Math.PI * 0.5,
    weaponId: 'w3_minotaur_axe',
    tnlPreset: 'subtle_hem',
  },
  thornwood_harpy: {
    id: 'thornwood_harpy',
    rigType: 'harpy',
    floor: 3,
    file: 'thornwood_harpy.glb',
    targetHeight: 1.82,
    yawOffset: -Math.PI * 0.5,
    weaponId: null,
    tnlPreset: 'demon_wings',
  },
  fallen_ophanim: {
    id: 'fallen_ophanim',
    rigType: 'ophanim_wheel',
    floor: 3,
    file: 'fallen_ophanim.glb',
    targetHeight: 1.88,
    yawOffset: 0,
    weaponId: null,
    tnlPreset: 'hellfire_tendrils',
  },
  ossuary_iron_knight: {
    id: 'ossuary_iron_knight',
    rigType: 'ossuary_knight',
    floor: 3,
    file: 'ossuary_iron_knight.glb',
    targetHeight: 2.08,
    yawOffset: -Math.PI * 0.5,
    weaponId: 'w4_ossuary_flail',
    tnlPreset: 'tattered_cloth',
  },
  scourge_flagellant: {
    id: 'scourge_flagellant',
    rigType: 'scourge_fiend',
    floor: 4,
    file: 'scourge_flagellant.glb',
    targetHeight: 1.8,
    yawOffset: -Math.PI * 0.5,
    weaponId: 'w5_censer_whip',
    tnlPreset: 'hellfire_tendrils',
  },
  gluttony_bile_choir: {
    id: 'gluttony_bile_choir',
    rigType: 'bile_choir',
    floor: 4,
    file: 'gluttony_bile_choir.glb',
    targetHeight: 2.12,
    yawOffset: -Math.PI * 0.5,
    weaponId: null,
    tnlPreset: 'subtle_hem',
  },
  barbariccia_fiend: {
    id: 'barbariccia_fiend',
    rigType: 'barbariccia',
    floor: 4,
    file: 'barbariccia_fiend.glb',
    targetHeight: 2.22,
    yawOffset: -Math.PI * 0.5,
    weaponId: 'w1_malebranche_pitchfork',
    tnlPreset: 'barbed_tail_fiend',
  },
  malakor_cocytus: {
    id: 'malakor_cocytus',
    rigType: 'cocytus_archfiend',
    floor: 5,
    file: 'malakor_cocytus.glb',
    targetHeight: 3.45,
    yawOffset: -Math.PI * 0.5,
    weaponId: 'w6_malakor_glaive',
    tnlPreset: 'demon_wings',
  },
};

const SKILL_TO_HERO_WEAPON = {
  chainsaw: 'wh1_hero_chainsaw',
  chainsaw_whirlwind: 'wh1_hero_chainsaw',
  scattergun: 'wh2_hero_scattergun',
  plasma_rifle: 'wh3_hero_plasma',
  micro_rocket: 'wh3_hero_plasma',
  arc_cannon: 'wh4_hero_arc_cannon',
};

export const ARPG_PBR_TEXTURE_MANIFEST = {
  catacomb_flagstone: {
    id: 'catacomb_flagstone',
    albedo: 'catacomb_flagstone_albedo.jpg',
    normal: 'catacomb_flagstone_normal.jpg',
    roughness: 'catacomb_flagstone_roughness.jpg',
  },
  gothic_ashlar_wall: {
    id: 'gothic_ashlar_wall',
    albedo: 'gothic_ashlar_wall_albedo.jpg',
    normal: 'gothic_ashlar_wall_normal.jpg',
    roughness: 'gothic_ashlar_wall_roughness.jpg',
  },
  volcanic_basalt_floor: {
    id: 'volcanic_basalt_floor',
    albedo: 'volcanic_basalt_floor_albedo.jpg',
    normal: 'volcanic_basalt_floor_normal.jpg',
    roughness: 'volcanic_basalt_floor_roughness.jpg',
  },
  ossuary_wall: {
    id: 'ossuary_wall',
    albedo: 'ossuary_wall_albedo.jpg',
    normal: 'ossuary_wall_normal.jpg',
    roughness: 'ossuary_wall_roughness.jpg',
  },
  obsidian_inferno: {
    id: 'obsidian_inferno',
    albedo: 'obsidian_inferno_albedo.jpg',
    normal: 'obsidian_inferno_normal.jpg',
    roughness: 'obsidian_inferno_roughness.jpg',
  },
  gothic_iron_grate: {
    id: 'gothic_iron_grate',
    albedo: 'gothic_iron_grate_albedo.jpg',
    normal: 'gothic_iron_grate_normal.jpg',
    roughness: 'gothic_iron_grate_roughness.jpg',
  },
};

export const ARPG_GLB_PROP_MANIFEST = {
  prop_gargoyle: {
    id: 'prop_gargoyle',
    file: 'prop_gargoyle.glb',
    targetHeight: 1.18,
    yawOffset: 0,
  },
  prop_brazier: {
    id: 'prop_brazier',
    file: 'prop_brazier.glb',
    targetHeight: 1.05,
    yawOffset: 0,
  },
  prop_sarcophagus: {
    id: 'prop_sarcophagus',
    file: 'prop_sarcophagus.glb',
    targetHeight: 0.68,
    yawOffset: 0,
  },
  prop_ossuary_pillar: {
    id: 'prop_ossuary_pillar',
    file: 'prop_ossuary_pillar.glb',
    targetHeight: 3.6,
    yawOffset: 0,
  },
  prop_lava_monolith: {
    id: 'prop_lava_monolith',
    file: 'prop_lava_monolith.glb',
    targetHeight: 4.8,
    yawOffset: 0,
  },
};

function resolveArpgAssetBase(baseUrl = null) {
  const base =
    typeof baseUrl === 'string'
      ? baseUrl
      : (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || './';
  return base.endsWith('/') ? base : `${base}/`;
}

export function resolveArpgModelUrl(filename, baseUrl = null) {
  return `${resolveArpgAssetBase(baseUrl)}assets/models/arpg/${filename}`;
}

export function resolveArpgPropUrl(filename, baseUrl = null) {
  return `${resolveArpgAssetBase(baseUrl)}assets/models/arpg/props/${filename}`;
}

export function resolveArpgTextureUrl(filename, baseUrl = null) {
  return `${resolveArpgAssetBase(baseUrl)}assets/textures/arpg/${filename}`;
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

  // Rotate inside an inner pivot so centering happens before yaw alignment
  const pivot = new THREE.Group();
  pivot.name = 'glb_yaw_pivot';
  pivot.rotation.y = yawOffset || 0;
  pivot.add(scene);

  scene.traverse((obj) => {
    if (obj.isMesh || obj.isSkinnedMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  wrapper.add(pivot);
  wrapper.userData = {
    ...(wrapper.userData || {}),
    isGlbOverride: true,
    normalizedHeight: targetHeight,
    yawOffset: yawOffset || 0,
  };
  return wrapper;
}

/**
 * Normalize a standalone static weapon .glb so its rear grip sits at the origin
 * and its blade/muzzle extends cleanly along +Z (horizontal weapons) or +Y (polearms).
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

  const innerPivot = new THREE.Group();
  if (spec.orientation === 'horizontal') {
    if (size.z >= size.x) {
      // Tripo horizontal weapons are built along Z ([-0.5, +0.5]); orient blade/muzzle to +Z
      const forwardSign = spec.forwardSign ?? 1;
      const gripZ = forwardSign < 0
        ? box.max.z - size.z * 0.22
        : box.min.z + size.z * 0.22;
      scene.position.set(-center.x * scale, -center.y * scale, -gripZ * scale);
      if (forwardSign < 0) innerPivot.rotation.y = Math.PI;
    } else {
      const gripX = box.min.x + size.x * 0.24;
      scene.position.set(-gripX * scale, -center.y * scale, -center.z * scale);
      innerPivot.rotation.y = -Math.PI * 0.5;
    }
  } else {
    // Vertical polearm/halberd/axe: handle grip at 30% up shaft along +Y
    const gripY = box.min.y + size.y * 0.3;
    scene.position.set(-center.x * scale, -gripY * scale, -center.z * scale);
  }
  innerPivot.add(scene);

  const rot = spec.rot || [0, 0, 0];
  const off = spec.offset || [0, 0, 0];
  weaponGroup.rotation.set(rot[0], rot[1], rot[2]);
  weaponGroup.position.set(off[0], off[1], off[2]);
  weaponGroup.add(innerPivot);
  return weaponGroup;
}

/**
 * Attach a normalized weapon cleanly into a Mixamo hand socket, canceling both
 * inherited parent scale AND Tripo's tilted A-pose hand bind quaternion so the
 * weapon's +Z/+Y axes match upright character space (+Z forward, +Y up) in the palm!
 */
function attachWeaponNormalizedToSocket(rigRoot, socketName, weaponGroup) {
  const alignGroup = new THREE.Group();
  alignGroup.name = `socket_align_${weaponGroup.name}`;
  alignGroup.add(weaponGroup);

  const res = attachGearToSocket(rigRoot, socketName, alignGroup);
  if (res && res.attached && alignGroup.parent) {
    rigRoot.updateMatrixWorld(true);
    const parentWorldScale = new THREE.Vector3(1, 1, 1);
    alignGroup.parent.getWorldScale(parentWorldScale);
    const avgScale = (parentWorldScale.x + parentWorldScale.y + parentWorldScale.z) / 3;
    if (Number.isFinite(avgScale) && avgScale > 0.01) {
      alignGroup.scale.divideScalar(avgScale);
    }

    // Cancel hand bone's bind-pose orientation relative to rigRoot character space
    const rootQuat = new THREE.Quaternion();
    const handQuat = new THREE.Quaternion();
    rigRoot.getWorldQuaternion(rootQuat);
    alignGroup.parent.getWorldQuaternion(handQuat);
    const handInCharSpace = rootQuat.clone().invert().multiply(handQuat);
    alignGroup.quaternion.copy(handInCharSpace).invert();
  }
  return res;
}

/**
 * Preload all 6 seamless Gothic-to-Inferno PBR architectural texture sets
 * (albedo + tangent-space normal + roughness) from public/assets/textures/arpg/.
 */
export async function preloadArpgPbrTextures(options = {}) {
  const { baseUrl = null, onSetLoaded = null } = options;
  const texLoader = new THREE.TextureLoader();

  const loadTex = (url, isColor) =>
    new Promise((resolve) => {
      texLoader.load(
        url,
        (tex) => {
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.anisotropy = 4;
          tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
          tex.needsUpdate = true;
          resolve(tex);
        },
        undefined,
        () => resolve(null)
      );
    });

  const loadedTextures = [];
  const specs = Object.values(ARPG_PBR_TEXTURE_MANIFEST);
  await Promise.all(
    specs.map(async (spec) => {
      const [map, normalMap, roughnessMap] = await Promise.all([
        loadTex(resolveArpgTextureUrl(spec.albedo, baseUrl), true),
        loadTex(resolveArpgTextureUrl(spec.normal, baseUrl), false),
        loadTex(resolveArpgTextureUrl(spec.roughness, baseUrl), false),
      ]);
      if (map || normalMap || roughnessMap) {
        registerArpgPbrTextureSet(spec.id, { map, normalMap, roughnessMap });
        loadedTextures.push(spec.id);
      }
      if (typeof onSetLoaded === 'function') onSetLoaded(spec.id);
    })
  );

  return { loadedTextures };
}

/**
 * Check public/assets/models/arpg/props/manifest.json for user-sculpted Tripo Studio
 * architectural hero props and register any listed .glb files via registerGlbPropOverride.
 * Zero 404 requests are issued when manifest.available is empty.
 */
export async function preloadArpgGlbProps(options = {}) {
  const { baseUrl = null, propIds = null } = options;
  let idsToLoad = Array.isArray(propIds) ? propIds : null;

  if (!idsToLoad) {
    try {
      const resp = await fetch(resolveArpgPropUrl('manifest.json', baseUrl));
      if (resp && resp.ok) {
        const manifest = await resp.json();
        if (Array.isArray(manifest?.available)) {
          idsToLoad = manifest.available;
        }
      }
    } catch {
      idsToLoad = [];
    }
  }

  if (!idsToLoad || idsToLoad.length === 0) {
    return { loadedProps: [] };
  }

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

  const loadedProps = [];
  await Promise.all(
    idsToLoad.map(async (propId) => {
      const spec = ARPG_GLB_PROP_MANIFEST[propId];
      if (!spec) return;
      const templateScene = await loadOne(resolveArpgPropUrl(spec.file, baseUrl));
      if (!templateScene) return;

      templateScene.traverse((obj) => {
        if (!obj || !obj.isMesh || !obj.material) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (m) {
            m.userData = { ...(m.userData || {}), sharedMaterial: true, sharedTexture: true };
          }
        }
      });

      registerGlbPropOverride(spec.id, (overrideOpts = {}) => {
        const cloned = templateScene.clone(true);
        const requestedH = overrideOpts.targetHeight ?? overrideOpts.height;
        const h =
          typeof requestedH === 'number' && requestedH > 0
            ? requestedH
            : spec.targetHeight;
        const norm = normalizeLoadedGlbScene(cloned, h, spec.yawOffset || 0);
        if (spec.id === 'prop_brazier') {
          norm.traverse((o) => {
            if (o.isMesh) o.castShadow = false;
          });
        }
        norm.name = `glb_prop_${spec.id}`;
        norm.userData.propId = spec.id;
        return norm;
      });
      loadedProps.push(spec.id);
    })
  );

  return { loadedProps };
}

/**
 * Preload all 25 Tripo .glb demons, hero armors, and socketed weapons plus
 * the 6 seamless Gothic/Inferno PBR texture sets and any drop-in hero prop .glb files.
 * Gracefully skips missing files.
 */
export async function preloadArpgGlbBestiary(options = {}) {
  const {
    baseUrl = null,
    archetypes = null,
    includeTextures = true,
    includeProps = true,
    onProgress = null,
  } = options;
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

  const weaponSpecs = Object.values(ARPG_GLB_WEAPONS);
  const heroSpecs = Object.values(ARPG_GLB_HERO_MANIFEST);
  const demonSpecs = Object.values(ARPG_GLB_MODEL_MANIFEST).filter(
    (s) => !archetypes || archetypes.includes(s.id)
  );
  const textureCount = includeTextures ? Object.keys(ARPG_PBR_TEXTURE_MANIFEST).length : 0;
  const totalAssets = weaponSpecs.length + heroSpecs.length + demonSpecs.length + textureCount;
  let loadedAssets = 0;
  const reportAsset = (id) => {
    loadedAssets += 1;
    if (typeof onProgress === 'function') {
      onProgress({ id, loaded: loadedAssets, total: totalAssets });
    }
  };

  // Load all weapons, hero armors, demon rigs, PBR textures, and drop-in hero props in one parallel batch
  const weaponTemplates = new Map();
  const heroTemplates = new Map();
  const demonTemplates = new Map();
  let loadedTextures = [];
  let loadedProps = [];

  await Promise.all([
    ...weaponSpecs.map(async (wSpec) => {
      const scene = await loadOne(resolveArpgModelUrl(wSpec.file, baseUrl));
      if (scene) weaponTemplates.set(wSpec.id, { scene, spec: wSpec });
      reportAsset(wSpec.id);
    }),
    ...heroSpecs.map(async (hSpec) => {
      const scene = await loadOne(resolveArpgModelUrl(hSpec.file, baseUrl));
      if (scene) heroTemplates.set(hSpec.id, { scene, spec: hSpec });
      reportAsset(hSpec.id);
    }),
    ...demonSpecs.map(async (spec) => {
      const scene = await loadOne(resolveArpgModelUrl(spec.file, baseUrl));
      if (scene) demonTemplates.set(spec.id, { scene, spec });
      reportAsset(spec.id);
    }),
    includeTextures
      ? preloadArpgPbrTextures({
          baseUrl,
          onSetLoaded: (texId) => reportAsset(`pbr:${texId}`),
        }).then((res) => {
          loadedTextures = res.loadedTextures || [];
        })
      : Promise.resolve(),
    includeProps
      ? preloadArpgGlbProps({ baseUrl }).then((res) => {
          loadedProps = res.loadedProps || [];
        })
      : Promise.resolve(),
  ]);

  const loadedIds = [];
  if (heroTemplates.size > 0) {
    registerGlbRigOverride('space_marine', (initialLoadout) => {
      const heroRoot = new THREE.Group();
      heroRoot.name = 'glb_space_marine_hero';
      heroRoot.userData = { type: 'space_marine', isGlbOverride: true, isHeroMarine: true };

      const variantRigs = {};
      const weaponAnchorsByVariant = {};

      for (const [hid, entry] of heroTemplates.entries()) {
        const cloned = SkeletonUtils.clone(entry.scene);
        const norm = normalizeLoadedGlbScene(cloned, entry.spec.targetHeight, entry.spec.yawOffset);
        norm.userData.isHeroMarine = true;
        if (entry.spec.tnlPreset) {
          applyTnLWispyMaterial(norm, { preset: entry.spec.tnlPreset });
        }
        heroRoot.add(norm);
        variantRigs[hid] = norm;

        // Mount all 4 hero weapons cleanly onto mixamorig:RightHand with exact palm alignment
        const wMap = {};
        for (const wid of ['wh1_hero_chainsaw', 'wh2_hero_scattergun', 'wh3_hero_plasma', 'wh4_hero_arc_cannon']) {
          if (!weaponTemplates.has(wid)) continue;
          const wEntry = weaponTemplates.get(wid);
          const wMesh = normalizeLoadedWeaponScene(wEntry.scene.clone(true), wEntry.spec);
          wMesh.visible = wid === 'wh1_hero_chainsaw';
          attachWeaponNormalizedToSocket(norm, 'hand_R', wMesh);
          wMap[wid] = wMesh;
        }
        weaponAnchorsByVariant[hid] = wMap;
      }

      let activeVariantId = variantRigs.hero_marine_mk1 ? 'hero_marine_mk1' : Object.keys(variantRigs)[0];
      let activeWeaponId = 'wh1_hero_chainsaw';
      let hasChainsaw = Boolean(initialLoadout?.hasChainsaw);
      let hasRanged = Boolean(initialLoadout?.hasRanged);

      const syncVisibility = () => {
        for (const [hid, rigObj] of Object.entries(variantRigs)) {
          rigObj.visible = hid === activeVariantId;
          const wMap = weaponAnchorsByVariant[hid] || {};
          for (const [wid, wObj] of Object.entries(wMap)) {
            const unlocked = wid === 'wh1_hero_chainsaw' ? hasChainsaw : hasRanged;
            wObj.visible = unlocked && wid === activeWeaponId;
          }
        }
      };

      heroRoot.userData.onApplyTierVisuals = (style) => {
        const tier = style?.armorTier ?? 0;
        hasChainsaw = Boolean(style?.showChainsaw);
        hasRanged = Boolean(style?.showRanged);
        activeVariantId =
          tier >= 4 && variantRigs.hero_marine_mk4
            ? 'hero_marine_mk4'
            : (variantRigs.hero_marine_mk1 ? 'hero_marine_mk1' : Object.keys(variantRigs)[0]);
        syncVisibility();
      };

      heroRoot.userData.onAnimate = (_pose, player, time) => {
        const atkType = player?.attackType || 'chainsaw';
        const desiredWeapon = SKILL_TO_HERO_WEAPON[atkType] || 'wh1_hero_chainsaw';
        if (desiredWeapon !== activeWeaponId) {
          activeWeaponId = desiredWeapon;
          syncVisibility();
        }
        const activeRig = variantRigs[activeVariantId];
        if (activeRig) {
          animateMixamoGlbRig(activeRig, player, time);
        }
      };

      if (initialLoadout) {
        heroRoot.userData.onApplyTierVisuals({
          armorTier: initialLoadout.armorTier ?? 0,
          showChainsaw: Boolean(initialLoadout.hasChainsaw),
          showRanged: Boolean(initialLoadout.hasRanged),
        });
      } else {
        syncVisibility();
      }
      return heroRoot;
    });
    loadedIds.push(...Array.from(heroTemplates.keys()));
  }

  // 3) Register all preloaded Dante's Inferno Demons
  for (const { scene: templateScene, spec } of demonTemplates.values()) {
    // Mark template materials shared once so cloned instances isolate per-demon T&L uniforms
    // while sharing the compiled WebGL program, GPU textures, and cached aWispWeight buffer.
    templateScene.traverse((obj) => {
      if (!obj || !obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m) {
          m.userData = { ...(m.userData || {}), sharedMaterial: true, sharedTexture: true };
        }
      }
    });

    const factory = () => {
      const cloned = SkeletonUtils.clone(templateScene);
      const rigRoot = normalizeLoadedGlbScene(cloned, spec.targetHeight, spec.yawOffset || 0);
      rigRoot.userData.rigType = spec.rigType;
      rigRoot.userData.archetypeId = spec.id;
      rigRoot.userData.isGlbOverride = true;

      if (spec.weaponId && weaponTemplates.has(spec.weaponId)) {
        const wEntry = weaponTemplates.get(spec.weaponId);
        const weaponClone = normalizeLoadedWeaponScene(
          wEntry.scene.clone(true),
          wEntry.spec
        );
        attachWeaponNormalizedToSocket(rigRoot, 'hand_R', weaponClone);
      }

      applyTnLWispyMaterial(rigRoot, { preset: spec.tnlPreset || 'barbed_tail_fiend' });
      return rigRoot;
    };

    registerGlbRigOverride(spec.id, factory);
    loadedIds.push(spec.id);
  }

  return {
    loadedIds,
    loadedHeroes: Array.from(heroTemplates.keys()),
    loadedWeapons: Array.from(weaponTemplates.keys()),
    loadedTextures,
    loadedProps,
    totalRequested: demonSpecs.length + Object.keys(ARPG_GLB_HERO_MANIFEST).length,
  };
}
