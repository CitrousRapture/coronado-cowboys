// ============================================================
// BOSS FIGHT BEAT-SYNCED ADDITIVE LIGHTING / BLOOM OVERLAY
// ============================================================
// Purely visual shader-style additive glow pass layered over boss shots,
// inward wake-waves, and boss combat particles. Never alters gameplay hitboxes.

const BLOOM_SPRITE_CACHE = {};

function getBloomSprite(tone = 'amber') {
  if (BLOOM_SPRITE_CACHE[tone]) return BLOOM_SPRITE_CACHE[tone];
  if (typeof document === 'undefined') return null;

  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const gctx = c.getContext('2d');
  if (!gctx) return null;

  const palettes = {
    amber:   ['rgba(255,255,235,0.95)', 'rgba(253,224,71,0.58)',  'rgba(249,115,22,0.22)',  'rgba(249,115,22,0)'],
    crimson: ['rgba(255,241,242,0.95)', 'rgba(251,113,133,0.62)', 'rgba(220,38,38,0.26)',   'rgba(220,38,38,0)'],
    cyan:    ['rgba(240,249,255,0.95)', 'rgba(56,189,248,0.58)',  'rgba(14,165,233,0.22)',  'rgba(14,165,233,0)'],
    lime:    ['rgba(247,254,231,0.95)', 'rgba(163,230,53,0.55)',  'rgba(101,163,13,0.20)',  'rgba(101,163,13,0)']
  };
  const stops = palettes[tone] || palettes.amber;
  const cx = size * 0.5;
  const grad = gctx.createRadialGradient(cx, cx, 1, cx, cx, cx);
  grad.addColorStop(0.0, stops[0]);
  grad.addColorStop(0.28, stops[1]);
  grad.addColorStop(0.64, stops[2]);
  grad.addColorStop(1.0, stops[3]);
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, size, size);

  BLOOM_SPRITE_CACHE[tone] = c;
  return c;
}

function classifyBloomTone(color) {
  if (!color || typeof color !== 'string') return 'amber';
  const low = color.toLowerCase();
  if (low.includes('f43') || low.includes('ef4') || low.includes('fb7') || low.includes('dc2') || low.includes('f87')) return 'crimson';
  if (low.includes('38b') || low.includes('7dd') || low.includes('0ea') || low.includes('22d') || low.includes('60a')) return 'cyan';
  if (low.includes('a3e') || low.includes('4ad') || low.includes('34d')) return 'lime';
  return 'amber';
}

/**
 * Pure visual bloom sizing & intensity metrics for a given beat pulse (0..1).
 * Never mutates projectile or particle hitbox radii.
 */
export function computeBossBeatBloomMetrics(beatPulse = 0) {
  const p = Math.max(0, Math.min(1, Number(beatPulse) || 0));
  // Emphasize strong beats via quadratic curve so quiet off-beats stay clean
  const punch = p * p;
  return {
    pulse: p,
    punch,
    haloScale: 2.3 + punch * 2.5,
    haloAlpha: 0.14 + punch * 0.68,
    starAlpha: p > 0.36 ? Math.min(1, (p - 0.36) / 0.64) * 0.85 : 0,
    starLengthMult: 2.2 + punch * 2.4,
    particleBloomAlpha: 0.10 + punch * 0.55,
    waveGlowAlpha: 0.12 + punch * 0.62
  };
}

/**
 * Renders a purely visual additive bloom & 4-point star-flare lighting pass
 * on top of boss-fight enemy shots synchronized to strong BGM beats.
 */
