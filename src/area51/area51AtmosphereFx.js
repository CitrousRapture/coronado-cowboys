// Coronado Cowboys: Area 51 Wildcard Atmosphere & Reactive FX Engine
// Exports BOTH pure-JS deterministic physics/math helpers (for headless Node unit tests)
// AND the WebGL2 Three.js atmosphere rig (SSR-safe CustomBlending, zero destination-alpha corruption).

import * as THREE from 'three';

// ==================== PURE-JS DETERMINISTIC MATH HELPERS ====================

const TWO_PI = Math.PI * 2;
const BUBBLE_DIAMETER = 34.0;
const BUBBLE_HALF = BUBBLE_DIAMETER * 0.5;
const MOTE_COUNT = 260;

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

function smoothstep(edge0, edge1, x) {
  const denom = edge1 - edge0;
  if (Math.abs(denom) < 1e-8) return x < edge0 ? 0.0 : 1.0;
  const t = clamp((x - edge0) / denom, 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

function fract(x) {
  return x - Math.floor(x);
}

function hash11(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return fract(x);
}

function makeMulberry32(seed) {
  let a = (seed >>> 0) || 1986;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function readVec3(v, fallbackX = 0, fallbackY = 0, fallbackZ = 0) {
  if (!v) return [fallbackX, fallbackY, fallbackZ];
  if (Array.isArray(v) || ArrayBuffer.isView(v)) {
    const x = Number.isFinite(v[0]) ? v[0] : fallbackX;
    const y = Number.isFinite(v[1]) ? v[1] : fallbackY;
    const z = Number.isFinite(v[2]) ? v[2] : fallbackZ;
    return [x, y, z];
  }
  const x = Number.isFinite(v.x) ? v.x : fallbackX;
  const y = Number.isFinite(v.y) ? v.y : fallbackY;
  const z = Number.isFinite(v.z) ? v.z : fallbackZ;
  return [x, y, z];
}

function buildOrthonormalTangent(nx, ny, nz) {
  // Choose a reference axis least aligned with N to avoid zero-length cross product
  const refX = Math.abs(ny) < 0.9 ? 0.0 : 1.0;
  const refY = Math.abs(ny) < 0.9 ? 1.0 : 0.0;
  const refZ = 0.0;
  let tx = refY * nz - refZ * ny;
  let ty = refZ * nx - refX * nz;
  let tz = refX * ny - refY * nx;
  const tLen = Math.hypot(tx, ty, tz) || 1.0;
  tx /= tLen;
  ty /= tLen;
  tz /= tLen;
  const bx = ny * tz - nz * ty;
  const by = nz * tx - nx * tz;
  const bz = nx * ty - ny * tx;
  return [tx, ty, tz, bx, by, bz];
}

/**
 * Authentic 1980s failing 60Hz fluorescent starter ballast flicker curve.
 * Mostly steady near 1.0, punctuated by sparse bursts of crisp 12-30Hz micro-arc dips (0.18..1.0),
 * occasional brief dark starter dropouts (0.15), and slight inductive re-strike kicks (<= 1.15).
 * 100% deterministic for any (time, fixtureSeed) and strictly bounded in [0.15, 1.15].
 *
 * @param {number} time Elapsed seconds
 * @param {number} fixtureSeed Deterministic per-tube seed
 * @returns {number} Intensity multiplier in [0.15, 1.15]
 */
export function computeBallastFlicker(time, fixtureSeed = 0) {
  const t = Number.isFinite(time) ? time : 0.0;
  const s = Number.isFinite(fixtureSeed) ? fixtureSeed : 0.0;

  // Per-tube ballast cycle period between 2.6s and 4.0s (desynchronized across fixtures)
  const seedHash = hash11(s * 12.9898 + 1.2345);
  const phaseOffset = hash11(s * 78.233 + 9.173);
  const cyclePeriod = 2.6 + seedHash * 1.4;

  const shifted = t + phaseOffset * cyclePeriod;
  const cycleIdx = Math.floor(shifted / cyclePeriod);
  const localT = shifted - cycleIdx * cyclePeriod;

  const cycleRand = hash11(cycleIdx * 37.719 + s * 113.17 + 4.31);
  const cycleRand2 = hash11(cycleIdx * 91.13 + s * 47.29 + 11.7);
  const cycleRand3 = hash11(cycleIdx * 53.47 + s * 19.83 + 23.9);
  const cycleRand4 = hash11(cycleIdx * 71.91 + s * 61.37 + 31.4);

  // Faint 60Hz AC ballast hum when steady (~0.992..1.008)
  const hum60 = Math.sin(t * 120.0 * Math.PI + s * 6.2831853) * 0.008;

  // Guarantee active bursts in roughly 75% of cycles (and never skip two consecutive cycles)
  const burstActive = cycleRand < 0.72 || ((cycleIdx & 1) === 0 && cycleRand < 0.96);
  if (!burstActive) {
    return clamp(1.0 + hum60, 0.15, 1.15);
  }

  // Sparse burst window occupying ~10-22% of the cycle
  const burstDur = 0.28 + cycleRand3 * 0.46;
  const burstStart = 0.22 + cycleRand2 * Math.max(0.2, cyclePeriod - burstDur - 0.44);
  const burstRel = localT - burstStart;

  if (burstRel < 0.0 || burstRel > burstDur) {
    return clamp(1.0 + hum60, 0.15, 1.15);
  }

  const u = burstRel / burstDur;
  const env = Math.sin(u * Math.PI);

  // Brief dark starter dropout window on deeper fault cycles
  const hasHardDropout = cycleRand < 0.34;
  if (hasHardDropout && u > 0.24 && u < 0.48) {
    return 0.15;
  }

  // Inductive starter kick right after dropout re-strike
  if (hasHardDropout && u >= 0.48 && u < 0.56) {
    const kick = 1.0 + 0.14 * Math.sin(((u - 0.48) / 0.08) * Math.PI);
    return clamp(kick, 0.15, 1.15);
  }

  // Crisp 12-30Hz micro-arc discharge train modulated by 60Hz rectified line phase
  const arcHz = 12.0 + cycleRand4 * 18.0;
  const slotIdx = Math.floor(burstRel * arcHz);
  const slotFrac = fract(burstRel * arcHz);
  const slotHash = hash11(slotIdx * 17.31 + cycleIdx * 101.7 + s * 29.13);
  const mainsHalfWave = 0.72 + 0.28 * Math.abs(Math.sin(t * 60.0 * Math.PI + s * 3.1));

  let val = 1.0;
  if (slotHash < 0.20) {
    // Crisp dark dropout notch
    val = 0.15;
  } else if (slotHash < 0.68) {
    // Micro-arc dip in [0.18, 0.72] with sharp recovery edge
    const dipDepth = 0.18 + (slotHash / 0.68) * 0.50;
    const snap = slotFrac < 0.62 ? 0.0 : smoothstep(0.62, 1.0, slotFrac);
    val = dipDepth + (1.0 - dipDepth) * snap * 0.45;
  } else if (slotHash > 0.90) {
    // Hot re-ignition surge
    val = 1.04 + (slotHash - 0.90) * 1.0;
  } else {
    val = 0.86 + slotHash * 0.14;
  }

  // Blend slightly at the very edges of the burst envelope while keeping crisp dips inside
  const blended = 1.0 + (val * mainsHalfWave - 1.0) * smoothstep(0.0, 0.16, env);
  return clamp(blended, 0.15, 1.15);
}

/**
 * Physical radial-outward + swirling toroidal velocity impulse imparted to floating dust motes
 * or volcanic embers by the S-4 saucer's 3 ventral Element-115 gravity amplifiers.
 *
 * @param {number[]|{x:number,y:number,z:number}} particlePos
 * @param {number[]|{x:number,y:number,z:number}} shipPos
 * @param {number[]|{x:number,y:number,z:number}} shipUp
 * @param {number} [throttle=0.5]
 * @param {number} [maxRadius=11.0]
 * @returns {[number, number, number]} Velocity impulse [vx, vy, vz]
 */
export function computeDownwashImpulse(particlePos, shipPos, shipUp, throttle = 0.5, maxRadius = 11.0) {
  if (!Number.isFinite(maxRadius) || maxRadius <= 0.0) {
    return [0.0, 0.0, 0.0];
  }

  const p = readVec3(particlePos, 0, 0, 0);
  const s = readVec3(shipPos, 0, 0, 0);
  const upRaw = readVec3(shipUp, 0, 1, 0);
  let upLen = Math.hypot(upRaw[0], upRaw[1], upRaw[2]);
  let ux, uy, uz;
  if (upLen > 1e-6) {
    ux = upRaw[0] / upLen;
    uy = upRaw[1] / upLen;
    uz = upRaw[2] / upLen;
  } else {
    ux = 0.0;
    uy = 1.0;
    uz = 0.0;
  }

  const rx = p[0] - s[0];
  const ry = p[1] - s[1];
  const rz = p[2] - s[2];
  const distSq = rx * rx + ry * ry + rz * rz;
  const dist = Math.sqrt(distSq);

  if (!Number.isFinite(dist) || dist >= maxRadius) {
    return [0.0, 0.0, 0.0];
  }

  // Smooth inverse-distance falloff that stays finite at dist === 0 and vanishes smoothly at maxRadius
  const normDist = dist / maxRadius;
  const edgeFade = (1.0 - normDist) * (1.0 - normDist);
  const softCore = 1.6;
  const invFalloff = edgeFade / (1.0 + (distSq / (softCore * softCore)) * 0.42);

  // Decompose relative offset into axial (along shipUp) and radial (perpendicular to shipUp)
  const axial = rx * ux + ry * uy + rz * uz;
  const radX = rx - ux * axial;
  const radY = ry - uy * axial;
  const radZ = rz - uz * axial;
  const radLen = Math.hypot(radX, radY, radZ);

  let rdx = 0.0;
  let rdy = 0.0;
  let rdz = 0.0;
  if (radLen > 1e-5) {
    rdx = radX / radLen;
    rdy = radY / radLen;
    rdz = radZ / radLen;
  }

  // Tangential Element-115 toroidal swirl direction = cross(up, radDir)
  const swX = uy * rdz - uz * rdy;
  const swY = uz * rdx - ux * rdz;
  const swZ = ux * rdy - uy * rdx;

  // Ventral gravity amplifiers focus strongest wash beneath the saucer (axial < 0)
  const belowAmount = smoothstep(1.8, -1.6, axial);
  const ventralBoost = 0.42 + 1.18 * belowAmount;

  // Throttle scaling: baseline anti-grav hover wash + strong monotonic thrust amplification
  const thr = clamp(Number.isFinite(throttle) ? throttle : 0.5, 0.0, 2.5);
  const power = (0.20 + 1.45 * thr) * 13.5 * invFalloff * ventralBoost;

  // Radial outward blast: smoothly attenuates right on the dead-center symmetry axis
  const axisSmooth = smoothstep(0.0, 0.75, radLen);
  const radialMag = power * (0.85 + 0.40 * belowAmount) * axisSmooth;

  // Swirling toroidal vortex component
  const swirlMag = power * 0.46 * smoothstep(0.0, 2.0, radLen);

  // Toroidal axial circulation: strong downward push inside core, gentle upward curl near outer rim
  const coreDown = -power * 0.58 * (1.0 - smoothstep(1.6, 5.2, radLen));
  const rimUp = power * 0.24 * smoothstep(3.4, 7.5, radLen) * belowAmount;
  const axialMag = coreDown + rimUp;

  const vx = rdx * radialMag + swX * swirlMag + ux * axialMag;
  const vy = rdy * radialMag + swY * swirlMag + uy * axialMag;
  const vz = rdz * radialMag + swZ * swirlMag + uz * axialMag;

  return [
    Number.isFinite(vx) ? vx : 0.0,
    Number.isFinite(vy) ? vy : 0.0,
    Number.isFinite(vz) ? vz : 0.0
  ];
}

/**
 * Pure-JS state pool for ceiling dust & tiny rock pebble cascades triggered by
 * weapon impacts on tunnel walls or ship wall bounces.
 *
 * @param {number} [maxParticles=96]
 * @param {number} [seed=1986]
 */
export function createDustFallPool(maxParticles = 96, seed = 1986) {
  const cap = Math.max(1, Math.floor(Number.isFinite(maxParticles) ? maxParticles : 96));
  const rng = makeMulberry32(seed + 4099);

  const active = new Uint8Array(cap);
  const kind = new Uint8Array(cap); // 0 = dust puff, 1 = angular rock pebble
  const pos = new Float32Array(cap * 3);
  const vel = new Float32Array(cap * 3);
  const rot = new Float32Array(cap * 3);
  const rotVel = new Float32Array(cap * 3);
  const age = new Float32Array(cap);
  const life = new Float32Array(cap);
  const size = new Float32Array(cap);
  const pSeed = new Float32Array(cap);

  let writeCursor = 0;
  let activeCount = 0;

  function allocateSlot() {
    // Prefer an inactive slot first; otherwise recycle the oldest active slot
    for (let k = 0; k < cap; k++) {
      const idx = (writeCursor + k) % cap;
      if (active[idx] === 0) {
        writeCursor = (idx + 1) % cap;
        return idx;
      }
    }
    let oldestIdx = writeCursor;
    let oldestRatio = -1.0;
    for (let i = 0; i < cap; i++) {
      const ratio = life[i] > 1e-4 ? age[i] / life[i] : 1.0;
      if (ratio > oldestRatio) {
        oldestRatio = ratio;
        oldestIdx = i;
      }
    }
    writeCursor = (oldestIdx + 1) % cap;
    return oldestIdx;
  }

  function triggerBurst(origin, normal = [0, -1, 0], intensity = 1.0) {
    const o = readVec3(origin, 0, 0, 0);
    const nRaw = readVec3(normal, 0, -1, 0);
    const nLen = Math.hypot(nRaw[0], nRaw[1], nRaw[2]);
    const nx = nLen > 1e-6 ? nRaw[0] / nLen : 0.0;
    const ny = nLen > 1e-6 ? nRaw[1] / nLen : -1.0;
    const nz = nLen > 1e-6 ? nRaw[2] / nLen : 0.0;

    const power = clamp(Number.isFinite(intensity) ? intensity : 1.0, 0.15, 3.0);
    const spawnCount = clamp(Math.round(8 + power * 14), 4, cap);
    const [tx, ty, tz, bx, by, bz] = buildOrthonormalTangent(nx, ny, nz);

    for (let k = 0; k < spawnCount; k++) {
      const idx = allocateSlot();
      const i3 = idx * 3;
      const isPebble = (k % 9) < 5 ? 1 : 0; // ~55% rock flecks, ~45% dust puffs

      const angle = rng() * TWO_PI;
      const spreadR = (0.15 + rng() * 0.95) * (0.65 + power * 0.35);
      const cA = Math.cos(angle);
      const sA = Math.sin(angle);
      const pushOut = 0.12 + rng() * 0.36;

      pos[i3] = o[0] + nx * pushOut + (tx * cA + bx * sA) * spreadR;
      pos[i3 + 1] = o[1] + ny * pushOut + (ty * cA + by * sA) * spreadR;
      pos[i3 + 2] = o[2] + nz * pushOut + (tz * cA + bz * sA) * spreadR;

      const outSpeed = (isPebble ? (1.4 + rng() * 4.4) : (0.7 + rng() * 2.4)) * (0.6 + power * 0.5);
      const latSpeed = (isPebble ? (0.8 + rng() * 3.1) : (0.6 + rng() * 2.1)) * (0.6 + power * 0.45);

      vel[i3] = nx * outSpeed + (tx * cA + bx * sA) * latSpeed;
      vel[i3 + 1] = ny * outSpeed + (ty * cA + by * sA) * latSpeed - (isPebble ? 0.6 + rng() * 1.4 : 0.25 + rng() * 0.55);
      vel[i3 + 2] = nz * outSpeed + (tz * cA + bz * sA) * latSpeed;

      rot[i3] = rng() * TWO_PI;
      rot[i3 + 1] = rng() * TWO_PI;
      rot[i3 + 2] = rng() * TWO_PI;

      const spinScale = isPebble ? 7.5 : 1.4;
      rotVel[i3] = (rng() - 0.5) * spinScale;
      rotVel[i3 + 1] = (rng() - 0.5) * spinScale;
      rotVel[i3 + 2] = (rng() - 0.5) * spinScale;

      age[idx] = 0.0;
      life[idx] = isPebble ? (0.75 + rng() * 0.85) : (1.05 + rng() * 1.15);
      size[idx] = isPebble ? (0.07 + rng() * 0.13) * (0.85 + power * 0.15) : (0.42 + rng() * 0.68) * (0.8 + power * 0.25);
      kind[idx] = isPebble;
      pSeed[idx] = rng();
      if (active[idx] === 0) {
        active[idx] = 1;
        activeCount++;
      }
    }

    return spawnCount;
  }

  function step(dt) {
    if (!Number.isFinite(dt) || dt <= 0.0) {
      return activeCount;
    }

    const totalDt = Math.min(dt, 10.0);
    const substeps = Math.max(1, Math.ceil(totalDt / 0.05));
    const h = totalDt / substeps;
    const pebbleDrag = Math.exp(-0.55 * h);
    const puffDrag = Math.exp(-2.45 * h);

    for (let s = 0; s < substeps; s++) {
      let aliveNow = 0;
      for (let i = 0; i < cap; i++) {
        if (active[i] === 0) continue;

        const nextAge = age[i] + h;
        if (nextAge >= life[i]) {
          active[i] = 0;
          age[i] = life[i];
          continue;
        }
        age[i] = nextAge;
        aliveNow++;

        const i3 = i * 3;
        const isPebble = kind[i] === 1;
        const grav = isPebble ? -12.5 : -2.2;
        const drag = isPebble ? pebbleDrag : puffDrag;

        vel[i3] *= drag;
        vel[i3 + 1] = vel[i3 + 1] * drag + grav * h;
        vel[i3 + 2] *= drag;

        pos[i3] += vel[i3] * h;
        pos[i3 + 1] += vel[i3 + 1] * h;
        pos[i3 + 2] += vel[i3 + 2] * h;

        rot[i3] += rotVel[i3] * h;
        rot[i3 + 1] += rotVel[i3 + 1] * h;
        rot[i3 + 2] += rotVel[i3 + 2] * h;
      }
      activeCount = aliveNow;
      if (activeCount === 0) break;
    }

    return activeCount;
  }

  function reset() {
    active.fill(0);
    age.fill(0);
    activeCount = 0;
    writeCursor = 0;
  }

  function getParticle(index) {
    if (index < 0 || index >= cap) return null;
    const i3 = index * 3;
    return {
      active: active[index] === 1,
      kind: kind[index],
      pos: [pos[i3], pos[i3 + 1], pos[i3 + 2]],
      vel: [vel[i3], vel[i3 + 1], vel[i3 + 2]],
      rot: [rot[i3], rot[i3 + 1], rot[i3 + 2]],
      age: age[index],
      life: life[index],
      size: size[index],
      seed: pSeed[index]
    };
  }

  return {
    maxParticles: cap,
    get activeCount() {
      return activeCount;
    },
    getActiveCount: () => activeCount,
    active,
    kind,
    pos,
    vel,
    rot,
    rotVel,
    age,
    life,
    size,
    seed: pSeed,
    triggerBurst,
    step,
    reset,
    getParticle
  };
}

// ==================== SSR-SAFE BLENDING & GLSL3 SHADERS ====================

/**
 * Enforces SSR-safe additive CustomBlending on all transparent/additive atmosphere materials
 * so destination alpha (0.0 or floor ssrWeight) is NEVER modified.
 */
function applySsrSafeAdditiveBlend(mat) {
  mat.transparent = true;
  mat.depthWrite = false;
  mat.blending = THREE.CustomBlending;
  mat.blendEquation = THREE.AddEquation;
  mat.blendSrc = THREE.SrcAlphaFactor;
  mat.blendDst = THREE.OneFactor;
  mat.blendEquationAlpha = THREE.AddEquation;
  mat.blendSrcAlpha = THREE.ZeroFactor;
  mat.blendDstAlpha = THREE.OneFactor;
  return mat;
}

const MOTE_VS = `
  in vec3 aColor;
  in float aSize;
  in float aPhase;
  in float aExcite;

  uniform float uTime;
  uniform float uPointScale;
  uniform float uHorizonBend;
  uniform vec3 uCamPos;
  uniform vec3 uExciteTint;

  out vec3 vColor;
  out float vAlpha;
  out float vExcite;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vec4 mv = viewMatrix * worldPos;
    mv.y -= uHorizonBend * (mv.z * mv.z) * 0.0018;

    float distCam = length(worldPos.xyz - uCamPos);
    float nearFade = smoothstep(1.2, 3.6, distCam);
    float farFade = 1.0 - smoothstep(12.2, 16.8, distCam);

    float twinkle = 0.74 + 0.26 * sin(uTime * (1.8 + fract(aPhase) * 2.4) + aPhase * 17.3);
    float excite = clamp(aExcite, 0.0, 1.0);

    vColor = mix(aColor, uExciteTint, excite * 0.42);
    vAlpha = nearFade * farFade * twinkle * (0.48 + excite * 0.44);
    vExcite = excite;

    float depth = max(1.6, -mv.z);
    gl_PointSize = clamp(aSize * (1.0 + excite * 0.35) * uPointScale / depth, 1.5, 42.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const MOTE_FS = `
  precision highp float;

  in vec3 vColor;
  in float vAlpha;
  in float vExcite;

  out vec4 outColor;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    // Soft Gaussian dust halo + luminous ionized core
    float halo = exp(-r2 * 3.6) * (1.0 - r2);
    float core = exp(-r2 * 14.0);
    float intensity = halo * 0.72 + core * (0.55 + vExcite * 0.45);
    float alpha = clamp(intensity * vAlpha, 0.0, 1.0);

    vec3 col = vColor * (0.95 + core * 0.85 + vExcite * 0.4);
    outColor = vec4(col, alpha);
  }
`;

const CORONA_VS = `
  uniform float uHorizonBend;
  out vec2 vUv;
  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vec4 mv = viewMatrix * worldPos;
    mv.y -= uHorizonBend * (mv.z * mv.z) * 0.0018;
    gl_Position = projectionMatrix * mv;
  }
`;

const CORONA_FS = `
  precision highp float;
  uniform vec3 uColor;
  uniform float uOpacity;
  in vec2 vUv;
  out vec4 outColor;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;
    float falloff = exp(-r2 * 3.4) * (1.0 - r2);
    float core = exp(-r2 * 11.0);
    float a = clamp((falloff * 0.62 + core * 0.55) * uOpacity, 0.0, 1.0);
    outColor = vec4(uColor * (1.0 + core * 0.6), a);
  }
