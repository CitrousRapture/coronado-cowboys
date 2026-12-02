// ============================================================
// THE PIT: LIGHTWEIGHT PILOT ACCOUNT & BINDER VAULT STORE
// ============================================================
// Zero-dependency persistence adapter for server/pitServer.mjs:
// - Production on Render: Turso (libSQL/SQLite over HTTPS /v2/pipeline) via
//   TURSO_DATABASE_URL + TURSO_AUTH_TOKEN env vars.
// - Local dev & tests: automatic in-memory fallback (with optional JSON file dump).
// Passwords use Node 22 built-in crypto.scryptSync + per-user random salt.

import crypto from 'node:crypto';
import fs from 'node:fs';
import { sanitizePilotIdentity, validatePilotPassword } from '../src/pit/pilotSanitizer.js';
import { normalizePitVault } from '../src/pit/cardVault.js';

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 32).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hex] = parts;
  const expected = Buffer.from(hex, 'hex');
  const actual = crypto.scryptSync(password, salt, 32);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function normalizeTursoHttpUrl(raw) {
  let u = String(raw || '').trim();
  if (!u) return '';
  if (u.startsWith('libsql://')) u = 'https://' + u.slice(9);
  else if (u.startsWith('wss://')) u = 'https://' + u.slice(6);
  else if (u.startsWith('ws://')) u = 'http://' + u.slice(5);
  return u.replace(/\/+$/, '');
}

function toTursoArg(v) {
  if (v === null || v === undefined) return { type: 'null' };
  if (typeof v === 'number' && Number.isInteger(v)) return { type: 'integer', value: String(v) };
  if (typeof v === 'number') return { type: 'float', value: v };
  return { type: 'text', value: String(v) };
}

function extractTursoRows(resultObj) {
  const res = resultObj && resultObj.response && resultObj.response.result;
  if (!res || !Array.isArray(res.cols) || !Array.isArray(res.rows)) return [];
  const colNames = res.cols.map((c) => c.name);
  return res.rows.map((row) => {
    const out = {};
    for (let i = 0; i < colNames.length; i++) {
      const cell = row[i];
      if (!cell || cell.type === 'null') out[colNames[i]] = null;
      else if (cell.type === 'integer') out[colNames[i]] = Number(cell.value);
      else if (cell.type === 'float') out[colNames[i]] = Number(cell.value);
      else out[colNames[i]] = cell.value;
    }
    return out;
  });
}

