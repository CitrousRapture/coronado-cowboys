// Oberheim OB-8 / Matrix-12 Procedural 8-Voice Analog Synthesizer Engine
// 100% WebAudio procedural synthesis with pure-JS patch normalization, serialization,
// hardware voice-card pan/drift modeling, dual-sawtooth PWM, VCO2->VCO1 cross-modulation,
// pre-filter analog saturation, 12dB/24dB State-Variable Filter, bipolar filter ADSR,
// stepped Sample-and-Hold LFO, and 8 Area 51 factory presets.

export const OBERHEIM_PATCH_VERSION = 1;

const VALID_TARGET_SLOTS = new Set(['score_bass', 'score_pad', 'drone', 'weapon']);
const VALID_VCO_WAVES = new Set(['sawtooth', 'pulse', 'triangle']);
const VALID_FILTER_MODES = new Set(['lp12', 'lp24', 'bp12', 'hp12', 'notch']);
const VALID_LFO_WAVES = new Set(['sine', 'triangle', 'sawtooth', 'square', 'sh']);

const MAX_VOICES = 8;
const UNISON_VOICES = 4;
const UNISON_SPREAD_RATIOS = [-1.0, -0.35, 0.35, 1.0];
const CARD_PAN_MAP = [-0.35, 0.35, -0.65, 0.65, -0.88, 0.88, -1.0, 1.0];
const MAX_DRIFT_CENTS = 14;
const MAX_CUTOFF_TOLERANCE = 0.16;
const SH_STEPS = 64;
const SH_BASE_RATE_HZ = 16;

export const DEFAULT_OBERHEIM_PATCH = Object.freeze({
  version: OBERHEIM_PATCH_VERSION,
  name: 'OB-8 Cheyenne Brass',
  targetSlot: 'score_pad',
  // Oscillators
  vco1Wave: 'sawtooth',
  vco1Oct: 0,
  vco1Pw: 0.5,
  vco2Wave: 'sawtooth',
  vco2Semi: 0,
  vco2Detune: 11,
  oscMix: 0.5,
  xMod: 0.0,
  subLevel: 0.25,
  noiseLevel: 0.04,
  // Oberheim State-Variable Filter
  filterMode: 'lp12',
  cutoffHz: 1150,
  resonance: 0.28,
  filterEnvAmt: 0.62,
  keyTrack: 0.5,
  filterDrive: 0.22,
  // Filter ADSR
  fAtk: 0.045,
  fDec: 0.55,
  fSus: 0.35,
  fRel: 0.65,
  // Amp ADSR
  aAtk: 0.035,
  aDec: 0.45,
  aSus: 0.78,
  aRel: 0.85,
  // LFO & Mod Matrix
  lfoWave: 'triangle',
  lfoRateHz: 1.4,
  lfoToPitch: 0.04,
  lfoToFilter: 0.14,
  lfoToPwm: 0.18,
  lfoToXMod: 0.0,
  // Oberheim 8-Voice Card Character
  voiceSpread: 0.72,
  analogDrift: 0.32,
  unison: false,
  unisonDetune: 18,
  glideMs: 0,
  reverbSend: 0.42,
  gain: 0.72
});

function clampNumber(value, min, max, fallback) {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
    return fallback;
  }
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function clampInt(value, min, max, fallback) {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
    return fallback;
  }
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function normalizeEnum(value, validSet, fallback) {
  if (typeof value === 'string' && validSet.has(value)) {
    return value;
  }
  return fallback;
}

function normalizeBool(value, fallback) {
  if (typeof value === 'boolean') return value;
  if (value === undefined || value === null) return fallback;
  if (typeof value === 'string') {
    const trimmed = value.trim().toLowerCase();
    if (trimmed === 'true' || trimmed === '1') return true;
    if (trimmed === 'false' || trimmed === '0' || trimmed === '') return false;
  }
  return Boolean(value);
}

function normalizeName(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, 64);
}

export function normalizeOberheimPatch(raw) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const d = DEFAULT_OBERHEIM_PATCH;

  const patch = {
    version: OBERHEIM_PATCH_VERSION,
    name: normalizeName(src.name, d.name),
    targetSlot: normalizeEnum(src.targetSlot, VALID_TARGET_SLOTS, d.targetSlot),
    // Oscillators
    vco1Wave: normalizeEnum(src.vco1Wave, VALID_VCO_WAVES, d.vco1Wave),
    vco1Oct: clampInt(src.vco1Oct, -2, 2, d.vco1Oct),
    vco1Pw: clampNumber(src.vco1Pw, 0.08, 0.92, d.vco1Pw),
    vco2Wave: normalizeEnum(src.vco2Wave, VALID_VCO_WAVES, d.vco2Wave),
    vco2Semi: clampInt(src.vco2Semi, -24, 24, d.vco2Semi),
    vco2Detune: clampNumber(src.vco2Detune, -50, 50, d.vco2Detune),
    oscMix: clampNumber(src.oscMix, 0, 1, d.oscMix),
    xMod: clampNumber(src.xMod, 0, 1, d.xMod),
    subLevel: clampNumber(src.subLevel, 0, 1, d.subLevel),
    noiseLevel: clampNumber(src.noiseLevel, 0, 1, d.noiseLevel),
    // Oberheim State-Variable Filter
    filterMode: normalizeEnum(src.filterMode, VALID_FILTER_MODES, d.filterMode),
    cutoffHz: clampNumber(src.cutoffHz, 40, 16000, d.cutoffHz),
    resonance: clampNumber(src.resonance, 0, 0.96, d.resonance),
    filterEnvAmt: clampNumber(src.filterEnvAmt, -1, 1, d.filterEnvAmt),
    keyTrack: clampNumber(src.keyTrack, 0, 1, d.keyTrack),
    filterDrive: clampNumber(src.filterDrive, 0, 1, d.filterDrive),
    // Filter ADSR
    fAtk: clampNumber(src.fAtk, 0.002, 8, d.fAtk),
    fDec: clampNumber(src.fDec, 0.005, 10, d.fDec),
    fSus: clampNumber(src.fSus, 0, 1, d.fSus),
    fRel: clampNumber(src.fRel, 0.005, 12, d.fRel),
    // Amp ADSR
    aAtk: clampNumber(src.aAtk, 0.002, 8, d.aAtk),
    aDec: clampNumber(src.aDec, 0.005, 10, d.aDec),
    aSus: clampNumber(src.aSus, 0, 1, d.aSus),
    aRel: clampNumber(src.aRel, 0.005, 12, d.aRel),
    // LFO & Mod Matrix
    lfoWave: normalizeEnum(src.lfoWave, VALID_LFO_WAVES, d.lfoWave),
    lfoRateHz: clampNumber(src.lfoRateHz, 0.08, 24, d.lfoRateHz),
    lfoToPitch: clampNumber(src.lfoToPitch, 0, 1, d.lfoToPitch),
    lfoToFilter: clampNumber(src.lfoToFilter, 0, 1, d.lfoToFilter),
    lfoToPwm: clampNumber(src.lfoToPwm, 0, 1, d.lfoToPwm),
    lfoToXMod: clampNumber(src.lfoToXMod, 0, 1, d.lfoToXMod),
    // Oberheim 8-Voice Card Character
    voiceSpread: clampNumber(src.voiceSpread, 0, 1, d.voiceSpread),
    analogDrift: clampNumber(src.analogDrift, 0, 1, d.analogDrift),
    unison: normalizeBool(src.unison, d.unison),
    unisonDetune: clampNumber(src.unisonDetune, 0, 50, d.unisonDetune),
    glideMs: clampNumber(src.glideMs, 0, 400, d.glideMs),
    reverbSend: clampNumber(src.reverbSend, 0, 1, d.reverbSend),
    gain: clampNumber(src.gain, 0, 1, d.gain)
  };

  if (typeof src.description === 'string') {
    const desc = src.description.trim();
    if (desc.length > 0) {
      patch.description = desc.slice(0, 160);
    }
  }

  return patch;
}

