/**
 * Breakout Basin Strike Isometric Sprite Manifest & Unit Key Resolver.
 * Pure ESM module with zero DOM or browser dependencies.
 * References pre-rendered 1990s Desert Strike / Red Alert 2 style WebP sprites
 * stored in public/assets/sprites/basin/.
 */

export const BASIN_SPRITE_BASE_PATH = '/assets/sprites/basin/';

export const BASIN_SPRITE_MANIFEST = Object.freeze({
  basin_gunship: Object.freeze({
    id: 'basin_gunship',
    file: 'basin_gunship.webp',
    width: 124,
    height: 94,
    anchorX: 0.5,
    anchorY: 0.55,
    category: 'aircraft',
  }),
  basin_f14: Object.freeze({
    id: 'basin_f14',
    file: 'basin_f14.webp',
    width: 136,
    height: 89,
    anchorX: 0.5,
    anchorY: 0.55,
    category: 'aircraft',
  }),
  basin_oil_platform: Object.freeze({
    id: 'basin_oil_platform',
    file: 'basin_oil_platform.webp',
    width: 280,
    height: 250,
    anchorX: 0.5,
    anchorY: 0.62,
    category: 'boss',
  }),
  basin_sam_battery: Object.freeze({
    id: 'basin_sam_battery',
    file: 'basin_sam_battery.webp',
    width: 110,
    height: 108,
    anchorX: 0.5,
    anchorY: 0.72,
    category: 'defense',
  }),
  basin_radar_dome: Object.freeze({
    id: 'basin_radar_dome',
    file: 'basin_radar_dome.webp',
    width: 110,
    height: 90,
    anchorX: 0.5,
    anchorY: 0.72,
    category: 'objective',
  }),
  basin_gunboat: Object.freeze({
    id: 'basin_gunboat',
    file: 'basin_gunboat.webp',
    width: 110,
    height: 72,
    anchorX: 0.5,
    anchorY: 0.72,
    category: 'naval',
  }),
  basin_convoy_truck: Object.freeze({
    id: 'basin_convoy_truck',
    file: 'basin_convoy_truck.webp',
    width: 110,
    height: 88,
    anchorX: 0.5,
    anchorY: 0.72,
    category: 'ground',
  }),
  basin_resupply_pad: Object.freeze({
    id: 'basin_resupply_pad',
    file: 'basin_resupply_pad.webp',
    width: 136,
    height: 97,
    anchorX: 0.5,
    anchorY: 0.62,
    category: 'support',
  }),
  basin_hangar_tower: Object.freeze({
    id: 'basin_hangar_tower',
    file: 'basin_hangar_tower.webp',
    width: 156,
    height: 116,
    anchorX: 0.5,
    anchorY: 0.78,
    category: 'structure',
  }),
  basin_turret_deck: Object.freeze({
    id: 'basin_turret_deck',
    file: 'basin_turret_deck.webp',
    width: 110,
    height: 103,
    anchorX: 0.5,
    anchorY: 0.72,
    category: 'boss_module',
  }),
});

export const BASIN_SPRITE_KEYS = Object.freeze(Object.keys(BASIN_SPRITE_MANIFEST));

const UNIT_SPRITE_MAP = Object.freeze({
  // Player aircraft
  vtol: 'basin_gunship',
  gunship: 'basin_gunship',
  helicopter: 'basin_gunship',
  f14: 'basin_f14',
  f14a: 'basin_f14',
  jet: 'basin_f14',

  // Basin targets & enemies
  sam: 'basin_sam_battery',
  sam_battery: 'basin_sam_battery',
  radar: 'basin_radar_dome',
  radar_dome: 'basin_radar_dome',
  gunboat: 'basin_gunboat',
  patrol_boat: 'basin_gunboat',
  tank: 'basin_convoy_truck',
  convoy: 'basin_convoy_truck',
  convoy_truck: 'basin_convoy_truck',
  fuel_depot: 'basin_resupply_pad',
  drone: 'basin_gunship',

  // Friendly pads & airstrip structures
  farp: 'basin_resupply_pad',
  resupply_pad: 'basin_resupply_pad',
  airstrip: 'basin_hangar_tower',
  hangar_tower: 'basin_hangar_tower',

  // Central Oil Platform Boss & deck modules
  oil_platform: 'basin_oil_platform',
  oil_core: 'basin_oil_platform',
  boss_core: 'basin_oil_platform',
  aa_turret: 'basin_turret_deck',
  turret_deck: 'basin_turret_deck',
  drone_bay: 'basin_resupply_pad',
  shield_pylon: 'basin_radar_dome',
});

/**
 * Resolve a Basin Strike entity, craft, target, or boss module type to its sprite key.
 * @param {string} unitType
 * @returns {string}
 */
export function getBasinUnitSpriteKey(unitType) {
  if (!unitType || typeof unitType !== 'string') return 'basin_convoy_truck';
  const normalized = unitType.trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(BASIN_SPRITE_MANIFEST, normalized)) {
    return normalized;
  }
  return UNIT_SPRITE_MAP[normalized] || 'basin_convoy_truck';
}
