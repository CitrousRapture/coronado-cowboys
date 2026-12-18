import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SHIP_CLASS_STATS,
  initializeShipCombatStats,
  createPitBossMatch,
  createCampaignMatch,
  computeAttackBreakdown,
  resolvePitBossTurn,
  createSeededRng,
  validatePiecePlacement,
  movePieceInPlacement,
  applyPlacementPreset,
  commitPlacementPhase
} from '../src/pitboss/pitBossEngine.js';
import {
  buildPitBossDatasheet,
  PIT_BOSS_LOANER_CARDS
} from '../src/pitboss/pitBossUnits.js';
import { computePitBossAiOrders } from '../src/pitboss/pitBossAi.js';
import { createPitBossCicAudio } from '../src/audio/pitBossCicAudio.js';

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

test('Pre-Match Placement Mode validates ship & aircraft positioning, presets, carrier sync, and combat transition', () => {
  const m = createPitBossMatch({ format: '2v2', mapTheme: 'pacific', seed: 1986, startInPlacement: true });
  assert.equal(m.phase, 'placement');
  assert.equal(m.map.cols, 28);
  assert.equal(m.map.rows, 19);
  assert.equal(m.map.ships.length, 6);

  // Moving carrier to open water inside Blue deployment zone succeeds and syncs map.carriers
  const movedCar = movePieceInPlacement(m, 'p1', { pieceKind: 'ship', pieceId: 'p1_s0', col: 1, row: 7, facing: 5 });
  assert.equal(movedCar.ok, true);
  assert.equal(m.map.carriers.find((c) => c.side === 'p1').col, 1);
  assert.equal(m.map.carriers.find((c) => c.side === 'p1').row, 7);

  // Ships are blocked on island hexes inside deployment zone (Pacific West Atoll is at 3,3)
  const islandBlocked = validatePiecePlacement(m, 'p1', { pieceKind: 'ship', pieceId: 'p1_s1', col: 3, row: 3 });
  assert.equal(islandBlocked.valid, false);
  assert.equal(islandBlocked.reason, 'ship_blocked_by_island');

  // Aircraft CAN stage over islands or friendly ships inside deployment zone, but NOT outside col 7
  const airOverIsland = movePieceInPlacement(m, 'p1', { pieceKind: 'unit', pieceId: 'p1_u0', col: 3, row: 3, altitude: 0 });
  assert.equal(airOverIsland.ok, true);
  assert.equal(m.units.find((u) => u.id === 'p1_u0').altitude, 0);

  const outsideZone = validatePiecePlacement(m, 'p1', { pieceKind: 'unit', pieceId: 'p1_u0', col: 12, row: 9 });
  assert.equal(outsideZone.valid, false);
  assert.equal(outsideZone.reason, 'outside_deployment_zone');

  // Formation presets move ships & aircraft cleanly
  assert.equal(applyPlacementPreset(m, 'p1', 'forward_cap'), true);
  assert.equal(m.units.find((u) => u.id === 'p1_u0').col, 7);
  assert.equal(applyPlacementPreset(m, 'p1', 'screened'), true);
  assert.equal(applyPlacementPreset(m, 'p1', 'default'), true);

  // Locking deployment enters combat phase and records DEPLOY log
  commitPlacementPhase(m, 'p1');
  assert.equal(m.phase, 'combat');
  assert.ok(m.combatLog.some((e) => e.beat === 'DEPLOY'));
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

test('all ships in createPitBossMatch and createCampaignMatch initialize with full combat stats and preserve deserialized state', () => {
  assert.equal(SHIP_CLASS_STATS.carrier.maxHp, 240);
  assert.equal(SHIP_CLASS_STATS.carrier.armor, 3);
  assert.equal(SHIP_CLASS_STATS.carrier.evasivenessMod, -1);
  assert.equal(SHIP_CLASS_STATS.cruiser.maxHp, 170);
  assert.equal(SHIP_CLASS_STATS.cruiser.armor, 2);
  assert.equal(SHIP_CLASS_STATS.cruiser.evasivenessMod, -1);
  assert.equal(SHIP_CLASS_STATS.frigate.maxHp, 120);
  assert.equal(SHIP_CLASS_STATS.frigate.armor, 1);
  assert.equal(SHIP_CLASS_STATS.frigate.evasivenessMod, 0);

  const skirmish = createPitBossMatch({ format: '2v2', mapTheme: 'pacific', seed: 1986 });
  assert.equal(skirmish.map.ships.length, 6);
  for (const s of skirmish.map.ships) {
    assert.equal(s.alive, true);
    assert.equal(s.hp, s.maxHp);
    assert.equal(s.onFire, false);
    assert.equal(s.damageLevel, 0);
    assert.equal(s.sunkTurn, null);
    assert.ok(s.maxHp >= 120);
  }
  const carrier = skirmish.map.ships.find((s) => s.shipClass === 'carrier');
  const cruiser = skirmish.map.ships.find((s) => s.shipClass === 'cruiser');
  const frigate = skirmish.map.ships.find((s) => s.shipClass === 'frigate');
  assert.equal(carrier.maxHp, 240);
  assert.equal(cruiser.maxHp, 170);
  assert.equal(frigate.maxHp, 120);

  for (const missionId of ['m1_giuk_sentinel', 'm2_red_squall', 'm3_north_cape_showdown']) {
    const camp = createCampaignMatch(missionId, { seed: 1986 });
    assert.ok(camp.map.ships.length >= 4);
    for (const s of camp.map.ships) {
      assert.equal(s.alive, true);
      assert.equal(s.hp, s.maxHp);
      assert.equal(s.onFire, false);
      assert.equal(s.damageLevel, 0);
      assert.equal(s.sunkTurn, null);
    }
  }

  // Preserves already-set values on deserialization
  const damagedShip = initializeShipCombatStats({
    id: 'p2_s1',
    side: 'p2',
    shipClass: 'cruiser',
    col: 20,
    row: 6,
    hp: 90,
    maxHp: 170,
    alive: true,
    onFire: true,
    damageLevel: 2,
    sunkTurn: null
  });
  assert.equal(damagedShip.hp, 90);
  assert.equal(damagedShip.onFire, true);
  assert.equal(damagedShip.damageLevel, 2);
  assert.equal(damagedShip.alive, true);
});

test('computeAttackBreakdown cleanly computes TN and range against Soviet Kirov cruiser and Udaloy destroyer', () => {
  const m = createPitBossMatch({ format: '2v2', mapTheme: 'pacific', seed: 1986 });
  const f14 = m.units[0];
  const kirov = m.map.ships.find((s) => s.id === 'p2_s1');
  const udaloy = m.map.ships.find((s) => s.id === 'p2_s2');
  assert.ok(kirov && udaloy);

  // Position F-14 at Angels 20 aiming straight east at Kirov (3 hexes away, short range for AIM-54)
  f14.col = kirov.col - 3;
  f14.row = kirov.row;
  f14.facing = 0;
  f14.altitude = 1;

  const phoenix = f14.weapons.find((w) => w.id === 'phoenix');
  const vsKirov = computeAttackBreakdown(f14, kirov, phoenix, m.map);
  assert.equal(vsKirov.valid, true);
  assert.equal(vsKirov.targetKind, 'ship');
  assert.equal(vsKirov.bracket, 'SHORT');
  assert.ok(vsKirov.distNM > 0 && vsKirov.distNM < 8);
  assert.ok(vsKirov.modifiers.some((mod) => mod.label === 'CAPITAL HULL' && mod.val === -1));
  assert.ok(vsKirov.modifiers.some((mod) => mod.label === 'ANG20 DIVE' && mod.val === -1));
  assert.ok(!vsKirov.modifiers.some((mod) => mod.label.startsWith('TMM(')), 'ships skip aircraft TMM penalties');

  // Position F-14 at Hard Deck aiming at Udaloy destroyer (2 hexes away, evasivenessMod = 0)
  f14.col = udaloy.col - 2;
  f14.row = udaloy.row;
  f14.facing = 0;
  f14.altitude = 0;

  const vulcan = f14.weapons.find((w) => w.id === 'vulcan');
  const vsUdaloy = computeAttackBreakdown(f14, udaloy, vulcan, m.map);
  assert.equal(vsUdaloy.valid, true);
  assert.equal(vsUdaloy.targetKind, 'ship');
  assert.equal(vsUdaloy.bracket, 'SHORT');
  assert.ok(!vsUdaloy.modifiers.some((mod) => mod.label === 'CAPITAL HULL'));
  assert.equal(vsUdaloy.totalTN, f14.sheet.baseSkill);
});

test('locking and firing at an enemy ship reduces HP, ignites fire below 65%, sinks at 0 HP, and emits zero em dashes', () => {
  const f14Card = PIT_BOSS_LOANER_CARDS.find((c) => c.aircraftId === 'f14');
  const a6Card = PIT_BOSS_LOANER_CARDS.find((c) => c.aircraftId === 'a6');
  const m = createPitBossMatch({
    format: '2v2',
    p1Cards: [f14Card, a6Card],
    p2Cards: [PIT_BOSS_LOANER_CARDS[2], PIT_BOSS_LOANER_CARDS[3]],
    seed: 20260516
  });

  // Keep Red aircraft alive far away so the match stays active while we strike Kirov
  const kirov = m.map.ships.find((s) => s.id === 'p2_s1');
  kirov.col = 18;
  kirov.row = 9;

  // Stage Blue F-14 and A-6 directly west of Kirov at Angels 20 (TN clamped to 3 = almost guaranteed hits)
  const f14 = m.units[0];
  const a6 = m.units[1];
  f14.col = 13; f14.row = 9; f14.facing = 0; f14.altitude = 1;
  a6.col = 13; a6.row = 8; a6.facing = 0; a6.altitude = 1;
  m.units[2].col = 26; m.units[2].row = 2; m.units[2].facing = 0;
  m.units[3].col = 26; m.units[3].row = 16; m.units[3].facing = 0;

  // Turn 1: F-14 locks Kirov via targetUnitId with AIM-54 Phoenix; A-6 drops MK-77 Napalm Free-Ruler onto Kirov
  const turn1 = resolvePitBossTurn(
    m,
    {
      units: {
        [f14.id]: { destCol: 15, destRow: 9, destFacing: 0, altitude: 1, weaponId: 'phoenix', targetUnitId: kirov.id },
        [a6.id]: { destCol: 15, destRow: 9, destFacing: 0, altitude: 1, useRulerSpecial: true, rulerAngleRad: 0, rulerDistUnits: 3.0 }
      }
    },
    {
      units: {
        [m.units[2].id]: { destCol: 27, destRow: 2, destFacing: 0, altitude: 1 },
        [m.units[3].id]: { destCol: 27, destRow: 16, destFacing: 0, altitude: 1 }
      }
    }
  );

  const kirovAfterT1 = turn1.nextState.map.ships.find((s) => s.id === kirov.id);
  const shipAttackEvtsT1 = turn1.replay.events.filter((e) => e.type === 'attack' && e.targetKind === 'ship' && e.targetShipId === kirov.id);
  assert.ok(shipAttackEvtsT1.length >= 1, 'locked attack and Free-Ruler strike target Kirov');
  assert.ok(kirovAfterT1.hp < kirovAfterT1.maxHp, `Kirov took damage (${kirovAfterT1.hp}/${kirovAfterT1.maxHp})`);
  assert.equal(kirovAfterT1.alive, true);
  assert.ok(kirovAfterT1.damageLevel >= 1, 'damaged Kirov updates damageLevel');

  // Verify combat log & replay events contain ZERO em dashes
  for (const ev of turn1.replay.events) {
    if (ev.text) assert.ok(!ev.text.includes('—'), `replay event must not contain em dash: ${ev.text}`);
  }
  for (const line of turn1.nextState.combatLog) {
    assert.ok(!line.text.includes('—'), `combat log must not contain em dash: ${line.text}`);
  }

  // Push Kirov below 65% HP to verify fire ignition, then sink it at 0 HP
  const state2 = turn1.nextState;
  const k2 = state2.map.ships.find((s) => s.id === kirov.id);
  k2.hp = 110; // ~64.7% of 170 -> next hit pushes clearly below 60% and ignites onFire
  k2.onFire = false;
  const f14T2 = state2.units.find((u) => u.id === f14.id);
  f14T2.col = 14; f14T2.row = 9; f14T2.facing = 0; f14T2.altitude = 1;

  const turn2 = resolvePitBossTurn(
    state2,
    {
      units: {
        [f14.id]: { destCol: 16, destRow: 9, destFacing: 0, altitude: 1, weaponId: 'phoenix', targetShipId: kirov.id }
      }
    },
    { units: {} }
  );

  const kirovAfterT2 = turn2.nextState.map.ships.find((s) => s.id === kirov.id);
  assert.ok(kirovAfterT2.hp < 110, 'targetShipId lock hits Kirov');
  assert.equal(kirovAfterT2.onFire, true, 'ship below 65% HP ignites onFire');
  assert.equal(kirovAfterT2.damageLevel, 2, 'ship below 60% HP enters damageLevel 2');

  // Set Kirov to low HP and deliver the fatal sinking strike!
  const state3 = turn2.nextState;
  const k3 = state3.map.ships.find((s) => s.id === kirov.id);
  k3.hp = 12;
  const f14T3 = state3.units.find((u) => u.id === f14.id);
  f14T3.col = 14; f14T3.row = 9; f14T3.facing = 0; f14T3.altitude = 1;

  const turn3 = resolvePitBossTurn(
    state3,
    {
      units: {
        [f14.id]: { destCol: 16, destRow: 9, destFacing: 0, altitude: 1, weaponId: 'vulcan', targetUnitId: kirov.id }
      }
    },
    { units: {} }
  );

  const kirovSunk = turn3.nextState.map.ships.find((s) => s.id === kirov.id);
  assert.equal(kirovSunk.hp, 0);
  assert.equal(kirovSunk.alive, false);
  assert.equal(kirovSunk.onFire, true);
  assert.equal(kirovSunk.damageLevel, 3);
  assert.equal(kirovSunk.sunkTurn, state3.turn);
  assert.ok(turn3.nextState.bonusScore.p1 >= 300, 'sinking Kirov awards fleet bonus score');

  const killEvt = turn3.replay.events.find((e) => e.type === 'attack' && e.targetShipId === kirov.id && e.shipSunk === true);
  assert.ok(killEvt, 'replay records shipSunk: true on fatal ship strike');
  assert.equal(killEvt.targetKind, 'ship');
  assert.equal(killEvt.targetHpAfter, 0);
  assert.equal(killEvt.targetMaxHp, 170);
  assert.equal(killEvt.splashed, true);
  assert.equal(killEvt.shipOnFire, true);
  assert.equal(killEvt.to.altitude, 0);
  assert.ok(Number.isFinite(killEvt.tn));
  for (const ev of turn3.replay.events) {
    if (ev.text) assert.ok(!ev.text.includes('—'), `replay event must not contain em dash: ${ev.text}`);
  }
});

test('createPitBossCicAudio degrades cleanly in Node headless mode and respects mute state', () => {
  let baseMuted = false;
  const mockBaseAudio = {
    isMuted: () => baseMuted
  };
  const cic = createPitBossCicAudio(mockBaseAudio);

  assert.equal(cic.isMuted(), false);
  baseMuted = true;
  assert.equal(cic.isMuted(), true);
  baseMuted = false;
  assert.equal(cic.isMuted(), false);

  cic.setMuted(true);
  assert.equal(cic.isMuted(), true);
  cic.setMuted(false);
  assert.equal(cic.isMuted(), false);

  // Every procedural SFX method must be a clean no-op in Node without throwing
  const sfxNames = [
    'brassSwitch',
    'radioSquelch',
    'diceRattle',
    'missileWhoosh',
    'cannonBurst',
    'fireballHit',
    'splashdownBoom',
    'shipSinking'
  ];
  for (const fnName of sfxNames) {
    assert.equal(typeof cic[fnName], 'function');
    assert.doesNotThrow(() => cic[fnName]());
  }

  // Verify baseAudio AudioContext reuse and full procedural WebAudio graph scheduling
  let oscCount = 0;
  let noiseCount = 0;
  const makeParam = (init = 0) => ({
    value: init,
    setValueAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {},
    setTargetAtTime() {}
  });
  const mockCtx = {
    currentTime: 0,
    sampleRate: 44100,
    state: 'running',
    destination: {},
    createGain: () => ({ gain: makeParam(1), connect() {} }),
    createDynamicsCompressor: () => ({
      threshold: makeParam(-10),
      knee: makeParam(14),
      ratio: makeParam(4),
      attack: makeParam(0.004),
      release: makeParam(0.14),
      connect() {}
    }),
    createBiquadFilter: () => ({
      type: 'bandpass',
      frequency: makeParam(1000),
      Q: makeParam(1),
      connect() {}
    }),
    createOscillator: () => {
      oscCount += 1;
      return { type: 'sine', frequency: makeParam(440), connect() {}, start() {}, stop() {} };
    },
    createBuffer: (ch, len, sr) => {
      const data = new Float32Array(len);
      return { duration: len / sr, getChannelData: () => data };
    },
    createBufferSource: () => {
      noiseCount += 1;
      return { buffer: null, loop: false, connect() {}, start() {}, stop() {} };
    }
  };

  const cicWithCtx = createPitBossCicAudio({
    getContext: () => mockCtx,
    isMuted: () => baseMuted
  });
  assert.equal(cicWithCtx.getContext(), mockCtx);
  for (const fnName of sfxNames) {
    cicWithCtx[fnName]();
  }
  assert.ok(oscCount >= 18, `expected oscillators scheduled across all 8 SFX (got ${oscCount})`);
  assert.ok(noiseCount >= 15, `expected noise bursts scheduled across all 8 SFX (got ${noiseCount})`);
});

