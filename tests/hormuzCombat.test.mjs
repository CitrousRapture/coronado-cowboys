import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_HORMUZ_SEED,
  generateLinearCorridor,
  sampleCorridorAt,
  resetCorridorProps
} from '../src/engine/corridorMapGen.js';

import {
  createHormuzTacticsState,
  stepHormuzAltitudeTactics,
  resolveHormuzPropHit,
  checkHormuzBossMilestone,
  computeHormuzActiveBossHoldY,
  stepHormuzCanyonEnemyAI
} from '../src/engine/hormuzCombatSystem.js';

test('stepHormuzAltitudeTactics acquires Angels 20 SAM lock, fires homing SA-2/SA-6, and breaks lock when diving to Hard Deck', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const tactics = createHormuzTacticsState();
  const radar = cor.rimRadars[0];
  const player = { x: radar.x - 160, y: radar.y + 80, plane: 1, superActive: false };
  const enemyBullets = [];

  let lockStartCount = 0;
  let samLaunchCount = 0;
  let maskBreakCount = 0;

  // Step at Angels 20 inside 980px range until SAM fires
  for (let i = 0; i < 60; i++) {
    stepHormuzAltitudeTactics(tactics, {
      corridor: cor,
      player,
      dt: 0.05,
      enemyBullets,
      onLockStart: () => { lockStartCount++; },
      onSamLaunch: () => { samLaunchCount++; },
      onMaskBreak: () => { maskBreakCount++; }
    });
    if (samLaunchCount > 0) break;
  }

  assert.equal(tactics.radarMasked, false);
  assert.equal(tactics.trenchBonusActive, false);
  assert.equal(tactics.lootMult, 1.0);
  assert.equal(tactics.abRechargeMult, 1.0);
  assert.equal(tactics.lockedRadarId, radar.id);
  assert.equal(lockStartCount, 1, 'triggers lock-start warning once on crossing 0.35');
  assert.equal(samLaunchCount, 1, 'launches homing SAM when lock reaches 1.0');
  assert.equal(enemyBullets.length, 1, 'pushes SAM projectile into enemyBullets');
  assert.ok(Math.abs(tactics.samLockProgress - 0.28) < 1e-6, 'resets lock progress to 0.28 post-launch');

  const sam = enemyBullets[0];
  assert.equal(sam.plane, 1);
  assert.equal(sam.ordnanceKind, 'sam');
  assert.equal(sam.homing, true);
  assert.equal(sam.turnRate, 1.35);
  assert.equal(sam.dmg, 14);
  assert.equal(sam.r, 6.5);
  assert.equal(sam.life, 4.2);
  assert.equal(sam.fromBoss, false);
  const expectedSpeed = 340 + (radar.sectorIdx || 1) * 24;
  assert.ok(Math.abs(Math.hypot(sam.vx, sam.vy) - expectedSpeed) < 1e-3, 'SAM flies at zone-scaled speed toward player');

  // Build lock back above 0.5, then dive to Hard Deck -> breaks lock and activates +35% trench bonus!
  for (let i = 0; i < 12; i++) {
    stepHormuzAltitudeTactics(tactics, { corridor: cor, player, dt: 0.05, enemyBullets });
  }
  assert.ok(tactics.samLockProgress > 0.5, 'lock builds again at Angels 20');

  const lockBeforeDive = tactics.samLockProgress;
  player.plane = 0;
  stepHormuzAltitudeTactics(tactics, {
    corridor: cor,
    player,
    dt: 0.05,
    enemyBullets,
    onMaskBreak: () => { maskBreakCount++; }
  });
  // Second frame at Hard Deck should not spam onMaskBreak
  stepHormuzAltitudeTactics(tactics, {
    corridor: cor,
    player,
    dt: 0.05,
    enemyBullets,
    onMaskBreak: () => { maskBreakCount++; }
  });

  assert.equal(maskBreakCount, 1, 'diving to Hard Deck triggers onMaskBreak cleanly once');
  assert.equal(tactics.radarMasked, true);
  assert.equal(tactics.trenchBonusActive, true);
  assert.equal(tactics.lootMult, 1.35, 'enables +35% Hard Deck trench loot multiplier');
  assert.equal(tactics.abRechargeMult, 1.45, 'enables +45% Hard Deck AB recharge multiplier');
  assert.equal(tactics.lockedRadarId, null);
  assert.ok(tactics.samLockProgress < lockBeforeDive - 0.2, 'Hard Deck rapidly decays SAM lock');
});

