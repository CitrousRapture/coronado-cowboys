// ============================================================
// OCEAN, ATMOSPHERE & TRANSONIC AERO VFX (PURE CANVAS 2D)
// ============================================================
// Node-safe Canvas 2D visual effects module for Level 1 & maritime theaters:
//  - Prandtl-Glauert transonic/supersonic vapor cone + wingtip vortex ribbons
//  - Hard Deck low-altitude jet downwash whitewater wake & spray mist
//  - Batched curved ocean swell arcs & sunlit diamond/oval caustic glints
//  - Level 1 Pacific drifting cloud shadow bands & Angels 20 golden/moonlit shafts

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function hash2D(ix, iy) {
  const s = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Computes Prandtl-Glauert transonic vapor cone intensity parameters.
 * Returns `{ alpha, scale, ringAlpha }` all clamped to `[0, 1]`.
 */
export function computeMachConeIntensity({
  abActive = false,
  superActive = false,
  speedMult = 1.0,
  abTimer = 0
} = {}) {
  const spd = Number.isFinite(speedMult) ? speedMult : 1.0;
  const timer = Number.isFinite(abTimer) ? Math.max(0, abTimer) : 0;

  // Transonic ramp across Hormuz Zone 2 (1.16x) -> Zone 3 (1.34x) -> Zone 4 (1.48x)
  const machFactor = clamp((spd - 1.06) / 0.32, 0, 1);

  // Sharp ignition vapor burst right when afterburner kicks in
  const burstBoost = timer > 0 ? clamp(Math.min(timer / 0.35, 1.0), 0, 1) * 0.32 : 0;

  let rawAlpha = 0;
  let rawScale = 0;
  let rawRing = 0;

  if (superActive) {
    rawAlpha = 0.94;
    rawScale = 1.0;
    rawRing = 0.92;
  } else {
    const abBase = abActive ? 0.68 : 0;
    const machBase = machFactor * 0.78;
    rawAlpha = Math.max(abBase, machBase) + (abActive && machFactor > 0 ? machFactor * 0.16 : 0) + burstBoost;
    rawRing = Math.max(abActive ? 0.64 : 0, machFactor * 0.72) + burstBoost * 1.1;
    if (rawAlpha > 0.01) {
      rawScale = Math.max(
        abActive ? 0.78 : 0,
        0.54 + machFactor * 0.42
      ) + burstBoost * 0.3;
    }
  }

  if (rawAlpha <= 0.01) {
    return { alpha: 0, scale: 0, ringAlpha: 0 };
  }

  return {
    alpha: clamp(rawAlpha, 0, 1),
    scale: clamp(rawScale, 0, 1),
    ringAlpha: clamp(rawRing, 0, 1)
  };
}

/**
 * Computes Hard Deck low-altitude jet downwash water-churn intensity.
 * Only active when flying on Hard Deck (`plane === 0`) directly over water.
 */
export function computeDownwashIntensity({
  plane = 0,
  onWater = true,
  speedMult = 1.0
} = {}) {
  if (plane !== 0 || !onWater) {
    return { active: false, alpha: 0, ringRadius: 0 };
  }
  const spd = clamp(Number.isFinite(speedMult) ? speedMult : 1.0, 0.7, 1.9);
  const alpha = clamp(0.50 + (spd - 1.0) * 0.32, 0.36, 0.90);
  const ringRadius = Math.round((24 + spd * 14) * 10) / 10;
  return { active: true, alpha, ringRadius };
}

function getOceanSwellPalette(theme, isNight, glintColor) {
  if (isNight) {
    if (theme === 'hormuz') {
      return {
        buckets: [
          'rgba(56, 189, 248, 0.05)',
          'rgba(125, 211, 252, 0.09)',
          'rgba(186, 230, 253, 0.14)'
        ],
        glintOuter: 'rgba(125, 211, 252, 0.24)',
        glintCore: 'rgba(224, 242, 254, 0.62)'
      };
    }
    return {
      buckets: [
        'rgba(125, 178, 224, 0.05)',
        'rgba(165, 206, 242, 0.08)',
        'rgba(214, 236, 255, 0.13)'
      ],
      glintOuter: 'rgba(148, 205, 252, 0.24)',
      glintCore: 'rgba(226, 244, 255, 0.62)'
    };
  }

  if (theme === 'hormuz') {
    return {
      buckets: [
        'rgba(45, 212, 191, 0.05)',
        'rgba(94, 234, 212, 0.09)',
        'rgba(153, 246, 228, 0.13)'
      ],
      glintOuter: glintColor || 'rgba(254, 240, 138, 0.28)',
      glintCore: 'rgba(255, 251, 235, 0.64)'
    };
  }

  if (theme === 'pax' || theme === 'coronado') {
    return {
      buckets: [
        'rgba(125, 198, 212, 0.05)',
        'rgba(165, 220, 232, 0.09)',
        'rgba(205, 236, 245, 0.13)'
      ],
      glintOuter: glintColor || 'rgba(254, 235, 200, 0.26)',
      glintCore: 'rgba(255, 251, 235, 0.58)'
    };
  }

  // Default Level 1 sunlit Pacific ('ocean')
  return {
    buckets: [
      'rgba(56, 189, 248, 0.05)',
      'rgba(125, 211, 252, 0.09)',
      'rgba(186, 230, 253, 0.14)'
    ],
    glintOuter: glintColor || 'rgba(255, 251, 235, 0.30)',
    glintCore: 'rgba(255, 253, 242, 0.66)'
  };
}

/**
 * Draws organic curved ocean wave swell arcs batched into 3 alpha buckets plus
 * delicate sunlit diamond/oval caustic glints (zero flat horizontal fillRect bars).
 */
export function drawOceanSwellsAndCaustics(ctx, {
  startX = -640,
  endX = 640,
  startY = -400,
  endY = 400,
  tile = 128,
  time = 0,
  isNight = false,
  theme = 'ocean',
  glintColor = 'rgba(255,251,235,0.45)'
} = {}) {
  if (!ctx) return;
  const step = Math.max(48, Number(tile) || 128);
  if (endX < startX || endY < startY) return;

  const pal = getOceanSwellPalette(theme, isNight, glintColor);

  // Collect curved wave arcs into 3 alpha buckets so each bucket is a single stroke() call
  const arcBuckets = [[], [], []];
  const outerGlints = [];
  const coreGlints = [];

  const driftX = time * 14;
  const driftY = time * 9;

  const ixStart = Math.floor(startX / step);
  const ixEnd = Math.ceil(endX / step);
  const iyStart = Math.floor(startY / step);
  const iyEnd = Math.ceil(endY / step);

  for (let iy = iyStart; iy <= iyEnd; iy++) {
    const baseY = iy * step;
    for (let ix = ixStart; ix <= ixEnd; ix++) {
      const baseX = ix * step;
      const h1 = hash2D(ix, iy);
      const h2 = hash2D(ix + 19, iy - 11);
      const h3 = hash2D(ix - 7, iy + 23);

      // Gentle rolling wave phase
      const wavePhase = time * (1.35 + h2 * 0.75) + h1 * Math.PI * 2;
      const swellPulse = 0.5 + 0.5 * Math.sin(wavePhase);

      // Smooth world-anchored wave arc position with subtle orbital sea drift
      const cx = baseX + h1 * step * 0.86 + Math.sin(wavePhase * 0.65) * 9 + ((driftX * (0.25 + h3 * 0.2)) % step) * 0.15;
      const cy = baseY + h2 * step * 0.86 + Math.cos(wavePhase * 0.5) * 5 + ((driftY * (0.25 + h1 * 0.2)) % step) * 0.15;

      // Only populate ~72% of cells so swells breathe naturally across the sea
      if (h3 > 0.28) {
        const halfLen = 14 + h1 * 18 + swellPulse * 6;
        const archH = 3.2 + h2 * 4.4 + swellPulse * 1.8;
        const tilt = (h3 - 0.5) * 0.34 - 0.10; // gentle diagonal Pacific swell lean
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);

        const x0 = cx - halfLen * cosT;
        const y0 = cy - halfLen * sinT;
        const x1 = cx + halfLen * cosT;
        const y1 = cy + halfLen * sinT;
        // Control point arched slightly perpendicular to the swell chord
        const cpx = cx + sinT * archH;
        const cpy = cy - cosT * archH;

        const bucketIdx = swellPulse > 0.72 ? 2 : (swellPulse > 0.38 ? 1 : 0);
        arcBuckets[bucketIdx].push(x0, y0, cpx, cpy, x1, y1);
      }

      // Delicate sunlit diamond & oval caustic glints (only on peak shimmer waves)
      const shimmer = Math.sin(time * 2.9 + h1 * 21.0 + h2 * 9.0);
      if (shimmer > 0.58) {
        const intensity = (shimmer - 0.58) / 0.42;
        const gx = baseX + h2 * step * 0.9 + Math.cos(time * 1.1 + h1 * 10) * 4;
        const gy = baseY + h3 * step * 0.9 + Math.sin(time * 0.9 + h2 * 10) * 3;
        const rx = 3.4 + intensity * 4.8;
        const ry = 1.6 + intensity * 2.3;
        const angle = (h1 - 0.5) * 0.65 - 0.18;
        const isOval = h3 < 0.45;

        outerGlints.push(gx, gy, rx, ry, angle, isOval ? 1 : 0);

        if (shimmer > 0.78) {
          const coreScale = 0.52 + (shimmer - 0.78) * 1.4;
          coreGlints.push(gx, gy, rx * 0.62 * coreScale, ry * 0.85 * coreScale, angle);
        }
      }
    }
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pass 1: 3 batched curved swell-arc buckets (3 stroke calls total)
  const bucketWidths = [1.4, 2.0, 2.6];
  for (let b = 0; b < 3; b++) {
    const segs = arcBuckets[b];
    if (segs.length === 0) continue;
    ctx.strokeStyle = pal.buckets[b];
    ctx.lineWidth = bucketWidths[b];
    ctx.beginPath();
    for (let i = 0; i < segs.length; i += 6) {
      ctx.moveTo(segs[i], segs[i + 1]);
      ctx.quadraticCurveTo(segs[i + 2], segs[i + 3], segs[i + 4], segs[i + 5]);
    }
    ctx.stroke();
  }

  // Pass 2: Batched outer sunlit diamond / oval caustic glints
  if (outerGlints.length > 0) {
    ctx.fillStyle = pal.glintOuter;
    ctx.beginPath();
    for (let i = 0; i < outerGlints.length; i += 6) {
      const gx = outerGlints[i];
      const gy = outerGlints[i + 1];
      const rx = outerGlints[i + 2];
      const ry = outerGlints[i + 3];
      const ang = outerGlints[i + 4];
      const isOval = outerGlints[i + 5] === 1;
      if (isOval && typeof ctx.ellipse === 'function') {
        ctx.moveTo(gx + Math.cos(ang) * rx, gy + Math.sin(ang) * rx);
        ctx.ellipse(gx, gy, rx, ry, ang, 0, Math.PI * 2);
      } else {
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        ctx.moveTo(gx - rx * ca, gy - rx * sa);
        ctx.lineTo(gx - ry * sa, gy + ry * ca);
        ctx.lineTo(gx + rx * ca, gy + rx * sa);
        ctx.lineTo(gx + ry * sa, gy - ry * ca);
        ctx.closePath();
      }
    }
    ctx.fill();
  }

  // Pass 3: Batched crisp inner 4-point caustic sparkle cores
  if (coreGlints.length > 0) {
    ctx.fillStyle = pal.glintCore;
    ctx.beginPath();
    for (let i = 0; i < coreGlints.length; i += 5) {
      const gx = coreGlints[i];
      const gy = coreGlints[i + 1];
      const rx = coreGlints[i + 2];
      const ry = coreGlints[i + 3];
      const ang = coreGlints[i + 4];
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      ctx.moveTo(gx - rx * ca, gy - rx * sa);
      ctx.lineTo(gx - ry * sa, gy + ry * ca);
      ctx.lineTo(gx + rx * ca, gy + rx * sa);
      ctx.lineTo(gx + ry * sa, gy - ry * ca);
      ctx.closePath();
    }
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws sweeping translucent Pacific cloud shadow bands drifting over the sunlit ocean
 * plus subtle diagonal golden-hour sun-shaft sheen at Angels 20 (or cool moonlit silver
 * haze during Night Ops). Active for Level 1 (`theme === 'ocean'`).
 */
export function drawPacificCloudShadows(ctx, {
  camX = 0,
  camY = 0,
  viewW = 1280,
  viewH = 720,
  time = 0,
  isNight = false,
  playerPlane = 1,
  theme = 'ocean'
} = {}) {
  if (!ctx || theme !== 'ocean') return;
  const vw = Math.max(200, Number(viewW) || 1280);
  const vh = Math.max(200, Number(viewH) || 720);

  ctx.save();

  // 1. Soft sweeping translucent cloud shadow bands drifting across the ocean surface
  const cellW = 760;
  const cellH = 620;
  const driftX = time * 16;
  const driftY = time * 11;

  // Parallax slightly softens cloud shadows when high at Angels 20
  const shadowScale = playerPlane === 0 ? 1.0 : 0.88;
  const penumbraAlpha = isNight ? 0.13 : (playerPlane === 0 ? 0.14 : 0.10);
  const umbraAlpha = isNight ? 0.10 : (playerPlane === 0 ? 0.11 : 0.08);
  const shadowRgb = isNight ? '2, 6, 22' : '4, 22, 50';

  const leftWorld = camX - vw * 0.65 - cellW;
  const rightWorld = camX + vw * 0.65 + cellW;
  const topWorld = camY - vh * 0.65 - cellH;
  const botWorld = camY + vh * 0.65 + cellH;

  const gx0 = Math.floor((leftWorld - driftX) / cellW);
  const gx1 = Math.ceil((rightWorld - driftX) / cellW);
  const gy0 = Math.floor((topWorld - driftY) / cellH);
  const gy1 = Math.ceil((botWorld - driftY) / cellH);

  // Outer soft cloud shadow penumbra
  ctx.fillStyle = `rgba(${shadowRgb}, ${penumbraAlpha.toFixed(3)})`;
  ctx.beginPath();
  for (let gy = gy0; gy <= gy1; gy++) {
    for (let gx = gx0; gx <= gx1; gx++) {
      const h1 = hash2D(gx * 3 + 5, gy * 5 - 3);
      if (h1 < 0.34) continue;
      const h2 = hash2D(gx - 13, gy + 17);
      const h3 = hash2D(gx + 29, gy - 7);

      const cx = gx * cellW + driftX + h2 * cellW * 0.68;
      const cy = gy * cellH + driftY + h3 * cellH * 0.68;
      const rx = (155 + h1 * 135) * shadowScale;
      const ry = (62 + h2 * 54) * shadowScale;
      const ang = -0.32 + (h3 - 0.5) * 0.24;

      if (typeof ctx.ellipse === 'function') {
        ctx.moveTo(cx + Math.cos(ang) * rx, cy + Math.sin(ang) * rx);
        ctx.ellipse(cx, cy, rx, ry, ang, 0, Math.PI * 2);
        // Secondary billow lobe for natural cumulus shadow contour
        const lx = cx + Math.cos(ang) * rx * 0.42 - Math.sin(ang) * ry * 0.24;
        const ly = cy + Math.sin(ang) * rx * 0.42 + Math.cos(ang) * ry * 0.24;
        ctx.moveTo(lx + Math.cos(ang) * rx * 0.62, ly + Math.sin(ang) * rx * 0.62);
        ctx.ellipse(lx, ly, rx * 0.62, ry * 0.72, ang, 0, Math.PI * 2);
      } else {
        ctx.moveTo(cx + rx, cy);
        ctx.arc(cx, cy, rx * 0.65, 0, Math.PI * 2);
      }
    }
  }
  ctx.fill();

  // Inner deeper cloud shadow core
  ctx.fillStyle = `rgba(${shadowRgb}, ${umbraAlpha.toFixed(3)})`;
  ctx.beginPath();
  for (let gy = gy0; gy <= gy1; gy++) {
    for (let gx = gx0; gx <= gx1; gx++) {
      const h1 = hash2D(gx * 3 + 5, gy * 5 - 3);
      if (h1 < 0.34) continue;
      const h2 = hash2D(gx - 13, gy + 17);
      const h3 = hash2D(gx + 29, gy - 7);

      const cx = gx * cellW + driftX + h2 * cellW * 0.68;
      const cy = gy * cellH + driftY + h3 * cellH * 0.68;
      const rx = (98 + h1 * 88) * shadowScale;
      const ry = (38 + h2 * 34) * shadowScale;
      const ang = -0.32 + (h3 - 0.5) * 0.24;

      if (typeof ctx.ellipse === 'function') {
        ctx.moveTo(cx + Math.cos(ang) * rx, cy + Math.sin(ang) * rx);
        ctx.ellipse(cx, cy, rx, ry, ang, 0, Math.PI * 2);
      } else {
        ctx.moveTo(cx + rx * 0.6, cy);
        ctx.arc(cx, cy, rx * 0.6, 0, Math.PI * 2);
      }
    }
  }
  ctx.fill();
  ctx.restore();
}

/**
 * Renders Hard Deck low-altitude jet downwash: expanding translucent whitewater
 * wake-wash chevrons and elliptical spray mist droplets beneath the twin exhausts.
 */
export function drawHardDeckDownwash(ctx, {
  x = 0,
  y = 0,
  heading = -Math.PI * 0.5,
  time = 0,
  plane = 0,
  onWater = true,
  speedMult = 1.0,
  isNight = false
} = {}) {
  if (!ctx) return;
  const dw = computeDownwashIntensity({ plane, onWater, speedMult });
  if (!dw.active || dw.alpha <= 0.01) return;

  const spd = clamp(Number.isFinite(speedMult) ? speedMult : 1.0, 0.7, 1.9);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading + Math.PI * 0.5);

  // 1. Aerated turquoise-white seafoam cushion directly behind twin exhaust wash
  const foamR = dw.ringRadius;
  const foamGrad = ctx.createRadialGradient(0, 26, 4, 0, 34, foamR * 1.25);
  if (isNight) {
    foamGrad.addColorStop(0, `rgba(186, 230, 253, ${(dw.alpha * 0.42).toFixed(3)})`);
    foamGrad.addColorStop(0.5, `rgba(56, 189, 248, ${(dw.alpha * 0.22).toFixed(3)})`);
    foamGrad.addColorStop(1, 'rgba(14, 116, 144, 0)');
  } else {
    foamGrad.addColorStop(0, `rgba(240, 253, 250, ${(dw.alpha * 0.50).toFixed(3)})`);
    foamGrad.addColorStop(0.5, `rgba(94, 234, 212, ${(dw.alpha * 0.25).toFixed(3)})`);
    foamGrad.addColorStop(1, 'rgba(20, 184, 166, 0)');
  }
  ctx.fillStyle = foamGrad;
  ctx.beginPath();
  if (typeof ctx.ellipse === 'function') {
    ctx.ellipse(0, 34, foamR * 0.85, foamR * 1.25, 0, 0, Math.PI * 2);
  } else {
    ctx.arc(0, 34, foamR, 0, Math.PI * 2);
  }
  ctx.fill();

  // 2. Twin exhaust counter-vortex foam ribbons churning behind left/right nozzles
  ctx.strokeStyle = isNight
    ? `rgba(186, 230, 253, ${(dw.alpha * 0.34).toFixed(3)})`
    : `rgba(240, 253, 250, ${(dw.alpha * 0.42).toFixed(3)})`;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const side of [-1, 1]) {
    const wob = Math.sin(time * 14 + side * 1.8) * 3.2;
    ctx.moveTo(side * 7.5, 22);
    ctx.quadraticCurveTo(side * (13 + wob * 0.4), 46, side * (22 + wob), 72 + spd * 12);
  }
  ctx.stroke();

  // 3. Expanding translucent whitewater wake-wash chevrons sweeping aft
  const chevronCount = 4;
  ctx.lineJoin = 'round';
  for (let c = 0; c < chevronCount; c++) {
    const phase = (time * (2.6 + spd * 0.9) + c / chevronCount) % 1;
    const cy = 20 + phase * (54 + spd * 16);
    const halfSpan = 13 + phase * (foamR * 0.92);
    const sweepBack = 10 + phase * 18;
    const chevAlpha = dw.alpha * (1 - phase) * (0.68 - phase * 0.25);
    if (chevAlpha <= 0.02) continue;

    ctx.strokeStyle = isNight
      ? `rgba(204, 238, 255, ${chevAlpha.toFixed(3)})`
      : `rgba(248, 253, 255, ${chevAlpha.toFixed(3)})`;
    ctx.lineWidth = 3.2 - phase * 1.8;
    ctx.beginPath();
    ctx.moveTo(-halfSpan, cy + sweepBack);
    ctx.quadraticCurveTo(-halfSpan * 0.35, cy + sweepBack * 0.16, 0, cy);
    ctx.quadraticCurveTo(halfSpan * 0.35, cy + sweepBack * 0.16, halfSpan, cy + sweepBack);
    ctx.stroke();
  }

  // 4. Subtle elliptical spray mist droplets churning outward on both flanks
  ctx.fillStyle = isNight
    ? `rgba(224, 242, 254, ${(dw.alpha * 0.48).toFixed(3)})`
    : `rgba(255, 255, 255, ${(dw.alpha * 0.56).toFixed(3)})`;
  ctx.beginPath();
  const dropCount = 10;
  for (let d = 0; d < dropCount; d++) {
    const side = (d % 2 === 0) ? -1 : 1;
    const idx = Math.floor(d / 2);
    const phase = (time * (3.2 + idx * 0.28) + d * 0.19) % 1;
    const spreadX = side * (11 + phase * (foamR * 0.85) + (idx % 3) * 3.5);
    const spreadY = 22 + phase * (58 + spd * 12) + Math.sin(d * 2.4) * 4;
    const rx = (1.6 + (1 - phase) * 2.8);
    const ry = rx * (1.45 + phase * 0.6);
    const tilt = side * (0.35 + phase * 0.22);

    if (typeof ctx.ellipse === 'function') {
      ctx.moveTo(spreadX + Math.cos(tilt) * rx, spreadY + Math.sin(tilt) * rx);
      ctx.ellipse(spreadX, spreadY, rx, ry, tilt, 0, Math.PI * 2);
    } else {
      ctx.moveTo(spreadX + rx, spreadY);
      ctx.arc(spreadX, spreadY, rx, 0, Math.PI * 2);
    }
  }
  ctx.fill();

  ctx.restore();
}

/**
 * Draws a razor-swept supersonic Mach bow-shock V-wedge hugging the nose &
 * swept wings, racing aft slipstream shear needles, and taut wingtip threads.
 */
export function drawMachVaporCone(ctx, {
  x = 0,
  y = 0,
  heading = -Math.PI * 0.5,
  time = 0,
  abActive = false,
  superActive = false,
  speedMult = 1.0,
  abBurstTimer = 0,
  sizeScale = 1.0
} = {}) {
  if (!ctx) return;
  const cone = computeMachConeIntensity({
    abActive,
    superActive,
    speedMult,
    abTimer: abBurstTimer
  });
  if (cone.alpha <= 0.04) return;

  const sc = 0.76 + cone.scale * 0.34;
  const shimmer = 0.90 + 0.10 * Math.sin(time * 34.0);
  const pulse = 0.92 + 0.08 * Math.cos(time * 24.0);
  const scaleVis = Number.isFinite(sizeScale) && sizeScale < 0.78 ? 0.72 : 1.0;
  const a = cone.alpha * shimmer * scaleVis;
  const ringA = cone.ringAlpha * pulse * scaleVis;

  // Acute supersonic Mach bow-shock geometry (~26 deg swept-back Schlieren shock wave)
  const apexY = -33 * sc;
  const tailY = 74 * sc;
  const outerHalfW = 54 * sc;
  const innerHalfW = 30 * sc;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading + Math.PI * 0.5);
  if (Number.isFinite(sizeScale) && sizeScale !== 1.0) {
    ctx.scale(sizeScale, sizeScale);
  }

  // 1. Tight stagnation compression glow right around the nose pitot tip (fuselage stays crystal clear)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const tipR = 13 * sc;
  const tipG = ctx.createRadialGradient(0, apexY + 3 * sc, 0.5, 0, apexY + 5 * sc, tipR);
  if (superActive) {
    tipG.addColorStop(0, `rgba(255, 254, 240, ${(a * 0.68).toFixed(3)})`);
    tipG.addColorStop(0.45, `rgba(253, 224, 71, ${(a * 0.28).toFixed(3)})`);
    tipG.addColorStop(1, 'rgba(56, 189, 248, 0)');
  } else {
    tipG.addColorStop(0, `rgba(255, 255, 255, ${(a * 0.64).toFixed(3)})`);
    tipG.addColorStop(0.42, `rgba(125, 211, 252, ${(a * 0.28).toFixed(3)})`);
    tipG.addColorStop(1, 'rgba(56, 189, 248, 0)');
  }
  ctx.fillStyle = tipG;
  ctx.beginPath();
  ctx.arc(0, apexY + 5 * sc, tipR, 0, Math.PI * 2);
  ctx.fill();

  // 2. Smoothly dissolving hollow swept Schlieren shock-wave flanks (fades to 0 before tailY -> zero hard corners)
  const flankGrad = ctx.createLinearGradient(0, apexY, 0, tailY * 0.86);
  if (superActive) {
    flankGrad.addColorStop(0.0, `rgba(255, 251, 235, ${(a * 0.34).toFixed(3)})`);
    flankGrad.addColorStop(0.28, `rgba(186, 230, 253, ${(a * 0.18).toFixed(3)})`);
    flankGrad.addColorStop(0.65, `rgba(56, 189, 248, ${(a * 0.06).toFixed(3)})`);
    flankGrad.addColorStop(1.0, 'rgba(56, 189, 248, 0)');
  } else {
    flankGrad.addColorStop(0.0, `rgba(224, 242, 254, ${(a * 0.30).toFixed(3)})`);
    flankGrad.addColorStop(0.30, `rgba(125, 211, 252, ${(a * 0.16).toFixed(3)})`);
    flankGrad.addColorStop(0.66, `rgba(56, 189, 248, ${(a * 0.05).toFixed(3)})`);
    flankGrad.addColorStop(1.0, 'rgba(56, 189, 248, 0)');
  }

  for (const side of [-1, 1]) {
    const flutter = Math.sin(time * 32 + side * 1.3) * 0.75;
    ctx.fillStyle = flankGrad;
    ctx.beginPath();
    ctx.moveTo(0, apexY);
    ctx.quadraticCurveTo(
      side * (outerHalfW * 0.36 + flutter),
      apexY + (tailY - apexY) * 0.32,
      side * (outerHalfW + flutter),
      tailY
    );
    ctx.lineTo(side * innerHalfW, tailY);
    ctx.quadraticCurveTo(
      side * (innerHalfW * 0.38),
      apexY + (tailY - apexY) * 0.38,
      0,
      apexY + 9 * sc
    );
    ctx.closePath();
    ctx.fill();
  }

  // 3. Soft swept wing-leading-edge condensation wisps (organic shear mist dissolving smoothly aft)
  const wingApexY = -9 * sc;
  const wingTailY = 56 * sc;
  const wingHalfW = 40 * sc;
  const wingGrad = ctx.createLinearGradient(0, wingApexY, 0, wingTailY * 0.84);
  wingGrad.addColorStop(0.0, `rgba(240, 249, 255, ${(a * 0.24).toFixed(3)})`);
  wingGrad.addColorStop(0.42, `rgba(186, 230, 253, ${(a * 0.11).toFixed(3)})`);
  wingGrad.addColorStop(1.0, 'rgba(125, 211, 252, 0)');
  for (const side of [-1, 1]) {
    ctx.fillStyle = wingGrad;
    ctx.beginPath();
    ctx.moveTo(side * 6 * sc, wingApexY);
    ctx.quadraticCurveTo(side * (wingHalfW * 0.56), wingApexY + (wingTailY - wingApexY) * 0.38, side * wingHalfW, wingTailY);
    ctx.lineTo(side * (wingHalfW * 0.62), wingTailY);
    ctx.quadraticCurveTo(side * (wingHalfW * 0.34), wingApexY + (wingTailY - wingApexY) * 0.44, side * 7 * sc, wingApexY + 10 * sc);
    ctx.closePath();
    ctx.fill();
  }

  // 4. Layered aerodynamic Schlieren bow-shock wave (wide soft refraction halo + crisp curved nose front)
  const haloGrad = ctx.createLinearGradient(0, apexY, 0, tailY * 0.85);
  haloGrad.addColorStop(0.0, `rgba(56, 189, 248, ${(ringA * 0.32).toFixed(3)})`);
  haloGrad.addColorStop(0.38, `rgba(99, 179, 237, ${(ringA * 0.18).toFixed(3)})`);
  haloGrad.addColorStop(0.76, `rgba(56, 189, 248, ${(ringA * 0.05).toFixed(3)})`);
  haloGrad.addColorStop(1.0, 'rgba(56, 189, 248, 0)');

  const edgeGrad = ctx.createLinearGradient(0, apexY, 0, tailY * 0.80);
  edgeGrad.addColorStop(0.0, superActive ? `rgba(255, 253, 240, ${(ringA * 0.88).toFixed(3)})` : `rgba(255, 255, 255, ${(ringA * 0.86).toFixed(3)})`);
  edgeGrad.addColorStop(0.28, superActive ? `rgba(254, 240, 138, ${(ringA * 0.58).toFixed(3)})` : `rgba(186, 230, 253, ${(ringA * 0.62).toFixed(3)})`);
  edgeGrad.addColorStop(0.68, `rgba(56, 189, 248, ${(ringA * 0.18).toFixed(3)})`);
  edgeGrad.addColorStop(1.0, 'rgba(56, 189, 248, 0)');

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Wide soft atmospheric density-compression halo along the Mach cone
  ctx.strokeStyle = haloGrad;
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(-outerHalfW, tailY);
  ctx.quadraticCurveTo(-outerHalfW * 0.34, apexY + (tailY - apexY) * 0.30, -2.6 * sc, apexY + 1.2 * sc);
  ctx.quadraticCurveTo(0, apexY - 0.8 * sc, 2.6 * sc, apexY + 1.2 * sc);
  ctx.quadraticCurveTo(outerHalfW * 0.34, apexY + (tailY - apexY) * 0.30, outerHalfW, tailY);
  ctx.stroke();

  // Crisp luminous bow-shock crest with aerodynamic curved nose stagnation arc
  ctx.strokeStyle = edgeGrad;
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(-outerHalfW * 0.96, tailY * 0.94);
  ctx.quadraticCurveTo(-outerHalfW * 0.33, apexY + (tailY - apexY) * 0.30, -2.2 * sc, apexY + 1.2 * sc);
  ctx.quadraticCurveTo(0, apexY - 0.6 * sc, 2.2 * sc, apexY + 1.2 * sc);
  ctx.quadraticCurveTo(outerHalfW * 0.33, apexY + (tailY - apexY) * 0.30, outerHalfW * 0.96, tailY * 0.94);
  ctx.stroke();

  // Soft secondary aerodynamic shear sheen off the swept wing leading edges
  const wingEdgeGrad = ctx.createLinearGradient(0, wingApexY, 0, wingTailY * 0.82);
  wingEdgeGrad.addColorStop(0.0, `rgba(224, 242, 254, ${(ringA * 0.44).toFixed(3)})`);
  wingEdgeGrad.addColorStop(0.50, `rgba(125, 211, 252, ${(ringA * 0.16).toFixed(3)})`);
  wingEdgeGrad.addColorStop(1.0, 'rgba(56, 189, 248, 0)');
  ctx.strokeStyle = wingEdgeGrad;
  ctx.lineWidth = 2.0;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 6 * sc, wingApexY);
    ctx.quadraticCurveTo(side * (wingHalfW * 0.54), wingApexY + (wingTailY - wingApexY) * 0.38, side * wingHalfW, wingTailY);
    ctx.stroke();
  }

  // 5. High-velocity aft-whipping slipstream speed needles racing backward past the jet!
  for (let i = 0; i < 6; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const lane = Math.floor(i / 2); // 0 = outer shock cone, 1 = mid slipstream, 2 = inner wing shear
    const p = (time * (9.2 + lane * 2.1) + i * 0.29) % 1.0;
    const pHead = p;
    const pTail = Math.min(1.0, p + 0.32);
    const fade = Math.sin(p * Math.PI) * a;
    if (fade <= 0.03) continue;

    const baseX = lane === 0 ? outerHalfW * 0.92 : (lane === 1 ? outerHalfW * 0.68 : wingHalfW * 0.78);
    const y0 = lane === 0 ? apexY + 5 * sc : (lane === 1 ? apexY + 14 * sc : wingApexY + 4 * sc);
    const y1 = lane === 0 ? tailY + 18 * sc : (lane === 1 ? tailY + 24 * sc : wingTailY + 18 * sc);
    const xHead = side * (baseX * (0.12 + pHead * 0.88));
    const yHead = y0 + (y1 - y0) * pHead;
    const xTail = side * (baseX * (0.12 + pTail * 0.88));
    const yTail = y0 + (y1 - y0) * pTail;

    ctx.strokeStyle = superActive
      ? `rgba(254, 249, 195, ${(fade * 0.78).toFixed(3)})`
      : `rgba(224, 242, 254, ${(fade * 0.76).toFixed(3)})`;
    ctx.lineWidth = lane === 0 ? 1.3 : 0.95;
    ctx.beginPath();
    ctx.moveTo(xHead, yHead);
    ctx.lineTo(xTail, yTail);
    ctx.stroke();
  }

  // 6. Ignition sound-barrier breakthrough wave sweeping rapidly aft on AB punch
  if (abBurstTimer > 0.01) {
    const bp = 1.0 - clamp(abBurstTimer / 0.35, 0, 1);
    const burstFade = (1.0 - bp) * (0.35 + 0.65 * Math.sin(bp * Math.PI));
    const bY = apexY + 6 * sc + bp * (tailY - apexY + 14 * sc);
    const bW = (16 + bp * 46) * sc;
    ctx.strokeStyle = superActive
      ? `rgba(254, 240, 138, ${(burstFade * 0.82).toFixed(3)})`
      : `rgba(240, 249, 255, ${(burstFade * 0.80).toFixed(3)})`;
    ctx.lineWidth = 2.6 * (1.0 - bp * 0.5);
    ctx.beginPath();
    ctx.moveTo(-bW, bY + 22 * sc);
    ctx.quadraticCurveTo(0, bY - 6 * sc, bW, bY + 22 * sc);
    ctx.stroke();
  }
  ctx.restore();

  // 7. Long, taut, needle-straight supersonic wingtip shear threads fading cleanly aft
  const tipX = 21 * sc;
  const tipStartY = 8 * sc;
  const ribbonLen = (72 + cone.scale * 48) * sc;
  ctx.save();
  ctx.lineCap = 'round';
  const tipOuterGrad = ctx.createLinearGradient(0, tipStartY, 0, tipStartY + ribbonLen);
  tipOuterGrad.addColorStop(0.0, `rgba(186, 230, 253, ${(a * 0.38).toFixed(3)})`);
  tipOuterGrad.addColorStop(0.50, `rgba(125, 211, 252, ${(a * 0.16).toFixed(3)})`);
  tipOuterGrad.addColorStop(1.0, 'rgba(56, 189, 248, 0)');

  const tipCoreGrad = ctx.createLinearGradient(0, tipStartY, 0, tipStartY + ribbonLen * 0.82);
  tipCoreGrad.addColorStop(0.0, `rgba(255, 255, 255, ${(a * 0.68).toFixed(3)})`);
  tipCoreGrad.addColorStop(0.48, `rgba(224, 242, 254, ${(a * 0.26).toFixed(3)})`);
  tipCoreGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0)');

  for (const side of [-1, 1]) {
    const sx = side * tipX;
    const buzz = Math.sin(time * 44 + side * 2.1) * 0.45;

    ctx.strokeStyle = tipOuterGrad;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(sx, tipStartY);
    ctx.lineTo(sx + side * 3.4 * sc + buzz, tipStartY + ribbonLen);
    ctx.stroke();

    ctx.strokeStyle = tipCoreGrad;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.moveTo(sx, tipStartY);
    ctx.lineTo(sx + side * 2.2 * sc + buzz * 0.5, tipStartY + ribbonLen * 0.82);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}
