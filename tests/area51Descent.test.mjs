import test from 'node:test';
import assert from 'node:assert/strict';

import {
  S4_SPORT_BASELINE,
  v3,
  createBasis,
  rotateBasis6DOF,
  evalMineSDF,
  evalMineNormal,
  resolveMineCollision,
  createInitialDrones,
  getMineSectorLabel
} from '../src/area51/area51MineSdf.js';

test('6-DOF orthonormal basis preserves orthogonality across arbitrary pitch, yaw, and 360-degree rolls', () => {
  let b = createBasis([0, 0, -1], [0, 1, 0]);
  for (let i = 0; i < 60; i++) {
    b = rotateBasis6DOF(b, 0.13, -0.09, 0.21);
    assert.ok(Math.abs(v3.len(b.fwd) - 1) < 1e-5);
    assert.ok(Math.abs(v3.len(b.right) - 1) < 1e-5);
    assert.ok(Math.abs(v3.len(b.up) - 1) < 1e-5);
    assert.ok(Math.abs(v3.dot(b.fwd, b.right)) < 1e-5);
    assert.ok(Math.abs(v3.dot(b.fwd, b.up)) < 1e-5);
    assert.ok(Math.abs(v3.dot(b.right, b.up)) < 1e-5);
  }
});

test('Area 51 S-4 Descent mine SDF keeps navigable tunnels open and seals Shaft B when blast door is closed', () => {
  // Entry airlock, Shaft A, Central Hub, vertical drop well, lower landing, and Bay 3 entry should all be positive (open air)
  assert.ok(evalMineSDF([0, 0, -2.5], 0, true) > 4.0);
  assert.ok(evalMineSDF([0, 0, -28.0], 0, true) > 4.0);
  assert.ok(evalMineSDF([0, 2.0, -52.0], 0, true) > 5.0);
  assert.ok(evalMineSDF([0, -14.0, -52.0], 0, true) > 4.0);
  assert.ok(evalMineSDF([0, -22.0, -52.0], 0, true) > 4.0);
  assert.ok(evalMineSDF([0, -22.0, -86.0], 1, true) > 4.0);

  // Closed blast door at z = -72 blocks Shaft B; open blast door clears it
  assert.ok(evalMineSDF([0, -22.0, -72.0], 0, true) < 0.2);
  assert.ok(evalMineSDF([0, -22.0, -72.0], 1, true) > 4.0);

  // Reactor core center is solid while alive and empty once destroyed
  assert.ok(evalMineSDF([0, -22.0, -104.0], 1, true) < 0);
  assert.ok(evalMineSDF([0, -22.0, -104.0], 1, false) > 10.0);
});

test('resolveMineCollision slides ship smoothly along tunnel wall without tunneling', () => {
  const start = [4.2, 0, -28.0]; // near right wall of Shaft A (radius 5.2)
  const vel = [18.0, 0, -12.0];  // pushing diagonally into right wall
  const res = resolveMineCollision(start, vel, 0.05, 0, true, S4_SPORT_BASELINE.shipRadius);
  assert.equal(res.hitWall, true);
  assert.ok(res.impactSpeed > 10.0);
  assert.ok(evalMineSDF(res.pos, 0, true) >= S4_SPORT_BASELINE.shipRadius - 0.01);
  // Forward momentum down the shaft is preserved
  assert.ok(res.vel[2] < -8.0);
  const n = evalMineNormal(res.pos, 0, true);
  assert.ok(Math.abs(v3.len(n) - 1) < 1e-4);
});

test('initial S-4 drone roster and sector labels cover all mine zones cleanly', () => {
  const drones = createInitialDrones();
  assert.equal(drones.length, 6);
  for (const d of drones) {
    assert.ok(d.alive && d.hp > 0 && d.r > 1.0);
    assert.ok(evalMineSDF(d.pos, 1, true) > 0.5, `Drone ${d.id} spawned inside wall`);
  }
  assert.ok(getMineSectorLabel([0, 0, -4], true).includes('BAY 01'));
  assert.ok(getMineSectorLabel([0, 0, -28], true).includes('SHAFT A'));
  assert.ok(getMineSectorLabel([0, 2, -52], true).includes('BAY 02'));
  assert.ok(getMineSectorLabel([0, -22, -72], true).includes('SHAFT B'));
  assert.ok(getMineSectorLabel([0, -22, -96], true).includes('REACTOR CAVERN'));
  assert.ok(getMineSectorLabel([0, -22, -96], false).includes('AIRLOCK'));
});
