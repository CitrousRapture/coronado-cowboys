import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import crypto from 'node:crypto';
import {
  PIT_MATCH_MODES,
  generateArenaCarriers
} from '../src/pit/pitStormSystem.js';
import { CHASE_CARD_BLUEPRINTS, instantiateBlueprintCard } from '../src/pit/chaseCards.js';
import { areFightersHostile } from '../src/pit/pitCombatBalance.js';
import { createPitMatchState, stepPitMatch } from '../src/pit/pitMatchSim.js';
import { normalizePitServerUrl, pitServerHealthUrl } from '../src/pit/pitTransport.js';
import { createPitRoomServer, sanitizeIncomingCard } from '../server/pitServer.mjs';
import { createWsFrameDecoder } from '../server/wsCodec.mjs';

function sampleCard(idx = 0) {
  return instantiateBlueprintCard(CHASE_CARD_BLUEPRINTS[idx % CHASE_CARD_BLUEPRINTS.length], 'dust_roll');
}

test('8-Jet FFA and 16-Jet Royale place evenly spaced carriers with scaled storm radii', () => {
  const ids8 = Array.from({ length: 8 }, (_, i) => `p${i + 1}`);
  const car8 = generateArenaCarriers(ids8, 'ffa_8', () => 0.5);
  assert.equal(car8.length, 8);

  const ids16 = Array.from({ length: 16 }, (_, i) => `p${i + 1}`);
  const entries16 = ids16.map((id, i) => ({ id, card: sampleCard(i), isAi: true }));
  const match16 = createPitMatchState({ modeId: 'ffa_16', entries: entries16, rng: () => 0.5 });

  assert.equal(match16.carriers.length, 16);
  assert.equal(match16.playerOrder.length, 16);
  assert.equal(match16.storm.radiusNM, PIT_MATCH_MODES.ffa_16.openRadiusNM);
  assert.ok(match16.pickups.length >= 6);
});

test('4v4 Squadron TDM prevents friendly fire and resolves victory on team wipe', () => {
  const entries = Array.from({ length: 8 }, (_, i) => ({
    id: `p${i + 1}`,
    card: sampleCard(i + 5),
    team: i < 4 ? 'blue' : 'red',
    isAi: true
  }));
  const match = createPitMatchState({ modeId: 'tdm_4v4', entries, rng: () => 0.3 });

  assert.equal(areFightersHostile(match.fighters.p1, match.fighters.p2), false);
  assert.equal(areFightersHostile(match.fighters.p1, match.fighters.p5), true);

  // Place two Blue teammates next to each other and verify guns do NOT damage allies
  match.fighters.p1.x = 0; match.fighters.p1.y = 0; match.fighters.p1.invuln = 0;
  match.fighters.p2.x = 80; match.fighters.p2.y = 0; match.fighters.p2.invuln = 0;
  // Move Red far away temporarily
  for (let i = 5; i <= 8; i++) { match.fighters[`p${i}`].x = 4000; match.fighters[`p${i}`].y = 4000; }
  const p2HpBefore = match.fighters.p2.hp;
  stepPitMatch(match, {}, 0.04, {}, () => 0.3);
  assert.equal(match.fighters.p2.hp, p2HpBefore, 'Blue teammates must never damage each other');

  // Wipe Red team down to 1 low-HP jet next to p1 and confirm Blue team victory triggers
  match.fighters.p6.hp = 0;
  match.fighters.p7.hp = 0;
  match.fighters.p8.hp = 0;
  match.fighters.p5.x = 90; match.fighters.p5.y = 0; match.fighters.p5.hp = 1; match.fighters.p5.invuln = 0;
  match.fighters.p1.gunCd = 0;
  stepPitMatch(match, {}, 0.04, {}, () => 0.3);
  assert.equal(match.status, 'finished');
  assert.equal(match.winnerTeam, 'blue');
  assert.ok(match.killFeed.length >= 1);
});

