import test from 'node:test';
import assert from 'node:assert/strict';

import {
  computeBoardLayout,
  createCicPhosphorState,
  resetCicPhosphorState,
  renderPitBossBoard
} from '../src/pitboss/pitBossRenderer.js';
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
    rect: noop,
    clip: noop,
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

test('computeBoardLayout fits compact corner CIC radar minimap cleanly without clipping 28x19 grid and supports pan/zoom', () => {
  const compact = computeBoardLayout(236, 134);
  assert.equal(compact.isCompact, true);
  assert.ok(compact.hexSize >= 3.5 && compact.hexSize <= 18, `compact hexSize=${compact.hexSize}`);
  assert.ok(compact.boardW <= 236 && compact.boardH <= 134, 'entire 28x19 grid fits inside corner radar minimap');

  const hero = computeBoardLayout(920, 700);
  assert.equal(hero.isCompact, false);
  assert.ok(hero.hexSize > compact.hexSize);

  const zoomed = computeBoardLayout(920, 700, 28, 19, { zoom: 1.8, panX: 120, panY: -60 });
  assert.ok(zoomed.hexSize > hero.hexSize * 1.7);
  assert.ok(zoomed.bezel.w === hero.bezel.w && zoomed.bezel.h === hero.bezel.h, 'CRT bezel frame stays pinned while zooming');
});

