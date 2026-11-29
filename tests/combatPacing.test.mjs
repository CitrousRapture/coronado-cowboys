import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SPAWN_DIRECTOR_CONFIG,
  createSpawnDirectorState,
  recordDirectorKill,
  tickSpawnDirector,
  computeArcadeSpawnPlan
} from '../src/engine/spawnDirector.js';
import {
  ENEMY_FIRE_CONFIG,
  getEffectiveEnemyFireCooldown,
  pushEnemyBullet,
  fireEnemyWeapon
} from '../src/engine/enemyFireSystem.js';

test('SpawnDirector holds steady until 7s tick interval elapses', () => {
  const dir = createSpawnDirectorState();
  const r1 = tickSpawnDirector(dir, 3.5, 0.95);
  assert.equal(r1.ticked, false);
  assert.equal(dir.rateMult, 1.0);
  const r2 = tickSpawnDirector(dir, 3.4, 0.10);
  assert.equal(r2.ticked, false);
  assert.equal(dir.rateMult, 1.0);
});

test('SpawnDirector ramps up above 70% HP, stronger with fast kills, and respects ceiling', () => {
  const calmDir = createSpawnDirectorState();
  const resCalm = tickSpawnDirector(calmDir, SPAWN_DIRECTOR_CONFIG.tickIntervalSec, 0.85);
  assert.equal(resCalm.ticked, true);
  assert.equal(resCalm.band, 'up');
  assert.ok(calmDir.rateMult > 1.0);

  const fastDir = createSpawnDirectorState();
  for (let i = 0; i < 6; i++) recordDirectorKill(fastDir, 1);
  const resFast = tickSpawnDirector(fastDir, SPAWN_DIRECTOR_CONFIG.tickIntervalSec, 0.85);
  assert.equal(resFast.band, 'up');
  assert.ok(fastDir.rateMult > calmDir.rateMult, 'Higher kill tempo should step spawn rate up slightly faster');
  assert.equal(fastDir.killsInWindow, 0, 'Kill window should reset after evaluation tick');

  // Verify upper clamp
  for (let i = 0; i < 20; i++) {
    recordDirectorKill(fastDir, 5);
    tickSpawnDirector(fastDir, SPAWN_DIRECTOR_CONFIG.tickIntervalSec, 1.0);
  }
  assert.equal(fastDir.rateMult, SPAWN_DIRECTOR_CONFIG.maxRateMult);
});

test('SpawnDirector holds steady between 33% and 70% HP inclusive', () => {
  const dir = createSpawnDirectorState();
  dir.rateMult = 1.15;
  for (const hp of [0.33, 0.50, 0.70]) {
    const res = tickSpawnDirector(dir, SPAWN_DIRECTOR_CONFIG.tickIntervalSec, hp);
    assert.equal(res.ticked, true);
    assert.equal(res.band, 'hold');
    assert.equal(res.delta, 0);
    assert.equal(dir.rateMult, 1.15);
  }
});

test('SpawnDirector drops spawn rate sharply below 33% HP and floors cleanly', () => {
  const dir = createSpawnDirectorState();
  const res = tickSpawnDirector(dir, SPAWN_DIRECTOR_CONFIG.tickIntervalSec, 0.28);
  assert.equal(res.ticked, true);
  assert.equal(res.band, 'down');
  assert.ok(res.delta <= -0.20, `Expected sharp downward drop, got ${res.delta}`);
  assert.ok(dir.rateMult < 0.85);

  for (let i = 0; i < 10; i++) {
    tickSpawnDirector(dir, SPAWN_DIRECTOR_CONFIG.tickIntervalSec, 0.15);
  }
  assert.equal(dir.rateMult, SPAWN_DIRECTOR_CONFIG.minRateMult);
});

