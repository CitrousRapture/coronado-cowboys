// ============================================================
// WEAKSPOT GLINT CRIT & RIPPLING DOMINO AoE DEATH WAVE
// ============================================================
// Rare, high-contrast precision optical glint event:
// - Boss Phase 1 (multi-part): anchors randomly on a living turret/subsystem;
//   striking it instakills that single turret!
// - Boss Phase 2 (enraged / hull-exposed): anchors at a randomized point on the
//   boss sprite silhouette (never fixed dead-center, never floating in empty space).
// - Enemy Formations: selects a randomized plane inside the formation and anchors
//   strictly on that aircraft's cockpit canopy (never floating in empty space).
// - Visuals: crisp optical specular flash / metallic sun-glint spark with razor-thin
//   anamorphic flare, twinkling diffraction spikes, and hot micro-sparks (no UI icon).
// - Popped ONLY by intentional precision: manual aim (mouse, pipper, gunpad, directional),
//   direct touch tap, or tight nose-lineup for keyboard pilots; auto-aim never steals it.

export const WEAKSPOT_GLINT_CFG = Object.freeze({
  initialDelaySec: 5.5,
  minCooldownSec: 9.5,
  maxCooldownSec: 15.0,
  minClusterEnemies: 3,
  windupSec: 0.13,
  preHitGraceSec: 0.06,
  screenCueSec: 0.14,
  peakSec: 0.78,
  graceAfterSec: 0.18,
  pipperHitRadiusPx: 58,
  touchTapRadiusPx: 72,
  noseConeRad: 0.18,
  hitstopSec: 0.045,
  chainMaxHops: 7,
  chainStepDelaySec: 0.068,
  chainHopRadiusPx: 295,
  splashDamageRadiusPx: 120
});

