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

  // Compact subsystem HP bar
  const bw = 46;
  const bh = 4.5;
  const pct = Math.max(0, Math.min(1, sub.hp / Math.max(1, sub.maxHp)));
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.fillRect(-bw * 0.5, -rad - 11, bw, bh);
  ctx.fillStyle = col;
  ctx.fillRect(-bw * 0.5, -rad - 11, bw * pct, bh);

  if (sub.prefPlane !== null) {
    ctx.font = '800 8px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = sub.prefPlane === 0 ? '#fdba74' : '#7dd3fc';
    ctx.fillText(sub.prefPlane === 0 ? '▼ DECK' : '▲ RIM 20K', 0, rad + 12);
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

  // Central reactor shield shimmer on Sahand (when both pylons stand) & Island Zero (when bastions stand)
  const aliveSubs = sys.subsystems.filter((s) => s.alive);
  const showCoreShield = (sys.kind === 'hormuz_sahand' && aliveSubs.filter(s => s.id !== 'core').length >= 2)
    || (sys.kind === 'hormuz_leviathan' && aliveSubs.length > 0);
  if (showCoreShield) {
    const shR = sys.kind === 'hormuz_leviathan' ? 128 : 68;
    const shPulse = 0.45 + 0.35 * Math.sin(time * 7);
    ctx.strokeStyle = `rgba(56, 189, 248, ${shPulse.toFixed(2)})`;
    ctx.lineWidth = 3.5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, sys.kind === 'hormuz_sahand' ? 12 : 0, shR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // ------------------------------------------------------------
  // 3. SUBSYSTEM TARGETING BRACKETS, HP BARS & CRATERS
  // ------------------------------------------------------------
  for (let i = 0; i < sys.subsystems.length; i++) {
    drawSubsystemHud(ctx, sys.subsystems[i], time, playerPlane);
  }
}
