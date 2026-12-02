import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EKRANOPLAN_BOSS_CONFIG,
  initEkranoplanBossState,
  getAliveEkranoplanSubsystems,
  resolveEkranoplanHit,
  damageEkranoplanCryoMine,
  stepEkranoplanBossBehavior,
  computeEkranoplanDeathPose
} from '../src/engine/ekranoplanBossSystem.js';
import {
  STAGE_BOSSES,
  SURFACE_BOSSES_OCEAN,
  LEVEL1_EPIC_BOSS_KEYS
} from '../src/data/bosses.js';

function makeBoss(variant, x = 360, y = 0) {
  const e = { x, y, angle: 0, plane: 0, hp: 7600, maxHp: 7600 };
  initEkranoplanBossState(e, variant);
  return e;
}

test('Level 1 boss scale escalates strictly across Zone 1 -> Zone 2 -> Zone 3 with Lun and Beriev Be-2500', () => {
  assert.equal(STAGE_BOSSES[3].key, 'lunEkranoplan');
  assert.equal(SURFACE_BOSSES_OCEAN[3].key, 'be2500Neptun');
  assert.equal(LEVEL1_EPIC_BOSS_KEYS.has('lunEkranoplan'), true);
  assert.equal(LEVEL1_EPIC_BOSS_KEYS.has('be2500Neptun'), true);

  assert.ok(STAGE_BOSSES[2].drawSize > STAGE_BOSSES[1].drawSize, 'Zone 2 Air Boss > Zone 1 Air Boss');
  assert.ok(STAGE_BOSSES[3].drawSize > STAGE_BOSSES[2].drawSize, 'Zone 3 Lun > Zone 2 Vlastitel');
  assert.ok(SURFACE_BOSSES_OCEAN[2].drawSize > SURFACE_BOSSES_OCEAN[1].drawSize, 'Zone 2 Zubr > Zone 1 Sokol');
  assert.ok(SURFACE_BOSSES_OCEAN[3].drawSize > STAGE_BOSSES[3].drawSize, 'Zone 3 Apex Be-2500 > Lun');
});

test('Project 903 Lun opens on Hard Deck, zoom-climbs to Angels 20, and transforms into Zmey Gorynych', () => {
  const lun = makeBoss('lun', 360, 0);
  assert.equal(lun.plane, 0, 'Lun opens on Hard Deck in WIG ground effect');
  assert.equal(lun.isDualPlaneBoss, true);
  assert.equal(getAliveEkranoplanSubsystems(lun).length, 3);

  // Trigger zoom-climb from Hard Deck (0) -> Angels 20 (1)
  lun.ekSys.planeStayTimer = 0.01;
  const player = { x: 0, y: 0, plane: 0, r: 14, invuln: 0 };
  let sawClimbStart = false;
  let sawClimbComplete = false;
  for (let i = 0; i < 120; i++) {
    const res = stepEkranoplanBossBehavior(lun, player, 1 / 60);
    if (res.planeShiftStart && res.planeShiftStart.toPlane === 1) sawClimbStart = true;
    if (res.planeShiftComplete && res.planeShiftComplete.toPlane === 1) sawClimbComplete = true;
  }
  assert.equal(sawClimbStart, true);
  assert.equal(sawClimbComplete, true);
  assert.equal(lun.plane, 1, 'Lun successfully climbs onto Angels 20');

  // Ricochet hull shots until all 3 subsystems drop -> Zmey Gorynych enrage
  const miss = resolveEkranoplanHit(lun, { hitX: lun.x + 220, hitY: lun.y + 220, hitRadius: 8, dmg: 300 });
  assert.equal(miss.ricochet, true);
  for (const s of [...getAliveEkranoplanSubsystems(lun)]) {
    resolveEkranoplanHit(lun, { hitX: s.wx, hitY: s.wy, dmg: 9999, explicitSubsystem: s });
  }
  assert.equal(lun.ekSys.enraged, true);

  // Phase 2 Zmey Gorynych fires Triple-Headed Dragon Flame Sweep
  lun.ekSys.dragonSweepTimer = 0.01;
  const sweepRes = stepEkranoplanBossBehavior(lun, player, 0.05);
  assert.equal(sweepRes.dragonSweepFired, true);
  assert.equal(sweepRes.shots.length, 12, '3 dragon heads x 4 flame projectiles per sweep');
});

