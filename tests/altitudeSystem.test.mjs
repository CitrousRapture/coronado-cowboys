import test from 'node:test';
import assert from 'node:assert/strict';

import {
  ALTITUDE_CONFIG,
  getPlaneTimeScale,
  getPlaneDelta,
  isPlaneTimeDilated,
  getSwapCooldownProgress
} from '../src/engine/altitudeSystem.js';

test('Off-altitude plane slows to near-stasis (> 0, <= 0.15) while active plane runs at full speed', () => {
  assert.ok(ALTITUDE_CONFIG.offPlaneTimeScale > 0 && ALTITUDE_CONFIG.offPlaneTimeScale <= 0.15,
    `Expected near-paused offPlaneTimeScale in (0, 0.15], got ${ALTITUDE_CONFIG.offPlaneTimeScale}`);
  assert.ok(ALTITUDE_CONFIG.swapCooldownSec >= 1.5 && ALTITUDE_CONFIG.swapCooldownSec <= 4.0,
    `Expected short tactical swapCooldownSec, got ${ALTITUDE_CONFIG.swapCooldownSec}`);

  const pHigh = { plane: 1, superActive: false };
  assert.equal(getPlaneTimeScale(1, pHigh), 1.0);
  assert.equal(getPlaneTimeScale(0, pHigh), ALTITUDE_CONFIG.offPlaneTimeScale);
  assert.equal(isPlaneTimeDilated(1, pHigh), false);
  assert.equal(isPlaneTimeDilated(0, pHigh), true);

  const pLow = { plane: 0, superActive: false };
  assert.equal(getPlaneTimeScale(0, pLow), 1.0);
  assert.equal(getPlaneTimeScale(1, pLow), ALTITUDE_CONFIG.offPlaneTimeScale);
  assert.equal(isPlaneTimeDilated(0, pLow), false);
  assert.equal(isPlaneTimeDilated(1, pLow), true);

  // Delta scaling moves off-plane entities dramatically slower than active-plane entities
  const dt = 0.05;
  assert.equal(getPlaneDelta(dt, 0, pLow), dt);
  assert.ok(Math.abs(getPlaneDelta(dt, 1, pLow) - dt * ALTITUDE_CONFIG.offPlaneTimeScale) < 1e-9);
});

test('Going Ballistic / Super State runs both altitude planes at full speed without time dilation', () => {
  const pSuper = { plane: 1, superActive: true };
  assert.equal(getPlaneTimeScale(0, pSuper), 1.0);
  assert.equal(getPlaneTimeScale(1, pSuper), 1.0);
  assert.equal(isPlaneTimeDilated(0, pSuper), false);
  assert.equal(isPlaneTimeDilated(1, pSuper), false);
});

test('getSwapCooldownProgress tracks short altitude-swap cooldown cleanly from 0% to 100%', () => {
  const ready = getSwapCooldownProgress({ swapCooldown: 0, swapCooldownMax: ALTITUDE_CONFIG.swapCooldownSec });
  assert.equal(ready.onCooldown, false);
  assert.equal(ready.remainingSec, 0);
  assert.equal(ready.readyRatio, 1);

  const justSwapped = getSwapCooldownProgress({
    swapCooldown: ALTITUDE_CONFIG.swapCooldownSec,
    swapCooldownMax: ALTITUDE_CONFIG.swapCooldownSec
  });
  assert.equal(justSwapped.onCooldown, true);
  assert.equal(justSwapped.readyRatio, 0);

  const halfway = getSwapCooldownProgress({
    swapCooldown: ALTITUDE_CONFIG.swapCooldownSec * 0.5,
    swapCooldownMax: ALTITUDE_CONFIG.swapCooldownSec
  });
  assert.equal(halfway.onCooldown, true);
  assert.ok(Math.abs(halfway.readyRatio - 0.5) < 1e-6);

  // Custom shorter cooldown after exiting Super State
  const postSuper = getSwapCooldownProgress({
    swapCooldown: ALTITUDE_CONFIG.exitSuperCooldownSec * 0.25,
    swapCooldownMax: ALTITUDE_CONFIG.exitSuperCooldownSec
  });
  assert.equal(postSuper.onCooldown, true);
  assert.ok(Math.abs(postSuper.readyRatio - 0.75) < 1e-6);
});