function normAngleDiff(target, current) {
  let d = target - current;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function computeScreenStereoPan(worldX, camX, viewW) {
  const halfW = Math.max(120, (Number(viewW) || 1280) * 0.5);
  return Math.max(-0.85, Math.min(0.85, (worldX - camX) / halfW));
}

export function createWeakspotGlintState() {
  return {
    cooldown: WEAKSPOT_GLINT_CFG.initialDelaySec,
    active: null,       // { target, plane, anchorKind, subsystem, subsystemId, localFwd, localRight, elapsed, windupSec, peakSec, graceAfterSec, totalSec, pan, x, y, sparkSeed }
    lastTarget: null,
    lastSubsystemId: null,
    hitstopTimer: 0,    // 45ms crisp impact freeze-frame
    pendingHops: [],    // Staggered domino chain blasts: { timer, target, fromX, fromY, x, y, plane, hopIdx, totalHops, baseDmg }
    rippleVfx: [],      // Expanding shockwaves & lightning arcs rendered in world space
    stats: { spawned: 0, popped: 0, chainKills: 0, turretInstakills: 0 }
  };
}

/**
 * Returns all currently alive, targetable turrets / subsystems on a multi-part boss.
 * Empty array means the boss is in its enraged / Phase 2 hull-exposed phase (or single-part).
 */
export function getLivingBossSubsystems(boss, { playerPlane = 1, isSuper = false } = {}) {
  if (!boss || boss.hp <= 0) return [];

  if (boss.isMultiPartBear && boss.bearSys && !boss.bearSys.enraged && Array.isArray(boss.bearSys.turrets)) {
    return boss.bearSys.turrets.filter((t) => t && !t.destroyed && t.hp > 0);
  }
  if (boss.isMultiPartSokol && boss.sokolSys && !boss.sokolSys.enraged && Array.isArray(boss.sokolSys.turrets)) {
    return boss.sokolSys.turrets.filter((t) => t && !t.destroyed && t.hp > 0);
  }
  if (boss.isMultiPartVlastitel && boss.vlastitelSys && !boss.vlastitelSys.enraged && Array.isArray(boss.vlastitelSys.subsystems)) {
    return boss.vlastitelSys.subsystems.filter((s) => s && !s.destroyed && s.hp > 0);
  }
  if (boss.isMultiPartZubr && boss.zubrSys && !boss.zubrSys.enraged && Array.isArray(boss.zubrSys.subsystems)) {
    return boss.zubrSys.subsystems.filter((s) => s && !s.destroyed && s.hp > 0);
  }
  if (boss.isMultiPartEkranoplan && boss.ekSys && !boss.ekSys.enraged && Array.isArray(boss.ekSys.subsystems)) {
    return boss.ekSys.subsystems.filter((s) => s && !s.destroyed && s.hp > 0);
  }
  if (boss.isMultiPartZone4 && boss.z4Sys && !boss.z4Sys.enraged && Array.isArray(boss.z4Sys.subsystems)) {
    return boss.z4Sys.subsystems.filter((s) => s && !s.destroyed && s.hp > 0);
  }
  if (boss.isHormuzBoss && boss.hzSys) {
    const subs = Array.isArray(boss.hzSys.subsystems)
      ? boss.hzSys.subsystems.filter((s) => s && s.alive !== false && !s.destroyed && s.hp > 0 && (
        isSuper || s.plane == null || s.dualPlane || s.plane === playerPlane
      ))
      : [];
    if (subs.length > 0) return subs;
    // Island Zero Phase 2 exposed inner conduits are also destructible subsystems
    if (boss.hzSys.kind === 'hormuz_leviathan' && boss.hzSys.phase === 2 && Array.isArray(boss.hzSys.conduits)) {
      const conduits = boss.hzSys.conduits.filter((c) => c && c.exposed && c.alive !== false && c.hp > 0);
      if (conduits.length > 0) return conduits;
    }
  }
  return [];
}

function isSubsystemStillAlive(sub) {
  if (!sub) return false;
  if (sub.destroyed) return false;
  if (sub.alive === false) return false;
  return (sub.hp || 0) > 0;
}

/**
 * Resolves a concrete, on-sprite anchor point for the Weakspot Glint:
 * - Boss Phase 1: random living turret/subsystem (never repeating the same one back-to-back if >1 alive)
 * - Boss Phase 2 / hull-exposed: random point inside the actual boss hull silhouette (never stuck dead-center)
 * - Formation / regular unit: anchored directly on the aircraft's cockpit canopy (or ship bridge)
 */
export function resolveWeakspotGlintAnchor(target, {
  rng = Math.random,
  playerPlane = 1,
  isSuper = false,
  lastSubsystemId = null
} = {}) {
  const rand = typeof rng === 'function' ? rng : Math.random;
  if (!target) {
    return { anchorKind: 'canopy', subsystem: null, subsystemId: null, localFwd: 0, localRight: 0, x: 0, y: 0 };
  }

  // 1. Boss Phase 1: Pick a random living turret / subsystem!
  if (target.type === 'boss') {
    const aliveSubs = getLivingBossSubsystems(target, { playerPlane, isSuper });
    if (aliveSubs.length > 0) {
      let pool = aliveSubs;
      if (aliveSubs.length > 1 && lastSubsystemId != null) {
        const filtered = aliveSubs.filter((s) => (s.id || null) !== lastSubsystemId);
        if (filtered.length > 0) pool = filtered;
      }
      const chosen = pool[Math.floor(rand() * pool.length) % pool.length];
      const sx = Number.isFinite(chosen.wx) ? chosen.wx : target.x;
      const sy = Number.isFinite(chosen.wy) ? chosen.wy : target.y;
      return {
        anchorKind: 'turret',
        subsystem: chosen,
        subsystemId: chosen.id || null,
        localFwd: 0,
        localRight: 0,
        x: sx,
        y: sy
      };
    }

    // 2. Boss Phase 2 (enraged / exposed hull) or single-phase boss:
    // Randomize anywhere inside the actual sprite silhouette, avoiding always landing dead-center!
    const baseR = Math.max(36, Number(target.r) || Number(target.radius) || 68);
    const fwdMax = baseR * 0.72;
    const rightMax = baseR * 0.72;
    const ang = rand() * Math.PI * 2;
    // Radial distribution biased to [0.28 .. 0.76] of hull extent so it never stays dead-center or floats off-sprite
    const radialFrac = 0.28 + Math.sqrt(Math.max(0, Math.min(1, rand()))) * 0.48;
    const localFwd = Math.cos(ang) * fwdMax * radialFrac;
    const localRight = Math.sin(ang) * rightMax * radialFrac;
    const heading = Number.isFinite(target.angle) ? target.angle : -Math.PI * 0.5;
    const fx = Math.cos(heading);
    const fy = Math.sin(heading);
    const rx = -fy;
    const ry = fx;
    return {
      anchorKind: 'boss_hull',
      subsystem: null,
      subsystemId: null,
      localFwd,
      localRight,
      x: target.x + fx * localFwd + rx * localRight,
      y: target.y + fy * localFwd + ry * localRight
    };
  }

  // 3. Formation / regular enemy: anchor strictly on the aircraft's cockpit canopy (or vessel superstructure)
  const r = Math.max(12, Number(target.r) || Number(target.radius) || 18);
  const localFwd = target.plane === 0 ? (r * 0.16) : (r * 0.30);
  const localRight = 0;
  const heading = Number.isFinite(target.angle) ? target.angle : Math.PI * 0.5;
  const fx = Math.cos(heading);
  const fy = Math.sin(heading);
  return {
    anchorKind: 'canopy',
    subsystem: null,
    subsystemId: null,
    localFwd,
    localRight,
    x: target.x + fx * localFwd,
    y: target.y + fy * localFwd
  };
}

/**
 * Re-computes live world (x, y) of an active Weakspot Glint from its attached turret,
 * boss sprite local offset, or formation plane canopy. Returns false if the anchor died.
 */
export function syncWeakspotGlintWorldPos(act) {
  if (!act || !act.target || act.target.hp <= 0) return false;
  if (act.anchorKind === 'turret') {
    if (!isSubsystemStillAlive(act.subsystem)) return false;
    act.x = Number.isFinite(act.subsystem.wx) ? act.subsystem.wx : act.target.x;
    act.y = Number.isFinite(act.subsystem.wy) ? act.subsystem.wy : act.target.y;
    return true;
  }
  const localFwd = Number(act.localFwd) || 0;
  const localRight = Number(act.localRight) || 0;
  if (localFwd === 0 && localRight === 0) {
    act.x = act.target.x;
    act.y = act.target.y;
    return true;
  }
  const defaultAng = act.target.type === 'boss' ? -Math.PI * 0.5 : Math.PI * 0.5;
  const heading = Number.isFinite(act.target.angle) ? act.target.angle : defaultAng;
  const fx = Math.cos(heading);
  const fy = Math.sin(heading);
  const rx = -fy;
  const ry = fx;
  act.x = act.target.x + fx * localFwd + rx * localRight;
  act.y = act.target.y + fy * localFwd + ry * localRight;
  return true;
}

/**
 * Picks an eligible on-screen same-plane target to host the next rare Weakspot Glint:
 * - Bosses on screen take priority.
 * - For formations / clusters, chooses a RANDOM plane inside the active formation or
 *   strongest cluster (never always the same center plane, never floating in empty space).
 */
export function selectWeakspotGlintTarget(enemies, {
  playerX = 0,
  playerY = 0,
  playerPlane = 1,
  camX = 0,
  camY = 0,
  viewW = 1280,
  viewH = 720,
  isSuper = false,
  rng = Math.random,
  lastTarget = null
} = {}) {
  if (!Array.isArray(enemies) || enemies.length === 0) return null;
  const rand = typeof rng === 'function' ? rng : Math.random;
  const halfW = Math.max(180, viewW * 0.45);
  const halfH = Math.max(140, viewH * 0.43);

  const candidates = [];
  let bossCandidate = null;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (!e || e.hp <= 0) continue;
    const samePlane = isSuper || Boolean(e.dualPlaneTarget) || e.plane === playerPlane;
    if (!samePlane) continue;
    if (Math.abs(e.x - camX) > halfW || Math.abs(e.y - camY) > halfH) continue;
    // Avoid spawning right on top of the player's nose (< 75px) so you have room to snap cleanly
    const distP = Math.hypot(e.x - playerX, e.y - playerY);
    if (distP < 75 && e.type !== 'boss') continue;
    if (e.type === 'boss') {
      bossCandidate = e;
    }
    candidates.push(e);
  }

  if (bossCandidate) return bossCandidate;
  if (candidates.length < WEAKSPOT_GLINT_CFG.minClusterEnemies) return null;

  // Score candidate cluster density to find the hottest active formation/pack on screen
  const radSq = WEAKSPOT_GLINT_CFG.chainHopRadiusPx * WEAKSPOT_GLINT_CFG.chainHopRadiusPx;
  let best = null;
  let bestScore = -Infinity;
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    let neighbors = 0;
    for (let j = 0; j < candidates.length; j++) {
      if (i === j) continue;
      const dx = candidates[j].x - c.x;
      const dy = candidates[j].y - c.y;
      if (dx * dx + dy * dy <= radSq) neighbors++;
    }
    const distP = Math.hypot(c.x - playerX, c.y - playerY);
    const distScore = 1 - Math.min(1, Math.abs(distP - 280) / 360);
    const eliteBonus = c.isElite ? 0.65 : 0;
    const score = neighbors * 1.65 + distScore * 1.2 + eliteBonus;
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }
  if (!best) return null;

  // Build randomized pool from the winning formation (or cluster pack) so glints never repeat the same plane!
  let pool = [];
  const formId = best.formation && best.formation.id != null ? best.formation.id : null;
  if (formId !== null) {
    pool = candidates.filter((c) => c.formation && c.formation.id === formId);
  }
  if (pool.length <= 1) {
    pool = candidates.filter((c) => {
      const dx = c.x - best.x;
      const dy = c.y - best.y;
      return dx * dx + dy * dy <= radSq;
    });
  }
  if (pool.length === 0) return best;
  if (pool.length > 1 && lastTarget) {
    const withoutPrev = pool.filter((c) => c !== lastTarget);
    if (withoutPrev.length > 0) pool = withoutPrev;
  }
  return pool[Math.floor(rand() * pool.length) % pool.length];
}

