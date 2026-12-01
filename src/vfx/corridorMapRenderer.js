// ============================================================
// PROCEDURAL LINEAR CANYON / STRAIT TOP-DOWN RENDERER
// ============================================================
// Renders the seeded South-to-North Strait of Hormuz Canyon with:
//  - Deep directional cliff shadows cast onto turquoise Persian Gulf water
//  - 3-tier terraced sandstone cliff faces + mesa plateau rims
//  - Mid-canyon rocky split-island pillar with foaming surf halo
//  - Procedural flare-lit offshore oil platforms & cliff-top radar domes
//  - Altitude-aware wall proximity highlight (Hard Deck) & sky-rim guide (Angels 20)

function buildSideWallPoly(spine, iStart, iEnd, side, extraOutPx = 0) {
  const pts = [];
  for (let i = iStart; i <= iEnd; i++) {
    const n = spine[i];
    const x = side < 0 ? (n.leftX - extraOutPx) : (n.rightX + extraOutPx);
    pts.push([x, n.y]);
  }
  const farX = side < 0 ? -9000 : 9000;
  pts.push([farX, spine[iEnd].y - 800]);
  pts.push([farX, spine[iStart].y + 800]);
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

function drawOilRigProp(ctx, rig, time, isNight) {
  ctx.save();
  ctx.translate(rig.x, rig.y);

  const pulse = 0.5 + 0.5 * Math.sin(time * 2.1 + rig.y * 0.01);
  ctx.strokeStyle = isNight
    ? `rgba(56, 189, 248, ${(0.20 + 0.08 * pulse).toFixed(2)})`
    : `rgba(240, 253, 250, ${(0.36 + 0.14 * pulse).toFixed(2)})`;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, rig.r + 10 + pulse * 5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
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

  // Flickering gas-flare boom
  const fx = -70;
  const fy = rig.flareSide * 34;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-38, rig.flareSide * 18);
  ctx.lineTo(fx, fy);
  ctx.stroke();

  const flicker = 0.78 + 0.22 * Math.sin(time * 24 + rig.y);
  const flareR = (isNight ? 34 : 24) * flicker;
  const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, flareR);
  fg.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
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
  ctx.strokeStyle = 'rgba(248, 113, 113, 0.65)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(42, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawCorridorWorld(ctx, corridor, camX, camY, viewW, viewH, landPat, time = 0, {
  isNight = false,
  playerPlane = 1,
  nearWall = false
} = {}) {
  if (!ctx || !corridor || !corridor.spine || corridor.spine.length < 2) return;
  const spine = corridor.spine;
  const viewHalfH = viewH * 0.72 + 480;
  const minY = camY - viewHalfH;
  const maxY = camY + viewHalfH;

  // Spine is ordered from startY (positive/south) down to endY (negative/north)
  const iStart = Math.max(0, Math.floor((corridor.startY - maxY) / corridor.stepY) - 2);
  const iEnd = Math.min(spine.length - 1, Math.ceil((corridor.startY - minY) / corridor.stepY) + 2);
  if (iEnd <= iStart) return;

  // 1. Subtle Dashed South-to-North Channel Centerline Shipping Guide on the Water
  ctx.save();
  ctx.strokeStyle = isNight ? 'rgba(56, 189, 248, 0.16)' : 'rgba(224, 242, 254, 0.22)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([22, 24]);
  ctx.lineDashOffset = time * 20;
  ctx.beginPath();
  for (let i = iStart; i <= iEnd; i++) {
    const n = spine[i];
    if (i === iStart) ctx.moveTo(n.cx, n.y);
    else ctx.lineTo(n.cx, n.y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Sector transition water markers (Oil Rig Approach -> Canyon Narrows -> Gorge S-Turn -> Breakout)
  const sectorLabels = {
    1: 'SECTOR 1 • OIL RIG APPROACH',
    2: 'SECTOR 2 • CANYON NARROWS (HARD DECK WALLS!)',
    3: 'SECTOR 3 • ZAGROS GORGE S-TURN',
    4: 'SECTOR 4 • GULF OF OMAN BREAKOUT'
  };
  for (let i = Math.max(1, iStart); i <= iEnd; i++) {
    if (spine[i].sectorIdx !== spine[i - 1].sectorIdx && sectorLabels[spine[i].sectorIdx]) {
      const n = spine[i];
      ctx.strokeStyle = isNight ? 'rgba(251, 191, 36, 0.26)' : 'rgba(254, 240, 138, 0.34)';
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(n.leftX + 24, n.y);
      ctx.lineTo(n.rightX - 24, n.y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '900 13px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = isNight ? 'rgba(253, 224, 71, 0.65)' : 'rgba(254, 243, 199, 0.78)';
      ctx.fillText(sectorLabels[n.sectorIdx], n.cx, n.y - 12);
    }
  }
  ctx.restore();

  // 2. Left & Right Terraced Sandstone Canyon Cliff Walls!
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 2a. Deep canyon cliff shadow cast onto the water along the shaded wall base
    traceEdge(ctx, spine, iStart, iEnd, side, side < 0 ? -36 : -14);
    ctx.strokeStyle = isNight ? 'rgba(2, 6, 23, 0.55)' : 'rgba(4, 24, 38, 0.42)';
    ctx.lineWidth = side < 0 ? 74 : 44;
    ctx.stroke();

    // 2b. Shallow turquoise reef shoal & breaking white coastal surf hugging rock base
    traceEdge(ctx, spine, iStart, iEnd, side, 0);
    ctx.strokeStyle = isNight ? 'rgba(14, 116, 144, 0.26)' : 'rgba(20, 184, 166, 0.40)';
    ctx.lineWidth = 54;
    ctx.stroke();

    ctx.strokeStyle = isNight ? 'rgba(186, 230, 253, 0.18)' : 'rgba(240, 253, 250, 0.52)';
    ctx.lineWidth = 22;
    ctx.stroke();

    // 2c. Steep lower sandstone cliff wall (dark ochre / burnt sienna rock face!)
    const lowerPoly = buildSideWallPoly(spine, iStart, iEnd, side, 0);
    tracePoints(ctx, lowerPoly);
    ctx.fillStyle = isNight ? '#241815' : '#8a5534';
    ctx.fill();
    ctx.strokeStyle = isNight ? '#3f2820' : '#5e351d';
    ctx.lineWidth = 5;
    ctx.stroke();

    // 2d. Mid rock terrace strata stepping outward +28px
    const midPoly = buildSideWallPoly(spine, iStart, iEnd, side, 28);
    tracePoints(ctx, midPoly);
    ctx.fillStyle = isNight ? '#2d201c' : '#ad6e42';
    ctx.fill();
    ctx.strokeStyle = isNight ? 'rgba(251, 191, 36, 0.14)' : 'rgba(254, 215, 170, 0.36)';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // 2e. Upper Mesa Plateau Top (+64px outward) with pre-baked fBm Persian sandstone biome!
    const topPoly = buildSideWallPoly(spine, iStart, iEnd, side, 64);
    tracePoints(ctx, topPoly);
    ctx.fillStyle = landPat || (isNight ? '#1f1814' : '#c69560');
    ctx.fill();
    ctx.strokeStyle = isNight ? 'rgba(251, 191, 36, 0.20)' : 'rgba(254, 243, 199, 0.45)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // 2f. Altitude-Aware Tactical Edge Readability:
    //  - Hard Deck: glowing amber-red danger glint along cliff edge when flying close!
    //  - Angels 20: soft dashed outer sky-corridor line showing the +290px rim-overhang zone!
    if (playerPlane === 0) {
      const pulse = nearWall ? (0.55 + 0.45 * Math.sin(time * 16)) : 0.24;
      traceEdge(ctx, spine, iStart, iEnd, side, 2);
      ctx.strokeStyle = nearWall
        ? `rgba(251, 113, 133, ${pulse.toFixed(2)})`
        : 'rgba(251, 191, 36, 0.22)';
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

  // 3. Mid-Canyon Split-Island Rock Pillar (Sector 2)
  const islNodes = [];
  for (let i = iStart; i <= iEnd; i++) {
    if (spine[i].islandHalfW > 10) islNodes.push(spine[i]);
  }
  if (islNodes.length >= 2) {
    const islPoly = [];
    for (let i = 0; i < islNodes.length; i++) islPoly.push([islNodes[i].islandX - islNodes[i].islandHalfW, islNodes[i].y]);
    for (let i = islNodes.length - 1; i >= 0; i--) islPoly.push([islNodes[i].islandX + islNodes[i].islandHalfW, islNodes[i].y]);

    ctx.save();
    tracePoints(ctx, islPoly);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isNight ? 'rgba(14, 116, 144, 0.28)' : 'rgba(20, 184, 166, 0.42)';
    ctx.lineWidth = 44;
    ctx.stroke();
    ctx.strokeStyle = isNight ? 'rgba(186, 230, 253, 0.22)' : 'rgba(240, 253, 250, 0.56)';
    ctx.lineWidth = 20;
    ctx.stroke();
    ctx.fillStyle = isNight ? '#241815' : '#8a5534';
    ctx.fill();

    // Inner terraced mesa crown on the split island
    const innerPoly = [];
    for (let i = 0; i < islNodes.length; i++) {
      const iw = Math.max(8, islNodes[i].islandHalfW - 24);
      innerPoly.push([islNodes[i].islandX - iw, islNodes[i].y]);
    }
    for (let i = islNodes.length - 1; i >= 0; i--) {
      const iw = Math.max(8, islNodes[i].islandHalfW - 24);
      innerPoly.push([islNodes[i].islandX + iw, islNodes[i].y]);
    }
    tracePoints(ctx, innerPoly);
    ctx.fillStyle = landPat || (isNight ? '#1f1814' : '#c69560');
    ctx.fill();
    ctx.strokeStyle = isNight ? 'rgba(251, 191, 36, 0.22)' : 'rgba(254, 243, 199, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // 4. Procedural Offshore Oil Platforms & Cliff-Top Rim Radars
  const viewDiag = Math.hypot(viewW, viewH) * 0.72 + 280;
  for (let i = 0; i < corridor.oilRigs.length; i++) {
    const rig = corridor.oilRigs[i];
    if (Math.hypot(rig.x - camX, rig.y - camY) > viewDiag) continue;
    drawOilRigProp(ctx, rig, time, isNight);
  }
  for (let i = 0; i < corridor.rimRadars.length; i++) {
    const rad = corridor.rimRadars[i];
    if (Math.hypot(rad.x - camX, rad.y - camY) > viewDiag) continue;
    drawRimRadarProp(ctx, rad, time, isNight);
  }
}
