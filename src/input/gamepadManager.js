// 60Hz W3C Gamepad & Steam Deck polling manager with radial deadzones,
// edge-triggered button actions, menu navigation repeat cadence, Konami tokens, and safe haptics.

import { detectGamepadBrand } from './controlSchemes.js';

/**
 * Applies a smooth circular deadzone and outer saturation ring to a 2D analog stick.
 * Returns normalized { x, y, mag } where mag is in [0, 1].
 */
export function applyRadialDeadzone(x = 0, y = 0, inner = 0.16, outer = 0.96) {
  const rx = Number.isFinite(x) ? x : 0;
  const ry = Number.isFinite(y) ? y : 0;
  const rawMag = Math.hypot(rx, ry);
  if (rawMag <= inner || rawMag < 1e-6) {
    return { x: 0, y: 0, mag: 0 };
  }
  const span = Math.max(0.01, outer - inner);
  const clamped = Math.min(1, Math.max(0, (rawMag - inner) / span));
  // Subtle response curve: gentle precision near center, crisp full throw at edge
  const curved = Math.pow(clamped, 1.18);
  const ux = rx / rawMag;
  const uy = ry / rawMag;
  return {
    x: ux * curved,
    y: uy * curved,
    mag: curved
  };
}

function readButton(gp, idx, threshold = 0.25) {
  if (!gp || !gp.buttons || idx >= gp.buttons.length) return false;
  const b = gp.buttons[idx];
  if (!b) return false;
  if (typeof b === 'number') return b > threshold;
  return Boolean(b.pressed || (typeof b.value === 'number' && b.value > threshold));
}

function readTriggerValue(gp, idx) {
  if (!gp || !gp.buttons || idx >= gp.buttons.length) return 0;
  const b = gp.buttons[idx];
  if (!b) return 0;
  if (typeof b === 'number') return b;
  if (typeof b.value === 'number') return b.value;
  return b.pressed ? 1 : 0;
}

