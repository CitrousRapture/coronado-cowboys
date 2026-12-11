// Coronado Cowboys: Level 3 (Area 51) 100% Procedural S-4 "Sport Model" Lenticular Saucer
// ZERO external image textures or sprites: pure Three.js procedural geometry + Cook-Torrance GGX PBR GLSL shaders.
// Dimensions: ~3.10m diameter (R=1.55m), ~1.25m tall (+0.72m cupola peak to -0.53m ventral amps),
// centered at [0, 0, 0], facing -Z forward, +Y up, +X right (fits S4_SPORT_BASELINE.shipRadius = 1.45).
// Shader compatibility: all opaque materials output alpha 0.0 in HDR render targets so SSR never treats
// the saucer as a reflective floor, and transparent/additive effects preserve destination alpha via CustomBlending.

import * as THREE from 'three';

export const DEFAULT_SAUCER_STYLE = Object.freeze({
  hullMetallic: 0.86,
  hullRoughness: 0.28,
  hullWear: 0.32,
  cupolaOpacity: 0.72,
  ampGlow: 1.0,
  bankSpring: 1.0
});

export const SAUCER_ENVIRONMENTS = Object.freeze({
  cheyenne: {
    keyDir: [0.35, 0.90, 0.28],
    keyCol: [1.35, 1.42, 1.52],
    fillDir: [-0.65, 0.42, -0.62],
    fillCol: [0.46, 0.62, 0.82],
    bounceCol: [0.30, 0.38, 0.48],
    envTop: [0.76, 0.84, 0.96],
    envHorizon: [0.22, 0.28, 0.36],
    envBottom: [0.14, 0.17, 0.21],
    accentCol: [0.26, 0.88, 1.0]
  },
  volcanic: {
    keyDir: [0.25, 0.86, 0.44],
    keyCol: [0.95, 0.78, 0.64],
    fillDir: [-0.60, -0.35, -0.70],
    fillCol: [1.25, 0.42, 0.16],
    bounceCol: [1.15, 0.36, 0.12],
    envTop: [0.34, 0.36, 0.44],
    envHorizon: [0.42, 0.20, 0.14],
    envBottom: [0.85, 0.26, 0.08],
    accentCol: [0.34, 0.86, 1.0]
  },
  ossuary: {
    keyDir: [0.45, 0.82, 0.35],
    keyCol: [1.38, 1.02, 0.62],
    fillDir: [-0.72, 0.25, -0.64],
    fillCol: [0.68, 0.48, 0.32],
    bounceCol: [0.58, 0.36, 0.20],
    envTop: [0.66, 0.54, 0.38],
    envHorizon: [0.34, 0.24, 0.18],
    envBottom: [0.26, 0.16, 0.12],
    accentCol: [0.38, 0.92, 0.86]
  },
  livingCore: {
    keyDir: [0.30, 0.88, 0.36],
    keyCol: [1.28, 0.56, 0.88],
    fillDir: [-0.68, 0.22, -0.70],
    fillCol: [0.26, 0.94, 0.78],
    bounceCol: [0.82, 0.22, 0.54],
    envTop: [0.52, 0.24, 0.58],
    envHorizon: [0.28, 0.14, 0.32],
    envBottom: [0.46, 0.14, 0.36],
    accentCol: [0.20, 0.98, 0.78]
  }
});

// ==================== PROCEDURAL PBR HULL SHADER (COOK-TORRANCE GGX) ====================

const S4_HULL_VS = `
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNorm;
varying vec3 vLocalNorm;
varying vec2 vUv;

void main() {
  vUv = uv;
  vLocalPos = position;
  vLocalNorm = normalize(normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const S4_HULL_FS = `
precision highp float;

varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNorm;
varying vec3 vLocalNorm;
varying vec2 vUv;

uniform float uTime;
uniform float uMetallic;
uniform float uRoughness;
uniform float uWear;
uniform float uAmpGlow;
uniform float uBoost;
uniform float uDamageHeat;
uniform float uMaterialKind; // 0.0 = gunmetal hull, 1.0 = dark titanium trim, 2.0 = copper-titanium choke
uniform vec3 uBaseTint;

uniform vec3 uKeyLightDir;
uniform vec3 uKeyLightCol;
uniform vec3 uFillLightDir;
uniform vec3 uFillLightCol;
uniform vec3 uBounceCol;
uniform vec3 uEnvTopCol;
uniform vec3 uEnvHorizonCol;
uniform vec3 uEnvBottomCol;
uniform vec3 uAccentCol;

uniform vec3 uShieldHitDir;
uniform float uShieldHitTime;
uniform float uShieldHitStrength;

const float PI = 3.14159265359;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise2(p);
    p = m * p * 2.04;
    a *= 0.5;
  }
  return v;
}

float distGGX(float ndh, float rough) {
  float a = rough * rough;
  float a2 = a * a;
  float d = (ndh * ndh) * (a2 - 1.0) + 1.0;
  return a2 / max(PI * d * d, 0.0001);
}

float geomSchlick(float ndv, float rough) {
  float r = rough + 1.0;
  float k = (r * r) / 8.0;
  return ndv / max(ndv * (1.0 - k) + k, 0.0001);
}

float geomSmith(float ndv, float ndl, float rough) {
  return geomSchlick(ndv, rough) * geomSchlick(ndl, rough);
}