/**
 * Returns whether the active glint is currently inside its hittable window
 * (final 60ms of wind-up + full peak + grace fade).
 */
export function isWeakspotGlintHittable(glintState) {
  const act = glintState && glintState.active;
  if (!act || !act.target || act.target.hp <= 0) return false;
  if (act.anchorKind === 'turret' && !isSubsystemStillAlive(act.subsystem)) return false;
  const openAt = Math.max(0, act.windupSec - WEAKSPOT_GLINT_CFG.preHitGraceSec);
  return act.elapsed >= openAt && act.elapsed <= act.totalSec;
}

/**
 * Checks whether a player gun shot legitimately qualifies to pop the active Weakspot Glint:
 * - Manual aim (mouse/pipper): target matches glint AND pipper is within hit radius of the
 *   ACTUAL glint anchor (turret, random boss hull spot, or plane canopy).
 * - Keyboard/auto-aim: ONLY qualifies if the player's nose is pointed cleanly within ~10 deg
 *   of the glint anchor position! Auto-aim firing off-axis NEVER accidentally steals the glint.
 */
export function evaluateWeakspotGlintShot(glintState, {
  target = null,
  isManualFire = false,
  aimStyle = 'directional',
  aimWorldX = 0,
  aimWorldY = 0,
  playerX = 0,
  playerY = 0,
  playerHeading = 0
} = {}) {
  if (!isWeakspotGlintHittable(glintState)) return false;
  const act = glintState.active;
  if (!target || target !== act.target) return false;

  const gx = Number.isFinite(act.x) ? act.x : target.x;
  const gy = Number.isFinite(act.y) ? act.y : target.y;

  if (isManualFire) {
    if (aimStyle === 'pipper') {
      const d = Math.hypot(aimWorldX - gx, aimWorldY - gy);
      const anchorRad = act.anchorKind === 'turret'
        ? Math.max(18, (act.subsystem && (act.subsystem.r || act.subsystem.radius)) || 24)
        : (act.anchorKind === 'boss_hull' ? 22 : (target.radius || target.r || 16));
      return d <= WEAKSPOT_GLINT_CFG.pipperHitRadiusPx + anchorRad;
    }
    // Directional gamepad / mobile gunpad manual cone already required deliberate aim
    return true;
  }

  // Non-manual keyboard pilot: require tight intentional nose-lineup onto the glint!
  const angToTarget = Math.atan2(gy - playerY, gx - playerX);
  const diff = Math.abs(normAngleDiff(angToTarget, playerHeading));
  return diff <= WEAKSPOT_GLINT_CFG.noseConeRad;
}

/**
 * Evaluates whether a mobile/touch tap directly struck the active Weakspot Glint
 * during its open hittable window (measured directly to the live glint anchor point).
 */
