/**
 * Node-safe GPU Post-Processing Shader & Uniform State for Coronado Cowboys.
 *
 * Implements a single-pass PixiJS v8 GLSL300 screen-space filter providing:
 *  - 3 simultaneous aspect-corrected radial lens-refraction shockwaves + caustic rim
 *  - Mach / afterburner radial chromatic aberration + localized exhaust heat shimmer
 *  - 1986 Theater cinematic color grading (Indian Ocean, Strait of Hormuz, Night Ops,
 *    Inverted Super Overdrive, Mojave/Nevada Desert) + highlight lift + crimson danger pulse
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
  jetUvRate: 14.0
});

export const THEATER_GRADE_MODES = Object.freeze({
  ocean: 0,
  hormuz: 1,
  night: 2,
  super: 3,
  desert: 4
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
 * Resolves the active shader theater grade mode index (0..4).
 * Priority: Inverted Super (3) > Night Ops (2) > Theater Theme (0, 1, 4).
 */
export function resolveTheaterGradeMode({ theme, isNight, superActive } = {}) {
  if (superActive) return THEATER_GRADE_MODES.super;
  if (isNight) return THEATER_GRADE_MODES.night;

  const key = typeof theme === 'string' ? theme.trim().toLowerCase() : '';
  if (key === 'hormuz' || key === 'persian_gulf' || key === 'gulf') {
    return THEATER_GRADE_MODES.hormuz;
  }
  if (
    key === 'desert' ||
    key === 'miramar' ||
    key === 'chinalake' ||
    key === 'china_lake' ||
    key === 'area51' ||
    key === 'groom_lake'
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
    shockwaves: [],
    _seq: 0
  };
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
 * Advances post-FX smoothing ramps and active shockwave rings by `dt` seconds.
 */
export function stepPostFxState(state, dt, targets = {}) {
  if (!state) return state;
  const stepDt = clamp(finite(dt, 0), 0, 2.0);
  const t = targets || {};

  state.time = finite(state.time, 0) + stepDt;

  if (Number.isFinite(t.aspect) && t.aspect > 0.1) {
    state.aspect = clamp(t.aspect, 0.3, 5.0);
  }

  if (Number.isFinite(t.gradeMode)) {
    state.gradeMode = Math.round(clamp(t.gradeMode, 0, 4));
  } else if (t.theme !== undefined || t.isNight !== undefined || t.superActive !== undefined) {
    state.gradeMode = resolveTheaterGradeMode(t);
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
  uTimeAspect[2] = clamp(Math.round(finite(s.gradeMode, 0)), 0, 4);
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
 * PixiJS v8 GLSL300 fragment shader compatible with `defaultFilterVert`.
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
uniform vec4 uShock0;
uniform vec4 uShock1;
uniform vec4 uShock2;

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
  float ring = exp(-pow(diff / ringWidth, 2.0));
  float crest = exp(-pow((diff - ringWidth * 0.24) / (ringWidth * 0.42), 2.0));

  float lensShape = ring * (0.72 + 0.55 * clamp(diff / ringWidth, -1.0, 1.0));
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

  // 2. Localized afterburner exhaust heat shimmer behind jet
  vec2 hazeDisp = vec2(0.0);
  if (heatHaze > 0.01) {
    vec2 jetDelta = screenUv - jetUv;
    vec2 jetCorr = vec2(jetDelta.x * aspect, jetDelta.y);
    float jetDist = length(jetCorr);
    float hazeEnv = exp(-pow(jetDist / 0.145, 2.0)) * smoothstep(0.008, 0.036, jetDist);
    float rippleX = sin(screenUv.y * 86.0 - time * 26.0 + screenUv.x * 19.0);
    float rippleY = cos(screenUv.x * 78.0 + time * 22.0 - screenUv.y * 21.0);
    hazeDisp = vec2(rippleX, rippleY) * hazeEnv * heatHaze * 0.0052;
  }

  vec2 warpedUv = screenUv + shockDisp + hazeDisp;
  vec2 baseCoord = clamp(warpedUv * uvScale, uvMin, uvMax);
  vec4 base = texture(uTexture, baseCoord);

  // 3. Mach / afterburner radial chromatic aberration + shockwave prismatic split
  vec2 fromCenter = screenUv - vec2(0.5);
  float centerDist = length(fromCenter);
  float edge = smoothstep(0.14, 0.72, length(fromCenter * vec2(aspect * 0.62, 1.0)));
  vec2 radialDir = centerDist > 0.0001 ? (fromCenter / centerDist) : vec2(0.0);

  float machSplit = machWarp > 0.01 ? (edge * machWarp * 0.0085) : 0.0;
  float shockSplit = shockCaustic * 0.0042;
  vec3 col = base.rgb;

  if (machSplit + shockSplit > 0.0003) {
    vec2 caShift = (radialDir * (machSplit + shockSplit) + shockDisp * 0.25) * uvScale;
    vec2 rCoord = clamp(baseCoord + caShift, uvMin, uvMax);
    vec2 bCoord = clamp(baseCoord - caShift, uvMin, uvMax);
    col.r = texture(uTexture, rCoord).r;
    col.b = texture(uTexture, bCoord).b;
  }

  // Un-premultiply for accurate grading if partially transparent
  if (base.a > 0.001 && base.a < 0.999) {
    col /= base.a;
  }

  // Crisp prismatic caustic highlight along leading shockwave edge
  if (shockCaustic > 0.002) {
    vec3 causticTint = mix(vec3(0.68, 0.92, 1.08), vec3(1.12, 0.95, 0.68), clamp(superGlow, 0.0, 1.0));
    col += causticTint * shockCaustic * 0.28;
  }

  // 4. Theater 1986 Cinematic Color Grading + Highlight Lift
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float hiMask = smoothstep(0.55, 1.0, luma);
  float loMask = 1.0 - smoothstep(0.0, 0.48, luma);

  vec3 graded = col;
  if (gradeMode < 0.5) {
    // Mode 0: Indian Ocean (golden-hour highlight lift + Pacific cobalt shadows + punchy S-curve)
    graded = applySCurve(graded, 0.16);
    graded = applySaturation(graded, 1.11);
    graded *= mix(vec3(1.0), vec3(0.91, 0.97, 1.11), loMask * 0.78);
    graded *= mix(vec3(1.0), vec3(1.08, 1.03, 0.94), hiMask * 0.85);
    graded += vec3(0.06, 0.04, 0.01) * hiMask * bloomLift;
  } else if (gradeMode < 1.5) {
    // Mode 1: Strait of Hormuz (sun-baked terracotta/amber warmth + crisp emerald-teal reef)
    graded = applySCurve(graded, 0.21);
    graded = applySaturation(graded, 1.15);
    float reefMask = clamp((graded.g + graded.b) * 0.5 - graded.r * 0.72, 0.0, 1.0);
    graded *= mix(vec3(1.0), vec3(1.14, 1.02, 0.85), 0.55 + hiMask * 0.45);
    graded += vec3(-0.02, 0.10, 0.11) * reefMask * 0.65;
    graded += vec3(0.09, 0.045, 0.01) * hiMask * bloomLift;
  } else if (gradeMode < 2.5) {
    // Mode 2: Night Ops (electric-cyan moonlight highlights + deep indigo shadows)
    graded = applySCurve(graded, 0.18);
    graded = applySaturation(graded, 1.08);
    graded *= mix(vec3(1.0), vec3(0.80, 0.87, 1.16), loMask * 0.85);
    graded *= mix(vec3(1.0), vec3(0.84, 1.09, 1.20), hiMask * 0.90);
    graded += vec3(0.02, 0.08, 0.11) * hiMask * bloomLift;
  } else if (gradeMode < 3.5) {
    // Mode 3: Inverted Super Overdrive (vibrant golden-cyan boost + kinetic edge energy)
    graded = applySCurve(graded, 0.22);
    graded = applySaturation(graded, 1.22);
    graded *= mix(vec3(1.0), vec3(0.92, 1.06, 1.14), loMask * 0.72);
    graded *= mix(vec3(1.0), vec3(1.16, 1.07, 0.88), hiMask * 0.92);
    graded += vec3(0.09, 0.075, 0.03) * hiMask * (bloomLift + 0.18);
  } else {
    // Mode 4: Desert / China Lake / Miramar / Area 51 (dry tungsten-gold highs + slate shadows)
    graded = applySCurve(graded, 0.19);
    graded = applySaturation(graded, 1.12);
    graded *= mix(vec3(1.0), vec3(0.94, 0.96, 1.06), loMask * 0.70);
    graded *= mix(vec3(1.0), vec3(1.11, 1.03, 0.89), hiMask * 0.88);
    graded += vec3(0.08, 0.05, 0.015) * hiMask * bloomLift;
  }

  // Smooth night overlay blend when nightFactor transitions independently of discrete mode
  if (nightFactor > 0.01 && gradeMode < 1.5) {
    vec3 nightTint = graded * mix(vec3(0.84, 0.91, 1.12), vec3(0.88, 1.07, 1.16), hiMask);
    graded = mix(graded, nightTint, nightFactor * 0.45);
  }

  // General bright highlight lift (weapon blooms, explosions, afterburner cores)
  graded += col * hiMask * (bloomLift * 0.22);

  col = mix(col, graded, gradeStrength);

  // 5. Screen-space translucent GPU atmospheric overlay (zero-readback compositing over 2D world canvas)
  vec3 fxRgb = vec3(0.0);
  float fxAlpha = 0.0;

  // Bold prismatic shockwave halo & caustic leading crest visible across the full viewport
  if (shockCaustic > 0.004) {
    vec3 prism = mix(vec3(0.55, 0.92, 1.0), vec3(1.0, 0.84, 0.42), clamp(superGlow + (gradeMode > 0.5 && gradeMode < 1.5 ? 0.45 : 0.0), 0.0, 1.0));
    float swA = clamp(shockCaustic * 0.44, 0.0, 0.72);
    fxRgb += prism * swA;
    fxAlpha = max(fxAlpha, swA * 0.85);
  }

  // Localized exhaust heat-shimmer aura pulsing behind the jet
  if (heatHaze > 0.02) {
    vec2 jDelta = screenUv - jetUv;
    vec2 jCorr = vec2(jDelta.x * aspect, jDelta.y);
    float jDist = length(jCorr);
    float jEnv = exp(-pow(jDist / 0.13, 2.0)) * smoothstep(0.012, 0.042, jDist);
    float shimmerWave = 0.5 + 0.5 * sin(screenUv.y * 92.0 - time * 28.0 + screenUv.x * 22.0);
    float hA = jEnv * heatHaze * shimmerWave * 0.22;
    vec3 hTint = mix(vec3(0.35, 0.85, 1.0), vec3(1.0, 0.62, 0.22), clamp(gradeMode > 0.5 && gradeMode < 1.5 ? 0.65 : 0.25, 0.0, 1.0));
    fxRgb += hTint * hA;
    fxAlpha = max(fxAlpha, hA * 0.7);
  }

  // Subtle 1986 theater cinematic lighting veil (upper-horizon sun warmth / desert gorge glow / night cyan)
  if (gradeStrength > 0.01) {
    float topGrad = smoothstep(0.75, 0.0, screenUv.y);
    float vigEdge = smoothstep(0.32, 0.92, length(fromCenter * vec2(aspect * 0.62, 1.0)));
    if (gradeMode < 0.5) {
      // Indian Ocean golden-hour horizon warmth + deep Pacific edge depth
      float sunA = topGrad * 0.09 * gradeStrength;
      fxRgb += vec3(1.0, 0.78, 0.42) * sunA;
      fxAlpha = max(fxAlpha, sunA * 0.55);
      float vigA = vigEdge * 0.14 * gradeStrength;
      fxAlpha = max(fxAlpha, vigA);
    } else if (gradeMode < 1.5) {
      // Strait of Hormuz sun-baked terracotta rim glow + dramatic gorge vignette
      float heatA = (topGrad * 0.11 + vigEdge * 0.08) * gradeStrength;
      fxRgb += vec3(1.0, 0.56, 0.22) * heatA;
      fxAlpha = max(fxAlpha, heatA * 0.65);
      fxAlpha = max(fxAlpha, vigEdge * 0.18 * gradeStrength);
    } else if (gradeMode < 2.5) {
      // Night Ops crisp cyan moonlight sheen + deep indigo vignette
      float moonA = topGrad * 0.10 * gradeStrength;
      fxRgb += vec3(0.28, 0.78, 1.0) * moonA;
      fxAlpha = max(fxAlpha, vigEdge * 0.24 * gradeStrength);
    }
  }

  // Mach / Afterburner radial speed-tunnel vignette + cyan/gold chromatic edge energy
  if (machWarp > 0.02) {
    float ang = atan(fromCenter.y, fromCenter.x);
    float rays = pow(0.5 + 0.5 * sin(ang * 28.0 + time * 14.0), 3.0);
    float streakMask = edge * edge * machWarp;
    float sA = streakMask * (0.14 + rays * 0.22);
    vec3 machCol = mix(vec3(0.22, 0.85, 1.0), vec3(1.0, 0.82, 0.28), rays * 0.5 + superGlow * 0.5);
    fxRgb += machCol * sA;
    fxAlpha = max(fxAlpha, clamp(streakMask * 0.24, 0.0, 0.42));
  }

  // Inverted Super State radial overdrive rim glow
  if (superGlow > 0.01) {
    float rimPulse = 0.78 + 0.22 * sin(time * 9.5);
    vec3 rimCol = mix(vec3(0.18, 0.82, 1.0), vec3(1.0, 0.78, 0.22), 0.5 + 0.5 * sin(time * 3.5 + screenUv.x * 4.0));
    float supA = edge * edge * superGlow * 0.36 * rimPulse;
    fxRgb += rimCol * supA;
    fxAlpha = max(fxAlpha, supA * 0.85);
  }

  // Crimson edge threat pulse (Hormuz SAM locks / wall strikes / low HP)
  if (dangerPulse > 0.005) {
    float threatBeat = 0.72 + 0.28 * sin(time * 14.0);
    float threatEdge = smoothstep(0.24, 0.86, length(fromCenter * vec2(aspect * 0.65, 1.0)));
    float threatMask = clamp(threatEdge * dangerPulse * threatBeat * 0.62, 0.0, 0.74);
    fxRgb = mix(fxRgb, vec3(0.95, 0.14, 0.20) * threatMask, threatMask);
    fxAlpha = max(fxAlpha, threatMask);
  }

  // Combine Pixi weapon/explosion premultiplied color with screen-space GPU atmospheric pass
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
        uShock0: { value: new Float32Array([0.5, 0.5, 0, 0]), type: 'vec4<f32>' },
        uShock1: { value: new Float32Array([0.5, 0.5, 0, 0]), type: 'vec4<f32>' },
        uShock2: { value: new Float32Array([0.5, 0.5, 0, 0]), type: 'vec4<f32>' }
      }
    }
  });
}
