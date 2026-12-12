// Coronado Cowboys: 100% Procedural Three.js Geometry & GLSL Shader World Builder for Area 51
// ZERO prebaked textures, ZERO PNG sprites, ZERO static image assets.
// Seamlessly transitions from 1995 Descent 1/2 Industrial Black-Site Mine (Stratum I)
// -> Breached Excavation (Stratum II) -> Diablo 1/2 Gothic Cathedral Catacombs (Stratum III)
// -> Ground Zero: The Accidental Portal to Hell (Stratum IV) -> Vault 18 Inverted CVN-65 Reveal.

import * as THREE from 'three';
import { createFresnelPlasmaMaterial, makeTeardropDiamondGeometry } from './area51WeaponRig.js';
import { buildCarvedRockFloorRig } from './area51CarvedRock.js';
import { createS4SaucerModel } from './area51SaucerModel.js';

// ==================== 100% PROCEDURAL WORLD-SPACE GLSL SURFACE SHADERS ====================
const PROC_SURF_VS = `
uniform float uTime;
uniform float uPeristalsis;
uniform float uWarp;
uniform float uHorizonBend;
varying vec3 vWorldPos;
varying vec3 vWorldNorm;

float vHeartbeat(float t) {
  float cyc = fract(t * 0.72);
  return exp(-pow((cyc - 0.14) * 14.0, 2.0)) + 0.68 * exp(-pow((cyc - 0.31) * 16.0, 2.0));
}

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec3 wn = normalize(mat3(modelMatrix) * normal);

  // Peristaltic breathing & organic wall warp on deep strata (0 on Floor 1 sharp geometry!)
  if (uPeristalsis > 0.01 || uWarp > 0.01) {
    float hb = vHeartbeat(uTime - wp.z * 0.022);
    float wave = sin(wp.z * 0.28 - uTime * 2.1) * 0.42 + cos(wp.x * 0.26 + wp.y * 0.24 - uTime * 1.45) * 0.32 + hb * 0.48;
    float lobe = (sin(wp.x * 0.38 + wp.z * 0.31) * cos(wp.y * 0.34 - wp.z * 0.22)) * 0.58;
    float disp = wave * uPeristalsis * 0.55 + lobe * uWarp * 0.52;
    wp.xyz += wn * disp;
    // Perturb world normal analytically so Sobel ink edges breathe and ripple with the tissue!
    vec3 pert = vec3(
      cos(wp.x * 0.38 + wp.z * 0.31 - uTime * 1.1),
      sin(wp.y * 0.34 - wp.z * 0.22 + uTime * 0.9),
      cos(wp.z * 0.28 - uTime * 2.1)
    ) * (0.14 * uPeristalsis + 0.18 * uWarp);
    wn = normalize(wn + pert);
  }

  vWorldPos = wp.xyz;
  vWorldNorm = wn;
  vec4 viewPos = viewMatrix * wp;
  // Phased non-Euclidean horizon bend (Floor 5 Boss Phases 2-3): 0.0 displacement inside d < 18 so near-field combat stays 100% honest!
  if (uHorizonBend > 0.00001) {
    float farD = max(0.0, length(viewPos.xyz) - 18.0);
    viewPos.y += uHorizonBend * farD * farD;
  }
  gl_Position = projectionMatrix * viewPos;
}`;

function createProceduralSurfaceMaterial({
  mode = 0, // 0 = sharp industrial panels, 1 = fractured basalt, 2 = calcified ossuary, 3 = living Voronoi viscera
  baseColor = [0.78, 0.76, 0.72],
  darkColor = [0.34, 0.35, 0.39],
  emberStrength = 0.0,
  peristalsis = 0.0,
  warp = 0.0,
  nerveStrength = 0.0,
  side = THREE.FrontSide
} = {}) {
  return new THREE.ShaderMaterial({
    side,
    uniforms: {
      uTime: { value: 0 },
      uMode: { value: mode },
      uBaseColor: { value: new THREE.Vector3(...baseColor) },
      uDarkColor: { value: new THREE.Vector3(...darkColor) },
      uEmberStrength: { value: emberStrength },
      uPeristalsis: { value: peristalsis },
      uWarp: { value: warp },
      uHorizonBend: { value: 0.0 },
      uNerveStrength: { value: nerveStrength },
      uShipLightPos: { value: new THREE.Vector3(0, 0, -2) },
      uFlarePos: { value: new THREE.Vector3(0, -999, 0) },
      uFlareInt: { value: 0.0 },
      uHellLightPos: { value: new THREE.Vector3(0, -18, -140) }
    },
    vertexShader: PROC_SURF_VS,
    fragmentShader: `
precision highp float;
varying vec3 vWorldPos;
varying vec3 vWorldNorm;

uniform float uTime;
uniform int uMode;
uniform vec3 uBaseColor;
uniform vec3 uDarkColor;
uniform float uEmberStrength;
uniform float uPeristalsis;
uniform float uWarp;
uniform float uNerveStrength;
uniform vec3 uShipLightPos;
uniform vec3 uFlarePos;
uniform float uFlareInt;
uniform vec3 uHellLightPos;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x),
        mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
        mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}
float fbm3(vec3 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise3(p);
    p = p * 2.07 + vec3(13.1, 7.7, 5.3);
    a *= 0.5;
  }
  return v;
}
vec2 voronoi2(vec2 x) {
  vec2 n = floor(x);
  vec2 f = fract(x);
  float md1 = 8.0, md2 = 8.0;
  for (int j = -1; j <= 1; j++)
  for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j));
    vec2 o = vec2(hash12(n + g + vec2(0.0, 1.7)), hash12(n + g + vec2(5.3, 2.9)));
    o = 0.5 + 0.42 * sin(uTime * 1.55 + 6.2831 * o);
    vec2 r = g + o - f;
    float d = dot(r, r);
    if (d < md1) { md2 = md1; md1 = d; }
    else if (d < md2) { md2 = d; }
  }
  return vec2(sqrt(md1), sqrt(md2) - sqrt(md1));
}
float heartbeat(float t) {
  float cyc = fract(t * 0.72);
  return exp(-pow((cyc - 0.14) * 14.0, 2.0)) + 0.68 * exp(-pow((cyc - 0.31) * 16.0, 2.0));
}

void main() {
  vec3 N = normalize(vWorldNorm);
  if (!gl_FrontFacing) N = -N;
  vec3 P = vWorldPos;

  vec3 an = abs(N);
  vec2 uv = (an.y > an.x && an.y > an.z) ? P.xz : ((an.x > an.z) ? P.zy : P.xy);

  float pat = 1.0;
  float emberCrack = 0.0;
  vec3 bioEmis = vec3(0.0);
  vec3 albedo = uBaseColor;

  if (uMode == 0) {
    // FLOOR 1 COLD STORAGE: Crisp riveted titanium bulkheads + overhead fluorescent strips
    vec2 cell = fract(uv * 0.28);
    float seam = smoothstep(0.018, 0.05, min(min(cell.x, 1.0 - cell.x), min(cell.y, 1.0 - cell.y)));
    float subGrid = smoothstep(0.015, 0.04, abs(fract(uv.x * 0.56) - 0.5));
    float grit = fbm3(P * 0.32);
    pat = mix(0.54, 1.0, seam) * mix(0.90, 1.0, subGrid) * (0.86 + grit * 0.22);
    albedo = mix(uDarkColor, uBaseColor, clamp(pat, 0.0, 1.0));
    float fluor = smoothstep(0.78, 0.94, -N.y) * smoothstep(0.28, 0.10, abs(fract(P.z * 0.12) - 0.5));
    bioEmis += vec3(0.55, 0.92, 0.85) * fluor * 0.42;
  } else if (uMode == 1) {
    // FLOOR 2 FRACTURED EXCAVATION: Split basalt strata + glowing mineral fissures
    float strata = sin(P.y * 1.45 + fbm3(P * 0.24) * 5.2) * 0.5 + 0.5;
    float crackN = abs(fbm3(P * 0.35) - 0.5);
    float crack = smoothstep(0.025, 0.095, crackN);
    pat = mix(0.36, 0.96, crack) * (0.72 + strata * 0.30);
    emberCrack = (1.0 - smoothstep(0.0, 0.048, crackN)) * uEmberStrength;
    albedo = mix(uDarkColor, uBaseColor, clamp(pat, 0.0, 1.0));
  } else if (uMode == 2) {
    // FLOOR 3 CALCIFIED OSSUARY: Carved bone-stone blocks + crimson tendon veins
    float row = floor(uv.y * 0.55);
    vec2 bUv = vec2(fract(uv.x * 0.32 + mod(row, 2.0) * 0.5), fract(uv.y * 0.55));
    float mortar = smoothstep(0.03, 0.085, min(min(bUv.x, 1.0 - bUv.x), min(bUv.y, 1.0 - bUv.y)));
    float blockTone = 0.80 + 0.24 * hash31(vec3(floor(uv.x * 0.32 + mod(row, 2.0) * 0.5), row, floor(P.z * 0.1)));
    float soot = fbm3(P * 0.26);
    pat = mix(0.32, 1.0, mortar) * blockTone * (0.78 + soot * 0.28);
    float deepCr = 1.0 - smoothstep(0.0, 0.045, abs(fbm3(P * 0.28) - 0.52));
    emberCrack = deepCr * uEmberStrength;
    albedo = mix(uDarkColor, uBaseColor, clamp(pat, 0.0, 1.0));
  } else {
    // FLOORS 4 & 5 LIVING ALIEN ORGANISM: Voronoi cellular membrane + pulsing bioluminescent nerve veins!
    vec2 vor = voronoi2(uv * (0.34 + 0.08 * uWarp) + vec2(0.0, -uTime * 0.14 * uPeristalsis));
    float cellMembrane = smoothstep(0.04, 0.25, vor.y);
    float veinLine = 1.0 - smoothstep(0.0, 0.12, vor.y);
    float hb = heartbeat(uTime - P.z * 0.02);
    float nerveWave = pow(max(0.0, sin(P.z * 0.26 - uTime * 4.2 + vor.x * 5.0)), 5.0) * uNerveStrength;

    albedo = mix(uDarkColor, uBaseColor, cellMembrane);
    albedo = mix(albedo, vec3(0.18, 0.05, 0.26), smoothstep(0.45, 0.95, vor.x) * 0.50);

    vec3 veinHue = mix(
      vec3(1.0, 0.12, 0.42),
      vec3(0.14, 1.0, 0.68),
      0.5 + 0.5 * sin(P.z * 0.14 + uTime * 1.5)
    );
    bioEmis += veinHue * veinLine * (0.32 + 0.92 * nerveWave + 0.45 * hb * uPeristalsis) * 0.85;
  }

  // Multi-source lighting
  vec3 hemi = mix(vec3(0.28, 0.27, 0.30), vec3(0.76, 0.74, 0.70), N.y * 0.5 + 0.5);
  vec3 sunDir = normalize(vec3(0.32, 0.85, 0.42));
  float diff = max(dot(N, sunDir), 0.0) * 0.50;

  vec3 toShip = uShipLightPos - P;
  float shipDist = length(toShip);
  vec3 shipDir = toShip / max(0.001, shipDist);
  float shipAtt = clamp(1.0 - shipDist / 50.0, 0.0, 1.0);
  float shipDiff = max(dot(N, shipDir), 0.0) * shipAtt * shipAtt * 1.25;

  vec3 toFl = uFlarePos - P;
  float flDist = length(toFl);
  float flAtt = clamp(1.0 - flDist / 42.0, 0.0, 1.0) * uFlareInt;
  float flDiff = max(dot(N, toFl / max(0.001, flDist)), 0.0) * flAtt * 0.95;

  vec3 toHell = uHellLightPos - P;
  float hellDist = length(toHell);
  float hellAtt = clamp(1.0 - hellDist / 96.0, 0.0, 1.0);
  float hellPulse = 0.88 + 0.12 * sin(uTime * 3.1 + P.z * 0.08);
  float hellDiff = (0.35 + 0.65 * max(dot(N, toHell / max(0.001, hellDist)), 0.0)) * hellAtt * hellPulse;

  vec3 lit = albedo * (hemi * 0.66 + vec3(diff + shipDiff + flDiff));
  lit += albedo * vec3(0.42, 0.22, 0.20) * (hellDiff * 0.85);

  // PBR micro-specular & Fresnel rim highlights across all strata (metallic titanium -> basalt -> wet alien viscera)
  float ndv = max(dot(N, shipDir), 0.0);
  float rim = pow(1.0 - ndv, 3.0) * shipAtt;
  if (uMode == 0) {
    float metalSpec = pow(ndv, 32.0) * shipAtt * 0.62 * pat;
    lit += vec3(0.72, 0.88, 1.0) * metalSpec + vec3(0.24, 0.56, 0.82) * rim * 0.24;
  } else if (uMode == 1 || uMode == 2) {
    float stoneSpec = pow(ndv, 18.0) * shipAtt * 0.34 * pat;
    lit += vec3(0.95, 0.72, 0.52) * stoneSpec + vec3(0.82, 0.32, 0.14) * rim * 0.22;
  } else {
    float wetSpec = pow(ndv, 26.0) * shipAtt * 0.95;
    vec3 fresCol = mix(vec3(0.95, 0.18, 0.45), vec3(0.25, 0.95, 0.82), 0.5 + 0.5 * sin(P.z * 0.12 - uTime));
    lit += vec3(1.0, 0.88, 0.94) * wetSpec + fresCol * rim * 0.48;
  }

  lit += bioEmis;
  if (emberCrack > 0.02) {
    float flick = 0.75 + 0.25 * sin(uTime * 4.5 + P.x * 0.7 + P.z * 0.5);
    lit = mix(lit, vec3(1.0, 0.14, 0.02), clamp(emberCrack * flick, 0.0, 0.95));
  }

  gl_FragColor = vec4(lit, 1.0);
}`
  });
}

