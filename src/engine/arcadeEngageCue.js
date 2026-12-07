// ============================================================
// ARCADE OUTWARD DIRECTIONAL VIGNETTE & "ENGAGE...ENGAGE" CUE
// ============================================================
// Low-resource, high-value screen-space shader & cockpit warning:
// - Always-present moderate crimson vignette hugging the most outward
//   screen edge/corner (away from home base at 0,0) in Arcade Mode.
// - If the pilot lingers in a cleared combat zone while an uncleared
//   outer zone awaits, the outward vignette flashes faster and hotter
//   and raises an unmistakable "ENGAGE...ENGAGE" tactical warning.

export const ARCADE_ENGAGE_CUE_CFG = Object.freeze({
  graceSec: 10.0,
  flashBurstSec: 2.6,
  reminderIntervalSec: 25.0,
  burstUrgency: 0.28,
  baseEdgeAlpha: 0.33,
  baseBreathAmp: 0.03,
  flashHz: 2.20,
  outwardTransitDot: 0.60,
  outwardTransitPreRate: 0.12,
  outwardTransitBurstDrain: 2.5,
  decayRate: 5.5,
  alertCooldownSec: 3.0
});

function normAngleDiff(target, current) {
  let d = target - current;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function createArcadeEngageCueState() {
  return {
    outAng: -Math.PI * 0.5,
    hasOutAng: false,
    vignetteAlpha: 0,
    inClearedZone: false,
    lingerSec: 0,
    burstRemaining: 0,
    nextReminderWait: 0,
    remindersShown: 0,
    burstPinged: false,
    urgency: 0,
    warningAlpha: 0,
    flashPhase: 0,
    pulse: 0,
    currentZone: 0,
    nextZone: 1,
    nextZoneNM: 5.5,
    alertCooldown: 0
  };
}

/**
 * Computes the screen-edge anchor point (ex, ey) where the ray from viewport
 * center along `outAng` exits the viewport `[0, W] x [0, H]`.
 */
export function computeOutwardEdgePoint(W, H, outAng) {
  const cx = W * 0.5;
  const cy = H * 0.5;
  const ux = Math.cos(outAng);
  const uy = Math.sin(outAng);
  const tx = Math.abs(ux) > 1e-4 ? cx / Math.abs(ux) : 1e9;
  const ty = Math.abs(uy) > 1e-4 ? cy / Math.abs(uy) : 1e9;
  const edgeT = Math.min(tx, ty);
  return {
    ex: cx + ux * edgeT,
    ey: cy + uy * edgeT,
    ux,
    uy,
    edgeT
  };
}

/**
 * Steps the Arcade outward directional vignette and periodic cleared-zone
 * reminder cue (flashes briefly for ~2.6s every ~25s when not pushing outward).
 */
export function stepArcadeEngageCue(cueState, {
  x = 0,
  y = 0,
  heading = -Math.PI * 0.5,
  currentZoneLvl = 0,
  frontierZone = 1,
  nextZoneNM = 5.5,
  active = false,
  dt = 1 / 60
} = {}) {
  const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0));
  if (cueState.alertCooldown > 0) {
    cueState.alertCooldown = Math.max(0, cueState.alertCooldown - safeDt);
  }

  // Smooth fade-in/out of the baseline directional red vignette
  const targetVig = active ? 1.0 : 0.0;
  cueState.vignetteAlpha += (targetVig - cueState.vignetteAlpha) * Math.min(1, safeDt * 5.2);
  if (cueState.vignetteAlpha < 0.004 && targetVig === 0) cueState.vignetteAlpha = 0;

  // Outward vector points radially away from home base (0, 0)
  const dist = Math.hypot(x, y);
  const targetOutAng = dist >= 24
    ? Math.atan2(y, x)
    : (Number.isFinite(heading) ? heading : -Math.PI * 0.5);

  if (!cueState.hasOutAng) {
    cueState.outAng = targetOutAng;
    cueState.hasOutAng = true;
  } else {
    cueState.outAng += normAngleDiff(targetOutAng, cueState.outAng) * Math.min(1, safeDt * 10.0);
  }

  // A cleared zone is any combat zone (1..3) strictly inside the current unlocked frontier zone
  const inClearedZone = Boolean(active && currentZoneLvl >= 1 && frontierZone > currentZoneLvl);
  cueState.inClearedZone = inClearedZone;
  cueState.currentZone = currentZoneLvl;
  cueState.nextZone = frontierZone;
  cueState.nextZoneNM = nextZoneNM;

  const outwardDot = Math.cos(heading) * Math.cos(cueState.outAng) + Math.sin(heading) * Math.sin(cueState.outAng);
  const pushingOutward = outwardDot >= ARCADE_ENGAGE_CUE_CFG.outwardTransitDot;

  if (inClearedZone) {
    if (cueState.burstRemaining > 0) {
      // Currently showing the brief ~2.6s ENGAGE reminder burst (drains faster if pilot turns outward)
      const drainRate = pushingOutward ? ARCADE_ENGAGE_CUE_CFG.outwardTransitBurstDrain : 1.0;
      cueState.burstRemaining = Math.max(0, cueState.burstRemaining - safeDt * drainRate);
      if (cueState.burstRemaining <= 0) {
        cueState.nextReminderWait = ARCADE_ENGAGE_CUE_CFG.reminderIntervalSec;
        cueState.burstPinged = false;
      }
    } else if (cueState.remindersShown === 0) {
      // Initial grace period before the first brief ENGAGE reminder
      cueState.lingerSec += pushingOutward
        ? safeDt * ARCADE_ENGAGE_CUE_CFG.outwardTransitPreRate
        : safeDt;
      if (!pushingOutward && cueState.lingerSec >= ARCADE_ENGAGE_CUE_CFG.graceSec) {
        cueState.burstRemaining = ARCADE_ENGAGE_CUE_CFG.flashBurstSec;
        cueState.remindersShown = 1;
        cueState.burstPinged = false;
        cueState.flashPhase = 0;
      }
    } else {
      // Quiet ~25s cooldown between brief reminder bursts (pauses while actively flying outward)
      if (!pushingOutward) {
        cueState.lingerSec += safeDt;
        cueState.nextReminderWait = Math.max(0, cueState.nextReminderWait - safeDt);
        if (cueState.nextReminderWait <= 0) {
          cueState.burstRemaining = ARCADE_ENGAGE_CUE_CFG.flashBurstSec;
          cueState.remindersShown += 1;
          cueState.burstPinged = false;
          cueState.flashPhase = 0;
        }
      }
    }
  } else {
    cueState.lingerSec = Math.max(0, cueState.lingerSec - safeDt * ARCADE_ENGAGE_CUE_CFG.decayRate * 4.0);
    cueState.burstRemaining = 0;
    cueState.nextReminderWait = 0;
    cueState.remindersShown = 0;
    cueState.burstPinged = false;
  }

  const warningActive = Boolean(inClearedZone && cueState.burstRemaining > 0);
  const rawUrgency = warningActive ? ARCADE_ENGAGE_CUE_CFG.burstUrgency : 0;

  if (active) {
    cueState.urgency = rawUrgency;
  } else {
    cueState.urgency = Math.max(0, cueState.urgency - safeDt * 4.5);
  }

  const targetWarnAlpha = warningActive ? 1.0 : 0.0;
  const warnRate = warningActive ? 6.5 : 7.5;
  cueState.warningAlpha += (targetWarnAlpha - cueState.warningAlpha) * Math.min(1, safeDt * warnRate);
  if (cueState.warningAlpha < 0.004 && targetWarnAlpha === 0) cueState.warningAlpha = 0;

  let alertPing = false;
  if (cueState.warningAlpha > 0.01 || warningActive) {
    cueState.flashPhase = (cueState.flashPhase + safeDt * ARCADE_ENGAGE_CUE_CFG.flashHz * Math.PI * 2) % (Math.PI * 2);
    const wave = 0.5 + 0.5 * Math.sin(cueState.flashPhase);
    cueState.pulse = Math.pow(wave, 1.25);

    // At most one polite cockpit ping per brief reminder burst
    if (warningActive && !cueState.burstPinged && cueState.alertCooldown <= 0) {
      alertPing = true;
      cueState.burstPinged = true;
      cueState.alertCooldown = ARCADE_ENGAGE_CUE_CFG.alertCooldownSec;
    }
  } else {
    cueState.pulse = 0;
  }

  return {
    inClearedZone,
    warningActive,
    urgency: cueState.urgency,
    pulse: cueState.pulse,
    outAng: cueState.outAng,
    alertPing
  };
}

