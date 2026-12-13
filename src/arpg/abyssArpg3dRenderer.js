/**
 * Three.js 3D Isometric ARPG Renderer for Coronado Cowboys Abyss Marine Endgame
 * Supports smooth PBR lighting with Diablo-style Light Radius and a live
 * half-resolution 4x4 Bayer ordered-dithered D2 Retro post-processing mode.
 *
 * Pure pose helpers and Three.js rig factories are safe to import and test
 * in headless Node.js without WebGL or DOM.
 */

import * as THREE from 'three';
import {
  ENEMY_RIG_TYPES,
  RARITY_TIERS,
  TILE_WALL,
  TILE_FLOOR,
  TILE_VENT,
  TILE_PILLAR,
  TILE_STAIRS,
  TILE_ENTRY,
  isWalkableTile,
} from './abyssArpgEngine.js';

// ---------------------------------------------------------------------------
// Render Modes & Constants
// ---------------------------------------------------------------------------

export const ARPG_3D_RENDER_MODES = {
  pbr: {
    id: 'pbr',
    label: 'Smooth PBR',
    description: 'Full-resolution PBR materials, warm dynamic Light Radius, and luminous emissive highlights.',
    resolutionScale: 1.0,
    pixelSnap: false,
    ditherStrength: 0.0,
    colorLevels: 256.0,
    contrast: 1.08,
    saturation: 1.06,
    vignette: 0.34,
    doreGloom: 0.2,
    bloomStrength: 0.36,
  },
  d2_retro: {
    id: 'd2_retro',
    label: 'D2 Retro',
    description: 'Half-resolution pixel-snapped isometric pass with 4x4 ordered Bayer dithering and Gustave Dore gloom.',
    resolutionScale: 0.5,
    pixelSnap: true,
    ditherStrength: 0.85,
    colorLevels: 16.0,
    contrast: 1.32,
    saturation: 0.86,
    vignette: 0.58,
    doreGloom: 0.62,
    bloomStrength: 0.24,
  },
};

const ISO_CAM_DIST = 24;
const ISO_CAM_HEIGHT = ISO_CAM_DIST * Math.sqrt(2 / 3); // True 2:1 isometric projection angle
const TWO_PI = Math.PI * 2;

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function safeNum(v, fallback = 0) {
  return Number.isFinite(v) ? v : fallback;
}

function normalizeAngle(a) {
  let r = a % TWO_PI;
  if (r > Math.PI) r -= TWO_PI;
  if (r < -Math.PI) r += TWO_PI;
  return r;
}

/**
 * Convert engine 2D facing angle (0 = +X, PI/2 = +Y/South) into Three.js Y rotation
 * for rigs built facing local +Z.
 */
export function engineAngleToThreeYaw(angle) {
  return Math.PI * 0.5 - safeNum(angle, 0);
}

// ---------------------------------------------------------------------------
// Marine Tier Visual Styling (Tiers 0 .. 4)
// ---------------------------------------------------------------------------

const ARMOR_TIER_PALETTES = [
  {
    tier: 0,
    label: 'Civilian Pilot Flight Suit',
    primary: '#334155',
    secondary: '#1e293b',
    trim: '#ea580c',
    visor: '#94a3b8',
    emissive: '#000000',
    emissiveIntensity: 0.0,
    metalness: 0.22,
    roughness: 0.72,
    showArmorPlates: false,
    showPauldrons: false,
    showHaloWings: false,
    showRelicAura: false,
    pauldronScale: 0.0,
  },
  {
    tier: 1,
    label: 'Mk-I Praetor Green',
    primary: '#2e6b3e',
    secondary: '#1c242b',
    trim: '#78716c',
    visor: '#f59e0b',
    emissive: '#d97706',
    emissiveIntensity: 0.85,
    metalness: 0.58,
    roughness: 0.44,
    showArmorPlates: true,
    showPauldrons: true,
    showHaloWings: false,
    showRelicAura: false,
    pauldronScale: 1.0,
  },
  {
    tier: 2,
    label: 'Mk-II Vanguard Olive-Bronze',
    primary: '#4b5c2f',
    secondary: '#23201c',
    trim: '#b4692e',
    visor: '#fbbf24',
    emissive: '#f59e0b',
    emissiveIntensity: 1.1,
    metalness: 0.66,
    roughness: 0.38,
    showArmorPlates: true,
    showPauldrons: true,
    showHaloWings: false,
    showRelicAura: false,
    pauldronScale: 1.1,
  },
  {
    tier: 3,
    label: 'Mk-III Cobalt Reactive',
    primary: '#1e4ea8',
    secondary: '#152038',
    trim: '#60a5fa',
    visor: '#38bdf8',
    emissive: '#38bdf8',
    emissiveIntensity: 1.35,
    metalness: 0.74,
    roughness: 0.3,
    showArmorPlates: true,
    showPauldrons: true,
    showHaloWings: false,
    showRelicAura: false,
    pauldronScale: 1.18,
  },
  {
    tier: 4,
    label: 'Mk-IV Solar Relic Halo',
    primary: '#c98a1c',
    secondary: '#231b2e',
    trim: '#fde047',
    visor: '#fef08a',
    emissive: '#fbbf24',
    emissiveIntensity: 1.8,
    metalness: 0.84,
    roughness: 0.24,
    showArmorPlates: true,
    showPauldrons: true,
    showHaloWings: true,
    showRelicAura: true,
    pauldronScale: 1.28,
  },
];

const CHAINSAW_TIER_STYLES = [
  { body: '#475569', blade: '#94a3b8', edgeEmissive: '#000000', edgeIntensity: 0.0 },
  { body: '#eab308', blade: '#cbd5e1', edgeEmissive: '#f97316', edgeIntensity: 0.25 },
  { body: '#22c55e', blade: '#d1fae5', edgeEmissive: '#4ade80', edgeIntensity: 0.55 },
  { body: '#2563eb', blade: '#bae6fd', edgeEmissive: '#38bdf8', edgeIntensity: 1.15 },
  { body: '#d97706', blade: '#fef08a', edgeEmissive: '#fb923c', edgeIntensity: 2.0 },
];

const RANGED_TIER_STYLES = [
  { body: '#334155', coil: '#64748b', coilIntensity: 0.1 },
  { body: '#475569', coil: '#38bdf8', coilIntensity: 0.85 },
  { body: '#365314', coil: '#4ade80', coilIntensity: 1.15 },
  { body: '#1e3a8a', coil: '#38bdf8', coilIntensity: 1.55 },
  { body: '#78350f', coil: '#fde047', coilIntensity: 2.1 },
];

export function getMarineTierStyle(visualLoadout) {
  const vl = visualLoadout || {};
  const rawArmorTier = vl.hasArmor === false ? 0 : safeNum(vl.armorTier, 0);
  const armorTier = clamp(Math.round(rawArmorTier), 0, 4);
  const helmetTier = clamp(Math.round(vl.hasHelmet === false ? 0 : safeNum(vl.helmetTier, armorTier)), 0, 4);
  const chainsawTier = clamp(Math.round(vl.hasChainsaw ? Math.max(1, safeNum(vl.chainsawTier, 1)) : safeNum(vl.chainsawTier, 0)), 0, 4);
  const rangedTier = clamp(Math.round(vl.hasRanged ? Math.max(1, safeNum(vl.rangedTier, 1)) : safeNum(vl.rangedTier, 0)), 0, 4);
  const highestTier = clamp(Math.max(armorTier, helmetTier, chainsawTier, rangedTier, safeNum(vl.highestTier, 0)), 0, 4);

  const base = ARMOR_TIER_PALETTES[armorTier] || ARMOR_TIER_PALETTES[0];
  const saw = CHAINSAW_TIER_STYLES[chainsawTier] || CHAINSAW_TIER_STYLES[0];
  const ranged = RANGED_TIER_STYLES[rangedTier] || RANGED_TIER_STYLES[0];

  const showHaloWings = armorTier >= 4 || highestTier >= 4;
  const showHelmet = Boolean(vl.hasHelmet) || helmetTier > 0;
  const showCrest = showHelmet && helmetTier >= 2;
  const showRelicCrown = showHelmet && helmetTier >= 4;
  const showChainsaw = Boolean(vl.hasChainsaw) || chainsawTier > 0;
  const showRanged = Boolean(vl.hasRanged) || rangedTier > 0;
  const showShoulderPod = showRanged && rangedTier >= 4;

  return {
    armorTier,
    helmetTier,
    chainsawTier,
    rangedTier,
    highestTier,
    label: base.label,
    primary: base.primary,
    secondary: base.secondary,
    trim: base.trim,
    visor: helmetTier > 0 ? ARMOR_TIER_PALETTES[helmetTier].visor : base.visor,
    emissive: base.emissive,
    emissiveIntensity: base.emissiveIntensity,
    metalness: base.metalness,
    roughness: base.roughness,
    pauldronScale: base.pauldronScale,
    showArmorPlates: base.showArmorPlates,
    showPauldrons: base.showPauldrons,
    showHelmet,
    showCrest,
    showRelicCrown,
    showHaloWings,
    showRelicAura: base.showRelicAura || highestTier >= 4,
    showChainsaw,
    showRanged,
    showShoulderPod,
    chainsawBody: saw.body,
    chainsawBlade: saw.blade,
    chainsawEmissive: saw.edgeEmissive,
    chainsawEmissiveIntensity: saw.edgeIntensity,
    rangedBody: ranged.body,
    rangedCoil: ranged.coil,
    rangedCoilIntensity: ranged.coilIntensity,
  };
}

// ---------------------------------------------------------------------------
// Pure-JS Articulated Pose Solvers (Headless Node Testable)
// ---------------------------------------------------------------------------

export function computeMarinePose(player, time = 0) {
  const p = player || {};
  const t = safeNum(time, 0);
  const vx = safeNum(p.vx, 0);
  const vy = safeNum(p.vy, 0);
  const speed = Math.hypot(vx, vy);
  const walkPhase = safeNum(p.walkPhase, safeNum(p.stridePhase, 0));
  const facing = safeNum(p.facing, 0);
  const aimAngle = safeNum(p.aimAngle, facing);
  const attackAnim = clamp(safeNum(p.attackAnim, 0), 0, 1);
  const attackType = typeof p.attackType === 'string' ? p.attackType : 'none';
  const chainsawSwingTimer = Math.max(0, safeNum(p.chainsawSwingTimer, 0));
  const rangedPoseTimer = Math.max(0, safeNum(p.rangedPoseTimer, 0));
  const chainsawRevPhase = safeNum(p.chainsawRevPhase, t * 12);
  const alive = p.alive !== false;
  const deathAnim = clamp(safeNum(p.deathAnim, alive ? 0 : 1), 0, 1);

  const deathEase = 1 - Math.pow(1 - deathAnim, 2);
  const aliveWeight = alive && deathAnim <= 0 ? 1 : Math.max(0, 1 - deathEase);

  // Stride amplitude scales smoothly with horizontal movement speed
  const moveFactor = clamp(speed / 3.8, 0, 1) * aliveWeight;
  const strideSin = Math.sin(walkPhase);
  const strideCos = Math.cos(walkPhase);

  let leftThighPitch = strideSin * 0.62 * moveFactor;
  let rightThighPitch = -strideSin * 0.62 * moveFactor;
  let leftShinPitch = Math.max(0, -strideCos) * 0.68 * moveFactor;
  let rightShinPitch = Math.max(0, strideCos) * 0.68 * moveFactor;

  // Idle breathing + energetic stride bounce
  const idleBreath = Math.sin(t * 2.8) * 0.022 * aliveWeight;
  let bobY = Math.abs(strideSin) * 0.075 * moveFactor + idleBreath;

  // Torso yaw aligns gently toward aim offset relative to body facing
  const aimDelta = clamp(normalizeAngle(aimAngle - facing), -0.85, 0.85);
  let torsoYaw = (aimDelta * 0.45 - strideSin * 0.14 * moveFactor) * aliveWeight;
  let torsoLean = (0.08 * moveFactor + 0.03) * aliveWeight;

  // Default ready stance for arms (chainsaw on right, ranged ordnance on left)
  let rightArmPitch = (-0.42 - strideSin * 0.28 * moveFactor) * aliveWeight;
  let rightArmYaw = -0.16 * aliveWeight;
  let leftArmPitch = (-0.36 + strideSin * 0.24 * moveFactor) * aliveWeight;
  let weaponRecoil = 0;

  // Chainsaw cleave sweep
  const isChainsaw =
    alive &&
    ((attackAnim > 0 && attackType === 'chainsaw') || chainsawSwingTimer > 0);
  const swingStrength = isChainsaw
    ? Math.max(attackAnim, clamp(chainsawSwingTimer / 0.24, 0, 1))
    : 0;

  if (swingStrength > 0) {
    // 0 -> 1 progress through the cleave arc
    const progress = 1 - swingStrength;
    const slashWave = Math.sin(progress * Math.PI);
    const sweepAngle = -1.15 + progress * 2.35; // Wide horizontal cleave across front
    rightArmPitch = -1.25 - slashWave * 0.35;
    rightArmYaw = sweepAngle;
    leftArmPitch = -0.78 - slashWave * 0.25;
    torsoYaw += sweepAngle * 0.42;
    torsoLean += 0.24 * slashWave;
    bobY += 0.04 * slashWave;
  }

  // Ranged fire pose & recoil kick
  const isRanged =
    alive &&
    !isChainsaw &&
    ((attackAnim > 0 && attackType !== 'none') || rangedPoseTimer > 0);
  if (isRanged) {
    const recoilPulse = attackAnim > 0 ? Math.pow(attackAnim, 1.4) : clamp(rangedPoseTimer / 0.42, 0, 1) * 0.35;
    const kickScale =
      attackType === 'micro_rocket' || attackType === 'scattergun'
        ? 0.46
        : attackType === 'arc_cannon'
          ? 0.38
          : 0.26;
    weaponRecoil = recoilPulse * kickScale;
    leftArmPitch = -1.42 + weaponRecoil;
    rightArmPitch = -0.62 + weaponRecoil * 0.35;
    torsoLean -= weaponRecoil * 0.42;
    torsoYaw += aimDelta * 0.35;
  }

  // Spinning chainsaw blade teeth phase
  const chainsawSpin =
    (chainsawRevPhase + t * (swingStrength > 0 ? 32 : 10)) * aliveWeight;

  // Death collapse interpolation
  const collapsePitch = deathEase * 1.48;
  const scaleFall = 1 - deathEase * 0.72;
  if (deathEase > 0) {
    bobY = -deathEase * 0.38;
    leftThighPitch += deathEase * 0.28;
    rightThighPitch -= deathEase * 0.22;
    rightArmPitch = rightArmPitch * (1 - deathEase) - deathEase * 0.95;
    leftArmPitch = leftArmPitch * (1 - deathEase) - deathEase * 0.75;
  }

  return {
    leftThighPitch,
    rightThighPitch,
    leftShinPitch,
    rightShinPitch,
    torsoYaw,
    torsoLean,
    rightArmPitch,
    rightArmYaw,
    leftArmPitch,
    chainsawSpin,
    bobY,
    scaleFall,
    collapsePitch,
    weaponRecoil,
    moveFactor,
    isChainsaw,
    isRanged,
  };
}

