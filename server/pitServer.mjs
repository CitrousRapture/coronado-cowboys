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
  createPitBossMatch,
  sanitizeTurnOrders,
  resolvePitBossTurn,
  PIT_BOSS_FORMATS
} from '../src/pitboss/pitBossEngine.js';
import {
  createWsFrameDecoder,
  encodeWsFrame,
  encodeWsPing,
  encodeWsPong,
  encodeWsClose
} from './wsCodec.mjs';

const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const PIT_BOSS_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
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

function generatePitBossMatchCode() {
  const bytes = crypto.randomBytes(6);
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += PIT_BOSS_CODE_ALPHABET[bytes[i] & 31];
  }
  return code;
}

function decodePitBossMatchCode(rawSegment) {
  let decoded = '';
  try {
    decoded = decodeURIComponent(String(rawSegment || '')).trim().toUpperCase();
  } catch (_) {
    return '';
  }
  return /^[A-Z0-9_-]{3,16}$/.test(decoded) ? decoded : '';
}

function safeJsonParse(raw, fallback = null) {
  if (!raw) return fallback;
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch (_) {
    return fallback;
  }
}

function sanitizePitBossSquadCards(rawCards, maxUnits) {
  if (!Array.isArray(rawCards)) return null;
  const clean = [];
  for (const card of rawCards.slice(0, maxUnits)) {
    const sanitized = sanitizeIncomingCard(card);
    if (sanitized) clean.push(sanitized);
  }
  return clean.length > 0 ? clean : null;
}

function sanitizePitBossQueuedTurns(rawQueuedTurns) {
  if (!Array.isArray(rawQueuedTurns)) return [];
  const out = [];
  for (const entry of rawQueuedTurns.slice(0, 2)) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const rawUnits = entry.units && typeof entry.units === 'object' && !Array.isArray(entry.units)
      ? entry.units
      : entry;
    const cleanUnits = {};
    let count = 0;
    for (const unitId of Object.keys(rawUnits)) {
      if (unitId === '__proto__' || unitId === 'constructor' || unitId === 'prototype') continue;
      if (count >= 4) break;
      const u = rawUnits[unitId];
      if (!u || typeof u !== 'object' || Array.isArray(u)) continue;
      const cleanU = {};
      if (Number.isInteger(u.destCol)) cleanU.destCol = u.destCol;
      if (Number.isInteger(u.destRow)) cleanU.destRow = u.destRow;
      if (u.destFacing !== undefined && Number.isFinite(Number(u.destFacing))) cleanU.destFacing = Number(u.destFacing);
      if (u.useAfterburner !== undefined) cleanU.useAfterburner = Boolean(u.useAfterburner);
      if (u.altitude === 0 || u.altitude === 1) cleanU.altitude = u.altitude;
      if (typeof u.weaponId === 'string') cleanU.weaponId = u.weaponId.slice(0, 32);
      if (typeof u.targetUnitId === 'string') cleanU.targetUnitId = u.targetUnitId.slice(0, 32);
      if (u.autoFlare !== undefined) cleanU.autoFlare = Boolean(u.autoFlare);
      if (u.useRulerSpecial !== undefined) cleanU.useRulerSpecial = Boolean(u.useRulerSpecial);
      if (u.rulerAngleRad !== undefined && Number.isFinite(Number(u.rulerAngleRad))) cleanU.rulerAngleRad = Number(u.rulerAngleRad);
      if (u.rulerDistUnits !== undefined && Number.isFinite(Number(u.rulerDistUnits))) cleanU.rulerDistUnits = Number(u.rulerDistUnits);
      cleanUnits[unitId.slice(0, 32)] = cleanU;
      count++;
    }
    if (count > 0) out.push({ units: cleanUnits });
  }
  return out;
}

