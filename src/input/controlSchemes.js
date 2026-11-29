// Control scheme detection, mobile touch viewport guard, and glyph dictionary.
// Zero DOM hard requirements so unit tests run cleanly in Node.

export const VALID_SCHEMES = ['auto', 'kbm', 'gamepad', 'steamdeck'];

/**
 * True only for compact touch-first phone viewports.
 * Intentionally checks BOTH viewport bounds AND coarse pointer so 1280x800
 * Steam Deck displays and touchscreen laptops are never misclassified as phones.
 */
export function isMobileTouchViewport(win = typeof window !== 'undefined' ? window : null) {
  if (!win || typeof win.matchMedia !== 'function') return false;
  try {
    const compact = win.matchMedia('(max-width: 640px), (max-height: 520px)').matches;
    const coarse = win.matchMedia('(pointer: coarse)').matches;
    return Boolean(compact && coarse);
  } catch (_) {
    return false;
  }
}

/**
 * Classifies a connected gamepad's brand from its W3C id string and optional UA.
 * Returns 'steamdeck' | 'playstation' | 'xbox'.
 */
export function detectGamepadBrand(idString = '', userAgent = '') {
  const id = String(idString || '');
  const ua = String(userAgent || '');
  if (
    /steam\s*deck|valve\s*(software)?\s*steam|steam\s*virtual\s*gamepad|vendor:\s*28de|\b28de\b|product:\s*(?:11ff|1205)/i.test(id) ||
    /SteamOS|Valve\s*Steam\s*Deck/i.test(ua)
  ) {
    return 'steamdeck';
  }
  if (/dualsense|dualshock|playstation|sony|wireless controller|vendor:\s*054c|\b054c\b/i.test(id)) {
    return 'playstation';
  }
  return 'xbox';
}

/**
 * Resolves the active HUD/control scheme ('kbm' | 'gamepad' | 'steamdeck').
 * When a Steam Deck controller is connected in 'auto' mode, stays on 'steamdeck'
 * even while the Right Trackpad emits mouse events, preventing HUD glyph flicker.
 */
export function resolveActiveScheme({
  preferredScheme = 'auto',
  lastInputDevice = 'kbm',
  gamepadConnected = false,
  gamepadBrand = 'xbox'
} = {}) {
  if (preferredScheme === 'kbm' || preferredScheme === 'gamepad' || preferredScheme === 'steamdeck') {
    return preferredScheme;
  }
  if (gamepadConnected && gamepadBrand === 'steamdeck') {
    return 'steamdeck';
  }
  if (gamepadConnected && lastInputDevice !== 'kbm') {
    return 'gamepad';
  }
  return 'kbm';
}

export function normalizeControlSettings(raw) {
  const pref = raw && VALID_SCHEMES.includes(raw.preferredScheme) ? raw.preferredScheme : 'auto';
  return { preferredScheme: pref };
}

/**
 * Computes responsive world camera zoom.
 * Desktop & Steam Deck stay at 1.0x; compact mobile viewports pull the camera higher
 * (~0.66x to 0.84x) so players see ~40% more ocean, carrier deck, and threats around their jet.
 */
export function computeCameraZoom(viewW, viewH, mobileTouch = false) {
  const w = Math.max(1, Number(viewW) || 1);
  const h = Math.max(1, Number(viewH) || 1);
  const minDim = Math.min(w, h);
  if (!mobileTouch && minDim >= 620) return 1.0;
  if (minDim >= 620) return 1.0;
  return Math.max(0.66, Math.min(0.84, minDim / 540));
}

/**
 * Returns user-facing control glyph strings for HUD, menus, and tactical cues.
 * Strictly avoids em dashes and prohibited phrasing.
 */
export function getGlyphs(scheme = 'kbm', gamepadBrand = 'xbox') {
  if (scheme === 'steamdeck') {
    return {
      scheme: 'steamdeck',
      schemeLabel: 'STEAM DECK',
      sourceBadge: 'STEAM DECK',
      move: 'L-STICK / D-PAD',
      aim: 'R-STICK / TRACKPAD',
      fire: 'R2',
      toggleManual: 'R3',
      afterburner: 'L2',
      swapPlane: 'L1 / B',
      superMode: 'R1 / Y',
      skyhook: 'X',
      pause: 'MENU',
      mute: 'VIEW',
      confirm: 'A',
      cancel: 'B',
      tabLeft: 'L1',
      tabRight: 'R1',
      abKeycap: 'L2',
      skyhookKeycap: 'X',
      superKeycap: 'R1',
      altKeycap: 'L1',
      toggleKeycap: 'R3',
      oclubLanes: 'X / A / B / Y',
      menuNavHint: 'D-PAD MOVE • A SELECT • B BACK'
    };
  }

  if (scheme === 'gamepad') {
    const isPS = gamepadBrand === 'playstation';
    return {
      scheme: 'gamepad',
      schemeLabel: isPS ? 'DUALSENSE' : 'GAMEPAD',
      sourceBadge: isPS ? 'PS PAD' : 'GAMEPAD',
      move: 'L-STICK / D-PAD',
      aim: 'R-STICK',
      fire: isPS ? 'R2' : 'RT',
      toggleManual: 'R3',
      afterburner: isPS ? 'L2' : 'LT',
      swapPlane: isPS ? 'L1 / O' : 'LB / B',
      superMode: isPS ? 'R1 / TRI' : 'RB / Y',
      skyhook: isPS ? 'SQR' : 'X',
      pause: isPS ? 'OPTIONS' : 'MENU',
      mute: isPS ? 'SHARE' : 'VIEW',
      confirm: isPS ? 'X' : 'A',
      cancel: isPS ? 'O' : 'B',
      tabLeft: isPS ? 'L1' : 'LB',
      tabRight: isPS ? 'R1' : 'RB',
      abKeycap: isPS ? 'L2' : 'LT',
      skyhookKeycap: isPS ? 'SQR' : 'X',
      superKeycap: isPS ? 'R1' : 'RB',
      altKeycap: isPS ? 'L1' : 'LB',
      toggleKeycap: 'R3',
      oclubLanes: isPS ? 'SQR / X / O / TRI' : 'X / A / B / Y',
      menuNavHint: isPS ? 'D-PAD MOVE • X SELECT • O BACK' : 'D-PAD MOVE • A SELECT • B BACK'
    };
  }

  return {
    scheme: 'kbm',
    schemeLabel: 'KB + MOUSE',
    sourceBadge: 'MOUSE',
    move: 'WASD / ARROWS',
    aim: 'MOUSE AIM',
    fire: 'LMB',
    toggleManual: 'Q / TAB',
    afterburner: 'SHIFT',
    swapPlane: 'E / RMB',
    superMode: 'SPACE / F',
    skyhook: 'R',
    pause: 'P / ESC',
    mute: 'M',
    confirm: 'SPACE / ENTER',
    cancel: 'ESC',
    tabLeft: 'Q',
    tabRight: 'E',
    abKeycap: 'SHIFT',
    skyhookKeycap: 'R',
    superKeycap: 'SPACE',
    altKeycap: 'E',
    toggleKeycap: 'Q',
    oclubLanes: 'A / S / D / F',
    menuNavHint: 'CLICK OR KEYS 1 / 2 / 3'
  };
}
