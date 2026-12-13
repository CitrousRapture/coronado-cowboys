import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SPRITE_URLS,
  PORTRAIT_URLS,
  createSpriteAtlas
} from '../src/data/spriteAtlas.js';

import {
  KONAMI_SEQ,
  DEV_DEFAULT_FLAGS,
  DEV_UNLOCK_TOGGLES,
  DEV_CHEAT_TOGGLES,
  DEV_COMBAT_TOGGLES,
  DEV_MODE_LAUNCHERS,
  mapKonamiKey,
  createDevConsoleController
} from '../src/ui/devConsoleController.js';

function createFakeElement(id = '', initialClasses = []) {
  const classes = new Set(initialClasses);
  const listeners = new Map();
  const children = [];
  return {
    id,
    src: '',
    textContent: '',
    innerHTML: '',
    type: '',
    className: '',
    offsetWidth: 0,
    children,
    classList: {
      add: (...cls) => cls.forEach((c) => classes.add(c)),
      remove: (...cls) => cls.forEach((c) => classes.delete(c)),
      contains: (c) => classes.has(c),
      toggle: (c, force) => {
        if (force === undefined) {
          if (classes.has(c)) {
            classes.delete(c);
            return false;
          }
          classes.add(c);
          return true;
        }
        if (force) classes.add(c);
        else classes.delete(c);
        return Boolean(force);
      }
    },
    addEventListener: (ev, fn) => {
      if (!listeners.has(ev)) listeners.set(ev, []);
      listeners.get(ev).push(fn);
    },
    dispatchEvent: (ev, payload = {}) => {
      const fns = listeners.get(ev) || [];
      fns.forEach((fn) => fn({ stopPropagation() {}, preventDefault() {}, ...payload }));
    },
    appendChild: (child) => {
      children.push(child);
      return child;
    }
  };
}

function createFakeDom(idsWithClasses = {}) {
  const map = new Map();
  Object.entries(idsWithClasses).forEach(([id, cls]) => {
    map.set(id, createFakeElement(id, cls));
  });
  return {
    map,
    doc: {
      getElementById: (id) => map.get(id) || null,
      createElement: (tag) => createFakeElement(tag)
    },
    win: createFakeElement('window')
  };
}

// ============================================================
// 1. Sprite Atlas Tests
// ============================================================

test('SPRITE_URLS and PORTRAIT_URLS preserve all required sprite and portrait paths', () => {
  const requiredSprites = [
    'f14',
    'carrier',
    'hormuzBehemoth',
    'hormuzSahand',
    'hormuzSilkworm',
    'hormuzLeviathan',
    'hormuzOilRig',
    'hormuzRadar'
  ];
  for (const key of requiredSprites) {
    assert.equal(typeof SPRITE_URLS[key], 'string', `missing SPRITE_URLS.${key}`);
    assert.ok(SPRITE_URLS[key].startsWith('assets/'), `unexpected path for ${key}: ${SPRITE_URLS[key]}`);
    assert.ok(SPRITE_URLS[key].endsWith('.png'), `expected .png for ${key}: ${SPRITE_URLS[key]}`);
  }
  assert.ok(Object.keys(SPRITE_URLS).length >= 175, 'expected full sprite atlas catalog');

  const requiredPortraits = ['maverick', 'iceman', 'viper', 'hollywood', 'sparks', 'paddles', 'ghost', 'spooky'];
  assert.deepEqual(Object.keys(PORTRAIT_URLS), requiredPortraits);
  for (const key of requiredPortraits) {
    assert.equal(PORTRAIT_URLS[key], `assets/portrait_${key}.png`);
  }
});

test('createSpriteAtlas() works safely in Node without global Image and exposes readiness helpers', () => {
  const atlas = createSpriteAtlas();
  assert.ok(atlas.SPRITES && typeof atlas.SPRITES === 'object');
  assert.ok(atlas.PORTRAIT_IMGS && typeof atlas.PORTRAIT_IMGS === 'object');
  assert.equal(Object.keys(atlas.SPRITES).length, Object.keys(SPRITE_URLS).length);
  assert.equal(Object.keys(atlas.PORTRAIT_IMGS).length, Object.keys(PORTRAIT_URLS).length);

  assert.equal(atlas.SPRITES.f14.src, 'assets/sprite_f14.png');
  assert.equal(atlas.SPRITES.hormuzBehemoth.src, 'assets/sprite_hormuz_behemoth.png');
  assert.equal(atlas.PORTRAIT_IMGS.maverick.src, 'assets/portrait_maverick.png');

  assert.equal(atlas.spriteReady('f14'), false);
  assert.equal(atlas.spriteReady('nonexistent'), false);
  assert.equal(atlas.portraitReady('maverick'), false);
  assert.equal(atlas.portraitReady('nonexistent'), false);

  atlas.SPRITES.f14.complete = true;
  atlas.SPRITES.f14.naturalWidth = 128;
  assert.equal(atlas.spriteReady('f14'), true);

  atlas.PORTRAIT_IMGS.maverick.complete = true;
  atlas.PORTRAIT_IMGS.maverick.naturalWidth = 64;
  assert.equal(atlas.portraitReady('maverick'), true);
});

