// ============================================================
// ZONE 4 FINALE BOSS RENDERER (VVP-6 RODINA-MAT & BARTINI A-57 SPUTNIK)
// ============================================================

import {
  getZone4BossConfig,
  getZone4SubsystemStage,
  computeZone4DeathPose
} from '../engine/zone4BossSystem.js';
import { drawSpriteSilhouetteShadow } from './spriteBankShadow.js';

const isImgReady = (img) => Boolean(img && img.complete && img.naturalWidth > 0);

function resolveZone4HullSprite(bossEnemy, sprites) {
  const sys = bossEnemy && bossEnemy.z4Sys;
  if (!sys || !sprites) return null;
  const useEnraged = Boolean(
    bossEnemy._enrageTransform
      ? bossEnemy._enrageTransform.showEnraged
      : sys.enraged
  );
  if (sys.variant === 'a57') {
    const raw = useEnraged ? sprites.a57Sputnik : sprites.a57Boss;
    return isImgReady(raw) ? raw : (isImgReady(sprites.a57Boss) ? sprites.a57Boss : null);
  }
  const raw = useEnraged ? sprites.vvp6Rodinamat : sprites.vvp6Boss;
  return isImgReady(raw) ? raw : (isImgReady(sprites.vvp6Boss) ? sprites.vvp6Boss : null);
}