`;

const BEACON_CONE_VS = `
  uniform float uHorizonBend;
  out vec2 vUv;
  out vec3 vWorldPos;
  out vec3 vWorldNorm;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNorm = normalize(mat3(modelMatrix) * normal);
    vec4 mv = viewMatrix * worldPos;
    mv.y -= uHorizonBend * (mv.z * mv.z) * 0.0018;
    gl_Position = projectionMatrix * mv;
  }
`;

const BEACON_CONE_FS = `
  precision highp float;

  uniform float uTime;
  uniform vec3 uCamPos;
  uniform vec3 uColor;
  uniform float uIntensity;

  in vec2 vUv;
  in vec3 vWorldPos;
  in vec3 vWorldNorm;

  out vec4 outColor;

  void main() {
    // vUv.y = 1.0 at emitter apex, 0.0 at wide far mouth of ConeGeometry
    float along = clamp(1.0 - vUv.y, 0.0, 1.0);
    float axialFade = pow(1.0 - along, 1.75) * smoothstep(0.0, 0.07, along);

    vec3 N = normalize(vWorldNorm);
    vec3 V = normalize(uCamPos - vWorldPos);
    float edgeSoft = pow(abs(dot(N, V)), 1.55);

    // Subtle swirling atmospheric dust grain inside the rotating beam
    float dustStreak = 0.84 + 0.16 * sin(vUv.x * 25.1327 + along * 8.0 - uTime * 2.1);
    float pulse = 0.92 + 0.08 * sin(uTime * 11.5);

    float alpha = clamp(axialFade * edgeSoft * dustStreak * pulse * uIntensity, 0.0, 0.72);
    vec3 hotCore = mix(uColor, vec3(1.0, 0.92, 0.72), pow(1.0 - along, 3.2) * 0.55);
    outColor = vec4(hotCore, alpha);
  }
