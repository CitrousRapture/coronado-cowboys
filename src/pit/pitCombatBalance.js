// ============================================================
// THE PIT: N-PLAYER FIGHTER FACTORY, PICKUPS & MULTI-HOSTILE AI
// ============================================================
// Translates any PitCard into a live Arena fighter for 1v1, 8/16 FFA, and
// 4v4 Squadron TDM, with friendly-fire-aware AI targeting.

import { computeArenaCombatStats } from './cardSchema.js';
import { CHASE_CARD_BLUEPRINTS, instantiateBlueprintCard } from './chaseCards.js';
import { PIT_NM_TO_PX, isInsidePitStormSafeZone } from './pitStormSystem.js';

export const PIT_PICKUP_TYPES = Object.freeze([
  Object.freeze({ id: 'jp5_ab', label: 'JP-5 BURNER CELL', short: 'AB+HP', color: '#38bdf8', radius: 18 }),
  Object.freeze({ id: 'overcharge', label: 'OVERCHARGE EMBLEM', short: 'OVERCHG', color: '#fde047', radius: 20 }),
  Object.freeze({ id: 'flare_pack', label: 'ALE-39 FLARE PACK', short: '+2 FLR', color: '#fb923c', radius: 18 }),
  Object.freeze({ id: 'wildcard_crate', label: 'WILDCARD ORDNANCE', short: 'BOOST', color: '#c084fc', radius: 21 })
]);

export function areFightersHostile(a, b) {
  if (!a || !b || a.id === b.id) return false;
  if (a.team && b.team && a.team === b.team) return false;
  return true;
}

export function createArenaFighter(id, card, carrier, { team = null, isAi = false, slotIndex = 0 } = {}) {
  const stats = computeArenaCombatStats(card);
  const perks = Array.isArray(card && card.customPerks) ? card.customPerks : [];
  const hasPerk = (key) => perks.some((p) => p && p.key === key);
  const caps = (card && card.capstones) || {};
  const w = (card && card.weapons) || {};
  const m = (card && card.cardMods) || {};

  return {
    id,
    slotIndex,
    team: team || (carrier && carrier.team) || null,
    isAi: Boolean(isAi),
    card,
    title: (card && card.title) || 'F-14A TOMCAT',
    callsign: (card && card.callsign) || id.toUpperCase(),
    aircraftId: (card && card.aircraftId) || 'f14',
    rarity: (card && card.rarity) || 'standard',
    x: carrier.x + Math.cos(carrier.heading) * 60,
    y: carrier.y + Math.sin(carrier.heading) * 60,
    heading: carrier.heading,
    bank: 0,
    plane: 1,
    visualPlane: 1,
    hp: stats.arenaHull,
    maxHp: stats.arenaHull,
    armorMit: stats.armorMit,
    gunDps: stats.gunDps,
    gunRofSec: Math.max(0.11, 0.24 - Math.min(0.11, (w.vulcan || 1) * 0.016 + (m.gunRofBonus || 0) * 0.08)),
    gunRangePx: 355 + (w.vulcan || 1) * 14,
    speedPx: stats.speedPx,
    turnRate: stats.turnRate,
    abFuel: 100,
    abActive: false,
    abRechargeRate: 14.5 * (1 + (m.abChargeBonus || 0)),
    abSpeedMult: 1.72 * (1 + (m.abSpeedBonus || 0) * 0.6),
    flares: stats.flareCharges,
    maxFlares: Math.max(stats.flareCharges, 4),
    flareCd: 0,
    swapCd: 0,
    swapCdMax: Math.max(1.2, 2.5 * (1 - Math.min(0.55, m.rollCdReduction || 0))),
    rollTimer: 0,
    invuln: 1.5,
    gunCd: 0,
    missileCd: 2.0 + (slotIndex % 3) * 0.35,
    missileCdMax: Math.max(2.1, (4.4 - Math.min(1.4, ((w.sidewinder || 0) + (w.sparrow || 0) + (w.phoenix || 0)) * 0.16)) * (1 - Math.min(0.35, m.munitionCdReduction || 0))),
    missileVolley: Math.min(3, 1 + ((w.phoenix || 0) >= 2 || (m.munitionBonusVolley || 0) > 0 || hasPerk('apex_salvo') ? 1 : 0)),
    missileDmg: Math.round(28 + stats.ordnanceRating * 0.28),
    postRollRofTimer: 0,
    overchargeTimer: 0,
    wildcardTimer: 0,
    burnTimer: 0,
    burnDps: 0,
    guardianAutoFlareCd: 0,
    stormExposureSec: 0,
    hitFlash: 0,
    hasDevilsAnvil: caps.guns === 'devils_anvil',
    hasMachGhost: caps.flight === 'mach_ghost',
    hasGuardian: caps.defense === 'gooses_guardian',
    hasAlphaDom: caps.munitions === 'alpha_dominance',
    hasTwinSaphei: hasPerk('twin_saphei'),
    hasStormProof: hasPerk('titanium_shell'),
    hasDualGuardian: hasPerk('dual_guardian'),
    sapheiSplashR: Math.max((m.gunSplashR || 0), caps.guns === 'devils_anvil' ? 58 : 0),
    gunCritChance: Math.min(0.55, 0.08 + (m.gunCritChance || 0)),
    damageDealt: 0,
    hitsLanded: 0,
    kills: 0,
    collectedCards: [],
    lastDamagedById: null
  };
}