export function computeDemonPose(enemy, time = 0) {
  const e = enemy || {};
  const rigType = ENEMY_RIG_TYPES.includes(e.rigType) ? e.rigType : 'malebranche';
  const t = safeNum(time, 0);
  const walkPhase = safeNum(e.walkPhase, 0);
  const attackAnim = clamp(safeNum(e.attackAnim, 0), 0, 1);
  const attackType = typeof e.attackType === 'string' ? e.attackType : 'none';
  const alive = e.alive !== false;
  const deathAnim = clamp(safeNum(e.deathAnim, alive ? 0 : 1), 0, 1);
  const hitFlash = clamp(safeNum(e.hitFlash, 0), 0, 1);
  const heads = Math.max(1, Math.round(safeNum(e.heads, 1)));

  const deathEase = 1 - Math.pow(1 - deathAnim, 2);
  const aliveWeight = alive && deathAnim <= 0 ? 1 : Math.max(0, 1 - deathEase);
  const atkWave = attackAnim > 0 ? Math.sin((1 - attackAnim) * Math.PI) : 0;

  let legStride = Math.sin(walkPhase) * 0.55 * aliveWeight;
  let wingFlap = 0;
  let secondaryWingFlap = 0;
  let tertiaryWingFlap = 0;
  let tailWhip = Math.sin(walkPhase * 0.8 + t * 2.5) * 0.22 * aliveWeight;
  let weaponSwing = (Math.sin(walkPhase * 0.5) * 0.14 + atkWave * 1.45) * aliveWeight;
  let ringSpinX = 0;
  let ringSpinY = 0;
  let ringSpinZ = 0;
  let headSnap0 = (Math.sin(t * 2.4 + walkPhase * 0.3) * 0.08 + atkWave * 0.42) * aliveWeight;
  let headSnap1 = 0;
  let headSnap2 = 0;
  let hoverY = 0;
  let torsoLean = (0.1 + atkWave * 0.25) * aliveWeight;
  let censerOrbit = 0;

  switch (rigType) {
    case 'malebranche': {
      wingFlap = (Math.sin(t * 7.2 + walkPhase * 0.6) * 0.52 + atkWave * 0.38) * aliveWeight;
      secondaryWingFlap = Math.sin(t * 7.2 + walkPhase * 0.6 - 0.55) * 0.36 * aliveWeight;
      weaponSwing = (-0.25 + atkWave * 1.65) * aliveWeight;
      tailWhip = Math.sin(t * 4.5 + walkPhase) * 0.34 * aliveWeight;
      torsoLean = (0.28 + atkWave * 0.22) * aliveWeight;
      break;
    }
    case 'cerberus_hound': {
      legStride = Math.sin(walkPhase * 1.25) * 0.78 * aliveWeight;
      tailWhip = Math.sin(t * 6.5 + walkPhase * 1.1) * 0.48 * aliveWeight;
      headSnap0 = (Math.sin(t * 5.2) * 0.22 + atkWave * 0.68) * aliveWeight;
      if (heads >= 3) {
        headSnap1 = (Math.sin(t * 5.2 + 2.09) * 0.26 + atkWave * 0.62) * aliveWeight;
        headSnap2 = (Math.sin(t * 5.2 + 4.18) * 0.26 + atkWave * 0.58) * aliveWeight;
      } else {
        headSnap1 = headSnap0 * 0.45;
        headSnap2 = headSnap0 * 0.35;
      }
      weaponSwing = atkWave * 0.85 * aliveWeight;
      torsoLean = (0.14 + Math.cos(walkPhase * 1.25) * 0.08) * aliveWeight;
      break;
    }
    case 'geryon_warder': {
      legStride = Math.sin(walkPhase) * 0.48 * aliveWeight;
      tailWhip = (Math.sin(t * 3.8 + walkPhase * 0.5) * 0.35 + atkWave * 1.35) * aliveWeight;
      weaponSwing = (-0.2 + atkWave * 1.72) * aliveWeight;
      torsoLean = (0.08 + atkWave * 0.28) * aliveWeight;
      break;
    }
    case 'censer_wraith': {
      legStride = 0;
      hoverY = (0.34 + Math.sin(t * 3.2 + walkPhase * 0.4) * 0.14) * aliveWeight;
      weaponSwing = (Math.sin(t * 4.4) * 0.55 + atkWave * 1.55) * aliveWeight;
      censerOrbit = (t * 2.4 + atkWave * 2.0) * aliveWeight;
      torsoLean = (0.15 + Math.sin(t * 2.1) * 0.08) * aliveWeight;
      break;
    }
    case 'minotaur': {
      legStride = Math.sin(walkPhase) * 0.52 * aliveWeight;
      weaponSwing = (-0.35 + atkWave * 1.95) * aliveWeight;
      headSnap0 = (0.18 + atkWave * 0.48) * aliveWeight;
      torsoLean = (0.2 + atkWave * 0.32) * aliveWeight;
      break;
    }
    case 'harpy': {
      legStride = Math.sin(t * 6.0) * 0.22 * aliveWeight;
      wingFlap = (Math.sin(t * 9.5 + walkPhase * 0.5) * 0.72 + atkWave * 0.35) * aliveWeight;
      secondaryWingFlap = Math.sin(t * 9.5 + walkPhase * 0.5 - 0.65) * 0.48 * aliveWeight;
      hoverY = (0.48 + Math.sin(t * 4.8) * 0.16) * aliveWeight;
      weaponSwing = atkWave * 1.35 * aliveWeight;
      torsoLean = (0.32 + atkWave * 0.24) * aliveWeight;
      break;
    }
    case 'ophanim_wheel': {
      const spinBoost = 1 + atkWave * 2.2;
      legStride = 0;
      hoverY = (0.52 + Math.sin(t * 2.8) * 0.14) * aliveWeight;
      ringSpinX = (t * 1.45 + 0.4) * spinBoost * aliveWeight;
      ringSpinY = (-t * 1.85 - 0.7) * spinBoost * aliveWeight;
      ringSpinZ = (t * 1.15 + 0.25) * spinBoost * aliveWeight;
      wingFlap = Math.sin(t * 5.2) * 0.24 * aliveWeight;
      weaponSwing = atkWave * 1.2 * aliveWeight;
      break;
    }
    case 'ossuary_knight': {
      legStride = Math.sin(walkPhase) * 0.45 * aliveWeight;
      weaponSwing = (Math.sin(t * 3.1) * 0.26 + atkWave * 1.85) * aliveWeight;
      torsoLean = (0.06 + atkWave * 0.24) * aliveWeight;
      break;
    }
    case 'scourge_fiend': {
      legStride = Math.sin(walkPhase * 1.15) * 0.68 * aliveWeight;
      weaponSwing = (Math.sin(t * 5.6) * 0.32 + atkWave * 1.9) * aliveWeight;
      tailWhip = (Math.sin(t * 6.8 + walkPhase) * 0.46 + atkWave * 0.95) * aliveWeight;
      torsoLean = (0.24 + atkWave * 0.3) * aliveWeight;
      break;
    }
    case 'bile_choir': {
      legStride = Math.sin(walkPhase) * 0.36 * aliveWeight;
      weaponSwing = (Math.sin(t * 3.6) * 0.38 + atkWave * 1.25) * aliveWeight;
      headSnap0 = (Math.sin(t * 4.2) * 0.18 + atkWave * 0.38) * aliveWeight;
      torsoLean = (Math.sin(walkPhase) * 0.12 + atkWave * 0.16) * aliveWeight;
      break;
    }
    case 'barbariccia': {
      legStride = Math.sin(walkPhase) * 0.58 * aliveWeight;
      wingFlap = (Math.sin(t * 5.4 + walkPhase * 0.4) * 0.42 + atkWave * 0.45) * aliveWeight;
      secondaryWingFlap = Math.sin(t * 5.4 - 0.5) * 0.28 * aliveWeight;
      weaponSwing = (-0.28 + atkWave * 1.82) * aliveWeight;
      tailWhip = Math.sin(t * 4.1) * 0.32 * aliveWeight;
      torsoLean = (0.14 + atkWave * 0.26) * aliveWeight;
      break;
    }
    case 'cocytus_archfiend': {
      const novaBoost = attackType === 'nova' ? 1.55 : 1.0;
      legStride = Math.sin(walkPhase) * 0.42 * aliveWeight;
      hoverY = (0.22 + Math.sin(t * 2.4) * 0.12) * aliveWeight;
      wingFlap = (Math.sin(t * 4.6) * 0.58 + atkWave * 0.46 * novaBoost) * aliveWeight;
      secondaryWingFlap = (Math.sin(t * 4.6 - 0.7) * 0.52 + atkWave * 0.36 * novaBoost) * aliveWeight;
      tertiaryWingFlap = (Math.sin(t * 4.6 - 1.4) * 0.46 + atkWave * 0.3 * novaBoost) * aliveWeight;
      headSnap0 = (Math.sin(t * 3.8) * 0.2 + atkWave * 0.55) * aliveWeight;
      headSnap1 = (Math.sin(t * 3.8 + 2.09) * 0.24 + atkWave * 0.52) * aliveWeight;
      headSnap2 = (Math.sin(t * 3.8 + 4.18) * 0.24 + atkWave * 0.52) * aliveWeight;
      weaponSwing = (-0.22 + atkWave * 1.75) * aliveWeight;
      censerOrbit = (t * 1.6 + atkWave * 1.8) * aliveWeight;
      ringSpinY = censerOrbit;
      tailWhip = Math.sin(t * 3.2) * 0.36 * aliveWeight;
      torsoLean = (0.1 + atkWave * 0.22) * aliveWeight;
      break;
    }
    default:
      break;
  }

  const collapsePitch = deathEase * (Math.PI * 0.48);
  const scaleY = 1 - deathEase * 0.72;
  const hitRecoil = hitFlash * 0.22 * aliveWeight;

  return {
    rigType,
    legStride,
    wingFlap,
    secondaryWingFlap,
    tertiaryWingFlap,
    tailWhip,
    weaponSwing,
    ringSpinX,
    ringSpinY,
    ringSpinZ,
    headSnap0,
    headSnap1,
    headSnap2,
    hoverY,
    collapsePitch,
    scaleY,
    torsoLean,
    censerOrbit,
    hitRecoil,
  };
}

// ---------------------------------------------------------------------------
// Geometry & Material Helpers for Articulated 3D Rigs
// ---------------------------------------------------------------------------

function makeStdMat(color, opts = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: opts.roughness ?? 0.55,
    metalness: opts.metalness ?? 0.35,
    emissive: new THREE.Color(opts.emissive ?? '#000000'),
    emissiveIntensity: opts.emissiveIntensity ?? 0.0,
    side: opts.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1.0,
    flatShading: opts.flatShading ?? false,
  });
  mat.userData.baseEmissive = mat.emissive.clone();
  mat.userData.baseEmissiveIntensity = mat.emissiveIntensity;
  return mat;
}

function addMesh(parent, geometry, material, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], name = '') {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}

function createBatWing(side, span, membraneMat, boneMat, namePrefix = 'wing') {
  const pivot = new THREE.Group();
  pivot.name = `${namePrefix}_${side > 0 ? 'R' : 'L'}`;
  const s = side;

  // Inner spar
  addMesh(pivot, new THREE.CylinderGeometry(0.025, 0.036, span * 0.55, 6), boneMat, [s * span * 0.25, span * 0.16, -0.02], [0, 0, -s * 1.05]);
  // Inner membrane
  addMesh(pivot, new THREE.BoxGeometry(span * 0.52, span * 0.34, 0.024), membraneMat, [s * span * 0.26, span * 0.04, -0.03], [0.06, 0, -s * 0.15]);

  // Outer wingtip pivot
  const outer = new THREE.Group();
  outer.position.set(s * span * 0.48, span * 0.22, -0.02);
  pivot.add(outer);

  addMesh(outer, new THREE.CylinderGeometry(0.016, 0.026, span * 0.52, 6), boneMat, [s * span * 0.24, -0.04, 0], [0, 0, -s * 1.48]);
  addMesh(outer, new THREE.BoxGeometry(span * 0.48, span * 0.28, 0.02), membraneMat, [s * span * 0.22, -0.15, -0.02], [0.05, 0, s * 0.18]);
  // Wing claw barb
  addMesh(outer, new THREE.ConeGeometry(0.03, 0.14, 5), boneMat, [0, 0.08, 0.02], [0.25, 0, -s * 0.4]);

  return { pivot, outer, side };
}

function createCurvedHorn(side, length, radius, mat) {
  const group = new THREE.Group();
  addMesh(group, new THREE.CylinderGeometry(radius * 0.72, radius, length * 0.55, 6), mat, [side * length * 0.18, length * 0.2, 0], [0.18, 0, -side * 0.65]);
  addMesh(group, new THREE.ConeGeometry(radius * 0.72, length * 0.65, 6), mat, [side * length * 0.34, length * 0.54, 0.05], [0.35, 0, -side * 0.22]);
  return group;
}

function createPitchfork(length, metalMat, glowMat) {
  const group = new THREE.Group();
  addMesh(group, new THREE.CylinderGeometry(0.024, 0.028, length, 6), metalMat, [0, length * 0.35, 0]);
  // Crossbar
  addMesh(group, new THREE.BoxGeometry(0.28, 0.036, 0.036), metalMat, [0, length * 0.84, 0]);
  // 3 barbed prongs
  for (const ox of [-0.11, 0, 0.11]) {
    const h = ox === 0 ? 0.3 : 0.24;
    addMesh(group, new THREE.ConeGeometry(0.024, h, 5), glowMat || metalMat, [ox, length * 0.86 + h * 0.5, 0]);
  }
  return group;
}

function createGroundShadow(radius) {
  const mat = new THREE.MeshBasicMaterial({
    color: 0x05060a,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 18), mat);
  mesh.rotation.x = -Math.PI * 0.5;
  mesh.position.y = 0.015;
  mesh.receiveShadow = false;
  mesh.castShadow = false;
  mesh.name = 'contact_shadow';
  return mesh;
}

// ---------------------------------------------------------------------------
// Articulated Space Marine 3D Rig
// ---------------------------------------------------------------------------

