import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_HORMUZ_SEED,
  generateLinearCorridor,
  sampleCorridorAt,
  getCorridorThreatInfo,
  sampleCorridorVisualPalette,
  stepCorridorForwardFlight,
  isCorridorWaterAt,
  resolveHardDeckCanyonWall,
  stepAngels20CorridorPushback,
  resetCorridorProps
} from '../src/engine/corridorMapGen.js';
import { selectZoneBossToSpawn } from '../src/engine/bossBounds.js';
import { createSpawnedEnemy } from '../src/engine/enemySpawner.js';

test('generateLinearCorridor is 100% deterministic for a fixed seed and spans 4 escalating zones into Breakout Basin', () => {
  const c1 = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const c2 = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const c3 = generateLinearCorridor(20261201);

  assert.equal(c1.spine.length, c2.spine.length);
  assert.deepEqual(c1.spine[60], c2.spine[60]);
  assert.notEqual(c1.spine[60].cx, c3.spine[60].cx, 'different seed generates a fresh canyon curve');

  // Carrier staging basin (0, 0) is wide open water centered at x = 0
  const stage = sampleCorridorAt(c1, 0, 0);
  assert.equal(stage.cx, 0);
  assert.ok(stage.halfWidth >= 900);
  assert.equal(stage.sectorIdx, 0);
  assert.equal(isCorridorWaterAt(c1, 0, 0), true);

  // Zone 2 Narrows (u ~ 0.40 -> y ~ -17600) features overlapping braided twin islands (3 parallel chutes!)
  const yZ2Braid = -0.40 * (-c1.endY);
  const narrows = sampleCorridorAt(c1, 0, yZ2Braid);
  assert.equal(narrows.sectorIdx, 2);
  assert.equal(narrows.islands.length, 2, 'Zone 2 braid opens two side-by-side snaking islands (3 water chutes)');
  assert.ok(narrows.islandHalfW > 40, 'backward-compatible islandHalfW populated');
  assert.equal(isCorridorWaterAt(c1, narrows.islands[0].x, yZ2Braid), false, 'west braided island center is solid rock');
  assert.equal(isCorridorWaterAt(c1, narrows.islands[1].x, yZ2Braid), false, 'east braided island center is solid rock');
  const midChuteX = (narrows.islands[0].x + narrows.islands[1].x) * 0.5;
  assert.equal(isCorridorWaterAt(c1, midChuteX, yZ2Braid), true, 'center chute between braided islands is navigable water');

  // Zone 3 Zagros Gorge (u ~ 0.645 -> y ~ -28380) also braids twin volcanic rock fins
  const yZ3Braid = -0.645 * (-c1.endY);
  const gorge = sampleCorridorAt(c1, 0, yZ3Braid);
  assert.equal(gorge.sectorIdx, 3);
  assert.equal(gorge.islands.length, 2, 'Zone 3 Zagros Gorge features twin braided basalt fins');

  // Every procedural oil rig sits cleanly in open navigable water (never overlapping rock islands!)
  for (const rig of c1.oilRigs) {
    assert.equal(isCorridorWaterAt(c1, rig.x, rig.y), true, `${rig.id} sits in open water`);
  }

  // Zone 4 Northern Breakout Basin flares wide for 360-degree finale dogfighting
  const yZ4 = -0.88 * (-c1.endY);
  const breakout = sampleCorridorAt(c1, 0, yZ4);
  assert.equal(breakout.sectorIdx, 4);
  assert.equal(breakout.inBreakoutBasin, true);
  assert.ok(breakout.halfWidth >= 1150, 'Zone 4 Breakout Basin opens wide for 360-degree arena combat');
});

