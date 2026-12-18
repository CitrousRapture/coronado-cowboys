// ============================================================
// PIT BOSS: REAL LEVEL 1 INDIAN OCEAN VISUAL THEATER ("BATTLE CHESS")
// ============================================================
// Full-screen Coronado Cowboys Level 1 Indian Ocean world running right
// underneath the 1986 USS Enterprise CIC Plotting Table. While turns are
// planned on the crisp CIC board, all squadrons hold station over the real
// sunlit Indian Ocean below. When orders commit, the CIC deck lifts away and
// the camera dips straight down into full-glory Coronado Cowboys combat:
//  - Authentic Level 1 Indian Ocean palette, golden-hour sunset disc, curved
//    ocean swells, sunlit diamond caustics & sweeping Pacific cloud shadows
//  - Full-scale USS Enterprise (CVN-65) & Task Force Red Carrier Strike Groups
//    with 4 escort destroyers and animated frothy whitewater wakes
//  - Real Coronado Cowboys arcade-scale jets (~68-76px) with:
//    * AfterburnerTrailSystem.js hanging Mach / burner / prop-wash ribbons
//    * oceanAtmosphereVfx.js acute Schlieren Mach bow-shock cones & Hard Deck
//      ocean downwash foam
//    * cockpitFlavorVfx.js high-G wingtip vortices & glinting brass shells
//    * spriteBankShadow.js 2.5D roll banking & altitude-offset shadows
//  - Smooth Battle Chess cinema camera swooping across the 2400 x 1500 ocean
//    world to frame every Beat's flights, Free-Ruler specials, corkscrew
//    missiles, decoy flare fans, fireballs, splashdowns & brass 2D6 callouts.

import {
  PIT_BOSS_GRID,
  SQRT3,
  facingToRad,
  hexKey,
  hexToUnitPos,
  intersectRulerLineHexes,
  intersectRulerConeHexes,
  intersectRulerCircleHexes
} from './pitBossHex.js';
import { AIRCRAFT } from '../data/aircraft.js';
import { THEATER_PALETTES } from '../data/theaters.js';
import {
  drawOceanSwellsAndCaustics,
  drawPacificCloudShadows,
  drawHardDeckDownwash,
  drawMachVaporCone
} from '../vfx/oceanAtmosphereVfx.js';
import { getSharedSeaScapeEngine } from '../vfx/seaScapeEngine.js';
import {
  computeAltitudeShadowStyle,
  drawSpriteSilhouetteShadow,
  drawBankedAircraftSprite
} from '../vfx/spriteBankShadow.js';
import {
  createWingtipVortexBuffer,
  updateAndDrawWingtipVortices,
  createShellCasingPool,
  spawnShellCasing,
  stepAndDrawShellCasings
} from '../vfx/cockpitFlavorVfx.js';
import {
  createJetTrailRegistry,
  drawHangingTrail2D,
  getJetTrailEntry,
  resetJetTrailRegistry,
  stepJetTrailRegistry
} from '../vfx/AfterburnerTrailSystem.js';
import { computePhosphorDecay } from '../vfx/flirRadarReturns.js';

const AIRCRAFT_BY_ID = Object.fromEntries(AIRCRAFT.map((a) => [a.id, a]));
const THEATER_WIND = Object.freeze({ vx: 36, vy: -14 });

// Real arcade-scale Indian Ocean theater world dimensions!
// Each hex spans ~156px of open Indian Ocean so full-scale 68-76px jets have
// sweeping Top Gun airspace, hanging trails, Mach cones, and carrier groups!
export const THEATER_WORLD = Object.freeze({
  hexSize: 90,
  spacing: 90 * SQRT3, // ~155.88 px per hex center-to-center
  padX: 280,
  padY: 220
});

const _oceanSpriteCache = new Map();