export function evaluateWeakspotGlintTouchTap(glintState, {
  tapWorldX = 0,
  tapWorldY = 0,
  camZoom = 1,
  angelsVis = 1
} = {}) {
  if (!isWeakspotGlintHittable(glintState)) return false;
  const act = glintState.active;
  if (!act || !act.target || act.target.hp <= 0) return false;
  // Never allow tapping an Angels 20 glint that is fully occluded while down at Hard Deck
  if (act.plane === 1 && !act.target.dualPlaneTarget && angelsVis <= 0.01) return false;
  const gx = Number.isFinite(act.x) ? act.x : act.target.x;
  const gy = Number.isFinite(act.y) ? act.y : act.target.y;
  const safeZoom = Math.max(0.35, Number(camZoom) || 1);
  const anchorRad = act.anchorKind === 'turret'
    ? Math.max(20, (act.subsystem && (act.subsystem.r || act.subsystem.radius)) || 24)
    : (act.anchorKind === 'boss_hull' ? 24 : (act.target.r || act.target.radius || 18));
  const hitRadiusWorld = (WEAKSPOT_GLINT_CFG.touchTapRadiusPx / safeZoom) + anchorRad;
  return Math.hypot(tapWorldX - gx, tapWorldY - gy) <= hitRadiusWorld;
}

/**
 * Pops the active Weakspot Glint:
 * - On Boss Phase 1 turret glints: flags `instakillTurret: true` with exact subsystem reference
 *   and lethal damage so that single turret is immediately destroyed!
 * - On Boss Phase 2 / Formations: triggers massive crit damage + staggered domino AoE chain!
 */
export function triggerWeakspotGlintPop(glintState, enemies, {
  baseCritDmg = 260,
  camX = 0,
  viewW = 1280
} = {}) {
  const act = glintState && glintState.active;
  if (!act || !act.target) return null;
  syncWeakspotGlintWorldPos(act);
  const origin = act.target;
  const plane = origin.plane;
  const originX = Number.isFinite(act.x) ? act.x : origin.x;
  const originY = Number.isFinite(act.y) ? act.y : origin.y;
  const anchorKind = act.anchorKind || 'canopy';
  const subsystem = anchorKind === 'turret' ? act.subsystem : null;
  const instakillTurret = Boolean(subsystem && isSubsystemStillAlive(subsystem));
  const turretKillDmg = instakillTurret
    ? Math.max(Math.ceil((subsystem.hp || subsystem.maxHp || 100) * 3.5) + 100, 99999)
    : 0;

  // Remember previous target/turret so back-to-back glints keep moving around
  glintState.lastTarget = origin;
  glintState.lastSubsystemId = act.subsystemId || null;

  // Clear active glint & start cooldown for the next rare event
  glintState.active = null;
  glintState.cooldown = WEAKSPOT_GLINT_CFG.minCooldownSec +
    Math.random() * (WEAKSPOT_GLINT_CFG.maxCooldownSec - WEAKSPOT_GLINT_CFG.minCooldownSec);
  glintState.hitstopTimer = WEAKSPOT_GLINT_CFG.hitstopSec;
  glintState.stats.popped++;
  if (instakillTurret) glintState.stats.turretInstakills = (glintState.stats.turretInstakills || 0) + 1;

  // Build greedy nearest-neighbor domino chain across living same-plane enemies
  const visited = new Set([origin]);
  const hops = [];
  let curX = originX;
  let curY = originY;
  const maxHopDist = WEAKSPOT_GLINT_CFG.chainHopRadiusPx;

  for (let h = 1; h <= WEAKSPOT_GLINT_CFG.chainMaxHops; h++) {
    let bestNext = null;
    let bestDist = maxHopDist;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e || e.hp <= 0 || visited.has(e)) continue;
      if (e.plane !== plane) continue;
      const d = Math.hypot(e.x - curX, e.y - curY);
      if (d <= bestDist) {
        bestDist = d;
        bestNext = e;
      }
    }
    if (!bestNext) break;
    visited.add(bestNext);
    hops.push({
      timer: h * WEAKSPOT_GLINT_CFG.chainStepDelaySec,
      target: bestNext,
      fromX: curX,
      fromY: curY,
      x: bestNext.x,
      y: bestNext.y,
      plane,
      hopIdx: h,
      baseDmg: Math.round(baseCritDmg * Math.max(0.65, 1.0 - (h - 1) * 0.04))
    });
    curX = bestNext.x;
    curY = bestNext.y;
  }

  for (let i = 0; i < hops.length; i++) {
    glintState.pendingHops.push(hops[i]);
  }

  // Origin shockwave VFX centered directly on the popped glint spark
  glintState.rippleVfx.push({
    kind: 'ring',
    x: originX,
    y: originY,
    plane,
    r: 12,
    maxR: instakillTurret ? 175 : 155,
    life: 0.42,
    maxLife: 0.42,
    color: '#fde047'
  });

  return {
    origin,
    originX,
    originY,
    plane,
    anchorKind,
    subsystem,
    subsystemId: act.subsystemId || null,
    instakillTurret,
    turretKillDmg,
    originDmg: Math.round(baseCritDmg * 1.45),
    pan: computeScreenStereoPan(originX, camX, viewW),
    scheduledHops: hops.length
  };
}

/**
 * Advances Weakspot Glint spawning, active window phase, hitstop timer,
 * staggered domino AoE hops, and expanding ripple VFX.
 * Returns { spawnedGlint, firedHops, inHitstop, simDt }.
 */
