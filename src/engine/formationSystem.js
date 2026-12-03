// ============================================================
// MODULAR SQUADRON, NAVAL & ARMOR FORMATION SYSTEM (WING-LOCK)
// ============================================================
// Toggleable, pure-logic formation manager layered over enemySpawner.js.
// Normal enemies can spawn either as solo interceptors/scouts (~38%) or in
// tight military formations (2-4 units) using wing-lock kinematics:
// - Wingmen track their leader's rotating frame via critically-damped
//   slot lock + synchronized parallel heading + subtle organic micro-bob.
// - Active formation leaders fly smooth, sweeping squadron banks so V,
//   Finger-4, and Echelon silhouettes stay crisp through every turn.
// - On close player merge, leader damage/loss, or heavy collision shove,
//   the entire squadron executes a synchronized opposing-flank BREAK!

export const FORMATIONS_ENABLED = true;

export const FORMATION_TUNING = Object.freeze({
  airBreakDistPx: 165,
  surfaceBreakDistPx: 150,
  airLockRate: 13.5,
  surfaceLockRate: 7.5,
  airHeadingLockRate: 14.5,
  surfaceHeadingLockRate: 5.5,
  airBobPx: 2.6,
  surfaceBobPx: 1.4,
  leaderAirMaxTurnRate: 1.55,
  leaderDamageBreakRatio: 0.80,
  knockBreakSpeedPx: 180,
  breakYawRad: 0.30
});

export const FORMATION_PATTERNS = Object.freeze({
  // Air Squadrons (Angels 20) — tight wingtip-to-wingtip military spacing
  pair2: Object.freeze({
    id: 'pair2', domain: 'air', minThreat: 1, weight: 30,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -42, right: 46 })
    ])
  }),
  vic3: Object.freeze({
    id: 'vic3', domain: 'air', minThreat: 1, weight: 32,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -44, right: -48 }),
      Object.freeze({ fwd: -44, right: 48 })
    ])
  }),
  finger4: Object.freeze({
    id: 'finger4', domain: 'air', minThreat: 2, weight: 22,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -42, right: -46 }),
      Object.freeze({ fwd: -42, right: 46 }),
      Object.freeze({ fwd: -84, right: 92 })
    ])
  }),
  echelon4: Object.freeze({
    id: 'echelon4', domain: 'air', minThreat: 2, weight: 16,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -38, right: 42 }),
      Object.freeze({ fwd: -76, right: 84 }),
      Object.freeze({ fwd: -114, right: 126 })
    ])
  }),
  escort3: Object.freeze({
    id: 'escort3', domain: 'air', minThreat: 2, weight: 20, mixedWingmanType: 'mig28',
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -38, right: -56 }),
      Object.freeze({ fwd: -38, right: 56 })
    ])
  }),

  // Naval Task Groups (Hard Deck Ocean)
  wolfpack3: Object.freeze({
    id: 'wolfpack3', domain: 'naval', minThreat: 1, weight: 34,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -64, right: -58 }),
      Object.freeze({ fwd: -64, right: 58 })
    ])
  }),
  line_ahead3: Object.freeze({
    id: 'line_ahead3', domain: 'naval', minThreat: 1, weight: 30,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -84, right: 0 }),
      Object.freeze({ fwd: -168, right: 0 })
    ])
  }),
  screen3: Object.freeze({
    id: 'screen3', domain: 'naval', minThreat: 2, weight: 24,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -42, right: -74 }),
      Object.freeze({ fwd: -42, right: 74 })
    ])
  }),

  // Armor Columns (Hard Deck Land)
  spearhead3: Object.freeze({
    id: 'spearhead3', domain: 'armor', minThreat: 1, weight: 34,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -56, right: -52 }),
      Object.freeze({ fwd: -56, right: 52 })
    ])
  }),
  convoy4: Object.freeze({
    id: 'convoy4', domain: 'armor', minThreat: 2, weight: 26,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -66, right: 0 }),
      Object.freeze({ fwd: -132, right: 0 }),
      Object.freeze({ fwd: -198, right: 0 })
    ])
  })
});

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function resolveFormationDomain(plane = 1, onOcean = true) {
  if (plane === 1) return 'air';
  return onOcean ? 'naval' : 'armor';
}

