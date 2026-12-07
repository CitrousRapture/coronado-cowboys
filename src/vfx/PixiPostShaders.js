/**
 * Node-safe GPU Post-Processing Shader & Uniform State for Coronado Cowboys.
 *
 * Implements a single-pass PixiJS v8 GLSL300 full-screen filter providing:
 *  - 3 simultaneous aspect-corrected radial lens-refraction shockwaves + caustic rim
 *  - Mach / afterburner radial chromatic aberration, speed-tunnel rays & exhaust heat shimmer
 *  - 1986 Theater cinematic color grading (Indian Ocean, Strait of Hormuz, Night Ops,
 *    Inverted Super Overdrive, Mojave/Nevada Desert, Area 51 S-4 Quantum Aurora)
 *  - 4 selectable full-screen Optics / Shader Modes:
 *      0 = 1986 PANAVISION (volumetric god-rays, anamorphic lens streaks, 35mm film grain,
 *          altitude horizon sheen, high-G canopy tunneling)
 *      1 = FLIR GUN-CAM (1986 F-14 TCS/LANTIRN phosphor cyan-green visor, CRT scanlines,
 *          concentric range rings, rotating radar sweep beam)
 *      2 = 1986 VHS TAPE (analog tracking band, RGB chroma tape bleed, warm VCR grain)
 *      3 = CRISP MODERN (clean arcade visuals with shockwaves, Mach warp & danger alerts)
 *  - Event-driven full-screen pulses: hull-damage prismatic static jolt + Boss/Ace anamorphic splash flare
 *
 * IMPORTANT: Never instantiate Pixi `Filter` at module top level so this module remains
 * 100% Node-safe for unit tests and headless tooling.
 */

export const POST_FX_CFG = Object.freeze({
  maxShockwaves: 3,
  defaultShockStrength: 1.0,
  defaultShockMaxRadius: 0.42,
  defaultShockSpeed: 1.25,
  maxShockStrength: 2.0,
  maxShockRadius: 1.35,
  defaultGradeStrength: 0.72,
  defaultBloomLift: 0.24,
  machAttackRate: 10.0,
  machDecayRate: 5.5,
  heatRate: 8.0,
  gradeRate: 4.5,
  dangerAttackRate: 12.0,
  dangerDecayRate: 4.5,
  superRate: 7.0,
  nightRate: 4.5,
  bloomRate: 5.0,
  jetUvRate: 14.0,
  gForceAttackRate: 9.0,
  gForceDecayRate: 4.2,
  altBlendRate: 5.5,
  damageDecayRate: 6.2,
  splashDecayRate: 3.1
});

export const THEATER_GRADE_MODES = Object.freeze({
  ocean: 0,
  hormuz: 1,
  night: 2,
  super: 3,
  desert: 4,
  area51: 5
});

export const SHADER_OPTICS_MODES = Object.freeze({
  panavision: 0,
  flir: 1,
  vhs: 2,
  crisp: 3
});

export const SHADER_OPTICS_LIST = Object.freeze(['panavision', 'flir', 'vhs', 'crisp']);

export const SHADER_OPTICS_META = Object.freeze({
  panavision: Object.freeze({
    id: 'panavision',
    index: 0,
    shortLabel: '1986 FILM',
    label: '1986 PANAVISION',
    desc: 'GOD-RAYS • ANAMORPHIC FLARES • 35MM GRAIN'
  }),
  flir: Object.freeze({
    id: 'flir',
    index: 1,
    shortLabel: 'FLIR CAM',
    label: 'FLIR GUN-CAM',
    desc: 'TCS PHOSPHOR • RADAR SWEEP • CRT VISOR'
  }),
  vhs: Object.freeze({
    id: 'vhs',
    index: 2,
    shortLabel: '1986 VHS',
    label: '1986 VHS TAPE',
    desc: 'ANALOG TRACKING • CHROMA BLEED • VCR NOISE'
  }),
  crisp: Object.freeze({
    id: 'crisp',
    index: 3,
    shortLabel: 'CRISP',
    label: 'CRISP MODERN',
    desc: 'CLEAN CLARITY • SHOCKWAVES & MACH ONLY'
  })
});

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

function clamp01(v) {
  return v < 0 ? 0 : (v > 1 ? 1 : v);
}

function finite(v, fallback) {
  return Number.isFinite(v) ? v : fallback;
}

function expApproach(cur, target, rate, dt) {
  if (dt <= 0) return cur;
  const alpha = 1 - Math.exp(-rate * dt);
  return cur + (target - cur) * alpha;
}

/**
 * Resolves a string optics preset ID or numeric index to an integer 0..3.
 */
export function resolveShaderOpticsMode(val) {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return Math.round(clamp(val, 0, 3));
  }
  const key = typeof val === 'string' ? val.trim().toLowerCase() : '';
  if (Object.prototype.hasOwnProperty.call(SHADER_OPTICS_MODES, key)) {
    return SHADER_OPTICS_MODES[key];
  }
  return SHADER_OPTICS_MODES.panavision;
}

/**
 * Resolves the active shader theater grade mode index (0..5).
 * Priority: Inverted Super (3) > Night Ops (2) > Theater Theme (0, 1, 4, 5).
 */
export function resolveTheaterGradeMode({ theme, isNight, superActive } = {}) {
  if (superActive) return THEATER_GRADE_MODES.super;
  if (isNight) return THEATER_GRADE_MODES.night;

  const key = typeof theme === 'string' ? theme.trim().toLowerCase() : '';
  if (key === 'hormuz' || key === 'persian_gulf' || key === 'gulf') {
    return THEATER_GRADE_MODES.hormuz;
  }
  if (key === 'area51' || key === 'groom_lake' || key === 's4') {
    return THEATER_GRADE_MODES.area51;
  }
  if (
    key === 'desert' ||
    key === 'miramar' ||
    key === 'chinalake' ||
    key === 'china_lake'
  ) {
    return THEATER_GRADE_MODES.desert;
  }
  if (key === 'night' || key === 'night_ops') {
    return THEATER_GRADE_MODES.night;
  }
  if (key === 'super') {
    return THEATER_GRADE_MODES.super;
  }
  return THEATER_GRADE_MODES.ocean;
}

