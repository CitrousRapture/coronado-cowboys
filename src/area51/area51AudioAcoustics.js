// Procedural WebAudio Spatial Acoustics, Convolution Reverb, Stratum Ambience & S-4 Propulsion Engine
// Coronado Cowboys - Level 3 (Area 51 Descent)
// Zero external audio files. Pure-JS deterministic acoustic math + WebAudio DSP graph builders.

export const STRATUM_ACOUSTIC_PROFILES = Object.freeze({
  1: Object.freeze({
    id: 1,
    name: 'Cheyenne Hangar & Concrete Tunnels',
    rt60: 2.25,
    preDelayMs: 18,
    earlyCount: 14,
    earlySpreadMs: 88,
    dampHz: 4800,
    lowBoostDb: 4.5,
    wetLevel: 0.42,
    brightTail: 0.68,
    modDepth: 0.0,
    droneHz: 59.8,
    ambLevel: 0.24
  }),
  2: Object.freeze({
    id: 2,
    name: 'Fractured Basalt Excavation',
    rt60: 3.10,
    preDelayMs: 26,
    earlyCount: 16,
    earlySpreadMs: 118,
    dampHz: 3200,
    lowBoostDb: 6.0,
    wetLevel: 0.50,
    brightTail: 0.48,
    modDepth: 0.08,
    droneHz: 46.0,
    ambLevel: 0.27
  }),
  3: Object.freeze({
    id: 3,
    name: 'Calcified Ossuary Cathedral',
    rt60: 4.40,
    preDelayMs: 38,
    earlyCount: 18,
    earlySpreadMs: 155,
    dampHz: 4200,
    lowBoostDb: 3.5,
    wetLevel: 0.62,
    brightTail: 0.64,
    modDepth: 0.14,
    droneHz: 41.2,
    ambLevel: 0.29
  }),
  4: Object.freeze({
    id: 4,
    name: 'Vascular Organic Labyrinth',
    rt60: 2.65,
    preDelayMs: 16,
    earlyCount: 12,
    earlySpreadMs: 74,
    dampHz: 1550,
    lowBoostDb: 7.5,
    wetLevel: 0.54,
    brightTail: 0.24,
    modDepth: 0.32,
    droneHz: 36.7,
    ambLevel: 0.31
  }),
  5: Object.freeze({
    id: 5,
    name: 'Living Core Abyssal Vault',
    rt60: 5.20,
    preDelayMs: 46,
    earlyCount: 20,
    earlySpreadMs: 180,
    dampHz: 3700,
    lowBoostDb: 6.5,
    wetLevel: 0.66,
    brightTail: 0.58,
    modDepth: 0.26,
    droneHz: 32.7,
    ambLevel: 0.33
  })
});

function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  return v < lo ? lo : v > hi ? hi : v;
}

function normalizeStratum(stratum) {
  const n = Math.round(Number(stratum));
  if (!Number.isFinite(n)) return 1;
  return n < 1 ? 1 : n > 5 ? 5 : n;
}

function mulberry32(seed) {
  let a = (Number(seed) >>> 0) || 1;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function extractVec3(pos) {
  if (!pos) return null;
  if (Array.isArray(pos) || ArrayBuffer.isView(pos)) {
    if (pos.length < 3) return null;
    const x = Number(pos[0]);
    const y = Number(pos[1]);
    const z = Number(pos[2]);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return null;
    return [x, y, z];
  }
  if (typeof pos === 'object') {
    const x = Number(pos.x);
    const y = Number(pos.y);
    const z = Number(pos.z);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return null;
    return [x, y, z];
  }
  return null;
}

function safeSetParam(param, value, time) {
  if (!param || !Number.isFinite(value)) return;
  try {
    if (typeof param.setValueAtTime === 'function' && Number.isFinite(time)) {
      param.setValueAtTime(value, time);
    } else {
      param.value = value;
    }
  } catch {
    try { param.value = value; } catch { /* noop */ }
  }
}

function safeRampTarget(param, value, startTime, timeConstant) {
  if (!param || !Number.isFinite(value)) return;
  const tc = Math.max(0.005, Number.isFinite(timeConstant) ? timeConstant : 0.05);
  try {
    if (typeof param.setTargetAtTime === 'function' && Number.isFinite(startTime)) {
      param.setTargetAtTime(value, startTime, tc);
    } else if (typeof param.linearRampToValueAtTime === 'function' && Number.isFinite(startTime)) {
      param.linearRampToValueAtTime(value, startTime + tc * 3);
    } else {
      param.value = value;
    }
  } catch {
    try { param.value = value; } catch { /* noop */ }
  }
}

function safeLinearRamp(param, value, endTime) {
  if (!param || !Number.isFinite(value)) return;
  try {
    if (typeof param.linearRampToValueAtTime === 'function' && Number.isFinite(endTime)) {
      param.linearRampToValueAtTime(value, endTime);
    } else {
      param.value = value;
    }
  } catch {
    try { param.value = value; } catch { /* noop */ }
  }
}

function safeExpRamp(param, value, endTime) {
  if (!param || !Number.isFinite(value)) return;
  const safeVal = Math.max(0.0001, value);
  try {
    if (typeof param.exponentialRampToValueAtTime === 'function' && Number.isFinite(endTime)) {
      param.exponentialRampToValueAtTime(safeVal, endTime);
    } else if (typeof param.linearRampToValueAtTime === 'function' && Number.isFinite(endTime)) {
      param.linearRampToValueAtTime(safeVal, endTime);
    } else {
      param.value = safeVal;
    }
  } catch {
    try { param.value = safeVal; } catch { /* noop */ }
  }
}

function safeCancelAndHold(param, now) {
  if (!param) return;
  try {
    if (typeof param.cancelScheduledValues === 'function') {
      param.cancelScheduledValues(now);
    }
    if (typeof param.setValueAtTime === 'function' && Number.isFinite(param.value)) {
      param.setValueAtTime(param.value, now);
    }
  } catch { /* noop */ }
}

function safeConnect(src, dst) {
  if (!src || !dst) return;
  try {
    src.connect(dst);
  } catch { /* noop */ }
}

function safeDisconnect(node) {
  if (!node) return;
  try {
    node.disconnect();
  } catch { /* noop */ }
}

function safeStop(node, when) {
  if (!node) return;
  try {
    if (typeof node.stop === 'function') {
      if (Number.isFinite(when)) node.stop(when);
      else node.stop();
    }
  } catch { /* noop */ }
}

const SOFT_SAT_CURVES = new Map();

function getSoftSatCurve(amount = 1.8) {
  const key = Math.round(clamp(amount, 0.5, 8.0) * 100);
  if (SOFT_SAT_CURVES.has(key)) return SOFT_SAT_CURVES.get(key);
  const a = key / 100;
  const n = 256;
  const curve = new Float32Array(n);
  const norm = Math.tanh(a) || 1;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1;
    curve[i] = Math.tanh(x * a) / norm;
  }
  SOFT_SAT_CURVES.set(key, curve);
  return curve;
}

function createMonoAudioBuffer(ctx, data, sr) {
  if (!ctx || typeof ctx.createBuffer !== 'function') return null;
  const buf = ctx.createBuffer(1, data.length, sr);
  if (typeof buf.getChannelData === 'function') {
    buf.getChannelData(0).set(data);
  } else if (typeof buf.copyToChannel === 'function') {
    buf.copyToChannel(data, 0);
  }
  return buf;
}

function createStereoAudioBuffer(ctx, left, right, sr) {
  if (!ctx || typeof ctx.createBuffer !== 'function') return null;
  const buf = ctx.createBuffer(2, left.length, sr);
  if (typeof buf.getChannelData === 'function') {
    buf.getChannelData(0).set(left);
    buf.getChannelData(1).set(right);
  } else if (typeof buf.copyToChannel === 'function') {
    buf.copyToChannel(left, 0);
    buf.copyToChannel(right, 1);
  }
  return buf;
}

/**
 * Pure-JS physical model of a harsh 120Hz AC substation arc-welder / Jacob's ladder plasma crackle.
 * Combines 120Hz zero-crossing re-ignition clusters, sharp bipolar micro-snaps,
 * asymmetric DC-clipped static bursts, and gritty air-ionization hiss.
 */
export function synthesizeArcWelderData(sampleRate = 48000, durationSec = 2.0, seed = 19860120) {
  const sr = Math.round(clamp(Number(sampleRate) || 48000, 8000, 192000));
  const dur = clamp(Number(durationSec) || 2.0, 0.1, 10.0);
  const len = Math.max(256, Math.round(sr * dur));
  const samples = new Float32Array(len);
  const rng = mulberry32(seed);

  const twoPi = 2 * Math.PI;
  const invSr = 1 / sr;
  const baseAcHalfHz = 120; // 60Hz AC mains re-strikes at 120Hz zero crossings

  // Intermittent arc stability envelope (intense sputter clusters with brief air-gap drops)
  let arcActive = true;
  let arcStateSamples = Math.floor((0.055 + rng() * 0.14) * sr);
  let arcEnv = 0.85;

  // 120Hz re-ignition phase accumulator
  let acPhase = rng();
  let clusterSnapsLeft = 0;
  let clusterWait = 0;

  // High-Q damped plasma spark resonator state
  let sparkCos = 1;
  let sparkSin = 0;
  let sparkCosStep = 1;
  let sparkSinStep = 0;
  let sparkAmp = 0;
  let sparkDecay = 0.96;

  // Sharp bipolar micro-snap state
  let snapAmp = 0;
  let snapSign = 1;

  // Asymmetric static burst window
  let burstSamplesLeft = 0;
  let burstGain = 0;
  let prevWhite = 0;

  // 1-pole DC blocker state
  let dcPrevIn = 0;
  let dcPrevOut = 0;

  for (let i = 0; i < len; i++) {
    // Update intermittent arc conduction gate
    arcStateSamples--;
    if (arcStateSamples <= 0) {
      arcActive = !arcActive;
      arcStateSamples = arcActive
        ? Math.floor((0.045 + rng() * 0.185) * sr)
        : Math.floor((0.012 + rng() * 0.042) * sr);
    }
    const targetEnv = arcActive ? 1.0 : 0.08;
    arcEnv += (targetEnv - arcEnv) * (arcActive ? 0.025 : 0.008);

    // Advance 120Hz AC half-cycle with subtle supply jitter
    const phaseInc = (baseAcHalfHz * (0.985 + rng() * 0.03)) * invSr;
    acPhase += phaseInc;
    if (acPhase >= 1.0) {
      acPhase -= 1.0;
      if (arcActive || rng() < 0.35) {
        // Zero-crossing plasma re-ignition cluster (2..5 harsh snaps)
        clusterSnapsLeft = 2 + Math.floor(rng() * 4);
        clusterWait = Math.floor(rng() * Math.max(2, sr * 0.00045));

        // Excite high-frequency plasma ionization spark (2.8kHz .. 7.4kHz)
        const sparkHz = clamp(2800 + rng() * 4600, 1400, sr * 0.44);
        const w = twoPi * sparkHz * invSr;
        sparkCosStep = Math.cos(w);
        sparkSinStep = Math.sin(w);
        sparkCos = 1;
        sparkSin = 0;
        sparkAmp = (0.55 + rng() * 0.65) * (0.5 + 0.5 * arcEnv);
        sparkDecay = Math.exp(-invSr / (0.0005 + rng() * 0.0014));
      }
    }

    const r = rng() * 2 - 1;
    const hpHiss = r - prevWhite * 0.92;
    prevWhite = r;

    // Fire scheduled zero-crossing re-ignition micro-snaps
    let impulse = 0;
    if (clusterSnapsLeft > 0) {
      if (clusterWait <= 0) {
        clusterSnapsLeft--;
        clusterWait = Math.max(1, Math.floor((0.00018 + rng() * 0.00065) * sr));
        snapSign = rng() < 0.5 ? -1 : 1;
        snapAmp = 0.85 + rng() * 0.65;
        impulse += snapSign * (0.7 + rng() * 0.5);
      } else {
        clusterWait--;
      }
    }

    // Additional stochastic bipolar micro-snaps during conduction
    if (arcEnv > 0.25 && rng() < 0.018 * arcEnv) {
      snapSign = rng() < 0.5 ? -1 : 1;
      snapAmp = Math.max(snapAmp, 0.55 + rng() * 0.65);
      impulse += snapSign * 0.45;
    }
    snapAmp *= 0.72;

    // Asymmetric DC-clipped static burst trigger
    if (burstSamplesLeft <= 0 && arcActive && rng() < 0.0016) {
      burstSamplesLeft = Math.floor((0.0025 + rng() * 0.011) * sr);
      burstGain = 0.65 + rng() * 0.55;
    }
    let staticBurst = 0;
    if (burstSamplesLeft > 0) {
      burstSamplesLeft--;
      const rawStatic = (r * 0.85 + (rng() < 0.3 ? snapSign * 0.8 : 0)) * burstGain;
      staticBurst = rawStatic >= 0
        ? Math.tanh(rawStatic * 4.6)
        : Math.tanh(rawStatic * 2.1) * 0.72;
    }

    // Advance plasma spark resonator
    const nextCos = sparkCos * sparkCosStep - sparkSin * sparkSinStep;
    const nextSin = sparkSin * sparkCosStep + sparkCos * sparkSinStep;
    sparkCos = nextCos;
    sparkSin = nextSin;
    const sparkVal = sparkSin * sparkAmp;
    sparkAmp *= sparkDecay;

    // 120Hz AC conduction arc core (harsh rectified waveform + odd/even grit)
    const halfWave = Math.sin(Math.PI * acPhase);
    const arcConduct = Math.pow(Math.abs(halfWave), 0.42);
    const acBuzz = (arcConduct * 2 - 1) * 0.34 + Math.sin(twoPi * 2.0 * acPhase) * 0.16;

    // Gritty air-ionization hiss modulated by 120Hz arc current
    const ionHiss = hpHiss * (0.14 + 0.34 * arcConduct) * arcEnv;

    const raw = (
      acBuzz * arcEnv +
      impulse * (0.65 + 0.35 * arcEnv) +
      snapSign * snapAmp * 0.58 +
      sparkVal * 0.46 +
      staticBurst * 0.62 +
      ionHiss
    );

    // Asymmetric hard-clipping substation arc saturation
    const clipped = raw >= 0
      ? Math.tanh(raw * 2.4)
      : Math.tanh(raw * 1.65) * 0.84;

    // 1-pole DC blocker (~18Hz)
    const dcOut = clipped - dcPrevIn + 0.996 * dcPrevOut;
    dcPrevIn = clipped;
    dcPrevOut = dcOut;
    samples[i] = dcOut;
  }

  // Smooth loop-edge taper + normalize cleanly to <= 0.92
  const edgeSamples = Math.min(Math.floor(sr * 0.012), Math.floor(len * 0.05));
  for (let i = 0; i < edgeSamples; i++) {
    const w = i / Math.max(1, edgeSamples);
    samples[i] *= w;
    samples[len - 1 - i] *= w;
  }

  let maxAbs = 0;
  for (let i = 0; i < len; i++) {
    const v = Number.isFinite(samples[i]) ? samples[i] : 0;
    samples[i] = v;
    const a = Math.abs(v);
    if (a > maxAbs) maxAbs = a;
  }

  let peak = 0;
  if (maxAbs > 1e-9) {
    const scale = 0.92 / maxAbs;
    for (let i = 0; i < len; i++) {
      samples[i] *= scale;
      const a = Math.abs(samples[i]);
      if (a > peak) peak = a;
    }
  }

  return {
    samples,
    sampleRate: sr,
    durationSec: dur,
    peak
  };
}

