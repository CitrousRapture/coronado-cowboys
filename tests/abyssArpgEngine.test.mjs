import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createArpgState,
  generateDungeonFloor,
  stepArpg,
  jumpToArpgStage,
  equipGearItem,
  pickupNearbyLoot,
  castRangedSkill,
  performChainsawCleave,
  startChainsawWhirlwind,
  stopChainsawWhirlwind,
  WHIRLWIND_CONFIG,
  interactArmoryRack,
  spawnLootAt,
  spawnRelicCache,
  hasWalkablePath,
  isWalkableTile,
  worldToIso,
  isoToWorld,
  RARITY_TIERS,
  RANGED_SKILLS,
  FLOOR_THEMES,
  ENEMY_ARCHETYPES,
  ENEMY_RIG_TYPES,
  ROOM_ARCHETYPES,
  getRoomAtPosition,
  TILE_WALL,
  CUTSCENE_DURATION,
} from '../src/arpg/abyssArpgEngine.js';

test('worldToIso and isoToWorld are exact inverses', () => {
  const samples = [
    [0, 0],
    [5.25, 11.75],
    [14.5, 3.2],
    [27.8, 22.1],
  ];
  for (const [wx, wy] of samples) {
    const iso = worldToIso(wx, wy);
    const back = isoToWorld(iso.x, iso.y);
    assert.ok(Math.abs(back.x - wx) < 1e-6, `x mismatch for (${wx}, ${wy})`);
    assert.ok(Math.abs(back.y - wy) < 1e-6, `y mismatch for (${wx}, ${wy})`);
  }
});

test('landing cutscene progresses smoothly and supports skip and replay', () => {
  const state = createArpgState(42);
  assert.equal(state.stage, 'cutscene_landing');
  assert.equal(state.player.visualLoadout.armorTier, 0);

  // Advance halfway through touchdown
  for (let i = 0; i < 60; i++) {
    stepArpg(state, {}, 0.04);
  }
  assert.equal(state.stage, 'cutscene_landing');
  assert.ok(state.cutscene.craftAltitude < 1, 'craft should touch down before 2.4s');
  assert.ok(state.cutscene.rampProgress > 0, 'boarding ramp should deploy after touchdown');

  // Complete cutscene naturally into armory_hallway
  for (let i = 0; i < 80; i++) {
    stepArpg(state, {}, 0.04);
  }
  assert.equal(state.stage, 'armory_hallway');
  assert.ok(state.cutscene.elapsed >= CUTSCENE_DURATION - 0.01);

  // Replay cutscene and skip immediately
  jumpToArpgStage(state, 'cutscene_landing');
  assert.equal(state.stage, 'cutscene_landing');
  assert.equal(state.cutscene.elapsed, 0);

  stepArpg(state, { skipCutscene: true }, 1 / 60);
  assert.equal(state.stage, 'armory_hallway');
});

test('armory hallway equips Mk-I green exosuit, chainsaw, and ranged arsenal and opens Floor 1', () => {
  const state = createArpgState(77);
  jumpToArpgStage(state, 'armory_hallway');
  assert.equal(state.player.visualLoadout.armorTier, 0);
  assert.equal(state.player.visualLoadout.hasChainsaw, false);
  assert.equal(state.player.visualLoadout.hasRanged, false);

  // Collect all 3 interactive gear racks
  assert.equal(interactArmoryRack(state, 'rack_exosuit'), true);
  assert.equal(state.player.visualLoadout.armorTier, 1);
  assert.equal(state.player.visualLoadout.helmetTier, 1);
  assert.equal(state.player.visualLoadout.hasArmor, true);

  assert.equal(interactArmoryRack(state, 'rack_chainsaw'), true);
  assert.equal(state.player.visualLoadout.chainsawTier, 1);
  assert.equal(state.player.visualLoadout.hasChainsaw, true);

  assert.equal(interactArmoryRack(state, 'rack_ranged'), true);
  assert.equal(state.player.visualLoadout.rangedTier, 1);
  assert.equal(state.player.visualLoadout.hasRanged, true);

  // Move to the Descent Gate at the east end of the armory hallway
  state.player.x = state.armory.gatePos.x - 0.5;
  state.player.y = state.armory.gatePos.y;
  stepArpg(state, {}, 1 / 60);

  assert.equal(state.stage, 'dungeon');
  assert.equal(state.floorNum, 1);
  assert.ok(state.dungeon, 'Floor 1 should be generated on entry');
});