export function createSpaceMarineRig(initialLoadout = null) {
  const root = new THREE.Group();
  root.name = 'space_marine_rig';

  root.add(createGroundShadow(0.46));

  const materials = {
    primary: makeStdMat('#334155', { roughness: 0.5, metalness: 0.5 }),
    secondary: makeStdMat('#1e293b', { roughness: 0.65, metalness: 0.35 }),
    trim: makeStdMat('#ea580c', { roughness: 0.38, metalness: 0.72 }),
    visor: makeStdMat('#f59e0b', { roughness: 0.2, metalness: 0.4, emissive: '#d97706', emissiveIntensity: 1.0 }),
    skin: makeStdMat('#d6a887', { roughness: 0.78, metalness: 0.05 }),
    sawBody: makeStdMat('#eab308', { roughness: 0.42, metalness: 0.5 }),
    sawBlade: makeStdMat('#cbd5e1', { roughness: 0.3, metalness: 0.85, emissive: '#f97316', emissiveIntensity: 0.25 }),
    rangedBody: makeStdMat('#475569', { roughness: 0.45, metalness: 0.7 }),
    rangedCoil: makeStdMat('#38bdf8', { roughness: 0.2, metalness: 0.3, emissive: '#38bdf8', emissiveIntensity: 1.0 }),
    haloGold: makeStdMat('#f59e0b', { roughness: 0.24, metalness: 0.85, emissive: '#fbbf24', emissiveIntensity: 0.9 }),
  };

  // Relic floor aura ring (Tier 4)
  const relicAuraMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const relicAura = new THREE.Mesh(new THREE.RingGeometry(0.44, 0.58, 24), relicAuraMat);
  relicAura.rotation.x = -Math.PI * 0.5;
  relicAura.position.y = 0.025;
  relicAura.visible = false;
  relicAura.name = 'relic_aura';
  root.add(relicAura);

  // Collapse pivot at ground level so death tilts whole body onto the floor
  const collapsePivot = new THREE.Group();
  collapsePivot.name = 'collapse_pivot';
  root.add(collapsePivot);

  // Pelvis root
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.64, 0);
  pelvis.name = 'pelvis';
  collapsePivot.add(pelvis);

  addMesh(pelvis, new THREE.BoxGeometry(0.36, 0.16, 0.24), materials.secondary, [0, 0, 0], [0, 0, 0], [1, 1, 1], 'waist');
  addMesh(pelvis, new THREE.BoxGeometry(0.4, 0.06, 0.27), materials.trim, [0, 0.05, 0], [0, 0, 0], [1, 1, 1], 'belt');

  // Articulated legs (left / right hip -> thigh -> shin -> boot)
  function buildLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.125, -0.06, 0);
    hip.name = side < 0 ? 'left_hip' : 'right_hip';
    pelvis.add(hip);

    addMesh(hip, new THREE.BoxGeometry(0.14, 0.28, 0.16), materials.primary, [0, -0.14, 0]);
    addMesh(hip, new THREE.BoxGeometry(0.155, 0.09, 0.175), materials.trim, [0, -0.26, 0.02]);

    const shin = new THREE.Group();
    shin.position.set(0, -0.28, 0);
    shin.name = side < 0 ? 'left_shin' : 'right_shin';
    hip.add(shin);

    addMesh(shin, new THREE.BoxGeometry(0.145, 0.26, 0.17), materials.primary, [0, -0.13, 0]);
    addMesh(shin, new THREE.BoxGeometry(0.16, 0.11, 0.25), materials.secondary, [0, -0.25, 0.04]);
    addMesh(shin, new THREE.BoxGeometry(0.165, 0.04, 0.26), materials.trim, [0, -0.29, 0.04]);

    return { hip, shin };
  }

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Torso group
  const torso = new THREE.Group();
  torso.position.set(0, 0.08, 0);
  torso.name = 'torso';
  pelvis.add(torso);

  // Base undersuit torso (visible even at Tier 0)
  addMesh(torso, new THREE.BoxGeometry(0.42, 0.46, 0.27), materials.primary, [0, 0.23, 0], [0, 0, 0], [1, 1, 1], 'core_chest');
  addMesh(torso, new THREE.BoxGeometry(0.24, 0.32, 0.08), materials.secondary, [0, 0.24, -0.16], [0, 0, 0], [1, 1, 1], 'flight_harness');

  // Heavy Exosuit Armor Plates (Tiers 1..4)
  const armorPlates = new THREE.Group();
  armorPlates.name = 'armor_plates';
  torso.add(armorPlates);

  // Sculpted angled breastplate + gorget collar
  addMesh(armorPlates, new THREE.BoxGeometry(0.48, 0.34, 0.33), materials.primary, [0, 0.27, 0.02]);
  addMesh(armorPlates, new THREE.BoxGeometry(0.32, 0.2, 0.06), materials.trim, [0, 0.3, 0.18]);
  addMesh(armorPlates, new THREE.BoxGeometry(0.38, 0.08, 0.3), materials.secondary, [0, 0.45, -0.01]);
  // Reactor backpack with twin exhaust pods
  addMesh(armorPlates, new THREE.BoxGeometry(0.34, 0.36, 0.18), materials.secondary, [0, 0.28, -0.2]);
  addMesh(armorPlates, new THREE.CylinderGeometry(0.055, 0.065, 0.16, 8), materials.trim, [-0.12, 0.44, -0.22], [0.25, 0, 0.2]);
  addMesh(armorPlates, new THREE.CylinderGeometry(0.055, 0.065, 0.16, 8), materials.trim, [0.12, 0.44, -0.22], [0.25, 0, -0.2]);
  // Glowing reactor core vent
  addMesh(armorPlates, new THREE.OctahedronGeometry(0.065, 0), materials.visor, [0, 0.28, -0.3]);

  // Oversized Space Marine Shoulder Pauldrons
  const pauldronLeft = new THREE.Group();
  pauldronLeft.position.set(-0.33, 0.39, 0);
  pauldronLeft.name = 'pauldron_left';
  armorPlates.add(pauldronLeft);
  addMesh(pauldronLeft, new THREE.BoxGeometry(0.24, 0.22, 0.29), materials.primary, [0, 0, 0], [0, 0, 0.22]);
  addMesh(pauldronLeft, new THREE.BoxGeometry(0.26, 0.06, 0.31), materials.trim, [-0.02, -0.08, 0], [0, 0, 0.22]);

  const pauldronRight = new THREE.Group();
  pauldronRight.position.set(0.33, 0.39, 0);
  pauldronRight.name = 'pauldron_right';
  armorPlates.add(pauldronRight);
  addMesh(pauldronRight, new THREE.BoxGeometry(0.24, 0.22, 0.29), materials.primary, [0, 0, 0], [0, 0, -0.22]);
  addMesh(pauldronRight, new THREE.BoxGeometry(0.26, 0.06, 0.31), materials.trim, [0.02, -0.08, 0], [0, 0, -0.22]);

  // Tier 4 Solar Relic Golden Wing-Pauldrons + Iron Halo
  const haloWings = new THREE.Group();
  haloWings.name = 'halo_wings';
  haloWings.position.set(0, 0.46, -0.16);
  haloWings.visible = false;
  torso.add(haloWings);

  addMesh(haloWings, new THREE.TorusGeometry(0.24, 0.024, 8, 20), materials.haloGold, [0, 0.24, -0.04]);
  for (const side of [-1, 1]) {
    for (let f = 0; f < 3; f++) {
      const len = 0.44 - f * 0.08;
      const angle = side * (0.48 + f * 0.28);
      addMesh(
        haloWings,
        new THREE.BoxGeometry(len, 0.055, 0.025),
        materials.haloGold,
        [side * (0.28 + f * 0.06), 0.22 - f * 0.09, -0.05],
        [0, -side * 0.25, angle]
      );
    }
  }

  // Head group (civilian pilot head vs armored Space Marine helmet)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.53, 0.02);
  headGroup.name = 'head_group';
  torso.add(headGroup);

  const pilotHead = new THREE.Group();
  pilotHead.name = 'pilot_head';
  headGroup.add(pilotHead);
  addMesh(pilotHead, new THREE.SphereGeometry(0.125, 10, 8), materials.skin, [0, 0.06, 0]);
  addMesh(pilotHead, new THREE.CylinderGeometry(0.132, 0.132, 0.08, 10), materials.secondary, [0, 0.12, -0.01]);
  addMesh(pilotHead, new THREE.BoxGeometry(0.18, 0.05, 0.07), materials.trim, [0, 0.08, 0.1]);

  const helmetGroup = new THREE.Group();
  helmetGroup.name = 'helmet_group';
  helmetGroup.visible = false;
  headGroup.add(helmetGroup);
  addMesh(helmetGroup, new THREE.BoxGeometry(0.25, 0.25, 0.27), materials.primary, [0, 0.08, 0]);
  addMesh(helmetGroup, new THREE.BoxGeometry(0.22, 0.085, 0.07), materials.visor, [0, 0.09, 0.125], [0, 0, 0], [1, 1, 1], 'visor');
  addMesh(helmetGroup, new THREE.BoxGeometry(0.16, 0.08, 0.12), materials.secondary, [0, -0.01, 0.11]);

  const helmetCrest = new THREE.Group();
  helmetCrest.name = 'helmet_crest';
  helmetCrest.visible = false;
  helmetGroup.add(helmetCrest);
  addMesh(helmetCrest, new THREE.BoxGeometry(0.055, 0.1, 0.28), materials.trim, [0, 0.22, -0.01]);

  const relicCrown = new THREE.Group();
  relicCrown.name = 'relic_crown';
  relicCrown.visible = false;
  helmetGroup.add(relicCrown);
  for (const ox of [-0.1, 0, 0.1]) {
    addMesh(relicCrown, new THREE.ConeGeometry(0.025, 0.12, 4), materials.haloGold, [ox, 0.26, 0.08], [0.2, 0, -ox * 2.0]);
  }

  // Right Arm + Ripper Chainsaw
  const rightArm = new THREE.Group();
  rightArm.position.set(0.32, 0.36, 0);
  rightArm.name = 'right_arm';
  torso.add(rightArm);

  addMesh(rightArm, new THREE.BoxGeometry(0.13, 0.24, 0.14), materials.secondary, [0, -0.1, 0]);
  addMesh(rightArm, new THREE.BoxGeometry(0.15, 0.22, 0.16), materials.primary, [0, -0.28, 0.03]);

  const chainsawGroup = new THREE.Group();
  chainsawGroup.name = 'ripper_chainsaw';
  chainsawGroup.position.set(0.02, -0.36, 0.12);
  chainsawGroup.visible = false;
  rightArm.add(chainsawGroup);

  // Motorized shroud + handle + exhaust
  addMesh(chainsawGroup, new THREE.BoxGeometry(0.15, 0.18, 0.28), materials.sawBody, [0, 0, 0.08]);
  addMesh(chainsawGroup, new THREE.BoxGeometry(0.17, 0.04, 0.18), materials.secondary, [0, 0.11, 0.04]);
  // Guide bar
  addMesh(chainsawGroup, new THREE.BoxGeometry(0.045, 0.13, 0.62), materials.secondary, [0, -0.01, 0.46]);
  // Animated spinning teeth rail
  const teethBar = new THREE.Group();
  teethBar.name = 'chainsaw_teeth';
  teethBar.position.set(0, -0.01, 0.46);
  chainsawGroup.add(teethBar);

  addMesh(teethBar, new THREE.BoxGeometry(0.056, 0.155, 0.6), materials.sawBlade, [0, 0, 0]);
  for (let i = 0; i < 7; i++) {
    const zOff = -0.24 + i * 0.08;
    addMesh(teethBar, new THREE.ConeGeometry(0.025, 0.06, 4), materials.sawBlade, [0, 0.095, zOff], [0.4, 0, 0]);
    addMesh(teethBar, new THREE.ConeGeometry(0.025, 0.06, 4), materials.sawBlade, [0, -0.095, zOff], [Math.PI - 0.4, 0, 0]);
  }

  // Left Arm + Multi-Mode Ranged Weapon
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.32, 0.36, 0);
  leftArm.name = 'left_arm';
  torso.add(leftArm);

  addMesh(leftArm, new THREE.BoxGeometry(0.13, 0.24, 0.14), materials.secondary, [0, -0.1, 0]);
  addMesh(leftArm, new THREE.BoxGeometry(0.15, 0.22, 0.16), materials.primary, [0, -0.28, 0.03]);

  const rangedGroup = new THREE.Group();
  rangedGroup.name = 'ranged_weapon';
  rangedGroup.position.set(-0.02, -0.35, 0.14);
  rangedGroup.visible = false;
  leftArm.add(rangedGroup);

  addMesh(rangedGroup, new THREE.BoxGeometry(0.12, 0.15, 0.38), materials.rangedBody, [0, 0, 0.14]);
  addMesh(rangedGroup, new THREE.CylinderGeometry(0.032, 0.036, 0.34, 8), materials.secondary, [-0.025, 0.025, 0.44], [Math.PI * 0.5, 0, 0]);
  addMesh(rangedGroup, new THREE.CylinderGeometry(0.032, 0.036, 0.34, 8), materials.secondary, [0.025, -0.025, 0.44], [Math.PI * 0.5, 0, 0]);
  addMesh(rangedGroup, new THREE.BoxGeometry(0.135, 0.06, 0.22), materials.rangedCoil, [0, 0.05, 0.26]);

  // Tier 4 Shoulder Micro-Cannon Pod
  const shoulderPod = new THREE.Group();
  shoulderPod.name = 'shoulder_pod';
  shoulderPod.position.set(-0.24, 0.54, -0.06);
  shoulderPod.visible = false;
  torso.add(shoulderPod);
  addMesh(shoulderPod, new THREE.BoxGeometry(0.14, 0.12, 0.22), materials.rangedBody, [0, 0, 0]);
  addMesh(shoulderPod, new THREE.CylinderGeometry(0.03, 0.03, 0.18, 8), materials.rangedCoil, [0, 0.02, 0.14], [Math.PI * 0.5, 0, 0]);

  root.userData = {
    type: 'space_marine',
    materials,
    joints: {
      collapsePivot,
      pelvis,
      torso,
      headGroup,
      leftHip: leftLeg.hip,
      leftShin: leftLeg.shin,
      rightHip: rightLeg.hip,
      rightShin: rightLeg.shin,
      rightArm,
      leftArm,
      teethBar,
      rangedGroup,
      haloWings,
      relicAura,
    },
    parts: {
      armorPlates,
      pauldronLeft,
      pauldronRight,
      pilotHead,
      helmetGroup,
      helmetCrest,
      relicCrown,
      chainsawGroup,
      rangedGroup,
      haloWings,
      shoulderPod,
      relicAura,
    },
    tierStyle: null,
  };

  applyMarineTierVisuals(root, initialLoadout || { armorTier: 0 });
  return root;
}

export function applyMarineTierVisuals(rig, visualLoadout) {
  if (!rig || !rig.userData || !rig.userData.materials) return null;
  const style = getMarineTierStyle(visualLoadout);
  const { materials, parts } = rig.userData;

  materials.primary.color.set(style.primary);
  materials.primary.metalness = style.metalness;
  materials.primary.roughness = style.roughness;

  materials.secondary.color.set(style.secondary);
  materials.trim.color.set(style.trim);
  materials.trim.metalness = Math.min(0.92, style.metalness + 0.14);

  materials.visor.color.set(style.visor);
  materials.visor.emissive.set(style.emissive);
  materials.visor.emissiveIntensity = style.emissiveIntensity;
  materials.visor.userData.baseEmissive = materials.visor.emissive.clone();
  materials.visor.userData.baseEmissiveIntensity = style.emissiveIntensity;

  materials.sawBody.color.set(style.chainsawBody);
  materials.sawBlade.color.set(style.chainsawBlade);
  materials.sawBlade.emissive.set(style.chainsawEmissive);
  materials.sawBlade.emissiveIntensity = style.chainsawEmissiveIntensity;
  materials.sawBlade.userData.baseEmissive = materials.sawBlade.emissive.clone();
  materials.sawBlade.userData.baseEmissiveIntensity = style.chainsawEmissiveIntensity;

  materials.rangedBody.color.set(style.rangedBody);
  materials.rangedCoil.color.set(style.rangedCoil);
  materials.rangedCoil.emissive.set(style.rangedCoil);
  materials.rangedCoil.emissiveIntensity = style.rangedCoilIntensity;
  materials.rangedCoil.userData.baseEmissive = materials.rangedCoil.emissive.clone();
  materials.rangedCoil.userData.baseEmissiveIntensity = style.rangedCoilIntensity;

  parts.armorPlates.visible = style.showArmorPlates;
  const ps = style.showPauldrons ? Math.max(0.85, style.pauldronScale) : 0.001;
  parts.pauldronLeft.visible = style.showPauldrons;
  parts.pauldronRight.visible = style.showPauldrons;
  parts.pauldronLeft.scale.setScalar(ps);
  parts.pauldronRight.scale.setScalar(ps);

  parts.pilotHead.visible = !style.showHelmet;
  parts.helmetGroup.visible = style.showHelmet;
  parts.helmetCrest.visible = style.showCrest;
  parts.relicCrown.visible = style.showRelicCrown;

  parts.chainsawGroup.visible = style.showChainsaw;
  parts.rangedGroup.visible = style.showRanged;
  parts.haloWings.visible = style.showHaloWings;
  parts.shoulderPod.visible = style.showShoulderPod;
  parts.relicAura.visible = style.showRelicAura;

  rig.userData.tierStyle = style;
  return style;
}

export function animateSpaceMarineRig(rig, player, time = 0) {
  if (!rig || !rig.userData || !rig.userData.joints) return null;
  const pose = computeMarinePose(player, time);
  const { joints, materials } = rig.userData;

  const facing = safeNum(player?.facing, 0);
  rig.rotation.y = engineAngleToThreeYaw(facing);

  joints.collapsePivot.rotation.x = -pose.collapsePitch;
  joints.collapsePivot.scale.set(1, Math.max(0.24, pose.scaleFall), 1);

  joints.pelvis.position.y = 0.64 + pose.bobY;
  joints.leftHip.rotation.x = pose.leftThighPitch;
  joints.rightHip.rotation.x = pose.rightThighPitch;
  joints.leftShin.rotation.x = pose.leftShinPitch;
  joints.rightShin.rotation.x = pose.rightShinPitch;

  joints.torso.rotation.y = -pose.torsoYaw;
  joints.torso.rotation.x = pose.torsoLean;

  joints.rightArm.rotation.x = pose.rightArmPitch;
  joints.rightArm.rotation.y = pose.rightArmYaw;
  joints.leftArm.rotation.x = pose.leftArmPitch;
  joints.rangedGroup.position.z = 0.14 - pose.weaponRecoil * 0.22;

  // Vibrate & shuttle chainsaw teeth along the guide bar
  joints.teethBar.position.z = 0.46 + Math.sin(pose.chainsawSpin) * 0.025;
  joints.teethBar.position.y = -0.01 + Math.cos(pose.chainsawSpin * 1.5) * 0.008;

  if (joints.haloWings.visible) {
    joints.haloWings.rotation.z = Math.sin(time * 2.2) * 0.04;
  }
  if (joints.relicAura.visible) {
    joints.relicAura.rotation.z = time * 1.1;
  }

  // Hit-flash emissive pulse on primary armor
  const flash = clamp(safeNum(player?.hitFlash, 0) / 0.2, 0, 1);
  if (flash > 0.01) {
    materials.primary.emissive.set('#ef4444');
    materials.primary.emissiveIntensity = flash * 1.4;
  } else {
    materials.primary.emissive.set('#000000');
    materials.primary.emissiveIntensity = 0;
  }

  return pose;
}

// ---------------------------------------------------------------------------
// Articulated Medieval Demonology 3D Rig Factory (ALL 12 ENEMY_RIG_TYPES)
// ---------------------------------------------------------------------------

