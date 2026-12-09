// ============================================================
// SPRITE-MATCHED SILHOUETTE SHADOWS & 2.5D CONTINUOUS ROLL BANKING
// ============================================================
// - Pre-bakes exact per-sprite dark silhouette canvases (WeakMap cached once per PNG)
//   so every aircraft and enemy casts an exact wing-swept/banked shadow with zero
//   expensive ctx.filter calls.
// - Applies continuous 2.5D cosine foreshortening, subtle perspective skew, and
//   silhouette-clipped directional wing lighting (raised wing sunlit, dipped wing shaded)
//   for convincing 3D roll volume on all existing top-down aircraft sprites.

import { getSharedAirframeLightingRenderer } from './airframeLightingEngine.js';
import { drawAircraftRotorsAndProps } from './rotorPropRenderer.js';

const _shadowCache = new WeakMap();
let _shadeScratch = null;
let _shadeCtx = null;

function ensureShadeScratch(w, h) {
  if (typeof document === 'undefined') return null;
  const maxDim = 256;
  const scale = Math.min(1, maxDim / Math.max(1, w, h));
  const cw = Math.max(32, Math.round(w * scale));
  const ch = Math.max(32, Math.round(h * scale));
  if (!_shadeScratch) {
    _shadeScratch = document.createElement('canvas');
    _shadeScratch.width = maxDim;
    _shadeScratch.height = maxDim;
    _shadeCtx = _shadeScratch.getContext('2d');
  }
  return _shadeCtx ? { canvas: _shadeScratch, ctx: _shadeCtx, dw: cw, dh: ch } : null;
}

/**
 * Returns a cached offscreen solid-dark silhouette canvas matching the exact alpha shape of `img`.
 * Computed once per loaded sprite image; strips 2px outer PNG edge fringe and downscales cleanly
 * to <= 160px so shadows are crisp, soft-edged, and free of hairline border artifacts.
 */
export function getSpriteShadowCanvas(img) {
  if (!img || typeof document === 'undefined') return null;
  const cached = _shadowCache.get(img);
  if (cached) return cached;
  const nw = img.naturalWidth || img.width || 0;
  const nh = img.naturalHeight || img.height || 0;
  if (nw <= 0 || nh <= 0) return null;

  const maxDim = 160;
  const sc = Math.min(1, maxDim / Math.max(nw, nh));
  const cw = Math.max(16, Math.round(nw * sc));
  const ch = Math.max(16, Math.round(nh * sc));

  const c = document.createElement('canvas');
  c.width = cw;
  c.height = ch;
  const g = c.getContext('2d');
  if (!g) return null;
  g.clearRect(0, 0, cw, ch);
  // Inset source rect by 2px to strip any faint 1-2px alpha border artifacts in source PNGs
  const pad = Math.min(3, Math.floor(Math.min(nw, nh) * 0.02) + 1);
  const dstPadX = Math.max(1, Math.round(pad * sc));
  const dstPadY = Math.max(1, Math.round(pad * sc));
  g.drawImage(
    img,
    pad, pad, Math.max(1, nw - pad * 2), Math.max(1, nh - pad * 2),
    dstPadX, dstPadY, Math.max(1, cw - dstPadX * 2), Math.max(1, ch - dstPadY * 2)
  );
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#020617';
  g.fillRect(0, 0, cw, ch);
  g.globalCompositeOperation = 'source-over';
  _shadowCache.set(img, c);
  return c;
}

/**
 * Computes altitude-responsive drop shadow offset, scale, and opacity:
 * - Tight and crisp right beneath the landing gear on Flight Deck / Final Approach
 * - Close ocean-skimming silhouette on Hard Deck
 * - Softer, farther sun-projected silhouette at Angels 20 / Mach 2 Super
 */