test('normalizePitServerUrl converts pasted Render https/bare domains to wss:// and derives /health URL', () => {
  assert.equal(normalizePitServerUrl('https://coronado-pit.onrender.com/'), 'wss://coronado-pit.onrender.com');
  assert.equal(normalizePitServerUrl('coronado-pit.onrender.com'), 'wss://coronado-pit.onrender.com');
  assert.equal(normalizePitServerUrl('http://localhost:8787/'), 'ws://localhost:8787');
  assert.equal(normalizePitServerUrl('127.0.0.1:8787'), 'ws://127.0.0.1:8787');
  assert.equal(pitServerHealthUrl('wss://coronado-pit.onrender.com'), 'https://coronado-pit.onrender.com/health');
});

test('Authoritative WebSocket server handles /health, 2-player join, lobby sync, 8-Jet FFA bot backfill, and live snapshots', async () => {
  const srv = createPitRoomServer({ port: 0, host: '127.0.0.1' });
  const { port } = await srv.listen();
  const url = `ws://127.0.0.1:${port}`;

  const healthRes = await fetch(`http://127.0.0.1:${port}/health`);
  assert.equal(healthRes.status, 200);
  const healthJson = await healthRes.json();
  assert.equal(healthJson.ok, true);

  const ws1 = new WebSocket(url);
  const ws2 = new WebSocket(url);
  const msgs1 = [];
  const msgs2 = [];

  try {
    await Promise.all([
      new Promise((res, rej) => { ws1.onopen = res; ws1.onerror = rej; }),
      new Promise((res, rej) => { ws2.onopen = res; ws2.onerror = rej; })
    ]);

    ws1.onmessage = (e) => msgs1.push(JSON.parse(e.data));
    ws2.onmessage = (e) => msgs2.push(JSON.parse(e.data));

    ws1.send(JSON.stringify({ type: 'join_room', roomCode: 'WS-TEST', modeId: 'ffa_8', card: sampleCard(6) }));
    await new Promise((r) => setTimeout(r, 80));
    ws2.send(JSON.stringify({ type: 'join_room', roomCode: 'WS-TEST', modeId: 'ffa_8', card: sampleCard(7) }));
    await new Promise((r) => setTimeout(r, 120));

    const lobby1 = msgs1.filter((m) => m.type === 'room_lobby').at(-1);
    const lobby2 = msgs2.filter((m) => m.type === 'room_lobby').at(-1);
    assert.ok(lobby1 && lobby1.players.length === 2);
    assert.ok(lobby2 && lobby2.players.length === 2);
    assert.equal(lobby1.isHost, true);

    // Host starts 8-Jet FFA with AI backfill!
    ws1.send(JSON.stringify({ type: 'start_match', fillWithBots: true }));
    await new Promise((r) => setTimeout(r, 220));

    const start1 = msgs1.find((m) => m.type === 'match_start');
    const start2 = msgs2.find((m) => m.type === 'match_start');
    assert.ok(start1 && start1.entries.length === 8);
    assert.ok(start2 && start2.entries.length === 8);

    const snap1 = msgs1.find((m) => m.type === 'snapshot');
    const snap2 = msgs2.find((m) => m.type === 'snapshot');
    assert.ok(snap1 && snap1.snapshot.playerOrder.length === 8);
    assert.ok(snap2 && snap2.snapshot.playerOrder.length === 8);
  } finally {
    ws1.close();
    ws2.close();
    await srv.close();
  }
});

test('4-Jet Scramble (ffa_4) lets 3 human testers launch a pure Humans-Only lobby with zero bots', async () => {
  const srv = createPitRoomServer({ port: 0, host: '127.0.0.1' });
  const { port } = await srv.listen();
  const url = `ws://127.0.0.1:${port}`;
  const clients = [new WebSocket(url), new WebSocket(url), new WebSocket(url)];
  const logs = [[], [], []];

  try {
    await Promise.all(clients.map((ws, i) => new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
      ws.onmessage = (e) => logs[i].push(JSON.parse(e.data));
    })));

    const names = ['WAFFLE', 'KESTREL', 'NOODLE'];
    for (let i = 0; i < clients.length; i++) {
      clients[i].send(JSON.stringify({
        type: 'join_room',
        roomCode: 'TEST-4P',
        modeId: 'ffa_4',
        card: { ...sampleCard(i + 5), callsign: names[i] }
      }));
      await new Promise((r) => setTimeout(r, 60));
    }
    await new Promise((r) => setTimeout(r, 100));

    const lobby = logs[0].filter((m) => m.type === 'room_lobby').at(-1);
    assert.ok(lobby);
    assert.equal(lobby.maxPlayers, 4);
    assert.equal(lobby.players.length, 3);
    assert.deepEqual(lobby.players.map((p) => p.callsign), names);

    // Host launches Humans Only (fillWithBots: false)
    clients[0].send(JSON.stringify({ type: 'start_match', fillWithBots: false }));
    await new Promise((r) => setTimeout(r, 180));

    const started = logs[0].find((m) => m.type === 'match_start');
    assert.ok(started);
    assert.equal(started.modeId, 'ffa_4');
    assert.equal(started.entries.length, 3);
    assert.equal(started.entries.every((e) => e.isAi === false), true);
  } finally {
    clients.forEach((ws) => ws.close());
    await srv.close();
  }
});