export function createMedievalDemonRig(enemy) {
  const e = enemy || {};
  const rigType = ENEMY_RIG_TYPES.includes(e.rigType) ? e.rigType : 'malebranche';
  const headsCount = Math.max(1, Math.round(safeNum(e.heads, rigType === 'cocytus_archfiend' ? 3 : 1)));
  const bodyColor = e.bodyColor || '#6d2a22';
  const trimColor = e.trimColor || '#c97a38';
  const eyeColor = e.eyeColor || '#fde047';
  const isBoss = Boolean(e.isBoss || rigType === 'cocytus_archfiend');

  const root = new THREE.Group();
  root.name = `demon_rig_${rigType}`;

  const shadowR = isBoss ? 1.05 : clamp(safeNum(e.radius, 0.46) * 1.15, 0.38, 0.78);
  root.add(createGroundShadow(shadowR));

  const materials = {
    body: makeStdMat(bodyColor, { roughness: 0.62, metalness: 0.28 }),
    dark: makeStdMat('#1a1418', { roughness: 0.7, metalness: 0.42 }),
    trim: makeStdMat(trimColor, { roughness: 0.36, metalness: 0.76 }),
    iron: makeStdMat('#4b5563', { roughness: 0.42, metalness: 0.82 }),
    bone: makeStdMat('#d6d3c4', { roughness: 0.68, metalness: 0.1 }),
    wing: makeStdMat(bodyColor, { roughness: 0.78, metalness: 0.08, doubleSided: true }),
    eye: makeStdMat(eyeColor, { roughness: 0.15, metalness: 0.2, emissive: eyeColor, emissiveIntensity: 1.65 }),
    fire: makeStdMat(trimColor, { roughness: 0.2, metalness: 0.2, emissive: trimColor, emissiveIntensity: 1.4 }),
  };

  const collapsePivot = new THREE.Group();
  collapsePivot.name = 'collapse_pivot';
  root.add(collapsePivot);

  const hoverRoot = new THREE.Group();
  hoverRoot.name = 'hover_root';
  collapsePivot.add(hoverRoot);

  const joints = {
    collapsePivot,
    hoverRoot,
    torso: null,
    leftLeg: null,
    rightLeg: null,
    quadLegs: [],
    wings: [], // array of { left, right }
    tailSegments: [],
    weaponPivot: null,
    secondaryWeaponPivot: null,
    rings: [],
    heads: [],
    censerOrbit: null,
    coreMesh: null,
  };

  // Helper to attach humanoid legs
  const buildBipedLegs = (hipY, spreadX, legLen, thick, mat = materials.body, hooved = false) => {
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-spreadX, hipY, 0);
    hoverRoot.add(leftLeg);
    addMesh(leftLeg, new THREE.CylinderGeometry(thick * 0.9, thick * 0.75, legLen, 7), mat, [0, -legLen * 0.5, 0]);
    addMesh(leftLeg, new THREE.BoxGeometry(thick * 1.9, thick * 0.9, thick * 2.4), hooved ? materials.dark : materials.iron, [0, -legLen, 0.04]);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(spreadX, hipY, 0);
    hoverRoot.add(rightLeg);
    addMesh(rightLeg, new THREE.CylinderGeometry(thick * 0.9, thick * 0.75, legLen, 7), mat, [0, -legLen * 0.5, 0]);
    addMesh(rightLeg, new THREE.BoxGeometry(thick * 1.9, thick * 0.9, thick * 2.4), hooved ? materials.dark : materials.iron, [0, -legLen, 0.04]);

    joints.leftLeg = leftLeg;
    joints.rightLeg = rightLeg;
  };

  switch (rigType) {
    case 'malebranche': {
      buildBipedLegs(0.5, 0.14, 0.48, 0.075, materials.body, true);
      const torso = new THREE.Group();
      torso.position.set(0, 0.52, 0);
      hoverRoot.add(torso);
      joints.torso = torso;

      // Hunched sinewy body + ribs
      addMesh(torso, new THREE.BoxGeometry(0.36, 0.42, 0.24), materials.body, [0, 0.22, 0.04], [0.22, 0, 0]);
      addMesh(torso, new THREE.BoxGeometry(0.38, 0.08, 0.26), materials.trim, [0, 0.04, 0.02]);

      // Horned head
      const head = new THREE.Group();
      head.position.set(0, 0.44, 0.14);
      torso.add(head);
      joints.heads.push(head);
      addMesh(head, new THREE.BoxGeometry(0.22, 0.22, 0.24), materials.body, [0, 0.05, 0]);
      addMesh(head, new THREE.SphereGeometry(0.036, 6, 6), materials.eye, [-0.055, 0.07, 0.11]);
      addMesh(head, new THREE.SphereGeometry(0.036, 6, 6), materials.eye, [0.055, 0.07, 0.11]);
      head.add(createCurvedHorn(-1, 0.32, 0.036, materials.bone));
      head.add(createCurvedHorn(1, 0.32, 0.036, materials.bone));

      // Articulated leather bat-wings
      const wL = createBatWing(-1, 0.72, materials.wing, materials.dark);
      const wR = createBatWing(1, 0.72, materials.wing, materials.dark);
      wL.pivot.position.set(-0.15, 0.34, -0.09);
      wR.pivot.position.set(0.15, 0.34, -0.09);
      torso.add(wL.pivot, wR.pivot);
      joints.wings.push({ left: wL, right: wR });

      // Hooked iron pitchfork arm
      const weaponPivot = new THREE.Group();
      weaponPivot.position.set(0.25, 0.32, 0.06);
      torso.add(weaponPivot);
      joints.weaponPivot = weaponPivot;
      addMesh(weaponPivot, new THREE.CylinderGeometry(0.048, 0.042, 0.36, 6), materials.body, [0, -0.14, 0.06], [0.55, 0, 0]);
      const fork = createPitchfork(1.22, materials.iron, materials.trim);
      fork.position.set(0.02, -0.22, 0.22);
      fork.rotation.x = 0.85;
      weaponPivot.add(fork);

      // Spiked tail
      const tail = new THREE.Group();
      tail.position.set(0, 0.08, -0.14);
      torso.add(tail);
      addMesh(tail, new THREE.CylinderGeometry(0.028, 0.042, 0.42, 6), materials.body, [0, -0.05, -0.18], [1.2, 0, 0]);
      addMesh(tail, new THREE.ConeGeometry(0.055, 0.14, 4), materials.iron, [0, -0.08, -0.4], [-Math.PI * 0.5, 0, 0]);
      joints.tailSegments.push(tail);
      break;
    }

    case 'cerberus_hound': {
      const torso = new THREE.Group();
      torso.position.set(0, 0.44, 0);
      hoverRoot.add(torso);
      joints.torso = torso;

      // Low muscular quadruped body + spiky dorsal spine + iron collar
      addMesh(torso, new THREE.BoxGeometry(0.38, 0.28, 0.72), materials.body, [0, 0, 0]);
      addMesh(torso, new THREE.TorusGeometry(0.18, 0.038, 6, 12), materials.iron, [0, 0.05, 0.3], [0.25, 0, 0]);
      for (let i = 0; i < 4; i++) {
        addMesh(torso, new THREE.ConeGeometry(0.036, 0.14, 4), materials.trim, [0, 0.18, -0.22 + i * 0.15], [-0.25, 0, 0]);
      }

      // 4 pumping legs
      const legCoords = [
        [-0.17, -0.08, 0.26, 1],
        [0.17, -0.08, 0.26, -1],
        [-0.17, -0.08, -0.26, -1],
        [0.17, -0.08, -0.26, 1],
      ];
      for (const [lx, ly, lz, phaseSign] of legCoords) {
        const leg = new THREE.Group();
        leg.position.set(lx, ly, lz);
        leg.userData.phaseSign = phaseSign;
        torso.add(leg);
        addMesh(leg, new THREE.CylinderGeometry(0.052, 0.04, 0.36, 6), materials.body, [0, -0.18, 0]);
        addMesh(leg, new THREE.BoxGeometry(0.09, 0.06, 0.13), materials.dark, [0, -0.35, 0.03]);
        joints.quadLegs.push(leg);
      }

      // 1 head (stygian_hound) or 3 snapping fanged heads (cerberean_hound)
      const headSpecs =
        headsCount >= 3
          ? [
              { x: 0, y: 0.12, z: 0.38, yaw: 0 },
              { x: -0.2, y: 0.06, z: 0.32, yaw: -0.38 },
              { x: 0.2, y: 0.06, z: 0.32, yaw: 0.38 },
            ]
          : [{ x: 0, y: 0.1, z: 0.36, yaw: 0 }];

      for (let i = 0; i < headSpecs.length; i++) {
        const hs = headSpecs[i];
        const head = new THREE.Group();
        head.position.set(hs.x, hs.y, hs.z);
        head.rotation.y = hs.yaw;
        torso.add(head);
        joints.heads.push(head);

        addMesh(head, new THREE.BoxGeometry(0.18, 0.16, 0.22), materials.body, [0, 0.04, 0.08]);
        addMesh(head, new THREE.BoxGeometry(0.14, 0.1, 0.2), materials.dark, [0, 0.0, 0.22]);
        // Glowing eyes + fangs
        addMesh(head, new THREE.SphereGeometry(0.028, 6, 6), materials.eye, [-0.05, 0.07, 0.18]);
        addMesh(head, new THREE.SphereGeometry(0.028, 6, 6), materials.eye, [0.05, 0.07, 0.18]);
        addMesh(head, new THREE.ConeGeometry(0.018, 0.07, 4), materials.bone, [-0.045, -0.05, 0.28], [Math.PI, 0, 0]);
        addMesh(head, new THREE.ConeGeometry(0.018, 0.07, 4), materials.bone, [0.045, -0.05, 0.28], [Math.PI, 0, 0]);
        // Pointed ears
        addMesh(head, new THREE.ConeGeometry(0.032, 0.11, 4), materials.body, [-0.07, 0.15, 0.04], [-0.2, 0, 0.22]);
        addMesh(head, new THREE.ConeGeometry(0.032, 0.11, 4), materials.body, [0.07, 0.15, 0.04], [-0.2, 0, -0.22]);
      }

      // Lashing tail
      const tail = new THREE.Group();
      tail.position.set(0, 0.08, -0.36);
      torso.add(tail);
      addMesh(tail, new THREE.CylinderGeometry(0.026, 0.042, 0.44, 6), materials.body, [0, 0.08, -0.18], [1.1, 0, 0]);
      joints.tailSegments.push(tail);
      break;
    }

    case 'geryon_warder': {
      buildBipedLegs(0.56, 0.18, 0.54, 0.095, materials.iron);
      const torso = new THREE.Group();
      torso.position.set(0, 0.58, 0);
      hoverRoot.add(torso);
      joints.torso = torso;

      // Broad armored sentinel torso + shoulder plates
      addMesh(torso, new THREE.BoxGeometry(0.54, 0.52, 0.34), materials.body, [0, 0.26, 0]);
      addMesh(torso, new THREE.BoxGeometry(0.58, 0.24, 0.38), materials.iron, [0, 0.34, 0.02]);
      addMesh(torso, new THREE.BoxGeometry(0.24, 0.2, 0.28), materials.trim, [-0.34, 0.44, 0], [0, 0, 0.24]);
      addMesh(torso, new THREE.BoxGeometry(0.24, 0.2, 0.28), materials.trim, [0.34, 0.44, 0], [0, 0, -0.24]);

      // Bull-horned warder head
      const head = new THREE.Group();
      head.position.set(0, 0.56, 0.06);
      torso.add(head);
      joints.heads.push(head);
      addMesh(head, new THREE.BoxGeometry(0.26, 0.24, 0.26), materials.dark, [0, 0.08, 0]);
      addMesh(head, new THREE.SphereGeometry(0.036, 6, 6), materials.eye, [-0.06, 0.1, 0.125]);
      addMesh(head, new THREE.SphereGeometry(0.036, 6, 6), materials.eye, [0.06, 0.1, 0.125]);
      head.add(createCurvedHorn(-1, 0.38, 0.044, materials.bone));
      head.add(createCurvedHorn(1, 0.38, 0.044, materials.bone));

      // Heavy Gothic halberd
      const weaponPivot = new THREE.Group();
      weaponPivot.position.set(0.36, 0.38, 0.08);
      torso.add(weaponPivot);
      joints.weaponPivot = weaponPivot;
      addMesh(weaponPivot, new THREE.CylinderGeometry(0.06, 0.055, 0.4, 6), materials.body, [0, -0.18, 0.05]);
      addMesh(weaponPivot, new THREE.CylinderGeometry(0.028, 0.03, 1.48, 6), materials.iron, [0.04, 0.2, 0.22], [0.42, 0, 0]);
      addMesh(weaponPivot, new THREE.BoxGeometry(0.04, 0.36, 0.26), materials.trim, [0.04, 0.72, 0.52], [0.42, 0, 0]);
      addMesh(weaponPivot, new THREE.ConeGeometry(0.045, 0.28, 4), materials.trim, [0.04, 0.94, 0.56], [0.42, 0, 0]);

      // Segmented scorpion tail curving up over back with barbed venom stinger
      let prevTail = torso;
      for (let s = 0; s < 4; s++) {
        const seg = new THREE.Group();
        seg.position.set(0, s === 0 ? 0.16 : 0.22, s === 0 ? -0.2 : -0.05);
        seg.rotation.x = s === 0 ? -0.55 : 0.36;
        prevTail.add(seg);
        addMesh(seg, new THREE.CylinderGeometry(0.055 - s * 0.008, 0.065 - s * 0.008, 0.26, 6), materials.body, [0, 0.12, 0]);
        if (s === 3) {
          addMesh(seg, new THREE.ConeGeometry(0.06, 0.24, 5), materials.eye, [0, 0.28, 0.06], [0.65, 0, 0]);
        }
        joints.tailSegments.push(seg);
        prevTail = seg;
      }
      break;
    }

    case 'censer_wraith': {
      const torso = new THREE.Group();
      torso.position.set(0, 0.25, 0);
      hoverRoot.add(torso);
      joints.torso = torso;

      // Floating tattered hooded shroud
      addMesh(torso, new THREE.ConeGeometry(0.34, 0.95, 8), materials.body, [0, 0.48, 0]);
      addMesh(torso, new THREE.CylinderGeometry(0.18, 0.32, 0.38, 8), materials.dark, [0, 0.22, 0]);
      // Deep hood + glowing eyes
      const head = new THREE.Group();
      head.position.set(0, 0.95, 0.04);
      torso.add(head);
      joints.heads.push(head);
      addMesh(head, new THREE.ConeGeometry(0.22, 0.36, 7), materials.body, [0, 0.1, -0.02], [-0.18, 0, 0]);
      addMesh(head, new THREE.SphereGeometry(0.12, 8, 8), materials.dark, [0, 0.04, 0.04]);
      addMesh(head, new THREE.SphereGeometry(0.032, 6, 6), materials.eye, [-0.048, 0.05, 0.14]);
      addMesh(head, new THREE.SphereGeometry(0.032, 6, 6), materials.eye, [0.048, 0.05, 0.14]);

      // Outstretched wraith arms + chained burning iron censer brazier
      addMesh(torso, new THREE.CylinderGeometry(0.035, 0.045, 0.42, 6), materials.body, [-0.26, 0.72, 0.15], [1.1, 0, 0.35]);

      const weaponPivot = new THREE.Group();
      weaponPivot.position.set(0.28, 0.76, 0.12);
      torso.add(weaponPivot);
      joints.weaponPivot = weaponPivot;
      addMesh(weaponPivot, new THREE.CylinderGeometry(0.038, 0.045, 0.4, 6), materials.body, [0, 0, 0.16], [1.25, 0, -0.2]);
      // Chain + swinging blazing censer
      addMesh(weaponPivot, new THREE.CylinderGeometry(0.015, 0.015, 0.42, 5), materials.iron, [0.02, -0.2, 0.34]);
      addMesh(weaponPivot, new THREE.OctahedronGeometry(0.14, 0), materials.iron, [0.02, -0.44, 0.34]);
      const censerCore = addMesh(weaponPivot, new THREE.SphereGeometry(0.1, 8, 8), materials.fire, [0.02, -0.44, 0.34]);
      joints.coreMesh = censerCore;
      break;
    }

    case 'minotaur': {
      buildBipedLegs(0.6, 0.22, 0.58, 0.115, materials.body, true);
      const torso = new THREE.Group();
      torso.position.set(0, 0.62, 0);
      hoverRoot.add(torso);
      joints.torso = torso;

      // Hulking broad-shouldered brute + bronze chain wraps
      addMesh(torso, new THREE.BoxGeometry(0.68, 0.58, 0.4), materials.body, [0, 0.32, 0.02]);
      addMesh(torso, new THREE.BoxGeometry(0.72, 0.1, 0.44), materials.trim, [0, 0.38, 0.02], [0, 0, 0.35]);
      addMesh(torso, new THREE.BoxGeometry(0.72, 0.1, 0.44), materials.trim, [0, 0.32, 0.02], [0, 0, -0.35]);
      addMesh(torso, new THREE.BoxGeometry(0.46, 0.16, 0.36), materials.dark, [0, 0.04, 0]);

      // Bull head with snout, nose ring, and massive horns
      const head = new THREE.Group();
      head.position.set(0, 0.62, 0.16);
      torso.add(head);
      joints.heads.push(head);
      addMesh(head, new THREE.BoxGeometry(0.32, 0.28, 0.3), materials.body, [0, 0.08, 0]);
      addMesh(head, new THREE.BoxGeometry(0.22, 0.16, 0.22), materials.dark, [0, 0.01, 0.18]);
      addMesh(head, new THREE.TorusGeometry(0.05, 0.014, 6, 10), materials.trim, [0, -0.05, 0.28]);
      addMesh(head, new THREE.SphereGeometry(0.036, 6, 6), materials.eye, [-0.08, 0.12, 0.15]);
      addMesh(head, new THREE.SphereGeometry(0.036, 6, 6), materials.eye, [0.08, 0.12, 0.15]);
      head.add(createCurvedHorn(-1, 0.48, 0.055, materials.bone));
      head.add(createCurvedHorn(1, 0.48, 0.055, materials.bone));

      // Left muscular arm
      addMesh(torso, new THREE.BoxGeometry(0.2, 0.48, 0.2), materials.body, [-0.42, 0.24, 0.08], [0.3, 0, 0.16]);

      // Huge double-bit iron labrys axe
      const weaponPivot = new THREE.Group();
      weaponPivot.position.set(0.42, 0.44, 0.06);
      torso.add(weaponPivot);
      joints.weaponPivot = weaponPivot;
      addMesh(weaponPivot, new THREE.BoxGeometry(0.2, 0.44, 0.2), materials.body, [0, -0.18, 0.08], [0.45, 0, -0.14]);
      addMesh(weaponPivot, new THREE.CylinderGeometry(0.036, 0.04, 1.55, 7), materials.dark, [0.04, 0.18, 0.28], [0.65, 0, 0]);
      // Double axe blades
      addMesh(weaponPivot, new THREE.BoxGeometry(0.46, 0.34, 0.06), materials.iron, [0.04, 0.56, 0.58], [0.65, 0, 0]);
      addMesh(weaponPivot, new THREE.BoxGeometry(0.5, 0.08, 0.07), materials.trim, [0.04, 0.56, 0.58], [0.65, 0, 0]);
      break;
    }

    case 'harpy': {
      buildBipedLegs(0.42, 0.12, 0.38, 0.052, materials.dark);
      const torso = new THREE.Group();
      torso.position.set(0, 0.44, 0);
      hoverRoot.add(torso);
      joints.torso = torso;

      // Hunched avian torso + feather crest
      addMesh(torso, new THREE.CylinderGeometry(0.14, 0.18, 0.42, 7), materials.body, [0, 0.2, 0.04], [0.28, 0, 0]);
      const head = new THREE.Group();
      head.position.set(0, 0.42, 0.14);
      torso.add(head);
      joints.heads.push(head);
      addMesh(head, new THREE.SphereGeometry(0.13, 8, 8), materials.body, [0, 0.06, 0]);
      addMesh(head, new THREE.ConeGeometry(0.045, 0.15, 5), materials.trim, [0, 0.03, 0.16], [Math.PI * 0.55, 0, 0]);
      addMesh(head, new THREE.SphereGeometry(0.03, 6, 6), materials.eye, [-0.05, 0.08, 0.1]);
      addMesh(head, new THREE.SphereGeometry(0.03, 6, 6), materials.eye, [0.05, 0.08, 0.1]);

      // Wide articulated feathered wings
      const wL = createBatWing(-1, 0.92, materials.wing, materials.trim, 'harpy_wing');
      const wR = createBatWing(1, 0.92, materials.wing, materials.trim, 'harpy_wing');
      wL.pivot.position.set(-0.14, 0.34, -0.02);
      wR.pivot.position.set(0.14, 0.34, -0.02);
      torso.add(wL.pivot, wR.pivot);
      joints.wings.push({ left: wL, right: wR });

      // Clawed talons pivot
      const weaponPivot = new THREE.Group();
      weaponPivot.position.set(0, 0.12, 0.14);
      torso.add(weaponPivot);
      joints.weaponPivot = weaponPivot;
      for (const sx of [-0.12, 0.12]) {
        addMesh(weaponPivot, new THREE.ConeGeometry(0.03, 0.16, 4), materials.trim, [sx, -0.1, 0.08], [2.4, 0, 0]);
      }
      break;
    }

    case 'ophanim_wheel': {
      const torso = new THREE.Group();
      torso.position.set(0, 0.72, 0);
      hoverRoot.add(torso);
      joints.torso = torso;

      // Blazing fiery angelic-fallen octahedral core
      const coreMesh = addMesh(torso, new THREE.OctahedronGeometry(0.24, 0), materials.fire, [0, 0, 0]);
      joints.coreMesh = coreMesh;

      // 3 interlocking counter-rotating golden-iron torus rings studded with glowing watching eyes
      const radii = [0.62, 0.48, 0.36];
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const ringGroup = new THREE.Group();
        ringGroup.name = `ophanim_ring_${rIdx}`;
        torso.add(ringGroup);
        addMesh(ringGroup, new THREE.TorusGeometry(radii[rIdx], 0.044 - rIdx * 0.006, 8, 24), rIdx === 1 ? materials.iron : materials.trim);
        const eyeCount = 6 - rIdx;
        for (let eIdx = 0; eIdx < eyeCount; eIdx++) {
          const ang = (eIdx / eyeCount) * TWO_PI;
          const ex = Math.cos(ang) * radii[rIdx];
          const ey = Math.sin(ang) * radii[rIdx];
          addMesh(ringGroup, new THREE.SphereGeometry(0.052, 7, 7), materials.eye, [ex, ey, 0.03]);
        }
        joints.rings.push(ringGroup);
      }
      break;
    }

    case 'ossuary_knight': {
      buildBipedLegs(0.58, 0.16, 0.56, 0.088, materials.iron);
      const torso = new THREE.Group();
      torso.position.set(0, 0.6, 0);
      hoverRoot.add(torso);
      joints.torso = torso;

      // Tall gothic iron-maiden cuirass with glowing teal purgatorial rib-slits
      addMesh(torso, new THREE.BoxGeometry(0.46, 0.56, 0.3), materials.iron, [0, 0.28, 0]);
      for (let r = 0; r < 3; r++) {
        addMesh(torso, new THREE.BoxGeometry(0.34, 0.045, 0.32), materials.eye, [0, 0.18 + r * 0.11, 0.01]);
      }
      // Spiked iron pauldrons
      addMesh(torso, new THREE.BoxGeometry(0.22, 0.18, 0.26), materials.iron, [-0.31, 0.46, 0], [0, 0, 0.2]);
      addMesh(torso, new THREE.BoxGeometry(0.22, 0.18, 0.26), materials.iron, [0.31, 0.46, 0], [0, 0, -0.2]);
      addMesh(torso, new THREE.ConeGeometry(0.045, 0.18, 4), materials.trim, [-0.35, 0.6, 0], [0, 0, 0.3]);
      addMesh(torso, new THREE.ConeGeometry(0.045, 0.18, 4), materials.trim, [0.35, 0.6, 0], [0, 0, -0.3]);

      // Horned Gothic greathelm
      const head = new THREE.Group();
      head.position.set(0, 0.6, 0);
      torso.add(head);
      joints.heads.push(head);
      addMesh(head, new THREE.CylinderGeometry(0.14, 0.16, 0.28, 6), materials.iron, [0, 0.12, 0]);
      addMesh(head, new THREE.BoxGeometry(0.2, 0.045, 0.06), materials.eye, [0, 0.13, 0.14]);
      head.add(createCurvedHorn(-1, 0.3, 0.032, materials.iron));
      head.add(createCurvedHorn(1, 0.3, 0.032, materials.iron));

      // Swinging spiked iron flail
      const weaponPivot = new THREE.Group();
      weaponPivot.position.set(0.32, 0.4, 0.06);
      torso.add(weaponPivot);
      joints.weaponPivot = weaponPivot;
      addMesh(weaponPivot, new THREE.BoxGeometry(0.14, 0.38, 0.15), materials.iron, [0, -0.18, 0.06], [0.45, 0, 0]);
      addMesh(weaponPivot, new THREE.CylinderGeometry(0.024, 0.028, 0.56, 6), materials.dark, [0.02, -0.24, 0.34], [1.15, 0, 0]);
      addMesh(weaponPivot, new THREE.CylinderGeometry(0.015, 0.015, 0.36, 5), materials.iron, [0.02, -0.34, 0.64], [0.4, 0, 0]);
      addMesh(weaponPivot, new THREE.OctahedronGeometry(0.15, 0), materials.trim, [0.02, -0.52, 0.72]);
      break;
    }

    case 'scourge_fiend': {
      buildBipedLegs(0.52, 0.14, 0.5, 0.068, materials.body, true);
      const torso = new THREE.Group();
      torso.position.set(0, 0.54, 0);
      hoverRoot.add(torso);
      joints.torso = torso;

      // Agile horned flagellant demon
      addMesh(torso, new THREE.BoxGeometry(0.36, 0.44, 0.22), materials.body, [0, 0.22, 0.04], [0.18, 0, 0]);
      addMesh(torso, new THREE.BoxGeometry(0.38, 0.07, 0.24), materials.dark, [0, 0.02, 0]);

      const head = new THREE.Group();
      head.position.set(0, 0.46, 0.1);
      torso.add(head);
      joints.heads.push(head);
      addMesh(head, new THREE.BoxGeometry(0.2, 0.22, 0.22), materials.body, [0, 0.06, 0]);
      addMesh(head, new THREE.SphereGeometry(0.032, 6, 6), materials.eye, [-0.05, 0.08, 0.11]);
      addMesh(head, new THREE.SphereGeometry(0.032, 6, 6), materials.eye, [0.05, 0.08, 0.11]);
      head.add(createCurvedHorn(-1, 0.34, 0.032, materials.dark));
      head.add(createCurvedHorn(1, 0.34, 0.032, materials.dark));

      // Segmented fiery scourge whip
      const weaponPivot = new THREE.Group();
      weaponPivot.position.set(0.24, 0.36, 0.08);
      torso.add(weaponPivot);
      joints.weaponPivot = weaponPivot;
      addMesh(weaponPivot, new THREE.CylinderGeometry(0.042, 0.038, 0.34, 6), materials.body, [0, -0.14, 0.08], [0.65, 0, 0]);
      let prevWhip = weaponPivot;
      for (let w = 0; w < 4; w++) {
        const seg = new THREE.Group();
        seg.position.set(0, w === 0 ? -0.26 : -0.18, w === 0 ? 0.22 : 0.14);
        prevWhip.add(seg);
        addMesh(seg, new THREE.CylinderGeometry(0.022 - w * 0.004, 0.026 - w * 0.004, 0.28, 5), w >= 2 ? materials.fire : materials.trim, [0, -0.08, 0.08], [0.85, 0, 0]);
        joints.tailSegments.push(seg);
        prevWhip = seg;
      }
      break;
    }

    case 'bile_choir': {
      buildBipedLegs(0.44, 0.22, 0.42, 0.11, materials.body);
      const torso = new THREE.Group();
      torso.position.set(0, 0.46, 0);
      hoverRoot.add(torso);
      joints.torso = torso;

      // Bloated Boschian iron-cage furnace belly with glowing toxic core
      addMesh(torso, new THREE.SphereGeometry(0.38, 10, 8), materials.body, [0, 0.32, 0], [0, 0, 0], [1.1, 1.0, 0.95]);
      const coreMesh = addMesh(torso, new THREE.SphereGeometry(0.24, 8, 8), materials.fire, [0, 0.3, 0.16]);
      joints.coreMesh = coreMesh;
      // Iron furnace cage bars across belly
      for (let b = -2; b <= 2; b++) {
        addMesh(torso, new THREE.CylinderGeometry(0.02, 0.02, 0.56, 5), materials.iron, [b * 0.11, 0.3, 0.34]);
      }

      const head = new THREE.Group();
      head.position.set(0, 0.68, 0.1);
      torso.add(head);
      joints.heads.push(head);
      addMesh(head, new THREE.SphereGeometry(0.16, 8, 8), materials.body, [0, 0.05, 0]);
      addMesh(head, new THREE.SphereGeometry(0.036, 6, 6), materials.eye, [-0.06, 0.08, 0.14]);
      addMesh(head, new THREE.SphereGeometry(0.036, 6, 6), materials.eye, [0.06, 0.08, 0.14]);

      // Multi-jointed choir arms
      const weaponPivot = new THREE.Group();
      weaponPivot.position.set(0, 0.44, 0.08);
      torso.add(weaponPivot);
      joints.weaponPivot = weaponPivot;
      for (const side of [-1, 1]) {
        for (const row of [0, 1]) {
          addMesh(
            weaponPivot,
            new THREE.CylinderGeometry(0.042, 0.034, 0.44, 6),
            materials.body,
            [side * (0.4 + row * 0.06), 0.08 - row * 0.2, 0.14],
            [0.85, 0, -side * (0.45 + row * 0.25)]
          );
        }
      }
      break;
    }

    case 'barbariccia': {
      buildBipedLegs(0.62, 0.2, 0.6, 0.1, materials.body, true);
      const torso = new THREE.Group();
      torso.position.set(0, 0.64, 0);
      hoverRoot.add(torso);
      joints.torso = torso;

      // Towering Malebranche commander with iron pauldrons + ram horns
      addMesh(torso, new THREE.BoxGeometry(0.58, 0.56, 0.34), materials.body, [0, 0.28, 0]);
      addMesh(torso, new THREE.BoxGeometry(0.62, 0.18, 0.38), materials.iron, [0, 0.42, 0.02]);
      addMesh(torso, new THREE.BoxGeometry(0.26, 0.2, 0.28), materials.trim, [-0.36, 0.48, 0], [0, 0, 0.22]);
      addMesh(torso, new THREE.BoxGeometry(0.26, 0.2, 0.28), materials.trim, [0.36, 0.48, 0], [0, 0, -0.22]);

      const head = new THREE.Group();
      head.position.set(0, 0.6, 0.06);
      torso.add(head);
      joints.heads.push(head);
      addMesh(head, new THREE.BoxGeometry(0.26, 0.26, 0.26), materials.body, [0, 0.08, 0]);
      addMesh(head, new THREE.SphereGeometry(0.04, 6, 6), materials.eye, [-0.065, 0.11, 0.13]);
      addMesh(head, new THREE.SphereGeometry(0.04, 6, 6), materials.eye, [0.065, 0.11, 0.13]);
      head.add(createCurvedHorn(-1, 0.44, 0.048, materials.bone));
      head.add(createCurvedHorn(1, 0.44, 0.048, materials.bone));

      // Commander bat wings
      const wL = createBatWing(-1, 0.92, materials.wing, materials.dark, 'barb_wing');
      const wR = createBatWing(1, 0.92, materials.wing, materials.dark, 'barb_wing');
      wL.pivot.position.set(-0.2, 0.44, -0.16);
      wR.pivot.position.set(0.2, 0.44, -0.16);
      torso.add(wL.pivot, wR.pivot);
      joints.wings.push({ left: wL, right: wR });

      // Twin blazing pitchforks!
      const weaponPivot = new THREE.Group();
      weaponPivot.position.set(0.4, 0.42, 0.06);
      torso.add(weaponPivot);
      joints.weaponPivot = weaponPivot;
      const forkR = createPitchfork(1.38, materials.iron, materials.fire);
      forkR.position.set(0.04, -0.15, 0.24);
      forkR.rotation.x = 0.72;
      weaponPivot.add(forkR);

      const secondaryWeaponPivot = new THREE.Group();
      secondaryWeaponPivot.position.set(-0.4, 0.42, 0.06);
      torso.add(secondaryWeaponPivot);
      joints.secondaryWeaponPivot = secondaryWeaponPivot;
      const forkL = createPitchfork(1.38, materials.iron, materials.fire);
      forkL.position.set(-0.04, -0.15, 0.24);
      forkL.rotation.x = 0.72;
      secondaryWeaponPivot.add(forkL);
      break;
    }

    case 'cocytus_archfiend': {
      // Colossal 3-faced, SIX-WINGED Arch-Fiend Malakor of Cocytus
      buildBipedLegs(0.84, 0.3, 0.82, 0.145, materials.dark, true);
      const torso = new THREE.Group();
      torso.position.set(0, 0.86, 0);
      hoverRoot.add(torso);
      joints.torso = torso;

      // Towering obsidian-crimson torso with frost-iron ribcage housing blazing magma heart
      addMesh(torso, new THREE.BoxGeometry(0.86, 0.84, 0.5), materials.body, [0, 0.42, 0]);
      const coreMesh = addMesh(torso, new THREE.OctahedronGeometry(0.28, 0), materials.fire, [0, 0.44, 0.16]);
      joints.coreMesh = coreMesh;
      // Frost-iron ribcage bars
      for (let r = -2; r <= 2; r++) {
        addMesh(torso, new THREE.BoxGeometry(0.05, 0.56, 0.08), materials.iron, [r * 0.15, 0.44, 0.28]);
      }
      // Massive spiked relic pauldrons
      addMesh(torso, new THREE.BoxGeometry(0.36, 0.28, 0.42), materials.iron, [-0.54, 0.72, 0], [0, 0, 0.25]);
      addMesh(torso, new THREE.BoxGeometry(0.36, 0.28, 0.42), materials.iron, [0.54, 0.72, 0], [0, 0, -0.25]);
      addMesh(torso, new THREE.BoxGeometry(0.38, 0.07, 0.44), materials.trim, [-0.54, 0.84, 0], [0, 0, 0.25]);
      addMesh(torso, new THREE.BoxGeometry(0.38, 0.07, 0.44), materials.trim, [0.54, 0.84, 0], [0, 0, -0.25]);

      // THREE roaring crowned heads (center, left, right) under obsidian horn crown
      const headLayouts = [
        { x: 0, y: 0.94, z: 0.14, yaw: 0, scale: 1.05 },
        { x: -0.34, y: 0.86, z: 0.08, yaw: -0.45, scale: 0.84 },
        { x: 0.34, y: 0.86, z: 0.08, yaw: 0.45, scale: 0.84 },
      ];
      for (let h = 0; h < headLayouts.length; h++) {
        const hl = headLayouts[h];
        const head = new THREE.Group();
        head.position.set(hl.x, hl.y, hl.z);
        head.rotation.y = hl.yaw;
        head.scale.setScalar(hl.scale);
        torso.add(head);
        joints.heads.push(head);

        addMesh(head, new THREE.BoxGeometry(0.28, 0.28, 0.28), materials.dark, [0, 0.08, 0]);
        addMesh(head, new THREE.SphereGeometry(0.044, 6, 6), materials.eye, [-0.07, 0.12, 0.14]);
        addMesh(head, new THREE.SphereGeometry(0.044, 6, 6), materials.eye, [0.07, 0.12, 0.14]);
        addMesh(head, new THREE.BoxGeometry(0.16, 0.07, 0.12), materials.fire, [0, 0.0, 0.14]);
        head.add(createCurvedHorn(-1, 0.48, 0.048, materials.trim));
        head.add(createCurvedHorn(1, 0.48, 0.048, materials.trim));
      }

      // SIX articulated tattered bat wings (3 ascending pairs: upper, mid, lower)
      const wingPairs = [
        { y: 0.82, z: -0.24, span: 1.42, tilt: 0.38 },
        { y: 0.56, z: -0.26, span: 1.24, tilt: 0.06 },
        { y: 0.32, z: -0.24, span: 1.02, tilt: -0.26 },
      ];
      for (let wp = 0; wp < wingPairs.length; wp++) {
        const spec = wingPairs[wp];
        const wL = createBatWing(-1, spec.span, materials.wing, materials.dark, `cocytus_wing_${wp}`);
        const wR = createBatWing(1, spec.span, materials.wing, materials.dark, `cocytus_wing_${wp}`);
        wL.pivot.position.set(-0.26, spec.y, spec.z);
        wR.pivot.position.set(0.26, spec.y, spec.z);
        wL.pivot.rotation.z = spec.tilt;
        wR.pivot.rotation.z = -spec.tilt;
        torso.add(wL.pivot, wR.pivot);
        joints.wings.push({ left: wL, right: wR, baseTilt: spec.tilt });
      }

      // Massive serrated frost-fire glaive in right hand
      const weaponPivot = new THREE.Group();
      weaponPivot.position.set(0.56, 0.62, 0.12);
      torso.add(weaponPivot);
      joints.weaponPivot = weaponPivot;
      addMesh(weaponPivot, new THREE.BoxGeometry(0.22, 0.54, 0.22), materials.body, [0, -0.22, 0.08], [0.45, 0, -0.15]);
      addMesh(weaponPivot, new THREE.CylinderGeometry(0.042, 0.046, 2.25, 7), materials.dark, [0.06, 0.28, 0.32], [0.55, 0, 0]);
      addMesh(weaponPivot, new THREE.BoxGeometry(0.07, 0.88, 0.24), materials.iron, [0.06, 1.05, 0.72], [0.55, 0, 0]);
      addMesh(weaponPivot, new THREE.BoxGeometry(0.085, 0.82, 0.08), materials.eye, [0.06, 1.05, 0.84], [0.55, 0, 0]);

      // Orbiting halo of 3 burning soul-censers!
      const censerOrbit = new THREE.Group();
      censerOrbit.position.set(0, 0.65, 0);
      censerOrbit.name = 'cocytus_soul_censers';
      torso.add(censerOrbit);
      joints.censerOrbit = censerOrbit;
      for (let c = 0; c < 3; c++) {
        const ang = (c / 3) * TWO_PI;
        const cx = Math.cos(ang) * 1.05;
        const cz = Math.sin(ang) * 1.05;
        addMesh(censerOrbit, new THREE.OctahedronGeometry(0.14, 0), materials.iron, [cx, 0, cz]);
        addMesh(censerOrbit, new THREE.SphereGeometry(0.09, 7, 7), materials.fire, [cx, 0.02, cz]);
      }
      break;
    }

    default:
      break;
  }

  root.userData = {
    type: 'medieval_demon',
    rigType,
    headsCount,
    isBoss,
    materials,
    joints,
  };

  return root;
}

