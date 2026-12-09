import test from 'node:test';
import assert from 'node:assert/strict';

import {
  S4_SPORT_BASELINE,
  DRILL_CORE_POS,
  RIFT_CORE_POS,
  HELL_PORTAL_POS,
  v3,
  createBasis,
  rotateBasis6DOF,
  getStratumDepthFactor,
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

test('4-Stratum Descent-to-Diablo SDF keeps all tunnels, breach chasms, gothic nave, and Hell Portal sanctum navigable', () => {
  // Stratum I (Descent 1/2 Industrial Mine)
  assert.ok(evalMineSDF([0, 0, -2.5], 0, true, true) > 4.0);
  assert.ok(evalMineSDF([0, 0, -28.0], 0, true, true) > 4.0);
  assert.ok(evalMineSDF([0, 2.0, -52.0], 0, true, true) > 5.0);
  assert.ok(evalMineSDF([0, -14.0, -52.0], 0, true, true) > 4.0);
  assert.ok(evalMineSDF([0, -22.0, -52.0], 0, true, true) > 4.0);
  assert.ok(evalMineSDF([0, -22.0, -86.0], 1, true, true) > 4.0);

  // Closed blast door at z = -72 blocks Shaft B; open blast door clears it
  assert.ok(evalMineSDF([0, -22.0, -72.0], 0, true, true) < 0.2);
  assert.ok(evalMineSDF([0, -22.0, -72.0], 1, true, true) > 4.0);

  // Stratum II (Bay 03 Drilling Core & Drop Well 2 Floor Breach Chasm)
  assert.ok(evalMineSDF(DRILL_CORE_POS, 1, true, true) < 0);
  assert.ok(evalMineSDF(DRILL_CORE_POS, 1, false, true) > 10.0);
  assert.ok(evalMineSDF([0, -44.0, -104.0], 1, false, true) > 5.0);

  // Stratum III (Diablo Gothic Cathedral Crypt, Nave & Transept Alcoves)
  assert.ok(evalMineSDF([0, -58.0, -104.0], 1, false, true) > 8.0);
  assert.ok(evalMineSDF([0, -58.0, -138.0], 1, false, true) > 7.0);
  assert.ok(evalMineSDF([-16.0, -58.0, -138.0], 1, false, true) > 4.0);

  // Stratum IV (Ground Zero: Hell Portal Sanctum & Rift Seal Core)
  assert.ok(evalMineSDF(RIFT_CORE_POS, 1, false, true) < 0);
  assert.ok(evalMineSDF(RIFT_CORE_POS, 1, false, false) > 10.0);
  assert.ok(evalMineSDF(HELL_PORTAL_POS, 1, false, false) > 6.0);
});

test('getStratumDepthFactor smoothly transitions from 0.0 (Descent top) to 1.0 (Hell Portal Abyss)', () => {
  assert.equal(getStratumDepthFactor(0, -10), 0);
  const mid = getStratumDepthFactor(-36, -104);
  assert.ok(mid > 0.25 && mid < 0.65);
  const deep = getStratumDepthFactor(-60, -188);
  assert.ok(deep > 0.85);
});

test('resolveMineCollision slides ship smoothly along tunnel wall without tunneling', () => {
  const start = [4.2, 0, -28.0];
  const vel = [18.0, 0, -12.0];
  const res = resolveMineCollision(start, vel, 0.05, 0, true, S4_SPORT_BASELINE.shipRadius, true);
  assert.equal(res.hitWall, true);
  assert.ok(res.impactSpeed > 10.0);
  assert.ok(evalMineSDF(res.pos, 0, true, true) >= S4_SPORT_BASELINE.shipRadius - 0.01);
  assert.ok(res.vel[2] < -8.0);
  const n = evalMineNormal(res.pos, 0, true, true);
  assert.ok(Math.abs(v3.len(n) - 1) < 1e-4);
});

test('initial 9-enemy roster (Descent drones + Diablo Abyssal Sentinels) and sector labels span all 4 strata', () => {
  const drones = createInitialDrones();
  assert.equal(drones.length, 9);
  assert.ok(drones.some((d) => d.type === 2), 'Should spawn Diablo Horned Abyssal Sentinels in deep strata');
  for (const d of drones) {
    assert.ok(d.alive && d.hp > 0 && d.r > 1.0);
    assert.ok(evalMineSDF(d.pos, 1, true, true) > 0.5, `Enemy ${d.id} spawned inside wall`);
  }
  assert.ok(getMineSectorLabel([0, 0, -4], true, true).includes('BAY 01'));
  assert.ok(getMineSectorLabel([0, 0, -28], true, true).includes('SHAFT A'));
  assert.ok(getMineSectorLabel([0, 2, -52], true, true).includes('BAY 02'));
  assert.ok(getMineSectorLabel([0, -22, -72], true, true).includes('SHAFT B'));
  assert.ok(getMineSectorLabel([0, -22, -96], true, true).includes('REACTOR CAVERN'));
  assert.ok(getMineSectorLabel([0, -58, -138], false, true).includes('CATHEDRAL NAVE'));
  assert.ok(getMineSectorLabel([0, -60, -188], false, true).includes('PORTAL TO HELL'));
  assert.ok(getMineSectorLabel([0, -60, -188], false, false).includes('ENTER THE PORTAL'));
});