function getOceanSprite(path) {
  if (!path || typeof Image === 'undefined') return null;
  let rec = _oceanSpriteCache.get(path);
  if (!rec) {
    const img = new Image();
    rec = { img, loaded: false };
    img.onload = () => { rec.loaded = true; };
    img.src = path;
    _oceanSpriteCache.set(path, rec);
  }
  return rec.loaded ? rec.img : null;
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function angleDelta(a, b) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function seededNoise(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Maps a normalized Pit Boss hex-unit position `(ux, uy)` into the spacious
 * real-scale Indian Ocean Theater world coordinate space!
 */
export function computeTheaterWorldMetrics(cols = PIT_BOSS_GRID.cols, rows = PIT_BOSS_GRID.rows) {
  const hexSize = THEATER_WORLD.hexSize;
  const spacing = THEATER_WORLD.spacing;
  const boardW = (cols - 0.5) * spacing + spacing;
  const boardH = (rows - 1) * (1.5 * hexSize) + 2 * hexSize;
  const worldW = boardW + THEATER_WORLD.padX * 2;
  const worldH = boardH + THEATER_WORLD.padY * 2;
  const originX = THEATER_WORLD.padX + spacing * 0.5;
  const originY = THEATER_WORLD.padY + hexSize;
  return { hexSize, spacing, boardW, boardH, worldW, worldH, originX, originY, cols, rows };
}

export function theaterUnitToWorld(ux, uy, metrics) {
  return {
    x: metrics.originX + ux * metrics.spacing,
    y: metrics.originY + uy * metrics.spacing
  };
}

export function theaterHexToWorld(col, row, metrics) {
  const u = hexToUnitPos(col, row);
  return theaterUnitToWorld(u.x, u.y, metrics);
}

function resolveAircraftCfgForUnit(jet) {
  const raw = (jet && jet.aircraftId) || 'f14';
  const norm = raw === 'fa18' ? 'f18' : raw;
  return AIRCRAFT_BY_ID[norm] || AIRCRAFT_BY_ID.f14;
}

/**
 * Creates persistent 60 FPS Indian Ocean Theater FX, real AfterburnerTrailSystem
 * registry, wingtip vortices, brass shell casings, ordnance & cinema camera.
 */
export function createOceanStageFx() {
  return {
    trailRegistry: createJetTrailRegistry(),
    vorticesByUnit: new Map(),
    shellCasings: createShellCasingPool(64),
    particles: [],
    rings: [],
    tracers: [],
    missiles: [],
    popups: [],
    ghosts: [],
    wrecks: [],
    anamorphicFlares: [], // 1986 Panavision horizontal lens streaks on Crits & SPLASHED kills!
    phosphorPings: [],    // E-2C Hawkeye Beat 0 P39 curved PPI returns over the Indian Ocean!
    phosphorVisorAlpha: 0,
    hitstopTimer: 0,
    unitKinematics: new Map(),
    triggeredEventKey: null,
    camX: 0,
    camY: 0,
    camZoom: 0.65,
    camW: 0,
    camH: 0,
    camInit: false,
    shakeTime: 0,
    shakeMag: 0
  };
}

export function resetOceanStageFx(fx) {
  if (!fx) return;
  resetJetTrailRegistry(fx.trailRegistry);
  fx.vorticesByUnit.clear();
  fx.shellCasings.items.length = 0;
  fx.particles.length = 0;
  fx.rings.length = 0;
  fx.tracers.length = 0;
  fx.missiles.length = 0;
  fx.popups.length = 0;
  fx.ghosts.length = 0;
  fx.wrecks.length = 0;
  fx.anamorphicFlares.length = 0;
  fx.phosphorPings.length = 0;
  fx.phosphorVisorAlpha = 0;
  fx.hitstopTimer = 0;
  fx.unitKinematics.clear();
  fx.triggeredEventKey = null;
  fx.camInit = false;
  fx.shakeTime = 0;
  fx.shakeMag = 0;
}

function getUnitKin(fx, unitId, defaultAlt = 1) {
  let k = fx.unitKinematics.get(unitId);
  if (!k) {
    k = {
      bank: 0,
      prevHeading: null,
      prevX: null,
      prevY: null,
      vx: 0,
      vy: 0,
      jinkTimer: 0,
      jinkDir: 1,
      flashTimer: 0,
      abBurstTimer: 0,
      sweptSnapTimer: 0,
      ghostAcc: 0,
      smokeAcc: 0,
      altBlend: defaultAlt,
      gNorm: 0
    };
    fx.unitKinematics.set(unitId, k);
  }
  return k;
}

function getUnitVortexBuf(fx, unitId) {
  let b = fx.vorticesByUnit.get(unitId);
  if (!b) {
    b = createWingtipVortexBuffer(22);
    fx.vorticesByUnit.set(unitId, b);
  }
  return b;
}

function spawnAnamorphicFlare(fx, x, y, { color = '#fde047', intensity = 1.0, maxLife = 0.58 } = {}) {
  fx.anamorphicFlares.push({ x, y, color, intensity, life: 0, maxLife });
}

function spawnExplosion(fx, x, y, { scale = 1.0, isSplashKill = false, isCrit = false } = {}) {
  fx.shakeTime = Math.max(fx.shakeTime, isSplashKill ? 0.55 : (isCrit ? 0.38 : 0.28));
  fx.shakeMag = Math.max(fx.shakeMag, isSplashKill ? 14 : (isCrit ? 9.5 : 6.5));

  // Crisp cinema hitstop + 1986 Panavision horizontal anamorphic lens flare on Crits & SPLASHED kills!
  if (isSplashKill || isCrit) {
    fx.hitstopTimer = Math.max(fx.hitstopTimer, isSplashKill ? 0.085 : 0.055);
    spawnAnamorphicFlare(fx, x, y, {
      color: isSplashKill ? '#fb7185' : '#fde047',
      intensity: isSplashKill ? 1.25 : 0.92,
      maxLife: isSplashKill ? 0.72 : 0.50
    });
  }

  // Expanding blast shockwave ring
  fx.rings.push({
    x,
    y,
    r: 10 * scale,
    maxR: (isSplashKill ? 145 : 78) * scale,
    life: 0,
    maxLife: isSplashKill ? 0.72 : 0.45,
    color: isSplashKill ? '#fde047' : '#fb923c',
    lineWidth: isSplashKill ? 5.2 : 3.4
  });

  // Layered hot fireball billows
  const fireCount = isSplashKill ? 24 : 13;
  for (let i = 0; i < fireCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (30 + Math.random() * (isSplashKill ? 165 : 95)) * scale;
    fx.particles.push({
      kind: 'fire',
      x: x + (Math.random() - 0.5) * 18 * scale,
      y: y + (Math.random() - 0.5) * 18 * scale,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: (11 + Math.random() * (isSplashKill ? 24 : 14)) * scale,
      life: 0,
      maxLife: 0.34 + Math.random() * 0.42,
      drag: 0.90
    });
  }

  // Dark billowing explosion soot
  const smokeCount = isSplashKill ? 18 : 9;
  for (let i = 0; i < smokeCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (16 + Math.random() * 64) * scale;
    fx.particles.push({
      kind: 'smoke',
      x: x + (Math.random() - 0.5) * 20 * scale,
      y: y + (Math.random() - 0.5) * 20 * scale,
      vx: Math.cos(ang) * spd + 18,
      vy: Math.sin(ang) * spd - 10,
      size: (14 + Math.random() * 20) * scale,
      life: 0,
      maxLife: 1.05 + Math.random() * 0.95,
      drag: 0.95,
      alpha: 0.65
    });
  }

  // Blazing glowing shrapnel sparks
  const sparkCount = isSplashKill ? 30 : 16;
  for (let i = 0; i < sparkCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (120 + Math.random() * 320) * scale;
    fx.particles.push({
      kind: 'spark',
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: 2.8 + Math.random() * 3.0,
      life: 0,
      maxLife: 0.28 + Math.random() * 0.42,
      drag: 0.93,
      color: Math.random() < 0.48 ? '#fef08a' : '#fb923c'
    });
  }

  // Dramatic Indian Ocean whitewater splashdown geyser for SPLASHED! kills
  if (isSplashKill) {
    fx.rings.push({
      x: x + 16,
      y: y + 20,
      r: 14,
      maxR: 165,
      life: -0.22,
      maxLife: 1.45,
      color: 'rgba(224, 242, 254, 0.90)',
      lineWidth: 4.2,
      isWater: true
    });
    for (let i = 0; i < 24; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 135;
      fx.particles.push({
        kind: 'spray',
        x: x + 16,
        y: y + 20,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 7 + Math.random() * 13,
        life: -0.18,
        maxLife: 0.72 + Math.random() * 0.45,
        drag: 0.91
      });
    }
    fx.wrecks.push({ x: x + 14, y: y + 18, bornAt: performance.now() * 0.001 });
    if (fx.wrecks.length > 10) fx.wrecks.shift();
  }
}

function spawnWaterSplash(fx, x, y, scale = 1.0) {
  fx.rings.push({
    x,
    y,
    r: 6 * scale,
    maxR: 48 * scale,
    life: 0,
    maxLife: 0.62,
    color: 'rgba(224, 242, 254, 0.86)',
    lineWidth: 2.6,
    isWater: true
  });
  for (let i = 0; i < 9; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (26 + Math.random() * 75) * scale;
    fx.particles.push({
      kind: 'spray',
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: (5 + Math.random() * 7) * scale,
      life: 0,
      maxLife: 0.40 + Math.random() * 0.30,
      drag: 0.91
    });
  }
}

function spawnDecoyFlares(fx, x, y, headingRad) {
  const aft = headingRad + Math.PI;
  for (let i = 0; i < 10; i++) {
    const spread = (i - 4.5) * 0.22 + (Math.random() - 0.5) * 0.14;
    const spd = 95 + Math.random() * 95;
    fx.particles.push({
      kind: 'flare',
      x: x + Math.cos(aft) * 18,
      y: y + Math.sin(aft) * 18,
      vx: Math.cos(aft + spread) * spd,
      vy: Math.sin(aft + spread) * spd,
      size: 5.5 + Math.random() * 2.5,
      life: 0,
      maxLife: 0.85 + Math.random() * 0.42,
      drag: 0.94
    });
  }
}

function triggerReplayEventChoreography(fx, ev, eventKey, metrics, state, poseByUnit) {
  if (!ev || fx.triggeredEventKey === eventKey) return;
  fx.triggeredEventKey = eventKey;

  if (ev.type === 'move' && ev.useAfterburner && ev.unitId) {
    const kin = getUnitKin(fx, ev.unitId, 1);
    kin.abBurstTimer = 0.42;
  } else if (ev.type === 'attack' && ev.from && ev.to) {
    const pA = poseByUnit.get(ev.attackerId) || theaterHexToWorld(ev.from.col, ev.from.row, metrics);
    const pB = poseByUnit.get(ev.targetId) || theaterHexToWorld(ev.to.col, ev.to.row, metrics);
    const aimAng = Math.atan2(pB.y - pA.y, pB.x - pA.x);
    const tgtKin = getUnitKin(fx, ev.targetId, ev.to.altitude);
    const atkKin = getUnitKin(fx, ev.attackerId, ev.from.altitude);
    atkKin.flashTimer = 0.28;

    if (ev.weaponKind === 'gun') {
      const count = 9;
      for (let i = 0; i < count; i++) {
        const missOff = ev.hit ? (Math.random() - 0.5) * 20 : ((i % 2 === 0 ? 1 : -1) * (46 + Math.random() * 34));
        const perpX = -Math.sin(aimAng) * missOff;
        const perpY = Math.cos(aimAng) * missOff;
        fx.tracers.push({
          x0: pA.x + Math.cos(aimAng) * 30 + (Math.random() - 0.5) * 8,
          y0: pA.y + Math.sin(aimAng) * 30 + (Math.random() - 0.5) * 8,
          x1: pB.x + perpX,
          y1: pB.y + perpY,
          delay: i * 0.045,
          life: 0,
          dur: 0.24,
          hit: ev.hit,
          isLast: i === count - 1,
          isCrit: Boolean(ev.crit),
          splashed: Boolean(ev.splashed),
          targetId: ev.targetId,
          attackerPos: { x: pA.x, y: pA.y, angle: aimAng, plane: ev.from.altitude },
          color: ev.weaponId === 'gau8' || ev.weaponId === 'howitzer105' ? '#fb923c' : '#fef08a'
        });
      }
      if (!ev.hit) {
        tgtKin.jinkTimer = 0.62;
        tgtKin.jinkDir = Math.random() < 0.5 ? -1 : 1;
      }
    } else {
      const count = ev.weaponKind === 'radar_missile' ? 2 : 1;
      const decoyAng = (pB.facingRad || aimAng) + Math.PI + (Math.random() < 0.5 ? 0.68 : -0.68);
      const flareTargetX = pB.x + Math.cos(decoyAng) * 84;
      const flareTargetY = pB.y + Math.sin(decoyAng) * 84;

      if (ev.flareSaved) {
        spawnDecoyFlares(fx, pB.x, pB.y, pB.facingRad || aimAng);
        tgtKin.jinkTimer = 0.72;
        tgtKin.jinkDir = 1;
      } else if (!ev.hit) {
        tgtKin.jinkTimer = 0.64;
        tgtKin.jinkDir = -1;
      }

      for (let i = 0; i < count; i++) {
        const wingSide = i === 0 ? 1 : -1;
        const perpX = -Math.sin(aimAng) * 22 * wingSide;
        const perpY = Math.cos(aimAng) * 22 * wingSide;
        const destX = ev.flareSaved
          ? flareTargetX + (i * 18 - 9)
          : (ev.hit ? pB.x : pB.x + perpX * 3.6);
        const destY = ev.flareSaved
          ? flareTargetY + (i * 14 - 7)
          : (ev.hit ? pB.y : pB.y + perpY * 3.6);

        fx.missiles.push({
          x0: pA.x + perpX,
          y0: pA.y + perpY,
          x1: destX,
          y1: destY,
          curveSign: wingSide,
          curveAmp: 36 + i * 18,
          delay: i * 0.09,
          life: 0,
          dur: 0.56,
          hit: ev.hit && !ev.flareSaved,
          isCrit: Boolean(ev.crit) && i === count - 1,
          flareSaved: Boolean(ev.flareSaved),
          splashed: Boolean(ev.splashed) && i === count - 1,
          targetId: ev.targetId,
          smokeAcc: 0
        });
      }
    }

    const badge = ev.flareSaved
      ? `FLARED! [${ev.flareRoll.d1}+${ev.flareRoll.d2}]`
      : (ev.hit
        ? `${ev.splashed ? 'SPLASHED! ' : ''}2D6 [${ev.roll.d1}+${ev.roll.d2}=${ev.roll.total}] vs ${ev.targetTN} • -${ev.damage} HP${ev.crit ? ' ★CRIT' : ''}`
        : `MISS • 2D6 [${ev.roll.d1}+${ev.roll.d2}=${ev.roll.total}] vs ${ev.targetTN}`);
    fx.popups.push({
      x: pB.x,
      y: pB.y - 68,
      text: badge,
      subText: ev.crit ? ev.crit.label : null,
      accent: ev.flareSaved ? '#fde047' : (ev.splashed ? '#f43f5e' : (ev.hit ? '#fb923c' : '#94a3b8')),
      delay: ev.weaponKind === 'gun' ? 0.24 : 0.46,
      life: 0,
      maxLife: 1.75
    });
  } else if (ev.type === 'ruler_line' && ev.origin) {
    const pO = theaterHexToWorld(ev.origin.col, ev.origin.row, metrics);
    const lenPx = (ev.rangeUnits || 4.8) * metrics.spacing;
    const ex = pO.x + Math.cos(ev.angleRad) * lenPx;
    const ey = pO.y + Math.sin(ev.angleRad) * lenPx;
    const isSonic = ev.specialId === 'sonic_corridor';
    const isHarpoon = ev.specialId === 'harpoon_salvo';

    if (isSonic) {
      spawnAnamorphicFlare(fx, pO.x, pO.y, { color: '#67e8f9', intensity: 0.95, maxLife: 0.55 });
    }
    if (isHarpoon) {
      for (let i = 0; i < 2; i++) {
        fx.missiles.push({
          x0: pO.x + (i === 0 ? -16 : 16),
          y0: pO.y + (i === 0 ? -16 : 16),
          x1: ex,
          y1: ey,
          curveSign: i === 0 ? 1 : -1,
          curveAmp: 26,
          delay: i * 0.11,
          life: 0,
          dur: 0.62,
          hit: true,
          flareSaved: false,
          splashed: false,
          smokeAcc: 0
        });
      }
    } else {
      for (let i = 0; i < 14; i++) {
        const frac = (i + 1) / 14;
        const tx = lerp(pO.x, ex, frac);
        const ty = lerp(pO.y, ey, frac);
        fx.tracers.push({
          x0: pO.x,
          y0: pO.y,
          x1: tx + (Math.random() - 0.5) * 24,
          y1: ty + (Math.random() - 0.5) * 24,
          delay: i * 0.036,
          life: 0,
          dur: 0.26,
          hit: false,
          isLast: false,
          waterSplash: true,
          color: isSonic ? '#67e8f9' : '#fde047'
        });
      }
    }
    fx.popups.push({
      x: lerp(pO.x, ex, 0.55),
      y: lerp(pO.y, ey, 0.55) - 52,
      text: `⚡ ${ev.label || 'FREE RULER STRIKE'}`,
      accent: isSonic ? '#38bdf8' : '#fbbf24',
      delay: 0.05,
      life: 0,
      maxLife: 1.4
    });
  } else if (ev.type === 'ruler_circle' && ev.origin) {
    const origU = hexToUnitPos(ev.origin.col, ev.origin.row);
    const cxU = Number.isFinite(ev.centerX) ? ev.centerX : (origU.x + Math.cos(ev.angleRad) * (ev.distUnits || 3.0));
    const cyU = Number.isFinite(ev.centerY) ? ev.centerY : (origU.y + Math.sin(ev.angleRad) * (ev.distUnits || 3.0));
    const centerW = theaterUnitToWorld(cxU, cyU, metrics);
    const radPx = (ev.radiusUnits || 1.35) * metrics.spacing;
    const pO = theaterHexToWorld(ev.origin.col, ev.origin.row, metrics);

    // AC-130 105mm broadside / A-6 Napalm Carpet cascading fireballs!
    spawnAnamorphicFlare(fx, centerW.x, centerW.y, { color: '#fb923c', intensity: 0.88, maxLife: 0.52 });
    if (ev.specialId === 'howitzer_barrage') {
      fx.rings.push({ x: pO.x, y: pO.y, r: 8, maxR: 62, life: 0, maxLife: 0.35, color: '#fde047', lineWidth: 3.4 });
    }
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.3;
      const d = i === 0 ? 0 : radPx * (0.36 + (i % 2) * 0.22);
      spawnExplosion(fx, centerW.x + Math.cos(a) * d, centerW.y + Math.sin(a) * d, { scale: i === 0 ? 1.35 : 0.88 });
    }
    fx.popups.push({
      x: centerW.x,
      y: centerW.y - radPx * 0.55 - 32,
      text: `🔥 ${ev.label || 'ORDNANCE BARRAGE'}`,
      accent: '#fb923c',
      delay: 0.04,
      life: 0,
      maxLife: 1.45
    });
  } else if (ev.type === 'ruler_cone' && ev.origin) {
    const pO = theaterHexToWorld(ev.origin.col, ev.origin.row, metrics);
    const isAwacs = ev.specialId === 'aps138_paint_cone';
    const isEcm = ev.specialId === 'alq99_jam_cone';
    fx.rings.push({
      x: pO.x,
      y: pO.y,
      r: 18,
      maxR: (ev.rangeUnits || 6.0) * metrics.spacing * 0.85,
      life: 0,
      maxLife: 0.85,
      color: isEcm ? '#c084fc' : '#34d399',
      lineWidth: 3.6
    });

    // E-2C Hawkeye APS-138 Paint Cone excites authentic glowing P39 phosphor returns on every enemy caught!
    if (isAwacs) {
      const hitSet = new Set((ev.hexes || []).map((h) => hexKey(h.col, h.row)));
      for (const t of state.units) {
        if (!t.alive || t.side === ev.side) continue;
        if (hitSet.size === 0 || hitSet.has(hexKey(t.col, t.row))) {
          const tp = poseByUnit.get(t.id) || theaterHexToWorld(t.col, t.row, metrics);
          fx.phosphorPings.push({
            originX: pO.x,
            originY: pO.y,
            x: tp.x,
            y: tp.y,
            callsign: t.sheet.callsign,
            age: 0,
            maxAge: 2.8
          });
        }
      }
    }

    fx.popups.push({
      x: pO.x,
      y: pO.y - 62,
      text: `${isEcm ? '⚡ ECM JAM' : '◈ APS-138 PHOSPHOR PAINT'}${ev.affected && ev.affected.length ? ` • ${ev.affected.length} LOCK` : ''}`,
      accent: isEcm ? '#c084fc' : '#34d399',
      delay: 0.05,
      life: 0,
      maxLife: 1.45
    });
  } else if (ev.type === 'ruler_blink' && ev.from && ev.to) {
    const pA = theaterHexToWorld(ev.from.col, ev.from.row, metrics);
    const pB = theaterHexToWorld(ev.to.col, ev.to.row, metrics);
    fx.rings.push({ x: pA.x, y: pA.y, r: 10, maxR: 88, life: 0, maxLife: 0.60, color: '#6ee7b7', lineWidth: 4.0 });
    fx.rings.push({ x: pB.x, y: pB.y, r: 10, maxR: 98, life: 0.08, maxLife: 0.68, color: '#38bdf8', lineWidth: 4.0 });
    spawnAnamorphicFlare(fx, pB.x, pB.y, { color: '#6ee7b7', intensity: 0.90, maxLife: 0.45 });
    const unit = state.units.find((u) => u.id === ev.unitId);
    for (let i = 1; i <= 5; i++) {
      const f = i / 6;
      fx.ghosts.push({
        x: lerp(pA.x, pB.x, f),
        y: lerp(pA.y, pB.y, f),
        facingRad: facingToRad(ev.to.facing),
        spriteAsset: unit ? unit.sheet.spriteAsset : null,
        life: 0,
        maxLife: 0.58,
        color: '#6ee7b7'
      });
    }
    fx.popups.push({
      x: pB.x,
      y: pB.y - 62,
      text: '✦ CHRONO PHASE WARP',
      accent: '#6ee7b7',
      delay: 0.04,
      life: 0,
      maxLife: 1.35
    });
  } else if (ev.type === 'burn' && ev.unitId) {
    const p = poseByUnit.get(ev.unitId);
    if (p) {
      spawnExplosion(fx, p.x, p.y, { scale: 0.95, isSplashKill: Boolean(ev.splashed) });
      fx.popups.push({
        x: p.x,
        y: p.y - 64,
        text: `🔥 NAPALM BURN -${ev.damage || 14} HP`,
        accent: '#fb923c',
        delay: 0.05,
        life: 0,
        maxLife: 1.35
      });
    }
  } else if (ev.type === 'time_trait' && ev.unitId && ev.to) {
    const p = theaterHexToWorld(ev.to.col, ev.to.row, metrics);
    const kin = getUnitKin(fx, ev.unitId, ev.to.altitude);
    // Signature F-14 Swept-Wing Snap / High-Alpha Nose / Drift Slip visual choreography!
    if (ev.traitId === 'swept_wing_snap') {
      kin.sweptSnapTimer = 1.25;
      kin.abBurstTimer = 0.45;
      spawnAnamorphicFlare(fx, p.x, p.y, { color: '#7dd3fc', intensity: 0.82, maxLife: 0.42 });
      fx.rings.push({ x: p.x, y: p.y, r: 10, maxR: 112, life: 0, maxLife: 0.55, color: '#bae6fd', lineWidth: 3.8 });
    } else {
      kin.jinkTimer = 0.42;
      kin.jinkDir = 1;
      fx.rings.push({ x: p.x, y: p.y, r: 12, maxR: 78, life: 0, maxLife: 0.55, color: '#38bdf8', lineWidth: 3.2 });
    }
    fx.popups.push({
      x: p.x,
      y: p.y - 58,
      text: `✦ ${(ev.traitId || 'ACE TRAIT').replace(/_/g, ' ').toUpperCase()}`,
      accent: '#7dd3fc',
      delay: 0.04,
      life: 0,
      maxLife: 1.25
    });
  }
}

const _trailRosterBuf = [];

function stepOceanTheaterFx(fx, dt, W, H, metrics, state, ui, poseByUnit) {
  if (fx.shakeTime > 0) fx.shakeTime = Math.max(0, fx.shakeTime - dt);

  // Brief cinema hitstop on Crits & SPLASHED kills slows simulation dt while keeping camera/flares snappy!
  let simDt = dt;
  if (fx.hitstopTimer > 0) {
    fx.hitstopTimer = Math.max(0, fx.hitstopTimer - dt);
    simDt = dt * 0.22;
  }

  const activeEv = (ui.mode === 'replay' && ui.activeReplayEvent) ? ui.activeReplayEvent : null;
  const activeMoveEv = (activeEv && activeEv.type === 'move') ? activeEv : null;
  const isAwacsSweep = Boolean(
    activeEv && activeEv.type === 'ruler_cone' && activeEv.specialId === 'aps138_paint_cone'
  );

  // Smoothly glaze screen into E-2C Hawkeye P39 CRT Phosphor Visor during Beat 0 APS-138 radar sweep
  const targetVisor = isAwacsSweep ? 0.85 : 0;
  const visorRate = isAwacsSweep ? 4.8 : 2.1;
  fx.phosphorVisorAlpha = lerp(fx.phosphorVisorAlpha, targetVisor, Math.min(1, dt * visorRate));
  if (!isAwacsSweep && fx.phosphorVisorAlpha < 0.005) fx.phosphorVisorAlpha = 0;

  // 1. Trigger active replay choreography once per Beat event
  if (activeEv) {
    const key = `${ui.replayTurn || 0}:${ui.replayEventIdx}:${activeEv.type}`;
    triggerReplayEventChoreography(fx, activeEv, key, metrics, state, poseByUnit);
  } else {
    fx.triggeredEventKey = null;
  }

  // 2. Step per-unit kinematics, real hanging afterburner trails & damage smoke
  _trailRosterBuf.length = 0;
  for (const u of state.units) {
    const pose = poseByUnit.get(u.id);
    if (!pose || !pose.alive) continue;
    const kin = getUnitKin(fx, u.id, pose.altitude);

    kin.altBlend = lerp(kin.altBlend, pose.altitude, Math.min(1, simDt * 6.5));
    if (kin.abBurstTimer > 0) kin.abBurstTimer = Math.max(0, kin.abBurstTimer - simDt);
    if (kin.flashTimer > 0) kin.flashTimer = Math.max(0, kin.flashTimer - simDt);
    if (kin.sweptSnapTimer > 0) kin.sweptSnapTimer = Math.max(0, kin.sweptSnapTimer - simDt);

    const isMoving = Boolean(activeMoveEv && activeMoveEv.unitId === u.id);
    const isBurning = Boolean(isMoving && activeMoveEv.useAfterburner);
    const isSr71Mach3 = Boolean(
      u.sheet.aircraftId === 'sr71' && (
        isBurning
        || (activeEv && activeEv.type === 'time_trait' && activeEv.unitId === u.id && activeEv.traitId === 'mach3_flash')
      )
    );

    if (kin.prevX !== null && simDt > 0.001) {
      kin.vx = (pose.x - kin.prevX) / simDt;
      kin.vy = (pose.y - kin.prevY) / simDt;
    }
    kin.prevX = pose.x;
    kin.prevY = pose.y;

    let targetBank = 0;
    let gNorm = 0;
    if (kin.jinkTimer > 0) {
      kin.jinkTimer = Math.max(0, kin.jinkTimer - simDt);
      targetBank = Math.sin(kin.jinkTimer * 18) * 0.94 * kin.jinkDir;
      gNorm = 0.85;
    } else if (isMoving && kin.prevHeading !== null) {
      const dH = angleDelta(kin.prevHeading, pose.facingRad);
      targetBank = clamp(dH * 10.5, -0.95, 0.95);
      gNorm = clamp(Math.abs(dH) * 6.5, 0, 1);
    } else {
      const seed = u.col * 7 + u.row * 13 + (u.side === 'p1' ? 1 : 5);
      targetBank = Math.sin((ui.time || 0) * 1.4 + seed) * 0.14;
    }
    kin.bank = lerp(kin.bank, targetBank, Math.min(1, simDt * 7.8));
    kin.gNorm = lerp(kin.gNorm, gNorm, Math.min(1, simDt * 8.0));
    kin.prevHeading = pose.facingRad;

    // SR-71 Blackbird Mach 3 supersonic ghost afterimages!
    if (isSr71Mach3) {
      kin.ghostAcc += simDt;
      if (kin.ghostAcc >= 0.055) {
        kin.ghostAcc = 0;
        fx.ghosts.push({
          x: pose.x,
          y: pose.y,
          facingRad: pose.facingRad,
          spriteAsset: u.sheet.spriteAsset,
          life: 0,
          maxLife: 0.42,
          color: '#7dd3fc'
        });
      }
    } else {
      kin.ghostAcc = 0;
    }

    // Feed real Coronado Cowboys AfterburnerTrailSystem.js whenever moving (or gentle holding contrail)!
    const speedPx = Math.hypot(kin.vx, kin.vy);
    const effectiveSpeed = isMoving ? Math.max(240, speedPx) : 0;
    _trailRosterBuf.push({
      id: u.id,
      x: pose.x,
      y: pose.y,
      angle: pose.facingRad,
      plane: pose.altitude,
      aircraftId: u.sheet.aircraftId,
      abActive: isBurning || kin.sweptSnapTimer > 0,
      superActive: isSr71Mach3,
      hp: pose.hull,
      maxHp: u.maxHull,
      bank: kin.bank,
      vx: isMoving ? kin.vx : Math.cos(pose.facingRad) * 60,
      vy: isMoving ? kin.vy : Math.sin(pose.facingRad) * 60,
      speed: effectiveSpeed,
      alive: isMoving // emit hanging ribbons during real flight sweeps so holding jets never blob!
    });

    // Emit damage smoke if below 55% hull or suffering starboard flameout crit
    const hurtRatio = pose.hull / Math.max(1, u.maxHull);
    if (hurtRatio < 0.58 || (u.crits && u.crits.starboardFlameout)) {
      kin.smokeAcc += simDt;
      const interval = hurtRatio < 0.30 ? 0.07 : 0.14;
      if (kin.smokeAcc >= interval) {
        kin.smokeAcc = 0;
        const aftX = pose.x - Math.cos(pose.facingRad) * 20;
        const aftY = pose.y - Math.sin(pose.facingRad) * 20;
        fx.particles.push({
          kind: 'smoke',
          x: aftX + (Math.random() - 0.5) * 8,
          y: aftY + (Math.random() - 0.5) * 8,
          vx: -Math.cos(pose.facingRad) * 32 + 16,
          vy: -Math.sin(pose.facingRad) * 32 - 8,
          size: 7.5 + (1 - hurtRatio) * 9,
          life: 0,
          maxLife: 0.92 + Math.random() * 0.45,
          drag: 0.97,
          alpha: 0.48
        });
      }
    }
  }

  stepJetTrailRegistry(fx.trailRegistry, _trailRosterBuf, {
    dt: simDt,
    aircraftById: AIRCRAFT_BY_ID,
    getAircraftCfg: resolveAircraftCfgForUnit,
    wind: THEATER_WIND,
    scaleForJet: (j) => (j.plane === 1 ? 1.04 : 0.90),
    bankScaleForJet: (j) => Math.max(0.32, 1 - Math.abs(j.bank || 0) * 0.16)
  });

  // 3. Advance cannon tracers + eject glinting brass shell casings!
  for (let i = fx.tracers.length - 1; i >= 0; i--) {
    const tr = fx.tracers[i];
    if (tr.delay > 0) {
      tr.delay -= simDt;
      continue;
    }
    if (tr.life === 0 && tr.attackerPos) {
      spawnShellCasing(fx.shellCasings, {
        x: tr.attackerPos.x,
        y: tr.attackerPos.y,
        angle: tr.attackerPos.angle,
        plane: tr.attackerPos.plane
      });
    }
    tr.life += simDt;
    if (tr.life >= tr.dur) {
      if (tr.hit) {
        if (tr.isLast) {
          spawnExplosion(fx, tr.x1, tr.y1, {
            scale: tr.splashed ? 1.35 : (tr.isCrit ? 1.05 : 0.85),
            isSplashKill: tr.splashed,
            isCrit: Boolean(tr.isCrit)
          });
        } else {
          for (let s = 0; s < 4; s++) {
            const a = Math.random() * Math.PI * 2;
            fx.particles.push({
              kind: 'spark',
              x: tr.x1,
              y: tr.y1,
              vx: Math.cos(a) * (85 + Math.random() * 145),
              vy: Math.sin(a) * (85 + Math.random() * 145),
              size: 3.0,
              life: 0,
              maxLife: 0.24,
              drag: 0.92,
              color: '#fef08a'
            });
          }
        }
      } else if (tr.waterSplash || Math.random() < 0.5) {
        spawnWaterSplash(fx, tr.x1, tr.y1, 0.85);
      }
      fx.tracers.splice(i, 1);
    }
  }

  // 4. Advance corkscrewing missiles with dense curling exhaust smoke
  for (let i = fx.missiles.length - 1; i >= 0; i--) {
    const m = fx.missiles[i];
    if (m.delay > 0) {
      m.delay -= simDt;
      continue;
    }
    m.life += simDt;
    const t = clamp(m.life / m.dur, 0, 1);
    const dx = m.x1 - m.x0;
    const dy = m.y1 - m.y0;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / dist;
    const ny = dx / dist;
    const arcOff = Math.sin(t * Math.PI) * m.curveAmp * m.curveSign + Math.sin(t * Math.PI * 4) * 5.5;
    m.cx = lerp(m.x0, m.x1, t) + nx * arcOff;
    m.cy = lerp(m.y0, m.y1, t) + ny * arcOff;

    m.smokeAcc += simDt;
    if (m.smokeAcc >= 0.013) {
      m.smokeAcc = 0;
      fx.particles.push({
        kind: 'contrail',
        x: m.cx,
        y: m.cy,
        vx: (Math.random() - 0.5) * 14 + 10,
        vy: (Math.random() - 0.5) * 14 - 4,
        size: 6.4,
        life: 0,
        maxLife: 0.65,
        drag: 0.96
      });
    }

    if (m.life >= m.dur) {
      if (m.hit) {
        spawnExplosion(fx, m.x1, m.y1, {
          scale: m.splashed ? 1.45 : (m.isCrit ? 1.22 : 1.05),
          isSplashKill: m.splashed,
          isCrit: Boolean(m.isCrit)
        });
      } else if (m.flareSaved) {
        spawnExplosion(fx, m.x1, m.y1, { scale: 0.68, isSplashKill: false });
      } else {
        spawnWaterSplash(fx, m.x1, m.y1, 1.15);
      }
      fx.missiles.splice(i, 1);
    }
  }

  // 5. Advance particles
  for (let i = fx.particles.length - 1; i >= 0; i--) {
    const pt = fx.particles[i];
    pt.life += simDt;
    if (pt.life < 0) continue;
    if (pt.life >= pt.maxLife) {
      fx.particles.splice(i, 1);
      continue;
    }
    const dragPow = Math.pow(pt.drag || 0.96, simDt * 60);
    pt.vx *= dragPow;
    pt.vy *= dragPow;
    pt.x += pt.vx * simDt;
    pt.y += pt.vy * simDt;

    if (pt.kind === 'flare' && Math.random() < 0.55) {
      fx.particles.push({
        kind: 'contrail',
        x: pt.x,
        y: pt.y,
        vx: 10,
        vy: -4,
        size: 4.5,
        life: 0,
        maxLife: 0.48,
        drag: 0.97
      });
    }
  }
  if (fx.particles.length > 520) {
    fx.particles.splice(0, fx.particles.length - 520);
  }

  // 6. Advance shockwaves, warp ghosts, anamorphic flares, P39 phosphor pings & floating 2D6 popups
  for (let i = fx.rings.length - 1; i >= 0; i--) {
    const rg = fx.rings[i];
    rg.life += simDt;
    if (rg.life >= rg.maxLife) fx.rings.splice(i, 1);
  }
  for (let i = fx.ghosts.length - 1; i >= 0; i--) {
    fx.ghosts[i].life += simDt;
    if (fx.ghosts[i].life >= fx.ghosts[i].maxLife) fx.ghosts.splice(i, 1);
  }
  for (let i = fx.anamorphicFlares.length - 1; i >= 0; i--) {
    fx.anamorphicFlares[i].life += dt;
    if (fx.anamorphicFlares[i].life >= fx.anamorphicFlares[i].maxLife) {
      fx.anamorphicFlares.splice(i, 1);
    }
  }
  for (let i = fx.phosphorPings.length - 1; i >= 0; i--) {
    fx.phosphorPings[i].age += dt;
    if (fx.phosphorPings[i].age >= fx.phosphorPings[i].maxAge) {
      fx.phosphorPings.splice(i, 1);
    }
  }
  for (let i = fx.popups.length - 1; i >= 0; i--) {
    const pop = fx.popups[i];
    if (pop.delay > 0) {
      pop.delay -= dt;
      continue;
    }
    pop.life += dt;
    pop.y -= dt * 22;
    if (pop.life >= pop.maxLife) fx.popups.splice(i, 1);
  }

  // 7. Full-Glory Indian Ocean Cinema Camera!
  // Base overview zoom frames the entire Carrier-to-Carrier Indian Ocean theater cleanly,
  // while Battle Chess replay smoothly dips right down into ~0.88x-1.08x real arcade scale!
  const fitZoom = Math.min(W / metrics.worldW, H / metrics.worldH);
  const overviewZoom = Math.max(0.22, Math.min(0.75, fitZoom * 1.06));
  let targetCamX = metrics.worldW * 0.5;
  let targetCamY = metrics.worldH * 0.5;
  let targetZoom = overviewZoom;

  if (ui.mode === 'replay' && ui.camAuto !== false && ui.activeReplayEvent) {
    const ev = ui.activeReplayEvent;
    if (ev.type === 'attack' && ev.from && ev.to) {
      const pA = poseByUnit.get(ev.attackerId) || theaterHexToWorld(ev.from.col, ev.from.row, metrics);
      const pB = poseByUnit.get(ev.targetId) || theaterHexToWorld(ev.to.col, ev.to.row, metrics);
      targetCamX = (pA.x + pB.x) * 0.5;
      targetCamY = (pA.y + pB.y) * 0.5;
      const spanX = Math.abs(pB.x - pA.x) + 460;
      const spanY = Math.abs(pB.y - pA.y) + 340;
      targetZoom = clamp(Math.min(W / spanX, H / spanY), overviewZoom * 1.15, 1.08);
    } else if (ev.type === 'move' && Array.isArray(ev.flightMoves) && ev.flightMoves.length >= 2) {
      let sx = 0;
      let sy = 0;
      let cnt = 0;
      for (const fm of ev.flightMoves) {
        const p = poseByUnit.get(fm.unitId);
        if (p) {
          sx += p.x;
          sy += p.y;
          cnt += 1;
        }
      }
      if (cnt > 0) {
        targetCamX = sx / cnt;
        targetCamY = sy / cnt;
        targetZoom = clamp(overviewZoom * 1.42, 0.68, 0.94);
      }
    } else if (ev.type === 'move' && ev.unitId) {
      const p = poseByUnit.get(ev.unitId);
      if (p) {
        targetCamX = p.x;
        targetCamY = p.y;
        targetZoom = clamp(overviewZoom * 1.55, 0.72, 0.98);
      }
    } else if ((ev.type === 'ruler_line' || ev.type === 'ruler_cone' || ev.type === 'ruler_circle') && ev.origin) {
      const pO = theaterHexToWorld(ev.origin.col, ev.origin.row, metrics);
      const lookD = (ev.rangeUnits || 4.5) * metrics.spacing * 0.42;
      targetCamX = pO.x + Math.cos(ev.angleRad || 0) * lookD;
      targetCamY = pO.y + Math.sin(ev.angleRad || 0) * lookD;
      targetZoom = clamp(overviewZoom * 1.38, 0.66, 0.92);
    } else if ((ev.type === 'ruler_blink' || ev.type === 'time_trait') && ev.to) {
      const pT = theaterHexToWorld(ev.to.col, ev.to.row, metrics);
      targetCamX = pT.x;
      targetCamY = pT.y;
      targetZoom = clamp(overviewZoom * 1.55, 0.74, 1.0);
    }
  } else if (ui.peekMode && ui.selectedUnitId) {
    // When peeking down from CIC, gently frame around the active squadron center!
    const alive = state.units.filter((u) => u.alive);
    if (alive.length > 0) {
      let sx = 0;
      let sy = 0;
      for (const u of alive) {
        const pw = theaterHexToWorld(u.col, u.row, metrics);
        sx += pw.x;
        sy += pw.y;
      }
      targetCamX = lerp(metrics.worldW * 0.5, sx / alive.length, 0.45);
      targetCamY = lerp(metrics.worldH * 0.5, sy / alive.length, 0.45);
      targetZoom = Math.min(0.86, overviewZoom * 1.18);
    }
  }

  if (!fx.camInit || fx.camW !== W || fx.camH !== H) {
    fx.camX = targetCamX;
    fx.camY = targetCamY;
    fx.camZoom = targetZoom;
    fx.camW = W;
    fx.camH = H;
    fx.camInit = true;
  } else {
    const k = Math.min(1, dt * 3.8);
    fx.camX = lerp(fx.camX, targetCamX, k);
    fx.camY = lerp(fx.camY, targetCamY, k);
    fx.camZoom = lerp(fx.camZoom, targetZoom, k);
  }
}

function drawIndianOceanSkyAndSea(ctx, W, H, map, time) {
  const isHormuz = map.theme === 'hormuz';
  const pal = isHormuz ? THEATER_PALETTES.hormuz : THEATER_PALETTES.ocean;

  // 1. Authentic Level 1 Indian Ocean sea gradient (screen space — never shows seams!)
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, pal.seaTop);
  bg.addColorStop(1, pal.seaBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Authentic Top Gun golden-hour sunset glow + sun disc reflection on upper horizon
  const sunX = W * 0.76 + Math.sin(time * 0.12) * 18;
  const sunY = H * 0.14;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, Math.max(W, H) * 0.68);
  sunGlow.addColorStop(0, pal.sunInner);
  sunGlow.addColorStop(0.36, pal.sunMid);
  sunGlow.addColorStop(1, 'rgba(4, 29, 61, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, W, H);

  // Subtle layered sunset disc shimmer on the sea horizon
  const discR = Math.min(W, H) * 0.16;
  const discG = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, discR);
  discG.addColorStop(0, pal.disc0);
  discG.addColorStop(0.55, pal.disc1);
  discG.addColorStop(1, 'rgba(225, 29, 72, 0)');
  ctx.fillStyle = discG;
  ctx.beginPath();
  ctx.arc(sunX, sunY, discR, 0, Math.PI * 2);
  ctx.fill();
}

