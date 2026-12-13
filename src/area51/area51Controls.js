// Pure 6-DOF input & preference helpers for Area 51 (Three.js S-4 Descent)
// Covers Locked vs Tethered mouse look, Invert Pitch (Y), Sensitivity, and Standard Gamepad polling.

export const AREA51_CONTROLS_STORAGE_KEY = 'cc_a51_controls_v1';

export const CAMERA_MODE_ORDER = Object.freeze([
  'first_person',
  'third_person_chase',
  'third_person_wide',
  'third_person_orbit'
]);

export const CAMERA_MODE_LABELS = Object.freeze({
  first_person: '1ST PERSON COCKPIT',
  third_person_chase: '3RD PERSON CHASE',
  third_person_wide: '3RD PERSON WIDE',
  third_person_orbit: '3RD PERSON ORBIT'
});

export const DEFAULT_AREA51_CONTROLS = Object.freeze({
  lookMode: 'tethered', // 'tethered' | 'locked'
  invertY: false,       // false = standard FPS (up = nose up), true = flight stick (pull back/down = nose up)
  sensitivity: 1.0,     // 0.4 .. 2.0
  autoLevel: false,
  medium: 0,
  cameraMode: 'first_person', // 'first_person' | 'third_person_chase' | 'third_person_wide' | 'third_person_orbit'
  chaseDist: 7.2,             // 4.0 .. 14.0
  chaseHeight: 1.85,          // 0.6 .. 4.5
  camStiffness: 11.5,         // 4.0 .. 22.0
  camFov: 74,                 // 60 .. 100
  camRollLock: false,         // false = full 6-DOF ship horizon follow, true = level horizon to world-up
  speedFovKick: true,         // subtle +0..+9 deg dynamic FOV kick at high thrust speed
  audioMaster: 0.85,          // 0.0 .. 1.0
  audioSfx: 0.90,             // 0.0 .. 1.0
  audioAmbience: 0.78,        // 0.0 .. 1.0
  audioMusic: 0.65,           // 0.0 .. 1.0
  audioHrtf: true             // true = 3D HRTF spatializer, false = equalpower stereo
});

export function clampAudioLevel(val, fallback = 0.85) {
  if (val === null || val === undefined || val === '') return fallback;
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, Math.round(n * 100) / 100));
}

export function clampSensitivity(val) {
  if (val === null || val === undefined || val === '') return 1.0;
  const n = Number(val);
  if (!Number.isFinite(n)) return 1.0;
  return Math.max(0.4, Math.min(2.0, Math.round(n * 20) / 20));
}

export function clampChaseDist(val) {
  if (val === null || val === undefined || val === '') return DEFAULT_AREA51_CONTROLS.chaseDist;
  const n = Number(val);
  if (!Number.isFinite(n)) return DEFAULT_AREA51_CONTROLS.chaseDist;
  return Math.max(4.0, Math.min(14.0, Math.round(n * 100) / 100));
}

export function clampChaseHeight(val) {
  if (val === null || val === undefined || val === '') return DEFAULT_AREA51_CONTROLS.chaseHeight;
  const n = Number(val);
  if (!Number.isFinite(n)) return DEFAULT_AREA51_CONTROLS.chaseHeight;
  return Math.max(0.6, Math.min(4.5, Math.round(n * 100) / 100));
}

export function clampCamStiffness(val) {
  if (val === null || val === undefined || val === '') return DEFAULT_AREA51_CONTROLS.camStiffness;
  const n = Number(val);
  if (!Number.isFinite(n)) return DEFAULT_AREA51_CONTROLS.camStiffness;
  return Math.max(4.0, Math.min(22.0, Math.round(n * 100) / 100));
}

export function clampCamFov(val) {
  if (val === null || val === undefined || val === '') return DEFAULT_AREA51_CONTROLS.camFov;
  const n = Number(val);
  if (!Number.isFinite(n)) return DEFAULT_AREA51_CONTROLS.camFov;
  return Math.max(60, Math.min(100, Math.round(n)));
}

export function nextCameraMode(currentMode) {
  const idx = CAMERA_MODE_ORDER.indexOf(currentMode);
  if (idx < 0) return CAMERA_MODE_ORDER[0];
  return CAMERA_MODE_ORDER[(idx + 1) % CAMERA_MODE_ORDER.length];
}

