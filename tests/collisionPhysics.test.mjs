import test from 'node:test';
import assert from 'node:assert/strict';

import {
  COLLISION_PHYSICS_CFG,
  classifyEnemyCollisionWeight,
  stepCollisionKnockback,
  resolveAirframeContact,
  checkCorridorEnemyWallSlam
} from '../src/engine/collisionPhysics.js';

test('classifyEnemyCollisionWeight separates giant stage bosses, small bosses/elites, and light grunts', () => {
  assert.equal(classifyEnemyCollisionWeight({ type: 'boss', maxHp: 5000 }), 'giant_boss');
  assert.equal(classifyEnemyCollisionWeight({ type: 'ace', maxHp: 180 }), 'small_boss');
  assert.equal(classifyEnemyCollisionWeight({ type: 'berkut', maxHp: 220 }), 'small_boss');
  assert.equal(classifyEnemyCollisionWeight({ type: 'ekranoplan', maxHp: 340 }), 'small_boss');
  assert.equal(classifyEnemyCollisionWeight({ type: 'mig', isElite: true, maxHp: 150 }), 'small_boss');
  assert.equal(classifyEnemyCollisionWeight({ type: 'gunboat', maxHp: 300 }), 'small_boss');
  assert.equal(classifyEnemyCollisionWeight({ type: 'mig', maxHp: 90 }), 'light');
  assert.equal(classifyEnemyCollisionWeight({ type: 'drone', maxHp: 40 }), 'light');
});

test('giant stage bosses never bounce or displace the player so turret strafing remains unobstructed', () => {
  const player = { x: 100, y: 100, heading: -Math.PI * 0.5, plane: 1, bank: 0, superActive: false };
  const boss = { x: 110, y: 100, r: 95, plane: 1, type: 'boss', hp: 3000, maxHp: 3000 };

  const hit = resolveAirframeContact(player, boss);
  assert.equal(hit.collided, true);
  assert.equal(hit.weight, 'giant_boss');
  assert.equal(hit.bounce, false);
  assert.equal(hit.jetwash, true);
  assert.equal(hit.playerDamage, COLLISION_PHYSICS_CFG.giantBossContactDamage);
  assert.equal(hit.enemyDamage, 0);
  // Zero displacement and zero knockback velocity
  assert.equal(player.x, 100);
  assert.equal(player.y, 100);
  assert.equal(player._knockVx || 0, 0);
  assert.equal(boss._knockVx || 0, 0);
});

test('small boss head-on vs glancing wing-clip produces distinct deflection, hitstop, and damage', () => {
  // 1. Head-on: player flying straight north (-PI/2) directly into ace north of player
  const pHead = { x: 0, y: 20, heading: -Math.PI * 0.5, plane: 1, bank: 0, abActive: false };
  const aceHead = { x: 0, y: 0, r: 22, plane: 1, type: 'ace', hp: 200, maxHp: 200, fireTimer: 0.1 };
  const headHit = resolveAirframeContact(pHead, aceHead);

  assert.equal(headHit.collided, true);
  assert.equal(headHit.kind, 'head_on_bounce');
  assert.equal(headHit.isHeadOn, true);
  assert.equal(headHit.playerDamage, COLLISION_PHYSICS_CFG.smallBossHeadOnDamage);
  assert.equal(headHit.hitstopSec, COLLISION_PHYSICS_CFG.headOnHitstopSec);
  assert.ok(pHead._knockVy > 300, 'player should rebound southward after head-on');
  assert.ok(aceHead._knockVy < -150, 'ace should recoil northward');
  assert.ok(pHead.y - aceHead.y >= 22 + 16, 'overlapping hulls should separate immediately');

  // 2. Glancing side-swipe: player flying north, ace slightly to the right
  const pGlance = { x: -24, y: 0, heading: -Math.PI * 0.5, plane: 1, bank: 0, abActive: false };
  const aceGlance = { x: 0, y: 0, r: 22, plane: 1, type: 'berkut', hp: 260, maxHp: 260, fireTimer: 0.1 };
  const glanceHit = resolveAirframeContact(pGlance, aceGlance);

  assert.equal(glanceHit.collided, true);
  assert.equal(glanceHit.kind, 'glancing_bounce');
  assert.equal(glanceHit.isHeadOn, false);
  assert.equal(glanceHit.playerDamage, COLLISION_PHYSICS_CFG.smallBossGlanceDamage);
  assert.equal(glanceHit.hitstopSec, 0);
  assert.ok(pGlance._knockVx < -150, 'player should deflect left off starboard wing clip');
  assert.ok(pGlance._knockVy < -50, 'glancing slide should preserve forward tangent momentum');
  assert.notEqual(pGlance.bank, 0, 'wing clip should kick jet bank angle');
});

test('contact cooldown prevents multi-frame pinballing while still separating overlap', () => {
  const player = { x: 0, y: 10, heading: -Math.PI * 0.5, plane: 1, bank: 0, abActive: false };
  const ace = { x: 0, y: 0, r: 22, plane: 1, type: 'ace', hp: 200, maxHp: 200 };

  const first = resolveAirframeContact(player, ace);
  assert.equal(first.onCooldown, false);
  assert.ok(ace._contactCd > 0.3);

  // Move them back into overlap immediately next frame
  player.y = 12;
  const second = resolveAirframeContact(player, ace);
  assert.equal(second.collided, true);
  assert.equal(second.onCooldown, true);
  assert.equal(second.playerDamage, 0);
  assert.equal(second.enemyDamage, 0);
  assert.ok(player.y > 12, 'still separates overlap without triggering pinball damage');
});