export function computeAltitudeShadowStyle({
  visualPlane = 1,
  deckWeight = 0,
  isSuper = false,
  isNightOps = false
} = {}) {
  if (isSuper) {
    return { offsetX: 28, offsetY: 32, shadowScale: 0.78, alpha: isNightOps ? 0.14 : 0.18 };
  }
  const vp = Math.max(0, Math.min(1, Number(visualPlane) || 0));
  const dw = Math.max(0, Math.min(1, Number(deckWeight) || 0));

  // Hard Deck (vp=0) -> Angels 20 (vp=1)
  let offsetX = 11 + vp * 12;
  let offsetY = 13 + vp * 15;
  let shadowScale = 0.93 - vp * 0.10;
  let alpha = (isNightOps ? 0.28 : 0.36) - vp * (isNightOps ? 0.10 : 0.14);

  // Pull shadow tightly beneath the jet during Flight Deck / Final Approach
  offsetX = offsetX * (1 - dw) + 3.5 * dw;
  offsetY = offsetY * (1 - dw) + 4.5 * dw;
  shadowScale = shadowScale * (1 - dw) + 0.96 * dw;
  alpha = alpha * (1 - dw) + (isNightOps ? 0.38 : 0.46) * dw;

  return { offsetX, offsetY, shadowScale, alpha };
}

/**
 * Tunable 2.5D roll banking profile (currently maxed out for live feel testing;
 * easy to dial back by reducing maxRollRad / maxSkewY / lighting alphas).
 */
export const BANK_25D_CFG = Object.freeze({
  maxRollRad: 1.12,            // ~64 deg knife-edge combat bank (cos = 0.435!)
  minScaleX: 0.42,             // dramatic wingspan foreshortening at full bank
  maxSkewY: 0.30,              // bold perspective wing-sweep tilt
  maxShiftX: 4.5,              // subtle 3D pivot offset toward dipped wing
  maxHighlightAlpha: 0.72,     // strong sunlit raised wing gleam
  specularRidgeAlpha: 0.52,    // moving 3D fuselage spine specular highlight
  maxShadowAlpha: 0.78,        // deep cast shadow on dipped wing
  wingtipStreakThreshold: 0.30 // high-G wingtip condensation streaks on hard banks
});

/**
 * Computes continuous 2.5D roll foreshortening, perspective wing skew, lateral shift, and
 * directional lighting intensities from normalized bank [-1..+1].
 * Negative bank = rolling left (port wing dips, starboard wing lifts into sun).
 * Positive bank = rolling right (starboard wing dips, port wing lifts into sun).
 */
export function computeBankTransform25D(bank = 0) {
  const b = Math.max(-1, Math.min(1, Number(bank) || 0));
  const absB = Math.abs(b);
  const rollRad = absB * BANK_25D_CFG.maxRollRad;
  const scaleX = Number(Math.max(BANK_25D_CFG.minScaleX, Math.cos(rollRad)).toFixed(4));
  const skewY = Number((b * BANK_25D_CFG.maxSkewY).toFixed(4));
  const shiftX = Number((b * BANK_25D_CFG.maxShiftX).toFixed(4));
  const highlightAlpha = Number((absB * BANK_25D_CFG.maxHighlightAlpha).toFixed(4));
  const specularAlpha = Number((absB * BANK_25D_CFG.specularRidgeAlpha).toFixed(4));
  const shadowAlpha = Number((absB * BANK_25D_CFG.maxShadowAlpha).toFixed(4));
  return {
    bank: b,
    absBank: absB,
    scaleX,
    skewY,
    shiftX,
    highlightAlpha,
    specularAlpha,
    shadowAlpha,
    raisedSide: b >= 0 ? -1 : 1
  };
}

/**
 * Draws an exact sprite-shaped drop shadow in world space (called before the aircraft).
 */
export function drawSpriteSilhouetteShadow(ctx, img, {
  x = 0,
  y = 0,
  rotation = 0,
  w = 64,
  h = 64,
  scaleX = 1,
  scaleY = 1,
  skewY = 0,
  offsetX = 14,
  offsetY = 16,
  shadowScale = 0.9,
  alpha = 0.32
} = {}) {
  if (!ctx || !img || alpha <= 0.005) return false;
  const sil = getSpriteShadowCanvas(img);
  if (!sil) return false;

  ctx.save();
  ctx.translate(x + offsetX, y + offsetY);
  ctx.rotate(rotation);
  ctx.transform(scaleX * shadowScale, skewY * shadowScale, 0, scaleY * shadowScale, 0, 0);
  ctx.globalAlpha = alpha;
  ctx.drawImage(sil, -w * 0.5, -h * 0.5, w, h);
  ctx.restore();
  return true;
}

