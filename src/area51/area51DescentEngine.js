// Coronado Cowboys: Level 3 (Area 51) 100% Procedural Three.js 3D Engine
// ZERO prebaked textures, ZERO PNG sprites: pure Three.js procedural geometry + GLSL shaders
// + 2-Pass Depth/Normal Laplacian Sobel Ink Contour, 6-Tier Graphite Crosshatching & 12fps Line Boil.
//
// Full Arc:
// - Phase 0 (boarding): Groom Lake Touchdown + Parked 3D F-14A + Hangar 18 S-4 Lenticular Boarding
// - Phase 1 (mine):     5-Stratum Procedural 3D Tree-Maze (Fresh Seed Every Run!) with Warp Portals
//                       Floor 1 (Cold Storage) -> Floor 2 (Fractured Excavation) -> Floor 3 (Calcified Ossuary)
//                       -> Floor 4 (Vascular Labyrinth) -> Floor 5 (BOSS: ARCHON MALAKOR & The Living Core)
//                       Inside the 3-Arch Transparent S-4 Cockpit with Symbiotic Alien Edge-Glyphs
// - Phase 2 (cascade):  Basic First-Person Walking Engine - Push the Element-115 Test Cart into the
//                       Graviton Containment Beam to trigger a Dimensional Cascade & Seal the Hell Portal!
// - Phase 3 (cutscene): 3 Procedural Sketchbook Cutscenes (Vault 18 Inverted CVN-65, Hangar 18 Dawn Seal, Eyes-Only Debrief)
// - Phase 4 (credits):  Rolling Credits over Live Orbiting 3D Backdrop + Claim S-4 Lenticular

import * as THREE from 'three';
import {
  S4_SPORT_BASELINE,
  v3,
  createBasis,
  rotateBasis6DOF,
  generateArea51Floor,
  evalTreeMazeSDF,
  resolveTreeMazeCollision
} from './area51MazeGenerator.js';
import {
  clampSensitivity,
  clampAudioLevel,
  clampChaseDist,
  clampChaseHeight,
  clampCamStiffness,
  clampCamFov,
  CAMERA_MODE_LABELS,
  nextCameraMode,
  loadArea51Controls,
  saveArea51Controls,
  computeTetheredLook,
  computeLockedMouseDelta,
  sampleArea51Gamepad
} from './area51Controls.js';
import {
  CAMERA_MODES,
  createCameraState,
  stepThirdPersonCamera,
  applyCameraPortalOffset,
  applyCameraKleinWrap,
  computeAimConvergencePoint
} from './area51Camera.js';
import { createS4SaucerModel } from './area51SaucerModel.js';
import {
  createProceduralMaterials,
  buildBoardingScene,
  buildFloorSceneFromMaze,
  buildCascadeChamberScene,
  buildWalkScene
} from './area51ProceduralWorld.js';
import { createArea51AudioDsp } from './area51AudioDsp.js';
import {
  AREA51_WEAPON_ORDER,
  AREA51_WEAPONS,
  createChinWeaponRig,
  createElectricitySystem
} from './area51WeaponRig.js';
import {
  createAnomalyRuntimeState,
  evalNonEuclideanSDF,
  resolveNonEuclideanCollision,
  stepNonEuclideanAnomaly
} from './area51NonEuclidean.js';
import { CARVED_STRATA } from './area51CarvedRock.js';
import { buildFractalGreebleRig } from './area51FractalGreebles.js';
import { createArea51AtmosphereFx } from './area51AtmosphereFx.js';

const POST_VS = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const CARVED_SSR_FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uSceneTex;
uniform sampler2D uNormTex;
uniform sampler2D uDepthTex;
uniform mat4 uProj;
uniform mat4 uInvProj;
uniform vec2 uInvRes;

vec3 viewPosFromDepth(vec2 uv, float depth) {
  vec4 clip = vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  vec4 vp = uInvProj * clip;
  return vp.xyz / vp.w;
}
float viewZFromDepth(float depth) {
  float zNdc = depth * 2.0 - 1.0;
  return (uInvProj[2][2] * zNdc + uInvProj[3][2]) / (uInvProj[2][3] * zNdc + uInvProj[3][3]);
}
void main() {
  float reflMask = texture2D(uSceneTex, vUv).a;
  if (reflMask < 0.025) { gl_FragColor = vec4(0.0); return; }
  float depth0 = texture2D(uDepthTex, vUv).r;
  if (depth0 >= 0.9999) { gl_FragColor = vec4(0.0); return; }

  vec3 vp0 = viewPosFromDepth(vUv, depth0);
  vec3 N = normalize(texture2D(uNormTex, vUv).rgb * 2.0 - 1.0);
  vec3 Vdir = normalize(vp0);
  vec3 R = reflect(Vdir, N);
  if (R.z > 0.20) { gl_FragColor = vec4(0.0); return; }

  vec3 p = vp0 + N * 0.16;
  vec3 prevP = p;
  bool hit = false;
  vec2 hitUv = vec2(0.0);
  float hitStepFrac = 0.0;

  for (int i = 0; i < 24; i++) {
    float stepLen = 0.45 + float(i) * 0.24;
    prevP = p;
    p += R * stepLen;
    if (p.z > -0.25) break;
    vec4 clip = uProj * vec4(p, 1.0);
    vec3 ndc = clip.xyz / clip.w;
    vec2 uv = ndc.xy * 0.5 + 0.5;
    if (uv.x < 0.01 || uv.x > 0.99 || uv.y < 0.01 || uv.y > 0.99) break;
    float sd = texture2D(uDepthTex, uv).r;
    if (sd >= 0.9999) continue;
    float sceneZ = viewZFromDepth(sd);
    float diff = sceneZ - p.z;
    float thick = 0.65 + stepLen * 1.15;
    if (diff > 0.0 && diff < thick) {
      vec3 lo = prevP, hi = p;
      for (int b = 0; b < 3; b++) {
        vec3 mid = 0.5 * (lo + hi);
        vec4 mc = uProj * vec4(mid, 1.0);
        vec2 muv = (mc.xy / mc.w) * 0.5 + 0.5;
        float mz = viewZFromDepth(texture2D(uDepthTex, muv).r);
        if (mz - mid.z > 0.0) { hi = mid; hitUv = muv; } else { lo = mid; }
      }
      hit = true;
      hitStepFrac = float(i) / 24.0;
      break;
    }
  }
  if (!hit) { gl_FragColor = vec4(0.0); return; }

  vec2 spread = uInvRes * (1.2 + hitStepFrac * 3.8);
  vec3 refl = (
    texture2D(uSceneTex, hitUv).rgb * 0.40 +
    texture2D(uSceneTex, clamp(hitUv + vec2(spread.x, 0.0), 0.005, 0.995)).rgb * 0.15 +
    texture2D(uSceneTex, clamp(hitUv - vec2(spread.x, 0.0), 0.005, 0.995)).rgb * 0.15 +
    texture2D(uSceneTex, clamp(hitUv + vec2(0.0, spread.y), 0.005, 0.995)).rgb * 0.15 +
    texture2D(uSceneTex, clamp(hitUv - vec2(0.0, spread.y), 0.005, 0.995)).rgb * 0.15
  );
  refl = min(refl, vec3(4.5));
  vec2 edgeD = min(hitUv, 1.0 - hitUv);
  float edgeFade = smoothstep(0.0, 0.12, min(edgeD.x, edgeD.y));
  float distFade = 1.0 - smoothstep(0.58, 1.0, hitStepFrac);
  float fres = 0.22 + 0.78 * pow(1.0 - max(0.0, dot(-Vdir, N)), 2.8);
  float w = reflMask * edgeFade * distFade * fres * 0.54;
  gl_FragColor = vec4(refl * w, w);
}`;

const CARVED_BRIGHT_FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
void main() {
  vec3 c = texture2D(uTex, vUv).rgb;
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float thresh = 1.02;
  float knee = 0.55;
  float soft = clamp(lum - thresh + knee, 0.0, 2.0 * knee);
  soft = (soft * soft) / (4.0 * knee + 0.0001);
  float contrib = max(soft, lum - thresh) / max(lum, 0.0001);
  gl_FragColor = vec4(min(c * contrib, vec3(5.0)), 1.0);
}`;

const CARVED_BLUR_FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uDir;
void main() {
  vec3 sum = texture2D(uTex, vUv).rgb * 0.227027;
  sum += (texture2D(uTex, vUv + uDir * 1.384615).rgb + texture2D(uTex, vUv - uDir * 1.384615).rgb) * 0.316216;
  sum += (texture2D(uTex, vUv + uDir * 3.230769).rgb + texture2D(uTex, vUv - uDir * 3.230769).rgb) * 0.070270;
  gl_FragColor = vec4(sum, 1.0);
}`;

const POST_FS = `
precision highp float;

varying vec2 vUv;

uniform sampler2D uColorTex;
uniform sampler2D uNormTex;
uniform sampler2D uDepthTex;
uniform sampler2D uSsrTex;
uniform sampler2D uBloomHalf;
uniform sampler2D uBloomQuarter;
uniform vec2 uRes;
uniform float uTime;
uniform float uNear;
uniform float uFar;
uniform int uRenderMode;     // 0 = Cinematic PBR Realism (Default!), 1 = Sketchbook Ink
uniform int uMedium;         // 0 = Auto (Stratum Morph), 1 = Warm Vellum, 2 = Obsidian Chalk, 3 = Hellfire Crimson, 4 = Bio-Alien UV
uniform float uHellBlend;    // 0.0 at Floor 1 Cold Storage -> 1.0 at Floor 5 Living Core
uniform float uMorph;        // 0.0 sharp geometry -> 1.0 living alien organism
uniform float uTopo;         // 0.0 straight graphite hatch -> 1.65 undulating topographic contour ripples
uniform float uChroma;       // 0.0 clean optics -> 1.55 heartbeat-synced chromatic prism split
uniform float uTrip;         // 0.0 rigid frame -> 1.45 dream-wave hallucination UV warp
uniform float uBloom;        // 0.22 subtle -> 1.95 bioluminescent bloom
uniform float uBoilHz;
uniform float uHatchDensity;
uniform float uInkWeight;
uniform float uWobble;
uniform float uFogAmt;
uniform float uTransition;
uniform float uHitFlash;
uniform float uSeamFlash;
uniform float uCarvedHdr;
uniform float uSsrOn;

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
float heartbeat(float t) {
  float cyc = fract(t * 0.72);
  return exp(-pow((cyc - 0.14) * 14.0, 2.0)) + 0.68 * exp(-pow((cyc - 0.31) * 16.0, 2.0));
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
  return 1.0 / (1.0 + linZ * 0.036);
}

void main() {
  float boilStep = (uBoilHz > 0.5) ? floor(uTime * uBoilHz) : 0.0;
  float boilSeed = mod(boilStep * 13.37, 197.0);
  float hb = heartbeat(uTime);

  vec2 px = gl_FragCoord.xy;
  vec2 texel = 1.0 / uRes;
  vec2 centered = vUv * 2.0 - 1.0;
  float radDist = length(centered);
  vec2 radDir = (radDist > 0.001) ? (centered / radDist) : vec2(0.0);

  // Hallucination dream-wave UV warp + transient non-Euclidean seam-crossing ripple
  vec2 tripOff = vec2(0.0);
  if (uTrip > 0.01) {
    float waveA = sin(vUv.y * 8.5 + uTime * 2.05) * cos(vUv.x * 5.5 - uTime * 1.35);
    float waveB = cos(vUv.x * 9.0 + uTime * 1.75) * sin(vUv.y * 6.0 + uTime * 1.45);
    float edgeMask = smoothstep(0.05, 0.95, radDist);
    tripOff = vec2(waveA, waveB) * (0.0068 * uTrip * (0.45 + 0.55 * edgeMask))
            + radDir * (sin(radDist * 10.0 - uTime * 3.1) * 0.0022 * uTrip * (0.5 + 0.5 * hb));
  }
  if (uSeamFlash > 0.005) {
    tripOff += radDir * (sin(radDist * 16.0 - uTime * 20.0) * 0.0055 * uSeamFlash);
  }

  vec2 boilOff = (uRenderMode == 0)
    ? vec2(0.0)
    : (vec2(noise2(px * 0.022 + boilSeed), noise2(px * 0.022 + boilSeed + 41.7)) - 0.5) * 2.15 * uWobble * texel;
  vec2 uv = clamp(vUv + boilOff + tripOff, vec2(0.002), vec2(0.998));

  // Heartbeat-synced radial chromatic prism split on deeper strata + seam-crossing flash
  float effChroma = uChroma + uSeamFlash * 1.35;
  vec3 rawCol;
  if (effChroma > 0.01) {
    vec2 caShift = radDir * (0.0018 + 0.0036 * hb) * effChroma * (0.28 + radDist * 1.15);
    float rCh = texture2D(uColorTex, clamp(uv + caShift, vec2(0.002), vec2(0.998))).r;
    float gCh = texture2D(uColorTex, uv).g;
    float bCh = texture2D(uColorTex, clamp(uv - caShift, vec2(0.002), vec2(0.998))).b;
    rawCol = vec3(rCh, gCh, bCh);
  } else if (uRenderMode == 0 && uCarvedHdr > 0.5) {
    vec2 caC = (vUv - 0.5) * (dot(vUv - 0.5, vUv - 0.5) * 0.0042);
    rawCol = vec3(
      texture2D(uColorTex, clamp(uv + caC, vec2(0.001), vec2(0.999))).r,
      texture2D(uColorTex, uv).g,
      texture2D(uColorTex, clamp(uv - caC, vec2(0.001), vec2(0.999))).b
    );
  } else {
    rawCol = texture2D(uColorTex, uv).rgb;
  }
  float depth = sampleDepthEnc(uv);

  // ==================== MODE 0A: PHOTOREALISTIC CARVED-ROCK HDR + SSR + BLOOM ====================
  if (uRenderMode == 0 && uCarvedHdr > 0.5) {
    vec3 hdr = max(rawCol, vec3(0.0));
    if (uSsrOn > 0.5) {
      vec3 ssr = (
        texture2D(uSsrTex, uv).rgb * 0.44 +
        texture2D(uSsrTex, uv + vec2(texel.x * 1.5, 0.0)).rgb * 0.14 +
        texture2D(uSsrTex, uv - vec2(texel.x * 1.5, 0.0)).rgb * 0.14 +
        texture2D(uSsrTex, uv + vec2(0.0, texel.y * 1.5)).rgb * 0.14 +
        texture2D(uSsrTex, uv - vec2(0.0, texel.y * 1.5)).rgb * 0.14
      );
      hdr += ssr;
    }
    vec3 bloom = texture2D(uBloomHalf, uv).rgb * 0.42 + texture2D(uBloomQuarter, uv).rgb * 0.36;
    hdr += bloom;

    vec3 col = hdr * 1.14;
    col = clamp((col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);

    float r2 = dot(vUv - 0.5, vUv - 0.5);
    col *= 1.0 - smoothstep(0.24, 0.88, r2 * 1.35) * 0.24;
    float grain = (hash12(px + vec2(fract(uTime * 13.7) * 197.0, fract(uTime * 7.3) * 113.0)) - 0.5) * 0.024;
    col = clamp(col + grain, 0.0, 1.0);

    col += vec3(0.18, 0.78, 0.58) * smoothstep(0.32, 1.18, radDist) * uSeamFlash * 0.34;
    col = mix(col, vec3(0.95, 0.22, 0.18), uHitFlash * 0.38);
    col = mix(col, vec3(0.03, 0.05, 0.08), uTransition);
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }

  float eRad = (uRenderMode == 0) ? 1.35 : (1.05 + 0.55 * uInkWeight);
  vec2 ox = vec2(texel.x * eRad, 0.0);
  vec2 oy = vec2(0.0, texel.y * eRad);

  float dL = sampleDepthEnc(uv - ox), dR = sampleDepthEnc(uv + ox);
  float dD = sampleDepthEnc(uv - oy), dU = sampleDepthEnc(uv + oy);
  vec3 nL = texture2D(uNormTex, uv - ox).rgb * 2.0 - 1.0;
  vec3 nR = texture2D(uNormTex, uv + ox).rgb * 2.0 - 1.0;
  vec3 nD = texture2D(uNormTex, uv - oy).rgb * 2.0 - 1.0;
  vec3 nU = texture2D(uNormTex, uv + oy).rgb * 2.0 - 1.0;

  float depthEdge = abs((dL + dR) - 2.0 * depth) + abs((dD + dU) - 2.0 * depth);
  float normEdge = length(nR - nL) + length(nU - nD);

  // ==================== MODE 0B: CINEMATIC PBR REALISM (BOARDING / FLOOR 5 / CASCADE) ====================
  if (uRenderMode == 0) {
    float creviceAO = 1.0 - clamp(depthEdge * 4.4 + normEdge * 0.24, 0.0, 0.46);
    vec3 col = max(rawCol, vec3(0.0));
    col = pow(col, vec3(1.68)) * (depth > 0.002 ? creviceAO : 1.0);
    vec3 gradeCold = vec3(0.76, 0.86, 0.98);
    vec3 gradeHell = vec3(1.06, 0.84, 0.76);
    vec3 gradeBio  = vec3(0.96, 0.62, 0.86);
    vec3 grade = mix(mix(gradeCold, gradeHell, smoothstep(0.08, 0.62, uHellBlend)), gradeBio, smoothstep(0.45, 0.95, uMorph));
    col *= grade;

    vec3 bloomH = vec3(0.0);
    float wSum = 0.0;
    for (int k = -6; k <= 6; k++) {
      if (k == 0) continue;
      float fk = float(k);
      float w = exp(-(fk * fk) / 14.0);
      vec2 suv = clamp(uv + vec2(texel.x * fk * 4.5, 0.0), vec2(0.002), vec2(0.998));
      vec3 s = texture2D(uColorTex, suv).rgb;
      float lumS = dot(s, vec3(0.299, 0.587, 0.114));
      bloomH += max(s - vec3(0.78), vec3(0.0)) * smoothstep(0.72, 1.25, lumS) * w;
      wSum += w;
    }
    bloomH /= max(0.001, wSum);

    vec3 bloomV = vec3(0.0);
    for (int k = -2; k <= 2; k++) {
      if (k == 0) continue;
      float fk = float(k);
      vec2 suv = clamp(uv + vec2(0.0, texel.y * fk * 4.2), vec2(0.002), vec2(0.998));
      vec3 s = texture2D(uColorTex, suv).rgb;
      bloomV += max(s - vec3(0.80), vec3(0.0)) * 0.25;
    }
    float bloomGain = 0.75 + clamp(uBloom, 0.0, 2.0) * (0.45 + 0.18 * hb);
    col += (bloomH * 1.35 + bloomV * 0.72) * bloomGain;

    float fogAmt = (depth > 0.002) ? (1.0 - smoothstep(0.025, 0.26 * uFogAmt + 0.04, depth)) : 0.0;
    vec3 fogCold = vec3(0.032, 0.048, 0.072);
    vec3 fogHell = vec3(0.110, 0.032, 0.024);
    vec3 fogBio  = vec3(0.085, 0.014, 0.095);
    vec3 fogCol = mix(mix(fogCold, fogHell, smoothstep(0.08, 0.62, uHellBlend)), fogBio, smoothstep(0.45, 0.95, uMorph));
    col = mix(col, fogCol, fogAmt * 0.62);

    col *= 1.05;
    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

    float vigPbr = 1.0 - dot(centered * vec2(0.48, 0.64), centered * vec2(0.48, 0.64)) * (0.36 + uHellBlend * 0.14 + hb * 0.10 * uMorph);
    col *= clamp(vigPbr, 0.50, 1.02);
    float bioStr = smoothstep(0.45, 0.95, uMorph);
    if (bioStr > 0.05) {
      float rimPulse = smoothstep(0.55, 1.25, radDist) * hb * 0.22 * bioStr;
      col += vec3(0.48, 0.05, 0.24) * rimPulse;
    }
    col += vec3(0.18, 0.78, 0.58) * smoothstep(0.32, 1.18, radDist) * uSeamFlash * 0.34;
    col = mix(col, vec3(0.95, 0.22, 0.18), uHitFlash * 0.38);
    col = mix(col, vec3(0.03, 0.05, 0.08), uTransition);
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }

  // ==================== MODE 1: SKETCHBOOK INK (PRESERVED!) ====================
  vec3 inkRaw = (uCarvedHdr > 0.5) ? (max(rawCol, vec3(0.0)) * 1.45 / (vec3(1.0) + max(rawCol, vec3(0.0)) * 1.15)) : rawCol;
  float accentE115 = smoothstep(0.16, 0.48, inkRaw.g - max(inkRaw.r, inkRaw.b * 0.85));
  float accentHell = smoothstep(0.26, 0.62, inkRaw.r - max(inkRaw.g * 1.15, inkRaw.b * 1.2));
  float accentBio  = smoothstep(0.18, 0.58, (inkRaw.r + inkRaw.b) * 0.55 - inkRaw.g * 0.72);

  vec3 srgbCol = pow(max(inkRaw, vec3(0.0)), vec3(1.0 / 2.2));
  float lum = clamp(dot(srgbCol, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);

  vec2 ghostOff = (vec2(hash12(vec2(boilSeed, 1.3)), hash12(vec2(boilSeed, 5.7))) - 0.5) * 3.2 * uWobble * texel;
  float dGhost = abs((sampleDepthEnc(uv + ghostOff) + sampleDepthEnc(uv - ghostOff)) - 2.0 * depth);

  float edge = smoothstep(0.008, 0.042, depthEdge * 4.2)
             + smoothstep(0.24, 0.80, normEdge) * 0.94
             + smoothstep(0.015, 0.055, dGhost * 3.0) * 0.30;
  edge = clamp(edge * uInkWeight, 0.0, 1.0);

  float fogFade = 1.0 - smoothstep(0.032, 0.28 * uFogAmt + 0.05, depth);
  if (depth < 0.002) fogFade = 0.0;
  float shaded = mix(lum, 0.94, fogFade * 0.74);
  edge *= mix(1.0, 0.34, fogFade);

  float freq = 0.145 * uHatchDensity;
  float h1 = pencilHatch(px,  0.72, freq, boilSeed);
  float h2 = pencilHatch(px, -0.78, freq * 1.08, boilSeed + 17.0);
  float h3 = pencilHatch(px,  0.08, freq * 1.25, boilSeed + 33.0);
  float h4 = pencilHatch(px,  1.52, freq * 1.45, boilSeed + 51.0);

  // Undulating psychedelic topographic contour ripples that overtake straight crosshatching on deep strata!
  float topoLine = 0.0;
  if (uTopo > 0.01 && depth > 0.002) {
    float flowN = noise2(vUv * 5.2 + vec2(uTime * 0.18, -uTime * 0.24));
    float field = lum * (14.0 + 4.5 * uTopo) + flowN * 2.8 + radDist * 3.2 - uTime * (1.55 + 0.45 * hb);
    float contour = abs(fract(field) - 0.5) * 2.0;
    topoLine = (1.0 - smoothstep(0.05, 0.22, contour)) * clamp(uTopo * 0.62, 0.0, 1.0) * (1.0 - fogFade * 0.7);
  }

  float ink = 1.0;
  if (depth > 0.002) {
    float hatchMix = clamp(1.0 - uTopo * 0.36, 0.38, 1.0);
    if (shaded < 0.74) ink = min(ink, mix(1.0, h1, smoothstep(0.74, 0.52, shaded) * 0.60 * hatchMix));
    if (shaded < 0.52) ink = min(ink, mix(1.0, h2, smoothstep(0.52, 0.33, shaded) * 0.74 * hatchMix));
    if (shaded < 0.34) ink = min(ink, mix(1.0, h3, smoothstep(0.34, 0.17, shaded) * 0.82 * hatchMix));
    if (shaded < 0.18) ink = min(ink, mix(1.0, h4, smoothstep(0.18, 0.04, shaded) * 0.90 * hatchMix));
    ink *= mix(0.40, 1.0, smoothstep(0.02, 0.78, shaded));
    ink = min(ink, 1.0 - topoLine * 0.58);
  } else {
    float skyHatch = pencilHatch(px, 0.24, freq * 0.45, boilSeed * 0.5);
    float wisp = smoothstep(0.45, 0.88, noise2(px * 0.008 + vec2(uTime * 0.04, 0.0)));
    ink = mix(0.86, 1.0, shaded) * mix(1.0, mix(0.92, 1.0, skyHatch), wisp * 0.55);
  }
  ink = min(ink, 1.0 - edge * 0.95);

  float paperTooth = (noise2(px * 0.75 + boilSeed * 0.25) - 0.5) * 0.08 + (noise2(px * 0.09) - 0.5) * 0.05;
  float vig = 1.0 - dot(centered * vec2(0.55, 0.72), centered * vec2(0.55, 0.72)) * (0.42 + uHellBlend * 0.20 + hb * 0.12 * uMorph);

  // Palette 1: Warm Vellum & Graphite (Floor 1 Sharp Industrial)
  vec3 vellumPaper = vec3(0.925, 0.898, 0.832) + paperTooth;
  vec3 graphiteInk = vec3(0.082, 0.080, 0.090);
  vec3 vellumCol = mix(graphiteInk, vellumPaper, clamp(ink, 0.0, 1.0));

  // Palette 2: Diablo Brimstone & Bone Chalk (Floors 2-3 Excavation / Ossuary)
  vec3 abyssPaper = vec3(0.145, 0.105, 0.098) + paperTooth * 0.55;
  vec3 boneChalk  = vec3(0.88, 0.78, 0.68);
  vec3 diabloCol  = mix(abyssPaper, boneChalk, pow(clamp(ink, 0.0, 1.0), 1.15) * 0.72);
  diabloCol = mix(diabloCol, vec3(0.035, 0.024, 0.028), edge * 0.86);

  // Palette 3: Obsidian Chalk (Manual High-Contrast Noir)
  vec3 darkPaper = vec3(0.066, 0.070, 0.082) + paperTooth * 0.45;
  vec3 chalk = vec3(0.89, 0.87, 0.81);
  vec3 obsidianCol = mix(darkPaper, chalk, pow(1.0 - clamp(ink, 0.0, 1.0), 0.82));

  // Palette 4: Bio-Ultraviolet Living Alien Organism (Floors 4-5 Vascular & Living Core!)
  vec3 bioVoid   = vec3(0.052, 0.022, 0.082) + paperTooth * 0.35;
  vec3 bioFlesh  = mix(vec3(0.76, 0.18, 0.44), vec3(0.96, 0.46, 0.68), shaded);
  vec3 bioBase   = mix(bioVoid, bioFlesh, pow(clamp(ink, 0.0, 1.0), 1.05) * 0.76);
  // Blend actual procedural Voronoi cellular color directly into the deep organism tissue
  bioBase = mix(bioBase, srgbCol * 1.12, 0.42);
  vec3 bioEdgeGlow = mix(vec3(0.14, 0.96, 0.76), vec3(1.0, 0.22, 0.62), 0.5 + 0.5 * sin(vUv.y * 6.0 - uTime * 2.2));
  vec3 bioCol = mix(bioBase, vec3(0.025, 0.010, 0.042), edge * 0.78);
  bioCol += bioEdgeGlow * (topoLine * 0.42 + edge * 0.24 * (0.65 + 0.35 * hb));

  vec3 col;
  float hellStrength = (uMedium == 0) ? uHellBlend : ((uMedium == 3 || uMedium == 4) ? 1.0 : 0.0);
  float bioStrength  = (uMedium == 0) ? smoothstep(0.48, 0.95, uMorph) : ((uMedium == 4) ? 1.0 : 0.0);
  if (uMedium == 0) {
    vec3 midCol = mix(vellumCol, diabloCol, smoothstep(0.08, 0.62, uHellBlend));
    col = mix(midCol, bioCol, bioStrength);
  } else if (uMedium == 1) {
    col = vellumCol;
  } else if (uMedium == 2) {
    col = obsidianCol;
  } else if (uMedium == 3) {
    col = diabloCol;
  } else {
    col = bioCol;
  }

  // Subtle glowing topographic ink tint on Floors 2-3 before full Bio-UV takeover
  if (uTopo > 0.05 && bioStrength < 0.95) {
    vec3 topoTint = mix(vec3(0.95, 0.42, 0.18), vec3(0.20, 0.96, 0.78), bioStrength);
    col += topoTint * topoLine * 0.22 * (1.0 - bioStrength);
  }

  // 8-tap Bioluminescent Bloom around emissive veins, eyes, crystals, magma, and portals!
  if (uBloom > 0.12) {
    vec3 bloomAcc = vec3(0.0);
    float bRad = (2.6 + 2.2 * clamp(uBloom, 0.0, 2.0));
    vec2 bOff = texel * bRad;
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2( bOff.x, 0.0), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2(-bOff.x, 0.0), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2(0.0,  bOff.y), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2(0.0, -bOff.y), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    vec2 bDiag = bOff * 1.45;
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2( bDiag.x,  bDiag.y), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2(-bDiag.x,  bDiag.y), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2( bDiag.x, -bDiag.y), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2(-bDiag.x, -bDiag.y), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    col += (bloomAcc * 0.125) * uBloom * (0.42 + 0.24 * hb);
  }

  vec3 e115Glow = mix(vec3(0.18, 0.92, 0.62), vec3(0.72, 0.98, 0.88), 0.35);
  col = mix(col, e115Glow, clamp(accentE115 * 0.86, 0.0, 0.92));

  float emberCore = smoothstep(0.45, 0.95, rawCol.r + rawCol.g * 0.5);
  vec3 hellfireCol = mix(vec3(0.92, 0.16, 0.05), vec3(1.0, 0.78, 0.24), emberCore * 0.62);
  col = mix(col, hellfireCol, clamp(accentHell * (0.82 + 0.16 * hellStrength), 0.0, 0.96));
  col += vec3(0.65, 0.12, 0.04) * accentHell * edge * 0.35;

  // Magenta-ultraviolet nerve & eyeball iris accent boost on Floors 4-5
  if (bioStrength > 0.05) {
    vec3 bioAccent = mix(vec3(0.95, 0.16, 0.58), vec3(0.24, 1.0, 0.82), 0.5 + 0.5 * sin(uTime * 2.6 + radDist * 4.0));
    col = mix(col, bioAccent, clamp(accentBio * 0.68 * bioStrength, 0.0, 0.78));
  }

  col *= clamp(vig, 0.44, 1.04);
  // Subtle arterial heartbeat rim pulse on deep strata
  if (bioStrength > 0.05) {
    float rimPulse = smoothstep(0.55, 1.25, radDist) * hb * 0.24 * bioStrength;
    col += vec3(0.48, 0.05, 0.24) * rimPulse;
  }
  col += vec3(0.24, 0.85, 0.62) * smoothstep(0.32, 1.18, radDist) * uSeamFlash * 0.36;
  col = mix(col, vec3(0.95, 0.22, 0.18), uHitFlash * 0.42);
  col = mix(col, (hellStrength > 0.5 || bioStrength > 0.5 || uMedium == 2 ? vec3(0.03) : vec3(0.96, 0.94, 0.89)), uTransition);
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

/** 100% Procedural Vector Non-Human Alien Symbols along the edges of the S-4 Transparent Arches */
function drawAlienEdgeGlyph(ctx, x, y, angleRad, size, variant, bf, seed) {
  const jx = (seededRand(bf * 13.7 + seed) - 0.5) * 0.9;
  const jy = (seededRand(bf * 29.3 + seed) - 0.5) * 0.9;
  ctx.save();
  ctx.translate(x + jx, y + jy);
  ctx.rotate(angleRad);
  const s = size;
  ctx.beginPath();
  switch (variant % 8) {
    case 0:
      ctx.arc(0, -s * 0.15, s * 0.52, Math.PI * 0.15, Math.PI * 0.85);
      ctx.moveTo(0, -s * 0.72); ctx.lineTo(0, s * 0.65);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -s * 0.32, s * 0.13, 0, Math.PI * 2); ctx.fill();
      break;
    case 1:
      ctx.moveTo(-s * 0.38, -s * 0.68); ctx.lineTo(-s * 0.38, -s * 0.05);
      ctx.quadraticCurveTo(0, s * 0.25, s * 0.38, -s * 0.05); ctx.lineTo(s * 0.38, -s * 0.68);
      ctx.moveTo(0, s * 0.12); ctx.lineTo(0, s * 0.72);
      ctx.moveTo(-s * 0.42, s * 0.42); ctx.lineTo(s * 0.42, s * 0.42);
      ctx.stroke();
      break;
    case 2:
      ctx.arc(0, 0, s * 0.56, -0.4, Math.PI * 1.25);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.26, Math.PI * 0.5, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 0.52, -s * 0.34, s * 0.11, 0, Math.PI * 2); ctx.fill();
      break;
    case 3:
      ctx.moveTo(-s * 0.48, -s * 0.52); ctx.lineTo(0, s * 0.18); ctx.lineTo(s * 0.48, -s * 0.52);
      ctx.moveTo(-s * 0.30, -s * 0.05); ctx.lineTo(0, s * 0.58); ctx.lineTo(s * 0.30, -s * 0.05);
      ctx.moveTo(-s * 0.44, -s * 0.68); ctx.lineTo(s * 0.44, -s * 0.68);
      ctx.stroke();
      break;
    case 4:
      ctx.arc(-s * 0.24, 0, s * 0.45, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 0.24, 0, s * 0.45, Math.PI * 0.58, Math.PI * 1.42); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 0.48, s * 0.55); ctx.lineTo(s * 0.48, -s * 0.55); ctx.stroke();
      break;
    case 5:
      ctx.moveTo(-s * 0.35, -s * 0.66); ctx.lineTo(-s * 0.35, s * 0.48);
      ctx.quadraticCurveTo(-s * 0.35, s * 0.72, s * 0.26, s * 0.52);
      ctx.moveTo(-s * 0.35, -s * 0.12); ctx.lineTo(s * 0.32, -s * 0.44);
      ctx.stroke();
      for (const dy of [-0.45, 0.0, 0.45]) {
        ctx.beginPath(); ctx.arc(s * 0.44, dy * s, s * 0.09, 0, Math.PI * 2); ctx.fill();
      }
      break;
    case 6:
      ctx.moveTo(0, -s * 0.68); ctx.lineTo(s * 0.48, 0); ctx.lineTo(0, s * 0.68); ctx.lineTo(-s * 0.48, 0); ctx.closePath();
      ctx.moveTo(-s * 0.62, 0); ctx.lineTo(s * 0.62, 0);
      ctx.stroke();
      break;
    default:
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * s * 0.34, Math.sin(a) * s * 0.34, s * 0.22, a - 1.0, a + 1.0);
        ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 0, s * 0.11, 0, Math.PI * 2); ctx.fill();
      break;
  }
  ctx.restore();
}