test('resolveHormuzPropHit destroys Oil Rigs for fireball/fuel/credits and destroys Rim Radars to silence SAM locks', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const rig = cor.oilRigs[0];
  const radar = cor.rimRadars[0];

  // Angels 20 projectile does NOT hit Hard Deck oil rig unless hitsAllPlanes is true
  const missPlane = resolveHormuzPropHit(cor, {
    hitX: rig.x,
    hitY: rig.y,
    hitRadius: 18,
    dmg: 80,
    plane: 1,
    hitsAllPlanes: false
  });
  assert.equal(missPlane.hit, false);
  assert.equal(rig.hp, 260);

  // Hard Deck hit damages oil rig and triggers hitFlash
  const rigHit1 = resolveHormuzPropHit(cor, {
    hitX: rig.x + 20,
    hitY: rig.y,
    hitRadius: 18,
    dmg: 120,
    plane: 0
  });
  assert.equal(rigHit1.hit, true);
  assert.equal(rigHit1.destroyed, false);
  assert.equal(rigHit1.kind, 'oilRig');
  assert.equal(rig.hp, 140);
  assert.equal(rig.hitFlash, 0.16);

  // HitFlash ticks down via stepHormuzAltitudeTactics
  const tactics = createHormuzTacticsState();
  stepHormuzAltitudeTactics(tactics, {
    corridor: cor,
    player: { x: rig.x, y: rig.y, plane: 0 },
    dt: 0.08
  });
  assert.ok(rig.hitFlash < 0.10, 'prop hitFlash decays during altitude tactics step');

  // Finishing hit destroys oil rig and yields fireball + fuel + credit + XP rewards
  const rigKill = resolveHormuzPropHit(cor, {
    hitX: rig.x,
    hitY: rig.y,
    hitRadius: 18,
    dmg: 160,
    plane: 0
  });
  assert.equal(rigKill.hit, true);
  assert.equal(rigKill.destroyed, true);
  assert.equal(rigKill.kind, 'oilRig');
  assert.equal(rigKill.blastRadius, 235);
  assert.equal(rigKill.blastDmg, 175);
  assert.equal(rigKill.fuelReward, 28);
  assert.equal(rigKill.creditReward, 95);
  assert.equal(rigKill.xpReward, 55);
  assert.equal(rig.alive, false);

  // Already destroyed rig ignores further hits
  const rigAfterDead = resolveHormuzPropHit(cor, {
    hitX: rig.x,
    hitY: rig.y,
    hitRadius: 18,
    dmg: 50,
    plane: 0
  });
  assert.equal(rigAfterDead.hit, false);

  // Rim Radar hit at Angels 20 destroys radar and silences SAM locks from that site
  const radKill = resolveHormuzPropHit(cor, {
    hitX: radar.x,
    hitY: radar.y,
    hitRadius: 20,
    dmg: 200,
    plane: 1
  });
  assert.equal(radKill.hit, true);
  assert.equal(radKill.destroyed, true);
  assert.equal(radKill.kind, 'rimRadar');
  assert.equal(radKill.blastRadius, 115);
  assert.equal(radKill.blastDmg, 40);
  assert.equal(radKill.fuelReward, 0);
  assert.equal(radKill.creditReward, 65);
  assert.equal(radKill.xpReward, 48);
  assert.equal(radar.alive, false);

  // Flying right over destroyed radar at Angels 20 builds ZERO lock
  const t2 = createHormuzTacticsState();
  t2.samLockProgress = 0.5;
  const bullets = [];
  stepHormuzAltitudeTactics(t2, {
    corridor: cor,
    player: { x: radar.x, y: radar.y, plane: 1, superActive: false },
    dt: 0.1,
    enemyBullets: bullets
  });
  assert.equal(t2.lockedRadarId, null, 'destroyed rimRadar cannot acquire SAM lock');
  assert.ok(t2.samLockProgress < 0.5, 'lock decays cleanly once radar is silenced');
  assert.equal(bullets.length, 0);

  // resetCorridorProps brings both back online
  resetCorridorProps(cor);
  assert.equal(rig.alive, true);
  assert.equal(rig.hp, 260);
  assert.equal(radar.alive, true);
  assert.equal(radar.hp, 180);
});

