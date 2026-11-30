// ============================================================
// THE PIT: SHARED AUTHORITATIVE N-PLAYER ARENA SIMULATION
// ============================================================
// Pure JS (zero DOM dependencies) so both the browser Arena Engine and the
// Node.js authoritative WebSocket server run the exact same 2-to-16 jet physics.

import {
  getPitModeConfig,
  createPitStormState,
  generateArenaCarriers,
  stepPitStorm,
  isInsidePitStormSafeZone,
  computeStormBurnDps
} from './pitStormSystem.js';
import {
  areFightersHostile,
  createArenaFighter,
  findNearestHostileFighter,
  computeAiPilotInput,
  spawnPitPickup
} from './pitCombatBalance.js';

function normAngleDiff(target, cur) {
  let d = target - cur;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Creates a match state for 2 to 16 fighters across 1v1, 8 FFA, 16 Royale, or 4v4 TDM.
 * Supports both `{ modeId, entries: [{ id, card, team, isAi }] }` and legacy `{ p1Card, p2Card }`.
 */
export function createPitMatchState({ modeId = 'duel_1v1', entries = null, p1Card = null, p2Card = null, rng = Math.random }) {
  const modeCfg = getPitModeConfig(modeId);
  const roster = Array.isArray(entries) && entries.length >= 2
    ? entries
    : [
        { id: 'p1', card: p1Card, team: null, isAi: false },
        { id: 'p2', card: p2Card, team: null, isAi: true }
      ];

  const playerIds = roster.map((r) => r.id);
  const storm = createPitStormState(rng, modeCfg.id);
  const carriers = generateArenaCarriers(playerIds, modeCfg.id, rng);

  const fighters = {};
  const carrierByOwner = {};
  roster.forEach((entry, idx) => {
    const car = carriers[idx];
    carrierByOwner[entry.id] = car;
    fighters[entry.id] = createArenaFighter(entry.id, entry.card, car, {
      team: entry.team || car.team || null,
      isAi: Boolean(entry.isAi),
      slotIndex: idx
    });
  });

  const initialPickups = Math.min(modeCfg.maxPickups, Math.max(3, Math.ceil(roster.length * 0.65)));
  const pickups = [];
  for (let i = 0; i < initialPickups; i++) {
    const bandR = i === 0 ? 480 : Math.min(1250, storm.radiusPx * 0.55);
    pickups.push(spawnPitPickup({ centerX: 0, centerY: 0, radiusPx: bandR }, rng));
  }

  return {
    modeId: modeCfg.id,
    modeLabel: modeCfg.label,
    teamBased: modeCfg.teamBased,
    maxPickups: modeCfg.maxPickups,
    status: 'active', // 'active' | 'finished'
    winnerId: null,
    winnerTeam: null,
    loserId: null,
    endReason: null,
    elapsed: 0,
    storm,
    carriers,
    fighters,
    playerOrder: playerIds,
    defeatedCards: [], // Chronological log of eliminated cards
    stormPot: [], // Unclaimed cards from pure storm deaths, swept by final winner
    winnerSpoilsCards: [], // Final full pot held by the match winner
    killFeed: [],
    projectiles: [],
    tracers: [],
    rings: [],
    particles: [],
    floatingTexts: [],
    pickups,
    pickupTimer: 6.5,
    screenShake: 0,
    bannerText: modeCfg.teamBased
      ? '4V4 SQUADRON TDM • BLUE WOLFPACK VS RED AGGRESSORS!'
      : (roster.length > 2 ? `${modeCfg.label} • ${roster.length} JETS LAUNCHED!` : 'WEAPONS FREE • CLASH AT CENTER!'),
    bannerColor: '#fde047',
    bannerTimer: 3.2
  };
}

function pushRing(state, x, y, color, startR, maxR, plane = 1) {
  if (state.rings.length > 48) state.rings.shift();
  state.rings.push({ x, y, color, r: startR, startR, maxR, plane, life: 0.36, maxLife: 0.36 });
}

function pushFloat(state, x, y, text, color = '#fde047', size = 12) {
  if (state.floatingTexts.length > 32) state.floatingTexts.shift();
  state.floatingTexts.push({ x, y, text, color, size, life: 1.15, maxLife: 1.15 });
}

function pushSparks(state, x, y, color, count = 8, speed = 150) {
  const cap = 220;
  for (let i = 0; i < count; i++) {
    if (state.particles.length >= cap) state.particles.shift();
    const a = Math.random() * Math.PI * 2;
    const s = speed * (0.45 + Math.random() * 0.75);
    state.particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      color,
      size: 2.2 + Math.random() * 2.4,
      life: 0.25 + Math.random() * 0.22,
      maxLife: 0.45
    });
  }
}