/**
 * Allocates mutable CPU-side post-processing animation state.
 */
export function createPostFxState() {
  return {
    time: 0,
    aspect: 16 / 9,
    gradeMode: THEATER_GRADE_MODES.ocean,
    gradeStrength: POST_FX_CFG.defaultGradeStrength,
    dangerPulse: 0,
    bloomLift: POST_FX_CFG.defaultBloomLift,
    nightFactor: 0,
    superGlow: 0,
    machWarp: 0,
    heatHaze: 0,
    jetScreenU: 0.5,
    jetScreenV: 0.5,
    opticsMode: SHADER_OPTICS_MODES.panavision,
    gForce: 0,
    altBlend: 0,
    scanlinesEnabled: 1,
    damageFlash: 0,
    splashFlare: 0,
    flareU: 0.5,
    flareV: 0.5,
    shockwaves: [],
    _seq: 0
  };
}

/**
 * Triggers a punchy hull-damage / canyon-impact chromatic static flash.
 */
export function triggerPostDamageFlash(state, intensity = 0.85) {
  if (!state) return 0;
  const val = clamp01(finite(intensity, 0.85));
  state.damageFlash = Math.max(clamp01(finite(state.damageFlash, 0)), val);
  return state.damageFlash;
}

/**
 * Triggers a horizontal anamorphic cinema lens flare on Ace/Boss splash or enrage.
 */
export function triggerPostSplashFlare(state, { u = 0.5, v = 0.5, intensity = 1.0 } = {}) {
  if (!state) return 0;
  const val = clamp01(finite(intensity, 1.0));
  if (val >= clamp01(finite(state.splashFlare, 0)) * 0.7) {
    state.flareU = clamp01(finite(u, 0.5));
    state.flareV = clamp01(finite(v, 0.5));
  }
  state.splashFlare = Math.max(clamp01(finite(state.splashFlare, 0)), val);
  return state.splashFlare;
}

/**
 * Spawns a radial lens-refraction shockwave (up to 3 simultaneous active).
 * If all 3 slots are occupied, replaces the weakest (tie-breaking by oldest).
 */
export function triggerPostShockwave(
  state,
  {
    u = 0.5,
    v = 0.5,
    strength = POST_FX_CFG.defaultShockStrength,
    maxRadius = POST_FX_CFG.defaultShockMaxRadius,
    speed = POST_FX_CFG.defaultShockSpeed
  } = {}
) {
  if (!state) return null;
  if (!Array.isArray(state.shockwaves)) state.shockwaves = [];

  const str = clamp(finite(strength, POST_FX_CFG.defaultShockStrength), 0, POST_FX_CFG.maxShockStrength);
  if (str <= 0.001) return null;

  const wave = {
    u: clamp01(finite(u, 0.5)),
    v: clamp01(finite(v, 0.5)),
    radius: 0.015,
    maxRadius: clamp(finite(maxRadius, POST_FX_CFG.defaultShockMaxRadius), 0.05, POST_FX_CFG.maxShockRadius),
    speed: clamp(finite(speed, POST_FX_CFG.defaultShockSpeed), 0.1, 6.0),
    strength: str,
    initialStrength: str,
    age: 0,
    seq: ++state._seq
  };

  if (state.shockwaves.length < POST_FX_CFG.maxShockwaves) {
    state.shockwaves.push(wave);
  } else {
    let replaceIdx = 0;
    for (let i = 1; i < state.shockwaves.length; i++) {
      const cur = state.shockwaves[i];
      const best = state.shockwaves[replaceIdx];
      const curStr = finite(cur.strength, 0);
      const bestStr = finite(best.strength, 0);
      if (
        curStr < bestStr - 1e-4 ||
        (Math.abs(curStr - bestStr) <= 1e-4 &&
          (cur.age > best.age || (cur.age === best.age && (cur.seq || 0) < (best.seq || 0))))
      ) {
        replaceIdx = i;
      }
    }
    state.shockwaves[replaceIdx] = wave;
  }

  return wave;
}

/**
 * Advances post-FX smoothing ramps, event pulses, and active shockwave rings by `dt` seconds.
 */