function drawCoralAtollOrRig(ctx, p, r, island, isHormuz, time) {
  const seed = island.col * 37 + island.row * 17;
  const isBuoyOrRig = /RIG|BUOY/i.test(island.name || '');

  ctx.save();
  ctx.translate(p.x, p.y);

  if (isBuoyOrRig) {
    const waveR = r * (0.64 + 0.07 * Math.sin(time * 2.5 + seed));
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.36)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, waveR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
    ctx.fillRect(-r * 0.32 + 9, -r * 0.30 + 11, r * 0.64, r * 0.60);
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2.4;
    ctx.fillRect(-r * 0.32, -r * 0.30, r * 0.64, r * 0.60);
    ctx.strokeRect(-r * 0.32, -r * 0.30, r * 0.64, r * 0.60);

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(time * 2.1 + seed);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.24, 0);
    ctx.lineTo(r * 0.24, 0);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const pts = 13;
  const buildBlob = (radScale) => {
    ctx.beginPath();
    for (let i = 0; i < pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const jitter = 0.76 + 0.36 * seededNoise(seed + i * 3.1);
      const rr = r * radScale * jitter;
      const vx = Math.cos(a) * rr;
      const vy = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
  };

  buildBlob(1.06);
  ctx.fillStyle = isHormuz ? 'rgba(45, 212, 191, 0.24)' : 'rgba(34, 211, 238, 0.26)';
  ctx.fill();

  const surf = 0.84 + 0.05 * Math.sin(time * 2.1 + seed);
  buildBlob(surf);
  ctx.strokeStyle = 'rgba(240, 253, 250, 0.56)';
  ctx.lineWidth = 2.8;
  ctx.stroke();

  buildBlob(0.72);
  ctx.fillStyle = isHormuz ? '#d6a46c' : '#e7cf9b';
  ctx.fill();

  buildBlob(0.52);
  ctx.fillStyle = isHormuz ? '#8c5a36' : '#1f6f54';
  ctx.fill();

  ctx.save();
  ctx.translate(r * 0.09, -r * 0.08);
  buildBlob(0.30);
  ctx.fillStyle = isHormuz ? '#b57c4b' : '#2e8b67';
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawCarrierStrikeGroup(ctx, p, carrier, time) {
  const isBlue = carrier.side === 'p1';
  const heading = Number.isFinite(carrier.facing) ? facingToRad(carrier.facing) : (isBlue ? 0 : Math.PI);
  const carImg = getOceanSprite('assets/sprite_carrier.png');
  const escImg = getOceanSprite('assets/sprite_escort.png');

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(heading);
  ctx.translate(Math.sin(time * 0.85 + (isBlue ? 0 : 2)) * 4.0, 0);

  // 1. Real full-scale USS Enterprise frothy V-shaped ocean stern wake!
  const wakeLen = 360;
  const wakeGrad = ctx.createLinearGradient(-80, 0, -80 - wakeLen, 0);
  wakeGrad.addColorStop(0, 'rgba(224, 242, 254, 0.56)');
  wakeGrad.addColorStop(0.45, 'rgba(125, 211, 252, 0.24)');
  wakeGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = wakeGrad;
  ctx.beginPath();
  ctx.moveTo(-76, -34);
  ctx.lineTo(-76 - wakeLen, -92);
  ctx.lineTo(-76 - wakeLen, 92);
  ctx.lineTo(-76, 34);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(240, 253, 250, 0.36)';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 5; i++) {
    const phase = (time * 0.45 + i * 0.20) % 1;
    const wx = -92 - phase * wakeLen * 0.85;
    const wy = 32 + phase * 48;
    ctx.globalAlpha = (1 - phase) * 0.55;
    ctx.beginPath();
    ctx.moveTo(wx + 12, -wy);
    ctx.quadraticCurveTo(wx - 10, 0, wx + 12, wy);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // 2. Plane-guard destroyer escorts flanking the carrier!
  const escorts = [
    { x: 56, y: -135 },
    { x: 56, y: 135 }
  ];
  for (const esc of escorts) {
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.28)';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(esc.x - 24, esc.y);
    ctx.lineTo(esc.x - 140, esc.y);
    ctx.stroke();

    ctx.save();
    ctx.translate(esc.x, esc.y);
    ctx.rotate(Math.PI * 0.5);
    if (escImg) {
      ctx.drawImage(escImg, -22, -42, 44, 84);
    } else {
      ctx.fillStyle = isBlue ? '#64748b' : '#7f1d1d';
      ctx.fillRect(-10, -28, 20, 56);
    }
    ctx.restore();
  }

  // 3. Full-scale USS Enterprise CVN-65 / Red Flagship carrier sprite
  ctx.save();
  ctx.rotate(Math.PI * 0.5);
  const cw = 126;
  const ch = 248;
  if (carImg) {
    drawSpriteSilhouetteShadow(ctx, carImg, {
      x: 0,
      y: 0,
      w: cw,
      h: ch,
      offsetX: 10,
      offsetY: 12,
      shadowScale: 0.98,
      alpha: 0.36
    });
    ctx.drawImage(carImg, -cw * 0.5, -ch * 0.5, cw, ch);
  } else {
    ctx.fillStyle = isBlue ? '#475569' : '#881337';
    ctx.fillRect(-cw * 0.32, -ch * 0.45, cw * 0.64, ch * 0.90);
  }
  ctx.restore();

  ctx.restore();
}