function finalizeWinnerSpoilsPot(state) {
  const collected = [];
  const seen = new Set();
  const addCard = (c) => {
    if (!c) return;
    const key = c.id || `${c.title}_${collected.length}`;
    if (seen.has(key)) return;
    seen.add(key);
    collected.push(c);
  };

  if (state.teamBased && state.winnerTeam && state.winnerTeam !== 'draw') {
    for (const pid of state.playerOrder) {
      const f = state.fighters[pid];
      if (f && f.team === state.winnerTeam) {
        for (const c of f.collectedCards || []) addCard(c);
      }
    }
  } else if (state.winnerId && state.fighters[state.winnerId]) {
    const winF = state.fighters[state.winnerId];
    for (const c of winF.collectedCards || []) addCard(c);
  }
  for (const c of state.stormPot || []) addCard(c);
  // Guarantee every non-winner defeated card is accounted for in the final pot
  const winF = state.winnerId ? state.fighters[state.winnerId] : null;
  const winCardId = winF && winF.card ? winF.card.id : null;
  for (const d of state.defeatedCards || []) {
    if (d && d.card && d.card.id !== winCardId) addCard(d.card);
  }
  state.winnerSpoilsCards = collected;
}

function checkMatchVictory(state, lastKillerId, lastVictimId, hooks = {}) {
  const all = state.playerOrder.map((id) => state.fighters[id]).filter(Boolean);
  const alive = all.filter((f) => f.hp > 0);

  if (state.teamBased) {
    const aliveBlue = alive.filter((f) => f.team === 'blue');
    const aliveRed = alive.filter((f) => f.team === 'red');
    if (aliveBlue.length === 0 || aliveRed.length === 0) {
      state.status = 'finished';
      state.winnerTeam = aliveBlue.length > 0 ? 'blue' : (aliveRed.length > 0 ? 'red' : 'draw');
      const mvp = (state.winnerTeam === 'blue' ? all.filter((f) => f.team === 'blue') : all.filter((f) => f.team === 'red'))
        .sort((a, b) => (b.kills - a.kills) || (b.damageDealt - a.damageDealt))[0];
      state.winnerId = mvp ? mvp.id : lastKillerId;
      state.loserId = lastVictimId;
      state.endReason = 'team_wipe';
      finalizeWinnerSpoilsPot(state);
      if (hooks.onSplash) hooks.onSplash(state.winnerId, state.loserId);
    }
    return;
  }

  if (alive.length <= 1) {
    state.status = 'finished';
    state.winnerId = alive[0] ? alive[0].id : lastKillerId;
    state.loserId = lastVictimId;
    state.endReason = alive.length === 1 ? 'last_standing' : 'mutual';
    finalizeWinnerSpoilsPot(state);
    if (hooks.onSplash) hooks.onSplash(state.winnerId, state.loserId);
  }
}

