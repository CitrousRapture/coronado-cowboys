// Coronado Cowboys — Pre-Baked Procedural Cloud, Ocean & Pickup Texture Cache

export function createFXCache() {
  // Pre-baked wispy Fractal-Brownian-Motion (fBm) painted cloud banks (computed ONCE at startup = ZERO per-frame FPS cost!)
  function _hash2D(ix, iy, seed) {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  function _vnoise(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = _hash2D(ix, iy, seed), b = _hash2D(ix + 1, iy, seed);
    const c = _hash2D(ix, iy + 1, seed), d = _hash2D(ix + 1, iy + 1, seed);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function _fbm(x, y, seed) {
    let v = 0, amp = 0.52, freq = 1.0;
    for (let o = 0; o < 4; o++) {
      v += _vnoise(x * freq, y * freq, seed + o * 17) * amp;
      freq *= 2.08; amp *= 0.48;
    }
    return v;
  }

  function bakeWispyCloud(seed, palette, isShadow = false) {
    const cw = 220, ch = 150;
    const c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    const g = c.getContext('2d');
    const img = g.createImageData(cw, ch);
    const data = img.data;
    const cx = cw * 0.5, cy = ch * 0.52;

    for (let py = 0; py < ch; py++) {
      const ny = (py - cy) / (ch * 0.46);
      for (let px = 0; px < cw; px++) {
        const nx = (px - cx) / (cw * 0.46);
        // Soft edge-guard so clouds never clip the canvas border, while noise-warping completely breaks any oval outline!
        const bx = Math.abs((px - cx) / (cw * 0.49));
        const by = Math.abs((py - cy) / (ch * 0.49));
        const edgeMask = Math.max(0, 1 - Math.pow(Math.max(bx, by), 2.4));
        if (edgeMask <= 0.01) continue;

        const baseDist = Math.sqrt(nx * nx * 0.78 + ny * ny * 0.96);
        // Low-frequency silhouette warp breaks up the oval into ragged, asymmetrical real-cloud lobes
        const shapeWarp = _fbm(nx * 1.55 + seed * 1.31, ny * 1.65 - seed * 0.87, seed + 101);
        const raggedDist = baseDist + (shapeWarp - 0.50) * 0.82;
        if (raggedDist >= 1.12) continue;

        // Domain-warped fBm for feathery, tattered wisps inside & along the edges
        const wx = px * 0.023 + seed * 3.1;
        const wy = py * 0.032 + seed * 1.7;
        const warp = _fbm(wx + 4.2, wy - 2.1, seed + 53) * 1.45;
        const n = _fbm(wx + warp * 0.58, wy + warp * 0.38, seed);

        const falloff = Math.max(0, 1 - raggedDist * raggedDist) * edgeMask;
        // Subtract threshold smoothly so edges dissolve into delicate feathery wisps instead of an oval rim
        const density = Math.max(0, n * falloff * 1.55 - 0.24);
        if (density <= 0.01) continue;

        const alpha = Math.min(1, Math.pow(density * 1.45, 1.15));
        const idx = (py * cw + px) * 4;

        if (isShadow) {
          data[idx] = 15; data[idx + 1] = 23; data[idx + 2] = 42;
          data[idx + 3] = Math.round(alpha * 72);
        } else {
          // Directional top-left sunlight shading across the wispy folds
          const nLight = _fbm(wx - 0.14 + warp * 0.55, wy - 0.18 + warp * 0.35, seed);
          const sun = Math.max(0, Math.min(1, 0.52 + (n - nLight) * 2.8 + (0.25 - ny * 0.38)));
          const r = palette.sh[0] + (palette.hi[0] - palette.sh[0]) * sun;
          const gr = palette.sh[1] + (palette.hi[1] - palette.sh[1]) * sun;
          const b = palette.sh[2] + (palette.hi[2] - palette.sh[2]) * sun;
          data[idx] = r | 0;
          data[idx + 1] = gr | 0;
          data[idx + 2] = b | 0;
          data[idx + 3] = Math.round(alpha * palette.maxA);
        }
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }


  // Seamless tileable fBm ocean water texture (periodic wrap = zero seams, computed once at startup!)
  function _pnoise(x, y, period, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const x0 = ((ix % period) + period) % period;
    const x1 = (x0 + 1) % period;
    const y0 = ((iy % period) + period) % period;
    const y1 = (y0 + 1) % period;
    const a = _hash2D(x0, y0, seed), b = _hash2D(x1, y0, seed);
    const c = _hash2D(x0, y1, seed), d = _hash2D(x1, y1, seed);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function _pfbm(u, v, baseFreq, seed) {
    let sum = 0, amp = 0.52, f = baseFreq;
    for (let o = 0; o < 4; o++) {
      sum += _pnoise(u * f, v * f, f, seed + o * 23) * amp;
      f *= 2; amp *= 0.48;
    }
    return sum;
  }
  function bakeOceanTile(seed, isShimmer) {
    const sz = 256;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    const img = g.createImageData(sz, sz);
    const d = img.data;
    for (let py = 0; py < sz; py++) {
      const v = py / sz;
      for (let px = 0; px < sz; px++) {
        const u = px / sz;
        // Elongated horizontal ocean swell ridges + choppy cross-wave ripples
        const w1 = _pfbm(u, v * 2.0, 4, seed);
        const w2 = _pfbm(u + w1 * 0.14, v * 2.0 - w1 * 0.10, 8, seed + 71);
        const h = w1 * 0.55 + w2 * 0.45;
        const idx = (py * sz + px) * 4;
        if (isShimmer) {
          // Crisp sunlit crest & turquoise caustic shimmer highlights only
          const crest = Math.max(0, (h - 0.56) * 2.8);
          if (crest <= 0.01) continue;
          const a = Math.min(1, crest * crest);
          d[idx]     = Math.round(145 + 110 * a);
          d[idx + 1] = Math.round(225 + 30 * a);
          d[idx + 2] = 255;
          d[idx + 3] = Math.round(a * 115);
        } else {
          // Deep sunlit Pacific swell shading (indigo-cobalt troughs -> rich cerulean -> teal wave crests)
          const t = Math.max(0, Math.min(1, (h - 0.22) * 1.65));
          d[idx]     = Math.round(6  + t * 34);
          d[idx + 1] = Math.round(42 + t * 88);
          d[idx + 2] = Math.round(88 + t * 102);
          d[idx + 3] = 148;
        }
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function bakeOceanFoam(seed) {
    const sz = 256;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    const img = g.createImageData(sz, sz);
    const d = img.data;
    for (let py = 0; py < sz; py++) {
      const v = py / sz;
      for (let px = 0; px < sz; px++) {
        const u = px / sz;
        // Wind-streaked broken sea-foam wisps & sparse organic whitecap crests (zero grid!)
        const macro = _pfbm(u, v * 1.5, 4, seed);
        if (macro < 0.56) continue;
        const fine = _pfbm(u * 1.0 + macro * 0.12, v * 2.5 - macro * 0.08, 8, seed + 41);
        const crest = Math.max(0, (macro - 0.56) * 2.2) * Math.max(0, (fine - 0.46) * 2.6);
        if (crest <= 0.03) continue;
        const a = Math.min(1, Math.pow(crest * 1.45, 1.15));
        const idx = (py * sz + px) * 4;
        d[idx]     = 236;
        d[idx + 1] = 248;
        d[idx + 2] = 255;
        d[idx + 3] = Math.round(a * 165);
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }
  const oceanTile = bakeOceanTile(31, false);
  const oceanShimmerTile = bakeOceanTile(89, true);
  const oceanFoamTile = bakeOceanFoam(137);
  function bakeShipWake(seed, isCarrier) {
    // Pre-baked turbulent boiling propeller churn + ragged aerated foam eddies (zero clean geometric lines!)
    const w = isCarrier ? 144 : 96;
    const h = isCarrier ? 480 : 240;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    const img = g.createImageData(w, h);
    const d = img.data;
    for (let py = 0; py < h; py++) {
      const v = py / (h - 1);
      const sternRamp = Math.min(1, v / 0.028);
      const tailFade = isCarrier
        ? Math.pow(Math.max(0, 1 - Math.max(0, (v - 0.06) / 0.94)), 1.05)
        : Math.pow(Math.max(0, 1 - v), 1.25);
      // Boiling twin/quad propeller wash spreads & breaks into turbulent eddies astern
      const washHalf = (isCarrier ? 0.24 : 0.22) + Math.pow(v, 0.78) * (isCarrier ? 0.34 : 0.38);
      const outerArm = (isCarrier ? 0.26 : 0.22) + Math.pow(v, 0.85) * (isCarrier ? 0.56 : 0.62);
      const outerW   = 0.09 + v * 0.18;
      // Twin screw stream offsets near the stern that merge into chaotic boil further back
      const screwOff = (isCarrier ? 0.11 : 0.08) * (1 - v * 0.45);
      for (let px = 0; px < w; px++) {
        const u = px / (w - 1);
        const xNorm = u * 2 - 1;
        const ax = Math.abs(xNorm);
        if (ax > outerArm + outerW * 1.9) continue;

        // Heavy multi-octave domain-warped turbulence for authentic boiling propeller churn!
        const vFreq = isCarrier ? 14.0 : 7.5;
        const nMacro = _pfbm(u * 2.2, v * (vFreq * 0.38), 4, seed);
        const nSwirl = _pfbm(u * 4.6 + (nMacro - 0.5) * 0.42, v * vFreq + (nMacro - 0.5) * 0.28, 5, seed + 41);
        const nBoil  = _pfbm(u * 8.5 - (nSwirl - 0.5) * 0.35, v * (vFreq * 1.85) + (nMacro - 0.5) * 0.22, 6, seed + 89);

        // Ragged lateral domain warp so edges never look straight or geometric!
        const edgeWarp = (nMacro - 0.5) * (0.24 + v * 0.20) + (nSwirl - 0.5) * 0.12;
        const axW = Math.abs(xNorm + edgeWarp);

        // 1) Twin/quad propeller screw churn streams (bright frothy white-mint boil near stern, broken eddies further back)
        const screwDist = Math.min(Math.abs(xNorm + edgeWarp * 0.55 - screwOff), Math.abs(xNorm + edgeWarp * 0.55 + screwOff));
        const screwCore = Math.pow(Math.max(0, 1 - screwDist / (0.14 + v * 0.18)), 1.35);
        const washEnv = Math.pow(Math.max(0, 1 - axW / Math.max(0.08, washHalf)), 1.15);
        // Break the wash into frothy turbulent foam cells & aerated turquoise pockets!
        const churnCells = Math.max(0, (nSwirl - 0.22) * 1.38) * 0.62 + Math.max(0, (nBoil - 0.30) * 1.55) * 0.58;
        const sternBoilBoost = Math.exp(-v * 6.5) * 0.55; // intense churning white boil right behind the screws!
        const propWash = (washEnv * churnCells + screwCore * (0.48 + nBoil * 0.68) * (1 - v * 0.55) + washEnv * sternBoilBoost) * (isCarrier ? 0.98 : 0.86);

        // 2) Broken, patchy outer wave-crest whitecaps (irregular sea-foam wisps, never continuous straight rails!)
        const armDist = Math.abs(ax - (outerArm + edgeWarp * 0.85));
        const armEnv = Math.pow(Math.max(0, 1 - armDist / Math.max(0.05, outerW)), 1.65);
        const armPatch = Math.max(0, (nSwirl - 0.36) * 1.95) * Math.max(0, (nBoil - 0.28) * 1.65);
        const outerFoam = armEnv * armPatch * (isCarrier ? 0.92 : 0.78);

        // 3) Scattered downwind foam wisps drifting inside the wake trough
        const wisp = (axW < outerArm) ? Math.max(0, (nBoil - 0.54) * 2.1) * (1 - v * 0.5) * (isCarrier ? 0.45 : 0.32) : 0;

        const density = Math.min(1, (propWash + outerFoam + wisp) * tailFade * sternRamp);
        if (density <= 0.02) continue;

        // Natural ocean wake palette: boiling white foam at screw crests -> aerated seafoam-turquoise deeper in the churn!
        const froth = Math.min(1, Math.max(0,
          sternBoilBoost * 1.25 +
          outerFoam * 1.05 +
          Math.max(0, nBoil - 0.44) * 1.45 * (1 - v * 0.55) +
          screwCore * 0.35 * (1 - v * 0.65)
        ));
        const r  = Math.round(44 + froth * 206);
        const gr = Math.round(176 + froth * 76);
        const b  = Math.round(212 + froth * 43);
        const a  = Math.min(232, Math.round(Math.pow(density, 0.92) * (isCarrier ? 218 : 192)));

        const idx = (py * w + px) * 4;
        d[idx] = r; d[idx + 1] = gr; d[idx + 2] = b; d[idx + 3] = a;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }
  const carrierWakeTex = bakeShipWake(211, true);
  const shipWakeTex = bakeShipWake(277, false);
  function bakeBowWave(seed) {
    const w = 96, h = 96;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    const img = g.createImageData(w, h);
    const d = img.data;
    for (let py = 0; py < h; py++) {
      const v = py / (h - 1); // 0 just ahead of prow -> 1 sweeping past midships
      // Ramp up quickly right at the prow tip (v=0.05..0.14) and feather smoothly astern
      const prowIn = Math.min(1, v / 0.10);
      const tailOut = Math.pow(Math.max(0, 1 - Math.max(0, (v - 0.18) / 0.82)), 1.15);
      const yFade = prowIn * tailOut;
      if (yFade <= 0.02) continue;
      // Sleeker swept-back Kelvin bow-wave arms that peel off the prow and trail back into the stern wake!
      const armX = 0.10 + Math.pow(v, 0.80) * 0.74;
      const armW = 0.14 + v * 0.18;
      for (let px = 0; px < w; px++) {
        const xNorm = (px / (w - 1)) * 2 - 1;
        const ax = Math.abs(xNorm);
        if (ax > armX + armW * 1.75) continue;

        const n1 = _pfbm((px / w) * 2.4, v * 2.8, 4, seed);
        const n2 = _pfbm((px / w) * 5.0 + n1 * 0.18, v * 5.5 - n1 * 0.14, 6, seed + 37);
        const warp = (n1 - 0.5) * 0.12;

        // Feathery organic V-wave foam shoulders + bright aerated prow cutwater cushion
        const armDist = Math.abs(ax - (armX + warp));
        const armMask = Math.pow(Math.max(0, 1 - armDist / armW), 1.55);
        const tipMask = Math.pow(Math.max(0, 1 - Math.hypot(xNorm * 1.7, (v - 0.11) * 4.2)), 1.6);
        const foamNoise = Math.max(0, (n2 - 0.18) * 1.45) * 0.72 + 0.28 * n1;
        const density = Math.min(1, (armMask * foamNoise * 1.12 + tipMask * (0.68 + n2 * 0.42) * 1.05) * yFade);
        if (density <= 0.015) continue;

        const white = Math.min(1, Math.max(0, density * 0.85 + (n2 - 0.38) * 0.55));
        const idx = (py * w + px) * 4;
        d[idx]     = Math.round(98 + white * 157);
        d[idx + 1] = Math.round(212 + white * 43);
        d[idx + 2] = Math.round(240 + white * 15);
        d[idx + 3] = Math.min(235, Math.round(density * 228));
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }
  const bowWaveTex = bakeBowWave(313);
  function bakeExplosionPuff(seed, mode) {
    // mode: 'fire' (incandescent orange-gold-crimson), 'smoke' (billowing JP-5 soot), 'cyan' (plasma/shock)
    const sz = 72;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    const img = g.createImageData(sz, sz);
    const d = img.data;
    for (let py = 0; py < sz; py++) {
      const yn = (py / (sz - 1)) * 2 - 1;
      for (let px = 0; px < sz; px++) {
        const xn = (px / (sz - 1)) * 2 - 1;
        const rad = Math.hypot(xn, yn);
        if (rad > 1.0) continue;

        const u = px / sz, v = py / sz;
        const n1 = _pfbm(u * 2.4, v * 2.4, 4, seed);
        const n2 = _pfbm(u * 4.8 + (n1 - 0.5) * 0.35, v * 4.8 - (n1 - 0.5) * 0.35, 5, seed + 47);
        // Ragged billowing cloud/flame silhouette (zero round circles!)
        const warpedR = rad + (n1 - 0.5) * 0.44 + (n2 - 0.5) * 0.22;
        if (warpedR >= 0.94) continue;

        const core = Math.max(0, 1 - warpedR / 0.94);
        const dens = Math.min(1, Math.pow(core, mode === 'smoke' ? 0.95 : 0.78) * (0.68 + n2 * 0.55));
        if (dens <= 0.02) continue;

        const idx = (py * sz + px) * 4;
        if (mode === 'smoke') {
          // Dark JP-5 jet-fuel soot with faint warm ember underglow in the core
          const glow = Math.max(0, core - 0.52) * 1.4 * n2;
          const ash = 28 + Math.round(n2 * 34 + core * 18);
          d[idx]     = Math.min(255, Math.round(ash + glow * 135));
          d[idx + 1] = Math.min(255, Math.round(ash + glow * 52));
          d[idx + 2] = Math.min(255, Math.round(ash + 6));
          d[idx + 3] = Math.min(215, Math.round(dens * 195));
        } else if (mode === 'cyan') {
          const hot = Math.min(1, Math.pow(core, 1.35) * (0.85 + n2 * 0.35));
          d[idx]     = Math.round(45 + hot * 210);
          d[idx + 1] = Math.round(175 + hot * 80);
          d[idx + 2] = 255;
          d[idx + 3] = Math.min(245, Math.round(dens * 238));
        } else {
          // Incandescent white-yellow core -> blazing amber-orange -> charred crimson-red rim!
          const heat = Math.min(1, Math.pow(core, 0.92) * (0.72 + n2 * 0.58));
          let r, gr, b;
          if (heat > 0.72) {
            const t = (heat - 0.72) / 0.28;
            r = 255; gr = Math.round(215 + t * 40); b = Math.round(95 + t * 155);
          } else if (heat > 0.36) {
            const t = (heat - 0.36) / 0.36;
            r = Math.round(235 + t * 20); gr = Math.round(88 + t * 127); b = Math.round(14 + t * 81);
          } else {
            const t = heat / 0.36;
            r = Math.round(125 + t * 110); gr = Math.round(22 + t * 66); b = Math.round(12 + t * 2);
          }
          d[idx] = r; d[idx + 1] = gr; d[idx + 2] = b;
          d[idx + 3] = Math.min(248, Math.round(dens * 242));
        }
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }
  const firePuffs = [353, 389, 419].map(s => bakeExplosionPuff(s, 'fire'));
  const smokePuffs = [443, 479, 509].map(s => bakeExplosionPuff(s, 'smoke'));
  const cyanFirePuffs = [541, 577].map(s => bakeExplosionPuff(s, 'cyan'));
  const CLOUD_PAL_TOP   = { hi: [255, 253, 245], sh: [155, 182, 214], maxA: 215 };
  const CLOUD_PAL_UNDER = { hi: [195, 212, 232], sh: [72, 92, 122],   maxA: 150 };
  const CLOUD_PAL_SUPER = { hi: [255, 244, 214], sh: [215, 118, 62],  maxA: 205 };

  function bakePickup(drawFn) {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    g.translate(32, 32);
    drawFn(g);
    return c;
  }

  // 1) Gold Naval Aviator Wings (Emblem / Super Charge)
  const pickupEmblem = bakePickup(g => {
    const aura = g.createRadialGradient(0, 0, 4, 0, 0, 28);
    aura.addColorStop(0, 'rgba(253, 224, 71, 0.48)');
    aura.addColorStop(0.6, 'rgba(245, 158, 11, 0.18)');
    aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
    g.fillStyle = aura;
    g.beginPath(); g.arc(0, 0, 28, 0, Math.PI * 2); g.fill();

    const wingG = g.createLinearGradient(0, -14, 0, 12);
    wingG.addColorStop(0, '#fef08a');
    wingG.addColorStop(0.5, '#f59e0b');
    wingG.addColorStop(1, '#92400e');
    g.fillStyle = wingG;
    g.strokeStyle = '#fef9c3';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-24, -4); g.lineTo(-10, -8); g.lineTo(-5, -13); g.lineTo(0, -10);
    g.lineTo(5, -13); g.lineTo(10, -8); g.lineTo(24, -4);
    g.lineTo(21, 1); g.lineTo(17, 1); g.lineTo(19, 5); g.lineTo(7, 4);
    g.lineTo(0, 11); g.lineTo(-7, 4); g.lineTo(-19, 5); g.lineTo(-17, 1); g.lineTo(-21, 1);
    g.closePath();
    g.fill();
    g.stroke();

    // Center cobalt naval shield crest
    g.fillStyle = '#1e3a8a';
    g.strokeStyle = '#fde047';
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(-5, -6); g.lineTo(5, -6); g.lineTo(5, 1); g.lineTo(0, 7); g.lineTo(-5, 1);
    g.closePath();
    g.fill(); g.stroke();
    g.fillStyle = '#fef9c3';
    g.beginPath(); g.arc(0, -1.5, 1.8, 0, Math.PI * 2); g.fill();
  });

  // 2) Beveled Brass U.S. Navy Challenge Coin (Credits)
  const pickupCredit = bakePickup(g => {
    const aura = g.createRadialGradient(0, 0, 3, 0, 0, 22);
    aura.addColorStop(0, 'rgba(250, 204, 21, 0.42)');
    aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
    g.fillStyle = aura;
    g.beginPath(); g.arc(0, 0, 22, 0, Math.PI * 2); g.fill();

    const rimG = g.createLinearGradient(-12, -12, 12, 12);
    rimG.addColorStop(0, '#fef08a');
    rimG.addColorStop(0.5, '#eab308');
    rimG.addColorStop(1, '#854d0e');
    g.fillStyle = rimG;
    g.beginPath(); g.arc(0, 0, 14, 0, Math.PI * 2); g.fill();

    g.fillStyle = '#172554';
    g.strokeStyle = '#fde047';
    g.lineWidth = 1.6;
    g.beginPath(); g.arc(0, 0, 10.5, 0, Math.PI * 2); g.fill(); g.stroke();

    // 5-point naval brass star
    g.fillStyle = '#fef08a';
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 6.2 : 2.6;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.closePath();
    g.fill();

    // Top-left metallic coin specular gleam
    g.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    g.lineWidth = 1.5;
    g.beginPath(); g.arc(0, 0, 12.2, -Math.PI * 0.85, -Math.PI * 0.35); g.stroke();
  });

  // 3) Armored International-Orange Black-Box Flight Recorder (Intel)
  const bakeIntel = ledCol => bakePickup(g => {
    const aura = g.createRadialGradient(0, 0, 4, 0, 0, 24);
    aura.addColorStop(0, 'rgba(249, 115, 22, 0.38)');
    aura.addColorStop(1, 'rgba(249, 115, 22, 0)');
    g.fillStyle = aura;
    g.beginPath(); g.arc(0, 0, 24, 0, Math.PI * 2); g.fill();

    // Transponder antenna stub
    g.strokeStyle = '#e2e8f0';
    g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(8, -9); g.lineTo(11, -16); g.stroke();
    g.fillStyle = ledCol;
    g.beginPath(); g.arc(11, -16, 2.2, 0, Math.PI * 2); g.fill();

    // Armored orange casing
    const boxG = g.createLinearGradient(-13, -9, 13, 9);
    boxG.addColorStop(0, '#fb923c');
    boxG.addColorStop(0.55, '#ea580c');
    boxG.addColorStop(1, '#9a3412');
    g.fillStyle = boxG;
    g.strokeStyle = '#fed7aa';
    g.lineWidth = 1.5;
    g.beginPath(); g.roundRect(-14, -10, 28, 20, 4); g.fill(); g.stroke();

    // Recessed dark telemetry tape window + twin reels
    g.fillStyle = '#0f172a';
    g.beginPath(); g.roundRect(-10, -5, 16, 10, 2); g.fill();
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 1.2;
    g.beginPath(); g.arc(-5, 0, 2.8, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(2.5, 0, 2.8, 0, Math.PI * 2); g.stroke();

    // Blinking status LED + grip ridges
    g.fillStyle = ledCol;
    g.beginPath(); g.arc(9.5, -4, 2.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0f172a';
    g.fillRect(8, 1, 3.5, 2);
    g.fillRect(8, 4.5, 3.5, 2);
  });

  // 4) Anodized Titanium Turbine Impeller Gear (Aircraft Parts)
  const pickupPart = bakePickup(g => {
    const aura = g.createRadialGradient(0, 0, 4, 0, 0, 24);
    aura.addColorStop(0, 'rgba(192, 132, 252, 0.42)');
    aura.addColorStop(1, 'rgba(192, 132, 252, 0)');
    g.fillStyle = aura;
    g.beginPath(); g.arc(0, 0, 24, 0, Math.PI * 2); g.fill();

    // 8 machined turbine teeth
    const gearG = g.createLinearGradient(-14, -14, 14, 14);
    gearG.addColorStop(0, '#e9d5ff');
    gearG.addColorStop(0.45, '#a855f7');
    gearG.addColorStop(1, '#581c87');
    g.fillStyle = gearG;
    g.strokeStyle = '#f3e8ff';
    g.lineWidth = 1.2;
    for (let t = 0; t < 8; t++) {
      g.save();
      g.rotate((t * Math.PI) / 4);
      g.beginPath(); g.roundRect(-2.6, -15, 5.2, 6, 1.4); g.fill(); g.stroke();
      g.restore();
    }
    g.beginPath(); g.arc(0, 0, 10.5, 0, Math.PI * 2); g.fill(); g.stroke();

    // Precision inner bearing ring + cyan core glow
    g.fillStyle = '#1e1b4b';
    g.beginPath(); g.arc(0, 0, 6.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#38bdf8';
    g.beginPath(); g.arc(0, 0, 3.0, 0, Math.PI * 2); g.fill();
  });

  // 5) Brushed-Steel Naval Aviator Dog-Tags (Combat XP)
  const pickupXp = bakePickup(g => {
    const aura = g.createRadialGradient(0, 0, 2, 0, 0, 20);
    aura.addColorStop(0, 'rgba(56, 189, 248, 0.36)');
    aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    g.fillStyle = aura;
    g.beginPath(); g.arc(0, 0, 20, 0, Math.PI * 2); g.fill();

    // Back steel tag
    g.save();
    g.translate(-4, -2);
    g.rotate(-0.22);
    g.fillStyle = '#64748b';
    g.strokeStyle = '#cbd5e1';
    g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(-6, -9.5, 12, 19, 4); g.fill(); g.stroke();
    g.restore();

    // Front brushed-titanium tag with cyan telemetry pip
    g.save();
    g.translate(3.5, 2);
    g.rotate(0.16);
    const tagG = g.createLinearGradient(-6, -10, 6, 10);
    tagG.addColorStop(0, '#f8fafc');
    tagG.addColorStop(0.55, '#94a3b8');
    tagG.addColorStop(1, '#475569');
    g.fillStyle = tagG;
    g.strokeStyle = '#e0f2fe';
    g.lineWidth = 1.3;
    g.beginPath(); g.roundRect(-6.5, -10, 13, 20, 4.5); g.fill(); g.stroke();
    // Stamped eyelet hole + glowing cyan data bars
    g.fillStyle = '#0f172a';
    g.beginPath(); g.arc(0, -6.5, 1.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#38bdf8';
    g.fillRect(-3.5, -1.5, 7, 2.2);
    g.fillStyle = '#0284c7';
    g.fillRect(-3.5, 2.5, 5, 1.8);
    g.restore();
  });
  // Pre-baked seamless 256x256 fBm topographic land textures (lazy-baked once per theater/night = 1 GPU blit per frame!)
  const _landTileCache = {};
  const _landPatCache = {};
  function bakeLandTile(theme, isNight) {
    const sz = 256;
    const c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    const g = c.getContext('2d');
    const img = g.createImageData(sz, sz);
    const d = img.data;
    const seeds = {
      coronado: 211, miramar: 241, pax: 277, chinalake: 307, area51: 337,
      hormuz: 379, hormuz_z2: 389, hormuz_z3: 401, hormuz_z4: 419
    };
    const seed = (seeds[theme] || 211) + (isNight ? 500 : 0);
    // 3-stop topographic biome ramps: [low Valley, mid Ground, high Ridge]
    const pals = isNight ? {
      coronado:  { lo: [9, 17, 30],  mid: [14, 24, 40], hi: [24, 36, 56],  accent: [251, 191, 36] },
      miramar:   { lo: [12, 11, 24], mid: [20, 17, 34], hi: [32, 26, 48],  accent: [251, 191, 36] },
      pax:       { lo: [6, 18, 22],  mid: [10, 28, 30], hi: [16, 40, 38],  accent: [148, 163, 184] },
      chinalake: { lo: [14, 12, 24], mid: [22, 18, 32], hi: [35, 28, 44],  accent: [249, 115, 22] },
      area51:    { lo: [6, 10, 16],  mid: [11, 18, 26], hi: [20, 30, 40],  accent: [74, 222, 128] },
      hormuz:    { lo: [18, 14, 16], mid: [28, 22, 24], hi: [44, 34, 32],  accent: [251, 191, 36] },
      hormuz_z2: { lo: [20, 14, 13], mid: [34, 23, 18], hi: [50, 34, 26],  accent: [245, 158, 11] },
      hormuz_z3: { lo: [24, 12, 18], mid: [40, 18, 24], hi: [62, 28, 32],  accent: [249, 115, 22] },
      hormuz_z4: { lo: [18, 8, 14],  mid: [30, 13, 20], hi: [46, 20, 28],  accent: [244, 63, 94] }
    } : {
      coronado:  { lo: [52, 74, 52],   mid: [76, 94, 65],   hi: [126, 112, 82],  accent: [44, 66, 46] },
      miramar:   { lo: [76, 52, 44],   mid: [110, 74, 58],  hi: [152, 106, 78],  accent: [64, 80, 56] },
      pax:       { lo: [26, 62, 52],   mid: [38, 84, 64],   hi: [68, 108, 72],   accent: [18, 52, 42] },
      chinalake: { lo: [92, 66, 62],   mid: [134, 96, 82],  hi: [184, 152, 124], accent: [216, 196, 168] },
      area51:    { lo: [42, 44, 54],   mid: [62, 64, 76],   hi: [96, 98, 108],   accent: [156, 154, 142] },
      hormuz:    { lo: [132, 92, 56],  mid: [176, 130, 82], hi: [216, 178, 124], accent: [104, 68, 42] },
      hormuz_z2: { lo: [122, 76, 44],  mid: [168, 108, 58], hi: [210, 152, 92],  accent: [88, 50, 28] },
      hormuz_z3: { lo: [96, 44, 38],   mid: [142, 68, 50],  hi: [192, 106, 72],  accent: [66, 26, 28] },
      hormuz_z4: { lo: [48, 24, 32],   mid: [76, 38, 46],   hi: [112, 58, 62],   accent: [218, 92, 56] }
    };
    const pal = pals[theme] || pals.coronado;
    const isHormuz = typeof theme === 'string' && theme.startsWith('hormuz');
    const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

    for (let py = 0; py < sz; py++) {
      const v = py / sz;
      for (let px = 0; px < sz; px++) {
        const u = px / sz;
        // Domain-warped organic topographic elevation + directional top-left sun hillshading!
        const w1 = _pfbm(u, v, 4, seed);
        const w2 = _pfbm(u + w1 * 0.16, v - w1 * 0.14, 8, seed + 43);
        const grain = _pnoise(u * 32, v * 32, 32, seed + 97);
        const elev = Math.max(0, Math.min(1, w1 * 0.56 + w2 * 0.36 + (grain - 0.5) * 0.14));
        // Directional hillshade slope from top-left
        const eNW = _pfbm(((u - 0.008) + 1) % 1, ((v - 0.008) + 1) % 1, 4, seed) * 0.56
                  + _pfbm(((u - 0.008) + 1) % 1 + w1 * 0.16, ((v - 0.008) + 1) % 1 - w1 * 0.14, 8, seed + 43) * 0.36;
        const shade = Math.max(-0.22, Math.min(0.24, (elev - eNW) * 2.6));

        let rgb = elev < 0.52 ? lerp3(pal.lo, pal.mid, elev / 0.52) : lerp3(pal.mid, pal.hi, (elev - 0.52) / 0.48);

        // Biome-specific micro-details (cracked alkali salt veins, pine canopy dither, scrub dots, night city lights!)
        if (!isNight) {
          if (theme === 'pax' && w2 > 0.56 && grain > 0.48) {
            rgb = lerp3(rgb, pal.accent, 0.52); // dense pine clusters
          } else if ((theme === 'chinalake' || theme === 'area51') && Math.abs(w2 - 0.50) < 0.032) {
            rgb = lerp3(rgb, pal.accent, 0.34); // pale alkali dry-lakebed veins
          } else if (theme === 'hormuz_z4' && Math.abs(w2 - 0.52) < 0.034 && grain > 0.62) {
            rgb = lerp3(rgb, pal.accent, 0.44); // subtle glowing oil-fire basalt fissure veins
          } else if (isHormuz && Math.abs(w2 - 0.52) < 0.04) {
            rgb = lerp3(rgb, pal.accent, 0.38); // rocky Zagros desert wadi canyons
          } else if ((theme === 'coronado' || theme === 'miramar') && grain > 0.78 && elev < 0.65) {
            rgb = lerp3(rgb, pal.accent, 0.32); // chaparral scrub stippling
          }
        } else {
          if ((theme === 'coronado' || theme === 'miramar' || isHormuz) && w2 > 0.64 && grain > 0.89) {
            rgb = lerp3(rgb, pal.accent, 0.72); // subtle midnight coastal city street-light glints
          } else if (theme === 'area51' && w2 > 0.66 && grain > 0.94) {
            rgb = lerp3(rgb, pal.accent, 0.55); // faint emerald desert sensor pings
          }
        }

        const mult = 1 + shade;
        const idx = (py * sz + px) * 4;
        d[idx]     = Math.max(0, Math.min(255, Math.round(rgb[0] * mult)));
        d[idx + 1] = Math.max(0, Math.min(255, Math.round(rgb[1] * mult)));
        d[idx + 2] = Math.max(0, Math.min(255, Math.round(rgb[2] * mult)));
        d[idx + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }
  function getLandPattern(targetCtx, theme, isNight) {
    const key = `${theme}_${isNight ? 'n' : 'd'}`;
    if (!_landTileCache[key]) _landTileCache[key] = bakeLandTile(theme, isNight);
    if (!_landPatCache[key]) _landPatCache[key] = targetCtx.createPattern(_landTileCache[key], 'repeat');
    return _landPatCache[key];
  }

  // Cached 64x64 radial glow sprites (replaces per-frame ctx.createRadialGradient in hot render loops)
  const _glowCache = {};
  function getGlowSprite(key = 'exhaust_amber') {
    if (_glowCache[key]) return _glowCache[key];
    const sz = 64;
    const half = sz * 0.5;
    const c = document.createElement('canvas');
    c.width = sz;
    c.height = sz;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(half, half, 2, half, half, half);
    if (key === 'ab_blue') {
      gr.addColorStop(0, 'rgba(125, 211, 252, 0.78)');
      gr.addColorStop(0.55, 'rgba(56, 189, 248, 0.30)');
      gr.addColorStop(1, 'rgba(14, 165, 233, 0)');
    } else if (key === 'exhaust_amber') {
      gr.addColorStop(0, 'rgba(253, 224, 71, 0.68)');
      gr.addColorStop(0.55, 'rgba(249, 115, 22, 0.26)');
      gr.addColorStop(1, 'rgba(234, 88, 12, 0)');
    } else if (key === 'foo_orb') {
      gr.addColorStop(0, 'rgba(236, 253, 245, 0.96)');
      gr.addColorStop(0.38, 'rgba(52, 211, 153, 0.78)');
      gr.addColorStop(0.72, 'rgba(6, 182, 212, 0.28)');
      gr.addColorStop(1, 'rgba(6, 182, 212, 0)');
    } else {
      gr.addColorStop(0, key);
      gr.addColorStop(1, 'rgba(2, 6, 23, 0)');
    }
    g.fillStyle = gr;
    g.beginPath();
    g.arc(half, half, half, 0, Math.PI * 2);
    g.fill();
    _glowCache[key] = c;
    return c;
  }

  return {
    cloudsTop:    [11, 29, 47].map(s => bakeWispyCloud(s, CLOUD_PAL_TOP, false)),
    cloudsUnder:  [11, 29, 47].map(s => bakeWispyCloud(s, CLOUD_PAL_UNDER, false)),
    cloudsSuper:  [11, 29, 47].map(s => bakeWispyCloud(s, CLOUD_PAL_SUPER, false)),
    cloudShadows: [11, 29, 47].map(s => bakeWispyCloud(s, CLOUD_PAL_TOP, true)),
    oceanTile, oceanShimmerTile, oceanFoamTile, carrierWakeTex, shipWakeTex, bowWaveTex, firePuffs, smokePuffs, cyanFirePuffs,
    getLandPattern,
    getGlowSprite,
    pickupEmblem, pickupCredit,
    pickupIntelA: bakeIntel('#ef4444'),
    pickupIntelB: bakeIntel('#fde047'),
    pickupPart, pickupXp
  };
}
