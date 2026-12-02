import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CARD_RARITIES,
  GRAIL_CAPSTONES,
  TACTICAL_EARLY_CARDS,
  createInflightCardMods,
  createInflightCapstones,
  rollCardRarity,
  getCardRerollStatus,
  consumeCardReroll,
  dealInflightCardHand,
  applyInflightCardChoice
} from '../src/engine/inflightCardsSystem.js';

function makePlayer(hp = 100, maxHp = 100) {
  return {
    hp,
    maxHp,
    weapons: { vulcan: 1, flares: 0, sweep: 0, sidewinder: 0, wingman: 0 },
    cardMods: createInflightCardMods(),
    capstones: createInflightCapstones(),
    cardRerollsFree: 2,
    cardRerollsPaid: 0
  };
}

const CORE_EARLY = [
  { id: 'vulcan', name: 'M61A1 Vulcan', icon: 'vulcan', tag: 'GUNS ZONE', maxLvl: 5, desc: (l) => `Lvl ${l + 1}` },
  { id: 'hull', name: 'F-14 Airframe', icon: 'hull', tag: 'REPAIR', maxLvl: 99, desc: () => 'Repair' },
  { id: 'flares', name: 'ALE-39 Flares', icon: 'flares', tag: 'DEFENSE', maxLvl: 5, desc: (l) => `Lvl ${l + 1}` },
  { id: 'sweep', name: 'Wing Sweep', icon: 'sweep', tag: 'AGILITY', maxLvl: 5, desc: (l) => `Lvl ${l + 1}` }
];

test('dealInflightCardHand expands early Guns-Only F-14 pool beyond 4 cards and gates Munitions Grail', () => {
  const p = makePlayer(100, 100);
  const seenIds = new Set();
  for (let i = 0; i < 40; i++) {
    const hand = dealInflightCardHand({ coreCandidates: CORE_EARLY, player: p, missilesFitted: false });
    assert.equal(hand.length, 3);
    for (const c of hand) {
      seenIds.add(c.id);
      assert.notEqual(c.id, 'grail_alpha_dominance', 'Munitions Grail must stay gated until Munitions fitted');
    }
  }
  assert.ok(seenIds.size >= 8, `Expected rich early card variety (>=8 distinct cards), got ${seenIds.size}`);
  assert.ok(TACTICAL_EARLY_CARDS.length >= 6);
});

test('Smart Hull card morphs into Titanium Armor Plating when player is above 85% HP', () => {
  const healthy = makePlayer(96, 100);
  const damaged = makePlayer(50, 100);
  const hullOnly = [CORE_EARLY[1]];
  const tacticalIds = TACTICAL_EARLY_CARDS.map((t) => t.id);

  const healthyHand = dealInflightCardHand({ coreCandidates: hullOnly, player: healthy, missilesFitted: false, prevCardIds: tacticalIds, rng: () => 0.2 });
  const healthyHull = healthyHand.find((c) => c.id === 'hull');
  assert.ok(healthyHull, 'Expected hull card in hand');
  assert.equal(healthyHull.kind, 'hull_armor');
  assert.match(healthyHull.name, /Armor Plating/i);

  const damagedHand = dealInflightCardHand({ coreCandidates: hullOnly, player: damaged, missilesFitted: false, prevCardIds: tacticalIds, rng: () => 0.2 });
  const damagedHull = damagedHand.find((c) => c.id === 'hull');
  assert.ok(damagedHull, 'Expected hull card in hand');
  assert.equal(damagedHull.kind, 'hull_repair');
});

test('Re-Roll consumes 2 free rolls first, then scales cargo credit cost cleanly', () => {
  const p = makePlayer();
  const cargo = { credits: 100 };
  assert.equal(getCardRerollStatus(p, cargo.credits).freeLeft, 2);
  assert.equal(consumeCardReroll(p, cargo), true);
  assert.equal(consumeCardReroll(p, cargo), true);
  assert.equal(cargo.credits, 100);

  // 3rd roll costs 35 CR
  assert.equal(getCardRerollStatus(p, cargo.credits).nextCost, 35);
  assert.equal(consumeCardReroll(p, cargo), true);
  assert.equal(cargo.credits, 65);

  // 4th roll costs 50 CR
  assert.equal(getCardRerollStatus(p, cargo.credits).nextCost, 50);
  assert.equal(consumeCardReroll(p, cargo), true);
  assert.equal(cargo.credits, 15);

  // 5th roll costs 65 CR -> insufficient credits
  assert.equal(getCardRerollStatus(p, cargo.credits).canReroll, false);
  assert.equal(consumeCardReroll(p, cargo), false);
});

test('Applying Grail Capstones sets player.capstones flags and boosts sortie modifiers', () => {
  const p = makePlayer(40, 100);
  for (const grail of GRAIL_CAPSTONES) {
    const res = applyInflightCardChoice(p, { id: grail.id, kind: 'grail', isGrail: true, grail, rarity: CARD_RARITIES.topgun });
    assert.equal(res.isGrail, true);
    assert.equal(p.capstones[grail.capstoneSlot], grail.capstoneKey);
  }
  assert.ok(p.cardMods.gunDmgBonus >= 0.40);
  assert.ok(p.cardMods.gunSplashR >= 58);
  assert.ok(p.cardMods.speedBonus >= 0.25);
  assert.equal(p.hp, p.maxHp);
  assert.equal(p.cardMods.munitionBonusVolley, 1);
});

test('rollCardRarity lifts rare odds at high Ace Streak and Threat Zone', () => {
  // Deterministic high roll right inside Top Gun tail
  const lowStreak = rollCardRarity({ aceStreak: 0, threatLvl: 1, rng: () => 0.99 });
  const highStreak = rollCardRarity({ aceStreak: 10, threatLvl: 4, rng: () => 0.94 });
  assert.equal(lowStreak.id, 'topgun');
  assert.equal(highStreak.id, 'topgun');
});
