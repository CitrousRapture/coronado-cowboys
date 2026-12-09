// Coronado Cowboys: Level 3 (Area 51 / Groom Lake) Standalone First-Person 3D Sketchbook Engine
// Phase 0: Groom Lake Touchdown & S-4 "Sport Model" Boarding Scene
// Phase 1: Full 1995 Descent 6-DOF Zero-G Mine Flight inside the S-4 Sport Model Cockpit
// Phase 2: Final Stretch On Foot -> Vault 18 Giant Reveal (Inverted USS Enterprise CVN-65)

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

const MAX_DRONES = 6;
const MAX_BOLTS = 6;

const QUAD_VS = `#version 300 es
precision highp float;
const vec2 P[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  gl_Position = vec4(P[gl_VertexID], 0.0, 1.0);
  vUv = P[gl_VertexID] * 0.5 + 0.5;
}`;

const SCENE_FS = `#version 300 es
precision highp float;

in vec2 vUv;
layout(location = 0) out vec4 outTone;   // R: lum, G: accent, B: matId/10, A: encodedDepth
layout(location = 1) out vec4 outNormal; // RGB: normal*0.5+0.5, A: ao

uniform vec2 uRes;
uniform float uTime;
uniform int uMode;         // 0 = Descent Mine, 1 = Vault 18 On-Foot Walk, 2 = Hangar 18 S-4 Boarding Scene
uniform vec3 uCamPos;
uniform vec3 uCamFwd;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform float uDoorOpen;
uniform float uCoreAlive;
uniform float uShutterOpen;
uniform float uS4Hover;
uniform vec4 uDrones[6];
uniform vec4 uBolts[6];
uniform vec4 uFlare;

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
mat2 rot2(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float sdBox(vec3 p, vec3 b) {
  vec3 q = abs(p) - b;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}
float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}
float sdOctahedron(vec3 p, float s) {
  p = abs(p);
  return (p.x + p.y + p.z - s) * 0.57735027;
}
float sdCylinder(vec3 p, float r, float h) {
  vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}
float sdOctTubeZ(vec3 p, float r, float halfL) {
  vec2 a = abs(p.xy);
  float oct = max(max(a.x, a.y), (a.x + a.y) * 0.70710678) - r;
  float dz = abs(p.z) - halfL;
  return length(max(vec2(oct, dz), 0.0)) + min(max(oct, dz), 0.0);
}
float sdOctTubeY(vec3 p, float r, float halfH) {
  vec2 a = abs(p.xz);
  float oct = max(max(a.x, a.y), (a.x + a.y) * 0.70710678) - r;
  float dy = abs(p.y) - halfH;
  return length(max(vec2(oct, dy), 0.0)) + min(max(oct, dy), 0.0);
}
vec2 opU(vec2 a, vec2 b) { return a.x < b.x ? a : b; }

// ---- MODE 2: GROOM DRY LAKE APRON + HANGAR 18 + HOVERING S-4 "SPORT MODEL" ----
vec2 mapBoarding(vec3 p) {
  // Flat Groom Lake alkali apron & concrete floor
  vec2 res = vec2(p.y, 1.0);

  // Flanking Nevada desert mesas far left/right
  float flank = smoothstep(22.0, 56.0, abs(p.x));
  if (flank > 0.01) {
    float ridge = flank * (noise2(p.xz * 0.04) * 14.0 + 4.0);
    res = opU(res, vec2(p.y - ridge, 2.0));
  }

  // Hangar 18 massive brutalist shell starting at z = -12 to z = -48
  vec3 hp = p - vec3(0.0, 11.0, -30.0);
  float dHangarOuter = sdBox(hp, vec3(19.0, 12.0, 18.0));
  float dHangarInner = sdBox(hp - vec3(0.0, -0.5, 1.5), vec3(16.2, 10.6, 17.5));
  float dHangar = max(dHangarOuter, -dHangarInner);
  res = opU(res, vec2(dHangar, 3.0));

  // Rising Hangar 18 blast shutter at z = -12.4
  float lift = uShutterOpen * 10.5;
  float dShutter = sdBox(p - vec3(0.0, 5.2 + lift, -12.4), vec3(15.6, 5.4, 0.7));
  res = opU(res, vec2(dShutter, 2.0));

  // Circular launch shaft recess & glowing safety ring beneath the S-4 Sport Model at (0, 0, -28)
  float dPadRim = sdTorus(p - vec3(0.0, 0.16, -28.0), vec2(7.6, 0.24));
  res = opU(res, vec2(dPadRim, 5.0));

  // Interior Hangar 18 structural wall ribs
  if (p.z < -13.0 && p.z > -46.0) {
    float rz = mod(p.z + 3.0, 6.0) - 3.0;
    float dRib = sdBox(vec3(abs(p.x) - 15.6, p.y - 10.5, rz), vec3(0.75, 11.0, 0.55));
    res = opU(res, vec2(dRib, 2.0));
  }

  // THE S-4 "SPORT MODEL" LENTICULAR GRAVITY CRAFT hovering at (0, 3.6 + hover, -28)
  vec3 sp = p - vec3(0.0, 3.35 + uS4Hover, -28.0);
  vec3 sc = sp;
  sc.y *= 3.5;
  float dSaucerBody = length(sc) - 6.1;
  float dUpperDome = length(sp - vec3(0.0, 1.15, 0.0)) - 2.45;
  float dS4 = min(dSaucerBody, dUpperDome);
  res = opU(res, vec2(dS4, 4.0));

  // Glowing equatorial navigation rim + 3 Element-115 gravity amplifier cones beneath the belly!
  float dS4Rim = sdTorus(sp, vec2(6.05, 0.14));
  vec3 gp = sp - vec3(0.0, -1.65, 0.0);
  gp.xz *= rot2(uTime * 0.45);
  float a = atan(gp.z, gp.x);
  float seg = 2.0943951; // 120 deg -> 3 gravity amplifiers!
  float la = mod(a + seg * 0.5, seg) - seg * 0.5;
  float rad = length(gp.xz);
  vec3 coneP = vec3(rad - 2.35, gp.y, la * rad);
  float dAmps = sdCylinder(coneP, 0.52, 0.42);
  res = opU(res, vec2(min(dS4Rim, dAmps), 5.0));

  return res;
}

// ---- MODE 0: INTERCONNECTED 1995 DESCENT S-4 MINE ----
vec2 mapMine(vec3 p) {
  float cav = sdBox(p - vec3(0.0, 0.0, -6.0), vec3(9.0, 6.4, 11.5));
  cav = min(cav, sdOctTubeZ(p - vec3(0.0, 0.0, -28.0), 5.2, 15.0));
  cav = min(cav, sdBox(p - vec3(0.0, 2.0, -52.0), vec3(15.5, 11.0, 14.0)));
  cav = min(cav, sdOctTubeY(p - vec3(0.0, -13.0, -52.0), 6.2, 14.0));
  cav = min(cav, sdBox(p - vec3(0.0, -22.0, -52.0), vec3(10.5, 6.8, 10.5)));
  cav = min(cav, sdOctTubeZ(p - vec3(0.0, -22.0, -74.0), 5.4, 17.0));
  cav = min(cav, sdBox(p - vec3(0.0, -22.0, -104.0), vec3(18.0, 14.0, 18.0)));
  vec2 res = vec2(-cav, 3.0);

  if (p.z < -14.0 && p.z > -41.0 && p.y > -7.0) {
    float rz = mod(p.z + 3.0, 6.0) - 3.0;
    res = opU(res, vec2(max(-sdOctTubeZ(vec3(p.x, p.y, rz), 4.75, 1.0), abs(rz) - 0.35), 2.0));
  }
  if (p.z < -60.0 && p.z > -88.0 && p.y < -14.0) {
    float rz = mod(p.z + 3.0, 6.0) - 3.0;
    res = opU(res, vec2(max(-sdOctTubeZ(vec3(p.x, p.y + 22.0, rz), 4.9, 1.0), abs(rz) - 0.38), 2.0));
  }

  vec3 hp = vec3(abs(p.x) - 8.2, p.y - 2.0, abs(p.z + 52.0) - 7.5);
  res = opU(res, vec2(sdBox(hp, vec3(1.35, 11.2, 1.35)), 2.0));
  res = opU(res, vec2(sdTorus(p - vec3(0.0, -8.8, -52.0), vec2(6.3, 0.32)), 5.0));

  vec3 turbP = p - vec3(0.0, -14.0, -52.0);
  turbP.xz *= rot2(uTime * 0.9);
  res = opU(res, vec2(min(sdTorus(turbP, vec2(5.7, 0.28)), sdBox(vec3(abs(turbP.x) - 4.4, turbP.y, turbP.z), vec3(1.3, 0.22, 0.45))), 4.0));

  if (uDoorOpen < 0.96) {
    float gap = uDoorOpen * 5.2;
    vec3 dp = p - vec3(0.0, -22.0, -72.0);
    float dDoor = min(sdBox(dp - vec3(0.0, 2.8 + gap, 0.0), vec3(5.8, 2.85, 0.85)),
                      sdBox(dp + vec3(0.0, 2.8 + gap, 0.0), vec3(5.8, 2.85, 0.85)));
    res = opU(res, vec2(dDoor, 4.0));
    res = opU(res, vec2(sdOctahedron(dp - vec3(0.0, gap * 0.3, 0.9), 1.15), 5.0));
  }

  vec3 rp = p - vec3(0.0, -22.0, -104.0);
  if (uCoreAlive > 0.5) {
    vec3 c1 = rp; c1.xz *= rot2(uTime * 1.1); c1.xy *= rot2(uTime * 0.7);
    vec3 r1 = rp; r1.xy *= rot2(uTime * 0.65); r1.yz *= rot2(0.8);
    vec3 r2 = rp; r2.yz *= rot2(-uTime * 0.55); r2.xz *= rot2(0.6);
    res = opU(res, vec2(sdOctahedron(c1, 4.5 + sin(uTime * 3.5) * 0.25), 5.0));
    res = opU(res, vec2(min(sdTorus(r1, vec2(7.6, 0.42)), sdTorus(r2, vec2(9.2, 0.34))), 4.0));
  }
  res = opU(res, vec2(sdTorus((p - vec3(0.0, -22.0, -121.6)).xzy, vec2(4.2, 0.38)), 5.0));

  for (int i = 0; i < 6; i++) {
    float dr = uDrones[i].w;
    if (abs(dr) < 0.1) continue;
    vec3 q = p - uDrones[i].xyz;
    if (dot(q, q) > 22.0) continue;
    bool isHeavy = dr < 0.0;
    float rad = abs(dr);
    vec3 qr = q;
    qr.xz *= rot2(uTime * (isHeavy ? 0.9 : 1.6) + float(i));
    float dDrone = min(sdOctahedron(qr, rad), sdBox(vec3(abs(qr.x) - rad * 0.92, qr.y, qr.z), vec3(rad * 0.28, rad * 0.22, rad * 0.78)));
    res = opU(res, vec2(dDrone, 4.0));
    res = opU(res, vec2(length(q - vec3(0.0, 0.0, rad * 0.55)) - rad * 0.28, 5.0));
  }

  for (int i = 0; i < 6; i++) {
    float bw = uBolts[i].w;
    if (abs(bw) < 0.05) continue;
    res = opU(res, vec2(length(p - uBolts[i].xyz) - abs(bw), 5.0));
  }
  return res;
}

// ---- MODE 1: VAULT 18 ON-FOOT CORRIDOR -> INVERTED USS ENTERPRISE (CVN-65) GIANT REVEAL ----
vec2 mapWalk(vec3 p) {
  float dCorr = min(min(p.y, 5.4 - abs(p.x)), 9.2 - p.y);
  vec3 crp = p;
  crp.z = mod(p.z + 4.5, 9.0) - 4.5;
  if (p.z > -53.0) {
    dCorr = min(dCorr, min(
      sdBox(vec3(abs(p.x) - 4.85, p.y - 4.6, crp.z), vec3(0.75, 4.8, 0.85)),
      sdBox(vec3(p.x, p.y - 8.75, crp.z), vec3(5.6, 0.65, 0.55))
    ));
  }

  vec3 chP = p - vec3(0.0, 0.0, -122.0);
  float dWalkway = sdBox(p - vec3(0.0, -0.45, -69.0), vec3(4.2, 0.45, 22.0));
  float dCurb = sdBox(vec3(abs(p.x) - 4.0, p.y - 0.55, p.z + 69.0), vec3(0.16, 0.55, 21.5));
  float dChamber = min(min(74.0 - length(chP.xz), 58.0 - p.y), min(p.y + 18.0, min(dWalkway, dCurb)));
  float dDoorWall = max(sdBox(p - vec3(0.0, 24.0, -54.0), vec3(74.0, 36.0, 1.8)),
                       -sdBox(p - vec3(0.0, 4.6, -54.0), vec3(4.3, 4.7, 4.0)));

  float dShell = min((p.z > -54.0) ? dCorr : dChamber, dDoorWall);
  vec2 res = vec2(dShell, (p.z < -54.0 && p.y < -16.5) ? 4.0 : 3.0);

  if (p.z > -88.0) {
    res = opU(res, vec2(sdBox(vec3(p.x, p.y - 0.03, p.z + 44.0), vec3(0.12, 0.04, 44.0)), 5.0));
  }

  // GIANT REVEAL: INVERTED USS ENTERPRISE (CVN-65) SUSPENDED UPSIDE DOWN IN ZERO-G MIST!
  vec3 rp = p - vec3(0.0, 24.0, -126.0);
  vec3 cp = rp;
  cp.y += sin(uTime * 0.48) * 1.15;
  cp.xz *= rot2(0.42 + sin(uTime * 0.16) * 0.07);
  cp.xy *= rot2(3.14159 + sin(uTime * 0.28) * 0.035); // Upside down!

  float dDeck = sdBox(cp - vec3(0.0, 2.8, 0.0), vec3(7.4, 0.82, 35.0));
  vec3 angP = cp - vec3(-2.7, 2.8, -2.0); angP.xz *= rot2(0.16);
  float dAngDeck = sdBox(angP, vec3(6.0, 0.78, 22.5));
  float dHull = sdBox(cp - vec3(0.0, -2.4, 0.0), vec3(5.3, 4.4, 29.5));
  // Iconic square Enterprise beehive island & radar mast hanging DOWN into the cavern!
  float dIsland = sdBox(cp - vec3(5.6, 7.7, -2.5), vec3(2.3, 4.7, 4.5));
  float dMast = sdBox(cp - vec3(5.6, 14.0, -2.5), vec3(0.46, 2.7, 0.46));
  float dCVN = min(min(min(dDeck, dAngDeck), dHull), min(dIsland, dMast));
  res = opU(res, vec2(dCVN, 4.0));

  // Glowing inverted Catapult 1 & 2 steam rails + encircling containment halo ring!
  float dCat1 = sdBox(cp - vec3(1.8, 3.7, 12.0), vec3(0.30, 0.18, 16.0));
  float dCat2 = sdBox(cp - vec3(-1.4, 3.7, 11.0), vec3(0.28, 0.18, 15.0));
  vec3 hp = rp; hp.yz *= rot2(1.5708); hp.xy *= rot2(uTime * 0.14);
  float dHalo = sdTorus(hp, vec2(27.0, 0.56));
  res = opU(res, vec2(min(min(dCat1, dCat2), dHalo), 5.0));

  return res;
}

vec2 mapScene(vec3 p) {
  if (uMode == 2) return mapBoarding(p);
  return (uMode == 0) ? mapMine(p) : mapWalk(p);
}

vec3 calcNormal(vec3 p, float t) {
  float e = max(0.006, t * 0.0018);
  vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * mapScene(p + k.xyy * e).x +
    k.yyx * mapScene(p + k.yyx * e).x +
    k.yxy * mapScene(p + k.yxy * e).x +
    k.xxx * mapScene(p + k.xxx * e).x
  );
}

float calcAO(vec3 p, vec3 n) {
  float occ = 0.0, sca = 1.0;
  for (int i = 1; i <= 3; i++) {
    float h = 0.28 + 0.65 * float(i);
    occ += (h - mapScene(p + n * h).x) * sca;
    sca *= 0.60;
  }
  return clamp(1.0 - 0.36 * occ, 0.0, 1.0);
}

void main() {
  vec2 ndc = (gl_FragCoord.xy / uRes) * 2.0 - 1.0;
  ndc.x *= uRes.x / uRes.y;

  float fov = (uMode == 0) ? 1.18 : 1.40;
  vec3 rd = normalize(uCamFwd * fov + uCamRight * ndc.x + uCamUp * ndc.y);
  vec3 ro = uCamPos;

  float t = 0.08;
  float maxDist = (uMode == 0) ? 135.0 : 185.0;
  float matId = 3.0;
  bool hit = false;

  for (int i = 0; i < 66; i++) {
    vec3 p = ro + rd * t;
    vec2 h = mapScene(p);
    if (h.x < 0.010 + t * 0.0016) {
      matId = h.y;
      hit = true;
      break;
    }
    t += h.x * 0.96;
    if (t > maxDist) break;
  }

  if (!hit) {
    float skyT = clamp(rd.y * 0.5 + 0.5, 0.0, 1.0);
    outTone = vec4(mix(0.95, 0.78, skyT), 0.0, 0.0, 0.0);
    outNormal = vec4(0.5, 0.5, 1.0, 1.0);
    return;
  }

  vec3 p = ro + rd * t;
  vec3 n = calcNormal(p, t);
  float ao = calcAO(p, n);

  vec3 toCam = normalize(ro - p);
  float headLight = max(0.0, dot(n, toCam)) / (1.0 + t * t * 0.0042);
  float dirLight = max(0.0, dot(n, normalize(vec3(0.28, 0.84, 0.46))));
  float rim = pow(1.0 - max(0.0, dot(n, -rd)), 2.2);

  float dynLight = 0.0;
  if (uMode == 0) {
    if (uFlare.w > 0.01) {
      float fd = length(p - uFlare.xyz);
      dynLight += uFlare.w * 2.4 / (1.0 + fd * fd * 0.06);
    }
    for (int i = 0; i < 6; i++) {
      if (abs(uBolts[i].w) > 0.05) {
        float bd = length(p - uBolts[i].xyz);
        dynLight += 1.35 / (1.0 + bd * bd * 0.09);
      }
    }
  }

  float lum = 0.0;
  float accent = 0.0;

  if (matId < 1.5) {
    // Groom Lake dry-lakebed / Hangar 18 apron
    float rwDash = step(0.45, fract(p.z * 0.12)) * smoothstep(0.32, 0.08, abs(p.x));
    float seam = smoothstep(0.02, 0.06, min(abs(fract(p.x * 0.2) - 0.5), abs(fract(p.z * 0.2) - 0.5)));
    lum = (0.52 + dirLight * 0.42) * ao * mix(0.75, 1.0, seam) * (1.0 - rwDash * 0.55);
  } else if (matId < 2.5) {
    lum = (0.14 + dirLight * 0.36 + headLight * 0.48 + dynLight * 0.45) * ao;
  } else if (matId < 3.5) {
    vec3 tp = abs(fract(p * 0.24) - 0.5);
    float seam = smoothstep(0.015, 0.045, min(min(tp.x, tp.y), tp.z));
    float gr = 0.90 + 0.10 * noise2(p.xz * 0.6 + p.y * 0.4);
    lum = (0.20 + dirLight * 0.40 + headLight * 0.54 + dynLight * 0.55) * ao * mix(0.62, 1.0, seam) * gr;
    if (uMode == 1 && p.z > -54.0) {
      float slit = smoothstep(0.32, 0.48, sin(p.z * 0.70));
      lum *= mix(0.45, 1.18, slit);
    }
  } else if (matId < 4.5) {
    lum = (0.09 + dirLight * 0.32 + headLight * 0.42 + rim * 0.46 + dynLight * 0.5) * ao;
    float etch = smoothstep(0.74, 0.80, noise2(p.xy * 0.9 + p.z * 0.5));
    accent = etch * 0.32;
  } else {
    lum = 0.98;
    accent = 1.0;
  }

  accent = clamp(accent + dynLight * 0.38, 0.0, 1.0);
  float depthEnc = 1.0 / (1.0 + t * 0.036);
  outTone = vec4(clamp(lum, 0.0, 1.0), accent, matId / 10.0, depthEnc);
  outNormal = vec4(n * 0.5 + 0.5, ao);
}`;