/** Distance from point P to segment AB for continuous fast-projectile hit checks (prevents tunneling!) */
function distPointToSegment(p, a, b) {
  const ab = v3.sub(b, a);
  const ap = v3.sub(p, a);
  const lenSq = v3.dot(ab, ab);
  if (lenSq < 1e-6) return v3.len(ap);
  const t = Math.max(0, Math.min(1, v3.dot(ap, ab) / lenSq));
  return v3.len(v3.sub(p, v3.add(a, v3.scale(ab, t))));
}

/**
 * Mount and run the 100% procedural Three.js Area 51 Multi-Floor Tree-Maze, Boss, Resonance Cascade & Credits level.
 */
export function mountArea51Descent({
  aircraftName = 'F-14A TOMCAT',
  pilotCallsign = 'COWBOY',
  startPhase = 'boarding',
  seed = null,
  onComplete = () => {},
  onAbort = () => {}
} = {}) {
  const runSeed = seed !== null ? (Number(seed) >>> 0) : ((Date.now() ^ Math.floor(Math.random() * 99999)) & 0xffff) || 1986;

  const root = document.createElement('div');
  root.id = 'area51Fp3dRoot';
  root.style.cssText = 'position:fixed;inset:0;z-index:9500;background:#141312;color:#e8e1d1;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;user-select:none;overflow:hidden;';

  root.innerHTML = `
    <canvas id="a51GlCanvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair;"></canvas>
    <canvas id="a51HudCanvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;"></canvas>
    <div id="a51TopBar" style="position:fixed;top:10px;left:10px;right:10px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;background:rgba(16,15,14,0.86);border:1px solid rgba(232,225,209,0.24);border-radius:6px;backdrop-filter:blur(8px);z-index:20;">
      <div style="display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:0.12em;font-weight:700;color:#f4eee0;text-transform:uppercase;">
        <span id="a51StatusDot" style="width:8px;height:8px;border-radius:50%;background:#6ee7b7;box-shadow:0 0 10px #6ee7b7;"></span>
        <span id="a51TopTitle">LEVEL 3 // S-4 ABYSS • FLOOR 1/5</span>
        <span style="color:#9a9282;font-weight:500;">${pilotCallsign} • SEED #${runSeed}</span>
        <span id="a51PadBadge" style="display:none;padding:2px 6px;border-radius:4px;background:rgba(16,185,129,0.18);border:1px solid rgba(110,231,183,0.55);color:#6ee7b7;font-size:9.5px;letter-spacing:0.1em;">PAD READY</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
        <button id="a51SkipBtn" style="background:#e8e1d1;color:#141312;border:1px solid #f4eee0;border-radius:4px;padding:5px 10px;font:700 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Skip Boarding [Space]</button>
        <button id="a51CamBtn" style="background:rgba(16,48,42,0.92);color:#6ee7b7;border:1px solid rgba(52,211,153,0.55);border-radius:4px;padding:5px 9px;font:700 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Cam: 1st Person [C]</button>
        <button id="a51RenderBtn" style="background:rgba(16,44,62,0.92);color:#7dd3fc;border:1px solid rgba(56,189,248,0.55);border-radius:4px;padding:5px 9px;font:700 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Style: PBR Realism [V]</button>
        <button id="a51LookBtn" style="background:rgba(34,32,30,0.92);color:#a7f3d0;border:1px solid rgba(110,231,183,0.45);border-radius:4px;padding:5px 9px;font:600 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Look: Tethered</button>
        <button id="a51InvertBtn" style="background:rgba(34,32,30,0.92);color:#d7cfbe;border:1px solid rgba(232,225,209,0.24);border-radius:4px;padding:5px 9px;font:600 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Invert Y: OFF</button>
        <button id="a51FlightBtn" style="background:rgba(34,32,30,0.92);color:#d7cfbe;border:1px solid rgba(232,225,209,0.24);border-radius:4px;padding:5px 9px;font:600 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Flight: 6-DOF Zero-G</button>
        <button id="a51MediumBtn" style="background:rgba(34,32,30,0.92);color:#d7cfbe;border:1px solid rgba(232,225,209,0.24);border-radius:4px;padding:5px 9px;font:600 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Ink: Auto (Stratum)</button>
        <button id="a51OptsBtn" style="background:rgba(44,41,37,0.94);color:#fde68a;border:1px solid rgba(253,230,138,0.45);border-radius:4px;padding:5px 9px;font:700 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Options [O]</button>
        <button id="a51AbortBtn" style="background:rgba(68,24,24,0.88);color:#fecaca;border:1px solid rgba(248,113,113,0.45);border-radius:4px;padding:5px 9px;font:600 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Abort to Hangar</button>
      </div>
    </div>

    <div id="a51OptsDrawer" style="display:none;position:fixed;top:54px;right:10px;width:min(400px,calc(100vw - 20px));max-height:calc(100vh - 76px);overflow-y:auto;background:rgba(16,15,14,0.94);border:1px solid rgba(232,225,209,0.34);border-radius:8px;padding:12px 14px;backdrop-filter:blur(10px);z-index:30;box-shadow:0 16px 40px rgba(0,0,0,0.65);color:#f0e9d8;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;padding-bottom:6px;border-bottom:1px solid rgba(232,225,209,0.18);">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;color:#fde68a;">S-4 FLIGHT &amp; CAMERA OPTIONS</div>
        <button id="a51OptsCloseBtn" style="background:transparent;color:#bdb5a4;border:1px solid rgba(232,225,209,0.22);border-radius:4px;padding:2px 7px;font:700 10px/1.2 ui-monospace,Menlo,monospace;cursor:pointer;">CLOSE [O]</button>
      </div>

      <div style="display:flex;flex-direction:column;gap:9px;font-size:11px;">
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
            <div style="font-weight:700;">Camera View Mode [C]</div>
            <div style="font-size:9.5px;color:#9a9282;">S-4 Arches vs 3rd-Person Saucer</div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">
            <button id="a51OptCamFpBtn" style="padding:4px 5px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;">1st Person</button>
            <button id="a51OptCamChaseBtn" style="padding:4px 5px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;">3P Chase</button>
            <button id="a51OptCamWideBtn" style="padding:4px 5px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;">3P Wide</button>
            <button id="a51OptCamOrbitBtn" style="padding:4px 5px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;">3P Orbit</button>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Chase Distance</div>
            <div id="a51OptChaseDistVal" style="font-size:9.5px;color:#6ee7b7;">7.2m</div>
          </div>
          <input id="a51OptChaseDistRange" type="range" min="4.0" max="14.0" step="0.2" value="7.2" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Chase Vertical Offset</div>
            <div id="a51OptChaseHeightVal" style="font-size:9.5px;color:#6ee7b7;">1.85m</div>
          </div>
          <input id="a51OptChaseHeightRange" type="range" min="0.6" max="4.5" step="0.1" value="1.85" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Camera Spring Stiffness</div>
            <div id="a51OptCamStiffVal" style="font-size:9.5px;color:#6ee7b7;">11.5</div>
          </div>
          <input id="a51OptCamStiffRange" type="range" min="4.0" max="22.0" step="0.5" value="11.5" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Field of View (FOV)</div>
            <div id="a51OptCamFovVal" style="font-size:9.5px;color:#6ee7b7;">74 deg</div>
          </div>
          <input id="a51OptCamFovRange" type="range" min="60" max="100" step="1" value="74" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">3rd-Person Horizon Mode</div>
            <div style="font-size:9.5px;color:#9a9282;">Full 6-DOF roll follow vs level horizon</div>
          </div>
          <button id="a51OptRollLockBtn" style="padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">6-DOF Follow</button>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Dynamic Speed FOV Kick</div>
            <div style="font-size:9.5px;color:#9a9282;">Subtle FOV widen at high thrust speed</div>
          </div>
          <button id="a51OptSpeedFovBtn" style="padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">ON</button>
        </div>

        <div style="border-top:1px solid rgba(232,225,209,0.14);padding-top:7px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Visual Rendering Style</div>
            <div style="font-size:9.5px;color:#9a9282;">Cinematic PBR Realism vs Sketchbook Ink [V]</div>
          </div>
          <div style="display:flex;gap:4px;">
            <button id="a51OptPbrBtn" style="padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">PBR Realism</button>
            <button id="a51OptSketchBtn" style="padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Sketchbook</button>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Mouse Look Mode</div>
            <div style="font-size:9.5px;color:#9a9282;">Tethered virtual stick vs Locked pointer</div>
          </div>
          <div style="display:flex;gap:4px;">
            <button id="a51OptTetherBtn" style="padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Tethered</button>
            <button id="a51OptLockBtn" style="padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Locked</button>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Invert Pitch (Y-Axis)</div>
            <div style="font-size:9.5px;color:#9a9282;">Applies to Mouse &amp; Gamepad Right Stick [I]</div>
          </div>
          <button id="a51OptInvertBtn" style="padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">OFF (FPS)</button>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Look Sensitivity</div>
            <div id="a51OptSensVal" style="font-size:9.5px;color:#6ee7b7;">1.00x</div>
          </div>
          <input id="a51OptSensRange" type="range" min="0.4" max="2.0" step="0.05" value="1.0" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Roll Stabilization</div>
            <div style="font-size:9.5px;color:#9a9282;">True 360° Zero-G vs gentle horizon leveling</div>
          </div>
          <button id="a51OptAutoLvlBtn" style="padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">6-DOF Zero-G</button>
        </div>

        <div style="border-top:1px solid rgba(232,225,209,0.16);padding-top:8px;display:flex;flex-direction:column;gap:7px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div style="font-size:10px;font-weight:700;letter-spacing:0.12em;color:#fde68a;">3D SPATIAL AUDIO &amp; ADAPTIVE SCORE</div>
            <button id="a51OptHrtfBtn" style="padding:3px 9px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;">3D HRTF</button>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div>
              <div style="font-weight:700;">Master Volume</div>
              <div id="a51OptAudioMasterVal" style="font-size:9.5px;color:#6ee7b7;">85%</div>
            </div>
            <input id="a51OptAudioMasterRange" type="range" min="0" max="1" step="0.05" value="0.85" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div>
              <div style="font-weight:700;">Weapons, Propulsion &amp; SFX</div>
              <div id="a51OptAudioSfxVal" style="font-size:9.5px;color:#6ee7b7;">90%</div>
            </div>
            <input id="a51OptAudioSfxRange" type="range" min="0" max="1" step="0.05" value="0.90" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div>
              <div style="font-weight:700;">Stratum Ambience &amp; Reverb</div>
              <div id="a51OptAudioAmbVal" style="font-size:9.5px;color:#6ee7b7;">78%</div>
            </div>
            <input id="a51OptAudioAmbRange" type="range" min="0" max="1" step="0.05" value="0.78" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div>
              <div style="font-weight:700;">Adaptive Score (Descent to Cathedral)</div>
              <div id="a51OptAudioMusicVal" style="font-size:9.5px;color:#6ee7b7;">65%</div>
            </div>
            <input id="a51OptAudioMusicRange" type="range" min="0" max="1" step="0.05" value="0.65" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
          </div>
        </div>

        <div style="margin-top:4px;padding-top:8px;border-top:1px solid rgba(232,225,209,0.16);font-size:10px;line-height:1.5;color:#bdb5a4;">
          <div id="a51OptPadStatus" style="color:#6ee7b7;font-weight:700;margin-bottom:3px;">GAMEPAD: Plug in or press any button to activate</div>
          <div><strong style="color:#f0e9d8;">Camera:</strong> [C] Cycle 1st/3rd Person | Orbit Drag in 3P Orbit</div>
          <div><strong style="color:#f0e9d8;">Weapons:</strong> 1-4 or Scroll (Nano-Chunk Switch) | Hold LMB Auto-Fire</div>
          <div><strong style="color:#f0e9d8;">Gamepad 6-DOF:</strong> L-Stick Move | R-Stick Aim | LB/RB Roll | RT/LT Fire</div>
        </div>
      </div>
    </div>

    <div id="a51BottomBar" style="position:fixed;bottom:10px;left:10px;right:10px;display:flex;align-items:flex-end;justify-content:space-between;pointer-events:none;z-index:15;gap:12px;">
      <div style="background:rgba(16,15,14,0.84);border:1px solid rgba(232,225,209,0.22);border-radius:5px;padding:8px 12px;max-width:min(410px,34vw);backdrop-filter:blur(6px);">
        <div id="a51SectorLbl" style="font-size:10px;letter-spacing:0.15em;color:#6ee7b7;text-transform:uppercase;margin-bottom:2px;">GROOM DRY LAKE // HANGAR 18 APPROACH</div>
        <div id="a51Narrative" style="font-size:11px;line-height:1.4;color:#f0e9d8;">Touchdown complete. Stepping out of ${aircraftName} to board the S-4 Lenticular gravity craft.</div>
      </div>
      <div id="a51ControlsHint" style="background:rgba(16,15,14,0.80);border:1px solid rgba(232,225,209,0.18);border-radius:5px;padding:6px 10px;font-size:10px;line-height:1.48;color:#bdb5a4;text-align:right;backdrop-filter:blur(6px);">
        <div>1-4 Weapons | Hold LMB Fire | W/S/A/D/Q/E 6-DOF | [C] Cam | [V] Style</div>
        <div>Look: Tethered Virtual Stick | I Invert Y | O Options</div>
      </div>
    </div>
  `;
  document.body.appendChild(root);

  const glCanvas = root.querySelector('#a51GlCanvas');
  const hudCanvas = root.querySelector('#a51HudCanvas');
  const hctx = hudCanvas.getContext('2d');

  // ==================== THREE.JS RENDERER & 100% PROCEDURAL SCENES ====================
  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.autoClear = true;

  const camera = new THREE.PerspectiveCamera(74, window.innerWidth / Math.max(1, window.innerHeight), 0.25, 360);
  const normalMat = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });
  const mats = createProceduralMaterials();
  const chinRig = createChinWeaponRig();
  const saucerRig = createS4SaucerModel({ environment: 'cheyenne' });
  saucerRig.root.visible = false;
  const elecSys = createElectricitySystem(960);

  const boardingRig = buildBoardingScene(mats);
  const cascadeRig = buildCascadeChamberScene(mats);
  const walkRig = buildWalkScene(mats);
  let floorRig = null;
  let greebleRig = null;
  let atmoFxRig = null;

  const useHdrRt = renderer.capabilities.isWebGL2
    && (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'));
  const hdrTexType = useHdrRt ? THREE.HalfFloatType : THREE.UnsignedByteType;

  let colorRT = null;
  let normalRT = null;
  let portalRT = null;
  let ssrRT = null;
  let bloomH1 = null;
  let bloomH2 = null;
  let bloomQ1 = null;
  let bloomQ2 = null;
  const portalCamera = camera.clone();
  const portalFrustum = new THREE.Frustum();
  const portalProjMat = new THREE.Matrix4();
  const portalSphere = new THREE.Sphere();
  let viewW = 1;
  let viewH = 1;

  const postUniforms = {
    uColorTex: { value: null },
    uNormTex: { value: null },
    uDepthTex: { value: null },
    uSsrTex: { value: null },
    uBloomHalf: { value: null },
    uBloomQuarter: { value: null },
    uRes: { value: new THREE.Vector2(1280, 720) },
    uTime: { value: 0 },
    uNear: { value: camera.near },
    uFar: { value: camera.far },
    uRenderMode: { value: 0 }, // 0 = Cinematic PBR Realism (Default!), 1 = Sketchbook Ink
    uMedium: { value: 0 },
    uHellBlend: { value: 0.0 },
    uMorph: { value: 0.0 },
    uTopo: { value: 0.0 },
    uChroma: { value: 0.0 },
    uTrip: { value: 0.0 },
    uBloom: { value: 0.22 },
    uBoilHz: { value: 12.0 },
    uHatchDensity: { value: 0.95 },
    uInkWeight: { value: 1.15 },
    uWobble: { value: 1.05 },
    uFogAmt: { value: 0.78 },
    uTransition: { value: 0.85 },
    uHitFlash: { value: 0.0 },
    uSeamFlash: { value: 0.0 },
    uCarvedHdr: { value: 0.0 },
    uSsrOn: { value: 0.0 }
  };

  const fsqGeo = new THREE.PlaneGeometry(2, 2);
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const postScene = new THREE.Scene();
  const postMat = new THREE.ShaderMaterial({
    vertexShader: POST_VS,
    fragmentShader: POST_FS,
    uniforms: postUniforms,
    depthTest: false,
    depthWrite: false
  });
  postScene.add(new THREE.Mesh(fsqGeo, postMat));

  const ssrUniforms = {
    uSceneTex: { value: null },
    uNormTex: { value: null },
    uDepthTex: { value: null },
    uProj: { value: new THREE.Matrix4() },
    uInvProj: { value: new THREE.Matrix4() },
    uInvRes: { value: new THREE.Vector2(1 / 1280, 1 / 720) }
  };
  const ssrScene = new THREE.Scene();
  ssrScene.add(new THREE.Mesh(fsqGeo, new THREE.ShaderMaterial({
    vertexShader: POST_VS,
    fragmentShader: CARVED_SSR_FS,
    uniforms: ssrUniforms,
    depthTest: false,
    depthWrite: false
  })));

  const brightUniforms = { uTex: { value: null } };
  const brightScene = new THREE.Scene();
  brightScene.add(new THREE.Mesh(fsqGeo, new THREE.ShaderMaterial({
    vertexShader: POST_VS,
    fragmentShader: CARVED_BRIGHT_FS,
    uniforms: brightUniforms,
    depthTest: false,
    depthWrite: false
  })));

  const blurUniforms = { uTex: { value: null }, uDir: { value: new THREE.Vector2(1, 0) } };
  const blurScene = new THREE.Scene();
  blurScene.add(new THREE.Mesh(fsqGeo, new THREE.ShaderMaterial({
    vertexShader: POST_VS,
    fragmentShader: CARVED_BLUR_FS,
    uniforms: blurUniforms,
    depthTest: false,
    depthWrite: false
  })));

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
    portalCamera.aspect = camera.aspect;
    portalCamera.updateProjectionMatrix();

    if (colorRT) colorRT.dispose();
    if (normalRT) normalRT.dispose();
    if (portalRT) portalRT.dispose();
    if (ssrRT) ssrRT.dispose();
    if (bloomH1) bloomH1.dispose();
    if (bloomH2) bloomH2.dispose();
    if (bloomQ1) bloomQ1.dispose();
    if (bloomQ2) bloomQ2.dispose();

    const depthTexture = new THREE.DepthTexture(viewW, viewH, THREE.UnsignedIntType);
    colorRT = new THREE.WebGLRenderTarget(viewW, viewH, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      type: hdrTexType,
      depthBuffer: true,
      depthTexture
    });
    normalRT = new THREE.WebGLRenderTarget(viewW, viewH, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true
    });
    const hw = Math.max(2, viewW >> 1), hh = Math.max(2, viewH >> 1);
    const qw = Math.max(2, viewW >> 2), qh = Math.max(2, viewH >> 2);
    portalRT = new THREE.WebGLRenderTarget(hw, hh, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      type: hdrTexType,
      depthBuffer: true
    });
    const mkHdrRt = (rw, rh) => new THREE.WebGLRenderTarget(rw, rh, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      type: hdrTexType,
      depthBuffer: false
    });
    ssrRT = mkHdrRt(hw, hh);
    bloomH1 = mkHdrRt(hw, hh);
    bloomH2 = mkHdrRt(hw, hh);
    bloomQ1 = mkHdrRt(qw, qh);
    bloomQ2 = mkHdrRt(qw, qh);

    postUniforms.uColorTex.value = colorRT.texture;
    postUniforms.uNormTex.value = normalRT.texture;
    postUniforms.uDepthTex.value = colorRT.depthTexture;
    postUniforms.uSsrTex.value = ssrRT.texture;
    postUniforms.uBloomHalf.value = bloomH1.texture;
    postUniforms.uBloomQuarter.value = bloomQ1.texture;
    postUniforms.uRes.value.set(viewW, viewH);

    ssrUniforms.uSceneTex.value = colorRT.texture;
    ssrUniforms.uNormTex.value = normalRT.texture;
    ssrUniforms.uDepthTex.value = colorRT.depthTexture;
    ssrUniforms.uInvRes.value.set(1 / viewW, 1 / viewH);
  }
  resize();

  // ==================== STATE & PERSISTENT FLIGHT + AUDIO PREFERENCES ====================
  const savedPrefs = loadArea51Controls();
  const audio = createArea51AudioDsp({
    master: savedPrefs.audioMaster,
    sfx: savedPrefs.audioSfx,
    ambience: savedPrefs.audioAmbience,
    music: savedPrefs.audioMusic,
    hrtf: savedPrefs.audioHrtf
  });
  function initAudio() {
    if (audio.ensureAudio()) {
      audio.setStratum(state.currentFloor || 1, state.phase || 'mine');
    }
  }

  const state = {
    phase: startPhase, // 'boarding' | 'mine' | 'cascade' | 'cutscene' | 'credits'
    runSeed,
    currentFloor: 1,
    floorsCleared: 0,
    maze: null,
    anomalyState: createAnomalyRuntimeState(null),
    radarTrail: [],
    time: 0,
    boardingTime: 0,
    shutterOpen: 0,
    s4Hover: 0,
    canopySeal: 0,
    archClear: 1.0,
    archShimmer: 0.0,
    hellBlend: 0.0,
    morph: 0.0,
    combatHeat: 0.0,
    shaderFx: { peristalsis: 0.0, warp: 0.0, eyes: 0.0, nerves: 0.04, topo: 0.0, chroma: 0.0, trip: 0.0, bloom: 0.22 },
    lastBeatIdx: -1,
    lastBeatDub: -1,
    paused: false,

    renderMode: 0, // 0 = Cinematic PBR Realism (Default), 1 = Sketchbook Ink
    medium: savedPrefs.medium,
    autoLevel: savedPrefs.autoLevel,
    lookMode: savedPrefs.lookMode,
    invertY: savedPrefs.invertY,
    sensitivity: savedPrefs.sensitivity,
    cameraMode: savedPrefs.cameraMode || CAMERA_MODES.FIRST_PERSON,
    chaseDist: savedPrefs.chaseDist ?? 7.2,
    chaseHeight: savedPrefs.chaseHeight ?? 1.85,
    camStiffness: savedPrefs.camStiffness ?? 11.5,
    camFov: savedPrefs.camFov ?? 74,
    camRollLock: Boolean(savedPrefs.camRollLock),
    speedFovKick: savedPrefs.speedFovKick !== false,
    audioMaster: savedPrefs.audioMaster ?? 0.85,
    audioSfx: savedPrefs.audioSfx ?? 0.90,
    audioAmbience: savedPrefs.audioAmbience ?? 0.78,
    audioMusic: savedPrefs.audioMusic ?? 0.65,
    audioHrtf: savedPrefs.audioHrtf !== false,
    optionsOpen: false,

    pos: [0, 2.3, 14.0],
    vel: [0, 0, 0],
    basis: createBasis([0, 0, -1], [0, 1, 0]),
    angVel: [0, 0, 0],
    camState: createCameraState([0, 2.3, 14.0], createBasis([0, 0, -1], [0, 1, 0])),
    camFrame: null,
    aimPoint: [0, 2.3, -46.0],
    aimHitKind: 'horizon',
    lastFlight: { thrust: 0, strafe: 0, vert: 0, yawRate: 0, pitchRate: 0, speed: 0, boost: 0, damageHeat: 0 },
    orbitDrag: { active: false, lastX: 0, lastY: 0, dYaw: 0, dPitch: 0, dZoom: 0 },

    shield: S4_SPORT_BASELINE.maxShield,
    flux: S4_SPORT_BASELINE.maxFlux,
    orbs: S4_SPORT_BASELINE.startingOrbs,
    score: 0,
    dronesDestroyed: 0,
    bossDefeated: false,
    weapon: 'lance', // 'lance' | 'arc' | 'prism' | 'orb'
    recoil: 0,
    recoilL: 0,
    recoilR: 0,
    arcActiveT: 0,
    arcTargetPos: null,
    hitFlash: 0,
    screenShake: 0,
    gunSide: 1,
    fireCooldown: 0,
    orbCooldown: 0,
    wallArcs: [],

    sealHp: 0,
    sealMaxHp: 0,
    sealAlive: true,
    portalUnlocked: false,
    flarePos: [0, -999, 0],
    flareAge: 99,

    drones: [],
    pickups: [],
    boss: null,
    bolts: [],

    // Phase 2: Half-Life 1 Test Cart Walking Engine & Resonance Cascade state
    walkPos: [0, 2.2, 13.5],
    walkYaw: 0,
    walkPitch: 0.02,
    walkBob: 0,
    lastStepSign: 1,
    cartZ: 5.5,           // Starts at +5.5, push forward into Containment Beam at -5.2!
    cascadeTriggered: false,
    cascadeTimer: 0,
    portalScale: 1.0,
    lastCartClickZ: 5.5,

    // Phase 3 & 4: Procedural Cutscenes & Rolling Credits
    cutsceneIdx: 0,       // 0 = Vault 18 Inverted CVN-65, 1 = Hangar 18 Dawn Seal, 2 = Eyes-Only Debrief
    cutsceneT: 0,
    creditsScroll: 0,

    keys: {},
    pointerLocked: false,
    mouseX: 0,
    mouseY: 0,
    mouseActive: false,
    mouseDownLeft: false,

    gamepadConnected: false,
    gamepadId: '',
    prevPadBtns: {
      confirm: false,
      fireOrb: false,
      flare: false,
      cycleMedium: false,
      toggleAutoLevel: false,
      toggleInvertY: false,
      toggleOptions: false
    },

    transitionFlash: 0.85,
    statusMsg: '',
    statusTimer: 0,
    destroyed: false
  };

  const topTitleEl = root.querySelector('#a51TopTitle');
  const skipBtn = root.querySelector('#a51SkipBtn');
  const camBtn = root.querySelector('#a51CamBtn');
  const renderBtn = root.querySelector('#a51RenderBtn');
  const optCamFpBtn = root.querySelector('#a51OptCamFpBtn');
  const optCamChaseBtn = root.querySelector('#a51OptCamChaseBtn');
  const optCamWideBtn = root.querySelector('#a51OptCamWideBtn');
  const optCamOrbitBtn = root.querySelector('#a51OptCamOrbitBtn');
  const optChaseDistRange = root.querySelector('#a51OptChaseDistRange');
  const optChaseDistVal = root.querySelector('#a51OptChaseDistVal');
  const optChaseHeightRange = root.querySelector('#a51OptChaseHeightRange');
  const optChaseHeightVal = root.querySelector('#a51OptChaseHeightVal');
  const optCamStiffRange = root.querySelector('#a51OptCamStiffRange');
  const optCamStiffVal = root.querySelector('#a51OptCamStiffVal');
  const optCamFovRange = root.querySelector('#a51OptCamFovRange');
  const optCamFovVal = root.querySelector('#a51OptCamFovVal');
  const optRollLockBtn = root.querySelector('#a51OptRollLockBtn');
  const optSpeedFovBtn = root.querySelector('#a51OptSpeedFovBtn');
  const optPbrBtn = root.querySelector('#a51OptPbrBtn');
  const optSketchBtn = root.querySelector('#a51OptSketchBtn');
  const medBtn = root.querySelector('#a51MediumBtn');
  const flightBtn = root.querySelector('#a51FlightBtn');
  const lookBtn = root.querySelector('#a51LookBtn');
  const invertBtn = root.querySelector('#a51InvertBtn');
  const optsBtn = root.querySelector('#a51OptsBtn');
  const optsDrawer = root.querySelector('#a51OptsDrawer');
  const optsCloseBtn = root.querySelector('#a51OptsCloseBtn');
  const optTetherBtn = root.querySelector('#a51OptTetherBtn');
  const optLockBtn = root.querySelector('#a51OptLockBtn');
  const optInvertBtn = root.querySelector('#a51OptInvertBtn');
  const optSensRange = root.querySelector('#a51OptSensRange');
  const optSensVal = root.querySelector('#a51OptSensVal');
  const optAutoLvlBtn = root.querySelector('#a51OptAutoLvlBtn');
  const optHrtfBtn = root.querySelector('#a51OptHrtfBtn');
  const optAudioMasterRange = root.querySelector('#a51OptAudioMasterRange');
  const optAudioMasterVal = root.querySelector('#a51OptAudioMasterVal');
  const optAudioSfxRange = root.querySelector('#a51OptAudioSfxRange');
  const optAudioSfxVal = root.querySelector('#a51OptAudioSfxVal');
  const optAudioAmbRange = root.querySelector('#a51OptAudioAmbRange');
  const optAudioAmbVal = root.querySelector('#a51OptAudioAmbVal');
  const optAudioMusicRange = root.querySelector('#a51OptAudioMusicRange');
  const optAudioMusicVal = root.querySelector('#a51OptAudioMusicVal');
  const optPadStatus = root.querySelector('#a51OptPadStatus');
  const padBadge = root.querySelector('#a51PadBadge');
  const statusDot = root.querySelector('#a51StatusDot');
  const controlsHintEl = root.querySelector('#a51ControlsHint');
  const bottomBarEl = root.querySelector('#a51BottomBar');
  const abortBtn = root.querySelector('#a51AbortBtn');
  const sectorLbl = root.querySelector('#a51SectorLbl');
  const narrativeEl = root.querySelector('#a51Narrative');

  function getCamPrefs() {
    return {
      cameraMode: state.cameraMode,
      chaseDist: state.chaseDist,
      chaseHeight: state.chaseHeight,
      camStiffness: state.camStiffness,
      camFov: state.camFov,
      camRollLock: state.camRollLock,
      speedFovKick: state.speedFovKick
    };
  }

  function isThirdPersonActive() {
    return state.phase === 'mine' && state.cameraMode !== CAMERA_MODES.FIRST_PERSON;
  }

  function persistPrefs() {
    saveArea51Controls({
      lookMode: state.lookMode,
      invertY: state.invertY,
      sensitivity: state.sensitivity,
      autoLevel: state.autoLevel,
      medium: Math.min(4, state.medium),
      ...getCamPrefs(),
      audioMaster: state.audioMaster,
      audioSfx: state.audioSfx,
      audioAmbience: state.audioAmbience,
      audioMusic: state.audioMusic,
      audioHrtf: state.audioHrtf
    });
  }

  function showStatus(msg, dur = 2.6) {
    state.statusMsg = msg;
    state.statusTimer = dur;
  }

  function syncWeaponMount() {
    if (!floorRig) return;
    if (isThirdPersonActive()) {
      saucerRig.root.visible = true;
      if (saucerRig.root.parent !== floorRig.scene) floorRig.scene.add(saucerRig.root);
      chinRig.setMountMode('third_person', saucerRig.chinMount);
    } else {
      saucerRig.root.visible = false;
      chinRig.setMountMode('first_person', floorRig.scene);
    }
  }

  function getActiveMineSdfFn() {
    if (!state.maze) return null;
    const baseSdfFn = (state.currentFloor === 1 && floorRig && floorRig.carvedRig && floorRig.carvedRig.sdfField)
      ? (_, p) => -floorRig.carvedRig.sdfField.evalFullSDF(p[0], p[1], p[2])
      : evalTreeMazeSDF;
    return (p) => evalNonEuclideanSDF(state.maze, p, state.anomalyState, baseSdfFn);
  }

  function setCameraMode(mode, announce = true) {
    const valid = Object.values(CAMERA_MODES).includes(mode) ? mode : CAMERA_MODES.FIRST_PERSON;
    const wasTp = state.cameraMode !== CAMERA_MODES.FIRST_PERSON;
    state.cameraMode = valid;
    if (!wasTp && valid !== CAMERA_MODES.FIRST_PERSON) {
      state.camState.initialized = false;
      state.camState.orbitYaw = 0.45;
      state.camState.orbitPitch = 0.22;
    }
    syncWeaponMount();
    if (state.phase === 'mine' && floorRig) {
      saucerRig.syncToShip(state.pos, state.basis);
      state.camFrame = stepThirdPersonCamera({
        camState: state.camState,
        shipPos: state.pos,
        shipVel: state.vel,
        shipBasis: state.basis,
        prefs: getCamPrefs(),
        dt: 0.016,
        sdfFn: getActiveMineSdfFn()
      });
    }
    persistPrefs();
    if (announce) {
      const label = CAMERA_MODE_LABELS[valid] || '1st Person';
      showStatus(`CAMERA VIEW: ${label.toUpperCase()}`, 1.8);
    }
    syncHudText();
  }

  function setLookMode(mode, tryLock = true) {
    state.lookMode = mode === 'locked' ? 'locked' : 'tethered';
    persistPrefs();
    if (state.lookMode === 'tethered') {
      if (document.pointerLockElement === glCanvas) document.exitPointerLock?.();
      showStatus('LOOK MODE: TETHERED (VIRTUAL STICK)', 1.8);
    } else {
      state.mouseActive = false;
      if (tryLock && !state.optionsOpen) glCanvas.requestPointerLock?.();
      showStatus('LOOK MODE: LOCKED (POINTER LOCK)', 1.8);
    }
    syncHudText();
  }

  function toggleInvertY() {
    state.invertY = !state.invertY;
    persistPrefs();
    showStatus(state.invertY ? 'PITCH Y-AXIS: INVERTED (FLIGHT STICK)' : 'PITCH Y-AXIS: STANDARD (FPS)', 1.8);
    syncHudText();
  }

  function setOptionsOpen(open) {
    state.optionsOpen = Boolean(open);
    if (optsDrawer) optsDrawer.style.display = state.optionsOpen ? 'block' : 'none';
    if (state.optionsOpen && document.pointerLockElement === glCanvas) document.exitPointerLock?.();
    syncHudText();
  }

  function spawnDebrisBurst(origin, count = 10) {
    if (!floorRig) return;
    let spawned = 0;
    for (const d of floorRig.debrisPool) {
      if (d.life <= 0) {
        d.mesh.position.set(origin[0], origin[1], origin[2]);
        d.mesh.visible = true;
        d.vel = [(Math.random() - 0.5) * 24, (Math.random() - 0.5) * 24, (Math.random() - 0.5) * 24];
        d.life = 1.2 + Math.random() * 0.6;
        spawned++;
        if (spawned >= count) break;
      }
    }
  }

  /** Estimate local maze wall inward normal using central differences on evalNonEuclideanSDF */
  function estimateMazeNormal(pos) {
    if (!state.maze) return [0, 1, 0];
    const eps = 0.28;
    const gx = evalNonEuclideanSDF(state.maze, [pos[0] + eps, pos[1], pos[2]], state.anomalyState, evalTreeMazeSDF)
      - evalNonEuclideanSDF(state.maze, [pos[0] - eps, pos[1], pos[2]], state.anomalyState, evalTreeMazeSDF);
    const gy = evalNonEuclideanSDF(state.maze, [pos[0], pos[1] + eps, pos[2]], state.anomalyState, evalTreeMazeSDF)
      - evalNonEuclideanSDF(state.maze, [pos[0], pos[1] - eps, pos[2]], state.anomalyState, evalTreeMazeSDF);
    const gz = evalNonEuclideanSDF(state.maze, [pos[0], pos[1], pos[2] + eps], state.anomalyState, evalTreeMazeSDF)
      - evalNonEuclideanSDF(state.maze, [pos[0], pos[1], pos[2] - eps], state.anomalyState, evalTreeMazeSDF);
    const len = Math.hypot(gx, gy, gz);
    if (len < 1e-4) return [0, 1, 0];
    return [gx / len, gy / len, gz / len];
  }

  function spawnWallFizzle(pos) {
    const norm = estimateMazeNormal(pos);
    state.wallArcs.push({
      pos: [pos[0] + norm[0] * 0.18, pos[1] + norm[1] * 0.18, pos[2] + norm[2] * 0.18],
      norm,
      age: 0,
      life: 0.48 + Math.random() * 0.14,
      seed: Math.random() * 100
    });
    if (state.wallArcs.length > 14) state.wallArcs.shift();
    if (atmoFxRig) atmoFxRig.triggerImpactDust(pos, norm, 0.95);
    audio.playWallFizzle(pos);
    audio.playRockfallDebris(pos, 0.8);
  }

  function setRenderMode(mode) {
    state.renderMode = mode === 1 ? 1 : 0;
    showStatus(state.renderMode === 0 ? 'RENDER STYLE: CINEMATIC PBR REALISM' : 'RENDER STYLE: SKETCHBOOK INK', 1.8);
    syncHudText();
  }

  function selectWeapon(id, instant = false) {
    if (!AREA51_WEAPONS[id]) return;
    const prev = state.weapon;
    state.weapon = id;
    if (!instant && prev && prev !== id) {
      initAudio();
      chinRig.startMorph(prev, id, 0.28);
      audio.playMorphStart(0.28);
      showStatus(`WEAPON MORPH // [${AREA51_WEAPONS[id].key}] ${AREA51_WEAPONS[id].label}`, 1.5);
    } else if (instant) {
      chinRig.startMorph(id, id, 0.01);
    }
    syncHudText();
  }

  /** Generate & mount a brand-new procedural 3D tree-maze for Floor 1..5 */
  function loadProceduralFloor(floorNum) {
    if (greebleRig) {
      greebleRig.dispose();
      greebleRig = null;
    }
    if (atmoFxRig) {
      atmoFxRig.dispose();
      atmoFxRig = null;
    }
    if (floorRig && floorRig.carvedRig) {
      floorRig.carvedRig.dispose();
    }
    const maze = generateArea51Floor(floorNum, state.runSeed);
    state.currentFloor = maze.floor;
    state.maze = maze;
    state.anomalyState = createAnomalyRuntimeState(maze.anomaly);
    state.radarTrail = [[...maze.startPos]];
    for (const sm of mats.surfaceMaterials) {
      if (sm.uniforms && sm.uniforms.uHorizonBend) sm.uniforms.uHorizonBend.value = 0.0;
    }
    floorRig = buildFloorSceneFromMaze(maze, mats);
    floorRig.scene.add(saucerRig.root);
    floorRig.scene.add(elecSys.group);

    // Mount distance-adaptive Fractal LOD Greebles & Wildcard Atmosphere FX on Stratum I & II!
    if (floorRig.carvedRig && (maze.floor === 1 || maze.floor === 2)) {
      const cr = floorRig.carvedRig;
      greebleRig = buildFractalGreebleRig(cr.graph, cr.sdfField, CARVED_STRATA[maze.floor] || CARVED_STRATA[1], {
        seed: state.runSeed,
        maxDepth: 2
      });
      floorRig.scene.add(greebleRig.group);

      atmoFxRig = createArea51AtmosphereFx({
        graph: cr.graph,
        floorNum: maze.floor,
        fixtures: cr.fixtures,
        anomaly: maze.anomaly,
        sdfField: cr.sdfField,
        seed: state.runSeed
      });
      floorRig.scene.add(atmoFxRig.group);
      if (typeof cr.setFixtureFlickerFn === 'function') {
        cr.setFixtureFlickerFn(atmoFxRig.getFixtureFlickerScale);
      }
    }

    const envByFloor = { 1: 'cheyenne', 2: 'volcanic', 3: 'ossuary', 4: 'livingCore', 5: 'livingCore' };
    saucerRig.setEnvironment(envByFloor[maze.floor] || 'cheyenne');

    state.pos = [...maze.startPos];
    state.vel = [0, 0, 0];
    state.angVel = [0, 0, 0];
    state.basis = createBasis(maze.startFwd, [0, 1, 0]);
    state.camState = createCameraState(state.pos, state.basis);
    syncWeaponMount();
    saucerRig.syncToShip(state.pos, state.basis);
    state.camFrame = stepThirdPersonCamera({
      camState: state.camState,
      shipPos: state.pos,
      shipVel: state.vel,
      shipBasis: state.basis,
      prefs: getCamPrefs(),
      dt: 0.016,
      sdfFn: getActiveMineSdfFn()
    });
    state.aimPoint = v3.add(state.pos, v3.scale(state.basis.fwd, 60));
    state.aimHitKind = 'horizon';
    state.drones = maze.enemies.map((e) => ({ ...e, pos: [...e.pos], home: [...e.home], shockCrawl: 0 }));
    state.pickups = maze.pickups.map((p) => ({ ...p, pos: [...p.pos] }));
    state.boss = maze.boss ? { ...maze.boss, pos: [...maze.boss.pos], home: [...maze.boss.home], shockCrawl: 0 } : null;
    state.bolts = [];
    state.wallArcs = [];
    state.arcActiveT = 0;

    state.sealMaxHp = maze.sealMaxHp;
    state.sealHp = maze.sealMaxHp;
    state.sealAlive = Boolean(maze.sealPos);
    state.portalUnlocked = !state.sealAlive && !state.boss;
    state.hellBlend = maze.theme.hellBlend;
    state.morph = maze.theme.morph ?? 0.0;
    state.shaderFx = {
      peristalsis: 0.0,
      warp: 0.0,
      eyes: 0.0,
      nerves: 0.04,
      topo: 0.0,
      chroma: 0.0,
      trip: 0.0,
      bloom: 0.22,
      ...(maze.theme.shaderFx || {})
    };
    state.flareAge = 99;
    state.transitionFlash = 0.88;
    state.archShimmer = 0.85;
    if (floorNum === 1) state.archClear = 0.08;
    else state.archClear = 1.0;

    // Refill partial shields & orbs when warping to a deeper floor
    state.shield = Math.min(S4_SPORT_BASELINE.maxShield, Math.max(state.shield, 75) + 20);
    state.orbs = Math.min(12, Math.max(state.orbs, 6) + 2);

    camera.fov = state.camFov || 74;
    camera.updateProjectionMatrix();
    showStatus(
      maze.isBossFloor
        ? 'FLOOR 5/5 // LIVING CORE: ESCHER CUBE & ARCHON MALAKOR!'
        : `FLOOR ${maze.floor}/5 // SHATTER THE SEAL TO OPEN THE WARP PORTAL`,
      3.8
    );
    audio.setStratum(maze.floor, 'mine');
    audio.playWarpPortal();
    syncHudText();
  }

  function resetNeutralShaderFx(bloom = 0.22) {
    state.morph = 0.0;
    state.shaderFx = { peristalsis: 0.0, warp: 0.0, eyes: 0.0, nerves: 0.04, topo: 0.0, chroma: 0.0, trip: 0.0, bloom };
  }

  function enterPhase(phase) {
    state.phase = phase;
    state.transitionFlash = 0.88;
    state.bolts = [];
    state.wallArcs = [];
    audio.setStratum(state.currentFloor || 1, phase);
    if (bottomBarEl) bottomBarEl.style.display = (phase === 'credits') ? 'none' : 'flex';

    if (phase === 'boarding') {
      state.boardingTime = 0;
      state.shutterOpen = 0;
      state.canopySeal = 0;
      state.archClear = 0.0;
      state.hellBlend = 0.0;
      resetNeutralShaderFx(0.18);
      state.pos = [0, 2.3, 14.0];
      state.basis = createBasis([0, 0.02, -1], [0, 1, 0]);
      camera.fov = 66;
      camera.updateProjectionMatrix();
      skipBtn.style.display = 'inline-block';
      skipBtn.textContent = 'Skip Boarding [Space]';
    } else if (phase === 'mine') {
      skipBtn.style.display = 'none';
      loadProceduralFloor(1);
    } else if (phase === 'cascade') {
      skipBtn.style.display = 'none';
      state.walkPos = [0, 2.25, 13.5];
      state.walkYaw = 0;
      state.walkPitch = 0.04;
      state.cartZ = 5.5;
      state.lastCartClickZ = 5.5;
      state.cascadeTriggered = false;
      state.cascadeTimer = 0;
      state.portalScale = 1.0;
      state.hellBlend = 0.35;
      resetNeutralShaderFx(0.42);
      state.pos = [...state.walkPos];
      state.basis = createBasis([0, 0.04, -1], [0, 1, 0]);
      camera.fov = 68;
      camera.updateProjectionMatrix();
      showStatus('LANDED AT GRAVITON CHAMBER // PUSH SAMPLE CART INTO BEAM', 4.2);
    } else if (phase === 'cutscene') {
      skipBtn.style.display = 'inline-block';
      skipBtn.textContent = 'Next Scene [Space]';
      state.cutsceneIdx = 0;
      state.cutsceneT = 0;
      state.hellBlend = 0.12;
      resetNeutralShaderFx(0.26);
      camera.fov = 65;
      camera.updateProjectionMatrix();
    } else if (phase === 'credits') {
      skipBtn.style.display = 'inline-block';
      skipBtn.textContent = 'Claim S-4 & Return [Space]';
      state.creditsScroll = 0;
      state.hellBlend = 0.18;
      resetNeutralShaderFx(0.32);
      camera.fov = 66;
      camera.updateProjectionMatrix();
    }
    syncHudText();
  }

  function syncHudText() {
    const medNames = ['Ink: Auto (Stratum)', 'Ink: Warm Vellum', 'Ink: Obsidian', 'Ink: Hellfire', 'Ink: Bio-Alien'];
    medBtn.textContent = medNames[state.medium % 5];
    medBtn.style.opacity = state.renderMode === 1 ? '1.0' : '0.58';
    flightBtn.textContent = state.autoLevel ? 'Flight: Auto-Level' : 'Flight: 6-DOF Zero-G';

    if (camBtn) {
      const camLabel = CAMERA_MODE_LABELS[state.cameraMode] || '1st Person';
      const tp = state.cameraMode !== CAMERA_MODES.FIRST_PERSON;
      camBtn.textContent = `Cam: ${camLabel} [C]`;
      camBtn.style.background = tp ? 'rgba(16,62,48,0.94)' : 'rgba(26,42,40,0.92)';
      camBtn.style.color = tp ? '#6ee7b7' : '#a7f3d0';
      camBtn.style.borderColor = tp ? 'rgba(52,211,153,0.82)' : 'rgba(110,231,183,0.45)';
    }

    if (renderBtn) {
      renderBtn.textContent = state.renderMode === 0 ? 'Style: PBR Realism [V]' : 'Style: Sketchbook [V]';
      renderBtn.style.background = state.renderMode === 0 ? 'rgba(16,44,62,0.92)' : 'rgba(58,48,34,0.92)';
      renderBtn.style.color = state.renderMode === 0 ? '#7dd3fc' : '#fde68a';
      renderBtn.style.borderColor = state.renderMode === 0 ? 'rgba(56,189,248,0.55)' : 'rgba(253,230,138,0.55)';
    }

    if (topTitleEl) {
      if (state.phase === 'mine') topTitleEl.textContent = `LEVEL 3 // S-4 ABYSS • FLOOR ${state.currentFloor}/5`;
      else if (state.phase === 'cascade') topTitleEl.textContent = 'LEVEL 3 // GRAVITON TEST CHAMBER';
      else if (state.phase === 'cutscene') topTitleEl.textContent = `LEVEL 3 // EPILOGUE ${state.cutsceneIdx + 1}/3`;
      else if (state.phase === 'credits') topTitleEl.textContent = 'CORONADO COWBOYS // CREDITS';
      else topTitleEl.textContent = 'LEVEL 3 // AREA 51: HANGAR 18';
    }

    if (statusDot) {
      const inBio = state.phase === 'mine' && state.morph >= 0.72;
      const inHell = state.phase === 'mine' && state.hellBlend > 0.55;
      statusDot.style.background = inBio ? '#f472b6' : (inHell ? '#fb7185' : '#6ee7b7');
      statusDot.style.boxShadow = inBio ? '0 0 12px #ec4899' : (inHell ? '0 0 10px #f43f5e' : '0 0 10px #6ee7b7');
    }

    if (state.lookMode === 'locked') {
      lookBtn.textContent = state.pointerLocked ? 'Look: Locked (ESC)' : 'Look: Locked (Click)';
      lookBtn.style.borderColor = state.pointerLocked ? 'rgba(110,231,183,0.85)' : 'rgba(253,230,138,0.65)';
      lookBtn.style.color = state.pointerLocked ? '#6ee7b7' : '#fde68a';
    } else {
      lookBtn.textContent = 'Look: Tethered';
      lookBtn.style.borderColor = 'rgba(110,231,183,0.45)';
      lookBtn.style.color = '#a7f3d0';
    }
    if (invertBtn) {
      invertBtn.textContent = state.invertY ? 'Invert Y: ON' : 'Invert Y: OFF';
      invertBtn.style.borderColor = state.invertY ? 'rgba(110,231,183,0.75)' : 'rgba(232,225,209,0.24)';
      invertBtn.style.color = state.invertY ? '#6ee7b7' : '#d7cfbe';
    }
    if (padBadge) padBadge.style.display = state.gamepadConnected ? 'inline-block' : 'none';

    const activePill = 'background:#6ee7b7;color:#141312;border:1px solid #a7f3d0;';
    const idlePill = 'background:rgba(34,32,30,0.92);color:#d7cfbe;border:1px solid rgba(232,225,209,0.24);';
    const camBtnPairs = [
      [optCamFpBtn, CAMERA_MODES.FIRST_PERSON],
      [optCamChaseBtn, CAMERA_MODES.CHASE],
      [optCamWideBtn, CAMERA_MODES.WIDE],
      [optCamOrbitBtn, CAMERA_MODES.ORBIT]
    ];
    for (const [btn, mode] of camBtnPairs) {
      if (btn) {
        btn.style.cssText = `padding:4px 5px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;${state.cameraMode === mode ? activePill : idlePill}`;
      }
    }
    if (optChaseDistRange) optChaseDistRange.value = String(state.chaseDist);
    if (optChaseDistVal) optChaseDistVal.textContent = `${state.chaseDist.toFixed(1)}m`;
    if (optChaseHeightRange) optChaseHeightRange.value = String(state.chaseHeight);
    if (optChaseHeightVal) optChaseHeightVal.textContent = `${state.chaseHeight.toFixed(2)}m`;
    if (optCamStiffRange) optCamStiffRange.value = String(state.camStiffness);
    if (optCamStiffVal) optCamStiffVal.textContent = `${state.camStiffness.toFixed(1)}`;
    if (optCamFovRange) optCamFovRange.value = String(state.camFov);
    if (optCamFovVal) optCamFovVal.textContent = `${Math.round(state.camFov)} deg`;
    if (optRollLockBtn) {
      optRollLockBtn.textContent = state.camRollLock ? 'Horizon Lock' : '6-DOF Follow';
      optRollLockBtn.style.cssText = `padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${state.camRollLock ? activePill : idlePill}`;
    }
    if (optSpeedFovBtn) {
      optSpeedFovBtn.textContent = state.speedFovKick ? 'ON' : 'OFF';
      optSpeedFovBtn.style.cssText = `padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${state.speedFovKick ? activePill : idlePill}`;
    }
    if (optPbrBtn && optSketchBtn) {
      optPbrBtn.style.cssText = `padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${state.renderMode === 0 ? activePill : idlePill}`;
      optSketchBtn.style.cssText = `padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${state.renderMode === 1 ? activePill : idlePill}`;
    }
    if (optTetherBtn && optLockBtn) {
      optTetherBtn.style.cssText = `padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${state.lookMode === 'tethered' ? activePill : idlePill}`;
      optLockBtn.style.cssText = `padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${state.lookMode === 'locked' ? activePill : idlePill}`;
    }
    if (optInvertBtn) {
      optInvertBtn.textContent = state.invertY ? 'ON (Flight Stick)' : 'OFF (FPS)';
      optInvertBtn.style.cssText = `padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${state.invertY ? activePill : idlePill}`;
    }
    if (optSensRange) optSensRange.value = String(state.sensitivity);
    if (optSensVal) optSensVal.textContent = `${state.sensitivity.toFixed(2)}x`;
    if (optAutoLvlBtn) {
      optAutoLvlBtn.textContent = state.autoLevel ? 'Auto-Level ON' : '6-DOF Zero-G';
      optAutoLvlBtn.style.cssText = `padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${state.autoLevel ? activePill : idlePill}`;
    }
    if (optHrtfBtn) {
      optHrtfBtn.textContent = state.audioHrtf ? '3D HRTF' : 'Stereo';
      optHrtfBtn.style.cssText = `padding:3px 9px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;${state.audioHrtf ? activePill : idlePill}`;
    }
    if (optAudioMasterRange) optAudioMasterRange.value = String(state.audioMaster);
    if (optAudioMasterVal) optAudioMasterVal.textContent = `${Math.round(state.audioMaster * 100)}%`;
    if (optAudioSfxRange) optAudioSfxRange.value = String(state.audioSfx);
    if (optAudioSfxVal) optAudioSfxVal.textContent = `${Math.round(state.audioSfx * 100)}%`;
    if (optAudioAmbRange) optAudioAmbRange.value = String(state.audioAmbience);
    if (optAudioAmbVal) optAudioAmbVal.textContent = `${Math.round(state.audioAmbience * 100)}%`;
    if (optAudioMusicRange) optAudioMusicRange.value = String(state.audioMusic);
    if (optAudioMusicVal) optAudioMusicVal.textContent = `${Math.round(state.audioMusic * 100)}%`;
    if (optPadStatus) {
      optPadStatus.textContent = state.gamepadConnected
        ? `GAMEPAD ACTIVE: ${state.gamepadId}`
        : 'GAMEPAD: Plug in or press any button to activate';
      optPadStatus.style.color = state.gamepadConnected ? '#6ee7b7' : '#9a9282';
    }
    if (controlsHintEl) {
      if (state.phase === 'cascade') {
        controlsHintEl.innerHTML = `
          <div>W/S/A/D or L-Stick: Walk &amp; Push Test Cart into Beam</div>
          <div>Mouse / R-Stick: Look Around | V Style | I Invert Y | O Options</div>
        `;
      } else {
        const lookHint = state.gamepadConnected
          ? 'Gamepad: L-Stick Move | R-Stick Aim | LB/RB Roll | RT/LT Fire | A/B Up/Down'
          : (state.lookMode === 'locked'
            ? 'Look: Locked Pointer (Click Canvas to Lock, ESC Unlocks) | I Invert Y | O Options'
            : 'Look: Tethered Virtual Stick (Move from Center to Turn) | I Invert Y | O Options');
        controlsHintEl.innerHTML = `
          <div>1-4 / Scroll Weapons | Hold LMB Fire | W/S/A/D/Q/E 6-DOF | [C] Cam | [V] Style</div>
          <div>${lookHint}</div>
        `;
      }
    }

    if (state.phase === 'boarding') {
      sectorLbl.style.color = '#6ee7b7';
      if (state.boardingTime < 3.4) {
        sectorLbl.textContent = 'GROOM DRY LAKE // TOUCHDOWN COMPLETE';
        narrativeEl.textContent = `Parked ${aircraftName} outside Hangar 18. Blast shutters grinding open into Sector S-4.`;
      } else if (state.boardingTime < 7.4) {
        sectorLbl.textContent = 'HANGAR 18 // S-4 "LENTICULAR" TEST ARTICLE';
        narrativeEl.textContent = 'Walking past your parked jet toward the hovering Element-115 lenticular disc. Three gravity cones hum beneath its hull.';
      } else {
        sectorLbl.textContent = 'S-4 ARCHED DOME SEALED // LAUNCH CHUTE OPENING';
        narrativeEl.textContent = 'Dark curved arches begin phasing transparent as alien symbols ignite along their rims. Dropping into Floor 1.';
      }
    } else if (state.phase === 'mine' && state.maze) {
      sectorLbl.textContent = state.maze.theme.name;
      sectorLbl.style.color = state.morph >= 0.72 ? '#f472b6' : (state.hellBlend > 0.55 ? '#fb923c' : '#6ee7b7');
      if (state.maze.isBossFloor) {
        narrativeEl.textContent = state.boss && state.boss.alive
          ? 'BOSS FIGHT: Destroy ARCHON MALAKOR guarding the Portal to Hell! Grab side Element-115 crystals to recharge Shields & Orbs.'
          : 'ARCHON MALAKOR DESTROYED! Fly straight into the stabilized emerald Portal to land at the Graviton Containment Chamber.';
      } else {
        narrativeEl.textContent = state.sealAlive
          ? `${state.maze.theme.subtitle} Follow the waypoint chevron to the Seal Lock.`
          : `FLOOR ${state.currentFloor} WARP PORTAL OPEN! Follow the emerald waypoint chevron and fly straight through the swirling portal.`;
      }
    } else if (state.phase === 'cascade') {
      sectorLbl.style.color = state.cascadeTriggered ? '#fb923c' : '#6ee7b7';
      if (!state.cascadeTriggered) {
        sectorLbl.textContent = 'GRAVITON SPECTROMETER // TEST CHAMBER C-33/A';
        narrativeEl.textContent = 'S-4 docked. Walk behind the Element-115 Sample Cart on the steel rails and push it forward (W) into the vertical beam to seal the Hell Portal.';
      } else {
        sectorLbl.textContent = 'WARNING // DIMENSIONAL CASCADE IN PROGRESS';
        narrativeEl.textContent = 'Element-115 sample locked into the Graviton Containment Beam! Dimensional feedback collapsing the Portal to Hell...';
      }
    } else if (state.phase === 'cutscene') {
      sectorLbl.style.color = '#6ee7b7';
      if (state.cutsceneIdx === 0) {
        sectorLbl.textContent = 'EPILOGUE I // VAULT 18: DIMENSIONAL EQUILIBRIUM';
        narrativeEl.textContent = 'With the Hell Portal sealed, the inverted USS Enterprise (CVN-65) drifts silently above the cooling abyss.';
      } else if (state.cutsceneIdx === 1) {
        sectorLbl.textContent = 'EPILOGUE II // GROOM DRY LAKE, 04:18 LOCAL';
        narrativeEl.textContent = `Hangar 18 blast shutters grind shut behind your parked ${aircraftName}. Nevada desert stillness returns.`;
      } else {
        sectorLbl.textContent = 'EPILOGUE III // SECTOR S-4 EYES-ONLY ARCHIVE';
        narrativeEl.textContent = 'INCIDENT 115-B CLOSED. Press SPACE, A, or Click to roll credits.';
      }
    }
  }

  function applyDirectDamageToTarget(targetObj, targetType, dmg, electricCrawl = false) {
    state.combatHeat = Math.min(1.0, (state.combatHeat || 0) + 0.28);
    if (targetType === 'seal' && state.sealAlive) {
      const sp = state.maze?.sealPos || null;
      state.sealHp = Math.max(0, state.sealHp - dmg);
      state.screenShake = 0.42;
      if (electricCrawl) audio.playElectricCrawlHit(sp);
      else audio.playHit(false, sp);
      if (state.sealHp <= 0) {
        state.sealAlive = false;
        state.portalUnlocked = true;
        state.transitionFlash = 0.65;
        state.score += 2500;
        spawnDebrisBurst(state.maze.sealPos, 20);
        audio.playKill(false, sp);
        audio.playRockfallDebris(sp, 1.3);
        showStatus(`FLOOR ${state.currentFloor} SEAL SHATTERED! ENTER THE EMERALD WARP PORTAL!`, 4.8);
      } else {
        showStatus(`FLOOR ${state.currentFloor} SEAL INTEGRITY: ${Math.round((state.sealHp / state.sealMaxHp) * 100)}%`, 1.4);
      }
    } else if (targetType === 'boss' && state.boss && state.boss.alive) {
      const bp = state.boss.pos;
      const prevPhase = state.boss.phase;
      state.boss.hp = Math.max(0, state.boss.hp - dmg);
      state.boss.hitT = 1.0;
      if (electricCrawl) state.boss.shockCrawl = 1.0;
      state.screenShake = 0.48;
      state.combatHeat = 1.0;
      const nextPhase = (state.boss.hp / state.boss.maxHp) <= 0.32 ? 3 : ((state.boss.hp / state.boss.maxHp) <= 0.66 ? 2 : 1);
      if (nextPhase > prevPhase) {
        state.boss.phase = nextPhase;
        audio.playBossPhase(nextPhase, bp);
      } else if (electricCrawl) {
        audio.playElectricCrawlHit(bp);
      } else {
        audio.playHit(false, bp);
      }
      if (state.boss.hp <= 0) {
        state.boss.alive = false;
        state.bossDefeated = true;
        state.portalUnlocked = true;
        state.transitionFlash = 0.92;
        state.score += 10000;
        spawnDebrisBurst(state.boss.pos, 32);
        audio.playKill(true, bp);
        showStatus('ARCHON MALAKOR BANISHED! FLY INTO THE EMERALD PORTAL TO LAND!', 6.0);
      }
    } else if (targetType === 'drone' && targetObj && targetObj.alive) {
      const dp = targetObj.pos;
      targetObj.hp -= dmg;
      targetObj.hitT = 1.0;
      if (electricCrawl) targetObj.shockCrawl = 1.0;
      if (targetObj.hp <= 0) {
        targetObj.alive = false;
        state.dronesDestroyed++;
        state.score += targetObj.type === 2 ? 1000 : 600;
        state.screenShake = 0.45;
        spawnDebrisBurst(dp, 10);
        audio.playKill(targetObj.type === 2 || state.morph > 0.5, dp);
        showStatus(targetObj.type === 2 ? 'ABYSSAL SENTINEL BANISHED' : 'S-4 SECURITY DRONE DESTROYED', 1.6);
      } else if (electricCrawl) {
        audio.playElectricCrawlHit(dp);
      } else {
        audio.playHit(false, dp);
      }
    }
  }

  function fireActiveWeapon(forceKind = null) {
    if (state.phase !== 'mine') return;
    const kind = forceKind || state.weapon;
    const spec = AREA51_WEAPONS[kind] || AREA51_WEAPONS.lance;
    if (kind === 'orb') {
      fireSingularityOrb();
      return;
    }
    if (state.fireCooldown > 0 || state.flux < 1.5) return;
    initAudio();
    state.fireCooldown = spec.cooldown;
    state.flux = Math.max(0, state.flux - (kind === 'prism' ? 3.0 : 1.2));
    state.gunSide *= -1;
    const side = state.gunSide;
    if (side < 0) state.recoilL = 1.0; else state.recoilR = 1.0;
    state.recoil = kind === 'prism' ? 1.15 : 0.65;

    const computeShotDir = (origin) => {
      if (isThirdPersonActive() && state.aimPoint) {
        const toAim = v3.sub(state.aimPoint, origin);
        if (v3.len(toAim) > 2.0) return v3.norm(toAim);
      }
      return state.basis.fwd;
    };

    if (kind === 'lance') {
      // Alternating single-barrel AA twin-gun firing strictly parallel in 1st-person or converged to reticle in 3rd-person!
      const start = chinRig.getMuzzleWorld(side, state.pos, state.basis, 'lance');
      const shotDir = computeShotDir(start);
      if (state.bolts.length >= 26) state.bolts.shift();
      state.bolts.push({
        pos: start,
        vel: v3.scale(shotDir, spec.speed),
        kind: 'lance',
        side,
        r: 0.44,
        dmg: spec.dmg,
        life: 2.0,
        age: 0,
        seed: Math.random() * 100
      });
      audio.playLanceFire(side);
      return;
    }

    if (kind === 'arc') {
      // Continuous 3D crackling Tesla beam locking onto best target in forward sight cone!
      state.arcActiveT = 0.22;
      let bestTarget = null;
      let bestType = null;
      let bestScore = 999;
      const checkCandidate = (pos, obj, type, maxRange = 46) => {
        const toT = v3.sub(pos, state.pos);
        const dist = v3.len(toT);
        if (dist < 1.5 || dist > maxRange) return;
        const align = v3.dot(v3.scale(toT, 1 / dist), state.basis.fwd);
        if (align > 0.80) {
          const score = dist * (1.25 - align);
          if (score < bestScore) { bestScore = score; bestTarget = { pos, obj }; bestType = type; }
        }
      };
      for (const dr of state.drones) if (dr.alive) checkCandidate(dr.pos, dr, 'drone');
      if (state.boss && state.boss.alive) checkCandidate(state.boss.pos, state.boss, 'boss', 65);
      if (state.sealAlive && state.maze?.sealPos) checkCandidate(state.maze.sealPos, null, 'seal', 52);

      if (bestTarget) {
        state.arcTargetPos = [...bestTarget.pos];
        applyDirectDamageToTarget(bestTarget.obj, bestType, spec.dmg, true);
      } else {
        // Raymarch forward to hit tunnel wall and fizzle!
        const sdfCheck = getActiveMineSdfFn();
        let p = [...state.pos];
        for (let step = 0; step < 34; step++) {
          p = v3.add(p, v3.scale(state.basis.fwd, 1.1));
          if (sdfCheck && sdfCheck(p) < 0.25) {
            spawnWallFizzle(p);
            break;
          }
        }
        state.arcTargetPos = p;
      }
      audio.playPhaseArc();
      return;
    }

    if (kind === 'prism') {
      // 5-way glowing amber crystal choke spread that ricochets off maze walls!
      const start = chinRig.getMuzzleWorld(0, state.pos, state.basis, 'prism');
      const baseDir = computeShotDir(start);
      const spreads = [[0, 0], [0.16, 0.05], [-0.16, 0.05], [0.10, -0.12], [-0.10, -0.12]];
      for (const [sx, sy] of spreads) {
        const dir = v3.norm(v3.add(v3.add(baseDir, v3.scale(state.basis.right, sx)), v3.scale(state.basis.up, sy)));
        if (state.bolts.length >= 26) state.bolts.shift();
        state.bolts.push({
          pos: [...start],
          vel: v3.scale(dir, spec.speed),
          kind: 'prism',
          r: 0.38,
          dmg: spec.dmg,
          bounces: 2,
          life: 2.2,
          age: 0,
          seed: Math.random() * 100
        });
      }
      audio.playPrismFire();
    }
  }

  function fireTachyon() {
    fireActiveWeapon();
  }

  function fireSingularityOrb() {
    if (state.phase !== 'mine' || state.orbCooldown > 0 || state.orbs <= 0) return;
    initAudio();
    state.orbCooldown = AREA51_WEAPONS.orb.cooldown;
    state.orbs--;
    state.recoil = 1.35;
    const start = chinRig.getMuzzleWorld(0, state.pos, state.basis, 'orb');
    let shotDir = state.basis.fwd;
    if (isThirdPersonActive() && state.aimPoint) {
      const toAim = v3.sub(state.aimPoint, start);
      if (v3.len(toAim) > 2.0) shotDir = v3.norm(toAim);
    }
    if (state.bolts.length >= 26) state.bolts.shift();
    state.bolts.push({
      pos: start,
      vel: v3.scale(shotDir, AREA51_WEAPONS.orb.speed),
      kind: 'orb',
      r: 0.68,
      dmg: AREA51_WEAPONS.orb.dmg,
      life: 3.1,
      age: 0,
      seed: Math.random() * 100
    });
    audio.playOrbFire();
  }

  function dropFlare() {
    if (state.phase !== 'mine') return;
    initAudio();
    state.flarePos = v3.add(state.pos, v3.scale(state.basis.fwd, 3.0));
    state.flareAge = 0;
    showStatus('CHALK PHASE FLARE DEPLOYED', 1.6);
    audio.playFlare();
  }

  function advanceCutsceneOrCredits() {
    if (state.phase === 'cutscene') {
      if (state.cutsceneIdx < 2) {
        state.cutsceneIdx++;
        state.cutsceneT = 0;
        state.transitionFlash = 0.75;
        syncHudText();
      } else {
        enterPhase('credits');
      }
    } else if (state.phase === 'credits') {
      completeMission();
    }
  }

  function completeMission(extra = {}) {
    if (state.destroyed) return;
    const payload = {
      score: state.score + 18000,
      dronesDestroyed: state.dronesDestroyed,
      elapsedSec: Math.round(state.time),
      seed: state.runSeed,
      revealId: 'resonance_cascade_complete',
      ...extra,
    };
    unmount();
    onComplete(payload);
  }

  // ==================== BOB LAZAR S-4 ARCHED TRANSPARENT COCKPIT & PHASE HUD ====================
  function traceArchPath(ctx, cx, baseY, halfW, height, shoulderH) {
    ctx.moveTo(cx - halfW, baseY);
    ctx.lineTo(cx - halfW, baseY - shoulderH);
    ctx.bezierCurveTo(cx - halfW, baseY - height * 0.88, cx - halfW * 0.34, baseY - height * 1.03, cx, baseY - height);
    ctx.bezierCurveTo(cx + halfW * 0.34, baseY - height * 1.03, cx + halfW, baseY - height * 0.88, cx + halfW, baseY - shoulderH);
    ctx.lineTo(cx + halfW, baseY);
    ctx.quadraticCurveTo(cx, baseY - height * 0.035, cx - halfW, baseY);
    ctx.closePath();
  }

  function sampleArchRimPoint(cx, baseY, halfW, height, shoulderH, t) {
    if (t < 0.22) {
      const u = t / 0.22;
      return { x: cx - halfW, y: baseY - shoulderH * u, ang: -Math.PI * 0.5 };
    }
    if (t > 0.78) {
      const u = (t - 0.78) / 0.22;
      return { x: cx + halfW, y: baseY - shoulderH * (1 - u), ang: Math.PI * 0.5 };
    }
    const u = (t - 0.22) / 0.56;
    const theta = Math.PI * (1 - u);
    const x = cx + Math.cos(theta) * halfW;
    const archH = height - shoulderH;
    const sinT = Math.sin(theta);
    const y = (baseY - shoulderH) - Math.pow(Math.max(0, sinT), 0.82) * archH;
    const tx = Math.sin(theta) * halfW;
    const ty = -0.82 * Math.pow(Math.max(0.02, sinT), -0.18) * Math.cos(theta) * archH;
    return { x, y, ang: Math.atan2(ty, tx) };
  }

  function drawOverlayHUD() {
    const w = hudCanvas.width, h = hudCanvas.height;
    hctx.clearRect(0, 0, w, h);

    const bf = Math.floor(state.time * 12);
    const amp = 1.25;
    const hbCyc = (state.time * 0.72) % 1;
    const hb = Math.exp(-Math.pow((hbCyc - 0.14) * 14, 2)) + 0.68 * Math.exp(-Math.pow((hbCyc - 0.31) * 16, 2));
    const hellT = (state.medium === 0) ? state.hellBlend : ((state.medium === 3 || state.medium === 4) ? 1.0 : 0.0);
    const bioT = (state.medium === 0) ? Math.max(0, Math.min(1, (state.morph - 0.45) / 0.55)) : (state.medium === 4 ? 1.0 : 0.0);
    const isDark = state.renderMode === 0 || state.medium === 2 || hellT > 0.52 || bioT > 0.35;
    const ink = isDark ? 'rgba(235, 224, 206, 0.90)' : 'rgba(20, 19, 22, 0.92)';
    const inkDim = isDark ? 'rgba(235, 224, 206, 0.34)' : 'rgba(20, 19, 22, 0.34)';
    const hullShade = bioT > 0.25
      ? `rgba(${Math.round(14 + bioT * 14)}, ${Math.round(13 - bioT * 5)}, ${Math.round(16 + bioT * 18)}, 0.92)`
      : (isDark ? 'rgba(12, 16, 22, 0.88)' : 'rgba(26, 25, 29, 0.90)');
    const panelFill = isDark ? 'rgba(10, 14, 20, 0.84)' : 'rgba(234, 227, 210, 0.90)';

    const baseR = 92 + hellT * 158;
    const baseG = 235 - hellT * 90;
    const baseB = 188 - hellT * 122;
    // Bio-symbiosis: iridescent magenta <-> bioluminescent cyan shift synced to heartbeat on deep strata!
    const iriWave = 0.5 + 0.5 * Math.sin(state.time * 2.2 + hb * 1.4);
    const bioR = 244 * (1 - iriWave * 0.72) + 48 * (iriWave * 0.72);
    const bioG = 66 * (1 - iriWave * 0.72) + 245 * (iriWave * 0.72);
    const bioB = 168 * (1 - iriWave * 0.72) + 216 * (iriWave * 0.72);
    const glyphR = Math.round(baseR * (1 - bioT) + bioR * bioT);
    const glyphG = Math.round(baseG * (1 - bioT) + bioG * bioT);
    const glyphB = Math.round(baseB * (1 - bioT) + bioB * bioT);
    const glyphAlpha = Math.min(1.0, 0.90 + hb * 0.10 * bioT);
    const glyphCol = `rgba(${glyphR}, ${glyphG}, ${glyphB}, ${glyphAlpha.toFixed(2)})`;
    const glyphGlow = `rgba(${glyphR}, ${glyphG}, ${glyphB}, ${(0.34 + hb * 0.28 * bioT).toFixed(2)})`;
    const accent = isDark ? glyphCol : 'rgba(22, 21, 24, 0.82)';
    const cx = w * 0.5, cy = h * 0.5;

    if (state.phase === 'boarding') {
      if (state.canopySeal > 0.01) {
        hctx.save();
        hctx.globalAlpha = state.canopySeal;
        hctx.strokeStyle = ink;
        hctx.lineWidth = Math.max(2.2, w * 0.0028);
        hctx.beginPath();
        traceArchPath(hctx, cx, h * 0.86, w * 0.29, h * 0.77, h * 0.25);
        hctx.stroke();
        hctx.strokeStyle = glyphCol; hctx.fillStyle = glyphCol; hctx.lineWidth = 1.4;
        for (let i = 0; i < 11; i++) {
          const pt = sampleArchRimPoint(cx, h * 0.86, w * 0.298, h * 0.78, h * 0.25, 0.14 + (i / 10) * 0.72);
          drawAlienEdgeGlyph(hctx, pt.x, pt.y, pt.ang, Math.max(6, w * 0.0068), i, bf, 300 + i * 17);
        }
        hctx.restore();
      }
      return;
    }

    if (state.phase === 'mine' && state.maze) {
      const tpActive = isThirdPersonActive();
      const swayX = tpActive ? ((Math.random() - 0.5) * state.screenShake * 8) : (-v3.dot(state.vel, state.basis.right) * 0.85 + (Math.random() - 0.5) * state.screenShake * 10);
      const swayY = tpActive ? ((Math.random() - 0.5) * state.screenShake * 8) : (v3.dot(state.vel, state.basis.up) * 0.85 + state.recoil * 4.5 + (Math.random() - 0.5) * state.screenShake * 10);

      hctx.save();
      hctx.translate(swayX, swayY);

      if (!tpActive) {
        const archBaseY = h * 0.84;
        const arches = [
          { ax: cx,             by: archBaseY,            hw: w * 0.295, hh: h * 0.77, sh: h * 0.22, glyphs: 13, seedBase: 100 },
          { ax: cx - w * 0.445, by: archBaseY + h * 0.04, hw: w * 0.115, hh: h * 0.64, sh: h * 0.18, glyphs: 7,  seedBase: 200 },
          { ax: cx + w * 0.445, by: archBaseY + h * 0.04, hw: w * 0.115, hh: h * 0.64, sh: h * 0.18, glyphs: 7,  seedBase: 300 }
        ];

        hctx.save();
        hctx.fillStyle = hullShade;
        hctx.beginPath();
        hctx.rect(-60, -60, w + 120, h + 120);
        for (const ar of arches) traceArchPath(hctx, ar.ax, ar.by, ar.hw, ar.hh, ar.sh);
        hctx.fill('evenodd');

        // Oil-slick iridescent symbiosis sheen along the lower S-4 dome sill on deep strata
        if (bioT > 0.05) {
          const slick = hctx.createLinearGradient(cx - w * 0.36, h * 0.80, cx + w * 0.36, h);
          slick.addColorStop(0.0, `rgba(244, 63, 142, ${(0.12 * bioT).toFixed(3)})`);
          slick.addColorStop(0.35, `rgba(139, 92, 246, ${(0.14 * bioT * (0.7 + 0.3 * hb)).toFixed(3)})`);
          slick.addColorStop(0.68, `rgba(34, 245, 208, ${(0.14 * bioT * (0.7 + 0.3 * hb)).toFixed(3)})`);
          slick.addColorStop(1.0, `rgba(244, 63, 142, ${(0.12 * bioT).toFixed(3)})`);
          hctx.fillStyle = slick;
          hctx.fillRect(0, h * 0.81, w, h * 0.22);
        }

        hctx.strokeStyle = isDark ? 'rgba(235, 224, 206, 0.14)' : 'rgba(235, 228, 212, 0.18)';
        hctx.lineWidth = 1.0;
        for (const sx of [-1, 1]) {
          const px = cx + sx * w * 0.312;
          for (let hy = h * 0.18; hy < h * 0.82; hy += 18) {
            sketchLine(hctx, px - 8, hy, px + 8, hy + 8, bf, 40 + Math.floor(hy), amp * 0.4, 1);
          }
        }
        hctx.restore();

        // Transparent-arch dissolve wave
        const opaqueAmt = Math.max(0, 1 - state.archClear) + state.archShimmer * 0.26;
        if (opaqueAmt > 0.015) {
          hctx.save();
          for (const ar of arches) {
            hctx.save();
            hctx.beginPath();
            traceArchPath(hctx, ar.ax, ar.by, ar.hw, ar.hh, ar.sh);
            hctx.clip();
            const sweepY = (ar.by - ar.hh) + state.archClear * ar.hh;
            if (state.archClear < 0.99) {
              hctx.fillStyle = hullShade;
              hctx.globalAlpha = Math.min(0.92, (1 - state.archClear) * 1.15);
              hctx.fillRect(ar.ax - ar.hw - 10, sweepY, ar.hw * 2 + 20, ar.by - sweepY + 20);
            }
            hctx.globalAlpha = Math.min(0.85, opaqueAmt * 1.2);
            hctx.strokeStyle = glyphCol;
            hctx.lineWidth = 2.2;
            sketchLine(hctx, ar.ax - ar.hw, sweepY, ar.ax + ar.hw, sweepY, bf, ar.seedBase + 9, amp * 1.4, 2);
            hctx.restore();
          }
          hctx.restore();
        }

        // Luminous beveled arch borders + procedural alien edge-glyphs (iridescent & heartbeat-brightened on deep strata)
        const glyphSz = Math.max(6.5, Math.min(11.5, w * 0.0074));
        for (const ar of arches) {
          hctx.strokeStyle = glyphGlow;
          hctx.lineWidth = Math.max(4.5, w * (0.0042 + 0.0022 * hb * bioT));
          hctx.beginPath(); traceArchPath(hctx, ar.ax, ar.by, ar.hw + 2, ar.hh + 2, ar.sh); hctx.stroke();

          hctx.strokeStyle = ink;
          hctx.lineWidth = Math.max(1.8, w * 0.0020);
          hctx.beginPath(); traceArchPath(hctx, ar.ax, ar.by, ar.hw, ar.hh, ar.sh); hctx.stroke();

          hctx.lineWidth = Math.max(1.25, w * 0.0012);
          for (let i = 0; i < ar.glyphs; i++) {
            const frac = 0.08 + (i / Math.max(1, ar.glyphs - 1)) * 0.84;
            const pt = sampleArchRimPoint(ar.ax, ar.by, ar.hw + glyphSz * 1.45, ar.hh + glyphSz * 1.45, ar.sh, frac);
            if (bioT > 0.05) {
              const gWave = 0.5 + 0.5 * Math.sin(state.time * 3.1 + i * 0.72 + ar.seedBase * 0.03);
              const gr = Math.round(glyphR * (1 - gWave * 0.55) + 42 * (gWave * 0.55));
              const gg = Math.round(glyphG * (1 - gWave * 0.55) + 250 * (gWave * 0.55));
              const gb = Math.round(glyphB * (1 - gWave * 0.55) + 224 * (gWave * 0.55));
              const gCol = `rgb(${gr},${gg},${gb})`;
              hctx.strokeStyle = gCol; hctx.fillStyle = gCol;
            } else {
              hctx.strokeStyle = glyphCol; hctx.fillStyle = glyphCol;
            }
            hctx.globalAlpha = Math.min(1.0, (0.72 + 0.28 * Math.sin(state.time * 2.8 + i * 0.9 + ar.seedBase)) + hb * 0.22 * bioT);
            drawAlienEdgeGlyph(hctx, pt.x, pt.y, pt.ang, glyphSz * (1 + hb * 0.09 * bioT), i + ar.seedBase, bf, ar.seedBase + i * 19);
          }
          hctx.globalAlpha = 1.0;
        }
      }

      // Lower curved sill + 3 Element-115 gravity nodes (1st person) + 3D Holographic Radar Orb
      const dashTop = h * 0.815;
      const orbR = Math.min(w, h) * 0.062;
      const orbY = dashTop + orbR * 1.15;
      if (!tpActive) {
        hctx.strokeStyle = glyphCol; hctx.lineWidth = 1.5 + hb * 0.8 * bioT;
        sketchArc(hctx, cx, h * 1.18, w * 0.33, h * 0.38, Math.PI * 1.24, Math.PI * 1.76, bf, 53, amp * 0.7, 1);

        const spdFrac = Math.min(1, v3.len(state.vel) / 18);
        for (let gi = -1; gi <= 1; gi++) {
          const ax = cx + gi * w * 0.185;
          const ay = dashTop + Math.abs(gi) * 24 + 22;
          hctx.strokeStyle = glyphCol; hctx.lineWidth = 1.4;
          hctx.beginPath(); hctx.arc(ax, ay, 6.5 + spdFrac * 2.2, 0, Math.PI * 2); hctx.stroke();
          if (spdFrac > 0.12 || Math.sin(state.time * 4 + gi) > 0) {
            hctx.fillStyle = glyphCol;
            hctx.beginPath(); hctx.arc(ax, ay, 3.0 + spdFrac * 1.5, 0, Math.PI * 2); hctx.fill();
          }
        }
      } else {
        // Subtle floating glass pill behind 3rd-person radar & telemetry so text pops cleanly over glossy floor
        hctx.fillStyle = 'rgba(12, 16, 20, 0.56)';
        hctx.strokeStyle = 'rgba(110, 231, 183, 0.24)';
        hctx.lineWidth = 1.0;
        const hudW = orbR * 6.4;
        const hudH = orbR * 2.15;
        hctx.beginPath();
        hctx.roundRect?.(cx - hudW * 0.5, orbY - hudH * 0.5, hudW, hudH, 10) || hctx.rect(cx - hudW * 0.5, orbY - hudH * 0.5, hudW, hudH);
        hctx.fill();
        hctx.stroke();
      }
      hctx.strokeStyle = glyphCol; hctx.lineWidth = 1.5;
      hctx.beginPath(); hctx.arc(cx, orbY, orbR, 0, Math.PI * 2); hctx.stroke();
      hctx.strokeStyle = glyphGlow; hctx.lineWidth = 1.0;
      sketchLine(hctx, cx - orbR, orbY, cx + orbR, orbY, bf, 141, amp * 0.4, 1);
      sketchLine(hctx, cx, orbY - orbR, cx, orbY + orbR, bf, 147, amp * 0.4, 1);

      // Persistent world-space radar breadcrumb trail (never resets on 5-corner turns -> visibly overlaps at 90 deg!)
      if (state.radarTrail && state.radarTrail.length > 1) {
        hctx.save();
        hctx.beginPath();
        hctx.arc(cx, orbY, orbR * 0.92, 0, Math.PI * 2);
        hctx.clip();
        const scTrail = 0.014;
        hctx.strokeStyle = 'rgba(110, 231, 183, 0.52)';
        hctx.lineWidth = 1.25;
        hctx.beginPath();
        let penDown = false;
        for (let ti = 0; ti < state.radarTrail.length; ti++) {
          const tp = state.radarTrail[ti];
          const prevTp = ti > 0 ? state.radarTrail[ti - 1] : null;
          if (prevTp && v3.len(v3.sub(tp, prevTp)) > 40) {
            penDown = false;
          }
          const d = v3.sub(tp, state.pos);
          const lx = v3.dot(d, state.basis.right);
          const lz = v3.dot(d, state.basis.fwd);
          const tx = cx + lx * orbR * scTrail;
          const ty = orbY - lz * orbR * scTrail;
          if (!penDown) { hctx.moveTo(tx, ty); penDown = true; }
          else hctx.lineTo(tx, ty);
        }
        hctx.stroke();
        hctx.restore();
      }

      const plotBlip = (worldPos, colHex, radius) => {
        const d = v3.sub(worldPos, state.pos);
        const lx = v3.dot(d, state.basis.right);
        const ly = v3.dot(d, state.basis.up);
        const lz = v3.dot(d, state.basis.fwd);
        const sc = 0.014;
        const bx = cx + Math.max(-orbR * 0.85, Math.min(orbR * 0.85, lx * orbR * sc));
        const by = orbY - Math.max(-orbR * 0.85, Math.min(orbR * 0.85, ly * orbR * sc));
        hctx.fillStyle = colHex;
        hctx.globalAlpha = lz >= 0 ? 0.95 : 0.42;
        hctx.beginPath(); hctx.arc(bx, by, radius, 0, Math.PI * 2); hctx.fill();
        hctx.globalAlpha = 1.0;
      };
      for (const dr of state.drones) if (dr.alive) plotBlip(dr.pos, dr.type === 2 ? '#fb7185' : '#e8e1d1', 2.9);
      for (const pk of state.pickups) if (!pk.collected) plotBlip(pk.pos, '#38bdf8', 2.8);
      if (state.sealAlive && state.maze.sealPos) plotBlip(state.maze.sealPos, '#f97316', 4.5);
      if (state.boss && state.boss.alive) plotBlip(state.boss.pos, '#ef4444', 5.2);
      plotBlip(state.maze.portalPos, state.portalUnlocked ? '#34d399' : '#a855f7', 4.6);

      // Telemetry flanking radar orb
      hctx.fillStyle = '#f0e9d8';
      hctx.font = `700 ${Math.max(10, Math.floor(w * 0.0104))}px ui-monospace, Menlo, monospace`;
      hctx.textAlign = 'right';
      hctx.fillText(`SHLD ${Math.round(state.shield)}`, cx - orbR - 14, orbY - 9);
      hctx.fillText(`E115 ${Math.round(state.flux)}`, cx - orbR - 14, orbY + 11);
      hctx.textAlign = 'left';
      const aliveCount = state.drones.filter(d => d.alive).length;
      hctx.fillText(`ORBS ${state.orbs}  HOST ${aliveCount}`, cx + orbR + 14, orbY - 9);
      hctx.fillStyle = state.portalUnlocked ? '#6ee7b7' : (bioT > 0.35 ? '#f472b6' : '#fb923c');
      hctx.fillText(`FLOOR ${state.currentFloor}/5`, cx + orbR + 14, orbY + 11);

      // Compact 4-Weapon Chin Selector Strip ([1] LANCE [2] ARC [3] PRISM [4] ORB)
      const wFont = Math.max(9, Math.floor(w * 0.0086));
      hctx.font = `700 ${wFont}px ui-monospace, Menlo, monospace`;
      hctx.textAlign = 'center';
      const slotW = Math.max(66, Math.floor(w * 0.062));
      const gap = 6;
      const stripW = slotW * 4 + gap * 3;
      const sx0 = cx - stripW * 0.5;
      const sy0 = dashTop - 22;
      AREA51_WEAPON_ORDER.forEach((wid, idx) => {
        const ws = AREA51_WEAPONS[wid];
        const active = state.weapon === wid;
        const bx = sx0 + idx * (slotW + gap);
        hctx.fillStyle = active ? 'rgba(18, 36, 48, 0.92)' : 'rgba(10, 14, 20, 0.65)';
        hctx.fillRect(bx, sy0, slotW, 18);
        hctx.strokeStyle = active ? ws.col : 'rgba(200, 215, 230, 0.25)';
        hctx.lineWidth = active ? 1.6 : 1.0;
        hctx.strokeRect(bx, sy0, slotW, 18);
        hctx.fillStyle = active ? ws.col : 'rgba(200, 215, 230, 0.58)';
        hctx.fillText(`[${ws.key}] ${ws.short}`, bx + slotW * 0.5, sy0 + 12.5);
      });

      // Diegetic 3D Objective Waypoint Chevron (anomaly-aware routing + anti-frustration hints!)
      const an = state.maze.anomaly;
      const ast = state.anomalyState;
      let objPos = (state.boss && state.boss.alive)
        ? state.boss.pos
        : (state.sealAlive && state.maze.sealPos ? state.maze.sealPos : state.maze.portalPos);
      let objLabel = (state.boss && state.boss.alive)
        ? 'ARCHON MALAKOR'
        : (state.sealAlive ? 'SHOOT SEAL LOCK' : (state.maze.isBossFloor ? 'LAND AT CHAMBER' : `FLOOR ${state.currentFloor} WARP PORTAL`));

      if (an && ast && !(state.boss && state.boss.alive)) {
        if (an.type === 'five_corner' && state.sealAlive && !ast.unlockedBay5) {
          objPos = an.outerHintPos || (an.corners && an.corners[0] ? an.corners[0].pos : objPos);
          objLabel = ast.hintActive && ast.hintText ? ast.hintText : `5-CORNER RING // ROUND CORNERS (${ast.sectorPhase + 1}/5)`;
        } else if (an.type === 'monolith_portal') {
          if (state.sealAlive && !ast.inVault) {
            objPos = an.doorPos;
            objLabel = ast.hintActive && ast.hintText ? ast.hintText : 'ENTER MONOLITH FRONT FACE';
          } else if (!state.sealAlive && ast.inVault) {
            objPos = an.returnDoorPos;
            objLabel = 'EXIT MONOLITH VAULT';
          }
        } else if (an.type === 'klein_corridor' && !state.sealAlive && !ast.portalRevealed) {
          objPos = state.maze.portalPos;
          objLabel = ast.hintText || (ast.parity === 1 ? 'KLEIN INVERTED // ROLL 180° [Q/E]' : 'FLY THROUGH KLEIN CORRIDOR');
        }
      }
      if (objPos) {
        const dObj = v3.sub(objPos, state.pos);
        const distM = Math.round(v3.len(dObj));
        const ox = v3.dot(dObj, state.basis.right);
        const oy = v3.dot(dObj, state.basis.up);
        const oz = v3.dot(dObj, state.basis.fwd);
        const ang = Math.atan2(-oy, ox);
        const indR = Math.min(w, h) * 0.145;
        const ix = cx + Math.cos(ang) * indR;
        const iy = cy + Math.sin(ang) * indR;
        const objCol = state.portalUnlocked ? '#34d399' : '#fb923c';
        if (oz < 0 || Math.hypot(ox, oy) > Math.max(4, oz * 0.32)) {
          hctx.save();
          hctx.translate(ix, iy);
          hctx.rotate(ang);
          hctx.strokeStyle = objCol; hctx.fillStyle = objCol; hctx.lineWidth = 2.0;
          hctx.beginPath();
          hctx.moveTo(9, 0); hctx.lineTo(-6, -6); hctx.lineTo(-3, 0); hctx.lineTo(-6, 6); hctx.closePath();
          hctx.fill();
          hctx.restore();
        }
        // Compact Objective distance tag at top of reticle
        const oFont = Math.max(10, Math.floor(w * 0.0098));
        hctx.font = `700 ${oFont}px ui-monospace, Menlo, monospace`;
        const oTxt = `${objLabel} // ${distM}M`;
        const otw = hctx.measureText(oTxt).width;
        const oY = h * 0.12;
        hctx.fillStyle = panelFill;
        hctx.fillRect(cx - otw * 0.5 - 12, oY - oFont, otw + 24, oFont + 11);
        hctx.strokeStyle = objCol; hctx.lineWidth = 1.4;
        hctx.strokeRect(cx - otw * 0.5 - 12, oY - oFont, otw + 24, oFont + 11);
        hctx.fillStyle = objCol; hctx.textAlign = 'center';
        hctx.fillText(oTxt, cx, oY + 1);
      }

      // Floor 4 Boss Health Bar (Archon Malakor)
      if (state.boss && state.boss.alive) {
        const bw = Math.min(420, w * 0.38);
        const bh = 14;
        const bx = cx - bw * 0.5;
        const by = h * 0.155;
        const pct = Math.max(0, state.boss.hp / state.boss.maxHp);
        hctx.fillStyle = 'rgba(14,12,14,0.90)';
        hctx.fillRect(bx - 4, by - 4, bw + 8, bh + 8);
        hctx.fillStyle = state.boss.phase === 3 ? '#f43f5e' : (state.boss.phase === 2 ? '#f97316' : '#fb923c');
        hctx.fillRect(bx, by, bw * pct, bh);
        hctx.strokeStyle = '#f0e9d8'; hctx.lineWidth = 1.4;
        hctx.strokeRect(bx - 4, by - 4, bw + 8, bh + 8);
        hctx.fillStyle = '#f0e9d8';
        hctx.font = `700 ${Math.max(10, Math.floor(w * 0.0095))}px ui-monospace, Menlo, monospace`;
        hctx.textAlign = 'center';
        hctx.fillText(`ARCHON MALAKOR (PHASE ${state.boss.phase}) • ${Math.ceil(state.boss.hp)}/${state.boss.maxHp}`, cx, by + bh + 16);
      }

      // Center S-4 6-DOF Reticle (or projected world-space Aim Convergence Reticle in 3rd-Person!)
      let retX = cx;
      let retY = cy;
      let retVisible = true;
      if (tpActive && state.aimPoint) {
        tmpAimProj.set(state.aimPoint[0], state.aimPoint[1], state.aimPoint[2]);
        tmpAimProj.project(camera);
        if (tmpAimProj.z < 1.0) {
          retX = (tmpAimProj.x * 0.5 + 0.5) * w;
          retY = (-tmpAimProj.y * 0.5 + 0.5) * h;
          retX = Math.max(w * 0.08, Math.min(w * 0.92, retX));
          retY = Math.max(h * 0.12, Math.min(h * 0.86, retY));
        } else {
          retVisible = false;
        }
      }
      const rr = Math.min(w, h) * 0.026;
      if (retVisible) {
        const lockedTarget = tpActive && state.aimHitKind === 'target';
        hctx.strokeStyle = lockedTarget ? '#fb923c' : accent;
        hctx.lineWidth = lockedTarget ? 2.1 : 1.65;
        sketchArc(hctx, retX, retY, rr * 1.15, rr * 1.15, -0.5, 0.5, bf, 201, amp * 0.4, 1);
        sketchArc(hctx, retX, retY, rr * 1.15, rr * 1.15, Math.PI - 0.5, Math.PI + 0.5, bf, 207, amp * 0.4, 1);
        hctx.beginPath(); hctx.arc(retX, retY, rr * 0.28, 0, Math.PI * 2); hctx.stroke();
        if (tpActive) {
          hctx.fillStyle = lockedTarget ? '#fb923c' : '#6ee7b7';
          hctx.beginPath(); hctx.arc(retX, retY, 2.2, 0, Math.PI * 2); hctx.fill();
        }
        const upX = v3.dot([0, 1, 0], state.basis.right);
        const upY = v3.dot([0, 1, 0], state.basis.up);
        const upAng = Math.atan2(-upY, upX);
        sketchLine(hctx, retX + Math.cos(upAng) * (rr * 1.5), retY + Math.sin(upAng) * (rr * 1.5),
                         retX + Math.cos(upAng) * (rr * 2.1), retY + Math.sin(upAng) * (rr * 2.1), bf, 221, amp * 0.4, 1);
      }

      if (state.lookMode === 'tethered' && !state.pointerLocked && !state.optionsOpen && state.cameraMode !== CAMERA_MODES.ORBIT) {
        const dzR = Math.min(w, h) * 0.085;
        hctx.save();
        hctx.strokeStyle = inkDim; hctx.lineWidth = 1.1; hctx.setLineDash([4, 5]);
        hctx.beginPath(); hctx.arc(cx, cy, dzR, 0, Math.PI * 2); hctx.stroke();
        hctx.setLineDash([]);
        if (state.mouseActive) {
          const tLook = computeTetheredLook(state.mouseX, state.mouseY, { invertY: state.invertY, sensitivity: state.sensitivity });
          if (tLook.deflected) {
            const tx = cx + tLook.clampedX * (w * 0.44);
            const ty = cy + tLook.clampedY * (h * 0.44);
            hctx.strokeStyle = glyphCol; hctx.lineWidth = 1.45;
            sketchLine(hctx, cx, cy, tx, ty, bf, 239, amp * 0.55, 1);
            hctx.beginPath(); hctx.arc(tx, ty, 5.2, 0, Math.PI * 2); hctx.stroke();
          }
        }
        hctx.restore();
      } else if (state.lookMode === 'locked' && !state.pointerLocked && !state.optionsOpen && !state.gamepadConnected) {
        const msg = 'CLICK CANVAS TO LOCK CURSOR [ESC UNLOCKS]';
        const fSz = Math.max(10, Math.floor(w * 0.0102));
        hctx.font = `700 ${fSz}px ui-monospace, Menlo, monospace`;
        const tw = hctx.measureText(msg).width;
        const hy = cy - rr * 2.9;
        hctx.fillStyle = panelFill;
        hctx.fillRect(cx - tw * 0.5 - 10, hy - fSz + 1, tw + 20, fSz + 9);
        hctx.strokeStyle = ink; hctx.lineWidth = 1.1;
        hctx.strokeRect(cx - tw * 0.5 - 10, hy - fSz + 1, tw + 20, fSz + 9);
        hctx.fillStyle = ink; hctx.textAlign = 'center';
        hctx.fillText(msg, cx, hy + 2);
      }

      if (state.statusTimer > 0) {
        const fontSize = Math.max(12, Math.floor(w * 0.0122));
        hctx.font = `700 ${fontSize}px ui-monospace, Menlo, monospace`;
        const tw = hctx.measureText(state.statusMsg).width;
        const py = (state.boss && state.boss.alive) ? h * 0.265 : h * 0.21;
        hctx.fillStyle = panelFill;
        hctx.fillRect(cx - tw * 0.5 - 16, py - fontSize, tw + 32, fontSize + 14);
        hctx.strokeStyle = ink; hctx.lineWidth = 1.4;
        hctx.strokeRect(cx - tw * 0.5 - 16, py - fontSize, tw + 32, fontSize + 14);
        hctx.fillStyle = ink; hctx.textAlign = 'center';
        hctx.fillText(state.statusMsg, cx, py + 2);
      }
      hctx.restore();
      return;
    }

    if (state.phase === 'cascade') {
      // PHASE 2: HALF-LIFE 1 ON-FOOT TEST CART RETICLE & INSERTION PROGRESS
      hctx.save();
      hctx.strokeStyle = accent; hctx.lineWidth = 1.5;
      sketchLine(hctx, cx - 8, cy, cx - 2, cy, bf, 401, amp * 0.4, 1);
      sketchLine(hctx, cx + 2, cy, cx + 8, cy, bf, 405, amp * 0.4, 1);
      sketchLine(hctx, cx, cy - 8, cx, cy - 2, bf, 409, amp * 0.4, 1);
      sketchLine(hctx, cx, cy + 2, cx, cy + 8, bf, 413, amp * 0.4, 1);

      const cartPct = Math.max(0, Math.min(1, (5.5 - state.cartZ) / (5.5 - (-5.2))));
      const titleTxt = state.cascadeTriggered
        ? (state.cascadeTimer < 3.6 ? 'DIMENSIONAL CASCADE // PORTAL IMPLODING!' : 'PORTAL SEALED // CONTAINMENT RESTORED')
        : `PUSH TEST CART INTO BEAM (WALK FORWARD [W]) • ${Math.round(cartPct * 100)}%`;
      const f1 = Math.max(12, Math.floor(w * 0.0135));
      hctx.font = `700 ${f1}px ui-monospace, Menlo, monospace`;
      const tw = hctx.measureText(titleTxt).width;
      const py = h * 0.14;
      hctx.fillStyle = panelFill;
      hctx.fillRect(cx - tw * 0.5 - 18, py - f1, tw + 36, f1 + 16);
      hctx.strokeStyle = state.cascadeTriggered ? '#fb923c' : '#34d399';
      hctx.lineWidth = 1.6;
      hctx.strokeRect(cx - tw * 0.5 - 18, py - f1, tw + 36, f1 + 16);
      hctx.fillStyle = ink; hctx.textAlign = 'center';
      hctx.fillText(titleTxt, cx, py + 2);
      hctx.restore();
      return;
    }

    if (state.phase === 'cutscene') {
      // PHASE 3: 3 PROCEDURAL SKETCHBOOK CUTSCENE LETTERBOX + CAPTION CARDS
      hctx.save();
      const barH = h * 0.11;
      hctx.fillStyle = 'rgba(12, 11, 12, 0.94)';
      hctx.fillRect(0, 0, w, barH);
      hctx.fillRect(0, h - barH, w, barH);

      const cards = [
        {
          head: 'VAULT 18 // USS ENTERPRISE (CVN-65?)',
          lines: [
            'The dimensional cascade sealed the rift below Nevada.',
            'Above the cooling mist, your own carrier hangs upside down in impossible silence.'
          ]
        },
        {
          head: 'GROOM DRY LAKE // 04:18 LOCAL',
          lines: [
            `Hangar 18 blast shutters lock closed behind your parked ${aircraftName}.`,
            'The alkali flats return to stillness before sunrise.'
          ]
        },
        {
          head: 'EYES ONLY // SECTOR S-4 INCIDENT 115-B',
          lines: [
            'PORTAL STATUS: SEALED. ELEMENT-115 LENTICULAR CRAFT RETAINED FOR EVALUATION.',
            'OFFICIAL PUBLIC BRIEFING: HIGH-ALTITUDE WEATHER BALLOON.'
          ]
        }
      ];
      const card = cards[state.cutsceneIdx] || cards[0];
      const fHead = Math.max(14, Math.floor(w * 0.017));
      const fBody = Math.max(11, Math.floor(w * 0.0112));
      hctx.font = `700 ${fHead}px ui-monospace, Menlo, monospace`;
      const hw = hctx.measureText(card.head).width;
      hctx.font = `600 ${fBody}px ui-monospace, Menlo, monospace`;
      const maxLineW = card.lines.reduce((mx, ln) => Math.max(mx, hctx.measureText(ln).width), 0);
      const boxW = Math.min(w * 0.88, Math.max(hw, maxLineW) + 56);
      const boxH = state.cutsceneIdx === 2 ? 114 : 94;
      const boxY = state.cutsceneIdx === 2 ? cy - boxH * 0.5 : barH + 16;
      hctx.fillStyle = 'rgba(234, 227, 210, 0.94)';
      hctx.fillRect(cx - boxW * 0.5, boxY, boxW, boxH);
      hctx.strokeStyle = '#141312'; hctx.lineWidth = 2.0;
      hctx.strokeRect(cx - boxW * 0.5, boxY, boxW, boxH);
      hctx.fillStyle = '#141312'; hctx.textAlign = 'center';
      hctx.font = `700 ${fHead}px ui-monospace, Menlo, monospace`;
      hctx.fillText(card.head, cx, boxY + 32);
      hctx.font = `600 ${fBody}px ui-monospace, Menlo, monospace`;
      card.lines.forEach((ln, li) => {
        hctx.fillText(ln, cx, boxY + 58 + li * 20);
      });
      hctx.restore();
      return;
    }

    if (state.phase === 'credits') {
      // PHASE 4: ROLLING SKETCHBOOK CREDITS OVER LIVE ORBITING 3D INVERTED CVN-65!
      hctx.save();
      hctx.fillStyle = 'rgba(12, 11, 13, 0.68)';
      hctx.fillRect(0, 0, w, h);

      const lines = [
        { txt: 'CORONADO COWBOYS', big: true, col: '#fde68a' },
        { txt: 'LEVEL 3: SECTOR S-4 ABYSS // COMPLETE', col: '#6ee7b7' },
        { txt: '' },
        { txt: `PILOT CALLSIGN: ${pilotCallsign}`, col: '#f4eee0' },
        { txt: `LABYRINTH SEED: #${state.runSeed}`, col: '#f4eee0' },
        { txt: `FLOORS CLEARED: 5 / 5 (GEOMETRY TO LIVING CORE)`, col: '#f4eee0' },
        { txt: `BREACH WARDEN ARCHON MALAKOR: BANISHED`, col: '#fb923c' },
        { txt: `DIMENSIONAL CASCADE: HELL PORTAL SEALED`, col: '#6ee7b7' },
        { txt: `HOSTILES DESTROYED: ${state.dronesDestroyed}  •  SCORE: ${(state.score + 18000).toLocaleString()}`, col: '#fde68a' },
        { txt: '' },
        { txt: '// 100% PROCEDURAL THREE.JS & GLSL ENGINE //', col: '#a7f3d0' },
        { txt: 'ZERO PREBAKED TEXTURES • ZERO SPRITES', col: '#bdb5a4' },
        { txt: 'S-4 TRANSPARENT ARCHED COCKPIT', col: '#bdb5a4' },
        { txt: 'PROCEDURAL 6-DOF 3D TREE-MAZE GENERATOR', col: '#bdb5a4' },
        { txt: 'GOTHIC CATACOMBS & PORTAL TO THE ABYSS', col: '#bdb5a4' },
        { txt: 'GRAVITON SPECTROMETER CONTAINMENT FINALE', col: '#bdb5a4' },
        { txt: '' },
        { txt: 'NEW AIRCRAFT UNLOCKED: S-4 "LENTICULAR"', col: '#6ee7b7' },
        { txt: '[ PRESS SPACE, A, OR CLICK TO RETURN TO HANGAR ]', col: '#fde68a' }
      ];

      const startY = h * 0.88 - state.creditsScroll * 44;
      hctx.textAlign = 'center';
      lines.forEach((ln, idx) => {
        const y = startY + idx * 34;
        if (y < 64 || y > h - 32) return;
        hctx.font = ln.big
          ? `900 ${Math.max(24, Math.floor(w * 0.032))}px ui-monospace, Menlo, monospace`
          : `700 ${Math.max(12, Math.floor(w * 0.0125))}px ui-monospace, Menlo, monospace`;
        hctx.fillStyle = ln.col || '#f0e9d8';
        hctx.fillText(ln.txt, cx, y);
      });
      hctx.restore();
    }
  }

  // ==================== SIMULATION STEP ====================
  function stepSim(dt) {
    state.time += dt;
    state.transitionFlash = Math.max(0, state.transitionFlash - dt * 1.15);
    state.hitFlash = Math.max(0, state.hitFlash - dt * 2.5);
    state.screenShake = Math.max(0, state.screenShake - dt * 3.0);
    state.recoil = Math.max(0, state.recoil - dt * 6.5);
    state.recoilL = Math.max(0, state.recoilL - dt * 5.2);
    state.recoilR = Math.max(0, state.recoilR - dt * 5.2);
    state.arcActiveT = Math.max(0, state.arcActiveT - dt);
    state.archShimmer = Math.max(0, state.archShimmer - dt * 1.6);
    state.fireCooldown = Math.max(0, state.fireCooldown - dt);
    state.orbCooldown = Math.max(0, state.orbCooldown - dt);
    state.statusTimer = Math.max(0, state.statusTimer - dt);
    state.flareAge += dt;

    for (let i = state.wallArcs.length - 1; i >= 0; i--) {
      state.wallArcs[i].age += dt;
      if (state.wallArcs[i].age >= state.wallArcs[i].life) state.wallArcs.splice(i, 1);
    }

    const gp = sampleArea51Gamepad(
      typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : null,
      { invertY: state.invertY, sensitivity: state.sensitivity }
    );
    const padEdge = (key) => Boolean(gp[key] && !state.prevPadBtns[key]);
    if (gp.connected !== state.gamepadConnected || gp.id !== state.gamepadId) {
      state.gamepadConnected = gp.connected;
      state.gamepadId = gp.id;
      if (gp.connected) showStatus(`GAMEPAD LINKED: ${gp.id}`, 2.2);
      syncHudText();
    }
    if (gp.connected) {
      if (padEdge('toggleOptions')) setOptionsOpen(!state.optionsOpen);
      if (padEdge('toggleInvertY')) toggleInvertY();
      if (padEdge('toggleAutoLevel')) {
        state.autoLevel = !state.autoLevel; persistPrefs();
        showStatus(state.autoLevel ? 'FLIGHT: AUTO-LEVEL ON' : 'FLIGHT: 6-DOF ZERO-G', 1.8);
        syncHudText();
      }
      if (padEdge('cycleMedium')) {
        if (state.renderMode === 0) setRenderMode(1);
        else { state.medium = (state.medium + 1) % 5; persistPrefs(); syncHudText(); }
      }
      if (padEdge('confirm')) {
        if (state.phase === 'boarding') { state.prevPadBtns.confirm = true; enterPhase('mine'); return; }
        if (state.phase === 'cutscene' || state.phase === 'credits') { state.prevPadBtns.confirm = true; advanceCutsceneOrCredits(); return; }
      }
    }
    const syncPadPrev = () => {
      state.prevPadBtns.confirm = gp.confirm;
      state.prevPadBtns.fireOrb = gp.fireOrb;
      state.prevPadBtns.flare = gp.flare;
      state.prevPadBtns.cycleMedium = gp.cycleMedium;
      state.prevPadBtns.toggleAutoLevel = gp.toggleAutoLevel;
      state.prevPadBtns.toggleInvertY = gp.toggleInvertY;
      state.prevPadBtns.toggleOptions = gp.toggleOptions;
    };

    if (state.phase === 'boarding') {
      syncPadPrev();
      state.boardingTime += dt;
      state.hellBlend = 0.0;
      const t = state.boardingTime;
      state.shutterOpen = Math.max(0, Math.min(1, (t - 0.4) / 3.0));
      state.s4Hover = Math.sin(t * 2.4) * 0.25 + Math.max(0, (t - 7.6) * 0.20);
      if (t < 3.4) {
        const p = t / 3.4;
        state.pos = [Math.sin(t * 0.7) * 0.35, 2.35, 14.0 - p * 11.5];
        state.basis = createBasis([-0.08 * (1 - p), 0.04, -1], [0, 1, 0]);
      } else if (t < 7.6) {
        const p = (t - 3.4) / 4.2;
        state.pos = [Math.sin(p * Math.PI) * 1.5, 2.2 + Math.sin(t * 7.4) * 0.07, 2.5 - p * 20.5];
        state.basis = createBasis(v3.norm(v3.sub([0, 3.6, -28.0], state.pos)), [0, 1, 0]);
      } else if (t < 11.2) {
        const p = (t - 7.6) / 3.6;
        state.canopySeal = Math.min(1, p * 1.6);
        state.pos = [0, 2.2 + p * 2.1, -18.0 - p * 8.5];
        state.basis = createBasis([0, -0.05 - p * 0.22, -1], [0, 1, 0]);
        audio.updateAmbient({ baseHz: 38 + p * 34, harmRatio: 1.5, level: 0.14 });
      } else {
        enterPhase('mine');
        return;
      }
      syncHudText();
      return;
    }

    const k = state.keys;
    if (state.phase === 'mine' && state.maze) {
      state.flux = Math.min(S4_SPORT_BASELINE.maxFlux, state.flux + dt * S4_SPORT_BASELINE.fluxRegen);
      state.archClear = Math.min(1.0, state.archClear + dt * 0.55);

      chinRig.update(dt, state.time, {
        recoilL: state.recoilL,
        recoilR: state.recoilR,
        recoil: state.recoil,
        onMorphLock: () => audio.playMorphLock()
      });

      const yKeySign = state.invertY ? -1 : 1;
      let pitchIn = ((k['ArrowUp'] ? 1 : 0) - (k['ArrowDown'] ? 1 : 0)) * yKeySign;
      let yawIn = (k['ArrowLeft'] ? 1 : 0) - (k['ArrowRight'] ? 1 : 0);
      let rollIn = (k['KeyQ'] ? 1 : 0) - (k['KeyE'] ? 1 : 0);

      if (state.lookMode === 'tethered' && !state.pointerLocked && state.mouseActive && !state.optionsOpen && state.cameraMode !== CAMERA_MODES.ORBIT) {
        const tLook = computeTetheredLook(state.mouseX, state.mouseY, { invertY: state.invertY, sensitivity: state.sensitivity });
        yawIn += tLook.yawRate;
        pitchIn += tLook.pitchRate;
      }
      if (gp.connected) { yawIn += gp.yaw; pitchIn += gp.pitch; rollIn += gp.roll; }

      state.angVel[0] += (pitchIn * S4_SPORT_BASELINE.pitchRate - state.angVel[0]) * Math.min(1, dt * 8.5);
      state.angVel[1] += (yawIn * S4_SPORT_BASELINE.yawRate - state.angVel[1]) * Math.min(1, dt * 8.5);
      state.angVel[2] += (rollIn * S4_SPORT_BASELINE.rollRate - state.angVel[2]) * Math.min(1, dt * 7.5);
      state.basis = rotateBasis6DOF(state.basis, state.angVel[0] * dt, state.angVel[1] * dt, state.angVel[2] * dt);

      if (state.autoLevel) {
        const rollErr = v3.dot([0, 1, 0], state.basis.right);
        state.basis = rotateBasis6DOF(state.basis, 0, 0, -rollErr * dt * 2.4);
      }

      const thrustIn = Math.max(-1, Math.min(1, ((k['KeyW'] ? 1 : 0) - (k['KeyS'] ? 1 : 0)) + (gp.connected ? gp.thrust : 0)));
      const strafeIn = Math.max(-1, Math.min(1, ((k['KeyD'] ? 1 : 0) - (k['KeyA'] ? 1 : 0)) + (gp.connected ? gp.strafe : 0)));
      const vertIn = Math.max(-1, Math.min(1, (((k['Space'] || k['KeyR']) ? 1 : 0) - ((k['ShiftLeft'] || k['ShiftRight'] || k['ControlLeft']) ? 1 : 0)) + (gp.connected ? gp.vert : 0)));

      const wish = v3.add(v3.add(v3.scale(state.basis.fwd, thrustIn), v3.scale(state.basis.right, strafeIn)), v3.scale(state.basis.up, vertIn));
      state.vel = v3.scale(v3.add(state.vel, v3.scale(wish, S4_SPORT_BASELINE.accel * dt)), Math.exp(-dt * S4_SPORT_BASELINE.damping));

      const prevPos = [...state.pos];
      const baseSdfFn = (state.currentFloor === 1 && floorRig && floorRig.carvedRig && floorRig.carvedRig.sdfField)
        ? (_, p) => -floorRig.carvedRig.sdfField.evalFullSDF(p[0], p[1], p[2])
        : evalTreeMazeSDF;
      const col = resolveNonEuclideanCollision(state.maze, state.pos, state.vel, dt, S4_SPORT_BASELINE.shipRadius, state.anomalyState, baseSdfFn);
      state.pos = col.pos;
      state.vel = col.vel;
      if (col.hitWall && col.impactSpeed > 5.0) {
        state.screenShake = Math.min(1.0, col.impactSpeed * 0.06);
        state.archShimmer = Math.min(1.0, state.archShimmer + 0.45);
        saucerRig.triggerShieldHit([0, 0.15, -1], Math.min(1.1, col.impactSpeed * 0.08));
        if (atmoFxRig) atmoFxRig.triggerImpactDust(state.pos, [0, -1, 0], Math.min(1.2, col.impactSpeed * 0.1));
        audio.playHullThud(col.impactSpeed * 0.08);
        audio.playRockfallDebris(state.pos, Math.min(1.15, col.impactSpeed * 0.09));
      }

      const anRes = stepNonEuclideanAnomaly({
        maze: state.maze,
        anomalyState: state.anomalyState,
        prevPos,
        pos: state.pos,
        basis: state.basis,
        bolts: state.bolts,
        sealAlive: state.sealAlive,
        bossPhase: state.boss ? state.boss.phase : 1,
        bossAlive: Boolean(state.boss && state.boss.alive),
        dt
      });
      const preSeamPos = [...state.pos];
      state.pos = anRes.pos;
      if (anRes.seamCrossed) {
        const jumpDx = state.pos[0] - preSeamPos[0];
        const jumpDy = state.pos[1] - preSeamPos[1];
        const jumpDz = state.pos[2] - preSeamPos[2];
        if (state.maze.anomaly && state.maze.anomaly.type === 'monolith_portal' && Math.hypot(jumpDx, jumpDy, jumpDz) > 25) {
          applyCameraPortalOffset(state.camState, jumpDx, jumpDy, jumpDz);
        } else if (state.maze.anomaly && state.maze.anomaly.type === 'klein_corridor' && Math.abs(jumpDz) > 12) {
          applyCameraKleinWrap(state.camState, preSeamPos, state.pos, jumpDz, true);
        }
        audio.pulseRealityShift(anRes.intensity);
        state.archShimmer = Math.max(state.archShimmer, 0.55 * anRes.intensity);
        if (state.anomalyState && state.anomalyState.hintText) {
          showStatus(state.anomalyState.hintText, 3.2);
        }
      }

      // Drive procedural S-4 Saucer banking springs, Element-115 gravity amplifier gimbals, & heat telemetry
      const spdNow = v3.len(state.vel);
      state.lastFlight = {
        thrust: thrustIn,
        strafe: strafeIn,
        vert: vertIn,
        yawRate: state.angVel[1],
        pitchRate: state.angVel[0],
        speed: spdNow,
        boost: Math.max(0, Math.min(1.0, (spdNow - 14) / 14)),
        damageHeat: Math.max(0, Math.min(1.0, (S4_SPORT_BASELINE.maxShield - state.shield) / S4_SPORT_BASELINE.maxShield))
      };
      saucerRig.update(dt, state.time, state.lastFlight);
      saucerRig.syncToShip(state.pos, state.basis);

      // Step 3rd-person SDF-clamped chase / wide / orbit camera & world-space aim convergence
      const camSdfFn = (p) => evalNonEuclideanSDF(state.maze, p, state.anomalyState, baseSdfFn);
      const orbDelta = (state.orbitDrag.dYaw || state.orbitDrag.dPitch || state.orbitDrag.dZoom)
        ? { dYaw: state.orbitDrag.dYaw, dPitch: state.orbitDrag.dPitch, dZoom: state.orbitDrag.dZoom }
        : null;
      state.orbitDrag.dYaw = 0;
      state.orbitDrag.dPitch = 0;
      state.orbitDrag.dZoom = 0;
      state.camFrame = stepThirdPersonCamera({
        camState: state.camState,
        shipPos: state.pos,
        shipVel: state.vel,
        shipBasis: state.basis,
        prefs: getCamPrefs(),
        dt,
        sdfFn: camSdfFn,
        orbitDelta: orbDelta
      });

      // Step Stratum I & II reactive downwash dust, ballast flicker, beacons, survey lasers & impact dust falls
      if (atmoFxRig) {
        const atmoCamPos = (isThirdPersonActive() && state.camFrame) ? state.camFrame.pos : state.pos;
        const ampThrottle = Math.min(1.5, 0.35 + Math.abs(thrustIn) * 0.55 + Math.abs(vertIn) * 0.45 + state.lastFlight.boost * 0.65);
        atmoFxRig.update(dt, state.time, { pos: state.pos, vel: state.vel, basis: state.basis, throttle: ampThrottle }, atmoCamPos);
      }

      const aimTargets = [];
      for (const dr of state.drones) if (dr.alive) aimTargets.push({ pos: dr.pos, radius: dr.r + 1.2 });
      if (state.boss && state.boss.alive) aimTargets.push({ pos: state.boss.pos, radius: state.boss.r + 1.8 });
      if (state.sealAlive && state.maze.sealPos) aimTargets.push({ pos: state.maze.sealPos, radius: 5.2 });
      const aimRes = computeAimConvergencePoint({
        shipPos: state.pos,
        shipBasis: state.basis,
        maxDist: 95,
        sdfFn: camSdfFn,
        targets: aimTargets
      });
      state.aimPoint = aimRes.point;
      state.aimHitKind = aimRes.hitKind;

      // Record persistent world-space radar breadcrumb trail (never cleared on 5-corner ring turns!)
      if (state.radarTrail) {
        const lastPt = state.radarTrail[state.radarTrail.length - 1];
        if (!lastPt || v3.len(v3.sub(state.pos, lastPt)) >= 2.6) {
          state.radarTrail.push([...state.pos]);
          if (state.radarTrail.length > 180) state.radarTrail.shift();
        }
      }

      if (state.mouseDownLeft || (gp.connected && gp.firePrimary)) fireActiveWeapon();
      if (gp.connected && padEdge('fireOrb')) fireSingularityOrb();
      if (gp.connected && padEdge('flare')) dropFlare();
      syncPadPrev();

      // Side-branch Element-115 Recharge Pickups
      for (const pk of state.pickups) {
        if (!pk.collected && v3.len(v3.sub(state.pos, pk.pos)) < 4.5) {
          pk.collected = true;
          state.shield = Math.min(S4_SPORT_BASELINE.maxShield, state.shield + pk.shieldRestore);
          state.orbs = Math.min(14, state.orbs + pk.orbsGrant);
          state.score += 500;
          audio.playPickup();
          showStatus(`E-115 CACHE ABSORBED // +${pk.shieldRestore} SHLD • +${pk.orbsGrant} ORBS`, 2.2);
        }
      }

      // Check Unlocked Floor Warp Portal / Floor 5 Containment Landing Portal!
      const warpDist = state.maze.isBossFloor ? 16.5 : 8.5;
      if (state.portalUnlocked && anRes.portalReady && v3.len(v3.sub(state.pos, state.maze.portalPos)) < warpDist) {
        state.floorsCleared = Math.max(state.floorsCleared, state.currentFloor);
        if (state.currentFloor < 5) {
          loadProceduralFloor(state.currentFloor + 1);
        } else {
          completeMission({ nextMode: 'abyss_arpg', revealId: 'abyss_arpg_landing' });
        }
        return;
      }

      // Floor 5 Boss AI: ARCHON MALAKOR (3-Phase Articulated Breach Warden inside 110x110x110 Escher Cube!)
      if (state.boss && state.boss.alive) {
        const b = state.boss;
        b.hitT = Math.max(0, b.hitT - dt * 4);
        b.shockCrawl = Math.max(0, (b.shockCrawl || 0) - dt * 1.15);
        const hpFrac = b.hp / b.maxHp;
        b.phase = hpFrac <= 0.32 ? 3 : (hpFrac <= 0.66 ? 2 : 1);
        const spd = b.phase === 3 ? 1.05 : (b.phase === 2 ? 0.72 : 0.48);
        b.orbitAng += dt * spd;
        const tx = Math.sin(b.orbitAng) * 18.5;
        const ty = 1.5 + Math.cos(b.orbitAng * 1.4) * 8.5;
        const tz = -68 + Math.cos(b.orbitAng * 0.8) * 14.0;
        b.pos[0] += (tx - b.pos[0]) * Math.min(1, dt * 1.9);
        b.pos[1] += (ty - b.pos[1]) * Math.min(1, dt * 1.9);
        b.pos[2] += (tz - b.pos[2]) * Math.min(1, dt * 1.9);

        b.fireT -= dt;
        if (b.fireT <= 0) {
          b.fireT = b.phase === 3 ? 1.15 : (b.phase === 2 ? 1.55 : 2.0);
          const aim = v3.norm(v3.sub(state.pos, b.pos));
          if (state.bolts.length >= 26) state.bolts.shift();
          state.bolts.push({ pos: v3.add(b.pos, v3.scale(aim, 6.2)), vel: v3.scale(aim, 30.0), kind: 'enemy', hell: true, r: 0.75, dmg: 12, life: 3.4, age: 0 });
        }
        if (b.phase >= 2) {
          b.novaT -= dt;
          if (b.novaT <= 0) {
            b.novaT = b.phase === 3 ? 3.2 : 4.6;
            const aim = v3.norm(v3.sub(state.pos, b.pos));
            const side = v3.norm(v3.cross(aim, [0, 1, 0]));
            for (const spread of [-0.28, 0, 0.28]) {
              const dirV = v3.norm(v3.add(aim, v3.scale(side, spread)));
              if (state.bolts.length >= 26) state.bolts.shift();
              state.bolts.push({ pos: v3.add(b.pos, v3.scale(dirV, 6.0)), vel: v3.scale(dirV, 26.0), kind: 'enemy', hell: true, r: 0.65, dmg: 10, life: 3.2, age: 0 });
            }
            audio.playEnemyFire(true, b.pos);
          }
        }
      }

      // Enemy Drones / Abyssal Sentinels AI
      let nearHostileHeat = (state.boss && state.boss.alive) ? 0.65 : 0;
      for (const dr of state.drones) {
        if (!dr.alive) continue;
        dr.hitT = Math.max(0, dr.hitT - dt * 4);
        dr.shockCrawl = Math.max(0, (dr.shockCrawl || 0) - dt * 1.15);
        const tx = dr.home[0] + Math.sin(state.time * 0.9 + dr.phase) * 3.0;
        const ty = dr.home[1] + Math.cos(state.time * 1.2 + dr.phase) * 1.8;
        const tz = dr.home[2] + Math.cos(state.time * 0.7 + dr.phase) * 2.6;
        dr.pos[0] += (tx - dr.pos[0]) * Math.min(1, dt * 1.8);
        dr.pos[1] += (ty - dr.pos[1]) * Math.min(1, dt * 1.8);
        dr.pos[2] += (tz - dr.pos[2]) * Math.min(1, dt * 1.8);

        const toP = v3.sub(state.pos, dr.pos);
        const distP = v3.len(toP);
        if (distP < 38.0) nearHostileHeat = Math.max(nearHostileHeat, Math.max(0, 1 - distP / 38.0) * 0.65);
        if (distP < 36.0 && distP > 5.0) {
          dr.fireT -= dt;
          if (dr.fireT <= 0) {
            dr.fireT = (dr.type === 2 ? 2.0 : 2.5) + Math.random() * 1.4;
            const aim = v3.norm(toP);
            if (state.bolts.length >= 26) state.bolts.shift();
            state.bolts.push({ pos: v3.add(dr.pos, v3.scale(aim, dr.r + 0.6)), vel: v3.scale(aim, 25.0), kind: 'enemy', hell: dr.type === 2, r: 0.46, dmg: 8, life: 2.8, age: 0 });
            audio.playEnemyFire(dr.type === 2, dr.pos);
          }
        }
      }

      // Continuous Segment-Checked Projectiles & Combat (ZERO tunneling past Seals, Boss, or Drones!)
      for (let i = state.bolts.length - 1; i >= 0; i--) {
        const b = state.bolts[i];
        b.life -= dt;
        b.age = (b.age || 0) + dt;
        const prevPos = b.pos;
        b.pos = v3.add(b.pos, v3.scale(b.vel, dt));

        if (b.kind === 'enemy') {
          if (distPointToSegment(state.pos, prevPos, b.pos) < 1.9 + b.r * 0.5) {
            state.shield = Math.max(10, state.shield - b.dmg);
            state.hitFlash = 0.85;
            state.screenShake = 0.65;
            state.archShimmer = 0.95;
            state.combatHeat = Math.min(1.0, (state.combatHeat || 0) + 0.35);
            const hitVec = v3.sub(b.pos, state.pos);
            const locHit = [
              v3.dot(hitVec, state.basis.right),
              v3.dot(hitVec, state.basis.up),
              -v3.dot(hitVec, state.basis.fwd)
            ];
            saucerRig.triggerShieldHit(locHit, 1.25);
            audio.playHullThud(0.85);
            state.bolts.splice(i, 1);
            continue;
          }
        } else {
          const isElectric = b.kind === 'lance' || b.kind === 'laser';
          const isHeavyOrb = b.kind === 'orb' || b.kind === 'missile';

          // 1. Floor Seal Lock Node (Floors 1..4)
          if (state.sealAlive && state.maze.sealPos && distPointToSegment(state.maze.sealPos, prevPos, b.pos) < 5.2 + b.r) {
            if (isHeavyOrb) { audio.playOrbImpact(b.pos); state.screenShake = 0.72; }
            applyDirectDamageToTarget(null, 'seal', b.dmg, isElectric);
            state.bolts.splice(i, 1);
            continue;
          }

          // 2. Floor 5 Boss: ARCHON MALAKOR
          if (state.boss && state.boss.alive && distPointToSegment(state.boss.pos, prevPos, b.pos) < state.boss.r + b.r + 0.8) {
            if (isHeavyOrb) { audio.playOrbImpact(b.pos); state.screenShake = 0.75; }
            applyDirectDamageToTarget(state.boss, 'boss', b.dmg, isElectric);
            state.bolts.splice(i, 1);
            continue;
          }

          // 3. Enemies
          let hitDrone = false;
          for (const dr of state.drones) {
            if (!dr.alive) continue;
            if (distPointToSegment(dr.pos, prevPos, b.pos) < dr.r + b.r + 0.75) {
              hitDrone = true;
              if (isHeavyOrb) { audio.playOrbImpact(b.pos); state.screenShake = 0.72; }
              applyDirectDamageToTarget(dr, 'drone', b.dmg, isElectric);
              break;
            }
          }
          if (hitDrone) { state.bolts.splice(i, 1); continue; }
        }

        // Tunnel wall collision: Scatter-Prism ricochets! Tachyon Lance crackles & fizzles! Singularity Orb blasts!
        const wallDist = evalNonEuclideanSDF(state.maze, b.pos, state.anomalyState, evalTreeMazeSDF);
        if (wallDist < 0.25) {
          if (b.kind === 'prism' && (b.bounces || 0) > 0) {
            const n = estimateMazeNormal(b.pos);
            const vn = v3.dot(b.vel, n);
            if (vn < 0) {
              b.vel = v3.sub(b.vel, v3.scale(n, 2 * vn));
            }
            b.pos = v3.add(prevPos, v3.scale(n, 0.35));
            b.bounces--;
            audio.playPrismBounce(b.pos);
            continue;
          }
          if (b.kind === 'lance' || b.kind === 'laser') {
            spawnWallFizzle(b.pos);
          } else if (b.kind === 'orb' || b.kind === 'missile') {
            audio.playOrbImpact(b.pos);
            audio.playRockfallDebris(b.pos, 1.25);
            state.screenShake = 0.55;
            spawnDebrisBurst(b.pos, 10);
          }
          state.bolts.splice(i, 1);
          continue;
        }
        if (b.life <= 0) {
          state.bolts.splice(i, 1);
        }
      }

      if (floorRig) {
        for (const d of floorRig.debrisPool) {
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
      }

      // Smooth combat heat & live 3D Spatial Acoustics + S-4 Propulsion/Downwash + Adaptive Score update!
      const fireHeatBoost = (state.mouseDownLeft || state.bolts.length > 0) ? 0.32 : 0;
      const targetHeat = Math.min(1.0, Math.max(nearHostileHeat, fireHeatBoost));
      const heatRate = targetHeat > state.combatHeat ? 2.4 : 0.28;
      state.combatHeat += (targetHeat - state.combatHeat) * Math.min(1, dt * heatRate);

      const shipWallClearance = Math.max(0.5, camSdfFn(state.pos));
      const shipFloorProbe = Math.max(0.5, camSdfFn([state.pos[0], state.pos[1] - 2.6, state.pos[2]]) + 2.6);
      const activeAudioCamPos = (isThirdPersonActive() && state.camFrame) ? state.camFrame.pos : state.pos;
      const activeAudioCamFwd = (isThirdPersonActive() && state.camFrame) ? state.camFrame.fwd : state.basis.fwd;
      const activeAudioCamUp = (isThirdPersonActive() && state.camFrame) ? state.camFrame.up : state.basis.up;
      audio.updateFrame(dt, state.time, {
        floorNum: state.currentFloor,
        phase: state.phase,
        combatHeat: state.combatHeat,
        bossPhase: (state.boss && state.boss.alive) ? state.boss.phase : 1,
        listenerPos: activeAudioCamPos,
        listenerFwd: activeAudioCamFwd,
        listenerUp: activeAudioCamUp,
        activePropulsion: true,
        flight: {
          speed: state.lastFlight.speed,
          thrust: state.lastFlight.thrust,
          strafe: state.lastFlight.strafe,
          vert: state.lastFlight.vert,
          yawRate: state.lastFlight.yawRate,
          boost: state.lastFlight.boost,
          wallDist: shipWallClearance,
          floorDist: shipFloorProbe
        }
      });
      if (state.morph > 0.32) {
        const beatPos = state.time * 0.72;
        const beatIdx = Math.floor(beatPos);
        const beatFrac = beatPos - beatIdx;
        const beatStr = Math.min(1.0, (state.morph - 0.32) / 0.68);
        if (beatFrac >= 0.12 && state.lastBeatIdx !== beatIdx) {
          state.lastBeatIdx = beatIdx;
          audio.playHeartbeat(false, beatStr);
        }
        if (beatFrac >= 0.29 && state.lastBeatDub !== beatIdx) {
          state.lastBeatDub = beatIdx;
          audio.playHeartbeat(true, beatStr);
        }
      }
      syncHudText();
    } else if (state.phase === 'cascade') {
      // PHASE 2: BASIC FIRST-PERSON WALKING ENGINE — PUSH TEST CART INTO ANTI-MASS BEAM (HL1 HOMAGE!)
      syncPadPrev();
      const walkIn = Math.max(-1, Math.min(1, (((k['KeyW'] || k['ArrowUp']) ? 1 : 0) - ((k['KeyS'] || k['ArrowDown']) ? 1 : 0)) + (gp.connected ? gp.thrust : 0)));
      const strafe = Math.max(-1, Math.min(1, (((k['KeyD'] || k['ArrowRight']) ? 1 : 0) - ((k['KeyA'] || k['ArrowLeft']) ? 1 : 0)) + (gp.connected ? gp.strafe : 0)));

      if (gp.connected && (Math.abs(gp.yaw) > 0.001 || Math.abs(gp.pitch) > 0.001)) {
        state.walkYaw -= gp.yaw * 1.45 * dt;
        state.walkPitch = Math.max(-0.72, Math.min(0.82, state.walkPitch + gp.pitch * 1.25 * dt));
      } else if (state.lookMode === 'tethered' && !state.pointerLocked && !state.optionsOpen) {
        const ySign = state.invertY ? 1 : -1;
        const tgtYaw = state.mouseActive ? state.mouseX * 0.72 * state.sensitivity : 0;
        const tgtPitch = state.mouseActive ? Math.max(-0.68, Math.min(0.75, state.mouseY * ySign * 0.45 * state.sensitivity + 0.04)) : 0.04;
        state.walkYaw += (tgtYaw - state.walkYaw) * Math.min(1, dt * 4.5);
        state.walkPitch += (tgtPitch - state.walkPitch) * Math.min(1, dt * 4.0);
      }

      const sy = Math.sin(state.walkYaw), cy = Math.cos(state.walkYaw);
      const fwdX = sy, fwdZ = -cy;
      const rightX = cy, rightZ = sy;
      const speed = 6.2;
      let nx = state.walkPos[0] + (fwdX * walkIn + rightX * strafe) * speed * dt;
      let nz = state.walkPos[2] + (fwdZ * walkIn + rightZ * strafe) * speed * dt;

      // Clamp cleanly inside circular Anti-Mass Spectrometer Chamber (center z = -4, radius 19)
      const dxC = nx, dzC = nz + 4;
      const distC = Math.hypot(dxC, dzC);
      if (distC > 18.8) { nx = (dxC / distC) * 18.8; nz = -4 + (dzC / distC) * 18.8; }

      // Physical Test-Cart Pushing Collision (Gordon Freeman HL1 style!)
      if (!state.cascadeTriggered) {
        const nearRail = Math.abs(nx) < 1.95;
        const behindCart = nz > state.cartZ + 0.8 && nz < state.cartZ + 3.2;
        if (nearRail && behindCart && nz < state.cartZ + 2.55) {
          const pushDelta = (state.cartZ + 2.55) - nz;
          state.cartZ = Math.max(-5.3, state.cartZ - pushDelta * 0.72);
          nz = state.cartZ + 2.55;
          if (Math.abs(state.cartZ - state.lastCartClickZ) > 0.75) {
            state.lastCartClickZ = state.cartZ;
            audio.playCartClick();
          }
          if (state.cartZ <= -5.15) {
            state.cascadeTriggered = true;
            state.cascadeTimer = 0;
            state.transitionFlash = 0.65;
            state.screenShake = 1.0;
            audio.playCascade(false);
            showStatus('DIMENSIONAL CASCADE INITIATED // SEALING PORTAL TO HELL!', 5.0);
          }
        }
      } else {
        state.cascadeTimer += dt;
        state.screenShake = state.cascadeTimer < 3.8 ? Math.min(1.0, 0.45 + Math.sin(state.time * 18) * 0.35) : Math.max(0, 1 - (state.cascadeTimer - 3.8));
        // Colossal Hell Portal violently implodes and seals shut!
        state.portalScale = Math.max(0.001, 1.0 - Math.pow(Math.min(1, state.cascadeTimer / 3.8), 2.2));
        if (state.cascadeTimer > 3.6 && state.cascadeTimer < 4.1) {
          state.transitionFlash = Math.min(1.0, (state.cascadeTimer - 3.6) * 2.2);
          audio.playCascade(true);
        }
        if (state.cascadeTimer >= 5.2) {
          completeMission({ nextMode: 'abyss_arpg', revealId: 'abyss_arpg_landing' });
          return;
        }
      }

      const moved = Math.hypot(nx - state.walkPos[0], nz - state.walkPos[2]);
      if (moved > 0.003) {
        state.walkBob += dt * 7.8;
        const sgn = Math.sin(state.walkBob) >= 0 ? 1 : -1;
        if (sgn !== state.lastStepSign && sgn > 0) audio.playFootstep();
        state.lastStepSign = sgn;
      }
      state.walkPos = [nx, 2.25 + Math.sin(state.walkBob) * 0.08 * (moved > 0.003 ? 1 : 0.1), nz];
      state.pos = [...state.walkPos];
      const cp = Math.cos(state.walkPitch), sp = Math.sin(state.walkPitch);
      state.basis = createBasis([sy * cp, sp, -cy * cp], [0, 1, 0]);
      syncHudText();
    } else if (state.phase === 'cutscene') {
      syncPadPrev();
      state.cutsceneT += dt;
      if (state.cutsceneIdx === 0) {
        // Epilogue 1: Gliding out over Vault 18 catwalk gazing up at the Inverted 3D USS Enterprise!
        const p = Math.min(1, state.cutsceneT / 5.5);
        state.pos = [Math.sin(p * 1.4) * 1.8, 2.25, -52 - p * 26];
        state.basis = createBasis([0, 0.24 + p * 0.06, -0.96], [0, 1, 0]);
      } else if (state.cutsceneIdx === 1) {
        // Epilogue 2: Groom Lake exterior dawn — Hangar 18 shutter slowly sealing shut behind parked F-14A!
        const p = Math.min(1, state.cutsceneT / 5.5);
        state.shutterOpen = Math.max(0, 0.72 * (1 - p));
        state.pos = [2.5 - p * 4.0, 2.8, 12.5 + p * 3.5];
        state.basis = createBasis(v3.norm(v3.sub([-3.5, 4.0, -10.0], state.pos)), [0, 1, 0]);
      } else {
        // Epilogue 3: Eyes-Only Debrief over serene Vault 18 carrier silhouette
        state.pos = [0, 3.0, -76];
        state.basis = createBasis([0, 0.26, -0.96], [0, 1, 0]);
      }
      if (state.cutsceneT >= 6.0) advanceCutsceneOrCredits();
      syncHudText();
    } else if (state.phase === 'credits') {
      syncPadPrev();
      state.creditsScroll += dt;
      // Orbit slowly around the Vault 18 Inverted USS Enterprise during rolling credits!
      const ang = state.time * 0.14;
      state.pos = [Math.sin(ang) * 18, 8.0 + Math.sin(ang * 0.6) * 3.0, -82 + Math.cos(ang) * 8];
      state.basis = createBasis(v3.norm(v3.sub([0, 25, -126], state.pos)), [0, 1, 0]);
    }
  }

  // ==================== RENDER 2-PASS PROCEDURAL SKETCHBOOK ====================
  const tmpMat4 = new THREE.Matrix4();
  const tmpRight = new THREE.Vector3();
  const tmpUp = new THREE.Vector3();
  const tmpBack = new THREE.Vector3();
  const tmpAimProj = new THREE.Vector3();

  function render() {
    const tpActive = isThirdPersonActive() && Boolean(state.camFrame && state.camFrame.isThirdPerson);
    const activeCamPos = tpActive ? state.camFrame.pos : state.pos;
    const activeCamRight = tpActive ? state.camFrame.right : state.basis.right;
    const activeCamUp = tpActive ? state.camFrame.up : state.basis.up;
    const activeCamFwd = tpActive ? state.camFrame.fwd : state.basis.fwd;

    tmpRight.set(activeCamRight[0], activeCamRight[1], activeCamRight[2]);
    tmpUp.set(activeCamUp[0], activeCamUp[1], activeCamUp[2]);
    tmpBack.set(-activeCamFwd[0], -activeCamFwd[1], -activeCamFwd[2]);
    tmpMat4.makeBasis(tmpRight, tmpUp, tmpBack);
    camera.quaternion.setFromRotationMatrix(tmpMat4);
    camera.position.set(activeCamPos[0], activeCamPos[1], activeCamPos[2]);
    camera.updateMatrixWorld();

    const flareInt = state.flareAge < 12 ? Math.max(0, 1 - state.flareAge / 12) : 0;
    const hBend = (state.phase === 'mine' && state.anomalyState) ? state.anomalyState.horizonBend : 0.0;
    for (const am of mats.animatedMaterials) am.uniforms.uTime.value = state.time;
    for (const sm of mats.surfaceMaterials) {
      sm.uniforms.uShipLightPos.value.copy(camera.position);
      sm.uniforms.uFlarePos.value.set(state.flarePos[0], state.flarePos[1], state.flarePos[2]);
      sm.uniforms.uFlareInt.value = flareInt;
      if (sm.uniforms.uHorizonBend) sm.uniforms.uHorizonBend.value = hBend;
    }

    let activeScene;
    if (state.phase === 'boarding' || (state.phase === 'cutscene' && state.cutsceneIdx === 1)) {
      activeScene = boardingRig.scene;
      boardingRig.shutter.position.y = 7.5 + state.shutterOpen * 12.0;
      boardingRig.s4.group.position.y = 3.55 + state.s4Hover;
      if (boardingRig.s4.saucer) {
        boardingRig.s4.saucer.update(0.016, state.time, { thrust: 0, strafe: 0, vert: 0.28, speed: 0, boost: 0.18 });
        boardingRig.s4.group.rotation.y = state.time * 0.22;
      } else {
        boardingRig.s4.ampGroup.rotation.y = state.time * 0.85;
      }
    } else if (state.phase === 'mine' && floorRig) {
      activeScene = floorRig.scene;
      mats.hellPortal.uniforms.uStabilized.value = state.portalUnlocked ? 1.0 : 0.0;
      floorRig.shipLight.position.set(state.pos[0], state.pos[1], state.pos[2]);

      const hbCyc = (state.time * 0.72) % 1;
      const hb = Math.exp(-Math.pow((hbCyc - 0.14) * 14, 2)) + 0.68 * Math.exp(-Math.pow((hbCyc - 0.31) * 16, 2));

      const baseFov = (state.camFrame && Number.isFinite(state.camFrame.fov)) ? state.camFrame.fov : (state.camFov || 74);
      const nextFov = baseFov + (state.shaderFx.trip > 0.05 ? hb * 2.6 * state.shaderFx.trip : 0);
      if (Math.abs(camera.fov - nextFov) > 0.04) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }

      for (const tg of floorRig.turbines) tg.rotation.y = state.time * 1.15;
      for (const bz of floorRig.braziers) {
        bz.mesh.rotation.z = Math.sin(state.time * 1.1 + bz.phase) * 0.05;
        bz.mesh.rotation.x = Math.cos(state.time * 0.85 + bz.phase) * 0.04;
      }

      if (floorRig.wallEyeMeshes) {
        for (const we of floorRig.wallEyeMeshes) {
          we.group.lookAt(camera.position);
          const sc = we.baseScale * (1.0 + hb * 0.12 * state.shaderFx.peristalsis + Math.sin(state.time * 2.1 + we.phase) * 0.04);
          we.group.scale.setScalar(sc);
        }
      }
      if (floorRig.tendrilMeshes) {
        for (const td of floorRig.tendrilMeshes) {
          td.mesh.position.x = td.baseX + Math.sin(state.time * 1.6 + td.phase) * 0.28;
        }
      }

      if (floorRig.sealGroup) {
        floorRig.sealGroup.visible = state.sealAlive;
        if (state.sealAlive) {
          floorRig.sealCore.rotation.set(state.time * 0.9, state.time * 1.3, 0);
          floorRig.sealRing1.rotation.set(0.7, state.time * 0.8, 0);
          floorRig.sealRing2.rotation.set(-state.time * 0.65, 0.5, 0);
        }
      }
      floorRig.portalGroup.rotation.z = state.time * 0.22;
      floorRig.portalInnerRing.material = state.portalUnlocked ? mats.beacon : mats.hellEmber;

      // Animate Non-Euclidean Set-Piece Rigs (Floors 2..4)
      const an = state.maze ? state.maze.anomaly : null;
      const ast = state.anomalyState;
      const ar = floorRig.anomalyRig;
      if (an && ast && ar) {
        if (an.type === 'five_corner') {
          if (ar.drillBit) ar.drillBit.rotation.y = state.time * 4.5;
          if (ar.bulkheadGroup) {
            const targetY = (ar.bulkheadBaseY || 0) + (ast.unlockedBay5 ? 12.5 : 0.0);
            ar.bulkheadGroup.position.y += (targetY - ar.bulkheadGroup.position.y) * 0.14;
            ar.bulkheadGroup.visible = !ast.unlockedBay5 || Math.abs(targetY - ar.bulkheadGroup.position.y) > 0.25;
          }
          if (ar.guideCableMat) {
            ar.guideCableMat.opacity = ast.hintActive ? (0.58 + 0.36 * Math.sin(state.time * 6.0)) : 0.16;
          }
        } else if (an.type === 'monolith_portal') {
          if (ar.guideCableMat) {
            ar.guideCableMat.opacity = ast.hintActive ? (0.58 + 0.36 * Math.sin(state.time * 6.0)) : 0.16;
          }
        } else if (an.type === 'klein_corridor') {
          if (ar.corridorGroup) {
            ar.corridorGroup.rotation.z = ast.parity * Math.PI;
          }
          floorRig.portalGroup.visible = Boolean(ast.portalRevealed);
          if (ar.guideCableMat) {
            const pulseCable = ast.hintActive || (ast.parity === 1 && !ast.portalRevealed);
            ar.guideCableMat.opacity = pulseCable ? (0.55 + 0.38 * Math.sin(state.time * 6.5)) : 0.18;
          }
        }
      } else {
        floorRig.portalGroup.visible = true;
      }

      for (let i = 0; i < floorRig.pickupMeshes.length; i++) {
        const pk = state.pickups[i];
        const pm = floorRig.pickupMeshes[i];
        pm.visible = Boolean(pk && !pk.collected);
        if (pm.visible) {
          pm.rotation.y = state.time * 1.6 + i;
          pm.position.y = pk.pos[1] + Math.sin(state.time * 2.5 + i) * 0.45;
        }
      }

      if (floorRig.bossRig && state.boss) {
        floorRig.bossRig.group.visible = state.boss.alive;
        if (state.boss.alive) {
          floorRig.bossRig.group.position.set(state.boss.pos[0], state.boss.pos[1], state.boss.pos[2]);
          floorRig.bossRig.group.lookAt(camera.position);
          const spin = state.boss.phase === 3 ? 2.4 : (state.boss.phase === 2 ? 1.4 : 0.75);
          floorRig.bossRig.ringA.rotation.z = state.time * spin;
          floorRig.bossRig.ringB.rotation.set(state.time * spin * 0.7, state.time * 0.9, 0);
          floorRig.bossRig.wingGroup.rotation.z = Math.sin(state.time * 2.4) * 0.22;
        }
      }

      floorRig.flareLight.intensity = flareInt * 3.0;
      floorRig.flareLight.position.set(state.flarePos[0], state.flarePos[1], state.flarePos[2]);
      floorRig.flareMesh.visible = flareInt > 0.02;
      floorRig.flareMesh.position.copy(floorRig.flareLight.position);

      for (let i = 0; i < floorRig.droneMeshes.length; i++) {
        const d = state.drones[i];
        const m = floorRig.droneMeshes[i];
        m.visible = Boolean(d && d.alive);
        if (m.visible) {
          m.position.set(d.pos[0], d.pos[1], d.pos[2]);
          m.lookAt(camera.position);
          m.scale.setScalar(d.type === 2 ? 1.18 : (d.type === 1 ? 1.1 : 0.96));
        }
      }
      chinRig.syncToCamera(state.pos, state.basis);

      // Update multi-variant procedural projectiles (Teardrop-Diamond Lance, Amber Prism, Black-Hole Orb, Enemy Shard)
      const activeLanceBolts = [];
      for (let i = 0; i < floorRig.boltMeshes.length; i++) {
        const b = state.bolts[i];
        const m = floorRig.boltMeshes[i];
        m.visible = Boolean(b);
        if (b) {
          const ud = m.userData;
          m.position.set(b.pos[0], b.pos[1], b.pos[2]);
          const isLance = b.kind === 'lance' || b.kind === 'laser';
          const isPrism = b.kind === 'prism';
          const isOrb = b.kind === 'orb' || b.kind === 'missile';
          const isEnemy = b.kind === 'enemy';
          if (ud) {
            ud.lanceMesh.visible = isLance;
            ud.prismMesh.visible = isPrism;
            ud.orbGroup.visible = isOrb;
            ud.enemyMesh.visible = isEnemy;
            if (isLance) {
              m.lookAt(b.pos[0] + b.vel[0], b.pos[1] + b.vel[1], b.pos[2] + b.vel[2]);
              m.scale.setScalar(1.0);
              activeLanceBolts.push(b);
            } else if (isPrism) {
              m.lookAt(b.pos[0] + b.vel[0], b.pos[1] + b.vel[1], b.pos[2] + b.vel[2]);
              ud.prismMesh.rotation.z = state.time * 12.0 + (b.seed || 0);
              m.scale.setScalar(1.0);
            } else if (isOrb) {
              m.rotation.set(0, 0, 0);
              m.scale.setScalar(1.05);
              ud.ringA.rotation.set(1.15 + state.time * 3.8, 0.25 + state.time * 4.5, 0);
              ud.ringB.rotation.set(-0.95 - state.time * 4.2, 0.65 - state.time * 3.1, 0);
            } else {
              m.rotation.set(state.time * 5.0, state.time * 3.8, 0);
              m.scale.setScalar(b.r / 0.42);
            }
          }
        }
      }

      // Live Dual-Layer 3D Electricity (Soft Purple Plasma-Globe Tendrils + Sharp Forked White-Blue Lightning!)
      elecSys.beginFrame();
      const MAX_ARC_DIST = 11.5;
      // 1. Proximity arcs jumping between active staggered Tachyon bolts
      for (let i = 0; i < activeLanceBolts.length; i++) {
        const ba = activeLanceBolts[i];
        // Muzzle arc trailing from the firing AA barrel to freshly fired bolt
        const muz = chinRig.getMuzzleWorld(ba.side || 1, state.pos, state.basis, 'lance');
        const dMuz = v3.len(v3.sub(ba.pos, muz));
        if (dMuz < 8.5 && dMuz > 0.4) {
          const s = 1.0 - dMuz / 8.5;
          elecSys.addPlasmaTendril(muz, ba.pos, 0.24 * s + 0.08, (ba.seed || 1) + 3.1, state.time, 6);
          elecSys.addCrispLightning(muz, ba.pos, 0.22 * s + 0.06, (ba.seed || 1) + 7.4, state.time, 6, true);
        }
        for (let j = i + 1; j < activeLanceBolts.length; j++) {
          const bb = activeLanceBolts[j];
          const d = v3.len(v3.sub(ba.pos, bb.pos));
          if (d < MAX_ARC_DIST) {
            const amp = 0.28 + 0.34 * (1.0 - d / MAX_ARC_DIST);
            elecSys.addPlasmaTendril(ba.pos, bb.pos, amp * 1.15, (ba.seed || i) + j * 4.3, state.time, 8);
            elecSys.addCrispLightning(ba.pos, bb.pos, amp, (ba.seed || i) * 1.7 + j * 9.1, state.time, 7, true);
          }
        }
        // Proximity breakdown arcs reaching out onto nearby enemies / boss before impact!
        for (const dr of state.drones) {
          if (!dr.alive) continue;
          const d = v3.len(v3.sub(ba.pos, dr.pos));
          if (d < 9.5) {
            elecSys.addPlasmaTendril(ba.pos, dr.pos, 0.42, (ba.seed || 1) + dr.phase, state.time, 7);
            elecSys.addCrispLightning(ba.pos, dr.pos, 0.36, (ba.seed || 1) * 2.1 + dr.phase, state.time, 6, true);
          }
        }
        if (state.boss && state.boss.alive) {
          const d = v3.len(v3.sub(ba.pos, state.boss.pos));
          if (d < 13.5) {
            elecSys.addPlasmaTendril(ba.pos, state.boss.pos, 0.58, (ba.seed || 1) + 19.2, state.time, 8);
            elecSys.addCrispLightning(ba.pos, state.boss.pos, 0.48, (ba.seed || 1) + 31.7, state.time, 7, true);
          }
        }
      }
      // 2. Enemy & Boss Electric Skin-Crawl Discharge
      for (const dr of state.drones) {
        if (dr.alive && (dr.shockCrawl || 0) > 0.04) {
          elecSys.addEnemySkinCrawl(dr.pos, dr.r * 1.15, dr.shockCrawl, dr.phase * 13.7, state.time);
        }
      }
      if (state.boss && state.boss.alive && (state.boss.shockCrawl || 0) > 0.04) {
        elecSys.addEnemySkinCrawl(state.boss.pos, state.boss.r * 0.92, state.boss.shockCrawl * 1.35, 77.3, state.time);
      }
      // 3. Scaled-down Localized Tunnel Wall Crackle-Fizzle
      for (const wa of state.wallArcs) {
        elecSys.addWallFizzle(wa, state.time);
      }
      // 4. Phase Arc Continuous 3D Tesla Beam
      if (state.arcActiveT > 0 && state.arcTargetPos) {
        const em = chinRig.getMuzzleWorld(0, state.pos, state.basis, 'arc');
        elecSys.addPlasmaTendril(em, state.arcTargetPos, 0.62, 11.4, state.time, 10);
        elecSys.addPlasmaTendril(em, state.arcTargetPos, 0.50, 27.9, state.time, 10);
        elecSys.addCrispLightning(em, state.arcTargetPos, 0.55, 41.2, state.time, 9, true);
        elecSys.addCrispLightning(em, state.arcTargetPos, 0.35, 63.8, state.time, 8, true);
      }
      elecSys.commitFrame();
    } else if (state.phase === 'cascade') {
      activeScene = cascadeRig.scene;
      mats.hellPortal.uniforms.uStabilized.value = state.cascadeTriggered ? Math.min(1, state.cascadeTimer / 2.2) : 0.0;
      const rotorSpd = state.cascadeTriggered ? 6.5 : 1.1;
      cascadeRig.rotorGroup.rotation.y = state.time * rotorSpd;
      cascadeRig.cartGroup.position.z = state.cartZ;
      cascadeRig.sampleCrystal.rotation.y = state.time * 2.2;
      cascadeRig.sampleCrystal.position.y = 1.92 + Math.sin(state.time * 3.5) * 0.14;
      const beamPulse = state.cascadeTriggered ? (1.6 + Math.sin(state.time * 28) * 0.65) : (0.95 + Math.sin(state.time * 5) * 0.12);
      cascadeRig.beamMesh.scale.set(beamPulse, 1, beamPulse);
      cascadeRig.hellGateGroup.rotation.z = state.time * (state.cascadeTriggered ? 2.4 : 0.25);
      cascadeRig.hellGateGroup.scale.setScalar(state.portalScale);

      // Animate procedural 3D Resonance Cascade lightning arcs!
      for (let i = 0; i < cascadeRig.arcPool.length; i++) {
        const arc = cascadeRig.arcPool[i];
        arc.visible = state.cascadeTriggered && state.cascadeTimer < 4.0;
        if (arc.visible) {
          const ang = (i / cascadeRig.arcPool.length) * Math.PI * 2 + state.time * 3.5;
          arc.position.set(Math.cos(ang) * 4.5, 4.0 + (i % 4) * 3.2, -10 - (i % 3) * 3.5);
          arc.rotation.set(Math.sin(state.time * 14 + i) * 1.2, ang, Math.cos(state.time * 11 + i) * 1.4);
        }
      }
    } else {
      // Vault 18 Inverted USS Enterprise (Epilogue Cutscenes & Rolling Credits Backdrop!)
      activeScene = walkRig.scene;
      walkRig.shipModel.position.y = Math.sin(state.time * 0.48) * 1.15;
      walkRig.shipModel.rotation.y = 0.42 + Math.sin(state.time * 0.16) * 0.07;
      walkRig.shipModel.rotation.z = Math.PI + Math.sin(state.time * 0.28) * 0.035;
      walkRig.haloRing.rotation.z = state.time * 0.14;
    }

    // Update Carved-From-Rock nearest-16 physical fixture lights, 3D SDF shadows & true camera eye uniforms
    const useCarvedHdr = Boolean(state.phase === 'mine' && floorRig && floorRig.carvedRig);
    if (useCarvedHdr) {
      floorRig.carvedRig.updateFrame(activeCamPos, activeCamFwd, state.time, state.flarePos, flareInt, hBend);
      if (greebleRig) greebleRig.update(activeCamPos, state.time, { lodRadiusScale: 1.0, maxTier: 2 });
    }

    // STRATUM III: Half-res Monolith Portal Render Pass (strictly gated to Floor 3 + frustum check!)
    if (
      state.phase === 'mine' &&
      floorRig &&
      state.maze &&
      state.maze.anomaly &&
      state.maze.anomaly.type === 'monolith_portal' &&
      portalRT &&
      floorRig.anomalyRig &&
      floorRig.anomalyRig.portalMat
    ) {
      const an = state.maze.anomaly;
      const ast = state.anomalyState;
      const ar = floorRig.anomalyRig;
      const activeDoorPos = ast.inVault ? an.returnDoorPos : an.doorPos;
      const frontSign = ast.inVault ? -1 : 1;
      const onFrontSide = ((activeCamPos[2] - activeDoorPos[2]) * frontSign) > -1.0;

      camera.updateMatrixWorld();
      portalProjMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      portalFrustum.setFromProjectionMatrix(portalProjMat);
      portalSphere.center.set(activeDoorPos[0], activeDoorPos[1], activeDoorPos[2]);
      portalSphere.radius = Math.hypot(an.doorHalf[0], an.doorHalf[1]) + 2.5;

      if (onFrontSide && portalFrustum.intersectsSphere(portalSphere)) {
        const off = an.portalOffset || [5000, 0, 0];
        const dzPair = an.returnDoorPos[2] - an.doorPos[2];
        const dx = ast.inVault ? -off[0] : off[0];
        const dy = ast.inVault ? -off[1] : off[1];
        const dz = ast.inVault ? -(off[2] + dzPair) : (off[2] + dzPair);

        portalCamera.quaternion.copy(camera.quaternion);
        portalCamera.fov = camera.fov;
        portalCamera.aspect = camera.aspect;
        portalCamera.far = camera.far;
        portalCamera.position.set(camera.position.x + dx, camera.position.y + dy, camera.position.z + dz);

        // Compute safe near plane at doorway corners so walls behind the destination door never occlude the portal
        const hw = an.doorHalf[0], hh = an.doorHalf[1];
        let minCornerDepth = 999;
        for (const sx of [-1, 1]) {
          for (const sy of [-1, 1]) {
            const cd = (activeDoorPos[0] + sx * hw - activeCamPos[0]) * activeCamFwd[0]
              + (activeDoorPos[1] + sy * hh - activeCamPos[1]) * activeCamFwd[1]
              + (activeDoorPos[2] - activeCamPos[2]) * activeCamFwd[2];
            if (cd < minCornerDepth) minCornerDepth = cd;
          }
        }
        portalCamera.near = Math.max(0.25, Math.min(28.0, minCornerDepth - 0.35));
        portalCamera.updateProjectionMatrix();

        // Hide monolith frames, weapon rig, saucer, and vault +Z wall during portal pass for a clean impossible window
        const prevOuterVis = ar.outerDoorGrp ? ar.outerDoorGrp.visible : true;
        const prevInnerVis = ar.innerDoorGrp ? ar.innerDoorGrp.visible : true;
        const prevChinVis = chinRig.root.visible;
        const prevSaucerVis = saucerRig.root.visible;
        const prevVaultWallVis = ar.vaultPlusZWall ? ar.vaultPlusZWall.visible : true;
        if (ar.outerDoorGrp) ar.outerDoorGrp.visible = false;
        if (ar.innerDoorGrp) ar.innerDoorGrp.visible = false;
        if (!ast.inVault && ar.vaultPlusZWall) ar.vaultPlusZWall.visible = false;
        chinRig.root.visible = false;
        saucerRig.root.visible = false;
        elecSys.group.visible = false;

        for (const sm of mats.surfaceMaterials) sm.uniforms.uShipLightPos.value.copy(portalCamera.position);
        floorRig.shipLight.position.copy(portalCamera.position);

        activeScene.overrideMaterial = null;
        renderer.setRenderTarget(portalRT);
        renderer.render(activeScene, portalCamera);

        // Restore main scene state & bind rendered cathedral view to monolith doorway quad!
        if (ar.outerDoorGrp) ar.outerDoorGrp.visible = prevOuterVis;
        if (ar.innerDoorGrp) ar.innerDoorGrp.visible = prevInnerVis;
        if (ar.vaultPlusZWall) ar.vaultPlusZWall.visible = prevVaultWallVis;
        chinRig.root.visible = prevChinVis;
        saucerRig.root.visible = prevSaucerVis;
        for (const sm of mats.surfaceMaterials) sm.uniforms.uShipLightPos.value.copy(camera.position);
        floorRig.shipLight.position.set(state.pos[0], state.pos[1], state.pos[2]);

        ar.portalMat.uniforms.uPortalTex.value = portalRT.texture;
        ar.portalMat.uniforms.uRes.value.set(viewW, viewH);
      }
    }

    elecSys.group.visible = true;
    activeScene.overrideMaterial = null;
    renderer.setRenderTarget(colorRT);
    renderer.render(activeScene, camera);

    // Hide translucent additive FX (electricity, dust/laser/beacon atmosphere, volumetric light cones)
    // during normalRT so MeshNormalMaterial never stamps false Sketchbook outlines or corrupts SSR normals.
    // Fractal greebles remain visible so pipes, valves, grilles, and plaques get crisp Sobel ink contours.
    const prevAtmoVis = atmoFxRig ? atmoFxRig.group.visible : false;
    const volMesh = (floorRig && floorRig.carvedRig) ? floorRig.carvedRig.volMesh : null;
    const prevVolVis = volMesh ? volMesh.visible : false;
    elecSys.group.visible = false;
    if (atmoFxRig) atmoFxRig.group.visible = false;
    if (volMesh) volMesh.visible = false;
    activeScene.overrideMaterial = normalMat;
    renderer.setRenderTarget(normalRT);
    renderer.render(activeScene, camera);
    activeScene.overrideMaterial = null;
    elecSys.group.visible = true;
    if (atmoFxRig) atmoFxRig.group.visible = prevAtmoVis;
    if (volMesh) volMesh.visible = prevVolVis;

    const runSsr = Boolean(useCarvedHdr && state.renderMode === 0 && floorRig.carvedRig.hasCheyenneFloors && ssrRT);
    if (useCarvedHdr && state.renderMode === 0 && bloomH1 && bloomH2 && bloomQ1 && bloomQ2) {
      if (runSsr) {
        ssrUniforms.uProj.value.copy(camera.projectionMatrix);
        ssrUniforms.uInvProj.value.copy(camera.projectionMatrixInverse);
        renderer.setRenderTarget(ssrRT);
        renderer.render(ssrScene, postCam);
      }
      // Dual-scale physical HDR Bloom (half-res + quarter-res separable Gaussian)
      brightUniforms.uTex.value = colorRT.texture;
      renderer.setRenderTarget(bloomH1);
      renderer.render(brightScene, postCam);

      const hw = Math.max(2, viewW >> 1), hh = Math.max(2, viewH >> 1);
      const qw = Math.max(2, viewW >> 2), qh = Math.max(2, viewH >> 2);
      blurUniforms.uTex.value = bloomH1.texture;
      blurUniforms.uDir.value.set(1 / hw, 0);
      renderer.setRenderTarget(bloomH2);
      renderer.render(blurScene, postCam);

      blurUniforms.uTex.value = bloomH2.texture;
      blurUniforms.uDir.value.set(0, 1 / hh);
      renderer.setRenderTarget(bloomH1);
      renderer.render(blurScene, postCam);

      blurUniforms.uTex.value = bloomH1.texture;
      blurUniforms.uDir.value.set(1 / qw, 0);
      renderer.setRenderTarget(bloomQ2);
      renderer.render(blurScene, postCam);

      blurUniforms.uTex.value = bloomQ2.texture;
      blurUniforms.uDir.value.set(0, 1 / qh);
      renderer.setRenderTarget(bloomQ1);
      renderer.render(blurScene, postCam);
    }

    const seamFlash = (state.phase === 'mine' && state.anomalyState) ? state.anomalyState.seamFlash : 0.0;
    postUniforms.uTime.value = state.time;
    postUniforms.uRenderMode.value = state.renderMode;
    postUniforms.uMedium.value = state.medium;
    postUniforms.uHellBlend.value = state.hellBlend;
    postUniforms.uMorph.value = state.morph;
    postUniforms.uTopo.value = state.shaderFx.topo;
    postUniforms.uChroma.value = state.shaderFx.chroma;
    postUniforms.uTrip.value = state.shaderFx.trip;
    postUniforms.uBloom.value = state.shaderFx.bloom;
    postUniforms.uBoilHz.value = 12.0 + seamFlash * 22.0;
    postUniforms.uTransition.value = state.transitionFlash;
    postUniforms.uHitFlash.value = state.hitFlash;
    postUniforms.uSeamFlash.value = seamFlash;
    postUniforms.uCarvedHdr.value = useCarvedHdr ? 1.0 : 0.0;
    postUniforms.uSsrOn.value = runSsr ? 1.0 : 0.0;
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);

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
    if (e.code === 'KeyI' && !e.repeat) { toggleInvertY(); return; }
    if (e.code === 'KeyO' && !e.repeat) { setOptionsOpen(!state.optionsOpen); return; }
    if (e.code === 'KeyV' && !e.repeat) { setRenderMode(state.renderMode === 0 ? 1 : 0); return; }
    if (e.code === 'KeyC' && !e.repeat && state.phase === 'mine') {
      setCameraMode(nextCameraMode(state.cameraMode));
      return;
    }
    if (e.code === 'Escape' && state.optionsOpen) { setOptionsOpen(false); return; }
    if (!e.repeat && state.phase === 'mine') {
      if (e.code === 'Digit1') { selectWeapon('lance'); return; }
      if (e.code === 'Digit2') { selectWeapon('arc'); return; }
      if (e.code === 'Digit3') { selectWeapon('prism'); return; }
      if (e.code === 'Digit4') { selectWeapon('orb'); return; }
    }
    if (e.code === 'Space') {
      e.preventDefault();
      if (state.phase === 'boarding') { enterPhase('mine'); return; }
      if (state.phase === 'cutscene' || state.phase === 'credits') { advanceCutsceneOrCredits(); return; }
    }
    if (e.code === 'Enter') {
      if (state.phase === 'boarding') { enterPhase('mine'); return; }
      if (state.phase === 'cutscene' || state.phase === 'credits') { advanceCutsceneOrCredits(); return; }
    }
    if (e.code === 'KeyX') fireSingularityOrb();
    if (e.code === 'KeyF') dropFlare();
  };
  const onKeyUp = (e) => { state.keys[e.code] = false; };
  const onWheel = (e) => {
    if (state.destroyed || state.phase !== 'mine' || state.optionsOpen) return;
    if (state.cameraMode === CAMERA_MODES.ORBIT) {
      state.orbitDrag.dZoom += Math.sign(e.deltaY) * 0.65;
      return;
    }
    const idx = AREA51_WEAPON_ORDER.indexOf(state.weapon);
    const dir = e.deltaY > 0 ? 1 : -1;
    const next = AREA51_WEAPON_ORDER[(idx + dir + AREA51_WEAPON_ORDER.length) % AREA51_WEAPON_ORDER.length];
    selectWeapon(next);
  };
  const onPointerLockChange = () => {
    state.pointerLocked = (document.pointerLockElement === glCanvas);
    if (state.pointerLocked) state.lookMode = 'locked';
    syncHudText();
  };
  const onMouseMove = (e) => {
    if (state.destroyed) return;
    if (state.phase === 'mine' && state.cameraMode === CAMERA_MODES.ORBIT && state.orbitDrag.active) {
      const dx = e.clientX - state.orbitDrag.lastX;
      const dy = e.clientY - state.orbitDrag.lastY;
      state.orbitDrag.lastX = e.clientX;
      state.orbitDrag.lastY = e.clientY;
      state.orbitDrag.dYaw -= dx * 0.008;
      state.orbitDrag.dPitch += dy * 0.006;
      return;
    }
    if (state.pointerLocked) {
      const delta = computeLockedMouseDelta(e.movementX, e.movementY, {
        invertY: state.invertY,
        sensitivity: state.sensitivity,
        baseScale: state.phase === 'cascade' ? 0.0022 : 0.0024
      });
      if (state.phase === 'mine') {
        state.basis = rotateBasis6DOF(state.basis, delta.dPitch, delta.dYaw, 0);
      } else if (state.phase === 'cascade') {
        state.walkYaw += delta.walkYawDelta;
        state.walkPitch = Math.max(-0.72, Math.min(0.82, state.walkPitch + delta.walkPitchDelta));
      }
    } else if (state.lookMode === 'tethered') {
      state.mouseActive = true;
      state.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      state.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    }
  };
  const onMouseDown = (e) => {
    if (state.destroyed || e.target !== glCanvas) return;
    initAudio();
    if (state.optionsOpen) { setOptionsOpen(false); return; }
    if (state.phase === 'cutscene' || state.phase === 'credits') { advanceCutsceneOrCredits(); return; }
    if (state.phase === 'mine' && state.cameraMode === CAMERA_MODES.ORBIT && e.button === 0) {
      state.orbitDrag.active = true;
      state.orbitDrag.lastX = e.clientX;
      state.orbitDrag.lastY = e.clientY;
      return;
    }
    if (state.lookMode === 'locked' && !state.pointerLocked) {
      glCanvas.requestPointerLock?.();
      return;
    }
    if (e.button === 2) { fireSingularityOrb(); return; }
    state.mouseDownLeft = true;
    fireActiveWeapon();
  };
  const onMouseUp = () => {
    state.mouseDownLeft = false;
    state.orbitDrag.active = false;
  };
  const onCtxMenu = (e) => e.preventDefault();

  window.addEventListener('resize', resize);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('mouseup', onMouseUp);
  window.addEventListener('wheel', onWheel, { passive: true });
  document.addEventListener('pointerlockchange', onPointerLockChange);
  glCanvas.addEventListener('mousemove', onMouseMove);
  glCanvas.addEventListener('mousedown', onMouseDown);
  glCanvas.addEventListener('contextmenu', onCtxMenu);

  skipBtn.onclick = () => {
    initAudio();
    if (state.phase === 'boarding') enterPhase('mine');
    else advanceCutsceneOrCredits();
  };
  if (camBtn) camBtn.onclick = () => { initAudio(); setCameraMode(nextCameraMode(state.cameraMode)); };
  if (optCamFpBtn) optCamFpBtn.onclick = () => { initAudio(); setCameraMode(CAMERA_MODES.FIRST_PERSON); };
  if (optCamChaseBtn) optCamChaseBtn.onclick = () => { initAudio(); setCameraMode(CAMERA_MODES.CHASE); };
  if (optCamWideBtn) optCamWideBtn.onclick = () => { initAudio(); setCameraMode(CAMERA_MODES.WIDE); };
  if (optCamOrbitBtn) optCamOrbitBtn.onclick = () => { initAudio(); setCameraMode(CAMERA_MODES.ORBIT); };
  if (optChaseDistRange) {
    optChaseDistRange.addEventListener('input', (ev) => {
      state.chaseDist = clampChaseDist(ev.target.value);
      persistPrefs();
      syncHudText();
    });
  }
  if (optChaseHeightRange) {
    optChaseHeightRange.addEventListener('input', (ev) => {
      state.chaseHeight = clampChaseHeight(ev.target.value);
      persistPrefs();
      syncHudText();
    });
  }
  if (optCamStiffRange) {
    optCamStiffRange.addEventListener('input', (ev) => {
      state.camStiffness = clampCamStiffness(ev.target.value);
      persistPrefs();
      syncHudText();
    });
  }
  if (optCamFovRange) {
    optCamFovRange.addEventListener('input', (ev) => {
      state.camFov = clampCamFov(ev.target.value);
      camera.fov = state.camFov;
      camera.updateProjectionMatrix();
      persistPrefs();
      syncHudText();
    });
  }
  if (optRollLockBtn) {
    optRollLockBtn.onclick = () => {
      state.camRollLock = !state.camRollLock;
      persistPrefs();
      syncHudText();
    };
  }
  if (optSpeedFovBtn) {
    optSpeedFovBtn.onclick = () => {
      state.speedFovKick = !state.speedFovKick;
      persistPrefs();
      syncHudText();
    };
  }
  if (renderBtn) renderBtn.onclick = () => { initAudio(); setRenderMode(state.renderMode === 0 ? 1 : 0); };
  if (optPbrBtn) optPbrBtn.onclick = () => { initAudio(); setRenderMode(0); };
  if (optSketchBtn) optSketchBtn.onclick = () => { initAudio(); setRenderMode(1); };
  medBtn.onclick = () => {
    if (state.renderMode === 0) setRenderMode(1);
    else { state.medium = (state.medium + 1) % 5; persistPrefs(); syncHudText(); }
  };
  flightBtn.onclick = () => { state.autoLevel = !state.autoLevel; persistPrefs(); syncHudText(); };
  lookBtn.onclick = () => {
    initAudio();
    if (state.lookMode === 'tethered') setLookMode('locked', true);
    else setLookMode('tethered', false);
  };
  if (invertBtn) invertBtn.onclick = () => { initAudio(); toggleInvertY(); };
  if (optsBtn) optsBtn.onclick = () => { initAudio(); setOptionsOpen(!state.optionsOpen); };
  if (optsCloseBtn) optsCloseBtn.onclick = () => setOptionsOpen(false);
  if (optTetherBtn) optTetherBtn.onclick = () => setLookMode('tethered', false);
  if (optLockBtn) optLockBtn.onclick = () => setLookMode('locked', false);
  if (optInvertBtn) optInvertBtn.onclick = () => toggleInvertY();
  if (optAutoLvlBtn) optAutoLvlBtn.onclick = () => { state.autoLevel = !state.autoLevel; persistPrefs(); syncHudText(); };
  if (optSensRange) {
    optSensRange.addEventListener('input', (ev) => {
      state.sensitivity = clampSensitivity(ev.target.value);
      persistPrefs();
      syncHudText();
    });
  }
  if (optHrtfBtn) {
    optHrtfBtn.onclick = () => {
      initAudio();
      state.audioHrtf = !state.audioHrtf;
      audio.setMix({ hrtf: state.audioHrtf });
      persistPrefs();
      syncHudText();
    };
  }
  if (optAudioMasterRange) {
    optAudioMasterRange.addEventListener('input', (ev) => {
      initAudio();
      state.audioMaster = clampAudioLevel(ev.target.value, 0.85);
      audio.setMix({ master: state.audioMaster });
      persistPrefs();
      syncHudText();
    });
  }
  if (optAudioSfxRange) {
    optAudioSfxRange.addEventListener('input', (ev) => {
      initAudio();
      state.audioSfx = clampAudioLevel(ev.target.value, 0.90);
      audio.setMix({ sfx: state.audioSfx });
      persistPrefs();
      syncHudText();
    });
  }
  if (optAudioAmbRange) {
    optAudioAmbRange.addEventListener('input', (ev) => {
      initAudio();
      state.audioAmbience = clampAudioLevel(ev.target.value, 0.78);
      audio.setMix({ ambience: state.audioAmbience });
      persistPrefs();
      syncHudText();
    });
  }
  if (optAudioMusicRange) {
    optAudioMusicRange.addEventListener('input', (ev) => {
      initAudio();
      state.audioMusic = clampAudioLevel(ev.target.value, 0.65);
      audio.setMix({ music: state.audioMusic });
      persistPrefs();
      syncHudText();
    });
  }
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
    window.removeEventListener('wheel', onWheel);
    document.removeEventListener('pointerlockchange', onPointerLockChange);
    glCanvas.removeEventListener('mousemove', onMouseMove);
    glCanvas.removeEventListener('mousedown', onMouseDown);
    glCanvas.removeEventListener('contextmenu', onCtxMenu);
    audio.close();
    saucerRig.dispose();
    boardingRig?.s4?.saucer?.dispose();
    greebleRig?.dispose();
    greebleRig = null;
    atmoFxRig?.dispose();
    atmoFxRig = null;
    floorRig?.carvedRig?.dispose();
    colorRT?.dispose();
    normalRT?.dispose();
    portalRT?.dispose();
    ssrRT?.dispose();
    bloomH1?.dispose();
    bloomH2?.dispose();
    bloomQ1?.dispose();
    bloomQ2?.dispose();
    renderer.dispose();
    root.remove();
  }

  enterPhase(startPhase);
  rafId = requestAnimationFrame(frame);

  return {
    unmount,
    selectWeapon,
    setRenderMode,
    setCameraMode,
    setOptionsOpen,
    fireActiveWeapon,
    setSaucerStyle: (partial) => saucerRig.setStyle(partial),
    triggerShieldHit: (dir, str) => saucerRig.triggerShieldHit(dir, str),
    getGreebleStats: () => greebleRig?.stats || null,
    triggerImpactDust: (pos, norm = [0, -1, 0], intensity = 1.0) => atmoFxRig?.triggerImpactDust(pos, norm, intensity),
    getAudioMix: () => audio.getMix(),
    setAudioMix: (partial) => {
      const m = audio.setMix(partial);
      state.audioMaster = m.master;
      state.audioSfx = m.sfx;
      state.audioAmbience = m.ambience;
      state.audioMusic = m.music;
      state.audioHrtf = m.hrtf;
      persistPrefs();
      syncHudText();
      return m;
    },
    getCameraState: () => ({ mode: state.cameraMode, camState: state.camState, camFrame: state.camFrame, aimPoint: state.aimPoint, aimHitKind: state.aimHitKind }),
    jumpPhase(phase) { enterPhase(phase); render(); },
    jumpToFloor(floorNum = 1) {
      state.phase = 'mine';
      skipBtn.style.display = 'none';
      if (bottomBarEl) bottomBarEl.style.display = 'flex';
      loadProceduralFloor(floorNum);
      state.archClear = 1.0;
      state.archShimmer = 0.0;
      state.transitionFlash = 0.0;
      render();
    },
    teleport(pos, fwd = null, up = [0, 1, 0]) {
      if (Array.isArray(pos) && pos.length === 3) {
        state.pos = [pos[0], pos[1], pos[2]];
        state.vel = [0, 0, 0];
      }
      if (Array.isArray(fwd) && fwd.length === 3) {
        state.basis = createBasis(fwd, up);
      }
      state.camState.initialized = false;
      saucerRig.syncToShip(state.pos, state.basis);
      if (state.phase === 'mine' && floorRig) {
        state.camFrame = stepThirdPersonCamera({
          camState: state.camState,
          shipPos: state.pos,
          shipVel: state.vel,
          shipBasis: state.basis,
          prefs: getCamPrefs(),
          dt: 0.016,
          sdfFn: getActiveMineSdfFn()
        });
      }
      render();
    },
    getAnomalyState: () => state.anomalyState,
    jumpToCascade(triggered = false) {
      enterPhase('cascade');
      state.transitionFlash = 0.0;
      if (triggered) {
        state.cartZ = -5.2;
        state.walkPos = [0, 2.25, -2.0];
        state.pos = [...state.walkPos];
        state.cascadeTriggered = true;
        state.cascadeTimer = 1.6;
        state.portalScale = 0.72;
      }
      syncHudText();
      render();
    },
    jumpToCutscene(idx = 0) {
      enterPhase('cutscene');
      state.cutsceneIdx = idx;
      state.cutsceneT = 2.0;
      state.transitionFlash = 0.0;
      stepSim(0.016);
      render();
    },
    jumpToCredits() {
      enterPhase('credits');
      state.creditsScroll = 4.2;
      state.transitionFlash = 0.0;
      stepSim(0.016);
      render();
    },
    stepSim,
    renderOnce: render,
    getState: () => state
  };
}