test('Chained pink-slip elimination passes all held cards to each killer until final winner holds every card', () => {
  const entries = [1, 2, 3, 4].map((n) => ({
    id: `p${n}`,
    card: { ...sampleCard(n + 2), id: `card_p${n}`, callsign: `ACE${n}` },
    isAi: false
  }));
  const match = createPitMatchState({ modeId: 'ffa_4', entries, rng: () => 0.4 });
  for (const id of match.playerOrder) {
    match.fighters[id].invuln = 0;
    match.fighters[id].x = 5000 + Number(id.slice(1)) * 1000;
    match.fighters[id].y = 0;
  }

  // Step 1: p2 splashes p3 -> p2 holds p3's card
  match.fighters.p2.x = 0; match.fighters.p2.y = 0; match.fighters.p2.gunCd = 0;
  match.fighters.p3.x = 90; match.fighters.p3.y = 0; match.fighters.p3.hp = 1;
  stepPitMatch(match, {}, 0.04, {}, () => 0.4);
  assert.equal(match.fighters.p3.hp, 0);
  assert.equal(match.fighters.p2.collectedCards.length, 1);
  assert.equal(match.fighters.p2.collectedCards[0].id, 'card_p3');
  assert.equal(match.status, 'active');

  // Step 2: p1 splashes p4 -> p1 holds p4's card
  match.fighters.p2.x = 3000; match.fighters.p2.y = 3000;
  match.fighters.p1.x = 0; match.fighters.p1.y = 0; match.fighters.p1.gunCd = 0;
  match.fighters.p4.x = 90; match.fighters.p4.y = 0; match.fighters.p4.hp = 1;
  stepPitMatch(match, {}, 0.04, {}, () => 0.4);
  assert.equal(match.fighters.p4.hp, 0);
  assert.equal(match.fighters.p1.collectedCards.length, 1);
  assert.equal(match.fighters.p1.collectedCards[0].id, 'card_p4');
  assert.equal(match.status, 'active');

  // Step 3: p1 splashes p2 -> p1 inherits p2's card AND p3's card, winning all 3!
  match.fighters.p1.gunCd = 0;
  match.fighters.p2.x = 90; match.fighters.p2.y = 0; match.fighters.p2.hp = 1;
  stepPitMatch(match, {}, 0.04, {}, () => 0.4);
  assert.equal(match.status, 'finished');
  assert.equal(match.winnerId, 'p1');
  assert.equal(match.fighters.p2.collectedCards.length, 0);
  assert.equal(match.winnerSpoilsCards.length, 3);
  const ids = match.winnerSpoilsCards.map((c) => c.id).sort();
  assert.deepEqual(ids, ['card_p2', 'card_p3', 'card_p4']);
});

function buildMaskedClientFrame({ opcode = 0x1, payload = Buffer.alloc(0), forceLen = null }) {
  const data = Buffer.isBuffer(payload) ? payload : Buffer.from(String(payload), 'utf8');
  const len = forceLen !== null ? forceLen : data.length;
  const b0 = 0x80 | (opcode & 0x0f);
  let header;
  if (len < 126) {
    header = Buffer.from([b0, 0x80 | len]);
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = b0;
    header[1] = 0x80 | 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = b0;
    header[1] = 0x80 | 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  const maskKey = crypto.randomBytes(4);
  const masked = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i++) masked[i] = data[i] ^ maskKey[i & 3];
  return Buffer.concat([header, maskKey, masked]);
}