test('getCorridorThreatInfo and sampleCorridorVisualPalette escalate speed, difficulty, and colors across Zones 1-4', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const z1 = getCorridorThreatInfo(cor, 0, -0.12 * (-cor.endY));
  const z2 = getCorridorThreatInfo(cor, 0, -0.38 * (-cor.endY));
  const z3 = getCorridorThreatInfo(cor, 0, -0.64 * (-cor.endY));
  const z4 = getCorridorThreatInfo(cor, 0, -0.88 * (-cor.endY));

  assert.equal(z1.lvl, 1);
  assert.equal(z2.lvl, 2);
  assert.equal(z3.lvl, 3);
  assert.equal(z4.lvl, 4);

  assert.ok(z1.speedMult < z2.speedMult && z2.speedMult < z3.speedMult && z3.speedMult < z4.speedMult, 'forward canyon speed increases across Zones 1..4');
  assert.ok(z1.hpMult < z2.hpMult && z2.hpMult < z3.hpMult && z3.hpMult < z4.hpMult, 'enemy HP scales across Zones 1..4');
  assert.equal(z3.inBreakoutBasin, false);
  assert.equal(z4.inBreakoutBasin, true);

  const p1 = sampleCorridorVisualPalette(cor, -0.12 * (-cor.endY), false);
  const p3 = sampleCorridorVisualPalette(cor, -0.64 * (-cor.endY), false);
  const p4 = sampleCorridorVisualPalette(cor, -0.88 * (-cor.endY), false);
  assert.notEqual(p1.seaTop, p3.seaTop, 'water palette shifts distinctly between Zone 1 and Zone 3');
  assert.notEqual(p3.seaTop, p4.seaTop, 'water palette shifts distinctly into Zone 4 Breakout Basin');
  assert.notEqual(p1.cliffLower, p4.cliffLower, 'cliff rock palette shifts from golden sandstone to dark basalt');
});

test('stepCorridorForwardFlight never moves backward, scales with zone speed, and carves smoothly left/right', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const baseArgs = {
    corridor: cor,
    x: 0,
    y: -6000,
    heading: -Math.PI * 0.5,
    bank: 0,
    baseSpeed: 320,
    dt: 0.05
  };

  const cruise = stepCorridorForwardFlight({ ...baseArgs, steerX: 0, steerY: 0, zoneSpeedMult: 1.0 });
  const surge = stepCorridorForwardFlight({ ...baseArgs, steerX: 0, steerY: -1, zoneSpeedMult: 1.0 });
  const brake = stepCorridorForwardFlight({ ...baseArgs, steerX: 0, steerY: 1, zoneSpeedMult: 1.0 });
  const z3Fast = stepCorridorForwardFlight({ ...baseArgs, steerX: 0, steerY: 0, zoneSpeedMult: 1.34 });

  assert.ok(brake.dy < 0, 'even at full airbrake, player continues moving North (no backtracking)');
  assert.ok(Math.abs(surge.dy) > Math.abs(cruise.dy) && Math.abs(cruise.dy) > Math.abs(brake.dy), 'surge > cruise > airbrake forward speed');
  assert.ok(Math.abs(z3Fast.dy) > Math.abs(cruise.dy) * 1.25, 'higher zone speed multiplier accelerates the canyon run');

  const carveRight = stepCorridorForwardFlight({ ...baseArgs, steerX: 1, steerY: 0, zoneSpeedMult: 1.0 });
  const carveLeft = stepCorridorForwardFlight({ ...baseArgs, steerX: -1, steerY: 0, zoneSpeedMult: 1.0 });
  assert.ok(carveRight.dx > carveLeft.dx, 'lateral steering carves cleanly across the canyon');
  assert.ok(carveRight.bank > 0 && carveLeft.bank < 0, 'jet banks visually into lateral turns');

  const invRight = stepCorridorForwardFlight({ ...baseArgs, steerX: 1, steerY: 0, inverted: true, zoneSpeedMult: 1.0 });
  assert.ok(invRight.bank < 0, 'Inverted Mode reverses lateral carving cleanly');
});

