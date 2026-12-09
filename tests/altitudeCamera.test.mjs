import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALTITUDE_CAMERA_CFG,
  createAltitudeCameraState,
  computeFlightDeckProximity,
  computeTargetCameraZoomMult,
  stepAltitudeCameraState,
  computePlayerAltitudeScale,
  getAltitudeSpeedMultiplier,
  computeCloudLayerMetrics
} from '../src/engine/altitudeCamera.js';

test('altitude camera zooms strongly on Hard Deck dive and triggers cloud-punch veil at midpoint', () => {
  const cam = createAltitudeCameraState(1);
  assert.equal(cam.camAlt, 1);
  assert.equal(cam.zoomMult, ALTITUDE_CAMERA_CFG.angelsZoom);

  let sawCloudPunchDown = false;
  for (let i = 0; i < 90; i++) {
    stepAltitudeCameraState(cam, 1 / 60, { targetPlane: 0, abActive: false, superActive: false, isMobile: false, isFlightActive: true });
    if (cam.cloudPunchAlpha > 0.5 && cam.cloudPunchDir === -1) sawCloudPunchDown = true;
  }

  assert.equal(sawCloudPunchDown, true, 'crossing 0.5 downward triggers downward cloud-punch veil');
  assert.ok(cam.camAlt < 0.05, `camAlt converges near 0 (got ${cam.camAlt})`);
  assert.ok(cam.zoomMult > 1.32 && cam.zoomMult <= ALTITUDE_CAMERA_CFG.hardDeckZoomDesktop + 0.001, `desktop Hard Deck zoom approaches ~1.40x (got ${cam.zoomMult})`);

  let sawCloudPunchUp = false;
  for (let i = 0; i < 90; i++) {
    stepAltitudeCameraState(cam, 1 / 60, { targetPlane: 1, abActive: false, superActive: false, isMobile: false, isFlightActive: true });
    if (cam.cloudPunchAlpha > 0.5 && cam.cloudPunchDir === 1) sawCloudPunchUp = true;
  }
  assert.equal(sawCloudPunchUp, true, 'crossing 0.5 upward triggers upward cloud-punch veil');
  assert.ok(cam.zoomMult < 0.99, `zoom returns cleanly near Angels 20 wide view (got ${cam.zoomMult})`);
});

test('high-speed Afterburner and Mach 2 Super State pull camera wider, and mobile Hard Deck zoom is gentler', () => {
  const desktopDeck = computeTargetCameraZoomMult({ camAlt: 0, abActive: false, superActive: false, isMobile: false });
  const mobileDeck = computeTargetCameraZoomMult({ camAlt: 0, abActive: false, superActive: false, isMobile: true });
  const angelsCruise = computeTargetCameraZoomMult({ camAlt: 1, abActive: false, superActive: false, isMobile: false });
  const angelsAb = computeTargetCameraZoomMult({ camAlt: 1, abActive: true, superActive: false, isMobile: false });
  const superZoom = computeTargetCameraZoomMult({ camAlt: 1, abActive: true, superActive: true, isMobile: false });

  assert.ok(desktopDeck > mobileDeck && mobileDeck > angelsCruise, 'desktop Deck > mobile Deck > Angels 20');
  assert.ok(angelsAb < angelsCruise, 'Afterburner zooms wider for speed feel');
  assert.ok(superZoom < angelsAb, 'Mach 2 Super State zooms widest');
});

test('hero Hard Deck jet scales larger than Angels 20 and dips briefly during plunge ahead of camera', () => {
  const steadyAngels = computePlayerAltitudeScale(1, 1, false);
  const divingMid = computePlayerAltitudeScale(0.15, 0.85, false);
  const steadyDeck = computePlayerAltitudeScale(0, 0, false);

  assert.ok(steadyDeck > steadyAngels, 'Hard Deck jet scales larger for bold close-up hero look');
  assert.ok(divingMid < steadyDeck, 'jet dips slightly while diving ahead of the swooping camera');
  assert.ok(getAltitudeSpeedMultiplier(1, false) > getAltitudeSpeedMultiplier(0, false), 'Angels 20 flies faster in world space than Hard Deck');
});

test('computeCloudLayerMetrics crossfades smoothly and swells/parts clouds at midpoint 0.5', () => {
  const high = computeCloudLayerMetrics(1.0, false, false);
  const mid = computeCloudLayerMetrics(0.5, false, false);
  const low = computeCloudLayerMetrics(0.0, false, false);

  assert.equal(high.topWeight, 1);
  assert.equal(high.underWeight, 0);
  assert.equal(low.topWeight, 0);
  assert.equal(low.underWeight, 1);
  assert.ok(mid.topWeight > 0.3 && mid.underWeight > 0.3, 'mid-ceiling smoothly blends both cloud layers');
  assert.ok(mid.cScale > high.cScale && mid.cScale > low.cScale, 'clouds swell biggest right at the 0.5 pass-through');
  assert.ok(mid.radialPartScale > 1.2, 'clouds radially part outward as camera punches through ceiling');
});

