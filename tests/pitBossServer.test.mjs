import test from 'node:test';
import assert from 'node:assert/strict';

import { createPitServer } from '../server/pitServer.mjs';
import { createPitStore } from '../server/pitStore.mjs';
import { PIT_BOSS_LOANER_CARDS } from '../src/pitboss/pitBossUnits.js';
import {
  listPitBossMatches,
  createPitBossAsyncMatch,
  joinPitBossAsyncMatch,
  fetchPitBossAsyncMatch,
  submitPitBossAsyncOrders
} from '../src/pitboss/pitBossClient.js';

async function registerPilot(baseUrl, firstName, lastName, password = 'topgun86') {
  const resp = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName, lastName, password })
  });
  assert.equal(resp.status, 201);
  const data = await resp.json();
  assert.equal(data.ok, true);
  return data;
}

test('Pit Boss Server full 2v2 async lifecycle enforces fog-of-war and resolves WEGO + Nested Beats deterministically', async () => {
  const srv = createPitServer({ port: 0, host: '127.0.0.1', secret: 'pitboss_test_secret', quietLogs: true });
  const { port } = await srv.listen();
  const base = `http://127.0.0.1:${port}`;

  try {
    // 1. Register P1, P2, and non-participant P3
    const p1 = await registerPilot(base, 'Pete', 'Mitchell');
    const p2 = await registerPilot(base, 'Tom', 'Kazansky');
    const p3 = await registerPilot(base, 'Rick', 'Neven');

    const p1Cards = [
      PIT_BOSS_LOANER_CARDS.find((c) => c.aircraftId === 'f14'),
      PIT_BOSS_LOANER_CARDS.find((c) => c.aircraftId === 'e2c')
    ];
    const p2Cards = [
      PIT_BOSS_LOANER_CARDS.find((c) => c.aircraftId === 'f22'),
      PIT_BOSS_LOANER_CARDS.find((c) => c.aircraftId === 'ea6b')
    ];

    // 2. Create a 2v2 async Pit Boss match as P1
    const created = await createPitBossAsyncMatch(base, p1.token, {
      format: '2v2',
      mapTheme: 'hormuz',
      cards: p1Cards
    });
    assert.equal(created.ok, true);
    assert.equal(created.yourSide, 'p1');
    assert.match(created.matchCode, /^[A-HJ-NP-Z2-9]{6}$/, 'matchCode must be 6 uppercase chars excluding 0/O/1/I');
    assert.equal(created.match.format, '2v2');
    assert.equal(created.match.status, 'waiting');
    assert.equal(created.match.map.theme, 'hormuz');

    // 3. Verify P1's list shows the waiting match and P2's list does not
    const p1ListWaiting = await listPitBossMatches(base, p1.token);
    assert.equal(p1ListWaiting.ok, true);
    assert.equal(p1ListWaiting.matches.length, 1);
    assert.equal(p1ListWaiting.matches[0].matchCode, created.matchCode);
    assert.equal(p1ListWaiting.matches[0].status, 'waiting');
    assert.equal(p1ListWaiting.matches[0].yourSide, 'p1');
    assert.equal(p1ListWaiting.matches[0].needsYourOrders, false);
    assert.equal(p1ListWaiting.matches[0].opponentCommitted, false);
    assert.equal(p1ListWaiting.matches[0].p2Name, null);

    const p2ListBefore = await listPitBossMatches(base, p2.token);
    assert.equal(p2ListBefore.ok, true);
    assert.equal(p2ListBefore.matches.length, 0);

    // 4. Reject self-join (400) and submitting orders before P2 joins (409)
    const selfJoin = await joinPitBossAsyncMatch(base, p1.token, created.matchCode, { cards: p1Cards });
    assert.equal(selfJoin.ok, false);
    assert.equal(selfJoin.status, 400);

    const prematureOrders = await submitPitBossAsyncOrders(base, p1.token, created.matchCode, { units: {} });
    assert.equal(prematureOrders.ok, false);
    assert.equal(prematureOrders.status, 409);

    // 5. Join as P2 with custom squadron cards; verify P1 saved cards + P2 chosen cards both rebuilt
    const joined = await joinPitBossAsyncMatch(base, p2.token, created.matchCode, { cards: p2Cards });
    assert.equal(joined.ok, true);
    assert.equal(joined.yourSide, 'p2');
    assert.equal(joined.matchCode, created.matchCode);
    assert.equal(joined.match.status, 'active');
    assert.equal(joined.match.turn, 1);
    const unitAirframes = joined.match.units.map((u) => `${u.side}:${u.sheet.aircraftId}`);
    assert.deepEqual(unitAirframes, ['p1:f14', 'p1:e2c', 'p2:f22', 'p2:ea6b']);

    // 6. Reject third pilot joining full match (409) or spying via GET / submitting orders (403)
    const thirdJoin = await joinPitBossAsyncMatch(base, p3.token, created.matchCode, {});
    assert.equal(thirdJoin.ok, false);
    assert.equal(thirdJoin.status, 409);

    const spyGet = await fetchPitBossAsyncMatch(base, p3.token, created.matchCode);
    assert.equal(spyGet.ok, false);
    assert.equal(spyGet.status, 403);

    const spyOrders = await submitPitBossAsyncOrders(base, p3.token, created.matchCode, { units: {} });
    assert.equal(spyOrders.ok, false);
    assert.equal(spyOrders.status, 403);

    // 7. Submit P1's Turn 1 orders (including a secret Beat 0 AWACS radar cone angle)
    const secretRulerAngle = 0.314159;
    const p1Submit = await submitPitBossAsyncOrders(base, p1.token, created.matchCode, {
      units: {
        p1_u0: { destCol: 5, destRow: 3, destFacing: 0, altitude: 1, weaponId: 'phoenix', targetUnitId: 'p2_u0' },
        p1_u1: { destCol: 4, destRow: 7, destFacing: 0, altitude: 1, useRulerSpecial: true, rulerAngleRad: secretRulerAngle }
      }
    });
    assert.equal(p1Submit.ok, true);
    assert.equal(p1Submit.resolved, false);
    assert.equal(p1Submit.yourSide, 'p1');
    assert.equal(p1Submit.hasCommittedOrders, true);
    assert.equal(p1Submit.opponentCommitted, false);
    assert.equal(p1Submit.match.turn, 1);

    // 8. CRITICAL FOG-OF-WAR VERIFICATION: P2 fetches match before committing
    const p2RawResp = await fetch(`${base}/api/pitboss/matches/${created.matchCode}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${p2.token}` }
    });
    assert.equal(p2RawResp.status, 200);
    const p2RawText = await p2RawResp.text();
    const p2View = JSON.parse(p2RawText);
    assert.equal(p2View.ok, true);
    assert.equal(p2View.yourSide, 'p2');
    assert.equal(p2View.hasCommittedOrders, false);
    assert.equal(p2View.opponentCommitted, true);
    assert.equal(p2View.lastReplay, null);
    assert.equal('p1Orders' in p2View, false);
    assert.equal('p1OrdersJson' in p2View, false);
    assert.equal('opponentOrders' in p2View, false);
    assert.equal('orders' in p2View, false);
    assert.equal(p2RawText.includes('0.314159'), false, 'P1 secret ruler angle must NOT leak before resolution');
    assert.equal(p2RawText.includes('destCol'), false, 'P1 planned destination must NOT leak before resolution');

    // Verify match list reflects needsYourOrders accurately for both pilots
    const p2ListActive = await listPitBossMatches(base, p2.token);
    assert.equal(p2ListActive.matches[0].needsYourOrders, true);
    assert.equal(p2ListActive.matches[0].opponentCommitted, true);
    const p1ListWaitingOpp = await listPitBossMatches(base, p1.token);
    assert.equal(p1ListWaitingOpp.matches[0].needsYourOrders, false);
    assert.equal(p1ListWaitingOpp.matches[0].opponentCommitted, false);

    // 9. Submit P2's Turn 1 orders -> immediate WEGO + Nested Beats turn resolution!
    const p2Submit = await submitPitBossAsyncOrders(base, p2.token, created.matchCode, {
      units: {
        p2_u0: { destCol: 9, destRow: 3, destFacing: 3, altitude: 1, weaponId: 'sidewinder', targetUnitId: 'p1_u0' },
        p2_u1: { destCol: 10, destRow: 7, destFacing: 3, altitude: 1, useRulerSpecial: true, rulerAngleRad: Math.PI }
      }
    });
    assert.equal(p2Submit.ok, true);
    assert.equal(p2Submit.resolved, true);
    assert.equal(p2Submit.yourSide, 'p2');
    assert.equal(p2Submit.match.turn, 2);
    assert.equal(p2Submit.hasCommittedOrders, false);
    assert.equal(p2Submit.opponentCommitted, false);
    assert.ok(p2Submit.lastReplay, 'must return lastReplay after resolution');
    assert.equal(p2Submit.lastReplay.turn, 1);
    assert.ok(Array.isArray(p2Submit.lastReplay.events) && p2Submit.lastReplay.events.length >= 5);
    assert.ok(p2Submit.lastReplay.events.some((e) => e.beat === 'BEAT 0' && e.type === 'ruler_cone'));
    assert.ok(p2Submit.lastReplay.events.some((e) => e.beat === 'BEAT 0' && e.type === 'initiative'));
    assert.ok(p2Submit.lastReplay.events.some((e) => (e.beat === 'BEAT 1' || e.beat === 'BEAT 2') && e.type === 'move'));

    // 10. P1 fetches updated Turn 2 board + Turn 1 replay
    const p1After = await fetchPitBossAsyncMatch(base, p1.token, created.matchCode);
    assert.equal(p1After.ok, true);
    assert.equal(p1After.match.turn, 2);
    assert.equal(p1After.hasCommittedOrders, false);
    assert.equal(p1After.opponentCommitted, false);
    assert.equal(p1After.lastReplay.turn, 1);
    assert.deepEqual(p1After.lastReplay, p2Submit.lastReplay);
  } finally {
    await srv.close();
  }
});

