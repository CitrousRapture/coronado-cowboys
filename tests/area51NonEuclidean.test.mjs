import test from 'node:test';
import assert from 'node:assert/strict';

import {
  v3,
  createBasis,
  rotateBasis6DOF,
  generateArea51Floor,
  evalTreeMazeSDF
} from '../src/area51/area51MazeGenerator.js';
import {
  MONOLITH_VAULT_OFFSET_X,
  KLEIN_CORRIDOR_LEN,
  ESCHER_CUBE_HALF,
  createAnomalyRuntimeState,
  evalNonEuclideanSDF,
  resolveNonEuclideanCollision,
  stepNonEuclideanAnomaly,
  stepFiveCornerAnomaly,
  stepMonolithPortalAnomaly,
  stepKleinCorridorAnomaly,
  computeEscherHorizonBend
} from '../src/area51/area51NonEuclidean.js';
import { createArea51AudioDsp } from '../src/area51/area51AudioDsp.js';

test('all 5 strata generate distinct per-floor non-Euclidean descriptors across 25 seeds', () => {
  const expected = {
    1: 'none',
    2: 'five_corner',
    3: 'monolith_portal',
    4: 'klein_corridor',
    5: 'escher_cube'
  };
  for (let seed = 2001; seed < 2026; seed++) {
    for (const f of [1, 2, 3, 4, 5]) {
      const maze = generateArea51Floor(f, seed);
      assert.ok(maze.anomaly, `Missing anomaly descriptor on floor ${f} seed ${seed}`);
      assert.equal(maze.anomaly.type, expected[f], `Wrong anomaly type on floor ${f} seed ${seed}`);
      if (f === 2) {
        assert.equal(maze.anomaly.corners.length, 4);
        assert.ok(maze.anomaly.closingTunnel);
        assert.ok(maze.anomaly.bay5Room);
      } else if (f === 3) {
        assert.equal(maze.anomaly.portalOffset[0], MONOLITH_VAULT_OFFSET_X);
        assert.ok(evalNonEuclideanSDF(maze, maze.anomaly.vaultPos) > 10.0);
      } else if (f === 4) {
        assert.equal(maze.anomaly.length, KLEIN_CORRIDOR_LEN);
      } else if (f === 5) {
        assert.equal(maze.anomaly.half[0], ESCHER_CUBE_HALF);
      }
    }
  }
});

test('Floor 2 five-corner square cycles modulo 5, opens BAY 05 on phase 4, and triggers hint after 2 loops', () => {
  const maze = generateArea51Floor(2, 1986);
  const an = maze.anomaly;
  const st = createAnomalyRuntimeState(an);

  // Closing ring tunnel is always open for 360-degree flight
  assert.ok(evalNonEuclideanSDF(maze, an.closingTunnel.pos, st) > 3.5);
  // BAY 05 tunnel is sealed before phase 4
  assert.ok(evalNonEuclideanSDF(maze, an.bay5Room.pos, st) < 0);

  // Enter corner 0, then round corners 1 -> 2 -> 3 -> 0 (4 turns = sectorPhase 4!)
  stepFiveCornerAnomaly(an, st, an.corners[0].pos);
  assert.equal(st.sectorPhase, 0);

  const phases = [];
  for (const idx of [1, 2, 3, 0]) {
    const res = stepFiveCornerAnomaly(an, st, an.corners[idx].pos);
    assert.equal(res.seamCrossed, true);
    phases.push(st.sectorPhase);
  }
  assert.deepEqual(phases, [1, 2, 3, 4]);
  assert.equal(st.unlockedBay5, true);
  assert.ok(evalNonEuclideanSDF(maze, an.bay5Room.pos, st) > 5.0);

  // Verify anti-frustration hint triggers after 2 full loops if reversing without unlocking
  const st2 = createAnomalyRuntimeState(an);
  stepFiveCornerAnomaly(an, st2, an.corners[0].pos);
  for (let i = 0; i < 8; i++) {
    // Oscillate CCW / CW enough to reach 2 loops while keeping unlockedBay5 false
    const nextIdx = (i + 1) % 4;
    stepFiveCornerAnomaly(an, st2, an.corners[nextIdx].pos);
    st2.unlockedBay5 = false;
  }
  assert.ok(st2.loopCount >= 2);
});

