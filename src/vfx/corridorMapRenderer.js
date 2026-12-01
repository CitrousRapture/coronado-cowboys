// ============================================================
// PROCEDURAL LINEAR CANYON / STRAIT TOP-DOWN RENDERER
// ============================================================
// Renders the seeded South-to-North Strait of Hormuz Canyon meshed directly
// with Level 1's ocean swells & pre-baked fBm topographic land textures:
//  - Smooth per-zone water reef, surf foam, and sandstone/terracotta/basalt shifts
//  - Deep directional cliff shadows cast onto living Persian Gulf water
//  - 3-tier terraced canyon cliff faces with textured fBm rock & mesa plateau rims
//  - Multiple mid-canyon rocky split-island pillars with pulsing surf halos
//  - Procedural flare-lit offshore oil platforms & cliff-top radar domes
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

function drawOilRigProp(ctx, rig, time, isNight, pal) {
  ctx.save();
  ctx.translate(rig.x, rig.y);

  const pulse = 0.5 + 0.5 * Math.sin(time * 2.1 + rig.y * 0.01);
  ctx.strokeStyle = pal ? pal.foam : (isNight
    ? `rgba(56, 189, 248, ${(0.20 + 0.08 * pulse).toFixed(2)})`
    : `rgba(240, 253, 250, ${(0.36 + 0.14 * pulse).toFixed(2)})`);
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, rig.r + 10 + pulse * 5, 0, Math.PI * 2);
  ctx.stroke();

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

  ctx.fillStyle = isNight ? '#64748b' : '#cbd5e1';
  ctx.beginPath();
  ctx.arc(-20, -13, 10, 0, Math.PI * 2);
  ctx.arc(-20, 13, 10, 0, Math.PI * 2);
  ctx.fill();

  // Yellow 'H' helipad
  ctx.fillStyle = isNight ? '#1e293b' : '#334155';
  ctx.beginPath();
  ctx.arc(36, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.fillRect(30, -7, 3, 14);
  ctx.fillRect(39, -7, 3, 14);
  ctx.fillRect(30, -1.5, 12, 3);

  // Flickering gas-flare boom (larger blazing oil-fire flares in Zone 4!)
  const fx = -70;
  const fy = rig.flareSide * 34;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-38, rig.flareSide * 18);
  ctx.lineTo(fx, fy);
  ctx.stroke();

  const flicker = 0.78 + 0.22 * Math.sin(time * 24 + rig.y);
  const z4Boost = rig.sectorIdx >= 4 ? 1.45 : 1.0;
  const flareR = (isNight ? 36 : 26) * flicker * z4Boost;
  const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, flareR);
  fg.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  fg.addColorStop(0.32, 'rgba(253, 224, 71, 0.85)');
  fg.addColorStop(0.68, 'rgba(249, 115, 22, 0.48)');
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

function drawRimRadarProp(ctx, radar, time, isNight) {
  ctx.save();
  ctx.translate(radar.x, radar.y);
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
  ctx.rotate(time * 1.55);
  ctx.strokeStyle = 'rgba(248, 113, 113, 0.70)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(44, 0);
  ctx.stroke();
  ctx.restore();
}

function drawSplitIsland(ctx, islNodes, landPat, pal, surfPulse) {
  if (islNodes.length < 2) return;
  const islPoly = [];
  for (let i = 0; i < islNodes.length; i++) islPoly.push([islNodes[i].islandX - islNodes[i].islandHalfW, islNodes[i].y]);
  for (let i = islNodes.length - 1; i >= 0; i--) islPoly.push([islNodes[i].islandX + islNodes[i].islandHalfW, islNodes[i].y]);

  ctx.save();
  tracePoints(ctx, islPoly);
  ctx.lineJoin = 'round';
  // Deep shadow halo on water
  ctx.strokeStyle = pal.shadow;
  ctx.lineWidth = 58;
  ctx.stroke();
  // Turquoise/zone reef shelf & pulsing white surf
  ctx.strokeStyle = pal.reef;
  ctx.lineWidth = 42 + surfPulse * 4;
  ctx.stroke();
  ctx.strokeStyle = pal.foam;
  ctx.lineWidth = 18 + surfPulse * 3;
  ctx.stroke();
  ctx.fillStyle = pal.cliffLower;
  ctx.fill();

  // Mid terrace with fBm texture
  const midPoly = [];
  for (let i = 0; i < islNodes.length; i++) {
    const iw = Math.max(10, islNodes[i].islandHalfW - 14);
    midPoly.push([islNodes[i].islandX - iw, islNodes[i].y]);
  }
  for (let i = islNodes.length - 1; i >= 0; i--) {
    const iw = Math.max(10, islNodes[i].islandHalfW - 14);
    midPoly.push([islNodes[i].islandX + iw, islNodes[i].y]);
  }
  tracePoints(ctx, midPoly);
  ctx.fillStyle = pal.cliffMid;
  ctx.fill();

  // Inner terraced mesa crown using pre-baked fBm land texture + zone tint
  const innerPoly = [];
  for (let i = 0; i < islNodes.length; i++) {
    const iw = Math.max(8, islNodes[i].islandHalfW - 28);
    innerPoly.push([islNodes[i].islandX - iw, islNodes[i].y]);
  }
  for (let i = islNodes.length - 1; i >= 0; i--) {
    const iw = Math.max(8, islNodes[i].islandHalfW - 28);
    innerPoly.push([islNodes[i].islandX + iw, islNodes[i].y]);
  }
  tracePoints(ctx, innerPoly);
  ctx.fillStyle = landPat || pal.cliffMid;
  ctx.fill();
  ctx.fillStyle = pal.mesaTint;
  ctx.fill();
  ctx.strokeStyle = pal.cliffRimHl;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
}

