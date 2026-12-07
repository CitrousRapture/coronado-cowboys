// ============================================================
// PROCEDURAL LINEAR CANYON / STRAIT TOP-DOWN RENDERER
// ============================================================
// Renders the seeded South-to-North Strait of Hormuz Canyon meshed directly
// with Level 1's ocean swells & pre-baked fBm topographic land textures:
//  - Smooth per-zone water reef, surf foam, and sandstone/terracotta/basalt shifts
//  - Deep directional cliff shadows cast onto living Persian Gulf water
//  - 3-tier terraced canyon cliff faces with textured fBm rock & mesa plateau rims
//  - Multi-path snaking braided rock islands (2- and 3-lane forks!) with surf halos
//  - Custom top-down sprites for offshore Oil Rigs & Cliff-Top Radar Bunkers
//  - High-speed canyon wind slipstream streaks scaling with zone Mach speed tier
//  - Zone 4 Breakout Basin 360-degree entry gate & altitude-aware wall cues

import { sampleCorridorVisualPalette } from '../engine/corridorMapGen.js';

function buildSideWallPoly(spine, iStart, iEnd, side, extraOutPx = 0, camX = 0, camY = 0, parallaxX = 0, parallaxY = 0) {
  const pts = [];
  for (let i = iStart; i <= iEnd; i++) {
    const n = spine[i];
    const baseX = side < 0 ? (n.leftX - extraOutPx) : (n.rightX + extraOutPx);
    const baseY = n.y;
    const px = parallaxX ? baseX + (baseX - camX) * parallaxX : baseX;
    const py = parallaxY ? baseY + (baseY - camY) * parallaxY : baseY;
    pts.push([px, py]);
  }
  const farX = side < 0 ? -14000 : 14000;
  const endY = spine[iEnd].y - 1200;
  const startY = spine[iStart].y + 1200;
  pts.push([farX, parallaxY ? endY + (endY - camY) * parallaxY : endY]);
  pts.push([farX, parallaxY ? startY + (startY - camY) * parallaxY : startY]);
  return pts;
}

function tracePoints(ctx, pts) {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
    else ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.closePath();
}

function traceEdge(ctx, spine, iStart, iEnd, side, extraOutPx = 0) {
  ctx.beginPath();
  for (let i = iStart; i <= iEnd; i++) {
    const n = spine[i];
    const x = side < 0 ? (n.leftX - extraOutPx) : (n.rightX + extraOutPx);
    if (i === iStart) ctx.moveTo(x, n.y);
    else ctx.lineTo(x, n.y);
  }
}

function sampleSpineBoundsAtY(corridor, y) {
  const spine = corridor.spine;
  const fIdx = Math.max(0, Math.min(spine.length - 1, (corridor.startY - y) / Math.max(1, corridor.stepY)));
  const i0 = Math.min(spine.length - 2, Math.floor(fIdx));
  const frac = fIdx - i0;
  const a = spine[i0];
  const b = spine[i0 + 1];
  const leftX = a.leftX + (b.leftX - a.leftX) * frac;
  const rightX = a.rightX + (b.rightX - a.rightX) * frac;
  return { leftX, rightX, cx: (leftX + rightX) * 0.5 };
}

function drawTargetBrackets(ctx, halfW, halfH, bracketLen, color, lineWidth = 2.0, alpha = 0.85) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'square';
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * halfW, sy * (halfH - bracketLen));
      ctx.lineTo(sx * halfW, sy * halfH);
      ctx.lineTo(sx * (halfW - bracketLen), sy * halfH);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPillTag(ctx, x, y, text, textColor, borderColor, bgColor = 'rgba(2, 6, 23, 0.84)', font = '800 9px Orbitron, sans-serif') {
  ctx.save();
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const pw = Math.ceil(metrics.width) + 14;
  const ph = 16;
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(x - pw * 0.5, y - ph * 0.5, pw, ph, 5);
  ctx.fill();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

function drawCompactHpBar(ctx, x, y, width, height, pct, fillColor, borderColor = 'rgba(255, 255, 255, 0.25)') {
  const clamped = Math.max(0, Math.min(1, pct));
  ctx.save();
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x - width * 0.5, y, width, height, 2.5);
  ctx.fill();
  if (clamped > 0) {
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.roundRect(x - width * 0.5 + 1, y + 1, Math.max(2, (width - 2) * clamped), height - 2, 1.5);
    ctx.fill();
  }
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x - width * 0.5, y, width, height, 2.5);
  ctx.stroke();
  ctx.restore();
}

