#!/usr/bin/env node
// ============================================================
// CORONADO COWBOYS — THE PIT AUTHORITATIVE MULTIPLAYER SERVER
// ============================================================
// Zero-dependency Node.js 22 RFC 6455 WebSocket room server!
// Runs the exact shared `pitMatchSim.js` physics at 30 Hz for 1v1, 8-Jet FFA,
// 16-Jet Royale, and 4v4 Squadron TDM with HMAC-signed Pink-Slip receipts.
//
// Usage: npm run pit:server   (default ws://127.0.0.1:8787, or PORT=xxxx)

import http from 'node:http';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { getPitModeConfig } from '../src/pit/pitStormSystem.js';
import { pickAiOpponentCard, computeAiPilotInput } from '../src/pit/pitCombatBalance.js';
import { createPitMatchState, stepPitMatch } from '../src/pit/pitMatchSim.js';
import { buildLeanPitSnapshot } from '../src/pit/pitNetSmooth.js';
import { createPitStore } from './pitStore.mjs';

const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function encodeWsFrame(text) {
  const payload = Buffer.from(text, 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.alloc(2);
    header[0] = 0x81;
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

function decodeWsFrames(buf) {
  const messages = [];
  let offset = 0;
  while (offset + 2 <= buf.length) {
    const b0 = buf[offset];
    const b1 = buf[offset + 1];
    const opcode = b0 & 0x0f;
    const masked = (b1 & 0x80) !== 0;
    let payloadLen = b1 & 0x7f;
    let pos = offset + 2;

    if (payloadLen === 126) {
      if (pos + 2 > buf.length) break;
      payloadLen = buf.readUInt16BE(pos);
      pos += 2;
    } else if (payloadLen === 127) {
      if (pos + 8 > buf.length) break;
      payloadLen = Number(buf.readBigUInt64BE(pos));
      pos += 8;
    }

    const maskSize = masked ? 4 : 0;
    if (pos + maskSize + payloadLen > buf.length) break;

    let maskKey = null;
    if (masked) {
      maskKey = buf.subarray(pos, pos + 4);
      pos += 4;
    }
    const data = Buffer.allocUnsafe(payloadLen);
    for (let i = 0; i < payloadLen; i++) {
      data[i] = masked ? (buf[pos + i] ^ maskKey[i & 3]) : buf[pos + i];
    }
    pos += payloadLen;
    offset = pos;

    if (opcode === 0x8) {
      messages.push({ close: true });
    } else if (opcode === 0x9) {
      messages.push({ ping: data });
    } else if (opcode === 0x1) {
      messages.push({ text: data.toString('utf8') });
    }
  }
  return { messages, remaining: buf.subarray(offset) };
}

export function createPitRoomServer({ port = 8787, host = '0.0.0.0', secret = null, storeOptions = {}, quietLogs = false } = {}) {
  const serverSecret = secret || crypto.randomBytes(24).toString('hex');
  const store = createPitStore({ secret: serverSecret, ...storeOptions });
  const rooms = new Map();
  const MAX_SERVER_LOGS = 150;
  const serverLogs = [];

  function logServerEvent(level, event, detail = null) {
    const entry = {
      ts: new Date().toISOString(),
      level,
      event,
      detail: detail || null
    };
    serverLogs.push(entry);
    if (serverLogs.length > MAX_SERVER_LOGS) serverLogs.splice(0, serverLogs.length - MAX_SERVER_LOGS);
    if (!quietLogs) {
      const line = `[THE PIT][${level.toUpperCase()}] ${event}${detail ? ` ${JSON.stringify(detail)}` : ''}`;
      if (level === 'error' || level === 'warn') console.error(line);
      else console.log(line);
    }
  }

  function signReceipt(payload) {
    const body = JSON.stringify(payload);
    return crypto.createHmac('sha256', serverSecret).update(body).digest('hex').slice(0, 24);
  }

  function sendJson(client, obj) {
    if (!client || client.closed || !client.socket || client.socket.destroyed) return;
    try {
      client.socket.write(encodeWsFrame(JSON.stringify(obj)));
    } catch (err) {
      logServerEvent('warn', 'ws_write_failed', { playerId: client.playerId, err: err && err.message ? err.message : 'write_err' });
    }
  }

  function broadcastRoomLobby(room) {
    const cfg = getPitModeConfig(room.modeId);
    const roster = room.clients.map((c) => ({
      playerId: c.playerId,
      callsign: (c.card && c.card.callsign) || c.playerId.toUpperCase(),
      cardTitle: (c.card && c.card.title) || 'F-14A',
      rarity: (c.card && c.card.rarity) || 'standard',
      powerScore: (c.card && c.card.powerScore) || 150,
      isHost: c.playerId === room.hostPlayerId
    }));
    for (const c of room.clients) {
      sendJson(c, {
        type: 'room_lobby',
        roomCode: room.code,
        modeId: room.modeId,
        modeLabel: cfg.label,
        maxPlayers: cfg.maxPlayers,
        yourPlayerId: c.playerId,
        isHost: c.playerId === room.hostPlayerId,
        players: roster
      });
    }
  }

  function stopRoomLoop(room) {
    if (room.tickInterval) {
      clearInterval(room.tickInterval);
      room.tickInterval = null;
    }
  }

  function startRoomMatch(room, fillWithBots = true) {
    if (room.state && room.state.status === 'active') return;
    const cfg = getPitModeConfig(room.modeId);
    const entries = [];
    const half = Math.ceil(cfg.maxPlayers / 2);

    room.clients.forEach((c, idx) => {
      c.playerId = `p${idx + 1}`;
      entries.push({
        id: c.playerId,
        card: c.card,
        team: cfg.teamBased ? (idx < half ? 'blue' : 'red') : null,
        isAi: false
      });
    });

    if (fillWithBots) {
      const refCard = room.clients[0] ? room.clients[0].card : null;
      for (let i = entries.length; i < cfg.maxPlayers; i++) {
        entries.push({
          id: `p${i + 1}`,
          card: pickAiOpponentCard('match', refCard),
          team: cfg.teamBased ? (i < half ? 'blue' : 'red') : null,
          isAi: true
        });
      }
    }

    if (entries.length < 2) {
      sendJson(room.clients[0], { type: 'error', message: 'Need at least 2 jets (enable Bot Fill or wait for another player).' });
      return;
    }

    room.state = createPitMatchState({ modeId: room.modeId, entries });
    room.entries = entries;
    logServerEvent('info', 'match_start', {
      roomCode: room.code,
      modeId: room.modeId,
      humans: room.clients.length,
      totalJets: entries.length,
      fillWithBots: Boolean(fillWithBots)
    });

    for (const c of room.clients) {
      sendJson(c, {
        type: 'match_start',
        modeId: room.modeId,
        yourPlayerId: c.playerId,
        entries
      });
    }

    const tickHz = 30;
    const dt = 1 / tickHz;
    room.tickInterval = setInterval(() => {
      if (!room.state || room.state.status !== 'active') {
        stopRoomLoop(room);
        return;
      }
      try {
        const inputs = {};
        for (const c of room.clients) {
          inputs[c.playerId] = { ...c.input };
          c.input.swap = false;
          c.input.flare = false;
        }
        for (const pid of room.state.playerOrder) {
          const f = room.state.fighters[pid];
          if (f && f.isAi && f.hp > 0) {
            inputs[pid] = computeAiPilotInput(f, null, room.state);
          }
        }

        stepPitMatch(room.state, inputs, dt);

        const snapshot = buildLeanPitSnapshot(room.state);
        for (const c of room.clients) {
          sendJson(c, { type: 'snapshot', snapshot });
        }

        if (room.state.status === 'finished') {
          stopRoomLoop(room);
          const receiptPayload = {
            roomCode: room.code,
            modeId: room.modeId,
            winnerId: room.state.winnerId,
            winnerTeam: room.state.winnerTeam,
            elapsed: Number(room.state.elapsed.toFixed(2)),
            endedAt: Date.now()
          };
          const result = {
            ...receiptPayload,
            receiptSig: signReceipt(receiptPayload),
            defeatedCards: room.state.defeatedCards,
            winnerSpoilsCards: room.state.winnerSpoilsCards || [],
            killFeed: room.state.killFeed,
            scoreboard: room.state.playerOrder.map((id) => {
              const f = room.state.fighters[id];
              return { id, callsign: f.callsign, title: f.title, team: f.team, kills: f.kills || 0, damageDealt: f.damageDealt || 0, alive: f.hp > 0 };
            })
          };
          logServerEvent('info', 'match_end', {
            roomCode: room.code,
            modeId: room.modeId,
            winnerId: room.state.winnerId,
            elapsed: receiptPayload.elapsed,
            spoilsCount: result.winnerSpoilsCards.length
          });
          for (const c of room.clients) {
            sendJson(c, { type: 'match_end', result });
          }
        }
      } catch (err) {
        logServerEvent('error', 'match_tick_exception', {
          roomCode: room.code,
          err: err && err.message ? err.message : String(err),
          stack: err && err.stack ? String(err.stack).split('\n').slice(0, 3).join(' | ') : ''
        });
        stopRoomLoop(room);
      }
    }, Math.round(1000 / tickHz));
  }

  function removeClient(client, reason = 'disconnect') {
    if (client.closed) return;
    client.closed = true;
    const room = client.room;
    if (!room) return;
    room.clients = room.clients.filter((c) => c !== client);
    logServerEvent('info', 'room_leave', {
      roomCode: room.code,
      playerId: client.playerId,
      callsign: (client.card && client.card.callsign) || client.playerId,
      reason,
      remaining: room.clients.length
    });
    if (room.clients.length === 0) {
      stopRoomLoop(room);
      rooms.delete(room.code);
    } else {
      if (room.hostPlayerId === client.playerId) {
        room.hostPlayerId = room.clients[0].playerId;
      }
      if (!room.state || room.state.status !== 'active') {
        broadcastRoomLobby(room);
      }
    }
  }

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  function sendHttpJson(res, status, obj) {
    res.writeHead(status, { 'Content-Type': 'application/json', ...corsHeaders });
    res.end(JSON.stringify(obj));
  }

  function readJsonBody(req, maxBytes = 262144) {
    return new Promise((resolve, reject) => {
      let total = 0;
      const chunks = [];
      req.on('data', (chunk) => {
        total += chunk.length;
        if (total > maxBytes) {
          reject(new Error('Payload too large'));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', () => {
        if (chunks.length === 0) { resolve({}); return; }
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
        } catch (_) {
          reject(new Error('Invalid JSON payload'));
        }
      });
      req.on('error', reject);
    });
  }

  function getBearerToken(req) {
    const h = String(req.headers.authorization || '');
    if (/^Bearer\s+/i.test(h)) return h.replace(/^Bearer\s+/i, '').trim();
    return '';
  }

  const server = http.createServer(async (req, res) => {
    const method = (req.method || 'GET').toUpperCase();
    const urlPath = (req.url || '/').split('?')[0];

    if (method === 'OPTIONS') {
      res.writeHead(204, corsHeaders);
      res.end();
      return;
    }

    try {
      if (urlPath === '/health') {
        sendHttpJson(res, 200, {
          ok: true,
          rooms: rooms.size,
          storage: store.getBackendKind(),
          uptimeSec: Math.round(process.uptime())
        });
        return;
      }

      if (urlPath === '/api/diagnostics' && method === 'GET') {
        const activeRooms = [];
        for (const r of rooms.values()) {
          activeRooms.push({
            code: r.code,
            modeId: r.modeId,
            humans: r.clients.length,
            status: r.state ? r.state.status : 'lobby',
            elapsed: r.state ? Number((r.state.elapsed || 0).toFixed(1)) : 0
          });
        }
        const mem = process.memoryUsage();
        sendHttpJson(res, 200, {
          ok: true,
          uptimeSec: Math.round(process.uptime()),
          storage: store.getBackendKind(),
          memoryMB: {
            rss: Math.round(mem.rss / 1048576),
            heapUsed: Math.round(mem.heapUsed / 1048576)
          },
          activeRooms,
          recentEvents: serverLogs.slice(-60)
        });
        return;
      }

      if (urlPath === '/api/auth/register' && method === 'POST') {
        const body = await readJsonBody(req);
        const result = await store.registerPilot({
          firstName: body.firstName,
          lastName: body.lastName || '',
          password: body.password,
          initialVault: body.initialVault || null
        });
        if (!result.ok) {
          sendHttpJson(res, result.status || 400, { ok: false, error: result.error });
          return;
        }
        sendHttpJson(res, 201, result);
        return;
      }

      if (urlPath === '/api/auth/login' && method === 'POST') {
        const body = await readJsonBody(req);
        const result = await store.loginPilot({
          firstName: body.firstName,
          lastName: body.lastName || '',
          password: body.password
        });
        if (!result.ok) {
          sendHttpJson(res, result.status || 401, { ok: false, error: result.error });
          return;
        }
        sendHttpJson(res, 200, result);
        return;
      }

      if (urlPath === '/api/auth/me' && method === 'GET') {
        const token = getBearerToken(req);
        const session = await store.getAuthenticatedPilot(token);
        if (!session) {
          sendHttpJson(res, 401, { ok: false, error: 'Not signed in.' });
          return;
        }
        sendHttpJson(res, 200, { ok: true, ...session });
        return;
      }

      if (urlPath === '/api/vault' && method === 'GET') {
        const token = getBearerToken(req);
        const session = await store.getAuthenticatedPilot(token);
        if (!session) {
          sendHttpJson(res, 401, { ok: false, error: 'Not signed in.' });
          return;
        }
        sendHttpJson(res, 200, { ok: true, vault: session.vault, version: session.version });
        return;
      }

      if (urlPath === '/api/vault' && method === 'PUT') {
        const token = getBearerToken(req);
        const body = await readJsonBody(req);
        const saved = await store.saveAuthenticatedVault(token, body.vault || body);
        if (!saved.ok) {
          sendHttpJson(res, saved.status || 401, { ok: false, error: saved.error });
          return;
        }
        sendHttpJson(res, 200, saved);
        return;
      }

      if (urlPath === '/api/roster' && method === 'GET') {
        const roster = await store.listPilotRoster(24);
        sendHttpJson(res, 200, { ok: true, roster, storage: store.getBackendKind() });
        return;
      }

      res.writeHead(200, { 'Content-Type': 'text/plain', ...corsHeaders });
      res.end('Coronado Cowboys: The Pit Authoritative WebSocket & Pilot Vault Server');
    } catch (err) {
      logServerEvent('error', 'http_500', {
        method,
        urlPath,
        err: err && err.message ? err.message : 'Internal server error'
      });
      sendHttpJson(res, 500, { ok: false, error: err && err.message ? err.message : 'Internal server error' });
    }
  });

  server.on('upgrade', (req, socket) => {
    const key = req.headers['sec-websocket-key'];
    if (!key) { socket.destroy(); return; }
    const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\n' +
      'Upgrade: websocket\r\n' +
      'Connection: Upgrade\r\n' +
      `Sec-WebSocket-Accept: ${accept}\r\n\r\n`
    );

    const client = {
      socket,
      closed: false,
      buffer: Buffer.alloc(0),
      room: null,
      playerId: null,
      card: null,
      input: { ix: 0, iy: 0, ab: false, swap: false, flare: false, fire: true }
    };

    socket.on('data', (chunk) => {
      client.buffer = Buffer.concat([client.buffer, chunk]);
      const { messages, remaining } = decodeWsFrames(client.buffer);
      client.buffer = remaining;

      for (const m of messages) {
        if (m.close) {
          removeClient(client);
          socket.end();
          return;
        }
        if (m.ping) {
          // Pong frame
          const pong = Buffer.concat([Buffer.from([0x8a, m.ping.length]), m.ping]);
          try { socket.write(pong); } catch (_) {}
          continue;
        }
        if (!m.text) continue;
        let msg;
        try { msg = JSON.parse(m.text); } catch (_) { continue; }
        if (!msg || typeof msg !== 'object') continue;

        if (msg.type === 'ping') {
          sendJson(client, { type: 'pong', t: Number(msg.t) || Date.now() });
          continue;
        }

        if (msg.type === 'join_room') {
          const code = String(msg.roomCode || 'ONLINE-1').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '') || 'ONLINE-1';
          const modeId = getPitModeConfig(msg.modeId).id;
          let room = rooms.get(code);
          if (!room) {
            room = { code, modeId, clients: [], hostPlayerId: 'p1', state: null, tickInterval: null };
            rooms.set(code, room);
          } else if (room.state && room.state.status === 'finished') {
            // Reset finished room cleanly so returning testers can launch a rematch immediately
            stopRoomLoop(room);
            room.state = null;
            if (room.clients.length === 0) room.modeId = modeId;
          }
          const cfg = getPitModeConfig(room.modeId);
          if (room.state && room.state.status === 'active') {
            sendJson(client, { type: 'error', message: `Room ${code} is already in flight.` });
            continue;
          }
          if (room.clients.length >= cfg.maxPlayers) {
            sendJson(client, { type: 'error', message: `Room ${code} is full (${cfg.maxPlayers}/${cfg.maxPlayers}).` });
            continue;
          }
          client.room = room;
          client.card = msg.card || null;
          client.playerId = `p${room.clients.length + 1}`;
          if (room.clients.length === 0) room.hostPlayerId = client.playerId;
          room.clients.push(client);
          logServerEvent('info', 'room_join', {
            roomCode: room.code,
            modeId: room.modeId,
            playerId: client.playerId,
            callsign: (client.card && client.card.callsign) || client.playerId,
            humans: room.clients.length
          });
          broadcastRoomLobby(room);
        } else if (msg.type === 'start_match' && client.room) {
          if (client.playerId === client.room.hostPlayerId) {
            startRoomMatch(client.room, msg.fillWithBots !== false);
          }
        } else if (msg.type === 'input' && client.room) {
          const inp = msg.input || {};
          client.input.ix = Math.max(-1, Math.min(1, Number(inp.ix) || 0));
          client.input.iy = Math.max(-1, Math.min(1, Number(inp.iy) || 0));
          client.input.ab = Boolean(inp.ab);
          if (inp.swap) client.input.swap = true;
          if (inp.flare) client.input.flare = true;
        }
      }
    });

    socket.on('close', () => removeClient(client, 'socket_close'));
    socket.on('error', (err) => {
      logServerEvent('warn', 'ws_socket_error', {
        roomCode: client.room ? client.room.code : null,
        playerId: client.playerId,
        err: err && err.message ? err.message : 'socket_error'
      });
      removeClient(client, 'socket_error');
    });
  });

  return {
    server,
    rooms,
    getDiagnostics: () => serverLogs.slice(),
    listen() {
      return new Promise((resolve) => {
        server.listen(port, host, () => {
          const addr = server.address();
          logServerEvent('info', 'server_listen', { host, port: addr.port, storage: store.getBackendKind() });
          resolve({ port: addr.port, host });
        });
      });
    },
    close() {
      for (const room of rooms.values()) stopRoomLoop(room);
      rooms.clear();
      return new Promise((resolve) => server.close(() => resolve()));
    }
  };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  process.on('uncaughtException', (err) => {
    console.error('[THE PIT][CRASH] uncaughtException:', err && err.stack ? err.stack : err);
  });
  process.on('unhandledRejection', (reason) => {
    console.error('[THE PIT][CRASH] unhandledRejection:', reason && reason.stack ? reason.stack : reason);
  });
  const port = Number(process.env.PORT) || 8787;
  const host = process.env.HOST || '0.0.0.0';
  const secret = process.env.PIT_HMAC_SECRET || null;
  const pitSrv = createPitRoomServer({ port, host, secret });
  pitSrv.listen().then(({ port: boundPort, host: boundHost }) => {
    console.log(`[THE PIT] Authoritative WebSocket Arena Server listening on ws://${boundHost}:${boundPort}`);
  });
}