/** 100% Procedural GLSL Voronoi Cracking Lava / Hellfire Magma Lake Shader */
function createMagmaMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 } },
    vertexShader: PROC_SURF_VS,
    fragmentShader: `
precision highp float;
varying vec3 vWorldPos;
uniform float uTime;

vec2 hash22(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}
float voronoiEdge(vec2 x) {
  vec2 n = floor(x), f = fract(x);
  float md = 8.0, md2 = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash22(n + g);
      o = 0.5 + 0.42 * sin(uTime * 0.45 + 6.2831 * o);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) { md2 = md; md = d; }
      else if (d < md2) { md2 = d; }
    }
  }
  return sqrt(md2) - sqrt(md);
}

void main() {
  vec2 p = vWorldPos.xz * 0.14 + vec2(0.0, uTime * 0.08);
  float edge = voronoiEdge(p);
  float vein = 1.0 - smoothstep(0.03, 0.26, edge);
  float pulse = 0.80 + 0.20 * sin(uTime * 2.2 + vWorldPos.x * 0.18 + vWorldPos.z * 0.14);
  // Cooled basalt crust = dark obsidian; molten veins = pure vivid crimson-red signal for Pass 2 hellfire!
  vec3 crust = vec3(0.06, 0.055, 0.065);
  vec3 magma = vec3(1.0, 0.12 + vein * 0.16, 0.02);
  vec3 col = mix(crust, magma, clamp(vein * 1.15 * pulse, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}`
  });
}

/** 100% Procedural GLSL Animated Hellfire Flame Shader for Hanging Cathedral Braziers */
function createHellfireFlameMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
varying vec2 vUv;
uniform float uTime;
void main() {
  vUv = uv;
  vec3 pos = position;
  float sway = sin(uTime * 6.5 + pos.y * 2.4 + position.x * 3.0) * 0.18 * vUv.y;
  pos.x += sway;
  pos.z += cos(uTime * 5.2 + pos.y * 2.8) * 0.15 * vUv.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}`,
    fragmentShader: `
precision highp float;
varying vec2 vUv;
uniform float uTime;
void main() {
  float flick = 0.72 + 0.28 * sin(uTime * 11.0 + vUv.y * 9.0 + vUv.x * 6.2831);
  // Vivid crimson-amber signal (r >> g, b) triggers blazing hellfire glow in Pass 2!
  vec3 col = vec3(1.0, 0.18 * flick, 0.02);
  gl_FragColor = vec4(col, 1.0);
}`
  });
}

/** 100% Procedural GLSL Swirling Portal to Hell Dimensional Vortex Shader */
function createHellPortalMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uStabilized: { value: 0 } },
    vertexShader: `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uStabilized;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1,0)), f.x),
    mix(hash21(i + vec2(0,1)), hash21(i + vec2(1,1)), f.x),
    f.y
  );
}

void main() {
  vec2 uv = vUv * 2.0 - 1.0;
  float r = length(uv);
  float ang = atan(uv.y, uv.x);
  // Twisting abyssal spiral vortex
  float twist = ang + 4.8 * (1.0 - smoothstep(0.0, 1.0, r)) - uTime * 1.4;
  float arms = sin(twist * 5.0 + noise2(vec2(r * 6.0 - uTime * 1.8, ang * 2.0)) * 3.5) * 0.5 + 0.5;
  float rings = sin(r * 22.0 - uTime * 4.2) * 0.5 + 0.5;
  float eyeVoid = smoothstep(0.14, 0.34, r);
  float rimFlare = smoothstep(0.55, 0.94, r) * (1.0 - smoothstep(0.94, 1.02, r));

  // Unstabilized = pure roaring crimson-orange Hell Vortex; Stabilized (Rift Core shattered) = emerald-gold tear!
  vec3 hellCol = mix(vec3(0.04, 0.01, 0.02), vec3(1.0, 0.14, 0.02), clamp(arms * 0.78 + rings * 0.25 + rimFlare * 0.9, 0.0, 1.0) * eyeVoid);
  vec3 openCol = mix(vec3(0.02, 0.06, 0.05), vec3(0.05, 1.0, 0.55), clamp(arms * 0.65 + rings * 0.4 + rimFlare, 0.0, 1.0) * eyeVoid);
  vec3 col = mix(hellCol, openCol, uStabilized);
  gl_FragColor = vec4(col, 1.0);
}`
  });
}

/** 100% Procedural GLSL Tracking Wall Eye Iris Shader (faces local +Z so lookAt(camera) tracks the player!) */
function createWallEyeMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uMorph: { value: 0.7 } },
    vertexShader: `
varying vec3 vLocalNorm;
void main() {
  vLocalNorm = normalize(normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: `
precision highp float;
varying vec3 vLocalNorm;
uniform float uTime;
uniform float uMorph;
void main() {
  vec3 N = normalize(vLocalNorm);
  float cyc = fract(uTime * 0.72);
  float hb = exp(-pow((cyc - 0.14) * 14.0, 2.0)) + 0.68 * exp(-pow((cyc - 0.31) * 16.0, 2.0));
  float gaze = N.z;
  float irisRing = smoothstep(0.68, 0.76, gaze);
  float dilate = 0.905 - 0.038 * hb;
  float pupil = smoothstep(dilate, dilate + 0.025, gaze);
  float fibers = 0.72 + 0.28 * sin(atan(N.y, N.x) * 26.0 + uTime * 2.2);
  vec3 irisCol = mix(vec3(1.0, 0.56, 0.08), vec3(0.14, 1.0, 0.74), clamp(uMorph, 0.0, 1.0)) * fibers;
  vec3 sclera = mix(vec3(0.76, 0.22, 0.28), vec3(0.92, 0.87, 0.80), smoothstep(0.20, 0.70, gaze));
  vec3 col = mix(sclera, irisCol * (1.15 + 0.55 * hb), irisRing);
  col = mix(col, vec3(0.02, 0.01, 0.03), pupil);
  gl_FragColor = vec4(col, 1.0);
}`
  });
}

/** 100% Procedural GLSL Bioluminescent Chitin Tendril Shader */
function createTendrilMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
varying vec3 vWorldPos;
varying vec3 vWorldNorm;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,
    fragmentShader: `
precision highp float;
varying vec3 vWorldPos;
varying vec3 vWorldNorm;
uniform float uTime;
void main() {
  float cyc = fract(uTime * 0.72);
  float hb = exp(-pow((cyc - 0.14) * 14.0, 2.0)) + 0.68 * exp(-pow((cyc - 0.31) * 16.0, 2.0));
  float wave = 0.5 + 0.5 * sin(vWorldPos.y * 1.4 - uTime * 3.2 + vWorldPos.z * 0.4);
  vec3 col = mix(vec3(0.30, 0.06, 0.22), vec3(1.0, 0.18, 0.52), wave * 0.72 + hb * 0.28);
  gl_FragColor = vec4(col, 1.0);
}`
  });
}

// ==================== SHARED PROCEDURAL MATERIAL PALETTE ====================
export function createProceduralMaterials() {
  const industrial = createProceduralSurfaceMaterial({
    mode: 0, baseColor: [0.82, 0.80, 0.76], darkColor: [0.46, 0.48, 0.52], side: THREE.DoubleSide
  });
  const industrialIn = createProceduralSurfaceMaterial({
    mode: 0, baseColor: [0.80, 0.78, 0.74], darkColor: [0.42, 0.44, 0.48], side: THREE.BackSide
  });
  const basalt = createProceduralSurfaceMaterial({
    mode: 1, baseColor: [0.62, 0.58, 0.54], darkColor: [0.24, 0.23, 0.26], emberStrength: 0.55, peristalsis: 0.18, warp: 0.22, side: THREE.DoubleSide
  });
  const basaltIn = createProceduralSurfaceMaterial({
    mode: 1, baseColor: [0.58, 0.54, 0.52], darkColor: [0.22, 0.21, 0.24], emberStrength: 0.75, peristalsis: 0.22, warp: 0.28, side: THREE.BackSide
  });
  const gothicStone = createProceduralSurfaceMaterial({
    mode: 2, baseColor: [0.64, 0.60, 0.56], darkColor: [0.22, 0.20, 0.23], emberStrength: 0.50, peristalsis: 0.48, warp: 0.55, side: THREE.DoubleSide
  });
  const gothicStoneIn = createProceduralSurfaceMaterial({
    mode: 2, baseColor: [0.62, 0.58, 0.54], darkColor: [0.20, 0.18, 0.22], emberStrength: 0.55, peristalsis: 0.58, warp: 0.68, side: THREE.BackSide
  });
  const gothicStoneSolid = createProceduralSurfaceMaterial({
    mode: 2, baseColor: [0.58, 0.54, 0.50], darkColor: [0.18, 0.16, 0.20], emberStrength: 0.28, peristalsis: 0.35, warp: 0.40, side: THREE.FrontSide
  });
  const vascular = createProceduralSurfaceMaterial({
    mode: 3, baseColor: [0.78, 0.30, 0.38], darkColor: [0.36, 0.06, 0.15], peristalsis: 1.05, warp: 1.15, nerveStrength: 1.35, side: THREE.DoubleSide
  });
  const vascularIn = createProceduralSurfaceMaterial({
    mode: 3, baseColor: [0.80, 0.32, 0.40], darkColor: [0.34, 0.05, 0.14], peristalsis: 1.12, warp: 1.22, nerveStrength: 1.45, side: THREE.BackSide
  });
  const livingCore = createProceduralSurfaceMaterial({
    mode: 3, baseColor: [0.86, 0.26, 0.44], darkColor: [0.28, 0.04, 0.18], emberStrength: 0.40, peristalsis: 1.45, warp: 1.55, nerveStrength: 1.75, side: THREE.DoubleSide
  });
  const livingCoreIn = createProceduralSurfaceMaterial({
    mode: 3, baseColor: [0.88, 0.28, 0.46], darkColor: [0.26, 0.04, 0.16], emberStrength: 0.45, peristalsis: 1.52, warp: 1.62, nerveStrength: 1.85, side: THREE.BackSide
  });

  const magma = createMagmaMaterial();
  const hellfireFlame = createHellfireFlameMaterial();
  const hellPortal = createHellPortalMaterial();
  const wallEye = createWallEyeMaterial();
  const tendril = createTendrilMaterial();

  const lanceBoltMat = createFresnelPlasmaMaterial(0xf4fcff, 0x26b4ff, 1.85);
  const prismBoltMat = createFresnelPlasmaMaterial(0xfff4d0, 0xff6e14, 1.80);
  const orbRingMat = createFresnelPlasmaMaterial(0xd4fff2, 0x10e8a8, 1.85);
  const enemyPlasmaMat = createFresnelPlasmaMaterial(0xffe0c8, 0xff2808, 1.75);
  const blackHoleMat = new THREE.MeshBasicMaterial({ color: 0x020305 });

  const animatedMaterials = [
    industrial, industrialIn, basalt, basaltIn, gothicStone, gothicStoneIn, gothicStoneSolid,
    vascular, vascularIn, livingCore, livingCoreIn, magma, hellfireFlame, hellPortal, wallEye, tendril,
    lanceBoltMat, prismBoltMat, orbRingMat, enemyPlasmaMat
  ];
  const surfaceMaterials = [
    industrial, industrialIn, basalt, basaltIn, gothicStone, gothicStoneIn, gothicStoneSolid,
    vascular, vascularIn, livingCore, livingCoreIn
  ];

  return {
    apron: new THREE.MeshStandardMaterial({ color: 0xded9cd, roughness: 0.85, metalness: 0.08 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0xc8c3b8, roughness: 0.82, metalness: 0.12 }),
    concreteIn: new THREE.MeshStandardMaterial({ color: 0xc0bbb0, roughness: 0.82, metalness: 0.12, side: THREE.BackSide }),
    concreteDbl: new THREE.MeshStandardMaterial({ color: 0xc0bbb0, roughness: 0.82, metalness: 0.12, side: THREE.DoubleSide }),
    darkSteel: new THREE.MeshStandardMaterial({ color: 0x626c7c, roughness: 0.34, metalness: 0.72 }),
    obsidian: new THREE.MeshStandardMaterial({ color: 0x2f3442, roughness: 0.24, metalness: 0.82 }),
    wroughtIron: new THREE.MeshStandardMaterial({ color: 0x28262e, roughness: 0.42, metalness: 0.68 }),
    jetHull: new THREE.MeshStandardMaterial({ color: 0xd0d6df, roughness: 0.36, metalness: 0.54 }),
    beacon: new THREE.MeshBasicMaterial({ color: 0x00ff88 }),      // Triggers emerald Element-115 accent in Pass 2
    enemyEye: new THREE.MeshBasicMaterial({ color: 0x22ffaa }),
    hellEmber: new THREE.MeshBasicMaterial({ color: 0xff2205 }),   // Triggers blazing crimson-gold Hellfire bleed in Pass 2!
    lanceBoltMat,
    prismBoltMat,
    orbRingMat,
    enemyPlasmaMat,
    blackHoleMat,
    industrial,
    industrialIn,
    basalt,
    basaltIn,
    gothicStone,
    gothicStoneIn,
    gothicStoneSolid,
    vascular,
    vascularIn,
    livingCore,
    livingCoreIn,
    magma,
    hellfireFlame,
    hellPortal,
    wallEye,
    tendril,
    animatedMaterials,
    surfaceMaterials
  };
}

