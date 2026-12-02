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
  rollFormationPlan,
  attachFormationGroup,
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
