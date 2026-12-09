/**
 * Coronado Cowboys: Bi-Directional Surface Vessel Hydrodynamics Engine
 *
 * Couples surface ships directly to seaScapeEngine.js's procedural wave math:
 *  - Mirrors seaScapeEngine.js macro swell & Zone 4 breaking roller height in JS
 *  - 4-point hull buoyancy sampling (Bow, Stern, Port, Starboard) driving a mass-scaled
 *    2nd-order damped spring oscillator per vessel displacement class:
 *      * carrier  (94,000 t): stately subtle heave & roll in calm seas, heavy majestic lift in storms
 *      * escort   ( 9,500 t): rhythmic nautical cross-swell roll, pitch & bow spray
 *      * corvette (   500 t): lively pronounced pitching, rolling & crest-slamming
 *      * skiff    (    45 t): dramatic bobbing & leaping over wave crests
 *  - Dynamic roll/pitch 2.5D hull perspective transform + alpha-locked specular roll glint
 *  - Airborne white bow-slam V-spray plumes & forecastle green-water wash
 */

import { LOCKED_WIND_ANGLE } from './seaScapeEngine.js';

export const VESSEL_HYDRO_CLASSES = Object.freeze({
  carrier: Object.freeze({
    id: 'carrier',
    rollGain: 0.22,
    pitchGain: 0.18,
    heaveGain: 0.013,
    natFreq: 1.50,
    damping: 0.76,
    sprayThreshold: 0.042,
    sprayScale: 1.55
  }),
  escort: Object.freeze({
    id: 'escort',
    rollGain: 0.72,
    pitchGain: 0.58,
    heaveGain: 0.032,
    natFreq: 2.80,
    damping: 0.56,
    sprayThreshold: 0.048,
    sprayScale: 1.15
  }),
  corvette: Object.freeze({
    id: 'corvette',
    rollGain: 1.32,
    pitchGain: 1.12,
    heaveGain: 0.056,
    natFreq: 4.35,
    damping: 0.44,
    sprayThreshold: 0.056,
    sprayScale: 0.78
  }),
  skiff: Object.freeze({
    id: 'skiff',
    rollGain: 1.72,
    pitchGain: 1.50,
    heaveGain: 0.078,
    natFreq: 5.70,
    damping: 0.36,
    sprayThreshold: 0.064,
    sprayScale: 0.55
  })
});

const fract = (x) => x - Math.floor(x);
function hash21(px, py) {
  let x = fract(px * 123.34);
  let y = fract(py * 456.21);
  const d = x * (x + 45.32) + y * (y + 45.32);
  x += d;
  y += d;
  return fract(x * y);
}
function vnoise(px, py) {
  const ix = Math.floor(px);
  const iy = Math.floor(py);
  const fx = px - ix;
  const fy = py - iy;
  const ux = fx * fx * fx * (fx * (fx * 6.0 - 15.0) + 10.0);
  const uy = fy * fy * fy * (fy * (fy * 6.0 - 15.0) + 10.0);
  const a = hash21(ix, iy);
  const b = hash21(ix + 1, iy);
  const c = hash21(ix, iy + 1);
  const d = hash21(ix + 1, iy + 1);
  return (a + (b - a) * ux) * (1.0 - uy) + (c + (d - c) * ux) * uy;
}
function fbm2(px, py) {
  // Mirrors GLSL mat2(0.80, -0.60, 0.60, 0.80) (column-major) in seaScapeEngine.js
  const rx = 0.80 * px + 0.60 * py;
  const ry = -0.60 * px + 0.80 * py;
  return 0.65 * vnoise(px, py) + 0.35 * vnoise(rx * 2.04 + 13.7, ry * 2.04 + 29.1);
}
function ridged3(px, py) {
  let v = 0.0;
  let a = 0.54;
  let x = px;
  let y = py;
  for (let i = 0; i < 3; i++) {
    const d = vnoise(x, y) * 2.0 - 1.0;
    const r = Math.max(0.0, 1.0 - Math.sqrt(d * d + 0.045));
    v += a * r * r;
    const nx = (0.80 * x + 0.60 * y) * 1.92 + 11.3;
    const ny = (-0.60 * x + 0.80 * y) * 1.92 + 27.9;
    x = nx;
    y = ny;
    a *= 0.48;
  }
  return v;
}
function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / Math.max(1e-6, e1 - e0)));
  return t * t * (3 - 2 * t);
}

