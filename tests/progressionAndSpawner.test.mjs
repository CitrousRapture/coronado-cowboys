import test from 'node:test';
import assert from 'node:assert/strict';

import {
  computeAircraftTreeBonuses,
  computePilotTalentBonuses,
  computePilotAircraftSynergy
} from '../src/engine/progressionCalc.js';
import {
  NM_TO_PX,
  LEVEL1_ZONE_ROSTER,
  LEVEL1_ZONE_WEIGHTS,
  SURFACE_ENEMY_TYPES,
  getLevel1EnemyHomeZone,
  getLevel1MinZoneRadiusPx,
  pickLevel1ZoneEnemy,
  enforceEnemyMinZoneBoundary,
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

  // Far out in ocean -> spawns valid surface frigate with snappy Zone 1 swarm HP/fire cadence
  const rawFrigate = buildEnemyStats('frigate', { ...threat, lvl: 1 }, 30);
  const spawned = createSpawnedEnemy({
    player: { x: 0, y: -2000, heading: -Math.PI / 2 },
    state: { time: 30, kills: 25, zoneKills: { 1: 25 } },
    worldW: 1280,
    worldH: 720,
    selectedMapIdx: 0,
    currentMap: { id: 'indian_ocean', theme: 'ocean' },
    altitudeUnlocked: true,
    getThreatInfo: () => ({ ...threat, lvl: 1 }),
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
  assert.ok(spawned.hp < rawFrigate.hp, 'Level 1 Zone 1 swarm units should have snappier popcorn HP');
  assert.ok(spawned.fireRate > rawFrigate.fireRate, 'Level 1 Zone 1 swarm units should fire more calmly per unit');
});

test('Level 1 zone roster assigns 1 unique air and 1 unique surface enemy per zone with Zone-1-heavy swarm pyramid weights', () => {
  const airSet = new Set();
  const surfSet = new Set();
  let prevMin = 0;
  for (let z = 1; z <= 4; z++) {
    const entry = LEVEL1_ZONE_ROSTER[z];
    assert.ok(entry.minNM > prevMin, `Zone ${z} minNM should increase strictly`);
    prevMin = entry.minNM;
    airSet.add(entry.air);
    surfSet.add(entry.surface);
    assert.equal(getLevel1EnemyHomeZone(entry.air), z);
    assert.equal(getLevel1EnemyHomeZone(entry.surface), z);

    // Weights in every multi-tier zone must strictly descend from Zone 1 -> highest zone
    const weights = LEVEL1_ZONE_WEIGHTS[z];
    assert.equal(weights.length, z);
    const sum = weights.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sum - 1.0) < 1e-6, `Zone ${z} weights must sum to 1.0`);
    for (let i = 1; i < weights.length; i++) {
      assert.ok(weights[i - 1] > weights[i], `Zone ${z} weights must decrease as tier rises`);
    }
    assert.ok(weights[0] >= 0.55, `Zone ${z} should keep Zone 1 swarm units as the majority`);
  }
  assert.equal(airSet.size, 4);
  assert.equal(surfSet.size, 4);

  // Zone 1 ONLY spawns mig28 (air) and frigate (surface)
  for (const r of [0.0, 0.25, 0.5, 0.99]) {
    assert.equal(pickLevel1ZoneEnemy(1, 1, () => r).type, 'mig28');
    assert.equal(pickLevel1ZoneEnemy(0, 1, () => r).type, 'frigate');
  }
  // Zone 2: Zone 1 dominates (0..0.78), Zone 2 elite sprinkled in (0.78..1.0)
  assert.equal(pickLevel1ZoneEnemy(1, 2, () => 0.5).type, 'mig28');
  assert.equal(pickLevel1ZoneEnemy(1, 2, () => 0.9).type, 'flanker');
  assert.equal(pickLevel1ZoneEnemy(0, 2, () => 0.5).type, 'frigate');
  assert.equal(pickLevel1ZoneEnemy(0, 2, () => 0.9).type, 'hind');

  // Zone 3 & Zone 4: Zone 1 still dominates at 0.5, while top-tier elites sprinkle at the top slice (0.95)
  assert.equal(pickLevel1ZoneEnemy(1, 3, () => 0.5).type, 'mig28');
  assert.equal(pickLevel1ZoneEnemy(1, 3, () => 0.95).type, 'foxhound');
  assert.equal(pickLevel1ZoneEnemy(0, 3, () => 0.95).type, 'ekranoplan');
  assert.equal(pickLevel1ZoneEnemy(1, 4, () => 0.5).type, 'mig28');
  assert.equal(pickLevel1ZoneEnemy(1, 4, () => 0.96).type, 'berkut');
  assert.equal(pickLevel1ZoneEnemy(0, 4, () => 0.96).type, 'ka50');
});

