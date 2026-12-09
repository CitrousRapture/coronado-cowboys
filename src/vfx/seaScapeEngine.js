/**
 * Coronado Cowboys: WebGL2 True-Scale 3-Cascade Procedural Sea-Scape Engine
 *
 * Shared GPU ocean renderer powering both Arcade Mode (Indian Ocean Zones 1-4,
 * Strait of Hormuz, Night Ops, Coronado, Pax River) and the Pit Boss Visual Theater.
 *
 * Architecture (Mode 1: True-Scale 3-Cascade Pacific Ocean + Optical Subsurface Scattering):
 * - Calibrated to 1:1 USS Enterprise (CVN-65 = 1260 px = 342.3 m -> 3.681 px/m):
 *   * Cascade 1: Broad, silky ~480px (130m) open-ocean groundswells
 *   * Cascade 2: Smooth ~115px (31m) directional wind-waves
 *   * Cascade 3: Delicate ~20px glassy capillary sheen (zero crinkly noise)
 * - Parallel Langmuir windrow foam streaks for authentic aerial altitude scale
 * - Optical Subsurface Scattering (SSS): backlit translucent emerald/cerulean/crimson wave bellies,
 *   Hormuz shallow sandbar Beer-Lambert absorption, refracted Voronoi seabed caustics,
 *   and aerated turquoise micro-bubble ship wake highways
 * - Bi-directional GPU Ship -> Water interaction for up to 8 vessels (19.5deg Kelvin V-wakes,
 *   long aerated stern prop-wash tracks, roll-reactive waterline foam collars, cutwater bow surge)
 * - Localized 3D Storm Lightning illumination & Zone 4 breaking roller walls with spindrift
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
    deep: [0.020, 0.048, 0.112],
    mid: [0.056, 0.122, 0.210],
    crest: [0.185, 0.275, 0.322],
    sssCol: [0.16, 0.54, 0.60],
    shoalCol: [0.06, 0.22, 0.34],
    spec: [1.00, 0.74, 0.30],
    foam: [0.95, 0.90, 0.82],
    haze: [0.16, 0.14, 0.19],
    seaState: 0.44,
    foamAmt: 0.42,
    glintAmt: 0.98,
    hazeAmt: 0.16,
    whitecapAmt: 0.16,
    rollerAmt: 0.00,
    sssAmt: 0.44,
    shoalAmt: 0.00,
    causticAmt: 0.00
  }),
  z2_overcast: Object.freeze({
    id: 'z2_overcast',
    label: 'Z2 GREY OVERCAST',
    deep: [0.046, 0.056, 0.068],
    mid: [0.122, 0.138, 0.154],
    crest: [0.240, 0.262, 0.280],
    sssCol: [0.22, 0.38, 0.44],
    shoalCol: [0.06, 0.10, 0.14],
    spec: [0.80, 0.84, 0.88],
    foam: [0.88, 0.91, 0.93],
    haze: [0.20, 0.22, 0.25],
    seaState: 0.60,
    foamAmt: 0.54,
    glintAmt: 0.68,
    hazeAmt: 0.28,
    whitecapAmt: 0.42,
    rollerAmt: 0.05,
    sssAmt: 0.34,
    shoalAmt: 0.00,
    causticAmt: 0.00
  }),
  z3_storm: Object.freeze({
    id: 'z3_storm',
    label: 'Z3 DARK STORM WHITECAPS',
    deep: [0.010, 0.022, 0.046],
    mid: [0.030, 0.064, 0.102],
    crest: [0.102, 0.180, 0.232],
    sssCol: [0.12, 0.50, 0.52],
    shoalCol: [0.03, 0.10, 0.14],
    spec: [0.76, 0.86, 0.98],
    foam: [0.96, 0.99, 1.00],
    haze: [0.04, 0.07, 0.12],
    seaState: 0.80,
    foamAmt: 0.76,
    glintAmt: 0.66,
    hazeAmt: 0.22,
    whitecapAmt: 0.95,
    rollerAmt: 0.10,
    sssAmt: 0.60,
    shoalAmt: 0.00,
    causticAmt: 0.00
  }),
  z4_apex: Object.freeze({
    id: 'z4_apex',
    label: 'Z4 BLOOD RED ROLLERS',
    deep: [0.115, 0.005, 0.014],
    mid: [0.440, 0.016, 0.032],
    crest: [0.940, 0.062, 0.072],
    sssCol: [1.00, 0.28, 0.14],
    shoalCol: [0.42, 0.02, 0.04],
    spec: [1.00, 0.52, 0.30],
    foam: [1.00, 0.94, 0.93],
    haze: [0.24, 0.015, 0.025],
    seaState: 0.92,
    foamAmt: 0.80,
    glintAmt: 0.95,
    hazeAmt: 0.14,
    whitecapAmt: 0.40,
    rollerAmt: 1.00,
    sssAmt: 0.96,
    shoalAmt: 0.00,
    causticAmt: 0.00
  }),
  hormuz: Object.freeze({
    id: 'hormuz',
    label: 'HORMUZ TROPICAL TURQUOISE',
    deep: [0.006, 0.195, 0.315],
    mid: [0.014, 0.615, 0.640],
    crest: [0.110, 0.960, 0.845],
    sssCol: [0.10, 0.96, 0.84],
    shoalCol: [0.14, 0.88, 0.76],
    spec: [0.96, 0.99, 0.88],
    foam: [0.96, 1.00, 0.99],
    haze: [0.10, 0.44, 0.48],
    seaState: 0.40,
    foamAmt: 0.40,
    glintAmt: 0.96,
    hazeAmt: 0.10,
    whitecapAmt: 0.24,
    rollerAmt: 0.00,
    sssAmt: 1.15,
    shoalAmt: 0.92,
    causticAmt: 1.00
  }),
  night: Object.freeze({
    id: 'night',
    label: 'NIGHT OPS MOONLIT',
    deep: [0.002, 0.007, 0.022],
    mid: [0.009, 0.024, 0.058],
    crest: [0.036, 0.078, 0.140],
    sssCol: [0.10, 0.44, 0.68],
    shoalCol: [0.02, 0.12, 0.20],
    spec: [0.84, 0.94, 1.00],
    foam: [0.68, 0.82, 0.95],
    haze: [0.008, 0.016, 0.038],
    seaState: 0.46,
    foamAmt: 0.38,
    glintAmt: 1.48,
    hazeAmt: 0.15,
    whitecapAmt: 0.24,
    rollerAmt: 0.00,
    sssAmt: 0.42,
    shoalAmt: 0.10,
    causticAmt: 0.00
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
    sssCol: mix3(a.sssCol, b.sssCol, k),
    shoalCol: mix3(a.shoalCol, b.shoalCol, k),
    spec: mix3(a.spec, b.spec, k),
    foam: mix3(a.foam, b.foam, k),
    haze: mix3(a.haze, b.haze, k),
    seaState: a.seaState + (b.seaState - a.seaState) * k,
    foamAmt: a.foamAmt + (b.foamAmt - a.foamAmt) * k,
    glintAmt: a.glintAmt + (b.glintAmt - a.glintAmt) * k,
    hazeAmt: a.hazeAmt + (b.hazeAmt - a.hazeAmt) * k,
    whitecapAmt: a.whitecapAmt + (b.whitecapAmt - a.whitecapAmt) * k,
    rollerAmt: a.rollerAmt + (b.rollerAmt - a.rollerAmt) * k,
    sssAmt: a.sssAmt + (b.sssAmt - a.sssAmt) * k,
    shoalAmt: a.shoalAmt + (b.shoalAmt - a.shoalAmt) * k,
    causticAmt: a.causticAmt + (b.causticAmt - a.causticAmt) * k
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
  uniform vec2 uCamWorld;
  uniform vec2 uSteamOff;
  uniform float uViewWorldH;
  uniform float uWaveScale;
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
  uniform float uSssAmt;
  uniform float uShoalAmt;
  uniform float uCausticAmt;
  uniform vec3 uDeep;
  uniform vec3 uMid;
  uniform vec3 uCrest;
  uniform vec3 uSssCol;
  uniform vec3 uShoalCol;
  uniform vec3 uSpec;
  uniform vec3 uFoam;
  uniform vec3 uHaze;
  uniform vec2 uFlashPos;
  uniform float uFlashAmt;
  uniform vec3 uFlashCol;
  uniform float uWakeGain;
  uniform float uShipCount;
  uniform vec4 uShipA[8];
  uniform vec4 uShipB[8];

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  vec2 hash22(vec2 p) {
    float n = hash21(p);
    return vec2(n, hash21(p + n + 19.19));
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

  float fbm2(vec2 p) {
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    return 0.65 * vnoise(p) + 0.35 * vnoise(rot * p * 2.04 + vec2(13.7, 29.1));
  }

  float fbm3(vec2 p) {
    float v = 0.0;
    float a = 0.54;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      v += a * vnoise(p);
      p = rot * p * 2.03 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  // 2-octave smooth directional wind-wave ridge (eliminates spotted aliasing when zoomed out over CVN-65)
  float ridged2(vec2 p) {
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    float d0 = vnoise(p) * 2.0 - 1.0;
    float r0 = max(0.0, 1.0 - sqrt(d0 * d0 + 0.045));
    vec2 p1 = rot * p * 1.92 + vec2(11.3, 27.9);
    float d1 = vnoise(p1) * 2.0 - 1.0;
    float r1 = max(0.0, 1.0 - sqrt(d1 * d1 + 0.045));
    return 0.64 * (r0 * r0) + 0.36 * (r1 * r1);
  }

  // Organic C1-smooth ridged sea-swell field: wide troughs, glossy curved 3D ocean mounds
  float ridged3(vec2 p) {
    float v = 0.0;
    float a = 0.54;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      float d = vnoise(p) * 2.0 - 1.0;
      float r = max(0.0, 1.0 - sqrt(d * d + 0.045));
      v += a * (r * r);
      p = rot * p * 1.92 + vec2(11.3, 27.9);
      a *= 0.48;
    }
    return v;
  }

  // Refracted Voronoi seabed caustic light web (activated on shallow tropical shelves like Hormuz)
  float voronoiCaustic(vec2 p) {
    vec2 n = floor(p);
    vec2 f = fract(p);
    float md1 = 8.0;
    float md2 = 8.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 o = hash22(n + g);
        o = 0.5 + 0.42 * sin(uTime * 1.25 + 6.2831 * o);
        vec2 r = g + o - f;
        float d = dot(r, r);
        if (d < md1) { md2 = md1; md1 = d; }
        else if (d < md2) { md2 = d; }
      }
    }
    float edge = sqrt(md2) - sqrt(md1);
    return smoothstep(0.26, 0.02, edge);
  }

  // Analytical curved wind-whipped breaking roller front for Zone 4 Outer Storms (scaled to ~540px!)
  // returns vec4(rollerH, dH_dwx, signedCrestOffset, rollerMask)
  vec4 evalBreakingRollers(vec2 wpPx, float t, float rollerAmt) {
    if (rollerAmt <= 0.005) return vec4(0.0, 0.0, 0.5, 0.0);
    float bend = (fbm2(wpPx * vec2(0.0016, 0.0022) + vec2(t * 0.028, -t * 0.020)) - 0.5) * 2.9;
    float ph = wpPx.x * 0.0108 + bend - t * 0.95;
    float psi = ph + 0.42 * sin(ph);
    float s = sin(psi);
    float u = 0.5 + 0.5 * s;
    float setMask = smoothstep(0.36, 0.74, fbm2(wpPx * vec2(0.0014, 0.0020) + vec2(-t * 0.04, t * 0.02) + 6.4));
    float rollerMask = setMask * rollerAmt;
    float amp = 0.92 * rollerMask;
    float rollerH = pow(u, 2.3) * amp;
    float dpsi = 0.0108 * (1.0 + 0.42 * cos(ph));
    float dH_dwx = 2.3 * pow(max(u, 0.001), 1.3) * (0.5 * cos(psi) * dpsi) * amp;
    float crestOff = fract(psi * 0.15915494 - 0.25 + 0.5) - 0.5;
    return vec4(rollerH, dH_dwx, crestOff, rollerMask);
  }

  // True-Scale 3-Cascade Pacific Ocean calibrated to CVN-65 = 1260 px (3.681 px/m)
  // Takes precomputed low-frequency mWarp & packet so finite-difference taps stay 30% faster!
  vec2 evalTrueScaleHeight(vec2 wp, vec2 mWarp, float packet, float t, float sea, float effAlt, float closeBoost) {
    // CASCADE 1: Broad, silky open-ocean groundswells (~480px = 130m crest-to-crest)
    vec2 macroUv = wp * 0.00205;
    float swellA = ridged3((macroUv + mWarp) * vec2(0.76, 1.24) + vec2( t * 0.075,  t * 0.036));
    float swellB = ridged3((mat2(0.76, -0.65, 0.65, 0.76) * (macroUv - mWarp * 0.48)) * vec2(0.88, 0.68) + vec2(-t * 0.055, t * 0.068) + 14.2);
    float amp = 0.85 + sea * 0.85;
    float macroH = (swellA * 0.68 + swellB * 0.44) * amp * packet;

    // CASCADE 2: Smooth 2-octave directional wind-waves (~115px = 31m)
    vec2 midUv = wp * 0.0085 + mWarp * 0.85;
    float midA = ridged2(midUv * vec2(0.85, 1.28) + vec2( t * 0.20, -t * 0.12));
    float midWeight = mix(0.22, 0.10, effAlt) * (0.48 + sea * 0.52);
    float midH = midA * midWeight;

    // CASCADE 3: Delicate glassy capillary sheen (~20px) — gently crisp at Hard Deck, silky at overview
    vec2 fineUv = wp * 0.036;
    float fineA = fbm2(fineUv * vec2(1.05, 1.38) + vec2( t * 0.48, -t * 0.28));
    float fineWeight = mix(0.038 + closeBoost * 0.018, 0.012, effAlt) * (0.45 + sea * 0.55) * (1.0 - uStyle * 0.65);
    float fineH = (fineA - 0.5) * fineWeight;

    float totalH = macroH + midH + fineH;
    float crestThin = clamp(macroH * 0.68 + midH * 0.95 - 0.28, 0.0, 1.0);
    return vec2(totalH, crestThin);
  }

  // GPU SHIP -> WATER INTERACTION: 3D-lit 19.5deg Kelvin V-wakes, aerated turquoise stern highways & waterline foam collars
  void evalShipsWater(vec2 worldPx, float froth, float fineLace, out float outH, out vec2 outGrad, out float outFoam, out float outSlick) {
    outH = 0.0;
    outGrad = vec2(0.0);
    outFoam = 0.0;
    outSlick = 0.0;
    if (uWakeGain <= 0.01 || uShipCount < 0.5) return;

    int count = int(uShipCount + 0.5);
    for (int i = 0; i < 8; i++) {
      if (i >= count) break;
      vec4 a = uShipA[i];
      vec4 b = uShipB[i];
      vec2 rel = worldPx - a.xy;
      float ch = cos(a.z);
      float sh = sin(a.z);
      float fwd = rel.x * ch + rel.y * sh;
      float lat = -rel.x * sh + rel.y * ch;
      float hLen = a.w;
      float hBeam = b.x;
      float spd = b.y;
      float rollN = b.z;
      float bowSlam = b.w;

      float aft = -fwd + hLen * 0.88;
      float maxWake = hLen * (2.6 + spd * 8.2);
      float maxLat = hBeam * 2.2 + max(0.0, aft) * 0.52 + 48.0;
      if (aft < -hLen * 0.65 || aft > maxWake || abs(lat) > maxLat) continue;

      // 1. Tapered hull waterline foam collar (thickens on down-rolling beam)
      float yNorm = fwd / max(1.0, hLen);
      float localBeam = hBeam * max(0.12, smoothstep(1.04, 0.34, yNorm) * smoothstep(-1.05, -0.78, yNorm));
      float hullSdf = abs(lat) - localBeam;
      float inLen = smoothstep(-1.06, -0.92, yNorm) * (1.0 - smoothstep(0.92, 1.06, yNorm));
      float rollSide = clamp(1.0 + sign(lat) * rollN * 0.85, 0.50, 1.90);
      float collarW = (4.5 + hBeam * 0.11 + spd * 4.5) * rollSide;
      float collar = exp(-pow(max(0.0, hullSdf) / max(3.0, collarW), 1.75)) * step(-hBeam * 0.22, hullSdf) * inLen;
      float collarNoise = smoothstep(0.24, 0.76, froth * 0.45 + fineLace * 0.72);
      outFoam = max(outFoam, collar * collarNoise * (0.48 + 0.55 * spd) * uWakeGain);

      // 2. Dynamic bow-wave & bow-slam foam surge at the cutwater
      float bowDist = length(vec2(lat * 1.25, (fwd - hLen * 0.94) * 1.0));
      float bowArc = exp(-pow(bowDist / max(8.0, hBeam * (0.52 + bowSlam * 0.65)), 1.9));
      outFoam = max(outFoam, bowArc * (0.42 * spd + 0.88 * bowSlam) * (0.55 + 0.60 * fineLace) * uWakeGain);

      // 3. Diverging 19.5deg Kelvin V-wake waves (real ocean height + normal tilt)
      if (spd > 0.04 && aft > 0.0) {
        float aftT = clamp(aft / max(1.0, maxWake), 0.0, 1.0);
        float decay = pow(1.0 - aftT, 1.12) * smoothstep(0.0, hLen * 0.28, aft);
        float vArm = hBeam * 0.66 + aft * 0.345;
        float distArm = abs(lat) - vArm;
        float armWidth = hBeam * 0.24 + aft * 0.088;
        float armEnv = exp(-pow(distArm / max(5.0, armWidth), 2.0)) * decay * spd * uWakeGain;

        float waveFreq = 0.26 / max(0.55, sqrt(hBeam / 28.0));
        float kPhase = distArm * waveFreq - uTime * (4.2 + spd * 3.0) + aft * 0.036;
        float kWave = sin(kPhase) * armEnv * 0.34;
        float dk_dlat = cos(kPhase) * waveFreq * armEnv * 0.34 * sign(lat);
        vec2 worldLatDir = vec2(-sh, ch);
        outH += kWave;
        outGrad += worldLatDir * dk_dlat * 11.0;

        float armFoam = exp(-pow(distArm / max(3.5, armWidth * 0.42), 2.0)) * decay * spd;
        float crestLace = smoothstep(0.28, 0.78, froth * 0.42 + fineLace * 0.75);
        outFoam = max(outFoam, armFoam * crestLace * (0.72 + 0.34 * max(0.0, sin(kPhase))) * uWakeGain);

        // 4. Long aerated turquoise prop-wash highway behind the screws
        float sternAft = -fwd - hLen * 0.78;
        if (sternAft > -14.0) {
          float sT = clamp(sternAft / max(1.0, maxWake * 0.96), 0.0, 1.0);
          float propW = hBeam * (0.44 + sT * 0.52);
          float propEnv = exp(-pow(lat / max(4.0, propW), 2.4)) * smoothstep(-14.0, 16.0, sternAft) * pow(1.0 - sT, 0.88) * spd;
          float turbA = fbm2(vec2(lat * 0.055, sternAft * 0.026 - uTime * (1.2 + spd * 1.4)));
          float turbB = fbm2(vec2(lat * 0.125 + 5.1, sternAft * 0.068 - uTime * (1.9 + spd * 1.8)));
          float twinTrack = 0.68 + 0.32 * cos(lat / max(3.0, hBeam * 0.26) * 3.14159);
          float propFoam = propEnv * smoothstep(0.24, 0.78, turbA * 0.50 + turbB * 0.58) * twinTrack;
          outFoam = max(outFoam, propFoam * 0.92 * uWakeGain);
          outSlick = max(outSlick, propEnv * 0.92 * uWakeGain);
        }
      }
    }
  }

  void main() {
    vec2 centered = (vUv - 0.5) * vec2(uRes.x / max(1.0, uRes.y), 1.0);
    // Exact 1:1 Canvas 2D World Space lock (vUv.y=1 is top -> -Y in Canvas 2D)
    vec2 worldPx = vec2(centered.x, -centered.y) * uViewWorldH + uCamWorld;
    float invWS = 1.0 / max(0.35, uWaveScale);
    vec2 pPx = (worldPx - uSteamOff) * invWS;

    float ca = cos(uWindAngle);
    float sa = sin(uWindAngle);
    vec2 windPx = mat2(ca, -sa, sa, ca) * pPx;

    // Zoom-aware altitude anti-aliasing: CVN Overview (viewWorldH~1680) gets silky golden sun-ribbons; Hard Deck (<500) gets crisp micro-ripples!
    float effAlt = clamp(max(uAltBlend, smoothstep(820.0, 1680.0, uViewWorldH) * 0.62), 0.0, 1.0);
    float closeBoost = smoothstep(560.0, 320.0, uViewWorldH);

    // Precompute low-frequency macro domain warp & wave packet once per pixel
    vec2 macroUv0 = windPx * 0.00205;
    vec2 mWarp = vec2(
      fbm2(macroUv0 * 0.45 + vec2( uTime * 0.025, -uTime * 0.018)) - 0.5,
      fbm2(macroUv0 * 0.45 + vec2(-uTime * 0.020,  uTime * 0.024) + 7.3) - 0.5
    ) * 1.15;
    float packet = 0.68 + 0.32 * fbm2(macroUv0 * 0.28 + vec2(uTime * 0.02, -uTime * 0.015) + 3.1);

    // Silky finite-difference ocean normal across the 3-cascade true-scale surface
    float eps = mix(6.5, 13.5, effAlt);
    float epsScaled = eps * invWS;
    vec2 dWpX = vec2(ca, -sa) * epsScaled;
    vec2 dWpY = vec2(sa,  ca) * epsScaled;
    vec2 oC = evalTrueScaleHeight(windPx,        mWarp, packet, uTime, uSeaState, effAlt, closeBoost);
    vec2 oX = evalTrueScaleHeight(windPx + dWpX, mWarp, packet, uTime, uSeaState, effAlt, closeBoost);
    vec2 oY = evalTrueScaleHeight(windPx + dWpY, mWarp, packet, uTime, uSeaState, effAlt, closeBoost);

    vec4 roll = evalBreakingRollers(windPx, uTime, uRollerAmt);
    float h = oC.x + roll.x;
    float crestThin = clamp(oC.y + roll.x * 1.25, 0.0, 1.0);
    vec2 grad = vec2(oX.x - oC.x, oY.x - oC.x) / (eps * 0.0155);
    grad.x += (roll.y * ca) / 0.0155;
    grad.y += (roll.y * sa) / 0.0155;

    // Crisp high-frequency foam textures calibrated directly in world pixels
    float froth = fbm3(windPx * 0.036 + vec2(-uTime * 0.22, uTime * 0.14));
    float fineLace = fbm2(windPx * 0.105 + vec2(-uTime * 0.46, -uTime * 0.18));

    float shipH, shipFoam, shipSlick;
    vec2 shipGrad;
    evalShipsWater(worldPx, froth, fineLace, shipH, shipGrad, shipFoam, shipSlick);
    h += shipH;
    grad = mix(grad, grad * 0.42, shipSlick) + shipGrad;

    float slopeGain = mix(0.66, 0.38, effAlt);
    vec3 N = normalize(vec3(-grad.x * slopeGain, grad.y * slopeGain, 1.0));
    vec3 V = normalize(vec3(centered.x * -0.18, centered.y * -0.18, 1.0));
    vec3 L = normalize(vec3(-0.56, 0.46, 0.56));
    vec3 H = normalize(L + V);

    float ndl = clamp(dot(N, L), 0.0, 1.0);
    float ndh = max(dot(N, H), 0.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.6);

    // 1. Shallow Tropical Shoal Bathymetry & Refracted Seabed Caustics (Hormuz!)
    float shoalMask = 0.0;
    float caustics = 0.0;
    if (uShoalAmt > 0.01) {
      float bathy = fbm3(pPx * 0.00080 + vec2(4.2, -2.7));
      shoalMask = smoothstep(0.40, 0.76, bathy) * uShoalAmt;
      if (uCausticAmt > 0.01 && shoalMask > 0.02) {
        vec2 seabedUv = (pPx + N.xy * 52.0) * 0.0155;
        float c1 = voronoiCaustic(seabedUv + vec2(uTime * 0.035, -uTime * 0.025));
        float c2 = voronoiCaustic(seabedUv * 1.44 - vec2(uTime * 0.045, uTime * 0.032) + 8.3);
        float cFade = mix(0.90, 0.30, effAlt);
        caustics = (c1 * 0.62 + c2 * 0.42) * shoalMask * uCausticAmt * cFade * (1.0 - shipSlick * 0.78);
      }
    }

    // 2. Base Water Color & Deep Oceanic Current Variation
    float crestT = clamp((h - 0.18) * 0.78, 0.0, 1.0);
    float shadeT = mix(crestT, floor(crestT * 4.5 + 0.35) / 4.5, uStyle * 0.68);
    float lightT = mix(ndl, floor(ndl * 3.5 + 0.25) / 3.5, uStyle * 0.55);

    float currentPatch = fbm2(pPx * 0.00060 + vec2(3.1, -7.4));
    vec3 deepVar = mix(uDeep * 0.82, uDeep * 1.15 + uMid * 0.26, smoothstep(0.25, 0.75, currentPatch));
    vec3 col = mix(deepVar, uMid, smoothstep(0.10, 0.66, shadeT));

    // Shallow Hormuz tropical shelf turquoise Beer-Lambert absorption + seabed caustics
    col = mix(col, uShoalCol, shoalMask * 0.56 * (0.62 + 0.38 * lightT));
    col += mix(uSssCol, vec3(0.88, 1.00, 0.92), 0.30) * caustics * 0.26 * uSssAmt;

    // 3. True Optical Subsurface Scattering (Luminous Backlit Wave Bellies + Aerated Wake Glow)
    float sunBackDot = pow(clamp(dot(N, normalize(vec3(-L.x, -L.y, 0.62))), 0.0, 1.0), 1.45);
    float thinWave = pow(clamp(crestThin, 0.0, 1.0), 1.35);
    float sssWave = thinWave * (0.38 + 0.78 * sunBackDot) * uSssAmt * mix(0.92, 0.68, effAlt);
    col = mix(col, uCrest, clamp(shadeT * 0.52 + lightT * 0.16, 0.0, 0.78));
    col = mix(col, uSssCol, clamp(sssWave * 0.54, 0.0, 0.68));

    // Aerated micro-bubble turquoise SSS glow inside turbulent ship prop-wash highways
    vec3 wakeSssTint = mix(uSssCol, vec3(0.24, 0.90, 0.86), 0.45);
    float wakeBubbleGlow = shipSlick * (0.48 + 0.44 * uSssAmt) * (0.68 + 0.32 * froth);
    col = mix(col, wakeSssTint, clamp(wakeBubbleGlow * 0.64, 0.0, 0.78));

    // 4. Controlled Specular Sun Path & Pinpoint Micro-Facet Glints
    float catsPaw = smoothstep(0.28, 0.78, fbm2(windPx * vec2(0.0024, 0.0036) + vec2(uTime * 0.04, -uTime * 0.025)));
    float horizonBias = smoothstep(-0.55, 0.75, -centered.x * 0.46 + centered.y * 0.58);
    float sunPath = (0.48 + 0.82 * horizonBias) * mix(0.68, 1.16, catsPaw);

    float altBroad = mix(0.50, 0.24, effAlt);
    float altTight = mix(0.38, 0.12, effAlt);
    vec3 skyRefl = mix(uCrest * 1.10, uSpec, 0.34);
    col = mix(col, skyRefl, clamp(fresnel * (0.26 + 0.14 * uGlintAmt) * mix(0.76, 0.38, effAlt), 0.0, 0.46));

    float specBroad = pow(ndh, mix(14.0, 8.0, effAlt)) * (0.34 * uGlintAmt) * sunPath * altBroad;
    float specTight = pow(ndh, mix(56.0, 32.0, uStyle)) * (0.85 * uGlintAmt) * sunPath * altTight;

    vec2 spUv = windPx * mix(0.068, 0.044, effAlt) + N.xy * 1.2;
    float spN1 = vnoise(spUv + vec2(uTime * 0.78, -uTime * 0.48));
    float spN2 = vnoise(mat2(0.80, -0.60, 0.60, 0.80) * spUv * 1.25 + vec2(-uTime * 0.68, uTime * 0.58) + 12.4);
    float sparkleRaw = pow(clamp(spN1 * spN2 * 2.1, 0.0, 1.0), 5.0);
    float specSparkle = sparkleRaw * (0.54 * uGlintAmt) * sunPath * mix(0.62, 0.22, effAlt) * smoothstep(0.35, 0.82, ndl);
    col += uSpec * (specBroad + specTight + specSparkle) * (1.0 - shipSlick * 0.45);

    // Subtle broad maritime cloud shadows (applied before surf foam so whitecaps & wakes stay bright)
    float cloudShadow = fbm3((pPx - vec2(uTime * 18.0, -uTime * 9.0)) * 0.00088 + vec2(2.3, 5.8));
    float shadowFactor = smoothstep(0.38, 0.74, cloudShadow);
    col *= mix(1.0, 0.74, shadowFactor * 0.52);

    // 5. Parallel Langmuir Windrows (signature aerial scale cue across open ocean)
    float foamWeb = smoothstep(0.46, 0.78, 1.0 - abs(fineLace * 2.0 - 1.0));
    vec2 wrUv = vec2(windPx.x * 0.0013, windPx.y * 0.020);
    float wrWarp = (fbm2(windPx * 0.0028 + vec2(uTime * 0.028, 0.0)) - 0.5) * 1.4;
    float streakLine = smoothstep(0.66, 0.88, vnoise(vec2(wrUv.x + uTime * 0.016, wrUv.y + wrWarp)));
    float streakBreak = smoothstep(0.32, 0.74, fineLace);
    float windrow = streakLine * streakBreak * (0.28 + 0.30 * uSeaState) * uFoamAmt * mix(0.92, 1.0, uAltBlend);

    // 6. Z3 Storm Breaking Whitecaps & Z4 Wind-Whipped Breaking Rollers
    float slopeMag = length(grad);
    float peakTrigger = crestThin * 0.85 + slopeMag * 0.28;
    float wcBase = smoothstep(0.76 - uWhitecapAmt * 0.16, 1.12 - uWhitecapAmt * 0.12, peakTrigger);
    float wcBreakup = smoothstep(0.26, 0.78, froth * 0.55 + fineLace * 0.58);
    float wcCrown = wcBase * wcBreakup * (0.78 + 0.48 * foamWeb) * uWhitecapAmt * uFoamAmt;
    float whitecaps = clamp(wcCrown * 1.25, 0.0, 0.92) * mix(1.0, 0.58, uAltBlend);

    float rollerLip = 0.0;
    float rollerLace = 0.0;
    float spindrift = 0.0;
    if (uRollerAmt > 0.01) {
      float rollerMask = roll.w;
      float cOff = roll.z + (froth - 0.5) * 0.052 + (fineLace - 0.5) * 0.022;
      float lipBand = exp(-pow(cOff / 0.036, 2.0));
      rollerLip = lipBand * smoothstep(0.18, 0.72, froth * 0.65 + fineLace * 0.52) * (0.78 + 0.42 * foamWeb) * rollerMask * uFoamAmt * 1.12;
      float backZone = smoothstep(-0.19, -0.02, cOff) * (1.0 - smoothstep(-0.01, 0.03, cOff));
      rollerLace = backZone * (foamWeb * foamWeb) * smoothstep(0.28, 0.76, froth) * rollerMask * uFoamAmt * 0.90;
      float sprayZone = smoothstep(-0.01, 0.03, cOff) * pow(1.0 - smoothstep(0.03, 0.24, cOff), 1.45);
      float gustWarp = (fbm2(windPx * vec2(0.008, 0.016) + vec2(-uTime * 0.75, uTime * 0.22)) - 0.5) * 2.2;
      float streakA = fbm2(vec2(windPx.x * 0.014 - uTime * 1.65, windPx.y * 0.055 + gustWarp));
      float streakB = fbm2(vec2(windPx.x * 0.024 - uTime * 2.20, windPx.y * 0.092 - gustWarp * 0.6) + 17.3);
      float mist = smoothstep(0.32, 0.82, streakA * 0.62 + streakB * 0.48) * (0.45 + 0.55 * froth);
      spindrift = sprayZone * mist * rollerMask * uFoamAmt * 0.92;

      rollerLip *= mix(1.0, 0.66, uAltBlend);
      rollerLace *= mix(1.0, 0.50, uAltBlend);
      spindrift *= mix(1.0, 0.45, uAltBlend);
    }

    vec3 windrowCol = mix(uFoam, uSssCol, 0.14) * mix(1.02, 0.86, shadowFactor * 0.5);
    col = mix(col, windrowCol, clamp(windrow * 0.68 + rollerLace * 0.76, 0.0, 0.72));

    vec3 crispSurf = mix(uFoam, vec3(1.0, 0.99, 0.98), 0.45) * (0.90 + 0.16 * lightT);
    col = mix(col, crispSurf, clamp(whitecaps * 0.86 + rollerLip * 0.92 + shipFoam * 0.94, 0.0, 0.95));
    col += mix(crispSurf, uSpec * 1.15, 0.20) * spindrift * 0.82;

    // 7. Localized 3D Storm Lightning point-light illumination off real wave normals & breaking surf
    if (uFlashAmt > 0.002) {
      vec2 dFlash = uFlashPos - centered;
      float dist2 = dot(dFlash, dFlash);
      float localFalloff = exp(-dist2 * 2.15);
      float skyFill = exp(-dist2 * 0.42) * 0.22;
      vec3 Lf = normalize(vec3(dFlash, 0.46));
      vec3 Hf = normalize(Lf + V);
      float ndlF = clamp(dot(N, Lf), 0.0, 1.0);
      float ndhF = max(dot(N, Hf), 0.0);
      float specF = pow(ndhF, 26.0) * 1.45;
      float surfBoost = 1.0 + (whitecaps + rollerLip) * 1.05;
      vec3 boltLight = uFlashCol * uFlashAmt * (localFalloff * (0.48 * ndlF * surfBoost + specF) + skyFill * (0.30 + 0.55 * crestT));
      col += boltLight;
    }

    float edgeVig = smoothstep(0.32, 1.22, length(centered));
    col = mix(col, uHaze, clamp(uHazeAmt * 0.28 + uAltBlend * 0.20 + edgeVig * 0.08, 0.0, 0.42));

    // Gentle filmic shoulder so tropical SSS & sunlit wakes never clip harshly to flat white
    col = col / (1.0 + col * 0.16);
    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

function lerp3(cur, tgt, a) {
  cur[0] += (tgt[0] - cur[0]) * a;
  cur[1] += (tgt[1] - cur[1]) * a;
  cur[2] += (tgt[2] - cur[2]) * a;
}

export function createSeaScapeEngine({
  renderScale = 1.0,
  maxWidth = 1440,
  maxHeight = 864,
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
    sssCol: init.sssCol.slice(),
    shoalCol: init.shoalCol.slice(),
    spec: init.spec.slice(),
    foam: init.foam.slice(),
    haze: init.haze.slice(),
    seaState: init.seaState,
    foamAmt: init.foamAmt,
    glintAmt: init.glintAmt,
    hazeAmt: init.hazeAmt,
    whitecapAmt: init.whitecapAmt,
    rollerAmt: init.rollerAmt,
    sssAmt: init.sssAmt,
    shoalAmt: init.shoalAmt,
    causticAmt: init.causticAmt,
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
        'uRes', 'uCamWorld', 'uSteamOff', 'uViewWorldH', 'uWaveScale', 'uTime',
        'uSeaState', 'uFoamAmt', 'uGlintAmt', 'uAltBlend', 'uStyle',
        'uWindAngle', 'uHazeAmt', 'uWhitecapAmt', 'uRollerAmt',
        'uSssAmt', 'uShoalAmt', 'uCausticAmt',
        'uDeep', 'uMid', 'uCrest', 'uSssCol', 'uShoalCol', 'uSpec', 'uFoam', 'uHaze',
        'uFlashPos', 'uFlashAmt', 'uFlashCol',
        'uWakeGain', 'uShipCount', 'uShipA', 'uShipB'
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

  const _shipABuf = new Float32Array(32);
  const _shipBBuf = new Float32Array(32);

  function snapToPreset(p, altTarget) {
    smooth.deep = p.deep.slice();
    smooth.mid = p.mid.slice();
    smooth.crest = p.crest.slice();
    smooth.sssCol = p.sssCol.slice();
    smooth.shoalCol = p.shoalCol.slice();
    smooth.spec = p.spec.slice();
    smooth.foam = p.foam.slice();
    smooth.haze = p.haze.slice();
    smooth.seaState = p.seaState;
    smooth.foamAmt = p.foamAmt;
    smooth.glintAmt = p.glintAmt;
    smooth.hazeAmt = p.hazeAmt;
    smooth.whitecapAmt = p.whitecapAmt;
    smooth.rollerAmt = p.rollerAmt;
    smooth.sssAmt = p.sssAmt;
    smooth.shoalAmt = p.shoalAmt;
    smooth.causticAmt = p.causticAmt;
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
    waveScale = 1.0,
    flashPos = null,
    flashAmt = 0,
    flashCol = null,
    ships = null,
    wakeGain = 1.0,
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
      lerp3(smooth.sssCol, target.sssCol, k);
      lerp3(smooth.shoalCol, target.shoalCol, k);
      lerp3(smooth.spec, target.spec, k);
      lerp3(smooth.foam, target.foam, k);
      lerp3(smooth.haze, target.haze, k);
      smooth.seaState += (target.seaState - smooth.seaState) * k;
      smooth.foamAmt += (target.foamAmt - smooth.foamAmt) * k;
      smooth.glintAmt += (target.glintAmt - smooth.glintAmt) * k;
      smooth.hazeAmt += (target.hazeAmt - smooth.hazeAmt) * k;
      smooth.whitecapAmt += (target.whitecapAmt - smooth.whitecapAmt) * k;
      smooth.rollerAmt += (target.rollerAmt - smooth.rollerAmt) * k;
      smooth.sssAmt += (target.sssAmt - smooth.sssAmt) * k;
      smooth.shoalAmt += (target.shoalAmt - smooth.shoalAmt) * k;
      smooth.causticAmt += (target.causticAmt - smooth.causticAmt) * k;
      smooth.altBlend += (altTgt - smooth.altBlend) * Math.min(1, stepDt * 4.5);
    }

    const effWaveScale = Math.max(0.35, (Number(waveScale) || 1.0) / Math.max(0.35, Number(seaScaleMult) || 1.0));

    gl.useProgram(prog);
    gl.uniform2f(uniforms.uRes, targetW, targetH);
    gl.uniform2f(uniforms.uCamWorld, camX, camY);
    gl.uniform2f(uniforms.uSteamOff, steamOffX, steamOffY);
    gl.uniform1f(uniforms.uViewWorldH, Math.max(100, Number(viewWorldH) || drawH));
    gl.uniform1f(uniforms.uWaveScale, effWaveScale);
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
    gl.uniform1f(uniforms.uSssAmt, smooth.sssAmt);
    gl.uniform1f(uniforms.uShoalAmt, smooth.shoalAmt);
    gl.uniform1f(uniforms.uCausticAmt, smooth.causticAmt);
    gl.uniform3fv(uniforms.uDeep, smooth.deep);
    gl.uniform3fv(uniforms.uMid, smooth.mid);
    gl.uniform3fv(uniforms.uCrest, smooth.crest);
    gl.uniform3fv(uniforms.uSssCol, smooth.sssCol);
    gl.uniform3fv(uniforms.uShoalCol, smooth.shoalCol);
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

    const shipCount = Array.isArray(ships) ? Math.min(8, ships.length) : 0;
    gl.uniform1f(uniforms.uWakeGain, shipCount > 0 ? Math.max(0, Number(wakeGain) || 0) : 0);
    gl.uniform1f(uniforms.uShipCount, shipCount);
    if (shipCount > 0) {
      for (let i = 0; i < shipCount; i++) {
        const s = ships[i];
        const o = i * 4;
        _shipABuf[o]     = Number(s.x) || 0;
        _shipABuf[o + 1] = Number(s.y) || 0;
        _shipABuf[o + 2] = Number(s.heading) || (-Math.PI * 0.5);
        _shipABuf[o + 3] = Math.max(8, Number(s.halfLen) || 60);
        _shipBBuf[o]     = Math.max(4, Number(s.halfBeam) || 18);
        _shipBBuf[o + 1] = Math.max(0, Math.min(1.4, Number(s.speedNorm) || 0));
        _shipBBuf[o + 2] = Math.max(-1, Math.min(1, Number(s.rollNorm ?? s.roll) || 0));
        _shipBBuf[o + 3] = Math.max(0, Math.min(1.5, Number(s.bowSlam) || 0));
      }
      gl.uniform4fv(uniforms.uShipA, _shipABuf);
      gl.uniform4fv(uniforms.uShipB, _shipBBuf);
    }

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

  function getSmoothState() {
    return smooth;
  }

  return {
    renderToCanvas2D,
    resetSmoothing,
    isAvailable,
    getSmoothState
  };
}

const _sharedEngines = new Map();

export function getSharedSeaScapeEngine(key = 'default', opts = {}) {
  if (!_sharedEngines.has(key)) {
    _sharedEngines.set(key, createSeaScapeEngine(opts));
  }
  return _sharedEngines.get(key);
}
