import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BEAR_BOSS_CONFIG,
  initBearBossState,
  syncBearTurretWorldPositions,
  getAliveBearTurrets,
  getTurretDamageStage,
  getBearHullDamageStage,
  getBearEnragedPulseScale,
  resolveBearHit,
  stepBearBossBehavior,
  computeBearDeathPose,
  computeEnrageTransformState
} from '../src/engine/bearBossSystem.js';

test('Tu-95 Bear initializes as a massive slow cruiser with 4 destructible turrets and armored hull', () => {
  const bear = { x: 1500, y: 0, angle: Math.PI * 0.5, type: 'boss', bossKey: 'bear' };
  const sys = initBearBossState(bear);
  assert.equal(bear.drawSize, 356);
  assert.equal(bear.plane, 1);
  assert.equal(bear.speed, 42);
  assert.equal(sys.turrets.length, 4);
  assert.deepEqual(sys.turrets.map((t) => t.id), ['tail', 'dorsal', 'port_waist', 'starboard_waist']);
  assert.equal(sys.hullProtected, true);
  assert.equal(sys.enraged, false);
});

test('Bear main hull ricochets with 0 damage while any turret lives, then enters MAMA BEAR mode when all 4 fall', () => {
  const bear = { x: 1500, y: 0, angle: 0, type: 'boss', bossKey: 'bear' };
  initBearBossState(bear);
  syncBearTurretWorldPositions(bear);

  // Shooting the front nose/fuselage away from turrets must ricochet with 0 damage
  const noseHit = resolveBearHit(bear, { hitX: bear.x + 85, hitY: bear.y, hitRadius: 12, dmg: 120 });
  assert.equal(noseHit.ricochet, true);
  assert.equal(noseHit.appliedDmg, 0);

  // Damage tail turret past 60% -> visually damaged stage
  const tail = bear.bearSys.turrets[0];
  assert.equal(getTurretDamageStage(tail), 'intact');
  const chip = resolveBearHit(bear, { hitX: tail.wx, hitY: tail.wy, hitRadius: 12, dmg: Math.ceil(tail.maxHp * 0.52) });
  assert.equal(chip.target, 'turret');
  assert.equal(chip.ricochet, false);
  assert.equal(getTurretDamageStage(tail), 'damaged');

  // Destroy all 4 turrets one by one
  let lastRes = null;
  for (const t of bear.bearSys.turrets) {
    lastRes = resolveBearHit(bear, { hitX: t.wx, hitY: t.wy, hitRadius: 15, dmg: 999 });
    assert.equal(getTurretDamageStage(t), 'destroyed');
  }
  assert.equal(getAliveBearTurrets(bear).length, 0);
  assert.equal(lastRes.allTurretsDown, true);
  assert.equal(bear.bearSys.enraged, true);
  assert.equal(bear.bearSys.hullProtected, false);

  // Now main hull takes full damage and advances progressive battle-damage stages
  const hullHit = resolveBearHit(bear, { hitX: bear.x + 60, hitY: bear.y, hitRadius: 12, dmg: 1400 });
  assert.equal(hullHit.ricochet, false);
  assert.equal(hullHit.target, 'hull');
  assert.equal(hullHit.appliedDmg, 1400);
  bear.hp -= hullHit.appliedDmg;
  assert.ok(getBearHullDamageStage(bear) >= 2);
});

