/**
 * Abyss Marine Isometric ARPG Engine (Pure ESM, Zero DOM/Three.js Dependencies)
 * Coronado Cowboys Descend Endgame Prototype:
 *   1. Landing Cutscene ('cutscene_landing')
 *   2. Cave Armory Suit-Up Hallway ('armory_hallway')
 *   3. 5-Floor Procedural Isometric Dungeon ARPG ('dungeon')
 */

export const ISO_TILE_W = 64;
export const ISO_TILE_H = 32;

export const TILE_WALL = 0;
export const TILE_FLOOR = 1;
export const TILE_VENT = 2;
export const TILE_PILLAR = 3;
export const TILE_STAIRS = 4;
export const TILE_ENTRY = 5;

export const CUTSCENE_DURATION = 4.8;
export const MAX_DUNGEON_FLOORS = 5;

export const RARITY_TIERS = {
  common: {
    id: 'common',
    label: 'Common',
    tier: 1,
    color: '#94a3b8',
    glow: '#cbd5e1',
    beamColor: 'rgba(148, 163, 184, 0.72)',
    statMult: 1.0,
  },
  uncommon: {
    id: 'uncommon',
    label: 'Uncommon',
    tier: 2,
    color: '#22c55e',
    glow: '#86efac',
    beamColor: 'rgba(34, 197, 94, 0.80)',
    statMult: 1.38,
  },
  rare: {
    id: 'rare',
    label: 'Rare',
    tier: 3,
    color: '#38bdf8',
    glow: '#7dd3fc',
    beamColor: 'rgba(56, 189, 248, 0.86)',
    statMult: 1.82,
  },
  relic: {
    id: 'relic',
    label: 'Relic',
    tier: 4,
    color: '#f59e0b',
    glow: '#fde047',
    beamColor: 'rgba(251, 191, 36, 0.94)',
    statMult: 2.45,
  },
};

export const RANGED_SKILLS = [
  {
    id: 'scattergun',
    slot: 0,
    key: '1',
    name: 'Super Scattergun',
    shortName: 'Scatter',
    energyCost: 14,
    cooldown: 0.62,
    range: 6.4,
    pellets: 5,
    spreadRad: 0.56,
    speed: 17.5,
    damageBase: 15,
    knockback: 2.1,
    color: '#fb923c',
    accent: '#fef08a',
    description: 'Wide 5-pellet close-range cone blast with heavy stagger.',
  },
  {
    id: 'plasma_rifle',
    slot: 1,
    key: '2',
    name: 'Plasma Rifle',
    shortName: 'Plasma',
    energyCost: 10,
    cooldown: 0.34,
    range: 11.5,
    bolts: 3,
    spreadRad: 0.16,
    speed: 16.5,
    damageBase: 18,
    knockback: 0.65,
    color: '#38bdf8',
    accent: '#e0f2fe',
    description: 'Rapid cyan-blue bolt volley with crisp armor penetration.',
  },
  {
    id: 'micro_rocket',
    slot: 2,
    key: '3',
    name: 'Micro-Rocket',
    shortName: 'Rocket',
    energyCost: 22,
    cooldown: 1.30,
    range: 12.2,
    splashRadius: 2.65,
    speed: 11.8,
    damageBase: 66,
    knockback: 2.6,
    color: '#f97316',
    accent: '#fde047',
    description: 'Explosive fiery warhead with wide splash radius.',
  },
  {
    id: 'arc_cannon',
    slot: 3,
    key: '4',
    name: 'E-115 Arc Cannon',
    shortName: 'Arc E-115',
    energyCost: 28,
    cooldown: 2.0,
    range: 13.0,
    chainCount: 4,
    chainRadius: 4.8,
    damageBase: 84,
    knockback: 1.2,
    color: '#a855f7',
    accent: '#67e8f9',
    description: 'High-energy piercing beam that chains E-115 lightning.',
  },
];

export const WHIRLWIND_CONFIG = {
  id: 'chainsaw_whirlwind',
  name: 'Chainsaw Whirlwind',
  shortName: 'Whirlwind',
  key: 'Q',
  energyStartCost: 12,
  energyPerSecond: 16,
  energySiphonPerHit: 4,
  minDuration: 0.72,
  maxChannelDuration: 3.2,
  cooldown: 0.65,
  spinSpeedRadPerSec: 18.5,
  tickInterval: 0.14,
  radiusBase: 2.55,
  radiusPerTier: 0.16,
  damageMult: 0.72,
  moveSpeedMult: 0.84,
};

export const FLOOR_THEMES = [
  {
    floorNum: 1,
    id: 'catacomb_vault',
    name: 'Floor 1: S-4 Catacomb Vault (Outer Vestibule)',
    shortName: 'Outer Vestibule',
    floorBase: '#252932',
    floorAlt: '#2d323d',
    wallTop: '#3e4452',
    wallLeft: '#262b36',
    wallRight: '#1a1e27',
    ventColor: '#38bdf8',
    torchColor: '#fb923c',
    ambientDark: 'rgba(8, 10, 16, 0.56)',
    enemyTypes: ['malebranche_harrier', 'stygian_hound', 'geryon_warder'],
  },
  {
    floorNum: 2,
    id: 'basalt_foundry',
    name: 'Floor 2: Basalt Foundry (City of Dis)',
    shortName: 'City of Dis',
    floorBase: '#282221',
    floorAlt: '#332a28',
    wallTop: '#4a3833',
    wallLeft: '#2d211e',
    wallRight: '#1c1412',
    ventColor: '#f97316',
    torchColor: '#fbbf24',
    ambientDark: 'rgba(18, 8, 6, 0.54)',
    enemyTypes: ['cerberean_hound', 'phlegethon_wraith', 'crete_minotaur'],
  },
  {
    floorNum: 3,
    id: 'calcified_reliquary',
    name: 'Floor 3: Calcified Reliquary (Wood of Suicides)',
    shortName: 'Wood of Suicides',
    floorBase: '#262b2c',
    floorAlt: '#30383a',
    wallTop: '#525b58',
    wallLeft: '#343c3a',
    wallRight: '#202625',
    ventColor: '#2dd4bf',
    torchColor: '#5eead4',
    ambientDark: 'rgba(6, 16, 18, 0.56)',
    enemyTypes: ['thornwood_harpy', 'fallen_ophanim', 'ossuary_iron_knight'],
  },
  {
    floorNum: 4,
    id: 'crimson_crypt',
    name: 'Floor 4: Crimson Crypt (Malebolge)',
    shortName: 'Malebolge',
    floorBase: '#2a1d22',
    floorAlt: '#36232a',
    wallTop: '#542d37',
    wallLeft: '#371b23',
    wallRight: '#220f15',
    ventColor: '#f43f5e',
    torchColor: '#fb7185',
    ambientDark: 'rgba(20, 6, 10, 0.58)',
    enemyTypes: ['scourge_flagellant', 'gluttony_bile_choir', 'barbariccia_fiend'],
  },
  {
    floorNum: 5,
    id: 'abyssal_sanctum',
    name: 'Floor 5: Abyssal Sanctum (Cocytus)',
    shortName: 'Cocytus Sanctum',
    floorBase: '#1d1b2b',
    floorAlt: '#27233a',
    wallTop: '#473c66',
    wallLeft: '#2b2342',
    wallRight: '#181329',
    ventColor: '#c084fc',
    torchColor: '#fbbf24',
    ambientDark: 'rgba(10, 6, 22, 0.58)',
    enemyTypes: ['scourge_flagellant', 'fallen_ophanim', 'barbariccia_fiend'],
    bossType: 'malakor_cocytus',
  },
];

export const ENEMY_RIG_TYPES = [
  'malebranche',
  'cerberus_hound',
  'geryon_warder',
  'censer_wraith',
  'minotaur',
  'harpy',
  'ophanim_wheel',
  'ossuary_knight',
  'scourge_fiend',
  'bile_choir',
  'barbariccia',
  'cocytus_archfiend',
];

export const ENEMY_ARCHETYPES = {
  malebranche_harrier: {
    name: 'Malebranche Harrier',
    circle: 'Circle VIII (Vestibule)',
    family: 'demon',
    shape: 'imp',
    rigType: 'malebranche',
    heads: 1,
    maxHp: 56,
    speed: 2.5,
    damage: 9,
    range: 5.5,
    attackCd: 1.55,
    xp: 24,
    radius: 0.42,
    ranged: true,
    bodyColor: '#6d2a22',
    trimColor: '#c97a38',
    eyeColor: '#fde047',
    ichorColor: '#8c1a1a',
  },
  stygian_hound: {
    name: 'Stygian Shade-Hound',
    circle: 'Circle V (Styx)',
    family: 'demon',
    shape: 'hound',
    rigType: 'cerberus_hound',
    heads: 1,
    maxHp: 44,
    speed: 3.4,
    damage: 8,
    range: 1.25,
    attackCd: 0.95,
    xp: 20,
    radius: 0.38,
    ranged: false,
    bodyColor: '#2a2228',
    trimColor: '#94a3b8',
    eyeColor: '#fde047',
    ichorColor: '#6b1224',
  },
  geryon_warder: {
    name: 'Geryon Warder',
    circle: 'Circle VII (Fraud Cliff)',
    family: 'demon',
    shape: 'horned_brute',
    rigType: 'geryon_warder',
    heads: 1,
    maxHp: 98,
    speed: 1.95,
    damage: 15,
    range: 1.6,
    attackCd: 1.35,
    xp: 42,
    radius: 0.54,
    ranged: false,
    bodyColor: '#662421',
    trimColor: '#cbd5e1',
    eyeColor: '#fbbf24',
    ichorColor: '#7f1d1d',
  },
  cerberean_hound: {
    name: 'Cerberean Maw-Hound',
    circle: 'Circle III (Gluttony)',
    family: 'demon',
    shape: 'hound',
    rigType: 'cerberus_hound',
    heads: 3,
    maxHp: 72,
    speed: 3.65,
    damage: 12,
    range: 1.35,
    attackCd: 0.9,
    xp: 34,
    radius: 0.44,
    ranged: false,
    bodyColor: '#381512',
    trimColor: '#f97316',
    eyeColor: '#fef08a',
    ichorColor: '#b91c1c',
  },
  phlegethon_wraith: {
    name: 'Phlegethon Cinder-Wraith',
    circle: 'Circle VII (Boiling River)',
    family: 'aberration',
    shape: 'eyeball',
    rigType: 'censer_wraith',
    heads: 1,
    maxHp: 84,
    speed: 2.25,
    damage: 13,
    range: 6.2,
    attackCd: 1.45,
    xp: 38,
    radius: 0.45,
    ranged: true,
    bodyColor: '#3a1a1c',
    trimColor: '#f59e0b',
    eyeColor: '#fb923c',
    ichorColor: '#9a3412',
  },
  crete_minotaur: {
    name: 'Minotaur of Crete',
    circle: 'Circle VII (Violence)',
    family: 'demon',
    shape: 'horned_brute',
    rigType: 'minotaur',
    heads: 1,
    maxHp: 150,
    speed: 1.7,
    damage: 21,
    range: 1.75,
    attackCd: 1.55,
    xp: 66,
    radius: 0.62,
    ranged: false,
    bodyColor: '#4a2b20',
    trimColor: '#d97706',
    eyeColor: '#fde047',
    ichorColor: '#991b1b',
  },
  thornwood_harpy: {
    name: 'Harpy of the Thornwood',
    circle: 'Circle VII (Wood of Suicides)',
    family: 'aberration',
    shape: 'imp',
    rigType: 'harpy',
    heads: 1,
    maxHp: 96,
    speed: 3.25,
    damage: 16,
    range: 5.8,
    attackCd: 1.3,
    xp: 48,
    radius: 0.42,
    ranged: true,
    bodyColor: '#374147',
    trimColor: '#5eead4',
    eyeColor: '#99f6e4',
    ichorColor: '#115e59',
  },
  fallen_ophanim: {
    name: 'Fallen Ophanim Wheel',
    circle: 'Circle VI (Heresy)',
    family: 'aberration',
    shape: 'eyeball',
    rigType: 'ophanim_wheel',
    heads: 1,
    maxHp: 112,
    speed: 2.15,
    damage: 18,
    range: 6.8,
    attackCd: 1.4,
    xp: 56,
    radius: 0.48,
    ranged: true,
    bodyColor: '#785a28',
    trimColor: '#facc15',
    eyeColor: '#38bdf8',
    ichorColor: '#365314',
  },
  ossuary_iron_knight: {
    name: 'Iron-Maiden Ossuary Knight',
    circle: 'Circle VI (Tombs of Dis)',
    family: 'undead',
    shape: 'skeleton',
    rigType: 'ossuary_knight',
    heads: 1,
    maxHp: 185,
    speed: 2.05,
    damage: 24,
    range: 1.75,
    attackCd: 1.35,
    xp: 82,
    radius: 0.56,
    ranged: false,
    bodyColor: '#475569',
    trimColor: '#2dd4bf',
    eyeColor: '#5eead4',
    ichorColor: '#134e4a',
  },
  scourge_flagellant: {
    name: 'Scourge Flagellant Fiend',
    circle: 'Circle VIII (Bolgia I)',
    family: 'demon',
    shape: 'imp',
    rigType: 'scourge_fiend',
    heads: 1,
    maxHp: 132,
    speed: 3.1,
    damage: 22,
    range: 1.65,
    attackCd: 1.0,
    xp: 72,
    radius: 0.45,
    ranged: false,
    bodyColor: '#881337',
    trimColor: '#fb7185',
    eyeColor: '#fde047',
    ichorColor: '#991b1b',
  },
  gluttony_bile_choir: {
    name: 'Gluttony Bile-Choir',
    circle: 'Circle III (Boschian Maw)',
    family: 'aberration',
    shape: 'abomination',
    rigType: 'bile_choir',
    heads: 1,
    maxHp: 152,
    speed: 1.35,
    damage: 20,
    range: 7.4,
    attackCd: 1.25,
    xp: 78,
    radius: 0.54,
    ranged: true,
    bodyColor: '#4c1d3d',
    trimColor: '#84cc16',
    eyeColor: '#fde047',
    ichorColor: '#4d7c0f',
  },
  barbariccia_fiend: {
    name: 'Barbariccia Arch-Fiend',
    circle: 'Circle VIII (Malebolge)',
    family: 'demon',
    shape: 'baron',
    rigType: 'barbariccia',
    heads: 1,
    maxHp: 240,
    speed: 2.2,
    damage: 28,
    range: 1.85,
    attackCd: 1.3,
    xp: 108,
    radius: 0.6,
    ranged: false,
    bodyColor: '#7f1d1d',
    trimColor: '#f59e0b',
    eyeColor: '#fde047',
    ichorColor: '#991b1b',
  },
  malakor_cocytus: {
    name: 'Arch-Fiend Malakor of Cocytus',
    circle: 'Circle IX (Cocytus)',
    family: 'demon_lord',
    shape: 'overlord',
    rigType: 'cocytus_archfiend',
    heads: 3,
    maxHp: 980,
    speed: 2.1,
    damage: 34,
    range: 7.5,
    attackCd: 1.45,
    xp: 520,
    radius: 0.88,
    ranged: true,
    isBoss: true,
    bodyColor: '#3b0a14',
    trimColor: '#f59e0b',
    eyeColor: '#7dd3fc',
    ichorColor: '#991b1b',
  },
};