export function serializeOberheimPatch(patch) {
  return JSON.stringify(normalizeOberheimPatch(patch), null, 2);
}

export function parseOberheimPatch(jsonOrObj) {
  let raw = null;
  if (typeof jsonOrObj === 'string') {
    const trimmed = jsonOrObj.trim();
    if (!trimmed) {
      return { ok: false, error: 'Patch JSON string is empty' };
    }
    try {
      raw = JSON.parse(trimmed);
    } catch (err) {
      return { ok: false, error: `Invalid JSON: ${err && err.message ? err.message : 'parse error'}` };
    }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { ok: false, error: 'Patch JSON must decode to an object' };
    }
  } else if (jsonOrObj && typeof jsonOrObj === 'object' && !Array.isArray(jsonOrObj)) {
    raw = jsonOrObj;
  } else {
    return { ok: false, error: 'Expected a JSON string or patch object' };
  }

  if (raw.version !== undefined) {
    const ver = Number(raw.version);
    if (!Number.isFinite(ver) || ver < 1) {
      return { ok: false, error: 'Invalid patch version' };
    }
  }

  return {
    ok: true,
    patch: normalizeOberheimPatch(raw)
  };
}

function hashUint32(n) {
  let x = n >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d);
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b);
  x ^= x >>> 16;
  return x >>> 0;
}

function hashSignedUnit(seedInt) {
  const h = hashUint32(seedInt);
  const sign = (h & 1) === 0 ? -1 : 1;
  const mag = 0.25 + 0.75 * (((h >>> 1) & 0x7fffffff) / 0x7fffffff);
  return sign * mag;
}

export function computeVoiceCardOffset(voiceIndex, voiceSpread, analogDrift, seed = 1986) {
  const idxNum = Number.isFinite(Number(voiceIndex)) ? Math.trunc(Number(voiceIndex)) : 0;
  const cardIdx = ((idxNum % MAX_VOICES) + MAX_VOICES) % MAX_VOICES;
  const spread = clampNumber(voiceSpread, 0, 1, 0);
  const drift = clampNumber(analogDrift, 0, 1, 0);
  const baseSeed = Number.isFinite(Number(seed)) ? Math.trunc(Number(seed)) : 1986;

  const panRaw = CARD_PAN_MAP[cardIdx] * spread;
  const pan = panRaw === 0 ? 0 : Math.max(-1, Math.min(1, panRaw));

  const pitchUnit = hashSignedUnit(Math.imul(baseSeed ^ 0x9e3779b9, 1315423911) ^ Math.imul(cardIdx + 1, 2654435761));
  const cutoffUnit = hashSignedUnit(Math.imul(baseSeed ^ 0x85ebca6b, 2246822519) ^ Math.imul(cardIdx + 17, 3266489917));

  const driftCents = drift === 0 ? 0 : pitchUnit * MAX_DRIFT_CENTS * drift;
  const cutoffMul = drift === 0 ? 1 : 1 + cutoffUnit * MAX_CUTOFF_TOLERANCE * drift;

  return {
    pan,
    driftCents,
    cutoffMul
  };
}

function freezePreset(overrides) {
  return Object.freeze(normalizeOberheimPatch(overrides));
}

