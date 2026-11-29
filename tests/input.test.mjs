import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isMobileTouchViewport,
  detectGamepadBrand,
  resolveActiveScheme,
  normalizeControlSettings,
  getGlyphs
} from '../src/input/controlSchemes.js';
import {
  applyRadialDeadzone,
  createGamepadManager
} from '../src/input/gamepadManager.js';
import {
  getViewportWorldBounds,
  rayToViewportEdge,
  resolveManualGunTargets,
  createManualAimController
} from '../src/input/manualAimController.js';

// ============================================================
// 1. controlSchemes.js
// ============================================================
test('detectGamepadBrand classifies Steam Deck, PlayStation, and Xbox controllers', () => {
  assert.equal(detectGamepadBrand('Valve Software Steam Deck (STANDARD GAMEPAD)', ''), 'steamdeck');
  assert.equal(detectGamepadBrand('Steam Virtual Gamepad (Vendor: 28de Product: 11ff)', ''), 'steamdeck');
  assert.equal(detectGamepadBrand('Xbox 360 Controller', 'Mozilla/5.0 (X11; Linux x86_64) SteamOS'), 'steamdeck');
  assert.equal(detectGamepadBrand('DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c)', ''), 'playstation');
  assert.equal(detectGamepadBrand('Xbox Series X Controller (STANDARD GAMEPAD)', ''), 'xbox');
});

test('resolveActiveScheme respects overrides and prevents Steam Deck hybrid trackpad glyph flicker', () => {
  assert.equal(resolveActiveScheme({ preferredScheme: 'kbm', gamepadConnected: true, gamepadBrand: 'steamdeck' }), 'kbm');
  assert.equal(resolveActiveScheme({ preferredScheme: 'steamdeck', gamepadConnected: false }), 'steamdeck');
  assert.equal(resolveActiveScheme({ preferredScheme: 'gamepad', gamepadConnected: false }), 'gamepad');
  // Steam Deck hybrid: Left Stick + Right Trackpad (emits mouse -> lastInputDevice === 'kbm') stays 'steamdeck'
  assert.equal(
    resolveActiveScheme({ preferredScheme: 'auto', lastInputDevice: 'kbm', gamepadConnected: true, gamepadBrand: 'steamdeck' }),
    'steamdeck'
  );
  // Standard gamepad switches cleanly with lastInputDevice
  assert.equal(
    resolveActiveScheme({ preferredScheme: 'auto', lastInputDevice: 'gamepad', gamepadConnected: true, gamepadBrand: 'xbox' }),
    'gamepad'
  );
  assert.equal(
    resolveActiveScheme({ preferredScheme: 'auto', lastInputDevice: 'kbm', gamepadConnected: true, gamepadBrand: 'xbox' }),
    'kbm'
  );
  assert.equal(normalizeControlSettings({ preferredScheme: 'invalid' }).preferredScheme, 'auto');
});

test('isMobileTouchViewport isolates phones while allowing 1280x800 Steam Deck', () => {
  const mockPhone = {
    matchMedia: (q) => ({
      matches: q.includes('max-width') || q.includes('pointer: coarse')
    })
  };
  const mockSteamDeck = {
    matchMedia: (q) => ({
      matches: q.includes('pointer: coarse') && !q.includes('max-width')
    })
  };
  const mockDesktop = {
    matchMedia: () => ({ matches: false })
  };
  assert.equal(isMobileTouchViewport(mockPhone), true);
  assert.equal(isMobileTouchViewport(mockSteamDeck), false);
  assert.equal(isMobileTouchViewport(mockDesktop), false);
  assert.equal(isMobileTouchViewport(null), false);
});

