// ============================================================
// THE PIT: BROWSER PILOT ACCOUNT & CLOUD BINDER SYNC CLIENT
// ============================================================
// Talks to server/pitServer.mjs HTTP API (/api/auth/*, /api/vault, /api/roster)
// using the configured Pit Server URL (defaults to Render).

import { DEFAULT_PIT_SERVER_URL, normalizePitServerUrl } from './pitTransport.js';

const SESSION_STORAGE_KEY = 'cc_pit_pilot_session_v1';

export function pitServerApiBase(rawServerUrl = DEFAULT_PIT_SERVER_URL) {
  const ws = normalizePitServerUrl(rawServerUrl);
  if (ws.startsWith('wss://')) return 'https://' + ws.slice(6);
  if (ws.startsWith('ws://')) return 'http://' + ws.slice(5);
  return ws;
}

export function loadStoredPilotSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.token || !parsed.pilot) return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

export function saveStoredPilotSession(session) {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch (_) {}
}

async function apiFetch(serverUrl, path, { method = 'GET', token = null, body = null } = {}) {
  const url = `${pitServerApiBase(serverUrl)}${path}`;
  const headers = {};
  if (body !== null) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const resp = await fetch(url, {
    method,
    mode: 'cors',
    cache: 'no-store',
    headers,
    body: body !== null ? JSON.stringify(body) : undefined
  });
  let data = null;
  try { data = await resp.json(); } catch (_) {}
  if (!resp.ok) {
    const msg = (data && data.error) || `Server responded with HTTP ${resp.status}`;
    return { ok: false, status: resp.status, error: msg };
  }
  return data || { ok: true };
}

export async function registerPitPilot(serverUrl, { firstName, lastName, password, initialVault }) {
  const res = await apiFetch(serverUrl, '/api/auth/register', {
    method: 'POST',
    body: { firstName, lastName, password, initialVault }
  });
  if (res.ok && res.token && res.pilot) {
    saveStoredPilotSession({ token: res.token, pilot: res.pilot, serverUrl: normalizePitServerUrl(serverUrl) });
  }
  return res;
}

export async function loginPitPilot(serverUrl, { firstName, lastName, password }) {
  const res = await apiFetch(serverUrl, '/api/auth/login', {
    method: 'POST',
    body: { firstName, lastName, password }
  });
  if (res.ok && res.token && res.pilot) {
    saveStoredPilotSession({ token: res.token, pilot: res.pilot, serverUrl: normalizePitServerUrl(serverUrl) });
  }
  return res;
}

export async function fetchPitPilotSession(serverUrl, token) {
  return apiFetch(serverUrl, '/api/auth/me', { method: 'GET', token });
}

export async function syncPitVaultToServer(serverUrl, token, vault) {
  return apiFetch(serverUrl, '/api/vault', { method: 'PUT', token, body: { vault } });
}

export async function fetchPitPilotRoster(serverUrl) {
  return apiFetch(serverUrl, '/api/roster', { method: 'GET' });
}
