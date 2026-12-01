// ============================================================
// ARCADE SOFT ZONE BOUNDARY & "LOL NOPE" AUTOPILOT TURNBACK
// ============================================================
// Replaces the hard glass-wall clamp in Arcade mode with a Pit-style
// soft restricted-airspace perimeter:
// - Translucent crimson exterior haze + animated marching dashed ring
// - No hard position clamp: jet overshoots naturally into the soft margin
// - Flashes "LOL NOPE" and engages a crisp hidden autopilot high-G bank
//   back inbounds with a very short anti-edge-riding control lockout.

export const ARCADE_BOUNDARY_CFG = Object.freeze({
  minLockoutSec: 0.50,
  maxLockoutSec: 1.20,
  reentryMarginPx: 55,
  softOuterCushionPx: 320,
  turnBackRateRadPerSec: 6.2,
  turnBackSpeedMult: 1.06,
  lolNopeFlashSec: 1.25,
  flashCooldownSec: 1.65
});

function normAngleDiff(target, current) {
  let d = target - current;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function createArcadeBoundaryState() {
  return {
    autopilotActive: false,
    lockoutElapsed: 0,
    lolNopeTimer: 0,
    lolNopeDuration: ARCADE_BOUNDARY_CFG.lolNopeFlashSec,
    flashCooldown: 0,
    outsideDepth: 0,
    vignetteAlpha: 0,
    turnDir: 1,
    lockedZone: 1
  };
}

/**
 * Clamps a player's nautical-mile distance to the currently cleared AWACS ROE airspace
 * when evaluating threat zones, unlocks, and spawns, preventing natural soft-boundary
 * overshoot arcs (or boss throws) from prematurely triggering locked outer zones.
 */
export function clampDistNMToClearedAirspace(distNM, roeMaxPx, nmToPx = 140) {
  const safeDist = Math.max(0, Number(distNM) || 0);
  if (!Number.isFinite(roeMaxPx) || roeMaxPx <= 0) return safeDist;
  const safeScale = Math.max(1, Number(nmToPx) || 140);
  const capNM = Math.max(0, (roeMaxPx / safeScale) - 0.05);
  return Math.min(safeDist, capNM);
}

/**
 * Steps the Arcade soft boundary & hidden autopilot turnback.
 * Returns { overrideControl, triggered, x, y, heading, bank, moveMult, outsideDepth }.
 */
export function stepArcadeSoftBoundary(bState, {
  x = 0,
  y = 0,
  heading = -Math.PI / 2,
  bank = 0,
  maxPx = Infinity,
  maxZone = 1,
  baseSpeed = 255,
  bypassBoundary = false,
  dt = 1 / 60
} = {}) {
  const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0));
  if (bState.lolNopeTimer > 0) bState.lolNopeTimer = Math.max(0, bState.lolNopeTimer - safeDt);
  if (bState.flashCooldown > 0) bState.flashCooldown = Math.max(0, bState.flashCooldown - safeDt);

  if (bypassBoundary || !Number.isFinite(maxPx) || maxPx <= 0) {
    bState.autopilotActive = false;
    bState.lockoutElapsed = 0;
    bState.outsideDepth = 0;
    bState.vignetteAlpha = Math.max(0, bState.vignetteAlpha - safeDt * 4.5);
    return { overrideControl: false, triggered: false, x, y, heading, bank, moveMult: 0.72, outsideDepth: 0 };
  }

  const dist = Math.hypot(x, y);
  bState.outsideDepth = Math.max(0, dist - maxPx);
  bState.lockedZone = maxZone;

  let triggered = false;
  if (!bState.autopilotActive && dist > maxPx) {
    bState.autopilotActive = true;
    bState.lockoutElapsed = 0;
    const inwardAng = Math.atan2(-y, -x);
    const initDiff = normAngleDiff(inwardAng, heading);
    // Pick consistent turn direction (breaks exact 180-degree tie cleanly)
    bState.turnDir = Math.abs(initDiff) > Math.PI - 0.08 ? 1 : (initDiff >= 0 ? 1 : -1);
    if (bState.flashCooldown <= 0) {
      triggered = true;
      bState.lolNopeTimer = ARCADE_BOUNDARY_CFG.lolNopeFlashSec;
      bState.lolNopeDuration = ARCADE_BOUNDARY_CFG.lolNopeFlashSec;
      bState.flashCooldown = ARCADE_BOUNDARY_CFG.flashCooldownSec;
    }
  }

  const targetVig = (bState.outsideDepth > 0 || bState.autopilotActive) ? 1.0 : 0.0;
  const vigRate = targetVig > bState.vignetteAlpha ? 9.0 : 4.2;
  bState.vignetteAlpha += (targetVig - bState.vignetteAlpha) * Math.min(1, safeDt * vigRate);
  if (bState.vignetteAlpha < 0.004 && targetVig === 0) bState.vignetteAlpha = 0;

  if (!bState.autopilotActive) {
    return { overrideControl: false, triggered, x, y, heading, bank, moveMult: 0.72, outsideDepth: bState.outsideDepth };
  }

  bState.lockoutElapsed += safeDt;
  const inwardAng = Math.atan2(-y, -x);
  const diff = normAngleDiff(inwardAng, heading);
  const maxStep = ARCADE_BOUNDARY_CFG.turnBackRateRadPerSec * safeDt;

  let nextHeading = heading;
  if (Math.abs(diff) > Math.PI - 0.14) {
    // Keep turning decisively in the chosen roll direction when nearly dead-outward
    nextHeading = heading + bState.turnDir * maxStep;
  } else if (Math.abs(diff) <= maxStep) {
    nextHeading = inwardAng;
  } else {
    nextHeading = heading + Math.sign(diff) * maxStep;
  }

  const bankDir = Math.abs(diff) > Math.PI - 0.14 ? bState.turnDir : Math.sign(diff);
  const targetBank = Math.max(-1, Math.min(1, bankDir * Math.min(1, Math.abs(diff) * 1.45)));
  const nextBank = bank + (targetBank - bank) * Math.min(1, safeDt * 12);

  const turnSpeed = Math.max(160, Number(baseSpeed) || 255) * ARCADE_BOUNDARY_CFG.turnBackSpeedMult;
  let nextX = x + Math.cos(nextHeading) * turnSpeed * safeDt;
  let nextY = y + Math.sin(nextHeading) * turnSpeed * safeDt;

  // Far soft outer cushion ONLY for extreme Mach 2+ overshoots (never a hard wall at maxPx)
  let nextDist = Math.hypot(nextX, nextY);
  const hardOuterLimit = maxPx + ARCADE_BOUNDARY_CFG.softOuterCushionPx;
  if (nextDist > hardOuterLimit) {
    const excess = nextDist - hardOuterLimit;
    const easedDist = hardOuterLimit + excess * Math.exp(-safeDt * 10);
    const scale = easedDist / Math.max(1, nextDist);
    nextX *= scale;
    nextY *= scale;
    nextDist = easedDist;
  }

  bState.outsideDepth = Math.max(0, nextDist - maxPx);

  const postDiff = Math.abs(normAngleDiff(Math.atan2(-nextY, -nextX), nextHeading));
  const backInside = nextDist <= (maxPx - ARCADE_BOUNDARY_CFG.reentryMarginPx);
  const pointedInward = postDiff < 0.78;
  const shouldRelease =
    (bState.lockoutElapsed >= ARCADE_BOUNDARY_CFG.minLockoutSec && backInside && pointedInward) ||
    (bState.lockoutElapsed >= ARCADE_BOUNDARY_CFG.maxLockoutSec && nextDist <= maxPx) ||
    (bState.lockoutElapsed >= ARCADE_BOUNDARY_CFG.maxLockoutSec + 0.55);

  if (shouldRelease) {
    bState.autopilotActive = false;
    bState.lockoutElapsed = 0;
  }

  return {
    overrideControl: true,
    triggered,
    x: nextX,
    y: nextY,
    heading: nextHeading,
    bank: nextBank,
    moveMult: 0.78,
    outsideDepth: bState.outsideDepth
  };
}

