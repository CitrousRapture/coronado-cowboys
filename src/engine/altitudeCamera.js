// ============================================================
// DYNAMIC ALTITUDE CAMERA FOLLOW, SPEED BREATHING & CLOUD PUNCH VFX
// ============================================================
// Exaggerated, cinema-grade arcade altitude feel:
// - Camera swoops down with the jet into Hard Deck (1.40x desktop / 1.25x mobile)
//   and pulls wide on Angels 20 (0.93x), with extra zoom-out on Afterburner & Mach 2+
// - Heroic close-up player jet scale on Hard Deck (1.14x) vs sleek agile Angels 20 (0.98x)
// - Seamless cloud-ceiling crossfade, radial cloud parting & layered cumulus punch veil

export const ALTITUDE_CAMERA_CFG = Object.freeze({
  hardDeckZoomDesktop: 1.40,
  hardDeckZoomMobile: 1.25,
  angelsZoom: 0.93,
  afterburnerZoomMultAngels: 0.91,
  afterburnerZoomMultDeck: 0.95,
  superZoomMult: 0.80,
  angelsSpeedMult: 1.14,
  hardDeckSpeedMult: 0.88,
  camAltLerpRate: 4.1,
  zoomLerpRate: 3.9,
  cloudPunchDecayRate: 2.6
});

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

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

  // Trigger rich volumetric cloud-punch rush whenever the camera punches through the 0.5 cloud ceiling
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
 * Bold arcade hero jet scaling paired with the diving camera:
 * - On Hard Deck (vp=0): 1.14x world scale so your F-14A looms bold & detailed right over the waves!
 * - On Angels 20 (vp=1): 0.98x sleek, agile high-altitude profile
 * - Dive-lead depth kick: briefly dips as the jet plunges ahead of the swooping camera, then swells up big!
 */
export function computePlayerAltitudeScale(visualPlane = 1, camAlt = 1, superActive = false) {
  if (superActive) return 1.06;
  const vp = Math.max(0, Math.min(1, Number(visualPlane) || 0));
  const ca = Math.max(0, Math.min(1, Number(camAlt) || 0));
  const steadyScale = 1.14 - vp * 0.16; // 1.14 on Hard Deck, 0.98 on Angels 20
  const depthLead = (vp - ca) * 0.22;   // Brief plunge dip diving down; crisp surge climbing up
  return Math.max(0.84, Math.min(1.32, steadyScale + depthLead));
}

/**
 * Dual-feel arcade airspeed tuning:
 * - Angels 20: faster high-altitude air superiority (1.14x)
 * - Hard Deck: tighter world speed (0.88x) that feels thrillingly fast at 1.40x close-up zoom
 */
export function getAltitudeSpeedMultiplier(plane = 1, superActive = false) {
  if (superActive) return 1.0;
  return plane === 0 ? ALTITUDE_CAMERA_CFG.hardDeckSpeedMult : ALTITUDE_CAMERA_CFG.angelsSpeedMult;
}

/**
 * Computes seamless volumetric cloud deck transition metrics (zero hard snap at 0.5):
 * - Smooth sunlit-top <-> cool-underbelly crossfade weights across [0.26, 0.74]
 * - Perspective swell & radial parting boost peaking right at the 0.5 cloud ceiling
 */
export function computeCloudLayerMetrics(altBlend = 1, isSuper = false, isNightOps = false) {
  if (isSuper) {
    return {
      topWeight: 1,
      underWeight: 0,
      passThroughBoost: 0,
      cScale: 0.94,
      radialPartScale: 1.0,
      parFactor: 0.03,
      cloudAlpha: 0.78,
      shadowAlpha: isNightOps ? 0.14 : 0.26
    };
  }
  const ab = Math.max(0, Math.min(1, Number(altBlend) || 0));
  const passThroughBoost = Math.exp(-Math.pow((ab - 0.5) / 0.21, 2));
  const topWeight = smoothstep(0.26, 0.74, ab);
  const underWeight = 1 - topWeight;
  const baseScale = 1.36 - ab * 0.42; // 1.36 looming overhead on Hard Deck, 0.94 crisp below on Angels 20
  const cScale = baseScale * (1 + passThroughBoost * 0.48);
  const radialPartScale = 1 + passThroughBoost * 0.30;
  const parFactor = 0.03 + (1 - ab) * 0.075;
  const baseAlpha = isNightOps ? (0.12 + ab * 0.10) : (0.44 + ab * 0.38);
  const cloudAlpha = Math.min(0.92, baseAlpha + passThroughBoost * (isNightOps ? 0.12 : 0.18));
  const shadowAlpha = (isNightOps ? 0.14 : 0.26) * smoothstep(0.32, 0.80, ab);

  return {
    topWeight,
    underWeight,
    passThroughBoost,
    cScale,
    radialPartScale,
    parFactor,
    cloudAlpha,
    shadowAlpha
  };
}

