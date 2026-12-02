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
import {
  createWsFrameDecoder,
  encodeWsFrame,
  encodeWsPing,
  encodeWsPong,
  encodeWsClose
} from './wsCodec.mjs';

const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const MAX_CARD_JSON_BYTES = 16384;
const CARD_STRING_LIMITS = {
  callsign: 24,
  title: 64,
  id: 64,
  templateId: 64,
  aircraftId: 64,
  pilotId: 64,
  rarity: 32,
  edition: 48,
  serial: 48,
  origin: 48,
  mintMethod: 48,
  mintFinish: 48,
  mintedBy: 48,
  subtitle: 128,
  aircraftName: 96,
  pilotName: 96,
  mintMotto: 96,
  portraitAsset: 160,
  flavor: 280
};

function sanitizeCardValue(value, key = '', depth = 0) {
  if (value === null || value === undefined) return value === undefined ? undefined : null;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const maxLen = CARD_STRING_LIMITS[key] || 160;
    const trimmed = key === 'callsign' ? value.trim() : value;
    return trimmed.length > maxLen ? trimmed.slice(0, maxLen) : trimmed;
  }
  if (depth >= 4) return undefined;
  if (Array.isArray(value)) {
    const out = [];
    const cap = Math.min(value.length, 24);
    for (let i = 0; i < cap; i++) {
      const cleaned = sanitizeCardValue(value[i], '', depth + 1);
      if (cleaned !== undefined) out.push(cleaned);
    }
    return out;
  }
  if (typeof value === 'object') {
    const out = {};
    let count = 0;
    for (const k of Object.keys(value)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      if (count >= 40) break;
      const cleanKey = k.length > 48 ? k.slice(0, 48) : k;
      const cleaned = sanitizeCardValue(value[k], cleanKey, depth + 1);
      if (cleaned !== undefined) {
        out[cleanKey] = cleaned;
        count++;
      }
    }
    return out;
  }
  return undefined;
}

export function sanitizeIncomingCard(card) {
  if (!card || typeof card !== 'object' || Array.isArray(card)) return null;
  let rawJson;
  try {
    rawJson = JSON.stringify(card);
  } catch (_) {
    return null;
  }
  if (!rawJson || rawJson.length > MAX_CARD_JSON_BYTES) return null;
  const sanitized = sanitizeCardValue(card, '', 0);
  if (!sanitized || typeof sanitized !== 'object') return null;
  try {
    if (JSON.stringify(sanitized).length > MAX_CARD_JSON_BYTES) return null;
  } catch (_) {
    return null;
  }
  return sanitized;
}

