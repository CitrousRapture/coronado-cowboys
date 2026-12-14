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
import {
  buildFloorArchitectureLayout,
  getFloorArchProfile,
} from './abyssArpgGothicArch.js';
import {
  GORE_DECAL_CAP,
  createDismemberSystem,
  resetDismemberFloor,
  computeCutPlane,
  createBisectionPieces,
  shatterDestructibleProp,
  shouldAutoTriggerKillCam,
  triggerKillCam as triggerDismemberKillCam,
  setManualZoom as setDismemberManualZoom,
  toggleKillCamEnabled,
  stepDismemberSystem,
  getGoreTelemetry as getDismemberGoreTelemetry,
} from './abyssArpgDismember.js';
import {
  TNL_WISPY_DEFAULTS,
  TNL_WISPY_PRESETS,
  resolveTnLWispyParams,
  computePositionBounds,
  computeAutoWispWeights,
  createVelocityWhipState,
  computeVelocityWhipState,
  buildTnLWispyGlslChunks,
} from './abyssArpgTnLWispy.js';

export {
  TNL_WISPY_DEFAULTS,
  TNL_WISPY_PRESETS,
  resolveTnLWispyParams,
  createVelocityWhipState,
  computeVelocityWhipState,
};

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

  // Chainsaw Whirlwind (360-degree extended-arm saw spin) vs. standard frontal Chainsaw Cleave
  const isWhirlwind =
    alive &&
    (Boolean(p.whirlwindActive) || attackType === 'chainsaw_whirlwind');
  const isChainsaw =
    alive &&
    !isWhirlwind &&
    ((attackAnim > 0 && attackType === 'chainsaw') || chainsawSwingTimer > 0);
  const swingStrength = isChainsaw
    ? Math.max(attackAnim, clamp(chainsawSwingTimer / 0.24, 0, 1))
    : 0;

  if (isWhirlwind) {
    // Hold the Ripper Chainsaw straight out horizontally at full arm reach while spinning
    const spinPulse = Math.sin(t * 26);
    rightArmPitch = -1.52 + spinPulse * 0.05;
    rightArmYaw = 0.88;
    leftArmPitch = -1.16 - spinPulse * 0.06;
    torsoYaw = 0.62;
    torsoLean = 0.26;
    bobY = 0.05 + Math.abs(spinPulse) * 0.03;
    leftThighPitch = -0.26 + Math.sin(walkPhase * 1.4) * 0.24;
    rightThighPitch = 0.26 - Math.sin(walkPhase * 1.4) * 0.24;
    leftShinPitch = 0.34;
    rightShinPitch = 0.34;
  } else if (swingStrength > 0) {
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
    !isWhirlwind &&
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
    (chainsawRevPhase + t * (isWhirlwind ? 54 : swingStrength > 0 ? 32 : 10)) * aliveWeight;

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
    isWhirlwind,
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
// GLB Character Rig Override & Bone Socket Mount System
// ---------------------------------------------------------------------------

export const STANDARD_RIG_SOCKETS = [
  'hand_R',
  'hand_L',
  'head',
  'shoulders',
  'back_wings',
  'chest_core',
];

export const MIXAMO_SOCKET_ALIASES = {
  hand_R: ['hand_R', 'mixamorigRightHand', 'RightHand', 'Right_Hand', 'hand.R'],
  hand_L: ['hand_L', 'mixamorigLeftHand', 'LeftHand', 'Left_Hand', 'hand.L'],
  head: ['head', 'mixamorigHead', 'Head'],
  shoulders: ['shoulders', 'mixamorigSpine2', 'Spine2', 'mixamorigRightShoulder', 'UpperChest'],
  back_wings: ['back_wings', 'mixamorigSpine2', 'mixamorigSpine1', 'Spine2', 'Spine1'],
  chest_core: ['chest_core', 'mixamorigSpine1', 'mixamorigSpine', 'Spine1', 'Spine'],
};

const MIXAMO_BONE_ALIASES = {
  hips: ['mixamorigHips', 'mixamorig:Hips', 'Hips', 'pelvis', 'tripo::Root'],
  spine: ['mixamorigSpine', 'mixamorig:Spine', 'Spine', 'tripo::Spine_0'],
  spine1: ['mixamorigSpine1', 'mixamorig:Spine1', 'Spine1', 'tripo::Spine_1'],
  spine2: ['mixamorigSpine2', 'mixamorig:Spine2', 'Spine2', 'UpperChest', 'tripo::Spine_2'],
  neck: ['mixamorigNeck', 'mixamorig:Neck', 'Neck', 'tripo::Spine_3'],
  head: ['mixamorigHead', 'mixamorig:Head', 'Head', 'tripo::Head_0', 'tripo::Head_1'],
  leftUpLeg: ['mixamorigLeftUpLeg', 'mixamorig:LeftUpLeg', 'LeftUpLeg', 'Left_UpLeg', 'thigh.L', 'tripo::1_Left_Limb_0'],
  rightUpLeg: ['mixamorigRightUpLeg', 'mixamorig:RightUpLeg', 'RightUpLeg', 'Right_UpLeg', 'thigh.R', 'tripo::1_Right_Limb_0'],
  leftLeg: ['mixamorigLeftLeg', 'mixamorig:LeftLeg', 'LeftLeg', 'Left_Leg', 'shin.L', 'tripo::1_Left_Limb_1'],
  rightLeg: ['mixamorigRightLeg', 'mixamorig:RightLeg', 'RightLeg', 'Right_Leg', 'shin.R', 'tripo::1_Right_Limb_1'],
  leftArm: ['mixamorigLeftArm', 'mixamorig:LeftArm', 'LeftArm', 'Left_Arm', 'upper_arm.L', 'tripo::0_Left_Limb_0'],
  rightArm: ['mixamorigRightArm', 'mixamorig:RightArm', 'RightArm', 'Right_Arm', 'upper_arm.R', 'tripo::0_Right_Limb_0'],
  leftForeArm: ['mixamorigLeftForeArm', 'mixamorig:LeftForeArm', 'LeftForeArm', 'Left_ForeArm', 'forearm.L', 'tripo::0_Left_Limb_1'],
  rightForeArm: ['mixamorigRightForeArm', 'mixamorig:RightForeArm', 'RightForeArm', 'Right_ForeArm', 'forearm.R', 'tripo::0_Right_Limb_1'],
  leftHand: ['mixamorigLeftHand', 'mixamorig:LeftHand', 'LeftHand', 'Left_Hand', 'hand.L'],
  rightHand: ['mixamorigRightHand', 'mixamorig:RightHand', 'RightHand', 'Right_Hand', 'hand.R'],
  tail0: ['tripo::Tail_0', 'Tail1', 'Tail_0', 'tail_0'],
  tail1: ['tripo::Tail_1', 'Tail2', 'Tail_1', 'tail_1'],
  tail2: ['tripo::Tail_2', 'Tail3', 'Tail_2', 'tail_2'],
  tail3: ['tripo::Tail_3', 'Tail4', 'Tail_3', 'tail_3'],
};

const glbRigOverrideRegistry = new Map();

export function registerGlbRigOverride(rigId, factoryFn) {
  if (typeof rigId !== 'string' || !rigId.trim()) {
    throw new TypeError('registerGlbRigOverride requires a non-empty string rigId');
  }
  if (typeof factoryFn !== 'function') {
    throw new TypeError('registerGlbRigOverride requires a factory function');
  }
  const cleanId = rigId.trim();
  glbRigOverrideRegistry.set(cleanId, factoryFn);
  return cleanId;
}

export function clearGlbRigOverride(rigId) {
  if (rigId === undefined || rigId === null) {
    glbRigOverrideRegistry.clear();
    return;
  }
  if (typeof rigId === 'string') {
    glbRigOverrideRegistry.delete(rigId.trim());
  }
}

export function getRegisteredGlbRigIds() {
  return Array.from(glbRigOverrideRegistry.keys());
}

const glbPropOverrideRegistry = new Map();

export function registerGlbPropOverride(propId, factoryFn) {
  if (typeof propId !== 'string' || !propId.trim()) {
    throw new TypeError('registerGlbPropOverride requires a non-empty string propId');
  }
  if (typeof factoryFn !== 'function') {
    throw new TypeError('registerGlbPropOverride requires a factory function');
  }
  const cleanId = propId.trim();
  glbPropOverrideRegistry.set(cleanId, factoryFn);
  return cleanId;
}

export function clearGlbPropOverride(propId) {
  if (propId === undefined || propId === null) {
    glbPropOverrideRegistry.clear();
    return;
  }
  if (typeof propId === 'string') {
    glbPropOverrideRegistry.delete(propId.trim());
  }
}

export function getRegisteredGlbPropIds() {
  return Array.from(glbPropOverrideRegistry.keys());
}

const arpgPbrTextureRegistry = new Map();

export function registerArpgPbrTextureSet(setId, maps) {
  if (typeof setId !== 'string' || !setId.trim() || !maps || typeof maps !== 'object') return null;
  const cleanId = setId.trim();
  arpgPbrTextureRegistry.set(cleanId, maps);
  return cleanId;
}

export function getArpgPbrTextureSet(setId) {
  return arpgPbrTextureRegistry.get(setId) || null;
}

export function getRegisteredPbrTextureIds() {
  return Array.from(arpgPbrTextureRegistry.keys());
}

function resolveFloorPbrSetIds(floorNum, isArmory = false) {
  if (isArmory) {
    return { floor: 'catacomb_flagstone', wall: 'gothic_ashlar_wall', iron: 'gothic_iron_grate' };
  }
  const f = Math.max(1, Math.min(5, Math.floor(floorNum || 1)));
  if (f === 1) return { floor: 'catacomb_flagstone', wall: 'gothic_ashlar_wall', iron: 'gothic_iron_grate' };
  if (f === 2) return { floor: 'volcanic_basalt_floor', wall: 'gothic_ashlar_wall', iron: 'gothic_iron_grate' };
  if (f === 3) return { floor: 'catacomb_flagstone', wall: 'ossuary_wall', iron: 'gothic_iron_grate' };
  if (f === 4) return { floor: 'volcanic_basalt_floor', wall: 'obsidian_inferno', iron: 'gothic_iron_grate' };
  return { floor: 'volcanic_basalt_floor', wall: 'obsidian_inferno', iron: 'gothic_iron_grate' };
}

function applyPbrMapsToMaterial(mat, pbrSet, { repeatX = 1, repeatY = 1, normalScale = 1.0 } = {}) {
  if (!mat || !pbrSet) return false;
  const configureTex = (tex) => {
    if (!tex) return null;
    if (repeatX === 1 && repeatY === 1) return tex;
    const cloned = tex.clone();
    cloned.wrapS = THREE.RepeatWrapping;
    cloned.wrapT = THREE.RepeatWrapping;
    cloned.repeat.set(repeatX, repeatY);
    cloned.needsUpdate = true;
    return cloned;
  };
  if (pbrSet.map) {
    mat.map = configureTex(pbrSet.map);
    mat.userData.sharedTexture = repeatX === 1 && repeatY === 1;
  }
  if (pbrSet.normalMap) {
    mat.normalMap = configureTex(pbrSet.normalMap);
    mat.normalScale = new THREE.Vector2(normalScale, normalScale);
  }
  if (pbrSet.roughnessMap) {
    mat.roughnessMap = configureTex(pbrSet.roughnessMap);
  }
  mat.needsUpdate = true;
  return true;
}

function createSocketAnchor(parent, name, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const anchor = new THREE.Group();
  anchor.name = name;
  anchor.position.set(pos[0], pos[1], pos[2]);
  anchor.rotation.set(rot[0], rot[1], rot[2]);
  anchor.userData.isRigSocket = true;
  parent.add(anchor);
  return anchor;
}

function normalizeBoneToken(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/^mixamorig\d*:?/i, 'mixamorig')
    .replace(/[:\s]/g, '');
}

function findObjectByAliases(searchRoot, aliases) {
  if (!searchRoot || typeof searchRoot.getObjectByName !== 'function') return null;
  for (const alias of aliases) {
    const exact = searchRoot.getObjectByName(alias);
    if (exact) return exact;
  }

  // Case-insensitive and colon/prefix-normalized lookup (e.g. mixamorig:RightHand)
  const normalizedAliases = aliases.map((a) => normalizeBoneToken(a));
  const lowerAliases = aliases.map((a) => String(a).toLowerCase());
  let exactCiMatch = null;
  let substringMatch = null;

  if (typeof searchRoot.traverse === 'function') {
    searchRoot.traverse((obj) => {
      if (exactCiMatch || !obj || !obj.name) return;
      const lower = obj.name.toLowerCase();
      const norm = normalizeBoneToken(obj.name);
      for (let i = 0; i < aliases.length; i++) {
        if (lower === lowerAliases[i] || norm === normalizedAliases[i]) {
          exactCiMatch = obj;
          return;
        }
      }
      if (!substringMatch && (obj.isBone || lower.includes('mixamorig') || obj.userData?.isRigSocket)) {
        for (let i = 0; i < aliases.length; i++) {
          const tok = normalizedAliases[i];
          if (tok.length >= 4 && norm.includes(tok)) {
            substringMatch = obj;
            break;
          }
        }
      }
    });
  }

  return exactCiMatch || substringMatch || null;
}

function resolveSocketAnchor(rigOrGroup, cleanName) {
  if (!rigOrGroup || typeof rigOrGroup !== 'object') return null;

  // 1) Explicit socket maps first (rig.sockets, rig.userData.sockets, rig.root.userData.sockets)
  const explicit =
    rigOrGroup.sockets?.[cleanName] ||
    rigOrGroup.userData?.sockets?.[cleanName] ||
    rigOrGroup.root?.userData?.sockets?.[cleanName] ||
    null;
  if (explicit && typeof explicit.add === 'function') return explicit;

  // 2) Three.js hierarchy lookup across standard + Mixamo socket aliases
  const searchRoot =
    rigOrGroup instanceof THREE.Object3D
      ? rigOrGroup
      : rigOrGroup.root instanceof THREE.Object3D
        ? rigOrGroup.root
        : null;
  if (!searchRoot) return null;

  const aliases = MIXAMO_SOCKET_ALIASES[cleanName]
    ? [cleanName, ...MIXAMO_SOCKET_ALIASES[cleanName].filter((a) => a !== cleanName)]
    : [cleanName];
  return findObjectByAliases(searchRoot, aliases);
}

function discoverRigSockets(root) {
  const sockets =
    root.userData && root.userData.sockets && typeof root.userData.sockets === 'object'
      ? { ...root.userData.sockets }
      : {};
  if (typeof root.getObjectByName === 'function') {
    for (const socketName of STANDARD_RIG_SOCKETS) {
      if (!sockets[socketName]) {
        const aliases = MIXAMO_SOCKET_ALIASES[socketName] || [socketName];
        const found = findObjectByAliases(root, aliases);
        if (found) sockets[socketName] = found;
      }
    }
  }
  return sockets;
}

export function attachGearToSocket(rigOrGroup, socketName, gearMesh) {
  if (!rigOrGroup || typeof rigOrGroup !== 'object') {
    return { attached: false, reason: 'invalid_rig' };
  }
  if (typeof socketName !== 'string' || !socketName.trim()) {
    return { attached: false, reason: 'invalid_socket_name' };
  }
  if (!(gearMesh instanceof THREE.Object3D)) {
    return { attached: false, reason: 'invalid_gear_mesh' };
  }

  const cleanName = socketName.trim();
  const socket = resolveSocketAnchor(rigOrGroup, cleanName);
  if (!socket || typeof socket.add !== 'function') {
    return { attached: false, reason: `socket_not_found:${cleanName}` };
  }

  socket.add(gearMesh);
  return {
    attached: true,
    socketName: cleanName,
    parentName: socket.name || cleanName,
  };
}

// ---------------------------------------------------------------------------
// Procedural Mixamo Skeleton Animator (Character-Space Quaternion Delta Solver)
// ---------------------------------------------------------------------------

const _mixRootQ = new THREE.Quaternion();
const _mixInvRootQ = new THREE.Quaternion();
const _mixParentQ = new THREE.Quaternion();
const _mixDeltaQ = new THREE.Quaternion();
const _mixEuler = new THREE.Euler(0, 0, 0, 'YXZ');

function detectMixamoBones(root) {
  if (!root || typeof root.getObjectByName !== 'function') return { bones: {}, rest: {}, count: 0 };
  if (root.userData?.mixamoBones && root.userData?.mixamoRestPose) {
    return {
      bones: root.userData.mixamoBones,
      rest: root.userData.mixamoRestPose,
      count: root.userData.mixamoBoneCount || 0,
    };
  }

  // Capture exact bind-pose quaternions in character-root space (+Z forward, +Y up, +X left)
  root.updateMatrixWorld(true);
  root.getWorldQuaternion(_mixRootQ);
  _mixInvRootQ.copy(_mixRootQ).invert();

  const bones = {};
  const rest = {};
  let count = 0;
  for (const [key, aliases] of Object.entries(MIXAMO_BONE_ALIASES)) {
    const found = findObjectByAliases(root, aliases);
    if (found) {
      const parentCharQuat = new THREE.Quaternion();
      if (found.parent) {
        found.parent.getWorldQuaternion(_mixParentQ);
        parentCharQuat.copy(_mixInvRootQ).multiply(_mixParentQ);
      }
      const invParentCharQuat = parentCharQuat.clone().invert();
      bones[key] = found;
      rest[key] = {
        rx: safeNum(found.rotation?.x, 0),
        ry: safeNum(found.rotation?.y, 0),
        rz: safeNum(found.rotation?.z, 0),
        py: safeNum(found.position?.y, 0),
        restQuat: found.quaternion.clone(),
        parentCharQuat,
        invParentCharQuat,
      };
      count += 1;
    }
  }

  root.userData = root.userData || {};
  root.userData.mixamoBones = bones;
  root.userData.mixamoRestPose = rest;
  root.userData.mixamoBoneCount = count;
  return { bones, rest, count };
}

/**
 * Apply a character-space delta rotation (pitchX around +X left, yawY around +Y up,
 * rollZ around +Z forward) cleanly onto a Mixamo bone regardless of its bind-pose axes:
 *   qLocal = invParentCharQuat * qDeltaChar * parentCharQuat * restQuat
 */
function applyCharSpaceBoneDelta(bone, r, pitchX = 0, yawY = 0, rollZ = 0) {
  if (!bone || !r) return;
  if (!r.restQuat || !r.parentCharQuat || !r.invParentCharQuat) {
    bone.rotation.set(r.rx + pitchX, r.ry + yawY, r.rz + rollZ);
    return;
  }
  _mixEuler.set(pitchX, yawY, rollZ, 'YXZ');
  _mixDeltaQ.setFromEuler(_mixEuler);
  bone.quaternion
    .copy(r.invParentCharQuat)
    .multiply(_mixDeltaQ)
    .multiply(r.parentCharQuat)
    .multiply(r.restQuat);
}