test('Pit Boss Server auto-stages queued opening turn when zero crits/deaths occur and resolves at most 1 turn per POST', async () => {
  const srv = createPitServer({ port: 0, host: '127.0.0.1', secret: 'pitboss_queue_secret', quietLogs: true });
  const { port } = await srv.listen();
  const base = `http://127.0.0.1:${port}`;

  try {
    const p1 = await registerPilot(base, 'Alex', 'Mercer');
    const p2 = await registerPilot(base, 'Dana', 'Cross');

    const created = await createPitBossAsyncMatch(base, p1.token, { format: '1v1', mapTheme: 'pacific' });
    assert.equal(created.ok, true);
    const joined = await joinPitBossAsyncMatch(base, p2.token, created.matchCode, {});
    assert.equal(joined.ok, true);

    // P1 plots Turn 1 + queues Turn 2 (6 hexes apart with Vulcan selected so zero crits/deaths on Turn 1)
    const p1Res = await submitPitBossAsyncOrders(base, p1.token, created.matchCode, {
      units: { p1_u0: { destCol: 4, destRow: 5, destFacing: 0, altitude: 1, weaponId: 'vulcan' } },
      queuedTurns: [
        { units: { p1_u0: { destCol: 7, destRow: 5, destFacing: 0, altitude: 1, weaponId: 'vulcan' } } }
      ]
    });
    assert.equal(p1Res.ok, true);
    assert.equal(p1Res.resolved, false);
    assert.equal(p1Res.yourQueuedTurns.length, 1);

    // P2 ALSO submits Turn 1 + queues Turn 2 to confirm strictly 1 turn resolves per POST (no infinite loop!)
    const p2Res = await submitPitBossAsyncOrders(base, p2.token, created.matchCode, {
      units: { p2_u0: { destCol: 11, destRow: 5, destFacing: 3, altitude: 1, weaponId: 'vulcan' } },
      queuedTurns: [
        { units: { p2_u0: { destCol: 9, destRow: 5, destFacing: 3, altitude: 1, weaponId: 'vulcan' } } }
      ]
    });
    assert.equal(p2Res.ok, true);
    assert.equal(p2Res.resolved, true);
    assert.equal(p2Res.match.turn, 2, 'must resolve strictly 1 turn per POST request');
    // Waiting opponent (P1) was auto-staged; active caller (P2) keeps their queued turn to confirm or override
    assert.equal(p2Res.opponentCommitted, true);
    assert.equal(p2Res.hasCommittedOrders, false);
    assert.equal(p2Res.yourQueuedTurns.length, 1);

    // Now when P2 submits Turn 2, it resolves immediately against P1's auto-staged Turn 2 order!
    const p2Turn2 = await submitPitBossAsyncOrders(base, p2.token, created.matchCode, p2Res.yourQueuedTurns[0]);
    assert.equal(p2Turn2.ok, true);
    assert.equal(p2Turn2.resolved, true);
    assert.equal(p2Turn2.match.turn, 3);
    assert.equal(p2Turn2.lastReplay.turn, 2);
  } finally {
    await srv.close();
  }
});