export function stepPostFxState(state, dt, targets = {}) {
  if (!state) return state;
  const stepDt = clamp(finite(dt, 0), 0, 2.0);
  const t = targets || {};

  if (Number.isFinite(t.clockTime)) {
    state.time = t.clockTime;
  } else {
    state.time = finite(state.time, 0) + stepDt;
  }

  if (Number.isFinite(t.aspect) && t.aspect > 0.1) {
    state.aspect = clamp(t.aspect, 0.3, 5.0);
  }

  if (Number.isFinite(t.gradeMode)) {
    state.gradeMode = Math.round(clamp(t.gradeMode, 0, 5));
  } else if (t.theme !== undefined || t.isNight !== undefined || t.superActive !== undefined) {
    state.gradeMode = resolveTheaterGradeMode(t);
  }

  if (t.opticsMode !== undefined) {
    state.opticsMode = resolveShaderOpticsMode(t.opticsMode);
  }
  if (t.scanlinesEnabled !== undefined) {
    state.scanlinesEnabled = t.scanlinesEnabled ? 1 : 0;
  }

  const tgtMach = clamp01(finite(t.machWarp, 0));
  const machRate = tgtMach > state.machWarp ? POST_FX_CFG.machAttackRate : POST_FX_CFG.machDecayRate;
  state.machWarp = expApproach(finite(state.machWarp, 0), tgtMach, machRate, stepDt);

  const tgtHeat = clamp01(finite(t.heatHaze, 0));
  state.heatHaze = expApproach(finite(state.heatHaze, 0), tgtHeat, POST_FX_CFG.heatRate, stepDt);

  const tgtGradeStr = clamp01(finite(t.gradeStrength, POST_FX_CFG.defaultGradeStrength));
  state.gradeStrength = expApproach(finite(state.gradeStrength, POST_FX_CFG.defaultGradeStrength), tgtGradeStr, POST_FX_CFG.gradeRate, stepDt);

  const tgtDanger = clamp01(finite(t.dangerPulse, 0));
  const dangerRate = tgtDanger > state.dangerPulse ? POST_FX_CFG.dangerAttackRate : POST_FX_CFG.dangerDecayRate;
  state.dangerPulse = expApproach(finite(state.dangerPulse, 0), tgtDanger, dangerRate, stepDt);

  const tgtBloom = clamp(finite(t.bloomLift, POST_FX_CFG.defaultBloomLift), 0, 1.5);
  state.bloomLift = expApproach(finite(state.bloomLift, POST_FX_CFG.defaultBloomLift), tgtBloom, POST_FX_CFG.bloomRate, stepDt);

  const tgtSuper = clamp01(
    Number.isFinite(t.superGlow)
      ? t.superGlow
      : (t.superActive || state.gradeMode === THEATER_GRADE_MODES.super ? 1.0 : 0.0)
  );
  state.superGlow = expApproach(finite(state.superGlow, 0), tgtSuper, POST_FX_CFG.superRate, stepDt);

  const tgtNight = clamp01(
    Number.isFinite(t.nightFactor)
      ? t.nightFactor
      : (t.isNight || state.gradeMode === THEATER_GRADE_MODES.night ? 1.0 : 0.0)
  );
  state.nightFactor = expApproach(finite(state.nightFactor, 0), tgtNight, POST_FX_CFG.nightRate, stepDt);

  const tgtJetU = clamp01(finite(t.jetScreenU, 0.5));
  const tgtJetV = clamp01(finite(t.jetScreenV, 0.5));
  state.jetScreenU = expApproach(finite(state.jetScreenU, 0.5), tgtJetU, POST_FX_CFG.jetUvRate, stepDt);
  state.jetScreenV = expApproach(finite(state.jetScreenV, 0.5), tgtJetV, POST_FX_CFG.jetUvRate, stepDt);

  const tgtG = clamp01(finite(t.gForce, 0));
  const gRate = tgtG > finite(state.gForce, 0) ? POST_FX_CFG.gForceAttackRate : POST_FX_CFG.gForceDecayRate;
  state.gForce = expApproach(finite(state.gForce, 0), tgtG, gRate, stepDt);

  const tgtAlt = clamp01(finite(t.altBlend, finite(state.altBlend, 0)));
  state.altBlend = expApproach(finite(state.altBlend, 0), tgtAlt, POST_FX_CFG.altBlendRate, stepDt);

  // Exponential decay for one-shot impact static and anamorphic splash flare pulses
  if (stepDt > 0) {
    state.damageFlash = clamp01(finite(state.damageFlash, 0) * Math.exp(-POST_FX_CFG.damageDecayRate * stepDt));
    if (state.damageFlash < 0.004) state.damageFlash = 0;

    state.splashFlare = clamp01(finite(state.splashFlare, 0) * Math.exp(-POST_FX_CFG.splashDecayRate * stepDt));
    if (state.splashFlare < 0.004) state.splashFlare = 0;
  }

  if (Array.isArray(state.shockwaves) && state.shockwaves.length > 0) {
    for (let i = state.shockwaves.length - 1; i >= 0; i--) {
      const w = state.shockwaves[i];
      w.age = finite(w.age, 0) + stepDt;
      w.radius = finite(w.radius, 0) + finite(w.speed, POST_FX_CFG.defaultShockSpeed) * stepDt;
      const maxR = Math.max(0.05, finite(w.maxRadius, POST_FX_CFG.defaultShockMaxRadius));
      const progress = clamp01(w.radius / maxR);
      const initStr = clamp(finite(w.initialStrength, POST_FX_CFG.defaultShockStrength), 0, POST_FX_CFG.maxShockStrength);
      w.strength = initStr * Math.pow(1 - progress, 1.45);
      if (w.radius >= maxR || w.strength <= 0.005) {
        state.shockwaves.splice(i, 1);
      }
    }
  }

  return state;
}

function ensureVec4(target, key) {
  if (!(target[key] instanceof Float32Array) || target[key].length < 4) {
    target[key] = new Float32Array(4);
  }
  return target[key];
}

/**
 * Packs CPU post-FX state into PixiJS `postUniforms` vec4<f32> buffers in-place.
 * Guarantees all outputs are finite and all UVs are safely clamped to [0, 1].
 */
export function packPostFxUniforms(state, out = {}) {
  const s = state || createPostFxState();
  const dst = out || {};

  const uTimeAspect = ensureVec4(dst, 'uTimeAspect');
  uTimeAspect[0] = finite(s.time, 0);
  uTimeAspect[1] = clamp(finite(s.aspect, 1.6), 0.3, 5.0);
  uTimeAspect[2] = clamp(Math.round(finite(s.gradeMode, 0)), 0, 5);
  uTimeAspect[3] = clamp01(finite(s.superGlow, 0));

  const uGradeParams = ensureVec4(dst, 'uGradeParams');
  uGradeParams[0] = clamp01(finite(s.gradeStrength, POST_FX_CFG.defaultGradeStrength));
  uGradeParams[1] = clamp01(finite(s.dangerPulse, 0));
  uGradeParams[2] = clamp(finite(s.bloomLift, POST_FX_CFG.defaultBloomLift), 0, 1.5);
  uGradeParams[3] = clamp01(finite(s.nightFactor, 0));

  const uWarpParams = ensureVec4(dst, 'uWarpParams');
  uWarpParams[0] = clamp01(finite(s.machWarp, 0));
  uWarpParams[1] = clamp01(finite(s.heatHaze, 0));
  uWarpParams[2] = clamp01(finite(s.jetScreenU, 0.5));
  uWarpParams[3] = clamp01(finite(s.jetScreenV, 0.5));

  const uCinemaParams = ensureVec4(dst, 'uCinemaParams');
  uCinemaParams[0] = resolveShaderOpticsMode(s.opticsMode);
  uCinemaParams[1] = clamp01(finite(s.gForce, 0));
  uCinemaParams[2] = clamp01(finite(s.altBlend, 0));
  uCinemaParams[3] = s.scanlinesEnabled === 0 ? 0 : 1;

  const uEventParams = ensureVec4(dst, 'uEventParams');
  uEventParams[0] = clamp01(finite(s.damageFlash, 0));
  uEventParams[1] = clamp01(finite(s.splashFlare, 0));
  uEventParams[2] = clamp01(finite(s.flareU, 0.5));
  uEventParams[3] = clamp01(finite(s.flareV, 0.5));

  const shocks = Array.isArray(s.shockwaves) ? s.shockwaves : [];
  const keys = ['uShock0', 'uShock1', 'uShock2'];
  for (let i = 0; i < 3; i++) {
    const buf = ensureVec4(dst, keys[i]);
    const w = shocks[i];
    if (w && finite(w.strength, 0) > 0.001) {
      buf[0] = clamp01(finite(w.u, 0.5));
      buf[1] = clamp01(finite(w.v, 0.5));
      buf[2] = clamp(finite(w.radius, 0), 0, POST_FX_CFG.maxShockRadius);
      buf[3] = clamp(finite(w.strength, 0), 0, POST_FX_CFG.maxShockStrength);
    } else {
      buf[0] = 0.5;
      buf[1] = 0.5;
      buf[2] = 0;
      buf[3] = 0;
    }
  }

  return dst;
}