`;

const SURVEY_LASER_VS = `
  uniform float uHorizonBend;
  out vec2 vUv;
  out vec3 vWorldPos;
  out vec3 vWorldNorm;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNorm = normalize(mat3(modelMatrix) * normal);
    vec4 mv = viewMatrix * worldPos;
    mv.y -= uHorizonBend * (mv.z * mv.z) * 0.0018;
    gl_Position = projectionMatrix * mv;
  }
`;

const SURVEY_LASER_FS = `
  precision highp float;

  uniform float uTime;
  uniform float uPhase;
  uniform vec3 uColor;
  uniform vec3 uCamPos;

  in vec2 vUv;
  in vec3 vWorldPos;
  in vec3 vWorldNorm;

  out vec4 outColor;

  void main() {
    // Fan emanates from apex at (0.5, 1.0) downward across vUv.y in [0, 1]
    float distFromApex = clamp(1.0 - vUv.y, 0.001, 1.0);
    float xOff = (vUv.x - 0.5) * 2.0;
    float fanHalf = mix(0.03, 0.98, distFromApex);
    float fanMask = 1.0 - smoothstep(fanHalf * 0.76, fanHalf, abs(xOff));
    if (fanMask <= 0.001) discard;

    float rayAngle = xOff / max(0.04, fanHalf);
    // Crisp micro-LIDAR rays + active gliding survey scan beam
    float rayGrid = 0.65 + 0.35 * pow(0.5 + 0.5 * cos(rayAngle * 34.0), 4.0);
    float scanPos = sin(uTime * 1.35 + uPhase) * 0.78;
    float scanBeam = exp(-pow((rayAngle - scanPos) * 10.5, 2.0));

    // Soft distance fade into far cavern wall + hot diode apex
    float farFade = pow(1.0 - distFromApex, 1.15) * smoothstep(0.0, 0.04, distFromApex);
    float apexGlow = exp(-distFromApex * 9.0) * exp(-xOff * xOff * 60.0);

    // Subtle grazing boost without harsh edge pop
    vec3 N = normalize(vWorldNorm);
    vec3 V = normalize(uCamPos - vWorldPos);
    float viewFade = 0.55 + 0.45 * abs(dot(N, V));

    float sheetAlpha = fanMask * farFade * (0.14 * rayGrid + 0.32 * scanBeam) * viewFade;
    float alpha = clamp(sheetAlpha + apexGlow * 0.65, 0.0, 0.78);
    vec3 col = mix(uColor, vec3(1.0, 0.98, 0.96), clamp(scanBeam * 0.45 + apexGlow * 0.75, 0.0, 0.85));
    outColor = vec4(col, alpha);
  }
