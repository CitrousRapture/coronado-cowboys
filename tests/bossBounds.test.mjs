import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getBossMaxRadius,
  clampBossSpawnPos,
  enforceBossAirspaceBoundary
} from '../src/engine/bossBounds.js';

test('getBossMaxRadius keeps bosses inside finite ROE walls and returns Infinity when unbounded', () => {
  const z1Px = 15.6 * 140; // 2184px
  const maxR = getBossMaxRadius(z1Px, 48, 560);
  assert.ok(maxR < z1Px, 'Boss max radius should sit slightly inside player ROE wall');
  assert.ok(maxR > 2000);
  assert.equal(getBossMaxRadius(Infinity, 48, 560), Infinity);
});

test('clampBossSpawnPos pulls outward boss spawns inside cleared airspace while leaving valid spawns alone', () => {
  const z1Px = 15.6 * 140;
  const inside = clampBossSpawnPos(1100, -400, z1Px, 48, 560);
  assert.equal(inside.clamped, false);
  assert.equal(inside.x, 1100);
  assert.equal(inside.y, -400);

  const outside = clampBossSpawnPos(2650, 0, z1Px, 48, 560);
  assert.equal(outside.clamped, true);
  assert.ok(Math.hypot(outside.x, outside.y) <= getBossMaxRadius(z1Px, 48, 560) + 0.01);
});

test('enforceBossAirspaceBoundary banks sweeping bombers inward and hard-clamps drifting bosses', () => {
  const z1Px = 15.6 * 140;
  const maxR = getBossMaxRadius(z1Px, 48, 560);

  // Heavy bomber in egress approaching the outer ROE wall should switch to bank_turn and steer inward
  const bomber = { x: maxR - 60, y: 0, r: 48, angle: 0, bearState: 'egress', bearTimer: 2.1 };
  const clampedSoft = enforceBossAirspaceBoundary(bomber, z1Px, 0.03, 560);
  assert.equal(clampedSoft, false);
  assert.equal(bomber.bearState, 'bank_turn');
  assert.notEqual(bomber.angle, 0, 'Bomber heading should start banking inward away from the ROE wall');

  // Boss pushed beyond the player ROE wall must be hard-clamped strictly inside
  const drifted = { x: z1Px + 300, y: 400, r: 48, angle: 0.2 };
  const clampedHard = enforceBossAirspaceBoundary(drifted, z1Px, 0.03, 560);
  assert.equal(clampedHard, true);
  assert.ok(Math.hypot(drifted.x, drifted.y) <= maxR + 0.01);

  // Unbounded Zone 4 / Story Mode should never clamp
  const freeBoss = { x: 25000, y: 0, r: 48, angle: 0 };
  assert.equal(enforceBossAirspaceBoundary(freeBoss, Infinity, 0.03, 560), false);
  assert.equal(freeBoss.x, 25000);
});