/**
 * Samples the live Mode 1 True-Scale 3-Cascade sea surface height at world coordinates (worldX, worldY)
 * using the exact macro swell, wind-wave, and Zone 4 breaking roller formula from seaScapeEngine.js.
 */
export function sampleSeaHeightWorld(worldX, worldY, {
  time = 0,
  seaState = 0.44,
  rollerAmt = 0.0,
  steamOffX = 0,
  steamOffY = 0,
  waveScale = 1.0
} = {}) {
  const ws = Math.max(0.35, Number(waveScale) || 1.0);
  const px = (worldX - steamOffX) / ws;
  const py = (worldY - steamOffY) / ws;
  const ca = Math.cos(LOCKED_WIND_ANGLE);
  const sa = Math.sin(LOCKED_WIND_ANGLE);
  // Mirrors GLSL mat2(ca, -sa, sa, ca) * pPx
  const wpx = ca * px + sa * py;
  const wpy = -sa * px + ca * py;

  // Cascade 1: Broad open-ocean groundswells (~480px = 130m)
  const macroX = wpx * 0.00205;
  const macroY = wpy * 0.00205;
  const mWarpX = (fbm2(macroX * 0.45 + time * 0.025, macroY * 0.45 - time * 0.018) - 0.5) * 1.15;
  const mWarpY = (fbm2(macroX * 0.45 - time * 0.020 + 7.3, macroY * 0.45 + time * 0.024 + 7.3) - 0.5) * 1.15;

  const swellA = ridged3((macroX + mWarpX) * 0.76 + time * 0.075, (macroY + mWarpY) * 1.24 + time * 0.036);
  const bx0 = macroX - mWarpX * 0.48;
  const by0 = macroY - mWarpY * 0.48;
  const rbx = 0.76 * bx0 + 0.65 * by0;
  const rby = -0.65 * bx0 + 0.76 * by0;
  const swellB = ridged3(rbx * 0.88 - time * 0.055 + 14.2, rby * 0.68 + time * 0.068 + 14.2);

  const packet = 0.68 + 0.32 * fbm2(macroX * 0.28 + time * 0.02 + 3.1, macroY * 0.28 - time * 0.015 + 3.1);
  const amp = 0.85 + seaState * 0.85;
  const macroH = (swellA * 0.68 + swellB * 0.44) * amp * packet;

  // Cascade 2: Directional wind-waves (~115px = 31m)
  const midX = wpx * 0.0085 + mWarpX * 0.85;
  const midY = wpy * 0.0085 + mWarpY * 0.85;
  const midA = ridged3(midX * 0.85 + time * 0.20, midY * 1.28 - time * 0.12);
  const midH = midA * (0.24 * (0.48 + seaState * 0.52));

  let h = macroH + midH;

  // Zone 4 outer-storm breaking roller walls (~540px)
  if (rollerAmt > 0.005) {
    const bend = (fbm2(wpx * 0.0016 + time * 0.028, wpy * 0.0022 - time * 0.020) - 0.5) * 2.9;
    const ph = wpx * 0.0108 + bend - time * 0.95;
    const psi = ph + 0.42 * Math.sin(ph);
    const u = 0.5 + 0.5 * Math.sin(psi);
    const setMask = smoothstep(0.36, 0.74, fbm2(wpx * 0.0014 - time * 0.04 + 6.4, wpy * 0.0020 + time * 0.02 + 6.4));
    h += Math.pow(u, 2.3) * 0.92 * setMask * rollerAmt;
  }
  return h;
}

export function createVesselHydroState(vesselClass = 'escort') {
  return {
    vesselClass: VESSEL_HYDRO_CLASSES[vesselClass] ? vesselClass : 'escort',
    roll: 0,
    rollVel: 0,
    pitch: 0,
    pitchVel: 0,
    heave: 0,
    heaveVel: 0,
    bowSlam: 0,
    lastFrameId: -1
  };
}

