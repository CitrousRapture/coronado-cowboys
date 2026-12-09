/**
 * Coronado Cowboys: WebGL2 Linear Catapult Volumetric Steam Shader
 *
 * Real-time GLSL300 procedural volumetric steam renderer locked directly to
 * USS Enterprise (CVN-65) bow steam catapult tracks (Cat 1 & Cat 2).
 *
 * Features:
 *  - Linear catapult slot SDF emitting continuous pressurized wisps & boiling tendrils
 *  - Synchronized shuttle stroke eruption (`uShuttleT` 0 -> 1) blasting dense turbulent
 *    curl-FBM steam curtains directly behind the accelerating nose-gear shuttle
 *  - Multi-layer crosswind-advected billowing plumes with JBD turbulence boil
 *  - Analytical directional Beer-Lambert volumetric light scattering (warm backlit
 *    Pacific dusk gold, bright Hormuz noon white, storm silver, or Night Ops moonlit
 *    cool steam with warm amber sodium deck-floodlight underglow)
 *  - Fixed offscreen WebGL2 backbuffer (zero per-frame allocations) + Canvas 2D fallback
 */

export const CATAPULT_STEAM_VERT_GLSL300 = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const CATAPULT_STEAM_FRAG_GLSL300 = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform float uTime;
uniform float uPreSteam;      // 0..1.4 continuous pressurized slot wisp & pre-launch boil
uniform float uShuttleT;      // 0..1 normalized position of shuttle along track (0=JBD, 1=bow lip)
uniform float uStrokeActive;  // 0..1 active high-pressure launch stroke curtain intensity
uniform float uResidual;      // 0..1 post-launch lingering billowing track steam
uniform float uNightMix;      // 0..1 day -> night ops grading
uniform float uAspect;        // quad width / height
uniform vec2  uWindVec;       // deck-local crosswind drift vector (normalized uv/sec)
uniform vec3  uSunCol;        // sunlit highlight tint
uniform vec3  uShadowCol;     // volumetric underside shadow tint
uniform vec3  uFloodCol;      // warm amber sodium floodlight underglow (Night Ops / Dusk)
uniform float uLightning;     // 0..1 storm lightning flash

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.53);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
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
    p = rot * p * 2.04 + vec2(13.7, 29.1);
    a *= 0.48;
  }
  return v;
}