test('resolveHardDeckCanyonWall takes ~3-4 wall strikes in normal mode, softens pushback in God Mode, and locks Breakout Basin south rim', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const yMid = -16000;
  const mid = sampleCorridorAt(cor, 0, yMid);
  const player = {
    x: mid.rightX - 4,
    y: yMid,
    heading: -0.2,
    plane: 0,
    r: 20,
    hp: 100,
    maxHp: 100,
    canyonScrapeCd: 0
  };

  const hit1 = resolveHardDeckCanyonWall(cor, player, 0.016);
  assert.equal(hit1.wallHit, true);
  assert.ok(hit1.damage >= 20 && hit1.damage <= 40, 'wall strike deals ~30% HP so it takes ~3-4 strikes');
  assert.ok(player.x < mid.rightX - 18, 'deflects jet cleanly back into navigable channel');
  assert.ok(player.canyonScrapeCd > 0.5, 'applies brief scrape cooldown to prevent per-frame instant death');

  // Immediate next frame while scrape CD is active does not double-damage
  player.x = mid.rightX - 4;
  const hit2 = resolveHardDeckCanyonWall(cor, player, 0.016);
  assert.equal(hit2.wallHit, false);
  assert.equal(hit2.damage, 0);

  // God Mode: zero wall damage + gentle soft pushback only once past the +36px edge grace!
  const pGodEdge = { x: mid.rightX + 20, y: yMid, heading: -Math.PI * 0.5, plane: 0, r: 20, hp: 100, maxHp: 100, canyonScrapeCd: 0 };
  const godGrace = resolveHardDeckCanyonWall(cor, pGodEdge, 0.05, { godMode: true });
  assert.equal(godGrace.wallHit, false);
  assert.equal(godGrace.damage, 0);
  assert.equal(godGrace.softPush, false, 'allows drifting slightly past lip before soft pushback engages');

  const pGodDeep = { x: mid.rightX + 95, y: yMid, heading: -Math.PI * 0.5, plane: 0, r: 20, hp: 100, maxHp: 100, canyonScrapeCd: 0 };
  const startGodX = pGodDeep.x;
  const godSoft = resolveHardDeckCanyonWall(cor, pGodDeep, 0.1, { godMode: true });
  assert.equal(godSoft.wallHit, false);
  assert.equal(godSoft.damage, 0);
  assert.equal(godSoft.softPush, true, 'engages gentle soft pushback once past edge grace in God Mode');
  assert.ok(pGodDeep.x < startGodX && pGodDeep.x > mid.rightX, 'pushes gradually back toward water without hard snapping');

  // Once Breakout Basin is locked, Hard Deck prevents slipping south back into the trench
  const pBasin = { x: cor.breakoutCenterX, y: cor.breakoutEntryY + 200, heading: Math.PI * 0.5, plane: 0, r: 20, hp: 100, maxHp: 100, canyonScrapeCd: 0 };
  resolveHardDeckCanyonWall(cor, pBasin, 0.016, { breakoutLocked: true });
  assert.ok(pBasin.y <= cor.breakoutEntryY - 150, 'Breakout Basin south boundary holds player inside the arena');
});

test('stepAngels20CorridorPushback allows soaring over canyon lips (+290px) before gently banking the jet back inbound', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const yMid = -16000;
  const mid = sampleCorridorAt(cor, 0, yMid);

  // Flying +160px over the cliff lip at Angels 20 is cleanly allowed (no pushback!)
  const pRim = { x: mid.rightX + 160, y: yMid, heading: -Math.PI * 0.5, plane: 1 };
  const resRim = stepAngels20CorridorPushback(cor, pRim, 0.05);
  assert.equal(resRim.overRim, true);
  assert.equal(resRim.active, false);

  // Flying +360px beyond the cliff lip engages gentle forced pushback toward centerline
  const pFar = { x: mid.rightX + 360, y: yMid, heading: 0, plane: 1 };
  const startX = pFar.x;
  const resFar = stepAngels20CorridorPushback(cor, pFar, 0.1);
  assert.equal(resFar.active, true);
  assert.ok(pFar.x < startX, 'gently restores jet back toward corridor centerline');
  assert.notEqual(pFar.heading, 0, 'smoothly banks heading back inbound');
});

test('selectZoneBossToSpawn supports soloBossPerZone (1 boss per zone on Hormuz)', () => {
  const first = selectZoneBossToSpawn({
    zLvl: 2,
    kills: 40,
    zoneKills: { 2: 20 },
    altitudeUnlocked: true,
    hasActiveBoss: false,
    bossSpawnedStages: {},
    bossDefeatedStages: {},
    surfaceBossSpawnedStages: {},
    surfaceBossDefeatedStages: {},
    airKillsNeeded: 15,
    surfaceKillsNeeded: 15,
    soloBossPerZone: true
  });
  assert.deepEqual(first, { kind: 'air', stageLvl: 2 });

  // After defeating that zone's sole boss, no second surface boss spawns in soloBossPerZone mode
  const second = selectZoneBossToSpawn({
    zLvl: 2,
    kills: 60,
    zoneKills: { 2: 35 },
    altitudeUnlocked: true,
    hasActiveBoss: false,
    bossSpawnedStages: { 2: true },
    bossDefeatedStages: { 2: true },
    surfaceBossSpawnedStages: {},
    surfaceBossDefeatedStages: {},
    airKillsNeeded: 15,
    surfaceKillsNeeded: 15,
    soloBossPerZone: true
  });
  assert.equal(second, null);
});

