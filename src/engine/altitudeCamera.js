// ============================================================
// DYNAMIC ALTITUDE CAMERA FOLLOW, SPEED BREATHING & CLOUD PUNCH VFX
// ============================================================
// Lets the camera swoop down with the jet from Angels 20 to Hard Deck,
// zooming in cleanly so ocean swells, carriers, and surface ships rush up
// closer, while zooming out subtly on Afterburner / Mach 2+ Super State.

export const ALTITUDE_CAMERA_CFG = Object.freeze({
  hardDeckZoomDesktop: 1.22,
  hardDeckZoomMobile: 1.14,
  angelsZoom: 1.0,
  afterburnerZoomMultAngels: 0.94,
  afterburnerZoomMultDeck: 0.965,
  superZoomMult: 0.89,
  angelsSpeedMult: 1.10,
  hardDeckSpeedMult: 0.92,
  camAltLerpRate: 5.4,
  zoomLerpRate: 5.0,
  cloudPunchDecayRate: 4.2
});

export function createAltitudeCameraState(initialPlane = 1) {
  const alt = initialPlane === 0 ? 0 : 1;
  return {
    camAlt: alt,
    prevCamAlt: alt,
    zoomMult: alt === 0 ? ALTITUDE_CAMERA_CFG.hardDeckZoomDesktop : ALTITUDE_CAMERA_CFG.angelsZoom,
    cloudPunchAlpha: 0,
    cloudPunchDir: 0
  };
}

/**
 * Computes the desired dynamic zoom multiplier on top of baseCamZoom.
 */
export function computeTargetCameraZoomMult({
  camAlt = 1,
  abActive = false,
  superActive = false,
  isMobile = false
} = {}) {
  if (superActive) return ALTITUDE_CAMERA_CFG.superZoomMult;
  const clampedAlt = Math.max(0, Math.min(1, Number(camAlt) || 0));
  const deckZoom = isMobile ? ALTITUDE_CAMERA_CFG.hardDeckZoomMobile : ALTITUDE_CAMERA_CFG.hardDeckZoomDesktop;
  const baseAltZoom = deckZoom + (ALTITUDE_CAMERA_CFG.angelsZoom - deckZoom) * clampedAlt;

  if (!abActive) return baseAltZoom;
  const abMult = ALTITUDE_CAMERA_CFG.afterburnerZoomMultDeck
    + (ALTITUDE_CAMERA_CFG.afterburnerZoomMultAngels - ALTITUDE_CAMERA_CFG.afterburnerZoomMultDeck) * clampedAlt;
  return baseAltZoom * abMult;
}

/**
 * Advances smooth altitude camera follow, dynamic speed zoom, and cloud-punch veil.
 */
export function stepAltitudeCameraState(camState, dt, {
  targetPlane = 1,
  abActive = false,
  superActive = false,
  isMobile = false,
  isPlaying = true
} = {}) {
  const safeDt = Math.max(0, Math.min(0.1, Number(dt) || 0));
  const desiredAlt = (!isPlaying || superActive) ? 1 : (targetPlane === 0 ? 0 : 1);

  camState.prevCamAlt = camState.camAlt;
  const altAlpha = 1 - Math.exp(-ALTITUDE_CAMERA_CFG.camAltLerpRate * safeDt);
  camState.camAlt += (desiredAlt - camState.camAlt) * altAlpha;
  if (Math.abs(desiredAlt - camState.camAlt) < 0.001) camState.camAlt = desiredAlt;

  // Detect camera crossing the cloud ceiling midpoint (0.5) to trigger soft cloud-punch rush!
  if (isPlaying && !superActive) {
    const crossedDown = camState.prevCamAlt >= 0.5 && camState.camAlt < 0.5;
    const crossedUp = camState.prevCamAlt <= 0.5 && camState.camAlt > 0.5;
    if (crossedDown || crossedUp) {
      camState.cloudPunchAlpha = 1.0;
      camState.cloudPunchDir = crossedDown ? -1 : 1;
    }
  }

  if (camState.cloudPunchAlpha > 0) {
    camState.cloudPunchAlpha = Math.max(0, camState.cloudPunchAlpha - safeDt * ALTITUDE_CAMERA_CFG.cloudPunchDecayRate);
  }

  const targetZoom = isPlaying
    ? computeTargetCameraZoomMult({ camAlt: camState.camAlt, abActive, superActive, isMobile })
    : 1.0;

  const zoomAlpha = 1 - Math.exp(-ALTITUDE_CAMERA_CFG.zoomLerpRate * safeDt);
  camState.zoomMult += (targetZoom - camState.zoomMult) * zoomAlpha;
  if (Math.abs(targetZoom - camState.zoomMult) < 0.0005) camState.zoomMult = targetZoom;

  return camState;
}

