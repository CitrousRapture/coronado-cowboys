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

  // 2. Angels 20 diagonal golden-hour sun-shaft sheen (cool moonlit silver haze at Night)
  if (playerPlane === 1) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const shaftCount = 3;
    const spanW = vw * 1.15;
    const spanH = vh * 1.15;
    const baseTopY = camY - spanH * 0.58;
    const baseBotY = camY + spanH * 0.58;

    for (let s = 0; s < shaftCount; s++) {
      const pulse = 0.72 + 0.28 * Math.sin(time * (0.42 + s * 0.14) + s * 2.1);
      const sway = Math.sin(time * 0.18 + s * 1.7) * 46;
      const offsetFrac = (s - 1) * 0.34;
      const topX = camX + offsetFrac * spanW + 170 + sway;
      const botX = topX - spanH * 0.44;
      const halfBand = (82 + s * 22);

      const grad = ctx.createLinearGradient(topX, baseTopY, botX, baseBotY);
      if (isNight) {
        grad.addColorStop(0, `rgba(186, 230, 253, ${(0.068 * pulse).toFixed(3)})`);
        grad.addColorStop(0.52, `rgba(125, 211, 252, ${(0.042 * pulse).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      } else {
        grad.addColorStop(0, `rgba(254, 240, 138, ${(0.088 * pulse).toFixed(3)})`);
        grad.addColorStop(0.50, `rgba(251, 191, 36, ${(0.046 * pulse).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(topX - halfBand * 0.72, baseTopY);
      ctx.lineTo(topX + halfBand * 0.72, baseTopY);
      ctx.lineTo(botX + halfBand * 1.28, baseBotY);
      ctx.lineTo(botX - halfBand * 1.28, baseBotY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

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
 * Draws the iconic Prandtl-Glauert transonic/supersonic vapor cone hugging the
 * mid-fuselage & wings, plus crisp twin wingtip vortex condensation ribbons.
 */
export function drawMachVaporCone(ctx, {
  x = 0,
  y = 0,
  heading = -Math.PI * 0.5,
  time = 0,
  abActive = false,
  superActive = false,
  speedMult = 1.0,
  abBurstTimer = 0
} = {}) {
  if (!ctx) return;
  const cone = computeMachConeIntensity({
    abActive,
    superActive,
    speedMult,
    abTimer: abBurstTimer
  });
  if (cone.alpha <= 0.04) return;

  const sc = 0.68 + cone.scale * 0.42;
  const shimmer = 0.88 + 0.12 * Math.sin(time * 28.0);
  const pulse = 0.92 + 0.08 * Math.cos(time * 19.0);
  const a = cone.alpha * shimmer;
  const ringA = cone.ringAlpha * pulse;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading + Math.PI * 0.5);

  // 1. Subtle radial transonic vapor glow aura centered over mid-fuselage
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const auraR = 42 * sc;
  const auraG = ctx.createRadialGradient(0, 2, 4, 0, 6, auraR);
  if (superActive) {
    auraG.addColorStop(0, `rgba(255, 253, 240, ${(a * 0.34).toFixed(3)})`);
    auraG.addColorStop(0.55, `rgba(186, 230, 253, ${(a * 0.22).toFixed(3)})`);
    auraG.addColorStop(1, 'rgba(56, 189, 248, 0)');
  } else {
    auraG.addColorStop(0, `rgba(240, 249, 255, ${(a * 0.28).toFixed(3)})`);
    auraG.addColorStop(0.55, `rgba(125, 211, 252, ${(a * 0.18).toFixed(3)})`);
    auraG.addColorStop(1, 'rgba(56, 189, 248, 0)');
  }
  ctx.fillStyle = auraG;
  ctx.beginPath();
  ctx.arc(0, 6, auraR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2. Layered parabolic Prandtl-Glauert cloud collar (3 nested translucent shells)
  const layers = [
    { apexY: -12 * sc, baseY: 16 * sc, halfW: 36 * sc, fill: superActive ? `rgba(224, 242, 254, ${(a * 0.26).toFixed(3)})` : `rgba(186, 230, 253, ${(a * 0.24).toFixed(3)})` },
    { apexY: -8 * sc,  baseY: 13 * sc, halfW: 30 * sc, fill: `rgba(240, 249, 255, ${(a * 0.36).toFixed(3)})` },
    { apexY: -4 * sc,  baseY: 10 * sc, halfW: 23 * sc, fill: `rgba(255, 255, 255, ${(a * 0.44).toFixed(3)})` }
  ];

  for (let l = 0; l < layers.length; l++) {
    const lay = layers[l];
    const flutter = Math.sin(time * 24 + l * 1.9) * 1.4;
    const hw = lay.halfW + flutter;
    ctx.fillStyle = lay.fill;
    ctx.beginPath();
    ctx.moveTo(0, lay.apexY);
    ctx.quadraticCurveTo(hw * 0.72, lay.apexY + (lay.baseY - lay.apexY) * 0.35, hw, lay.baseY);
    // Slightly concave aft vapor skirt hugging the wings
    ctx.quadraticCurveTo(0, lay.baseY - 5.5 * sc, -hw, lay.baseY);
    ctx.quadraticCurveTo(-hw * 0.72, lay.apexY + (lay.baseY - lay.apexY) * 0.35, 0, lay.apexY);
    ctx.closePath();
    ctx.fill();
  }

  // 3. Crisp luminous Mach shock-ring rim along the vapor cone skirt
  const rimW = 35 * sc;
  const rimY = 14 * sc;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.strokeStyle = superActive
    ? `rgba(254, 249, 195, ${(ringA * 0.82).toFixed(3)})`
    : `rgba(224, 242, 254, ${(ringA * 0.85).toFixed(3)})`;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-rimW, rimY);
  ctx.quadraticCurveTo(0, rimY - 12 * sc, rimW, rimY);
  ctx.stroke();

  // Secondary razor-fine cyan shock front shimmer
  ctx.strokeStyle = `rgba(125, 211, 252, ${(ringA * 0.58).toFixed(3)})`;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-rimW * 1.08, rimY + 3.5);
  ctx.quadraticCurveTo(0, rimY - 8.5 * sc, rimW * 1.08, rimY + 3.5);
  ctx.stroke();
  ctx.restore();

  // 4. Crisp twin wingtip vortex condensation ribbons streaming aft
  const tipX = 25 * sc;
  const tipStartY = 12 * sc;
  const ribbonLen = 38 + cone.scale * 28;
  ctx.save();
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const sx = side * tipX;
    const sway1 = Math.sin(time * 22 + side * 1.4) * 2.6;
    const sway2 = Math.cos(time * 18 - side * 1.1) * 4.2;

    // Outer soft condensation sheath
    ctx.strokeStyle = `rgba(186, 230, 253, ${(a * 0.44).toFixed(3)})`;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(sx, tipStartY);
    ctx.quadraticCurveTo(
      sx + side * 3.5 + sway1,
      tipStartY + ribbonLen * 0.48,
      sx + side * 6.5 + sway2,
      tipStartY + ribbonLen
    );
    ctx.stroke();

    // Crisp bright inner vortex core thread
    ctx.strokeStyle = `rgba(255, 255, 255, ${(a * 0.72).toFixed(3)})`;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(sx, tipStartY);
    ctx.quadraticCurveTo(
      sx + side * 2.8 + sway1 * 0.7,
      tipStartY + ribbonLen * 0.45,
      sx + side * 5.0 + sway2 * 0.7,
      tipStartY + ribbonLen * 0.84
    );
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}
