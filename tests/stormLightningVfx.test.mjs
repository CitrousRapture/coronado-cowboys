import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveStormLightningConfig,
  evalLightningEnvelope,
  buildJaggedBoltPath,
  worldToSeaFlashPos,
  createStormLightningController
} from '../src/vfx/stormLightningVfx.js';

test('resolveStormLightningConfig activates only for Z3 and Z4 ocean storms, keeping Night Ops and Hormuz clear', () => {
  assert.equal(resolveStormLightningConfig({ theme: 'ocean', distNM: 8 }).active, false);
  assert.equal(resolveStormLightningConfig({ theme: 'ocean', distNM: 24 }).active, false);
  assert.equal(resolveStormLightningConfig({ theme: 'hormuz', distNM: 60, usesRingZones: false }).active, false);
  assert.equal(resolveStormLightningConfig({ theme: 'ocean', distNM: 60, isNight: true }).active, false);
  assert.equal(resolveStormLightningConfig({ theme: 'area51', distNM: 90 }).active, false);

  const z3 = resolveStormLightningConfig({ theme: 'ocean', distNM: 48 });
  assert.equal(z3.active, true);
  assert.equal(z3.isZ4, false);
  // Cold electric blue-white (B > R)
  assert.ok(z3.col[2] > z3.col[0]);

  const z4 = resolveStormLightningConfig({ theme: 'ocean', distNM: 86 });
  assert.equal(z4.active, true);
  assert.equal(z4.isZ4, true);
  // Searing crimson-white (R > B) and faster storm cadence than Z3
  assert.ok(z4.col[0] > z4.col[2]);
  assert.ok(z4.minGap < z3.minGap);
});

test('evalLightningEnvelope produces double-flicker restrike profile and decays cleanly to zero', () => {
  assert.equal(evalLightningEnvelope(-0.01, 0.45), 0);
  const peak1 = evalLightningEnvelope(0.032, 0.45);
  const dip = evalLightningEnvelope(0.088, 0.45);
  const restrike = evalLightningEnvelope(0.132, 0.45);
  const tail = evalLightningEnvelope(0.35, 0.45);
  assert.ok(peak1 > 0.95);
  assert.ok(dip < 0.35);
  assert.ok(restrike > dip + 0.4);
  assert.ok(tail > 0 && tail < restrike);
  assert.equal(evalLightningEnvelope(0.46, 0.45), 0);
});

test('buildJaggedBoltPath preserves exact endpoints and generates expected subdivided segments', () => {
  const pts = buildJaggedBoltPath(10, 20, 110, 220, 20, 3, () => 0.75);
  assert.equal(pts.length, Math.pow(2, 3) + 1);
  assert.deepEqual(pts[0], { x: 10, y: 20 });
  assert.deepEqual(pts[pts.length - 1], { x: 110, y: 220 });
});

test('worldToSeaFlashPos maps Canvas 2D world coordinates to WebGL centered Y-up space', () => {
  const [gx, gy] = worldToSeaFlashPos(250, -100, 100, 50, 500);
  assert.ok(Math.abs(gx - 0.3) < 1e-6);
  assert.ok(Math.abs(gy - 0.3) < 1e-6);
});

test('createStormLightningController triggers strikes automatically in Z3/Z4 and decays cleanly', () => {
  const ctrl = createStormLightningController({ rng: () => 0.3 });
  // Quiet in Z1
  for (let i = 0; i < 40; i++) {
    const f = ctrl.step({ time: i * 0.05, dt: 0.05, theme: 'ocean', distNM: 5, W: 960, H: 540 });
    assert.equal(f.flashAmt, 0);
  }

  // Enter Z3 storm: strike fires within ~1.2s
  let peakFlash = 0;
  for (let i = 0; i < 40; i++) {
    const f = ctrl.step({ time: 2.0 + i * 0.05, dt: 0.05, theme: 'ocean', distNM: 50, camX: 0, camY: -7000, W: 960, H: 540 });
    if (f.flashAmt > peakFlash) peakFlash = f.flashAmt;
  }
  assert.ok(peakFlash > 0.4, `expected storm flash > 0.4, got ${peakFlash}`);

  // Manual Z4 strike produces crimson-tinted flash
  ctrl.triggerStrike({ camX: 0, camY: -12000, W: 960, H: 540, isZ4: true, forceKind: 'fork' });
  const z4Flash = ctrl.step({ time: 5.0, dt: 0.032, theme: 'ocean', distNM: 90, camX: 0, camY: -12000, W: 960, H: 540 });
  assert.ok(z4Flash.flashAmt > 0.8);
  assert.ok(z4Flash.flashCol[0] > z4Flash.flashCol[2]);
});
