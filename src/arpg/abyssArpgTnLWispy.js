/**
 * Old-School Hardware T&L Wispy Vertex-Deform & Shading Engine
 * Pure ESM (Zero DOM / Three.js Dependencies)
 *
 * Recreates late-90s / early-2000s hardware Transform & Lighting (Quake III
 * deformVertexes, Jedi Outcast, Soul Reaver) for wispy model features: tattered
 * robes, shredded wing membranes, spectral trails, flame tendrils, and hanging rags.
 * Works automatically on Tripo/Mixamo .glb meshes without extra cloth bones.
 */

export const TNL_WISPY_DEFAULTS = {
  enabled: true,
  preset: 'tattered_cloth',
  autoMaskMode: 'auto_extremity',
  amplitude: 0.14,
  frequency: 2.8,
  speed: 3.6,
  velocityWhip: 0.68,
  stiffness: 0.42,
  heightPin: 0.56,
  radialPin: 0.26,
  gouraudStrength: 0.58,
  rimStrength: 0.72,
  rimColor: '#ff7a2f',
  wispShellIntensity: 0.36,
  wispScrollSpeed: 1.45,
  wispColor: '#ff5a1f',
  debugMask: false,
};

export const TNL_WISPY_PRESETS = {
  tattered_cloth: {
    id: 'tattered_cloth',
    label: 'Tattered Cloth',
    autoMaskMode: 'lower_hem',
    amplitude: 0.15,
    frequency: 2.7,
    speed: 3.4,
    velocityWhip: 0.76,
    stiffness: 0.44,
    heightPin: 0.58,
    radialPin: 0.22,
    gouraudStrength: 0.55,
    rimStrength: 0.62,
    rimColor: '#ff8a3d',
    wispShellIntensity: 0.22,
    wispScrollSpeed: 1.2,
    wispColor: '#f97316',
  },
  spectral_wisp: {
    id: 'spectral_wisp',
    label: 'Spectral Wisp',
    autoMaskMode: 'full_wisp',
    amplitude: 0.22,
    frequency: 3.3,
    speed: 4.5,
    velocityWhip: 0.92,
    stiffness: 0.24,
    heightPin: 0.72,
    radialPin: 0.15,
    gouraudStrength: 0.68,
    rimStrength: 0.94,
    rimColor: '#38bdf8',
    wispShellIntensity: 0.68,
    wispScrollSpeed: 2.1,
    wispColor: '#67e8f9',
  },
  demon_wings: {
    id: 'demon_wings',
    label: 'Demon Wings',
    autoMaskMode: 'outer_wings',
    amplitude: 0.17,
    frequency: 2.2,
    speed: 4.1,
    velocityWhip: 0.62,
    stiffness: 0.52,
    heightPin: 0.48,
    radialPin: 0.34,
    gouraudStrength: 0.62,
    rimStrength: 0.76,
    rimColor: '#ef4444',
    wispShellIntensity: 0.26,
    wispScrollSpeed: 1.4,
    wispColor: '#dc2626',
  },
  hellfire_tendrils: {
    id: 'hellfire_tendrils',
    label: 'Hellfire Tendrils',
    autoMaskMode: 'auto_extremity',
    amplitude: 0.2,
    frequency: 4.0,
    speed: 5.4,
    velocityWhip: 0.85,
    stiffness: 0.3,
    heightPin: 0.62,
    radialPin: 0.24,
    gouraudStrength: 0.66,
    rimStrength: 0.98,
    rimColor: '#fb923c',
    wispShellIntensity: 0.74,
    wispScrollSpeed: 2.5,
    wispColor: '#fde047',
  },
  subtle_hem: {
    id: 'subtle_hem',
    label: 'Subtle Hem',
    autoMaskMode: 'lower_hem',
    amplitude: 0.08,
    frequency: 2.1,
    speed: 2.6,
    velocityWhip: 0.45,
    stiffness: 0.65,
    heightPin: 0.42,
    radialPin: 0.3,
    gouraudStrength: 0.42,
    rimStrength: 0.48,
    rimColor: '#d97706',
    wispShellIntensity: 0.12,
    wispScrollSpeed: 0.9,
    wispColor: '#fbbf24',
  },
  barbed_tail_fiend: {
    id: 'barbed_tail_fiend',
    label: 'Tail + Body Wisps',
    autoMaskMode: 'tail_and_wisps',
    amplitude: 0.18,
    frequency: 2.5,
    speed: 3.8,
    velocityWhip: 0.88,
    stiffness: 0.36,
    heightPin: 0.56,
    radialPin: 0.25,
    gouraudStrength: 0.6,
    rimStrength: 0.78,
    rimColor: '#ef4444',
    wispShellIntensity: 0.3,
    wispScrollSpeed: 1.5,
    wispColor: '#f97316',
  },
};