test('createSpawnedEnemy on Hormuz spawns oncoming canyon enemies ahead to the north inside navigable bounds', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  cor.sampleAt = (sx, sy) => sampleCorridorAt(cor, sx, sy);
  const playerY = -12000;
  const sp = sampleCorridorAt(cor, 0, playerY);
  const enemy = createSpawnedEnemy({
    player: { x: sp.cx, y: playerY, heading: -Math.PI * 0.5 },
    state: { time: 10, kills: 5, zoneKills: { 1: 5 } },
    worldW: 1280,
    worldH: 720,
    selectedMapIdx: 6,
    currentMap: { id: 'persian_gulf', theme: 'hormuz' },
    altitudeUnlocked: true,
    getThreatInfo: () => getCorridorThreatInfo(cor, sp.cx, playerY),
    isOceanAt: (x, y) => isCorridorWaterAt(cor, x, y),
    corridor: cor,
    planeOverride: 0,
    rng: () => 0.5
  });
  assert.ok(enemy, 'spawns an enemy inside the Hormuz corridor');
  assert.ok(enemy.y < playerY - 350, 'enemy spawns ahead to the north during forward trench run');
  const enSample = sampleCorridorAt(cor, enemy.x, enemy.y);
  assert.ok(enSample.wallClearance > 30, 'Hard Deck enemy spawns cleanly inside navigable canyon water');
});

test('generateLinearCorridor populates zoneBossGates, oilRig/rimRadar combat fields, and resetCorridorProps restores them', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);

  // zoneBossGates strictly ordered south -> north for Zones 1..4
  assert.ok(cor.zoneBossGates, 'zoneBossGates present on corridor');
  assert.equal(cor.zoneBossGates[1].triggerY, Math.round(-0.195 * (-cor.endY)));
  assert.equal(cor.zoneBossGates[1].holdY, Math.round(-0.245 * (-cor.endY)));
  assert.equal(cor.zoneBossGates[2].triggerY, Math.round(-0.468 * (-cor.endY)));
  assert.equal(cor.zoneBossGates[2].holdY, Math.round(-0.515 * (-cor.endY)));
  assert.equal(cor.zoneBossGates[3].triggerY, Math.round(-0.716 * (-cor.endY)));
  assert.equal(cor.zoneBossGates[3].holdY, Math.round(-0.765 * (-cor.endY)));
  assert.equal(cor.zoneBossGates[4].triggerY, Math.round(cor.breakoutEntryY - 820));
  assert.equal(cor.zoneBossGates[4].holdY, null);

  // Combat fields initialized on every oilRig and rimRadar
  assert.ok(cor.oilRigs.length >= 5);
  for (const rig of cor.oilRigs) {
    assert.equal(rig.hp, 260);
    assert.equal(rig.maxHp, 260);
    assert.equal(rig.alive, true);
    assert.equal(rig.plane, 0);
    assert.equal(rig.hitFlash, 0);
    assert.equal(rig.r, 74);
  }
  assert.ok(cor.rimRadars.length >= 5);
  for (const rad of cor.rimRadars) {
    assert.equal(rad.hp, 180);
    assert.equal(rad.maxHp, 180);
    assert.equal(rad.alive, true);
    assert.equal(rad.plane, 1);
    assert.equal(rad.r, 44);
    assert.equal(rad.hitFlash, 0);
    assert.equal(rad.lockTimer, 0);
  }

  // Mutate and reset via resetCorridorProps
  cor.oilRigs[0].hp = 0;
  cor.oilRigs[0].alive = false;
  cor.oilRigs[0].hitFlash = 0.16;
  cor.rimRadars[0].hp = 0;
  cor.rimRadars[0].alive = false;
  cor.rimRadars[0].hitFlash = 0.16;
  cor.rimRadars[0].lockTimer = 0.9;

  resetCorridorProps(cor);
  assert.equal(cor.oilRigs[0].hp, 260);
  assert.equal(cor.oilRigs[0].alive, true);
  assert.equal(cor.oilRigs[0].hitFlash, 0);
  assert.equal(cor.rimRadars[0].hp, 180);
  assert.equal(cor.rimRadars[0].alive, true);
  assert.equal(cor.rimRadars[0].hitFlash, 0);
  assert.equal(cor.rimRadars[0].lockTimer, 0);
});

