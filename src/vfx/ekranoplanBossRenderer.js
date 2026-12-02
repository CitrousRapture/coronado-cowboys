// ============================================================
// ZONE 3 DUAL-PLANE EKRANOPLAN BOSS RENDERER
// ============================================================
// Renders BOTH Project 903 "LUN" (Zmey Gorynych) and Beriev Be-2500
// (Frost Empress) across Hard Deck (WIG ground effect) & Angels 20:
// - Smooth altitude-transition scaling & shadow offset as the boss punches
//   through the cloud deck between planes!
// - Elemental wakes (ocean WIG cushion / Zmey dragon-fire / Frost Empress ice)
// - Phase 1 subsystem target reticles + mini HP bars
// - Phase 2 Stratospheric Blizzard Dome & shootable Cryo-Ice Mines
// - Theatrical death splashdown & permanent ocean wreck landmarks

import {
  getEkranoplanConfig,
  getEkranoplanSubsystemStage,
  computeEkranoplanDeathPose
} from '../engine/ekranoplanBossSystem.js';
import { drawSpriteSilhouetteShadow } from './spriteBankShadow.js';

const isImgReady = (img) => Boolean(img && img.complete && img.naturalWidth > 0);

function resolveEkranoplanHullSprite(bossEnemy, sprites) {
  const sys = bossEnemy && bossEnemy.ekSys;
  if (!sys || !sprites) return null;
  const useEnraged = Boolean(
    bossEnemy._enrageTransform
      ? bossEnemy._enrageTransform.showEnraged
      : sys.enraged
  );
  if (sys.variant === 'be2500') {
    const raw = useEnraged ? sprites.be2500Frost : sprites.be2500Boss;
    return isImgReady(raw) ? raw : (isImgReady(sprites.be2500Boss) ? sprites.be2500Boss : null);
  }
  const raw = useEnraged ? sprites.lunZmey : sprites.lunBoss;
  return isImgReady(raw) ? raw : (isImgReady(sprites.lunBoss) ? sprites.lunBoss : null);
}