export function animateMedievalDemonRig(rig, enemy, time = 0) {
  if (!rig || !rig.userData || !rig.userData.joints) return null;
  const pose = computeDemonPose(enemy, time);
  const { joints, materials } = rig.userData;

  const facing = safeNum(enemy?.facing, 0);
  rig.rotation.y = engineAngleToThreeYaw(facing);

  joints.collapsePivot.rotation.x = -pose.collapsePitch;
  joints.collapsePivot.scale.set(1, Math.max(0.24, pose.scaleY), 1);
  joints.hoverRoot.position.y = pose.hoverY;

  if (joints.torso) {
    joints.torso.rotation.x = pose.torsoLean - pose.hitRecoil;
  }

  if (joints.leftLeg && joints.rightLeg) {
    joints.leftLeg.rotation.x = pose.legStride;
    joints.rightLeg.rotation.x = -pose.legStride;
  }

  for (const ql of joints.quadLegs) {
    const sign = ql.userData.phaseSign || 1;
    ql.rotation.x = pose.legStride * sign;
  }

  // Wing flaps (1 pair for harpy/malebranche/barbariccia, 3 pairs for 6-winged Malakor)
  const wingAngles = [pose.wingFlap, pose.secondaryWingFlap, pose.tertiaryWingFlap];
  for (let i = 0; i < joints.wings.length; i++) {
    const pair = joints.wings[i];
    const flap = wingAngles[i] ?? pose.wingFlap;
    const baseTilt = pair.baseTilt || 0;
    pair.left.pivot.rotation.y = 0.25 + flap;
    pair.right.pivot.rotation.y = -0.25 - flap;
    pair.left.pivot.rotation.z = baseTilt + flap * 0.28;
    pair.right.pivot.rotation.z = -baseTilt - flap * 0.28;
    pair.left.outer.rotation.y = flap * 0.45;
    pair.right.outer.rotation.y = -flap * 0.45;
  }

  // Tail / whip segments
  for (let i = 0; i < joints.tailSegments.length; i++) {
    const seg = joints.tailSegments[i];
    if (pose.rigType === 'geryon_warder') {
      seg.rotation.x = (i === 0 ? -0.55 : 0.36) + pose.tailWhip * (0.28 + i * 0.14);
    } else {
      seg.rotation.y = pose.tailWhip * (0.65 + i * 0.22);
    }
  }

  // Weapon swing
  if (joints.weaponPivot) {
    joints.weaponPivot.rotation.x = -pose.weaponSwing;
  }
  if (joints.secondaryWeaponPivot) {
    joints.secondaryWeaponPivot.rotation.x = -pose.weaponSwing * 0.85;
  }

  // Ophanim 3-axis interlocking ring counter-rotation
  if (joints.rings.length >= 3) {
    joints.rings[0].rotation.set(pose.ringSpinX, pose.ringSpinY * 0.5, 0);
    joints.rings[1].rotation.set(0, pose.ringSpinY, pose.ringSpinZ);
    joints.rings[2].rotation.set(pose.ringSpinX * 0.8, 0, -pose.ringSpinZ * 1.25);
  }

  // Independent head snapping (1 head or 3 heads on Cerberus / Malakor)
  const headSnaps = [pose.headSnap0, pose.headSnap1, pose.headSnap2];
  for (let i = 0; i < joints.heads.length; i++) {
    joints.heads[i].rotation.x = headSnaps[i] ?? pose.headSnap0;
  }

  // Orbiting soul-censers (Malakor)
  if (joints.censerOrbit) {
    joints.censerOrbit.rotation.y = pose.censerOrbit;
  }

  // Core pulse
  if (joints.coreMesh) {
    const pulse = 1 + Math.sin(time * 6.5) * 0.12;
    joints.coreMesh.scale.setScalar(pulse);
  }

  // Hit-flash emissive highlight
  const flash = clamp(safeNum(enemy?.hitFlash, 0) / 0.16, 0, 1);
  if (flash > 0.01) {
    materials.body.emissive.set('#fef08a');
    materials.body.emissiveIntensity = flash * 1.45;
  } else {
    materials.body.emissive.copy(materials.body.userData.baseEmissive);
    materials.body.emissiveIntensity = materials.body.userData.baseEmissiveIntensity;
  }

  return pose;
}

