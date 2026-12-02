import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MINT_PORTRAIT_CHOICES,
  MINT_FINISH_CHOICES,
  MINT_MOTTO_CHOICES,
  rollSkipMintGrade,
  randomizeMintCustomization,
  createCoffeeBalanceState,
  stepCoffeeBalance,
  computeCoffeeMintGrade
} from '../src/pit/mintCeremony.js';
import {
  computeTrophyMintBonus,
  computeArenaCombatStats,
  mintCardFromSortieSnapshot,
  getCardCrushDust
} from '../src/pit/cardSchema.js';

test('Air Boss Coffee Balance rewards skilled counter-tilting with high Mint Grades and finishes cleanly when left idle', () => {
  // Skilled active balancing tracks angle back toward 0
  const skilled = createCoffeeBalanceState();
  let sawGust = false;
  let lastRes = null;
  for (let i = 0; i < 420; i++) {
    const steer = Math.max(-1, Math.min(1, -skilled.angle * 3.8 - skilled.angVel * 0.65));
    lastRes = stepCoffeeBalance(skilled, 1 / 60, steer);
    if (lastRes.gustStarted) sawGust = true;
    if (lastRes.done) break;
  }
  assert.equal(sawGust, true, 'scheduled tower shockwave gusts fire during the balance run');
  assert.equal(skilled.done, true, 'completes cleanly within 6.5s');
  assert.ok(skilled.finalGrade >= 4, `skilled balance earns Grade 4+ (got G${skilled.finalGrade}, ${skilled.finalScore}%)`);

  // Idle player spills and lands in lower grade without crashing
  const idle = createCoffeeBalanceState();
  for (let i = 0; i < 420; i++) {
    const res = stepCoffeeBalance(idle, 1 / 60, 0);
    if (res.done) break;
  }
  assert.equal(idle.done, true);
  assert.ok(idle.finalGrade < skilled.finalGrade, `idle grade (G${idle.finalGrade}) is strictly lower than skilled grade (G${skilled.finalGrade})`);
  assert.equal(computeCoffeeMintGrade(95), 5);
  assert.equal(computeCoffeeMintGrade(10), 0);
});

test('rollSkipMintGrade uses unforgiving weighted odds favoring lower grades over playing the coffee minigame', () => {
  assert.equal(rollSkipMintGrade(() => 0.10), 0);
  assert.equal(rollSkipMintGrade(() => 0.45), 1);
  assert.equal(rollSkipMintGrade(() => 0.75), 2);
  assert.equal(rollSkipMintGrade(() => 0.90), 3);
  assert.equal(rollSkipMintGrade(() => 0.97), 4);
  assert.equal(rollSkipMintGrade(() => 0.995), 5);
});

test('mintCardFromSortieSnapshot permanently stamps logged-in callsign or ANONYMOUS MINTER and preserves customizer choices', () => {
  const snap = {
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    pilotId: 'maverick',
    pilotCallsign: 'MAVERICK',
    level: 10,
    score: 22000,
    kills: 115,
    maxHp: 180,
    weapons: { vulcan: 5, sidewinder: 3, flares: 1 }
  };

  const loggedInCard = mintCardFromSortieSnapshot(
    snap,
    'SKY KING F-14',
    { callsign: 'VIPER99', displayName: 'VIPER99' },
    { mintGrade: 4, mintMethod: 'coffee_balance', mintFinish: 'gold_stamp', mintMotto: 'PATTERN WAS FULL', portraitAsset: MINT_PORTRAIT_CHOICES[3].asset }
  );
  assert.equal(loggedInCard.mintedBy, 'VIPER99');
  assert.equal(loggedInCard.mintedByVerified, true);
  assert.equal(loggedInCard.mintGrade, 4);
  assert.equal(loggedInCard.mintFinish, 'gold_stamp');
  assert.equal(loggedInCard.portraitAsset, MINT_PORTRAIT_CHOICES[3].asset);
  assert.ok(loggedInCard.flavor.includes('PATTERN WAS FULL'));

  const anonCard = mintCardFromSortieSnapshot(snap, 'GHOST TOMCAT', null, { mintGrade: 1, mintMethod: 'skip_roll' });
  assert.equal(anonCard.mintedBy, 'ANONYMOUS MINTER');
  assert.equal(anonCard.mintedByVerified, false);
  assert.equal(anonCard.mintMethod, 'skip_roll');
});

test('Minted Trophy cards scale Pit combat weight, bonus flares, perks, and dust value with Mint Grade and sortie stats', () => {
  const weakSnap = {
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    level: 4,
    score: 4000,
    kills: 20,
    maxHp: 150,
    weapons: { vulcan: 3, sidewinder: 2, flares: 1 }
  };
  const strongSnap = {
    ...weakSnap,
    level: 18,
    score: 48000,
    kills: 240,
    capstones: { guns: 'devils_anvil', flight: 'mach_ghost', defense: null, munitions: null }
  };

  const g0Card = mintCardFromSortieSnapshot(weakSnap, 'G0', null, { mintGrade: 0 });
  const g3Card = mintCardFromSortieSnapshot(weakSnap, 'G3', null, { mintGrade: 3 });
  const g5Weak = mintCardFromSortieSnapshot(weakSnap, 'G5W', null, { mintGrade: 5 });
  const g5Strong = mintCardFromSortieSnapshot(strongSnap, 'G5S', null, { mintGrade: 5 });

  const s0 = computeArenaCombatStats(g0Card);
  const s3 = computeArenaCombatStats(g3Card);
  const s5w = computeArenaCombatStats(g5Weak);
  const s5s = computeArenaCombatStats(g5Strong);

  assert.ok(s5w.arenaHull > s3.arenaHull && s3.arenaHull > s0.arenaHull, 'higher Mint Grade scales Arena Hull upward');
  assert.ok(s5w.gunDps > s0.gunDps, 'higher Mint Grade scales Gun DPS upward');
  assert.equal(s3.flareCharges, s0.flareCharges + 1, 'Grade 3+ awards +1 bonus Flare charge');
  assert.ok(g5Weak.customPerks.some((p) => p.key === 'master_brew_ace'), 'Grade 5 stamps MASTER BREW ACE trophy perk');
  assert.ok(computeTrophyMintBonus(g5Strong).bonusPct >= computeTrophyMintBonus(g5Weak).bonusPct, 'better sortie stats amplify Trophy Weight');
  assert.ok(getCardCrushDust(g5Weak) > getCardCrushDust(g0Card), 'higher Trophy Mint Grade yields more Crush Dust');
  assert.ok(s5s.arenaHull >= s5w.arenaHull);

  // Randomize customizer produces valid choices
  const rnd = randomizeMintCustomization(strongSnap, 'ICE86', () => 0.42);
  assert.ok(MINT_PORTRAIT_CHOICES.some((p) => p.asset === rnd.portraitAsset));
  assert.ok(MINT_FINISH_CHOICES.some((f) => f.id === rnd.mintFinish));
  assert.ok(MINT_MOTTO_CHOICES.includes(rnd.mintMotto));
});
