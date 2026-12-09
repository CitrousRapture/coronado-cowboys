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

test('computeArcadeSpawnPlan enforces tactical non-swarm formation caps while honoring low-HP relief', () => {
  const parkedZ4 = computeArcadeSpawnPlan({
    isLevel1: false,
    isL1Z1: false,
    threat: { lvl: 4, spawnMult: 1.4, deepFactor: 0 },
    playerLevel: 8,
    stateTime: 240,
    director: { rateMult: 1.0 },
    rng: () => 0.4
  });
  const l1Z1 = computeArcadeSpawnPlan({
    isLevel1: true,
    isL1Z1: true,
    threat: { lvl: 1, spawnMult: 1.0, deepFactor: 0 },
    playerLevel: 3,
    stateTime: 90,
    director: { rateMult: 1.0 },
    rng: () => 0.4
  });
  const l1Z4 = computeArcadeSpawnPlan({
    isLevel1: true,
    isL1Z1: false,
    threat: { lvl: 4, spawnMult: 1.4, deepFactor: 0 },
    playerLevel: 8,
    stateTime: 240,
    director: { rateMult: 1.0 },
    rng: () => 0.4
  });
  const l1Z4Relief = computeArcadeSpawnPlan({
    isLevel1: true,
    isL1Z1: false,
    threat: { lvl: 4, spawnMult: 1.4, deepFactor: 0 },
    playerLevel: 8,
    stateTime: 240,
    director: { rateMult: 0.5 },
    rng: () => 0.4
  });

  assert.ok(l1Z1.maxCap >= 8 && l1Z1.maxCap <= 16, `Expected tactical Level 1 Zone 1 formation cap (8-16), got ${l1Z1.maxCap}`);
  assert.ok(l1Z4.maxCap > l1Z1.maxCap && l1Z4.maxCap <= 26, `Expected escalating tactical Zone 4 cap, got ${l1Z4.maxCap}`);
  assert.ok(l1Z4.pack >= 3 && l1Z4.pack <= 4 && parkedZ4.pack >= 3, 'Zone 4 should spawn tight 3-4 ship tactical formations');
  assert.ok(l1Z4Relief.pack < l1Z4.pack, 'Low-HP relief should slim down tactical formation packs');
});

test('fireEnemyWeapon gives all 8 unique Level 1 enemies escalating signature attack styles plus boss patterns', () => {
  const player = { x: 0, y: 0, plane: 0, heading: Math.PI / 2 };
  const threat = { lvl: 3 };

  const expectedCounts = [
    ['mig28', 1, 1],
    ['frigate', 0, 1],
    ['flanker', 1, 2],
    ['hind', 0, 3],
    ['foxhound', 1, 3],
    ['ekranoplan', 0, 4],
    ['berkut', 1, 5],
    ['ka50', 0, 6]
  ];

  const firedBulletsByType = {};
  for (const [type, plane, expected] of expectedCounts) {
    const state = { enemyBullets: [], kills: 30 };
    const enemy = { type, x: 240, y: 0, plane, fireRate: 1.2, fireTimer: 0 };
    const count = fireEnemyWeapon({ enemy, player, state, dx: -240, dy: 0, dist: 240, threat });
    assert.equal(count, expected, `Expected ${type} to fire ${expected} projectiles, got ${count}`);
    assert.ok(enemy.fireTimer > 1.2, `Expected calmer cooldown for ${type}`);
    firedBulletsByType[type] = state.enemyBullets;
  }

  // Signature behavior checks across tiers:
  // Flanker fires 1 direct + 1 leading shot (distinct velocities/angles)
  const [fDirect, fLead] = firedBulletsByType.flanker;
  assert.notEqual(Math.atan2(fDirect.vy, fDirect.vx), Math.atan2(fLead.vy, fLead.vx), 'Flanker lead shot should diverge from direct shot');
  // Foxhound center sniper dart is faster than wing darts
  const foxSpeeds = firedBulletsByType.foxhound.map((b) => Math.hypot(b.vx, b.vy));
  assert.ok(foxSpeeds[0] > foxSpeeds[1] + 40, 'Foxhound center sniper dart should be faster than wing darts');
  // Berkut cross-plane X-slash hits both Angels 20 (plane 1) and player plane (plane 0)
  const berkutPlanes = new Set(firedBulletsByType.berkut.map((b) => b.plane));
  assert.equal(berkutPlanes.size, 2, 'Berkut should threaten both altitude planes');
  // Ka-50 turret burst covers Hard Deck (plane 0) + targets player plane (plane 1 when player is high)
  const stateKa = { enemyBullets: [], kills: 30 };
  const ka50 = { type: 'ka50', x: 240, y: 0, plane: 0, fireRate: 1.2, fireTimer: 0 };
  fireEnemyWeapon({ enemy: ka50, player: { x: 0, y: 0, plane: 1, heading: 0 }, state: stateKa, dx: -240, dy: 0, dist: 240, threat });
  assert.equal(new Set(stateKa.enemyBullets.map((b) => b.plane)).size, 2, 'Ka-50 dual-plane burst should threaten both planes when player is high');

  // Boss check remains intact
  const bossState = { enemyBullets: [], kills: 30 };
  const kosmos = { type: 'boss', bossKey: 'kosmos', bossPhase: 2, x: 300, y: 0, plane: 1, fireRate: 0.9, fireTimer: 0, spinAngle: 0, phaseTimer: 1.0 };
  const countKosmos = fireEnemyWeapon({ enemy: kosmos, player: { x: 0, y: 0, plane: 1 }, state: bossState, dx: -300, dy: 0, dist: 300, threat });
  assert.ok(countKosmos >= 8 && countKosmos <= 11, `Expected scaled Kosmos Phase 2 spokes (~10), got ${countKosmos}`);
  assert.ok(kosmos.fireTimer > 0.9);
});
