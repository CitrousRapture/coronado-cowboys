import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BASIN_PHASES,
  BASIN_CONFIG,
  WEAPON_DEFS,
  createBasinStrikeState,
  stepBasinStrike,
  jumpToBasinPhase,
  worldToIso,
  isoToWorld,
} from '../src/basin/basinStrikeEngine.js';

import {
  BASIN_SPRITE_MANIFEST,
  BASIN_SPRITE_KEYS,
  getBasinUnitSpriteKey,
} from '../src/basin/basinStrikeSprites.js';

test('deterministic basin world generation produces identical layouts for the same seed and varies across seeds', () => {
  const a = createBasinStrikeState(1986);
  const b = createBasinStrikeState(1986);
  const c = createBasinStrikeState(2049);

  assert.deepEqual(a.islands, b.islands);
  assert.deepEqual(a.enemies, b.enemies);
  assert.deepEqual(a.farps, b.farps);
  assert.deepEqual(a.oilPlatform, b.oilPlatform);

  assert.notEqual(a.islands[1].x, c.islands[1].x);

  const radars = a.enemies.filter((e) => e.type === 'radar');
  const sams = a.enemies.filter((e) => e.type === 'sam');
  const tanks = a.enemies.filter((e) => e.type === 'tank');
  const boats = a.enemies.filter((e) => e.type === 'gunboat');
  const depots = a.enemies.filter((e) => e.type === 'fuel_depot');

  assert.equal(radars.length, 3);
  assert.equal(sams.length, 4);
  assert.ok(tanks.length >= 4);
  assert.ok(boats.length >= 4);
  assert.ok(depots.length >= 3);
  assert.ok(a.farps.length >= 2);
  assert.ok(a.crates.length >= 4);
  assert.equal(a.oilPlatform.modules.length, 4);
  assert.equal(a.oilPlatform.core.alive, true);
});

test('worldToIso and isoToWorld are exact analytical inverses across altitudes', () => {
  const samples = [
    [0, 0, 0],
    [-660, 560, 14],
    [420, -310, 46],
    [-250, -480, 110],
    [135.5, 287.25, -45],
  ];
  for (const [x, y, z] of samples) {
    const iso = worldToIso(x, y, z);
    const back = isoToWorld(iso.x, iso.y, z);
    assert.ok(Math.abs(back.x - x) < 1e-6, `x mismatch: ${back.x} vs ${x}`);
    assert.ok(Math.abs(back.y - y) < 1e-6, `y mismatch: ${back.y} vs ${y}`);
  }
});

test('airstrip approach lands F-14, runs aircraft swap animation, and launches VTOL gunship into basin_strike', () => {
  const state = createBasinStrikeState(1986);
  assert.equal(state.phase, 'airstrip_approach');
  assert.equal(state.player.craftType, 'f14');
  assert.equal(state.parkedF14.visible, false);

  let sawSwap = false;
  for (let i = 0; i < 420; i++) {
    stepBasinStrike(state, { moveY: 0.25, descend: true }, 1 / 60);
    if (state.phase === 'aircraft_swap') sawSwap = true;
    if (state.phase === 'basin_strike') break;
  }

  assert.equal(sawSwap, true, 'should pass through aircraft_swap phase');
  assert.equal(state.phase, 'basin_strike');
  assert.equal(state.player.craftType, 'vtol');
  assert.equal(state.parkedF14.visible, true);
  assert.ok(state.player.z >= BASIN_CONFIG.vtolCruiseAlt - 4);
});

test('360-degree VTOL hover, strafe damping, fuel/ammo consumption, FARP resupply, and crate winching work', () => {
  const state = createBasinStrikeState(1986);
  jumpToBasinPhase(state, 'basin_strike');

  const startX = state.player.x;
  const startY = state.player.y;
  const startFuel = state.player.fuel;

  // Accelerate diagonally in 360-degree gunship physics
  for (let i = 0; i < 60; i++) {
    stepBasinStrike(state, { moveX: 1, moveY: -0.5 }, 1 / 60);
  }
  assert.ok(state.player.x > startX + 80);
  assert.ok(state.player.y < startY - 30);
  assert.ok(state.player.fuel < startFuel, 'flying should burn fuel');
  const peakSpeed = state.player.speed;
  assert.ok(peakSpeed > 100);

  // Release stick and verify smooth momentum damping
  for (let i = 0; i < 90; i++) {
    stepBasinStrike(state, { moveX: 0, moveY: 0 }, 1 / 60);
  }
  assert.ok(state.player.speed < peakSpeed * 0.25, 'velocity should damp toward hover');

  // Deplete resources and hover on FARP Alpha to verify repair & resupply
  const farp = state.farps[0];
  state.player.x = farp.x;
  state.player.y = farp.y;
  state.player.vx = 0;
  state.player.vy = 0;
  state.player.armor = 55;
  state.player.fuel = 40;
  state.player.ammo.gun = 300;
  state.player.ammo.rockets = 10;
  state.player.ammo.missiles = 2;

  for (let i = 0; i < 90; i++) {
    stepBasinStrike(state, {}, 1 / 60);
  }
  assert.equal(state.player.resupplying, true);
  assert.ok(state.player.armor > 80);
  assert.ok(state.player.fuel > 75);
  assert.ok(state.player.ammo.gun > 500);
  assert.ok(state.player.ammo.rockets > 24);
  assert.ok(state.player.ammo.missiles > 5);

  // Hover over a floating supply crate to winch it aboard
  const crate = state.crates[0];
  state.player.x = crate.x;
  state.player.y = crate.y;
  state.player.fuel = 45;
  const beforeScore = state.score;
  for (let i = 0; i < 65; i++) {
    stepBasinStrike(state, {}, 1 / 60);
    if (crate.collected) break;
  }
  assert.equal(crate.collected, true);
  assert.ok(state.player.fuel > 80);
  assert.ok(state.score >= beforeScore + 200);
});