test('Phase 1 Bear cruises slowly and fires turrets; Phase 2 MAMA BEAR chases tail-first, pulses with rage, fires zero shots, and catches close player', () => {
  const bear = { x: 1500, y: 0, angle: Math.PI * 0.5, type: 'boss', bossKey: 'bear' };
  initBearBossState(bear);
  const player = { x: 1500, y: -220, plane: 1, superActive: false, invuln: 0 };

  // Non-enraged scale is strictly 1.0
  assert.equal(getBearEnragedPulseScale(1.23, false), 1.0);

  // Force turret timer ready in Phase 1
  bear.bearSys.turrets[1].fireTimer = 0.01;
  const step1 = stepBearBossBehavior(bear, player, 0.1);
  assert.ok(step1.firedShots.length > 0, 'Phase 1 dorsal turret should fire at Angels 20 player');
  assert.equal(step1.caughtPlayer, false);

  // Trigger MAMA BEAR enraged mode chasing a player directly South (+Y)
  bear.bearSys.enraged = true;
  bear.bearSys.hullProtected = false;
  bear.bearSys.grabCd = 0;
  bear.bearSys.chaseAngle = Math.PI * 0.5;
  const startY = bear.y;
  player.x = bear.x;
  player.y = bear.y + 300;
  const stepChase = stepBearBossBehavior(bear, player, 0.1);
  assert.equal(stepChase.firedShots.length, 0, 'MAMA BEAR must fire zero projectiles');
  assert.ok(bear.y > startY + 20, 'MAMA BEAR must move South toward the player');
  // Facing angle is opposite chaseAngle (+PI/2 -> -PI/2) so tail leads and Mama Bear face points upright toward player
  assert.ok(Math.abs(bear.angle - (-Math.PI * 0.5)) < 0.05, `Expected tail-first angle ~-PI/2, got ${bear.angle}`);

  // Rage pulse visibly grows and shrinks on strong BGM beats while enraged
  const sPeak = getBearEnragedPulseScale((Math.PI * 0.5) / 9.5, true);
  const sTrough = getBearEnragedPulseScale((Math.PI * 1.5) / 9.5, true);
  assert.ok(sPeak > 1.09 && sTrough < 0.91, `Expected noticeable rage pulse, got peak=${sPeak}, trough=${sTrough}`);
  const beatOff = getBearEnragedPulseScale(0, true, 0);
  const beatPeak = getBearEnragedPulseScale(0, true, 1.0);
  assert.ok(beatOff <= 0.92 && beatPeak >= 1.22, `Expected strong on-beat pulse (0.91..1.24), got off=${beatOff}, peak=${beatPeak}`);

  // Close in to verify Flat Spin catch
  player.x = bear.x;
  player.y = bear.y + 30;
  const step2 = stepBearBossBehavior(bear, player, 0.05);
  assert.equal(step2.firedShots.length, 0, 'MAMA BEAR must fire zero projectiles');
  assert.equal(step2.caughtPlayer, true, 'MAMA BEAR should trigger Flat Spin catch when closing on player');
});

test('11-second Bear death sequence progresses smoothly from breakup -> spiral -> splash -> ditched_reveal', () => {
  const seq = { elapsed: 0, duration: BEAR_BOSS_CONFIG.deathSequence.durationSec, startX: 1200, startY: -800, startAngle: 0.4 };
  const pBreakup = computeBearDeathPose({ ...seq, elapsed: 1.0 });
  const pSpiralMid = computeBearDeathPose({ ...seq, elapsed: 5.5 });
  const pSplash = computeBearDeathPose({ ...seq, elapsed: 8.8 });
  const pReveal = computeBearDeathPose({ ...seq, elapsed: 10.6 });

  assert.equal(pBreakup.phase, 'breakup');
  assert.equal(pBreakup.scale, 1.0);
  assert.equal(pSpiralMid.phase, 'spiral');
  assert.ok(pSpiralMid.scale < 0.8 && pSpiralMid.scale > 0.36);
  assert.equal(pSplash.phase, 'splash');
  assert.ok(pSplash.splashProgress > 0 && pSplash.splashProgress < 1);
  assert.equal(pReveal.phase, 'ditched_reveal');
  assert.ok(pReveal.revealAlpha > 0.8);
});

test('Ditched bear is ~40% smaller, turrets/enraged speed are boosted, and enrage transform flashes acceleratively into enraged lock-in', () => {
  assert.equal(BEAR_BOSS_CONFIG.ditchedLandmark.drawSize, 148);
  assert.ok(BEAR_BOSS_CONFIG.enragedSpeed >= 410);
  assert.ok(BEAR_BOSS_CONFIG.turrets.every((t) => t.maxHp >= 560));

  let toggles = 0;
  let prev = computeEnrageTransformState(0, 1.15).showEnraged;
  for (let ms = 20; ms <= 1150; ms += 20) {
    const cur = computeEnrageTransformState(ms / 1000, 1.15);
    if (cur.showEnraged !== prev) { toggles++; prev = cur.showEnraged; }
  }
  const finalState = computeEnrageTransformState(1.12, 1.15);
  assert.ok(toggles >= 6, `Expected multiple accelerating sprite flashes, got ${toggles}`);
  assert.equal(finalState.showEnraged, true);
  assert.equal(finalState.locked, true);
});