`;

const OPAQUE_ACCENT_VS = `
  uniform float uHorizonBend;
  out vec3 vWorldNorm;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldNorm = normalize(mat3(modelMatrix) * normal);
    vec4 mv = viewMatrix * worldPos;
    mv.y -= uHorizonBend * (mv.z * mv.z) * 0.0018;
    gl_Position = projectionMatrix * mv;
  }
`;

const OPAQUE_ACCENT_FS = `
  precision highp float;
  uniform vec3 uBaseColor;
  uniform vec3 uEmissive;
  in vec3 vWorldNorm;
  out vec4 outColor;

  void main() {
    vec3 N = normalize(vWorldNorm);
    float diff = 0.35 + 0.65 * max(0.0, dot(N, normalize(vec3(0.35, 0.85, 0.4))));
    // Alpha strictly 0.0 so SSR never mistakes housing fixtures for reflective floors
    outColor = vec4(uBaseColor * diff + uEmissive, 0.0);
  }
`;

const PEBBLE_INST_VS = `
  in float aShade;
  uniform float uHorizonBend;
  out vec3 vWorldNorm;
  out float vShade;

  void main() {
    vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
    mat3 instRot = mat3(instanceMatrix);
    vWorldNorm = normalize(mat3(modelMatrix) * (instRot * normal));
    vShade = aShade;
    vec4 mv = viewMatrix * worldPos;
    mv.y -= uHorizonBend * (mv.z * mv.z) * 0.0018;
    gl_Position = projectionMatrix * mv;
  }
`;

const PEBBLE_INST_FS = `
  precision highp float;
  uniform vec3 uRockTint;
  uniform vec3 uLightTint;
  in vec3 vWorldNorm;
  in float vShade;
  out vec4 outColor;

  void main() {
    vec3 N = normalize(vWorldNorm);
    float ndl = max(0.0, dot(N, normalize(vec3(0.28, 0.92, 0.25))));
    vec3 col = uRockTint * (0.28 + 0.72 * ndl) * vShade + uLightTint * (0.14 * ndl);
    // Opaque rock fleck writes alpha 0.0 to preserve floor SSR weights
    outColor = vec4(col, 0.0);
  }
`;

const PUFF_INST_VS = `
  in float aLifeFrac;
  uniform float uHorizonBend;
  out vec2 vUv;
  out float vLifeFrac;

  void main() {
    vUv = uv;
    vLifeFrac = aLifeFrac;

    // Cylindrical/spherical camera-facing billboarding per instance
    vec4 centerWorld = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float scaleX = length(vec3(instanceMatrix[0][0], instanceMatrix[0][1], instanceMatrix[0][2]));
    float scaleY = length(vec3(instanceMatrix[1][0], instanceMatrix[1][1], instanceMatrix[1][2]));

    vec4 mvCenter = viewMatrix * centerWorld;
    mvCenter.y -= uHorizonBend * (mvCenter.z * mvCenter.z) * 0.0018;
    mvCenter.xy += position.xy * vec2(scaleX, scaleY);
    gl_Position = projectionMatrix * mvCenter;
  }
`;

const PUFF_INST_FS = `
  precision highp float;
  uniform vec3 uPuffColor;
  in vec2 vUv;
  in float vLifeFrac;
  out vec4 outColor;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    float soft = exp(-r2 * 2.8) * (1.0 - r2);
    float env = sin(clamp(vLifeFrac, 0.0, 1.0) * 3.14159265);
    float alpha = clamp(soft * env * 0.42, 0.0, 0.58);
    outColor = vec4(uPuffColor * (0.85 + 0.35 * (1.0 - vLifeFrac)), alpha);
  }
