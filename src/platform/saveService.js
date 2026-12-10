// Coronado Cowboys — Versioned SaveService Adapter (Web / Steam Cloud / Capacitor)

export const SAVE_SCHEMA_VERSION = 3;

export const STORAGE_KEYS = Object.freeze({
  VERSIONED_PROFILES: 'coronado_cowboys_profiles_v3',
  VERSIONED_LEADERBOARD: 'coronado_cowboys_leaderboard_v3',
  VERSIONED_SETTINGS: 'coronado_cowboys_settings_v3',
  PIT_VAULT: 'coronado_cowboys_pit_v1',
  LEGACY_PROFILES: 'tomcat86_profiles_v2',
  LEGACY_LEADERBOARD: 'coronado_cowboys_leaderboard_v1'
});

export const GRAPHICS_QUALITY_PRESETS = Object.freeze({
  high: Object.freeze({
    id: 'high',
    label: 'HIGH',
    maxDpr: 2.0,
    vfxScale: 1.0,
    bloomEnabled: true,
    cloudDensity: 1.0
  }),
  balanced: Object.freeze({
    id: 'balanced',
    label: 'BALANCED',
    maxDpr: 1.5,
    vfxScale: 0.7,
    bloomEnabled: true,
    cloudDensity: 0.85
  }),
  eco: Object.freeze({
    id: 'eco',
    label: 'ECO',
    maxDpr: 1.0,
    vfxScale: 0.4,
    bloomEnabled: false,
    cloudDensity: 0.55
  })
});

export const VALID_SHADER_OPTICS = Object.freeze(['panavision', 'flir', 'vhs', 'crisp']);

export const DEFAULT_SETTINGS = Object.freeze({
  masterVolume: 1.0,
  musicVolume: 0.72,
  sfxVolume: 1.0,
  muted: false,
  allowLiveOverpass: false,
  scanlines: true,
  screenShake: true,
  haptics: true,
  touchSensitivity: 1.0,
  keyboardSteerMode: 'cardinal',
  keyboardYawSens: 1.0,
  graphicsQuality: 'high',
  shaderOptics: 'panavision',
  gamepadAimMode: 'directional',
  gamepadSteerMode: 'cardinal'
});

function clampUnit(val, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}

export function normalizeSettings(raw) {
  const src = (raw && typeof raw === 'object') ? raw : {};
  const sens = Number(src.touchSensitivity);
  const yawSens = Number(src.keyboardYawSens);
  const rawKbMode = typeof src.keyboardSteerMode === 'string' ? src.keyboardSteerMode.toLowerCase() : '';
  const keyboardSteerMode = (rawKbMode === 'relative' || rawKbMode === 'cardinal')
    ? rawKbMode
    : DEFAULT_SETTINGS.keyboardSteerMode;
  const rawQuality = typeof src.graphicsQuality === 'string' ? src.graphicsQuality.toLowerCase() : '';
  const graphicsQuality = Object.prototype.hasOwnProperty.call(GRAPHICS_QUALITY_PRESETS, rawQuality)
    ? rawQuality
    : DEFAULT_SETTINGS.graphicsQuality;
  const rawOptics = typeof src.shaderOptics === 'string' ? src.shaderOptics.trim().toLowerCase() : '';
  const shaderOptics = VALID_SHADER_OPTICS.includes(rawOptics)
    ? rawOptics
    : DEFAULT_SETTINGS.shaderOptics;
  const rawAimMode = typeof src.gamepadAimMode === 'string' ? src.gamepadAimMode.toLowerCase() : '';
  const gamepadAimMode = (rawAimMode === 'pipper' || rawAimMode === 'directional')
    ? rawAimMode
    : DEFAULT_SETTINGS.gamepadAimMode;
  const rawGpSteer = typeof src.gamepadSteerMode === 'string' ? src.gamepadSteerMode.toLowerCase() : '';
  const gamepadSteerMode = (rawGpSteer === 'relative' || rawGpSteer === 'cardinal')
    ? rawGpSteer
    : DEFAULT_SETTINGS.gamepadSteerMode;
  return {
    masterVolume: clampUnit(src.masterVolume, DEFAULT_SETTINGS.masterVolume),
    musicVolume: clampUnit(src.musicVolume, DEFAULT_SETTINGS.musicVolume),
    sfxVolume: clampUnit(src.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
    muted: typeof src.muted === 'boolean' ? src.muted : DEFAULT_SETTINGS.muted,
    allowLiveOverpass: typeof src.allowLiveOverpass === 'boolean' ? src.allowLiveOverpass : DEFAULT_SETTINGS.allowLiveOverpass,
    scanlines: typeof src.scanlines === 'boolean' ? src.scanlines : DEFAULT_SETTINGS.scanlines,
    screenShake: typeof src.screenShake === 'boolean' ? src.screenShake : DEFAULT_SETTINGS.screenShake,
    haptics: typeof src.haptics === 'boolean' ? src.haptics : DEFAULT_SETTINGS.haptics,
    touchSensitivity: Number.isFinite(sens) ? Math.max(0.5, Math.min(2.0, sens)) : DEFAULT_SETTINGS.touchSensitivity,
    keyboardSteerMode,
    keyboardYawSens: Number.isFinite(yawSens) ? Math.max(0.4, Math.min(1.8, yawSens)) : DEFAULT_SETTINGS.keyboardYawSens,
    graphicsQuality,
    shaderOptics,
    gamepadAimMode,
    gamepadSteerMode
  };
}

export function createMemoryDriver(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    name: 'memory',
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    }
  };
}

