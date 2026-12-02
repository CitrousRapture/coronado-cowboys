import test from 'node:test';
import assert from 'node:assert/strict';

import { createMemoryDriver, createSaveService, DEFAULT_SETTINGS } from '../src/platform/saveService.js';
import { createSettingsView } from '../src/ui/settingsView.js';

test('SettingsView initializes cleanly without DOM and exposes default settings', () => {
  const save = createSaveService({ driver: createMemoryDriver() });
  const view = createSettingsView({
    saveService: save,
    audioFX: { isMuted: () => false },
    platformBridge: { canQuit: () => false, isFullscreen: () => false, getPlatformInfo: () => ({ runtime: 'web' }) }
  });
  const s = view.getSettings();
  assert.equal(s.scanlines, DEFAULT_SETTINGS.scanlines);
  assert.equal(s.screenShake, DEFAULT_SETTINGS.screenShake);
  assert.equal(s.haptics, DEFAULT_SETTINGS.haptics);
  assert.equal(s.touchSensitivity, DEFAULT_SETTINGS.touchSensitivity);
  assert.equal(typeof view.open, 'function');
  assert.equal(typeof view.close, 'function');
  assert.equal(typeof view.refresh, 'function');
});

test('SettingsView syncs persisted SaveService updates on refresh()', () => {
  const save = createSaveService({ driver: createMemoryDriver() });
  save.saveSettings({ scanlines: false, screenShake: false, touchSensitivity: 1.5, masterVolume: 0.65 });
  const view = createSettingsView({
    saveService: save,
    audioFX: { isMuted: () => true },
    platformBridge: { canQuit: () => true, isFullscreen: () => false, getPlatformInfo: () => ({ runtime: 'steam-deck' }) }
  });
  view.refresh();
  const s = view.getSettings();
  assert.equal(s.scanlines, false);
  assert.equal(s.screenShake, false);
  assert.equal(s.touchSensitivity, 1.5);
  assert.equal(s.masterVolume, 0.65);
  assert.equal(s.muted, true);
});