function drawSurfaceEscortShip(ctx, p, ship, time) {
  const isBlue = ship.side === 'p1';
  const isCruiser = ship.shipClass === 'cruiser';
  const heading = Number.isFinite(ship.facing) ? facingToRad(ship.facing) : (isBlue ? 0 : Math.PI);
  const escImg = getOceanSprite('assets/sprite_escort.png');

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(heading);
  ctx.translate(Math.sin(time * 1.1 + ship.col + ship.row) * 3.0, 0);

  const wakeLen = isCruiser ? 220 : 175;
  const wakeGrad = ctx.createLinearGradient(-40, 0, -40 - wakeLen, 0);
  wakeGrad.addColorStop(0, 'rgba(224, 242, 254, 0.50)');
  wakeGrad.addColorStop(0.5, 'rgba(125, 211, 252, 0.22)');
  wakeGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = wakeGrad;
  ctx.beginPath();
  ctx.moveTo(-36, isCruiser ? -16 : -12);
  ctx.lineTo(-36 - wakeLen, isCruiser ? -44 : -34);
  ctx.lineTo(-36 - wakeLen, isCruiser ? 44 : 34);
  ctx.lineTo(-36, isCruiser ? 16 : 12);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.rotate(Math.PI * 0.5);
  const sw = isCruiser ? 64 : 50;
  const sh = isCruiser ? 132 : 104;
  if (escImg) {
    drawSpriteSilhouetteShadow(ctx, escImg, {
      x: 0,
      y: 0,
      w: sw,
      h: sh,
      offsetX: 7,
      offsetY: 9,
      shadowScale: 0.98,
      alpha: 0.34
    });
    ctx.drawImage(escImg, -sw * 0.5, -sh * 0.5, sw, sh);
  } else {
    ctx.fillStyle = isBlue ? '#64748b' : '#9f1239';
    ctx.fillRect(-sw * 0.28, -sh * 0.44, sw * 0.56, sh * 0.88);
  }
  ctx.restore();

  ctx.restore();
}

