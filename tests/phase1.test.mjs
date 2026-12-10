import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SAVE_SCHEMA_VERSION,
  STORAGE_KEYS,
  createMemoryDriver,
  createSteamCloudDriver,
  createCapacitorDriver,
  createSaveService,
  normalizeSettings
} from '../src/platform/saveService.js';
import { detectPlatform, createPlatformBridge } from '../src/platform/platformBridge.js';
import { createAudioManager, BGM_TRACKS } from '../src/audio/audioManager.js';
import { MAPS, THEATER_PALETTES, getThreatInfo, PLANE_CFG, UPGRADE_POOL } from '../src/data/theaters.js';
import { UI_ICONS } from '../src/data/icons.js';
import {
  BOSS_RELICS,
  STAGE_BOSSES,
  SURFACE_BOSSES_OCEAN,
  SURFACE_BOSSES_L2
} from '../src/data/bosses.js';
import { AIRCRAFT, AIRCRAFT_TREES, HANGAR_UPGRADES, AIRCRAFT_SYSTEM_SKINS } from '../src/data/aircraft.js';
import { BUILTIN_PILOTS, PILOT_TALENT_TREES, SQUADRON_BENCHMARKS, defaultPilotRecord } from '../src/data/pilots.js';

test('SaveService migrates legacy alpha keys into versioned schema and round-trips export/import', () => {
  const legacyProfile = {
    selectedPilot: 'iceman',
    ownedAircraft: ['f14', 'f18'],
    level2Unlocked: true,
    profiles: {
      iceman: { highScore: 12345, credits: 500, clearedMaps: { indian_ocean: true } }
    }
  };
  const legacyLb = [
    { id: 'run_1', callsign: 'ICEMAN', score: 12345, kills: 42, maxNM: 24.5, outcome: 'TRAPPED', isSeed: false }
  ];
  const driver = createMemoryDriver({
    [STORAGE_KEYS.LEGACY_PROFILES]: JSON.stringify(legacyProfile),
    [STORAGE_KEYS.LEGACY_LEADERBOARD]: JSON.stringify(legacyLb)
  });

  const save = createSaveService({ driver });
  assert.equal(save.schemaVersion, SAVE_SCHEMA_VERSION);

  const loaded = save.loadProfileStore({ builtinPilots: BUILTIN_PILOTS, defaultPilotRecord });
  assert.equal(loaded.selectedPilot, 'iceman');
  assert.equal(loaded.level2Unlocked, true);
  assert.equal(loaded.profiles.iceman.highScore, 12345);
  assert.equal(loaded.profiles.iceman.credits, 500);
  // Migrated into versioned envelope automatically
  const versionedRaw = driver.getItem(STORAGE_KEYS.VERSIONED_PROFILES);
  assert.ok(versionedRaw && JSON.parse(versionedRaw).schemaVersion === SAVE_SCHEMA_VERSION);

  const rows = save.loadLeaderboardUserRows();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].score, 12345);

  save.saveSettings({ masterVolume: 0.8, musicVolume: 0.5, muted: true });
  const exported = save.exportSaveBundle(loaded);

  // Import into a completely clean driver
  const freshDriver = createMemoryDriver();
  const freshSave = createSaveService({ driver: freshDriver });
  const badRes = freshSave.importSaveBundle('{"app":"other-game"}');
  assert.equal(badRes.ok, false);

  const okRes = freshSave.importSaveBundle(exported, { builtinPilots: BUILTIN_PILOTS, defaultPilotRecord });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.data.profiles.selectedPilot, 'iceman');
  assert.equal(okRes.data.profiles.profiles.iceman.highScore, 12345);
  assert.equal(okRes.data.leaderboard.length, 1);
  assert.equal(okRes.data.settings.masterVolume, 0.8);
  assert.equal(okRes.data.settings.muted, true);

  freshSave.wipeAll();
  assert.equal(freshDriver.getItem(STORAGE_KEYS.VERSIONED_PROFILES), null);
  assert.equal(freshDriver.getItem(STORAGE_KEYS.LEGACY_PROFILES), null);
});

test('SaveService Steam Cloud and Capacitor drivers mirror reads and writes safely', () => {
  const cloudFiles = new Map();
  const steamCloud = {
    readFile: (name) => cloudFiles.get(name) ?? null,
    writeFile: (name, val) => cloudFiles.set(name, val),
    deleteFile: (name) => cloudFiles.delete(name)
  };
  const fallback = createMemoryDriver();
  const steamDriver = createSteamCloudDriver(steamCloud, fallback);
  steamDriver.setItem('test_key', '{"ok":1}');
  assert.equal(cloudFiles.get('test_key.json'), '{"ok":1}');
  assert.equal(steamDriver.getItem('test_key'), '{"ok":1}');
  steamDriver.removeItem('test_key');
  assert.equal(cloudFiles.has('test_key.json'), false);

  const capCalls = [];
  const capPrefs = {
    set: async (arg) => { capCalls.push(['set', arg.key]); },
    remove: async (arg) => { capCalls.push(['remove', arg.key]); }
  };
  const capDriver = createCapacitorDriver(capPrefs, createMemoryDriver());
  capDriver.setItem('k1', 'v1');
  assert.equal(capDriver.getItem('k1'), 'v1');
  capDriver.removeItem('k1');
  assert.deepEqual(capCalls, [['set', 'k1'], ['remove', 'k1']]);
});