/**
 * PixiJS v8 GLSL300 full-screen post-processing fragment shader compatible with `defaultFilterVert`.
 */
export const CORONADO_POST_FRAG = `precision highp float;

in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec4 uInputSize;
uniform vec4 uOutputFrame;

uniform vec4 uTimeAspect;
uniform vec4 uGradeParams;
uniform vec4 uWarpParams;
uniform vec4 uCinemaParams;
uniform vec4 uEventParams;
uniform vec4 uShock0;
uniform vec4 uShock1;
uniform vec4 uShock2;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 evalShockwave(vec2 screenUv, vec4 shock, float aspect) {
  float strength = shock.w;
  if (strength <= 0.001) {
    return vec3(0.0);
  }
  vec2 delta = screenUv - shock.xy;
  vec2 corr = vec2(delta.x * aspect, delta.y);
  float d = length(corr);
  vec2 dir = d > 0.0001 ? (corr / d) : vec2(0.0);

  float r = shock.z;
  float ringWidth = mix(0.022, 0.055, clamp(r * 1.4, 0.0, 1.0));
  float diff = d - r;
  float u1 = diff / ringWidth;
  float ring = exp(-(u1 * u1));
  float u2 = (diff - ringWidth * 0.24) / (ringWidth * 0.42);
  float crest = exp(-(u2 * u2));

  float lensShape = ring * (0.72 + 0.55 * clamp(u1, -1.0, 1.0));
  vec2 disp = -vec2(dir.x / max(aspect, 0.5), dir.y) * lensShape * strength * 0.028;
  float caustic = (ring * 0.42 + crest * 0.92) * strength;
  return vec3(disp, caustic);
}

vec3 applySaturation(vec3 c, float sat) {
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return mix(vec3(l), c, sat);
}

vec3 applySCurve(vec3 c, float amount) {
  vec3 sc = c * c * (3.0 - 2.0 * c);
  return mix(c, sc, amount);
}

void main() {
  float time = uTimeAspect.x;
  float aspect = max(uTimeAspect.y, 0.5);
  float gradeMode = floor(uTimeAspect.z + 0.5);
  float superGlow = uTimeAspect.w;

  float gradeStrength = uGradeParams.x;
  float dangerPulse = uGradeParams.y;
  float bloomLift = uGradeParams.z;
  float nightFactor = uGradeParams.w;

  float machWarp = uWarpParams.x;
  float heatHaze = uWarpParams.y;
  vec2 jetUv = uWarpParams.zw;

  float opticsMode = floor(uCinemaParams.x + 0.5);
  float gForce = uCinemaParams.y;
  float altBlend = uCinemaParams.z;
  float scanlinesOn = uCinemaParams.w;

  float damageFlash = uEventParams.x;
  float splashFlare = uEventParams.y;
  vec2 flareUv = uEventParams.zw;

  bool isPanavision = opticsMode < 0.5;
  bool isFlir = opticsMode > 0.5 && opticsMode < 1.5;
  bool isVhs = opticsMode > 1.5 && opticsMode < 2.5;
  bool isCrisp = opticsMode > 2.5;

  vec2 uvScale = max(uOutputFrame.zw * uInputSize.zw, vec2(0.0001));
  vec2 screenUv = vTextureCoord / uvScale;
  vec2 uvMin = vec2(0.0005);
  vec2 uvMax = max(uvMin, uvScale - vec2(0.0005));

  // 1. Three simultaneous radial lens-refraction shockwaves
  vec3 sw0 = evalShockwave(screenUv, uShock0, aspect);
  vec3 sw1 = evalShockwave(screenUv, uShock1, aspect);
  vec3 sw2 = evalShockwave(screenUv, uShock2, aspect);
  vec2 shockDisp = sw0.xy + sw1.xy + sw2.xy;
  float shockCaustic = clamp(sw0.z + sw1.z + sw2.z, 0.0, 1.6);

  // 2. Localized afterburner exhaust heat shimmer strictly aft of the nozzles (never wobbles the jet)
  vec2 hazeDisp = vec2(0.0);
  float jetHazeEnv = 0.0;
  if (heatHaze > 0.01) {
    vec2 jetDelta = screenUv - jetUv;
    float jetDist = length(vec2(jetDelta.x * aspect, jetDelta.y));
    float jNorm = jetDist / 0.075;
    jetHazeEnv = exp(-(jNorm * jNorm)) * smoothstep(0.008, 0.030, jetDist);
    if (jetHazeEnv > 0.004) {
      float rippleX = sin(screenUv.y * 130.0 - time * 30.0 + screenUv.x * 29.0);
      float rippleY = cos(screenUv.x * 118.0 + time * 26.0 - screenUv.y * 31.0);
      hazeDisp = vec2(rippleX, rippleY) * jetHazeEnv * heatHaze * 0.0020;
    }
  }

  // VHS horizontal tracking band wobble or hull-damage micro-tear
  vec2 glitchDisp = vec2(0.0);
  float vhsTrackMask = 0.0;
  if (isVhs) {
    float trackY = fract(time * 0.17);
    float distTrack = abs(screenUv.y - trackY);
    distTrack = min(distTrack, 1.0 - distTrack);
    vhsTrackMask = smoothstep(0.045, 0.0, distTrack);
    if (vhsTrackMask > 0.005) {
      float jitter = (hash12(vec2(floor(screenUv.y * 180.0), floor(time * 24.0))) - 0.5) * 2.0;
      glitchDisp.x += vhsTrackMask * (sin(screenUv.y * 140.0 + time * 30.0) * 0.0045 + jitter * 0.003);
    }
  }
  if (damageFlash > 0.02) {
    float rowNoise = hash12(vec2(floor(screenUv.y * 54.0), floor(time * 42.0)));
    float tear = step(0.76, rowNoise) * (rowNoise - 0.88) * 0.12 * damageFlash;
    glitchDisp.x += tear;
  }

  vec2 warpedUv = screenUv + shockDisp + hazeDisp + glitchDisp;
  vec2 baseCoord = clamp(warpedUv * uvScale, uvMin, uvMax);
  vec4 base = texture(uTexture, baseCoord);

  // 3. Shared radial metrics + Mach / shockwave / VHS / damage chromatic aberration
  vec2 fromCenter = screenUv - vec2(0.5);
  float centerDist = length(fromCenter);
  float edgeLen = length(fromCenter * vec2(aspect * 0.63, 1.0));
  float edge = smoothstep(0.14, 0.72, edgeLen);
  vec2 radialDir = centerDist > 0.0001 ? (fromCenter / centerDist) : vec2(0.0);

  float machSplit = machWarp > 0.01 ? (edge * machWarp * 0.0085) : 0.0;
  float shockSplit = shockCaustic * 0.0042;
  float vhsSplit = isVhs ? (0.0024 + vhsTrackMask * 0.0045) : 0.0;
  float dmgSplit = damageFlash * 0.0095;
  vec3 col = base.rgb;

  if (base.a > 0.002 && (machSplit + shockSplit + vhsSplit + dmgSplit > 0.0003)) {
    vec2 caShift = (radialDir * (machSplit + shockSplit) + vec2(vhsSplit + dmgSplit, 0.0) + shockDisp * 0.25) * uvScale;
    vec2 rCoord = clamp(baseCoord + caShift, uvMin, uvMax);
    vec2 bCoord = clamp(baseCoord - caShift, uvMin, uvMax);
    col.r = texture(uTexture, rCoord).r;
    col.b = texture(uTexture, bCoord).b;
  }

  // Only perform full weapon color grading on pixels with weapon/FX alpha
  if (base.a > 0.002) {
    if (base.a < 0.999) {
      col /= base.a;
    }

    if (shockCaustic > 0.002) {
      vec3 causticTint = mix(vec3(0.68, 0.92, 1.08), vec3(1.12, 0.95, 0.68), clamp(superGlow, 0.0, 1.0));
      col += causticTint * shockCaustic * 0.28;
    }

    float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
    float hiMask = smoothstep(0.55, 1.0, luma);
    float loMask = 1.0 - smoothstep(0.0, 0.48, luma);

    vec3 graded = col;
    if (gradeMode < 0.5) {
      graded = applySCurve(graded, 0.16);
      graded = applySaturation(graded, 1.11);
      graded *= mix(vec3(1.0), vec3(0.91, 0.97, 1.11), loMask * 0.78);
      graded *= mix(vec3(1.0), vec3(1.08, 1.03, 0.94), hiMask * 0.85);
      graded += vec3(0.06, 0.04, 0.01) * hiMask * bloomLift;
    } else if (gradeMode < 1.5) {
      graded = applySCurve(graded, 0.21);
      graded = applySaturation(graded, 1.15);
      float reefMask = clamp((graded.g + graded.b) * 0.5 - graded.r * 0.72, 0.0, 1.0);
      graded *= mix(vec3(1.0), vec3(1.14, 1.02, 0.85), 0.55 + hiMask * 0.45);
      graded += vec3(-0.02, 0.10, 0.11) * reefMask * 0.65;
      graded += vec3(0.09, 0.045, 0.01) * hiMask * bloomLift;
    } else if (gradeMode < 2.5) {
      graded = applySCurve(graded, 0.18);
      graded = applySaturation(graded, 1.08);
      graded *= mix(vec3(1.0), vec3(0.80, 0.87, 1.16), loMask * 0.85);
      graded *= mix(vec3(1.0), vec3(0.84, 1.09, 1.20), hiMask * 0.90);
      graded += vec3(0.02, 0.08, 0.11) * hiMask * bloomLift;
    } else if (gradeMode < 3.5) {
      graded = applySCurve(graded, 0.22);
      graded = applySaturation(graded, 1.22);
      graded *= mix(vec3(1.0), vec3(0.92, 1.06, 1.14), loMask * 0.72);
      graded *= mix(vec3(1.0), vec3(1.16, 1.07, 0.88), hiMask * 0.92);
      graded += vec3(0.09, 0.075, 0.03) * hiMask * (bloomLift + 0.18);
    } else if (gradeMode < 4.5) {
      graded = applySCurve(graded, 0.19);
      graded = applySaturation(graded, 1.12);
      graded *= mix(vec3(1.0), vec3(0.94, 0.96, 1.06), loMask * 0.70);
      graded *= mix(vec3(1.0), vec3(1.11, 1.03, 0.89), hiMask * 0.88);
      graded += vec3(0.08, 0.05, 0.015) * hiMask * bloomLift;
    } else {
      graded = applySCurve(graded, 0.22);
      graded = applySaturation(graded, 1.18);
      graded *= mix(vec3(1.0), vec3(0.86, 0.82, 1.16), loMask * 0.82);
      graded *= mix(vec3(1.0), vec3(0.88, 1.14, 1.08), hiMask * 0.90);
      graded += vec3(0.06, 0.09, 0.11) * hiMask * bloomLift;
    }

    if (nightFactor > 0.01 && gradeMode < 1.5) {
      vec3 nightTint = graded * mix(vec3(0.84, 0.91, 1.12), vec3(0.88, 1.07, 1.16), hiMask);
      graded = mix(graded, nightTint, nightFactor * 0.45);
    }

    if (isFlir) {
      float flirLuma = dot(graded, vec3(0.28, 0.62, 0.10));
      vec3 flirCol = mix(vec3(0.08, 0.42, 0.36), vec3(0.58, 1.0, 0.82), smoothstep(0.05, 0.95, flirLuma));
      graded = mix(graded, flirCol, 0.76);
    }

    graded += col * hiMask * (bloomLift * 0.22);
    col = mix(col, graded, gradeStrength);
  }

  // 5. Screen-space translucent GPU full-screen atmospheric & cinema shader pass
  vec3 fxRgb = vec3(0.0);
  float fxAlpha = 0.0;

  // 5A. Bold prismatic shockwave halo & caustic leading crest
  if (shockCaustic > 0.004) {
    vec3 prism = mix(vec3(0.55, 0.92, 1.0), vec3(1.0, 0.84, 0.42), clamp(superGlow + (gradeMode > 0.5 && gradeMode < 1.5 ? 0.45 : 0.0), 0.0, 1.0));
    if (isFlir) prism = vec3(0.45, 1.0, 0.78);
    float swA = clamp(shockCaustic * 0.44, 0.0, 0.72);
    fxRgb += prism * swA;
    fxAlpha = max(fxAlpha, swA * 0.85);
  }

  // 5B. Localized exhaust heat-shimmer aura pulsing behind the jet (reuses jetHazeEnv)
  if (jetHazeEnv > 0.006 && heatHaze > 0.02) {
    float shimmerWave = 0.5 + 0.5 * sin(screenUv.y * 92.0 - time * 28.0 + screenUv.x * 22.0);
    float hA = jetHazeEnv * heatHaze * shimmerWave * 0.22;
    vec3 hTint = mix(vec3(0.35, 0.85, 1.0), vec3(1.0, 0.62, 0.22), clamp(gradeMode > 0.5 && gradeMode < 1.5 ? 0.65 : 0.25, 0.0, 1.0));
    fxRgb += hTint * hA;
    fxAlpha = max(fxAlpha, hA * 0.7);
  }

  // 5C. 1986 Theater Cinematic Lighting Veil + Altitude Atmosphere
  float topGrad = smoothstep(0.78, 0.0, screenUv.y);
  float botGrad = smoothstep(0.68, 1.0, screenUv.y);
  float vigEdge = smoothstep(0.32, 0.92, edgeLen);

  if (gradeStrength > 0.01 && !isFlir) {
    if (gradeMode < 0.5) {
      float sunA = topGrad * (0.09 + altBlend * 0.04) * gradeStrength;
      fxRgb += vec3(1.0, 0.78, 0.42) * sunA;
      fxAlpha = max(fxAlpha, sunA * 0.55);
      float sprayA = botGrad * (1.0 - altBlend) * 0.075 * gradeStrength;
      fxRgb += vec3(0.55, 0.86, 1.0) * sprayA;
      fxAlpha = max(fxAlpha, sprayA * 0.45);
      fxAlpha = max(fxAlpha, vigEdge * 0.14 * gradeStrength);
    } else if (gradeMode < 1.5) {
      float heatA = (topGrad * 0.11 + vigEdge * 0.08) * gradeStrength;
      fxRgb += vec3(1.0, 0.56, 0.22) * heatA;
      fxAlpha = max(fxAlpha, heatA * 0.65);
      float mirageWave = 0.5 + 0.5 * sin(screenUv.x * 34.0 + time * 4.5 + screenUv.y * 42.0);
      float mirageA = botGrad * (1.0 - altBlend * 0.65) * mirageWave * 0.075 * gradeStrength;
      fxRgb += vec3(1.0, 0.68, 0.30) * mirageA;
      fxAlpha = max(fxAlpha, mirageA * 0.5);
      fxAlpha = max(fxAlpha, vigEdge * 0.18 * gradeStrength);
    } else if (gradeMode < 2.5) {
      float moonA = topGrad * 0.10 * gradeStrength;
      fxRgb += vec3(0.28, 0.78, 1.0) * moonA;
      fxAlpha = max(fxAlpha, vigEdge * 0.24 * gradeStrength);
    } else if (gradeMode > 4.5) {
      float auroraWave = 0.5 + 0.5 * sin(screenUv.x * 7.5 + time * 0.9 + sin(screenUv.y * 5.0 - time * 0.5));
      float auroraA = topGrad * auroraWave * 0.14 * gradeStrength;
      vec3 auroraCol = mix(vec3(0.18, 0.95, 0.68), vec3(0.68, 0.35, 1.0), 0.5 + 0.5 * sin(screenUv.x * 4.0 - time * 0.6));
      fxRgb += auroraCol * auroraA;
      fxAlpha = max(fxAlpha, auroraA * 0.68);
      fxAlpha = max(fxAlpha, vigEdge * 0.22 * gradeStrength);
    } else if (gradeMode > 3.5) {
      float desA = topGrad * 0.10 * gradeStrength;
      fxRgb += vec3(1.0, 0.72, 0.36) * desA;
      fxAlpha = max(fxAlpha, desA * 0.55);
      fxAlpha = max(fxAlpha, vigEdge * 0.15 * gradeStrength);
    }
  }

  // 5D. Soft top-corner atmospheric warmth (Panavision mode, no harsh diagonal streak lines)
  if (isPanavision && gradeStrength > 0.05) {
    float cornerWarmth = smoothstep(1.0, 0.05, length(screenUv - vec2(0.84, 0.04)));
    cornerWarmth *= cornerWarmth;
    vec3 warmCol = vec3(1.0, 0.84, 0.50);
    if (gradeMode > 0.5 && gradeMode < 1.5) {
      warmCol = vec3(1.0, 0.66, 0.30);
    } else if (gradeMode > 1.5 && gradeMode < 2.5) {
      warmCol = vec3(0.38, 0.84, 1.0);
      cornerWarmth *= 0.65;
    } else if (gradeMode > 4.5) {
      warmCol = vec3(0.45, 0.96, 0.82);
    }
    float warmA = cornerWarmth * (0.045 + altBlend * 0.03) * gradeStrength;
    fxRgb += warmCol * warmA;
    fxAlpha = max(fxAlpha, warmA * 0.55);
  }

  // 5E. Anamorphic Horizontal 1986 Cinema Lens Streaks (Splash Flares + Mach / Shockwaves)
  if (!isCrisp) {
    float anamBoost = clamp(splashFlare * 1.15 + shockCaustic * 0.26 + machWarp * 0.18, 0.0, 1.4);
    if (anamBoost > 0.04) {
      float flareMix = clamp(splashFlare * 1.4, 0.0, 1.0);
      float streakY = mix(jetUv.y, flareUv.y, flareMix);
      float streakX = mix(jetUv.x, flareUv.x, flareMix);
      float vBand = exp(-abs(screenUv.y - streakY) * (isFlir ? 56.0 : 42.0));
      float hFall = exp(-abs(screenUv.x - streakX) * 2.1);
      float streakVal = vBand * (0.35 + 0.65 * hFall) * anamBoost;
      vec3 streakCol = vec3(1.0, 0.82, 0.42);
      if (gradeMode > 1.5 && gradeMode < 2.5) streakCol = vec3(0.35, 0.90, 1.0);
      else if (gradeMode > 4.5) streakCol = vec3(0.75, 0.50, 1.0);
      else if (isFlir) streakCol = vec3(0.55, 1.0, 0.84);
      float stA = clamp(streakVal * 0.36, 0.0, 0.58);
      fxRgb += streakCol * stA;
      fxAlpha = max(fxAlpha, stA * 0.82);
    }
  }

  // 5F. FLIR Gun-Cam Phosphor Visor, Scanlines, Range Rings & Clockwise Rotating Radar Sweep
  if (isFlir || (isPanavision && gradeMode > 1.5 && gradeMode < 2.5)) {
    vec2 rCorr = fromCenter * vec2(aspect, 1.0);
    float rDist = length(rCorr);
    float rAng = atan(rCorr.y, rCorr.x);
    float sweepRate = isFlir ? 0.28 : 0.16;
    // Clockwise sweep: bright leading trace at sweepPhase == 0, glowing green phosphor wedge trailing behind
    float sweepPhase = fract(time * sweepRate - (rAng * 0.15915494));
    float swLin = smoothstep(0.30, 0.0, sweepPhase);
    float sweepArm = swLin * swLin;

    if (isFlir) {
      float flirGlaze = 0.16;
      fxRgb += vec3(0.05, 0.44, 0.30) * flirGlaze;
      fxAlpha = max(fxAlpha, flirGlaze);

      float innerMask = smoothstep(0.03, 0.10, rDist);
      float rings = smoothstep(0.0045, 0.0, abs(fract(rDist * 4.2) - 0.5)) * smoothstep(0.08, 0.20, rDist) * 0.19;
      float axisCross = (smoothstep(0.0022, 0.0, abs(rCorr.x)) + smoothstep(0.0022, 0.0, abs(rCorr.y))) * smoothstep(0.06, 0.16, rDist) * 0.07;
      float leadTrace = exp(-sweepPhase * 125.0) * innerMask * 0.34;
      float sweepWedge = sweepArm * innerMask * 0.18;
      float radarGlow = sweepWedge + rings + axisCross;
      fxRgb += vec3(0.18, 0.98, 0.60) * radarGlow + vec3(0.78, 1.0, 0.90) * leadTrace;
      fxAlpha = max(fxAlpha, clamp(radarGlow * 0.82 + leadTrace * 0.90, 0.0, 0.65));

      if (scanlinesOn > 0.5) {
        float scan = 0.5 + 0.5 * sin(screenUv.y * 520.0);
        fxAlpha = max(fxAlpha, scan * 0.12);
      }
      float crtVig = smoothstep(0.46, 0.96, edgeLen);
      fxAlpha = max(fxAlpha, crtVig * 0.48);
    } else {
      float perimMask = smoothstep(0.32, 0.68, rDist);
      float cicA = sweepArm * perimMask * 0.085;
      fxRgb += vec3(0.22, 0.90, 1.0) * cicA;
      fxAlpha = max(fxAlpha, cicA * 0.65);
    }
  }

  // 5G. 1986 VHS Cockpit Tape Optics
  if (isVhs) {
    float vhsGrain = (hash12(floor(screenUv * vec2(420.0, 260.0)) + floor(time * 24.0) * 17.3) - 0.5);
    float tapeStatic = vhsTrackMask * (0.09 + abs(vhsGrain) * 0.16);
    fxRgb += vec3(0.95, 0.86, 0.72) * (0.042 + tapeStatic);
    fxAlpha = max(fxAlpha, 0.07 + tapeStatic * 0.65);
    if (scanlinesOn > 0.5) {
      float vhsLine = 0.5 + 0.5 * sin(screenUv.y * 340.0 + time * 12.0);
      fxAlpha = max(fxAlpha, vhsLine * 0.10);
    }
    fxAlpha = max(fxAlpha, vigEdge * 0.24);
  }

  // 5H. Subtle 35mm Kodak Celluloid Film Grain (Panavision mode only)
  if (isPanavision) {
    float frameTick = floor(time * 24.0);
    float grain = hash12(floor(screenUv * vec2(640.0, 360.0)) + frameTick * 13.7) - 0.5;
    float gAmt = abs(grain) * 0.042;
    fxRgb += vec3(0.95, 0.92, 0.86) * max(0.0, grain) * 0.045;
    fxAlpha = max(fxAlpha, gAmt * 0.55);
  }

  // 5I. High-G Peripheral Canopy Tunneling (GLOC vignette on sharp break-turns)
  if (gForce > 0.04 && !isCrisp) {
    float gEdge = smoothstep(0.26, 0.92, edgeLen);
    fxAlpha = max(fxAlpha, gEdge * gEdge * gForce * 0.34);
  }

  // 5J. Mach / Afterburner peripheral outward-rushing supersonic speed-tunnel needles
  if (machWarp > 0.02) {
    float ang = atan(fromCenter.y, fromCenter.x);
    float rimMask = smoothstep(0.36, 0.90, edgeLen);
    float fineA = pow(0.5 + 0.5 * sin(ang * 74.0 + 1.3), 6.0);
    float fineB = pow(0.5 + 0.5 * sin(ang * 118.0 - 0.7), 8.0);
    float pulseA = 0.5 + 0.5 * sin(edgeLen * 22.0 - time * 30.0 + sin(ang * 19.0) * 3.0);
    float pulseB = 0.5 + 0.5 * sin(edgeLen * 32.0 - time * 42.0 + cos(ang * 29.0) * 3.0);
    float needles = fineA * pulseA + fineB * pulseB * 0.85;
    float streakMask = rimMask * rimMask * machWarp;
    float sA = streakMask * (0.045 + needles * 0.16);
    vec3 machCol = mix(vec3(0.36, 0.88, 1.0), vec3(0.95, 0.98, 1.0), clamp(needles * 0.75, 0.0, 1.0));
    if (superGlow > 0.05) machCol = mix(machCol, vec3(1.0, 0.86, 0.42), superGlow * 0.65);
    if (isFlir) machCol = vec3(0.35, 1.0, 0.78);
    fxRgb += machCol * sA;
    fxAlpha = max(fxAlpha, clamp(streakMask * (0.10 + needles * 0.14), 0.0, 0.30));
  }

  // 5K. Inverted Super State radial overdrive rim glow
  if (superGlow > 0.01) {
    float rimPulse = 0.78 + 0.22 * sin(time * 9.5);
    vec3 rimCol = mix(vec3(0.18, 0.82, 1.0), vec3(1.0, 0.78, 0.22), 0.5 + 0.5 * sin(time * 3.5 + screenUv.x * 4.0));
    float supA = edge * edge * superGlow * 0.36 * rimPulse;
    fxRgb += rimCol * supA;
    fxAlpha = max(fxAlpha, supA * 0.85);
  }

  // 5L. Hull-Impact / Wall-Slam Prismatic Interference Static Burst
  if (damageFlash > 0.01) {
    float dmgEdge = smoothstep(0.18, 0.88, edgeLen);
    float staticSpark = hash12(floor(screenUv * vec2(220.0, 120.0)) + floor(time * 48.0) * 9.1);
    float dA = clamp((dmgEdge * 0.58 + step(0.84, staticSpark) * 0.25) * damageFlash, 0.0, 0.72);
    vec3 dmgCol = mix(vec3(1.0, 0.22, 0.26), vec3(1.0, 0.78, 0.22), step(0.86, staticSpark));
    fxRgb = mix(fxRgb, dmgCol * dA, clamp(dA * 1.1, 0.0, 1.0));
    fxAlpha = max(fxAlpha, dA);
  }

  // 5M. Crimson edge threat pulse (Hormuz SAM locks / wall proximity / low HP)
  if (dangerPulse > 0.005) {
    float threatBeat = 0.72 + 0.28 * sin(time * 14.0);
    float threatEdge = smoothstep(0.24, 0.86, edgeLen);
    float threatMask = clamp(threatEdge * dangerPulse * threatBeat * 0.62, 0.0, 0.74);
    fxRgb = mix(fxRgb, vec3(0.95, 0.14, 0.20) * threatMask, threatMask);
    fxAlpha = max(fxAlpha, threatMask);
  }

  // Combine Pixi weapon/explosion premultiplied color with full-screen GPU shader pass
  col = clamp(col, 0.0, 1.0);
  vec3 basePremul = col * base.a;
  vec3 outRgb = clamp(basePremul + fxRgb * (1.0 - base.a * 0.45), 0.0, 1.0);
  float outA = clamp(base.a + fxAlpha * (1.0 - base.a), 0.0, 1.0);

  finalColor = vec4(outRgb, outA);
}
`;