vec3 fresnelSchlick(float cosTheta, vec3 F0) {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

vec3 evalStudioEnv(vec3 R, float rough) {
  float y = clamp(R.y, -1.0, 1.0);
  vec3 baseEnv = (y >= 0.0)
    ? mix(uEnvHorizonCol, uEnvTopCol, pow(y, 0.65))
    : mix(uEnvHorizonCol, uEnvBottomCol, pow(-y, 0.72));

  // Overhead Cheyenne hangar fluorescent strip-light reflections
  float stripCoord = sin(R.x * 7.5) * cos(R.z * 2.8);
  float overheadMask = smoothstep(0.32, 0.86, y);
  float sharpStrip = smoothstep(0.56 - rough * 0.28, 0.92, stripCoord) * overheadMask;
  float broadBand = smoothstep(0.18, 0.78, abs(sin(R.z * 4.2 + 0.4))) * smoothstep(0.08, 0.55, y);

  // Subtle horizon studio softbox rim bands
  float horizonRim = exp(-abs(y - 0.08) * (7.5 - rough * 3.5)) * (0.55 + 0.45 * sin(R.x * 3.2 + R.z * 2.1));

  vec3 env = baseEnv;
  env += uKeyLightCol * (sharpStrip * (1.35 - rough * 0.85) + broadBand * 0.24);
  env += uFillLightCol * horizonRim * (0.62 - rough * 0.28);
  env += uBounceCol * smoothstep(0.05, -0.78, y) * 0.55;
  return env;
}

vec3 evalLight(vec3 N, vec3 V, vec3 L, vec3 lightCol, vec3 albedo, float metallic, float rough, vec3 F0) {
  float ndl = max(dot(N, L), 0.0);
  if (ndl <= 0.0001) return vec3(0.0);
  vec3 H = normalize(V + L);
  float ndv = max(dot(N, V), 0.001);
  float ndh = max(dot(N, H), 0.0);
  float hdv = max(dot(H, V), 0.0);

  float D = distGGX(ndh, rough);
  float G = geomSmith(ndv, ndl, rough);
  vec3 F = fresnelSchlick(hdv, F0);

  vec3 spec = (D * G * F) / max(4.0 * ndv * ndl, 0.001);
  vec3 kD = (vec3(1.0) - F) * (1.0 - metallic);
  return (kD * albedo / PI + spec) * lightCol * ndl;
}

void main() {
  vec3 N = normalize(vWorldNorm);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 Lp = vLocalPos;
  vec3 Ln = normalize(vLocalNorm);

  float r = length(Lp.xz);
  float ang = atan(Lp.x, -Lp.z); // 0 along -Z forward, +/-PI aft

  // Procedural polar aerospace paneling (concentric rings + radial seams + inspection hatches)
  float seamMask = 0.0;
  float panelId = 0.0;
  float edgeSheen = 0.0;
  float brushGrain = 0.0;

  if (uMaterialKind < 0.5) {
    // Concentric panel seam radii matching 1989 Groom Lake S-4 aerospace skin
    float rSeam1 = 1.0 - smoothstep(0.0035, 0.011, abs(r - 1.485));
    float rSeam2 = 1.0 - smoothstep(0.0035, 0.011, abs(r - 1.240));
    float rSeam3 = 1.0 - smoothstep(0.0035, 0.011, abs(r - 0.975));
    float rSeam4 = 1.0 - smoothstep(0.0035, 0.011, abs(r - 0.835));
    float rSeam5 = 1.0 - smoothstep(0.0035, 0.011, abs(r - 0.520));
    float ringSeams = max(max(rSeam1, rSeam2), max(max(rSeam3, rSeam4), rSeam5));

    // Radial panel seams (12 outer sectors, 6 inner sectors, staggered like machined hull plates)
    float outerZone = smoothstep(0.95, 0.99, r) * (1.0 - smoothstep(1.48, 1.52, r));
    float midZone   = smoothstep(0.50, 0.54, r) * (1.0 - smoothstep(0.96, 1.00, r));
    float rad12 = abs(fract((ang / (2.0 * PI)) * 12.0 + 0.5) - 0.5) * (r * 0.52);
    float rad6  = abs(fract((ang / (2.0 * PI)) * 6.0 + 0.25) - 0.5) * (r * 1.04);
    float radSeams = max(
      (1.0 - smoothstep(0.0035, 0.011, rad12)) * outerZone,
      (1.0 - smoothstep(0.0035, 0.011, rad6)) * midZone
    );

    // Subtle recessed hexagonal maintenance access ports at 60-degree intervals
    float sector6 = fract((ang / (2.0 * PI)) * 6.0 + 0.0833) - 0.5;
    vec2 hatchUv = vec2(sector6 * r * 1.05, r - 1.355);
    float hatchBox = max(abs(hatchUv.x) - 0.055, abs(hatchUv.y) - 0.042);
    float hatchSeam = (1.0 - smoothstep(0.002, 0.009, abs(hatchBox))) * step(0.0, Lp.y);

    // Micro fastener dimples along concentric rings
    float rivetAng = fract((ang / (2.0 * PI)) * 72.0);
    float rivetR = min(abs(r - 1.215), abs(r - 1.000));
    float rivetD = length(vec2((rivetAng - 0.5) * r * 0.087, rivetR));
    float rivets = (1.0 - smoothstep(0.004, 0.009, rivetD)) * 0.45;

    seamMask = clamp(max(max(ringSeams, radSeams), max(hatchSeam, rivets)), 0.0, 1.0);

    // Subtle per-plate tonal variation so individual gunmetal plates catch light distinctly
    float ringIdx = floor(r * 3.8);
    float secIdx = floor(((ang + PI) / (2.0 * PI)) * (r > 0.975 ? 12.0 : 6.0));
    panelId = hash21(vec2(ringIdx * 7.3 + 1.1, secIdx * 3.7 + step(0.0, Lp.y) * 19.0));

    // Lathe-turned radial micro-brushed titanium finish
    float fineRing = noise2(vec2(r * 130.0, ang * 6.0));
    float microBrush = noise2(vec2(r * 320.0, ang * 2.0));
    brushGrain = (fineRing * 0.6 + microBrush * 0.4) - 0.5;

    // Bevel ridge edge sheen (equatorial knife lip, deck shoulder, cupola collar)
    float eqLip = 1.0 - smoothstep(0.0, 0.075, abs(r - 1.525));
    float shEdge = 1.0 - smoothstep(0.0, 0.045, abs(r - 0.965));
    float colEdge = 1.0 - smoothstep(0.0, 0.038, abs(r - 0.825));
    edgeSheen = clamp(max(eqLip, max(shEdge * 0.85, colEdge * 0.9)), 0.0, 1.0);
  } else {
    // Hardware trim / waveguide horn lathe brushing
    brushGrain = (noise2(vec2(Lp.y * 140.0 + r * 95.0, ang * 5.0)) - 0.5);
    edgeSheen = pow(1.0 - abs(Ln.y), 2.5) * 0.35;
  }

  // Procedural surface weathering & streaked aerospace patina
  float macroNoise = fbm2(vec2(ang * 2.6 + 1.3, r * 3.4 + Lp.y * 2.2));
  float streakNoise = fbm2(vec2(ang * 9.0, r * 1.8));
  float grime = smoothstep(0.42, 0.82, macroNoise * 0.65 + streakNoise * 0.35) * uWear;
  float seamGrime = seamMask * (0.45 + 0.55 * uWear);

  // Subtle normal perturbation from panel seams & radial lathe brushing using screen-space derivatives
  float bumpH = -seamMask * 0.018 + brushGrain * 0.0022 - grime * 0.003;
  vec3 dPosX = dFdx(vWorldPos);
  vec3 dPosY = dFdy(vWorldPos);
  float dHx = dFdx(bumpH);
  float dHy = dFdy(bumpH);
  vec3 surfGrad = cross(dPosY, N) * dHx + cross(N, dPosX) * dHy;
  float det = dot(dPosX, cross(dPosY, N));
  vec3 Np = (abs(det) > 1e-7) ? normalize(N - surfGrad * (0.35 / max(abs(det), 1e-5)) * sign(det)) : N;
  N = normalize(mix(N, Np, 0.55));

  // Base PBR material albedo, metallic, roughness
  vec3 albedo = uBaseTint;
  if (uMaterialKind < 0.5) {
    // Rich anodized gunmetal / brushed pewter aerospace skin with subtle per-panel tonal contrast
    vec3 coolPewter = vec3(0.24, 0.27, 0.31);
    vec3 warmGunmetal = vec3(0.14, 0.16, 0.19);
    albedo = mix(warmGunmetal, coolPewter, 0.20 + panelId * 0.72);
    // Subtle dark oil weathering streaks & recessed seam occlusion
    vec3 grimeTint = vec3(0.06, 0.055, 0.05);
    albedo = mix(albedo, grimeTint, grime * 0.44);
    albedo *= (1.0 - seamGrime * 0.68);
    // Brightened raw titanium edge wear along beveled lips
    albedo = mix(albedo, vec3(0.56, 0.61, 0.68), edgeSheen * (0.24 + 0.48 * uWear));
    albedo += vec3(brushGrain * 0.032);
  } else if (uMaterialKind < 1.5) {
    albedo = mix(uBaseTint * 0.55, uBaseTint * 0.92, edgeSheen * (0.3 + 0.4 * uWear));
    albedo *= (1.0 - grime * 0.25);
  } else {
    // Copper-titanium inductive choke rings on gravity amplifiers
    albedo = mix(vec3(0.52, 0.30, 0.18), vec3(0.74, 0.48, 0.28), edgeSheen * 0.5 + brushGrain * 0.2);
  }

  float metallic = clamp(uMetallic * (uMaterialKind < 0.5 ? 1.0 : 0.94) - grime * 0.24 - seamGrime * 0.45, 0.08, 0.98);
  float rough = clamp(
    uRoughness + (uMaterialKind > 0.5 && uMaterialKind < 1.5 ? 0.08 : 0.0)
    + (panelId - 0.5) * 0.08
    + brushGrain * 0.06
    + grime * 0.28
    + seamGrime * 0.34
    - edgeSheen * 0.10 * uWear,
    0.07, 0.94
  );

  vec3 F0 = mix(vec3(0.04), albedo, metallic);
  float ndv = max(dot(N, V), 0.001);

  // Direct lights (Key + Fill + crisp Aerospace Rim light)
  vec3 Lkey = normalize(uKeyLightDir);
  vec3 Lfill = normalize(uFillLightDir);
  vec3 Lrim = normalize(vec3(-Lkey.x * 0.85, 0.38, -Lkey.z * 0.85));

  vec3 Lo = vec3(0.0);
  Lo += evalLight(N, V, Lkey, uKeyLightCol * 1.15, albedo, metallic, rough, F0);
  Lo += evalLight(N, V, Lfill, uFillLightCol * 0.78, albedo, metallic, rough, F0);
  Lo += evalLight(N, V, Lrim, mix(uFillLightCol, uAccentCol, 0.50) * 0.65, albedo, metallic, rough, F0);

  // Procedural IBL reflection (multi-level roughness approximation)
  vec3 R = reflect(-V, N);
  vec3 envSpec = evalStudioEnv(R, rough);
  vec3 envDiff = evalStudioEnv(N, 0.92);
  vec3 F_ibl = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(clamp(1.0 - ndv, 0.0, 1.0), 5.0);
  vec3 kD_ibl = (1.0 - F_ibl) * (1.0 - metallic);

  // Cavity AO near cupola base, equatorial seam, and ventral amplifier wells
  float cavityAO = 1.0 - seamMask * 0.42;
  cavityAO *= 1.0 - 0.28 * (1.0 - smoothstep(0.0, 0.14, abs(r - 0.80))) * step(0.24, Lp.y);
  cavityAO *= 1.0 - 0.30 * smoothstep(-0.18, -0.34, Lp.y) * smoothstep(0.95, 0.35, r);

  vec3 ambient = (kD_ibl * albedo * envDiff * 0.36 + F_ibl * envSpec * (0.72 - rough * 0.36)) * cavityAO;
  vec3 hdrCol = ambient + Lo;

  // Ventral Element-115 Gravity Amplifier cyan bounce illumination onto lower hull & sockets
  if (Lp.y < 0.04) {
    float bellyMask = smoothstep(0.04, -0.22, Lp.y);
    float d0 = length(Lp.xz - vec2(0.0, 0.72));
    float d1 = length(Lp.xz - vec2(-0.6235, -0.36));
    float d2 = length(Lp.xz - vec2(0.6235, -0.36));
    float ampNear = exp(-d0 * 4.2) + exp(-d1 * 4.2) + exp(-d2 * 4.2);
    vec3 ampCol = mix(vec3(0.14, 0.72, 1.0), vec3(0.42, 0.90, 1.0), uBoost * 0.55);
    hdrCol += ampCol * ampNear * bellyMask * (0.20 + 0.28 * uBoost) * uAmpGlow * (0.35 + 0.65 * albedo);
  }

  // Subtle equatorial plasma spill light onto inner beveled lip
  float eqSpill = exp(-abs(Lp.y) * 32.0) * smoothstep(1.38, 1.54, r);
  vec3 haloTint = mix(uAccentCol, vec3(0.58, 0.42, 1.0), uBoost * 0.65);
  hdrCol += haloTint * eqSpill * (0.14 + 0.58 * uBoost) * uAmpGlow;

  // Dynamic thermal damage / overheat glow along panel seams and forward hull
  if (uDamageHeat > 0.005) {
    float heatNoise = fbm2(vec2(ang * 4.5 + uTime * 0.3, r * 5.2));
    float hotMask = clamp(seamMask * 0.85 + smoothstep(0.45, 0.85, heatNoise) * 0.65, 0.0, 1.0);
    vec3 heatCol = mix(vec3(1.1, 0.24, 0.04), vec3(1.8, 0.78, 0.18), hotMask);
    hdrCol += heatCol * hotMask * uDamageHeat * (1.2 + 0.3 * sin(uTime * 11.0));
  }

  // Expanding radial cyan/emerald shield impact ripple across the hull
  if (uShieldHitTime >= 0.0 && uShieldHitTime < 1.35 && uShieldHitStrength > 0.005) {
    vec3 hitDir = normalize(uShieldHitDir);
    vec3 localDir = normalize(Lp + vec3(0.0001));
    float angDist = acos(clamp(dot(localDir, hitDir), -1.0, 1.0)); // 0..PI
    float waveFront = uShieldHitTime * 3.6;
    float fade = exp(-uShieldHitTime * 2.55) * uShieldHitStrength;
    float leadRing = exp(-pow((angDist - waveFront) * 9.5, 2.0));
    float trailRing = exp(-pow((angDist - (waveFront - 0.34)) * 7.5, 2.0)) * 0.55;
    float rippleOsc = (0.5 + 0.5 * sin((angDist - waveFront) * 28.0)) * smoothstep(waveFront + 0.18, waveFront - 0.65, angDist) * smoothstep(waveFront - 1.1, waveFront - 0.15, angDist);

    // Subtle holographic hex/lattice shimmer inside the shockwave
    float lat = 0.55 + 0.45 * sin(ang * 24.0 + r * 14.0) * cos(r * 22.0 - uTime * 8.0);
    float fresRim = pow(1.0 - ndv, 2.2);
    vec3 shieldCol = mix(vec3(0.10, 0.96, 0.74), vec3(0.45, 0.88, 1.0), leadRing);
    float intensity = (leadRing * 1.45 + trailRing * 0.85 + rippleOsc * 0.45 * lat + fresRim * 0.35 * smoothstep(1.3, 0.0, angDist - waveFront)) * fade;
    hdrCol += shieldCol * intensity;
  }

  // Output alpha = 0.0 so area51DescentEngine SSR never treats the saucer hull as a floor!
  gl_FragColor = vec4(hdrCol, 0.0);
}
`;

// ==================== SMOKED OBSIDIAN-GLASS CUPOLA DOME SHADER ====================

const S4_CUPOLA_VS = `
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNorm;

void main() {
  vLocalPos = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const S4_CUPOLA_FS = `
precision highp float;

varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNorm;

uniform float uTime;
uniform float uCupolaOpacity;
uniform float uBoost;
uniform float uAmpGlow;
uniform vec3 uKeyLightDir;
uniform vec3 uKeyLightCol;
uniform vec3 uFillLightCol;
uniform vec3 uEnvTopCol;
uniform vec3 uEnvHorizonCol;
uniform vec3 uAccentCol;
uniform vec3 uShieldHitDir;
uniform float uShieldHitTime;
uniform float uShieldHitStrength;

void main() {
  vec3 N = normalize(vWorldNorm);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 R = reflect(-V, N);
  float ndv = max(dot(N, V), 0.001);

  // High-gloss smoked obsidian glass Fresnel (razor-sharp mirror grazing reflections, dark mineral center)
  float fres = 0.055 + 0.945 * pow(1.0 - ndv, 4.4);

  // Crisp studio/hangar overhead fluorescent strip reflections on the smooth obsidian dome
  float strip = smoothstep(0.76, 0.97, sin(R.x * 7.2) * cos(R.z * 2.6)) * smoothstep(0.32, 0.86, R.y);
  float keySpec = pow(max(dot(N, normalize(V + normalize(uKeyLightDir))), 0.0), 180.0);
  float softSpec = pow(max(dot(N, normalize(V + normalize(uKeyLightDir))), 0.0), 28.0);
  vec3 envRefl = mix(uEnvHorizonCol * 0.45, uEnvTopCol * 0.65, clamp(R.y * 0.5 + 0.5, 0.0, 1.0));
  envRefl += uKeyLightCol * (strip * 1.45 + keySpec * 2.4 + softSpec * 0.22);

  vec3 glassBody = vec3(0.008, 0.013, 0.022);
  float baseGlow = exp(-max(0.0, vLocalPos.y - 0.335) * 18.0);
  vec3 col = glassBody + envRefl * (0.06 + fres * 0.95);
  col += uAccentCol * (baseGlow * 0.24 + fres * 0.14) * (0.75 + 0.45 * uBoost) * uAmpGlow;

  // Shield ripple crosses the cupola cleanly too
  if (uShieldHitTime >= 0.0 && uShieldHitTime < 1.35 && uShieldHitStrength > 0.005) {
    float angDist = acos(clamp(dot(normalize(vLocalPos), normalize(uShieldHitDir)), -1.0, 1.0));
    float waveFront = uShieldHitTime * 3.6;
    float fade = exp(-uShieldHitTime * 2.55) * uShieldHitStrength;
    float ring = exp(-pow((angDist - waveFront) * 9.5, 2.0));
    col += vec3(0.18, 0.98, 0.82) * ring * fade * 1.65;
  }

  // Dark smoked glass opacity thickening at grazing Fresnel angles while keeping 3-arch interior visible
  float alpha = clamp(mix(uCupolaOpacity * 0.62, 0.94, fres) + uCupolaOpacity * 0.22, 0.14, 0.95);
  gl_FragColor = vec4(col, alpha);
}
`;

// ==================== ETCHED ALIEN GLYPH CUPOLA COLLAR SHADER ====================

const S4_GLYPH_VS = `
varying vec3 vLocalPos;
varying vec2 vUv;
void main() {
  vLocalPos = position;
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const S4_GLYPH_FS = `
precision highp float;

varying vec3 vLocalPos;
varying vec2 vUv;

uniform float uTime;
uniform float uBoost;
uniform float uAmpGlow;
uniform vec3 uAccentCol;

const float PI = 3.14159265359;

float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  return length(pa - ba * h);
}

// Procedural S-4 Alien Edge-Glyphs (matching the 1st-person transparent arch symbology)
float evalAlienGlyph(vec2 p, float id) {
  float d = 1e5;
  int kind = int(mod(id, 6.0));
  if (kind == 0) {
    // Bifurcated diamond chevron + center dot
    d = min(d, segDist(p, vec2(-0.30, -0.22), vec2(0.0, 0.30)));
    d = min(d, segDist(p, vec2(0.30, -0.22), vec2(0.0, 0.30)));
    d = min(d, segDist(p, vec2(-0.18, -0.28), vec2(0.18, -0.28)));
    d = min(d, length(p - vec2(0.0, -0.04)) - 0.065);
  } else if (kind == 1) {
    // Split ring + vertical spine
    float ring = abs(length(p) - 0.24);
    if (abs(p.x) < 0.09 && p.y < 0.0) ring = 1.0;
    d = min(d, ring);
    d = min(d, segDist(p, vec2(0.0, -0.32), vec2(0.0, 0.32)));
    d = min(d, length(p - vec2(0.0, 0.33)) - 0.05);
  } else if (kind == 2) {
    // Three-pronged tuning fork glyph
    d = min(d, segDist(p, vec2(-0.26, 0.28), vec2(-0.26, -0.08)));
    d = min(d, segDist(p, vec2(0.26, 0.28), vec2(0.26, -0.08)));
    d = min(d, segDist(p, vec2(-0.26, -0.08), vec2(0.26, -0.08)));
    d = min(d, segDist(p, vec2(0.0, -0.32), vec2(0.0, 0.24)));
  } else if (kind == 3) {
    // Stepped orbital sigil
    d = min(d, segDist(p, vec2(-0.30, 0.22), vec2(0.30, 0.22)));
    d = min(d, segDist(p, vec2(-0.24, -0.22), vec2(0.24, -0.22)));
    d = min(d, segDist(p, vec2(-0.18, 0.22), vec2(0.18, -0.22)));
    d = min(d, length(p - vec2(-0.26, -0.02)) - 0.055);
    d = min(d, length(p - vec2(0.26, 0.02)) - 0.055);
  } else if (kind == 4) {
    // Triangle apex + inverted crescent bar
    d = min(d, segDist(p, vec2(0.0, 0.30), vec2(-0.28, -0.18)));
    d = min(d, segDist(p, vec2(0.0, 0.30), vec2(0.28, -0.18)));
    d = min(d, segDist(p, vec2(-0.28, -0.18), vec2(0.28, -0.18)));
    d = min(d, segDist(p, vec2(-0.16, -0.30), vec2(0.16, -0.30)));
  } else {
    // Dual parallel chevrons + core orb
    d = min(d, segDist(p, vec2(-0.26, 0.26), vec2(0.0, 0.02)));
    d = min(d, segDist(p, vec2(0.26, 0.26), vec2(0.0, 0.02)));
    d = min(d, segDist(p, vec2(-0.22, -0.26), vec2(0.0, -0.06)));
    d = min(d, segDist(p, vec2(0.22, -0.26), vec2(0.0, -0.06)));
    d = min(d, length(p - vec2(0.0, 0.24)) - 0.055);
  }
  return d;
}

void main() {
  float ang = atan(vLocalPos.x, -vLocalPos.z); // -PI..PI
  float uWrap = fract((ang + PI) / (2.0 * PI));
  float cells = 24.0;
  float cellId = floor(uWrap * cells);
  vec2 cellUv = vec2(fract(uWrap * cells) - 0.5, vUv.y - 0.5);

  float dGlyph = evalAlienGlyph(cellUv * vec2(1.05, 1.15), cellId);
  float stroke = 1.0 - smoothstep(0.032, 0.068, dGlyph);
  float halo = 1.0 - smoothstep(0.03, 0.16, dGlyph);

  // Fine upper and lower machined trim tracks bounding the glyphs
  float borderTrack = (1.0 - smoothstep(0.015, 0.042, abs(abs(cellUv.y) - 0.43))) * 0.72;

  // Symbiotic traveling energy wave circling the cupola collar
  float wave = 0.55 + 0.45 * sin(ang * 3.0 - uTime * (2.6 + uBoost * 4.5));
  float pulse = 0.85 + 0.15 * sin(uTime * 5.2 + cellId * 1.1);

  vec3 darkCollar = vec3(0.05, 0.065, 0.085);
  vec3 glyphCol = mix(uAccentCol, vec3(0.42, 1.0, 0.88), 0.35 + 0.35 * wave);
  glyphCol = mix(glyphCol, vec3(0.62, 0.58, 1.0), uBoost * 0.45);

  float emit = (stroke * 2.4 + halo * 0.55 + borderTrack * 0.65) * (0.72 + 0.58 * wave) * pulse * (0.85 + 0.55 * uBoost) * uAmpGlow;
  vec3 hdrCol = darkCollar + glyphCol * emit;

  gl_FragColor = vec4(hdrCol, 0.0);
}
`;

// ==================== EQUATORIAL PLASMA-HALO RIM SLIT SHADER ====================

const S4_PLASMA_RIM_VS = `
varying vec3 vLocalPos;
varying vec2 vUv;
void main() {
  vLocalPos = position;
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const S4_PLASMA_RIM_FS = `
precision highp float;

varying vec3 vLocalPos;
varying vec2 vUv;

uniform float uTime;
uniform float uBoost;
uniform float uAmpGlow;
uniform float uSpeed;
uniform vec3 uAccentCol;

void main() {
  float ang = atan(vLocalPos.x, -vLocalPos.z);
  float speedFac = clamp(uSpeed / 22.0, 0.0, 1.0);
  float energy = clamp(uBoost * 0.85 + speedFac * 0.45, 0.0, 1.35);

  // Traveling plasma field waves + standing harmonics inside the recessed equatorial slit
  float waveA = 0.5 + 0.5 * sin(ang * 6.0 - uTime * (3.2 + energy * 7.5));
  float waveB = 0.5 + 0.5 * cos(ang * 12.0 + uTime * (4.8 + energy * 9.0));
  float idlePulse = 0.78 + 0.22 * sin(uTime * 2.4 + ang * 2.0);
  float centerBand = 1.0 - smoothstep(0.08, 0.48, abs(vUv.y - 0.5));

  vec3 idleCol = mix(vec3(0.08, 0.68, 0.96), uAccentCol, 0.45);
  vec3 boostCol = mix(vec3(0.24, 0.90, 1.0), vec3(0.66, 0.30, 1.0), 0.55 + 0.45 * waveA);
  vec3 col = mix(idleCol, boostCol, clamp(energy, 0.0, 1.0));
  col = mix(col, vec3(0.86, 0.96, 1.0), centerBand * (0.25 + 0.45 * energy));

  float gain = (0.62 * idlePulse + energy * 1.65) * (0.65 + 0.35 * (waveA * 0.6 + waveB * 0.4)) * uAmpGlow;
  gl_FragColor = vec4(col * gain, 0.0);
}
`;

// ==================== ELEMENT-115 CHERENKOV CORE & GRAVITY PLUME SHADERS ====================

const S4_AMP_CORE_VS = `
varying vec3 vNorm;
varying vec3 vViewDir;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNorm = normalize(normalMatrix * normal);
  vViewDir = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

const S4_AMP_CORE_FS = `
precision highp float;

varying vec3 vNorm;
varying vec3 vViewDir;
varying vec2 vUv;

uniform float uTime;
uniform float uThrottle;
uniform float uAmpGlow;
uniform vec3 uAccentCol;

void main() {
  float ndv = clamp(abs(dot(normalize(vNorm), normalize(vViewDir))), 0.0, 1.0);
  float core = pow(ndv, 0.95);
  float shimmer = 0.90 + 0.10 * sin(uTime * 19.0 + vUv.x * 18.0);
  vec3 edgeCol = mix(vec3(0.08, 0.62, 1.0), uAccentCol, 0.35);
  vec3 hotCore = vec3(0.84, 0.97, 1.0);
  vec3 col = mix(edgeCol, hotCore, core);
  float gain = (1.05 + uThrottle * 1.45) * uAmpGlow * shimmer;
  gl_FragColor = vec4(col * gain, 0.0);
}
`;

const S4_PLUME_VS = `
varying vec2 vUv;
varying vec3 vLocalPos;
void main() {
  vUv = uv;
  vLocalPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const S4_PLUME_FS = `
precision highp float;

varying vec2 vUv;
varying vec3 vLocalPos;

uniform float uTime;
uniform float uThrottle;
uniform float uAmpGlow;
uniform float uIsCone;

void main() {
  if (uIsCone > 0.5) {
    // Sleek translucent Cherenkov gravity-wave cone beneath waveguide horn (keeps core rings crisp!)
    float along = clamp(vUv.y, 0.0, 1.0); // 1 at top near horn, 0 at bottom tip
    float fade = pow(along, 2.1) * (1.0 - smoothstep(0.88, 1.0, along));
    float ripples = 0.55 + 0.45 * sin(along * 28.0 + uTime * (14.0 + uThrottle * 16.0));
    vec3 col = mix(vec3(0.06, 0.46, 0.98), vec3(0.45, 0.92, 1.0), along * 0.85);
    float alpha = fade * ripples * (0.09 + uThrottle * 0.18) * clamp(uAmpGlow, 0.1, 2.2);
    gl_FragColor = vec4(col * (0.85 + uThrottle * 0.65), alpha);
  } else {
    // Crisp concentric gravitational phase-distortion disc right below the amplifier bell mouth
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;
    float rings = 0.5 + 0.5 * sin(r * 24.0 - uTime * (11.0 + uThrottle * 14.0));
    float ringFocus = smoothstep(0.28, 0.90, rings);
    float edgeMask = smoothstep(1.0, 0.30, r) * smoothstep(0.08, 0.28, r);
    float centerGlow = exp(-r * r * 11.0);
    vec3 col = mix(vec3(0.08, 0.64, 1.0), vec3(0.72, 0.96, 1.0), centerGlow * 0.85 + ringFocus * 0.25);
    float alpha = (edgeMask * (0.14 + 0.34 * ringFocus) + centerGlow * 0.32) * (0.28 + uThrottle * 0.38) * clamp(uAmpGlow, 0.1, 2.2);
    gl_FragColor = vec4(col * (0.95 + uThrottle * 0.75), alpha);
  }
}
`;

// ==================== TRANSPARENT SHIELD IMPACT ENERGY SHELL SHADER ====================

const S4_SHIELD_SHELL_VS = `
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNorm;
void main() {
  vLocalPos = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const S4_SHIELD_SHELL_FS = `
precision highp float;

varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNorm;

uniform float uTime;
uniform vec3 uShieldHitDir;
uniform float uShieldHitTime;
uniform float uShieldHitStrength;

void main() {
  if (uShieldHitTime < 0.0 || uShieldHitTime > 1.35 || uShieldHitStrength < 0.005) discard;
  vec3 N = normalize(vWorldNorm);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float ndv = abs(dot(N, V));
  float fres = pow(1.0 - ndv, 2.4);

  vec3 dir = normalize(vLocalPos + vec3(0.0001));
  float angDist = acos(clamp(dot(dir, normalize(uShieldHitDir)), -1.0, 1.0));
  float waveFront = uShieldHitTime * 3.6;
  float fade = exp(-uShieldHitTime * 2.4) * uShieldHitStrength;

  float ring = exp(-pow((angDist - waveFront) * 10.0, 2.0));
  float wake = smoothstep(waveFront + 0.14, waveFront - 0.15, angDist) * smoothstep(waveFront - 0.95, waveFront - 0.1, angDist);
  float ang = atan(vLocalPos.x, -vLocalPos.z);
  float hexGrid = 0.5 + 0.5 * sin(ang * 30.0) * cos(length(vLocalPos.xz) * 26.0 - uTime * 7.0);

  vec3 col = mix(vec3(0.08, 0.95, 0.74), vec3(0.55, 0.92, 1.0), ring);
  float alpha = clamp((ring * 0.82 + wake * (0.22 + 0.35 * hexGrid) + fres * 0.32 * (ring + wake)) * fade, 0.0, 0.92);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col * (1.8 + ring * 1.6), alpha);
}
`;

// ==================== GEOMETRY BUILDERS ====================

function buildUpperHullGeometry() {
  // Bottom-to-top profile -> outward & upward normals on FrontSide
  const pts = [
    new THREE.Vector2(1.482, 0.016),
    new THREE.Vector2(1.524, 0.017),
    new THREE.Vector2(1.550, 0.025),
    new THREE.Vector2(1.546, 0.043),
    new THREE.Vector2(1.512, 0.064),
    new THREE.Vector2(1.430, 0.090),
    new THREE.Vector2(1.310, 0.122),
    new THREE.Vector2(1.170, 0.160),
    new THREE.Vector2(1.030, 0.200),
    new THREE.Vector2(0.972, 0.222),
    new THREE.Vector2(0.950, 0.244),
    new THREE.Vector2(0.895, 0.286),
    new THREE.Vector2(0.844, 0.324),
    new THREE.Vector2(0.816, 0.346),
    new THREE.Vector2(0.774, 0.344),
    new THREE.Vector2(0.754, 0.312)
  ];
  const geo = new THREE.LatheGeometry(pts, 96);
  geo.computeVertexNormals();
  return geo;
}

function buildLowerHullGeometry() {
  // Center-bottom outward to equatorial lip -> outward & downward normals on FrontSide
  const pts = [
    new THREE.Vector2(0.000, -0.314),
    new THREE.Vector2(0.320, -0.310),
    new THREE.Vector2(0.460, -0.296),
    new THREE.Vector2(0.680, -0.274),
    new THREE.Vector2(0.880, -0.248),
    new THREE.Vector2(1.060, -0.204),
    new THREE.Vector2(1.240, -0.148),
    new THREE.Vector2(1.395, -0.092),
    new THREE.Vector2(1.508, -0.056),
    new THREE.Vector2(1.546, -0.039),
    new THREE.Vector2(1.550, -0.024),
    new THREE.Vector2(1.522, -0.017),
    new THREE.Vector2(1.482, -0.016)
  ];
  const geo = new THREE.LatheGeometry(pts, 96);
  geo.computeVertexNormals();
  return geo;
}

function buildEquatorialSlitGeometry() {
  const pts = [
    new THREE.Vector2(1.484, -0.019),
    new THREE.Vector2(1.504, -0.015),
    new THREE.Vector2(1.514, 0.000),
    new THREE.Vector2(1.504, 0.015),
    new THREE.Vector2(1.484, 0.019)
  ];
  const geo = new THREE.LatheGeometry(pts, 96);
  geo.computeVertexNormals();
  return geo;
}

function buildCupolaDomeGeometry() {
  const pts = [];
  const segs = 26;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const th = t * Math.PI * 0.5;
    const r = i === segs ? 0.0 : 0.778 * Math.pow(Math.cos(th), 0.93);
    const y = 0.334 + 0.386 * Math.pow(Math.sin(th), 0.88);
    pts.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(pts, 72);
  geo.computeVertexNormals();
  return geo;
}

function buildGlyphCollarGeometry() {
  // Slightly proud beveled ring wrapping the cupola collar seat
  const pts = [
    new THREE.Vector2(0.848, 0.320),
    new THREE.Vector2(0.824, 0.344),
    new THREE.Vector2(0.790, 0.354)
  ];
  const geo = new THREE.LatheGeometry(pts, 96);
  geo.computeVertexNormals();
  return geo;
}

function buildShieldShellGeometry() {
  // Closed outer lenticular energy bubble enveloping the saucer (+4% offset)
  const pts = [
    new THREE.Vector2(0.000, -0.440),
    new THREE.Vector2(0.660, -0.370),
    new THREE.Vector2(1.260, -0.220),
    new THREE.Vector2(1.615, -0.025),
    new THREE.Vector2(1.615, 0.030),
    new THREE.Vector2(1.350, 0.165),
    new THREE.Vector2(0.980, 0.320),
    new THREE.Vector2(0.760, 0.520),
    new THREE.Vector2(0.420, 0.700),
    new THREE.Vector2(0.000, 0.765)
  ];
  const geo = new THREE.LatheGeometry(pts, 64);
  geo.computeVertexNormals();
  return geo;
}

function buildWaveguideHornGeometry() {
  // Machined Element-115 stepped waveguide horn extending downward from gimbal pivot (y = 0 -> -0.265)
  // Ordered bottom-to-top so normals point cleanly outward
  const pts = [
    new THREE.Vector2(0.118, -0.236), // inner cavity rim
    new THREE.Vector2(0.156, -0.264), // inner chamfered bell lip
    new THREE.Vector2(0.184, -0.260), // outer bell mouth lip
    new THREE.Vector2(0.190, -0.232), // bell rim flange
    new THREE.Vector2(0.166, -0.185), // tapered nozzle skirt
    new THREE.Vector2(0.150, -0.145), // mid waveguide waist
    new THREE.Vector2(0.162, -0.125), // inductive rib ridge
    new THREE.Vector2(0.132, -0.095), // upper taper
    new THREE.Vector2(0.112, -0.045), // gimbal throat
    new THREE.Vector2(0.098, 0.020),  // upper actuator stem
    new THREE.Vector2(0.000, 0.032)   // top cap
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.computeVertexNormals();
  return geo;
}

function buildInteriorArchGeometry(arcSpanRad, insetScale, tubeRadius) {
  // Curved structural arch hugging strictly inside the oblate cupola dome curve (zero clipping!)
  const curvePts = [];
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const a = (u - 0.5) * arcSpanRad;
    const archElev = Math.sin(u * Math.PI); // 0 at base, 1 at arch crown
    const th = archElev * Math.PI * 0.41;
    const r = 0.778 * insetScale * Math.pow(Math.cos(th), 0.93);
    const y = 0.332 + 0.386 * insetScale * Math.pow(Math.sin(th), 0.88);
    curvePts.push(new THREE.Vector3(Math.sin(a) * r, y, -Math.cos(a) * r));
  }
  const curve = new THREE.CatmullRomCurve3(curvePts);
  return new THREE.TubeGeometry(curve, 24, tubeRadius, 8, false);
}

// ==================== SHARED BLENDING HELPER (SSR ALPHA-SAFE) ====================

function applyZeroAlphaBlend(mat, additive = false) {
  mat.transparent = true;
  mat.depthWrite = false;
  mat.blending = THREE.CustomBlending;
  mat.blendEquation = THREE.AddEquation;
  mat.blendSrc = THREE.SrcAlphaFactor;
  mat.blendDst = additive ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor;
  mat.blendEquationAlpha = THREE.AddEquation;
  mat.blendSrcAlpha = THREE.ZeroFactor;
  mat.blendDstAlpha = THREE.OneFactor;
}

function readVec3Like(v, out) {
  if (!v) return out;
  if (Array.isArray(v) || ArrayBuffer.isView(v)) {
    return out.set(v[0] || 0, v[1] || 0, v[2] || 0);
  }
  return out.set(v.x || 0, v.y || 0, v.z || 0);
}

// ==================== MAIN FACTORY ====================

export function createS4SaucerModel(options = {}) {
  const style = {
    ...DEFAULT_SAUCER_STYLE,
    ...(options.style || {})
  };
  const envPreset = SAUCER_ENVIRONMENTS[options.environment || 'cheyenne'] || SAUCER_ENVIRONMENTS.cheyenne;

  const disposables = { geos: [], mats: [] };
  const trackGeo = (g) => { disposables.geos.push(g); return g; };
  const trackMat = (m) => { disposables.mats.push(m); return m; };

  // Shared master uniforms synced across hull, trim, cupola, glyphs, plasma rim, and shield
  const shared = {
    uTime: { value: 0 },
    uMetallic: { value: style.hullMetallic },
    uRoughness: { value: style.hullRoughness },
    uWear: { value: style.hullWear },
    uCupolaOpacity: { value: style.cupolaOpacity },
    uAmpGlow: { value: style.ampGlow },
    uBoost: { value: 0 },
    uSpeed: { value: 0 },
    uDamageHeat: { value: 0 },
    uKeyLightDir: { value: new THREE.Vector3(...envPreset.keyDir).normalize() },
    uKeyLightCol: { value: new THREE.Vector3(...envPreset.keyCol) },
    uFillLightDir: { value: new THREE.Vector3(...envPreset.fillDir).normalize() },
    uFillLightCol: { value: new THREE.Vector3(...envPreset.fillCol) },
    uBounceCol: { value: new THREE.Vector3(...envPreset.bounceCol) },
    uEnvTopCol: { value: new THREE.Vector3(...envPreset.envTop) },
    uEnvHorizonCol: { value: new THREE.Vector3(...envPreset.envHorizon) },
    uEnvBottomCol: { value: new THREE.Vector3(...envPreset.envBottom) },
    uAccentCol: { value: new THREE.Vector3(...envPreset.accentCol) },
    uShieldHitDir: { value: new THREE.Vector3(0, 0.25, -1).normalize() },
    uShieldHitTime: { value: -1.0 },
    uShieldHitStrength: { value: 0.0 }
  };

  function makeHullMaterial(kind, tintHex) {
    const c = new THREE.Color(tintHex);
    return trackMat(new THREE.ShaderMaterial({
      vertexShader: S4_HULL_VS,
      fragmentShader: S4_HULL_FS,
      side: THREE.FrontSide,
      uniforms: {
        ...shared,
        uMaterialKind: { value: kind },
        uBaseTint: { value: new THREE.Vector3(c.r, c.g, c.b) }
      }
    }));
  }

  const hullMat = makeHullMaterial(0.0, 0x6f7782);
  const darkTrimMat = makeHullMaterial(1.0, 0x262d36);
  const lightTrimMat = makeHullMaterial(1.0, 0x4b5563);
  const copperTrimMat = makeHullMaterial(2.0, 0xa86f46);

  const cupolaMat = trackMat(new THREE.ShaderMaterial({
    vertexShader: S4_CUPOLA_VS,
    fragmentShader: S4_CUPOLA_FS,
    side: THREE.FrontSide,
    uniforms: { ...shared }
  }));
  applyZeroAlphaBlend(cupolaMat, false);

  const glyphMat = trackMat(new THREE.ShaderMaterial({
    vertexShader: S4_GLYPH_VS,
    fragmentShader: S4_GLYPH_FS,
    side: THREE.FrontSide,
    uniforms: { ...shared }
  }));

  const plasmaRimMat = trackMat(new THREE.ShaderMaterial({
    vertexShader: S4_PLASMA_RIM_VS,
    fragmentShader: S4_PLASMA_RIM_FS,
    side: THREE.FrontSide,
    uniforms: { ...shared }
  }));

  const shieldShellMat = trackMat(new THREE.ShaderMaterial({
    vertexShader: S4_SHIELD_SHELL_VS,
    fragmentShader: S4_SHIELD_SHELL_FS,
    side: THREE.FrontSide,
    uniforms: { ...shared }
  }));
  applyZeroAlphaBlend(shieldShellMat, true);

  const interiorArchGlowMat = trackMat(new THREE.ShaderMaterial({
    vertexShader: S4_AMP_CORE_VS,
    fragmentShader: S4_AMP_CORE_FS,
    side: THREE.FrontSide,
    uniforms: {
      uTime: shared.uTime,
      uThrottle: { value: 0.35 },
      uAmpGlow: shared.uAmpGlow,
      uAccentCol: shared.uAccentCol
    }
  }));

  // Scene hierarchy
  const root = new THREE.Group();
  root.name = 'S4_SportModel_Root';

  const hullGroup = new THREE.Group();
  hullGroup.name = 'S4_SportModel_HullGroup';
  root.add(hullGroup);

  // 1. Primary Lenticular Upper & Lower Hull Shells
  const upperHull = new THREE.Mesh(trackGeo(buildUpperHullGeometry()), hullMat);
  upperHull.name = 'S4_UpperHull';
  hullGroup.add(upperHull);

  const lowerHull = new THREE.Mesh(trackGeo(buildLowerHullGeometry()), hullMat);
  lowerHull.name = 'S4_LowerHull';
  hullGroup.add(lowerHull);

  // 2. Recessed Equatorial Plasma-Halo Rim Slit + 12 Machined Clamshell Bridges
  const plasmaRim = new THREE.Mesh(trackGeo(buildEquatorialSlitGeometry()), plasmaRimMat);
  plasmaRim.name = 'S4_EquatorialPlasmaRim';
  hullGroup.add(plasmaRim);

  const bridgeGeo = trackGeo(new THREE.BoxGeometry(0.055, 0.044, 0.068));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
    const bridge = new THREE.Mesh(bridgeGeo, darkTrimMat);
    bridge.position.set(Math.sin(a) * 1.505, 0.0, -Math.cos(a) * 1.505);
    bridge.rotation.y = -a;
    hullGroup.add(bridge);
  }

  // Forward sensor / optical beacon notch on the nose (-Z) flush with upper lenticular slope
  const noseBezel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.036, 0.13)), darkTrimMat);
  noseBezel.position.set(0, 0.088, -1.405);
  noseBezel.rotation.x = -0.25;
  hullGroup.add(noseBezel);

  const noseLens = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.015, 0.045)), interiorArchGlowMat);
  noseLens.position.set(0, 0.078, -1.462);
  noseLens.rotation.x = -0.25;
  hullGroup.add(noseLens);

  // 3. Three Dorsal Radial Field-Coil Radiator Vents (120-degree triad flush with upper deck slope)
  const dorsalAngles = [Math.PI, Math.PI / 3, -Math.PI / 3];
  const ventHousingGeo = trackGeo(new THREE.BoxGeometry(0.165, 0.034, 0.38));
  const ventCoreGeo = trackGeo(new THREE.BoxGeometry(0.095, 0.016, 0.31));
  const louverGeo = trackGeo(new THREE.BoxGeometry(0.128, 0.012, 0.022));
  for (let i = 0; i < 3; i++) {
    const a = dorsalAngles[i];
    const bay = new THREE.Group();
    bay.position.set(Math.sin(a) * 1.155, 0.156, -Math.cos(a) * 1.155);
    bay.rotation.y = -a;
    bay.rotation.x = -0.262; // slopes downward outward along -Z matching the upper hull!

    const housing = new THREE.Mesh(ventHousingGeo, darkTrimMat);
    bay.add(housing);

    const core = new THREE.Mesh(ventCoreGeo, interiorArchGlowMat);
    core.position.y = 0.013;
    bay.add(core);

    for (let k = -2; k <= 2; k++) {
      const louver = new THREE.Mesh(louverGeo, lightTrimMat);
      louver.position.set(0, 0.022, k * 0.058);
      bay.add(louver);
    }
    hullGroup.add(bay);
  }

  // 4. Cupola Collar Ring with Etched Glowing Alien Glyphs
  const glyphCollar = new THREE.Mesh(trackGeo(buildGlyphCollarGeometry()), glyphMat);
  glyphCollar.name = 'S4_AlienGlyphCollar';
  hullGroup.add(glyphCollar);

  // 5. Recessed Cockpit Interior + 3-Arch Transparent S-4 Cockpit Frame + Central E-115 Reactor Column
  const interiorGroup = new THREE.Group();
  interiorGroup.name = 'S4_CupolaInterior';
  hullGroup.add(interiorGroup);

  const deckBowl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.752, 0.72, 0.04, 48)), darkTrimMat);
  deckBowl.position.y = 0.312;
  interiorGroup.add(deckBowl);

  // 3 Interior structural arches nested cleanly inside the smoked obsidian dome
  const archSpecs = [
    { yaw: 0, span: 1.48, inset: 0.87 },
    { yaw: 2.02, span: 1.12, inset: 0.86 },
    { yaw: -2.02, span: 1.12, inset: 0.86 }
  ];
  for (const sp of archSpecs) {
    const archGrp = new THREE.Group();
    archGrp.rotation.y = sp.yaw;
    const outerArch = new THREE.Mesh(trackGeo(buildInteriorArchGeometry(sp.span, sp.inset, 0.022)), darkTrimMat);
    const glowRim = new THREE.Mesh(trackGeo(buildInteriorArchGeometry(sp.span * 0.96, sp.inset - 0.035, 0.008)), interiorArchGlowMat);
    archGrp.add(outerArch, glowRim);
    interiorGroup.add(archGrp);
  }

  // Central Element-115 Reactor Core Pedestal & Waveguide Spire inside the cupola
  const reactorBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.22, 0.10, 24)), lightTrimMat);
  reactorBase.position.y = 0.375;
  interiorGroup.add(reactorBase);

  const reactorCore = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.095, 1)), interiorArchGlowMat);
  reactorCore.position.y = 0.485;
  interiorGroup.add(reactorCore);

  const reactorRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.145, 0.014, 10, 32)), copperTrimMat);
  reactorRing.position.y = 0.485;
  reactorRing.rotation.x = Math.PI * 0.42;
  interiorGroup.add(reactorRing);

  // 6. Seamless Curved Smoked Obsidian-Glass Upper Cupola Dome (rendered after interior)
  const cupolaDome = new THREE.Mesh(trackGeo(buildCupolaDomeGeometry()), cupolaMat);
  cupolaDome.name = 'S4_CupolaDome';
  cupolaDome.renderOrder = 4;
  hullGroup.add(cupolaDome);

  // 7. Ventral Central Reactor Plate & Sculpted Forward Chin Weapon Hardpoint Fairing
  const bellyPlate = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.36, 0.39, 0.036, 36)), darkTrimMat);
  bellyPlate.position.y = -0.312;
  hullGroup.add(bellyPlate);

  const bellyCoreRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.24, 0.016, 10, 36)), copperTrimMat);
  bellyCoreRing.position.y = -0.326;
  bellyCoreRing.rotation.x = Math.PI * 0.5;
  hullGroup.add(bellyCoreRing);

  // Sculpted aerodynamic ventral chin fairing linking the lower hull seamlessly to chinMount at (0, -0.44, -1.18)
  const chinPylonGrp = new THREE.Group();
  const fairingStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.24, 0.18, 16)), darkTrimMat);
  fairingStem.scale.set(0.85, 1.0, 1.85);
  fairingStem.position.set(0, -0.255, -1.04);
  chinPylonGrp.add(fairingStem);

  const pylonCradle = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.125, 0.165, 0.14, 18)), lightTrimMat);
  pylonCradle.position.set(0, -0.37, -1.14);
  chinPylonGrp.add(pylonCradle);

  const turretRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.145, 0.018, 10, 24)), copperTrimMat);
  turretRing.rotation.x = Math.PI * 0.5;
  turretRing.position.set(0, -0.405, -1.14);
  chinPylonGrp.add(turretRing);

  const strutL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.028, 0.30, 10)), lightTrimMat);
  strutL.position.set(-0.145, -0.295, -1.06);
  strutL.rotation.set(0.45, 0, -0.32);
  const strutR = strutL.clone();
  strutR.position.x = 0.145;
  strutR.rotation.z = 0.32;
  chinPylonGrp.add(strutL, strutR);
  hullGroup.add(chinPylonGrp);

  // Exposed chinMount Group at exact required coordinate (0, -0.44, -1.18)
  const chinMount = new THREE.Group();
  chinMount.name = 'S4_ChinWeaponMount';
  chinMount.position.set(0, -0.44, -1.18);
  if (typeof options.chinWeaponScale === 'number') {
    chinMount.scale.setScalar(options.chinWeaponScale);
  }
  hullGroup.add(chinMount);

  // 8. Three Ventral Element-115 Gravity Amplifiers (120-degree equilateral triad)
  const ampCoords = [
    { x: 0.0, y: -0.262, z: 0.72, yaw: 0 },
    { x: -0.6235, y: -0.262, z: -0.36, yaw: (2 * Math.PI) / 3 },
    { x: 0.6235, y: -0.262, z: -0.36, yaw: -(2 * Math.PI) / 3 }
  ];

  const socketBezelGeo = trackGeo(new THREE.CylinderGeometry(0.245, 0.268, 0.068, 32, 1, true));
  const socketRimGeo = trackGeo(new THREE.TorusGeometry(0.242, 0.022, 10, 32));
  const socketBackGeo = trackGeo(new THREE.CylinderGeometry(0.23, 0.23, 0.04, 24));
  const yokeRingGeo = trackGeo(new THREE.TorusGeometry(0.198, 0.018, 10, 28));
  const trunnionGeo = trackGeo(new THREE.CylinderGeometry(0.020, 0.020, 0.46, 10));
  const hornGeo = trackGeo(buildWaveguideHornGeometry());
  const chokeRingGeo = trackGeo(new THREE.TorusGeometry(0.162, 0.014, 10, 28));
  const coreRingGeo = trackGeo(new THREE.TorusGeometry(0.128, 0.018, 12, 28));
  const coreDiscGeo = trackGeo(new THREE.SphereGeometry(0.088, 20, 14));
  const plumeDiscGeo = trackGeo(new THREE.PlaneGeometry(0.56, 0.56));
  const plumeConeGeo = trackGeo(new THREE.CylinderGeometry(0.145, 0.275, 0.34, 24, 1, true));

  const gravityAmps = [];
  for (let i = 0; i < 3; i++) {
    const cfg = ampCoords[i];
    const socketGrp = new THREE.Group();
    socketGrp.name = `S4_GravityAmp_${i}`;
    socketGrp.position.set(cfg.x, cfg.y, cfg.z);
    hullGroup.add(socketGrp);

    // Fixed recessed stator socket
    const bezel = new THREE.Mesh(socketBezelGeo, darkTrimMat);
    bezel.position.y = -0.01;
    const rim = new THREE.Mesh(socketRimGeo, lightTrimMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = -0.042;
    const back = new THREE.Mesh(socketBackGeo, darkTrimMat);
    back.position.y = 0.02;
    socketGrp.add(bezel, rim, back);

    // Articulated 2-axis gimbal yoke (outer X pitch -> inner Z roll)
    const outerGimbal = new THREE.Group();
    outerGimbal.position.y = -0.025;
    socketGrp.add(outerGimbal);

    const outerYokeRing = new THREE.Mesh(yokeRingGeo, lightTrimMat);
    outerYokeRing.rotation.x = Math.PI * 0.5;
    outerYokeRing.position.y = -0.04;
    const trunnionX = new THREE.Mesh(trunnionGeo, copperTrimMat);
    trunnionX.rotation.z = Math.PI * 0.5;
    trunnionX.position.y = -0.04;
    outerGimbal.add(outerYokeRing, trunnionX);

    const innerGimbal = new THREE.Group();
    outerGimbal.add(innerGimbal);

    const hornMesh = new THREE.Mesh(hornGeo, hullMat);
    innerGimbal.add(hornMesh);

    const chokeA = new THREE.Mesh(chokeRingGeo, copperTrimMat);
    chokeA.rotation.x = Math.PI * 0.5;
    chokeA.position.y = -0.132;
    const chokeB = new THREE.Mesh(chokeRingGeo, darkTrimMat);
    chokeB.rotation.x = Math.PI * 0.5;
    chokeB.scale.set(1.06, 1.06, 1.0);
    chokeB.position.y = -0.205;
    innerGimbal.add(chokeA, chokeB);

    // Per-amp Cherenkov core material so each amp can brighten independently with gimbal load
    const coreMat = trackMat(new THREE.ShaderMaterial({
      vertexShader: S4_AMP_CORE_VS,
      fragmentShader: S4_AMP_CORE_FS,
      side: THREE.FrontSide,
      uniforms: {
        uTime: shared.uTime,
        uThrottle: { value: 0.25 },
        uAmpGlow: shared.uAmpGlow,
        uAccentCol: shared.uAccentCol
      }
    }));

    const coreRing = new THREE.Mesh(coreRingGeo, coreMat);
    coreRing.rotation.x = Math.PI * 0.5;
    coreRing.position.y = -0.252;
    const coreBulb = new THREE.Mesh(coreDiscGeo, coreMat);
    coreBulb.scale.set(1.0, 0.52, 1.0);
    coreBulb.position.y = -0.218;
    innerGimbal.add(coreRing, coreBulb);

    // Gravity distortion disc & soft volumetric Cherenkov thrust cone
    const plumeDiscMat = trackMat(new THREE.ShaderMaterial({
      vertexShader: S4_PLUME_VS,
      fragmentShader: S4_PLUME_FS,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: shared.uTime,
        uThrottle: { value: 0.25 },
        uAmpGlow: shared.uAmpGlow,
        uIsCone: { value: 0.0 }
      }
    }));
    applyZeroAlphaBlend(plumeDiscMat, true);

    const plumeConeMat = trackMat(new THREE.ShaderMaterial({
      vertexShader: S4_PLUME_VS,
      fragmentShader: S4_PLUME_FS,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: shared.uTime,
        uThrottle: { value: 0.25 },
        uAmpGlow: shared.uAmpGlow,
        uIsCone: { value: 1.0 }
      }
    }));
    applyZeroAlphaBlend(plumeConeMat, true);

    const plumeDisc = new THREE.Mesh(plumeDiscGeo, plumeDiscMat);
    plumeDisc.rotation.x = Math.PI * 0.5;
    plumeDisc.position.y = -0.288;
    plumeDisc.renderOrder = 6;
    innerGimbal.add(plumeDisc);

    const plumeCone = new THREE.Mesh(plumeConeGeo, plumeConeMat);
    plumeCone.position.y = -0.43;
    plumeCone.renderOrder = 5;
    innerGimbal.add(plumeCone);

    gravityAmps.push({
      index: i,
      mountPos: new THREE.Vector3(cfg.x, cfg.y, cfg.z),
      socketGroup: socketGrp,
      outerGimbal,
      innerGimbal,
      hornMesh,
      coreMat,
      plumeMat: plumeDiscMat,
      plumeConeMat,
      plumeDisc,
      plumeCone,
      pitch: 0,
      roll: 0,
      throttle: 0.25
    });
  }

  // 9. Transient Shield Energy Shell (hidden unless shield impact ripple is active so normal pass stays spotless)
  const shieldShell = new THREE.Mesh(trackGeo(buildShieldShellGeometry()), shieldShellMat);
  shieldShell.name = 'S4_ShieldEnergyShell';
  shieldShell.visible = false;
  shieldShell.renderOrder = 8;
  hullGroup.add(shieldShell);

  // ==================== SPRING INERTIA STATE ====================

  const spring = {
    roll: 0,
    rollVel: 0,
    pitch: 0,
    pitchVel: 0,
    bobY: 0,
    bobYVel: 0,
    surgeZ: 0,
    surgeZVel: 0
  };

  const _tmpBasisMat = new THREE.Matrix4();
  const _vRight = new THREE.Vector3();
  const _vUp = new THREE.Vector3();
  const _vBack = new THREE.Vector3();
  const _vHit = new THREE.Vector3();

  function setStyle(partial = {}) {
    if (!partial || typeof partial !== 'object') return { ...style };
    if (Number.isFinite(partial.hullMetallic)) style.hullMetallic = Math.max(0, Math.min(1, partial.hullMetallic));
    if (Number.isFinite(partial.hullRoughness)) style.hullRoughness = Math.max(0.05, Math.min(0.95, partial.hullRoughness));
    if (Number.isFinite(partial.hullWear)) style.hullWear = Math.max(0, Math.min(1, partial.hullWear));
    if (Number.isFinite(partial.cupolaOpacity)) style.cupolaOpacity = Math.max(0.05, Math.min(1, partial.cupolaOpacity));
    if (Number.isFinite(partial.ampGlow)) style.ampGlow = Math.max(0, Math.min(2.5, partial.ampGlow));
    if (Number.isFinite(partial.bankSpring)) style.bankSpring = Math.max(0, Math.min(2.5, partial.bankSpring));

    shared.uMetallic.value = style.hullMetallic;
    shared.uRoughness.value = style.hullRoughness;
    shared.uWear.value = style.hullWear;
    shared.uCupolaOpacity.value = style.cupolaOpacity;
    shared.uAmpGlow.value = style.ampGlow;
    return { ...style };
  }

  function setEnvironment(envOrKey) {
    const env = typeof envOrKey === 'string'
      ? (SAUCER_ENVIRONMENTS[envOrKey] || SAUCER_ENVIRONMENTS.cheyenne)
      : envOrKey;
    if (!env) return;
    if (env.keyDir) readVec3Like(env.keyDir, shared.uKeyLightDir.value).normalize();
    if (env.keyCol) readVec3Like(env.keyCol, shared.uKeyLightCol.value);
    if (env.fillDir) readVec3Like(env.fillDir, shared.uFillLightDir.value).normalize();
    if (env.fillCol) readVec3Like(env.fillCol, shared.uFillLightCol.value);
    if (env.bounceCol) readVec3Like(env.bounceCol, shared.uBounceCol.value);
    if (env.envTop) readVec3Like(env.envTop, shared.uEnvTopCol.value);
    if (env.envHorizon) readVec3Like(env.envHorizon, shared.uEnvHorizonCol.value);
    if (env.envBottom) readVec3Like(env.envBottom, shared.uEnvBottomCol.value);
    if (env.accentCol) readVec3Like(env.accentCol, shared.uAccentCol.value);
  }

  function triggerShieldHit(localDir = [0, 0.25, -1], strength = 1.0) {
    readVec3Like(localDir, _vHit);
    if (_vHit.lengthSq() < 1e-6) _vHit.set(0, 0.25, -1);
    _vHit.normalize();
    shared.uShieldHitDir.value.copy(_vHit);
    shared.uShieldHitTime.value = 0.0;
    shared.uShieldHitStrength.value = Math.max(0.15, Math.min(1.6, Number(strength) || 1.0));
    shieldShell.visible = true;
  }

  function getChinMuzzleOffset(weaponId = 'lance', side = 0) {
    const s = chinMount.scale.x || 1.0;
    const base = chinMount.position;
    if (weaponId === 'lance') {
      return new THREE.Vector3(base.x + side * 0.26 * s, base.y, base.z - 1.18 * s);
    }
    if (weaponId === 'arc') {
      return new THREE.Vector3(base.x, base.y - 0.02 * s, base.z - 1.18 * s);
    }
    if (weaponId === 'prism') {
      return new THREE.Vector3(base.x + side * 0.14 * s, base.y + 0.04 * s, base.z - 0.78 * s);
    }
    if (weaponId === 'orb') {
      return new THREE.Vector3(base.x, base.y + 0.04 * s, base.z - 0.70 * s);
    }
    return new THREE.Vector3(base.x, base.y, base.z - 1.12 * s);
  }

  function stepSpring(val, vel, target, stiffness, damping, dt) {
    const acc = (target - val) * stiffness - vel * damping;
    const nextVel = vel + acc * dt;
    const nextVal = val + nextVel * dt;
    return [nextVal, nextVel];
  }

  function update(dt, time, flight = {}) {
    const safeDt = Math.max(0.0, Math.min(0.05, Number(dt) || 0.016));
    shared.uTime.value = Number.isFinite(time) ? time : (shared.uTime.value + safeDt);

    const thrust = Math.max(-1.5, Math.min(1.5, Number(flight.thrust) || 0));
    const strafe = Math.max(-1.5, Math.min(1.5, Number(flight.strafe) || 0));
    const vert = Math.max(-1.5, Math.min(1.5, Number(flight.vert) || 0));
    const yawRate = Math.max(-3.0, Math.min(3.0, Number(flight.yawRate) || 0));
    const pitchRate = Math.max(-3.0, Math.min(3.0, Number(flight.pitchRate) || 0));
    const speed = Math.max(0, Number(flight.speed) || 0);
    const boost = Math.max(0, Math.min(1.5, Number(flight.boost) || 0));
    const damageHeat = Math.max(0, Math.min(1.5, Number(flight.damageHeat) || 0));

    shared.uBoost.value += (boost - shared.uBoost.value) * Math.min(1, safeDt * 8.0);
    shared.uSpeed.value += (speed - shared.uSpeed.value) * Math.min(1, safeDt * 7.0);
    shared.uDamageHeat.value += (damageHeat - shared.uDamageHeat.value) * Math.min(1, safeDt * 6.0);

    // Advance shield impact ripple timer
    if (shared.uShieldHitTime.value >= 0.0) {
      shared.uShieldHitTime.value += safeDt;
      if (shared.uShieldHitTime.value > 1.38) {
        shared.uShieldHitTime.value = -1.0;
        shared.uShieldHitStrength.value = 0.0;
        shieldShell.visible = false;
      } else {
        shieldShell.visible = true;
      }
    }

    // Visual banking, pitching & vertical hover-bob inertia spring on hullGroup
    const springGain = style.bankSpring;
    const stiffness = 36.0 * (0.45 + 0.55 * Math.max(0.25, springGain));
    const damping = 9.2 * (0.55 + 0.45 * Math.max(0.25, springGain));

    // Banking into strafe & yawRate (right strafe -> bank right wing down -> -Z roll)
    const targetRoll = THREE.MathUtils.clamp((-strafe * 0.24 + yawRate * 0.16) * springGain, -0.44, 0.44);
    // Forward thrust pitches nose slightly down (-X); climb / pitchRate offsets smoothly
    const targetPitch = THREE.MathUtils.clamp((-thrust * 0.15 - boost * 0.08 + pitchRate * 0.11 + vert * 0.06) * springGain, -0.32, 0.32);
    // Organic hover-bob at idle + vertical acceleration lag
    const speedQuiet = 1.0 - Math.min(0.65, speed / 30.0);
    const hoverWave = (Math.sin(shared.uTime.value * 2.15) * 0.042 + Math.cos(shared.uTime.value * 3.4) * 0.016) * speedQuiet;
    const targetBobY = (hoverWave - vert * 0.085) * Math.max(0.2, springGain);
    const targetSurgeZ = (thrust * 0.055 + boost * 0.075) * Math.max(0.2, springGain);

    [spring.roll, spring.rollVel] = stepSpring(spring.roll, spring.rollVel, targetRoll, stiffness, damping, safeDt);
    [spring.pitch, spring.pitchVel] = stepSpring(spring.pitch, spring.pitchVel, targetPitch, stiffness, damping, safeDt);
    [spring.bobY, spring.bobYVel] = stepSpring(spring.bobY, spring.bobYVel, targetBobY, 28.0, 7.6, safeDt);
    [spring.surgeZ, spring.surgeZVel] = stepSpring(spring.surgeZ, spring.surgeZVel, targetSurgeZ, 30.0, 8.2, safeDt);

    hullGroup.rotation.set(spring.pitch, 0, spring.roll);
    hullGroup.position.set(0, spring.bobY, spring.surgeZ);

    // Subtle interior reactor animation
    reactorCore.rotation.y = shared.uTime.value * (1.2 + shared.uBoost.value * 2.4);
    reactorCore.rotation.x = Math.sin(shared.uTime.value * 1.7) * 0.25;
    reactorRing.rotation.z = -shared.uTime.value * (1.8 + shared.uBoost.value * 3.0);
    interiorArchGlowMat.uniforms.uThrottle.value = 0.28 + shared.uBoost.value * 0.72;

    // Articulated Element-115 Gravity Amplifier Gimbal Vectoring + Plume Intensity
    // Horns tilt OPPOSITE local acceleration (thrust forward -Z => nozzle aims aft +Z => +X rotation!)
    const basePitch = THREE.MathUtils.clamp((thrust * 0.44 + boost * 0.24), -0.58, 0.62);
    const baseRoll = THREE.MathUtils.clamp((strafe * 0.44), -0.58, 0.58);
    const baseThrottle = THREE.MathUtils.clamp(
      0.22 + Math.abs(thrust) * 0.42 + Math.abs(strafe) * 0.28 + Math.max(0, vert) * 0.48 - Math.max(0, -vert) * 0.12 + boost * 0.85,
      0.08,
      1.65
    );

    const gimbalLerp = Math.min(1, safeDt * 12.0);
    for (let i = 0; i < gravityAmps.length; i++) {
      const amp = gravityAmps[i];
      // Differential yaw torque bias: tangential deflection around center axis
      const tx = -amp.mountPos.z;
      const tz = amp.mountPos.x;
      const yawPitchBias = tz * yawRate * 0.14;
      const yawRollBias = -tx * yawRate * 0.14;
      const microStabX = Math.sin(shared.uTime.value * 6.5 + i * 2.1) * 0.022;
      const microStabZ = Math.cos(shared.uTime.value * 5.8 + i * 2.4) * 0.022;

      const tPitch = THREE.MathUtils.clamp(basePitch + yawPitchBias + microStabX, -0.62, 0.62);
      const tRoll = THREE.MathUtils.clamp(baseRoll + yawRollBias + microStabZ, -0.62, 0.62);

      // Individual amplifier differential load brightening (e.g. aft amp works harder pitching up, lateral amps work harder strafing)
      const diffLoad = Math.max(0, (amp.mountPos.x * -strafe * 0.25) + (amp.mountPos.z * thrust * 0.20));
      const tThrottle = THREE.MathUtils.clamp(baseThrottle + diffLoad, 0.08, 1.85);

      amp.pitch += (tPitch - amp.pitch) * gimbalLerp;
      amp.roll += (tRoll - amp.roll) * gimbalLerp;
      amp.throttle += (tThrottle - amp.throttle) * gimbalLerp;

      amp.outerGimbal.rotation.x = amp.pitch;
      amp.innerGimbal.rotation.z = amp.roll;

      amp.coreMat.uniforms.uThrottle.value = amp.throttle;
      amp.plumeMat.uniforms.uThrottle.value = amp.throttle;
      amp.plumeConeMat.uniforms.uThrottle.value = amp.throttle;

      const discScale = 0.72 + amp.throttle * 0.56;
      amp.plumeDisc.scale.set(discScale, discScale, 1.0);
      const coneLen = 0.55 + amp.throttle * 0.85;
      const coneRad = 0.82 + amp.throttle * 0.28;
      amp.plumeCone.scale.set(coneRad, coneLen, coneRad);
      amp.plumeCone.position.y = -0.26 - 0.17 * coneLen;
    }
  }

  function syncToShip(pos, basis) {
    if (pos) {
      if (Array.isArray(pos) || ArrayBuffer.isView(pos)) {
        root.position.set(pos[0] || 0, pos[1] || 0, pos[2] || 0);
      } else {
        root.position.set(pos.x || 0, pos.y || 0, pos.z || 0);
      }
    }
    if (basis && basis.right && basis.up && basis.fwd) {
      readVec3Like(basis.right, _vRight);
      readVec3Like(basis.up, _vUp);
      readVec3Like(basis.fwd, _vBack).multiplyScalar(-1);
      _tmpBasisMat.makeBasis(_vRight, _vUp, _vBack);
      root.quaternion.setFromRotationMatrix(_tmpBasisMat);
    }
  }

  function dispose() {
    for (const g of disposables.geos) g.dispose();
    for (const m of disposables.mats) m.dispose();
    disposables.geos.length = 0;
    disposables.mats.length = 0;
  }

  return {
    root,
    hullGroup,
    chinMount,
    gravityAmps,
    uniforms: shared,
    getChinMuzzleOffset,
    setStyle,
    setEnvironment,
    triggerShieldHit,
    update,
    syncToShip,
    dispose
  };
}