const GEAR_CATALOG = {
  armor: [
    null,
    {
      name: 'Mk-I Praetor Green Exosuit',
      description: 'Standard S-4 tactical emerald-olive ceramic chestplate.',
      base: { maxHp: 35, armor: 8, moveSpeed: 0.15 },
    },
    {
      name: 'Mk-II Vanguard Olive Chassis',
      description: 'Reinforced bronze-trimmed pauldrons and heavy ballistic weave.',
      base: { maxHp: 68, armor: 15, moveSpeed: 0.3 },
    },
    {
      name: 'Mk-III Cobalt Reactive Exo-Plate',
      description: 'Cobalt-plated impact chassis with kinetic stabilizer vents.',
      base: { maxHp: 112, armor: 24, moveSpeed: 0.45 },
    },
    {
      name: 'Mk-IV Solar Relic Praetor Plate',
      description: 'Golden-trimmed relic plate with dual halo shoulder mounts.',
      base: { maxHp: 175, armor: 36, moveSpeed: 0.65 },
    },
  ],
  helmet: [
    null,
    {
      name: 'Mk-I Praetor Visor Helm',
      description: 'Polarized amber tactical visor with subterranean HUD link.',
      base: { maxHp: 18, armor: 4, energyRegen: 2.0 },
    },
    {
      name: 'Mk-II Recon Amber Crest',
      description: 'Rangefinder optic crest boosting ordnance accuracy and regen.',
      base: { maxHp: 36, armor: 8, energyRegen: 3.8, rangedPower: 6 },
    },
    {
      name: 'Mk-III Tactical Cobalt Helm',
      description: 'Sealed cobalt combat helmet with cyan neural telemetry.',
      base: { maxHp: 58, armor: 13, energyRegen: 6.0, rangedPower: 13 },
    },
    {
      name: 'Mk-IV Archon Halo Visor',
      description: 'Radiant relic crest visor amplifying all E-115 weapon cores.',
      base: { maxHp: 90, armor: 20, energyRegen: 9.5, rangedPower: 24 },
    },
  ],
  chainsaw: [
    null,
    {
      name: 'Mk-I Ripper Chainsaw',
      description: 'Roaring yellow-black motorized chainblade built for close quarters.',
      base: { chainsawDamage: 24 },
    },
    {
      name: 'Mk-II Vulcan Carbide Ripper',
      description: 'Serrated carbide teeth with high-torque emerald motor shroud.',
      base: { chainsawDamage: 40, energyRegen: 1.5 },
    },
    {
      name: 'Mk-III Cryo-Cobalt Chainblade',
      description: 'Super-cooled cobalt blade that shears cleanly through heavy armor.',
      base: { chainsawDamage: 62, energyRegen: 3.0 },
    },
    {
      name: 'Mk-IV Solar Plasma Eviscerator',
      description: 'Relic thermal-plasma teeth wreathed in amber-gold arc fire.',
      base: { chainsawDamage: 94, energyRegen: 5.0 },
    },
  ],
  ranged: [
    null,
    {
      name: 'Mk-I S-4 Ballistic Core',
      description: 'Unlocks Scattergun, Plasma Rifle, Micro-Rocket, and Arc Cannon.',
      base: { rangedPower: 10, energyRegen: 1.5 },
    },
    {
      name: 'Mk-II Overclocked Ordnance Core',
      description: 'Tuned emerald capacitor coils feeding heavier ranged salvos.',
      base: { rangedPower: 24, energyRegen: 3.2 },
    },
    {
      name: 'Mk-III Cobalt Arc-Accelerator',
      description: 'High-voltage cobalt barrel core supercharging all 4 weapons.',
      base: { rangedPower: 42, energyRegen: 5.4 },
    },
    {
      name: 'Mk-IV E-115 Relic Omni-Core',
      description: 'Ancient E-115 power core with shoulder micro-cannon array.',
      base: { rangedPower: 68, energyRegen: 8.5 },
    },
  ],
};

// ---------------------------------------------------------------------------
// Deterministic Seeded PRNG
// ---------------------------------------------------------------------------

