// ============================================================
// THE PIT: DUST FORGE ROLLING MINI-GAME ENGINE
// ============================================================
// Spends Card Dust to spin a naval-radar reel across Trash -> Mythic Chase
// cards with transparent weights, soft bad-luck pity, and binder overflow handling.

import { PIT_CARD_TIERS, PIT_TIER_ORDER, getCardCrushDust } from './cardSchema.js';
import { CHASE_CARD_BLUEPRINTS, getBlueprintsByRarity, instantiateBlueprintCard } from './chaseCards.js';
import { PIT_BINDER_CAP } from './cardVault.js';

export const DUST_ROLL_COST = 100;
export const PITY_THRESHOLD_ROLLS = 8;

/**
 * Computes rarity roll weights with a soft pity lift after 8 rolls without Classified+.
 */
export function getDustRollWeights(pityCounter = 0) {
  const pityActive = pityCounter >= PITY_THRESHOLD_ROLLS;
  if (!pityActive) {
    return {
      trash: PIT_CARD_TIERS.trash.rollWeight,
      standard: PIT_CARD_TIERS.standard.rollWeight,
      milspec: PIT_CARD_TIERS.milspec.rollWeight,
      classified: PIT_CARD_TIERS.classified.rollWeight,
      topgun: PIT_CARD_TIERS.topgun.rollWeight,
      mythic: PIT_CARD_TIERS.mythic.rollWeight
    };
  }
  // Soft pity guarantees a Classified, Top Gun, or Mythic pull on roll #9!
  return {
    trash: 0,
    standard: 0,
    milspec: 0,
    classified: 62,
    topgun: 28,
    mythic: 10
  };
}

export function rollDustRarity({ pityCounter = 0, rng = Math.random } = {}) {
  const weights = getDustRollWeights(pityCounter);
  let total = 0;
  for (const key of PIT_TIER_ORDER) total += weights[key] || 0;
  let cursor = rng() * total;
  for (const key of PIT_TIER_ORDER) {
    cursor -= (weights[key] || 0);
    if (cursor <= 0) return key;
  }
  return 'trash';
}

/**
 * Generates a 28-item visual reel strip landing cleanly on the rolled winner card at index 23.
 */
export function buildDustReelStrip(winnerCard, rng = Math.random) {
  const stripLen = 28;
  const winIndex = 23;
  const strip = [];
  for (let i = 0; i < stripLen; i++) {
    if (i === winIndex) {
      strip.push(winnerCard);
    } else {
      const bp = CHASE_CARD_BLUEPRINTS[Math.floor(rng() * CHASE_CARD_BLUEPRINTS.length)];
      strip.push({
        id: `reel_decoy_${i}`,
        title: bp.title,
        rarity: bp.rarity,
        aircraftName: bp.aircraftName,
        callsign: bp.callsign
      });
    }
  }
  return { strip, winIndex };
}

/**
 * Executes one Dust Forge roll against the vault. If the binder is full, returns
 * the rolled card marked `binderFull: true` so the UI offers instant Crush or Swap.
 */
export function executeDustForgeRoll(vault, { rng = Math.random } = {}) {
  if (!vault) return { ok: false, reason: 'invalid_vault' };
  if ((vault.cardDust || 0) < DUST_ROLL_COST) {
    return { ok: false, reason: 'insufficient_dust', needed: DUST_ROLL_COST, have: vault.cardDust || 0 };
  }

  vault.cardDust -= DUST_ROLL_COST;
  vault.stats.dustRolls = (vault.stats.dustRolls || 0) + 1;

  const rarity = rollDustRarity({ pityCounter: vault.pityCounter || 0, rng });
  const tierRank = PIT_CARD_TIERS[rarity].order;
  if (tierRank >= PIT_CARD_TIERS.classified.order) {
    vault.pityCounter = 0;
  } else {
    vault.pityCounter = (vault.pityCounter || 0) + 1;
  }

  const pool = getBlueprintsByRarity(rarity);
  const chosenBp = pool[Math.floor(rng() * pool.length)] || CHASE_CARD_BLUEPRINTS[0];
  const card = instantiateBlueprintCard(chosenBp, 'dust_roll');
  const reel = buildDustReelStrip(card, rng);

  let storedInBinder = false;
  let autoDustRefund = 0;
  if (vault.cards.length < PIT_BINDER_CAP) {
    vault.cards.unshift(card);
    if (!vault.activeCardId) vault.activeCardId = card.id;
    storedInBinder = true;
  } else {
    // Binder full: convert overflow pull immediately into Card Dust so Dust is never wasted
    autoDustRefund = getCardCrushDust(card);
    vault.cardDust += autoDustRefund;
    vault.stats.cardsCrushed = (vault.stats.cardsCrushed || 0) + 1;
  }

  return {
    ok: true,
    card,
    rarity,
    reel,
    storedInBinder,
    autoDustRefund,
    pityCounter: vault.pityCounter,
    remainingDust: vault.cardDust
  };
}