export function animateMixamoGlbRig(rig, entity, time = 0) {
  const root = rig instanceof THREE.Object3D ? rig : rig?.root;
  if (!root || typeof root !== 'object') return null;

  const { bones, rest, count } = detectMixamoBones(root);
  const e = entity || {};
  const t = safeNum(time, 0);
  const alive = e.alive !== false;
  const deathAnim = clamp(safeNum(e.deathAnim, alive ? 0 : 1), 0, 1);
  const deathEase = alive && deathAnim <= 0 ? 0 : 1 - Math.pow(1 - deathAnim, 2);
  const aliveWeight = Math.max(0, 1 - deathEase);

  const vx = safeNum(e.vx, 0);
  const vy = safeNum(e.vy, 0);
  const speed = Math.hypot(vx, vy);
  const walkPhase = safeNum(e.walkPhase, safeNum(e.stridePhase, 0));
  const hasExplicitWalk = Math.abs(walkPhase) > 1e-4;
  const strideAmp = alive
    ? speed > 0.05
      ? clamp(speed / 3.4, 0.25, 1.0)
      : hasExplicitWalk
        ? 0.65
        : 0
    : 0;

  const attackAnim = clamp(safeNum(e.attackAnim, 0), 0, 1);
  const attackType = typeof e.attackType === 'string' ? e.attackType : 'none';
  const isHero = Boolean(e.visualLoadout || e.equipped || root.userData?.isHeroMarine);
  const hasWeaponInHand = isHero
    ? Boolean(e.visualLoadout?.hasChainsaw || e.visualLoadout?.hasRanged || e.equipped?.chainsaw)
    : true;
  const isWhirlwind =
    alive && (Boolean(e.whirlwindActive) || attackType === 'chainsaw_whirlwind');
  const isChainsawCleave =
    alive && !isWhirlwind && attackAnim > 0 && attackType === 'chainsaw';
  const isRangedFire =
    alive &&
    !isWhirlwind &&
    !isChainsawCleave &&
    ((attackAnim > 0 && attackType !== 'none') || safeNum(e.rangedPoseTimer, 0) > 0);

  const atkWave = attackAnim > 0 ? Math.sin((1 - attackAnim) * Math.PI) : 0;
  const windup = attackAnim > 0.58 ? (attackAnim - 0.58) / 0.42 : 0;
  const cleave = attackAnim > 0 && attackAnim <= 0.58 ? Math.sin((attackAnim / 0.58) * Math.PI) : 0;
  const stagger = clamp(
    Math.max(safeNum(e.staggerTimer, 0) * 3.0, safeNum(e.hitFlash, 0) * 3.2),
    0,
    1
  ) * aliveWeight;

  // Character-space axes (+X left, +Y up, +Z forward):
  //   negative pitchX swings hanging limbs FORWARD (+Z)
  //   positive pitchX swings hanging limbs BACKWARD (-Z) (natural knee bend!)
  //   negative rollZ raises right arm OUTWARD to right (-X); positive rollZ tucks right arm INWARD
  //   positive rollZ raises left arm OUTWARD to left (+X); negative rollZ tucks left arm INWARD
  const breath = Math.sin(t * 2.6) * 0.025 * aliveWeight;
  let leftLegPitch = Math.sin(walkPhase) * 0.52 * strideAmp * aliveWeight;
  let rightLegPitch = -leftLegPitch;
  let leftKneeBend = Math.max(0, Math.cos(walkPhase)) * 0.56 * strideAmp * aliveWeight;
  let rightKneeBend = Math.max(0, -Math.cos(walkPhase)) * 0.56 * strideAmp * aliveWeight;

  let torsoLean = (0.05 + strideAmp * 0.1 + cleave * 0.22 - windup * 0.12 - stagger * 0.24 + breath) * aliveWeight;
  let torsoTwist = (Math.sin(walkPhase) * 0.1 * strideAmp + cleave * 0.42 - windup * 0.28) * aliveWeight;
  let bobY = (Math.abs(Math.sin(walkPhase)) * 0.04 * strideAmp + Math.sin(t * 2.6) * 0.008) * aliveWeight;

  let rightArmPitch = 0;
  let rightArmYaw = 0;
  let rightArmRoll = 0;
  let rightForeArmBend = 0;

  let leftArmPitch = 0;
  let leftArmYaw = 0;
  let leftArmRoll = 0;
  let leftForeArmBend = 0;

  let rightHandPitch = 0;
  let rightHandYaw = 0;
  let rightHandRoll = 0;

  if (isHero) {
    // Grounded, badass Space Marine combat stance (weapons held level & forward!)
    const walkSwing = Math.sin(walkPhase) * 0.22 * strideAmp;
    if (isWhirlwind) {
      // Extended-arm 360-degree Chainsaw Whirlwind blender stance
      const sawPulse = Math.sin(t * 26);
      torsoLean = 0.16;
      torsoTwist = 0.25;
      bobY = 0.02 + Math.abs(sawPulse) * 0.015;
      // Extend right arm straight out to right-front with level horizontal saw blade
      rightArmPitch = -0.32 + sawPulse * 0.04;
      rightArmYaw = -0.25;
      rightArmRoll = -1.12;
      rightForeArmBend = -0.1;
      rightHandPitch = -(rightArmPitch + rightForeArmBend);
      rightHandYaw = -0.78;
      rightHandRoll = -rightArmRoll * 0.85;
      // Counterbalance left arm out to character-left (+X)
      leftArmPitch = -0.28 - sawPulse * 0.04;
      leftArmRoll = 0.78;
      leftForeArmBend = -0.22;
      leftLegPitch = -0.2 + Math.sin(t * 14) * 0.14;
      rightLegPitch = 0.2 - Math.sin(t * 14) * 0.14;
      leftKneeBend = 0.28;
      rightKneeBend = 0.28;
    } else if (isChainsawCleave) {
      // Wide controlled horizontal Ripper Chainsaw cleave across the front arc
      const progress = 1 - attackAnim;
      const slashArc = Math.sin(progress * Math.PI);
      const sweepYaw = -0.72 + progress * 1.55;
      torsoLean = (0.12 + slashArc * 0.14) * aliveWeight;
      torsoTwist = sweepYaw * 0.38 * aliveWeight;
      rightArmPitch = (-0.52 - slashArc * 0.2) * aliveWeight;
      rightArmYaw = sweepYaw * 0.85 * aliveWeight;
      rightArmRoll = (-0.18 - slashArc * 0.22) * aliveWeight;
      rightForeArmBend = (-0.34 - slashArc * 0.1) * aliveWeight;
      // Keep chainsaw blade dead level across the horizontal cutting plane
      rightHandPitch = -(rightArmPitch + rightForeArmBend) * 0.96;
      rightHandYaw = sweepYaw * 0.22 * aliveWeight;
      rightHandRoll = -rightArmRoll * 0.75;
      leftArmPitch = (-0.48 - slashArc * 0.15) * aliveWeight;
      leftArmRoll = -0.18 * aliveWeight;
      leftForeArmBend = -0.45 * aliveWeight;
    } else if (isRangedFire) {
      // Steady shoulder-braced rifle/scattergun/arc aim with kickback recoil
      const recoil = attackAnim > 0 ? Math.pow(attackAnim, 1.5) * 0.2 : 0;
      torsoLean = (0.05 - recoil * 0.22) * aliveWeight;
      torsoTwist = 0.12 * aliveWeight;
      rightArmPitch = (-0.78 + recoil) * aliveWeight;
      rightArmYaw = 0.1 * aliveWeight;
      rightArmRoll = 0.12 * aliveWeight;
      rightForeArmBend = (-0.32 + recoil * 0.2) * aliveWeight;
      // Counter-pitch wrist so barrel points dead level straight along +Z
      rightHandPitch = -(rightArmPitch + rightForeArmBend) * 0.98 - recoil * 0.45;
      rightHandYaw = -0.06 * aliveWeight;
      rightHandRoll = -rightArmRoll * 0.8;
      leftArmPitch = (-0.68 + recoil * 0.4) * aliveWeight;
      leftArmYaw = -0.32 * aliveWeight;
      leftArmRoll = -0.22 * aliveWeight;
      leftForeArmBend = -0.44 * aliveWeight;
    } else if (hasWeaponInHand) {
      // Armed ready-run / idle stance: chainsaw carried level at right hip pointing straight forward (+Z)
      rightArmPitch = (-0.34 + walkSwing * 0.25) * aliveWeight;
      rightArmYaw = 0.04 * aliveWeight;
      rightArmRoll = 0.16 * aliveWeight;
      rightForeArmBend = (-0.52 - Math.abs(walkSwing) * 0.12) * aliveWeight;
      // Counter-pitch wrist so the Ripper Chainsaw sits level at the waist pointing cleanly forward
      rightHandPitch = -(rightArmPitch + rightForeArmBend) * 0.94 + 0.08 * aliveWeight;
      rightHandYaw = -0.05 * aliveWeight;
      rightHandRoll = -rightArmRoll * 0.7;
      leftArmPitch = (-0.22 - walkSwing * 0.85) * aliveWeight;
      leftArmRoll = -0.22 * aliveWeight;
      leftForeArmBend = (-0.34 - strideAmp * 0.12) * aliveWeight;
    } else {
      // Unarmed walk (Landing Cutscene & early Armory Hallway before grabbing chainsaw)
      rightArmPitch = (-0.1 + walkSwing) * aliveWeight;
      rightArmRoll = 0.22 * aliveWeight;
      rightForeArmBend = -0.22 * aliveWeight;
      leftArmPitch = (-0.1 - walkSwing) * aliveWeight;
      leftArmRoll = -0.22 * aliveWeight;
      leftForeArmBend = -0.22 * aliveWeight;
    }
  } else {
    // Demon biped stance & weapon chop/thrust (tucked naturally from A-pose, zero pretzel twist)
    rightArmPitch =
      (-0.36 - rightLegPitch * 0.45 - windup * 0.95 + cleave * 0.72 - atkWave * 0.2 - stagger * 0.35) * aliveWeight;
    rightArmYaw = (cleave * 0.45 - windup * 0.32) * aliveWeight;
    rightArmRoll = (0.24 - windup * 0.22) * aliveWeight;
    rightForeArmBend = (-0.34 - windup * 0.42 - cleave * 0.24 - strideAmp * 0.12) * aliveWeight;

    leftArmPitch =
      (-0.28 - leftLegPitch * 0.45 + windup * 0.18 - cleave * 0.32 - stagger * 0.28) * aliveWeight;
    leftArmRoll = -0.24 * aliveWeight;
    leftForeArmBend = (-0.26 - strideAmp * 0.14 - atkWave * 0.2) * aliveWeight;
  }

  const headPitch = (Math.sin(t * 2.1) * 0.03 + cleave * 0.16 - stagger * 0.28) * aliveWeight;
  const collapsePitch = deathEase * 1.42;

  if (bones.hips) {
    const r = rest.hips;
    const dropDist = Math.min(0.65, Math.max(0.32, Math.abs(r.py) * 0.72));
    bones.hips.position.y = r.py + bobY - deathEase * dropDist;
    applyCharSpaceBoneDelta(
      bones.hips,
      r,
      collapsePitch,
      torsoTwist * 0.3,
      Math.sin(walkPhase) * 0.04 * strideAmp * aliveWeight
    );
  }
  if (bones.spine) {
    applyCharSpaceBoneDelta(bones.spine, rest.spine, torsoLean * 0.45, torsoTwist * 0.35, 0);
  }
  if (bones.spine1) {
    applyCharSpaceBoneDelta(bones.spine1, rest.spine1, torsoLean * 0.3, torsoTwist * 0.3, 0);
  }
  if (bones.spine2) {
    applyCharSpaceBoneDelta(bones.spine2, rest.spine2, torsoLean * 0.4 + breath, torsoTwist * 0.45, 0);
  }
  if (bones.head) {
    applyCharSpaceBoneDelta(bones.head, rest.head, headPitch, -torsoTwist * 0.25, 0);
  }
  if (bones.leftUpLeg) {
    applyCharSpaceBoneDelta(bones.leftUpLeg, rest.leftUpLeg, leftLegPitch + deathEase * 0.25, 0, deathEase * 0.18);
  }
  if (bones.rightUpLeg) {
    applyCharSpaceBoneDelta(bones.rightUpLeg, rest.rightUpLeg, rightLegPitch - deathEase * 0.18, 0, -deathEase * 0.22);
  }
  if (bones.leftLeg) {
    applyCharSpaceBoneDelta(bones.leftLeg, rest.leftLeg, leftKneeBend + deathEase * 0.32, 0, 0);
  }
  if (bones.rightLeg) {
    applyCharSpaceBoneDelta(bones.rightLeg, rest.rightLeg, rightKneeBend + deathEase * 0.24, 0, 0);
  }
  if (bones.leftArm) {
    applyCharSpaceBoneDelta(
      bones.leftArm,
      rest.leftArm,
      leftArmPitch - deathEase * 0.55,
      leftArmYaw,
      leftArmRoll + deathEase * 0.4
    );
  }
  if (bones.rightArm) {
    applyCharSpaceBoneDelta(
      bones.rightArm,
      rest.rightArm,
      rightArmPitch - deathEase * 0.62,
      rightArmYaw,
      rightArmRoll - deathEase * 0.42
    );
  }
  if (bones.leftForeArm) {
    applyCharSpaceBoneDelta(bones.leftForeArm, rest.leftForeArm, leftForeArmBend, 0, 0);
  }
  if (bones.rightForeArm) {
    applyCharSpaceBoneDelta(bones.rightForeArm, rest.rightForeArm, rightForeArmBend, 0, 0);
  }
  if (bones.rightHand && isHero) {
    applyCharSpaceBoneDelta(bones.rightHand, rest.rightHand, rightHandPitch, rightHandYaw, rightHandRoll);
  }

  const tailKeys = ['tail0', 'tail1', 'tail2', 'tail3'];
  for (let ti = 0; ti < tailKeys.length; ti++) {
    const tk = tailKeys[ti];
    if (bones[tk]) {
      const r = rest[tk];
      const wave = Math.sin(t * 4.2 - ti * 0.75 + walkPhase * 0.5);
      applyCharSpaceBoneDelta(
        bones[tk],
        r,
        Math.cos(t * 3.1 - ti * 0.6) * 0.1 * aliveWeight,
        wave * (0.18 + strideAmp * 0.16 + atkWave * 0.25) * aliveWeight,
        0
      );
    }
  }

  return {
    boneCount: count,
    strideAmp,
    whirlwindWeight: isWhirlwind ? 1 : 0,
    leftLegPitch,
    rightLegPitch,
    leftKneeBend,
    rightKneeBend,
    torsoLean,
    torsoTwist,
    rightArmPitch,
    rightArmYaw,
    leftArmPitch,
    headPitch,
    stagger,
    collapsePitch,
    bobY,
  };
}

// ---------------------------------------------------------------------------
// Real-Time Dual-Clip-Plane Bisection & SkinnedMesh Vertex Snapshot
// ---------------------------------------------------------------------------

function updateTopmostAncestorWorld(obj) {
  if (!obj) return;
  let top = obj;
  while (top.parent) top = top.parent;
  top.updateMatrixWorld(true);
}

// ---------------------------------------------------------------------------
// Hardware T&L Wispy Vertex-Deform & Shading Integration (Three.js)
// ---------------------------------------------------------------------------

const TNL_WISPY_GLSL_CHUNKS = buildTnLWispyGlslChunks();

const ARCHETYPE_TNL_WISPY_PRESETS = {
  censer_wraith: 'spectral_wisp',
  harpy: 'demon_wings',
  malebranche: 'demon_wings',
  scourge_fiend: 'hellfire_tendrils',
  cocytus_archfiend: 'hellfire_tendrils',
};

function getDefaultTnLWispyPresetForRig(rig, enemy = null) {
  if (!rig) return null;
  if (rig.isGlbOverride === true || rig.userData?.isGlbOverride === true) {
    return 'barbed_tail_fiend';
  }
  const rigType = enemy?.rigType || rig.userData?.rigType || '';
  return ARCHETYPE_TNL_WISPY_PRESETS[rigType] || null;
}

function resolveTnLRoot(rigOrGroup) {
  if (!rigOrGroup) return null;
  if (rigOrGroup instanceof THREE.Object3D) return rigOrGroup;
  if (rigOrGroup.root instanceof THREE.Object3D) return rigOrGroup.root;
  return null;
}

function isTnLPatchableMaterial(mat) {
  return Boolean(
    mat &&
    (mat.isMeshStandardMaterial || mat.isMeshPhongMaterial || mat.isMeshLambertMaterial)
  );
}

function createTnLWispyUniforms(params) {
  const p = resolveTnLWispyParams(params);
  return {
    uTnlEnabled: { value: p.enabled ? 1.0 : 0.0 },
    uTnlTime: { value: 0.0 },
    uTnlAmp: { value: safeNum(p.amplitude, TNL_WISPY_DEFAULTS.amplitude) },
    uTnlFreq: { value: safeNum(p.frequency, TNL_WISPY_DEFAULTS.frequency) },
    uTnlSpeed: { value: safeNum(p.speed, TNL_WISPY_DEFAULTS.speed) },
    uTnlWhipScale: { value: safeNum(p.velocityWhip, TNL_WISPY_DEFAULTS.velocityWhip) },
    uTnlWhip: { value: new THREE.Vector4(0, 0, 0, 0) },
    uTnlGouraud: { value: safeNum(p.gouraudStrength, TNL_WISPY_DEFAULTS.gouraudStrength) },
    uTnlRim: { value: safeNum(p.rimStrength, TNL_WISPY_DEFAULTS.rimStrength) },
    uTnlRimColor: { value: new THREE.Color(p.rimColor || TNL_WISPY_DEFAULTS.rimColor) },
    uTnlWispShell: { value: safeNum(p.wispShellIntensity, TNL_WISPY_DEFAULTS.wispShellIntensity) },
    uTnlWispScroll: { value: safeNum(p.wispScrollSpeed, TNL_WISPY_DEFAULTS.wispScrollSpeed) },
    uTnlWispColor: { value: new THREE.Color(p.wispColor || TNL_WISPY_DEFAULTS.wispColor) },
    uTnlDebugMask: { value: p.debugMask ? 1.0 : 0.0 },
  };
}

function cloneTnLWispyUniforms(srcUniforms, ampScale = 0.3) {
  if (!srcUniforms) return null;
  return {
    uTnlEnabled: { value: safeNum(srcUniforms.uTnlEnabled?.value, 1.0) },
    uTnlTime: { value: safeNum(srcUniforms.uTnlTime?.value, 0.0) },
    uTnlAmp: { value: safeNum(srcUniforms.uTnlAmp?.value, TNL_WISPY_DEFAULTS.amplitude) * ampScale },
    uTnlFreq: { value: safeNum(srcUniforms.uTnlFreq?.value, TNL_WISPY_DEFAULTS.frequency) },
    uTnlSpeed: { value: safeNum(srcUniforms.uTnlSpeed?.value, TNL_WISPY_DEFAULTS.speed) },
    uTnlWhipScale: { value: 0.0 },
    uTnlWhip: { value: new THREE.Vector4(0, 0, 0, 0) },
    uTnlGouraud: { value: safeNum(srcUniforms.uTnlGouraud?.value, TNL_WISPY_DEFAULTS.gouraudStrength) },
    uTnlRim: { value: safeNum(srcUniforms.uTnlRim?.value, TNL_WISPY_DEFAULTS.rimStrength) },
    uTnlRimColor: {
      value: srcUniforms.uTnlRimColor?.value instanceof THREE.Color
        ? srcUniforms.uTnlRimColor.value.clone()
        : new THREE.Color(TNL_WISPY_DEFAULTS.rimColor),
    },
    uTnlWispShell: { value: safeNum(srcUniforms.uTnlWispShell?.value, TNL_WISPY_DEFAULTS.wispShellIntensity) },
    uTnlWispScroll: { value: safeNum(srcUniforms.uTnlWispScroll?.value, TNL_WISPY_DEFAULTS.wispScrollSpeed) },
    uTnlWispColor: {
      value: srcUniforms.uTnlWispColor?.value instanceof THREE.Color
        ? srcUniforms.uTnlWispColor.value.clone()
        : new THREE.Color(TNL_WISPY_DEFAULTS.wispColor),
    },
    uTnlDebugMask: { value: safeNum(srcUniforms.uTnlDebugMask?.value, 0.0) },
  };
}

function syncTnLWispyUniformsFromParams(uniforms, params) {
  if (!uniforms || !params) return;
  if (params.enabled !== undefined) uniforms.uTnlEnabled.value = params.enabled ? 1.0 : 0.0;
  if (params.amplitude !== undefined) uniforms.uTnlAmp.value = safeNum(params.amplitude, uniforms.uTnlAmp.value);
  if (params.frequency !== undefined) uniforms.uTnlFreq.value = safeNum(params.frequency, uniforms.uTnlFreq.value);
  if (params.speed !== undefined) uniforms.uTnlSpeed.value = safeNum(params.speed, uniforms.uTnlSpeed.value);
  if (params.velocityWhip !== undefined) uniforms.uTnlWhipScale.value = safeNum(params.velocityWhip, uniforms.uTnlWhipScale.value);
  if (params.gouraudStrength !== undefined) uniforms.uTnlGouraud.value = safeNum(params.gouraudStrength, uniforms.uTnlGouraud.value);
  if (params.rimStrength !== undefined) uniforms.uTnlRim.value = safeNum(params.rimStrength, uniforms.uTnlRim.value);
  if (params.rimColor !== undefined) uniforms.uTnlRimColor.value.set(params.rimColor);
  if (params.wispShellIntensity !== undefined) uniforms.uTnlWispShell.value = safeNum(params.wispShellIntensity, uniforms.uTnlWispShell.value);
  if (params.wispScrollSpeed !== undefined) uniforms.uTnlWispScroll.value = safeNum(params.wispScrollSpeed, uniforms.uTnlWispScroll.value);
  if (params.wispColor !== undefined) uniforms.uTnlWispColor.value.set(params.wispColor);
  if (params.debugMask !== undefined) uniforms.uTnlDebugMask.value = params.debugMask ? 1.0 : 0.0;
}

function patchMaterialWithTnLWispy(mat, tnlUniforms) {
  if (!isTnLPatchableMaterial(mat) || !tnlUniforms) return false;
  mat.userData = mat.userData || {};

  if (mat.userData.tnlWispyPatched && mat.userData.tnlWispyUniforms === tnlUniforms) {
    return true;
  }

  const hasCustomCompile =
    !mat.userData.tnlWispyPatched &&
    typeof mat.onBeforeCompile === 'function' &&
    mat.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile;
  const prevOnBeforeCompile = hasCustomCompile ? mat.onBeforeCompile : null;

  const hasCustomCacheKey =
    !mat.userData.tnlWispyPatched &&
    typeof mat.customProgramCacheKey === 'function' &&
    mat.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey;
  const prevCacheKey = hasCustomCacheKey ? mat.customProgramCacheKey : null;

  mat.userData.tnlWispyPatched = true;
  mat.userData.tnlWispyUniforms = tnlUniforms;

  mat.onBeforeCompile = (shader, renderer) => {
    if (prevOnBeforeCompile) {
      prevOnBeforeCompile.call(mat, shader, renderer);
    }
    const uniforms = mat.userData?.tnlWispyUniforms || tnlUniforms;
    shader.uniforms.uTnlEnabled = uniforms.uTnlEnabled;
    shader.uniforms.uTnlTime = uniforms.uTnlTime;
    shader.uniforms.uTnlAmp = uniforms.uTnlAmp;
    shader.uniforms.uTnlFreq = uniforms.uTnlFreq;
    shader.uniforms.uTnlSpeed = uniforms.uTnlSpeed;
    shader.uniforms.uTnlWhipScale = uniforms.uTnlWhipScale;
    shader.uniforms.uTnlWhip = uniforms.uTnlWhip;
    shader.uniforms.uTnlGouraud = uniforms.uTnlGouraud;
    shader.uniforms.uTnlRim = uniforms.uTnlRim;
    shader.uniforms.uTnlRimColor = uniforms.uTnlRimColor;
    shader.uniforms.uTnlWispShell = uniforms.uTnlWispShell;
    shader.uniforms.uTnlWispScroll = uniforms.uTnlWispScroll;
    shader.uniforms.uTnlWispColor = uniforms.uTnlWispColor;
    shader.uniforms.uTnlDebugMask = uniforms.uTnlDebugMask;

    if (!shader.vertexShader.includes('attribute float aWispWeight')) {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        `#include <common>\n${TNL_WISPY_GLSL_CHUNKS.vertexPars}`
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\n${TNL_WISPY_GLSL_CHUNKS.vertexBegin}`
      );
    }

    if (!shader.fragmentShader.includes('uTnlDebugMask')) {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        `#include <common>\n${TNL_WISPY_GLSL_CHUNKS.fragmentPars}`
      );
      if (shader.fragmentShader.includes('#include <opaque_fragment>')) {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `#include <opaque_fragment>\n${TNL_WISPY_GLSL_CHUNKS.fragmentColor}`
        );
      } else if (shader.fragmentShader.includes('#include <dithering_fragment>')) {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <dithering_fragment>',
          `${TNL_WISPY_GLSL_CHUNKS.fragmentColor}\n#include <dithering_fragment>`
        );
      }
    }
  };

  mat.customProgramCacheKey = () => {
    const base = prevCacheKey ? prevCacheKey.call(mat) : '';
    return base ? `${base}|tnl_wispy_v1` : 'tnl_wispy_v1';
  };
  mat.needsUpdate = true;
  return true;
}

function extractMeshColorData(colorAttr) {
  if (!colorAttr) return { colors: null, colorStride: 3 };
  if (
    !colorAttr.isInterleavedBufferAttribute &&
    colorAttr.array &&
    !(colorAttr.array instanceof Uint16Array)
  ) {
    return { colors: colorAttr.array, colorStride: colorAttr.itemSize || 3 };
  }
  const count = colorAttr.count || 0;
  const arr = new Float32Array(count);
  const scale = colorAttr.normalized && colorAttr.array instanceof Uint16Array ? 1 / 65535 : 1;
  for (let i = 0; i < count; i++) {
    arr[i] = colorAttr.getX(i) * scale;
  }
  return { colors: arr, colorStride: 1 };
}

function computeAndAttachWispWeightsForRoot(root, params, { isolateSharedGeometries = true, forceRecompute = false } = {}) {
  const meshes = [];
  let totalVerts = 0;

  root.traverse((child) => {
    if (!child || !child.isMesh || !child.geometry) return;
    if (child.name === 'contact_shadow' || child.name === 'relic_aura') return;
    const posAttr = child.geometry.attributes?.position;
    if (!posAttr || posAttr.count <= 0) return;
    meshes.push({ mesh: child, offset: totalVerts, count: posAttr.count });
    totalVerts += posAttr.count;
  });

  if (meshes.length === 0 || totalVerts === 0) {
    return { meshCount: 0, bounds: computePositionBounds(null), meshes: [] };
  }

  const maskSig = `${params.autoMaskMode}|${params.heightPin}|${params.radialPin}|${params.stiffness}`;
  if (!forceRecompute) {
    let allCached = true;
    let cachedBounds = null;
    for (const entry of meshes) {
      const geo = entry.mesh.geometry;
      if (
        !geo.getAttribute('aWispWeight') ||
        geo.userData?.tnlWispSig !== maskSig ||
        (isolateSharedGeometries && (geo.userData?.sharedGeometry || entry.mesh.userData?.sharedGeometry))
      ) {
        allCached = false;
        break;
      }
      if (!cachedBounds && geo.userData?.tnlWispBounds) {
        cachedBounds = geo.userData.tnlWispBounds;
      }
    }
    if (allCached) {
      return {
        meshCount: meshes.length,
        bounds: cachedBounds || computePositionBounds(null),
        meshes,
      };
    }
  }

  updateTopmostAncestorWorld(root);
  const invRootMatrix = root.matrixWorld.clone().invert();
  const relMatrix = new THREE.Matrix4();
  const tmpV = new THREE.Vector3();

  const allRootPositions = new Float32Array(totalVerts * 3);
  for (const entry of meshes) {
    const { mesh, offset, count } = entry;
    const posAttr = mesh.geometry.attributes.position;
    relMatrix.multiplyMatrices(invRootMatrix, mesh.matrixWorld);
    for (let i = 0; i < count; i++) {
      tmpV.fromBufferAttribute(posAttr, i).applyMatrix4(relMatrix);
      const base = (offset + i) * 3;
      allRootPositions[base] = tmpV.x;
      allRootPositions[base + 1] = tmpV.y;
      allRootPositions[base + 2] = tmpV.z;
    }
  }

  const unifiedBounds = computePositionBounds(allRootPositions);
  const seenGeometries = new Set();

  for (const entry of meshes) {
    const { mesh, offset, count } = entry;
    let geo = mesh.geometry;
    if (
      isolateSharedGeometries &&
      (geo.userData?.sharedGeometry || mesh.userData?.sharedGeometry || seenGeometries.has(geo))
    ) {
      geo = geo.clone();
      geo.userData = { ...(geo.userData || {}), sharedGeometry: false };
      mesh.geometry = geo;
      if (mesh.userData?.sharedGeometry) {
        mesh.userData.sharedGeometry = false;
      }
    }
    seenGeometries.add(geo);

    const meshPos = allRootPositions.subarray(offset * 3, (offset + count) * 3);
    const { colors, colorStride } = extractMeshColorData(geo.attributes.color);
    const weights = computeAutoWispWeights(meshPos, {
      ...params,
      bounds: unifiedBounds,
      colors,
      colorStride,
    });

    const existingAttr = geo.getAttribute('aWispWeight');
    if (existingAttr && existingAttr.array && existingAttr.array.length === weights.length) {
      existingAttr.array.set(weights);
      existingAttr.needsUpdate = true;
    } else {
      geo.setAttribute('aWispWeight', new THREE.BufferAttribute(weights, 1));
    }
    geo.userData = {
      ...(geo.userData || {}),
      tnlWispSig: maskSig,
      tnlWispBounds: unifiedBounds,
    };
  }

  return { meshCount: meshes.length, bounds: unifiedBounds, meshes };
}

/**
 * Attach Hardware T&L Wispy per-vertex weights (aWispWeight) and onBeforeCompile
 * vertex-deform + Gouraud/rim/spectral shader hooks across all meshes in a rig
 * or Tripo/Mixamo GLB hierarchy using a unified root-local coordinate frame.
 */
export function applyTnLWispyMaterial(rigOrGroup, options = {}) {
  const root = resolveTnLRoot(rigOrGroup);
  const existingState = root?.userData?.tnlWispy || null;
  const opts = options && typeof options === 'object' ? options : {};
  const params = resolveTnLWispyParams(
    existingState && !opts.preset ? { ...existingState.params, ...opts } : opts
  );

  if (!root) {
    return {
      uniforms: createTnLWispyUniforms(params),
      params,
      meshCount: 0,
    };
  }

  root.userData = root.userData || {};
  const tnlUniforms = existingState?.uniforms || createTnLWispyUniforms(params);
  syncTnLWispyUniformsFromParams(tnlUniforms, params);

  const { meshCount, bounds, meshes } = computeAndAttachWispWeightsForRoot(root, params, {
    isolateSharedGeometries: true,
  });

  const clonedSharedMats = new Map();
  for (const entry of meshes) {
    const mesh = entry.mesh;
    const isArray = Array.isArray(mesh.material);
    const srcMats = isArray ? mesh.material : [mesh.material];
    let replaced = false;
    const nextMats = srcMats.map((mat) => {
      if (!isTnLPatchableMaterial(mat)) return mat;
      let targetMat = mat;
      if (mat.userData?.sharedMaterial) {
        if (clonedSharedMats.has(mat)) {
          targetMat = clonedSharedMats.get(mat);
        } else {
          targetMat = mat.clone();
          targetMat.userData = { ...(targetMat.userData || {}), sharedMaterial: false, sharedTexture: true };
          clonedSharedMats.set(mat, targetMat);
        }
        replaced = true;
      }
      patchMaterialWithTnLWispy(targetMat, tnlUniforms);
      return targetMat;
    });
    if (replaced) {
      mesh.material = isArray ? nextMats : nextMats[0];
    }
  }

  root.userData.tnlWispy = {
    uniforms: tnlUniforms,
    params: { ...params },
    bounds,
    meshCount,
  };

  return {
    uniforms: tnlUniforms,
    params: { ...params },
    meshCount,
  };
}

