import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SPS67_RADAR_MODES,
  createCicRadarSettings,
  cycleRadarSetting,
  resolveSps67Dynamics,
  formatNtdsTrackNumber,
  classifyNtdsTrack,
  drawNtdsTrackSymbol,
  drawPassiveEsmStrobe
} from '../src/pitboss/pitBossRadarSymbology.js';
import {
  createCicPhosphorState,
  renderPitBossBoard
} from '../src/pitboss/pitBossRenderer.js';
import { createPitBossMatch } from '../src/pitboss/pitBossEngine.js';
import { getDefaultLoanerSquad } from '../src/pitboss/pitBossUnits.js';

function createMockCtx() {
  const calls = [];
  const noopGrad = () => ({ addColorStop() {} });
  return {
    calls,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    font: '10px monospace',
    textAlign: 'left',
    textBaseline: 'top',
    save() { calls.push('save'); },
    restore() { calls.push('restore'); },
    translate() {},
    rotate() {},
    scale() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arc() { calls.push('arc'); },
    rect() {},
    roundRect() {},
    clip() {},
    fill() { calls.push('fill'); },
    stroke() { calls.push('stroke'); },
    fillRect() { calls.push('fillRect'); },
    strokeRect() {},
    setLineDash() {},
    drawImage() { calls.push('drawImage'); },
    fillText(txt) { calls.push(`text:${txt}`); },
    measureText(txt) { return { width: String(txt || '').length * 6 }; },
    createLinearGradient: noopGrad,
    createRadialGradient: noopGrad,
    createConicGradient: noopGrad
  };
}

test('createCicRadarSettings & cycleRadarSetting cycle cleanly across all 5 AN/SPS-67 controls', () => {
  const s = createCicRadarSettings();
  assert.equal(s.phosphorMode, 'green');
  assert.equal(s.emissionMode, '15rpm');
  assert.equal(s.persistence, 'med');
  assert.equal(s.clutterGain, 'med');
  assert.equal(s.symbologyMode, 'hybrid');

  assert.equal(cycleRadarSetting(s, 'phosphorMode'), 'amber');
  assert.equal(cycleRadarSetting(s, 'phosphorMode'), 'dim');
  assert.equal(cycleRadarSetting(s, 'phosphorMode'), 'green');

  assert.equal(cycleRadarSetting(s, 'emissionMode'), '30rpm');
  assert.equal(cycleRadarSetting(s, 'emissionMode'), 'emcon');
  assert.equal(cycleRadarSetting(s, 'emissionMode'), '15rpm');

  assert.equal(cycleRadarSetting(s, 'persistence'), 'long');
  assert.equal(cycleRadarSetting(s, 'persistence'), 'short');
  assert.equal(cycleRadarSetting(s, 'persistence'), 'med');

  assert.equal(cycleRadarSetting(s, 'clutterGain'), 'high');
  assert.equal(cycleRadarSetting(s, 'clutterGain'), 'low');
  assert.equal(cycleRadarSetting(s, 'clutterGain'), 'med');

  assert.equal(cycleRadarSetting(s, 'symbologyMode'), 'ntds');
  assert.equal(cycleRadarSetting(s, 'symbologyMode'), 'raw');
  assert.equal(cycleRadarSetting(s, 'symbologyMode'), 'hybrid');

  assert.equal(SPS67_RADAR_MODES.SYMBOLOGY.length, 3);
});

test('resolveSps67Dynamics reflects 15 RPM, 30 RPM, EMCON, persistence, and STC clutter scaling', () => {
  const d15 = resolveSps67Dynamics(createCicRadarSettings({ emissionMode: '15rpm', persistence: 'med', clutterGain: 'med' }));
  const d30 = resolveSps67Dynamics(createCicRadarSettings({ emissionMode: '30rpm', persistence: 'long', clutterGain: 'high' }));
  const dEmcon = resolveSps67Dynamics(createCicRadarSettings({ emissionMode: 'emcon', persistence: 'short', clutterGain: 'low' }));

  assert.equal(d15.isEmcon, false);
  assert.equal(d15.rps, 0.25);
  assert.equal(d30.rps, 0.50);
  assert.ok(d30.persistScale > d15.persistScale);
  assert.ok(d30.tailSpanRad > d15.tailSpanRad);
  assert.ok(d30.clutterSpecks > d15.clutterSpecks);

  assert.equal(dEmcon.isEmcon, true);
  assert.equal(dEmcon.rps, 0);
  assert.ok(dEmcon.persistScale < d15.persistScale);
  assert.ok(dEmcon.clutterSpecks < d15.clutterSpecks);
});

test('formatNtdsTrackNumber & classifyNtdsTrack produce authentic 4-digit octal Link 11 blocks', () => {
  const ownCarrier = { side: 'p1', col: 0, row: 5 };
  const redCarrier = { side: 'p2', col: 14, row: 5 };
  const blueAir = { id: 'p1_u0', side: 'p1', sheet: { callsign: 'MAVERICK' }, statuses: {} };
  const redAir = { id: 'p2_u0', side: 'p2', sheet: { callsign: 'VIPER' }, statuses: {} };
  const redJammed = { id: 'p2_u1', side: 'p2', sheet: { callsign: 'STING' }, statuses: { jammed: 1 } };

  assert.equal(formatNtdsTrackNumber(ownCarrier, 'p1'), '0001');
  assert.equal(formatNtdsTrackNumber(redCarrier, 'p1'), '4001');

  const tnBlue = formatNtdsTrackNumber(blueAir, 'p1');
  const tnRed = formatNtdsTrackNumber(redAir, 'p1');
  assert.match(tnBlue, /^[0-7]{4}$/);
  assert.match(tnRed, /^[0-7]{4}$/);
  assert.ok(tnBlue.startsWith('0'), `expected friendly air track in 0100..0377, got ${tnBlue}`);
  assert.ok(tnRed.startsWith('4'), `expected hostile air track in 4200..4777, got ${tnRed}`);

  assert.equal(classifyNtdsTrack(ownCarrier, 'p1'), 'friendly_surface');
  assert.equal(classifyNtdsTrack(redCarrier, 'p1'), 'hostile_surface');
  assert.equal(classifyNtdsTrack(blueAir, 'p1'), 'friendly_air');
  assert.equal(classifyNtdsTrack(redAir, 'p1'), 'hostile_air');
  assert.equal(classifyNtdsTrack(redJammed, 'p1'), 'unknown_jammed');
});