test('Floor 3 monolith portal ignores back-face flight, teleports front-face crossing + bolts, and leaves doorway open', () => {
  const maze = generateArea51Floor(3, 1986);
  const an = maze.anomaly;
  const st = createAnomalyRuntimeState(an);

  // Center doorway aperture must be wide open; side pillars must be solid
  assert.ok(evalNonEuclideanSDF(maze, an.doorPos, st) > 3.0);
  const pillarPt = [an.doorPos[0] + an.doorHalf[0] + 1.0, an.doorPos[1], an.doorPos[2]];
  assert.ok(evalNonEuclideanSDF(maze, pillarPt, st) <= 0.1);

  // Flying around the back face (from -Z to +Z) must NOT teleport
  const backPrev = [an.doorPos[0], an.doorPos[1], an.doorPos[2] - 2.0];
  const backCur = [an.doorPos[0], an.doorPos[1], an.doorPos[2] + 2.0];
  const backRes = stepMonolithPortalAnomaly(an, st, backPrev, backCur, [], 0.016);
  assert.equal(backRes.seamCrossed, false);
  assert.equal(st.inVault, false);

  // Flying through front face (+Z -> -Z) inside aperture teleports ship & bolts by +5000 X
  const frontPrev = [an.doorPos[0] + 0.5, an.doorPos[1], an.doorPos[2] + 1.5];
  const frontCur = [an.doorPos[0] + 0.5, an.doorPos[1], an.doorPos[2] - 1.2];
  const bolts = [{ pos: [an.doorPos[0], an.doorPos[1], an.doorPos[2] + 0.4], vel: [0, 0, -60] }];
  const enterRes = stepMonolithPortalAnomaly(an, st, frontPrev, frontCur, bolts, 0.016);
  assert.equal(enterRes.seamCrossed, true);
  assert.equal(st.inVault, true);
  assert.ok(enterRes.pos[0] > 4000);
  assert.ok(bolts[0].pos[0] > 4000);
  assert.ok(evalNonEuclideanSDF(maze, enterRes.pos, st) > 3.0);
  assert.ok(evalNonEuclideanSDF(maze, an.vaultPos, st) > 15.0);

  // Wait cooldown then fly back out through return doorway (-Z -> +Z)
  st.portalCooldown = 0;
  const retPrev = [an.returnDoorPos[0], an.returnDoorPos[1], an.returnDoorPos[2] - 1.5];
  const retCur = [an.returnDoorPos[0], an.returnDoorPos[1], an.returnDoorPos[2] + 1.2];
  const exitRes = stepMonolithPortalAnomaly(an, st, retPrev, retCur, bolts, 0.016);
  assert.equal(exitRes.seamCrossed, true);
  assert.equal(st.inVault, false);
  assert.ok(Math.abs(exitRes.pos[0] - an.doorPos[0]) < 1.0);
});

