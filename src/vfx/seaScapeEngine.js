/**
 * Coronado Cowboys — WebGL2 Procedural Sea-Scape Engine
 *
 * Shared GPU ocean renderer powering both Arcade Mode (Indian Ocean Zones 1-4,
 * Strait of Hormuz, Night Ops, Coronado, Pax River) and the Pit Boss Visual Theater.
 *
 * Features:
 * - C2-continuous quintic noise + organic counter-drifting ridged sea swells
 * - 3-angle rotated isotropic micro-wavelet specularity (zero diagonal grid artifacts)
 * - Realistic altitude specular attenuation (crisp on Hard Deck, velvet satin at Angels 20)
 * - Escalating sea states: Z1 Golden Hour Dusk -> Z2 Very Grey Overcast ->
 *   Z3 Dark Storm Breaking Whitecaps -> Z4 Vibrant Blood-Red Wind-Whipped Breaking Rollers
 * - Glowing Persian Gulf tropical turquoise for Hormuz & high-specularity dark moonlit Night Ops
 * - Smooth in-place uniform morphing (locked wind angle, zero coordinate sliding)
 * - Graceful `false` return if WebGL2 is unavailable so Canvas 2D fallback renders automatically
 */

export const LOCKED_WIND_ANGLE = -0.42;

export const OCEAN_THEATER_THEMES = Object.freeze(['ocean', 'hormuz', 'coronado', 'pax']);

export function isOceanTheaterTheme(theme) {
  return OCEAN_THEATER_THEMES.includes(theme || 'ocean');
}

export const SEA_SCAPE_PRESETS = Object.freeze({
  z1_dusk: Object.freeze({
    id: 'z1_dusk',
    label: 'Z1 GOLDEN HOUR DUSK',
    deep: [0.024, 0.056, 0.122],
    mid: [0.068, 0.138, 0.228],
    crest: [0.225, 0.305, 0.340],
    spec: [1.00, 0.74, 0.30],
    foam: [0.94, 0.89, 0.80],
    haze: [0.16, 0.14, 0.19],
    seaState: 0.42,
    foamAmt: 0.34,
    glintAmt: 0.98,
    hazeAmt: 0.18,
    whitecapAmt: 0.12,
    rollerAmt: 0.00
  }),
  z2_overcast: Object.freeze({
    id: 'z2_overcast',
    label: 'Z2 GREY OVERCAST',
    deep: [0.048, 0.058, 0.068],
    mid: [0.125, 0.142, 0.156],
    crest: [0.245, 0.265, 0.282],
    spec: [0.80, 0.84, 0.88],
    foam: [0.88, 0.91, 0.93],
    haze: [0.20, 0.22, 0.25],
    seaState: 0.60,
    foamAmt: 0.50,
    glintAmt: 0.68,
    hazeAmt: 0.30,
    whitecapAmt: 0.38,
    rollerAmt: 0.05
  }),
  z3_storm: Object.freeze({
    id: 'z3_storm',
    label: 'Z3 DARK STORM WHITECAPS',
    deep: [0.010, 0.022, 0.046],
    mid: [0.032, 0.066, 0.106],
    crest: [0.105, 0.185, 0.238],
    spec: [0.76, 0.86, 0.98],
    foam: [0.96, 0.99, 1.00],
    haze: [0.04, 0.07, 0.12],
    seaState: 0.80,
    foamAmt: 0.74,
    glintAmt: 0.64,
    hazeAmt: 0.24,
    whitecapAmt: 0.95,
    rollerAmt: 0.08
  }),
  z4_apex: Object.freeze({
    id: 'z4_apex',
    label: 'Z4 BLOOD RED ROLLERS',
    deep: [0.120, 0.005, 0.014],
    mid: [0.480, 0.018, 0.034],
    crest: [0.960, 0.065, 0.075],
    spec: [1.00, 0.52, 0.30],
    foam: [1.00, 0.94, 0.93],
    haze: [0.24, 0.015, 0.025],
    seaState: 0.92,
    foamAmt: 0.78,
    glintAmt: 0.95,
    hazeAmt: 0.14,
    whitecapAmt: 0.36,
    rollerAmt: 1.00
  }),
  hormuz: Object.freeze({
    id: 'hormuz',
    label: 'HORMUZ TROPICAL TURQUOISE',
    deep: [0.004, 0.225, 0.345],
    mid: [0.012, 0.640, 0.665],
    crest: [0.115, 0.980, 0.855],
    spec: [0.88, 1.00, 0.96],
    foam: [0.96, 1.00, 0.99],
    haze: [0.06, 0.44, 0.48],
    seaState: 0.38,
    foamAmt: 0.34,
    glintAmt: 0.90,
    hazeAmt: 0.10,
    whitecapAmt: 0.24,
    rollerAmt: 0.00
  }),
  night: Object.freeze({
    id: 'night',
    label: 'NIGHT OPS MOONLIT',
    deep: [0.002, 0.006, 0.020],
    mid: [0.009, 0.024, 0.058],
    crest: [0.038, 0.082, 0.145],
    spec: [0.84, 0.94, 1.00],
    foam: [0.64, 0.78, 0.92],
    haze: [0.008, 0.016, 0.038],
    seaState: 0.46,
    foamAmt: 0.34,
    glintAmt: 1.52,
    hazeAmt: 0.16,
    whitecapAmt: 0.22,
    rollerAmt: 0.00
  })
});

