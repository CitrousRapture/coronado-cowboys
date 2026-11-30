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
