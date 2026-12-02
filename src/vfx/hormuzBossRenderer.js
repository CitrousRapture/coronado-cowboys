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
    // Zone 4 Island Zero: coastal surf ring + Phase 2 rotating 4-spoke flaming crude inferno!
    ctx.save();
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.5);
    ctx.strokeStyle = `rgba(253, 186, 116, ${(0.25 + 0.14 * pulse).toFixed(2)})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(boss.x, boss.y, 318 + pulse * 10, 0, Math.PI * 2);
    ctx.stroke();

    if (sys.enraged) {
      for (let sp = 0; sp < 4; sp++) {
        const a = sys.apocalypseRingAngle + sp * (Math.PI * 0.5);
        const x1 = boss.x + Math.cos(a) * 265;
        const y1 = boss.y + Math.sin(a) * 265;
        const x2 = boss.x + Math.cos(a) * 880;
        const y2 = boss.y + Math.sin(a) * 880;
        ctx.strokeStyle = 'rgba(234, 88, 12, 0.48)';
        ctx.lineWidth = 42;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }
    ctx.restore();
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
    const auraR = Math.max(shW, shH) * 1.15;
    const ag = ctx.createRadialGradient(0, 0, auraR * 0.35, 0, 0, auraR);
    ag.addColorStop(0, 'rgba(249, 115, 22, 0.28)');
    ag.addColorStop(0.7, 'rgba(244, 63, 94, 0.16)');
    ag.addColorStop(1, 'rgba(244, 63, 94, 0)');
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

  // Central reactor hexagonal energy barrier on Sahand (when both pylons stand) & Island Zero (when bastions stand)
  const aliveSubs = sys.subsystems.filter((s) => s.alive);
  const showCoreShield = (sys.kind === 'hormuz_sahand' && aliveSubs.filter(s => s.id !== 'core').length >= 2)
    || (sys.kind === 'hormuz_leviathan' && aliveSubs.length > 0);
  if (showCoreShield) {
    const shR = sys.kind === 'hormuz_leviathan' ? 128 : 72;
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
  }
  ctx.restore();

  // ------------------------------------------------------------
  // 3. SUBSYSTEM TARGETING BRACKETS, HP BARS & CRATERS
  // ------------------------------------------------------------
  for (let i = 0; i < sys.subsystems.length; i++) {
    drawSubsystemHud(ctx, sys.subsystems[i], time, playerPlane);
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
