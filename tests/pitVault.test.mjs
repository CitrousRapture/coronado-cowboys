import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PIT_CARD_BACK_ASSET,
  PIT_TIER_TEXTURES,
  PIT_CARD_BACKDROPS,
  mintCardFromSortieSnapshot,
  computeCardPowerScore,
  computeArenaCombatStats,
  getCardCrushDust,
  resolveCardArtAssets
} from '../src/pit/cardSchema.js';
import { CHASE_CARD_BLUEPRINTS, getBlueprintsByRarity } from '../src/pit/chaseCards.js';
import {
  PIT_BINDER_CAP,
  createStarterPitVault,
  getActiveDuelCard,
  selectActivePitCard,
  cycleActivePitCard,
  addCardToPitVault,
  crushCardInPitVault,
  resolvePinkSlipVictory,
  resolvePinkSlipDefeat
} from '../src/pit/cardVault.js';
import {
  DUST_ROLL_COST,
  PITY_THRESHOLD_ROLLS,
  rollDustRarity,
  executeDustForgeRoll
} from '../src/pit/dustRoller.js';
import { createSaveService, createMemoryDriver } from '../src/platform/saveService.js';

test('mintCardFromSortieSnapshot creates a valid Trading Card with power score and PvP normalized stats', () => {
  const card = mintCardFromSortieSnapshot({
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    pilotId: 'maverick',
    pilotCallsign: 'MAVERICK',
    mapName: 'Indian Ocean',
    maxHp: 185,
    level: 8,
    score: 24500,
    kills: 192,
    weapons: { vulcan: 5, sidewinder: 3, sparrow: 2, phoenix: 1, wingman: 1, flares: 3, afterburner: 1, sweep: 3 },
    cardMods: { gunDmgBonus: 0.40, gunRofBonus: 0.30, gunSplashR: 58, gunBurnDps: 42 },
    capstones: { guns: 'devils_anvil', flight: null, defense: null, munitions: null }
  }, 'DEVIL TOMCAT');

  assert.equal(card.title, 'DEVIL TOMCAT');
  assert.equal(card.origin, 'sortie_mint');
  assert.ok(['classified', 'topgun'].includes(card.rarity), `Expected high rarity, got ${card.rarity}`);
  assert.equal(card.powerScore, computeCardPowerScore(card));
  assert.ok(card.powerScore >= 500);

  const arena = computeArenaCombatStats(card);
  assert.ok(arena.arenaHull >= 300 && arena.arenaHull <= 600);
  assert.ok(arena.bars.guns >= 60 && arena.bars.guns <= 100);
});

test('Pit Vault enforces 24-card binder cap, crushes into Dust, and falls back to un-stealable Loaner at 0 cards', () => {
  const vault = createStarterPitVault();
  assert.equal(vault.cardDust, 350);
  assert.equal(vault.cards.length, 2);

  // Fill binder up to 24
  for (let i = 0; i < PIT_BINDER_CAP - 2; i++) {
    const c = mintCardFromSortieSnapshot({ aircraftId: 'f14', level: 2, weapons: { vulcan: 2 } }, `JET-${i}`);
    const r = addCardToPitVault(vault, c, { source: 'mint' });
    assert.equal(r.ok, true);
  }
  assert.equal(vault.cards.length, PIT_BINDER_CAP);

  // 25th card is rejected cleanly
  const overflow = mintCardFromSortieSnapshot({ aircraftId: 'f14', level: 2, weapons: { vulcan: 2 } }, 'OVERFLOW');
  const overRes = addCardToPitVault(vault, overflow);
  assert.equal(overRes.ok, false);
  assert.equal(overRes.reason, 'binder_full');

  // Crush all cards -> dust increases and active duel card becomes CAG LOANER F-14A
  const beforeDust = vault.cardDust;
  while (vault.cards.length > 0) {
    const id = vault.cards[0].id;
    const cRes = crushCardInPitVault(vault, id);
    assert.equal(cRes.ok, true);
    assert.ok(cRes.dustGained >= 15);
  }
  assert.ok(vault.cardDust > beforeDust);
  const loaner = getActiveDuelCard(vault);
  assert.equal(loaner.isRental, true);
  assert.equal(getCardCrushDust(loaner), 0);
});