function applyArenaDamage(state, attacker, victim, rawDmg, hitKind = 'gun', hooks = {}) {
  if (!victim || victim.hp <= 0 || victim.invuln > 0) return 0;
  if (attacker && !areFightersHostile(attacker, victim)) return 0;

  const mitigated = Math.max(1, Math.round(rawDmg * (1 - Math.min(0.55, victim.armorMit || 0))));
  victim.hp = Math.max(0, victim.hp - mitigated);
  victim.hitFlash = 0.12;
  if (attacker) {
    victim.lastDamagedById = attacker.id;
    attacker.damageDealt = (attacker.damageDealt || 0) + mitigated;
    attacker.hitsLanded = (attacker.hitsLanded || 0) + 1;
  }
  if (hooks.onHit) hooks.onHit(hitKind, victim);

  if (victim.hp <= 0 && state.status === 'active') {
    if (attacker) attacker.kills = (attacker.kills || 0) + 1;
    state.screenShake = Math.max(state.screenShake, 16);
    pushRing(state, victim.x, victim.y, '#fde047', 16, 210, victim.plane);
    pushSparks(state, victim.x, victim.y, '#f97316', 24, 230);
    pushSparks(state, victim.x, victim.y, '#fde047', 14, 180);

    // Pass victim's staked card + EVERY card they had collected so far to their killer!
    const droppedPot = [];
    if (victim.card) droppedPot.push(victim.card);
    if (Array.isArray(victim.collectedCards) && victim.collectedCards.length > 0) {
      droppedPot.push(...victim.collectedCards);
    }
    victim.collectedCards = [];

    let collector = attacker && attacker.hp > 0 ? attacker : null;
    if (!collector && victim.lastDamagedById) {
      const lastHit = state.fighters[victim.lastDamagedById];
      if (lastHit && lastHit.hp > 0 && lastHit.id !== victim.id) {
        collector = lastHit;
      }
    }

    if (collector) {
      if (!Array.isArray(collector.collectedCards)) collector.collectedCards = [];
      collector.collectedCards.push(...droppedPot);
      if (droppedPot.length > 0) {
        pushFloat(
          state,
          collector.x,
          collector.y - 34,
          droppedPot.length > 1 ? `★ +${droppedPot.length} CARDS!` : '★ +1 CARD!',
          '#fde047',
          12
        );
      }
    } else if (droppedPot.length > 0) {
      if (!Array.isArray(state.stormPot)) state.stormPot = [];
      state.stormPot.push(...droppedPot);
    }

    // Record trophy card + kill feed
    if (victim.card) {
      state.defeatedCards.push({
        ownerId: victim.id,
        killerId: collector ? collector.id : null,
        card: victim.card
      });
    }
    const potTag = droppedPot.length > 1 ? ` (+${droppedPot.length} CARDS!)` : (droppedPot.length === 1 ? ' (+1 CARD)' : '');
    const feedLine = collector
      ? `${collector.callsign} ✈ SPLASHED ${victim.callsign}${potTag}`
      : `☠ STORM CLAIMED ${victim.callsign}${potTag}`;
    state.killFeed.unshift({ text: feedLine, color: collector && collector.team === 'blue' ? '#7dd3fc' : '#fde047', t: state.elapsed });
    if (state.killFeed.length > 5) state.killFeed.pop();

    if (hooks.onKill) hooks.onKill(collector, victim);
    checkMatchVictory(state, collector ? collector.id : null, victim.id, hooks);
  }
  return mitigated;
}

function triggerFighterFlare(state, jet, hooks = {}) {
  if (jet.flares <= 0 || jet.flareCd > 0) return false;
  jet.flares -= 1;
  jet.flareCd = 1.6;
  const clearR = 215;
  pushRing(state, jet.x, jet.y, '#fde047', 14, clearR, jet.plane);
  pushSparks(state, jet.x, jet.y, '#fef08a', 12, 175);
  pushFloat(state, jet.x, jet.y - 28, 'CHAFF & FLARES!', '#fde047', 11);
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i];
    if (pr.owner === jet.id) continue;
    if (Math.hypot(pr.x - jet.x, pr.y - jet.y) <= clearR) {
      pushSparks(state, pr.x, pr.y, '#fb923c', 5, 115);
      state.projectiles.splice(i, 1);
    }
  }
  if (hooks.onFlare) hooks.onFlare(jet);
  return true;
}

