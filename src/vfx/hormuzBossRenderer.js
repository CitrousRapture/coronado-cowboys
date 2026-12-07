// ============================================================
// LEVEL 2: STRAIT OF HORMUZ — 4 CANYON BOSS RENDERER
// ============================================================
// Renders all 4 Hormuz solo canyon bosses with custom top-down PNG sprites,
// live environmental canyon hazards (burning crude wakes, cliff-to-cliff
// plasma tethers, cliff-rail steel tracks + gorge laser, and Breakout Basin
// rotating crude fire rings), and multi-part subsystem targeting HUD cues.

function drawSubsystemHud(ctx, sub, time, playerPlane) {
  ctx.save();
  ctx.translate(sub.wx, sub.wy);

  if (!sub.alive) {
    // Scorched smoking crater over destroyed subsystem
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, sub.r * 0.72);
    g.addColorStop(0, 'rgba(15, 23, 42, 0.88)');
    g.addColorStop(0.55, 'rgba(234, 88, 12, 0.35)');
    g.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, sub.r * 0.72, 0, Math.PI * 2);
    ctx.fill();

    // Flickering residual ember
    const fl = 0.55 + 0.45 * Math.sin(time * 15 + sub.ox);
    ctx.fillStyle = `rgba(251, 146, 60, ${(0.45 * fl).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(Math.sin(time * 3 + sub.oy) * 5, Math.cos(time * 4) * 5, 7 * fl, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Crisp targeting corner brackets & subsystem health bar
  const pulse = 0.5 + 0.5 * Math.sin(time * 6 + sub.ox * 0.05);
  const isBonusPlane = sub.prefPlane !== null && playerPlane === sub.prefPlane;
  const col = sub.hitFlash > 0
    ? '#ffffff'
    : (isBonusPlane ? '#fde047' : (sub.prefPlane === 0 ? '#fb923c' : (sub.prefPlane === 1 ? '#38bdf8' : '#f43f5e')));
  const rad = sub.r * 0.78 + pulse * 3;
  const bk = 9;

  ctx.strokeStyle = col;
  ctx.lineWidth = isBonusPlane ? 2.4 : 1.7;
  ctx.globalAlpha = 0.78;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * rad, sy * (rad - bk));
      ctx.lineTo(sx * rad, sy * rad);
      ctx.lineTo(sx * (rad - bk), sy * rad);
      ctx.stroke();
    }
  }

  // Compact subsystem HP bar with crisp dark frame
  const bw = 48;
  const bh = 5;
  const pct = Math.max(0, Math.min(1, sub.hp / Math.max(1, sub.maxHp)));
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.90)';
  ctx.beginPath();
  ctx.roundRect(-bw * 0.5, -rad - 12, bw, bh, 2);
  ctx.fill();
  if (pct > 0) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(-bw * 0.5 + 0.8, -rad - 11.2, Math.max(1.5, (bw - 1.6) * pct), bh - 1.6, 1.5);
    ctx.fill();
  }
  ctx.strokeStyle = isBonusPlane ? 'rgba(253, 224, 71, 0.65)' : 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.roundRect(-bw * 0.5, -rad - 12, bw, bh, 2);
  ctx.stroke();

  if (sub.prefPlane !== null) {
    const label = sub.prefPlane === 0 ? '▼ DECK +25%' : '▲ RIM +25%';
    ctx.font = '800 8.5px Orbitron, sans-serif';
    const pw = Math.ceil(ctx.measureText(label).width) + 14;
    const ph = 15;
    const py = rad + 13;

    // Dark pill backdrop for high-contrast legibility over water, flames & boss hulls
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.beginPath();
    ctx.roundRect(-pw * 0.5, py - ph * 0.5, pw, ph, 5);
    ctx.fill();

    ctx.strokeStyle = isBonusPlane
      ? 'rgba(253, 224, 71, 0.92)'
      : (sub.prefPlane === 0 ? 'rgba(251, 146, 60, 0.68)' : 'rgba(56, 189, 248, 0.68)');
    ctx.lineWidth = isBonusPlane ? 1.5 : 1.1;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isBonusPlane
      ? '#fef08a'
      : (sub.prefPlane === 0 ? '#fdba74' : '#7dd3fc');
    ctx.fillText(label, 0, py + 0.5);
  }

  ctx.restore();
}

function drawPlasmaTetherBeam(ctx, x1, y1, x2, y2, time, enraged) {
  ctx.save();
  const flicker = 0.75 + 0.25 * Math.sin(time * 28 + x1);
  // Outer amber-cyan plasma glow
  ctx.strokeStyle = enraged
    ? `rgba(244, 63, 94, ${(0.55 * flicker).toFixed(2)})`
    : `rgba(251, 191, 36, ${(0.48 * flicker).toFixed(2)})`;
  ctx.lineWidth = enraged ? 22 : 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Crackling jagged electric arc core
  const segs = 10;
  ctx.strokeStyle = '#fef9c3';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const px = x1 + (x2 - x1) * t;
    const jit = (i === 0 || i === segs) ? 0 : Math.sin(time * 42 + i * 2.9 + x1) * 9;
    const py = y1 + (y2 - y1) * t + jit;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Cliff-wall impact flare burst at (x2, y2)
  const rg = ctx.createRadialGradient(x2, y2, 3, x2, y2, 34 * flicker);
  rg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  rg.addColorStop(0.45, 'rgba(251, 191, 36, 0.78)');
  rg.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(x2, y2, 34 * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHormuzBossVisuals(ctx, boss, sprites, time = 0, { playerPlane = 1, isNight = false } = {}) {
  if (!ctx || !boss || !boss.hzSys) return;
  const sys = boss.hzSys;
  const cfg = sys.cfg;
  const img = sprites ? sprites[cfg.spriteKey] : null;
  const ready = img && img.complete && img.naturalWidth > 0;

  // ------------------------------------------------------------
  // 1. UNDER-HULL WATER HAZARDS, WAKES & CLIFF-RAIL TRACKS
  // ------------------------------------------------------------
  if (sys.kind === 'hormuz_behemoth') {
    // Super-tanker V-wake + blazing burning crude-oil slick patches on the water!
    ctx.save();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.30)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(boss.x - 62, boss.y + 150);
    ctx.lineTo(boss.x - 135, boss.y + 420);
    ctx.moveTo(boss.x + 62, boss.y + 150);
    ctx.lineTo(boss.x + 135, boss.y + 420);
    ctx.stroke();

    for (let i = 0; i < sys.oilSlicks.length; i++) {
      const sl = sys.oilSlicks[i];
      const fade = Math.min(1, sl.life / 1.0);
      const fl = 0.84 + 0.16 * Math.sin(time * 18 + i * 2.1);
      // Dark crude oil sheen
      ctx.fillStyle = `rgba(15, 23, 42, ${(0.72 * fade).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, sl.r * 1.04, 0, Math.PI * 2);
      ctx.fill();

      // Blazing surface fire ring
      const fg = ctx.createRadialGradient(sl.x, sl.y, sl.r * 0.18, sl.x, sl.y, sl.r * fl);
      fg.addColorStop(0, `rgba(254, 240, 138, ${(0.82 * fade).toFixed(2)})`);
      fg.addColorStop(0.50, `rgba(249, 115, 22, ${(0.70 * fade).toFixed(2)})`);
      fg.addColorStop(0.85, `rgba(220, 38, 38, ${(0.45 * fade).toFixed(2)})`);
      fg.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, sl.r * fl, 0, Math.PI * 2);
      ctx.fill();

      if (playerPlane === 0) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${(0.65 * fade).toFixed(2)})`;
        ctx.lineWidth = 2.0;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.arc(sl.x, sl.y, sl.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();
  } else if (sys.kind === 'hormuz_sahand') {
    // Twin-pontoon foaming wakes + Cliff-to-Cliff Plasma Tether Beams!
    ctx.save();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
    ctx.lineWidth = 5;
    for (const px of [-115, 115]) {
      ctx.beginPath();
      ctx.moveTo(boss.x + px - 22, boss.y + 185);
      ctx.lineTo(boss.x + px - 48, boss.y + 390);
      ctx.moveTo(boss.x + px + 22, boss.y + 185);
      ctx.lineTo(boss.x + px + 48, boss.y + 390);
      ctx.stroke();
    }
    ctx.restore();

    if (sys.tetherActive) {
      const portP = sys.subsystems.find((s) => s.id === 'port_pylon');
      const stbdP = sys.subsystems.find((s) => s.id === 'stbd_pylon');
      if (portP && portP.alive) {
        drawPlasmaTetherBeam(ctx, portP.wx, portP.wy, sys.leftWallX, portP.wy, time, sys.enraged);
      }
      if (stbdP && stbdP.alive) {
        drawPlasmaTetherBeam(ctx, stbdP.wx, stbdP.wy, sys.rightWallX, stbdP.wy, time, sys.enraged);
      }
    }
  } else if (sys.kind === 'hormuz_silkworm') {
    // Bolted steel cliff-rail tracks running along BOTH sandstone canyon rims under the bogies!
    const westB = sys.subsystems.find((s) => s.id === 'west_bogie');
    const eastB = sys.subsystems.find((s) => s.id === 'east_bogie');
    ctx.save();
    for (const bx of [westB ? westB.wx : sys.leftWallX - 82, eastB ? eastB.wx : sys.rightWallX + 82]) {
      // Heavy steel ties + twin parallel rails stretching north & south along the cliff rim
      ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
      ctx.fillRect(bx - 24, boss.y - 540, 48, 1080);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx - 14, boss.y - 540);
      ctx.lineTo(bx - 14, boss.y + 540);
      ctx.moveTo(bx + 14, boss.y - 540);
      ctx.lineTo(bx + 14, boss.y + 540);
      ctx.stroke();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 18]);
      ctx.beginPath();
      ctx.moveTo(bx, boss.y - 540);
      ctx.lineTo(bx, boss.y + 540);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Under-slung Hard Deck Gorge Laser Beam (telegraph charge -> blazing beam!)
    const coreGun = sys.subsystems.find((s) => s.id === 'underslung_gun');
    if (coreGun && coreGun.alive) {
      const cycle = sys.gorgeBeamTimer % (sys.enraged ? 4.2 : 5.4);
      const ex = boss.x + Math.cos(sys.gorgeBeamAngle) * 620;
      const ey = boss.y + 12 + Math.sin(sys.gorgeBeamAngle) * 620;
      if (sys.gorgeBeamActive) {
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.52)';
        ctx.lineWidth = 28;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(boss.x, boss.y + 12);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(boss.x, boss.y + 12);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      } else if (cycle > 1.0 && cycle <= 1.8) {
        // Red telegraph lock-on sightline before firing!
        ctx.strokeStyle = 'rgba(251, 113, 133, 0.58)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.moveTo(boss.x, boss.y + 12);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();
  } else if (sys.kind === 'hormuz_leviathan') {
    // Zone 4 Island Zero Mega Oil Platform Fortress: coastal surf, burning oil rings, crude spokes & Phase 3 meltdown pulses!
    drawLeviathanBasinHazards(ctx, boss, sys, time, playerPlane, isNight);
  }

  // ------------------------------------------------------------
  // 2. MAIN BOSS HULL SPRITE + SHADOW + ENRAGE AURA
  // ------------------------------------------------------------
  ctx.save();
  ctx.translate(boss.x, boss.y);

  // Soft cast water shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.44)';
  const shW = sys.kind === 'hormuz_silkworm' ? sys.spanWidth * 0.48 : cfg.hullW * 0.48;
  const shH = cfg.hullH * 0.48;
  ctx.beginPath();
  ctx.ellipse(14, 18, shW, shH, 0, 0, Math.PI * 2);
  ctx.fill();

  if (sys.enraged) {
    const isMeltdown = sys.kind === 'hormuz_leviathan' && sys.phase >= 3;
    const auraR = Math.max(shW, shH) * (isMeltdown ? 1.28 : 1.15);
    const ag = ctx.createRadialGradient(0, 0, auraR * 0.28, 0, 0, auraR);
    if (isMeltdown) {
      ag.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
      ag.addColorStop(0.55, 'rgba(249, 115, 22, 0.26)');
      ag.addColorStop(1, 'rgba(244, 63, 94, 0)');
    } else {
      ag.addColorStop(0, 'rgba(249, 115, 22, 0.28)');
      ag.addColorStop(0.7, 'rgba(244, 63, 94, 0.16)');
      ag.addColorStop(1, 'rgba(244, 63, 94, 0)');
    }
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();
  }

  if (ready) {
    if (boss.hitFlash > 0) {
      ctx.filter = 'brightness(1.85) contrast(1.1)';
    } else if (isNight) {
      ctx.filter = 'brightness(0.84) contrast(1.08)';
    }
    if (sys.kind === 'hormuz_silkworm') {
      // Stretch Silkworm Span dynamically to bolt onto both canyon cliff rims!
      const drawW = Math.max(cfg.drawSize, sys.spanWidth);
      const drawH = cfg.drawSize * 0.62;
      ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
    } else {
      const sz = cfg.drawSize;
      ctx.drawImage(img, -sz * 0.5, -sz * 0.5, sz, sz);
    }
    ctx.filter = 'none';
  } else {
    // Clean armored fallback hull while sprite finishes loading
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3;
    ctx.fillRect(-shW, -shH, shW * 2, shH * 2);
    ctx.strokeRect(-shW, -shH, shW * 2, shH * 2);
  }

  // Island Zero layered animated industrial machinery, deck rupture, conduits & exposed meltdown core
  if (sys.kind === 'hormuz_leviathan') {
    drawLeviathanFlareStacks(ctx, sys, time, isNight);
    drawLeviathanCornerTurrets(ctx, sys, time, isNight);
    drawLeviathanDeckRuptureAndCore(ctx, boss, sys, time, playerPlane, isNight);
  }

  // Central reactor hexagonal energy barrier on Sahand (when both pylons stand) & Island Zero (Phase 1 while corner turrets stand)
  const aliveSubs = sys.subsystems.filter((s) => s.alive);
  const showCoreShield = (sys.kind === 'hormuz_sahand' && aliveSubs.filter(s => s.id !== 'core').length >= 2)
    || (sys.kind === 'hormuz_leviathan' && sys.phase === 1 && aliveSubs.length > 0);
  if (showCoreShield) {
    const shR = sys.kind === 'hormuz_leviathan' ? 132 : 72;
    const shCy = sys.kind === 'hormuz_sahand' ? 12 : 0;
    const coreSub = sys.kind === 'hormuz_sahand'
      ? sys.subsystems.find((s) => s.id === 'core')
      : null;
    const nonCoreSubFlashing = sys.subsystems.some(
      (s) => s.alive && s.id !== 'core' && (s.hitFlash || 0) > 0.02
    );
    const hitSurge = (boss.shieldHitFlash > 0 || sys.shieldHitFlash > 0)
      ? Math.min(1, Math.max(boss.shieldHitFlash || 0, sys.shieldHitFlash || 0) * 5.5)
      : (coreSub && coreSub.hitFlash > 0)
        ? Math.min(1, coreSub.hitFlash / 0.16)
        : ((boss.hitFlash || 0) > 0 && !nonCoreSubFlashing)
          ? Math.min(1, (boss.hitFlash || 0) / 0.12)
          : 0;
    drawHexEnergyBarrier(ctx, 0, shCy, shR, time, hitSurge);

    // Metallic deflect spark burst when hitting Island Zero's armored Phase 1 superstructure
    if (sys.kind === 'hormuz_leviathan' && hitSurge > 0.12) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(254, 240, 138, ${(0.85 * hitSurge).toFixed(2)})`;
      ctx.lineWidth = 2.4;
      for (let sp = 0; sp < 8; sp++) {
        const sa = time * 11 + sp * (Math.PI / 4);
        const r1 = shR * 0.88;
        const r2 = shR * (1.06 + hitSurge * 0.22);
        ctx.beginPath();
        ctx.moveTo(Math.cos(sa) * r1, Math.sin(sa) * r1);
        ctx.lineTo(Math.cos(sa) * r2, Math.sin(sa) * r2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  ctx.restore();

  // Island Zero Phase 2 & 3 telegraphed / blazing dual-altitude sweep laser beams
  if (sys.kind === 'hormuz_leviathan' && sys.phase >= 2) {
    drawLeviathanSweepBeams(ctx, boss, sys, time, playerPlane);
  }

  // ------------------------------------------------------------
  // 3. SUBSYSTEM TARGETING BRACKETS, HP BARS & CRATERS
  // ------------------------------------------------------------
  for (let i = 0; i < sys.subsystems.length; i++) {
    drawSubsystemHud(ctx, sys.subsystems[i], time, playerPlane);
  }
  if (sys.kind === 'hormuz_leviathan' && sys.phase >= 2 && Array.isArray(sys.conduits)) {
    for (let i = 0; i < sys.conduits.length; i++) {
      if (sys.conduits[i].exposed) {
        drawSubsystemHud(ctx, sys.conduits[i], time, playerPlane);
      }
    }
  }
}

function traceHexagon(ctx, cx, cy, r, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * Math.PI) / 3;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawHexEnergyBarrier(ctx, cx, cy, radius, time, hitSurge = 0) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 6.5);
  const surge = Math.max(0, Math.min(1, hitSurge));
  const rot = time * 0.42;

  ctx.save();
  ctx.translate(cx, cy);

  // Translucent radial energy dome backdrop (flashes ice-white cyan on armored impacts!)
  const domeG = ctx.createRadialGradient(0, 0, radius * 0.12, 0, 0, radius * (1.06 + surge * 0.08));
  domeG.addColorStop(0, `rgba(56, 189, 248, ${(0.06 + surge * 0.24).toFixed(2)})`);
  domeG.addColorStop(0.68, `rgba(14, 165, 233, ${(0.16 + 0.08 * pulse + surge * 0.34).toFixed(2)})`);
  domeG.addColorStop(0.94, `rgba(186, 230, 253, ${(0.28 + 0.12 * pulse + surge * 0.42).toFixed(2)})`);
  domeG.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = domeG;
  traceHexagon(ctx, 0, 0, radius * (1.04 + surge * 0.05), rot);
  ctx.fill();

  // Inner hexagonal honeycomb energy lattice clipped cleanly inside the barrier hex
  ctx.save();
  traceHexagon(ctx, 0, 0, radius, rot);
  ctx.clip();
  const cellR = radius > 95 ? 24 : 18;
  const dx = cellR * 1.5;
  const dy = cellR * Math.sqrt(3);
  ctx.strokeStyle = surge > 0.08
    ? `rgba(224, 242, 254, ${(0.38 + surge * 0.52).toFixed(2)})`
    : `rgba(125, 211, 252, ${(0.18 + 0.12 * pulse).toFixed(2)})`;
  ctx.lineWidth = 1.1 + surge * 1.4;
  const cols = Math.ceil(radius / dx) + 1;
  const rows = Math.ceil(radius / dy) + 1;
  for (let gx = -cols; gx <= cols; gx++) {
    for (let gy = -rows; gy <= rows; gy++) {
      const hx = gx * dx;
      const hy = gy * dy + ((gx & 1) ? dy * 0.5 : 0);
      if (hx * hx + hy * hy > (radius + cellR) * (radius + cellR)) continue;
      traceHexagon(ctx, hx, hy, cellR * 0.96, 0);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Outer glowing hexagonal containment perimeter + counter-rotating inner hex frame
  if (surge > 0.05) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    traceHexagon(ctx, 0, 0, radius * (1.0 + surge * 0.06), rot);
    ctx.strokeStyle = `rgba(224, 242, 254, ${(0.65 * surge).toFixed(2)})`;
    ctx.lineWidth = 9 + surge * 7;
    ctx.stroke();
    ctx.restore();
  }

  traceHexagon(ctx, 0, 0, radius, rot);
  ctx.strokeStyle = surge > 0.08
    ? `rgba(240, 249, 255, ${(0.82 + surge * 0.18).toFixed(2)})`
    : `rgba(56, 189, 248, ${(0.62 + 0.28 * pulse).toFixed(2)})`;
  ctx.lineWidth = 3.2 + surge * 2.6;
  ctx.stroke();

  // Counter-rotating dashed energy containment ring
  ctx.save();
  ctx.rotate(-rot * 1.6);
  ctx.strokeStyle = surge > 0.08
    ? `rgba(255, 255, 255, ${(0.72 + 0.28 * surge).toFixed(2)})`
    : `rgba(186, 230, 253, ${(0.42 + 0.24 * pulse).toFixed(2)})`;
  ctx.lineWidth = 1.8 + surge * 1.2;
  ctx.setLineDash([12, 10]);
  traceHexagon(ctx, 0, 0, radius * 0.86, 0);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Luminous energy nodes at each hexagon vertex
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * Math.PI) / 3;
    const vx = Math.cos(a) * radius;
    const vy = Math.sin(a) * radius;
    ctx.fillStyle = surge > 0.08 ? '#ffffff' : '#bae6fd';
    ctx.beginPath();
    ctx.arc(vx, vy, 3.2 + surge * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Custom visual renderer for Hormuz boss & canyon SAM projectiles (`eb.ordnanceKind`):
 *  - 'sam':      Sleek white-and-crimson SA-2/SA-6 missile with blazing orange exhaust & smoky white tail
 *  - 'silkworm': Chunky crimson-nosed anti-ship cruise missile with swept delta fins & fiery booster flame
 *  - 'plasma':   Electric cyan-white crackling plasma lance oriented along velocity
 *  - 'flak':     Fiery dark-ringed flak burst shell with glowing amber core
 * Returns true if drawn, false if `eb.ordnanceKind` is absent or unrecognized.
 */
export function drawHormuzOrdnance(ctx, eb, time = 0) {
  if (!ctx || !eb || !eb.ordnanceKind) return false;
  const kind = eb.ordnanceKind;
  if (kind !== 'sam' && kind !== 'silkworm' && kind !== 'plasma' && kind !== 'flak') {
    return false;
  }

  const baseR = Math.max(4.5, eb.r || 6);
  const ang = Math.atan2(eb.vy || 0, eb.vx || 1);
  const seed = (eb.x || 0) * 0.05 + (eb.y || 0) * 0.07;

  ctx.save();
  ctx.translate(eb.x, eb.y);

  if (kind === 'sam') {
    ctx.rotate(ang);
    const s = baseR / 6;
    const flicker = 0.82 + 0.18 * Math.sin(time * 38 + seed);

    // Smoky white contrail tail behind missile
    for (let k = 0; k < 4; k++) {
      const dist = (15 + k * 7.5) * s;
      const puffR = (2.8 + k * 1.45) * s;
      const puffY = Math.sin(time * 22 + seed + k * 1.4) * (1.2 + k * 0.5);
      ctx.fillStyle = `rgba(226, 232, 240, ${(0.44 - k * 0.09).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(-dist, puffY, puffR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Blazing orange exhaust plume
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const exLen = (15 + 5 * flicker) * s;
    const eg = ctx.createLinearGradient(-7 * s, 0, -7 * s - exLen, 0);
    eg.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    eg.addColorStop(0.32, 'rgba(253, 224, 71, 0.92)');
    eg.addColorStop(0.70, 'rgba(249, 115, 22, 0.72)');
    eg.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.moveTo(-7 * s, -2.8 * s);
    ctx.lineTo(-7 * s - exLen, 0);
    ctx.lineTo(-7 * s, 2.8 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Swept crimson tail fins + mid guidance fins
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-6 * s, -1.8 * s);
    ctx.lineTo(-10 * s, -6.2 * s);
    ctx.lineTo(-4.5 * s, -2.0 * s);
    ctx.moveTo(-6 * s, 1.8 * s);
    ctx.lineTo(-10 * s, 6.2 * s);
    ctx.lineTo(-4.5 * s, 2.0 * s);
    ctx.fill();

    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(2 * s, -1.8 * s);
    ctx.lineTo(-1.5 * s, -4.4 * s);
    ctx.lineTo(0.8 * s, -1.8 * s);
    ctx.moveTo(2 * s, 1.8 * s);
    ctx.lineTo(-1.5 * s, 4.4 * s);
    ctx.lineTo(0.8 * s, 1.8 * s);
    ctx.fill();

    // Sleek white missile body
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(12.5 * s, 0);
    ctx.lineTo(7.5 * s, -2.2 * s);
    ctx.lineTo(-7.5 * s, -2.0 * s);
    ctx.lineTo(-7.5 * s, 2.0 * s);
    ctx.lineTo(7.5 * s, 2.2 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sharp crimson nose cone & warhead band
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(12.8 * s, 0);
    ctx.lineTo(7.2 * s, -2.1 * s);
    ctx.lineTo(7.2 * s, 2.1 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(1.5 * s, -2.0 * s, 2.4 * s, 4.0 * s);

    ctx.restore();
    return true;
  }

  if (kind === 'silkworm') {
    ctx.rotate(ang);
    const s = baseR / 6.5;
    const flicker = 0.80 + 0.20 * Math.sin(time * 34 + seed);

    // Smoky booster wake
    for (let k = 0; k < 3; k++) {
      const dist = (18 + k * 7) * s;
      const puffR = (3.4 + k * 1.5) * s;
      ctx.fillStyle = `rgba(148, 163, 184, ${(0.36 - k * 0.09).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(-dist, Math.sin(time * 18 + seed + k) * 1.4, puffR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fiery chunky rocket booster flame
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const flameLen = (16 + 6 * flicker) * s;
    const bg = ctx.createLinearGradient(-9 * s, 0, -9 * s - flameLen, 0);
    bg.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    bg.addColorStop(0.28, 'rgba(254, 240, 138, 0.94)');
    bg.addColorStop(0.65, 'rgba(249, 115, 22, 0.80)');
    bg.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-9 * s, -4.2 * s);
    ctx.lineTo(-9 * s - flameLen, 0);
    ctx.lineTo(-9 * s, 4.2 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Swept delta wings (signature Silkworm anti-ship silhouette!)
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(4 * s, -3.2 * s);
    ctx.lineTo(-5.5 * s, -10.5 * s);
    ctx.lineTo(-8.5 * s, -9.2 * s);
    ctx.lineTo(-5.5 * s, -3.2 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(4 * s, 3.2 * s);
    ctx.lineTo(-5.5 * s, 10.5 * s);
    ctx.lineTo(-8.5 * s, 9.2 * s);
    ctx.lineTo(-5.5 * s, 3.2 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chunky armored fuselage
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(13 * s, 0);
    ctx.quadraticCurveTo(10 * s, -4.0 * s, 5 * s, -3.8 * s);
    ctx.lineTo(-9.5 * s, -3.4 * s);
    ctx.lineTo(-10.5 * s, 0);
    ctx.lineTo(-9.5 * s, 3.4 * s);
    ctx.lineTo(5 * s, 3.8 * s);
    ctx.quadraticCurveTo(10 * s, 4.0 * s, 13 * s, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bold crimson radome nose + yellow tactical stripe
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(13.2 * s, 0);
    ctx.quadraticCurveTo(10 * s, -3.8 * s, 6.2 * s, -3.6 * s);
    ctx.lineTo(6.2 * s, 3.6 * s);
    ctx.quadraticCurveTo(10 * s, 3.8 * s, 13.2 * s, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#facc15';
    ctx.fillRect(3.2 * s, -3.5 * s, 2.2 * s, 7.0 * s);

    ctx.restore();
    return true;
  }

  if (kind === 'plasma') {
    ctx.rotate(ang);
    const s = baseR / 6;
    const len = 18 * s;
    const flick = 0.8 + 0.2 * Math.sin(time * 44 + seed);

    // Additive electric cyan outer plasma halo
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pg = ctx.createRadialGradient(0, 0, 1.5 * s, 0, 0, len * 1.05);
    pg.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    pg.addColorStop(0.38, 'rgba(56, 189, 248, 0.80)');
    pg.addColorStop(0.75, 'rgba(14, 165, 233, 0.34)');
    pg.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(0, 0, len * 1.15, 6.8 * s * flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Elongated razor plasma lance spear
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(len * 0.95, 0);
    ctx.lineTo(2 * s, -3.6 * s);
    ctx.lineTo(-len * 0.9, 0);
    ctx.lineTo(2 * s, 3.6 * s);
    ctx.closePath();
    ctx.fill();

    // White-hot inner plasma core
    ctx.fillStyle = '#f0f9ff';
    ctx.beginPath();
    ctx.moveTo(len * 0.72, 0);
    ctx.lineTo(2 * s, -1.7 * s);
    ctx.lineTo(-len * 0.65, 0);
    ctx.lineTo(2 * s, 1.7 * s);
    ctx.closePath();
    ctx.fill();

    // Crackling jagged electric arc filaments along the lance
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let i = 0; i <= 5; i++) {
      const t = i / 5;
      const lx = -len * 0.75 + len * 1.55 * t;
      const ly = (i === 0 || i === 5) ? 0 : Math.sin(time * 52 + seed + i * 3.1) * 4.2 * s;
      if (i === 0) ctx.moveTo(lx, ly);
      else ctx.lineTo(lx, ly);
    }
    ctx.stroke();

    ctx.restore();
    return true;
  }

  // kind === 'flak': Fiery dark-ringed flak burst shell with glowing amber core
  const pulse = 0.85 + 0.15 * Math.sin(time * 28 + seed);
  const outerR = baseR * 1.48 * pulse;

  // Dark charcoal AA shrapnel smoke ring
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.beginPath();
  ctx.arc(0, 0, outerR, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(51, 65, 85, 0.85)';
  ctx.lineWidth = Math.max(1.8, baseR * 0.34);
  ctx.beginPath();
  ctx.arc(0, 0, outerR * 0.94, 0, Math.PI * 2);
  ctx.stroke();

  // Jagged fiery crimson-orange flak burst star
  ctx.save();
  ctx.rotate(time * 4.5 + seed);
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  const spikes = 8;
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i * Math.PI) / spikes;
    const rr = (i % 2 === 0) ? baseR * 1.12 * pulse : baseR * 0.56;
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Glowing molten amber-white core
  const fg = ctx.createRadialGradient(0, 0, baseR * 0.12, 0, 0, baseR * 0.92);
  fg.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  fg.addColorStop(0.45, 'rgba(253, 224, 71, 0.95)');
  fg.addColorStop(0.85, 'rgba(249, 115, 22, 0.72)');
  fg.addColorStop(1, 'rgba(234, 88, 12, 0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(0, 0, baseR * 0.92, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  return true;
}

// ============================================================
// ISLAND ZERO • MEGA OIL PLATFORM FORTRESS 3-PHASE VISUALS
// ============================================================

function drawLeviathanBasinHazards(ctx, boss, sys, time, playerPlane, isNight) {
  ctx.save();
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.5);

  // Foaming coastal surf ring lapping the massive offshore legs
  ctx.strokeStyle = isNight
    ? `rgba(125, 211, 252, ${(0.20 + 0.12 * pulse).toFixed(2)})`
    : `rgba(253, 186, 116, ${(0.26 + 0.14 * pulse).toFixed(2)})`;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(boss.x, boss.y, 326 + pulse * 10, 0, Math.PI * 2);
  ctx.stroke();

  // Phase 2 & 3: Expanding drifting burning oil-slick rings across the Breakout Basin
  if (sys.phase >= 2 && Array.isArray(sys.oilRings)) {
    for (let i = 0; i < sys.oilRings.length; i++) {
      const ring = sys.oilRings[i];
      const fade = Math.max(0, Math.min(1, ring.life));
      if (fade <= 0.02) continue;
      const g1 = ring.gapAngle;
      const g2 = ring.gapAngle + Math.PI;
      const hw = ring.gapHalfWidth || 0.52;
      const arcs = [
        [g1 + hw, g2 - hw],
        [g2 + hw, g1 + Math.PI * 2 - hw]
      ];
      for (let a = 0; a < arcs.length; a++) {
        const [aStart, aEnd] = arcs[a];
        // Dark crude ring base
        ctx.strokeStyle = `rgba(15, 23, 42, ${(0.68 * fade).toFixed(2)})`;
        ctx.lineWidth = 42;
        ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, aStart, aEnd);
        ctx.stroke();

        // Blazing outer flame edge
        ctx.strokeStyle = `rgba(234, 88, 12, ${(0.62 * fade).toFixed(2)})`;
        ctx.lineWidth = 26;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, aStart, aEnd);
        ctx.stroke();

        // Hot molten yellow inner fire filament
        ctx.strokeStyle = `rgba(253, 224, 71, ${(0.82 * fade).toFixed(2)})`;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.r, aStart, aEnd);
        ctx.stroke();
      }
      // At Hard Deck, paint subtle emerald safe-gap chevrons so the weave corridors pop visually
      if (playerPlane === 0) {
        ctx.strokeStyle = `rgba(52, 211, 153, ${(0.48 * fade).toFixed(2)})`;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([8, 8]);
        for (const ga of [g1, g2]) {
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.r, ga - hw * 0.72, ga + hw * 0.72);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    }
  }

  // Phase 2 & 3: Rotating 4-spoke flaming crude-oil inferno across basin water
  if (sys.phase >= 2 || sys.enraged) {
    for (let sp = 0; sp < 4; sp++) {
      const a = sys.apocalypseRingAngle + sp * (Math.PI * 0.5);
      const x1 = boss.x + Math.cos(a) * 265;
      const y1 = boss.y + Math.sin(a) * 265;
      const x2 = boss.x + Math.cos(a) * 880;
      const y2 = boss.y + Math.sin(a) * 880;
      ctx.strokeStyle = 'rgba(234, 88, 12, 0.45)';
      ctx.lineWidth = 38;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }

  // Phase 3: Radial Meltdown Shockwave Pressure Pulse (telegraph -> blinding expanding wave!)
  if (sys.phase >= 3 && sys.meltdownPulse) {
    const mp = sys.meltdownPulse;
    if (mp.state === 'charging') {
      const u = Math.max(0, Math.min(1, mp.chargeProgress || 0));
      const strobe = 0.55 + 0.45 * Math.sin(time * (18 + u * 24));
      // Outer blast perimeter telegraph ring
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.35 + 0.45 * strobe).toFixed(2)})`;
      ctx.lineWidth = 3.2;
      ctx.setLineDash([18, 12]);
      ctx.lineDashOffset = -time * 140;
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, mp.maxRadius || 960, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Contracting implosion warning ring pulling toward the blazing reactor core
      const implR = 520 - u * 410;
      ctx.strokeStyle = `rgba(251, 146, 60, ${(0.55 + 0.42 * u).toFixed(2)})`;
      ctx.lineWidth = 4.5 + u * 4.5;
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, Math.max(95, implR), 0, Math.PI * 2);
      ctx.stroke();
    } else if (mp.state === 'expanding') {
      const r = mp.radius || 120;
      const frac = Math.max(0, Math.min(1, 1 - (r - 115) / Math.max(1, (mp.maxRadius || 960) - 115)));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const innerR = Math.max(20, r - 64);
      const sg = ctx.createRadialGradient(boss.x, boss.y, innerR, boss.x, boss.y, r + 26);
      sg.addColorStop(0, 'rgba(56, 189, 248, 0)');
      sg.addColorStop(0.55, `rgba(249, 115, 22, ${(0.58 * frac).toFixed(3)})`);
      sg.addColorStop(0.84, `rgba(56, 189, 248, ${(0.88 * frac).toFixed(3)})`);
      sg.addColorStop(0.95, `rgba(255, 255, 255, ${(0.95 * frac).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(boss.x, boss.y, r + 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawLeviathanFlareStacks(ctx, sys, time, isNight) {
  const stacks = Array.isArray(sys.flareStacks) ? sys.flareStacks : [];
  if (stacks.length === 0) return;
  const blowout = Boolean(sys.flareBlowout || sys.phase >= 3);

  for (let i = 0; i < stacks.length; i++) {
    const fl = stacks[i];
    const side = fl.ox < 0 ? -1 : 1;
    const baseX = side * 212;
    const baseY = fl.oy + 12;
    const tipX = fl.ox + side * 42;
    const tipY = fl.oy - 22;

    // Cantilevered steel flare boom girder
    ctx.save();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    ctx.strokeStyle = isNight ? '#64748b' : '#94a3b8';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // Diagonal windblown smoke column from flare stack
    for (let p = 0; p < 5; p++) {
      const ph = (time * (blowout ? 0.48 : 0.30) + p * 0.2 + i * 0.37) % 1;
      const sx = tipX - ph * (blowout ? 135 : 95) + Math.sin(time * 2.2 + p * 1.4) * 9;
      const sy = tipY + ph * (blowout ? 98 : 70);
      const sr = (blowout ? 15 : 10) + ph * (blowout ? 36 : 26);
      const sa = Math.sin(ph * Math.PI) * (isNight ? 0.38 : 0.44);
      ctx.fillStyle = `rgba(30, 41, 59, ${sa.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Roaring additive gas-flare flame plume (supercritical cyan-orange blowout in Phase 3!)
    const flick = 0.78 + 0.22 * Math.sin(time * 28 + i * 2.1);
    const flareR = (blowout ? 76 : (isNight ? 52 : 42)) * flick;
    ctx.globalCompositeOperation = 'lighter';
    const fg = ctx.createRadialGradient(tipX, tipY, 3, tipX, tipY, flareR);
    fg.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
    if (blowout) {
      fg.addColorStop(0.28, 'rgba(125, 211, 252, 0.94)');
      fg.addColorStop(0.58, 'rgba(249, 115, 22, 0.80)');
      fg.addColorStop(1, 'rgba(220, 38, 38, 0)');
    } else {
      fg.addColorStop(0.30, 'rgba(254, 240, 138, 0.94)');
      fg.addColorStop(0.65, 'rgba(249, 115, 22, 0.64)');
      fg.addColorStop(1, 'rgba(220, 38, 38, 0)');
    }
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(tipX, tipY, flareR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawLeviathanCornerTurrets(ctx, sys, time, isNight) {
  for (let i = 0; i < sys.subsystems.length; i++) {
    const sub = sys.subsystems[i];
    if (!sub || !sub.alive) continue;
    const flash = sub.hitFlash > 0 ? 1 : 0;
    const ang = Number.isFinite(sub.turretAimAngle) ? sub.turretAimAngle : Math.PI * 0.5;

    ctx.save();
    ctx.translate(sub.ox, sub.oy);

    // Reinforced octagonal steel turret collar ring
    ctx.fillStyle = isNight ? '#0f172a' : '#1e293b';
    ctx.strokeStyle = sub.turretKind === 'sam' ? '#f43f5e' : '#f59e0b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Animated rotating weapon carriage tracking the player jet
    ctx.rotate(ang);
    ctx.fillStyle = flash ? '#ffffff' : (isNight ? '#334155' : '#475569');
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.0;
    ctx.fillRect(-16, -14, 30, 28);
    ctx.strokeRect(-16, -14, 30, 28);

    if (sub.turretKind === 'sam') {
      // Quad crimson-nosed SAM launch rails
      for (const ry of [-8, -2.5, 2.5, 8]) {
        ctx.fillStyle = '#64748b';
        ctx.fillRect(8, ry - 1.8, 18, 3.6);
        ctx.fillStyle = flash ? '#ffffff' : '#ef4444';
        ctx.fillRect(23, ry - 1.8, 5, 3.6);
      }
    } else {
      // Twin heavy CIWS rotary autocannon barrels + ammo drum
      ctx.strokeStyle = flash ? '#fef08a' : '#e2e8f0';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(10, -6);
      ctx.lineTo(32, -6);
      ctx.moveTo(10, 6);
      ctx.lineTo(32, 6);
      ctx.stroke();

      // Subtle animated radar tracker dome atop CIWS housing
      const glint = 0.6 + 0.4 * Math.sin(time * 12 + i);
      ctx.fillStyle = `rgba(250, 204, 21, ${glint.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(-3, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawLeviathanDeckRuptureAndCore(ctx, boss, sys, time, playerPlane, isNight) {
  if (sys.phase < 2 && !sys.deckRuptured) return;
  const isMeltdown = sys.phase >= 3 || sys.coreExposed;
  const pulse = 0.5 + 0.5 * Math.sin(time * (isMeltdown ? 14 : 7));

  // 1. Molten glowing structural deck fracture cracks radiating across the ruptured platform hull
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const fissures = [
    [[-18, -14], [-72, -52], [-128, -42], [-172, -88]],
    [[18, -14], [78, -48], [132, -38], [184, -84]],
    [[-16, 16], [-68, 56], [-134, 48], [-176, 94]],
    [[16, 16], [74, 52], [128, 44], [182, 90]],
    [[0, -24], [-14, -95], [12, -162]],
    [[0, 24], [14, 98], [-10, 166]]
  ];
  for (let f = 0; f < fissures.length; f++) {
    const pts = fissures[f];
    ctx.strokeStyle = isMeltdown
      ? `rgba(56, 189, 248, ${(0.45 + 0.35 * pulse).toFixed(2)})`
      : `rgba(234, 88, 12, ${(0.52 + 0.32 * pulse).toFixed(2)})`;
    ctx.lineWidth = isMeltdown ? 12 : 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let k = 0; k < pts.length; k++) {
      if (k === 0) ctx.moveTo(pts[k][0], pts[k][1]);
      else ctx.lineTo(pts[k][0], pts[k][1]);
    }
    ctx.stroke();

    ctx.strokeStyle = isMeltdown ? '#e0f2fe' : '#fef08a';
    ctx.lineWidth = isMeltdown ? 3.5 : 2.6;
    ctx.stroke();
  }
  ctx.restore();

  // 2. Phase 2 & 3 Roaring Superheated Crude Flame Geysers erupting along ruptured cracks
  if (Array.isArray(sys.flameGeysers)) {
    for (let gi = 0; gi < sys.flameGeysers.length; gi++) {
      const g = sys.flameGeysers[gi];
      const inten = g.intensity || 0;
      if (inten <= 0.08) continue;
      const gr = (g.active ? 54 : 26) * (0.75 + 0.35 * inten);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gg = ctx.createRadialGradient(g.ox, g.oy, 3, g.ox, g.oy, gr);
      gg.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      gg.addColorStop(0.32, g.active ? 'rgba(254, 240, 138, 0.92)' : 'rgba(251, 191, 36, 0.65)');
      gg.addColorStop(0.68, g.active ? 'rgba(249, 115, 22, 0.68)' : 'rgba(234, 88, 12, 0.35)');
      gg.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(g.ox, g.oy, gr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 3. Phase 2 Exposed Inner Manifold / Power-Core Conduits
  if (Array.isArray(sys.conduits)) {
    for (let ci = 0; ci < sys.conduits.length; ci++) {
      const c = sys.conduits[ci];
      if (!c.exposed || !c.alive) continue;
      const cFlash = c.hitFlash > 0 ? 1 : 0;
      ctx.save();
      ctx.translate(c.ox, c.oy);
      // Exposed steel power manifold housing
      ctx.fillStyle = isNight ? '#0f172a' : '#1e293b';
      ctx.strokeStyle = cFlash ? '#ffffff' : (isMeltdown ? '#38bdf8' : '#fb923c');
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-24, -32, 48, 64, 8);
      ctx.fill();
      ctx.stroke();

      // Glowing energized reactor manifold coils inside
      ctx.globalCompositeOperation = 'lighter';
      const cg = ctx.createRadialGradient(0, 0, 3, 0, 0, 26);
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      cg.addColorStop(0.45, isMeltdown ? 'rgba(56, 189, 248, 0.85)' : 'rgba(251, 146, 60, 0.85)');
      cg.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 4. Phase 3 Blinding Molten Cyan-Orange Exposed Nuclear/Crude Reactor Core!
  if (isMeltdown) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const coreR = 118 + pulse * 18;
    const mg = ctx.createRadialGradient(0, 0, 8, 0, 0, coreR);
    mg.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    mg.addColorStop(0.26, 'rgba(186, 230, 253, 0.95)');
    mg.addColorStop(0.54, 'rgba(56, 189, 248, 0.78)');
    mg.addColorStop(0.78, 'rgba(249, 115, 22, 0.56)');
    mg.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(0, 0, coreR, 0, Math.PI * 2);
    ctx.fill();

    // Jagged crackling cyan-orange plasma arcs snapping across the ruptured reactor pit
    for (let a = 0; a < 6; a++) {
      const ang = time * 3.8 + a * (Math.PI / 3);
      ctx.strokeStyle = a % 2 === 0 ? '#e0f2fe' : '#fef08a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let s = 1; s <= 4; s++) {
        const dist = s * 24;
        const jit = Math.sin(time * 36 + a * 5 + s * 2.7) * 12;
        const px = Math.cos(ang) * dist - Math.sin(ang) * jit;
        const py = Math.sin(ang) * dist + Math.cos(ang) * jit;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Crisp pulsing tactical indicator confirming BOTH altitudes hit the exposed core!
    const badgeCol = pulse > 0.5 ? '#bae6fd' : '#fde047';
    ctx.save();
    ctx.font = '900 10px Orbitron, sans-serif';
    const txt = '☢ CORE EXPOSED • ALL ALTS';
    const pw = Math.ceil(ctx.measureText(txt).width) + 20;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.90)';
    ctx.strokeStyle = badgeCol;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-pw * 0.5, 112, pw, 20, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = badgeCol;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, 0, 122.5);
    ctx.restore();
  }
}

function drawLeviathanSweepBeams(ctx, boss, sys, time, playerPlane) {
  const sb = sys.sweepBeams;
  if (!sb || sb.state === 'idle' || !Array.isArray(sb.beams)) return;

  ctx.save();
  for (let i = 0; i < sb.beams.length; i++) {
    const bm = sb.beams[i];
    const ang = sb.angle + bm.offsetRad;
    const range = sb.range || 860;
    const ex = boss.x + Math.cos(ang) * range;
    const ey = boss.y + Math.sin(ang) * range;
    const isHardDeckBeam = bm.plane === 0;
    const matchesPlayer = playerPlane === bm.plane || playerPlane === 2;

    if (sb.state === 'charging') {
      const u = Math.max(0, Math.min(1, sb.chargeProgress || 0));
      const flash = 0.5 + 0.5 * Math.sin(time * (18 + u * 22));
      ctx.strokeStyle = isHardDeckBeam
        ? `rgba(251, 146, 60, ${(0.35 + 0.55 * flash).toFixed(2)})`
        : `rgba(56, 189, 248, ${(0.35 + 0.55 * flash).toFixed(2)})`;
      ctx.lineWidth = matchesPlayer ? (3.2 + u * 2.5) : 2.0;
      ctx.setLineDash([16, 10]);
      ctx.lineDashOffset = -time * 180;
      ctx.beginPath();
      ctx.moveTo(boss.x, boss.y);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);

      // Altitude telegraph pill mid-beam
      const mx = boss.x + Math.cos(ang) * 285;
      const my = boss.y + Math.sin(ang) * 285;
      ctx.font = '800 9px Orbitron, sans-serif';
      const lbl = isHardDeckBeam ? '▼ DECK BEAM' : '▲ HIGH BEAM';
      const pw = Math.ceil(ctx.measureText(lbl).width) + 14;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
      ctx.strokeStyle = isHardDeckBeam ? '#fb923c' : '#38bdf8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(mx - pw * 0.5, my - 9, pw, 18, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isHardDeckBeam ? '#fed7aa' : '#bae6fd';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl, mx, my + 0.5);
    } else if (sb.state === 'sweeping') {
      const flicker = 0.82 + 0.18 * Math.sin(time * 36 + i * 2);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.strokeStyle = isHardDeckBeam
        ? `rgba(249, 115, 22, ${(matchesPlayer ? 0.58 : 0.28) * flicker})`
        : `rgba(56, 189, 248, ${(matchesPlayer ? 0.62 : 0.28) * flicker})`;
      ctx.lineWidth = matchesPlayer ? 34 : 20;
      ctx.beginPath();
      ctx.moveTo(boss.x, boss.y);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = isHardDeckBeam ? '#fef08a' : '#e0f2fe';
      ctx.lineWidth = matchesPlayer ? 9 : 5;
      ctx.beginPath();
      ctx.moveTo(boss.x, boss.y);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

/**
 * Renders the dramatic sunken, tilted, smoking Mega Oil Platform ruin landmark in the
 * Zone 4 Breakout Basin after Island Zero's collapse, with drifting crude-fire slicks,
 * bubbling coastal foam, and rising soot columns as CVN-68 Nimitz steams in for extraction.
 */
export function drawHormuzPlatformWreckLandmark(ctx, wreck, sprites, time = 0, isNight = false) {
  if (!ctx || !wreck) return;
  const sz = wreck.drawSize || 640;
  const rawImg = sprites
    ? (sprites[wreck.spriteKey || 'hormuzLeviathanWreck'] || sprites.hormuzLeviathanWreck || sprites.hormuzLeviathan)
    : null;
  const ready = Boolean(rawImg && rawImg.complete && rawImg.naturalWidth > 0);
  const pulse = 0.5 + 0.5 * Math.sin(time * 1.9);

  ctx.save();
  ctx.translate(wreck.x, wreck.y);

  // 1. Massive dark iridescent crude-oil slick halo drifting around the collapsed ruin
  const slickR = sz * 0.62 + pulse * 14;
  const slickG = ctx.createRadialGradient(0, 0, sz * 0.14, 0, 0, slickR);
  slickG.addColorStop(0, 'rgba(2, 6, 23, 0.88)');
  slickG.addColorStop(0.55, 'rgba(15, 23, 42, 0.64)');
  slickG.addColorStop(0.82, isNight ? 'rgba(30, 58, 138, 0.22)' : 'rgba(51, 65, 85, 0.28)');
  slickG.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = slickG;
  ctx.beginPath();
  ctx.ellipse(12, 16, slickR, slickR * 0.88, 0.18, 0, Math.PI * 2);
  ctx.fill();

  // Bubbling white-cyan surf foam ring lapping across the listing sunken deck
  ctx.strokeStyle = isNight
    ? `rgba(125, 211, 252, ${(0.18 + 0.10 * pulse).toFixed(2)})`
    : `rgba(224, 242, 254, ${(0.30 + 0.14 * pulse).toFixed(2)})`;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.arc(0, 0, sz * 0.44 + pulse * 8, 0, Math.PI * 2);
  ctx.stroke();

  // 2. Tilted & partially submerged Mega Oil Platform ruin hull sprite (or procedural fallback)
  ctx.save();
  ctx.rotate(wreck.tiltRad || 0.11);
  if (ready) {
    ctx.globalAlpha = 0.94;
    if (isNight) ctx.filter = 'brightness(0.74) contrast(1.12)';
    ctx.drawImage(rawImg, -sz * 0.5, -sz * 0.5, sz, sz);
    ctx.filter = 'none';
  } else {
    // Crisp procedural collapsed octagonal platform silhouette fallback
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    const hr = sz * 0.42;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = Math.cos(a) * hr;
      const py = Math.sin(a) * hr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Flooded shattered center crater
    ctx.fillStyle = '#082f49';
    ctx.beginPath();
    ctx.arc(0, 0, hr * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark seawater flooding wash lapping over the lower southeastern listing hull quadrant
  const floodG = ctx.createLinearGradient(-sz * 0.1, -sz * 0.1, sz * 0.46, sz * 0.46);
  floodG.addColorStop(0, 'rgba(8, 47, 73, 0)');
  floodG.addColorStop(0.65, 'rgba(8, 47, 73, 0.42)');
  floodG.addColorStop(1, 'rgba(6, 78, 99, 0.72)');
  ctx.fillStyle = floodG;
  ctx.beginPath();
  ctx.arc(0, 0, sz * 0.46, -0.25, Math.PI * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 3. Drifting burning crude-fire slicks crackling on the surrounding Breakout Basin water
  const slicks = Array.isArray(wreck.slickOffsets) ? wreck.slickOffsets : [];
  for (let i = 0; i < slicks.length; i++) {
    const sl = slicks[i];
    const driftX = Math.sin(time * 0.55 + (sl.phase || 0)) * 12;
    const driftY = Math.cos(time * 0.48 + (sl.phase || 0)) * 10;
    const sx = sl.ox + driftX;
    const sy = sl.oy + driftY;
    const fl = 0.78 + 0.22 * Math.sin(time * 15 + i * 2.3);
    const sr = (sl.r || 72) * fl;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const fg = ctx.createRadialGradient(sx, sy, sr * 0.12, sx, sy, sr);
    fg.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    fg.addColorStop(0.38, 'rgba(249, 115, 22, 0.65)');
    fg.addColorStop(0.75, 'rgba(220, 38, 38, 0.26)');
    fg.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4. Bubbling submerged foam rings inside the flooded reactor cavity & deck seams
  for (let b = 0; b < 5; b++) {
    const ph = (time * 0.65 + b * 0.2) % 1;
    const bx = Math.cos(b * 1.4) * (24 + b * 14);
    const by = Math.sin(b * 1.9) * (20 + b * 12);
    const br = 8 + ph * 26;
    const ba = (1 - ph) * (isNight ? 0.28 : 0.42);
    ctx.strokeStyle = `rgba(186, 230, 253, ${ba.toFixed(2)})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 5. Tall billowing diagonal soot-and-ember smoke columns rising from the shattered ruin
  const vents = Array.isArray(wreck.smokeVents) ? wreck.smokeVents : [{ ox: 0, oy: 0, scale: 1.2, phase: 0 }];
  for (let v = 0; v < vents.length; v++) {
    const vt = vents[v];
    const sc = vt.scale || 1.0;
    for (let p = 0; p < 6; p++) {
      const ph = (time * 0.24 + p / 6 + (vt.phase || 0)) % 1;
      const ease = Math.pow(ph, 0.88);
      const px = vt.ox - ease * 175 * sc + Math.sin(time * 1.6 + p * 1.3 + v) * (8 + ph * 16);
      const py = vt.oy + ease * 130 * sc;
      const rad = (14 + ph * 44) * sc;
      const alpha = Math.sin(ph * Math.PI) * (isNight ? 0.46 : 0.54);
      if (alpha <= 0.02) continue;
      const sg = ctx.createRadialGradient(px, py, rad * 0.1, px, py, rad);
      if (ph < 0.30) {
        sg.addColorStop(0, `rgba(251, 146, 60, ${(alpha * 0.72).toFixed(3)})`);
        sg.addColorStop(0.50, `rgba(30, 41, 59, ${(alpha * 0.90).toFixed(3)})`);
        sg.addColorStop(1, 'rgba(15, 23, 42, 0)');
      } else {
        sg.addColorStop(0, `rgba(30, 41, 59, ${(alpha * 0.92).toFixed(3)})`);
        sg.addColorStop(0.60, `rgba(51, 65, 85, ${(alpha * 0.55).toFixed(3)})`);
        sg.addColorStop(1, 'rgba(15, 23, 42, 0)');
      }
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 6. Optional proximity landmark plaque as the player glides past the smoking ruin toward CVN-68 Nimitz
  if (wreck.nearPlayer) {
    const label = wreck.label || 'ISLAND ZERO RUIN';
    ctx.font = '800 10px Orbitron, sans-serif';
    const pw = Math.ceil(ctx.measureText(label).width) + 22;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-pw * 0.5, sz * 0.44, pw, 20, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fed7aa';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, sz * 0.44 + 10.5);
  }

  ctx.restore();
}