`;

// ==================== FLOOR PALETTES & PLACEMENT HELPERS ====================

function getFloorAtmospherePalette(floorNum) {
  if (floorNum === 1) {
    return {
      moteA: new THREE.Color('#ffe8c4'),
      moteB: new THREE.Color('#cbe8ff'),
      exciteTint: new THREE.Color('#e8f7ff'),
      pebbleRock: new THREE.Color('#7a7772'),
      pebbleLight: new THREE.Color('#ffe8c4'),
      puffColor: new THREE.Color('#d6cbb8'),
      driftY: -0.14
    };
  }
  if (floorNum === 2) {
    return {
      moteA: new THREE.Color('#ff9c42'),
      moteB: new THREE.Color('#38e8ff'),
      exciteTint: new THREE.Color('#ffd38c'),
      pebbleRock: new THREE.Color('#5a4b44'),
      pebbleLight: new THREE.Color('#ff9c42'),
      puffColor: new THREE.Color('#c9946b'),
      driftY: 0.28 // Volcanic thermal updraft!
    };
  }
  if (floorNum === 3) {
    return {
      moteA: new THREE.Color('#e8d8b0'),
      moteB: new THREE.Color('#52f0d8'),
      exciteTint: new THREE.Color('#a4fff0'),
      pebbleRock: new THREE.Color('#665f56'),
      pebbleLight: new THREE.Color('#80f0dc'),
      puffColor: new THREE.Color('#9fb5ae'),
      driftY: 0.08
    };
  }
  return {
    moteA: new THREE.Color('#ff7a6b'),
    moteB: new THREE.Color('#42e8ff'),
    exciteTint: new THREE.Color('#ffc499'),
    pebbleRock: new THREE.Color('#524046'),
    pebbleLight: new THREE.Color('#ff7a6b'),
    puffColor: new THREE.Color('#b5858a'),
    driftY: 0.16
  };
}

function selectAgingFixtureMap(fixtures, seed) {
  const map = new Map();
  const list = Array.isArray(fixtures) ? fixtures : [];
  const count = list.length;
  if (count === 0) return map;

  const target = Math.max(1, Math.round(count * 0.18));
  const scored = [];
  for (let i = 0; i < count; i++) {
    scored.push({
      idx: i,
      score: hash11(i * 19.31 + seed * 0.731 + 2.71)
    });
  }
  scored.sort((a, b) => a.score - b.score);

  for (let k = 0; k < Math.min(target, count); k++) {
    const idx = scored[k].idx;
    const tubeSeed = 17.0 + idx * 31.7 + (seed % 997) * 0.37;
    map.set(idx, tubeSeed);
  }
  return map;
}

function computeStratum2BeaconPlacements(graph, anomaly) {
  const placements = [];
  const rooms = graph && Array.isArray(graph.rooms) ? graph.rooms : [];

  const addMount = (pos, ceilH, phase, radius) => {
    // Avoid duplicate beacons within 10m of one another
    for (let i = 0; i < placements.length; i++) {
      const p = placements[i].pos;
      const d = Math.hypot(p[0] - pos[0], p[1] - pos[1], p[2] - pos[2]);
      if (d < 10.0) return;
    }
    placements.push({
      pos: [pos[0], pos[1] + ceilH, pos[2]],
      phase,
      beamLength: clamp(radius * 1.15, 10.5, 16.5)
    });
  };

  // 1. Compromised Cheyenne entry bay (Stratum II room 0)
  if (rooms.length > 0) {
    const entry = rooms[0];
    const ceilOffset = Math.max(4.5, (entry.archTop || (entry.height ? entry.height * 0.46 : 7.5)) - 1.3);
    addMount(entry.pos, ceilOffset, 0.35, entry.radius || 12.0);
  }

  // 2. 5-Corner Square breach entrance (BAY 05 host room) & mining drill corner
  if (anomaly && anomaly.type === 'five_corner') {
    const hostRoom = rooms.find((r) => r.mazeRoomId === anomaly.bay5HostRoomId);
    if (hostRoom) {
      const ceilOffset = Math.max(4.5, (hostRoom.archTop || (hostRoom.height ? hostRoom.height * 0.46 : 7.5)) - 1.2);
      addMount(hostRoom.pos, ceilOffset, 2.25, hostRoom.radius || 12.0);
    } else if (anomaly.outerHintPos) {
      addMount(anomaly.outerHintPos, 6.4, 2.25, 12.0);
    }

    if (anomaly.drillCornerPos) {
      const drillRoom = rooms.find(
        (r) => Math.hypot(r.pos[0] - anomaly.drillCornerPos[0], r.pos[2] - anomaly.drillCornerPos[2]) < 5.0
      );
      const ceilOffset = drillRoom
        ? Math.max(4.5, (drillRoom.archTop || (drillRoom.height ? drillRoom.height * 0.46 : 7.5)) - 1.2)
        : 6.4;
      addMount(anomaly.drillCornerPos, ceilOffset, 4.4, drillRoom ? drillRoom.radius : 12.0);
    }
  }

  // Fallback to ensure 2-3 beacons if graph has rooms without anomaly metadata
  if (placements.length < 2 && rooms.length > 1) {
    const mid = rooms[Math.floor(rooms.length / 2)];
    const ceilOffset = Math.max(4.5, (mid.archTop || 7.2) - 1.2);
    addMount(mid.pos, ceilOffset, 2.4, mid.radius || 12.0);
  }
  if (placements.length < 3 && rooms.length > 2) {
    const far = rooms[rooms.length - 1];
    const ceilOffset = Math.max(4.5, (far.archTop || 7.2) - 1.2);
    addMount(far.pos, ceilOffset, 4.6, far.radius || 12.0);
  }

  // Synthetic fallback if called without a graph (e.g., standalone preview/test)
  if (placements.length === 0) {
    addMount([0, 0, 0], 6.8, 0.35, 12.0);
    addMount([0, 0, -34], 6.8, 2.45, 12.0);
  }

  return placements.slice(0, 3);
}

function computeStratum2LaserPlacements(graph, anomaly) {
  const placements = [];
  const rooms = graph && Array.isArray(graph.rooms) ? graph.rooms : [];
  const edges = graph && Array.isArray(graph.edges) ? graph.edges : [];

  const cornerRoomIds = new Set(
    anomaly && anomaly.type === 'five_corner' && Array.isArray(anomaly.corners)
      ? anomaly.corners.map((c) => c.roomId)
      : []
  );

  // Score edges to prioritize 5-Corner approaches, vertical excavation shafts, and early entry shafts
  const scoredEdges = edges
    .map((e, idx) => {
      const ra = rooms[e.a];
      const rb = rooms[e.b];
      if (!ra || !rb) return null;
      const dx = rb.pos[0] - ra.pos[0];
      const dy = rb.pos[1] - ra.pos[1];
      const dz = rb.pos[2] - ra.pos[2];
      const len = Math.hypot(dx, dy, dz);
      if (len < 4.0) return null;
      const nearCorner =
        cornerRoomIds.has(ra.mazeRoomId) || cornerRoomIds.has(rb.mazeRoomId);
      let prio = 0;
      if (nearCorner) prio += 3;
      if (e.axis === 'y') prio += 2;
      if (e.a === 0 || e.b === 0) prio += 1.5;
      return { e, ra, rb, dx, dy, dz, len, prio, idx };
    })
    .filter(Boolean);

  scoredEdges.sort((a, b) => b.prio - a.prio || a.idx - b.idx);

  const chosenCenters = [];
  for (let i = 0; i < scoredEdges.length && placements.length < 4; i++) {
    const item = scoredEdges[i];
    const mid = [
      (item.ra.pos[0] + item.rb.pos[0]) * 0.5,
      (item.ra.pos[1] + item.rb.pos[1]) * 0.5,
      (item.ra.pos[2] + item.rb.pos[2]) * 0.5
    ];

    let tooClose = false;
    for (const c of chosenCenters) {
      if (Math.hypot(c[0] - mid[0], c[1] - mid[1], c[2] - mid[2]) < 14.0) {
        tooClose = true;
        break;
      }
    }
    if (tooClose) continue;
    chosenCenters.push(mid);

    const tunnelR = item.e.tunnelR || 6.0;
    const isEmerald = (placements.length % 2) === 0;
    const yaw = Math.atan2(item.dx, item.dz);
    placements.push({
      pos: mid,
      yaw,
      axis: item.e.axis,
      spanW: clamp(tunnelR * 1.95, 9.0, 14.5),
      spanH: clamp(tunnelR * 1.95, 9.0, 14.5),
      tiltZ: (placements.length % 2 === 0 ? 1 : -1) * (0.56 + (placements.length % 3) * 0.08),
      tiltX: item.e.axis === 'y' ? 0.65 : 0.22,
      colorHex: isEmerald ? '#22f5b8' : '#ff4858',
      phase: placements.length * 1.73 + 0.4,
      speed: 0.58 + (placements.length % 3) * 0.14
    });
  }

  // Fallback if graph has fewer than 3 edges
  if (placements.length < 3) {
    const fallbackPoints = [
      [0, 1.5, -18],
      [14, 1.5, -36],
      [-14, 1.5, -36]
    ];
    for (let k = placements.length; k < 3; k++) {
      const fp = rooms[k] ? [rooms[k].pos[0], rooms[k].pos[1] + 1.0, rooms[k].pos[2]] : fallbackPoints[k];
      placements.push({
        pos: fp,
        yaw: k * 0.9,
        axis: 'z',
        spanW: 11.5,
        spanH: 11.5,
        tiltZ: (k % 2 === 0 ? 1 : -1) * 0.62,
        tiltX: 0.22,
        colorHex: k % 2 === 0 ? '#22f5b8' : '#ff4858',
        phase: k * 1.73 + 0.4,
        speed: 0.62 + k * 0.1
      });
    }
  }

  return placements;
}

// ==================== MAIN THREE.JS WEBGL2 ATMOSPHERE RIG ====================

/**
 * Builds the complete Area 51 Atmosphere & Reactive FX WebGL2 rig:
 * 1. Reactive Downwash Dust Motes (Stratum I) & Volcanic Mineral Embers (Stratum II)
 * 2. 60Hz Fluorescent Ballast Flicker + Stratum II Rotating Amber Warning Beacons
 * 3. Stratum II Geological Survey Laser Grids + Weapon-Shock Dust & Pebble Cascades
 *
 * All transparent/additive materials enforce depthWrite: false and SSR-safe CustomBlending.
 */
export function createArea51AtmosphereFx({
  graph = null,
  floorNum = 1,
  fixtures = [],
  anomaly = null,
  sdfField = null,
  seed = 1986
} = {}) {
  const rng = makeMulberry32((seed >>> 0) + floorNum * 7919);
  const palette = getFloorAtmospherePalette(floorNum);
  const group = new THREE.Group();
  group.name = `Area51AtmosphereFx_Floor${floorNum}`;

  const geometriesToDispose = [];
  const materialsToDispose = [];
  const horizonUniformMaterials = [];

  const trackGeo = (g) => {
    geometriesToDispose.push(g);
    return g;
  };
  const trackMat = (m, hasHorizon = true) => {
    materialsToDispose.push(m);
    if (hasHorizon && m.uniforms && m.uniforms.uHorizonBend) {
      horizonUniformMaterials.push(m);
    }
    return m;
  };

  // ---------------------------------------------------------------------------
  // EFFECT 1: Reactive Downwash Dust Motes (Stratum I) / Volcanic Embers (Stratum II)
  // ---------------------------------------------------------------------------
  const motePositions = new Float32Array(MOTE_COUNT * 3);
  const moteVelocities = new Float32Array(MOTE_COUNT * 3);
  const moteColors = new Float32Array(MOTE_COUNT * 3);
  const moteSizes = new Float32Array(MOTE_COUNT);
  const motePhases = new Float32Array(MOTE_COUNT);
  const moteExcites = new Float32Array(MOTE_COUNT);

  const originRoom =
    graph && Array.isArray(graph.rooms) && graph.rooms.length > 0
      ? graph.rooms[0].pos
      : [0, 0, 0];

  const evalAirSdf =
    sdfField && typeof sdfField.evalBaseSDF === 'function'
      ? (x, y, z) => sdfField.evalBaseSDF(x, y, z)
      : null;
  const evalAirGrad =
    sdfField && typeof sdfField.evalGrad === 'function'
      ? (x, y, z) => sdfField.evalGrad(x, y, z)
      : null;

  const tmpColor = new THREE.Color();
  for (let i = 0; i < MOTE_COUNT; i++) {
    const i3 = i * 3;
    let px = originRoom[0] + (rng() - 0.5) * BUBBLE_DIAMETER;
    let py = originRoom[1] + (rng() - 0.5) * BUBBLE_DIAMETER;
    let pz = originRoom[2] + (rng() - 0.5) * BUBBLE_DIAMETER;

    // Sample open carved cavern interior when SDF is provided
    if (evalAirSdf) {
      for (let attempt = 0; attempt < 6; attempt++) {
        if (evalAirSdf(px, py, pz) < -0.5) break;
        px = originRoom[0] + (rng() - 0.5) * BUBBLE_DIAMETER;
        py = originRoom[1] + (rng() - 0.5) * BUBBLE_DIAMETER;
        pz = originRoom[2] + (rng() - 0.5) * BUBBLE_DIAMETER;
      }
    }

    motePositions[i3] = px;
    motePositions[i3 + 1] = py;
    motePositions[i3 + 2] = pz;

    moteVelocities[i3] = (rng() - 0.5) * 0.25;
    moteVelocities[i3 + 1] = palette.driftY * (0.5 + rng());
    moteVelocities[i3 + 2] = (rng() - 0.5) * 0.25;

    const mixT = rng();
    tmpColor.copy(palette.moteA).lerp(palette.moteB, mixT < 0.58 ? mixT * 0.25 : 0.72 + (mixT - 0.58) * 0.65);
    moteColors[i3] = tmpColor.r;
    moteColors[i3 + 1] = tmpColor.g;
    moteColors[i3 + 2] = tmpColor.b;

    moteSizes[i] = 1.15 + rng() * 2.35;
    motePhases[i] = rng() * 10.0;
    moteExcites[i] = 0.0;
  }

  const moteGeo = trackGeo(new THREE.BufferGeometry());
  const motePosAttr = new THREE.BufferAttribute(motePositions, 3);
  motePosAttr.setUsage(THREE.DynamicDrawUsage);
  const moteExciteAttr = new THREE.BufferAttribute(moteExcites, 1);
  moteExciteAttr.setUsage(THREE.DynamicDrawUsage);

  moteGeo.setAttribute('position', motePosAttr);
  moteGeo.setAttribute('aColor', new THREE.BufferAttribute(moteColors, 3));
  moteGeo.setAttribute('aSize', new THREE.BufferAttribute(moteSizes, 1));
  moteGeo.setAttribute('aPhase', new THREE.BufferAttribute(motePhases, 1));
  moteGeo.setAttribute('aExcite', moteExciteAttr);

  const moteMat = trackMat(
    applySsrSafeAdditiveBlend(
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: MOTE_VS,
        fragmentShader: MOTE_FS,
        uniforms: {
          uTime: { value: 0.0 },
          uPointScale: { value: 115.0 },
          uHorizonBend: { value: 0.0 },
          uCamPos: { value: new THREE.Vector3(originRoom[0], originRoom[1], originRoom[2]) },
          uExciteTint: { value: palette.exciteTint.clone() }
        }
      })
    )
  );

  const motePoints = new THREE.Points(moteGeo, moteMat);
  motePoints.frustumCulled = false;
  motePoints.renderOrder = 14;
  group.add(motePoints);

  // ---------------------------------------------------------------------------
  // EFFECT 2A: 60Hz Fluorescent Ballast Flicker + Stratum I Aging Tube Coronas
  // ---------------------------------------------------------------------------
  const agingFixtureMap = selectAgingFixtureMap(fixtures, seed);
  const agingFixtureIndices = Array.from(agingFixtureMap.keys()).sort((a, b) => a - b);

  function getFixtureFlickerScale(fixtureIndex, time) {
    const idx = Math.floor(Number.isFinite(fixtureIndex) ? fixtureIndex : -1);
    if (idx < 0) return 1.0;

    if (agingFixtureMap.size > 0) {
      const tubeSeed = agingFixtureMap.get(idx);
      if (tubeSeed === undefined) return 1.0;
      return computeBallastFlicker(time, tubeSeed);
    }

    // Fallback when fixtures array was not passed at construction
    const h = hash11(idx * 19.31 + seed * 0.731 + 2.71);
    if (h >= 0.18) return 1.0;
    return computeBallastFlicker(time, 17.0 + idx * 31.7 + (seed % 997) * 0.37);
  }

  // Mount subtle sputtering additive fluorescent halos on Stratum I aging ballast tubes
  const flickeringCoronas = [];
  if (floorNum === 1 && Array.isArray(fixtures) && agingFixtureIndices.length > 0) {
    const coronaGeo = trackGeo(new THREE.PlaneGeometry(3.8, 3.8));
    for (let k = 0; k < agingFixtureIndices.length; k++) {
      const fIdx = agingFixtureIndices[k];
      const f = fixtures[fIdx];
      if (!f || !f.pos) continue;
      const coronaMat = trackMat(
        applySsrSafeAdditiveBlend(
          new THREE.ShaderMaterial({
            glslVersion: THREE.GLSL3,
            vertexShader: CORONA_VS,
            fragmentShader: CORONA_FS,
            side: THREE.DoubleSide,
            uniforms: {
              uHorizonBend: { value: 0.0 },
              uColor: { value: new THREE.Color('#d8eeff') },
              uOpacity: { value: 0.24 }
            }
          })
        )
      );
      const quad = new THREE.Mesh(coronaGeo, coronaMat);
      quad.position.set(f.pos[0], f.pos[1] - 0.18, f.pos[2]);
      quad.rotation.x = Math.PI * 0.5;
      quad.frustumCulled = false;
      quad.renderOrder = 12;
      group.add(quad);
      flickeringCoronas.push({ fixtureIndex: fIdx, mat: coronaMat });
    }
  }

  // ---------------------------------------------------------------------------
  // EFFECT 2B: Stratum II Slow-Rotating Amber Industrial Warning Beacon Rigs
  // ---------------------------------------------------------------------------
  const beaconRigs = [];
  if (floorNum === 2) {
    const beaconPlacements = computeStratum2BeaconPlacements(graph, anomaly);
    const housingGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.58, 0.42, 12));
    const lensGeo = trackGeo(new THREE.OctahedronGeometry(0.44, 1));
    const housingMat = trackMat(
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: OPAQUE_ACCENT_VS,
        fragmentShader: OPAQUE_ACCENT_FS,
        uniforms: {
          uHorizonBend: { value: 0.0 },
          uBaseColor: { value: new THREE.Color('#2a2826') },
          uEmissive: { value: new THREE.Color('#1a0c02') }
        }
      })
    );
    const lensMat = trackMat(
      applySsrSafeAdditiveBlend(
        new THREE.ShaderMaterial({
          glslVersion: THREE.GLSL3,
          vertexShader: CORONA_VS,
          fragmentShader: `
            precision highp float;
            uniform vec3 uColor;
            uniform float uOpacity;
            in vec2 vUv;
            out vec4 outColor;
            void main() {
              outColor = vec4(uColor, clamp(uOpacity, 0.0, 0.92));
            }
          `,
          uniforms: {
            uHorizonBend: { value: 0.0 },
            uColor: { value: new THREE.Color('#ffb13b') },
            uOpacity: { value: 0.85 }
          }
        })
      )
    );

    for (let i = 0; i < beaconPlacements.length; i++) {
      const bp = beaconPlacements[i];
      const root = new THREE.Group();
      root.position.set(bp.pos[0], bp.pos[1], bp.pos[2]);

      const housing = new THREE.Mesh(housingGeo, housingMat);
      housing.position.y = 0.22;
      root.add(housing);

      const lens = new THREE.Mesh(lensGeo, lensMat);
      lens.position.y = -0.14;
      root.add(lens);

      const pivot = new THREE.Group();
      pivot.position.y = -0.16;
      pivot.rotation.y = bp.phase;

      // Twin opposing open volumetric light-fan cones rotating at 1.45 rad/s
      const coneLen = bp.beamLength;
      const coneRadius = coneLen * 0.27;
      const coneGeo = trackGeo(new THREE.ConeGeometry(coneRadius, coneLen, 20, 1, true));
      // Shift apex to origin, extending along -Y, then rotate horizontally onto +Z / -Z
      coneGeo.translate(0, -coneLen * 0.5, 0);

      const coneMat = trackMat(
        applySsrSafeAdditiveBlend(
          new THREE.ShaderMaterial({
            glslVersion: THREE.GLSL3,
            vertexShader: BEACON_CONE_VS,
            fragmentShader: BEACON_CONE_FS,
            side: THREE.DoubleSide,
            uniforms: {
              uTime: { value: 0.0 },
              uHorizonBend: { value: 0.0 },
              uCamPos: { value: new THREE.Vector3() },
              uColor: { value: new THREE.Color('#ff9624') },
              uIntensity: { value: 0.34 }
            }
          })
        )
      );

      const conePosZ = new THREE.Mesh(coneGeo, coneMat);
      conePosZ.rotation.set(-Math.PI * 0.5 + 0.14, 0, 0); // Slight downward sweep into cavern floor
      conePosZ.frustumCulled = false;
      conePosZ.renderOrder = 15;

      const coneNegZ = new THREE.Mesh(coneGeo, coneMat);
      coneNegZ.rotation.set(-Math.PI * 0.5 + 0.14, Math.PI, 0); // Exact opposing downward sweep
      coneNegZ.frustumCulled = false;
      coneNegZ.renderOrder = 15;

      pivot.add(conePosZ, coneNegZ);
      root.add(pivot);
      group.add(root);

      beaconRigs.push({
        root,
        pivot,
        coneMat,
        basePhase: bp.phase,
        angularSpeed: 1.45
      });
    }
  }

  // ---------------------------------------------------------------------------
  // EFFECT 3A: Stratum II Geological Survey Laser Grids (Emerald & Crimson)
  // ---------------------------------------------------------------------------
  const laserRigs = [];
  if (floorNum === 2) {
    const laserPlacements = computeStratum2LaserPlacements(graph, anomaly);
    const diodeGeo = trackGeo(new THREE.BoxGeometry(0.45, 0.32, 0.45));
    const diodeMat = trackMat(
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: OPAQUE_ACCENT_VS,
        fragmentShader: OPAQUE_ACCENT_FS,
        uniforms: {
          uHorizonBend: { value: 0.0 },
          uBaseColor: { value: new THREE.Color('#22262b') },
          uEmissive: { value: new THREE.Color('#0c1c18') }
        }
      })
    );

    for (let i = 0; i < laserPlacements.length; i++) {
      const lp = laserPlacements[i];
      const holder = new THREE.Group();
      holder.position.set(lp.pos[0], lp.pos[1], lp.pos[2]);
      holder.rotation.y = lp.yaw;

      const pivot = new THREE.Group();
      pivot.rotation.set(lp.tiltX, 0, lp.tiltZ);

      const fanGeo = trackGeo(new THREE.PlaneGeometry(lp.spanW, lp.spanH, 1, 1));
      const fanMat = trackMat(
        applySsrSafeAdditiveBlend(
          new THREE.ShaderMaterial({
            glslVersion: THREE.GLSL3,
            vertexShader: SURVEY_LASER_VS,
            fragmentShader: SURVEY_LASER_FS,
            side: THREE.DoubleSide,
            uniforms: {
              uTime: { value: 0.0 },
              uPhase: { value: lp.phase },
              uHorizonBend: { value: 0.0 },
              uColor: { value: new THREE.Color(lp.colorHex) },
              uCamPos: { value: new THREE.Vector3() }
            }
          })
        )
      );

      const fanMesh = new THREE.Mesh(fanGeo, fanMat);
      fanMesh.frustumCulled = false;
      fanMesh.renderOrder = 13;

      const diode = new THREE.Mesh(diodeGeo, diodeMat);
      diode.position.set(0, lp.spanH * 0.5, 0);

      pivot.add(fanMesh, diode);
      holder.add(pivot);
      group.add(holder);

      laserRigs.push({
        holder,
        pivot,
        mat: fanMat,
        baseTiltX: lp.tiltX,
        baseTiltZ: lp.tiltZ,
        phase: lp.phase,
        speed: lp.speed
      });
    }
  }

  // ---------------------------------------------------------------------------
  // EFFECT 3B: Weapon-Shock Ceiling Dust & Rock Pebble Cascade (InstancedMesh)
  // ---------------------------------------------------------------------------
  const dustPool = createDustFallPool(96, seed + floorNum * 313);
  const maxDust = dustPool.maxParticles;

  const pebbleGeo = trackGeo(new THREE.IcosahedronGeometry(1.0, 0));
  const pebbleShadeArr = new Float32Array(maxDust);
  const pebbleShadeAttr = new THREE.InstancedBufferAttribute(pebbleShadeArr, 1);
  pebbleShadeAttr.setUsage(THREE.DynamicDrawUsage);
  pebbleGeo.setAttribute('aShade', pebbleShadeAttr);

  const pebbleMat = trackMat(
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: PEBBLE_INST_VS,
      fragmentShader: PEBBLE_INST_FS,
      uniforms: {
        uHorizonBend: { value: 0.0 },
        uRockTint: { value: palette.pebbleRock.clone() },
        uLightTint: { value: palette.pebbleLight.clone() }
      }
    })
  );

  const pebbleMesh = new THREE.InstancedMesh(pebbleGeo, pebbleMat, maxDust);
  pebbleMesh.count = 0;
  pebbleMesh.frustumCulled = false;
  pebbleMesh.renderOrder = 11;
  group.add(pebbleMesh);

  const puffGeo = trackGeo(new THREE.PlaneGeometry(2.0, 2.0));
  const puffLifeArr = new Float32Array(maxDust);
  const puffLifeAttr = new THREE.InstancedBufferAttribute(puffLifeArr, 1);
  puffLifeAttr.setUsage(THREE.DynamicDrawUsage);
  puffGeo.setAttribute('aLifeFrac', puffLifeAttr);

  const puffMat = trackMat(
    applySsrSafeAdditiveBlend(
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader: PUFF_INST_VS,
        fragmentShader: PUFF_INST_FS,
        side: THREE.DoubleSide,
        uniforms: {
          uHorizonBend: { value: 0.0 },
          uPuffColor: { value: palette.puffColor.clone() }
        }
      })
    )
  );

  const puffMesh = new THREE.InstancedMesh(puffGeo, puffMat, maxDust);
  puffMesh.count = 0;
  puffMesh.frustumCulled = false;
  puffMesh.renderOrder = 15;
  group.add(puffMesh);

  const instMatrix = new THREE.Matrix4();
  const instPos = new THREE.Vector3();
  const instQuat = new THREE.Quaternion();
  const instEuler = new THREE.Euler();
  const instScale = new THREE.Vector3();

  function syncDustFallInstances() {
    let pebbleCount = 0;
    let puffCount = 0;

    if (dustPool.activeCount > 0) {
      for (let i = 0; i < maxDust; i++) {
        if (dustPool.active[i] === 0) continue;
        const i3 = i * 3;
        const lifeFrac = dustPool.life[i] > 1e-4 ? clamp(dustPool.age[i] / dustPool.life[i], 0.0, 1.0) : 1.0;

        if (dustPool.kind[i] === 1) {
          const s = dustPool.size[i] * (1.0 - smoothstep(0.72, 1.0, lifeFrac) * 0.75);
          instPos.set(dustPool.pos[i3], dustPool.pos[i3 + 1], dustPool.pos[i3 + 2]);
          instEuler.set(dustPool.rot[i3], dustPool.rot[i3 + 1], dustPool.rot[i3 + 2]);
          instQuat.setFromEuler(instEuler);
          // Non-uniform angular rock fleck proportion
          const aspect = 0.65 + dustPool.seed[i] * 0.7;
          instScale.set(s * aspect, s * 0.72, s * (1.35 - aspect * 0.45));
          instMatrix.compose(instPos, instQuat, instScale);
          pebbleMesh.setMatrixAt(pebbleCount, instMatrix);
          pebbleShadeArr[pebbleCount] = 0.72 + dustPool.seed[i] * 0.48;
          pebbleCount++;
        } else {
          const expand = 1.0 + lifeFrac * 1.45;
          const s = dustPool.size[i] * expand;
          instPos.set(dustPool.pos[i3], dustPool.pos[i3 + 1], dustPool.pos[i3 + 2]);
          instQuat.identity();
          instScale.set(s, s, s);
          instMatrix.compose(instPos, instQuat, instScale);
          puffMesh.setMatrixAt(puffCount, instMatrix);
          puffLifeArr[puffCount] = lifeFrac;
          puffCount++;
        }
      }
    }

    pebbleMesh.count = pebbleCount;
    puffMesh.count = puffCount;
    if (pebbleCount > 0) {
      pebbleMesh.instanceMatrix.needsUpdate = true;
      pebbleShadeAttr.needsUpdate = true;
    }
    if (puffCount > 0) {
      puffMesh.instanceMatrix.needsUpdate = true;
      puffLifeAttr.needsUpdate = true;
    }
  }

  function triggerImpactDust(worldPos, normal = [0, -1, 0], intensity = 1.0) {
    const spawned = dustPool.triggerBurst(worldPos, normal, intensity);
    syncDustFallInstances();
    return spawned;
  }

  // ---------------------------------------------------------------------------
  // FRAME UPDATE
  // ---------------------------------------------------------------------------
  const moteTmpPos = [0, 0, 0];

  function update(dt, time, shipState = null, camPos = null, opts = null) {
    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0.0;
    const safeTime = Number.isFinite(time) ? time : 0.0;

    // Resolve ship telemetry defensively (supports arrays or Vector3)
    const hasShip = Boolean(shipState && shipState.pos);
    const shipPos = hasShip ? readVec3(shipState.pos, 0, 0, 0) : null;
    const shipUp = hasShip
      ? readVec3((shipState.basis && shipState.basis.up) || shipState.up, 0, 1, 0)
      : [0, 1, 0];
    let throttle = 0.5;
    if (hasShip) {
      if (Number.isFinite(shipState.throttle)) {
        throttle = shipState.throttle;
      } else if (Number.isFinite(shipState.thrust) || Number.isFinite(shipState.boost)) {
        throttle = clamp(Math.abs(shipState.thrust || 0) * 0.65 + (shipState.boost || 0) * 0.55 + 0.25, 0.0, 1.5);
      } else if (Number.isFinite(shipState.speed)) {
        throttle = clamp(0.25 + shipState.speed / 24.0, 0.25, 1.4);
      }
    }

    const cam = camPos
      ? readVec3(camPos, 0, 0, 0)
      : (shipPos ? shipPos : [originRoom[0], originRoom[1], originRoom[2]]);

    const horizonBend = opts && Number.isFinite(opts.horizonBend) ? opts.horizonBend : 0.0;
    for (let i = 0; i < horizonUniformMaterials.length; i++) {
      horizonUniformMaterials[i].uniforms.uHorizonBend.value = horizonBend;
    }

    // 1. Update Reactive Downwash Dust Motes / Volcanic Mineral Embers
    const drag = Math.exp(-2.15 * safeDt);
    const swirlTime = safeTime * 0.45;
    for (let i = 0; i < MOTE_COUNT; i++) {
      const i3 = i * 3;
      const ph = motePhases[i];

      let px = motePositions[i3];
      let py = motePositions[i3 + 1];
      let pz = motePositions[i3 + 2];

      let vx = moteVelocities[i3];
      let vy = moteVelocities[i3 + 1];
      let vz = moteVelocities[i3 + 2];

      // Ambient gentle cavern air currents
      const ambX = Math.sin(swirlTime + ph * 1.9 + py * 0.14) * 0.42;
      const ambY = palette.driftY + Math.cos(swirlTime * 0.8 + ph * 2.3 + px * 0.12) * 0.22;
      const ambZ = Math.cos(swirlTime * 0.9 + ph * 1.7 + pz * 0.14) * 0.42;

      vx = vx * drag + ambX * (1.0 - drag);
      vy = vy * drag + ambY * (1.0 - drag);
      vz = vz * drag + ambZ * (1.0 - drag);

      // Physical downwash impulse from S-4 ventral Element-115 gravity amplifiers
      let exciteTarget = 0.0;
      if (shipPos && safeDt > 0.0) {
        moteTmpPos[0] = px;
        moteTmpPos[1] = py;
        moteTmpPos[2] = pz;
        const imp = computeDownwashImpulse(moteTmpPos, shipPos, shipUp, throttle, 11.0);
        const impMag = Math.hypot(imp[0], imp[1], imp[2]);
        if (impMag > 1e-4) {
          vx += imp[0] * safeDt * 1.85;
          vy += imp[1] * safeDt * 1.85;
          vz += imp[2] * safeDt * 1.85;
          exciteTarget = clamp(impMag / 10.5, 0.0, 1.0);
        }
      }

      // Clamp maximum mote speed so extreme boosts stay graceful
      const spd = Math.hypot(vx, vy, vz);
      if (spd > 18.0) {
        const inv = 18.0 / spd;
        vx *= inv;
        vy *= inv;
        vz *= inv;
      }

      px += vx * safeDt;
      py += vy * safeDt;
      pz += vz * safeDt;

      // Ground-effect & wall deflection against carved rock SDF so hovering over the
      // Cheyenne hangar floor visibly blasts a radial glowing dust vortex across the floor!
      if (evalAirSdf && evalAirGrad) {
        const dSdf = evalAirSdf(px, py, pz);
        if (dSdf > -0.22 && dSdf < 3.5) {
          const g = evalAirGrad(px, py, pz); // Points inward toward open air
          const push = dSdf + 0.28;
          px += g[0] * push;
          py += g[1] * push;
          pz += g[2] * push;
          const vn = vx * g[0] + vy * g[1] + vz * g[2];
          if (vn < 0.0) {
            vx -= g[0] * vn * 1.25;
            vy -= g[1] * vn * 1.25;
            vz -= g[2] * vn * 1.25;
          }
        }
      }

      // Seamless 34m local bubble wrap around camera
      let wrapped = false;
      let dx = px - cam[0];
      let dy = py - cam[1];
      let dz = pz - cam[2];

      if (dx > BUBBLE_HALF || dx < -BUBBLE_HALF) {
        px = cam[0] + ((((dx + BUBBLE_HALF) % BUBBLE_DIAMETER) + BUBBLE_DIAMETER) % BUBBLE_DIAMETER) - BUBBLE_HALF;
        wrapped = true;
      }
      if (dy > BUBBLE_HALF || dy < -BUBBLE_HALF) {
        py = cam[1] + ((((dy + BUBBLE_HALF) % BUBBLE_DIAMETER) + BUBBLE_DIAMETER) % BUBBLE_DIAMETER) - BUBBLE_HALF;
        wrapped = true;
      }
      if (dz > BUBBLE_HALF || dz < -BUBBLE_HALF) {
        pz = cam[2] + ((((dz + BUBBLE_HALF) % BUBBLE_DIAMETER) + BUBBLE_DIAMETER) % BUBBLE_DIAMETER) - BUBBLE_HALF;
        wrapped = true;
      }

      if (wrapped) {
        vx *= 0.25;
        vy = palette.driftY;
        vz *= 0.25;
        if (evalAirSdf && evalAirSdf(px, py, pz) > -0.3) {
          // Pull wrapped mote back toward camera's open air neighborhood
          px = cam[0] + (px - cam[0]) * 0.45;
          py = cam[1] + (py - cam[1]) * 0.45;
          pz = cam[2] + (pz - cam[2]) * 0.45;
        }
      }

      motePositions[i3] = px;
      motePositions[i3 + 1] = py;
      motePositions[i3 + 2] = pz;
      moteVelocities[i3] = vx;
      moteVelocities[i3 + 1] = vy;
      moteVelocities[i3 + 2] = vz;
      moteExcites[i] += (exciteTarget - moteExcites[i]) * Math.min(1.0, safeDt * 6.5);
    }

    motePosAttr.needsUpdate = true;
    moteExciteAttr.needsUpdate = true;
    moteMat.uniforms.uTime.value = safeTime;
    moteMat.uniforms.uCamPos.value.set(cam[0], cam[1], cam[2]);
    if (opts && Number.isFinite(opts.viewportHeight)) {
      const pr = Number.isFinite(opts.pixelRatio) ? opts.pixelRatio : 1.0;
      moteMat.uniforms.uPointScale.value = (opts.viewportHeight * pr) * 0.13;
    }

    // 2A. Update Stratum I aging ballast tube corona halos
    for (let i = 0; i < flickeringCoronas.length; i++) {
      const c = flickeringCoronas[i];
      const fScale = getFixtureFlickerScale(c.fixtureIndex, safeTime);
      c.mat.uniforms.uOpacity.value = 0.24 * fScale;
    }

    // 2B. Rotate Stratum II amber warning beacons at 1.45 rad/s
    for (let i = 0; i < beaconRigs.length; i++) {
      const b = beaconRigs[i];
      b.pivot.rotation.y = b.basePhase + safeTime * b.angularSpeed;
      b.coneMat.uniforms.uTime.value = safeTime;
      b.coneMat.uniforms.uCamPos.value.set(cam[0], cam[1], cam[2]);
    }

    // 3A. Gentle scan oscillation on Stratum II geological survey laser grids
    for (let i = 0; i < laserRigs.length; i++) {
      const l = laserRigs[i];
      l.pivot.rotation.x = l.baseTiltX + Math.sin(safeTime * l.speed + l.phase) * 0.22;
      l.pivot.rotation.z = l.baseTiltZ + Math.cos(safeTime * l.speed * 0.7 + l.phase) * 0.08;
      l.mat.uniforms.uTime.value = safeTime;
      l.mat.uniforms.uCamPos.value.set(cam[0], cam[1], cam[2]);
    }

    // 3B. Step & upload weapon-shock ceiling dust / pebble cascades
    if (dustPool.activeCount > 0) {
      dustPool.step(safeDt);
      syncDustFallInstances();
    }
  }

  function dispose() {
    for (let i = 0; i < geometriesToDispose.length; i++) {
      geometriesToDispose[i].dispose();
    }
    for (let i = 0; i < materialsToDispose.length; i++) {
      materialsToDispose[i].dispose();
    }
    dustPool.reset();
  }

  return {
    group,
    getFixtureFlickerScale,
    triggerImpactDust,
    update,
    dispose,
    dustPool,
    agingFixtureIndices,
    beaconCount: beaconRigs.length,
    laserCount: laserRigs.length
  };
}