export function createWebStorageDriver(storage = null) {
  const resolved = storage || (typeof globalThis !== 'undefined' && globalThis.localStorage ? globalThis.localStorage : null);
  const fallback = createMemoryDriver();
  if (!resolved) return fallback;
  return {
    name: 'web-localStorage',
    getItem(key) {
      try {
        return resolved.getItem(key);
      } catch (_) {
        return fallback.getItem(key);
      }
    },
    setItem(key, value) {
      try {
        resolved.setItem(key, String(value));
      } catch (_) {
        fallback.setItem(key, value);
      }
    },
    removeItem(key) {
      try {
        resolved.removeItem(key);
      } catch (_) {
        fallback.removeItem(key);
      }
    }
  };
}

export function createSteamCloudDriver(steamCloud, fallbackDriver) {
  const fb = fallbackDriver || createWebStorageDriver();
  return {
    name: 'steam-cloud',
    getItem(key) {
      try {
        if (steamCloud && typeof steamCloud.readFile === 'function') {
          const cloudVal = steamCloud.readFile(`${key}.json`);
          if (typeof cloudVal === 'string' && cloudVal.length > 0) return cloudVal;
        }
      } catch (_) {}
      return fb.getItem(key);
    },
    setItem(key, value) {
      const str = String(value);
      fb.setItem(key, str);
      try {
        if (steamCloud && typeof steamCloud.writeFile === 'function') {
          steamCloud.writeFile(`${key}.json`, str);
        }
      } catch (_) {}
    },
    removeItem(key) {
      fb.removeItem(key);
      try {
        if (steamCloud && typeof steamCloud.deleteFile === 'function') {
          steamCloud.deleteFile(`${key}.json`);
        }
      } catch (_) {}
    }
  };
}

export function createCapacitorDriver(capacitorPrefs, fallbackDriver) {
  const fb = fallbackDriver || createWebStorageDriver();
  // Mirror writes asynchronously to Capacitor Preferences while preserving synchronous startup reads.
  return {
    name: 'capacitor-preferences',
    getItem(key) {
      return fb.getItem(key);
    },
    setItem(key, value) {
      const str = String(value);
      fb.setItem(key, str);
      try {
        if (capacitorPrefs && typeof capacitorPrefs.set === 'function') {
          capacitorPrefs.set({ key, value: str }).catch(() => {});
        }
      } catch (_) {}
    },
    removeItem(key) {
      fb.removeItem(key);
      try {
        if (capacitorPrefs && typeof capacitorPrefs.remove === 'function') {
          capacitorPrefs.remove({ key }).catch(() => {});
        }
      } catch (_) {}
    },
    async hydrateFromNative() {
      if (!capacitorPrefs || typeof capacitorPrefs.get !== 'function') return;
      for (const key of Object.values(STORAGE_KEYS)) {
        try {
          const res = await capacitorPrefs.get({ key });
          if (res && typeof res.value === 'string' && !fb.getItem(key)) {
            fb.setItem(key, res.value);
          }
        } catch (_) {}
      }
    }
  };
}

export function resolveStorageDriver(win = typeof window !== 'undefined' ? window : null) {
  const webDriver = createWebStorageDriver(win && win.localStorage ? win.localStorage : null);
  if (!win) return webDriver;

  const steamCloud = (win.steamworks && win.steamworks.cloud) || (win.coronadoDesktop && win.coronadoDesktop.cloud);
  if (steamCloud) {
    return createSteamCloudDriver(steamCloud, webDriver);
  }

  const capPrefs = win.Capacitor && win.Capacitor.Plugins && win.Capacitor.Plugins.Preferences;
  if (capPrefs) {
    return createCapacitorDriver(capPrefs, webDriver);
  }

  return webDriver;
}