/**
 * Factory for the PixiJS v8 post-processing filter.
 * Receives `{ Filter, defaultFilterVert }` from the caller to keep this module 100% Node-safe.
 */
export function createCoronadoPostFilter({ Filter, defaultFilterVert } = {}) {
  if (!Filter || typeof Filter.from !== 'function' || !defaultFilterVert) {
    throw new Error('[PixiPostShaders] createCoronadoPostFilter requires { Filter, defaultFilterVert }');
  }
  return Filter.from({
    gl: {
      vertex: defaultFilterVert,
      fragment: CORONADO_POST_FRAG
    },
    resources: {
      postUniforms: {
        uTimeAspect: { value: new Float32Array([0, 1.6, 0, 0]), type: 'vec4<f32>' },
        uGradeParams: { value: new Float32Array([0, 0, 0, 0]), type: 'vec4<f32>' },
        uWarpParams: { value: new Float32Array([0, 0, 0.5, 0.5]), type: 'vec4<f32>' },
        uCinemaParams: { value: new Float32Array([0, 0, 0, 1]), type: 'vec4<f32>' },
        uEventParams: { value: new Float32Array([0, 0, 0.5, 0.5]), type: 'vec4<f32>' },
        uShock0: { value: new Float32Array([0.5, 0.5, 0, 0]), type: 'vec4<f32>' },
        uShock1: { value: new Float32Array([0.5, 0.5, 0, 0]), type: 'vec4<f32>' },
        uShock2: { value: new Float32Array([0.5, 0.5, 0, 0]), type: 'vec4<f32>' }
      }
    }
  });
}