function hashSeed(strOrNum) {
  let h = 2166136261 >>> 0;
  const s = String(strOrNum ?? 1337);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createRng(seed) {
  let a = hashSeed(seed) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rngInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

// ---------------------------------------------------------------------------
// Isometric Coordinate Conversions
// ---------------------------------------------------------------------------

export function worldToIso(wx, wy, tileW = ISO_TILE_W, tileH = ISO_TILE_H) {
  return {
    x: (wx - wy) * (tileW * 0.5),
    y: (wx + wy) * (tileH * 0.5),
  };
}

export function isoToWorld(ix, iy, tileW = ISO_TILE_W, tileH = ISO_TILE_H) {
  const halfW = tileW * 0.5;
  const halfH = tileH * 0.5;
  return {
    x: (ix / halfW + iy / halfH) * 0.5,
    y: (iy / halfH - ix / halfW) * 0.5,
  };
}

// ---------------------------------------------------------------------------
// Gear Factory & Stat Calculation
// ---------------------------------------------------------------------------

function rarityFromTier(tier) {
  if (tier >= 4) return 'relic';
  if (tier === 3) return 'rare';
  if (tier === 2) return 'uncommon';
  return 'common';
}

export function createGearItem(slot, visualTier, stateOrId, floorFound = 1, bonusScale = 1.0) {
  const tier = clamp(Math.round(visualTier), 1, 4);
  const rarity = rarityFromTier(tier);
  const catalog = GEAR_CATALOG[slot]?.[tier];
  if (!catalog) {
    throw new Error(`Unknown gear slot/tier: ${slot}/${tier}`);
  }
  const id = typeof stateOrId === 'object' && stateOrId !== null
    ? `item_${++stateOrId.nextId}`
    : String(stateOrId || `item_${slot}_t${tier}`);

  const stats = {};
  for (const [k, v] of Object.entries(catalog.base)) {
    const scaled = v * bonusScale;
    stats[k] = k === 'moveSpeed' || k === 'energyRegen'
      ? Math.round(scaled * 10) / 10
      : Math.round(scaled);
  }

  return {
    id,
    name: catalog.name,
    slot,
    rarity,
    visualTier: tier,
    floorFound,
    color: RARITY_TIERS[rarity].color,
    glow: RARITY_TIERS[rarity].glow,
    stats,
    description: catalog.description,
  };
}

export function getPlayerComputedStats(player) {
  const lvlBonus = Math.max(0, (player.level || 1) - 1);
  const totals = {
    maxHp: 110 + lvlBonus * 18,
    maxEnergy: 100 + lvlBonus * 10,
    armor: 2 + lvlBonus * 1.5,
    moveSpeed: 4.55,
    chainsawDamage: 14 + lvlBonus * 3,
    rangedPower: 4 + lvlBonus * 2,
    energyRegen: 6.5 + lvlBonus * 0.5,
  };

  const equipped = player.equipped || {};
  for (const slot of ['armor', 'helmet', 'chainsaw', 'ranged']) {
    const item = equipped[slot];
    if (!item || !item.stats) continue;
    if (item.stats.maxHp) totals.maxHp += item.stats.maxHp;
    if (item.stats.armor) totals.armor += item.stats.armor;
    if (item.stats.moveSpeed) totals.moveSpeed += item.stats.moveSpeed;
    if (item.stats.chainsawDamage) totals.chainsawDamage += item.stats.chainsawDamage;
    if (item.stats.rangedPower) totals.rangedPower += item.stats.rangedPower;
    if (item.stats.energyRegen) totals.energyRegen += item.stats.energyRegen;
  }

  totals.armor = Math.round(totals.armor);
  totals.moveSpeed = Math.round(totals.moveSpeed * 100) / 100;
  totals.energyRegen = Math.round(totals.energyRegen * 10) / 10;
  return totals;
}

function syncPlayerVisualAndStats(player, preserveHpRatio = true) {
  const prevMaxHp = player.stats?.maxHp || player.maxHp || 110;
  const hpRatio = preserveHpRatio && prevMaxHp > 0 ? clamp(player.hp / prevMaxHp, 0, 1) : 1;

  const eq = player.equipped;
  player.visualLoadout = {
    armorTier: eq.armor ? eq.armor.visualTier : 0,
    helmetTier: eq.helmet ? eq.helmet.visualTier : 0,
    chainsawTier: eq.chainsaw ? eq.chainsaw.visualTier : 0,
    rangedTier: eq.ranged ? eq.ranged.visualTier : 0,
    hasArmor: Boolean(eq.armor),
    hasHelmet: Boolean(eq.helmet),
    hasChainsaw: Boolean(eq.chainsaw),
    hasRanged: Boolean(eq.ranged),
    highestTier: Math.max(
      eq.armor?.visualTier || 0,
      eq.helmet?.visualTier || 0,
      eq.chainsaw?.visualTier || 0,
      eq.ranged?.visualTier || 0
    ),
  };

  player.stats = getPlayerComputedStats(player);
  player.maxHp = player.stats.maxHp;
  player.maxEnergy = player.stats.maxEnergy;

  if (player.alive) {
    player.hp = Math.min(player.maxHp, Math.max(1, Math.round(player.maxHp * Math.max(hpRatio, 0.25))));
  }
  player.energy = Math.min(player.maxEnergy, player.energy);
}

// ---------------------------------------------------------------------------
// Armory Hallway Layout
// ---------------------------------------------------------------------------

function createArmoryLayout() {
  const width = 18;
  const height = 10;
  const tiles = Array.from({ length: height }, () => Array(width).fill(TILE_WALL));

  // Cave mouth on the west (x: 1..5, y: 3..6) widening slightly
  for (let y = 3; y <= 6; y++) {
    for (let x = 1; x <= 5; x++) {
      tiles[y][x] = TILE_FLOOR;
    }
  }
  tiles[2][2] = TILE_FLOOR;
  tiles[2][3] = TILE_FLOOR;
  tiles[7][2] = TILE_FLOOR;
  tiles[7][3] = TILE_FLOOR;

  // Industrial steel armory prep hallway (x: 6..15, y: 2..7)
  for (let y = 2; y <= 7; y++) {
    for (let x = 6; x <= 15; x++) {
      tiles[y][x] = TILE_FLOOR;
    }
  }
  // Glowing floor conduit strip down center of hallway
  for (let x = 6; x <= 15; x++) {
    tiles[4][x] = TILE_VENT;
    tiles[5][x] = TILE_VENT;
  }
  // Descent Gate pad at the east end
  tiles[4][16] = TILE_STAIRS;
  tiles[5][16] = TILE_STAIRS;
  tiles[4][1] = TILE_ENTRY;

  const racks = [
    {
      id: 'rack_exosuit',
      type: 'exosuit',
      label: 'Mk-I Praetor Green Exosuit',
      shortLabel: 'Exosuit Rack',
      x: 7.5,
      y: 2.8,
      color: '#22c55e',
      collected: false,
      description: 'Equips Mk-I Green Exosuit Armor + Polarized Visor Helm.',
    },
    {
      id: 'rack_chainsaw',
      type: 'chainsaw',
      label: 'Ripper Chainsaw Locker',
      shortLabel: 'Chainsaw Rack',
      x: 10.5,
      y: 2.8,
      color: '#facc15',
      collected: false,
      description: 'Equips the roaring yellow-black Ripper Chainsaw.',
    },
    {
      id: 'rack_ranged',
      type: 'ranged',
      label: 'Ranged Armory Crate',
      shortLabel: 'Weapons Crate',
      x: 13.4,
      y: 2.8,
      color: '#38bdf8',
      collected: false,
      description: 'Unlocks Scattergun, Plasma Rifle, Micro-Rocket, and Arc Cannon.',
    },
  ];

  const torches = [
    { x: 2.0, y: 2.5, color: '#fb923c', radius: 4.5 },
    { x: 5.5, y: 2.2, color: '#fb923c', radius: 4.0 },
    { x: 8.5, y: 2.2, color: '#4ade80', radius: 4.0 },
    { x: 11.5, y: 2.2, color: '#facc15', radius: 4.0 },
    { x: 14.2, y: 2.2, color: '#38bdf8', radius: 4.2 },
    { x: 16.0, y: 4.5, color: '#f59e0b', radius: 5.2 },
  ];

  return {
    width,
    height,
    tiles,
    startPos: { x: 2.4, y: 4.8 },
    gatePos: { x: 16.0, y: 4.8 },
    racks,
    torches,
  };
}

// ---------------------------------------------------------------------------
// Deterministic 5-Floor Procedural Dungeon Generator
// ---------------------------------------------------------------------------

function carveRect(tiles, x, y, w, h, tileVal = TILE_FLOOR) {
  const height = tiles.length;
  const width = tiles[0].length;
  for (let ry = y; ry < y + h; ry++) {
    for (let rx = x; rx < x + w; rx++) {
      if (rx > 0 && rx < width - 1 && ry > 0 && ry < height - 1) {
        tiles[ry][rx] = tileVal;
      }
    }
  }
}

function carveCorridor(tiles, x0, y0, x1, y1, rng, torches = null, theme = null) {
  let cx = Math.round(x0);
  let cy = Math.round(y0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const horizontalFirst = rng() < 0.5;
  let steps = 0;

  const paintWide = (px, py) => {
    for (let dy = -2; dy <= 1; dy++) {
      for (let dx = -2; dx <= 1; dx++) {
        const nx = px + dx;
        const ny = py + dy;
        if (nx > 1 && nx < tiles[0].length - 2 && ny > 1 && ny < tiles.length - 2) {
          if (tiles[ny][nx] === TILE_WALL) {
            tiles[ny][nx] = TILE_FLOOR;
          }
        }
      }
    }
    steps++;
    if (torches && theme && steps % 9 === 4) {
      torches.push({
        x: px + 0.5,
        y: py + 0.5,
        color: theme.torchColor,
        radius: 6.4,
        corridor: true,
      });
    }
  };

  if (horizontalFirst) {
    while (cx !== tx) {
      paintWide(cx, cy);
      cx += cx < tx ? 1 : -1;
    }
    while (cy !== ty) {
      paintWide(cx, cy);
      cy += cy < ty ? 1 : -1;
    }
  } else {
    while (cy !== ty) {
      paintWide(cx, cy);
      cy += cy < ty ? 1 : -1;
    }
    while (cx !== tx) {
      paintWide(cx, cy);
      cx += cx < tx ? 1 : -1;
    }
  }
  paintWide(tx, ty);
}

export const ROOM_ARCHETYPES = [
  'cathedral_nave',
  'octagonal_rotunda',
  'cruciform_crypt',
  'chasm_bridge',
  'cloister_courtyard',
  'reliquary_vault',
];

const ROOM_LABELS = {
  start_vestibule: 'Entry Vestibule',
  cathedral_nave: 'Cathedral Nave',
  octagonal_rotunda: 'Octagonal Rotunda',
  cruciform_crypt: 'Cruciform Crypt',
  chasm_bridge: 'Magma Chasm Bridge',
  cloister_courtyard: 'Cloister Courtyard',
  reliquary_vault: 'Reliquary Vault',
  stairs_sanctum: 'Descent Sanctum',
  boss_sanctum: 'Malakor Obsidian Lava Pit',
};

function carveShapedRoom(tiles, room) {
  const { x, y, w, h, shape } = room;
  const height = tiles.length;
  const width = tiles[0].length;
  const setTile = (tx, ty, val) => {
    if (tx > 1 && tx < width - 2 && ty > 1 && ty < height - 2) {
      tiles[ty][tx] = val;
    }
  };

  if (shape === 'octagonal_rotunda' || shape === 'start_vestibule' || shape === 'stairs_sanctum' || shape === 'boss_sanctum') {
    const chamfer = Math.max(1, Math.min(2, Math.floor(Math.min(w, h) / 4)));
    for (let ry = 0; ry < h; ry++) {
      for (let rx = 0; rx < w; rx++) {
        const cornerDist =
          Math.min(rx, w - 1 - rx) + Math.min(ry, h - 1 - ry);
        if (cornerDist >= chamfer) {
          setTile(x + rx, y + ry, TILE_FLOOR);
        }
      }
    }
  } else if (shape === 'cruciform_crypt') {
    const armX = Math.max(2, Math.floor(w / 3));
    const armY = Math.max(2, Math.floor(h / 3));
    for (let ry = 0; ry < h; ry++) {
      for (let rx = 0; rx < w; rx++) {
        const inVertical = rx >= armX && rx < w - armX;
        const inHorizontal = ry >= armY && ry < h - armY;
        if (inVertical || inHorizontal) {
          setTile(x + rx, y + ry, TILE_FLOOR);
        }
      }
    }
  } else {
    carveRect(tiles, x, y, w, h, TILE_FLOOR);
  }
}

function decorateShapedRoom(tiles, room, theme, torches, rng) {
  const { x, y, w, h, cx, cy, shape } = room;
  const midX = Math.floor(cx);
  const midY = Math.floor(cy);
  const safeSet = (tx, ty, val) => {
    if (tx > 1 && tx < tiles[0].length - 2 && ty > 1 && ty < tiles.length - 2) {
      tiles[ty][tx] = val;
    }
  };
  const addTorch = (tx, ty, radius = 5.6) => {
    if (isWalkableTile(tiles[Math.floor(ty)]?.[Math.floor(tx)])) {
      torches.push({ x: tx, y: ty, color: theme.torchColor, radius });
    }
  };

  if (shape === 'start_vestibule') {
    addTorch(x + 1.5, y + 1.5, 6.2);
    addTorch(x + w - 1.5, y + 1.5, 6.2);
    addTorch(x + 1.5, y + h - 1.5, 6.0);
    addTorch(x + w - 1.5, y + h - 1.5, 6.0);
    return;
  }

  if (shape === 'cathedral_nave') {
    const horizontal = w >= h;
    if (horizontal) {
      for (let px = x + 2; px <= x + w - 3; px += 3) {
        safeSet(px, y + 1, TILE_PILLAR);
        safeSet(px, y + h - 2, TILE_PILLAR);
      }
      for (let vx = x + 2; vx <= x + w - 3; vx += 2) {
        safeSet(vx, midY, TILE_VENT);
      }
    } else {
      for (let py = y + 2; py <= y + h - 3; py += 3) {
        safeSet(x + 1, py, TILE_PILLAR);
        safeSet(x + w - 2, py, TILE_PILLAR);
      }
      for (let vy = y + 2; vy <= y + h - 3; vy += 2) {
        safeSet(midX, vy, TILE_VENT);
      }
    }
    addTorch(x + 1.5, y + 1.5, 6.2);
    addTorch(x + w - 1.5, y + 1.5, 6.2);
    addTorch(x + 1.5, y + h - 1.5, 6.2);
    addTorch(x + w - 1.5, y + h - 1.5, 6.2);
  } else if (shape === 'octagonal_rotunda') {
    safeSet(midX, midY, TILE_VENT);
    safeSet(midX - 1, midY, TILE_VENT);
    safeSet(midX + 1, midY, TILE_VENT);
    safeSet(midX, midY - 1, TILE_VENT);
    safeSet(midX, midY + 1, TILE_VENT);
    safeSet(x + 2, y + 2, TILE_PILLAR);
    safeSet(x + w - 3, y + 2, TILE_PILLAR);
    safeSet(x + 2, y + h - 3, TILE_PILLAR);
    safeSet(x + w - 3, y + h - 3, TILE_PILLAR);
    addTorch(midX + 0.5, y + 1.2, 6.2);
    addTorch(midX + 0.5, y + h - 1.2, 6.2);
    addTorch(x + 1.2, midY + 0.5, 6.2);
    addTorch(x + w - 1.2, midY + 0.5, 6.2);
  } else if (shape === 'cruciform_crypt') {
    safeSet(midX, midY, TILE_VENT);
    addTorch(midX + 0.5, y + 1.2, 5.8);
    addTorch(midX + 0.5, y + h - 1.2, 5.8);
    addTorch(x + 1.2, midY + 0.5, 5.8);
    addTorch(x + w - 1.2, midY + 0.5, 5.8);
  } else if (shape === 'chasm_bridge') {
    // Glowing magma/vent trenches flanking a wide 3-tile central gothic bridge
    const horizontal = w >= h;
    if (horizontal) {
      for (let ry = y + 1; ry < y + h - 1; ry++) {
        if (Math.abs(ry - midY) <= 1) continue;
        safeSet(midX - 1, ry, TILE_VENT);
        safeSet(midX, ry, TILE_VENT);
        safeSet(midX + 1, ry, TILE_VENT);
      }
      safeSet(midX - 2, midY - 2, TILE_PILLAR);
      safeSet(midX + 2, midY - 2, TILE_PILLAR);
      safeSet(midX - 2, midY + 2, TILE_PILLAR);
      safeSet(midX + 2, midY + 2, TILE_PILLAR);
    } else {
      for (let rx = x + 1; rx < x + w - 1; rx++) {
        if (Math.abs(rx - midX) <= 1) continue;
        safeSet(rx, midY - 1, TILE_VENT);
        safeSet(rx, midY, TILE_VENT);
        safeSet(rx, midY + 1, TILE_VENT);
      }
      safeSet(midX - 2, midY - 2, TILE_PILLAR);
      safeSet(midX + 2, midY - 2, TILE_PILLAR);
      safeSet(midX - 2, midY + 2, TILE_PILLAR);
      safeSet(midX + 2, midY + 2, TILE_PILLAR);
    }
    addTorch(x + 1.5, y + 1.5, 6.0);
    addTorch(x + w - 1.5, y + h - 1.5, 6.0);
    addTorch(midX + 0.5, midY - 1.4, 5.5);
  } else if (shape === 'cloister_courtyard') {
    // Open square courtyard with a central 4-pillar battle island for kiting & whirlwind loops
    safeSet(midX - 1, midY - 1, TILE_PILLAR);
    safeSet(midX + 1, midY - 1, TILE_PILLAR);
    safeSet(midX - 1, midY + 1, TILE_PILLAR);
    safeSet(midX + 1, midY + 1, TILE_PILLAR);
    safeSet(midX, midY, TILE_VENT);
    addTorch(x + 1.5, y + 1.5, 6.2);
    addTorch(x + w - 1.5, y + 1.5, 6.2);
    addTorch(x + 1.5, y + h - 1.5, 6.2);
    addTorch(x + w - 1.5, y + h - 1.5, 6.2);
  } else if (shape === 'reliquary_vault') {
    safeSet(midX, midY, TILE_VENT);
    addTorch(x + 1.4, y + 1.4, 5.8);
    addTorch(x + w - 1.4, y + h - 1.4, 5.8);
  } else if (shape === 'boss_sanctum') {
    safeSet(midX, y + 2, TILE_VENT);
    safeSet(midX, y + h - 3, TILE_VENT);
    safeSet(x + 2, midY, TILE_VENT);
    safeSet(x + w - 3, midY, TILE_VENT);
    addTorch(x + 2.5, y + 2.5, 7.2);
    addTorch(x + w - 2.5, y + 2.5, 7.2);
    addTorch(x + 2.5, y + h - 2.5, 7.2);
    addTorch(x + w - 2.5, y + h - 2.5, 7.2);
  } else {
    // stairs_sanctum or fallback
    if (w >= 6 && h >= 6) {
      safeSet(x + 2, y + 2, TILE_PILLAR);
      safeSet(x + w - 3, y + 2, TILE_PILLAR);
      safeSet(x + 2, y + h - 3, TILE_PILLAR);
      safeSet(x + w - 3, y + h - 3, TILE_PILLAR);
    }
    if (rng() < 0.8) safeSet(midX, midY, TILE_VENT);
    addTorch(x + 1.6, y + 1.6, 5.8);
    addTorch(x + w - 1.6, y + h - 1.6, 5.8);
  }
}

function findWalkableInRoom(tiles, room, rng, prefX = null, prefY = null) {
  if (prefX !== null && prefY !== null) {
    const px = Math.floor(prefX);
    const py = Math.floor(prefY);
    if (isWalkableTile(tiles[py]?.[px])) {
      return { x: px + 0.5, y: py + 0.5 };
    }
  }
  for (let tries = 0; tries < 24; tries++) {
    const gx = room.x + 1 + rngInt(rng, 0, Math.max(0, room.w - 3));
    const gy = room.y + 1 + rngInt(rng, 0, Math.max(0, room.h - 3));
    if (isWalkableTile(tiles[gy]?.[gx])) {
      return { x: gx + 0.5, y: gy + 0.5 };
    }
  }
  const cx = Math.floor(room.cx);
  const cy = Math.floor(room.cy);
  if (isWalkableTile(tiles[cy]?.[cx])) {
    return { x: cx + 0.5, y: cy + 0.5 };
  }
  for (let ry = room.y; ry < room.y + room.h; ry++) {
    for (let rx = room.x; rx < room.x + room.w; rx++) {
      if (isWalkableTile(tiles[ry]?.[rx])) {
        return { x: rx + 0.5, y: ry + 0.5 };
      }
    }
  }
  return { x: room.cx, y: room.cy };
}

export function getRoomAtPosition(dungeon, x, y) {
  if (!dungeon || !Array.isArray(dungeon.rooms)) return null;
  for (const room of dungeon.rooms) {
    if (x >= room.x && x <= room.x + room.w && y >= room.y && y <= room.y + room.h) {
      return room;
    }
  }
  return null;
}

export function isWalkableTile(tile) {
  return (
    tile === TILE_FLOOR ||
    tile === TILE_VENT ||
    tile === TILE_STAIRS ||
    tile === TILE_ENTRY
  );
}

export function hasWalkablePath(tiles, startX, startY, goalX, goalY) {
  const height = tiles.length;
  const width = tiles[0].length;
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  const gx = Math.floor(goalX);
  const gy = Math.floor(goalY);
  if (sx < 0 || sy < 0 || gx < 0 || gy < 0 || sx >= width || sy >= height || gx >= width || gy >= height) {
    return false;
  }
  if (!isWalkableTile(tiles[sy][sx]) || !isWalkableTile(tiles[gy][gx])) {
    return false;
  }

  const visited = new Uint8Array(width * height);
  const queue = [sy * width + sx];
  visited[sy * width + sx] = 1;
  let head = 0;

  while (head < queue.length) {
    const idx = queue[head++];
    const cx = idx % width;
    const cy = (idx - cx) / width;
    if (cx === gx && cy === gy) return true;

    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const nIdx = ny * width + nx;
      if (visited[nIdx]) continue;
      if (isWalkableTile(tiles[ny][nx])) {
        visited[nIdx] = 1;
        queue.push(nIdx);
      }
    }
  }
  return false;
}

export function generateDungeonFloor(floorNum = 1, seed = 4096) {
  const fNum = clamp(Math.floor(floorNum), 1, MAX_DUNGEON_FLOORS);
  const theme = FLOOR_THEMES[fNum - 1];
  const rng = createRng(`${seed}:floor:${fNum}`);
  const width = 68;
  const height = 68;
  const tiles = Array.from({ length: height }, () => Array(width).fill(TILE_WALL));

  const rooms = [];
  const targetRoomCount = fNum === 5 ? 12 : 13 + (fNum % 2);

  // 1) Grand chamfered Start Vestibule in upper-west quadrant
  const startRoom = {
    id: 0,
    x: 3,
    y: 3,
    w: 10,
    h: 10,
    cx: 8.0,
    cy: 8.0,
    role: 'start',
    shape: 'start_vestibule',
    label: ROOM_LABELS.start_vestibule,
  };
  rooms.push(startRoom);
  carveShapedRoom(tiles, startRoom);

  // 2) Boss Lava-Pit Sanctum (17x17 octagon) or Descent Sanctum (11x11 octagon) in far south-east quadrant
  const bossW = fNum === 5 ? 17 : 11;
  const bossH = fNum === 5 ? 17 : 11;
  const bossShape = fNum === 5 ? 'boss_sanctum' : 'stairs_sanctum';
  const bossRoom = {
    id: 1,
    x: width - bossW - 3,
    y: height - bossH - 3,
    w: bossW,
    h: bossH,
    cx: width - bossW - 3 + bossW * 0.5,
    cy: height - bossH - 3 + bossH * 0.5,
    role: fNum === 5 ? 'boss_sanctum' : 'stairs',
    shape: bossShape,
    label: ROOM_LABELS[bossShape],
  };
  rooms.push(bossRoom);
  carveShapedRoom(tiles, bossRoom);

  // 3) Guaranteed signature cathedral room deck scaled for sweeping gothic sightlines
  const shapeSpecs = [
    { shape: 'cathedral_nave', w: 17, h: 11, role: 'combat' },
    { shape: 'octagonal_rotunda', w: 13, h: 13, role: 'combat' },
    { shape: 'chasm_bridge', w: 17, h: 11, role: 'combat' },
    { shape: 'cruciform_crypt', w: 13, h: 13, role: 'combat' },
    { shape: 'cloister_courtyard', w: 13, h: 13, role: 'combat' },
    { shape: 'reliquary_vault', w: 9, h: 9, role: 'reliquary' },
    { shape: 'cathedral_nave', w: 11, h: 17, role: 'combat' },
    { shape: 'octagonal_rotunda', w: 12, h: 12, role: 'combat' },
    { shape: 'chasm_bridge', w: 11, h: 17, role: 'combat' },
    { shape: 'reliquary_vault', w: 9, h: 9, role: 'reliquary' },
  ];

  // Rotate starting offset by floorNum so each floor leads with a fresh signature hall
  let specIdx = (fNum - 1) * 2;
  let attempts = 0;
  while (rooms.length < targetRoomCount && attempts < 520) {
    attempts++;
    const spec = shapeSpecs[specIdx % shapeSpecs.length];
    const rw = spec.w;
    const rh = spec.h;
    const rx = rngInt(rng, 2, width - rw - 3);
    const ry = rngInt(rng, 2, height - rh - 3);

    let overlaps = false;
    for (const r of rooms) {
      if (rx < r.x + r.w + 3 && rx + rw + 3 > r.x && ry < r.y + r.h + 3 && ry + rh + 3 > r.y) {
        overlaps = true;
        break;
      }
    }
    if (!overlaps) {
      const room = {
        id: rooms.length,
        x: rx,
        y: ry,
        w: rw,
        h: rh,
        cx: rx + rw * 0.5,
        cy: ry + rh * 0.5,
        role: spec.role,
        shape: spec.shape,
        label: ROOM_LABELS[spec.shape] || 'Gothic Chamber',
      };
      rooms.push(room);
      carveShapedRoom(tiles, room);
      specIdx++;
    } else if (attempts % 36 === 0) {
      // Try next smaller room archetype if large hall couldn't fit remaining gaps
      specIdx++;
    }
  }

  const torches = [];

  // 4) Connect all rooms via Prim MST with wide 4-tile grand corridors
  const connected = new Set([0]);
  while (connected.size < rooms.length) {
    let bestA = 0;
    let bestB = 0;
    let bestD = Infinity;
    for (const aIdx of connected) {
      for (let bIdx = 0; bIdx < rooms.length; bIdx++) {
        if (connected.has(bIdx)) continue;
        const d = dist(rooms[aIdx].cx, rooms[aIdx].cy, rooms[bIdx].cx, rooms[bIdx].cy);
        if (d < bestD) {
          bestD = d;
          bestA = aIdx;
          bestB = bIdx;
        }
      }
    }
    carveCorridor(tiles, rooms[bestA].cx, rooms[bestA].cy, rooms[bestB].cx, rooms[bestB].cy, rng, torches, theme);
    connected.add(bestB);
  }

  // 5) Add 4 extra flanking loop corridors for Diablo-style non-linear dungeon flow
  for (let i = 0; i < 4 && rooms.length >= 5; i++) {
    const a = rooms[rngInt(rng, 0, rooms.length - 1)];
    const b = rooms[rngInt(rng, 0, rooms.length - 1)];
    if (a !== b) {
      carveCorridor(tiles, a.cx, a.cy, b.cx, b.cy, rng, torches, theme);
    }
  }

  // 6) Decorate each shaped room with colonnades, magma bridges, braziers, and vents
  for (const room of rooms) {
    decorateShapedRoom(tiles, room, theme, torches, rng);
  }

  const startPos = { x: Math.floor(startRoom.cx) + 0.5, y: Math.floor(startRoom.cy) + 0.5 };
  const stairsTile = findWalkableInRoom(
    tiles,
    bossRoom,
    rng,
    bossRoom.x + bossRoom.w - 2.5,
    bossRoom.y + bossRoom.h - 2.5
  );
  const stairsPos = { x: stairsTile.x, y: stairsTile.y };

  tiles[Math.floor(startPos.y)][Math.floor(startPos.x)] = TILE_ENTRY;
  tiles[Math.floor(stairsPos.y)][Math.floor(stairsPos.x)] = TILE_STAIRS;

  // Guarantee start -> stairs path even after interior pillar/vent decoration
  if (!hasWalkablePath(tiles, startPos.x, startPos.y, stairsPos.x, stairsPos.y)) {
    carveCorridor(tiles, startPos.x, startPos.y, stairsPos.x, stairsPos.y, rng);
    tiles[Math.floor(startPos.y)][Math.floor(startPos.x)] = TILE_ENTRY;
    tiles[Math.floor(stairsPos.y)][Math.floor(stairsPos.x)] = TILE_STAIRS;
  }

  // 7) Spawn demonic packs tailored to room archetype
  const enemies = [];
  let enemySeq = 1;
  const hpScale = 1 + (fNum - 1) * 0.22;
  const dmgScale = 1 + (fNum - 1) * 0.16;

  for (const room of rooms) {
    if (room.role === 'start') continue;

    if (room.role === 'boss_sanctum') {
      const arch = ENEMY_ARCHETYPES[theme.bossType];
      enemies.push({
        id: `f${fNum}_boss`,
        type: theme.bossType,
        name: arch.name,
        circle: arch.circle,
        family: arch.family,
        shape: arch.shape,
        rigType: arch.rigType,
        heads: arch.heads || 1,
        x: room.cx,
        y: room.cy,
        vx: 0,
        vy: 0,
        facing: Math.PI * 0.75,
        aimAngle: Math.PI * 0.75,
        walkPhase: 0,
        attackAnim: 0,
        attackType: 'none',
        deathAnim: 0,
        hp: arch.maxHp,
        maxHp: arch.maxHp,
        speed: arch.speed,
        damage: arch.damage,
        range: arch.range,
        attackCd: arch.attackCd,
        attackTimer: 0.8,
        specialTimer: 3.4,
        staggerTimer: 0,
        hitFlash: 0,
        xp: arch.xp,
        radius: arch.radius,
        ranged: true,
        isBoss: true,
        bodyColor: arch.bodyColor,
        trimColor: arch.trimColor,
        eyeColor: arch.eyeColor,
        ichorColor: arch.ichorColor,
        alive: true,
      });
      // Add 2 sanctum honor guards on guaranteed walkable spots
      for (let g = 0; g < 2; g++) {
        const gType = theme.enemyTypes[g % theme.enemyTypes.length];
        const archG = ENEMY_ARCHETYPES[gType];
        const gPos = findWalkableInRoom(tiles, room, rng, room.x + 2.5 + g * 5.2, room.y + 3.2);
        enemies.push({
          id: `f${fNum}_e${enemySeq++}`,
          type: gType,
          name: archG.name,
          circle: archG.circle,
          family: archG.family,
          shape: archG.shape,
          rigType: archG.rigType,
          heads: archG.heads || 1,
          x: gPos.x,
          y: gPos.y,
          vx: 0,
          vy: 0,
          facing: Math.PI * 0.75,
          aimAngle: Math.PI * 0.75,
          walkPhase: g * 1.4,
          attackAnim: 0,
          attackType: 'none',
          deathAnim: 0,
          hp: Math.round(archG.maxHp * hpScale),
          maxHp: Math.round(archG.maxHp * hpScale),
          speed: archG.speed,
          damage: Math.round(archG.damage * dmgScale),
          range: archG.range,
          attackCd: archG.attackCd,
          attackTimer: 0.5 + rng() * 0.7,
          staggerTimer: 0,
          hitFlash: 0,
          xp: archG.xp,
          radius: archG.radius,
          ranged: archG.ranged,
          isBoss: false,
          bodyColor: archG.bodyColor,
          trimColor: archG.trimColor,
          eyeColor: archG.eyeColor,
          ichorColor: archG.ichorColor,
          alive: true,
        });
      }
      continue;
    }

    const packSize =
      room.shape === 'cathedral_nave' || room.shape === 'cloister_courtyard'
        ? rngInt(rng, 4, 6)
        : room.role === 'reliquary'
          ? 3
          : room.role === 'stairs'
            ? 4
            : rngInt(rng, 3, 5);

    for (let i = 0; i < packSize; i++) {
      const eType = theme.enemyTypes[rngInt(rng, 0, theme.enemyTypes.length - 1)];
      const arch = ENEMY_ARCHETYPES[eType];
      const pos = findWalkableInRoom(tiles, room, rng);
      const startAng = rng() * Math.PI * 2;
      enemies.push({
        id: `f${fNum}_e${enemySeq++}`,
        type: eType,
        name: arch.name,
        circle: arch.circle,
        family: arch.family,
        shape: arch.shape,
        rigType: arch.rigType,
        heads: arch.heads || 1,
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        facing: startAng,
        aimAngle: startAng,
        walkPhase: rng() * Math.PI * 2,
        attackAnim: 0,
        attackType: 'none',
        deathAnim: 0,
        hp: Math.round(arch.maxHp * hpScale),
        maxHp: Math.round(arch.maxHp * hpScale),
        speed: arch.speed,
        damage: Math.round(arch.damage * dmgScale),
        range: arch.range,
        attackCd: arch.attackCd,
        attackTimer: 0.4 + rng() * 0.8,
        staggerTimer: 0,
        hitFlash: 0,
        xp: arch.xp,
        radius: arch.radius,
        ranged: arch.ranged,
        isBoss: false,
        bodyColor: arch.bodyColor,
        trimColor: arch.trimColor,
        eyeColor: arch.eyeColor,
        ichorColor: arch.ichorColor,
        alive: true,
      });
    }
  }

  // 8) Place breakable supply crates / gilded Relic chests (6-8 per floor, prioritized in Reliquary Vaults)
  const chests = [];
  let chestSeq = 1;
  for (let i = 1; i < rooms.length && chests.length < 8; i++) {
    const room = rooms[i];
    const cPos = findWalkableInRoom(tiles, room, rng, room.x + 1.5, room.y + room.h - 2.5);
    chests.push({
      id: `f${fNum}_chest_${chestSeq++}`,
      x: cPos.x,
      y: cPos.y,
      hp: 25,
      maxHp: 25,
      opened: false,
      tierBias:
        room.role === 'reliquary' || room.role === 'stairs' || room.role === 'boss_sanctum'
          ? Math.min(4, fNum + 1)
          : Math.min(4, fNum),
      isRelicVault: room.role === 'reliquary' || room.role === 'boss_sanctum' || (fNum >= 3 && i === 2),
    });
  }

  // 9) Place 2-3 Health / Energy Restoration Shrines
  const shrines = [];
  const shrineCandidates = rooms.filter((r) => r.role !== 'start');
  if (shrineCandidates.length >= 1) {
    const sRoom1 = shrineCandidates[Math.min(1, shrineCandidates.length - 1)];
    const sPos1 = findWalkableInRoom(tiles, sRoom1, rng, sRoom1.x + sRoom1.w - 2.5, sRoom1.y + 2.5);
    shrines.push({
      id: `f${fNum}_shrine_1`,
      x: sPos1.x,
      y: sPos1.y,
      used: false,
      label: 'E-115 Restoration Shrine',
    });
  }
  if (shrineCandidates.length >= 4) {
    const sRoom2 = shrineCandidates[Math.floor(shrineCandidates.length * 0.6)];
    const sPos2 = findWalkableInRoom(tiles, sRoom2, rng, sRoom2.x + 2.5, sRoom2.y + 2.5);
    shrines.push({
      id: `f${fNum}_shrine_2`,
      x: sPos2.x,
      y: sPos2.y,
      used: false,
      label: 'Crimson Vitality Shrine',
    });
  }
  if (shrineCandidates.length >= 7) {
    const sRoom3 = shrineCandidates[shrineCandidates.length - 1];
    const sPos3 = findWalkableInRoom(tiles, sRoom3, rng, sRoom3.cx, sRoom3.y + 2.5);
    shrines.push({
      id: `f${fNum}_shrine_3`,
      x: sPos3.x,
      y: sPos3.y,
      used: false,
      label: 'E-115 Restoration Shrine',
    });
  }

  return {
    floorNum: fNum,
    seed,
    theme,
    width,
    height,
    tiles,
    rooms,
    startPos,
    stairsPos,
    torches,
    enemies,
    chests,
    shrines,
    floorLoot: [],
    decals: [],
    bossDefeated: false,
  };
}

// ---------------------------------------------------------------------------
// State Factory
// ---------------------------------------------------------------------------

export function createArpgState(seed = 1986) {
  const armory = createArmoryLayout();
  const state = {
    seed,
    rng: createRng(`${seed}:runtime`),
    nextId: 100,
    time: 0,
    stage: 'cutscene_landing', // 'cutscene_landing' | 'armory_hallway' | 'dungeon'
    cutscene: {
      elapsed: 0,
      duration: CUTSCENE_DURATION,
      craftAltitude: 14,
      rampProgress: 0,
      pilotWalkProgress: 0,
      subtitle: 'S-4 Craft descending into Volcanic Sector 09. Touchdown pad locked.',
      completed: false,
    },
    armory,
    floorNum: 1,
    dungeon: null,
    player: {
      x: armory.startPos.x,
      y: armory.startPos.y,
      vx: 0,
      vy: 0,
      facing: 0,
      aimAngle: 0,
      radius: 0.38,
      stridePhase: 0,
      walkPhase: 0,
      attackAnim: 0,
      attackType: 'none',
      deathAnim: 0,
      hp: 110,
      maxHp: 110,
      energy: 100,
      maxEnergy: 100,
      xp: 0,
      xpToNext: 100,
      level: 1,
      alive: true,
      moveTarget: null,
      targetEnemyId: null,
      targetLootId: null,
      activeSkill: 0,
      skillCooldowns: [0, 0, 0, 0],
      chainsawCooldown: 0,
      chainsawSwingTimer: 0,
      chainsawRevPhase: 0,
      whirlwindActive: false,
      whirlwindTimer: 0,
      whirlwindElapsed: 0,
      whirlwindAngle: 0,
      whirlwindTickTimer: 0,
      whirlwindCooldown: 0,
      whirlwindKills: 0,
      rangedPoseTimer: 0,
      hitFlash: 0,
      equipped: {
        armor: null,
        helmet: null,
        chainsaw: null,
        ranged: null,
      },
      inventory: [],
      visualLoadout: {
        armorTier: 0,
        helmetTier: 0,
        chainsawTier: 0,
        rangedTier: 0,
        hasArmor: false,
        hasHelmet: false,
        hasChainsaw: false,
        hasRanged: false,
        highestTier: 0,
      },
      stats: null,
    },
    projectiles: [],
    effects: [],
    floatingTexts: [],
    banner: {
      text: 'SECTOR 09 VOLCANIC LANDING PAD',
      subtext: 'Pilot touchdown in progress',
      timer: 2.6,
    },
    metrics: {
      kills: 0,
      chestsOpened: 0,
      lootPickedUp: 0,
      floorsCleared: 0,
      chainsawHits: 0,
      whirlwindHits: 0,
      whirlwindKills: 0,
      rangedCasts: 0,
    },
    screenShake: 0,
    victory: false,
  };

  syncPlayerVisualAndStats(state.player, false);
  return state;
}

// ---------------------------------------------------------------------------
// Loot Dropping, Pickup & Equipping
// ---------------------------------------------------------------------------

function rollLootTier(rng, floorNum, isBoss = false, isRelicVault = false) {
  if (isBoss) return 4;
  if (isRelicVault) return rng() < 0.72 ? 4 : 3;
  const r = rng();
  if (floorNum >= 4) {
    if (r < 0.34) return 4;
    if (r < 0.78) return 3;
    return 2;
  }
  if (floorNum === 3) {
    if (r < 0.18) return 4;
    if (r < 0.58) return 3;
    return 2;
  }
  if (floorNum === 2) {
    if (r < 0.08) return 4;
    if (r < 0.36) return 3;
    if (r < 0.80) return 2;
    return 1;
  }
  // Floor 1
  if (r < 0.14) return 3;
  if (r < 0.56) return 2;
  return 1;
}

export function spawnLootAt(state, x, y, options = {}) {
  if (!state.dungeon) return null;
  const slots = ['armor', 'helmet', 'chainsaw', 'ranged'];
  const slot = options.slot || slots[Math.floor(state.rng() * slots.length)];
  const tier = options.tier || rollLootTier(state.rng, state.floorNum, options.isBoss, options.isRelicVault);
  const bonusScale = 1 + (state.floorNum - 1) * 0.08;
  const item = createGearItem(slot, tier, state, state.floorNum, bonusScale);

  const angle = state.rng() * Math.PI * 2;
  const jitter = options.exact ? 0 : 0.35 + state.rng() * 0.45;
  let lx = x + Math.cos(angle) * jitter;
  let ly = y + Math.sin(angle) * jitter;

  if (!isWalkableTile(state.dungeon.tiles[Math.floor(ly)]?.[Math.floor(lx)])) {
    lx = x;
    ly = y;
  }

  const drop = {
    id: `drop_${++state.nextId}`,
    x: lx,
    y: ly,
    item,
    age: 0,
    bobPhase: state.rng() * Math.PI * 2,
  };
  state.dungeon.floorLoot.push(drop);
  return drop;
}

export function spawnRelicCache(state) {
  if (!state.dungeon) return [];
  const drops = [];
  const slots = ['armor', 'helmet', 'chainsaw', 'ranged'];
  for (let i = 0; i < slots.length; i++) {
    const a = (i / slots.length) * Math.PI * 2 + 0.35;
    const lx = state.player.x + Math.cos(a) * 1.35;
    const ly = state.player.y + Math.sin(a) * 1.35;
    const drop = spawnLootAt(state, lx, ly, { slot: slots[i], tier: 4, exact: true });
    if (drop) drops.push(drop);
  }
  pushEffect(state, {
    type: 'level_ring',
    x: state.player.x,
    y: state.player.y,
    color: '#fbbf24',
    radius: 2.2,
    age: 0,
    duration: 0.65,
  });
  pushFloatingText(state, state.player.x, state.player.y - 0.5, 'RELIC CACHE DROPPED', '#fde047');
  return drops;
}

export function pickupNearbyLoot(state, maxRange = 2.8) {
  if (!state.dungeon) return [];
  const picked = [];
  const remaining = [];

  for (const drop of state.dungeon.floorLoot) {
    const d = dist(state.player.x, state.player.y, drop.x, drop.y);
    if (d <= maxRange) {
      state.player.inventory.push(drop.item);
      state.metrics.lootPickedUp++;
      picked.push(drop.item);
      pushFloatingText(state, drop.x, drop.y - 0.3, `+ ${drop.item.name}`, drop.item.color);
    } else {
      remaining.push(drop);
    }
  }
  state.dungeon.floorLoot = remaining;
  return picked;
}

export function equipGearItem(state, itemId) {
  const player = state.player;
  const idx = player.inventory.findIndex((it) => it.id === itemId);
  if (idx === -1) return null;

  const item = player.inventory[idx];
  player.inventory.splice(idx, 1);

  const prev = player.equipped[item.slot];
  if (prev) {
    player.inventory.push(prev);
  }
  player.equipped[item.slot] = item;

  syncPlayerVisualAndStats(player, true);
  pushEffect(state, {
    type: 'equip_flash',
    x: player.x,
    y: player.y,
    color: item.color,
    radius: 1.85,
    age: 0,
    duration: 0.55,
  });
  pushFloatingText(state, player.x, player.y - 0.4, `EQUIPPED ${item.name}`, item.glow);
  return item;
}

// ---------------------------------------------------------------------------
// Armory Interactions & Stage Transitions
// ---------------------------------------------------------------------------

export function interactArmoryRack(state, rackId) {
  const rack = state.armory.racks.find((r) => r.id === rackId);
  if (!rack || rack.collected) return false;
  rack.collected = true;

  if (rack.type === 'exosuit') {
    if (!state.player.equipped.armor) {
      state.player.equipped.armor = createGearItem('armor', 1, state, 1);
    }
    if (!state.player.equipped.helmet) {
      state.player.equipped.helmet = createGearItem('helmet', 1, state, 1);
    }
    pushFloatingText(state, rack.x, rack.y - 0.4, 'MK-I GREEN EXOSUIT EQUIPPED', '#4ade80');
  } else if (rack.type === 'chainsaw') {
    if (!state.player.equipped.chainsaw) {
      state.player.equipped.chainsaw = createGearItem('chainsaw', 1, state, 1);
    }
    pushFloatingText(state, rack.x, rack.y - 0.4, 'RIPPER CHAINSAW EQUIPPED', '#facc15');
  } else if (rack.type === 'ranged') {
    if (!state.player.equipped.ranged) {
      state.player.equipped.ranged = createGearItem('ranged', 1, state, 1);
    }
    pushFloatingText(state, rack.x, rack.y - 0.4, '4 RANGED WEAPONS UNLOCKED', '#38bdf8');
  }

  syncPlayerVisualAndStats(state.player, false);
  state.player.hp = state.player.maxHp;
  state.player.energy = state.player.maxEnergy;

  pushEffect(state, {
    type: 'equip_flash',
    x: state.player.x,
    y: state.player.y,
    color: rack.color,
    radius: 1.9,
    age: 0,
    duration: 0.6,
  });
  return true;
}

export function suitUpInArmory(state) {
  for (const rack of state.armory.racks) {
    if (!rack.collected) {
      interactArmoryRack(state, rack.id);
    }
  }
}

export function isArmoryReady(state) {
  return (
    state.player.visualLoadout.hasArmor &&
    state.player.visualLoadout.hasChainsaw &&
    state.player.visualLoadout.hasRanged
  );
}

function enterDungeonFloor(state, floorNum) {
  const fNum = clamp(Math.floor(floorNum), 1, MAX_DUNGEON_FLOORS);
  // Ensure the marine always has at least Mk-I starter gear inside the dungeon
  if (!isArmoryReady(state)) {
    suitUpInArmory(state);
  }
  state.stage = 'dungeon';
  state.floorNum = fNum;
  state.dungeon = generateDungeonFloor(fNum, state.seed);
  state.projectiles = [];
  state.effects = [];
  state.player.x = state.dungeon.startPos.x;
  state.player.y = state.dungeon.startPos.y;
  state.player.vx = 0;
  state.player.vy = 0;
  state.player.moveTarget = null;
  state.player.targetEnemyId = null;
  state.player.targetLootId = null;
  state.player.alive = true;
  state.player.deathAnim = 0;
  state.player.attackAnim = 0;
  state.player.attackType = 'none';
  state.player.whirlwindActive = false;
  state.player.whirlwindTimer = 0;
  state.player.whirlwindElapsed = 0;
  state.player.whirlwindTickTimer = 0;
  state.player.whirlwindCooldown = 0;
  state.player.whirlwindKills = 0;
  state.player.hp = Math.min(state.player.maxHp, Math.round(state.player.hp + state.player.maxHp * 0.3));
  state.player.energy = Math.min(state.player.maxEnergy, Math.round(state.player.energy + state.player.maxEnergy * 0.4));
  state.victory = false;
  state.banner = {
    text: state.dungeon.theme.name.toUpperCase(),
    subtext: fNum === 5 ? 'Slay Arch-Fiend Malakor of Cocytus' : 'Slay the medieval demonic horde and reach the Descent Stairwell',
    timer: 3.0,
  };
  return state.dungeon;
}

export function descendToNextFloor(state) {
  if (state.stage !== 'dungeon') return false;
  if (state.floorNum >= MAX_DUNGEON_FLOORS) {
    return false;
  }
  state.metrics.floorsCleared = Math.max(state.metrics.floorsCleared, state.floorNum);
  enterDungeonFloor(state, state.floorNum + 1);
  return true;
}

export function revivePlayer(state) {
  if (!state.dungeon) return;
  state.player.alive = true;
  state.player.deathAnim = 0;
  state.player.whirlwindActive = false;
  state.player.whirlwindTimer = 0;
  state.player.whirlwindElapsed = 0;
  state.player.whirlwindCooldown = 0;
  state.player.hp = state.player.maxHp;
  state.player.energy = state.player.maxEnergy;
  state.player.x = state.dungeon.startPos.x;
  state.player.y = state.dungeon.startPos.y;
  state.player.moveTarget = null;
  state.player.targetEnemyId = null;
  pushFloatingText(state, state.player.x, state.player.y - 0.5, 'EXOSUIT REBOOTED', '#4ade80');
}

export function jumpToArpgStage(state, stage, floorNum = 1) {
  state.projectiles = [];
  state.effects = [];
  state.floatingTexts = [];
  state.player.moveTarget = null;
  state.player.targetEnemyId = null;
  state.player.targetLootId = null;
  state.player.vx = 0;
  state.player.vy = 0;

  if (stage === 'cutscene_landing') {
    state.stage = 'cutscene_landing';
    state.cutscene = {
      elapsed: 0,
      duration: CUTSCENE_DURATION,
      craftAltitude: 14,
      rampProgress: 0,
      pilotWalkProgress: 0,
      subtitle: 'S-4 Craft descending into Volcanic Sector 09. Touchdown pad locked.',
      completed: false,
    };
    state.banner = {
      text: 'SECTOR 09 VOLCANIC LANDING PAD',
      subtext: 'S-4 craft approaching touchdown',
      timer: 2.5,
    };
    return state;
  }

  if (stage === 'armory_hallway') {
    state.stage = 'armory_hallway';
    state.armory = createArmoryLayout();
    // Reset to civilian pilot if jumping fresh to armory for replay
    state.player.equipped = { armor: null, helmet: null, chainsaw: null, ranged: null };
    syncPlayerVisualAndStats(state.player, false);
    state.player.hp = state.player.maxHp;
    state.player.energy = state.player.maxEnergy;
    state.player.x = state.armory.startPos.x;
    state.player.y = state.armory.startPos.y;
    state.player.facing = 0;
    state.player.aimAngle = 0;
    state.player.deathAnim = 0;
    state.banner = {
      text: 'SUBTERRANEAN ARMORY HALLWAY',
      subtext: 'Collect Exosuit, Ripper Chainsaw, and Ranged Arsenal',
      timer: 3.0,
    };
    return state;
  }

  if (stage === 'dungeon') {
    enterDungeonFloor(state, floorNum);
    return state;
  }

  return state;
}

// ---------------------------------------------------------------------------
// VFX & Floating Combat Text Helpers
// ---------------------------------------------------------------------------

function pushEffect(state, fx) {
  state.effects.push(fx);
  if (state.effects.length > 90) {
    state.effects.splice(0, state.effects.length - 90);
  }
}

function pushFloatingText(state, x, y, text, color = '#f8fafc') {
  state.floatingTexts.push({
    x,
    y,
    text,
    color,
    age: 0,
    duration: 1.05,
  });
  if (state.floatingTexts.length > 48) {
    state.floatingTexts.splice(0, state.floatingTexts.length - 48);
  }
}

// ---------------------------------------------------------------------------
// Combat: Chainsaw Melee Cleave & 4 Ranged ARPG Skills
// ---------------------------------------------------------------------------

function awardXp(state, amount) {
  const p = state.player;
  p.xp += amount;
  while (p.xp >= p.xpToNext) {
    p.xp -= p.xpToNext;
    p.level++;
    p.xpToNext = Math.round(100 * Math.pow(1.38, p.level - 1));
    syncPlayerVisualAndStats(p, false);
    p.hp = Math.min(p.maxHp, Math.round(p.hp + p.maxHp * 0.4));
    p.energy = Math.min(p.maxEnergy, Math.round(p.energy + p.maxEnergy * 0.5));
    pushEffect(state, {
      type: 'level_ring',
      x: p.x,
      y: p.y,
      color: '#fde047',
      radius: 2.4,
      age: 0,
      duration: 0.85,
    });
    pushFloatingText(state, p.x, p.y - 0.6, `LEVEL ${p.level}!`, '#fde047');
  }
}

function damageEnemy(state, enemy, rawDamage, knockX = 0, knockY = 0, knockPower = 0, source = 'ranged') {
  if (!enemy || !enemy.alive) return false;
  const dmg = Math.max(1, Math.round(rawDamage));
  enemy.hp -= dmg;
  enemy.hitFlash = 0.16;

  if (knockPower > 0) {
    const resist = enemy.isBoss ? 0.18 : 1.0;
    const len = Math.hypot(knockX, knockY) || 1;
    const nx = enemy.x + (knockX / len) * knockPower * 0.25 * resist;
    const ny = enemy.y + (knockY / len) * knockPower * 0.25 * resist;
    if (canStandAt(state.dungeon.tiles, nx, ny, enemy.radius)) {
      enemy.x = nx;
      enemy.y = ny;
    }
    enemy.staggerTimer = Math.max(enemy.staggerTimer, enemy.isBoss ? 0.08 : 0.22);
  }

  pushFloatingText(
    state,
    enemy.x,
    enemy.y - 0.35,
    `-${dmg}`,
    source === 'chainsaw' || source === 'chainsaw_whirlwind' ? '#fde047' : '#7dd3fc'
  );

  if (enemy.hp <= 0) {
    enemy.alive = false;
    enemy.hp = 0;
    enemy.deathAnim = 0.001;
    enemy.killSource = source || 'chainsaw';
    enemy.killAngle =
      Math.hypot(knockX, knockY) > 1e-4
        ? Math.atan2(knockY, knockX)
        : (state.player ? state.player.facing : 0);
    state.metrics.kills++;
    awardXp(state, enemy.xp);

    pushEffect(state, {
      type: 'death_burst',
      x: enemy.x,
      y: enemy.y,
      color: enemy.ichorColor || enemy.trimColor,
      radius: enemy.isBoss ? 2.6 : 1.25,
      age: 0,
      duration: 0.48,
    });
    if (state.dungeon && state.dungeon.decals) {
      state.dungeon.decals.push({
        x: enemy.x,
        y: enemy.y,
        color: enemy.ichorColor || '#991b1b',
        radius: enemy.isBoss ? 1.45 : (0.55 + state.rng() * 0.42),
        seed: state.rng() * 6.28,
      });
      if (state.dungeon.decals.length > 90) state.dungeon.decals.shift();
    }

    // Loot roll: boss drops guaranteed 3 Relic items; normal enemies drop ~52%
    if (enemy.isBoss) {
      state.dungeon.bossDefeated = true;
      state.victory = true;
      state.banner = {
        text: 'ARCH-FIEND MALAKOR OF COCYTUS SLAIN',
        subtext: 'Cocytus Sanctum purged. Claim your Relic spoils.',
        timer: 4.5,
      };
      spawnLootAt(state, enemy.x, enemy.y, { slot: 'armor', tier: 4 });
      spawnLootAt(state, enemy.x, enemy.y, { slot: 'chainsaw', tier: 4 });
      spawnLootAt(state, enemy.x, enemy.y, { slot: 'ranged', tier: 4 });
    } else if (state.rng() < 0.52) {
      spawnLootAt(state, enemy.x, enemy.y);
    }

    if (state.player.targetEnemyId === enemy.id) {
      state.player.targetEnemyId = null;
    }
    return true;
  }
  return false;
}

function smashChest(state, chest, dmg) {
  if (!chest || chest.opened) return false;
  chest.hp -= dmg;
  if (chest.hp <= 0) {
    chest.opened = true;
    state.metrics.chestsOpened++;
    pushEffect(state, {
      type: 'explosion',
      x: chest.x,
      y: chest.y,
      color: chest.isRelicVault ? '#fbbf24' : '#fb923c',
      radius: 1.3,
      age: 0,
      duration: 0.4,
    });
    spawnLootAt(state, chest.x, chest.y, {
      isRelicVault: chest.isRelicVault,
      tier: chest.isRelicVault ? Math.max(3, chest.tierBias) : undefined,
    });
    if (chest.isRelicVault) {
      spawnLootAt(state, chest.x, chest.y, { tier: 4 });
    }
    return true;
  }
  return false;
}

export function performChainsawCleave(state, aimAngle) {
  const player = state.player;
  if (!player.alive || !player.visualLoadout.hasChainsaw) return { swung: false, hits: 0 };
  if (player.chainsawCooldown > 0) return { swung: false, hits: 0 };

  const tier = player.visualLoadout.chainsawTier || 1;
  player.facing = aimAngle;
  player.aimAngle = aimAngle;
  player.chainsawCooldown = Math.max(0.24, 0.38 - (tier - 1) * 0.035);
  player.chainsawSwingTimer = 0.24;
  player.attackAnim = 1.0;
  player.attackType = 'chainsaw';
  player.rangedPoseTimer = 0;

  const cleaveRadius = 2.45 + (tier - 1) * 0.14;
  const halfCone = 1.05; // ~120 deg frontal arc
  const damage = player.stats.chainsawDamage;
  let hits = 0;

  const slashColors = ['#facc15', '#facc15', '#4ade80', '#38bdf8', '#fb923c'];
  pushEffect(state, {
    type: 'chainsaw_arc',
    x: player.x,
    y: player.y,
    angle: aimAngle,
    radius: cleaveRadius,
    color: slashColors[tier] || '#facc15',
    tier,
    age: 0,
    duration: 0.22,
  });

  if (state.dungeon) {
    for (const enemy of state.dungeon.enemies) {
      if (!enemy.alive) continue;
      const dx = enemy.x - player.x;
      const dy = enemy.y - player.y;
      const d = Math.hypot(dx, dy);
      if (d > cleaveRadius + enemy.radius) continue;
      const a = Math.atan2(dy, dx);
      let diff = Math.abs(a - aimAngle);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff <= halfCone || d < 1.05) {
        hits++;
        state.metrics.chainsawHits++;
        damageEnemy(state, enemy, damage, dx, dy, 1.85, 'chainsaw');
        // Chainsaw hits siphon Weapon Energy back into the Energy Orb!
        player.energy = Math.min(player.maxEnergy, player.energy + 11);
        pushEffect(state, {
          type: 'spark_burst',
          x: enemy.x,
          y: enemy.y,
          color: tier >= 4 ? '#fde047' : '#fb923c',
          radius: 0.85,
          age: 0,
          duration: 0.25,
        });
      }
    }

    for (const chest of state.dungeon.chests) {
      if (chest.opened) continue;
      const d = dist(player.x, player.y, chest.x, chest.y);
      if (d <= cleaveRadius + 0.35) {
        smashChest(state, chest, damage);
      }
    }
  }

  if (hits > 0) {
    state.screenShake = Math.max(state.screenShake, 0.16);
  }
  return { swung: true, hits };
}

function performWhirlwindTick(state) {
  const player = state.player;
  if (!player.alive || !player.visualLoadout.hasChainsaw) return { hits: 0, kills: 0 };

  const tier = player.visualLoadout.chainsawTier || 1;
  const radius = WHIRLWIND_CONFIG.radiusBase + (tier - 1) * WHIRLWIND_CONFIG.radiusPerTier;
  const damage = Math.max(8, Math.round((player.stats?.chainsawDamage || 24) * WHIRLWIND_CONFIG.damageMult));
  const slashColors = ['#facc15', '#facc15', '#4ade80', '#38bdf8', '#fb923c'];
  const color = slashColors[tier] || '#facc15';

  pushEffect(state, {
    type: 'whirlwind_ring',
    x: player.x,
    y: player.y,
    angle: player.whirlwindAngle || player.facing || 0,
    radius,
    color,
    tier,
    age: 0,
    duration: 0.24,
  });

  let hits = 0;
  let kills = 0;

  if (state.dungeon) {
    for (const enemy of state.dungeon.enemies) {
      if (!enemy.alive) continue;
      const dx = enemy.x - player.x;
      const dy = enemy.y - player.y;
      const d = Math.hypot(dx, dy);
      if (d > radius + enemy.radius) continue;

      hits++;
      state.metrics.chainsawHits++;
      state.metrics.whirlwindHits = (state.metrics.whirlwindHits || 0) + 1;

      // Centrifugal tangential + outward sling so bisected halves whip violently around the vortex
      const invD = d > 1e-4 ? 1 / d : 1;
      const radX = d > 1e-4 ? dx * invD : Math.cos(player.whirlwindAngle || 0);
      const radY = d > 1e-4 ? dy * invD : Math.sin(player.whirlwindAngle || 0);
      const tangX = -radY;
      const tangY = radX;
      const slingX = radX * 0.58 + tangX * 0.82;
      const slingY = radY * 0.58 + tangY * 0.82;

      const killed = damageEnemy(state, enemy, damage, slingX, slingY, 1.55, 'chainsaw_whirlwind');
      player.energy = Math.min(player.maxEnergy, player.energy + WHIRLWIND_CONFIG.energySiphonPerHit);

      pushEffect(state, {
        type: 'spark_burst',
        x: enemy.x,
        y: enemy.y,
        color: tier >= 4 ? '#fde047' : '#ef4444',
        radius: 0.95,
        age: 0,
        duration: 0.24,
      });

      if (killed) {
        kills++;
        player.whirlwindKills = (player.whirlwindKills || 0) + 1;
        state.metrics.whirlwindKills = (state.metrics.whirlwindKills || 0) + 1;
      }
    }

    for (const chest of state.dungeon.chests) {
      if (chest.opened) continue;
      const d = dist(player.x, player.y, chest.x, chest.y);
      if (d <= radius + 0.45) {
        smashChest(state, chest, damage);
      }
    }
  }

  if (hits > 0) {
    state.screenShake = Math.max(state.screenShake, kills > 0 ? 0.26 : 0.14);
  }
  return { hits, kills };
}

export function startChainsawWhirlwind(state, aimAngle = null) {
  const player = state.player;
  if (!player.alive || !player.visualLoadout.hasChainsaw) {
    return { started: false, active: false, reason: 'locked', hits: 0, kills: 0 };
  }
  if (player.whirlwindActive) {
    player.whirlwindTimer = Math.max(player.whirlwindTimer, 0.22);
    return { started: false, active: true, reason: 'already_active', hits: 0, kills: 0 };
  }
  if ((player.whirlwindCooldown || 0) > 0) {
    return { started: false, active: false, reason: 'cooldown', hits: 0, kills: 0 };
  }
  if (player.energy < WHIRLWIND_CONFIG.energyStartCost) {
    return { started: false, active: false, reason: 'energy', hits: 0, kills: 0 };
  }

  player.energy = Math.max(0, player.energy - WHIRLWIND_CONFIG.energyStartCost);
  player.whirlwindActive = true;
  player.whirlwindTimer = WHIRLWIND_CONFIG.minDuration;
  player.whirlwindElapsed = 0;
  player.whirlwindAngle = Number.isFinite(aimAngle) ? aimAngle : player.facing;
  player.whirlwindTickTimer = WHIRLWIND_CONFIG.tickInterval;
  player.whirlwindKills = 0;
  player.facing = player.whirlwindAngle;
  player.attackAnim = 1.0;
  player.attackType = 'chainsaw_whirlwind';
  player.chainsawSwingTimer = 0.22;
  player.rangedPoseTimer = 0;

  const initialTick = performWhirlwindTick(state);
  return {
    started: true,
    active: true,
    hits: initialTick.hits,
    kills: initialTick.kills,
  };
}

export function stopChainsawWhirlwind(state) {
  const player = state.player;
  if (!player || !player.whirlwindActive) return false;
  player.whirlwindActive = false;
  player.whirlwindTimer = 0;
  player.whirlwindTickTimer = 0;
  player.whirlwindCooldown = WHIRLWIND_CONFIG.cooldown;
  if (Number.isFinite(player.aimAngle)) {
    player.facing = player.aimAngle;
  }
  if (player.attackType === 'chainsaw_whirlwind') {
    player.attackType = 'none';
    player.attackAnim = 0;
  }
  return true;
}

export function castRangedSkill(state, slotIndex, targetX, targetY) {
  const player = state.player;
  const skill = RANGED_SKILLS[slotIndex];
  if (!skill || !player.alive) return { ok: false, reason: 'invalid' };
  if (!player.visualLoadout.hasRanged) return { ok: false, reason: 'locked' };
  if (player.skillCooldowns[slotIndex] > 0) return { ok: false, reason: 'cooldown' };
  if (player.energy < skill.energyCost) return { ok: false, reason: 'energy' };
  if (player.whirlwindActive) stopChainsawWhirlwind(state);

  const tx = Number.isFinite(targetX) ? targetX : player.x + Math.cos(player.facing) * 5;
  const ty = Number.isFinite(targetY) ? targetY : player.y + Math.sin(player.facing) * 5;
  const aimAngle = Math.atan2(ty - player.y, tx - player.x);

  player.facing = aimAngle;
  player.aimAngle = aimAngle;
  player.activeSkill = slotIndex;
  player.energy = Math.max(0, player.energy - skill.energyCost);
  player.skillCooldowns[slotIndex] = skill.cooldown;
  player.rangedPoseTimer = 0.42;
  player.attackAnim = 1.0;
  player.attackType = skill.id;
  state.metrics.rangedCasts++;

  const powerMult = 1 + (player.stats.rangedPower || 0) / 55;
  const tier = player.visualLoadout.rangedTier || 1;
  const muzzleX = player.x + Math.cos(aimAngle) * 0.55;
  const muzzleY = player.y + Math.sin(aimAngle) * 0.55;

  pushEffect(state, {
    type: 'muzzle_flash',
    x: muzzleX,
    y: muzzleY,
    angle: aimAngle,
    color: skill.color,
    radius: 0.75,
    age: 0,
    duration: 0.14,
  });

  if (skill.id === 'scattergun') {
    const pellets = skill.pellets;
    for (let i = 0; i < pellets; i++) {
      const frac = pellets === 1 ? 0 : i / (pellets - 1) - 0.5;
      const a = aimAngle + frac * skill.spreadRad;
      state.projectiles.push({
        id: `proj_${++state.nextId}`,
        owner: 'player',
        skillId: skill.id,
        x: muzzleX,
        y: muzzleY,
        vx: Math.cos(a) * skill.speed,
        vy: Math.sin(a) * skill.speed,
        damage: skill.damageBase * powerMult,
        knockback: skill.knockback,
        radius: 0.22,
        life: skill.range / skill.speed,
        color: skill.color,
        accent: skill.accent,
        pierce: 0,
      });
    }
    state.screenShake = Math.max(state.screenShake, 0.14);
    return { ok: true, skill: skill.id };
  }

  if (skill.id === 'plasma_rifle') {
    const bolts = skill.bolts;
    for (let i = 0; i < bolts; i++) {
      const frac = i - 1;
      const a = aimAngle + frac * (skill.spreadRad * 0.5);
      const offsetDist = i * 0.28;
      state.projectiles.push({
        id: `proj_${++state.nextId}`,
        owner: 'player',
        skillId: skill.id,
        x: muzzleX + Math.cos(aimAngle) * offsetDist,
        y: muzzleY + Math.sin(aimAngle) * offsetDist,
        vx: Math.cos(a) * skill.speed,
        vy: Math.sin(a) * skill.speed,
        damage: skill.damageBase * powerMult,
        knockback: skill.knockback,
        radius: 0.24,
        life: skill.range / skill.speed,
        color: skill.color,
        accent: skill.accent,
        pierce: tier >= 4 ? 1 : 0,
      });
    }
    return { ok: true, skill: skill.id };
  }

  if (skill.id === 'micro_rocket') {
    state.projectiles.push({
      id: `proj_${++state.nextId}`,
      owner: 'player',
      skillId: skill.id,
      x: muzzleX,
      y: muzzleY,
      vx: Math.cos(aimAngle) * skill.speed,
      vy: Math.sin(aimAngle) * skill.speed,
      damage: skill.damageBase * powerMult,
      knockback: skill.knockback,
      splashRadius: skill.splashRadius + (tier - 1) * 0.2,
      radius: 0.3,
      life: skill.range / skill.speed,
      color: skill.color,
      accent: skill.accent,
      explosive: true,
    });
    state.screenShake = Math.max(state.screenShake, 0.18);
    return { ok: true, skill: skill.id };
  }

  if (skill.id === 'arc_cannon') {
    // Instant E-115 chain lightning beam!
    const points = [{ x: muzzleX, y: muzzleY }];
    const hitIds = new Set();
    let curX = muzzleX;
    let curY = muzzleY;
    let primary = null;

    if (state.dungeon) {
      // Find best target near aim ray / click point
      let bestScore = Infinity;
      for (const e of state.dungeon.enemies) {
        if (!e.alive) continue;
        const dPlayer = dist(player.x, player.y, e.x, e.y);
        if (dPlayer > skill.range) continue;
        const dClick = dist(tx, ty, e.x, e.y);
        const angleToE = Math.atan2(e.y - player.y, e.x - player.x);
        let aDiff = Math.abs(angleToE - aimAngle);
        if (aDiff > Math.PI) aDiff = Math.PI * 2 - aDiff;
        const score = dClick * 0.75 + aDiff * 4.5;
        if (score < bestScore && (dClick < 3.6 || aDiff < 0.42)) {
          bestScore = score;
          primary = e;
        }
      }

      if (primary) {
        let currentTarget = primary;
        const maxChains = skill.chainCount + (tier >= 4 ? 1 : 0);
        for (let hop = 0; hop < maxChains && currentTarget; hop++) {
          hitIds.add(currentTarget.id);
          points.push({ x: currentTarget.x, y: currentTarget.y });
          const hopDamage = skill.damageBase * powerMult * Math.pow(0.84, hop);
          damageEnemy(
            state,
            currentTarget,
            hopDamage,
            currentTarget.x - curX,
            currentTarget.y - curY,
            skill.knockback,
            'ranged'
          );
          curX = currentTarget.x;
          curY = currentTarget.y;

          // Chain to nearest unhit enemy
          let nextTarget = null;
          let bestDist = skill.chainRadius;
          for (const e of state.dungeon.enemies) {
            if (!e.alive || hitIds.has(e.id)) continue;
            const d = dist(curX, curY, e.x, e.y);
            if (d < bestDist) {
              bestDist = d;
              nextTarget = e;
            }
          }
          currentTarget = nextTarget;
        }
      } else {
        // Fire crackling beam along aim vector up to wall or range
        let endX = muzzleX;
        let endY = muzzleY;
        for (let step = 0.4; step <= skill.range; step += 0.4) {
          const px = muzzleX + Math.cos(aimAngle) * step;
          const py = muzzleY + Math.sin(aimAngle) * step;
          if (!isWalkableTile(state.dungeon.tiles[Math.floor(py)]?.[Math.floor(px)])) break;
          endX = px;
          endY = py;
        }
        points.push({ x: endX, y: endY });
      }
    } else {
      points.push({
        x: muzzleX + Math.cos(aimAngle) * 5.5,
        y: muzzleY + Math.sin(aimAngle) * 5.5,
      });
    }

    pushEffect(state, {
      type: 'arc_chain',
      points,
      color: skill.color,
      accent: skill.accent,
      age: 0,
      duration: 0.34,
    });
    state.screenShake = Math.max(state.screenShake, 0.22);
    return { ok: true, skill: skill.id, chainHits: hitIds.size };
  }

  return { ok: false, reason: 'unknown' };
}

// ---------------------------------------------------------------------------
// Collision & Movement
// ---------------------------------------------------------------------------

function getCurrentGrid(state) {
  if (state.stage === 'armory_hallway') return state.armory.tiles;
  if (state.stage === 'dungeon' && state.dungeon) return state.dungeon.tiles;
  return null;
}

function canStandAt(tiles, x, y, radius) {
  if (!tiles) return true;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  const h = tiles.length;
  const w = tiles[0].length;
  const offsets = [
    [-radius, -radius],
    [radius, -radius],
    [-radius, radius],
    [radius, radius],
    [0, 0],
  ];
  for (const [ox, oy] of offsets) {
    const gx = Math.floor(x + ox);
    const gy = Math.floor(y + oy);
    if (gx < 0 || gy < 0 || gx >= w || gy >= h) return false;
    if (!isWalkableTile(tiles[gy][gx])) return false;
  }
  return true;
}

function moveWithSlide(tiles, entity, dx, dy) {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
  const nx = entity.x + dx;
  if (canStandAt(tiles, nx, entity.y, entity.radius)) {
    entity.x = nx;
  }
  const ny = entity.y + dy;
  if (canStandAt(tiles, entity.x, ny, entity.radius)) {
    entity.y = ny;
  }
}

function detonateRocket(state, proj) {
  const r = proj.splashRadius || 2.6;
  pushEffect(state, {
    type: 'explosion',
    x: proj.x,
    y: proj.y,
    color: proj.color,
    radius: r,
    age: 0,
    duration: 0.42,
  });
  state.screenShake = Math.max(state.screenShake, 0.24);
  if (!state.dungeon) return;

  for (const enemy of state.dungeon.enemies) {
    if (!enemy.alive) continue;
    const d = dist(proj.x, proj.y, enemy.x, enemy.y);
    if (d <= r + enemy.radius) {
      const falloff = 1 - clamp(d / (r + 1.1), 0, 0.45);
      damageEnemy(
        state,
        enemy,
        proj.damage * falloff,
        enemy.x - proj.x,
        enemy.y - proj.y,
        proj.knockback,
        'ranged'
      );
    }
  }
  for (const chest of state.dungeon.chests) {
    if (!chest.opened && dist(proj.x, proj.y, chest.x, chest.y) <= r) {
      smashChest(state, chest, proj.damage);
    }
  }
}

// ---------------------------------------------------------------------------
// Main Fixed-Step Simulation
// ---------------------------------------------------------------------------

export function stepArpg(state, input = {}, rawDt = 1 / 60) {
  const dt = clamp(Number.isFinite(rawDt) ? rawDt : 1 / 60, 0.001, 0.08);
  state.time += dt;

  if (state.banner && state.banner.timer > 0) {
    state.banner.timer = Math.max(0, state.banner.timer - dt);
  }
  if (state.screenShake > 0) {
    state.screenShake = Math.max(0, state.screenShake - dt * 1.4);
  }

  // Update transient VFX & floating text
  for (let i = state.effects.length - 1; i >= 0; i--) {
    state.effects[i].age += dt;
    if (state.effects[i].age >= state.effects[i].duration) {
      state.effects.splice(i, 1);
    }
  }
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    state.floatingTexts[i].age += dt;
    if (state.floatingTexts[i].age >= state.floatingTexts[i].duration) {
      state.floatingTexts.splice(i, 1);
    }
  }

  // Stage 1: Landing Cutscene
  if (state.stage === 'cutscene_landing') {
    if (input.skipCutscene) {
      jumpToArpgStage(state, 'armory_hallway');
      return state;
    }

    const cs = state.cutscene;
    cs.elapsed = Math.min(cs.duration, cs.elapsed + dt);
    const t = cs.elapsed;

    // 0.0 -> 2.1s craft descends smoothly (ease-out cubic)
    const landFrac = clamp(t / 2.1, 0, 1);
    const easedLand = 1 - Math.pow(1 - landFrac, 3);
    cs.craftAltitude = (1 - easedLand) * 14;

    // 2.1 -> 3.1s boarding ramp drops
    cs.rampProgress = clamp((t - 2.1) / 1.0, 0, 1);

    // 3.1 -> 4.8s pilot walks down ramp into cave mouth
    cs.pilotWalkProgress = clamp((t - 3.1) / 1.7, 0, 1);

    if (t < 1.8) {
      cs.subtitle = 'S-4 Craft descending into Volcanic Sector 09. Touchdown pad locked.';
    } else if (t < 3.2) {
      cs.subtitle = 'Thrusters offline. Boarding ramp deployed. Forward cave lights active.';
    } else {
      cs.subtitle = 'Entering the S-4 subterranean armory tunnel. Gear up before the descent.';
    }

    if (cs.elapsed >= cs.duration) {
      cs.completed = true;
      jumpToArpgStage(state, 'armory_hallway');
    }
    return state;
  }

  // Player timers & energy regeneration
  const player = state.player;
  for (let i = 0; i < player.skillCooldowns.length; i++) {
    if (player.skillCooldowns[i] > 0) {
      player.skillCooldowns[i] = Math.max(0, player.skillCooldowns[i] - dt);
    }
  }
  if (player.chainsawCooldown > 0) {
    player.chainsawCooldown = Math.max(0, player.chainsawCooldown - dt);
  }
  if (player.whirlwindCooldown > 0 && !player.whirlwindActive) {
    player.whirlwindCooldown = Math.max(0, player.whirlwindCooldown - dt);
  }
  if (player.chainsawSwingTimer > 0) {
    player.chainsawSwingTimer = Math.max(0, player.chainsawSwingTimer - dt);
  }
  if (player.rangedPoseTimer > 0) {
    player.rangedPoseTimer = Math.max(0, player.rangedPoseTimer - dt);
  }
  if (player.hitFlash > 0) {
    player.hitFlash = Math.max(0, player.hitFlash - dt);
  }
  if (!player.whirlwindActive && player.attackAnim > 0) {
    player.attackAnim = Math.max(0, player.attackAnim - dt * 3.6);
    if (player.attackAnim === 0) player.attackType = 'none';
  }
  if (!player.alive) {
    if (player.whirlwindActive) stopChainsawWhirlwind(state);
    player.deathAnim = Math.min(1, (player.deathAnim || 0) + dt * 2.2);
  }
  player.chainsawRevPhase += dt * (player.whirlwindActive ? 48 : player.chainsawSwingTimer > 0 ? 34 : 11);

  if (player.alive && Number.isFinite(input.aimX) && Number.isFinite(input.aimY)) {
    const adx = input.aimX - player.x;
    const ady = input.aimY - player.y;
    if (adx * adx + ady * ady > 0.01) {
      player.aimAngle = Math.atan2(ady, adx);
    }
  }

  if (player.alive && !(player.whirlwindActive && input.whirlwind)) {
    player.energy = Math.min(player.maxEnergy, player.energy + player.stats.energyRegen * dt);
  }

  // Process explicit input commands
  if (input.selectSkill !== undefined && input.selectSkill !== null) {
    player.activeSkill = clamp(input.selectSkill, 0, RANGED_SKILLS.length - 1);
  }
  if (input.targetEnemyId !== undefined) {
    player.targetEnemyId = input.targetEnemyId;
  }
  if (input.moveTarget) {
    player.moveTarget = { x: input.moveTarget.x, y: input.moveTarget.y };
  }
  if (input.interactRackId && state.stage === 'armory_hallway') {
    interactArmoryRack(state, input.interactRackId);
  }
  if (input.pickupLoot && state.stage === 'dungeon') {
    pickupNearbyLoot(state, 3.2);
  }
  if (player.alive && input.whirlwind && !player.whirlwindActive) {
    startChainsawWhirlwind(state, player.aimAngle);
  }

  // Movement: WASD overrides point-and-click target
  const grid = getCurrentGrid(state);
  let moveX = Number(input.moveX) || 0;
  let moveY = Number(input.moveY) || 0;
  const hasWasd = Math.hypot(moveX, moveY) > 0.05;

  if (hasWasd) {
    player.moveTarget = null;
    player.targetEnemyId = null;
  } else if (player.alive) {
    // When holding whirlwind without WASD, carve smoothly toward cursor if requested
    if (
      player.whirlwindActive &&
      input.whirlwind &&
      input.whirlwindMoveTowardAim &&
      Number.isFinite(input.aimX) &&
      Number.isFinite(input.aimY)
    ) {
      const adx = input.aimX - player.x;
      const ady = input.aimY - player.y;
      if (Math.hypot(adx, ady) > 0.35) {
        moveX = adx;
        moveY = ady;
      }
    } else if (state.stage === 'dungeon' && state.dungeon && player.targetEnemyId) {
      // Follow targeted enemy if selected
      const targetEnemy = state.dungeon.enemies.find((e) => e.id === player.targetEnemyId && e.alive);
      if (targetEnemy) {
        const d = dist(player.x, player.y, targetEnemy.x, targetEnemy.y);
        if (d > 1.75) {
          moveX = targetEnemy.x - player.x;
          moveY = targetEnemy.y - player.y;
        } else if (!player.whirlwindActive) {
          const aim = Math.atan2(targetEnemy.y - player.y, targetEnemy.x - player.x);
          performChainsawCleave(state, aim);
        }
      } else {
        player.targetEnemyId = null;
      }
    } else if (player.moveTarget) {
      const dx = player.moveTarget.x - player.x;
      const dy = player.moveTarget.y - player.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.16) {
        moveX = dx;
        moveY = dy;
      } else {
        player.moveTarget = null;
      }
    }
  }

  const moveLen = Math.hypot(moveX, moveY);
  if (player.alive && moveLen > 0.001) {
    const nx = moveX / moveLen;
    const ny = moveY / moveLen;
    const speed = player.stats.moveSpeed * (player.whirlwindActive ? WHIRLWIND_CONFIG.moveSpeedMult : 1.0);
    const stepDist = Math.min(speed * dt, player.moveTarget && !hasWasd ? moveLen : speed * dt);
    player.vx = nx * speed;
    player.vy = ny * speed;
    if (!player.whirlwindActive) {
      player.facing = Math.atan2(ny, nx);
      if (!Number.isFinite(input.aimX) && player.attackAnim <= 0) {
        player.aimAngle = player.facing;
      }
    }
    player.stridePhase += dt * (player.whirlwindActive ? 14.0 : 10.5);
    player.walkPhase = player.stridePhase;
    moveWithSlide(grid, player, nx * stepDist, ny * stepDist);
  } else {
    player.vx = 0;
    player.vy = 0;
  }

  // Active Chainsaw Whirlwind 360-degree spin & periodic carnage slices
  if (player.alive && player.whirlwindActive) {
    player.whirlwindElapsed += dt;
    player.whirlwindAngle = (player.whirlwindAngle || 0) + WHIRLWIND_CONFIG.spinSpeedRadPerSec * dt;
    player.facing = player.whirlwindAngle;
    player.attackAnim = 1.0;
    player.attackType = 'chainsaw_whirlwind';
    player.chainsawSwingTimer = 0.18;

    if (
      input.whirlwind &&
      player.whirlwindElapsed < WHIRLWIND_CONFIG.maxChannelDuration &&
      player.energy > 0.5
    ) {
      player.energy = Math.max(0, player.energy - WHIRLWIND_CONFIG.energyPerSecond * dt);
      player.whirlwindTimer = Math.max(player.whirlwindTimer, 0.14);
    } else {
      player.whirlwindTimer = Math.max(0, player.whirlwindTimer - dt);
    }

    player.whirlwindTickTimer -= dt;
    while (player.whirlwindTickTimer <= 0) {
      performWhirlwindTick(state);
      player.whirlwindTickTimer += WHIRLWIND_CONFIG.tickInterval;
    }

    if (player.whirlwindTimer <= 0 || player.energy <= 0) {
      stopChainsawWhirlwind(state);
    }
  }

  // Manual melee cleave
  if (player.alive && input.meleeAttack && !player.whirlwindActive) {
    let aim = player.facing;
    if (Number.isFinite(input.aimX) && Number.isFinite(input.aimY)) {
      aim = Math.atan2(input.aimY - player.y, input.aimX - player.x);
    }
    performChainsawCleave(state, aim);
  }

  // Ranged weapon spell cast
  if (player.alive && input.castSkill !== undefined && input.castSkill !== null) {
    const tx = Number.isFinite(input.aimX) ? input.aimX : player.x + Math.cos(player.facing) * 6;
    const ty = Number.isFinite(input.aimY) ? input.aimY : player.y + Math.sin(player.facing) * 6;
    castRangedSkill(state, input.castSkill, tx, ty);
  }

  // Stage 2: Armory Hallway interactions
  if (state.stage === 'armory_hallway') {
    for (const rack of state.armory.racks) {
      if (!rack.collected && dist(player.x, player.y, rack.x, rack.y) <= 1.65) {
        interactArmoryRack(state, rack.id);
      }
    }
    const gateDist = dist(player.x, player.y, state.armory.gatePos.x, state.armory.gatePos.y);
    if (gateDist <= 1.25 && isArmoryReady(state)) {
      enterDungeonFloor(state, 1);
      return state;
    }
    return state;
  }

  // Stage 3: Dungeon simulation
  if (state.stage === 'dungeon' && state.dungeon) {
    const floor = state.dungeon;

    // Update loot beacons bobbing & auto-pickup if clicked directly
    for (const drop of floor.floorLoot) {
      drop.age += dt;
      drop.bobPhase += dt * 3.8;
    }
    if (player.targetLootId) {
      const targetDrop = floor.floorLoot.find((d) => d.id === player.targetLootId);
      if (targetDrop && dist(player.x, player.y, targetDrop.x, targetDrop.y) <= 1.6) {
        pickupNearbyLoot(state, 2.0);
        player.targetLootId = null;
      } else if (!targetDrop) {
        player.targetLootId = null;
      }
    }

    // Restoration Shrines
    for (const shrine of floor.shrines) {
      if (!shrine.used && dist(player.x, player.y, shrine.x, shrine.y) <= 1.35) {
        shrine.used = true;
        player.hp = player.maxHp;
        player.energy = player.maxEnergy;
        pushEffect(state, {
          type: 'level_ring',
          x: shrine.x,
          y: shrine.y,
          color: '#38bdf8',
          radius: 2.0,
          age: 0,
          duration: 0.7,
        });
        pushFloatingText(state, shrine.x, shrine.y - 0.5, 'HP & ENERGY RESTORED', '#7dd3fc');
      }
    }

    // Update projectiles
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      let remove = p.life <= 0;
      const tile = floor.tiles[Math.floor(p.y)]?.[Math.floor(p.x)];
      if (!isWalkableTile(tile)) {
        if (p.explosive) detonateRocket(state, p);
        remove = true;
      }

      if (!remove && p.owner === 'player') {
        for (const enemy of floor.enemies) {
          if (!enemy.alive) continue;
          if (dist(p.x, p.y, enemy.x, enemy.y) <= p.radius + enemy.radius) {
            if (p.explosive) {
              detonateRocket(state, p);
              remove = true;
              break;
            } else {
              damageEnemy(state, enemy, p.damage, p.vx, p.vy, p.knockback, 'ranged');
              pushEffect(state, {
                type: 'spark_burst',
                x: p.x,
                y: p.y,
                color: p.color,
                radius: 0.65,
                age: 0,
                duration: 0.2,
              });
              if (p.pierce > 0) {
                p.pierce--;
              } else {
                remove = true;
                break;
              }
            }
          }
        }
        if (!remove) {
          for (const chest of floor.chests) {
            if (!chest.opened && dist(p.x, p.y, chest.x, chest.y) <= p.radius + 0.45) {
              if (p.explosive) {
                detonateRocket(state, p);
              } else {
                smashChest(state, chest, p.damage);
              }
              remove = true;
              break;
            }
          }
        }
      } else if (!remove && p.owner === 'enemy' && player.alive) {
        if (dist(p.x, p.y, player.x, player.y) <= p.radius + player.radius) {
          applyDamageToPlayer(state, p.damage);
          remove = true;
        }
      }

      if (remove) {
        state.projectiles.splice(i, 1);
      }
    }

    // Update enemies (including 3D death collapse progression)
    for (const enemy of floor.enemies) {
      if (!enemy.alive) {
        if ((enemy.deathAnim || 0) < 1) {
          enemy.deathAnim = Math.min(1, (enemy.deathAnim || 0) + dt * 2.1);
        }
        continue;
      }
      if (enemy.hitFlash > 0) enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
      if (enemy.attackAnim > 0) {
        enemy.attackAnim = Math.max(0, enemy.attackAnim - dt * 2.8);
        if (enemy.attackAnim === 0) enemy.attackType = 'none';
      }
      if (enemy.staggerTimer > 0) {
        enemy.staggerTimer = Math.max(0, enemy.staggerTimer - dt);
        continue;
      }
      if (enemy.attackTimer > 0) {
        enemy.attackTimer = Math.max(0, enemy.attackTimer - dt);
      }

      if (!player.alive) continue;
      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      const d = Math.hypot(dx, dy);
      const aggroRange = enemy.isBoss ? 12.5 : 8.8;

      if (d > aggroRange) {
        enemy.walkPhase = (enemy.walkPhase || 0) + dt * 1.8;
        continue;
      }
      enemy.facing = Math.atan2(dy, dx);
      enemy.aimAngle = enemy.facing;

      // Boss special radial Cocytus frost-hellfire nova
      if (enemy.isBoss) {
        enemy.specialTimer = (enemy.specialTimer ?? 3.5) - dt;
        if (enemy.specialTimer <= 0) {
          enemy.specialTimer = 4.2;
          enemy.attackAnim = 1.0;
          enemy.attackType = 'nova';
          const spokes = 8;
          for (let s = 0; s < spokes; s++) {
            const a = (s / spokes) * Math.PI * 2 + state.time;
            state.projectiles.push({
              id: `eproj_${++state.nextId}`,
              owner: 'enemy',
              x: enemy.x,
              y: enemy.y,
              vx: Math.cos(a) * 6.8,
              vy: Math.sin(a) * 6.8,
              damage: Math.round(enemy.damage * 0.65),
              radius: 0.25,
              life: 1.65,
              color: '#7dd3fc',
              accent: '#f97316',
            });
          }
          pushEffect(state, {
            type: 'level_ring',
            x: enemy.x,
            y: enemy.y,
            color: '#7dd3fc',
            radius: 2.6,
            age: 0,
            duration: 0.5,
          });
        }
      }

      if (enemy.ranged) {
        const preferred = Math.max(2.6, enemy.range * 0.65);
        let moved = false;
        if (d > enemy.range * 0.92) {
          moveWithSlide(floor.tiles, enemy, (dx / d) * enemy.speed * dt, (dy / d) * enemy.speed * dt);
          moved = true;
        } else if (d > 1e-4 && d < preferred * 0.55 && !enemy.isBoss) {
          moveWithSlide(floor.tiles, enemy, -(dx / d) * enemy.speed * 0.65 * dt, -(dy / d) * enemy.speed * 0.65 * dt);
          moved = true;
        }
        enemy.walkPhase = (enemy.walkPhase || 0) + dt * (moved ? 8.2 : 2.6);
        if (d <= enemy.range && enemy.attackTimer <= 0) {
          enemy.attackTimer = enemy.attackCd;
          enemy.attackAnim = 1.0;
          enemy.attackType = 'ranged';
          const a = Math.atan2(dy, dx);
          state.projectiles.push({
            id: `eproj_${++state.nextId}`,
            owner: 'enemy',
            x: enemy.x + Math.cos(a) * 0.45,
            y: enemy.y + Math.sin(a) * 0.45,
            vx: Math.cos(a) * 7.8,
            vy: Math.sin(a) * 7.8,
            damage: enemy.damage,
            radius: 0.22,
            life: 1.5,
            color: enemy.eyeColor || '#fb7185',
            accent: '#fef08a',
          });
        }
      } else {
        let moved = false;
        if (d > enemy.range * 0.85) {
          moveWithSlide(floor.tiles, enemy, (dx / d) * enemy.speed * dt, (dy / d) * enemy.speed * dt);
          moved = true;
        }
        enemy.walkPhase = (enemy.walkPhase || 0) + dt * (moved ? 9.5 : 2.4);
        if (d <= enemy.range + player.radius && enemy.attackTimer <= 0) {
          enemy.attackTimer = enemy.attackCd;
          enemy.attackAnim = 1.0;
          enemy.attackType = 'melee';
          applyDamageToPlayer(state, enemy.damage);
          pushEffect(state, {
            type: 'spark_burst',
            x: player.x,
            y: player.y,
            color: '#f43f5e',
            radius: 0.7,
            age: 0,
            duration: 0.2,
          });
        }
      }
    }

    // Check Descent Stairwell trigger (Floors 1..4)
    if (
      player.alive &&
      state.floorNum < MAX_DUNGEON_FLOORS &&
      dist(player.x, player.y, floor.stairsPos.x, floor.stairsPos.y) <= 0.95
    ) {
      descendToNextFloor(state);
    }
  }

  return state;
}

function applyDamageToPlayer(state, rawDamage) {
  const player = state.player;
  if (!player.alive) return;
  const mitigation = player.stats.armor / (player.stats.armor + 45);
  const dmg = Math.max(1, Math.round(rawDamage * (1 - mitigation)));
  player.hp = Math.max(0, player.hp - dmg);
  player.hitFlash = 0.2;
  state.screenShake = Math.max(state.screenShake, 0.14);
  pushFloatingText(state, player.x, player.y - 0.55, `-${dmg}`, '#f87171');

  if (player.hp <= 0) {
    player.alive = false;
    player.deathAnim = 0.001;
    player.moveTarget = null;
    player.targetEnemyId = null;
    state.banner = {
      text: 'EXOSUIT INTEGRITY CRITICAL',
      subtext: 'Press R or click Revive to reboot at the floor entrance',
      timer: 5.0,
    };
  }
}