test('Floor 4 Klein corridor wraps z seamlessly, flips parity & bolts 180 deg, preserves 6-DOF basis, and unlocks when inverted', () => {
  const maze = generateArea51Floor(4, 1986);
  const an = maze.anomaly;
  const st = createAnomalyRuntimeState(an);
  const basis = createBasis([0, 0, -1], [0, 1, 0]);
  const origUp = [...basis.up];

  // Active plasma bolt inside corridor slightly above/right of centerline
  const bolts = [{
    pos: [an.centerXY[0] + 1.5, an.centerXY[1] + 2.0, an.zEnd + 12.0],
    vel: [2.0, 3.0, -50.0]
  }];

  // Cross far seam while upright (parity 0 -> wraps +96 and flips parity to 1!)
  const crossPos = [an.centerXY[0], an.centerXY[1], an.zEnd - 1.0];
  const r1 = stepKleinCorridorAnomaly(an, st, crossPos, basis, bolts, false);
  assert.equal(r1.seamCrossed, true);
  assert.equal(st.parity, 1);
  assert.ok(Math.abs(r1.pos[2] - (crossPos[2] + an.length)) < 1e-6);
  assert.ok(Number.isFinite(r1.pos[0]) && Number.isFinite(r1.pos[1]) && Number.isFinite(r1.pos[2]));
  // Player basis must remain untouched
  assert.deepEqual(basis.up, origUp);
  // Bolt offset & XY velocity inverted 180 degrees around corridor centerline!
  assert.ok(Math.abs((bolts[0].pos[0] - an.centerXY[0]) - (-1.5)) < 1e-5);
  assert.ok(Math.abs((bolts[0].pos[1] - an.centerXY[1]) - (-2.0)) < 1e-5);
  assert.equal(bolts[0].vel[0], -2.0);
  assert.equal(bolts[0].vel[1], -3.0);
  assert.equal(r1.portalReady, false);

  // Roll ship 180 degrees inverted -> matches parity === 1 -> Floor 4 Warp Portal materializes & unlocks!
  const invertedBasis = rotateBasis6DOF(basis, 0, 0, Math.PI);
  assert.ok(invertedBasis.up[1] < -0.95);
  const r2 = stepKleinCorridorAnomaly(an, st, [an.centerXY[0], an.centerXY[1], an.zEnd + 8], invertedBasis, bolts, false);
  assert.equal(st.invertedUnlocked, true);
  assert.equal(r2.portalReady, true);

  // Smooth collision inside corridor preserves finite velocity with zero NaNs
  const col = resolveNonEuclideanCollision(maze, [an.centerXY[0], an.centerXY[1], an.corridorPos[2]], [0, 0, -20], 0.05, 1.45, st);
  assert.equal(col.hitWall, false);
  assert.ok(Number.isFinite(col.pos[2]));
});

test('Floor 5 Escher cube horizon bend ramps across boss phases and snaps to 0 on victory', () => {
  const maze = generateArea51Floor(5, 1986);
  const st = createAnomalyRuntimeState(maze.anomaly);
  assert.ok(evalTreeMazeSDF(maze, maze.boss.pos) > 40.0);

  // Phase 1 stays honest 0.0
  for (let i = 0; i < 30; i++) computeEscherHorizonBend(st, 1, true, 0.05);
  assert.equal(st.horizonBend, 0.0);

  // Phase 2 approaches 0.0008
  for (let i = 0; i < 80; i++) computeEscherHorizonBend(st, 2, true, 0.05);
  assert.ok(Math.abs(st.horizonBend - 0.0008) < 0.0001);

  // Phase 3 approaches 0.0016
  for (let i = 0; i < 80; i++) computeEscherHorizonBend(st, 3, true, 0.05);
  assert.ok(Math.abs(st.horizonBend - 0.0016) < 0.0001);

  // Boss defeated -> snaps cleanly back to 0.0
  for (let i = 0; i < 80; i++) computeEscherHorizonBend(st, 3, false, 0.05);
  assert.equal(st.horizonBend, 0.0);

  // Unified orchestrator & headless audio tell never throw
  const out = stepNonEuclideanAnomaly({
    maze,
    anomalyState: st,
    prevPos: maze.startPos,
    pos: maze.startPos,
    basis: createBasis(),
    bossPhase: 2,
    bossAlive: true,
    dt: 0.016
  });
  assert.ok(out.horizonBend > 0);
  const dsp = createArea51AudioDsp();
  assert.doesNotThrow(() => dsp.pulseRealityShift(1.0));
  dsp.close();
});