test('drawNtdsTrackSymbol and drawPassiveEsmStrobe render all 5 NTDS classes and ESM strobes cleanly', () => {
  const ctx = createMockCtx();
  const classes = ['friendly_air', 'hostile_air', 'friendly_surface', 'hostile_surface', 'unknown_jammed'];
  for (const trackClass of classes) {
    drawNtdsTrackSymbol(ctx, {
      x: 120,
      y: 120,
      trackClass,
      trackNumber: trackClass.includes('hostile') ? '4210' : '0104',
      facingRad: 0.4,
      altitude: 1,
      radius: 14,
      isHooked: true,
      isLocked: trackClass === 'hostile_air',
      isPainted: trackClass === 'hostile_air',
      showLabels: true,
      callsign: 'VIPER'
    });
  }
  assert.ok(ctx.calls.some((c) => c === 'text:4210'));
  assert.ok(ctx.calls.some((c) => c === 'text:0104'));
  assert.ok(ctx.calls.some((c) => c === 'text:SRF'));
  assert.ok(ctx.calls.some((c) => c === 'text:F20'));

  const beforeStrokes = ctx.calls.filter((c) => c === 'stroke').length;
  drawPassiveEsmStrobe(ctx, {
    originX: 40,
    originY: 200,
    targetX: 420,
    targetY: 160,
    maxRadius: 500,
    time: 1.5,
    seed: 12,
    isJammer: true
  });
  const afterStrokes = ctx.calls.filter((c) => c === 'stroke').length;
  assert.equal(afterStrokes - beforeStrokes, 3);
});

test('renderPitBossBoard supports hybrid, ntds, raw, and emcon modes and accumulates multi-sweep breadcrumbs', () => {
  const state = createPitBossMatch({
    format: '2v2',
    p1Cards: getDefaultLoanerSquad('2v2', 'p1'),
    p2Cards: getDefaultLoanerSquad('2v2', 'p2'),
    mapTheme: 'pacific',
    seed: 1986
  });

  // 1. Hybrid, Pure NTDS, and Raw Video modes all render without error
  for (const symbologyMode of ['hybrid', 'ntds', 'raw']) {
    const ctx = createMockCtx();
    const phosphor = createCicPhosphorState();
    const settings = createCicRadarSettings({ symbologyMode, emissionMode: '30rpm', persistence: 'long', clutterGain: 'high' });
    const layout = renderPitBossBoard(ctx, 960, 620, state, {
      mode: 'plot',
      playerSide: 'p1',
      selectedUnitId: state.units[0].id,
      selectedTargetUnitId: state.units.find((u) => u.side === 'p2').id,
      cicPhosphorState: phosphor,
      cicRadarSettings: settings
    }, 0.5);
    assert.ok(layout && layout.hexSize > 10);
    assert.ok(ctx.calls.some((c) => c.includes(`SYM: ${symbologyMode.toUpperCase()}`)));
  }

  // 2. EMCON mode silences new active sweeps and emits AN/SLQ-32 passive ESM banner
  {
    const ctx = createMockCtx();
    const phosphor = createCicPhosphorState();
    const settings = createCicRadarSettings({ emissionMode: 'emcon', symbologyMode: 'ntds' });
    renderPitBossBoard(ctx, 960, 620, state, {
      mode: 'plot',
      playerSide: 'p1',
      cicPhosphorState: phosphor,
      cicRadarSettings: settings
    }, 1.0);
    assert.equal(phosphor.returns.length, 0);
    assert.ok(ctx.calls.some((c) => c.includes('AN/SLQ-32 // EMCON PASSIVE ESM')));
  }

  // 3. Multi-sweep breadcrumb history records prior position when a hostile unit moves between sweeps
  {
    const ctx = createMockCtx();
    const phosphor = createCicPhosphorState();
    const settings = createCicRadarSettings({ emissionMode: '30rpm', persistence: 'long', symbologyMode: 'raw' });
    const hostile = state.units.find((u) => u.side === 'p2');
    // Step through 2.2s at 30 RPM (over 1 full sweep) while shifting the hostile mid-way
    for (let i = 0; i <= 50; i++) {
      const t = i * 0.05;
      if (i === 25) hostile.col = Math.max(2, hostile.col - 1);
      renderPitBossBoard(ctx, 960, 620, state, {
        mode: 'plot',
        playerSide: 'p1',
        cicPhosphorState: phosphor,
        cicRadarSettings: settings
      }, t);
    }
    const trail = phosphor.historyByKey.get(`u:${hostile.id}`);
    assert.ok(Array.isArray(trail) && trail.length >= 1, 'expected at least 1 historical breadcrumb pip after moving hostile across sweeps');
  }
});
