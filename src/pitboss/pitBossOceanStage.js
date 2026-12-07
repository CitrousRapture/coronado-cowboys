// ============================================================
// PIT BOSS: INDIAN OCEAN LIVE "BATTLE CHESS" GAMEBOARD STAGE
// ============================================================
// Renders the lush Level 1 Indian Ocean tactical theater mapped 1:1 to the
// 15 x 11 Pit Boss hex grid. Aircraft hold station over their hexes with
// living idle flight motion, exact altitude-offset silhouette shadows,
// Hard Deck ocean downwash, volumetric storm clouds, carrier strike groups,
// and full Battle Chess animated turn choreography (2.5D banking flights,
// afterburner/contrail ribbons, Mach cones, corkscrew missiles, decoy flare
// fans, tracer volleys, ocean splashdown geysers, and floating 2D6 callouts).

import {
  PIT_BOSS_GRID,
  SQRT3,
  facingToRad,
  hexKey,
  hexToUnitPos,
  hexToPixel,
  intersectRulerLineHexes,
  intersectRulerConeHexes,
  intersectRulerCircleHexes,
  resolveRulerBlinkHex
} from './pitBossHex.js';
import { computeBoardLayout } from './pitBossRenderer.js';
import {
  drawOceanSwellsAndCaustics,
  drawPacificCloudShadows,
  drawHardDeckDownwash
} from '../vfx/oceanAtmosphereVfx.js';
import {
  computeAltitudeShadowStyle,
  drawSpriteSilhouetteShadow,
  drawBankedAircraftSprite
} from '../vfx/spriteBankShadow.js';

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

function lerpAngle(a, b, t) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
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

function traceHexPath(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i - 30);
    const vx = cx + Math.cos(a) * r;
    const vy = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
}

/**
 * Creates persistent 60 FPS particle, projectile, flare, smoke, splashdown,
 * and dynamic camera state for the Indian Ocean Battle Chess stage.
 */
export function createOceanStageFx() {
  return {
    particles: [],       // smoke, fire, sparks, contrails, water spray, flares
    rings: [],           // shockwaves, water ripples, blink portals
    tracers: [],         // cannon streaks
    missiles: [],        // animated corkscrew missiles
    popups: [],          // floating 2D6 dice & status banners
    ghosts: [],          // chrono-phase / mach-3 afterimages
    wrecks: [],          // persistent splashdown oil/foam rings for downed jets
    unitKinematics: new Map(), // unitId -> { bank, jinkTimer, jinkDir, flashTimer, smokeAcc, altBlend }
    triggeredEventKey: null,
    camX: 0,
    camY: 0,
    camZoom: 1.0,
    camInit: false,
    shakeTime: 0,
    shakeMag: 0
  };
}

export function resetOceanStageFx(fx) {
  if (!fx) return;
  fx.particles.length = 0;
  fx.rings.length = 0;
  fx.tracers.length = 0;
  fx.missiles.length = 0;
  fx.popups.length = 0;
  fx.ghosts.length = 0;
  fx.wrecks.length = 0;
  fx.unitKinematics.clear();
  fx.triggeredEventKey = null;
  fx.camZoom = 1.0;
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
      jinkTimer: 0,
      jinkDir: 1,
      flashTimer: 0,
      smokeAcc: 0,
      trailAcc: 0,
      altBlend: defaultAlt
    };
    fx.unitKinematics.set(unitId, k);
  }
  return k;
}

function spawnExplosion(fx, x, y, { scale = 1.0, isSplashKill = false } = {}) {
  fx.shakeTime = Math.max(fx.shakeTime, isSplashKill ? 0.42 : 0.22);
  fx.shakeMag = Math.max(fx.shakeMag, isSplashKill ? 7.5 : 3.8);

  // Expanding shockwave ring
  fx.rings.push({
    x,
    y,
    r: 4 * scale,
    maxR: (isSplashKill ? 58 : 34) * scale,
    life: 0,
    maxLife: isSplashKill ? 0.65 : 0.42,
    color: isSplashKill ? '#fde047' : '#fb923c',
    lineWidth: isSplashKill ? 3.5 : 2.4
  });

  // Core fireballs
  const fireCount = isSplashKill ? 18 : 10;
  for (let i = 0; i < fireCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (14 + Math.random() * (isSplashKill ? 75 : 44)) * scale;
    fx.particles.push({
      kind: 'fire',
      x: x + (Math.random() - 0.5) * 8 * scale,
      y: y + (Math.random() - 0.5) * 8 * scale,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: (5 + Math.random() * (isSplashKill ? 11 : 7)) * scale,
      life: 0,
      maxLife: 0.28 + Math.random() * 0.34,
      drag: 0.91
    });
  }

  // Dark billowing smoke puffs
  const smokeCount = isSplashKill ? 14 : 7;
  for (let i = 0; i < smokeCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (8 + Math.random() * 28) * scale;
    fx.particles.push({
      kind: 'smoke',
      x: x + (Math.random() - 0.5) * 10 * scale,
      y: y + (Math.random() - 0.5) * 10 * scale,
      vx: Math.cos(ang) * spd + 6,
      vy: Math.sin(ang) * spd - 5,
      size: (6 + Math.random() * 10) * scale,
      life: 0,
      maxLife: 0.85 + Math.random() * 0.75,
      drag: 0.96,
      alpha: 0.62
    });
  }

  // Hot glowing shrapnel sparks
  const sparkCount = isSplashKill ? 22 : 12;
  for (let i = 0; i < sparkCount; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (55 + Math.random() * 145) * scale;
    fx.particles.push({
      kind: 'spark',
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: 1.6 + Math.random() * 1.8,
      life: 0,
      maxLife: 0.24 + Math.random() * 0.35,
      drag: 0.93,
      color: Math.random() < 0.45 ? '#fef08a' : '#fb923c'
    });
  }

  // Ocean water-geyser splashdown for kills
  if (isSplashKill) {
    fx.rings.push({
      x: x + 6,
      y: y + 8,
      r: 6,
      maxR: 68,
      life: -0.18,
      maxLife: 1.25,
      color: 'rgba(224, 242, 254, 0.88)',
      lineWidth: 2.8,
      isWater: true
    });
    for (let i = 0; i < 16; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 20 + Math.random() * 58;
      fx.particles.push({
        kind: 'spray',
        x: x + 6,
        y: y + 8,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3.5 + Math.random() * 6.5,
        life: -0.14,
        maxLife: 0.65 + Math.random() * 0.4,
        drag: 0.92
      });
    }
    fx.wrecks.push({ x: x + 5, y: y + 7, bornAt: performance.now() * 0.001 });
    if (fx.wrecks.length > 10) fx.wrecks.shift();
  }
}

function spawnWaterSplash(fx, x, y, scale = 1.0) {
  fx.rings.push({
    x,
    y,
    r: 3 * scale,
    maxR: 22 * scale,
    life: 0,
    maxLife: 0.55,
    color: 'rgba(224, 242, 254, 0.82)',
    lineWidth: 1.8,
    isWater: true
  });
  for (let i = 0; i < 7; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (12 + Math.random() * 34) * scale;
    fx.particles.push({
      kind: 'spray',
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: (2.2 + Math.random() * 3.5) * scale,
      life: 0,
      maxLife: 0.35 + Math.random() * 0.25,
      drag: 0.91
    });
  }
}

function spawnDecoyFlares(fx, x, y, headingRad) {
  const aft = headingRad + Math.PI;
  for (let i = 0; i < 8; i++) {
    const spread = (i - 3.5) * 0.24 + (Math.random() - 0.5) * 0.14;
    const spd = 42 + Math.random() * 44;
    fx.particles.push({
      kind: 'flare',
      x: x + Math.cos(aft) * 8,
      y: y + Math.sin(aft) * 8,
      vx: Math.cos(aft + spread) * spd,
      vy: Math.sin(aft + spread) * spd,
      size: 3.2 + Math.random() * 1.4,
      life: 0,
      maxLife: 0.72 + Math.random() * 0.35,
      drag: 0.94
    });
  }
}

/**
 * Triggers one-shot Battle Chess visual choreography whenever a new Replay
 * event begins (missiles, cannon volleys, flares, ruler barrages, warps).
 */