test('deterministic 5-floor procedural dungeon generation guarantees Dante Inferno bestiary, articulated rigs, and Floor 5 Arch-Fiend Malakor boss', () => {
  assert.equal(FLOOR_THEMES.length, 5);
  assert.equal(RANGED_SKILLS.length, 4);
  assert.ok(RARITY_TIERS.relic && RARITY_TIERS.common);
  assert.equal(Object.keys(ENEMY_ARCHETYPES).length, 13);

  const validFamilies = new Set(['demon', 'aberration', 'undead', 'demon_lord']);
  const validRigTypes = new Set(ENEMY_RIG_TYPES);

  for (const [id, spec] of Object.entries(ENEMY_ARCHETYPES)) {
    assert.ok(validRigTypes.has(spec.rigType), `Archetype ${id} must map to a valid 3D rigType`);
    assert.ok(typeof spec.circle === 'string' && spec.circle.length > 0, `Archetype ${id} must have a Dante circle tag`);
  }

  for (let floorNum = 1; floorNum <= 5; floorNum++) {
    const floorA = generateDungeonFloor(floorNum, 2026);
    const floorB = generateDungeonFloor(floorNum, 2026);

    assert.equal(floorA.floorNum, floorNum);
    assert.equal(floorA.theme.name, FLOOR_THEMES[floorNum - 1].name);
    assert.deepEqual(floorA.tiles, floorB.tiles, `Floor ${floorNum} tile grid must be deterministic`);
    assert.equal(floorA.enemies.length, floorB.enemies.length, `Floor ${floorNum} enemies must be deterministic`);

    assert.ok(floorA.rooms.length >= 4, `Floor ${floorNum} should have multiple rooms`);
    assert.ok(floorA.chests.length >= 2, `Floor ${floorNum} should spawn supply chests`);
    assert.ok(floorA.enemies.length >= 4, `Floor ${floorNum} should spawn demonic packs`);
    assert.ok(Array.isArray(floorA.decals), `Floor ${floorNum} should initialize decals array`);

    for (const enemy of floorA.enemies) {
      assert.ok(validFamilies.has(enemy.family), `Enemy ${enemy.name} must belong to demonic bestiary`);
      assert.ok(validRigTypes.has(enemy.rigType), `Enemy ${enemy.name} must carry a valid 3D rigType`);
      assert.ok(typeof enemy.shape === 'string' && enemy.shape.length > 0, `Enemy ${enemy.name} must have a shape`);
      assert.ok(typeof enemy.ichorColor === 'string' && enemy.ichorColor.startsWith('#'), `Enemy ${enemy.name} must have ichorColor`);
      assert.equal(typeof enemy.walkPhase, 'number');
      assert.equal(enemy.deathAnim, 0);
    }

    const connected = hasWalkablePath(
      floorA.tiles,
      floorA.startPos.x,
      floorA.startPos.y,
      floorA.stairsPos.x,
      floorA.stairsPos.y
    );
    assert.equal(connected, true, `Floor ${floorNum} must have walkable path from start to stairs`);

    const bosses = floorA.enemies.filter((e) => e.isBoss);
    if (floorNum === 5) {
      assert.equal(bosses.length, 1, 'Floor 5 must contain Arch-Fiend Malakor of Cocytus boss');
      assert.equal(bosses[0].type, 'malakor_cocytus');
      assert.equal(bosses[0].name, 'Arch-Fiend Malakor of Cocytus');
      assert.equal(bosses[0].rigType, 'cocytus_archfiend');
      assert.equal(bosses[0].heads, 3);
    } else {
      assert.equal(bosses.length, 0, `Floor ${floorNum} should not spawn the Floor 5 boss`);
    }
  }
});

