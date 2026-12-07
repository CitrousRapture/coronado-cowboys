import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createPitBossMatch,
  computeAttackBreakdown,
  resolvePitBossTurn,
  createSeededRng
} from '../src/pitboss/pitBossEngine.js';
import {
  buildPitBossDatasheet,
  PIT_BOSS_LOANER_CARDS
} from '../src/pitboss/pitBossUnits.js';
import { computePitBossAiOrders } from '../src/pitboss/pitBossAi.js';

test('buildPitBossDatasheet maps Pit cards to balanced Battle Value (BV), weapons, and Time-Bending traits', () => {
  for (const card of PIT_BOSS_LOANER_CARDS) {
    const sheet = buildPitBossDatasheet(card);
    assert.ok(sheet.bv >= 150 && sheet.bv <= 750, `${card.aircraftId} BV=${sheet.bv}`);
    assert.ok(sheet.maxHull >= 65 && sheet.maxMove >= sheet.minMove);
    assert.ok(sheet.timeTrait && sheet.timeTrait.id && sheet.timeTrait.name);
    assert.ok(sheet.rulerSpecial && ['line', 'cone', 'circle', 'blink'].includes(sheet.rulerSpecial.kind));
    assert.ok(sheet.weapons.length >= 1);
  }
});

test('resolvePitBossTurn is 100% deterministic and executes Beat 0 EW cones, Beat 1/2 movement, Time-Bending traits, and 2D6 combat', () => {
  const p1Cards = [
    PIT_BOSS_LOANER_CARDS.find((c) => c.aircraftId === 'f14'),
    PIT_BOSS_LOANER_CARDS.find((c) => c.aircraftId === 'e2c')
  ];
  const p2Cards = [
    PIT_BOSS_LOANER_CARDS.find((c) => c.aircraftId === 'f22'),
    PIT_BOSS_LOANER_CARDS.find((c) => c.aircraftId === 'ea6b')
  ];

  const mA = createPitBossMatch({ format: '2v2', p1Cards, p2Cards, seed: 424242 });
  const mB = createPitBossMatch({ format: '2v2', p1Cards, p2Cards, seed: 424242 });

  // Place units closer so Beat 0 cones, Beat 2.5 F-22 ambush, and Beat 3 combat all fire cleanly
  mA.units[0].col = 5; mA.units[0].row = 5; mA.units[0].facing = 0; // F-14
  mA.units[1].col = 3; mA.units[1].row = 4; mA.units[1].facing = 0; // E-2C
  mA.units[2].col = 9; mA.units[2].row = 5; mA.units[2].facing = 3; // F-22
  mA.units[3].col = 11; mA.units[3].row = 6; mA.units[3].facing = 3; // EA-6B

  mB.units[0].col = 5; mB.units[0].row = 5; mB.units[0].facing = 0;
  mB.units[1].col = 3; mB.units[1].row = 4; mB.units[1].facing = 0;
  mB.units[2].col = 9; mB.units[2].row = 5; mB.units[2].facing = 3;
  mB.units[3].col = 11; mB.units[3].row = 6; mB.units[3].facing = 3;

  const p1Orders = {
    units: {
      p1_u0: { destCol: 7, destRow: 5, destFacing: 0, altitude: 1, weaponId: 'sidewinder', targetUnitId: 'p2_u0' },
      p1_u1: { destCol: 4, destRow: 4, destFacing: 0, altitude: 1, useRulerSpecial: true, rulerAngleRad: 0.15 }
    }
  };
  const p2Orders = {
    units: {
      p2_u0: { destCol: 7, destRow: 4, destFacing: 3, altitude: 1, weaponId: 'sidewinder', targetUnitId: 'p1_u0' },
      p2_u1: { destCol: 10, destRow: 6, destFacing: 3, altitude: 1, useRulerSpecial: true, rulerAngleRad: Math.PI }
    }
  };

  const resA = resolvePitBossTurn(mA, p1Orders, p2Orders);
  const resB = resolvePitBossTurn(mB, p1Orders, p2Orders);

  // Bit-identical determinism across Browser & Node server
  assert.deepEqual(resA.replay, resB.replay, 'seeded WEGO turn resolution must be deterministic');
  assert.equal(resA.nextState.turn, 2);

  // Verify Beat 0 AWACS / ECM cones, Initiative roll, Beat 2.5 F-22 Supercruise Ambush, and Beat 3 attacks
  const evts = resA.replay.events;
  assert.ok(evts.some((e) => e.beat === 'BEAT 0' && e.type === 'ruler_cone'), 'Beat 0 recon/EW cones execute first');
  assert.ok(evts.some((e) => e.beat === 'BEAT 0' && e.type === 'initiative'), 'Beat 0 rolls 2D6 round Initiative');
  assert.ok(evts.some((e) => e.beat === 'BEAT 2.5' && e.attackerId === 'p2_u0'), 'F-22 triggers Beat 2.5 Supercruise Ambush');
  assert.ok(evts.some((e) => e.type === 'attack' && e.roll && e.roll.total >= 2 && e.roll.total <= 12), '2D6 attack checks recorded with full dice breakdown');
});

