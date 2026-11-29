// Coronado Cowboys — Unified PlatformBridge (Web / Electron / Steam Deck / Capacitor)

export function detectPlatform(env = typeof window !== 'undefined' ? window : null) {
  if (!env) {
    return {
      runtime: 'web',
      isDesktopApp: false,
      isSteamDeck: false,
      isNativeMobile: false,
      os: 'unknown'
    };
  }

  const ua = (env.navigator && env.navigator.userAgent) ? env.navigator.userAgent : '';
  const isSteamDeck = /SteamDeck|Valve Steam Gamepad/i.test(ua) || Boolean(env.coronadoDesktop && env.coronadoDesktop.isSteamDeck);
  const isElectron = /Electron/i.test(ua) || Boolean(env.coronadoDesktop) || Boolean(env.steamworks);

  const cap = env.Capacitor;
  const capPlatform = cap && typeof cap.getPlatform === 'function' ? cap.getPlatform() : null;
  const isNativeMobile = Boolean(cap && ((typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) || capPlatform === 'ios' || capPlatform === 'android'));

  let runtime = 'web';
  if (isSteamDeck) runtime = 'steam-deck';
  else if (isElectron) runtime = 'electron';
  else if (isNativeMobile) runtime = capPlatform === 'ios' ? 'capacitor-ios' : 'capacitor-android';

  let os = 'unknown';
  if (/iPhone|iPad|iPod/i.test(ua) || capPlatform === 'ios') os = 'ios';
  else if (/Android/i.test(ua) || capPlatform === 'android') os = 'android';
  else if (/Win/i.test(ua)) os = 'windows';
  else if (/Mac/i.test(ua)) os = 'macos';
  else if (/Linux/i.test(ua)) os = 'linux';

  return {
    runtime,
    isDesktopApp: isElectron || isSteamDeck,
    isSteamDeck,
    isNativeMobile,
    os
  };
}

export function createPlatformBridge(options = {}) {
  const win = options.win || (typeof window !== 'undefined' ? window : null);
  const doc = options.doc || (typeof document !== 'undefined' ? document : null);
  const info = detectPlatform(win);
  const backHandlers = new Set();
  let capBackListener = null;

  function setupHardwareBackBridge() {
    if (!win || !win.Capacitor || !win.Capacitor.Plugins || !win.Capacitor.Plugins.App) return;
    const capApp = win.Capacitor.Plugins.App;
    if (typeof capApp.addListener !== 'function') return;
    try {
      const handle = capApp.addListener('backButton', (ev) => {
        let handled = false;
        backHandlers.forEach((fn) => {
          if (fn(ev) === true) handled = true;
        });
        if (!handled && ev && ev.canGoBack === false && typeof capApp.exitApp === 'function') {
          capApp.exitApp();
        }
      });
      capBackListener = handle;
    } catch (_) {}
  }

  setupHardwareBackBridge();

  function isFullscreen() {
    if (!doc) return false;
    return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
  }

  async function toggleFullscreen(targetEl = null) {
    if (win && win.coronadoDesktop && typeof win.coronadoDesktop.toggleFullscreen === 'function') {
      try {
        return await win.coronadoDesktop.toggleFullscreen();
      } catch (_) {}
    }
    if (!doc) return false;
    try {
      if (isFullscreen()) {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
        return false;
      }
      const el = targetEl || doc.documentElement;
      if (el && el.requestFullscreen) {
        await el.requestFullscreen();
        return true;
      }
      if (el && el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
        return true;
      }
    } catch (_) {}
    return isFullscreen();
  }

  function canQuit() {
    if (!win) return false;
    return Boolean(
      (win.coronadoDesktop && typeof win.coronadoDesktop.quit === 'function') ||
      (win.Capacitor && win.Capacitor.Plugins && win.Capacitor.Plugins.App && typeof win.Capacitor.Plugins.App.exitApp === 'function')
    );
  }

  function quitToDesktop() {
    if (!win) return false;
    try {
      if (win.coronadoDesktop && typeof win.coronadoDesktop.quit === 'function') {
        win.coronadoDesktop.quit();
        return true;
      }
      if (win.Capacitor && win.Capacitor.Plugins && win.Capacitor.Plugins.App && typeof win.Capacitor.Plugins.App.exitApp === 'function') {
        win.Capacitor.Plugins.App.exitApp();
        return true;
      }
    } catch (_) {}
    return false;
  }

  function haptic(style = 'light', enabled = true) {
    if (!enabled || !win) return false;
    try {
      const capHaptics = win.Capacitor && win.Capacitor.Plugins && win.Capacitor.Plugins.Haptics;
      if (capHaptics && typeof capHaptics.impact === 'function') {
        const map = { light: 'LIGHT', medium: 'MEDIUM', heavy: 'HEAVY' };
        capHaptics.impact({ style: map[style] || 'LIGHT' }).catch(() => {});
        return true;
      }
      if (win.navigator && typeof win.navigator.vibrate === 'function') {
        const ms = style === 'heavy' ? 40 : (style === 'medium' ? 22 : 12);
        return Boolean(win.navigator.vibrate(ms));
      }
    } catch (_) {}
    return false;
  }

  async function lockLandscape() {
    if (!win) return false;
    try {
      const capOrient = win.Capacitor && win.Capacitor.Plugins && win.Capacitor.Plugins.ScreenOrientation;
      if (capOrient && typeof capOrient.lock === 'function') {
        await capOrient.lock({ orientation: 'landscape' });
        return true;
      }
      if (win.screen && win.screen.orientation && typeof win.screen.orientation.lock === 'function') {
        await win.screen.orientation.lock('landscape');
        return true;
      }
    } catch (_) {}
    return false;
  }

  function onHardwareBack(handler) {
    if (typeof handler !== 'function') return () => {};
    backHandlers.add(handler);
    return () => backHandlers.delete(handler);
  }

  function dispose() {
    backHandlers.clear();
    if (capBackListener && typeof capBackListener.remove === 'function') {
      try { capBackListener.remove(); } catch (_) {}
    }
    capBackListener = null;
  }

  return {
    getPlatformInfo: () => ({ ...info }),
    isDesktopApp: () => info.isDesktopApp,
    isSteamDeck: () => info.isSteamDeck,
    isNativeMobile: () => info.isNativeMobile,
    canQuit,
    isFullscreen,
    toggleFullscreen,
    quitToDesktop,
    haptic,
    lockLandscape,
    onHardwareBack,
    dispose
  };
}