export function rollFormationPlan({
  plane = 1,
  onOcean = true,
  threatLvl = 1,
  remainingCap = 1,
  leadType = null,
  zone1Kills = 10,
  enabled = FORMATIONS_ENABLED,
  rng = Math.random
} = {}) {
  if (!enabled || remainingCap < 2 || leadType === 'ace') {
    return { isFormation: false, pattern: null, count: 1, cooldownMult: 1.0, wingmanType: null };
  }

  // Keep ~38% of spawns as solo interceptors/scouts so airspace feels organic
  const soloChance = zone1Kills < 4 ? 0.55 : 0.38;
  if (rng() < soloChance) {
    return { isFormation: false, pattern: null, count: 1, cooldownMult: 1.0, wingmanType: null };
  }

  const domain = resolveFormationDomain(plane, onOcean);
  const candidates = Object.values(FORMATION_PATTERNS).filter(
    (p) => p.domain === domain && p.minThreat <= Math.max(1, threatLvl) && p.slots.length <= remainingCap
  );
  if (candidates.length === 0) {
    return { isFormation: false, pattern: null, count: 1, cooldownMult: 1.0, wingmanType: null };
  }

  const totalW = candidates.reduce((sum, p) => sum + p.weight, 0);
  let r = rng() * totalW;
  let picked = candidates[candidates.length - 1];
  for (let i = 0; i < candidates.length; i++) {
    r -= candidates[i].weight;
    if (r <= 0) {
      picked = candidates[i];
      break;
    }
  }

  const count = picked.slots.length;
  return {
    isFormation: true,
    pattern: picked,
    count,
    // Scale next wave delay proportionally so formations keep total enemy density balanced
    cooldownMult: Number((1 + (count - 1) * 0.42).toFixed(2)),
    wingmanType: picked.mixedWingmanType || null
  };
}

export function computeFormationSlotWorldPos(leader, slot) {
  const ang = leader.angle || 0;
  const fx = Math.cos(ang);
  const fy = Math.sin(ang);
  const rx = -fy;
  const ry = fx;
  return {
    x: leader.x + fx * slot.fwd + rx * slot.right,
    y: leader.y + fy * slot.fwd + ry * slot.right
  };
}

let _nextFormationId = 1;

export function attachFormationGroup(pattern, leader, wingmen = []) {
  if (!pattern || !leader) return null;
  const groupId = _nextFormationId++;
  const members = [leader, ...wingmen];
  const group = {
    id: groupId,
    patternId: pattern.id,
    broken: false,
    breakReason: null,
    leaderInitHp: leader.hp || 100,
    members
  };

  leader.formation = {
    id: groupId,
    patternId: pattern.id,
    role: 'leader',
    leader: null,
    slot: pattern.slots[0],
    slotIndex: 0,
    bobPhase: 0,
    group,
    broken: false
  };

  for (let i = 0; i < wingmen.length; i++) {
    const wm = wingmen[i];
    const slot = pattern.slots[i + 1] || { fwd: -52 * (i + 1), right: 0 };
    const pos = computeFormationSlotWorldPos(leader, slot);
    wm.x = pos.x;
    wm.y = pos.y;
    wm.angle = leader.angle;
    wm.turnSign = leader.turnSign;
    wm.maneuver = leader.maneuver;
    wm.formation = {
      id: groupId,
      patternId: pattern.id,
      role: 'wingman',
      leader,
      slot,
      slotIndex: i + 1,
      bobPhase: (i + 1) * 2.17,
      bobTimer: 0,
      _prevSlotX: pos.x,
      _prevSlotY: pos.y,
      group,
      broken: false
    };
  }
  return groupId;
}