/**
 * Draws the screen-space outward directional red vignette and, when lingering
 * in a cleared zone, the escalating flash + "ENGAGE...ENGAGE" tactical warning.
 */
export function drawArcadeEngageCueOverlay(ctx, W, H, cueState, time = 0, {
  avoidTopBanner = false
} = {}) {
  if (!ctx || !cueState) return;
  if (cueState.vignetteAlpha <= 0.005 && cueState.warningAlpha <= 0.005) return;

  const { ex, ey, ux, uy } = computeOutwardEdgePoint(W, H, cueState.outAng);
  const minDim = Math.min(W, H);
  const diag = Math.hypot(W, H);
  const warnFactor = cueState.warningAlpha;
  const urg = cueState.urgency;
  const pulse = cueState.pulse;

  // 1. Always-present moderate directional red vignette along the most outward edge
  if (cueState.vignetteAlpha > 0.005) {
    const breath = Math.sin(time * 2.0) * ARCADE_ENGAGE_CUE_CFG.baseBreathAmp;
    const baseAlpha = Math.max(0, ARCADE_ENGAGE_CUE_CFG.baseEdgeAlpha + breath) * cueState.vignetteAlpha;
    const flashBoost = warnFactor * (0.10 + 0.18 * urg + (0.24 + 0.30 * urg) * pulse);
    const edgeAlpha = Math.min(0.84, baseAlpha + flashBoost);

    const gx = ex + ux * (minDim * 0.14);
    const gy = ey + uy * (minDim * 0.14);
    const r0 = minDim * 0.04;
    const r1 = diag * (0.44 + warnFactor * (0.06 + 0.11 * urg + 0.05 * pulse));

    ctx.save();
    const grad = ctx.createRadialGradient(gx, gy, r0, gx, gy, r1);
    grad.addColorStop(0.0, `rgba(220, 38, 38, ${edgeAlpha.toFixed(3)})`);
    grad.addColorStop(0.36, `rgba(190, 18, 60, ${(edgeAlpha * 0.56).toFixed(3)})`);
    grad.addColorStop(0.70, `rgba(153, 27, 27, ${(edgeAlpha * 0.17).toFixed(3)})`);
    grad.addColorStop(1.0, 'rgba(127, 29, 29, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Focused hot edge flare right on the outward perimeter when flashing insistently
    if (warnFactor > 0.01) {
      const hotAlpha = Math.min(0.72, warnFactor * (0.12 + (0.24 + 0.34 * urg) * pulse));
      const hotRad = minDim * (0.24 + 0.14 * urg + 0.06 * pulse);
      const hotGrad = ctx.createRadialGradient(ex, ey, 2, ex, ey, hotRad);
      hotGrad.addColorStop(0.0, `rgba(251, 113, 133, ${hotAlpha.toFixed(3)})`);
      hotGrad.addColorStop(0.45, `rgba(225, 29, 72, ${(hotAlpha * 0.45).toFixed(3)})`);
      hotGrad.addColorStop(1.0, 'rgba(225, 29, 72, 0)');
      ctx.fillStyle = hotGrad;
      ctx.fillRect(0, 0, W, H);

      // Animated outward-marching HUD chevrons near the outward screen edge
      const chevX = Math.max(46, Math.min(W - 46, ex - ux * 42));
      const chevY = Math.max(62, Math.min(H - 62, ey - uy * 42));
      const march = (time * (2.2 + urg * 4.2)) % 1;
      ctx.save();
      ctx.translate(chevX, chevY);
      ctx.rotate(cueState.outAng);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < 3; i++) {
        const shift = ((i / 3 + march) % 1);
        const cxOff = -16 + shift * 28;
        const cAlpha = warnFactor * Math.sin(shift * Math.PI) * (0.45 + 0.55 * pulse);
        ctx.strokeStyle = (urg > 0.45 && pulse > 0.55)
          ? `rgba(254, 240, 138, ${cAlpha.toFixed(3)})`
          : `rgba(253, 164, 175, ${cAlpha.toFixed(3)})`;
        ctx.lineWidth = 2.6 + urg * 1.1;
        ctx.beginPath();
        ctx.moveTo(cxOff - 6, -11);
        ctx.lineTo(cxOff + 5, 0);
        ctx.lineTo(cxOff - 6, 11);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // 2. Prominent escalating "ENGAGE...ENGAGE" cockpit warning banner
  if (warnFactor > 0.01) {
    const strobeHot = pulse > (0.58 - urg * 0.16);
    const scale = 1.0 + (0.025 + 0.065 * urg) * pulse;
    const bannerY = avoidTopBanner
      ? Math.max(206, H * 0.34)
      : Math.max(134, H * 0.22);

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, warnFactor * (0.72 + 0.28 * pulse)));
    ctx.translate(W * 0.5, bannerY);
    ctx.scale(scale, scale);

    const pw = 360;
    const ph = 72;

    // Outer red warning aura around the tactical plate
    ctx.shadowColor = strobeHot ? 'rgba(244, 63, 94, 0.92)' : 'rgba(225, 29, 72, 0.55)';
    ctx.shadowBlur = 14 + urg * 18 * pulse;
    ctx.fillStyle = strobeHot
      ? `rgba(159, 18, 57, ${(0.88 + urg * 0.08).toFixed(2)})`
      : 'rgba(30, 10, 24, 0.90)';
    ctx.strokeStyle = strobeHot
      ? (urg > 0.35 ? '#fde047' : '#fda4af')
      : '#f43f5e';
    ctx.lineWidth = 2.6 + urg * 1.4;
    ctx.beginPath();
    ctx.roundRect(-pw * 0.5, -ph * 0.5, pw, ph, 12);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Twin directional outward compass arrows flanking the warning text
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * (pw * 0.5 - 24), 0);
      ctx.rotate(cueState.outAng);
      ctx.fillStyle = strobeHot ? '#fef08a' : '#fb7185';
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(-5, -6.5);
      ctx.lineTo(-2, 0);
      ctx.lineTo(-5, 6.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Headline: ENGAGE...ENGAGE
    ctx.font = '900 26px "Black Ops One", Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#090d1a';
    ctx.strokeText('ENGAGE...ENGAGE', 0, -7);
    ctx.fillStyle = strobeHot ? '#fef08a' : '#ffe4e6';
    ctx.fillText('ENGAGE...ENGAGE', 0, -7);

    // Tactical sub-caption with cleared zone & next frontier distance
    ctx.font = '900 9.5px Orbitron, sans-serif';
    ctx.fillStyle = strobeHot ? '#ffffff' : '#fecdd3';
    const sub = cueState.nextZoneNM > 0
      ? `ZONE ${cueState.currentZone} CLEARED • PUSH OUTWARD TO ZONE ${cueState.nextZone} (${cueState.nextZoneNM}+ NM)`
      : `ZONE ${cueState.currentZone} CLEARED • PUSH OUTWARD TO ZONE ${cueState.nextZone}`;
    ctx.fillText(sub, 0, 20);

    ctx.restore();
  }
}