// ---------------------------------------------------------------------------
// Post-Processing Shader (Smooth PBR vs D2 Retro 4x4 Ordered Bayer Dithering)
// ---------------------------------------------------------------------------

const POST_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const POST_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uSceneTex;
  uniform vec2 uResolution;
  uniform float uPixelSnap;
  uniform float uDitherStrength;
  uniform float uColorLevels;
  uniform float uContrast;
  uniform float uSaturation;
  uniform float uVignette;
  uniform float uDoreGloom;
  uniform float uBloomStrength;

  varying vec2 vUv;

  float bayer4x4(vec2 fragCoord) {
    vec2 p = mod(floor(fragCoord), 4.0);
    int x = int(p.x);
    int y = int(p.y);
    int idx = y * 4 + x;
    if (idx == 0) return 0.0 / 16.0;
    if (idx == 1) return 8.0 / 16.0;
    if (idx == 2) return 2.0 / 16.0;
    if (idx == 3) return 10.0 / 16.0;
    if (idx == 4) return 12.0 / 16.0;
    if (idx == 5) return 4.0 / 16.0;
    if (idx == 6) return 14.0 / 16.0;
    if (idx == 7) return 6.0 / 16.0;
    if (idx == 8) return 3.0 / 16.0;
    if (idx == 9) return 11.0 / 16.0;
    if (idx == 10) return 1.0 / 16.0;
    if (idx == 11) return 9.0 / 16.0;
    if (idx == 12) return 15.0 / 16.0;
    if (idx == 13) return 7.0 / 16.0;
    if (idx == 14) return 13.0 / 16.0;
    return 5.0 / 16.0;
  }

  void main() {
    vec2 uv = vUv;
    vec2 texel = 1.0 / max(uResolution, vec2(1.0));

    if (uPixelSnap > 0.5) {
      uv = (floor(uv * uResolution) + 0.5) * texel;
    }

    vec3 col = texture2D(uSceneTex, uv).rgb;

    // Soft bright-emissive bloom halo (5-tap cross)
    if (uBloomStrength > 0.001) {
      vec3 b0 = texture2D(uSceneTex, uv + vec2(texel.x * 2.0, 0.0)).rgb;
      vec3 b1 = texture2D(uSceneTex, uv - vec2(texel.x * 2.0, 0.0)).rgb;
      vec3 b2 = texture2D(uSceneTex, uv + vec2(0.0, texel.y * 2.0)).rgb;
      vec3 b3 = texture2D(uSceneTex, uv - vec2(0.0, texel.y * 2.0)).rgb;
      vec3 avg = (b0 + b1 + b2 + b3) * 0.25;
      float lum = dot(avg, vec3(0.299, 0.587, 0.114));
      float glowMask = smoothstep(0.55, 1.15, lum);
      col += avg * glowMask * uBloomStrength;
    }

    // Gustave Dore gloom curve: deepen shadow ink while keeping warm ember peaks crisp
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 shadowInk = mix(col, col * col * 1.45, uDoreGloom * (1.0 - smoothstep(0.05, 0.52, luma)));
    col = shadowInk;

    // Contrast & saturation grade
    col = (col - 0.5) * uContrast + 0.5;
    float gLuma = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(gLuma), col, uSaturation);
    col = clamp(col, 0.0, 1.0);

    // Warm Diablo Light-Radius edge vignette
    vec2 centered = vUv * 2.0 - 1.0;
    float r2 = dot(centered, centered);
    float vig = 1.0 - smoothstep(0.35, 1.68, r2) * uVignette;
    col *= vig;

    // 4x4 Ordered Bayer Dithering (D2 Retro mode)
    if (uDitherStrength > 0.01) {
      vec2 ditherCoord = uPixelSnap > 0.5 ? floor(vUv * uResolution) : gl_FragCoord.xy;
      float threshold = bayer4x4(ditherCoord) - 0.5;
      float levels = max(4.0, uColorLevels);
      vec3 dithered = floor((col + threshold * (0.95 / levels)) * levels + 0.5) / levels;
      col = mix(col, clamp(dithered, 0.0, 1.0), uDitherStrength);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

// ---------------------------------------------------------------------------
// Procedural Canvas Textures (Gothic Stone & Lava Vent Relief)
// ---------------------------------------------------------------------------

function createProceduralStoneTexture(baseHex, altHex, kind = 'floor') {
  if (typeof document === 'undefined' || !document.createElement) return null;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 64, 64);

  if (kind === 'floor') {
    // Flagstone blocks with dark mortar seams and chiseled bevel edges
    ctx.fillStyle = altHex;
    ctx.fillRect(2, 2, 28, 28);
    ctx.fillRect(34, 34, 28, 28);
    ctx.strokeStyle = 'rgba(6, 7, 11, 0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 30, 30);
    ctx.strokeRect(33, 1, 30, 30);
    ctx.strokeRect(1, 33, 30, 30);
    ctx.strokeRect(33, 33, 30, 30);
    ctx.strokeStyle = 'rgba(255, 245, 225, 0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(3, 3, 26, 26);
    ctx.strokeRect(35, 35, 26, 26);
  } else {
    // Coursed Gothic masonry ashlar blocks
    ctx.fillStyle = altHex;
    ctx.fillRect(0, 0, 64, 18);
    ctx.fillRect(0, 36, 64, 16);
    ctx.strokeStyle = 'rgba(5, 6, 10, 0.72)';
    ctx.lineWidth = 2;
    for (const y of [18, 36, 52]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(64, y);
      ctx.stroke();
    }
    for (const [x, y0, y1] of [[22, 0, 18], [48, 0, 18], [12, 18, 36], [42, 18, 36], [28, 36, 52], [56, 36, 52]]) {
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y1);
      ctx.stroke();
    }
  }

  // Deterministic stone grain speckles
  let s = 1337;
  for (let i = 0; i < 90; i++) {
    s = (s * 16807) % 2147483647;
    const gx = s % 64;
    s = (s * 16807) % 2147483647;
    const gy = s % 64;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function disposeObject3D(obj) {
  if (!obj) return;
  obj.traverse((child) => {
    if (child.geometry && !child.userData?.sharedGeometry) {
      child.geometry.dispose();
    }
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (m && !m.userData?.sharedMaterial) {
          if (m.map && !m.userData?.sharedTexture) m.map.dispose();
          m.dispose();
        }
      }
    }
  });
}

// ---------------------------------------------------------------------------
// 3D Isometric Dungeon, Armory & Landing Cutscene Renderer Controller
// ---------------------------------------------------------------------------