/**
 * Steps a single vessel's 4-point buoyancy oscillator and returns bow-slam spray trigger info.
 */
export function stepVesselHydrodynamics(hydro, {
  dt = 0.016,
  frameId = 0,
  x = 0,
  y = 0,
  heading = -Math.PI * 0.5,
  halfLen = 100,
  halfBeam = 30,
  speedNorm = 0.7,
  time = 0,
  seaState = 0.44,
  rollerAmt = 0,
  steamOffX = 0,
  steamOffY = 0,
  waveScale = 1.0
} = {}) {
  if (!hydro) return { emitSpray: false, sprayIntensity: 0, bowX: x, bowY: y, sprayScale: 1 };
  if (frameId && hydro.lastFrameId === frameId) {
    return { emitSpray: false, sprayIntensity: 0, bowX: x, bowY: y, sprayScale: 1 };
  }
  hydro.lastFrameId = frameId;

  const stepDt = Math.max(0.001, Math.min(0.05, Number(dt) || 0.016));
  const cfg = VESSEL_HYDRO_CLASSES[hydro.vesselClass] || VESSEL_HYDRO_CLASSES.escort;
  const fx = Math.cos(heading);
  const fy = Math.sin(heading);
  const rx = -fy;
  const ry = fx;

  const sampleOpts = { time, seaState, rollerAmt, steamOffX, steamOffY, waveScale };
  const hBow = sampleSeaHeightWorld(x + fx * halfLen, y + fy * halfLen, sampleOpts);
  const hStern = sampleSeaHeightWorld(x - fx * halfLen, y - fy * halfLen, sampleOpts);
  const hStbd = sampleSeaHeightWorld(x + rx * halfBeam, y + ry * halfBeam, sampleOpts);
  const hPort = sampleSeaHeightWorld(x - rx * halfBeam, y - ry * halfBeam, sampleOpts);

  // Normalize height differentials by hull length & beam so roll/pitch track physical wave slope across true-scale 480px swells
  const pitchSlope = (hBow - hStern) * (240 / Math.max(48, halfLen * 2));
  const rollSlope = (hStbd - hPort) * (110 / Math.max(22, halfBeam * 2));

  const seaBoost = 0.65 + seaState * 0.85 + rollerAmt * 0.48;
  const targetPitch = pitchSlope * cfg.pitchGain * seaBoost * 0.78;
  const targetRoll = rollSlope * cfg.rollGain * seaBoost * 0.96;
  const targetHeave = ((hBow + hStern + hStbd + hPort) * 0.25 - 0.55) * cfg.heaveGain * seaBoost;

  const k = cfg.natFreq * cfg.natFreq;
  const c = 2.0 * cfg.damping * cfg.natFreq;

  hydro.pitchVel += ((targetPitch - hydro.pitch) * k - hydro.pitchVel * c) * stepDt;
  hydro.pitch = Math.max(-0.52, Math.min(0.52, hydro.pitch + hydro.pitchVel * stepDt));

  hydro.rollVel += ((targetRoll - hydro.roll) * k - hydro.rollVel * c) * stepDt;
  hydro.roll = Math.max(-0.56, Math.min(0.56, hydro.roll + hydro.rollVel * stepDt));

  hydro.heaveVel += ((targetHeave - hydro.heave) * k - hydro.heaveVel * c) * stepDt;
  hydro.heave = Math.max(-0.08, Math.min(0.09, hydro.heave + hydro.heaveVel * stepDt));

  const spd = Math.max(0, Math.min(1.3, Number(speedNorm) || 0));
  const plunge = Math.max(0, -hydro.pitchVel) * (0.45 + 0.55 * spd) + Math.max(0, hBow - 0.88) * 0.34 * spd;
  let emitSpray = false;
  let sprayIntensity = 0;
  if (plunge > cfg.sprayThreshold && Math.random() < Math.min(0.45, plunge * 2.4)) {
    sprayIntensity = Math.min(1.0, plunge * 2.2);
    hydro.bowSlam = Math.min(1.0, Math.max(hydro.bowSlam, sprayIntensity));
    emitSpray = true;
  }
  hydro.bowSlam = Math.max(0, hydro.bowSlam - stepDt * 2.0);

  return {
    emitSpray,
    sprayIntensity,
    bowX: x + fx * (halfLen * 0.96),
    bowY: y + fy * (halfLen * 0.96),
    sprayScale: cfg.sprayScale
  };
}

