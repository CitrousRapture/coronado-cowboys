// ============================================================
// TU-95MS "BEAR-H" MULTI-PART 1943-STYLE BOSS SYSTEM
// ============================================================
// Phase 1: Massive slow-cruising high-altitude bomber (Angels 20) with 4
//          destructible firing turrets (invisible HP + visible battle damage)
//          and an armored, ricocheting main hull while any turret lives.
// Phase 2: "MAMA BEAR" Enraged Chase (zero projectiles, red-tinted sprite,
//          high-speed pursuit, "блин! блин! FLAT SPIN" catch-and-throw).
// Death:   11-second theatrical pause cutscene (HUD hidden, slow banking death
//          spiral into ocean splash, revealing bespoke Ditched Bear landmark
//          with waving smiling pilots that persists on the sea surface).

export const BEAR_BOSS_CONFIG = Object.freeze({
  drawSize: 356,
  hullRadius: 102,
  cruiseSpeed: 42,
  cruiseTurnRate: 0.24,
  patrolMinDistPx: 1050,
  patrolMaxDistPx: 2050,
  enragedHullHp: 2600,
  enragedSpeed: 415,
  enragedTurnRate: 2.15,
  enrageTransformDurationSec: 1.15,
  turrets: Object.freeze([
    Object.freeze({
      id: 'tail',
      label: 'TAIL STINGER',
      fwd: -154,
      right: 0,
      r: 21,
      maxHp: 620,
      fireRate: 1.25,
      burstCount: 3,
      burstSpread: 0.14,
      bulletSpeed: 235,
      arcCenterOffset: Math.PI,
      arcHalfRad: 1.75
    }),
    Object.freeze({
      id: 'dorsal',
      label: 'DORSAL TURRET',
      fwd: -54,
      right: 0,
      r: 22,
      maxHp: 680,
      fireRate: 1.50,
      burstCount: 2,
      burstSpread: 0.20,
      bulletSpeed: 215,
      arcCenterOffset: 0,
      arcHalfRad: Math.PI
    }),
    Object.freeze({
      id: 'port_waist',
      label: 'PORT WAIST',
      fwd: -8,
      right: -46,
      r: 20,
      maxHp: 560,
      fireRate: 1.70,
      burstCount: 2,
      burstSpread: 0.18,
      bulletSpeed: 210,
      arcCenterOffset: -Math.PI * 0.5,
      arcHalfRad: 1.55
    }),
    Object.freeze({
      id: 'starboard_waist',
      label: 'STARBOARD WAIST',
      fwd: -8,
      right: 46,
      r: 20,
      maxHp: 560,
      fireRate: 1.70,
      burstCount: 2,
      burstSpread: 0.18,
      bulletSpeed: 210,
      arcCenterOffset: Math.PI * 0.5,
      arcHalfRad: 1.55
    })
  ]),
  flatSpin: Object.freeze({
    grabRadius: 78,
    pullDurationSec: 1.25,
    flingDurationSec: 1.12,
    flingSpeed: 1620,
    flingDamage: 18,
    postFlingInvulnSec: 1.85,
    bearRecoveryPauseSec: 2.0,
    grabCooldownSec: 5.5,
    bannerText: 'блин! блин! FLAT SPIN!'
  }),
  enrageBannerText: 'In Soviet Russia... Bear Hunt YOU!',
  deathSequence: Object.freeze({
    durationSec: 12.35,
    breakupEndSec: 2.4,
    spiralEndSec: 8.8,
    splashEndSec: 10.2,
    minScale: 0.36
  }),
  ditchedLandmark: Object.freeze({
    drawSize: 148,
    proximityRadius: 120
  })
});

/**
 * Computes accelerating Normal <-> Enraged sprite-flash telegraph state for the
 * brief (~1.15s) enraged transformation pause shared by both Bear and Sokol bosses.
 */
export function computeEnrageTransformState(elapsed, duration = 1.15) {
  const safeDur = Math.max(0.1, duration || 1.15);
  const u = Math.max(0, Math.min(1, (elapsed || 0) / safeDur));
  if (u >= 0.84) {
    // Final lock-in on full enraged form with bright surge before action resumes
    const lockU = (u - 0.84) / 0.16;
    return {
      progress: u,
      showEnraged: true,
      locked: true,
      flashIntensity: 1.0 - lockU * 0.35,
      scaleBoost: 1.16 - lockU * 0.04
    };
  }
  // Quadratically accelerating strobe toggles: slow at start, rapid right before lock-in
  const stepIdx = Math.floor(Math.pow(u / 0.84, 1.75) * 11);
  const showEnraged = (stepIdx % 2) === 1;
  return {
    progress: u,
    showEnraged,
    locked: false,
    flashIntensity: showEnraged ? (0.45 + u * 0.55) : (0.15 + u * 0.25),
    scaleBoost: showEnraged ? (1.06 + u * 0.12) : (0.98 + u * 0.04)
  };
}

