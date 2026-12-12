import test from 'node:test';
import assert from 'node:assert/strict';

import {
  GOLDEN_RATIO,
  GREEBLE_LOD_TIERS,
  GREEBLE_ARCHETYPES,
  subdividePanelRecursive,
  computeLodWeights,
  verifyGreebleClearance,
  collectGreebleCells,
  buildFractalGreebleRig
} from '../src/area51/area51FractalGreebles.js';
import { generateArea51Floor, S4_SPORT_BASELINE } from '../src/area51/area51MazeGenerator.js';
import { buildCarvedGraphFromMaze, buildCarvedSdfField, CARVED_STRATA } from '../src/area51/area51CarvedRock.js';

test('subdividePanelRecursive is deterministic, varies across seeds, and partitions bounds without overlap', () => {
  assert.ok(Math.abs(GOLDEN_RATIO - 1.61803398875) < 1e-10);
  const bounds = { u0: -3.0, u1: 3.0, v0: -2.0, v1: 2.0 };
  const parentArea = (bounds.u1 - bounds.u0) * (bounds.v1 - bounds.v0);

  const runA = subdividePanelRecursive(bounds, 3, 1986, 'cheyenne');
  const runB = subdividePanelRecursive(bounds, 3, 1986, 'cheyenne');
  assert.deepEqual(runA, runB, 'Identical seed must produce identical leaf panels');

  const runOther = subdividePanelRecursive(bounds, 3, 4242, 'cheyenne');
  assert.notDeepEqual(runA, runOther, 'Different seeds must produce distinct layouts');

  // Verify complete non-overlapping coverage of parent bounds across both themes
  for (const [theme, leaves] of [['cheyenne', runA], ['basalt', subdividePanelRecursive(bounds, 3, 1986, 'basalt')]]) {
    let areaSum = 0;
    for (let i = 0; i < leaves.length; i++) {
      const a = leaves[i];
      assert.ok(a.u0 >= bounds.u0 - 1e-9 && a.u1 <= bounds.u1 + 1e-9, `${theme} u bounds exceeded`);
      assert.ok(a.v0 >= bounds.v0 - 1e-9 && a.v1 <= bounds.v1 + 1e-9, `${theme} v bounds exceeded`);
      assert.ok(Math.abs(a.width - (a.u1 - a.u0)) < 1e-9);
      assert.ok(Math.abs(a.height - (a.v1 - a.v0)) < 1e-9);
      assert.ok(a.width > 0 && a.height > 0);
      areaSum += a.width * a.height;

      for (let j = i + 1; j < leaves.length; j++) {
        const b = leaves[j];
        const overlapU = Math.min(a.u1, b.u1) - Math.max(a.u0, b.u0);
        const overlapV = Math.min(a.v1, b.v1) - Math.max(a.v0, b.v0);
        assert.ok(
          overlapU <= 1e-9 || overlapV <= 1e-9,
          `Overlap detected between cells ${i} and ${j} in theme ${theme}`
        );
      }
    }
    assert.ok(Math.abs(areaSum - parentArea) < 1e-7, `Leaf areas (${areaSum}) must equal parent area (${parentArea})`);
  }
});

test('depth 0, 1, 2, 3 produces strictly increasing leaf count and valid Tier 0/1/2 archetype assignments', () => {
  const bounds = { u0: 0, u1: 5.5, v0: 0, v1: 4.0 };
  let prevCount = 0;

  for (const depth of [0, 1, 2, 3]) {
    const leaves = subdividePanelRecursive(bounds, depth, 1986, 'cheyenne');
    assert.ok(leaves.length > prevCount, `Expected strictly increasing leaf count at depth ${depth}`);
    prevCount = leaves.length;

    const tiersSeen = new Set();
    for (const c of leaves) {
      assert.equal(c.depth, depth);
      assert.ok(c.tier === 0 || c.tier === 1 || c.tier === 2, `Invalid tier ${c.tier}`);
      tiersSeen.add(c.tier);
      assert.ok(
        GREEBLE_ARCHETYPES[c.tier].includes(c.kind),
        `Archetype '${c.kind}' does not belong to tier ${c.tier}`
      );
      assert.equal(typeof c.seed, 'number');
    }

    if (depth === 0) assert.deepEqual([...tiersSeen], [0]);
    if (depth === 1) assert.ok(tiersSeen.has(0) && tiersSeen.has(1));
    if (depth >= 2) assert.ok(tiersSeen.has(0) && tiersSeen.has(1) && tiersSeen.has(2));
  }

  // Basalt theme should include mineral_crystal among Tier 2 details over a sample of seeds
  let sawCrystal = false;
  for (let s = 1; s <= 12; s++) {
    const basaltCells = subdividePanelRecursive(bounds, 3, s * 97, 'basalt');
    if (basaltCells.some((c) => c.tier === 2 && c.kind === 'mineral_crystal')) {
      sawCrystal = true;
      break;
    }
  }
  assert.ok(sawCrystal, 'Basalt theme should produce mineral_crystal Tier 2 archetypes');
});