/**
 * Pure-JS stereo physical granite/rubble cascade synthesizer.
 * Generates 45+ gravity-accelerated tumbling stone-on-stone contact impulses with
 * band-limited modal stone resonances (380-3600Hz), equal-power stereo panning,
 * and an underlying gritty dust-slide scree wash.
 */
export function synthesizeRockGravelData(sampleRate = 48000, durationSec = 1.6, seed = 19860245) {
  const sr = Math.round(clamp(Number(sampleRate) || 48000, 8000, 192000));
  const dur = clamp(Number(durationSec) || 1.6, 0.2, 8.0);
  const len = Math.max(256, Math.round(sr * dur));
  const left = new Float32Array(len);
  const right = new Float32Array(len);
  const rng = mulberry32(seed);

  const twoPi = 2 * Math.PI;
  const invSr = 1 / sr;
  const maxFreq = Math.min(3600, sr * 0.44);

  // 1. Gritty stereo dust-slide & scree wash bed
  let lpL = 0, hpL = 0, prevL = 0;
  let lpR = 0, hpR = 0, prevR = 0;
  const lpAlpha = 1 - Math.exp((-twoPi * Math.min(2600, sr * 0.4)) * invSr);
  const hpAlpha = Math.exp((-twoPi * 360) * invSr);
  for (let i = 0; i < len; i++) {
    const t = i / len;
    const swell = Math.sin(Math.PI * Math.pow(t, 0.72)) * (0.68 + 0.32 * Math.sin(t * 19.0 + 0.7));
    const rL = rng() * 2 - 1;
    const rR = rng() * 2 - 1;
    lpL += lpAlpha * (rL - lpL);
    lpR += lpAlpha * (rR - lpR);
    hpL = hpAlpha * (hpL + lpL - prevL);
    hpR = hpAlpha * (hpR + lpR - prevR);
    prevL = lpL;
    prevR = lpR;
    left[i] = hpL * swell * 0.14;
    right[i] = hpR * swell * 0.14;
  }

  // 2. Gravity-accelerated tumbling stone-on-stone contact impulses (56..72 impacts)
  const stoneStreams = 11;
  let impactCount = 0;

  for (let s = 0; s < stoneStreams; s++) {
    let tSec = 0.012 + (s / stoneStreams) * (dur * 0.46) + rng() * 0.045;
    let dtBounce = 0.095 + rng() * 0.135;
    const restitution = 0.62 + rng() * 0.17; // gravity-accelerated shrinking intervals
    let pan = (rng() * 2 - 1) * 0.90;
    const panDrift = (rng() * 2 - 1) * 0.12;
    const stoneSize = 0.25 + rng() * 0.85; // larger -> lower modal base
    let vel = 0.55 + rng() * 0.55;
    const maxBounces = 5 + Math.floor(rng() * 3);

    for (let b = 0; b < maxBounces; b++) {
      if (tSec >= dur - 0.03) break;
      const startIdx = Math.floor(tSec * sr);
      if (startIdx >= len - 8) break;

      impactCount++;
      const curPan = clamp(pan, -0.95, 0.95);
      const panAngle = (curPan + 1) * 0.25 * Math.PI;
      const gL = Math.cos(panAngle);
      const gR = Math.sin(panAngle);
      const itd = Math.floor(Math.abs(curPan) * 0.00055 * sr);
      const offL = curPan > 0 ? itd : 0;
      const offR = curPan < 0 ? itd : 0;

      // Modal stone resonances strictly inside 380..3600Hz
      const f0 = clamp((1080 - stoneSize * 620) * (0.86 + rng() * 0.30), 380, Math.min(1450, maxFreq));
      const modeFreqs = [
        f0,
        clamp(f0 * (1.58 + rng() * 0.26), 420, maxFreq),
        clamp(f0 * (2.42 + rng() * 0.48), 520, maxFreq),
        clamp(f0 * (3.35 + rng() * 0.65), 680, maxFreq)
      ];
      const modeAmps = [0.52, 0.36, 0.24, 0.15];
      const baseTau = (0.006 + stoneSize * 0.013) * (0.75 + 0.4 * vel);
      const modeTaus = [baseTau, baseTau * 0.68, baseTau * 0.46, baseTau * 0.31];

      const impactSamples = Math.min(
        len - startIdx - Math.max(offL, offR),
        Math.max(32, Math.floor(baseTau * 5.2 * sr))
      );
      if (impactSamples <= 8) break;

      const clickSamples = Math.min(impactSamples, Math.max(6, Math.floor((0.0005 + stoneSize * 0.0009) * sr)));
      const modalStates = modeFreqs.map((f, m) => {
        const w = twoPi * f * invSr;
        const ph = rng() * twoPi;
        return {
          c: Math.cos(ph),
          s: Math.sin(ph),
          cs: Math.cos(w),
          sn: Math.sin(w),
          amp: modeAmps[m] * vel,
          dec: Math.exp(-invSr / Math.max(0.0012, modeTaus[m]))
        };
      });

      let clickLp = 0;
      for (let k = 0; k < impactSamples; k++) {
        let sig = 0;
        for (let m = 0; m < modalStates.length; m++) {
          const st = modalStates[m];
          const nc = st.c * st.cs - st.s * st.sn;
          const ns = st.s * st.cs + st.c * st.sn;
          st.c = nc;
          st.s = ns;
          sig += ns * st.amp;
          st.amp *= st.dec;
        }

        // Sharp hard mineral contact click in first ~1ms
        if (k < clickSamples) {
          const clickEnv = 1 - k / clickSamples;
          const r = rng() * 2 - 1;
          clickLp = clickLp * 0.55 + r * 0.45;
          sig += clickLp * clickEnv * vel * 0.85;
        }

        const iL = startIdx + k + offL;
        const iR = startIdx + k + offR;
        if (iL < len) left[iL] += sig * gL;
        if (iR < len) right[iR] += sig * gR;
      }

      tSec += dtBounce;
      dtBounce = Math.max(0.014, dtBounce * restitution);
      vel *= (0.72 + rng() * 0.14);
      pan = clamp(pan + panDrift * (0.6 + rng() * 0.6), -0.95, 0.95);
    }
  }

  // Smooth tail fade-out & normalization to <= 0.88
  const fadeStart = Math.floor(len * 0.95);
  for (let i = fadeStart; i < len; i++) {
    const u = (i - fadeStart) / Math.max(1, len - fadeStart);
    const w = 0.5 * (1 + Math.cos(Math.PI * clamp(u, 0, 1)));
    left[i] *= w;
    right[i] *= w;
  }

  let maxAbs = 0;
  for (let i = 0; i < len; i++) {
    const l = Number.isFinite(left[i]) ? left[i] : 0;
    const r = Number.isFinite(right[i]) ? right[i] : 0;
    left[i] = l;
    right[i] = r;
    const aL = Math.abs(l);
    const aR = Math.abs(r);
    if (aL > maxAbs) maxAbs = aL;
    if (aR > maxAbs) maxAbs = aR;
  }

  let peak = 0;
  if (maxAbs > 1e-9) {
    const scale = 0.88 / maxAbs;
    for (let i = 0; i < len; i++) {
      left[i] *= scale;
      right[i] *= scale;
      const aL = Math.abs(left[i]);
      const aR = Math.abs(right[i]);
      if (aL > peak) peak = aL;
      if (aR > peak) peak = aR;
    }
  }

  return {
    left,
    right,
    sampleRate: sr,
    durationSec: dur,
    peak,
    impactCount
  };
}

/**
 * Pure-JS stereo forged-steel / titanium modal plate impact synthesizer.
 * Uses stiff-plate inharmonic Bessel modes [1.0, 2.756, 5.404, 8.933, 13.344],
 * sharp contact scrape transient, and stereo L/R mode detune (zero synthetic FM beep).
 */
export function synthesizeMetalModalData(sampleRate = 48000, durationSec = 1.2, seed = 19860390, baseFreqHz = 215) {
  const sr = Math.round(clamp(Number(sampleRate) || 48000, 8000, 192000));
  const dur = clamp(Number(durationSec) || 1.2, 0.2, 6.0);
  const len = Math.max(256, Math.round(sr * dur));
  const left = new Float32Array(len);
  const right = new Float32Array(len);
  const rng = mulberry32(seed);

  const BESSEL_RATIOS = [1.0, 2.756, 5.404, 8.933, 13.344];
  const f0 = clamp(Number(baseFreqHz) || 215, 70, 650);
  const twoPi = 2 * Math.PI;
  const invSr = 1 / sr;
  const nyquistSafe = sr * 0.45;

  // Build stiff-plate primary Bessel modes + subtle forged cross-plate doublets
  const modeWeights = [0.62, 0.54, 0.42, 0.28, 0.18];
  const modeTaus = [0.46, 0.34, 0.21, 0.125, 0.068];
  const modeDetunes = [0.0045, -0.0068, 0.0092, -0.0115, 0.0135];

  const oscillators = [];
  for (let m = 0; m < BESSEL_RATIOS.length; m++) {
    const fCenter = f0 * BESSEL_RATIOS[m];
    if (fCenter >= nyquistSafe) continue;

    // Primary mode with stereo L/R detune
    const det = modeDetunes[m];
    const fL = fCenter * (1 - det);
    const fR = fCenter * (1 + det);
    const wL = twoPi * fL * invSr;
    const wR = twoPi * fR * invSr;
    const phL = rng() * twoPi;
    const phR = phL + 0.55 + rng() * 1.4;
    const tauScale = dur / 1.2;

    oscillators.push({
      cL: Math.cos(phL), sL: Math.sin(phL), csL: Math.cos(wL), snL: Math.sin(wL),
      cR: Math.cos(phR), sR: Math.sin(phR), csR: Math.cos(wR), snR: Math.sin(wR),
      amp: modeWeights[m],
      dec: Math.exp(-invSr / Math.max(0.015, modeTaus[m] * tauScale))
    });

    // Subtle forged plate thickness doublet (adds physical steel shimmer, zero FM buzz)
    const fDub = fCenter * (1.011 + rng() * 0.008);
    if (fDub < nyquistSafe && m < 4) {
      const wDL = twoPi * (fDub * (1 + det * 0.7)) * invSr;
      const wDR = twoPi * (fDub * (1 - det * 0.7)) * invSr;
      const pDL = rng() * twoPi;
      const pDR = pDL + 1.1 + rng() * 1.2;
      oscillators.push({
        cL: Math.cos(pDL), sL: Math.sin(pDL), csL: Math.cos(wDL), snL: Math.sin(wDL),
        cR: Math.cos(pDR), sR: Math.sin(pDR), csR: Math.cos(wDR), snR: Math.sin(wDR),
        amp: modeWeights[m] * 0.34,
        dec: Math.exp(-invSr / Math.max(0.012, modeTaus[m] * 0.78 * tauScale))
      });
    }
  }

  // Contact scrape transient & low structural hammer punch parameters
  const transientSamples = Math.min(len, Math.floor(sr * 0.022));
  const hammerSamples = Math.min(len, Math.floor(sr * 0.014));
  let scrapePrevL = 0;
  let scrapePrevR = 0;

  const fadeStart = Math.floor(len * 0.94);

  for (let i = 0; i < len; i++) {
    const tSec = i * invSr;
    const modeAttack = 1 - Math.exp(-tSec / 0.00075);

    let sumL = 0;
    let sumR = 0;
    for (let j = 0; j < oscillators.length; j++) {
      const o = oscillators[j];
      const ncL = o.cL * o.csL - o.sL * o.snL;
      const nsL = o.sL * o.csL + o.cL * o.snL;
      o.cL = ncL;
      o.sL = nsL;

      const ncR = o.cR * o.csR - o.sR * o.snR;
      const nsR = o.sR * o.csR + o.cR * o.snR;
      o.cR = ncR;
      o.sR = nsR;

      sumL += nsL * o.amp;
      sumR += nsR * o.amp;
      o.amp *= o.dec;
    }

    sumL *= modeAttack;
    sumR *= modeAttack;

    // Sharp metallic contact scrape transient (first 22ms)
    if (i < transientSamples) {
      const scrapeEnv = Math.exp(-tSec / 0.0042);
      const rL = rng() * 2 - 1;
      const rR = rng() * 2 - 1;
      const hpL = rL - scrapePrevL * 0.86;
      const hpR = rR - scrapePrevR * 0.86;
      scrapePrevL = rL;
      scrapePrevR = rR;
      sumL += hpL * scrapeEnv * 0.95;
      sumR += hpR * scrapeEnv * 0.95;
    }

    // Physical struck-plate low structural thump (first 14ms)
    if (i < hammerSamples) {
      const thumpEnv = Math.exp(-tSec / 0.0038);
      const thump = Math.sin(twoPi * (145 + 165 * thumpEnv) * tSec) * thumpEnv * 0.55;
      sumL += thump;
      sumR += thump * 0.96;
    }

    let endWin = 1.0;
    if (i >= fadeStart) {
      const u = (i - fadeStart) / Math.max(1, len - fadeStart);
      endWin = 0.5 * (1 + Math.cos(Math.PI * clamp(u, 0, 1)));
    }

    left[i] = sumL * endWin;
    right[i] = sumR * endWin;
  }

  let maxAbs = 0;
  for (let i = 0; i < len; i++) {
    const l = Number.isFinite(left[i]) ? left[i] : 0;
    const r = Number.isFinite(right[i]) ? right[i] : 0;
    left[i] = l;
    right[i] = r;
    const aL = Math.abs(l);
    const aR = Math.abs(r);
    if (aL > maxAbs) maxAbs = aL;
    if (aR > maxAbs) maxAbs = aR;
  }

  let peak = 0;
  if (maxAbs > 1e-9) {
    const scale = 0.90 / maxAbs;
    for (let i = 0; i < len; i++) {
      left[i] *= scale;
      right[i] *= scale;
      const aL = Math.abs(left[i]);
      const aR = Math.abs(right[i]);
      if (aL > peak) peak = aL;
      if (aR > peak) peak = aR;
    }
  }

  return {
    left,
    right,
    sampleRate: sr,
    durationSec: dur,
    peak,
    modes: BESSEL_RATIOS.map((r) => f0 * r)
  };
}

/**
 * Builds the complete suite of procedural physical-modeling cinema foley AudioBuffers:
 * white (2.0s), pink (2.0s), brown (2.0s), crackle / arcWelder (2.0s harsh 120Hz AC arc),
 * rockGravel (1.6s stereo tumbling granite), and metalClang (1.2s stereo Bessel modal steel).
 */
