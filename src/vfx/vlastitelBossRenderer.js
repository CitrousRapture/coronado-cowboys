// ============================================================
// PROJECT 66 "VLASTITEL" ATOMIC DIRIGIBLE PROCEDURAL RENDERER
// ============================================================
// Low-resource, high-value smart shaders layered cleanly over
// just 2 crisp sprites (sprite_vlastitel_boss.png & sprite_vlastitel_wreck.png):
// - Giant sprite-matched dirigible silhouette shadow
// - Spinning counter-rotating stern turbine blades + Cherenkov tail wash
// - Animated hangar bay launch warning glow & 3 subsystem HP reticles
// - Phase 2 glowing Cherenkov spine fissures (zero extra hull sprite sheet!)
// - Shootable drifting Pressurized Gas Mines with "SHOOT!" hazard ring
// - Telegraphed Angels 20 Cherenkov Shockwave Dome ("DIVE TO HARD DECK!")

import {
  VLASTITEL_BOSS_CONFIG,
  getVlastitelSubsystemStage,
  getVlastitelHullHeat,
  computeVlastitelDeathPose
} from '../engine/vlastitelBossSystem.js';
import { drawSpriteSilhouetteShadow } from './spriteBankShadow.js';

/**
 * Renders Vlastitel's Phase 2 ionized wake, drifting Gas Mines, Cherenkov Shockwave Dome,
 * exact dirigible shadow, hull sprite, spinning stern propellers, and subsystem/meltdown overlays.
 */
