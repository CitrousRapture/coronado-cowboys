// ============================================================
// THE PIT: TRADING CARD BINDER VAULT & PINK-SLIP LEDGER
// ============================================================
// Manages the 24-slot collectible card binder, Card Dust wallet, starter kit
// for immediate playtesting, and claim/crush pink-slip transitions.

import {
  createRentalCadetCard,
  getCardCrushDust,
  computeCardPowerScore
} from './cardSchema.js';
import { CHASE_CARD_BLUEPRINTS, instantiateBlueprintCard } from './chaseCards.js';
import { ensureCardHexEdges } from '../pitboss/pitBossFormations.js';

export const PIT_BINDER_CAP = 24;
export const PIT_STARTER_DUST = 350;

export function createStarterPitVault() {
  const lineTomcat = CHASE_CARD_BLUEPRINTS.find((b) => b.templateId === 'std_vf1_line');
  const sapheiBrawler = CHASE_CARD_BLUEPRINTS.find((b) => b.templateId === 'mil_saphei_brawler');
  const cards = [];
  if (lineTomcat) cards.push(instantiateBlueprintCard(lineTomcat, 'starter'));
  if (sapheiBrawler) cards.push(instantiateBlueprintCard(sapheiBrawler, 'starter'));
  return {
    schemaVersion: 1,
    cardDust: PIT_STARTER_DUST,
    pityCounter: 0,
    activeCardId: cards[0] ? cards[0].id : null,
    cards,
    stats: {
      wins: 0,
      losses: 0,
      cardsClaimed: 0,
      cardsCrushed: 0,
      cardsMinted: 0,
      dustRolls: 0
    }
  };
}

export function normalizePitVault(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.cards)) {
    return createStarterPitVault();
  }
  const cards = raw.cards
    .filter((c) => c && typeof c === 'object' && typeof c.id === 'string')
    .slice(0, PIT_BINDER_CAP)
    .map((c) => {
      const normalized = {
        ...c,
        powerScore: Number.isFinite(c.powerScore) ? c.powerScore : computeCardPowerScore(c),
        wins: Math.max(0, Number(c.wins) || 0),
        losses: Math.max(0, Number(c.losses) || 0),
        favorite: Boolean(c.favorite)
      };
      normalized.hexEdges = ensureCardHexEdges(normalized);
      return normalized;
    });

  const activeValid = cards.some((c) => c.id === raw.activeCardId);
  return {
    schemaVersion: 1,
    cardDust: Math.max(0, Math.round(Number(raw.cardDust) || 0)),
    pityCounter: Math.max(0, Math.round(Number(raw.pityCounter) || 0)),
    activeCardId: activeValid ? raw.activeCardId : (cards[0] ? cards[0].id : null),
    cards,
    stats: {
      wins: Math.max(0, Number(raw.stats && raw.stats.wins) || 0),
      losses: Math.max(0, Number(raw.stats && raw.stats.losses) || 0),
      cardsClaimed: Math.max(0, Number(raw.stats && raw.stats.cardsClaimed) || 0),
      cardsCrushed: Math.max(0, Number(raw.stats && raw.stats.cardsCrushed) || 0),
      cardsMinted: Math.max(0, Number(raw.stats && raw.stats.cardsMinted) || 0),
      dustRolls: Math.max(0, Number(raw.stats && raw.stats.dustRolls) || 0)
    }
  };
}

/**
 * Returns the active selected binder card, or the un-stealable Stock Cadet loaner
 * if the binder is empty so a player is never soft-locked out of The Pit.
 */
export function getActiveDuelCard(vault) {
  if (!vault || !Array.isArray(vault.cards) || vault.cards.length === 0) {
    return createRentalCadetCard();
  }
  const found = vault.cards.find((c) => c.id === vault.activeCardId);
  return found || vault.cards[0];
}

export function selectActivePitCard(vault, cardId) {
  if (!vault || !Array.isArray(vault.cards)) return false;
  if (!vault.cards.some((c) => c.id === cardId)) return false;
  vault.activeCardId = cardId;
  return true;
}