/**
 * Proportional jet sprite scale that pairs cleanly with the diving camera:
 * - Softens the old Hard Deck shrink so the jet stays heroic & natural next to ships
 * - Adds a brief lead/lag depth kick during transitions as the jet dives ahead of the camera
 */
export function computePlayerAltitudeScale(visualPlane = 1, camAlt = 1, superActive = false) {
  if (superActive) return 1.14;
  const vp = Math.max(0, Math.min(1, Number(visualPlane) || 0));
  const ca = Math.max(0, Math.min(1, Number(camAlt) || 0));
  const steadyScale = 0.94 + vp * 0.14; // 0.94 on Hard Deck (x1.22 cam = 1.15 screen), 1.08 on Angels 20
  const depthLead = (vp - ca) * 0.18;   // Brief dip when diving ahead of camera, brief surge when climbing
  return Math.max(0.76, Math.min(1.26, steadyScale + depthLead));
}

/**
 * Dual-feel arcade airspeed tuning:
 * - Angels 20: faster high-altitude air superiority
 * - Hard Deck: slightly slower world speed for tight precision that still feels brisk up close
 */
export function getAltitudeSpeedMultiplier(plane = 1, superActive = false) {
  if (superActive) return 1.0;
  return plane === 0 ? ALTITUDE_CAMERA_CFG.hardDeckSpeedMult : ALTITUDE_CAMERA_CFG.angelsSpeedMult;
}

/**
 * Renders a brief, tactile cloud-wisp rush veil across the cockpit lens
 * at the exact moment the camera punches through the mid-altitude cloud deck.
 */
export function drawCloudPunchVeil(ctx, w, h, alpha, dir = -1, time = 0, isNightOps = false) {
  if (!alpha || alpha <= 0.01) return;
  const a = Math.max(0, Math.min(1, alpha));
  const ease = a * a * (3 - 2 * a); // smoothstep fade
  const cx = w * 0.5;
  const cy = h * 0.5;
  const maxR = Math.hypot(cx, cy);

  ctx.save();
  // Soft atmospheric mist vignette (cool silver-blue at night, crisp sunlit cloud white by day)
  const veil = ctx.createRadialGradient(cx, cy, maxR * 0.12, cx, cy, maxR);
  const rgb = isNightOps ? '148, 175, 215' : '241, 248, 255';
  veil.addColorStop(0, `rgba(${rgb}, ${(ease * 0.14).toFixed(3)})`);
  veil.addColorStop(0.55, `rgba(${rgb}, ${(ease * 0.28).toFixed(3)})`);
  veil.addColorStop(1, `rgba(${rgb}, ${(ease * 0.52).toFixed(3)})`);
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, w, h);

  // Subtle radial wind/cloud rush streaks radiating around the outer rim
  const streakCount = 16;
  const spread = (1 - a) * (dir < 0 ? 110 : -70);
  ctx.strokeStyle = `rgba(${rgb}, ${(ease * 0.34).toFixed(3)})`;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < streakCount; i++) {
    const ang = (i / streakCount) * Math.PI * 2 + Math.sin(time * 2 + i) * 0.04;
    const r0 = Math.max(maxR * 0.32, maxR * 0.44 + spread);
    const r1 = r0 + 68 + (i % 3) * 26;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.stroke();
  }
  ctx.restore();
}
