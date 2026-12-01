// ============================================================
// LEVEL 2: PERSIAN GULF / STRAIT OF HORMUZ TOP-DOWN RENDERER
// ============================================================
// Draws the iconic Strait of Hormuz coastline (Iranian Zagros coast, Qeshm &
// Tunb Islands, jagged Musandam Peninsula), offshore oil platforms with
// animated flare stacks, curved TSS supertanker shipping lanes, cruising VLCC
// tankers, and Bandar Abbas naval piers.

import {
  HORMUZ_IRAN_POLY,
  HORMUZ_OMAN_POLY,
  HORMUZ_ISLANDS,
  HORMUZ_OIL_RIGS,
  HORMUZ_SHIPPING_LANE,
  HORMUZ_COASTAL_SITES
} from '../data/hormuzGeo.js';

function tracePoly(ctx, poly) {
  ctx.beginPath();
  for (let i = 0; i < poly.length; i++) {
    const pt = poly[i];
    if (i === 0) ctx.moveTo(pt[0], pt[1]);
    else ctx.lineTo(pt[0], pt[1]);
  }
  ctx.closePath();
}

function drawLandmass(ctx, poly, landPat, isNight) {
  ctx.save();
  tracePoly(ctx, poly);
  ctx.lineJoin = 'round';
  // 1. Shallow turquoise Persian Gulf shoal shelf
  ctx.strokeStyle = isNight ? 'rgba(14, 116, 144, 0.24)' : 'rgba(20, 184, 166, 0.36)';
  ctx.lineWidth = 68;
  ctx.stroke();
  // 2. Breaking white coastal surf line
  ctx.strokeStyle = isNight ? 'rgba(186, 230, 253, 0.16)' : 'rgba(240, 253, 250, 0.48)';
  ctx.lineWidth = 30;
  ctx.stroke();
  // 3. Sun-bleached Gulf sand beach
  ctx.strokeStyle = isNight ? 'rgba(120, 96, 68, 0.56)' : '#e7c990';
  ctx.lineWidth = 15;
  ctx.stroke();
  // 4. Seamless fBm Persian sandstone desert & ridge fill
  ctx.fillStyle = landPat || (isNight ? '#1f1814' : '#b78958');
  ctx.fill();
  ctx.restore();
}

