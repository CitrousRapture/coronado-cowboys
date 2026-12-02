import test from 'node:test';
import assert from 'node:assert/strict';

import { STAGE_BOSSES, SURFACE_BOSSES_OCEAN, LEVEL1_EPIC_BOSS_KEYS } from '../src/data/bosses.js';
import {
  ZONE4_BOSS_CONFIG,
  initZone4BossState,
  getAliveZone4Subsystems,
  resolveZone4Hit,
  stepZone4BossBehavior,
  computeZone4DeathPose
} from '../src/engine/zone4BossSystem.js';

test('Level 1 progressive boss scale curve escalates smoothly through Zone 4 finale (740px VVP-6 & 820px Bartini A-57)', () => {
  assert.equal(STAGE_BOSSES[4].key, 'vvp6Helicarrier');
  assert.equal(SURFACE_BOSSES_OCEAN[4].key, 'bartiniA57');
  assert.ok(LEVEL1_EPIC_BOSS_KEYS.has('vvp6Helicarrier'));
  assert.ok(LEVEL1_EPIC_BOSS_KEYS.has('bartiniA57'));

  // Air boss progression: 356 -> 520 -> 580 -> 740
  assert.ok(STAGE_BOSSES[1].drawSize < STAGE_BOSSES[2].drawSize);
  assert.ok(STAGE_BOSSES[2].drawSize < STAGE_BOSSES[3].drawSize);
  assert.ok(STAGE_BOSSES[3].drawSize < STAGE_BOSSES[4].drawSize);
  assert.equal(STAGE_BOSSES[4].drawSize, 740);

  // Surface/Finale boss progression: 356 -> 480 -> 660 -> 820
  assert.ok(SURFACE_BOSSES_OCEAN[1].drawSize < SURFACE_BOSSES_OCEAN[2].drawSize);
  assert.ok(SURFACE_BOSSES_OCEAN[2].drawSize < SURFACE_BOSSES_OCEAN[3].drawSize);
  assert.ok(SURFACE_BOSSES_OCEAN[3].drawSize < SURFACE_BOSSES_OCEAN[4].drawSize);
  assert.equal(SURFACE_BOSSES_OCEAN[4].drawSize, 820);
});

test('Yakovlev VVP-6 protects hull until all 4 subsystems fall, launches Yak-38 escorts, then unleashes Rodina-Mat Saber Sweep & Rotor Vortex', () => {
  const boss = { x: 400, y: -5600, angle: -Math.PI * 0.5, plane: 1, hp: 10800, maxHp: 10800, drawSize: 740, r: 186 };
  const sys = initZone4BossState(boss, 'vvp6');
  assert.equal(getAliveZone4Subsystems(boss).length, 4);
  assert.equal(sys.hullProtected, true);

  // Armored aft deck shot while subsystems live -> ricochet
  const rico = resolveZone4Hit(boss, { hitX: boss.x, hitY: boss.y + 240, hitRadius: 10, dmg: 250 });
  assert.equal(rico.ricochet, true);

  // Phase 1 launches Yak-38 Forger escorts
  const player = { x: 100, y: -5600, plane: 1 };
  const spawnedYaks = [];
  sys.yak38Timer = 0.01;
  stepZone4BossBehavior(boss, {
    dt: 0.05,
    player,
    enemies: [],
    enemyBullets: [],
    onSpawnYak38: (y) => spawnedYaks.push(y)
  });
  assert.equal(spawnedYaks.length, 2);

  // Destroy all 4 subsystems -> Rodina-Mat enrages!
  for (const sub of sys.subsystems) {
    resolveZone4Hit(boss, { explicitSubsystem: sub, dmg: sub.maxHp + 100 });
  }
  assert.equal(sys.enraged, true);
  assert.equal(sys.hullProtected, false);
  assert.equal(boss.hp, ZONE4_BOSS_CONFIG.vvp6.enragedHullHp);

  // Phase 2 triggers Motherland Saber Sweep & Rotor Downwash Vortex
  let saberFired = false;
  let vortexBlasted = false;
  const bullets = [];
  sys.saberSweepTimer = 0.01;
  sys.rotorVortexTimer = 0.01;
  for (let i = 0; i < 45; i++) {
    stepZone4BossBehavior(boss, {
      dt: 0.08,
      player,
      enemies: [],
      enemyBullets: bullets,
      onSaberSweep: (stage) => { if (stage === 'fire') saberFired = true; },
      onRotorVortex: (stage) => { if (stage === 'blast') vortexBlasted = true; }
    });
  }
  assert.equal(saberFired, true);
  assert.equal(vortexBlasted, true);
  assert.ok(bullets.length >= 14);
});

test('Bartini A-57 launches detached Mach-3 Tsybin RSR parasite jet on enrage and fires Sputnik VTOL Shock-Ring & Mach Cone', () => {
  const boss = { x: 500, y: -5800, angle: -Math.PI * 0.5, plane: 0, hp: 12400, maxHp: 12400, drawSize: 820, r: 210 };
  const sys = initZone4BossState(boss, 'a57');
  assert.equal(getAliveZone4Subsystems(boss).length, 4);

  // Destroy all 4 subsystems -> Sputnik Star Empress enrages!
  for (const sub of sys.subsystems) {
    resolveZone4Hit(boss, { explicitSubsystem: sub, dmg: sub.maxHp + 100 });
  }
  assert.equal(sys.enraged, true);
  assert.equal(boss.hp, ZONE4_BOSS_CONFIG.a57.enragedHullHp);

  const player = { x: 200, y: -5800, plane: 0 };
  const launchedTsybins = [];
  let sonicConeFired = false;
  let vtolBlastFired = false;
  const bullets = [];
  sys.tsybinTimer = 0.02;
  sys.sonicConeTimer = 0.02;
  sys.vtolShockTimer = 0.02;
  for (let i = 0; i < 45; i++) {
    stepZone4BossBehavior(boss, {
      dt: 0.08,
      player,
      enemies: [],
      enemyBullets: bullets,
      onSpawnTsybin: (t) => launchedTsybins.push(t),
      onSonicCone: (stage) => { if (stage === 'fire') sonicConeFired = true; },
      onVtolShockRing: (stage) => { if (stage === 'blast') vtolBlastFired = true; }
    });
  }
  assert.ok(launchedTsybins.length >= 1);
  assert.equal(sonicConeFired, true);
  assert.equal(vtolBlastFired, true);
  assert.ok(bullets.length >= 18);
});

test('computeZone4DeathPose transitions cleanly through breakup, splashdown, and wreck_reveal for both Zone 4 titans', () => {
  for (const variant of ['vvp6', 'a57']) {
    const p1 = computeZone4DeathPose({ variant, startX: 100, startY: -5000, angle: 0, elapsed: 1.5 });
    const p2 = computeZone4DeathPose({ variant, startX: 100, startY: -5000, angle: 0, elapsed: 5.5 });
    const p3 = computeZone4DeathPose({ variant, startX: 100, startY: -5000, angle: 0, elapsed: 9.8 });
    assert.equal(p1.phase, 'breakup');
    assert.equal(p2.phase, 'splashdown');
    assert.equal(p3.phase, 'wreck_reveal');
    assert.equal(p3.wreckAlpha, 1);
  }
});