test('Burner Shoulder-Check and Ramming Prow slam small bosses hard, stagger weapons, and arm Hormuz wall-slam', () => {
  const player = { x: -20, y: 0, heading: 0, plane: 0, bank: 0, abActive: true };
  const elite = { x: 0, y: 0, r: 22, plane: 0, type: 'tarantul', hp: 320, maxHp: 320, fireTimer: 0.05 };

  const checkHit = resolveAirframeContact(player, elite);
  assert.equal(checkHit.kind, 'burner_check');
  assert.equal(checkHit.playerDamage, COLLISION_PHYSICS_CFG.smallBossCheckSelfDamage);
  assert.equal(checkHit.enemyDamage, COLLISION_PHYSICS_CFG.smallBossCheckEnemyDamage);
  assert.ok(elite._knockVx > 400, 'Burner Shoulder-Check slams elite hard along impact normal');
  assert.ok(Math.abs(player._knockVx) < 180, 'player shrugs off most rebound during Burner Check');
  assert.ok(elite.fireTimer >= COLLISION_PHYSICS_CFG.smallBossStaggerSec, 'staggers elite weapon fire');
  assert.ok(elite._wallSlamArmedTimer > 0.5, 'arms elite for Hormuz canyon wall-slam bonus');

  // Ramming prow relic deals 240 with zero self-damage
  const p2 = { x: -20, y: 0, heading: 0, plane: 1, bank: 0, abActive: false };
  const e2 = { x: 0, y: 0, r: 22, plane: 1, type: 'ace', hp: 300, maxHp: 300 };
  const prowHit = resolveAirframeContact(p2, e2, { rammingProw: true });
  assert.equal(prowHit.kind, 'ramming_prow');
  assert.equal(prowHit.playerDamage, 0);
  assert.equal(prowHit.enemyDamage, 240);
});

test('light grunts get wake-shoved sideways while player stays mostly on course', () => {
  const player = { x: 0, y: 18, heading: -Math.PI * 0.5, plane: 1, bank: 0, abActive: false };
  const mig = { x: 0, y: 0, r: 16, plane: 1, type: 'mig', hp: 80, maxHp: 80 };

  const hit = resolveAirframeContact(player, mig);
  assert.equal(hit.weight, 'light');
  assert.equal(hit.kind, 'light_shove');
  assert.ok(Math.hypot(player._knockVx, player._knockVy) <= 105, 'player only feels a light jolt');
  assert.ok(Math.hypot(mig._knockVx, mig._knockVy) >= 350, 'grunt gets shoved hard out of the flight path');
});

test('stepCollisionKnockback decays impulse smoothly to zero and ticks cooldowns', () => {
  const ent = { x: 0, y: 0, _knockVx: 400, _knockVy: 0, _contactCd: 0.35, _wallSlamArmedTimer: 0.5 };
  let totalMoved = 0;
  for (let i = 0; i < 40; i++) {
    const step = stepCollisionKnockback(ent, 1 / 60, COLLISION_PHYSICS_CFG.playerKnockDamping);
    totalMoved += step.movedX;
  }
  assert.ok(totalMoved > 35 && totalMoved < 60, `expected damped displacement ~47px, got ${totalMoved}`);
  assert.equal(ent._knockVx, 0);
  assert.equal(ent._contactCd, 0);
  assert.equal(ent._wallSlamArmedTimer, 0);
});

test('checkCorridorEnemyWallSlam awards +180 bonus when a shoulder-checked Hard Deck enemy hits a canyon wall', () => {
  const fakeCorridor = { breakoutY: -40000 };
  const elite = {
    x: 900,
    y: -12000,
    plane: 0,
    type: 'tarantul',
    hp: 250,
    _knockVx: 480,
    _knockVy: 0,
    _wallSlamArmedTimer: 0.45
  };

  // Inside water -> no wall slam
  assert.equal(checkCorridorEnemyWallSlam(fakeCorridor, elite, () => true), null);

  // Shoved into canyon rock -> CANYON SLAM!
  const slam = checkCorridorEnemyWallSlam(fakeCorridor, elite, () => false);
  assert.ok(slam && slam.slammed);
  assert.equal(slam.damage, COLLISION_PHYSICS_CFG.wallSlamBonusDamage);
  assert.equal(elite._wallSlamArmedTimer, 0, 'wall slam triggers only once per shove');
  assert.ok(elite._knockVx < 0, 'rebounds enemy slightly back off canyon rock');

  // Angels 20 enemies do not wall-slam into Hard Deck canyon cliffs
  const airAce = { x: 900, y: -12000, plane: 1, type: 'ace', hp: 200, _wallSlamArmedTimer: 0.5 };
  assert.equal(checkCorridorEnemyWallSlam(fakeCorridor, airAce, () => false), null);
});

test('non-finite enemy or knockback values never poison player coordinates with NaN', () => {
  const player = { x: 750, y: -750, heading: -Math.PI * 0.5, plane: 1, bank: 0 };
  const corruptEnemy = { x: Number.NaN, y: -750, r: 22, plane: 1, type: 'ace', hp: 200, maxHp: 200 };

  const hit = resolveAirframeContact(player, corruptEnemy);
  assert.equal(hit.collided, false);
  assert.equal(player.x, 750);
  assert.equal(player.y, -750);

  player._knockVx = Number.NaN;
  player._knockVy = Number.POSITIVE_INFINITY;
  stepCollisionKnockback(player, 1 / 60);
  assert.equal(player.x, 750);
  assert.equal(player.y, -750);
  assert.equal(player._knockVx, 0);
  assert.equal(player._knockVy, 0);
});