// ==================== 100% PROCEDURAL 3D MODELS & ARCHITECTURE ====================
/** Procedural low-poly 3D F-14A Tomcat (used outside Hangar 18 AND upside down on CVN-65!) */
export function buildTomcat3D(mats, scale = 1.0) {
  const g = new THREE.Group();
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.62, 3.6, 6), mats.jetHull);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, 0.2, -3.4);
  g.add(nose);

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.72, 4.6), mats.jetHull);
  body.position.set(0, 0.15, 0.2);
  g.add(body);

  for (const sx of [-0.95, 0.95]) {
    const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 4.2, 8), mats.darkSteel);
    nac.rotation.x = Math.PI / 2;
    nac.position.set(sx, 0.05, 1.1);
    g.add(nac);

    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.45, 1.55), mats.jetHull);
    fin.position.set(sx * 1.05, 0.95, 2.25);
    fin.rotation.z = sx > 0 ? -0.18 : 0.18;
    g.add(fin);
  }

  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 1.45), mats.jetHull);
    wing.position.set(sx * 2.5, 0.22, 0.45);
    wing.rotation.y = sx * -0.46;
    g.add(wing);

    const stab = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.9), mats.jetHull);
    stab.position.set(sx * 1.75, 0.05, 2.55);
    stab.rotation.y = sx * -0.35;
    g.add(stab);
  }

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), mats.obsidian);
  canopy.scale.set(0.85, 0.65, 2.4);
  canopy.position.set(0, 0.65, -1.45);
  g.add(canopy);

  g.scale.setScalar(scale);
  return g;
}

/** Procedural 3D Bob Lazar S-4 "Sport Model" Lenticular Craft with 3 rotating Element-115 Amplifier Cones */
export function buildS4SportModel3D(mats) {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.01, -1.15),
    new THREE.Vector2(3.6,  -0.95),
    new THREE.Vector2(6.0,  -0.18),
    new THREE.Vector2(6.15,  0.08),
    new THREE.Vector2(4.4,   0.78),
    new THREE.Vector2(2.35,  1.28),
    new THREE.Vector2(1.9,   2.15),
    new THREE.Vector2(0.85,  2.55),
    new THREE.Vector2(0.01,  2.65)
  ];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 24), mats.obsidian));

  const rim = new THREE.Mesh(new THREE.TorusGeometry(6.12, 0.12, 8, 36), mats.beacon);
  rim.rotation.x = Math.PI / 2;
  g.add(rim);

  const ampGroup = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2;
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.68, 0.85, 10), mats.beacon);
    cone.position.set(Math.cos(ang) * 2.45, -1.35, Math.sin(ang) * 2.45);
    ampGroup.add(cone);
  }
  g.add(ampGroup);

  return { group: g, ampGroup };
}

/** Procedural Diablo 1/2 Pointed Gothic Cathedral Arch Rib */
function buildGothicArchRib(halfSpan, springY, apexY, depth, thickness, mat, trimMat) {
  const g = new THREE.Group();
  const segs = 7;
  for (const sx of [-1, 1]) {
    // Vertical pier column up to spring line
    const pierH = Math.max(1.0, springY);
    const pier = new THREE.Mesh(new THREE.BoxGeometry(thickness, pierH, depth), mat);
    pier.position.set(sx * halfSpan, pierH * 0.5, 0);
    g.add(pier);

    // Pointed ogive curved rib segments meeting at sharp cathedral apex
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs;
      const t1 = (i + 1) / segs;
      const x0 = sx * halfSpan * Math.cos(t0 * Math.PI * 0.5);
      const y0 = springY + (apexY - springY) * Math.pow(Math.sin(t0 * Math.PI * 0.5), 0.78);
      const x1 = sx * halfSpan * Math.cos(t1 * Math.PI * 0.5);
      const y1 = springY + (apexY - springY) * Math.pow(Math.sin(t1 * Math.PI * 0.5), 0.78);
      const segLen = Math.hypot(x1 - x0, y1 - y0) + 0.18;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(segLen, thickness * 0.88, depth * 0.92), mat);
      seg.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, 0);
      seg.rotation.z = Math.atan2(y1 - y0, x1 - x0);
      g.add(seg);
    }
  }
  // Carved apex keystone pendant
  const key = new THREE.Mesh(new THREE.OctahedronGeometry(thickness * 0.85, 0), trimMat);
  key.position.set(0, apexY - 0.15, 0);
  g.add(key);
  return g;
}

/** Procedural Fluted Diablo Cathedral Column with Plinth & Stepped Capital */
function buildFlutedPillar(radius, height, stoneMat, ironMat) {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.92, radius, height - 2.4, 8), stoneMat);
  g.add(shaft);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.5, 1.4, radius * 2.5), stoneMat);
  plinth.position.y = -height * 0.5 + 0.7;
  g.add(plinth);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.7, 1.3, radius * 2.7), stoneMat);
  cap.position.y = height * 0.5 - 0.65;
  g.add(cap);
  const band = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.06, 0.14, 6, 8), ironMat);
  band.rotation.x = Math.PI / 2;
  band.position.y = height * 0.25;
  g.add(band);
  return g;
}

/** Procedural Hanging Iron Chain & Blazing GLSL Hellfire Brazier */
function buildHangingBrazier(chainLen, ironMat, flameMat) {
  const g = new THREE.Group();
  const links = Math.max(3, Math.floor(chainLen / 1.1));
  for (let i = 0; i < links; i++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 5, 8), ironMat);
    link.position.y = -i * (chainLen / links);
    link.rotation.y = (i % 2) * (Math.PI / 2);
    g.add(link);
  }
  const bowlY = -chainLen;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.55, 0.95, 6), ironMat);
  bowl.position.y = bowlY;
  g.add(bowl);
  // Spiked wrought-iron cage ribs
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.85, 4), ironMat);
    spike.position.set(Math.cos(a) * 1.15, bowlY + 0.65, Math.sin(a) * 1.15);
    g.add(spike);
  }
  // Procedural animated GLSL hellfire flame cone (zero sprites/textures!)
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.88, 2.35, 7, 4), flameMat);
  flame.position.y = bowlY + 1.35;
  g.add(flame);
  return g;
}

/** Procedural Torn-Open US Gov Element-115 Containment Pylon surrounding the Hell Portal */
function buildShatteredPylon(steelMat, emberMat) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.0, 3.2), steelMat);
  base.position.y = 2.0;
  g.add(base);
  const lower = new THREE.Mesh(new THREE.BoxGeometry(1.9, 12.0, 1.9), steelMat);
  lower.position.y = 9.5;
  g.add(lower);
  // Violently bent upper truss sheared backward by the dimensional breach!
  const upper = new THREE.Mesh(new THREE.BoxGeometry(1.6, 10.5, 1.6), steelMat);
  upper.position.set(0, 19.2, 2.4);
  upper.rotation.x = 0.42;
  g.add(upper);
  const coil = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.22, 6, 10), emberMat);
  coil.rotation.x = Math.PI / 2;
  coil.position.y = 14.5;
  g.add(coil);
  return g;
}

/** Procedural 3D Enemy Silhouettes (Type 0/1 = Descent Security Drones; Type 2 = Diablo Horned Abyssal Sentinel!) */
function buildProceduralEnemyMesh(type, mats) {
  const dg = new THREE.Group();
  if (type === 2) {
    // DIABLO ABYSSAL SERAPH / HORNED SENTINEL (100% procedural obsidian + iron halo + crimson core!)
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.45, 0), mats.wroughtIron);
    dg.add(core);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.16, 6, 12), mats.obsidian);
    dg.add(halo);
    for (const sx of [-1, 1]) {
      // Swept demonic horns
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.3, 5), mats.wroughtIron);
      horn.position.set(sx * 1.15, 1.35, 0.15);
      horn.rotation.z = sx * -0.58;
      dg.add(horn);
      // Floating obsidian scythe wing-blades
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.8, 0.85), mats.obsidian);
      wing.position.set(sx * 2.1, -0.1, -0.35);
      wing.rotation.z = sx * 0.32;
      dg.add(wing);
    }
    const eye = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), mats.hellEmber);
    eye.position.set(0, 0, 1.15);
    dg.add(eye);
  } else {
    // DESCENT 1/2 INDUSTRIAL DRONE
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.42, 0), mats.obsidian);
    const podL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 1.85), mats.darkSteel);
    podL.position.set(-1.35, 0, 0);
    const podR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 1.85), mats.darkSteel);
    podR.position.set(1.35, 0, 0);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), mats.enemyEye);
    eye.position.set(0, 0, 1.05);
    dg.add(core, podL, podR, eye);
    if (type === 1) {
      const finTop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.9, 1.1), mats.darkSteel);
      finTop.position.set(0, 1.1, -0.2);
      dg.add(finTop);
    }
  }
  return dg;
}

// ==================== PHASE 0: GROOM LAKE & HANGAR 18 BOARDING SCENE ====================
export function buildBoardingScene(mats) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdad5c8);

  scene.add(new THREE.HemisphereLight(0xfffdf6, 0x5c5c66, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2.8);
  sun.position.set(22, 34, 18);
  scene.add(sun);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), mats.apron);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  for (let z = 18; z >= -26; z -= 4.5) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 2.2), mats.darkSteel);
    dash.position.set(0, 0.02, z);
    scene.add(dash);
  }

  for (const sx of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const mesa = new THREE.Mesh(new THREE.ConeGeometry(16 + i * 3, 14 + (i % 2) * 8, 5), mats.concrete);
      mesa.position.set(sx * (34 + i * 6), 6, 10 - i * 18);
      mesa.rotation.y = i * 0.7;
      scene.add(mesa);
    }
  }

  const parkedJet = buildTomcat3D(mats, 1.35);
  parkedJet.position.set(-7.8, 1.45, 2.2);
  parkedJet.rotation.y = -0.32;
  scene.add(parkedJet);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(36, 1.6, 38), mats.concrete);
  roof.position.set(0, 20.5, -30);
  scene.add(roof);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(36, 21, 1.6), mats.concrete);
  backWall.position.set(0, 10.5, -48.5);
  scene.add(backWall);
  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(1.8, 21, 38), mats.concrete);
    sideWall.position.set(sx * 17.5, 10.5, -30);
    scene.add(sideWall);
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(4.2, 21, 2.4), mats.darkSteel);
    jamb.position.set(sx * 15.8, 10.5, -12);
    scene.add(jamb);
  }
  for (let z = -15; z >= -45; z -= 6) {
    for (const sx of [-1, 1]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(1.4, 20.5, 1.1), mats.darkSteel);
      rib.position.set(sx * 16.0, 10.2, z);
      scene.add(rib);
    }
    const truss = new THREE.Mesh(new THREE.BoxGeometry(32, 1.1, 0.9), mats.darkSteel);
    truss.position.set(0, 19.2, z);
    scene.add(truss);
  }

  const shutter = new THREE.Mesh(new THREE.BoxGeometry(28.5, 15.0, 1.0), mats.darkSteel);
  shutter.position.set(0, 7.5, -12.2);
  scene.add(shutter);

  const chuteRing = new THREE.Mesh(new THREE.TorusGeometry(7.6, 0.28, 8, 36), mats.beacon);
  chuteRing.rotation.x = Math.PI / 2;
  chuteRing.position.set(0, 0.18, -28);
  scene.add(chuteRing);

  const saucer = createS4SaucerModel({ environment: 'cheyenne' });
  saucer.root.scale.setScalar(2.15);
  saucer.root.position.set(0, 3.6, -28);
  scene.add(saucer.root);
  const s4 = { group: saucer.root, ampGroup: saucer.hullGroup, saucer };

  const hangarLight = new THREE.PointLight(0xe8fff0, 2.6, 56, 0);
  hangarLight.position.set(0, 12, -28);
  scene.add(hangarLight);

  return { scene, shutter, s4 };
}