test('CIC player-side AN/SPS-48E P39 phosphor sweep paints hostile aircraft and carrier returns over full revolution', () => {
  const match = createPitBossMatch({
    format: '2v2',
    p1Cards: getDefaultLoanerSquad('2v2', 'p1'),
    p2Cards: getDefaultLoanerSquad('2v2', 'p2'),
    seed: 1986
  });
  const ctx = createMockCanvasCtx();
  const cicPhosphorState = createCicPhosphorState();

  // Step through one complete ~4s radar rotation at 20Hz
  let peakReturns = 0;
  let sawHostileUnit = false;
  let sawHostileCarrier = false;
  for (let i = 0; i <= 80; i++) {
    const t = i * 0.05;
    renderPitBossBoard(ctx, 940, 700, match, {
      mode: 'plot',
      playerSide: 'p1',
      cicPhosphorState,
      cicPhosphorEnabled: true
    }, t);
    peakReturns = Math.max(peakReturns, cicPhosphorState.returns.length);
    if (cicPhosphorState.returns.some((r) => r.isHostile && r.rcs !== 'carrier')) sawHostileUnit = true;
    if (cicPhosphorState.returns.some((r) => r.rcs === 'carrier')) sawHostileCarrier = true;
  }

  assert.ok(peakReturns >= 3, `expected at least 3 phosphor returns painted, got ${peakReturns}`);
  assert.equal(sawHostileUnit, true, 'should paint hostile aircraft P39 phosphor arcs');
  assert.equal(sawHostileCarrier, true, 'should paint hostile Carrier Task Force high-RCS return');

  // Verify AN/SPS-67 Amber Filter & Night-Watch Dim modes + live EBL hoverHex vector render cleanly
  renderPitBossBoard(ctx, 940, 700, match, {
    mode: 'plot',
    playerSide: 'p1',
    hoverHex: { col: 11, row: 3 },
    cicPhosphorState,
    cicRadarMode: 'amber',
    cicPhosphorEnabled: true
  }, 4.2);
  renderPitBossBoard(ctx, 940, 700, match, {
    mode: 'plot',
    playerSide: 'p1',
    hoverHex: { col: 11, row: 3 },
    cicPhosphorState,
    cicRadarMode: 'dim',
    cicPhosphorEnabled: false
  }, 4.3);

  resetCicPhosphorState(cicPhosphorState);
  assert.equal(cicPhosphorState.returns.length, 0);
  assert.equal(cicPhosphorState.initialized, false);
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

test('Wave 2 Battle Chess FX: E-2C Beat 0 P39 phosphor visor, F-14 swept-wing snap, hitstop & Panavision kill flares', () => {
  const match = createPitBossMatch({
    format: '2v2',
    p1Cards: getDefaultLoanerSquad('2v2', 'p1'),
    p2Cards: getDefaultLoanerSquad('2v2', 'p2'),
    seed: 1986
  });
  const fx = createOceanStageFx();
  const ctx = createMockCanvasCtx();
  const p1 = match.units.find((u) => u.side === 'p1');
  const p2 = match.units.find((u) => u.side === 'p2');

  // 1. E-2C Beat 0 APS-138 Phosphor Paint Cone excites P39 curved PPI returns & raises phosphor visor glaze
  renderPitBossOceanStage(ctx, 1340, 780, match, {
    mode: 'replay',
    playerSide: 'p1',
    replayTurn: 1,
    replayEventIdx: 0,
    activeReplayEvent: {
      beat: 'BEAT 0',
      type: 'ruler_cone',
      specialId: 'aps138_paint_cone',
      side: 'p1',
      origin: { col: p1.col, row: p1.row },
      angleRad: 0,
      rangeUnits: 7.5,
      halfAngleDeg: 32,
      hexes: [{ col: p2.col, row: p2.row }],
      affected: [p2.id]
    }
  }, fx, 0.12, 1.0);

  assert.ok(fx.phosphorPings.length >= 1, 'should spawn E-2C P39 phosphor ping on painted hostile');
  assert.ok(fx.phosphorVisorAlpha > 0.25, `should raise P39 CRT visor alpha, got ${fx.phosphorVisorAlpha}`);

  // 2. F-14 Swept-Wing Snap Ace Trait triggers sweptSnapTimer & Mach anamorphic flare
  renderPitBossOceanStage(ctx, 1340, 780, match, {
    mode: 'replay',
    playerSide: 'p1',
    replayTurn: 1,
    replayEventIdx: 1,
    activeReplayEvent: {
      beat: 'BEAT 2.5',
      type: 'time_trait',
      unitId: p1.id,
      traitId: 'swept_wing_snap',
      from: { col: p1.col, row: p1.row, altitude: p1.altitude, facing: p1.facing },
      to: { col: p1.col + 1, row: p1.row, altitude: p1.altitude, facing: p1.facing }
    }
  }, fx, 0.05, 1.3);

  assert.ok(fx.unitKinematics.get(p1.id).sweptSnapTimer > 0.5, 'should activate F-14 sweptSnapTimer');
  assert.ok(fx.anamorphicFlares.length >= 1, 'should spawn Mach anamorphic lens flare');

  // 3. Crit + SPLASHED missile kill triggers hitstop & Panavision horizontal kill flare upon impact
  fx.anamorphicFlares.length = 0;
  renderPitBossOceanStage(ctx, 1340, 780, match, {
    mode: 'replay',
    playerSide: 'p1',
    replayTurn: 1,
    replayEventIdx: 2,
    activeReplayEvent: {
      beat: 'BEAT 3B',
      type: 'attack',
      attackerId: p1.id,
      targetId: p2.id,
      from: { col: p1.col, row: p1.row, altitude: p1.altitude },
      to: { col: p2.col, row: p2.row, altitude: p2.altitude },
      weaponKind: 'ir_missile',
      hit: true,
      crit: { label: 'WING SPAR SHEAR' },
      splashed: true,
      flareSaved: false,
      roll: { d1: 6, d2: 6, total: 12 },
      targetTN: 7,
      damage: 45
    }
  }, fx, 0.016, 2.0);

  // Advance missile flight to impact (~0.65s)
  for (let i = 0; i < 16; i++) {
    renderPitBossOceanStage(ctx, 1340, 780, match, {
      mode: 'replay',
      playerSide: 'p1',
      replayTurn: 1,
      replayEventIdx: 2,
      activeReplayEvent: null
    }, fx, 0.05, 2.1 + i * 0.05);
  }
  assert.ok(fx.anamorphicFlares.length >= 1, 'SPLASHED/CRIT missile impact should spawn 1986 Panavision anamorphic kill flare');
  assert.ok(fx.wrecks.length >= 1, 'SPLASHED kill should create Indian Ocean splashdown wreck ring');
});