export const OBERHEIM_FACTORY_PRESETS = Object.freeze([
  freezePreset({
    ...DEFAULT_OBERHEIM_PATCH,
    description: 'Wide stereo pan-spread 12dB saw brass with warm filter bloom'
  }),
  freezePreset({
    name: 'Matrix-12 Abyssal Pad',
    targetSlot: 'score_pad',
    description: 'Wide drifting slow-attack cathedral choir and string pad with lush PWM sweep',
    vco1Wave: 'pulse',
    vco1Oct: 0,
    vco1Pw: 0.32,
    vco2Wave: 'sawtooth',
    vco2Semi: 12,
    vco2Detune: 14,
    oscMix: 0.44,
    xMod: 0.04,
    subLevel: 0.18,
    noiseLevel: 0.07,
    filterMode: 'lp12',
    cutoffHz: 780,
    resonance: 0.34,
    filterEnvAmt: 0.38,
    keyTrack: 0.65,
    filterDrive: 0.15,
    fAtk: 1.45,
    fDec: 2.2,
    fSus: 0.58,
    fRel: 2.4,
    aAtk: 1.25,
    aDec: 1.4,
    aSus: 0.86,
    aRel: 2.6,
    lfoWave: 'sine',
    lfoRateHz: 0.32,
    lfoToPitch: 0.06,
    lfoToFilter: 0.22,
    lfoToPwm: 0.68,
    lfoToXMod: 0.0,
    voiceSpread: 0.96,
    analogDrift: 0.58,
    unison: false,
    unisonDetune: 22,
    glideMs: 45,
    reverbSend: 0.78,
    gain: 0.66
  }),
  freezePreset({
    name: 'SEM Descent Acid Bass',
    targetSlot: 'score_bass',
    description: 'Punchy Unison 12dB resonant bass chug with snappy filter decay and analog drive',
    vco1Wave: 'sawtooth',
    vco1Oct: -1,
    vco1Pw: 0.42,
    vco2Wave: 'pulse',
    vco2Semi: -12,
    vco2Detune: 9,
    oscMix: 0.42,
    xMod: 0.06,
    subLevel: 0.62,
    noiseLevel: 0.02,
    filterMode: 'lp12',
    cutoffHz: 340,
    resonance: 0.66,
    filterEnvAmt: 0.84,
    keyTrack: 0.45,
    filterDrive: 0.68,
    fAtk: 0.005,
    fDec: 0.22,
    fSus: 0.12,
    fRel: 0.18,
    aAtk: 0.004,
    aDec: 0.24,
    aSus: 0.62,
    aRel: 0.16,
    lfoWave: 'sawtooth',
    lfoRateHz: 3.9,
    lfoToPitch: 0.0,
    lfoToFilter: 0.18,
    lfoToPwm: 0.14,
    lfoToXMod: 0.0,
    voiceSpread: 0.24,
    analogDrift: 0.22,
    unison: true,
    unisonDetune: 14,
    glideMs: 35,
    reverbSend: 0.14,
    gain: 0.80
  }),
  freezePreset({
    name: 'OB-Xa S-4 Gravity Drone',
    targetSlot: 'drone',
    description: 'Deep beating dual-VCO sub-harmonic hover drone with subtle X-Mod shimmer',
    vco1Wave: 'triangle',
    vco1Oct: -2,
    vco1Pw: 0.5,
    vco2Wave: 'sawtooth',
    vco2Semi: 7,
    vco2Detune: -24,
    oscMix: 0.52,
    xMod: 0.24,
    subLevel: 0.78,
    noiseLevel: 0.16,
    filterMode: 'lp24',
    cutoffHz: 420,
    resonance: 0.44,
    filterEnvAmt: 0.22,
    keyTrack: 0.25,
    filterDrive: 0.42,
    fAtk: 1.8,
    fDec: 3.2,
    fSus: 0.65,
    fRel: 3.0,
    aAtk: 1.6,
    aDec: 2.0,
    aSus: 0.92,
    aRel: 3.2,
    lfoWave: 'sine',
    lfoRateHz: 0.18,
    lfoToPitch: 0.05,
    lfoToFilter: 0.34,
    lfoToPwm: 0.0,
    lfoToXMod: 0.28,
    voiceSpread: 0.84,
    analogDrift: 0.64,
    unison: false,
    unisonDetune: 26,
    glideMs: 140,
    reverbSend: 0.68,
    gain: 0.74
  }),
  freezePreset({
    name: 'Xpander Alien X-Mod Bell',
    targetSlot: 'weapon',
    description: 'Metallic VCO2 to VCO1 cross-mod bell chime with fast percussive decay',
    vco1Wave: 'triangle',
    vco1Oct: 1,
    vco1Pw: 0.5,
    vco2Wave: 'sawtooth',
    vco2Semi: 19,
    vco2Detune: 33,
    oscMix: 0.32,
    xMod: 0.78,
    subLevel: 0.0,
    noiseLevel: 0.08,
    filterMode: 'hp12',
    cutoffHz: 960,
    resonance: 0.56,
    filterEnvAmt: 0.74,
    keyTrack: 0.85,
    filterDrive: 0.32,
    fAtk: 0.003,
    fDec: 0.48,
    fSus: 0.05,
    fRel: 0.95,
    aAtk: 0.002,
    aDec: 0.62,
    aSus: 0.08,
    aRel: 1.15,
    lfoWave: 'sh',
    lfoRateHz: 6.8,
    lfoToPitch: 0.03,
    lfoToFilter: 0.24,
    lfoToPwm: 0.0,
    lfoToXMod: 0.42,
    voiceSpread: 0.88,
    analogDrift: 0.28,
    unison: false,
    unisonDetune: 12,
    glideMs: 0,
    reverbSend: 0.64,
    gain: 0.68
  }),
  freezePreset({
    name: 'Groom Lake 1986 Poly',
    targetSlot: 'score_pad',
    description: 'Classic dusty 1986 analog poly keys with lush PWM chorus and warm 12dB filter',
    vco1Wave: 'pulse',
    vco1Oct: 0,
    vco1Pw: 0.38,
    vco2Wave: 'pulse',
    vco2Semi: 0,
    vco2Detune: -8,
    oscMix: 0.48,
    xMod: 0.0,
    subLevel: 0.14,
    noiseLevel: 0.05,
    filterMode: 'lp12',
    cutoffHz: 1650,
    resonance: 0.22,
    filterEnvAmt: 0.48,
    keyTrack: 0.72,
    filterDrive: 0.18,
    fAtk: 0.012,
    fDec: 0.72,
    fSus: 0.28,
    fRel: 0.55,
    aAtk: 0.008,
    aDec: 0.85,
    aSus: 0.54,
    aRel: 0.68,
    lfoWave: 'triangle',
    lfoRateHz: 0.85,
    lfoToPitch: 0.05,
    lfoToFilter: 0.12,
    lfoToPwm: 0.58,
    lfoToXMod: 0.0,
    voiceSpread: 0.76,
    analogDrift: 0.48,
    unison: false,
    unisonDetune: 16,
    glideMs: 0,
    reverbSend: 0.46,
    gain: 0.70
  }),
  freezePreset({
    name: 'Malakor Sub-Horn',
    targetSlot: 'score_bass',
    description: 'Monstrous Unison detuned boss war-horn with heavy filter drive and sub oscillator',
    vco1Wave: 'sawtooth',
    vco1Oct: -1,
    vco1Pw: 0.5,
    vco2Wave: 'sawtooth',
    vco2Semi: -12,
    vco2Detune: 24,
    oscMix: 0.56,
    xMod: 0.16,
    subLevel: 0.88,
    noiseLevel: 0.12,
    filterMode: 'lp24',
    cutoffHz: 620,
    resonance: 0.48,
    filterEnvAmt: 0.78,
    keyTrack: 0.35,
    filterDrive: 0.86,
    fAtk: 0.14,
    fDec: 0.95,
    fSus: 0.46,
    fRel: 1.1,
    aAtk: 0.09,
    aDec: 0.65,
    aSus: 0.88,
    aRel: 1.25,
    lfoWave: 'triangle',
    lfoRateHz: 2.6,
    lfoToPitch: 0.07,
    lfoToFilter: 0.2,
    lfoToPwm: 0.0,
    lfoToXMod: 0.12,
    voiceSpread: 0.62,
    analogDrift: 0.44,
    unison: true,
    unisonDetune: 32,
    glideMs: 85,
    reverbSend: 0.52,
    gain: 0.82
  }),
  freezePreset({
    name: 'Ossuary Hollow Strings',
    targetSlot: 'score_pad',
    description: 'Bandpass 12dB haunting dark cathedral strings with slow LFO vibrato',
    vco1Wave: 'sawtooth',
    vco1Oct: 0,
    vco1Pw: 0.5,
    vco2Wave: 'pulse',
    vco2Semi: 12,
    vco2Detune: -13,
    oscMix: 0.46,
    xMod: 0.0,
    subLevel: 0.12,
    noiseLevel: 0.09,
    filterMode: 'bp12',
    cutoffHz: 1080,
    resonance: 0.52,
    filterEnvAmt: -0.34,
    keyTrack: 0.78,
    filterDrive: 0.24,
    fAtk: 0.65,
    fDec: 1.6,
    fSus: 0.42,
    fRel: 1.85,
    aAtk: 0.58,
    aDec: 1.1,
    aSus: 0.82,
    aRel: 2.0,
    lfoWave: 'sine',
    lfoRateHz: 4.4,
    lfoToPitch: 0.16,
    lfoToFilter: 0.18,
    lfoToPwm: 0.32,
    lfoToXMod: 0.0,
    voiceSpread: 0.90,
    analogDrift: 0.52,
    unison: false,
    unisonDetune: 20,
    glideMs: 25,
    reverbSend: 0.74,
    gain: 0.68
  })
]);

