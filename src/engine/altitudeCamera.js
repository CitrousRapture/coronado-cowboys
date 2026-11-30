// ============================================================
// DYNAMIC ALTITUDE CAMERA FOLLOW, FLIGHT DECK ZOOM & CLOUD PUNCH VFX
// ============================================================
// Exaggerated, cinema-grade arcade altitude & carrier deck camera:
// - Flight Deck Zoom (1.92x desktop / 1.60x mobile) on Catapult 1 & Final Approach
// - Hard Deck Zoom (1.40x desktop / 1.25x mobile) with bold 1.14x hero jet scale
// - Angels 20 Wide View (0.93x) pulling wider on Afterburner & Mach 2+ Super State
// - Seamless volumetric cloud-ceiling crossfade, radial cloud parting & cumulus punch veil

export const ALTITUDE_CAMERA_CFG = Object.freeze({
  flightDeckZoomDesktop: 1.92,
  flightDeckZoomMobile: 1.60,
  catRpmTensionZoomBonus: 0.08,
  hardDeckZoomDesktop: 1.40,
  hardDeckZoomMobile: 1.25,
  angelsZoom: 0.93,
  // Continuous speed-up camera pull-up multipliers (applies to Afterburner, Overdrive, Overcharge, Phase Dash, Cat Boost!)
  speedPullZoomMultDeckDesktop: 0.78,
  speedPullZoomMultDeckMobile: 0.82,
  speedPullZoomMultAngels: 0.87,
  afterburnerZoomMultAngels: 0.87,
  afterburnerZoomMultDeck: 0.78,
  superZoomMult: 0.78,
  angelsSpeedMult: 1.14,
  hardDeckSpeedMult: 0.88,
  finalApproachStartPx: 390,
  finalApproachFullPx: 145,
  catClimbDelaySec: 0.46,
  camAltLerpRate: 4.1,
  deckWeightLerpRate: 4.6,
  zoomLerpRate: 4.2,
  cloudPunchDecayRate: 2.6
});

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function createAltitudeCameraState(initialPlane = 1, { onDeck = false, isMobile = false } = {}) {
  const alt = onDeck ? 0 : (initialPlane === 0 ? 0 : 1);
  const deckW = onDeck ? 1 : 0;
  const startZoom = onDeck
    ? (isMobile ? ALTITUDE_CAMERA_CFG.flightDeckZoomMobile : ALTITUDE_CAMERA_CFG.flightDeckZoomDesktop)
    : (alt === 0
        ? (isMobile ? ALTITUDE_CAMERA_CFG.hardDeckZoomMobile : ALTITUDE_CAMERA_CFG.hardDeckZoomDesktop)
        : ALTITUDE_CAMERA_CFG.angelsZoom);
  return {
    camAlt: alt,
    prevCamAlt: alt,
    deckWeight: deckW,
    zoomMult: startZoom,
    cloudPunchAlpha: 0,
    cloudPunchDir: 0,
    verticalKickPx: 0
  };
}

/**
 * Computes how deeply the camera should engage tight Flight Deck Zoom [0..1]:
 * - 1.0 during 'preflight' and 'catshot' on Catapult 1
 * - Smoothly eases down from 1.0 during the bow sprint right after catapult launch
 * - Smoothly ramps 0 -> 1 during Final Approach onto the angled carrier deck for landing
 * - Always 0 during Boss Lockout, Tower Buzz, or Afterburner go-arounds/bolters
 */
export function computeFlightDeckProximity({
  mode = 'playing',
  canLand = false,
  distPx = Infinity,
  trapGrace = 0,
  allBossesCleared = false,
  bossLockout = false,
  abActive = false,
  catClimbTimer = 0
} = {}) {
  if (mode === 'preflight' || mode === 'catshot') return 1.0;
  if (mode !== 'playing') return 0.0;
  if (catClimbTimer > 0) {
    const frac = Math.max(0, Math.min(1, catClimbTimer / Math.max(0.01, ALTITUDE_CAMERA_CFG.catClimbDelaySec)));
    return 0.35 + frac * 0.65;
  }
  if (!canLand || trapGrace > 0 || allBossesCleared || bossLockout || abActive) return 0.0;
  if (distPx >= ALTITUDE_CAMERA_CFG.finalApproachStartPx) return 0.0;
  return 1 - smoothstep(ALTITUDE_CAMERA_CFG.finalApproachFullPx, ALTITUDE_CAMERA_CFG.finalApproachStartPx, distPx);
}

