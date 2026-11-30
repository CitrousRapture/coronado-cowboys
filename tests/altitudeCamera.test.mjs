import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALTITUDE_CAMERA_CFG,
  createAltitudeCameraState,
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
    stepAltitudeCameraState(cam, 1 / 60, { targetPlane: 0, abActive: false, superActive: false, isMobile: false, isPlaying: true });
    if (cam.cloudPunchAlpha > 0.5 && cam.cloudPunchDir === -1) sawCloudPunchDown = true;
  }

  assert.equal(sawCloudPunchDown, true, 'crossing 0.5 downward triggers downward cloud-punch veil');
  assert.ok(cam.camAlt < 0.05, `camAlt converges near 0 (got ${cam.camAlt})`);
  assert.ok(cam.zoomMult > 1.32 && cam.zoomMult <= ALTITUDE_CAMERA_CFG.hardDeckZoomDesktop + 0.001, `desktop Hard Deck zoom approaches ~1.40x (got ${cam.zoomMult})`);

  let sawCloudPunchUp = false;
  for (let i = 0; i < 90; i++) {
    stepAltitudeCameraState(cam, 1 / 60, { targetPlane: 1, abActive: false, superActive: false, isMobile: false, isPlaying: true });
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
