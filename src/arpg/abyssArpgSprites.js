/**
 * Diablo 2 Pre-Rendered Isometric Sprite Manifest & Lookup Helpers
 * Pure ESM module (zero DOM dependencies) for Coronado Cowboys Abyss Marine ARPG.
 */

export const ARPG_SPRITE_BASE_PATH = 'public/assets/sprites/arpg/';

export const ARPG_SPRITE_MANIFEST = {
  d2_marine_praetor: {
    id: 'd2_marine_praetor',
    file: 'd2_marine_praetor.webp',
    width: 104,
    height: 128,
    anchorX: 0.5,
    anchorY: 0.88,
    role: 'hero',
  },
  d2_marine_relic: {
    id: 'd2_marine_relic',
    file: 'd2_marine_relic.webp',
    width: 103,
    height: 128,
    anchorX: 0.5,
    anchorY: 0.88,
    role: 'hero',
  },
  d2_imp: {
    id: 'd2_imp',
    file: 'd2_imp.webp',
    width: 92,
    height: 128,
    anchorX: 0.5,
    anchorY: 0.88,
    role: 'enemy',
  },
  d2_crawler: {
    id: 'd2_crawler',
    file: 'd2_crawler.webp',
    width: 128,
    height: 86,
    anchorX: 0.5,
    anchorY: 0.88,
    role: 'enemy',
  },
  d2_horned_brute: {
    id: 'd2_horned_brute',
    file: 'd2_horned_brute.webp',
    width: 115,
    height: 144,
    anchorX: 0.5,
    anchorY: 0.88,
    role: 'enemy',
  },
  d2_hellhound: {
    id: 'd2_hellhound',
    file: 'd2_hellhound.webp',
    width: 128,
    height: 91,
    anchorX: 0.5,
    anchorY: 0.88,
    role: 'enemy',
  },
  d2_eyeball: {
    id: 'd2_eyeball',
    file: 'd2_eyeball.webp',
    width: 101,
    height: 128,
    anchorX: 0.5,
    anchorY: 0.80,
    role: 'enemy',
  },
  d2_skeleton: {
    id: 'd2_skeleton',
    file: 'd2_skeleton.webp',
    width: 100,
    height: 128,
    anchorX: 0.5,
    anchorY: 0.88,
    role: 'enemy',
  },
  d2_abomination: {
    id: 'd2_abomination',
    file: 'd2_abomination.webp',
    width: 127,
    height: 128,
    anchorX: 0.5,
    anchorY: 0.88,
    role: 'enemy',
  },
  d2_baron: {
    id: 'd2_baron',
    file: 'd2_baron.webp',
    width: 116,
    height: 144,
    anchorX: 0.5,
    anchorY: 0.88,
    role: 'enemy',
  },
  d2_malakor_boss: {
    id: 'd2_malakor_boss',
    file: 'd2_malakor_boss.webp',
    width: 210,
    height: 177,
    anchorX: 0.5,
    anchorY: 0.86,
    role: 'boss',
  },
  d2_chest_relic: {
    id: 'd2_chest_relic',
    file: 'd2_chest_relic.webp',
    width: 94,
    height: 96,
    anchorX: 0.5,
    anchorY: 0.84,
    role: 'prop',
  },
  d2_brazier: {
    id: 'd2_brazier',
    file: 'd2_brazier.webp',
    width: 52,
    height: 96,
    anchorX: 0.5,
    anchorY: 0.84,
    role: 'prop',
  },
  d2_tile_stone: {
    id: 'd2_tile_stone',
    file: 'd2_tile_stone.webp',
    width: 128,
    height: 64,
    anchorX: 0.5,
    anchorY: 0.5,
    role: 'tile',
  },
  d2_tile_lava_vent: {
    id: 'd2_tile_lava_vent',
    file: 'd2_tile_lava_vent.webp',
    width: 128,
    height: 64,
    anchorX: 0.5,
    anchorY: 0.5,
    role: 'tile',
  },
};

export const ENEMY_SHAPE_TO_SPRITE = {
  imp: 'd2_imp',
  crawler: 'd2_crawler',
  horned_brute: 'd2_horned_brute',
  hound: 'd2_hellhound',
  hellhound: 'd2_hellhound',
  eyeball: 'd2_eyeball',
  skeleton: 'd2_skeleton',
  abomination: 'd2_abomination',
  baron: 'd2_baron',
  overlord: 'd2_malakor_boss',
};

/**
 * Resolve the Diablo 2 sprite key for any demonic bestiary shape or boss.
 * @param {string} shape
 * @param {boolean} [isBoss]
 * @returns {string}
 */
export function getArpgEnemySpriteKey(shape, isBoss = false) {
  if (isBoss || shape === 'overlord') {
    return 'd2_malakor_boss';
  }
  return ENEMY_SHAPE_TO_SPRITE[shape] || 'd2_imp';
}

/**
 * Resolve the Space Marine sprite key from the player's visualLoadout.
 * Returns null when armorTier === 0 so the unarmored pilot flight-suit is rendered before suiting up.
 * @param {{ armorTier?: number, highestTier?: number } | null | undefined} visualLoadout
 * @returns {string | null}
 */
export function getArpgMarineSpriteKey(visualLoadout) {
  if (!visualLoadout || (visualLoadout.armorTier || 0) <= 0) {
    return null;
  }
  if ((visualLoadout.armorTier || 0) >= 4 || (visualLoadout.highestTier || 0) >= 4) {
    return 'd2_marine_relic';
  }
  return 'd2_marine_praetor';
}
