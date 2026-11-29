// ============================================================
// OFFSCREEN RADIAL GLOW & VIGNETTE TEXTURE CACHE
// ============================================================
// Pre-bakes smooth full-screen vignettes, ocean sun/moon horizon sheens,
// and enraged boss aura halos once onto small offscreen canvases so Canvas 2D
// blits a single GPU texture instead of rasterizing radial gradients every frame.

const CACHE = {};

function makeRadialCanvas(size, innerRFrac, outerRFrac, stops) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, half * innerRFrac, half, half, half * outerRFrac);
  for (let i = 0; i < stops.length; i++) {
    grad.addColorStop(stops[i][0], stops[i][1]);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return c;
}

export function getSunSheenSprite() {
  if (!CACHE.sunSheen) {
    CACHE.sunSheen = makeRadialCanvas(256, 0.05, 1.0, [
      [0.0, 'rgba(254, 243, 199, 0.14)'],
      [0.45, 'rgba(251, 191, 36, 0.05)'],
      [1.0, 'rgba(15, 23, 42, 0)']
    ]);
  }
  return CACHE.sunSheen;
}

export function getMoonSheenSprite() {
  if (!CACHE.moonSheen) {
    CACHE.moonSheen = makeRadialCanvas(256, 0.04, 1.0, [
      [0.0, 'rgba(186, 230, 253, 0.22)'],
      [0.42, 'rgba(56, 189, 248, 0.09)'],
      [1.0, 'rgba(2, 6, 23, 0)']
    ]);
  }
  return CACHE.moonSheen;
}

export function getNightVignetteSprite() {
  if (!CACHE.nightVignette) {
    CACHE.nightVignette = makeRadialCanvas(256, 0.24, 1.0, [
      [0.0, 'rgba(1, 4, 16, 0.02)'],
      [0.54, 'rgba(1, 4, 18, 0.36)'],
      [1.0, 'rgba(1, 2, 12, 0.78)']
    ]);
  }
  return CACHE.nightVignette;
}

export function getRasputinVignetteSprite() {
  if (!CACHE.rasputinVignette) {
    CACHE.rasputinVignette = makeRadialCanvas(256, 0.38, 1.0, [
      [0.0, 'rgba(127, 29, 29, 0)'],
      [0.72, 'rgba(153, 27, 27, 0.32)'],
      [1.0, 'rgba(127, 29, 29, 0.90)']
    ]);
  }
  return CACHE.rasputinVignette;
}

export function getCrimsonAuraSprite() {
  if (!CACHE.crimsonAura) {
    CACHE.crimsonAura = makeRadialCanvas(128, 0.24, 1.0, [
      [0.0, 'rgba(239, 68, 68, 0.88)'],
      [0.65, 'rgba(185, 28, 28, 0.48)'],
      [1.0, 'rgba(185, 28, 28, 0)']
    ]);
  }
  return CACHE.crimsonAura;
}