function triggerReplayEventChoreography(fx, ev, eventKey, layout, state, poseByUnit) {
  if (!ev || fx.triggeredEventKey === eventKey) return;
  fx.triggeredEventKey = eventKey;

  if (ev.type === 'attack' && ev.from && ev.to) {
    const pA = poseByUnit.get(ev.attackerId) || hexToPixel(ev.from.col, ev.from.row, layout.hexSize, layout.originX, layout.originY);
    const pB = poseByUnit.get(ev.targetId) || hexToPixel(ev.to.col, ev.to.row, layout.hexSize, layout.originX, layout.originY);
    const aimAng = Math.atan2(pB.y - pA.y, pB.x - pA.x);
    const tgtKin = getUnitKin(fx, ev.targetId, ev.to.altitude);
    const atkKin = getUnitKin(fx, ev.attackerId, ev.from.altitude);
    atkKin.flashTimer = 0.22;

    if (ev.weaponKind === 'gun') {
      // Staggered burst of glowing golden-white tracers!
      const count = 7;
      for (let i = 0; i < count; i++) {
        const missOff = ev.hit ? (Math.random() - 0.5) * 9 : ((i % 2 === 0 ? 1 : -1) * (20 + Math.random() * 16));
        const perpX = -Math.sin(aimAng) * missOff;
        const perpY = Math.cos(aimAng) * missOff;
        fx.tracers.push({
          x0: pA.x + Math.cos(aimAng) * 14 + (Math.random() - 0.5) * 4,
          y0: pA.y + Math.sin(aimAng) * 14 + (Math.random() - 0.5) * 4,
          x1: pB.x + perpX,
          y1: pB.y + perpY,
          delay: i * 0.048,
          life: 0,
          dur: 0.22,
          hit: ev.hit,
          isLast: i === count - 1,
          splashed: Boolean(ev.splashed),
          targetId: ev.targetId,
          color: ev.weaponId === 'gau8' || ev.weaponId === 'howitzer105' ? '#fb923c' : '#fef08a'
        });
      }
      if (!ev.hit) {
        tgtKin.jinkTimer = 0.52;
        tgtKin.jinkDir = Math.random() < 0.5 ? -1 : 1;
      }
    } else {
      // Curved corkscrewing missile launch (1 or 2 missiles)
      const count = ev.weaponKind === 'radar_missile' ? 2 : 1;
      const decoyAng = (pB.facingRad || aimAng) + Math.PI + (Math.random() < 0.5 ? 0.65 : -0.65);
      const flareTargetX = pB.x + Math.cos(decoyAng) * 34;
      const flareTargetY = pB.y + Math.sin(decoyAng) * 34;

      if (ev.flareSaved) {
        spawnDecoyFlares(fx, pB.x, pB.y, pB.facingRad || aimAng);
        tgtKin.jinkTimer = 0.64;
        tgtKin.jinkDir = 1;
      } else if (!ev.hit) {
        tgtKin.jinkTimer = 0.58;
        tgtKin.jinkDir = -1;
      }

      for (let i = 0; i < count; i++) {
        const wingSide = i === 0 ? 1 : -1;
        const perpX = -Math.sin(aimAng) * 10 * wingSide;
        const perpY = Math.cos(aimAng) * 10 * wingSide;
        const destX = ev.flareSaved
          ? flareTargetX + (i * 8 - 4)
          : (ev.hit ? pB.x : pB.x + perpX * 3.4);
        const destY = ev.flareSaved
          ? flareTargetY + (i * 6 - 3)
          : (ev.hit ? pB.y : pB.y + perpY * 3.4);

        fx.missiles.push({
          x0: pA.x + perpX,
          y0: pA.y + perpY,
          x1: destX,
          y1: destY,
          curveSign: wingSide,
          curveAmp: 16 + i * 8,
          delay: i * 0.08,
          life: 0,
          dur: 0.52,
          hit: ev.hit && !ev.flareSaved,
          flareSaved: Boolean(ev.flareSaved),
          splashed: Boolean(ev.splashed) && i === count - 1,
          targetId: ev.targetId,
          smokeAcc: 0
        });
      }
    }

    // Floating brass 2D6 dice popup right over target!
    const badge = ev.flareSaved
      ? `FLARED! [${ev.flareRoll.d1}+${ev.flareRoll.d2}]`
      : (ev.hit
        ? `${ev.splashed ? 'SPLASHED! ' : ''}2D6 [${ev.roll.d1}+${ev.roll.d2}=${ev.roll.total}] vs ${ev.targetTN} • -${ev.damage} HP${ev.crit ? ' ★CRIT' : ''}`
        : `MISS • 2D6 [${ev.roll.d1}+${ev.roll.d2}=${ev.roll.total}] vs ${ev.targetTN}`);
    fx.popups.push({
      x: pB.x,
      y: pB.y - 34,
      text: badge,
      subText: ev.crit ? ev.crit.label : null,
      accent: ev.flareSaved ? '#fde047' : (ev.splashed ? '#f43f5e' : (ev.hit ? '#fb923c' : '#94a3b8')),
      delay: ev.weaponKind === 'gun' ? 0.24 : 0.44,
      life: 0,
      maxLife: 1.55
    });
  } else if (ev.type === 'ruler_line' && ev.origin) {
    const pO = hexToPixel(ev.origin.col, ev.origin.row, layout.hexSize, layout.originX, layout.originY);
    const lenPx = (ev.rangeUnits || 4.8) * layout.spacing;
    const ex = pO.x + Math.cos(ev.angleRad) * lenPx;
    const ey = pO.y + Math.sin(ev.angleRad) * lenPx;
    const isSonic = ev.specialId === 'sonic_corridor';
    const isHarpoon = ev.specialId === 'harpoon_salvo';

    if (isHarpoon) {
      for (let i = 0; i < 2; i++) {
        fx.missiles.push({
          x0: pO.x + (i === 0 ? -7 : 7),
          y0: pO.y + (i === 0 ? -7 : 7),
          x1: ex,
          y1: ey,
          curveSign: i === 0 ? 1 : -1,
          curveAmp: 12,
          delay: i * 0.1,
          life: 0,
          dur: 0.56,
          hit: true,
          flareSaved: false,
          splashed: false,
          smokeAcc: 0
        });
      }
    } else {
      for (let i = 0; i < 10; i++) {
        const frac = (i + 1) / 10;
        const tx = lerp(pO.x, ex, frac);
        const ty = lerp(pO.y, ey, frac);
        fx.tracers.push({
          x0: pO.x,
          y0: pO.y,
          x1: tx + (Math.random() - 0.5) * 10,
          y1: ty + (Math.random() - 0.5) * 10,
          delay: i * 0.04,
          life: 0,
          dur: 0.24,
          hit: false,
          isLast: false,
          waterSplash: true,
          color: isSonic ? '#67e8f9' : '#fde047'
        });
      }
    }
    fx.popups.push({
      x: lerp(pO.x, ex, 0.55),
      y: lerp(pO.y, ey, 0.55) - 24,
      text: `⚡ ${ev.label || 'FREE RULER STRIKE'}`,
      accent: isSonic ? '#38bdf8' : '#fbbf24',
      delay: 0.05,
      life: 0,
      maxLife: 1.25
    });
  } else if (ev.type === 'ruler_circle' && ev.origin) {
    const origU = hexToUnitPos(ev.origin.col, ev.origin.row);
    const cxU = Number.isFinite(ev.centerX) ? ev.centerX : (origU.x + Math.cos(ev.angleRad) * (ev.distUnits || 3.0));
    const cyU = Number.isFinite(ev.centerY) ? ev.centerY : (origU.y + Math.sin(ev.angleRad) * (ev.distUnits || 3.0));
    const cxPx = layout.originX + cxU * layout.spacing;
    const cyPx = layout.originY + cyU * layout.spacing;
    const radPx = (ev.radiusUnits || 1.35) * layout.spacing;

    // Multi-point ordnance barrage inside the blast circle!
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.4;
      const d = i === 0 ? 0 : radPx * 0.46;
      const bx = cxPx + Math.cos(a) * d;
      const by = cyPx + Math.sin(a) * d;
      spawnExplosion(fx, bx, by, { scale: i === 0 ? 1.15 : 0.78 });
    }
    fx.popups.push({
      x: cxPx,
      y: cyPx - radPx * 0.6 - 16,
      text: `🔥 ${ev.label || 'ORDNANCE BARRAGE'}`,
      accent: '#fb923c',
      delay: 0.04,
      life: 0,
      maxLife: 1.3
    });
  } else if (ev.type === 'ruler_cone' && ev.origin) {
    const pO = hexToPixel(ev.origin.col, ev.origin.row, layout.hexSize, layout.originX, layout.originY);
    const isEcm = ev.specialId === 'alq99_jam_cone';
    fx.rings.push({
      x: pO.x,
      y: pO.y,
      r: 8,
      maxR: (ev.rangeUnits || 6.0) * layout.spacing * 0.82,
      life: 0,
      maxLife: 0.72,
      color: isEcm ? '#c084fc' : '#34d399',
      lineWidth: 2.2
    });
    fx.popups.push({
      x: pO.x,
      y: pO.y - 30,
      text: `${isEcm ? '⚡ ECM JAM' : '◈ RADAR PAINT'}${ev.affected && ev.affected.length ? ` • ${ev.affected.length} LOCK` : ''}`,
      accent: isEcm ? '#c084fc' : '#34d399',
      delay: 0.05,
      life: 0,
      maxLife: 1.25
    });
  } else if (ev.type === 'ruler_blink' && ev.from && ev.to) {
    const pA = hexToPixel(ev.from.col, ev.from.row, layout.hexSize, layout.originX, layout.originY);
    const pB = hexToPixel(ev.to.col, ev.to.row, layout.hexSize, layout.originX, layout.originY);
    fx.rings.push({ x: pA.x, y: pA.y, r: 4, maxR: 36, life: 0, maxLife: 0.55, color: '#6ee7b7', lineWidth: 2.8 });
    fx.rings.push({ x: pB.x, y: pB.y, r: 4, maxR: 42, life: 0.08, maxLife: 0.62, color: '#38bdf8', lineWidth: 2.8 });
    const unit = state.units.find((u) => u.id === ev.unitId);
    for (let i = 1; i <= 4; i++) {
      const f = i / 5;
      fx.ghosts.push({
        x: lerp(pA.x, pB.x, f),
        y: lerp(pA.y, pB.y, f),
        facingRad: facingToRad(ev.to.facing),
        spriteAsset: unit ? unit.sheet.spriteAsset : null,
        life: 0,
        maxLife: 0.52,
        color: '#6ee7b7'
      });
    }
    fx.popups.push({
      x: pB.x,
      y: pB.y - 30,
      text: '✦ CHRONO PHASE WARP',
      accent: '#6ee7b7',
      delay: 0.04,
      life: 0,
      maxLife: 1.25
    });
  } else if (ev.type === 'burn' && ev.unitId) {
    const p = poseByUnit.get(ev.unitId);
    if (p) {
      spawnExplosion(fx, p.x, p.y, { scale: 0.85, isSplashKill: Boolean(ev.splashed) });
      fx.popups.push({
        x: p.x,
        y: p.y - 32,
        text: `🔥 NAPALM BURN -${ev.damage || 14} HP`,
        accent: '#fb923c',
        delay: 0.05,
        life: 0,
        maxLife: 1.25
      });
    }
  } else if (ev.type === 'time_trait' && ev.unitId && ev.to) {
    const p = hexToPixel(ev.to.col, ev.to.row, layout.hexSize, layout.originX, layout.originY);
    fx.rings.push({ x: p.x, y: p.y, r: 6, maxR: 32, life: 0, maxLife: 0.48, color: '#38bdf8', lineWidth: 2.2 });
    fx.popups.push({
      x: p.x,
      y: p.y - 28,
      text: `✦ ${(ev.traitId || 'ACE TRAIT').replace(/_/g, ' ').toUpperCase()}`,
      accent: '#7dd3fc',
      delay: 0.04,
      life: 0,
      maxLife: 1.15
    });
  }
}