function connectRawWs(port) {
  return new Promise((resolve, reject) => {
    const socket = net.connect({ host: '127.0.0.1', port });
    const decoder = createWsFrameDecoder();
    const frames = [];
    let upgraded = false;
    let handshakeBuf = Buffer.alloc(0);

    socket.on('connect', () => {
      const key = crypto.randomBytes(16).toString('base64');
      socket.write(
        'GET / HTTP/1.1\r\n' +
        `Host: 127.0.0.1:${port}\r\n` +
        'Upgrade: websocket\r\n' +
        'Connection: Upgrade\r\n' +
        `Sec-WebSocket-Key: ${key}\r\n` +
        'Sec-WebSocket-Version: 13\r\n\r\n'
      );
    });

    socket.on('data', (chunk) => {
      if (!upgraded) {
        handshakeBuf = Buffer.concat([handshakeBuf, chunk]);
        const idx = handshakeBuf.indexOf('\r\n\r\n');
        if (idx === -1) return;
        const headText = handshakeBuf.subarray(0, idx).toString('utf8');
        if (!headText.includes('101 Switching Protocols')) {
          reject(new Error(`Unexpected handshake: ${headText}`));
          return;
        }
        upgraded = true;
        const leftover = handshakeBuf.subarray(idx + 4);
        if (leftover.length > 0) {
          const { messages } = decoder.push(leftover);
          frames.push(...messages);
        }
        resolve({ socket, frames });
        return;
      }
      const { messages } = decoder.push(chunk);
      frames.push(...messages);
    });

    socket.on('error', (err) => {
      if (!upgraded) reject(err);
    });
  });
}

test('Pit server heartbeat evicts silent zombie WebSocket clients while keeping ponging clients alive', async () => {
  const srv = createPitRoomServer({
    port: 0,
    host: '127.0.0.1',
    quietLogs: true,
    heartbeatIntervalMs: 40,
    heartbeatTimeoutMs: 90
  });
  const { port } = await srv.listen();

  let zombie = null;
  let healthy = null;
  try {
    zombie = await connectRawWs(port);
    healthy = await connectRawWs(port);

    // Join both into the same room
    zombie.socket.write(buildMaskedClientFrame({
      opcode: 0x1,
      payload: JSON.stringify({ type: 'join_room', roomCode: 'HB-TEST', modeId: 'ffa_4', card: { ...sampleCard(1), callsign: 'ZOMBIE' } })
    }));
    healthy.socket.write(buildMaskedClientFrame({
      opcode: 0x1,
      payload: JSON.stringify({ type: 'join_room', roomCode: 'HB-TEST', modeId: 'ffa_4', card: { ...sampleCard(2), callsign: 'ALIVE' } })
    }));

    let zombieClosed = false;
    zombie.socket.on('close', () => { zombieClosed = true; });
    let healthyClosed = false;
    healthy.socket.on('close', () => { healthyClosed = true; });

    // Healthy client responds to server pings with Pong frames
    const pongTimer = setInterval(() => {
      if (!healthy.socket.destroyed) {
        healthy.socket.write(buildMaskedClientFrame({ opcode: 0xa, payload: Buffer.from('pit') }));
      }
    }, 30);

    try {
      await new Promise((r) => setTimeout(r, 220));
    } finally {
      clearInterval(pongTimer);
    }

    assert.equal(zombieClosed, true, 'Silent zombie client must be evicted and disconnected');
    assert.equal(healthyClosed, false, 'Ponging client must remain connected');
    assert.ok(zombie.frames.some((f) => f.ping && f.ping.toString('utf8') === 'pit'), 'Server must send RFC 6455 Ping frames');
    assert.ok(srv.getDiagnostics().some((e) => e.event === 'ws_heartbeat_timeout'), 'Server must log ws_heartbeat_timeout');

    const room = srv.rooms.get('HB-TEST');
    assert.ok(room, 'Room should remain open for the surviving client');
    assert.equal(room.clients.length, 1);
    assert.equal(room.clients[0].card.callsign, 'ALIVE');
  } finally {
    if (zombie && !zombie.socket.destroyed) zombie.socket.destroy();
    if (healthy && !healthy.socket.destroyed) healthy.socket.destroy();
    await srv.close();
  }
});

