// ============================================================
// MODULAR SQUADRON, NAVAL & ARMOR FORMATION SYSTEM
// ============================================================
// Toggleable, pure-logic formation manager layered over enemySpawner.js.
// Normal enemies can spawn either as solo interceptors/scouts (~38%) or in
// structured military formations (2-4 units) that bank and patrol together
// via soft spring steering, then cleanly break formation into standard solo
// dogfight AI when the leader falls or the flight merges close to the player.

export const FORMATIONS_ENABLED = true;

export const FORMATION_PATTERNS = Object.freeze({
  // Air Squadrons (Angels 20)
  pair2: Object.freeze({
    id: 'pair2', domain: 'air', minThreat: 1, weight: 30,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -64, right: 62 })
    ])
  }),
  vic3: Object.freeze({
    id: 'vic3', domain: 'air', minThreat: 1, weight: 32,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -66, right: -66 }),
      Object.freeze({ fwd: -66, right: 66 })
    ])
  }),
  finger4: Object.freeze({
    id: 'finger4', domain: 'air', minThreat: 2, weight: 22,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -60, right: -64 }),
      Object.freeze({ fwd: -60, right: 64 }),
      Object.freeze({ fwd: -118, right: 126 })
    ])
  }),
  echelon4: Object.freeze({
    id: 'echelon4', domain: 'air', minThreat: 2, weight: 16,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -56, right: 58 }),
      Object.freeze({ fwd: -112, right: 116 }),
      Object.freeze({ fwd: -168, right: 174 })
    ])
  }),
  escort3: Object.freeze({
    id: 'escort3', domain: 'air', minThreat: 2, weight: 20, mixedWingmanType: 'mig28',
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -54, right: -78 }),
      Object.freeze({ fwd: -54, right: 78 })
    ])
  }),

  // Naval Task Groups (Hard Deck Ocean)
  wolfpack3: Object.freeze({
    id: 'wolfpack3', domain: 'naval', minThreat: 1, weight: 34,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -78, right: -72 }),
      Object.freeze({ fwd: -78, right: 72 })
    ])
  }),
  line_ahead3: Object.freeze({
    id: 'line_ahead3', domain: 'naval', minThreat: 1, weight: 30,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -102, right: 0 }),
      Object.freeze({ fwd: -204, right: 0 })
    ])
  }),
  screen3: Object.freeze({
    id: 'screen3', domain: 'naval', minThreat: 2, weight: 24,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -48, right: -92 }),
      Object.freeze({ fwd: -48, right: 92 })
    ])
  }),

  // Armor Columns (Hard Deck Land)
  spearhead3: Object.freeze({
    id: 'spearhead3', domain: 'armor', minThreat: 1, weight: 34,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -68, right: -64 }),
      Object.freeze({ fwd: -68, right: 64 })
    ])
  }),
  convoy4: Object.freeze({
    id: 'convoy4', domain: 'armor', minThreat: 2, weight: 26,
    slots: Object.freeze([
      Object.freeze({ fwd: 0, right: 0 }),
      Object.freeze({ fwd: -78, right: 0 }),
      Object.freeze({ fwd: -156, right: 0 }),
      Object.freeze({ fwd: -234, right: 0 })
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
  leader.formation = {
    id: groupId,
    patternId: pattern.id,
    role: 'leader',
    leader: null,
    slot: pattern.slots[0],
    broken: false
  };
  for (let i = 0; i < wingmen.length; i++) {
    const wm = wingmen[i];
    const slot = pattern.slots[i + 1] || { fwd: -72 * (i + 1), right: 0 };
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
      broken: false
    };
  }
  return groupId;
}

export function stepFormationWingmanSteering(enemy, {
  dt = 0.016,
  player = null,
  isOceanAt = null
} = {}) {
  const fm = enemy && enemy.formation;
  if (!fm || fm.role !== 'wingman' || fm.broken) return false;

  const leader = fm.leader;
  // Break formation cleanly if leader is destroyed, gone, or changed plane
  if (!leader || leader.hp <= 0 || leader.fleeing || leader.plane !== enemy.plane) {
    fm.broken = true;
    enemy.formation = null;
    return false;
  }

  // Break formation into solo dogfight AI on close merge with player!
  if (player) {
    const pDist = Math.hypot(player.x - enemy.x, player.y - enemy.y);
    const breakDist = enemy.isSurface ? 175 : 215;
    if (pDist < breakDist && player.plane === enemy.plane) {
      fm.broken = true;
      enemy.formation = null;
      return false;
    }
  }

  const target = computeFormationSlotWorldPos(leader, fm.slot);
  const dx = target.x - enemy.x;
  const dy = target.y - enemy.y;
  const slotDist = Math.hypot(dx, dy);

  // Soft spring blend: align tightly with leader heading when near slot, steer smoothly toward slot when lagging
  const toSlot = Math.atan2(dy, dx);
  const catchBlend = Math.min(1, slotDist / 95);
  const errToSlot = normalizeAngle(toSlot - (leader.angle || 0));
  const desiredAngle = (leader.angle || 0) + errToSlot * catchBlend;

  const maxTurn = (enemy.isSurface ? (enemy.isNaval ? 1.25 : 1.75) : 3.4) * dt;
  const aDiff = normalizeAngle(desiredAngle - (enemy.angle || 0));
  enemy.angle = (enemy.angle || 0) + Math.max(-maxTurn, Math.min(maxTurn, aDiff));

  // Gentle speed modulation so wingmen hold tight formation through turns without jitter
  const baseSpd = Math.max(enemy.speed || 80, leader.speed || 80);
  const speedMult = slotDist > 18 ? Math.min(1.30, 0.96 + slotDist / 160) : 0.96;
  const stepDist = baseSpd * speedMult * dt;
  const nx = enemy.x + Math.cos(enemy.angle) * stepDist;
  const ny = enemy.y + Math.sin(enemy.angle) * stepDist;

  if (enemy.isSurface && typeof isOceanAt === 'function' && !enemy.isAmphibious && enemy.type !== 'hind' && enemy.type !== 'ka50') {
    if (isOceanAt(nx, ny) !== !!enemy.isNaval) {
      // Hit shoreline -> break formation cleanly so boat/tank avoids terrain cleanly
      fm.broken = true;
      enemy.formation = null;
      return false;
    }
  }

  enemy.x = nx;
  enemy.y = ny;
  return true;
}