export function drawEkranoplanBossVisuals(ctx, bossEnemy, sprites, time = 0, {
  isNightOps = false,
  fillOutlinedText = null
} = {}) {
  const sys = bossEnemy && bossEnemy.ekSys;
  if (!ctx || !sys) return;

  const cfg = getEkranoplanConfig(sys.variant);
  const hullImg = resolveEkranoplanHullSprite(bossEnemy, sprites);
  const vPlane = Number.isFinite(sys.visualPlane) ? sys.visualPlane : bossEnemy.plane;
  // Subtle altitude scale lift during cloud-punch transitions
  const altScale = 0.94 + vPlane * 0.12;
  const drawH = (bossEnemy.drawSize || cfg.drawSize) * altScale;
  const aspect = hullImg && hullImg.naturalHeight > 0
    ? (hullImg.naturalWidth / hullImg.naturalHeight)
    : (sys.variant === 'be2500' ? 0.96 : 0.72);
  const drawW = drawH * aspect;
  const rot = (bossEnemy.angle || 0) + Math.PI * 0.5;
  const scale = drawH / cfg.baseRefSize;

  // 1. Active-Plane Elemental / Ground-Effect Wake Trail
  if (sys.wakeCells && sys.wakeCells.length > 0) {
    ctx.save();
    if (sys.enraged) ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < sys.wakeCells.length; i++) {
      const c = sys.wakeCells[i];
      if (c.plane !== bossEnemy.plane) continue;
      const frac = Math.max(0, c.life / Math.max(0.01, c.maxLife));
      const r = c.r * (0.8 + (1 - frac) * 0.65);
      const grad = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, r);
      if (sys.enraged && sys.variant === 'lun') {
        grad.addColorStop(0, `rgba(254, 240, 138, ${(frac * 0.55).toFixed(3)})`);
        grad.addColorStop(0.5, `rgba(249, 115, 22, ${(frac * 0.36).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      } else if (sys.enraged && sys.variant === 'be2500') {
        grad.addColorStop(0, `rgba(224, 242, 254, ${(frac * 0.58).toFixed(3)})`);
        grad.addColorStop(0.5, `rgba(56, 189, 248, ${(frac * 0.36).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
      } else {
        grad.addColorStop(0, `rgba(224, 242, 254, ${(frac * 0.36).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(125, 211, 252, ${(frac * 0.18).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(125, 211, 252, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Be-2500 Frost Empress Stratospheric Blizzard Dome (Angels 20!)
  if (sys.blizzardDome && bossEnemy.plane === 1) {
    const bd = sys.blizzardDome;
    ctx.save();
    if (bd.phase === 'charging') {
      const u = Math.max(0, Math.min(1, bd.elapsed / Math.max(0.05, bd.duration)));
      const strobe = 0.55 + 0.45 * Math.sin(time * (15 + u * 25));
      ctx.strokeStyle = `rgba(186, 230, 253, ${(0.5 + strobe * 0.42).toFixed(3)})`;
      ctx.lineWidth = 3.2 + u * 2.5;
      ctx.setLineDash([18, 10]);
      ctx.lineDashOffset = -time * (70 + u * 110);
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, bd.maxR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const g = ctx.createRadialGradient(bossEnemy.x, bossEnemy.y, 24, bossEnemy.x, bossEnemy.y, bd.maxR);
      g.addColorStop(0, `rgba(186, 230, 253, ${(0.16 + u * 0.22).toFixed(3)})`);
      g.addColorStop(0.75, `rgba(56, 189, 248, ${(0.06 + u * 0.12).toFixed(3)})`);
      g.addColorStop(1, `rgba(224, 242, 254, ${(0.12 + u * 0.20 * strobe).toFixed(3)})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, bd.maxR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.5 + u * 0.45).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, Math.max(24, bd.maxR * (1 - u)), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const u = Math.max(0, Math.min(1, bd.elapsed / Math.max(0.05, bd.duration)));
      const a = Math.max(0, 1 - u);
      ctx.globalCompositeOperation = 'lighter';
      const bg = ctx.createRadialGradient(bossEnemy.x, bossEnemy.y, Math.max(12, bd.curR * 0.55), bossEnemy.x, bossEnemy.y, bd.curR);
      bg.addColorStop(0, 'rgba(186, 230, 253, 0)');
      bg.addColorStop(0.75, `rgba(56, 189, 248, ${(a * 0.58).toFixed(3)})`);
      bg.addColorStop(0.94, `rgba(240, 249, 255, ${(a * 0.90).toFixed(3)})`);
      bg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, bd.curR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Dynamic Altitude-Matched Silhouette Shadow (tight on Hard Deck WIG, deep offset at Angels 20!)
  if (hullImg) {
    const offX = 14 + vPlane * 36;
    const offY = 18 + vPlane * 44;
    drawSpriteSilhouetteShadow(ctx, hullImg, {
      x: bossEnemy.x,
      y: bossEnemy.y,
      rotation: rot,
      w: drawW,
      h: drawH,
      scaleX: 1,
      scaleY: 1,
      skewY: 0,
      offsetX: offX,
      offsetY: offY,
      shadowScale: 1.0 - vPlane * 0.12,
      alpha: isNightOps ? (0.20 - vPlane * 0.05) : (0.32 - vPlane * 0.08)
    });
  }

  // 4. Main Ekranoplan Hull / Enraged Persona Sprite
  ctx.save();
  ctx.translate(bossEnemy.x, bossEnemy.y);
  ctx.rotate(rot);

  // Subtle turbine vibration during altitude-shift spool-up
  if (sys.planeShift) {
    ctx.translate(Math.sin(time * 48) * 3.2, 0);
  }

  if (hullImg) {
    ctx.drawImage(hullImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
  }

  if ((bossEnemy.hitFlash || 0) > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.42, bossEnemy.hitFlash * 2.1).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, drawW * 0.42, drawH * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (bossEnemy._enrageTransform) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const tfPulse = 0.35 + 0.55 * Math.sin(time * 36);
    ctx.strokeStyle = sys.variant === 'be2500'
      ? `rgba(186, 230, 253, ${Math.max(0.15, tfPulse).toFixed(3)})`
      : `rgba(253, 224, 71, ${Math.max(0.15, tfPulse).toFixed(3)})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 0, drawW * 0.48, drawH * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  // 5. Phase 1 Destructible Subsystem Target Reticles & Mini HP Bars
  if (!sys.enraged) {
    for (let i = 0; i < sys.subsystems.length; i++) {
      const s = sys.subsystems[i];
      const stage = getEkranoplanSubsystemStage(s);
      if (stage === 'destroyed') {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.beginPath();
        ctx.arc(s.wx, s.wy, 16 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }
      const frac = Math.max(0, Math.min(1, s.hp / Math.max(1, s.maxHp)));
      const col = stage === 'damaged' ? '#fb923c' : (sys.variant === 'be2500' ? '#7dd3fc' : '#fde047');
      const pulse = 0.65 + 0.35 * Math.sin(time * 7 + i * 1.4);

      ctx.save();
      ctx.strokeStyle = s.hitFlash > 0 ? '#ffffff' : col;
      ctx.globalAlpha = s.hitFlash > 0 ? 1 : (0.58 + 0.32 * pulse);
      ctx.lineWidth = 2.6;
      ctx.setLineDash([8, 5]);
      ctx.lineDashOffset = -time * 26;
      ctx.beginPath();
      ctx.arc(s.wx, s.wy, s.r * scale * 0.84, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const bw = 50;
      const bh = 5;
      const bx = s.wx - bw * 0.5;
      const by = s.wy - s.r * scale * 0.92 - 8;
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = frac > 0.5 ? col : '#fb7185';
      ctx.fillRect(bx, by, bw * frac, bh);
      ctx.restore();
    }
  }

  // 6. Crisp Telegraph Callout Pill Badge centered on upper hull (never clips under HUD!)
  let callout = null;
  let callCol = '#fde047';
  if (sys.planeShift) {
    const climbing = sys.planeShift.toPlane === 1;
    const nm = sys.variant === 'be2500' ? 'Be-2500' : 'LUN';
    callout = climbing ? `▲ ${nm} CLIMBING TO ANGELS 20! ▲` : `▼ ${nm} PLUNGING TO HARD DECK WIG! ▼`;
    callCol = climbing ? '#38bdf8' : '#fbbf24';
  } else if (sys.blizzardDome && sys.blizzardDome.phase === 'charging') {
    callout = '❄ BLIZZARD DOME CHARGING • DIVE TO HARD DECK! ❄';
    callCol = '#bae6fd';
  }
  if (callout) {
    ctx.save();
    ctx.font = '900 13px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const ty = bossEnemy.y + Math.min(drawH * 0.24, 148);
    const tw = ctx.measureText(callout).width;
    const pw = tw + 26;
    const ph = 26;
    const px = bossEnemy.x - pw * 0.5;
    const py = ty - ph * 0.5;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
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

export function drawEkranoplanCryoMines(ctx, bossEnemy, time = 0, {
  fillOutlinedText = null
} = {}) {
  const sys = bossEnemy && bossEnemy.ekSys;
  if (!ctx || !sys || !sys.cryoMines || sys.cryoMines.length === 0) return;
  for (let i = 0; i < sys.cryoMines.length; i++) {
    const m = sys.cryoMines[i];
    const blink = 0.55 + 0.45 * Math.sin(time * 11 + m.id);
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.strokeStyle = `rgba(186, 230, 253, ${(0.38 + 0.26 * blink).toFixed(3)})`;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(0, 0, m.r + 7 + blink * 5, 0, Math.PI * 2);
    ctx.stroke();

    // Crystalline 6-point frost mine
    ctx.fillStyle = m.hitFlash > 0 ? '#ffffff' : '#0c4a6e';
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let sp = 0; sp < 6; sp++) {
      const sa = (sp / 6) * Math.PI * 2 + time * 0.7;
      const rx = Math.cos(sa) * (m.r + 4);
      const ry = Math.sin(sa) * (m.r + 4);
      if (sp === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = blink > 0.65 ? '#ffffff' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '900 8px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    if (typeof fillOutlinedText === 'function') {
      fillOutlinedText('CRYO!', 0, -m.r - 9, '#bae6fd', '#000', 2.4);
    } else {
      ctx.fillStyle = '#bae6fd';
      ctx.fillText('CRYO!', 0, -m.r - 9);
    }
    ctx.restore();
  }
}

export function drawEkranoplanDeathCinematic(ctx, seq, sprites, time = 0) {
  if (!ctx || !seq) return;
  const variant = seq.variant || 'lun';
  const cfg = getEkranoplanConfig(variant);
  const pose = computeEkranoplanDeathPose(seq);
  const rawHull = variant === 'be2500'
    ? ((sprites && sprites.be2500Frost) || (sprites && sprites.be2500Boss))
    : ((sprites && sprites.lunZmey) || (sprites && sprites.lunBoss));
  const rawWreck = variant === 'be2500' ? (sprites && sprites.be2500Wreck) : (sprites && sprites.lunWreck);
  const hullImg = isImgReady(rawHull) ? rawHull : null;
  const wreckImg = isImgReady(rawWreck) ? rawWreck : null;
  const rot = pose.angle + Math.PI * 0.5;

  // Expanding splashdown ring
  ctx.save();
  const fg = ctx.createRadialGradient(pose.x, pose.y, 18, pose.x, pose.y, pose.splashRadius);
  fg.addColorStop(0, 'rgba(224, 242, 254, 0.46)');
  fg.addColorStop(0.6, 'rgba(56, 189, 248, 0.22)');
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
      ctx.fillStyle = variant === 'be2500'
        ? `rgba(125, 211, 252, ${(0.24 + 0.22 * Math.sin(time * 26)).toFixed(3)})`
        : `rgba(251, 146, 60, ${(0.24 + 0.22 * Math.sin(time * 26)).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, hW * 0.44, hH * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawEkranoplanWreckLandmark(ctx, lm, sprites, time = 0) {
  if (!ctx || !lm) return;
  const isBe = lm.kind === 'be2500_wreck';
  const rawImg = isBe ? (sprites && sprites.be2500Wreck) : (sprites && sprites.lunWreck);
  const img = isImgReady(rawImg) ? rawImg : null;
  const cfg = getEkranoplanConfig(isBe ? 'be2500' : 'lun');
  const sz = lm.drawSize || cfg.wreckLandmark.drawSize;
  const rot = (lm.angle || 0) + Math.PI * 0.5;

  ctx.save();
  ctx.translate(lm.x, lm.y);
  const pulse = 0.5 + 0.5 * Math.sin(time * 1.7);
  const og = ctx.createRadialGradient(0, 0, sz * 0.15, 0, 0, sz * 0.58);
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
