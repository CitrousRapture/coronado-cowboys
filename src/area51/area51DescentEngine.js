// Coronado Cowboys: Level 3 (Area 51 / Groom Lake) Three.js First-Person 3D Sketchbook Engine
// Powered by Three.js + 2-Pass Depth/Normal Sobel Ink Contour, 6-Tier Graphite Crosshatching & 12fps Line Boil
// Phase 0: Groom Lake Touchdown + Parked 3D F-14A + Hangar 18 S-4 "Sport Model" Boarding Scene
// Phase 1: Full 1995 Descent 6-DOF Subterranean S-4 Mine inside the S-4 Sport Model Cockpit
// Phase 2: Final Stretch On Foot -> Vault 18 Giant Reveal (Detailed Upside-Down 3D USS Enterprise CVN-65)

import * as THREE from 'three';
import {
  S4_SPORT_BASELINE,
  v3,
  createBasis,
  rotateBasis6DOF,
  evalMineSDF,
  resolveMineCollision,
  createInitialDrones,
  getMineSectorLabel
} from './area51MineSdf.js';

const POST_VS = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const POST_FS = `
precision highp float;

varying vec2 vUv;

uniform sampler2D uColorTex;
uniform sampler2D uNormTex;
uniform sampler2D uDepthTex;
uniform vec2 uRes;
uniform float uTime;
uniform float uNear;
uniform float uFar;
uniform int uMedium;
uniform float uBoilHz;
uniform float uHatchDensity;
uniform float uInkWeight;
uniform float uWobble;
uniform float uFogAmt;
uniform float uTransition;
uniform float uHitFlash;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float pencilHatch(vec2 px, float angle, float freq, float boilSeed) {
  float c = cos(angle), s = sin(angle);
  vec2 rp = mat2(c, -s, s, c) * px;
  float wig = (noise2(vec2(rp.x * 0.018, floor(rp.y * freq) * 1.37 + boilSeed)) - 0.5) * 1.45;
  float line = abs(fract((rp.y * freq) + wig * 0.22) - 0.5) * 2.0;
  float tooth = noise2(px * 0.42 + boilSeed * 7.3);
  return smoothstep(0.16 + tooth * 0.22, 0.62, line);
}
float sampleDepthEnc(vec2 uv) {
  float rawD = texture2D(uDepthTex, uv).x;
  if (rawD >= 0.9999) return 0.0;
  float ndcZ = rawD * 2.0 - 1.0;
  float linZ = (2.0 * uNear * uFar) / max(0.001, (uFar + uNear - ndcZ * (uFar - uNear)));
  return 1.0 / (1.0 + linZ * 0.038);
}

void main() {
  float boilStep = (uBoilHz > 0.5) ? floor(uTime * uBoilHz) : 0.0;
  float boilSeed = mod(boilStep * 13.37, 197.0);

  vec2 px = gl_FragCoord.xy;
  vec2 texel = 1.0 / uRes;
  vec2 boilOff = (vec2(noise2(px * 0.022 + boilSeed), noise2(px * 0.022 + boilSeed + 41.7)) - 0.5) * 2.15 * uWobble * texel;
  vec2 uv = clamp(vUv + boilOff, vec2(0.001), vec2(0.999));

  vec3 rawCol = texture2D(uColorTex, uv).rgb;
  float depth = sampleDepthEnc(uv);

  // Accent beacon/laser/reactor mask encoded via vivid emissive green-cyan signal in Pass 1
  float accent = smoothstep(0.16, 0.48, rawCol.g - max(rawCol.r, rawCol.b * 0.85));
  // Three.js WebGLRenderTarget stores linear light; lift to perceptual sRGB before graphite hatching!
  vec3 srgbCol = pow(max(rawCol, vec3(0.0)), vec3(1.0 / 2.2));
  float lum = clamp(dot(srgbCol, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);

  // Sobel edge detection on Depth + Three.js MeshNormalMaterial pass!
  float eRad = (1.05 + 0.55 * uInkWeight);
  vec2 ox = vec2(texel.x * eRad, 0.0);
  vec2 oy = vec2(0.0, texel.y * eRad);

  float dL = sampleDepthEnc(uv - ox), dR = sampleDepthEnc(uv + ox);
  float dD = sampleDepthEnc(uv - oy), dU = sampleDepthEnc(uv + oy);
  vec3 nL = texture2D(uNormTex, uv - ox).rgb * 2.0 - 1.0;
  vec3 nR = texture2D(uNormTex, uv + ox).rgb * 2.0 - 1.0;
  vec3 nD = texture2D(uNormTex, uv - oy).rgb * 2.0 - 1.0;
  vec3 nU = texture2D(uNormTex, uv + oy).rgb * 2.0 - 1.0;

  // 2nd-derivative Laplacian depth discontinuity: 0 on flat grazing floors/walls, razor-sharp on true 3D silhouettes!
  float depthEdge = abs((dL + dR) - 2.0 * depth) + abs((dD + dU) - 2.0 * depth);
  float normEdge = length(nR - nL) + length(nU - nD);
  vec2 ghostOff = (vec2(hash12(vec2(boilSeed, 1.3)), hash12(vec2(boilSeed, 5.7))) - 0.5) * 3.2 * uWobble * texel;
  float dGhost = abs((sampleDepthEnc(uv + ghostOff) + sampleDepthEnc(uv - ghostOff)) - 2.0 * depth);

  float edge = smoothstep(0.008, 0.042, depthEdge * 4.2)
             + smoothstep(0.24, 0.80, normEdge) * 0.94
             + smoothstep(0.015, 0.055, dGhost * 3.0) * 0.30;
  edge = clamp(edge * uInkWeight, 0.0, 1.0);

  float fogFade = 1.0 - smoothstep(0.035, 0.30 * uFogAmt + 0.06, depth);
  if (depth < 0.002) fogFade = 0.0;
  float shaded = mix(lum, 0.95, fogFade * 0.78);
  edge *= mix(1.0, 0.32, fogFade);

  float freq = 0.145 * uHatchDensity;
  float h1 = pencilHatch(px,  0.72, freq, boilSeed);
  float h2 = pencilHatch(px, -0.78, freq * 1.08, boilSeed + 17.0);
  float h3 = pencilHatch(px,  0.08, freq * 1.25, boilSeed + 33.0);
  float h4 = pencilHatch(px,  1.52, freq * 1.45, boilSeed + 51.0);

  float ink = 1.0;
  if (depth > 0.002) {
    if (shaded < 0.74) ink = min(ink, mix(1.0, h1, smoothstep(0.74, 0.52, shaded) * 0.60));
    if (shaded < 0.52) ink = min(ink, mix(1.0, h2, smoothstep(0.52, 0.33, shaded) * 0.74));
    if (shaded < 0.34) ink = min(ink, mix(1.0, h3, smoothstep(0.34, 0.17, shaded) * 0.82));
    if (shaded < 0.18) ink = min(ink, mix(1.0, h4, smoothstep(0.18, 0.04, shaded) * 0.90));
    ink *= mix(0.42, 1.0, smoothstep(0.02, 0.78, shaded));
  } else {
    float skyHatch = pencilHatch(px, 0.24, freq * 0.45, boilSeed * 0.5);
    float wisp = smoothstep(0.45, 0.88, noise2(px * 0.008 + vec2(uTime * 0.04, 0.0)));
    ink = mix(0.86, 1.0, shaded) * mix(1.0, mix(0.92, 1.0, skyHatch), wisp * 0.55);
  }
  ink = min(ink, 1.0 - edge * 0.95);

  float paperTooth = (noise2(px * 0.75 + boilSeed * 0.25) - 0.5) * 0.08 + (noise2(px * 0.09) - 0.5) * 0.05;
  vec2 vigUv = vUv * 2.0 - 1.0;
  float vig = 1.0 - dot(vigUv * vec2(0.55, 0.72), vigUv * vec2(0.55, 0.72)) * 0.42;

  vec3 col;
  if (uMedium == 0) {
    vec3 paper = vec3(0.925, 0.898, 0.832) + paperTooth;
    vec3 graphite = vec3(0.082, 0.080, 0.090);
    col = mix(graphite, paper, clamp(ink, 0.0, 1.0));
    col = mix(col, vec3(0.99, 0.98, 0.94), accent * 0.82);
  } else if (uMedium == 1) {
    vec3 darkPaper = vec3(0.066, 0.070, 0.082) + paperTooth * 0.45;
    vec3 chalk = vec3(0.89, 0.87, 0.81);
    col = mix(darkPaper, chalk, pow(1.0 - clamp(ink, 0.0, 1.0), 0.82));
    col += vec3(0.68, 0.88, 0.94) * accent * 0.72;
  } else {
    vec3 paper = vec3(0.915, 0.892, 0.828) + paperTooth;
    vec3 graphite = vec3(0.078, 0.088, 0.092);
    col = mix(graphite, paper, clamp(ink, 0.0, 1.0));
    col = mix(col, vec3(0.14, 0.86, 0.56), clamp(accent * 0.84 + edge * accent * 0.35, 0.0, 0.90));
  }

  col *= clamp(vig, 0.56, 1.04);
  col = mix(col, vec3(0.95, 0.22, 0.18), uHitFlash * 0.42);
  col = mix(col, (uMedium == 1 ? vec3(0.03) : vec3(0.96, 0.94, 0.89)), uTransition);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

function seededRand(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}
function sketchLine(ctx, x1, y1, x2, y2, bf, seed, amp = 1.35, strokes = 1) {
  const segs = Math.max(2, Math.min(14, Math.floor(Math.hypot(x2 - x1, y2 - y1) / 42)));
  for (let s = 0; s < strokes; s++) {
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const jx = (seededRand(bf * 17.3 + seed + s * 31.1 + i * 7.7) - 0.5) * 2.0 * amp;
      const jy = (seededRand(bf * 23.1 + seed + s * 47.9 + i * 11.3) - 0.5) * 2.0 * amp;
      const x = x1 + (x2 - x1) * t + jx;
      const y = y1 + (y2 - y1) * t + jy;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}
function sketchArc(ctx, cx, cy, rx, ry, a0, a1, bf, seed, amp = 1.35, strokes = 2) {
  const segs = 24;
  for (let s = 0; s < strokes; s++) {
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const a = a0 + (a1 - a0) * t;
      const jx = (seededRand(bf * 19.1 + seed + s * 29.7 + i * 5.3) - 0.5) * 2.0 * amp;
      const jy = (seededRand(bf * 27.3 + seed + s * 41.3 + i * 9.1) - 0.5) * 2.0 * amp;
      const x = cx + Math.cos(a) * rx + jx;
      const y = cy + Math.sin(a) * ry + jy;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

// ==================== SHARED THREE.JS MATERIALS & 3D MODEL BUILDERS ====================
function createMaterials() {
  return {
    apron:    new THREE.MeshLambertMaterial({ color: 0xeae5d9 }),
    concrete: new THREE.MeshLambertMaterial({ color: 0xd4cfc3 }),
    concreteIn: new THREE.MeshLambertMaterial({ color: 0xcfcac0, side: THREE.BackSide }),
    concreteDbl: new THREE.MeshLambertMaterial({ color: 0xcfcac0, side: THREE.DoubleSide }),
    darkSteel:new THREE.MeshLambertMaterial({ color: 0x7e828b }),
    obsidian: new THREE.MeshLambertMaterial({ color: 0x454954 }),
    jetHull:  new THREE.MeshLambertMaterial({ color: 0xdde1e6 }),
    beacon:   new THREE.MeshBasicMaterial({ color: 0x00ff88 }), // Triggers crisp glowing accent mask in Pass 2!
    enemyEye: new THREE.MeshBasicMaterial({ color: 0x22ffaa })
  };
}

/** Build a recognizable low-poly 3D F-14A Tomcat (used parked outside Hangar 18 AND upside down on CVN-65!) */
function buildTomcat3D(mats, scale = 1.0) {
  const g = new THREE.Group();
  // Forward fuselage & nosecone
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.62, 3.6, 6), mats.jetHull);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, 0.2, -3.4);
  g.add(nose);

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.72, 4.6), mats.jetHull);
  body.position.set(0, 0.15, 0.2);
  g.add(body);

  // Twin engine nacelles + exhaust nozzles
  for (const sx of [-0.95, 0.95]) {
    const nac = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 4.2, 8), mats.darkSteel);
    nac.rotation.x = Math.PI / 2;
    nac.position.set(sx, 0.05, 1.1);
    g.add(nac);

    // Twin canted vertical tail fins!
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.45, 1.55), mats.jetHull);
    fin.position.set(sx * 1.05, 0.95, 2.25);
    fin.rotation.z = sx > 0 ? -0.18 : 0.18;
    g.add(fin);
  }

  // Swept variable-geometry wings + horizontal stabilators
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

  // Bubble canopy
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), mats.obsidian);
  canopy.scale.set(0.85, 0.65, 2.4);
  canopy.position.set(0, 0.65, -1.45);
  g.add(canopy);

  g.scale.setScalar(scale);
  return g;
}

/** Build the hovering 3D S-4 "Sport Model" Lenticular Gravity Craft with 3 rotating Element-115 Amplifier Cones */
function buildS4SportModel3D(mats) {
  const g = new THREE.Group();
  // Lathe profile for authentic Bob Lazar S-4 "Sport Model" saucer silhouette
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
  const hull = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), mats.obsidian);
  g.add(hull);

  // Glowing equatorial navigation seam
  const rim = new THREE.Mesh(new THREE.TorusGeometry(6.12, 0.12, 8, 36), mats.beacon);
  rim.rotation.x = Math.PI / 2;
  g.add(rim);

  // 3 rotating Element-115 gravity amplifier cones beneath the belly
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

/** Build Phase 0 Scene: Groom Dry Lake Apron + Parked F-14A + Hangar 18 + Hovering S-4 Sport Model */
function buildBoardingScene(mats) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdad5c8);

  scene.add(new THREE.HemisphereLight(0xfffdf6, 0x5c5c66, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 2.8);
  sun.position.set(22, 34, 18);
  scene.add(sun);

  // Desert alkali apron + subtle slab lines
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), mats.apron);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  // Runway centerline dashes leading into Hangar 18
  for (let z = 18; z >= -26; z -= 4.5) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 2.2), mats.darkSteel);
    dash.position.set(0, 0.02, z);
    scene.add(dash);
  }

  // Flanking Nevada desert mesas
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const mesa = new THREE.Mesh(new THREE.ConeGeometry(16 + i * 3, 14 + (i % 2) * 8, 5), mats.concrete);
      mesa.position.set(sx * (34 + i * 6), 6, 10 - i * 18);
      mesa.rotation.y = i * 0.7;
      scene.add(mesa);
    }
  }

  // Parked 3D F-14A Tomcat right outside Hangar 18 on the left apron!
  const parkedJet = buildTomcat3D(mats, 1.35);
  parkedJet.position.set(-7.8, 1.45, 2.2);
  parkedJet.rotation.y = -0.32;
  scene.add(parkedJet);

  // Hangar 18 Brutalist Shell (z = -12 to -48)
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
    // Front jamb pillars
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(4.2, 21, 2.4), mats.darkSteel);
    jamb.position.set(sx * 15.8, 10.5, -12);
    scene.add(jamb);
  }
  // Hangar 18 steel interior ribs & overhead roof trusses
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

  // Animated Rising Hangar 18 Blast Shutter
  const shutter = new THREE.Mesh(new THREE.BoxGeometry(28.5, 15.0, 1.0), mats.darkSteel);
  shutter.position.set(0, 7.5, -12.2);
  scene.add(shutter);

  // Glowing circular subterranean launch chute ring under the S-4
  const chuteRing = new THREE.Mesh(new THREE.TorusGeometry(7.6, 0.28, 8, 36), mats.beacon);
  chuteRing.rotation.x = Math.PI / 2;
  chuteRing.position.set(0, 0.18, -28);
  scene.add(chuteRing);

  // Hovering 3D S-4 "Sport Model"
  const s4 = buildS4SportModel3D(mats);
  s4.group.position.set(0, 3.6, -28);
  scene.add(s4.group);

  const hangarLight = new THREE.PointLight(0xe8fff0, 2.6, 56, 0);
  hangarLight.position.set(0, 12, -28);
  scene.add(hangarLight);

  return { scene, shutter, s4 };
}

/** Build Phase 1 Scene: Full 1995 Descent 6-DOF Subterranean S-4 Mine matching evalMineSDF 1:1 */
function buildMineScene(mats) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x52545c);

  scene.add(new THREE.HemisphereLight(0xf0eee6, 0x565862, 1.75));
  const dir = new THREE.DirectionalLight(0xffffff, 1.55);
  dir.position.set(10, 28, 12);
  scene.add(dir);

  // Helper to build an open-portal hollow room so tunnels & vertical wells connect cleanly without sealing walls!
  const addHollowRoom = (cx, cy, cz, hx, hy, hz, portals = {}) => {
    const wall = (w, h, px, py, pz, rx, ry) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mats.concreteDbl);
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
    const framedY = (yPos, holeW, holeD) => {
      const sideX = Math.max(0.1, hx - holeW * 0.5);
      const sideZ = Math.max(0.1, hz - holeD * 0.5);
      wall(hx * 2, sideZ, cx, yPos, cz - hz + sideZ * 0.5, Math.PI / 2, 0);
      wall(hx * 2, sideZ, cx, yPos, cz + hz - sideZ * 0.5, Math.PI / 2, 0);
      wall(sideX, holeD, cx - hx + sideX * 0.5, yPos, cz, Math.PI / 2, 0);
      wall(sideX, holeD, cx + hx - sideX * 0.5, yPos, cz, Math.PI / 2, 0);
    };
    // Left & Right walls
    wall(hz * 2, hy * 2, cx - hx, cy, cz, 0, Math.PI / 2);
    wall(hz * 2, hy * 2, cx + hx, cy, cz, 0, -Math.PI / 2);
    // Ceiling & Floor (with optional shaft portal)
    if (portals.ceilHole) framedY(cy + hy, portals.ceilHole[0], portals.ceilHole[1]);
    else wall(hx * 2, hz * 2, cx, cy + hy, cz, Math.PI / 2, 0);
    if (portals.floorHole) framedY(cy - hy, portals.floorHole[0], portals.floorHole[1]);
    else wall(hx * 2, hz * 2, cx, cy - hy, cz, -Math.PI / 2, 0);
    // Near (+Z) and Far (-Z) walls (with optional tunnel portals)
    if (portals.nearHole) framedZ(cz + hz, portals.nearHole[0], portals.nearHole[1], portals.nearHole[2] ?? cy);
    else wall(hx * 2, hy * 2, cx, cy, cz + hz, 0, Math.PI);
    if (portals.farHole) framedZ(cz - hz, portals.farHole[0], portals.farHole[1], portals.farHole[2] ?? cy);
    else wall(hx * 2, hy * 2, cx, cy, cz - hz, 0, 0);
  };

  // Helper to add octagonal Descent tunnel (open-ended cylinder with 8 radial segments rotated 22.5 deg!)
  const addOctShaftZ = (cx, cy, cz, r, len) => {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.08, r * 1.08, len, 8, 1, true), mats.concreteIn);
    cyl.rotation.x = Math.PI / 2;
    cyl.rotation.y = Math.PI / 8;
    cyl.position.set(cx, cy, cz);
    scene.add(cyl);
    // Repeating 3D structural octagonal steel rib rings!
    for (let z = cz + len * 0.42; z >= cz - len * 0.42; z -= 5.8) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(r * 1.01, 0.34, 6, 8), mats.darkSteel);
      rib.rotation.z = Math.PI / 8;
      rib.position.set(cx, cy, z);
      scene.add(rib);
    }
  };

  // 1. Interconnected Open-Portal Descent Chambers & Octagonal Shafts
  addHollowRoom(0, 0, -6, 9.0, 6.4, 11.5, { farHole: [10.4, 10.4, 0] });                // Bay 01 Entry Airlock -> Shaft A
  addOctShaftZ(0, 0, -27.75, 5.2, 21.0);                                                // Shaft A Octagonal Corridor
  addHollowRoom(0, 2, -52, 15.5, 11.0, 14.0, {
    nearHole: [10.4, 10.4, 0],
    floorHole: [13.2, 13.2]
  });                                                                                   // Bay 02 Central Hub -> Vertical Drop Well

  // Vertical Turbine Drop Well (open octagonal vertical shaft from y = -9 to y = -15.2!)
  const wellCyl = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 6.6, 12.0, 8, 1, true), mats.concreteIn);
  wellCyl.rotation.y = Math.PI / 8;
  wellCyl.position.set(0, -12.1, -52);
  scene.add(wellCyl);
  for (let wy = -9.5; wy >= -15.0; wy -= 3.2) {
    const wr = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.3, 6, 8), mats.darkSteel);
    wr.rotation.x = Math.PI / 2;
    wr.position.set(0, wy, -52);
    scene.add(wr);
  }

  addHollowRoom(0, -22, -52, 10.5, 6.8, 10.5, {
    ceilHole: [13.2, 13.2],
    farHole: [10.8, 10.8, -22]
  });                                                                                   // Lower Well Landing -> Shaft B
  addOctShaftZ(0, -22, -74.25, 5.4, 24.0);                                              // Shaft B Lower Access
  addHollowRoom(0, -22, -104, 18.0, 14.0, 18.0, { nearHole: [10.8, 10.8, -22] });       // Bay 03 Reactor Cavern

  // 2. Bay 02 Central Hub: 4 Massive Columns + Glowing Vertical Drop Well Collar + Spinning 4-Blade Turbine
  for (const sx of [-8.2, 8.2]) {
    for (const sz of [-59.5, -44.5]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(2.7, 22.2, 2.7), mats.darkSteel);
      col.position.set(sx, 2, sz);
      scene.add(col);
    }
  }
  const wellCollar = new THREE.Mesh(new THREE.TorusGeometry(6.35, 0.34, 8, 24), mats.beacon);
  wellCollar.rotation.x = Math.PI / 2;
  wellCollar.position.set(0, -8.85, -52);
  scene.add(wellCollar);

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

  // 3. Split Armored Blast Door at z = -72 in Shaft B
  const doorTop = new THREE.Mesh(new THREE.BoxGeometry(11.6, 5.7, 1.7), mats.obsidian);
  doorTop.position.set(0, -22 + 2.8, -72);
  const doorBot = new THREE.Mesh(new THREE.BoxGeometry(11.6, 5.7, 1.7), mats.obsidian);
  doorBot.position.set(0, -22 - 2.8, -72);
  const doorLock = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), mats.beacon);
  doorLock.position.set(0, -22, -71.0);
  scene.add(doorTop, doorBot, doorLock);

  // 4. Bay 03: Element-115 Spinning Reactor Core + Nested Containment Rings + Vault 18 Rear Airlock Ring
  const reactorGroup = new THREE.Group();
  reactorGroup.position.set(0, -22, -104);
  const coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(4.4, 0), mats.beacon);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(7.6, 0.42, 8, 28), mats.obsidian);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.34, 8, 28), mats.obsidian);
  reactorGroup.add(coreMesh, ring1, ring2);
  scene.add(reactorGroup);

  const reactorLight = new THREE.PointLight(0x88ffbb, 2.8, 52, 0);
  reactorLight.position.set(0, -22, -104);
  scene.add(reactorLight);

  const airlockRing = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.38, 8, 24), mats.beacon);
  airlockRing.position.set(0, -22, -121.4);
  scene.add(airlockRing);

  // 5. Ship Dynamic Headlight + Bolt / Flare Dynamic Point Lights (decay=0 for wide atmospheric mine lighting)
  const shipLight = new THREE.PointLight(0xffffff, 2.4, 48, 0);
  scene.add(shipLight);
  const flareLight = new THREE.PointLight(0x88ffcc, 0, 42, 0);
  scene.add(flareLight);
  const flareMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), mats.beacon);
  flareMesh.visible = false;
  scene.add(flareMesh);

  // 6. Articulated 3D Descent Security Drone Mesh Pool (6 drones)
  const droneMeshes = [];
  for (let i = 0; i < 6; i++) {
    const dg = new THREE.Group();
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.45, 0), mats.obsidian);
    const podL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 1.85), mats.darkSteel);
    podL.position.set(-1.35, 0, 0);
    const podR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 1.85), mats.darkSteel);
    podR.position.set(1.35, 0, 0);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), mats.enemyEye);
    eye.position.set(0, 0, 1.05);
    dg.add(core, podL, podR, eye);
    scene.add(dg);
    droneMeshes.push(dg);
  }

  // 7. 3D Projectile Mesh Pool + Explosion Debris Pool
  const boltMeshes = [];
  for (let i = 0; i < 10; i++) {
    const bm = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), mats.beacon);
    bm.visible = false;
    scene.add(bm);
    boltMeshes.push(bm);
  }
  const debrisPool = [];
  const debrisGeo = new THREE.OctahedronGeometry(0.36, 0);
  for (let i = 0; i < 24; i++) {
    const dm = new THREE.Mesh(debrisGeo, mats.obsidian);
    dm.visible = false;
    scene.add(dm);
    debrisPool.push({ mesh: dm, vel: [0, 0, 0], life: 0 });
  }

  return {
    scene, turbineGroup, doorTop, doorBot, doorLock,
    reactorGroup, coreMesh, ring1, ring2, reactorLight,
    shipLight, flareLight, flareMesh, droneMeshes, boltMeshes, debrisPool
  };
}

/** Build Phase 2 Scene: Silent Brutalist Corridor -> Vault 18 Giant Reveal (Upside-Down 3D USS Enterprise CVN-65!) */
function buildWalkScene(mats) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xeae5d9);

  scene.add(new THREE.HemisphereLight(0xfffdf4, 0x5c606a, 2.1));
  const dir = new THREE.DirectionalLight(0xffffff, 2.5);
  dir.position.set(14, 48, 22);
  scene.add(dir);

  // Open-ended Brutalist corridor (z = 4 to z = -54) opening seamlessly into Vault 18!
  const addPlane = (w, h, px, py, pz, rx, ry) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mats.concreteDbl);
    m.position.set(px, py, pz);
    m.rotation.set(rx, ry, 0);
    scene.add(m);
  };
  addPlane(10.8, 58, 0, 0, -25, -Math.PI / 2, 0);     // Floor
  addPlane(10.8, 58, 0, 9.2, -25, Math.PI / 2, 0);    // Ceiling
  addPlane(58, 9.2, -5.4, 4.6, -25, 0, Math.PI / 2);  // Left wall
  addPlane(58, 9.2,  5.4, 4.6, -25, 0, -Math.PI / 2); // Right wall
  addPlane(10.8, 9.2, 0, 4.6, 4, 0, Math.PI);         // Back airlock wall

  // Repeating vertical pilasters & overhead beams casting dramatic rhythm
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

  // Glowing floor guide strip down corridor & catwalk
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 86), mats.beacon);
  strip.position.set(0, 0.03, -44);
  scene.add(strip);

  // Threshold wall & doorway separating corridor from colossal Vault 18 cavern at z = -54
  const dTop = new THREE.Mesh(new THREE.BoxGeometry(140, 56, 2.4), mats.concrete);
  dTop.position.set(0, 37.2, -54);
  scene.add(dTop);
  for (const sx of [-1, 1]) {
    const dSide = new THREE.Mesh(new THREE.BoxGeometry(64, 10, 2.4), mats.concrete);
    dSide.position.set(sx * 36.4, 4.6, -54);
    scene.add(dSide);
  }

  // Vault 18 Colossal Domed Cavern (radius 74)
  const vaultCyl = new THREE.Mesh(new THREE.CylinderGeometry(74, 74, 82, 28, 1, true), mats.concreteIn);
  vaultCyl.position.set(0, 22, -122);
  scene.add(vaultCyl);
  const vaultCeil = new THREE.Mesh(new THREE.CircleGeometry(75, 28), mats.concrete);
  vaultCeil.rotation.x = Math.PI / 2;
  vaultCeil.position.set(0, 62, -122);
  scene.add(vaultCeil);
  const mirrorFloor = new THREE.Mesh(new THREE.CircleGeometry(75, 28), mats.obsidian);
  mirrorFloor.rotation.x = -Math.PI / 2;
  mirrorFloor.position.set(0, -18, -122);
  scene.add(mirrorFloor);

  // Elevated observation catwalk extending into Vault 18 (z = -54 to -88)
  const catwalk = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.9, 36), mats.concrete);
  catwalk.position.set(0, -0.45, -71);
  scene.add(catwalk);
  for (const sx of [-4.05, 4.05]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.05, 35.5), mats.darkSteel);
    rail.position.set(sx, 0.52, -71);
    scene.add(rail);
  }

  // ==================== GIANT REVEAL: DETAILED UPSIDE-DOWN 3D USS ENTERPRISE (CVN-65) ====================
  const cvnGroup = new THREE.Group();
  cvnGroup.position.set(0, 25, -126);

  const shipModel = new THREE.Group();
  // Main flight deck (70 units long!)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(14.8, 1.6, 70), mats.darkSteel);
  deck.position.set(0, 2.8, 0);
  shipModel.add(deck);

  // Angled flight deck overhang
  const angDeck = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.5, 44), mats.darkSteel);
  angDeck.position.set(-5.2, 2.78, -4.0);
  angDeck.rotation.y = 0.16;
  shipModel.add(angDeck);

  // Sculpted flared lower hull & bow taper
  const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(10.6, 8.8, 58), mats.jetHull);
  lowerHull.position.set(0, -2.4, 0);
  shipModel.add(lowerHull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(7.2, 16, 4), mats.jetHull);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.z = Math.PI / 4;
  bow.position.set(0, -2.0, 36);
  shipModel.add(bow);

  // Iconic square Enterprise CVN-65 Beehive Island Superstructure + Phased-Array Billboards + Tall Mast!
  const islandBase = new THREE.Mesh(new THREE.BoxGeometry(4.6, 8.8, 9.2), mats.obsidian);
  islandBase.position.set(5.8, 7.6, -3.0);
  shipModel.add(islandBase);
  const islandBridge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.2, 6.2), mats.jetHull);
  islandBridge.position.set(5.8, 12.6, -3.0);
  shipModel.add(islandBridge);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.72, 7.5, 6), mats.obsidian);
  mast.position.set(5.8, 17.2, -3.0);
  shipModel.add(mast);

  // Glowing inverted Catapult 1, 2, 3, 4 steam tracks on the upside-down flight deck!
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

  // 4 tiny upside-down 3D F-14 Tomcats clamped to the inverted flight deck for mind-bending scale!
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

  // Flip the entire USS Enterprise UPSIDE DOWN!
  shipModel.rotation.z = Math.PI;
  shipModel.rotation.y = 0.42;
  cvnGroup.add(shipModel);

  // Giant glowing containment halo ring encircling the inverted carrier
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(28.5, 0.58, 10, 48), mats.beacon);
  cvnGroup.add(haloRing);
  scene.add(cvnGroup);

  const vaultLight = new THREE.PointLight(0xd8ffee, 2.6, 130, 0);
  vaultLight.position.set(0, 18, -104);
  scene.add(vaultLight);

  return { scene, cvnGroup, shipModel, haloRing };
}

/**
 * Mount and run the standalone Three.js Area 51 First-Person 3D Sketchbook level.
 * Returns a controller handle { unmount, jumpPhase, jumpToReveal, renderOnce, getState }.
 */
export function mountArea51Descent({
  aircraftName = 'F-14A TOMCAT',
  pilotCallsign = 'MAVERICK',
  startPhase = 'boarding',
  onComplete = () => {},
  onAbort = () => {}
} = {}) {
  const root = document.createElement('div');
  root.id = 'area51Fp3dRoot';
  root.style.cssText = 'position:fixed;inset:0;z-index:9500;background:#141312;color:#e8e1d1;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;user-select:none;overflow:hidden;';

  root.innerHTML = `
    <canvas id="a51GlCanvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair;"></canvas>
    <canvas id="a51HudCanvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;"></canvas>
    <div style="position:fixed;top:10px;left:10px;right:10px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;background:rgba(16,15,14,0.84);border:1px solid rgba(232,225,209,0.24);border-radius:6px;backdrop-filter:blur(8px);z-index:20;">
      <div style="display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:0.12em;font-weight:700;color:#f4eee0;text-transform:uppercase;">
        <span style="width:8px;height:8px;border-radius:50%;background:#6ee7b7;box-shadow:0 0 10px #6ee7b7;"></span>
        <span>LEVEL 3 // AREA 51: S-4 "SPORT MODEL" (THREE.JS 3D)</span>
        <span style="color:#9a9282;font-weight:500;">${pilotCallsign}</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
        <button id="a51SkipBtn" style="background:#e8e1d1;color:#141312;border:1px solid #f4eee0;border-radius:4px;padding:5px 10px;font:700 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Skip Boarding [Space]</button>
        <button id="a51MediumBtn" style="background:rgba(34,32,30,0.92);color:#d7cfbe;border:1px solid rgba(232,225,209,0.24);border-radius:4px;padding:5px 9px;font:600 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Ink: Warm Vellum</button>
        <button id="a51FlightBtn" style="background:rgba(34,32,30,0.92);color:#d7cfbe;border:1px solid rgba(232,225,209,0.24);border-radius:4px;padding:5px 9px;font:600 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Flight: 6-DOF Zero-G</button>
        <button id="a51LookBtn" style="background:rgba(34,32,30,0.92);color:#a7f3d0;border:1px solid rgba(110,231,183,0.45);border-radius:4px;padding:5px 9px;font:600 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Mouse Look</button>
        <button id="a51AbortBtn" style="background:rgba(68,24,24,0.88);color:#fecaca;border:1px solid rgba(248,113,113,0.45);border-radius:4px;padding:5px 9px;font:600 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Abort to Hangar</button>
      </div>
    </div>
    <div style="position:fixed;bottom:10px;left:10px;right:10px;display:flex;align-items:flex-end;justify-content:space-between;pointer-events:none;z-index:15;gap:12px;">
      <div style="background:rgba(16,15,14,0.82);border:1px solid rgba(232,225,209,0.22);border-radius:5px;padding:8px 12px;max-width:500px;backdrop-filter:blur(6px);">
        <div id="a51SectorLbl" style="font-size:10px;letter-spacing:0.15em;color:#6ee7b7;text-transform:uppercase;margin-bottom:2px;">GROOM DRY LAKE // HANGAR 18 APPROACH</div>
        <div id="a51Narrative" style="font-size:11px;line-height:1.4;color:#f0e9d8;">Touchdown complete. Stepping out of ${aircraftName} to board the S-4 "Sport Model" gravity craft.</div>
      </div>
      <div style="background:rgba(16,15,14,0.78);border:1px solid rgba(232,225,209,0.18);border-radius:5px;padding:6px 10px;font-size:10px;line-height:1.48;color:#bdb5a4;text-align:right;backdrop-filter:blur(6px);">
        <div>W/S Thrust | A/D Strafe | Q/E 360° Roll | Space/Shift Up/Down</div>
        <div>Mouse/Arrows Aim | L-Click Tachyon Pulse | R-Click/X Singularity Orb | F Flare</div>
      </div>
    </div>
  `;
  document.body.appendChild(root);

  const glCanvas = root.querySelector('#a51GlCanvas');
  const hudCanvas = root.querySelector('#a51HudCanvas');
  const hctx = hudCanvas.getContext('2d');

  // ==================== THREE.JS RENDERER & 2-PASS SKETCHBOOK PIPELINE ====================
  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.autoClear = true;

  const camera = new THREE.PerspectiveCamera(72, window.innerWidth / Math.max(1, window.innerHeight), 0.25, 220);
  const normalMat = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });
  const mats = createMaterials();

  const boardingRig = buildBoardingScene(mats);
  const mineRig = buildMineScene(mats);
  const walkRig = buildWalkScene(mats);

  let colorRT = null;
  let normalRT = null;
  let viewW = 1;
  let viewH = 1;

  const postUniforms = {
    uColorTex: { value: null },
    uNormTex: { value: null },
    uDepthTex: { value: null },
    uRes: { value: new THREE.Vector2(1280, 720) },
    uTime: { value: 0 },
    uNear: { value: camera.near },
    uFar: { value: camera.far },
    uMedium: { value: 0 },
    uBoilHz: { value: 12.0 },
    uHatchDensity: { value: 0.95 },
    uInkWeight: { value: 1.15 },
    uWobble: { value: 1.05 },
    uFogAmt: { value: 0.78 },
    uTransition: { value: 0.85 },
    uHitFlash: { value: 0.0 }
  };

  const postScene = new THREE.Scene();
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postMat = new THREE.ShaderMaterial({
    vertexShader: POST_VS,
    fragmentShader: POST_FS,
    uniforms: postUniforms,
    depthTest: false,
    depthWrite: false
  });
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const cssW = Math.max(320, window.innerWidth);
    const cssH = Math.max(240, window.innerHeight);
    renderer.setSize(cssW, cssH, false);
    viewW = Math.floor(cssW * dpr);
    viewH = Math.floor(cssH * dpr);
    hudCanvas.width = viewW;
    hudCanvas.height = viewH;

    camera.aspect = cssW / cssH;
    camera.updateProjectionMatrix();

    if (colorRT) colorRT.dispose();
    if (normalRT) normalRT.dispose();
    const depthTexture = new THREE.DepthTexture(viewW, viewH, THREE.UnsignedIntType);
    colorRT = new THREE.WebGLRenderTarget(viewW, viewH, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
      depthTexture
    });
    normalRT = new THREE.WebGLRenderTarget(viewW, viewH, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true
    });
    postUniforms.uColorTex.value = colorRT.texture;
    postUniforms.uNormTex.value = normalRT.texture;
    postUniforms.uDepthTex.value = colorRT.depthTexture;
    postUniforms.uRes.value.set(viewW, viewH);
  }
  resize();

  // ==================== PROCEDURAL DREAMSCAPE + S-4 GRAVITY DRIVE AUDIO ====================
  let audioCtx = null, masterGain = null, droneOsc1 = null, droneOsc2 = null, droneGain = null, revOsc = null, revGain = null;
  function initAudio() {
    if (audioCtx) {
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.48;
      masterGain.connect(audioCtx.destination);
      droneGain = audioCtx.createGain(); droneGain.gain.value = 0.14;
      const lp = audioCtx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 210;
      droneOsc1 = audioCtx.createOscillator(); droneOsc1.type = 'sine'; droneOsc1.frequency.value = 38;
      droneOsc2 = audioCtx.createOscillator(); droneOsc2.type = 'triangle'; droneOsc2.frequency.value = 57;
      droneOsc1.connect(lp); droneOsc2.connect(lp);
      lp.connect(droneGain).connect(masterGain);
      droneOsc1.start(); droneOsc2.start();
      revGain = audioCtx.createGain(); revGain.gain.value = 0.001;
      revOsc = audioCtx.createOscillator(); revOsc.type = 'sine'; revOsc.frequency.value = 110;
      revOsc.connect(revGain).connect(masterGain);
      revOsc.start();
    } catch { /* ignore headless block */ }
  }
  function playTone(type, f0, f1, dur, vol = 0.22) {
    if (!audioCtx || !masterGain) return;
    try {
      const now = audioCtx.currentTime;
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, now);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), now + dur);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.02);
      o.connect(g).connect(masterGain);
      o.start(now); o.stop(now + dur + 0.03);
    } catch { /* noop */ }
  }

  // ==================== STATE ====================
  const state = {
    phase: startPhase, // 'boarding' | 'mine' | 'walk'
    time: 0,
    boardingTime: 0,
    shutterOpen: 0,
    s4Hover: 0,
    canopySeal: 0,
    paused: false,

    medium: 0,
    autoLevel: false,
    pos: [0, 2.3, 14.0],
    vel: [0, 0, 0],
    basis: createBasis([0, 0, -1], [0, 1, 0]),
    angVel: [0, 0, 0],

    shield: S4_SPORT_BASELINE.maxShield,
    flux: S4_SPORT_BASELINE.maxFlux,
    orbs: S4_SPORT_BASELINE.startingOrbs,
    score: 0,
    dronesDestroyed: 0,
    recoil: 0,
    hitFlash: 0,
    screenShake: 0,
    gunSide: 1,
    fireCooldown: 0,
    orbCooldown: 0,

    doorOpenTarget: 0,
    doorOpenFrac: 0,
    reactorHp: 100,
    reactorAlive: true,
    flarePos: [0, -999, 0],
    flareAge: 99,

    walkDist: 4,
    walkYaw: 0,
    walkPitch: 0.02,
    walkBob: 0,
    lastStepSign: 1,
    revealReached: false,

    drones: createInitialDrones(),
    bolts: [],

    keys: {},
    pointerLocked: false,
    mouseX: 0,
    mouseY: 0,
    mouseActive: false,
    mouseDownLeft: false,

    transitionFlash: 0.85,
    statusMsg: '',
    statusTimer: 0,
    destroyed: false
  };

  const skipBtn = root.querySelector('#a51SkipBtn');
  const medBtn = root.querySelector('#a51MediumBtn');
  const flightBtn = root.querySelector('#a51FlightBtn');
  const lookBtn = root.querySelector('#a51LookBtn');
  const abortBtn = root.querySelector('#a51AbortBtn');
  const sectorLbl = root.querySelector('#a51SectorLbl');
  const narrativeEl = root.querySelector('#a51Narrative');

  function showStatus(msg, dur = 2.5) {
    state.statusMsg = msg;
    state.statusTimer = dur;
  }

  function spawnDebrisBurst(origin, count = 8) {
    let spawned = 0;
    for (const d of mineRig.debrisPool) {
      if (d.life <= 0) {
        d.mesh.position.set(origin[0], origin[1], origin[2]);
        d.mesh.visible = true;
        d.vel = [(Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 18];
        d.life = 1.1 + Math.random() * 0.5;
        spawned++;
        if (spawned >= count) break;
      }
    }
  }

  function enterPhase(phase) {
    state.phase = phase;
    state.transitionFlash = 0.85;
    state.bolts = [];
    if (phase === 'boarding') {
      state.boardingTime = 0;
      state.shutterOpen = 0;
      state.canopySeal = 0;
      state.pos = [0, 2.3, 14.0];
      state.basis = createBasis([0, 0.02, -1], [0, 1, 0]);
      camera.fov = 66;
      camera.updateProjectionMatrix();
      skipBtn.style.display = 'inline-block';
    } else if (phase === 'mine') {
      skipBtn.style.display = 'none';
      state.pos = [0, 0, -2.5];
      state.vel = [0, 0, 0];
      state.angVel = [0, 0, 0];
      state.basis = createBasis([0, 0, -1], [0, 1, 0]);
      state.drones = createInitialDrones();
      state.doorOpenTarget = 0;
      state.doorOpenFrac = 0;
      state.reactorHp = 100;
      state.reactorAlive = true;
      camera.fov = 76;
      camera.updateProjectionMatrix();
      showStatus('S-4 "SPORT MODEL" ONLINE // ZERO-G GRAVITY DRIVE ACTIVE', 3.0);
    } else if (phase === 'walk') {
      skipBtn.style.display = 'none';
      state.walkDist = 4;
      state.pos = [0, 2.25, -4];
      state.walkYaw = 0;
      state.walkPitch = 0.02;
      state.revealReached = false;
      state.basis = createBasis([0, 0.02, -1], [0, 1, 0]);
      camera.fov = 68;
      camera.updateProjectionMatrix();
    }
    syncHudText();
  }

  function syncHudText() {
    const medNames = ['Ink: Warm Vellum', 'Ink: Obsidian', 'Ink: Emerald Bleed'];
    medBtn.textContent = medNames[state.medium];
    flightBtn.textContent = state.autoLevel ? 'Flight: Auto-Level' : 'Flight: 6-DOF Zero-G';

    if (state.phase === 'boarding') {
      if (state.boardingTime < 3.4) {
        sectorLbl.textContent = 'GROOM DRY LAKE // TOUCHDOWN COMPLETE';
        narrativeEl.textContent = `Parked ${aircraftName} outside Hangar 18. Blast shutters grinding open as the desert turns to pencil and ink.`;
      } else if (state.boardingTime < 7.4) {
        sectorLbl.textContent = 'HANGAR 18 // S-4 "SPORT MODEL" TEST ARTICLE';
        narrativeEl.textContent = 'Walking past your parked jet toward the hovering Element-115 lenticular disc. Three gravity cones hum beneath its hull.';
      } else {
        sectorLbl.textContent = 'S-4 COCKPIT SEALED // LAUNCH CHUTE OPENING';
        narrativeEl.textContent = 'Panoramic lenticular dome locked. Element-115 gravity drive online. Dropping into Sector S-4 Access Shaft 01.';
      }
    } else if (state.phase === 'mine') {
      sectorLbl.textContent = getMineSectorLabel(state.pos, state.reactorAlive);
      narrativeEl.textContent = state.reactorAlive
        ? 'S-4 Sport Model 6-DOF active. Dive down the Central Hub drop well, shoot the armored blast door open, and shatter the Element-115 Reactor Core.'
        : 'Element-115 Core breached! Fly into the glowing rear Airlock Ring to dock and step out on foot into Vault 18.';
    } else {
      sectorLbl.textContent = state.walkDist > 52
        ? 'VAULT 18 // GIANT REVEAL: USS ENTERPRISE (CVN-65)'
        : 'FINAL STRETCH ON FOOT // VAULT 18 CORRIDOR';
      narrativeEl.textContent = state.revealReached
        ? 'Your own carrier, USS Enterprise (CVN-65), hangs upside down in zero-gravity mist inside Area 51. Press SPACE or click to complete Level 3 and claim the S-4 Sport Model.'
        : 'S-4 canopy lifted open. Walk forward (W) down the silent light-slit corridor toward the Vault 18 overlook.';
    }
  }

  function fireTachyon() {
    if (state.phase !== 'mine' || state.fireCooldown > 0 || state.flux < 2) return;
    initAudio();
    state.fireCooldown = S4_SPORT_BASELINE.laserCooldown;
    state.flux = Math.max(0, state.flux - 1.5);
    state.recoil = 1.0;
    state.gunSide *= -1;
    const offset = v3.add(v3.scale(state.basis.right, state.gunSide * 0.95), v3.scale(state.basis.up, -0.42));
    const start = v3.add(v3.add(state.pos, offset), v3.scale(state.basis.fwd, 1.3));
    if (state.bolts.length >= 10) state.bolts.shift();
    state.bolts.push({ pos: start, vel: v3.scale(state.basis.fwd, S4_SPORT_BASELINE.laserSpeed), kind: 'laser', r: 0.34, dmg: S4_SPORT_BASELINE.laserDamage, life: 1.8 });
    playTone('sawtooth', 920 + Math.random() * 65, 175, 0.11, 0.20);
  }

  function fireSingularityOrb() {
    if (state.phase !== 'mine' || state.orbCooldown > 0 || state.orbs <= 0) return;
    initAudio();
    state.orbCooldown = S4_SPORT_BASELINE.orbCooldown;
    state.orbs--;
    state.recoil = 1.5;
    const start = v3.add(v3.add(state.pos, v3.scale(state.basis.up, -0.52)), v3.scale(state.basis.fwd, 1.5));
    if (state.bolts.length >= 10) state.bolts.shift();
    state.bolts.push({ pos: start, vel: v3.scale(state.basis.fwd, S4_SPORT_BASELINE.orbSpeed), kind: 'missile', r: 0.56, dmg: S4_SPORT_BASELINE.orbDamage, life: 3.0 });
    playTone('triangle', 240, 58, 0.34, 0.28);
  }

  function dropFlare() {
    if (state.phase !== 'mine') return;
    initAudio();
    state.flarePos = v3.add(state.pos, v3.scale(state.basis.fwd, 3.0));
    state.flareAge = 0;
    showStatus('CHALK PHASE FLARE DEPLOYED', 1.6);
    playTone('sine', 520, 260, 0.14, 0.14);
  }

  function completeMission() {
    if (state.destroyed) return;
    const payload = {
      score: state.score + 12000,
      dronesDestroyed: state.dronesDestroyed,
      elapsedSec: Math.round(state.time),
      revealId: 'inverted_cvn65'
    };
    unmount();
    onComplete(payload);
  }

  // ==================== HAND-SKETCHED 12FPS S-4 "SPORT MODEL" COCKPIT & OVERLAY HUD ====================
  function drawOverlayHUD() {
    const w = hudCanvas.width, h = hudCanvas.height;
    hctx.clearRect(0, 0, w, h);

    const bf = Math.floor(state.time * 12);
    const amp = 1.32;
    const isDark = state.medium === 1;
    const isEmerald = state.medium === 2;
    const ink = isDark ? 'rgba(232, 226, 212, 0.90)' : 'rgba(20, 19, 22, 0.92)';
    const inkDim = isDark ? 'rgba(232, 226, 212, 0.34)' : 'rgba(20, 19, 22, 0.36)';
    const accent = isEmerald ? 'rgba(18, 178, 114, 0.92)' : (isDark ? 'rgba(182, 226, 240, 0.86)' : 'rgba(22, 21, 24, 0.78)');
    const panelFill = isDark ? 'rgba(12, 13, 17, 0.88)' : 'rgba(232, 225, 208, 0.88)';
    const cx = w * 0.5, cy = h * 0.5;

    if (state.phase === 'boarding') {
      if (state.canopySeal > 0.01) {
        hctx.save();
        hctx.globalAlpha = state.canopySeal;
        hctx.strokeStyle = ink;
        hctx.lineWidth = Math.max(2.2, w * 0.0028);
        sketchArc(hctx, cx, h * 0.56, w * 0.48, h * 0.52, Math.PI * 1.12, Math.PI * 1.88, bf, 13, amp, 2);
        hctx.restore();
      }
      return;
    }

    if (state.phase === 'mine') {
      const swayX = -v3.dot(state.vel, state.basis.right) * 1.0 + (Math.random() - 0.5) * state.screenShake * 10;
      const swayY =  v3.dot(state.vel, state.basis.up) * 1.0 + state.recoil * 5.5 + (Math.random() - 0.5) * state.screenShake * 10;

      hctx.save();
      hctx.translate(swayX, swayY);

      // Curved panoramic lenticular canopy arches
      hctx.strokeStyle = ink;
      hctx.lineWidth = Math.max(2.2, w * 0.0028);
      hctx.lineCap = 'round';
      sketchArc(hctx, cx, h * 0.58, w * 0.49, h * 0.52, Math.PI * 1.12, Math.PI * 1.88, bf, 11, amp * 1.1, 2);
      sketchArc(hctx, cx, h * 0.60, w * 0.51, h * 0.54, Math.PI * 1.10, Math.PI * 1.90, bf, 19, amp * 0.9, 1);

      // Twin curved side Tachyon emitters
      const recL = state.gunSide < 0 ? state.recoil * 13 : 0;
      const recR = state.gunSide > 0 ? state.recoil * 13 : 0;
      hctx.fillStyle = panelFill;
      hctx.beginPath();
      hctx.moveTo(w * 0.03, h * 0.96);
      hctx.quadraticCurveTo(w * 0.09, h * 0.80, w * 0.18 - recL * 0.35, h * 0.74 + recL * 0.45);
      hctx.lineTo(w * 0.21 - recL * 0.35, h * 0.77 + recL * 0.45);
      hctx.lineTo(w * 0.13, h * 0.96);
      hctx.closePath(); hctx.fill();
      sketchLine(hctx, w * 0.03, h * 0.96, w * 0.18 - recL * 0.35, h * 0.74 + recL * 0.45, bf, 31, amp, 2);
      sketchLine(hctx, w * 0.13, h * 0.96, w * 0.21 - recL * 0.35, h * 0.77 + recL * 0.45, bf, 37, amp, 2);

      hctx.beginPath();
      hctx.moveTo(w * 0.97, h * 0.96);
      hctx.quadraticCurveTo(w * 0.91, h * 0.80, w * 0.82 + recR * 0.35, h * 0.74 + recR * 0.45);
      hctx.lineTo(w * 0.79 + recR * 0.35, h * 0.77 + recR * 0.45);
      hctx.lineTo(w * 0.87, h * 0.96);
      hctx.closePath(); hctx.fill();
      sketchLine(hctx, w * 0.97, h * 0.96, w * 0.82 + recR * 0.35, h * 0.74 + recR * 0.45, bf, 41, amp, 2);
      sketchLine(hctx, w * 0.87, h * 0.96, w * 0.79 + recR * 0.35, h * 0.77 + recR * 0.45, bf, 47, amp, 2);

      // Curved S-4 Element-115 console matching elliptical ink rim
      const dashTop = h * 0.79;
      hctx.fillStyle = panelFill;
      hctx.beginPath();
      hctx.ellipse(cx, h * 1.15, w * 0.30, h * 0.38, 0, Math.PI * 1.22, Math.PI * 1.78);
      hctx.lineTo(w * 0.76, h);
      hctx.lineTo(w * 0.24, h);
      hctx.closePath();
      hctx.fill();
      sketchArc(hctx, cx, h * 1.15, w * 0.30, h * 0.38, Math.PI * 1.24, Math.PI * 1.76, bf, 53, amp, 2);

      hctx.strokeStyle = inkDim; hctx.lineWidth = 1.1;
      for (let i = -5; i <= 5; i++) {
        const gx = cx + i * w * 0.036;
        sketchLine(hctx, gx - 16, h * 0.98, gx + 12, dashTop + 8, bf, 90 + i * 7, amp * 0.6, 1);
      }

      // 3 Element-115 Gravity Amplifier pulse nodes
      const spdFrac = Math.min(1, v3.len(state.vel) / 18);
      for (let gi = -1; gi <= 1; gi++) {
        const ax = cx + gi * w * 0.145;
        const ay = dashTop + Math.abs(gi) * 26 + 18;
        hctx.strokeStyle = ink; hctx.lineWidth = 1.4;
        hctx.beginPath(); hctx.arc(ax, ay, 6 + spdFrac * 2.5, 0, Math.PI * 2); hctx.stroke();
        if (spdFrac > 0.12 || Math.sin(state.time * 4 + gi) > 0) {
          hctx.fillStyle = isEmerald ? '#10b981' : accent;
          hctx.beginPath(); hctx.arc(ax, ay, 3.0 + spdFrac * 1.6, 0, Math.PI * 2); hctx.fill();
        }
      }

      // 3D Holographic Descent Radar Orb
      const orbR = Math.min(w, h) * 0.066;
      const orbY = dashTop + orbR * 1.18;
      hctx.strokeStyle = ink; hctx.lineWidth = 1.7;
      hctx.beginPath(); hctx.arc(cx, orbY, orbR, 0, Math.PI * 2); hctx.stroke();
      hctx.strokeStyle = inkDim; hctx.lineWidth = 1.0;
      sketchLine(hctx, cx - orbR, orbY, cx + orbR, orbY, bf, 141, amp * 0.45, 1);
      sketchLine(hctx, cx, orbY - orbR, cx, orbY + orbR, bf, 147, amp * 0.45, 1);

      const plotBlip = (worldPos, isReactor) => {
        const d = v3.sub(worldPos, state.pos);
        const lx = v3.dot(d, state.basis.right);
        const ly = v3.dot(d, state.basis.up);
        const lz = v3.dot(d, state.basis.fwd);
        const sc = 0.018;
        const bx = cx + Math.max(-orbR * 0.85, Math.min(orbR * 0.85, lx * orbR * sc));
        const by = orbY - Math.max(-orbR * 0.85, Math.min(orbR * 0.85, ly * orbR * sc));
        hctx.fillStyle = isReactor ? '#10b981' : (lz >= 0 ? ink : inkDim);
        hctx.beginPath(); hctx.arc(bx, by, isReactor ? 4.5 : (lz >= 0 ? 3.2 : 2.1), 0, Math.PI * 2); hctx.fill();
      };
      for (const dr of state.drones) if (dr.alive) plotBlip(dr.pos, false);
      if (state.reactorAlive) plotBlip([0, -22, -104], true);

      hctx.fillStyle = ink;
      hctx.font = `700 ${Math.max(10, Math.floor(w * 0.0108))}px ui-monospace, Menlo, monospace`;
      hctx.textAlign = 'right';
      hctx.fillText(`SHLD ${Math.round(state.shield)}`, cx - orbR - 14, orbY - 8);
      hctx.fillText(`E115 ${Math.round(state.flux)}`, cx - orbR - 14, orbY + 12);
      hctx.textAlign = 'left';
      const aliveCount = state.drones.filter(d => d.alive).length;
      hctx.fillText(`ORBS ${state.orbs}`, cx + orbR + 14, orbY - 8);
      hctx.fillText(`HOST ${aliveCount}`, cx + orbR + 14, orbY + 12);

      // Center S-4 6-DOF Reticle + World-Up Gravity Tick
      hctx.strokeStyle = accent; hctx.lineWidth = 1.65;
      const rr = Math.min(w, h) * 0.028;
      sketchArc(hctx, cx, cy, rr * 1.15, rr * 1.15, -0.5, 0.5, bf, 201, amp * 0.4, 1);
      sketchArc(hctx, cx, cy, rr * 1.15, rr * 1.15, Math.PI - 0.5, Math.PI + 0.5, bf, 207, amp * 0.4, 1);
      hctx.beginPath(); hctx.arc(cx, cy, rr * 0.28, 0, Math.PI * 2); hctx.stroke();

      const upX = v3.dot([0, 1, 0], state.basis.right);
      const upY = v3.dot([0, 1, 0], state.basis.up);
      const upAng = Math.atan2(-upY, upX);
      sketchLine(hctx, cx + Math.cos(upAng) * (rr * 1.5), cy + Math.sin(upAng) * (rr * 1.5),
                       cx + Math.cos(upAng) * (rr * 2.1), cy + Math.sin(upAng) * (rr * 2.1), bf, 221, amp * 0.4, 1);

      if (state.statusTimer > 0) {
        const fontSize = Math.max(12, Math.floor(w * 0.013));
        hctx.font = `700 ${fontSize}px ui-monospace, Menlo, monospace`;
        const tw = hctx.measureText(state.statusMsg).width;
        const py = h * 0.145;
        hctx.fillStyle = panelFill;
        hctx.fillRect(cx - tw * 0.5 - 16, py - fontSize, tw + 32, fontSize + 14);
        hctx.strokeStyle = ink; hctx.lineWidth = 1.4;
        hctx.strokeRect(cx - tw * 0.5 - 16, py - fontSize, tw + 32, fontSize + 14);
        hctx.fillStyle = ink;
        hctx.textAlign = 'center';
        hctx.fillText(state.statusMsg, cx, py + 2);
      }
      hctx.restore();
    } else {
      // PHASE 2: VAULT 18 ON-FOOT RETICLE & INVERTED CVN-65 GIANT REVEAL CHAPTER CARD
      hctx.save();
      hctx.strokeStyle = accent; hctx.lineWidth = 1.5;
      sketchLine(hctx, cx - 7, cy, cx - 2, cy, bf, 401, amp * 0.4, 1);
      sketchLine(hctx, cx + 2, cy, cx + 7, cy, bf, 405, amp * 0.4, 1);
      sketchLine(hctx, cx, cy - 7, cx, cy - 2, bf, 409, amp * 0.4, 1);
      sketchLine(hctx, cx, cy + 2, cx, cy + 7, bf, 413, amp * 0.4, 1);
      const pct = Math.max(0, Math.min(1, state.walkDist / 74));
      if (pct > 0.68) {
        hctx.globalAlpha = Math.min(1, (pct - 0.68) / 0.22) * 0.96;
        const titleTxt = 'SECTOR S-4 // VAULT 18 : USS ENTERPRISE (CVN-65?)';
        const subTxt = '[ PRESS SPACE OR CLICK TO COMPLETE LEVEL 3 & CLAIM S-4 SPORT MODEL ]';
        const f1 = Math.max(13, Math.floor(w * 0.0155));
        const f2 = Math.max(11, Math.floor(w * 0.0112));
        hctx.font = `700 ${f1}px ui-monospace, Menlo, monospace`;
        const w1 = hctx.measureText(titleTxt).width;
        hctx.font = `700 ${f2}px ui-monospace, Menlo, monospace`;
        const w2 = state.revealReached ? hctx.measureText(subTxt).width : 0;
        const boxW = Math.max(w1, w2) + 40;
        const boxH = state.revealReached ? (f1 + f2 + 34) : (f1 + 22);
        const boxY = h * 0.115;

        hctx.fillStyle = panelFill;
        hctx.fillRect(cx - boxW * 0.5, boxY, boxW, boxH);
        hctx.strokeStyle = ink; hctx.lineWidth = 1.8;
        sketchLine(hctx, cx - boxW * 0.5, boxY, cx + boxW * 0.5, boxY, bf, 501, amp * 0.65, 1);
        sketchLine(hctx, cx - boxW * 0.5, boxY + boxH, cx + boxW * 0.5, boxY + boxH, bf, 505, amp * 0.65, 1);
        sketchLine(hctx, cx - boxW * 0.5, boxY, cx - boxW * 0.5, boxY + boxH, bf, 509, amp * 0.55, 1);
        sketchLine(hctx, cx + boxW * 0.5, boxY, cx + boxW * 0.5, boxY + boxH, bf, 513, amp * 0.55, 1);

        hctx.fillStyle = ink;
        hctx.textAlign = 'center';
        hctx.font = `700 ${f1}px ui-monospace, Menlo, monospace`;
        hctx.fillText(titleTxt, cx, boxY + f1 + 9);
        if (state.revealReached) {
          hctx.font = `700 ${f2}px ui-monospace, Menlo, monospace`;
          hctx.fillText(subTxt, cx, boxY + f1 + f2 + 23);
        }
      }
      hctx.restore();
    }
  }

  // ==================== SIMULATION LOOP ====================
  function stepSim(dt) {
    state.time += dt;
    state.transitionFlash = Math.max(0, state.transitionFlash - dt * 1.9);
    state.recoil = Math.max(0, state.recoil - dt * 6.5);
    state.hitFlash = Math.max(0, state.hitFlash - dt * 2.8);
    state.screenShake = Math.max(0, state.screenShake - dt * 4.2);
    state.fireCooldown = Math.max(0, state.fireCooldown - dt);
    state.orbCooldown = Math.max(0, state.orbCooldown - dt);
    state.statusTimer = Math.max(0, state.statusTimer - dt);
    state.flareAge += dt;
    state.doorOpenFrac += (state.doorOpenTarget - state.doorOpenFrac) * Math.min(1, dt * 2.4);

    if (state.phase === 'boarding') {
      state.boardingTime += dt;
      const t = state.boardingTime;
      state.shutterOpen = Math.max(0, Math.min(1, (t - 0.4) / 3.0));
      state.s4Hover = Math.sin(t * 2.4) * 0.25 + Math.max(0, (t - 7.6) * 0.20);

      if (t < 3.4) {
        const p = t / 3.4;
        state.pos = [Math.sin(t * 0.7) * 0.35, 2.35, 14.0 - p * 11.5];
        state.basis = createBasis([-0.08 * (1 - p), 0.04, -1], [0, 1, 0]);
      } else if (t < 7.6) {
        const p = (t - 3.4) / 4.2;
        const bob = Math.sin(t * 7.4) * 0.07;
        state.pos = [Math.sin(p * Math.PI) * 1.5, 2.2 + bob, 2.5 - p * 20.5];
        state.basis = createBasis(v3.norm(v3.sub([0, 3.6, -28.0], state.pos)), [0, 1, 0]);
      } else if (t < 11.2) {
        const p = (t - 7.6) / 3.6;
        state.canopySeal = Math.min(1, p * 1.6);
        state.pos = [0, 2.2 + p * 2.1, -18.0 - p * 8.5];
        state.basis = createBasis([0, -0.05 - p * 0.22, -1], [0, 1, 0]);
        if (droneOsc1 && audioCtx) droneOsc1.frequency.setTargetAtTime(38 + p * 34, audioCtx.currentTime, 0.12);
      } else {
        enterPhase('mine');
        return;
      }
      syncHudText();
      return;
    }

    const k = state.keys;
    if (state.phase === 'mine') {
      state.flux = Math.min(S4_SPORT_BASELINE.maxFlux, state.flux + dt * S4_SPORT_BASELINE.fluxRegen);

      let pitchIn = (k['ArrowUp'] ? 1 : 0) - (k['ArrowDown'] ? 1 : 0);
      let yawIn = (k['ArrowLeft'] ? 1 : 0) - (k['ArrowRight'] ? 1 : 0);
      let rollIn = (k['KeyQ'] ? 1 : 0) - (k['KeyE'] ? 1 : 0);
      if (!state.pointerLocked && state.mouseActive) {
        if (Math.abs(state.mouseX) > 0.15) yawIn -= state.mouseX * 0.72;
        if (Math.abs(state.mouseY) > 0.15) pitchIn -= state.mouseY * 0.62;
      }

      state.angVel[0] += (pitchIn * S4_SPORT_BASELINE.pitchRate - state.angVel[0]) * Math.min(1, dt * 8.5);
      state.angVel[1] += (yawIn * S4_SPORT_BASELINE.yawRate - state.angVel[1]) * Math.min(1, dt * 8.5);
      state.angVel[2] += (rollIn * S4_SPORT_BASELINE.rollRate - state.angVel[2]) * Math.min(1, dt * 7.5);
      state.basis = rotateBasis6DOF(state.basis, state.angVel[0] * dt, state.angVel[1] * dt, state.angVel[2] * dt);

      if (state.autoLevel) {
        const rollErr = v3.dot([0, 1, 0], state.basis.right);
        state.basis = rotateBasis6DOF(state.basis, 0, 0, -rollErr * dt * 2.4);
      }

      const thrustIn = (k['KeyW'] ? 1 : 0) - (k['KeyS'] ? 1 : 0);
      const strafeIn = (k['KeyD'] ? 1 : 0) - (k['KeyA'] ? 1 : 0);
      const vertIn = ((k['Space'] || k['KeyR']) ? 1 : 0) - ((k['ShiftLeft'] || k['ShiftRight'] || k['KeyC']) ? 1 : 0);

      const wish = v3.add(
        v3.add(v3.scale(state.basis.fwd, thrustIn), v3.scale(state.basis.right, strafeIn)),
        v3.scale(state.basis.up, vertIn)
      );
      state.vel = v3.scale(v3.add(state.vel, v3.scale(wish, S4_SPORT_BASELINE.accel * dt)), Math.exp(-dt * S4_SPORT_BASELINE.damping));

      const col = resolveMineCollision(state.pos, state.vel, dt, state.doorOpenFrac, state.reactorAlive);
      state.pos = col.pos;
      state.vel = col.vel;
      if (col.hitWall && col.impactSpeed > 5.0) {
        state.screenShake = Math.min(1.0, col.impactSpeed * 0.06);
        playTone('sine', 110, 38, 0.08, 0.22);
      }

      if (state.mouseDownLeft) fireTachyon();

      if (!state.reactorAlive && v3.len(v3.sub(state.pos, [0, -22, -120])) < 5.5) {
        enterPhase('walk');
        return;
      }

      // Drones AI
      for (const dr of state.drones) {
        if (!dr.alive) continue;
        dr.hitT = Math.max(0, dr.hitT - dt * 4);
        const tx = dr.home[0] + Math.sin(state.time * 0.9 + dr.phase) * 3.2;
        const ty = dr.home[1] + Math.cos(state.time * 1.2 + dr.phase) * 1.8;
        const tz = dr.home[2] + Math.cos(state.time * 0.7 + dr.phase) * 2.5;
        dr.pos[0] += (tx - dr.pos[0]) * Math.min(1, dt * 1.8);
        dr.pos[1] += (ty - dr.pos[1]) * Math.min(1, dt * 1.8);
        dr.pos[2] += (tz - dr.pos[2]) * Math.min(1, dt * 1.8);

        const toP = v3.sub(state.pos, dr.pos);
        const distP = v3.len(toP);
        if (distP < 34.0 && distP > 5.0) {
          dr.fireT -= dt;
          if (dr.fireT <= 0) {
            dr.fireT = 2.4 + Math.random() * 1.6;
            const aim = v3.norm(toP);
            if (state.bolts.length >= 10) state.bolts.shift();
            state.bolts.push({ pos: v3.add(dr.pos, v3.scale(aim, dr.r + 0.6)), vel: v3.scale(aim, 24.0), kind: 'enemy', r: 0.44, dmg: 8, life: 2.6 });
          }
        }
      }

      // Projectiles & Combat
      for (let i = state.bolts.length - 1; i >= 0; i--) {
        const b = state.bolts[i];
        b.life -= dt;
        b.pos = v3.add(b.pos, v3.scale(b.vel, dt));

        if (b.kind === 'enemy') {
          if (v3.len(v3.sub(b.pos, state.pos)) < 1.8) {
            state.shield = Math.max(10, state.shield - b.dmg);
            state.hitFlash = 0.85;
            state.screenShake = 0.65;
            playTone('sine', 110, 38, 0.09, 0.22);
            state.bolts.splice(i, 1);
            continue;
          }
        } else {
          if (state.doorOpenTarget < 0.5 && Math.abs(b.pos[2] + 72.0) < 1.8 && Math.abs(b.pos[1] + 22.0) < 5.5 && Math.abs(b.pos[0]) < 5.5) {
            state.doorOpenTarget = 1;
            playTone('sawtooth', 78, 48, 0.6, 0.24);
            showStatus('BLAST DOOR UNLOCKED // REACTOR CAVERN OPEN', 2.8);
            state.bolts.splice(i, 1);
            continue;
          }
          if (state.reactorAlive && v3.len(v3.sub(b.pos, [0, -22, -104])) < 5.2) {
            state.reactorHp = Math.max(0, state.reactorHp - b.dmg);
            state.screenShake = 0.55;
            playTone('sawtooth', state.reactorHp <= 0 ? 88 : 140, 24, state.reactorHp <= 0 ? 0.72 : 0.25, 0.34);
            if (state.reactorHp <= 0) {
              state.reactorAlive = false;
              state.transitionFlash = 0.72;
              state.score += 4000;
              spawnDebrisBurst([0, -22, -104], 16);
              showStatus('ELEMENT-115 CORE SHATTERED! ENTER REAR AIRLOCK TO VAULT 18', 5.0);
            } else {
              showStatus(`ELEMENT-115 CORE INTEGRITY: ${Math.round(state.reactorHp)}%`, 1.4);
            }
            state.bolts.splice(i, 1);
            continue;
          }
          let hitDrone = false;
          for (const dr of state.drones) {
            if (!dr.alive) continue;
            if (v3.len(v3.sub(b.pos, dr.pos)) < dr.r + b.r + 0.55) {
              dr.hp -= b.dmg;
              dr.hitT = 1.0;
              hitDrone = true;
              if (dr.hp <= 0) {
                dr.alive = false;
                state.dronesDestroyed++;
                state.score += 600;
                state.screenShake = 0.5;
                spawnDebrisBurst(dr.pos, 8);
                playTone('sawtooth', 140, 26, 0.30, 0.28);
                showStatus('S-4 SECURITY DRONE DESTROYED', 1.5);
              } else {
                playTone('sine', 120, 48, 0.08, 0.18);
              }
              break;
            }
          }
          if (hitDrone) { state.bolts.splice(i, 1); continue; }
        }

        if (b.life <= 0 || evalMineSDF(b.pos, state.doorOpenFrac, state.reactorAlive) < 0.25) {
          if (b.kind === 'missile') { playTone('sawtooth', 120, 28, 0.28, 0.26); state.screenShake = 0.45; }
          state.bolts.splice(i, 1);
        }
      }

      // Update tumbling 3D debris shards
      for (const d of mineRig.debrisPool) {
        if (d.life > 0) {
          d.life -= dt;
          d.mesh.position.x += d.vel[0] * dt;
          d.mesh.position.y += d.vel[1] * dt;
          d.mesh.position.z += d.vel[2] * dt;
          d.mesh.rotation.x += dt * 4.2;
          d.mesh.rotation.y += dt * 3.1;
          d.mesh.scale.setScalar(Math.max(0.01, d.life));
          if (d.life <= 0) d.mesh.visible = false;
        }
      }

      if (droneOsc1 && audioCtx) {
        droneOsc1.frequency.setTargetAtTime(42 + v3.len(state.vel) * 1.4, audioCtx.currentTime, 0.08);
        revGain.gain.setTargetAtTime(0.001, audioCtx.currentTime, 0.2);
      }
      syncHudText();
    } else {
      // PHASE 2: ON-FOOT FINAL WALK TO VAULT 18 GIANT REVEAL
      const walkIn = ((k['KeyW'] || k['ArrowUp']) ? 1 : 0) - ((k['KeyS'] || k['ArrowDown']) ? 1 : 0);
      const strafe = ((k['KeyD'] || k['ArrowRight']) ? 1 : 0) - ((k['KeyA'] || k['ArrowLeft']) ? 1 : 0);
      const prev = state.walkDist;
      state.walkDist = Math.max(2.0, Math.min(82.0, state.walkDist + walkIn * 7.2 * dt));
      const moved = Math.abs(state.walkDist - prev);
      if (moved > 0.002) {
        state.walkBob += dt * 7.8;
        const sgn = Math.sin(state.walkBob) >= 0 ? 1 : -1;
        if (sgn !== state.lastStepSign && sgn > 0) playTone('triangle', 105, 34, 0.09, 0.14);
        state.lastStepSign = sgn;
      }
      state.pos[0] = Math.max(-3.1, Math.min(3.1, state.pos[0] + strafe * 3.4 * dt));
      state.pos[2] = -state.walkDist;
      state.pos[1] = 2.25 + Math.sin(state.walkBob) * 0.085 * (moved > 0.002 ? 1 : 0.15);

      const revealFrac = Math.max(0, Math.min(1, (state.walkDist - 46) / 30));
      if (state.walkDist >= 62) state.revealReached = true;

      if (!state.pointerLocked) {
        const tgtYaw = state.mouseActive ? state.mouseX * 0.65 : Math.sin(state.time * 0.35) * 0.04;
        const tgtPitch = state.mouseActive ? (-state.mouseY * 0.45 + revealFrac * 0.18) : (0.03 + revealFrac * 0.26);
        state.walkYaw += (tgtYaw - state.walkYaw) * Math.min(1, dt * 4.5);
        state.walkPitch += (tgtPitch - state.walkPitch) * Math.min(1, dt * 4.0);
      }
      const cy = Math.cos(state.walkYaw), sy = Math.sin(state.walkYaw);
      const cp = Math.cos(state.walkPitch), sp = Math.sin(state.walkPitch);
      state.basis = createBasis([sy * cp, sp, -cy * cp], [0, 1, 0]);

      if (revGain && audioCtx) {
        revOsc.frequency.setTargetAtTime(110 + revealFrac * 55, audioCtx.currentTime, 0.25);
        revGain.gain.setTargetAtTime(0.01 + revealFrac * 0.24, audioCtx.currentTime, 0.25);
      }
      syncHudText();
    }
  }

  // ==================== SYNC THREE.JS SCENE TRANSFORMS & RENDER 2-PASS SKETCHBOOK ====================
  const tmpMat4 = new THREE.Matrix4();
  const tmpRight = new THREE.Vector3();
  const tmpUp = new THREE.Vector3();
  const tmpBack = new THREE.Vector3();

  function render() {
    // 1. Update 6-DOF Three.js Camera from exact orthonormal basis!
    tmpRight.set(state.basis.right[0], state.basis.right[1], state.basis.right[2]);
    tmpUp.set(state.basis.up[0], state.basis.up[1], state.basis.up[2]);
    tmpBack.set(-state.basis.fwd[0], -state.basis.fwd[1], -state.basis.fwd[2]);
    tmpMat4.makeBasis(tmpRight, tmpUp, tmpBack);
    camera.quaternion.setFromRotationMatrix(tmpMat4);
    camera.position.set(state.pos[0], state.pos[1], state.pos[2]);

    // 2. Sync dynamic 3D objects in the active scene
    let activeScene;
    if (state.phase === 'boarding') {
      activeScene = boardingRig.scene;
      boardingRig.shutter.position.y = 7.5 + state.shutterOpen * 12.0;
      boardingRig.s4.group.position.y = 3.55 + state.s4Hover;
      boardingRig.s4.ampGroup.rotation.y = state.time * 0.85;
    } else if (state.phase === 'mine') {
      activeScene = mineRig.scene;
      mineRig.shipLight.position.copy(camera.position);
      mineRig.turbineGroup.rotation.y = state.time * 1.1;

      const gap = state.doorOpenFrac * 5.2;
      mineRig.doorTop.position.y = -22 + 2.8 + gap;
      mineRig.doorBot.position.y = -22 - 2.8 - gap;
      mineRig.doorLock.visible = state.doorOpenFrac < 0.75;
      mineRig.doorLock.rotation.y = state.time * 1.6;

      mineRig.reactorGroup.visible = state.reactorAlive;
      mineRig.reactorLight.intensity = state.reactorAlive ? (2.4 + Math.sin(state.time * 4) * 0.4) : 0.4;
      if (state.reactorAlive) {
        mineRig.coreMesh.rotation.y = state.time * 1.1;
        mineRig.coreMesh.rotation.x = state.time * 0.7;
        mineRig.ring1.rotation.set(0.8, state.time * 0.65, 0);
        mineRig.ring2.rotation.set(-state.time * 0.55, 0.6, 0);
      }

      const flareInt = state.flareAge < 12 ? Math.max(0, 1 - state.flareAge / 12) : 0;
      mineRig.flareLight.intensity = flareInt * 3.0;
      mineRig.flareLight.position.set(state.flarePos[0], state.flarePos[1], state.flarePos[2]);
      mineRig.flareMesh.visible = flareInt > 0.02;
      mineRig.flareMesh.position.copy(mineRig.flareLight.position);
      mineRig.flareMesh.rotation.y = state.time * 3.0;

      for (let i = 0; i < mineRig.droneMeshes.length; i++) {
        const d = state.drones[i];
        const m = mineRig.droneMeshes[i];
        m.visible = Boolean(d && d.alive);
        if (d && d.alive) {
          m.position.set(d.pos[0], d.pos[1], d.pos[2]);
          m.lookAt(camera.position);
          const sc = d.type === 1 ? 1.18 : 0.96;
          m.scale.setScalar(sc);
        }
      }
      for (let i = 0; i < mineRig.boltMeshes.length; i++) {
        const b = state.bolts[i];
        const m = mineRig.boltMeshes[i];
        m.visible = Boolean(b);
        if (b) {
          m.position.set(b.pos[0], b.pos[1], b.pos[2]);
          m.scale.setScalar(b.r / 0.42);
        }
      }
    } else {
      activeScene = walkRig.scene;
      walkRig.shipModel.position.y = Math.sin(state.time * 0.48) * 1.15;
      walkRig.shipModel.rotation.y = 0.42 + Math.sin(state.time * 0.16) * 0.07;
      walkRig.shipModel.rotation.z = Math.PI + Math.sin(state.time * 0.28) * 0.035;
      walkRig.haloRing.rotation.z = state.time * 0.14;
    }

    // 3. Pass 1A: Color + Depth into colorRT
    activeScene.overrideMaterial = null;
    renderer.setRenderTarget(colorRT);
    renderer.render(activeScene, camera);

    // 4. Pass 1B: 3D Normals into normalRT
    activeScene.overrideMaterial = normalMat;
    renderer.setRenderTarget(normalRT);
    renderer.render(activeScene, camera);
    activeScene.overrideMaterial = null;

    // 5. Pass 2: 12fps Boiling Graphite, Crosshatched Ink & Sobel Contours to Screen
    postUniforms.uTime.value = state.time;
    postUniforms.uMedium.value = state.medium;
    postUniforms.uTransition.value = state.transitionFlash;
    postUniforms.uHitFlash.value = state.hitFlash;
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);

    // 6. Pass 3: Hand-Drawn 12fps S-4 Canopy & HUD Overlay
    drawOverlayHUD();
  }

  let rafId = 0;
  let lastTs = performance.now();
  function frame(ts) {
    if (state.destroyed) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    if (!state.paused) {
      stepSim(dt);
      render();
    }
    rafId = requestAnimationFrame(frame);
  }

  // ==================== INPUT LISTENERS ====================
  const onKeyDown = (e) => {
    if (state.destroyed) return;
    initAudio();
    state.keys[e.code] = true;
    if (e.code === 'Space') {
      e.preventDefault();
      if (state.phase === 'boarding') { enterPhase('mine'); return; }
      if (state.phase === 'walk' && state.revealReached) { completeMission(); return; }
    }
    if (e.code === 'Enter' && state.phase === 'boarding') { enterPhase('mine'); return; }
    if (e.code === 'KeyX') fireSingularityOrb();
    if (e.code === 'KeyF') dropFlare();
  };
  const onKeyUp = (e) => { state.keys[e.code] = false; };
  const onPointerLockChange = () => {
    state.pointerLocked = (document.pointerLockElement === glCanvas);
    lookBtn.textContent = state.pointerLocked ? 'Mouse Look: ON (ESC)' : 'Mouse Look';
  };
  const onMouseMove = (e) => {
    if (state.destroyed) return;
    if (state.pointerLocked) {
      if (state.phase === 'mine') {
        state.basis = rotateBasis6DOF(state.basis, -e.movementY * 0.0024, -e.movementX * 0.0024, 0);
      } else if (state.phase === 'walk') {
        state.walkYaw += e.movementX * 0.0022;
        state.walkPitch = Math.max(-0.75, Math.min(0.85, state.walkPitch - e.movementY * 0.0022));
      }
    } else {
      state.mouseActive = true;
      state.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      state.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    }
  };
  const onMouseDown = (e) => {
    if (state.destroyed || e.target !== glCanvas) return;
    initAudio();
    if (state.phase === 'walk' && state.revealReached) { completeMission(); return; }
    if (e.button === 2) { fireSingularityOrb(); return; }
    state.mouseDownLeft = true;
    fireTachyon();
  };
  const onMouseUp = () => { state.mouseDownLeft = false; };
  const onCtxMenu = (e) => e.preventDefault();

  window.addEventListener('resize', resize);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('mouseup', onMouseUp);
  document.addEventListener('pointerlockchange', onPointerLockChange);
  glCanvas.addEventListener('mousemove', onMouseMove);
  glCanvas.addEventListener('mousedown', onMouseDown);
  glCanvas.addEventListener('contextmenu', onCtxMenu);

  skipBtn.onclick = () => { initAudio(); enterPhase('mine'); };
  medBtn.onclick = () => { state.medium = (state.medium + 1) % 3; syncHudText(); };
  flightBtn.onclick = () => { state.autoLevel = !state.autoLevel; syncHudText(); };
  lookBtn.onclick = () => { initAudio(); glCanvas.requestPointerLock?.(); };
  abortBtn.onclick = () => { unmount(); onAbort(); };

  function unmount() {
    if (state.destroyed) return;
    state.destroyed = true;
    cancelAnimationFrame(rafId);
    if (document.pointerLockElement === glCanvas) document.exitPointerLock?.();
    window.removeEventListener('resize', resize);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('mouseup', onMouseUp);
    document.removeEventListener('pointerlockchange', onPointerLockChange);
    glCanvas.removeEventListener('mousemove', onMouseMove);
    glCanvas.removeEventListener('mousedown', onMouseDown);
    glCanvas.removeEventListener('contextmenu', onCtxMenu);
    try { audioCtx?.close(); } catch { /* noop */ }
    colorRT?.dispose();
    normalRT?.dispose();
    renderer.dispose();
    root.remove();
  }

  enterPhase(startPhase);
  rafId = requestAnimationFrame(frame);

  return {
    unmount,
    jumpPhase(phase) { enterPhase(phase); render(); },
    jumpToReveal() {
      enterPhase('walk');
      state.walkDist = 74;
      state.pos = [0, 2.25, -74];
      state.walkPitch = 0.25;
      state.walkYaw = 0;
      state.revealReached = true;
      state.transitionFlash = 0;
      state.basis = createBasis([0, Math.sin(0.25), -Math.cos(0.25)], [0, 1, 0]);
      syncHudText();
      render();
    },
    renderOnce: render,
    getState: () => state
  };
}