export function buildCinemaFoleyBuffers(ctx, seed = 19860419) {
  if (!ctx || typeof ctx.createBuffer !== 'function') {
    return {
      white: null,
      pink: null,
      brown: null,
      crackle: null,
      arcWelder: null,
      rockGravel: null,
      metalClang: null
    };
  }

  const sr = Math.round(clamp(Number(ctx.sampleRate) || 48000, 8000, 192000));
  const noiseLen = Math.max(256, Math.round(sr * 2.0));
  const rng = mulberry32(seed);

  const whiteData = new Float32Array(noiseLen);
  const pinkData = new Float32Array(noiseLen);
  const brownData = new Float32Array(noiseLen);

  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  let brownAcc = 0;
  let brownDcPrevIn = 0;
  let brownDcPrevOut = 0;
  const brownDcCoeff = Math.exp((-2 * Math.PI * 16) / sr);
  let brownMax = 0;

  for (let i = 0; i < noiseLen; i++) {
    const r = rng() * 2 - 1;
    whiteData[i] = r;

    // Paul Kellet pink noise filter
    b0 = 0.99886 * b0 + r * 0.0555179;
    b1 = 0.99332 * b1 + r * 0.0750759;
    b2 = 0.96900 * b2 + r * 0.1538520;
    b3 = 0.86650 * b3 + r * 0.3104856;
    b4 = 0.55000 * b4 + r * 0.5329522;
    b5 = -0.7616 * b5 - r * 0.0168980;
    pinkData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + r * 0.5362) * 0.11;
    b6 = r * 0.115926;

    // Deep rumbling leaky-integrated + DC-blocked brown noise
    brownAcc = (brownAcc + r * 0.032) * 0.9965;
    const dcOut = brownAcc - brownDcPrevIn + brownDcCoeff * brownDcPrevOut;
    brownDcPrevIn = brownAcc;
    brownDcPrevOut = dcOut;
    brownData[i] = dcOut;
    const absB = Math.abs(dcOut);
    if (absB > brownMax) brownMax = absB;
  }

  if (brownMax > 1e-9) {
    const scale = 0.88 / brownMax;
    for (let i = 0; i < noiseLen; i++) brownData[i] *= scale;
  }

  const arcData = synthesizeArcWelderData(sr, 2.0, (seed ^ 0x115001) >>> 0);
  const rockData = synthesizeRockGravelData(sr, 1.6, (seed ^ 0x225002) >>> 0);
  const metalData = synthesizeMetalModalData(sr, 1.2, (seed ^ 0x335003) >>> 0, 215);

  const white = createMonoAudioBuffer(ctx, whiteData, sr);
  const pink = createMonoAudioBuffer(ctx, pinkData, sr);
  const brown = createMonoAudioBuffer(ctx, brownData, sr);
  const arcWelder = createMonoAudioBuffer(ctx, arcData.samples, sr);
  const rockGravel = createStereoAudioBuffer(ctx, rockData.left, rockData.right, sr);
  const metalClang = createStereoAudioBuffer(ctx, metalData.left, metalData.right, sr);

  return {
    white,
    pink,
    brown,
    crackle: arcWelder,
    arcWelder,
    rockGravel,
    metalClang
  };
}

const CTX_FOLEY_CACHE = new WeakMap();

function ensureFallbackNoiseBuffers(ctx, noiseBuffers) {
  const existing = noiseBuffers && typeof noiseBuffers === 'object' ? noiseBuffers : {};
  if (
    existing.white &&
    existing.pink &&
    existing.brown &&
    existing.crackle &&
    existing.arcWelder &&
    existing.rockGravel &&
    existing.metalClang
  ) {
    return existing;
  }
  if (!ctx || typeof ctx.createBuffer !== 'function') return existing;

  let cached = CTX_FOLEY_CACHE.get(ctx);
  if (!cached) {
    cached = buildCinemaFoleyBuffers(ctx, 19860419);
    CTX_FOLEY_CACHE.set(ctx, cached);
  }

  return {
    white: existing.white || cached.white,
    pink: existing.pink || cached.pink,
    brown: existing.brown || cached.brown,
    crackle: existing.crackle || cached.crackle,
    arcWelder: existing.arcWelder || cached.arcWelder,
    rockGravel: existing.rockGravel || cached.rockGravel,
    metalClang: existing.metalClang || cached.metalClang
  };
}

/**
 * Pure-JS deterministic stereo convolution impulse response generator.
 * Synthesizes pre-delay silence, Haas-spread distinct L/R early reflections (4-14ms),
 * opposite-polarity velvet diffusion bursts, and a 1.28x slower subterranean low-band overhang tail.
 */
export function generateStratumImpulseResponseData(stratum = 1, sampleRate = 48000, seed = 1986) {
  const sId = normalizeStratum(stratum);
  const profile = STRATUM_ACOUSTIC_PROFILES[sId];
  const sr = Math.round(clamp(Number(sampleRate) || 48000, 8000, 192000));
  const preDelaySec = profile.preDelayMs / 1000;
  const durationSec = Number((profile.rt60 + preDelaySec).toFixed(4));
  const totalSamples = Math.max(256, Math.round(sr * durationSec));

  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  const baseSeed = ((Number(seed) >>> 0) ^ Math.imul(sId + 17, 0x9e3779b1)) >>> 0;
  const rngEarly = mulberry32(baseSeed ^ 0x13579bdf);
  const rngL = mulberry32(baseSeed ^ 0x2468ace0);
  const rngR = mulberry32(baseSeed ^ 0xa5a55a5a);
  const rngBurst = mulberry32(baseSeed ^ 0x5f3759df);

  const preDelaySamples = Math.min(totalSamples - 1, Math.max(0, Math.floor(preDelaySec * sr)));
  const earlySpreadSamples = Math.max(1, Math.floor((profile.earlySpreadMs / 1000) * sr));

  // Helper to stamp a frequency-colored reflection kernel (crisp for concrete/stone, smoothed for flesh)
  const kernelHalfWidth = sId === 4 ? 14 : sId === 2 ? 6 : sId === 1 ? 2 : 4;
  const stampTap = (buf, idx, amp, brightness) => {
    if (idx < preDelaySamples || idx >= totalSamples) return;
    if (kernelHalfWidth <= 2 && brightness > 0.65) {
      buf[idx] += amp;
      if (idx + 1 < totalSamples) buf[idx + 1] += amp * 0.28 * (1 - brightness * 0.4);
      if (idx + 2 < totalSamples) buf[idx + 2] -= amp * 0.12 * brightness; // metallic concrete ring
      return;
    }
    const sigma = Math.max(0.8, kernelHalfWidth * (1.15 - brightness * 0.55));
    let norm = 0;
    for (let k = -kernelHalfWidth; k <= kernelHalfWidth; k++) {
      norm += Math.exp(-(k * k) / (2 * sigma * sigma));
    }
    const invNorm = norm > 0 ? 1 / norm : 1;
    for (let k = -kernelHalfWidth; k <= kernelHalfWidth; k++) {
      const p = idx + k;
      if (p >= preDelaySamples && p < totalSamples) {
        const w = Math.exp(-(k * k) / (2 * sigma * sigma)) * invNorm;
        buf[p] += amp * w;
      }
    }
  };

  // 1. Distinct stratum-specific early reflections with wide 4-14ms Haas stereo L/R spread
  const earlyCount = profile.earlyCount;
  for (let i = 0; i < earlyCount; i++) {
    const frac = (i + 0.5) / earlyCount;
    let shapedFrac = frac;
    if (sId === 1) {
      // Cheyenne concrete corridor: crisp parallel-wall slapback spacing
      shapedFrac = frac * 0.92 + (i % 2 === 0 ? 0.0 : 0.04) + (rngEarly() - 0.5) * 0.04;
    } else if (sId === 2) {
      // Fractured basalt: craggy asymmetrical clusters
      shapedFrac = Math.pow(frac, 1.18) + (rngEarly() - 0.5) * 0.14;
    } else if (sId === 3) {
      // Calcified cathedral: wide stone arch reflections
      shapedFrac = Math.pow(frac, 0.88) + (rngEarly() - 0.5) * 0.08;
    } else if (sId === 4) {
      // Vascular organic labyrinth: tight, damped flesh bounces
      shapedFrac = Math.pow(frac, 1.35) + (rngEarly() - 0.5) * 0.06;
    } else {
      // Living Core Abyssal Vault: multi-axis vaulted reflections
      shapedFrac = frac * 0.96 + Math.sin(i * 1.7) * 0.05 + (rngEarly() - 0.5) * 0.05;
    }
    shapedFrac = clamp(shapedFrac, 0.02, 0.99);

    const baseIdx = preDelaySamples + Math.floor(shapedFrac * earlySpreadSamples);
    const decay = Math.pow(1 - shapedFrac * 0.58, 1.3) * (0.85 + rngEarly() * 0.3);
    const polarityL = (i % 2 === 0 ? 1 : -1) * (rngEarly() < 0.25 ? -1 : 1);
    const polarityR = -polarityL * (rngEarly() < 0.2 ? -1 : 1);
    const leftLeads = (i % 2 === 0);

    // Distinct Left vs Right early-reflection tap times: Haas spread 4ms .. 14ms
    const haasMs = 4.0 + rngEarly() * 10.0;
    const haasSamples = Math.max(4, Math.floor((haasMs / 1000) * sr));
    const leftIdx = leftLeads ? baseIdx : baseIdx + haasSamples;
    const rightIdx = leftLeads ? baseIdx + haasSamples : baseIdx;

    const leadGain = sId === 3 || sId === 5 ? 0.86 : sId === 4 ? 0.72 : 0.80;
    const lagGain = (0.58 + rngEarly() * 0.28) * leadGain;
    const amp = 0.60 * decay;

    if (leftLeads) {
      stampTap(left, leftIdx, amp * leadGain * polarityL, profile.brightTail);
      stampTap(right, rightIdx, amp * lagGain * polarityR, profile.brightTail * 0.88);
    } else {
      stampTap(right, rightIdx, amp * leadGain * polarityR, profile.brightTail);
      stampTap(left, leftIdx, amp * lagGain * polarityL, profile.brightTail * 0.88);
    }

    // Concrete / basalt opposing-wall slapback flutter pair
    if ((sId === 1 || sId === 2) && i < 5) {
      const slapIdx = baseIdx + haasSamples + Math.floor((0.011 + i * 0.0042) * sr);
      stampTap(leftLeads ? right : left, slapIdx, -amp * 0.30 * polarityL, profile.brightTail * 0.92);
    }
  }

  // 2. Diffuse velvet-noise + opposite-polarity diffusion bursts + parallel 1.28x slower low-band overhang
  const ln1000 = 6.907755278982137; // -60 dB at t = rt60
  const decayRate = ln1000 / profile.rt60;
  const lowDecayRate = decayRate / 1.28; // Subterranean low-band overhang decays 1.28x slower
  const tailFadeInSamples = Math.max(16, Math.floor(earlySpreadSamples * 0.62));
  const tailFadeOutStart = Math.floor(totalSamples * 0.965);

  // Velvet noise grid size (~3100 pulses/sec) + opposite-polarity stereo diffusion bursts
  const velvetGrid = Math.max(4, Math.floor(sr / 3100));
  let nextVelvetL = preDelaySamples + Math.floor(rngL() * velvetGrid);
  let nextVelvetR = preDelaySamples + Math.floor(rngR() * velvetGrid);

  const burstGrid = Math.max(12, Math.floor(sr / 620));
  let nextBurst = preDelaySamples + Math.floor(rngBurst() * burstGrid);
  let burstPolarity = 1;
  let burstLeftLag = 0;
  let burstRightLag = 0;
  let burstPendingR = 0;
  let burstPendingL = 0;

  // 1-pole time-varying high/mid damping + dedicated parallel 1-pole subterranean low-band state
  let lpL = 0;
  let lpR = 0;
  let subL = 0;
  let subR = 0;
  const subCutoffHz = sId === 4 ? 155 : sId === 2 ? 185 : 175;
  const subAlpha = 1 - Math.exp((-2 * Math.PI * subCutoffHz) / sr);
  const lowOverhangGain = (Math.pow(10, profile.lowBoostDb / 20) - 1) * 0.36;
  const minDampRatio = 0.14 + 0.50 * profile.brightTail;
  const modDepth = profile.modDepth;
  const modFreqL = 1.15 + sId * 0.23;
  const modFreqR = 1.41 + sId * 0.19;
  const twoPi = 2 * Math.PI;
  const invSr = 1 / sr;
  const invRt60 = 1 / profile.rt60;

  for (let i = preDelaySamples; i < totalSamples; i++) {
    const rel = i - preDelaySamples;
    const tSec = rel * invSr;
    const normT = clamp(tSec * invRt60, 0, 1.25);

    // Smooth fade-in through early reflection zone so early taps remain crisp & distinct
    const fadeIn = rel < tailFadeInSamples ? rel / tailFadeInSamples : 1.0;
    const fadeCurve = 0.35 + 0.65 * fadeIn * fadeIn;
    const envHigh = Math.exp(-decayRate * tSec) * fadeCurve;
    const envLow = Math.exp(-lowDecayRate * tSec) * fadeCurve;

    // End-of-buffer cosine window to avoid truncation clicks
    let endWin = 1.0;
    if (i >= tailFadeOutStart) {
      const u = (i - tailFadeOutStart) / Math.max(1, totalSamples - tailFadeOutStart);
      endWin = 0.5 * (1 + Math.cos(Math.PI * clamp(u, 0, 1)));
    }

    // Completely decorrelated L/R velvet excitation + dense diffuse floor
    let rawL = (rngL() * 2 - 1) * 0.24;
    let rawR = (rngR() * 2 - 1) * 0.24;

    if (i >= nextVelvetL) {
      rawL += (rngL() < 0.5 ? -1 : 1) * 1.12;
      nextVelvetL = i + Math.max(2, Math.floor(velvetGrid * (0.55 + rngL() * 0.9)));
    }
    if (i >= nextVelvetR) {
      rawR += (rngR() < 0.5 ? -1 : 1) * 1.12;
      nextVelvetR = i + Math.max(2, Math.floor(velvetGrid * (0.55 + rngR() * 0.9)));
    }

    // Opposite-polarity velvet diffusion bursts for expansive 3D headphone immersion
    if (i >= nextBurst) {
      burstPolarity = rngBurst() < 0.5 ? 1 : -1;
      const burstAmp = 0.85 + rngBurst() * 0.55;
      if (rngBurst() < 0.5) {
        rawL += burstPolarity * burstAmp;
        burstRightLag = 2 + Math.floor(rngBurst() * 6);
        burstPendingR = -burstPolarity * burstAmp;
      } else {
        rawR -= burstPolarity * burstAmp;
        burstLeftLag = 2 + Math.floor(rngBurst() * 6);
        burstPendingL = burstPolarity * burstAmp;
      }
      nextBurst = i + Math.max(6, Math.floor(burstGrid * (0.45 + rngBurst() * 1.1)));
    }
    if (burstLeftLag > 0) {
      burstLeftLag--;
      if (burstLeftLag === 0) {
        rawL += burstPendingL;
        burstPendingL = 0;
      }
    }
    if (burstRightLag > 0) {
      burstRightLag--;
      if (burstRightLag === 0) {
        rawR += burstPendingR;
        burstPendingR = 0;
      }
    }

    // Time-varying frequency-dependent 1-pole lowpass damping (highs decay faster)
    const fc = clamp(
      profile.dampHz * Math.pow(minDampRatio, Math.min(1.15, normT)),
      180,
      sr * 0.44
    );
    const alpha = 1 - Math.exp((-twoPi * fc) * invSr);

    lpL += alpha * (rawL - lpL);
    lpR += alpha * (rawR - lpR);

    // Parallel 1-pole subterranean low-band tail (decays 1.28x slower than main band)
    subL += subAlpha * (rawL - subL);
    subR += subAlpha * (rawR - subR);

    const modL = modDepth > 0 ? 1 + modDepth * 0.35 * Math.sin(twoPi * modFreqL * tSec + 0.4) : 1;
    const modR = modDepth > 0 ? 1 + modDepth * 0.35 * Math.sin(twoPi * modFreqR * tSec + 2.1) : 1;

    const tailL = (lpL * envHigh + subL * lowOverhangGain * envLow) * endWin * modL * 0.36;
    const tailR = (lpR * envHigh + subR * lowOverhangGain * envLow) * endWin * modR * 0.36;

    left[i] += tailL;
    right[i] += tailR;
  }

  // 3. Clean normalization to peak <= 0.85 and sanitize finite values
  let maxAbs = 0;
  for (let i = 0; i < totalSamples; i++) {
    const l = Number.isFinite(left[i]) ? left[i] : 0;
    const r = Number.isFinite(right[i]) ? right[i] : 0;
    left[i] = l;
    right[i] = r;
    const aL = Math.abs(l);
    const aR = Math.abs(r);
    if (aL > maxAbs) maxAbs = aL;
    if (aR > maxAbs) maxAbs = aR;
  }

  const targetPeak = 0.82;
  let peak = 0;
  if (maxAbs > 1e-9) {
    const scale = targetPeak / maxAbs;
    for (let i = 0; i < totalSamples; i++) {
      left[i] *= scale;
      right[i] *= scale;
      const aL = Math.abs(left[i]);
      const aR = Math.abs(right[i]);
      if (aL > peak) peak = aL;
      if (aR > peak) peak = aR;
    }
  }

  return {
    left,
    right,
    sampleRate: sr,
    durationSec,
    stratum: sId,
    peak
  };
}