export function drawVlastitelBossVisuals(ctx, bossEnemy, sprites, time = 0, {
  isNightOps = false,
  fillOutlinedText = null
} = {}) {
  const sys = bossEnemy && bossEnemy.vlastitelSys;
  if (!ctx || !sys) return;

  const isImgReady = (img) => Boolean(img && img.complete && img.naturalWidth > 0);
  const useBabaYaga = Boolean(
    bossEnemy._enrageTransform
      ? bossEnemy._enrageTransform.showEnraged
      : sys.enraged
  );
  const rawImg = (useBabaYaga && sprites && sprites.vlastitelBabaYaga)
    ? sprites.vlastitelBabaYaga
    : (sprites && sprites.vlastitelBoss ? sprites.vlastitelBoss : null);
  const hullImg = isImgReady(rawImg)
    ? rawImg
    : (sprites && isImgReady(sprites.vlastitelBoss) ? sprites.vlastitelBoss : null);
  const drawH = bossEnemy.drawSize || VLASTITEL_BOSS_CONFIG.drawSize;
  const aspect = hullImg && hullImg.naturalHeight > 0
    ? (hullImg.naturalWidth / hullImg.naturalHeight)
    : (183 / 512);
  const drawW = drawH * aspect;
  const rot = (bossEnemy.angle || 0) + Math.PI * 0.5;
  const heat = getVlastitelHullHeat(bossEnemy);

  // 1. Giant atmospheric dirigible shadow projected far below at Angels 20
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
      offsetX: 46,
      offsetY: 58,
      shadowScale: 0.88,
      alpha: isNightOps ? 0.16 : 0.24
    });
  }

  // 2. Phase 2 Ionized Cherenkov Tail Slipstream (behind the stern!)
  if (sys.wakeCells && sys.wakeCells.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < sys.wakeCells.length; i++) {
      const c = sys.wakeCells[i];
      const frac = Math.max(0, c.life / Math.max(0.01, c.maxLife));
      const r = c.r * (0.75 + (1 - frac) * 0.45);
      const grad = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, r);
      grad.addColorStop(0.0, `rgba(224, 242, 254, ${(frac * 0.62).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(56, 189, 248, ${(frac * 0.42).toFixed(3)})`);
      grad.addColorStop(0.80, `rgba(251, 191, 36, ${(frac * 0.18).toFixed(3)})`);
      grad.addColorStop(1.0, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Cherenkov Shockwave Dome (Charging telegraph or expanding blast ring!)
  if (sys.shockwave) {
    const sw = sys.shockwave;
    ctx.save();
    if (sw.phase === 'charging') {
      const u = Math.max(0, Math.min(1, sw.elapsed / Math.max(0.05, sw.duration)));
      const strobe = 0.55 + 0.45 * Math.sin(time * (14 + u * 26));
      // Outer lethal blast perimeter (clear cyan-rose danger circle)
      ctx.strokeStyle = u > 0.65
        ? `rgba(254, 240, 138, ${(0.55 + strobe * 0.40).toFixed(3)})`
        : `rgba(56, 189, 248, ${(0.45 + strobe * 0.35).toFixed(3)})`;
      ctx.lineWidth = 3.0 + u * 2.5;
      ctx.setLineDash([18, 12]);
      ctx.lineDashOffset = -time * (55 + u * 110);
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, sw.maxR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Soft translucent hazard fill intensifying right before detonation
      const domeGrad = ctx.createRadialGradient(
        bossEnemy.x, bossEnemy.y, 24,
        bossEnemy.x, bossEnemy.y, sw.maxR
      );
      domeGrad.addColorStop(0, `rgba(56, 189, 248, ${(0.18 + u * 0.24).toFixed(3)})`);
      domeGrad.addColorStop(0.75, `rgba(14, 165, 233, ${(0.06 + u * 0.12).toFixed(3)})`);
      domeGrad.addColorStop(1, `rgba(244, 63, 94, ${(0.10 + u * 0.22 * strobe).toFixed(3)})`);
      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, sw.maxR, 0, Math.PI * 2);
      ctx.fill();

      // Contracting charge ring showing exact detonation timing
      const innerR = sw.maxR * (1 - u);
      ctx.strokeStyle = `rgba(224, 242, 254, ${(0.50 + u * 0.45).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, Math.max(18, innerR), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const u = Math.max(0, Math.min(1, sw.elapsed / Math.max(0.05, sw.duration)));
      const alpha = Math.max(0, 1 - u);
      ctx.globalCompositeOperation = 'lighter';
      const blastGrad = ctx.createRadialGradient(
        bossEnemy.x, bossEnemy.y, Math.max(8, sw.curR * 0.55),
        bossEnemy.x, bossEnemy.y, sw.curR
      );
      blastGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      blastGrad.addColorStop(0.72, `rgba(56, 189, 248, ${(alpha * 0.55).toFixed(3)})`);
      blastGrad.addColorStop(0.92, `rgba(224, 242, 254, ${(alpha * 0.88).toFixed(3)})`);
      blastGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = blastGrad;
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, sw.curR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(255, 255, 255, ${(alpha * 0.92).toFixed(3)})`;
      ctx.lineWidth = 5 * alpha + 1.5;
      ctx.beginPath();
      ctx.arc(bossEnemy.x, bossEnemy.y, sw.curR, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Main Dirigible Hull Sprite + Local-Space Procedural Shaders
  ctx.save();
  ctx.translate(bossEnemy.x, bossEnemy.y);
  ctx.rotate(rot);

  // Stern nuclear exhaust plume behind the tail cone (+Y is stern in sprite local coords!)
  const sternY = drawH * 0.475;
  const plumeLen = (sys.enraged ? (58 + heat * 36) : 34) + Math.sin(time * 28) * 6;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const pGrad = ctx.createLinearGradient(0, sternY - 4, 0, sternY + plumeLen);
  if (sys.enraged) {
    pGrad.addColorStop(0, 'rgba(224, 242, 254, 0.92)');
    pGrad.addColorStop(0.45, 'rgba(56, 189, 248, 0.65)');
    pGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  } else {
    pGrad.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
    pGrad.addColorStop(0.48, 'rgba(249, 115, 22, 0.42)');
    pGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
  }
  ctx.fillStyle = pGrad;
  ctx.beginPath();
  ctx.moveTo(-14, sternY - 4);
  ctx.lineTo(0, sternY + plumeLen);
  ctx.lineTo(14, sternY - 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Draw the crisp 300m Atomic Dirigible PNG
  if (hullImg) {
    ctx.drawImage(hullImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
  } else {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, 0, drawW * 0.42, drawH * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Animated spinning counter-rotating stern turbine propeller blades
  ctx.save();
  ctx.translate(0, sternY - 2);
  const propR = 26;
  const bladeAlpha = sys.enraged ? 0.85 : 0.62;
  ctx.strokeStyle = sys.enraged ? `rgba(125, 211, 252, ${bladeAlpha})` : `rgba(226, 232, 240, ${bladeAlpha})`;
  ctx.lineWidth = sys.enraged ? 3.2 : 2.4;
  for (let b = 0; b < 4; b++) {
    const a = sys.propAngle + (b * Math.PI) * 0.5;
    const bx = Math.cos(a) * propR;
    const by = Math.sin(a) * (propR * 0.32);
    ctx.beginPath();
    ctx.moveTo(-bx, -by);
    ctx.lineTo(bx, by);
    ctx.stroke();
  }
  ctx.restore();

  // Hangar bay door launch beacon glow when preparing to scramble Foxbats
  if (!sys.enraged && sys.hangarDoorOpen > 0.04) {
    const pulse = 0.55 + 0.45 * Math.sin(time * 22);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(244, 63, 94, ${(sys.hangarDoorOpen * 0.58 * pulse).toFixed(3)})`;
    ctx.fillRect(-28, 22, 56, 56);
    ctx.strokeStyle = `rgba(254, 240, 138, ${(sys.hangarDoorOpen * 0.90).toFixed(3)})`;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(-28, 22, 56, 56);
    ctx.restore();
  }

  // Phase 2 Procedural Cherenkov Meltdown Overlay: glowing blue-gold nuclear spine cracks & core aura!
  if (sys.enraged) {
    const pulse = 0.68 + 0.32 * Math.sin(time * (10 + heat * 12));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Exposed reactor core Cherenkov radiance at stern (+118px down from center)
    const coreGrad = ctx.createRadialGradient(0, 112, 4, 0, 112, 68 + heat * 26);
    coreGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.88 * pulse).toFixed(3)})`);
    coreGrad.addColorStop(0.32, `rgba(56, 189, 248, ${(0.68 * pulse).toFixed(3)})`);
    coreGrad.addColorStop(0.70, `rgba(14, 165, 233, ${(0.28 * pulse).toFixed(3)})`);
    coreGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 112, 68 + heat * 26, 0, Math.PI * 2);
    ctx.fill();

    // Glowing nuclear fissures crawling forward up the dirigible spine as HP drops
    const fissureReach = 120 + heat * 210;
    ctx.strokeStyle = `rgba(125, 211, 252, ${(0.65 + heat * 0.30) * pulse})`;
    ctx.lineWidth = 3.2 + heat * 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 128);
    ctx.lineTo(-10, 74);
    ctx.lineTo(12, 22);
    if (fissureReach > 160) ctx.lineTo(-11, -36);
    if (fissureReach > 220) ctx.lineTo(8, -96);
    if (fissureReach > 280) ctx.lineTo(-4, -148);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.85 * pulse).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Molten crimson-amber hull stress halo when critically damaged
    if (heat > 0.35) {
      const hAlpha = (heat - 0.35) * 0.45 * pulse;
      ctx.strokeStyle = `rgba(251, 146, 60, ${hAlpha.toFixed(3)})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(0, 0, drawW * 0.44, drawH * 0.47, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore(); // Exit hull local space

  // 5. Phase 1 Destructible Subsystem Target Reticles & Micro HP Bars (World Space)
  if (!sys.enraged) {
    for (let i = 0; i < sys.subsystems.length; i++) {
      const s = sys.subsystems[i];
      const stage = getVlastitelSubsystemStage(s);
      ctx.save();
      ctx.translate(s.wx, s.wy);

      if (s.destroyed) {
        // Charred smoking crater where subsystem stood
        ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
        ctx.beginPath();
        ctx.arc(0, 0, s.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, s.r * 0.55, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const hpFrac = Math.max(0, s.hp / Math.max(1, s.maxHp));
        const flash = s.hitFlash > 0;
        const ringCol = flash ? '#ffffff' : (s.id === 'reactor' ? '#38bdf8' : (s.id === 'hangar' ? '#fb7185' : '#fde047'));
        const pulse = 0.72 + 0.28 * Math.sin(time * 7 + i * 2.1);

        // Crisp tactical target bracket ring
        ctx.strokeStyle = ringCol;
        ctx.globalAlpha = flash ? 1.0 : (0.72 * pulse);
        ctx.lineWidth = flash ? 3.2 : 2.1;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, s.r + 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Damage ember glow when smoking/burning
        if (stage === 'burning') {
          ctx.globalAlpha = 0.55;
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.arc(0, 0, s.r * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }

        // Compact HP bar above subsystem
        ctx.globalAlpha = 0.95;
        const bw = 46;
        const bh = 5;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
        ctx.fillRect(-bw * 0.5, -s.r - 13, bw, bh);
        ctx.fillStyle = hpFrac > 0.5 ? '#fde047' : (hpFrac > 0.25 ? '#fb923c' : '#f43f5e');
        ctx.fillRect(-bw * 0.5 + 1, -s.r - 12, (bw - 2) * hpFrac, bh - 2);
      }

      ctx.restore();
    }
  }

  // 6. Phase 2 Shootable Drifting Pressurized Gas Mines (Chain-Blast Payoff!)
  if (sys.gasMines && sys.gasMines.length > 0) {
    for (let i = 0; i < sys.gasMines.length; i++) {
      const m = sys.gasMines[i];
      const pulse = 0.65 + 0.35 * Math.sin(time * 12 + m.id);
      ctx.save();
      ctx.translate(m.x, m.y);

      // Outer volatile blast glow
      const mGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, m.r * 1.9);
      mGrad.addColorStop(0, m.hitFlash > 0 ? 'rgba(255,255,255,0.95)' : `rgba(254, 240, 138, ${(0.85 * pulse).toFixed(2)})`);
      mGrad.addColorStop(0.55, `rgba(249, 115, 22, ${(0.58 * pulse).toFixed(2)})`);
      mGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
      ctx.fillStyle = mGrad;
      ctx.beginPath();
      ctx.arc(0, 0, m.r * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Pressurized Soviet orange-red gas canister core
      ctx.fillStyle = m.hitFlash > 0 ? '#ffffff' : '#ea580c';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, m.r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating crosshair ring inviting player to shoot it!
      ctx.save();
      ctx.rotate(time * 2.5 + m.id);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, m.r + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.font = '900 8px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      if (typeof fillOutlinedText === 'function') {
        fillOutlinedText('GAS MINE', 0, -m.r - 8, '#fef08a', '#090d1a', 2.8);
      } else {
        ctx.fillStyle = '#fef08a';
        ctx.fillText('GAS MINE', 0, -m.r - 8);
      }

      ctx.restore();
    }
  }

  // 7. Top-layer Cherenkov Blast warning (always legible above the hull!)
  if (sys.shockwave && sys.shockwave.phase === 'charging') {
    const sw = sys.shockwave;
    const u = Math.max(0, Math.min(1, sw.elapsed / Math.max(0.05, sw.duration)));
    const strobe = 0.55 + 0.45 * Math.sin(time * (14 + u * 26));
    ctx.save();
    ctx.font = '900 13px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    const warnTxt = '☢ CHERENKOV BLAST • DIVE TO HARD DECK! ☢';
    if (typeof fillOutlinedText === 'function') {
      fillOutlinedText(warnTxt, bossEnemy.x, bossEnemy.y - 165, strobe > 0.7 ? '#fef08a' : '#7dd3fc', '#090d1a', 4.4);
    } else {
      ctx.fillStyle = '#fef08a';
      ctx.fillText(warnTxt, bossEnemy.x, bossEnemy.y - 165);
    }
    ctx.restore();
  }
}

/**
 * Renders Vlastitel's 10.5s theatrical death cutscene (gas-cell breakup -> Cherenkov flash -> ocean splash).
 */
export function drawVlastitelDeathCinematic(ctx, seq, sprites, time = 0) {
  if (!ctx || !seq) return;
  const pose = computeVlastitelDeathPose(seq);
  const hullImg = (sprites && sprites.vlastitelBabaYaga) || (sprites && sprites.vlastitelBoss) || null;
  const wreckImg = sprites && sprites.vlastitelWreck ? sprites.vlastitelWreck : null;

  // Emerging floating wreck on ocean below
  if (pose.wreckAlpha > 0.01 && wreckImg) {
    ctx.save();
    ctx.globalAlpha = pose.wreckAlpha;
    drawVlastitelWreckLandmark(ctx, { x: pose.wreckX, y: pose.wreckY, angle: pose.angle }, sprites, time);
    ctx.restore();
  }

  // Plunging burning dirigible hull
  if (pose.alpha > 0.01 && hullImg) {
    const drawH = VLASTITEL_BOSS_CONFIG.drawSize * pose.scale;
    const drawW = drawH * (hullImg.naturalWidth / Math.max(1, hullImg.naturalHeight));
    ctx.save();
    ctx.globalAlpha = pose.alpha;
    ctx.translate(pose.x, pose.y);
    ctx.rotate(pose.angle + Math.PI * 0.5);
    ctx.drawImage(hullImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
    ctx.restore();
  }

  // Blinding cyan Cherenkov reactor flash
  if (pose.cherenkovFlash > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const r = 180 + pose.cherenkovFlash * 220;
    const grad = ctx.createRadialGradient(pose.x, pose.y, 10, pose.x, pose.y, r);
    grad.addColorStop(0, `rgba(255, 255, 255, ${(pose.cherenkovFlash * 0.95).toFixed(3)})`);
    grad.addColorStop(0.45, `rgba(56, 189, 248, ${(pose.cherenkovFlash * 0.72).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pose.x, pose.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Ocean splash rings on impact
  if (pose.splashProgress > 0.02) {
    const u = pose.splashProgress;
    ctx.save();
    ctx.strokeStyle = `rgba(224, 242, 254, ${((1 - u) * 0.9).toFixed(3)})`;
    ctx.lineWidth = 6 * (1 - u) + 1.5;
    ctx.beginPath();
    ctx.arc(pose.wreckX, pose.wreckY, 35 + u * 210, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Renders the persistent floating charred Vlastitel airship wreck & orange life raft on the ocean!
 */
export function drawVlastitelWreckLandmark(ctx, wreck, sprites, time = 0) {
  if (!ctx || !wreck) return;
  const img = sprites && sprites.vlastitelWreck ? sprites.vlastitelWreck : null;
  if (!img) return;
  const sz = VLASTITEL_BOSS_CONFIG.wreckLandmark.drawSize;
  const bobY = Math.sin(time * 1.9 + (wreck.x || 0) * 0.02) * 3.2;
  const rock = Math.sin(time * 1.3 + (wreck.y || 0) * 0.02) * 0.035;

  ctx.save();
  ctx.translate(wreck.x, wreck.y + bobY);
  // Subtle sea foam ring lapping around the submerged hull
  const foamR = sz * 0.44 + Math.sin(time * 2.4) * 5;
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.24)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, foamR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.rotate((wreck.angle || 0) + rock);
  ctx.drawImage(img, -sz * 0.5, -sz * 0.5, sz, sz);
  ctx.restore();
}
