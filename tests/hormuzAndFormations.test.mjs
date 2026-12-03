import test from 'node:test';
import assert from 'node:assert/strict';

import { MAPS, ARCADE_MAPS, THEATER_PALETTES } from '../src/data/theaters.js';
import {
  HORMUZ_ISLANDS,
  HORMUZ_OIL_RIGS,
  HORMUZ_SHIPPING_LANE,
  isHormuzOceanAt
} from '../src/data/hormuzGeo.js';
import {
  FORMATION_PATTERNS,
  FORMATION_TUNING,
  rollFormationPlan,
  attachFormationGroup,
  isFormationLeaderActive,
  computeFormationSlotWorldPos,
  stepFormationWingmanSteering
} from '../src/engine/formationSystem.js';

test('Arcade Mode uses the focused 3-level roster (Indian Ocean, Strait of Hormuz, Area 51) without breaking Story Mode MAPS indices', () => {
  assert.equal(ARCADE_MAPS.length, 3);
  assert.deepEqual(ARCADE_MAPS.map((m) => m.id), ['indian_ocean', 'persian_gulf', 'area51']);
  assert.equal(MAPS[ARCADE_MAPS[1].mapIdx].theme, 'hormuz');
  assert.equal(MAPS[ARCADE_MAPS[1].mapIdx].usesRingZones, false);
  assert.ok(THEATER_PALETTES.hormuz);

  // Story Mode hardcoded indices stay intact!
  assert.equal(MAPS[0].id, 'indian_ocean');
  assert.equal(MAPS[1].id, 'coronado');
  assert.equal(MAPS[2].id, 'miramar');
  assert.equal(MAPS[4].id, 'china_lake');
  assert.equal(MAPS[5].id, 'area51');
});

test('Strait of Hormuz geography keeps staging basin, oil rigs, and curved shipping lane in water while marking Iran, Oman, and islands as land', () => {
  // Carrier staging area & shipping lane waypoints are navigable Gulf ocean
  assert.equal(isHormuzOceanAt(0, 0), true);
  for (const wp of HORMUZ_SHIPPING_LANE) {
    assert.equal(isHormuzOceanAt(wp.x, wp.y), true, `shipping waypoint (${wp.x}, ${wp.y}) must be open water`);
  }
  for (const rig of HORMUZ_OIL_RIGS) {
    assert.equal(isHormuzOceanAt(rig.x, rig.y), true, `oil rig ${rig.id} must sit offshore in water`);
  }

  // Northern Iranian coast, Southern Musandam Peninsula, and all 5 islands are land
  assert.equal(isHormuzOceanAt(2000, -4200), false, 'Iranian coast is land');
  assert.equal(isHormuzOceanAt(3500, 3200), false, 'Musandam peninsula is land');
  for (const isl of HORMUZ_ISLANDS) {
    assert.equal(isHormuzOceanAt(isl.cx, isl.cy), false, `island ${isl.id} center is land`);
  }
});

test('rollFormationPlan blends solo spawns with domain-appropriate formations and respects cap & cooldown scaling', () => {
  // Deterministic RNG < 0.38 yields solo spawn
  const solo = rollFormationPlan({ plane: 1, onOcean: true, threatLvl: 2, remainingCap: 10, rng: () => 0.1 });
  assert.equal(solo.isFormation, false);
  assert.equal(solo.count, 1);

  // Deterministic RNG > 0.45 yields formation
  const airSq = rollFormationPlan({ plane: 1, onOcean: true, threatLvl: 3, remainingCap: 10, rng: () => 0.72 });
  assert.equal(airSq.isFormation, true);
  assert.equal(airSq.pattern.domain, 'air');
  assert.ok(airSq.count >= 2 && airSq.count <= 4);
  assert.ok(airSq.cooldownMult > 1.0);

  const navalGrp = rollFormationPlan({ plane: 0, onOcean: true, threatLvl: 2, remainingCap: 10, rng: () => 0.72 });
  assert.equal(navalGrp.isFormation, true);
  assert.equal(navalGrp.pattern.domain, 'naval');

  const armorCol = rollFormationPlan({ plane: 0, onOcean: false, threatLvl: 2, remainingCap: 10, rng: () => 0.72 });
  assert.equal(armorCol.isFormation, true);
  assert.equal(armorCol.pattern.domain, 'armor');

  // Remaining cap of 2 restricts air formation to pair2 (size 2)
  const capped = rollFormationPlan({ plane: 1, onOcean: true, threatLvl: 3, remainingCap: 2, rng: () => 0.72 });
  assert.equal(capped.isFormation, true);
  assert.equal(capped.count, 2);
});

