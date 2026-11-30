// ============================================================
// BOSS FIGHT CARRIER & CIWS LOCKOUT SYSTEM + VISUAL RENDERER
// ============================================================
// Locks out Carrier landing/repair/CIWS and all Escort CIWS bubbles during
// active boss encounters while keeping Sea King VERTREP open on a long cooldown.

export const BOSS_CIWS_LOCKOUT_TEXT = "AH FUCK - I CAN'T BELIEVE YOU'VE DONE THIS";
export const VERTREP_NORMAL_COOLDOWN_SEC = 20.0;
export const VERTREP_BOSS_COOLDOWN_SEC = 38.0;

/**
 * Pure helper: returns the active VERTREP cooldown duration in seconds.
 */
export function getVertrepCooldownSec(hasActiveBoss) {
  return hasActiveBoss ? VERTREP_BOSS_COOLDOWN_SEC : VERTREP_NORMAL_COOLDOWN_SEC;
}

/**
 * Pure helper: pushes the player jet cleanly outside any locked CIWS bubble
 * during an active boss fight and cancels inward velocity into the bubble.
 *
 * @param {{ x: number, y: number, vx: number, vy: number }} player
 * @param {Array<{ x: number, y: number, r: number, label?: string }>} bubbles
 * @param {number} [padPx=14]
 * @returns {{ blocked: boolean, bubble: object|null, nx: number, ny: number }}
 */
export function enforcePlayerBossCiwsLockout(player, bubbles, padPx = 14) {
  if (!player || !Array.isArray(bubbles) || bubbles.length === 0) {
    return { blocked: false, bubble: null, nx: 0, ny: 0 };
  }
  for (let i = 0; i < bubbles.length; i++) {
    const b = bubbles[i];
    const minDist = (b.r || 0) + padPx;
    const dx = player.x - b.x;
    const dy = player.y - b.y;
    const dSq = dx * dx + dy * dy;
    if (dSq < minDist * minDist) {
      const d = Math.sqrt(dSq);
      const nx = d > 0.001 ? dx / d : 1;
      const ny = d > 0.001 ? dy / d : 0;
      player.x = b.x + nx * minDist;
      player.y = b.y + ny * minDist;
      const vDotN = (player.vx || 0) * nx + (player.vy || 0) * ny;
      if (vDotN < 0) {
        player.vx = (player.vx || 0) - 1.35 * vDotN * nx + nx * 70;
        player.vy = (player.vy || 0) - 1.35 * vDotN * ny + ny * 70;
      } else {
        player.vx = (player.vx || 0) + nx * 45;
        player.vy = (player.vy || 0) + ny * 45;
      }
      return { blocked: true, bubble: b, nx, ny };
    }
  }
  return { blocked: false, bubble: null, nx: 0, ny: 0 };
}

/**
 * Draws curved text smoothly along the outside circumference of a circle.
 */
