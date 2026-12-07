import test from 'node:test';
import assert from 'node:assert/strict';

import {
  clearWingtipVortexBuffer,
  computeCockpitGLoad,
  createShellCasingPool,
  createWingtipVortexBuffer,
  drawCockpitEdgeHud,
  spawnShellCasing,
  stepAndDrawShellCasings,
  updateAndDrawWingtipVortices
} from '../src/vfx/cockpitFlavorVfx.js';

function makeMockCtx() {
  const ops = [];
  return {
    ops,
    save() { ops.push('save'); },
    restore() { ops.push('restore'); },
    beginPath() { ops.push('beginPath'); },
    moveTo() { ops.push('moveTo'); },
    lineTo() { ops.push('lineTo'); },
    stroke() { ops.push('stroke'); },
    fill() { ops.push('fill'); },
    arc() { ops.push('arc'); },
    fillRect() { ops.push('fillRect'); },
    fillText(txt) { ops.push(`text:${txt}`); },
    translate() {},
    rotate() {},
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    font: '',
    textAlign: 'left'
  };
}

test('computeCockpitGLoad scales cleanly with turn rate, speed, afterburner, and super', () => {
  const level = computeCockpitGLoad({ turnRateRad: 0, speedMult: 1.0, abActive: false });
  assert.equal(level.displayG, 1.0);
  assert.equal(level.norm, 0);

  const hardTurn = computeCockpitGLoad({ turnRateRad: 3.6, speedMult: 1.2, abActive: true });
  assert.ok(hardTurn.displayG > 5.5 && hardTurn.displayG <= 9.2);
  assert.ok(hardTurn.norm > 0.5 && hardTurn.norm <= 1.0);
});

test('wingtip vortices sample, taper, draw, and clear cleanly', () => {
  const buf = createWingtipVortexBuffer(12);
  const ctx = makeMockCtx();

  for (let i = 0; i < 6; i++) {
    updateAndDrawWingtipVortices(ctx, buf, {
      x: i * 12,
      y: i * 6,
      angle: 0.4,
      dt: 0.02,
      gNorm: 0.75,
      abActive: true
    });
  }
  assert.ok(buf.port.length >= 4 && buf.stbd.length >= 4);
  assert.ok(ctx.ops.includes('stroke'));

  clearWingtipVortexBuffer(buf);
  assert.equal(buf.port.length, 0);
  assert.equal(buf.stbd.length, 0);

  // Scaled-down wingman vortices
  const wingBuf = createWingtipVortexBuffer(12);
  const wingCtx = makeMockCtx();
  for (let i = 0; i < 6; i++) {
    updateAndDrawWingtipVortices(wingCtx, wingBuf, {
      x: i * 10,
      y: i * 5,
      angle: 0.4,
      dt: 0.02,
      gNorm: 0.8,
      abActive: true,
      wingSpan: 13.6,
      scale: 0.62
    });
  }
  assert.ok(wingBuf.port.length >= 4 && wingBuf.stbd.length >= 4, 'scaled wingman vortices populate both wingtip buffers');
  assert.ok(wingCtx.ops.includes('stroke'), 'scaled wingman vortices render cleanly');
});

test('shell casing pool caps items, steps physics, draws glinting rects, and expires cleanly', () => {
  const pool = createShellCasingPool(10);
  for (let i = 0; i < 15; i++) {
    spawnShellCasing(pool, { x: 100, y: 200, angle: -Math.PI / 2, plane: 0, jetVx: 0, jetVy: -150 });
  }
  assert.equal(pool.items.length, 10);

  const ctx = makeMockCtx();
  stepAndDrawShellCasings(ctx, pool, { dt: 0.05, planeIdx: 0, stepPhysics: true, planeAlpha: 1 });
  assert.ok(ctx.ops.includes('fillRect'));

  for (let i = 0; i < 20; i++) {
    stepAndDrawShellCasings(null, pool, { dt: 0.06, planeIdx: 0, stepPhysics: true });
  }
  assert.equal(pool.items.length, 0);
});

test('drawCockpitEdgeHud renders optics-specific stamps and skips cleanly in crisp mode', () => {
  const crispCtx = makeMockCtx();
  drawCockpitEdgeHud(crispCtx, { W: 1280, H: 720, opticsMode: 'crisp' });
  assert.equal(crispCtx.ops.length, 0);

  const flirCtx = makeMockCtx();
  drawCockpitEdgeHud(flirCtx, { W: 1280, H: 720, opticsMode: 'flir', mach: 1.42, displayG: 5.2, altBlend: 0.9 });
  assert.ok(flirCtx.ops.some((op) => op.includes('FLIR WHOT')));
  assert.ok(flirCtx.ops.some((op) => op.includes('ANG20')));

  const vhsCtx = makeMockCtx();
  drawCockpitEdgeHud(vhsCtx, { W: 1280, H: 720, opticsMode: 'vhs', time: 65, mach: 0.92, displayG: 1.4, altBlend: 0.0 });
  assert.ok(vhsCtx.ops.some((op) => op.includes('VF-142 GUN-CAM')));
  assert.ok(vhsCtx.ops.some((op) => op.includes('DECK')));
});
