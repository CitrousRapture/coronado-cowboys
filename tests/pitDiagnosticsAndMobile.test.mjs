import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePitTouchStickVector,
  logPitEvent,
  setPitDiagMeta,
  clearPitDiagnostics,
  getPitDiagnosticsReport
} from '../src/pit/pitDiagnostics.js';
import { createPitRoomServer } from '../server/pitServer.mjs';

test('computePitTouchStickVector respects deadzone, clamps to unit circle, and scales with sensitivity', () => {
  const inside = computePitTouchStickVector(100, 100, 103, 102, { maxRadius: 46, deadzone: 6 });
  assert.equal(inside.ix, 0);
  assert.equal(inside.iy, 0);

  const fullRight = computePitTouchStickVector(100, 100, 200, 100, { maxRadius: 46, deadzone: 6 });
  assert.ok(Math.abs(fullRight.ix - 1) < 0.001);
  assert.ok(Math.abs(fullRight.iy) < 0.001);
  assert.equal(fullRight.clampedX, 146);

  const diag = computePitTouchStickVector(100, 100, 160, 160, { maxRadius: 46, deadzone: 6 });
  assert.ok(Math.hypot(diag.ix, diag.iy) <= 1.001);
  assert.ok(diag.ix > 0.65 && diag.iy > 0.65);

  const highSens = computePitTouchStickVector(100, 100, 122, 100, { maxRadius: 46, deadzone: 6, sensitivity: 2.0 });
  const lowSens = computePitTouchStickVector(100, 100, 122, 100, { maxRadius: 46, deadzone: 6, sensitivity: 0.5 });
  assert.ok(highSens.ix > lowSens.ix, 'higher touch sensitivity produces stronger deflection for same thumb drag');
});

test('pitDiagnostics ring buffer formats readable reports with metadata and events', () => {
  clearPitDiagnostics();
  setPitDiagMeta({ roomCode: 'MOB-4', modeId: 'ffa_4', localId: 'p2', pingMs: 42, inputKind: 'touch' });
  logPitEvent('net', 'ws_open', { room: 'MOB-4' });
  logPitEvent('input', 'touch_mode_enabled');

  const report = getPitDiagnosticsReport();
  assert.match(report, /CORONADO COWBOYS PIT DIAGNOSTICS/);
  assert.match(report, /Room: MOB-4 \| Mode: ffa_4 \| Slot: p2 \| Ping: 42ms/);
  assert.match(report, /Input: touch/);
  assert.match(report, /\[NET\] ws_open/);
  assert.match(report, /\[INPUT\] touch_mode_enabled/);
});

test('pitServer exposes GET /api/diagnostics with uptime, memory, rooms, and recent events', async () => {
  const srv = createPitRoomServer({ port: 0, host: '127.0.0.1', quietLogs: true });
  const { port } = await srv.listen();
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/diagnostics`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(typeof data.uptimeSec, 'number');
    assert.ok(data.memoryMB && typeof data.memoryMB.rss === 'number');
    assert.ok(Array.isArray(data.activeRooms));
    assert.ok(Array.isArray(data.recentEvents));
    assert.ok(data.recentEvents.some((e) => e.event === 'server_listen'));
  } finally {
    await srv.close();
  }
});