function drawCircularPerimeterText(ctx, text, radius, startAngle, fontPx) {
  ctx.save();
  ctx.font = `900 ${fontPx}px Orbitron, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const chars = Array.from(text);
  const widths = chars.map((ch) => Math.max(fontPx * 0.42, ctx.measureText(ch).width + 1.2));
  const totalWidth = widths.reduce((sum, w) => sum + w, 0);
  const circ = Math.PI * 2 * radius;
  const repeatCount = Math.max(1, Math.floor(circ / Math.max(1, totalWidth)));
  const slotAngle = (Math.PI * 2) / repeatCount;

  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, fontPx * 0.28);
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.94)';
  ctx.fillStyle = '#fecaca';

  for (let rep = 0; rep < repeatCount; rep++) {
    const phraseArc = totalWidth / radius;
    let ang = startAngle + rep * slotAngle - phraseArc * 0.5;
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const halfStep = (widths[i] * 0.5) / radius;
      ang += halfStep;
      ctx.save();
      ctx.rotate(ang);
      ctx.translate(0, -radius);
      ctx.strokeText(ch, 0, 0);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      ang += halfStep;
    }
  }
  ctx.restore();
}

/**
 * Renders the Boss Fight CIWS Off-Limits Prohibition Zone:
 * - Pulsing crimson hazard interior + diagonal red stripes
 * - Slowly spinning circular-trimmed photo inside the bubble
 * - Big red prohibition circle + bold diagonal red no-no slash
 * - Curved "AH FUCK - I CAN'T BELIEVE YOU'VE DONE THIS" orbiting the outside
 */
export function drawBossCiwsLockoutBubble(ctx, {
  x = 0,
  y = 0,
  r = 165,
  time = 0,
  photo = null,
  isCarrier = false
} = {}) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 6.5);
  const ringW = Math.max(9, Math.min(18, r * 0.068));
  const photoR = r * 0.54;

  ctx.save();
  ctx.translate(x, y);

  // 1. Pulsing crimson hazard interior + subtle diagonal no-no striping clipped to bubble
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();

  const bgGrad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
  bgGrad.addColorStop(0, `rgba(127, 29, 29, ${(0.20 + pulse * 0.08).toFixed(3)})`);
  bgGrad.addColorStop(0.75, `rgba(185, 28, 28, ${(0.26 + pulse * 0.10).toFixed(3)})`);
  bgGrad.addColorStop(1, `rgba(220, 38, 38, ${(0.38 + pulse * 0.12).toFixed(3)})`);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(-r, -r, r * 2, r * 2);

  // Diagonal crimson caution stripes
  ctx.strokeStyle = `rgba(239, 68, 68, ${(0.18 + pulse * 0.08).toFixed(3)})`;
  ctx.lineWidth = Math.max(6, r * 0.045);
  const step = Math.max(26, r * 0.18);
  const drift = (time * 24) % step;
  for (let d = -r * 2.2 + drift; d <= r * 2.2; d += step) {
    ctx.beginPath();
    ctx.moveTo(d - r, -r);
    ctx.lineTo(d + r, r);
    ctx.stroke();
  }

  // 2. Slowly spinning circular photo in the heart of the bubble
  if (photo && photo.complete && photo.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, photoR, 0, Math.PI * 2);
    ctx.clip();
    ctx.rotate(time * 0.45);
    ctx.globalAlpha = 0.88;
    ctx.drawImage(photo, -photoR, -photoR, photoR * 2, photoR * 2);
    ctx.restore();

    // Crisp red medallion border around the spinning photo
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, photoR, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Big Red "No-No" Prohibition Circle + Diagonal Slash (🚫)
  ctx.save();
  ctx.shadowColor = 'rgba(239, 68, 68, 0.85)';
  ctx.shadowBlur = 14 + pulse * 8;

  // Dark backing rim for high contrast on ocean
  ctx.strokeStyle = 'rgba(69, 10, 10, 0.92)';
  ctx.lineWidth = ringW + 4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Bright red outer ring
  ctx.strokeStyle = `rgba(239, 68, 68, ${(0.88 + pulse * 0.12).toFixed(3)})`;
  ctx.lineWidth = ringW;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Big diagonal red prohibition slash across the circle
  const slashLen = r - ringW * 0.35;
  const c45 = Math.SQRT1_2 * slashLen;
  ctx.lineCap = 'butt';
  ctx.strokeStyle = 'rgba(69, 10, 10, 0.78)';
  ctx.lineWidth = ringW + 4;
  ctx.beginPath();
  ctx.moveTo(-c45, -c45);
  ctx.lineTo(c45, c45);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(239, 68, 68, 0.84)';
  ctx.lineWidth = ringW * 0.92;
  ctx.beginPath();
  ctx.moveTo(-c45, -c45);
  ctx.lineTo(c45, c45);
  ctx.stroke();
  ctx.restore();

  // 4. Curved text going around the outside of the circle
  const fontPx = isCarrier ? 13 : 11;
  const textR = r + ringW * 0.65 + fontPx * 0.95;
  drawCircularPerimeterText(ctx, `${BOSS_CIWS_LOCKOUT_TEXT}   •   `, textR, -time * 0.18, fontPx);

  // Extra carrier deck lockout callout at top
  if (isCarrier) {
    ctx.save();
    ctx.font = '900 10px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.95)';
    ctx.fillStyle = '#fca5a5';
    const tagY = -(textR + 18);
    ctx.strokeText('⛔ CARRIER & CIWS LOCKED DURING BOSS • VERTREP OPEN ⛔', 0, tagY);
    ctx.fillText('⛔ CARRIER & CIWS LOCKED DURING BOSS • VERTREP OPEN ⛔', 0, tagY);
    ctx.restore();
  }

  ctx.restore();
}