/**
 * Dynamically recompute aWispWeight on an already-patched rig (for switching
 * autoMaskMode or stiffness live) without recreating materials.
 */
export function recomputeTnLWispMask(rigOrGroup, options = {}) {
  const root = resolveTnLRoot(rigOrGroup);
  const opts = options && typeof options === 'object' ? options : {};
  if (!root) {
    return { meshCount: 0, params: resolveTnLWispyParams(opts), bounds: null };
  }

  root.userData = root.userData || {};
  const existing = root.userData.tnlWispy || null;
  const baseParams = existing?.params || TNL_WISPY_DEFAULTS;
  const nextParams = opts.preset
    ? resolveTnLWispyParams(opts)
    : resolveTnLWispyParams({ ...baseParams, ...opts });

  const { meshCount, bounds } = computeAndAttachWispWeightsForRoot(root, nextParams, {
    isolateSharedGeometries: true,
    forceRecompute: true,
  });

  if (existing) {
    existing.params = { ...nextParams };
    existing.bounds = bounds;
    existing.meshCount = meshCount;
    syncTnLWispyUniformsFromParams(existing.uniforms, nextParams);
  } else {
    root.userData.tnlWispy = {
      uniforms: createTnLWispyUniforms(nextParams),
      params: { ...nextParams },
      bounds,
      meshCount,
    };
  }

  return {
    meshCount,
    params: { ...nextParams },
    bounds,
  };
}

/**
 * Zero-allocation per-frame uniform updater for live time, velocity whip vector,
 * and optional runtime parameter overrides on a T&L-wispy-patched rig.
 */
export function updateTnLWispyUniforms(rigOrGroup, time = 0, whipVec = [0, 0, 0, 0], paramOverrides = null) {
  const root = resolveTnLRoot(rigOrGroup);
  const tnlState = root?.userData?.tnlWispy || null;
  const uniforms = tnlState?.uniforms || null;
  if (!uniforms) return null;

  uniforms.uTnlTime.value = safeNum(time, 0);

  if (whipVec) {
    if (Array.isArray(whipVec) || ArrayBuffer.isView(whipVec)) {
      uniforms.uTnlWhip.value.set(
        safeNum(whipVec[0], 0),
        safeNum(whipVec[1], 0),
        safeNum(whipVec[2], 0),
        safeNum(whipVec[3], 0)
      );
    } else if (typeof whipVec === 'object') {
      uniforms.uTnlWhip.value.set(
        safeNum(whipVec.x, 0),
        safeNum(whipVec.y, 0),
        safeNum(whipVec.z, 0),
        safeNum(whipVec.w, 0)
      );
    }
  } else {
    uniforms.uTnlWhip.value.set(0, 0, 0, 0);
  }

  if (paramOverrides && typeof paramOverrides === 'object') {
    if (paramOverrides.preset && TNL_WISPY_PRESETS[paramOverrides.preset]) {
      const presetObj = TNL_WISPY_PRESETS[paramOverrides.preset];
      syncTnLWispyUniformsFromParams(uniforms, presetObj);
      if (tnlState.params) Object.assign(tnlState.params, presetObj);
    }
    syncTnLWispyUniformsFromParams(uniforms, paramOverrides);
    if (tnlState.params) {
      for (const key in paramOverrides) {
        if (Object.prototype.hasOwnProperty.call(paramOverrides, key) && paramOverrides[key] !== undefined) {
          tnlState.params[key] = paramOverrides[key];
        }
      }
    }
  }

  return uniforms;
}

/**
 * Bake a THREE.SkinnedMesh's exact posed vertex positions at the current frame
 * into a static THREE.BufferGeometry (works in both headless Node.js and WebGL2).
 */
export function snapshotSkinnedMeshGeometry(skinnedMesh) {
  if (!skinnedMesh || !skinnedMesh.geometry) return null;

  updateTopmostAncestorWorld(skinnedMesh);
  const skeleton = skinnedMesh.skeleton;
  if (skeleton && Array.isArray(skeleton.bones)) {
    const updatedRoots = new Set();
    for (const bone of skeleton.bones) {
      if (!bone) continue;
      let top = bone;
      while (top.parent) top = top.parent;
      if (!updatedRoots.has(top)) {
        top.updateMatrixWorld(true);
        updatedRoots.add(top);
      }
    }
    if (!skeleton.boneInverses || skeleton.boneInverses.length < skeleton.bones.length) {
      if (typeof skeleton.calculateInverses === 'function') {
        skeleton.calculateInverses();
      }
    }
    if (typeof skeleton.update === 'function') {
      skeleton.update();
    }
  }

  const srcGeo = skinnedMesh.geometry;
  const bakedGeo = srcGeo.clone();
  const posAttr = bakedGeo.getAttribute('position');
  if (!posAttr) return bakedGeo;

  const skinIndexAttr = srcGeo.getAttribute('skinIndex');
  const skinWeightAttr = srcGeo.getAttribute('skinWeight');
  const canSkin =
    Boolean(skinnedMesh.isSkinnedMesh) &&
    Boolean(skeleton && Array.isArray(skeleton.bones) && skeleton.bones.length > 0) &&
    Boolean(skinIndexAttr && skinWeightAttr);

  if (canSkin) {
    const v = new THREE.Vector3();
    const useNativeApply = typeof skinnedMesh.applyBoneTransform === 'function';

    // Precompute bone matrices for manual fallback path
    let boneMatrices = null;
    const baseVec = new THREE.Vector3();
    const tmpVec = new THREE.Vector3();
    const skinIdx = new THREE.Vector4();
    const skinW = new THREE.Vector4();
    if (!useNativeApply) {
      boneMatrices = skeleton.bones.map((bone, idx) => {
        const inv = skeleton.boneInverses[idx] || new THREE.Matrix4();
        return new THREE.Matrix4().multiplyMatrices(bone.matrixWorld, inv);
      });
    }

    for (let i = 0; i < posAttr.count; i++) {
      v.fromBufferAttribute(posAttr, i);
      if (useNativeApply) {
        skinnedMesh.applyBoneTransform(i, v);
      } else {
        baseVec.copy(v).applyMatrix4(skinnedMesh.bindMatrix);
        skinIdx.fromBufferAttribute(skinIndexAttr, i);
        skinW.fromBufferAttribute(skinWeightAttr, i);
        v.set(0, 0, 0);
        for (let k = 0; k < 4; k++) {
          const w = skinW.getComponent(k);
          if (w !== 0) {
            const bIdx = Math.round(skinIdx.getComponent(k));
            const bm = boneMatrices[bIdx];
            if (bm) {
              tmpVec.copy(baseVec).applyMatrix4(bm);
              v.addScaledVector(tmpVec, w);
            }
          }
        }
        v.applyMatrix4(skinnedMesh.bindMatrixInverse);
      }
      if (Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z)) {
        posAttr.setXYZ(i, v.x, v.y, v.z);
      }
    }
    posAttr.needsUpdate = true;

    // Only compute vertex normals if missing (sculpted GLBs already carry smooth baked normals)
    if (!bakedGeo.getAttribute('normal')) {
      bakedGeo.computeVertexNormals();
    }
  }

  bakedGeo.deleteAttribute('skinIndex');
  bakedGeo.deleteAttribute('skinWeight');
  bakedGeo.computeBoundingBox();
  bakedGeo.computeBoundingSphere();
  return bakedGeo;
}

function cloneMaterialForBisection(mat, clipPlane, hasWispWeight = false) {
  if (!mat || typeof mat.clone !== 'function') {
    const fallback = makeStdMat('#6d2a22', { roughness: 0.62, metalness: 0.25, doubleSided: true });
    fallback.clippingPlanes = [clipPlane];
    fallback.clipShadows = true;
    return fallback;
  }
  const cloned = mat.clone();
  // Reset copied hooks before re-patching so onBeforeCompile never double-wraps
  cloned.onBeforeCompile = THREE.Material.prototype.onBeforeCompile;
  cloned.customProgramCacheKey = THREE.Material.prototype.customProgramCacheKey;
  cloned.side = THREE.DoubleSide;
  cloned.clippingPlanes = [clipPlane];
  cloned.clipShadows = true;
  cloned.userData = {
    ...(cloned.userData || {}),
    sharedMaterial: false,
    sharedTexture: true,
    tnlWispyPatched: false,
    tnlWispyUniforms: null,
  };
  if (hasWispWeight && mat.userData?.tnlWispyPatched && mat.userData?.tnlWispyUniforms) {
    const bisectedUniforms = cloneTnLWispyUniforms(mat.userData.tnlWispyUniforms, 0.3);
    patchMaterialWithTnLWispy(cloned, bisectedUniforms);
  }
  cloned.needsUpdate = true;
  return cloned;
}

function buildCutCapGroup(capRadius, cutY, localNormal, offsetSign, cauterized, glowColor, ichorColor) {
  const capGroup = new THREE.Group();
  capGroup.name = 'bisection_cut_cap';
  const upVec = new THREE.Vector3(0, 1, 0);
  const capQuat = new THREE.Quaternion().setFromUnitVectors(upVec, localNormal);
  capGroup.quaternion.copy(capQuat);
  capGroup.position.set(
    localNormal.x * 0.008 * offsetSign,
    cutY + localNormal.y * 0.008 * offsetSign,
    localNormal.z * 0.008 * offsetSign
  );

  const r = clamp(safeNum(capRadius, 0.24), 0.14, 0.62);
  if (cauterized) {
    const coreMat = makeStdMat('#2a110a', {
      roughness: 0.26,
      metalness: 0.15,
      emissive: glowColor || '#ff8a1f',
      emissiveIntensity: 2.2,
      doubleSided: true,
    });
    const coreMesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.96, 0.036, 18), coreMat);
    coreMesh.name = 'cut_cap_cauterized_core';
    capGroup.add(coreMesh);

    const rimMat = makeStdMat(glowColor || '#ff8a1f', {
      roughness: 0.16,
      metalness: 0.12,
      emissive: glowColor || '#ff8a1f',
      emissiveIntensity: 2.6,
      doubleSided: true,
    });
    const rimMesh = new THREE.Mesh(
      new THREE.TorusGeometry(r * 0.96, Math.max(0.022, r * 0.11), 8, 22),
      rimMat
    );
    rimMesh.rotation.x = Math.PI * 0.5;
    rimMesh.name = 'cut_cap_cauterized_rim';
    capGroup.add(rimMesh);
  } else {
    const wetColor = ichorColor && ichorColor !== '#991b1b' ? ichorColor : '#7a0f12';
    const fleshMat = makeStdMat(wetColor, {
      roughness: 0.14,
      metalness: 0.14,
      emissive: '#350406',
      emissiveIntensity: 0.18,
      doubleSided: true,
    });
    const discMesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.96, 0.034, 18), fleshMat);
    discMesh.name = 'cut_cap_flesh';
    capGroup.add(discMesh);

    // Central severed spine bone core
    const boneMat = makeStdMat('#d6ccb8', { roughness: 0.42, metalness: 0.08, doubleSided: true });
    const spineCore = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.22, r * 0.22, 0.052, 10),
      boneMat
    );
    spineCore.name = 'cut_cap_spine_bone';
    capGroup.add(spineCore);
  }

  capGroup.userData = {
    isCutCap: true,
    cauterized: Boolean(cauterized),
    glowColor: glowColor || '#7a0f12',
  };
  return capGroup;
}

/**
 * Clone/snapshot any procedural rig or Mixamo SkinnedMesh hierarchy into two
 * independent THREE.Group halves clipped by opposing local planes with solid
 * anatomical or cauterized cross-section cut caps.
 */
export function createBisectedRigHalves(sourceRig, cutPlane, ichorColor = '#991b1b') {
  const sourceRoot = sourceRig instanceof THREE.Object3D ? sourceRig : sourceRig?.root;
  const nArr = Array.isArray(cutPlane?.normal) && cutPlane.normal.length >= 3 ? cutPlane.normal : [0, 1, 0];
  const localNormal = new THREE.Vector3(safeNum(nArr[0], 0), safeNum(nArr[1], 1), safeNum(nArr[2], 0));
  if (localNormal.lengthSq() < 1e-6) {
    localNormal.set(0, 1, 0);
  } else {
    localNormal.normalize();
  }

  const cutY = safeNum(cutPlane?.cutY, 0.96);
  const cauterized = Boolean(cutPlane?.cauterized);
  const glowColor = cutPlane?.glowColor || (cauterized ? '#ff8a1f' : '#991b1b');

  const cutPoint = new THREE.Vector3(0, cutY, 0);
  const topPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(localNormal.clone(), cutPoint);
  const bottomPlane = new THREE.Plane().setFromNormalAndCoplanarPoint(localNormal.clone().negate(), cutPoint);

  const topHalf = new THREE.Group();
  topHalf.name = 'bisected_top_half';
  const bottomHalf = new THREE.Group();
  bottomHalf.name = 'bisected_bottom_half';

  const bounds = new THREE.Box3();
  let meshCount = 0;

  if (sourceRoot && typeof sourceRoot.traverse === 'function') {
    updateTopmostAncestorWorld(sourceRoot);
    const invRootMatrix = sourceRoot.matrixWorld.clone().invert();
    const relMatrix = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scl = new THREE.Vector3();
    const meshBox = new THREE.Box3();

    sourceRoot.traverse((child) => {
      if (!child || !child.isMesh || !child.geometry) return;
      if (child.visible === false) return;
      if (child.name === 'contact_shadow' || child.name === 'relic_aura') return;

      const bakedGeo = child.isSkinnedMesh
        ? snapshotSkinnedMeshGeometry(child)
        : child.geometry.clone();
      if (!bakedGeo) return;

      relMatrix.multiplyMatrices(invRootMatrix, child.matrixWorld);
      relMatrix.decompose(pos, quat, scl);

      const hasWispWeight = Boolean(bakedGeo.getAttribute('aWispWeight'));
      const srcMats = Array.isArray(child.material) ? child.material : [child.material];
      const topMats = srcMats.map((m) => cloneMaterialForBisection(m, topPlane, hasWispWeight));
      const botMats = srcMats.map((m) => cloneMaterialForBisection(m, bottomPlane, hasWispWeight));

      const topMesh = new THREE.Mesh(bakedGeo, Array.isArray(child.material) ? topMats : topMats[0]);
      topMesh.name = child.name ? `${child.name}_top` : 'bisect_mesh_top';
      topMesh.position.copy(pos);
      topMesh.quaternion.copy(quat);
      topMesh.scale.copy(scl);
      topMesh.castShadow = false;
      topMesh.receiveShadow = true;
      topHalf.add(topMesh);

      const botMesh = new THREE.Mesh(bakedGeo, Array.isArray(child.material) ? botMats : botMats[0]);
      botMesh.name = child.name ? `${child.name}_bottom` : 'bisect_mesh_bottom';
      botMesh.userData = { ...(botMesh.userData || {}), sharedGeometry: true };
      botMesh.position.copy(pos);
      botMesh.quaternion.copy(quat);
      botMesh.scale.copy(scl);
      botMesh.castShadow = false;
      botMesh.receiveShadow = true;
      bottomHalf.add(botMesh);

      bakedGeo.computeBoundingBox();
      if (bakedGeo.boundingBox) {
        meshBox.copy(bakedGeo.boundingBox).applyMatrix4(relMatrix);
        bounds.union(meshBox);
      }
      meshCount += 1;
    });
  }

  let effectiveCutY = cutY;
  let capRadius = 0.2;
  if (!bounds.isEmpty()) {
    const size = new THREE.Vector3();
    bounds.getSize(size);
    if (Number.isFinite(size.y) && size.y > 0.25) {
      effectiveCutY = clamp(cutY, bounds.min.y + size.y * 0.24, bounds.max.y - size.y * 0.16);
      if (Math.abs(effectiveCutY - cutY) > 1e-4) {
        const adjCutPoint = new THREE.Vector3(0, effectiveCutY, 0);
        topPlane.setFromNormalAndCoplanarPoint(localNormal.clone(), adjCutPoint);
        bottomPlane.setFromNormalAndCoplanarPoint(localNormal.clone().negate(), adjCutPoint);
      }
    }
    const horizontalSpan = Math.min(size.x, size.z);
    if (Number.isFinite(horizontalSpan) && horizontalSpan > 0.05) {
      const heightRatio = clamp(size.y / 2.0, 0.65, 1.55);
      capRadius = clamp(horizontalSpan * 0.17, 0.11, 0.25 * heightRatio);
    }
  }

  const topCap = buildCutCapGroup(capRadius, effectiveCutY, localNormal, 1, cauterized, glowColor, ichorColor);
  const bottomCap = buildCutCapGroup(capRadius, effectiveCutY, localNormal, -1, cauterized, glowColor, ichorColor);
  topHalf.add(topCap);
  bottomHalf.add(bottomCap);

  topHalf.userData = {
    side: 'top',
    cauterized,
    glowColor,
    cutY,
    meshCount,
    cutCap: topCap,
    clipPlane: topPlane,
    localCutPlane: topPlane.clone(),
  };
  bottomHalf.userData = {
    side: 'bottom',
    cauterized,
    glowColor,
    cutY,
    meshCount,
    cutCap: bottomCap,
    clipPlane: bottomPlane,
    localCutPlane: bottomPlane.clone(),
  };

  return {
    topHalf,
    bottomHalf,
    topPlane,
    bottomPlane,
    cauterized,
  };
}

// ---------------------------------------------------------------------------
// Articulated Space Marine 3D Rig
// ---------------------------------------------------------------------------