export function drawBossShotBeatLighting(ctx, enemyBullets, planeIdx, camX, camY, cullX, cullY, scale, beatPulse, alpha = 1) {
  if (!Array.isArray(enemyBullets) || enemyBullets.length === 0) return;
  const m = computeBossBeatBloomMetrics(beatPulse);
  if (m.pulse <= 0.04 || alpha <= 0.02) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (let i = 0, n = enemyBullets.length; i < n; i++) {
    const b = enemyBullets[i];
    if (b.plane !== planeIdx || Math.abs(b.x - camX) > cullX || Math.abs(b.y - camY) > cullY) continue;

    const visR = b.r * scale;
    const haloR = visR * m.haloScale;
    const tone = classifyBloomTone(b.color);
    const spr = getBloomSprite(tone);

    if (spr) {
      ctx.globalAlpha = Math.min(1, m.haloAlpha * alpha);
      ctx.drawImage(spr, b.x - haloR, b.y - haloR, haloR * 2, haloR * 2);
    }

    // Crisp 4-point anamorphic lens-star gleam on strong kick/beat hits
    if (m.starAlpha > 0.03) {
      const arm = visR * m.starLengthMult;
      ctx.globalAlpha = Math.min(1, m.starAlpha * alpha);
      ctx.strokeStyle = tone === 'cyan' ? '#e0f2fe' : '#fef9c3';
      ctx.lineWidth = Math.max(1.1, visR * 0.24);
      ctx.beginPath();
      ctx.moveTo(b.x - arm, b.y);
      ctx.lineTo(b.x + arm, b.y);
      ctx.moveTo(b.x, b.y - arm * 0.72);
      ctx.lineTo(b.x, b.y + arm * 0.72);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Renders an additive beat-synced ember/fire lighting pass over boss combat particles
 * (works on top of both PixiJS and Canvas 2D rendering without touching particle physics).
 */
export function drawBossParticleBeatLighting(ctx, particles, planeIdx, camX, camY, cullX, cullY, beatPulse, alpha = 1) {
  if (!Array.isArray(particles) || particles.length === 0) return;
  const m = computeBossBeatBloomMetrics(beatPulse);
  if (m.punch <= 0.05 || alpha <= 0.02) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const maxLit = Math.min(particles.length, 90);
  for (let i = 0; i < maxLit; i++) {
    const pt = particles[i];
    if (pt.plane !== planeIdx || pt.kind === 'smoke') continue;
    if (Math.abs(pt.x - camX) > cullX || Math.abs(pt.y - camY) > cullY) continue;
    const lifeRatio = Math.max(0, Math.min(1, pt.life / Math.max(0.001, pt.maxLife || 1)));
    if (lifeRatio <= 0.05) continue;

    const tone = pt.kind === 'cyanFire' ? 'cyan' : classifyBloomTone(pt.color);
    const spr = getBloomSprite(tone);
    if (!spr) continue;

    const bloomR = Math.max(6, (pt.size || 3) * (2.2 + m.punch * 2.1));
    ctx.globalAlpha = Math.min(0.85, m.particleBloomAlpha * lifeRatio * alpha);
    ctx.drawImage(spr, pt.x - bloomR, pt.y - bloomR, bloomR * 2, bloomR * 2);
  }

  ctx.restore();
}

/**
 * Adds a rhythmic additive specular crest gleam along RA-RA-RASPUTIN's inward wake-waves on strong beats.
 */
export function drawSokolWaveBeatLighting(ctx, waves, beatPulse, playerPlane = 0) {
  if (!Array.isArray(waves) || waves.length === 0) return;
  const m = computeBossBeatBloomMetrics(beatPulse);
  if (m.punch <= 0.04) return;
  const planeAlpha = playerPlane === 0 ? 1.0 : 0.35;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (let i = 0; i < waves.length; i++) {
    const w = waves[i];
    const lifeFrac = Math.max(0, Math.min(1, w.life / Math.max(0.01, w.maxLife)));
    const fade = Math.min(1, lifeFrac * 2.0) * (w.hitPlayer ? 0.3 : 1.0) * planeAlpha;
    if (fade <= 0.02) continue;

    const cx = w.x - Math.cos(w.angle) * w.arcRadius;
    const cy = w.y - Math.sin(w.angle) * w.arcRadius;
    const a0 = w.angle - w.arcHalfRad;
    const a1 = w.angle + w.arcHalfRad;

    ctx.strokeStyle = `rgba(254, 202, 202, ${(m.waveGlowAlpha * fade).toFixed(3)})`;
    ctx.lineWidth = (w.thickness || 20) * (0.95 + m.punch * 0.75);
    ctx.beginPath();
    ctx.arc(cx, cy, w.arcRadius + 3, a0, a1);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 255, 255, ${(m.waveGlowAlpha * 0.9 * fade).toFixed(3)})`;
    ctx.lineWidth = 3.5 + m.punch * 4.5;
    ctx.beginPath();
    ctx.arc(cx, cy, w.arcRadius + 6, a0 + 0.03, a1 - 0.03);
    ctx.stroke();
  }
  ctx.restore();
}