function toRoundTrippableOrders(sanitized) {
  if (!sanitized || typeof sanitized !== 'object') return null;
  const units = {};
  for (const [uid, u] of Object.entries(sanitized.units || {})) {
    const out = { ...u };
    if (u && u.rulerOrder) {
      out.useRulerSpecial = true;
      out.rulerAngleRad = u.rulerOrder.angleRad;
      out.rulerDistUnits = u.rulerOrder.distUnits;
    }
    units[uid] = out;
  }
  return {
    side: sanitized.side,
    turn: sanitized.turn,
    units
  };
}

function sideTookCritOrDeath(side, prevState, nextState, replay) {
  const sideUnitIds = new Set(
    (prevState && Array.isArray(prevState.units) ? prevState.units : [])
      .filter((u) => u.side === side)
      .map((u) => u.id)
  );
  const evts = (replay && Array.isArray(replay.events)) ? replay.events : [];
  for (const ev of evts) {
    if (ev.type === 'attack' && sideUnitIds.has(ev.targetId)) {
      if (ev.crit || ev.splashed) return true;
    }
    if (ev.type === 'burn' && sideUnitIds.has(ev.unitId)) {
      if (ev.splashed) return true;
    }
  }
  const prevAlive = (prevState && Array.isArray(prevState.units) ? prevState.units : [])
    .filter((u) => u.side === side && u.alive).length;
  const nextAlive = (nextState && Array.isArray(nextState.units) ? nextState.units : [])
    .filter((u) => u.side === side && u.alive).length;
  return nextAlive < prevAlive;
}