/**
 * Returns true if the given enemy is actively leading an unbroken formation
 * with at least one living wingman still in slot.
 */
export function isFormationLeaderActive(enemy) {
  const fm = enemy && enemy.formation;
  if (!fm || fm.role !== 'leader' || fm.broken) return false;
  const group = fm.group;
  if (!group || group.broken) return false;
  for (let i = 1; i < group.members.length; i++) {
    const m = group.members[i];
    if (m && m.hp > 0 && m.formation && !m.formation.broken) return true;
  }
  return false;
}

/**
 * Breaks the entire squadron cleanly at once, assigning opposing flank turn
 * directions and a crisp outward break yaw so wingmen fan out like real fighters.
 */
export function breakFormationGroup(group, reason = 'merge') {
  if (!group || group.broken) return false;
  group.broken = true;
  group.breakReason = reason;

  for (let i = 0; i < group.members.length; i++) {
    const m = group.members[i];
    if (!m || !m.formation) continue;
    const fm = m.formation;
    fm.broken = true;
    if (fm.role === 'wingman' && !m.isSurface) {
      const side = (fm.slot && fm.slot.right !== 0)
        ? Math.sign(fm.slot.right)
        : (fm.slotIndex % 2 === 1 ? -1 : 1);
      m.turnSign = side;
      m.angle = normalizeAngle((m.angle || 0) + side * FORMATION_TUNING.breakYawRad);
    }
    m.formation = null;
  }
  return true;
}