test('getGlyphs provides full dictionaries with zero em dashes across all profiles', () => {
  const combos = [
    ['kbm', 'xbox'],
    ['steamdeck', 'steamdeck'],
    ['gamepad', 'xbox'],
    ['gamepad', 'playstation']
  ];
  for (const [scheme, brand] of combos) {
    const g = getGlyphs(scheme, brand);
    assert.ok(g.move && g.aim && g.fire && g.toggleManual && g.afterburner && g.swapPlane && g.superMode && g.skyhook);
    for (const val of Object.values(g)) {
      if (typeof val === 'string') {
        assert.equal(val.includes('—'), false, `Em dash found in glyph ${scheme}/${brand}: ${val}`);
      }
    }
  }
  assert.equal(getGlyphs('steamdeck', 'steamdeck').sourceBadge, 'STEAM DECK');
  assert.equal(getGlyphs('gamepad', 'playstation').confirm, 'X');
  assert.equal(getGlyphs('gamepad', 'xbox').confirm, 'A');
});

// ============================================================
// 2. gamepadManager.js
// ============================================================
test('applyRadialDeadzone zeroes inner deadzone and saturates outer ring cleanly', () => {
  const inside = applyRadialDeadzone(0.08, -0.09, 0.16, 0.96);
  assert.equal(inside.mag, 0);
  assert.equal(inside.x, 0);
  assert.equal(inside.y, 0);

  const mid = applyRadialDeadzone(0.56, 0, 0.16, 0.96);
  assert.ok(mid.mag > 0.35 && mid.mag < 0.65);
  assert.ok(mid.x > 0 && Math.abs(mid.y) < 1e-6);

  const sat = applyRadialDeadzone(0.99, 0.2, 0.16, 0.96);
  assert.equal(sat.mag, 1);
  assert.ok(Math.abs(Math.hypot(sat.x, sat.y) - 1) < 1e-6);
});

function makeMockPad({
  id = 'Valve Software Steam Deck',
  axes = [0, 0, 0, 0],
  pressed = [],
  triggers = {}
} = {}) {
  const buttons = Array.from({ length: 18 }, (_, i) => {
    const trig = triggers[i];
    const isP = pressed.includes(i) || (typeof trig === 'number' && trig > 0.25);
    return { pressed: isP, value: typeof trig === 'number' ? trig : (isP ? 1 : 0) };
  });
  return {
    id,
    connected: true,
    axes,
    buttons,
    vibrationActuator: {
      playEffect: () => Promise.resolve('complete')
    }
  };
}

test('createGamepadManager handles edge triggers, nav repeat cadence, Konami tokens, and safe rumble', () => {
  let currentPad = null;
  let nowMs = 0;
  const gm = createGamepadManager({
    getGamepads: () => (currentPad ? [currentPad] : []),
    nowFn: () => nowMs
  });

  // Disconnected
  assert.equal(gm.poll(1 / 60).connected, false);
  assert.equal(gm.rumble(0.5, 50), false);

  // Connect Steam Deck, press A (0), R3 (11), D-Pad Down (13), Right Stick right, RT held
  currentPad = makeMockPad({
    axes: [0.8, 0, 0.9, 0],
    pressed: [0, 11, 13],
    triggers: { 6: 0.9, 7: 0.85 }
  });
  const f1 = gm.poll(0.016);
  assert.equal(f1.connected, true);
  assert.equal(f1.brand, 'steamdeck');
  assert.equal(f1.pressed.confirm, true);
  assert.equal(f1.pressed.toggleManualAim, true);
  assert.equal(f1.pressed.navDown, true);
  assert.equal(f1.pressed.konamiToken, 'DOWN');
  assert.equal(f1.held.fire, true);
  assert.equal(f1.held.afterburner, true);
  assert.ok(f1.aimMag > 0.85 && f1.aimX > 0.85);
  assert.equal(gm.rumble(0.4, 60), true);

  // Holding same buttons on frame 2 should NOT re-trigger rising edges
  const f2 = gm.poll(0.05);
  assert.equal(f2.pressed.confirm, false);
  assert.equal(f2.pressed.toggleManualAim, false);
  assert.equal(f2.pressed.navDown, false);

  // Holding D-Pad Down past initial 0.34s delay triggers repeat
  const f3 = gm.poll(0.32);
  assert.equal(f3.pressed.navDown, true);
  assert.equal(gm.poll(0.05).pressed.navDown, false);
  assert.equal(gm.poll(0.10).pressed.navDown, true);
});

