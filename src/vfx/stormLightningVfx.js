/**
 * Coronado Cowboys — Zone 3 & Zone 4 Storm Lightning VFX Engine
 *
 * Drives both:
 * 1. Localized 3D GPU point-light uniforms (`flashPos`, `flashAmt`, `flashCol`)
 *    for `seaScapeEngine.js` so nearby 3D ocean wave slopes, whitecaps, and
 *    breaking rollers flash into sharp relief without blinding the viewport.
 * 2. World-space anchored procedural forked cloud-to-sea bolts and cloud-deck
 *    spiderweb sheet arcs with authentic double-flicker restrike envelopes.
 *
 * Escalation:
 * - Zone 1 / Zone 2 / Hormuz / Night Ops: Inactive (keeps Night Ops calm & moonlit)
 * - Zone 3 (Dark Storm, >= 34 NM): Cold electric blue-white strikes & sheet lightning
 * - Zone 4 (Blood-Red Outer, >= 74 NM): Faster searing crimson-white supercell forks
 */

import { isOceanTheaterTheme } from './seaScapeEngine.js';

export const STORM_LIGHTNING_PALETTES = Object.freeze({
  z3: Object.freeze({
    col: Object.freeze([0.72, 0.90, 1.00]),
    hex: '#7dd3fc',
    stormRate: 0.65,
    minGap: 4.2,
    gapSpan: 4.2
  }),
  z4: Object.freeze({
    col: Object.freeze([1.00, 0.58, 0.52]),
    hex: '#fda4af',
    stormRate: 1.00,
    minGap: 2.3,
    gapSpan: 2.9
  })
});

/**
 * Resolves whether storm lightning is active for the current theater, radial
 * distance (NM), threat level, and Night Ops flag.
 */
export function resolveStormLightningConfig({
  theme = 'ocean',
  distNM = null,
  threatLvl = 0,
  isNight = false,
  usesRingZones = true
} = {}) {
  if (isNight || theme === 'hormuz' || !usesRingZones || !isOceanTheaterTheme(theme)) {
    return { active: false, stormRate: 0, isZ4: false, col: STORM_LIGHTNING_PALETTES.z3.col, hex: STORM_LIGHTNING_PALETTES.z3.hex, minGap: 99, gapSpan: 0 };
  }

  let isZ3 = false;
  let isZ4 = false;
  if (typeof distNM === 'number' && Number.isFinite(distNM)) {
    if (distNM >= 74) isZ4 = true;
    else if (distNM >= 34) isZ3 = true;
  } else {
    const lvl = Number(threatLvl) || 0;
    if (lvl >= 4) isZ4 = true;
    else if (lvl === 3) isZ3 = true;
  }

  if (isZ4) {
    return { active: true, isZ4: true, ...STORM_LIGHTNING_PALETTES.z4 };
  }
  if (isZ3) {
    return { active: true, isZ4: false, ...STORM_LIGHTNING_PALETTES.z3 };
  }
  return { active: false, stormRate: 0, isZ4: false, col: STORM_LIGHTNING_PALETTES.z3.col, hex: STORM_LIGHTNING_PALETTES.z3.hex, minGap: 99, gapSpan: 0 };
}

/**
 * Realistic double-flicker lightning intensity envelope:
 * razor-sharp initial spike -> brief dip -> secondary restrike -> smooth decay.
 */
export function evalLightningEnvelope(age, duration = 0.45) {
  if (age < 0 || age > duration || duration <= 0) return 0;
  if (age < 0.032) return age / 0.032;
  if (age < 0.088) return 1.0 - ((age - 0.032) / 0.056) * 0.72;
  if (age < 0.132) return 0.28 + ((age - 0.088) / 0.044) * 0.54;
  const tail = (age - 0.132) / Math.max(0.05, duration - 0.132);
  return 0.82 * Math.pow(Math.max(0, 1 - tail), 2.15);
}

/**
 * Recursive midpoint-displacement jagged bolt polyline generator.
 */
export function buildJaggedBoltPath(x0, y0, x1, y1, jitter = 26, depth = 4, rng = Math.random) {
  const pts = [{ x: x0, y: y0 }, { x: x1, y: y1 }];
  for (let d = 0; d < depth; d++) {
    const next = [pts[0]];
    const scale = jitter / Math.pow(1.85, d);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const off = (rng() - 0.5) * 2 * scale;
      next.push({ x: mx + nx * off, y: my + ny * off }, b);
    }
    pts.length = 0;
    pts.push(...next);
  }
  return pts;
}

