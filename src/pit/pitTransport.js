// ============================================================
// THE PIT: TRANSPORT ABSTRACTION (SOLO AI, 2-TAB LOCAL, ONLINE WEBSOCKET)
// ============================================================
// Supports 1v1, 8-Jet FFA, 16-Jet Royale, and 4v4 Squadron TDM seamlessly across
// solo play, local 2-tab BroadcastChannel, and authoritative WebSocket rooms.

import { getPitModeConfig } from './pitStormSystem.js';
import { pickAiOpponentCard, computeAiPilotInput } from './pitCombatBalance.js';
import { logPitEvent, setPitDiagMeta } from './pitDiagnostics.js';

/**
 * Solo / AI Squadron transport: supports 1v1, 8 FFA, 16 Royale, and 4v4 TDM offline!
 */
export function createLocalAiTransport({ localCard, modeId = 'duel_1v1', aiTier = 'match' }) {
  const cfg = getPitModeConfig(modeId);
  const totalSlots = cfg.maxPlayers;
  const entries = [{ id: 'p1', card: localCard, team: cfg.teamBased ? 'blue' : null, isAi: false }];
  const half = Math.ceil(totalSlots / 2);

  for (let i = 1; i < totalSlots; i++) {
    const team = cfg.teamBased ? (i < half ? 'blue' : 'red') : null;
    entries.push({
      id: `p${i + 1}`,
      card: pickAiOpponentCard(aiTier, localCard),
      team,
      isAi: true
    });
  }

  return {
    kind: 'local_ai',
    role: 'host',
    localPlayerId: 'p1',
    modeId: cfg.id,
    roomCode: `${cfg.shortLabel}-AI`,
    getEntries: () => entries,
    sampleRemoteInputs(matchState) {
      const inputs = {};
      for (const id of matchState.playerOrder) {
        if (id === 'p1') continue;
        const f = matchState.fighters[id];
        if (f && f.hp > 0) inputs[id] = computeAiPilotInput(f, null, matchState);
      }
      return inputs;
    },
    sendLocalInput() {},
    broadcastSnapshot() {},
    sendMatchEnd() {},
    requestLaunchMatch() {},
    onLobbyUpdate() {},
    onSnapshot() {},
    onMatchReady(cb) {
      setTimeout(() => cb({ modeId: cfg.id, localPlayerId: 'p1', entries, role: 'host' }), 10);
    },
    onMatchEnd() {},
    onStatus() {},
    onError() {},
    close() {}
  };
}

/**
 * Local 2-Tab Human PvP transport via browser BroadcastChannel API.
 */
export function createBroadcastChannelTransport({ roomCode = 'PIT-1', role = 'host', localCard }) {
  const cleanCode = String(roomCode || 'PIT-1').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '') || 'PIT-1';
  const channelName = `coronado_pit_room_${cleanCode}`;
  const hasBc = typeof BroadcastChannel !== 'undefined';
  const bc = hasBc ? new BroadcastChannel(channelName) : null;

  let remoteInput = { ix: 0, iy: 0, ab: false, swap: false, flare: false, fire: true };
  let opponentCard = null;
  let readyFired = false;
  let readyCb = null;
  let snapCb = null;
  let endCb = null;
  let helloTimer = null;

  const post = (msg) => {
    if (!bc) return;
    try { bc.postMessage(msg); } catch (_) {}
  };

  const emitReady = () => {
    if (readyFired || !readyCb || !opponentCard) return;
    readyFired = true;
    if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
    const entries = role === 'host'
      ? [{ id: 'p1', card: localCard, team: null, isAi: false }, { id: 'p2', card: opponentCard, team: null, isAi: false }]
      : [{ id: 'p1', card: opponentCard, team: null, isAi: false }, { id: 'p2', card: localCard, team: null, isAi: false }];
    readyCb({ modeId: 'duel_1v1', localPlayerId: role === 'host' ? 'p1' : 'p2', entries, role });
  };

  if (bc) {
    bc.onmessage = (ev) => {
      const msg = ev && ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'pit_hello' && msg.role !== role) {
        opponentCard = msg.card;
        post({ type: 'pit_ack', role, card: localCard });
        emitReady();
      } else if (msg.type === 'pit_ack' && msg.role !== role) {
        opponentCard = msg.card;
        emitReady();
      } else if (msg.type === 'pit_input' && role === 'host') {
        remoteInput = msg.input || remoteInput;
      } else if (msg.type === 'pit_snapshot' && role === 'guest') {
        if (snapCb) snapCb(msg.snapshot);
      } else if (msg.type === 'pit_match_end' && role === 'guest') {
        if (endCb) endCb(msg.result);
      }
    };

    post({ type: 'pit_hello', role, card: localCard });
    helloTimer = setInterval(() => {
      if (!readyFired) post({ type: 'pit_hello', role, card: localCard });
    }, 500);
  }

  return {
    kind: 'broadcast_channel',
    role,
    localPlayerId: role === 'host' ? 'p1' : 'p2',
    modeId: 'duel_1v1',
    roomCode: cleanCode,
    sampleRemoteInputs() {
      const out = { p2: { ...remoteInput } };
      remoteInput.swap = false;
      remoteInput.flare = false;
      return out;
    },
    sendLocalInput(input) {
      if (role === 'guest') post({ type: 'pit_input', input });
    },
    broadcastSnapshot(snapshot) {
      if (role === 'host') post({ type: 'pit_snapshot', snapshot });
    },
    sendMatchEnd(result) {
      if (role === 'host') post({ type: 'pit_match_end', result });
    },
    requestLaunchMatch() {},
    onLobbyUpdate() {},
    onMatchReady(cb) {
      readyCb = cb;
      if (opponentCard) emitReady();
    },
    onSnapshot(cb) { snapCb = cb; },
    onMatchEnd(cb) { endCb = cb; },
    onStatus() {},
    onError() {},
    close() {
      if (helloTimer) { clearInterval(helloTimer); helloTimer = null; }
      if (bc) { try { bc.close(); } catch (_) {} }
    }
  };
}

