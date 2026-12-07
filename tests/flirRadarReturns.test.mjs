import test from 'node:test';
import assert from 'node:assert/strict';

import {
  FLIR_RADAR_CFG,
  FLIR_RADAR_SWEEP_RPS,
  computeFlirSweepNorm,
  computeTargetBearingNorm,
  didRadarSweepCross,
  computePhosphorDecay,
  createFlirRadarState,
  stepFlirRadarReturns,
  drawFlirRadarReturns
} from '../src/vfx/flirRadarReturns.js';
import { createPostFxState, stepPostFxState } from '../src/vfx/PixiPostShaders.js';

test('computeFlirSweepNorm and didRadarSweepCross match clockwise sweep angles including 1->0 wraparound', () => {
  // At t=0 beam starts at East (0.0); quarter revolution later it points South (0.25)
  const tQuarter = 0.25 / FLIR_RADAR_SWEEP_RPS;
  assert.ok(Math.abs(computeFlirSweepNorm(0) - 0) < 1e-6);
  assert.ok(Math.abs(computeFlirSweepNorm(tQuarter) - 0.25) < 1e-6);

  assert.ok(Math.abs(computeTargetBearingNorm(100, 0) - 0.0) < 1e-6);   // East
  assert.ok(Math.abs(computeTargetBearingNorm(0, 100) - 0.25) < 1e-6);  // South
  assert.ok(Math.abs(computeTargetBearingNorm(-100, 0) - 0.5) < 1e-6);  // West
  assert.ok(Math.abs(computeTargetBearingNorm(0, -100) - 0.75) < 1e-6); // North

  // Normal crossing: beam advances 0.10 -> 0.14
  const hitLag = didRadarSweepCross(0.10, 0.14, 0.12, 0.04);
  assert.ok(hitLag >= 0 && Math.abs(hitLag - 0.02) < 1e-6);
  assert.equal(didRadarSweepCross(0.10, 0.14, 0.08, 0.04), -1, 'already behind sweep step');
  assert.equal(didRadarSweepCross(0.10, 0.14, 0.16, 0.04), -1, 'ahead of sweep');

  // Wraparound crossing: beam advances 0.98 -> 0.02 (delta=0.04)
  const wrapA = didRadarSweepCross(0.98, 0.02, 0.99, 0.04);
  const wrapB = didRadarSweepCross(0.98, 0.02, 0.01, 0.04);
  assert.ok(wrapA >= 0 && Math.abs(wrapA - 0.03) < 1e-6);
  assert.ok(wrapB >= 0 && Math.abs(wrapB - 0.01) < 1e-6);
  assert.equal(didRadarSweepCross(0.98, 0.02, 0.04, 0.04), -1);
});