export function createSpaceMarineRig(initialLoadout = null) {
  const overrideFactory = glbRigOverrideRegistry.get('space_marine');
  if (typeof overrideFactory === 'function') {
    const customRig = overrideFactory(initialLoadout);
    if (customRig instanceof THREE.Object3D) {
      customRig.userData = customRig.userData || {};
      customRig.userData.type = customRig.userData.type || 'space_marine';
      customRig.userData.isGlbOverride = true;
      customRig.userData.sockets = discoverRigSockets(customRig);
      return customRig;
    }
  }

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

  // Standard GLB-compatible Bone Socket Anchors in the articulated hierarchy
  const sockets = {
    hand_R: createSocketAnchor(rightArm, 'hand_R', [0.02, -0.36, 0.12]),
    hand_L: createSocketAnchor(leftArm, 'hand_L', [-0.02, -0.35, 0.14]),
    head: createSocketAnchor(headGroup, 'head', [0, 0.08, 0]),
    shoulders: createSocketAnchor(torso, 'shoulders', [0, 0.39, 0]),
    back_wings: createSocketAnchor(torso, 'back_wings', [0, 0.46, -0.16]),
    chest_core: createSocketAnchor(torso, 'chest_core', [0, 0.28, 0.18]),
  };

  root.userData = {
    type: 'space_marine',
    materials,
    sockets,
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
  if (!rig || !rig.userData) return null;
  const style = getMarineTierStyle(visualLoadout);
  if (typeof rig.userData.onApplyTierVisuals === 'function') {
    rig.userData.onApplyTierVisuals(style, visualLoadout);
    rig.userData.tierStyle = style;
    return style;
  }
  if (!rig.userData.materials) return null;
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
  if (!rig || !rig.userData) return null;
  const pose = computeMarinePose(player, time);
  const facing = safeNum(player?.facing, 0);
  rig.rotation.y = engineAngleToThreeYaw(facing);

  if (!rig.userData.joints) {
    if (typeof rig.userData.onAnimate === 'function') {
      rig.userData.onAnimate(pose, player, time);
    } else if (rig.userData.isGlbOverride) {
      animateMixamoGlbRig(rig, player, time);
    }
    return rig.userData.isGlbOverride ? pose : null;
  }
  const { joints, materials } = rig.userData;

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
  const overrideFactory =
    (typeof e.archetypeId === 'string' && glbRigOverrideRegistry.get(e.archetypeId)) ||
    (typeof e.archetype === 'string' && glbRigOverrideRegistry.get(e.archetype)) ||
    (typeof e.type === 'string' && glbRigOverrideRegistry.get(e.type)) ||
    glbRigOverrideRegistry.get(rigType);
  if (typeof overrideFactory === 'function') {
    const customRig = overrideFactory(e);
    if (customRig instanceof THREE.Object3D) {
      customRig.userData = customRig.userData || {};
      customRig.userData.type = customRig.userData.type || 'medieval_demon';
      customRig.userData.rigType = customRig.userData.rigType || rigType;
      customRig.userData.isGlbOverride = true;
      customRig.userData.sockets = discoverRigSockets(customRig);
      return customRig;
    }
  }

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

  // Standard GLB-compatible Bone Socket Anchors on every demon rig
  const torsoAnchor = joints.torso || hoverRoot;
  const headAnchorParent = joints.heads[0] || torsoAnchor;
  const handRParent = joints.weaponPivot || torsoAnchor;
  const handLParent = joints.secondaryWeaponPivot || torsoAnchor;
  const sockets = {
    hand_R: createSocketAnchor(handRParent, 'hand_R', joints.weaponPivot ? [0, -0.16, 0.16] : [0.28, 0.28, 0.1]),
    hand_L: createSocketAnchor(handLParent, 'hand_L', joints.secondaryWeaponPivot ? [0, -0.16, 0.16] : [-0.28, 0.28, 0.1]),
    head: createSocketAnchor(headAnchorParent, 'head', [0, 0.08, 0]),
    shoulders: createSocketAnchor(torsoAnchor, 'shoulders', [0, 0.42, 0]),
    back_wings: createSocketAnchor(torsoAnchor, 'back_wings', [0, 0.36, -0.16]),
    chest_core: createSocketAnchor(torsoAnchor, 'chest_core', [0, 0.28, 0.18]),
  };

  root.userData = {
    type: 'medieval_demon',
    rigType,
    headsCount,
    isBoss,
    materials,
    sockets,
    joints,
  };

  return root;
}

export function animateMedievalDemonRig(rig, enemy, time = 0) {
  if (!rig || !rig.userData) return null;
  const pose = computeDemonPose(enemy, time);
  const facing = safeNum(enemy?.facing, 0);
  rig.rotation.y = engineAngleToThreeYaw(facing);

  if (!rig.userData.joints) {
    if (typeof rig.userData.onAnimate === 'function') {
      rig.userData.onAnimate(pose, enemy, time);
    } else if (rig.userData.isGlbOverride) {
      animateMixamoGlbRig(rig, enemy, time);
    }
    return rig.userData.isGlbOverride ? pose : null;
  }
  const { joints, materials } = rig.userData;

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
      float glowMask = smoothstep(0.65, 1.35, lum);
      col += avg * glowMask * uBloomStrength;
    }

    // ACES Filmic tone mapping + proper linear-to-sRGB encoding from offscreen renderTarget
    col *= 1.18;
    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

    // Gustave Dore gloom curve: deepen outer shadows subtly while keeping sculpted GLB models crisp
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    vec3 shadowInk = mix(col, col * col * 1.35, uDoreGloom * 0.42 * (1.0 - smoothstep(0.08, 0.48, luma)));
    col = shadowInk;

    // Contrast & saturation grade
    col = (col - 0.5) * uContrast + 0.5;
    float gLuma = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(gLuma), col, uSaturation);
    col = clamp(col, 0.0, 1.0);

    // Warm Diablo Light-Radius edge vignette
    vec2 centered = vUv * 2.0 - 1.0;
    float r2 = dot(centered, centered);
    float vig = 1.0 - smoothstep(0.45, 1.82, r2) * (uVignette * 0.72);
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
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);

  let s = kind === 'floor' ? 1337 : 4919;
  const nextRand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  if (kind === 'floor') {
    // Rich weathered medieval flagstones with varied ashlar slabs, deep mortar & hairline cracks
    const slabs = [
      [2, 2, 60, 58],
      [66, 2, 60, 38],
      [66, 44, 60, 42],
      [2, 64, 38, 62],
      [44, 64, 38, 62],
      [86, 90, 40, 36],
      [66, 90, 16, 36],
    ];
    for (let i = 0; i < slabs.length; i++) {
      const [x, y, w, h] = slabs[i];
      ctx.fillStyle = i % 2 === 0 ? altHex : baseHex;
      ctx.fillRect(x, y, w, h);

      // Subtle inner soot shading toward slab edges
      ctx.fillStyle = `rgba(0, 0, 0, ${0.08 + nextRand() * 0.14})`;
      ctx.fillRect(x, y, w, h);

      // Crisp warm-pale chisel top-left highlight
      ctx.strokeStyle = 'rgba(255, 236, 205, 0.11)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + 1, y + h - 1);
      ctx.lineTo(x + 1, y + 1);
      ctx.lineTo(x + w - 1, y + 1);
      ctx.stroke();

      // Deep dark mortar seam shadow
      ctx.strokeStyle = 'rgba(4, 4, 8, 0.82)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x - 1, y - 1, w + 2, h + 2);
    }

    // Hairline stone cracks across random flagstones
    ctx.strokeStyle = 'rgba(6, 5, 9, 0.65)';
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 5; k++) {
      let cx = 12 + nextRand() * 104;
      let cy = 12 + nextRand() * 104;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let seg = 0; seg < 4; seg++) {
        cx += (nextRand() - 0.5) * 24;
        cy += (nextRand() - 0.5) * 24;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  } else {
    // Coursed Gothic masonry ashlar blocks with soot darkening at wall base
    const rows = [
      [0, 30, [0, 44, 92, 128]],
      [30, 62, [0, 24, 72, 114, 128]],
      [62, 94, [0, 52, 98, 128]],
      [94, 128, [0, 32, 82, 128]],
    ];
    for (let r = 0; r < rows.length; r++) {
      const [y0, y1, xs] = rows[r];
      for (let i = 0; i < xs.length - 1; i++) {
        const x0 = xs[i];
        const x1 = xs[i + 1];
        ctx.fillStyle = (r + i) % 2 === 0 ? altHex : baseHex;
        ctx.fillRect(x0 + 1, y0 + 1, x1 - x0 - 2, y1 - y0 - 2);
        ctx.fillStyle = `rgba(0, 0, 0, ${0.05 + nextRand() * 0.16})`;
        ctx.fillRect(x0 + 1, y0 + 1, x1 - x0 - 2, y1 - y0 - 2);
        ctx.strokeStyle = 'rgba(255, 240, 215, 0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x0 + 2, y0 + 2);
        ctx.lineTo(x1 - 2, y0 + 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(4, 4, 8, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      }
    }
    // Soot / damp grime gradient darkening bottom of masonry walls
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.05)');
    grad.addColorStop(0.62, 'rgba(0, 0, 0, 0.12)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.48)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }

  // Deterministic stone grain pitting & mineral flecks
  for (let i = 0; i < 240; i++) {
    const gx = Math.floor(nextRand() * 128);
    const gy = Math.floor(nextRand() * 128);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,245,230,0.06)' : 'rgba(0,0,0,0.22)';
    ctx.fillRect(gx, gy, i % 5 === 0 ? 3 : 2, 2);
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
    if (child.geometry && !child.userData?.sharedGeometry && !child.geometry.userData?.sharedGeometry) {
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
// Gothic-to-Inferno Architectural Set-Pieces & Molten Lava Shaders
// ---------------------------------------------------------------------------

const MOLTEN_LAVA_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    float t = uTime * uSpeed;
    float swell = sin(worldPosition.x * 0.65 + t * 0.85) * cos(worldPosition.z * 0.65 - t * 0.7) * 0.045;
    worldPosition.y += swell;
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const MOLTEN_LAVA_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uScale;
  uniform float uSpeed;
  uniform float uEmissiveBoost;
  uniform float uOpacity;
  uniform vec3 uColorHot;
  uniform vec3 uColorMid;
  uniform vec3 uColorCrust;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float val = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      val += amp * noise2D(p);
      p = rot * p * 2.03 + vec2(13.7, 7.3);
      amp *= 0.5;
    }
    return val;
  }

  void main() {
    float t = uTime * uSpeed;
    vec2 p = vWorldPos.xz * (0.42 * uScale);

    // Multi-octave convective flow domain warp
    vec2 warp = vec2(
      fbm(p + vec2(t * 0.14, -t * 0.09)),
      fbm(p + vec2(-t * 0.11, t * 0.13) + vec2(5.2, 1.3))
    );
    vec2 warpedP = p + (warp - 0.5) * 1.65;

    // Cooled basalt crust plates parting along bright ridged magma convection veins
    float plateField = fbm(warpedP + vec2(t * 0.06, t * 0.04));
    float fineField = fbm(warpedP * 2.15 - vec2(t * 0.12, -t * 0.08));
    float ridgePrimary = 1.0 - abs(plateField * 2.0 - 1.0);
    float ridgeSecondary = 1.0 - abs(fineField * 2.0 - 1.0);
    float veinMask = clamp(pow(ridgePrimary, 2.6) * 1.15 + pow(ridgeSecondary, 3.8) * 0.55, 0.0, 1.0);

    // Incandescent yellow-white core along widest magma fissures
    float corePulse = 0.86 + 0.14 * sin(t * 2.8 + plateField * 8.0);
    float hotCore = smoothstep(0.58, 0.96, veinMask) * corePulse;
    float midGlow = smoothstep(0.18, 0.72, veinMask);

    // Dark textured basalt crust plates with faint ember edge bleed
    vec3 crustCol = uColorCrust * (0.78 + 0.44 * fineField);
    vec3 col = mix(crustCol, uColorMid * uEmissiveBoost, midGlow);
    col = mix(col, uColorHot * (uEmissiveBoost * 1.18), hotCore);

    gl_FragColor = vec4(col, uOpacity);
  }
`;

function rgbTupleToColor(tuple, fallbackHex) {
  if (Array.isArray(tuple) && tuple.length >= 3) {
    return new THREE.Color().setRGB(tuple[0], tuple[1], tuple[2], THREE.SRGBColorSpace);
  }
  return new THREE.Color(fallbackHex);
}

export function createMoltenLavaMaterial(options = {}) {
  const hotColor = options.hotColor instanceof THREE.Color
    ? options.hotColor.clone()
    : new THREE.Color(options.hotColor || '#ffae24');
  const midColor = options.midColor instanceof THREE.Color
    ? options.midColor.clone()
    : new THREE.Color(options.midColor || '#c92e04');
  const crustColor = options.crustColor instanceof THREE.Color
    ? options.crustColor.clone()
    : new THREE.Color(options.crustColor || '#120b0e');

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uScale: { value: safeNum(options.scale, 1.0) },
      uSpeed: { value: safeNum(options.speed, 1.0) },
      uEmissiveBoost: { value: safeNum(options.emissiveBoost, 0.62) },
      uOpacity: { value: safeNum(options.opacity, 1.0) },
      uColorHot: { value: hotColor },
      uColorMid: { value: midColor },
      uColorCrust: { value: crustColor },
    },
    vertexShader: MOLTEN_LAVA_VERTEX_SHADER,
    fragmentShader: MOLTEN_LAVA_FRAGMENT_SHADER,
    side: options.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
    transparent: Boolean(options.transparent),
  });
  mat.userData.isMoltenLavaShader = true;
  return mat;
}

export function createStoneGargoyleMesh({
  scale = 1.0,
  spoutsLava = false,
  fallHeight = 1.8,
  lavaColor = '#ff5a0a',
} = {}) {
  const root = new THREE.Group();
  root.name = 'stone_gargoyle';

  const s = Math.max(0.2, safeNum(scale, 1.0));
  const fh = Math.max(0.4, safeNum(fallHeight, 1.8));
  const doesSpout = Boolean(spoutsLava);

  const stoneMat = makeStdMat('#2d3038', { roughness: 0.84, metalness: 0.16, flatShading: true });
  const darkStoneMat = makeStdMat('#191b22', { roughness: 0.9, metalness: 0.14, flatShading: true });
  const wingStoneMat = makeStdMat('#23252d', { roughness: 0.86, metalness: 0.15, doubleSided: true, flatShading: true });
  const eyeMat = makeStdMat(doesSpout ? '#ff9d2e' : '#b45309', {
    roughness: 0.2,
    metalness: 0.15,
    emissive: doesSpout ? lavaColor : '#7c2d12',
    emissiveIntensity: doesSpout ? 2.1 : 0.65,
  });

  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'gargoyle_body';
  bodyGroup.scale.setScalar(s);
  root.add(bodyGroup);

  // Perched beveled stone plinth & gothic corbel bracket
  addMesh(bodyGroup, new THREE.BoxGeometry(0.56, 0.12, 0.62), darkStoneMat, [0, -0.06, 0.08], [0, 0, 0], [1, 1, 1], 'gargoyle_plinth');
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.24, 0.08, 0.3, 6), darkStoneMat, [0, -0.26, 0.02]);

  // Crouched stone haunches, muscular chest, and dorsal spine ridges
  addMesh(bodyGroup, new THREE.BoxGeometry(0.36, 0.24, 0.34), stoneMat, [0, 0.12, -0.06]);
  addMesh(bodyGroup, new THREE.BoxGeometry(0.38, 0.32, 0.34), stoneMat, [0, 0.28, 0.08], [0.35, 0, 0]);
  for (let i = 0; i < 3; i++) {
    addMesh(bodyGroup, new THREE.ConeGeometry(0.038, 0.12, 4), darkStoneMat, [0, 0.38 - i * 0.08, -0.08 - i * 0.07], [-0.5, 0, 0]);
  }

  // Clawed stone forelegs gripping the plinth rim
  for (const side of [-1, 1]) {
    addMesh(bodyGroup, new THREE.CylinderGeometry(0.055, 0.044, 0.34, 6), stoneMat, [side * 0.17, 0.14, 0.22], [0.28, 0, -side * 0.12]);
    addMesh(bodyGroup, new THREE.BoxGeometry(0.11, 0.06, 0.14), darkStoneMat, [side * 0.18, 0.02, 0.32]);
    for (let c = -1; c <= 1; c++) {
      addMesh(bodyGroup, new THREE.ConeGeometry(0.018, 0.07, 4), darkStoneMat, [side * 0.18 + c * 0.032, 0.01, 0.4], [Math.PI * 0.42, 0, 0]);
    }
  }

  // Horned roaring stone head with open jaw
  const head = new THREE.Group();
  head.name = 'gargoyle_head';
  head.position.set(0, 0.47, 0.24);
  bodyGroup.add(head);

  addMesh(head, new THREE.BoxGeometry(0.24, 0.2, 0.26), stoneMat, [0, 0, 0]);
  addMesh(head, new THREE.BoxGeometry(0.16, 0.1, 0.18), stoneMat, [0, -0.02, 0.15]);
  addMesh(head, new THREE.BoxGeometry(0.14, 0.07, 0.16), darkStoneMat, [0, -0.1, 0.14], [doesSpout ? 0.55 : 0.2, 0, 0]);
  addMesh(head, new THREE.SphereGeometry(0.028, 6, 6), eyeMat, [-0.06, 0.03, 0.125]);
  addMesh(head, new THREE.SphereGeometry(0.028, 6, 6), eyeMat, [0.06, 0.03, 0.125]);
  head.add(createCurvedHorn(-1, 0.34, 0.036, darkStoneMat));
  head.add(createCurvedHorn(1, 0.34, 0.036, darkStoneMat));

  // Swept folded/spread gothic stone bat wings
  const wingL = createBatWing(-1, 0.72, wingStoneMat, darkStoneMat, 'gargoyle_wing');
  const wingR = createBatWing(1, 0.72, wingStoneMat, darkStoneMat, 'gargoyle_wing');
  wingL.pivot.position.set(-0.14, 0.36, -0.04);
  wingR.pivot.position.set(0.14, 0.36, -0.04);
  wingL.pivot.rotation.set(-0.18, 0.55, 0.34);
  wingR.pivot.rotation.set(-0.18, -0.55, -0.34);
  wingL.outer.rotation.y = 0.42;
  wingR.outer.rotation.y = -0.42;
  bodyGroup.add(wingL.pivot, wingR.pivot);

  // Curled stone tail
  addMesh(bodyGroup, new THREE.CylinderGeometry(0.026, 0.044, 0.42, 6), darkStoneMat, [0, 0.12, -0.26], [1.15, 0, 0]);
  addMesh(bodyGroup, new THREE.ConeGeometry(0.045, 0.12, 4), darkStoneMat, [0, 0.06, -0.46], [-Math.PI * 0.5, 0, 0]);

  // Optional glowing vertical molten lava stream pouring from the gargoyle's jaw
  const lavaFalls = [];
  if (doesSpout) {
    const jawY = 0.37 * s;
    const jawZ = 0.43 * s;

    const coreMat = makeStdMat('#ffae2b', {
      roughness: 0.18,
      metalness: 0.05,
      emissive: lavaColor,
      emissiveIntensity: 2.35,
    });
    const sheathMat = makeStdMat('#ff4d00', {
      roughness: 0.22,
      metalness: 0.05,
      emissive: '#ff6a00',
      emissiveIntensity: 1.65,
      transparent: true,
      opacity: 0.46,
      doubleSided: true,
    });

    // Molten magma pool inside jaw
    addMesh(root, new THREE.SphereGeometry(0.072 * s, 8, 8), coreMat, [0, jawY, jawZ]);

    // Vertical pouring magma core column
    const coreStream = addMesh(
      root,
      new THREE.CylinderGeometry(0.045 * s, 0.072 * s, fh, 8),
      coreMat,
      [0, jawY - fh * 0.5, jawZ + 0.04 * s],
      [0, 0, 0],
      [1, 1, 1],
      'gargoyle_lava_fall'
    );
    coreStream.castShadow = false;

    // Outer translucent fiery cascade sheath
    const sheathStream = addMesh(
      root,
      new THREE.CylinderGeometry(0.08 * s, 0.13 * s, fh, 8, 1, true),
      sheathMat,
      [0, jawY - fh * 0.5, jawZ + 0.04 * s],
      [0, 0, 0],
      [1, 1, 1],
      'gargoyle_lava_sheath'
    );
    sheathStream.castShadow = false;

    // Base molten splash ring & pool froth
    const splashY = jawY - fh;
    const splashRing = addMesh(
      root,
      new THREE.TorusGeometry(0.17 * s, 0.045 * s, 6, 14),
      coreMat,
      [0, splashY + 0.03, jawZ + 0.04 * s],
      [Math.PI * 0.5, 0, 0]
    );
    splashRing.castShadow = false;

    lavaFalls.push({
      core: coreStream,
      sheath: sheathStream,
      splash: splashRing,
      coreMat,
      sheathMat,
      phase: (s * 13.7 + fh * 3.1) % TWO_PI,
    });
  }

  root.userData = {
    type: 'stone_gargoyle',
    scale: s,
    spoutsLava: doesSpout,
    fallHeight: fh,
    lavaFalls,
  };

  return root;
}

export function createGothicSetPieceGroup(layout) {
  const root = new THREE.Group();
  const floorNum = layout?.floorNum || 1;
  const profile = layout?.profile || getFloorArchProfile(floorNum);
  root.name = `gothic_set_pieces_floor_${floorNum}`;

  const lavaMaterials = [];
  const lavaFalls = [];

  if (!layout) {
    root.userData = {
      floorNum,
      profile,
      lavaMaterials,
      lavaFalls,
      emberSystem: null,
      lavaPit: false,
      counts: { arches: 0, buttresses: 0, gargoyles: 0, chains: 0, props: 0, lavaChannels: 0, monoliths: 0 },
    };
    return root;
  }

  const stoneBaseCol = rgbTupleToColor(profile.stoneTint, '#353844');
  const wallBaseCol = rgbTupleToColor(profile.wallTint, '#3c404e');
  const mortarCol = rgbTupleToColor(profile.mortarTint, '#111218');
  const lavaGlowCol = rgbTupleToColor(profile.lavaGlowColor, '#ff5a0a');
  const lavaHex = `#${lavaGlowCol.getHexString()}`;

  const stoneRoughness = clamp(0.88 - safeNum(profile.wetSpecularity, 0.4) * 0.36, 0.42, 0.92);
  const pbrIds = resolveFloorPbrSetIds(floorNum, false);
  const wallPbr = getArpgPbrTextureSet(pbrIds.wall);
  const obsidianPbr = getArpgPbrTextureSet('obsidian_inferno') || wallPbr;
  const ironPbr = getArpgPbrTextureSet(pbrIds.iron);

  // When PBR albedo maps are loaded, lift base tint so dark stone textures retain crisp detail under firelight
  const archTint = wallPbr ? wallBaseCol.clone().lerp(new THREE.Color('#d8d4cc'), 0.62) : wallBaseCol;
  const darkTint = wallPbr ? stoneBaseCol.clone().lerp(new THREE.Color('#a8a29a'), 0.52) : stoneBaseCol.clone().multiplyScalar(0.68);
  const obsTint = obsidianPbr ? new THREE.Color('#968894') : new THREE.Color('#16121b');

  const archStoneMat = makeStdMat(archTint, { roughness: stoneRoughness, metalness: 0.22 });
  const darkMasonryMat = makeStdMat(darkTint, { roughness: stoneRoughness + 0.06, metalness: 0.2 });
  const recessedMat = makeStdMat(mortarCol.clone().multiplyScalar(0.5), { roughness: 0.96, metalness: 0.05 });
  const boneMat = makeStdMat('#cfc7b4', { roughness: 0.72, metalness: 0.1 });
  const ironMat = makeStdMat(ironPbr ? '#8d929c' : '#2b2f38', { roughness: 0.48, metalness: 0.78 });
  const heavyIronMat = makeStdMat(ironPbr ? '#767a84' : '#1e2026', { roughness: 0.44, metalness: 0.84 });
  const obsidianMat = makeStdMat(obsTint, { roughness: obsidianPbr ? 0.56 : 0.32, metalness: 0.38, flatShading: !obsidianPbr });

  applyPbrMapsToMaterial(archStoneMat, wallPbr, { normalScale: 1.15 });
  applyPbrMapsToMaterial(darkMasonryMat, wallPbr, { normalScale: 1.05 });
  applyPbrMapsToMaterial(obsidianMat, obsidianPbr, { normalScale: 1.35 });
  applyPbrMapsToMaterial(ironMat, ironPbr, { normalScale: 1.1 });
  applyPbrMapsToMaterial(heavyIronMat, ironPbr, { normalScale: 1.2 });
  const emberVeinMat = makeStdMat(lavaHex, {
    roughness: 0.2,
    metalness: 0.15,
    emissive: lavaHex,
    emissiveIntensity: 1.85,
  });

  // Helper to compose parent * child instance matrices cleanly without allocations
  const _pObj = new THREE.Object3D();
  const _cObj = new THREE.Object3D();
  const _mOut = new THREE.Matrix4();
  const writePart = (inst, idx, pos, rot, scl) => {
    _cObj.position.set(pos[0], pos[1], pos[2]);
    _cObj.rotation.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0);
    _cObj.scale.set(scl ? scl[0] : 1, scl ? scl[1] : 1, scl ? scl[2] : 1);
    _cObj.updateMatrix();
    _mOut.multiplyMatrices(_pObj.matrix, _cObj.matrix);
    inst.setMatrixAt(idx, _mOut);
  };

  // 1) Pointed Gothic Lancet Arches (GPU InstancedMesh batch: 4 draw calls total!)
  const arches = layout.arches || [];
  if (arches.length > 0) {
    const archesGroup = new THREE.Group();
    archesGroup.name = 'gothic_arches';
    root.add(archesGroup);

    const aCount = arches.length;
    const isBoneStyle = arches[0]?.style === 'warped_ossuary';
    const mainArchMat = isBoneStyle ? boneMat : archStoneMat;
    const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
    const finialGeo = new THREE.ConeGeometry(0.085, 0.22, 4);

    // 4 main stone/bone pieces per arch (2 jambs + 2 pointed ogive ribs)
    const instMain = new THREE.InstancedMesh(unitBoxGeo, mainArchMat, aCount * 4);
    // 4 dark masonry caps/bases per arch (2 bases + 2 capitals)
    const instTrim = new THREE.InstancedMesh(unitBoxGeo, darkMasonryMat, aCount * 4);
    const instFinial = new THREE.InstancedMesh(finialGeo, darkMasonryMat, aCount);
    const instRecess = new THREE.InstancedMesh(unitBoxGeo, recessedMat, aCount);
    instMain.castShadow = true;
    instMain.receiveShadow = true;

    for (let i = 0; i < aCount; i++) {
      const a = arches[i];
      _pObj.position.set(a.x, 0, a.y);
      _pObj.rotation.set(0, engineAngleToThreeYaw(a.angle), a.style === 'warped_ossuary' ? (i % 2 === 0 ? 1 : -1) * 0.065 : 0);
      _pObj.scale.set(1, 1, 1);
      _pObj.updateMatrix();

      const w = safeNum(a.width, 0.92);
      const h = safeNum(a.height, 1.38);
      const jambH = h * 0.62;
      const ribLen = Math.hypot(w * 0.44, h - jambH) * 1.06;
      const ribTilt = Math.atan2(w * 0.44, h - jambH);

      writePart(instMain, i * 4, [-w * 0.44, jambH * 0.5, 0.02], null, [0.11, jambH, 0.12]);
      writePart(instMain, i * 4 + 1, [w * 0.44, jambH * 0.5, 0.02], null, [0.11, jambH, 0.12]);
      writePart(instMain, i * 4 + 2, [-w * 0.22, jambH + (h - jambH) * 0.5, 0.03], [0, 0, -ribTilt], [0.1, ribLen, 0.13]);
      writePart(instMain, i * 4 + 3, [w * 0.22, jambH + (h - jambH) * 0.5, 0.03], [0, 0, ribTilt], [0.1, ribLen, 0.13]);

      writePart(instTrim, i * 4, [-w * 0.44, 0.05, 0.03], null, [0.16, 0.1, 0.16]);
      writePart(instTrim, i * 4 + 1, [w * 0.44, 0.05, 0.03], null, [0.16, 0.1, 0.16]);
      writePart(instTrim, i * 4 + 2, [-w * 0.44, jambH, 0.03], null, [0.15, 0.08, 0.15]);
      writePart(instTrim, i * 4 + 3, [w * 0.44, jambH, 0.03], null, [0.15, 0.08, 0.15]);

      writePart(instFinial, i, [0, h + 0.08, 0.04], null, [1, 1, 1]);
      writePart(instRecess, i, [0, h * 0.42, -0.02], null, [w * 0.72, h * 0.78, 0.03]);
    }
    instMain.instanceMatrix.needsUpdate = true;
    instTrim.instanceMatrix.needsUpdate = true;
    instFinial.instanceMatrix.needsUpdate = true;
    instRecess.instanceMatrix.needsUpdate = true;
    archesGroup.add(instMain, instTrim, instFinial, instRecess);
  }

  // 2) Wall Buttresses, Ossuary Bone Ribs & Lava-Tube Ribs (GPU InstancedMesh batch: 2-3 draw calls total!)
  const buttresses = layout.buttresses || [];
  if (buttresses.length > 0) {
    const buttressesGroup = new THREE.Group();
    buttressesGroup.name = 'gothic_buttresses';
    root.add(buttressesGroup);

    const bCount = buttresses.length;
    const style = buttresses[0]?.style || 'gothic_fluted';
    if (style === 'lava_rib') {
      const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
      const instObs = new THREE.InstancedMesh(unitBoxGeo, obsidianMat, bCount * 2);
      const instVein = new THREE.InstancedMesh(unitBoxGeo, emberVeinMat, bCount);
      for (let i = 0; i < bCount; i++) {
        const b = buttresses[i];
        const h = safeNum(b.height, profile.wallHeight || 1.6);
        const warp = safeNum(b.warp, 0);
        const twist = warp > 0 ? Math.sin(b.x * 2.3 + b.y * 1.7) * warp * 0.22 : 0;
        _pObj.position.set(b.x, 0, b.y);
        _pObj.rotation.set(0, engineAngleToThreeYaw(b.angle), twist);
        _pObj.scale.set(1, 1, 1);
        _pObj.updateMatrix();
        writePart(instObs, i * 2, [0, h * 0.32, 0.08], [0.14, 0, 0], [0.24, h * 0.65, 0.26]);
        writePart(instObs, i * 2 + 1, [0, h * 0.78, 0.18], [-0.26, 0, 0], [0.18, h * 0.48, 0.22]);
        writePart(instVein, i, [0, h * 0.48, 0.2], null, [0.055, h * 0.85, 0.06]);
      }
      instObs.instanceMatrix.needsUpdate = true;
      instVein.instanceMatrix.needsUpdate = true;
      buttressesGroup.add(instObs, instVein);
    } else if (style === 'bone_buttress') {
      const cylGeo = new THREE.CylinderGeometry(0.08, 0.11, 1, 6);
      const ringGeo = new THREE.TorusGeometry(0.11, 0.025, 5, 10);
      const instBone = new THREE.InstancedMesh(cylGeo, boneMat, bCount * 2);
      const instRing = new THREE.InstancedMesh(ringGeo, ironMat, bCount);
      for (let i = 0; i < bCount; i++) {
        const b = buttresses[i];
        const h = safeNum(b.height, profile.wallHeight || 1.6);
        const warp = safeNum(b.warp, 0);
        const twist = warp > 0 ? Math.sin(b.x * 2.3 + b.y * 1.7) * warp * 0.22 : 0;
        _pObj.position.set(b.x, 0, b.y);
        _pObj.rotation.set(0, engineAngleToThreeYaw(b.angle), twist);
        _pObj.scale.set(1, 1, 1);
        _pObj.updateMatrix();
        writePart(instBone, i * 2, [0, h * 0.34, 0.08], [0.16, 0, 0], [1.05, h * 0.65, 1.05]);
        writePart(instBone, i * 2 + 1, [0, h * 0.76, 0.16], [-0.28, 0, 0], [0.78, h * 0.46, 0.78]);
        writePart(instRing, i, [0, h * 0.52, 0.12], [Math.PI * 0.5, 0, 0], [1, 1, 1]);
      }
      instBone.instanceMatrix.needsUpdate = true;
      instRing.instanceMatrix.needsUpdate = true;
      buttressesGroup.add(instBone, instRing);
    } else {
      const plinthGeo = new THREE.BoxGeometry(0.28, 0.28, 0.32);
      const shaftGeo = new THREE.CylinderGeometry(0.095, 0.125, 1, 6);
      const pinGeo = new THREE.ConeGeometry(0.11, 0.34, 4);
      const instPlinth = new THREE.InstancedMesh(plinthGeo, darkMasonryMat, bCount);
      const instShaft = new THREE.InstancedMesh(shaftGeo, archStoneMat, bCount);
      const instPin = new THREE.InstancedMesh(pinGeo, darkMasonryMat, bCount);
      for (let i = 0; i < bCount; i++) {
        const b = buttresses[i];
        const h = safeNum(b.height, profile.wallHeight || 1.6);
        const warp = safeNum(b.warp, 0);
        const twist = warp > 0 ? Math.sin(b.x * 2.3 + b.y * 1.7) * warp * 0.22 : 0;
        _pObj.position.set(b.x, 0, b.y);
        _pObj.rotation.set(0, engineAngleToThreeYaw(b.angle), twist);
        _pObj.scale.set(1, 1, 1);
        _pObj.updateMatrix();
        writePart(instPlinth, i, [0, 0.14, 0.1], null, [1, 1, 1]);
        writePart(instShaft, i, [0, h * 0.48, 0.08], null, [1, h * 0.82, 1]);
        writePart(instPin, i, [0, h * 0.96, 0.08], null, [1, 1, 1]);
      }
      instPlinth.instanceMatrix.needsUpdate = true;
      instShaft.instanceMatrix.needsUpdate = true;
      instPin.instanceMatrix.needsUpdate = true;
      buttressesGroup.add(instPlinth, instShaft, instPin);
    }
  }

  // 3) Perched Winged Stone Gargoyles & Lava-Spouting Jaw Streams (supports prop_gargoyle.glb override!)
  const gargoyles = layout.gargoyles || [];
  if (gargoyles.length > 0) {
    const gargoylesGroup = new THREE.Group();
    gargoylesGroup.name = 'gothic_gargoyles';
    root.add(gargoylesGroup);
    const gargoyleFactory = glbPropOverrideRegistry.get('prop_gargoyle') || null;

    for (let i = 0; i < gargoyles.length; i++) {
      const g = gargoyles[i];
      const fallHeight = Math.max(0.55, safeNum(g.z, 1.5) - safeNum(g.fallBottomZ, 0.02));
      const gScale = safeNum(g.scale, 0.85);
      let gMesh = null;
      if (gargoyleFactory) {
        const customGarg = gargoyleFactory({ scale: gScale, spoutsLava: Boolean(g.spoutsLava) });
        if (customGarg) {
          gMesh = new THREE.Group();
          gMesh.name = 'glb_stone_gargoyle';
          customGarg.scale.multiplyScalar(gScale);
          gMesh.add(customGarg);
          if (g.spoutsLava) {
            const streamGroup = createStoneGargoyleMesh({
              scale: gScale,
              spoutsLava: true,
              fallHeight,
              lavaColor: lavaHex,
            });
            // Keep only the animated lava fall stream child while using the Tripo sculpted gargoyle body
            const falls = [];
            for (const ch of [...streamGroup.children]) {
              if (ch.name === 'gargoyle_lava_fall') {
                gMesh.add(ch);
              } else {
                disposeObject3D(ch);
              }
            }
            if (Array.isArray(streamGroup.userData?.lavaFalls)) {
              falls.push(...streamGroup.userData.lavaFalls);
            }
            gMesh.userData.lavaFalls = falls;
          }
        }
      }
      if (!gMesh) {
        gMesh = createStoneGargoyleMesh({
          scale: gScale,
          spoutsLava: Boolean(g.spoutsLava),
          fallHeight,
          lavaColor: lavaHex,
        });
      }
      gMesh.position.set(g.x, safeNum(g.z, 1.5), g.y);
      gMesh.rotation.y = engineAngleToThreeYaw(g.angle);
      if (g.monolith) gMesh.userData.monolith = true;
      gargoylesGroup.add(gMesh);

      if (Array.isArray(gMesh.userData?.lavaFalls)) {
        for (const lf of gMesh.userData.lavaFalls) {
          lf.phase += i * 1.17;
          lavaFalls.push(lf);
        }
      }
    }
  }

  // 4) Catenary Draped Iron Chains & Floor 5 Colossal Island Anchor Chains
  const chains = layout.chains || [];
  if (chains.length > 0) {
    const chainsGroup = new THREE.Group();
    chainsGroup.name = 'gothic_chains';
    root.add(chainsGroup);

    const stdLinks = [];
    const heavyLinks = [];
    const p0 = new THREE.Vector3();
    const p1 = new THREE.Vector3();
    const pt = new THREE.Vector3();
    const nextPt = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const quat = new THREE.Quaternion();
    const altQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI * 0.5);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < chains.length; i++) {
      const c = chains[i];
      p0.set(c.ax, safeNum(c.az, 1.5), c.ay);
      p1.set(c.bx, safeNum(c.bz, 1.5), c.by);
      const dist = p0.distanceTo(p1);
      const isHeavy = Boolean(c.heavy);
      const step = isHeavy ? 0.28 : 0.16;
      const count = Math.max(6, Math.min(36, Math.round(dist / step)));
      const sag = safeNum(c.sag, 0.5);

      for (let k = 0; k < count; k++) {
        const u = (k + 0.5) / count;
        const uNext = Math.min(1, (k + 1.0) / count);
        pt.lerpVectors(p0, p1, u);
        pt.y -= 4 * sag * u * (1 - u);
        nextPt.lerpVectors(p0, p1, uNext);
        nextPt.y -= 4 * sag * uNext * (1 - uNext);
        tangent.subVectors(nextPt, pt);
        if (tangent.lengthSq() < 1e-6) tangent.set(1, 0, 0);
        else tangent.normalize();

        quat.setFromUnitVectors(up, tangent);
        if (k % 2 === 1) quat.multiply(altQuat);

        const targetList = isHeavy ? heavyLinks : stdLinks;
        targetList.push({
          pos: pt.clone(),
          quat: quat.clone(),
        });
      }

      if (isHeavy) {
        // Colossal ember-heated anchor shackle at the obsidian island rim
        addMesh(chainsGroup, new THREE.TorusGeometry(0.24, 0.065, 6, 12), heavyIronMat, [c.ax, safeNum(c.az, 0.25), c.ay], [Math.PI * 0.5, 0, 0]);
        addMesh(chainsGroup, new THREE.CylinderGeometry(0.14, 0.18, 0.32, 6), emberVeinMat, [c.ax, safeNum(c.az, 0.25) - 0.1, c.ay]);
      }
    }

    if (stdLinks.length > 0) {
      const linkGeo = new THREE.TorusGeometry(0.068, 0.022, 5, 8);
      const inst = new THREE.InstancedMesh(linkGeo, ironMat, stdLinks.length);
      inst.name = 'draped_iron_chains';
      inst.castShadow = true;
      for (let i = 0; i < stdLinks.length; i++) {
        dummy.position.copy(stdLinks[i].pos);
        dummy.quaternion.copy(stdLinks[i].quat);
        dummy.scale.set(1, 1.35, 1);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      chainsGroup.add(inst);
    }

    if (heavyLinks.length > 0) {
      const heavyGeo = new THREE.TorusGeometry(0.14, 0.044, 6, 10);
      const instHeavy = new THREE.InstancedMesh(heavyGeo, heavyIronMat, heavyLinks.length);
      instHeavy.name = 'anchor_iron_chains';
      instHeavy.castShadow = true;
      for (let i = 0; i < heavyLinks.length; i++) {
        dummy.position.copy(heavyLinks[i].pos);
        dummy.quaternion.copy(heavyLinks[i].quat);
        dummy.scale.set(1, 1.4, 1);
        dummy.updateMatrix();
        instHeavy.setMatrixAt(i, dummy.matrix);
      }
      instHeavy.instanceMatrix.needsUpdate = true;
      chainsGroup.add(instHeavy);
    }
  }

  // 5) Gothic & Volcanic Props (Sarcophagi, Rusted Portcullis Bars, Lava Stalagmites)
  const props = layout.props || [];
  if (props.length > 0) {
    const propsGroup = new THREE.Group();
    propsGroup.name = 'gothic_props';
    root.add(propsGroup);

    for (let i = 0; i < props.length; i++) {
      const p = props[i];
      const pg = new THREE.Group();
      pg.position.set(p.x, safeNum(p.z, 0), p.y);
      pg.rotation.y = engineAngleToThreeYaw(safeNum(p.angle, 0));
      pg.scale.setScalar(safeNum(p.scale, 1));

      if (p.type === 'sarcophagus') {
        pg.name = 'prop_sarcophagus';
        const sarcFactory = glbPropOverrideRegistry.get('prop_sarcophagus') || null;
        const customSarc = sarcFactory ? sarcFactory({ scale: safeNum(p.scale, 1) }) : null;
        if (customSarc) {
          pg.add(customSarc);
        } else {
          // Stepped gothic stone coffin base
          addMesh(pg, new THREE.BoxGeometry(1.18, 0.14, 0.68), darkMasonryMat, [0, 0.07, 0]);
          addMesh(pg, new THREE.BoxGeometry(1.06, 0.36, 0.56), archStoneMat, [0, 0.32, 0]);
          // Slightly ajar cracked stone lid + gothic cross ridge
          const lid = new THREE.Group();
          lid.position.set(0.05, 0.54, 0.04);
          lid.rotation.y = 0.09;
          addMesh(lid, new THREE.BoxGeometry(1.1, 0.1, 0.6), darkMasonryMat, [0, 0, 0]);
          addMesh(lid, new THREE.BoxGeometry(0.76, 0.05, 0.1), archStoneMat, [0, 0.06, 0]);
          addMesh(lid, new THREE.BoxGeometry(0.1, 0.05, 0.36), archStoneMat, [-0.14, 0.06, 0]);
          pg.add(lid);
        }
      } else if (p.type === 'portcullis') {
        pg.name = 'prop_portcullis';
        // Heavy gothic gateway lintel & rusted iron spear-tipped bars
        addMesh(pg, new THREE.BoxGeometry(1.75, 0.22, 0.24), darkMasonryMat, [0, 1.58, 0]);
        for (let b = -3; b <= 3; b++) {
          const bx = b * 0.22;
          addMesh(pg, new THREE.CylinderGeometry(0.025, 0.025, 1.48, 6), ironMat, [bx, 0.82, 0]);
          addMesh(pg, new THREE.ConeGeometry(0.036, 0.14, 4), ironMat, [bx, 0.07, 0], [Math.PI, 0, 0]);
        }
        for (const cy of [0.42, 0.92, 1.38]) {
          addMesh(pg, new THREE.BoxGeometry(1.52, 0.06, 0.06), ironMat, [0, cy, 0]);
        }
      } else if (p.type === 'lava_stalagmite') {
        pg.name = 'prop_lava_stalagmite';
        // Clustered jagged dark-basalt volcanic spires
        addMesh(pg, new THREE.ConeGeometry(0.24, 0.86, 5), obsidianMat, [0, 0.43, 0]);
        addMesh(pg, new THREE.ConeGeometry(0.16, 0.56, 5), obsidianMat, [0.18, 0.28, 0.1], [0.12, 0, -0.18]);
        addMesh(pg, new THREE.ConeGeometry(0.14, 0.48, 5), obsidianMat, [-0.16, 0.24, -0.08], [-0.1, 0, 0.16]);
        addMesh(pg, new THREE.RingGeometry(0.18, 0.32, 8), emberVeinMat, [0, 0.02, 0], [-Math.PI * 0.5, 0, 0]);
      }

      propsGroup.add(pg);
    }
  }

  // 6) Sub-Floor Glowing Lava Channels / Fissures
  const lavaChannels = layout.lavaChannels || [];
  if (lavaChannels.length > 0) {
    const lavaChannelsGroup = new THREE.Group();
    lavaChannelsGroup.name = 'gothic_lava_channels';
    root.add(lavaChannelsGroup);

    const hotCol = lavaGlowCol.clone().lerp(new THREE.Color('#ffae24'), 0.55);
    const channelLavaMat = createMoltenLavaMaterial({
      hotColor: hotCol,
      midColor: lavaGlowCol,
      crustColor: '#120b0e',
      scale: 1.45,
      speed: 0.9,
      emissiveBoost: 0.62 + safeNum(profile.lavaUnderlight, 0.3) * 0.16,
      doubleSided: true,
    });
    lavaMaterials.push(channelLavaMat);

    for (let i = 0; i < lavaChannels.length; i++) {
      const ch = lavaChannels[i];
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(ch.w, ch.h, 8, 8), channelLavaMat);
      plane.rotation.x = -Math.PI * 0.5;
      plane.position.set(ch.x, safeNum(ch.z, -1.0), ch.y);
      plane.receiveShadow = false;
      plane.castShadow = false;
      lavaChannelsGroup.add(plane);
    }
  }

  // 7) Floor 5 Malakor Obsidian Lava Pit Arena
  let monolithCount = 0;
  if (layout.lavaPit) {
    const pit = layout.lavaPit;
    const lavaPitGroup = new THREE.Group();
    lavaPitGroup.name = 'malakor_lava_pit';
    root.add(lavaPitGroup);

    // Churning Molten Magma Sea below the Obsidian Island
    const pitLavaMat = createMoltenLavaMaterial({
      hotColor: '#ffb833',
      midColor: '#c92e04',
      crustColor: '#120a0d',
      scale: 2.35,
      speed: 1.15,
      emissiveBoost: 0.68,
      doubleSided: true,
    });
    lavaMaterials.push(pitLavaMat);

    const seaMesh = new THREE.Mesh(new THREE.CircleGeometry(pit.pitSeaRadius, 48), pitLavaMat);
    seaMesh.name = 'lava_pit_sea';
    seaMesh.rotation.x = -Math.PI * 0.5;
    seaMesh.position.set(pit.cx, pit.lavaZ, pit.cy);
    lavaPitGroup.add(seaMesh);

    // Obsidian Island Volcanic Cliff Apron & Glowing Shore Ring
    const cliffH = Math.abs(pit.lavaZ) + 0.95;
    addMesh(
      lavaPitGroup,
      new THREE.CylinderGeometry(pit.islandRadius * 0.96, pit.islandRadius * 1.14, cliffH, 16),
      obsidianMat,
      [pit.cx, -0.14 - cliffH * 0.5, pit.cy],
      [0, 0, 0],
      [1, 1, 1],
      'obsidian_island_cliff'
    );
    const shoreGlow = addMesh(
      lavaPitGroup,
      new THREE.TorusGeometry(pit.islandRadius * 1.04, 0.14, 8, 36),
      emberVeinMat,
      [pit.cx, pit.lavaZ + 0.04, pit.cy],
      [Math.PI * 0.5, 0, 0],
      [1, 1, 1],
      'lava_shore_ring'
    );
    shoreGlow.castShadow = false;

    // Stepped Gothic Obsidian Sacrificial Dais (low profile so combat stays crisp)
    const daisGroup = new THREE.Group();
    daisGroup.name = 'sacrificial_dais';
    daisGroup.position.set(pit.cx, 0, pit.cy);
    lavaPitGroup.add(daisGroup);

    addMesh(daisGroup, new THREE.CylinderGeometry(pit.daisRadius, pit.daisRadius + 0.24, 0.055, 8), obsidianMat, [0, 0.025, 0]);
    addMesh(daisGroup, new THREE.CylinderGeometry(pit.daisRadius * 0.72, pit.daisRadius * 0.78, 0.045, 8), darkMasonryMat, [0, 0.05, 0]);
    const runeRing = addMesh(
      daisGroup,
      new THREE.RingGeometry(pit.daisRadius * 0.56, pit.daisRadius * 0.66, 24),
      emberVeinMat,
      [0, 0.08, 0],
      [-Math.PI * 0.5, 0, 0]
    );
    runeRing.castShadow = false;
    for (let sIdx = 0; sIdx < 8; sIdx++) {
      const sa = (sIdx / 8) * TWO_PI;
      const sx = Math.cos(sa) * (pit.daisRadius * 0.94);
      const sz = Math.sin(sa) * (pit.daisRadius * 0.94);
      addMesh(daisGroup, new THREE.ConeGeometry(0.11, 0.42, 4), obsidianMat, [sx, 0.22, sz]);
    }

    // Towering Perimeter Obsidian Monoliths rising from the magma sea (supports prop_lava_monolith.glb override!)
    const monoliths = pit.monoliths || [];
    monolithCount = monoliths.length;
    const monolithsGroup = new THREE.Group();
    monolithsGroup.name = 'lava_pit_monoliths';
    lavaPitGroup.add(monolithsGroup);
    const monolithFactory = glbPropOverrideRegistry.get('prop_lava_monolith') || null;

    for (let mIdx = 0; mIdx < monoliths.length; mIdx++) {
      const m = monoliths[mIdx];
      const baseBottom = pit.lavaZ - 0.65;
      const totalH = Math.max(1.5, m.height - baseBottom);
      const mg = new THREE.Group();
      mg.name = `obsidian_monolith_${mIdx}`;
      mg.position.set(m.x, 0, m.y);
      mg.rotation.y = engineAngleToThreeYaw(m.angle);

      const customMono = monolithFactory ? monolithFactory({ height: totalH }) : null;
      if (customMono) {
        customMono.position.y = baseBottom;
        mg.add(customMono);
      } else {
        addMesh(mg, new THREE.CylinderGeometry(0.56, 1.04, totalH, 6), obsidianMat, [0, baseBottom + totalH * 0.5, 0]);
        // Glowing molten fissure collars & gothic iron capital beneath the gargoyle
        addMesh(mg, new THREE.TorusGeometry(0.72, 0.065, 6, 6), emberVeinMat, [0, pit.lavaZ + 0.16, 0], [Math.PI * 0.5, 0, 0]);
        addMesh(mg, new THREE.TorusGeometry(0.6, 0.048, 6, 6), emberVeinMat, [0, m.height * 0.52, 0], [Math.PI * 0.5, 0, 0]);
        addMesh(mg, new THREE.CylinderGeometry(0.68, 0.54, 0.22, 6), heavyIronMat, [0, m.height - 0.11, 0]);
      }

      monolithsGroup.add(mg);
    }
  }

  // 8) Animated Rising Volcanic Ember THREE.Points
  let emberSystem = null;
  const emitters = layout.emberEmitters || [];
  if (emitters.length > 0 || layout.lavaPit) {
    const particleCount = layout.lavaPit
      ? 220
      : clamp(Math.round(emitters.length * 14 * safeNum(profile.emberDensity, 0.8)), 36, 160);
    const positions = new Float32Array(particleCount * 3);
    const baseX = new Float32Array(particleCount);
    const baseY = new Float32Array(particleCount);
    const baseZ = new Float32Array(particleCount);
    const speedY = new Float32Array(particleCount);
    const driftAmp = new Float32Array(particleCount);
    const driftPhase = new Float32Array(particleCount);
    const maxRise = new Float32Array(particleCount);

    let seed = (floorNum * 92821 + 1986) >>> 0;
    const nextRand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    for (let i = 0; i < particleCount; i++) {
      let ex;
      let ey;
      let ez;
      if (layout.lavaPit && (emitters.length === 0 || i % 2 === 0)) {
        const ang = nextRand() * TWO_PI;
        const rad = layout.lavaPit.islandRadius * 0.65 + nextRand() * (layout.lavaPit.pitSeaRadius - layout.lavaPit.islandRadius * 0.5);
        ex = layout.lavaPit.cx + Math.cos(ang) * rad;
        ez = layout.lavaPit.cy + Math.sin(ang) * rad;
        ey = layout.lavaPit.lavaZ + 0.15;
      } else {
        const em = emitters[i % emitters.length];
        ex = em.x + (nextRand() - 0.5) * 1.4;
        ez = em.y + (nextRand() - 0.5) * 1.4;
        ey = safeNum(em.z, 0.05);
      }

      const rise = 2.6 + nextRand() * 3.4;
      const startOff = nextRand() * rise;
      baseX[i] = ex;
      baseY[i] = ey;
      baseZ[i] = ez;
      speedY[i] = 0.65 + nextRand() * 1.15;
      driftAmp[i] = 0.16 + nextRand() * 0.34;
      driftPhase[i] = nextRand() * TWO_PI;
      maxRise[i] = rise;

      positions[i * 3] = ex;
      positions[i * 3 + 1] = ey + startOff;
      positions[i * 3 + 2] = ez;
    }

    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const emberMat = new THREE.PointsMaterial({
      color: lavaGlowCol.clone().lerp(new THREE.Color('#fde047'), 0.35),
      size: layout.lavaPit ? 0.18 : 0.14,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(emberGeo, emberMat);
    points.name = 'volcanic_embers';
    points.frustumCulled = false;
    root.add(points);

    emberSystem = {
      points,
      baseX,
      baseY,
      baseZ,
      speedY,
      driftAmp,
      driftPhase,
      maxRise,
      count: particleCount,
    };
  }

  root.userData = {
    floorNum,
    profile,
    lavaMaterials,
    lavaFalls,
    emberSystem,
    lavaPit: Boolean(layout.lavaPit),
    lavaPitMeta: layout.lavaPit || null,
    counts: {
      arches: arches.length,
      buttresses: buttresses.length,
      gargoyles: gargoyles.length,
      chains: chains.length,
      props: props.length,
      lavaChannels: lavaChannels.length,
      monoliths: monolithCount,
    },
  };

  return root;
}

export function animateGothicSetPieces(setPieceGroup, time = 0) {
  if (!setPieceGroup || !setPieceGroup.userData) return;
  const t = safeNum(time, 0);
  const { lavaMaterials, lavaFalls, emberSystem } = setPieceGroup.userData;

  if (Array.isArray(lavaMaterials)) {
    for (const mat of lavaMaterials) {
      if (mat?.uniforms?.uTime) {
        mat.uniforms.uTime.value = t;
      }
    }
  }

  if (Array.isArray(lavaFalls)) {
    for (const lf of lavaFalls) {
      const pulse = 0.88 + Math.sin(t * 9.2 + lf.phase) * 0.14 + Math.cos(t * 15.4 + lf.phase) * 0.06;
      const sx = 0.92 + Math.sin(t * 11.5 + lf.phase) * 0.1;
      if (lf.core) lf.core.scale.set(sx, 1, sx);
      if (lf.sheath) {
        lf.sheath.scale.set(1.0 + Math.cos(t * 8.4 + lf.phase) * 0.14, 1, 1.0 + Math.sin(t * 8.4 + lf.phase) * 0.14);
        lf.sheath.rotation.y = t * 1.4 + lf.phase;
      }
      if (lf.splash) {
        const sp = 0.9 + Math.sin(t * 12.0 + lf.phase) * 0.16;
        lf.splash.scale.set(sp, sp, 1);
      }
      if (lf.coreMat) lf.coreMat.emissiveIntensity = 2.25 * pulse;
      if (lf.sheathMat) lf.sheathMat.emissiveIntensity = 1.55 * pulse;
    }
  }

  if (emberSystem && emberSystem.points?.geometry) {
    const posAttr = emberSystem.points.geometry.getAttribute('position');
    if (posAttr && posAttr.array) {
      const arr = posAttr.array;
      const { baseX, baseY, baseZ, speedY, driftAmp, driftPhase, maxRise, count } = emberSystem;
      for (let i = 0; i < count; i++) {
        const rise = maxRise[i];
        const yOff = ((t * speedY[i] + driftPhase[i] * 0.6) % rise + rise) % rise;
        const sway = t * 1.85 + driftPhase[i];
        arr[i * 3] = baseX[i] + Math.cos(sway) * driftAmp[i];
        arr[i * 3 + 1] = baseY[i] + yOff;
        arr[i * 3 + 2] = baseZ[i] + Math.sin(sway * 1.15) * driftAmp[i];
      }
      posAttr.needsUpdate = true;
    }
  }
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
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.localClippingEnabled = true;

  const dismemberSystem = createDismemberSystem(options.dismemberOptions || {});

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#090a0f');
  scene.fog = new THREE.FogExp2('#090a0f', 0.018);

  const viewHeight = safeNum(options.viewHeight, 14.4);
  let viewportW = Math.max(1, safeNum(options.width, canvas?.clientWidth || canvas?.width || 1280));
  let viewportH = Math.max(1, safeNum(options.height, canvas?.clientHeight || canvas?.height || 720));
  let aspect = viewportW / viewportH;
  let currentCamZoom = clamp(safeNum(dismemberSystem.killCam?.zoom, 1.0), 0.75, 2.0);
  let lastAppliedCamZoom = -1;

  const camera = new THREE.OrthographicCamera(
    -viewHeight * aspect * 0.5,
    viewHeight * aspect * 0.5,
    viewHeight * 0.5,
    -viewHeight * 0.5,
    0.1,
    180
  );
  const camTarget = new THREE.Vector3(5, 0, 5);
  camera.position.set(camTarget.x + ISO_CAM_DIST, ISO_CAM_HEIGHT, camTarget.z + ISO_CAM_DIST);
  camera.lookAt(camTarget);

  function applyCameraFrustumZoom(zoomVal, force = false) {
    const z = clamp(safeNum(zoomVal, 1.0), 0.75, 2.0);
    currentCamZoom = z;
    if (!force && Math.abs(z - lastAppliedCamZoom) < 1e-4) return;
    const effH = viewHeight / z;
    camera.left = -effH * aspect * 0.5;
    camera.right = effH * aspect * 0.5;
    camera.top = effH * 0.5;
    camera.bottom = -effH * 0.5;
    camera.updateProjectionMatrix();
    lastAppliedCamZoom = z;
  }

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
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.75) : 1;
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
    const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.75) : 1;
    renderer.setPixelRatio(dpr);
    renderer.setSize(viewportW, viewportH, false);

    applyCameraFrustumZoom(currentCamZoom, true);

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

  // Lighting: Gothic moonlight fill + warm directional key + Diablo Marine Light Radius + dynamic brazier pool
  const hemiLight = new THREE.HemisphereLight('#94a3b8', '#2a222e', 1.2);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight('#f1e8dc', 1.5);
  dirLight.position.set(16, 30, 12);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 90;
  dirLight.shadow.camera.left = -28;
  dirLight.shadow.camera.right = 28;
  dirLight.shadow.camera.top = 28;
  dirLight.shadow.camera.bottom = -28;
  dirLight.shadow.bias = -0.0012;
  scene.add(dirLight);
  scene.add(dirLight.target);

  const playerLight = new THREE.PointLight('#fb923c', 38.0, 22.0, 1.4);
  playerLight.position.set(5, 3.2, 5);
  scene.add(playerLight);

  const BRAZIER_LIGHT_COUNT = 6;
  const brazierLights = [];
  for (let i = 0; i < BRAZIER_LIGHT_COUNT; i++) {
    const pl = new THREE.PointLight('#fb923c', 0, 13.0, 1.6);
    pl.visible = false;
    scene.add(pl);
    brazierLights.push(pl);
  }

  // Fiery volcanic underlighting from sub-floor lava fissures & Floor 5 Malakor Lava Pit
  const lavaUnderLight = new THREE.PointLight('#ff5a0a', 0, 24, 1.3);
  lavaUnderLight.visible = false;
  scene.add(lavaUnderLight);

  const pitCenterLight = new THREE.PointLight('#ff4500', 0, 44, 1.1);
  pitCenterLight.visible = false;
  scene.add(pitCenterLight);

  // Scene Layers
  const staticWorldGroup = new THREE.Group();
  const dynamicPropsGroup = new THREE.Group();
  const decalGroup = new THREE.Group();
  const goreFloorDecalGroup = new THREE.Group();
  const goreWallDecalGroup = new THREE.Group();
  const entityGroup = new THREE.Group();
  const goreHalvesGroup = new THREE.Group();
  const goreDynamicFxGroup = new THREE.Group();
  const fxGroup = new THREE.Group();
  scene.add(
    staticWorldGroup,
    decalGroup,
    goreFloorDecalGroup,
    goreWallDecalGroup,
    dynamicPropsGroup,
    entityGroup,
    goreHalvesGroup,
    goreDynamicFxGroup,
    fxGroup
  );

  // Persistent Space Marine Rig (solid power armor, no red demon wispy distortion)
  const marineRig = createSpaceMarineRig();
  let tnlWispyGlobalConfig =
    options?.tnlWispy && typeof options.tnlWispy === 'object' ? { ...options.tnlWispy } : {};
  let marineWhipState = null;
  if (marineRig.userData?.tnlWispy) {
    marineWhipState = createVelocityWhipState(0, 0, 0);
  }
  entityGroup.add(marineRig);
  let lastLoadoutSig = '';

  // Dynamic Caches
  let builtStageKey = '';
  let builtDungeonRef = null;
  let lastFloorNum = null;
  let lastRenderTime = null;
  let ventMats = [];
  let brazierFlames = [];
  let brazierFlameInst = null;
  let cutsceneRefs = null;
  let activeGothicSetPieces = null;
  let activeArchProfile = null;
  const enemyRigMap = new Map();
  const enemyWhipMap = new Map();
  const enemyAliveState = new Map();
  const dismemberedEnemyIds = new Set();
  const halfMeshMap = new Map();
  const floorDecalMeshMap = new Map();
  const wallDecalMeshMap = new Map();
  const goreColorMatCache = new Map();
  const chestMap = new Map();
  const shrineMap = new Map();
  const rackMap = new Map();
  const lootMap = new Map();
  let renderedDecalCount = 0;

  // Shared FX & Gore geometries (allocated ONCE, zero per-frame geometry creation!)
  const fxSphereGeo = new THREE.SphereGeometry(1, 10, 8);
  const fxRingGeo = new THREE.RingGeometry(0.72, 1.0, 24);
  const fxCleaveArcGeo = new THREE.RingGeometry(0.42, 1.0, 18, 1, -1.05, 2.1);
  const fxUnitPlaneGeo = new THREE.PlaneGeometry(1, 1);
  const fxBoltGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.65, 6);
  const fxRocketGeo = new THREE.ConeGeometry(0.12, 0.44, 7);
  const goreDropletGeo = new THREE.SphereGeometry(1, 6, 5);
  const goreBoneGeo = new THREE.CylinderGeometry(0.28, 0.36, 1.75, 6);
  const goreHornGeo = new THREE.ConeGeometry(0.42, 1.65, 6);
  const goreChitinGeo = new THREE.DodecahedronGeometry(0.82, 0);
  const goreSkullGeo = new THREE.IcosahedronGeometry(0.86, 0);
  const goreDebrisBoxGeo = new THREE.BoxGeometry(1, 0.72, 0.85);
  const goreFloorCircleGeo = new THREE.CircleGeometry(1, 14);
  const goreWallQuadGeo = new THREE.PlaneGeometry(1, 1);

  for (const g of [
    fxSphereGeo,
    fxRingGeo,
    fxCleaveArcGeo,
    fxUnitPlaneGeo,
    fxBoltGeo,
    fxRocketGeo,
    goreDropletGeo,
    goreBoneGeo,
    goreHornGeo,
    goreChitinGeo,
    goreSkullGeo,
    goreDebrisBoxGeo,
    goreFloorCircleGeo,
    goreWallQuadGeo,
  ]) {
    g.userData = { sharedGeometry: true };
  }

  // Reusable scratch objects for zero-GC matrix & color updates every frame
  const _instDummy = new THREE.Object3D();
  const _instColor = new THREE.Color();

  // Pre-allocated GPU InstancedMesh Gore Pools (eliminates 100+ new THREE.Mesh() per frame!)
  function createGoreInstPool(geo, maxCount, roughness = 0.2, emissive = '#000000', emissiveIntensity = 0) {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness,
      metalness: roughness < 0.25 ? 0.18 : 0.22,
      emissive: new THREE.Color(emissive),
      emissiveIntensity,
    });
    mat.userData.sharedMaterial = true;
    const inst = new THREE.InstancedMesh(geo, mat, maxCount);
    inst.frustumCulled = false;
    inst.castShadow = false;
    inst.receiveShadow = false;
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // Pre-allocate instanceColor buffer once at init so first chainsaw kill never recompiles shaders
    _instColor.setHex(0x991b1b);
    inst.setColorAt(0, _instColor);
    if (inst.instanceColor) inst.instanceColor.setUsage(THREE.DynamicDrawUsage);
    inst.count = 0;
    goreDynamicFxGroup.add(inst);
    return { inst, mat, maxCount, cursor: 0 };
  }

  const gorePools = {
    droplets: createGoreInstPool(goreDropletGeo, 220, 0.14, '#240505', 0.2),
    bone: createGoreInstPool(goreBoneGeo, 64, 0.58),
    horn: createGoreInstPool(goreHornGeo, 64, 0.42),
    chitin: createGoreInstPool(goreChitinGeo, 64, 0.42),
    skull: createGoreInstPool(goreSkullGeo, 32, 0.58),
    viscera: createGoreInstPool(goreDropletGeo, 64, 0.16),
    debrisBox: createGoreInstPool(goreDebrisBoxGeo, 72, 0.74),
    debrisCoal: createGoreInstPool(goreChitinGeo, 56, 0.3, '#ff6b1a', 1.65),
  };

  function resetGoreInstPools() {
    for (const p of Object.values(gorePools)) {
      p.cursor = 0;
      p.inst.count = 0;
    }
  }

  // Hoisted Whirlwind Razor-Vortex GLSL Shader Pool (compiled ONCE at init, zero runtime compiles!)
  const WHIRLWIND_VORTEX_VS = `
    varying vec2 vUv;
    void main() {
      vUv = uv * 2.0 - 1.0;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;
  const WHIRLWIND_VORTEX_FS = `
    uniform float uAlpha;
    uniform float uSpin;
    uniform vec3 uColor;
    uniform vec3 uBlood;
    uniform vec3 uHot;
    varying vec2 vUv;
    void main() {
      float r = length(vUv);
      if (r < 0.44 || r > 0.98) discard;
      float theta = atan(vUv.y, vUv.x);
      float rel1 = fract((theta - uSpin) / 6.2831853);
      float trail1 = pow(1.0 - rel1, 2.8) * smoothstep(0.0, 0.035, rel1);
      float rel2 = fract((theta - uSpin + 3.1415926) / 6.2831853);
      float trail2 = pow(1.0 - rel2, 3.6) * smoothstep(0.0, 0.04, rel2);
      float outerBand = exp(-pow((r - 0.84) / 0.075, 2.0));
      float innerStreak = exp(-pow((r - 0.67) / 0.11, 2.0));
      float teeth = 0.65 + 0.35 * sin(r * 58.0 - rel1 * 18.0);
      float mistNoise = 0.55 + 0.45 * sin(theta * 9.0 + r * 26.0 - uSpin * 2.0);
      float bladeMask = (trail1 * (outerBand * 1.15 + innerStreak * 0.45 * teeth) + trail2 * outerBand * 0.55) * smoothstep(0.98, 0.88, r);
      float bloodMask = (trail1 * 0.55 + trail2 * 0.78) * innerStreak * mistNoise * smoothstep(0.44, 0.56, r);
      float hotTip = smoothstep(0.14, 0.0, rel1) * outerBand;
      vec3 col = uBlood * bloodMask * 1.35 + uColor * bladeMask * 1.25 + uHot * hotTip * 1.85;
      float a = clamp((bladeMask * 0.72 + bloodMask * 0.48 + hotTip * 0.65) * uAlpha, 0.0, 0.84);
      if (a < 0.015) discard;
      gl_FragColor = vec4(col, a);
    }
  `;

  function createPooledMeshBank(geo, maxCount, matFactory) {
    const meshes = [];
    for (let i = 0; i < maxCount; i++) {
      const mat = matFactory();
      mat.userData.sharedMaterial = true;
      const m = new THREE.Mesh(geo, mat);
      m.visible = false;
      m.frustumCulled = false;
      fxGroup.add(m);
      meshes.push(m);
    }
    return { meshes, cursor: 0 };
  }

  const fxPools = {
    bolts: createPooledMeshBank(fxBoltGeo, 48, () => new THREE.MeshBasicMaterial({ color: 0x38bdf8 })),
    rockets: createPooledMeshBank(fxRocketGeo, 24, () => new THREE.MeshBasicMaterial({ color: 0xf97316 })),
    orbs: createPooledMeshBank(fxSphereGeo, 72, () => new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 1 })),
    sparks: createPooledMeshBank(fxSphereGeo, 48, () => new THREE.MeshBasicMaterial({
      color: 0xfb923c, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false,
    })),
    cleaves: createPooledMeshBank(fxCleaveArcGeo, 8, () => new THREE.MeshBasicMaterial({
      color: 0xfacc15, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false,
    })),
    rings: createPooledMeshBank(fxRingGeo, 28, () => new THREE.MeshBasicMaterial({
      color: 0xfb923c, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false,
    })),
    vortices: createPooledMeshBank(fxUnitPlaneGeo, 4, () => new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uAlpha: { value: 1.0 },
        uSpin: { value: 0.0 },
        uColor: { value: new THREE.Color('#fbbf24') },
        uBlood: { value: new THREE.Color('#c81e1e') },
        uHot: { value: new THREE.Color('#fed7aa') },
      },
      vertexShader: WHIRLWIND_VORTEX_VS,
      fragmentShader: WHIRLWIND_VORTEX_FS,
    })),
  };

  // Pre-allocated Lightning Chain Line Pool (avoids per-frame BufferGeometry + Vector3[] allocs)
  const MAX_ARC_LINE_VERTS = 64;
  const fxArcLines = [];
  for (let i = 0; i < 6; i++) {
    const posArr = new Float32Array(MAX_ARC_LINE_VERTS * 3);
    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    lGeo.setDrawRange(0, 0);
    lGeo.userData = { sharedGeometry: true };
    const lMat = new THREE.LineBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 1 });
    lMat.userData.sharedMaterial = true;
    const line = new THREE.Line(lGeo, lMat);
    line.visible = false;
    line.frustumCulled = false;
    fxGroup.add(line);
    fxArcLines.push({ line, geo: lGeo, mat: lMat, posArr });
  }

  function resetFxPools() {
    for (const bank of Object.values(fxPools)) {
      for (let i = 0; i < bank.cursor; i++) {
        bank.meshes[i].visible = false;
      }
      bank.cursor = 0;
    }
    for (const al of fxArcLines) {
      al.line.visible = false;
    }
  }

  function getCachedGoreMat(colorHex, roughness = 0.22, emissiveBoost = 0) {
    const key = `${colorHex}|${roughness.toFixed(2)}|${emissiveBoost.toFixed(2)}`;
    let mat = goreColorMatCache.get(key);
    if (!mat) {
      mat = makeStdMat(colorHex || '#991b1b', {
        roughness,
        metalness: roughness < 0.25 ? 0.18 : 0.22,
        emissive: emissiveBoost > 0.05 ? colorHex || '#ff6b1a' : '#000000',
        emissiveIntensity: emissiveBoost,
      });
      mat.userData.sharedMaterial = true;
      goreColorMatCache.set(key, mat);
    }
    return mat;
  }

  function clearGroup(group) {
    while (group.children.length > 0) {
      const child = group.children[group.children.length - 1];
      group.remove(child);
      disposeObject3D(child);
    }
  }

  function resetGoreVisuals() {
    clearGroup(goreHalvesGroup);
    clearGroup(goreFloorDecalGroup);
    clearGroup(goreWallDecalGroup);
    resetGoreInstPools();
    halfMeshMap.clear();
    floorDecalMeshMap.clear();
    wallDecalMeshMap.clear();
    enemyAliveState.clear();
    dismemberedEnemyIds.clear();
  }

  function resetDynamicCaches() {
    clearGroup(staticWorldGroup);
    clearGroup(dynamicPropsGroup);
    clearGroup(decalGroup);
    resetFxPools();
    brazierFlameInst = null;
    resetGoreVisuals();
    for (const rig of enemyRigMap.values()) {
      entityGroup.remove(rig);
      disposeObject3D(rig);
    }
    enemyRigMap.clear();
    enemyWhipMap.clear();
    chestMap.clear();
    shrineMap.clear();
    rackMap.clear();
    lootMap.clear();
    ventMats = [];
    brazierFlames = [];
    cutsceneRefs = null;
    activeGothicSetPieces = null;
    activeArchProfile = null;
    lavaUnderLight.visible = false;
    pitCenterLight.visible = false;
    renderedDecalCount = 0;
  }

  function setTnLWispyConfig(overrides = {}) {
    if (!overrides || typeof overrides !== 'object') {
      return { ...tnlWispyGlobalConfig };
    }
    tnlWispyGlobalConfig = { ...tnlWispyGlobalConfig, ...overrides };
    const needsMaskRecompute =
      overrides.autoMaskMode !== undefined ||
      overrides.stiffness !== undefined ||
      overrides.heightPin !== undefined ||
      overrides.radialPin !== undefined ||
      overrides.preset !== undefined;

    for (const rig of enemyRigMap.values()) {
      const tnl = rig?.userData?.tnlWispy;
      if (!tnl) continue;
      if (needsMaskRecompute) {
        recomputeTnLWispMask(rig, overrides);
      } else {
        updateTnLWispyUniforms(rig, tnl.uniforms.uTnlTime.value, tnl.uniforms.uTnlWhip.value, overrides);
      }
    }

    if (marineRig?.userData?.tnlWispy) {
      const tnl = marineRig.userData.tnlWispy;
      if (needsMaskRecompute) {
        recomputeTnLWispMask(marineRig, overrides);
      } else {
        updateTnLWispyUniforms(marineRig, tnl.uniforms.uTnlTime.value, tnl.uniforms.uTnlWhip.value, overrides);
      }
    }

    return { ...tnlWispyGlobalConfig };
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
    const archProfile = optionsMap.archProfile || null;
    const bossRoom = optionsMap.bossRoom || null;
    const floorNum = archProfile?.floorNum || 1;
    const wallHeight = archProfile ? safeNum(archProfile.wallHeight, 3.6) : (isArmory ? 3.2 : 3.6);
    const cutawayHeight = 1.38;
    const wallWarp = archProfile ? safeNum(archProfile.wallWarp, 0) : 0;
    const openBossSanctum = Boolean(archProfile?.lavaPitArena && bossRoom);

    const isInsideBossSanctumPerimeter = (gx, gy) => {
      if (!bossRoom) return false;
      return (
        gx >= bossRoom.x - 1 &&
        gx <= bossRoom.x + bossRoom.w &&
        gy >= bossRoom.y - 1 &&
        gy <= bossRoom.y + bossRoom.h
      );
    };

    const pbrIds = resolveFloorPbrSetIds(floorNum, isArmory);
    const floorPbr = getArpgPbrTextureSet(pbrIds.floor);
    const wallPbr = getArpgPbrTextureSet(pbrIds.wall);
    const ironPbr = getArpgPbrTextureSet(pbrIds.iron);

    const fallbackFloorTex = floorPbr ? null : createProceduralStoneTexture(theme.floorBase, theme.floorAlt, 'floor');
    const fallbackWallTex = wallPbr ? null : createProceduralStoneTexture(theme.wallLeft, theme.wallTop, 'wall');

    const stoneRoughness = archProfile
      ? clamp(0.86 - safeNum(archProfile.wetSpecularity, 0.4) * 0.34, 0.44, 0.88)
      : 0.82;

    // Lift tint moderately when photographic PBR albedo is attached so dark stone detail reads richly under firelight
    const floorBaseCol = new THREE.Color(theme.floorBase || '#252730');
    const wallBaseCol = new THREE.Color(theme.wallLeft || '#2c2f3a');
    const wallTopCol = new THREE.Color(theme.wallTop || '#3c404e');

    const floorMat = makeStdMat(
      floorPbr ? floorBaseCol.clone().lerp(new THREE.Color('#dad6ce'), 0.68) : floorBaseCol,
      { roughness: stoneRoughness, metalness: 0.14 }
    );
    if (floorPbr) {
      applyPbrMapsToMaterial(floorMat, floorPbr, { normalScale: 1.25 });
    } else if (fallbackFloorTex) {
      floorMat.map = fallbackFloorTex;
      floorMat.userData.sharedTexture = true;
    }

    const wallSideMat = makeStdMat(
      wallPbr ? wallBaseCol.clone().lerp(new THREE.Color('#d2cdc4'), 0.64) : wallBaseCol,
      { roughness: 0.76, metalness: 0.18 }
    );
    const wallTopMat = makeStdMat(
      wallPbr ? wallTopCol.clone().lerp(new THREE.Color('#7a7672'), 0.48) : wallTopCol,
      { roughness: 0.68, metalness: 0.24 }
    );
    if (wallPbr) {
      applyPbrMapsToMaterial(wallSideMat, wallPbr, { normalScale: 1.3 });
      applyPbrMapsToMaterial(wallTopMat, wallPbr, { normalScale: 0.9 });
    } else if (fallbackWallTex) {
      wallSideMat.map = fallbackWallTex;
      wallSideMat.userData.sharedTexture = true;
    }

    const pillarMat = makeStdMat(
      wallPbr ? wallTopCol.clone().lerp(new THREE.Color('#cbc6bc'), 0.58) : wallTopCol,
      { roughness: 0.64, metalness: 0.24 }
    );
    if (wallPbr) applyPbrMapsToMaterial(pillarMat, wallPbr, { normalScale: 1.15 });

    const ventGlowMat = makeStdMat(theme.ventColor, {
      roughness: 0.2,
      metalness: 0.1,
      emissive: theme.ventColor,
      emissiveIntensity: 1.55,
    });
    const grateMat = makeStdMat(ironPbr ? '#858a94' : '#181c24', { roughness: 0.46, metalness: 0.78 });
    if (ironPbr) applyPbrMapsToMaterial(grateMat, ironPbr, { normalScale: 1.15 });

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

    // Helper: scale box UVs in-place so shared PBR textures map at consistent architectural density
    // without stretching horizontal top/bottom caps.
    const scaleBoxGeoUVs = (boxGeo, uScale, vScale, topScale = uScale) => {
      const uv = boxGeo.getAttribute('uv');
      const norm = boxGeo.getAttribute('normal');
      if (!uv) return boxGeo;
      for (let i = 0; i < uv.count; i++) {
        const isTopOrBottom = norm && Math.abs(norm.getY(i)) > 0.5;
        if (isTopOrBottom) {
          uv.setXY(i, uv.getX(i) * topScale, uv.getY(i) * topScale);
        } else {
          uv.setXY(i, uv.getX(i) * uScale, uv.getY(i) * vScale);
        }
      }
      uv.needsUpdate = true;
      return boxGeo;
    };

    // Partition floor tiles, full cathedral backdrop walls (south/east-facing), and cutaway foreground parapets
    const walkableCells = [];
    const backWallPositions = [];
    const frontWallPositions = [];
    const ventPositions = [];
    const pillarPositions = [];

    for (let gy = 0; gy < h; gy++) {
      for (let gx = 0; gx < w; gx++) {
        const tile = tiles[gy][gx];
        if (tile === TILE_WALL) {
          // Skip enclosing boss-room walls on Floor 5 so the obsidian island overlooks the lava sea
          if (openBossSanctum && isInsideBossSanctumPerimeter(gx, gy)) {
            continue;
          }
          if (hasWalkableNeighbor(tiles, gx, gy)) {
            // Camera sits at (+X, +Y, +Z) looking toward (-X, 0, -Z):
            // Any wall with walkable floor on its N (gy-1), W (gx-1), or NW sits between the camera and playable space -> CUTAWAY PARAPET!
            // Pure north/west cathedral backdrop walls (walkable floor only to S, E, or SE) -> FULL CATHEDRAL HEIGHT!
            const nWalk = gy - 1 >= 0 && isWalkableTile(tiles[gy - 1][gx]);
            const wWalk = gx - 1 >= 0 && isWalkableTile(tiles[gy][gx - 1]);
            const nwWalk = gy - 1 >= 0 && gx - 1 >= 0 && isWalkableTile(tiles[gy - 1][gx - 1]);
            if (nWalk || wWalk || nwWalk) {
              frontWallPositions.push([gx + 0.5, gy + 0.5]);
            } else {
              backWallPositions.push([gx + 0.5, gy + 0.5]);
            }
          }
          continue;
        }
        walkableCells.push([gx, gy]);

        const wx = gx + 0.5;
        const wz = gy + 0.5;

        if (tile === TILE_VENT) {
          ventPositions.push([wx, wz]);
        } else if (tile === TILE_PILLAR) {
          pillarPositions.push([wx, wz]);
        } else if (tile === TILE_STAIRS) {
          addMesh(staticWorldGroup, new THREE.BoxGeometry(0.96, 0.08, 0.96), stairsMat, [wx, 0.02, wz]);
          for (let st = 0; st < 3; st++) {
            addMesh(staticWorldGroup, new THREE.BoxGeometry(0.8 - st * 0.14, 0.08, 0.26), pillarMat, [wx, 0.04 - st * 0.02, wz - 0.26 + st * 0.26]);
          }
          addMesh(staticWorldGroup, new THREE.TorusGeometry(0.54, 0.06, 8, 20), portalMat, [wx, 0.14, wz], [Math.PI * 0.5, 0, 0]);
          if (isArmory) {
            addMesh(staticWorldGroup, new THREE.BoxGeometry(0.32, wallHeight * 0.85, 0.32), pillarMat, [wx, wallHeight * 0.42, wz - 0.65]);
            addMesh(staticWorldGroup, new THREE.BoxGeometry(0.32, wallHeight * 0.85, 0.32), pillarMat, [wx, wallHeight * 0.42, wz + 0.65]);
          }
        } else if (tile === TILE_ENTRY) {
          addMesh(staticWorldGroup, new THREE.RingGeometry(0.32, 0.52, 18), entryMat, [wx, 0.025, wz], [-Math.PI * 0.5, 0, 0]);
        }
      }
    }

    const dummy = new THREE.Object3D();

    // 1) Single-Draw-Call Seamless World-Space UV Floor Mesh (continuous 3-tile PBR flagstone/basalt slab!)
    if (walkableCells.length > 0) {
      const cellCount = walkableCells.length;
      const positions = new Float32Array(cellCount * 4 * 3);
      const normals = new Float32Array(cellCount * 4 * 3);
      const uvs = new Float32Array(cellCount * 4 * 2);
      const indices = new Uint32Array(cellCount * 6);
      const uvScale = floorPbr ? 0.32 : 0.85;

      for (let i = 0; i < cellCount; i++) {
        const [gx, gy] = walkableCells[i];
        const x0 = gx;
        const x1 = gx + 1;
        const z0 = gy;
        const z1 = gy + 1;
        const vBase = i * 4;
        const pOff = vBase * 3;
        const uOff = vBase * 2;

        positions[pOff] = x0;     positions[pOff + 1] = 0; positions[pOff + 2] = z0;
        positions[pOff + 3] = x1; positions[pOff + 4] = 0; positions[pOff + 5] = z0;
        positions[pOff + 6] = x1; positions[pOff + 7] = 0; positions[pOff + 8] = z1;
        positions[pOff + 9] = x0; positions[pOff + 10] = 0; positions[pOff + 11] = z1;

        for (let k = 0; k < 4; k++) {
          normals[pOff + k * 3] = 0;
          normals[pOff + k * 3 + 1] = 1;
          normals[pOff + k * 3 + 2] = 0;
        }

        uvs[uOff] = x0 * uvScale;     uvs[uOff + 1] = z0 * uvScale;
        uvs[uOff + 2] = x1 * uvScale; uvs[uOff + 3] = z0 * uvScale;
        uvs[uOff + 4] = x1 * uvScale; uvs[uOff + 5] = z1 * uvScale;
        uvs[uOff + 6] = x0 * uvScale; uvs[uOff + 7] = z1 * uvScale;

        const iOff = i * 6;
        indices[iOff] = vBase;
        indices[iOff + 1] = vBase + 3;
        indices[iOff + 2] = vBase + 2;
        indices[iOff + 3] = vBase;
        indices[iOff + 4] = vBase + 2;
        indices[iOff + 5] = vBase + 1;
      }

      const floorGeo = new THREE.BufferGeometry();
      floorGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      floorGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
      floorGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      floorGeo.setIndex(new THREE.BufferAttribute(indices, 1));
      floorGeo.computeBoundingSphere();

      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.name = 'seamless_gothic_floor';
      floorMesh.receiveShadow = true;
      floorMesh.castShadow = false;
      staticWorldGroup.add(floorMesh);
    }

    // 2) Instanced Glowing Floor Vents & Riveted Iron Grates (3 draw calls total)
    if (ventPositions.length > 0) {
      const vCoreGeo = new THREE.BoxGeometry(0.86, 0.06, 0.86);
      const vBarXGeo = new THREE.BoxGeometry(0.88, 0.048, 0.075);
      const vBarZGeo = new THREE.BoxGeometry(0.075, 0.048, 0.88);
      const instVCore = new THREE.InstancedMesh(vCoreGeo, ventGlowMat, ventPositions.length);
      const instVBarX = new THREE.InstancedMesh(vBarXGeo, grateMat, ventPositions.length * 3);
      const instVBarZ = new THREE.InstancedMesh(vBarZGeo, grateMat, ventPositions.length * 3);
      let bIdx = 0;
      for (let i = 0; i < ventPositions.length; i++) {
        const [wx, wz] = ventPositions[i];
        dummy.position.set(wx, 0.015, wz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        instVCore.setMatrixAt(i, dummy.matrix);
        for (let b = -1; b <= 1; b++) {
          dummy.position.set(wx, 0.046, wz + b * 0.27);
          dummy.updateMatrix();
          instVBarX.setMatrixAt(bIdx, dummy.matrix);
          dummy.position.set(wx + b * 0.27, 0.046, wz);
          dummy.updateMatrix();
          instVBarZ.setMatrixAt(bIdx, dummy.matrix);
          bIdx++;
        }
      }
      instVCore.instanceMatrix.needsUpdate = true;
      instVBarX.instanceMatrix.needsUpdate = true;
      instVBarZ.instanceMatrix.needsUpdate = true;
      staticWorldGroup.add(instVCore, instVBarX, instVBarZ);
    }

    // 3) Ornate Stepped Gothic Cathedral Pillars (supports prop_ossuary_pillar.glb override!)
    if (pillarPositions.length > 0) {
      const pillarFactory = glbPropOverrideRegistry.get('prop_ossuary_pillar') || null;
      const pCount = pillarPositions.length;
      const pillarH = Math.max(2.6, wallHeight * 0.86);
      if (pillarFactory) {
        for (let i = 0; i < pCount; i++) {
          const [wx, wz] = pillarPositions[i];
          const customPillar = pillarFactory({ height: pillarH });
          if (customPillar) {
            customPillar.position.set(wx, 0, wz);
            staticWorldGroup.add(customPillar);
          }
        }
      } else {
        const pBaseGeo = new THREE.BoxGeometry(0.96, 0.24, 0.96);
        const pMidGeo = new THREE.BoxGeometry(0.78, 0.24, 0.78);
        const pShaftGeo = new THREE.CylinderGeometry(0.28, 0.34, pillarH, 8);
        const pRingGeo = new THREE.TorusGeometry(0.32, 0.04, 6, 12);
        const instPBase = new THREE.InstancedMesh(pBaseGeo, wallTopMat, pCount * 2);
        const instPMid = new THREE.InstancedMesh(pMidGeo, pillarMat, pCount * 2);
        const instPShaft = new THREE.InstancedMesh(pShaftGeo, wallSideMat, pCount);
        const instPRing = new THREE.InstancedMesh(pRingGeo, grateMat, pCount * 2);
        instPShaft.castShadow = true;
        instPShaft.receiveShadow = true;
        instPBase.castShadow = true;
        instPBase.receiveShadow = true;

        for (let i = 0; i < pCount; i++) {
          const [wx, wz] = pillarPositions[i];
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);

          dummy.position.set(wx, 0.12, wz);
          dummy.updateMatrix();
          instPBase.setMatrixAt(i * 2, dummy.matrix);
          dummy.position.set(wx, 0.36 + pillarH + 0.22, wz);
          dummy.updateMatrix();
          instPBase.setMatrixAt(i * 2 + 1, dummy.matrix);

          dummy.position.set(wx, 0.34, wz);
          dummy.updateMatrix();
          instPMid.setMatrixAt(i * 2, dummy.matrix);
          dummy.position.set(wx, 0.36 + pillarH + 0.04, wz);
          dummy.updateMatrix();
          instPMid.setMatrixAt(i * 2 + 1, dummy.matrix);

          dummy.position.set(wx, 0.36 + pillarH * 0.5, wz);
          dummy.updateMatrix();
          instPShaft.setMatrixAt(i, dummy.matrix);

          dummy.rotation.set(Math.PI * 0.5, 0, 0);
          dummy.position.set(wx, 0.36 + pillarH * 0.35, wz);
          dummy.updateMatrix();
          instPRing.setMatrixAt(i * 2, dummy.matrix);
          dummy.position.set(wx, 0.36 + pillarH * 0.72, wz);
          dummy.updateMatrix();
          instPRing.setMatrixAt(i * 2 + 1, dummy.matrix);
        }
        instPBase.instanceMatrix.needsUpdate = true;
        instPMid.instanceMatrix.needsUpdate = true;
        instPShaft.instanceMatrix.needsUpdate = true;
        instPRing.instanceMatrix.needsUpdate = true;
        staticWorldGroup.add(instPBase, instPMid, instPShaft, instPRing);
      }
    }

    // 4A) Towering Cathedral Backdrop Walls (Full 3.6 - 5.6 unit height, PBR normal-mapped masonry!)
    if (backWallPositions.length > 0) {
      const wallPlinthGeo = scaleBoxGeoUVs(new THREE.BoxGeometry(1.08, 0.38, 1.08), 0.5, 0.25);
      const wallBodyGeo = scaleBoxGeoUVs(new THREE.BoxGeometry(1.0, wallHeight, 1.0), 0.42, wallHeight * 0.34);
      const wallCapGeo = scaleBoxGeoUVs(new THREE.BoxGeometry(1.1, 0.3, 1.1), 0.5, 0.2);
      const instPlinth = new THREE.InstancedMesh(wallPlinthGeo, wallTopMat, backWallPositions.length);
      const instBody = new THREE.InstancedMesh(wallBodyGeo, wallSideMat, backWallPositions.length);
      const instCap = new THREE.InstancedMesh(wallCapGeo, wallTopMat, backWallPositions.length);
      instPlinth.receiveShadow = true;
      instBody.castShadow = true;
      instBody.receiveShadow = true;
      instCap.castShadow = true;
      instCap.receiveShadow = true;

      for (let i = 0; i < backWallPositions.length; i++) {
        const [x, z] = backWallPositions[i];
        const merlon = ((Math.floor(x) + Math.floor(z)) % 2 === 0) ? 0.16 : -0.06;
        const hJitter = ((Math.floor(x * 7 + z * 13) % 3) - 1) * (0.08 + wallWarp * 0.14) + merlon;
        const tilt = wallWarp > 0.01 ? Math.sin(x * 1.7 + z * 2.1) * wallWarp * 0.06 : 0;

        dummy.position.set(x, 0.19, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        instPlinth.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, wallHeight * 0.5 + hJitter * 0.5, z);
        dummy.rotation.set(tilt * 0.4, 0, tilt);
        dummy.scale.set(1, 1 + hJitter * 0.04, 1);
        dummy.updateMatrix();
        instBody.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, wallHeight + 0.12 + hJitter, z);
        dummy.rotation.set(tilt * 0.5, 0, -tilt * 0.4);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        instCap.setMatrixAt(i, dummy.matrix);
      }
      instPlinth.instanceMatrix.needsUpdate = true;
      instBody.instanceMatrix.needsUpdate = true;
      instCap.instanceMatrix.needsUpdate = true;
      staticWorldGroup.add(instPlinth, instBody, instCap);
    }

    // 4B) Isometric Cutaway Foreground Parapets (waist-high beveled masonry so camera view is NEVER blocked!)
    if (frontWallPositions.length > 0) {
      const cutBodyGeo = scaleBoxGeoUVs(new THREE.BoxGeometry(1.0, cutawayHeight, 1.0), 0.42, cutawayHeight * 0.34);
      const cutCapGeo = scaleBoxGeoUVs(new THREE.BoxGeometry(1.06, 0.16, 1.06), 0.45, 0.12);
      const instCutBody = new THREE.InstancedMesh(cutBodyGeo, wallSideMat, frontWallPositions.length);
      const instCutCap = new THREE.InstancedMesh(cutCapGeo, wallTopMat, frontWallPositions.length);
      instCutBody.receiveShadow = true;
      instCutCap.receiveShadow = true;

      for (let i = 0; i < frontWallPositions.length; i++) {
        const [x, z] = frontWallPositions[i];
        dummy.position.set(x, cutawayHeight * 0.5, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        instCutBody.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, cutawayHeight + 0.08, z);
        dummy.updateMatrix();
        instCutCap.setMatrixAt(i, dummy.matrix);
      }
      instCutBody.instanceMatrix.needsUpdate = true;
      instCutCap.instanceMatrix.needsUpdate = true;
      staticWorldGroup.add(instCutBody, instCutCap);
    }

    // 5) Forged Iron Braziers + Single InstancedMesh for ALL Flickering Flames (supports prop_brazier.glb override!)
    if (torches.length > 0) {
      const brazierFactory = glbPropOverrideRegistry.get('prop_brazier') || null;
      const sharedFlameGeo = new THREE.ConeGeometry(0.18, 0.52, 6);
      const sharedFlameMat = makeStdMat(theme.torchColor || '#f59e0b', {
        roughness: 0.2,
        metalness: 0.05,
        emissive: theme.torchColor || '#f59e0b',
        emissiveIntensity: 2.2,
      });
      brazierFlameInst = new THREE.InstancedMesh(sharedFlameGeo, sharedFlameMat, torches.length);
      brazierFlameInst.castShadow = false;
      brazierFlameInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

      if (brazierFactory) {
        for (let i = 0; i < torches.length; i++) {
          const t = torches[i];
          const customBrazier = brazierFactory({ height: 1.05 });
          if (customBrazier) {
            customBrazier.position.set(t.x, 0, t.y);
            staticWorldGroup.add(customBrazier);
          }
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.position.set(t.x, 1.08, t.y);
          dummy.updateMatrix();
          brazierFlameInst.setMatrixAt(i, dummy.matrix);
          brazierFlames.push({ x: t.x, y: t.y, phase: i * 1.73 });
        }
        brazierFlameInst.instanceMatrix.needsUpdate = true;
        staticWorldGroup.add(brazierFlameInst);
      } else {
        const ironMat = makeStdMat(ironPbr ? '#767b85' : '#262932', { roughness: 0.44, metalness: 0.82 });
        if (ironPbr) applyPbrMapsToMaterial(ironMat, ironPbr, { normalScale: 1.0 });
        const bStandGeo = new THREE.CylinderGeometry(0.18, 0.28, 0.78, 6);
        const bBowlGeo = new THREE.CylinderGeometry(0.34, 0.18, 0.24, 6);
        const instStand = new THREE.InstancedMesh(bStandGeo, ironMat, torches.length);
        const instBowl = new THREE.InstancedMesh(bBowlGeo, ironMat, torches.length);

        for (let i = 0; i < torches.length; i++) {
          const t = torches[i];
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.position.set(t.x, 0.39, t.y);
          dummy.updateMatrix();
          instStand.setMatrixAt(i, dummy.matrix);
          dummy.position.set(t.x, 0.84, t.y);
          dummy.updateMatrix();
          instBowl.setMatrixAt(i, dummy.matrix);
          dummy.position.set(t.x, 1.12, t.y);
          dummy.updateMatrix();
          brazierFlameInst.setMatrixAt(i, dummy.matrix);
          brazierFlames.push({ x: t.x, y: t.y, phase: i * 1.73 });
        }
        instStand.instanceMatrix.needsUpdate = true;
        instBowl.instanceMatrix.needsUpdate = true;
        brazierFlameInst.instanceMatrix.needsUpdate = true;
        staticWorldGroup.add(instStand, instBowl, brazierFlameInst);
      }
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
    const archLayout = buildFloorArchitectureLayout(dungeon);
    const archProfile = archLayout.profile || getFloorArchProfile(dungeon.floorNum);
    activeArchProfile = archProfile;

    const fogCol = rgbTupleToColor(archProfile.fogColor, theme.wallRight || '#090a0f');
    const rimCol = rgbTupleToColor(archProfile.rimColor, theme.torchColor || '#fb923c');
    const lavaGlowCol = rgbTupleToColor(archProfile.lavaGlowColor, '#ff5a0a');

    scene.background.copy(fogCol);
    scene.fog.color.copy(fogCol);
    scene.fog.density = archProfile.lavaPitArena ? 0.013 : 0.017;
    hemiLight.color.copy(rimCol);
    hemiLight.groundColor.copy(
      archProfile.lavaUnderlight > 0.1
        ? fogCol.clone().lerp(lavaGlowCol, clamp(archProfile.lavaUnderlight * 0.55, 0, 0.7))
        : fogCol
    );
    hemiLight.intensity = 0.44 + safeNum(archProfile.lavaUnderlight, 0) * 0.18;

    const bossRoom = (dungeon.rooms || []).find((r) => r.role === 'boss_sanctum') || null;
    buildTileWorld(dungeon.tiles, theme, dungeon.torches, {
      isArmory: false,
      archProfile,
      bossRoom,
    });

    // Progressive Gothic-to-Inferno Architectural Set-Pieces & Floor 5 Malakor Lava Pit Arena
    activeGothicSetPieces = createGothicSetPieceGroup(archLayout);
    staticWorldGroup.add(activeGothicSetPieces);

    if (archProfile.lavaUnderlight > 0.05) {
      lavaUnderLight.visible = true;
      lavaUnderLight.color.copy(lavaGlowCol);
    } else {
      lavaUnderLight.visible = false;
    }

    if (archLayout.lavaPit) {
      pitCenterLight.visible = true;
      pitCenterLight.color.copy(lavaGlowCol);
      pitCenterLight.position.set(
        archLayout.lavaPit.cx,
        archLayout.lavaPit.lavaZ + 1.8,
        archLayout.lavaPit.cy
      );
      pitCenterLight.intensity = 34.0;
    } else {
      pitCenterLight.visible = false;
    }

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

  function createProceduralSplatterTexture(kind = 'wall') {
    if (typeof document === 'undefined' || !document.createElement) return null;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (!ctx) return null;

    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = '#ffffff';

    if (kind === 'smear') {
      // Brushed Carmageddon/Postal blood drag streaks along horizontal X axis
      for (let s = 0; s < 5; s++) {
        const y = 34 + s * 15;
        const h = s === 2 ? 18 : 8 + (s % 2) * 5;
        const grad = ctx.createLinearGradient(8, y, 120, y);
        grad.addColorStop(0, 'rgba(255,255,255,0.95)');
        grad.addColorStop(0.7, 'rgba(255,255,255,0.68)');
        grad.addColorStop(1, 'rgba(255,255,255,0.0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(60, y, 54 - s * 3, h * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // High-velocity arterial wall burst with satellite droplets and downward gravity drips
      ctx.beginPath();
      ctx.arc(64, 48, 28, 0, Math.PI * 2);
      ctx.fill();
      let seed = 4219;
      for (let i = 0; i < 18; i++) {
        seed = (seed * 16807) % 2147483647;
        const a = ((seed % 360) * Math.PI) / 180;
        seed = (seed * 16807) % 2147483647;
        const dist = 16 + (seed % 36);
        seed = (seed * 16807) % 2147483647;
        const r = 3 + (seed % 10);
        ctx.beginPath();
        ctx.ellipse(64 + Math.cos(a) * dist, 48 + Math.sin(a) * dist, r * 1.35, r * 0.8, a, 0, Math.PI * 2);
        ctx.fill();
      }
      // Three wet downward drip trails
      for (const [dx, len, w] of [
        [46, 52, 6],
        [64, 68, 7],
        [80, 44, 5],
      ]) {
        ctx.beginPath();
        ctx.roundRect(dx - w * 0.5, 50, w, len, w * 0.5);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(dx, 50 + len, w * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const wallSplatterTex = createProceduralSplatterTexture('wall');
  const floorSmearTex = createProceduralSplatterTexture('smear');

  function registerBisectedHalfMesh(piece, halfGroup) {
    if (!piece || !halfGroup) return;
    goreHalvesGroup.add(halfGroup);
    halfMeshMap.set(piece.id, {
      group: halfGroup,
      clipPlane: halfGroup.userData.clipPlane,
      localCutPlane: halfGroup.userData.localCutPlane,
    });
  }

  function syncEnemies(enemies, state, time, rawDt = 0.016) {
    const activeIds = new Set();
    const tiles = state?.dungeon?.tiles || null;
    const vl = state?.player?.visualLoadout || {};
    const px = safeNum(state?.player?.x, camTarget.x);
    const py = safeNum(state?.player?.y, camTarget.z);

    for (const enemy of enemies || []) {
      activeIds.add(enemy.id);
      const distToPlayer = Math.hypot(safeNum(enemy.x, 0) - px, safeNum(enemy.y, 0) - py);
      const wasAlive = enemyAliveState.get(enemy.id);
      const isAlive = enemy.alive !== false;
      const justDied =
        !isAlive &&
        !dismemberedEnemyIds.has(enemy.id) &&
        (wasAlive === true || (wasAlive === undefined && safeNum(enemy.deathAnim, 0) < 0.18));

      // Lazy-instantiate heavy GLB SkinnedMesh rigs only when within 28 tiles of the player (or just died)
      let rig = enemyRigMap.get(enemy.id);
      if (!rig) {
        if (!justDied && distToPlayer > 28) {
          enemyAliveState.set(enemy.id, isAlive);
          continue;
        }
        rig = createMedievalDemonRig(enemy);
        const defaultPreset = getDefaultTnLWispyPresetForRig(rig, enemy);
        if (defaultPreset) {
          applyTnLWispyMaterial(rig, {
            preset: defaultPreset,
            ...tnlWispyGlobalConfig,
          });
          enemyWhipMap.set(
            enemy.id,
            createVelocityWhipState(safeNum(enemy.x, 0), 0, safeNum(enemy.y, 0))
          );
        }
        entityGroup.add(rig);
        enemyRigMap.set(enemy.id, rig);
      }

      if (justDied) {
        dismemberedEnemyIds.add(enemy.id);

        // Pose rig in its live split-second kill stance so SkinnedMesh / procedural snapshot is crisp
        rig.visible = true;
        rig.position.set(enemy.x, 0, enemy.y);
        animateMedievalDemonRig(rig, { ...enemy, alive: true, deathAnim: 0 }, time);

        const killSource = enemy.killSource || 'chainsaw';
        const weaponTier =
          killSource === 'chainsaw' || killSource === 'chainsaw_whirlwind'
            ? safeNum(vl.chainsawTier, 1)
            : safeNum(vl.rangedTier, 1);
        const killAngle = safeNum(
          enemy.killAngle,
          safeNum(state?.player?.facing, safeNum(enemy.facing, 0))
        );

        const bisection = createBisectionPieces(
          dismemberSystem,
          enemy,
          { source: killSource, weaponTier, killAngle },
          tiles
        );

        if (bisection.cutPlane && bisection.halves.length > 0) {
          try {
            const halves3d = createBisectedRigHalves(
              rig,
              bisection.cutPlane,
              enemy.ichorColor || '#991b1b'
            );
            let usedTop = false;
            let usedBottom = false;
            for (const piece of bisection.halves) {
              if (piece.side === 'top' && !usedTop) {
                registerBisectedHalfMesh(piece, halves3d.topHalf);
                usedTop = true;
              } else if (piece.side === 'bottom' && !usedBottom) {
                registerBisectedHalfMesh(piece, halves3d.bottomHalf);
                usedBottom = true;
              }
            }
            if (!usedTop) disposeObject3D(halves3d.topHalf);
            if (!usedBottom) disposeObject3D(halves3d.bottomHalf);
          } catch (err) {
            console.warn('ARPG bisection mesh snapshot fallback:', err);
          }
          rig.visible = false;
        }

        if (shouldAutoTriggerKillCam(dismemberSystem, enemy, { isCrit: Boolean(enemy.wasCritKill) })) {
          triggerDismemberKillCam(dismemberSystem, enemy.x, enemy.y, enemy.isBoss ? 1.45 : 1.0);
        }
      }

      enemyAliveState.set(enemy.id, isAlive);

      if (!dismemberedEnemyIds.has(enemy.id)) {
        // Frustum-distance cull off-screen demons beyond 25 tiles to match the wider cathedral camera
        if (distToPlayer > 25) {
          rig.visible = false;
          continue;
        }
        rig.visible = true;
        rig.position.set(enemy.x, 0, enemy.y);
        animateMedievalDemonRig(rig, enemy, time);
        if (rig.userData?.tnlWispy) {
          let whipState = enemyWhipMap.get(enemy.id);
          if (!whipState) {
            whipState = createVelocityWhipState(safeNum(enemy.x, 0), 0, safeNum(enemy.y, 0));
            enemyWhipMap.set(enemy.id, whipState);
          }
          const whipVec = computeVelocityWhipState(
            whipState,
            safeNum(enemy.x, 0),
            0,
            safeNum(enemy.y, 0),
            engineAngleToThreeYaw(enemy.facing),
            safeNum(enemy.attackAnim, 0),
            rawDt
          );
          updateTnLWispyUniforms(rig, time, whipVec);
        }
      } else {
        rig.visible = false;
      }
    }

    for (const [id, rig] of enemyRigMap.entries()) {
      if (!activeIds.has(id)) {
        entityGroup.remove(rig);
        disposeObject3D(rig);
        enemyRigMap.delete(id);
        enemyWhipMap.delete(id);
        enemyAliveState.delete(id);
        dismemberedEnemyIds.delete(id);
      }
    }
  }

  function syncDismemberScene(time) {
    // 1) Active bisected halves with world-aligned tumbling clipping planes
    const activeHalfIds = new Set();
    for (const p of dismemberSystem.halves) {
      activeHalfIds.add(p.id);
      let entry = halfMeshMap.get(p.id);
      if (!entry) {
        // Fallback lazy build when bisection pieces were injected directly on dismemberSystem
        const tempRig = createMedievalDemonRig(p);
        const halves3d = createBisectedRigHalves(tempRig, p.cutPlane, p.ichorColor || '#991b1b');
        const chosen = p.side === 'top' ? halves3d.topHalf : halves3d.bottomHalf;
        const unused = p.side === 'top' ? halves3d.bottomHalf : halves3d.topHalf;
        disposeObject3D(unused);
        disposeObject3D(tempRig);
        registerBisectedHalfMesh(p, chosen);
        entry = halfMeshMap.get(p.id);
      }
      if (entry) {
        const remain = p.maxAge - p.age;
        const sinkY = remain < 1.5 ? -(1.5 - remain) * 0.24 : 0;
        entry.group.position.set(p.x, Math.max(-0.5, p.z + sinkY), p.y);
        entry.group.rotation.order = 'YXZ';
        entry.group.rotation.set(p.pitch, engineAngleToThreeYaw(p.yaw), p.roll);
        entry.group.updateMatrixWorld(true);
        if (entry.clipPlane && entry.localCutPlane) {
          entry.clipPlane.copy(entry.localCutPlane).applyMatrix4(entry.group.matrixWorld);
        }
      }
    }
    for (const [id, entry] of halfMeshMap.entries()) {
      if (!activeHalfIds.has(id)) {
        goreHalvesGroup.remove(entry.group);
        disposeObject3D(entry.group);
        halfMeshMap.delete(id);
      }
    }

    // 2) Glossy wet floor puddles and Carmageddon blood skid-smears (capped at GORE_DECAL_CAP = 220)
    const activeFloorDecals = new Set();
    const decalsList = dismemberSystem.floorDecals;
    const capCount = Math.min(decalsList.length, GORE_DECAL_CAP);
    for (let i = 0; i < capCount; i++) {
      const d = decalsList[i];
      activeFloorDecals.add(d);
      if (!floorDecalMeshMap.has(d)) {
        const g = new THREE.Group();
        g.position.set(d.x, 0.02 + (i % 13) * 0.00045, d.y);
        g.rotation.y = -safeNum(d.angle, 0);

        const isSmear = d.type === 'smear';
        const mat = makeStdMat(d.color || '#8c1a1a', {
          roughness: clamp(0.28 - safeNum(d.wetness, 0.92) * 0.18, 0.08, 0.26),
          metalness: 0.22,
          transparent: true,
          opacity: clamp(safeNum(d.alpha, 0.85), 0.25, 0.96),
          emissive: d.cauterized ? '#7c2d12' : '#240305',
          emissiveIntensity: d.cauterized ? 0.55 : 0.14,
          doubleSided: true,
        });
        mat.depthWrite = false;
        if (isSmear && floorSmearTex) {
          mat.alphaMap = floorSmearTex;
          mat.userData.sharedTexture = true;
        }

        const rx = clamp(safeNum(d.rx, 0.45), 0.08, 2.2);
        const ry = clamp(safeNum(d.ry, 0.35), 0.08, 1.8);
        const mainMesh = new THREE.Mesh(
          isSmear ? goreWallQuadGeo : goreFloorCircleGeo,
          mat
        );
        mainMesh.rotation.x = -Math.PI * 0.5;
        mainMesh.scale.set(isSmear ? rx * 2.0 : rx, isSmear ? ry * 2.0 : ry, 1);
        g.add(mainMesh);

        if (!isSmear) {
          const seed = safeNum(d.seed, i * 1.9);
          for (let lobe = 0; lobe < 2; lobe++) {
            const la = seed + lobe * 2.6;
            const sub = new THREE.Mesh(goreFloorCircleGeo, mat);
            sub.rotation.x = -Math.PI * 0.5;
            sub.scale.set(rx * (0.42 - lobe * 0.08), ry * (0.38 - lobe * 0.06), 1);
            sub.position.set(Math.cos(la) * rx * 0.55, 0.0008, Math.sin(la) * ry * 0.55);
            g.add(sub);
          }
        }

        goreFloorDecalGroup.add(g);
        floorDecalMeshMap.set(d, g);
      }
    }
    for (const [decalObj, meshGroup] of floorDecalMeshMap.entries()) {
      if (!activeFloorDecals.has(decalObj)) {
        goreFloorDecalGroup.remove(meshGroup);
        disposeObject3D(meshGroup);
        floorDecalMeshMap.delete(decalObj);
      }
    }

    // 3) Vertical wall-splatter quads offset from wall faces along (nx, ny)
    const activeWallIds = new Set();
    for (const wd of dismemberSystem.wallDecals) {
      activeWallIds.add(wd.id);
      if (!wallDecalMeshMap.has(wd.id)) {
        const quadGroup = new THREE.Group();
        const nx = safeNum(wd.nx, 0);
        const ny = safeNum(wd.ny, 1);
        quadGroup.position.set(
          wd.x + nx * 0.015,
          clamp(safeNum(wd.z, 0.8), 0.2, 1.48),
          wd.y + ny * 0.015
        );
        quadGroup.rotation.y = Math.atan2(nx, ny);

        const wallMat = makeStdMat(wd.color || '#8c1a1a', {
          roughness: 0.16,
          metalness: 0.18,
          transparent: true,
          opacity: clamp(safeNum(wd.alpha, 0.86), 0.3, 0.96),
          emissive: '#220305',
          emissiveIntensity: 0.12,
          doubleSided: true,
        });
        wallMat.depthWrite = false;
        wallMat.polygonOffset = true;
        wallMat.polygonOffsetFactor = -1;
        if (wallSplatterTex) {
          wallMat.alphaMap = wallSplatterTex;
          wallMat.userData.sharedTexture = true;
        }

        const w = clamp(safeNum(wd.width, 0.55), 0.2, 1.4);
        const h = clamp(safeNum(wd.height, 0.62), 0.25, 1.5);
        const splatQuad = new THREE.Mesh(goreWallQuadGeo, wallMat);
        splatQuad.scale.set(w, h, 1);
        quadGroup.add(splatQuad);

        goreWallDecalGroup.add(quadGroup);
        wallDecalMeshMap.set(wd.id, quadGroup);
      }
    }
    for (const [id, meshGroup] of wallDecalMeshMap.entries()) {
      if (!activeWallIds.has(id)) {
        goreWallDecalGroup.remove(meshGroup);
        disposeObject3D(meshGroup);
        wallDecalMeshMap.delete(id);
      }
    }

    // 4) Dynamic arterial blood droplets, bouncing 3D gibs, and shattered prop rubble/coals (Zero-GC GPU InstancedMesh Pools!)
    const pushGoreInst = (pool, x, y, z, rx, ry, rz, sx, sy, sz, colorHex) => {
      if (pool.cursor >= pool.maxCount) return;
      const idx = pool.cursor++;
      _instDummy.position.set(x, y, z);
      _instDummy.rotation.set(rx, ry, rz);
      _instDummy.scale.set(sx, sy, sz);
      _instDummy.updateMatrix();
      pool.inst.setMatrixAt(idx, _instDummy.matrix);
      _instColor.set(colorHex || '#991b1b');
      pool.inst.setColorAt(idx, _instColor);
    };

    for (const p of Object.values(gorePools)) p.cursor = 0;

    for (const d of dismemberSystem.droplets) {
      const sz = clamp(safeNum(d.size, 0.06) * 0.36, 0.014, 0.055);
      const spd = Math.hypot(d.vx, d.vy, d.vz);
      const stretch = clamp(1 + spd * 0.14, 1, 2.5);
      pushGoreInst(gorePools.droplets, d.x, Math.max(0.025, d.z), d.y, 0, 0, 0, sz, sz * stretch, sz, d.color || '#991b1b');
    }

    for (const g of dismemberSystem.gibs) {
      const pool =
        g.kind === 'bone'
          ? gorePools.bone
          : g.kind === 'horn'
            ? gorePools.horn
            : g.kind === 'chitin'
              ? gorePools.chitin
              : g.kind === 'skull'
                ? gorePools.skull
                : gorePools.viscera;
      const sz = clamp(safeNum(g.size, 0.12) * 0.48, 0.028, 0.12);
      pushGoreInst(pool, g.x, Math.max(0.03, g.z + sz * 0.42), g.y, g.rx, g.ry, g.rz, sz, sz, sz, g.color || '#991b1b');
    }

    for (const r of dismemberSystem.debris) {
      const isCoal = r.kind === 'coal' || safeNum(r.emissive, 0) > 0.1;
      const pool = isCoal ? gorePools.debrisCoal : gorePools.debrisBox;
      const sz = clamp(safeNum(r.size, 0.16), 0.06, 0.4);
      pushGoreInst(pool, r.x, Math.max(0.04, r.z + sz * 0.38), r.y, r.rx, r.ry, r.rz, sz, sz, sz, r.color || '#4d5159');
    }

    for (const p of Object.values(gorePools)) {
      p.inst.count = p.cursor;
      if (p.cursor > 0) {
        p.inst.instanceMatrix.needsUpdate = true;
        if (p.inst.instanceColor) p.inst.instanceColor.needsUpdate = true;
      }
    }
  }

  function nextFxMesh(bank) {
    if (bank.cursor >= bank.meshes.length) return null;
    const m = bank.meshes[bank.cursor++];
    m.visible = true;
    return m;
  }

  function rebuildCombatFx(state) {
    resetFxPools();
    let arcLineCursor = 0;

    // 3D Projectiles (Scattergun, Plasma Rifle, Micro-Rocket, Enemy Orbs) - zero allocation!
    for (const p of state.projectiles || []) {
      const yaw = engineAngleToThreeYaw(Math.atan2(p.vy || 0, p.vx || 1));
      const color = p.color || '#38bdf8';

      if (p.skillId === 'plasma_rifle') {
        const bolt = nextFxMesh(fxPools.bolts);
        if (!bolt) continue;
        bolt.material.color.set(color);
        bolt.position.set(p.x, 0.72, p.y);
        bolt.rotation.set(Math.PI * 0.5, 0, -yaw);
      } else if (p.skillId === 'micro_rocket') {
        const rocket = nextFxMesh(fxPools.rockets);
        if (!rocket) continue;
        rocket.material.color.set(color);
        rocket.position.set(p.x, 0.72, p.y);
        rocket.rotation.set(Math.PI * 0.5, 0, -yaw);
      } else {
        const orb = nextFxMesh(fxPools.orbs);
        if (!orb) continue;
        const r = clamp(safeNum(p.radius, 0.22) * 0.78, 0.11, 0.3);
        orb.material.color.set(color);
        orb.material.opacity = 1.0;
        orb.position.set(p.x, 0.72, p.y);
        orb.scale.setScalar(r);
      }
    }

    // 3D Transient Combat VFX (Pooled Cleave Arcs, Hoisted Whirlwind Vortex, Pre-Allocated Lightning Lines & Rings)
    for (const fx of state.effects || []) {
      const frac = clamp(safeNum(fx.age, 0) / Math.max(0.01, safeNum(fx.duration, 0.25)), 0, 1);
      const alpha = 1 - frac;

      if (fx.type === 'chainsaw_arc') {
        const arc = nextFxMesh(fxPools.cleaves);
        if (!arc) continue;
        const outerR = safeNum(fx.radius, 2.4);
        arc.material.color.set(fx.color || '#facc15');
        arc.material.opacity = alpha * 0.82;
        arc.position.set(fx.x, 0.78, fx.y);
        arc.rotation.set(-Math.PI * 0.5, 0, -safeNum(fx.angle, 0) + (frac - 0.5) * 0.65);
        arc.scale.setScalar(outerR);
      } else if (fx.type === 'whirlwind_ring') {
        const outerR = safeNum(fx.radius, 2.65) * (0.94 + frac * 0.12);
        const spinAngle = safeNum(fx.angle, 0) + frac * 4.4;
        const vortexMesh = nextFxMesh(fxPools.vortices);
        if (vortexMesh) {
          const u = vortexMesh.material.uniforms;
          u.uAlpha.value = alpha;
          u.uSpin.value = spinAngle;
          u.uColor.value.set(fx.color || '#fbbf24');
          u.uHot.value.set(fx.tier >= 4 ? '#fff7d6' : '#fed7aa');
          vortexMesh.position.set(fx.x, 0.88, fx.y);
          vortexMesh.rotation.set(-Math.PI * 0.5, 0, 0);
          vortexMesh.scale.set(outerR * 2.25, outerR * 2.25, 1);
        }

        // White-hot centrifugal spark beads flung off the outer saw teeth (pooled!)
        const sparkHex = fx.tier >= 4 ? '#fef08a' : '#fb923c';
        for (let si = 0; si < 8; si++) {
          const spark = nextFxMesh(fxPools.sparks);
          if (!spark) break;
          const sa = spinAngle + si * (Math.PI * 0.25) + frac * 2.4;
          const sr = outerR * (0.82 + frac * 0.34);
          spark.material.color.set(sparkHex);
          spark.material.opacity = alpha * 0.92;
          spark.position.set(
            fx.x + Math.cos(sa) * sr,
            0.82 + Math.sin(sa * 2.0 + frac * 6.0) * 0.26,
            fx.y + Math.sin(sa) * sr
          );
          spark.scale.setScalar((0.065 + (si % 2) * 0.035) * alpha);
        }
      } else if (fx.type === 'arc_chain' && Array.isArray(fx.points) && fx.points.length >= 2) {
        if (arcLineCursor < fxArcLines.length) {
          const al = fxArcLines[arcLineCursor++];
          const arr = al.posArr;
          let vIdx = 0;
          const segs = 5;
          for (let i = 0; i < fx.points.length - 1; i++) {
            const a = fx.points[i];
            const b = fx.points[i + 1];
            for (let s = 0; s <= segs && vIdx < MAX_ARC_LINE_VERTS; s++) {
              const u = s / segs;
              const jitter = s === 0 || s === segs ? 0 : Math.sin(u * 19 + i * 7 + state.time * 40) * 0.22;
              arr[vIdx * 3] = a.x + (b.x - a.x) * u + jitter;
              arr[vIdx * 3 + 1] = 0.8 + Math.abs(jitter) * 0.7;
              arr[vIdx * 3 + 2] = a.y + (b.y - a.y) * u - jitter;
              vIdx++;
            }
          }
          al.geo.attributes.position.needsUpdate = true;
          al.geo.setDrawRange(0, vIdx);
          al.mat.color.set(fx.accent || '#67e8f9');
          al.mat.opacity = alpha;
          al.line.visible = true;
        }

        for (const p of fx.points) {
          const node = nextFxMesh(fxPools.orbs);
          if (!node) break;
          node.material.color.set(fx.color || '#a855f7');
          node.material.opacity = alpha * 0.9;
          node.position.set(p.x, 0.8, p.y);
          node.scale.setScalar(0.24 * alpha + 0.08);
        }
      } else {
        const rad = safeNum(fx.radius, 1.0) * (0.35 + frac * 0.85);
        const ring = nextFxMesh(fxPools.rings);
        if (ring) {
          ring.material.color.set(fx.color || '#fb923c');
          ring.material.opacity = alpha * 0.78;
          ring.position.set(fx.x, 0.14, fx.y);
          ring.rotation.set(-Math.PI * 0.5, 0, 0);
          ring.scale.setScalar(rad);
        }

        if (fx.type === 'explosion' || fx.type === 'death_burst' || fx.type === 'muzzle_flash') {
          const burst = nextFxMesh(fxPools.orbs);
          if (burst) {
            burst.material.color.set(fx.color || '#fb923c');
            burst.material.opacity = alpha * 0.78;
            burst.position.set(fx.x, 0.55, fx.y);
            burst.scale.setScalar(rad * 0.45 * alpha);
          }
        }
      }
    }
  }

  // Pre-allocated scratch buffers for zero-GC closest-brazier light selection
  const _topTorchIdx = new Int32Array(BRAZIER_LIGHT_COUNT);
  const _topTorchD2 = new Float64Array(BRAZIER_LIGHT_COUNT);

  function updateBrazierLights(torches, focusX, focusZ, time) {
    if (!torches || torches.length === 0) {
      for (const pl of brazierLights) pl.visible = false;
      return;
    }

    for (let k = 0; k < BRAZIER_LIGHT_COUNT; k++) {
      _topTorchIdx[k] = -1;
      _topTorchD2[k] = 225;
    }

    // Zero-allocation partial top-K insertion scan
    for (let idx = 0; idx < torches.length; idx++) {
      const t = torches[idx];
      const dx = t.x - focusX;
      const dy = t.y - focusZ;
      const d2 = dx * dx + dy * dy;
      if (d2 >= _topTorchD2[BRAZIER_LIGHT_COUNT - 1]) continue;
      let pos = BRAZIER_LIGHT_COUNT - 1;
      while (pos > 0 && d2 < _topTorchD2[pos - 1]) {
        _topTorchD2[pos] = _topTorchD2[pos - 1];
        _topTorchIdx[pos] = _topTorchIdx[pos - 1];
        pos--;
      }
      _topTorchD2[pos] = d2;
      _topTorchIdx[pos] = idx;
    }

    for (let i = 0; i < BRAZIER_LIGHT_COUNT; i++) {
      const pl = brazierLights[i];
      const tIdx = _topTorchIdx[i];
      if (tIdx < 0) {
        pl.visible = false;
        continue;
      }
      const t = torches[tIdx];
      const flicker = 0.86 + Math.sin(time * 9.5 + tIdx * 2.3) * 0.1 + Math.cos(time * 16.2 + tIdx) * 0.06;
      pl.visible = true;
      pl.color.set(t.color || '#fb923c');
      pl.position.set(t.x, 1.35, t.y);
      pl.distance = Math.max(6, safeNum(t.radius, 5) * 1.9);
      pl.intensity = 10.5 * flicker;
    }
  }

  // -------------------------------------------------------------------------
  // Main Render Tick
  // -------------------------------------------------------------------------

  function render(state) {
    if (!state) return;
    const time = safeNum(state.time, 0);
    const rawDt =
      Number.isFinite(state.rawDt) && state.rawDt >= 0
        ? clamp(state.rawDt, 0, 0.1)
        : lastRenderTime !== null && time >= lastRenderTime
          ? clamp(time - lastRenderTime, 0, 0.05)
          : 0.016;
    lastRenderTime = time;

    const stageKey = `${state.stage}:${state.floorNum}:${state.seed}`;
    const dungeonChanged = state.stage === 'dungeon' && state.dungeon !== builtDungeonRef;

    if (lastFloorNum !== null && state.floorNum !== lastFloorNum) {
      resetDismemberFloor(dismemberSystem);
      resetGoreVisuals();
    }
    lastFloorNum = state.floorNum;

    if (stageKey !== builtStageKey || dungeonChanged) {
      resetDismemberFloor(dismemberSystem);
      resetDynamicCaches();
      if (state.stage === 'cutscene_landing') {
        buildLandingCutsceneScene();
      } else if (state.stage === 'armory_hallway' && state.armory) {
        buildArmoryScene(state.armory);
      } else if (state.stage === 'dungeon' && state.dungeon) {
        buildDungeonScene(state.dungeon);
      }
      builtStageKey = stageKey;
      builtDungeonRef = state.stage === 'dungeon' ? state.dungeon : null;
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
      updateBrazierLights(
        [
          { x: 4.4, y: 3.6, color: '#fb923c', radius: 9.5 },
          { x: 7.4, y: 6.4, color: '#fde047', radius: 8.5 },
          { x: 10.6, y: 5.0, color: '#38bdf8', radius: 7.5 },
        ],
        focusX,
        focusZ,
        time
      );
    } else {
      marineRig.visible = true;
      marineRig.position.set(focusX, 0, focusZ);
      animateSpaceMarineRig(marineRig, state.player, time);
      if (marineRig.userData?.tnlWispy) {
        if (!marineWhipState) {
          marineWhipState = createVelocityWhipState(focusX, 0, focusZ);
        }
        const marineWhipVec = computeVelocityWhipState(
          marineWhipState,
          focusX,
          0,
          focusZ,
          engineAngleToThreeYaw(state.player?.facing),
          state.player?.whirlwindActive ? 1.85 : safeNum(state.player?.attackAnim, 0),
          rawDt
        );
        updateTnLWispyUniforms(marineRig, time, marineWhipVec);
      }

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
        syncEnemies(state.dungeon.enemies, state, time, rawDt);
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

    // Step Dismemberment physics, blood trails, debris, and Kill-Cam slow-mo zoom
    const activeTiles =
      state.stage === 'dungeon'
        ? state.dungeon?.tiles || null
        : state.stage === 'armory_hallway'
          ? state.armory?.tiles || null
          : null;
    const killCamFrame = stepDismemberSystem(dismemberSystem, activeTiles, rawDt);
    syncDismemberScene(time);

    // Animate flickering brazier flames (single InstancedMesh batch) and glowing floor vents
    if (brazierFlameInst && brazierFlames.length > 0) {
      for (let i = 0; i < brazierFlames.length; i++) {
        const bf = brazierFlames[i];
        const s = 0.84 + Math.sin(time * 13 + bf.phase) * 0.18;
        _instDummy.position.set(bf.x, 1.12, bf.y);
        _instDummy.rotation.set(0, time * 2.5 + bf.phase, 0);
        _instDummy.scale.set(1, s, 1);
        _instDummy.updateMatrix();
        brazierFlameInst.setMatrixAt(i, _instDummy.matrix);
      }
      brazierFlameInst.instanceMatrix.needsUpdate = true;
    }
    const ventPulse = 1.35 + Math.sin(time * 3.4) * 0.28;
    for (const vm of ventMats) {
      vm.emissiveIntensity = ventPulse;
    }

    // Animate Gothic-to-Inferno lava shader uTime, gargoyle lava-fall shimmer, and rising embers
    if (activeGothicSetPieces) {
      animateGothicSetPieces(activeGothicSetPieces, time);
    }

    // Rebuild 3D Combat VFX
    rebuildCombatFx(state);

    // Apply Kill-Cam isometric zoom & focus blending smoothly to the orthographic camera
    const kcZoom = clamp(safeNum(killCamFrame.zoom, 1.0), 0.75, 2.0);
    applyCameraFrustumZoom(kcZoom);
    const kcBlend = killCamFrame.active ? clamp((kcZoom - 1.0) / 0.65, 0.25, 0.72) : 0;
    const targetFocusX = focusX + (safeNum(killCamFrame.focusX, focusX) - focusX) * kcBlend;
    const targetFocusZ = focusZ + (safeNum(killCamFrame.focusY, focusZ) - focusZ) * kcBlend;

    // Smooth camera tracking + instant snap on floor change/teleport + dynamic Marine Light Radius
    const camDist = Math.hypot(targetFocusX - camTarget.x, targetFocusZ - camTarget.z);
    if (camDist > 7.0) {
      camTarget.x = targetFocusX;
      camTarget.z = targetFocusZ;
    } else {
      const camLerp = killCamFrame.active ? 0.26 : 0.18;
      camTarget.x += (targetFocusX - camTarget.x) * camLerp;
      camTarget.z += (targetFocusZ - camTarget.z) * camLerp;
    }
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

    // Fiery orange underlighting pulsing upward from sub-floor fissures and Floor 5 Lava Pit
    if (lavaUnderLight.visible && activeArchProfile) {
      const underPulse = 0.86 + Math.sin(time * 4.8) * 0.1 + Math.cos(time * 8.3) * 0.05;
      const underY = activeArchProfile.lavaLevel > -5 ? activeArchProfile.lavaLevel + 0.85 : 0.45;
      lavaUnderLight.position.set(focusX, underY, focusZ);
      lavaUnderLight.intensity = safeNum(activeArchProfile.lavaUnderlight, 0.5) * 14.5 * underPulse;
    }
    if (pitCenterLight.visible) {
      const pitPulse = 0.88 + Math.sin(time * 3.6) * 0.12 + Math.cos(time * 7.1) * 0.06;
      pitCenterLight.intensity = 34.0 * pitPulse;
    }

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
    fxCleaveArcGeo.dispose();
    fxUnitPlaneGeo.dispose();
    fxBoltGeo.dispose();
    fxRocketGeo.dispose();
    goreDropletGeo.dispose();
    goreBoneGeo.dispose();
    goreHornGeo.dispose();
    goreChitinGeo.dispose();
    goreSkullGeo.dispose();
    goreDebrisBoxGeo.dispose();
    goreFloorCircleGeo.dispose();
    goreWallQuadGeo.dispose();
    for (const p of Object.values(gorePools)) {
      p.mat.dispose();
    }
    for (const bank of Object.values(fxPools)) {
      for (const m of bank.meshes) m.material.dispose();
    }
    for (const al of fxArcLines) {
      al.geo.dispose();
      al.mat.dispose();
    }
    if (wallSplatterTex) wallSplatterTex.dispose();
    if (floorSmearTex) floorSmearTex.dispose();
    for (const mat of goreColorMatCache.values()) {
      mat.dispose();
    }
    goreColorMatCache.clear();
    renderer.dispose();
  }

  function prewarmCombatShaders() {
    try {
      // Temporarily activate 1 instance per gore pool and 1 mesh per FX bank
      for (const p of Object.values(gorePools)) p.inst.count = 1;
      for (const bank of Object.values(fxPools)) {
        if (bank.meshes[0]) bank.meshes[0].visible = true;
      }
      if (fxArcLines[0]) fxArcLines[0].line.visible = true;

      // Tiny off-camera warmup group covering clipped bisection halves, textured clipped GLB halves,
      // glossy blood puddles, smear decals, and wall splatters
      const warmGroup = new THREE.Group();
      warmGroup.position.set(0, -100, 0);
      const warmPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const warmGeo = new THREE.BoxGeometry(0.05, 0.05, 0.05);
      warmGeo.setAttribute('aWispWeight', new THREE.BufferAttribute(new Float32Array(warmGeo.attributes.position.count), 1));

      const clippedMat = makeStdMat('#7a1c1c', { roughness: 0.5, metalness: 0.2, doubleSided: true });
      clippedMat.clippingPlanes = [warmPlane];
      clippedMat.clipShadows = true;
      patchMaterialWithTnLWispy(clippedMat, createTnLWispyUniforms(resolveTnLWispyParams({ preset: 'demon_wings' })));
      warmGroup.add(new THREE.Mesh(warmGeo, clippedMat));

      if (floorSmearTex) {
        const clippedTexMat = makeStdMat('#ffffff', { roughness: 0.5, metalness: 0.2, doubleSided: true });
        clippedTexMat.map = floorSmearTex;
        clippedTexMat.userData.sharedTexture = true;
        clippedTexMat.clippingPlanes = [warmPlane];
        clippedTexMat.clipShadows = true;
        patchMaterialWithTnLWispy(clippedTexMat, createTnLWispyUniforms(resolveTnLWispyParams({ preset: 'barbed_tail_fiend' })));
        warmGroup.add(new THREE.Mesh(warmGeo, clippedTexMat));

        const smearMat = makeStdMat('#8c1a1a', { roughness: 0.16, metalness: 0.22, transparent: true, opacity: 0.85, doubleSided: true });
        smearMat.alphaMap = floorSmearTex;
        smearMat.userData.sharedTexture = true;
        warmGroup.add(new THREE.Mesh(goreWallQuadGeo, smearMat));
      }

      const puddleMat = makeStdMat('#8c1a1a', { roughness: 0.14, metalness: 0.22, transparent: true, opacity: 0.85, doubleSided: true });
      warmGroup.add(new THREE.Mesh(goreFloorCircleGeo, puddleMat));

      scene.add(warmGroup);
      renderer.compile(scene, camera);
      scene.remove(warmGroup);
      disposeObject3D(warmGroup);
    } catch {
      // Safe no-op in headless/mock contexts
    } finally {
      resetGoreInstPools();
      resetFxPools();
    }
  }

  resize(viewportW, viewportH);

  return {
    scene,
    camera,
    renderer,
    marineRig,
    dismemberSystem,
    render,
    resize,
    prewarmCombatShaders,
    setRenderMode,
    getRenderMode,
    setTnLWispyConfig,
    setManualZoom: (z) => setDismemberManualZoom(dismemberSystem, z),
    toggleKillCam: (flag) => toggleKillCamEnabled(dismemberSystem, flag),
    triggerKillCam: (x, y, weight = 1.0, opts = {}) =>
      triggerDismemberKillCam(dismemberSystem, x, y, weight, opts),
    shatterProp: (prop, angle = 0, power = 1.0) =>
      shatterDestructibleProp(dismemberSystem, prop, angle, power),
    getGoreTelemetry: () => getDismemberGoreTelemetry(dismemberSystem),
    screenToWorld,
    projectWorldToScreen,
    dispose,
  };
}
