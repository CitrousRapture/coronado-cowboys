import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALTITUDE_CAMERA_CFG,
  createAltitudeCameraState,
  computeTargetCameraZoomMult,
  stepAltitudeCameraState,
  computePlayerAltitudeScale,
  getAltitudeSpeedMultiplier
} from '../src/engine/altitudeCamera.js';

test('altitude camera zooms in smoothly on Hard Deck dive and triggers cloud-punch veil at midpoint', () => {
  const cam = createAltitudeCameraState(1);
  assert.equal(cam.camAlt, 1);
  assert.equal(cam.zoomMult, 1.0);

  let sawCloudPunchDown = false;
  for (let i = 0; i < 60; i++) {
    stepAltitudeCameraState(cam, 1 / 60, { targetPlane: 0, abActive: false, superActive: false, isMobile: false, isPlaying: true });
    if (cam.cloudPunchAlpha > 0.5 && cam.cloudPunchDir === -1) sawCloudPunchDown = true;
  }

  assert.equal(sawCloudPunchDown, true, 'crossing 0.5 downward triggers downward cloud-punch veil');
  assert.ok(cam.camAlt < 0.05, `camAlt converges near 0 (got ${cam.camAlt})`);
  assert.ok(cam.zoomMult > 1.18 && cam.zoomMult <= ALTITUDE_CAMERA_CFG.hardDeckZoomDesktop + 0.001, `desktop Hard Deck zoom approaches ~1.22x (got ${cam.zoomMult})`);

  // Climb back up to Angels 20
  let sawCloudPunchUp = false;
  for (let i = 0; i < 60; i++) {
    stepAltitudeCameraState(cam, 1 / 60, { targetPlane: 1, abActive: false, superActive: false, isMobile: false, isPlaying: true });
    if (cam.cloudPunchAlpha > 0.5 && cam.cloudPunchDir === 1) sawCloudPunchUp = true;
  }
  assert.equal(sawCloudPunchUp, true, 'crossing 0.5 upward triggers upward cloud-punch veil');
  assert.ok(cam.zoomMult < 1.04, `zoom returns cleanly near 1.0x on Angels 20 (got ${cam.zoomMult})`);
});

test('high-speed Afterburner and Mach 2 Super State pull camera wider, and mobile Hard Deck zoom is gentler', () => {
  const desktopDeck = computeTargetCameraZoomMult({ camAlt: 0, abActive: false, superActive: false, isMobile: false });
  const mobileDeck = computeTargetCameraZoomMult({ camAlt: 0, abActive: false, superActive: false, isMobile: true });
  const angelsCruise = computeTargetCameraZoomMult({ camAlt: 1, abActive: false, superActive: false, isMobile: false });
  const angelsAb = computeTargetCameraZoomMult({ camAlt: 1, abActive: true, superActive: false, isMobile: false });
  const superZoom = computeTargetCameraZoomMult({ camAlt: 1, abActive: true, superActive: true, isMobile: false });

  assert.ok(desktopDeck > mobileDeck && mobileDeck > angelsCruise, 'desktop Deck > mobile Deck > Angels 20');
  assert.ok(angelsAb < angelsCruise, 'Afterburner zooms slightly wider for speed feel');
  assert.ok(superZoom < angelsAb, 'Mach 2 Super State zooms widest');
});

test('proportional jet scale dips briefly when diving ahead of camera and dual-feel speed favors Angels 20', () => {
  const steadyAngels = computePlayerAltitudeScale(1, 1, false);
  const divingMid = computePlayerAltitudeScale(0.2, 0.8, false);
  const steadyDeck = computePlayerAltitudeScale(0, 0, false);

  assert.ok(divingMid < steadyDeck, 'jet dips slightly smaller while diving ahead of the swooping camera');
  assert.ok(steadyDeck >= 0.90 && steadyAngels >= 1.0, 'settled jet scale stays heroic and proportional on both altitudes');
  assert.ok(getAltitudeSpeedMultiplier(1, false) > getAltitudeSpeedMultiplier(0, false), 'Angels 20 flies faster in world space than Hard Deck');
});
