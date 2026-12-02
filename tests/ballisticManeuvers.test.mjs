import test from 'node:test';
import assert from 'node:assert/strict';
import { AIRCRAFT } from '../src/data/aircraft.js';
import {
  BALLISTIC_MANEUVERS,
  getBallisticManeuver,
  computeBallisticPlan
} from '../src/engine/ballisticManeuverSystem.js';

test('every aircraft has a unique altitude-swap maneuver and only F-14A is named GOING BALLISTIC', () => {
  const names = new Set();
  for (const ac of AIRCRAFT) {
    const m = BALLISTIC_MANEUVERS[ac.id];
    assert.ok(m, `Missing BALLISTIC_MANEUVERS entry for ${ac.id}`);
    assert.ok(m.name && m.shortDesc && m.bannerText, `Incomplete maneuver fields for ${ac.id}`);
    assert.equal(m.shortDesc.includes('—'), false, `No em dashes in shortDesc for ${ac.id}`);
    assert.equal(m.bannerText.includes('—'), false, `No em dashes in bannerText for ${ac.id}`);
    if (ac.id === 'f14') {
      assert.equal(m.name, 'GOING BALLISTIC');
    } else {
      assert.notEqual(m.name, 'GOING BALLISTIC', `Aircraft ${ac.id} must not reuse GOING BALLISTIC`);
    }
    names.add(m.name);
  }
  assert.equal(names.size, AIRCRAFT.length, 'Every aircraft should have a unique altitude-swap maneuver name');
  assert.equal(getBallisticManeuver('unknown_jet').id, 'f14');
});

test('computeBallisticPlan does not trigger when all enemies are outside trigger radius', () => {
  const plan = computeBallisticPlan({
    aircraftId: 'f14',
    player: { x: 0, y: 0, heading: 0, level: 3 },
    enemies: [{ id: 1, x: 240, y: 0, r: 18, hp: 120, plane: 1, type: 'mig28' }],
    enemyBullets: [{ x: 40, y: 0 }],
    nextPlane: 0
  });
  assert.equal(plan.triggered, false);
});

test('F-14A GOING BALLISTIC replaces 999 insta-kill with scaled Mach shockwave, knockback, bullet clear, and gun overclock', () => {
  const mig = { id: 1, x: 50, y: 0, r: 18, hp: 200, plane: 1, type: 'mig28' };
  const boss = { id: 2, x: 0, y: 95, r: 42, hp: 1500, plane: 1, type: 'boss' };
  const plan = computeBallisticPlan({
    aircraftId: 'f14',
    player: { x: 0, y: 0, heading: -Math.PI / 2, level: 3 },
    enemies: [mig, boss],
    enemyBullets: [{ x: 60, y: 0 }, { x: 300, y: 0 }],
    nextPlane: 0
  });

  assert.equal(plan.triggered, true);
  assert.equal(plan.spec.name, 'GOING BALLISTIC');
  assert.equal(plan.hits.length, 2);
  const migHit = plan.hits.find((h) => h.enemy === mig);
  const bossHit = plan.hits.find((h) => h.enemy === boss);
  assert.ok(migHit.dmg >= 90 && migHit.dmg < 250, `Expected balanced scaled dmg, got ${migHit.dmg}`);
  assert.ok(migHit.knockDx > 50, 'Non-boss enemy should receive radial knockback');
  assert.equal(bossHit.knockDx, 0, 'Boss should not be knocked back');
  assert.deepEqual(plan.clearedBulletIndices, [0]);
  assert.ok(plan.playerEffects.overdriveSec >= 1.5);
});