/**
 * World-space Pit-style soft restricted-airspace perimeter:
 * - Translucent crimson exterior haze (evenodd ring cutout)
 * - Soft feathered inner glow along the perimeter
 * - Animated marching crimson dashed border + subtle curved zone label
 */
export function drawArcadeSoftBoundaryWorld(ctx, {
  camX = 0,
  camY = 0,
  viewW = 1280,
  viewH = 720,
  maxPx = Infinity,
  maxZone = 1,
  time = 0,
  isOutside = false,
  fillOutlinedText = null
} = {}) {
  if (!ctx || !Number.isFinite(maxPx) || maxPx <= 0) return;
  const camDist = Math.hypot(camX, camY);
  const viewDiag = Math.hypot(viewW, viewH) * 0.78 + 120;
  if (camDist + viewDiag < maxPx) return;

  ctx.save();

  // Pit-style soft crimson exterior haze outside cleared airspace
  const hazeAlpha = isOutside
    ? (0.24 + 0.06 * Math.sin(time * 9))
    : (0.17 + 0.03 * Math.sin(time * 3.5));
  ctx.fillStyle = `rgba(159, 18, 57, ${hazeAlpha.toFixed(3)})`;
  ctx.beginPath();
  ctx.rect(camX - viewW * 1.4, camY - viewH * 1.4, viewW * 2.8, viewH * 2.8);
  ctx.arc(0, 0, maxPx, 0, Math.PI * 2, true);
  ctx.fill('evenodd');

  // Soft feathered inner glow band so the edge reads as airspace, not a hard brick wall
  ctx.strokeStyle = `rgba(244, 63, 94, ${(isOutside ? 0.24 : 0.14).toFixed(3)})`;
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.arc(0, 0, maxPx + 10, 0, Math.PI * 2);
  ctx.stroke();

  // Animated marching dashed perimeter (matching The Pit's storm edge!)
  ctx.strokeStyle = isOutside ? '#fda4af' : '#fb7185';
  ctx.lineWidth = 4;
  ctx.setLineDash([20, 12]);
  ctx.lineDashOffset = -time * 48;
  ctx.beginPath();
  ctx.arc(0, 0, maxPx, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Clean curved perimeter label nestled inside the cleared airspace
  if (Math.abs(camDist - maxPx) <= viewDiag) {
    const lblAng = Math.atan2(camY, camX);
    const lx = Math.cos(lblAng) * (maxPx - 28);
    const ly = Math.sin(lblAng) * (maxPx - 28);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(lblAng + Math.PI * 0.5);
    ctx.font = '900 11px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    const label = `RESTRICTED AIRSPACE • CLEAR ZONE ${maxZone} BOSSES TO ADVANCE`;
    if (typeof fillOutlinedText === 'function') {
      fillOutlinedText(label, 0, 0, '#fda4af', '#000', 3.0);
    } else {
      ctx.fillStyle = '#fda4af';
      ctx.fillText(label, 0, 0);
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Screen-space Pit-style pulsing crimson edge vignette + punchy "LOL NOPE" arcade flash
 * whenever the player flies past the soft boundary and autopilot banks them back inbounds.
 */
export function drawArcadeSoftBoundaryOverlay(ctx, W, H, bState, time = 0) {
  if (!ctx || !bState) return;

  // 1. Pulsing crimson edge vignette while outside or banking back
  if (bState.vignetteAlpha > 0.01) {
    const pulse = (0.20 + 0.13 * Math.sin(time * 11)) * bState.vignetteAlpha;
    ctx.save();
    const vig = ctx.createRadialGradient(
      W * 0.5, H * 0.5, Math.min(W, H) * 0.28,
      W * 0.5, H * 0.5, Math.max(W, H) * 0.70
    );
    vig.addColorStop(0, 'rgba(244, 63, 94, 0)');
    vig.addColorStop(1, `rgba(225, 29, 72, ${pulse.toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // 2. Bold, punchy "LOL NOPE" arcade flash stamp
  if (bState.lolNopeTimer > 0.01) {
    const dur = Math.max(0.1, bState.lolNopeDuration || ARCADE_BOUNDARY_CFG.lolNopeFlashSec);
    const elapsed = dur - bState.lolNopeTimer;
    const fadeIn = Math.min(1, elapsed / 0.09);
    const fadeOut = Math.min(1, bState.lolNopeTimer / 0.28);
    const alpha = Math.max(0, Math.min(1, fadeIn * fadeOut));
    // Crisp pop-in overshoot bounce (0.78 -> 1.12 -> 1.0)
    const popScale = elapsed < 0.14
      ? (0.78 + 0.34 * Math.sin((elapsed / 0.14) * Math.PI * 0.5))
      : (1.0 + 0.12 * Math.exp(-(elapsed - 0.14) * 14));
    const strobeOn = Math.sin(time * 28) > -0.35;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W * 0.5, Math.max(132, H * 0.23));
    ctx.scale(popScale, popScale);
    ctx.rotate(-0.035);

    // Sleek cockpit warning pill behind "LOL NOPE"
    const pw = 296;
    const ph = 74;
    ctx.fillStyle = strobeOn ? 'rgba(136, 19, 55, 0.90)' : 'rgba(15, 23, 42, 0.90)';
    ctx.strokeStyle = strobeOn ? '#fde047' : '#fb7185';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-pw * 0.5, -ph * 0.5, pw, ph, 12);
    ctx.fill();
    ctx.stroke();

    // Main headline: LOL NOPE
    ctx.font = '900 34px "Black Ops One", Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#090d1a';
    ctx.strokeText('LOL NOPE', 0, -7);
    ctx.fillStyle = strobeOn ? '#fef08a' : '#fda4af';
    ctx.fillText('LOL NOPE', 0, -7);

    // Crisp sub-caption telling pilot why autopilot banked them inbounds
    ctx.font = '900 9.5px Orbitron, sans-serif';
    ctx.fillStyle = '#fecdd3';
    ctx.fillText(`AUTOPILOT RTB • CLEAR ZONE ${bState.lockedZone || 1} BOSSES`, 0, 21);

    ctx.restore();
  }
}
