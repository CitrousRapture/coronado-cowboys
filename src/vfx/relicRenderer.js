/**
 * Bespoke Naval-Aviation & Sci-Fi Relic Power VFX Renderer for Arcade Mode.
 * Replaces primitive circles/rectangles/lines with layered procedural military-avionics visuals.
 */

/**
 * Generates a deterministic jagged multi-segment polyline for Tesla/CIWS/Execute arcs.
 * @param {number} x1
 * @param {number} y1
 * @param {number} x2
 * @param {number} y2
 * @param {number} [segments=5]
 * @param {number} [jitter=16]
 * @param {number} [seed=0]
 * @returns {Array<{x:number,y:number}>}
 */
export function buildLightningPolyline(x1, y1, x2, y2, segments = 5, jitter = 16, seed = 0) {
  const n = Math.max(2, Math.floor(segments));
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const pts = [{ x: x1, y: y1 }];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const envelope = Math.sin(t * Math.PI);
    const wave = Math.sin(seed * 19.3 + i * 7.13) * 0.65 + Math.cos(seed * 11.7 - i * 4.91) * 0.35;
    const off = wave * jitter * envelope;
    pts.push({
      x: x1 + dx * t + nx * off,
      y: y1 + dy * t + ny * off
    });
  }
  pts.push({ x: x2, y: y2 });
  return pts;
}

/**
 * Draws a beveled hexagonal Buran ceramic heat-shield armor tile.
 */
