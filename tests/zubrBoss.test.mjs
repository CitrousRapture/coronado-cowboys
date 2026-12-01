import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ZUBR_BOSS_CONFIG,
  initZubrBossState,
  getAliveZubrSubsystems,
  resolveZubrHit,
  damageZubrSeaMine,
  stepZubrBossBehavior,
  computeZubrDeathPose
} from '../src/engine/zubrBossSystem.js';
import { VLASTITEL_BOSS_CONFIG } from '../src/engine/vlastitelBossSystem.js';
import {
  STAGE_BOSSES,
  SURFACE_BOSSES_OCEAN,
  LEVEL1_EPIC_BOSS_KEYS
} from '../src/data/bosses.js';

function makeZubr(x = 320, y = 0) {
  const e = { x, y, angle: 0, plane: 0, hp: 5800, maxHp: 5800 };
  initZubrBossState(e);
  return e;
}

test('Zone 2 bosses scale up cleanly above Zone 1 with Zubr on Hard Deck and Baba Yaga Vlastitel on Angels 20', () => {
  assert.equal(SURFACE_BOSSES_OCEAN[2].key, 'zubrHovercraft');
  assert.equal(SURFACE_BOSSES_OCEAN[2].drawSize, 480);
  assert.ok(SURFACE_BOSSES_OCEAN[2].drawSize > SURFACE_BOSSES_OCEAN[1].drawSize, 'Zone 2 Zubr is larger than Zone 1 Sokol');
  assert.equal(STAGE_BOSSES[2].drawSize, 520);
  assert.ok(STAGE_BOSSES[2].drawSize > STAGE_BOSSES[1].drawSize, 'Zone 2 Vlastitel is larger than Zone 1 Bear');
  assert.ok(VLASTITEL_BOSS_CONFIG.enrageBannerText.includes('BABA YAGA'));
  assert.ok(ZUBR_BOSS_CONFIG.enrageBannerText.includes('MATRYOSHKA WARLORD'));
  assert.equal(LEVEL1_EPIC_BOSS_KEYS.has('zubrHovercraft'), true);
});

test('initZubrBossState configures Hard Deck assault hovercraft with 3 destructible subsystems', () => {
  const z = makeZubr();
  assert.equal(z.plane, 0);
  assert.equal(z.isSurface, true);
  assert.equal(z.isMultiPartZubr, true);
  assert.equal(z.drawSize, ZUBR_BOSS_CONFIG.drawSize);
  assert.equal(getAliveZubrSubsystems(z).length, 3);
  assert.equal(z.zubrSys.hullProtected, true);
  assert.equal(z.zubrSys.enraged, false);
});

test('resolveZubrHit ricochets hover-skirt hits until all 3 subsystems fall and triggers Matryoshka Warlord enrage', () => {
  const z = makeZubr(0, 0);
  const miss = resolveZubrHit(z, { hitX: 0, hitY: 135, hitRadius: 8, dmg: 250 });
  assert.equal(miss.ricochet, true);
  assert.equal(miss.appliedDmg, 0);

  let lastRes = null;
  for (const s of [...getAliveZubrSubsystems(z)]) {
    lastRes = resolveZubrHit(z, { hitX: s.wx, hitY: s.wy, hitRadius: 20, dmg: 9999, explicitSubsystem: s });
    assert.equal(lastRes.destroyedNow, true);
  }
  assert.equal(lastRes.allSubsystemsDown, true);
  assert.equal(z.zubrSys.enraged, true);
  assert.equal(z.zubrSys.hullProtected, false);
  assert.equal(z.zubrSys.phase, 'matryoshka');

  const hullHit = resolveZubrHit(z, { hitX: 0, hitY: 0, hitRadius: 16, dmg: 420 });
  assert.equal(hullHit.ricochet, false);
  assert.equal(hullHit.target, 'hull');
  assert.equal(hullHit.appliedDmg, 420);
});

