import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VLASTITEL_BOSS_CONFIG,
  initVlastitelBossState,
  getAliveVlastitelSubsystems,
  resolveVlastitelHit,
  damageVlastitelGasMine,
  stepVlastitelBossBehavior,
  computeVlastitelDeathPose
} from '../src/engine/vlastitelBossSystem.js';
import { selectZoneBossToSpawn } from '../src/engine/bossBounds.js';
import {
  LEVEL1_EPIC_BOSS_KEYS,
  STAGE_BOSSES,
  STAGE_BOSSES_HORMUZ,
  SURFACE_BOSSES_OCEAN
} from '../src/data/bosses.js';

function makeVlastitel(x = 320, y = 0) {
  const e = { x, y, angle: 0, plane: 1, hp: 5600, maxHp: 5600 };
  initVlastitelBossState(e);
  return e;
}

test('initVlastitelBossState configures 300m Angels 20 Atomic Dirigible with 3 destructible subsystems', () => {
  const v = makeVlastitel();
  assert.equal(v.plane, 1);
  assert.equal(v.isMultiPartVlastitel, true);
  assert.equal(v.drawSize, VLASTITEL_BOSS_CONFIG.drawSize);
  assert.equal(getAliveVlastitelSubsystems(v).length, 3);
  assert.equal(v.vlastitelSys.hullProtected, true);
  assert.equal(v.vlastitelSys.enraged, false);
});

test('resolveVlastitelHit ricochets envelope shots until all 3 subsystems fall and triggers Cherenkov Meltdown', () => {
  const v = makeVlastitel(0, 0);
  // Far off-subsystem hit on envelope ricochets
  const hullRes = resolveVlastitelHit(v, { hitX: 0, hitY: 95, hitRadius: 8, dmg: 300 });
  assert.equal(hullRes.ricochet, true);
  assert.equal(hullRes.appliedDmg, 0);

  let lastRes = null;
  for (const s of [...getAliveVlastitelSubsystems(v)]) {
    lastRes = resolveVlastitelHit(v, { hitX: s.wx, hitY: s.wy, hitRadius: 20, dmg: 9999, explicitSubsystem: s });
    assert.equal(lastRes.destroyedNow, true);
  }
  assert.equal(lastRes.allSubsystemsDown, true);
  assert.equal(v.vlastitelSys.enraged, true);
  assert.equal(v.vlastitelSys.hullProtected, false);
  assert.equal(v.vlastitelSys.phase, 'meltdown');

  // Phase 2 exposed nuclear hull takes full damage
  const p2Hit = resolveVlastitelHit(v, { hitX: 0, hitY: 0, hitRadius: 16, dmg: 450 });
  assert.equal(p2Hit.ricochet, false);
  assert.equal(p2Hit.target, 'hull');
  assert.equal(p2Hit.appliedDmg, 450);
});

test('Phase 1 hangar bay scrambles Foxbat escorts capped by maxActiveEscorts', () => {
  const v = makeVlastitel(360, 0);
  const player = { x: 0, y: 0, plane: 1, r: 14, invuln: 0 };
  v.vlastitelSys.hangarTimer = 0.05;

  const out = stepVlastitelBossBehavior(v, player, 0.1, { activeEscortCount: 0 });
  assert.equal(out.launchEscorts.length, 2, 'launches a pair of Foxbat escorts when hangar is intact');

  v.vlastitelSys.hangarTimer = 0.05;
  const capped = stepVlastitelBossBehavior(v, player, 0.1, { activeEscortCount: VLASTITEL_BOSS_CONFIG.maxActiveEscorts });
  assert.equal(capped.launchEscorts.length, 0, 'respects active escort cap');
});