export function drawZone4BossVisuals(ctx, bossEnemy, sprites, time = 0, {
  isNightOps = false,
  fillOutlinedText = null
} = {}) {
  const sys = bossEnemy && bossEnemy.z4Sys;
  if (!ctx || !sys) return;

  const cfg = getZone4BossConfig(sys.variant);
  const hullImg = resolveZone4HullSprite(bossEnemy, sprites);
  const drawH = bossEnemy.drawSize || cfg.drawSize;
  const aspect = hullImg && hullImg.naturalHeight > 0
    ? (hullImg.naturalWidth / hullImg.naturalHeight)
    : (sys.variant === 'a57' ? 0.76 : 0.76);
  const drawW = drawH * aspect;
  const rot = (bossEnemy.angle || 0) + Math.PI * 0.5;
  const scale = drawH / cfg.baseRefSize;

  // 1. Bartini A-57 Hydro-Ski Ocean Wake / Orbital Plasma Wake
  if (sys.variant === 'a57' && sys.wakeCells && sys.wakeCells.length > 0) {
    ctx.save();
    if (sys.enraged) ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < sys.wakeCells.length; i++) {
      const c = sys.wakeCells[i];
      const frac = Math.max(0, c.life / Math.max(0.01, c.maxLife));
      const r = c.r * (0.85 + (1 - frac) * 0.70);
      const grad = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, r);
      if (sys.enraged) {
        grad.addColorStop(0, `rgba(254, 240, 138, ${(frac * 0.52).toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(56, 189, 248, ${(frac * 0.34).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      } else {
        grad.addColorStop(0, `rgba(240, 249, 255, ${(frac * 0.42).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(125, 211, 252, ${(frac * 0.22).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(125, 211, 252, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Rodina-Mat Rotor Downwash Vortex Ring (Angels 20)
  if (sys.variant === 'vvp6' && sys.rotorVortex) {
    const rv = sys.rotorVortex;
    ctx.save();
    if (rv.phase === 'charging') {
      const u = Math.max(0, Math.min(1, rv.elapsed / Math.max(0.05, rv.duration)));
      const strobe = 0.55 + 0.45 * Math.sin(time * (18 + u * 22));
      ctx.strokeStyle = `rgba(251, 146, 60, ${(0.55 + strobe * 0.40).toFixed(3)})`;
      ctx.lineWidth = 3.5 + u * 2.5;
      ctx.setLineDash([20, 10]);
      ctx.lineDashOffset = -time * 120;
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, rv.maxR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const vg = ctx.createRadialGradient(bossEnemy.x, bossEnemy.y, 40, bossEnemy.x, bossEnemy.y, rv.maxR);
      vg.addColorStop(0, `rgba(254, 240, 138, ${(0.12 + u * 0.16).toFixed(3)})`);
      vg.addColorStop(0.7, `rgba(239, 68, 68, ${(0.08 + u * 0.14).toFixed(3)})`);
      vg.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = vg;
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, rv.maxR, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const u = Math.max(0, Math.min(1, rv.elapsed / Math.max(0.05, rv.duration)));
      const a = Math.max(0, 1 - u);
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(253, 224, 71, ${(a * 0.92).toFixed(3)})`;
      ctx.lineWidth = 14 * a + 2;
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, rv.maxR * (0.4 + 0.6 * u), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Bartini A-57 VTOL Lift-Jet Steam Shock-Ring & Supersonic Mach Cone!
  if (sys.variant === 'a57' && sys.vtolShockRing) {
    const vr = sys.vtolShockRing;
    ctx.save();
    if (vr.phase === 'charging') {
      const u = Math.max(0, Math.min(1, vr.elapsed / Math.max(0.05, vr.duration)));
      const strobe = 0.5 + 0.5 * Math.sin(time * (16 + u * 24));
      ctx.strokeStyle = `rgba(186, 230, 253, ${(0.50 + strobe * 0.44).toFixed(3)})`;
      ctx.lineWidth = 3.2 + u * 2.2;
      ctx.setLineDash([16, 10]);
      ctx.lineDashOffset = -time * 105;
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, vr.maxR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = `rgba(254, 240, 138, ${(0.45 + u * 0.45).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, Math.max(60, vr.maxR * (1 - u)), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const u = Math.max(0, Math.min(1, vr.elapsed / Math.max(0.05, vr.duration)));
      const a = Math.max(0, 1 - u);
      ctx.globalCompositeOperation = 'lighter';
      const sg = ctx.createRadialGradient(bossEnemy.x, bossEnemy.y, Math.max(20, vr.curR - 55), bossEnemy.x, bossEnemy.y, vr.curR + 20);
      sg.addColorStop(0, 'rgba(186, 230, 253, 0)');
      sg.addColorStop(0.65, `rgba(56, 189, 248, ${(a * 0.55).toFixed(3)})`);
      sg.addColorStop(0.92, `rgba(255, 255, 255, ${(a * 0.92).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, vr.curR + 20, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (sys.variant === 'a57' && sys.sonicCone) {
    const sc = sys.sonicCone;
    const halfA = cfg.sonicCone.halfAngleRad;
    const range = cfg.sonicCone.rangePx;
    ctx.save();
    ctx.translate(bossEnemy.x, bossEnemy.y);
    if (sc.phase === 'charging') {
      const u = Math.max(0, Math.min(1, sc.elapsed / Math.max(0.05, sc.duration)));
      const strobe = 0.55 + 0.45 * Math.sin(time * (18 + u * 24));
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.10 + u * 0.16 * strobe).toFixed(3)})`;
      ctx.strokeStyle = `rgba(250, 204, 21, ${(0.60 + u * 0.35).toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([16, 8]);
      ctx.lineDashOffset = -time * 130;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, range, sc.aimAngle - halfA, sc.aimAngle + halfA);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      const u = Math.max(0, Math.min(1, sc.elapsed / Math.max(0.05, sc.duration)));
      const a = Math.max(0, 1 - u);
      ctx.globalCompositeOperation = 'lighter';
      const cg = ctx.createRadialGradient(0, 0, 30, 0, 0, range);
      cg.addColorStop(0, `rgba(255, 255, 255, ${(a * 0.90).toFixed(3)})`);
      cg.addColorStop(0.55, `rgba(250, 204, 21, ${(a * 0.58).toFixed(3)})`);
      cg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, range, sc.aimAngle - halfA, sc.aimAngle + halfA);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Silhouette Drop Shadow
  if (hullImg) {
    const isAir = sys.variant === 'vvp6';
    drawSpriteSilhouetteShadow(ctx, hullImg, {
      x: bossEnemy.x,
      y: bossEnemy.y,
      rotation: rot,
      w: drawW,
      h: drawH,
      scaleX: 1,
      scaleY: 1,
      skewY: 0,
      offsetX: isAir ? 52 : 18,
      offsetY: isAir ? 64 : 22,
      shadowScale: isAir ? 0.88 : 1.0,
      alpha: isNightOps ? (isAir ? 0.16 : 0.22) : (isAir ? 0.24 : 0.34)
    });
  }

  // 5. Main Boss Hull / Enraged Persona Sprite
  ctx.save();
  ctx.translate(bossEnemy.x, bossEnemy.y);
  ctx.rotate(rot);

  if (hullImg) {
    ctx.drawImage(hullImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
  }

  // 5b. Animated Spinning Rotor Blur Discs over VVP-6's 6 Outrigger Hubs!
  if (sys.variant === 'vvp6' && cfg.rotorHubs) {
    ctx.save();
    for (let i = 0; i < cfg.rotorHubs.length; i++) {
      const hub = cfg.rotorHubs[i];
      // In rotated hull space (nose UP = -Y, right = +X)
      const hx = hub.right * scale;
      const hy = -hub.fwd * scale;
      const rr = 82 * scale;
      const spin = sys.rotorSpin * (i % 2 === 0 ? 1 : -1) + i * 0.9;

      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(spin);
      ctx.strokeStyle = sys.enraged ? 'rgba(253, 224, 71, 0.42)' : 'rgba(226, 232, 240, 0.26)';
      ctx.lineWidth = sys.enraged ? 3.2 : 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 1.45);
      ctx.stroke();

      ctx.strokeStyle = sys.enraged ? 'rgba(249, 115, 22, 0.45)' : 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 4;
      for (let b = 0; b < 3; b++) {
        const ba = (b / 3) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ba) * 14, Math.sin(ba) * 14);
        ctx.lineTo(Math.cos(ba) * rr, Math.sin(ba) * rr);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  if ((bossEnemy.hitFlash || 0) > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.38, bossEnemy.hitFlash * 2.0).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, drawW * 0.42, drawH * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (bossEnemy._enrageTransform) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const tfPulse = 0.35 + 0.55 * Math.sin(time * 36);
    ctx.strokeStyle = sys.variant === 'a57'
      ? `rgba(254, 240, 138, ${Math.max(0.18, tfPulse).toFixed(3)})`
      : `rgba(251, 146, 60, ${Math.max(0.18, tfPulse).toFixed(3)})`;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, 0, drawW * 0.48, drawH * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // 6. Rodina-Mat Sweeping Motherland Energy Saber Beam!
  if (sys.variant === 'vvp6' && sys.saberSweep) {
    const sw = sys.saberSweep;
    const range = cfg.saberSweep.rangePx;
    const halfArc = cfg.saberSweep.arcHalfRad;
    ctx.save();
    ctx.translate(bossEnemy.x, bossEnemy.y);
    if (sw.phase === 'charging') {
      const u = Math.max(0, Math.min(1, sw.elapsed / Math.max(0.05, sw.duration)));
      ctx.strokeStyle = `rgba(253, 224, 71, ${(0.45 + u * 0.45).toFixed(3)})`;
      ctx.fillStyle = `rgba(239, 68, 68, ${(0.08 + u * 0.12).toFixed(3)})`;
      ctx.lineWidth = 2.8;
      ctx.setLineDash([14, 8]);
      ctx.lineDashOffset = -time * 120;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, range, sw.baseAngle - halfArc, sw.baseAngle + halfArc);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.globalCompositeOperation = 'lighter';
      const ex = Math.cos(sw.curAngle) * range;
      const ey = Math.sin(sw.curAngle) * range;
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
      ctx.lineWidth = 28;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.92)';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 7. Phase 1 Destructible Subsystem Target Reticles & Mini HP Bars
  if (!sys.enraged) {
    for (let i = 0; i < sys.subsystems.length; i++) {
      const s = sys.subsystems[i];
      const stage = getZone4SubsystemStage(s);
      if (stage === 'destroyed') {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.74)';
        ctx.beginPath();
        ctx.arc(s.wx, s.wy, 18 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }
      const frac = Math.max(0, Math.min(1, s.hp / Math.max(1, s.maxHp)));
      const col = stage === 'damaged' ? '#fb923c' : (sys.variant === 'a57' ? '#7dd3fc' : '#fde047');
      const pulse = 0.65 + 0.35 * Math.sin(time * 7 + i * 1.3);

      ctx.save();
      ctx.strokeStyle = s.hitFlash > 0 ? '#ffffff' : col;
      ctx.globalAlpha = s.hitFlash > 0 ? 1 : (0.58 + 0.32 * pulse);
      ctx.lineWidth = 2.8;
      ctx.setLineDash([9, 5]);
      ctx.lineDashOffset = -time * 28;
      ctx.beginPath();
      ctx.arc(s.wx, s.wy, s.r * scale * 0.85, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const bw = 54;
      const bh = 5;
      const bx = s.wx - bw * 0.5;
      const by = s.wy - s.r * scale * 0.92 - 9;
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = frac > 0.5 ? col : '#fb7185';
      ctx.fillRect(bx, by, bw * frac, bh);
      ctx.restore();
    }
  }

  // 8. Crisp Unobstructed Telegraph Pill Badge (below portrait, clear of HUD!)
  let callout = null;
  let callCol = '#fde047';
  if (sys.variant === 'vvp6') {
    if (sys.saberSweep && sys.saberSweep.phase === 'charging') {
      callout = '⚔ MOTHERLAND SABER SWEEP INBOUND! ⚔';
      callCol = '#fde047';
    } else if (sys.rotorVortex && sys.rotorVortex.phase === 'charging') {
      callout = '🌀 6-ROTOR DOWNWASH VORTEX CHARGING! 🌀';
      callCol = '#fb923c';
    }
  } else if (sys.variant === 'a57') {
    if (sys.sonicCone && sys.sonicCone.phase === 'charging') {
      callout = '★ ORBITAL MACH CONE LOCKING • FLANK NOW! ★';
      callCol = '#fde047';
    } else if (sys.vtolShockRing && sys.vtolShockRing.phase === 'charging') {
      callout = '💥 VTOL LIFT-JET SHOCK RING CHARGING! 💥';
      callCol = '#7dd3fc';
    }
  }
  if (callout) {
    ctx.save();
    ctx.font = '900 13px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const ty = bossEnemy.y + Math.min(drawH * 0.24, 175);
    const tw = ctx.measureText(callout).width;
    const pw = tw + 26;
    const ph = 26;
    const px = bossEnemy.x - pw * 0.5;
    const py = ty - ph * 0.5;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.strokeStyle = callCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(px, py, pw, ph, 13);
    } else {
      ctx.rect(px, py, pw, ph);
    }
    ctx.fill();
    ctx.stroke();
    if (typeof fillOutlinedText === 'function') {
      fillOutlinedText(callout, bossEnemy.x, ty + 1, callCol, '#020617', 3.4);
    } else {
      ctx.fillStyle = callCol;
      ctx.fillText(callout, bossEnemy.x, ty + 1);
    }
    ctx.restore();
  }
}

export function drawZone4DeathCinematic(ctx, seq, sprites, time = 0) {
  if (!ctx || !seq) return;
  const variant = seq.variant || 'vvp6';
  const cfg = getZone4BossConfig(variant);
  const pose = computeZone4DeathPose(seq);
  const rawHull = variant === 'a57'
    ? ((sprites && sprites.a57Sputnik) || (sprites && sprites.a57Boss))
    : ((sprites && sprites.vvp6Rodinamat) || (sprites && sprites.vvp6Boss));
  const rawWreck = variant === 'a57' ? (sprites && sprites.a57Wreck) : (sprites && sprites.vvp6Wreck);
  const hullImg = isImgReady(rawHull) ? rawHull : null;
  const wreckImg = isImgReady(rawWreck) ? rawWreck : null;
  const rot = pose.angle + Math.PI * 0.5;

  ctx.save();
  const fg = ctx.createRadialGradient(pose.x, pose.y, 24, pose.x, pose.y, pose.splashRadius);
  fg.addColorStop(0, 'rgba(254, 240, 138, 0.48)');
  fg.addColorStop(0.55, 'rgba(249, 115, 22, 0.24)');
  fg.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(pose.x, pose.y, pose.splashRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (wreckImg && pose.wreckAlpha > 0.01) {
    const wH = cfg.wreckLandmark.drawSize;
    const wW = wH * (wreckImg.naturalWidth / Math.max(1, wreckImg.naturalHeight));
    ctx.save();
    ctx.globalAlpha = pose.wreckAlpha;
    ctx.translate(pose.wreckX, pose.wreckY);
    ctx.rotate(rot);
    ctx.drawImage(wreckImg, -wW * 0.5, -wH * 0.5, wW, wH);
    ctx.restore();
  }

  if (hullImg && pose.hullAlpha > 0.01) {
    const hH = (seq.drawSize || cfg.drawSize) * pose.scale;
    const hW = hH * (hullImg.naturalWidth / Math.max(1, hullImg.naturalHeight));
    ctx.save();
    ctx.globalAlpha = pose.hullAlpha;
    ctx.translate(pose.x, pose.y);
    ctx.rotate(rot);
    ctx.drawImage(hullImg, -hW * 0.5, -hH * 0.5, hW, hH);
    if (pose.phase === 'breakup') {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(253, 224, 71, ${(0.24 + 0.24 * Math.sin(time * 28)).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, hW * 0.44, hH * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawZone4WreckLandmark(ctx, lm, sprites, time = 0) {
  if (!ctx || !lm) return;
  const isA57 = lm.kind === 'a57_wreck';
  const rawImg = isA57 ? (sprites && sprites.a57Wreck) : (sprites && sprites.vvp6Wreck);
  const img = isImgReady(rawImg) ? rawImg : null;
  const cfg = getZone4BossConfig(isA57 ? 'a57' : 'vvp6');
  const sz = lm.drawSize || cfg.wreckLandmark.drawSize;
  const rot = (lm.angle || 0) + Math.PI * 0.5;

  ctx.save();
  ctx.translate(lm.x, lm.y);
  const pulse = 0.5 + 0.5 * Math.sin(time * 1.6);
  const og = ctx.createRadialGradient(0, 0, sz * 0.16, 0, 0, sz * 0.58);
  og.addColorStop(0, 'rgba(15, 23, 42, 0.40)');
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
