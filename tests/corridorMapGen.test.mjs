import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_HORMUZ_SEED,
  generateLinearCorridor,
  sampleCorridorAt,
  isCorridorWaterAt,
  resolveHardDeckCanyonWall,
  stepAngels20CorridorPushback
} from '../src/engine/corridorMapGen.js';

test('generateLinearCorridor is 100% deterministic for a fixed seed and changes smoothly with a different seed', () => {
  const c1 = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const c2 = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const c3 = generateLinearCorridor(20261201);

  assert.equal(c1.spine.length, c2.spine.length);
  assert.deepEqual(c1.spine[40], c2.spine[40]);
  assert.notEqual(c1.spine[40].cx, c3.spine[40].cx, 'different seed generates a fresh canyon curve');

  // Carrier staging basin (0, 0) is wide open water centered at x = 0
  const stage = sampleCorridorAt(c1, 0, 0);
  assert.equal(stage.cx, 0);
  assert.ok(stage.halfWidth >= 900);
  assert.equal(isCorridorWaterAt(c1, 0, 0), true);

  // Mid-canyon narrows tighten cleanly and include a split-island rock pillar
  const narrows = sampleCorridorAt(c1, 0, -6400);
  assert.equal(narrows.sectorIdx, 2);
  assert.ok(narrows.islandHalfW > 50, 'Sector 2 includes mid-canyon split island pillar');
  assert.equal(isCorridorWaterAt(c1, narrows.islandX, -6400), false, 'split island center is solid rock');

  // Northern breakout basin widens for finale combat
  const breakout = sampleCorridorAt(c1, 0, -14500);
  assert.equal(breakout.sectorIdx, 4);
  assert.ok(breakout.halfWidth >= 1000);
});

test('resolveHardDeckCanyonWall takes ~3-4 wall strikes instead of instant death and deflects cleanly into open water', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const mid = sampleCorridorAt(cor, 0, -5200);
  const player = {
    x: mid.rightX - 4,
    y: -5200,
    heading: -0.2,
    plane: 0,
    r: 20,
    hp: 100,
    maxHp: 100,
    canyonScrapeCd: 0
  };

  const hit1 = resolveHardDeckCanyonWall(cor, player, 0.016);
  assert.equal(hit1.wallHit, true);
  assert.ok(hit1.damage >= 20 && hit1.damage <= 40, 'wall strike deals ~30% HP so it takes ~3-4 strikes');
  assert.ok(player.x < mid.rightX - 18, 'deflects jet cleanly back into navigable channel');
  assert.ok(player.canyonScrapeCd > 0.5, 'applies brief scrape cooldown to prevent per-frame instant death');

  // Immediate next frame while scrape CD is active does not double-damage
  player.x = mid.rightX - 4;
  const hit2 = resolveHardDeckCanyonWall(cor, player, 0.016);
  assert.equal(hit2.wallHit, false);
  assert.equal(hit2.damage, 0);
});

test('stepAngels20CorridorPushback allows soaring over canyon lips (+290px) before gently banking the jet back inbound', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const mid = sampleCorridorAt(cor, 0, -5200);

  // Flying +160px over the cliff lip at Angels 20 is cleanly allowed (no pushback!)
  const pRim = { x: mid.rightX + 160, y: -5200, heading: -Math.PI * 0.5, plane: 1 };
  const resRim = stepAngels20CorridorPushback(cor, pRim, 0.05);
  assert.equal(resRim.overRim, true);
  assert.equal(resRim.active, false);

  // Flying +360px beyond the cliff lip engages gentle forced pushback toward centerline
  const pFar = { x: mid.rightX + 360, y: -5200, heading: 0, plane: 1 };
  const startX = pFar.x;
  const resFar = stepAngels20CorridorPushback(cor, pFar, 0.1);
  assert.equal(resFar.active, true);
  assert.ok(pFar.x < startX, 'gently restores jet back toward corridor centerline');
  assert.notEqual(pFar.heading, 0, 'smoothly banks heading back inbound');
});