// ============================================================
// 3. manualAimController.js
// ============================================================
test('rayToViewportEdge computes exact boundary exits in all 4 quadrants', () => {
  const bounds = getViewportWorldBounds(100, 200, 1280, 800, 0);
  // Bounds: X [-540, 740], Y [-200, 600]
  const right = rayToViewportEdge(100, 200, 1, 0, bounds);
  assert.ok(Math.abs(right.x - 740) < 1e-6 && Math.abs(right.y - 200) < 1e-6);

  const up = rayToViewportEdge(100, 200, 0, -1, bounds);
  assert.ok(Math.abs(up.x - 100) < 1e-6 && Math.abs(up.y - (-200)) < 1e-6);

  const diag = rayToViewportEdge(100, 200, -1, 1, bounds);
  assert.ok(Math.abs(diag.y - 600) < 1e-6 && Math.abs(diag.x - (-300)) < 1e-6);
});

test('resolveManualGunTargets unlocks full-screen range, blocks off-screen sniping, preserves trawlers, and detects ALT mismatch', () => {
  const bounds = getViewportWorldBounds(0, 0, 1280, 800, 14);
  // Stock gunR at 1280x800 is ~212px; place an enemy at 590px near screen edge!
  const farCornerEnemy = { id: 'far1', x: 590, y: -320, r: 18, hp: 50, plane: 1 };
  const offScreenEnemy = { id: 'off1', x: 920, y: -320, r: 18, hp: 50, plane: 1 };
  const wrongPlaneEnemy = { id: 'alt1', x: -420, y: 210, r: 22, hp: 50, plane: 0 };
  const trawler = { id: 'traw1', kind: 'trawler', x: -300, y: -260, r: 38, hp: 145 };

  // Aim directly at far corner enemy (distance ~671px, >3x stock gunR!)
  const r1 = resolveManualGunTargets({
    originX: 0, originY: 0,
    aimWorldX: 590, aimWorldY: -320,
    bounds,
    enemies: [farCornerEnemy, offScreenEnemy, wrongPlaneEnemy],
    discoveries: [trawler],
    playerPlane: 1,
    gunRangeMult: 1
  });
  assert.equal(r1.lockedTarget?.id, 'far1');
  assert.equal(r1.targets.some((t) => t.id === 'off1'), false, 'Off-screen enemy must never be hit');

  // Aim at opposite-altitude enemy -> altMismatchTarget populated, no lock
  const r2 = resolveManualGunTargets({
    originX: 0, originY: 0,
    aimWorldX: -420, aimWorldY: 210,
    bounds,
    enemies: [farCornerEnemy, wrongPlaneEnemy],
    discoveries: [],
    playerPlane: 1,
    gunRangeMult: 1
  });
  assert.equal(r2.lockedTarget, null);
  assert.equal(r2.altMismatchTarget?.id, 'alt1');

  // Aim at spy trawler while at Angels 20 -> still targetable!
  const r3 = resolveManualGunTargets({
    originX: 0, originY: 0,
    aimWorldX: -300, aimWorldY: -260,
    bounds,
    enemies: [],
    discoveries: [trawler],
    playerPlane: 1,
    gunRangeMult: 1
  });
  assert.equal(r3.lockedTarget?.id, 'traw1');

  // Verify gunRangeMult widens aperture (offset enemy 49px from pipper center, r=18 -> miss at 1.0x [18+26=44], hit at 1.35x [18+35.8=53.8])
  const edgeOffsetEnemy = { id: 'ap1', x: 300, y: 49, r: 18, hp: 40, plane: 1 };
  const rBase = resolveManualGunTargets({
    originX: 0, originY: 0,
    aimWorldX: 300, aimWorldY: 0,
    bounds,
    enemies: [edgeOffsetEnemy],
    discoveries: [],
    playerPlane: 1,
    gunRangeMult: 1.0
  });
  const rUpgraded = resolveManualGunTargets({
    originX: 0, originY: 0,
    aimWorldX: 300, aimWorldY: 0,
    bounds,
    enemies: [edgeOffsetEnemy],
    discoveries: [],
    playerPlane: 1,
    gunRangeMult: 1.35
  });
  assert.equal(rBase.lockedTarget, null);
  assert.equal(rUpgraded.lockedTarget?.id, 'ap1');
});