/**
 * Computes the desired dynamic zoom multiplier on top of baseCamZoom.
 * Pulls camera UP/OUT on ANY speed-up action (Afterburner, Overdrive, Overcharge,
 * Relic Phase Dash, Cat Boost), even at Hard Deck level, for smooth high-speed maneuvering.
 */
export function computeTargetCameraZoomMult({
  camAlt = 1,
  deckWeight = 0,
  catRpm = 0,
  abActive = false,
  speedBoostMult = 1.0,
  superActive = false,
  isMobile = false
} = {}) {
  if (superActive) return ALTITUDE_CAMERA_CFG.superZoomMult;
  const clampedAlt = Math.max(0, Math.min(1, Number(camAlt) || 0));
  const clampedDeck = Math.max(0, Math.min(1, Number(deckWeight) || 0));
  const deckZoom = isMobile ? ALTITUDE_CAMERA_CFG.hardDeckZoomMobile : ALTITUDE_CAMERA_CFG.hardDeckZoomDesktop;
  const flightDeckZoom = isMobile ? ALTITUDE_CAMERA_CFG.flightDeckZoomMobile : ALTITUDE_CAMERA_CFG.flightDeckZoomDesktop;

  const baseAltZoom = deckZoom + (ALTITUDE_CAMERA_CFG.angelsZoom - deckZoom) * clampedAlt;
  const withDeckZoom = baseAltZoom + (flightDeckZoom - baseAltZoom) * clampedDeck;
  const rpmTension = clampedDeck > 0.9 ? Math.max(0, Math.min(1, Number(catRpm) || 0)) * ALTITUDE_CAMERA_CFG.catRpmTensionZoomBonus : 0;

  // Compute continuous speed-up pull-up factor [0..1] across Afterburner + all temporary speed buffs
  const effectiveBoost = Math.max(abActive ? 1.85 : 1.0, Number(speedBoostMult) || 1.0);
  const speedPullT = Math.max(0, Math.min(1, (effectiveBoost - 1.05) / 0.80));
  if (speedPullT <= 0.001 || clampedDeck > 0.85) return withDeckZoom + rpmTension;

  const maxPullDeck = isMobile ? ALTITUDE_CAMERA_CFG.speedPullZoomMultDeckMobile : ALTITUDE_CAMERA_CFG.speedPullZoomMultDeckDesktop;
  const maxPullMult = maxPullDeck + (ALTITUDE_CAMERA_CFG.speedPullZoomMultAngels - maxPullDeck) * clampedAlt;
  // Attenuate slightly if still coming off the carrier bow so deck launch stays smooth
  const pullBlend = speedPullT * (1 - clampedDeck * 0.65);
  const speedZoomMult = 1.0 + (maxPullMult - 1.0) * pullBlend;
  return (withDeckZoom + rpmTension) * speedZoomMult;
}

/**
 * Advances smooth altitude camera follow, Flight Deck close-up zoom,
 * continuous speed-up pullback, and volumetric cloud-punch veil.
 */