function drawHeatShieldTile(ctx, isSubspace) {
  if (isSubspace) {
    // Faceted Crystalline Subspace Prism Node
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#0ea5e9';
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(9, -3);
    ctx.lineTo(6, 11);
    ctx.lineTo(-6, 11);
    ctx.lineTo(-9, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner bright crystal facet
    ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(5, -2);
    ctx.lineTo(0, 5);
    ctx.lineTo(-5, -2);
    ctx.closePath();
    ctx.fill();
    return;
  }

  // Beveled Ceramic Buran Orbital Heat-Shield Tile with glowing ablative leading edge
  ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
  ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#0f2f2b';
  ctx.strokeStyle = '#6ee7b7';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-5, -12);
  ctx.lineTo(5, -12);
  ctx.lineTo(9, -5);
  ctx.lineTo(9, 5);
  ctx.lineTo(5, 12);
  ctx.lineTo(-5, 12);
  ctx.lineTo(-9, 5);
  ctx.lineTo(-9, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner ceramic panel seam & thermal sheen
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.moveTo(-3.5, -8.5);
  ctx.lineTo(3.5, -8.5);
  ctx.lineTo(5.5, 0);
  ctx.lineTo(3.5, 8.5);
  ctx.lineTo(-3.5, 8.5);
  ctx.lineTo(-5.5, 0);
  ctx.closePath();
  ctx.fill();

  // Glowing hot ablative leading edge (faces outward along +X in orbital local frame)
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(6.5, -9);
  ctx.lineTo(9.5, -4);
  ctx.lineTo(9.5, 4);
  ctx.lineTo(6.5, 9);
  ctx.stroke();

  // Rivet dots
  ctx.fillStyle = '#ecfdf5';
  ctx.fillRect(-3.5, -6, 1.5, 1.5);
  ctx.fillRect(-3.5, 4.5, 1.5, 1.5);
}

/**
 * Draws a miniature twin-tail stealth ASW Hunter UAV drone.
 */
function drawAswHunterDrone(ctx, time, heading) {
  ctx.save();
  ctx.rotate(heading + Math.PI / 2);

  // Pulsing forward acoustic sonar ping arc
  const ping = (time * 1.4) % 1;
  ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - ping) * 0.7})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, -10, 8 + ping * 22, -Math.PI * 0.78, -Math.PI * 0.22);
  ctx.stroke();

  // Tiny cyan micro-turbine exhaust plume
  const flk = 6 + Math.sin(time * 42) * 2.2;
  ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
  ctx.beginPath();
  ctx.moveTo(-2.5, 11); ctx.lineTo(2.5, 11); ctx.lineTo(0, 11 + flk); ctx.closePath();
  ctx.fill();

  // Swept delta stealth UAV airframe
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#6ee7b7';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(4, -3);
  ctx.lineTo(15, 5);
  ctx.lineTo(13, 8);
  ctx.lineTo(4, 5);
  ctx.lineTo(3, 11);
  ctx.lineTo(-3, 11);
  ctx.lineTo(-4, 5);
  ctx.lineTo(-13, 8);
  ctx.lineTo(-15, 5);
  ctx.lineTo(-4, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing emerald sensor dome + wingtip nav strobes
  ctx.fillStyle = '#34d399';
  ctx.beginPath(); ctx.ellipse(0, -4, 2.2, 4.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(-13.5, 5.5, 2, 2);
  ctx.fillRect(11.5, 5.5, 2, 2);
  ctx.restore();
}

/**
 * Draws a holographic aircraft projection (using the player's actual sprite when available).
 */
function drawHoloAircraft(ctx, x, y, heading, playerSprite, primaryCol, strokeCol, alpha, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((heading || -Math.PI / 2) + Math.PI / 2);

  // Subtle holographic containment ring
  ctx.strokeStyle = strokeCol;
  ctx.globalAlpha = alpha * 0.45;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);

  // Render player aircraft sprite or crisp fighter silhouette
  ctx.globalAlpha = alpha;
  if (playerSprite && playerSprite.complete && playerSprite.naturalWidth > 0) {
    ctx.save();
    ctx.shadowColor = strokeCol;
    ctx.shadowBlur = 12;
    ctx.drawImage(playerSprite, -24, -26, 48, 52);
    ctx.restore();
  } else {
    ctx.fillStyle = primaryCol;
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(5, -6); ctx.lineTo(18, 6); ctx.lineTo(15, 11);
    ctx.lineTo(5, 8); ctx.lineTo(8, 16); ctx.lineTo(2, 14); ctx.lineTo(0, 11);
    ctx.lineTo(-2, 14); ctx.lineTo(-8, 16); ctx.lineTo(-5, 8); ctx.lineTo(-15, 11);
    ctx.lineTo(-18, 6); ctx.lineTo(-5, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Animated holographic scanline sweeps across the projection
  ctx.globalAlpha = alpha * 0.65;
  ctx.fillStyle = strokeCol;
  const scanOff = ((time * 48) % 10) - 5;
  for (let sy = -18 + scanOff; sy <= 18; sy += 7) {
    ctx.fillRect(-16, sy, 32, 1.2);
  }
  ctx.restore();
}

/**
 * Main renderer for all 14 active Boss Relic VFX systems in world space.
 */
export function renderRelicPowersWorld({
  ctx,
  state,
  hasRelicOpt,
  FXCache,
  playerSprite
}) {
  if (!state || !state.relicFx || !state.relicOptSet) return;
  const p = state.player;
  const rfx = state.relicFx;
  const t = state.time || 0;
  ctx.save();

  // 1. JP-5 Plasma Fire Pools (layered billowing FXCache firePuffs + dark scorch + rising embers!)
  for (const fp of rfx.firePools) {
    const a = Math.min(1, fp.life / 0.8);
    const r = fp.radius || 34;
    const seed = (fp.x * 0.07 + fp.y * 0.11);
    ctx.save();
    ctx.translate(fp.x, fp.y);

    // Charred JP-5 fuel scorch underglow
    const poolG = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
    poolG.addColorStop(0, `rgba(254, 240, 138, ${0.42 * a})`);
    poolG.addColorStop(0.45, `rgba(234, 88, 12, ${0.38 * a})`);
    poolG.addColorStop(0.8, `rgba(124, 45, 18, ${0.22 * a})`);
    poolG.addColorStop(1, 'rgba(124, 45, 18, 0)');
    ctx.fillStyle = poolG;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();

    // Layered billowing organic flame puffs using pre-baked fBm fire textures
    if (FXCache && FXCache.firePuffs && FXCache.firePuffs.length) {
      for (let k = 0; k < 3; k++) {
        const ang = seed + k * 2.1 + t * (k % 2 === 0 ? 1.4 : -1.1);
        const ox = Math.cos(ang) * r * 0.24;
        const oy = Math.sin(ang) * r * 0.24;
        const puff = FXCache.firePuffs[(Math.abs(Math.floor(seed)) + k) % FXCache.firePuffs.length];
        const sz = r * (1.25 - k * 0.14);
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(ang * 0.7);
        ctx.globalAlpha = (0.72 - k * 0.12) * a;
        ctx.drawImage(puff, -sz * 0.5, -sz * 0.5, sz, sz);
        ctx.restore();
      }
    }

    // Flickering ember sparks rising off the burning slick
    ctx.globalAlpha = 0.85 * a;
    for (let e = 0; e < 4; e++) {
      const ea = seed * 3 + e * 1.57 + t * 2.4;
      const er = r * (0.25 + ((t * 0.9 + e * 0.37) % 0.65));
      ctx.fillStyle = e % 2 === 0 ? '#fef08a' : '#fb923c';
      ctx.beginPath();
      ctx.arc(Math.cos(ea) * er, Math.sin(ea) * er, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. EMP Chaff Clouds (shimmering metallic radar-foil strips + frequency jammer rings + micro-arcs)
  for (const c of rfx.chaff) {
    const a = Math.min(1, c.life / 0.8);
    const r = c.radius || 80;
    const seed = c.x * 0.05 + c.y * 0.07;
    ctx.save();
    ctx.translate(c.x, c.y);

    // Ionized EMP fog core
    const empG = ctx.createRadialGradient(0, 0, 4, 0, 0, r);
    empG.addColorStop(0, `rgba(125, 211, 252, ${0.26 * a})`);
    empG.addColorStop(0.65, `rgba(14, 165, 233, ${0.14 * a})`);
    empG.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = empG;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();

    // Counter-rotating RF jammer arcs
    ctx.strokeStyle = `rgba(125, 211, 252, ${0.58 * a})`;
    ctx.lineWidth = 1.6;
    ctx.save();
    ctx.rotate(t * 1.4 + seed);
    ctx.setLineDash([12, 10]);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.rotate(-t * 2.1 - seed);
    ctx.setLineDash([6, 12]);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.setLineDash([]);

    // Tumbling metallic dipole foil chaff glints
    for (let f = 0; f < 10; f++) {
      const fa = seed + f * 0.628 + t * (0.5 + (f % 3) * 0.25);
      const fr = r * (0.2 + ((f * 0.17) % 0.68));
      const fx = Math.cos(fa) * fr;
      const fy = Math.sin(fa) * fr;
      const glint = 0.45 + 0.55 * Math.abs(Math.sin(t * 9 + f * 2.1));
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(t * 4 + f);
      ctx.fillStyle = f % 3 === 0 ? `rgba(224, 242, 254, ${glint * a})` : `rgba(56, 189, 248, ${glint * a})`;
      ctx.fillRect(-4, -1.1, 8, 2.2);
      ctx.restore();
    }
    ctx.restore();
  }

  // 3. Gravity Wells / Mini Black Holes (swirling accretion spiral arms + lensing halo + singularity core)
  for (const w of rfx.wells) {
    const r = w.radius || 110;
    const col = w.color || '#34d399';
    const pulse = 0.92 + Math.sin(t * 10) * 0.08;
    ctx.save();
    ctx.translate(w.x, w.y);

    // Outer gravitational lensing ring
    const lensG = ctx.createRadialGradient(0, 0, 14, 0, 0, r);
    lensG.addColorStop(0, 'rgba(2, 6, 23, 0.92)');
    lensG.addColorStop(0.28, 'rgba(6, 78, 59, 0.45)');
    lensG.addColorStop(0.65, 'rgba(52, 211, 153, 0.16)');
    lensG.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = lensG;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();

    // 4 swirling spiral accretion disk arms
    ctx.save();
    ctx.rotate(t * 2.8);
    for (let arm = 0; arm < 4; arm++) {
      ctx.save();
      ctx.rotate((arm * Math.PI) / 2);
      ctx.strokeStyle = arm % 2 === 0 ? col : '#e879f9';
      ctx.globalAlpha = 0.62;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let s = 0; s <= 12; s++) {
        const frac = s / 12;
        const sa = frac * 2.3;
        const sr = 18 + frac * (r * 0.78);
        const sx = Math.cos(sa) * sr;
        const sy = Math.sin(sa) * sr;
        if (s === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Glowing photon ring + dark event horizon
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, 21 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath(); ctx.arc(0, 0, 17 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 4. Cherenkov Radiation Aura (Naval-reactor blue glow + counter-rotating segmented containment rings + sparks!)
  if (hasRelicOpt('nuke_wake')) {
    const pulse = 0.96 + Math.sin(t * 6.5) * 0.04;
    const rad = 175 * pulse;
    ctx.save();
    ctx.translate(p.x, p.y);

    // Authentic Cherenkov radial energy falloff (clear center around jet -> bright blue shock shell!)
    const chG = ctx.createRadialGradient(0, 0, 28, 0, 0, rad);
    chG.addColorStop(0, 'rgba(14, 165, 233, 0.01)');
    chG.addColorStop(0.55, 'rgba(56, 189, 248, 0.06)');
    chG.addColorStop(0.86, 'rgba(56, 189, 248, 0.19)');
    chG.addColorStop(0.97, 'rgba(186, 230, 253, 0.34)');
    chG.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = chG;
    ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();

    // Outer segmented reactor containment arcs (slow clockwise spin)
    ctx.save();
    ctx.rotate(t * 0.65);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.72)';
    ctx.lineWidth = 2.4;
    for (let s = 0; s < 3; s++) {
      const a0 = (s * Math.PI * 2) / 3 + 0.14;
      const a1 = a0 + 1.55;
      ctx.beginPath(); ctx.arc(0, 0, rad - 2, a0, a1); ctx.stroke();
    }
    // Precision telemetry tick marks along outer rim
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 24; k++) {
      const ka = (k * Math.PI * 2) / 24;
      const rIn = k % 4 === 0 ? rad - 10 : rad - 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ka) * rIn, Math.sin(ka) * rIn);
      ctx.lineTo(Math.cos(ka) * (rad - 1), Math.sin(ka) * (rad - 1));
      ctx.stroke();
    }
    ctx.restore();

    // Inner counter-rotating ionized flux ring
    ctx.save();
    ctx.rotate(-t * 1.15);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([16, 14]);
    ctx.beginPath(); ctx.arc(0, 0, rad * 0.72, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Ionized Cherenkov scintillation particles orbiting inside field
    for (let sp = 0; sp < 10; sp++) {
      const sa = t * (0.9 + (sp % 3) * 0.35) + sp * 0.628;
      const sr = rad * (0.45 + 0.48 * Math.abs(Math.sin(t * 1.5 + sp * 1.9)));
      const alphaSp = 0.45 + 0.55 * Math.sin(t * 8 + sp * 2.3);
      ctx.fillStyle = sp % 2 === 0 ? `rgba(224, 242, 254, ${alphaSp})` : `rgba(56, 189, 248, ${alphaSp})`;
      ctx.beginPath();
      ctx.arc(Math.cos(sa) * sr, Math.sin(sa) * sr, sp % 3 === 0 ? 2.4 : 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 5. Hover Shield Bubble (Faceted Hex Plasma Dome) & Silent Ambush Cloak (Optical Stealth Shimmer)
  if (hasRelicOpt('wing_cushions') && rfx.hoverShield > 0) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const shR = 40;
    const shG = ctx.createRadialGradient(-8, -10, 4, 0, 0, shR);
    shG.addColorStop(0, 'rgba(224, 242, 254, 0.08)');
    shG.addColorStop(0.7, 'rgba(34, 211, 238, 0.14)');
    shG.addColorStop(1, 'rgba(34, 211, 238, 0.42)');
    ctx.fillStyle = shG;
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.88)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let h = 0; h < 6; h++) {
      const ha = t * 0.8 + (h * Math.PI) / 3;
      const hx = Math.cos(ha) * shR;
      const hy = Math.sin(ha) * shR;
      if (h === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing hexagonal vertex capacitors
    ctx.fillStyle = '#e0f2fe';
    for (let h = 0; h < 6; h++) {
      const ha = t * 0.8 + (h * Math.PI) / 3;
      ctx.beginPath();
      ctx.arc(Math.cos(ha) * shR, Math.sin(ha) * shR, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (rfx.stealthReady) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(t * 1.4);
    const stPulse = 0.55 + 0.45 * Math.sin(t * 7);
    ctx.strokeStyle = `rgba(192, 132, 252, ${0.78 * stPulse})`;
    ctx.lineWidth = 2.0;
    for (let b = 0; b < 4; b++) {
      const ba = (b * Math.PI) / 2;
      ctx.beginPath(); ctx.arc(0, 0, 44, ba - 0.34, ba + 0.34); ctx.stroke();
    }
    ctx.restore();
  }

  // 6. Orbiting Heat-Shield Tiles / Subspace Prism Nodes (Beveled ceramic armor tiles + slipstream trails!)
  const isSubspace = hasRelicOpt('subspace_dome');
  const orbCount = hasRelicOpt('orbit_tiles') ? 4 : (isSubspace ? 3 : 0);
  if (orbCount > 0) {
    const orbR = 64;
    const spd = 3.1;
    // Subtle orbital track guide
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.strokeStyle = isSubspace ? 'rgba(56, 189, 248, 0.24)' : 'rgba(52, 211, 153, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath(); ctx.arc(0, 0, orbR, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    for (let oi = 0; oi < orbCount; oi++) {
      const ang = t * spd + (Math.PI * 2 * oi) / orbCount;
      // Glowing curved slipstream wake arc behind each orbiting plate
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.strokeStyle = isSubspace ? 'rgba(56, 189, 248, 0.45)' : 'rgba(251, 191, 36, 0.45)';
      ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.arc(0, 0, orbR, ang - 0.48, ang - 0.06); ctx.stroke();
      ctx.restore();

      const ox = p.x + Math.cos(ang) * orbR;
      const oy = p.y + Math.sin(ang) * orbR;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(ang);
      drawHeatShieldTile(ctx, isSubspace);
      ctx.restore();
    }
  }

  // 7. Twin Jet-Wash Cyclones (Spinning vortex turbines + curved fiery wake ribbons!)
  if (hasRelicOpt('flame_orbit')) {
    const cycR = 76;
    for (let ci = 0; ci < 2; ci++) {
      const ang = -t * 4.4 + ci * Math.PI;
      const cx = p.x + Math.cos(ang) * cycR;
      const cy = p.y + Math.sin(ang) * cycR;

      // Trailing curved fire ribbon
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.50)';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, cycR, ang + 0.05, ang + 0.62); ctx.stroke();
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, cycR, ang + 0.05, ang + 0.38); ctx.stroke();
      ctx.restore();

      // Spinning vortex cyclone core
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-t * 14 + ci);
      const vg = ctx.createRadialGradient(0, 0, 2, 0, 0, 18);
      vg.addColorStop(0, '#fef9c3');
      vg.addColorStop(0.45, 'rgba(251, 146, 60, 0.85)');
      vg.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = vg;
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.0;
      for (let b = 0; b < 3; b++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.moveTo(3, 0);
        ctx.quadraticCurveTo(10, -8, 14, 3);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 8. Autonomous ASW Hunter Drone (Miniature twin-tail stealth UAV + sonar arc!)
  if (hasRelicOpt('torpedo_drone')) {
    const dAng = rfx.droneAngle || 0;
    const dx = p.x + Math.cos(dAng) * 86;
    const dy = p.y + Math.sin(dAng) * 86;
    ctx.save();
    ctx.translate(dx, dy);
    drawAswHunterDrone(ctx, t, dAng + Math.PI * 0.5);
    ctx.restore();
  }

  // 9. Holographic Phantom Decoys (Hologram scanline projection of player aircraft!)
  for (const d of rfx.decoys) {
    drawHoloAircraft(ctx, d.x, d.y, d.heading, playerSprite, 'rgba(192, 132, 252, 0.55)', '#e879f9', 0.72, t);
  }

  // 10. Tachyon Time-Echo Clone (Chromatic cyan/magenta ghost-echo projection!)
  if (hasRelicOpt('tachyon_echo') && rfx.trailHist.length > 8) {
    const g = rfx.trailHist[0];
    drawHoloAircraft(ctx, g.x, g.y, g.heading, playerSprite, 'rgba(34, 211, 238, 0.42)', '#22d3ee', 0.62, t + 1.2);
  }

  // 11. Prismatic Beam Link (Harmonic braided emerald plasma filaments + emitter nodes)
  if (hasRelicOpt('mirror_beam')) {
    const wmN = Math.max(1, Math.min(2, p.weapons.wingman || 0));
    const fwd = p.heading || -Math.PI / 2;
    const rx = -Math.sin(fwd), ry = Math.cos(fwd);
    for (let wi = 0; wi < wmN; wi++) {
      const side = wi === 0 ? -1 : 1;
      const ax = p.x + rx * side * 95 - Math.cos(fwd) * 28;
      const ay = p.y + ry * side * 95 - Math.sin(fwd) * 28;
      const pts = buildLightningPolyline(p.x, p.y, ax, ay, 6, 7, t * 8 + wi * 3);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.strokeStyle = '#6ee7b7';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.fillStyle = '#a7f3d0';
      ctx.beginPath(); ctx.arc(ax, ay, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // 12. Overlord Omega Laser Beam (Layered bloom + nose starburst + crackling plasma coil)
  if (rfx.omegaBeamTimer > 0) {
    const fwd = p.heading || -Math.PI / 2;
    const bx2 = p.x + Math.cos(fwd) * 560;
    const by2 = p.y + Math.sin(fwd) * 560;
    const pulse = 0.85 + 0.15 * Math.sin(t * 48);
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.38 * pulse})`;
    ctx.lineWidth = 34 * pulse;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(bx2, by2); ctx.stroke();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)';
    ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(bx2, by2); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(bx2, by2); ctx.stroke();
    // Nose muzzle flare starburst
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath(); ctx.arc(p.x + Math.cos(fwd) * 20, p.y + Math.sin(fwd) * 20, 14 * pulse, 0, Math.PI * 2); ctx.fill();
  }

  // 13. Orbital Railbeam Strikes (Targeting reticle + ground crater bloom + vertical orbital lance)
  for (const bm of rfx.beams) {
    const a = Math.max(0, bm.life / bm.maxLife);
    // Ground impact reticle & scorch ring
    ctx.strokeStyle = `rgba(253, 224, 71, ${0.8 * a})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(bm.x, bm.y, 34 * (1.2 - a * 0.4), 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = `rgba(254, 240, 138, ${0.35 * a})`;
    ctx.beginPath(); ctx.arc(bm.x, bm.y, 26 * a, 0, Math.PI * 2); ctx.fill();

    // Vertical orbital railgun beam
    ctx.strokeStyle = `rgba(249, 115, 22, ${0.38 * a})`;
    ctx.lineWidth = 36 * a;
    ctx.beginPath(); ctx.moveTo(bm.x, bm.y - 620); ctx.lineTo(bm.x, bm.y); ctx.stroke();
    ctx.strokeStyle = `rgba(253, 224, 71, ${0.82 * a})`;
    ctx.lineWidth = 18 * a;
    ctx.beginPath(); ctx.moveTo(bm.x, bm.y - 620); ctx.lineTo(bm.x, bm.y); ctx.stroke();
    ctx.strokeStyle = `rgba(255, 255, 255, ${a})`;
    ctx.lineWidth = 7 * a;
    ctx.beginPath(); ctx.moveTo(bm.x, bm.y - 620); ctx.lineTo(bm.x, bm.y); ctx.stroke();
  }

  // 14. Tesla Lightning / Ricochet / CIWS / Execute Arcs (Multi-segment jagged bloom bolts!)
  for (let ai = 0; ai < rfx.arcs.length; ai++) {
    const arc = rfx.arcs[ai];
    const col = arc.color || '#38bdf8';
    const pts = buildLightningPolyline(arc.x1, arc.y1, arc.x2, arc.y2, 5, 16, t * 24 + ai * 3.7);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.stroke();

    ctx.globalAlpha = 0.95;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Impact spark node at target
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(arc.x2, arc.y2, 3.5, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
}