export function cycleActivePitCard(vault, delta = 1) {
  if (!vault || !Array.isArray(vault.cards) || vault.cards.length === 0) return null;
  const len = vault.cards.length;
  const curIdx = vault.cards.findIndex((c) => c.id === vault.activeCardId);
  const baseIdx = curIdx >= 0 ? curIdx : 0;
  const nextIdx = (((baseIdx + delta) % len) + len) % len;
  const nextCard = vault.cards[nextIdx];
  vault.activeCardId = nextCard.id;
  return nextCard;
}

export function toggleFavoritePitCard(vault, cardId) {
  const card = vault && vault.cards && vault.cards.find((c) => c.id === cardId);
  if (!card) return false;
  card.favorite = !card.favorite;
  return card.favorite;
}

export function addCardToPitVault(vault, card, { source = 'mint' } = {}) {
  if (!vault || !card) return { ok: false, reason: 'invalid' };
  if (vault.cards.length >= PIT_BINDER_CAP) {
    return { ok: false, reason: 'binder_full', cap: PIT_BINDER_CAP };
  }
  vault.cards.unshift(card);
  if (!vault.activeCardId) vault.activeCardId = card.id;
  if (source === 'mint') vault.stats.cardsMinted += 1;
  else if (source === 'claim') vault.stats.cardsClaimed += 1;
  return { ok: true, card };
}

export function crushCardInPitVault(vault, cardId) {
  if (!vault || !Array.isArray(vault.cards)) return { ok: false, dustGained: 0 };
  const idx = vault.cards.findIndex((c) => c.id === cardId);
  if (idx < 0) return { ok: false, dustGained: 0 };
  const [removed] = vault.cards.splice(idx, 1);
  const dustGained = getCardCrushDust(removed);
  vault.cardDust += dustGained;
  vault.stats.cardsCrushed += 1;
  if (vault.activeCardId === cardId) {
    vault.activeCardId = vault.cards[0] ? vault.cards[0].id : null;
  }
  return { ok: true, dustGained, card: removed };
}

/**
 * Resolves a pink-slip match outcome on the winner's vault: either claims the
 * opponent's card into the binder or crushes it directly into Card Dust.
 */
export function resolvePinkSlipVictory(vault, defeatedCard, action = 'crush', { countWin = true } = {}) {
  if (!vault || !defeatedCard) return { ok: false, reason: 'invalid' };
  if (countWin) {
    vault.stats.wins += 1;
    const active = vault.cards.find((c) => c.id === vault.activeCardId);
    if (active) active.wins = (active.wins || 0) + 1;
  }

  if (defeatedCard.isRental) {
    const rentalDust = 20;
    vault.cardDust += rentalDust;
    return { ok: true, action: 'rental_bounty', dustGained: rentalDust };
  }

  if (action === 'claim') {
    if (vault.cards.length >= PIT_BINDER_CAP) {
      return { ok: false, reason: 'binder_full', cap: PIT_BINDER_CAP };
    }
    const trophy = {
      ...JSON.parse(JSON.stringify(defeatedCard)),
      losses: (defeatedCard.losses || 0) + 1,
      claimedAt: Date.now()
    };
    vault.cards.unshift(trophy);
    vault.stats.cardsClaimed += 1;
    return { ok: true, action: 'claim', card: trophy };
  }

  const dustGained = getCardCrushDust(defeatedCard);
  vault.cardDust += dustGained;
  vault.stats.cardsCrushed += 1;
  return { ok: true, action: 'crush', dustGained, card: defeatedCard };
}

/**
 * Removes the staked card from the loser's binder on defeat (unless it is the rental loaner).
 */
export function resolvePinkSlipDefeat(vault, stakedCardId) {
  if (!vault) return { ok: false };
  vault.stats.losses += 1;
  const idx = vault.cards.findIndex((c) => c.id === stakedCardId);
  if (idx < 0) return { ok: true, lostCard: null };
  const [lost] = vault.cards.splice(idx, 1);
  if (vault.activeCardId === stakedCardId) {
    vault.activeCardId = vault.cards[0] ? vault.cards[0].id : null;
  }
  return { ok: true, lostCard: lost };
}