function createTursoDriver(tursoUrl, tursoToken) {
  const endpoint = `${normalizeTursoHttpUrl(tursoUrl)}/v2/pipeline`;

  async function execBatch(statements) {
    const requests = statements.map((st) => ({
      type: 'execute',
      stmt: {
        sql: st.sql,
        args: (st.args || []).map(toTursoArg)
      }
    }));
    requests.push({ type: 'close' });

    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tursoToken}`
      },
      body: JSON.stringify({ requests })
    });
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '');
      throw new Error(`Turso HTTP ${resp.status}: ${txt.slice(0, 180)}`);
    }
    const json = await resp.json();
    const results = Array.isArray(json.results) ? json.results : [];
    for (const r of results) {
      if (r.type === 'error') {
        throw new Error(r.error?.message || 'Turso SQL error');
      }
    }
    return results.map(extractTursoRows);
  }

  async function initSchema() {
    await execBatch([
      {
        sql: `CREATE TABLE IF NOT EXISTS pilots (
          id TEXT PRIMARY KEY,
          handle_key TEXT UNIQUE NOT NULL,
          first_name TEXT NOT NULL,
          last_name TEXT NOT NULL DEFAULT '',
          display_name TEXT NOT NULL,
          callsign TEXT NOT NULL DEFAULT 'PILOT',
          portrait_id TEXT NOT NULL DEFAULT 'rookie_placeholder',
          password_hash TEXT NOT NULL,
          created_at INTEGER NOT NULL,
          last_login_at INTEGER NOT NULL
        )`
      },
      {
        sql: `CREATE TABLE IF NOT EXISTS pit_vaults (
          pilot_id TEXT PRIMARY KEY REFERENCES pilots(id),
          vault_json TEXT NOT NULL,
          version INTEGER NOT NULL DEFAULT 1,
          updated_at INTEGER NOT NULL
        )`
      }
    ]);
  }

  return {
    kind: 'turso',
    initSchema,
    async findPilotByHandle(handleKey) {
      const [rows] = await execBatch([
        { sql: 'SELECT * FROM pilots WHERE handle_key = ? LIMIT 1', args: [handleKey] }
      ]);
      return rows[0] || null;
    },
    async findPilotById(id) {
      const [rows] = await execBatch([
        { sql: 'SELECT * FROM pilots WHERE id = ? LIMIT 1', args: [id] }
      ]);
      return rows[0] || null;
    },
    async insertPilotWithVault(pilot, vault) {
      await execBatch([
        {
          sql: `INSERT INTO pilots (id, handle_key, first_name, last_name, display_name, callsign, portrait_id, password_hash, created_at, last_login_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            pilot.id, pilot.handle_key, pilot.first_name, pilot.last_name,
            pilot.display_name, pilot.callsign, pilot.portrait_id,
            pilot.password_hash, pilot.created_at, pilot.last_login_at
          ]
        },
        {
          sql: `INSERT INTO pit_vaults (pilot_id, vault_json, version, updated_at) VALUES (?, ?, 1, ?)`,
          args: [pilot.id, JSON.stringify(vault), Date.now()]
        }
      ]);
    },
    async touchPilotLogin(pilotId, ts) {
      await execBatch([
        { sql: 'UPDATE pilots SET last_login_at = ? WHERE id = ?', args: [ts, pilotId] }
      ]);
    },
    async getVaultRow(pilotId) {
      const [rows] = await execBatch([
        { sql: 'SELECT pilot_id, vault_json, version, updated_at FROM pit_vaults WHERE pilot_id = ? LIMIT 1', args: [pilotId] }
      ]);
      return rows[0] || null;
    },
    async upsertVault(pilotId, vault) {
      const now = Date.now();
      await execBatch([
        {
          sql: `INSERT INTO pit_vaults (pilot_id, vault_json, version, updated_at)
                VALUES (?, ?, 1, ?)
                ON CONFLICT(pilot_id) DO UPDATE SET
                  vault_json = excluded.vault_json,
                  version = pit_vaults.version + 1,
                  updated_at = excluded.updated_at`,
          args: [pilotId, JSON.stringify(vault), now]
        }
      ]);
      return this.getVaultRow(pilotId);
    },
    async listRoster(limit = 32) {
      const [rows] = await execBatch([
        {
          sql: `SELECT p.id, p.display_name, p.callsign, p.portrait_id, p.last_login_at, v.vault_json
                FROM pilots p
                LEFT JOIN pit_vaults v ON v.pilot_id = p.id
                ORDER BY p.last_login_at DESC
                LIMIT ?`,
          args: [Math.max(1, Math.min(64, limit))]
        }
      ]);
      return rows;
    }
  };
}