void main() {
  float slotY0 = 0.14;
  float slotY1 = 0.91;
  float slotT = (vUv.y - slotY0) / (slotY1 - slotY0);
  float dx = (vUv.x - 0.5) * uAspect;

  // Fast early-out outside volumetric steam envelope (skips ~65% of pixels in 2 ALU ops)
  if (abs(dx) > 0.34 || slotT < -0.10 || slotT > 1.12) {
    fragColor = vec4(0.0);
    return;
  }

  float clampedT = clamp(slotT, 0.0, 1.0);
  float dyOutside = (slotT < 0.0) ? (-slotT) : ((slotT > 1.0) ? (slotT - 1.0) : 0.0);
  vec2 pBase = vec2(dx, slotT);
  vec2 driftA = uWindVec * uTime * 0.95;
  vec2 driftB = uWindVec * uTime * 1.48;

  // Lightweight curl-like domain warp + dual counter-shearing volumetric billow layers
  vec2 warp = vec2(
    fbm2(pBase * vec2(4.0, 3.6) - driftA + vec2(0.0, -uTime * 0.72)) - 0.5,
    fbm2(pBase * vec2(4.0, 3.6) - driftA + vec2(7.3, 19.4 - uTime * 0.55)) - 0.5
  );
  vec2 pCurl = pBase + warp * 0.24;

  float billowLo = fbm3(pCurl * vec2(7.4, 8.6) - driftA * 1.25 + vec2(2.1, -uTime * 1.35));
  float billowHi = vnoise((pBase + warp * 0.42) * vec2(15.5, 14.2) - driftB + vec2(-5.4, -uTime * 2.10));
  // High-contrast cauliflower puff profile (crisp torn white tufts like real Navy deck photos!)
  float rawCloud = billowLo * 0.66 + billowHi * 0.34;
  float tufts = pow(smoothstep(0.26, 0.74, rawCloud), 0.78);

  float downwindShift = clamp(uWindVec.x, -0.36, 0.36) * (0.24 + 0.42 * rawCloud);
  float distFromSlot = abs(dx - downwindShift);

  // Layer 1: Pre-Launch Staging — torn steam puffs right around the shuttle pocket + light intermittent slot wisps
  // Zero thick steam ahead of the plane!
  float slotMaskY = smoothstep(-0.02, 0.04, slotT) * (1.0 - smoothstep(0.95, 1.04, slotT));
  float shuttlePocket = exp(-pow((slotT - 0.06) / 0.14, 2.0)) * exp(-pow((dx - downwindShift * 0.65) / (0.065 + 0.055 * billowLo), 1.8));
  // Intermittent wispy leak pockets along the closed track seal strip
  float intermittent = smoothstep(0.42, 0.84, fbm2(vec2(slotT * 6.5 - uTime * 0.45, dx * 3.0 + 4.1)));
  float wispWidth = 0.026 + 0.036 * billowLo;
  float lightTrackWisp = exp(-pow(distFromSlot / max(0.015, wispWidth), 1.9)) * slotMaskY * intermittent;
  float dPre = (shuttlePocket * tufts * 1.15 + lightTrackWisp * tufts * 0.42) * uPreSteam;

  // Layer 2: Active Cat Shot Stroke — STRICTLY BEHIND THE ACCELERATING AIRCRAFT (0.0 .. uShuttleT)!
  // Dense roiling linear cauliflower-tuft curtain erupting straight out of the opened catapult slot
  float behindPlane = smoothstep(uShuttleT + 0.012, uShuttleT - 0.025, slotT) * smoothstep(-0.04, 0.02, slotT);
  float segAge = clamp(uShuttleT - clampedT, 0.0, 1.0);
  // Newly opened slot behind shuttle starts tight & violent, older aft segments billow & curl downwind
  float strokeShift = clamp(uWindVec.x, -0.36, 0.36) * (0.06 + segAge * 0.48) * (0.52 + 0.48 * rawCloud);
  float distStroke = abs(dx - strokeShift);
  float strokeWidth = 0.048 + segAge * 0.145 + billowHi * 0.045;
  float strokeEnv = exp(-pow(distStroke / max(0.020, strokeWidth), 1.75)) * behindPlane;
  // Blistering pressurized piston-vent burst right behind the shuttle nose-gear!
  float headDist = length(vec2(dx * 1.20, (slotT - (uShuttleT - 0.04)) * 2.5));
  float shuttleBurst = exp(-headDist * headDist * 44.0) * (0.78 + 0.58 * billowHi) * behindPlane;
  float dStroke = (strokeEnv * (0.34 + 1.55 * tufts) + shuttleBurst * 1.25) * uStrokeActive;

  // Layer 3: Post-Launch Residual Slot Venting — ragged intermittent puff-clusters rising out of the full hot slot
  float resPuffs = smoothstep(0.32, 0.80, fbm2(vec2(slotT * 7.8 - uTime * 0.55, 2.7 + uTime * 0.25)));
  float resShift = clamp(uWindVec.x, -0.36, 0.36) * (0.22 + (1.0 - uResidual) * 0.38) * (0.5 + 0.5 * rawCloud);
  float resWidth = 0.052 + (1.0 - uResidual) * 0.11 + billowLo * 0.055;
  float resEnv = exp(-pow(abs(dx - resShift) / max(0.026, resWidth), 1.65)) * slotMaskY;
  float dResidual = resEnv * tufts * (0.35 + 0.95 * resPuffs) * uResidual * 1.12;

  float edgeFadeX = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
  float edgeFadeY = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
  float softBounds = edgeFadeX * edgeFadeY * exp(-dyOutside * dyOutside * 20.0);
  float dCenter = clamp((dPre + dStroke + dResidual) * softBounds, 0.0, 1.75);

  if (dCenter < 0.018) {
    fragColor = vec4(0.0);
    return;
  }

  // Analytical Beer-Lambert volumetric self-shadowing (crisp bright white sunlit crests + cool shadowed puff bases)
  float sunCloud = fbm2((pCurl + vec2(-0.032, 0.022)) * vec2(7.4, 8.6) - driftA * 1.25 + vec2(2.1, -uTime * 1.35));
  float litSlope = clamp((billowLo - sunCloud) * 3.8 + 0.62, 0.0, 1.0);
  float silverLining = exp(-dCenter * 1.25) * 0.46;
  float transmit = clamp(litSlope * 0.88 + silverLining, 0.0, 1.0);

  vec3 crispWhite = mix(uSunCol, vec3(0.99, 0.995, 1.0), 0.55 - 0.15 * uNightMix);
  vec3 baseCol = mix(uShadowCol, crispWhite, transmit);

  // Subtle warm sodium deck-floodlight kiss near JBD (never saturating into neon yellow!)
  float jbdProx = exp(-pow((vUv.y - 0.17) / 0.20, 2.0)) * exp(-pow((vUv.x - 0.5) / 0.24, 2.0));
  baseCol += uFloodCol * jbdProx * (0.10 + 0.18 * uNightMix) * (0.40 + 0.60 * max(uPreSteam, uStrokeActive));

  // Pure white pressurized expansion flash right behind the accelerating shuttle
  if (uStrokeActive > 0.02) {
    float burstCore = exp(-pow((slotT - (uShuttleT - 0.04)) / 0.08, 2.0)) * exp(-pow((vUv.x - 0.5) / 0.14, 2.0)) * behindPlane;
    baseCol = mix(baseCol, vec3(1.0, 0.996, 0.99), clamp(burstCore * uStrokeActive * 0.85, 0.0, 0.85));
  }

  // Storm lightning volumetric flash illumination
  baseCol += vec3(0.78, 0.90, 1.0) * uLightning * 0.55 * (0.4 + 0.6 * transmit);
  baseCol = clamp(baseCol, vec3(0.0), vec3(1.0));

  float alpha = clamp(1.0 - exp(-dCenter * 2.10), 0.0, 0.96);
  fragColor = vec4(baseCol * alpha, alpha);
}
`;

export function resolveCatapultSteamPalette({ theme = 'ocean', threatLvl = 0, isNightOps = false } = {}) {
  if (isNightOps) {
    return {
      nightMix: 0.94,
      sunCol: [0.76, 0.88, 1.00],
      shadowCol: [0.16, 0.24, 0.38],
      floodCol: [1.00, 0.74, 0.34]
    };
  }
  if (theme === 'hormuz' || theme === 'coronado' || theme === 'miramar') {
    return {
      nightMix: 0.0,
      sunCol: [1.00, 0.98, 0.92],
      shadowCol: [0.58, 0.66, 0.74],
      floodCol: [1.00, 0.86, 0.55]
    };
  }
  if (threatLvl >= 3) {
    return {
      nightMix: 0.35,
      sunCol: [1.00, 0.78, 0.72],
      shadowCol: [0.38, 0.22, 0.26],
      floodCol: [1.00, 0.48, 0.28]
    };
  }
  if (threatLvl === 2) {
    return {
      nightMix: 0.45,
      sunCol: [0.84, 0.92, 0.99],
      shadowCol: [0.30, 0.38, 0.50],
      floodCol: [0.95, 0.76, 0.42]
    };
  }
  // Zone 1 Pacific Golden Hour Dusk (iconic Top Gun warm backlit catapult steam!)
  return {
    nightMix: 0.12,
    sunCol: [1.00, 0.95, 0.84],
    shadowCol: [0.46, 0.54, 0.66],
    floodCol: [1.00, 0.76, 0.38]
  };
}

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export function createCatapultSteamRenderer() {
  let gl = null;
  let canvas = null;
  let program = null;
  let vao = null;
  let locs = null;
  let ready = false;
  let triedInit = false;

  const BUF_W = 128;
  const BUF_H = 256;

  function ensureInit() {
    if (triedInit) return ready;
    triedInit = true;
    if (typeof document === 'undefined') return false;
    try {
      canvas = document.createElement('canvas');
      canvas.width = BUF_W;
      canvas.height = BUF_H;
      gl = canvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        preserveDrawingBuffer: true
      });
      if (!gl) return false;

      const vs = compileShader(gl, gl.VERTEX_SHADER, CATAPULT_STEAM_VERT_GLSL300);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, CATAPULT_STEAM_FRAG_GLSL300);
      if (!vs || !fs) return false;

      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -1, -1, 1, -1, -1, 1,
        -1,  1, 1, -1,  1, 1
      ]), gl.STATIC_DRAW);
      const posLoc = gl.getAttribLocation(program, 'aPos');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);

      locs = {
        uTime: gl.getUniformLocation(program, 'uTime'),
        uPreSteam: gl.getUniformLocation(program, 'uPreSteam'),
        uShuttleT: gl.getUniformLocation(program, 'uShuttleT'),
        uStrokeActive: gl.getUniformLocation(program, 'uStrokeActive'),
        uResidual: gl.getUniformLocation(program, 'uResidual'),
        uNightMix: gl.getUniformLocation(program, 'uNightMix'),
        uAspect: gl.getUniformLocation(program, 'uAspect'),
        uWindVec: gl.getUniformLocation(program, 'uWindVec'),
        uSunCol: gl.getUniformLocation(program, 'uSunCol'),
        uShadowCol: gl.getUniformLocation(program, 'uShadowCol'),
        uFloodCol: gl.getUniformLocation(program, 'uFloodCol'),
        uLightning: gl.getUniformLocation(program, 'uLightning')
      };

      gl.viewport(0, 0, BUF_W, BUF_H);
      ready = true;
      return true;
    } catch (_err) {
      ready = false;
      return false;
    }
  }

  /**
   * Draws linear volumetric steam along a catapult track segment (startX, startY) -> (endX, endY)
   * in the caller's current Canvas 2D coordinate space (typically carrier-local space).
   */
  function drawTrackSteam(ctx, startX, startY, endX, endY, opts = {}) {
    if (!ctx) return false;
    const preSteam = Math.max(0, Math.min(1.5, Number(opts.preSteam) || 0));
    const strokeActive = Math.max(0, Math.min(1.2, Number(opts.strokeActive) || 0));
    const residual = Math.max(0, Math.min(1.2, Number(opts.residual) || 0));
    if (preSteam + strokeActive + residual < 0.015) return false;

    const dx = endX - startX;
    const dy = endY - startY;
    const trackLen = Math.hypot(dx, dy);
    if (trackLen < 10) return false;

    const quadH = trackLen / 0.77;
    const quadW = Math.max(150, trackLen * 0.56);
    const angle = Math.atan2(dy, dx) + Math.PI * 0.5;
    // Anchor vUv.y = 0.14 right at (startX, startY) and vUv.y = 0.91 right at (endX, endY)
    const midX = startX + dx * (0.5 - 0.14) / 0.77;
    const midY = startY + dy * (0.5 - 0.14) / 0.77;

    const pal = resolveCatapultSteamPalette(opts);

    if (ensureInit()) {
      gl.viewport(0, 0, BUF_W, BUF_H);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.uniform1f(locs.uTime, Number(opts.time) || 0);
      gl.uniform1f(locs.uPreSteam, preSteam);
      gl.uniform1f(locs.uShuttleT, Math.max(0, Math.min(1.1, Number(opts.shuttleT) || 0)));
      gl.uniform1f(locs.uStrokeActive, strokeActive);
      gl.uniform1f(locs.uResidual, residual);
      gl.uniform1f(locs.uNightMix, pal.nightMix);
      gl.uniform1f(locs.uAspect, quadW / quadH);
      const wx = Number(opts.windX) || 0.24;
      const wy = Number(opts.windY) || -0.35;
      gl.uniform2f(locs.uWindVec, wx, wy);
      gl.uniform3f(locs.uSunCol, pal.sunCol[0], pal.sunCol[1], pal.sunCol[2]);
      gl.uniform3f(locs.uShadowCol, pal.shadowCol[0], pal.shadowCol[1], pal.shadowCol[2]);
      gl.uniform3f(locs.uFloodCol, pal.floodCol[0], pal.floodCol[1], pal.floodCol[2]);
      gl.uniform1f(locs.uLightning, Math.max(0, Math.min(1, Number(opts.lightning) || 0)));

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.bindVertexArray(null);

      ctx.save();
      ctx.translate(midX, midY);
      ctx.rotate(angle);
      // WebGL vUv.y=0 is bottom of canvas, vUv.y=1 is top -> maps cleanly onto +Y (start) -> -Y (bow)!
      ctx.drawImage(canvas, -quadW * 0.5, -quadH * 0.5, quadW, quadH);
      ctx.restore();
      return true;
    }

    // Graceful Canvas 2D fallback when WebGL2 is unavailable
    ctx.save();
    ctx.translate(startX, startY);
    ctx.rotate(angle);
    const totalA = Math.min(0.65, (preSteam * 0.35 + strokeActive * 0.65 + residual * 0.45));
    const grad = ctx.createLinearGradient(0, 0, 0, -trackLen);
    grad.addColorStop(0, `rgba(241, 245, 249, ${totalA.toFixed(3)})`);
    grad.addColorStop(1, `rgba(226, 232, 240, ${(totalA * 0.45).toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(-18, -trackLen, 36, trackLen);
    ctx.restore();
    return true;
  }

  return {
    isReady: () => ready || ensureInit(),
    drawTrackSteam
  };
}

let _sharedSteamRenderer = null;
export function getSharedCatapultSteamRenderer() {
  if (!_sharedSteamRenderer) {
    _sharedSteamRenderer = createCatapultSteamRenderer();
  }
  return _sharedSteamRenderer;
}