/**
 * Pure-JS distance acoustics helper.
 * Computes Euclidean distance, air-absorption lowpass cutoff (18kHz <= 5m down to 2.2kHz >= 75m),
 * wet reverb send scaling (0.22 close-up to 0.92 distant), and inverse-distance gain clamp [0.06, 1.0].
 */
export function computeDistanceAcoustics(sourcePos, listenerPos) {
  const s = extractVec3(sourcePos);
  const l = extractVec3(listenerPos);
  const dist = s && l ? Math.hypot(s[0] - l[0], s[1] - l[1], s[2] - l[2]) : 0;

  // Exponential air-absorption rolloff from 18000 Hz at <= 5m to 2200 Hz at >= 75m
  const airT = clamp((dist - 5) / 70, 0, 1);
  const airCutoffHz = airT <= 0 ? 18000 : airT >= 1 ? 2200 : 18000 * Math.pow(2200 / 18000, airT);

  // Distance-weighted wet send: crisp dry punch close-up, echoing cavern tails at range
  const wetT = clamp(dist / 75, 0, 1);
  const wetSend = wetT <= 0 ? 0.22 : wetT >= 1 ? 0.92 : clamp(0.22 + 0.70 * Math.pow(wetT, 0.78), 0.22, 0.92);

  // Inverse-distance attenuation clamped to [0.06, 1.0]
  const refDist = 6.0;
  const rolloff = 1.15;
  const rawGain = dist <= refDist ? 1.0 : refDist / (refDist + rolloff * (dist - refDist));
  const gainScale = clamp(rawGain, 0.06, 1.0);

  return { dist, airCutoffHz, wetSend, gainScale };
}

/**
 * Pure-JS S-4 Sport Model Element-115 gravitic turbine & sub-harmonic propulsion parameter synthesizer.
 * Maps 6-DOF velocity, thrust, maneuvering, boost, floor proximity, and wall skim telemetry
 * into sub-bass fundamental (36-78Hz), narrow-bandpass turbine resonances, VTOL flutter rate (9-16Hz),
 * downwash rumble, wall-skim Doppler, and stereo width.
 */
export function computePropulsionParams({
  speed = 0,
  thrust = 0,
  strafe = 0,
  vert = 0,
  yawRate = 0,
  boost = 0,
  wallDist = 12,
  floorDist = 12
} = {}) {
  const absSpeed = Math.max(0, Math.abs(Number(speed) || 0));
  const normSpeed = clamp(absSpeed / 28, 0, 1);
  const absThrust = clamp(Math.abs(Number(thrust) || 0), 0, 1.5);
  const absStrafe = clamp(Math.abs(Number(strafe) || 0), 0, 1.5);
  const absVert = clamp(Math.abs(Number(vert) || 0), 0, 1.5);
  const absYaw = clamp(Math.abs(Number(yawRate) || 0), 0, 4.0);
  const boostAmt = clamp(Number(boost) || 0, 0, 1.5);

  const safeFloorDist = Number.isFinite(Number(floorDist)) ? Math.max(0, Number(floorDist)) : 12;
  const safeWallDist = Number.isFinite(Number(wallDist)) ? Math.max(0, Number(wallDist)) : 12;

  const maneuverLoad = clamp(
    absThrust * 0.45 + absStrafe * 0.30 + absVert * 0.35 + absYaw * 0.14,
    0,
    1.2
  );

  // Dark Element-115 sub-bass fundamental in [36, 78] Hz + phase-beating turbine bandpass centers
  const baseHz = clamp(36 + normSpeed * 22 + boostAmt * 15 + maneuverLoad * 5, 36, 78);
  const harm2Hz = baseHz * (2.14 + 0.12 * Math.min(1, boostAmt) + 0.05 * Math.min(1, absStrafe));
  const harm3Hz = baseHz * (3.42 + 0.24 * Math.min(1, boostAmt) + 0.08 * Math.min(1, absVert));

  const filterHz = clamp(
    165 + normSpeed * 580 + maneuverLoad * 240 + boostAmt * 740,
    140,
    2200
  );

  const driveGain = clamp(
    0.26 + normSpeed * 0.34 + maneuverLoad * 0.16 + boostAmt * 0.28,
    0.20,
    1.0
  );

  // Floor-proximity VTOL downwash air-cushion rumble (floorDist < 8m)
  const floorProx = safeFloorDist < 8 ? clamp((8 - safeFloorDist) / 8, 0, 1) : 0;
  const downwashActivity = 0.68 + 0.32 * clamp(normSpeed + boostAmt + absVert * 0.5, 0, 1);
  const downwashLevel = clamp(Math.pow(floorProx, 1.25) * downwashActivity, 0, 1);

  // Tactile VTOL air-cushion flutter AM frequency in [9, 16] Hz
  const flutterHz = clamp(9.0 + normSpeed * 3.8 + boostAmt * 2.2 + downwashLevel * 1.4, 9.0, 16.0);

  // High-speed wall-skim Doppler jet-tunnel roar (wallDist < 6m && speed > 4)
  const wallProx = safeWallDist < 6 ? clamp((6 - safeWallDist) / 6, 0, 1) : 0;
  const skimSpeedFactor = absSpeed > 4 ? clamp((absSpeed - 4) / 18, 0, 1) : 0;
  const wallSkimLevel = clamp(
    Math.pow(wallProx, 1.2) * skimSpeedFactor * (1 + boostAmt * 0.35),
    0,
    1
  );

  const stereoSpread = clamp(
    0.22 + absStrafe * 0.28 + Math.min(1, absYaw * 0.5) * 0.22 + boostAmt * 0.18 + wallSkimLevel * 0.22,
    0.15,
    0.95
  );

  return {
    baseHz,
    harm2Hz,
    harm3Hz,
    filterHz,
    driveGain,
    downwashLevel,
    flutterHz,
    wallSkimLevel,
    stereoSpread
  };
}

// Per-stratum stereo tunnel slapback send level (crisp in concrete/basalt/cathedral, softer in organic flesh)
const STRATUM_SLAP_SEND = Object.freeze({
  1: 0.26,
  2: 0.24,
  3: 0.28,
  4: 0.14,
  5: 0.29
});

/**
 * Dual-slot A/B ConvolverNode acoustic space rack with smooth 0.85s stratum crossfading,
 * lazy IR buffer caching, 55Hz return high-pass, per-stratum warmth shelving,
 * and built-in Stereo Tunnel Ping-Pong Slapback Delay (115ms L / 178ms R, 24% cross-feedback, 2.6kHz LP).
 */
export function createAcousticSpaceRack(ctx, masterDryDest, masterWetDest, opts = {}) {
  let currentStratum = normalizeStratum(opts.initialStratum ?? 1);
  let wetScale = clamp(opts.wetScale ?? 1.0, 0, 1.5);
  const seed = opts.seed ?? 1986;
  const defaultFadeSec = clamp(opts.crossfadeSec ?? 0.85, 0.02, 4.0);
  let disposed = false;

  if (!ctx) {
    return {
      reverbSend: null,
      setStratum(floorNum) { currentStratum = normalizeStratum(floorNum); return currentStratum; },
      setReverbWet(scale) { wetScale = clamp(scale, 0, 1.5); },
      getCurrentStratum() { return currentStratum; },
      dispose() { disposed = true; }
    };
  }

  const wetDest = masterWetDest || masterDryDest || ctx.destination;
  const irCache = new Map();

  function getOrBuildIrBuffer(stratumId) {
    const sId = normalizeStratum(stratumId);
    if (irCache.has(sId)) return irCache.get(sId);
    const sr = clamp(Number(ctx.sampleRate) || 48000, 8000, 192000);
    const data = generateStratumImpulseResponseData(sId, sr, seed);
    const buf = ctx.createBuffer(2, data.left.length, data.sampleRate);
    if (typeof buf.getChannelData === 'function') {
      buf.getChannelData(0).set(data.left);
      buf.getChannelData(1).set(data.right);
    } else if (typeof buf.copyToChannel === 'function') {
      buf.copyToChannel(data.left, 0);
      buf.copyToChannel(data.right, 1);
    }
    irCache.set(sId, buf);
    return buf;
  }

  const reverbSend = ctx.createGain();
  reverbSend.gain.value = 1.0;

  const sendA = ctx.createGain();
  const sendB = ctx.createGain();
  const convA = ctx.createConvolver();
  const convB = ctx.createConvolver();
  try { convA.normalize = true; } catch { /* noop */ }
  try { convB.normalize = true; } catch { /* noop */ }

  const gainA = ctx.createGain();
  const gainB = ctx.createGain();
  const returnSum = ctx.createGain();

  const returnHp = ctx.createBiquadFilter();
  returnHp.type = 'highpass';
  returnHp.frequency.value = 55;
  returnHp.Q.value = 0.707;

  const initProfile = STRATUM_ACOUSTIC_PROFILES[currentStratum];

  const lowShelf = ctx.createBiquadFilter();
  lowShelf.type = 'lowshelf';
  lowShelf.frequency.value = 185;
  lowShelf.gain.value = initProfile.lowBoostDb;

  const dampLp = ctx.createBiquadFilter();
  dampLp.type = 'lowpass';
  dampLp.frequency.value = clamp(initProfile.dampHz * 1.45, 800, 18000);
  dampLp.Q.value = 0.6;

  const wetMaster = ctx.createGain();
  wetMaster.gain.value = initProfile.wetLevel * wetScale;

  // Wire dual A/B convolver graph
  safeConnect(reverbSend, sendA);
  safeConnect(reverbSend, sendB);
  safeConnect(sendA, convA);
  safeConnect(sendB, convB);
  safeConnect(convA, gainA);
  safeConnect(convB, gainB);
  safeConnect(gainA, returnSum);
  safeConnect(gainB, returnSum);
  safeConnect(returnSum, returnHp);
  safeConnect(returnHp, lowShelf);
  safeConnect(lowShelf, dampLp);
  safeConnect(dampLp, wetMaster);
  safeConnect(wetMaster, wetDest);

  // Stereo Tunnel Ping-Pong Slapback Delay (115ms L / 178ms R, 24% cross-feedback through 2.6kHz concrete-damping LP)
  const slapNodes = [];
  let slapInputGain = null;
  let slapDampL = null;
  let slapDampR = null;

  if (typeof ctx.createDelay === 'function') {
    slapInputGain = ctx.createGain();
    slapInputGain.gain.value = STRATUM_SLAP_SEND[currentStratum] ?? 0.24;

    const slapHp = ctx.createBiquadFilter();
    slapHp.type = 'highpass';
    slapHp.frequency.value = 95;
    slapHp.Q.value = 0.707;

    const leftDelay = ctx.createDelay(0.5);
    leftDelay.delayTime.value = 0.115;

    const rightDelay = ctx.createDelay(0.5);
    rightDelay.delayTime.value = 0.178;

    slapDampL = ctx.createBiquadFilter();
    slapDampL.type = 'lowpass';
    slapDampL.frequency.value = 2600;
    slapDampL.Q.value = 0.7;

    slapDampR = ctx.createBiquadFilter();
    slapDampR.type = 'lowpass';
    slapDampR.frequency.value = 2600;
    slapDampR.Q.value = 0.7;

    const fbLtoR = ctx.createGain();
    fbLtoR.gain.value = 0.24;

    const fbRtoL = ctx.createGain();
    fbRtoL.gain.value = 0.24;

    const slapReturn = ctx.createGain();
    slapReturn.gain.value = 0.78;

    // Ping-pong topology: reverbSend -> slapInputGain -> slapHp -> leftDelay -> slapDampL -> fbLtoR -> rightDelay -> slapDampR -> fbRtoL -> leftDelay
    safeConnect(reverbSend, slapInputGain);
    safeConnect(slapInputGain, slapHp);
    safeConnect(slapHp, leftDelay);
    safeConnect(leftDelay, slapDampL);
    safeConnect(slapDampL, fbLtoR);
    safeConnect(fbLtoR, rightDelay);
    safeConnect(rightDelay, slapDampR);
    safeConnect(slapDampR, fbRtoL);
    safeConnect(fbRtoL, leftDelay);

    slapNodes.push(slapInputGain, slapHp, leftDelay, rightDelay, slapDampL, slapDampR, fbLtoR, fbRtoL, slapReturn);

    if (typeof ctx.createStereoPanner === 'function') {
      const slapPanL = ctx.createStereoPanner();
      slapPanL.pan.value = -0.82;
      const slapPanR = ctx.createStereoPanner();
      slapPanR.pan.value = 0.82;
      safeConnect(slapDampL, slapPanL);
      safeConnect(slapDampR, slapPanR);
      safeConnect(slapPanL, slapReturn);
      safeConnect(slapPanR, slapReturn);
      slapNodes.push(slapPanL, slapPanR);
    } else {
      safeConnect(slapDampL, slapReturn);
      safeConnect(slapDampR, slapReturn);
    }

    safeConnect(slapReturn, wetMaster);
  }

  // Initialize slot A as active
  let activeSlot = 'A';
  convA.buffer = getOrBuildIrBuffer(currentStratum);
  sendA.gain.value = 1.0;
  gainA.gain.value = 1.0;
  sendB.gain.value = 0.0;
  gainB.gain.value = 0.0;

  function setStratum(floorNum, rampSec = defaultFadeSec) {
    if (disposed) return currentStratum;
    const nextId = normalizeStratum(floorNum);
    const fade = clamp(Number(rampSec) || defaultFadeSec, 0.02, 5.0);
    const now = Number(ctx.currentTime) || 0;
    const profile = STRATUM_ACOUSTIC_PROFILES[nextId];

    if (nextId !== currentStratum) {
      const nextSlot = activeSlot === 'A' ? 'B' : 'A';
      const inConv = nextSlot === 'A' ? convA : convB;
      const inSend = nextSlot === 'A' ? sendA : sendB;
      const inGain = nextSlot === 'A' ? gainA : gainB;
      const outSend = activeSlot === 'A' ? sendA : sendB;
      const outGain = activeSlot === 'A' ? gainA : gainB;

      // Load new stratum IR into inactive slot before ramping
      inConv.buffer = getOrBuildIrBuffer(nextId);

      safeCancelAndHold(inSend.gain, now);
      safeCancelAndHold(outSend.gain, now);
      safeCancelAndHold(inGain.gain, now);
      safeCancelAndHold(outGain.gain, now);

      safeSetParam(inSend.gain, 1.0, now);
      safeLinearRamp(outSend.gain, 0.0, now + fade);
      safeLinearRamp(inGain.gain, 1.0, now + fade);
      safeLinearRamp(outGain.gain, 0.0, now + fade);

      activeSlot = nextSlot;
      currentStratum = nextId;
    }

    // Morph return spectral warmth, tunnel slapback level, & wet level
    const tc = fade * 0.35;
    safeRampTarget(lowShelf.gain, profile.lowBoostDb, now, tc);
    safeRampTarget(dampLp.frequency, clamp(profile.dampHz * 1.45, 800, 18000), now, tc);
    safeRampTarget(wetMaster.gain, profile.wetLevel * wetScale, now, tc);
    if (slapInputGain) {
      safeRampTarget(slapInputGain.gain, STRATUM_SLAP_SEND[nextId] ?? 0.24, now, tc);
    }
    if (slapDampL && slapDampR) {
      const slapDampHz = nextId === 4 ? 1450 : 2600;
      safeRampTarget(slapDampL.frequency, slapDampHz, now, tc);
      safeRampTarget(slapDampR.frequency, slapDampHz, now, tc);
    }

    return currentStratum;
  }

  function setReverbWet(scale) {
    if (disposed) return;
    wetScale = clamp(Number(scale), 0, 1.5);
    const now = Number(ctx.currentTime) || 0;
    const profile = STRATUM_ACOUSTIC_PROFILES[currentStratum];
    safeRampTarget(wetMaster.gain, profile.wetLevel * wetScale, now, 0.08);
  }

  function getCurrentStratum() {
    return currentStratum;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    safeDisconnect(reverbSend);
    safeDisconnect(sendA);
    safeDisconnect(sendB);
    safeDisconnect(convA);
    safeDisconnect(convB);
    safeDisconnect(gainA);
    safeDisconnect(gainB);
    safeDisconnect(returnSum);
    safeDisconnect(returnHp);
    safeDisconnect(lowShelf);
    safeDisconnect(dampLp);
    safeDisconnect(wetMaster);
    for (const n of slapNodes) safeDisconnect(n);
    slapNodes.length = 0;
    irCache.clear();
  }

  return {
    reverbSend,
    setStratum,
    setReverbWet,
    getCurrentStratum,
    dispose
  };
}

