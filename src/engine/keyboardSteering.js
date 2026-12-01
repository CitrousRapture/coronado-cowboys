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

export function normalizeGamepadSteerMode(raw) {
  const s = typeof raw === 'string' ? raw.toLowerCase() : '';
  return s === 'relative' ? 'relative' : 'cardinal';
}

/**
 * Steps smooth analog relative gamepad flight ("Full HOTAS Sweat"):
 * - Left Stick X (-1..+1): smooth non-linear bank & yaw rate scaled by yawSens
 * - Left Stick Y (-1 up .. +1 down): continuous thrust (up) / cruise (center) / airbrake (down)
 */
export function stepRelativeGamepadSteering({
  heading = -Math.PI / 2,
  bank = 0,
  stickX = 0,
  stickY = 0,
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
  let sx = Math.max(-1, Math.min(1, Number(stickX) || 0));
  const sy = Math.max(-1, Math.min(1, Number(stickY) || 0));
  if (inverted) sx = -sx;

  // Mild non-linear response curve for fine 3-wire / canyon alignment at low tilt, full high-G bank at max tilt
  const curvedYaw = Math.sign(sx) * Math.pow(Math.abs(sx), 1.35);
  const yawRate = KEYBOARD_STEER_DEFAULTS.baseYawRadPerSec * 1.12 * sens * Math.max(0.5, turnMult || 1.0);
  const nextHeading = heading + curvedYaw * yawRate * safeDt;

  const targetBank = Math.max(-1, Math.min(1, sx * 1.05));
  const bankRate = Math.abs(targetBank) > Math.abs(bank) ? 15.0 : 5.2;
  const nextBank = bank + (targetBank - bank) * Math.min(1, safeDt * bankRate);

  let throttleFactor = KEYBOARD_STEER_DEFAULTS.cruiseFactor;
  let moveMult = 0.62 * abFuelMult;
  if (abActive) {
    throttleFactor = abMult;
    moveMult = 2.15 * abFuelMult;
  } else if (sy < 0) {
    // Push stick UP (-1) -> smooth climb from cruiseFactor (0.72) to full military thrust (1.0)
    const upAmt = Math.min(1, -sy);
    throttleFactor = KEYBOARD_STEER_DEFAULTS.cruiseFactor + (1.0 - KEYBOARD_STEER_DEFAULTS.cruiseFactor) * upAmt;
    moveMult = (0.62 + 0.16 * upAmt) * abFuelMult;
  } else if (sy > 0) {
    // Pull stick DOWN (+1) -> smooth bleed from cruiseFactor (0.72) down to approach airbrake (0.42)
    const dnAmt = Math.min(1, sy);
    throttleFactor = KEYBOARD_STEER_DEFAULTS.cruiseFactor - (KEYBOARD_STEER_DEFAULTS.cruiseFactor - KEYBOARD_STEER_DEFAULTS.brakeFactor) * dnAmt;
    moveMult = (0.62 - 0.26 * dnAmt) * abFuelMult;
  }

  const curSpeed = baseSpeed * throttleFactor;
  return {
    heading: nextHeading,
    bank: nextBank,
    dx: Math.cos(nextHeading) * curSpeed * safeDt,
    dy: Math.sin(nextHeading) * curSpeed * safeDt,
    curSpeed,
    moveMult
  };
}

export function computeRelativeGamepadPitVector(currentHeading, {
  stickX = 0,
  stickY = 0,
  yawSens = 1.0
} = {}) {
  const sens = clampKeyboardYawSens(yawSens);
  const sx = Math.max(-1, Math.min(1, Number(stickX) || 0));
  const sy = Math.max(-1, Math.min(1, Number(stickY) || 0));
  if (Math.abs(sx) < 0.05 && sy > -0.15) {
    return { ix: 0, iy: 0 };
  }
  const curved = Math.sign(sx) * Math.pow(Math.abs(sx), 1.35);
  const leadAngle = curved * (0.48 + sens * 0.56);
  const targetHeading = currentHeading + leadAngle;
  return {
    ix: Math.cos(targetHeading),
    iy: Math.sin(targetHeading)
  };
}
