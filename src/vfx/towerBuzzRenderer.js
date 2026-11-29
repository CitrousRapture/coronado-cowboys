// ============================================================
// TOWER BUZZ GUIDANCE TRACE & AFTERBURNER SLAM ZONE RENDERER
// ============================================================
// Draws an animated golden flight trace leading from the player back to the
// carrier (0, 0) once all bosses are cleared, plus a glowing Afterburner Slam
// Zone around the tower showing exactly where to light the burners.

export const TOWER_BUZZ_TRIGGER_PX = 195;
export const TOWER_BUZZ_APPROACH_PX = 580;

function drawOutlinedLabel(ctx, text, x, y, fill, stroke = '#000000', lineWidth = 4) {
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

/**
 * Renders the world-space golden ground/ocean flight trace from the player to
 * the carrier tower (0, 0) and the pulsing Afterburner Slam Zone around base.
 */
export function drawTowerBuzzWorldGuide(ctx, player, time, abKeycap = 'SHIFT', hasNextUnlock = true) {
  if (!player) return;
  const dist = Math.hypot(player.x, player.y);
  const pulse = 0.55 + 0.45 * Math.sin(time * 8.5);
  const burnerLit = Boolean(player.abActive);
  const inApproach = dist <= TOWER_BUZZ_APPROACH_PX;
  const inSlamZone = dist <= 350;

  ctx.save();

  // 1. Animated golden ground/ocean flight trace leading back to the carrier (0, 0)
  if (dist > TOWER_BUZZ_TRIGGER_PX + 28) {
    const ux = -player.x / dist;
    const uy = -player.y / dist;
    const ang = Math.atan2(uy, ux);
    const startOffset = 58;
    const endOffset = TOWER_BUZZ_TRIGGER_PX + 12;
    const traceLen = Math.min(dist - startOffset - endOffset, 1500);
    if (traceLen > 30) {
      const sx = player.x + ux * startOffset;
      const sy = player.y + uy * startOffset;
      const ex = sx + ux * traceLen;
      const ey = sy + uy * traceLen;

      // Subtle glowing corridor line
      ctx.save();
      ctx.strokeStyle = burnerLit
        ? `rgba(56, 189, 248, ${(0.40 + pulse * 0.28).toFixed(2)})`
        : `rgba(251, 191, 36, ${(0.34 + pulse * 0.24).toFixed(2)})`;
      ctx.lineWidth = burnerLit ? 5 : 4;
      ctx.setLineDash([18, 14]);
      ctx.lineDashOffset = -(time * 165);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated scrolling chevrons marching toward the carrier tower
      const spacing = 86;
      const scroll = (time * 155) % spacing;
      const count = Math.min(18, Math.floor(traceLen / spacing) + 1);
      for (let i = 0; i < count; i++) {
        const dAlong = scroll + i * spacing;
        if (dAlong < 12 || dAlong > traceLen - 10) continue;
        const cx = sx + ux * dAlong;
        const cy = sy + uy * dAlong;
        const fade = Math.min(1, dAlong / 120) * Math.min(1, (traceLen - dAlong) / 120);
        const alpha = (0.38 + pulse * 0.45) * fade;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.strokeStyle = burnerLit
          ? `rgba(125, 211, 252, ${alpha.toFixed(2)})`
          : `rgba(253, 224, 71, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-11, -13);
        ctx.lineTo(8, 0);
        ctx.lineTo(-11, 13);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  }

  // 2. Carrier Tower Buzz Trigger Ring & Afterburner Slam Zone at (0, 0)
  ctx.save();
  ctx.translate(0, 0);

  // Outer inward-pulsing "SLAM AFTERBURNER" lead-in ring as the player closes in
  if (inApproach) {
    const leadPh = (time * 1.45) % 1;
    const leadR = TOWER_BUZZ_TRIGGER_PX + (1 - leadPh) * 145;
    ctx.strokeStyle = burnerLit
      ? `rgba(56, 189, 248, ${(leadPh * 0.72).toFixed(2)})`
      : `rgba(249, 115, 22, ${(leadPh * 0.78).toFixed(2)})`;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(0, 0, leadR, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Soft fiery/gold fill inside the exact 195px buzz zone
  ctx.fillStyle = burnerLit
    ? `rgba(56, 189, 248, ${(0.08 + pulse * 0.07).toFixed(2)})`
    : `rgba(251, 191, 36, ${(0.07 + pulse * 0.06).toFixed(2)})`;
  ctx.beginPath();
  ctx.arc(0, 0, TOWER_BUZZ_TRIGGER_PX, 0, Math.PI * 2);
  ctx.fill();

  // Crisp glowing buzz ring border
  ctx.strokeStyle = burnerLit
    ? `rgba(56, 189, 248, ${(0.72 + pulse * 0.26).toFixed(2)})`
    : `rgba(253, 224, 71, ${(0.68 + pulse * 0.28).toFixed(2)})`;
  ctx.lineWidth = inSlamZone ? 4.4 : 3.2;
  ctx.setLineDash([16, 9]);
  ctx.lineDashOffset = -(time * 85);
  ctx.beginPath();
  ctx.arc(0, 0, TOWER_BUZZ_TRIGGER_PX, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Rotating directional burner ticks around the slam ring
  const tickRot = time * (burnerLit ? 2.2 : 1.1);
  ctx.strokeStyle = burnerLit ? '#38bdf8' : '#f97316';
  ctx.lineWidth = 3;
  for (let k = 0; k < 8; k++) {
    const a = tickRot + (k * Math.PI) / 4;
    const r0 = TOWER_BUZZ_TRIGGER_PX - 9;
    const r1 = TOWER_BUZZ_TRIGGER_PX + 10;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }

  // World-space floating callouts above the carrier island
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const mainLabel = burnerLit
    ? '☕ BURNERS LIT! BUZZ THE TOWER! ☕'
    : (inSlamZone
      ? `🔥 SLAM AFTERBURNER (${abKeycap}) NOW! 🔥`
      : `☕ TOWER BUZZ ZONE • HIT ${abKeycap} HERE! ☕`);
  ctx.font = inSlamZone ? '900 13px Orbitron, sans-serif' : '900 11px Orbitron, sans-serif';
  drawOutlinedLabel(
    ctx,
    mainLabel,
    0,
    -TOWER_BUZZ_TRIGGER_PX - 22,
    burnerLit ? '#7dd3fc' : (inSlamZone ? '#fde047' : '#fcd34d'),
    '#000000',
    4.2
  );

  if (hasNextUnlock) {
    ctx.font = '800 10px Orbitron, sans-serif';
    drawOutlinedLabel(
      ctx,
      '★ NEW AIRCRAFT UNLOCK WAITING IN HANGAR ★',
      0,
      TOWER_BUZZ_TRIGGER_PX + 22,
      '#4ade80',
      '#000000',
      3.6
    );
  }

  ctx.restore();
  ctx.restore();
}
