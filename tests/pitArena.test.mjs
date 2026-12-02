import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PIT_NM_TO_PX,
  PIT_STORM_CONFIG,
  createPitStormState,
  generateOpposingCarriers,
  stepPitStorm,
  isInsidePitStormSafeZone,
  computeStormBurnDps
} from '../src/pit/pitStormSystem.js';
import { CHASE_CARD_BLUEPRINTS, instantiateBlueprintCard } from '../src/pit/chaseCards.js';
import { computeAiPilotInput } from '../src/pit/pitCombatBalance.js';
import { createPitMatchState, stepPitMatch } from '../src/pit/pitArenaEngine.js';

test('Pit storm shrinks cleanly through 4 stages (16 -> 10 -> 5.5 -> 2.4 NM) then wanders smoothly', () => {
  let seed = 42;
  const rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const storm = createPitStormState(rng);

  assert.equal(storm.phase, 'open');
  assert.equal(storm.radiusNM, 16.0);

  // Advance to 0:40 (mid Phase 1 close)
  stepPitStorm(storm, 40, rng);
  assert.equal(storm.phase, 'closing_1');
  assert.ok(storm.radiusNM < 16.0 && storm.radiusNM > 10.0);

  // Advance to 1:10 (mid Phase 2 squeeze)
  stepPitStorm(storm, 30, rng);
  assert.equal(storm.phase, 'closing_2');
  assert.ok(storm.radiusNM < 10.0 && storm.radiusNM > 5.5);

  // Advance to 1:40 (Sudden Death pinch)
  const sdEvs = stepPitStorm(storm, 30, rng);
  assert.equal(storm.phase, 'sudden_death');
  assert.ok(sdEvs.includes('sudden_death'));
  assert.ok(storm.radiusNM < 5.5 && storm.radiusNM >= 2.4);

  // Advance past 1:50 into Wandering Eye and step several frames to confirm center drifts!
  const wEvs = stepPitStorm(storm, 15, rng);
  assert.equal(storm.phase, 'wandering');
  assert.ok(wEvs.includes('wandering'));
  assert.equal(storm.radiusNM, PIT_STORM_CONFIG.suddenDeathRadiusNM);

  const startX = storm.centerX;
  const startY = storm.centerY;
  for (let i = 0; i < 40; i++) stepPitStorm(storm, 0.1, rng);
  const moved = Math.hypot(storm.centerX - startX, storm.centerY - startY);
  assert.ok(moved > 300, `Expected wandering eye to drift across ocean, moved ${moved.toFixed(1)}px`);
});

test('Opposing carriers spawn near opposite sides (~22-23 NM apart) and escalating storm burn halves with titanium_shell', () => {
  const carriers = generateOpposingCarriers(() => 0.25);
  assert.equal(carriers.length, 2);
  const distNM = Math.hypot(carriers[0].x - carriers[1].x, carriers[0].y - carriers[1].y) / PIT_NM_TO_PX;
  assert.ok(distNM >= 20 && distNM <= 24, `Expected opposite carriers ~22-23 NM apart, got ${distNM.toFixed(2)} NM`);

  const base = computeStormBurnDps(0, false);
  const maxDps = computeStormBurnDps(5.0, false);
  const armoredMax = computeStormBurnDps(5.0, true);
  assert.ok(maxDps > base * 2);
  assert.equal(armoredMax, maxDps * 0.5);
});

test('1v1 Pit Arena simulation resolves dogfight, Mach Ghost swap shockwave, flares, and victory cleanly', () => {
  const phantomBp = CHASE_CARD_BLUEPRINTS.find((b) => b.templateId === 'mythic_black_phantom_zero');
  const trashBp = CHASE_CARD_BLUEPRINTS.find((b) => b.templateId === 'trash_leaky_tf30');
  const p1Card = instantiateBlueprintCard(phantomBp, 'dust_roll');
  const p2Card = instantiateBlueprintCard(trashBp, 'dust_roll');

  const match = createPitMatchState({ p1Card, p2Card, rng: () => 0.4 });
  assert.equal(match.status, 'active');
  assert.equal(match.pickups.length, 3);
  assert.equal(isInsidePitStormSafeZone(match.storm, 0, 0), true);

  // Place jets near each other and test Mach Ghost swap shockwave + Flare missile clear
  match.fighters.p1.x = 0; match.fighters.p1.y = 0; match.fighters.p1.invuln = 0;
  match.fighters.p2.x = 120; match.fighters.p2.y = 0; match.fighters.p2.invuln = 0;
  const p2HpBefore = match.fighters.p2.hp;

  // Trigger P1 Mach Ghost altitude swap -> deals shockwave damage and flips altitude to Hard Deck (0)
  stepPitMatch(match, { ix: 1, iy: 0, swap: true }, { ix: -1, iy: 0 }, 0.03, {}, () => 0.4);
  assert.equal(match.fighters.p1.plane, 0);
  assert.ok(match.fighters.p2.hp < p2HpBefore, 'Mach Ghost swap should damage nearby opponent');

  // Drop P2 onto Hard Deck too and simulate dogfight with AI input until splash victory
  match.fighters.p2.plane = 0;
  for (let step = 0; step < 900 && match.status === 'active'; step++) {
    const p1In = computeAiPilotInput(match.fighters.p1, match.fighters.p2, match);
    const p2In = computeAiPilotInput(match.fighters.p2, match.fighters.p1, match);
    stepPitMatch(match, p1In, p2In, 0.04, {}, () => 0.4);
  }
  assert.equal(match.status, 'finished', 'Expected Mythic vs Trash 1v1 duel to finish cleanly');
  assert.equal(match.winnerId, 'p1');
  assert.equal(match.loserId, 'p2');
});