test('Bow Assault Ramp deploys Matryoshka Hover-Skiffs and stern 3-fan wash pushes Hard Deck tail-chasers', () => {
  const z = makeZubr(300, 0);
  z.angle = 0; // facing +X, so stern fans blow toward -X!
  z.zubrSys.rampTimer = 0.02;

  const tailChaser = { x: 40, y: 0, plane: 0, r: 14, invuln: 0 };
  const out = stepZubrBossBehavior(z, tailChaser, 0.05, { activeSkiffCount: 0 });
  assert.equal(out.launchSkiffs.length, 2, 'launches a pair of Matryoshka Hover-Skiffs');
  assert.ok(out.fanPushX < 0, 'stern fan wash pushes Hard Deck tail-chaser aft (-X)');

  // Player at Angels 20 feels zero surface fan backblast
  const highAlt = { x: 40, y: 0, plane: 1, r: 14, invuln: 0 };
  const outHigh = stepZubrBossBehavior(z, highAlt, 0.05, { activeSkiffCount: ZUBR_BOSS_CONFIG.maxActiveSkiffs });
  assert.equal(outHigh.fanPushX, 0);
  assert.equal(outHigh.fanPushY, 0);
  assert.equal(outHigh.launchSkiffs.length, 0, 'respects active skiff cap');
});

test('Phase 2 Matryoshka Warlord powerslides fling shootable Contact Sea Mines and fires 140mm Ogon Ring Barrage', () => {
  const z = makeZubr(300, 0);
  for (const s of [...getAliveZubrSubsystems(z)]) {
    resolveZubrHit(z, { hitX: s.wx, hitY: s.wy, dmg: 9999, explicitSubsystem: s });
  }

  // Trigger powerslide -> mines flung
  z.zubrSys.slideTimer = 0.01;
  z.zubrSys.ogonRingTimer = 0.01;
  const player = { x: 0, y: 0, plane: 0, r: 14, invuln: 0 };
  let sawOgonWarn = false;
  let sawOgonBurst = false;
  let sawMines = false;
  for (let i = 0; i < 240; i++) {
    const res = stepZubrBossBehavior(z, player, 1 / 60, { activeSkiffCount: 4 });
    if (res.ogonWarn) sawOgonWarn = true;
    if (res.ogonBurst) sawOgonBurst = true;
    if (z.zubrSys.seaMines.length > 0) sawMines = true;
  }
  assert.equal(sawOgonWarn, true, 'telegraphs 140mm Ogon Ring Barrage');
  assert.equal(sawOgonBurst, true, 'fires 140mm Ogon Ring Barrage');
  assert.equal(sawMines, true, 'powerslide flings Contact Sea Mines');

  // Chain-detonate two mines right next to Zubr -> blasts hull!
  z.zubrSys.seaMines.length = 0;
  const m1 = { id: 101, x: z.x + 80, y: z.y, vx: 0, vy: 0, r: 21, hp: 45, maxHp: 45, life: 10, maxLife: 10, hitFlash: 0 };
  const m2 = { id: 102, x: z.x + 170, y: z.y, vx: 0, vy: 0, r: 21, hp: 45, maxHp: 45, life: 10, maxLife: 10, hitFlash: 0 };
  z.zubrSys.seaMines.push(m1, m2);
  const chain = damageZubrSeaMine(z, m1, 60);
  assert.equal(chain.detonated, true);
  assert.equal(chain.blasts.length, 2);
  assert.equal(chain.totalHullDmg, ZUBR_BOSS_CONFIG.seaMines.hullBlastDamage * 2);
});

test('computeZubrDeathPose transitions through rupture, collapse, and wreck_reveal', () => {
  const seq = { startX: 400, startY: -150, startAngle: 0, duration: ZUBR_BOSS_CONFIG.deathSequence.durationSec };
  assert.equal(computeZubrDeathPose({ ...seq, elapsed: 1.0 }).phase, 'rupture');
  assert.equal(computeZubrDeathPose({ ...seq, elapsed: 4.5 }).phase, 'collapse');
  const end = computeZubrDeathPose({ ...seq, elapsed: 9.4 });
  assert.equal(end.phase, 'wreck_reveal');
  assert.equal(end.wreckAlpha, 1.0);
});