const SKETCH_FS = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uToneTex;
uniform sampler2D uNormTex;
uniform vec2 uRes;
uniform float uTime;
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

void main() {
  float boilStep = (uBoilHz > 0.5) ? floor(uTime * uBoilHz) : 0.0;
  float boilSeed = mod(boilStep * 13.37, 197.0);

  vec2 px = gl_FragCoord.xy;
  vec2 texel = 1.0 / uRes;
  vec2 boilOff = (vec2(noise2(px * 0.022 + boilSeed), noise2(px * 0.022 + boilSeed + 41.7)) - 0.5) * 2.2 * uWobble * texel;
  vec2 uv = clamp(vUv + boilOff, vec2(0.001), vec2(0.999));

  vec4 toneC = texture(uToneTex, uv);
  float lum = toneC.r;
  float accent = toneC.g;
  float depth = toneC.a;

  float eRad = (1.05 + 0.55 * uInkWeight);
  vec2 ox = vec2(texel.x * eRad, 0.0);
  vec2 oy = vec2(0.0, texel.y * eRad);

  vec4 tL = texture(uToneTex, uv - ox), tR = texture(uToneTex, uv + ox);
  vec4 tD = texture(uToneTex, uv - oy), tU = texture(uToneTex, uv + oy);
  vec3 nL = texture(uNormTex, uv - ox).rgb * 2.0 - 1.0;
  vec3 nR = texture(uNormTex, uv + ox).rgb * 2.0 - 1.0;
  vec3 nD = texture(uNormTex, uv - oy).rgb * 2.0 - 1.0;
  vec3 nU = texture(uNormTex, uv + oy).rgb * 2.0 - 1.0;

  float depthEdge = abs(tR.a - tL.a) + abs(tU.a - tD.a);
  float normEdge = length(nR - nL) + length(nU - nD);
  float matEdge = abs(tR.b - tL.b) + abs(tU.b - tD.b);
  vec2 ghostOff = (vec2(hash12(vec2(boilSeed, 1.3)), hash12(vec2(boilSeed, 5.7))) - 0.5) * 3.8 * uWobble * texel;
  float dGhost = abs(texture(uToneTex, uv + ghostOff).a - depth);

  float edge = smoothstep(0.020, 0.090, depthEdge * 2.9)
             + smoothstep(0.30, 0.92, normEdge) * 0.88
             + smoothstep(0.04, 0.12, matEdge) * 0.78
             + smoothstep(0.04, 0.12, dGhost * 2.3) * 0.35;
  edge = clamp(edge * uInkWeight, 0.0, 1.0);

  float fogFade = 1.0 - smoothstep(0.05, 0.34 * uFogAmt + 0.08, depth);
  if (depth < 0.002) fogFade = 0.0;
  float shaded = mix(lum, 0.94, fogFade * 0.85);
  edge *= mix(1.0, 0.25, fogFade);

  float freq = 0.145 * uHatchDensity;
  float h1 = pencilHatch(px,  0.72, freq, boilSeed);
  float h2 = pencilHatch(px, -0.78, freq * 1.08, boilSeed + 17.0);
  float h3 = pencilHatch(px,  0.08, freq * 1.25, boilSeed + 33.0);
  float h4 = pencilHatch(px,  1.52, freq * 1.45, boilSeed + 51.0);

  float ink = 1.0;
  if (depth > 0.002) {
    if (shaded < 0.78) ink = min(ink, mix(1.0, h1, smoothstep(0.78, 0.56, shaded) * 0.64));
    if (shaded < 0.54) ink = min(ink, mix(1.0, h2, smoothstep(0.54, 0.34, shaded) * 0.76));
    if (shaded < 0.34) ink = min(ink, mix(1.0, h3, smoothstep(0.34, 0.16, shaded) * 0.84));
    if (shaded < 0.18) ink = min(ink, mix(1.0, h4, smoothstep(0.18, 0.04, shaded) * 0.92));
    ink *= mix(0.34, 1.0, smoothstep(0.02, 0.82, shaded));
  } else {
    float skyHatch = pencilHatch(px, 0.24, freq * 0.45, boilSeed * 0.5);
    float wisp = smoothstep(0.45, 0.88, noise2(px * 0.008 + vec2(uTime * 0.04, 0.0)));
    ink = mix(0.84, 1.0, shaded) * mix(1.0, mix(0.92, 1.0, skyHatch), wisp * 0.62);
  }
  ink = min(ink, 1.0 - edge * 0.95);

  float paperTooth = (noise2(px * 0.75 + boilSeed * 0.25) - 0.5) * 0.08 + (noise2(px * 0.09) - 0.5) * 0.05;
  vec2 vigUv = vUv * 2.0 - 1.0;
  float vig = 1.0 - dot(vigUv * vec2(0.55, 0.72), vigUv * vec2(0.55, 0.72)) * 0.44;

  vec3 col;
  if (uMedium == 0) {
    vec3 paper = vec3(0.925, 0.898, 0.832) + paperTooth;
    vec3 graphite = vec3(0.082, 0.080, 0.090);
    col = mix(graphite, paper, clamp(ink, 0.0, 1.0));
    col = mix(col, vec3(0.99, 0.98, 0.94), accent * 0.80);
  } else if (uMedium == 1) {
    vec3 darkPaper = vec3(0.066, 0.070, 0.082) + paperTooth * 0.45;
    vec3 chalk = vec3(0.89, 0.87, 0.81);
    col = mix(darkPaper, chalk, pow(1.0 - clamp(ink, 0.0, 1.0), 0.82));
    col += vec3(0.68, 0.88, 0.94) * accent * 0.70;
  } else {
    vec3 paper = vec3(0.915, 0.892, 0.828) + paperTooth;
    vec3 graphite = vec3(0.078, 0.088, 0.092);
    col = mix(graphite, paper, clamp(ink, 0.0, 1.0));
    col = mix(col, vec3(0.14, 0.86, 0.56), clamp(accent * 0.82 + edge * accent * 0.35, 0.0, 0.90));
  }

  col *= clamp(vig, 0.56, 1.04);
  col = mix(col, vec3(0.95, 0.22, 0.18), uHitFlash * 0.42);
  col = mix(col, (uMedium == 1 ? vec3(0.03) : vec3(0.96, 0.94, 0.89)), uTransition);
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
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
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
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
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

/**
 * Mount and run the standalone Area 51 First-Person 3D Sketchbook level.
 * Returns a controller handle { unmount, jumpPhase, getState }.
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
        <span>LEVEL 3 // AREA 51: S-4 "SPORT MODEL"</span>
        <span id="a51PilotTag" style="color:#9a9282;font-weight:500;">${pilotCallsign}</span>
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
      <div id="a51ControlsHint" style="background:rgba(16,15,14,0.78);border:1px solid rgba(232,225,209,0.18);border-radius:5px;padding:6px 10px;font-size:10px;line-height:1.48;color:#bdb5a4;text-align:right;backdrop-filter:blur(6px);">
        <div>W/S Thrust | A/D Strafe | Q/E 360° Roll | Space/Shift Up/Down</div>
        <div>Mouse/Arrows Aim | L-Click Tachyon Pulse | R-Click/X Singularity Orb | F Flare</div>
      </div>
    </div>
  `;
  document.body.appendChild(root);

  const glCanvas = root.querySelector('#a51GlCanvas');
  const hudCanvas = root.querySelector('#a51HudCanvas');
  const hctx = hudCanvas.getContext('2d');
  const gl = glCanvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) {
    root.innerHTML = '<div style="padding:36px;color:#f4eee0;">WebGL2 is required for Area 51 Level 3. <button id="a51FallbackExit">Return</button></div>';
    root.querySelector('#a51FallbackExit')?.addEventListener('click', () => { root.remove(); onAbort(); });
    return { unmount: () => root.remove(), jumpPhase: () => {}, getState: () => null };
  }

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

      droneGain = audioCtx.createGain();
      droneGain.gain.value = 0.14;
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 210;
      droneOsc1 = audioCtx.createOscillator(); droneOsc1.type = 'sine'; droneOsc1.frequency.value = 38;
      droneOsc2 = audioCtx.createOscillator(); droneOsc2.type = 'triangle'; droneOsc2.frequency.value = 57;
      droneOsc1.connect(lp); droneOsc2.connect(lp);
      lp.connect(droneGain).connect(masterGain);
      droneOsc1.start(); droneOsc2.start();

      revGain = audioCtx.createGain(); revGain.gain.value = 0.001;
      revOsc = audioCtx.createOscillator(); revOsc.type = 'sine'; revOsc.frequency.value = 110;
      revOsc.connect(revGain).connect(masterGain);
      revOsc.start();
    } catch { /* ignore headless audio block */ }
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

  // ==================== SHADERS & FBO ====================
  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function link(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  const sceneProg = link(QUAD_VS, SCENE_FS);
  const sketchProg = link(QUAD_VS, SKETCH_FS);
  const vao = gl.createVertexArray();

  let fbo = null, toneTex = null, normTex = null;
  let fbW = 1, fbH = 1, viewW = 1, viewH = 1;
  function makeTex(w, h) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    viewW = Math.max(320, Math.floor(window.innerWidth * dpr));
    viewH = Math.max(240, Math.floor(window.innerHeight * dpr));
    glCanvas.width = viewW; glCanvas.height = viewH;
    hudCanvas.width = viewW; hudCanvas.height = viewH;
    const sc = Math.min(0.65, 860 / Math.max(1, viewW));
    fbW = Math.max(320, Math.floor(viewW * sc));
    fbH = Math.max(180, Math.floor(viewH * sc));
    if (fbo) gl.deleteFramebuffer(fbo);
    if (toneTex) gl.deleteTexture(toneTex);
    if (normTex) gl.deleteTexture(normTex);
    fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    toneTex = makeTex(fbW, fbH);
    normTex = makeTex(fbW, fbH);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, toneTex, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, normTex, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  resize();

  const uScene = {
    res: gl.getUniformLocation(sceneProg, 'uRes'),
    time: gl.getUniformLocation(sceneProg, 'uTime'),
    mode: gl.getUniformLocation(sceneProg, 'uMode'),
    camPos: gl.getUniformLocation(sceneProg, 'uCamPos'),
    camFwd: gl.getUniformLocation(sceneProg, 'uCamFwd'),
    camRight: gl.getUniformLocation(sceneProg, 'uCamRight'),
    camUp: gl.getUniformLocation(sceneProg, 'uCamUp'),
    doorOpen: gl.getUniformLocation(sceneProg, 'uDoorOpen'),
    coreAlive: gl.getUniformLocation(sceneProg, 'uCoreAlive'),
    shutterOpen: gl.getUniformLocation(sceneProg, 'uShutterOpen'),
    s4Hover: gl.getUniformLocation(sceneProg, 'uS4Hover'),
    drones: gl.getUniformLocation(sceneProg, 'uDrones'),
    bolts: gl.getUniformLocation(sceneProg, 'uBolts'),
    flare: gl.getUniformLocation(sceneProg, 'uFlare')
  };
  const uSketch = {
    toneTex: gl.getUniformLocation(sketchProg, 'uToneTex'),
    normTex: gl.getUniformLocation(sketchProg, 'uNormTex'),
    res: gl.getUniformLocation(sketchProg, 'uRes'),
    time: gl.getUniformLocation(sketchProg, 'uTime'),
    medium: gl.getUniformLocation(sketchProg, 'uMedium'),
    boilHz: gl.getUniformLocation(sketchProg, 'uBoilHz'),
    hatchDensity: gl.getUniformLocation(sketchProg, 'uHatchDensity'),
    inkWeight: gl.getUniformLocation(sketchProg, 'uInkWeight'),
    wobble: gl.getUniformLocation(sketchProg, 'uWobble'),
    fogAmt: gl.getUniformLocation(sketchProg, 'uFogAmt'),
    transition: gl.getUniformLocation(sketchProg, 'uTransition'),
    hitFlash: gl.getUniformLocation(sketchProg, 'uHitFlash')
  };

  // ==================== STATE ====================
  const state = {
    phase: startPhase, // 'boarding' | 'mine' | 'walk'
    time: 0,
    boardingTime: 0,
    shutterOpen: 0,
    s4Hover: 0,
    canopySeal: 0, // 0..1 during final seconds of boarding

    medium: 0, // 0 Warm Vellum, 1 Obsidian, 2 Emerald Bleed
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
      showStatus('S-4 "SPORT MODEL" ONLINE // ZERO-G GRAVITY DRIVE ACTIVE', 3.0);
    } else if (phase === 'walk') {
      skipBtn.style.display = 'none';
      state.walkDist = 4;
      state.pos = [0, 2.25, -4];
      state.walkYaw = 0;
      state.walkPitch = 0.02;
      state.revealReached = false;
      state.basis = createBasis([0, 0.02, -1], [0, 1, 0]);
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
        narrativeEl.textContent = `Parked ${aircraftName} outside Hangar 18. Blast shutters grinding open as the desert fades to pencil and ink.`;
      } else if (state.boardingTime < 7.4) {
        sectorLbl.textContent = 'HANGAR 18 // S-4 "SPORT MODEL" TEST ARTICLE';
        narrativeEl.textContent = 'Walking up to the hovering Element-115 lenticular disc. Three gravity amplifier cones hum softly beneath its hull.';
      } else {
        sectorLbl.textContent = 'S-4 COCKPIT SEALED // LAUNCH CHUTE OPENING';
        narrativeEl.textContent = 'Panoramic dome locked. Element-115 gravity drive online. Dropping into Sector S-4 Access Shaft 01.';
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
    if (state.bolts.length >= MAX_BOLTS) state.bolts.shift();
    state.bolts.push({
      pos: start,
      vel: v3.scale(state.basis.fwd, S4_SPORT_BASELINE.laserSpeed),
      kind: 'laser',
      r: 0.34,
      dmg: S4_SPORT_BASELINE.laserDamage,
      life: 1.8
    });
    playTone('sawtooth', 920 + Math.random() * 65, 175, 0.11, 0.20);
  }

  function fireSingularityOrb() {
    if (state.phase !== 'mine' || state.orbCooldown > 0 || state.orbs <= 0) return;
    initAudio();
    state.orbCooldown = S4_SPORT_BASELINE.orbCooldown;
    state.orbs--;
    state.recoil = 1.5;
    const start = v3.add(v3.add(state.pos, v3.scale(state.basis.up, -0.52)), v3.scale(state.basis.fwd, 1.5));
    if (state.bolts.length >= MAX_BOLTS) state.bolts.shift();
    state.bolts.push({
      pos: start,
      vel: v3.scale(state.basis.fwd, S4_SPORT_BASELINE.orbSpeed),
      kind: 'missile',
      r: 0.54,
      dmg: S4_SPORT_BASELINE.orbDamage,
      life: 3.0
    });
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

  // ==================== HAND-SKETCHED S-4 "SPORT MODEL" COCKPIT & OVERLAY HUD ====================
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
    const panelFill = isDark ? 'rgba(12, 13, 17, 0.86)' : 'rgba(232, 225, 208, 0.84)';
    const cx = w * 0.5, cy = h * 0.5;

    if (state.phase === 'boarding') {
      // Subtle cinematic framing bars + canopy dome closing arc during final 3.5 seconds!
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

      // ---- CURVED S-4 "SPORT MODEL" PANORAMIC LENTICULAR CANOPY RIBS ----
      hctx.strokeStyle = ink;
      hctx.lineWidth = Math.max(2.2, w * 0.0028);
      hctx.lineCap = 'round';
      // Wide sweeping lenticular upper dome arch
      sketchArc(hctx, cx, h * 0.58, w * 0.49, h * 0.52, Math.PI * 1.12, Math.PI * 1.88, bf, 11, amp * 1.1, 2);
      sketchArc(hctx, cx, h * 0.60, w * 0.51, h * 0.54, Math.PI * 1.10, Math.PI * 1.90, bf, 19, amp * 0.9, 1);

      // Twin curved side Element-115 Tachyon emitter pylons (recoil smoothly on fire!)
      const recL = state.gunSide < 0 ? state.recoil * 13 : 0;
      const recR = state.gunSide > 0 ? state.recoil * 13 : 0;
      hctx.fillStyle = panelFill;
      // Left curved emitter
      hctx.beginPath();
      hctx.moveTo(w * 0.03, h * 0.96);
      hctx.quadraticCurveTo(w * 0.09, h * 0.80, w * 0.18 - recL * 0.35, h * 0.74 + recL * 0.45);
      hctx.lineTo(w * 0.21 - recL * 0.35, h * 0.77 + recL * 0.45);
      hctx.lineTo(w * 0.13, h * 0.96);
      hctx.closePath(); hctx.fill();
      sketchLine(hctx, w * 0.03, h * 0.96, w * 0.18 - recL * 0.35, h * 0.74 + recL * 0.45, bf, 31, amp, 2);
      sketchLine(hctx, w * 0.13, h * 0.96, w * 0.21 - recL * 0.35, h * 0.77 + recL * 0.45, bf, 37, amp, 2);
      // Right curved emitter
      hctx.beginPath();
      hctx.moveTo(w * 0.97, h * 0.96);
      hctx.quadraticCurveTo(w * 0.91, h * 0.80, w * 0.82 + recR * 0.35, h * 0.74 + recR * 0.45);
      hctx.lineTo(w * 0.79 + recR * 0.35, h * 0.77 + recR * 0.45);
      hctx.lineTo(w * 0.87, h * 0.96);
      hctx.closePath(); hctx.fill();
      sketchLine(hctx, w * 0.97, h * 0.96, w * 0.82 + recR * 0.35, h * 0.74 + recR * 0.45, bf, 41, amp, 2);
      sketchLine(hctx, w * 0.87, h * 0.96, w * 0.79 + recR * 0.35, h * 0.77 + recR * 0.45, bf, 47, amp, 2);

      // ---- CURVED S-4 ELEMENT-115 CONSOLE & 3 GRAVITY AMPLIFIER INDICATORS ----
      const dashTop = h * 0.79;
      hctx.fillStyle = panelFill;
      hctx.beginPath();
      hctx.ellipse(cx, h * 1.15, w * 0.30, h * 0.38, 0, Math.PI * 1.22, Math.PI * 1.78);
      hctx.lineTo(w * 0.76, h);
      hctx.lineTo(w * 0.24, h);
      hctx.closePath();
      hctx.fill();
      sketchArc(hctx, cx, h * 1.15, w * 0.30, h * 0.38, Math.PI * 1.24, Math.PI * 1.76, bf, 53, amp, 2);

      // Crosshatch shading on curved S-4 console
      hctx.strokeStyle = inkDim; hctx.lineWidth = 1.1;
      for (let i = -5; i <= 5; i++) {
        const gx = cx + i * w * 0.036;
        sketchLine(hctx, gx - 16, h * 0.98, gx + 12, dashTop + 8, bf, 90 + i * 7, amp * 0.6, 1);
      }

      // 3 Element-115 Gravity Amplifier pulse nodes along the curved rim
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

      // ---- CLASSIC DESCENT 3D HOLOGRAPHIC RADAR ORB ----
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

      // Center S-4 6-DOF Zero-G Reticle + World-Up Gravity Tick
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
      // PHASE 2: VAULT 18 ON-FOOT RETICLE & INVERTED CVN-65 GIANT REVEAL BANNER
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
      state.shutterOpen = Math.max(0, Math.min(1, (t - 0.5) / 3.2));
      state.s4Hover = Math.sin(t * 2.4) * 0.22 + Math.max(0, (t - 7.8) * 0.18);

      if (t < 3.4) {
        // Touchdown roll-out approaching Hangar 18 doors
        const p = t / 3.4;
        state.pos = [Math.sin(t * 0.8) * 0.3, 2.25, 14.0 - p * 12.0];
        state.basis = createBasis([0, 0.04, -1], [0, 1, 0]);
      } else if (t < 7.6) {
        // Walking inside Hangar 18 straight up to the hovering S-4 Sport Model
        const p = (t - 3.4) / 4.2;
        const bob = Math.sin(t * 7.4) * 0.07;
        state.pos = [Math.sin(p * Math.PI) * 1.4, 2.15 + bob, 2.0 - p * 20.5];
        const look = v3.norm(v3.sub([0, 3.6, -28.0], state.pos));
        state.basis = createBasis(look, [0, 1, 0]);
      } else if (t < 11.2) {
        // Climbing into the S-4 dome -> canopy seals -> launch floor opens!
        const p = (t - 7.6) / 3.6;
        state.canopySeal = Math.min(1, p * 1.6);
        state.pos = [0, 2.2 + p * 2.1, -18.5 - p * 8.0];
        state.basis = createBasis([0, -0.05 - p * 0.22, -1], [0, 1, 0]);
        if (droneOsc1 && audioCtx) {
          droneOsc1.frequency.setTargetAtTime(38 + p * 34, audioCtx.currentTime, 0.12);
        }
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
            if (state.bolts.length >= MAX_BOLTS) state.bolts.shift();
            state.bolts.push({
              pos: v3.add(dr.pos, v3.scale(aim, dr.r + 0.6)),
              vel: v3.scale(aim, 24.0),
              kind: 'enemy',
              r: 0.44,
              dmg: 8,
              life: 2.6
            });
          }
        }
      }

      // Bolts & Combat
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

      if (droneOsc1 && audioCtx) {
        const spd = v3.len(state.vel);
        droneOsc1.frequency.setTargetAtTime(42 + spd * 1.4, audioCtx.currentTime, 0.08);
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

  // ==================== RENDER ====================
  const droneBuf = new Float32Array(MAX_DRONES * 4);
  const boltBuf = new Float32Array(MAX_BOLTS * 4);

  function render() {
    droneBuf.fill(0);
    for (let i = 0; i < Math.min(MAX_DRONES, state.drones.length); i++) {
      const d = state.drones[i];
      if (!d.alive) continue;
      droneBuf[i * 4] = d.pos[0];
      droneBuf[i * 4 + 1] = d.pos[1];
      droneBuf[i * 4 + 2] = d.pos[2];
      droneBuf[i * 4 + 3] = d.type === 1 ? -d.r : d.r;
    }
    boltBuf.fill(0);
    for (let i = 0; i < Math.min(MAX_BOLTS, state.bolts.length); i++) {
      const b = state.bolts[i];
      boltBuf[i * 4] = b.pos[0];
      boltBuf[i * 4 + 1] = b.pos[1];
      boltBuf[i * 4 + 2] = b.pos[2];
      boltBuf[i * 4 + 3] = b.kind === 'enemy' ? -b.r : b.r;
    }

    const modeInt = state.phase === 'boarding' ? 2 : (state.phase === 'mine' ? 0 : 1);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, fbW, fbH);
    gl.useProgram(sceneProg);
    gl.bindVertexArray(vao);
    gl.uniform2f(uScene.res, fbW, fbH);
    gl.uniform1f(uScene.time, state.time);
    gl.uniform1i(uScene.mode, modeInt);
    gl.uniform3f(uScene.camPos, state.pos[0], state.pos[1], state.pos[2]);
    gl.uniform3f(uScene.camFwd, state.basis.fwd[0], state.basis.fwd[1], state.basis.fwd[2]);
    gl.uniform3f(uScene.camRight, state.basis.right[0], state.basis.right[1], state.basis.right[2]);
    gl.uniform3f(uScene.camUp, state.basis.up[0], state.basis.up[1], state.basis.up[2]);
    gl.uniform1f(uScene.doorOpen, state.doorOpenFrac);
    gl.uniform1f(uScene.coreAlive, state.reactorAlive ? 1.0 : 0.0);
    gl.uniform1f(uScene.shutterOpen, state.shutterOpen);
    gl.uniform1f(uScene.s4Hover, state.s4Hover);
    gl.uniform4fv(uScene.drones, droneBuf);
    gl.uniform4fv(uScene.bolts, boltBuf);
    const flareInt = state.flareAge < 12 ? Math.max(0, 1 - state.flareAge / 12) : 0;
    gl.uniform4f(uScene.flare, state.flarePos[0], state.flarePos[1], state.flarePos[2], flareInt);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, viewW, viewH);
    gl.useProgram(sketchProg);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, toneTex); gl.uniform1i(uSketch.toneTex, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, normTex); gl.uniform1i(uSketch.normTex, 1);
    gl.uniform2f(uSketch.res, viewW, viewH);
    gl.uniform1f(uSketch.time, state.time);
    gl.uniform1i(uSketch.medium, state.medium);
    gl.uniform1f(uSketch.boilHz, 12.0);
    gl.uniform1f(uSketch.hatchDensity, 0.95);
    gl.uniform1f(uSketch.inkWeight, 1.15);
    gl.uniform1f(uSketch.wobble, 1.05);
    gl.uniform1f(uSketch.fogAmt, 0.78);
    gl.uniform1f(uSketch.transition, state.transitionFlash);
    gl.uniform1f(uSketch.hitFlash, state.hitFlash);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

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

  // ==================== EVENT LISTENERS ====================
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