function clamp01(v) {
  return v < 0 ? 0 : (v > 1 ? 1 : v);
}

function smoothstep(e0, e1, x) {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function mix3(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t
  ];
}

function blendPresets(a, b, t) {
  const k = clamp01(t);
  if (k <= 0) return a;
  if (k >= 1) return b;
  return {
    id: k < 0.5 ? a.id : b.id,
    label: k < 0.5 ? a.label : b.label,
    deep: mix3(a.deep, b.deep, k),
    mid: mix3(a.mid, b.mid, k),
    crest: mix3(a.crest, b.crest, k),
    spec: mix3(a.spec, b.spec, k),
    foam: mix3(a.foam, b.foam, k),
    haze: mix3(a.haze, b.haze, k),
    seaState: a.seaState + (b.seaState - a.seaState) * k,
    foamAmt: a.foamAmt + (b.foamAmt - a.foamAmt) * k,
    glintAmt: a.glintAmt + (b.glintAmt - a.glintAmt) * k,
    hazeAmt: a.hazeAmt + (b.hazeAmt - a.hazeAmt) * k,
    whitecapAmt: a.whitecapAmt + (b.whitecapAmt - a.whitecapAmt) * k,
    rollerAmt: a.rollerAmt + (b.rollerAmt - a.rollerAmt) * k
  };
}

/**
 * Resolves the target ocean palette & sea-state parameters for any theater,
 * radial ring distance (NM), threat level, or Night Ops toggle.
 */
export function resolveSeaScapePreset({
  presetId = null,
  theme = 'ocean',
  distNM = null,
  threatLvl = 0,
  isNight = false,
  usesRingZones = true,
  windKnots = 18
} = {}) {
  let base;
  if (presetId && SEA_SCAPE_PRESETS[presetId]) {
    base = SEA_SCAPE_PRESETS[presetId];
  } else if (isNight) {
    base = SEA_SCAPE_PRESETS.night;
  } else if (theme === 'hormuz') {
    base = SEA_SCAPE_PRESETS.hormuz;
  } else if (usesRingZones && typeof distNM === 'number' && Number.isFinite(distNM)) {
    // Smooth radial progression across the 4 Indian Ocean rings (matches theaters.js: 16 / 36 / 76 NM)
    if (distNM < 13) {
      base = SEA_SCAPE_PRESETS.z1_dusk;
    } else if (distNM < 32) {
      base = blendPresets(SEA_SCAPE_PRESETS.z1_dusk, SEA_SCAPE_PRESETS.z2_overcast, smoothstep(13, 21, distNM));
    } else if (distNM < 68) {
      base = blendPresets(SEA_SCAPE_PRESETS.z2_overcast, SEA_SCAPE_PRESETS.z3_storm, smoothstep(32, 41, distNM));
    } else {
      base = blendPresets(SEA_SCAPE_PRESETS.z3_storm, SEA_SCAPE_PRESETS.z4_apex, smoothstep(68, 80, distNM));
    }
  } else {
    const lvl = Number(threatLvl) || 0;
    if (lvl >= 4) base = SEA_SCAPE_PRESETS.z4_apex;
    else if (lvl === 3) base = SEA_SCAPE_PRESETS.z3_storm;
    else if (lvl === 2) base = SEA_SCAPE_PRESETS.z2_overcast;
    else base = SEA_SCAPE_PRESETS.z1_dusk;
  }

  // Subtle live weather modulation from global wind knots (keeps base look faithful)
  const windDelta = Math.max(-0.06, Math.min(0.10, ((Number(windKnots) || 18) - 18) * 0.004));
  if (Math.abs(windDelta) < 0.001) return base;
  return {
    ...base,
    seaState: clamp01(base.seaState + windDelta),
    foamAmt: clamp01(base.foamAmt + windDelta * 0.8)
  };
}

