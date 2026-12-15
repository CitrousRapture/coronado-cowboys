import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MINT_PORTRAIT_CHOICES,
  MINT_FINISH_CHOICES,
  MINT_MOTTO_CHOICES,
  getRemintDustCost,
  getCoffeeDifficultyProfile,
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

test('getRemintDustCost is free for first mint, strictly escalates, and prevents infinite-dust crush loops across all rarities', () => {
  const costs = [0, 1, 2, 3, 4, 5].map((n) => getRemintDustCost(n));
  assert.equal(costs[0], 0, 'first mint after Tower Buzz victory is free');
  assert.deepEqual(costs.slice(1), [120, 220, 360, 540, 760]);
  for (let i = 1; i < costs.length; i++) {
    assert.ok(costs[i] > costs[i - 1], `cost[${i}] (${costs[i]}) must strictly exceed cost[${i - 1}] (${costs[i - 1]})`);
  }
  // Anti-exploit invariant: even a Grade-5 Master Brew (1.90x crush dust) cannot profit from Re-Minting
  for (const tierDust of [15, 35, 65, 120, 220, 450]) {
    const maxG5Crush = Math.round(tierDust * 1.90);
    const remint1 = getRemintDustCost(1, tierDust);
    const remint2 = getRemintDustCost(2, tierDust);
    assert.ok(remint1 > maxG5Crush, `tierDust ${tierDust}: remint #1 (${remint1}) must exceed max G5 crush (${maxG5Crush})`);
    assert.ok(remint2 > remint1, `tierDust ${tierDust}: remint #2 (${remint2}) must exceed remint #1 (${remint1})`);
  }
});

test('Coffee Balance minigame and Skip & Roll grow progressively harder on each Re-Mint tier', () => {
  const t0 = getCoffeeDifficultyProfile(0);
  const t1 = getCoffeeDifficultyProfile(1);
  const t3 = getCoffeeDifficultyProfile(3);

  assert.ok(t1.durationSec > t0.durationSec && t3.durationSec > t1.durationSec, 'duration lengthens on higher tiers');
  assert.ok(t1.goldBandRad < t0.goldBandRad && t3.goldBandRad < t1.goldBandRad, 'gold bullseye narrows on higher tiers');
  assert.ok(t1.safeBandRad < t0.safeBandRad && t3.safeBandRad < t1.safeBandRad, 'safe band narrows on higher tiers');
  assert.ok(t1.instabilityGravity > t0.instabilityGravity && t3.instabilityGravity > t1.instabilityGravity, 'instability increases');
  assert.ok(t1.gusts.length > t0.gusts.length && t3.gusts.length > t1.gusts.length, 'extra shockwave gusts added');
  assert.ok(t3.gustForceMult > t1.gustForceMult && t1.gustForceMult > t0.gustForceMult, 'gust torque scales upward');

  // Verify tier 3 balance run completes cleanly and fires multiple gusts
  const hard = createCoffeeBalanceState(3);
  assert.equal(hard.difficultyTier, 3);
  let gustsFired = 0;
  for (let i = 0; i < 700; i++) {
    const steer = Math.max(-1, Math.min(1, -hard.angle * 3.8 - hard.angVel * 0.65));
    const res = stepCoffeeBalance(hard, 1 / 60, steer);
    if (res.gustStarted) gustsFired++;
    if (res.done) break;
  }
  assert.equal(hard.done, true);
  assert.ok(gustsFired >= 5, `tier 3 should fire at least 5 gusts (fired ${gustsFired})`);

  // Harsher Skip & Roll odds on higher tiers for same RNG roll
  assert.ok(rollSkipMintGrade(() => 0.85, 3) <= rollSkipMintGrade(() => 0.85, 0));
  assert.ok(rollSkipMintGrade(() => 0.96, 3) < rollSkipMintGrade(() => 0.96, 0));
});

test('Mint Ceremony customizer exposes all 10 painted naval aviator portraits and all 5 collector foil finishes', () => {
  assert.equal(MINT_PORTRAIT_CHOICES.length, 10);
  const pIds = MINT_PORTRAIT_CHOICES.map((p) => p.id);
  for (const id of ['rookie', 'callahan', 'reyes', 'phantom', 'valkyrie', 'specter', 'scrapper', 'milspec_vet', 'classified_wso', 'nightops_ace']) {
    assert.ok(pIds.includes(id), `Expected portrait choice ${id}`);
  }
  const uniqueAssets = new Set(MINT_PORTRAIT_CHOICES.map((p) => p.asset));
  assert.equal(uniqueAssets.size, 10, 'All 10 portrait choices must map to distinct portrait files');

  assert.equal(MINT_FINISH_CHOICES.length, 5);
  assert.deepEqual(
    MINT_FINISH_CHOICES.map((f) => f.id),
    ['standard', 'holo_prism', 'gold_stamp', 'midnight', 'sunset_chrome']
  );
});