test('Pink-slip victory supports Claim and Crush while defeat removes staked card', () => {
  const winner = createStarterPitVault();
  const loser = createStarterPitVault();
  const staked = loser.cards[0];
  const stakedId = staked.id;

  const claimRes = resolvePinkSlipVictory(winner, staked, 'claim');
  assert.equal(claimRes.ok, true);
  assert.equal(claimRes.action, 'claim');
  assert.equal(winner.cards.length, 3);
  assert.equal(winner.stats.cardsClaimed, 1);

  const loseRes = resolvePinkSlipDefeat(loser, stakedId);
  assert.equal(loseRes.ok, true);
  assert.equal(loseRes.lostCard.id, stakedId);
  assert.equal(loser.cards.length, 1);

  const dustBefore = winner.cardDust;
  const crushRes = resolvePinkSlipVictory(winner, loser.cards[0], 'crush');
  assert.equal(crushRes.ok, true);
  assert.equal(crushRes.action, 'crush');
  assert.ok(winner.cardDust > dustBefore);
});

test('Dust Forge deducts 100 Dust, honors Trash-heavy odds, triggers soft pity at 8 rolls, and includes unbuildable Mythics', () => {
  assert.ok(getBlueprintsByRarity('trash').length >= 4);
  assert.ok(getBlueprintsByRarity('mythic').length >= 3);
  assert.ok(CHASE_CARD_BLUEPRINTS.length >= 12);

  // Soft pity guarantees Classified, Top Gun, or Mythic on roll after 8 low pulls
  for (let i = 0; i < 20; i++) {
    const r = rollDustRarity({ pityCounter: PITY_THRESHOLD_ROLLS, rng: () => (i + 0.5) / 20 });
    assert.ok(['classified', 'topgun', 'mythic'].includes(r), `Pity should guarantee Classified+, got ${r}`);
  }

  const vault = createStarterPitVault();
  vault.cardDust = DUST_ROLL_COST * 2;
  const spin1 = executeDustForgeRoll(vault, { rng: () => 0.1 });
  assert.equal(spin1.ok, true);
  assert.equal(spin1.rarity, 'trash');
  assert.equal(spin1.storedInBinder, true);
  assert.equal(vault.cardDust, DUST_ROLL_COST);
  assert.equal(spin1.reel.strip.length, 28);
  assert.equal(spin1.reel.strip[spin1.reel.winIndex].id, spin1.card.id);
});

test('saveService persists and reloads pitVault cleanly', () => {
  const svc = createSaveService(createMemoryDriver());
  const vault = createStarterPitVault();
  vault.cardDust = 777;
  assert.equal(svc.savePitVault(vault), true);
  const loaded = svc.loadPitVault();
  assert.equal(loaded.cardDust, 777);
  assert.equal(loaded.cards.length, 2);
});

test('selectActivePitCard and cycleActivePitCard switch and wrap active staked cards cleanly', () => {
  const vault = createStarterPitVault();
  const extra = mintCardFromSortieSnapshot({ aircraftId: 'f14', level: 4, weapons: { vulcan: 3 } }, 'VIPER-3');
  addCardToPitVault(vault, extra, { source: 'mint' });
  assert.equal(vault.cards.length, 3);

  const [c0, c1, c2] = vault.cards;
  assert.equal(selectActivePitCard(vault, c0.id), true);
  assert.equal(getActiveDuelCard(vault).id, c0.id);

  assert.equal(cycleActivePitCard(vault, 1).id, c1.id);
  assert.equal(cycleActivePitCard(vault, 1).id, c2.id);
  assert.equal(cycleActivePitCard(vault, 1).id, c0.id);
  assert.equal(cycleActivePitCard(vault, -1).id, c2.id);

  assert.equal(selectActivePitCard(vault, 'nonexistent_id'), false);
  assert.equal(getActiveDuelCard(vault).id, c2.id);

  vault.cards = [];
  vault.activeCardId = null;
  assert.equal(cycleActivePitCard(vault, 1), null);
});

test('resolveCardArtAssets returns complete layered collector art for starter, forged, and rental cards', () => {
  const vault = createStarterPitVault();
  for (const c of vault.cards) {
    const art = resolveCardArtAssets(c);
    assert.ok(art.aircraftSprite.startsWith('assets/'));
    assert.ok(art.portraitAsset.startsWith('assets/'));
    assert.equal(art.tierTexture, PIT_TIER_TEXTURES[c.rarity]);
    assert.equal(art.backdropAsset, PIT_CARD_BACKDROPS[c.rarity]);
    assert.equal(art.cardBackAsset, PIT_CARD_BACK_ASSET);
  }

  vault.cards = [];
  vault.activeCardId = null;
  const loaner = getActiveDuelCard(vault);
  const loanerArt = resolveCardArtAssets(loaner);
  assert.equal(loanerArt.portraitAsset, 'assets/pit_portrait_rookie.png');
  assert.equal(loanerArt.tierTexture, PIT_TIER_TEXTURES.standard);
  assert.equal(loanerArt.backdropAsset, PIT_CARD_BACKDROPS.standard);
  assert.equal(loanerArt.cardBackAsset, PIT_CARD_BACK_ASSET);
});