test('all three weapons fire, consume ammo, destroy targets, and destroying radars lowers platform shield', () => {
  const state = createBasinStrikeState(1986);
  jumpToBasinPhase(state, 'basin_strike');

  const radar = state.enemies.find((e) => e.type === 'radar' && e.alive);
  assert.ok(radar);
  const initialShield = state.oilPlatform.shieldStrength;

  // Position VTOL facing the radar within weapon range
  state.player.x = radar.x - 160;
  state.player.y = radar.y;
  state.player.heading = 0;

  // Test 30mm autocannon
  const gunBefore = state.player.ammo.gun;
  stepBasinStrike(state, { weapon: 'gun', fire: true, aimX: radar.x, aimY: radar.y }, 1 / 60);
  assert.equal(state.player.ammo.gun, gunBefore - WEAPON_DEFS.gun.ammoCost);

  // Test Hydra rocket salvo
  const rocketsBefore = state.player.ammo.rockets;
  stepBasinStrike(state, { weapon: 'rockets', fire: true, aimX: radar.x, aimY: radar.y }, 1 / 60);
  assert.equal(state.player.ammo.rockets, rocketsBefore - WEAPON_DEFS.rockets.ammoCost);

  // Test Hellfire lock-on missile and continue firing until radar is destroyed
  const missilesBefore = state.player.ammo.missiles;
  stepBasinStrike(state, { weapon: 'missiles', fire: true, aimX: radar.x, aimY: radar.y }, 1 / 60);
  assert.equal(state.player.ammo.missiles, missilesBefore - WEAPON_DEFS.missiles.ammoCost);

  for (let i = 0; i < 180 && radar.alive; i++) {
    stepBasinStrike(state, { weapon: 'rockets', fire: true, aimX: radar.x, aimY: radar.y }, 1 / 60);
  }
  assert.equal(radar.alive, false, 'radar outpost should be destroyed by ordnance');
  assert.ok(
    state.oilPlatform.shieldStrength < initialShield,
    'destroying a radar outpost must lower oil platform shield strength'
  );
});

test('Oil Platform boss kill opens horizontal silo doors and portal descent completes warp to Area 51', () => {
  const state = createBasinStrikeState(1986);
  jumpToBasinPhase(state, 'oil_platform_boss');
  assert.equal(state.phase, 'oil_platform_boss');
  assert.equal(state.oilPlatform.siloDoorOpen, 0);

  // Destroy all 4 defense modules first using Hellfire / Rockets
  for (const mod of state.oilPlatform.modules) {
    state.player.x = mod.x - 150;
    state.player.y = mod.y;
    state.player.heading = 0;
    state.player.ammo.rockets = 38;
    state.player.ammo.missiles = 8;
    for (let i = 0; i < 240 && mod.alive; i++) {
      stepBasinStrike(
        state,
        { weapon: i % 20 === 0 ? 'missiles' : 'rockets', fire: true, aimX: mod.x, aimY: mod.y },
        1 / 60
      );
    }
    assert.equal(mod.alive, false, `module ${mod.id} should be destroyed`);
  }

  // Destroy the central armored derrick core
  state.player.x = -165;
  state.player.y = 0;
  state.player.heading = 0;
  state.player.ammo.rockets = 38;
  state.player.ammo.missiles = 8;
  for (let i = 0; i < 480 && state.oilPlatform.core.alive; i++) {
    stepBasinStrike(
      state,
      { weapon: i % 25 === 0 ? 'missiles' : 'rockets', fire: true, aimX: 0, aimY: 0 },
      1 / 60
    );
  }

  assert.equal(state.oilPlatform.core.alive, false);
  assert.equal(state.phase, 'silo_doors_opening');

  // Let horizontal silo blast doors slide fully open
  for (let i = 0; i < 200; i++) {
    stepBasinStrike(state, {}, 1 / 60);
  }
  assert.ok(state.oilPlatform.siloDoorOpen >= 0.99, 'silo doors should open to 1');
  assert.ok(state.oilPlatform.portalIntensity >= 0.99, 'Area 51 portal glow should reach full intensity');

  // Hover over the open silo shaft and initiate descent
  state.player.x = 0;
  state.player.y = 0;
  stepBasinStrike(state, { descend: true }, 1 / 60);
  assert.equal(state.phase, 'portal_descent');

  for (let i = 0; i < 220 && !state.warpedToArea51; i++) {
    stepBasinStrike(state, { descend: true }, 1 / 60);
  }
  assert.equal(state.phase, 'warped_area51');
  assert.equal(state.warpedToArea51, true);
  assert.ok(state.player.z < -80);
});