export function drawCorridorWorld(ctx, corridor, camX, camY, viewW, viewH, landPat, time = 0, {
  isNight = false,
  playerPlane = 1,
  nearWall = false,
  speedMult = 1.0,
  inBreakoutBasin = false
} = {}) {
  if (!ctx || !corridor || !corridor.spine || corridor.spine.length < 2) return;
  const spine = corridor.spine;
  const viewHalfH = viewH * 0.72 + 520;
  const minY = camY - viewHalfH;
  const maxY = camY + viewHalfH;

  // Spine is ordered from startY (positive/south) down to endY (negative/north)
  const iStart = Math.max(0, Math.floor((corridor.startY - maxY) / corridor.stepY) - 2);
  const iEnd = Math.min(spine.length - 1, Math.ceil((corridor.startY - minY) / corridor.stepY) + 2);
  if (iEnd <= iStart) return;

  const pal = sampleCorridorVisualPalette(corridor, camY, isNight);
  const surfPulse = 0.5 + 0.5 * Math.sin(time * 2.4);

  // 1. Subtle Dashed South-to-North Channel Centerline Shipping Guide & Zone Transition Chevrons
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

  // Sector transition water markers (Oil Rig Approach -> Canyon Narrows -> Zagros Gorge -> Breakout Basin)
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

      // Draw forward directional chevrons at each zone gate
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

    // 2a. Deep directional canyon cliff shadow cast onto Level 1's rolling water
    traceEdge(ctx, spine, iStart, iEnd, side, side < 0 ? -38 : -16);
    ctx.strokeStyle = pal.shadow;
    ctx.lineWidth = side < 0 ? 78 : 48;
    ctx.stroke();

    // 2b. Shallow reef shoal & animated breaking coastal surf hugging rock base
    traceEdge(ctx, spine, iStart, iEnd, side, 0);
    ctx.strokeStyle = pal.reef;
    ctx.lineWidth = 54 + surfPulse * 5;
    ctx.stroke();

    ctx.strokeStyle = pal.foam;
    ctx.lineWidth = 20 + surfPulse * 3.5;
    ctx.stroke();

    // 2c. Steep lower cliff face (smoothly zone-colored!)
    const lowerPoly = buildSideWallPoly(spine, iStart, iEnd, side, 0);
    tracePoints(ctx, lowerPoly);
    ctx.fillStyle = pal.cliffLower;
    ctx.fill();
    ctx.strokeStyle = pal.cliffStroke;
    ctx.lineWidth = 5;
    ctx.stroke();

    // 2d. Mid rock terrace strata (+28px outward) blending fBm texture + zone rock shade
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

    // 2e. Upper Mesa Plateau Top (+64px outward) with pre-baked fBm topographic texture + smooth zone tint!
    const topPoly = buildSideWallPoly(spine, iStart, iEnd, side, 64);
    tracePoints(ctx, topPoly);
    ctx.fillStyle = landPat || pal.cliffMid;
    ctx.fill();
    ctx.fillStyle = pal.mesaTint;
    ctx.fill();
    ctx.strokeStyle = pal.cliffRimHl;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // 2f. Altitude-Aware Tactical Edge Readability:
    //  - Hard Deck: glowing amber-red danger glint along cliff edge when flying close!
    //  - Angels 20: soft dashed outer sky-corridor line showing the +290px rim-overhang zone!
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

  // 3. Mid-Canyon Split-Island Rock Pillars (split into contiguous island segments so Z2 & Z3 islands render cleanly!)
  let curIsland = [];
  for (let i = iStart; i <= iEnd; i++) {
    if (spine[i].islandHalfW > 10) {
      curIsland.push(spine[i]);
    } else if (curIsland.length > 0) {
      drawSplitIsland(ctx, curIsland, landPat, pal, surfPulse);
      curIsland = [];
    }
  }
  if (curIsland.length > 0) {
    drawSplitIsland(ctx, curIsland, landPat, pal, surfPulse);
  }

  // 4. Procedural Offshore Oil Platforms & Cliff-Top Rim Radars
  const viewDiag = Math.hypot(viewW, viewH) * 0.72 + 300;
  for (let i = 0; i < corridor.oilRigs.length; i++) {
    const rig = corridor.oilRigs[i];
    if (Math.hypot(rig.x - camX, rig.y - camY) > viewDiag) continue;
    drawOilRigProp(ctx, rig, time, isNight, pal);
  }
  for (let i = 0; i < corridor.rimRadars.length; i++) {
    const rad = corridor.rimRadars[i];
    if (Math.hypot(rad.x - camX, rad.y - camY) > viewDiag) continue;
    drawRimRadarProp(ctx, rad, time, isNight);
  }
}
