// ============================================================
// THE PIT: PILOT NAME SANITIZER & FUTURE PROFANITY FILTER HOOK
// ============================================================
// Pure shared module usable in both browser UI and server/pitServer.mjs.

const MAX_PART_LEN = 20;
const MAX_DISPLAY_LEN = 36;

// Extensible blocklist hook for future moderation passes.
const BLOCKED_TERMS = [];

export function cleanNamePart(raw) {
  return String(raw || '')
    .replace(/[\u0000-\u001F\u007F<>`"'\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_PART_LEN);
}

/**
 * Future profanity / moderation hook. Returns { ok: true } or { ok: false, reason }.
 */
export function checkPilotNamePolicy(displayName) {
  const lower = String(displayName || '').toLowerCase();
  for (const term of BLOCKED_TERMS) {
    if (term && lower.includes(term)) {
      return { ok: false, reason: 'Please choose a different pilot name.' };
    }
  }
  return { ok: true };
}

/**
 * Normalizes First + optional Last name into a safe display name, callsign, and unique login key.
 */
export function sanitizePilotIdentity(firstNameRaw, lastNameRaw = '') {
  const firstName = cleanNamePart(firstNameRaw);
  const lastName = cleanNamePart(lastNameRaw);
  if (!firstName || firstName.length < 2) {
    return { ok: false, error: 'First name (or callsign) must be at least 2 characters.' };
  }
  const displayName = (lastName ? `${firstName} ${lastName}` : firstName).slice(0, MAX_DISPLAY_LEN);
  const policy = checkPilotNamePolicy(displayName);
  if (!policy.ok) {
    return { ok: false, error: policy.reason };
  }
  const handleKey = displayName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!handleKey || handleKey.length < 2) {
    return { ok: false, error: 'Pilot name must include at least 2 letters or numbers.' };
  }
  const callsign = firstName.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 12) || 'PILOT';
  return {
    ok: true,
    firstName,
    lastName,
    displayName,
    handleKey,
    callsign
  };
}

export function validatePilotPassword(rawPassword) {
  const pw = String(rawPassword || '');
  if (pw.length < 4) {
    return { ok: false, error: 'Password must be at least 4 characters.' };
  }
  if (pw.length > 72) {
    return { ok: false, error: 'Password must be 72 characters or fewer.' };
  }
  return { ok: true, password: pw };
}

export const CALLSIGN_POOLS = Object.freeze({
  serious: Object.freeze([
    'KESTREL', 'SABER', 'TALON', 'VANDAL', 'FALCON',
    'REAPER', 'BANSHEE', 'CORSAIR', 'STINGRAY', 'CYCLONE',
    'TEMPEST', 'WARLOCK', 'RAPTOR', 'VULCAN', 'TRIDENT'
  ]),
  funny: Object.freeze([
    'CHUCKLES', 'WAFFLE', 'NOODLE', 'SKIPPY', 'TOASTER',
    'PICKLES', 'BUMPER', 'SPROUT', 'CRUNCH', 'BUBBLES',
    'PRETZEL', 'WIGGLES', 'TACO', 'MUFFIN', 'DOODLE'
  ])
});

/**
 * Generates a punchy 1986 naval aviator callsign ('serious' | 'funny' | 'random').
 * Avoids repeating previousCallsign when provided.
 */
export function generateRandomCallsign(style = 'random', { rng = Math.random, previous = '' } = {}) {
  const prevUpper = String(previous || '').trim().toUpperCase();
  const mode = (style === 'serious' || style === 'funny') ? style : 'random';
  const pool = mode === 'serious'
    ? CALLSIGN_POOLS.serious
    : (mode === 'funny'
        ? CALLSIGN_POOLS.funny
        : [...CALLSIGN_POOLS.serious, ...CALLSIGN_POOLS.funny]);

  let picked = pool[Math.floor(rng() * pool.length) % pool.length];
  if (picked === prevUpper && pool.length > 1) {
    const idx = (pool.indexOf(picked) + 1 + Math.floor(rng() * (pool.length - 1))) % pool.length;
    picked = pool[idx];
  }
  if (mode === 'random' && rng() < 0.45) {
    const tail = String(10 + Math.floor(rng() * 89));
    return `${picked}-${tail}`;
  }
  return picked;
}
