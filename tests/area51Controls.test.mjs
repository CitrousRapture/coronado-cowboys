import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_AREA51_CONTROLS,
  clampSensitivity,
  clampAudioLevel,
  normalizeArea51Controls,
  loadArea51Controls,
  saveArea51Controls,
  computeTetheredLook,
  computeLockedMouseDelta,
  applyRadialDeadzone,
  sampleArea51Gamepad
} from '../src/area51/area51Controls.js';

test('Area 51 controls normalize, clamp sensitivity & audio mix, and persist round-trip', () => {
  const mem = new Map();
  const mockStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v))
  };

  assert.deepEqual(loadArea51Controls(mockStorage), DEFAULT_AREA51_CONTROLS);
  assert.equal(clampSensitivity(0.1), 0.4);
  assert.equal(clampSensitivity(9.0), 2.0);
  assert.equal(clampAudioLevel(-0.5), 0);
  assert.equal(clampAudioLevel(2.5), 1);
  assert.equal(clampAudioLevel('bad', 0.65), 0.65);

  saveArea51Controls({
    lookMode: 'locked',
    invertY: true,
    sensitivity: 1.45,
    autoLevel: true,
    medium: 2,
    audioMaster: 0.72,
    audioSfx: 0.95,
    audioAmbience: 0.60,
    audioMusic: 0.40,
    audioHrtf: false
  }, mockStorage);
  assert.deepEqual(loadArea51Controls(mockStorage), {
    ...DEFAULT_AREA51_CONTROLS,
    lookMode: 'locked',
    invertY: true,
    sensitivity: 1.45,
    autoLevel: true,
    medium: 2,
    audioMaster: 0.72,
    audioSfx: 0.95,
    audioAmbience: 0.60,
    audioMusic: 0.40,
    audioHrtf: false
  });

  assert.equal(normalizeArea51Controls({ lookMode: 'bogus', medium: 99 }).lookMode, 'tethered');
  assert.equal(normalizeArea51Controls({ lookMode: 'bogus', medium: 99 }).medium, 0);
});

test('Tethered mouse look enforces center deadzone and respects Invert Y', () => {
  const inside = computeTetheredLook(0.03, -0.04, { invertY: false, sensitivity: 1.0 });
  assert.equal(inside.deflected, false);
  assert.equal(inside.yawRate, 0);
  assert.equal(inside.pitchRate, 0);

  // Cursor above center (mouseY < 0): FPS -> nose UP (+pitchRate); Flight Stick (invertY) -> nose DOWN (-pitchRate)
  const fpsUp = computeTetheredLook(0, -0.55, { invertY: false, sensitivity: 1.0 });
  const simUp = computeTetheredLook(0, -0.55, { invertY: true, sensitivity: 1.0 });
  assert.equal(fpsUp.deflected, true);
  assert.ok(fpsUp.pitchRate > 0.25);
  assert.ok(simUp.pitchRate < -0.25);
  assert.equal(Math.round(fpsUp.pitchRate * 1000), Math.round(-simUp.pitchRate * 1000));

  // Cursor right of center (mouseX > 0) -> yaw right (negative dYaw)
  const rightTurn = computeTetheredLook(0.6, 0, { invertY: false, sensitivity: 1.5 });
  assert.ok(rightTurn.yawRate < -0.5);
});

test('Locked pointer-lock mouse delta scales with sensitivity and respects Invert Y', () => {
  // Mouse moved down (movementY > 0): FPS pitches DOWN (-dPitch); Flight Stick pitches UP (+dPitch)
  const fps = computeLockedMouseDelta(10, 20, { invertY: false, sensitivity: 1.0 });
  const sim = computeLockedMouseDelta(10, 20, { invertY: true, sensitivity: 1.0 });
  assert.ok(fps.dPitch < 0);
  assert.ok(sim.dPitch > 0);
  assert.equal(fps.dPitch, -sim.dPitch);
  assert.ok(fps.dYaw < 0);

  const highSens = computeLockedMouseDelta(10, 20, { invertY: false, sensitivity: 2.0 });
  assert.ok(Math.abs(highSens.dPitch - fps.dPitch * 2) < 1e-9);
});

test('Gamepad sampler supports radial deadzone, 6-DOF axes, triggers, bumpers, and Invert Y', () => {
  assert.equal(sampleArea51Gamepad([]).connected, false);
  assert.equal(applyRadialDeadzone(0.05, -0.05, 0.15).mag, 0);

  const mkButtons = (activeIdxs = {}) => Array.from({ length: 16 }, (_, idx) => ({
    pressed: Boolean(activeIdxs[idx]),
    value: activeIdxs[idx] ? 1.0 : 0.0
  }));

  const pad = {
    connected: true,
    id: 'Xbox Wireless Controller',
    axes: [0.5, -0.8, 0.4, 0.6], // LX right, LY forward, RX right, RY down
    buttons: mkButtons({ 0: true, 4: true, 7: true, 3: true }) // A up, LB roll left, RT primary fire, Y flare
  };

  const fps = sampleArea51Gamepad([pad], { invertY: false, sensitivity: 1.0 });
  const sim = sampleArea51Gamepad([pad], { invertY: true, sensitivity: 1.0 });

  assert.equal(fps.connected, true);
  assert.ok(fps.thrust > 0.4);
  assert.ok(fps.strafe > 0.2);
  assert.equal(fps.vert, 1);
  assert.equal(fps.roll, 1);
  assert.equal(fps.firePrimary, true);
  assert.equal(fps.flare, true);
  assert.ok(fps.yaw < 0);
  assert.ok(fps.pitch < 0);
  assert.ok(sim.pitch > 0);
});