test('Pit Boss HTTP API rejects unauthorized requests with 401, invalid codes with 404, invalid formats with 400, and supports CORS preflight', async () => {
  const srv = createPitServer({ port: 0, host: '127.0.0.1', secret: 'pitboss_err_secret', quietLogs: true });
  const { port } = await srv.listen();
  const base = `http://127.0.0.1:${port}`;

  try {
    // CORS preflight
    const optResp = await fetch(`${base}/api/pitboss/matches`, { method: 'OPTIONS' });
    assert.equal(optResp.status, 204);
    assert.equal(optResp.headers.get('access-control-allow-origin'), '*');

    // Unauthorized calls -> 401
    for (const [method, path] of [
      ['GET', '/api/pitboss/matches'],
      ['POST', '/api/pitboss/matches'],
      ['GET', '/api/pitboss/matches/VIPER7'],
      ['POST', '/api/pitboss/matches/VIPER7/join'],
      ['POST', '/api/pitboss/matches/VIPER7/orders']
    ]) {
      const r = await fetch(`${base}${path}`, {
        method,
        headers: method === 'POST' ? { 'Content-Type': 'application/json' } : {},
        body: method === 'POST' ? '{}' : undefined
      });
      assert.equal(r.status, 401, `${method} ${path} without token must return 401`);
    }

    // Bogus token -> 401
    const badTok = await listPitBossMatches(base, 'not.a.valid.token');
    assert.equal(badTok.ok, false);
    assert.equal(badTok.status, 401);

    // Valid pilot testing 400 and 404 cases
    const pilot = await registerPilot(base, 'Charlie', 'Blackwood');

    const badFmt = await createPitBossAsyncMatch(base, pilot.token, { format: '9v9' });
    assert.equal(badFmt.ok, false);
    assert.equal(badFmt.status, 400);

    const missingGet = await fetchPitBossAsyncMatch(base, pilot.token, 'NOPE99');
    assert.equal(missingGet.ok, false);
    assert.equal(missingGet.status, 404);

    const missingJoin = await joinPitBossAsyncMatch(base, pilot.token, 'NOPE99', {});
    assert.equal(missingJoin.ok, false);
    assert.equal(missingJoin.status, 404);

    const missingOrders = await submitPitBossAsyncOrders(base, pilot.token, 'NOPE99', { units: {} });
    assert.equal(missingOrders.ok, false);
    assert.equal(missingOrders.status, 404);
  } finally {
    await srv.close();
  }
});