/**
 * 3D HRTF / equalpower spatial voice router with distance air-absorption filtering
 * and distance-weighted wet sends to the acoustic space rack.
 */
export function createSpatialVoiceRouter(ctx, dryBus, reverbSend, opts = {}) {
  let hrtfEnabled = Boolean(opts.hrtfEnabled ?? true);
  const rolloffFactor = clamp(opts.rolloffFactor ?? 1.25, 0.2, 4.0);
  let listenerPos = [0, 0, 0];
  let listenerFwd = [0, 0, -1];
  let listenerUp = [0, 1, 0];
  let disposed = false;

  const activeTargets = new Set();
  const pendingTimers = new Set();

  function updateListener(pos, fwd, up) {
    if (disposed) return;
    const p = extractVec3(pos);
    const f = extractVec3(fwd);
    const u = extractVec3(up);
    if (p) listenerPos = p;
    if (f) listenerFwd = f;
    if (u) listenerUp = u;

    const listener = ctx?.listener;
    if (!listener) return;
    const now = Number(ctx.currentTime) || 0;

    // Position: modern AudioParam API with legacy setPosition fallback
    if (listener.positionX && listener.positionY && listener.positionZ) {
      safeSetParam(listener.positionX, listenerPos[0], now);
      safeSetParam(listener.positionY, listenerPos[1], now);
      safeSetParam(listener.positionZ, listenerPos[2], now);
    } else if (typeof listener.setPosition === 'function') {
      try {
        listener.setPosition(listenerPos[0], listenerPos[1], listenerPos[2]);
      } catch { /* noop */ }
    }

    // Orientation: modern AudioParam API with legacy setOrientation fallback
    if (
      listener.forwardX && listener.forwardY && listener.forwardZ &&
      listener.upX && listener.upY && listener.upZ
    ) {
      safeSetParam(listener.forwardX, listenerFwd[0], now);
      safeSetParam(listener.forwardY, listenerFwd[1], now);
      safeSetParam(listener.forwardZ, listenerFwd[2], now);
      safeSetParam(listener.upX, listenerUp[0], now);
      safeSetParam(listener.upY, listenerUp[1], now);
      safeSetParam(listener.upZ, listenerUp[2], now);
    } else if (typeof listener.setOrientation === 'function') {
      try {
        listener.setOrientation(
          listenerFwd[0], listenerFwd[1], listenerFwd[2],
          listenerUp[0], listenerUp[1], listenerUp[2]
        );
      } catch { /* noop */ }
    }
  }

  function setHrtfEnabled(enabled) {
    hrtfEnabled = Boolean(enabled);
    const model = hrtfEnabled ? 'HRTF' : 'equalpower';
    for (const entry of activeTargets) {
      if (entry.panner) {
        try { entry.panner.panningModel = model; } catch { /* noop */ }
      }
    }
  }

  function createVoiceTarget(
    worldPos = null,
    { pan = 0, dryMul = 1.0, wetMul = 1.0, refDistance = 7, maxDistance = 125 } = {}
  ) {
    if (disposed || !ctx) {
      return { input: null, cleanup() {} };
    }

    const dryDest = dryBus || ctx.destination;
    const now = Number(ctx.currentTime) || 0;
    const input = ctx.createGain();
    input.gain.value = 1.0;

    const nodes = [input];
    let panner = null;

    const safeDryMul = Number.isFinite(Number(dryMul)) ? Number(dryMul) : 1.0;
    const safeWetMul = Number.isFinite(Number(wetMul)) ? Number(wetMul) : 1.0;

    const wp = extractVec3(worldPos);
    if (wp) {
      const acoustics = computeDistanceAcoustics(wp, listenerPos);

      const airFilter = ctx.createBiquadFilter();
      airFilter.type = 'lowpass';
      airFilter.frequency.value = acoustics.airCutoffHz;
      airFilter.Q.value = 0.65;
      nodes.push(airFilter);
      safeConnect(input, airFilter);

      const dryGain = ctx.createGain();
      nodes.push(dryGain);

      if (typeof ctx.createPanner === 'function') {
        panner = ctx.createPanner();
        panner.panningModel = hrtfEnabled ? 'HRTF' : 'equalpower';
        panner.distanceModel = 'inverse';
        panner.refDistance = Math.max(0.5, Number(refDistance) || 7);
        panner.maxDistance = Math.max(panner.refDistance + 1, Number(maxDistance) || 125);
        panner.rolloffFactor = rolloffFactor;

        if (panner.positionX && panner.positionY && panner.positionZ) {
          safeSetParam(panner.positionX, wp[0], now);
          safeSetParam(panner.positionY, wp[1], now);
          safeSetParam(panner.positionZ, wp[2], now);
        } else if (typeof panner.setPosition === 'function') {
          try { panner.setPosition(wp[0], wp[1], wp[2]); } catch { /* noop */ }
        }

        dryGain.gain.value = clamp(safeDryMul, 0, 4.0);
        nodes.push(panner);
        safeConnect(airFilter, panner);
        safeConnect(panner, dryGain);
        safeConnect(dryGain, dryDest);
      } else {
        dryGain.gain.value = clamp(safeDryMul * acoustics.gainScale, 0, 4.0);
        safeConnect(airFilter, dryGain);
        safeConnect(dryGain, dryDest);
      }

      if (reverbSend) {
        // Pre-panner, post-air-absorption tap weighted by distance wetSend
        const wetGain = ctx.createGain();
        const distWeightedWet = acoustics.wetSend * clamp(safeWetMul, 0, 3.0) * (0.28 + 0.72 * acoustics.gainScale);
        wetGain.gain.value = clamp(distWeightedWet, 0, 2.5);
        nodes.push(wetGain);
        safeConnect(airFilter, wetGain);
        safeConnect(wetGain, reverbSend);
      }
    } else {
      const dryGain = ctx.createGain();
      dryGain.gain.value = clamp(safeDryMul, 0, 4.0);
      nodes.push(dryGain);

      const safePan = clamp(Number(pan) || 0, -1, 1);
      if (Math.abs(safePan) > 0.01 && typeof ctx.createStereoPanner === 'function') {
        const stereoPanner = ctx.createStereoPanner();
        stereoPanner.pan.value = safePan;
        nodes.push(stereoPanner);
        safeConnect(input, stereoPanner);
        safeConnect(stereoPanner, dryGain);
      } else {
        safeConnect(input, dryGain);
      }
      safeConnect(dryGain, dryDest);

      if (reverbSend) {
        const wetGain = ctx.createGain();
        wetGain.gain.value = clamp(0.22 * safeWetMul, 0, 2.5);
        nodes.push(wetGain);
        safeConnect(input, wetGain);
        safeConnect(wetGain, reverbSend);
      }
    }

    let cleaned = false;
    const entry = {
      panner,
      disconnectAll() {
        if (cleaned) return;
        cleaned = true;
        activeTargets.delete(entry);
        for (const n of nodes) safeDisconnect(n);
      }
    };
    activeTargets.add(entry);

    function cleanup(afterSec = 0) {
      if (cleaned) return;
      const delaySec = Number(afterSec) || 0;
      if (delaySec <= 0) {
        entry.disconnectAll();
        return;
      }
      const timer = setTimeout(() => {
        pendingTimers.delete(timer);
        entry.disconnectAll();
      }, Math.max(10, Math.ceil(delaySec * 1000)));
      if (typeof timer.unref === 'function') timer.unref();
      pendingTimers.add(timer);
    }

    return { input, cleanup };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const t of pendingTimers) clearTimeout(t);
    pendingTimers.clear();
    for (const entry of Array.from(activeTargets)) {
      entry.disconnectAll();
    }
    activeTargets.clear();
  }

  return {
    updateListener,
    setHrtfEnabled,
    createVoiceTarget,
    dispose
  };
}

// Stratum-specific continuous bed tuning parameters (deep brown-noise air pressure + subtle hum)
const STRATUM_AMB_PARAMS = Object.freeze({
  1: { humLevel: 0.068, pressureLp: 105, pressureLevel: 0.44, airFreq: 640, airQ: 2.2, airLevel: 0.14, airSweepHz: 0.12, airSweepSpan: 210, droneLp: 125, droneHarm: 1.50, breathRate: 0.085 },
  2: { humLevel: 0.022, pressureLp: 96, pressureLevel: 0.48, airFreq: 360, airQ: 1.8, airLevel: 0.17, airSweepHz: 0.10, airSweepSpan: 155, droneLp: 112, droneHarm: 1.495, breathRate: 0.105 },
  3: { humLevel: 0.003, pressureLp: 118, pressureLevel: 0.46, airFreq: 510, airQ: 3.1, airLevel: 0.19, airSweepHz: 0.085, airSweepSpan: 245, droneLp: 132, droneHarm: 1.502, breathRate: 0.09 },
  4: { humLevel: 0.002, pressureLp: 78, pressureLevel: 0.54, airFreq: 230, airQ: 2.7, airLevel: 0.20, airSweepHz: 0.15, airSweepSpan: 105, droneLp: 96, droneHarm: 1.334, breathRate: 0.16 },
  5: { humLevel: 0.002, pressureLp: 88, pressureLevel: 0.56, airFreq: 295, airQ: 2.5, airLevel: 0.21, airSweepHz: 0.11, airSweepSpan: 150, droneLp: 108, droneHarm: 1.414, breathRate: 0.13 }
});

/**
 * Continuous procedural subterranean room-tone bed (deep brown-noise air pressure,
 * slow breathing tunnel draft, tastefully subtle 60/120Hz transformer hum) +
 * physical-modeling stochastic 3D environmental micro-events morphing across Strata 1..5.
 */
