import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KEYBOARD_STEER_DEFAULTS,
  clampKeyboardYawSens,
  normalizeKeyboardSteerMode,
  normalizeGamepadSteerMode,
  stepRelativeKeyboardSteering,
  stepRelativeGamepadSteering,
  computeRelativePitInputVector
} from '../src/engine/keyboardSteering.js';
import {
  ALTITUDE_CAMERA_CFG,
  createAltitudeCameraState,
  computeTargetCameraZoomMult,
  stepAltitudeCameraState
} from '../src/engine/altitudeCamera.js';
import { normalizeSettings, DEFAULT_SETTINGS } from '../src/platform/saveService.js';

test('stepRelativeKeyboardSteering turns smoothly, scales with yaw sensitivity, and supports precision tap-nudging', () => {
  const startHeading = -Math.PI / 2;

  // First short tap has softer precision rate than sustained hold
  const firstTap = stepRelativeKeyboardSteering({
    heading: startHeading,
    yawHoldTime: 0,
    right: true,
    yawSens: 1.0,
    dt: 1 / 60
  });
  const sustained = stepRelativeKeyboardSteering({
    heading: startHeading,
    yawHoldTime: 0.25,
    right: true,
    yawSens: 1.0,
    dt: 1 / 60
  });
  const tapDelta = firstTap.heading - startHeading;
  const holdDelta = sustained.heading - startHeading;
  assert.ok(tapDelta > 0, 'right key yaws clockwise (+heading)');
  assert.ok(holdDelta > tapDelta * 1.4, `sustained yaw (${holdDelta}) turns crisper than initial landing tap (${tapDelta})`);

  // Higher yaw sensitivity turns faster than lower sensitivity
  const lowSens = stepRelativeKeyboardSteering({
    heading: startHeading,
    yawHoldTime: 0.25,
    left: true,
    yawSens: 0.5,
    dt: 1 / 60
  });
  const highSens = stepRelativeKeyboardSteering({
    heading: startHeading,
    yawHoldTime: 0.25,
    left: true,
    yawSens: 1.6,
    dt: 1 / 60
  });
  assert.ok(lowSens.heading < startHeading, 'left key yaws counter-clockwise (-heading)');
  assert.ok(Math.abs(highSens.heading - startHeading) > Math.abs(lowSens.heading - startHeading) * 2.5, 'higher yawSens turns faster');

  // Inverted flight flips yaw direction
  const invRight = stepRelativeKeyboardSteering({
    heading: startHeading,
    yawHoldTime: 0.2,
    right: true,
    inverted: true,
    dt: 1 / 60
  });
  assert.ok(invRight.heading < startHeading, 'inverted control flips right yaw to counter-clockwise');
});

test('stepRelativeKeyboardSteering enforces W military thrust > neutral cruise > S approach airbrake', () => {
  const thrust = stepRelativeKeyboardSteering({ up: true, baseSpeed: 260, dt: 1 / 60 });
  const cruise = stepRelativeKeyboardSteering({ baseSpeed: 260, dt: 1 / 60 });
  const brake = stepRelativeKeyboardSteering({ down: true, baseSpeed: 260, dt: 1 / 60 });
  const ab = stepRelativeKeyboardSteering({ abActive: true, baseSpeed: 260, abMult: 1.85, dt: 1 / 60 });

  assert.ok(ab.curSpeed > thrust.curSpeed, 'Afterburner faster than W military thrust');
  assert.ok(thrust.curSpeed > cruise.curSpeed, 'W military thrust faster than neutral cruise');
  assert.ok(cruise.curSpeed > brake.curSpeed, 'S airbrake slows cleanly for 3-wire carrier traps');
  assert.equal(brake.curSpeed, 260 * KEYBOARD_STEER_DEFAULTS.brakeFactor);
});

test('computeRelativePitInputVector generates heading-relative lead vectors and neutral cruise', () => {
  const heading = 0; // pointing east
  const neutral = computeRelativePitInputVector(heading, {});
  assert.deepEqual(neutral, { ix: 0, iy: 0 }, 'neutral relative input yields Pit cruise');

  const brake = computeRelativePitInputVector(heading, { down: true });
  assert.deepEqual(brake, { ix: 0, iy: 0 }, 'airbrake without yaw yields Pit slow cruise');

  const straight = computeRelativePitInputVector(heading, { up: true });
  assert.ok(straight.ix > 0.99 && Math.abs(straight.iy) < 0.01, 'W pushes straight along current heading');

  const turnRight = computeRelativePitInputVector(heading, { right: true, yawSens: 1.0 });
  const turnLeft = computeRelativePitInputVector(heading, { left: true, yawSens: 1.0 });
  assert.ok(turnRight.iy > 0.5, 'right yaw leads clockwise (+y from heading 0)');
  assert.ok(turnLeft.iy < -0.5, 'left yaw leads counter-clockwise (-y from heading 0)');

  assert.equal(clampKeyboardYawSens(0.1), 0.4);
  assert.equal(clampKeyboardYawSens(5.0), 1.8);
  assert.equal(normalizeKeyboardSteerMode('RELATIVE'), 'relative');
  assert.equal(normalizeKeyboardSteerMode('unknown'), 'cardinal');
});

