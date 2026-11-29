// ============================================================
// SECONDARY ORDNANCE SYSTEM (PASSIVE AREA-EFFECT PAYLOADS)
// ============================================================
// Designed so primary guns carry the main combat workload while passive
// secondary launches ("missiles" today, airframe-specific mechanics later)
// fire much less frequently with weighty, high-impact area-of-effect blasts
// and generous scaling headroom from L1 to L10.

export const SECONDARY_ORDNANCE_CONFIG = Object.freeze({
  sidewinder: Object.freeze({
    baseCdSec: 4.6,
    cdStepPerLvl: 0.22,
    minCdSec: 2.1,
    baseDmg: 42,
    dmgPerLvl: 13,
    baseBlastR: 58,
    blastPerLvl: 5,
    splashDmgRatio: 0.60,
    maxBaseCount: 3,
    maxCountWithTree: 4
  }),
  sparrow: Object.freeze({
    baseCdSec: 6.2,
    cdStepPerLvl: 0.28,
    minCdSec: 2.8,
    baseDmg: 64,
    dmgPerLvl: 18,
    baseBlastR: 82,
    blastPerLvl: 6,
    splashDmgRatio: 0.65,
    maxBaseCount: 2,
    maxCountWithTree: 3
  }),
  phoenix: Object.freeze({
    baseCdSec: 9.5,
    cdStepPerLvl: 0.44,
    minCdSec: 4.2,
    baseDmg: 115,
    dmgPerLvl: 28,
    baseBlastR: 118,
    blastPerLvl: 10,
    splashDmgRatio: 0.72,
    maxBaseCount: 3,
    maxCountWithTree: 4
  }),
  procs: Object.freeze({
    rioRippleShaveSec: 0.22,
    rioRippleInternalCdSec: 1.4,
    alphaStrikeKillsMin: 12,
    alphaStrikeMaxCount: 2,
    alphaStrikeBlastR: 128,
    maxSubSeekers: 2
  })
});

/**
 * Airframe secondary mechanic registry (extensible hook for future airframe-unique
 * non-missile secondary attacks sharing the same passive secondary slots).
 */
export const SECONDARY_MECHANIC_REGISTRY = Object.freeze({
  default_missiles: Object.freeze({
    id: 'default_missiles',
    label: 'STAND-OFF MUNITIONS',
    usesAreaBlast: true,
    groundBonusMult: 1.0,
    crossPlaneSmart: false
  }),
  f18: Object.freeze({
    id: 'f18_hybrid_agm',
    label: 'HYBRID AGM + AAM MUNITIONS',
    usesAreaBlast: true,
    groundBonusMult: 1.25,
    crossPlaneSmart: true
  })
});

/**
 * Resolves the active secondary mechanic descriptor for an airframe.
 * Future airframe reworks can map specific aircraft IDs to non-missile mechanics here.
 */
export function getAirframeSecondaryMechanic(aircraftId = 'f14') {
  return SECONDARY_MECHANIC_REGISTRY[aircraftId] || SECONDARY_MECHANIC_REGISTRY.default_missiles;
}

/**
 * Resolves which altitude plane(s) an airframe's secondary munitions may target and hit.
 * F-14A Tomcat is a pure Angels 20 fleet interceptor: all Tomcat munitions hit Angels 20
 * (plane 1) air targets ONLY, leaving its M61A1 Vulcan gun as its only way to engage Hard Deck targets.
 */
export function getAirframeMunitionPlanePolicy(aircraftId = 'f14') {
  if (aircraftId === 'f14') {
    return Object.freeze({
      airOnly: true,
      allowedPlanes: Object.freeze([1]),
      label: 'ANGELS 20 AIR-TO-AIR ONLY'
    });
  }
  return Object.freeze({
    airOnly: false,
    allowedPlanes: Object.freeze([0, 1]),
    label: 'DUAL-ALTITUDE MUNITIONS'
  });
}

