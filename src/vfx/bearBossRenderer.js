// ============================================================
// TU-95MS "BEAR-H" MULTI-PART BOSS & DITCHED LANDMARK RENDERER
// ============================================================
import {
  getTurretDamageStage,
  getBearHullDamageStage,
  getBearEnragedPulseScale,
  computeBearDeathPose,
  BEAR_BOSS_CONFIG
} from '../engine/bearBossSystem.js';
import { getCrimsonAuraSprite } from './screenGlowCache.js';

// 4 NK-12 contra-rotating turboprop hub offsets in sprite-local coords (pointing UP, normalized to 356px drawSize)
const PROP_OFFSETS = Object.freeze([
  { x: -102, y: -44, r: 24 },
  { x: -53,  y: -78, r: 26 },
  { x: 53,   y: -78, r: 26 },
  { x: 102,  y: -44, r: 24 }
]);

// Engine nacelle damage anchors for progressive hull battle damage in MAMA BEAR phase
const HULL_SCORCH_ANCHORS = Object.freeze([
  { x: -102, y: -24, r: 16 },
  { x: 53,   y: -52, r: 18 },
  { x: 0,    y: 12,  r: 22 },
  { x: 102,  y: -24, r: 16 },
  { x: -53,  y: -52, r: 18 }
]);

/**
 * Draws the Tu-95MS Bear Boss (normal cruising fortress OR crimson enraged MAMA BEAR),
 * its 4 spinning contra-rotating props, 4 destructible battle-damaged turrets using
 * bespoke turret sprites, and progressive hull battle damage.
 */