export function stepFormationWingmanSteering(enemy, {
  dt = 0.016,
  player = null,
  isOceanAt = null
} = {}) {
  const fm = enemy && enemy.formation;
  if (!fm || fm.role !== 'wingman' || fm.broken) return false;

  const group = fm.group;
  if (group && group.broken) {
    fm.broken = true;
    enemy.formation = null;
    return false;
  }

  const leader = fm.leader;
  // Break entire squadron cleanly if leader is destroyed, fleeing, or changed plane
  if (!leader || leader.hp <= 0 || leader.fleeing || leader.plane !== enemy.plane) {
    if (group) breakFormationGroup(group, 'leader_lost');
    fm.broken = true;
    enemy.formation = null;
    return false;
  }

  // If leader takes notable combat damage, squadron executes defensive break!
  if (group && group.leaderInitHp > 0 && leader.hp < group.leaderInitHp * FORMATION_TUNING.leaderDamageBreakRatio) {
    breakFormationGroup(group, 'leader_hit');
    return false;
  }

  // If this wingman just took a heavy Burner Check / Wake-Shove, break cleanly
  if (Math.hypot(enemy._knockVx || 0, enemy._knockVy || 0) > FORMATION_TUNING.knockBreakSpeedPx) {
    if (group) breakFormationGroup(group, 'impact_shove');
    else {
      fm.broken = true;
      enemy.formation = null;
    }
    return false;
  }

  // Synchronized squadron break when merging close to the player!
  if (player && player.plane === enemy.plane) {
    const breakDist = enemy.isSurface
      ? FORMATION_TUNING.surfaceBreakDistPx
      : FORMATION_TUNING.airBreakDistPx;
    const pDist = Math.hypot(player.x - enemy.x, player.y - enemy.y);
    const lDist = Math.hypot(player.x - leader.x, player.y - leader.y);
    if (pDist < breakDist || lDist < breakDist) {
      if (group) breakFormationGroup(group, 'merge');
      else {
        fm.broken = true;
        enemy.formation = null;
      }
      return false;
    }
  }

  const safeDt = Math.max(0.001, Math.min(0.05, Number(dt) || 0.016));
  fm.bobTimer = (fm.bobTimer || 0) + safeDt;

  // Target slot in leader's rotating local frame + tiny organic pilot micro-bob
  const leadAng = leader.angle || 0;
  const fx = Math.cos(leadAng);
  const fy = Math.sin(leadAng);
  const rx = -fy;
  const ry = fx;

  const bobAmp = enemy.isSurface ? FORMATION_TUNING.surfaceBobPx : FORMATION_TUNING.airBobPx;
  const bobPhase = (fm.bobPhase || 0) + fm.bobTimer * (enemy.isSurface ? 1.4 : 2.3);
  const bobFwd = Math.sin(bobPhase) * bobAmp * 0.7;
  const bobRight = Math.cos(bobPhase * 0.85) * bobAmp;

  const baseTarget = computeFormationSlotWorldPos(leader, fm.slot);
  const targetX = baseTarget.x + fx * bobFwd + rx * bobRight;
  const targetY = baseTarget.y + fy * bobFwd + ry * bobRight;

  // Feed-forward the exact motion of the leader's rotated slot so wingmen bank
  // in zero-lag locked formation (eliminating steady-state v/k trailing lag).
  let ffX = 0;
  let ffY = 0;
  if (Number.isFinite(fm._prevSlotX) && Number.isFinite(fm._prevSlotY)) {
    ffX = baseTarget.x - fm._prevSlotX;
    ffY = baseTarget.y - fm._prevSlotY;
    const ffLen = Math.hypot(ffX, ffY);
    const maxFf = Math.max(enemy.speed || 80, leader.speed || 80) * 3.0 * safeDt;
    if (ffLen > maxFf && ffLen > 0.001) {
      const s = maxFf / ffLen;
      ffX *= s;
      ffY *= s;
    }
  }
  fm._prevSlotX = baseTarget.x;
  fm._prevSlotY = baseTarget.y;

  const predX = enemy.x + ffX;
  const predY = enemy.y + ffY;
  const dx = targetX - predX;
  const dy = targetY - predY;
  const slotDist = Math.hypot(dx, dy);

  // Wing-Lock Kinematics: feed-forward + critically-damped slot lock.
  const lockRate = enemy.isSurface ? FORMATION_TUNING.surfaceLockRate : FORMATION_TUNING.airLockRate;
  const alpha = 1 - Math.exp(-lockRate * safeDt);
  let corrX = dx * alpha;
  let corrY = dy * alpha;

  // Cap extreme catch-up bursts only when recovering from large displacement (> 95px)
  const baseSpd = Math.max(enemy.speed || 80, leader.speed || 80);
  const corrLen = Math.hypot(corrX, corrY);
  const maxRecoveryStep = baseSpd * 2.5 * safeDt;
  if (slotDist > 95 && corrLen > maxRecoveryStep && corrLen > 0.001) {
    const scale = maxRecoveryStep / corrLen;
    corrX *= scale;
    corrY *= scale;
  }

  const nx = predX + corrX;
  const ny = predY + corrY;

  if (enemy.isSurface && typeof isOceanAt === 'function' && !enemy.isAmphibious && enemy.type !== 'hind' && enemy.type !== 'ka50') {
    if (isOceanAt(nx, ny) !== !!enemy.isNaval) {
      // Hit shoreline -> break this unit cleanly so boat/tank avoids terrain cleanly
      fm.broken = true;
      enemy.formation = null;
      return false;
    }
  }

  // Synchronized Heading Lock: bank in crisp parallel with Flight Lead, with tiny lateral slip lead
  const lateralErr = dx * rx + dy * ry;
  const slipBias = Math.max(-0.16, Math.min(0.16, lateralErr * 0.005));
  const targetAngle = leadAng + slipBias;
  const headingRate = enemy.isSurface
    ? FORMATION_TUNING.surfaceHeadingLockRate
    : FORMATION_TUNING.airHeadingLockRate;
  const hAlpha = 1 - Math.exp(-headingRate * safeDt);
  const aDiff = normalizeAngle(targetAngle - (enemy.angle || 0));
  enemy.angle = normalizeAngle((enemy.angle || 0) + aDiff * hAlpha);

  enemy.x = nx;
  enemy.y = ny;
  return true;
}