test('checkHormuzBossMilestone enforces strict 1 -> 2 -> 3 -> 4 sequence and never skips an undefeated zone', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);

  // Even if player somehow races deep into Zone 3 past Z2/Z3 triggerY with Z2 kills,
  // Zone 1 boss MUST trigger first!
  const rush = checkHormuzBossMilestone({
    corridor: cor,
    player: { x: 0, y: cor.zoneBossGates[3].triggerY - 500 },
    zoneKills: { 1: 0, 2: 30, 3: 30 },
    bossSpawnedStages: {},
    bossDefeatedStages: {},
    hasActiveBoss: false
  });
  assert.deepEqual(rush, { stageLvl: 1, reason: 'gate' });

  // While Zone 1 boss is active (or spawned & undefeated), Zone 2 CANNOT trigger
  const whileZ1Active = checkHormuzBossMilestone({
    corridor: cor,
    player: { x: 0, y: cor.zoneBossGates[2].triggerY - 500 },
    zoneKills: { 2: 30 },
    bossSpawnedStages: { 1: true },
    bossDefeatedStages: {},
    hasActiveBoss: true
  });
  assert.equal(whileZ1Active, null);

  const whileZ1Undefeated = checkHormuzBossMilestone({
    corridor: cor,
    player: { x: 0, y: cor.zoneBossGates[2].triggerY - 500 },
    zoneKills: { 2: 30 },
    bossSpawnedStages: { 1: true },
    bossDefeatedStages: {},
    hasActiveBoss: false
  });
  assert.equal(whileZ1Undefeated, null, 'never skips ahead while earlier zone boss is undefeated');

  // After defeating Zone 1, Zone 2 triggers via kills even before reaching Zone 2 gate
  const z2Kills = checkHormuzBossMilestone({
    corridor: cor,
    player: { x: 0, y: cor.zoneBossGates[2].triggerY + 3000 },
    zoneKills: { 1: 12, 2: 16 },
    bossSpawnedStages: { 1: true },
    bossDefeatedStages: { 1: true },
    hasActiveBoss: false
  });
  assert.deepEqual(z2Kills, { stageLvl: 2, reason: 'kills' });

  // After defeating Zones 1 & 2, Zone 3 triggers at its gate
  const z3Gate = checkHormuzBossMilestone({
    corridor: cor,
    player: { x: 0, y: cor.zoneBossGates[3].triggerY },
    zoneKills: { 1: 12, 2: 16, 3: 4 },
    bossSpawnedStages: { 1: true, 2: true },
    bossDefeatedStages: { 1: true, 2: true },
    hasActiveBoss: false
  });
  assert.deepEqual(z3Gate, { stageLvl: 3, reason: 'gate' });

  // After defeating Zones 1, 2, 3, Zone 4 triggers in Breakout Basin
  const z4Gate = checkHormuzBossMilestone({
    corridor: cor,
    player: { x: 0, y: cor.zoneBossGates[4].triggerY - 50 },
    zoneKills: { 1: 12, 2: 16, 3: 20, 4: 0 },
    bossSpawnedStages: { 1: true, 2: true, 3: true },
    bossDefeatedStages: { 1: true, 2: true, 3: true },
    hasActiveBoss: false
  });
  assert.deepEqual(z4Gate, { stageLvl: 4, reason: 'gate' });

  // After all 4 bosses defeated, returns null
  const done = checkHormuzBossMilestone({
    corridor: cor,
    player: { x: 0, y: cor.zoneBossGates[4].triggerY - 500 },
    zoneKills: { 4: 50 },
    bossSpawnedStages: { 1: true, 2: true, 3: true, 4: true },
    bossDefeatedStages: { 1: true, 2: true, 3: true, 4: true },
    hasActiveBoss: false
  });
  assert.equal(done, null);
});

