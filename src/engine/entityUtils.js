// ============================================================
// ZERO-GC ENTITY & SPATIAL HOT-LOOP UTILITIES
// ============================================================
// Reusable helpers for 60fps simulation loops to eliminate per-frame
// Array.filter / spread-sort / splice allocations and redundant sqrt calls.

/**
 * O(1) unordered array removal by swapping with the last element.
 */
export function swapRemove(arr, index) {
  if (!arr || index < 0 || index >= arr.length) return;
  const last = arr.length - 1;
  if (index !== last) arr[index] = arr[last];
  arr.pop();
}

/**
 * Counts living enemies in-place without allocating an intermediate array.
 */
export function countLivingEnemies(enemies, { includeBoss = true, excludeFleeing = false } = {}) {
  if (!enemies || !enemies.length) return 0;
  let count = 0;
  for (let i = 0, n = enemies.length; i < n; i++) {
    const e = enemies[i];
    if (!e || e.hp <= 0) continue;
    if (!includeBoss && e.type === 'boss') continue;
    if (excludeFleeing && e.fleeing) continue;
    count++;
  }
  return count;
}

/**
 * Selects up to `maxCount` nearest living enemies into a caller-supplied scratch buffer
 * using squared distances (zero intermediate array or closure allocations).
 * Returns `outBuf` sorted closest-first.
 */
const _distScratch = [];
export function selectNearestEnemies(enemies, x, y, maxCount, outBuf = []) {
  outBuf.length = 0;
  if (!enemies || !enemies.length || maxCount <= 0) return outBuf;

  const limit = Math.floor(maxCount);
  _distScratch.length = 0;

  for (let i = 0, n = enemies.length; i < n; i++) {
    const e = enemies[i];
    if (!e || e.hp <= 0) continue;
    const dx = e.x - x;
    const dy = e.y - y;
    const dSq = dx * dx + dy * dy;

    const len = outBuf.length;
    if (len < limit) {
      let pos = len;
      while (pos > 0 && _distScratch[pos - 1] > dSq) {
        outBuf[pos] = outBuf[pos - 1];
        _distScratch[pos] = _distScratch[pos - 1];
        pos--;
      }
      outBuf[pos] = e;
      _distScratch[pos] = dSq;
    } else if (dSq < _distScratch[limit - 1]) {
      let pos = limit - 1;
      while (pos > 0 && _distScratch[pos - 1] > dSq) {
        outBuf[pos] = outBuf[pos - 1];
        _distScratch[pos] = _distScratch[pos - 1];
        pos--;
      }
      outBuf[pos] = e;
      _distScratch[pos] = dSq;
    }
  }
  return outBuf;
}

/**
 * Removes bullets within `radius` of `(x, y)` in-place via swapRemove (zero GC).
 * Pass `planeFilter` (0 or 1) to restrict clearing to a single altitude plane, or null for all planes.
 * Returns the number of bullets removed.
 */
export function clearBulletsInRadius(bullets, x, y, radius, planeFilter = null) {
  if (!bullets || !bullets.length || radius <= 0) return 0;
  const rSq = radius * radius;
  let removed = 0;
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    if (!b) {
      swapRemove(bullets, i);
      continue;
    }
    if (planeFilter !== null && b.plane !== planeFilter) continue;
    const dx = b.x - x;
    const dy = b.y - y;
    if (dx * dx + dy * dy <= rSq) {
      swapRemove(bullets, i);
      removed++;
    }
  }
  return removed;
}