test('point-and-click movement advances player, drives walkPhase/aimAngle, and clamps against dungeon walls', () => {
  const state = createArpgState(101);
  jumpToArpgStage(state, 'dungeon', 1);

  const startX = state.player.x;
  const startY = state.player.y;
  const walkBefore = state.player.walkPhase;

  // Click nearby walkable floor tile inside start room
  const targetX = startX + 1.4;
  const targetY = startY + 0.6;
  stepArpg(state, { moveTarget: { x: targetX, y: targetY }, aimX: targetX, aimY: targetY }, 0.05);
  for (let i = 0; i < 18; i++) {
    stepArpg(state, {}, 0.05);
  }

  assert.ok(
    Math.hypot(state.player.x - targetX, state.player.y - targetY) < 0.35,
    'Player should smoothly move to clicked floor tile'
  );
  assert.ok(state.player.walkPhase > walkBefore, 'Walking must advance articulated walkPhase');
  assert.ok(Number.isFinite(state.player.aimAngle), 'Player aimAngle must remain finite');

  // Push straight into solid wall at north edge of map
  for (let i = 0; i < 80; i++) {
    stepArpg(state, { moveX: 0, moveY: -1 }, 0.05);
  }
  const tileUnder = state.dungeon.tiles[Math.floor(state.player.y)][Math.floor(state.player.x)];
  assert.notEqual(tileUnder, TILE_WALL);
  assert.equal(isWalkableTile(tileUnder), true, 'Collision clamping must keep player on walkable tiles');
});

test('chainsaw melee cleave hits demons, drives attackAnim/deathAnim, leaves ichor decals, and all 4 ranged skills deal damage', () => {
  const state = createArpgState(303);
  jumpToArpgStage(state, 'dungeon', 1);

  // Place a test dummy pack right beside the marine in the open start room
  const p = state.player;
  p.energy = 30;
  const dummy1 = state.dungeon.enemies[0];
  const dummy2 = state.dungeon.enemies[1];
  dummy1.x = p.x + 1.2;
  dummy1.y = p.y;
  dummy1.hp = 220;
  dummy1.maxHp = 220;
  dummy1.alive = true;

  dummy2.x = p.x + 2.6;
  dummy2.y = p.y + 0.2;
  dummy2.hp = 180;
  dummy2.maxHp = 180;
  dummy2.alive = true;

  const hpBefore = dummy1.hp;
  const energyBefore = p.energy;
  const cleaveRes = performChainsawCleave(state, 0);
  assert.equal(cleaveRes.swung, true);
  assert.equal(p.attackAnim, 1.0);
  assert.equal(p.attackType, 'chainsaw');
  assert.ok(cleaveRes.hits >= 1, 'Chainsaw cleave must hit close demon');
  assert.ok(dummy1.hp < hpBefore, 'Chainsaw cleave must damage demon');
  assert.ok(p.energy > energyBefore, 'Chainsaw hit must regenerate Weapon Energy');

  // Test all 4 ranged weapon spells
  for (let slot = 0; slot < 4; slot++) {
    p.energy = p.maxEnergy;
    p.skillCooldowns[slot] = 0;
    const beforeTotalHp = dummy1.hp + dummy2.hp;
    const res = castRangedSkill(state, slot, dummy2.x, dummy2.y);
    assert.equal(res.ok, true, `Skill slot ${slot} (${RANGED_SKILLS[slot].name}) should cast`);
    assert.equal(p.attackAnim, 1.0);
    assert.equal(p.attackType, RANGED_SKILLS[slot].id);
    assert.ok(p.energy < p.maxEnergy, `Skill slot ${slot} should consume energy`);
    assert.ok(p.skillCooldowns[slot] > 0, `Skill slot ${slot} should trigger cooldown`);

    // Step projectiles so bolts/pellets/rockets impact
    for (let i = 0; i < 25; i++) {
      stepArpg(state, {}, 0.03);
    }
    const afterTotalHp = dummy1.hp + dummy2.hp;
    assert.ok(
      afterTotalHp < beforeTotalHp || !dummy1.alive || !dummy2.alive,
      `Skill slot ${slot} (${RANGED_SKILLS[slot].name}) must deal damage`
    );

    // Keep targets alive for remaining skill checks
    dummy1.alive = true;
    dummy1.hp = 240;
    dummy1.deathAnim = 0;
    dummy1.x = p.x + 2.4;
    dummy1.y = p.y;
    dummy2.alive = true;
    dummy2.hp = 240;
    dummy2.deathAnim = 0;
    dummy2.x = p.x + 3.4;
    dummy2.y = p.y + 0.1;
  }

  // Kill dummy1 with Arc Cannon to confirm XP gain, kill count, deathAnim collapse, and persistent floor decal
  const killsBefore = state.metrics.kills;
  const decalsBefore = state.dungeon.decals.length;
  const xpBefore = p.xp + p.level * 1000;
  dummy1.hp = 15;
  p.energy = p.maxEnergy;
  p.skillCooldowns[3] = 0;
  castRangedSkill(state, 3, dummy1.x, dummy1.y);
  assert.equal(dummy1.alive, false, 'Demon should die when HP hits zero');
  assert.ok(dummy1.deathAnim > 0, 'Killed demon must start deathAnim collapse');
  for (let i = 0; i < 4; i++) stepArpg(state, {}, 0.05);
  assert.ok(dummy1.deathAnim > 0.2, 'Stepping simulation must advance demon deathAnim');
  assert.equal(state.metrics.kills, killsBefore + 1);
  assert.ok(state.dungeon.decals.length > decalsBefore, 'Slaying a demon must leave a floor ichor splatter decal');
  assert.ok(p.xp + p.level * 1000 > xpBefore, 'Slaying a demon must award XP');
});