/**
 * Advances all Battle Chess FX particles, missiles, tracers, rings, and
 * smooth dynamic camera framing by `dt` seconds.
 */
function stepOceanStageFx(fx, dt, W, H, layout, state, ui, poseByUnit) {
  if (fx.shakeTime > 0) fx.shakeTime = Math.max(0, fx.shakeTime - dt);

  // 1. Trigger active replay choreography once per event
  if (ui.mode === 'replay' && ui.activeReplayEvent) {
    const key = `${ui.replayTurn || 0}:${ui.replayEventIdx}:${ui.activeReplayEvent.type}`;
    triggerReplayEventChoreography(fx, ui.activeReplayEvent, key, layout, state, poseByUnit);

    // Emit continuous afterburner & contrail plumes for actively moving aircraft!
    const ev = ui.activeReplayEvent;
    if (ev.type === 'move' && ev.unitId) {
      const p = poseByUnit.get(ev.unitId);
      if (p && p.alive) {
        const kin = getUnitKin(fx, ev.unitId, p.altitude);
        kin.trailAcc += dt;
        const rate = ev.useAfterburner ? 0.016 : 0.032;
        while (kin.trailAcc >= rate) {
          kin.trailAcc -= rate;
          const aftX = p.x - Math.cos(p.facingRad) * (layout.hexSize * 0.42);
          const aftY = p.y - Math.sin(p.facingRad) * (layout.hexSize * 0.42);
          if (ev.useAfterburner) {
            fx.particles.push({
              kind: 'burner',
              x: aftX + (Math.random() - 0.5) * 3,
              y: aftY + (Math.random() - 0.5) * 3,
              vx: -Math.cos(p.facingRad) * 28 + (Math.random() - 0.5) * 10,
              vy: -Math.sin(p.facingRad) * 28 + (Math.random() - 0.5) * 10,
              size: 4.5 + Math.random() * 3.5,
              life: 0,
              maxLife: 0.38 + Math.random() * 0.24,
              drag: 0.92
            });
          }
          // Wingtip contrail wisps
          const nx = -Math.sin(p.facingRad) * (layout.hexSize * 0.34);
          const ny = Math.cos(p.facingRad) * (layout.hexSize * 0.34);
          for (const side of [-1, 1]) {
            fx.particles.push({
              kind: 'contrail',
              x: p.x - Math.cos(p.facingRad) * 6 + nx * side,
              y: p.y - Math.sin(p.facingRad) * 6 + ny * side,
              vx: 4,
              vy: 2,
              size: ev.useAfterburner ? 2.6 : 1.9,
              life: 0,
              maxLife: 0.72,
              drag: 0.98
            });
          }
        }
      }
    }
  } else {
    fx.triggeredEventKey = null;
  }

  // 2. Ambient damage smoke & smooth banking kinematics for every alive unit
  for (const u of state.units) {
    const pose = poseByUnit.get(u.id);
    if (!pose || !pose.alive) continue;
    const kin = getUnitKin(fx, u.id, pose.altitude);

    // Smooth altitude transition blend
    kin.altBlend = lerp(kin.altBlend, pose.altitude, Math.min(1, dt * 6.5));

    // Estimate turn-rate bank during motion, or gentle idle loiter bank
    let targetBank = 0;
    if (kin.jinkTimer > 0) {
      kin.jinkTimer = Math.max(0, kin.jinkTimer - dt);
      targetBank = Math.sin(kin.jinkTimer * 18) * 0.92 * kin.jinkDir;
    } else if (ui.mode === 'replay' && ui.activeReplayEvent && ui.activeReplayEvent.unitId === u.id && ui.activeReplayEvent.type === 'move') {
      if (kin.prevHeading !== null) {
        const dH = angleDelta(kin.prevHeading, pose.facingRad);
        targetBank = clamp(dH * 9.5, -0.95, 0.95);
      }
    } else {
      // Subtle living patrol bank while holding station on the Indian Ocean!
      const seed = (u.col * 7 + u.row * 13 + (u.side === 'p1' ? 1 : 5));
      targetBank = Math.sin((ui.time || 0) * 1.45 + seed) * 0.16;
    }
    kin.bank = lerp(kin.bank, targetBank, Math.min(1, dt * 7.5));
    kin.prevHeading = pose.facingRad;
    if (kin.flashTimer > 0) kin.flashTimer = Math.max(0, kin.flashTimer - dt);

    // Emit drifting damage smoke if hurt or flameout crit!
    const hurtRatio = pose.hull / Math.max(1, u.maxHull);
    if (hurtRatio < 0.58 || (u.crits && u.crits.starboardFlameout)) {
      kin.smokeAcc += dt;
      const interval = hurtRatio < 0.30 ? 0.08 : 0.16;
      if (kin.smokeAcc >= interval) {
        kin.smokeAcc = 0;
        const aftX = pose.x - Math.cos(pose.facingRad) * 8;
        const aftY = pose.y - Math.sin(pose.facingRad) * 8;
        fx.particles.push({
          kind: 'smoke',
          x: aftX + (Math.random() - 0.5) * 4,
          y: aftY + (Math.random() - 0.5) * 4,
          vx: -Math.cos(pose.facingRad) * 14 + 6,
          vy: -Math.sin(pose.facingRad) * 14 - 4,
          size: 3.4 + (1 - hurtRatio) * 4.5,
          life: 0,
          maxLife: 0.78 + Math.random() * 0.4,
          drag: 0.97,
          alpha: 0.45
        });
      }
    }
  }

  // 3. Advance cannon tracers
  for (let i = fx.tracers.length - 1; i >= 0; i--) {
    const tr = fx.tracers[i];
    if (tr.delay > 0) {
      tr.delay -= dt;
      continue;
    }
    tr.life += dt;
    if (tr.life >= tr.dur) {
      if (tr.hit) {
        if (tr.isLast) {
          spawnExplosion(fx, tr.x1, tr.y1, { scale: tr.splashed ? 1.25 : 0.78, isSplashKill: tr.splashed });
        } else {
          // Small impact sparks per bullet hit
          for (let s = 0; s < 3; s++) {
            const a = Math.random() * Math.PI * 2;
            fx.particles.push({
              kind: 'spark',
              x: tr.x1,
              y: tr.y1,
              vx: Math.cos(a) * (40 + Math.random() * 65),
              vy: Math.sin(a) * (40 + Math.random() * 65),
              size: 1.8,
              life: 0,
              maxLife: 0.22,
              drag: 0.92,
              color: '#fef08a'
            });
          }
        }
      } else if (tr.waterSplash || Math.random() < 0.45) {
        spawnWaterSplash(fx, tr.x1, tr.y1, 0.75);
      }
      fx.tracers.splice(i, 1);
    }
  }

  // 4. Advance corkscrew missiles
  for (let i = fx.missiles.length - 1; i >= 0; i--) {
    const m = fx.missiles[i];
    if (m.delay > 0) {
      m.delay -= dt;
      continue;
    }
    m.life += dt;
    const t = clamp(m.life / m.dur, 0, 1);
    const dx = m.x1 - m.x0;
    const dy = m.y1 - m.y0;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / dist;
    const ny = dx / dist;
    const arcOff = Math.sin(t * Math.PI) * m.curveAmp * m.curveSign + Math.sin(t * Math.PI * 4) * 2.5;
    m.cx = lerp(m.x0, m.x1, t) + nx * arcOff;
    m.cy = lerp(m.y0, m.y1, t) + ny * arcOff;

    m.smokeAcc += dt;
    if (m.smokeAcc >= 0.015) {
      m.smokeAcc = 0;
      fx.particles.push({
        kind: 'contrail',
        x: m.cx,
        y: m.cy,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        size: 3.1,
        life: 0,
        maxLife: 0.55,
        drag: 0.96
      });
    }

    if (m.life >= m.dur) {
      if (m.hit) {
        spawnExplosion(fx, m.x1, m.y1, { scale: m.splashed ? 1.35 : 0.98, isSplashKill: m.splashed });
      } else if (m.flareSaved) {
        spawnExplosion(fx, m.x1, m.y1, { scale: 0.62, isSplashKill: false });
      } else {
        spawnWaterSplash(fx, m.x1, m.y1, 1.05);
      }
      fx.missiles.splice(i, 1);
    }
  }

  // 5. Advance particles
  for (let i = fx.particles.length - 1; i >= 0; i--) {
    const pt = fx.particles[i];
    pt.life += dt;
    if (pt.life < 0) continue;
    if (pt.life >= pt.maxLife) {
      fx.particles.splice(i, 1);
      continue;
    }
    const drag = pt.drag || 0.96;
    const dragPow = Math.pow(drag, dt * 60);
    pt.vx *= dragPow;
    pt.vy *= dragPow;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;

    // Flares emit fine curling white smoke trails
    if (pt.kind === 'flare' && Math.random() < 0.45) {
      fx.particles.push({
        kind: 'contrail',
        x: pt.x,
        y: pt.y,
        vx: 4,
        vy: 2,
        size: 2.2,
        life: 0,
        maxLife: 0.42,
        drag: 0.97
      });
    }
  }
  if (fx.particles.length > 420) {
    fx.particles.splice(0, fx.particles.length - 420);
  }

  // 6. Advance shockwaves, ghosts, and floating 2D6 popups
  for (let i = fx.rings.length - 1; i >= 0; i--) {
    const rg = fx.rings[i];
    rg.life += dt;
    if (rg.life >= rg.maxLife) fx.rings.splice(i, 1);
  }
  for (let i = fx.ghosts.length - 1; i >= 0; i--) {
    fx.ghosts[i].life += dt;
    if (fx.ghosts[i].life >= fx.ghosts[i].maxLife) fx.ghosts.splice(i, 1);
  }
  for (let i = fx.popups.length - 1; i >= 0; i--) {
    const pop = fx.popups[i];
    if (pop.delay > 0) {
      pop.delay -= dt;
      continue;
    }
    pop.life += dt;
    pop.y -= dt * 13;
    if (pop.life >= pop.maxLife) fx.popups.splice(i, 1);
  }

  // 7. Smooth Cinematic Battle Chess Camera Framing
  let targetCamX = W * 0.5;
  let targetCamY = H * 0.5;
  let targetZoom = 1.0;

  if (ui.mode === 'replay' && ui.camAuto !== false && ui.activeReplayEvent) {
    const ev = ui.activeReplayEvent;
    if (ev.type === 'attack' && ev.from && ev.to) {
      const pA = poseByUnit.get(ev.attackerId) || hexToPixel(ev.from.col, ev.from.row, layout.hexSize, layout.originX, layout.originY);
      const pB = poseByUnit.get(ev.targetId) || hexToPixel(ev.to.col, ev.to.row, layout.hexSize, layout.originX, layout.originY);
      targetCamX = (pA.x + pB.x) * 0.5;
      targetCamY = (pA.y + pB.y) * 0.5;
      const span = Math.hypot(pB.x - pA.x, pB.y - pA.y);
      targetZoom = span < W * 0.35 ? 1.28 : 1.15;
    } else if (ev.type === 'move' && ev.unitId) {
      const p = poseByUnit.get(ev.unitId);
      if (p) {
        targetCamX = lerp(W * 0.5, p.x, 0.55);
        targetCamY = lerp(H * 0.5, p.y, 0.55);
        targetZoom = 1.14;
      }
    } else if ((ev.type === 'ruler_line' || ev.type === 'ruler_cone' || ev.type === 'ruler_circle') && ev.origin) {
      const pO = hexToPixel(ev.origin.col, ev.origin.row, layout.hexSize, layout.originX, layout.originY);
      targetCamX = lerp(W * 0.5, pO.x, 0.5);
      targetCamY = lerp(H * 0.5, pO.y, 0.5);
      targetZoom = 1.16;
    }
  }

  // Clamp camera pan cleanly inside viewport bounds at current zoom
  const maxPanX = Math.max(0, (W * (targetZoom - 1)) / (2 * targetZoom));
  const maxPanY = Math.max(0, (H * (targetZoom - 1)) / (2 * targetZoom));
  targetCamX = clamp(targetCamX, W * 0.5 - maxPanX, W * 0.5 + maxPanX);
  targetCamY = clamp(targetCamY, H * 0.5 - maxPanY, H * 0.5 + maxPanY);

  if (!fx.camInit || fx.camW !== W || fx.camH !== H) {
    fx.camX = W * 0.5;
    fx.camY = H * 0.5;
    fx.camZoom = 1.0;
    fx.camW = W;
    fx.camH = H;
    fx.camInit = true;
  } else {
    const k = Math.min(1, dt * 3.6);
    fx.camX = lerp(fx.camX, targetCamX, k);
    fx.camY = lerp(fx.camY, targetCamY, k);
    fx.camZoom = lerp(fx.camZoom, targetZoom, k);
  }
}

