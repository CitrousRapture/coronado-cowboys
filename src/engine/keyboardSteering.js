// ============================================================
// KEYBOARD STEERING MODES: CARDINAL (8-WAY) vs RELATIVE (BANK/YAW)
// ============================================================
// Relative mode gives keyboard pilots smooth continuous heading control
// (A/D or Left/Right yaw, W military thrust, S landing approach airbrake)
// with configurable yaw sensitivity so carrier 3-wire traps feel natural.

export const KEYBOARD_STEER_DEFAULTS = Object.freeze({
  mode: 'cardinal', // 'cardinal' | 'relative'
  yawSens: 1.0,     // 0.40 .. 1.80
  baseYawRadPerSec: 3.15,
  cruiseFactor: 0.72,
  brakeFactor: 0.42
});

export function clampKeyboardYawSens(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n)) return KEYBOARD_STEER_DEFAULTS.yawSens;
  return Math.max(0.4, Math.min(1.8, n));
}

export function normalizeKeyboardSteerMode(raw) {
  const s = typeof raw === 'string' ? raw.toLowerCase() : '';
  return s === 'relative' ? 'relative' : 'cardinal';
}

/**
 * Steps smooth continuous relative keyboard yaw & throttle for the main flight engine.
 * Supports subtle precision tap-nudging for landing alignment while turning crisply on hold.
 */
export function stepRelativeKeyboardSteering({
  heading = -Math.PI / 2,
  bank = 0,
  yawHoldTime = 0,
  left = false,
  right = false,
  up = false,
  down = false,
  abActive = false,
  inverted = false,
  yawSens = 1.0,
  turnMult = 1.0,
  baseSpeed = 255,
  abMult = 1.85,
  abFuelMult = 1.0,
  dt = 1 / 60
} = {}) {
  const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0));
  const sens = clampKeyboardYawSens(yawSens);
  let yawDir = (right ? 1 : 0) - (left ? 1 : 0);
  if (inverted) yawDir = -yawDir;

  let nextYawHold = yawDir !== 0 ? Math.min(0.35, (yawHoldTime || 0) + safeDt) : 0;
  // Precision tap ramp: first ~120ms scales from 58% -> 100% so short taps make delicate 3-wire line-up nudges
  const tapRamp = 0.58 + 0.42 * Math.min(1, nextYawHold / 0.14);
  const yawRate = KEYBOARD_STEER_DEFAULTS.baseYawRadPerSec * sens * Math.max(0.5, turnMult || 1.0) * tapRamp;

  const nextHeading = heading + yawDir * yawRate * safeDt;
  const targetBank = yawDir * 1.0;
  const bankRate = Math.abs(targetBank) > Math.abs(bank) ? 15.0 : 5.2;
  const nextBank = bank + (targetBank - bank) * Math.min(1, safeDt * bankRate);

  let throttleFactor = KEYBOARD_STEER_DEFAULTS.cruiseFactor;
  let moveMult = 0.62 * abFuelMult;
  if (abActive) {
    throttleFactor = abMult;
    moveMult = 2.15 * abFuelMult;
  } else if (up && !down) {
    throttleFactor = 1.0;
    moveMult = 0.78 * abFuelMult;
  } else if (down && !up) {
    throttleFactor = KEYBOARD_STEER_DEFAULTS.brakeFactor;
    moveMult = 0.36 * abFuelMult;
  }

  const curSpeed = baseSpeed * throttleFactor;
  return {
    heading: nextHeading,
    bank: nextBank,
    yawHoldTime: nextYawHold,
    dx: Math.cos(nextHeading) * curSpeed * safeDt,
    dy: Math.sin(nextHeading) * curSpeed * safeDt,
    curSpeed,
    moveMult
  };
}

/**
 * Converts relative keyboard yaw input into an analog target vector (ix, iy)
 * compatible with The Pit's authoritative heading-target transport protocol.
 */
export function computeRelativePitInputVector(currentHeading, {
  left = false,
  right = false,
  up = false,
  down = false,
  yawSens = 1.0
} = {}) {
  const sens = clampKeyboardYawSens(yawSens);
  const yawDir = (right ? 1 : 0) - (left ? 1 : 0);
  if (yawDir === 0 && (!up || down)) {
    return { ix: 0, iy: 0 };
  }
  const leadAngle = yawDir * (0.48 + sens * 0.52);
  const targetHeading = currentHeading + leadAngle;
  return {
    ix: Math.cos(targetHeading),
    iy: Math.sin(targetHeading)
  };
}