const VERT_SRC = `#version 300 es
  in vec2 aPos;
  out vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 outColor;

  uniform vec2 uRes;
  uniform vec2 uCam;
  uniform float uViewWorldH;
  uniform float uWorldToSea;
  uniform float uTime;
  uniform float uSeaState;
  uniform float uFoamAmt;
  uniform float uGlintAmt;
  uniform float uAltBlend;
  uniform float uStyle;
  uniform float uWindAngle;
  uniform float uHazeAmt;
  uniform float uWhitecapAmt;
  uniform float uRollerAmt;
  uniform vec3 uDeep;
  uniform vec3 uMid;
  uniform vec3 uCrest;
  uniform vec3 uSpec;
  uniform vec3 uFoam;
  uniform vec3 uHaze;
  uniform vec2 uFlashPos;
  uniform float uFlashAmt;
  uniform vec3 uFlashCol;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  // C2-continuous quintic value noise (zero cell-boundary creases in surface normals)
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * vnoise(p);
      p = rot * p * 2.03 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  float fbm2(vec2 p) {
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    return 0.66 * vnoise(p) + 0.34 * vnoise(rot * p * 2.03 + vec2(17.1, 31.7));
  }

  // Organic C1-smooth ridged sea-swell field: wide troughs, glossy curved 3D ocean mounds
  float ridgedSea(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      float d = vnoise(p) * 2.0 - 1.0;
      float r = max(0.0, 1.0 - sqrt(d * d + 0.045));
      v += a * (r * r);
      p = rot * p * 1.92 + vec2(11.3, 27.9);
      a *= 0.48;
    }
    return v;
  }

  vec3 waveOctave(vec2 p, vec2 dir, float freq, float amp, float speed, float steep, float t) {
    float ph = dot(p, dir) * freq + t * speed;
    float s = sin(ph);
    float c = cos(ph);
    float u = 0.5 + 0.5 * s;
    float h = pow(u, steep) * amp;
    float dh = steep * pow(max(u, 0.001), steep - 1.0) * 0.5 * c * freq * amp;
    return vec3(h, dir.x * dh, dir.y * dh);
  }

  // Analytical curved wind-whipped breaking roller front for Zone 4 Outer Storms (fast 1x/pixel)
  // returns vec4(rollerH, dH_dwx, signedCrestOffset, rollerMask)
  vec4 evalBreakingRollers(vec2 wp, float t, float rollerAmt) {
    if (rollerAmt <= 0.005) return vec4(0.0, 0.0, 0.5, 0.0);
    float bend = (fbm2(wp * vec2(0.14, 0.22) + vec2(t * 0.05, -t * 0.04)) - 0.5) * 3.8;
    float ph = wp.x * 0.72 + bend - t * 1.15;
    float psi = ph + 0.44 * sin(ph);
    float s = sin(psi);
    float u = 0.5 + 0.5 * s;
    float setMask = smoothstep(0.40, 0.78, fbm2(wp * vec2(0.13, 0.21) + vec2(-t * 0.08, t * 0.04) + 6.4));
    float rollerMask = setMask * rollerAmt;
    float amp = 0.78 * rollerMask;
    float rollerH = pow(u, 2.4) * amp;
    float dpsi = 0.72 * (1.0 + 0.44 * cos(ph));
    float dH_dwx = 2.4 * pow(max(u, 0.001), 1.4) * (0.5 * cos(psi) * dpsi) * amp;
    float crestOff = fract(psi * 0.15915494 - 0.25 + 0.5) - 0.5;
    return vec4(rollerH, dH_dwx, crestOff, rollerMask);
  }

  float evalSeaHeight(vec2 p, float t, float sea) {
    float ca = cos(uWindAngle);
    float sa = sin(uWindAngle);
    mat2 wRot = mat2(ca, -sa, sa, ca);
    vec2 wp = wRot * p;

    vec2 warp = vec2(
      fbm(wp * 0.22 + vec2( t * 0.055, -t * 0.042)) - 0.5,
      fbm(wp * 0.22 + vec2(-t * 0.048,  t * 0.052) + 8.7) - 0.5
    ) * 2.25;

    vec2 pA = (wp + warp) * vec2(0.46, 0.64) + vec2( t * 0.14,  t * 0.09);
    vec2 pB = (mat2(0.72, -0.69, 0.69, 0.72) * (wp - warp * 0.7)) * vec2(0.58, 0.44) + vec2(-t * 0.11, t * 0.13) + 19.3;
    float swellA = ridgedSea(pA);
    float swellB = ridgedSea(pB);

    float packet = 0.62 + 0.38 * fbm(wp * 0.12 + vec2(t * 0.05, -t * 0.04) + 5.1);

    float ampScale = 0.72 + sea * 0.88;
    float h = (swellA * 0.62 + swellB * 0.54) * ampScale * packet;

    vec2 pw = p + warp * 1.45;
    h += waveOctave(pw, wRot * normalize(vec2( 0.94,  0.34)), 0.62, 0.10 * ampScale,  0.52, 1.85, t).x;
    h += waveOctave(pw, wRot * normalize(vec2(-0.35,  0.94)), 0.88, 0.08 * ampScale, -0.61, 1.80, t).x;
    h += waveOctave(pw, wRot * normalize(vec2(-0.78, -0.62)), 1.34, 0.06 * ampScale,  0.74, 1.70, t).x;

    float chopWeight = mix(1.0, 0.22, uAltBlend) * (0.42 + sea * 0.72);
    vec2 wpChop = wp + warp * 0.48;
    vec2 cUvA = wpChop * 2.15 + vec2( t * 0.36, -t * 0.22);
    vec2 cUvB = (mat2(0.82, -0.57, 0.57, 0.82) * wpChop) * 2.28 + vec2(-t * 0.28,  t * 0.33) + 23.1;
    float chop = 0.5 * (fbm(cUvA) + fbm(cUvB)) - 0.5;
    h += chop * 0.24 * chopWeight;

    return h;
  }

  vec3 evalOcean(vec2 p, float t, float sea) {
    float eps = mix(0.055, 0.115, uAltBlend);
    float hC = evalSeaHeight(p, t, sea);
    float hX = evalSeaHeight(p + vec2(eps, 0.0), t, sea);
    float hY = evalSeaHeight(p + vec2(0.0, eps), t, sea);
    return vec3(hC, (hX - hC) / eps, (hY - hC) / eps);
  }

  void main() {
    vec2 centered = (vUv - 0.5) * vec2(uRes.x / max(1.0, uRes.y), 1.0);
    // Exact 1:1 Canvas 2D World Space lock (vUv.y=1 is top -> -Y in Canvas 2D)
    vec2 worldP = vec2(centered.x, -centered.y) * (uViewWorldH * uWorldToSea) + uCam;

    float ca = cos(uWindAngle);
    float sa = sin(uWindAngle);
    vec2 windP = mat2(ca, -sa, sa, ca) * worldP;

    vec3 ocean = evalOcean(worldP, uTime, uSeaState);
    vec4 roll = evalBreakingRollers(windP, uTime, uRollerAmt);
    ocean.x += roll.x;
    ocean.y += roll.y * ca;
    ocean.z += roll.y * sa;
    float h = ocean.x;

    float slopeGain = mix(0.88, 0.44, uAltBlend);
    // Flip Y slope into screen-up lighting space so highlights face the upper sun horizon
    vec3 N = normalize(vec3(-ocean.y * slopeGain, ocean.z * slopeGain, 1.0));
    vec3 V = normalize(vec3(centered.x * -0.18, centered.y * -0.18, 1.0));

    vec3 L = normalize(vec3(-0.56, 0.46, 0.48));
    vec3 H = normalize(L + V);

    float ndl = clamp(dot(N, L), 0.0, 1.0);
    float ndh = max(dot(N, H), 0.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

    float crestT = clamp((h - 0.16) * 0.92, 0.0, 1.0);

    float shadeT = mix(crestT, floor(crestT * 5.0 + 0.35) / 5.0, uStyle * 0.68);
    float lightT = mix(ndl, floor(ndl * 4.0 + 0.25) / 4.0, uStyle * 0.55);

    // Broad oceanic current & tropical shoal color variation
    float currentPatch = fbm(worldP * 0.055 + vec2(3.1, -7.4));
    vec3 deepVar = mix(uDeep * 0.82, uDeep * 1.15 + uMid * 0.30, smoothstep(0.24, 0.76, currentPatch));

    vec3 col = mix(deepVar, uMid, smoothstep(0.08, 0.64, shadeT));
    float sss = pow(crestT, 1.85) * (0.46 + 0.54 * lightT) * mix(1.0, 0.74, uAltBlend);
    col = mix(col, uCrest, clamp(sss * 0.98 + lightT * 0.28, 0.0, 1.0));

    float catsPaw = smoothstep(0.28, 0.78, fbm(windP * vec2(0.18, 0.26) + vec2(uTime * 0.06, -uTime * 0.04)));

    // Altitude-aware specular attenuation (controlled crispness on Hard Deck for target readability, velvet satin at Angels 20)
    float altBroadFactor   = mix(0.68, 0.24, uAltBlend);
    float altTightFactor   = mix(0.56, 0.06, uAltBlend);
    float altSparkleFactor = mix(0.42, 0.015, uAltBlend);
    float altFresnelFactor = mix(0.76, 0.32, uAltBlend);

    vec3 skyRefl = mix(uCrest * 1.20, uSpec, 0.42);
    col = mix(col, skyRefl, clamp(fresnel * (0.34 + 0.20 * uGlintAmt) * altFresnelFactor, 0.0, 0.58));

    float horizonBias = smoothstep(-0.55, 0.75, -centered.x * 0.48 + centered.y * 0.58);
    float sunPath = (0.50 + 0.84 * horizonBias) * mix(0.66, 1.20, catsPaw);

    float specBroad = pow(ndh, mix(11.0, 6.0, uAltBlend)) * (0.44 * uGlintAmt) * sunPath * altBroadFactor;
    float specTight = pow(ndh, mix(52.0, 24.0, uStyle)) * (1.75 * uGlintAmt) * sunPath * altTightFactor;

    // 3-angle rotated isotropic micro-wavelet normals (zero diagonal specular grid lines)
    float microScale = mix(6.4, 3.8, uAltBlend);
    vec2 mBase = windP + N.xy * 0.32;
    vec2 mUvA = (mBase * microScale * 1.02) + vec2( uTime * 0.78, -uTime * 0.44);
    vec2 mUvB = (mat2(0.80, -0.60, 0.60, 0.80) * mBase * microScale * 1.13) + vec2(-uTime * 0.66,  uTime * 0.58) + 14.7;
    vec2 mUvC = (mat2(0.29, -0.96, 0.96, 0.29) * mBase * microScale * 0.94) + vec2( uTime * 0.34,  uTime * 0.72) + 31.2;
    float mA = vnoise(mUvA) - 0.5;
    float mB = vnoise(mUvB) - 0.5;
    float mC = vnoise(mUvC) - 0.5;
    vec3 Nmicro = normalize(N + vec3(mA * 0.66 + mB * 0.46 - mC * 0.42, mB * 0.66 - mA * 0.42 + mC * 0.48, 0.0) * (0.72 + 0.32 * uSeaState));
    float ndhMicro = max(dot(Nmicro, H), 0.0);
    float glitterRaw = pow(ndhMicro, mix(78.0, 42.0, uStyle)) * (0.42 + 0.78 * crestT);
    float specSparkle = smoothstep(0.18, 0.76, glitterRaw) * (2.15 * uGlintAmt) * sunPath * altSparkleFactor;
    float specPinpoint = pow(ndhMicro, 180.0) * (3.0 * uGlintAmt) * sunPath * altSparkleFactor;

    vec3 specBright = mix(uSpec, vec3(1.0, 0.98, 0.94), 0.45);
    col += uSpec * (specBroad + specTight * 0.82) + specBright * (specSparkle * 0.62 + specPinpoint);

    // Apply broad maritime cloud shadows to the water surface FIRST so breaking whitecaps stay bright
    float cloudShadow = fbm(worldP * 0.09 + vec2(uTime * 0.026, -uTime * 0.016));
    float shadowFactor = smoothstep(0.32, 0.72, cloudShadow);
    col *= mix(mix(0.74, 0.64, uAltBlend), 1.08, shadowFactor);

    // ---- FOAM SYSTEM: WINDROWS + Z3 BREAKING WHITECAPS + Z4 WIND-WHIPPED ROLLERS ----
    float froth = fbm(windP * 4.4 + vec2(-uTime * 0.24, uTime * 0.14));
    float fineLace = fbm(windP * 9.8 + vec2(-uTime * 0.52, -uTime * 0.16));
    float foamWeb = smoothstep(0.46, 0.78, 1.0 - abs(fineLace * 2.0 - 1.0));

    // 1. Wind-aligned Langmuir windrows
    float rowNoise = fbm(vec2(windP.x * 0.14 - uTime * 0.03, windP.y * 1.18 + sin(windP.x * 0.20) * 0.80));
    float windrow = smoothstep(0.62, 0.86, rowNoise) * (0.28 + 0.34 * uSeaState) * uFoamAmt * mix(1.0, 0.64, uAltBlend);
    windrow *= smoothstep(0.34, 0.78, froth);

    // 2. Z3 Storm Breaking Whitecaps
    float slopeMag = length(ocean.yz);
    float peakTrigger = crestT * 0.80 + slopeMag * 0.36;
    float wcBase = smoothstep(0.84 - uWhitecapAmt * 0.16, 1.22 - uWhitecapAmt * 0.12, peakTrigger);
    float wcBreakup = smoothstep(0.24, 0.78, froth * 0.62 + fineLace * 0.50);
    float wcCrown = wcBase * wcBreakup * (0.78 + 0.52 * foamWeb) * uWhitecapAmt * uFoamAmt;
    float wcLace = smoothstep(0.68 - uWhitecapAmt * 0.14, 1.04, peakTrigger) * foamWeb * froth * 0.58 * uWhitecapAmt * uFoamAmt;
    float whitecaps = clamp(wcCrown * 1.25 + wcLace, 0.0, 0.94) * mix(1.0, 0.56, uAltBlend);

    // 3. Z4 Wind-Whipped Breaking Rollers: frothy curling crest + lacy backwash + billowing gale spindrift
    float rollerLip = 0.0;
    float rollerLace = 0.0;
    float spindrift = 0.0;
    if (uRollerAmt > 0.01) {
      float rollerMask = roll.w;
      float cOff = roll.z + (froth - 0.5) * 0.052 + (fineLace - 0.5) * 0.022;
      float lipBand = exp(-pow(cOff / 0.036, 2.0));
      rollerLip = lipBand * smoothstep(0.18, 0.72, froth * 0.70 + fineLace * 0.48) * (0.78 + 0.42 * foamWeb) * rollerMask * uFoamAmt * 1.12;
      float backZone = smoothstep(-0.19, -0.02, cOff) * (1.0 - smoothstep(-0.01, 0.03, cOff));
      rollerLace = backZone * (foamWeb * foamWeb) * smoothstep(0.28, 0.76, froth) * rollerMask * uFoamAmt * 0.90;
      float sprayZone = smoothstep(-0.01, 0.03, cOff) * pow(1.0 - smoothstep(0.03, 0.24, cOff), 1.45);
      float gustWarp = (fbm2(windP * vec2(0.45, 0.95) + vec2(-uTime * 0.85, uTime * 0.25)) - 0.5) * 2.4;
      float streakA = fbm2(vec2(windP.x * 0.75 - uTime * 1.85, windP.y * 3.1 + gustWarp));
      float streakB = fbm2(vec2(windP.x * 1.35 - uTime * 2.45, windP.y * 5.2 - gustWarp * 0.6) + 17.3);
      float mist = smoothstep(0.32, 0.82, streakA * 0.62 + streakB * 0.48) * (0.45 + 0.55 * froth);
      spindrift = sprayZone * mist * rollerMask * uFoamAmt * 0.95;

      rollerLip *= mix(1.0, 0.66, uAltBlend);
      rollerLace *= mix(1.0, 0.50, uAltBlend);
      spindrift *= mix(1.0, 0.45, uAltBlend);
    }

    float foamShade = mix(0.84, 1.10, shadowFactor);
    vec3 lacedCol = mix(uCrest * 1.15, uFoam * 1.18, 0.76) * foamShade;
    col = mix(col, lacedCol, clamp(windrow * 0.50 + rollerLace * 0.78, 0.0, 0.76));

    vec3 crispSurf = mix(uFoam, vec3(1.0, 0.99, 0.98), 0.55) * mix(1.05, 1.42, shadowFactor);
    col = mix(col, crispSurf, clamp(whitecaps * 0.86 + rollerLip * 0.92, 0.0, 0.92));
    col += mix(crispSurf, uSpec * 1.2, 0.20) * spindrift * 0.88;

    // Localized 3D Storm Lightning point-light illumination off real wave normals & breaking surf
    if (uFlashAmt > 0.002) {
      vec2 dFlash = uFlashPos - centered;
      float dist2 = dot(dFlash, dFlash);
      float localFalloff = exp(-dist2 * 2.15);
      float skyFill = exp(-dist2 * 0.42) * 0.22;
      vec3 Lf = normalize(vec3(dFlash, 0.46));
      vec3 Hf = normalize(Lf + V);
      float ndlF = clamp(dot(N, Lf), 0.0, 1.0);
      float ndhF = max(dot(N, Hf), 0.0);
      float ndhMicroF = max(dot(Nmicro, Hf), 0.0);
      float specF = pow(ndhF, 26.0) * 1.45 + pow(ndhMicroF, 88.0) * 2.25 * mix(1.0, 0.14, uAltBlend);
      float surfBoost = 1.0 + (whitecaps + rollerLip) * 1.05;
      vec3 boltLight = uFlashCol * uFlashAmt * (localFalloff * (0.48 * ndlF * surfBoost + specF) + skyFill * (0.30 + 0.55 * crestT));
      col += boltLight;
    }

    float edgeVig = smoothstep(0.30, 1.20, length(centered));
    col = mix(col, uHaze, clamp(uHazeAmt * 0.34 + uAltBlend * 0.28 + edgeVig * 0.10, 0.0, 0.54));
    col = col / (col + vec3(0.85)) * 1.52;

    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

function lerp3(cur, tgt, a) {
  cur[0] += (tgt[0] - cur[0]) * a;
  cur[1] += (tgt[1] - cur[1]) * a;
  cur[2] += (tgt[2] - cur[2]) * a;
}

export function createSeaScapeEngine({
  renderScale = 0.72,
  maxWidth = 1152,
  maxHeight = 648,
  worldToSea = 0.020
} = {}) {
  let canvas = null;
  let gl = null;
  let prog = null;
  let uniforms = null;
  let ready = false;
  let failed = false;
  let lastRenderTime = -1;
  let initializedPreset = false;

  const init = SEA_SCAPE_PRESETS.z1_dusk;
  const smooth = {
    deep: init.deep.slice(),
    mid: init.mid.slice(),
    crest: init.crest.slice(),
    spec: init.spec.slice(),
    foam: init.foam.slice(),
    haze: init.haze.slice(),
    seaState: init.seaState,
    foamAmt: init.foamAmt,
    glintAmt: init.glintAmt,
    hazeAmt: init.hazeAmt,
    whitecapAmt: init.whitecapAmt,
    rollerAmt: init.rollerAmt,
    altBlend: 0
  };

  function compileShader(context, type, src) {
    const s = context.createShader(type);
    if (!s) return null;
    context.shaderSource(s, src);
    context.compileShader(s);
    if (!context.getShaderParameter(s, context.COMPILE_STATUS)) {
      console.warn('[SeaScapeEngine] Shader compile error:', context.getShaderInfoLog(s));
      context.deleteShader(s);
      return null;
    }
    return s;
  }

  function ensureInitialized() {
    if (ready) return true;
    if (failed) return false;
    if (typeof document === 'undefined') {
      failed = true;
      return false;
    }
    try {
      canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 360;
      gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance'
      });
      if (!gl) {
        failed = true;
        return false;
      }

      canvas.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
        ready = false;
      }, false);
      canvas.addEventListener('webglcontextrestored', () => {
        ready = false;
        failed = false;
      }, false);

      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) {
        failed = true;
        return false;
      }

      prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.warn('[SeaScapeEngine] Program link error:', gl.getProgramInfoLog(prog));
        failed = true;
        return false;
      }

      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      uniforms = {};
      [
        'uRes', 'uCam', 'uViewWorldH', 'uWorldToSea', 'uTime',
        'uSeaState', 'uFoamAmt', 'uGlintAmt', 'uAltBlend', 'uStyle',
        'uWindAngle', 'uHazeAmt', 'uWhitecapAmt', 'uRollerAmt',
        'uDeep', 'uMid', 'uCrest', 'uSpec', 'uFoam', 'uHaze',
        'uFlashPos', 'uFlashAmt', 'uFlashCol'
      ].forEach((name) => {
        uniforms[name] = gl.getUniformLocation(prog, name);
      });

      ready = true;
      return true;
    } catch (err) {
      console.warn('[SeaScapeEngine] WebGL2 init unavailable, using Canvas 2D fallback:', err);
      failed = true;
      return false;
    }
  }

  function snapToPreset(p, altTarget) {
    smooth.deep = p.deep.slice();
    smooth.mid = p.mid.slice();
    smooth.crest = p.crest.slice();
    smooth.spec = p.spec.slice();
    smooth.foam = p.foam.slice();
    smooth.haze = p.haze.slice();
    smooth.seaState = p.seaState;
    smooth.foamAmt = p.foamAmt;
    smooth.glintAmt = p.glintAmt;
    smooth.hazeAmt = p.hazeAmt;
    smooth.whitecapAmt = p.whitecapAmt;
    smooth.rollerAmt = p.rollerAmt;
    smooth.altBlend = altTarget;
    initializedPreset = true;
  }

  /**
   * Renders the procedural WebGL2 ocean and blits it into the target Canvas 2D context
   * covering `[0, 0, drawW, drawH]`. Returns `true` when rendered by WebGL2, or `false`
   * if WebGL2 is unavailable (caller should run Canvas 2D fallback).
   */
  function renderToCanvas2D(ctx, drawW, drawH, {
    pixelW = 0,
    pixelH = 0,
    camX = 0,
    camY = 0,
    viewWorldH = drawH,
    time = 0,
    dt = null,
    theme = 'ocean',
    presetId = null,
    distNM = null,
    threatLvl = 0,
    isNight = false,
    usesRingZones = true,
    altBlend = 0,
    style = 0,
    windKnots = 18,
    steamOffX = 0,
    steamOffY = 0,
    seaScaleMult = 1.0,
    flashPos = null,
    flashAmt = 0,
    flashCol = null,
    snap = false
  } = {}) {
    if (!ctx || drawW <= 0 || drawH <= 0) return false;
    if (!ensureInitialized() || !gl || gl.isContextLost()) return false;

    const srcW = pixelW > 0 ? pixelW : drawW;
    const srcH = pixelH > 0 ? pixelH : drawH;
    const aspect = srcW / Math.max(1, srcH);
    let targetW = Math.max(256, Math.round(srcW * renderScale));
    let targetH = Math.max(144, Math.round(srcH * renderScale));
    if (targetW > maxWidth) {
      targetW = maxWidth;
      targetH = Math.max(144, Math.round(targetW / aspect));
    }
    if (targetH > maxHeight) {
      targetH = maxHeight;
      targetW = Math.max(256, Math.round(targetH * aspect));
    }
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      gl.viewport(0, 0, targetW, targetH);
    }

    const target = resolveSeaScapePreset({
      presetId,
      theme,
      distNM,
      threatLvl,
      isNight,
      usesRingZones,
      windKnots
    });
    const altTgt = clamp01(Number(altBlend) || 0);

    let stepDt = dt;
    if (typeof stepDt !== 'number' || !Number.isFinite(stepDt)) {
      stepDt = lastRenderTime >= 0 ? Math.min(0.08, Math.max(0.001, time - lastRenderTime)) : 0.016;
    } else {
      stepDt = Math.min(0.08, Math.max(0.001, stepDt));
    }
    lastRenderTime = time;

    if (!initializedPreset || snap) {
      snapToPreset(target, altTgt);
    } else {
      const k = Math.min(1, stepDt * 4.2);
      lerp3(smooth.deep, target.deep, k);
      lerp3(smooth.mid, target.mid, k);
      lerp3(smooth.crest, target.crest, k);
      lerp3(smooth.spec, target.spec, k);
      lerp3(smooth.foam, target.foam, k);
      lerp3(smooth.haze, target.haze, k);
      smooth.seaState += (target.seaState - smooth.seaState) * k;
      smooth.foamAmt += (target.foamAmt - smooth.foamAmt) * k;
      smooth.glintAmt += (target.glintAmt - smooth.glintAmt) * k;
      smooth.hazeAmt += (target.hazeAmt - smooth.hazeAmt) * k;
      smooth.whitecapAmt += (target.whitecapAmt - smooth.whitecapAmt) * k;
      smooth.rollerAmt += (target.rollerAmt - smooth.rollerAmt) * k;
      smooth.altBlend += (altTgt - smooth.altBlend) * Math.min(1, stepDt * 4.5);
    }

    const effScale = worldToSea * Math.max(0.35, Number(seaScaleMult) || 1.0);
    // Subtract steam offset so carrier headway streams the ocean smoothly past the hull
    const seaCamX = (camX - steamOffX) * effScale;
    const seaCamY = (camY - steamOffY) * effScale;

    gl.useProgram(prog);
    gl.uniform2f(uniforms.uRes, targetW, targetH);
    gl.uniform2f(uniforms.uCam, seaCamX, seaCamY);
    gl.uniform1f(uniforms.uViewWorldH, Math.max(100, Number(viewWorldH) || drawH));
    gl.uniform1f(uniforms.uWorldToSea, effScale);
    gl.uniform1f(uniforms.uTime, time);
    gl.uniform1f(uniforms.uSeaState, smooth.seaState);
    gl.uniform1f(uniforms.uFoamAmt, smooth.foamAmt);
    gl.uniform1f(uniforms.uGlintAmt, smooth.glintAmt);
    gl.uniform1f(uniforms.uAltBlend, smooth.altBlend);
    gl.uniform1f(uniforms.uStyle, clamp01(Number(style) || 0));
    gl.uniform1f(uniforms.uWindAngle, LOCKED_WIND_ANGLE);
    gl.uniform1f(uniforms.uHazeAmt, smooth.hazeAmt);
    gl.uniform1f(uniforms.uWhitecapAmt, smooth.whitecapAmt);
    gl.uniform1f(uniforms.uRollerAmt, smooth.rollerAmt);
    gl.uniform3fv(uniforms.uDeep, smooth.deep);
    gl.uniform3fv(uniforms.uMid, smooth.mid);
    gl.uniform3fv(uniforms.uCrest, smooth.crest);
    gl.uniform3fv(uniforms.uSpec, smooth.spec);
    gl.uniform3fv(uniforms.uFoam, smooth.foam);
    gl.uniform3fv(uniforms.uHaze, smooth.haze);
    const fx = flashPos && flashPos.length >= 2 ? flashPos[0] : 0;
    const fy = flashPos && flashPos.length >= 2 ? flashPos[1] : 0;
    const fAmt = Number(flashAmt) > 0 ? Number(flashAmt) : 0;
    const fCol = flashCol && flashCol.length >= 3 ? flashCol : [0.72, 0.90, 1.00];
    gl.uniform2f(uniforms.uFlashPos, fx, fy);
    gl.uniform1f(uniforms.uFlashAmt, fAmt);
    gl.uniform3fv(uniforms.uFlashCol, fCol);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(canvas, 0, 0, drawW, drawH);
    ctx.imageSmoothingEnabled = prevSmooth;
    return true;
  }

  function resetSmoothing() {
    initializedPreset = false;
    lastRenderTime = -1;
  }

  function isAvailable() {
    return ensureInitialized();
  }

  return {
    renderToCanvas2D,
    resetSmoothing,
    isAvailable
  };
}

const _sharedEngines = new Map();

export function getSharedSeaScapeEngine(key = 'default', opts = {}) {
  if (!_sharedEngines.has(key)) {
    _sharedEngines.set(key, createSeaScapeEngine(opts));
  }
  return _sharedEngines.get(key);
}