test('computeHormuzActiveBossHoldY returns holdY only for alive Zones 1-3 Hormuz bosses', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);

  assert.equal(computeHormuzActiveBossHoldY(cor, []), null);
  assert.equal(
    computeHormuzActiveBossHoldY(cor, [{ isHormuzBoss: true, hp: 500, bossStageLvl: 1 }]),
    cor.zoneBossGates[1].holdY
  );
  assert.equal(
    computeHormuzActiveBossHoldY(cor, [{ isHormuzBoss: true, hp: 500, bossStageLvl: 2 }]),
    cor.zoneBossGates[2].holdY
  );
  assert.equal(
    computeHormuzActiveBossHoldY(cor, [{ isHormuzBoss: true, hp: 500, bossStageLvl: 3 }]),
    cor.zoneBossGates[3].holdY
  );
  // Zone 4 Breakout Basin boss has holdY: null (free 360-degree dogfight)
  assert.equal(
    computeHormuzActiveBossHoldY(cor, [{ isHormuzBoss: true, hp: 500, bossStageLvl: 4 }]),
    null
  );
  // Dead boss releases holdY
  assert.equal(
    computeHormuzActiveBossHoldY(cor, [{ isHormuzBoss: true, hp: 0, bossStageLvl: 2 }]),
    null
  );
});

test('stepHormuzCanyonEnemyAI keeps Zones 1-3 air fighters inside gorge S-weaves and yields to 360 AI in Breakout Basin', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const startY = -18000; // Zone 2 Narrows
  const sp = sampleCorridorAt(cor, 0, startY);
  const player = { x: sp.cx, y: startY + 500, plane: 1 };
  const fighter = {
    id: 0.42,
    type: 'flanker',
    x: sp.leftX + 70,
    y: startY,
    plane: 1,
    isSurface: false,
    speed: 220,
    angle: Math.PI, // initially pointed straight at the left cliff!
    turnSign: 1
  };

  for (let i = 0; i < 120; i++) {
    const handled = stepHormuzCanyonEnemyAI(fighter, cor, player, 0.025);
    assert.equal(handled, true, 'handles Zones 1-3 air fighter');
    const nowSp = sampleCorridorAt(cor, fighter.x, fighter.y);
    assert.ok(
      fighter.x >= nowSp.leftX + 63 && fighter.x <= nowSp.rightX - 63,
      `frame ${i}: fighter stays bounded inside canyon walls (x=${fighter.x}, range=[${nowSp.leftX + 64}, ${nowSp.rightX - 64}])`
    );
  }
  assert.ok(fighter.y > startY + 300, 'fighter sweeps smoothly southward through the gorge');

  // Yields to normal 360-degree AI in Zone 4 Breakout Basin
  const yZ4 = -0.88 * (-cor.endY);
  const sp4 = sampleCorridorAt(cor, 0, yZ4);
  const basinFighter = { id: 0.7, type: 'berkut', x: sp4.cx, y: yZ4, plane: 1, isSurface: false, speed: 240, angle: 0 };
  assert.equal(
    stepHormuzCanyonEnemyAI(basinFighter, cor, { x: sp4.cx, y: yZ4 + 200, plane: 1 }, 0.016),
    false,
    'returns false in Zone 4 Breakout Basin'
  );

  // Yields for bosses and surface units
  assert.equal(
    stepHormuzCanyonEnemyAI({ type: 'boss', isHormuzBoss: true, x: sp.cx, y: startY, plane: 1 }, cor, player, 0.016),
    false
  );
  assert.equal(
    stepHormuzCanyonEnemyAI({ type: 'tarantul', isSurface: true, x: sp.cx, y: startY, plane: 0 }, cor, player, 0.016),
    false
  );
});