test('computeArcadeSpawnPlan translates SpawnDirector rateMult into interval, cap, and pack relief', () => {
  const basePlan = computeArcadeSpawnPlan({
    isL1Z1: false,
    threat: { lvl: 2, spawnMult: 1.2, deepFactor: 0 },
    playerLevel: 5,
    stateTime: 120,
    director: { rateMult: 1.0 },
    rng: () => 0.1
  });
  const hotPlan = computeArcadeSpawnPlan({
    isL1Z1: false,
    threat: { lvl: 2, spawnMult: 1.2, deepFactor: 0 },
    playerLevel: 5,
    stateTime: 120,
    director: { rateMult: 1.4 },
    rng: () => 0.1
  });
  const reliefPlan = computeArcadeSpawnPlan({
    isL1Z1: false,
    threat: { lvl: 2, spawnMult: 1.2, deepFactor: 0 },
    playerLevel: 5,
    stateTime: 120,
    director: { rateMult: 0.5 },
    rng: () => 0.1
  });

  assert.ok(hotPlan.nextInterval < basePlan.nextInterval, 'Higher rateMult should shorten spawn interval');
  assert.ok(reliefPlan.nextInterval > basePlan.nextInterval * 1.5, 'Low-HP relief should noticeably slow spawns');
  assert.ok(reliefPlan.maxCap < basePlan.maxCap, 'Low-HP relief should ease active enemy cap');
  assert.ok(reliefPlan.pack < basePlan.pack, 'Low-HP relief should slim down formation packs');
});

test('EnemyFireSystem enforces non-boss soft cap, global bullet cap, and calmer cooldowns', () => {
  const bullets = [];
  for (let i = 0; i < ENEMY_FIRE_CONFIG.nonBossSoftCap + 10; i++) {
    pushEnemyBullet(bullets, { x: 0, y: 0, vx: 100, vy: 0, plane: 1, r: 5, color: '#f43f5e', life: 4.0 }, false);
  }
  assert.equal(bullets.length, ENEMY_FIRE_CONFIG.nonBossSoftCap, 'Regular enemies must stop at nonBossSoftCap');
  assert.ok(bullets[0].life < 4.0, 'Bullet lifetime should be trimmed by bulletLifeMult');

  // Bosses can still fire above nonBossSoftCap up to maxEnemyBullets
  for (let i = 0; i < 60; i++) {
    pushEnemyBullet(bullets, { x: 0, y: 0, vx: 100, vy: 0, plane: 1, r: 6, color: '#facc15', life: 4.5 }, true);
  }
  assert.equal(bullets.length, ENEMY_FIRE_CONFIG.maxEnemyBullets, 'Boss bullets must stop at global maxEnemyBullets');

  const migCd = getEffectiveEnemyFireCooldown({ type: 'mig', fireRate: 1.0 });
  const bossCd = getEffectiveEnemyFireCooldown({ type: 'boss', fireRate: 1.0 });
  assert.ok(migCd > 1.15, 'Non-boss cooldown should be calmer than 1.0');
  assert.ok(bossCd > 1.05 && bossCd < migCd, 'Boss cooldown should be gently calmer than 1.0');
});

test('fireEnemyWeapon fires cleanly for both regular enemies and bosses', () => {
  const state = { enemyBullets: [], kills: 30 };
  const player = { x: 0, y: 0, plane: 1 };
  const threat = { lvl: 2 };

  const berkut = { type: 'berkut', x: 200, y: 0, plane: 1, fireRate: 1.2, fireTimer: 0 };
  const countBerkut = fireEnemyWeapon({ enemy: berkut, player, state, dx: -200, dy: 0, dist: 200, threat });
  assert.equal(countBerkut, 2, 'Berkut salvo trimmed to crisp 2-shot spread');
  assert.ok(berkut.fireTimer > 1.2);

  const kosmos = { type: 'boss', bossKey: 'kosmos', bossPhase: 2, x: 300, y: 0, plane: 1, fireRate: 0.9, fireTimer: 0, spinAngle: 0, phaseTimer: 1.0 };
  const countKosmos = fireEnemyWeapon({ enemy: kosmos, player, state, dx: -300, dy: 0, dist: 300, threat });
  assert.ok(countKosmos >= 8 && countKosmos <= 11, `Expected scaled Kosmos Phase 2 spokes (~10), got ${countKosmos}`);
  assert.ok(kosmos.fireTimer > 0.9);
});