export const TNL_AUTO_MASK_MODES = [
  'auto_extremity',
  'lower_hem',
  'outer_wings',
  'tail_and_wisps',
  'vertex_color',
  'full_wisp',
];

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function safeNum(v, fallback = 0) {
  return Number.isFinite(v) ? v : fallback;
}

function smoothstep(edge0, edge1, x) {
  if (Math.abs(edge1 - edge0) < 1e-6) return x < edge0 ? 0 : 1;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Resolve a complete parameter object by merging defaults, optional preset, and overrides.
 */
export function resolveTnLWispyParams(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const presetKey = opts.preset && TNL_WISPY_PRESETS[opts.preset] ? opts.preset : null;
  const preset = presetKey ? TNL_WISPY_PRESETS[presetKey] : {};
  return {
    ...TNL_WISPY_DEFAULTS,
    ...preset,
    ...opts,
  };
}

/**
 * Compute bounding box metrics for a flat xyz position array.
 */
export function computePositionBounds(positions) {
  if (!positions || positions.length < 3) {
    return {
      minX: -0.5, maxX: 0.5,
      minY: 0, maxY: 1,
      minZ: -0.5, maxZ: 0.5,
      centerX: 0, centerY: 0.5, centerZ: 0,
      sizeX: 1, sizeY: 1, sizeZ: 1,
      maxRadius: 0.5,
    };
  }
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const sizeX = Math.max(1e-4, maxX - minX);
  const sizeY = Math.max(1e-4, maxY - minY);
  const sizeZ = Math.max(1e-4, maxZ - minZ);
  const centerX = (minX + maxX) * 0.5;
  const centerY = (minY + maxY) * 0.5;
  const centerZ = (minZ + maxZ) * 0.5;
  let maxRadius = 1e-4;
  for (let i = 0; i < positions.length; i += 3) {
    const r = Math.hypot(positions[i] - centerX, positions[i + 2] - centerZ);
    if (r > maxRadius) maxRadius = r;
  }
  return {
    minX, maxX, minY, maxY, minZ, maxZ,
    centerX, centerY, centerZ,
    sizeX, sizeY, sizeZ,
    maxRadius,
  };
}

/**
 * Deterministically compute per-vertex wisp deform weights (0.0 = pinned solid core,
 * 1.0 = free-fluttering tattered hem, wingtips, spectral tendrils, or flame wisps).
 * Supports automatic geometry-based detection on raw Tripo .glb meshes plus explicit COLOR_0 masking.
 */
export function computeAutoWispWeights(positions, options = {}) {
  const vertexCount = positions ? Math.floor(positions.length / 3) : 0;
  const weights = new Float32Array(vertexCount);
  if (vertexCount === 0) return weights;

  const params = resolveTnLWispyParams(options);
  const mode = TNL_AUTO_MASK_MODES.includes(params.autoMaskMode)
    ? params.autoMaskMode
    : 'auto_extremity';
  const bounds = options.bounds || computePositionBounds(positions);
  const colors = options.colors || null;
  const colorStride = options.colorStride || 3;
  const heightPin = clamp(safeNum(params.heightPin, 0.56), 0.1, 0.95);
  const radialPin = clamp(safeNum(params.radialPin, 0.26), 0.05, 0.85);
  const stiffness = clamp(safeNum(params.stiffness, 0.42), 0.0, 0.95);
  const powerCurve = 0.85 + stiffness * 1.45;

  for (let i = 0; i < vertexCount; i++) {
    const x = positions[i * 3];
    const y = positions[i * 3 + 1];
    const z = positions[i * 3 + 2];

    const yNorm = clamp((y - bounds.minY) / bounds.sizeY, 0, 1);
    const rx = Math.abs(x - bounds.centerX) / Math.max(1e-4, bounds.sizeX * 0.5);
    const rz = Math.abs(z - bounds.centerZ) / Math.max(1e-4, bounds.sizeZ * 0.5);
    const rNorm = clamp(Math.hypot(x - bounds.centerX, z - bounds.centerZ) / bounds.maxRadius, 0, 1);

    let w = 0;
    if (mode === 'vertex_color' && colors && colors.length >= (i + 1) * colorStride) {
      const rVal = colors[i * colorStride];
      w = rVal > 1.0 ? clamp(rVal / 255, 0, 1) : clamp(rVal, 0, 1);
    } else if (mode === 'lower_hem') {
      // Pin torso above heightPin, free lower tattered robes/cloaks/skirts (keep tiny anchor on inner core)
      const belowWaist = 1.0 - smoothstep(heightPin * 0.22, heightPin, yNorm);
      const outerSkirt = smoothstep(radialPin * 0.45, 0.88, rNorm);
      // Slight ground-foot pin at the very center so boots stay planted while robe hems billow
      const footCorePin = 1.0 - (1.0 - smoothstep(0.0, 0.14, yNorm)) * (1.0 - smoothstep(0.18, 0.45, rNorm));
      w = belowWaist * (0.35 + 0.65 * outerSkirt) * footCorePin;
    } else if (mode === 'outer_wings') {
      // Pin spine/torso, free lateral wing membranes, cape edges, and trailing feathers
      const lateral = smoothstep(radialPin, 0.95, Math.max(rx, rNorm * 0.92));
      const verticalBand = smoothstep(0.08, 0.3, yNorm);
      const backTrail = smoothstep(0.25, 0.95, rz) * 0.5;
      w = clamp(Math.max(lateral * verticalBand, backTrail * verticalBand), 0, 1);
    } else if (mode === 'tail_and_wisps') {
      // Designed for Tripo Mixamo demons with unrigged rear tails and spiky outer wisps:
      // Smoothly ramps weight along rear/trailing Z beyond the hip core plus outer spiky extremities
      const rearDist = Math.abs(z - bounds.centerZ) / Math.max(1e-4, bounds.sizeZ * 0.5);
      const isRear = (z - bounds.centerZ) < -bounds.sizeZ * 0.08 ? 1.0 : 0.35;
      const tailChain = smoothstep(0.22, 0.92, rearDist) * isRear * (1.0 - smoothstep(0.68, 0.92, yNorm));
      const spikyFronds = smoothstep(radialPin + 0.16, 0.95, rNorm) * smoothstep(0.22, 0.85, yNorm) * 0.72;
      w = clamp(Math.max(tailChain, spikyFronds), 0, 1);
    } else if (mode === 'full_wisp') {
      // Spectral phantom: anchored lightly at chest core, rippling everywhere else
      const distCore = Math.hypot(
        (x - bounds.centerX) / Math.max(1e-4, bounds.sizeX * 0.5),
        (yNorm - 0.58) * 1.4,
        (z - bounds.centerZ) / Math.max(1e-4, bounds.sizeZ * 0.5)
      );
      const hemBoost = (1.0 - smoothstep(0.0, 0.55, yNorm)) * 0.85;
      const crownBoost = smoothstep(0.76, 1.0, yNorm) * 0.65;
      w = clamp(Math.max(smoothstep(0.22, 0.92, distCore), hemBoost, crownBoost), 0, 1);
    } else {
      // auto_extremity: general-purpose zero-rigging Tripo .glb heuristic
      // Frees outer tattered wings/capes, hanging lower robe hems, and upper flame/horn crests
      // while pinning the central torso spine and inner legs rigidly.
      const outerExtremity = smoothstep(radialPin, 0.92, rNorm);
      const lowerSkirt = (1.0 - smoothstep(heightPin * 0.28, heightPin, yNorm)) * smoothstep(0.24, 0.72, rNorm);
      const upperWisps = smoothstep(0.78, 0.99, yNorm) * smoothstep(0.2, 0.78, rNorm);
      const backCape = smoothstep(0.35, 0.92, rz) * smoothstep(0.12, 0.65, yNorm) * 0.85;
      w = clamp(Math.max(outerExtremity * 0.92, lowerSkirt, upperWisps * 0.88, backCape), 0, 1);
    }

    // Apply stiffness response curve (higher stiffness keeps roots tighter and concentrates whip at tips)
    weights[i] = clamp(Math.pow(clamp(w, 0, 1), powerCurve), 0, 1);
  }

  return weights;
}

/**
 * Create a spring-damped velocity whip tracker for a single demon or hero rig.
 */
export function createVelocityWhipState(initialX = 0, initialY = 0, initialZ = 0) {
  return {
    prevX: safeNum(initialX, 0),
    prevY: safeNum(initialY, 0),
    prevZ: safeNum(initialZ, 0),
    whipX: 0,
    whipY: 0,
    whipZ: 0,
    gust: 0,
    initialized: false,
  };
}

/**
 * Step the smooth velocity-lag and attack-swing whip vector in local rig space.
 * Returns [whipX, whipY, whipZ, gustStrength] ready to upload to uTnlWhip.
 */
export function computeVelocityWhipState(
  whipState,
  worldX = 0,
  worldY = 0,
  worldZ = 0,
  yaw = 0,
  attackAnim = 0,
  dt = 0.016,
  externalGust = 0
) {
  if (!whipState) return [0, 0, 0, 0];
  const stepDt = clamp(safeNum(dt, 0.016), 1e-4, 0.1);
  const wx = safeNum(worldX, 0);
  const wy = safeNum(worldY, 0);
  const wz = safeNum(worldZ, 0);

  if (!whipState.initialized) {
    whipState.prevX = wx;
    whipState.prevY = wy;
    whipState.prevZ = wz;
    whipState.initialized = true;
  }

  // Raw world velocity (clamped to avoid teleport spikes)
  const vx = clamp((wx - whipState.prevX) / stepDt, -14, 14);
  const vy = clamp((wy - whipState.prevY) / stepDt, -14, 14);
  const vz = clamp((wz - whipState.prevZ) / stepDt, -14, 14);
  whipState.prevX = wx;
  whipState.prevY = wy;
  whipState.prevZ = wz;

  // Transform opposite velocity into local rig space so wisps trail cleanly behind motion
  const cy = Math.cos(safeNum(yaw, 0));
  const sy = Math.sin(safeNum(yaw, 0));
  const localDragX = -(vx * cy - vz * sy) * 0.16;
  const localDragZ = -(vx * sy + vz * cy) * 0.16;
  const localDragY = clamp(-vy * 0.12 + Math.hypot(vx, vz) * 0.035, -0.45, 0.65);

  // Melee cleave / lunge whip crack
  const atk = clamp(safeNum(attackAnim, 0), 0, 1);
  const atkWave = Math.sin(atk * Math.PI);
  const swingX = Math.cos(atk * Math.PI * 1.4) * atkWave * 0.62;
  const swingZ = -atkWave * 0.48;

  const targetX = clamp(localDragX + swingX, -1.6, 1.6);
  const targetY = clamp(localDragY + atkWave * 0.18, -0.8, 1.1);
  const targetZ = clamp(localDragZ + swingZ, -1.6, 1.6);

  const follow = 1 - Math.exp(-9.5 * stepDt);
  whipState.whipX += (targetX - whipState.whipX) * follow;
  whipState.whipY += (targetY - whipState.whipY) * follow;
  whipState.whipZ += (targetZ - whipState.whipZ) * follow;

  const speedMag = clamp(Math.hypot(vx, vz) / 6.5, 0, 1);
  const targetGust = clamp(Math.max(speedMag * 0.85, atkWave * 0.9, safeNum(externalGust, 0)), 0, 1.4);
  whipState.gust += (targetGust - whipState.gust) * (1 - Math.exp(-7.0 * stepDt));

  return [whipState.whipX, whipState.whipY, whipState.whipZ, whipState.gust];
}

/**
 * Pure-JS analytical mirror of the hardware T&L vertex shader displacement.
 * Guaranteed zero displacement when weight === 0 and strictly finite outputs.
 */
export function evalTnLVertexDisplacement(pos, weight, time = 0, whipVec = [0, 0, 0, 0], options = {}) {
  const w = clamp(safeNum(weight, 0), 0, 1);
  if (w <= 1e-6) return [0, 0, 0];

  const params = resolveTnLWispyParams(options);
  if (!params.enabled) return [0, 0, 0];

  const px = safeNum(pos?.[0], 0);
  const py = safeNum(pos?.[1], 0);
  const pz = safeNum(pos?.[2], 0);
  const t = safeNum(time, 0) * safeNum(params.speed, 3.6);
  const freq = safeNum(params.frequency, 2.8);
  const amp = safeNum(params.amplitude, 0.14);
  const whipScale = safeNum(params.velocityWhip, 0.68);
  const gust = safeNum(whipVec?.[3], 0);

  // Classic Quake III multi-octave travelling wave along Y and radial azimuth
  const phaseA = py * freq - t + px * (freq * 0.62);
  const phaseB = pz * (freq * 1.28) - t * 1.47 + py * (freq * 0.85);
  const phaseC = (px - pz) * (freq * 1.95) - t * 2.15;

  const gustMult = 1.0 + gust * 0.65;
  const waveX = (Math.sin(phaseA) * 0.62 + Math.cos(phaseB) * 0.28 + Math.sin(phaseC) * 0.14) * amp * gustMult;
  const waveZ = (Math.cos(phaseA * 0.92) * 0.58 + Math.sin(phaseB * 1.15) * 0.30 + Math.cos(phaseC) * 0.14) * amp * gustMult;
  const waveY = (Math.sin(phaseB * 0.78) * 0.45 + Math.cos(phaseC * 0.65) * 0.22) * amp * 0.48 * gustMult;

  const dragX = safeNum(whipVec?.[0], 0) * whipScale;
  const dragY = safeNum(whipVec?.[1], 0) * whipScale * 0.55;
  const dragZ = safeNum(whipVec?.[2], 0) * whipScale;

  // Quadratic tip accent on velocity drag so root stays anchored while tips snap
  const tipWeight = w * (0.45 + 0.55 * w);
  return [
    waveX * w + dragX * tipWeight,
    waveY * w + dragY * tipWeight,
    waveZ * w + dragZ * tipWeight,
  ];
}

/**
 * Reusable GLSL shader chunks for Three.js onBeforeCompile and standalone WebGL2.
 * Injects Quake-III-style vertex wave deformation, velocity whip, classic per-vertex
 * T&L Gouraud lighting, sharp specular rim, scrolling wisp energy dissolve, and
 * optional debug mask heatmap visualization.
 */
export function buildTnLWispyGlslChunks() {
  return {
    vertexPars: /* glsl */ `
attribute float aWispWeight;
uniform float uTnlEnabled;
uniform float uTnlTime;
uniform float uTnlAmp;
uniform float uTnlFreq;
uniform float uTnlSpeed;
uniform float uTnlWhipScale;
uniform vec4 uTnlWhip;
varying float vTnlWispWeight;
varying float vTnlGouraud;
varying vec3 vTnlLocalPos;
`,
    vertexBegin: /* glsl */ `
vTnlWispWeight = clamp(aWispWeight, 0.0, 1.0);
vTnlLocalPos = transformed;
if (uTnlEnabled > 0.5 && vTnlWispWeight > 0.001) {
  float tnlT = uTnlTime * uTnlSpeed;
  float phaseA = transformed.y * uTnlFreq - tnlT + transformed.x * (uTnlFreq * 0.62);
  float phaseB = transformed.z * (uTnlFreq * 1.28) - tnlT * 1.47 + transformed.y * (uTnlFreq * 0.85);
  float phaseC = (transformed.x - transformed.z) * (uTnlFreq * 1.95) - tnlT * 2.15;
  float gustMult = 1.0 + uTnlWhip.w * 0.65;
  vec3 tnlWave = vec3(
    sin(phaseA) * 0.62 + cos(phaseB) * 0.28 + sin(phaseC) * 0.14,
    (sin(phaseB * 0.78) * 0.45 + cos(phaseC * 0.65) * 0.22) * 0.48,
    cos(phaseA * 0.92) * 0.58 + sin(phaseB * 1.15) * 0.30 + cos(phaseC) * 0.14
  ) * (uTnlAmp * gustMult);
  float tipW = vTnlWispWeight * (0.45 + 0.55 * vTnlWispWeight);
  vec3 tnlDrag = vec3(uTnlWhip.x, uTnlWhip.y * 0.55, uTnlWhip.z) * (uTnlWhipScale * tipW);
  transformed += tnlWave * vTnlWispWeight + tnlDrag;
  // Subtle normal perturbation so T&L lighting ripples across fluttering cloth
  objectNormal = normalize(objectNormal + vec3(cos(phaseA), 0.15 * sin(phaseB), -sin(phaseA)) * (0.28 * vTnlWispWeight));
}
vec3 tnlKeyDir = normalize(vec3(0.55, 0.76, 0.34));
vec3 tnlFillDir = normalize(vec3(-0.62, 0.35, -0.70));
float tnlKey = max(dot(normalize(objectNormal), tnlKeyDir), 0.0);
float tnlFill = max(dot(normalize(objectNormal), tnlFillDir), 0.0) * 0.38;
float tnlHalf = pow(max(dot(normalize(objectNormal), normalize(tnlKeyDir + vec3(0.0, 0.35, 0.92))), 0.0), 14.0);
vTnlGouraud = clamp(0.24 + tnlKey * 0.78 + tnlFill + tnlHalf * 0.45, 0.0, 1.45);
`,
    fragmentPars: /* glsl */ `
uniform float uTnlEnabled;
uniform float uTnlTime;
uniform float uTnlGouraud;
uniform float uTnlRim;
uniform vec3 uTnlRimColor;
uniform float uTnlWispShell;
uniform float uTnlWispScroll;
uniform vec3 uTnlWispColor;
uniform float uTnlDebugMask;
varying float vTnlWispWeight;
varying float vTnlGouraud;
varying vec3 vTnlLocalPos;
`,
    fragmentColor: /* glsl */ `
if (uTnlDebugMask > 0.5) {
  vec3 pinnedCol = vec3(0.08, 0.16, 0.36);
  vec3 midCol = vec3(0.95, 0.58, 0.10);
  vec3 tipCol = vec3(1.0, 0.16, 0.55);
  vec3 heat = vTnlWispWeight < 0.5
    ? mix(pinnedCol, midCol, vTnlWispWeight * 2.0)
    : mix(midCol, tipCol, (vTnlWispWeight - 0.5) * 2.0);
  gl_FragColor.rgb = mix(gl_FragColor.rgb * 0.25, heat, 0.86);
} else if (uTnlEnabled > 0.5) {
  // Classic hardware T&L per-vertex Gouraud modulation + crisp rim + scrolling spectral wisp bands
  float gMix = clamp(uTnlGouraud, 0.0, 1.0);
  gl_FragColor.rgb *= mix(1.0, vTnlGouraud, gMix * 0.62);
  vec3 vDir = normalize(vViewPosition);
  float rimNdotV = clamp(abs(dot(normalize(normal), vDir)), 0.0, 1.0);
  float rimTerm = pow(1.0 - rimNdotV, 2.4) * uTnlRim * (0.28 + 0.95 * vTnlWispWeight);
  float scrollA = sin(vTnlLocalPos.y * 9.5 - uTnlTime * uTnlWispScroll * 4.2 + vTnlLocalPos.x * 5.0);
  float scrollB = cos(vTnlLocalPos.z * 11.0 - uTnlTime * uTnlWispScroll * 3.1 - vTnlLocalPos.y * 6.5);
  float wispBand = smoothstep(0.15, 0.95, 0.5 + 0.35 * scrollA + 0.25 * scrollB);
  vec3 wispGlow = uTnlWispColor * (wispBand * uTnlWispShell * vTnlWispWeight);
  gl_FragColor.rgb += uTnlRimColor * rimTerm * 0.55 + wispGlow * 0.72;
}
`,
  };
}