test('Formation wingmen smoothly track leader slots and break formation when leader dies or on close player merge', () => {
  const leader = { id: 1, x: 500, y: 0, angle: 0, plane: 1, hp: 100, speed: 120, turnSign: 1, maneuver: 'bankingPass', isSurface: false };
  const w1 = { id: 2, x: 0, y: 0, angle: 0, plane: 1, hp: 100, speed: 120, isSurface: false };
  const w2 = { id: 3, x: 0, y: 0, angle: 0, plane: 1, hp: 100, speed: 120, isSurface: false };
  attachFormationGroup(FORMATION_PATTERNS.vic3, leader, [w1, w2]);

  const expected1 = computeFormationSlotWorldPos(leader, FORMATION_PATTERNS.vic3.slots[1]);
  assert.equal(w1.x, expected1.x);
  assert.equal(w1.y, expected1.y);

  // Move leader forward; wingman steers smoothly toward updated slot while player is far away
  leader.x += 90;
  const farPlayer = { x: -1200, y: -1200, plane: 1 };
  const held = stepFormationWingmanSteering(w1, { dt: 0.1, player: farPlayer });
  assert.equal(held, true);
  assert.ok(w1.x > expected1.x, 'wingman advances with leader');

  // Close player merge breaks w1 out of formation cleanly
  const closePlayer = { x: w1.x + 80, y: w1.y, plane: 1 };
  const heldOnMerge = stepFormationWingmanSteering(w1, { dt: 0.1, player: closePlayer });
  assert.equal(heldOnMerge, false);
  assert.equal(w1.formation, null);

  // Leader kill breaks w2 out of formation cleanly
  leader.hp = 0;
  const heldAfterLeaderKill = stepFormationWingmanSteering(w2, { dt: 0.1, player: farPlayer });
  assert.equal(heldAfterLeaderKill, false);
  assert.equal(w2.formation, null);
});

test('Wing-Lock keeps Finger-4 inside and outside wingmen locked to slots and parallel heading through a 90-degree bank', () => {
  const leader = { id: 10, x: 0, y: 0, angle: -Math.PI * 0.5, plane: 1, hp: 140, speed: 150, turnSign: 1, maneuver: 'bankingPass', isSurface: false };
  const wingmen = [11, 12, 13].map((id) => ({ id, x: 0, y: 0, angle: -Math.PI * 0.5, plane: 1, hp: 140, speed: 150, isSurface: false }));
  attachFormationGroup(FORMATION_PATTERNS.finger4, leader, wingmen);
  assert.equal(isFormationLeaderActive(leader), true);

  const farPlayer = { x: -3000, y: -3000, plane: 1 };
  const dt = 1 / 60;
  for (let f = 0; f < 60; f++) {
    leader.angle += FORMATION_TUNING.leaderAirMaxTurnRate * dt;
    leader.x += Math.cos(leader.angle) * leader.speed * dt;
    leader.y += Math.sin(leader.angle) * leader.speed * dt;
    for (const wm of wingmen) {
      const held = stepFormationWingmanSteering(wm, { dt, player: farPlayer });
      assert.equal(held, true);
    }
  }

  for (let i = 0; i < wingmen.length; i++) {
    const wm = wingmen[i];
    const target = computeFormationSlotWorldPos(leader, FORMATION_PATTERNS.finger4.slots[i + 1]);
    const slotErr = Math.hypot(wm.x - target.x, wm.y - target.y);
    let angDiff = wm.angle - leader.angle;
    while (angDiff > Math.PI) angDiff -= Math.PI * 2;
    while (angDiff < -Math.PI) angDiff += Math.PI * 2;
    assert.ok(slotErr < 14, `wingman #${i + 2} drifted ${slotErr.toFixed(1)}px off slot during 90-deg bank`);
    assert.ok(Math.abs(angDiff) < 0.16, `wingman #${i + 2} heading drifted ${angDiff.toFixed(3)} rad from Flight Lead`);
  }
});

test('Synchronized squadron break splits all wingmen together into opposing flank turns on merge or leader damage', () => {
  const leader = { id: 20, x: 500, y: 0, angle: 0, plane: 1, hp: 150, speed: 140, turnSign: 1, isSurface: false };
  const leftW = { id: 21, x: 0, y: 0, angle: 0, plane: 1, hp: 150, speed: 140, isSurface: false };
  const rightW = { id: 22, x: 0, y: 0, angle: 0, plane: 1, hp: 150, speed: 140, isSurface: false };
  attachFormationGroup(FORMATION_PATTERNS.vic3, leader, [leftW, rightW]);

  // Damage Flight Lead below 80% HP -> synchronized defensive break!
  leader.hp = 100;
  const farPlayer = { x: -2000, y: -2000, plane: 1 };
  const held = stepFormationWingmanSteering(leftW, { dt: 1 / 60, player: farPlayer });
  assert.equal(held, false);
  assert.equal(isFormationLeaderActive(leader), false);
  assert.equal(leftW.formation, null);
  assert.equal(rightW.formation, null);
  assert.equal(leftW.turnSign, -1, 'port wingman breaks left');
  assert.equal(rightW.turnSign, 1, 'starboard wingman breaks right');
  assert.ok(leftW.angle < 0 && rightW.angle > 0, 'opposing break yaw fans squadron outward');
});
