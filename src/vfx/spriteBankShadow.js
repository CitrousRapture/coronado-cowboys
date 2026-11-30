// ============================================================
// SPRITE-MATCHED SILHOUETTE SHADOWS & 2.5D CONTINUOUS ROLL BANKING
// ============================================================
// - Pre-bakes exact per-sprite dark silhouette canvases (WeakMap cached once per PNG)
//   so every aircraft and enemy casts an exact wing-swept/banked shadow with zero
//   expensive ctx.filter calls.
// - Applies continuous 2.5D cosine foreshortening, subtle perspective skew, and
//   silhouette-clipped directional wing lighting (raised wing sunlit, dipped wing shaded)
//   for convincing 3D roll volume on all existing top-down aircraft sprites.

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
 * Computes continuous 2.5D roll foreshortening, perspective wing skew, and
 * directional lighting intensities from normalized bank [-1..+1].
 * Negative bank = rolling left (port wing dips, starboard wing lifts into sun).
 * Positive bank = rolling right (starboard wing dips, port wing lifts into sun).
 */
export function computeBankTransform25D(bank = 0) {
  const b = Math.max(-1, Math.min(1, Number(bank) || 0));
  const absB = Math.abs(b);
  const rollRad = absB * 0.78; // up to ~45 deg visual bank
  const scaleX = Number((0.70 + 0.30 * Math.cos(rollRad)).toFixed(4));
  const skewY = Number((b * 0.115).toFixed(4));
  const highlightAlpha = Number((absB * 0.34).toFixed(4));
  const shadowAlpha = Number((absB * 0.44).toFixed(4));
  return {
    bank: b,
    absBank: absB,
    scaleX,
    skewY,
    highlightAlpha,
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
 * Draws an aircraft sprite with continuous 2.5D roll foreshortening, subtle perspective skew,
 * and silhouette-clipped directional wing lighting (raised wing sunlit, dipped wing shaded).
 * Assumes caller has already translated to (x, y), rotated, and scaled by base scale * rollScaleX.
 */
export function drawBankedAircraftSprite(ctx, img, w, h, bank = 0, { isNightOps = false } = {}) {
  if (!ctx || !img) return;
  const b25 = computeBankTransform25D(bank);

  ctx.save();
  if (b25.absBank >= 0.015) {
    ctx.transform(b25.scaleX, b25.skewY, 0, 1, 0, 0);
  }

  // Fast path when wings are nearly level
  if (b25.absBank < 0.06) {
    ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
    return;
  }

  const nw = img.naturalWidth || Math.ceil(w);
  const nh = img.naturalHeight || Math.ceil(h);
  const scratch = ensureShadeScratch(nw, nh);
  if (!scratch) {
    ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
    return;
  }

  const { canvas: sc, ctx: sg, dw, dh } = scratch;

  sg.save();
  sg.clearRect(0, 0, sc.width, sc.height);
  sg.globalCompositeOperation = 'source-over';
  // Scale full source image cleanly into scratch rect (never crops >256px sprites!)
  sg.drawImage(img, 0, 0, nw, nh, 0, 0, dw, dh);

  // Silhouette-clipped directional roll lighting across the wingspan!
  sg.globalCompositeOperation = 'source-atop';
  const leftLit = b25.raisedSide < 0;
  const grad = sg.createLinearGradient(0, 0, dw, 0);
  const litRgb = isNightOps ? '186, 224, 255' : '255, 250, 226';
  const shdRgb = isNightOps ? '2, 6, 20' : '4, 14, 34';
  const litStop = `rgba(${litRgb}, ${(b25.highlightAlpha * (isNightOps ? 0.72 : 1.0)).toFixed(3)})`;
  const midStop = 'rgba(0, 0, 0, 0)';
  const shdStop = `rgba(${shdRgb}, ${b25.shadowAlpha.toFixed(3)})`;

  if (leftLit) {
    grad.addColorStop(0.0, litStop);
    grad.addColorStop(0.46, midStop);
    grad.addColorStop(0.56, midStop);
    grad.addColorStop(1.0, shdStop);
  } else {
    grad.addColorStop(0.0, shdStop);
    grad.addColorStop(0.44, midStop);
    grad.addColorStop(0.54, midStop);
    grad.addColorStop(1.0, litStop);
  }
  sg.fillStyle = grad;
  sg.fillRect(0, 0, dw, dh);
  sg.restore();

  ctx.drawImage(sc, 0, 0, dw, dh, -w * 0.5, -h * 0.5, w, h);
  ctx.restore();
}