test('Phase 2 Gas Mines chain-detonate into Vlastitel hull and Cherenkov Shockwave Dome is dodged by diving to Hard Deck', () => {
  const v = makeVlastitel(300, 0);
  for (const s of [...getAliveVlastitelSubsystems(v)]) {
    resolveVlastitelHit(v, { hitX: s.wx, hitY: s.wy, dmg: 9999, explicitSubsystem: s });
  }

  // Place two neighboring gas mines right beside Vlastitel and shoot one
  const m1 = { id: 1, x: 300, y: 80, vx: 0, vy: 0, r: 22, hp: 45, maxHp: 45, life: 10, maxLife: 10, hitFlash: 0 };
  const m2 = { id: 2, x: 300, y: 170, vx: 0, vy: 0, r: 22, hp: 45, maxHp: 45, life: 10, maxLife: 10, hitFlash: 0 };
  v.vlastitelSys.gasMines.push(m1, m2);

  const chain = damageVlastitelGasMine(v, m1, 60);
  assert.equal(chain.detonated, true);
  assert.equal(chain.blasts.length, 2, 'shooting one mine chain-detonates neighboring mine');
  assert.equal(chain.totalHullDmg, VLASTITEL_BOSS_CONFIG.gasMines.hullBlastDamage * 2, 'both blasts damage Vlastitel hull');
  assert.equal(v.vlastitelSys.gasMines.length, 0);

  // Trigger Cherenkov Shockwave Dome with player on Hard Deck (plane 0) -> dodges cleanly!
  v.vlastitelSys.shockwaveTimer = 0.01;
  const hardDeckPlayer = { x: 200, y: 0, plane: 0, r: 14, invuln: 0 };
  let sawWarn = false;
  let sawBlast = false;
  let hitHardDeck = false;
  for (let i = 0; i < 190; i++) {
    const res = stepVlastitelBossBehavior(v, hardDeckPlayer, 1 / 60);
    if (res.shockwaveWarn) sawWarn = true;
    if (res.shockwaveBlast) sawBlast = true;
    if (res.shockwaveHitPlayer) hitHardDeck = true;
  }
  assert.equal(sawWarn, true, 'telegraphs Geiger shockwave warning');
  assert.equal(sawBlast, true, 'detonates Cherenkov shockwave dome');
  assert.equal(hitHardDeck, false, 'diving to Hard Deck dodges cleanly underneath the Angels 20 dome');

  // Trigger again with player staying at Angels 20 inside blast radius -> gets struck!
  v.vlastitelSys.shockwave = null;
  v.vlastitelSys.shockwaveTimer = 0.01;
  const angelsPlayer = { x: v.x + 120, y: v.y, plane: 1, r: 14, invuln: 0 };
  let hitAngels = false;
  for (let i = 0; i < 190; i++) {
    angelsPlayer.x = v.x + 120;
    angelsPlayer.y = v.y;
    const res = stepVlastitelBossBehavior(v, angelsPlayer, 1 / 60);
    if (res.shockwaveHitPlayer) hitAngels = true;
  }
  assert.equal(hitAngels, true, 'staying at Angels 20 inside the dome gets hit by the Cherenkov blast');
});

test('computeVlastitelDeathPose transitions cleanly through breakup, plunge, splash, and wreck_reveal', () => {
  const seq = { startX: 400, startY: -200, startAngle: 0, duration: VLASTITEL_BOSS_CONFIG.deathSequence.durationSec };
  assert.equal(computeVlastitelDeathPose({ ...seq, elapsed: 1.0 }).phase, 'breakup');
  assert.equal(computeVlastitelDeathPose({ ...seq, elapsed: 5.0 }).phase, 'plunge');
  assert.equal(computeVlastitelDeathPose({ ...seq, elapsed: 8.8 }).phase, 'splash');
  const end = computeVlastitelDeathPose({ ...seq, elapsed: 10.4 });
  assert.equal(end.phase, 'wreck_reveal');
  assert.equal(end.wreckAlpha, 1.0);
});

