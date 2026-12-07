import test from 'node:test';
import assert from 'node:assert/strict';

import { computeBoardLayout } from '../src/pitboss/pitBossRenderer.js';
import {
  computeTheaterWorldMetrics,
  createOceanStageFx,
  resetOceanStageFx,
  renderPitBossOceanStage
} from '../src/pitboss/pitBossOceanStage.js';
import { createPitBossMatch } from '../src/pitboss/pitBossEngine.js';
import { getDefaultLoanerSquad } from '../src/pitboss/pitBossUnits.js';

function createMockCanvasCtx() {
  const noop = () => {};
  const grad = { addColorStop: noop };
  return {
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    transform: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    quadraticCurveTo: noop,
    arc: noop,
    ellipse: noop,
    roundRect: noop,
    fillRect: noop,
    strokeRect: noop,
    fill: noop,
    stroke: noop,
    drawImage: noop,
    setLineDash: noop,
    fillText: noop,
    measureText: (t) => ({ width: String(t || '').length * 6 }),
    createLinearGradient: () => grad,
    createRadialGradient: () => grad
  };
}

test('computeBoardLayout fits compact corner CIC radar minimap cleanly without clipping 15x11 grid', () => {
  const compact = computeBoardLayout(236, 134);
  assert.equal(compact.isCompact, true);
  assert.ok(compact.hexSize >= 6.0 && compact.hexSize <= 18, `compact hexSize=${compact.hexSize}`);
  assert.ok(compact.boardW <= 236 && compact.boardH <= 134, 'entire 15x11 grid fits inside corner radar minimap');

  const hero = computeBoardLayout(920, 700);
  assert.equal(hero.isCompact, false);
  assert.ok(hero.hexSize > compact.hexSize);
});

test('renderPitBossOceanStage renders full-scale Level 1 Indian Ocean theater, missiles, flares, brass shells & cinema camera', () => {
  const match = createPitBossMatch({
    format: '2v2',
    p1Cards: getDefaultLoanerSquad('2v2', 'p1'),
    p2Cards: getDefaultLoanerSquad('2v2', 'p2'),
    seed: 1986
  });
  const metrics = computeTheaterWorldMetrics(match.map.cols, match.map.rows);
  assert.ok(metrics.worldW > 2000 && metrics.worldH > 1400, 'theater uses spacious real arcade world scale');

  const fx = createOceanStageFx();
  const ctx = createMockCanvasCtx();

  // Render full-screen overview -> camera centers cleanly on the Indian Ocean world
  const m1 = renderPitBossOceanStage(ctx, 1340, 780, match, { mode: 'plot', playerSide: 'p1' }, fx, 0.016, 1.0);
  assert.ok(m1 && m1.worldW === metrics.worldW);
  assert.ok(Math.abs(fx.camX - metrics.worldW * 0.5) < 1);
  assert.ok(Math.abs(fx.camY - metrics.worldH * 0.5) < 1);

  // Trigger a Battle Chess missile + decoy flare save event
  const p1 = match.units.find((u) => u.side === 'p1');
  const p2 = match.units.find((u) => u.side === 'p2');
  renderPitBossOceanStage(ctx, 1340, 780, match, {
    mode: 'replay',
    playerSide: 'p1',
    replayTurn: 1,
    replayEventIdx: 0,
    activeReplayEvent: {
      beat: 'BEAT 3B',
      type: 'attack',
      attackerId: p1.id,
      targetId: p2.id,
      from: { col: p1.col, row: p1.row, altitude: p1.altitude },
      to: { col: p2.col, row: p2.row, altitude: p2.altitude },
      weaponKind: 'ir_missile',
      hit: true,
      flareSaved: true,
      flareRoll: { d1: 4, d2: 5, total: 9 },
      roll: { d1: 5, d2: 4, total: 9 },
      targetTN: 7,
      damage: 0
    }
  }, fx, 0.016, 2.0);

  assert.ok(fx.missiles.length >= 1, 'should spawn animated missile projectile');
  assert.ok(fx.particles.some((p) => p.kind === 'flare'), 'should spawn decoy flare fan on flare save');
  assert.ok(fx.popups.length >= 1, 'should queue floating 2D6 dice popup');

  // Trigger a Vulcan gun attack -> verifies glinting M61 brass shell casings spawn!
  renderPitBossOceanStage(ctx, 1340, 780, match, {
    mode: 'replay',
    playerSide: 'p1',
    replayTurn: 1,
    replayEventIdx: 1,
    activeReplayEvent: {
      beat: 'BEAT 3B',
      type: 'attack',
      attackerId: p1.id,
      targetId: p2.id,
      from: { col: p1.col, row: p1.row, altitude: p1.altitude },
      to: { col: p2.col, row: p2.row, altitude: p2.altitude },
      weaponKind: 'gun',
      weaponId: 'vulcan',
      hit: true,
      flareSaved: false,
      roll: { d1: 6, d2: 5, total: 11 },
      targetTN: 7,
      damage: 24
    }
  }, fx, 0.016, 2.2);
  assert.ok(fx.tracers.length >= 5, 'should spawn staggered cannon tracer volley');
  assert.ok(fx.shellCasings.items.length >= 1, 'should eject glinting brass shell casings');

  resetOceanStageFx(fx);
  assert.equal(fx.missiles.length, 0);
  assert.equal(fx.particles.length, 0);
  assert.equal(fx.shellCasings.items.length, 0);
  assert.equal(fx.camInit, false);
});