function drawNapalmSeaSlick(ctx, p, r, napalm, time) {
  ctx.save();
  ctx.translate(p.x, p.y);
  const pulse = 0.75 + 0.25 * Math.sin(time * 9.5 + napalm.col * 2.1 + napalm.row);

  const slick = ctx.createRadialGradient(0, 0, 6, 0, 0, r * 0.96);
  slick.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
  slick.addColorStop(0.55, 'rgba(180, 83, 9, 0.46)');
  slick.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = slick;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + Math.sin(time * 4 + i) * 0.25;
    const dist = r * (0.24 + 0.18 * Math.sin(time * 7 + i * 1.9));
    const fx = Math.cos(a) * dist;
    const fy = Math.sin(a) * dist;
    const fr = r * (0.24 + 0.08 * pulse);
    const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, fr);
    fg.addColorStop(0, 'rgba(254, 249, 195, 0.92)');
    fg.addColorStop(0.45, 'rgba(249, 115, 22, 0.76)');
    fg.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawVolumetricStormCloud(ctx, p, r, cloud, time) {
  const seed = cloud.col * 23 + cloud.row * 41;
  const driftX = Math.sin(time * 0.42 + seed) * 18;
  const driftY = Math.cos(time * 0.34 + seed) * 10;

  ctx.save();
  ctx.translate(p.x + driftX, p.y + driftY);

  // Soft shaded ocean shadow underneath the cloud deck
  const under = ctx.createRadialGradient(-r * 0.14, r * 0.28, 12, -r * 0.06, r * 0.22, r * 1.2);
  under.addColorStop(0, 'rgba(6, 16, 32, 0.42)');
  under.addColorStop(0.65, 'rgba(18, 36, 62, 0.20)');
  under.addColorStop(1, 'rgba(18, 36, 62, 0)');
  ctx.fillStyle = under;
  ctx.beginPath();
  ctx.ellipse(-r * 0.06, r * 0.22, r * 1.22, r * 0.72, -0.18, 0, Math.PI * 2);
  ctx.fill();

  const spritePath = (seed % 2 === 0)
    ? 'assets/pitboss/table/cloud_storm_cell_a.png'
    : 'assets/pitboss/table/cloud_storm_cell_b.png';
  const img = getOceanSprite(spritePath);
  if (img) {
    const drawSz = r * 2.55;
    ctx.rotate(((seed % 7) - 3) * 0.14);
    ctx.globalAlpha = 0.90;
    ctx.drawImage(img, -drawSz * 0.5, -drawSz * 0.5, drawSz, drawSz);
    ctx.restore();
    return;
  }

  const puffs = [
    { x: -r * 0.48, y: r * 0.10, rad: r * 0.64 },
    { x: r * 0.46, y: -r * 0.06, rad: r * 0.62 },
    { x: -r * 0.12, y: -r * 0.24, rad: r * 0.74 },
    { x: r * 0.22, y: r * 0.18, rad: r * 0.58 },
    { x: r * 0.04, y: -r * 0.04, rad: r * 0.78 }
  ];
  for (const pf of puffs) {
    const cg = ctx.createRadialGradient(pf.x + pf.rad * 0.24, pf.y - pf.rad * 0.26, 4, pf.x, pf.y, pf.rad);
    cg.addColorStop(0, 'rgba(255, 253, 245, 0.68)');
    cg.addColorStop(0.48, 'rgba(224, 242, 254, 0.40)');
    cg.addColorStop(0.82, 'rgba(148, 184, 214, 0.14)');
    cg.addColorStop(1, 'rgba(148, 184, 214, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(pf.x, pf.y, pf.rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawActiveReplayRulerEffect(ctx, metrics, ev, time) {
  if (!ev || !ev.origin) return;
  if (ev.type !== 'ruler_cone' && ev.type !== 'ruler_line' && ev.type !== 'ruler_circle') return;

  const origW = theaterHexToWorld(ev.origin.col, ev.origin.row, metrics);
  const isAwacs = ev.specialId === 'aps138_paint_cone';
  const isEcm = ev.specialId === 'alq99_jam_cone';
  const strokeCol = isAwacs ? '#34d399' : (isEcm ? '#c084fc' : '#fbbf24');
  const rangePx = (ev.rangeUnits || 5.0) * metrics.spacing;

  ctx.save();
  if (ev.type === 'ruler_cone') {
    const halfRad = ((ev.halfAngleDeg || 26) * Math.PI) / 180;
    const grad = ctx.createRadialGradient(origW.x, origW.y, 12, origW.x, origW.y, rangePx);
    grad.addColorStop(0, isAwacs ? 'rgba(52, 211, 153, 0.34)' : (isEcm ? 'rgba(192, 132, 252, 0.34)' : 'rgba(251, 191, 36, 0.30)'));
    grad.addColorStop(0.75, isAwacs ? 'rgba(16, 185, 129, 0.12)' : (isEcm ? 'rgba(168, 85, 247, 0.12)' : 'rgba(245, 158, 11, 0.10)'));
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(origW.x, origW.y);
    ctx.arc(origW.x, origW.y, rangePx, ev.angleRad - halfRad, ev.angleRad + halfRad);
    ctx.closePath();
    ctx.fill();

    // Sweeping animated radar/jammer wavefront arc inside the cone!
    const waveR = ((time * 1.4) % 1) * rangePx;
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(origW.x, origW.y, waveR, ev.angleRad - halfRad, ev.angleRad + halfRad);
    ctx.stroke();

    ctx.lineWidth = 2.2;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(origW.x, origW.y);
    ctx.arc(origW.x, origW.y, rangePx, ev.angleRad - halfRad, ev.angleRad + halfRad);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (ev.type === 'ruler_line') {
    const ex = origW.x + Math.cos(ev.angleRad) * rangePx;
    const ey = origW.y + Math.sin(ev.angleRad) * rangePx;
    const isSonic = ev.specialId === 'sonic_corridor';
    ctx.strokeStyle = isSonic ? 'rgba(103, 232, 249, 0.24)' : 'rgba(251, 191, 36, 0.20)';
    ctx.lineWidth = (ev.halfWidthUnits || 0.34) * metrics.spacing * 1.7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(origW.x, origW.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = isSonic ? '#67e8f9' : '#fef08a';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(origW.x, origW.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  } else if (ev.type === 'ruler_circle') {
    const origU = hexToUnitPos(ev.origin.col, ev.origin.row);
    const cxU = Number.isFinite(ev.centerX) ? ev.centerX : (origU.x + Math.cos(ev.angleRad) * (ev.distUnits || 3.0));
    const cyU = Number.isFinite(ev.centerY) ? ev.centerY : (origU.y + Math.sin(ev.angleRad) * (ev.distUnits || 3.0));
    const cW = theaterUnitToWorld(cxU, cyU, metrics);
    const radPx = (ev.radiusUnits || 1.35) * metrics.spacing;
    const sg = ctx.createRadialGradient(cW.x, cW.y, 12, cW.x, cW.y, radPx);
    sg.addColorStop(0, 'rgba(249, 115, 22, 0.35)');
    sg.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(cW.x, cW.y, radPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 3.0;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(cW.x, cW.y, radPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawTheaterAircraft(ctx, fx, unit, pose, kin, {
  isMoving = false,
  isBurning = false,
  dt = 0.016,
  time = 0
}) {
  const isBlue = unit.side === 'p1';
  const isSweptSnap = Boolean(kin && kin.sweptSnapTimer > 0);
  const spr = getOceanSprite(
    (isBurning || isSweptSnap) && unit.sheet.aircraftId === 'f14'
      ? 'assets/sprite_f14_swept.png'
      : unit.sheet.spriteAsset
  ) || getOceanSprite(unit.sheet.spriteAsset);
  const altBlend = clamp(kin ? kin.altBlend : pose.altitude, 0, 1);

  // Subtle living patrol loiter hover-sway while holding station over the Indian Ocean!
  const seed = unit.col * 11 + unit.row * 17 + (isBlue ? 1 : 9);
  const idleFactor = isMoving ? 0.05 : 1.0;
  const swayFwd = Math.sin(time * 2.0 + seed) * 6.5 * idleFactor;
  const swayLat = Math.cos(time * 1.45 + seed * 0.7) * 5.2 * idleFactor;
  const px = pose.x + Math.cos(pose.facingRad) * swayFwd - Math.sin(pose.facingRad) * swayLat;
  const py = pose.y + Math.sin(pose.facingRad) * swayFwd + Math.cos(pose.facingRad) * swayLat;

  // Authentic full Coronado Cowboys arcade aircraft scale (~64px Hard Deck -> ~78px Angels 20)
  const spSize = lerp(64, 78, altBlend);
  const bank = kin ? kin.bank : 0;

  // 1. Real Hard Deck ocean downwash sea-spray wake!
  if (altBlend < 0.45) {
    drawHardDeckDownwash(ctx, {
      x: px,
      y: py,
      heading: pose.facingRad,
      time,
      plane: 0,
      onWater: true,
      speedMult: isBurning || isSweptSnap ? 1.65 : (isMoving ? 1.25 : 1.02),
      isNight: false
    });
  }

  // 2. Real sprite-matched altitude silhouette shadow on the Indian Ocean!
  if (spr) {
    const sh = computeAltitudeShadowStyle({
      visualPlane: altBlend,
      deckWeight: 0,
      isSuper: isBurning || isSweptSnap,
      isNightOps: false
    });
    drawSpriteSilhouetteShadow(ctx, spr, {
      x: px,
      y: py,
      rotation: pose.facingRad + Math.PI * 0.5,
      w: spSize,
      h: spSize,
      scaleX: Math.max(0.50, Math.cos(Math.abs(bank) * 0.90)),
      offsetX: sh.offsetX * 1.15,
      offsetY: sh.offsetY * 1.15,
      shadowScale: sh.shadowScale,
      alpha: sh.alpha
    });
  }

  // 3. Real Coronado Cowboys hanging AfterburnerTrailSystem ribbon!
  const trailEntry = getJetTrailEntry(fx.trailRegistry, unit.id);
  if (trailEntry && trailEntry.trailState && trailEntry.profile) {
    drawHangingTrail2D(ctx, trailEntry.trailState, trailEntry.profile, {
      time,
      isGhost: false,
      alphaScale: 1.0,
      planeFilter: pose.altitude
    });
  }

  // 4. Real cockpitFlavorVfx high-G wingtip condensation ribbons!
  const vBuf = getUnitVortexBuf(fx, unit.id);
  updateAndDrawWingtipVortices(ctx, vBuf, {
    x: px,
    y: py,
    angle: pose.facingRad,
    dt,
    gNorm: kin ? Math.max(kin.gNorm, isSweptSnap ? 0.92 : 0) : 0,
    abActive: isBurning || isSweptSnap,
    superActive: Boolean(isBurning && unit.sheet.aircraftId === 'sr71'),
    wingSpan: spSize * 0.36,
    planeAlpha: 1,
    isNight: false,
    scale: 1.0
  });

  // 5. Real Coronado Cowboys nozzle flames + banked 2.5D aircraft sprite!
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(pose.facingRad + Math.PI * 0.5);

  const isProp = unit.sheet.aircraftId === 'e2c' || unit.sheet.aircraftId === 'ac130';
  if (!isProp) {
    const flicker = 0.84 + 0.32 * Math.sin(time * 40 + seed);
    const hotBurn = isBurning || isSweptSnap;
    const plumeLen = (hotBurn ? spSize * 0.68 : (isMoving ? spSize * 0.34 : spSize * 0.22)) * flicker;
    const plumeW = hotBurn ? spSize * 0.13 : spSize * 0.08;
    const nozY = spSize * 0.36;
    const twins = unit.sheet.aircraftId === 'f35' || unit.sheet.aircraftId === 'x29' ? [0] : [-spSize * 0.08, spSize * 0.08];

    for (const nx of twins) {
      const eg = ctx.createLinearGradient(nx, nozY, nx, nozY + plumeLen);
      eg.addColorStop(0, '#ffffff');
      eg.addColorStop(0.28, hotBurn ? '#fde047' : '#7dd3fc');
      eg.addColorStop(0.68, hotBurn ? 'rgba(249, 115, 22, 0.85)' : 'rgba(56, 189, 248, 0.45)');
      eg.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.moveTo(nx - plumeW * 0.55, nozY);
      ctx.lineTo(nx, nozY + plumeLen);
      ctx.lineTo(nx + plumeW * 0.55, nozY);
      ctx.closePath();
      ctx.fill();
    }
  }

  if (spr) {
    const natAspect = (spr.naturalWidth && spr.naturalHeight) ? (spr.naturalWidth / spr.naturalHeight) : 1;
    const drawH = spSize;
    const drawW = spSize * natAspect;
    const acKey = isSweptSnap && unit.sheet.aircraftId === 'f14'
      ? 'f14Swept'
      : (unit.sheet.aircraftId || 'f14');
    drawBankedAircraftSprite(ctx, spr, drawW, drawH, bank, {
      spriteKey: acKey,
      heading: pose.facingRad + Math.PI * 0.5,
      time,
      theme: 'pacific',
      isNightOps: false,
      abOn: Boolean(isBurning || isSweptSnap),
      navLights: true
    });
  } else {
    ctx.fillStyle = isBlue ? '#bae6fd' : '#fecdd3';
    ctx.beginPath();
    ctx.moveTo(0, -spSize * 0.42);
    ctx.lineTo(-spSize * 0.34, spSize * 0.32);
    ctx.lineTo(0, spSize * 0.18);
    ctx.lineTo(spSize * 0.34, spSize * 0.32);
    ctx.closePath();
    ctx.fill();
  }

  if (kin && kin.flashTimer > 0) {
    const fAlpha = clamp(kin.flashTimer / 0.28, 0, 1);
    ctx.fillStyle = `rgba(254, 240, 138, ${fAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(0, -spSize * 0.46, 8 + fAlpha * 10, 0, Math.PI * 2);
    ctx.fill();
  }

  if (unit.sheet.aircraftId === 'e2c') {
    ctx.rotate(time * 5.6);
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.72)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-spSize * 0.18, 0);
    ctx.lineTo(spSize * 0.18, 0);
    ctx.stroke();
  }
  ctx.restore();

  // 6. Real blistering acute Schlieren Mach Bow-Shock Cone during Afterburner dashes & F-14 Swept-Wing Snaps!
  if ((isBurning || isSweptSnap) && !isProp) {
    drawMachVaporCone(ctx, {
      x: px,
      y: py,
      heading: pose.facingRad,
      time,
      abActive: true,
      superActive: unit.sheet.aircraftId === 'sr71',
      speedMult: unit.sheet.aircraftId === 'sr71' ? 1.55 : 1.38,
      abBurstTimer: kin ? Math.max(kin.abBurstTimer, isSweptSnap ? kin.sweptSnapTimer * 0.35 : 0) : 0,
      sizeScale: spSize / 68
    });
  }

  // 7. Crisp minimal diegetic callsign & hull wing-tag underneath the jet
  const hpRatio = clamp(pose.hull / Math.max(1, unit.maxHull), 0, 1);
  const altGlyph = pose.altitude === 1 ? '▲' : '▼';
  const callLbl = `${altGlyph} ${unit.sheet.callsign.slice(0, 9)}`;
  ctx.save();
  ctx.font = '800 11px Orbitron, sans-serif';
  const textW = ctx.measureText(callLbl).width;
  const bw = Math.max(66, textW + 18);
  const by = py + spSize * 0.56;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
  ctx.strokeStyle = isBlue ? 'rgba(56, 189, 248, 0.75)' : 'rgba(251, 113, 133, 0.80)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(px - bw * 0.5, by, bw, 23, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
  ctx.fillRect(px - bw * 0.5 + 5, by + 3.5, bw - 10, 4);
  ctx.fillStyle = hpRatio > 0.5 ? '#34d399' : (hpRatio > 0.25 ? '#fbbf24' : '#f43f5e');
  ctx.fillRect(px - bw * 0.5 + 5, by + 3.5, (bw - 10) * hpRatio, 4);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(callLbl, px, by + 15.5);

  if (unit.statuses.painted > 0 || unit.statuses.jammed > 0) {
    const isJam = unit.statuses.jammed > 0;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.beginPath();
    ctx.roundRect(px - 22, py - spSize * 0.66, 44, 16, 4);
    ctx.fill();
    ctx.fillStyle = isJam ? '#c084fc' : '#34d399';
    ctx.font = '900 9.5px Orbitron, sans-serif';
    ctx.fillText(isJam ? 'JAM' : 'LOCK', px, py - spSize * 0.66 + 8.5);
  }
  ctx.restore();
}

function drawTheaterFxLayer(ctx, fx, dt, time) {
  ctx.save();

  // Persistent splashdown wreckage foam rings
  for (const wk of fx.wrecks) {
    const age = Math.max(0, time - wk.bornAt);
    const pulse = (age * 0.45) % 1;
    ctx.strokeStyle = `rgba(224, 242, 254, ${(0.42 * (1 - pulse)).toFixed(3)})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(wk.x, wk.y, 14 + pulse * 44, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.beginPath();
    ctx.arc(wk.x, wk.y, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Real tumbling glinting M61 brass shell casings
  stepAndDrawShellCasings(ctx, fx.shellCasings, { dt, planeIdx: 0, stepPhysics: true, planeAlpha: 1 });
  stepAndDrawShellCasings(ctx, fx.shellCasings, { dt, planeIdx: 1, stepPhysics: false, planeAlpha: 1 });

  // Chrono-Phase warp afterimages
  for (const gh of fx.ghosts) {
    const alpha = (1 - clamp(gh.life / gh.maxLife, 0, 1)) * 0.58;
    const spr = getOceanSprite(gh.spriteAsset);
    ctx.save();
    ctx.translate(gh.x, gh.y);
    ctx.rotate(gh.facingRad + Math.PI * 0.5);
    ctx.globalAlpha = alpha;
    if (spr) ctx.drawImage(spr, -36, -36, 72, 72);
    else {
      ctx.fillStyle = gh.color;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Shockwaves & ocean splashdown rings
  for (const rg of fx.rings) {
    if (rg.life < 0) continue;
    const t = clamp(rg.life / rg.maxLife, 0, 1);
    const rad = lerp(rg.r, rg.maxR, 1 - Math.pow(1 - t, 2.2));
    ctx.strokeStyle = rg.color;
    ctx.globalAlpha = (1 - t) * (rg.isWater ? 0.80 : 0.92);
    ctx.lineWidth = rg.lineWidth * (1 - t * 0.52);
    ctx.beginPath();
    ctx.arc(rg.x, rg.y, rad, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Particles
  for (const pt of fx.particles) {
    if (pt.life < 0) continue;
    const t = clamp(pt.life / pt.maxLife, 0, 1);
    const inv = 1 - t;
    if (pt.kind === 'contrail') {
      ctx.fillStyle = `rgba(226, 232, 240, ${(0.36 * inv).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (1 + t * 0.85), 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.kind === 'smoke') {
      ctx.fillStyle = `rgba(30, 41, 59, ${((pt.alpha || 0.58) * inv).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (1 + t * 1.15), 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.kind === 'spray') {
      ctx.fillStyle = `rgba(240, 253, 250, ${(0.78 * inv).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (0.7 + t * 0.9), 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.kind === 'fire') {
      const col = t < 0.25 ? '255, 251, 235' : (t < 0.6 ? '251, 146, 60' : '220, 38, 38');
      ctx.fillStyle = `rgba(${col}, ${(0.94 * inv).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (0.7 + t * 0.88), 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.kind === 'flare') {
      const glow = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, pt.size * 3.4);
      glow.addColorStop(0, `rgba(255, 255, 255, ${(0.98 * inv).toFixed(3)})`);
      glow.addColorStop(0.35, `rgba(253, 224, 71, ${(0.88 * inv).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * 3.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.kind === 'spark') {
      ctx.fillStyle = pt.color || '#fef08a';
      ctx.globalAlpha = inv;
      ctx.fillRect(pt.x - pt.size * 0.5, pt.y - pt.size * 0.5, pt.size, pt.size);
      ctx.globalAlpha = 1;
    }
  }

  // Cannon tracers
  ctx.lineCap = 'round';
  for (const tr of fx.tracers) {
    if (tr.delay > 0) continue;
    const t = clamp(tr.life / tr.dur, 0, 1);
    const tailT = Math.max(0, t - 0.36);
    const hx = lerp(tr.x0, tr.x1, t);
    const hy = lerp(tr.y0, tr.y1, t);
    const tx = lerp(tr.x0, tr.x1, tailT);
    const ty = lerp(tr.y0, tr.y1, tailT);

    ctx.strokeStyle = tr.color || '#fef08a';
    ctx.lineWidth = 5.0;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(lerp(tx, hx, 0.55), lerp(ty, hy, 0.55));
    ctx.lineTo(hx, hy);
    ctx.stroke();
  }

  // Corkscrew missiles
  for (const m of fx.missiles) {
    if (m.delay > 0 || !Number.isFinite(m.cx)) continue;
    const g = ctx.createRadialGradient(m.cx, m.cy, 1, m.cx, m.cy, 16);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, '#fde047');
    g.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(m.cx, m.cy, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  // E-2C Hawkeye Beat 0 P39 CRT Phosphor Curved PPI Echoes + Lock Brackets!
  if (fx.phosphorPings.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of fx.phosphorPings) {
      const { flash, persist } = computePhosphorDecay(p.age, p.maxAge);
      if (persist <= 0.01 && flash <= 0.01) continue;

      const dx = p.x - p.originX;
      const dy = p.y - p.originY;
      const rangePx = Math.hypot(dx, dy);
      const bearingRad = Math.atan2(dy, dx);

      // Additive emerald CRT phosphor bloom around painted aircraft
      const bloomR = 46 + flash * 36;
      const bg = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, bloomR);
      bg.addColorStop(0, `rgba(215, 255, 236, ${(0.45 * persist + 0.50 * flash).toFixed(3)})`);
      bg.addColorStop(0.38, `rgba(52, 245, 148, ${(0.34 * persist + 0.30 * flash).toFixed(3)})`);
      bg.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(p.x, p.y, bloomR, 0, Math.PI * 2);
      ctx.fill();

      // Authentic curved PPI beamwidth echo arc concentric with E-2C Hawkeye radome!
      if (rangePx >= 48) {
        const halfArc = clamp(44 / rangePx, 0.035, 0.24);
        ctx.lineCap = 'round';
        ctx.strokeStyle = `rgba(64, 248, 152, ${Math.min(0.95, 0.65 * persist + 0.35 * flash).toFixed(3)})`;
        ctx.lineWidth = 8.5 + flash * 4.5;
        ctx.beginPath();
        ctx.arc(p.originX, p.originY, rangePx, bearingRad - halfArc, bearingRad + halfArc);
        ctx.stroke();

        ctx.strokeStyle = `rgba(232, 255, 244, ${Math.min(0.98, 0.45 * persist + 0.55 * flash).toFixed(3)})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.arc(p.originX, p.originY, rangePx, bearingRad - halfArc * 0.78, bearingRad + halfArc * 0.78);
        ctx.stroke();
      }

      // Expanding electron-beam ignition ping ring during first 380ms
      if (p.age < 0.38) {
        const u = p.age / 0.38;
        const inv = 1 - u;
        ctx.strokeStyle = `rgba(167, 243, 208, ${(inv * inv * 0.85).toFixed(3)})`;
        ctx.lineWidth = 2.0 + inv * 3.0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 20 + u * 64, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Crisp P39 CRT corner target lock brackets
      const br = 36 + (1 - persist) * 6;
      const arm = 12;
      ctx.strokeStyle = `rgba(110, 255, 185, ${Math.min(0.95, 0.55 * persist + 0.45 * flash).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      const corners = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
      ];
      for (const [sx, sy] of corners) {
        const cx = p.x + sx * br;
        const cy = p.y + sy * br;
        ctx.beginPath();
        ctx.moveTo(cx - sx * arm, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy - sy * arm);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 1986 Panavision Horizontal Anamorphic Kill & Crit Lens Flares!
  if (fx.anamorphicFlares.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const fl of fx.anamorphicFlares) {
      const t = clamp(fl.life / fl.maxLife, 0, 1);
      const env = t < 0.12 ? (t / 0.12) : Math.pow(1 - (t - 0.12) / 0.88, 1.85);
      const alpha = clamp(env * fl.intensity, 0, 1);
      if (alpha <= 0.01) continue;

      const streakHalfW = (260 + t * 240) * (0.75 + fl.intensity * 0.35);
      const streakH = (12 + (1 - t) * 16) * fl.intensity;

      // Wide colored horizontal anamorphic glass streak
      const hg = ctx.createLinearGradient(fl.x - streakHalfW, fl.y, fl.x + streakHalfW, fl.y);
      hg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      hg.addColorStop(0.28, fl.color);
      hg.addColorStop(0.5, '#ffffff');
      hg.addColorStop(0.72, fl.color);
      hg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.globalAlpha = alpha * 0.72;
      ctx.fillStyle = hg;
      ctx.fillRect(fl.x - streakHalfW, fl.y - streakH * 0.5, streakHalfW * 2, streakH);

      // Razor-hot white center filament
      ctx.globalAlpha = alpha * 0.95;
      ctx.fillStyle = hg;
      ctx.fillRect(fl.x - streakHalfW * 0.65, fl.y - 2.2, streakHalfW * 1.3, 4.4);

      // Subtle blooming lens core halo
      const coreR = 54 * fl.intensity * (0.8 + t * 0.4);
      const cg = ctx.createRadialGradient(fl.x, fl.y, 1, fl.x, fl.y, coreR);
      cg.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.92).toFixed(3)})`);
      cg.addColorStop(0.45, fl.color);
      cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.globalAlpha = alpha * 0.65;
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, coreR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Floating brass BattleTech 2D6 Dice Callouts
  for (const pop of fx.popups) {
    if (pop.delay > 0) continue;
    const t = clamp(pop.life / pop.maxLife, 0, 1);
    const alpha = t < 0.14 ? t / 0.14 : (t > 0.78 ? (1 - t) / 0.22 : 1);
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.font = '900 14px Orbitron, sans-serif';
    const tw = ctx.measureText(pop.text).width + 26;
    const bh = pop.subText ? 44 : 30;
    ctx.fillStyle = 'rgba(6, 11, 24, 0.94)';
    ctx.strokeStyle = pop.accent || '#fbbf24';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(pop.x - tw * 0.5, pop.y - bh * 0.5, tw, bh, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pop.text, pop.x, pop.subText ? pop.y - 7 : pop.y + 1);
    if (pop.subText) {
      ctx.fillStyle = '#fde047';
      ctx.font = '800 11px Orbitron, sans-serif';
      ctx.fillText(pop.subText, pop.x, pop.y + 11);
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawPhosphorVisorOverlay(ctx, W, H, visorAlpha, time) {
  const a = clamp(visorAlpha, 0, 1);
  if (a <= 0.01) return;

  ctx.save();
  // Translucent emerald P39 phosphor scope glaze across the ocean viewport
  const tint = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.18, W * 0.5, H * 0.5, Math.max(W, H) * 0.74);
  tint.addColorStop(0, `rgba(16, 185, 129, ${(0.08 * a).toFixed(3)})`);
  tint.addColorStop(0.68, `rgba(6, 78, 59, ${(0.22 * a).toFixed(3)})`);
  tint.addColorStop(1, `rgba(2, 28, 22, ${(0.44 * a).toFixed(3)})`);
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, W, H);

  // Fine CRT raster micro-scanlines
  ctx.fillStyle = `rgba(52, 211, 153, ${(0.06 * a).toFixed(3)})`;
  for (let y = 0; y < H; y += 4) {
    ctx.fillRect(0, y, W, 1);
  }

  // Subtle E-2C Hawkeye optical corner calibration frame & APS-138 readout stamp
  const pad = 22;
  const arm = 26;
  ctx.strokeStyle = `rgba(110, 231, 183, ${(0.55 * a).toFixed(3)})`;
  ctx.lineWidth = 1.8;
  const corners = [
    [pad, pad, 1, 1],
    [W - pad, pad, -1, 1],
    [W - pad, H - pad, -1, -1],
    [pad, H - pad, 1, -1]
  ];
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * arm, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + sy * arm);
    ctx.stroke();
  }

  const pulse = 0.72 + 0.28 * Math.sin(time * 10);
  ctx.fillStyle = `rgba(110, 231, 183, ${(0.82 * a * pulse).toFixed(3)})`;
  ctx.font = '800 10px Orbitron, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText('APS-138 AWACS // P39 PHOSPHOR PAINT ACTIVE', pad + 10, H - pad - 8);
  ctx.restore();
}

/**
 * Main render pass for the full-screen Level 1 Indian Ocean Visual Theater
 * sitting right underneath the 1986 CIC Plotting Table.
 */
export function renderPitBossOceanStage(ctx, W, H, state, ui, fx, dt = 0.016, time = 0) {
  if (!ctx || !state || !state.map) return null;
  const metrics = computeTheaterWorldMetrics(state.map.cols, state.map.rows);

  // Build current unit world poses in full arcade-scale Indian Ocean space
  const poseByUnit = new Map();
  if (ui.mode === 'replay' && ui.replayPoseNormByUnit) {
    for (const [id, np] of ui.replayPoseNormByUnit.entries()) {
      const pw = theaterUnitToWorld(np.ux, np.uy, metrics);
      poseByUnit.set(id, {
        x: pw.x,
        y: pw.y,
        facingRad: np.facingRad,
        altitude: np.altitude,
        hull: np.hull,
        alive: np.alive
      });
    }
  } else {
    for (const u of state.units) {
      const pw = theaterHexToWorld(u.col, u.row, metrics);
      poseByUnit.set(u.id, {
        x: pw.x,
        y: pw.y,
        facingRad: facingToRad(u.facing),
        altitude: u.altitude,
        hull: u.hull,
        alive: u.alive
      });
    }
  }

  if (fx) {
    stepOceanTheaterFx(fx, dt, W, H, metrics, state, { ...ui, time }, poseByUnit);
  }

  // 1. Enter world-space cinema camera parameters!
  const camX = fx ? fx.camX : metrics.worldW * 0.5;
  const camY = fx ? fx.camY : metrics.worldH * 0.5;
  const camZoom = fx ? fx.camZoom : 0.55;
  const shX = (fx && fx.shakeTime > 0) ? (Math.random() - 0.5) * 2 * fx.shakeMag : 0;
  const shY = (fx && fx.shakeTime > 0) ? (Math.random() - 0.5) * 2 * fx.shakeMag : 0;
  const safeZoom = Math.max(0.25, camZoom);
  const viewWorldW = W / safeZoom;
  const viewWorldH = H / safeZoom;
  const isHormuz = state.map.theme === 'hormuz';

  // WebGL2 Procedural Sea-Scape Engine (locked 1:1 to theater pan, zoom, and shake; auto Canvas 2D fallback)
  const pitSeaScape = getSharedSeaScapeEngine('pitboss', {
    renderScale: 0.72,
    maxWidth: 1152,
    maxHeight: 648,
    worldToSea: 0.020
  });
  const altBlend = Math.max(0, Math.min(1, (0.95 - camZoom) / 0.48));
  const usedWebGLSea = pitSeaScape.renderToCanvas2D(ctx, W, H, {
    pixelW: W,
    pixelH: H,
    camX: camX - shX / safeZoom,
    camY: camY - shY / safeZoom,
    viewWorldH,
    time,
    dt,
    theme: isHormuz ? 'hormuz' : 'ocean',
    isNight: Boolean(state.map.isNight || state.isNightOps),
    usesRingZones: false,
    altBlend,
    windKnots: 18
  });

  if (!usedWebGLSea) {
    drawIndianOceanSkyAndSea(ctx, W, H, state.map, time);
  }

  // 2. Enter world-space cinema camera transform!
  ctx.save();
  ctx.translate(W * 0.5 + shX, H * 0.5 + shY);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-camX, -camY);

  // 3. Fallback Canvas 2D swells & cloud shadows only when WebGL2 is unavailable
  if (!usedWebGLSea) {
    const pal = isHormuz ? THEATER_PALETTES.hormuz : THEATER_PALETTES.ocean;
    drawOceanSwellsAndCaustics(ctx, {
      startX: camX - viewWorldW * 0.65,
      endX: camX + viewWorldW * 0.65,
      startY: camY - viewWorldH * 0.65,
      endY: camY + viewWorldH * 0.65,
      tile: 136,
      time,
      isNight: false,
      theme: isHormuz ? 'hormuz' : 'ocean',
      glintColor: pal.glint
    });
    drawPacificCloudShadows(ctx, {
      camX,
      camY,
      viewW: viewWorldW,
      viewH: viewWorldH,
      time,
      isNight: false,
      playerPlane: 1,
      theme: 'ocean'
    });
  }

  // 4. Organic Coral Atolls & Sea Platforms
  for (const isl of (state.map.islands || [])) {
    const p = theaterHexToWorld(isl.col, isl.row, metrics);
    drawCoralAtollOrRig(ctx, p, metrics.hexSize * 0.92, isl, isHormuz, time);
  }

  // 5. Full-Scale USS Enterprise CVN-65, Aegis Cruisers, Radar Picket Frigates & Red Task Group!
  const oceanShips = Array.isArray(state.map.ships) ? state.map.ships : (state.map.carriers || []);
  for (const ship of oceanShips) {
    const p = theaterHexToWorld(ship.col, ship.row, metrics);
    if ((ship.shipClass || 'carrier') === 'carrier') {
      drawCarrierStrikeGroup(ctx, p, ship, time);
    } else {
      drawSurfaceEscortShip(ctx, p, ship, time);
    }
  }

  // 6. Burning Napalm Sea Slicks
  for (const nap of (state.napalmHexes || [])) {
    const p = theaterHexToWorld(nap.col, nap.row, metrics);
    drawNapalmSeaSlick(ctx, p, metrics.hexSize * 0.90, nap, time);
  }

  // 7. Active Battle Chess Free-Ruler Weapon/Radar Beams during Replay!
  if (ui.mode === 'replay' && ui.activeReplayEvent) {
    drawActiveReplayRulerEffect(ctx, metrics, ui.activeReplayEvent, time);
  }

  // Partition alive units by altitude (Hard Deck flies UNDER clouds, Angels 20 ABOVE!)
  const activeMoveEv = (ui.mode === 'replay' && ui.activeReplayEvent && ui.activeReplayEvent.type === 'move')
    ? ui.activeReplayEvent
    : null;
  const deckUnits = [];
  const highUnits = [];
  for (const unit of state.units) {
    const pose = poseByUnit.get(unit.id);
    if (!pose || !pose.alive) continue;
    if (pose.altitude === 0) deckUnits.push({ unit, pose });
    else highUnits.push({ unit, pose });
  }

  const resolveUnitMoveEv = (uid) => {
    if (!activeMoveEv) return null;
    if (Array.isArray(activeMoveEv.flightMoves)) {
      return activeMoveEv.flightMoves.find((m) => m.unitId === uid) || null;
    }
    return activeMoveEv.unitId === uid ? activeMoveEv : null;
  };

  // 8. Hard Deck Aircraft (skimming low beneath storm clouds!)
  for (const { unit, pose } of deckUnits) {
    const kin = fx ? getUnitKin(fx, unit.id, pose.altitude) : null;
    const unitMoveEv = resolveUnitMoveEv(unit.id);
    const isMoving = Boolean(unitMoveEv);
    drawTheaterAircraft(ctx, fx, unit, pose, kin, {
      isMoving,
      isBurning: Boolean(isMoving && unitMoveEv.useAfterburner),
      dt,
      time
    });
  }

  // 9. Painterly Volumetric Cumulus Storm Clouds (between Hard Deck & Angels 20!)
  for (const cld of (state.map.clouds || [])) {
    const p = theaterHexToWorld(cld.col, cld.row, metrics);
    drawVolumetricStormCloud(ctx, p, metrics.hexSize * 1.12, cld, time);
  }

  // 10. Angels 20 Aircraft (soaring high above the clouds!)
  for (const { unit, pose } of highUnits) {
    const kin = fx ? getUnitKin(fx, unit.id, pose.altitude) : null;
    const unitMoveEv = resolveUnitMoveEv(unit.id);
    const isMoving = Boolean(unitMoveEv);
    drawTheaterAircraft(ctx, fx, unit, pose, kin, {
      isMoving,
      isBurning: Boolean(isMoving && unitMoveEv.useAfterburner),
      dt,
      time
    });
  }

  // 11. All Battle Chess FX: missiles, tracers, brass shells, flares, P39 pings, anamorphic streaks & 2D6 callouts!
  if (fx) {
    drawTheaterFxLayer(ctx, fx, dt, time);
  }

  ctx.restore();

  // 12. E-2C Hawkeye Beat 0 P39 CRT Phosphor Visor screen-space glaze
  if (fx && fx.phosphorVisorAlpha > 0.01) {
    drawPhosphorVisorOverlay(ctx, W, H, fx.phosphorVisorAlpha, time);
  }

  // Warm 1986 Panavision cinema vignette frame around viewport edges
  ctx.save();
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.36, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
  vig.addColorStop(0, 'rgba(2, 6, 23, 0)');
  vig.addColorStop(1, 'rgba(2, 6, 23, 0.44)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  return metrics;
}