function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function makeAnalogDriveCurve(drive) {
  const n = 256;
  const curve = new Float32Array(n);
  const d = clampNumber(drive, 0, 1, 0);
  if (d < 0.01) {
    for (let i = 0; i < n; i++) {
      curve[i] = (i * 2) / (n - 1) - 1;
    }
    return curve;
  }
  const amount = 1.0 + d * 5.2;
  const asym = 0.07 * d;
  const norm = Math.tanh(amount);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1;
    curve[i] = Math.tanh((x + asym * x * x) * amount) / norm;
  }
  return curve;
}

function createMulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildFallbackNoiseBuffer(ctx) {
  if (!ctx || typeof ctx.createBuffer !== 'function') return null;
  const sr = Number.isFinite(ctx.sampleRate) && ctx.sampleRate > 0 ? ctx.sampleRate : 44100;
  const len = Math.max(256, Math.round(sr * 1.5));
  const buf = ctx.createBuffer(1, len, sr);
  const data = buf.getChannelData(0);
  const rand = createMulberry32(19860808);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < len; i++) {
    const white = rand() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
    data[i] = Math.max(-1, Math.min(1, pink * 0.72 + white * 0.28));
  }
  return buf;
}

function buildSampleHoldBuffer(ctx) {
  if (!ctx || typeof ctx.createBuffer !== 'function') return null;
  const sr = Number.isFinite(ctx.sampleRate) && ctx.sampleRate > 0 ? ctx.sampleRate : 44100;
  const samplesPerStep = Math.max(16, Math.round(sr / SH_BASE_RATE_HZ));
  const totalLen = samplesPerStep * SH_STEPS;
  const buf = ctx.createBuffer(1, totalLen, sr);
  const data = buf.getChannelData(0);
  const rand = createMulberry32(19861212);
  for (let s = 0; s < SH_STEPS; s++) {
    const level = rand() * 2 - 1;
    const start = s * samplesPerStep;
    const end = start + samplesPerStep;
    for (let i = start; i < end; i++) {
      data[i] = level;
    }
  }
  return buf;
}

function safeParamSet(param, value, time) {
  if (!param) return;
  try {
    if (typeof param.setValueAtTime === 'function') {
      param.setValueAtTime(value, time);
    } else {
      param.value = value;
    }
  } catch { /* noop */ }
}

function safeParamTarget(param, value, time, tc) {
  if (!param) return;
  try {
    if (typeof param.setTargetAtTime === 'function') {
      param.setTargetAtTime(value, time, Math.max(0.002, tc));
    } else {
      param.value = value;
    }
  } catch { /* noop */ }
}

function safeParamLinear(param, value, time) {
  if (!param) return;
  try {
    if (typeof param.linearRampToValueAtTime === 'function') {
      param.linearRampToValueAtTime(value, time);
    } else {
      param.value = value;
    }
  } catch { /* noop */ }
}

function safeParamExp(param, value, time) {
  if (!param) return;
  const safeVal = Math.max(0.0001, value);
  try {
    if (typeof param.exponentialRampToValueAtTime === 'function') {
      param.exponentialRampToValueAtTime(safeVal, time);
    } else {
      param.value = safeVal;
    }
  } catch { /* noop */ }
}

function safeParamCancel(param, time) {
  if (!param) return;
  try {
    if (typeof param.cancelScheduledValues === 'function') {
      param.cancelScheduledValues(time);
    }
  } catch { /* noop */ }
}

function safeStop(node, time) {
  if (!node || typeof node.stop !== 'function') return;
  try {
    node.stop(time);
  } catch { /* noop */ }
}

function safeDisconnect(node) {
  if (!node || typeof node.disconnect !== 'function') return;
  try {
    node.disconnect();
  } catch { /* noop */ }
}

function configureFilterPair(filter1, filter2, mode, resonance, now) {
  const res = clampNumber(resonance, 0, 0.96, 0.28);
  if (mode === 'lp24') {
    filter1.type = 'lowpass';
    filter2.type = 'lowpass';
    safeParamTarget(filter1.Q, 0.707 + res * 12.5, now, 0.015);
    safeParamTarget(filter2.Q, 0.707 + res * 5.8, now, 0.015);
  } else if (mode === 'bp12') {
    filter1.type = 'bandpass';
    filter2.type = 'allpass';
    safeParamTarget(filter1.Q, 0.9 + res * 11.5, now, 0.015);
    safeParamTarget(filter2.Q, 0.707, now, 0.015);
  } else if (mode === 'hp12') {
    filter1.type = 'highpass';
    filter2.type = 'allpass';
    safeParamTarget(filter1.Q, 0.707 + res * 13.5, now, 0.015);
    safeParamTarget(filter2.Q, 0.707, now, 0.015);
  } else if (mode === 'notch') {
    filter1.type = 'notch';
    filter2.type = 'allpass';
    safeParamTarget(filter1.Q, 0.85 + res * 11.0, now, 0.015);
    safeParamTarget(filter2.Q, 0.707, now, 0.015);
  } else {
    filter1.type = 'lowpass';
    filter2.type = 'allpass';
    safeParamTarget(filter1.Q, 0.707 + res * 15.0, now, 0.015);
    safeParamTarget(filter2.Q, 0.707, now, 0.015);
  }
}

function computeOscMixGains(oscMix) {
  const m = clampNumber(oscMix, 0, 1, 0.5);
  return {
    vco1: Math.cos(m * Math.PI * 0.5) * 0.62,
    vco2: Math.sin(m * Math.PI * 0.5) * 0.62
  };
}

function computeMasterGainValue(patch) {
  const unisonTrim = patch.unison ? 0.62 : 1.0;
  return 0.44 * patch.gain * unisonTrim;
}