export function createGamepadManager({
  getGamepads = () => (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : []),
  nowFn = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()),
  userAgent = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : ''
} = {}) {
  const prevButtons = new Array(20).fill(false);
  const navTimers = { up: 0, down: 0, left: 0, right: 0 };
  const navHeld = { up: false, down: false, left: false, right: false };
  const NAV_INITIAL_DELAY = 0.34;
  const NAV_REPEAT_DELAY = 0.13;

  let activeGamepad = null;
  let lastSnapshot = {
    connected: false,
    brand: 'xbox',
    name: '',
    moveX: 0,
    moveY: 0,
    aimX: 0,
    aimY: 0,
    aimMag: 0,
    held: { fire: false, afterburner: false, boost: false, jump: false },
    pressed: {
      confirm: false,
      back: false,
      pause: false,
      mute: false,
      swapPlane: false,
      superMode: false,
      skyhook: false,
      toggleManualAim: false,
      navUp: false,
      navDown: false,
      navLeft: false,
      navRight: false,
      tabLeft: false,
      tabRight: false,
      lane0: false,
      lane1: false,
      lane2: false,
      lane3: false,
      konamiToken: null
    },
    anyActivity: false
  };

  function pickGamepad() {
    let pads;
    try {
      pads = getGamepads() || [];
    } catch (_) {
      return null;
    }
    let fallback = null;
    for (let i = 0; i < pads.length; i++) {
      const gp = pads[i];
      if (!gp || gp.connected === false) continue;
      if (!fallback) fallback = gp;
      // Prefer a pad that currently shows any activity
      const btns = gp.buttons || [];
      for (let b = 0; b < btns.length; b++) {
        if (readButton(gp, b, 0.35)) return gp;
      }
      const ax = gp.axes || [];
      if (ax.length >= 2 && Math.hypot(ax[0] || 0, ax[1] || 0) > 0.25) return gp;
      if (ax.length >= 4 && Math.hypot(ax[2] || 0, ax[3] || 0) > 0.25) return gp;
    }
    return fallback;
  }

  function stepNavRepeat(dirKey, isActive, dt) {
    if (!isActive) {
      navHeld[dirKey] = false;
      navTimers[dirKey] = 0;
      return false;
    }
    if (!navHeld[dirKey]) {
      navHeld[dirKey] = true;
      navTimers[dirKey] = NAV_INITIAL_DELAY;
      return true;
    }
    navTimers[dirKey] -= Math.max(0, dt || 0);
    if (navTimers[dirKey] <= 0) {
      navTimers[dirKey] = NAV_REPEAT_DELAY;
      return true;
    }
    return false;
  }

  function poll(dt = 1 / 60) {
    const gp = pickGamepad();
    activeGamepad = gp;

    if (!gp) {
      for (let i = 0; i < prevButtons.length; i++) prevButtons[i] = false;
      navHeld.up = navHeld.down = navHeld.left = navHeld.right = false;
      navTimers.up = navTimers.down = navTimers.left = navTimers.right = 0;
      lastSnapshot = {
        connected: false,
        brand: 'xbox',
        name: '',
        moveX: 0,
        moveY: 0,
        aimX: 0,
        aimY: 0,
        aimMag: 0,
        held: { fire: false, afterburner: false, boost: false, jump: false },
        pressed: {
          confirm: false,
          back: false,
          pause: false,
          mute: false,
          swapPlane: false,
          superMode: false,
          skyhook: false,
          toggleManualAim: false,
          navUp: false,
          navDown: false,
          navLeft: false,
          navRight: false,
          tabLeft: false,
          tabRight: false,
          lane0: false,
          lane1: false,
          lane2: false,
          lane3: false,
          konamiToken: null
        },
        anyActivity: false
      };
      return lastSnapshot;
    }

    const brand = detectGamepadBrand(gp.id || '', userAgent);
    const axes = gp.axes || [];
    const leftStick = applyRadialDeadzone(axes[0] || 0, axes[1] || 0, 0.16, 0.96);
    const rightStick = applyRadialDeadzone(axes[2] || 0, axes[3] || 0, 0.18, 0.96);

    const cur = new Array(20).fill(false);
    const just = new Array(20).fill(false);
    let anyBtn = false;
    for (let i = 0; i < 18; i++) {
      const thresh = (i === 6 || i === 7) ? 0.25 : 0.45;
      cur[i] = readButton(gp, i, thresh);
      just[i] = cur[i] && !prevButtons[i];
      prevButtons[i] = cur[i];
      if (cur[i]) anyBtn = true;
    }

    // D-pad axes fallback (some non-standard pads expose d-pad as buttons 12..15)
    const dUp = cur[12];
    const dDown = cur[13];
    const dLeft = cur[14];
    const dRight = cur[15];

    let moveX = leftStick.x;
    let moveY = leftStick.y;
    if (dLeft) moveX -= 1;
    if (dRight) moveX += 1;
    if (dUp) moveY -= 1;
    if (dDown) moveY += 1;
    const moveMag = Math.hypot(moveX, moveY);
    if (moveMag > 1) {
      moveX /= moveMag;
      moveY /= moveMag;
    }

    const ltVal = readTriggerValue(gp, 6);
    const rtVal = readTriggerValue(gp, 7);
    const fireHeld = rtVal > 0.25 || cur[7];
    const abHeld = ltVal > 0.25 || cur[6] || cur[10]; // LT/L2 or L3

    const navUpActive = dUp || leftStick.y < -0.52;
    const navDownActive = dDown || leftStick.y > 0.52;
    const navLeftActive = dLeft || leftStick.x < -0.52;
    const navRightActive = dRight || leftStick.x > 0.52;

    const navUp = stepNavRepeat('up', navUpActive, dt);
    const navDown = stepNavRepeat('down', navDownActive, dt);
    const navLeft = stepNavRepeat('left', navLeftActive, dt);
    const navRight = stepNavRepeat('right', navRightActive, dt);

    let konamiToken = null;
    if (just[12]) konamiToken = 'UP';
    else if (just[13]) konamiToken = 'DOWN';
    else if (just[14]) konamiToken = 'LEFT';
    else if (just[15]) konamiToken = 'RIGHT';
    else if (just[1]) konamiToken = 'B';
    else if (just[0]) konamiToken = 'A';

    const anyActivity = Boolean(
      anyBtn ||
      leftStick.mag > 0.01 ||
      rightStick.mag > 0.01 ||
      ltVal > 0.25 ||
      rtVal > 0.25
    );

    lastSnapshot = {
      connected: true,
      brand,
      name: gp.id || 'Gamepad',
      moveX,
      moveY,
      aimX: rightStick.x,
      aimY: rightStick.y,
      aimMag: rightStick.mag,
      held: {
        fire: fireHeld,
        afterburner: abHeld,
        boost: abHeld || fireHeld || cur[0],
        jump: cur[0] || fireHeld || dUp || leftStick.y < -0.55
      },
      pressed: {
        confirm: just[0],
        back: just[1],
        pause: just[9],
        mute: just[8],
        swapPlane: just[4] || just[1],       // LB/L1 or B
        superMode: just[5] || just[3],       // RB/R1 or Y
        skyhook: just[2],                    // X/Square
        toggleManualAim: just[11],           // R3 (Right Stick Click)
        navUp,
        navDown,
        navLeft,
        navRight,
        tabLeft: just[4],                    // LB/L1
        tabRight: just[5],                   // RB/R1
        lane0: just[2] || just[14],          // X or D-Pad Left
        lane1: just[0] || just[13],          // A or D-Pad Down
        lane2: just[1] || just[12],          // B or D-Pad Up
        lane3: just[3] || just[15],          // Y or D-Pad Right
        konamiToken
      },
      anyActivity,
      timestamp: nowFn()
    };

    return lastSnapshot;
  }

  function rumble(intensity = 0.35, durationMs = 70) {
    const gp = activeGamepad;
    if (!gp || !gp.vibrationActuator || typeof gp.vibrationActuator.playEffect !== 'function') {
      return false;
    }
    try {
      const mag = Math.max(0, Math.min(1, intensity));
      const dur = Math.max(15, Math.min(500, durationMs));
      const res = gp.vibrationActuator.playEffect('dual-rumble', {
        startDelay: 0,
        duration: dur,
        weakMagnitude: mag,
        strongMagnitude: mag * 0.72
      });
      if (res && typeof res.catch === 'function') res.catch(() => {});
      return true;
    } catch (_) {
      return false;
    }
  }

  function getLastSnapshot() {
    return lastSnapshot;
  }

  return {
    poll,
    rumble,
    getLastSnapshot
  };
}