export function canMunitionTargetEnemy(aircraftId = 'f14', enemyPlane = 1) {
  const policy = getAirframeMunitionPlanePolicy(aircraftId);
  if (policy.airOnly) return enemyPlane === 1;
  return enemyPlane === 0 || enemyPlane === 1;
}

/**
 * Computes the next passive secondary ordnance salvo parameters for a slot
 * ('sidewinder' | 'sparrow' | 'phoenix'), keeping munition volume low and deliberate
 * while scaling blast radius, damage, and modest salvo size across L1..L10.
 */
export function computeSecondarySalvoPlan({
  slot = 'sidewinder',
  level = 1,
  treeBonuses = {},
  mslDmgMult = 1.0,
  aircraftId = 'f14',
  config = SECONDARY_ORDNANCE_CONFIG
} = {}) {
  const lvl = Math.max(1, Math.floor(Number(level) || 1));
  const tb = treeBonuses || {};
  const cdMult = Number.isFinite(tb.missileCdMult) ? Math.max(0.65, tb.missileCdMult) : 1.0;
  const dmgMult = Number.isFinite(mslDmgMult) ? Math.max(0.1, mslDmgMult) : 1.0;
  const spec = config[slot] || config.sidewinder;
  const mechanic = getAirframeSecondaryMechanic(aircraftId);
  const planePolicy = getAirframeMunitionPlanePolicy(aircraftId);

  const rawCd = Math.max(spec.minCdSec, spec.baseCdSec - (lvl - 1) * spec.cdStepPerLvl);
  const cooldownSec = Math.max(spec.minCdSec, rawCd * cdMult);

  let baseCount = 1;
  let treeExtra = 0;
  if (slot === 'sidewinder') {
    // 1 at L1-4, 2 at L5-8, 3 at L9-10 (+1 with TWS tree node, capped cleanly)
    baseCount = lvl >= 9 ? 3 : (lvl >= 5 ? 2 : 1);
    treeExtra = tb.extraTwsSalvo > 0 ? 1 : 0;
  } else if (slot === 'sparrow') {
    // 1 at L1-5, 2 at L6-10 (+1 with TWS tree node, capped cleanly)
    baseCount = lvl >= 6 ? 2 : 1;
    treeExtra = tb.extraTwsSalvo > 0 ? 1 : 0;
  } else {
    // Phoenix / Heavy Strike: 1 at L1-4, 2 at L5-8, 3 at L9-10 (+1 with 6-Rail/JSOW Pallet, capped at 4)
    baseCount = lvl >= 9 ? 3 : (lvl >= 5 ? 2 : 1);
    treeExtra = tb.hasSixPallet ? 1 : 0;
  }
  const count = Math.min(spec.maxCountWithTree, Math.min(spec.maxBaseCount, baseCount) + treeExtra);

  const directDmg = Math.round((spec.baseDmg + (lvl - 1) * spec.dmgPerLvl) * dmgMult);
  const blastMult = (slot === 'phoenix' && tb.hasSixPallet) ? 1.24 : 1.0;
  const blastR = Math.round((spec.baseBlastR + (lvl - 1) * spec.blastPerLvl) * blastMult);
  const groundBonusMult = mechanic.groundBonusMult || 1.0;

  const isS4 = aircraftId === 's4';
  const isF18 = aircraftId === 'f18';
  if (slot === 'sidewinder') {
    return {
      slot,
      mechanicId: mechanic.id,
      airOnly: planePolicy.airOnly,
      groundBonusMult,
      count,
      cooldownSec,
      directDmg,
      blastR,
      splashDmgRatio: spec.splashDmgRatio,
      ringColor: isS4 ? '#34d399' : (isF18 ? '#f59e0b' : '#fb923c'),
      burstColor: isS4 ? '#a855f7' : (isF18 ? '#f59e0b' : '#fb923c'),
      burstColor2: isS4 ? '#34d399' : '#fde047',
      burstKind: isS4 ? 'singularity' : 'flak',
      spawnSubs: false,
      subSeekerCount: 0,
      screenPulse: 0.025
    };
  }
  if (slot === 'sparrow') {
    return {
      slot,
      mechanicId: mechanic.id,
      airOnly: planePolicy.airOnly,
      groundBonusMult,
      count,
      cooldownSec,
      directDmg,
      blastR,
      splashDmgRatio: spec.splashDmgRatio,
      ringColor: isS4 ? '#e879f9' : (isF18 ? '#38bdf8' : '#38bdf8'),
      burstColor: isS4 ? '#e879f9' : (isF18 ? '#fb923c' : '#38bdf8'),
      burstColor2: isS4 ? '#34d399' : '#bae6fd',
      burstKind: isS4 ? 'singularity' : 'detonation',
      spawnSubs: false,
      subSeekerCount: 0,
      screenPulse: 0.04
    };
  }
  return {
    slot: 'phoenix',
    mechanicId: mechanic.id,
    airOnly: planePolicy.airOnly,
    groundBonusMult,
    count,
    cooldownSec,
    directDmg,
    blastR,
    splashDmgRatio: spec.splashDmgRatio,
    ringColor: isS4 ? '#34d399' : (isF18 ? '#f97316' : '#fde047'),
    burstColor: isS4 ? '#a855f7' : (isF18 ? '#f97316' : '#facc15'),
    burstColor2: isS4 ? '#34d399' : '#fde047',
    burstKind: isS4 ? 'singularity' : 'detonation',
    spawnSubs: Boolean(tb.hasSixPallet),
    subSeekerCount: tb.hasSixPallet ? Math.min(config.procs.maxSubSeekers, Math.max(1, (tb.subSeekerCount || 2) - 1)) : 0,
    screenPulse: 0.08
  };
}