export function createStratumAmbienceEngine(ctx, ambBus, reverbSend, noiseBuffers) {
  let currentStratum = 1;
  let userLevel = 1.0;
  let disposed = false;
  let eventTimer = 2.4;
  const rng = mulberry32(198651);

  if (!ctx) {
    return {
      setStratum(floorNum) { currentStratum = normalizeStratum(floorNum); return currentStratum; },
      update() {},
      pulseRealityShift() {},
      setLevel(val) { userLevel = clamp(val, 0, 2.0); },
      dispose() { disposed = true; }
    };
  }

  const dest = ambBus || ctx.destination;
  const buffers = ensureFallbackNoiseBuffers(ctx, noiseBuffers);
  const initProfile = STRATUM_ACOUSTIC_PROFILES[currentStratum];
  const initBed = STRATUM_AMB_PARAMS[currentStratum];

  // Master ambience gain
  const ambMaster = ctx.createGain();
  ambMaster.gain.value = initProfile.ambLevel * userLevel;
  safeConnect(ambMaster, dest);

  // Shared slow subterranean breathing LFO
  const breathLfo = ctx.createOscillator();
  breathLfo.type = 'sine';
  breathLfo.frequency.value = initBed.breathRate;

  // Layer 1A: Deep Brown-Noise Subterranean Air Pressure Bed
  let pressureSrc = null;
  const pressureFilter = ctx.createBiquadFilter();
  pressureFilter.type = 'lowpass';
  pressureFilter.frequency.value = initBed.pressureLp;
  pressureFilter.Q.value = 1.0;

  const pressureGain = ctx.createGain();
  pressureGain.gain.value = initBed.pressureLevel;

  const pressureBreathDepth = ctx.createGain();
  pressureBreathDepth.gain.value = 0.09;

  const pressureBuf = buffers.brown || buffers.pink;
  if (pressureBuf && typeof ctx.createBufferSource === 'function') {
    pressureSrc = ctx.createBufferSource();
    pressureSrc.buffer = pressureBuf;
    pressureSrc.loop = true;
    safeConnect(pressureSrc, pressureFilter);
  }
  safeConnect(pressureFilter, pressureGain);
  safeConnect(breathLfo, pressureBreathDepth);
  safeConnect(pressureBreathDepth, pressureGain.gain);
  safeConnect(pressureGain, ambMaster);

  let pressureWetGain = null;
  if (reverbSend) {
    pressureWetGain = ctx.createGain();
    pressureWetGain.gain.value = 0.22;
    safeConnect(pressureGain, pressureWetGain);
    safeConnect(pressureWetGain, reverbSend);
  }

  // Layer 1B: Subtle Deep Structural Sub-Resonance (heavily lowpassed, never synthy)
  const droneOscA = ctx.createOscillator();
  droneOscA.type = 'sine';
  droneOscA.frequency.value = initProfile.droneHz;

  const droneOscB = ctx.createOscillator();
  droneOscB.type = 'triangle';
  droneOscB.frequency.value = initProfile.droneHz * initBed.droneHarm;

  const droneFilter = ctx.createBiquadFilter();
  droneFilter.type = 'lowpass';
  droneFilter.frequency.value = initBed.droneLp;
  droneFilter.Q.value = 0.85;

  const droneGain = ctx.createGain();
  droneGain.gain.value = 0.22;

  const breathDepth = ctx.createGain();
  breathDepth.gain.value = 0.05;

  safeConnect(droneOscA, droneFilter);
  safeConnect(droneOscB, droneFilter);
  safeConnect(droneFilter, droneGain);
  safeConnect(breathLfo, breathDepth);
  safeConnect(breathDepth, droneGain.gain);
  safeConnect(droneGain, ambMaster);

  let droneWetGain = null;
  if (reverbSend) {
    droneWetGain = ctx.createGain();
    droneWetGain.gain.value = 0.18;
    safeConnect(droneGain, droneWetGain);
    safeConnect(droneWetGain, reverbSend);
  }

  // Layer 2: Tastefully Subtle 60/120Hz Cheyenne Transformer Hum (grounded, never obnoxious)
  const hum60 = ctx.createOscillator();
  hum60.type = 'sine';
  hum60.frequency.value = 60;
  const hum120 = ctx.createOscillator();
  hum120.type = 'triangle';
  hum120.frequency.value = 120;
  const hum180 = ctx.createOscillator();
  hum180.type = 'sine';
  hum180.frequency.value = 180;

  const hum60Gain = ctx.createGain();
  hum60Gain.gain.value = 0.62;
  const hum120Gain = ctx.createGain();
  hum120Gain.gain.value = 0.28;
  const hum180Gain = ctx.createGain();
  hum180Gain.gain.value = 0.10;

  const humFilter = ctx.createBiquadFilter();
  humFilter.type = 'lowpass';
  humFilter.frequency.value = 260;
  humFilter.Q.value = 0.9;

  const humGain = ctx.createGain();
  humGain.gain.value = initBed.humLevel;

  safeConnect(hum60, hum60Gain);
  safeConnect(hum120, hum120Gain);
  safeConnect(hum180, hum180Gain);
  safeConnect(hum60Gain, humFilter);
  safeConnect(hum120Gain, humFilter);
  safeConnect(hum180Gain, humFilter);
  safeConnect(humFilter, humGain);
  safeConnect(humGain, ambMaster);

  // Layer 3: Slow Breathing Tunnel Draft (looping pink noise through slow-swept bandpass + stereo drift)
  let airSrc = null;
  const airFilter = ctx.createBiquadFilter();
  airFilter.type = 'bandpass';
  airFilter.frequency.value = initBed.airFreq;
  airFilter.Q.value = initBed.airQ;

  const airGain = ctx.createGain();
  airGain.gain.value = initBed.airLevel;

  let airPanner = null;
  if (typeof ctx.createStereoPanner === 'function') {
    airPanner = ctx.createStereoPanner();
    airPanner.pan.value = 0;
  }

  if (buffers.pink && typeof ctx.createBufferSource === 'function') {
    airSrc = ctx.createBufferSource();
    airSrc.buffer = buffers.pink;
    airSrc.loop = true;
    safeConnect(airSrc, airFilter);
  }
  safeConnect(airFilter, airGain);
  if (airPanner) {
    safeConnect(airGain, airPanner);
    safeConnect(airPanner, ambMaster);
  } else {
    safeConnect(airGain, ambMaster);
  }

  let airWetGain = null;
  if (reverbSend) {
    airWetGain = ctx.createGain();
    airWetGain.gain.value = 0.42;
    safeConnect(airGain, airWetGain);
    safeConnect(airWetGain, reverbSend);
  }

  // Start continuous generators
  try { pressureSrc?.start(); } catch { /* noop */ }
  try { droneOscA.start(); } catch { /* noop */ }
  try { droneOscB.start(); } catch { /* noop */ }
  try { breathLfo.start(); } catch { /* noop */ }
  try { hum60.start(); } catch { /* noop */ }
  try { hum120.start(); } catch { /* noop */ }
  try { hum180.start(); } catch { /* noop */ }
  try { airSrc?.start(); } catch { /* noop */ }

  // Helper to route a one-shot micro-event into 3D space around the listener
  function createMicroEventOut(listenerPos, wetAmount = 0.75) {
    const now = Number(ctx.currentTime) || 0;
    const lp = extractVec3(listenerPos) || [0, 0, 0];
    const angle = rng() * Math.PI * 2;
    const dist = 8 + rng() * 20;
    const elev = (rng() - 0.35) * 6;
    const wx = lp[0] + Math.cos(angle) * dist;
    const wy = lp[1] + elev;
    const wz = lp[2] + Math.sin(angle) * dist;

    const input = ctx.createGain();
    input.gain.value = 1.0;

    const nodes = [input];
    if (typeof ctx.createPanner === 'function') {
      const p = ctx.createPanner();
      p.panningModel = 'equalpower';
      p.distanceModel = 'inverse';
      p.refDistance = 8;
      p.maxDistance = 90;
      p.rolloffFactor = 1.0;
      if (p.positionX && p.positionY && p.positionZ) {
        safeSetParam(p.positionX, wx, now);
        safeSetParam(p.positionY, wy, now);
        safeSetParam(p.positionZ, wz, now);
      } else if (typeof p.setPosition === 'function') {
        try { p.setPosition(wx, wy, wz); } catch { /* noop */ }
      }
      nodes.push(p);
      safeConnect(input, p);
      safeConnect(p, ambMaster);
    } else if (typeof ctx.createStereoPanner === 'function') {
      const sp = ctx.createStereoPanner();
      sp.pan.value = Math.cos(angle) * 0.85;
      nodes.push(sp);
      safeConnect(input, sp);
      safeConnect(sp, ambMaster);
    } else {
      safeConnect(input, ambMaster);
    }

    if (reverbSend && wetAmount > 0) {
      const wg = ctx.createGain();
      wg.gain.value = clamp(wetAmount, 0, 1.5);
      nodes.push(wg);
      safeConnect(input, wg);
      safeConnect(wg, reverbSend);
    }

    return {
      input,
      cleanup() {
        for (const n of nodes) safeDisconnect(n);
      }
    };
  }

  // Reusable physical bowed-steel / stressed subterranean bulkhead groan generator
  function fireBowedSteelGroan(listenerPos, {
    baseFreq = 52,
    resStartHz = 380,
    resEndHz = 210,
    dur = 1.8,
    wetAmount = 1.08,
    level = 0.22
  } = {}) {
    const now = Number(ctx.currentTime) || 0;
    const out = createMicroEventOut(listenerPos, wetAmount);
    const localNodes = [];

    const saw = ctx.createOscillator();
    saw.type = 'sawtooth';
    safeSetParam(saw.frequency, baseFreq, now);
    safeExpRamp(saw.frequency, Math.max(22, baseFreq * (0.76 + rng() * 0.12)), now + dur);

    const mixIn = ctx.createGain();
    mixIn.gain.value = 0.72;
    safeConnect(saw, mixIn);
    localNodes.push(saw, mixIn);

    let noiseSrc = null;
    if ((buffers.brown || buffers.pink) && typeof ctx.createBufferSource === 'function') {
      noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = buffers.brown || buffers.pink;
      noiseSrc.loop = true;
      const nGain = ctx.createGain();
      nGain.gain.value = 0.45;
      safeConnect(noiseSrc, nGain);
      safeConnect(nGain, mixIn);
      localNodes.push(noiseSrc, nGain);
    }

    let stage = mixIn;
    if (typeof ctx.createWaveShaper === 'function') {
      const shaper = ctx.createWaveShaper();
      shaper.curve = getSoftSatCurve(2.6);
      try { shaper.oversample = '2x'; } catch { /* noop */ }
      safeConnect(stage, shaper);
      stage = shaper;
      localNodes.push(shaper);
    }

    const resBp = ctx.createBiquadFilter();
    resBp.type = 'bandpass';
    safeSetParam(resBp.frequency, resStartHz, now);
    safeExpRamp(resBp.frequency, Math.max(95, resEndHz), now + dur);
    resBp.Q.value = 9.5;

    const g = ctx.createGain();
    safeSetParam(g.gain, 0.0001, now);
    safeLinearRamp(g.gain, level, now + dur * 0.34);
    safeExpRamp(g.gain, 0.0005, now + dur);

    safeConnect(stage, resBp);
    safeConnect(resBp, g);
    safeConnect(g, out.input);
    localNodes.push(resBp, g);

    saw.onended = () => {
      safeStop(noiseSrc);
      for (const n of localNodes) safeDisconnect(n);
      out.cleanup();
    };
    try {
      saw.start(now);
      noiseSrc?.start(now);
      saw.stop(now + dur + 0.04);
      noiseSrc?.stop(now + dur + 0.04);
    } catch {
      for (const n of localNodes) safeDisconnect(n);
      out.cleanup();
    }
  }

  // Reusable deep tectonic sub-thud / rumble generator
  function fireTectonicSubThud(listenerPos, {
    startHz = 52,
    endHz = 22,
    dur = 1.25,
    wetAmount = 1.15,
    level = 0.28
  } = {}) {
    const now = Number(ctx.currentTime) || 0;
    const out = createMicroEventOut(listenerPos, wetAmount);
    const localNodes = [];

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    safeSetParam(osc.frequency, startHz, now);
    safeExpRamp(osc.frequency, Math.max(18, endHz), now + dur);

    const oscG = ctx.createGain();
    safeSetParam(oscG.gain, 0.0001, now);
    safeLinearRamp(oscG.gain, level, now + dur * 0.14);
    safeExpRamp(oscG.gain, 0.0005, now + dur);

    safeConnect(osc, oscG);
    safeConnect(oscG, out.input);
    localNodes.push(osc, oscG);

    let brownSrc = null;
    if ((buffers.brown || buffers.pink) && typeof ctx.createBufferSource === 'function') {
      brownSrc = ctx.createBufferSource();
      brownSrc.buffer = buffers.brown || buffers.pink;
      brownSrc.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 92;
      lp.Q.value = 1.8;
      const bg = ctx.createGain();
      safeSetParam(bg.gain, 0.0001, now);
      safeLinearRamp(bg.gain, level * 1.15, now + dur * 0.16);
      safeExpRamp(bg.gain, 0.0005, now + dur);
      safeConnect(brownSrc, lp);
      safeConnect(lp, bg);
      safeConnect(bg, out.input);
      localNodes.push(brownSrc, lp, bg);
    }

    osc.onended = () => {
      safeStop(brownSrc);
      for (const n of localNodes) safeDisconnect(n);
      out.cleanup();
    };
    try {
      osc.start(now);
      brownSrc?.start(now);
      osc.stop(now + dur + 0.04);
      brownSrc?.stop(now + dur + 0.04);
    } catch {
      for (const n of localNodes) safeDisconnect(n);
      out.cleanup();
    }
  }

  function fireMicroEvent(stratumId, listenerPos, flickerLevel) {
    if (disposed) return;
    const now = Number(ctx.currentTime) || 0;
    const roll = rng();

    if (stratumId === 1) {
      if (roll < 0.42 || flickerLevel > 0.35) {
        // Stratum 1A: Crisp 60Hz fluorescent starter relay click + harsh brief ballast arc sputter
        const out = createMicroEventOut(listenerPos, 0.58);
        const arcDur = 0.09 + rng() * 0.16;
        const arcDelay = 0.018 + rng() * 0.018;
        const localNodes = [];

        // Mechanical bimetal relay snap click (5ms crisp high-mid transient)
        if (buffers.white && typeof ctx.createBufferSource === 'function') {
          const clickSrc = ctx.createBufferSource();
          clickSrc.buffer = buffers.white;
          const clickBp = ctx.createBiquadFilter();
          clickBp.type = 'bandpass';
          clickBp.frequency.value = 2600 + rng() * 1200;
          clickBp.Q.value = 1.6;
          const clickG = ctx.createGain();
          safeSetParam(clickG.gain, 0.0001, now);
          safeLinearRamp(clickG.gain, 0.24 * (1 + flickerLevel * 0.5), now + 0.0015);
          safeExpRamp(clickG.gain, 0.0005, now + 0.009);
          safeConnect(clickSrc, clickBp);
          safeConnect(clickBp, clickG);
          safeConnect(clickG, out.input);
          localNodes.push(clickSrc, clickBp, clickG);
          try { clickSrc.start(now); clickSrc.stop(now + 0.014); } catch { /* noop */ }
        }

        // Harsh brief 120Hz ballast arc sputter
        const arcBuf = buffers.arcWelder || buffers.crackle;
        if (arcBuf && typeof ctx.createBufferSource === 'function') {
          const arcSrc = ctx.createBufferSource();
          arcSrc.buffer = arcBuf;
          arcSrc.loop = true;
          const arcBp = ctx.createBiquadFilter();
          arcBp.type = 'bandpass';
          arcBp.frequency.value = 2100 + rng() * 1800;
          arcBp.Q.value = 1.25;
          const arcG = ctx.createGain();
          const tArc = now + arcDelay;
          safeSetParam(arcG.gain, 0.0001, tArc);
          safeLinearRamp(arcG.gain, 0.22 * (1 + flickerLevel * 0.65), tArc + 0.008);
          safeExpRamp(arcG.gain, 0.0005, tArc + arcDur);
          safeConnect(arcSrc, arcBp);
          safeConnect(arcBp, arcG);
          safeConnect(arcG, out.input);
          localNodes.push(arcSrc, arcBp, arcG);
          arcSrc.onended = () => {
            for (const n of localNodes) safeDisconnect(n);
            out.cleanup();
          };
          const offset = rng() * Math.max(0.05, (arcBuf.duration || 1.2) * 0.6);
          try {
            arcSrc.start(tArc, offset);
            arcSrc.stop(tArc + arcDur + 0.02);
          } catch {
            try { arcSrc.start(tArc); arcSrc.stop(tArc + arcDur + 0.02); } catch { out.cleanup(); }
          }
        } else {
          out.cleanup();
        }
      } else if (roll < 0.78) {
        // Stratum 1B: Deep bowed-steel hangar bulkhead groan
        fireBowedSteelGroan(listenerPos, {
          baseFreq: 44 + rng() * 22,
          resStartHz: 310 + rng() * 210,
          resEndHz: 155 + rng() * 95,
          dur: 1.4 + rng() * 0.9,
          wetAmount: 1.05,
          level: 0.20
        });
      } else if (buffers.metalClang && typeof ctx.createBufferSource === 'function') {
        // Stratum 1C: Distant forged-steel hangar beam / bulkhead modal clank
        const out = createMicroEventOut(listenerPos, 0.96);
        const src = ctx.createBufferSource();
        src.buffer = buffers.metalClang;
        const rate = 0.72 + rng() * 0.48;
        if (src.playbackRate) safeSetParam(src.playbackRate, rate, now);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2100 + rng() * 1400;
        const g = ctx.createGain();
        g.gain.value = 0.16;
        safeConnect(src, lp);
        safeConnect(lp, g);
        safeConnect(g, out.input);
        const dur = Math.min(1.5, (buffers.metalClang.duration || 1.2) / rate);
        src.onended = () => { safeDisconnect(src); safeDisconnect(lp); safeDisconnect(g); out.cleanup(); };
        try { src.start(now); src.stop(now + dur + 0.02); } catch { out.cleanup(); }
      }
    } else if (stratumId === 2) {
      if (roll < 0.36 && buffers.rockGravel && typeof ctx.createBufferSource === 'function') {
        // Stratum 2A: Authentic stereo tumbling rock-settling rattle into 3.10s basalt reverb
        const out = createMicroEventOut(listenerPos, 1.18);
        const src = ctx.createBufferSource();
        src.buffer = buffers.rockGravel;
        const rate = 0.80 + rng() * 0.42;
        if (src.playbackRate) safeSetParam(src.playbackRate, rate, now);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 3400 + rng() * 900;
        const g = ctx.createGain();
        const dur = Math.min(1.6, (buffers.rockGravel.duration || 1.6) / rate);
        safeSetParam(g.gain, 0.0001, now);
        safeLinearRamp(g.gain, 0.26, now + 0.04);
        safeExpRamp(g.gain, 0.0005, now + dur);
        safeConnect(src, lp);
        safeConnect(lp, g);
        safeConnect(g, out.input);
        src.onended = () => { safeDisconnect(src); safeDisconnect(lp); safeDisconnect(g); out.cleanup(); };
        try { src.start(now); src.stop(now + dur + 0.03); } catch { out.cleanup(); }
      } else if (roll < 0.64) {
        // Stratum 2B: Hollow bubble-pitched water droplets into long wet basalt reverb
        const out = createMicroEventOut(listenerPos, 1.35);
        const dur = 0.044 + rng() * 0.024;
        const fStart = 680 + rng() * 480;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        safeSetParam(osc.frequency, fStart, now);
        safeExpRamp(osc.frequency, fStart * (1.95 + rng() * 0.42), now + dur);
        const g = ctx.createGain();
        safeSetParam(g.gain, 0.0001, now);
        safeLinearRamp(g.gain, 0.14, now + 0.004);
        safeExpRamp(g.gain, 0.0005, now + dur);
        safeConnect(osc, g);
        safeConnect(g, out.input);
        osc.onended = () => { safeDisconnect(osc); safeDisconnect(g); out.cleanup(); };
        try { osc.start(now); osc.stop(now + dur + 0.02); } catch { out.cleanup(); }
      } else if (roll < 0.84) {
        // Stratum 2C: Distant deep tectonic sub-thud
        fireTectonicSubThud(listenerPos, {
          startHz: 54 + rng() * 14,
          endHz: 22 + rng() * 5,
          dur: 0.95 + rng() * 0.55,
          wetAmount: 1.12,
          level: 0.26
        });
      } else {
        // Stratum 2D: Muted amber beacon low-pass radar pulse
        const out = createMicroEventOut(listenerPos, 1.05);
        const dur = 0.52;
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = 465 + rng() * 48;
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 640;
        lp.Q.value = 0.9;
        const g = ctx.createGain();
        safeSetParam(g.gain, 0.0001, now);
        safeLinearRamp(g.gain, 0.085, now + 0.11);
        safeExpRamp(g.gain, 0.0005, now + dur);
        safeConnect(osc, lp);
        safeConnect(lp, g);
        safeConnect(g, out.input);
        osc.onended = () => { safeDisconnect(osc); safeDisconnect(lp); safeDisconnect(g); out.cleanup(); };
        try { osc.start(now); osc.stop(now + dur + 0.03); } catch { out.cleanup(); }
      }
    } else if (stratumId === 3) {
      if (roll < 0.52 && buffers.pink) {
        // Stratum 3A: Eerie ossuary wind howl in 4.40s cathedral tail
        const out = createMicroEventOut(listenerPos, 1.28);
        const dur = 1.65 + rng() * 0.95;
        const src = ctx.createBufferSource();
        src.buffer = buffers.pink;
        src.loop = true;
        const fStart = 290 + rng() * 250;
        const flt1 = ctx.createBiquadFilter();
        flt1.type = 'bandpass';
        safeSetParam(flt1.frequency, fStart, now);
        safeExpRamp(flt1.frequency, fStart * 1.46, now + dur * 0.48);
        safeExpRamp(flt1.frequency, fStart * 0.78, now + dur);
        flt1.Q.value = 7.4;

        const flt2 = ctx.createBiquadFilter();
        flt2.type = 'bandpass';
        safeSetParam(flt2.frequency, fStart * 1.52, now);
        safeExpRamp(flt2.frequency, fStart * 2.15, now + dur * 0.52);
        safeExpRamp(flt2.frequency, fStart * 1.18, now + dur);
        flt2.Q.value = 8.2;

        const g = ctx.createGain();
        safeSetParam(g.gain, 0.0001, now);
        safeLinearRamp(g.gain, 0.17, now + dur * 0.42);
        safeExpRamp(g.gain, 0.0005, now + dur);
        safeConnect(src, flt1);
        safeConnect(src, flt2);
        safeConnect(flt1, g);
        safeConnect(flt2, g);
        safeConnect(g, out.input);
        src.onended = () => {
          safeDisconnect(src); safeDisconnect(flt1); safeDisconnect(flt2); safeDisconnect(g);
          out.cleanup();
        };
        try { src.start(now); src.stop(now + dur + 0.04); } catch { out.cleanup(); }
      } else if (buffers.metalClang && typeof ctx.createBufferSource === 'function') {
        // Stratum 3B: Distant metallic/bone modal chime resonance in 4.40s cathedral tail
        const out = createMicroEventOut(listenerPos, 1.38);
        const src = ctx.createBufferSource();
        src.buffer = buffers.metalClang;
        const rate = 1.15 + rng() * 0.75;
        if (src.playbackRate) safeSetParam(src.playbackRate, rate, now);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1050 + rng() * 1150;
        bp.Q.value = 3.2;
        const dur = Math.min(1.2, (buffers.metalClang.duration || 1.2) / rate);
        const g = ctx.createGain();
        safeSetParam(g.gain, 0.0001, now);
        safeLinearRamp(g.gain, 0.18, now + 0.028); // soften hammer click into distant resonant chime
        safeExpRamp(g.gain, 0.0005, now + dur);
        safeConnect(src, bp);
        safeConnect(bp, g);
        safeConnect(g, out.input);
        src.onended = () => { safeDisconnect(src); safeDisconnect(bp); safeDisconnect(g); out.cleanup(); };
        try { src.start(now); src.stop(now + dur + 0.03); } catch { out.cleanup(); }
      } else {
        // Fallback Bessel modal resonance if buffer absent
        const out = createMicroEventOut(listenerPos, 1.35);
        const dur = 0.95 + rng() * 0.6;
        const base = 420 + rng() * 280;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.value = base;
        osc2.frequency.value = base * 2.756;
        const g = ctx.createGain();
        safeSetParam(g.gain, 0.0001, now);
        safeLinearRamp(g.gain, 0.075, now + 0.025);
        safeExpRamp(g.gain, 0.0004, now + dur);
        safeConnect(osc1, g);
        safeConnect(osc2, g);
        safeConnect(g, out.input);
        osc1.onended = () => { safeDisconnect(osc1); safeDisconnect(osc2); safeDisconnect(g); out.cleanup(); };
        try {
          osc1.start(now);
          osc2.start(now);
          osc1.stop(now + dur + 0.03);
          osc2.stop(now + dur + 0.03);
        } catch { out.cleanup(); }
      }
    } else {
      // Strata 4 & 5: Viscous sub-bass breathing swell + distant tectonic rumble & bowed-metal abyssal groan
      if (roll < 0.38 && (buffers.brown || buffers.pink)) {
        const out = createMicroEventOut(listenerPos, 1.08);
        const dur = 1.25 + rng() * 0.85;
        const src = ctx.createBufferSource();
        src.buffer = buffers.brown || buffers.pink;
        src.loop = true;
        const flt = ctx.createBiquadFilter();
        flt.type = 'bandpass';
        safeSetParam(flt.frequency, 280 + rng() * 140, now);
        safeExpRamp(flt.frequency, 88 + rng() * 34, now + dur * 0.62);
        safeExpRamp(flt.frequency, 190, now + dur);
        flt.Q.value = 4.5;
        const g = ctx.createGain();
        safeSetParam(g.gain, 0.0001, now);
        safeLinearRamp(g.gain, 0.25, now + dur * 0.38);
        safeExpRamp(g.gain, 0.0005, now + dur);
        safeConnect(src, flt);
        safeConnect(flt, g);
        safeConnect(g, out.input);
        src.onended = () => { safeDisconnect(src); safeDisconnect(flt); safeDisconnect(g); out.cleanup(); };
        try { src.start(now); src.stop(now + dur + 0.03); } catch { out.cleanup(); }
      } else if (roll < 0.70) {
        fireTectonicSubThud(listenerPos, {
          startHz: 48 + rng() * 14,
          endHz: 20 + rng() * 5,
          dur: 1.45 + rng() * 0.8,
          wetAmount: 1.22,
          level: 0.28
        });
      } else {
        fireBowedSteelGroan(listenerPos, {
          baseFreq: 34 + rng() * 18,
          resStartHz: 210 + rng() * 185,
          resEndHz: 112 + rng() * 68,
          dur: 1.85 + rng() * 0.95,
          wetAmount: 1.32,
          level: 0.23
        });
      }
    }
  }

  function setStratum(floorNum) {
    if (disposed) return currentStratum;
    const nextId = normalizeStratum(floorNum);
    currentStratum = nextId;
    const profile = STRATUM_ACOUSTIC_PROFILES[nextId];
    const bed = STRATUM_AMB_PARAMS[nextId];
    const now = Number(ctx.currentTime) || 0;

    safeRampTarget(pressureFilter.frequency, bed.pressureLp, now, 0.3);
    safeRampTarget(pressureGain.gain, bed.pressureLevel, now, 0.3);
    safeRampTarget(droneOscA.frequency, profile.droneHz, now, 0.28);
    safeRampTarget(droneOscB.frequency, profile.droneHz * bed.droneHarm, now, 0.28);
    safeRampTarget(droneFilter.frequency, bed.droneLp, now, 0.25);
    safeRampTarget(breathLfo.frequency, bed.breathRate, now, 0.3);
    safeRampTarget(humGain.gain, bed.humLevel, now, 0.25);
    safeRampTarget(airFilter.frequency, bed.airFreq, now, 0.3);
    safeRampTarget(airFilter.Q, bed.airQ, now, 0.3);
    safeRampTarget(airGain.gain, bed.airLevel, now, 0.3);
    safeRampTarget(ambMaster.gain, profile.ambLevel * userLevel, now, 0.3);
    return currentStratum;
  }

  function update(dt = 0.016, time = 0, state = {}) {
    if (disposed) return;
    const safeDt = clamp(Number(dt) || 0, 0, 0.25);
    const safeTime = Number.isFinite(Number(time)) ? Number(time) : 0;
    const { floorNum, listenerPos, flickerLevel = 0 } = state || {};

    if (floorNum !== undefined && normalizeStratum(floorNum) !== currentStratum) {
      setStratum(floorNum);
    }

    const bed = STRATUM_AMB_PARAMS[currentStratum];
    const now = Number(ctx.currentTime) || 0;

    // Smooth organic bandpass sweep + slow stereo draft drift on tunnel airflow
    const sweptAirHz = clamp(
      bed.airFreq + Math.sin(safeTime * bed.airSweepHz * Math.PI * 2) * bed.airSweepSpan,
      90,
      3600
    );
    safeRampTarget(airFilter.frequency, sweptAirHz, now, 0.12);
    if (airPanner) {
      safeRampTarget(airPanner.pan, Math.sin(safeTime * 0.21) * 0.42, now, 0.2);
    }

    // Tastefully subtle fluorescent ballast modulation from flickerLevel in Cheyenne/Basalt strata
    const safeFlicker = clamp(Number(flickerLevel) || 0, 0, 1);
    if (currentStratum <= 2 && safeFlicker > 0.01) {
      const buzzMul = 1 + safeFlicker * (0.45 + 0.35 * Math.sin(safeTime * 47));
      safeRampTarget(humGain.gain, bed.humLevel * buzzMul, now, 0.03);
    }

    // Stochastic 3D spatial micro-events every 1.8 - 5.5s
    eventTimer -= safeDt;
    if (eventTimer <= 0) {
      fireMicroEvent(currentStratum, listenerPos, safeFlicker);
      eventTimer = 1.8 + rng() * 3.7;
    }
  }

  function pulseRealityShift(intensity = 1.0) {
    if (disposed) return;
    const now = Number(ctx.currentTime) || 0;
    const amt = clamp(Number(intensity) || 1.0, 0.2, 2.0);
    const cents = (18 + rng() * 14) * amt;
    const sign = rng() < 0.5 ? -1 : 1;

    if (droneOscA.detune) {
      safeCancelAndHold(droneOscA.detune, now);
      safeSetParam(droneOscA.detune, sign * cents, now);
      safeRampTarget(droneOscA.detune, 0, now + 0.05, 0.18);
    }
    if (droneOscB.detune) {
      safeCancelAndHold(droneOscB.detune, now);
      safeSetParam(droneOscB.detune, -sign * cents * 1.2, now);
      safeRampTarget(droneOscB.detune, 0, now + 0.05, 0.22);
    }

    // Physical subterranean gravity-well pressure dip into reverb
    fireTectonicSubThud([0, 0, 0], {
      startHz: 62 * (1 + sign * 0.08),
      endHz: 24,
      dur: 0.65,
      wetAmount: 1.15,
      level: 0.18 * amt
    });
  }

  function setLevel(val) {
    if (disposed) return;
    userLevel = clamp(Number(val), 0, 2.0);
    const now = Number(ctx.currentTime) || 0;
    const profile = STRATUM_ACOUSTIC_PROFILES[currentStratum];
    safeRampTarget(ambMaster.gain, profile.ambLevel * userLevel, now, 0.08);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    safeStop(pressureSrc);
    safeStop(droneOscA);
    safeStop(droneOscB);
    safeStop(breathLfo);
    safeStop(hum60);
    safeStop(hum120);
    safeStop(hum180);
    safeStop(airSrc);

    safeDisconnect(pressureSrc);
    safeDisconnect(pressureFilter);
    safeDisconnect(pressureGain);
    safeDisconnect(pressureBreathDepth);
    safeDisconnect(pressureWetGain);
    safeDisconnect(droneOscA);
    safeDisconnect(droneOscB);
    safeDisconnect(droneFilter);
    safeDisconnect(droneGain);
    safeDisconnect(breathLfo);
    safeDisconnect(breathDepth);
    safeDisconnect(droneWetGain);
    safeDisconnect(hum60);
    safeDisconnect(hum120);
    safeDisconnect(hum180);
    safeDisconnect(hum60Gain);
    safeDisconnect(hum120Gain);
    safeDisconnect(hum180Gain);
    safeDisconnect(humFilter);
    safeDisconnect(humGain);
    safeDisconnect(airSrc);
    safeDisconnect(airFilter);
    safeDisconnect(airGain);
    safeDisconnect(airPanner);
    safeDisconnect(airWetGain);
    safeDisconnect(ambMaster);
  }

  return {
    setStratum,
    update,
    pulseRealityShift,
    setLevel,
    dispose
  };
}