export function pickAiOpponentCard(mode = 'match', playerCard = null, rng = Math.random) {
  let pool = CHASE_CARD_BLUEPRINTS;
  if (mode === 'match' && playerCard) {
    const pwr = playerCard.powerScore || 300;
    const near = CHASE_CARD_BLUEPRINTS.filter((bp) => {
      const inst = instantiateBlueprintCard(bp, 'ai');
      return Math.abs(inst.powerScore - pwr) <= 180;
    });
    if (near.length > 0) pool = near;
  } else if (mode !== 'match') {
    const filtered = CHASE_CARD_BLUEPRINTS.filter((bp) => bp.rarity === mode);
    if (filtered.length > 0) pool = filtered;
  }
  const chosen = pool[Math.floor(rng() * pool.length)] || CHASE_CARD_BLUEPRINTS[0];
  return instantiateBlueprintCard(chosen, 'ai_opponent');
}

export function spawnPitPickup(storm, rng = Math.random) {
  const cfg = PIT_PICKUP_TYPES[Math.floor(rng() * PIT_PICKUP_TYPES.length)];
  const maxR = Math.max(90, storm.radiusPx * 0.72);
  const r = Math.sqrt(rng()) * maxR;
  const ang = rng() * Math.PI * 2;
  return {
    id: `pk_${Date.now().toString(36)}_${Math.floor(rng() * 9999)}`,
    kind: cfg.id,
    label: cfg.label,
    short: cfg.short,
    color: cfg.color,
    r: cfg.radius,
    x: storm.centerX + Math.cos(ang) * r,
    y: storm.centerY + Math.sin(ang) * r,
    life: 24
  };
}

/**
 * Finds the nearest alive hostile fighter (preferring same altitude within guns range).
 */
export function findNearestHostileFighter(jet, fightersMap) {
  let best = null;
  let bestScore = Infinity;
  for (const id of Object.keys(fightersMap)) {
    const cand = fightersMap[id];
    if (!cand || cand.hp <= 0 || !areFightersHostile(jet, cand)) continue;
    const d = Math.hypot(cand.x - jet.x, cand.y - jet.y);
    const altBias = cand.plane === jet.plane ? 0.82 : 1.0;
    const sc = d * altBias;
    if (sc < bestScore) {
      bestScore = sc;
      best = cand;
    }
  }
  return best;
}

/**
 * Computes responsive Top Gun dogfight controls for an AI fighter in 1v1, 8/16 FFA, or 4v4 TDM.
 * Accepts either a single enemy object (backwards-compatible) or uses state.fighters automatically.
 */
export function computeAiPilotInput(ai, enemyOrNull, state) {
  const input = { ix: 0, iy: 0, ab: false, swap: false, flare: false, fire: true };
  if (!ai || ai.hp <= 0 || !state) return input;

  const enemy = (enemyOrNull && enemyOrNull.hp > 0 && areFightersHostile(ai, enemyOrNull))
    ? enemyOrNull
    : findNearestHostileFighter(ai, state.fighters || {});
  if (!enemy) return input;

  const storm = state.storm;
  const dxCenter = storm.centerX - ai.x;
  const dyCenter = storm.centerY - ai.y;
  const distCenter = Math.hypot(dxCenter, dyCenter);

  if (distCenter > storm.radiusPx * 0.84) {
    const inv = 1 / Math.max(1, distCenter);
    input.ix = dxCenter * inv;
    input.iy = dyCenter * inv;
    input.ab = ai.abFuel > 28;
  } else {
    let bestPk = null;
    let bestPkDist = (ai.hp < ai.maxHp * 0.55) ? 560 : 320;
    for (let i = 0; i < state.pickups.length; i++) {
      const pk = state.pickups[i];
      if (!isInsidePitStormSafeZone(storm, pk.x, pk.y)) continue;
      const d = Math.hypot(pk.x - ai.x, pk.y - ai.y);
      if (d < bestPkDist) { bestPkDist = d; bestPk = pk; }
    }

    if (bestPk) {
      const d = Math.max(1, bestPkDist);
      input.ix = (bestPk.x - ai.x) / d;
      input.iy = (bestPk.y - ai.y) / d;
      input.ab = ai.abFuel > 45;
    } else {
      const dx = enemy.x - ai.x;
      const dy = enemy.y - ai.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;
      if (dist > 310) {
        input.ix = ux - uy * 0.18;
        input.iy = uy + ux * 0.18;
        input.ab = ai.abFuel > 35 && dist > 480;
      } else if (dist < 145) {
        input.ix = -uy * 0.9 - ux * 0.4;
        input.iy = ux * 0.9 - uy * 0.4;
      } else {
        input.ix = ux * 0.65 - uy * 0.75;
        input.iy = uy * 0.65 + ux * 0.75;
      }
    }
  }

  const mag = Math.hypot(input.ix, input.iy);
  if (mag > 0.01) { input.ix /= mag; input.iy /= mag; }

  if (ai.flares > 0 && ai.flareCd <= 0) {
    for (let i = 0; i < state.projectiles.length; i++) {
      const pr = state.projectiles[i];
      if (pr.owner === ai.id || pr.targetId !== ai.id || !pr.isMissile) continue;
      if (Math.hypot(pr.x - ai.x, pr.y - ai.y) < 155) { input.flare = true; break; }
    }
  }

  if (ai.swapCd <= 0) {
    const dist = Math.hypot(enemy.x - ai.x, enemy.y - ai.y);
    if (ai.plane !== enemy.plane && dist < 440 && Math.random() < 0.045) {
      input.swap = true;
    } else if (ai.plane === enemy.plane && ai.hp < ai.maxHp * 0.35 && dist < 240 && Math.random() < 0.035) {
      input.swap = true;
    }
  }

  return input;
}

export { PIT_NM_TO_PX };