function wrapAngle(a) {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

/**
 * Initializes the multi-part Bear boss structure on a spawned Zone 1 Bear enemy.
 */
export function initBearBossState(bossEnemy) {
  const cfg = BEAR_BOSS_CONFIG;
  bossEnemy.plane = 1;
  bossEnemy.drawSize = cfg.drawSize;
  bossEnemy.r = cfg.hullRadius;
  bossEnemy.speed = cfg.cruiseSpeed;
  bossEnemy.hp = cfg.enragedHullHp;
  bossEnemy.maxHp = cfg.enragedHullHp;
  bossEnemy.isMultiPartBear = true;

  const turrets = cfg.turrets.map((t, idx) => ({
    id: t.id,
    label: t.label,
    fwd: t.fwd,
    right: t.right,
    r: t.r,
    hp: t.maxHp,
    maxHp: t.maxHp,
    destroyed: false,
    hitFlash: 0,
    recoil: 0,
    aimAngle: (bossEnemy.angle || 0) + t.arcCenterOffset,
    fireRate: t.fireRate,
    fireTimer: 0.9 + idx * 0.35,
    burstCount: t.burstCount,
    burstSpread: t.burstSpread,
    bulletSpeed: t.bulletSpeed,
    arcCenterOffset: t.arcCenterOffset,
    arcHalfRad: t.arcHalfRad,
    wx: bossEnemy.x,
    wy: bossEnemy.y,
    smokeTimer: 0
  }));

  bossEnemy.bearSys = {
    turrets,
    enraged: false,
    hullProtected: true,
    patrolOrbitDir: Math.random() < 0.5 ? 1 : -1,
    patrolDriftTimer: 0,
    chaseAngle: bossEnemy.angle || 0,
    grabCd: 0,
    recoveryTimer: 0,
    enrageFlashTimer: 0,
    ricochetCueCd: 0,
    propPhase: 0,
    damageSmokeTimer: 0,
    steamTimer: 0
  };

  syncBearTurretWorldPositions(bossEnemy);
  return bossEnemy.bearSys;
}

/**
 * Strong, noticeable pulsing scale multiplier during MAMA BEAR enraged mode,
 * driven directly by the live BGM beatPulse (0..1) when supplied.
 */
export function getBearEnragedPulseScale(time, enraged, beatPulse = null) {
  if (!enraged) return 1.0;
  if (beatPulse !== null && beatPulse !== undefined && Number.isFinite(beatPulse)) {
    const p = Math.max(0, Math.min(1, beatPulse));
    return 0.91 + Math.pow(p, 0.85) * 0.33;
  }
  return 1.0 + Math.sin((time || 0) * 9.5) * 0.11;
}

/**
 * Updates world-space (wx, wy) coordinates of all 4 turrets based on the Bear's current pose.
 */
export function syncBearTurretWorldPositions(bossEnemy) {
  const sys = bossEnemy && bossEnemy.bearSys;
  if (!sys) return;
  const ang = bossEnemy.angle || 0;
  const fx = Math.cos(ang);
  const fy = Math.sin(ang);
  const rx = -fy;
  const ry = fx;
  for (let i = 0; i < sys.turrets.length; i++) {
    const t = sys.turrets[i];
    t.wx = bossEnemy.x + fx * t.fwd + rx * t.right;
    t.wy = bossEnemy.y + fy * t.fwd + ry * t.right;
  }
}

export function getAliveBearTurrets(bossEnemy) {
  const sys = bossEnemy && bossEnemy.bearSys;
  if (!sys) return [];
  const out = [];
  for (let i = 0; i < sys.turrets.length; i++) {
    if (!sys.turrets[i].destroyed && sys.turrets[i].hp > 0) out.push(sys.turrets[i]);
  }
  return out;
}

export function getTurretDamageStage(turret) {
  if (!turret || turret.destroyed || turret.hp <= 0) return 'destroyed';
  const ratio = turret.hp / Math.max(1, turret.maxHp);
  return ratio <= 0.60 ? 'damaged' : 'intact';
}

export function getBearHullDamageStage(bossEnemy) {
  if (!bossEnemy || !bossEnemy.bearSys || !bossEnemy.bearSys.enraged) return 0;
  const ratio = bossEnemy.hp / Math.max(1, bossEnemy.maxHp);
  if (ratio <= 0.25) return 3;
  if (ratio <= 0.50) return 2;
  if (ratio <= 0.75) return 1;
  return 0;
}

/**
 * Returns the closest living Bear turret to (x, y) within maxRange (or null if none).
 */
export function findClosestLivingBearTurret(bossEnemy, x, y, maxRange = Infinity) {
  const sys = bossEnemy && bossEnemy.bearSys;
  if (!sys) return null;
  syncBearTurretWorldPositions(bossEnemy);
  let best = null;
  let bestSq = maxRange === Infinity ? Infinity : maxRange * maxRange;
  for (let i = 0; i < sys.turrets.length; i++) {
    const t = sys.turrets[i];
    if (t.destroyed || t.hp <= 0) continue;
    const dx = t.wx - x;
    const dy = t.wy - y;
    const dSq = dx * dx + dy * dy;
    if (dSq < bestSq) {
      bestSq = dSq;
      best = t;
    }
  }
  return best;
}

/**
 * Resolves a hit against the Bear boss at world position (hitX, hitY) with optional hitRadius.
 * - If a living turret is hit (or forced via explicitTurret), applies damage to that turret.
 * - If all turrets are destroyed (MAMA BEAR phase), applies full damage to the main hull.
 * - If any turret is still alive and the shot hits the main hull, returns ricochet: true (0 damage).
 */
export function resolveBearHit(bossEnemy, {
  hitX = null,
  hitY = null,
  hitRadius = 18,
  dmg = 0,
  explicitTurret = null
} = {}) {
  const sys = bossEnemy && bossEnemy.bearSys;
  if (!sys) {
    return { target: 'hull', ricochet: false, appliedDmg: dmg, turret: null, destroyedNow: false, allTurretsDown: false };
  }
  syncBearTurretWorldPositions(bossEnemy);

  let chosen = null;
  if (explicitTurret && !explicitTurret.destroyed && explicitTurret.hp > 0) {
    chosen = explicitTurret;
  } else if (hitX !== null && hitY !== null) {
    let bestSq = Infinity;
    for (let i = 0; i < sys.turrets.length; i++) {
      const t = sys.turrets[i];
      if (t.destroyed || t.hp <= 0) continue;
      const dx = t.wx - hitX;
      const dy = t.wy - hitY;
      const rad = t.r + hitRadius;
      const dSq = dx * dx + dy * dy;
      if (dSq <= rad * rad && dSq < bestSq) {
        bestSq = dSq;
        chosen = t;
      }
    }
  }

  if (chosen) {
    chosen.hp = Math.max(0, chosen.hp - dmg);
    chosen.hitFlash = 0.14;
    let destroyedNow = false;
    let allTurretsDown = false;
    if (chosen.hp <= 0 && !chosen.destroyed) {
      chosen.destroyed = true;
      destroyedNow = true;
      const remaining = getAliveBearTurrets(bossEnemy).length;
      if (remaining === 0 && !sys.enraged) {
        sys.enraged = true;
        sys.hullProtected = false;
        sys.enrageFlashTimer = 2.6;
        sys.grabCd = 1.4;
        sys.chaseAngle = wrapAngle((bossEnemy.angle || 0) + Math.PI);
        allTurretsDown = true;
      }
    }
    return {
      target: 'turret',
      ricochet: false,
      appliedDmg: dmg,
      turret: chosen,
      destroyedNow,
      allTurretsDown
    };
  }

  // No living turret was hit: check if armor gating is still active
  if (sys.hullProtected && getAliveBearTurrets(bossEnemy).length > 0) {
    return {
      target: 'hull',
      ricochet: true,
      appliedDmg: 0,
      turret: null,
      destroyedNow: false,
      allTurretsDown: false
    };
  }

  return {
    target: 'hull',
    ricochet: false,
    appliedDmg: dmg,
    turret: null,
    destroyedNow: false,
    allTurretsDown: false
  };
}

/**
 * Steps Bear boss flight & turret aim/firing readiness for one frame.
 * Returns { firedShots: Array<{x,y,vx,vy,turret}>, caughtPlayer: boolean }.
 */
export function stepBearBossBehavior(bossEnemy, player, dt, cfg = BEAR_BOSS_CONFIG) {
  const sys = bossEnemy && bossEnemy.bearSys;
  if (!sys || !player) return { firedShots: [], caughtPlayer: false };

  bossEnemy.plane = 1; // Always cruises at Angels 20!
  sys.propPhase = (sys.propPhase || 0) + dt * (sys.enraged ? 34 : 18);
  if (sys.ricochetCueCd > 0) sys.ricochetCueCd = Math.max(0, sys.ricochetCueCd - dt);
  if (sys.enrageFlashTimer > 0) sys.enrageFlashTimer = Math.max(0, sys.enrageFlashTimer - dt);
  if (sys.grabCd > 0) sys.grabCd = Math.max(0, sys.grabCd - dt);

  const firedShots = [];
  let caughtPlayer = false;

  if (!sys.enraged) {
    // PHASE 1: Stately slow high-altitude bomber cruise along wide banked arcs in Zone 1!
    // Never turns straight at the player like a dogfighter.
    const distFromOrigin = Math.hypot(bossEnemy.x, bossEnemy.y) || 1;
    const radialOut = Math.atan2(bossEnemy.y, bossEnemy.x);
    let desiredHeading = radialOut + sys.patrolOrbitDir * (Math.PI * 0.5);
    if (distFromOrigin < cfg.patrolMinDistPx) {
      desiredHeading = radialOut + sys.patrolOrbitDir * 0.75;
    } else if (distFromOrigin > cfg.patrolMaxDistPx) {
      desiredHeading = radialOut + Math.PI - sys.patrolOrbitDir * 0.65;
    }
    const diff = wrapAngle(desiredHeading - (bossEnemy.angle || 0));
    const maxStep = cfg.cruiseTurnRate * dt;
    bossEnemy.angle = (bossEnemy.angle || 0) + Math.max(-maxStep, Math.min(maxStep, diff));
    bossEnemy.x += Math.cos(bossEnemy.angle) * cfg.cruiseSpeed * dt;
    bossEnemy.y += Math.sin(bossEnemy.angle) * cfg.cruiseSpeed * dt;

    syncBearTurretWorldPositions(bossEnemy);

    // Update each of the 4 turrets (aim within arc & fire when player is on Angels 20)
    const pOnAir = player.plane === 1 || player.superActive;
    for (let i = 0; i < sys.turrets.length; i++) {
      const t = sys.turrets[i];
      if (t.hitFlash > 0) t.hitFlash = Math.max(0, t.hitFlash - dt);
      if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - dt * 5);
      if (t.destroyed || t.hp <= 0) continue;

      const worldCenter = (bossEnemy.angle || 0) + t.arcCenterOffset;
      const toPlayer = Math.atan2(player.y - t.wy, player.x - t.wx);
      const rel = wrapAngle(toPlayer - worldCenter);
      const inArc = Math.abs(rel) <= t.arcHalfRad;
      const clampedRel = Math.max(-t.arcHalfRad, Math.min(t.arcHalfRad, rel));
      const desiredTurretAng = worldCenter + clampedRel;
      const tDiff = wrapAngle(desiredTurretAng - t.aimAngle);
      t.aimAngle += Math.max(-2.6 * dt, Math.min(2.6 * dt, tDiff));

      t.fireTimer -= dt;
      const pDist = Math.hypot(player.x - t.wx, player.y - t.wy);
      if (t.fireTimer <= 0 && pOnAir && inArc && pDist < 540) {
        t.fireTimer = t.fireRate;
        t.recoil = 1.0;
        const count = t.burstCount || 2;
        const spread = t.burstSpread || 0.16;
        for (let b = 0; b < count; b++) {
          const offset = count > 1 ? (b - (count - 1) * 0.5) * spread : 0;
          const shotAng = t.aimAngle + offset;
          firedShots.push({
            x: t.wx + Math.cos(shotAng) * 16,
            y: t.wy + Math.sin(shotAng) * 16,
            vx: Math.cos(shotAng) * t.bulletSpeed,
            vy: Math.sin(shotAng) * t.bulletSpeed,
            turret: t
          });
        }
      }
    }
  } else {
    // PHASE 2: "MAMA BEAR" ENRAGED CHASE (zero projectiles, tail-first so Mama Bear's face lunges forward!)
    if (!Number.isFinite(sys.chaseAngle)) {
      sys.chaseAngle = wrapAngle((bossEnemy.angle || 0) + Math.PI);
    }
    if (sys.recoveryTimer > 0) {
      sys.recoveryTimer = Math.max(0, sys.recoveryTimer - dt);
      // Slow panting coast after flinging the player so player gets space to recover
      bossEnemy.x += Math.cos(sys.chaseAngle) * (cfg.cruiseSpeed * 0.8) * dt;
      bossEnemy.y += Math.sin(sys.chaseAngle) * (cfg.cruiseSpeed * 0.8) * dt;
      bossEnemy.angle = wrapAngle(sys.chaseAngle + Math.PI);
    } else {
      const toPlayer = Math.atan2(player.y - bossEnemy.y, player.x - bossEnemy.x);
      const diff = wrapAngle(toPlayer - sys.chaseAngle);
      const maxStep = cfg.enragedTurnRate * dt;
      sys.chaseAngle = wrapAngle(sys.chaseAngle + Math.max(-maxStep, Math.min(maxStep, diff)));
      bossEnemy.x += Math.cos(sys.chaseAngle) * cfg.enragedSpeed * dt;
      bossEnemy.y += Math.sin(sys.chaseAngle) * cfg.enragedSpeed * dt;
      // Point the tail toward the player along chaseAngle so Mama Bear's face aligns with the pursuit vector
      bossEnemy.angle = wrapAngle(sys.chaseAngle + Math.PI);

      const distToPlayer = Math.hypot(player.x - bossEnemy.x, player.y - bossEnemy.y);
      if (
        player.plane === 1 &&
        !player.superActive &&
        (player.invuln || 0) <= 0 &&
        sys.grabCd <= 0 &&
        distToPlayer <= cfg.flatSpin.grabRadius
      ) {
        caughtPlayer = true;
      }
    }
    syncBearTurretWorldPositions(bossEnemy);
  }

  return { firedShots, caughtPlayer };
}