function triggerFighterAltitudeSwap(state, jet, hooks = {}) {
  if (jet.swapCd > 0) return false;
  jet.plane = jet.plane === 1 ? 0 : 1;
  jet.swapCd = jet.swapCdMax;
  jet.rollTimer = 0.38;
  jet.invuln = Math.max(jet.invuln, 0.32);
  jet.postRollRofTimer = jet.hasMachGhost ? 3.0 : 1.8;
  pushRing(state, jet.x, jet.y, jet.plane === 1 ? '#38bdf8' : '#fbbf24', 12, 68, jet.plane);
  pushFloat(state, jet.x, jet.y - 26, jet.plane === 1 ? 'ANGELS 20' : 'HARD DECK', jet.plane === 1 ? '#38bdf8' : '#fbbf24', 11);

  if (jet.hasMachGhost) {
    pushRing(state, jet.x, jet.y, '#fde047', 18, 195, jet.plane);
    pushFloat(state, jet.x, jet.y - 44, '★ MACH GHOST BOOM!', '#fde047', 12);
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const pr = state.projectiles[i];
      if (pr.owner !== jet.id && Math.hypot(pr.x - jet.x, pr.y - jet.y) <= 195) {
        state.projectiles.splice(i, 1);
      }
    }
    for (const id of state.playerOrder) {
      const other = state.fighters[id];
      if (other && other.hp > 0 && areFightersHostile(jet, other) && Math.hypot(other.x - jet.x, other.y - jet.y) <= 195) {
        applyArenaDamage(state, jet, other, 36, 'missile', hooks);
      }
    }
  }
  if (hooks.onSwap) hooks.onSwap(jet);
  return true;
}

/**
 * Pure deterministic step for N-player Pit matches.
 * Supports BOTH:
 * - New N-player signature: `stepPitMatch(state, inputsByIdMap, dt, hooks, rng)`
 * - Legacy 1v1 signature:   `stepPitMatch(state, p1Input, p2Input, dt, hooks, rng)`
 */
