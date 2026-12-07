import test from 'node:test';
import assert from 'node:assert/strict';

import { computeBoardLayout } from '../src/pitboss/pitBossRenderer.js';
import {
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

test('computeBoardLayout fits compact docked CIC canvas without clipping 15x11 grid', () => {
  const compact = computeBoardLayout(420, 210);
  assert.equal(compact.isCompact, true);
  assert.ok(compact.hexSize >= 9.5 && compact.hexSize <= 18, `compact hexSize=${compact.hexSize}`);
  assert.ok(compact.boardW <= 420, `boardW=${compact.boardW} should fit inside 420`);
  assert.ok(compact.boardH <= 210, `boardH=${compact.boardH} should fit inside 210`);

  const hero = computeBoardLayout(920, 700);
  assert.equal(hero.isCompact, false);
  assert.ok(hero.hexSize > compact.hexSize);
});

test('renderPitBossOceanStage renders idle plotting, attack choreography, and snaps camera on viewport resize', () => {
  const match = createPitBossMatch({
    format: '2v2',
    p1Cards: getDefaultLoanerSquad('2v2', 'p1'),
    p2Cards: getDefaultLoanerSquad('2v2', 'p2'),
    seed: 1986
  });
  const fx = createOceanStageFx();
  const ctx = createMockCanvasCtx();

  // Render on dock size first, then swap to hero size -> camera must snap cleanly to new center
  const dockLayout = renderPitBossOceanStage(ctx, 420, 210, match, { mode: 'plot', playerSide: 'p1' }, fx, 0.016, 1.0);
  assert.ok(dockLayout && dockLayout.hexSize > 0);
  assert.equal(fx.camX, 210);
  assert.equal(fx.camY, 105);

  const heroLayout = renderPitBossOceanStage(ctx, 880, 680, match, { mode: 'plot', playerSide: 'p1' }, fx, 0.016, 1.05);
  assert.ok(heroLayout && heroLayout.hexSize > dockLayout.hexSize);
  assert.equal(fx.camX, 440);
  assert.equal(fx.camY, 340);

  // Trigger a Battle Chess missile + flare replay event and verify FX spawn & reset cleanly
  const p1 = match.units.find((u) => u.side === 'p1');
  const p2 = match.units.find((u) => u.side === 'p2');
  renderPitBossOceanStage(ctx, 880, 680, match, {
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

  resetOceanStageFx(fx);
  assert.equal(fx.missiles.length, 0);
  assert.equal(fx.particles.length, 0);
  assert.equal(fx.camInit, false);
});
