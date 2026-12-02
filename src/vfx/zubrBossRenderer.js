// ============================================================
// PROJECT 12322 "ZUBR" -> "MATRYOSHKA WARLORD" RENDERER
// ============================================================
// Renders Zubr's foaming hover-skirt air cushion, drift rooster-tail,
// 3-fan stern backblast cone, crisp hull / Matryoshka Warlord sprites,
// spinning shrouded stern fan blurs, Phase 1 subsystem pads, Phase 2
// Contact Sea Mines & Ogon Ring telegraph, death collapse & wreck landmark.

import {
  ZUBR_BOSS_CONFIG,
  getZubrSubsystemStage,
  computeZubrDeathPose
} from '../engine/zubrBossSystem.js';
import { drawSpriteSilhouetteShadow } from './spriteBankShadow.js';

export function drawZubrBossVisuals(ctx, bossEnemy, sprites, time = 0, {
  isNightOps = false,
  fillOutlinedText = null
} = {}) {
  const sys = bossEnemy && bossEnemy.zubrSys;
  if (!ctx || !sys) return;

  const isImgReady = (img) => Boolean(img && img.complete && img.naturalWidth > 0);
  const useEnragedSprite = Boolean(
    bossEnemy._enrageTransform
      ? bossEnemy._enrageTransform.showEnraged
      : sys.enraged
  );
  const rawImg = (useEnragedSprite && sprites && sprites.zubrMatryoshka)
    ? sprites.zubrMatryoshka
    : (sprites && sprites.zubrBoss ? sprites.zubrBoss : null);
  const hullImg = isImgReady(rawImg)
    ? rawImg
    : (sprites && isImgReady(sprites.zubrBoss) ? sprites.zubrBoss : null);

  const drawH = bossEnemy.drawSize || ZUBR_BOSS_CONFIG.drawSize;
  const aspect = hullImg && hullImg.naturalHeight > 0
    ? (hullImg.naturalWidth / hullImg.naturalHeight)
    : (346 / 540);
  const drawW = drawH * aspect;
  const rot = (bossEnemy.angle || 0) + Math.PI * 0.5;
  const scale = drawH / 480;

  // 1. Roaring sea-spray drift wake trail behind the air cushion
  if (sys.sprayTrail && sys.sprayTrail.length > 0) {
    ctx.save();
    for (let i = 0; i < sys.sprayTrail.length; i++) {
      const sp = sys.sprayTrail[i];
      const frac = Math.max(0, sp.life / Math.max(0.01, sp.maxLife));
      const rad = sp.r * (0.8 + (1 - frac) * 0.7);
      const grad = ctx.createRadialGradient(sp.x, sp.y, 4, sp.x, sp.y, rad);
      if (sp.enraged) {
        grad.addColorStop(0, `rgba(254, 240, 138, ${(frac * 0.30).toFixed(3)})`);
        grad.addColorStop(0.5, `rgba(251, 146, 60, ${(frac * 0.22).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(224, 242, 254, 0)');
      } else {
        grad.addColorStop(0, `rgba(224, 242, 254, ${(frac * 0.38).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(125, 211, 252, ${(frac * 0.20).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(125, 211, 252, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Ogon Ring Barrage telegraph ring (Phase 2)
  if (sys.ogonRingWarn) {
    const u = Math.max(0, Math.min(1, sys.ogonRingWarn.elapsed / Math.max(0.05, sys.ogonRingWarn.duration)));
    const maxR = ZUBR_BOSS_CONFIG.ogonRing.ringTelegraphRadiusPx;
    const strobe = 0.55 + 0.45 * Math.sin(time * (16 + u * 24));
    ctx.save();
    ctx.strokeStyle = `rgba(251, 191, 36, ${(0.45 + strobe * 0.45).toFixed(3)})`;
    ctx.lineWidth = 3 + u * 2.5;
    ctx.setLineDash([16, 10]);
    ctx.lineDashOffset = -time * 90;
    ctx.beginPath();
    ctx.arc(bossEnemy.x, bossEnemy.y, maxR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = `rgba(244, 63, 94, ${(0.35 + u * 0.5).toFixed(3)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(bossEnemy.x, bossEnemy.y, Math.max(40, maxR * (1 - u)), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 3. 360-degree foaming air-cushion sea-spray cushion ring under the hover-skirt
  ctx.save();
  ctx.translate(bossEnemy.x, bossEnemy.y);
  ctx.rotate(rot);
  const pulseR = 1 + 0.04 * Math.sin(sys.skirtPulse);
  const sprayR = drawH * 0.60 * pulseR;
  ctx.save();
  ctx.scale((drawW * 0.72) / (drawH * 0.60), 1);
  const sprayGrad = ctx.createRadialGradient(0, 0, sprayR * 0.48, 0, 0, sprayR);
  sprayGrad.addColorStop(0, 'rgba(224, 242, 254, 0.34)');
  sprayGrad.addColorStop(0.58, sys.enraged ? 'rgba(251, 146, 60, 0.22)' : 'rgba(186, 230, 253, 0.22)');
  sprayGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
  ctx.fillStyle = sprayGrad;
  ctx.beginPath();
  ctx.arc(0, 0, sprayR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Stern 3-Fan Backblast Wind-Tunnel Cone (visualizing the pushback zone!)
  const coneLen = ZUBR_BOSS_CONFIG.fanWash.coneLengthPx;
  const sternBaseY = drawH * 0.44;
  const washGrad = ctx.createLinearGradient(0, sternBaseY, 0, sternBaseY + coneLen);
  washGrad.addColorStop(0, sys.enraged ? 'rgba(254, 240, 138, 0.32)' : 'rgba(224, 242, 254, 0.26)');
  washGrad.addColorStop(0.55, sys.enraged ? 'rgba(251, 146, 60, 0.14)' : 'rgba(125, 211, 252, 0.12)');
  washGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
  ctx.fillStyle = washGrad;
  ctx.beginPath();
  ctx.moveTo(-drawW * 0.40, sternBaseY);
  ctx.lineTo(drawW * 0.40, sternBaseY);
  ctx.lineTo(drawW * 0.40 + coneLen * 0.48, sternBaseY + coneLen);
  ctx.lineTo(-drawW * 0.40 - coneLen * 0.48, sternBaseY + coneLen);
  ctx.closePath();
  ctx.fill();

  // Animated wind-streamlines shooting out of the 3 shrouded fans
  ctx.strokeStyle = sys.enraged ? 'rgba(254, 240, 138, 0.42)' : 'rgba(224, 242, 254, 0.40)';
  ctx.lineWidth = 2.0;
  for (let fi = -1; fi <= 1; fi++) {
    const fx = fi * (92 * scale);
    const march = ((time * (sys.enraged ? 4.8 : 3.2) + (fi + 1) * 0.33) % 1);
    const y0 = sternBaseY + march * (coneLen * 0.68);
    const y1 = y0 + 52;
    ctx.beginPath();
    ctx.moveTo(fx, y0);
    ctx.lineTo(fx + fi * 14, y1);
    ctx.stroke();
  }
  ctx.restore();

  // 5. Crisp sprite-shaped contact shadow directly on the ocean surface
  if (hullImg) {
    drawSpriteSilhouetteShadow(ctx, hullImg, {
      x: bossEnemy.x,
      y: bossEnemy.y,
      rotation: rot,
      w: drawW,
      h: drawH,
      scaleX: 1,
      scaleY: 1,
      skewY: 0,
      offsetX: 14,
      offsetY: 18,
      shadowScale: 1.02,
      alpha: isNightOps ? 0.22 : 0.34
    });
  }

  // 6. Main Hovercraft Hull / Matryoshka Warlord Sprite + Spinning Stern Fans
  ctx.save();
  ctx.translate(bossEnemy.x, bossEnemy.y);
  ctx.rotate(rot);

  // Subtle hover-bob & charge tilt feel
  if (sys.slideState === 'telegraph') {
    const jitter = Math.sin(time * 42) * 3.5;
    ctx.translate(jitter, 0);
  }

  if (hullImg) {
    ctx.drawImage(hullImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
  }

  // Hit flash white wash on direct damage
  if ((bossEnemy.hitFlash || 0) > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.42, bossEnemy.hitFlash * 2.1).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, drawW * 0.44, drawH * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3 Spinning Shrouded Stern Turbine Blades (aligned directly to the 3 circular stern fan ducts)
  const fanY = drawH * 0.355;
  const fanOffsets = [-drawW * 0.31, 0, drawW * 0.31];
  const fanR = 36 * scale;
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(fanOffsets[i], fanY);
    ctx.rotate(sys.fanSpin * (i === 1 ? -1 : 1));
    ctx.strokeStyle = sys.enraged ? 'rgba(254, 240, 138, 0.72)' : 'rgba(226, 232, 240, 0.52)';
    ctx.lineWidth = 3.2 * scale;
    for (let b = 0; b < 4; b++) {
      const ba = (b / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ba) * fanR, Math.sin(ba) * fanR);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Glowing Bow Assault Ramp launch indicator when deploying Matryoshka Hover-Skiffs
  if (sys.rampOpen > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rampY = -drawH * 0.42;
    const rampG = ctx.createRadialGradient(0, rampY, 4, 0, rampY, 56 * scale);
    rampG.addColorStop(0, `rgba(254, 240, 138, ${(sys.rampOpen * 0.72).toFixed(3)})`);
    rampG.addColorStop(0.55, `rgba(249, 115, 22, ${(sys.rampOpen * 0.44).toFixed(3)})`);
    rampG.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = rampG;
    ctx.beginPath();
    ctx.arc(0, rampY, 56 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Enrage transformation bright golden-crimson flash halo
  if (bossEnemy._enrageTransform) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const tfPulse = 0.35 + 0.55 * Math.sin(time * 36);
    ctx.strokeStyle = `rgba(253, 224, 71, ${Math.max(0.15, tfPulse).toFixed(3)})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, drawW * 0.52, drawH * 0.51, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  // 7. Phase 1 Destructible Subsystem Reticles & Mini HP Bars
  if (!sys.enraged) {
    for (let i = 0; i < sys.subsystems.length; i++) {
      const s = sys.subsystems[i];
      const stage = getZubrSubsystemStage(s);
      if (stage === 'destroyed') {
        // Scorched crater glow
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.beginPath();
        ctx.arc(s.wx, s.wy, 14 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }
      const frac = Math.max(0, Math.min(1, s.hp / Math.max(1, s.maxHp)));
      const col = stage === 'damaged' ? '#fb923c' : '#fde047';
      const pulse = 0.65 + 0.35 * Math.sin(time * 7 + i * 1.4);

      ctx.save();
      ctx.strokeStyle = s.hitFlash > 0 ? '#ffffff' : col;
      ctx.globalAlpha = s.hitFlash > 0 ? 1 : (0.55 + 0.35 * pulse);
      ctx.lineWidth = 2.4;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -time * 24;
      ctx.beginPath();
      ctx.arc(s.wx, s.wy, s.r * scale * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Crisp mini HP bar above subsystem
      const bw = 46;
      const bh = 5;
      const bx = s.wx - bw * 0.5;
      const by = s.wy - s.r * scale * 0.92 - 8;
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = frac > 0.5 ? '#fde047' : '#fb7185';
      ctx.fillRect(bx, by, bw * frac, bh);
      ctx.restore();
    }
  }

  // 8. Phase 2 Shootable Floating Contact Sea Mines
  if (sys.seaMines && sys.seaMines.length > 0) {
    for (let i = 0; i < sys.seaMines.length; i++) {
      const m = sys.seaMines[i];
      const blink = 0.55 + 0.45 * Math.sin(time * 12 + m.id);
      ctx.save();
      ctx.translate(m.x, m.y);
      // Water ripple ring
      ctx.strokeStyle = `rgba(186, 230, 253, ${(0.28 + 0.2 * blink).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, m.r + 7 + blink * 5, 0, Math.PI * 2);
      ctx.stroke();

      // Spiked naval mine silhouette
      ctx.fillStyle = m.hitFlash > 0 ? '#ffffff' : '#1e293b';
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2.2;
      for (let sp = 0; sp < 8; sp++) {
        const sa = (sp / 8) * Math.PI * 2 + time * 0.45;
        ctx.beginPath();
        ctx.moveTo(Math.cos(sa) * (m.r * 0.7), Math.sin(sa) * (m.r * 0.7));
        ctx.lineTo(Math.cos(sa) * (m.r + 6), Math.sin(sa) * (m.r + 6));
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, m.r * 0.76, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Blinking crimson-gold core beacon
      ctx.fillStyle = blink > 0.7 ? '#fde047' : '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '900 8px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      if (typeof fillOutlinedText === 'function') {
        fillOutlinedText('MINE!', 0, -m.r - 8, '#fde047', '#000', 2.4);
      } else {
        ctx.fillStyle = '#fde047';
        ctx.fillText('MINE!', 0, -m.r - 8);
      }
      ctx.restore();
    }
  }

  // 9. Clear telegraph callouts ABOVE the hull so they stay legible
  if (sys.slideState === 'telegraph' || sys.ogonRingWarn) {
    const label = sys.ogonRingWarn ? '⚠ 140mm OGON RING BARRAGE! ⚠' : '⚠ MATRYOSHKA POWERSLIDE CHARGE! ⚠';
    const col = sys.ogonRingWarn ? '#fde047' : '#fda4af';
    ctx.save();
    ctx.font = '900 13px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    const ty = bossEnemy.y - drawH * 0.52 - 14;
    if (typeof fillOutlinedText === 'function') {
      fillOutlinedText(label, bossEnemy.x, ty, col, '#020617', 4.0);
    } else {
      ctx.fillStyle = col;
      ctx.fillText(label, bossEnemy.x, ty);
    }
    ctx.restore();
  }
}

export function drawZubrDeathCinematic(ctx, seq, sprites, time = 0) {
  if (!ctx || !seq) return;
  const pose = computeZubrDeathPose(seq);
  const hullImg = (sprites && sprites.zubrMatryoshka) || (sprites && sprites.zubrBoss) || null;
  const wreckImg = sprites && sprites.zubrWreck ? sprites.zubrWreck : null;
  const baseSize = seq.drawSize || ZUBR_BOSS_CONFIG.drawSize;
  const rot = pose.angle + Math.PI * 0.5;

  // Expanding whitewater collapse ring
  ctx.save();
  const fg = ctx.createRadialGradient(pose.x, pose.y, 16, pose.x, pose.y, pose.foamRadius);
  fg.addColorStop(0, 'rgba(224, 242, 254, 0.45)');
  fg.addColorStop(0.6, 'rgba(56, 189, 248, 0.22)');
  fg.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(pose.x, pose.y, pose.foamRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (wreckImg && pose.wreckAlpha > 0.01) {
    const wH = ZUBR_BOSS_CONFIG.wreckLandmark.drawSize;
    const wW = wH * (wreckImg.naturalWidth / Math.max(1, wreckImg.naturalHeight));
    ctx.save();
    ctx.globalAlpha = pose.wreckAlpha;
    ctx.translate(pose.wreckX, pose.wreckY);
    ctx.rotate(rot);
    ctx.drawImage(wreckImg, -wW * 0.5, -wH * 0.5, wW, wH);
    ctx.restore();
  }

  if (hullImg && pose.hullAlpha > 0.01) {
    const hH = baseSize * pose.scale;
    const hW = hH * (hullImg.naturalWidth / Math.max(1, hullImg.naturalHeight));
    ctx.save();
    ctx.globalAlpha = pose.hullAlpha;
    ctx.translate(pose.x, pose.y);
    ctx.rotate(rot);
    ctx.drawImage(hullImg, -hW * 0.5, -hH * 0.5, hW, hH);
    if (pose.phase === 'rupture') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(251, 146, 60, ${(0.25 + 0.25 * Math.sin(time * 28)).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, hW * 0.46, hH * 0.46, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawZubrWreckLandmark(ctx, lm, sprites, time = 0) {
  if (!ctx || !lm) return;
  const img = sprites && sprites.zubrWreck ? sprites.zubrWreck : null;
  const sz = lm.drawSize || ZUBR_BOSS_CONFIG.wreckLandmark.drawSize;
  const rot = (lm.angle || 0) + Math.PI * 0.5;

  ctx.save();
  ctx.translate(lm.x, lm.y);

  // Subtle oil sheen & gentle ocean swell ring around the sunken assault hovercraft
  const pulse = 0.5 + 0.5 * Math.sin(time * 1.9);
  const og = ctx.createRadialGradient(0, 0, sz * 0.14, 0, 0, sz * 0.58);
  og.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
  og.addColorStop(0.55, `rgba(186, 230, 253, ${(0.12 + 0.08 * pulse).toFixed(3)})`);
  og.addColorStop(1, 'rgba(186, 230, 253, 0)');
  ctx.fillStyle = og;
  ctx.beginPath();
  ctx.arc(0, 0, sz * 0.58, 0, Math.PI * 2);
  ctx.fill();

  if (img) {
    const w = sz * (img.naturalWidth / Math.max(1, img.naturalHeight));
    ctx.rotate(rot);
    ctx.drawImage(img, -w * 0.5, -sz * 0.5, w, sz);
  }
  ctx.restore();
}
