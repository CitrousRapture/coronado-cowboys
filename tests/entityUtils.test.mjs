import test from 'node:test';
import assert from 'node:assert/strict';
import {
  swapRemove,
  countLivingEnemies,
  selectNearestEnemies,
  clearBulletsInRadius
} from '../src/engine/entityUtils.js';

test('swapRemove removes elements in O(1) without leaving holes', () => {
  const arr = ['a', 'b', 'c', 'd'];
  swapRemove(arr, 1);
  assert.deepEqual(arr, ['a', 'd', 'c']);
  swapRemove(arr, 2);
  assert.deepEqual(arr, ['a', 'd']);
  swapRemove(arr, 99);
  assert.deepEqual(arr, ['a', 'd']);
});

test('countLivingEnemies respects includeBoss and excludeFleeing flags', () => {
  const enemies = [
    { hp: 50, type: 'mig28', fleeing: false },
    { hp: 0, type: 'mig28', fleeing: false },
    { hp: 100, type: 'boss', fleeing: false },
    { hp: 40, type: 'flanker', fleeing: true }
  ];
  assert.equal(countLivingEnemies(enemies), 3);
  assert.equal(countLivingEnemies(enemies, { includeBoss: false }), 2);
  assert.equal(countLivingEnemies(enemies, { excludeFleeing: true }), 2);
  assert.equal(countLivingEnemies(enemies, { includeBoss: false, excludeFleeing: true }), 1);
});

test('selectNearestEnemies fills scratch buffer closest-first without allocating intermediate arrays', () => {
  const enemies = [
    { id: 'far', x: 400, y: 0, hp: 100 },
    { id: 'dead', x: 5, y: 0, hp: 0 },
    { id: 'mid', x: 120, y: 0, hp: 100 },
    { id: 'near', x: 30, y: 40, hp: 100 },
    { id: 'mid2', x: 0, y: 90, hp: 100 }
  ];
  const scratch = [];
  const res = selectNearestEnemies(enemies, 0, 0, 3, scratch);
  assert.strictEqual(res, scratch);
  assert.deepEqual(res.map((e) => e.id), ['near', 'mid2', 'mid']);
});

test('clearBulletsInRadius removes bullets in-place with optional plane filter', () => {
  const bullets = [
    { id: 1, x: 50, y: 0, plane: 1 },
    { id: 2, x: 60, y: 0, plane: 0 },
    { id: 3, x: 250, y: 0, plane: 1 }
  ];
  const removedPlane1 = clearBulletsInRadius(bullets, 0, 0, 100, 1);
  assert.equal(removedPlane1, 1);
  assert.deepEqual(bullets.map((b) => b.id).sort(), [2, 3]);

  const removedAll = clearBulletsInRadius(bullets, 0, 0, 100, null);
  assert.equal(removedAll, 1);
  assert.deepEqual(bullets.map((b) => b.id), [3]);
});