/**
 * Computes the 2.5D top-down roll/pitch/heave transform scalars for a surface vessel.
 */
export function computeVesselTransform25D(hydro) {
  if (!hydro) {
    return { scaleX: 1, scaleY: 1, skewY: 0, heaveScale: 1, shiftX: 0, shiftY: 0, rollRad: 0, pitchRad: 0 };
  }
  const rollRad = Math.max(-0.48, Math.min(0.48, (hydro.roll || 0) * 1.10));
  const pitchRad = Math.max(-0.42, Math.min(0.42, (hydro.pitch || 0) * 0.92));
  const heaveScale = 1.0 + Math.max(-0.06, Math.min(0.07, hydro.heave || 0));
  return {
    scaleX: Math.cos(rollRad * 0.82),
    scaleY: Math.cos(pitchRad * 0.72),
    skewY: rollRad * 0.12,
    heaveScale,
    shiftX: rollRad * 7.5,
    shiftY: -pitchRad * 6.0,
    rollRad,
    pitchRad
  };
}

export function createBowSprayPool(maxItems = 140) {
  return { items: [], maxItems };
}

export function pushBowSprayBurst(pool, { x, y, heading, intensity = 0.7, scale = 1.0, isNight = false }) {
  if (!pool || !pool.items) return;
  const count = Math.min(8, Math.max(2, Math.round(2 + intensity * 5)));
  const fx = Math.cos(heading);
  const fy = Math.sin(heading);
  const rx = -fy;
  const ry = fx;
  for (let i = 0; i < count; i++) {
    const side = (i % 2 === 0 ? 1 : -1) * (0.45 + Math.random() * 0.75);
    const latSpd = (34 + Math.random() * 62) * scale * (0.6 + intensity * 0.6);
    const aftSpd = -(22 + Math.random() * 44) * scale;
    pool.items.push({
      x: x + rx * side * (4 * scale) + fx * (Math.random() * 6),
      y: y + ry * side * (4 * scale) + fy * (Math.random() * 6),
      vx: rx * side * latSpd + fx * aftSpd,
      vy: ry * side * latSpd + fy * aftSpd,
      r: (3.4 + Math.random() * 5.4) * scale,
      life: 0.44 + Math.random() * 0.34,
      maxLife: 0.78,
      isNight
    });
  }
  if (pool.items.length > pool.maxItems) {
    pool.items.splice(0, pool.items.length - pool.maxItems);
  }
}

export function stepAndDrawBowSprays(ctx, pool, dt, windVx = 0, windVy = 0) {
  if (!pool || !pool.items || pool.items.length === 0) return;
  const stepDt = Math.max(0.001, Math.min(0.05, Number(dt) || 0.016));
  const items = pool.items;
  for (let i = items.length - 1; i >= 0; i--) {
    const s = items[i];
    s.x += (s.vx + windVx * 0.35) * stepDt;
    s.y += (s.vy + windVy * 0.35) * stepDt;
    s.vx *= Math.pow(0.20, stepDt);
    s.vy *= Math.pow(0.24, stepDt);
    s.r += stepDt * 10.5;
    s.life -= stepDt;
    if (s.life <= 0) {
      items.splice(i, 1);
      continue;
    }
    if (ctx) {
      const t = Math.max(0, s.life / s.maxLife);
      const alpha = t * t * (s.isNight ? 0.52 : 0.74);
      if (alpha < 0.02) continue;
      const grad = ctx.createRadialGradient(s.x, s.y, 0.5, s.x, s.y, s.r);
      const col = s.isNight ? '186, 224, 255' : '248, 252, 255';
      grad.addColorStop(0, `rgba(${col}, ${alpha.toFixed(3)})`);
      grad.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
