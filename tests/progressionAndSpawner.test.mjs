import test from 'node:test';
import assert from 'node:assert/strict';

import {
  computeAircraftTreeBonuses,
  computePilotTalentBonuses,
  computePilotAircraftSynergy
} from '../src/engine/progressionCalc.js';
import {
  SURFACE_ENEMY_TYPES,
  selectEnemyType,
  buildEnemyStats,
  createSpawnedEnemy
} from '../src/engine/enemySpawner.js';
import { AIRCRAFT } from '../src/data/aircraft.js';
import { BUILTIN_PILOTS, PILOT_TALENT_TREES } from '../src/data/pilots.js';

test('computeAircraftTreeBonuses returns valid baseline stats for all 12 aircraft', () => {
  for (const ac of AIRCRAFT) {
    const b = computeAircraftTreeBonuses(ac.id, {});
    assert.ok(b.gunDmgMult >= 1.0, `Expected base gunDmgMult >= 1 for ${ac.id}`);
    assert.ok(b.missileDmgMult >= 1.0, `Expected base missileDmgMult >= 1 for ${ac.id}`);
    assert.equal(b.gunTierCount, 0);
    assert.equal(b.missileTierCount, 0);
  }

  const f14Max = computeAircraftTreeBonuses('f14', { g2_cyclic: true, g3_du: true, m1_sidewinder: true, m5_sixshooter: true });
  assert.ok(f14Max.gunDmgMult > 1.5);
  assert.equal(f14Max.hasSixShooter, true);
  assert.equal(f14Max.sidewinderBonus, 3);

  const ac130Max = computeAircraftTreeBonuses('ac130', { ac_g3_105mm: true, ac_g5_spooky: true, ac_m4_angel: true });
  assert.equal(ac130Max.splashRadius, 76);
  assert.equal(ac130Max.hullPerGunKill, 2.5);
  assert.equal(ac130Max.hasSixShooter, true);
});

test('computePilotTalentBonuses applies talents, favorite-aircraft keystones, and safe clamps', () => {
  const mav = BUILTIN_PILOTS.find((p) => p.specialty === 'hotshot');
  const f14 = AIRCRAFT.find((a) => a.id === 'f14');
  const a6 = AIRCRAFT.find((a) => a.id === 'a6');

  const favB = computePilotTalentBonuses(mav, { pilotTalents: { hs_redline: 2, hs_keystone: 1 } }, f14, PILOT_TALENT_TREES);
  const nonFavB = computePilotTalentBonuses(mav, { pilotTalents: { hs_redline: 2, hs_keystone: 1 } }, a6, PILOT_TALENT_TREES);
  assert.equal(favB.isFavAc, true);
  assert.equal(nonFavB.isFavAc, false);
  assert.equal(favB.startSuperCharge, 35);
  assert.equal(nonFavB.startSuperCharge, 0);
  assert.ok(favB.critDmgMult > nonFavB.critDmgMult);

  // Verify evasion clamp
  const highEvade = computePilotTalentBonuses(mav, { pilotTalents: { hs_reflex: 10 } }, f14, PILOT_TALENT_TREES);
  assert.ok(highEvade.evasionChance <= 0.42);
});

test('computePilotAircraftSynergy matches canonical pairs and returns null on non-pairs', () => {
  const mav = BUILTIN_PILOTS.find((p) => p.specialty === 'hotshot');
  const f14 = AIRCRAFT.find((a) => a.id === 'f14');
  const a6 = AIRCRAFT.find((a) => a.id === 'a6');
  const syn = computePilotAircraftSynergy(mav, f14);
  assert.ok(syn && syn.name.includes('NEED FOR SPEED'));
  assert.equal(computePilotAircraftSynergy(mav, a6), null);
});

test('selectEnemyType respects theater rosters and Area 51 pure-UFO rule', () => {
  for (let lvl = 1; lvl <= 4; lvl++) {
    const airType = selectEnemyType({ plane: 1, theme: 'area51', threatLvl: lvl, onOcean: false, rng: () => 0.4 });
    const surfType = selectEnemyType({ plane: 0, theme: 'area51', threatLvl: lvl, onOcean: false, rng: () => 0.4 });
    assert.ok(airType === 'ufo_scout' || airType === 'ufo_heavy');
    assert.ok(surfType === 'ufo_scout' || surfType === 'ufo_heavy');
  }
  const oceanSurface = selectEnemyType({ plane: 0, theme: 'ocean', threatLvl: 1, onOcean: true, rng: () => 0.5 });
  assert.equal(oceanSurface, 'frigate');
});

test('buildEnemyStats & createSpawnedEnemy produce valid entities and block CIWS safe-zone spawns', () => {
  const threat = { lvl: 2, hpMult: 1.5, deepFactor: 0.5, lootMult: 1.8 };
  for (const t of ['scout', 'mig28', 'flanker', 'foxhound', 'berkut', 'freestyle', 'bomber', 'ace', 'fishbed', 'flogger', 'frogfoot', 'blackjack', 'hind', 'ekranoplan', 'ka50', 'su34', 'mig144', 'ufo_scout', 'ufo_heavy', 'bmp', 'tank', 'frigate', 'boss']) {
    const s = buildEnemyStats(t, threat, 60);
    assert.ok(s.hp > 0 && s.speed > 0 && s.r > 0 && s.score > 0 && s.xp > 0, `Invalid stats for ${t}`);
  }

  // Inside safe zone -> returns null
  const blocked = createSpawnedEnemy({
    player: { x: 0, y: 0, heading: 0 },
    state: { time: 30, kills: 5, zoneKills: { 1: 5 } },
    worldW: 400,
    worldH: 300,
    selectedMapIdx: 0,
    currentMap: { id: 'indian_ocean', theme: 'ocean' },
    altitudeUnlocked: true,
    getThreatInfo: () => threat,
    isOceanAt: () => true,
    safeZonePx: 500,
    rng: () => 0.5
  });
  assert.equal(blocked, null);

  // Far out in ocean -> spawns valid surface frigate when planeOverride === 0
  const spawned = createSpawnedEnemy({
    player: { x: 0, y: -2000, heading: -Math.PI / 2 },
    state: { time: 30, kills: 5, zoneKills: { 1: 5 } },
    worldW: 1280,
    worldH: 720,
    selectedMapIdx: 0,
    currentMap: { id: 'indian_ocean', theme: 'ocean' },
    altitudeUnlocked: true,
    getThreatInfo: () => threat,
    isOceanAt: () => true,
    safeZonePx: 420,
    planeOverride: 0,
    rng: () => 0.5
  });
  assert.ok(spawned);
  assert.equal(spawned.type, 'frigate');
  assert.equal(spawned.plane, 0);
  assert.equal(spawned.isSurface, true);
  assert.equal(SURFACE_ENEMY_TYPES.has(spawned.type), true);
});