// ==================== PHASE 2: VAULT 18 GIANT REVEAL (INVERTED CVN-65 OVER THE ABYSS) ====================
export function buildWalkScene(mats) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xeae5d9);

  scene.add(new THREE.HemisphereLight(0xfffdf4, 0x5c606a, 2.1));
  const dir = new THREE.DirectionalLight(0xffffff, 2.5);
  dir.position.set(14, 48, 22);
  scene.add(dir);

  const addPlane = (w, h, px, py, pz, rx, ry) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mats.concreteDbl);
    m.position.set(px, py, pz);
    m.rotation.set(rx, ry, 0);
    scene.add(m);
  };
  addPlane(10.8, 58, 0, 0, -25, -Math.PI / 2, 0);
  addPlane(10.8, 58, 0, 9.2, -25, Math.PI / 2, 0);
  addPlane(58, 9.2, -5.4, 4.6, -25, 0, Math.PI / 2);
  addPlane(58, 9.2,  5.4, 4.6, -25, 0, -Math.PI / 2);
  addPlane(10.8, 9.2, 0, 4.6, 4, 0, Math.PI);

  for (let z = -2; z >= -52; z -= 7.5) {
    for (const sx of [-1, 1]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(1.1, 9.2, 1.3), mats.darkSteel);
      pil.position.set(sx * 4.85, 4.6, z);
      scene.add(pil);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.95, 0.9), mats.darkSteel);
    beam.position.set(0, 8.75, z);
    scene.add(beam);
  }

  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 86), mats.beacon);
  strip.position.set(0, 0.03, -44);
  scene.add(strip);

  const dTop = new THREE.Mesh(new THREE.BoxGeometry(140, 56, 2.4), mats.concrete);
  dTop.position.set(0, 37.2, -54);
  scene.add(dTop);
  for (const sx of [-1, 1]) {
    const dSide = new THREE.Mesh(new THREE.BoxGeometry(64, 10, 2.4), mats.concrete);
    dSide.position.set(sx * 36.4, 4.6, -54);
    scene.add(dSide);
  }

  const vaultCyl = new THREE.Mesh(new THREE.CylinderGeometry(74, 74, 82, 28, 1, true), mats.concreteIn);
  vaultCyl.position.set(0, 22, -122);
  scene.add(vaultCyl);
  const vaultCeil = new THREE.Mesh(new THREE.CircleGeometry(75, 28), mats.concrete);
  vaultCeil.rotation.x = Math.PI / 2;
  vaultCeil.position.set(0, 62, -122);
  scene.add(vaultCeil);

  // Far below the Vault 18 catwalk: the glowing procedural abyssal magma floor!
  const abyssFloor = new THREE.Mesh(new THREE.CircleGeometry(75, 28), mats.magma);
  abyssFloor.rotation.x = -Math.PI / 2;
  abyssFloor.position.set(0, -18, -122);
  scene.add(abyssFloor);

  const catwalk = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.9, 36), mats.concrete);
  catwalk.position.set(0, -0.45, -71);
  scene.add(catwalk);
  for (const sx of [-4.05, 4.05]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.05, 35.5), mats.darkSteel);
    rail.position.set(sx, 0.52, -71);
    scene.add(rail);
  }

  // GIANT REVEAL: DETAILED UPSIDE-DOWN 3D USS ENTERPRISE (CVN-65)
  const cvnGroup = new THREE.Group();
  cvnGroup.position.set(0, 25, -126);

  const shipModel = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(14.8, 1.6, 70), mats.darkSteel);
  deck.position.set(0, 2.8, 0);
  shipModel.add(deck);

  const angDeck = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.5, 44), mats.darkSteel);
  angDeck.position.set(-5.2, 2.78, -4.0);
  angDeck.rotation.y = 0.16;
  shipModel.add(angDeck);

  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(10.6, 8.8, 58), mats.jetHull);
  lowerHull.position.set(0, -2.4, 0);
  shipModel.add(lowerHull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(7.2, 16, 4), mats.jetHull);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.z = Math.PI / 4;
  bow.position.set(0, -2.0, 36);
  shipModel.add(bow);

  const islandBase = new THREE.Mesh(new THREE.BoxGeometry(4.6, 8.8, 9.2), mats.obsidian);
  islandBase.position.set(5.8, 7.6, -3.0);
  shipModel.add(islandBase);
  const islandBridge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.2, 6.2), mats.jetHull);
  islandBridge.position.set(5.8, 12.6, -3.0);
  shipModel.add(islandBridge);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.72, 7.5, 6), mats.obsidian);
  mast.position.set(5.8, 17.2, -3.0);
  shipModel.add(mast);

  for (const [cx, cz, len, rot] of [
    [2.6, 15.0, 26, 0],
    [-1.8, 14.0, 25, 0],
    [-6.6, -6.0, 22, 0.16],
    [-3.2, -9.0, 21, 0.16]
  ]) {
    const cat = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, len), mats.beacon);
    cat.position.set(cx, 3.68, cz);
    cat.rotation.y = rot;
    shipModel.add(cat);
  }

  for (const [px, pz, ry] of [
    [4.4, 24, 0.3],
    [4.2, 12, 0.2],
    [-6.8, 14, -0.4],
    [4.0, -20, 0.5]
  ]) {
    const miniJet = buildTomcat3D(mats, 0.55);
    miniJet.position.set(px, 4.1, pz);
    miniJet.rotation.y = ry;
    shipModel.add(miniJet);
  }

  shipModel.rotation.z = Math.PI;
  shipModel.rotation.y = 0.42;
  cvnGroup.add(shipModel);

  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(28.5, 0.58, 10, 48), mats.beacon);
  cvnGroup.add(haloRing);
  scene.add(cvnGroup);

  const vaultLight = new THREE.PointLight(0xd8ffee, 2.6, 130, 0);
  vaultLight.position.set(0, 18, -104);
  scene.add(vaultLight);

  return { scene, cvnGroup, shipModel, haloRing };
}

// ==================== PROCEDURAL FLOOR 4 BOSS: ARCHON MALAKOR (THE BREACH WARDEN) ====================
export function buildArchonMalakorBoss(mats) {
  const root = new THREE.Group();

  // Armored obsidian cathedral-monolith core housing a blazing molten heart
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(3.3, 0), mats.hellEmber);
  root.add(core);

  const cage = new THREE.Mesh(new THREE.OctahedronGeometry(4.2, 0), mats.wroughtIron);
  cage.scale.set(0.95, 1.35, 0.95);
  root.add(cage);

  // Twin colossal swept demonic horns + spiked iron crown
  for (const sx of [-1, 1]) {
    const hornLower = new THREE.Mesh(new THREE.ConeGeometry(0.85, 5.2, 6), mats.obsidian);
    hornLower.position.set(sx * 3.1, 4.2, 0.4);
    hornLower.rotation.z = sx * -0.55;
    root.add(hornLower);

    const hornTip = new THREE.Mesh(new THREE.ConeGeometry(0.42, 4.0, 5), mats.wroughtIron);
    hornTip.position.set(sx * 5.0, 6.8, 0.7);
    hornTip.rotation.z = sx * -0.18;
    root.add(hornTip);
  }

  // 4 Sweeping Articulated Scythe Blade-Wings (orbit/flare on phase transitions!)
  const wingGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const side = i < 2 ? -1 : 1;
    const tier = i % 2 === 0 ? 1 : -1;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.35, 0.55), mats.obsidian);
    blade.position.set(side * 6.8, tier * 2.5, -1.2);
    blade.rotation.z = side * tier * 0.42;
    wingGroup.add(blade);
    const rib = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 0.75), mats.hellEmber);
    rib.position.set(side * 6.8, tier * 2.5, -0.85);
    rib.rotation.z = side * tier * 0.42;
    wingGroup.add(rib);
  }
  root.add(wingGroup);

  // 2 Counter-rotating spiked iron sanctuary rings
  const ringA = new THREE.Group();
  ringA.add(new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.42, 6, 16), mats.wroughtIron));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.85, 4), mats.obsidian);
    sp.position.set(Math.cos(a) * 7.6, Math.sin(a) * 7.6, 0);
    sp.rotation.z = a - Math.PI * 0.5;
    ringA.add(sp);
  }
  root.add(ringA);

  const ringB = new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.34, 6, 18), mats.obsidian);
  root.add(ringB);

  const eye = new THREE.Mesh(new THREE.SphereGeometry(1.15, 8, 6), mats.hellEmber);
  eye.position.set(0, 0.2, 3.6);
  root.add(eye);

  return { group: root, core, wingGroup, ringA, ringB };
}