export function drawBearBossVisuals(ctx, e, time, sprites, alpha = 1, beatPulse = null) {
  const sys = e.bearSys;
  if (!sys) return false;
  const ds = e.drawSize || BEAR_BOSS_CONFIG.drawSize;
  const scaleRatio = ds / 356;
  const tf = e._enrageTransform || null;
  const isEnraged = tf ? Boolean(tf.showEnraged) : Boolean(sys.enraged);
  const spr = isEnraged
    ? (sprites.bearEnraged || sprites.bearBoss || sprites.bear)
    : (sprites.bearBoss || sprites.bear);
  const pulse = tf
    ? tf.flashIntensity
    : ((beatPulse !== null && beatPulse !== undefined && Number.isFinite(beatPulse))
      ? Math.max(0, Math.min(1, beatPulse))
      : (0.5 + 0.5 * Math.sin(time * 9.5)));

  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate((e.angle || 0) + Math.PI * 0.5);
  const ragePulseScale = tf ? tf.scaleBoost : getBearEnragedPulseScale(time, isEnraged, beatPulse);
  if (ragePulseScale !== 1.0) {
    ctx.scale(ragePulseScale, ragePulseScale);
  }
  ctx.globalAlpha = alpha;

  // Enraged crimson on-beat aura thump around MAMA BEAR (cached offscreen radial sprite)
  if (isEnraged || tf) {
    ctx.save();
    const auraR = ds * (0.42 + pulse * 0.12);
    const auraSpr = getCrimsonAuraSprite();
    if (auraSpr) {
      ctx.globalAlpha = alpha * Math.min(1, (tf ? 0.28 : 0.18) + pulse * 0.50);
      ctx.drawImage(auraSpr, -auraR, -auraR, auraR * 2, auraR * 2);
    }

    ctx.globalAlpha = alpha * Math.min(1, 0.28 + pulse * 0.60);
    ctx.strokeStyle = (tf && tf.showEnraged) || pulse > 0.65 ? '#fef08a' : '#ef4444';
    ctx.lineWidth = 4.5 + pulse * 5.0;
    ctx.beginPath();
    ctx.arc(0, 0, ds * 0.42 + pulse * 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Main high-res Tu-95 Bear airframe sprite
  if (spr && spr.complete && spr.naturalWidth > 0) {
    ctx.drawImage(spr, -ds * 0.5, -ds * 0.5, ds, ds);
  }

  // Animated contra-rotating turboprop blur discs on Phase 1 Bear (MAMA BEAR art already has fiery prop discs)
  if (!isEnraged) {
    const propPhase = sys.propPhase || time * 20;
    for (let i = 0; i < PROP_OFFSETS.length; i++) {
      const po = PROP_OFFSETS[i];
      const px = po.x * scaleRatio;
      const py = po.y * scaleRatio;
      const pr = po.r * scaleRatio;
      ctx.save();
      ctx.translate(px, py);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.52)';
      ctx.lineWidth = 1.8;
      const a1 = propPhase * (i % 2 === 0 ? 1 : -1) + i * 0.9;
      ctx.beginPath();
      ctx.ellipse(0, 0, pr, pr * 0.26, 0, a1, a1 + Math.PI * 0.72);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, pr, pr * 0.26, 0, a1 + Math.PI, a1 + Math.PI * 1.72);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Progressive hull battle damage in MAMA BEAR phase (scorch craters + flickering fire)
  const hullDmgStage = getBearHullDamageStage(e);
  if (hullDmgStage > 0) {
    const activeCount = hullDmgStage === 1 ? 2 : (hullDmgStage === 2 ? 4 : 5);
    for (let i = 0; i < activeCount; i++) {
      const a = HULL_SCORCH_ANCHORS[i];
      const ax = a.x * scaleRatio;
      const ay = a.y * scaleRatio;
      const ar = a.r * scaleRatio;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.beginPath();
      ctx.arc(ax, ay, ar, 0, Math.PI * 2);
      ctx.fill();
      if (hullDmgStage >= 2 || i === 0) {
        const flick = 0.65 + 0.35 * Math.sin(time * 24 + i * 2.1);
        ctx.fillStyle = i % 2 === 0 ? `rgba(249, 115, 22, ${0.82 * flick})` : `rgba(250, 204, 21, ${0.85 * flick})`;
        ctx.beginPath();
        ctx.arc(ax, ay, Math.max(1.5, ar * 0.55 * flick), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 4 Destructible Turrets (rotated in Bear local frame: fwd -> -Y, right -> +X)
  const intactSpr = sprites.bearTurret;
  const damagedSpr = sprites.bearTurretDamaged;
  const destroyedSpr = sprites.bearTurretDestroyed;
  const hasIntactSpr = Boolean(intactSpr && intactSpr.complete && intactSpr.naturalWidth > 0);
  const hasDamagedSpr = Boolean(damagedSpr && damagedSpr.complete && damagedSpr.naturalWidth > 0);
  const hasDestroyedSpr = Boolean(destroyedSpr && destroyedSpr.complete && destroyedSpr.naturalWidth > 0);

  for (let i = 0; i < sys.turrets.length; i++) {
    const t = sys.turrets[i];
    const tx = t.right;
    const ty = -t.fwd;
    const stage = getTurretDamageStage(t);
    ctx.save();
    ctx.translate(tx, ty);

    if (stage === 'destroyed') {
      const craterSz = Math.round(t.r * 1.75);
      if (hasDestroyedSpr) {
        ctx.save();
        ctx.rotate(i * 1.15);
        ctx.drawImage(destroyedSpr, -craterSz * 0.5, -craterSz * 0.5, craterSz, craterSz);
        ctx.restore();
      } else {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
        ctx.beginPath();
        ctx.arc(0, 0, t.r * 0.86, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle smoldering ember glow inside the blown-out turret crater
      const glow = 0.55 + 0.45 * Math.sin(time * 10 + i * 1.7);
      ctx.fillStyle = `rgba(249, 115, 22, ${(0.52 * glow).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.5, 4.8 * glow), 0, Math.PI * 2);
      ctx.fill();
    } else {
      const damaged = stage === 'damaged';
      // Subtle tactical target glint ring so players clearly spot destructible turrets without an HP bar
      const lockPulse = 0.45 + 0.55 * Math.sin(time * 6 + i * 1.5);
      ctx.strokeStyle = damaged
        ? `rgba(251, 146, 60, ${0.55 + lockPulse * 0.35})`
        : `rgba(248, 113, 113, ${0.42 + lockPulse * 0.35})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, t.r * 1.04, 0, Math.PI * 2);
      ctx.stroke();

      // Rotate twin-23mm cupola toward turret's current world aimAngle
      const localAim = (t.aimAngle || 0) - (e.angle || 0);
      ctx.rotate(localAim);

      const recoilPx = (t.recoil || 0) * 4.5;
      const turSz = Math.round(t.r * (damaged ? 1.92 : 2.15));
      if (damaged && hasDamagedSpr) {
        ctx.drawImage(damagedSpr, -turSz * 0.5, -turSz * 0.5 + recoilPx, turSz, turSz);
      } else if (!damaged && hasIntactSpr) {
        // Intact sprite's circular base sits slightly below image midpoint because twin barrels extend upward
        ctx.drawImage(intactSpr, -turSz * 0.5, -turSz * 0.62 + recoilPx, turSz, turSz);
      } else {
        // Crisp fallback vector turret if sprite is still loading
        ctx.fillStyle = t.hitFlash > 0 ? '#ffffff' : (damaged ? '#475569' : '#334155');
        ctx.strokeStyle = t.hitFlash > 0 ? '#fde047' : (damaged ? '#fb923c' : '#94a3b8');
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, t.r * 0.78, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-5.5, -t.r * 1.15 + recoilPx, 3.2, t.r * 0.92);
        ctx.fillRect(2.3, -t.r * 1.15 + recoilPx, 3.2, t.r * 0.92);
      }

      // Bright hit flash overlay when player gunfire impacts this turret
      if (t.hitFlash > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.7, t.hitFlash * 4.2);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(0, 0, t.r * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Flickering electrical spark on battle-damaged turrets (<= 60% HP)
      if (damaged && Math.sin(time * 28 + i * 3.1) > 0.35) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(4, -3, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // White hit flash on hull when enraged and hit
  if (isEnraged && e.hitFlash > 0) {
    ctx.globalAlpha = Math.min(0.42, e.hitFlash * 2.5);
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 0, ds * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  return true;
}

/**
 * Draws the swirling Soviet tractor-vortex pull during MAMA BEAR's "блин! блин! FLAT SPIN!" move.
 */
export function drawBearFlatSpinVortex(ctx, bearX, bearY, playerX, playerY, progress, time) {
  ctx.save();
  // Swirling vortex rings centered on MAMA BEAR
  const rings = 3;
  for (let i = 0; i < rings; i++) {
    const r = (1 - ((progress * 2.2 + i / rings) % 1)) * 125 + 18;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(244, 63, 94, 0.78)' : 'rgba(253, 224, 71, 0.72)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    const rot = time * (7 + i * 2.5) * (i % 2 === 0 ? 1 : -1);
    ctx.arc(bearX, bearY, r, rot, rot + Math.PI * 1.45);
    ctx.stroke();
  }
  // Tractor beam ribbon connecting Bear to spinning player jet
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.85)';
  ctx.lineWidth = 5;
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -time * 120;
  ctx.beginPath();
  ctx.moveTo(bearX, bearY);
  ctx.lineTo(playerX, playerY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

/**
 * Draws the persistent sea-surface Ditched Bear landmark with gentle ocean bobbing,
 * expanding wave ripples, and animated white-flag waving over the smiling Russian pilots.
 */
export function drawDitchedBearLandmark(ctx, lm, time, ditchedSprite, alpha = 1) {
  const ds = lm.drawSize || BEAR_BOSS_CONFIG.ditchedLandmark.drawSize;
  const bobY = Math.sin(time * 2.0 + (lm.x || 0) * 0.01) * 2.4;
  const rockAng = Math.sin(time * 1.45) * 0.03;

  ctx.save();
  ctx.translate(lm.x, lm.y + bobY);
  ctx.globalAlpha = alpha;

  // Expanding calm ocean swell rings around the ditched bomber
  for (let rIdx = 0; rIdx < 2; rIdx++) {
    const ph = (time * 0.36 + rIdx * 0.5) % 1;
    const rad = ds * (0.34 + ph * 0.24);
    ctx.strokeStyle = `rgba(186, 230, 253, ${(1 - ph) * 0.42 * alpha})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 4, rad, rad * 0.74, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.rotate(rockAng);
  if (ditchedSprite && ditchedSprite.complete && ditchedSprite.naturalWidth > 0) {
    ctx.drawImage(ditchedSprite, -ds * 0.5, -ds * 0.5, ds, ds);
  }

  // Animated fluttering white surrender flag highlight synced right over the pilot's raised flag!
  // In sprite_bear_ditched.png (512x512), the flag sits around x: +15%..+21%, y: -15%..-8%
  const flagX = ds * 0.145;
  const flagY = -ds * 0.142;
  const wave = Math.sin(time * 11.5);
  const wave2 = Math.cos(time * 11.5);
  ctx.save();
  ctx.translate(flagX, flagY);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(ds * 0.036, wave * 4.5, ds * 0.072, -1 + wave2 * 3.8);
  ctx.lineTo(ds * 0.068, ds * 0.052 + wave2 * 3.8);
  ctx.quadraticCurveTo(ds * 0.034, ds * 0.054 + wave * 4.5, 0, ds * 0.048);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Draws the 11-second exaggerated Bear death spiral -> sea splash -> ditched reveal sequence.
 */
export function drawBearDeathCinematic(ctx, seq, time, sprites) {
  const pose = computeBearDeathPose(seq);
  const ds = (seq.drawSize || BEAR_BOSS_CONFIG.drawSize) * pose.scale;

  // 1) Ditched Bear reveal on sea surface (fades in as sea spray clears!)
  if (pose.revealAlpha > 0.01) {
    drawDitchedBearLandmark(
      ctx,
      { x: pose.crashX, y: pose.crashY, drawSize: BEAR_BOSS_CONFIG.ditchedLandmark.drawSize },
      time,
      sprites.bearDitched,
      pose.revealAlpha
    );
  }

  // 2) Spiraling, burning Bear bomber descending toward the sea
  if (pose.alpha > 0.01) {
    const spr = sprites.bearEnraged || sprites.bearBoss || sprites.bear;
    ctx.save();
    ctx.translate(pose.x, pose.y);
    ctx.rotate(pose.angle + Math.PI * 0.5);
    ctx.globalAlpha = pose.alpha;
    if (spr && spr.complete && spr.naturalWidth > 0) {
      ctx.drawImage(spr, -ds * 0.5, -ds * 0.5, ds, ds);
    }
    // Fiery breakup core glow on the tumbling bomber
    const pulse = 0.55 + 0.45 * Math.sin(time * 26);
    ctx.fillStyle = `rgba(251, 146, 60, ${0.52 * pulse * pose.alpha})`;
    ctx.beginPath();
    ctx.arc(0, -ds * 0.08, ds * 0.22 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3) Ocean Impact Splash & Spray Rings!
  if (pose.phase === 'splash') {
    const p = pose.splashProgress;
    ctx.save();
    ctx.translate(pose.crashX, pose.crashY);
    for (let k = 0; k < 3; k++) {
      const rp = Math.max(0, Math.min(1, p * 1.25 - k * 0.16));
      if (rp <= 0) continue;
      const rad = 28 + rp * (155 - k * 24);
      ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - rp) * 0.92})`;
      ctx.lineWidth = Math.max(1.5, (1 - rp) * 10);
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    // White sea spray puff plume
    if (p < 0.78) {
      const spA = Math.sin((p / 0.78) * Math.PI);
      for (let d = 0; d < 12; d++) {
        const ang = (d / 12) * Math.PI * 2 + 0.3;
        const dist = 16 + p * 112 * (0.75 + (d % 3) * 0.18);
        const r = (14 + (d % 4) * 5) * (1 - p * 0.45);
        ctx.fillStyle = `rgba(240, 249, 255, ${spA * 0.85})`;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