function formatPitBossMatchSummary(record, pilotId) {
  const yourSide = record.p1PilotId === pilotId ? 'p1' : 'p2';
  const p1Ord = safeJsonParse(record.p1OrdersJson, null);
  const p2Ord = safeJsonParse(record.p2OrdersJson, null);
  const p1Committed = Boolean(p1Ord && p1Ord.turn === record.turnNumber);
  const p2Committed = Boolean(p2Ord && p2Ord.turn === record.turnNumber);
  const hasCommittedOrders = record.status === 'active' && (yourSide === 'p1' ? p1Committed : p2Committed);
  const opponentCommitted = record.status === 'active' && (yourSide === 'p1' ? p2Committed : p1Committed);
  return {
    matchCode: record.matchCode,
    format: record.format,
    mapTheme: record.mapTheme,
    status: record.status,
    turn: record.turnNumber,
    p1Name: record.p1Name,
    p2Name: record.p2Name,
    yourSide,
    needsYourOrders: record.status === 'active' && !hasCommittedOrders,
    opponentCommitted,
    winnerSide: record.winnerSide || null,
    updatedAt: record.updatedAt
  };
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
  const pitBossMatchLocks = new Map();
  const MAX_SERVER_LOGS = 150;
  const serverLogs = [];

  async function withPitBossMatchLock(code, fn) {
    const prev = pitBossMatchLocks.get(code) || Promise.resolve();
    let release;
    const next = new Promise((resolve) => { release = resolve; });
    const chained = prev.then(() => next);
    pitBossMatchLocks.set(code, chained);
    await prev;
    try {
      return await fn();
    } finally {
      release();
      if (pitBossMatchLocks.get(code) === chained) {
        pitBossMatchLocks.delete(code);
      }
    }
  }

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

  async function requireAuthenticatedPilot(req, res) {
    const token = getBearerToken(req);
    if (!token) {
      sendHttpJson(res, 401, { ok: false, error: 'Not signed in.' });
      return null;
    }
    const session = await store.getAuthenticatedPilot(token);
    if (!session) {
      sendHttpJson(res, 401, { ok: false, error: 'Not signed in.' });
      return null;
    }
    return session;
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
        const session = await requireAuthenticatedPilot(req, res);
        if (!session) return;
        sendHttpJson(res, 200, { ok: true, ...session });
        return;
      }

      if (urlPath === '/api/vault' && method === 'GET') {
        const session = await requireAuthenticatedPilot(req, res);
        if (!session) return;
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

      // ---------------- PIT BOSS ASYNC MULTIPLAYER HTTP API ----------------
      if (urlPath === '/api/pitboss/matches' && method === 'GET') {
        const session = await requireAuthenticatedPilot(req, res);
        if (!session) return;
        const records = await store.listPitBossMatchesForPilot(session.pilot.id, 20);
        const matches = records.map((rec) => formatPitBossMatchSummary(rec, session.pilot.id));
        sendHttpJson(res, 200, { ok: true, matches });
        return;
      }

      if (urlPath === '/api/pitboss/matches' && method === 'POST') {
        const session = await requireAuthenticatedPilot(req, res);
        if (!session) return;
        const body = await readJsonBody(req);
        const rawFormat = body && body.format !== undefined ? String(body.format).trim().toLowerCase() : '2v2';
        const fmt = PIT_BOSS_FORMATS[rawFormat];
        if (!fmt) {
          sendHttpJson(res, 400, { ok: false, error: 'Invalid match format. Choose 1v1, 2v2, or 4v4.' });
          return;
        }
        const mapTheme = String((body && body.mapTheme) || 'pacific').trim().toLowerCase() === 'hormuz'
          ? 'hormuz'
          : 'pacific';
        const p1Cards = sanitizePitBossSquadCards(body && body.cards, fmt.unitsPerSide);
        const p1Name = String(session.pilot.displayName || session.pilot.callsign || 'BLUE SQUADRON').slice(0, 28);
        const seed = crypto.randomBytes(4).readUInt32BE(0) || 19860516;

        const initialMatch = createPitBossMatch({
          format: fmt.id,
          p1Cards,
          p2Cards: null,
          p1Name,
          p2Name: 'AWAITING CHALLENGER',
          mapTheme,
          seed
        });
        initialMatch.status = 'waiting';

        let created = null;
        for (let attempt = 0; attempt < 8; attempt++) {
          const candidate = generatePitBossMatchCode();
          const existing = await store.getPitBossMatchRecord(candidate);
          if (existing) continue;
          try {
            created = await store.createPitBossMatchRecord({
              matchCode: candidate,
              format: fmt.id,
              mapTheme,
              p1PilotId: session.pilot.id,
              p1Name,
              stateJson: JSON.stringify(initialMatch),
              p1QueueJson: null,
              p1CardsJson: p1Cards ? JSON.stringify(p1Cards) : null
            });
            break;
          } catch (_) {
            // Retry on rare code collision
          }
        }
        if (!created) {
          sendHttpJson(res, 500, { ok: false, error: 'Failed to allocate unique match code.' });
          return;
        }
        logServerEvent('info', 'pitboss_match_create', {
          matchCode: created.matchCode,
          format: fmt.id,
          mapTheme,
          p1: p1Name
        });
        sendHttpJson(res, 201, {
          ok: true,
          matchCode: created.matchCode,
          yourSide: 'p1',
          match: initialMatch
        });
        return;
      }

      const pitBossJoinMatch = urlPath.match(/^\/api\/pitboss\/matches\/([^/]+)\/join$/);
      if (pitBossJoinMatch && method === 'POST') {
        const session = await requireAuthenticatedPilot(req, res);
        if (!session) return;
        const code = decodePitBossMatchCode(pitBossJoinMatch[1]);
        if (!code) {
          sendHttpJson(res, 404, { ok: false, error: 'Match not found.' });
          return;
        }
        const body = await readJsonBody(req);
        await withPitBossMatchLock(code, async () => {
          const record = await store.getPitBossMatchRecord(code);
          if (!record) {
            sendHttpJson(res, 404, { ok: false, error: 'Match not found.' });
            return;
          }
          if (record.p1PilotId === session.pilot.id) {
            sendHttpJson(res, 400, { ok: false, error: 'You cannot join your own match.' });
            return;
          }
          if (record.status !== 'waiting' || record.p2PilotId) {
            sendHttpJson(res, 409, { ok: false, error: 'Match is already full or active.' });
            return;
          }

          const fmt = PIT_BOSS_FORMATS[record.format] || PIT_BOSS_FORMATS['2v2'];
          const p1Cards = safeJsonParse(record.p1CardsJson, null);
          const p2Cards = sanitizePitBossSquadCards(body && body.cards, fmt.unitsPerSide);
          const prevState = safeJsonParse(record.stateJson, null);
          const p2Name = String(session.pilot.displayName || session.pilot.callsign || 'RED AGGRESSORS').slice(0, 28);

          const rebuiltMatch = createPitBossMatch({
            format: fmt.id,
            p1Cards,
            p2Cards,
            p1Name: record.p1Name,
            p2Name,
            mapTheme: record.mapTheme,
            seed: (prevState && prevState.seed) || (crypto.randomBytes(4).readUInt32BE(0) || 19860516)
          });

          const joined = await store.joinPitBossMatchRecord(record.matchCode, {
            p2PilotId: session.pilot.id,
            p2Name,
            stateJson: JSON.stringify(rebuiltMatch)
          });
          if (!joined) {
            sendHttpJson(res, 409, { ok: false, error: 'Match was already joined by another pilot.' });
            return;
          }
          logServerEvent('info', 'pitboss_match_join', {
            matchCode: joined.matchCode,
            format: fmt.id,
            p2: p2Name
          });
          sendHttpJson(res, 200, {
            ok: true,
            matchCode: joined.matchCode,
            yourSide: 'p2',
            match: rebuiltMatch
          });
        });
        return;
      }

      const pitBossOrdersMatch = urlPath.match(/^\/api\/pitboss\/matches\/([^/]+)\/orders$/);
      if (pitBossOrdersMatch && method === 'POST') {
        const session = await requireAuthenticatedPilot(req, res);
        if (!session) return;
        const code = decodePitBossMatchCode(pitBossOrdersMatch[1]);
        if (!code) {
          sendHttpJson(res, 404, { ok: false, error: 'Match not found.' });
          return;
        }
        const body = await readJsonBody(req);
        await withPitBossMatchLock(code, async () => {
          const record = await store.getPitBossMatchRecord(code);
          if (!record) {
            sendHttpJson(res, 404, { ok: false, error: 'Match not found.' });
            return;
          }
          const yourSide = record.p1PilotId === session.pilot.id
            ? 'p1'
            : (record.p2PilotId === session.pilot.id ? 'p2' : null);
          if (!yourSide) {
            sendHttpJson(res, 403, { ok: false, error: 'You are not a participant in this match.' });
            return;
          }
          if (record.status !== 'active') {
            const msg = record.status === 'waiting'
              ? 'Waiting for a challenger to join before submitting orders.'
              : 'Match has already finished.';
            sendHttpJson(res, 409, { ok: false, error: msg });
            return;
          }

          const state = safeJsonParse(record.stateJson, null);
          if (!state || state.status !== 'active') {
            sendHttpJson(res, 409, { ok: false, error: 'Match is not active.' });
            return;
          }

          const rawOrdersInput = (body && body.orders && typeof body.orders === 'object' && !Array.isArray(body.orders))
            ? { ...body.orders }
            : (body && typeof body === 'object' && !Array.isArray(body) ? { ...body } : {});
          if (!Array.isArray(rawOrdersInput.queuedTurns) && Array.isArray(body && body.queuedTurns)) {
            rawOrdersInput.queuedTurns = body.queuedTurns;
          }

          const sanitized = sanitizeTurnOrders(state, yourSide, rawOrdersInput);
          const cleanQueue = sanitizePitBossQueuedTurns(sanitized.queuedTurns);
          const currentTurnOrder = toRoundTrippableOrders(sanitized);

          let p1Orders = safeJsonParse(record.p1OrdersJson, null);
          let p2Orders = safeJsonParse(record.p2OrdersJson, null);
          if (p1Orders && p1Orders.turn !== state.turn) p1Orders = null;
          if (p2Orders && p2Orders.turn !== state.turn) p2Orders = null;

          let p1Queue = safeJsonParse(record.p1QueueJson, []);
          let p2Queue = safeJsonParse(record.p2QueueJson, []);
          if (!Array.isArray(p1Queue)) p1Queue = [];
          if (!Array.isArray(p2Queue)) p2Queue = [];

          if (yourSide === 'p1') {
            p1Orders = currentTurnOrder;
            p1Queue = cleanQueue;
          } else {
            p2Orders = currentTurnOrder;
            p2Queue = cleanQueue;
          }

          if (p1Orders && p2Orders) {
            const { nextState, replay } = resolvePitBossTurn(
              state,
              toRoundTrippableOrders(p1Orders),
              toRoundTrippableOrders(p2Orders)
            );
            let nextP1Orders = null;
            let nextP2Orders = null;
            let nextP1Queue = nextState.status === 'active' ? p1Queue.slice(0, 2) : [];
            let nextP2Queue = nextState.status === 'active' ? p2Queue.slice(0, 2) : [];

            if (nextState.status === 'active') {
              const p1HitHard = sideTookCritOrDeath('p1', state, nextState, replay);
              const p2HitHard = sideTookCritOrDeath('p2', state, nextState, replay);
              if (p1HitHard) nextP1Queue = [];
              if (p2HitHard) nextP2Queue = [];

              const p1CanStage = nextP1Queue.length > 0;
              const p2CanStage = nextP2Queue.length > 0;

              // Resolve strictly 1 turn per POST request. If both sides have queued
              // turns, auto-stage only the waiting opponent so the active caller can
              // watch this turn's replay and confirm or override their queued turn.
              const stageP1 = p1CanStage && (!p2CanStage || yourSide !== 'p1');
              const stageP2 = p2CanStage && (!p1CanStage || yourSide !== 'p2');

              if (stageP1) {
                const rawQueued = nextP1Queue.shift();
                const staged = sanitizeTurnOrders(nextState, 'p1', rawQueued);
                nextP1Orders = toRoundTrippableOrders(staged);
              }
              if (stageP2) {
                const rawQueued = nextP2Queue.shift();
                const staged = sanitizeTurnOrders(nextState, 'p2', rawQueued);
                nextP2Orders = toRoundTrippableOrders(staged);
              }
            }

            await store.savePitBossMatchOrdersAndState(record.matchCode, {
              status: nextState.status,
              turnNumber: nextState.turn,
              stateJson: JSON.stringify(nextState),
              p1OrdersJson: nextP1Orders ? JSON.stringify(nextP1Orders) : null,
              p2OrdersJson: nextP2Orders ? JSON.stringify(nextP2Orders) : null,
              p1QueueJson: nextP1Queue.length > 0 ? JSON.stringify(nextP1Queue) : null,
              p2QueueJson: nextP2Queue.length > 0 ? JSON.stringify(nextP2Queue) : null,
              lastReplayJson: JSON.stringify(replay),
              winnerSide: nextState.winnerSide || null
            });

            logServerEvent('info', 'pitboss_turn_resolved', {
              matchCode: record.matchCode,
              resolvedTurn: replay.turn,
              nextTurn: nextState.turn,
              status: nextState.status,
              winnerSide: nextState.winnerSide || null
            });

            sendHttpJson(res, 200, {
              ok: true,
              resolved: true,
              matchCode: record.matchCode,
              match: nextState,
              yourSide,
              hasCommittedOrders: nextState.status === 'active' && Boolean(yourSide === 'p1' ? nextP1Orders : nextP2Orders),
              opponentCommitted: nextState.status === 'active' && Boolean(yourSide === 'p1' ? nextP2Orders : nextP1Orders),
              lastReplay: replay,
              yourQueuedTurns: yourSide === 'p1' ? nextP1Queue : nextP2Queue
            });
            return;
          }

          await store.savePitBossMatchOrdersAndState(record.matchCode, {
            p1OrdersJson: p1Orders ? JSON.stringify(p1Orders) : null,
            p2OrdersJson: p2Orders ? JSON.stringify(p2Orders) : null,
            p1QueueJson: p1Queue.length > 0 ? JSON.stringify(p1Queue) : null,
            p2QueueJson: p2Queue.length > 0 ? JSON.stringify(p2Queue) : null
          });

          const existingReplay = safeJsonParse(record.lastReplayJson, null) || state.lastReplay || null;
          sendHttpJson(res, 200, {
            ok: true,
            resolved: false,
            matchCode: record.matchCode,
            match: state,
            yourSide,
            hasCommittedOrders: true,
            opponentCommitted: false,
            lastReplay: existingReplay,
            yourQueuedTurns: yourSide === 'p1' ? p1Queue : p2Queue
          });
        });
        return;
      }

      const pitBossSingleMatch = urlPath.match(/^\/api\/pitboss\/matches\/([^/]+)$/);
      if (pitBossSingleMatch && method === 'GET') {
        const session = await requireAuthenticatedPilot(req, res);
        if (!session) return;
        const code = decodePitBossMatchCode(pitBossSingleMatch[1]);
        if (!code) {
          sendHttpJson(res, 404, { ok: false, error: 'Match not found.' });
          return;
        }
        const record = await store.getPitBossMatchRecord(code);
        if (!record) {
          sendHttpJson(res, 404, { ok: false, error: 'Match not found.' });
          return;
        }
        const yourSide = record.p1PilotId === session.pilot.id
          ? 'p1'
          : (record.p2PilotId === session.pilot.id ? 'p2' : null);
        if (!yourSide) {
          sendHttpJson(res, 403, { ok: false, error: 'You are not a participant in this match.' });
          return;
        }

        const state = safeJsonParse(record.stateJson, null);
        const lastReplay = safeJsonParse(record.lastReplayJson, null) || (state && state.lastReplay) || null;
        const p1Orders = safeJsonParse(record.p1OrdersJson, null);
        const p2Orders = safeJsonParse(record.p2OrdersJson, null);
        const currentTurn = state ? state.turn : record.turnNumber;
        const p1Committed = Boolean(p1Orders && p1Orders.turn === currentTurn);
        const p2Committed = Boolean(p2Orders && p2Orders.turn === currentTurn);
        const hasCommittedOrders = record.status === 'active' && (yourSide === 'p1' ? p1Committed : p2Committed);
        const opponentCommitted = record.status === 'active' && (yourSide === 'p1' ? p2Committed : p1Committed);
        const yourQueue = safeJsonParse(yourSide === 'p1' ? record.p1QueueJson : record.p2QueueJson, []);

        // STRICT FOG-OF-WAR: Never include opponent pending orders or opponent queued turns!
        sendHttpJson(res, 200, {
          ok: true,
          matchCode: record.matchCode,
          match: state,
          yourSide,
          hasCommittedOrders,
          opponentCommitted,
          lastReplay,
          yourQueuedTurns: Array.isArray(yourQueue) ? yourQueue : []
        });
        return;
      }

      if (urlPath.startsWith('/api/pitboss/')) {
        sendHttpJson(res, 404, { ok: false, error: 'Pit Boss endpoint not found.' });
        return;
      }

      res.writeHead(200, { 'Content-Type': 'text/plain', ...corsHeaders });
      res.end('Coronado Cowboys: The Pit Authoritative WebSocket & Pilot Vault Server');
    } catch (err) {
      const msg = err && err.message ? err.message : 'Internal server error';
      if (msg === 'Invalid JSON payload') {
        sendHttpJson(res, 400, { ok: false, error: msg });
        return;
      }
      if (msg === 'Payload too large') {
        sendHttpJson(res, 413, { ok: false, error: msg });
        return;
      }
      logServerEvent('error', 'http_500', { method, urlPath, err: msg });
      sendHttpJson(res, 500, { ok: false, error: msg });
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
    store,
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
      pitBossMatchLocks.clear();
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

export const createPitServer = createPitRoomServer;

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