test('computeAttackBreakdown applies BattleTech range, TMM, altitude, AWACS paint, ECM jam, and stealth cloak', () => {
  const m = createPitBossMatch({
    format: '2v2',
    p1Cards: [PIT_BOSS_LOANER_CARDS[0], PIT_BOSS_LOANER_CARDS[2]],
    p2Cards: [
      { id: 'f35_t', aircraftId: 'f35', title: 'F-35 GHOST', rarity: 'classified', weapons: { vulcan: 2, sidewinder: 2 } },
      PIT_BOSS_LOANER_CARDS[7]
    ]
  });
  const f14 = m.units[0];
  const f35 = m.units[2];
  f14.col = 4; f14.row = 5; f14.facing = 0; f14.altitude = 1;
  f35.col = 8; f35.row = 5; f35.facing = 3; f35.altitude = 1; f35.hexesMovedThisTurn = 4;

  const phoenix = f14.weapons.find((w) => w.id === 'phoenix');
  // Unpainted Angels 20 F-35 blocks BVR radar lock via Ghost Vector stealth!
  const blocked = computeAttackBreakdown(f14, f35, phoenix, m.map);
  assert.equal(blocked.valid, false);
  assert.equal(blocked.reason, 'stealth_cloak');

  // E-2C AWACS Paint clears stealth cloak and grants -1 TN!
  f35.statuses.painted = 1;
  const painted = computeAttackBreakdown(f14, f35, phoenix, m.map);
  assert.equal(painted.valid, true);
  assert.ok(painted.modifiers.some((mod) => mod.label === 'AWACS PAINT' && mod.val === -1));
  assert.ok(painted.modifiers.some((mod) => mod.label === 'TMM(4)' && mod.val === 2));
});

test('Tactical AI plays complete multi-turn 2v2 Pit Boss matches cleanly to decision without throwing', () => {
  let state = createPitBossMatch({ format: '2v2', mapTheme: 'hormuz', seed: 1986 });
  const aiRng = createSeededRng(777);

  for (let t = 0; t < 14 && state.status === 'active'; t++) {
    const p1Ord = computePitBossAiOrders(state, 'p1', aiRng);
    const p2Ord = computePitBossAiOrders(state, 'p2', aiRng);
    const { nextState, replay } = resolvePitBossTurn(state, p1Ord, p2Ord);
    assert.ok(replay && Array.isArray(replay.events) && replay.events.length > 0);
    state = nextState;
  }
  assert.ok(state.turn >= 2, 'match advanced multiple rounds cleanly');
  assert.ok(state.combatLog.length >= 6, 'combat log captured structured tabletop events');
});