export function createPitRoomServer({
  port = 8787,
  host = '0.0.0.0',
  secret = null,
  storeOptions = {},
  quietLogs = false,
  heartbeatIntervalMs = 15000,
  heartbeatTimeoutMs = 30000
} = {}) {
  const serverSecret = secret || crypto.randomBytes(24).toString('hex');
  const store = createPitStore({ secret: serverSecret, ...storeOptions });
  const rooms = new Map();
  const activeClients = new Set();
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

  function leaveRoom(client, reason = 'leave') {
    const room = client.room;
    if (!room) return;
    client.room = null;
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

  function removeClient(client, reason = 'disconnect') {
    if (client.closed) return;
    client.closed = true;
    activeClients.delete(client);
    leaveRoom(client, reason);
  }

  let heartbeatInterval = null;
  if (heartbeatIntervalMs > 0) {
    heartbeatInterval = setInterval(() => {
      const now = Date.now();
      for (const client of Array.from(activeClients)) {
        if (client.closed || !client.socket || client.socket.destroyed) {
          activeClients.delete(client);
          continue;
        }
        if (now - client.lastSeenAt > heartbeatTimeoutMs) {
          logServerEvent('warn', 'ws_heartbeat_timeout', {
            roomCode: client.room ? client.room.code : null,
            playerId: client.playerId,
            idleMs: now - client.lastSeenAt
          });
          try { client.socket.write(encodeWsClose(1001, 'Heartbeat timeout')); } catch (_) {}
          removeClient(client, 'heartbeat_timeout');
          try { client.socket.destroy(); } catch (_) {}
        } else {
          try {
            client.socket.write(encodeWsPing(Buffer.from('pit')));
          } catch (_) {}
        }
      }
    }, heartbeatIntervalMs);
    if (typeof heartbeatInterval.unref === 'function') heartbeatInterval.unref();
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

  server.on('upgrade', (req, socket, head) => {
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
      decoder: createWsFrameDecoder(),
      lastSeenAt: Date.now(),
      room: null,
      playerId: null,
      card: null,
      input: { ix: 0, iy: 0, ab: false, swap: false, flare: false, fire: true }
    };
    activeClients.add(client);

    function handleChunk(chunk) {
      if (client.closed) return;
      const { messages, error } = client.decoder.push(chunk);
      if (error) {
        logServerEvent('warn', 'ws_protocol_error', {
          roomCode: client.room ? client.room.code : null,
          playerId: client.playerId,
          code: error.code,
          reason: error.reason
        });
        try { socket.write(encodeWsClose(error.code, error.reason)); } catch (_) {}
        removeClient(client, 'protocol_error');
        try { socket.destroy(); } catch (_) {}
        return;
      }

      client.lastSeenAt = Date.now();

      for (const m of messages) {
        if (m.close) {
          try { socket.write(encodeWsClose(1000, 'Normal closure')); } catch (_) {}
          removeClient(client, 'client_close');
          try { socket.end(); } catch (_) {}
          return;
        }
        if (m.ping) {
          client.lastSeenAt = Date.now();
          try { socket.write(encodeWsPong(m.ping)); } catch (_) {}
          continue;
        }
        if (m.pong) {
          client.lastSeenAt = Date.now();
          continue;
        }
        if (!m.text) continue;
        client.lastSeenAt = Date.now();
        let msg;
        try { msg = JSON.parse(m.text); } catch (_) { continue; }
        if (!msg || typeof msg !== 'object') continue;

        if (msg.type === 'ping') {
          sendJson(client, { type: 'pong', t: Number(msg.t) || Date.now() });
          continue;
        }

        if (msg.type === 'join_room') {
          if (client.room) {
            leaveRoom(client, 'switch_room');
          }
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
          const usedIds = new Set(room.clients.map((c) => c.playerId));
          let nextIdx = 1;
          while (usedIds.has(`p${nextIdx}`)) nextIdx++;
          client.room = room;
          client.card = sanitizeIncomingCard(msg.card);
          client.playerId = `p${nextIdx}`;
          client.input = { ix: 0, iy: 0, ab: false, swap: false, flare: false, fire: true };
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
    }

    socket.on('data', handleChunk);
    if (head && head.length > 0) handleChunk(head);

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
    activeClients,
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
      if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = null;
      }
      for (const room of rooms.values()) stopRoomLoop(room);
      for (const client of Array.from(activeClients)) {
        client.closed = true;
        client.room = null;
        if (client.socket && !client.socket.destroyed) {
          try { client.socket.destroy(); } catch (_) {}
        }
      }
      activeClients.clear();
      rooms.clear();
      if (typeof server.closeAllConnections === 'function') {
        try { server.closeAllConnections(); } catch (_) {}
      }
      return new Promise((resolve) => {
        if (!server.listening) {
          resolve();
          return;
        }
        server.close(() => resolve());
      });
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
  let shuttingDown = false;
  const handleSignal = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[THE PIT] Received ${signal}, closing server...`);
    pitSrv.close().finally(() => process.exit(0));
  };
  process.on('SIGTERM', () => handleSignal('SIGTERM'));
  process.on('SIGINT', () => handleSignal('SIGINT'));
  pitSrv.listen().then(({ port: boundPort, host: boundHost }) => {
    console.log(`[THE PIT] Authoritative WebSocket Arena Server listening on ws://${boundHost}:${boundPort}`);
  });
}