export function stepAltitudeCameraState(camState, dt, {
  targetPlane = 1,
  deckWeightTarget = 0,
  catRpm = 0,
  abActive = false,
  speedBoostMult = 1.0,
  superActive = false,
  isMobile = false,
  isFlightActive = true
} = {}) {
  const safeDt = Math.max(0, Math.min(0.1, Number(dt) || 0));
  const dwTarget = isFlightActive && !superActive ? Math.max(0, Math.min(1, Number(deckWeightTarget) || 0)) : 0;
  const dwAlpha = 1 - Math.exp(-ALTITUDE_CAMERA_CFG.deckWeightLerpRate * safeDt);
  camState.deckWeight = (camState.deckWeight || 0) + (dwTarget - (camState.deckWeight || 0)) * dwAlpha;
  if (Math.abs(dwTarget - camState.deckWeight) < 0.001) camState.deckWeight = dwTarget;

  // Whenever on deck or descending on final approach, pull camera altitude cleanly down to Hard Deck (0)
  const desiredAlt = (!isFlightActive || superActive)
    ? 1
    : (dwTarget > 0.25 ? 0 : (targetPlane === 0 ? 0 : 1));

  camState.prevCamAlt = camState.camAlt;
  const altAlpha = 1 - Math.exp(-ALTITUDE_CAMERA_CFG.camAltLerpRate * safeDt);
  camState.camAlt += (desiredAlt - camState.camAlt) * altAlpha;
  if (Math.abs(desiredAlt - camState.camAlt) < 0.001) camState.camAlt = desiredAlt;

  // Trigger directional cloud-punch shader & camera vertical lift/drop kick when crossing the 0.5 cloud ceiling
  if (isFlightActive && !superActive) {
    const crossedDown = camState.prevCamAlt >= 0.5 && camState.camAlt < 0.5;
    const crossedUp = camState.prevCamAlt <= 0.5 && camState.camAlt > 0.5;
    if (crossedDown || crossedUp) {
      camState.cloudPunchAlpha = 1.0;
      camState.cloudPunchDir = crossedDown ? -1 : 1;
      camState.verticalKickPx = crossedDown ? 15 : -15;
    }
  }

  if (camState.cloudPunchAlpha > 0) {
    camState.cloudPunchAlpha = Math.max(0, camState.cloudPunchAlpha - safeDt * ALTITUDE_CAMERA_CFG.cloudPunchDecayRate);
  }
  if (camState.verticalKickPx) {
    camState.verticalKickPx *= Math.exp(-8.5 * safeDt);
    if (Math.abs(camState.verticalKickPx) < 0.15) camState.verticalKickPx = 0;
  }

  const targetZoom = isFlightActive
    ? computeTargetCameraZoomMult({
        camAlt: camState.camAlt,
        deckWeight: camState.deckWeight,
        catRpm,
        abActive,
        speedBoostMult,
        superActive,
        isMobile
      })
    : 1.0;

  const zoomAlpha = 1 - Math.exp(-ALTITUDE_CAMERA_CFG.zoomLerpRate * safeDt);
  camState.zoomMult += (targetZoom - camState.zoomMult) * zoomAlpha;
  if (Math.abs(targetZoom - camState.zoomMult) < 0.0005) camState.zoomMult = targetZoom;

  return camState;
}

/**
 * Bold arcade hero jet scaling paired with the diving & flight-deck camera:
 * - On Flight Deck (deckWeight=1): 1.04x world scale (massive & razor-crisp at 1.92x zoom)
 * - On Hard Deck (vp=0): 1.14x world scale so your F-14A looms bold & detailed over the waves
 * - On Angels 20 (vp=1): 0.98x sleek, agile high-altitude profile
 * - Dive-lead depth kick: briefly dips plunging down; surges climbing up!
 */
