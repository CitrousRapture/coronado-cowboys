// ============================================================
// PIT BOSS: BROWSER ASYNC MULTIPLAYER HTTP CLIENT
// ============================================================
// Talks to server/pitServer.mjs Pit Boss endpoints (/api/pitboss/matches*)
// reusing the configured Pit Server base URL and Pilot Bearer token auth.

import { pitServerApiBase } from '../pit/pitAccountClient.js';

function encodeMatchCode(matchCode) {
  return encodeURIComponent(String(matchCode || '').trim().toUpperCase());
}

async function pitBossApiFetch(serverUrl, path, { method = 'GET', token = null, body = null } = {}) {
  const url = `${pitServerApiBase(serverUrl)}${path}`;
  const headers = {};
  if (body !== null) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let resp;
  try {
    resp = await fetch(url, {
      method,
      mode: 'cors',
      cache: 'no-store',
      headers,
      body: body !== null ? JSON.stringify(body) : undefined
    });
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: (err && err.message) ? err.message : 'Could not reach Pit Server.'
    };
  }

  let data = null;
  try { data = await resp.json(); } catch (_) {}
  if (!resp.ok) {
    const msg = (data && data.error) || `Server responded with HTTP ${resp.status}`;
    return { ok: false, status: resp.status, error: msg };
  }
  return data || { ok: true };
}

export async function listPitBossMatches(serverUrl, token) {
  return pitBossApiFetch(serverUrl, '/api/pitboss/matches', {
    method: 'GET',
    token
  });
}

export async function createPitBossAsyncMatch(serverUrl, token, { format = '2v2', mapTheme = 'pacific', cards = null } = {}) {
  return pitBossApiFetch(serverUrl, '/api/pitboss/matches', {
    method: 'POST',
    token,
    body: { format, mapTheme, cards }
  });
}

export async function joinPitBossAsyncMatch(serverUrl, token, matchCode, { cards = null } = {}) {
  const encoded = encodeMatchCode(matchCode);
  if (!encoded) {
    return { ok: false, status: 400, error: 'Match code is required.' };
  }
  return pitBossApiFetch(serverUrl, `/api/pitboss/matches/${encoded}/join`, {
    method: 'POST',
    token,
    body: { cards }
  });
}

export async function fetchPitBossAsyncMatch(serverUrl, token, matchCode) {
  const encoded = encodeMatchCode(matchCode);
  if (!encoded) {
    return { ok: false, status: 400, error: 'Match code is required.' };
  }
  return pitBossApiFetch(serverUrl, `/api/pitboss/matches/${encoded}`, {
    method: 'GET',
    token
  });
}

export async function submitPitBossAsyncOrders(serverUrl, token, matchCode, orders) {
  const encoded = encodeMatchCode(matchCode);
  if (!encoded) {
    return { ok: false, status: 400, error: 'Match code is required.' };
  }
  return pitBossApiFetch(serverUrl, `/api/pitboss/matches/${encoded}/orders`, {
    method: 'POST',
    token,
    body: { orders }
  });
}