export const DEFAULT_PIT_SERVER_URL = 'wss://coronado-cowboys-pit-server.onrender.com';

/**
 * Normalizes a user-pasted Pit server URL (e.g. "https://my-app.onrender.com/" or "my-app.onrender.com")
 * into a clean ws:// or wss:// WebSocket endpoint.
 */
export function normalizePitServerUrl(rawUrl) {
  let s = String(rawUrl || '').trim();
  if (!s) return DEFAULT_PIT_SERVER_URL;
  if (/^https:\/\//i.test(s)) s = 'wss://' + s.slice(8);
  else if (/^http:\/\//i.test(s)) s = 'ws://' + s.slice(7);
  else if (!/^wss?:\/\//i.test(s)) {
    const isLocal = /^(localhost|127\.0\.0\.1)(:|\/|$)/i.test(s);
    s = (isLocal ? 'ws://' : 'wss://') + s;
  }
  return s.replace(/\/+$/, '');
}

export function pitServerHealthUrl(wsUrl) {
  const clean = normalizePitServerUrl(wsUrl);
  if (clean.startsWith('wss://')) return 'https://' + clean.slice(6) + '/health';
  if (clean.startsWith('ws://')) return 'http://' + clean.slice(5) + '/health';
  return clean + '/health';
}

/**
 * Online Authoritative WebSocket Room Transport (connects to server/pitServer.mjs).
 * Supports 1v1, 8-Jet FFA, 16-Jet Royale, and 4v4 Squadron TDM with server-side
 * physics, optional AI bot backfill, Render cold-start wake retries, and HMAC receipts.
 */
export function createWebSocketRoomTransport({
  serverUrl = DEFAULT_PIT_SERVER_URL,
  roomCode = 'ONLINE-1',
  modeId = 'duel_1v1',
  localCard
}) {
  const cleanCode = String(roomCode || 'ONLINE-1').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '') || 'ONLINE-1';
  const normalizedUrl = normalizePitServerUrl(serverUrl);
  const isHostedRemote = /^wss:\/\//i.test(normalizedUrl) && !/localhost|127\.0\.0\.1/i.test(normalizedUrl);
  const maxAttempts = isHostedRemote ? 12 : 2;
  const retryDelayMs = isHostedRemote ? 4000 : 800;

  let ws = null;
  let localPlayerId = 'p1';
  let lobbyCb = null;
  let readyCb = null;
  let snapCb = null;
  let endCb = null;
  let statusCb = null;
  let errCb = null;
  let pingCb = null;
  let pingMs = null;
  let pingTimer = null;
  let closed = false;
  let hasOpenedOnce = false;
  let attempt = 0;
  let retryTimer = null;
  let lastStatusMsg = null;

  const emitStatus = (msg) => {
    lastStatusMsg = msg;
    if (statusCb) statusCb(msg);
  };

  const send = (obj) => {
    if (ws && ws.readyState === 1) {
      try { ws.send(JSON.stringify(obj)); } catch (_) {}
    }
  };

  const stopPingLoop = () => {
    if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
  };

  const startPingLoop = () => {
    stopPingLoop();
    const firePing = () => send({ type: 'ping', t: Date.now() });
    firePing();
    pingTimer = setInterval(firePing, 2500);
  };

  const pokeHealthEndpoint = () => {
    if (!isHostedRemote || typeof fetch !== 'function') return;
    try {
      fetch(pitServerHealthUrl(normalizedUrl), { mode: 'cors', cache: 'no-store' }).catch(() => {});
    } catch (_) {}
  };

  const scheduleRetry = () => {
    if (closed || hasOpenedOnce) return;
    if (attempt >= maxAttempts) {
      if (errCb) {
        errCb(`Cannot reach Pit Server at ${normalizedUrl}. Verify your Render service is live or run "npm run pit:server" locally.`);
      }
      return;
    }
    if (isHostedRemote) {
      pokeHealthEndpoint();
      emitStatus(`WAKING RENDER SERVER (ATTEMPT ${attempt + 1}/${maxAttempts}): FREE TIER COLD START CAN TAKE ~30-50s`);
    } else {
      emitStatus(`CONNECTING TO ${normalizedUrl} (ATTEMPT ${attempt + 1}/${maxAttempts})...`);
    }
    retryTimer = setTimeout(() => {
      retryTimer = null;
      connectAttempt();
    }, retryDelayMs);
  };

  const connectAttempt = () => {
    if (closed) return;
    attempt += 1;
    let settled = false;
    logPitEvent('net', 'ws_connect_attempt', { url: normalizedUrl, room: cleanCode, attempt });
    setPitDiagMeta({ roomCode: cleanCode, modeId });
    try {
      ws = new WebSocket(normalizedUrl);
      ws.onopen = () => {
        if (closed) { try { ws.close(); } catch (_) {} return; }
        settled = true;
        hasOpenedOnce = true;
        logPitEvent('net', 'ws_open', { room: cleanCode, attempt });
        startPingLoop();
        send({ type: 'join_room', roomCode: cleanCode, modeId, card: localCard });
      };
      ws.onmessage = (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch (_) { return; }
        if (!msg || typeof msg !== 'object') return;
        if (msg.type === 'pong' && typeof msg.t === 'number') {
          pingMs = Math.max(1, Math.round(Date.now() - msg.t));
          setPitDiagMeta({ pingMs });
          if (pingMs >= 180) logPitEvent('net', 'ping_spike', { pingMs });
          if (pingCb) pingCb(pingMs);
          return;
        }
        if (msg.type === 'room_lobby') {
          localPlayerId = msg.yourPlayerId || localPlayerId;
          setPitDiagMeta({ localId: localPlayerId, modeId: msg.modeId || modeId });
          logPitEvent('lobby', 'room_lobby', { room: msg.roomCode, players: (msg.players || []).length, yourId: localPlayerId, isHost: Boolean(msg.isHost) });
          if (lobbyCb) lobbyCb(msg);
        } else if (msg.type === 'match_start') {
          localPlayerId = msg.yourPlayerId || localPlayerId;
          setPitDiagMeta({ localId: localPlayerId, modeId: msg.modeId || modeId });
          logPitEvent('match', 'match_start', { modeId: msg.modeId, yourId: localPlayerId, jets: (msg.entries || []).length });
          if (readyCb) {
            readyCb({
              modeId: msg.modeId,
              localPlayerId,
              entries: msg.entries,
              role: 'remote_client'
            });
          }
        } else if (msg.type === 'snapshot') {
          if (snapCb) snapCb(msg.snapshot);
        } else if (msg.type === 'match_end') {
          logPitEvent('match', 'match_end', { winnerId: msg.result && msg.result.winnerId, elapsed: msg.result && msg.result.elapsed });
          if (endCb) endCb(msg.result);
        } else if (msg.type === 'error') {
          logPitEvent('error', 'server_error', { message: msg.message || 'Server error' });
          if (errCb) errCb(msg.message || 'Server error');
        }
      };
      ws.onerror = () => {
        logPitEvent('warn', 'ws_error', { attempt, hasOpenedOnce });
        if (closed || settled) return;
        settled = true;
        try { ws.close(); } catch (_) {}
        scheduleRetry();
      };
      ws.onclose = (ev) => {
        stopPingLoop();
        logPitEvent('net', 'ws_close', { code: ev && ev.code, reason: ev && ev.reason, closedByClient: closed });
        if (closed) return;
        if (!hasOpenedOnce && !settled) {
          settled = true;
          scheduleRetry();
        }
      };
    } catch (err) {
      logPitEvent('error', 'ws_ctor_error', { err: err && err.message ? err.message : 'ws_error' });
      if (!closed) {
        setTimeout(() => { if (errCb) errCb(err.message || 'WebSocket unavailable'); }, 10);
      }
    }
  };

  if (isHostedRemote) {
    pokeHealthEndpoint();
    emitStatus(`CONNECTING TO ${normalizedUrl} (WAKING SERVER IF ASLEEP)...`);
  }
  connectAttempt();

  return {
    kind: 'websocket',
    role: 'remote_client',
    get localPlayerId() { return localPlayerId; },
    get pingMs() { return pingMs; },
    serverUrl: normalizedUrl,
    modeId,
    roomCode: cleanCode,
    sampleRemoteInputs() { return {}; },
    sendLocalInput(input) { send({ type: 'input', input }); },
    broadcastSnapshot() {},
    sendMatchEnd() {},
    requestLaunchMatch(fillWithBots = true) {
      send({ type: 'start_match', fillWithBots: Boolean(fillWithBots) });
    },
    onLobbyUpdate(cb) { lobbyCb = cb; },
    onMatchReady(cb) { readyCb = cb; },
    onSnapshot(cb) { snapCb = cb; },
    onMatchEnd(cb) { endCb = cb; },
    onPing(cb) {
      pingCb = cb;
      if (pingMs !== null) cb(pingMs);
    },
    onStatus(cb) {
      statusCb = cb;
      if (lastStatusMsg && !hasOpenedOnce) cb(lastStatusMsg);
    },
    onError(cb) { errCb = cb; },
    close() {
      closed = true;
      stopPingLoop();
      if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
      if (ws) { try { ws.close(); } catch (_) {} ws = null; }
    }
  };
}
