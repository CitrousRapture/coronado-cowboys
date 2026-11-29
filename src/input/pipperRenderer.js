// Canvas 2D renderer for:
// 1. Jet tactical-ring slewed muzzle-director chevron (world space, always drawn in manual mode).
// 2. Micro ALT mismatch tag beside the pipper (screen space, always drawn when hovering opposite plane).
// 3. Full Canvas 2D fallback 1986 LCOS aiming pipper + lock brackets when PixiJS WebGL is unavailable.

/**
 * Draws a crisp directional muzzle-director chevron on the player's tactical ring
 * so the aircraft visually tracks 360-degree manual gun aiming.
 */
export function drawJetSlewChevron(ctx, playerX, playerY, ringRadius, aimState) {
  if (!ctx || !aimState || !aimState.active) return;
  const ang = aimState.angle;
  const tipR = ringRadius + 8;
  const baseR = ringRadius + 1.5;
  const spread = 0.22;

  const isDirectional = aimState.aimStyle === 'directional' || aimState.source === 'gamepad' || aimState.source === 'touchpad';
  const isLocked = Boolean(aimState.lockedTarget);
  const col = isLocked
    ? '#fde047'
    : (isDirectional ? '#22d3ee' : '#34d399');

  const tx = playerX + Math.cos(ang) * tipR;
  const ty = playerY + Math.sin(ang) * tipR;
  const lx = playerX + Math.cos(ang - spread) * baseR;
  const ly = playerY + Math.sin(ang - spread) * baseR;
  const rx = playerX + Math.cos(ang + spread) * baseR;
  const ry = playerY + Math.sin(ang + spread) * baseR;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(lx, ly);
  ctx.lineTo(rx, ry);
  ctx.closePath();
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.fillStyle = col;
  ctx.globalAlpha = isLocked ? 0.96 : 0.84;
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the micro ALT [KEY] callout below the pipper (mouse) or opposite-plane target (directional).
 */
export function drawPipperAltTag(ctx, aimState, W, H, time = 0, camX = null, camY = null) {
  if (!ctx || !aimState || !aimState.active) return;
  if (aimState.lockedTarget || !aimState.altMismatchTarget) return;

  const isDirectional = aimState.aimStyle === 'directional' || aimState.source === 'gamepad' || aimState.source === 'touchpad';
  const label = aimState.source === 'touchpad' ? 'SWAP ALT' : `ALT [${aimState.altHintLabel || 'E'}]`;
  let rawX = aimState.screenX;
  let rawY = aimState.screenY + 30;
  if (isDirectional && camX !== null && camY !== null) {
    const tgt = aimState.altMismatchTarget;
    rawX = W * 0.5 + (tgt.x - camX);
    rawY = H * 0.5 + (tgt.y - camY) + (tgt.r || 20) + 22;
  }
  const sx = Math.max(46, Math.min(W - 46, rawX));
  const sy = Math.max(24, Math.min(H - 18, rawY));
  const pulse = 0.78 + Math.sin(time * 12) * 0.22;

  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.font = '800 9px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tw = ctx.measureText(label).width;
  const bw = tw + 12;
  const bh = 16;

  ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.88)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(sx - bw * 0.5, sy - bh * 0.5, bw, bh, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde68a';
  ctx.fillText(label, sx, sy + 0.5);
  ctx.restore();
}

/**
 * Full Canvas 2D fallback renderer for the 1986 naval-aviation LCOS pipper (mouse)
 * or directional boresight vector (controller / mobile joypad) + lock brackets.
 */
export function drawFallbackPipper(ctx, aimState, playerScreenX, playerScreenY, camX, camY, W, H, time = 0, superActive = false) {
  if (!ctx || !aimState || !aimState.active) return;

  const isDirectional = aimState.aimStyle === 'directional' || aimState.source === 'gamepad' || aimState.source === 'touchpad';
  const sx = aimState.screenX;
  const sy = aimState.screenY;
  const isLocked = Boolean(aimState.lockedTarget && !superActive);
  const isAltMismatch = Boolean(!isLocked && aimState.altMismatchTarget && !superActive);

  const mainCol = superActive
    ? '#fbbf24'
    : (isLocked ? '#fde047' : (isAltMismatch ? '#f59e0b' : (isDirectional ? '#22d3ee' : '#34d399')));
  const baseAlpha = superActive ? 0.34 : 0.96;

  ctx.save();

  // 1. Subtle boresight sightline ray (always on directional mode, or when firing on mouse)
  if (!superActive && (isDirectional || aimState.firing)) {
    const ux = isDirectional ? Math.cos(aimState.angle) : ((sx - playerScreenX) / Math.max(1, Math.hypot(sx - playerScreenX, sy - playerScreenY)));
    const uy = isDirectional ? Math.sin(aimState.angle) : ((sy - playerScreenY) / Math.max(1, Math.hypot(sx - playerScreenX, sy - playerScreenY)));
    let endDist = isDirectional ? 260 : Math.max(0, Math.hypot(sx - playerScreenX, sy - playerScreenY) - 18);
    if (isDirectional && isLocked && aimState.lockedTarget) {
      const tx = W * 0.5 + (aimState.lockedTarget.x - camX);
      const ty = H * 0.5 + (aimState.lockedTarget.y - camY);
      endDist = Math.max(60, Math.min(Math.hypot(W, H), Math.hypot(tx - playerScreenX, ty - playerScreenY) - ((aimState.lockedTarget.r || 18) + 12)));
    }
    if (endDist > 48) {
      ctx.save();
      ctx.strokeStyle = mainCol;
      ctx.globalAlpha = aimState.firing ? 0.36 : (isDirectional ? 0.28 : 0.20);
      ctx.lineWidth = isDirectional ? 1.5 : 1.2;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.moveTo(playerScreenX + ux * 36, playerScreenY + uy * 36);
      ctx.lineTo(playerScreenX + ux * endDist, playerScreenY + uy * endDist);
      ctx.stroke();
      ctx.setLineDash([]);

      // Directional range chevron ticks along the firing vector
      if (isDirectional) {
        const px = -uy, py = ux;
        ctx.globalAlpha = aimState.firing ? 0.45 : 0.30;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        for (const tickD of [95, 175, 250]) {
          if (tickD > endDist - 10) break;
          const bx = playerScreenX + ux * tickD;
          const by = playerScreenY + uy * tickD;
          ctx.moveTo(bx - ux * 5 + px * 5, by - uy * 5 + py * 5);
          ctx.lineTo(bx, by);
          ctx.lineTo(bx - ux * 5 - px * 5, by - uy * 5 - py * 5);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 2. World-space lock bracket / altitude-mismatch bracket (projected to screen)
  const bracketTgt = isLocked ? aimState.lockedTarget : (isAltMismatch ? aimState.altMismatchTarget : null);
  if (bracketTgt && bracketTgt.hp > 0) {
    const tx = W * 0.5 + (bracketTgt.x - camX);
    const ty = H * 0.5 + (bracketTgt.y - camY);
    const br = (bracketTgt.r || 20) + 9 + Math.sin(time * 12) * 1.4;
    const corner = Math.max(6, Math.min(13, br * 0.36));

    const drawCorners = (strokeCol, width, alpha, dashed) => {
      ctx.save();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = width;
      ctx.globalAlpha = alpha;
      if (dashed) ctx.setLineDash([3, 3]);
      ctx.beginPath();
      // Top-left
      ctx.moveTo(tx - br, ty - br + corner); ctx.lineTo(tx - br, ty - br); ctx.lineTo(tx - br + corner, ty - br);
      // Top-right
      ctx.moveTo(tx + br - corner, ty - br); ctx.lineTo(tx + br, ty - br); ctx.lineTo(tx + br, ty - br + corner);
      // Bottom-right
      ctx.moveTo(tx + br, ty + br - corner); ctx.lineTo(tx + br, ty + br); ctx.lineTo(tx + br - corner, ty + br);
      // Bottom-left
      ctx.moveTo(tx - br + corner, ty + br); ctx.lineTo(tx - br, ty + br); ctx.lineTo(tx - br, ty + br - corner);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    };

    drawCorners('#020617', 4.2, 0.78, isAltMismatch);
    drawCorners(isLocked ? '#fde047' : '#f59e0b', 2.0, 0.94, isAltMismatch);
  }

  // Directional mode (Controller & Mobile Right D-Pad) intentionally skips the floating screen pipper!
  if (isDirectional) {
    ctx.restore();
    return;
  }

  // 3. Screen-space 1986 LCOS Pipper (Mouse only — dark halo first, crisp phosphor on top)
  const baseR = (isLocked ? 12.5 : 14.5) + (aimState.recoil || 0) * 6.5;
  const arcHalf = 0.44; // ~50 deg per arc

  const drawPipperStrokes = (col, width, alpha) => {
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.globalAlpha = alpha;

    // 4 segmented arcs
    for (let q = 0; q < 4; q++) {
      const mid = q * Math.PI * 0.5 + Math.PI * 0.25;
      ctx.beginPath();
      ctx.arc(sx, sy, baseR, mid - arcHalf, mid + arcHalf);
      ctx.stroke();
    }

    // 4 cardinal mil-ticks
    ctx.beginPath();
    for (let q = 0; q < 4; q++) {
      const a = q * Math.PI * 0.5;
      const ca = Math.cos(a), sa = Math.sin(a);
      ctx.moveTo(sx + ca * (baseR + 3), sy + sa * (baseR + 3));
      ctx.lineTo(sx + ca * (baseR + 8.5), sy + sa * (baseR + 8.5));
    }
    ctx.stroke();

    // Subtle range-unlocked wing chevrons
    const pulse = aimState.manualTransitionPulse || 0;
    const chevOff = baseR + 11.5 + pulse * 9;
    const chevAlpha = Math.min(1, alpha * (0.48 + pulse * 0.52));
    ctx.globalAlpha = chevAlpha;
    ctx.beginPath();
    ctx.moveTo(sx - chevOff - 4, sy - 3.5); ctx.lineTo(sx - chevOff, sy); ctx.lineTo(sx - chevOff - 4, sy + 3.5);
    ctx.moveTo(sx + chevOff + 4, sy - 3.5); ctx.lineTo(sx + chevOff, sy); ctx.lineTo(sx + chevOff + 4, sy + 3.5);
    ctx.stroke();
    ctx.restore();
  };

  drawPipperStrokes('#020617', 4.0, baseAlpha * 0.78);
  drawPipperStrokes(mainCol, 1.8, baseAlpha);

  // Center dot with dark halo
  ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.beginPath();
  ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = baseAlpha;
  ctx.beginPath();
  ctx.arc(sx, sy, 2.0, 0, Math.PI * 2);
  ctx.fill();

  // Hitmarker X flash
  if ((aimState.hitFlash || 0) > 0.02) {
    const hf = aimState.hitFlash;
    const hCol = aimState.hitWasCrit ? '#fb7185' : '#fde047';
    const r0 = 5.2;
    const r1 = 11.8 + (1 - hf) * 3.0;
    const drawHitX = (col, width, alpha) => {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (let q = 0; q < 4; q++) {
        const a = q * Math.PI * 0.5 + Math.PI * 0.25;
        const ca = Math.cos(a), sa = Math.sin(a);
        ctx.moveTo(sx + ca * r0, sy + sa * r0);
        ctx.lineTo(sx + ca * r1, sy + sa * r1);
      }
      ctx.stroke();
      ctx.restore();
    };
    drawHitX('#020617', 4.0, hf * 0.8);
    drawHitX(hCol, 2.0, hf);
  }

  ctx.restore();
}