function drawIndianOceanBackdrop(ctx, W, H, map, time) {
  const isHormuz = map.theme === 'hormuz';
  const pad = 160;
  const grad = ctx.createLinearGradient(0, -pad, W * 0.35, H + pad);
  if (isHormuz) {
    grad.addColorStop(0, '#0d5469');
    grad.addColorStop(0.5, '#073549');
    grad.addColorStop(1, '#041d2c');
  } else {
    // Authentic Level 1: Indian Ocean sunlit deep cobalt sea
    grad.addColorStop(0, '#0b3c74');
    grad.addColorStop(0.52, '#072a54');
    grad.addColorStop(1, '#031733');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(-pad, -pad, W + pad * 2, H + pad * 2);

  // Warm 1986 Top Gun golden-hour sunset sheen across upper-right ocean horizon
  const sunG = ctx.createRadialGradient(W * 0.84, H * 0.14, 18, W * 0.84, H * 0.14, Math.max(W, H) * 0.68);
  sunG.addColorStop(0, isHormuz ? 'rgba(254, 243, 199, 0.24)' : 'rgba(253, 224, 71, 0.22)');
  sunG.addColorStop(0.35, 'rgba(249, 115, 22, 0.10)');
  sunG.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = sunG;
  ctx.fillRect(-pad, -pad, W + pad * 2, H + pad * 2);

  // Real Level 1 curved ocean swells & delicate sunlit diamond caustics
  drawOceanSwellsAndCaustics(ctx, {
    startX: -64,
    endX: W + 64,
    startY: -64,
    endY: H + 64,
    tile: 124,
    time,
    isNight: false,
    theme: isHormuz ? 'hormuz' : 'ocean',
    glintColor: isHormuz ? 'rgba(254, 240, 138, 0.18)' : 'rgba(255, 251, 235, 0.16)'
  });

  // Sweeping drifting Indian Ocean cumulus cloud shadow bands
  drawPacificCloudShadows(ctx, {
    camX: W * 0.5,
    camY: H * 0.5,
    viewW: W,
    viewH: H,
    time,
    isNight: false,
    playerPlane: 1,
    theme: 'ocean'
  });
}

function drawSubtleOceanHexOverlay(ctx, layout, state, ui, time) {
  const r = layout.hexSize;
  const showGrid = ui.showOceanGrid !== false;

  if (showGrid) {
    ctx.save();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.085)';
    ctx.lineWidth = 0.85;
    for (let row = 0; row < layout.rows; row++) {
      for (let col = 0; col < layout.cols; col++) {
        const p = hexToPixel(col, row, r, layout.originX, layout.originY);
        traceHexPath(ctx, p.x, p.y, r - 0.8);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Highlight reachable destinations & hover reticle during plotting
  if (ui.mode !== 'replay' && ui.selectedEnvelope) {
    const pulse = 0.72 + 0.28 * Math.sin(time * 4.5);
    ctx.save();
    for (const [, list] of ui.selectedEnvelope.byHex.entries()) {
      const dest = list[0];
      const p = hexToPixel(dest.col, dest.row, r, layout.originX, layout.originY);
      const isHover = ui.hoverHex && ui.hoverHex.col === dest.col && ui.hoverHex.row === dest.row;
      traceHexPath(ctx, p.x, p.y, r - 2.4);
      ctx.fillStyle = isHover
        ? 'rgba(52, 211, 153, 0.26)'
        : `rgba(56, 189, 248, ${(0.075 * pulse).toFixed(3)})`;
      ctx.fill();
      ctx.strokeStyle = isHover
        ? 'rgba(110, 231, 183, 0.88)'
        : 'rgba(125, 211, 252, 0.28)';
      ctx.lineWidth = isHover ? 2.0 : 1.0;
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawCoralAtollOrRig(ctx, p, r, island, isHormuz, time) {
  const seed = island.col * 37 + island.row * 17;
  const isBuoyOrRig = /RIG|BUOY/i.test(island.name || '');

  ctx.save();
  ctx.translate(p.x, p.y);

  if (isBuoyOrRig) {
    // Sea-foam pilings wake + steel sea platform / radar buoy
    const waveR = r * (0.62 + 0.08 * Math.sin(time * 2.6 + seed));
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.36)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, waveR, 0, Math.PI * 2);
    ctx.stroke();

    // Platform deck shadow & steel hull
    ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
    ctx.fillRect(-r * 0.30 + 4, -r * 0.28 + 5, r * 0.60, r * 0.56);
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-r * 0.30, -r * 0.28, r * 0.60, r * 0.56);
    ctx.strokeRect(-r * 0.30, -r * 0.28, r * 0.60, r * 0.56);

    // Helipad H + rotating radar emitter bar
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(time * 2.1 + seed);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-r * 0.22, 0);
    ctx.lineTo(r * 0.22, 0);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Organic multi-lobed coral atoll / reef island!
  const pts = 11;
  const buildBlob = (radScale) => {
    ctx.beginPath();
    for (let i = 0; i < pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const jitter = 0.78 + 0.34 * seededNoise(seed + i * 3.1);
      const rr = r * radScale * jitter;
      const vx = Math.cos(a) * rr;
      const vy = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
  };

  // 1. Turquoise shallow coral shelf
  buildBlob(0.96);
  ctx.fillStyle = isHormuz ? 'rgba(45, 212, 191, 0.24)' : 'rgba(34, 211, 238, 0.26)';
  ctx.fill();

  // 2. Pulsing whitewater surf breaker line
  const surf = 0.78 + 0.05 * Math.sin(time * 2.2 + seed);
  buildBlob(surf);
  ctx.strokeStyle = 'rgba(240, 253, 250, 0.52)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // 3. Warm golden sand beach
  buildBlob(0.68);
  ctx.fillStyle = isHormuz ? '#d6a46c' : '#e7cf9b';
  ctx.fill();

  // 4. Lush emerald volcanic canopy / rocky shoal crest
  buildBlob(0.49);
  ctx.fillStyle = isHormuz ? '#8c5a36' : '#1f6f54';
  ctx.fill();

  // Sunlit ridge highlight on upper-right side
  ctx.save();
  ctx.translate(r * 0.08, -r * 0.07);
  buildBlob(0.28);
  ctx.fillStyle = isHormuz ? '#b57c4b' : '#2e8b67';
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawCarrierStrikeGroup(ctx, p, r, carrier, time) {
  const isBlue = carrier.side === 'p1';
  const heading = isBlue ? 0 : Math.PI; // Facing into the theater!
  const carImg = getOceanSprite('assets/sprite_carrier.png');
  const escImg = getOceanSprite('assets/sprite_escort.png');

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(heading);

  // Subtle gentle sea surge
  const surge = Math.sin(time * 0.9 + (isBlue ? 0 : 2)) * 2.0;
  ctx.translate(surge, 0);

  // 1. Long frothy V-shaped stern whitewater wake behind carrier!
  const wakeLen = r * 2.6;
  const wakeGrad = ctx.createLinearGradient(-r * 0.5, 0, -r * 0.5 - wakeLen, 0);
  wakeGrad.addColorStop(0, 'rgba(224, 242, 254, 0.52)');
  wakeGrad.addColorStop(0.45, 'rgba(125, 211, 252, 0.24)');
  wakeGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = wakeGrad;
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, -r * 0.26);
  ctx.lineTo(-r * 0.55 - wakeLen, -r * 0.68);
  ctx.lineTo(-r * 0.55 - wakeLen, r * 0.68);
  ctx.lineTo(-r * 0.55, r * 0.26);
  ctx.closePath();
  ctx.fill();

  // Animated stern foam chevrons
  ctx.strokeStyle = 'rgba(240, 253, 250, 0.36)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    const phase = ((time * 0.55 + i * 0.25) % 1);
    const wx = -r * 0.65 - phase * wakeLen * 0.85;
    const wy = r * (0.22 + phase * 0.36);
    ctx.globalAlpha = (1 - phase) * 0.55;
    ctx.beginPath();
    ctx.moveTo(wx + 5, -wy);
    ctx.quadraticCurveTo(wx - 4, 0, wx + 5, wy);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // 2. Flanking escort destroyers steaming alongside the carrier
  for (const flank of [-1, 1]) {
    const ex = -r * 0.44;
    const ey = flank * r * 1.18;
    // Mini escort wake
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.28)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(ex - r * 0.25, ey);
    ctx.lineTo(ex - r * 1.25, ey);
    ctx.stroke();

    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(Math.PI * 0.5);
    if (escImg) {
      const ew = r * 0.48;
      const eh = r * 0.88;
      ctx.drawImage(escImg, -ew * 0.5, -eh * 0.5, ew, eh);
    } else {
      ctx.fillStyle = isBlue ? '#64748b' : '#7f1d1d';
      ctx.fillRect(-r * 0.12, -r * 0.28, r * 0.24, r * 0.56);
    }
    ctx.restore();
  }

  // 3. Carrier sprite (USS Enterprise CVN-65 / Red Flagship) with cast shadow
  ctx.save();
  ctx.rotate(Math.PI * 0.5);
  const cw = r * 1.32;
  const ch = r * 2.45;
  if (carImg) {
    drawSpriteSilhouetteShadow(ctx, carImg, {
      x: 0,
      y: 0,
      w: cw,
      h: ch,
      offsetX: 5,
      offsetY: 6,
      shadowScale: 0.98,
      alpha: 0.35
    });
    ctx.drawImage(carImg, -cw * 0.5, -ch * 0.5, cw, ch);
  } else {
    ctx.fillStyle = isBlue ? '#475569' : '#881337';
    ctx.fillRect(-cw * 0.32, -ch * 0.45, cw * 0.64, ch * 0.90);
  }
  ctx.restore();

  ctx.restore();

  // Crisp naval nameplate beneath carrier group (hidden in tiny dock)
  if (r >= 18) {
    ctx.save();
    ctx.font = `800 ${Math.max(7.5, Math.round(r * 0.24))}px Orbitron, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lbl = carrier.label || (isBlue ? 'CVN-65 ENTERPRISE' : 'TASK FORCE RED');
    const tw = ctx.measureText(lbl).width + 12;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.strokeStyle = isBlue ? 'rgba(56, 189, 248, 0.55)' : 'rgba(251, 113, 133, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(p.x - tw * 0.5, p.y + r * 1.12, tw, 14, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isBlue ? '#bae6fd' : '#fecdd3';
    ctx.fillText(lbl, p.x, p.y + r * 1.12 + 7.2);
    ctx.restore();
  }
}

function drawNapalmSeaSlick(ctx, p, r, napalm, time) {
  ctx.save();
  ctx.translate(p.x, p.y);
  const pulse = 0.75 + 0.25 * Math.sin(time * 9.5 + napalm.col * 2.1 + napalm.row);

  // Dark burning oil slick
  const slick = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 0.88);
  slick.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
  slick.addColorStop(0.55, 'rgba(180, 83, 9, 0.44)');
  slick.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = slick;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
  ctx.fill();

  // Roaring flame tongues
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.sin(time * 4 + i) * 0.25;
    const dist = r * (0.22 + 0.16 * Math.sin(time * 7 + i * 1.9));
    const fx = Math.cos(a) * dist;
    const fy = Math.sin(a) * dist;
    const fr = r * (0.22 + 0.08 * pulse);
    const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, fr);
    fg.addColorStop(0, 'rgba(254, 249, 195, 0.92)');
    fg.addColorStop(0.45, 'rgba(249, 115, 22, 0.75)');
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
  const driftX = Math.sin(time * 0.45 + seed) * 5.5;
  const driftY = Math.cos(time * 0.35 + seed) * 3.0;

  ctx.save();
  ctx.translate(p.x + driftX, p.y + driftY);

  // 1. Soft shaded slate-blue cumulus underbelly cast toward bottom-left
  const under = ctx.createRadialGradient(-r * 0.12, r * 0.22, 4, -r * 0.06, r * 0.18, r * 1.05);
  under.addColorStop(0, 'rgba(30, 58, 95, 0.36)');
  under.addColorStop(0.65, 'rgba(51, 85, 125, 0.18)');
  under.addColorStop(1, 'rgba(51, 85, 125, 0)');
  ctx.fillStyle = under;
  ctx.beginPath();
  ctx.ellipse(-r * 0.06, r * 0.18, r * 1.05, r * 0.62, -0.18, 0, Math.PI * 2);
  ctx.fill();

  // 2. Painterly sunlit multi-lobe cumulus cloud canopy (Angels 20 cover!)
  const puffs = [
    { x: -r * 0.42, y: r * 0.08, rad: r * 0.58 },
    { x: r * 0.42, y: -r * 0.04, rad: r * 0.56 },
    { x: -r * 0.10, y: -r * 0.20, rad: r * 0.68 },
    { x: r * 0.18, y: r * 0.16, rad: r * 0.52 },
    { x: 0.06 * r, y: -r * 0.04, rad: r * 0.72 }
  ];
  for (const pf of puffs) {
    const cg = ctx.createRadialGradient(pf.x + pf.rad * 0.24, pf.y - pf.rad * 0.26, 2, pf.x, pf.y, pf.rad);
    cg.addColorStop(0, 'rgba(255, 253, 245, 0.64)');
    cg.addColorStop(0.48, 'rgba(224, 242, 254, 0.38)');
    cg.addColorStop(0.82, 'rgba(148, 184, 214, 0.14)');
    cg.addColorStop(1, 'rgba(148, 184, 214, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(pf.x, pf.y, pf.rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawOceanDraftPathsAndRuler(ctx, layout, state, ui, time) {
  const r = layout.hexSize;

  // 1. Sleek projected curved flight paths on the ocean for plotted units
  if (ui.mode !== 'replay' && ui.draftOrders) {
    for (const unit of state.units) {
      if (!unit.alive || unit.side !== ui.playerSide) continue;
      const ord = ui.draftOrders[unit.id];
      if (!ord || !Array.isArray(ord.path) || ord.path.length < 2) continue;

      const isSel = unit.id === ui.selectedUnitId;
      ctx.save();
      ctx.strokeStyle = ord.useAfterburner
        ? (isSel ? 'rgba(251, 191, 36, 0.88)' : 'rgba(251, 191, 36, 0.42)')
        : (isSel ? 'rgba(52, 211, 153, 0.84)' : 'rgba(125, 211, 252, 0.36)');
      ctx.lineWidth = isSel ? 2.8 : 1.8;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -time * 32;
      ctx.beginPath();
      const pts = ord.path.map((pt) => hexToPixel(pt.col, pt.row, r, layout.originX, layout.originY));
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        if (i < pts.length - 1) {
          const midX = (pts[i].x + pts[i + 1].x) * 0.5;
          const midY = (pts[i].y + pts[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
        } else {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Translucent ghost aircraft silhouette at plotted destination hex!
      const end = pts[pts.length - 1];
      const endRad = facingToRad(ord.destFacing !== undefined ? ord.destFacing : ord.path[ord.path.length - 1].facing);
      const spr = getOceanSprite(unit.sheet.spriteAsset);
      ctx.save();
      ctx.translate(end.x, end.y);
      ctx.rotate(endRad);
      ctx.globalAlpha = isSel ? 0.45 : 0.24;
      const gSize = r * 1.38;
      if (spr) {
        ctx.rotate(Math.PI * 0.5);
        ctx.drawImage(spr, -gSize * 0.5, -gSize * 0.5, gSize, gSize);
      } else {
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.moveTo(r * 0.45, 0);
        ctx.lineTo(-r * 0.28, -r * 0.28);
        ctx.lineTo(-r * 0.28, r * 0.28);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      ctx.restore();
    }
  }

  // 2. Mirror active or pinned Brass Free-Ruler Template right over the Indian Ocean!
  let rulerSpec = null;
  if (ui.mode === 'replay' && ui.activeReplayEvent) {
    const ev = ui.activeReplayEvent;
    if (ev.type === 'ruler_cone' || ev.type === 'ruler_line' || ev.type === 'ruler_circle') {
      rulerSpec = {
        originCol: ev.origin.col,
        originRow: ev.origin.row,
        kind: ev.type.replace('ruler_', ''),
        specialId: ev.specialId,
        label: ev.label,
        angleRad: ev.angleRad,
        distUnits: ev.distUnits,
        rangeUnits: ev.rangeUnits,
        halfWidthUnits: ev.halfWidthUnits,
        halfAngleDeg: ev.halfAngleDeg,
        radiusUnits: ev.radiusUnits
      };
    }
  } else if (ui.activeRulerPreview) {
    rulerSpec = ui.activeRulerPreview;
  } else if (ui.draftOrders && ui.selectedUnitId) {
    const selUnit = state.units.find((u) => u.id === ui.selectedUnitId && u.alive);
    const selOrd = selUnit && ui.draftOrders[selUnit.id];
    if (selOrd && selOrd.useRulerSpecial && selUnit.sheet.rulerSpecial) {
      const sp = selUnit.sheet.rulerSpecial;
      const isBeat0 = sp.id === 'aps138_paint_cone' || sp.id === 'alq99_jam_cone';
      rulerSpec = {
        originCol: isBeat0 ? selUnit.col : selOrd.destCol,
        originRow: isBeat0 ? selUnit.row : selOrd.destRow,
        kind: sp.kind,
        specialId: sp.id,
        label: sp.name,
        angleRad: selOrd.rulerAngleRad,
        distUnits: selOrd.rulerDistUnits,
        rangeUnits: sp.rangeUnits,
        halfWidthUnits: sp.halfWidthUnits,
        halfAngleDeg: sp.halfAngleDeg,
        radiusUnits: sp.radiusUnits
      };
    }
  }

  if (!rulerSpec) return;

  const origPx = hexToPixel(rulerSpec.originCol, rulerSpec.originRow, r, layout.originX, layout.originY);
  const origU = hexToUnitPos(rulerSpec.originCol, rulerSpec.originRow);
  const isAwacs = rulerSpec.specialId === 'aps138_paint_cone';
  const isEcm = rulerSpec.specialId === 'alq99_jam_cone';
  const isBlink = rulerSpec.kind === 'blink';
  const strokeCol = isAwacs ? '#34d399' : (isEcm ? '#c084fc' : (isBlink ? '#6ee7b7' : '#fbbf24'));
  const fillCol = isAwacs
    ? 'rgba(52, 211, 153, 0.24)'
    : (isEcm ? 'rgba(192, 132, 252, 0.24)' : (isBlink ? 'rgba(52, 211, 153, 0.26)' : 'rgba(251, 191, 36, 0.22)'));

  let hitHexes = [];
  if (rulerSpec.kind === 'line') {
    hitHexes = intersectRulerLineHexes({
      originCol: rulerSpec.originCol,
      originRow: rulerSpec.originRow,
      angleRad: rulerSpec.angleRad,
      rangeUnits: rulerSpec.rangeUnits || 4.6,
      halfWidthUnits: rulerSpec.halfWidthUnits || 0.34,
      cols: layout.cols,
      rows: layout.rows
    });
  } else if (rulerSpec.kind === 'cone') {
    hitHexes = intersectRulerConeHexes({
      originCol: rulerSpec.originCol,
      originRow: rulerSpec.originRow,
      angleRad: rulerSpec.angleRad,
      rangeUnits: rulerSpec.rangeUnits || 7.0,
      halfAngleDeg: rulerSpec.halfAngleDeg || 26,
      cols: layout.cols,
      rows: layout.rows
    });
  } else if (rulerSpec.kind === 'circle') {
    const d = Math.min(rulerSpec.rangeUnits || 5.0, Math.max(0.8, rulerSpec.distUnits || 3.0));
    hitHexes = intersectRulerCircleHexes({
      centerX: origU.x + Math.cos(rulerSpec.angleRad) * d,
      centerY: origU.y + Math.sin(rulerSpec.angleRad) * d,
      radiusUnits: rulerSpec.radiusUnits || 1.35,
      cols: layout.cols,
      rows: layout.rows
    });
  } else if (rulerSpec.kind === 'blink') {
    const dest = resolveRulerBlinkHex({
      originCol: rulerSpec.originCol,
      originRow: rulerSpec.originRow,
      angleRad: rulerSpec.angleRad,
      distUnits: Math.min(rulerSpec.rangeUnits || 4.5, Math.max(1.0, rulerSpec.distUnits || 3.5)),
      cols: layout.cols,
      rows: layout.rows
    });
    hitHexes = [dest];
  }

  ctx.save();
  for (const h of hitHexes) {
    const hp = hexToPixel(h.col, h.row, r, layout.originX, layout.originY);
    traceHexPath(ctx, hp.x, hp.y, r - 2.0);
    ctx.fillStyle = fillCol;
    ctx.fill();
    ctx.strokeStyle = strokeCol;
    ctx.globalAlpha = 0.58;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  const rangePx = (rulerSpec.rangeUnits || 5.0) * layout.spacing;
  if (rulerSpec.kind === 'line') {
    const ex = origPx.x + Math.cos(rulerSpec.angleRad) * rangePx;
    const ey = origPx.y + Math.sin(rulerSpec.angleRad) * rangePx;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.lineWidth = (rulerSpec.halfWidthUnits || 0.34) * layout.spacing * 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(origPx.x, origPx.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(origPx.x, origPx.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  } else if (rulerSpec.kind === 'cone') {
    const halfRad = ((rulerSpec.halfAngleDeg || 26) * Math.PI) / 180;
    const grad = ctx.createRadialGradient(origPx.x, origPx.y, 4, origPx.x, origPx.y, rangePx);
    grad.addColorStop(0, isAwacs ? 'rgba(52, 211, 153, 0.36)' : (isEcm ? 'rgba(192, 132, 252, 0.36)' : 'rgba(251, 191, 36, 0.34)'));
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(origPx.x, origPx.y);
    ctx.arc(origPx.x, origPx.y, rangePx, rulerSpec.angleRad - halfRad, rulerSpec.angleRad + halfRad);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(origPx.x, origPx.y);
    ctx.arc(origPx.x, origPx.y, rangePx, rulerSpec.angleRad - halfRad, rulerSpec.angleRad + halfRad);
    ctx.closePath();
    ctx.stroke();
  } else if (rulerSpec.kind === 'circle') {
    const d = Math.min(rulerSpec.rangeUnits || 5.0, Math.max(0.8, rulerSpec.distUnits || 3.0));
    const cx = origPx.x + Math.cos(rulerSpec.angleRad) * d * layout.spacing;
    const cy = origPx.y + Math.sin(rulerSpec.angleRad) * d * layout.spacing;
    const radPx = (rulerSpec.radiusUnits || 1.35) * layout.spacing;
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 2.0;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, radPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (rulerSpec.kind === 'blink') {
    const d = Math.min(rulerSpec.rangeUnits || 4.5, Math.max(1.0, rulerSpec.distUnits || 3.5));
    const ex = origPx.x + Math.cos(rulerSpec.angleRad) * d * layout.spacing;
    const ey = origPx.y + Math.sin(rulerSpec.angleRad) * d * layout.spacing;
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 4]);
    ctx.beginPath();
    ctx.moveTo(origPx.x, origPx.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

function drawOceanAircraft(ctx, layout, unit, pose, kin, {
  isSelected = false,
  isTargeted = false,
  isBurning = false,
  time = 0
}) {
  const r = layout.hexSize;
  const isBlue = unit.side === 'p1';
  const spr = getOceanSprite(unit.sheet.spriteAsset);
  const altBlend = clamp(kin ? kin.altBlend : pose.altitude, 0, 1);

  // Subtle living patrol loiter hover-sway while holding station!
  const seed = unit.col * 11 + unit.row * 17 + (isBlue ? 1 : 9);
  const idleFactor = isBurning ? 0.15 : 1.0;
  const swayFwd = Math.sin(time * 2.1 + seed) * 2.6 * idleFactor;
  const swayLat = Math.cos(time * 1.45 + seed * 0.7) * 2.1 * idleFactor;
  const px = pose.x + Math.cos(pose.facingRad) * swayFwd - Math.sin(pose.facingRad) * swayLat;
  const py = pose.y + Math.sin(pose.facingRad) * swayFwd + Math.cos(pose.facingRad) * swayLat;

  const spScale = lerp(1.30, 1.58, altBlend);
  const spSize = r * spScale;
  const bank = kin ? kin.bank : 0;

  // 1. Hard Deck ocean downwash foam wake beneath low-flying jets!
  if (altBlend < 0.45) {
    drawHardDeckDownwash(ctx, {
      x: px,
      y: py,
      heading: pose.facingRad,
      time,
      plane: 0,
      onWater: true,
      speedMult: isBurning ? 1.55 : 1.05,
      isNight: false
    });
  }

  // 2. Exact sprite-matched cast shadow onto the Indian Ocean!
  if (spr) {
    const sh = computeAltitudeShadowStyle({
      visualPlane: altBlend,
      deckWeight: 0,
      isSuper: isBurning,
      isNightOps: false
    });
    drawSpriteSilhouetteShadow(ctx, spr, {
      x: px,
      y: py,
      rotation: pose.facingRad + Math.PI * 0.5,
      w: spSize,
      h: spSize,
      scaleX: Math.max(0.55, Math.cos(Math.abs(bank) * 0.85)),
      offsetX: sh.offsetX * 0.78,
      offsetY: sh.offsetY * 0.78,
      shadowScale: sh.shadowScale,
      alpha: sh.alpha
    });
  }

  // 3. Subtle diegetic selection / target lock ring beneath jet
  if (isSelected || isTargeted) {
    ctx.save();
    ctx.translate(px, py);
    const pulse = 0.7 + 0.3 * Math.sin(time * 6.5);
    ctx.strokeStyle = isSelected
      ? `rgba(253, 224, 71, ${(0.88 * pulse).toFixed(3)})`
      : `rgba(249, 115, 22, ${(0.88 * pulse).toFixed(3)})`;
    ctx.lineWidth = isSelected ? 2.4 : 2.1;
    ctx.setLineDash(isTargeted ? [6, 4] : []);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.80, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 4. Jet engine exhaust / afterburner flame plume & Prandtl-Glauert Mach cone!
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(pose.facingRad + Math.PI * 0.5);

  const isProp = unit.sheet.aircraftId === 'e2c' || unit.sheet.aircraftId === 'ac130';
  if (!isProp) {
    const flicker = 0.84 + 0.32 * Math.sin(time * 38 + seed);
    const plumeLen = (isBurning ? spSize * 0.62 : spSize * 0.22) * flicker;
    const plumeW = isBurning ? spSize * 0.14 : spSize * 0.08;
    const nozY = spSize * 0.36;
    const twins = unit.sheet.aircraftId === 'f35' || unit.sheet.aircraftId === 'x29' ? [0] : [-spSize * 0.08, spSize * 0.08];

    for (const nx of twins) {
      const eg = ctx.createLinearGradient(nx, nozY, nx, nozY + plumeLen);
      eg.addColorStop(0, '#ffffff');
      eg.addColorStop(0.28, isBurning ? '#fde047' : '#7dd3fc');
      eg.addColorStop(0.68, isBurning ? 'rgba(249, 115, 22, 0.82)' : 'rgba(56, 189, 248, 0.45)');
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

  // Prandtl-Glauert transonic vapor cone during Afterburner dashes!
  if (isBurning && !isProp) {
    const coneW = spSize * 0.64;
    const coneH = spSize * 0.48;
    const cg = ctx.createLinearGradient(0, -spSize * 0.12, 0, coneH);
    cg.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
    cg.addColorStop(0.6, 'rgba(186, 230, 253, 0.24)');
    cg.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(0, -spSize * 0.22);
    ctx.lineTo(-coneW, coneH);
    ctx.lineTo(coneW, coneH);
    ctx.closePath();
    ctx.fill();
  }

  // 5. Crisp 2.5D Banked Aircraft Sprite (sunlit raised wing + high-G wingtip streaks!)
  if (spr) {
    drawBankedAircraftSprite(ctx, spr, spSize, spSize, bank, { isNightOps: false });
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

  // Muzzle flash star right at nose when firing!
  if (kin && kin.flashTimer > 0) {
    const fAlpha = clamp(kin.flashTimer / 0.22, 0, 1);
    ctx.fillStyle = `rgba(254, 240, 138, ${fAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(0, -spSize * 0.46, 5.5 + fAlpha * 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle E-2C rotodome glint
  if (unit.sheet.aircraftId === 'e2c') {
    ctx.rotate(time * 5.2);
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-spSize * 0.16, 0);
    ctx.lineTo(spSize * 0.16, 0);
    ctx.stroke();
  }

  ctx.restore();

  // 6. Clean, auto-sized wing-badge pill beneath aircraft (Callsign + Hull + Alt/Status)
  const hpRatio = clamp(pose.hull / Math.max(1, unit.maxHull), 0, 1);
  const altGlyph = pose.altitude === 1 ? '▲' : '▼';
  const callLbl = `${altGlyph} ${unit.sheet.callsign.slice(0, 9)}`;
  ctx.save();
  if (r >= 18) {
    ctx.font = `800 ${Math.max(7.2, Math.round(r * 0.23))}px Orbitron, sans-serif`;
    const textW = ctx.measureText(callLbl).width;
    const bw = Math.max(46, r * 1.45, textW + 12);
    const by = py + r * 0.78;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.80)';
    ctx.strokeStyle = isSelected ? '#fde047' : (isBlue ? 'rgba(56, 189, 248, 0.72)' : 'rgba(251, 113, 133, 0.78)');
    ctx.lineWidth = isSelected ? 1.5 : 1.0;
    ctx.beginPath();
    ctx.roundRect(px - bw * 0.5, by, bw, 17, 4);
    ctx.fill();
    ctx.stroke();

    // Hull bar inside top of badge
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.fillRect(px - bw * 0.5 + 4, by + 2.5, bw - 8, 3);
    ctx.fillStyle = hpRatio > 0.5 ? '#34d399' : (hpRatio > 0.25 ? '#fbbf24' : '#f43f5e');
    ctx.fillRect(px - bw * 0.5 + 4, by + 2.5, (bw - 8) * hpRatio, 3);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(callLbl, px, by + 11.5);
  } else {
    // Compact hull bar only when rendered inside small dock preview
    const bw = Math.max(18, r * 1.25);
    const by = py + r * 0.68;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
    ctx.fillRect(px - bw * 0.5, by, bw, 3);
    ctx.fillStyle = hpRatio > 0.5 ? '#34d399' : (hpRatio > 0.25 ? '#fbbf24' : '#f43f5e');
    ctx.fillRect(px - bw * 0.5, by, bw * hpRatio, 3);
  }

  // Status micro-chip (PNT / JAM) if active
  if (r >= 18 && (unit.statuses.painted > 0 || unit.statuses.jammed > 0)) {
    const isJam = unit.statuses.jammed > 0;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.beginPath();
    ctx.roundRect(px - 16, py - r * 0.92, 32, 12, 3);
    ctx.fill();
    ctx.fillStyle = isJam ? '#c084fc' : '#34d399';
    ctx.font = '900 7.5px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isJam ? 'JAM' : 'LOCK', px, py - r * 0.92 + 6.2);
  }
  ctx.restore();
}

function drawOceanFxLayer(ctx, fx, layout, time) {
  ctx.save();

  // 1. Persistent splashdown wreckage foam rings
  for (const wk of fx.wrecks) {
    const age = Math.max(0, time - wk.bornAt);
    const pulse = (age * 0.45) % 1;
    ctx.strokeStyle = `rgba(224, 242, 254, ${(0.38 * (1 - pulse)).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(wk.x, wk.y, 8 + pulse * 22, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.beginPath();
    ctx.arc(wk.x, wk.y, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Ghost warp afterimages
  for (const gh of fx.ghosts) {
    const alpha = (1 - clamp(gh.life / gh.maxLife, 0, 1)) * 0.55;
    const spr = getOceanSprite(gh.spriteAsset);
    ctx.save();
    ctx.translate(gh.x, gh.y);
    ctx.rotate(gh.facingRad + Math.PI * 0.5);
    ctx.globalAlpha = alpha;
    const sz = layout.hexSize * 1.3;
    if (spr) {
      ctx.drawImage(spr, -sz * 0.5, -sz * 0.5, sz, sz);
    } else {
      ctx.fillStyle = gh.color;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Shockwave & water splash rings
  for (const rg of fx.rings) {
    if (rg.life < 0) continue;
    const t = clamp(rg.life / rg.maxLife, 0, 1);
    const rad = lerp(rg.r, rg.maxR, 1 - Math.pow(1 - t, 2.2));
    ctx.strokeStyle = rg.color;
    ctx.globalAlpha = (1 - t) * (rg.isWater ? 0.78 : 0.90);
    ctx.lineWidth = rg.lineWidth * (1 - t * 0.55);
    ctx.beginPath();
    ctx.arc(rg.x, rg.y, rad, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // 4. Particles (contrails, smoke, spray, burner, fire, flares, sparks)
  for (const pt of fx.particles) {
    if (pt.life < 0) continue;
    const t = clamp(pt.life / pt.maxLife, 0, 1);
    const inv = 1 - t;
    if (pt.kind === 'contrail') {
      ctx.fillStyle = `rgba(226, 232, 240, ${(0.34 * inv).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (1 + t * 0.8), 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.kind === 'smoke') {
      ctx.fillStyle = `rgba(30, 41, 59, ${((pt.alpha || 0.55) * inv).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (1 + t * 1.15), 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.kind === 'spray') {
      ctx.fillStyle = `rgba(240, 253, 250, ${(0.75 * inv).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (0.7 + t * 0.9), 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.kind === 'burner') {
      ctx.fillStyle = t < 0.35
        ? `rgba(254, 240, 138, ${(0.82 * inv).toFixed(3)})`
        : `rgba(249, 115, 22, ${(0.62 * inv).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (0.8 + t * 0.7), 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.kind === 'fire') {
      const col = t < 0.25 ? '255, 251, 235' : (t < 0.6 ? '251, 146, 60' : '220, 38, 38');
      ctx.fillStyle = `rgba(${col}, ${(0.92 * inv).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (0.7 + t * 0.85), 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.kind === 'flare') {
      const glow = ctx.createRadialGradient(pt.x, pt.y, 0.5, pt.x, pt.y, pt.size * 3.2);
      glow.addColorStop(0, `rgba(255, 255, 255, ${(0.98 * inv).toFixed(3)})`);
      glow.addColorStop(0.35, `rgba(253, 224, 71, ${(0.85 * inv).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.kind === 'spark') {
      ctx.fillStyle = pt.color || '#fef08a';
      ctx.globalAlpha = inv;
      ctx.fillRect(pt.x - pt.size * 0.5, pt.y - pt.size * 0.5, pt.size, pt.size);
      ctx.globalAlpha = 1;
    }
  }

  // 5. Cannon tracer streaks
  ctx.lineCap = 'round';
  for (const tr of fx.tracers) {
    if (tr.delay > 0) continue;
    const t = clamp(tr.life / tr.dur, 0, 1);
    const tailT = Math.max(0, t - 0.34);
    const hx = lerp(tr.x0, tr.x1, t);
    const hy = lerp(tr.y0, tr.y1, t);
    const tx = lerp(tr.x0, tr.x1, tailT);
    const ty = lerp(tr.y0, tr.y1, tailT);

    ctx.strokeStyle = tr.color || '#fef08a';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(hx, hy);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(lerp(tx, hx, 0.55), lerp(ty, hy, 0.55));
    ctx.lineTo(hx, hy);
    ctx.stroke();
  }

  // 6. Active corkscrew missiles with glowing rocket motors
  for (const m of fx.missiles) {
    if (m.delay > 0 || !Number.isFinite(m.cx)) continue;
    const g = ctx.createRadialGradient(m.cx, m.cy, 0.5, m.cx, m.cy, 8);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, '#fde047');
    g.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(m.cx, m.cy, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // 7. Floating Brass BattleTech 2D6 Dice & Status Callouts
  for (const pop of fx.popups) {
    if (pop.delay > 0) continue;
    const t = clamp(pop.life / pop.maxLife, 0, 1);
    const alpha = t < 0.14 ? t / 0.14 : (t > 0.78 ? (1 - t) / 0.22 : 1);
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.font = '900 10px Orbitron, sans-serif';
    const tw = ctx.measureText(pop.text).width + 18;
    const bh = pop.subText ? 31 : 21;
    ctx.fillStyle = 'rgba(6, 11, 24, 0.94)';
    ctx.strokeStyle = pop.accent || '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(pop.x - tw * 0.5, pop.y - bh * 0.5, tw, bh, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pop.text, pop.x, pop.subText ? pop.y - 5.5 : pop.y + 0.5);
    if (pop.subText) {
      ctx.fillStyle = '#fde047';
      ctx.font = '800 8px Orbitron, sans-serif';
      ctx.fillText(pop.subText, pop.x, pop.y + 7.5);
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Main render pass for the Indian Ocean "Battle Chess" Gameboard Stage.
 * Returns the board layout (in unzoomed canvas pixels) so clicks work on the
 * Indian Ocean board too!
 */
export function renderPitBossOceanStage(ctx, W, H, state, ui, fx, dt = 0.016, time = 0) {
  if (!ctx || !state || !state.map) return null;
  const layout = computeBoardLayout(W, H, state.map.cols, state.map.rows);
  const r = layout.hexSize;

  // Build current unit poses mapped onto this ocean canvas's exact layout
  const poseByUnit = new Map();
  if (ui.mode === 'replay' && ui.replayPoseNormByUnit) {
    for (const [id, np] of ui.replayPoseNormByUnit.entries()) {
      poseByUnit.set(id, {
        x: layout.originX + np.ux * layout.spacing,
        y: layout.originY + np.uy * layout.spacing,
        facingRad: np.facingRad,
        altitude: np.altitude,
        hull: np.hull,
        alive: np.alive
      });
    }
  } else {
    for (const u of state.units) {
      const p = hexToPixel(u.col, u.row, r, layout.originX, layout.originY);
      poseByUnit.set(u.id, {
        x: p.x,
        y: p.y,
        facingRad: facingToRad(u.facing),
        altitude: u.altitude,
        hull: u.hull,
        alive: u.alive
      });
    }
  }

  // Step particles, missiles, tracers, banking kinematics & dynamic camera
  if (fx) {
    stepOceanStageFx(fx, dt, W, H, layout, state, { ...ui, time }, poseByUnit);
  }

  ctx.save();
  // Apply cinematic Battle Chess camera zoom/pan + impact micro-shake!
  if (fx) {
    let shX = 0;
    let shY = 0;
    if (fx.shakeTime > 0) {
      shX = (Math.random() - 0.5) * 2 * fx.shakeMag;
      shY = (Math.random() - 0.5) * 2 * fx.shakeMag;
    }
    ctx.translate(W * 0.5 + shX, H * 0.5 + shY);
    ctx.scale(fx.camZoom, fx.camZoom);
    ctx.translate(-fx.camX, -fx.camY);
  }

  // 1. Level 1 Indian Ocean waves, golden-hour sheen, caustics & cloud shadows
  drawIndianOceanBackdrop(ctx, W, H, state.map, time);

  // 2. Subtle hex guide + plotted flight envelope highlights
  drawSubtleOceanHexOverlay(ctx, layout, state, ui, time);

  // 3. Islands, coral atolls & radar rigs on the water
  const isHormuz = state.map.theme === 'hormuz';
  for (const isl of (state.map.islands || [])) {
    const p = hexToPixel(isl.col, isl.row, r, layout.originX, layout.originY);
    drawCoralAtollOrRig(ctx, p, r, isl, isHormuz, time);
  }

  // 4. Carrier Task Forces (USS Enterprise CVN-65 + Task Force Red) with ocean wakes!
  for (const car of (state.map.carriers || [])) {
    const p = hexToPixel(car.col, car.row, r, layout.originX, layout.originY);
    drawCarrierStrikeGroup(ctx, p, r, car, time);
  }

  // 5. Burning Napalm Sea Slicks
  for (const nap of (state.napalmHexes || [])) {
    const p = hexToPixel(nap.col, nap.row, r, layout.originX, layout.originY);
    drawNapalmSeaSlick(ctx, p, r, nap, time);
  }

  // 6. Projected plotted paths & Brass Free-Ruler templates over the sea
  drawOceanDraftPathsAndRuler(ctx, layout, state, ui, time);

  // Split alive units into Hard Deck (under clouds) vs Angels 20 (above clouds!)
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

  // 7. Hard Deck Aircraft (flying underneath storm clouds!)
  for (const { unit, pose } of deckUnits) {
    const kin = fx ? getUnitKin(fx, unit.id, pose.altitude) : null;
    drawOceanAircraft(ctx, layout, unit, pose, kin, {
      isSelected: ui.mode !== 'replay' && unit.id === ui.selectedUnitId,
      isTargeted: ui.mode !== 'replay' && ui.selectedTargetUnitId === unit.id,
      isBurning: Boolean(activeMoveEv && activeMoveEv.unitId === unit.id && activeMoveEv.useAfterburner),
      time
    });
  }

  // 8. Volumetric Cumulus Storm Cloud Banks (between Hard Deck & Angels 20!)
  for (const cld of (state.map.clouds || [])) {
    const p = hexToPixel(cld.col, cld.row, r, layout.originX, layout.originY);
    drawVolumetricStormCloud(ctx, p, r, cld, time);
  }

  // 9. Angels 20 Aircraft (soaring above the storm clouds!)
  for (const { unit, pose } of highUnits) {
    const kin = fx ? getUnitKin(fx, unit.id, pose.altitude) : null;
    drawOceanAircraft(ctx, layout, unit, pose, kin, {
      isSelected: ui.mode !== 'replay' && unit.id === ui.selectedUnitId,
      isTargeted: ui.mode !== 'replay' && ui.selectedTargetUnitId === unit.id,
      isBurning: Boolean(activeMoveEv && activeMoveEv.unitId === unit.id && activeMoveEv.useAfterburner),
      time
    });
  }

  // 10. All Battle Chess FX: missiles, tracers, decoy flares, explosions, splashdowns & 2D6 callouts!
  if (fx) {
    drawOceanFxLayer(ctx, fx, layout, time);
  }

  ctx.restore();

  // Subtle theatrical vignette frame around the Indian Ocean viewport
  ctx.save();
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.36, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
  vig.addColorStop(0, 'rgba(2, 6, 23, 0)');
  vig.addColorStop(1, 'rgba(2, 6, 23, 0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  return layout;
}