test('per-aircraft altitude-swap maneuvers apply their distinct airframe mechanics', () => {
  const basePlayer = { x: 0, y: 0, heading: 0, level: 4 };
  const closePack = [
    { id: 1, x: 52, y: 0, r: 18, hp: 200, plane: 1, type: 'mig28' },
    { id: 2, x: 85, y: 20, r: 18, hp: 200, plane: 0, isSurface: true, type: 'frigate' },
    { id: 3, x: 110, y: -15, r: 18, hp: 200, plane: 1, type: 'mig28' },
    { id: 4, x: 135, y: 12, r: 18, hp: 200, plane: 1, type: 'mig28' },
    { id: 5, x: 150, y: -30, r: 18, hp: 200, plane: 1, type: 'mig28' }
  ];
  const bullets = [{ x: 50, y: 0 }, { x: 190, y: 0 }, { x: 225, y: 0 }];

  // F/A-18C HIGH-ALPHA SNAP: max 3 targets + extra invuln + surface bonus
  const f18 = computeBallisticPlan({ aircraftId: 'f18', player: basePlayer, enemies: closePack, enemyBullets: bullets, nextPlane: 0 });
  assert.equal(f18.hits.length, 3);
  assert.ok(f18.playerEffects.invulnBonusSec >= 0.3);
  assert.ok(f18.hits[1].dmg > f18.hits[0].dmg, 'Hornet snap should deal bonus damage vs Hard Deck surface targets');

  // A-6E IRON HAND DROP: 3 cluster bombs + hull heal
  const a6 = computeBallisticPlan({ aircraftId: 'a6', player: basePlayer, enemies: closePack, enemyBullets: bullets, nextPlane: 0 });
  assert.equal(a6.clusterBlasts.length, 3);
  assert.ok(a6.playerEffects.hullHeal > 0);

  // F-35B VECTOR FLARE: marks enemies with EOTS (+35% dmg)
  const f35 = computeBallisticPlan({ aircraftId: 'f35', player: basePlayer, enemies: closePack, enemyBullets: bullets, nextPlane: 1 });
  assert.ok(f35.hits.every((h) => h.markDurationSec >= 4.0));

  // F-22A COBRA AMBUSH: max 2 precision targets + 0.85s stealth escape i-frames
  const f22 = computeBallisticPlan({ aircraftId: 'f22', player: basePlayer, enemies: closePack, enemyBullets: bullets, nextPlane: 1 });
  assert.equal(f22.hits.length, 2);
  assert.ok(f22.playerEffects.invulnBonusSec >= 0.8);

  // EA-6B ALQ-99 SURGE: clears bullets out to 240px + EMP jam timer
  const ea6b = computeBallisticPlan({ aircraftId: 'ea6b', player: basePlayer, enemies: closePack, enemyBullets: bullets, nextPlane: 1 });
  assert.equal(ea6b.clearedBulletIndices.length, 3);
  assert.ok(ea6b.playerEffects.empJamSec >= 1.5);

  // SR-71A MACH 3.2 N-WAVE: corridor hits + lateral shove + overdrive
  const sr71 = computeBallisticPlan({ aircraftId: 'sr71', player: basePlayer, enemies: closePack, enemyBullets: bullets, nextPlane: 1 });
  assert.ok(sr71.hits.length >= 3);
  assert.ok(sr71.playerEffects.overdriveSec >= 1.5);

  // S-4 GRAVITY SHIFT: pulls non-boss enemies inward toward player
  const s4 = computeBallisticPlan({ aircraftId: 's4', player: basePlayer, enemies: closePack, enemyBullets: bullets, nextPlane: 1 });
  const farHit = s4.hits.find((h) => h.enemy.id === 3);
  assert.ok(farHit && farHit.knockDx < 0, 'S-4 Gravity Shift should pull distant enemies inward');

  // E-2C ROTODOME PAINT: paints all 5 in pack, fires CAP volley on top 4
  const e2c = computeBallisticPlan({ aircraftId: 'e2c', player: basePlayer, enemies: closePack, enemyBullets: bullets, nextPlane: 1 });
  assert.equal(e2c.hits.length, 5);
  assert.equal(e2c.hits.filter((h) => h.dmg > 0).length, 4);
  assert.equal(e2c.hits.filter((h) => h.markDurationSec >= 5.0).length, 5);

  // S-3B ACTIVE PING: spawns 2 sonobuoy mines + sonar marks
  const s3b = computeBallisticPlan({ aircraftId: 's3b', player: basePlayer, enemies: closePack, enemyBullets: bullets, nextPlane: 0 });
  assert.equal(s3b.sonobuoySpawns.length, 2);
  assert.ok(s3b.hits.every((h) => h.markDurationSec >= 4.0));

  // X-29A CANARD WHIP: max 4 targets + overdrive
  const x29 = computeBallisticPlan({ aircraftId: 'x29', player: basePlayer, enemies: closePack, enemyBullets: bullets, nextPlane: 1 });
  assert.equal(x29.hits.length, 4);
  assert.ok(x29.playerEffects.overdriveSec >= 1.2);

  // AC-130H DANGER CLOSE: clears bullets out to 210px + 105mm HE blast centered on closest enemy
  const ac130 = computeBallisticPlan({ aircraftId: 'ac130', player: basePlayer, enemies: closePack, enemyBullets: bullets, nextPlane: 0 });
  assert.equal(ac130.clusterBlasts.length, 1);
  assert.equal(ac130.clearedBulletIndices.length, 2);
  assert.ok(ac130.hits[0].dmg >= 140);
});