export function normalizeArea51Controls(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    lookMode: src.lookMode === 'locked' ? 'locked' : 'tethered',
    invertY: Boolean(src.invertY),
    sensitivity: clampSensitivity(src.sensitivity ?? DEFAULT_AREA51_CONTROLS.sensitivity),
    autoLevel: Boolean(src.autoLevel),
    medium: Number.isInteger(src.medium) && src.medium >= 0 && src.medium <= 4 ? src.medium : 0,
    cameraMode: CAMERA_MODE_ORDER.includes(src.cameraMode)
      ? src.cameraMode
      : DEFAULT_AREA51_CONTROLS.cameraMode,
    chaseDist: clampChaseDist(src.chaseDist ?? DEFAULT_AREA51_CONTROLS.chaseDist),
    chaseHeight: clampChaseHeight(src.chaseHeight ?? DEFAULT_AREA51_CONTROLS.chaseHeight),
    camStiffness: clampCamStiffness(src.camStiffness ?? DEFAULT_AREA51_CONTROLS.camStiffness),
    camFov: clampCamFov(src.camFov ?? DEFAULT_AREA51_CONTROLS.camFov),
    camRollLock: src.camRollLock === undefined
      ? DEFAULT_AREA51_CONTROLS.camRollLock
      : Boolean(src.camRollLock),
    speedFovKick: src.speedFovKick === undefined
      ? DEFAULT_AREA51_CONTROLS.speedFovKick
      : Boolean(src.speedFovKick),
    audioMaster: clampAudioLevel(src.audioMaster, DEFAULT_AREA51_CONTROLS.audioMaster),
    audioSfx: clampAudioLevel(src.audioSfx, DEFAULT_AREA51_CONTROLS.audioSfx),
    audioAmbience: clampAudioLevel(src.audioAmbience, DEFAULT_AREA51_CONTROLS.audioAmbience),
    audioMusic: clampAudioLevel(src.audioMusic, DEFAULT_AREA51_CONTROLS.audioMusic),
    audioHrtf: src.audioHrtf === undefined
      ? DEFAULT_AREA51_CONTROLS.audioHrtf
      : Boolean(src.audioHrtf)
  };
}

export function loadArea51Controls(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try {
    if (!storage || typeof storage.getItem !== 'function') return { ...DEFAULT_AREA51_CONTROLS };
    const text = storage.getItem(AREA51_CONTROLS_STORAGE_KEY);
    if (!text) return { ...DEFAULT_AREA51_CONTROLS };
    return normalizeArea51Controls(JSON.parse(text));
  } catch {
    return { ...DEFAULT_AREA51_CONTROLS };
  }
}

export function saveArea51Controls(prefs, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const clean = normalizeArea51Controls(prefs);
  try {
    if (storage && typeof storage.setItem === 'function') {
      storage.setItem(AREA51_CONTROLS_STORAGE_KEY, JSON.stringify(clean));
    }
  } catch { /* ignore private-browsing quota errors */ }
  return clean;
}

/**
 * Compute smooth radial virtual-joystick deflection for Tethered Mouse Look.
 * Returns { yawRate, pitchRate, deflected, clampedX, clampedY } in normalized units.
 *
 * Sign conventions matching rotateBasis6DOF(basis, dPitch, dYaw, dRoll):
 * - Positive dPitch pitches nose UP.
 * - Positive dYaw yaws nose LEFT.
 * - mouseY < 0 is top of screen; mouseY > 0 is bottom of screen.
 *   - invertY === false (FPS): cursor above center (mouseY < 0) -> nose UP (positive pitchRate).
 *   - invertY === true (Flight Stick): pulling cursor down (mouseY > 0) -> nose UP (positive pitchRate).
 */
export function computeTetheredLook(mouseX, mouseY, {
  invertY = false,
  sensitivity = 1.0,
  deadzone = 0.085,
  maxRadius = 0.88
} = {}) {
  const len = Math.hypot(mouseX, mouseY);
  if (len <= deadzone) {
    return { yawRate: 0, pitchRate: 0, deflected: false, clampedX: mouseX, clampedY: mouseY, mag: 0 };
  }
  const clampedLen = Math.min(len, maxRadius);
  const nx = mouseX / len;
  const ny = mouseY / len;
  const normMag = Math.max(0, Math.min(1, (clampedLen - deadzone) / Math.max(0.01, maxRadius - deadzone)));
  // Smooth hybrid linear+quadratic curve: surgical precision near center, fast turn at edge
  const curved = normMag * (0.42 + 0.58 * normMag) * clampSensitivity(sensitivity);
  const ySign = invertY ? 1 : -1;
  return {
    yawRate: -nx * curved * 1.15,
    pitchRate: ny * ySign * curved * 1.05,
    deflected: true,
    clampedX: nx * clampedLen,
    clampedY: ny * clampedLen,
    mag: normMag
  };
}

/**
 * Compute Locked Pointer-Lock mouse deltas for 6-DOF flight and on-foot look.
 * movementY > 0 means mouse moved DOWN.
 * - invertY === false (FPS): mouse up (movementY < 0) -> nose UP (+dPitch).
 * - invertY === true (Flight Stick): mouse down (movementY > 0) -> nose UP (+dPitch).
 */