export function computePlayerAltitudeScale(visualPlane = 1, camAlt = 1, superActive = false, deckWeight = 0) {
  if (superActive) return 1.06;
  const vp = Math.max(0, Math.min(1, Number(visualPlane) || 0));
  const ca = Math.max(0, Math.min(1, Number(camAlt) || 0));
  const dw = Math.max(0, Math.min(1, Number(deckWeight) || 0));
  const steadyScale = (1.14 - vp * 0.16) * (1 - dw * 0.09);
  const depthLead = (vp - ca) * 0.22;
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
 * - Gently thins overhead clouds when zoomed tight onto the Flight Deck so deck ops stay crystal clear!
 */
export function computeCloudLayerMetrics(altBlend = 1, isSuper = false, isNightOps = false, deckWeight = 0) {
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
  const dw = Math.max(0, Math.min(1, Number(deckWeight) || 0));
  const passThroughBoost = Math.exp(-Math.pow((ab - 0.5) / 0.21, 2));
  const topWeight = smoothstep(0.26, 0.74, ab);
  const underWeight = 1 - topWeight;
  const baseScale = 1.36 - ab * 0.42;
  const cScale = baseScale * (1 + passThroughBoost * 0.48);
  const radialPartScale = 1 + passThroughBoost * 0.30;
  const parFactor = 0.03 + (1 - ab) * 0.075;
  const baseAlpha = isNightOps ? (0.12 + ab * 0.10) : (0.44 + ab * 0.38);
  const deckClarityMult = 1 - dw * 0.58; // Softly clear overhead clouds while on carrier deck / final approach
  const cloudAlpha = Math.min(0.92, (baseAlpha + passThroughBoost * (isNightOps ? 0.12 : 0.18)) * deckClarityMult);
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
 * Computes Angels 20 (Plane 1) visual layer opacity [0..1] from smooth camera altitude:
 * - 0.0 (completely hidden beneath the cloud deck!) while down at Hard Deck / Flight Deck
 * - Smoothly crossfades 0 -> 1 as camera climbs through the cloud ceiling [0.24 .. 0.56]
 * - Always 1.0 during Mach 2+ Super State
 */
export function computeAngelsLayerVisibility(camAlt = 1, superActive = false) {
  if (superActive) return 1.0;
  return smoothstep(0.24, 0.56, Math.max(0, Math.min(1, Number(camAlt) || 0)));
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
 * Renders distinct directional altitude-transition shaders across the cockpit lens:
 * - UP (dir > 0, "SUNBREAK"): warm solar-gold/azure sky-break exposure lift, upper-third
 *   anamorphic sunbreak flare, shrinking/falling-away clouds, downward-streaming side climb
 *   ribbons, and a sliding upward ▲▲ ANGELS 20 peripheral chevron.
 * - DOWN (dir < 0, "CLOUD PLUNGE"): cool deep ocean teal-indigo corner tunnel vignette,
 *   massively swelling cumulus billows rushing outward past corners, expanding vapor shock ring,
 *   outward canopy sea-mist streaks, and a sliding downward ▼▼ HARD DECK peripheral chevron.
 * Center combat lane alpha stays strictly clamped so enemy bullets and Weakspot Glints remain readable.
 */
export function drawCloudPunchVeil(ctx, w, h, alpha, dir = -1, time = 0, isNightOps = false) {
  if (!alpha || alpha <= 0.01) return;
  const a = Math.max(0, Math.min(1, alpha));
  const ease = a * a * (3 - 2 * a);
  const progress = 1 - a;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const maxR = Math.hypot(cx, cy);

  ctx.save();

  if (dir > 0) {
    // ============================================================
    // UP -> ANGELS 20: "SUNBREAK" (Warm Solar Gold & Open-Sky Azure)
    // ============================================================
    const goldCore = isNightOps ? '196, 224, 255' : '255, 246, 205';
    const skyAzure = isNightOps ? '99, 138, 224' : '56, 189, 248';
    const solarRim = isNightOps ? '147, 197, 253' : '253, 224, 71';

    // 1. Soft screen-blend solar exposure lift (center kept <= 0.08 so bullets & glints stay sharp!)
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const lift = ctx.createRadialGradient(cx, h * 0.24, maxR * 0.06, cx, cy, maxR);
    lift.addColorStop(0, `rgba(${goldCore}, ${(ease * 0.16).toFixed(3)})`);
    lift.addColorStop(0.35, `rgba(${goldCore}, ${(ease * 0.07).toFixed(3)})`);
    lift.addColorStop(0.72, `rgba(${skyAzure}, ${(ease * 0.26).toFixed(3)})`);
    lift.addColorStop(1, `rgba(${solarRim}, ${(ease * 0.44).toFixed(3)})`);
    ctx.fillStyle = lift;
    ctx.fillRect(0, 0, w, h);

    // 2. Crisp Upper-Third Horizontal Anamorphic Sunbreak Lens Flare (safely above center combat)
    const flareY = h * 0.19 - progress * 22;
    const flareSpan = w * (0.42 + progress * 0.48);
    const flareGrad = ctx.createLinearGradient(cx - flareSpan, flareY, cx + flareSpan, flareY);
    flareGrad.addColorStop(0, `rgba(${skyAzure}, 0)`);
    flareGrad.addColorStop(0.28, `rgba(${solarRim}, ${(ease * 0.42).toFixed(3)})`);
    flareGrad.addColorStop(0.5, `rgba(255, 255, 255, ${(ease * 0.82).toFixed(3)})`);
    flareGrad.addColorStop(0.72, `rgba(${solarRim}, ${(ease * 0.42).toFixed(3)})`);
    flareGrad.addColorStop(1, `rgba(${skyAzure}, 0)`);
    ctx.fillStyle = flareGrad;
    ctx.fillRect(cx - flareSpan, flareY - 3.5, flareSpan * 2, 7);

    // Soft solar corona halo behind the anamorphic bar
    const corR = Math.min(w, h) * (0.19 + progress * 0.08);
    const cor = ctx.createRadialGradient(cx, flareY, 2, cx, flareY, corR);
    cor.addColorStop(0, `rgba(255, 255, 255, ${(ease * 0.52).toFixed(3)})`);
    cor.addColorStop(0.4, `rgba(${solarRim}, ${(ease * 0.26).toFixed(3)})`);
    cor.addColorStop(1, `rgba(${skyAzure}, 0)`);
    ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.arc(cx, flareY, corR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. Cloud billows shrinking & falling AWAY downward as you burst above the cloud tops
    const puffCount = 12;
    for (let i = 0; i < puffCount; i++) {
      const ang = (i / puffCount) * Math.PI * 2 + 0.15;
      const seed = ((i * 67) % 19) / 19;
      const dist = maxR * Math.max(0.26, 0.62 - progress * 0.28) + seed * maxR * 0.14;
      const px = cx + Math.cos(ang) * dist;
      const py = cy + Math.sin(ang) * dist + progress * h * 0.24;
      const puffR = (92 + seed * 85) * Math.max(0.38, 1.0 - progress * 0.52);

      const pGrad = ctx.createRadialGradient(px, py, puffR * 0.1, px, py, puffR);
      pGrad.addColorStop(0, `rgba(${goldCore}, ${(ease * 0.34).toFixed(3)})`);
      pGrad.addColorStop(0.6, `rgba(${skyAzure}, ${(ease * 0.14).toFixed(3)})`);
      pGrad.addColorStop(1, `rgba(${skyAzure}, 0)`);
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(px, py, puffR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Downward-streaming peripheral climb ribbons along left & right outer edges (sells upward elevator speed!)
    const ribbonCount = 14;
    ctx.lineCap = 'round';
    for (let i = 0; i < ribbonCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const seed = ((i * 53) % 13) / 13;
      const rx = side < 0 ? (w * (0.04 + seed * 0.15)) : (w * (0.81 + seed * 0.15));
      const ry0 = ((seed * h * 1.15) + progress * h * 0.95) % (h + 140) - 90;
      const rLen = 75 + (i % 3) * 42;
      ctx.strokeStyle = i % 3 === 0
        ? `rgba(${solarRim}, ${(ease * 0.64).toFixed(3)})`
        : `rgba(${skyAzure}, ${(ease * 0.52).toFixed(3)})`;
      ctx.lineWidth = i % 3 === 0 ? 3.0 : 1.8;
      ctx.beginPath();
      ctx.moveTo(rx, ry0);
      ctx.lineTo(rx, ry0 + rLen);
      ctx.stroke();
    }

    // 5. Peripheral Upward Altimeter Chevron (▲▲ ANGELS 20 sliding UP on right margin)
    const chX = w - 68;
    const chY = h * 0.56 - progress * 64;
    ctx.save();
    ctx.globalAlpha = Math.min(1, ease * 1.25);
    ctx.font = '900 10px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.92)';
    ctx.strokeText('▲▲', chX, chY - 12);
    ctx.fillStyle = isNightOps ? '#93c5fd' : '#fef08a';
    ctx.fillText('▲▲', chX, chY - 12);
    ctx.font = '900 8.5px Orbitron, sans-serif';
    ctx.strokeText('ANGELS 20', chX, chY + 2);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText('ANGELS 20', chX, chY + 2);
    ctx.restore();
  } else {
    // ============================================================
    // DOWN -> HARD DECK: "CLOUD PLUNGE" (Cool Ocean Teal-Indigo Tunnel)
    // ============================================================
    const deepTeal = isNightOps ? '4, 14, 34' : '6, 42, 74';
    const mistSilver = isNightOps ? '125, 162, 212' : '186, 230, 253';
    const sprayCyan = isNightOps ? '56, 132, 198' : '56, 189, 248';

    // 1. Deep ocean teal-indigo corner tunnel vignette (center strictly clear for combat readability!)
    const tunnel = ctx.createRadialGradient(cx, cy, maxR * 0.24, cx, cy, maxR);
    tunnel.addColorStop(0, `rgba(${deepTeal}, 0)`);
    tunnel.addColorStop(0.54, `rgba(${deepTeal}, ${(ease * 0.28).toFixed(3)})`);
    tunnel.addColorStop(1, `rgba(${deepTeal}, ${(ease * 0.68).toFixed(3)})`);
    ctx.fillStyle = tunnel;
    ctx.fillRect(0, 0, w, h);

    // 2. Expanding canopy condensation shock-ring rushing outward
    const shockR = maxR * (0.18 + progress * 0.86);
    ctx.save();
    ctx.strokeStyle = `rgba(${mistSilver}, ${(ease * 0.56).toFixed(3)})`;
    ctx.lineWidth = 3 + ease * 7;
    ctx.beginPath();
    ctx.arc(cx, cy, shockR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 3. Dense cumulus billows SWELLING HUGE and blasting OUTWARD past the corners
    const puffCount = 14;
    for (let i = 0; i < puffCount; i++) {
      const ang = (i / puffCount) * Math.PI * 2 + (i % 2 === 0 ? 0.10 : -0.08);
      const seed = ((i * 73) % 17) / 17;
      const dist = maxR * (0.34 + seed * 0.24 + progress * 0.58);
      const px = cx + Math.cos(ang) * dist;
      const py = cy + Math.sin(ang) * dist - progress * h * 0.08;
      const puffR = (105 + seed * 115) * (0.78 + progress * 0.85);

      const pGrad = ctx.createRadialGradient(px, py, puffR * 0.08, px, py, puffR);
      pGrad.addColorStop(0, `rgba(${mistSilver}, ${(ease * 0.44).toFixed(3)})`);
      pGrad.addColorStop(0.55, `rgba(${sprayCyan}, ${(ease * 0.22).toFixed(3)})`);
      pGrad.addColorStop(1, `rgba(${deepTeal}, 0)`);
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(px, py, puffR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Radial outward canopy sea-mist dive streaks rushing toward screen corners
    const streakCount = 26;
    ctx.lineCap = 'round';
    for (let i = 0; i < streakCount; i++) {
      const ang = (i / streakCount) * Math.PI * 2 + Math.sin(time * 3 + i) * 0.03;
      const r0 = maxR * (0.30 + progress * 0.34) + (i % 4) * 16;
      const r1 = r0 + 96 + (i % 3) * 44;
      ctx.strokeStyle = i % 3 === 0
        ? `rgba(${mistSilver}, ${(ease * 0.62).toFixed(3)})`
        : `rgba(${sprayCyan}, ${(ease * 0.48).toFixed(3)})`;
      ctx.lineWidth = i % 3 === 0 ? 3.2 : 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.stroke();
    }

    // 5. Peripheral Downward Altimeter Chevron (▼▼ HARD DECK sliding DOWN on right margin)
    const chX = w - 68;
    const chY = h * 0.44 + progress * 64;
    ctx.save();
    ctx.globalAlpha = Math.min(1, ease * 1.25);
    ctx.font = '900 8.5px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.94)';
    ctx.strokeText('HARD DECK', chX, chY - 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('HARD DECK', chX, chY - 2);
    ctx.font = '900 10px Orbitron, sans-serif';
    ctx.strokeText('▼▼', chX, chY + 12);
    ctx.fillStyle = '#5eead4';
    ctx.fillText('▼▼', chX, chY + 12);
    ctx.restore();
  }

  ctx.restore();
}
