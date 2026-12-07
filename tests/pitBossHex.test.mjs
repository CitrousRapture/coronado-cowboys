import test from 'node:test';
import assert from 'node:assert/strict';

import {
  PIT_BOSS_GRID,
  HEX_FACING_DIRS,
  offsetToAxial,
  axialToOffset,
  hexDistance,
  stepHexInDir,
  hexToPixel,
  pixelToHex,
  computeFlightEnvelope,
  isTargetInFiringArc,
  intersectRulerLineHexes,
  intersectRulerConeHexes,
  intersectRulerCircleHexes,
  resolveRulerBlinkHex,
  createPitBossMap,
  getDeploymentZoneBounds,
  hexToUnitPos
} from '../src/pitboss/pitBossHex.js';

test('hex offset <-> axial, neighbor steps, and pixel round-trip stay exact across odd and even rows', () => {
  for (let row = 0; row < PIT_BOSS_GRID.rows; row++) {
    for (let col = 0; col < PIT_BOSS_GRID.cols; col++) {
      const ax = offsetToAxial(col, row);
      const back = axialToOffset(ax.q, ax.r);
      assert.deepEqual(back, { col, row });

      const px = hexToPixel(col, row, 24, 40, 50);
      const picked = pixelToHex(px.x, px.y, 24, 40, 50);
      assert.deepEqual(picked, { col, row });
    }
  }

  // Every facing direction moves exactly distance 1
  for (let dir = 0; dir < 6; dir++) {
    const n = stepHexInDir(14, 9, dir);
    assert.equal(hexDistance({ col: 14, row: 9 }, n), 1);
  }
  assert.equal(HEX_FACING_DIRS.length, 6);
});

test('computeFlightEnvelope enforces minMove, maxMove, turnClicks, and board-edge safety', () => {
  const env = computeFlightEnvelope({
    col: 14,
    row: 9,
    facing: 0, // East
    minMove: 2,
    maxMove: 4,
    turnClicks: 2
  });

  assert.ok(env.destinations.size > 10, 'generates rich reachable curve states');
  for (const dest of env.destinations.values()) {
    assert.ok(dest.steps >= 2 && dest.steps <= 4, `steps=${dest.steps} stays within [2, 4]`);
    assert.ok(dest.turnsUsed <= 2, `turnsUsed=${dest.turnsUsed} respects turnClicks`);
    assert.ok(dest.col >= 0 && dest.col < PIT_BOSS_GRID.cols && dest.row >= 0 && dest.row < PIT_BOSS_GRID.rows);
    assert.equal(dest.path.length, dest.steps + 1);
  }

  // Edge safety: jet facing straight off East board edge still receives valid turn-away destinations
  const edgeEnv = computeFlightEnvelope({
    col: PIT_BOSS_GRID.cols - 1,
    row: 9,
    facing: 0,
    minMove: 2,
    maxMove: 4,
    turnClicks: 1
  });
  assert.ok(edgeEnv.destinations.size >= 2, 'edge emergency bank prevents soft-lock at map border');
});

test('free-ruler line, cone, circle, and blink intersections cut cleanly across off-axis hexes', () => {
  // Diagonal 30-degree free-ruler line across hex seams
  const lineHits = intersectRulerLineHexes({
    originCol: 2,
    originRow: 5,
    angleRad: Math.PI / 6, // 30 deg off-axis
    rangeUnits: 5.0,
    halfWidthUnits: 0.34
  });
  assert.ok(lineHits.length >= 4, `expected >= 4 intersected hexes along diagonal ruler, got ${lineHits.length}`);
  assert.ok(lineHits[0].distUnits <= lineHits[lineHits.length - 1].distUnits, 'sorted near-to-far');
  assert.ok(lineHits.every((h) => !(h.col === 2 && h.row === 5)), 'excludes origin hex by default');

  // Sweeping directional AWACS / ECM cone
  const coneHits = intersectRulerConeHexes({
    originCol: 2,
    originRow: 5,
    angleRad: 0,
    rangeUnits: 7.0,
    halfAngleDeg: 28
  });
  assert.ok(coneHits.length >= 12, `expected broad cone coverage, got ${coneHits.length}`);
  assert.ok(coneHits.some((h) => h.col === 7 && h.row === 5), 'cone covers centerline target hex');

  // Free-centered 105mm splash circle
  const c = hexToUnitPos(7, 5);
  const circleHits = intersectRulerCircleHexes({
    centerX: c.x + 0.35,
    centerY: c.y + 0.15,
    radiusUnits: 1.35
  });
  assert.ok(circleHits.length >= 7, `expected cluster of >= 7 splash hexes, got ${circleHits.length}`);

  // Element-115 blink destination
  const blink = resolveRulerBlinkHex({
    originCol: 3,
    originRow: 5,
    angleRad: 0,
    distUnits: 4.0
  });
  assert.equal(blink.col, 7);
  assert.equal(blink.row, 5);
  assert.equal(blink.facing, 0);
});

test('isTargetInFiringArc distinguishes nose, forward cone, and AC-130 port broadside arcs', () => {
  const shooter = { col: 5, row: 5, facing: 0 }; // Facing East (+X)
  assert.equal(isTargetInFiringArc(shooter, { col: 8, row: 5 }, 'nose'), true);
  assert.equal(isTargetInFiringArc(shooter, { col: 2, row: 5 }, 'nose'), false);
  // North (-Y) is port side when facing East (+X)
  assert.equal(isTargetInFiringArc(shooter, { col: 5, row: 2 }, 'port_broadside'), true);
  assert.equal(isTargetInFiringArc(shooter, { col: 5, row: 8 }, 'port_broadside'), false);

  const map = createPitBossMap('hormuz');
  assert.equal(map.cols, 28);
  assert.equal(map.rows, 19);
  assert.ok(map.islands.length >= 12 && map.clouds.length >= 8);
  assert.equal(map.carriers.length, 2);
  assert.equal(map.ships.length, 6);

  const z1 = getDeploymentZoneBounds(map, 'p1');
  const z2 = getDeploymentZoneBounds(map, 'p2');
  assert.deepEqual(z1, { minCol: 0, maxCol: 7, minRow: 0, maxRow: 18 });
  assert.deepEqual(z2, { minCol: 20, maxCol: 27, minRow: 0, maxRow: 18 });
});