function createMemoryDriver(localFilePath = null) {
  const pilotsById = new Map();
  const pilotIdByHandle = new Map();
  const vaultsByPilotId = new Map();

  function loadLocalFile() {
    if (!localFilePath) return;
    try {
      if (!fs.existsSync(localFilePath)) return;
      const parsed = JSON.parse(fs.readFileSync(localFilePath, 'utf8'));
      for (const p of parsed.pilots || []) {
        pilotsById.set(p.id, p);
        pilotIdByHandle.set(p.handle_key, p.id);
      }
      for (const v of parsed.vaults || []) {
        vaultsByPilotId.set(v.pilot_id, v);
      }
    } catch (_) {}
  }

  function flushLocalFile() {
    if (!localFilePath) return;
    try {
      const payload = {
        pilots: [...pilotsById.values()],
        vaults: [...vaultsByPilotId.values()]
      };
      fs.writeFileSync(localFilePath, JSON.stringify(payload, null, 2));
    } catch (_) {}
  }

  loadLocalFile();

  return {
    kind: localFilePath ? 'local_file' : 'memory',
    async initSchema() {},
    async findPilotByHandle(handleKey) {
      const id = pilotIdByHandle.get(handleKey);
      return id ? pilotsById.get(id) : null;
    },
    async findPilotById(id) {
      return pilotsById.get(id) || null;
    },
    async insertPilotWithVault(pilot, vault) {
      pilotsById.set(pilot.id, { ...pilot });
      pilotIdByHandle.set(pilot.handle_key, pilot.id);
      vaultsByPilotId.set(pilot.id, {
        pilot_id: pilot.id,
        vault_json: JSON.stringify(vault),
        version: 1,
        updated_at: Date.now()
      });
      flushLocalFile();
    },
    async touchPilotLogin(pilotId, ts) {
      const p = pilotsById.get(pilotId);
      if (p) { p.last_login_at = ts; flushLocalFile(); }
    },
    async getVaultRow(pilotId) {
      return vaultsByPilotId.get(pilotId) || null;
    },
    async upsertVault(pilotId, vault) {
      const prev = vaultsByPilotId.get(pilotId);
      const next = {
        pilot_id: pilotId,
        vault_json: JSON.stringify(vault),
        version: (prev ? prev.version : 0) + 1,
        updated_at: Date.now()
      };
      vaultsByPilotId.set(pilotId, next);
      flushLocalFile();
      return next;
    },
    async listRoster(limit = 32) {
      return [...pilotsById.values()]
        .sort((a, b) => (b.last_login_at || 0) - (a.last_login_at || 0))
        .slice(0, Math.max(1, Math.min(64, limit)))
        .map((p) => {
          const v = vaultsByPilotId.get(p.id);
          return {
            id: p.id,
            display_name: p.display_name,
            callsign: p.callsign,
            portrait_id: p.portrait_id,
            last_login_at: p.last_login_at,
            vault_json: v ? v.vault_json : null
          };
        });
    }
  };
}

