// ============================================================
// THE PIT: CLIENT DIAGNOSTICS & CRASH LOG RING BUFFER
// ============================================================
// Captures uncaught errors, promise rejections, WebSocket lifecycle,
// ping spikes, and match/input telemetry so mobile & desktop testers
// can copy a clean bug report in one tap.

const MAX_ENTRIES = 120;
const entries = [];
let hooksInstalled = false;
let lastMeta = {
  roomCode: null,
  modeId: null,
  localId: null,
  pingMs: null,
  inputKind: 'unknown'
};

function fmtTime(ts) {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  const ms = String(d.getMilliseconds()).padStart(3, '0');
  return `${hh}:${mm}:${ss}.${ms}`;
}

export function installPitDiagnosticsHooks() {
  if (hooksInstalled || typeof window === 'undefined') return;
  hooksInstalled = true;

  window.addEventListener('error', (ev) => {
    const msg = ev && ev.message ? ev.message : 'Window error';
    const loc = ev && ev.filename ? `${ev.filename}:${ev.lineno || 0}:${ev.colno || 0}` : '';
    const stack = ev && ev.error && ev.error.stack ? String(ev.error.stack).split('\n').slice(0, 3).join(' | ') : '';
    logPitEvent('crash', msg, { loc, stack });
  });

  window.addEventListener('unhandledrejection', (ev) => {
    const reason = ev && ev.reason;
    const msg = reason instanceof Error ? reason.message : String(reason || 'Unhandled rejection');
    const stack = reason instanceof Error && reason.stack ? String(reason.stack).split('\n').slice(0, 3).join(' | ') : '';
    logPitEvent('crash', `UnhandledRejection: ${msg}`, { stack });
  });

  window.__PIT_DIAG__ = {
    getEntries: () => entries.slice(),
    getReport: () => getPitDiagnosticsReport(),
    copyReport: () => copyPitDiagnosticsReport()
  };
}

export function setPitDiagMeta(partial = {}) {
  lastMeta = { ...lastMeta, ...partial };
}

export function logPitEvent(category, message, detail = null) {
  const entry = {
    t: Date.now(),
    cat: String(category || 'info'),
    msg: String(message || ''),
    detail: detail && typeof detail === 'object' ? detail : (detail != null ? { value: String(detail) } : null)
  };
  entries.push(entry);
  if (entries.length > MAX_ENTRIES) {
    entries.splice(0, entries.length - MAX_ENTRIES);
  }
  return entry;
}

export function getPitDiagnosticEntries() {
  return entries.slice();
}

export function clearPitDiagnostics() {
  entries.length = 0;
}

export function getPitDiagnosticsReport(limit = 45) {
  const isBrowser = typeof window !== 'undefined';
  const ua = isBrowser && typeof navigator !== 'undefined' ? navigator.userAgent : 'node';
  const vp = isBrowser ? `${window.innerWidth}x${window.innerHeight}@${window.devicePixelRatio || 1}` : 'headless';
  const touch = isBrowser && typeof navigator !== 'undefined' ? (navigator.maxTouchPoints || 0) : 0;
  const header = [
    '=== CORONADO COWBOYS PIT DIAGNOSTICS ===',
    `Time: ${new Date().toISOString()}`,
    `Viewport: ${vp} | TouchPoints: ${touch} | Input: ${lastMeta.inputKind}`,
    `Room: ${lastMeta.roomCode || '-'} | Mode: ${lastMeta.modeId || '-'} | Slot: ${lastMeta.localId || '-'} | Ping: ${lastMeta.pingMs != null ? `${lastMeta.pingMs}ms` : '-'}`,
    `UA: ${ua}`,
    '--- Recent Events ---'
  ];

  const recent = entries.slice(-Math.max(1, limit));
  const lines = recent.map((e) => {
    const det = e.detail ? ` ${JSON.stringify(e.detail)}` : '';
    return `[${fmtTime(e.t)}] [${e.cat.toUpperCase()}] ${e.msg}${det}`;
  });
  return [...header, ...(lines.length ? lines : ['(no events recorded yet)'])].join('\n');
}

export async function copyPitDiagnosticsReport() {
  const text = getPitDiagnosticsReport();
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return { ok: true, text };
    } catch (_) {}
  }
  if (typeof document !== 'undefined' && document.body) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return { ok: true, text };
    } catch (_) {}
  }
  return { ok: false, text };
}

/**
 * Pure helper computing normalized analog flight-stick input from a touch drag.
 */
export function computePitTouchStickVector(startX, startY, curX, curY, { maxRadius = 46, deadzone = 6, sensitivity = 1.0 } = {}) {
  const dx = curX - startX;
  const dy = curY - startY;
  const dist = Math.hypot(dx, dy);
  if (dist < deadzone) {
    return { ix: 0, iy: 0, dist, clampedX: startX, clampedY: startY };
  }
  const sens = Math.max(0.5, Math.min(2.0, Number(sensitivity) || 1.0));
  const effectiveR = Math.max(18, maxRadius / sens);
  const mag = Math.min(1, (dist - deadzone) / Math.max(1, effectiveR - deadzone));
  const nx = dx / dist;
  const ny = dy / dist;
  const visDist = Math.min(maxRadius, dist);
  return {
    ix: nx * mag,
    iy: ny * mag,
    dist,
    clampedX: startX + nx * visDist,
    clampedY: startY + ny * visDist
  };
}