/**
 * Draws an aircraft sprite with maxed-out continuous 2.5D roll foreshortening, perspective skew,
 * cylindrical fuselage specular lighting, raised-wing sun rim, deep dipped-wing shadow,
 * and subtle high-G wingtip condensation ribbons on hard turns.
 * Assumes caller has already translated to (x, y), rotated, and scaled by base scale * rollScaleX.
 */
export function drawBankedAircraftSprite(ctx, img, w, h, bank = 0, opts = {}) {
  if (!ctx || !img) return;
  const isNightOps = Boolean(opts && opts.isNightOps);
  const b25 = computeBankTransform25D(bank);

  ctx.save();
  if (b25.absBank >= 0.015) {
    if (b25.shiftX) ctx.translate(b25.shiftX, 0);
    ctx.transform(b25.scaleX, b25.skewY, 0, 1, 0, 0);
  }

  // Real-Time WebGL2 GLSL300 Airframe Banking, Night Ops & Nav-Beacon Lighting Pass
  let shadedByWebGL = false;
  if (opts && opts.useWebGLLighting !== false && (opts.spriteKey || opts.useWebGLLighting === true)) {
    const glAirframe = getSharedAirframeLightingRenderer();
    if (glAirframe && glAirframe.isReady()) {
      shadedByWebGL = glAirframe.drawShadedSprite(ctx, img, w, h, {
        ...opts,
        bank: b25.bank,
        isNightOps
      });
    }
  }

  if (!shadedByWebGL) {
    // Fallback Canvas 2D path when WebGL2 is unavailable (or non-shader sprite)
    if (b25.absBank < 0.05) {
      ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
    } else {
      const nw = img.naturalWidth || Math.ceil(w);
      const nh = img.naturalHeight || Math.ceil(h);
      const scratch = ensureShadeScratch(nw, nh);
      if (!scratch) {
        ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
      } else {
        const { canvas: sc, ctx: sg, dw, dh } = scratch;
        sg.save();
        sg.clearRect(0, 0, sc.width, sc.height);
        sg.globalCompositeOperation = 'source-over';
        sg.drawImage(img, 0, 0, nw, nh, 0, 0, dw, dh);

        sg.globalCompositeOperation = 'source-atop';
        const leftLit = b25.raisedSide < 0;
        const grad = sg.createLinearGradient(0, 0, dw, 0);
        const litRgb = isNightOps ? '186, 224, 255' : '255, 251, 226';
        const specRgb = isNightOps ? '224, 242, 254' : '255, 255, 255';
        const shdRgb = isNightOps ? '2, 6, 18' : '4, 12, 30';
        const nightLitScale = isNightOps ? 0.72 : 1.0;

        const rimAlpha = Math.min(0.82, b25.highlightAlpha * nightLitScale);
        const specAlpha = Math.min(0.68, b25.specularAlpha * nightLitScale);
        const midLitAlpha = rimAlpha * 0.38;
        const shdAlpha = Math.min(0.84, b25.shadowAlpha);
        const deepShdAlpha = Math.min(0.90, shdAlpha * 1.12);

        const ridgeShift = b25.absBank * 0.14;
        if (leftLit) {
          const ridge = Math.max(0.16, 0.36 - ridgeShift);
          grad.addColorStop(0.0, `rgba(${litRgb}, ${rimAlpha.toFixed(3)})`);
          grad.addColorStop(Math.max(0.08, ridge - 0.08), `rgba(${litRgb}, ${midLitAlpha.toFixed(3)})`);
          grad.addColorStop(ridge, `rgba(${specRgb}, ${specAlpha.toFixed(3)})`);
          grad.addColorStop(Math.min(0.56, ridge + 0.11), 'rgba(0, 0, 0, 0)');
          grad.addColorStop(0.66, `rgba(${shdRgb}, ${(shdAlpha * 0.56).toFixed(3)})`);
          grad.addColorStop(1.0, `rgba(${shdRgb}, ${deepShdAlpha.toFixed(3)})`);
        } else {
          const ridge = Math.min(0.84, 0.64 + ridgeShift);
          grad.addColorStop(0.0, `rgba(${shdRgb}, ${deepShdAlpha.toFixed(3)})`);
          grad.addColorStop(0.34, `rgba(${shdRgb}, ${(shdAlpha * 0.56).toFixed(3)})`);
          grad.addColorStop(Math.max(0.44, ridge - 0.11), 'rgba(0, 0, 0, 0)');
          grad.addColorStop(ridge, `rgba(${specRgb}, ${specAlpha.toFixed(3)})`);
          grad.addColorStop(Math.min(0.92, ridge + 0.08), `rgba(${litRgb}, ${midLitAlpha.toFixed(3)})`);
          grad.addColorStop(1.0, `rgba(${litRgb}, ${rimAlpha.toFixed(3)})`);
        }
        sg.fillStyle = grad;
        sg.fillRect(0, 0, dw, dh);
        sg.restore();

        ctx.drawImage(sc, 0, 0, dw, dh, -w * 0.5, -h * 0.5, w, h);
      }
    }
  }

  // Live bank-tilted spinning rotor disks (helis) & shimmering forward prop arcs (turboprops)
  if (opts && opts.spriteKey && opts.drawRotors !== false) {
    drawAircraftRotorsAndProps(ctx, opts.spriteKey, w, h, {
      time: opts.time || 0,
      heading: opts.heading || 0,
      isNightOps,
      rpmScale: typeof opts.rpmScale === 'number' ? opts.rpmScale : 1.0,
      lightning: opts.lightning || 0
    });
  }

  // High-G banking wingtip condensation ribbons anchored cleanly aft of the wingtips with soft fade-out
  if (b25.absBank > BANK_25D_CFG.wingtipStreakThreshold) {
    const gIntensity = Math.min(1, (b25.absBank - BANK_25D_CFG.wingtipStreakThreshold) / (1 - BANK_25D_CFG.wingtipStreakThreshold));
    const raisedX = b25.raisedSide * w * 0.36;
    const dippedX = -raisedX;
    const yStart = h * 0.24;
    const trailLen = 18 + gIntensity * 28;

    ctx.lineCap = 'round';
    // Raised sunlit wingtip vapor ribbon (soft fade from wingtip trailing edge aft)
    const rGrad = ctx.createLinearGradient(raisedX, yStart, raisedX, yStart + trailLen);
    const rAlpha = (0.24 + gIntensity * 0.44).toFixed(3);
    rGrad.addColorStop(0, isNightOps ? `rgba(186, 230, 253, ${rAlpha})` : `rgba(255, 253, 240, ${rAlpha})`);
    rGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.strokeStyle = rGrad;
    ctx.lineWidth = 1.6 + gIntensity * 1.1;
    ctx.beginPath();
    ctx.moveTo(raisedX, yStart);
    ctx.lineTo(raisedX, yStart + trailLen);
    ctx.stroke();

    // Dipped shaded wingtip vapor ribbon (cooler & subtler fade)
    const dGrad = ctx.createLinearGradient(dippedX, yStart + 2, dippedX, yStart + 2 + trailLen * 0.78);
    const dAlpha = (0.14 + gIntensity * 0.26).toFixed(3);
    dGrad.addColorStop(0, `rgba(148, 197, 255, ${dAlpha})`);
    dGrad.addColorStop(1, 'rgba(148, 197, 255, 0)');
    ctx.strokeStyle = dGrad;
    ctx.lineWidth = 1.2 + gIntensity * 0.7;
    ctx.beginPath();
    ctx.moveTo(dippedX, yStart + 2);
    ctx.lineTo(dippedX, yStart + 2 + trailLen * 0.78);
    ctx.stroke();
  }

  ctx.restore();
}