test('loot pickup and equipping higher-tier Relic gear visibly upgrades visualLoadout and stats', () => {
  const state = createArpgState(505);
  jumpToArpgStage(state, 'dungeon', 2);

  const baseStats = { ...state.player.stats };
  assert.equal(state.player.visualLoadout.armorTier, 1);
  assert.equal(state.player.visualLoadout.chainsawTier, 1);

  const drops = spawnRelicCache(state);
  assert.equal(drops.length, 4);

  const picked = pickupNearbyLoot(state, 3.0);
  assert.equal(picked.length, 4, 'All 4 nearby Relic drops should be picked up');
  assert.equal(state.dungeon.floorLoot.length, 0);

  for (const item of picked) {
    const equipped = equipGearItem(state, item.id);
    assert.ok(equipped);
  }

  assert.equal(state.player.visualLoadout.armorTier, 4);
  assert.equal(state.player.visualLoadout.helmetTier, 4);
  assert.equal(state.player.visualLoadout.chainsawTier, 4);
  assert.equal(state.player.visualLoadout.rangedTier, 4);
  assert.ok(state.player.stats.maxHp > baseStats.maxHp + 100);
  assert.ok(state.player.stats.chainsawDamage > baseStats.chainsawDamage + 50);
  assert.ok(state.player.stats.rangedPower > baseStats.rangedPower + 50);

  // Confirm individual spawnLootAt also works
  const extraDrop = spawnLootAt(state, state.player.x, state.player.y, { slot: 'armor', tier: 3, exact: true });
  assert.ok(extraDrop);
  assert.equal(extraDrop.item.rarity, 'rare');
});

test('descending dungeon stairs advances cleanly from Floor 1 through Floor 5', () => {
  const state = createArpgState(808);
  jumpToArpgStage(state, 'dungeon', 1);
  assert.equal(state.floorNum, 1);

  for (let expected = 2; expected <= 5; expected++) {
    state.player.x = state.dungeon.stairsPos.x;
    state.player.y = state.dungeon.stairsPos.y;
    stepArpg(state, {}, 1 / 60);
    assert.equal(state.floorNum, expected, `Stepping on stairs should descend to Floor ${expected}`);
    assert.equal(state.dungeon.theme.floorNum, expected);
  }

  // On Floor 5, Arch-Fiend Malakor of Cocytus boss is present
  const boss = state.dungeon.enemies.find((e) => e.isBoss);
  assert.ok(boss, 'Floor 5 must have Arch-Fiend Malakor of Cocytus boss');
  assert.equal(boss.type, 'malakor_cocytus');
  assert.equal(boss.rigType, 'cocytus_archfiend');
});