/**
 * Resolves unified AoE detonation parameters for any secondary projectile on impact.
 */
export function getSecondaryDetonationProfile(bullet) {
  if (!bullet) return null;
  const isSuper = bullet.kind === 'superPhoenix';
  const isPhoenix = bullet.kind === 'phoenix';
  const isSparrow = bullet.kind === 'sparrow';
  const isSidewinder = bullet.kind === 'sidewinder';
  if (!isSuper && !isPhoenix && !isSparrow && !isSidewinder) return null;

  const isFoo = bullet.vfxStyle === 'foo_orb';
  const defaultBlast = isSuper ? 128 : (isPhoenix ? 118 : (isSparrow ? 82 : 58));
  const defaultSplash = isSuper ? 0.75 : (isPhoenix ? 0.72 : (isSparrow ? 0.65 : 0.60));

  return {
    blastR: bullet.blastR || defaultBlast,
    splashDmgRatio: bullet.splashDmgRatio || defaultSplash,
    ringColor: bullet.ringColor || (isFoo ? '#34d399' : (isSparrow ? '#38bdf8' : (isSidewinder ? '#fb923c' : '#fde047'))),
    burstColor: bullet.burstColor || (isFoo ? '#a855f7' : (isSuper ? '#fef08a' : (isSparrow ? '#38bdf8' : (isSidewinder ? '#fb923c' : '#facc15')))),
    burstColor2: bullet.burstColor2 || (isFoo ? '#34d399' : (isSparrow ? '#bae6fd' : (isSidewinder ? '#fde047' : '#f97316'))),
    burstKind: bullet.burstKind || (isFoo ? 'singularity' : (isSidewinder ? 'flak' : 'detonation')),
    screenPulse: bullet.screenPulse !== undefined ? bullet.screenPulse : (isSuper ? 0.12 : (isPhoenix ? 0.08 : (isSparrow ? 0.04 : 0.025))),
    heavyRing: Boolean(isPhoenix || isSuper || bullet.spawnSubs)
  };
}