/**
 * Pure choreography evaluator for the 11-second Tu-95 Bear ditching death cutscene.
 */
export function computeBearDeathPose(seq, cfg = BEAR_BOSS_CONFIG.deathSequence) {
  const t = Math.max(0, Math.min(cfg.durationSec, seq.elapsed || 0));
  const startX = seq.startX || 0;
  const startY = seq.startY || 0;
  const startAngle = seq.startAngle || 0;

  if (t < cfg.breakupEndSec) {
    const p = t / cfg.breakupEndSec;
    const jitter = Math.sin(t * 28) * 3.5;
    return {
      phase: 'breakup',
      x: startX + Math.cos(startAngle) * (t * 20) + jitter,
      y: startY + Math.sin(startAngle) * (t * 20),
      angle: startAngle + Math.sin(t * 5.5) * 0.14 * p,
      scale: 1.0,
      alpha: 1.0,
      splashProgress: 0,
      revealAlpha: 0,
      crashX: seq.crashX,
      crashY: seq.crashY
    };
  }

  const bEndX = startX + Math.cos(startAngle) * (cfg.breakupEndSec * 20);
  const bEndY = startY + Math.sin(startAngle) * (cfg.breakupEndSec * 20);

  if (t < cfg.spiralEndSec) {
    const p = (t - cfg.breakupEndSec) / (cfg.spiralEndSec - cfg.breakupEndSec);
    // Slow banking corkscrew spiral descending toward sea impact point
    const spiralTurns = p * Math.PI * 3.4;
    const orbitR = 115 * (1 - p * 0.72) * Math.sin(Math.min(1, p * 3) * Math.PI * 0.5);
    const sx = bEndX + Math.cos(startAngle + spiralTurns) * orbitR;
    const sy = bEndY + Math.sin(startAngle + spiralTurns) * orbitR + p * 70;
    const scale = 1.0 - (1.0 - cfg.minScale) * Math.pow(p, 0.92);
    return {
      phase: 'spiral',
      x: sx,
      y: sy,
      angle: startAngle + spiralTurns + 0.55,
      scale,
      alpha: 1.0,
      splashProgress: 0,
      revealAlpha: 0,
      crashX: sx,
      crashY: sy
    };
  }

  const finalTurns = Math.PI * 3.4;
  const finalOrbitR = 115 * 0.28;
  const crashX = bEndX + Math.cos(startAngle + finalTurns) * finalOrbitR;
  const crashY = bEndY + Math.sin(startAngle + finalTurns) * finalOrbitR + 70;

  if (t < cfg.splashEndSec) {
    const p = (t - cfg.spiralEndSec) / (cfg.splashEndSec - cfg.spiralEndSec);
    return {
      phase: 'splash',
      x: crashX,
      y: crashY,
      angle: startAngle + finalTurns + 0.55,
      scale: cfg.minScale * (1 - p * 0.25),
      alpha: Math.max(0, 1 - p * 1.4),
      splashProgress: p,
      revealAlpha: Math.max(0, (p - 0.55) / 0.45),
      crashX,
      crashY
    };
  }

  const p = (t - cfg.splashEndSec) / Math.max(0.1, cfg.durationSec - cfg.splashEndSec);
  return {
    phase: 'ditched_reveal',
    x: crashX,
    y: crashY,
    angle: 0,
    scale: 1.0,
    alpha: 0,
    splashProgress: 1.0,
    revealAlpha: Math.min(1, 0.65 + p * 0.35),
    crashX,
    crashY
  };
}