function safeParseJson(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    return JSON.parse(raw);
  } catch (_) {
    return null;
  }
}

function unwrapEnvelope(parsed) {
  if (!parsed || typeof parsed !== 'object') return null;
  if (typeof parsed.schemaVersion === 'number' && Object.prototype.hasOwnProperty.call(parsed, 'payload')) {
    return parsed.payload;
  }
  return parsed;
}

function wrapEnvelope(payload) {
  return JSON.stringify({
    schemaVersion: SAVE_SCHEMA_VERSION,
    updatedAt: Date.now(),
    payload
  });
}

export function createSaveService(options = {}) {
  const driver = options.driver || resolveStorageDriver();

  function hydrateProfileStore(parsed, { builtinPilots = [], defaultPilotRecord, normalizeControlSettings }) {
    const fallbackPilot = (builtinPilots[0] && builtinPilots[0].id) || 'maverick';
    const normCtrl = typeof normalizeControlSettings === 'function' ? normalizeControlSettings : (v) => v || {};
    const makeDefault = typeof defaultPilotRecord === 'function' ? defaultPilotRecord : () => ({});

    const store = {
      selectedPilot: fallbackPilot,
      ownedAircraft: ['f14'],
      customPilots: [],
      controlSettings: normCtrl(null),
      profiles: {}
    };
    builtinPilots.forEach((pl) => {
      store.profiles[pl.id] = makeDefault();
    });

    if (!parsed || typeof parsed !== 'object') return store;

    store.selectedPilot = typeof parsed.selectedPilot === 'string' && parsed.selectedPilot
      ? parsed.selectedPilot
      : fallbackPilot;
    store.ownedAircraft = Array.isArray(parsed.ownedAircraft) && parsed.ownedAircraft.length
      ? parsed.ownedAircraft.slice()
      : ['f14'];

    ['level2Unlocked', 'level3Unlocked', 'devMode'].forEach((flag) => {
      if (parsed[flag]) store[flag] = true;
    });
    if (parsed.level6Unlocked) store.level3Unlocked = true;

    if (parsed.devFlags && typeof parsed.devFlags === 'object') {
      store.devFlags = { ...parsed.devFlags };
    }
    if (parsed.controlSettings && typeof parsed.controlSettings === 'object') {
      store.controlSettings = normCtrl(parsed.controlSettings);
    }
    store.customPilots = Array.isArray(parsed.customPilots) ? parsed.customPilots.slice() : [];

    if (parsed.profiles && typeof parsed.profiles === 'object') {
      Object.keys(parsed.profiles).forEach((k) => {
        const p = parsed.profiles[k] || {};
        const base = makeDefault();
        const rawIdx = p.currentCampaignIdx;
        const migratedIdx = rawIdx === 6 ? 1 : (rawIdx === 5 ? 2 : (rawIdx >= 0 && rawIdx <= 2 ? rawIdx : 0));
        store.profiles[k] = {
          ...base,
          ...p,
          currentCampaignIdx: migratedIdx,
          clearedMaps: { ...(p.clearedMaps || {}) },
          ownedAircraft: Array.isArray(p.ownedAircraft) && p.ownedAircraft.length ? p.ownedAircraft.slice() : ['f14'],
          selectedAircraft: p.selectedAircraft || 'f14',
          pilotTalents: { ...(p.pilotTalents || {}) },
          upgrades: { ...(base.upgrades || {}), ...(p.upgrades || {}) }
        };
      });
    }

    return store;
  }

  function loadProfileStore(schemaHelpers = {}) {
    const versionedRaw = driver.getItem(STORAGE_KEYS.VERSIONED_PROFILES);
    const versionedParsed = unwrapEnvelope(safeParseJson(versionedRaw));
    if (versionedParsed) {
      return hydrateProfileStore(versionedParsed, schemaHelpers);
    }

    // Seamless migration from alpha localStorage key
    const legacyRaw = driver.getItem(STORAGE_KEYS.LEGACY_PROFILES);
    const legacyParsed = safeParseJson(legacyRaw);
    const store = hydrateProfileStore(legacyParsed, schemaHelpers);
    if (legacyParsed) {
      saveProfileStore(store);
    }
    return store;
  }

  function saveProfileStore(store) {
    if (!store || typeof store !== 'object') return false;
    try {
      driver.setItem(STORAGE_KEYS.VERSIONED_PROFILES, wrapEnvelope(store));
      // Mirror to legacy key so downgrade/alpha tooling stays compatible during transition
      driver.setItem(STORAGE_KEYS.LEGACY_PROFILES, JSON.stringify(store));
      return true;
    } catch (_) {
      return false;
    }
  }

  function loadLeaderboardUserRows() {
    const versionedRaw = driver.getItem(STORAGE_KEYS.VERSIONED_LEADERBOARD);
    const versionedParsed = unwrapEnvelope(safeParseJson(versionedRaw));
    if (Array.isArray(versionedParsed)) return versionedParsed;

    const legacyRaw = driver.getItem(STORAGE_KEYS.LEGACY_LEADERBOARD);
    const legacyParsed = safeParseJson(legacyRaw);
    if (Array.isArray(legacyParsed)) {
      saveLeaderboardUserRows(legacyParsed);
      return legacyParsed;
    }
    return [];
  }

  function saveLeaderboardUserRows(rows) {
    const safeRows = Array.isArray(rows) ? rows.slice(0, 50) : [];
    try {
      driver.setItem(STORAGE_KEYS.VERSIONED_LEADERBOARD, wrapEnvelope(safeRows));
      driver.setItem(STORAGE_KEYS.LEGACY_LEADERBOARD, JSON.stringify(safeRows));
      return true;
    } catch (_) {
      return false;
    }
  }

  function loadSettings() {
    const raw = driver.getItem(STORAGE_KEYS.VERSIONED_SETTINGS);
    const parsed = unwrapEnvelope(safeParseJson(raw));
    return normalizeSettings(parsed);
  }

  function saveSettings(partial) {
    const next = normalizeSettings({ ...loadSettings(), ...(partial || {}) });
    try {
      driver.setItem(STORAGE_KEYS.VERSIONED_SETTINGS, wrapEnvelope(next));
    } catch (_) {}
    return next;
  }

  function loadPitVault() {
    const raw = driver.getItem(STORAGE_KEYS.PIT_VAULT);
    return unwrapEnvelope(safeParseJson(raw));
  }

  function savePitVault(vault) {
    if (!vault || typeof vault !== 'object') return false;
    try {
      driver.setItem(STORAGE_KEYS.PIT_VAULT, wrapEnvelope(vault));
      return true;
    } catch (_) {
      return false;
    }
  }

  function exportSaveBundle(activeProfileStore = null) {
    const profilePayload = activeProfileStore || unwrapEnvelope(safeParseJson(driver.getItem(STORAGE_KEYS.VERSIONED_PROFILES))) || safeParseJson(driver.getItem(STORAGE_KEYS.LEGACY_PROFILES)) || null;
    const bundle = {
      app: 'coronado-cowboys',
      schemaVersion: SAVE_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      profiles: profilePayload,
      leaderboard: loadLeaderboardUserRows(),
      settings: loadSettings(),
      pitVault: loadPitVault()
    };
    return JSON.stringify(bundle, null, 2);
  }

  function importSaveBundle(jsonText, schemaHelpers = {}) {
    const parsed = safeParseJson(jsonText);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Invalid JSON backup payload.' };
    }
    if (parsed.app && parsed.app !== 'coronado-cowboys') {
      return { ok: false, error: 'Backup file does not belong to Coronado Cowboys.' };
    }
    if (!parsed.profiles || typeof parsed.profiles !== 'object') {
      return { ok: false, error: 'Backup is missing pilot profile data.' };
    }

    const hydratedProfiles = hydrateProfileStore(parsed.profiles, schemaHelpers);
    const leaderboardRows = Array.isArray(parsed.leaderboard) ? parsed.leaderboard.slice(0, 50) : [];
    const normalizedSettings = normalizeSettings(parsed.settings);

    saveProfileStore(hydratedProfiles);
    saveLeaderboardUserRows(leaderboardRows);
    saveSettings(normalizedSettings);
    if (parsed.pitVault && typeof parsed.pitVault === 'object') {
      savePitVault(parsed.pitVault);
    }

    return {
      ok: true,
      data: {
        profiles: hydratedProfiles,
        leaderboard: leaderboardRows,
        settings: normalizedSettings,
        pitVault: parsed.pitVault || null
      }
    };
  }

  function wipeAll() {
    Object.values(STORAGE_KEYS).forEach((key) => {
      try { driver.removeItem(key); } catch (_) {}
    });
  }

  return {
    driverName: driver.name || 'custom',
    schemaVersion: SAVE_SCHEMA_VERSION,
    loadProfileStore,
    saveProfileStore,
    loadLeaderboardUserRows,
    saveLeaderboardUserRows,
    loadSettings,
    saveSettings,
    loadPitVault,
    savePitVault,
    exportSaveBundle,
    importSaveBundle,
    wipeAll
  };
}