test('ARPG_SPRITE_MANIFEST covers all 15 Diablo 2 sprites on disk and maps every enemy archetype and marine tier', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const {
    ARPG_SPRITE_MANIFEST,
    getArpgEnemySpriteKey,
    getArpgMarineSpriteKey,
  } = await import('../src/arpg/abyssArpgSprites.js');

  const expectedKeys = [
    'd2_marine_praetor',
    'd2_marine_relic',
    'd2_imp',
    'd2_crawler',
    'd2_horned_brute',
    'd2_hellhound',
    'd2_eyeball',
    'd2_skeleton',
    'd2_abomination',
    'd2_baron',
    'd2_malakor_boss',
    'd2_chest_relic',
    'd2_brazier',
    'd2_tile_stone',
    'd2_tile_lava_vent',
  ];

  const manifestKeys = Object.keys(ARPG_SPRITE_MANIFEST);
  assert.equal(manifestKeys.length, 15, 'Manifest must define exactly 15 Diablo 2 isometric sprites');
  for (const key of expectedKeys) {
    assert.ok(ARPG_SPRITE_MANIFEST[key], `Missing manifest entry for ${key}`);
  }

  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const spriteDir = path.join(repoRoot, 'public', 'assets', 'sprites', 'arpg');

  for (const [key, entry] of Object.entries(ARPG_SPRITE_MANIFEST)) {
    assert.equal(entry.id, key);
    assert.ok(entry.width > 0 && entry.height > 0, `Sprite ${key} must have positive dimensions`);
    assert.ok(entry.anchorX >= 0 && entry.anchorX <= 1, `Sprite ${key} anchorX must be normalized`);
    assert.ok(entry.anchorY >= 0 && entry.anchorY <= 1, `Sprite ${key} anchorY must be normalized`);
    assert.ok(typeof entry.role === 'string' && entry.role.length > 0, `Sprite ${key} must have a role`);

    const webpPath = path.join(spriteDir, entry.file);
    assert.equal(fs.existsSync(webpPath), true, `Sprite file missing on disk: ${webpPath}`);
    assert.ok(fs.statSync(webpPath).size > 500, `Sprite file ${entry.file} should be non-empty`);
  }

  for (const [archetypeId, spec] of Object.entries(ENEMY_ARCHETYPES)) {
    const spriteKey = getArpgEnemySpriteKey(spec.shape, Boolean(spec.isBoss));
    assert.ok(
      ARPG_SPRITE_MANIFEST[spriteKey],
      `Archetype ${archetypeId} (shape=${spec.shape}) mapped to unknown sprite key: ${spriteKey}`
    );
  }

  assert.equal(getArpgEnemySpriteKey('overlord', true), 'd2_malakor_boss');
  assert.equal(getArpgMarineSpriteKey({ armorTier: 0, highestTier: 0 }), null);
  assert.equal(getArpgMarineSpriteKey({ armorTier: 1, highestTier: 1 }), 'd2_marine_praetor');
  assert.equal(getArpgMarineSpriteKey({ armorTier: 3, highestTier: 3 }), 'd2_marine_praetor');
  assert.equal(getArpgMarineSpriteKey({ armorTier: 4, highestTier: 4 }), 'd2_marine_relic');
});