export function createOberheimSynth(ctx, dryDest, wetDest, noiseBuffers = null, initialPatch = null) {
  if (!ctx) {
    throw new Error('createOberheimSynth requires an AudioContext');
  }

  let patch = normalizeOberheimPatch(initialPatch || DEFAULT_OBERHEIM_PATCH);
  let disposed = false;
  let nextTokenId = 1;
  let nextCardIndex = 0;
  let lastPlayedMidi = null;
  let activeVoices = [];
  let cachedDriveKey = -1;
  let cachedDriveCurve = null;

  function getDriveCurve(drive) {
    const key = Math.round(clampNumber(drive, 0, 1, 0) * 100);
    if (key !== cachedDriveKey || !cachedDriveCurve) {
      cachedDriveKey = key;
      cachedDriveCurve = makeAnalogDriveCurve(key / 100);
    }
    return cachedDriveCurve;
  }

  const noiseBuffer =
    (noiseBuffers && (noiseBuffers.pink || noiseBuffers.white)) || buildFallbackNoiseBuffer(ctx);
  const shBuffer = buildSampleHoldBuffer(ctx);

  const masterGain = ctx.createGain();
  const dryGain = ctx.createGain();
  const wetGain = ctx.createGain();
  const lfoBus = ctx.createGain();

  const initNow = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
  safeParamSet(masterGain.gain, computeMasterGainValue(patch), initNow);
  safeParamSet(dryGain.gain, 1.0, initNow);
  safeParamSet(wetGain.gain, patch.reverbSend, initNow);
  safeParamSet(lfoBus.gain, 1.0, initNow);

  masterGain.connect(dryGain);
  if (dryDest) {
    dryGain.connect(dryDest);
  } else if (ctx.destination) {
    dryGain.connect(ctx.destination);
  }

  if (wetDest) {
    masterGain.connect(wetGain);
    wetGain.connect(wetDest);
  }

  let lfoSource = null;
  let lfoSourceKind = null;

  function mountLfoSource(wave, rateHz) {
    const now = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
    if (lfoSource) {
      safeStop(lfoSource, now);
      safeDisconnect(lfoSource);
      lfoSource = null;
      lfoSourceKind = null;
    }
    if (disposed) return;

    if (wave === 'sh' && shBuffer && typeof ctx.createBufferSource === 'function') {
      const src = ctx.createBufferSource();
      src.buffer = shBuffer;
      src.loop = true;
      safeParamSet(src.playbackRate, Math.max(0.005, rateHz / SH_BASE_RATE_HZ), now);
      src.connect(lfoBus);
      try {
        src.start(now);
      } catch { /* noop */ }
      lfoSource = src;
      lfoSourceKind = 'sh';
    } else if (typeof ctx.createOscillator === 'function') {
      const osc = ctx.createOscillator();
      osc.type = wave === 'sh' ? 'square' : wave;
      safeParamSet(osc.frequency, rateHz, now);
      osc.connect(lfoBus);
      try {
        osc.start(now);
      } catch { /* noop */ }
      lfoSource = osc;
      lfoSourceKind = 'osc';
    }
  }

  mountLfoSource(patch.lfoWave, patch.lfoRateHz);

  function pruneFinishedVoices(now) {
    if (activeVoices.length === 0) return;
    const stillActive = [];
    for (const voice of activeVoices) {
      if (voice.stopped || (voice.stopAt !== null && now >= voice.stopAt + 0.02)) {
        teardownVoiceNodes(voice);
      } else {
        stillActive.push(voice);
      }
    }
    activeVoices = stillActive;
  }

  function countActiveCards() {
    let total = 0;
    for (const v of activeVoices) {
      if (!v.stopped) total += v.cards.length;
    }
    return total;
  }

  function teardownVoiceNodes(voice) {
    if (voice.tornDown) return;
    voice.tornDown = true;
    voice.stopped = true;
    const now = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
    for (const card of voice.cards) {
      for (const src of card.sources) {
        safeStop(src, now);
        safeDisconnect(src);
      }
      for (const node of card.nodes) {
        safeDisconnect(node);
      }
    }
  }

  function stealVoice(voice, now) {
    if (!voice || voice.stopped) return;
    voice.released = true;
    voice.stopped = true;
    const fadeSec = 0.012;
    const stopAt = now + fadeSec + 0.005;
    voice.stopAt = stopAt;
    for (const card of voice.cards) {
      safeParamCancel(card.ampGain.gain, now);
      safeParamTarget(card.ampGain.gain, 0.0001, now, fadeSec / 3);
      for (const src of card.sources) {
        safeStop(src, stopAt);
      }
    }
  }

  function ensureCardHeadroom(cardsNeeded, now) {
    pruneFinishedVoices(now);
    while (countActiveCards() + cardsNeeded > MAX_VOICES && activeVoices.length > 0) {
      let victimIdx = activeVoices.findIndex(
        (v) => !v.stopped && v.released && (v.releaseAt === null || v.releaseAt <= now)
      );
      if (victimIdx === -1) {
        victimIdx = activeVoices.findIndex((v) => !v.stopped);
      }
      if (victimIdx === -1) break;
      const [victim] = activeVoices.splice(victimIdx, 1);
      stealVoice(victim, now);
    }
  }

  function pickCardIndex(usedSet) {
    for (let i = 0; i < MAX_VOICES; i++) {
      const candidate = (nextCardIndex + i) % MAX_VOICES;
      if (!usedSet.has(candidate)) {
        nextCardIndex = (candidate + 1) % MAX_VOICES;
        usedSet.add(candidate);
        return candidate;
      }
    }
    const fallback = nextCardIndex;
    nextCardIndex = (nextCardIndex + 1) % MAX_VOICES;
    usedSet.add(fallback);
    return fallback;
  }

  function buildOscillatorUnit(wave, freqHz, startFreqHz, glideSec, detuneCents, pw, lfoToPwm, t0) {
    const outBus = ctx.createGain();
    safeParamSet(outBus.gain, 1.0, t0);
    const sources = [];
    const nodes = [outBus];
    const pitchParams = [];
    const freqParams = [];
    let pwmDelay = null;
    let pwmModGain = null;
    let maxDelay = 0;
    const period = 1 / Math.max(20, freqHz);

    if (wave === 'pulse' && typeof ctx.createDelay === 'function') {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = 'sawtooth';
      oscB.type = 'sawtooth';

      const posGain = ctx.createGain();
      const invGain = ctx.createGain();
      safeParamSet(posGain.gain, 0.58, t0);
      safeParamSet(invGain.gain, -0.58, t0);

      maxDelay = Math.min(0.2, Math.max(0.05, period * 1.5));
      pwmDelay = ctx.createDelay(maxDelay);
      const baseDelay = Math.max(0.0001, Math.min(maxDelay - 0.0001, pw * period));
      safeParamSet(pwmDelay.delayTime, baseDelay, t0);

      pwmModGain = ctx.createGain();
      const maxModDepth = Math.min(baseDelay * 0.85, (maxDelay - baseDelay) * 0.85, period * 0.34);
      safeParamSet(pwmModGain.gain, lfoToPwm * maxModDepth, t0);
      lfoBus.connect(pwmModGain);
      pwmModGain.connect(pwmDelay.delayTime);

      for (const osc of [oscA, oscB]) {
        if (glideSec > 0.001 && startFreqHz > 0) {
          safeParamSet(osc.frequency, startFreqHz, t0);
          safeParamExp(osc.frequency, freqHz, t0 + glideSec);
        } else {
          safeParamSet(osc.frequency, freqHz, t0);
        }
        safeParamSet(osc.detune, detuneCents, t0);
        pitchParams.push(osc.detune);
        freqParams.push(osc.frequency);
        sources.push(osc);
      }

      oscA.connect(posGain);
      posGain.connect(outBus);
      oscB.connect(pwmDelay);
      pwmDelay.connect(invGain);
      invGain.connect(outBus);

      nodes.push(posGain, invGain, pwmDelay, pwmModGain);
      try {
        oscA.start(t0);
        oscB.start(t0);
      } catch { /* noop */ }
    } else {
      const osc = ctx.createOscillator();
      osc.type = wave === 'pulse' ? 'square' : wave;
      if (glideSec > 0.001 && startFreqHz > 0) {
        safeParamSet(osc.frequency, startFreqHz, t0);
        safeParamExp(osc.frequency, freqHz, t0 + glideSec);
      } else {
        safeParamSet(osc.frequency, freqHz, t0);
      }
      safeParamSet(osc.detune, detuneCents, t0);
      osc.connect(outBus);
      pitchParams.push(osc.detune);
      freqParams.push(osc.frequency);
      sources.push(osc);
      try {
        osc.start(t0);
      } catch { /* noop */ }
    }

    return {
      outBus,
      sources,
      nodes,
      pitchParams,
      freqParams,
      pwmDelay,
      pwmModGain,
      maxDelay,
      period
    };
  }

  function createVoiceCard(midi, velocity, cardIndex, unisonOffsetCents, unisonCardCount, prevMidi, t0) {
    const cardOffset = computeVoiceCardOffset(cardIndex, patch.voiceSpread, patch.analogDrift);
    const glideSec = prevMidi !== null && patch.glideMs > 0 ? patch.glideMs / 1000 : 0;

    const vco1Freq = midiToHz(midi + patch.vco1Oct * 12);
    const vco1StartFreq = prevMidi !== null ? midiToHz(prevMidi + patch.vco1Oct * 12) : vco1Freq;
    const vco2Freq = midiToHz(midi + patch.vco2Semi);
    const vco2StartFreq = prevMidi !== null ? midiToHz(prevMidi + patch.vco2Semi) : vco2Freq;
    const subFreq = midiToHz(midi + patch.vco1Oct * 12 - 12);
    const subStartFreq = prevMidi !== null ? midiToHz(prevMidi + patch.vco1Oct * 12 - 12) : subFreq;

    const baseDetune = cardOffset.driftCents + unisonOffsetCents;
    const vco1 = buildOscillatorUnit(
      patch.vco1Wave,
      vco1Freq,
      vco1StartFreq,
      glideSec,
      baseDetune,
      patch.vco1Pw,
      patch.lfoToPwm,
      t0
    );
    const vco2 = buildOscillatorUnit(
      patch.vco2Wave,
      vco2Freq,
      vco2StartFreq,
      glideSec,
      baseDetune + patch.vco2Detune,
      patch.vco1Pw,
      patch.lfoToPwm,
      t0
    );

    const sources = [...vco1.sources, ...vco2.sources];
    const nodes = [...vco1.nodes, ...vco2.nodes];
    const allPitchParams = [...vco1.pitchParams, ...vco2.pitchParams];

    // VCO2 -> VCO1 cross-modulation (FM)
    const xModGain = ctx.createGain();
    safeParamSet(xModGain.gain, patch.xMod * vco1Freq * 2.4, t0);
    vco2.outBus.connect(xModGain);
    for (const freqParam of vco1.freqParams) {
      xModGain.connect(freqParam);
    }
    const lfoXModGain = ctx.createGain();
    safeParamSet(lfoXModGain.gain, patch.lfoToXMod * vco1Freq * 1.6, t0);
    lfoBus.connect(lfoXModGain);
    lfoXModGain.connect(xModGain.gain);
    nodes.push(xModGain, lfoXModGain);

    // -1 Oct Square Sub-Oscillator
    const subOsc = ctx.createOscillator();
    subOsc.type = 'square';
    if (glideSec > 0.001) {
      safeParamSet(subOsc.frequency, subStartFreq, t0);
      safeParamExp(subOsc.frequency, subFreq, t0 + glideSec);
    } else {
      safeParamSet(subOsc.frequency, subFreq, t0);
    }
    safeParamSet(subOsc.detune, baseDetune, t0);
    allPitchParams.push(subOsc.detune);
    sources.push(subOsc);
    try {
      subOsc.start(t0);
    } catch { /* noop */ }

    // LFO -> Pitch Vibrato
    const lfoPitchGain = ctx.createGain();
    safeParamSet(lfoPitchGain.gain, patch.lfoToPitch * 140, t0);
    lfoBus.connect(lfoPitchGain);
    for (const detuneParam of allPitchParams) {
      lfoPitchGain.connect(detuneParam);
    }
    nodes.push(lfoPitchGain);

    // Oscillator + Sub + Noise Mixer
    const mixGains = computeOscMixGains(patch.oscMix);
    const vco1Gain = ctx.createGain();
    const vco2Gain = ctx.createGain();
    const subGain = ctx.createGain();
    const noiseGain = ctx.createGain();
    const preFilterBus = ctx.createGain();

    safeParamSet(vco1Gain.gain, mixGains.vco1, t0);
    safeParamSet(vco2Gain.gain, mixGains.vco2, t0);
    safeParamSet(subGain.gain, patch.subLevel * 0.45, t0);
    safeParamSet(noiseGain.gain, patch.noiseLevel * 0.35, t0);
    safeParamSet(preFilterBus.gain, 1.0, t0);

    vco1.outBus.connect(vco1Gain);
    vco2.outBus.connect(vco2Gain);
    subOsc.connect(subGain);

    vco1Gain.connect(preFilterBus);
    vco2Gain.connect(preFilterBus);
    subGain.connect(preFilterBus);
    noiseGain.connect(preFilterBus);
    nodes.push(vco1Gain, vco2Gain, subGain, noiseGain, preFilterBus);

    if (noiseBuffer && typeof ctx.createBufferSource === 'function') {
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuffer;
      noiseSrc.loop = true;
      noiseSrc.connect(noiseGain);
      const offset = ((cardIndex * 0.17) % 1) * (noiseBuffer.duration || 0.5);
      try {
        noiseSrc.start(t0, offset);
      } catch {
        try {
          noiseSrc.start(t0);
        } catch { /* noop */ }
      }
      sources.push(noiseSrc);
    }

    // Pre-filter analog saturation stage
    let filterInput = preFilterBus;
    let driveShaper = null;
    if (typeof ctx.createWaveShaper === 'function') {
      driveShaper = ctx.createWaveShaper();
      driveShaper.curve = getDriveCurve(patch.filterDrive);
      driveShaper.oversample = '2x';
      preFilterBus.connect(driveShaper);
      filterInput = driveShaper;
      nodes.push(driveShaper);
    }

    // Dual-stage Oberheim State-Variable Filter (12dB SVF or cascaded 24dB LPF)
    const filter1 = ctx.createBiquadFilter();
    const filter2 = ctx.createBiquadFilter();
    configureFilterPair(filter1, filter2, patch.filterMode, patch.resonance, t0);

    const keyTrackRatio = Math.pow(2, ((midi - 60) / 12) * patch.keyTrack);
    const baseCutoff = Math.max(24, Math.min(18500, patch.cutoffHz * keyTrackRatio * cardOffset.cutoffMul));
    const velScale = 0.55 + 0.45 * velocity;
    const envOctaves = patch.filterEnvAmt * 4.5 * velScale;
    const peakCutoff = Math.max(24, Math.min(18500, baseCutoff * Math.pow(2, envOctaves)));
    const sustainCutoff = Math.max(24, Math.min(18500, baseCutoff * Math.pow(2, envOctaves * patch.fSus)));

    for (const flt of [filter1, filter2]) {
      safeParamSet(flt.frequency, baseCutoff, t0);
      safeParamExp(flt.frequency, peakCutoff, t0 + patch.fAtk);
      safeParamExp(flt.frequency, sustainCutoff, t0 + patch.fAtk + patch.fDec);
    }

    // LFO -> Filter Cutoff (in cents for musical constant-octave sweeps)
    const lfoFilterGain = ctx.createGain();
    safeParamSet(lfoFilterGain.gain, patch.lfoToFilter * 2400, t0);
    lfoBus.connect(lfoFilterGain);
    if (filter1.detune) lfoFilterGain.connect(filter1.detune);
    if (filter2.detune) lfoFilterGain.connect(filter2.detune);
    nodes.push(filter1, filter2, lfoFilterGain);

    filterInput.connect(filter1);
    filter1.connect(filter2);

    // Amp VCA ADSR
    const ampGain = ctx.createGain();
    const peakAmp = (0.1 + 0.9 * velocity) / Math.sqrt(Math.max(1, unisonCardCount));
    const sustainAmp = Math.max(0.0001, peakAmp * patch.aSus);
    safeParamSet(ampGain.gain, 0.0001, t0);
    safeParamLinear(ampGain.gain, peakAmp, t0 + patch.aAtk);
    safeParamTarget(ampGain.gain, sustainAmp, t0 + patch.aAtk, Math.max(0.005, patch.aDec / 3));
    filter2.connect(ampGain);
    nodes.push(ampGain);

    // Hardware voice-card stereo panner
    let panner = null;
    if (typeof ctx.createStereoPanner === 'function') {
      panner = ctx.createStereoPanner();
      safeParamSet(panner.pan, cardOffset.pan, t0);
      ampGain.connect(panner);
      panner.connect(masterGain);
      nodes.push(panner);
    } else {
      ampGain.connect(masterGain);
    }

    return {
      cardIndex,
      midi,
      velocity,
      unisonOffsetCents,
      vco1Freq,
      baseCutoff,
      vco1,
      vco2,
      vco1Gain,
      vco2Gain,
      subGain,
      noiseGain,
      xModGain,
      lfoXModGain,
      lfoPitchGain,
      lfoFilterGain,
      driveShaper,
      filter1,
      filter2,
      ampGain,
      panner,
      sources,
      nodes
    };
  }

  function applyPatchToActiveVoices(now) {
    const mixGains = computeOscMixGains(patch.oscMix);
    const curve = getDriveCurve(patch.filterDrive);

    for (const voice of activeVoices) {
      if (voice.stopped) continue;
      for (const card of voice.cards) {
        const cardOffset = computeVoiceCardOffset(card.cardIndex, patch.voiceSpread, patch.analogDrift);
        const keyTrackRatio = Math.pow(2, ((card.midi - 60) / 12) * patch.keyTrack);
        const baseCutoff = Math.max(24, Math.min(18500, patch.cutoffHz * keyTrackRatio * cardOffset.cutoffMul));
        card.baseCutoff = baseCutoff;

        configureFilterPair(card.filter1, card.filter2, patch.filterMode, patch.resonance, now);

        if (!voice.released) {
          const velScale = 0.55 + 0.45 * card.velocity;
          const envOctaves = patch.filterEnvAmt * 4.5 * velScale;
          const sustainCutoff = Math.max(24, Math.min(18500, baseCutoff * Math.pow(2, envOctaves * patch.fSus)));
          safeParamTarget(card.filter1.frequency, sustainCutoff, now, 0.03);
          safeParamTarget(card.filter2.frequency, sustainCutoff, now, 0.03);
        }

        if (card.driveShaper) {
          card.driveShaper.curve = curve;
        }

        safeParamTarget(card.vco1Gain.gain, mixGains.vco1, now, 0.02);
        safeParamTarget(card.vco2Gain.gain, mixGains.vco2, now, 0.02);
        safeParamTarget(card.subGain.gain, patch.subLevel * 0.45, now, 0.02);
        safeParamTarget(card.noiseGain.gain, patch.noiseLevel * 0.35, now, 0.02);

        safeParamTarget(card.xModGain.gain, patch.xMod * card.vco1Freq * 2.4, now, 0.02);
        safeParamTarget(card.lfoXModGain.gain, patch.lfoToXMod * card.vco1Freq * 1.6, now, 0.02);
        safeParamTarget(card.lfoPitchGain.gain, patch.lfoToPitch * 140, now, 0.02);
        safeParamTarget(card.lfoFilterGain.gain, patch.lfoToFilter * 2400, now, 0.02);

        const baseDetune = cardOffset.driftCents + card.unisonOffsetCents;
        for (const p of card.vco1.pitchParams) {
          safeParamTarget(p, baseDetune, now, 0.02);
        }
        for (const p of card.vco2.pitchParams) {
          safeParamTarget(p, baseDetune + patch.vco2Detune, now, 0.02);
        }

        for (const unit of [card.vco1, card.vco2]) {
          if (unit.pwmDelay && unit.pwmModGain) {
            const baseDelay = Math.max(
              0.0001,
              Math.min(unit.maxDelay - 0.0001, patch.vco1Pw * unit.period)
            );
            const maxModDepth = Math.min(
              baseDelay * 0.85,
              (unit.maxDelay - baseDelay) * 0.85,
              unit.period * 0.34
            );
            safeParamTarget(unit.pwmDelay.delayTime, baseDelay, now, 0.02);
            safeParamTarget(unit.pwmModGain.gain, patch.lfoToPwm * maxModDepth, now, 0.02);
          }
        }

        if (card.panner) {
          safeParamTarget(card.panner.pan, cardOffset.pan, now, 0.025);
        }
      }
    }
  }

  function setPatch(partialOrFull) {
    if (disposed) return { ...patch };
    const prevLfoWave = patch.lfoWave;
    const incoming =
      partialOrFull && typeof partialOrFull === 'object' && !Array.isArray(partialOrFull)
        ? partialOrFull
        : {};
    const merged = { ...patch, ...incoming };
    if (
      !('description' in incoming) &&
      typeof incoming.name === 'string' &&
      incoming.name.trim() !== patch.name
    ) {
      delete merged.description;
    }
    patch = normalizeOberheimPatch(merged);

    const now = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
    safeParamTarget(masterGain.gain, computeMasterGainValue(patch), now, 0.025);
    safeParamTarget(wetGain.gain, patch.reverbSend, now, 0.025);

    if (patch.lfoWave !== prevLfoWave || !lfoSource) {
      mountLfoSource(patch.lfoWave, patch.lfoRateHz);
    } else if (lfoSourceKind === 'sh' && lfoSource.playbackRate) {
      safeParamTarget(lfoSource.playbackRate, Math.max(0.005, patch.lfoRateHz / SH_BASE_RATE_HZ), now, 0.02);
    } else if (lfoSourceKind === 'osc' && lfoSource.frequency) {
      safeParamTarget(lfoSource.frequency, patch.lfoRateHz, now, 0.02);
    }

    applyPatchToActiveVoices(now);
    return { ...patch };
  }

  function getPatch() {
    return { ...patch };
  }

  function loadPreset(nameOrIndex) {
    let found = null;
    if (typeof nameOrIndex === 'number' && Number.isInteger(nameOrIndex)) {
      if (nameOrIndex >= 0 && nameOrIndex < OBERHEIM_FACTORY_PRESETS.length) {
        found = OBERHEIM_FACTORY_PRESETS[nameOrIndex];
      }
    } else if (typeof nameOrIndex === 'string') {
      const needle = nameOrIndex.trim().toLowerCase();
      found =
        OBERHEIM_FACTORY_PRESETS.find((p) => p.name.toLowerCase() === needle) || null;
    }
    if (!found) return null;
    return setPatch(found);
  }

  function noteOn(midi, velocity = 0.85, when = null) {
    if (disposed) return null;
    const midiNum = Number(midi);
    if (!Number.isFinite(midiNum)) return null;
    const clampedMidi = Math.max(12, Math.min(115, midiNum));
    const vel = clampNumber(velocity, 0.02, 1, 0.85);
    const now = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
    const t0 = Number.isFinite(Number(when)) && Number(when) > now ? Number(when) : now;

    const cardCount = patch.unison ? UNISON_VOICES : 1;
    ensureCardHeadroom(cardCount, now);

    const usedCards = new Set();
    for (const v of activeVoices) {
      if (!v.stopped && (!v.released || (v.releaseAt !== null && v.releaseAt > now))) {
        for (const c of v.cards) usedCards.add(c.cardIndex);
      }
    }

    const cards = [];
    for (let i = 0; i < cardCount; i++) {
      const cardIndex = pickCardIndex(usedCards);
      const unisonOffset =
        cardCount > 1 ? UNISON_SPREAD_RATIOS[i] * patch.unisonDetune : 0;
      cards.push(createVoiceCard(clampedMidi, vel, cardIndex, unisonOffset, cardCount, lastPlayedMidi, t0));
    }

    lastPlayedMidi = clampedMidi;
    const tokenId = nextTokenId++;
    activeVoices.push({
      id: tokenId,
      midi: clampedMidi,
      startedAt: t0,
      released: false,
      releaseAt: null,
      stopped: false,
      tornDown: false,
      stopAt: null,
      cards
    });
    return tokenId;
  }

  function releaseVoice(voice, tRel) {
    if (!voice || voice.stopped) return;
    const relTime = Math.max(voice.startedAt, tRel);
    if (voice.released && (voice.releaseAt === null || relTime >= voice.releaseAt)) {
      return;
    }
    const alreadyStoppedScheduled = voice.released;
    voice.released = true;
    voice.releaseAt = relTime;
    const maxRel = Math.max(patch.aRel, patch.fRel);
    const stopAt = Math.max(relTime + 0.02, relTime + maxRel + 0.08);
    voice.stopAt = voice.stopAt === null ? stopAt : Math.min(voice.stopAt, stopAt);

    for (const card of voice.cards) {
      safeParamCancel(card.ampGain.gain, relTime);
      safeParamTarget(card.ampGain.gain, 0.0001, relTime, Math.max(0.005, patch.aRel / 4));

      for (const flt of [card.filter1, card.filter2]) {
        safeParamCancel(flt.frequency, relTime);
        safeParamTarget(flt.frequency, card.baseCutoff, relTime, Math.max(0.005, patch.fRel / 3));
      }

      if (!alreadyStoppedScheduled) {
        for (const src of card.sources) {
          safeStop(src, stopAt);
        }
      }
    }
  }

  function noteOff(midi, when = null) {
    if (disposed) return;
    const midiNum = Number(midi);
    if (!Number.isFinite(midiNum)) return;
    const clampedMidi = Math.max(12, Math.min(115, midiNum));
    const now = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
    const tRel = Number.isFinite(Number(when)) && Number(when) >= now ? Number(when) : now;

    for (const voice of activeVoices) {
      if (
        !voice.stopped &&
        voice.midi === clampedMidi &&
        (!voice.released || (voice.releaseAt !== null && voice.releaseAt > tRel))
      ) {
        releaseVoice(voice, tRel);
      }
    }
    pruneFinishedVoices(now);
  }

  function allNotesOff() {
    if (disposed) return;
    const now = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
    for (const voice of activeVoices) {
      if (!voice.stopped && (!voice.released || (voice.releaseAt !== null && voice.releaseAt > now))) {
        releaseVoice(voice, now);
      }
    }
    pruneFinishedVoices(now);
  }

  function playChord(midiArray, durSec = 1.2, velocity = 0.8) {
    if (disposed || !Array.isArray(midiArray) || midiArray.length === 0) return [];
    const now = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;
    const dur = clampNumber(durSec, 0.02, 30, 1.2);
    const vel = clampNumber(velocity, 0.02, 1, 0.8);
    const tokens = [];

    for (const midi of midiArray) {
      const token = noteOn(midi, vel, now);
      if (token !== null) {
        tokens.push(token);
        const voice = activeVoices.find((v) => v.id === token);
        if (voice) {
          releaseVoice(voice, now + dur);
        }
      }
    }
    return tokens;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    const now = Number.isFinite(ctx.currentTime) ? ctx.currentTime : 0;

    for (const voice of activeVoices) {
      teardownVoiceNodes(voice);
    }
    activeVoices = [];

    if (lfoSource) {
      safeStop(lfoSource, now);
      safeDisconnect(lfoSource);
      lfoSource = null;
      lfoSourceKind = null;
    }

    safeDisconnect(lfoBus);
    safeDisconnect(masterGain);
    safeDisconnect(dryGain);
    safeDisconnect(wetGain);
  }

  return {
    setPatch,
    getPatch,
    loadPreset,
    noteOn,
    noteOff,
    allNotesOff,
    playChord,
    dispose
  };
}