test('Hard Deck normal mode wall and braided-island containment is positionally authoritative against sustained max steering', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const yStart = -12000;
  const spStart = sampleCorridorAt(cor, 0, yStart);

  // Hold full RIGHT steering into right canyon wall for 120 frames
  const playerRight = {
    x: spStart.rightX - 35,
    y: yStart,
    heading: -Math.PI * 0.5,
    bank: 0,
    plane: 0,
    r: 20,
    hp: 100,
    maxHp: 100,
    canyonScrapeCd: 0
  };
  let sawRightScrape = false;
  for (let i = 0; i < 120; i++) {
    const step = stepCorridorForwardFlight({
      corridor: cor,
      x: playerRight.x,
      y: playerRight.y,
      heading: playerRight.heading,
      bank: playerRight.bank,
      steerX: 1,
      steerY: 0,
      zoneSpeedMult: 1.34,
      baseSpeed: 320,
      turnMult: 1.2,
      dt: 0.016
    });
    playerRight.x += step.dx;
    playerRight.y += step.dy;
    playerRight.heading = step.heading;
    playerRight.bank = step.bank;

    const res = resolveHardDeckCanyonWall(cor, playerRight, 0.016);
    if (res.scraping && res.wallSide === 'right') sawRightScrape = true;

    const after = sampleCorridorAt(cor, playerRight.x, playerRight.y);
    assert.ok(after.wallClearance >= 20, `frame ${i}: jet never penetrates canyon wall (clearance=${after.wallClearance})`);
  }
  assert.equal(sawRightScrape, true, 'reports scraping and right wallSide on wall contact');

  // Test braided island collision directly in Zone 2 twin-island section
  const yIsland = -0.40 * (-cor.endY);
  const spIsl = sampleCorridorAt(cor, 0, yIsland);
  const westIsl = spIsl.islands[0];
  const playerIsl = {
    x: westIsl.x + westIsl.halfW - 6, // inside rock edge of island
    y: yIsland,
    heading: -Math.PI * 0.5,
    plane: 0,
    r: 20,
    hp: 100,
    maxHp: 100,
    canyonScrapeCd: 0
  };
  const islHit = resolveHardDeckCanyonWall(cor, playerIsl, 0.016);
  assert.equal(islHit.softPush, true);
  assert.equal(islHit.scraping, true);
  assert.equal(islHit.inIsland, true, 'identifies braided island collision');
  assert.equal(islHit.wallSide, 'left', 'pushed rightward away from island on jet left');
  const afterIsl = sampleCorridorAt(cor, playerIsl.x, playerIsl.y);
  assert.ok(afterIsl.wallClearance >= 22, 'cleanly ejected out of braided island into safe water');
});

test('Hard Deck God Mode cushion beats max steering, enforces 115px max penetration clamp, and deals zero hull damage', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const yStart = -14000;
  const spStart = sampleCorridorAt(cor, 0, yStart);
  const player = {
    x: spStart.rightX - 10,
    y: yStart,
    heading: -Math.PI * 0.5,
    bank: 0,
    plane: 0,
    r: 20,
    hp: 100,
    maxHp: 100,
    canyonScrapeCd: 0
  };

  let pushedBackCount = 0;
  for (let i = 0; i < 180; i++) {
    const step = stepCorridorForwardFlight({
      corridor: cor,
      x: player.x,
      y: player.y,
      heading: player.heading,
      bank: player.bank,
      steerX: 1,
      steerY: 0,
      zoneSpeedMult: 1.34,
      baseSpeed: 320,
      turnMult: 1.2,
      dt: 0.016
    });
    player.x += step.dx;
    player.y += step.dy;
    player.heading = step.heading;
    player.bank = step.bank;

    const res = resolveHardDeckCanyonWall(cor, player, 0.016, { godMode: true });
    assert.equal(res.damage, 0, 'God Mode never inflicts wall damage');
    assert.equal(res.wallHit, false);
    if (res.softPush) pushedBackCount++;

    const after = sampleCorridorAt(cor, player.x, player.y);
    assert.ok(after.wallClearance >= -116, `frame ${i}: God Mode max penetration clamped at 115px (clearance=${after.wallClearance})`);
  }
  assert.ok(pushedBackCount > 20, 'God Mode soft cushion actively pushes back against sustained steering');
});