export function computeLockedMouseDelta(movementX, movementY, {
  invertY = false,
  sensitivity = 1.0,
  baseScale = 0.0024
} = {}) {
  const sens = clampSensitivity(sensitivity) * baseScale;
  const ySign = invertY ? 1 : -1;
  return {
    dPitch: movementY * ySign * sens,
    dYaw: -movementX * sens,
    walkYawDelta: movementX * sens,
    walkPitchDelta: movementY * ySign * sens
  };
}

/** Radial deadzone filter for dual-axis gamepad analog sticks. */
export function applyRadialDeadzone(x, y, deadzone = 0.15) {
  const ax = Number.isFinite(x) ? x : 0;
  const ay = Number.isFinite(y) ? y : 0;
  const mag = Math.hypot(ax, ay);
  if (mag <= deadzone) return { x: 0, y: 0, mag: 0 };
  const scaled = Math.min(1, (mag - deadzone) / (1 - deadzone));
  const curved = scaled * (0.45 + 0.55 * scaled);
  return {
    x: (ax / mag) * curved,
    y: (ay / mag) * curved,
    mag: scaled
  };
}

function readButtonPressed(gp, idx, threshold = 0.25) {
  if (!gp || !gp.buttons || !gp.buttons[idx]) return false;
  const b = gp.buttons[idx];
  return Boolean(b.pressed || (typeof b.value === 'number' && b.value > threshold));
}

/**
 * Sample the first connected Standard Gamepad into 6-DOF flight + combat commands.
 * Mapping:
 * - Left Stick: Strafe (LX) + Thrust Forward/Back (-LY)
 * - Right Stick: Yaw (-RX) + Pitch (RY, respects invertY)
 * - LB / RB (4 / 5): 360° Zero-G Roll CCW / CW
 * - RT (7): Primary Tachyon Pulse | LT (6): Heavy Singularity Orb
 * - A (0) / B (1): Vertical Thrust Up / Down (A also confirms boarding skip / reveal)
 * - Y (3): Chalk Phase Flare | X (2): Cycle Ink Medium
 * - D-Pad Up (12): Toggle Flight Auto-Level | D-Pad Down (13): Toggle Invert Y
 * - Start (9): Toggle Options Drawer
 */
export function sampleArea51Gamepad(gamepadList, { invertY = false, sensitivity = 1.0 } = {}) {
  let gp = null;
  if (gamepadList) {
    for (let i = 0; i < gamepadList.length; i++) {
      const candidate = gamepadList[i];
      if (candidate && candidate.connected) {
        gp = candidate;
        break;
      }
    }
  }
  if (!gp) {
    return {
      connected: false,
      id: '',
      thrust: 0,
      strafe: 0,
      vert: 0,
      yaw: 0,
      pitch: 0,
      roll: 0,
      firePrimary: false,
      fireOrb: false,
      flare: false,
      cycleMedium: false,
      toggleAutoLevel: false,
      toggleInvertY: false,
      toggleOptions: false,
      confirm: false
    };
  }

  const axes = gp.axes || [];
  const left = applyRadialDeadzone(axes[0] || 0, axes[1] || 0, 0.15);
  const right = applyRadialDeadzone(axes[2] || 0, axes[3] || 0, 0.14);
  const sens = clampSensitivity(sensitivity);
  const ySign = invertY ? 1 : -1;

  const btnA = readButtonPressed(gp, 0);
  const btnB = readButtonPressed(gp, 1);
  const btnX = readButtonPressed(gp, 2);
  const btnY = readButtonPressed(gp, 3);
  const btnLB = readButtonPressed(gp, 4);
  const btnRB = readButtonPressed(gp, 5);
  const btnLT = readButtonPressed(gp, 6, 0.22);
  const btnRT = readButtonPressed(gp, 7, 0.22);
  const btnStart = readButtonPressed(gp, 9);
  const dpadUp = readButtonPressed(gp, 12);
  const dpadDown = readButtonPressed(gp, 13);

  return {
    connected: true,
    id: String(gp.id || 'GAMEPAD').slice(0, 32),
    thrust: -left.y,
    strafe: left.x,
    vert: (btnA ? 1 : 0) - (btnB ? 1 : 0),
    yaw: -right.x * 1.15 * sens,
    pitch: right.y * ySign * 1.08 * sens,
    roll: (btnLB ? 1 : 0) - (btnRB ? 1 : 0),
    firePrimary: btnRT,
    fireOrb: btnLT,
    flare: btnY,
    cycleMedium: btnX,
    toggleAutoLevel: dpadUp,
    toggleInvertY: dpadDown,
    toggleOptions: btnStart,
    confirm: btnA
  };
}