test('createManualAimController tracks offset camera, toggles cleanly, and animates rangeRingFade/recoil/hitFlash', () => {
  const aim = createManualAimController();
  assert.equal(aim.getState().active, false);
  assert.equal(aim.getState().rangeRingFade, 1);

  // First mouse move sets anchor; second move > 6px activates manual mouse mode
  aim.onMouseMove(640, 400, 1280, 800);
  aim.onMouseMove(900, 200, 1280, 800);
  assert.equal(aim.getState().active, true);
  assert.equal(aim.getState().rangeUnlocked, true);
  assert.equal(aim.getState().source, 'mouse');
  assert.equal(aim.consumeModeSwitch(), 'manual');

  // Update with offset camera: camX=1000, camY=-500 -> worldX = 1000 + (900 - 640) = 1260, worldY = -500 + (200 - 400) = -700
  for (let i = 0; i < 25; i++) {
    aim.update(0.02, { mode: 'playing', superActive: false, playerX: 1050, playerY: -480, playerHeading: 0, camX: 1000, camY: -500, W: 1280, H: 800 });
  }
  const s = aim.getState();
  assert.equal(s.worldX, 1260);
  assert.equal(s.worldY, -700);
  assert.ok(s.rangeRingFade < 0.05, 'rangeRingFade should dissolve toward 0 in manual mode');

  aim.notifyFired();
  aim.notifyHit(true);
  assert.ok(aim.getState().recoil > 0.5);
  assert.equal(aim.getState().hitFlash, 1);
  assert.equal(aim.getState().hitWasCrit, true);

  // Toggle back to auto
  assert.equal(aim.toggleManual(640, 400), false);
  assert.equal(aim.getState().active, false);
  assert.equal(aim.getState().rangeUnlocked, false);
  assert.equal(aim.consumeModeSwitch(), 'auto');
});

test('resolveManualGunTargets directionalOnly locks nearest threat down the firing cone and detects ALT mismatch', () => {
  const bounds = getViewportWorldBounds(0, 0, 1280, 800, 14);
  const nearEast = { id: 'nearE', x: 180, y: 12, r: 18, hp: 50, plane: 1 };
  const farEast = { id: 'farE', x: 520, y: -8, r: 18, hp: 50, plane: 1 };
  const behindWest = { id: 'west', x: -200, y: 0, r: 18, hp: 50, plane: 1 };
  const offAxisNorth = { id: 'north', x: 40, y: -260, r: 18, hp: 50, plane: 1 };
  const deckEast = { id: 'deckE', x: 260, y: 10, r: 22, hp: 50, plane: 0 };

  // Aim due East (aimAngle = 0): nearEast must lock ahead of farEast, ignoring behind/off-axis
  const res = resolveManualGunTargets({
    originX: 0, originY: 0,
    aimWorldX: 640, aimWorldY: 0,
    aimAngle: 0,
    bounds,
    enemies: [farEast, behindWest, offAxisNorth, nearEast, deckEast],
    discoveries: [],
    playerPlane: 1,
    gunRangeMult: 1,
    directionalOnly: true
  });
  assert.equal(res.lockedTarget?.id, 'nearE');
  assert.deepEqual(res.targets.map((t) => t.id), ['nearE', 'farE']);

  // Only opposite-plane target along East firing lane -> surfaces altMismatchTarget
  const resAlt = resolveManualGunTargets({
    originX: 0, originY: 0,
    aimWorldX: 640, aimWorldY: 0,
    aimAngle: 0,
    bounds,
    enemies: [behindWest, offAxisNorth, deckEast],
    discoveries: [],
    playerPlane: 1,
    gunRangeMult: 1,
    directionalOnly: true
  });
  assert.equal(resAlt.lockedTarget, null);
  assert.equal(resAlt.altMismatchTarget?.id, 'deckE');
});

