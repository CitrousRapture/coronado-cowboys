// ============================================================
// THE PIT: 1V1 INDIAN OCEAN SHRINKING-RING PVP ARENA ENGINE
// ============================================================
// Pure match simulation (`createPitMatchState` / `stepPitMatch`) plus full-screen
// 2D tactical canvas renderer, HUD sync, and Pink-Slip Claim/Crush post-match flow.

import { getPitTierMeta, getCardCrushDust } from './cardSchema.js';
import {
  PIT_NM_TO_PX,
  createPitStormState,
  generateOpposingCarriers,
  stepPitStorm,
  isInsidePitStormSafeZone,
  computeStormBurnDps
} from './pitStormSystem.js';
import {
  createArenaFighter,
  spawnPitPickup
} from './pitCombatBalance.js';
import { renderPitTradingCardHtml } from './pitHubView.js';
import {
  PIT_BINDER_CAP,
  resolvePinkSlipVictory,
  resolvePinkSlipDefeat
} from './cardVault.js';

function normAngleDiff(target, cur) {
  let d = target - cur;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function createPitMatchState({ p1Card, p2Card, rng = Math.random }) {
  const storm = createPitStormState(rng);
  const carriers = generateOpposingCarriers(rng);
  const p1 = createArenaFighter('p1', p1Card, carriers[0]);
  const p2 = createArenaFighter('p2', p2Card, carriers[1]);

  // Seed 3 contested mid-ocean pickups right away to spark early center clashes
  const pickups = [
    spawnPitPickup({ centerX: 0, centerY: 0, radiusPx: 520 }, rng),
    spawnPitPickup({ centerX: 0, centerY: 0, radiusPx: 980 }, rng),
    spawnPitPickup({ centerX: 0, centerY: 0, radiusPx: 980 }, rng)
  ];

  return {
    status: 'active', // 'active' | 'finished'
    winnerId: null,
    loserId: null,
    endReason: null,
    elapsed: 0,
    storm,
    carriers,
    fighters: { p1, p2 },
    projectiles: [],
    tracers: [],
    rings: [],
    particles: [],
    floatingTexts: [],
    pickups,
    pickupTimer: 7.5,
    screenShake: 0,
    bannerText: 'WEAPONS FREE • CLASH AT CENTER!',
    bannerColor: '#fde047',
    bannerTimer: 3.0
  };
}

function pushRing(state, x, y, color, startR, maxR, plane = 1) {
  state.rings.push({ x, y, color, r: startR, startR, maxR, plane, life: 0.36, maxLife: 0.36 });
}

function pushFloat(state, x, y, text, color = '#fde047', size = 12) {
  state.floatingTexts.push({ x, y, text, color, size, life: 1.15, maxLife: 1.15 });
}

function pushSparks(state, x, y, color, count = 8, speed = 150) {
  for (let i = 0; i < count; i++) {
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

function applyArenaDamage(state, attacker, victim, rawDmg, hitKind = 'gun', hooks = {}) {
  if (!victim || victim.hp <= 0 || victim.invuln > 0) return 0;
  const mitigated = Math.max(1, Math.round(rawDmg * (1 - Math.min(0.55, victim.armorMit || 0))));
  victim.hp = Math.max(0, victim.hp - mitigated);
  victim.hitFlash = 0.12;
  if (attacker) {
    attacker.damageDealt = (attacker.damageDealt || 0) + mitigated;
    attacker.hitsLanded = (attacker.hitsLanded || 0) + 1;
  }
  if (hooks.onHit) hooks.onHit(hitKind, victim);
  if (victim.hp <= 0 && state.status === 'active') {
    state.status = 'finished';
    state.loserId = victim.id;
    state.winnerId = victim.id === 'p1' ? 'p2' : 'p1';
    state.endReason = attacker ? 'splash' : 'storm';
    state.screenShake = 18;
    pushRing(state, victim.x, victim.y, '#fde047', 16, 210, victim.plane);
    pushSparks(state, victim.x, victim.y, '#f97316', 28, 240);
    pushSparks(state, victim.x, victim.y, '#fde047', 18, 190);
    if (hooks.onSplash) hooks.onSplash(state.winnerId, state.loserId);
  }
  return mitigated;
}

function triggerFighterFlare(state, jet, hooks = {}) {
  if (jet.flares <= 0 || jet.flareCd > 0) return false;
  jet.flares -= 1;
  jet.flareCd = 1.6;
  const clearR = 215;
  pushRing(state, jet.x, jet.y, '#fde047', 14, clearR, jet.plane);
  pushSparks(state, jet.x, jet.y, '#fef08a', 14, 175);
  pushFloat(state, jet.x, jet.y - 28, 'CHAFF & FLARES!', '#fde047', 11);
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i];
    if (pr.owner === jet.id) continue;
    const d = Math.hypot(pr.x - jet.x, pr.y - jet.y);
    if (d <= clearR) {
      pushSparks(state, pr.x, pr.y, '#fb923c', 6, 120);
      state.projectiles.splice(i, 1);
    }
  }
  if (hooks.onFlare) hooks.onFlare(jet);
  return true;
}

function triggerFighterAltitudeSwap(state, jet, enemy, hooks = {}) {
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
    if (enemy && enemy.hp > 0 && Math.hypot(enemy.x - jet.x, enemy.y - jet.y) <= 195) {
      applyArenaDamage(state, jet, enemy, 36, 'missile', hooks);
    }
  }
  if (hooks.onSwap) hooks.onSwap(jet);
  return true;
}