/**
 * Renders subtle altitude atmospheric grading around the viewport edges:
 * cool ocean-mist depth on Hard Deck vs bright open-sky crispness on Angels 20.
 */
export function drawAltitudeAtmosphereGrade(ctx, w, h, camAlt = 1, superActive = false, isNightOps = false) {
  if (superActive) return;
  const deckWeight = Math.max(0, Math.min(1, 1 - (Number(camAlt) || 0)));
  if (deckWeight <= 0.02) return;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const maxR = Math.hypot(cx, cy);
  ctx.save();
  const vig = ctx.createRadialGradient(cx, cy, maxR * 0.42, cx, cy, maxR);
  const rimCol = isNightOps ? '8, 19, 40' : '12, 52, 92';
  vig.addColorStop(0, `rgba(${rimCol}, 0)`);
  vig.addColorStop(1, `rgba(${rimCol}, ${(deckWeight * (isNightOps ? 0.26 : 0.20)).toFixed(3)})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/**
 * Renders layered volumetric cumulus billows + radial Mach streaks rushing across the
 * cockpit lens as the camera punches through the cloud ceiling.
 */
export function drawCloudPunchVeil(ctx, w, h, alpha, dir = -1, time = 0, isNightOps = false) {
  if (!alpha || alpha <= 0.01) return;
  const a = Math.max(0, Math.min(1, alpha));
  const ease = a * a * (3 - 2 * a);
  const progress = 1 - a; // 0 at impact -> 1 as cloud clears
  const cx = w * 0.5;
  const cy = h * 0.5;
  const maxR = Math.hypot(cx, cy);

  // Climbing into Angels 20 breaks into warm sunlit ivory; diving to Hard Deck plunges through cool sea-mist silver
  const rgbCore = isNightOps
    ? '148, 175, 215'
    : (dir > 0 ? '255, 250, 236' : '226, 240, 255');
  const rgbRim = isNightOps
    ? '100, 128, 176'
    : (dir > 0 ? '253, 236, 196' : '192, 220, 248');

  ctx.save();

  // 1. Soft full-screen cloud-deck mist flash
  const veil = ctx.createRadialGradient(cx, cy, maxR * 0.06, cx, cy, maxR);
  veil.addColorStop(0, `rgba(${rgbCore}, ${(ease * 0.24).toFixed(3)})`);
  veil.addColorStop(0.52, `rgba(${rgbCore}, ${(ease * 0.42).toFixed(3)})`);
  veil.addColorStop(1, `rgba(${rgbRim}, ${(ease * 0.68).toFixed(3)})`);
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, w, h);

  // 2. 14 layered volumetric cumulus billows rushing radially past the viewport corners
  const puffCount = 14;
  for (let i = 0; i < puffCount; i++) {
    const ang = (i / puffCount) * Math.PI * 2 + (i % 2 === 0 ? 0.11 : -0.09);
    const seed = ((i * 73) % 17) / 17;
    const baseDist = maxR * (0.28 + seed * 0.34);
    const travel = dir < 0 ? (progress * maxR * 0.52) : (-progress * maxR * 0.26);
    const dist = Math.max(maxR * 0.16, baseDist + travel);
    const px = cx + Math.cos(ang) * dist;
    const py = cy + Math.sin(ang) * dist;
    const puffR = (95 + seed * 115) * (0.85 + progress * (dir < 0 ? 0.55 : -0.18));

    const pGrad = ctx.createRadialGradient(px, py, puffR * 0.08, px, py, puffR);
    pGrad.addColorStop(0, `rgba(${rgbCore}, ${(ease * 0.46).toFixed(3)})`);
    pGrad.addColorStop(0.55, `rgba(${rgbRim}, ${(ease * 0.24).toFixed(3)})`);
    pGrad.addColorStop(1, `rgba(${rgbRim}, 0)`);
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(px, py, puffR, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. 24 crisp radial Mach wind/vapor streaks framing the plunge
  const streakCount = 24;
  const spread = progress * (dir < 0 ? 170 : -110);
  ctx.strokeStyle = `rgba(${rgbCore}, ${(ease * 0.48).toFixed(3)})`;
  ctx.lineCap = 'round';
  for (let i = 0; i < streakCount; i++) {
    const ang = (i / streakCount) * Math.PI * 2 + Math.sin(time * 2.5 + i) * 0.03;
    ctx.lineWidth = (i % 3 === 0) ? 3.0 : 1.8;
    const r0 = Math.max(maxR * 0.24, maxR * 0.38 + spread + (i % 4) * 18);
    const r1 = r0 + 84 + (i % 3) * 34;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.stroke();
  }

  ctx.restore();
}