test('Angels 20 sky-fence pushback prevents escaping corridor even under sustained max lateral steering', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const yStart = -15000;
  const spStart = sampleCorridorAt(cor, 0, yStart);
  const player = {
    x: spStart.rightX + 260,
    y: yStart,
    heading: -Math.PI * 0.5,
    bank: 0,
    plane: 1
  };

  let activeCount = 0;
  for (let i = 0; i < 180; i++) {
    const step = stepCorridorForwardFlight({
      corridor: cor,
      x: player.x,
      y: player.y,
      heading: player.heading,
      bank: player.bank,
      steerX: 1,
      steerY: 0,
      zoneSpeedMult: 1.34,
      baseSpeed: 320,
      turnMult: 1.25,
      dt: 0.016
    });
    player.x += step.dx;
    player.y += step.dy;
    player.heading = step.heading;
    player.bank = step.bank;

    const res = stepAngels20CorridorPushback(cor, player, 0.016);
    if (res.active) activeCount++;

    const after = sampleCorridorAt(cor, player.x, player.y);
    assert.ok(
      after.absOffset <= after.halfWidth + 431,
      `frame ${i}: Angels 20 stays within halfWidth + 430 sky-fence (offset=${after.absOffset}, limit=${after.halfWidth + 430})`
    );
  }
  assert.ok(activeCount > 50, 'sky-fence pushback stays engaged when pushing past rim allowance');
});

test('stepCorridorForwardFlight bossHoldY damps northward scroll, blocks crossing north of holdY, and keeps tactical throttle & lateral dodge', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const holdY = cor.zoneBossGates[1].holdY;
  const sp = sampleCorridorAt(cor, 0, holdY + 420);

  let x = sp.cx;
  let y = holdY + 420;
  let heading = -Math.PI * 0.5;
  let bank = 0;

  // Approach holdY at full Afterburner + Up for 180 frames -> must NEVER cross north of holdY
  for (let i = 0; i < 180; i++) {
    const step = stepCorridorForwardFlight({
      corridor: cor,
      x,
      y,
      heading,
      bank,
      steerX: 0,
      steerY: -1,
      abActive: true,
      zoneSpeedMult: 1.0,
      baseSpeed: 320,
      bossHoldY: holdY,
      dt: 0.016
    });
    x += step.dx;
    y += step.dy;
    heading = step.heading;
    bank = step.bank;
    assert.ok(y >= holdY, `frame ${i}: player y (${y}) never crosses north of bossHoldY (${holdY})`);
  }
  assert.ok(Math.abs(y - holdY) < 1, 'settles cleanly right at bossHoldY');

  // Inside hold pocket, holding steerY = +1 (South) backs up modestly within [holdY, holdY + 340]
  const yBeforeBack = y;
  for (let i = 0; i < 150; i++) {
    const step = stepCorridorForwardFlight({
      corridor: cor,
      x,
      y,
      heading,
      bank,
      steerX: 0,
      steerY: 1,
      abActive: false,
      zoneSpeedMult: 1.0,
      baseSpeed: 320,
      bossHoldY: holdY,
      dt: 0.016
    });
    y += step.dy;
    assert.ok(y >= holdY && y <= holdY + 340.5, `tactical back stays inside [holdY, holdY + 340] (y=${y})`);
  }
  assert.ok(y > yBeforeBack + 120, 'allows tactical backward spacing inside boss hold pocket');

  // Full crisp lateral dodging remains active while holding at bossHoldY
  const dodgeRight = stepCorridorForwardFlight({
    corridor: cor,
    x,
    y: holdY,
    heading: -Math.PI * 0.5,
    bank: 0,
    steerX: 1,
    steerY: 0,
    zoneSpeedMult: 1.0,
    baseSpeed: 320,
    bossHoldY: holdY,
    dt: 0.05
  });
  assert.equal(dodgeRight.dy, 0, 'neutral throttle at bossHoldY holds latitude steady');
  assert.ok(dodgeRight.dx > 14, 'full crisp lateral dodge speed preserved during boss hold');
});