test('createManualAimController uses pure directional mode for gamepad and mobile D-pad while preserving mouse pipper', () => {
  const aim = createManualAimController();

  // Gamepad right stick aimed East at partial deflection -> directional mode, fires immediately, no pipper standoff
  aim.onGamepadAim(0.45, 0, 0.45, false, 640, 400, 1280, 800, 1 / 60);
  let s = aim.getState();
  assert.equal(s.active, true);
  assert.equal(s.source, 'gamepad');
  assert.equal(s.aimStyle, 'directional');
  assert.equal(s.firing, true);
  assert.ok(s.screenX >= 1200, `Directional aim should project straight to viewport edge, got screenX=${s.screenX}`);

  // Mobile right D-Pad aimed South-West -> directional touchpad mode, stops dry-firing on lift while holding bearing
  aim.onTouchAim(-1, 1, 0.8, true, 640, 400, 1280, 800, 1 / 60);
  for (let i = 0; i < 20; i++) {
    aim.update(0.02, { mode: 'playing', superActive: false, playerX: 0, playerY: 0, playerHeading: 0, camX: 0, camY: 0, W: 1280, H: 800 });
  }
  s = aim.getState();
  assert.equal(s.source, 'touchpad');
  assert.equal(s.aimStyle, 'directional');
  assert.equal(s.firing, true);
  assert.ok(Math.abs(s.angle - (Math.PI * 0.75)) < 0.08, `Expected SW angle (~2.356), got ${s.angle}`);

  aim.onTouchAim(0, 0, 0, false, 640, 400, 1280, 800, 1 / 60);
  assert.equal(aim.getState().firing, false, 'Lifting thumb off mobile D-pad should stop dry-fire');
  assert.equal(aim.getState().active, true, 'Mobile D-pad mode should remain armed until toggled off');

  // Switching back to mouse restores pipper mode seamlessly
  aim.onMouseMove(500, 260, 1280, 800);
  assert.equal(aim.getState().source, 'mouse');
  assert.equal(aim.getState().aimStyle, 'pipper');
  assert.equal(aim.getState().screenX, 500);
  assert.equal(aim.getState().screenY, 260);
});

test('Controller aim switches cleanly between Chud Points Way (directional) and Cracked Drone Operator (pipper)', async () => {
  const { normalizeSettings } = await import('../src/platform/saveService.js');
  assert.equal(normalizeSettings({}).gamepadAimMode, 'directional');
  assert.equal(normalizeSettings({ gamepadAimMode: 'pipper' }).gamepadAimMode, 'pipper');
  assert.equal(normalizeSettings({ gamepadAimMode: 'bogus' }).gamepadAimMode, 'directional');

  const aim = createManualAimController();
  // Cracked Drone Operator mode -> controller uses stick-positioned LCOS pipper
  aim.setGamepadAimMode('pipper');
  aim.onGamepadAim(0.5, 0, 0.5, false, 640, 400, 1280, 800, 1 / 60);
  let s = aim.getState();
  assert.equal(s.active, true);
  assert.equal(s.source, 'gamepad');
  assert.equal(s.aimStyle, 'pipper');
  assert.equal(s.gamepadAimMode, 'pipper');
  assert.ok(s.screenX > 700 && s.screenX < 1150, `Expected pipper standoff in Cracked Drone Operator mode, got screenX=${s.screenX}`);

  // Mobile right D-Pad always remains directional even when controller is in Cracked Drone Operator mode
  aim.onTouchAim(0, -1, 0.9, true, 640, 400, 1280, 800, 1 / 60);
  assert.equal(aim.getState().source, 'touchpad');
  assert.equal(aim.getState().aimStyle, 'directional');

  // Switching controller back to Chud Points Way mode mid-sortie restores directional aim immediately
  aim.onGamepadAim(0.8, 0, 0.8, false, 640, 400, 1280, 800, 1 / 60);
  assert.equal(aim.getState().aimStyle, 'pipper');
  aim.setGamepadAimMode('directional');
  assert.equal(aim.getState().aimStyle, 'directional');
  assert.equal(aim.getState().gamepadAimMode, 'directional');
});