test('pitStore exposes all 5 Pit Boss match persistence methods consistently on in-memory driver', async () => {
  const store = createPitStore({ secret: 'store_direct_test' });
  const rec = await store.createPitBossMatchRecord({
    matchCode: 'viper7',
    format: '2v2',
    mapTheme: 'pacific',
    p1PilotId: 'plt_1',
    p1Name: 'Viper',
    stateJson: JSON.stringify({ turn: 1, status: 'waiting' }),
    p1QueueJson: null
  });
  assert.equal(rec.matchCode, 'VIPER7');
  assert.equal(rec.status, 'waiting');

  const fetched = await store.getPitBossMatchRecord('VIPER7');
  assert.equal(fetched.p1PilotId, 'plt_1');

  const joined = await store.joinPitBossMatchRecord('VIPER7', {
    p2PilotId: 'plt_2',
    p2Name: 'Jester',
    stateJson: JSON.stringify({ turn: 1, status: 'active' })
  });
  assert.equal(joined.status, 'active');
  assert.equal(joined.p2PilotId, 'plt_2');

  const saved = await store.savePitBossMatchOrdersAndState('VIPER7', {
    status: 'active',
    turnNumber: 2,
    stateJson: JSON.stringify({ turn: 2, status: 'active' }),
    p1OrdersJson: null,
    p2OrdersJson: null,
    p1QueueJson: null,
    p2QueueJson: null,
    lastReplayJson: JSON.stringify({ turn: 1, events: [] }),
    winnerSide: null
  });
  assert.equal(saved.turnNumber, 2);
  assert.ok(saved.lastReplayJson);

  const p2Matches = await store.listPitBossMatchesForPilot('plt_2', 20);
  assert.equal(p2Matches.length, 1);
  assert.equal(p2Matches[0].matchCode, 'VIPER7');
});