test('computeLodWeights provides monotonic smooth distance fade-in and respects lodRadiusScale', () => {
  assert.equal(GREEBLE_LOD_TIERS.MACRO_DIST, 45);
  assert.equal(GREEBLE_LOD_TIERS.MESO_DIST, 14);
  assert.equal(GREEBLE_LOD_TIERS.MICRO_FADE_START, 18);
  assert.equal(GREEBLE_LOD_TIERS.MICRO_FADE_FULL, 11);

  const w30 = computeLodWeights(30, 1.0);
  const w13 = computeLodWeights(13, 1.0);
  const w8 = computeLodWeights(8, 1.0);

  assert.equal(w30.macro, 1.0);
  assert.equal(w30.micro, 0.0, 'micro must be 0 at 30m');
  assert.ok(w13.micro > 0.5 && w13.micro < 1.0, `micro should be >0.5 at 13m, got ${w13.micro}`);
  assert.equal(w8.micro, 1.0, 'micro must be 1.0 at 8m');

  // Verify strict monotonicity across distances 0..60m
  let prevMeso = 1.0;
  let prevMicro = 1.0;
  for (let d = 0; d <= 60; d += 1) {
    const w = computeLodWeights(d, 1.0);
    assert.equal(w.macro, 1.0);
    assert.ok(w.meso <= prevMeso + 1e-9, `meso must be non-increasing at ${d}m`);
    assert.ok(w.micro <= prevMicro + 1e-9, `micro must be non-increasing at ${d}m`);
    assert.ok(w.meso >= 0 && w.meso <= 1);
    assert.ok(w.micro >= 0 && w.micro <= 1);
    prevMeso = w.meso;
    prevMicro = w.micro;
  }

  // Verify lodRadiusScale scales fade radii proportionally
  const w30Scaled2x = computeLodWeights(30, 2.0);
  assert.ok(w30Scaled2x.micro > 0.0, 'With 2x lodRadiusScale, micro should be visible at 30m (fade start 36m)');
  const w12ScaledHalf = computeLodWeights(12, 0.5);
  assert.equal(w12ScaledHalf.micro, 0.0, 'With 0.5x lodRadiusScale, micro should be 0 at 12m (fade start 9m)');
});

test('verifyGreebleClearance rejects encroaching objects and passes all generated Floor 1 & Floor 2 greebles', () => {
  const shipRadius = S4_SPORT_BASELINE.shipRadius; // 1.45
  const margin = 0.75;

  // Direct unit check on edge & room clearance boundaries
  const dummyEdge = { curvePts: [[0, 0, 0], [0, 0, -32]] };
  assert.equal(verifyGreebleClearance([1.5, 0, -16], 0.4, dummyEdge, shipRadius, margin), false);
  assert.equal(verifyGreebleClearance([5.2, 0, -16], 0.5, dummyEdge, shipRadius, margin), true);

  const dummyRoom = { pos: [0, 0, 0] };
  assert.equal(verifyGreebleClearance([1.8, 0, 0], 0.5, dummyRoom, shipRadius, margin), false);
  assert.equal(verifyGreebleClearance([6.5, 0, 0], 0.8, dummyRoom, shipRadius, margin), true);

  // Full real-maze test on Floor 1 (Cheyenne Complex) and Floor 2 (The Fractured Excavation + 5-Corner Square)
  for (const floorNum of [1, 2]) {
    const maze = generateArea51Floor(floorNum, 1986);
    const stratum = CARVED_STRATA[floorNum];
    const graph = buildCarvedGraphFromMaze(maze);
    const sdfField = buildCarvedSdfField(graph, stratum, floorNum === 1);

    const rig = buildFractalGreebleRig(graph, sdfField, stratum, { depth: 2, seed: 1986, shipRadius, margin });
    assert.ok(rig.cells.length > 40, `Floor ${floorNum} should generate rich greeble cells, got ${rig.cells.length}`);
    assert.equal(rig.stats.totalInstances, rig.cells.length);
    assert.ok(rig.stats.macroCount > 0 && rig.stats.mesoCount > 0 && rig.stats.microCount > 0);

    for (const c of rig.cells) {
      // Check against EVERY room centerline
      for (const rm of graph.rooms) {
        assert.equal(
          verifyGreebleClearance(c.worldPos, c.halfExtent, rm, shipRadius, margin),
          true,
          `Floor ${floorNum} greeble (${c.kind}) encroached on room ${rm.id}`
        );
      }
      // Check against EVERY tunnel centerline
      for (const ed of graph.edges) {
        assert.equal(
          verifyGreebleClearance(c.worldPos, c.halfExtent, ed, shipRadius, margin),
          true,
          `Floor ${floorNum} greeble (${c.kind}) encroached on tunnel edge ${ed.id}`
        );
      }
    }

    // Smoke-test update() and dispose() without WebGL context
    const frameCounts = rig.update(maze.startPos, 1.25, { lodRadiusScale: 1.0, maxTier: 2 });
    assert.ok(frameCounts.activeMacro > 0);
    rig.dispose();
  }
});