test('Vlastitel is placed in Level 1 Zone 2 (Angels 20) and spawns strictly before Moskva', () => {
  assert.equal(STAGE_BOSSES[2].key, 'vlastitel');
  assert.ok(STAGE_BOSSES[2].title.startsWith('ZONE 2 AIR BOSS'), 'title identifies Level 1 Zone 2 Air Boss');
  assert.notEqual(STAGE_BOSSES_HORMUZ[2].key, 'vlastitel', 'Level 2 Hormuz uses its own separate boss table');
  assert.equal(LEVEL1_EPIC_BOSS_KEYS.has('vlastitel'), true);
  assert.equal(LEVEL1_EPIC_BOSS_KEYS.has('sokolHydrofoil'), true);

  const z2AirKills = STAGE_BOSSES[2].killsNeeded;
  const z2SurfKills = SURFACE_BOSSES_OCEAN[2].killsNeeded;

  // At Zone 2 air boss threshold (after Zone 1 cleared): Vlastitel spawns first
  const firstSpawn = selectZoneBossToSpawn({
    zLvl: 2,
    kills: 200,
    zoneKills: { 1: 100, 2: z2AirKills },
    altitudeUnlocked: true,
    hasActiveBoss: false,
    bossSpawnedStages: { 1: true },
    bossDefeatedStages: { 1: true },
    surfaceBossSpawnedStages: { 1: true },
    surfaceBossDefeatedStages: { 1: true },
    z1AirKillsNeeded: STAGE_BOSSES[1].killsNeeded,
    airKillsNeeded: z2AirKills,
    surfaceKillsNeeded: z2SurfKills
  });
  assert.deepEqual(firstSpawn, { kind: 'air', stageLvl: 2 });

  // While Vlastitel is still active (even past Moskva kill count), Moskva MUST NOT spawn on top of it
  const blockedWhileActive = selectZoneBossToSpawn({
    zLvl: 2,
    kills: 240,
    zoneKills: { 1: 100, 2: z2SurfKills + 20 },
    altitudeUnlocked: true,
    hasActiveBoss: true,
    bossSpawnedStages: { 1: true, 2: true },
    bossDefeatedStages: { 1: true },
    surfaceBossSpawnedStages: { 1: true },
    surfaceBossDefeatedStages: { 1: true },
    z1AirKillsNeeded: STAGE_BOSSES[1].killsNeeded,
    airKillsNeeded: z2AirKills,
    surfaceKillsNeeded: z2SurfKills
  });
  assert.equal(blockedWhileActive, null);

  // Even if no boss is currently active, Moskva stays gated until Vlastitel is actually defeated
  const blockedBeforeDefeat = selectZoneBossToSpawn({
    zLvl: 2,
    kills: 240,
    zoneKills: { 1: 100, 2: z2SurfKills + 20 },
    altitudeUnlocked: true,
    hasActiveBoss: false,
    bossSpawnedStages: { 1: true, 2: true },
    bossDefeatedStages: { 1: true },
    surfaceBossSpawnedStages: { 1: true },
    surfaceBossDefeatedStages: { 1: true },
    z1AirKillsNeeded: STAGE_BOSSES[1].killsNeeded,
    airKillsNeeded: z2AirKills,
    surfaceKillsNeeded: z2SurfKills
  });
  assert.equal(blockedBeforeDefeat, null);

  // Once Vlastitel is defeated, Moskva spawns cleanly on Hard Deck
  const secondSpawn = selectZoneBossToSpawn({
    zLvl: 2,
    kills: 240,
    zoneKills: { 1: 100, 2: z2SurfKills },
    altitudeUnlocked: true,
    hasActiveBoss: false,
    bossSpawnedStages: { 1: true, 2: true },
    bossDefeatedStages: { 1: true, 2: true },
    surfaceBossSpawnedStages: { 1: true },
    surfaceBossDefeatedStages: { 1: true },
    z1AirKillsNeeded: STAGE_BOSSES[1].killsNeeded,
    airKillsNeeded: z2AirKills,
    surfaceKillsNeeded: z2SurfKills
  });
  assert.deepEqual(secondSpawn, { kind: 'surface', stageLvl: 2 });
});