test('normalizeSettings persists keyboardSteerMode, gamepadSteerMode, and clamps keyboardYawSens', () => {
  const def = normalizeSettings({});
  assert.equal(def.keyboardSteerMode, DEFAULT_SETTINGS.keyboardSteerMode);
  assert.equal(def.gamepadSteerMode, DEFAULT_SETTINGS.gamepadSteerMode);
  assert.equal(def.keyboardYawSens, DEFAULT_SETTINGS.keyboardYawSens);

  const rel = normalizeSettings({ keyboardSteerMode: 'relative', gamepadSteerMode: 'relative', keyboardYawSens: 1.45 });
  assert.equal(rel.keyboardSteerMode, 'relative');
  assert.equal(rel.gamepadSteerMode, 'relative');
  assert.equal(rel.keyboardYawSens, 1.45);

  const clamped = normalizeSettings({ keyboardSteerMode: 'invalid', gamepadSteerMode: 'bogus', keyboardYawSens: 9.9 });
  assert.equal(clamped.keyboardSteerMode, 'cardinal');
  assert.equal(clamped.gamepadSteerMode, 'cardinal');
  assert.equal(clamped.keyboardYawSens, 1.8);
});

test('stepRelativeGamepadSteering (Full HOTAS Sweat) applies smooth analog yaw curve, thrust/airbrake modulation, and inversion', () => {
  const slight = stepRelativeGamepadSteering({ heading: 0, stickX: 0.3, baseSpeed: 260, dt: 1 / 60 });
  const full = stepRelativeGamepadSteering({ heading: 0, stickX: 1.0, baseSpeed: 260, dt: 1 / 60 });
  assert.ok(slight.heading > 0 && full.heading > slight.heading * 3.5, 'non-linear stick curve stays surgical on light tilt and snappy at full tilt');

  const thrust = stepRelativeGamepadSteering({ heading: 0, stickY: -1.0, baseSpeed: 260, dt: 1 / 60 });
  const cruise = stepRelativeGamepadSteering({ heading: 0, stickY: 0, baseSpeed: 260, dt: 1 / 60 });
  const brake = stepRelativeGamepadSteering({ heading: 0, stickY: 1.0, baseSpeed: 260, dt: 1 / 60 });
  assert.ok(thrust.curSpeed > cruise.curSpeed && cruise.curSpeed > brake.curSpeed);

  const inv = stepRelativeGamepadSteering({ heading: 0, stickX: 0.8, inverted: true, baseSpeed: 260, dt: 1 / 60 });
  assert.ok(inv.heading < 0, 'inverted mode reverses analog yaw cleanly');
  assert.equal(normalizeGamepadSteerMode('RELATIVE'), 'relative');
  assert.equal(normalizeGamepadSteerMode('nope'), 'cardinal');
});

test('ANY speed-up action pulls camera up/wider on Hard Deck and Angels 20, while keeping deck preflight tight', () => {
  const deckCruise = computeTargetCameraZoomMult({ camAlt: 0, speedBoostMult: 1.0, isMobile: false });
  const deckMidBoost = computeTargetCameraZoomMult({ camAlt: 0, speedBoostMult: 1.45, isMobile: false });
  const deckFullBoost = computeTargetCameraZoomMult({ camAlt: 0, speedBoostMult: 1.85, isMobile: false });
  const deckAb = computeTargetCameraZoomMult({ camAlt: 0, abActive: true, speedBoostMult: 1.0, isMobile: false });

  assert.ok(deckMidBoost < deckCruise - 0.12, `moderate speed buff (Overdrive/Overcharge) pulls Hard Deck camera up (${deckMidBoost} vs ${deckCruise})`);
  assert.ok(deckFullBoost < deckMidBoost, 'stronger speed boost pulls camera even wider');
  assert.ok(Math.abs(deckFullBoost - deckAb) < 0.001, '1.85x speed boost matches Afterburner pullback');
  assert.ok(deckFullBoost < 1.15 && deckFullBoost > 1.02, `Hard Deck desktop speed pullback lands near ~1.09x (got ${deckFullBoost})`);

  // Mobile Hard Deck also pulls up smoothly on speed boost
  const mobileDeckCruise = computeTargetCameraZoomMult({ camAlt: 0, speedBoostMult: 1.0, isMobile: true });
  const mobileDeckBoost = computeTargetCameraZoomMult({ camAlt: 0, speedBoostMult: 1.85, isMobile: true });
  assert.ok(mobileDeckBoost < mobileDeckCruise - 0.18, 'mobile Hard Deck zooms wider on speed boost');

  // Angels 20 pulls up on non-AB speed buffs too (e.g. Overdrive/Phase Dash)
  const angelsCruise = computeTargetCameraZoomMult({ camAlt: 1, speedBoostMult: 1.0, isMobile: false });
  const angelsBoost = computeTargetCameraZoomMult({ camAlt: 1, speedBoostMult: 1.65, isMobile: false });
  assert.ok(angelsBoost < angelsCruise - 0.06, `Angels 20 pulls wider on speed buff (${angelsBoost} vs ${angelsCruise})`);

  // Full flight deck preflight/catshot stays tight even if boost flag flickers
  const catDeck = computeTargetCameraZoomMult({ camAlt: 0, deckWeight: 1.0, speedBoostMult: 1.85, isMobile: false });
  assert.ok(catDeck >= ALTITUDE_CAMERA_CFG.flightDeckZoomDesktop - 0.001, 'Catapult 1 stays locked at tight Flight Deck zoom');

  // Dynamic stepping converges smoothly onto pulled-up zoom on Hard Deck
  const cam = createAltitudeCameraState(0);
  for (let i = 0; i < 60; i++) {
    stepAltitudeCameraState(cam, 1 / 60, { targetPlane: 0, speedBoostMult: 1.75, isFlightActive: true });
  }
  assert.ok(cam.zoomMult < 1.18, `Hard Deck camera smoothly pulls up during speed boost (got ${cam.zoomMult})`);
});