// ============================================================
// 2. Dev Console Controller Tests
// ============================================================

test('KONAMI_SEQ has length 10 and mapKonamiKey handles Arrows, WASD, B, and A', () => {
  assert.equal(KONAMI_SEQ.length, 10);
  assert.deepEqual(KONAMI_SEQ, ['UP', 'UP', 'DOWN', 'DOWN', 'LEFT', 'RIGHT', 'LEFT', 'RIGHT', 'B', 'A']);

  // Arrow keys
  assert.equal(mapKonamiKey({ code: 'ArrowUp' }), 'UP');
  assert.equal(mapKonamiKey({ code: 'ArrowDown' }), 'DOWN');
  assert.equal(mapKonamiKey({ code: 'ArrowLeft' }), 'LEFT');
  assert.equal(mapKonamiKey({ code: 'ArrowRight' }), 'RIGHT');

  // WASD keys
  assert.equal(mapKonamiKey({ key: 'w' }), 'UP');
  assert.equal(mapKonamiKey({ key: 'W' }), 'UP');
  assert.equal(mapKonamiKey({ key: 's' }), 'DOWN');
  assert.equal(mapKonamiKey({ key: 'a' }), 'LEFT');
  assert.equal(mapKonamiKey({ key: 'd' }), 'RIGHT');

  // B and A keys
  assert.equal(mapKonamiKey({ code: 'KeyB', key: 'b' }), 'B');
  assert.equal(mapKonamiKey({ key: 'B' }), 'B');
  assert.equal(mapKonamiKey({ code: 'KeyA' }), 'A');
  assert.equal(mapKonamiKey({ code: 'KeyA', key: 'a' }, 'A'), 'A');
  assert.equal(mapKonamiKey({ code: 'KeyA', key: 'a' }, 'LEFT'), 'LEFT');

  // Unrelated / empty events
  assert.equal(mapKonamiKey({ code: 'KeyZ', key: 'z' }), null);
  assert.equal(mapKonamiKey(null), null);
});

test('DEV_DEFAULT_FLAGS, DEV_UNLOCK_TOGGLES, and DEV_CHEAT_TOGGLES expose all expected flag keys', () => {
  const expectedKeys = [
    'unlockAllLevels',
    'unlockAllAircraft',
    'unlockAllPilots',
    'unlockAllSystems',
    'godMode',
    'infFuel',
    'instantSuper',
    'xp10x',
    'noRoeWall',
    'forceNightOps'
  ];
  assert.deepEqual(Object.keys(DEV_DEFAULT_FLAGS), expectedKeys);
  assert.equal(DEV_DEFAULT_FLAGS.unlockAllLevels, true);
  assert.equal(DEV_DEFAULT_FLAGS.unlockAllAircraft, true);
  assert.equal(DEV_DEFAULT_FLAGS.unlockAllPilots, true);
  assert.equal(DEV_DEFAULT_FLAGS.unlockAllSystems, true);
  assert.equal(DEV_DEFAULT_FLAGS.godMode, false);
  assert.equal(DEV_DEFAULT_FLAGS.forceNightOps, false);

  assert.strictEqual(DEV_CHEAT_TOGGLES, DEV_COMBAT_TOGGLES);
  const toggleKeys = [...DEV_UNLOCK_TOGGLES, ...DEV_CHEAT_TOGGLES].map((t) => t.key);
  assert.deepEqual(toggleKeys, expectedKeys);
});