test('Level 1 outer-zone enemies cannot cross inward, while lower-zone enemies can chase outward', () => {
  const z2Min = getLevel1MinZoneRadiusPx(2); // 16 NM = 2240 px
  assert.equal(z2Min, 16 * NM_TO_PX);
  assert.equal(getLevel1MinZoneRadiusPx(1), 0);

  // Zone 2 Flanker tries to cross inward into Zone 1 (15 NM) -> clamped at >= 16 NM
  const flanker = {
    type: 'flanker',
    x: 0,
    y: -(15 * NM_TO_PX),
    angle: Math.PI * 0.5, // heading straight inward toward origin
    turnSign: 1,
    isSurface: false,
    minZoneRadiusPx: z2Min
  };
  const clamped = enforceEnemyMinZoneBoundary(flanker, 0.05);
  assert.equal(clamped, true);
  assert.ok(Math.hypot(flanker.x, flanker.y) >= z2Min - 0.01, 'Outer enemy must stay at or outside its zone inner radius');

  // Zone 2 Flanker chasing player OUTWARD into Zone 3 (45 NM) -> unrestricted!
  const flankerOut = {
    type: 'flanker',
    x: 0,
    y: -(45 * NM_TO_PX),
    angle: -Math.PI * 0.5,
    turnSign: 1,
    isSurface: false,
    minZoneRadiusPx: z2Min
  };
  assert.equal(enforceEnemyMinZoneBoundary(flankerOut, 0.05), false);
  assert.equal(flankerOut.y, -(45 * NM_TO_PX));

  // Zone 1 MiG-28 chasing player outward into Zone 4 (85 NM) -> unrestricted!
  const migOut = {
    type: 'mig28',
    x: 0,
    y: -(85 * NM_TO_PX),
    angle: -Math.PI * 0.5,
    turnSign: 1,
    isSurface: false,
    minZoneRadiusPx: getLevel1MinZoneRadiusPx(1)
  };
  assert.equal(enforceEnemyMinZoneBoundary(migOut, 0.05), false);
  assert.equal(migOut.y, -(85 * NM_TO_PX));

  // Spawned Zone 2 enemy near inner border is pushed cleanly outside Zone 2's 16 NM floor
  const spawnedZ2 = createSpawnedEnemy({
    player: { x: 0, y: -(16.2 * NM_TO_PX), heading: Math.PI * 0.5 }, // player flying inward near Zone 2 inner edge
    state: { time: 45, kills: 25, zoneKills: { 1: 25 } },
    worldW: 1280,
    worldH: 720,
    selectedMapIdx: 0,
    currentMap: { id: 'indian_ocean', theme: 'ocean' },
    altitudeUnlocked: true,
    getThreatInfo: () => ({ lvl: 2, hpMult: 1.7, deepFactor: 0, lootMult: 2.1 }),
    isOceanAt: () => true,
    safeZonePx: 770,
    typeOverride: 'flanker',
    planeOverride: 1,
    rng: () => 0.5
  });
  assert.ok(spawnedZ2);
  assert.equal(spawnedZ2.homeZone, 2);
  assert.equal(spawnedZ2.minZoneRadiusPx, z2Min);
  assert.ok(Math.hypot(spawnedZ2.x, spawnedZ2.y) >= z2Min, 'Zone 2 enemy must never spawn inside Zone 1');
});