/**
 * Pure deterministic 1-step simulation of a 1v1 Pit Arena duel.
 */
export function stepPitMatch(state, p1Input, p2Input, dt, hooks = {}, rng = Math.random) {
  if (!state || state.status !== 'active') return state;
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
  if (state.pickupTimer <= 0 && state.pickups.length < 5) {
    state.pickupTimer = 7.5;
    state.pickups.push(spawnPitPickup(state.storm, rng));
  }
  for (let i = state.pickups.length - 1; i >= 0; i--) {
    const pk = state.pickups[i];
    pk.life -= safeDt;
    if (pk.life <= 0) state.pickups.splice(i, 1);
  }

  // 3. Step both fighters
  const pairs = [
    { jet: state.fighters.p1, enemy: state.fighters.p2, input: p1Input || {}, carrier: state.carriers[0] },
    { jet: state.fighters.p2, enemy: state.fighters.p1, input: p2Input || {}, carrier: state.carriers[1] }
  ];

  for (const { jet, enemy, input, carrier } of pairs) {
    if (jet.hp <= 0) continue;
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

    // Incendiary burn tick (Devil's Anvil)
    if (jet.burnTimer > 0) {
      jet.burnTimer = Math.max(0, jet.burnTimer - safeDt);
      jet._burnAcc = (jet._burnAcc || 0) + safeDt;
      if (jet._burnAcc >= 0.4) {
        jet._burnAcc = 0;
        applyArenaDamage(state, enemy, jet, Math.max(3, Math.round((jet.burnDps || 14) * 0.4)), 'gun', hooks);
        pushSparks(state, jet.x, jet.y, '#f97316', 2, 70);
        if (state.status !== 'active') return state;
      }
    }

    if (input.swap) triggerFighterAltitudeSwap(state, jet, enemy, hooks);
    if (input.flare) triggerFighterFlare(state, jet, hooks);

    // Afterburner fuel & boost
    const wantAb = Boolean(input.ab) && jet.abFuel > 2;
    if (wantAb) {
      jet.abActive = true;
      jet.abFuel = Math.max(0, jet.abFuel - 32 * safeDt);
      if (Math.random() < 0.65) {
        state.particles.push({
          x: jet.x - Math.cos(jet.heading) * 20,
          y: jet.y - Math.sin(jet.heading) * 20,
          vx: -Math.cos(jet.heading) * 140 + (Math.random() - 0.5) * 30,
          vy: -Math.sin(jet.heading) * 140 + (Math.random() - 0.5) * 30,
          color: Math.random() < 0.6 ? '#38bdf8' : '#fef08a',
          size: 3.4,
          life: 0.22,
          maxLife: 0.22
        });
      }
    } else {
      jet.abActive = false;
      jet.abFuel = Math.min(100, jet.abFuel + jet.abRechargeRate * safeDt);
    }

    // Steering & forward jet momentum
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
    const carrierSafe = isInsidePitStormSafeZone(state.storm, carrier.x, carrier.y);
    if (carrierSafe) {
      const dc = Math.hypot(jet.x - carrier.x, jet.y - carrier.y);
      if (dc <= carrier.ciwsRadius) {
        if (jet.hp < jet.maxHp) jet.hp = Math.min(jet.maxHp, jet.hp + 11 * safeDt);
        jet.abFuel = Math.min(100, jet.abFuel + 20 * safeDt);
      }
      // Carrier CIWS shoots down enemy missiles approaching home deck
      for (let bi = state.projectiles.length - 1; bi >= 0; bi--) {
        const pr = state.projectiles[bi];
        if (pr.owner !== jet.id && Math.hypot(pr.x - carrier.x, pr.y - carrier.y) <= carrier.ciwsRadius) {
          pushSparks(state, pr.x, pr.y, '#38bdf8', 5, 110);
          state.projectiles.splice(bi, 1);
        }
      }
    }

    // Soft-edge escalating Storm Burn outside the safe ring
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

    // 4. Weapons: Auto-Vulcan 20mm (same altitude) & Homing Missiles
    if (enemy && enemy.hp > 0) {
      const distToEnemy = Math.hypot(enemy.x - jet.x, enemy.y - jet.y);
      const rofBoost = (jet.postRollRofTimer > 0 ? 1.30 : 1.0) * (jet.overchargeTimer > 0 ? 1.32 : 1.0);
      const dmgBoost = (jet.overchargeTimer > 0 ? 1.28 : 1.0) * (jet.wildcardTimer > 0 ? 1.18 : 1.0);

      // Primary 20mm Vulcan guns (must match altitude!)
      if (jet.gunCd <= 0 && jet.plane === enemy.plane && distToEnemy <= jet.gunRangePx) {
        jet.gunCd = jet.gunRofSec / rofBoost;
        const isCrit = rng() < jet.gunCritChance;
        const shotDmg = Math.max(4, Math.round(jet.gunDps * jet.gunRofSec * dmgBoost * (isCrit ? 1.6 : 1.0)));
        const ex = enemy.x + (rng() - 0.5) * 14;
        const ey = enemy.y + (rng() - 0.5) * 14;
        const tracerCol = jet.hasDevilsAnvil || isCrit ? '#fde047' : (jet.id === 'p1' ? '#7dd3fc' : '#fda4af');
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
        }
        if (jet.sapheiSplashR > 0) {
          pushRing(state, ex, ey, '#fb923c', 5, Math.min(48, jet.sapheiSplashR), jet.plane);
        }
        pushSparks(state, ex, ey, tracerCol, isCrit ? 6 : 3, 120);
        if (hooks.onGunFire) hooks.onGunFire(jet);
        if (state.status !== 'active') return state;
      }

      // Secondary Homing Missiles (tracks across altitude if Sparrow/Phoenix/Alpha Dom/Wildcard!)
      const hasMissiles = (jet.card && jet.card.weapons && ((jet.card.weapons.sidewinder || 0) + (jet.card.weapons.sparrow || 0) + (jet.card.weapons.phoenix || 0) > 0)) || jet.wildcardTimer > 0;
      const canCrossPlane = Boolean((jet.card && jet.card.weapons && ((jet.card.weapons.sparrow || 0) > 0 || (jet.card.weapons.phoenix || 0) > 0)) || jet.hasAlphaDom || jet.wildcardTimer > 0);
      if (hasMissiles && jet.missileCd <= 0 && distToEnemy <= 760 && distToEnemy >= 120 && (canCrossPlane || jet.plane === enemy.plane)) {
        const cdScale = jet.wildcardTimer > 0 ? 0.65 : 1.0;
        jet.missileCd = jet.missileCdMax * cdScale;
        const volley = jet.missileVolley + (jet.wildcardTimer > 0 ? 1 : 0);
        for (let k = 0; k < volley; k++) {
          const spread = (k - (volley - 1) / 2) * 0.34;
          const a = jet.heading + spread;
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
            color: jet.id === 'p1' ? '#38bdf8' : '#fb7185',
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

      // Smoke trail
      if (Math.random() < 0.65) {
        state.particles.push({
          x: pr.x, y: pr.y, vx: -pr.vx * 0.1, vy: -pr.vy * 0.1,
          color: pr.color, size: 2.6, life: 0.28, maxLife: 0.28
        });
      }

      const dist = Math.hypot(tgt.x - pr.x, tgt.y - pr.y);
      // Goose's Guardian automatic near-miss counter-flare!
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
        pushSparks(state, pr.x, pr.y, '#fde047', 14, 180);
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

function drawTopDownCarrier(ctx, c, isSafe) {
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(c.heading + Math.PI / 2);

  // Wake
  ctx.fillStyle = 'rgba(224, 242, 254, 0.14)';
  ctx.beginPath();
  ctx.moveTo(-22, 70);
  ctx.lineTo(22, 70);
  ctx.lineTo(36, 175);
  ctx.lineTo(-36, 175);
  ctx.closePath();
  ctx.fill();

  // Hull deck
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = isSafe ? c.color : '#64748b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -88);
  ctx.lineTo(22, -62);
  ctx.lineTo(29, 76);
  ctx.lineTo(-29, 76);
  ctx.lineTo(-24, -62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Centerline & angled landing deck paint
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(-4, -74);
  ctx.lineTo(-10, 66);
  ctx.stroke();
  ctx.setLineDash([]);

  // Island superstructure
  ctx.fillStyle = '#334155';
  ctx.fillRect(10, -24, 12, 34);
  ctx.fillStyle = c.color;
  ctx.fillRect(13, -16, 6, 6);
  ctx.restore();

  // CIWS Protection Bubble
  if (isSafe) {
    ctx.save();
    ctx.strokeStyle = c.color;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.ciwsRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
}

function drawArenaJet(ctx, jet, isLocal, isGhost, elapsed) {
  ctx.save();
  ctx.translate(jet.x, jet.y);

  // Subtle shadow offset
  ctx.save();
  ctx.translate(8, 12);
  ctx.rotate(jet.heading + Math.PI / 2);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(20, 8);
  ctx.lineTo(0, 16);
  ctx.lineTo(-20, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.rotate(jet.heading + Math.PI / 2);
  const rollScaleX = jet.rollTimer > 0 ? Math.cos((jet.rollTimer / 0.38) * Math.PI * 2) : 1;
  ctx.scale(Math.max(0.22, Math.abs(rollScaleX)) * (1 - Math.abs(jet.bank) * 0.14), 1);

  if (isGhost) {
    ctx.globalAlpha = 0.38;
  }

  // Afterburner plumes
  if (jet.abActive && !isGhost) {
    const fl = 14 + Math.sin(elapsed * 48) * 5;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-7, 15); ctx.lineTo(-4, 15 + fl); ctx.lineTo(-1, 15);
    ctx.moveTo(1, 15); ctx.lineTo(4, 15 + fl); ctx.lineTo(7, 15);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(-6, 15); ctx.lineTo(-4, 15 + fl * 0.55); ctx.lineTo(-2, 15);
    ctx.moveTo(2, 15); ctx.lineTo(4, 15 + fl * 0.55); ctx.lineTo(6, 15);
    ctx.fill();
  }

  const bodyCol = jet.hitFlash > 0 ? '#ffffff' : (isLocal ? '#e2e8f0' : '#fca5a5');
  const accent = isLocal ? '#38bdf8' : '#f43f5e';
  ctx.fillStyle = bodyCol;
  ctx.strokeStyle = jet.hasDevilsAnvil ? '#fde047' : accent;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(5, -8);
  ctx.lineTo(24, 4);
  ctx.lineTo(20, 11);
  ctx.lineTo(7, 8);
  ctx.lineTo(11, 18);
  ctx.lineTo(4, 18);
  ctx.lineTo(0, 13);
  ctx.lineTo(-4, 18);
  ctx.lineTo(-11, 18);
  ctx.lineTo(-7, 8);
  ctx.lineTo(-20, 11);
  ctx.lineTo(-24, 4);
  ctx.lineTo(-5, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Canopy
  ctx.fillStyle = jet.overchargeTimer > 0 ? '#fde047' : accent;
  ctx.beginPath();
  ctx.ellipse(0, -8, 2.6, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Altitude mismatch / lock-on HUD ring around opponent
  if (isGhost) {
    ctx.save();
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.65)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(jet.x, jet.y, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '800 9px Orbitron, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fda4af';
    ctx.fillText(jet.plane === 1 ? 'ANGELS 20 • PRESS E' : 'HARD DECK • PRESS E', jet.x, jet.y - 34);
    ctx.restore();
  }
}

/**
 * Mounts and runs a full-screen 1v1 Pit Arena duel inside #pitArenaOverlay.
 */
export function createPitArenaController({
  getVault,
  saveVault,
  audio,
  onReturnToHub
}) {
  let activeMatch = null;
  let activeTransport = null;
  let localId = 'p1';
  let rafId = null;
  let lastTs = 0;
  let snapAccum = 0;
  let resolvedMatchResult = null;
  const keys = {};
  const edgeFlags = { swap: false, flare: false };

  const getEl = (id) => document.getElementById(id);

  function onKeyDown(ev) {
    if (!activeMatch) return;
    keys[ev.code] = true;
    if (!ev.repeat) {
      if (ev.code === 'KeyE') { ev.preventDefault(); edgeFlags.swap = true; }
      if (ev.code === 'KeyF' || ev.code === 'Space') { ev.preventDefault(); edgeFlags.flare = true; }
      if (ev.code === 'Escape') { ev.preventDefault(); abortMatch(); }
    }
  }

  function onKeyUp(ev) {
    keys[ev.code] = false;
  }

  function sampleLocalInput() {
    let ix = 0;
    let iy = 0;
    if (keys.KeyW || keys.ArrowUp) iy -= 1;
    if (keys.KeyS || keys.ArrowDown) iy += 1;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;
    const m = Math.hypot(ix, iy);
    if (m > 1) { ix /= m; iy /= m; }
    const out = {
      ix, iy,
      ab: Boolean(keys.ShiftLeft || keys.ShiftRight),
      swap: edgeFlags.swap,
      flare: edgeFlags.flare,
      fire: true
    };
    edgeFlags.swap = false;
    edgeFlags.flare = false;
    return out;
  }

  function syncArenaHud(match) {
    const me = match.fighters[localId];
    const opp = match.fighters[localId === 'p1' ? 'p2' : 'p1'];
    const st = match.storm;

    const mins = Math.floor(match.elapsed / 60);
    const secs = String(Math.floor(match.elapsed % 60)).padStart(2, '0');
    const clockEl = getEl('pitHudClock');
    const phaseEl = getEl('pitHudStormPhase');
    const radEl = getEl('pitHudStormRadius');
    if (clockEl) clockEl.textContent = `${mins}:${secs}`;
    if (phaseEl) {
      phaseEl.textContent = st.phaseLabel;
      phaseEl.style.color = (st.phase === 'sudden_death' || st.phase === 'wandering') ? '#fda4af' : '#fde047';
    }
    if (radEl) radEl.textContent = `RING ${st.radiusNM.toFixed(1)} NM`;

    const myName = getEl('pitHudMyName');
    const myHpBar = getEl('pitHudMyHpBar');
    const myHpTxt = getEl('pitHudMyHpTxt');
    const myAbBar = getEl('pitHudMyAbBar');
    const myAlt = getEl('pitHudMyAlt');
    const myFlr = getEl('pitHudMyFlares');
    if (myName) myName.textContent = me.title;
    if (myHpBar) myHpBar.style.width = `${Math.max(0, (me.hp / Math.max(1, me.maxHp)) * 100).toFixed(1)}%`;
    if (myHpTxt) myHpTxt.textContent = `${Math.ceil(me.hp)} / ${me.maxHp}`;
    if (myAbBar) myAbBar.style.width = `${Math.max(0, me.abFuel).toFixed(0)}%`;
    if (myAlt) {
      myAlt.textContent = me.plane === 1 ? 'ANGELS 20 [E]' : 'HARD DECK [E]';
      myAlt.style.color = me.plane === 1 ? '#7dd3fc' : '#fde047';
    }
    if (myFlr) myFlr.textContent = `FLARES [F]: ${me.flares}`;

    const oppName = getEl('pitHudOppName');
    const oppHpBar = getEl('pitHudOppHpBar');
    const oppHpTxt = getEl('pitHudOppHpTxt');
    const oppAlt = getEl('pitHudOppAlt');
    if (oppName) oppName.textContent = opp.title;
    if (oppHpBar) oppHpBar.style.width = `${Math.max(0, (opp.hp / Math.max(1, opp.maxHp)) * 100).toFixed(1)}%`;
    if (oppHpTxt) oppHpTxt.textContent = `${Math.ceil(opp.hp)} / ${opp.maxHp}`;
    if (oppAlt) oppAlt.textContent = opp.plane === 1 ? 'OPP: ANGELS 20' : 'OPP: HARD DECK';

    const banner = getEl('pitArenaBanner');
    if (banner) {
      if (match.bannerTimer > 0 && match.bannerText) {
        banner.textContent = match.bannerText;
        banner.style.color = match.bannerColor || '#fde047';
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
      }
    }
  }

  function renderArenaCanvas(match) {
    const canvas = getEl('pitArenaCanvas');
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = window.innerWidth;
    const H = window.innerHeight;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);

    const me = match.fighters[localId];
    const opp = match.fighters[localId === 'p1' ? 'p2' : 'p1'];
    const shakeX = match.screenShake > 0 ? (Math.random() - 0.5) * match.screenShake : 0;
    const shakeY = match.screenShake > 0 ? (Math.random() - 0.5) * match.screenShake : 0;
    const camX = me.x + shakeX;
    const camY = me.y + shakeY;

    // 1. Deep Indian Ocean backdrop
    const oceanGrad = ctx.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, Math.max(W, H) * 0.8);
    oceanGrad.addColorStop(0, '#0a2744');
    oceanGrad.addColorStop(1, '#041224');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W * 0.5 - camX, H * 0.5 - camY);

    // Subtle ocean latitude/longitude tactical wave grid
    const gridStep = 140;
    const startX = Math.floor((camX - W * 0.6) / gridStep) * gridStep;
    const endX = camX + W * 0.6;
    const startY = Math.floor((camY - H * 0.6) / gridStep) * gridStep;
    const endY = camY + H * 0.6;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = startX; gx <= endX; gx += gridStep) {
      ctx.moveTo(gx, startY); ctx.lineTo(gx, endY);
    }
    for (let gy = startY; gy <= endY; gy += gridStep) {
      ctx.moveTo(startX, gy); ctx.lineTo(endX, gy);
    }
    ctx.stroke();

    // 2. Opposing Carriers
    for (const car of match.carriers) {
      drawTopDownCarrier(ctx, car, isInsidePitStormSafeZone(match.storm, car.x, car.y));
    }

    // 3. Mid-Ocean Pickups
    for (const pk of match.pickups) {
      const pulse = 1 + Math.sin(match.elapsed * 6) * 0.14;
      ctx.save();
      ctx.strokeStyle = pk.color;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(pk.x, pk.y, pk.r * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '900 8px Orbitron, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = pk.color;
      ctx.fillText(pk.short, pk.x, pk.y + 3);
      ctx.restore();
    }

    // 4. Shockwave Rings & Particles
    for (const rg of match.rings) {
      ctx.save();
      ctx.strokeStyle = rg.color;
      ctx.globalAlpha = Math.max(0, rg.life / rg.maxLife);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const pt of match.particles) {
      ctx.save();
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Tracers & Homing Missiles
    for (const tr of match.tracers) {
      ctx.save();
      ctx.strokeStyle = tr.color;
      ctx.lineWidth = tr.width;
      ctx.globalAlpha = Math.max(0, tr.life / tr.maxLife);
      ctx.beginPath();
      ctx.moveTo(tr.x1, tr.y1);
      ctx.lineTo(tr.x2, tr.y2);
      ctx.stroke();
      ctx.restore();
    }
    for (const pr of match.projectiles) {
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(Math.atan2(pr.vy, pr.vx));
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = pr.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, 0); ctx.lineTo(-6, -4); ctx.lineTo(-6, 4); ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Lock-on warning diamond when enemy missile is tracking local jet
      if (pr.targetId === localId) {
        ctx.save();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, 13, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 6. Both Jets (draw opposite-altitude opponent as radar ghost!)
    if (opp.hp > 0) drawArenaJet(ctx, opp, false, opp.plane !== me.plane, match.elapsed);
    if (me.hp > 0) drawArenaJet(ctx, me, true, false, match.elapsed);

    // 7. Floating Combat Text
    for (const ft of match.floatingTexts) {
      ctx.save();
      ctx.font = `900 ${ft.size}px Orbitron, monospace`;
      ctx.textAlign = 'center';
      ctx.fillStyle = ft.color;
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // 8. Shrinking Crimson Storm Wall (even-odd mask outside safe radius!)
    const st = match.storm;
    ctx.save();
    ctx.fillStyle = (st.phase === 'sudden_death' || st.phase === 'wandering')
      ? 'rgba(190, 18, 60, 0.30)'
      : 'rgba(159, 18, 57, 0.22)';
    ctx.beginPath();
    ctx.rect(camX - W, camY - H, W * 2, H * 2);
    ctx.arc(st.centerX, st.centerY, st.radiusPx, 0, Math.PI * 2, true);
    ctx.fill('evenodd');

    // Glowing storm border ring
    ctx.strokeStyle = (st.phase === 'sudden_death' || st.phase === 'wandering') ? '#fb7185' : '#f43f5e';
    ctx.lineWidth = 4;
    ctx.setLineDash([18, 10]);
    ctx.lineDashOffset = -match.elapsed * 45;
    ctx.beginPath();
    ctx.arc(st.centerX, st.centerY, st.radiusPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.restore(); // end world transform

    // 9. Off-screen Opponent Directional Chevron
    const oppSX = W * 0.5 + (opp.x - camX);
    const oppSY = H * 0.5 + (opp.y - camY);
    if (opp.hp > 0 && (oppSX < 40 || oppSX > W - 40 || oppSY < 40 || oppSY > H - 40)) {
      const ang = Math.atan2(opp.y - me.y, opp.x - me.x);
      const edgeR = Math.min(W, H) * 0.40;
      const ix = W * 0.5 + Math.cos(ang) * edgeR;
      const iy = H * 0.5 + Math.sin(ang) * edgeR;
      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(ang);
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(12, 0); ctx.lineTo(-7, -7); ctx.lineTo(-4, 0); ctx.lineTo(-7, 7); ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.font = '800 9px Orbitron, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fda4af';
      ctx.fillText(`${(Math.hypot(opp.x - me.x, opp.y - me.y) / PIT_NM_TO_PX).toFixed(1)} NM`, ix, iy - 13);
    }

    // 10. Top-Center Mini Tactical Radar (shows shrinking ring, carriers, pickups, jets!)
    const radR = 54;
    const radCX = W * 0.5;
    const radCY = 104;
    const mapMaxPx = 17.5 * PIT_NM_TO_PX;
    const radScale = (radR - 5) / mapMaxPx;
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(radCX, radCY, radR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Safe storm circle on radar
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(radCX + st.centerX * radScale, radCY + st.centerY * radScale, Math.max(4, st.radiusPx * radScale), 0, Math.PI * 2);
    ctx.stroke();

    // Carriers on radar
    for (const car of match.carriers) {
      ctx.fillStyle = car.color;
      ctx.fillRect(radCX + car.x * radScale - 2.5, radCY + car.y * radScale - 2.5, 5, 5);
    }
    // Pickups on radar
    for (const pk of match.pickups) {
      ctx.fillStyle = pk.color;
      ctx.beginPath();
      ctx.arc(radCX + pk.x * radScale, radCY + pk.y * radScale, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Opponent blip
    if (opp.hp > 0) {
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(radCX + opp.x * radScale, radCY + opp.y * radScale, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Local jet blip
    if (me.hp > 0) {
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(radCX + me.x * radScale, radCY + me.y * radScale, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.restore();
  }

  function showPostMatchOverlay({ didWin, myCard, oppCard, elapsed, damageDealt }) {
    const ov = getEl('pitPostMatchOverlay');
    const badge = getEl('pitPostBadge');
    const title = getEl('pitPostTitle');
    const sub = getEl('pitPostSub');
    const cardWrap = getEl('pitPostCardPreview');
    const actionsWrap = getEl('pitPostActions');
    const statusEl = getEl('pitPostStatus');
    if (!ov) return;

    const vault = getVault();
    const mins = Math.floor((elapsed || 0) / 60);
    const secs = String(Math.floor((elapsed || 0) % 60)).padStart(2, '0');
    const crushDust = oppCard && !oppCard.isRental ? getCardCrushDust(oppCard) : 20;
    resolvedMatchResult = { didWin, myCard, oppCard, resolved: false };

    if (didWin) {
      if (badge) badge.textContent = '★ VICTORY IN THE PIT • PINK-SLIP STAKES ★';
      if (title) { title.textContent = 'SPLASH ONE! CLAIM YOUR SPOILS'; title.style.color = '#fde047'; }
      if (sub) sub.textContent = `Duel Time ${mins}:${secs} • Damage Dealt ${Math.round(damageDealt || 0)} • Choose whether to Claim their Trading Card or Crush it into Card Dust.`;
      if (cardWrap) cardWrap.innerHTML = renderPitTradingCardHtml(oppCard, { compact: false, showActions: false });
      const binderFull = vault.cards.length >= PIT_BINDER_CAP;
      if (actionsWrap) {
        actionsWrap.innerHTML = oppCard.isRental
          ? `<button type="button" id="pitPostCrushBtn" class="btn-catapult w-full py-3 rounded-xl font-arcade text-xs font-black tracking-widest cursor-pointer">⚡ COLLECT LOANER BOUNTY (+20 DUST)</button>`
          : `
            <button type="button" id="pitPostClaimBtn" ${binderFull ? 'disabled' : ''} class="btn-emerald flex-1 py-3 px-4 rounded-xl font-arcade text-xs font-black tracking-wider text-white cursor-pointer ${binderFull ? 'opacity-45 cursor-not-allowed' : ''}">
              ${binderFull ? `BINDER FULL (${PIT_BINDER_CAP}/${PIT_BINDER_CAP})` : '★ CLAIM OPPONENT CARD'}
            </button>
            <button type="button" id="pitPostCrushBtn" class="btn-danger flex-1 py-3 px-4 rounded-xl font-arcade text-xs font-black tracking-wider text-rose-100 cursor-pointer">
              💥 CRUSH FOR +${crushDust} DUST
            </button>
          `;
      }
      if (statusEl) statusEl.textContent = binderFull ? 'Your 24-card binder is full. Crush this card for Dust or free a slot later.' : `Binder Space: ${vault.cards.length} / ${PIT_BINDER_CAP} slots used.`;

      const claimBtn = getEl('pitPostClaimBtn');
      const crushBtn = getEl('pitPostCrushBtn');
      if (claimBtn) {
        claimBtn.addEventListener('click', () => {
          if (resolvedMatchResult.resolved) return;
          const res = resolvePinkSlipVictory(vault, oppCard, 'claim');
          if (res.ok) {
            resolvedMatchResult.resolved = true;
            saveVault(vault);
            if (audio && audio.cardMint) audio.cardMint();
            if (statusEl) statusEl.textContent = `✓ CLAIMED "${oppCard.title}" INTO YOUR PIT BINDER!`;
            if (actionsWrap) actionsWrap.innerHTML = `<button type="button" id="pitPostDoneBtn" class="btn-catapult w-full py-3 rounded-xl font-arcade text-xs font-black tracking-widest cursor-pointer">RETURN TO PIT VAULT ▶</button>`;
            getEl('pitPostDoneBtn')?.addEventListener('click', () => closeArenaToHub());
          }
        });
      }
      if (crushBtn) {
        crushBtn.addEventListener('click', () => {
          if (resolvedMatchResult.resolved) return;
          const res = resolvePinkSlipVictory(vault, oppCard, 'crush');
          if (res.ok) {
            resolvedMatchResult.resolved = true;
            saveVault(vault);
            if (audio && audio.cardCrush) audio.cardCrush();
            if (statusEl) statusEl.textContent = `💥 CRUSHED FOR +${res.dustGained} CARD DUST (TOTAL: ${vault.cardDust} DUST)!`;
            if (actionsWrap) actionsWrap.innerHTML = `<button type="button" id="pitPostDoneBtn" class="btn-catapult w-full py-3 rounded-xl font-arcade text-xs font-black tracking-widest cursor-pointer">RETURN TO PIT VAULT ▶</button>`;
            getEl('pitPostDoneBtn')?.addEventListener('click', () => closeArenaToHub());
          }
        });
      }
    } else {
      resolvePinkSlipDefeat(vault, myCard && myCard.id);
      saveVault(vault);
      if (badge) badge.textContent = '☠ SHOT DOWN IN THE PIT ☠';
      if (title) { title.textContent = 'MAYDAY! PINK-SLIP LOST'; title.style.color = '#fb7185'; }
      if (sub) {
        sub.textContent = myCard && myCard.isRental
          ? `Duel Time ${mins}:${secs} • Loaner F-14A protected from theft. Regroup and launch again!`
          : `Duel Time ${mins}:${secs} • "${myCard.title}" was forfeited to ${oppCard.callsign} in the Pit.`;
      }
      if (cardWrap) cardWrap.innerHTML = renderPitTradingCardHtml(myCard, { compact: false, showActions: false });
      if (actionsWrap) {
        actionsWrap.innerHTML = `<button type="button" id="pitPostDoneBtn" class="btn-catapult w-full py-3 rounded-xl font-arcade text-xs font-black tracking-widest cursor-pointer">RETURN TO PIT VAULT ▶</button>`;
        getEl('pitPostDoneBtn')?.addEventListener('click', () => closeArenaToHub());
      }
      if (statusEl) statusEl.textContent = `Remaining Binder Cards: ${vault.cards.length} / ${PIT_BINDER_CAP} (Stock Cadet Loaner always available at 0 cards).`;
    }

    ov.classList.remove('hidden');
    ov.classList.add('flex');
  }

  function cleanupLoop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    if (activeTransport) { activeTransport.close(); activeTransport = null; }
  }

  function closeArenaToHub() {
    cleanupLoop();
    activeMatch = null;
    getEl('pitArenaOverlay')?.classList.add('hidden');
    getEl('pitPostMatchOverlay')?.classList.add('hidden');
    getEl('pitPostMatchOverlay')?.classList.remove('flex');
    if (onReturnToHub) onReturnToHub();
  }

  function abortMatch() {
    closeArenaToHub();
  }

  function startMatch({ localCard, transport }) {
    cleanupLoop();
    activeTransport = transport;
    localId = transport.role === 'guest' ? 'p2' : 'p1';

    const arenaOv = getEl('pitArenaOverlay');
    const waitBanner = getEl('pitArenaWaitBanner');
    if (arenaOv) {
      arenaOv.classList.remove('hidden');
    }
    if (waitBanner) {
      waitBanner.classList.toggle('hidden', transport.kind === 'local_ai');
      waitBanner.textContent = `WAITING FOR OPPONENT IN ROOM "${transport.roomCode}" (OPEN A 2ND TAB & CLICK JOIN)...`;
    }

    transport.onMatchReady(({ opponentCard }) => {
      if (waitBanner) waitBanner.classList.add('hidden');
      const p1Card = localId === 'p1' ? localCard : opponentCard;
      const p2Card = localId === 'p1' ? opponentCard : localCard;
      activeMatch = createPitMatchState({ p1Card, p2Card });
      lastTs = performance.now();
      snapAccum = 0;

      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);

      const sfxHooks = {
        onHit: (kind) => { if (audio && audio.hit) audio.hit(kind === 'storm' ? 'gun' : kind); },
        onGunFire: () => { if (audio && audio.vulcan) audio.vulcan(); },
        onMissileFire: () => { if (audio && audio.foxTwo) audio.foxTwo(); },
        onFlare: () => { if (audio && audio.chaff) audio.chaff(); },
        onSwap: (j) => { if (audio && audio.planeSwap) audio.planeSwap(j.plane === 1); },
        onPickup: () => { if (audio && audio.pickup) audio.pickup(3); },
        onKlaxon: () => { if (audio && audio.bossPhaseHorn) audio.bossPhaseHorn(); },
        onSplash: () => { if (audio && audio.explode) audio.explode(true); }
      };

      if (transport.role === 'guest') {
        transport.onSnapshot((snap) => {
          if (snap) activeMatch = snap;
        });
        transport.onMatchEnd((res) => {
          cleanupLoop();
          showPostMatchOverlay({
            didWin: res.winnerId === localId,
            myCard: localCard,
            oppCard: opponentCard,
            elapsed: res.elapsed,
            damageDealt: res.p2Damage
          });
        });
      }

      const tick = (now) => {
        if (!activeMatch) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;

        const myInput = sampleLocalInput();
        if (transport.role === 'host') {
          const remoteInput = transport.sampleRemoteInput(activeMatch.fighters.p2, activeMatch.fighters.p1, activeMatch);
          stepPitMatch(activeMatch, myInput, remoteInput, dt, sfxHooks);
          snapAccum += dt;
          if (snapAccum >= 0.033) {
            snapAccum = 0;
            transport.broadcastSnapshot(activeMatch);
          }
          if (activeMatch.status === 'finished') {
            const finalMatch = activeMatch;
            transport.sendMatchEnd({
              winnerId: finalMatch.winnerId,
              loserId: finalMatch.loserId,
              elapsed: finalMatch.elapsed,
              p2Damage: finalMatch.fighters.p2.damageDealt
            });
            cleanupLoop();
            showPostMatchOverlay({
              didWin: finalMatch.winnerId === localId,
              myCard: localCard,
              oppCard: opponentCard,
              elapsed: finalMatch.elapsed,
              damageDealt: finalMatch.fighters.p1.damageDealt
            });
            return;
          }
        } else {
          transport.sendLocalInput(myInput);
        }

        renderArenaCanvas(activeMatch);
        syncArenaHud(activeMatch);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    });
  }

  getEl('pitArenaExitBtn')?.addEventListener('click', () => {
    if (audio && audio.click) audio.click();
    abortMatch();
  });

  return {
    startMatch,
    abortMatch,
    getActiveMatch: () => activeMatch,
    debugTriggerVictory: (oppCard) => {
      cleanupLoop();
      const vault = getVault();
      const myCard = (vault && vault.cards && vault.cards[0]) || oppCard;
      showPostMatchOverlay({
        didWin: true,
        myCard,
        oppCard,
        elapsed: 64,
        damageDealt: 342
      });
    }
  };
}