test('createDevConsoleController handles Konami entry, activation, toggles, and deactivation', () => {
  const { doc, win, map } = createFakeDom({
    devModeOverlay: ['hidden'],
    devModeGateBox: [],
    devModeControlsBox: ['hidden'],
    devUnlockToggles: [],
    devCombatToggles: [],
    openDevConsoleTitleBtn: ['hidden'],
    openDevConsoleModeBtn: ['hidden'],
    enableDevModeBtn: [],
    disableDevModeBtn: [],
    closeDevModeBtn: [],
    closeDevModeGateBtn: [],
    devGrantLootBtn: [],
    devGrantLvlBtn: []
  });

  const profileStore = {
    selectedPilot: 'maverick',
    devMode: false,
    devFlags: null,
    profiles: {
      maverick: { credits: 100, parts: 0, intel: 0, level: 1, missilesTreeUnlocked: false, currentCampaignIdx: 0 }
    }
  };
  let activeProfile = profileStore.profiles.maverick;
  const sessionUnlocks = { altitude: false, missiles: false, afterburner: false, superState: false, ballisticManeuver: false };
  let selectedMapIdx = 0;
  const banners = [];
  const state = { mode: 'title', isNightOps: false };

  const devCtrl = createDevConsoleController({
    profileStore,
    getProfile: () => activeProfile,
    setProfile: (p) => { activeProfile = p; },
    saveProfile: () => {},
    AudioFX: { unlock() {}, click() {}, levelUp() {}, superIgnite() {} },
    getState: () => state,
    getCurrentMap: () => ({ id: 'indian_ocean' }),
    sessionUnlocks,
    BUILTIN_PILOTS: [{ id: 'maverick' }, { id: 'iceman' }],
    defaultPilotRecord: () => ({ credits: 0, parts: 0, intel: 0, level: 1, missilesTreeUnlocked: false }),
    getSelectedMapIdx: () => selectedMapIdx,
    setSelectedMapIdx: (idx) => { selectedMapIdx = idx; },
    clampSelectedMapIdx: (idx) => idx,
    getMaxUnlockedMapIdx: () => 2,
    showBanner: (msg) => banners.push(msg),
    doc,
    win
  });

  assert.equal(devCtrl.isDevModeActive(), false);
  assert.equal(devCtrl.getDevFlags(), null);

  devCtrl.bindDevConsoleEvents();

  // Trigger Konami sequence via WASD + B + A on window keydown
  const seqEvents = [
    { key: 'w' }, { key: 'w' },
    { key: 's' }, { key: 's' },
    { key: 'a' }, { key: 'd' },
    { key: 'a' }, { key: 'd' },
    { key: 'b' }, { key: 'a' }
  ];
  seqEvents.forEach((ev) => win.dispatchEvent('keydown', ev));

  assert.equal(map.get('devModeOverlay').classList.contains('hidden'), false);
  assert.equal(map.get('devModeGateBox').classList.contains('hidden'), false);

  // Enable dev mode
  devCtrl.activateDevMode();
  assert.equal(devCtrl.isDevModeActive(), true);
  assert.equal(devCtrl.getDevFlags().unlockAllLevels, true);
  assert.equal(sessionUnlocks.ballisticManeuver, true);
  assert.equal(profileStore.profiles.maverick.credits, 5000);
  assert.equal(profileStore.profiles.iceman.level, 8);
  assert.equal(map.get('openDevConsoleTitleBtn').classList.contains('hidden'), false);
  assert.equal(map.get('devUnlockToggles').children.length, DEV_UNLOCK_TOGGLES.length);
  assert.equal(map.get('devCombatToggles').children.length, DEV_CHEAT_TOGGLES.length);
  assert.ok(banners.some((b) => b.includes('DEV / TEST MODE ENABLED')));

  // Disable dev mode
  devCtrl.disableDevMode();
  assert.equal(devCtrl.isDevModeActive(), false);
  assert.equal(devCtrl.getDevFlags(), null);
  assert.equal(map.get('devModeOverlay').classList.contains('hidden'), true);
  assert.equal(map.get('openDevConsoleTitleBtn').classList.contains('hidden'), true);
});

test('createDevConsoleController renders all direct mode launchers and dispatches each game mode cleanly', () => {
  const { doc, win, map } = createFakeDom({
    devModeOverlay: [],
    devModeGateBox: ['hidden'],
    devModeControlsBox: [],
    devModeLaunchers: [],
    devUnlockToggles: [],
    devCombatToggles: []
  });

  const profileStore = {
    selectedPilot: 'maverick',
    devMode: true,
    devFlags: { ...DEV_DEFAULT_FLAGS },
    profiles: { maverick: { credits: 5000, parts: 50, intel: 10, level: 8, currentCampaignIdx: 0 } }
  };

  const calls = [];
  const devCtrl = createDevConsoleController({
    profileStore,
    saveProfile: () => {},
    AudioFX: { unlock() {}, click() {} },
    launchCampaignMap: (idx) => calls.push(['campaign_map', idx]),
    launchArea51Mode: (phase) => calls.push(['area51', phase]),
    openPitHub: (tab) => calls.push(['pit_hub', tab]),
    openPitBoss: () => calls.push(['pit_boss']),
    navigateToUrl: (url) => calls.push(['url', url]),
    doc,
    win
  });

  devCtrl.renderDevConsoleUI();
  const renderedButtons = map.get('devModeLaunchers').children;
  assert.equal(renderedButtons.length, DEV_MODE_LAUNCHERS.length);
  assert.ok(DEV_MODE_LAUNCHERS.length >= 10, 'Must provide direct jump buttons for all campaign and side modes');

  // Verify clicking each launcher routes to its exact mode start
  renderedButtons.forEach((btn) => btn.dispatchEvent('click'));
  assert.deepEqual(calls, [
    ['campaign_map', 0],
    ['campaign_map', 1],
    ['url', './modes/basin.html'],
    ['url', './modes/crossroads.html'],
    ['area51', 'boarding'],
    ['url', './arpg.html?stage=landing&from=descent'],
    ['url', './arpg.html?stage=dungeon&floor=1'],
    ['url', './modes/ascend.html'],
    ['pit_hub', 'binder'],
    ['pit_boss'],
  ]);
  assert.equal(map.get('devModeOverlay').classList.contains('hidden'), true);
});