export function stepWeakspotGlintState(glintState, dt, {
  enemies = [],
  playerX = 0,
  playerY = 0,
  playerPlane = 1,
  camX = 0,
  camY = 0,
  viewW = 1280,
  viewH = 720,
  isSuper = false,
  allowSpawn = true,
  rng = Math.random
} = {}) {
  const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0));

  // Hitstop ticks on real wall-clock dt; while active, simulation pauses for razor-sharp impact punch!
  if (glintState.hitstopTimer > 0) {
    glintState.hitstopTimer = Math.max(0, glintState.hitstopTimer - safeDt);
    for (let i = glintState.rippleVfx.length - 1; i >= 0; i--) {
      const v = glintState.rippleVfx[i];
      v.life -= safeDt * 0.35;
      if (v.life <= 0) glintState.rippleVfx.splice(i, 1);
    }
    return { spawnedGlint: null, firedHops: [], inHitstop: true, simDt: 0 };
  }

  let spawnedGlint = null;

  // 1. Update active glint lifecycle
  if (glintState.active) {
    const act = glintState.active;
    const planeMismatch = !isSuper && act.target && !act.target.dualPlaneTarget && act.target.plane !== playerPlane;
    const swappedPlaneEarly = planeMismatch && act.target.hp > 0 && act.elapsed < (act.windupSec + 0.18);
    const anchorAlive = syncWeakspotGlintWorldPos(act);
    if (!anchorAlive || planeMismatch) {
      glintState.active = null;
      // Quietly refund cooldown if player swapped altitude right as the wind-up started!
      glintState.cooldown = swappedPlaneEarly ? 0.85 : Math.min(glintState.cooldown, 4.5);
    } else {
      act.elapsed += safeDt;
      act.pan = computeScreenStereoPan(act.x, camX, viewW);
      if (act.elapsed >= act.totalSec) {
        glintState.active = null;
        glintState.cooldown = WEAKSPOT_GLINT_CFG.minCooldownSec +
          Math.random() * (WEAKSPOT_GLINT_CFG.maxCooldownSec - WEAKSPOT_GLINT_CFG.minCooldownSec);
      }
    }
  } else if (allowSpawn) {
    glintState.cooldown -= safeDt;
    if (glintState.cooldown <= 0) {
      const target = selectWeakspotGlintTarget(enemies, {
        playerX,
        playerY,
        playerPlane,
        camX,
        camY,
        viewW,
        viewH,
        isSuper,
        rng,
        lastTarget: glintState.lastTarget
      });
      if (target) {
        const anchor = resolveWeakspotGlintAnchor(target, {
          rng,
          playerPlane,
          isSuper,
          lastSubsystemId: glintState.lastSubsystemId
        });
        const windupSec = WEAKSPOT_GLINT_CFG.windupSec;
        const peakSec = WEAKSPOT_GLINT_CFG.peakSec;
        const graceAfterSec = WEAKSPOT_GLINT_CFG.graceAfterSec;
        const pan = computeScreenStereoPan(anchor.x, camX, viewW);
        glintState.active = {
          target,
          plane: target.plane,
          anchorKind: anchor.anchorKind,
          subsystem: anchor.subsystem,
          subsystemId: anchor.subsystemId,
          localFwd: anchor.localFwd,
          localRight: anchor.localRight,
          elapsed: 0,
          windupSec,
          peakSec,
          graceAfterSec,
          totalSec: windupSec + peakSec + graceAfterSec,
          pan,
          x: anchor.x,
          y: anchor.y,
          sparkSeed: (typeof rng === 'function' ? rng() : Math.random()) * 100
        };
        glintState.stats.spawned++;
        spawnedGlint = glintState.active;
      } else {
        // Retry shortly once a formation enters the screen
        glintState.cooldown = 1.2;
      }
    }
  }

  // 2. Advance staggered domino AoE hops
  const firedHops = [];
  for (let i = glintState.pendingHops.length - 1; i >= 0; i--) {
    const hop = glintState.pendingHops[i];
    hop.timer -= safeDt;
    if (hop.target && hop.target.hp > 0) {
      hop.x = hop.target.x;
      hop.y = hop.target.y;
    }
    if (hop.timer <= 0) {
      glintState.pendingHops.splice(i, 1);
      hop.pan = computeScreenStereoPan(hop.x, camX, viewW);
      firedHops.push(hop);
      glintState.rippleVfx.push({
        kind: 'arc',
        x1: hop.fromX,
        y1: hop.fromY,
        x2: hop.x,
        y2: hop.y,
        plane: hop.plane,
        life: 0.24,
        maxLife: 0.24,
        color: hop.hopIdx % 2 === 0 ? '#38bdf8' : '#fde047'
      });
      glintState.rippleVfx.push({
        kind: 'ring',
        x: hop.x,
        y: hop.y,
        plane: hop.plane,
        r: 10,
        maxR: 135,
        life: 0.36,
        maxLife: 0.36,
        color: hop.hopIdx % 2 === 0 ? '#7dd3fc' : '#fef08a'
      });
    }
  }

  // 3. Advance expanding ripple VFX
  for (let i = glintState.rippleVfx.length - 1; i >= 0; i--) {
    const v = glintState.rippleVfx[i];
    v.life -= safeDt;
    if (v.kind === 'ring') {
      const t = 1 - Math.max(0, v.life / v.maxLife);
      v.r = 10 + (v.maxR - 10) * (1 - Math.pow(1 - t, 2.4));
    }
    if (v.life <= 0) glintState.rippleVfx.splice(i, 1);
  }

  return { spawnedGlint, firedHops, inHitstop: false, simDt: safeDt };
}

/**
 * Draws a razor-sharp optical specular spark / metallic sun-glint flash directly on the
 * anchored boss turret, randomized boss hull weakspot, or formation plane canopy
 * (plus rippling domino AoE shockwaves + lightning arcs in world space).
 */