test('Pit server cleanly removes player from Room A when switching to Room B via join_room', async () => {
  const srv = createPitRoomServer({ port: 0, host: '127.0.0.1', quietLogs: true, heartbeatIntervalMs: 0 });
  const { port } = await srv.listen();
  const url = `ws://127.0.0.1:${port}`;
  const ws1 = new WebSocket(url);
  const ws2 = new WebSocket(url);
  const msgs1 = [];
  const msgs2 = [];

  try {
    await Promise.all([
      new Promise((res, rej) => { ws1.onopen = res; ws1.onerror = rej; }),
      new Promise((res, rej) => { ws2.onopen = res; ws2.onerror = rej; })
    ]);
    ws1.onmessage = (e) => msgs1.push(JSON.parse(e.data));
    ws2.onmessage = (e) => msgs2.push(JSON.parse(e.data));

    ws1.send(JSON.stringify({ type: 'join_room', roomCode: 'ROOM-A', modeId: 'ffa_4', card: { ...sampleCard(1), callsign: 'ALPHA' } }));
    await new Promise((r) => setTimeout(r, 40));
    ws2.send(JSON.stringify({ type: 'join_room', roomCode: 'ROOM-A', modeId: 'ffa_4', card: { ...sampleCard(2), callsign: 'BRAVO' } }));
    await new Promise((r) => setTimeout(r, 60));

    assert.equal(srv.rooms.get('ROOM-A').clients.length, 2);

    // ALPHA switches to ROOM-B without disconnecting
    ws1.send(JSON.stringify({ type: 'join_room', roomCode: 'ROOM-B', modeId: 'duel_1v1', card: { ...sampleCard(3), callsign: 'ALPHA' } }));
    await new Promise((r) => setTimeout(r, 80));

    const roomA = srv.rooms.get('ROOM-A');
    const roomB = srv.rooms.get('ROOM-B');
    assert.ok(roomA && roomA.clients.length === 1, 'ALPHA must be removed from ROOM-A');
    assert.equal(roomA.clients[0].card.callsign, 'BRAVO');
    assert.equal(roomA.hostPlayerId, roomA.clients[0].playerId, 'BRAVO must be promoted to host of ROOM-A');
    assert.ok(roomB && roomB.clients.length === 1, 'ALPHA must now occupy ROOM-B');
    assert.equal(roomB.clients[0].card.callsign, 'ALPHA');

    const latestLobby2 = msgs2.filter((m) => m.type === 'room_lobby').at(-1);
    assert.equal(latestLobby2.roomCode, 'ROOM-A');
    assert.equal(latestLobby2.players.length, 1);
    assert.equal(latestLobby2.isHost, true);

    // BRAVO also switches to ROOM-B -> ROOM-A should be deleted entirely
    ws2.send(JSON.stringify({ type: 'join_room', roomCode: 'ROOM-B', modeId: 'duel_1v1', card: { ...sampleCard(2), callsign: 'BRAVO' } }));
    await new Promise((r) => setTimeout(r, 80));

    assert.equal(srv.rooms.has('ROOM-A'), false, 'Empty ROOM-A must be cleaned up');
    assert.equal(srv.rooms.get('ROOM-B').clients.length, 2);
  } finally {
    ws1.close();
    ws2.close();
    await srv.close();
  }
});

test('Pit server disconnects clients sending oversized frames (1009) and cleans up state', async () => {
  const srv = createPitRoomServer({ port: 0, host: '127.0.0.1', quietLogs: true, heartbeatIntervalMs: 0 });
  const { port } = await srv.listen();

  let raw = null;
  try {
    raw = await connectRawWs(port);
    raw.socket.write(buildMaskedClientFrame({
      opcode: 0x1,
      payload: JSON.stringify({ type: 'join_room', roomCode: 'BIG-FRAME', modeId: 'ffa_4', card: sampleCard(0) })
    }));
    await new Promise((r) => setTimeout(r, 50));
    assert.equal(srv.rooms.get('BIG-FRAME').clients.length, 1);

    const closedPromise = new Promise((resolve) => {
      raw.socket.once('close', () => resolve(true));
    });

    // Send a frame header claiming 80,000 bytes (> 65536 MAX_FRAME_BYTES)
    raw.socket.write(buildMaskedClientFrame({
      opcode: 0x1,
      payload: Buffer.alloc(64, 0x41),
      forceLen: 80000
    }));

    const wasClosed = await Promise.race([
      closedPromise,
      new Promise((r) => setTimeout(() => r(false), 500))
    ]);

    assert.equal(wasClosed, true, 'Server must close socket on oversized WebSocket frame');
    await new Promise((r) => setTimeout(r, 30));
    assert.equal(srv.rooms.has('BIG-FRAME'), false, 'Oversized frame disconnect must clean up empty room');
    assert.equal(srv.activeClients.size, 0);
    const protoErr = srv.getDiagnostics().find((e) => e.event === 'ws_protocol_error');
    assert.ok(protoErr && protoErr.detail && protoErr.detail.code === 1009);
  } finally {
    if (raw && !raw.socket.destroyed) raw.socket.destroy();
    await srv.close();
  }
});