test('pitStore Turso driver initializes pit_boss_matches schema and sends valid SQL/arg pairs for all 5 methods', async () => {
  const { default: http } = await import('node:http');
  const executed = [];

  const mockTurso = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const ch of req) chunks.push(ch);
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    const results = [];

    for (const item of body.requests || []) {
      if (item.type !== 'execute') continue;
      const sql = item.stmt.sql;
      const args = item.stmt.args || [];
      const placeholderCount = (sql.match(/\?/g) || []).length;
      assert.equal(placeholderCount, args.length, `SQL placeholder/arg mismatch in: ${sql}`);
      executed.push({ sql, args });

      if (/^SELECT \* FROM pit_boss_matches/i.test(sql.trim())) {
        results.push({
          type: 'ok',
          response: {
            result: {
              cols: [
                { name: 'match_code' }, { name: 'format' }, { name: 'map_theme' },
                { name: 'status' }, { name: 'turn_number' }, { name: 'p1_pilot_id' },
                { name: 'p1_name' }, { name: 'p2_pilot_id' }, { name: 'p2_name' },
                { name: 'state_json' }, { name: 'created_at' }, { name: 'updated_at' }
              ],
              rows: [[
                { type: 'text', value: 'VIPER7' }, { type: 'text', value: '2v2' }, { type: 'text', value: 'pacific' },
                { type: 'text', value: 'active' }, { type: 'integer', value: '2' }, { type: 'text', value: 'plt_1' },
                { type: 'text', value: 'Viper' }, { type: 'text', value: 'plt_2' }, { type: 'text', value: 'Jester' },
                { type: 'text', value: '{"turn":2}' }, { type: 'integer', value: '1000' }, { type: 'integer', value: '2000' }
              ]]
            }
          }
        });
      } else {
        results.push({ type: 'ok', response: { result: { cols: [], rows: [] } } });
      }
    }

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ results }));
  });

  await new Promise((resolve) => mockTurso.listen(0, '127.0.0.1', resolve));
  const { port } = mockTurso.address();
  try {
    const store = createPitStore({
      secret: 'turso_mock_secret',
      tursoUrl: `http://127.0.0.1:${port}`,
      tursoToken: 'test_token'
    });
    assert.equal(store.getBackendKind(), 'turso');

    await store.createPitBossMatchRecord({
      matchCode: 'VIPER7',
      format: '2v2',
      mapTheme: 'pacific',
      p1PilotId: 'plt_1',
      p1Name: 'Viper',
      stateJson: '{"turn":1}',
      p1QueueJson: null
    });
    assert.ok(executed.some((e) => /CREATE TABLE IF NOT EXISTS pit_boss_matches/i.test(e.sql)));

    const got = await store.getPitBossMatchRecord('VIPER7');
    assert.equal(got.matchCode, 'VIPER7');

    const listed = await store.listPitBossMatchesForPilot('plt_1', 10);
    assert.equal(listed.length, 1);

    const joined = await store.joinPitBossMatchRecord('VIPER7', {
      p2PilotId: 'plt_2',
      p2Name: 'Jester',
      stateJson: '{"turn":1}'
    });
    assert.equal(joined.p2PilotId, 'plt_2');

    const saved = await store.savePitBossMatchOrdersAndState('VIPER7', {
      status: 'active',
      turnNumber: 2,
      stateJson: '{"turn":2}',
      p1OrdersJson: null,
      p2OrdersJson: null,
      p1QueueJson: null,
      p2QueueJson: null,
      lastReplayJson: '{"turn":1}',
      winnerSide: null
    });
    assert.equal(saved.turnNumber, 2);
  } finally {
    await new Promise((resolve) => mockTurso.close(resolve));
  }
});
