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

function buildSideWallPoly(spine, iStart, iEnd, side, extraOutPx = 0) {
  const pts = [];
  for (let i = iStart; i <= iEnd; i++) {
    const n = spine[i];
    const x = side < 0 ? (n.leftX - extraOutPx) : (n.rightX + extraOutPx);
    pts.push([x, n.y]);
  }
  const farX = side < 0 ? -12000 : 12000;
  pts.push([farX, spine[iEnd].y - 900]);
  pts.push([farX, spine[iStart].y + 900]);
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

function drawOilRigProp(ctx, rig, time, isNight, pal, oilRigImg = null) {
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
    if (isNight) ctx.filter = 'brightness(0.76) contrast(1.08)';
    ctx.drawImage(oilRigImg, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
    ctx.restore();
    // Exact flare-boom tip location in sprite coordinates (top-left boom)
    fx = -82 * flipX;
    fy = -60;
  } else {
    // Crisp procedural fallback while image loads
    ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
    ctx.fillRect(-40, -30, 88, 70);
    ctx.fillStyle = isNight ? '#334155' : '#475569';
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

  ctx.restore();
}

function drawRimRadarProp(ctx, radar, time, isNight, radarImg = null) {
  ctx.save();
  ctx.translate(radar.x, radar.y);

  const spriteReady = radarImg && radarImg.complete && radarImg.naturalWidth > 0;
  if (spriteReady) {
    const drawSize = 104;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
    ctx.beginPath();
    ctx.arc(6, 8, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    if (isNight) ctx.filter = 'brightness(0.72) contrast(1.1)';
    ctx.drawImage(radarImg, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
    ctx.restore();
  } else {
    ctx.fillStyle = isNight ? '#1e293b' : '#475569';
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

  // Live sweeping early-warning radar cone over the bunker
  ctx.save();
  ctx.translate(-8, -4);
  ctx.rotate(time * 1.65 + radar.y * 0.005);
  const coneG = ctx.createRadialGradient(0, 0, 4, 0, 0, 72);
  coneG.addColorStop(0, 'rgba(248, 113, 113, 0.42)');
  coneG.addColorStop(1, 'rgba(248, 113, 113, 0)');
  ctx.fillStyle = coneG;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 72, -0.26, 0.26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(252, 165, 165, 0.78)';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(68, 0);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawBraidedIsland(ctx, ptsList, landPat, pal, surfPulse, playerPlane, nearWall, time) {
  if (ptsList.length < 2) return;
  const islPoly = [];
  for (let i = 0; i < ptsList.length; i++) islPoly.push([ptsList[i].x - ptsList[i].halfW, ptsList[i].y]);
  for (let i = ptsList.length - 1; i >= 0; i--) islPoly.push([ptsList[i].x + ptsList[i].halfW, ptsList[i].y]);

  ctx.save();
  tracePoints(ctx, islPoly);
  ctx.lineJoin = 'round';
  // Deep shadow halo on water
  ctx.strokeStyle = pal.shadow;
  ctx.lineWidth = 56;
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

  // Mid terrace with fBm texture blend
  const midPoly = [];
  for (let i = 0; i < ptsList.length; i++) {
    const iw = Math.max(6, ptsList[i].halfW - 14);
    midPoly.push([ptsList[i].x - iw, ptsList[i].y]);
  }
  for (let i = ptsList.length - 1; i >= 0; i--) {
    const iw = Math.max(6, ptsList[i].halfW - 14);
    midPoly.push([ptsList[i].x + iw, ptsList[i].y]);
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

  // Inner terraced mesa crown using pre-baked fBm land texture + smooth zone tint
  const innerPoly = [];
  for (let i = 0; i < ptsList.length; i++) {
    const iw = Math.max(4, ptsList[i].halfW - 28);
    innerPoly.push([ptsList[i].x - iw, ptsList[i].y]);
  }
  for (let i = ptsList.length - 1; i >= 0; i--) {
    const iw = Math.max(4, ptsList[i].halfW - 28);
    innerPoly.push([ptsList[i].x + iw, ptsList[i].y]);
  }
  tracePoints(ctx, innerPoly);
  ctx.fillStyle = landPat || pal.cliffMid;
  ctx.fill();
  ctx.fillStyle = pal.mesaTint;
  ctx.fill();
  ctx.strokeStyle = pal.cliffRimHl;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Hard Deck tactical danger rim pulse along island rock edges
  if (playerPlane === 0) {
    const dangerPulse = nearWall ? (0.55 + 0.45 * Math.sin(time * 16)) : 0.22;
    tracePoints(ctx, islPoly);
    ctx.strokeStyle = nearWall
      ? `rgba(251, 113, 133, ${dangerPulse.toFixed(2)})`
      : 'rgba(251, 191, 36, 0.24)';
    ctx.lineWidth = nearWall ? 3.4 : 1.8;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCorridorWorld(ctx, corridor, camX, camY, viewW, viewH, landPat, time = 0, {
  isNight = false,
  playerPlane = 1,
  nearWall = false,
  speedMult = 1.0,
  inBreakoutBasin = false,
  oilRigImg = null,
  radarImg = null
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

  // 2. Left & Right Terraced Sandstone / Ochre / Terracotta / Basalt Canyon Cliff Walls!
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    traceEdge(ctx, spine, iStart, iEnd, side, side < 0 ? -38 : -16);
    ctx.strokeStyle = pal.shadow;
    ctx.lineWidth = side < 0 ? 78 : 48;
    ctx.stroke();

    traceEdge(ctx, spine, iStart, iEnd, side, 0);
    ctx.strokeStyle = pal.reef;
    ctx.lineWidth = 54 + surfPulse * 5;
    ctx.stroke();

    ctx.strokeStyle = pal.foam;
    ctx.lineWidth = 20 + surfPulse * 3.5;
    ctx.stroke();

    const lowerPoly = buildSideWallPoly(spine, iStart, iEnd, side, 0);
    tracePoints(ctx, lowerPoly);
    ctx.fillStyle = pal.cliffLower;
    ctx.fill();
    ctx.strokeStyle = pal.cliffStroke;
    ctx.lineWidth = 5;
    ctx.stroke();

    const midPoly = buildSideWallPoly(spine, iStart, iEnd, side, 28);
    tracePoints(ctx, midPoly);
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

    const topPoly = buildSideWallPoly(spine, iStart, iEnd, side, 64);
    tracePoints(ctx, topPoly);
    ctx.fillStyle = landPat || pal.cliffMid;
    ctx.fill();
    ctx.fillStyle = pal.mesaTint;
    ctx.fill();
    ctx.strokeStyle = pal.cliffRimHl;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    if (playerPlane === 0) {
      const pulse = nearWall ? (0.55 + 0.45 * Math.sin(time * 16)) : 0.24;
      traceEdge(ctx, spine, iStart, iEnd, side, 2);
      ctx.strokeStyle = nearWall
        ? `rgba(251, 113, 133, ${pulse.toFixed(2)})`
        : 'rgba(251, 191, 36, 0.24)';
      ctx.lineWidth = nearWall ? 3.8 : 2.0;
      ctx.stroke();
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

  // 3. Multi-Path Braided Snaking Rock Islands (grouped cleanly by island id so overlapping 3-lane braids render independently!)
  const islandsById = new Map();
  for (let i = iStart; i <= iEnd; i++) {
    const n = spine[i];
    const rowIslands = n.islands || [];
    for (let k = 0; k < rowIslands.length; k++) {
      const isl = rowIslands[k];
      if (isl.halfW <= 10) continue;
      if (!islandsById.has(isl.id)) islandsById.set(isl.id, []);
      islandsById.get(isl.id).push({ x: isl.x, y: n.y, halfW: isl.halfW });
    }
  }
  for (const ptsList of islandsById.values()) {
    drawBraidedIsland(ctx, ptsList, landPat, pal, surfPulse, playerPlane, nearWall, time);
  }

  // 4. Custom Sprite-Rendered Offshore Oil Platforms & Cliff-Top Rim Radars
  const viewDiag = Math.hypot(viewW, viewH) * 0.72 + 320;
  for (let i = 0; i < corridor.oilRigs.length; i++) {
    const rig = corridor.oilRigs[i];
    if (Math.hypot(rig.x - camX, rig.y - camY) > viewDiag) continue;
    drawOilRigProp(ctx, rig, time, isNight, pal, oilRigImg);
  }
  for (let i = 0; i < corridor.rimRadars.length; i++) {
    const rad = corridor.rimRadars[i];
    if (Math.hypot(rad.x - camX, rad.y - camY) > viewDiag) continue;
    drawRimRadarProp(ctx, rad, time, isNight, radarImg);
  }
}