test('stepFlirRadarReturns paints every enemy sequentially as the clockwise sweep crosses them and fades via P7/P39 phosphor decay', () => {
  const st = createFlirRadarState();
  const eastMig = { id: 'e_east', x: 180, y: 0, r: 18, hp: 50, plane: 1 };      // bearing 0.00 (East)
  const southMig = { id: 'e_south', x: 0, y: 200, r: 18, hp: 50, plane: 1 };    // bearing 0.25 (South)
  const westShip = { id: 'e_west', x: -220, y: 0, r: 34, hp: 200, plane: 0, type: 'ship' }; // bearing 0.50 (West, off-plane)
  const northBoss = {
    id: 'e_north_boss',
    type: 'boss',
    x: 0,
    y: -210,
    r: 86,
    hp: 3000,
    plane: 1,
    isMultiPartBear: true,
    bearSys: {
      enraged: false,
      turrets: [
        { id: 't_port', hp: 200, destroyed: false, wx: -45, wy: -210 },
        { id: 't_dead', hp: 0, destroyed: true, wx: 45, wy: -210 }
      ]
    }
  };
  const enemies = [eastMig, southMig, westShip, northBoss];

  // Step through a full 360-degree revolution (~3.6s) in 50ms increments
  let t = 0.05;
  let totalPainted = 0;
  for (let step = 0; step < 75; step++) {
    totalPainted += stepFlirRadarReturns(st, {
      active: true,
      time: t,
      dt: 0.05,
      enemies,
      camX: 0,
      camY: 0,
      W: 1280,
      H: 720,
      playerPlane: 1
    });
    t += 0.05;
  }

  assert.ok(totalPainted >= 5, `expected all 4 enemies + 1 living boss turret painted (got ${totalPainted})`);
  assert.ok(st.returns.some((r) => r.rcs === 'boss'), 'boss produces a high-RCS boss phosphor return');
  assert.ok(st.returns.some((r) => r.rcs === 'subsystem'), 'living boss turret produces a subsystem phosphor ping');
  assert.ok(st.returns.some((r) => r.rcs === 'heavy' && !r.samePlane), 'off-altitude ship is tracked with samePlane=false');

  // Verify dual-stage phosphor decay curve (bright initial flash -> smooth long emerald persistence -> 0)
  const fresh = computePhosphorDecay(0.02, FLIR_RADAR_CFG.persistSec);
  const mid = computePhosphorDecay(1.4, FLIR_RADAR_CFG.persistSec);
  const expired = computePhosphorDecay(FLIR_RADAR_CFG.persistSec + 0.1, FLIR_RADAR_CFG.persistSec);
  assert.ok(fresh.flash > 0.85 && fresh.persist > 0.98);
  assert.ok(mid.flash < 0.01 && mid.persist > 0.35 && mid.persist < 0.65);
  assert.equal(expired.total, 0);

  // Verify switching out of FLIR mode clears returns immediately in O(1)
  stepFlirRadarReturns(st, { active: false, time: t, dt: 0.05, enemies });
  assert.equal(st.returns.length, 0);
  assert.equal(st.initialized, false);
});

test('drawFlirRadarReturns renders glowing green additive curved phosphor arcs and honors clockTime sync in PixiPostShaders', () => {
  const st = createFlirRadarState();
  const boss = { id: 'b1', type: 'boss', x: 160, y: 120, r: 80, hp: 2500, plane: 1 };
  const mig = { id: 'm1', x: 180, y: 80, r: 18, hp: 50, plane: 1 };

  // Initialize just ahead of the targets, then sweep across them
  stepFlirRadarReturns(st, { active: true, time: 0.02, dt: 0.02, enemies: [boss, mig], camX: 0, camY: 0, W: 1280, H: 720, playerPlane: 1 });
  // Advance past bearing ~0.10..0.12 (East-Southeast)
  let painted = 0;
  for (let i = 1; i <= 15; i++) {
    painted += stepFlirRadarReturns(st, {
      active: true,
      time: 0.02 + i * 0.04,
      dt: 0.04,
      enemies: [boss, mig],
      camX: 0,
      camY: 0,
      W: 1280,
      H: 720,
      playerPlane: 1
    });
  }
  assert.ok(painted >= 2, `expected both boss and mig swept (painted=${painted})`);

  let arcs = 0;
  let fills = 0;
  let strokes = 0;
  let composite = null;
  const mockGrad = { addColorStop() {} };
  const mockCtx = {
    globalCompositeOperation: 'source-over',
    save() {},
    restore() {},
    translate() {},
    setLineDash() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arc() { arcs++; },
    fill() { fills++; composite = this.globalCompositeOperation; },
    stroke() { strokes++; composite = this.globalCompositeOperation; },
    createRadialGradient() { return mockGrad; },
    createLinearGradient() { return mockGrad; }
  };

  drawFlirRadarReturns(mockCtx, st, { time: 0.62, camX: 0, camY: 0, W: 1280, H: 720 });
  assert.equal(composite, 'lighter', 'phosphor returns render with additive CRT glow blending');
  assert.ok(arcs >= 4, `expected curved PPI radar arc draws (got ${arcs})`);
  assert.ok(fills >= 2 && strokes >= 4, 'draws radial phosphor blooms and glowing arc strokes');

  // Verify PixiPostShaders clockTime keeps WebGL2 sweep time locked verbatim
  const pf = createPostFxState();
  stepPostFxState(pf, 0.016, { opticsMode: 'flir', clockTime: 12.345 });
  assert.equal(pf.time, 12.345);
});