// ==================== DYNAMIC 100% PROCEDURAL 3D TREE-MAZE SCENE BUILDER (FLOORS 1-5) ====================
export function buildFloorSceneFromMaze(maze, mats) {
  const scene = new THREE.Scene();
  const isOrganic = maze.floor >= 4;
  const isHellish = maze.floor >= 3;
  scene.background = new THREE.Color(isOrganic ? 0x1c0814 : (isHellish ? 0x1e1416 : 0x2c2b30));

  scene.add(new THREE.HemisphereLight(isOrganic ? 0xf6c8dc : (isHellish ? 0xf6dcd0 : 0xf4f2ea), isOrganic ? 0x3b1228 : (isHellish ? 0x3b2220 : 0x4b4d56), 1.78));
  const dir = new THREE.DirectionalLight(0xffffff, 1.45);
  dir.position.set(14, 34, 16);
  scene.add(dir);

  const kind = maze.theme.surfaceKind;
  const roomMat = kind === 'industrial'
    ? mats.industrial
    : (kind === 'basalt' ? mats.basalt : (kind === 'vascular' ? mats.vascular : (kind === 'living_core' ? mats.livingCore : mats.gothicStone)));
  const shaftMat = kind === 'industrial'
    ? mats.industrialIn
    : (kind === 'basalt' ? mats.basaltIn : (kind === 'vascular' ? mats.vascularIn : (kind === 'living_core' ? mats.livingCoreIn : mats.gothicStoneIn)));
  const ribMat = isOrganic ? mats.tendril : (isHellish ? mats.wroughtIron : mats.darkSteel);

  if (mats.wallEye && mats.wallEye.uniforms && mats.wallEye.uniforms.uMorph) {
    mats.wallEye.uniforms.uMorph.value = maze.theme.morph || 0;
  }

  const turbines = [];
  const braziers = [];
  const wallEyeMeshes = [];
  const tendrilMeshes = [];

  // Subdivide room walls on Floors 3-5 so vertex-shader peristalsis makes them physically breathe and bulge!
  const wallSegs = maze.floor >= 4 ? 7 : (maze.floor >= 3 ? 4 : 1);

  // Reusable 6-face open-portal room mesh builder matching maze.rooms[i] 1:1
  const buildRoomMesh = (rm) => {
    const [cx, cy, cz] = rm.pos;
    const [hx, hy, hz] = rm.half;
    const wall = (w, h, px, py, pz, rx, ry) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, wallSegs, wallSegs), roomMat);
      m.position.set(px, py, pz);
      m.rotation.set(rx, ry, 0);
      scene.add(m);
      return m;
    };
    const framedZ = (zPos, holeW, holeH) => {
      const topH = Math.max(0.1, hy - holeH * 0.5);
      const botH = Math.max(0.1, hy - holeH * 0.5);
      const sideW = Math.max(0.1, hx - holeW * 0.5);
      wall(hx * 2, topH, cx, cy + hy - topH * 0.5, zPos, 0, 0);
      wall(hx * 2, botH, cx, cy - hy + botH * 0.5, zPos, 0, 0);
      wall(sideW, holeH, cx - hx + sideW * 0.5, cy, zPos, 0, 0);
      wall(sideW, holeH, cx + hx - sideW * 0.5, cy, zPos, 0, 0);
    };
    const framedX = (xPos, holeD, holeH, rotY) => {
      const topH = Math.max(0.1, hy - holeH * 0.5);
      const botH = Math.max(0.1, hy - holeH * 0.5);
      const sideD = Math.max(0.1, hz - holeD * 0.5);
      wall(hz * 2, topH, xPos, cy + hy - topH * 0.5, cz, 0, rotY);
      wall(hz * 2, botH, xPos, cy - hy + botH * 0.5, cz, 0, rotY);
      wall(sideD, holeH, xPos, cy, cz - hz + sideD * 0.5, 0, rotY);
      wall(sideD, holeH, xPos, cy, cz + hz - sideD * 0.5, 0, rotY);
    };
    const framedY = (yPos, holeW, holeD) => {
      const sideX = Math.max(0.1, hx - holeW * 0.5);
      const sideZ = Math.max(0.1, hz - holeD * 0.5);
      wall(hx * 2, sideZ, cx, yPos, cz - hz + sideZ * 0.5, Math.PI / 2, 0);
      wall(hx * 2, sideZ, cx, yPos, cz + hz - sideZ * 0.5, Math.PI / 2, 0);
      wall(sideX, holeD, cx - hx + sideX * 0.5, yPos, cz, Math.PI / 2, 0);
      wall(sideX, holeD, cx + hx - sideX * 0.5, yPos, cz, Math.PI / 2, 0);
    };

    const hHole = rm.role === 'boss' ? 12.6 : 10.6;
    const vHole = 11.6;
    if (rm.portals.nx) framedX(cx - hx, hHole, hHole, Math.PI / 2);
    else wall(hz * 2, hy * 2, cx - hx, cy, cz, 0, Math.PI / 2);
    if (rm.portals.px) framedX(cx + hx, hHole, hHole, -Math.PI / 2);
    else wall(hz * 2, hy * 2, cx + hx, cy, cz, 0, -Math.PI / 2);

    if (rm.portals.py) framedY(cy + hy, vHole, vHole);
    else wall(hx * 2, hz * 2, cx, cy + hy, cz, Math.PI / 2, 0);
    if (rm.portals.ny) framedY(cy - hy, vHole, vHole);
    else if (!rm.hasLavaFloor) wall(hx * 2, hz * 2, cx, cy - hy, cz, -Math.PI / 2, 0);

    let plusZWall = null;
    if (rm.portals.pz) framedZ(cz + hz, hHole, hHole);
    else plusZWall = wall(hx * 2, hy * 2, cx, cy, cz + hz, 0, Math.PI);
    if (rm.portals.nz) framedZ(cz - hz, hHole, hHole);
    else wall(hx * 2, hy * 2, cx, cy, cz - hz, 0, 0);

    // Architectural character props per floor theme!
    if (rm.hasLavaFloor && !rm.portals.ny) {
      const lava = new THREE.Mesh(new THREE.PlaneGeometry(hx * 2.04, hz * 2.04), mats.magma);
      lava.rotation.x = -Math.PI / 2;
      lava.position.set(cx, cy - hy + 0.08, cz);
      scene.add(lava);
    }
    if (rm.portals.ny) {
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(6.0, isOrganic ? 0.52 : 0.34, 8, isOrganic ? 22 : 16),
        isOrganic ? mats.tendril : (isHellish ? mats.hellEmber : mats.beacon)
      );
      collar.rotation.x = Math.PI / 2;
      collar.position.set(cx, cy - hy + 0.16, cz);
      scene.add(collar);
    }
    if (rm.hasPillars && rm.role !== 'boss') {
      const px = hx * 0.68, pz = hz * 0.68;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const pil = isOrganic
            ? new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.35, hy * 1.98, 10, 6), mats.tendril)
            : (isHellish
              ? buildFlutedPillar(0.85, hy * 1.98, mats.gothicStoneSolid, mats.wroughtIron)
              : new THREE.Mesh(new THREE.BoxGeometry(1.4, hy * 1.98, 1.4), mats.darkSteel));
          pil.position.set(cx + sx * px, cy, cz + sz * pz);
          scene.add(pil);
        }
      }
    }
    if (isHellish && rm.role !== 'boss') {
      const arch = buildGothicArchRib(hx * 0.94, hy * 0.95, hy * 1.94, 1.1, 0.95, isOrganic ? mats.vascular : mats.gothicStoneSolid, ribMat);
      arch.position.set(cx, cy - hy, cz);
      scene.add(arch);
    }
    if (rm.hasBraziers) {
      const offsets = rm.role === 'boss'
        ? [[-18, -12], [18, -12], [-18, 12], [18, 12]]
        : [[-hx * 0.55, 0], [hx * 0.55, 0]];
      for (const [bx, bz] of offsets) {
        const b = buildHangingBrazier(rm.role === 'boss' ? 8.5 : 5.2, mats.wroughtIron, mats.hellfireFlame);
        b.position.set(cx + bx, cy + hy - 0.15, cz + bz);
        scene.add(b);
        braziers.push({ mesh: b, phase: cx * 0.13 + cz * 0.17 + bx });
      }
    }
    return { plusZWall };
  };

  const kleinSegIds = new Set(
    maze.anomaly && maze.anomaly.type === 'klein_corridor' && Array.isArray(maze.anomaly.segmentRoomIds)
      ? maze.anomaly.segmentRoomIds
      : []
  );

  // Floors 1..4 use the 100% procedural Carved-From-Rock subterranean engine (Cheyenne Mountain on Floor 1,
  // progressing through carved basalt -> obsidian + Hell tendrils -> half-organic bio-rock on Floors 2..4!).
  // Floor 5 keeps the giant 110x110x110 Escher 6-Face Cube Boss Arena.
  let carvedRig = null;
  if (!maze.isBossFloor) {
    carvedRig = buildCarvedRockFloorRig(maze);
    scene.add(carvedRig.group);
    scene.background = new THREE.Color(...carvedRig.bgColor);
  } else {
    for (const rm of maze.rooms) {
      if (kleinSegIds.has(rm.id)) continue;
      buildRoomMesh(rm);
    }
  }

  // Build connecting 6-axis shafts for Floor 5 boss vestibule (Floors 1..4 are carved seamlessly out of solid rock!)
  const tunRadSegs = maze.floor >= 4 ? 18 : (maze.floor >= 3 ? 12 : 8);
  const tunLenSegs = maze.floor >= 4 ? 12 : (maze.floor >= 3 ? 6 : 1);
  const ribSegs = maze.floor >= 4 ? 20 : (maze.floor >= 3 ? 12 : 8);
  const buildTunnelGeometry = (t, targetParent = scene) => {
    const len = t.halfLen * 2;
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(t.radius * 1.08, t.radius * 1.08, len, tunRadSegs, tunLenSegs, true), shaftMat);
    cyl.position.set(t.pos[0], t.pos[1], t.pos[2]);
    if (t.axis === 'z') { cyl.rotation.x = Math.PI / 2; cyl.rotation.y = Math.PI / 8; }
    else if (t.axis === 'x') { cyl.rotation.z = Math.PI / 2; cyl.rotation.y = Math.PI / 8; }
    else { cyl.rotation.y = Math.PI / 8; }
    targetParent.add(cyl);

    for (let o = -t.halfLen * 0.55; o <= t.halfLen * 0.55; o += 5.8) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(t.radius * 1.01, isOrganic ? 0.44 : 0.30, 8, ribSegs), ribMat);
      if (t.axis === 'z') { rib.position.set(t.pos[0], t.pos[1], t.pos[2] + o); rib.rotation.z = Math.PI / 8; }
      else if (t.axis === 'x') { rib.position.set(t.pos[0] + o, t.pos[1], t.pos[2]); rib.rotation.y = Math.PI / 2; }
      else { rib.position.set(t.pos[0], t.pos[1] + o, t.pos[2]); rib.rotation.x = Math.PI / 2; }
      targetParent.add(rib);
    }

    if (t.hasTurbine) {
      const tg = new THREE.Group();
      tg.position.set(t.pos[0], t.pos[1], t.pos[2]);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(t.radius * 0.94, 0.25, 6, 14), mats.obsidian);
      rim.rotation.x = Math.PI / 2;
      tg.add(rim);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const bl = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 0.65), mats.obsidian);
        bl.position.set(Math.cos(a) * (t.radius * 0.68), 0, Math.sin(a) * (t.radius * 0.68));
        bl.rotation.y = -a;
        tg.add(bl);
      }
      targetParent.add(tg);
      turbines.push(tg);
    }
  };

  if (maze.isBossFloor) {
    for (const t of maze.tunnels) {
      if (kleinSegIds.has(t.fromId) || kleinSegIds.has(t.toId)) continue;
      buildTunnelGeometry(t, scene);
    }
  }

  // Tracking 3D Wall Eyes (Floors 3-5): organic eyeball embedded in fleshy socket, tracks player camera every frame!
  if (Array.isArray(maze.wallEyes)) {
    for (const we of maze.wallEyes) {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(we.pos[0], we.pos[1], we.pos[2]);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(we.radius, 16, 12), mats.wallEye);
      const socket = new THREE.Mesh(new THREE.TorusGeometry(we.radius * 1.04, we.radius * 0.22, 8, 16), mats.tendril);
      eyeGroup.add(bulb, socket);
      scene.add(eyeGroup);
      wallEyeMeshes.push({ group: eyeGroup, baseScale: 1.0, phase: we.phase });
    }
  }

  // Swaying Organic Bioluminescent Tendrils (Floors 3-5)
  if (Array.isArray(maze.tendrils)) {
    for (const td of maze.tendrils) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(...td.start),
        new THREE.Vector3(...td.mid),
        new THREE.Vector3(...td.end)
      ]);
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, td.radius, 7, false), mats.tendril);
      scene.add(mesh);
      tendrilMeshes.push({ mesh, phase: td.phase, baseX: mesh.position.x });
    }
  }

  // ==================== PROCEDURAL NON-EUCLIDEAN SET-PIECE BUILDERS (FLOORS 2..5) ====================
  const createStencilPlateMat = (label, accentHex = '#f59e0b', sub = 'AREA 51 // SUBLEVEL') => {
    if (typeof document === 'undefined') {
      return new THREE.MeshBasicMaterial({ color: accentHex, side: THREE.DoubleSide });
    }
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 128;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#181a1d';
    ctx.fillRect(0, 0, 256, 128);
    // Hazard border stripes top & bottom
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 256, 14);
    ctx.fillRect(0, 114, 256, 14);
    ctx.fillStyle = '#111315';
    for (let x = -20; x < 280; x += 26) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 12, 0); ctx.lineTo(x + 4, 14); ctx.lineTo(x - 8, 14); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, 114); ctx.lineTo(x + 12, 114); ctx.lineTo(x + 4, 128); ctx.lineTo(x - 8, 128); ctx.fill();
    }
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 20, 240, 88);
    ctx.fillStyle = '#f3eee2';
    ctx.font = 'bold 46px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 56);
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 14px ui-monospace, Menlo, monospace';
    ctx.fillText(sub, 128, 92);
    const tex = new THREE.CanvasTexture(cv);
    tex.needsUpdate = true;
    return new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
  };

  const createMonolithPortalMat = () => new THREE.ShaderMaterial({
    side: THREE.FrontSide,
    uniforms: {
      uPortalTex: { value: null },
      uRes: { value: new THREE.Vector2(1280, 720) },
      uTime: { value: 0 },
      uActive: { value: 1.0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform sampler2D uPortalTex;
      uniform vec2 uRes;
      uniform float uTime;
      uniform float uActive;
      varying vec2 vUv;
      void main() {
        vec2 suv = clamp(gl_FragCoord.xy / max(vec2(1.0), uRes), vec2(0.002), vec2(0.998));
        vec3 col = texture2D(uPortalTex, suv).rgb;
        col = pow(max(col, vec3(0.0)), vec3(1.52)) * vec3(1.06, 0.85, 0.78);
        vec2 ed = min(vUv, 1.0 - vUv);
        float border = 1.0 - smoothstep(0.0, 0.06, min(ed.x, ed.y));
        float shim = 0.5 + 0.5 * sin(uTime * 3.2 + (vUv.x + vUv.y) * 14.0);
        vec3 rimCol = mix(vec3(0.14, 0.86, 0.62), vec3(1.15, 0.42, 0.18), shim);
        col = mix(col, rimCol, border * 0.62 * uActive);
        gl_FragColor = vec4(col, 0.0);
      }
    `
  });

  const anomalyRig = { type: maze.anomaly ? maze.anomaly.type : 'none' };
  const an = maze.anomaly;

  if (an && an.type === 'five_corner') {
    // STRATUM II: 5-Corner Square (BAY 01-05)
    if (!carvedRig) {
      if (an.closingTunnel) buildTunnelGeometry(an.closingTunnel, scene);
      if (an.bay5Tunnel) buildTunnelGeometry(an.bay5Tunnel, scene);
      if (an.bay5Room) {
        const b5 = an.bay5Room;
        const b5Rm = {
          id: 99,
          pos: b5.pos,
          half: b5.half,
          role: 'seal',
          portals: { px: false, nx: false, py: false, ny: false, pz: false, nz: false, [b5.oppKey]: true },
          hasPillars: false,
          hasLavaFloor: true,
          hasBraziers: true
        };
        buildRoomMesh(b5Rm);
      }
    }

    // Helper: blinking emissive beacon prism material driven by mats.animatedMaterials uTime (alpha = 0.0 for SSR safety)
    const createBlinkingPrismMat = (rgb, speed = 4.2, phase = 0.0) => {
      const m = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uCol: { value: new THREE.Vector3(...rgb) },
          uSpeed: { value: speed },
          uPhase: { value: phase }
        },
        vertexShader: `
          void main() {
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          precision highp float;
          uniform float uTime, uSpeed, uPhase;
          uniform vec3 uCol;
          void main() {
            float cyc = fract(uTime * uSpeed * 0.25 + uPhase);
            float pulse = 0.25 + 1.85 * (smoothstep(0.0, 0.14, cyc) * (1.0 - smoothstep(0.22, 0.44, cyc)));
            gl_FragColor = vec4(uCol * pulse, 0.0);
          }
        `
      });
      mats.animatedMaterials.push(m);
      return m;
    };

    // Helper: overhead illuminated gantry bay plaque mounted high on bay arch (never clips or blocks flying)
    const buildGantryBayPlaque = (label, sub, accentHex, pos, lookTarget) => {
      const grp = new THREE.Group();
      grp.position.set(pos[0], pos[1], pos[2]);
      grp.lookAt(lookTarget[0], pos[1], lookTarget[2]);

      const accentMat = new THREE.MeshBasicMaterial({ color: accentHex, side: THREE.DoubleSide });
      const plateMat = createStencilPlateMat(label, accentHex, sub);
      // Heavy steel overhead gantry truss bar + twin ceiling suspension struts
      const truss = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.42, 0.48), mats.darkSteel);
      truss.position.set(0, 2.05, -0.15);
      grp.add(truss);
      for (const sx of [-3.4, 3.4]) {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.6, 6), mats.wroughtIron);
        strut.position.set(sx, 3.35, -0.15);
        grp.add(strut);
      }
      // Armored steel plaque backing box + illuminated accent LED strips top/bottom
      const backing = new THREE.Mesh(new THREE.BoxGeometry(7.3, 3.7, 0.28), mats.wroughtIron);
      backing.position.set(0, 0, -0.18);
      grp.add(backing);
      for (const sy of [-1.88, 1.88]) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.14, 0.16), accentMat);
        strip.position.set(0, sy, 0.04);
        grp.add(strip);
      }
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(6.9, 3.45), plateMat);
      plate.position.set(0, 0, 0.02);
      grp.add(plate);
      scene.add(grp);
      return grp;
    };

    // Helper: multi-ring color-coded floor hazard collar
    const buildFloorHazardRing = (pos, accentMat) => {
      const rGrp = new THREE.Group();
      rGrp.position.set(pos[0], pos[1], pos[2]);
      const outerCurb = new THREE.Mesh(new THREE.RingGeometry(5.05, 5.65, 24), mats.darkSteel);
      outerCurb.rotation.x = -Math.PI / 2;
      const mainRing = new THREE.Mesh(new THREE.RingGeometry(4.10, 4.92, 24), accentMat);
      mainRing.rotation.x = -Math.PI / 2;
      mainRing.position.y = 0.03;
      const innerLine = new THREE.Mesh(new THREE.RingGeometry(3.48, 3.70, 24), accentMat);
      innerLine.rotation.x = -Math.PI / 2;
      innerLine.position.y = 0.03;
      rGrp.add(outerCurb, mainRing, innerLine);
      for (let m = 0; m < 4; m++) {
        const ang = (m / 4) * Math.PI * 2 + Math.PI * 0.25;
        const pad = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.62), mats.wroughtIron);
        pad.position.set(Math.cos(ang) * 5.35, 0.08, Math.sin(ang) * 5.35);
        pad.rotation.y = ang;
        const pip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.32), accentMat);
        pip.position.set(Math.cos(ang) * 5.35, 0.18, Math.sin(ang) * 5.35);
        pip.rotation.y = ang;
        rGrp.add(pad, pip);
      }
      scene.add(rGrp);
    };

    // Distinct color-coded hazard rings + overhead illuminated gantry bay plaques for BAY 01-04
    const baySpecs = [
      { label: 'BAY 01', sub: 'SECTOR NORTH', hex: '#f59e0b' },
      { label: 'BAY 02', sub: 'CORE DRILL', hex: '#38bdf8' },
      { label: 'BAY 03', sub: 'SEISMIC BAY', hex: '#a855f7' },
      { label: 'BAY 04', sub: 'BLAST LOCK', hex: '#ef4444' }
    ];
    const bayStripeMats = baySpecs.map((b) => new THREE.MeshBasicMaterial({ color: b.hex, side: THREE.DoubleSide }));
    for (let i = 0; i < an.corners.length; i++) {
      const c = an.corners[i];
      const spec = baySpecs[i % baySpecs.length];
      buildGantryBayPlaque(
        spec.label,
        spec.sub,
        spec.hex,
        [c.pos[0], c.pos[1] + 5.75, c.pos[2]],
        an.ringCenter
      );
      buildFloorHazardRing([c.pos[0], c.pos[1] - 8.2, c.pos[2]], bayStripeMats[i % bayStripeMats.length]);
    }

    // BAY 05 Hidden Breach Room architectural identity: overhead illuminated gantry plaque + emerald hazard ring
    const hostRm = maze.rooms.find((r) => r.id === an.bay5HostRoomId);
    if (an.bay5Room) {
      const b5Mat = new THREE.MeshBasicMaterial({ color: '#34d399', side: THREE.DoubleSide });
      const b5Pos = an.bay5Room.pos;
      buildGantryBayPlaque(
        'BAY 05',
        'ANOMALY BREACH',
        '#34d399',
        [b5Pos[0], b5Pos[1] + 5.85, b5Pos[2]],
        hostRm ? hostRm.pos : an.ringCenter
      );
      buildFloorHazardRing([b5Pos[0], b5Pos[1] - 8.4, b5Pos[2]], b5Mat);
    }

    // Corner 1 (BAY 01): Heavy geological laser-bore excavation rig tucked cleanly in outer corner alcove!
    const c0OutX = Math.sign(an.drillCornerPos[0] - an.ringCenter[0]) || 1;
    const c0OutZ = Math.sign(an.drillCornerPos[2] - an.ringCenter[2]) || -1;
    const drillGroup = new THREE.Group();
    drillGroup.position.set(an.drillCornerPos[0] + c0OutX * 4.4, an.drillCornerPos[1] - 6.6, an.drillCornerPos[2] + c0OutZ * 4.4);
    // Aim bore head diagonally toward the outer corner rock wall
    drillGroup.rotation.y = Math.atan2(c0OutX, c0OutZ);

    const hazardAmberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const drillChassis = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.35, 4.6), mats.darkSteel);
    drillChassis.position.set(0, 0.35, 0);
    drillGroup.add(drillChassis);
    // Twin heavy armored crawler tracks + hazard side trim
    for (const sx of [-1.72, 1.72]) {
      const track = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.95, 4.9), mats.wroughtIron);
      track.position.set(sx, -0.35, 0);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 4.2), hazardAmberMat);
      trim.position.set(sx * 1.16, 0.45, 0);
      drillGroup.add(track, trim);
    }
    // 4 splayed hydraulic outrigger stabilizers anchored to the basalt floor
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 2.3, 6), mats.wroughtIron);
        leg.position.set(sx * 2.15, -0.68, sz * 1.95);
        leg.rotation.z = sx * 0.52;
        leg.rotation.x = sz * -0.28;
        const pad = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.95), mats.darkSteel);
        pad.position.set(sx * 2.72, -1.52, sz * 2.25);
        drillGroup.add(leg, pad);
      }
    }
    // Rear hydraulic turbine powerpack + cab housing + blinking amber roof strobe
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.55, 2.5), mats.obsidian);
    cab.position.set(0, 1.65, -0.95);
    const drillBeacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), createBlinkingPrismMat([1.0, 0.62, 0.10], 3.8, 0.1));
    drillBeacon.position.set(0, 2.75, -1.15);
    drillGroup.add(cab, drillBeacon);

    // Articulated hydraulic boom arm + twin piston cylinders
    const boomTurret = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 1.02, 0.9, 10), mats.wroughtIron);
    boomTurret.position.set(0, 1.35, 1.15);
    const lowerBoom = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.85, 2.9), mats.darkSteel);
    lowerBoom.position.set(0, 1.85, 2.35);
    lowerBoom.rotation.x = -0.22;
    const upperBoom = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 2.2), mats.obsidian);
    upperBoom.position.set(0, 2.15, 3.85);
    drillGroup.add(boomTurret, lowerBoom, upperBoom);
    for (const sx of [-0.62, 0.62]) {
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.4, 6), mats.jetHull);
      piston.position.set(sx, 1.25, 2.25);
      piston.rotation.x = 1.05;
      drillGroup.add(piston);
    }

    // Rotating multi-flute cutter head (ar.drillBit.rotation.y animated smoothly in area51DescentEngine.js!)
    const headMount = new THREE.Group();
    headMount.position.set(0, 2.12, 4.95);
    headMount.rotation.x = Math.PI / 2;
    const drillBit = new THREE.Group();
    const drillCone = new THREE.Mesh(new THREE.ConeGeometry(1.32, 3.8, 8), mats.wroughtIron);
    drillCone.position.set(0, 1.45, 0);
    const drillCollar = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.16, 6, 12), mats.darkSteel);
    drillCollar.rotation.x = Math.PI / 2;
    drillCollar.position.set(0, -0.25, 0);
    drillBit.add(drillCone, drillCollar);
    for (let fl = 0; fl < 4; fl++) {
      const ang = (fl / 4) * Math.PI * 2;
      const flute = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.1, 0.52), mats.darkSteel);
      flute.position.set(Math.cos(ang) * 0.78, 1.05, Math.sin(ang) * 0.78);
      flute.rotation.y = -ang;
      flute.rotation.z = 0.34;
      drillBit.add(flute);
    }
    headMount.add(drillBit);
    // Glowing plasma laser emitter tip + bore focus beam projecting onto rock face
    const laserEmitter = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), mats.lanceBoltMat);
    laserEmitter.position.set(0, 3.42, 0);
    const laserBeamMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.SrcAlphaFactor,
      blendDst: THREE.OneFactor,
      blendEquationAlpha: THREE.AddEquation,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor
    });
    const laserBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.18, 2.8, 8), laserBeamMat);
    laserBeam.position.set(0, 4.85, 0);
    headMount.add(laserEmitter, laserBeam);
    drillGroup.add(headMount);
    scene.add(drillGroup);

    // Corners 2 & 3 (BAY 02 & BAY 03): Tripod geological survey beacons with blinking cyan / red prisms!
    const buildSurveyTripod = (cornerPos, prismRgb, phaseOffset) => {
      const outX = Math.sign(cornerPos[0] - an.ringCenter[0]) || 1;
      const outZ = Math.sign(cornerPos[2] - an.ringCenter[2]) || 1;
      const tGrp = new THREE.Group();
      tGrp.position.set(cornerPos[0] + outX * 4.8, cornerPos[1] - 8.2, cornerPos[2] + outZ * 4.8);
      tGrp.lookAt(an.ringCenter[0], cornerPos[1] - 8.2, an.ringCenter[2]);

      for (let li = 0; li < 3; li++) {
        const ang = (li / 3) * Math.PI * 2 + 0.35;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.95, 6), mats.darkSteel);
        leg.position.set(Math.cos(ang) * 0.56, 1.32, Math.sin(ang) * 0.56);
        leg.rotation.z = Math.cos(ang) * 0.38;
        leg.rotation.x = -Math.sin(ang) * 0.38;
        tGrp.add(leg);
      }
      const headHub = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.28, 8), hazardAmberMat);
      headHub.position.set(0, 2.65, 0);
      const stationBody = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.54), mats.obsidian);
      stationBody.position.set(0, 3.12, 0);
      const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.58, 8), mats.darkSteel);
      lensBarrel.rotation.x = Math.PI / 2;
      lensBarrel.position.set(0, 3.14, 0.36);
      const prismMast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.55, 6), mats.jetHull);
      prismMast.position.set(0, 3.70, 0);
      const prismMat = createBlinkingPrismMat(prismRgb, 5.2, phaseOffset);
      const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), prismMat);
      prism.position.set(0, 4.10, 0);
      const prismCage = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 6, 12), mats.darkSteel);
      prismCage.position.set(0, 4.10, 0);
      tGrp.add(headHub, stationBody, lensBarrel, prismMast, prism, prismCage);
      scene.add(tGrp);
    };
    if (an.corners[1]) buildSurveyTripod(an.corners[1].pos, [0.18, 0.94, 1.0], 0.0);  // BAY 02: blinking cyan prism
    if (an.corners[2]) buildSurveyTripod(an.corners[2].pos, [1.0, 0.18, 0.24], 0.45); // BAY 03: blinking red prism

    // Dynamic sliding blast bulkhead sealing BAY 05 until sectorPhase === 4!
    const bulkheadGroup = new THREE.Group();
    if (hostRm && an.bay5DirKey) {
      const dk = an.bay5DirKey;
      const offX = dk === 'px' ? hostRm.half[0] - 0.3 : (dk === 'nx' ? -hostRm.half[0] + 0.3 : 0);
      const offZ = dk === 'pz' ? hostRm.half[2] - 0.3 : (dk === 'nz' ? -hostRm.half[2] + 0.3 : 0);
      bulkheadGroup.position.set(hostRm.pos[0] + offX, hostRm.pos[1], hostRm.pos[2] + offZ);
      if (dk === 'px' || dk === 'nx') bulkheadGroup.rotation.y = Math.PI / 2;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(11.2, 11.2, 1.2), mats.darkSteel);
      const faceSign = (dk === 'nz' || dk === 'nx') ? 1 : -1;
      for (const gy of [-3.4, 3.4]) {
        const girder = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.72, 0.35), mats.wroughtIron);
        girder.position.set(0, gy, faceSign * 0.62);
        bulkheadGroup.add(girder);
      }
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 3.4), createStencilPlateMat('BAY 05', '#34d399', 'ANOMALY BREACH'));
      sign.position.set(0, 0.8, faceSign * 0.68);
      if (dk === 'pz' || dk === 'px') sign.rotation.y = Math.PI;
      bulkheadGroup.add(slab, sign);
      scene.add(bulkheadGroup);
    }

    // Anti-frustration Element-115 guide cable looping the ring floor (flares bright after 2 loops)
    const cablePts = [...an.corners.map((c) => new THREE.Vector3(c.pos[0], c.pos[1] - 7.4, c.pos[2])), new THREE.Vector3(an.corners[0].pos[0], an.corners[0].pos[1] - 7.4, an.corners[0].pos[2])];
    const guideCableMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.16 });
    const guideCable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts, true), 48, 0.24, 6, true), guideCableMat);
    scene.add(guideCable);

    anomalyRig.drillBit = drillBit;
    anomalyRig.bulkheadGroup = bulkheadGroup;
    anomalyRig.bulkheadBaseY = bulkheadGroup.position.y;
    anomalyRig.guideCableMat = guideCableMat;
  } else if (an && an.type === 'monolith_portal') {
    // STRATUM III: Bigger-on-the-Inside Monolith + Hidden +5000X Cathedral Vault
    const portalMat = createMonolithPortalMat();
    mats.animatedMaterials.push(portalMat);

    const buildMonolithFrame = (centerPos, faceZSign = 1) => {
      const grp = new THREE.Group();
      grp.position.set(centerPos[0], centerPos[1], centerPos[2]);
      const hw = an.doorHalf[0], hh = an.doorHalf[1], thick = an.doorHalfThick * 2;
      const postW = 2.1;
      const leftPost = new THREE.Mesh(new THREE.BoxGeometry(postW, hh * 2 + postW, thick), mats.obsidian);
      leftPost.position.set(-(hw + postW * 0.5), 0, 0);
      const rightPost = new THREE.Mesh(new THREE.BoxGeometry(postW, hh * 2 + postW, thick), mats.obsidian);
      rightPost.position.set(hw + postW * 0.5, 0, 0);
      const lintel = new THREE.Mesh(new THREE.BoxGeometry((hw + postW) * 2 + 1.4, postW * 1.15, thick * 1.12), mats.obsidian);
      lintel.position.set(0, hh + postW * 0.55, 0);
      const boneTrim = new THREE.Mesh(new THREE.TorusGeometry(hw + 0.85, 0.34, 6, 18, Math.PI), mats.gothicStoneSolid);
      boneTrim.position.set(0, hh - 1.2, faceZSign * (thick * 0.52));
      // Solid opaque back slab behind the portal so flying 360 around the back reveals solid dark stone!
      const backSlab = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2.02, hh * 2.02), mats.obsidian);
      backSlab.position.set(0, 0, -faceZSign * 0.32);
      if (faceZSign > 0) backSlab.rotation.y = Math.PI;
      // Front screen-space projected portal window!
      const quad = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2.0, hh * 2.0), portalMat);
      quad.position.set(0, 0, faceZSign * 0.12);
      if (faceZSign < 0) quad.rotation.y = Math.PI;
      const frameLight = new THREE.PointLight(0xff7a42, 4.2, 24, 1.4);
      frameLight.position.set(0, hh * 0.45, faceZSign * 3.8);
      grp.add(leftPost, rightPost, lintel, boneTrim, backSlab, quad, frameLight);
      scene.add(grp);
      return { grp, quad };
    };

    const outerDoor = buildMonolithFrame(an.doorPos, 1);
    const innerDoor = buildMonolithFrame(an.returnDoorPos, -1);

    // Build colossal hidden Ossuary Cathedral Vault at +5000 X (shares mats.animatedMaterials & uTime!)
    const vp = an.vaultPos;
    const vh = an.vaultHalf;
    const vaultRm = {
      id: 199,
      pos: vp,
      half: vh,
      role: 'seal',
      portals: { px: false, nx: false, py: false, ny: false, pz: false, nz: false },
      hasPillars: true,
      hasLavaFloor: true,
      hasBraziers: true
    };
    const vaultWalls = buildRoomMesh(vaultRm);
    for (const dz of [-16, -4, 8]) {
      const rib = buildGothicArchRib(vh[0] * 0.94, vh[1] * 0.92, vh[1] * 1.94, 1.8, 1.5, mats.gothicStoneSolid, mats.wroughtIron);
      rib.position.set(vp[0], vp[1] - vh[1], vp[2] + dz);
      scene.add(rib);
    }
    const vaultLight = new THREE.PointLight(0xff8844, 3.4, 90, 0);
    vaultLight.position.set(vp[0], vp[1] + 8, vp[2] - 4);
    scene.add(vaultLight);

    const guideCableMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.16 });
    const guideCable = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(an.doorPos[0], an.doorPos[1] - 7.5, an.doorPos[2] + 14),
        new THREE.Vector3(an.doorPos[0], an.doorPos[1] - 5.2, an.doorPos[2] + 6),
        new THREE.Vector3(an.doorPos[0], an.doorPos[1] - 3.0, an.doorPos[2] + 0.5)
      ]), 18, 0.24, 6, false),
      guideCableMat
    );
    scene.add(guideCable);

    anomalyRig.portalMat = portalMat;
    anomalyRig.outerDoorGrp = outerDoor.grp;
    anomalyRig.innerDoorGrp = innerDoor.grp;
    anomalyRig.outerDoorQuad = outerDoor.quad;
    anomalyRig.innerDoorQuad = innerDoor.quad;
    anomalyRig.vaultPlusZWall = vaultWalls.plusZWall;
    anomalyRig.guideCableMat = guideCableMat;
  } else if (an && an.type === 'klein_corridor') {
    // STRATUM IV: Parity-Flip Klein Corridor (96u straight tunnel + 1-cell already-inverted ghost extensions!)
    const [cx, cy] = an.centerXY;
    const midZ = (an.zStart + an.zEnd) * 0.5;
    const L = an.length;
    const rad = an.corridorRadius || 6.2;

    const corridorGroup = new THREE.Group();
    corridorGroup.position.set(cx, cy, midZ);
    scene.add(corridorGroup);

    const hazardMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide });
    const sec18Mat = createStencilPlateMat('SECTOR 18', '#facc15', 'KLEIN TRANSIT // INVERT');

    const populateKleinSpan = (parent, spanLen, zCenterLocal, isInvertedGhost = false) => {
      const spanGrp = new THREE.Group();
      spanGrp.position.set(0, 0, zCenterLocal);
      if (isInvertedGhost) spanGrp.rotation.z = Math.PI;

      // Outer organic vascular tube shell
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.12, rad * 1.12, spanLen, 18, 12, true), shaftMat);
      shell.rotation.x = Math.PI / 2;
      spanGrp.add(shell);

      // FLOOR (local -Y): Grated Navy steel catwalk + bright yellow hazard stripes + SECTOR 18 bulkheads!
      const deck = new THREE.Mesh(new THREE.BoxGeometry(rad * 1.48, 0.35, spanLen), mats.darkSteel);
      deck.position.set(0, -rad * 0.84, 0);
      spanGrp.add(deck);
      for (const sx of [-1, 1]) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.38, spanLen), hazardMat);
        stripe.position.set(sx * rad * 0.68, -rad * 0.80, 0);
        spanGrp.add(stripe);
      }

      // CEILING (local +Y): Unmistakable crimson pulsing vascular arches & fleshy vein ribs!
      const step = 12;
      for (let z = -spanLen * 0.5 + 6; z <= spanLen * 0.5 - 6; z += step) {
        const ceilArch = new THREE.Mesh(new THREE.TorusGeometry(rad * 0.96, 0.52, 8, 16, Math.PI), mats.tendril);
        ceilArch.position.set(0, 0.4, z);
        spanGrp.add(ceilArch);

        // Stenciled SECTOR 18 bulkhead plates mounted along floor-level side walls
        if (Math.abs(z) % 24 < 12) {
          for (const sx of [-1, 1]) {
            const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.2), sec18Mat);
            sign.position.set(sx * (rad * 0.88), -rad * 0.36, z);
            sign.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
            spanGrp.add(sign);
          }
        }
      }

      // Half-buried procedural U.S. Navy F-14A tail fin jutting up out of the floor grating!
      const tailGrp = new THREE.Group();
      tailGrp.position.set(1.6, -rad * 0.78, 0);
      for (const sx of [-1.05, 1.05]) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 3.2), mats.jetHull);
        fin.position.set(sx, 1.15, 0);
        fin.rotation.z = sx > 0 ? -0.14 : 0.14;
        tailGrp.add(fin);
      }
      const tailDeck = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 4.2), mats.darkSteel);
      tailDeck.position.set(0, 0.18, 0.2);
      tailGrp.add(tailDeck);
      spanGrp.add(tailGrp);

      parent.add(spanGrp);
    };

    // Main 96-unit span + 1-cell (32u) ALREADY-INVERTED ghost preview extensions beyond both seams!
    populateKleinSpan(corridorGroup, L, 0, false);
    populateKleinSpan(corridorGroup, 32, -(L * 0.5 + 16), true);
    populateKleinSpan(corridorGroup, 32, +(L * 0.5 + 16), true);

    const guideCableMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.18 });
    const guideCable = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, L, 6), guideCableMat);
    guideCable.rotation.x = Math.PI / 2;
    guideCable.position.set(0, -rad * 0.72, 0);
    corridorGroup.add(guideCable);

    anomalyRig.corridorGroup = corridorGroup;
    anomalyRig.guideCableMat = guideCableMat;
  }

  // Floor 5 Living Core Boss Arena: Giant 110x110x110 Escher 6-Face Cube (Navy/Hangar 18 architecture on all 6 faces!)
  if (maze.isBossFloor) {
    const cCenter = an && an.center ? an.center : [0, 0, -70];
    const ch = an && an.half ? an.half[0] : 55.0;
    const [cx, cy, cz] = cCenter;
    const catStripeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide });
    const catSignMat = createStencilPlateMat('CATAPULT 01', '#facc15', 'CVN-65 INVERTED DECK');
    const h18SignMat = createStencilPlateMat('HANGAR 18', '#38bdf8', 'GROOM LAKE // SEALED');

    // +Y FACE (CEILING): Inverted CVN-65 Carrier Catapult Tracks + Jet Blast Deflectors (foreshadows Vault 18!)
    const ceilGrp = new THREE.Group();
    ceilGrp.position.set(cx, cy + ch - 0.8, cz);
    ceilGrp.rotation.x = Math.PI; // Local "down" points upward into ceiling!
    for (const tx of [-14, 14]) {
      const track = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 86), mats.darkSteel);
      track.position.set(tx, 0.35, 0);
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 84), catStripeMat);
      slot.position.set(tx, 0.38, 0);
      const jbd = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.2, 0.75), mats.wroughtIron);
      jbd.position.set(tx, 2.2, 34);
      jbd.rotation.x = 0.42;
      ceilGrp.add(track, slot, jbd);
    }
    const ceilSign = new THREE.Mesh(new THREE.PlaneGeometry(18, 9), catSignMat);
    ceilSign.rotation.x = -Math.PI / 2;
    ceilSign.position.set(0, 0.6, -24);
    ceilGrp.add(ceilSign);
    scene.add(ceilGrp);

    // -X FACE (PORT WALL): Colossal Hangar 18 Corrugated Steel Blast Doors oriented sideways!
    const portGrp = new THREE.Group();
    portGrp.position.set(cx - ch + 1.0, cy, cz);
    portGrp.rotation.z = -Math.PI / 2;
    for (let si = -3; si <= 3; si++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(44, 1.4, 5.2), si % 2 === 0 ? mats.darkSteel : mats.obsidian);
      slat.position.set(0, 0.7, si * 7.2);
      portGrp.add(slat);
    }
    const h18Sign = new THREE.Mesh(new THREE.PlaneGeometry(18, 9), h18SignMat);
    h18Sign.rotation.x = -Math.PI / 2;
    h18Sign.position.set(0, 1.5, 0);
    portGrp.add(h18Sign);
    scene.add(portGrp);

    // +X FACE (STARBOARD WALL): Monumental Inverted CVN-65 Nuclear Island Silhouette & Radar Mast!
    const stbdGrp = new THREE.Group();
    stbdGrp.position.set(cx + ch - 1.0, cy, cz);
    stbdGrp.rotation.z = Math.PI / 2;
    const islandBase = new THREE.Mesh(new THREE.BoxGeometry(18, 12, 34), mats.darkSteel);
    islandBase.position.set(0, 6.0, 0);
    const bridgeCube = new THREE.Mesh(new THREE.BoxGeometry(14, 10, 16), mats.obsidian);
    bridgeCube.position.set(0, 16.0, -2);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.4, 16, 6), mats.wroughtIron);
    mast.position.set(0, 26.0, -2);
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.4, 0), mats.hellEmber);
    beacon.position.set(0, 34.5, -2);
    stbdGrp.add(islandBase, bridgeCube, mast, beacon);
    scene.add(stbdGrp);

    // -Y FACE (FLOOR): Grated Industrial Flight Deck Catwalks spanning above the glowing Living Core magma!
    for (const dz of [-24, 0, 24]) {
      const grate = new THREE.Mesh(new THREE.BoxGeometry(92, 0.85, 6.2), mats.darkSteel);
      grate.position.set(cx, cy - ch + 1.4, cz + dz);
      scene.add(grate);
    }

    // ±Z FACES (FORE/AFT WALLS): Heavy Battleship Bulkhead Ribbing & Assimilated F-14A Echo!
    for (const fz of [cz + ch - 1.5, cz - ch + 1.5]) {
      for (const rx of [-36, -18, 18, 36]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(2.6, 98, 2.8), mats.wroughtIron);
        rib.position.set(cx + rx, cy, fz);
        scene.add(rib);
      }
    }

    // 3 Colossal Arterial Tethers feeding the Living Core center + Assimilated F-14A Echo
    for (const [ax, ay, az] of [[-50, 32, -66], [50, 32, -66], [0, 50, -76]]) {
      const tetherCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(ax, ay, az),
        new THREE.Vector3(ax * 0.45, ay * 0.40 + 4, -68),
        new THREE.Vector3(0, 2, -68)
      ]);
      const tether = new THREE.Mesh(new THREE.TubeGeometry(tetherCurve, 16, 0.85, 8, false), mats.tendril);
      scene.add(tether);
      tendrilMeshes.push({ mesh: tether, phase: ax * 0.17 + ay * 0.11, baseX: 0 });
    }
    const echoJet = buildTomcat3D(mats, 1.45);
    echoJet.position.set(-46.0, -6.0, -56.0);
    echoJet.rotation.set(0.45, 0.92, -0.68);
    scene.add(echoJet);
  }

  // Shootable Floor Seal Lock Node (Floors 1..4)
  let sealGroup = null, sealCore = null, sealRing1 = null, sealRing2 = null;
  if (maze.sealPos) {
    sealGroup = new THREE.Group();
    sealGroup.position.set(maze.sealPos[0], maze.sealPos[1], maze.sealPos[2]);
    sealCore = new THREE.Mesh(new THREE.OctahedronGeometry(3.1, 0), isOrganic ? mats.tendril : (isHellish ? mats.hellEmber : mats.beacon));
    sealRing1 = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.34, 6, 20), isOrganic ? mats.hellEmber : mats.obsidian);
    sealRing2 = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.28, 6, 20), ribMat);
    sealGroup.add(sealCore, sealRing1, sealRing2);
    scene.add(sealGroup);
  }

  // End-of-Floor Dimensional Warp Portal (Floors 1..4 = Next Floor Warp; Floor 5 = Colossal Living Core Portal!)
  const portalGroup = new THREE.Group();
  portalGroup.position.set(maze.portalPos[0], maze.portalPos[1], maze.portalPos[2]);
  const pRad = maze.isBossFloor ? 15.0 : 6.8;
  const portalDisc = new THREE.Mesh(new THREE.CircleGeometry(pRad, 32), mats.hellPortal);
  const portalFrame = new THREE.Mesh(new THREE.TorusGeometry(pRad + 0.45, maze.isBossFloor ? 1.15 : 0.62, 8, 24), isOrganic ? mats.tendril : mats.wroughtIron);
  const portalInnerRing = new THREE.Mesh(new THREE.TorusGeometry(pRad - 0.55, 0.30, 6, 28), mats.hellEmber);
  portalGroup.add(portalDisc, portalFrame, portalInnerRing);

  const shardCount = maze.isBossFloor ? 12 : 8;
  for (let i = 0; i < shardCount; i++) {
    const a = (i / shardCount) * Math.PI * 2;
    const shard = new THREE.Mesh(new THREE.ConeGeometry(maze.isBossFloor ? 0.95 : 0.55, maze.isBossFloor ? 3.8 : 2.1, 5), mats.obsidian);
    shard.position.set(Math.cos(a) * (pRad + 1.8), Math.sin(a) * (pRad + 1.8), 0);
    shard.rotation.z = a - Math.PI * 0.5;
    portalGroup.add(shard);
  }
  scene.add(portalGroup);

  const portalLight = new THREE.PointLight(isOrganic ? 0xff22aa : (isHellish ? 0xff4411 : 0x66ffaa), 2.8, 72, 0);
  portalLight.position.set(maze.portalPos[0], maze.portalPos[1], maze.portalPos[2] + 6);
  scene.add(portalLight);

  // Side-Branch Element-115 Recharge Caches
  const pickupMeshes = maze.pickups.map((pk) => {
    const pg = new THREE.Group();
    pg.position.set(pk.pos[0], pk.pos[1], pk.pos[2]);
    pg.add(new THREE.Mesh(new THREE.OctahedronGeometry(1.35, 0), mats.beacon));
    const halo = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.14, 6, 14), mats.darkSteel);
    pg.add(halo);
    scene.add(pg);
    return pg;
  });

  // Floor 5 Boss Mesh
  let bossRig = null;
  if (maze.boss) {
    bossRig = buildArchonMalakorBoss(mats);
    bossRig.group.position.set(maze.boss.pos[0], maze.boss.pos[1], maze.boss.pos[2]);
    scene.add(bossRig.group);
  }

  // Ship Dynamic Headlight + Chalk Flare
  const shipLight = new THREE.PointLight(0xffffff, 2.35, 50, 0);
  scene.add(shipLight);
  const flareLight = new THREE.PointLight(0x88ffcc, 0, 42, 0);
  scene.add(flareLight);
  const flareMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), mats.beacon);
  flareMesh.visible = false;
  scene.add(flareMesh);

  // Procedural Enemies
  const droneMeshes = maze.enemies.map((en) => {
    const dm = buildProceduralEnemyMesh(en.type, mats);
    dm.position.set(en.pos[0], en.pos[1], en.pos[2]);
    scene.add(dm);
    return dm;
  });

  // Projectile & 3D Debris Shard Pools (Teardrop-Diamond Lance, Amber Prism, Black-Hole Orb, Enemy Shard)
  const teardropGeo = makeTeardropDiamondGeometry(8);
  const prismGeo = new THREE.OctahedronGeometry(0.42, 0);
  prismGeo.scale(0.65, 0.65, 1.85);
  const orbCoreGeo = new THREE.SphereGeometry(0.55, 12, 10);
  const orbRingGeo = new THREE.TorusGeometry(0.95, 0.11, 6, 16);
  const enemyShardGeo = new THREE.OctahedronGeometry(0.52, 0);

  const boltMeshes = [];
  for (let i = 0; i < 28; i++) {
    const grp = new THREE.Group();
    const lanceMesh = new THREE.Mesh(teardropGeo, mats.lanceBoltMat);
    lanceMesh.scale.set(0.95, 0.95, 1.35);
    const prismMesh = new THREE.Mesh(prismGeo, mats.prismBoltMat);
    const orbGroup = new THREE.Group();
    orbGroup.add(new THREE.Mesh(orbCoreGeo, mats.blackHoleMat));
    const ringA = new THREE.Mesh(orbRingGeo, mats.orbRingMat);
    ringA.rotation.set(1.15, 0.25, 0);
    const ringB = new THREE.Mesh(orbRingGeo, mats.lanceBoltMat);
    ringB.scale.setScalar(1.18);
    ringB.rotation.set(-0.95, 0.65, 0);
    orbGroup.add(ringA, ringB);
    const enemyMesh = new THREE.Mesh(enemyShardGeo, mats.enemyPlasmaMat);

    grp.add(lanceMesh, prismMesh, orbGroup, enemyMesh);
    grp.userData = { lanceMesh, prismMesh, orbGroup, ringA, ringB, enemyMesh };
    grp.visible = false;
    scene.add(grp);
    boltMeshes.push(grp);
  }
  const debrisPool = [];
  const debrisGeo = new THREE.OctahedronGeometry(0.45, 0);
  for (let i = 0; i < 36; i++) {
    const dm = new THREE.Mesh(debrisGeo, mats.obsidian);
    dm.visible = false;
    scene.add(dm);
    debrisPool.push({ mesh: dm, vel: [0, 0, 0], life: 0 });
  }

  return {
    scene, turbines, braziers, wallEyeMeshes, tendrilMeshes,
    sealGroup, sealCore, sealRing1, sealRing2,
    portalGroup, portalInnerRing, portalLight,
    pickupMeshes, bossRig, anomalyRig, carvedRig,
    shipLight, flareLight, flareMesh, droneMeshes, boltMeshes, debrisPool
  };
}

// ==================== PHASE 2: HALF-LIFE 1 "ANOMALOUS MATERIALS" TEST CART & RESONANCE CASCADE ====================
export function buildCascadeChamberScene(mats) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x222024);

  scene.add(new THREE.HemisphereLight(0xf6f3ea, 0x3b3842, 1.9));
  const dir = new THREE.DirectionalLight(0xffffff, 1.9);
  dir.position.set(8, 28, 16);
  scene.add(dir);

  // Circular Anti-Mass Spectrometer Test Chamber (radius 22, height 28)
  const wallCyl = new THREE.Mesh(new THREE.CylinderGeometry(22, 22, 28, 16, 1, true), mats.industrialIn);
  wallCyl.position.set(0, 12, -4);
  scene.add(wallCyl);
  const ceil = new THREE.Mesh(new THREE.CircleGeometry(22.5, 16), mats.concrete);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, 26, -4);
  scene.add(ceil);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(22.5, 16), mats.concrete);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -4);
  scene.add(floor);

  // Raised steel observation gallery window band high on the rear wall
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(1.1, 26, 1.4), mats.darkSteel);
    rib.position.set(Math.cos(a) * 21.1, 13, -4 + Math.sin(a) * 21.1);
    rib.rotation.y = -a;
    scene.add(rib);
  }

  // Recessed steel test-cart rails leading straight from z = +9 into the center Containment Beam at z = -6!
  for (const sx of [-1.05, 1.05]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 18), mats.darkSteel);
    rail.position.set(sx, 0.04, 1.5);
    scene.add(rail);
  }

  // Towering 3-Tier Rotating Anti-Mass Spectrometer Rotor Overhead (classic HL1 silhouette!)
  const rotorGroup = new THREE.Group();
  rotorGroup.position.set(0, 14.5, -6);
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2 + i * 2.1, 0.45, 6, 18), mats.darkSteel);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = i * 2.6;
    rotorGroup.add(ring);
  }
  const emitterNozzle = new THREE.Mesh(new THREE.ConeGeometry(2.8, 5.5, 8), mats.obsidian);
  emitterNozzle.rotation.x = Math.PI;
  emitterNozzle.position.y = -3.8;
  rotorGroup.add(emitterNozzle);
  scene.add(rotorGroup);

  // Floor emitter ring at z = -6
  const floorRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.32, 8, 24), mats.beacon);
  floorRing.rotation.x = Math.PI / 2;
  floorRing.position.set(0, 0.18, -6);
  scene.add(floorRing);

  // Blinding Vertical Element-115 Containment Beam at (0, 0..16, -6)
  const beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 16, 12, 1, true), mats.beacon);
  beamMesh.position.set(0, 8.0, -6);
  scene.add(beamMesh);

  // PUSHABLE 3D PROCEDURAL ELEMENT-115 SAMPLE CART (Gordon Freeman HL1 Homage!)
  const cartGroup = new THREE.Group();
  cartGroup.position.set(0, 0, 5.5);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 2.5), mats.darkSteel);
  deck.position.y = 0.88;
  cartGroup.add(deck);
  // Rear push-handlebar frame
  for (const sx of [-0.95, 0.95]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.35, 0.14), mats.obsidian);
    post.position.set(sx, 1.45, 1.12);
    cartGroup.add(post);
  }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 0.14), mats.jetHull);
  bar.position.set(0, 2.05, 1.12);
  cartGroup.add(bar);
  // 4 steel rail wheels
  for (const sx of [-1.02, 1.02]) {
    for (const sz of [-0.85, 0.85]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 10), mats.obsidian);
      wh.rotation.z = Math.PI / 2;
      wh.position.set(sx, 0.34, sz);
      cartGroup.add(wh);
    }
  }
  // Glowing levitating Element-115 Crystal Sample on the cart cradle!
  const cradle = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.42, 8), mats.obsidian);
  cradle.position.y = 1.18;
  cartGroup.add(cradle);
  const sampleCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 0), mats.beacon);
  sampleCrystal.position.y = 1.92;
  cartGroup.add(sampleCrystal);
  scene.add(cartGroup);

  // Roaring Colossal Hell Portal visible directly behind the Anti-Mass Beam (implodes during Resonance Cascade!)
  const hellGateGroup = new THREE.Group();
  hellGateGroup.position.set(0, 8.2, -21.5);
  const gateDisc = new THREE.Mesh(new THREE.CircleGeometry(9.6, 32), mats.hellPortal);
  const gateFrame = new THREE.Mesh(new THREE.TorusGeometry(10.0, 0.85, 8, 24), mats.wroughtIron);
  const gateRing = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.32, 6, 28), mats.hellEmber);
  hellGateGroup.add(gateDisc, gateFrame, gateRing);
  scene.add(hellGateGroup);

  // 10 Procedural Resonance Cascade Lightning Arc Bolts (hidden until Cascade triggers!)
  const arcPool = [];
  for (let i = 0; i < 10; i++) {
    const arc = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 14, 5), i % 2 === 0 ? mats.beacon : mats.hellEmber);
    arc.visible = false;
    scene.add(arc);
    arcPool.push(arc);
  }

  const beamLight = new THREE.PointLight(0x88ffcc, 2.8, 42, 0);
  beamLight.position.set(0, 5, -6);
  scene.add(beamLight);

  return { scene, rotorGroup, beamMesh, cartGroup, sampleCrystal, hellGateGroup, arcPool, beamLight };
}