test('Chainsaw Whirlwind spins 360 degrees, slices enemies in all quadrants, tags killSource=chainsaw_whirlwind, and finishes cleanly', () => {
  const state = createArpgState(4242);
  jumpToArpgStage(state, 'dungeon', 1);

  const enemies = state.dungeon.enemies.slice(0, 4);
  assert.ok(enemies.length >= 4, 'Floor 1 must have at least 4 enemies');

  // Surround player in all 4 cardinal directions (front, behind, left, right)
  const offsets = [
    [1.4, 0],
    [-1.4, 0],
    [0, 1.4],
    [0, -1.4],
  ];
  enemies.forEach((en, i) => {
    en.alive = true;
    en.hp = 12;
    en.x = state.player.x + offsets[i][0];
    en.y = state.player.y + offsets[i][1];
  });

  const startEnergy = state.player.energy;
  const startAngle = 0.25;
  const res = startChainsawWhirlwind(state, startAngle);
  assert.equal(res.started, true);
  assert.equal(res.active, true);
  assert.equal(res.hits, 4, 'Initial 360-degree whirlwind slice must hit all 4 surrounding demons');
  assert.equal(res.kills, 4, 'All 4 low-HP demons must die on initial whirlwind slice');
  assert.equal(state.player.whirlwindActive, true);
  assert.equal(state.player.attackType, 'chainsaw_whirlwind');
  assert.ok(state.effects.some((fx) => fx.type === 'whirlwind_ring'), 'Whirlwind must emit whirlwind_ring VFX');
  assert.ok(state.player.energy <= state.player.maxEnergy, 'Energy stays bounded by maxEnergy after kills/level-up');

  for (const en of enemies) {
    assert.equal(en.alive, false);
    assert.equal(en.killSource, 'chainsaw_whirlwind');
  }

  // Step simulation and verify continuous spin angle + movement + clean stop after minDuration
  const prevAngle = state.player.whirlwindAngle;
  stepArpg(state, { moveX: 1, moveY: 0 }, 0.05);
  assert.ok(
    state.player.whirlwindAngle > prevAngle + WHIRLWIND_CONFIG.spinSpeedRadPerSec * 0.04,
    'Whirlwind angle must spin continuously'
  );
  assert.equal(state.player.facing, state.player.whirlwindAngle);

  for (let i = 0; i < 25; i++) {
    stepArpg(state, {}, 0.05);
  }
  assert.equal(state.player.whirlwindActive, false, 'Whirlwind must finish automatically after minDuration');
  assert.ok(state.player.whirlwindCooldown >= 0, 'Whirlwind cooldown must engage cleanly');

  // Explicit start cost deduction & stopChainsawWhirlwind when spinning in open space
  state.player.whirlwindCooldown = 0;
  state.player.energy = state.player.maxEnergy;
  const beforeEmptySpin = state.player.energy;
  startChainsawWhirlwind(state, 0);
  assert.ok(state.player.energy <= beforeEmptySpin - WHIRLWIND_CONFIG.energyStartCost + 0.01);
  assert.equal(stopChainsawWhirlwind(state), true);
  assert.equal(state.player.whirlwindActive, false);
});

test('upgraded 44x44 dungeon generator builds varied gothic landmark rooms, 3-tile corridors, and guaranteed walkable spawns across all 5 floors', () => {
  assert.ok(ROOM_ARCHETYPES.length >= 6);
  for (let floorNum = 1; floorNum <= 5; floorNum++) {
    const floor = generateDungeonFloor(floorNum, 1986);
    assert.equal(floor.width, 44, `Floor ${floorNum} width must be 44`);
    assert.equal(floor.height, 44, `Floor ${floorNum} height must be 44`);
    assert.ok(floor.rooms.length >= 7, `Floor ${floorNum} should generate rich multi-room layouts (got ${floor.rooms.length})`);

    const shapes = new Set(floor.rooms.map((r) => r.shape));
    assert.ok(shapes.size >= 4, `Floor ${floorNum} should include at least 4 distinct architectural room shapes (got ${Array.from(shapes).join(', ')})`);

    const startRoom = getRoomAtPosition(floor, floor.startPos.x, floor.startPos.y);
    assert.ok(startRoom && startRoom.shape === 'start_vestibule', `Floor ${floorNum} startPos must resolve to Entry Vestibule`);

    for (const en of floor.enemies) {
      const tile = floor.tiles[Math.floor(en.y)]?.[Math.floor(en.x)];
      assert.equal(isWalkableTile(tile), true, `Enemy ${en.id} on Floor ${floorNum} must spawn on a walkable tile`);
    }
    for (const ch of floor.chests) {
      const tile = floor.tiles[Math.floor(ch.y)]?.[Math.floor(ch.x)];
      assert.equal(isWalkableTile(tile), true, `Chest ${ch.id} on Floor ${floorNum} must spawn on a walkable tile`);
    }
    for (const sh of floor.shrines) {
      const tile = floor.tiles[Math.floor(sh.y)]?.[Math.floor(sh.x)];
      assert.equal(isWalkableTile(tile), true, `Shrine ${sh.id} on Floor ${floorNum} must spawn on a walkable tile`);
    }
  }
});