export function drawWeakspotGlintWorld(ctx, glintState, time = 0, angelsVis = 1.0, { isTouch = false } = {}) {
  if (!ctx || !glintState) return;

  // 1. Rippling AoE Shockwave Rings & Jagged Plasma Lightning Arcs
  for (let i = 0; i < glintState.rippleVfx.length; i++) {
    const v = glintState.rippleVfx[i];
    const planeVis = v.plane === 1 ? angelsVis : 1.0;
    if (planeVis <= 0.005) continue;
    const alpha = Math.max(0, v.life / Math.max(0.01, v.maxLife)) * planeVis;
    ctx.save();
    if (v.kind === 'ring') {
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = v.color || '#fde047';
      ctx.lineWidth = 2.2 + alpha * 4.2;
      ctx.beginPath();
      ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.22;
      ctx.fillStyle = v.color || '#fde047';
      ctx.beginPath();
      ctx.arc(v.x, v.y, v.r * 0.72, 0, Math.PI * 2);
      ctx.fill();
    } else if (v.kind === 'arc') {
      const mx = (v.x1 + v.x2) * 0.5;
      const my = (v.y1 + v.y2) * 0.5;
      const dx = v.x2 - v.x1;
      const dy = v.y2 - v.y1;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;
      const jag = Math.sin(time * 55 + v.x1 * 0.1) * Math.min(28, len * 0.14);

      // Outer golden glow
      ctx.globalAlpha = alpha * 0.55;
      ctx.strokeStyle = v.color || '#fde047';
      ctx.lineWidth = 7 * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(v.x1, v.y1);
      ctx.lineTo(mx + nx * jag, my + ny * jag);
      ctx.lineTo(v.x2, v.y2);
      ctx.stroke();

      // White-hot core lightning bolt
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4 * alpha;
      ctx.beginPath();
      ctx.moveTo(v.x1, v.y1);
      ctx.lineTo(mx + nx * jag, my + ny * jag);
      ctx.lineTo(v.x2, v.y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Active Optical Specular Spark / Metallic Sun-Glint Flash
  const act = glintState.active;
  if (!act || !syncWeakspotGlintWorldPos(act)) return;
  if (act.plane === 1 && !act.target.dualPlaneTarget && angelsVis <= 0.005) return;

  const gx = act.x;
  const gy = act.y;
  const el = act.elapsed;
  const seed = Number(act.sparkSeed) || 0;
  const planeVis = (act.plane === 1 && !act.target.dualPlaneTarget) ? angelsVis : 1.0;

  ctx.save();
  ctx.translate(gx, gy);
  ctx.globalCompositeOperation = 'lighter';

  if (el < act.windupSec) {
    // Stage 1: Tight specular ignition pinch as sunlight catches glass/armor
    const u = Math.max(0, Math.min(1, el / Math.max(0.01, act.windupSec)));
    const ignite = u * u;
    const bloomR = 8 + ignite * 18;
    const g = ctx.createRadialGradient(0, 0, 0.5, 0, 0, bloomR);
    g.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * u * planeVis).toFixed(3)})`);
    g.addColorStop(0.35, `rgba(254, 240, 138, ${(0.58 * ignite * planeVis).toFixed(3)})`);
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, bloomR, 0, Math.PI * 2);
    ctx.fill();

    // Quick cross-spark needles building up
    const preLen = 6 + ignite * 22;
    ctx.strokeStyle = `rgba(255, 255, 255, ${(0.88 * u * planeVis).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-preLen, 0); ctx.lineTo(preLen, 0);
    ctx.moveTo(0, -preLen * 0.72); ctx.lineTo(0, preLen * 0.72);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // Stage 2 (Peak optical flash) & Stage 3 (Quick specular fade-out)
  const peakElapsed = el - act.windupSec;
  const inGrace = peakElapsed > act.peakSec;
  const remainFrac = inGrace
    ? Math.max(0, 1 - (peakElapsed - act.peakSec) / Math.max(0.01, act.graceAfterSec))
    : Math.max(0, 1 - peakElapsed / Math.max(0.01, act.peakSec));
  // Sharp initial specular burst pop in the first 75ms, then lively organic shimmer
  const flashPop = Math.exp(-peakElapsed * 11.5);
  const twinkle = 0.84 + 0.16 * Math.sin(time * 48 + seed) * Math.cos(time * 29 + seed * 0.7);
  const env = (inGrace ? (remainFrac * remainFrac) : (0.72 + 0.28 * Math.sin(remainFrac * Math.PI * 0.5))) * planeVis;
  const intensity = Math.min(1.25, env * (twinkle + flashPop * 0.45));
  const bossScale = act.target.type === 'boss' ? 1.18 : 0.94;

  // 2A. Soft radiant specular halo (pure light bloom, zero solid badge edges)
  const haloR = Math.max(6, (30 + flashPop * 24) * bossScale * (inGrace ? (0.45 + 0.55 * remainFrac) : 1));
  const haloGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, haloR);
  haloGrad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, 0.98 * intensity).toFixed(3)})`);
  haloGrad.addColorStop(0.22, `rgba(254, 249, 195, ${Math.min(1, 0.78 * intensity).toFixed(3)})`);
  haloGrad.addColorStop(0.55, `rgba(251, 191, 36, ${Math.min(1, 0.34 * intensity).toFixed(3)})`);
  haloGrad.addColorStop(0.82, `rgba(56, 189, 248, ${Math.min(1, 0.14 * intensity).toFixed(3)})`);
  haloGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(0, 0, haloR, 0, Math.PI * 2);
  ctx.fill();

  // 2B. Signature 1986 Anamorphic Horizontal Lens-Glint Streak (razor-thin light beam across the flash point)
  const streakHalfW = (54 + flashPop * 42 + Math.sin(time * 36 + seed) * 6) * bossScale * (inGrace ? remainFrac : 1);
  const streakGrad = ctx.createLinearGradient(-streakHalfW, 0, streakHalfW, 0);
  streakGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
  streakGrad.addColorStop(0.24, `rgba(125, 211, 252, ${Math.min(1, 0.42 * intensity).toFixed(3)})`);
  streakGrad.addColorStop(0.45, `rgba(254, 240, 138, ${Math.min(1, 0.85 * intensity).toFixed(3)})`);
  streakGrad.addColorStop(0.5, `rgba(255, 255, 255, ${Math.min(1, 1.0 * intensity).toFixed(3)})`);
  streakGrad.addColorStop(0.55, `rgba(254, 240, 138, ${Math.min(1, 0.85 * intensity).toFixed(3)})`);
  streakGrad.addColorStop(0.76, `rgba(125, 211, 252, ${Math.min(1, 0.42 * intensity).toFixed(3)})`);
  streakGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = streakGrad;
  ctx.beginPath();
  ctx.moveTo(-streakHalfW, 0);
  ctx.lineTo(0, -(2.4 + flashPop * 1.8));
  ctx.lineTo(streakHalfW, 0);
  ctx.lineTo(0, 2.4 + flashPop * 1.8);
  ctx.closePath();
  ctx.fill();

  // 2C. Needle-thin primary vertical + diagonal specular diffraction spikes (tapered optical flash, not chunky icon)
  const primLen = (34 + flashPop * 20 + Math.sin(time * 42 + seed) * 4) * bossScale * (inGrace ? remainFrac : 1);
  const primHalfW = 1.9 + flashPop * 1.2;
  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, 0.96 * intensity).toFixed(3)})`;
  ctx.beginPath();
  ctx.moveTo(0, -primLen);
  ctx.lineTo(primHalfW, 0);
  ctx.lineTo(0, primLen);
  ctx.lineTo(-primHalfW, 0);
  ctx.closePath();
  ctx.fill();

  // Delicate tilted X diffraction needles that gently shimmer
  const diagLen = primLen * 0.56;
  const diagW = 1.35;
  ctx.fillStyle = `rgba(254, 240, 138, ${Math.min(1, 0.82 * intensity).toFixed(3)})`;
  for (let d = 0; d < 2; d++) {
    ctx.save();
    ctx.rotate(Math.PI * 0.25 + d * Math.PI * 0.5 + Math.sin(time * 16 + seed) * 0.08);
    ctx.beginPath();
    ctx.moveTo(0, -diagLen);
    ctx.lineTo(diagW, 0);
    ctx.lineTo(0, diagLen);
    ctx.lineTo(-diagW, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 2D. Lively bursting metallic micro-sparks radiating outward from the hot glint point
  const sparkCount = 6;
  ctx.lineCap = 'round';
  for (let s = 0; s < sparkCount; s++) {
    const phase = (peakElapsed * 2.8 + s / sparkCount) % 1;
    const spAng = seed + s * 1.0472 + Math.sin(time * 14 + s * 2.1) * 0.16;
    const spDist = (6 + phase * 22) * bossScale;
    const spTail = Math.max(3, (8 - phase * 5) * bossScale);
    const spAlpha = (1 - phase) * Math.min(1, intensity * 0.9);
    if (spAlpha <= 0.04) continue;
    const c = Math.cos(spAng);
    const sn = Math.sin(spAng);
    ctx.strokeStyle = s % 2 === 0
      ? `rgba(255, 255, 255, ${spAlpha.toFixed(3)})`
      : `rgba(254, 240, 138, ${spAlpha.toFixed(3)})`;
    ctx.lineWidth = s % 2 === 0 ? 1.5 : 1.1;
    ctx.beginPath();
    ctx.moveTo(c * spDist, sn * spDist);
    ctx.lineTo(c * (spDist + spTail), sn * (spDist + spTail));
    ctx.stroke();
  }

  // 2E. Blinding pinpoint specular nucleus
  ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, intensity).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(0, 0, (3.6 + flashPop * 2.2) * bossScale, 0, Math.PI * 2);
  ctx.fill();

  // Subtle touch-only ripple cue (keeps mobile tap target intuitive without adding a clunky icon/badge)
  if (isTouch && !inGrace) {
    const pulseR = (22 + Math.sin(time * 18) * 3) * bossScale;
    ctx.strokeStyle = `rgba(125, 211, 252, ${(0.42 * env).toFixed(3)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Computes the normalized [0..1] optical envelope and sweep progress for the
 * brief (~140ms) screen-space anamorphic glint cue triggered right as a glint peaks.
 */
export function computeWeakspotGlintScreenCueEnvelope(act, cueSec = WEAKSPOT_GLINT_CFG.screenCueSec) {
  if (!act) return { active: false, u: 0, env: 0 };
  const dur = Math.max(0.04, Number(cueSec) || WEAKSPOT_GLINT_CFG.screenCueSec);
  const peakElapsed = (Number(act.elapsed) || 0) - (Number(act.windupSec) || 0);
  if (peakElapsed < 0 || peakElapsed > dur) {
    return { active: false, u: 0, env: 0 };
  }
  const u = Math.max(0, Math.min(1, peakElapsed / dur));
  const riseFrac = 0.14; // ~20ms crisp optical snap-in, ~120ms silky decay
  const env = u < riseFrac
    ? Math.sin((u / riseFrac) * Math.PI * 0.5)
    : Math.pow(1 - (u - riseFrac) / (1 - riseFrac), 1.85);
  return { active: env > 0.005, u, env: Math.max(0, Math.min(1, env)) };
}

/**
 * Draws a brief (~140ms) translucent Panavision anamorphic light-streak and faint
 * golden radial sheen centered directly over the glint's screen position so the
 * player's eye snaps immediately to the target without obscuring bullets or HUD.
 */
export function drawWeakspotGlintScreenCue(ctx, glintState, {
  W = 1280,
  H = 720,
  camX = 0,
  camY = 0,
  angelsVis = 1.0
} = {}) {
  if (!ctx || !glintState || !glintState.active) return;
  const act = glintState.active;
  if (!syncWeakspotGlintWorldPos(act)) return;

  const planeVis = (act.plane === 1 && !act.target.dualPlaneTarget) ? angelsVis : 1.0;
  if (planeVis <= 0.005) return;

  const { active, u, env: rawEnv } = computeWeakspotGlintScreenCueEnvelope(act);
  if (!active) return;

  const sx = W * 0.5 + (act.x - camX);
  const sy = H * 0.5 + (act.y - camY);
  // Skip if glint is completely outside the viewport margin
  if (sx < -W * 0.25 || sx > W * 1.25 || sy < -H * 0.25 || sy > H * 1.25) return;

  const bossBoost = act.target && act.target.type === 'boss' ? 1.1 : 0.96;
  const env = Math.min(1.0, rawEnv * planeVis * bossBoost);
  if (env <= 0.005) return;

  const maxSpan = Math.max(W, H);
  const sweepEase = 1 - Math.pow(1 - u, 2.2);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // 1. Faint centered golden radial sheen (strictly capped around ~10% alpha so bullets stay crisp)
  const sheenR = Math.max(180, maxSpan * (0.28 + 0.16 * sweepEase));
  const sheenGrad = ctx.createRadialGradient(sx, sy, 2, sx, sy, sheenR);
  sheenGrad.addColorStop(0, `rgba(255, 252, 232, ${(0.135 * env).toFixed(3)})`);
  sheenGrad.addColorStop(0.18, `rgba(254, 240, 138, ${(0.092 * env).toFixed(3)})`);
  sheenGrad.addColorStop(0.52, `rgba(251, 191, 36, ${(0.032 * env).toFixed(3)})`);
  sheenGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = sheenGrad;
  ctx.beginPath();
  ctx.arc(sx, sy, sheenR, 0, Math.PI * 2);
  ctx.fill();

  // 2. Translucent Panavision anamorphic horizontal light-streak sweeping outward from (sx, sy)
  const maxHorizDist = Math.max(sx, W - sx, W * 0.55);
  const reachX = maxHorizDist * (0.34 + 0.86 * sweepEase);

  // Soft cyan-to-gold optical sheath (tapered diamond across the full row)
  const sheathHalfH = (15 - 6 * u) * (act.target && act.target.type === 'boss' ? 1.08 : 0.95);
  const sheathGrad = ctx.createLinearGradient(sx - reachX, sy, sx + reachX, sy);
  sheathGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
  sheathGrad.addColorStop(0.22, `rgba(125, 211, 252, ${(0.105 * env).toFixed(3)})`);
  sheathGrad.addColorStop(0.45, `rgba(254, 240, 138, ${(0.155 * env).toFixed(3)})`);
  sheathGrad.addColorStop(0.5, `rgba(255, 255, 255, ${(0.185 * env).toFixed(3)})`);
  sheathGrad.addColorStop(0.55, `rgba(254, 240, 138, ${(0.155 * env).toFixed(3)})`);
  sheathGrad.addColorStop(0.78, `rgba(125, 211, 252, ${(0.105 * env).toFixed(3)})`);
  sheathGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = sheathGrad;
  ctx.beginPath();
  ctx.moveTo(sx - reachX, sy);
  ctx.lineTo(sx, sy - sheathHalfH);
  ctx.lineTo(sx + reachX, sy);
  ctx.lineTo(sx, sy + sheathHalfH);
  ctx.closePath();
  ctx.fill();

  // Razor-thin central anamorphic filament (~19-20% peak opacity)
  const coreHalfH = 2.4 + 1.2 * (1 - u);
  const coreGrad = ctx.createLinearGradient(sx - reachX, sy, sx + reachX, sy);
  coreGrad.addColorStop(0, 'rgba(125, 211, 252, 0)');
  coreGrad.addColorStop(0.26, `rgba(186, 230, 253, ${(0.13 * env).toFixed(3)})`);
  coreGrad.addColorStop(0.46, `rgba(254, 249, 195, ${(0.195 * env).toFixed(3)})`);
  coreGrad.addColorStop(0.5, `rgba(255, 255, 255, ${(0.22 * env).toFixed(3)})`);
  coreGrad.addColorStop(0.54, `rgba(254, 249, 195, ${(0.195 * env).toFixed(3)})`);
  coreGrad.addColorStop(0.74, `rgba(186, 230, 253, ${(0.13 * env).toFixed(3)})`);
  coreGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.moveTo(sx - reachX, sy);
  ctx.lineTo(sx, sy - coreHalfH);
  ctx.lineTo(sx + reachX, sy);
  ctx.lineTo(sx, sy + coreHalfH);
  ctx.closePath();
  ctx.fill();

  // 3. Delicate vertical pinpoint cross-hairline so the eye locks both X and Y immediately
  const reachY = H * (0.15 + 0.16 * sweepEase);
  const vertHalfW = 1.9 + 0.9 * (1 - u);
  const vertGrad = ctx.createLinearGradient(sx, sy - reachY, sx, sy + reachY);
  vertGrad.addColorStop(0, 'rgba(254, 240, 138, 0)');
  vertGrad.addColorStop(0.42, `rgba(254, 249, 195, ${(0.115 * env).toFixed(3)})`);
  vertGrad.addColorStop(0.5, `rgba(255, 255, 255, ${(0.15 * env).toFixed(3)})`);
  vertGrad.addColorStop(0.58, `rgba(254, 249, 195, ${(0.115 * env).toFixed(3)})`);
  vertGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = vertGrad;
  ctx.beginPath();
  ctx.moveTo(sx, sy - reachY);
  ctx.lineTo(sx + vertHalfW, sy);
  ctx.lineTo(sx, sy + reachY);
  ctx.lineTo(sx - vertHalfW, sy);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