/**
 * Physical-weight S-4 Sport Model Element-115 gravitic turbine & sub-harmonic air-displacement engine:
 * - Warm saturated sub-bass fundamental (36-78Hz sine + triangle through soft saturation & lowpass)
 * - Two phase-beating narrow-bandpass filtered noise/saw electromagnetic turbine harmonics
 * - Tactile VTOL hover floor downwash (9-16Hz AM-modulated brown noise throb + gritty dust wash)
 * - High-speed wall-skim Doppler rushing stereo jet-tunnel roar
 */
export function createSaucerPropulsionEngine(ctx, sfxBus, reverbSend, noiseBuffers) {
  let active = true;
  let userLevel = 1.0;
  let disposed = false;

  if (!ctx) {
    return {
      update(dt, flightTelemetry) { return computePropulsionParams(flightTelemetry); },
      setActive(v) { active = Boolean(v); },
      setLevel(v) { userLevel = clamp(v, 0, 2.0); },
      dispose() { disposed = true; }
    };
  }

  const dest = sfxBus || ctx.destination;
  const buffers = ensureFallbackNoiseBuffers(ctx, noiseBuffers);
  const initParams = computePropulsionParams({});

  // Master active gate & volume
  const propMaster = ctx.createGain();
  propMaster.gain.value = 1.0;

  const activeGate = ctx.createGain();
  activeGate.gain.value = active ? userLevel : 0;

  safeConnect(propMaster, activeGate);
  safeConnect(activeGate, dest);

  let propWetGain = null;
  if (reverbSend) {
    propWetGain = ctx.createGain();
    propWetGain.gain.value = 0.22;
    safeConnect(activeGate, propWetGain);
    safeConnect(propWetGain, reverbSend);
  }

  // 1. Warm Saturated Sub-Bass Gravitic Fundamental (36..78Hz sine + triangle)
  const subSine = ctx.createOscillator();
  subSine.type = 'sine';
  subSine.frequency.value = initParams.baseHz;

  const subTri = ctx.createOscillator();
  subTri.type = 'triangle';
  subTri.frequency.value = initParams.baseHz * 1.0035;

  const subSineGain = ctx.createGain();
  subSineGain.gain.value = 0.72;

  const subTriGain = ctx.createGain();
  subTriGain.gain.value = 0.28;

  const subSum = ctx.createGain();
  subSum.gain.value = 1.0;

  let subSat = null;
  if (typeof ctx.createWaveShaper === 'function') {
    subSat = ctx.createWaveShaper();
    subSat.curve = getSoftSatCurve(1.65);
    try { subSat.oversample = '2x'; } catch { /* noop */ }
  }

  const subLp = ctx.createBiquadFilter();
  subLp.type = 'lowpass';
  subLp.frequency.value = 145;
  subLp.Q.value = 1.15;

  const subGain = ctx.createGain();
  subGain.gain.value = initParams.driveGain * 0.48;

  safeConnect(subSine, subSineGain);
  safeConnect(subTri, subTriGain);
  safeConnect(subSineGain, subSum);
  safeConnect(subTriGain, subSum);
  if (subSat) {
    safeConnect(subSum, subSat);
    safeConnect(subSat, subLp);
  } else {
    safeConnect(subSum, subLp);
  }
  safeConnect(subLp, subGain);
  safeConnect(subGain, propMaster);

  // 2. Two Phase-Beating Narrow-Bandpass Filtered Noise/Saw Electromagnetic Turbine Harmonics
  const turbSawA = ctx.createOscillator();
  turbSawA.type = 'sawtooth';
  turbSawA.frequency.value = initParams.baseHz * 2.0;

  const turbSawB = ctx.createOscillator();
  turbSawB.type = 'sawtooth';
  turbSawB.frequency.value = initParams.baseHz * 2.014; // natural gravitic phase beating

  const turbSawAGain = ctx.createGain();
  turbSawAGain.gain.value = 0.26;
  const turbSawBGain = ctx.createGain();
  turbSawBGain.gain.value = 0.26;

  let turbNoiseSrc = null;
  const turbNoiseGain = ctx.createGain();
  turbNoiseGain.gain.value = 0.62;
  if ((buffers.brown || buffers.pink) && typeof ctx.createBufferSource === 'function') {
    turbNoiseSrc = ctx.createBufferSource();
    turbNoiseSrc.buffer = buffers.brown || buffers.pink;
    turbNoiseSrc.loop = true;
    safeConnect(turbNoiseSrc, turbNoiseGain);
  }

  const turbExcite = ctx.createGain();
  turbExcite.gain.value = 1.0;
  safeConnect(turbSawA, turbSawAGain);
  safeConnect(turbSawB, turbSawBGain);
  safeConnect(turbSawAGain, turbExcite);
  safeConnect(turbSawBGain, turbExcite);
  safeConnect(turbNoiseGain, turbExcite);

  // Dual narrow-bandpass turbine resonators with opposite-phase stereo sweep
  const turbBpL = ctx.createBiquadFilter();
  turbBpL.type = 'bandpass';
  turbBpL.frequency.value = initParams.harm2Hz;
  turbBpL.Q.value = 5.4;

  const turbBpR = ctx.createBiquadFilter();
  turbBpR.type = 'bandpass';
  turbBpR.frequency.value = initParams.harm3Hz;
  turbBpR.Q.value = 6.0;

  const turbBeatLfo = ctx.createOscillator();
  turbBeatLfo.type = 'sine';
  turbBeatLfo.frequency.value = 0.52;

  const turbBeatDepthL = ctx.createGain();
  turbBeatDepthL.gain.value = 18;
  const turbBeatDepthR = ctx.createGain();
  turbBeatDepthR.gain.value = -24;

  safeConnect(turbBeatLfo, turbBeatDepthL);
  safeConnect(turbBeatLfo, turbBeatDepthR);
  safeConnect(turbBeatDepthL, turbBpL.frequency);
  safeConnect(turbBeatDepthR, turbBpR.frequency);

  let turbPanL = null;
  let turbPanR = null;
  if (typeof ctx.createStereoPanner === 'function') {
    turbPanL = ctx.createStereoPanner();
    turbPanL.pan.value = -0.45;
    turbPanR = ctx.createStereoPanner();
    turbPanR.pan.value = 0.45;
  }

  const triFilter = ctx.createBiquadFilter();
  triFilter.type = 'lowpass';
  triFilter.frequency.value = initParams.filterHz;
  triFilter.Q.value = 1.25;

  const triGain = ctx.createGain();
  triGain.gain.value = initParams.driveGain * 0.38;

  safeConnect(turbExcite, turbBpL);
  safeConnect(turbExcite, turbBpR);
  if (turbPanL && turbPanR) {
    safeConnect(turbBpL, turbPanL);
    safeConnect(turbBpR, turbPanR);
    safeConnect(turbPanL, triFilter);
    safeConnect(turbPanR, triFilter);
  } else {
    safeConnect(turbBpL, triFilter);
    safeConnect(turbBpR, triFilter);
  }
  safeConnect(triFilter, triGain);
  safeConnect(triGain, propMaster);

  // 3. Tactile VTOL/Hover Floor Downwash (floorDist < 8m):
  //    (a) 9-16Hz AM-modulated brown noise fluttering air-cushion throb
  //    (b) Gritty concrete floor dust wash
  let downwashSrc = null;
  const downwashFilter = ctx.createBiquadFilter();
  downwashFilter.type = 'lowpass';
  downwashFilter.frequency.value = 105;
  downwashFilter.Q.value = 1.65;

  const downwashAmGain = ctx.createGain();
  downwashAmGain.gain.value = 0.68;

  const flutterLfo = ctx.createOscillator();
  flutterLfo.type = 'sine';
  flutterLfo.frequency.value = initParams.flutterHz;

  const flutterDepth = ctx.createGain();
  flutterDepth.gain.value = 0.32;

  const downwashGain = ctx.createGain();
  downwashGain.gain.value = 0.0;

  if ((buffers.brown || buffers.pink) && typeof ctx.createBufferSource === 'function') {
    downwashSrc = ctx.createBufferSource();
    downwashSrc.buffer = buffers.brown || buffers.pink;
    downwashSrc.loop = true;
    safeConnect(downwashSrc, downwashFilter);
  }
  safeConnect(downwashFilter, downwashAmGain);
  safeConnect(flutterLfo, flutterDepth);
  safeConnect(flutterDepth, downwashAmGain.gain);
  safeConnect(downwashAmGain, downwashGain);
  safeConnect(downwashGain, propMaster);

  // Floor dust wash layer (pink/gravel mid-band turbulence)
  let downwashDustSrc = null;
  const downwashDustBp = ctx.createBiquadFilter();
  downwashDustBp.type = 'bandpass';
  downwashDustBp.frequency.value = 620;
  downwashDustBp.Q.value = 1.1;

  const downwashDustGain = ctx.createGain();
  downwashDustGain.gain.value = 0.0;

  if (buffers.pink && typeof ctx.createBufferSource === 'function') {
    downwashDustSrc = ctx.createBufferSource();
    downwashDustSrc.buffer = buffers.pink;
    downwashDustSrc.loop = true;
    safeConnect(downwashDustSrc, downwashDustBp);
  }
  safeConnect(downwashDustBp, downwashDustGain);
  safeConnect(downwashDustGain, propMaster);

  // 4. High-Speed Wall-Skim Doppler (wallDist < 6m && speed > 4):
  //    Rushing bandpass jet-tunnel air roar with stereo widening
  let wallSkimSrcL = null;
  let wallSkimSrcR = null;

  const wallSkimFilterL = ctx.createBiquadFilter();
  wallSkimFilterL.type = 'bandpass';
  wallSkimFilterL.frequency.value = 440;
  wallSkimFilterL.Q.value = 2.0;

  const wallSkimFilterR = ctx.createBiquadFilter();
  wallSkimFilterR.type = 'bandpass';
  wallSkimFilterR.frequency.value = 610;
  wallSkimFilterR.Q.value = 2.2;

  const wallSkimGain = ctx.createGain();
  wallSkimGain.gain.value = 0.0;

  let wallSkimPanL = null;
  let wallSkimPanR = null;
  if (typeof ctx.createStereoPanner === 'function') {
    wallSkimPanL = ctx.createStereoPanner();
    wallSkimPanL.pan.value = -0.65;
    wallSkimPanR = ctx.createStereoPanner();
    wallSkimPanR.pan.value = 0.65;
  }

  if (buffers.pink && typeof ctx.createBufferSource === 'function') {
    wallSkimSrcL = ctx.createBufferSource();
    wallSkimSrcL.buffer = buffers.pink;
    wallSkimSrcL.loop = true;
    safeConnect(wallSkimSrcL, wallSkimFilterL);
  }
  if (buffers.white && typeof ctx.createBufferSource === 'function') {
    wallSkimSrcR = ctx.createBufferSource();
    wallSkimSrcR.buffer = buffers.white;
    wallSkimSrcR.loop = true;
    safeConnect(wallSkimSrcR, wallSkimFilterR);
  }

  if (wallSkimPanL && wallSkimPanR) {
    safeConnect(wallSkimFilterL, wallSkimPanL);
    safeConnect(wallSkimFilterR, wallSkimPanR);
    safeConnect(wallSkimPanL, wallSkimGain);
    safeConnect(wallSkimPanR, wallSkimGain);
  } else {
    safeConnect(wallSkimFilterL, wallSkimGain);
    safeConnect(wallSkimFilterR, wallSkimGain);
  }
  safeConnect(wallSkimGain, propMaster);

  // Start all continuous propulsion sources
  try { subSine.start(); } catch { /* noop */ }
  try { subTri.start(); } catch { /* noop */ }
  try { turbSawA.start(); } catch { /* noop */ }
  try { turbSawB.start(); } catch { /* noop */ }
  try { turbNoiseSrc?.start(); } catch { /* noop */ }
  try { turbBeatLfo.start(); } catch { /* noop */ }
  try { flutterLfo.start(); } catch { /* noop */ }
  try { downwashSrc?.start(); } catch { /* noop */ }
  try { downwashDustSrc?.start(); } catch { /* noop */ }
  try { wallSkimSrcL?.start(); } catch { /* noop */ }
  try { wallSkimSrcR?.start(); } catch { /* noop */ }

  function update(dt = 0.016, flightTelemetry = {}) {
    const params = computePropulsionParams(flightTelemetry || {});
    if (disposed) return params;
    const now = Number(ctx.currentTime) || 0;
    const tc = clamp(Number(dt) > 0 ? Math.max(0.045, dt * 1.5) : 0.06, 0.04, 0.14);

    // Sub-bass gravitic fundamental (36..78Hz)
    safeRampTarget(subSine.frequency, params.baseHz, now, tc);
    safeRampTarget(subTri.frequency, params.baseHz * 1.0035, now, tc);
    safeRampTarget(subLp.frequency, 125 + params.driveGain * 115, now, tc);
    safeRampTarget(subGain.gain, params.driveGain * 0.48, now, tc);

    // Phase-beating electromagnetic turbine bandpass resonators
    safeRampTarget(turbSawA.frequency, params.baseHz * 2.0, now, tc);
    safeRampTarget(turbSawB.frequency, params.baseHz * (2.012 + params.stereoSpread * 0.012), now, tc);
    safeRampTarget(turbBpL.frequency, params.harm2Hz, now, tc);
    safeRampTarget(turbBpR.frequency, params.harm3Hz, now, tc);
    safeRampTarget(turbBeatLfo.frequency, 0.42 + params.stereoSpread * 0.95, now, 0.1);
    safeRampTarget(turbBeatDepthL.gain, 14 + params.stereoSpread * 32, now, 0.1);
    safeRampTarget(turbBeatDepthR.gain, -(18 + params.stereoSpread * 38), now, 0.1);
    safeRampTarget(triFilter.frequency, params.filterHz, now, tc);
    safeRampTarget(triGain.gain, params.driveGain * 0.38, now, tc);

    const safeStrafe = clamp(Number(flightTelemetry?.strafe) || 0, -1, 1);
    const safeYaw = clamp(Number(flightTelemetry?.yawRate) || 0, -2, 2);
    const panShift = clamp(safeStrafe * 0.28 + safeYaw * 0.14, -0.35, 0.35);

    if (turbPanL && turbPanR) {
      const turbWidth = clamp(0.36 + params.stereoSpread * 0.46, 0.3, 0.85);
      safeRampTarget(turbPanL.pan, clamp(-turbWidth + panShift * 0.5, -0.95, 0.2), now, tc);
      safeRampTarget(turbPanR.pan, clamp(turbWidth + panShift * 0.5, -0.2, 0.95), now, tc);
    }

    // Tactile VTOL floor downwash (9-16Hz fluttering air-cushion throb + gritty floor dust wash)
    safeRampTarget(flutterLfo.frequency, params.flutterHz, now, tc);
    safeRampTarget(downwashFilter.frequency, 85 + params.downwashLevel * 105, now, tc);
    safeRampTarget(downwashGain.gain, params.downwashLevel * 0.62, now, tc);
    safeRampTarget(downwashDustBp.frequency, 480 + params.downwashLevel * 880, now, tc);
    safeRampTarget(downwashDustGain.gain, params.downwashLevel * 0.22, now, tc);

    // High-speed wall-skim Doppler rushing stereo jet-tunnel roar
    safeRampTarget(wallSkimFilterL.frequency, 340 + params.wallSkimLevel * 1040, now, tc);
    safeRampTarget(wallSkimFilterR.frequency, 520 + params.wallSkimLevel * 1340, now, tc);
    safeRampTarget(wallSkimGain.gain, params.wallSkimLevel * 0.44, now, tc);
    if (wallSkimPanL && wallSkimPanR) {
      const skimWidth = clamp(0.55 + params.wallSkimLevel * 0.36, 0.45, 0.92);
      safeRampTarget(wallSkimPanL.pan, clamp(-skimWidth + panShift, -0.95, 0.2), now, tc);
      safeRampTarget(wallSkimPanR.pan, clamp(skimWidth + panShift, -0.2, 0.95), now, tc);
    }

    return params;
  }

  function setActive(isActive) {
    if (disposed) return;
    active = Boolean(isActive);
    const now = Number(ctx.currentTime) || 0;
    safeRampTarget(activeGate.gain, active ? userLevel : 0, now, 0.08);
  }

  function setLevel(val) {
    if (disposed) return;
    userLevel = clamp(Number(val), 0, 2.0);
    if (active) {
      const now = Number(ctx.currentTime) || 0;
      safeRampTarget(activeGate.gain, userLevel, now, 0.06);
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    safeStop(subSine);
    safeStop(subTri);
    safeStop(turbSawA);
    safeStop(turbSawB);
    safeStop(turbNoiseSrc);
    safeStop(turbBeatLfo);
    safeStop(flutterLfo);
    safeStop(downwashSrc);
    safeStop(downwashDustSrc);
    safeStop(wallSkimSrcL);
    safeStop(wallSkimSrcR);

    safeDisconnect(subSine);
    safeDisconnect(subTri);
    safeDisconnect(subSineGain);
    safeDisconnect(subTriGain);
    safeDisconnect(subSum);
    safeDisconnect(subSat);
    safeDisconnect(subLp);
    safeDisconnect(subGain);
    safeDisconnect(turbSawA);
    safeDisconnect(turbSawB);
    safeDisconnect(turbSawAGain);
    safeDisconnect(turbSawBGain);
    safeDisconnect(turbNoiseSrc);
    safeDisconnect(turbNoiseGain);
    safeDisconnect(turbExcite);
    safeDisconnect(turbBpL);
    safeDisconnect(turbBpR);
    safeDisconnect(turbBeatLfo);
    safeDisconnect(turbBeatDepthL);
    safeDisconnect(turbBeatDepthR);
    safeDisconnect(turbPanL);
    safeDisconnect(turbPanR);
    safeDisconnect(triFilter);
    safeDisconnect(triGain);
    safeDisconnect(flutterLfo);
    safeDisconnect(flutterDepth);
    safeDisconnect(downwashSrc);
    safeDisconnect(downwashFilter);
    safeDisconnect(downwashAmGain);
    safeDisconnect(downwashGain);
    safeDisconnect(downwashDustSrc);
    safeDisconnect(downwashDustBp);
    safeDisconnect(downwashDustGain);
    safeDisconnect(wallSkimSrcL);
    safeDisconnect(wallSkimSrcR);
    safeDisconnect(wallSkimFilterL);
    safeDisconnect(wallSkimFilterR);
    safeDisconnect(wallSkimPanL);
    safeDisconnect(wallSkimPanR);
    safeDisconnect(wallSkimGain);
    safeDisconnect(propMaster);
    safeDisconnect(activeGate);
    safeDisconnect(propWetGain);
  }

  return {
    update,
    setActive,
    setLevel,
    dispose
  };
}