/**
 * Projects a world-space strike point `(wx, wy)` into the Sea-Scape fragment
 * shader's `centered` coordinate space (`x` in `[-aspect/2, +aspect/2]`, `y` up).
 */
export function worldToSeaFlashPos(wx, wy, camX, camY, viewWorldH) {
  const h = Math.max(1, Number(viewWorldH) || 600);
  return [
    (wx - camX) / h,
    -(wy - camY) / h
  ];
}

export function createStormLightningController({ rng = Math.random } = {}) {
  let activeBolt = null;
  let nextDelay = 1.6;
  let lastTime = -1;
  let wasInStorm = false;

  function triggerStrike({
    camX = 0,
    camY = 0,
    W = 960,
    H = 540,
    isZ4 = false,
    altBlend = 0,
    forceKind = null
  } = {}) {
    const pal = isZ4 ? STORM_LIGHTNING_PALETTES.z4 : STORM_LIGHTNING_PALETTES.z3;
    const forkChance = altBlend > 0.5 ? 0.24 : (isZ4 ? 0.64 : 0.45);
    const kind = forceKind || (rng() < forkChance ? 'fork' : 'sheet');

    // Strike somewhere cleanly inside the visible storm viewport (world-anchored)
    const wx = camX + (rng() - 0.5) * W * 0.78;
    const wy = kind === 'fork'
      ? camY + (rng() - 0.32) * H * 0.62
      : camY + (rng() - 0.5) * H * 0.66;

    const branches = [];
    if (kind === 'fork') {
      const topX = wx + (rng() - 0.5) * W * 0.26;
      const topY = camY - H * 0.58;
      const main = buildJaggedBoltPath(topX, topY, wx, wy, Math.max(24, H * 0.055), 4, rng);
      branches.push({ pts: main, width: isZ4 ? 3.0 : 2.5, alpha: 1.0 });

      const forkCount = isZ4 ? 3 : 2;
      for (let f = 0; f < forkCount; f++) {
        const idx = Math.floor(main.length * (0.22 + rng() * 0.48));
        const origin = main[Math.min(main.length - 2, Math.max(1, idx))];
        const ang = (rng() < 0.5 ? -1 : 1) * (0.38 + rng() * 0.62) + Math.PI * 0.5;
        const len = (0.20 + rng() * 0.28) * H;
        const fx = origin.x + Math.cos(ang) * len;
        const fy = origin.y + Math.sin(ang) * len;
        branches.push({
          pts: buildJaggedBoltPath(origin.x, origin.y, fx, fy, Math.max(14, H * 0.03), 3, rng),
          width: 1.35,
          alpha: 0.72
        });
      }
    } else {
      const armCount = isZ4 ? 4 : 3;
      for (let a = 0; a < armCount; a++) {
        const ang = (a / armCount) * Math.PI * 2 + (rng() - 0.5) * 0.75;
        const len = W * (0.14 + rng() * 0.16);
        const ex = wx + Math.cos(ang) * len;
        const ey = wy + Math.sin(ang) * len * 0.60;
        branches.push({
          pts: buildJaggedBoltPath(wx, wy, ex, ey, Math.max(16, H * 0.035), 3, rng),
          width: a === 0 ? 1.9 : 1.2,
          alpha: 0.68
        });
      }
    }

    activeBolt = {
      kind,
      wx,
      wy,
      age: 0,
      duration: kind === 'fork' ? 0.46 : 0.42,
      power: kind === 'fork' ? (isZ4 ? 1.16 : 0.98) : (isZ4 ? 0.90 : 0.74),
      col: [pal.col[0], pal.col[1], pal.col[2]],
      hex: pal.hex,
      branches
    };
    return activeBolt;
  }

  function step({
    time = 0,
    dt = null,
    camX = 0,
    camY = 0,
    W = 960,
    H = 540,
    theme = 'ocean',
    distNM = null,
    threatLvl = 0,
    isNight = false,
    usesRingZones = true,
    altBlend = 0
  } = {}) {
    let stepDt = dt;
    if (typeof stepDt !== 'number' || !Number.isFinite(stepDt)) {
      stepDt = lastTime >= 0 ? Math.min(0.08, Math.max(0, time - lastTime)) : 0.016;
    } else {
      stepDt = Math.min(0.08, Math.max(0, stepDt));
    }
    lastTime = time;

    const cfg = resolveStormLightningConfig({ theme, distNM, threatLvl, isNight, usesRingZones });
    if (cfg.active) {
      if (!wasInStorm) {
        // Trigger a welcoming atmospheric bolt shortly after crossing into Z3 or Z4
        nextDelay = Math.min(nextDelay, 1.15);
        wasInStorm = true;
      }
      nextDelay -= stepDt;
      if (nextDelay <= 0) {
        triggerStrike({ camX, camY, W, H, isZ4: cfg.isZ4, altBlend });
        nextDelay = cfg.minGap + rng() * cfg.gapSpan;
      }
    } else {
      wasInStorm = false;
      nextDelay = 1.4;
    }

    if (activeBolt) {
      activeBolt.age += stepDt;
      if (activeBolt.age >= activeBolt.duration) {
        activeBolt = null;
      }
    }

    return getFlashUniforms({ camX, camY, H });
  }

  function getFlashUniforms({ camX = 0, camY = 0, H = 540 } = {}) {
    if (!activeBolt) {
      return { flashPos: [0, 0], flashAmt: 0, flashCol: [0.72, 0.90, 1.00] };
    }
    const env = evalLightningEnvelope(activeBolt.age, activeBolt.duration);
    if (env <= 0.002) {
      return { flashPos: [0, 0], flashAmt: 0, flashCol: activeBolt.col };
    }
    return {
      flashPos: worldToSeaFlashPos(activeBolt.wx, activeBolt.wy, camX, camY, H),
      flashAmt: env * activeBolt.power,
      flashCol: activeBolt.col
    };
  }

  function drawWorld(ctx, { H = 540 } = {}) {
    if (!ctx || !activeBolt) return;
    const env = evalLightningEnvelope(activeBolt.age, activeBolt.duration);
    if (env <= 0.01) return;

    const { wx, wy, kind, col, branches } = activeBolt;
    const rgb = `${Math.round(col[0] * 255)}, ${Math.round(col[1] * 255)}, ${Math.round(col[2] * 255)}`;
    const scale = Math.max(0.75, H / 480);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1. Soft atmospheric cloud-deck bloom around the strike zone
    const haloR = (kind === 'sheet' ? 210 : 165) * scale * (0.86 + 0.20 * env);
    const halo = ctx.createRadialGradient(wx, wy, 4, wx, wy, haloR);
    halo.addColorStop(0, `rgba(255, 255, 255, ${(env * (kind === 'fork' ? 0.40 : 0.26)).toFixed(3)})`);
    halo.addColorStop(0.28, `rgba(${rgb}, ${(env * (kind === 'fork' ? 0.28 : 0.22)).toFixed(3)})`);
    halo.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(wx, wy, haloR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Layered electric bolt filaments (atmospheric glow -> crisp electric tint -> razor white core)
    const passes = [
      { mult: 4.8 * scale, color: `rgba(${rgb}, ${(env * 0.25).toFixed(3)})` },
      { mult: 2.1 * scale, color: `rgba(${rgb}, ${(env * 0.62).toFixed(3)})` },
      { mult: 0.85 * scale, color: `rgba(255, 255, 255, ${(env * (kind === 'fork' ? 0.96 : 0.72)).toFixed(3)})` }
    ];
    for (const pass of passes) {
      ctx.strokeStyle = pass.color;
      for (const b of branches) {
        ctx.lineWidth = Math.max(0.8, b.width * pass.mult);
        ctx.globalAlpha = b.alpha;
        ctx.beginPath();
        ctx.moveTo(b.pts[0].x, b.pts[0].y);
        for (let i = 1; i < b.pts.length; i++) {
          ctx.lineTo(b.pts[i].x, b.pts[i].y);
        }
        ctx.stroke();
      }
    }

    // 3. Hot sea-surface impact flash where a forked cloud-to-sea bolt strikes the waves
    if (kind === 'fork' && env > 0.18) {
      ctx.globalAlpha = 1;
      const impR = 30 * scale;
      const imp = ctx.createRadialGradient(wx, wy, 1, wx, wy, impR);
      imp.addColorStop(0, `rgba(255, 255, 255, ${(env * 0.95).toFixed(3)})`);
      imp.addColorStop(0.45, `rgba(${rgb}, ${(env * 0.55).toFixed(3)})`);
      imp.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = imp;
      ctx.beginPath();
      ctx.arc(wx, wy, impR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function clear() {
    activeBolt = null;
    wasInStorm = false;
    nextDelay = 1.4;
    lastTime = -1;
  }

  function getActiveBolt() {
    return activeBolt;
  }

  return {
    step,
    triggerStrike,
    getFlashUniforms,
    drawWorld,
    clear,
    getActiveBolt
  };
}