test('sanitizeIncomingCard preserves normal card fields, clamps strings, and rejects huge payloads', () => {
  const legit = {
    ...sampleCard(4),
    stats: { speed: 92, turn: 85 },
    traits: ['ace', 'carrier_born'],
    palette: { primary: '#38bdf8', accent: '#fde047' },
    edition: 'FIRST_RUN',
    serial: 'CC-0042'
  };
  const clean = sanitizeIncomingCard(legit);
  assert.ok(clean);
  assert.equal(clean.id, legit.id);
  assert.equal(clean.title, legit.title);
  assert.equal(clean.callsign, legit.callsign);
  assert.equal(clean.aircraftId, legit.aircraftId);
  assert.equal(clean.pilotId, legit.pilotId);
  assert.equal(clean.rarity, legit.rarity);
  assert.equal(clean.powerScore, legit.powerScore);
  assert.deepEqual(clean.stats, legit.stats);
  assert.deepEqual(clean.traits, legit.traits);
  assert.deepEqual(clean.palette, legit.palette);
  assert.equal(clean.edition, 'FIRST_RUN');
  assert.equal(clean.serial, 'CC-0042');

  const noisy = sanitizeIncomingCard({
    id: 'c1',
    callsign: 'X'.repeat(100),
    title: 'T'.repeat(200),
    flavor: 'F'.repeat(500)
  });
  assert.equal(noisy.callsign.length, 24);
  assert.equal(noisy.title.length, 64);
  assert.equal(noisy.flavor.length, 280);

  const huge = { id: 'giant', callsign: 'BIG', junk: 'Z'.repeat(20000) };
  assert.equal(sanitizeIncomingCard(huge), null, 'Payloads > 16384 bytes must be rejected');
});

test('Pit server close() cleanly tears down active sockets and match loops without hanging', async () => {
  const srv = createPitRoomServer({ port: 0, host: '127.0.0.1', quietLogs: true, heartbeatIntervalMs: 50, heartbeatTimeoutMs: 500 });
  const { port } = await srv.listen();
  const url = `ws://127.0.0.1:${port}`;

  const ws1 = new WebSocket(url);
  const ws2 = new WebSocket(url);
  await Promise.all([
    new Promise((res, rej) => { ws1.onopen = res; ws1.onerror = rej; }),
    new Promise((res, rej) => { ws2.onopen = res; ws2.onerror = rej; })
  ]);

  ws1.send(JSON.stringify({ type: 'join_room', roomCode: 'SHUTDOWN-1', modeId: 'duel_1v1', card: sampleCard(0) }));
  ws2.send(JSON.stringify({ type: 'join_room', roomCode: 'SHUTDOWN-1', modeId: 'duel_1v1', card: sampleCard(1) }));
  await new Promise((r) => setTimeout(r, 60));
  ws1.send(JSON.stringify({ type: 'start_match', fillWithBots: false }));
  await new Promise((r) => setTimeout(r, 60));

  assert.equal(srv.activeClients.size, 2);
  assert.equal(srv.rooms.size, 1);

  // Close server while clients are still connected and match loop is running!
  const closedInTime = await Promise.race([
    srv.close().then(() => true),
    new Promise((r) => setTimeout(() => r(false), 1000))
  ]);

  assert.equal(closedInTime, true, 'srv.close() must resolve promptly with active sockets');
  assert.equal(srv.activeClients.size, 0);
  assert.equal(srv.rooms.size, 0);
});