test('Beriev Be-2500 opens at Angels 20, plunges to Hard Deck WIG, drops Cryo-Ice Mines, and charges Angels 20 Blizzard Dome', () => {
  const be = makeBoss('be2500', 400, 0);
  assert.equal(be.plane, 1, 'Be-2500 opens at Angels 20 as a colossal sky-fortress');
  assert.equal(getAliveEkranoplanSubsystems(be).length, 3);

  // Destroy all 3 subsystems -> Frost Empress enrage
  for (const s of [...getAliveEkranoplanSubsystems(be)]) {
    resolveEkranoplanHit(be, { hitX: s.wx, hitY: s.wy, dmg: 9999, explicitSubsystem: s });
  }
  assert.equal(be.ekSys.enraged, true);

  // Angels 20 Blizzard Dome is dodged by diving to Hard Deck!
  be.ekSys.blizzardTimer = 0.01;
  be.ekSys.planeStayTimer = 20;
  const hardDeckPlayer = { x: be.x + 120, y: be.y, plane: 0, r: 14, invuln: 0 };
  let sawWarn = false;
  let sawBlast = false;
  let hitHardDeck = false;
  for (let i = 0; i < 190; i++) {
    hardDeckPlayer.x = be.x + 120;
    hardDeckPlayer.y = be.y;
    const res = stepEkranoplanBossBehavior(be, hardDeckPlayer, 1 / 60);
    if (res.blizzardWarn) sawWarn = true;
    if (res.blizzardBlast) sawBlast = true;
    if (res.blizzardHitPlayer) hitHardDeck = true;
  }
  assert.equal(sawWarn, true);
  assert.equal(sawBlast, true);
  assert.equal(hitHardDeck, false, 'diving to Hard Deck dodges Angels 20 Blizzard Dome');

  // Plunge to Hard Deck -> spawns shootable Cryo-Ice Mines that chain-shatter into Be-2500 hull
  be.plane = 0;
  be.visualPlane = 0;
  be.ekSys.visualPlane = 0;
  be.ekSys.cryoMineTimer = 0.01;
  hardDeckPlayer.x = be.x + 500;
  hardDeckPlayer.y = be.y + 400;
  stepEkranoplanBossBehavior(be, hardDeckPlayer, 0.05);
  assert.ok(be.ekSys.cryoMines.length >= 1, 'drops Cryo-Ice Mines while surfing Hard Deck WIG');

  be.ekSys.cryoMines.length = 0;
  const m1 = { id: 1, x: be.x + 90, y: be.y, vx: 0, vy: 0, r: 23, hp: 48, maxHp: 48, life: 10, maxLife: 10, hitFlash: 0 };
  const m2 = { id: 2, x: be.x + 185, y: be.y, vx: 0, vy: 0, r: 23, hp: 48, maxHp: 48, life: 10, maxLife: 10, hitFlash: 0 };
  be.ekSys.cryoMines.push(m1, m2);
  const chain = damageEkranoplanCryoMine(be, m1, 60);
  assert.equal(chain.detonated, true);
  assert.equal(chain.blasts.length, 2);
  assert.equal(chain.totalHullDmg, EKRANOPLAN_BOSS_CONFIG.be2500.cryoMines.hullBlastDamage * 2);
});

test('computeEkranoplanDeathPose transitions cleanly through breakup, splash, and wreck_reveal', () => {
  for (const variant of ['lun', 'be2500']) {
    const dur = EKRANOPLAN_BOSS_CONFIG[variant].deathSequence.durationSec;
    const seq = { variant, startX: 400, startY: -200, startAngle: 0, duration: dur };
    assert.equal(computeEkranoplanDeathPose({ ...seq, elapsed: 1.0 }).phase, 'breakup');
    assert.equal(computeEkranoplanDeathPose({ ...seq, elapsed: 5.0 }).phase, 'splash');
    const end = computeEkranoplanDeathPose({ ...seq, elapsed: dur - 0.1 });
    assert.equal(end.phase, 'wreck_reveal');
    assert.equal(end.wreckAlpha, 1.0);
  }
});