export function stepPitMatch(state, arg1, arg2, arg3, arg4, arg5) {
  if (!state || state.status !== 'active') return state;

  let inputsById;
  let dt;
  let hooks;
  let rng;

  if (typeof arg2 === 'number') {
    // N-player signature: (state, inputsById, dt, hooks, rng)
    inputsById = arg1 || {};
    dt = arg2;
    hooks = arg3 || {};
    rng = arg4 || Math.random;
  } else {
    // Backwards-compatible 1v1 signature: (state, p1Input, p2Input, dt, hooks, rng)
    inputsById = { p1: arg1 || {}, p2: arg2 || {} };
    dt = arg3;
    hooks = arg4 || {};
    rng = arg5 || Math.random;
  }

  const safeDt = Math.min(0.05, Math.max(0, dt));
  state.elapsed += safeDt;
  if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - safeDt * 28);
  if (state.bannerTimer > 0) state.bannerTimer = Math.max(0, state.bannerTimer - safeDt);

  // 1. Advance 4-stage closing storm + wandering eye
  const stormEvents = stepPitStorm(state.storm, safeDt, rng);
  for (const ev of stormEvents) {
    if (ev === 'closing_1') {
      state.bannerText = '⚠ STORM CLOSING • CARRIERS UNDER THREAT';
      state.bannerColor = '#fb923c';
      state.bannerTimer = 3.2;
    } else if (ev === 'closing_2') {
      state.bannerText = '⚠ ARENA SQUEEZE • ENGAGE AT CENTER!';
      state.bannerColor = '#f97316';
      state.bannerTimer = 3.2;
    } else if (ev === 'sudden_death') {
      state.bannerText = '☠ SUDDEN DEATH PINCH • FINAL RING CLOSING! ☠';
      state.bannerColor = '#f43f5e';
      state.bannerTimer = 4.2;
      if (hooks.onKlaxon) hooks.onKlaxon('sudden_death');
    } else if (ev === 'wandering') {
      state.bannerText = '☠ WANDERING EYE • STAY INSIDE THE MOVING RING! ☠';
      state.bannerColor = '#fde047';
      state.bannerTimer = 4.2;
      if (hooks.onKlaxon) hooks.onKlaxon('wandering');
    }
  }

  // 2. Spawn mid-ocean pickups inside the safe ring
  state.pickupTimer -= safeDt;
  const maxPk = state.maxPickups || 5;
  if (state.pickupTimer <= 0 && state.pickups.length < maxPk) {
    state.pickupTimer = state.playerOrder.length > 4 ? 4.5 : 7.5;
    state.pickups.push(spawnPitPickup(state.storm, rng));
  }
  for (let i = state.pickups.length - 1; i >= 0; i--) {
    const pk = state.pickups[i];
    pk.life -= safeDt;
    if (pk.life <= 0) state.pickups.splice(i, 1);
  }

  // 3. Step every fighter in playerOrder
  for (let idx = 0; idx < state.playerOrder.length; idx++) {
    const pid = state.playerOrder[idx];
    const jet = state.fighters[pid];
    const carrier = state.carriers[idx];
    if (!jet || jet.hp <= 0) continue;

    const input = inputsById[pid] || (jet.isAi ? computeAiPilotInput(jet, null, state) : {});

    jet.invuln = Math.max(0, jet.invuln - safeDt);
    jet.hitFlash = Math.max(0, jet.hitFlash - safeDt);
    jet.rollTimer = Math.max(0, jet.rollTimer - safeDt);
    jet.swapCd = Math.max(0, jet.swapCd - safeDt);
    jet.flareCd = Math.max(0, jet.flareCd - safeDt);
    jet.gunCd = Math.max(0, jet.gunCd - safeDt);
    jet.missileCd = Math.max(0, jet.missileCd - safeDt);
    jet.postRollRofTimer = Math.max(0, jet.postRollRofTimer - safeDt);
    jet.overchargeTimer = Math.max(0, jet.overchargeTimer - safeDt);
    jet.wildcardTimer = Math.max(0, jet.wildcardTimer - safeDt);
    jet.guardianAutoFlareCd = Math.max(0, jet.guardianAutoFlareCd - safeDt);
    jet.visualPlane += (jet.plane - jet.visualPlane) * Math.min(1, safeDt * 10);

    // Burn tick
    if (jet.burnTimer > 0) {
      jet.burnTimer = Math.max(0, jet.burnTimer - safeDt);
      jet._burnAcc = (jet._burnAcc || 0) + safeDt;
      if (jet._burnAcc >= 0.4) {
        jet._burnAcc = 0;
        const burnAttacker = jet._burnOwnerId ? state.fighters[jet._burnOwnerId] : null;
        applyArenaDamage(state, burnAttacker, jet, Math.max(3, Math.round((jet.burnDps || 14) * 0.4)), 'gun', hooks);
        pushSparks(state, jet.x, jet.y, '#f97316', 2, 70);
        if (state.status !== 'active') return state;
      }
    }

    if (input.swap) triggerFighterAltitudeSwap(state, jet, hooks);
    if (input.flare) triggerFighterFlare(state, jet, hooks);

    const wantAb = Boolean(input.ab) && jet.abFuel > 2;
    if (wantAb) {
      jet.abActive = true;
      jet.abFuel = Math.max(0, jet.abFuel - 32 * safeDt);
      if (Math.random() < 0.45) {
        pushSparks(state, jet.x - Math.cos(jet.heading) * 20, jet.y - Math.sin(jet.heading) * 20, Math.random() < 0.6 ? '#38bdf8' : '#fef08a', 1, 90);
      }
    } else {
      jet.abActive = false;
      jet.abFuel = Math.min(100, jet.abFuel + jet.abRechargeRate * safeDt);
    }

    const ix = Number(input.ix) || 0;
    const iy = Number(input.iy) || 0;
    const overSpd = jet.overchargeTimer > 0 ? 1.24 : 1.0;
    const altSpd = jet.plane === 1 ? 1.08 : 0.94;
    const baseSpd = jet.speedPx * overSpd * altSpd;

    if (Math.abs(ix) > 0.05 || Math.abs(iy) > 0.05) {
      const targetAng = Math.atan2(iy, ix);
      const diff = normAngleDiff(targetAng, jet.heading);
      jet.heading += diff * Math.min(1, safeDt * jet.turnRate);
      jet.bank += (Math.max(-1, Math.min(1, diff * 1.9)) - jet.bank) * Math.min(1, safeDt * 10);
      const spd = baseSpd * (jet.abActive ? jet.abSpeedMult : 1.0);
      jet.x += Math.cos(jet.heading) * spd * safeDt;
      jet.y += Math.sin(jet.heading) * spd * safeDt;
    } else {
      const spd = baseSpd * (jet.abActive ? jet.abSpeedMult : 0.58);
      jet.x += Math.cos(jet.heading) * spd * safeDt;
      jet.y += Math.sin(jet.heading) * spd * safeDt;
      jet.bank *= Math.pow(0.02, safeDt);
    }

    // Home Carrier CIWS protection & gentle repair while carrier stays inside the safe ring
    if (carrier && isInsidePitStormSafeZone(state.storm, carrier.x, carrier.y)) {
      const dc = Math.hypot(jet.x - carrier.x, jet.y - carrier.y);
      if (dc <= carrier.ciwsRadius) {
        if (jet.hp < jet.maxHp) jet.hp = Math.min(jet.maxHp, jet.hp + 11 * safeDt);
        jet.abFuel = Math.min(100, jet.abFuel + 20 * safeDt);
      }
      for (let bi = state.projectiles.length - 1; bi >= 0; bi--) {
        const pr = state.projectiles[bi];
        const shooter = state.fighters[pr.owner];
        if (shooter && areFightersHostile(jet, shooter) && Math.hypot(pr.x - carrier.x, pr.y - carrier.y) <= carrier.ciwsRadius) {
          pushSparks(state, pr.x, pr.y, '#38bdf8', 4, 100);
          state.projectiles.splice(bi, 1);
        }
      }
    }

    // Escalating soft-edge storm burn outside the safe ring
    if (!isInsidePitStormSafeZone(state.storm, jet.x, jet.y)) {
      jet.stormExposureSec += safeDt;
      jet._stormTick = (jet._stormTick || 0) + safeDt;
      if (jet._stormTick >= 0.35) {
        jet._stormTick = 0;
        const dps = computeStormBurnDps(jet.stormExposureSec, jet.hasStormProof);
        applyArenaDamage(state, null, jet, Math.max(2, Math.round(dps * 0.35)), 'storm', hooks);
        if (state.status !== 'active') return state;
      }
    } else {
      jet.stormExposureSec = Math.max(0, jet.stormExposureSec - safeDt * 1.5);
    }

    // Pickup collection
    for (let pi = state.pickups.length - 1; pi >= 0; pi--) {
      const pk = state.pickups[pi];
      if (Math.hypot(pk.x - jet.x, pk.y - jet.y) <= pk.r + 22) {
        if (pk.kind === 'jp5_ab') {
          jet.abFuel = 100;
          jet.hp = Math.min(jet.maxHp, jet.hp + 42);
          pushFloat(state, jet.x, jet.y - 30, '+42 HULL & FULL AB!', '#38bdf8', 11);
        } else if (pk.kind === 'overcharge') {
          jet.overchargeTimer = 6.5;
          pushFloat(state, jet.x, jet.y - 30, '★ OVERCHARGE (6.5s)!', '#fde047', 12);
        } else if (pk.kind === 'flare_pack') {
          jet.flares = Math.min(jet.maxFlares + 2, jet.flares + 2);
          pushFloat(state, jet.x, jet.y - 30, '+2 ALE-39 FLARES!', '#fb923c', 11);
        } else if (pk.kind === 'wildcard_crate') {
          jet.wildcardTimer = 8.0;
          jet.missileCd = 0;
          pushFloat(state, jet.x, jet.y - 30, '✦ WILDCARD ORDNANCE!', '#c084fc', 12);
        }
        pushRing(state, pk.x, pk.y, pk.color, 8, 72, jet.plane);
        if (hooks.onPickup) hooks.onPickup(pk, jet);
        state.pickups.splice(pi, 1);
      }
    }

    // 4. Weapons: Auto-target nearest hostile in envelope
    const enemy = findNearestHostileFighter(jet, state.fighters);
    if (enemy && enemy.hp > 0) {
      const distToEnemy = Math.hypot(enemy.x - jet.x, enemy.y - jet.y);
      const rofBoost = (jet.postRollRofTimer > 0 ? 1.30 : 1.0) * (jet.overchargeTimer > 0 ? 1.32 : 1.0);
      const dmgBoost = (jet.overchargeTimer > 0 ? 1.28 : 1.0) * (jet.wildcardTimer > 0 ? 1.18 : 1.0);

      if (jet.gunCd <= 0 && jet.plane === enemy.plane && distToEnemy <= jet.gunRangePx) {
        jet.gunCd = jet.gunRofSec / rofBoost;
        const isCrit = rng() < jet.gunCritChance;
        const shotDmg = Math.max(4, Math.round(jet.gunDps * jet.gunRofSec * dmgBoost * (isCrit ? 1.6 : 1.0)));
        const ex = enemy.x + (rng() - 0.5) * 14;
        const ey = enemy.y + (rng() - 0.5) * 14;
        const tracerCol = jet.hasDevilsAnvil || isCrit ? '#fde047' : (jet.team === 'blue' || jet.id === 'p1' ? '#7dd3fc' : '#fda4af');
        if (state.tracers.length > 64) state.tracers.shift();
        state.tracers.push({
          x1: jet.x + Math.cos(jet.heading) * 18,
          y1: jet.y + Math.sin(jet.heading) * 18,
          x2: ex, y2: ey,
          color: tracerCol,
          width: (jet.hasDevilsAnvil || jet.hasTwinSaphei || isCrit) ? 3.0 : 1.9,
          life: 0.11,
          maxLife: 0.11
        });
        applyArenaDamage(state, jet, enemy, shotDmg, isCrit ? 'gunCrit' : 'gun', hooks);
        if (jet.hasDevilsAnvil) {
          enemy.burnTimer = Math.max(enemy.burnTimer, 2.8);
          enemy.burnDps = Math.max(enemy.burnDps, 14);
          enemy._burnOwnerId = jet.id;
        }
        if (jet.sapheiSplashR > 0) {
          pushRing(state, ex, ey, '#fb923c', 5, Math.min(48, jet.sapheiSplashR), jet.plane);
        }
        pushSparks(state, ex, ey, tracerCol, isCrit ? 5 : 2, 115);
        if (hooks.onGunFire) hooks.onGunFire(jet);
        if (state.status !== 'active') return state;
      }

      const hasMissiles = (jet.card && jet.card.weapons && ((jet.card.weapons.sidewinder || 0) + (jet.card.weapons.sparrow || 0) + (jet.card.weapons.phoenix || 0) > 0)) || jet.wildcardTimer > 0;
      const canCrossPlane = Boolean((jet.card && jet.card.weapons && ((jet.card.weapons.sparrow || 0) > 0 || (jet.card.weapons.phoenix || 0) > 0)) || jet.hasAlphaDom || jet.wildcardTimer > 0);
      if (hasMissiles && jet.missileCd <= 0 && distToEnemy <= 760 && distToEnemy >= 120 && (canCrossPlane || jet.plane === enemy.plane)) {
        const cdScale = jet.wildcardTimer > 0 ? 0.65 : 1.0;
        jet.missileCd = jet.missileCdMax * cdScale;
        const volley = jet.missileVolley + (jet.wildcardTimer > 0 ? 1 : 0);
        for (let k = 0; k < volley; k++) {
          const spread = (k - (volley - 1) / 2) * 0.34;
          const a = jet.heading + spread;
          if (state.projectiles.length > 64) state.projectiles.shift();
          state.projectiles.push({
            id: `msl_${Date.now().toString(36)}_${Math.floor(rng() * 9999)}`,
            owner: jet.id,
            targetId: enemy.id,
            isMissile: true,
            crossPlane: canCrossPlane,
            plane: jet.plane,
            x: jet.x + Math.cos(a) * 18,
            y: jet.y + Math.sin(a) * 18,
            vx: Math.cos(a) * 280,
            vy: Math.sin(a) * 280,
            speed: 445 + (jet.hasAlphaDom ? 55 : 0),
            turnRate: 4.3,
            dmg: Math.round(jet.missileDmg * dmgBoost),
            color: jet.team === 'blue' || jet.id === 'p1' ? '#38bdf8' : '#fb7185',
            life: 3.6
          });
        }
        if (hooks.onMissileFire) hooks.onMissileFire(jet);
      }
    }
  }

  // 5. Update Homing Missiles + Goose's Guardian Auto-Flare
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i];
    pr.life -= safeDt;
    if (pr.life <= 0) { state.projectiles.splice(i, 1); continue; }
    const tgt = state.fighters[pr.targetId];
    const atk = state.fighters[pr.owner];
    if (tgt && tgt.hp > 0) {
      const angToTgt = Math.atan2(tgt.y - pr.y, tgt.x - pr.x);
      const curAng = Math.atan2(pr.vy, pr.vx);
      const nextAng = curAng + normAngleDiff(angToTgt, curAng) * Math.min(1, safeDt * pr.turnRate);
      pr.vx = Math.cos(nextAng) * pr.speed;
      pr.vy = Math.sin(nextAng) * pr.speed;
      pr.x += pr.vx * safeDt;
      pr.y += pr.vy * safeDt;

      if (Math.random() < 0.45 && state.particles.length < 220) {
        state.particles.push({
          x: pr.x, y: pr.y, vx: -pr.vx * 0.1, vy: -pr.vy * 0.1,
          color: pr.color, size: 2.5, life: 0.25, maxLife: 0.25
        });
      }

      const dist = Math.hypot(tgt.x - pr.x, tgt.y - pr.y);
      if ((tgt.hasGuardian || tgt.hasDualGuardian) && tgt.guardianAutoFlareCd <= 0 && dist < 86) {
        tgt.guardianAutoFlareCd = tgt.hasDualGuardian ? 3.2 : 5.5;
        pushRing(state, tgt.x, tgt.y, '#fde047', 12, 165, tgt.plane);
        pushFloat(state, tgt.x, tgt.y - 36, "★ GUARDIAN COUNTER-FLARE!", '#fde047', 11);
        if (hooks.onFlare) hooks.onFlare(tgt);
        state.projectiles.splice(i, 1);
        continue;
      }

      if (dist <= 22 && (pr.crossPlane || pr.plane === tgt.plane)) {
        applyArenaDamage(state, atk, tgt, pr.dmg, 'missile', hooks);
        pushRing(state, pr.x, pr.y, pr.color, 8, 66, tgt.plane);
        pushSparks(state, pr.x, pr.y, '#fde047', 12, 175);
        state.screenShake = Math.max(state.screenShake, 8);
        state.projectiles.splice(i, 1);
        if (state.status !== 'active') return state;
      }
    } else {
      pr.x += pr.vx * safeDt;
      pr.y += pr.vy * safeDt;
    }
  }

  // 6. Decay VFX lists
  for (let i = state.tracers.length - 1; i >= 0; i--) {
    state.tracers[i].life -= safeDt;
    if (state.tracers[i].life <= 0) state.tracers.splice(i, 1);
  }
  for (let i = state.rings.length - 1; i >= 0; i--) {
    const r = state.rings[i];
    r.life -= safeDt;
    r.r = r.startR + (r.maxR - r.startR) * (1 - Math.max(0, r.life / r.maxLife));
    if (r.life <= 0) state.rings.splice(i, 1);
  }
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.life -= safeDt;
    pt.x += pt.vx * safeDt;
    pt.y += pt.vy * safeDt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.life -= safeDt;
    ft.y -= 28 * safeDt;
    if (ft.life <= 0) state.floatingTexts.splice(i, 1);
  }

  return state;
}
