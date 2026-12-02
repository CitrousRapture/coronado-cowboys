import test from 'node:test';
import assert from 'node:assert/strict';
import { CHASE_CARD_BLUEPRINTS, instantiateBlueprintCard } from '../src/pit/chaseCards.js';
import { createPitMatchState } from '../src/pit/pitMatchSim.js';
import {
  buildLeanPitSnapshot,
  hydrateLeanPitSnapshot,
  createPitNetSmoother
} from '../src/pit/pitNetSmooth.js';
import { createPitRoomServer } from '../server/pitServer.mjs';

function sampleCard(i) {
  return instantiateBlueprintCard(CHASE_CARD_BLUEPRINTS[i % CHASE_CARD_BLUEPRINTS.length], 'dust_roll');
}

test('buildLeanPitSnapshot shrinks wire JSON dramatically and hydrateLeanPitSnapshot preserves full card metadata', () => {
  const entries = [1, 2, 3, 4].map((n) => ({ id: `p${n}`, card: sampleCard(n + 4), isAi: false }));
  const full = createPitMatchState({ modeId: 'ffa_4', entries, rng: () => 0.5 });
  full.fighters.p1.collectedCards = [sampleCard(0), sampleCard(1)];

  const fullBytes = Buffer.byteLength(JSON.stringify(full), 'utf8');
  const lean = buildLeanPitSnapshot(full);
  const leanBytes = Buffer.byteLength(JSON.stringify(lean), 'utf8');

  assert.equal(lean.lean, true);
  assert.ok(leanBytes < fullBytes * 0.45, `Expected lean snapshot (${leanBytes}B) to be <45% of full (${fullBytes}B)`);
  assert.equal(lean.fighters.p1.collectedCount, 2);
  assert.equal('card' in lean.fighters.p1, false);

  const hydrated = hydrateLeanPitSnapshot(lean, full);
  assert.equal(hydrated.fighters.p1.title, full.fighters.p1.title);
  assert.equal(hydrated.fighters.p1.aircraftId, full.fighters.p1.aircraftId);
  assert.equal(hydrated.fighters.p1.collectedCount, 2);
});

test('createPitNetSmoother interpolates remote fighters smoothly and triggers client SFX on snapshot diffs', () => {
  const entries = [
    { id: 'p1', card: sampleCard(6), isAi: false },
    { id: 'p2', card: sampleCard(7), isAi: false }
  ];
  const base = createPitMatchState({ modeId: 'duel_1v1', entries, rng: () => 0.5 });
  base.fighters.p2.x = 0;
  base.fighters.p2.y = 0;

  const smoother = createPitNetSmoother({ interpDelayMs: 40 });
  const events = [];
  const sfx = {
    onHit: () => events.push('hit'),
    onSwap: () => events.push('swap'),
    onFlare: () => events.push('flare')
  };

  smoother.pushSnapshot(buildLeanPitSnapshot(base), base, 'p1', sfx);

  // Move remote jet p2 to (100, 0) and trigger local hit + swap + flare
  base.fighters.p2.x = 100;
  base.fighters.p1.hp -= 12;
  base.fighters.p1.plane = 0;
  base.fighters.p1.flares = Math.max(0, base.fighters.p1.flares - 1);
  smoother.pushSnapshot(buildLeanPitSnapshot(base), base, 'p1', sfx);

  assert.ok(events.includes('hit'));
  assert.ok(events.includes('swap'));
  assert.ok(events.includes('flare'));

  const rendered = smoother.sampleRenderState(performance.now(), 0.016, 'p1', { ix: 1, iy: 0, ab: true }, base);
  assert.ok(rendered.fighters.p2.x >= 0 && rendered.fighters.p2.x <= 120);
  assert.ok(Number.isFinite(rendered.fighters.p1.x));
});

test('Pit WebSocket server responds to ping with pong RTT payload', async () => {
  const srv = createPitRoomServer({ port: 0, host: '127.0.0.1' });
  const { port } = await srv.listen();
  const ws = new WebSocket(`ws://127.0.0.1:${port}`);
  try {
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    const pongPromise = new Promise((res) => {
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data);
        if (m.type === 'pong') res(m);
      };
    });
    const sentAt = Date.now();
    ws.send(JSON.stringify({ type: 'ping', t: sentAt }));
    const pong = await pongPromise;
    assert.equal(pong.type, 'pong');
    assert.equal(pong.t, sentAt);
  } finally {
    ws.close();
    await srv.close();
  }
});