test('Flight Deck zoom engages tightly on Catapult 1 and Final Approach, but cancels on Boss Lockout or Bolter', () => {
  assert.equal(computeFlightDeckProximity({ mode: 'catshot' }), 1.0);
  assert.equal(computeFlightDeckProximity({ mode: 'preflight' }), 1.0);

  const far = computeFlightDeckProximity({ mode: 'playing', canLand: true, distPx: 600 });
  const midApproach = computeFlightDeckProximity({ mode: 'playing', canLand: true, distPx: 260 });
  const overWires = computeFlightDeckProximity({ mode: 'playing', canLand: true, distPx: 110 });
  assert.equal(far, 0);
  assert.ok(midApproach > 0.25 && midApproach < 0.85, `smooth mid-approach ramp (got ${midApproach})`);
  assert.equal(overWires, 1.0);

  // Suppressed during Boss Lockout, Bolter trapGrace, or Afterburner go-around
  assert.equal(computeFlightDeckProximity({ mode: 'playing', canLand: true, distPx: 100, bossLockout: true }), 0);
  assert.equal(computeFlightDeckProximity({ mode: 'playing', canLand: true, distPx: 100, trapGrace: 1.5 }), 0);
  assert.equal(computeFlightDeckProximity({ mode: 'playing', canLand: true, distPx: 100, abActive: true }), 0);

  const deckIdleZoom = computeTargetCameraZoomMult({ camAlt: 0, deckWeight: 1, catRpm: 0.15, isMobile: false });
  const deckMaxRpmZoom = computeTargetCameraZoomMult({ camAlt: 0, deckWeight: 1, catRpm: 0.92, isMobile: false });
  assert.ok(deckIdleZoom >= ALTITUDE_CAMERA_CFG.flightDeckZoomDesktop);
  assert.ok(deckMaxRpmZoom > deckIdleZoom, 'RPM tension adds extra subtle zoom creep on Catapult 1');
});

test('computeAngelsLayerVisibility completely hides Angels 20 on Hard Deck and fades smoothly through cloud deck', async () => {
  const { computeAngelsLayerVisibility } = await import('../src/engine/altitudeCamera.js');
  assert.equal(computeAngelsLayerVisibility(0.0, false), 0, 'fully hidden on Hard Deck (camAlt 0)');
  assert.equal(computeAngelsLayerVisibility(0.20, false), 0, 'fully hidden beneath cloud ceiling');
  const mid = computeAngelsLayerVisibility(0.40, false);
  assert.ok(mid > 0.2 && mid < 0.8, `smooth crossfade through cloud ceiling (got ${mid})`);
  assert.equal(computeAngelsLayerVisibility(0.65, false), 1, 'fully visible above cloud ceiling');
  assert.equal(computeAngelsLayerVisibility(1.0, false), 1, 'fully visible at Angels 20');
  assert.equal(computeAngelsLayerVisibility(0.0, true), 1, 'Mach 2 Super State keeps Angels 20 visible');
});

test('stepAltitudeCameraState triggers opposing vertical camera kicks on Cloud Plunge vs Sunbreak and decays smoothly', () => {
  const cam = createAltitudeCameraState(1);
  let sawDiveKick = false;
  for (let i = 0; i < 60; i++) {
    stepAltitudeCameraState(cam, 1 / 60, { targetPlane: 0, isFlightActive: true });
    if (cam.verticalKickPx > 8) sawDiveKick = true;
  }
  assert.equal(sawDiveKick, true, 'crossing down into Hard Deck triggers positive downward drop kick');
  assert.ok(Math.abs(cam.verticalKickPx) < 1.5, 'vertical kick decays smoothly back near 0');

  let sawClimbKick = false;
  for (let i = 0; i < 60; i++) {
    stepAltitudeCameraState(cam, 1 / 60, { targetPlane: 1, isFlightActive: true });
    if (cam.verticalKickPx < -8) sawClimbKick = true;
  }
  assert.equal(sawClimbKick, true, 'crossing up into Angels 20 triggers negative upward lift kick');
});

test('drawCloudPunchVeil renders atmospheric cloud billows without straight-line streak segments', async () => {
  const { drawCloudPunchVeil } = await import('../src/engine/altitudeCamera.js');
  const makeCtx = () => {
    let lineTos = 0;
    let arcs = 0;
    const grad = { addColorStop() {} };
    return {
      get lineTos() { return lineTos; },
      get arcs() { return arcs; },
      save() {},
      restore() {},
      beginPath() {},
      fillRect() {},
      fill() {},
      stroke() {},
      strokeText() {},
      fillText() {},
      moveTo() {},
      lineTo() { lineTos++; },
      arc() { arcs++; },
      createRadialGradient() { return grad; },
      createLinearGradient() { return grad; }
    };
  };

  const ctxUp = makeCtx();
  drawCloudPunchVeil(ctxUp, 960, 580, 0.72, 1, 1.2, false);
  assert.equal(ctxUp.lineTos, 0, 'Sunbreak climb must not draw vertical streak lines');
  assert.ok(ctxUp.arcs >= 12, 'Sunbreak climb keeps soft cloud billows and corona');

  const ctxDown = makeCtx();
  drawCloudPunchVeil(ctxDown, 960, 580, 0.72, -1, 1.2, false);
  assert.equal(ctxDown.lineTos, 0, 'Cloud Plunge dive must not draw straight-line streak sticks');
  assert.ok(ctxDown.arcs >= 14, 'Cloud Plunge dive keeps swelling cloud billows and shock ring');
});

test('resolveCatapultTargetPlane climbs to Angels 20 before Hard Deck unlock and launches on Hard Deck once unlocked', async () => {
  const { resolveCatapultTargetPlane } = await import('../src/engine/altitudeCamera.js');

  assert.equal(resolveCatapultTargetPlane({ altitudeUnlocked: false, isStoryMode: false }), 1);
  assert.equal(resolveCatapultTargetPlane({ altitudeUnlocked: true, isStoryMode: false }), 0);
  assert.equal(resolveCatapultTargetPlane({ altitudeUnlocked: true, isStoryMode: true, forceHardDeck: false }), 1);
  assert.equal(resolveCatapultTargetPlane({ altitudeUnlocked: true, isStoryMode: true, forceHardDeck: true }), 0);
});