test('jumpToBasinPhase cleanly transitions to every supported mission phase', () => {
  const state = createBasinStrikeState(1986);
  for (const phase of BASIN_PHASES) {
    jumpToBasinPhase(state, phase);
    assert.equal(state.phase, phase);
    if (phase === 'airstrip_approach') {
      assert.equal(state.player.craftType, 'f14');
    } else if (phase !== 'aircraft_swap') {
      assert.equal(state.player.craftType, 'vtol');
    }
    if (phase === 'warped_area51') {
      assert.equal(state.warpedToArea51, true);
    }
  }
});

test('BASIN_SPRITE_MANIFEST covers all 10 isometric sprites on disk and maps every basin unit type', () => {
  const expectedKeys = [
    'basin_gunship',
    'basin_f14',
    'basin_oil_platform',
    'basin_sam_battery',
    'basin_radar_dome',
    'basin_gunboat',
    'basin_convoy_truck',
    'basin_resupply_pad',
    'basin_hangar_tower',
    'basin_turret_deck',
  ];

  assert.equal(BASIN_SPRITE_KEYS.length, expectedKeys.length);
  for (const key of expectedKeys) {
    assert.ok(Object.prototype.hasOwnProperty.call(BASIN_SPRITE_MANIFEST, key), `missing sprite key ${key}`);
  }

  const testDir = path.dirname(fileURLToPath(import.meta.url));
  const spriteDir = path.resolve(testDir, '../public/assets/sprites/basin');

  for (const key of expectedKeys) {
    const entry = BASIN_SPRITE_MANIFEST[key];
    assert.equal(entry.id, key);
    assert.ok(entry.width > 0 && entry.height > 0, `invalid dimensions for ${key}`);
    assert.ok(entry.anchorX >= 0 && entry.anchorX <= 1, `invalid anchorX for ${key}`);
    assert.ok(entry.anchorY >= 0 && entry.anchorY <= 1, `invalid anchorY for ${key}`);
    assert.ok(typeof entry.category === 'string' && entry.category.length > 0, `missing category for ${key}`);

    const webpPath = path.join(spriteDir, entry.file);
    assert.ok(fs.existsSync(webpPath), `missing sprite asset file ${webpPath}`);
    assert.ok(fs.statSync(webpPath).size > 512, `sprite asset file too small: ${webpPath}`);
  }

  // Verify every live enemy type, boss module type, aircraft, and structure maps to a valid sprite
  const state = createBasinStrikeState(1986);
  const allUnitTypes = new Set([
    'f14',
    'vtol',
    'farp',
    'airstrip',
    'oil_platform',
    'oil_core',
    'drone',
    ...state.enemies.map((e) => e.type),
    ...state.oilPlatform.modules.map((m) => m.type),
  ]);

  for (const unitType of allUnitTypes) {
    const spriteKey = getBasinUnitSpriteKey(unitType);
    assert.ok(
      Object.prototype.hasOwnProperty.call(BASIN_SPRITE_MANIFEST, spriteKey),
      `unit type "${unitType}" mapped to unknown sprite "${spriteKey}"`
    );
  }

  assert.equal(getBasinUnitSpriteKey('vtol'), 'basin_gunship');
  assert.equal(getBasinUnitSpriteKey('f14'), 'basin_f14');
  assert.equal(getBasinUnitSpriteKey('oil_platform'), 'basin_oil_platform');
  assert.equal(getBasinUnitSpriteKey('sam'), 'basin_sam_battery');
  assert.equal(getBasinUnitSpriteKey('radar'), 'basin_radar_dome');
  assert.equal(getBasinUnitSpriteKey('gunboat'), 'basin_gunboat');
  assert.equal(getBasinUnitSpriteKey('tank'), 'basin_convoy_truck');
  assert.equal(getBasinUnitSpriteKey('farp'), 'basin_resupply_pad');
  assert.equal(getBasinUnitSpriteKey('airstrip'), 'basin_hangar_tower');
  assert.equal(getBasinUnitSpriteKey('aa_turret'), 'basin_turret_deck');
});