export function createPitStore({
  secret,
  tursoUrl = process.env.TURSO_DATABASE_URL || '',
  tursoToken = process.env.TURSO_AUTH_TOKEN || '',
  localFilePath = process.env.PIT_LOCAL_DB_FILE || null
} = {}) {
  const tokenSecret = secret || crypto.randomBytes(24).toString('hex');
  const useTurso = Boolean(tursoUrl && tursoToken);
  const driver = useTurso ? createTursoDriver(tursoUrl, tursoToken) : createMemoryDriver(localFilePath);

  let schemaPromise = null;
  async function ensureReady() {
    if (!schemaPromise) {
      schemaPromise = driver.initSchema().catch((err) => {
        schemaPromise = null;
        throw err;
      });
    }
    return schemaPromise;
  }

  function createSessionToken(pilotId) {
    const payload = Buffer.from(JSON.stringify({
      pid: pilotId,
      iat: Date.now()
    }), 'utf8').toString('base64url');
    const sig = crypto.createHmac('sha256', tokenSecret).update(payload).digest('base64url');
    return `${payload}.${sig}`;
  }

  function verifySessionToken(token) {
    const parts = String(token || '').split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expected = crypto.createHmac('sha256', tokenSecret).update(payload).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    try {
      const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      return parsed && parsed.pid ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function toPublicPilot(row) {
    return {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      displayName: row.display_name,
      callsign: row.callsign,
      portraitId: row.portrait_id || 'rookie_placeholder',
      portraitAsset: 'assets/pit_portrait_rookie.png',
      createdAt: row.created_at,
      lastLoginAt: row.last_login_at
    };
  }

  function parseVaultRow(row) {
    if (!row || !row.vault_json) return normalizePitVault(null);
    try {
      return normalizePitVault(JSON.parse(row.vault_json));
    } catch (_) {
      return normalizePitVault(null);
    }
  }

  return {
    getBackendKind: () => driver.kind,
    ensureReady,
    createSessionToken,
    verifySessionToken,

    async registerPilot({ firstName, lastName = '', password, initialVault = null }) {
      await ensureReady();
      const ident = sanitizePilotIdentity(firstName, lastName);
      if (!ident.ok) return { ok: false, status: 400, error: ident.error };
      const pwCheck = validatePilotPassword(password);
      if (!pwCheck.ok) return { ok: false, status: 400, error: pwCheck.error };

      const existing = await driver.findPilotByHandle(ident.handleKey);
      if (existing) {
        return { ok: false, status: 409, error: `Pilot "${ident.displayName}" already exists. Switch to Sign In instead.` };
      }

      const now = Date.now();
      const pilot = {
        id: `plt_${crypto.randomBytes(8).toString('hex')}`,
        handle_key: ident.handleKey,
        first_name: ident.firstName,
        last_name: ident.lastName,
        display_name: ident.displayName,
        callsign: ident.callsign,
        portrait_id: 'rookie_placeholder',
        password_hash: hashPassword(pwCheck.password),
        created_at: now,
        last_login_at: now
      };
      const cleanVault = initialVault ? normalizePitVault(initialVault) : normalizePitVault(null);
      await driver.insertPilotWithVault(pilot, cleanVault);

      return {
        ok: true,
        token: createSessionToken(pilot.id),
        pilot: toPublicPilot(pilot),
        vault: cleanVault,
        version: 1
      };
    },

    async loginPilot({ firstName, lastName = '', password }) {
      await ensureReady();
      const ident = sanitizePilotIdentity(firstName, lastName);
      if (!ident.ok) return { ok: false, status: 400, error: ident.error };
      const pwCheck = validatePilotPassword(password);
      if (!pwCheck.ok) return { ok: false, status: 400, error: pwCheck.error };

      const row = await driver.findPilotByHandle(ident.handleKey);
      if (!row || !verifyPassword(pwCheck.password, row.password_hash)) {
        return { ok: false, status: 401, error: 'Invalid pilot name or password.' };
      }

      const now = Date.now();
      await driver.touchPilotLogin(row.id, now);
      row.last_login_at = now;
      const vRow = await driver.getVaultRow(row.id);

      return {
        ok: true,
        token: createSessionToken(row.id),
        pilot: toPublicPilot(row),
        vault: parseVaultRow(vRow),
        version: vRow ? vRow.version : 1
      };
    },

    async getAuthenticatedPilot(token) {
      await ensureReady();
      const claims = verifySessionToken(token);
      if (!claims) return null;
      const row = await driver.findPilotById(claims.pid);
      if (!row) return null;
      const vRow = await driver.getVaultRow(row.id);
      return {
        pilot: toPublicPilot(row),
        vault: parseVaultRow(vRow),
        version: vRow ? vRow.version : 1
      };
    },

    async saveAuthenticatedVault(token, incomingVault) {
      await ensureReady();
      const claims = verifySessionToken(token);
      if (!claims) return { ok: false, status: 401, error: 'Session expired. Please sign in again.' };
      const row = await driver.findPilotById(claims.pid);
      if (!row) return { ok: false, status: 401, error: 'Pilot not found.' };
      const cleanVault = normalizePitVault(incomingVault);
      const saved = await driver.upsertVault(row.id, cleanVault);
      return {
        ok: true,
        vault: cleanVault,
        version: saved ? saved.version : 1,
        updatedAt: saved ? saved.updated_at : Date.now()
      };
    },

    async listPilotRoster(limit = 24) {
      await ensureReady();
      const rows = await driver.listRoster(limit);
      return rows.map((r) => {
        let cardCount = 0;
        let wins = 0;
        let losses = 0;
        let topCardTitle = 'VF-1 LINE TOMCAT';
        let topPower = 0;
        if (r.vault_json) {
          try {
            const v = JSON.parse(r.vault_json);
            const cards = Array.isArray(v.cards) ? v.cards : [];
            cardCount = cards.length;
            wins = Number(v.wins) || 0;
            losses = Number(v.losses) || 0;
            for (const c of cards) {
              if ((c.powerScore || 0) > topPower) {
                topPower = c.powerScore || 0;
                topCardTitle = c.title || topCardTitle;
              }
            }
          } catch (_) {}
        }
        return {
          id: r.id,
          displayName: r.display_name,
          callsign: r.callsign,
          portraitAsset: 'assets/pit_portrait_rookie.png',
          cardCount,
          wins,
          losses,
          topCardTitle,
          topPower,
          lastLoginAt: r.last_login_at
        };
      });
    }
  };
}