function drawOilRigSmokePlume(ctx, originX, originY, rig, time, isNight, { destroyed = false } = {}) {
  const puffCount = destroyed ? 9 : 7;
  const maxDriftX = destroyed ? -155 : -118;
  const maxDriftY = destroyed ? 132 : 96;
  const speed = destroyed ? 0.30 : 0.26;
  const seed = (rig.x || 0) * 0.0043 + (rig.y || 0) * 0.0029;
  const z4Scale = (rig.sectorIdx || 1) >= 4 ? 1.2 : 1.0;

  ctx.save();
  for (let p = 0; p < puffCount; p++) {
    const rawPhase = (time * speed + p / puffCount + seed) % 1;
    const phase = rawPhase < 0 ? rawPhase + 1 : rawPhase;
    const ease = Math.pow(phase, 0.88);
    const sway = Math.sin(time * 1.65 + p * 1.35 + seed * 5) * (8 + phase * 18);
    const px = originX + maxDriftX * ease * z4Scale + sway * 0.55;
    const py = originY + maxDriftY * ease * z4Scale - sway * 0.45;
    const rad = ((destroyed ? 15 : 10) + phase * (destroyed ? 42 : 30)) * z4Scale;

    // Fade smoothly in at base and disperse cleanly at plume tip
    const fadeIn = Math.min(1, phase * 5.2);
    const fadeOut = Math.pow(Math.max(0, 1 - phase), 0.78);
    const baseAlpha = fadeIn * fadeOut * (destroyed ? (isNight ? 0.58 : 0.64) : (isNight ? 0.44 : 0.50));
    if (baseAlpha <= 0.02) continue;

    // Dark crude-soot billow core
    const smokeG = ctx.createRadialGradient(px - rad * 0.16, py - rad * 0.16, rad * 0.08, px, py, rad);
    if (phase < 0.34) {
      // Lower column backlit with warm amber-orange flare/fire glow
      const glowA = baseAlpha * (1 - phase / 0.34) * (destroyed ? 0.82 : 0.62);
      smokeG.addColorStop(0, `rgba(251, 146, 60, ${glowA.toFixed(3)})`);
      smokeG.addColorStop(0.45, `rgba(38, 41, 52, ${(baseAlpha * 0.92).toFixed(3)})`);
      smokeG.addColorStop(1, 'rgba(15, 23, 42, 0)');
    } else {
      const shade = isNight ? '22, 29, 44' : '38, 46, 60';
      const rim = isNight ? '51, 65, 85' : '71, 85, 105';
      smokeG.addColorStop(0, `rgba(${shade}, ${(baseAlpha * 0.94).toFixed(3)})`);
      smokeG.addColorStop(0.58, `rgba(${rim}, ${(baseAlpha * 0.58).toFixed(3)})`);
      smokeG.addColorStop(1, `rgba(${shade}, 0)`);
    }

    ctx.fillStyle = smokeG;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();

    // Warm golden-amber sunlit/fire backlit edge crescent along eastern windward flank
    if (!isNight || phase < 0.45) {
      const rimAlpha = baseAlpha * (phase < 0.45 ? 0.42 : 0.22);
      ctx.strokeStyle = `rgba(251, 191, 36, ${rimAlpha.toFixed(3)})`;
      ctx.lineWidth = 2.0 + phase * 2.2;
      ctx.beginPath();
      ctx.arc(px, py, rad * 0.74, -0.85, 0.55);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawDestroyedOilRig(ctx, rig, time, isNight) {
  ctx.save();
  ctx.translate(rig.x, rig.y);

  const wave = 0.5 + 0.5 * Math.sin(time * 2.2 + rig.y * 0.013);
  const firePulse = 0.72 + 0.28 * Math.sin(time * 13.5 + rig.x * 0.07);

  // Expanding dark oily black slick halo on the Persian Gulf water
  const slickR = 86 + wave * 6;
  const slickG = ctx.createRadialGradient(0, 0, 14, 0, 0, slickR);
  slickG.addColorStop(0, 'rgba(2, 6, 23, 0.86)');
  slickG.addColorStop(0.52, 'rgba(15, 23, 42, 0.68)');
  slickG.addColorStop(0.78, 'rgba(30, 41, 59, 0.32)');
  slickG.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = slickG;
  ctx.beginPath();
  ctx.ellipse(2, 4, slickR, slickR * 0.84, 0.22, 0, Math.PI * 2);
  ctx.fill();

  // Faint iridescent crude sheen ring
  ctx.strokeStyle = isNight ? 'rgba(56, 189, 248, 0.14)' : 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.ellipse(2, 4, slickR * 0.86, slickR * 0.72, 0.22, 0, Math.PI * 2);
  ctx.stroke();

  // Scorched, listing sinking platform silhouette
  ctx.save();
  ctx.rotate((rig.flareSide > 0 ? 1 : -1) * 0.14);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-44, -28);
  ctx.lineTo(14, -34);
  ctx.lineTo(46, -12);
  ctx.lineTo(38, 28);
  ctx.lineTo(-10, 34);
  ctx.lineTo(-48, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Twisted scorched steel girders & submerged breach hull
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-36, -18);
  ctx.lineTo(28, 18);
  ctx.moveTo(-26, 24);
  ctx.lineTo(32, -20);
  ctx.stroke();

  // Jagged glowing hull fracture
  ctx.strokeStyle = `rgba(249, 115, 22, ${(0.55 + 0.35 * firePulse).toFixed(2)})`;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-18, -8);
  ctx.lineTo(-2, 4);
  ctx.lineTo(16, -6);
  ctx.lineTo(24, 12);
  ctx.stroke();
  ctx.restore();

  // Pulsing orange burning wreck glow
  const fireR = 36 * firePulse;
  const fg = ctx.createRadialGradient(-4, 2, 3, -4, 2, fireR);
  fg.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
  fg.addColorStop(0.38, 'rgba(249, 115, 22, 0.72)');
  fg.addColorStop(0.75, 'rgba(220, 38, 38, 0.32)');
  fg.addColorStop(1, 'rgba(220, 38, 38, 0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(-4, 2, fireR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Tall billowing dark-gray & amber-backlit crude smoke column rising diagonally across the gorge
  drawOilRigSmokePlume(ctx, -4, 2, rig, time, isNight, { destroyed: true });

  // Drifting smoke rings billowing off the burning wreck
  for (let s = 0; s < 4; s++) {
    const phase = (time * 0.42 + s * 0.25 + (rig.x * 0.003)) % 1;
    const sx = -4 + phase * 38 + Math.sin(time * 2.1 + s * 2.2) * 8;
    const sy = 2 + phase * 26 - Math.cos(time * 1.7 + s) * 5;
    const sr = 10 + phase * 26;
    const sa = (1 - phase) * (isNight ? 0.34 : 0.42);
    ctx.strokeStyle = `rgba(30, 41, 59, ${sa.toFixed(2)})`;
    ctx.lineWidth = 5 + phase * 6;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawOilRigProp(ctx, rig, time, isNight, pal, oilRigImg = null, playerPlane = 1) {
  if (rig.alive === false) {
    drawDestroyedOilRig(ctx, rig, time, isNight);
    return;
  }

  ctx.save();
  ctx.translate(rig.x, rig.y);

  // Soft layered coastal surf foam & reef shoal hugging the platform legs
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.1 + rig.y * 0.01);
  ctx.save();
  ctx.fillStyle = isNight ? 'rgba(14, 116, 144, 0.14)' : 'rgba(20, 184, 166, 0.18)';
  ctx.beginPath();
  ctx.roundRect(-78 - pulse * 4, -66 - pulse * 4, 156 + pulse * 8, 132 + pulse * 8, 28);
  ctx.fill();
  ctx.strokeStyle = isNight
    ? `rgba(125, 211, 252, ${(0.12 + 0.06 * pulse).toFixed(2)})`
    : `rgba(240, 253, 250, ${(0.20 + 0.10 * pulse).toFixed(2)})`;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-70 - pulse * 3, -58 - pulse * 3, 140 + pulse * 6, 116 + pulse * 6, 22);
  ctx.stroke();
  ctx.restore();

  const flipX = rig.flareSide > 0 ? -1 : 1;
  const spriteReady = oilRigImg && oilRigImg.complete && oilRigImg.naturalWidth > 0;
  const hitFlash = rig.hitFlash > 0 ? Math.min(1, rig.hitFlash * 6.5) : 0;
  let fx = -74 * flipX;
  let fy = -56;

  if (spriteReady) {
    const drawSize = 188;
    // Deep water shadow cast beneath the rig deck
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.44)';
    ctx.beginPath();
    ctx.roundRect(-58 + 10, -48 + 14, 124, 98, 12);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.scale(flipX, 1);
    if (hitFlash > 0) {
      ctx.filter = 'brightness(1.95) contrast(1.12) saturate(1.2)';
    } else if (isNight) {
      ctx.filter = 'brightness(0.76) contrast(1.08)';
    }
    ctx.drawImage(oilRigImg, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
    ctx.restore();
    // Exact flare-boom tip location in sprite coordinates (top-left boom)
    fx = -82 * flipX;
    fy = -60;
  } else {
    // Crisp procedural fallback while image loads
    ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
    ctx.fillRect(-40, -30, 88, 70);
    ctx.fillStyle = hitFlash > 0 ? '#fef3c7' : (isNight ? '#334155' : '#475569');
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.fillRect(-44, -34, 88, 68);
    ctx.strokeRect(-44, -34, 88, 68);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-39, -29, 78, 58);
    ctx.fillStyle = isNight ? '#1e293b' : '#334155';
    ctx.beginPath();
    ctx.arc(36, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.stroke();
    fx = -70;
    fy = rig.flareSide * 34;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-38, rig.flareSide * 18);
    ctx.lineTo(fx, fy);
    ctx.stroke();
  }

  // Brief white-amber hit flash burst across the platform hull
  if (hitFlash > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const hg = ctx.createRadialGradient(0, 0, 6, 0, 0, 74);
    hg.addColorStop(0, `rgba(255, 255, 255, ${(0.72 * hitFlash).toFixed(2)})`);
    hg.addColorStop(0.55, `rgba(253, 224, 71, ${(0.45 * hitFlash).toFixed(2)})`);
    hg.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Tall billowing dark-gray & amber-backlit crude smoke column drifting diagonally from flare boom
  drawOilRigSmokePlume(ctx, fx, fy, rig, time, isNight, { destroyed: false });

  // Live flickering additive gas-flare flame on the rig boom (blazing larger in Zone 4!)
  const flicker = 0.78 + 0.22 * Math.sin(time * 24 + rig.y);
  const z4Boost = rig.sectorIdx >= 4 ? 1.55 : 1.05;
  const flareR = (isNight ? 42 : 30) * flicker * z4Boost;
  const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, flareR);
  fg.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  fg.addColorStop(0.28, 'rgba(253, 224, 71, 0.88)');
  fg.addColorStop(0.64, 'rgba(249, 115, 22, 0.52)');
  fg.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(fx, fy, flareR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Hard Deck tactical destructible target corner ticks & compact RIG pill
  const hasHp = Number.isFinite(rig.hp) && Number.isFinite(rig.maxHp) && rig.maxHp > 0;
  const isDamaged = hasHp && rig.hp < rig.maxHp;
  if (playerPlane === 0) {
    const tickPulse = 0.62 + 0.34 * Math.sin(time * 5.2 + rig.y * 0.02);
    const pad = 2.5 * Math.sin(time * 4.5 + rig.x * 0.02);
    drawTargetBrackets(
      ctx,
      68 + pad,
      58 + pad,
      13,
      hitFlash > 0 ? '#ffffff' : '#fbbf24',
      2.2,
      tickPulse
    );
    drawPillTag(
      ctx,
      0,
      isDamaged ? -68 : 68,
      '🛢 RIG',
      '#fde68a',
      'rgba(251, 191, 36, 0.65)'
    );
  }

  // Compact red/amber hull HP bar underneath when damaged
  if (isDamaged) {
    const pct = rig.hp / rig.maxHp;
    const barCol = pct > 0.45 ? '#f59e0b' : '#ef4444';
    drawCompactHpBar(ctx, 0, 64, 68, 6.5, pct, barCol, 'rgba(251, 191, 36, 0.45)');
  }

  ctx.restore();
}

function drawDestroyedRimRadar(ctx, radar, time, isNight) {
  ctx.save();
  ctx.translate(radar.x, radar.y);

  // Dark soot blast halo scorched onto the mesa rim
  const sootG = ctx.createRadialGradient(0, 0, 8, 0, 0, 56);
  sootG.addColorStop(0, 'rgba(2, 6, 23, 0.92)');
  sootG.addColorStop(0.55, 'rgba(15, 23, 42, 0.68)');
  sootG.addColorStop(0.82, 'rgba(30, 41, 59, 0.28)');
  sootG.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = sootG;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fill();

  // Charred blast crater rim & recessed pit
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rr = 22 + ((i * 7 + Math.round(radar.y)) % 7);
    const cx = Math.cos(a) * rr;
    const cy = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing hot embers inside crater
  for (let e = 0; e < 4; e++) {
    const fl = 0.55 + 0.45 * Math.sin(time * (10 + e * 2.3) + radar.y + e * 1.7);
    const ea = e * 1.6 + 0.5;
    const er = 6 + (e % 2) * 7;
    const ex = Math.cos(ea) * er;
    const ey = Math.sin(ea) * er;
    ctx.fillStyle = `rgba(249, 115, 22, ${(0.45 + 0.45 * fl).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(ex, ey, 3.2 * fl + 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Thin drifting crater smoke wisps
  for (let s = 0; s < 3; s++) {
    const phase = (time * 0.48 + s * 0.33 + radar.x * 0.004) % 1;
    const sx = phase * 24 + Math.sin(time * 2.4 + s * 2) * 5;
    const sy = phase * 18;
    const sr = 6 + phase * 14;
    const sa = (1 - phase) * (isNight ? 0.28 : 0.35);
    ctx.fillStyle = `rgba(51, 65, 85, ${sa.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawRimRadarProp(ctx, radar, time, isNight, radarImg = null, playerPlane = 1, isLockingPlayer = false) {
  if (radar.alive === false) {
    drawDestroyedRimRadar(ctx, radar, time, isNight);
    return;
  }

  ctx.save();
  ctx.translate(radar.x, radar.y);

  const hitFlash = radar.hitFlash > 0 ? Math.min(1, radar.hitFlash * 6.5) : 0;
  const spriteReady = radarImg && radarImg.complete && radarImg.naturalWidth > 0;
  if (spriteReady) {
    const drawSize = 104;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
    ctx.beginPath();
    ctx.arc(6, 8, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    if (hitFlash > 0) {
      ctx.filter = 'brightness(1.95) contrast(1.15)';
    } else if (isNight) {
      ctx.filter = 'brightness(0.72) contrast(1.1)';
    }
    ctx.drawImage(radarImg, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
    ctx.restore();
  } else {
    ctx.fillStyle = hitFlash > 0 ? '#fecaca' : (isNight ? '#1e293b' : '#475569');
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = isNight ? '#94a3b8' : '#e2e8f0';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  if (hitFlash > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const hg = ctx.createRadialGradient(0, 0, 4, 0, 0, 48);
    hg.addColorStop(0, `rgba(255, 255, 255, ${(0.72 * hitFlash).toFixed(2)})`);
    hg.addColorStop(0.55, `rgba(251, 113, 133, ${(0.48 * hitFlash).toFixed(2)})`);
    hg.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Live sweeping early-warning radar cone over the bunker
  ctx.save();
  ctx.translate(-8, -4);
  ctx.rotate(time * (isLockingPlayer ? 3.2 : 1.65) + radar.y * 0.005);
  const coneG = ctx.createRadialGradient(0, 0, 4, 0, 0, isLockingPlayer ? 84 : 72);
  coneG.addColorStop(0, isLockingPlayer ? 'rgba(239, 68, 68, 0.62)' : 'rgba(248, 113, 113, 0.42)');
  coneG.addColorStop(1, 'rgba(248, 113, 113, 0)');
  ctx.fillStyle = coneG;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, isLockingPlayer ? 84 : 72, -0.26, 0.26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = isLockingPlayer ? 'rgba(254, 202, 202, 0.94)' : 'rgba(252, 165, 165, 0.78)';
  ctx.lineWidth = isLockingPlayer ? 2.6 : 2.0;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(isLockingPlayer ? 80 : 68, 0);
  ctx.stroke();
  ctx.restore();

  // Crisp horizontal anamorphic crimson lens flare when actively locking the player jet
  if (isLockingPlayer) {
    const flarePulse = 0.78 + 0.22 * Math.sin(time * 18 + radar.y * 0.03);
    const flareHalfW = (76 + 18 * flarePulse);
    ctx.save();
    ctx.translate(-8, -4);
    ctx.globalCompositeOperation = 'lighter';

    // Wide anamorphic crimson horizontal light blade
    const hGrad = ctx.createLinearGradient(-flareHalfW, 0, flareHalfW, 0);
    hGrad.addColorStop(0, 'rgba(244, 63, 94, 0)');
    hGrad.addColorStop(0.24, `rgba(244, 63, 94, ${(0.44 * flarePulse).toFixed(3)})`);
    hGrad.addColorStop(0.45, `rgba(254, 205, 211, ${(0.88 * flarePulse).toFixed(3)})`);
    hGrad.addColorStop(0.50, 'rgba(255, 255, 255, 0.98)');
    hGrad.addColorStop(0.55, `rgba(254, 205, 211, ${(0.88 * flarePulse).toFixed(3)})`);
    hGrad.addColorStop(0.76, `rgba(244, 63, 94, ${(0.44 * flarePulse).toFixed(3)})`);
    hGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.moveTo(-flareHalfW, 0);
    ctx.lineTo(-flareHalfW * 0.16, -4.2 * flarePulse);
    ctx.lineTo(0, -5.8 * flarePulse);
    ctx.lineTo(flareHalfW * 0.16, -4.2 * flarePulse);
    ctx.lineTo(flareHalfW, 0);
    ctx.lineTo(flareHalfW * 0.16, 4.2 * flarePulse);
    ctx.lineTo(0, 5.8 * flarePulse);
    ctx.lineTo(-flareHalfW * 0.16, 4.2 * flarePulse);
    ctx.closePath();
    ctx.fill();

    // Razor-sharp hot white-rose central horizontal filament
    ctx.strokeStyle = `rgba(255, 241, 242, ${(0.92 * flarePulse).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-flareHalfW * 0.68, 0);
    ctx.lineTo(flareHalfW * 0.68, 0);
    ctx.stroke();

    // Crisp vertical cross-star glint & blazing emitter core
    const vHalfH = 16 * flarePulse;
    const vGrad = ctx.createLinearGradient(0, -vHalfH, 0, vHalfH);
    vGrad.addColorStop(0, 'rgba(244, 63, 94, 0)');
    vGrad.addColorStop(0.5, `rgba(255, 228, 230, ${(0.82 * flarePulse).toFixed(3)})`);
    vGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = vGrad;
    ctx.beginPath();
    ctx.moveTo(0, -vHalfH);
    ctx.lineTo(2.4, 0);
    ctx.lineTo(0, vHalfH);
    ctx.lineTo(-2.4, 0);
    ctx.closePath();
    ctx.fill();

    const coreG = ctx.createRadialGradient(0, 0, 1, 0, 0, 18 * flarePulse);
    coreG.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    coreG.addColorStop(0.4, `rgba(244, 63, 94, ${(0.72 * flarePulse).toFixed(3)})`);
    coreG.addColorStop(1, 'rgba(225, 29, 72, 0)');
    ctx.fillStyle = coreG;
    ctx.beginPath();
    ctx.arc(0, 0, 18 * flarePulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Angels 20 sky-crimson targeting ticks & SAM tag
  const hasHp = Number.isFinite(radar.hp) && Number.isFinite(radar.maxHp) && radar.maxHp > 0;
  const isDamaged = hasHp && radar.hp < radar.maxHp;
  if (playerPlane === 1) {
    const tickPulse = 0.64 + 0.34 * Math.sin(time * (isLockingPlayer ? 12 : 5.4) + radar.y * 0.02);
    const pad = 2.2 * Math.sin(time * 4.8 + radar.x * 0.03);
    drawTargetBrackets(
      ctx,
      44 + pad,
      44 + pad,
      11,
      hitFlash > 0 ? '#ffffff' : (isLockingPlayer ? '#f43f5e' : '#fb7185'),
      isLockingPlayer ? 2.6 : 2.0,
      tickPulse
    );
    drawPillTag(
      ctx,
      0,
      isDamaged ? -52 : 52,
      '📡 SAM',
      '#fecdd3',
      isLockingPlayer ? 'rgba(244, 63, 94, 0.92)' : 'rgba(251, 113, 133, 0.68)'
    );
  }

  // Compact HP bar underneath when damaged
  if (isDamaged) {
    const pct = radar.hp / radar.maxHp;
    const barCol = pct > 0.45 ? '#fb7185' : '#ef4444';
    drawCompactHpBar(ctx, 0, 48, 56, 6, pct, barCol, 'rgba(251, 113, 133, 0.5)');
  }

  ctx.restore();
}

function drawProximityChevrons(ctx, spine, iStart, iEnd, side, playerX, playerY, time) {
  const pulse = 0.52 + 0.48 * Math.sin(time * 16);
  const inward = side < 0 ? 1 : -1;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = iStart; i <= iEnd; i++) {
    const n = spine[i];
    if (Math.abs(n.y - playerY) > 420) continue;
    const edgeX = side < 0 ? n.leftX : n.rightX;
    const dist = Math.hypot(playerX - edgeX, playerY - n.y);
    if (dist > 360) continue;
    const prox = Math.max(0.25, 1 - dist / 360);
    const scroll = ((time * 120) % 44);
    const cy = n.y + (scroll - 22) * 0.4;
    const cx = edgeX + inward * (12 + 4 * pulse);

    // Outer crimson/amber warning glow
    ctx.strokeStyle = prox > 0.65
      ? `rgba(244, 63, 94, ${(prox * (0.48 + 0.48 * pulse)).toFixed(2)})`
      : `rgba(251, 191, 36, ${(prox * (0.42 + 0.42 * pulse)).toFixed(2)})`;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(cx - inward * 9, cy - 11);
    ctx.lineTo(cx + inward * 7, cy);
    ctx.lineTo(cx - inward * 9, cy + 11);
    ctx.stroke();

    // Crisp bright inner chevron core
    ctx.strokeStyle = prox > 0.65
      ? `rgba(254, 226, 226, ${(prox * (0.68 + 0.30 * pulse)).toFixed(2)})`
      : `rgba(254, 243, 199, ${(prox * (0.62 + 0.30 * pulse)).toFixed(2)})`;
    ctx.lineWidth = 2.0;
    ctx.stroke();
  }
  ctx.restore();
}

function drawBraidedIsland(ctx, ptsList, landPat, pal, surfPulse, playerPlane, nearWall, time, camX, camY, parallaxScale, playerX, playerY) {
  if (ptsList.length < 2) return;
  const islPoly = [];
  for (let i = 0; i < ptsList.length; i++) islPoly.push([ptsList[i].x - ptsList[i].halfW, ptsList[i].y]);
  for (let i = ptsList.length - 1; i >= 0; i--) islPoly.push([ptsList[i].x + ptsList[i].halfW, ptsList[i].y]);

  ctx.save();
  tracePoints(ctx, islPoly);
  ctx.lineJoin = 'round';
  // Deep shadow halo on water (deeper when at Hard Deck inside the gorge!)
  ctx.strokeStyle = pal.shadow;
  ctx.lineWidth = playerPlane === 0 ? 68 : 52;
  ctx.stroke();
  // Zone-tinted reef shelf & pulsing white surf
  ctx.strokeStyle = pal.reef;
  ctx.lineWidth = 40 + surfPulse * 4;
  ctx.stroke();
  ctx.strokeStyle = pal.foam;
  ctx.lineWidth = 17 + surfPulse * 3;
  ctx.stroke();
  ctx.fillStyle = pal.cliffLower;
  ctx.fill();
  ctx.strokeStyle = pal.cliffStroke;
  ctx.lineWidth = 3.6;
  ctx.stroke();

  // Mid terrace with gentle 2.5D parallax shift away from camera + fBm texture blend
  const midPx = 0.028 * parallaxScale;
  const midPy = 0.018 * parallaxScale;
  const midPoly = [];
  for (let i = 0; i < ptsList.length; i++) {
    const iw = Math.max(6, ptsList[i].halfW - 14);
    const bx = ptsList[i].x - iw;
    const by = ptsList[i].y;
    midPoly.push([bx + (bx - camX) * midPx, by + (by - camY) * midPy]);
  }
  for (let i = ptsList.length - 1; i >= 0; i--) {
    const iw = Math.max(6, ptsList[i].halfW - 14);
    const bx = ptsList[i].x + iw;
    const by = ptsList[i].y;
    midPoly.push([bx + (bx - camX) * midPx, by + (by - camY) * midPy]);
  }
  tracePoints(ctx, midPoly);
  ctx.fillStyle = pal.cliffMid;
  ctx.fill();
  if (landPat) {
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = landPat;
    ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = pal.cliffMidHl;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  // Inner terraced mesa crown rising in 2.5D perspective using fBm land texture + smooth zone tint
  const topPx = 0.064 * parallaxScale;
  const topPy = 0.040 * parallaxScale;
  const innerPoly = [];
  for (let i = 0; i < ptsList.length; i++) {
    const iw = Math.max(4, ptsList[i].halfW - 28);
    const bx = ptsList[i].x - iw;
    const by = ptsList[i].y;
    innerPoly.push([bx + (bx - camX) * topPx, by + (by - camY) * topPy]);
  }
  for (let i = ptsList.length - 1; i >= 0; i--) {
    const iw = Math.max(4, ptsList[i].halfW - 28);
    const bx = ptsList[i].x + iw;
    const by = ptsList[i].y;
    innerPoly.push([bx + (bx - camX) * topPx, by + (by - camY) * topPy]);
  }
  tracePoints(ctx, innerPoly);
  ctx.fillStyle = landPat || pal.cliffMid;
  ctx.fill();
  ctx.fillStyle = pal.mesaTint;
  ctx.fill();
  ctx.strokeStyle = pal.cliffRimHl;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Hard Deck tactical danger rim pulse + pulsing proximity chevrons along island rock lips
  if (playerPlane === 0) {
    const dangerPulse = nearWall ? (0.55 + 0.45 * Math.sin(time * 16)) : 0.22;
    tracePoints(ctx, islPoly);
    ctx.strokeStyle = nearWall
      ? `rgba(251, 113, 133, ${dangerPulse.toFixed(2)})`
      : 'rgba(251, 191, 36, 0.24)';
    ctx.lineWidth = nearWall ? 3.4 : 1.8;
    ctx.stroke();

    if (nearWall) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < ptsList.length; i++) {
        const pt = ptsList[i];
        if (Math.abs(pt.y - playerY) > 360) continue;
        const sideDir = playerX >= pt.x ? 1 : -1;
        const lipX = pt.x + sideDir * pt.halfW;
        const dist = Math.hypot(playerX - lipX, playerY - pt.y);
        if (dist > 300) continue;
        const prox = Math.max(0.3, 1 - dist / 300);
        const cx = lipX + sideDir * (10 + 4 * dangerPulse);
        ctx.strokeStyle = `rgba(251, 113, 133, ${(prox * (0.5 + 0.48 * dangerPulse)).toFixed(2)})`;
        ctx.lineWidth = 4.0;
        ctx.beginPath();
        ctx.moveTo(cx - sideDir * 7, pt.y - 9);
        ctx.lineTo(cx + sideDir * 6, pt.y);
        ctx.lineTo(cx - sideDir * 7, pt.y + 9);
        ctx.stroke();
        ctx.strokeStyle = `rgba(254, 243, 199, ${(prox * 0.85).toFixed(2)})`;
        ctx.lineWidth = 1.7;
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawSamAcquisitionBeam(ctx, corridor, tactics, playerX, playerY, time) {
  if (!tactics || !(tactics.samLockProgress > 0.04) || !tactics.lockedRadarId) return;

  let rx = tactics.lockedRadarX;
  let ry = tactics.lockedRadarY;
  if (!Number.isFinite(rx) || !Number.isFinite(ry)) {
    const match = (corridor.rimRadars || []).find((r) => r.id === tactics.lockedRadarId);
    if (!match) return;
    rx = match.x;
    ry = match.y;
  }

  const prog = Math.max(0, Math.min(1, tactics.samLockProgress));
  const flash = 0.55 + 0.45 * Math.sin(time * (10 + prog * 22));

  ctx.save();

  // 1. Crimson-orange targeting laser line from locked cliff-top radar to jet
  ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(239, 68, 68, ${(0.14 + prog * 0.44).toFixed(2)})`;
  ctx.lineWidth = 4.0 + prog * 7.5;
  ctx.beginPath();
  ctx.moveTo(rx, ry);
  ctx.lineTo(playerX, playerY);
  ctx.stroke();

  ctx.strokeStyle = `rgba(251, 146, 60, ${(0.35 + prog * 0.55).toFixed(2)})`;
  ctx.lineWidth = 1.8 + prog * 2.4;
  ctx.setLineDash([18 - prog * 6, 12 - prog * 4]);
  ctx.lineDashOffset = -time * (180 + prog * 360);
  ctx.beginPath();
  ctx.moveTo(rx, ry);
  ctx.lineTo(playerX, playerY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Razor-thin hot crimson-white core laser as lock nears completion
  if (prog > 0.45) {
    ctx.strokeStyle = `rgba(254, 226, 226, ${((prog - 0.35) * 0.95).toFixed(2)})`;
    ctx.lineWidth = 1.2 + prog * 0.8;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(playerX, playerY);
    ctx.stroke();
  }

  // Emitter glint at the tracking radar dish
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const eg = ctx.createRadialGradient(rx, ry, 2, rx, ry, 18 + prog * 18);
  eg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  eg.addColorStop(0.45, 'rgba(244, 63, 94, 0.80)');
  eg.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = eg;
  ctx.beginPath();
  ctx.arc(rx, ry, 18 + prog * 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Rotating crimson SAM lock reticle shrinking tightly onto the player jet
  const retR = 76 - prog * 44;
  ctx.save();
  ctx.translate(playerX, playerY);

  // Progress lock fill arc around jet
  ctx.strokeStyle = prog > 0.65
    ? `rgba(244, 63, 94, ${(0.65 + 0.35 * flash).toFixed(2)})`
    : 'rgba(251, 146, 60, 0.72)';
  ctx.lineWidth = 2.6 + prog * 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, retR + 6, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * prog);
  ctx.stroke();

  // Rotating 4-bracket crimson lock diamond/ring
  ctx.save();
  ctx.rotate(time * (1.8 + prog * 4.2));
  ctx.strokeStyle = prog > 0.65 ? '#fb7185' : '#fb923c';
  ctx.lineWidth = 2.2;
  for (let k = 0; k < 4; k++) {
    const a = k * (Math.PI * 0.5);
    ctx.beginPath();
    ctx.arc(0, 0, retR, a - 0.32, a + 0.32);
    ctx.stroke();
    // Converging lock ticks pointing inward
    const tx1 = Math.cos(a) * (retR + 9);
    const ty1 = Math.sin(a) * (retR + 9);
    const tx2 = Math.cos(a) * (retR - 7);
    const ty2 = Math.sin(a) * (retR - 7);
    ctx.beginPath();
    ctx.moveTo(tx1, ty1);
    ctx.lineTo(tx2, ty2);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp SAM LOCK! warning pill when > 0.65
  if (prog > 0.65) {
    drawPillTag(
      ctx,
      0,
      -(retR + 22),
      'SAM LOCK!',
      '#fff1f2',
      `rgba(244, 63, 94, ${(0.65 + 0.35 * flash).toFixed(2)})`,
      'rgba(127, 29, 29, 0.88)',
      '900 10px Orbitron, sans-serif'
    );
  }

  ctx.restore();
  ctx.restore();
}

function drawActiveHoldGate(ctx, corridor, activeHoldY, time) {
  const bounds = sampleSpineBoundsAtY(corridor, activeHoldY);
  const lx = bounds.leftX + 14;
  const rx = bounds.rightX - 14;
  if (rx <= lx + 20) return;

  const pulse = 0.55 + 0.45 * Math.sin(time * 7.5);
  ctx.save();

  // Wide glowing red-amber energy containment band across the canyon mouth
  ctx.strokeStyle = `rgba(239, 68, 68, ${(0.22 + 0.16 * pulse).toFixed(2)})`;
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.moveTo(lx, activeHoldY);
  ctx.lineTo(rx, activeHoldY);
  ctx.stroke();

  // Secondary warm amber inner plasma shimmer
  ctx.strokeStyle = `rgba(251, 146, 60, ${(0.42 + 0.25 * pulse).toFixed(2)})`;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(lx, activeHoldY);
  ctx.lineTo(rx, activeHoldY);
  ctx.stroke();

  // High-visibility scrolling red-amber dashed barrier line
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 3.2;
  ctx.setLineDash([20, 14]);
  ctx.lineDashOffset = -time * 95;
  ctx.beginPath();
  ctx.moveTo(lx, activeHoldY);
  ctx.lineTo(rx, activeHoldY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Tethered pulsing naval hazard buoys spaced cleanly across the water span
  const span = rx - lx;
  const buoyCount = Math.max(3, Math.min(9, Math.floor(span / 145)));
  for (let b = 0; b <= buoyCount; b++) {
    const bx = lx + (span * b) / buoyCount;
    const strobe = 0.5 + 0.5 * Math.sin(time * 9 + b * 1.1);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, activeHoldY, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const bg = ctx.createRadialGradient(bx, activeHoldY, 1, bx, activeHoldY, 18 * (0.7 + 0.35 * strobe));
    bg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    bg.addColorStop(0.42, 'rgba(244, 63, 94, 0.78)');
    bg.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bx, activeHoldY, 18 * (0.7 + 0.35 * strobe), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Bold high-contrast lockdown banner pill centered across the canyon mouth
  const label = 'SECTOR LOCKDOWN: SPLASH HOSTILE TO BREACH';
  ctx.font = '900 12px Orbitron, sans-serif';
  const tw = Math.ceil(ctx.measureText(label).width);
  const pw = tw + 30;
  const ph = 24;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
  ctx.beginPath();
  ctx.roundRect(bounds.cx - pw * 0.5, activeHoldY - ph - 10, pw, ph, 7);
  ctx.fill();
  ctx.strokeStyle = `rgba(251, 113, 133, ${(0.65 + 0.35 * pulse).toFixed(2)})`;
  ctx.lineWidth = 2.0;
  ctx.stroke();

  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, bounds.cx, activeHoldY - ph * 0.5 - 9.5);
  ctx.restore();
}

function drawEasternGorgeSunShadow(ctx, spine, iStart, iEnd, playerPlane, isNight) {
  if (iEnd <= iStart) return;
  const penumbraMax = playerPlane === 0 ? 195 : 138;
  const umbraMax = playerPlane === 0 ? 114 : 78;
  const penumbraRakeY = playerPlane === 0 ? 28 : 18;
  const umbraRakeY = playerPlane === 0 ? 15 : 10;

  const outerPoly = [];
  const innerPoly = [];

  // Eastern wall boundary (anchor edge)
  for (let i = iStart; i <= iEnd; i++) {
    const n = spine[i];
    outerPoly.push([n.rightX + 8, n.y]);
    innerPoly.push([n.rightX + 8, n.y]);
  }
  // Westward directional shadow projection onto the gorge water
  for (let i = iEnd; i >= iStart; i--) {
    const n = spine[i];
    const span = Math.max(40, n.rightX - n.leftX);
    const penDepth = Math.min(span * 0.48, penumbraMax);
    const umbDepth = Math.min(span * 0.28, umbraMax);
    outerPoly.push([Math.max(n.leftX + 20, n.rightX - penDepth), n.y + penumbraRakeY]);
    innerPoly.push([Math.max(n.leftX + 36, n.rightX - umbDepth), n.y + umbraRakeY]);
  }

  ctx.save();
  // Outer sweeping directional cliff penumbra cast westward across the water
  tracePoints(ctx, outerPoly);
  ctx.fillStyle = isNight
    ? 'rgba(2, 6, 23, 0.28)'
    : (playerPlane === 0 ? 'rgba(4, 18, 40, 0.24)' : 'rgba(6, 20, 44, 0.17)');
  ctx.fill();

  // Inner deep directional cliff umbra hugging the eastern mesa face
  tracePoints(ctx, innerPoly);
  ctx.fillStyle = isNight
    ? 'rgba(1, 4, 16, 0.40)'
    : (playerPlane === 0 ? 'rgba(2, 11, 28, 0.34)' : 'rgba(4, 14, 34, 0.24)');
  ctx.fill();
  ctx.restore();
}

function drawFieryCanyonEmbers(ctx, spine, iStart, iEnd, time, speedMult, isNight) {
  const spd = Math.max(0.9, Number(speedMult) || 1.0);
  const orangeStreaks = [];
  const goldStreaks = [];
  const sparkCores = [];

  for (let i = iStart; i <= iEnd; i += 2) {
    const n = spine[i];
    const sec = n.sectorIdx || 0;
    if (sec < 2) continue;

    // Zones 3 & 4 whip more fiery embers across the desert gorge
    const count = sec >= 3 ? 3 : 2;
    const corridorSpan = Math.max(120, n.rightX - n.leftX);
    const windSpeed = (sec >= 3 ? 390 : 280) * spd;

    for (let e = 0; e < count; e++) {
      const seed = (i * 43 + e * 97 + sec * 17) % 100;
      const fracX = (seed / 100) * 1.18 - 0.09; // spans water & sweeps slightly over cliff rims
      const flutter = Math.sin(time * (3.6 + (seed % 7) * 0.45) + seed * 0.6) * 28;
      const rawScroll = (time * windSpeed + seed * 37) % 280;
      const scrollY = rawScroll < 0 ? rawScroll + 280 : rawScroll;

      const ex = n.leftX + fracX * corridorSpan + flutter;
      const ey = n.y - 140 + scrollY;
      const tailDx = -4 - (seed % 5) * 1.3;
      const tailDy = -(12 + spd * 8 + (seed % 4) * 3.5);
      const isGold = ((i + e) % 3) === 0;

      if (isGold) {
        goldStreaks.push(ex, ey, ex + tailDx, ey + tailDy);
      } else {
        orangeStreaks.push(ex, ey, ex + tailDx, ey + tailDy);
      }
      sparkCores.push(ex, ey, isGold ? 2.1 : 1.7);
    }
  }

  if (sparkCores.length === 0) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';

  if (orangeStreaks.length > 0) {
    ctx.strokeStyle = isNight ? 'rgba(249, 115, 22, 0.72)' : 'rgba(249, 115, 22, 0.58)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let k = 0; k < orangeStreaks.length; k += 4) {
      ctx.moveTo(orangeStreaks[k], orangeStreaks[k + 1]);
      ctx.lineTo(orangeStreaks[k + 2], orangeStreaks[k + 3]);
    }
    ctx.stroke();
  }

  if (goldStreaks.length > 0) {
    ctx.strokeStyle = isNight ? 'rgba(251, 191, 36, 0.78)' : 'rgba(253, 224, 71, 0.64)';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    for (let k = 0; k < goldStreaks.length; k += 4) {
      ctx.moveTo(goldStreaks[k], goldStreaks[k + 1]);
      ctx.lineTo(goldStreaks[k + 2], goldStreaks[k + 3]);
    }
    ctx.stroke();
  }

  ctx.fillStyle = isNight ? 'rgba(254, 249, 195, 0.92)' : 'rgba(255, 251, 235, 0.85)';
  ctx.beginPath();
  for (let k = 0; k < sparkCores.length; k += 3) {
    const sx = sparkCores[k];
    const sy = sparkCores[k + 1];
    const sr = sparkCores[k + 2];
    ctx.moveTo(sx + sr, sy);
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

function drawPipelineSpanShadow(ctx, span, playerPlane, isNight) {
  if (!span) return;
  const offX = playerPlane === 0 ? 18 : 10;
  const offY = playerPlane === 0 ? 40 : 22;
  const shH = (span.trussDepthPx || 38) * (playerPlane === 0 ? 1.15 : 0.92);
  const lx = span.leftX;
  const rx = span.rightX;
  if (rx <= lx + 20) return;

  ctx.save();
  ctx.fillStyle = isNight ? 'rgba(2, 6, 23, 0.56)' : (playerPlane === 0 ? 'rgba(2, 16, 32, 0.46)' : 'rgba(2, 16, 32, 0.30)');
  ctx.fillRect(lx + offX, span.y + offY - shH * 0.5, rx - lx, shH);

  // Subtle cross-truss shadow bars on water surface
  ctx.strokeStyle = isNight ? 'rgba(2, 6, 23, 0.40)' : 'rgba(1, 10, 24, 0.28)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  const bays = Math.max(4, Math.round((rx - lx) / 68));
  const bayW = (rx - lx) / bays;
  for (let b = 0; b < bays; b++) {
    const x0 = lx + offX + b * bayW;
    const x1 = x0 + bayW;
    ctx.moveTo(x0, span.y + offY - shH * 0.45);
    ctx.lineTo(x1, span.y + offY + shH * 0.45);
    ctx.moveTo(x1, span.y + offY - shH * 0.45);
    ctx.lineTo(x0, span.y + offY + shH * 0.45);
  }
  ctx.stroke();
  ctx.restore();
}

function drawPipelineSpanStructure(ctx, span, time, isNight, playerPlane, camX, camY, parallaxScale) {
  if (!span) return;
  const pxShift = 0.055 * parallaxScale;
  const pyShift = 0.036 * parallaxScale;
  const baseY = span.y;
  const drawY = baseY + (baseY - camY) * pyShift;
  const lx = span.anchorLeftX + (span.anchorLeftX - camX) * pxShift;
  const rx = span.anchorRightX + (span.anchorRightX - camX) * pxShift;
  const waterL = span.leftX + (span.leftX - camX) * pxShift;
  const waterR = span.rightX + (span.rightX - camX) * pxShift;
  const depth = (span.trussDepthPx || 38) * (playerPlane === 0 ? 1.08 : 0.94);
  const halfD = depth * 0.5;
  const spanLen = rx - lx;
  if (spanLen < 40) return;

  ctx.save();

  // 1. Reinforced concrete & yellow-hazard-striped cliff-rim anchor abutments
  for (const side of [-1, 1]) {
    const ax = side < 0 ? lx : rx - 58;
    ctx.fillStyle = isNight ? '#1e293b' : '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;
    ctx.fillRect(ax, drawY - halfD - 14, 58, depth + 28);
    ctx.strokeRect(ax, drawY - halfD - 14, 58, depth + 28);

    // Industrial yellow-black hazard chevron edge facing the gorge
    const edgeX = side < 0 ? (ax + 48) : ax;
    ctx.fillStyle = '#facc15';
    ctx.fillRect(edgeX, drawY - halfD - 11, 10, depth + 22);
    ctx.fillStyle = '#0f172a';
    for (let hy = drawY - halfD - 8; hy < drawY + halfD + 8; hy += 12) {
      ctx.fillRect(edgeX, hy, 10, 5);
    }

    // Optional pumping manifold station on one rim abutment
    if (span.hasPumpHouse && span.pumpSide === side) {
      const px = side < 0 ? (ax - 38) : (ax + 54);
      ctx.fillStyle = isNight ? '#0f172a' : '#475569';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.8;
      ctx.fillRect(px, drawY - 26, 42, 52);
      ctx.strokeRect(px, drawY - 26, 42, 52);
      // Cylindrical pressure tank domes
      ctx.fillStyle = isNight ? '#334155' : '#94a3b8';
      ctx.beginPath();
      ctx.arc(px + 21, drawY - 11, 9, 0, Math.PI * 2);
      ctx.arc(px + 21, drawY + 11, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. Industrial dark-steel lattice truss walkway bed
  ctx.fillStyle = isNight ? 'rgba(15, 23, 42, 0.88)' : 'rgba(30, 41, 59, 0.84)';
  ctx.fillRect(lx + 42, drawY - halfD, spanLen - 84, depth);

  // Diagonal lattice truss cross-bracing girders
  const bays = Math.max(6, Math.round((spanLen - 84) / 52));
  const bayW = (spanLen - 84) / bays;
  ctx.strokeStyle = isNight ? '#475569' : '#64748b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let b = 0; b < bays; b++) {
    const x0 = lx + 42 + b * bayW;
    const x1 = x0 + bayW;
    ctx.moveTo(x0, drawY - halfD);
    ctx.lineTo(x1, drawY + halfD);
    ctx.moveTo(x1, drawY - halfD);
    ctx.lineTo(x0, drawY + halfD);
    ctx.moveTo(x0, drawY - halfD);
    ctx.lineTo(x0, drawY + halfD);
  }
  ctx.stroke();

  // Heavy top & bottom steel truss chords
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(lx + 40, drawY - halfD);
  ctx.lineTo(rx - 40, drawY - halfD);
  ctx.moveTo(lx + 40, drawY + halfD);
  ctx.lineTo(rx - 40, drawY + halfD);
  ctx.stroke();

  ctx.strokeStyle = isNight ? '#64748b' : '#cbd5e1';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(lx + 40, drawY - halfD);
  ctx.lineTo(rx - 40, drawY - halfD);
  ctx.moveTo(lx + 40, drawY + halfD);
  ctx.lineTo(rx - 40, drawY + halfD);
  ctx.stroke();

  // 3. Parallel thick metallic crude-oil pipelines with specular ridge & bolted flange joints
  const pipeCount = span.pipeCount || 2;
  const pipeSpread = pipeCount === 3 ? [-10, 0, 10] : [-7, 7];
  for (let p = 0; p < pipeSpread.length; p++) {
    const py = drawY + pipeSpread[p];
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 8.4;
    ctx.beginPath();
    ctx.moveTo(lx + 24, py);
    ctx.lineTo(rx - 24, py);
    ctx.stroke();

    ctx.strokeStyle = isNight ? '#334155' : (p === 1 ? '#78716c' : '#64748b');
    ctx.lineWidth = 5.8;
    ctx.beginPath();
    ctx.moveTo(lx + 24, py);
    ctx.lineTo(rx - 24, py);
    ctx.stroke();

    // Specular pipe top highlight
    ctx.strokeStyle = isNight ? 'rgba(148, 163, 184, 0.35)' : 'rgba(241, 245, 249, 0.56)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lx + 26, py - 1.5);
    ctx.lineTo(rx - 26, py - 1.5);
    ctx.stroke();
  }

  // Bolted steel pipe collar clamps & subtle drifting pressure steam puffs
  const clampStep = 110;
  for (let cxPos = waterL + 55; cxPos < waterR - 55; cxPos += clampStep) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cxPos - 3, drawY - halfD + 3, 6, depth - 6);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(cxPos - 1.5, drawY - halfD + 5, 3, depth - 10);
  }

  // Subtle pressure-valve steam puff drifting off center span
  const steamPhase = (time * 0.45 + (span.phase || 0)) % 1;
  const steamX = (waterL + waterR) * 0.5 - steamPhase * 34;
  const steamY = drawY - halfD + 4 + steamPhase * 22;
  const steamA = Math.sin(steamPhase * Math.PI) * (isNight ? 0.16 : 0.24);
  if (steamA > 0.02) {
    ctx.fillStyle = `rgba(226, 232, 240, ${steamA.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(steamX, steamY, 8 + steamPhase * 16, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Glowing Amber-Yellow Aviation Hazard Beacons spaced along the pipeline span
  const bSpace = Math.max(115, span.beaconSpacing || 160);
  const bCount = Math.max(2, Math.floor((waterR - waterL) / bSpace));
  for (let bi = 0; bi <= bCount; bi++) {
    const bx = waterL + ((waterR - waterL) * bi) / bCount;
    const strobe = 0.55 + 0.45 * Math.sin(time * 6.8 + bi * 1.15 + (span.phase || 0));
    const glowR = (isNight ? 28 : 20) * (0.78 + 0.32 * strobe);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const bg = ctx.createRadialGradient(bx, drawY, 1.5, bx, drawY, glowR);
    bg.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    bg.addColorStop(0.32, `rgba(253, 224, 71, ${(0.78 * strobe).toFixed(3)})`);
    bg.addColorStop(0.68, `rgba(245, 158, 11, ${(0.38 * strobe).toFixed(3)})`);
    bg.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bx, drawY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(bx, drawY, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Subtle Hard Deck tactical clearance cue when skimming low toward a span
  if (playerPlane === 0 && span.sectorIdx >= 1) {
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(waterL + 16, drawY + halfD + 6);
    ctx.lineTo(waterR - 16, drawY + halfD + 6);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

/**
 * Optional overhead pass for rendering Hormuz pipeline truss spans above Hard Deck entities
 * (used when `drawCorridorWorld` is called with `deferOverhead: true`).
 */
export function drawCorridorOverheadSpans(ctx, corridor, camX, camY, viewW, viewH, time = 0, {
  isNight = false,
  playerPlane = 1
} = {}) {
  if (!ctx || !corridor || !Array.isArray(corridor.pipelineSpans) || corridor.pipelineSpans.length === 0) return;
  const viewHalfH = viewH * 0.72 + 520;
  const minY = camY - viewHalfH;
  const maxY = camY + viewHalfH;
  const parallaxScale = playerPlane === 0 ? 1.0 : 0.42;

  for (let i = 0; i < corridor.pipelineSpans.length; i++) {
    const span = corridor.pipelineSpans[i];
    if (!span || span.y < minY - 220 || span.y > maxY + 220) continue;
    drawPipelineSpanStructure(ctx, span, time, isNight, playerPlane, camX, camY, parallaxScale);
  }
}

function drawCliffOverhang(ctx, ov, pal, landPat, isNight, playerPlane, camX, camY, parallaxScale) {
  if (!ov) return;
  const side = ov.side < 0 ? -1 : 1;
  const inward = -side;
  const halfLen = (ov.lengthY || 300) * 0.5;
  const prot = ov.protrudePx || 64;
  const tiers = ov.tiers || 2;

  // 1. Cast deep directional shadow beneath the overhanging rock shelf onto water
  ctx.save();
  ctx.fillStyle = isNight ? 'rgba(2, 6, 23, 0.48)' : (playerPlane === 0 ? 'rgba(4, 16, 34, 0.38)' : 'rgba(4, 16, 34, 0.24)');
  ctx.beginPath();
  ctx.moveTo(ov.anchorX - inward * 12, ov.y - halfLen * 0.88 + 26);
  ctx.quadraticCurveTo(ov.anchorX + inward * (prot * 1.24), ov.y + 34, ov.anchorX - inward * 12, ov.y + halfLen * 0.88 + 26);
  ctx.closePath();
  ctx.fill();

  // 2. Stepped Zagros terraced geological overhang ledges with 2.5D parallax
  for (let t = 0; t < tiers; t++) {
    const frac = t / Math.max(1, tiers - 1);
    const pFactorX = (0.042 + frac * 0.044) * parallaxScale;
    const pFactorY = (0.028 + frac * 0.028) * parallaxScale;
    const ax = ov.anchorX + (ov.anchorX - camX) * pFactorX;
    const ay = ov.y + (ov.y - camY) * pFactorY;
    const tierProt = prot * (1.0 - t * 0.22);
    const tierHalfL = halfLen * (1.0 - t * 0.16);

    ctx.beginPath();
    ctx.moveTo(ax - inward * 36, ay - tierHalfL);
    ctx.lineTo(ax + inward * (tierProt * 0.45), ay - tierHalfL * 0.62);
    ctx.lineTo(ax + inward * tierProt, ay - tierHalfL * 0.18);
    ctx.lineTo(ax + inward * (tierProt * 0.92), ay + tierHalfL * 0.26);
    ctx.lineTo(ax + inward * (tierProt * 0.38), ay + tierHalfL * 0.68);
    ctx.lineTo(ax - inward * 36, ay + tierHalfL);
    ctx.closePath();

    ctx.fillStyle = t === tiers - 1 ? (landPat || pal.cliffMid) : (t === 0 ? pal.cliffLower : pal.cliffMid);
    ctx.fill();
    if (t === tiers - 1) {
      ctx.fillStyle = pal.mesaTint;
      ctx.fill();
    }
    ctx.strokeStyle = t === tiers - 1 ? pal.cliffRimHl : pal.cliffMidHl;
    ctx.lineWidth = t === tiers - 1 ? 2.4 : 1.8;
    ctx.stroke();
  }
  ctx.restore();
}

function drawIslandSplitBreakers(ctx, split, time, isNight) {
  if (!split) return;
  const br = split.breakerRadius || 40;
  const wave = (time * 1.15) % 1;

  ctx.save();
  // Southern prow white-teal V-breakers splitting the gorge current into port & starboard lanes
  for (let k = 0; k < 2; k++) {
    const ph = (wave + k * 0.5) % 1;
    const a = Math.sin(ph * Math.PI) * (isNight ? 0.34 : 0.56);
    const spread = br * (0.65 + ph * 0.85);
    const py = split.startY + 12 + ph * 26;
    ctx.strokeStyle = isNight
      ? `rgba(125, 211, 252, ${a.toFixed(3)})`
      : `rgba(240, 253, 250, ${a.toFixed(3)})`;
    ctx.lineWidth = 3.2 - ph * 1.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(split.prowX - spread, py - 24);
    ctx.quadraticCurveTo(split.prowX, py + 12, split.prowX + spread, py - 24);
    ctx.stroke();
  }

  // Northern stern foaming wake convergence
  const sternA = isNight ? 0.24 : 0.40;
  ctx.strokeStyle = isNight
    ? `rgba(56, 189, 248, ${sternA.toFixed(2)})`
    : `rgba(224, 242, 254, ${sternA.toFixed(2)})`;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(split.sternX - br * 0.7, split.endY + 10);
  ctx.quadraticCurveTo(split.sternX, split.endY - 26, split.sternX + br * 0.7, split.endY + 10);
  ctx.stroke();
  ctx.restore();
}

function drawIslandFortificationProp(ctx, fort, time, isNight, playerPlane, camX, camY, parallaxScale) {
  if (!fort) return;
  const topPx = 0.064 * parallaxScale;
  const topPy = 0.040 * parallaxScale;
  const fx = fort.x + (fort.x - camX) * topPx;
  const fy = fort.y + (fort.y - camY) * topPy;

  ctx.save();
  ctx.translate(fx, fy);

  if (fort.alive === false) {
    // Smoldering blown-out AA bunker crater on the island mesa
    const cg = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
    cg.addColorStop(0, 'rgba(2, 6, 23, 0.90)');
    cg.addColorStop(0.55, 'rgba(234, 88, 12, 0.36)');
    cg.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();

    const fl = 0.6 + 0.4 * Math.sin(time * 14 + (fort.phase || 0));
    ctx.fillStyle = `rgba(251, 146, 60, ${(0.55 * fl).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(0, 0, 7 * fl, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const hitFlash = fort.hitFlash > 0 ? Math.min(1, fort.hitFlash * 6.5) : 0;

  // Sandbag revetment ring & octagonal concrete emplacement pad
  ctx.fillStyle = isNight ? '#1e293b' : '#475569';
  ctx.strokeStyle = isNight ? '#334155' : '#94a3b8';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rx = Math.cos(a) * 24;
    const ry = Math.sin(a) * 24;
    if (i === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sandbag bunker crest segments
  ctx.strokeStyle = isNight ? '#57534e' : '#d6d3d1';
  ctx.lineWidth = 3.2;
  ctx.setLineDash([8, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, 27, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Rotating turret house or radar vantage dome
  const ang = Number.isFinite(fort.turretAngle) ? fort.turretAngle : (time * 0.9 + (fort.phase || 0));
  ctx.save();
  ctx.rotate(ang);
  ctx.fillStyle = hitFlash > 0 ? '#ffffff' : (isNight ? '#334155' : '#64748b');
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.6;
  ctx.fillRect(-11, -10, 22, 20);
  ctx.strokeRect(-11, -10, 22, 20);

  if (fort.kind === 'radar_vantage') {
    // Tactical spotter dish & amber optics glint
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(4, 0, 9, -0.9, 0.9);
    ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Twin heavy AA autocannon barrels
    ctx.strokeStyle = hitFlash > 0 ? '#fef08a' : '#e2e8f0';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(8, -4.5);
    ctx.lineTo(25, -4.5);
    ctx.moveTo(8, 4.5);
    ctx.lineTo(25, 4.5);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle tactical targeting brackets when player is at Angels 20
  if (playerPlane === 1) {
    const pulse = 0.55 + 0.35 * Math.sin(time * 5.2 + (fort.phase || 0));
    drawTargetBrackets(ctx, 32, 32, 8, hitFlash > 0 ? '#ffffff' : '#fb923c', 1.7, pulse);
  }
  if (fort.hp < fort.maxHp) {
    drawCompactHpBar(ctx, 0, 34, 44, 5, fort.hp / Math.max(1, fort.maxHp), '#fb923c', 'rgba(251, 146, 60, 0.55)');
  }
  ctx.restore();
}

function drawSearchlightGantry(ctx, gantry, time, isNight, camX, camY, parallaxScale) {
  if (!gantry) return;
  const pX = 0.068 * parallaxScale;
  const pY = 0.042 * parallaxScale;
  const gx = gantry.x + (gantry.x - camX) * pX;
  const gy = gantry.y + (gantry.y - camY) * pY;
  const side = gantry.side < 0 ? -1 : 1;
  const inward = -side;
  const isCyan = gantry.beamColor === 'cyan';
  const highZoneBoost = gantry.sectorIdx >= 3 ? 1.25 : 0.92;
  const nightBoost = isNight ? 1.55 : 0.88;
  const intensity = Math.min(1.45, highZoneBoost * nightBoost);

  const sweepAng = gantry.baseAngle + Math.sin(time * (gantry.sweepSpeed || 0.85) + (gantry.sweepPhase || 0)) * (gantry.sweepArc || 0.62);
  const beamLen = gantry.beamLength || 460;
  const halfCone = (gantry.beamWidthRad || 0.22) * 0.5;
  const endX = gx + Math.cos(sweepAng) * beamLen;
  const endY = gy + Math.sin(sweepAng) * beamLen;

  ctx.save();

  // 1. Volumetric additive tactical searchlight cone slicing across the canyon water
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const coneG = ctx.createLinearGradient(gx, gy, endX, endY);
  if (isCyan) {
    coneG.addColorStop(0, `rgba(224, 242, 254, ${(0.44 * intensity).toFixed(3)})`);
    coneG.addColorStop(0.32, `rgba(56, 189, 248, ${(0.26 * intensity).toFixed(3)})`);
    coneG.addColorStop(0.75, `rgba(14, 165, 233, ${(0.11 * intensity).toFixed(3)})`);
    coneG.addColorStop(1, 'rgba(14, 165, 233, 0)');
  } else {
    coneG.addColorStop(0, `rgba(254, 249, 195, ${(0.46 * intensity).toFixed(3)})`);
    coneG.addColorStop(0.32, `rgba(250, 204, 21, ${(0.28 * intensity).toFixed(3)})`);
    coneG.addColorStop(0.75, `rgba(245, 158, 11, ${(0.12 * intensity).toFixed(3)})`);
    coneG.addColorStop(1, 'rgba(245, 158, 11, 0)');
  }
  ctx.fillStyle = coneG;
  ctx.beginPath();
  ctx.moveTo(gx, gy);
  ctx.arc(gx, gy, beamLen, sweepAng - halfCone, sweepAng + halfCone);
  ctx.closePath();
  ctx.fill();

  // Luminous oval spotlight water reflection pool near outer reach of beam
  const poolX = gx + Math.cos(sweepAng) * (beamLen * 0.72);
  const poolY = gy + Math.sin(sweepAng) * (beamLen * 0.72);
  const poolR = 54 + (gantry.sectorIdx >= 3 ? 16 : 0);
  const pg = ctx.createRadialGradient(poolX, poolY, 4, poolX, poolY, poolR);
  pg.addColorStop(0, isCyan
    ? `rgba(186, 230, 253, ${(0.26 * intensity).toFixed(3)})`
    : `rgba(254, 240, 138, ${(0.28 * intensity).toFixed(3)})`);
  pg.addColorStop(0.55, isCyan
    ? `rgba(56, 189, 248, ${(0.12 * intensity).toFixed(3)})`
    : `rgba(250, 204, 21, ${(0.12 * intensity).toFixed(3)})`);
  pg.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.ellipse(poolX, poolY, poolR * 1.15, poolR * 0.72, sweepAng, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Cantilevered steel cliff-edge gantry catwalk structure
  ctx.translate(gx, gy);
  ctx.fillStyle = isNight ? '#1e293b' : '#334155';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.0;
  ctx.fillRect(inward > 0 ? -38 : -10, -14, 48, 28);
  ctx.strokeRect(inward > 0 ? -38 : -10, -14, 48, 28);

  // Diagonal truss rail stripes
  ctx.strokeStyle = isCyan ? '#38bdf8' : '#facc15';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(inward > 0 ? -34 : -6, -10);
  ctx.lineTo(inward > 0 ? 6 : 34, -10);
  ctx.moveTo(inward > 0 ? -34 : -6, 10);
  ctx.lineTo(inward > 0 ? 6 : 34, 10);
  ctx.stroke();

  // Searchlight emitter turret head
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isCyan ? '#e0f2fe' : '#fef08a';
  ctx.beginPath();
  ctx.arc(Math.cos(sweepAng) * 4, Math.sin(sweepAng) * 4, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Optional spinning mini radar dish on rear gantry mast
  if (gantry.hasRadarDish) {
    ctx.save();
    ctx.translate(-inward * 24, 0);
    ctx.rotate(time * 2.4 + (gantry.sweepPhase || 0));
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-7, -4);
    ctx.lineTo(7, -4);
    ctx.moveTo(0, -4);
    ctx.lineTo(0, 4);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawFlareTowerProp(ctx, tower, time, isNight, camX, camY, parallaxScale) {
  if (!tower) return;
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.6 + (tower.phase || 0));
  const flicker = 0.78 + 0.22 * Math.sin(time * 22 + tower.y * 0.03 + (tower.phase || 0));

  ctx.save();
  ctx.translate(tower.x, tower.y);

  // 1. Water surf collar & dancing orange fire shimmer reflection on the dark Breakout Basin water
  ctx.strokeStyle = isNight
    ? `rgba(125, 211, 252, ${(0.16 + 0.08 * pulse).toFixed(2)})`
    : `rgba(224, 242, 254, ${(0.24 + 0.10 * pulse).toFixed(2)})`;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 32 + pulse * 4, 0, Math.PI * 2);
  ctx.stroke();

  // Fire reflection glow rippling on water around the tripod jacket
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const refR = (isNight ? 88 : 64) * flicker;
  const rg = ctx.createRadialGradient(0, 12, 6, 0, 12, refR);
  rg.addColorStop(0, `rgba(251, 146, 60, ${(isNight ? 0.34 : 0.22).toFixed(3)})`);
  rg.addColorStop(0.55, `rgba(234, 88, 12, ${(isNight ? 0.16 : 0.10).toFixed(3)})`);
  rg.addColorStop(1, 'rgba(234, 88, 12, 0)');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.ellipse(0, 14, refR * 1.15, refR * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Steel offshore jacket tripod base
  ctx.fillStyle = isNight ? '#1e293b' : '#334155';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Lattice derrick boom rising in subtle 2.5D parallax toward camera offset
  const tipOffX = Math.max(-28, Math.min(28, (tower.x - camX) * 0.045 * parallaxScale));
  const tipOffY = Math.max(-28, Math.min(28, (tower.y - camY) * 0.045 * parallaxScale)) - 14;
  ctx.strokeStyle = isNight ? '#64748b' : '#94a3b8';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-14, -10);
  ctx.lineTo(tipOffX, tipOffY);
  ctx.moveTo(14, -10);
  ctx.lineTo(tipOffX, tipOffY);
  ctx.moveTo(0, 16);
  ctx.lineTo(tipOffX, tipOffY);
  ctx.stroke();

  // 3. Diagonal windblown soot puff from the flare tip
  const puffPhase = (time * 0.34 + (tower.phase || 0)) % 1;
  const smX = tipOffX - puffPhase * 52;
  const smY = tipOffY + puffPhase * 38;
  const smA = Math.sin(puffPhase * Math.PI) * (isNight ? 0.32 : 0.38);
  if (smA > 0.02) {
    ctx.fillStyle = `rgba(30, 41, 59, ${smA.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(smX, smY, 9 + puffPhase * 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Blazing additive gas-flare flame torch at derrick crown
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const flareR = (isNight ? 46 : 34) * flicker * (tower.isApproachGate ? 1.15 : 1.05);
  const fg = ctx.createRadialGradient(tipOffX, tipOffY, 2, tipOffX, tipOffY, flareR);
  fg.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  fg.addColorStop(0.28, tower.flameColor === 'amber' ? 'rgba(254, 240, 138, 0.92)' : 'rgba(253, 186, 116, 0.92)');
  fg.addColorStop(0.64, 'rgba(249, 115, 22, 0.56)');
  fg.addColorStop(1, 'rgba(220, 38, 38, 0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(tipOffX, tipOffY, flareR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

export function drawCorridorWorld(ctx, corridor, camX, camY, viewW, viewH, landPat, time = 0, {
  isNight = false,
  playerPlane = 1,
  nearWall = false,
  trenchBonusActive = false,
  speedMult = 1.0,
  inBreakoutBasin = false,
  oilRigImg = null,
  radarImg = null,
  tactics = null,
  playerX = camX,
  playerY = camY,
  activeHoldY = null,
  deferOverhead = false
} = {}) {
  if (!ctx || !corridor || !corridor.spine || corridor.spine.length < 2) return;
  const spine = corridor.spine;
  const viewHalfH = viewH * 0.72 + 520;
  const minY = camY - viewHalfH;
  const maxY = camY + viewHalfH;

  const iStart = Math.max(0, Math.floor((corridor.startY - maxY) / corridor.stepY) - 2);
  const iEnd = Math.min(spine.length - 1, Math.ceil((corridor.startY - minY) / corridor.stepY) + 2);
  if (iEnd <= iStart) return;

  const pal = sampleCorridorVisualPalette(corridor, camY, isNight);
  const surfPulse = 0.5 + 0.5 * Math.sin(time * 2.4);
  const parallaxScale = playerPlane === 0 ? 1.0 : 0.42;
  const isNearWall = Boolean(nearWall || (tactics && tactics.nearWall));
  const isTrenchBonus = Boolean(trenchBonusActive || (tactics && tactics.trenchBonusActive));

  // 1. Subtle Dashed South-to-North Channel Centerline Guide & Zone Chevrons
  ctx.save();
  ctx.strokeStyle = isNight ? 'rgba(56, 189, 248, 0.16)' : 'rgba(224, 242, 254, 0.22)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([22, 24]);
  ctx.lineDashOffset = time * (26 * Math.max(1, speedMult));
  ctx.beginPath();
  for (let i = iStart; i <= iEnd; i++) {
    const n = spine[i];
    if (i === iStart) ctx.moveTo(n.cx, n.y);
    else ctx.lineTo(n.cx, n.y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // High-speed canyon slipstream wind streaks rushing southward past the jet during Zones 1-3!
  if (!inBreakoutBasin) {
    const streakDensity = Math.max(1, Math.round(speedMult * 1.4));
    ctx.strokeStyle = pal.windStreak;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = iStart; i <= iEnd; i += 2) {
      const n = spine[i];
      if (n.sectorIdx >= 4) continue;
      for (let s = 0; s < streakDensity; s++) {
        const seed = (i * 37 + s * 91) % 100;
        const fracX = (seed / 100) * 1.6 - 0.8;
        const sx = n.cx + fracX * (n.halfWidth * 0.82);
        const scrollOff = ((time * (420 * speedMult) + seed * 31) % 240);
        const sy = n.y - 120 + scrollOff;
        const len = 28 + speedMult * 22;
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + len);
      }
    }
    ctx.stroke();

    // Hard Deck Trench Bonus: subtle golden-emerald slipstream shimmer racing through the gorge!
    if (playerPlane === 0 && isTrenchBonus) {
      const shimmerPulse = 0.55 + 0.45 * Math.sin(time * 8.5);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass === 0
          ? `rgba(52, 211, 153, ${(0.22 + 0.14 * shimmerPulse).toFixed(2)})`
          : `rgba(253, 224, 71, ${(0.18 + 0.14 * shimmerPulse).toFixed(2)})`;
        ctx.lineWidth = pass === 0 ? 2.4 : 1.5;
        ctx.beginPath();
        for (let i = iStart; i <= iEnd; i += 2) {
          const n = spine[i];
          if (n.sectorIdx >= 4) continue;
          for (let s = 0; s < 2; s++) {
            const seed = (i * 53 + s * 67 + pass * 29) % 100;
            const fracX = (seed / 100) * 1.72 - 0.86;
            const sx = n.cx + fracX * (n.halfWidth * 0.88);
            const scrollOff = ((time * (560 * Math.max(1, speedMult)) + seed * 27) % 260);
            const sy = n.y - 130 + scrollOff;
            const len = 46 + speedMult * 28;
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx, sy + len);
          }
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Sector transition water markers
  const sectorLabels = {
    1: 'ZONE 1 • OIL RIG APPROACH • 1.00× MACH',
    2: 'ZONE 2 • CANYON NARROWS • 1.16× MACH',
    3: 'ZONE 3 • ZAGROS GORGE S-TURN • 1.34× MACH',
    4: '★ ZONE 4 • BREAKOUT BASIN • 360° FREE FLIGHT ★'
  };
  for (let i = Math.max(1, iStart); i <= iEnd; i++) {
    if (spine[i].sectorIdx !== spine[i - 1].sectorIdx && sectorLabels[spine[i].sectorIdx]) {
      const n = spine[i];
      const isBreakoutGate = n.sectorIdx === 4;
      ctx.strokeStyle = isBreakoutGate
        ? 'rgba(251, 113, 133, 0.58)'
        : (isNight ? 'rgba(251, 191, 36, 0.30)' : 'rgba(254, 240, 138, 0.42)');
      ctx.lineWidth = isBreakoutGate ? 3.2 : 2.2;
      ctx.setLineDash(isBreakoutGate ? [18, 10] : [12, 10]);
      ctx.beginPath();
      ctx.moveTo(n.leftX + 24, n.y);
      ctx.lineTo(n.rightX - 24, n.y);
      ctx.stroke();
      ctx.setLineDash([]);

      if (isBreakoutGate) {
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
        ctx.lineWidth = 2.6;
        for (let c = -1; c <= 1; c++) {
          const cxGate = n.cx + c * 140;
          ctx.beginPath();
          ctx.moveTo(cxGate - 26, n.y + 22);
          ctx.lineTo(cxGate, n.y + 4);
          ctx.lineTo(cxGate + 26, n.y + 22);
          ctx.stroke();
        }
      }

      ctx.font = isBreakoutGate ? '900 15px Orbitron, sans-serif' : '900 13px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = isBreakoutGate
        ? 'rgba(254, 205, 211, 0.90)'
        : (isNight ? 'rgba(253, 224, 71, 0.72)' : 'rgba(254, 243, 199, 0.86)');
      ctx.fillText(sectorLabels[n.sectorIdx], n.cx, n.y - 14);
    }
  }
  ctx.restore();

  // Altitude-Reactive Angels 20 Atmosphere: subtle translucent warm canyon-depth mist band
  // along the deep water corridor so the water visibly feels 20,000 ft below the crisp mesa plateaus!
  if (playerPlane === 1) {
    ctx.save();
    const mistPoly = [];
    for (let i = iStart; i <= iEnd; i++) mistPoly.push([spine[i].leftX - 18, spine[i].y]);
    for (let i = iEnd; i >= iStart; i--) mistPoly.push([spine[i].rightX + 18, spine[i].y]);
    tracePoints(ctx, mistPoly);
    ctx.fillStyle = isNight
      ? 'rgba(148, 163, 184, 0.11)'
      : 'rgba(254, 215, 170, 0.14)';
    ctx.fill();

    // Soft drifting radial mist puffs across the deep gorge floor (zero horizontal stripes!)
    for (let i = iStart; i <= iEnd; i += 5) {
      const n = spine[i];
      const driftX = Math.sin(time * 0.35 + i * 0.7) * 65;
      const puffX = n.cx + driftX + (((i * 73) % 100) - 50) * 1.4;
      const puffR = 95 + (i % 3) * 35;
      const mg = ctx.createRadialGradient(puffX, n.y, 10, puffX, n.y, puffR);
      mg.addColorStop(0, isNight ? 'rgba(186, 230, 253, 0.08)' : 'rgba(255, 237, 213, 0.11)');
      mg.addColorStop(0.55, isNight ? 'rgba(148, 163, 184, 0.04)' : 'rgba(254, 215, 170, 0.05)');
      mg.addColorStop(1, 'rgba(255, 237, 213, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(puffX, n.y, puffR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 1b. Directional Sun-Cast Shadow from Eastern Mesa Wall onto Gorge Water
  drawEasternGorgeSunShadow(ctx, spine, iStart, iEnd, playerPlane, isNight);

  // 1c. Under-Span Oil-Pipeline Water Shadows (cast onto water prior to walls & trusses)
  if (Array.isArray(corridor.pipelineSpans)) {
    for (let i = 0; i < corridor.pipelineSpans.length; i++) {
      const span = corridor.pipelineSpans[i];
      if (!span || span.y < minY - 220 || span.y > maxY + 220) continue;
      drawPipelineSpanShadow(ctx, span, playerPlane, isNight);
    }
  }

  // 2. Left & Right Terraced Sandstone / Ochre / Terracotta / Basalt Canyon Cliff Walls with 2.5D Parallax!
  const midParallaxX = 0.032 * parallaxScale;
  const midParallaxY = 0.022 * parallaxScale;
  const topParallaxX = 0.078 * parallaxScale;
  const topParallaxY = 0.048 * parallaxScale;

  for (const side of [-1, 1]) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Deeper gorge cliff-face shadow band on the water when flying down at Hard Deck!
    traceEdge(ctx, spine, iStart, iEnd, side, side < 0 ? -38 : -16);
    ctx.strokeStyle = pal.shadow;
    ctx.lineWidth = playerPlane === 0
      ? (side < 0 ? 116 : 78)
      : (side < 0 ? 74 : 46);
    ctx.stroke();

    if (playerPlane === 0) {
      traceEdge(ctx, spine, iStart, iEnd, side, side < 0 ? -24 : -10);
      ctx.strokeStyle = isNight ? 'rgba(2, 6, 23, 0.44)' : 'rgba(2, 6, 23, 0.28)';
      ctx.lineWidth = side < 0 ? 72 : 46;
      ctx.stroke();
    }

    traceEdge(ctx, spine, iStart, iEnd, side, 0);
    ctx.strokeStyle = pal.reef;
    ctx.lineWidth = 54 + surfPulse * 5;
    ctx.stroke();

    ctx.strokeStyle = pal.foam;
    ctx.lineWidth = 20 + surfPulse * 3.5;
    ctx.stroke();

    // Tier 1: Waterline cliff base (0 parallax so collision boundary is exact)
    const lowerPoly = buildSideWallPoly(spine, iStart, iEnd, side, 0, camX, camY, 0, 0);
    tracePoints(ctx, lowerPoly);
    ctx.fillStyle = pal.cliffLower;
    ctx.fill();
    ctx.strokeStyle = pal.cliffStroke;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Tier 2: Upper cliff terrace with 2.5D perspective outward shift
    const midPoly = buildSideWallPoly(spine, iStart, iEnd, side, 28, camX, camY, midParallaxX, midParallaxY);
    tracePoints(ctx, midPoly);
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.28)';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.fillStyle = pal.cliffMid;
    ctx.fill();
    if (landPat) {
      ctx.save();
      ctx.globalAlpha = 0.36;
      ctx.fillStyle = landPat;
      ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = pal.cliffMidHl;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Tier 3: Towering mesa plateau rim with stronger 2.5D perspective shift
    const topPoly = buildSideWallPoly(spine, iStart, iEnd, side, 64, camX, camY, topParallaxX, topParallaxY);
    tracePoints(ctx, topPoly);
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.32)';
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.fillStyle = landPat || pal.cliffMid;
    ctx.fill();
    ctx.fillStyle = pal.mesaTint;
    ctx.fill();
    ctx.strokeStyle = pal.cliffRimHl;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    if (playerPlane === 0) {
      const pulse = isNearWall ? (0.55 + 0.45 * Math.sin(time * 16)) : 0.24;
      traceEdge(ctx, spine, iStart, iEnd, side, 2);
      ctx.strokeStyle = isNearWall
        ? `rgba(251, 113, 133, ${pulse.toFixed(2)})`
        : (isTrenchBonus ? 'rgba(52, 211, 153, 0.32)' : 'rgba(251, 191, 36, 0.24)');
      ctx.lineWidth = isNearWall ? 3.8 : 2.0;
      ctx.stroke();

      if (isNearWall) {
        drawProximityChevrons(ctx, spine, iStart, iEnd, side, playerX, playerY, time);
      }
    } else {
      traceEdge(ctx, spine, iStart, iEnd, side, corridor.angelsRimAllowancePx || 290);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.lineWidth = 2.0;
      ctx.setLineDash([16, 16]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // 2b. Terraced Zagros Cliff Overhang Buttresses jutting high above the canyon gorge
  if (Array.isArray(corridor.cliffOverhangs)) {
    for (let i = 0; i < corridor.cliffOverhangs.length; i++) {
      const ov = corridor.cliffOverhangs[i];
      if (!ov || ov.y < minY - 380 || ov.y > maxY + 380) continue;
      drawCliffOverhang(ctx, ov, pal, landPat, isNight, playerPlane, camX, camY, parallaxScale);
    }
  }

  // 3. Multi-Path Braided Snaking Rock Islands with Coastal Split Breakers & Fortified Mesa AA Vantages
  if (Array.isArray(corridor.islandSplits)) {
    for (let i = 0; i < corridor.islandSplits.length; i++) {
      const split = corridor.islandSplits[i];
      if (!split || split.endY > maxY + 320 || split.startY < minY - 320) continue;
      drawIslandSplitBreakers(ctx, split, time, isNight);
    }
  }
  const islandsById = corridor._islandsByIdScratch || (corridor._islandsByIdScratch = new Map());
  for (const arr of islandsById.values()) arr.length = 0;
  for (let i = iStart; i <= iEnd; i++) {
    const n = spine[i];
    const rowIslands = n.islands;
    if (!rowIslands || !rowIslands.length) continue;
    for (let k = 0; k < rowIslands.length; k++) {
      const isl = rowIslands[k];
      if (isl.halfW <= 10) continue;
      let arr = islandsById.get(isl.id);
      if (!arr) {
        arr = [];
        islandsById.set(isl.id, arr);
      }
      arr.push({ x: isl.x, y: n.y, halfW: isl.halfW });
    }
  }
  for (const ptsList of islandsById.values()) {
    if (ptsList.length === 0) continue;
    drawBraidedIsland(ctx, ptsList, landPat, pal, surfPulse, playerPlane, isNearWall, time, camX, camY, parallaxScale, playerX, playerY);
  }
  if (Array.isArray(corridor.islandFortifications)) {
    for (let i = 0; i < corridor.islandFortifications.length; i++) {
      const fort = corridor.islandFortifications[i];
      if (!fort || fort.y < minY - 200 || fort.y > maxY + 200) continue;
      drawIslandFortificationProp(ctx, fort, time, isNight, playerPlane, camX, camY, parallaxScale);
    }
  }

  // 4. Active Sector Boss Hold Gate (when a sector lockdown holds the canyon mouth)
  if (activeHoldY !== null && activeHoldY !== undefined && Number.isFinite(activeHoldY)) {
    if (activeHoldY >= minY - 120 && activeHoldY <= maxY + 120) {
      drawActiveHoldGate(ctx, corridor, activeHoldY, time);
    }
  }

  // 5. Custom Sprite-Rendered Offshore Oil Platforms, Breakout Flare Towers, Rim Radars & Searchlight Gantries
  const viewDiag = Math.hypot(viewW, viewH) * 0.72 + 320;
  const viewDiagSq = viewDiag * viewDiag;
  const flareDiagSq = (viewDiag + 120) * (viewDiag + 120);
  const lockedRadarId = tactics && tactics.samLockProgress > 0.04 ? tactics.lockedRadarId : null;
  if (Array.isArray(corridor.flareTowers)) {
    for (let i = 0; i < corridor.flareTowers.length; i++) {
      const tower = corridor.flareTowers[i];
      if (!tower) continue;
      const dx = tower.x - camX;
      const dy = tower.y - camY;
      if (dx * dx + dy * dy > flareDiagSq) continue;
      drawFlareTowerProp(ctx, tower, time, isNight, camX, camY, parallaxScale);
    }
  }
  for (let i = 0; i < corridor.oilRigs.length; i++) {
    const rig = corridor.oilRigs[i];
    const dx = rig.x - camX;
    const dy = rig.y - camY;
    if (dx * dx + dy * dy > viewDiagSq) continue;
    drawOilRigProp(ctx, rig, time, isNight, pal, oilRigImg, playerPlane);
  }
  for (let i = 0; i < corridor.rimRadars.length; i++) {
    const rad = corridor.rimRadars[i];
    const dx = rad.x - camX;
    const dy = rad.y - camY;
    if (dx * dx + dy * dy > viewDiagSq) continue;
    drawRimRadarProp(ctx, rad, time, isNight, radarImg, playerPlane, lockedRadarId !== null && rad.id === lockedRadarId);
  }
  if (Array.isArray(corridor.searchlightGantries)) {
    for (let i = 0; i < corridor.searchlightGantries.length; i++) {
      const gantry = corridor.searchlightGantries[i];
      if (!gantry || gantry.y < minY - 520 || gantry.y > maxY + 520) continue;
      drawSearchlightGantry(ctx, gantry, time, isNight, camX, camY, parallaxScale);
    }
  }

  // 5a. Overhead Industrial Oil-Pipeline Truss Spans (rendered here unless caller uses drawCorridorOverheadSpans)
  if (!deferOverhead && Array.isArray(corridor.pipelineSpans)) {
    for (let i = 0; i < corridor.pipelineSpans.length; i++) {
      const span = corridor.pipelineSpans[i];
      if (!span || span.y < minY - 220 || span.y > maxY + 220) continue;
      drawPipelineSpanStructure(ctx, span, time, isNight, playerPlane, camX, camY, parallaxScale);
    }
  }

  // 5b. Drifting Fiery Desert Canyon Embers whipping southward across Zones 2, 3 & 4 Breakout
  drawFieryCanyonEmbers(ctx, spine, iStart, iEnd, time, speedMult, isNight);

  // 6. Live SAM Radar Acquisition Beam & Shrinking Lock Reticle (Angels 20 Threat Cue!)
  if (tactics && tactics.samLockProgress > 0.04 && tactics.lockedRadarId) {
    drawSamAcquisitionBeam(ctx, corridor, tactics, playerX, playerY, time);
  }
}