test('PlatformBridge detects Steam Deck, Electron, Capacitor, and Web runtimes and handles quit/back', () => {
  const deckInfo = detectPlatform({
    navigator: { userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Electron/30.0 SteamDeck' }
  });
  assert.equal(deckInfo.runtime, 'steam-deck');
  assert.equal(deckInfo.isSteamDeck, true);
  assert.equal(deckInfo.isDesktopApp, true);

  const iosInfo = detectPlatform({
    navigator: { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)' },
    Capacitor: { getPlatform: () => 'ios', isNativePlatform: () => true }
  });
  assert.equal(iosInfo.runtime, 'capacitor-ios');
  assert.equal(iosInfo.isNativeMobile, true);

  let quitCalled = false;
  let backCallback = null;
  const bridge = createPlatformBridge({
    win: {
      navigator: { userAgent: 'Electron', vibrate: () => true },
      coronadoDesktop: { quit: () => { quitCalled = true; } },
      Capacitor: {
        Plugins: {
          App: {
            addListener: (evt, cb) => {
              if (evt === 'backButton') backCallback = cb;
              return { remove: () => {} };
            }
          }
        }
      }
    },
    doc: null
  });
  assert.equal(bridge.canQuit(), true);
  assert.equal(bridge.quitToDesktop(), true);
  assert.equal(quitCalled, true);

  let handledBack = false;
  bridge.onHardwareBack(() => {
    handledBack = true;
    return true;
  });
  backCallback({ canGoBack: false });
  assert.equal(handledBack, true);
  bridge.dispose();
});

test('AudioManager persists independent Master/Music/SFX volumes and mute state', () => {
  const save = createSaveService({ driver: createMemoryDriver() });
  const fakeBgm = {
    volume: 1,
    muted: false,
    loop: true,
    paused: true,
    playbackRate: 1,
    src: '',
    currentTime: 0,
    load() {},
    play() { this.paused = false; return Promise.resolve(); },
    pause() { this.paused = true; },
    addEventListener() {}
  };

  const audio = createAudioManager({ bgmElement: fakeBgm, saveService: save, isPlaying: () => true });
  audio.setMasterVolume(0.5);
  audio.setMusicVolume(0.5);
  audio.setSfxVolume(0.75);
  audio.setMuted(true);

  assert.equal(audio.isMuted(), true);
  assert.equal(fakeBgm.muted, true);
  assert.deepEqual(audio.getVolumes(), {
    masterVolume: 0.5,
    musicVolume: 0.5,
    sfxVolume: 0.75,
    muted: true
  });

  // Reloading a second instance from the same SaveService restores persisted audio levels
  const audio2 = createAudioManager({ bgmElement: fakeBgm, saveService: save });
  assert.deepEqual(audio2.getVolumes(), {
    masterVolume: 0.5,
    musicVolume: 0.5,
    sfxVolume: 0.75,
    muted: true
  });
  assert.ok(Object.keys(BGM_TRACKS).length >= 14);
  assert.equal(normalizeSettings({ masterVolume: 99, touchSensitivity: 0.1 }).masterVolume, 1);
  assert.equal(normalizeSettings({ touchSensitivity: 0.1 }).touchSensitivity, 0.5);
});

test('Extracted Phase 1 data catalogs preserve full 3-theater roster, bosses, aircraft, pilots, and icons', () => {
  assert.equal(MAPS.length, 3);
  assert.equal(Object.keys(THEATER_PALETTES).length, 3);
  assert.equal(PLANE_CFG.length, 3);
  assert.equal(UPGRADE_POOL.length, 9);
  assert.equal(getThreatInfo(0.5).lvl, 0);
  assert.equal(getThreatInfo(80).lvl, 4);

  assert.equal(BUILTIN_PILOTS.length, 8);
  assert.equal(Object.keys(PILOT_TALENT_TREES).length, 8);
  assert.equal(SQUADRON_BENCHMARKS.length, 5);

  assert.equal(AIRCRAFT.length, 12);
  assert.equal(Object.keys(AIRCRAFT_TREES).length, 12);
  assert.equal(HANGAR_UPGRADES.length, 6);
  assert.ok(AIRCRAFT_SYSTEM_SKINS.f14 && AIRCRAFT_SYSTEM_SKINS.s4);

  assert.ok(Object.keys(BOSS_RELICS).length >= 16);
  assert.ok(STAGE_BOSSES[1] && SURFACE_BOSSES_OCEAN[4]);
  assert.ok(SURFACE_BOSSES_L2[1].relicId);
  assert.equal(MAPS[2].id, 'area51');
  assert.equal(MAPS[2].mode, 'fp3d');
  assert.ok(UI_ICONS.vulcan.includes('<svg') && UI_ICONS.audioOff.includes('<svg'));
});