export function createArpg3dRenderer(canvas, options = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#090a0f');
  scene.fog = new THREE.FogExp2('#090a0f', 0.018);

  const viewHeight = safeNum(options.viewHeight, 11.2);
  let viewportW = Math.max(1, safeNum(options.width, canvas?.clientWidth || canvas?.width || 1280));
  let viewportH = Math.max(1, safeNum(options.height, canvas?.clientHeight || canvas?.height || 720));
  let aspect = viewportW / viewportH;

  const camera = new THREE.OrthographicCamera(
    -viewHeight * aspect * 0.5,
    viewHeight * aspect * 0.5,
    viewHeight * 0.5,
    -viewHeight * 0.5,
    0.1,
    120
  );
  const camTarget = new THREE.Vector3(5, 0, 5);
  camera.position.set(camTarget.x + ISO_CAM_DIST, ISO_CAM_HEIGHT, camTarget.z + ISO_CAM_DIST);
  camera.lookAt(camTarget);

  // Render mode & WebGL post-pass setup
  let renderMode = options.renderMode === 'd2_retro' ? 'd2_retro' : 'pbr';

  const postScene = new THREE.Scene();
  const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postUniforms = {
    uSceneTex: { value: null },
    uResolution: { value: new THREE.Vector2(viewportW, viewportH) },
    uPixelSnap: { value: 0.0 },
    uDitherStrength: { value: 0.0 },
    uColorLevels: { value: 256.0 },
    uContrast: { value: 1.08 },
    uSaturation: { value: 1.06 },
    uVignette: { value: 0.34 },
    uDoreGloom: { value: 0.2 },
    uBloomStrength: { value: 0.36 },
  };
  const postMaterial = new THREE.ShaderMaterial({
    uniforms: postUniforms,
    vertexShader: POST_VERTEX_SHADER,
    fragmentShader: POST_FRAGMENT_SHADER,
    depthTest: false,
    depthWrite: false,
  });
  const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMaterial);
  postScene.add(postQuad);

  let renderTarget = null;

  function applyRenderModeToTarget() {
    const cfg = ARPG_3D_RENDER_MODES[renderMode] || ARPG_3D_RENDER_MODES.pbr;
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const scale = cfg.resolutionScale * (renderMode === 'd2_retro' ? 1.0 : dpr);
    const rtW = Math.max(64, Math.floor(viewportW * scale));
    const rtH = Math.max(64, Math.floor(viewportH * scale));

    if (renderTarget) {
      renderTarget.dispose();
    }
    const filter = cfg.pixelSnap ? THREE.NearestFilter : THREE.LinearFilter;
    renderTarget = new THREE.WebGLRenderTarget(rtW, rtH, {
      minFilter: filter,
      magFilter: filter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: true,
    });

    postUniforms.uSceneTex.value = renderTarget.texture;
    postUniforms.uResolution.value.set(rtW, rtH);
    postUniforms.uPixelSnap.value = cfg.pixelSnap ? 1.0 : 0.0;
    postUniforms.uDitherStrength.value = cfg.ditherStrength;
    postUniforms.uColorLevels.value = cfg.colorLevels;
    postUniforms.uContrast.value = cfg.contrast;
    postUniforms.uSaturation.value = cfg.saturation;
    postUniforms.uVignette.value = cfg.vignette;
    postUniforms.uDoreGloom.value = cfg.doreGloom;
    postUniforms.uBloomStrength.value = cfg.bloomStrength;
  }

  function resize(width, height) {
    viewportW = Math.max(1, Math.floor(width || 1));
    viewportH = Math.max(1, Math.floor(height || 1));
    aspect = viewportW / viewportH;
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    renderer.setPixelRatio(dpr);
    renderer.setSize(viewportW, viewportH, false);

    camera.left = -viewHeight * aspect * 0.5;
    camera.right = viewHeight * aspect * 0.5;
    camera.top = viewHeight * 0.5;
    camera.bottom = -viewHeight * 0.5;
    camera.updateProjectionMatrix();

    applyRenderModeToTarget();
  }

  function setRenderMode(mode) {
    renderMode = mode === 'd2_retro' ? 'd2_retro' : 'pbr';
    applyRenderModeToTarget();
    return renderMode;
  }

  function getRenderMode() {
    return renderMode;
  }

  // Lighting: Low ambient gothic fill + directional shadow key + warm Marine Light Radius + dynamic brazier pool
  const hemiLight = new THREE.HemisphereLight('#64748b', '#18141c', 0.45);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight('#cbd5e1', 0.62);
  dirLight.position.set(16, 28, 12);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 75;
  dirLight.shadow.camera.left = -18;
  dirLight.shadow.camera.right = 18;
  dirLight.shadow.camera.top = 18;
  dirLight.shadow.camera.bottom = -18;
  dirLight.shadow.bias = -0.0012;
  scene.add(dirLight);
  scene.add(dirLight.target);

  const playerLight = new THREE.PointLight('#fb923c', 18.0, 12.5, 1.55);
  playerLight.position.set(5, 2.5, 5);
  scene.add(playerLight);

  const BRAZIER_LIGHT_COUNT = 6;
  const brazierLights = [];
  for (let i = 0; i < BRAZIER_LIGHT_COUNT; i++) {
    const pl = new THREE.PointLight('#fb923c', 0, 8.5, 1.7);
    pl.visible = false;
    scene.add(pl);
    brazierLights.push(pl);
  }

  // Scene Layers
  const staticWorldGroup = new THREE.Group();
  const dynamicPropsGroup = new THREE.Group();
  const decalGroup = new THREE.Group();
  const entityGroup = new THREE.Group();
  const fxGroup = new THREE.Group();
  scene.add(staticWorldGroup, decalGroup, dynamicPropsGroup, entityGroup, fxGroup);

  // Persistent Space Marine Rig
  const marineRig = createSpaceMarineRig();
  entityGroup.add(marineRig);
  let lastLoadoutSig = '';

  // Dynamic Caches
  let builtStageKey = '';
  let ventMats = [];
  let brazierFlames = [];
  let cutsceneRefs = null;
  const enemyRigMap = new Map();
  const chestMap = new Map();
  const shrineMap = new Map();
  const rackMap = new Map();
  const lootMap = new Map();
  let renderedDecalCount = 0;

  // Shared FX geometries
  const fxSphereGeo = new THREE.SphereGeometry(1, 10, 8);
  const fxRingGeo = new THREE.RingGeometry(0.72, 1.0, 24);
  const fxBoltGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.65, 6);
  const fxRocketGeo = new THREE.ConeGeometry(0.12, 0.44, 7);
  fxSphereGeo.userData = { sharedGeometry: true };
  fxRingGeo.userData = { sharedGeometry: true };
  fxBoltGeo.userData = { sharedGeometry: true };
  fxRocketGeo.userData = { sharedGeometry: true };

  function clearGroup(group) {
    while (group.children.length > 0) {
      const child = group.children[group.children.length - 1];
      group.remove(child);
      disposeObject3D(child);
    }
  }

  function resetDynamicCaches() {
    clearGroup(staticWorldGroup);
    clearGroup(dynamicPropsGroup);
    clearGroup(decalGroup);
    clearGroup(fxGroup);
    for (const rig of enemyRigMap.values()) {
      entityGroup.remove(rig);
      disposeObject3D(rig);
    }
    enemyRigMap.clear();
    chestMap.clear();
    shrineMap.clear();
    rackMap.clear();
    lootMap.clear();
    ventMats = [];
    brazierFlames = [];
    cutsceneRefs = null;
    renderedDecalCount = 0;
  }

  // -------------------------------------------------------------------------
  // Stage 1: S-4 Volcanic Landing Pad Cutscene 3D Scene
  // -------------------------------------------------------------------------

  function buildLandingCutsceneScene() {
    scene.background.set('#140a0c');
    scene.fog.color.set('#140a0c');
    scene.fog.density = 0.014;
    hemiLight.color.set('#fb923c');
    hemiLight.groundColor.set('#1c1016');
    hemiLight.intensity = 0.68;

    const basaltMat = makeStdMat('#262024', { roughness: 0.86, metalness: 0.14 });
    const padMat = makeStdMat('#333842', { roughness: 0.56, metalness: 0.45 });
    const chevronMat = makeStdMat('#f59e0b', { roughness: 0.3, metalness: 0.4, emissive: '#d97706', emissiveIntensity: 0.9 });
    const lavaMat = makeStdMat('#f97316', { roughness: 0.2, metalness: 0.1, emissive: '#ea580c', emissiveIntensity: 1.75 });
    const hullMat = makeStdMat('#475569', { roughness: 0.34, metalness: 0.78 });
    const hullDark = makeStdMat('#1e293b', { roughness: 0.5, metalness: 0.62 });
    const thrusterMat = makeStdMat('#38bdf8', { roughness: 0.15, metalness: 0.2, emissive: '#38bdf8', emissiveIntensity: 2.1 });

    // Volcanic caldera floor + glowing lava cracks underneath
    addMesh(staticWorldGroup, new THREE.BoxGeometry(24, 0.4, 20), basaltMat, [6, -0.2, 5]);
    addMesh(staticWorldGroup, new THREE.BoxGeometry(22, 0.08, 0.9), lavaMat, [6, 0.02, 1.2]);
    addMesh(staticWorldGroup, new THREE.BoxGeometry(22, 0.08, 0.9), lavaMat, [6, 0.02, 8.8]);

    // Octagonal S-4 concrete landing pad
    addMesh(staticWorldGroup, new THREE.CylinderGeometry(3.8, 4.1, 0.22, 8), padMat, [4.5, 0.11, 5.0]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TWO_PI;
      addMesh(staticWorldGroup, new THREE.BoxGeometry(0.75, 0.08, 0.18), chevronMat, [4.5 + Math.cos(a) * 3.1, 0.24, 5.0 + Math.sin(a) * 3.1], [0, -a, 0]);
    }

    // Volcanic boulders & East Cave Tunnel Entrance
    for (const [rx, rz, sx, sy, sz] of [
      [1.2, 1.6, 2.2, 2.0, 2.0],
      [9.5, 1.8, 2.4, 2.6, 2.4],
      [1.4, 8.4, 2.0, 1.8, 2.2],
      [9.6, 8.4, 2.6, 2.4, 2.4],
    ]) {
      addMesh(staticWorldGroup, new THREE.BoxGeometry(sx, sy, sz), basaltMat, [rx, sy * 0.45, rz], [0, 0.3, 0]);
    }

    // Cave archway on the east side leading into the Armory Hallway
    const caveArch = new THREE.Group();
    caveArch.position.set(11.6, 0, 5.0);
    staticWorldGroup.add(caveArch);
    addMesh(caveArch, new THREE.BoxGeometry(2.2, 3.2, 1.6), basaltMat, [0, 1.6, -2.0]);
    addMesh(caveArch, new THREE.BoxGeometry(2.2, 3.2, 1.6), basaltMat, [0, 1.6, 2.0]);
    addMesh(caveArch, new THREE.BoxGeometry(2.4, 1.2, 5.8), basaltMat, [0, 3.3, 0]);
    addMesh(caveArch, new THREE.BoxGeometry(0.18, 2.6, 2.6), makeStdMat('#090b10', { roughness: 1, metalness: 0 }), [0.6, 1.3, 0]);
    addMesh(caveArch, new THREE.BoxGeometry(0.25, 0.18, 2.2), chevronMat, [-0.9, 2.7, 0]);

    // S-4 Descending Craft (Saucer/Lander)
    const craft = new THREE.Group();
    craft.position.set(4.5, 14.0, 5.0);
    staticWorldGroup.add(craft);
    addMesh(craft, new THREE.CylinderGeometry(1.7, 2.85, 0.72, 16), hullMat, [0, 0.85, 0]);
    addMesh(craft, new THREE.CylinderGeometry(1.05, 1.65, 0.46, 12), hullDark, [0, 1.38, 0]);
    addMesh(craft, new THREE.TorusGeometry(1.8, 0.11, 8, 24), thrusterMat, [0, 0.45, 0], [Math.PI * 0.5, 0, 0]);
    for (let l = 0; l < 3; l++) {
      const a = (l / 3) * TWO_PI + 0.5;
      addMesh(craft, new THREE.CylinderGeometry(0.1, 0.14, 0.65, 6), hullDark, [Math.cos(a) * 1.9, 0.28, Math.sin(a) * 1.9]);
    }

    // Hinged Boarding Ramp facing east (+X)
    const rampPivot = new THREE.Group();
    rampPivot.position.set(2.35, 0.52, 0);
    craft.add(rampPivot);
    addMesh(rampPivot, new THREE.BoxGeometry(2.1, 0.1, 1.1), hullDark, [1.05, 0, 0]);
    addMesh(rampPivot, new THREE.BoxGeometry(2.0, 0.04, 0.12), chevronMat, [1.05, 0.06, -0.45]);
    addMesh(rampPivot, new THREE.BoxGeometry(2.0, 0.04, 0.12), chevronMat, [1.05, 0.06, 0.45]);

    cutsceneRefs = { craft, rampPivot, thrusterMat };
    ventMats.push(lavaMat);
  }

  // -------------------------------------------------------------------------
  // Tile Grid Builder (Shared by Armory Hallway & 5-Floor Gothic Dungeon)
  // -------------------------------------------------------------------------

  function hasWalkableNeighbor(tiles, gx, gy) {
    const h = tiles.length;
    const w = tiles[0].length;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = gx + dx;
        const ny = gy + dy;
        if (nx >= 0 && ny >= 0 && nx < w && ny < h && isWalkableTile(tiles[ny][nx])) {
          return true;
        }
      }
    }
    return false;
  }

  function buildTileWorld(tiles, theme, torches = [], optionsMap = {}) {
    const h = tiles.length;
    const w = tiles[0].length;
    const isArmory = Boolean(optionsMap.isArmory);

    const floorTex = createProceduralStoneTexture(theme.floorBase, theme.floorAlt, 'floor');
    const wallTex = createProceduralStoneTexture(theme.wallLeft, theme.wallTop, 'wall');

    const floorMatA = makeStdMat(theme.floorBase, { roughness: 0.84, metalness: 0.16 });
    const floorMatB = makeStdMat(theme.floorAlt, { roughness: 0.82, metalness: 0.18 });
    if (floorTex) {
      floorMatA.map = floorTex;
      floorMatB.map = floorTex;
      floorMatA.userData.sharedTexture = true;
      floorMatB.userData.sharedTexture = true;
    }

    const wallSideMat = makeStdMat(theme.wallLeft, { roughness: 0.74, metalness: 0.24 });
    const wallTopMat = makeStdMat(theme.wallTop, { roughness: 0.64, metalness: 0.3 });
    if (wallTex) {
      wallSideMat.map = wallTex;
      wallSideMat.userData.sharedTexture = true;
    }

    const pillarMat = makeStdMat(theme.wallTop, { roughness: 0.62, metalness: 0.32 });
    const ventGlowMat = makeStdMat(theme.ventColor, {
      roughness: 0.2,
      metalness: 0.1,
      emissive: theme.ventColor,
      emissiveIntensity: 1.55,
    });
    const grateMat = makeStdMat('#181c24', { roughness: 0.48, metalness: 0.78 });
    const stairsMat = makeStdMat('#1a1d26', { roughness: 0.68, metalness: 0.35 });
    const portalMat = makeStdMat(theme.torchColor, {
      roughness: 0.2,
      metalness: 0.25,
      emissive: theme.torchColor,
      emissiveIntensity: 1.6,
    });
    const entryMat = makeStdMat('#38bdf8', {
      roughness: 0.3,
      metalness: 0.4,
      emissive: '#0284c7',
      emissiveIntensity: 0.9,
    });

    ventMats.push(ventGlowMat, portalMat);

    // Count instances for fast instanced floor & wall meshes
    const floorPositionsA = [];
    const floorPositionsB = [];
    const wallPositions = [];

    for (let gy = 0; gy < h; gy++) {
      for (let gx = 0; gx < w; gx++) {
        const tile = tiles[gy][gx];
        if (tile === TILE_WALL) {
          if (hasWalkableNeighbor(tiles, gx, gy)) {
            wallPositions.push([gx + 0.5, gy + 0.5]);
          }
          continue;
        }
        if ((gx + gy) % 2 === 0) {
          floorPositionsA.push([gx + 0.5, gy + 0.5]);
        } else {
          floorPositionsB.push([gx + 0.5, gy + 0.5]);
        }

        const wx = gx + 0.5;
        const wz = gy + 0.5;

        if (tile === TILE_VENT) {
          // Glowing recessed lava / E-115 floor grate
          addMesh(staticWorldGroup, new THREE.BoxGeometry(0.84, 0.06, 0.84), ventGlowMat, [wx, 0.015, wz]);
          for (let b = -1; b <= 1; b++) {
            addMesh(staticWorldGroup, new THREE.BoxGeometry(0.86, 0.045, 0.07), grateMat, [wx, 0.045, wz + b * 0.26]);
            addMesh(staticWorldGroup, new THREE.BoxGeometry(0.07, 0.045, 0.86), grateMat, [wx + b * 0.26, 0.045, wz]);
          }
        } else if (tile === TILE_PILLAR) {
          // Beveled Gothic fluted pillar
          addMesh(staticWorldGroup, new THREE.BoxGeometry(0.82, 0.22, 0.82), pillarMat, [wx, 0.11, wz]);
          addMesh(staticWorldGroup, new THREE.CylinderGeometry(0.28, 0.32, 1.55, 8), wallSideMat, [wx, 0.98, wz]);
          addMesh(staticWorldGroup, new THREE.BoxGeometry(0.84, 0.22, 0.84), wallTopMat, [wx, 1.82, wz]);
        } else if (tile === TILE_STAIRS) {
          // Recessed descending stairwell or Armory Descent Gate
          addMesh(staticWorldGroup, new THREE.BoxGeometry(0.92, 0.08, 0.92), stairsMat, [wx, 0.02, wz]);
          for (let st = 0; st < 3; st++) {
            addMesh(staticWorldGroup, new THREE.BoxGeometry(0.76 - st * 0.14, 0.08, 0.24), pillarMat, [wx, 0.04 - st * 0.02, wz - 0.25 + st * 0.25]);
          }
          addMesh(staticWorldGroup, new THREE.TorusGeometry(0.46, 0.05, 8, 18), portalMat, [wx, 0.12, wz], [Math.PI * 0.5, 0, 0]);
          if (isArmory) {
            addMesh(staticWorldGroup, new THREE.BoxGeometry(0.24, 1.85, 0.24), pillarMat, [wx, 0.92, wz - 0.55]);
            addMesh(staticWorldGroup, new THREE.BoxGeometry(0.24, 1.85, 0.24), pillarMat, [wx, 0.92, wz + 0.55]);
          }
        } else if (tile === TILE_ENTRY) {
          addMesh(staticWorldGroup, new THREE.RingGeometry(0.26, 0.42, 16), entryMat, [wx, 0.025, wz], [-Math.PI * 0.5, 0, 0]);
        }
      }
    }

    const dummy = new THREE.Object3D();

    // Instanced Flagstone Floors
    const tileGeo = new THREE.BoxGeometry(0.98, 0.24, 0.98);
    if (floorPositionsA.length > 0) {
      const instA = new THREE.InstancedMesh(tileGeo, floorMatA, floorPositionsA.length);
      instA.receiveShadow = true;
      for (let i = 0; i < floorPositionsA.length; i++) {
        const [x, z] = floorPositionsA[i];
        dummy.position.set(x, -0.12, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        instA.setMatrixAt(i, dummy.matrix);
      }
      instA.instanceMatrix.needsUpdate = true;
      staticWorldGroup.add(instA);
    }
    if (floorPositionsB.length > 0) {
      const instB = new THREE.InstancedMesh(tileGeo, floorMatB, floorPositionsB.length);
      instB.receiveShadow = true;
      for (let i = 0; i < floorPositionsB.length; i++) {
        const [x, z] = floorPositionsB[i];
        dummy.position.set(x, -0.115, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        instB.setMatrixAt(i, dummy.matrix);
      }
      instB.instanceMatrix.needsUpdate = true;
      staticWorldGroup.add(instB);
    }

    // Instanced Extruded Beveled Gothic Masonry Walls (main block + stone plinth + cornice capstone)
    if (wallPositions.length > 0) {
      const wallBodyGeo = new THREE.BoxGeometry(0.98, 1.56, 0.98);
      const wallCapGeo = new THREE.BoxGeometry(1.04, 0.2, 1.04);
      const instBody = new THREE.InstancedMesh(wallBodyGeo, wallSideMat, wallPositions.length);
      const instCap = new THREE.InstancedMesh(wallCapGeo, wallTopMat, wallPositions.length);
      instBody.castShadow = true;
      instBody.receiveShadow = true;
      instCap.castShadow = true;
      instCap.receiveShadow = true;

      for (let i = 0; i < wallPositions.length; i++) {
        const [x, z] = wallPositions[i];
        const hJitter = ((Math.floor(x * 7 + z * 13) % 3) - 1) * 0.05;
        dummy.position.set(x, 0.78 + hJitter * 0.5, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1 + hJitter * 0.08, 1);
        dummy.updateMatrix();
        instBody.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, 1.62 + hJitter, z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        instCap.setMatrixAt(i, dummy.matrix);
      }
      instBody.instanceMatrix.needsUpdate = true;
      instCap.instanceMatrix.needsUpdate = true;
      staticWorldGroup.add(instBody, instCap);
    }

    // Forged Iron Braziers / Torches
    const ironMat = makeStdMat('#262932', { roughness: 0.45, metalness: 0.82 });
    for (let i = 0; i < torches.length; i++) {
      const t = torches[i];
      const brazier = new THREE.Group();
      brazier.position.set(t.x, 0, t.y);
      staticWorldGroup.add(brazier);

      addMesh(brazier, new THREE.CylinderGeometry(0.14, 0.2, 0.56, 6), ironMat, [0, 0.28, 0]);
      addMesh(brazier, new THREE.CylinderGeometry(0.24, 0.14, 0.18, 6), ironMat, [0, 0.62, 0]);

      const flameMat = makeStdMat(t.color || theme.torchColor, {
        roughness: 0.2,
        metalness: 0.05,
        emissive: t.color || theme.torchColor,
        emissiveIntensity: 2.0,
      });
      const flame = addMesh(brazier, new THREE.ConeGeometry(0.14, 0.38, 6), flameMat, [0, 0.85, 0]);
      flame.castShadow = false;
      brazierFlames.push({ mesh: flame, phase: i * 1.73 });
    }
  }

  function buildArmoryScene(armory) {
    const theme = {
      floorBase: '#222831',
      floorAlt: '#2a323e',
      wallTop: '#3e4859',
      wallLeft: '#252c38',
      ventColor: '#38bdf8',
      torchColor: '#f59e0b',
    };
    scene.background.set('#0b0e14');
    scene.fog.color.set('#0b0e14');
    scene.fog.density = 0.014;
    hemiLight.color.set('#93c5fd');
    hemiLight.groundColor.set('#181c24');
    hemiLight.intensity = 0.56;

    buildTileWorld(armory.tiles, theme, armory.torches, { isArmory: true });

    // Build 3 interactive Armory Gear Racks
    for (const rack of armory.racks) {
      const g = new THREE.Group();
      g.position.set(rack.x, 0, rack.y);
      dynamicPropsGroup.add(g);

      const pedestalMat = makeStdMat('#334155', { roughness: 0.5, metalness: 0.65 });
      const beaconMat = makeStdMat(rack.color, {
        roughness: 0.2,
        metalness: 0.2,
        emissive: rack.color,
        emissiveIntensity: 1.5,
      });
      addMesh(g, new THREE.BoxGeometry(0.86, 0.24, 0.64), pedestalMat, [0, 0.12, 0]);
      addMesh(g, new THREE.BoxGeometry(0.9, 0.05, 0.68), beaconMat, [0, 0.25, 0]);

      const display = new THREE.Group();
      display.position.set(0, 0.72, 0);
      g.add(display);

      if (rack.type === 'exosuit') {
        addMesh(display, new THREE.BoxGeometry(0.46, 0.48, 0.28), makeStdMat('#2e6b3e', { roughness: 0.4, metalness: 0.6 }), [0, 0.05, 0]);
        addMesh(display, new THREE.BoxGeometry(0.24, 0.24, 0.24), makeStdMat('#2e6b3e', { roughness: 0.4, metalness: 0.6 }), [0, 0.46, 0]);
        addMesh(display, new THREE.BoxGeometry(0.2, 0.08, 0.06), makeStdMat('#f59e0b', { emissive: '#f59e0b', emissiveIntensity: 1.4 }), [0, 0.47, 0.12]);
      } else if (rack.type === 'chainsaw') {
        addMesh(display, new THREE.BoxGeometry(0.22, 0.2, 0.32), makeStdMat('#eab308', { roughness: 0.4, metalness: 0.55 }), [0, 0, -0.14]);
        addMesh(display, new THREE.BoxGeometry(0.06, 0.14, 0.66), makeStdMat('#cbd5e1', { roughness: 0.3, metalness: 0.85, emissive: '#facc15', emissiveIntensity: 0.5 }), [0, 0, 0.3]);
      } else {
        addMesh(display, new THREE.BoxGeometry(0.58, 0.34, 0.38), makeStdMat('#1e3a8a', { roughness: 0.42, metalness: 0.7 }), [0, 0, 0]);
        addMesh(display, new THREE.BoxGeometry(0.48, 0.08, 0.42), beaconMat, [0, 0.1, 0]);
      }

      rackMap.set(rack.id, { group: g, display, beaconMat });
    }
  }

  function buildDungeonScene(dungeon) {
    const theme = dungeon.theme;
    scene.background.set(theme.wallRight || '#090a0f');
    scene.fog.color.set(theme.wallRight || '#090a0f');
    scene.fog.density = 0.017;
    hemiLight.color.set(theme.torchColor || '#fb923c');
    hemiLight.groundColor.set(theme.wallRight || '#11131a');
    hemiLight.intensity = 0.42;

    buildTileWorld(dungeon.tiles, theme, dungeon.torches, { isArmory: false });

    // Brass-bound Chests
    for (const chest of dungeon.chests) {
      const g = new THREE.Group();
      g.position.set(chest.x, 0, chest.y);
      dynamicPropsGroup.add(g);

      const woodMat = makeStdMat(chest.isRelicVault ? '#3b2416' : '#4a2e1b', { roughness: 0.72, metalness: 0.18 });
      const brassMat = makeStdMat(chest.isRelicVault ? '#f59e0b' : '#b45309', {
        roughness: 0.32,
        metalness: 0.82,
        emissive: chest.isRelicVault ? '#d97706' : '#000000',
        emissiveIntensity: chest.isRelicVault ? 0.65 : 0,
      });

      addMesh(g, new THREE.BoxGeometry(0.68, 0.36, 0.48), woodMat, [0, 0.18, 0]);
      addMesh(g, new THREE.BoxGeometry(0.72, 0.08, 0.52), brassMat, [0, 0.08, 0]);
      addMesh(g, new THREE.BoxGeometry(0.72, 0.08, 0.52), brassMat, [0, 0.32, 0]);

      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.36, -0.24);
      g.add(lidPivot);
      addMesh(lidPivot, new THREE.BoxGeometry(0.68, 0.16, 0.48), woodMat, [0, 0.08, 0.24]);
      addMesh(lidPivot, new THREE.BoxGeometry(0.14, 0.18, 0.5), brassMat, [-0.22, 0.08, 0.24]);
      addMesh(lidPivot, new THREE.BoxGeometry(0.14, 0.18, 0.5), brassMat, [0.22, 0.08, 0.24]);

      chestMap.set(chest.id, { group: g, lidPivot, brassMat });
    }

    // E-115 & Vitality Shrines
    for (const shrine of dungeon.shrines) {
      const g = new THREE.Group();
      g.position.set(shrine.x, 0, shrine.y);
      dynamicPropsGroup.add(g);

      const isVitality = shrine.label?.toLowerCase().includes('crimson');
      const crystalHex = isVitality ? '#f43f5e' : '#38bdf8';
      const stoneMat = makeStdMat('#333b48', { roughness: 0.72, metalness: 0.28 });
      const crystalMat = makeStdMat(crystalHex, {
        roughness: 0.18,
        metalness: 0.2,
        emissive: crystalHex,
        emissiveIntensity: 1.75,
      });

      addMesh(g, new THREE.CylinderGeometry(0.32, 0.42, 0.58, 6), stoneMat, [0, 0.29, 0]);
      const crystal = addMesh(g, new THREE.OctahedronGeometry(0.24, 0), crystalMat, [0, 1.02, 0]);
      const aura = addMesh(g, new THREE.RingGeometry(0.42, 0.56, 20), crystalMat, [0, 0.03, 0], [-Math.PI * 0.5, 0, 0]);

      shrineMap.set(shrine.id, { group: g, crystal, aura, crystalMat });
    }
  }

  // -------------------------------------------------------------------------
  // Per-Frame Sync Helpers
  // -------------------------------------------------------------------------

  function syncDecals(decals) {
    if (!decals || decals.length <= renderedDecalCount) return;
    for (let i = renderedDecalCount; i < decals.length; i++) {
      const d = decals[i];
      const splatter = new THREE.Group();
      splatter.position.set(d.x, 0.018 + (i % 7) * 0.0005, d.y);
      const ichorMat = makeStdMat(d.color || '#8c1a1a', {
        roughness: 0.14,
        metalness: 0.18,
        transparent: true,
        opacity: 0.88,
      });
      const r = clamp(safeNum(d.radius, 0.65), 0.35, 1.6);
      const mainDisc = new THREE.Mesh(new THREE.CircleGeometry(r * 0.65, 14), ichorMat);
      mainDisc.rotation.x = -Math.PI * 0.5;
      splatter.add(mainDisc);

      // Organic wet satellite lobes around primary splatter
      const seed = safeNum(d.seed, i * 1.7);
      for (let lobe = 0; lobe < 3; lobe++) {
        const a = seed + lobe * 2.15;
        const distL = r * (0.42 + (lobe % 2) * 0.22);
        const sub = new THREE.Mesh(new THREE.CircleGeometry(r * (0.28 - lobe * 0.04), 10), ichorMat);
        sub.rotation.x = -Math.PI * 0.5;
        sub.position.set(Math.cos(a) * distL, 0.001, Math.sin(a) * distL);
        splatter.add(sub);
      }
      decalGroup.add(splatter);
    }
    renderedDecalCount = decals.length;
  }

  function syncFloorLoot(floorLoot, time) {
    const activeIds = new Set();
    for (const drop of floorLoot || []) {
      activeIds.add(drop.id);
      let entry = lootMap.get(drop.id);
      if (!entry) {
        const rarity = RARITY_TIERS[drop.item?.rarity] || RARITY_TIERS.common;
        const g = new THREE.Group();
        const beamMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(rarity.color),
          transparent: true,
          opacity: drop.item?.rarity === 'relic' ? 0.42 : 0.26,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const orbMat = makeStdMat(rarity.glow || rarity.color, {
          roughness: 0.2,
          metalness: 0.4,
          emissive: rarity.color,
          emissiveIntensity: 1.8,
        });
        const orb = addMesh(g, new THREE.OctahedronGeometry(0.18, 0), orbMat, [0, 0.32, 0]);
        const beamH = drop.item?.rarity === 'relic' ? 3.2 : 2.0;
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, beamH, 8, 1, true), beamMat);
        beam.position.y = beamH * 0.5;
        g.add(beam);
        dynamicPropsGroup.add(g);
        entry = { group: g, orb };
        lootMap.set(drop.id, entry);
      }
      entry.group.position.set(drop.x, 0, drop.y);
      entry.orb.position.y = 0.32 + Math.sin(drop.bobPhase + time) * 0.1;
      entry.orb.rotation.y = time * 2.2;
    }

    for (const [id, entry] of lootMap.entries()) {
      if (!activeIds.has(id)) {
        dynamicPropsGroup.remove(entry.group);
        disposeObject3D(entry.group);
        lootMap.delete(id);
      }
    }
  }

  function syncEnemies(enemies, time) {
    const activeIds = new Set();
    for (const enemy of enemies || []) {
      activeIds.add(enemy.id);
      let rig = enemyRigMap.get(enemy.id);
      if (!rig) {
        rig = createMedievalDemonRig(enemy);
        entityGroup.add(rig);
        enemyRigMap.set(enemy.id, rig);
      }
      rig.position.set(enemy.x, 0, enemy.y);
      animateMedievalDemonRig(rig, enemy, time);
    }

    for (const [id, rig] of enemyRigMap.entries()) {
      if (!activeIds.has(id)) {
        entityGroup.remove(rig);
        disposeObject3D(rig);
        enemyRigMap.delete(id);
      }
    }
  }

  function rebuildCombatFx(state) {
    clearGroup(fxGroup);

    // 3D Projectiles (Scattergun, Plasma Rifle, Micro-Rocket, Enemy Orbs)
    for (const p of state.projectiles || []) {
      const yaw = engineAngleToThreeYaw(Math.atan2(p.vy || 0, p.vx || 1));
      const color = p.color || '#38bdf8';
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color) });

      if (p.skillId === 'plasma_rifle') {
        const bolt = new THREE.Mesh(fxBoltGeo, mat);
        bolt.position.set(p.x, 0.72, p.y);
        bolt.rotation.set(Math.PI * 0.5, 0, -yaw);
        fxGroup.add(bolt);
      } else if (p.skillId === 'micro_rocket') {
        const rocket = new THREE.Mesh(fxRocketGeo, mat);
        rocket.position.set(p.x, 0.72, p.y);
        rocket.rotation.set(Math.PI * 0.5, 0, -yaw);
        fxGroup.add(rocket);
      } else {
        const orb = new THREE.Mesh(fxSphereGeo, mat);
        const r = clamp(safeNum(p.radius, 0.22) * 0.78, 0.11, 0.3);
        orb.position.set(p.x, 0.72, p.y);
        orb.scale.setScalar(r);
        fxGroup.add(orb);
      }
    }

    // 3D Transient Combat VFX (Chainsaw Cleave Arcs, E-115 Chain Lightning, Explosions, Rings)
    for (const fx of state.effects || []) {
      const frac = clamp(safeNum(fx.age, 0) / Math.max(0.01, safeNum(fx.duration, 0.25)), 0, 1);
      const alpha = 1 - frac;

      if (fx.type === 'chainsaw_arc') {
        const outerR = safeNum(fx.radius, 2.4);
        const innerR = outerR * 0.42;
        const arcGeo = new THREE.RingGeometry(innerR, outerR, 18, 1, -1.05, 2.1);
        const arcMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(fx.color || '#facc15'),
          transparent: true,
          opacity: alpha * 0.82,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const arc = new THREE.Mesh(arcGeo, arcMat);
        arc.position.set(fx.x, 0.78, fx.y);
        arc.rotation.x = -Math.PI * 0.5;
        arc.rotation.z = -safeNum(fx.angle, 0) + (frac - 0.5) * 0.65;
        fxGroup.add(arc);
      } else if (fx.type === 'arc_chain' && Array.isArray(fx.points) && fx.points.length >= 2) {
        const pts = [];
        for (let i = 0; i < fx.points.length - 1; i++) {
          const a = fx.points[i];
          const b = fx.points[i + 1];
          const segs = 5;
          for (let s = 0; s <= segs; s++) {
            const u = s / segs;
            const jitter = s === 0 || s === segs ? 0 : Math.sin(u * 19 + i * 7 + state.time * 40) * 0.22;
            pts.push(
              new THREE.Vector3(
                a.x + (b.x - a.x) * u + jitter,
                0.8 + Math.abs(jitter) * 0.7,
                a.y + (b.y - a.y) * u - jitter
              )
            );
          }
        }
        const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const lineMat = new THREE.LineBasicMaterial({
          color: new THREE.Color(fx.accent || '#67e8f9'),
          transparent: true,
          opacity: alpha,
        });
        fxGroup.add(new THREE.Line(lineGeo, lineMat));

        // Glowing core orbs at each lightning chain node
        const nodeMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(fx.color || '#a855f7'),
          transparent: true,
          opacity: alpha * 0.9,
        });
        for (const p of fx.points) {
          const node = new THREE.Mesh(fxSphereGeo, nodeMat);
          node.position.set(p.x, 0.8, p.y);
          node.scale.setScalar(0.24 * alpha + 0.08);
          fxGroup.add(node);
        }
      } else {
        // Expanding shockwave ring + burst sphere (explosion, death_burst, spark_burst, level_ring, equip_flash, muzzle_flash)
        const rad = safeNum(fx.radius, 1.0) * (0.35 + frac * 0.85);
        const ringMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(fx.color || '#fb923c'),
          transparent: true,
          opacity: alpha * 0.78,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const ring = new THREE.Mesh(fxRingGeo, ringMat);
        ring.position.set(fx.x, 0.14, fx.y);
        ring.rotation.x = -Math.PI * 0.5;
        ring.scale.setScalar(rad);
        fxGroup.add(ring);

        if (fx.type === 'explosion' || fx.type === 'death_burst' || fx.type === 'muzzle_flash') {
          const burst = new THREE.Mesh(fxSphereGeo, ringMat);
          burst.position.set(fx.x, 0.55, fx.y);
          burst.scale.setScalar(rad * 0.45 * alpha);
          fxGroup.add(burst);
        }
      }
    }
  }

  function updateBrazierLights(torches, focusX, focusZ, time) {
    if (!torches || torches.length === 0) {
      for (const pl of brazierLights) pl.visible = false;
      return;
    }

    // Pick closest torches to the player for dynamic flickering pools
    const ranked = torches
      .map((t, idx) => ({
        t,
        idx,
        d2: (t.x - focusX) * (t.x - focusX) + (t.y - focusZ) * (t.y - focusZ),
      }))
      .sort((a, b) => a.d2 - b.d2);

    for (let i = 0; i < BRAZIER_LIGHT_COUNT; i++) {
      const pl = brazierLights[i];
      const item = ranked[i];
      if (!item || item.d2 > 225) {
        pl.visible = false;
        continue;
      }
      const flicker = 0.86 + Math.sin(time * 9.5 + item.idx * 2.3) * 0.1 + Math.cos(time * 16.2 + item.idx) * 0.06;
      pl.visible = true;
      pl.color.set(item.t.color || '#fb923c');
      pl.position.set(item.t.x, 1.35, item.t.y);
      pl.distance = Math.max(6, safeNum(item.t.radius, 5) * 1.9);
      pl.intensity = 10.5 * flicker;
    }
  }

  // -------------------------------------------------------------------------
  // Main Render Tick
  // -------------------------------------------------------------------------

  function render(state) {
    if (!state) return;
    const time = safeNum(state.time, 0);
    const stageKey = `${state.stage}:${state.floorNum}:${state.seed}`;

    if (stageKey !== builtStageKey) {
      resetDynamicCaches();
      if (state.stage === 'cutscene_landing') {
        buildLandingCutsceneScene();
      } else if (state.stage === 'armory_hallway' && state.armory) {
        buildArmoryScene(state.armory);
      } else if (state.stage === 'dungeon' && state.dungeon) {
        buildDungeonScene(state.dungeon);
      }
      builtStageKey = stageKey;
    }

    // Sync Marine Tier Visuals whenever visualLoadout changes
    const vl = state.player?.visualLoadout || {};
    const loadoutSig = `${vl.armorTier}:${vl.helmetTier}:${vl.chainsawTier}:${vl.rangedTier}:${vl.hasArmor}:${vl.hasHelmet}:${vl.hasChainsaw}:${vl.hasRanged}:${vl.highestTier}`;
    if (loadoutSig !== lastLoadoutSig) {
      applyMarineTierVisuals(marineRig, vl);
      lastLoadoutSig = loadoutSig;
    }

    let focusX = safeNum(state.player?.x, 5);
    let focusZ = safeNum(state.player?.y, 5);

    if (state.stage === 'cutscene_landing' && cutsceneRefs) {
      const cs = state.cutscene || {};
      const alt = safeNum(cs.craftAltitude, 0);
      cutsceneRefs.craft.position.y = 0.22 + alt;
      cutsceneRefs.rampPivot.rotation.z = -0.58 * clamp(safeNum(cs.rampProgress, 0), 0, 1);
      cutsceneRefs.thrusterMat.emissiveIntensity = alt > 0.2 ? 2.4 + Math.sin(time * 24) * 0.4 : 0.35;

      const walkProg = clamp(safeNum(cs.pilotWalkProgress, 0), 0, 1);
      marineRig.visible = walkProg > 0.01;
      if (marineRig.visible) {
        const px = 6.9 + walkProg * 4.4;
        const pz = 5.0;
        const py = Math.max(0, (1 - Math.min(1, walkProg * 2.4)) * 0.45);
        marineRig.position.set(px, py, pz);
        animateSpaceMarineRig(
          marineRig,
          { ...state.player, facing: 0, aimAngle: 0, vx: 2.8, vy: 0, walkPhase: time * 9.5, alive: true },
          time
        );
      }
      focusX = 6.6 + walkProg * 1.4;
      focusZ = 5.0;
      updateBrazierLights([], focusX, focusZ, time);
    } else {
      marineRig.visible = true;
      marineRig.position.set(focusX, 0, focusZ);
      animateSpaceMarineRig(marineRig, state.player, time);

      if (state.stage === 'armory_hallway' && state.armory) {
        for (const rack of state.armory.racks) {
          const entry = rackMap.get(rack.id);
          if (!entry) continue;
          entry.display.visible = !rack.collected;
          entry.display.rotation.y = time * 1.4;
          entry.display.position.y = 0.72 + Math.sin(time * 3.0) * 0.08;
          entry.beaconMat.emissiveIntensity = rack.collected ? 0.15 : 1.5;
        }
        updateBrazierLights(state.armory.torches, focusX, focusZ, time);
      } else if (state.stage === 'dungeon' && state.dungeon) {
        syncEnemies(state.dungeon.enemies, time);
        syncDecals(state.dungeon.decals);
        syncFloorLoot(state.dungeon.floorLoot, time);

        for (const chest of state.dungeon.chests) {
          const entry = chestMap.get(chest.id);
          if (!entry) continue;
          entry.lidPivot.rotation.x = chest.opened ? -1.45 : 0;
          if (chest.opened) entry.brassMat.emissiveIntensity = 0.05;
        }

        for (const shrine of state.dungeon.shrines) {
          const entry = shrineMap.get(shrine.id);
          if (!entry) continue;
          entry.crystal.visible = !shrine.used;
          entry.aura.visible = !shrine.used;
          entry.crystal.rotation.y = time * 2.0;
          entry.crystal.position.y = 1.02 + Math.sin(time * 3.2) * 0.1;
        }

        updateBrazierLights(state.dungeon.torches, focusX, focusZ, time);
      }
    }

    // Animate flickering brazier flames and glowing lava/E-115 floor vents
    for (const bf of brazierFlames) {
      const s = 0.84 + Math.sin(time * 13 + bf.phase) * 0.18;
      bf.mesh.scale.set(1, s, 1);
      bf.mesh.rotation.y = time * 2.5 + bf.phase;
    }
    const ventPulse = 1.35 + Math.sin(time * 3.4) * 0.28;
    for (const vm of ventMats) {
      vm.emissiveIntensity = ventPulse;
    }

    // Rebuild 3D Combat VFX
    rebuildCombatFx(state);

    // Smooth camera tracking + screen shake + dynamic Marine Light Radius
    camTarget.x += (focusX - camTarget.x) * 0.18;
    camTarget.z += (focusZ - camTarget.z) * 0.18;
    const shake = safeNum(state.screenShake, 0);
    const sx = shake > 0.005 ? Math.sin(time * 57) * shake * 0.55 : 0;
    const sz = shake > 0.005 ? Math.cos(time * 63) * shake * 0.55 : 0;

    camera.position.set(camTarget.x + ISO_CAM_DIST + sx, ISO_CAM_HEIGHT, camTarget.z + ISO_CAM_DIST + sz);
    camera.lookAt(camTarget.x + sx, 0, camTarget.z + sz);

    dirLight.position.set(camTarget.x + 12, 24, camTarget.z + 9);
    dirLight.target.position.set(camTarget.x, 0, camTarget.z);
    dirLight.target.updateMatrixWorld();

    const lightFlicker = 0.94 + Math.sin(time * 7.5) * 0.06;
    playerLight.position.set(focusX, 2.55, focusZ);
    playerLight.color.set(vl.highestTier >= 4 ? '#fde047' : '#fb923c');
    playerLight.intensity = (renderMode === 'd2_retro' ? 21.0 : 17.5) * lightFlicker;

    // Pass 1: Render 3D scene to offscreen target
    renderer.setRenderTarget(renderTarget);
    renderer.clear();
    renderer.render(scene, camera);

    // Pass 2: Fullscreen post-pass (Smooth PBR bloom/grade OR D2 Retro 4x4 Bayer dithering)
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCamera);
  }

  // -------------------------------------------------------------------------
  // Raycast Pointer Picking & Screen Projection Helpers
  // -------------------------------------------------------------------------

  const raycaster = new THREE.Raycaster();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const ndcVec = new THREE.Vector2();
  const hitVec = new THREE.Vector3();
  const projVec = new THREE.Vector3();

  function screenToWorld(clientX, clientY) {
    if (!canvas || !canvas.getBoundingClientRect) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    ndcVec.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndcVec.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndcVec, camera);
    const hit = raycaster.ray.intersectPlane(floorPlane, hitVec);
    if (!hit) return null;
    return { x: hit.x, y: hit.z };
  }

  function projectWorldToScreen(wx, wy, elevation = 0) {
    projVec.set(wx, elevation, wy).project(camera);
    return {
      x: (projVec.x * 0.5 + 0.5) * viewportW,
      y: (-projVec.y * 0.5 + 0.5) * viewportH,
      visible: projVec.z >= -1 && projVec.z <= 1,
    };
  }

  function dispose() {
    resetDynamicCaches();
    entityGroup.remove(marineRig);
    disposeObject3D(marineRig);
    if (renderTarget) renderTarget.dispose();
    postQuad.geometry.dispose();
    postMaterial.dispose();
    fxSphereGeo.dispose();
    fxRingGeo.dispose();
    fxBoltGeo.dispose();
    fxRocketGeo.dispose();
    renderer.dispose();
  }

  resize(viewportW, viewportH);

  return {
    scene,
    camera,
    renderer,
    marineRig,
    render,
    resize,
    setRenderMode,
    getRenderMode,
    screenToWorld,
    projectWorldToScreen,
    dispose,
  };
}
