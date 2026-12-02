import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

import {
  DEFAULT_SETTINGS,
  GRAPHICS_QUALITY_PRESETS,
  normalizeSettings,
  createMemoryDriver,
  createSaveService
} from '../src/platform/saveService.js';
import { createPlatformBridge } from '../src/platform/platformBridge.js';
import { createSettingsView } from '../src/ui/settingsView.js';
import { computeCameraZoom } from '../src/input/controlSchemes.js';
import capacitorConfig from '../capacitor.config.ts';

const require = createRequire(import.meta.url);
const { createSteamworksBridge } = require('../electron/steamworksBridge.cjs');

test('computeCameraZoom pulls camera higher on mobile viewports while keeping Desktop and Steam Deck at 1.0', () => {
  assert.equal(computeCameraZoom(1440, 900, false), 1.0);
  assert.equal(computeCameraZoom(1280, 800, false), 1.0);
  const mobileLand = computeCameraZoom(844, 390, true);
  assert.ok(mobileLand > 0.70 && mobileLand < 0.75, `Expected ~0.722 zoom on 844x390, got ${mobileLand}`);
  const mobilePort = computeCameraZoom(390, 844, true);
  assert.equal(mobilePort, mobileLand);
  const smallPhone = computeCameraZoom(667, 375, true);
  assert.ok(smallPhone >= 0.66 && smallPhone < 0.72);
});

test('SaveService normalizes graphicsQuality presets safely', () => {
  assert.equal(DEFAULT_SETTINGS.graphicsQuality, 'high');
  assert.equal(normalizeSettings({ graphicsQuality: 'BALANCED' }).graphicsQuality, 'balanced');
  assert.equal(normalizeSettings({ graphicsQuality: 'eco' }).graphicsQuality, 'eco');
  assert.equal(normalizeSettings({ graphicsQuality: 'ultra-bogus' }).graphicsQuality, 'high');
  assert.equal(GRAPHICS_QUALITY_PRESETS.eco.maxDpr, 1.0);
  assert.equal(GRAPHICS_QUALITY_PRESETS.eco.bloomEnabled, false);
  assert.equal(GRAPHICS_QUALITY_PRESETS.balanced.maxDpr, 1.5);
  assert.equal(GRAPHICS_QUALITY_PRESETS.high.maxDpr, 2.0);
});

test('SteamworksBridge persists cloud files and achievements via local fallback when steamworks.js is absent', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-sw-test-'));
  try {
    const bridge = createSteamworksBridge({
      appId: 480,
      fallbackDir: tmpDir,
      loader: () => { throw new Error('steamworks.js not installed'); }
    });
    assert.equal(bridge.mode, 'fallback');
    assert.equal(bridge.isSteamAvailable, false);
    assert.equal(bridge.cloud.readFile('missing.json'), null);

    assert.equal(bridge.cloud.writeFile('profiles.json', '{"ok":true}'), true);
    assert.equal(bridge.cloud.readFile('profiles.json'), '{"ok":true}');
    assert.equal(bridge.cloud.deleteFile('profiles.json'), true);
    assert.equal(bridge.cloud.readFile('profiles.json'), null);

    assert.equal(bridge.achievements.isUnlocked('ACH_CARRIER_TRAP'), false);
    assert.equal(bridge.achievements.unlock('ACH_CARRIER_TRAP'), true);
    assert.equal(bridge.achievements.isUnlocked('ACH_CARRIER_TRAP'), true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('SteamworksBridge delegates cleanly to native steamworks.js client when available', () => {
  const cloudStore = new Map();
  const achStore = new Set();
  const fakeSteam = {
    init: () => ({
      cloud: {
        fileExists: (k) => cloudStore.has(k),
        readFile: (k) => cloudStore.get(k) || null,
        writeFile: (k, v) => { cloudStore.set(k, v); return true; },
        deleteFile: (k) => cloudStore.delete(k)
      },
      achievement: {
        activate: (id) => { achStore.add(id); },
        isActivated: (id) => achStore.has(id)
      }
    })
  };
  const bridge = createSteamworksBridge({ appId: 12345, loader: () => fakeSteam });
  assert.equal(bridge.mode, 'steamworks');
  assert.equal(bridge.isSteamAvailable, true);
  assert.equal(bridge.cloud.writeFile('save.json', '42'), true);
  assert.equal(bridge.cloud.readFile('save.json'), '42');
  assert.equal(bridge.achievements.unlock('ACH_TOWER_BUZZ'), true);
  assert.equal(bridge.achievements.isUnlocked('ACH_TOWER_BUZZ'), true);
});

test('PlatformBridge wires Electron fullscreen, Capacitor status bar, and Steam achievements', async () => {
  let statusHidden = false;
  let statusOverlay = false;
  const unlocked = [];
  const bridge = createPlatformBridge({
    win: {
      navigator: { userAgent: 'Electron SteamDeck' },
      coronadoDesktop: {
        isSteamDeck: true,
        isFullscreen: () => true,
        toggleFullscreen: async () => false,
        quit: () => {}
      },
      steamworks: {
        achievements: {
          unlock: (id) => { unlocked.push(id); return true; }
        }
      },
      Capacitor: {
        Plugins: {
          StatusBar: {
            setOverlaysWebView: async ({ overlay }) => { statusOverlay = overlay; },
            hide: async () => { statusHidden = true; }
          }
        }
      }
    },
    doc: null
  });

  assert.equal(bridge.isSteamDeck(), true);
  assert.equal(bridge.isFullscreen(), true);
  assert.equal(await bridge.hideStatusBar(), true);
  assert.equal(statusOverlay, true);
  assert.equal(statusHidden, true);

  assert.equal(bridge.unlockAchievement('ACH_FIRST_SORTIE'), true);
  assert.equal(bridge.unlockAchievement('ACH_FIRST_SORTIE'), true); // deduplicated
  assert.deepEqual(unlocked, ['ACH_FIRST_SORTIE']);
  assert.deepEqual(bridge.getUnlockedAchievements(), ['ACH_FIRST_SORTIE']);
});

test('Capacitor config targets dist/ with landscape orientation and SettingsView tracks graphicsQuality', () => {
  assert.equal(capacitorConfig.webDir, 'dist');
  assert.equal(capacitorConfig.appName, 'Coronado Cowboys');
  assert.equal(capacitorConfig.plugins.ScreenOrientation.defaultOrientation, 'landscape');

  const save = createSaveService({ driver: createMemoryDriver() });
  save.saveSettings({ graphicsQuality: 'balanced' });
  const view = createSettingsView({ saveService: save });
  assert.equal(view.getSettings().graphicsQuality, 'balanced');
});