function drawShippingLanesAndTankers(ctx, camX, camY, viewDiag, time, isNight) {
  const pts = HORMUZ_SHIPPING_LANE;
  if (!pts || pts.length < 2) return;

  // Dual Inbound / Outbound Traffic Separation Scheme (TSS) dashed shipping corridors
  ctx.save();
  for (const offset of [-115, 115]) {
    ctx.strokeStyle = isNight ? 'rgba(56, 189, 248, 0.18)' : 'rgba(224, 242, 254, 0.24)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([24, 22]);
    ctx.lineDashOffset = offset < 0 ? -time * 16 : time * 16;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i === 0) ctx.moveTo(p.x, p.y + offset);
      else ctx.lineTo(p.x, p.y + offset);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Center separation zone + blinking port/starboard navigation buoys
  ctx.strokeStyle = isNight ? 'rgba(251, 191, 36, 0.16)' : 'rgba(253, 224, 71, 0.22)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([8, 16]);
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (Math.hypot(p.x - camX, p.y - camY) > viewDiag + 260) continue;
    const blink = Math.sin(time * 3.8 + i * 1.4) > -0.15;
    ctx.fillStyle = blink ? '#4ade80' : '#14532d';
    ctx.beginPath();
    ctx.arc(p.x, p.y - 122, isNight ? 5.2 : 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = blink ? '#f43f5e' : '#7f1d1d';
    ctx.beginPath();
    ctx.arc(p.x, p.y + 122, isNight ? 5.2 : 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Two slow-cruising VLCC Supertankers steaming through the Strait of Hormuz!
  for (let tIdx = 0; tIdx < 2; tIdx++) {
    const dir = tIdx === 0 ? 1 : -1;
    const rawU = ((time * 0.0045 + tIdx * 0.48) % 1 + 1) % 1;
    const u = dir > 0 ? rawU : (1 - rawU);
    const segF = u * (pts.length - 1);
    const s0 = Math.min(pts.length - 2, Math.floor(segF));
    const frac = segF - s0;
    const a = pts[s0];
    const b = pts[s0 + 1];
    const tx = a.x + (b.x - a.x) * frac;
    const ty = a.y + (b.y - a.y) * frac + (dir > 0 ? 64 : -64);
    if (Math.hypot(tx - camX, ty - camY) > viewDiag + 320) continue;
    const ang = Math.atan2(b.y - a.y, b.x - a.x) + (dir < 0 ? Math.PI : 0);

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(ang);
    // White V-wake behind VLCC supertanker
    ctx.fillStyle = isNight ? 'rgba(125, 211, 252, 0.16)' : 'rgba(240, 253, 250, 0.34)';
    ctx.beginPath();
    ctx.moveTo(-64, -14);
    ctx.lineTo(-175, -42);
    ctx.lineTo(-175, 42);
    ctx.lineTo(-64, 14);
    ctx.closePath();
    ctx.fill();

    // Supertanker hull & red deck plating
    ctx.fillStyle = isNight ? '#1e293b' : '#334155';
    ctx.beginPath();
    ctx.moveTo(86, 0);
    ctx.lineTo(66, -18);
    ctx.lineTo(-76, -18);
    ctx.lineTo(-82, -10);
    ctx.lineTo(-82, 10);
    ctx.lineTo(-76, 18);
    ctx.lineTo(66, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Crimson oil cargo deck + manifold pipes
    ctx.fillStyle = isNight ? '#7f1d1d' : '#b91c1c';
    ctx.fillRect(-52, -13, 114, 26);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-44, -2, 96, 4);
    // White aft bridge superstructure
    ctx.fillStyle = isNight ? '#94a3b8' : '#f8fafc';
    ctx.fillRect(-70, -14, 16, 28);
    if (isNight) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(82, 0, 3.2, 0, Math.PI * 2);
      ctx.arc(-62, -12, 2.5, 0, Math.PI * 2);
      ctx.arc(-62, 12, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawOilRig(ctx, rig, time, isNight) {
  ctx.save();
  ctx.translate(rig.x, rig.y);

  // Subtle foaming wave halo around submerged rig legs
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.1 + rig.x * 0.01);
  ctx.strokeStyle = isNight ? `rgba(56, 189, 248, ${(0.18 + 0.08 * pulse).toFixed(2)})` : `rgba(240, 253, 250, ${(0.34 + 0.14 * pulse).toFixed(2)})`;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, rig.r + 12 + pulse * 5, 0, Math.PI * 2);
  ctx.stroke();

  // Underwater steel shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
  ctx.fillRect(-42, -32, 92, 74);

  // Main offshore steel platform deck
  ctx.fillStyle = isNight ? '#334155' : '#475569';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.fillRect(-46, -36, 92, 72);
  ctx.strokeRect(-46, -36, 92, 72);

  // Yellow safety border & industrial storage tanks
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-41, -31, 82, 62);

  ctx.fillStyle = isNight ? '#64748b' : '#cbd5e1';
  ctx.beginPath();
  ctx.arc(-22, -14, 11, 0, Math.PI * 2);
  ctx.arc(-22, 14, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Central derrick lattice tower
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(-6, -12, 22, 24);
  ctx.strokeStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-6, -12); ctx.lineTo(16, 12);
  ctx.moveTo(16, -12); ctx.lineTo(-6, 12);
  ctx.stroke();

  // Cantilevered yellow 'H' helipad on deck flank
  ctx.fillStyle = isNight ? '#1e293b' : '#334155';
  ctx.beginPath();
  ctx.arc(38, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.fillRect(32, -8, 3, 16);
  ctx.fillRect(41, -8, 3, 16);
  ctx.fillRect(32, -1.5, 12, 3);

  // Long gas-flare boom + animated flickering amber flame!
  const fx = -74;
  const fy = rig.flareSide * 38;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-40, rig.flareSide * 20);
  ctx.lineTo(fx, fy);
  ctx.stroke();

  const flicker = 0.78 + 0.22 * Math.sin(time * 24 + rig.y);
  const flareR = (isNight ? 36 : 24) * flicker;
  const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, flareR);
  fg.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  fg.addColorStop(0.32, 'rgba(253, 224, 71, 0.85)');
  fg.addColorStop(0.68, 'rgba(249, 115, 22, 0.45)');
  fg.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(fx, fy, flareR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawCoastalSite(ctx, site, time, isNight) {
  ctx.save();
  ctx.translate(site.x, site.y);
  if (site.kind === 'pier') {
    ctx.rotate(site.angle);
    ctx.fillStyle = isNight ? '#334155' : '#64748b';
    ctx.fillRect(-14, -18, 120, 22);
    ctx.fillRect(-14, 24, 96, 18);
    ctx.fillStyle = isNight ? '#475569' : '#94a3b8';
    ctx.fillRect(-44, -28, 34, 78);
    if (isNight) {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(102, -7, 3.2, 0, Math.PI * 2);
      ctx.arc(78, 33, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Coastal radar dome + rotating scan sweep
    ctx.fillStyle = isNight ? '#1e293b' : '#475569';
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isNight ? '#94a3b8' : '#e2e8f0';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(time * 1.4);
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(38, 0);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHormuzWorld(ctx, camX, camY, viewW, viewH, landPat, time = 0, isNight = false) {
  const viewDiag = Math.hypot(viewW, viewH) * 0.72 + 240;

  // 1. Curved TSS Supertanker Shipping Lanes & Cruising VLCC Tankers
  drawShippingLanesAndTankers(ctx, camX, camY, viewDiag, time, isNight);

  // 2. Northern Iranian Coastline & Southern Musandam / Omani Peninsula
  drawLandmass(ctx, HORMUZ_IRAN_POLY, landPat, isNight);
  drawLandmass(ctx, HORMUZ_OMAN_POLY, landPat, isNight);

  // 3. Five Rocky Persian Gulf Islands (Qeshm, Larak, Hormuz, Greater Tunb, Abu Musa)
  for (let i = 0; i < HORMUZ_ISLANDS.length; i++) {
    const isl = HORMUZ_ISLANDS[i];
    if (Math.hypot(isl.cx - camX, isl.cy - camY) > viewDiag + 1400) continue;
    drawLandmass(ctx, isl.poly, landPat, isNight);
  }

  // 4. Coastal Piers & Silkworm Radar Domes
  for (let i = 0; i < HORMUZ_COASTAL_SITES.length; i++) {
    const s = HORMUZ_COASTAL_SITES[i];
    if (Math.hypot(s.x - camX, s.y - camY) > viewDiag + 260) continue;
    drawCoastalSite(ctx, s, time, isNight);
  }

  // 5. Offshore Oil Platforms with Flickering Flare Stacks
  for (let i = 0; i < HORMUZ_OIL_RIGS.length; i++) {
    const rig = HORMUZ_OIL_RIGS[i];
    if (Math.hypot(rig.x - camX, rig.y - camY) > viewDiag + 260) continue;
    drawOilRig(ctx, rig, time, isNight);
  }
}
