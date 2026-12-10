// Coronado Cowboys: 100% Procedural Three.js Geometry & GLSL Shader World Builder for Area 51
// ZERO prebaked textures, ZERO PNG sprites, ZERO static image assets.
// Seamlessly transitions from 1995 Descent 1/2 Industrial Black-Site Mine (Stratum I)
// -> Breached Excavation (Stratum II) -> Diablo 1/2 Gothic Cathedral Catacombs (Stratum III)
// -> Ground Zero: The Accidental Portal to Hell (Stratum IV) -> Vault 18 Inverted CVN-65 Reveal.

import * as THREE from 'three';
import { DRILL_CORE_POS, RIFT_CORE_POS, HELL_PORTAL_POS } from './area51MineSdf.js';

// ==================== 100% PROCEDURAL WORLD-SPACE GLSL SURFACE SHADERS ====================
const PROC_SURF_VS = `
varying vec3 vWorldPos;
varying vec3 vWorldNorm;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

function createProceduralSurfaceMaterial({
  mode = 0, // 0 = Descent industrial panels, 1 = fractured basalt, 2 = Diablo gothic ashlar stone
  baseColor = [0.78, 0.76, 0.72],
  darkColor = [0.34, 0.35, 0.39],
  emberStrength = 0.0,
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
      uShipLightPos: { value: new THREE.Vector3(0, 0, -2) },
      uFlarePos: { value: new THREE.Vector3(0, -999, 0) },
      uFlareInt: { value: 0.0 },
      uHellLightPos: { value: new THREE.Vector3(HELL_PORTAL_POS[0], HELL_PORTAL_POS[1], HELL_PORTAL_POS[2] + 10) }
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
uniform vec3 uShipLightPos;
uniform vec3 uFlarePos;
uniform float uFlareInt;
uniform vec3 uHellLightPos;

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

void main() {
  vec3 N = normalize(vWorldNorm);
  if (!gl_FrontFacing) N = -N;
  vec3 P = vWorldPos;

  // Triplanar-style dominant-axis UV for seamless 3D procedural masonry/paneling
  vec3 an = abs(N);
  vec2 uv = (an.y > an.x && an.y > an.z) ? P.xz : ((an.x > an.z) ? P.zy : P.xy);

  float pat = 1.0;
  float emberCrack = 0.0;

  if (uMode == 0) {
    // DESCENT 1/2: Procedural riveted titanium / brutalist concrete bulkhead panels
    vec2 cell = fract(uv * 0.28);
    float seam = smoothstep(0.02, 0.055, min(min(cell.x, 1.0 - cell.x), min(cell.y, 1.0 - cell.y)));
    float subGrid = smoothstep(0.015, 0.04, abs(fract(uv.x * 0.56) - 0.5));
    float grit = fbm3(P * 0.32);
    pat = mix(0.56, 1.0, seam) * mix(0.90, 1.0, subGrid) * (0.86 + grit * 0.22);
  } else if (uMode == 1) {
    // BREACHED EXCAVATION: Fractured volcanic basalt strata + faint glowing deep fissures
    float strata = sin(P.y * 1.45 + fbm3(P * 0.24) * 5.2) * 0.5 + 0.5;
    float crackN = abs(fbm3(P * 0.35) - 0.5);
    float crack = smoothstep(0.025, 0.095, crackN);
    pat = mix(0.36, 0.96, crack) * (0.72 + strata * 0.30);
    emberCrack = (1.0 - smoothstep(0.0, 0.045, crackN)) * uEmberStrength;
  } else {
    // DIABLO 1/2: Carved Gothic ashlar stone blocks + deep mortar grooves + weathered soot
    float row = floor(uv.y * 0.55);
    vec2 bUv = vec2(fract(uv.x * 0.32 + mod(row, 2.0) * 0.5), fract(uv.y * 0.55));
    float mortar = smoothstep(0.03, 0.085, min(min(bUv.x, 1.0 - bUv.x), min(bUv.y, 1.0 - bUv.y)));
    float blockTone = 0.80 + 0.24 * hash31(vec3(floor(uv.x * 0.32 + mod(row, 2.0) * 0.5), row, floor(P.z * 0.1)));
    float soot = fbm3(P * 0.26);
    pat = mix(0.32, 1.0, mortar) * blockTone * (0.78 + soot * 0.28);
    float deepCr = 1.0 - smoothstep(0.0, 0.04, abs(fbm3(P * 0.28) - 0.52));
    emberCrack = deepCr * uEmberStrength * smoothstep(-48.0, -76.0, P.y);
  }

  vec3 albedo = mix(uDarkColor, uBaseColor, clamp(pat, 0.0, 1.0));

  // Procedural multi-source lighting (linear space — lifted to sRGB in Pass 2)
  vec3 hemi = mix(vec3(0.28, 0.27, 0.30), vec3(0.76, 0.74, 0.70), N.y * 0.5 + 0.5);
  vec3 sunDir = normalize(vec3(0.32, 0.85, 0.42));
  float diff = max(dot(N, sunDir), 0.0) * 0.52;

  // Ship dynamic headlight
  vec3 toShip = uShipLightPos - P;
  float shipDist = length(toShip);
  float shipAtt = clamp(1.0 - shipDist / 48.0, 0.0, 1.0);
  float shipDiff = max(dot(N, toShip / max(0.001, shipDist)), 0.0) * shipAtt * shipAtt * 1.15;

  // Flare dynamic light
  vec3 toFl = uFlarePos - P;
  float flDist = length(toFl);
  float flAtt = clamp(1.0 - flDist / 42.0, 0.0, 1.0) * uFlareInt;
  float flDiff = max(dot(N, toFl / max(0.001, flDist)), 0.0) * flAtt * 0.95;

  // Abyssal Hell Portal + Cathedral brazier underglow
  vec3 toHell = uHellLightPos - P;
  float hellDist = length(toHell);
  float hellAtt = clamp(1.0 - hellDist / 96.0, 0.0, 1.0);
  float hellPulse = 0.88 + 0.12 * sin(uTime * 3.1 + P.z * 0.08);
  float hellDiff = (0.35 + 0.65 * max(dot(N, toHell / max(0.001, hellDist)), 0.0)) * hellAtt * hellPulse;
  // Underglow from deep lava river below y = -66
  float lavaGlow = clamp(1.0 - max(0.0, P.y + 68.0) / 28.0, 0.0, 1.0) * smoothstep(-95.0, -135.0, P.z) * (0.45 + 0.55 * max(-N.y, 0.0));

  vec3 lit = albedo * (hemi * 0.68 + vec3(diff + shipDiff + flDiff));
  // Subtle crimson-ember warmth in Stratum III/IV without falsely triggering pure-emissive mask on stone
  lit += albedo * vec3(0.42, 0.24, 0.16) * (hellDiff * 0.95 + lavaGlow * 0.72);
  // True blazing ember crack signal (high red vs green/blue triggers Pass 2 molten hellfire bleed!)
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

// ==================== SHARED PROCEDURAL MATERIAL PALETTE ====================
export function createProceduralMaterials() {
  const industrial = createProceduralSurfaceMaterial({
    mode: 0, baseColor: [0.82, 0.80, 0.76], darkColor: [0.46, 0.48, 0.52], side: THREE.DoubleSide
  });
  const industrialIn = createProceduralSurfaceMaterial({
    mode: 0, baseColor: [0.80, 0.78, 0.74], darkColor: [0.42, 0.44, 0.48], side: THREE.BackSide
  });
  const basalt = createProceduralSurfaceMaterial({
    mode: 1, baseColor: [0.62, 0.58, 0.54], darkColor: [0.24, 0.23, 0.26], emberStrength: 0.55, side: THREE.DoubleSide
  });
  const basaltIn = createProceduralSurfaceMaterial({
    mode: 1, baseColor: [0.58, 0.54, 0.52], darkColor: [0.22, 0.21, 0.24], emberStrength: 0.75, side: THREE.BackSide
  });
  const gothicStone = createProceduralSurfaceMaterial({
    mode: 2, baseColor: [0.64, 0.60, 0.56], darkColor: [0.22, 0.20, 0.23], emberStrength: 0.45, side: THREE.DoubleSide
  });
  const gothicStoneIn = createProceduralSurfaceMaterial({
    mode: 2, baseColor: [0.62, 0.58, 0.54], darkColor: [0.20, 0.18, 0.22], emberStrength: 0.40, side: THREE.BackSide
  });
  const gothicStoneSolid = createProceduralSurfaceMaterial({
    mode: 2, baseColor: [0.58, 0.54, 0.50], darkColor: [0.18, 0.16, 0.20], emberStrength: 0.22, side: THREE.FrontSide
  });

  const magma = createMagmaMaterial();
  const hellfireFlame = createHellfireFlameMaterial();
  const hellPortal = createHellPortalMaterial();

  const animatedMaterials = [industrial, industrialIn, basalt, basaltIn, gothicStone, gothicStoneIn, gothicStoneSolid, magma, hellfireFlame, hellPortal];
  const surfaceMaterials = [industrial, industrialIn, basalt, basaltIn, gothicStone, gothicStoneIn, gothicStoneSolid];

  return {
    apron: new THREE.MeshLambertMaterial({ color: 0xeae5d9 }),
    concrete: new THREE.MeshLambertMaterial({ color: 0xd4cfc3 }),
    concreteIn: new THREE.MeshLambertMaterial({ color: 0xcfcac0, side: THREE.BackSide }),
    concreteDbl: new THREE.MeshLambertMaterial({ color: 0xcfcac0, side: THREE.DoubleSide }),
    darkSteel: new THREE.MeshLambertMaterial({ color: 0x767a84 }),
    obsidian: new THREE.MeshLambertMaterial({ color: 0x3b3f4a }),
    wroughtIron: new THREE.MeshLambertMaterial({ color: 0x2a2830 }),
    jetHull: new THREE.MeshLambertMaterial({ color: 0xdde1e6 }),
    beacon: new THREE.MeshBasicMaterial({ color: 0x00ff88 }),      // Triggers emerald Element-115 accent in Pass 2
    enemyEye: new THREE.MeshBasicMaterial({ color: 0x22ffaa }),
    hellEmber: new THREE.MeshBasicMaterial({ color: 0xff2205 }),   // Triggers blazing crimson-gold Hellfire bleed in Pass 2!
    industrial,
    industrialIn,
    basalt,
    basaltIn,
    gothicStone,
    gothicStoneIn,
    gothicStoneSolid,
    magma,
    hellfireFlame,
    hellPortal,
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

  const s4 = buildS4SportModel3D(mats);
  s4.group.position.set(0, 3.6, -28);
  scene.add(s4.group);

  const hangarLight = new THREE.PointLight(0xe8fff0, 2.6, 56, 0);
  hangarLight.position.set(0, 12, -28);
  scene.add(hangarLight);

  return { scene, shutter, s4 };
}

// ==================== PHASE 1: 4-STRATUM DESCENT-TO-DIABLO PROCEDURAL ABYSS ====================
export function buildDescentToHellScene(mats, initialDrones) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x28262b);

  scene.add(new THREE.HemisphereLight(0xf0eee6, 0x42383e, 1.7));
  const dir = new THREE.DirectionalLight(0xffffff, 1.45);
  dir.position.set(10, 28, 12);
  scene.add(dir);

  // Reusable open-portal hollow room generator (uses chosen procedural shader material!)
  const addHollowRoom = (cx, cy, cz, hx, hy, hz, mat, portals = {}) => {
    const wall = (w, h, px, py, pz, rx, ry) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.position.set(px, py, pz);
      m.rotation.set(rx, ry, 0);
      scene.add(m);
    };
    const framedZ = (zPos, holeW, holeH, holeCy = cy) => {
      const topH = Math.max(0.1, (cy + hy) - (holeCy + holeH * 0.5));
      const botH = Math.max(0.1, (holeCy - holeH * 0.5) - (cy - hy));
      const sideW = Math.max(0.1, hx - holeW * 0.5);
      wall(hx * 2, topH, cx, cy + hy - topH * 0.5, zPos, 0, 0);
      wall(hx * 2, botH, cx, cy - hy + botH * 0.5, zPos, 0, 0);
      wall(sideW, holeH, cx - hx + sideW * 0.5, holeCy, zPos, 0, 0);
      wall(sideW, holeH, cx + hx - sideW * 0.5, holeCy, zPos, 0, 0);
    };
    const framedX = (xPos, holeD, holeH, holeCy = cy, rotY = Math.PI / 2) => {
      const topH = Math.max(0.1, (cy + hy) - (holeCy + holeH * 0.5));
      const botH = Math.max(0.1, (holeCy - holeH * 0.5) - (cy - hy));
      const sideD = Math.max(0.1, hz - holeD * 0.5);
      wall(hz * 2, topH, xPos, cy + hy - topH * 0.5, cz, 0, rotY);
      wall(hz * 2, botH, xPos, cy - hy + botH * 0.5, cz, 0, rotY);
      wall(sideD, holeH, xPos, holeCy, cz - hz + sideD * 0.5, 0, rotY);
      wall(sideD, holeH, xPos, holeCy, cz + hz - sideD * 0.5, 0, rotY);
    };
    const framedY = (yPos, holeW, holeD) => {
      const sideX = Math.max(0.1, hx - holeW * 0.5);
      const sideZ = Math.max(0.1, hz - holeD * 0.5);
      wall(hx * 2, sideZ, cx, yPos, cz - hz + sideZ * 0.5, Math.PI / 2, 0);
      wall(hx * 2, sideZ, cx, yPos, cz + hz - sideZ * 0.5, Math.PI / 2, 0);
      wall(sideX, holeD, cx - hx + sideX * 0.5, yPos, cz, Math.PI / 2, 0);
      wall(sideX, holeD, cx + hx - sideX * 0.5, yPos, cz, Math.PI / 2, 0);
    };

    if (portals.leftHole) framedX(cx - hx, portals.leftHole[0], portals.leftHole[1], portals.leftHole[2] ?? cy, Math.PI / 2);
    else wall(hz * 2, hy * 2, cx - hx, cy, cz, 0, Math.PI / 2);
    if (portals.rightHole) framedX(cx + hx, portals.rightHole[0], portals.rightHole[1], portals.rightHole[2] ?? cy, -Math.PI / 2);
    else wall(hz * 2, hy * 2, cx + hx, cy, cz, 0, -Math.PI / 2);

    if (portals.ceilHole) framedY(cy + hy, portals.ceilHole[0], portals.ceilHole[1]);
    else wall(hx * 2, hz * 2, cx, cy + hy, cz, Math.PI / 2, 0);
    if (portals.floorHole) framedY(cy - hy, portals.floorHole[0], portals.floorHole[1]);
    else if (!portals.skipFloor) wall(hx * 2, hz * 2, cx, cy - hy, cz, -Math.PI / 2, 0);

    if (portals.nearHole) framedZ(cz + hz, portals.nearHole[0], portals.nearHole[1], portals.nearHole[2] ?? cy);
    else wall(hx * 2, hy * 2, cx, cy, cz + hz, 0, Math.PI);
    if (portals.farHole) framedZ(cz - hz, portals.farHole[0], portals.farHole[1], portals.farHole[2] ?? cy);
    else wall(hx * 2, hy * 2, cx, cy, cz - hz, 0, 0);
  };

  const addOctShaftZ = (cx, cy, cz, r, len, mat, ribMat) => {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.08, r * 1.08, len, 8, 1, true), mat);
    cyl.rotation.x = Math.PI / 2;
    cyl.rotation.y = Math.PI / 8;
    cyl.position.set(cx, cy, cz);
    scene.add(cyl);
    for (let z = cz + len * 0.42; z >= cz - len * 0.42; z -= 5.8) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(r * 1.01, 0.34, 6, 8), ribMat);
      rib.rotation.z = Math.PI / 8;
      rib.position.set(cx, cy, z);
      scene.add(rib);
    }
  };

  // ==================== STRATUM I: DESCENT 1/2 INDUSTRIAL BLACK-SITE MINE ====================
  addHollowRoom(0, 0, -6, 9.0, 6.4, 11.5, mats.industrial, { farHole: [10.4, 10.4, 0] });
  addOctShaftZ(0, 0, -27.75, 5.2, 21.0, mats.industrialIn, mats.darkSteel);
  addHollowRoom(0, 2, -52, 15.5, 11.0, 14.0, mats.industrial, {
    nearHole: [10.4, 10.4, 0],
    floorHole: [13.2, 13.2]
  });

  // Drop Well 1 (Vertical Turbine Shaft)
  const wellCyl1 = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 6.6, 12.0, 8, 1, true), mats.industrialIn);
  wellCyl1.rotation.y = Math.PI / 8;
  wellCyl1.position.set(0, -12.1, -52);
  scene.add(wellCyl1);
  for (let wy = -9.5; wy >= -15.0; wy -= 3.2) {
    const wr = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.3, 6, 8), mats.darkSteel);
    wr.rotation.x = Math.PI / 2;
    wr.position.set(0, wy, -52);
    scene.add(wr);
  }

  for (const sx of [-8.2, 8.2]) {
    for (const sz of [-59.5, -44.5]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(2.7, 22.2, 2.7), mats.darkSteel);
      col.position.set(sx, 2, sz);
      scene.add(col);
    }
  }
  const wellCollar1 = new THREE.Mesh(new THREE.TorusGeometry(6.35, 0.34, 8, 24), mats.beacon);
  wellCollar1.rotation.x = Math.PI / 2;
  wellCollar1.position.set(0, -8.85, -52);
  scene.add(wellCollar1);

  const turbineGroup = new THREE.Group();
  turbineGroup.position.set(0, -14.0, -52);
  const tRim = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.28, 6, 16), mats.obsidian);
  tRim.rotation.x = Math.PI / 2;
  turbineGroup.add(tRim);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 0.72), mats.obsidian);
    const a = (i / 4) * Math.PI * 2;
    blade.position.set(Math.cos(a) * 4.2, 0, Math.sin(a) * 4.2);
    blade.rotation.y = -a;
    turbineGroup.add(blade);
  }
  scene.add(turbineGroup);

  addHollowRoom(0, -22, -52, 10.5, 6.8, 10.5, mats.industrial, {
    ceilHole: [13.2, 13.2],
    farHole: [10.8, 10.8, -22]
  });
  addOctShaftZ(0, -22, -74.25, 5.4, 24.0, mats.industrialIn, mats.darkSteel);

  // Split Armored Blast Door at z = -72 in Shaft B
  const doorTop = new THREE.Mesh(new THREE.BoxGeometry(11.6, 5.7, 1.7), mats.obsidian);
  doorTop.position.set(0, -22 + 2.8, -72);
  const doorBot = new THREE.Mesh(new THREE.BoxGeometry(11.6, 5.7, 1.7), mats.obsidian);
  doorBot.position.set(0, -22 - 2.8, -72);
  const doorLock = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), mats.beacon);
  doorLock.position.set(0, -22, -71.0);
  scene.add(doorTop, doorBot, doorLock);

  // ==================== STRATUM II: BREACHED EXCAVATION & FLOOR CHASM ====================
  addHollowRoom(0, -22, -104, 18.0, 14.0, 18.0, mats.industrial, {
    nearHole: [10.8, 10.8, -22],
    floorHole: [15.4, 15.4] // TORN-OPEN FLOOR BREACH INTO DIABLO ABYSS!
  });

  // Upper Element-115 Drilling Reactor Core in Bay 03
  const drillGroup = new THREE.Group();
  drillGroup.position.set(DRILL_CORE_POS[0], DRILL_CORE_POS[1], DRILL_CORE_POS[2]);
  const coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(4.4, 0), mats.beacon);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(7.6, 0.42, 8, 28), mats.obsidian);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.34, 8, 28), mats.obsidian);
  drillGroup.add(coreMesh, ring1, ring2);
  scene.add(drillGroup);

  const reactorLight = new THREE.PointLight(0x88ffbb, 2.6, 52, 0);
  reactorLight.position.set(DRILL_CORE_POS[0], DRILL_CORE_POS[1], DRILL_CORE_POS[2]);
  scene.add(reactorLight);

  // Glowing crimson warning rim around the torn-open Bay 03 Breach Chasm!
  const breachCollar = new THREE.Mesh(new THREE.TorusGeometry(7.9, 0.42, 6, 12), mats.hellEmber);
  breachCollar.rotation.x = Math.PI / 2;
  breachCollar.position.set(0, -35.8, -104);
  scene.add(breachCollar);

  // Drop Well 2: Fractured Basalt Breach Chasm (y = -36 down to -47) with snapped steel I-beams!
  const wellCyl2 = new THREE.Mesh(new THREE.CylinderGeometry(8.0, 8.2, 16.0, 8, 1, true), mats.basaltIn);
  wellCyl2.rotation.y = Math.PI / 8;
  wellCyl2.position.set(0, -42.0, -104);
  scene.add(wellCyl2);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 5.8), mats.wroughtIron);
    beam.position.set(Math.cos(a) * 6.4, -37.2 - i * 2.1, -104 + Math.sin(a) * 6.4);
    beam.rotation.set(0.35, -a, 0.25);
    scene.add(beam);
  }

  // ==================== STRATUM III: DIABLO 1/2 GOTHIC CATHEDRAL CATACOMBS ====================
  addHollowRoom(0, -58, -104, 14.0, 11.0, 14.0, mats.gothicStone, {
    ceilHole: [15.4, 15.4],
    farHole: [22.8, 22.0, -58]
  });

  // Massive Cathedral Nave of Bone & Iron (z = -118 to -158) with Flanking Transept Alcoves!
  addHollowRoom(0, -58, -138, 11.5, 13.0, 20.0, mats.gothicStone, {
    nearHole: [22.8, 22.0, -58],
    farHole: [22.8, 25.0, -58],
    leftHole: [15.5, 18.5, -58],
    rightHole: [15.5, 18.5, -58],
    skipFloor: true
  });
  // Flanking West & East Transept Alcoves
  addHollowRoom(-16.8, -58, -138, 5.4, 9.5, 8.0, mats.gothicStone, { rightHole: [15.5, 18.5, -58] });
  addHollowRoom( 16.8, -58, -138, 5.4, 9.5, 8.0, mats.gothicStone, { leftHole: [15.5, 18.5, -58] });

  // Procedural Voronoi Magma River glowing along the bottom of the Cathedral Nave!
  const naveMagma = new THREE.Mesh(new THREE.PlaneGeometry(24, 44), mats.magma);
  naveMagma.rotation.x = -Math.PI / 2;
  naveMagma.position.set(0, -70.9, -138);
  scene.add(naveMagma);

  // Fractured Gothic Stone Causeway Bridge suspended over the magma river
  const causeway = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.9, 40), mats.gothicStoneSolid);
  causeway.position.set(0, -67.8, -138);
  scene.add(causeway);

  // 6 Soaring Procedural Pointed Gothic Arch Ribs + Fluted Pillars + Swaying Hellfire Braziers!
  const braziers = [];
  for (let i = 0; i < 6; i++) {
    const az = -118 - i * 7.6;
    const arch = buildGothicArchRib(11.1, 13.5, 25.4, 1.35, 1.15, mats.gothicStoneSolid, mats.wroughtIron);
    arch.position.set(0, -70.8, az);
    scene.add(arch);
  }
  for (const pz of [-124, -138, -152]) {
    for (const sx of [-8.8, 8.8]) {
      const pil = buildFlutedPillar(1.15, 25.8, mats.gothicStoneSolid, mats.wroughtIron);
      pil.position.set(sx, -58.0, pz);
      scene.add(pil);
    }
    // Hanging iron-cage braziers down the center-sides of the Cathedral Nave
    for (const sx of [-5.8, 5.8]) {
      const braz = buildHangingBrazier(6.4, mats.wroughtIron, mats.hellfireFlame);
      braz.position.set(sx, -45.2, pz);
      scene.add(braz);
      braziers.push({ mesh: braz, phase: pz * 0.17 + sx });
    }
  }
  const naveLight = new THREE.PointLight(0xff6b35, 2.4, 62, 0);
  naveLight.position.set(0, -56, -138);
  scene.add(naveLight);

  // ==================== STRATUM IV: GROUND ZERO — THE ACCIDENTAL PORTAL TO HELL ====================
  addHollowRoom(0, -60, -188, 26.0, 23.0, 30.0, mats.gothicStone, {
    nearHole: [22.8, 25.0, -58],
    skipFloor: true
  });

  // Colossal Boiling Procedural Magma Lake covering the floor of the Abyssal Sanctum!
  const sanctumMagma = new THREE.Mesh(new THREE.PlaneGeometry(54, 62), mats.magma);
  sanctumMagma.rotation.x = -Math.PI / 2;
  sanctumMagma.position.set(0, -82.8, -188);
  scene.add(sanctumMagma);

  // Giant Gothic Sanctuary Arches framing the Hell Portal cavern
  for (const az of [-166, -184, -202]) {
    const bigArch = buildGothicArchRib(25.2, 22.0, 44.8, 2.1, 1.85, mats.gothicStoneSolid, mats.wroughtIron);
    bigArch.position.set(0, -82.8, az);
    scene.add(bigArch);
  }

  // 4 Torn-Open US Gov Element-115 Containment Pylons ripped backward around the Hell Portal!
  for (const [px, pz, ry] of [
    [-15.5, -198,  0.55],
    [ 15.5, -198, -0.55],
    [-19.0, -176,  0.95],
    [ 19.0, -176, -0.95]
  ]) {
    const py = buildShatteredPylon(mats.darkSteel, mats.hellEmber);
    py.position.set(px, -82.8, pz);
    py.rotation.y = ry;
    scene.add(py);
  }

  // THE ACCIDENTAL PORTAL TO HELL (Colossal 28m Swirling GLSL Vortex + Obsidian Shard Ring!)
  const hellPortalGroup = new THREE.Group();
  hellPortalGroup.position.set(HELL_PORTAL_POS[0], HELL_PORTAL_POS[1], HELL_PORTAL_POS[2]);

  const portalDisc = new THREE.Mesh(new THREE.CircleGeometry(14.8, 36), mats.hellPortal);
  hellPortalGroup.add(portalDisc);

  const portalFrame = new THREE.Mesh(new THREE.TorusGeometry(15.2, 1.15, 8, 24), mats.wroughtIron);
  hellPortalGroup.add(portalFrame);
  const portalInnerRing = new THREE.Mesh(new THREE.TorusGeometry(13.8, 0.36, 6, 32), mats.hellEmber);
  hellPortalGroup.add(portalInnerRing);

  // 12 Orbiting Jagged Obsidian Shards torn from the cavern walls by the Hell Rift!
  const portalShards = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.8 + (i % 3) * 1.4, 5), mats.obsidian);
    shard.position.set(Math.cos(a) * 17.5, Math.sin(a) * 17.5, (i % 2 === 0 ? 1.5 : -1.5));
    shard.rotation.z = a - Math.PI * 0.5;
    hellPortalGroup.add(shard);
    portalShards.push(shard);
  }
  scene.add(hellPortalGroup);

  // Corrupted Abyssal Rift Seal Core hovering in front of the Hell Portal (destroy to enter!)
  const riftCoreGroup = new THREE.Group();
  riftCoreGroup.position.set(RIFT_CORE_POS[0], RIFT_CORE_POS[1], RIFT_CORE_POS[2]);
  const riftCoreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(4.6, 0), mats.hellEmber);
  const riftRing1 = new THREE.Mesh(new THREE.TorusGeometry(7.8, 0.44, 6, 18), mats.wroughtIron);
  const riftRing2 = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.34, 6, 20), mats.obsidian);
  riftCoreGroup.add(riftCoreMesh, riftRing1, riftRing2);
  scene.add(riftCoreGroup);

  const hellLight = new THREE.PointLight(0xff4411, 3.2, 92, 0);
  hellLight.position.set(HELL_PORTAL_POS[0], HELL_PORTAL_POS[1], HELL_PORTAL_POS[2] + 12);
  scene.add(hellLight);

  // Ship Dynamic Headlight + Chalk Phase Flare
  const shipLight = new THREE.PointLight(0xffffff, 2.3, 48, 0);
  scene.add(shipLight);
  const flareLight = new THREE.PointLight(0x88ffcc, 0, 42, 0);
  scene.add(flareLight);
  const flareMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), mats.beacon);
  flareMesh.visible = false;
  scene.add(flareMesh);

  // Procedural 3D Enemy Pool (matching initialDrones types: Descent Gunships + Diablo Horned Sentinels!)
  const droneMeshes = [];
  for (let i = 0; i < initialDrones.length; i++) {
    const dm = buildProceduralEnemyMesh(initialDrones[i].type, mats);
    scene.add(dm);
    droneMeshes.push(dm);
  }

  // Procedural 3D Projectile & Tumbling Shard Debris Pools
  const boltMeshes = [];
  for (let i = 0; i < 12; i++) {
    const bm = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), mats.beacon);
    bm.visible = false;
    scene.add(bm);
    boltMeshes.push(bm);
  }
  const debrisPool = [];
  const debrisGeo = new THREE.OctahedronGeometry(0.42, 0);
  for (let i = 0; i < 32; i++) {
    const dm = new THREE.Mesh(debrisGeo, mats.obsidian);
    dm.visible = false;
    scene.add(dm);
    debrisPool.push({ mesh: dm, vel: [0, 0, 0], life: 0 });
  }

  return {
    scene, turbineGroup, doorTop, doorBot, doorLock,
    drillGroup, coreMesh, ring1, ring2, reactorLight,
    riftCoreGroup, riftCoreMesh, riftRing1, riftRing2,
    hellPortalGroup, portalInnerRing, portalShards, hellLight,
    braziers, shipLight, flareLight, flareMesh, droneMeshes, boltMeshes, debrisPool
  };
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

// ==================== DYNAMIC 100% PROCEDURAL 3D TREE-MAZE SCENE BUILDER (FLOORS 1-4) ====================
export function buildFloorSceneFromMaze(maze, mats) {
  const scene = new THREE.Scene();
  const isHellish = maze.floor >= 3;
  scene.background = new THREE.Color(isHellish ? 0x1e1416 : 0x2c2b30);

  scene.add(new THREE.HemisphereLight(isHellish ? 0xf6dcd0 : 0xf4f2ea, isHellish ? 0x3b2220 : 0x4b4d56, 1.75));
  const dir = new THREE.DirectionalLight(0xffffff, 1.45);
  dir.position.set(14, 34, 16);
  scene.add(dir);

  const roomMat = maze.theme.surfaceKind === 'industrial'
    ? mats.industrial
    : (maze.theme.surfaceKind === 'basalt' ? mats.basalt : mats.gothicStone);
  const shaftMat = maze.theme.surfaceKind === 'industrial'
    ? mats.industrialIn
    : (maze.theme.surfaceKind === 'basalt' ? mats.basaltIn : mats.gothicStoneIn);
  const ribMat = isHellish ? mats.wroughtIron : mats.darkSteel;

  const turbines = [];
  const braziers = [];

  // Reusable 6-face open-portal room mesh builder matching maze.rooms[i] 1:1
  const buildRoomMesh = (rm) => {
    const [cx, cy, cz] = rm.pos;
    const [hx, hy, hz] = rm.half;
    const wall = (w, h, px, py, pz, rx, ry) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), roomMat);
      m.position.set(px, py, pz);
      m.rotation.set(rx, ry, 0);
      scene.add(m);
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

    if (rm.portals.pz) framedZ(cz + hz, hHole, hHole);
    else wall(hx * 2, hy * 2, cx, cy, cz + hz, 0, Math.PI);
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
      // Glowing rim collar around every vertical drop shaft so players immediately spot vertical 3D drops!
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(6.0, 0.34, 6, 16),
        isHellish ? mats.hellEmber : mats.beacon
      );
      collar.rotation.x = Math.PI / 2;
      collar.position.set(cx, cy - hy + 0.16, cz);
      scene.add(collar);
    }
    if (rm.hasPillars && rm.role !== 'boss') {
      const px = hx * 0.68, pz = hz * 0.68;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const pil = isHellish
            ? buildFlutedPillar(0.85, hy * 1.98, mats.gothicStoneSolid, mats.wroughtIron)
            : new THREE.Mesh(new THREE.BoxGeometry(1.4, hy * 1.98, 1.4), mats.darkSteel);
          pil.position.set(cx + sx * px, cy, cz + sz * pz);
          scene.add(pil);
        }
      }
    }
    if (isHellish && rm.role !== 'boss') {
      const arch = buildGothicArchRib(hx * 0.94, hy * 0.95, hy * 1.94, 1.1, 0.95, mats.gothicStoneSolid, mats.wroughtIron);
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
  };

  for (const rm of maze.rooms) buildRoomMesh(rm);

  // Build all connecting 6-axis octagonal 3D shafts
  for (const t of maze.tunnels) {
    const len = t.halfLen * 2;
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(t.radius * 1.08, t.radius * 1.08, len, 8, 1, true), shaftMat);
    cyl.position.set(t.pos[0], t.pos[1], t.pos[2]);
    if (t.axis === 'z') { cyl.rotation.x = Math.PI / 2; cyl.rotation.y = Math.PI / 8; }
    else if (t.axis === 'x') { cyl.rotation.z = Math.PI / 2; cyl.rotation.y = Math.PI / 8; }
    else { cyl.rotation.y = Math.PI / 8; }
    scene.add(cyl);

    // Repeating structural bulkhead rings along shaft
    for (let o = -t.halfLen * 0.55; o <= t.halfLen * 0.55; o += 5.8) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(t.radius * 1.01, 0.30, 6, 8), ribMat);
      if (t.axis === 'z') { rib.position.set(t.pos[0], t.pos[1], t.pos[2] + o); rib.rotation.z = Math.PI / 8; }
      else if (t.axis === 'x') { rib.position.set(t.pos[0] + o, t.pos[1], t.pos[2]); rib.rotation.y = Math.PI / 2; }
      else { rib.position.set(t.pos[0], t.pos[1] + o, t.pos[2]); rib.rotation.x = Math.PI / 2; }
      scene.add(rib);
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
      scene.add(tg);
      turbines.push(tg);
    }
  }

  // Floor 4 Boss Sanctum Special Architecture: Colossal Gothic Sanctuary Arches + 4 Shattered US Gov Containment Pylons!
  if (maze.isBossFloor) {
    for (const az of [-28, -46, -64]) {
      const bigArch = buildGothicArchRib(27.2, 23.0, 46.8, 2.2, 1.9, mats.gothicStoneSolid, mats.wroughtIron);
      bigArch.position.set(0, -23.8, az);
      scene.add(bigArch);
    }
    for (const [px, pz, ry] of [[-17, -64, 0.55], [17, -64, -0.55], [-21, -40, 0.95], [21, -40, -0.95]]) {
      const py = buildShatteredPylon(mats.darkSteel, mats.hellEmber);
      py.position.set(px, -23.8, pz);
      py.rotation.y = ry;
      scene.add(py);
    }
  }

  // Shootable Floor Seal Lock Node (Floors 1..3)
  let sealGroup = null, sealCore = null, sealRing1 = null, sealRing2 = null;
  if (maze.sealPos) {
    sealGroup = new THREE.Group();
    sealGroup.position.set(maze.sealPos[0], maze.sealPos[1], maze.sealPos[2]);
    sealCore = new THREE.Mesh(new THREE.OctahedronGeometry(3.1, 0), isHellish ? mats.hellEmber : mats.beacon);
    sealRing1 = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.34, 6, 20), mats.obsidian);
    sealRing2 = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.28, 6, 20), ribMat);
    sealGroup.add(sealCore, sealRing1, sealRing2);
    scene.add(sealGroup);
  }

  // End-of-Floor Dimensional Warp Portal (Floors 1..3 = Next Floor Warp; Floor 4 = Colossal Portal to Hell!)
  const portalGroup = new THREE.Group();
  portalGroup.position.set(maze.portalPos[0], maze.portalPos[1], maze.portalPos[2]);
  const pRad = maze.isBossFloor ? 15.0 : 6.8;
  const portalDisc = new THREE.Mesh(new THREE.CircleGeometry(pRad, 32), mats.hellPortal);
  const portalFrame = new THREE.Mesh(new THREE.TorusGeometry(pRad + 0.45, maze.isBossFloor ? 1.15 : 0.62, 8, 24), mats.wroughtIron);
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

  const portalLight = new THREE.PointLight(isHellish ? 0xff4411 : 0x66ffaa, 2.8, 72, 0);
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

  // Floor 4 Boss Mesh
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

  // Projectile & 3D Debris Shard Pools
  const boltMeshes = [];
  for (let i = 0; i < 16; i++) {
    const bm = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), mats.beacon);
    bm.visible = false;
    scene.add(bm);
    boltMeshes.push(bm);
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
    scene, turbines, braziers,
    sealGroup, sealCore, sealRing1, sealRing2,
    portalGroup, portalInnerRing, portalLight,
    pickupMeshes, bossRig,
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
