// ============================================================
// PROJECT 1141 "SOKOL" + RA-RA-RASPUTIN BOSS & WRECKAGE RENDERER
// ============================================================
import {
  getSokolTurretDamageStage,
  getSokolHullDamageStage,
  getSokolEnragedPulseScale,
  computeSokolDeathPose,
  SOKOL_BOSS_CONFIG
} from '../engine/sokolBossSystem.js';
import { getCrimsonAuraSprite, getRasputinVignetteSprite } from './screenGlowCache.js';

// Progressive hull battle-damage anchors in sprite-local coords (pointing UP, normalized to 356px)
const HULL_SCORCH_ANCHORS = Object.freeze([
  { x: 0,   y: -86, r: 16 },
  { x: -72, y: 18,  r: 18 },
  { x: 72,  y: 18,  r: 18 },
  { x: 0,   y: 88,  r: 20 },
  { x: 0,   y: 8,   r: 22 }
]);

/**
 * Draws the Project 1141 Sokol Hydrofoil (Phase 1 hull-borne fortress with 4 naval turrets
 * OR Phase 2 RA-RA-RASPUTIN foil-borne enraged mode with crimson wake trail & wave pulse).
 */
export function drawSokolBossVisuals(ctx, e, time, sprites, alpha = 1, beatPulse = null) {
  const sys = e.sokolSys;
  if (!sys) return false;

  const ds = e.drawSize || SOKOL_BOSS_CONFIG.drawSize;
  const scaleRatio = ds / 356;
  const tf = e._enrageTransform || null;
  const isEnraged = tf ? Boolean(tf.showEnraged) : Boolean(sys.enraged);
  const spr = isEnraged
    ? (sprites.sokolRasputin || sprites.sokolBoss)
    : (sprites.sokolBoss || sprites.frigate);
  const pulse = tf
    ? tf.flashIntensity
    : ((beatPulse !== null && beatPulse !== undefined && Number.isFinite(beatPulse))
      ? Math.max(0, Math.min(1, beatPulse))
      : (0.5 + 0.5 * Math.sin(time * 9.5)));

  // 1. World-space hydrofoil wake trail behind RA-RA-RASPUTIN as it carves circles
  if (sys.enraged && !tf && Array.isArray(sys.wakeTrail) && sys.wakeTrail.length > 1) {
    ctx.save();
    for (let i = 1; i < sys.wakeTrail.length; i++) {
      const prev = sys.wakeTrail[i - 1];
      const cur = sys.wakeTrail[i];
      const frac = 1 - cur.age / Math.max(0.01, cur.maxAge);
      if (frac <= 0) continue;
      // Outer crimson occult foam wake
      ctx.strokeStyle = `rgba(239, 68, 68, ${frac * (0.36 + pulse * 0.24) * alpha})`;
      ctx.lineWidth = (18 + (1 - frac) * 26 + pulse * 6) * scaleRatio;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(cur.x, cur.y);
      ctx.stroke();

      // Inner bright whitewater hydrofoil rooster-tail
      ctx.strokeStyle = `rgba(224, 242, 254, ${frac * (0.50 + pulse * 0.20) * alpha})`;
      ctx.lineWidth = (7 + (1 - frac) * 10) * scaleRatio;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(cur.x, cur.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate((e.angle || 0) + Math.PI * 0.5);
  const ragePulseScale = tf ? tf.scaleBoost : getSokolEnragedPulseScale(time, isEnraged, sys.wavePulseFlash, beatPulse);
  if (ragePulseScale !== 1.0) {
    ctx.scale(ragePulseScale, ragePulseScale);
  }
  ctx.globalAlpha = alpha;

  // 2. Hull ocean wake & RA-RA-RASPUTIN pulsing crimson aura
  if (!isEnraged && !tf) {
    // Phase 1 hull-borne soft tapered foaming bow V-wake & stern turbine wash
    const wakeWave = 0.5 + 0.5 * Math.sin(time * 5.2);
    ctx.save();
    for (const side of [-1, 1]) {
      const wakeGrad = ctx.createLinearGradient(side * 16 * scaleRatio, -130 * scaleRatio, side * 94 * scaleRatio, 178 * scaleRatio);
      wakeGrad.addColorStop(0, `rgba(224, 242, 254, ${0.42 * alpha})`);
      wakeGrad.addColorStop(0.55, `rgba(186, 230, 253, ${0.22 * alpha})`);
      wakeGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.fillStyle = wakeGrad;
      ctx.beginPath();
      ctx.moveTo(side * 12 * scaleRatio, -136 * scaleRatio);
      ctx.lineTo(side * (96 + wakeWave * 8) * scaleRatio, 176 * scaleRatio);
      ctx.lineTo(side * (64 + wakeWave * 4) * scaleRatio, 182 * scaleRatio);
      ctx.lineTo(side * 6 * scaleRatio, -118 * scaleRatio);
      ctx.closePath();
      ctx.fill();
    }
    const sternGrad = ctx.createRadialGradient(0, 176 * scaleRatio, 4 * scaleRatio, 0, 186 * scaleRatio, 44 * scaleRatio);
    sternGrad.addColorStop(0, `rgba(224, 242, 254, ${(0.40 + wakeWave * 0.16) * alpha})`);
    sternGrad.addColorStop(0.6, `rgba(186, 230, 253, ${0.18 * alpha})`);
    sternGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = sternGrad;
    ctx.beginPath();
    ctx.ellipse(0, 184 * scaleRatio, 38 * scaleRatio, (26 + wakeWave * 8) * scaleRatio, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // Phase 2 RA-RA-RASPUTIN on-beat crimson occult aura thump (cached offscreen radial sprite)
    const waveBoost = sys.wavePulseFlash || 0;
    ctx.save();
    const auraR = ds * (0.42 + pulse * 0.12 + waveBoost * 0.05);
    const auraSpr = getCrimsonAuraSprite();
    if (auraSpr) {
      ctx.globalAlpha = alpha * Math.min(1, (tf ? 0.30 : 0.22) + pulse * 0.45 + waveBoost * 0.22);
      ctx.drawImage(auraSpr, -auraR, -auraR, auraR * 2, auraR * 2);
    }

    ctx.globalAlpha = alpha * Math.min(1, 0.26 + pulse * 0.56 + waveBoost * 0.20);
    ctx.strokeStyle = (tf && tf.showEnraged) ? '#fef08a' : ((pulse > 0.65 || waveBoost > 0.35) ? '#fca5a5' : '#ef4444');
    ctx.lineWidth = 4.2 + pulse * 4.8 + waveBoost * 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, ds * 0.42 + pulse * 26 + waveBoost * 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 3. Main high-res Project 1141 Sokol / RA-RA-RASPUTIN sprite
  if (spr && spr.complete && spr.naturalWidth > 0) {
    ctx.drawImage(spr, -ds * 0.5, -ds * 0.5, ds, ds);
  }

  // 4. Progressive hull battle damage in RA-RA-RASPUTIN phase
  const hullDmgStage = getSokolHullDamageStage(e);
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
        ctx.fillStyle = i % 2 === 0
          ? `rgba(249, 115, 22, ${0.84 * flick})`
          : `rgba(250, 204, 21, ${0.86 * flick})`;
        ctx.beginPath();
        ctx.arc(ax, ay, Math.max(1.5, ar * 0.56 * flick), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 5. Phase 1 Destructible Rotating Naval Turrets (hidden once RA-RA-RASPUTIN takes over)
  if (!isEnraged) {
    const intactSpr = sprites.sokolTurret;
    const damagedSpr = sprites.sokolTurretDamaged;
    const destroyedSpr = sprites.sokolTurretDestroyed;
    const shipAng = e.angle || 0;

    for (let i = 0; i < sys.turrets.length; i++) {
      const t = sys.turrets[i];
      const lx = t.right * scaleRatio;
      const ly = -t.fwd * scaleRatio;
      const stage = getSokolTurretDamageStage(t);
      const tSize = Math.max(24, t.r * 2.18 * scaleRatio);

      ctx.save();
      ctx.translate(lx, ly);

      if (stage === 'destroyed') {
        if (destroyedSpr && destroyedSpr.complete && destroyedSpr.naturalWidth > 0) {
          ctx.drawImage(destroyedSpr, -tSize * 0.5, -tSize * 0.5, tSize, tSize);
        } else {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(0, 0, tSize * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
        // Subtle ember flicker in destroyed mount
        const em = 0.5 + 0.5 * Math.sin(time * 12 + i * 1.9);
        ctx.fillStyle = `rgba(249, 115, 22, ${0.35 + em * 0.35})`;
        ctx.beginPath();
        ctx.arc(0, 0, 5.5 * scaleRatio, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Rotate turret sprite cleanly toward its independent aimAngle
        const localAim = (t.aimAngle || shipAng) - shipAng;
        ctx.rotate(localAim);
        if (t.recoil > 0) {
          ctx.translate(0, t.recoil * 4.5 * scaleRatio);
        }
        const tSpr = (stage === 'burning' || stage === 'smoking') && damagedSpr && damagedSpr.complete
          ? damagedSpr
          : intactSpr;
        if (tSpr && tSpr.complete && tSpr.naturalWidth > 0) {
          ctx.drawImage(tSpr, -tSize * 0.5, -tSize * 0.5, tSize, tSize);
        } else {
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.arc(0, 0, tSize * 0.38, 0, Math.PI * 2);
          ctx.fill();
        }

        // Hit flash overlay
        if (t.hitFlash > 0) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = `rgba(254, 240, 138, ${Math.min(0.85, t.hitFlash * 5)})`;
          ctx.beginPath();
          ctx.arc(0, 0, tSize * 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalCompositeOperation = 'source-over';
        }

        // Flame indicator on critically damaged burning turret
        if (stage === 'burning') {
          const flick = 0.65 + 0.35 * Math.sin(time * 22 + i * 2.7);
          ctx.fillStyle = `rgba(249, 115, 22, ${0.82 * flick})`;
          ctx.beginPath();
          ctx.arc(0, 2 * scaleRatio, 6.5 * scaleRatio * flick, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  ctx.restore();
  return true;
}

/**
 * Renders RA-RA-RASPUTIN's inward-rushing cursed crimson & whitewater wake-wave crescents on Hard Deck,
 * using bespoke 2-frame animated pixel-art wave sprites when loaded (with procedural arc fallback).
 */
export function drawSokolWaves(ctx, waves, time, playerPlane = 0, sprites = null) {
  if (!Array.isArray(waves) || waves.length === 0) return;
  const planeAlpha = playerPlane === 0 ? 1.0 : 0.42;
  const sprA = sprites && sprites.sokolWaveA && sprites.sokolWaveA.complete && sprites.sokolWaveA.naturalWidth > 0 ? sprites.sokolWaveA : null;
  const sprB = sprites && sprites.sokolWaveB && sprites.sokolWaveB.complete && sprites.sokolWaveB.naturalWidth > 0 ? sprites.sokolWaveB : null;
  const hasSprite = Boolean(sprA || sprB);

  ctx.save();
  for (let i = 0; i < waves.length; i++) {
    const w = waves[i];
    const lifeFrac = Math.max(0, Math.min(1, w.life / Math.max(0.01, w.maxLife)));
    const fade = Math.min(1, lifeFrac * 2.2) * (w.hitPlayer ? 0.35 : 1.0) * planeAlpha;
    if (fade <= 0.02) continue;

    if (hasSprite) {
      const frameIdx = Math.floor(time * 9.5 + i * 0.7) % 2;
      const spr = (frameIdx === 0 ? sprA : sprB) || sprA || sprB;
      // Match sprite width smoothly to the expanding wave chord length (2 * arcRadius * sin(arcHalfRad))
      const chordW = Math.max(76, 2.25 * w.arcRadius * Math.sin(w.arcHalfRad || 0.34));
      const waveH = chordW * 0.64;

      ctx.save();
      ctx.translate(w.x, w.y);
      ctx.rotate(w.angle + Math.PI * 0.5);
      ctx.globalAlpha = fade;
      // Subtle crimson occult wake glow directly underneath the curling wave crest
      ctx.fillStyle = `rgba(220, 38, 38, ${(0.24 * fade).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, waveH * 0.10, chordW * 0.46, waveH * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.drawImage(spr, -chordW * 0.5, -waveH * 0.38, chordW, waveH);
      ctx.restore();
      continue;
    }

    const cx = w.x - Math.cos(w.angle) * w.arcRadius;
    const cy = w.y - Math.sin(w.angle) * w.arcRadius;
    const a0 = w.angle - w.arcHalfRad;
    const a1 = w.angle + w.arcHalfRad;
    const pulse = 0.5 + 0.5 * Math.sin(time * 16 + i * 1.4);

    // Procedural fallback if sprites haven't finished loading
    ctx.strokeStyle = `rgba(220, 38, 38, ${(0.36 + pulse * 0.22) * fade})`;
    ctx.lineWidth = (w.thickness || 20) * 1.45;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, w.arcRadius, a0, a1);
    ctx.stroke();

    ctx.strokeStyle = `rgba(248, 113, 113, ${(0.68 + pulse * 0.18) * fade})`;
    ctx.lineWidth = (w.thickness || 20) * 0.85;
    ctx.beginPath();
    ctx.arc(cx, cy, w.arcRadius + 2, a0, a1);
    ctx.stroke();

    ctx.strokeStyle = `rgba(240, 249, 255, ${(0.88 + pulse * 0.12) * fade})`;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(cx, cy, w.arcRadius + 6, a0 + 0.04, a1 - 0.04);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws a subtle eerie crimson screen tint and pulsing blood-red vignette while RA-RA-RASPUTIN is active.
 */
export function drawRasputinScreenTint(ctx, W, H, time, activeIntensity = 0, wavePulseFlash = 0, beatPulse = null) {
  if (activeIntensity <= 0.01) return;
  const pulse = (beatPulse !== null && beatPulse !== undefined && Number.isFinite(beatPulse))
    ? Math.max(0, Math.min(1, beatPulse))
    : (0.5 + 0.5 * Math.sin(time * 6.5));
  const boost = Math.max(0, Math.min(1, wavePulseFlash || 0));

  ctx.save();
  // Subtle full-screen crimson atmospheric tint pulsing noticeably on strong beats
  const washAlpha = activeIntensity * (0.06 + pulse * 0.085 + boost * 0.035);
  ctx.fillStyle = `rgba(185, 28, 28, ${washAlpha.toFixed(3)})`;
  ctx.fillRect(0, 0, W, H);

  // Pulsing occult crimson radial vignette blitted from cached offscreen texture
  const vgSpr = getRasputinVignetteSprite();
  if (vgSpr) {
    ctx.globalAlpha = Math.min(1, activeIntensity * (0.28 + pulse * 0.28 + boost * 0.10));
    ctx.drawImage(vgSpr, 0, 0, W, H);
  }
  ctx.restore();
}

/**
 * Renders the 11.2-second theatrical Sokol / RA-RA-RASPUTIN exorcism & capsizing death cutscene.
 */
export function drawSokolDeathCinematic(ctx, seq, time, sprites) {
  if (!seq) return;
  const pose = computeSokolDeathPose(seq);
  const ds = seq.drawSize || SOKOL_BOSS_CONFIG.drawSize;

  ctx.save();

  // Persistent sunken landmark fading in beneath the final ocean surge
  if (pose.sunkAlpha > 0.01) {
    const sunkSpr = sprites.sokolSunk;
    const sSize = SOKOL_BOSS_CONFIG.sunkLandmark.drawSize;
    ctx.save();
    ctx.translate(pose.wreckX, pose.wreckY);
    ctx.rotate(pose.angle + Math.PI * 0.5);
    ctx.globalAlpha = pose.sunkAlpha;
    if (sunkSpr && sunkSpr.complete && sunkSpr.naturalWidth > 0) {
      ctx.drawImage(sunkSpr, -sSize * 0.5, -sSize * 0.5, sSize, sSize);
    }
    ctx.restore();
  }

  // Dying RA-RA-RASPUTIN hull shaking, losing its crimson spirit, and capsizing into foam
  if (pose.alpha > 0.01) {
    const spr = pose.crimsonAlpha > 0.2
      ? (sprites.sokolRasputin || sprites.sokolBoss)
      : (sprites.sokolBoss || sprites.sokolRasputin);
    ctx.save();
    ctx.translate(pose.x, pose.y);
    ctx.rotate(pose.angle + Math.PI * 0.5);
    ctx.scale(pose.scale, pose.scale);
    ctx.globalAlpha = pose.alpha;

    if (pose.crimsonAlpha > 0.02) {
      const auraR = ds * (0.48 + (1 - pose.crimsonAlpha) * 0.25);
      ctx.strokeStyle = `rgba(239, 68, 68, ${pose.crimsonAlpha * 0.65})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (spr && spr.complete && spr.naturalWidth > 0) {
      ctx.drawImage(spr, -ds * 0.5, -ds * 0.5, ds, ds);
    }
    ctx.restore();
  }

  // Ocean splash foam burst during capsize/splash phases
  if (pose.splashProgress > 0.01) {
    const sp = pose.splashProgress;
    const r = 45 + sp * 180;
    ctx.save();
    ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - sp * 0.75) * 0.85})`;
    ctx.lineWidth = Math.max(2, 16 * (1 - sp * 0.6));
    ctx.beginPath();
    ctx.arc(pose.wreckX, pose.wreckY, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Renders the permanent sunken Project 1141 Sokol wreckage landmark on the ocean surface.
 */
export function drawSunkSokolLandmark(ctx, lm, time, sprites, alpha = 1) {
  if (!lm) return;
  const ds = lm.drawSize || SOKOL_BOSS_CONFIG.sunkLandmark.drawSize;
  const spr = sprites.sokolSunk;
  const bob = Math.sin(time * 1.9) * 3.0;
  const rock = Math.sin(time * 1.3) * 0.03;

  ctx.save();
  ctx.translate(lm.x, lm.y + bob);
  ctx.globalAlpha = alpha;

  // Expanding gentle ocean ripples around the sunken hydrofoil
  for (let rIdx = 0; rIdx < 2; rIdx++) {
    const prog = ((time * 0.34 + rIdx * 0.5) % 1);
    const rad = ds * (0.34 + prog * 0.24);
    ctx.strokeStyle = `rgba(186, 230, 253, ${(1 - prog) * 0.34 * alpha})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.save();
  ctx.rotate((lm.angle || 0) + Math.PI * 0.5 + rock);
  if (spr && spr.complete && spr.naturalWidth > 0) {
    ctx.drawImage(spr, -ds * 0.5, -ds * 0.5, ds, ds);
  }
  ctx.restore();

  // Friendly callout tag when player flies near the waving Soviet sailors
  if (lm.nearPlayer) {
    ctx.font = '800 10px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(-108, ds * 0.42, 216, 20, 8);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.fillText('★ P-1141 SOKOL WRECK • SAILORS WAVING ★', 0, ds * 0.42 + 14);
  }

  ctx.restore();
}
