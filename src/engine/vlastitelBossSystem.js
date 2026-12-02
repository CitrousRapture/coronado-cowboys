// ============================================================
// PROJECT 66 "VLASTITEL" (ATOMIC RULER OF THE SKY) BOSS SYSTEM
// ============================================================
// Zone 2 Aerial Boss (Angels 20): 300-meter retro-futurist Soviet nuclear
// dirigible flying aircraft carrier inspired by "АТОМНЫЙ ВЛАСТИТЕЛЬ НЕБА".
// - Phase 1 ("FLYING KREMLIN"): Armored white-and-crimson gas envelope
//   ricochets hull shots while 3 destructible subsystems operate:
//     1) Nose Command Turret (sweeping plasma/flak lanes)
//     2) Midship Belly Hangar Bay (opens doors & scrambles MiG/Foxbat escorts)
//     3) Stern Liquid-Metal Reactor (vents cyan Cherenkov rings)
// - Phase 2 ("CHERENKOV MELTDOWN"): All 3 subsystems destroyed -> spine cracks
//   glow blue-gold, stern rotors hit overdrive, leaving a burning ionized wake,
//   ejecting shootable pressurized Gas Mines that chain-blast Vlastitel's hull,
//   and charging a telegraphed Angels 20 Cherenkov Shockwave Dome (dive to
//   Hard Deck to dodge beneath the blast!).
// - Death: 10.5s bow-to-stern Hindenburg-style gas-cell chain breakup into the
//   clouds, leaving a floating charred tail-fin wreck + life raft on the sea.

export const VLASTITEL_BOSS_CONFIG = Object.freeze({
  drawSize: 520,
  hullRadius: 138,
  cruiseSpeed: 38,
  enragedSpeed: 76,
  cruiseTurnRate: 0.34,
  enragedTurnRate: 0.56,
  patrolMinDistPx: 320,
  patrolMaxDistPx: 700,
  enragedHullHp: 5600,
  enrageTransformDurationSec: 1.25,
  enrageBannerText: '☢ BABA YAGA AWAKENS! CHERENKOV MELTDOWN! ☢',
  maxActiveEscorts: 4,
  hangarLaunchIntervalSec: 7.4,
  hangarDoorOpenLeadSec: 1.35,
  // Exact subsystem pads aligned to public/assets/sprite_vlastitel_boss.png (183x512 @ drawSize 420)
  subsystems: Object.freeze([
    Object.freeze({
      id: 'bridge',
      label: 'NOSE COMMAND TURRET',
      fwd: 113,
      right: 0,
      r: 26,
      maxHp: 1450,
      fireRate: 1.35,
      burstCount: 3,
      burstSpread: 0.22,
      bulletSpeed: 235
    }),
    Object.freeze({
      id: 'hangar',
      label: 'AIRCRAFT HANGAR BAY',
      fwd: -50,
      right: 0,
      r: 30,
      maxHp: 1650,
      fireRate: 2.1,
      burstCount: 2,
      burstSpread: 0.36,
      bulletSpeed: 205
    }),
    Object.freeze({
      id: 'reactor',
      label: 'STERN REACTOR CORE',
      fwd: -118,
      right: 0,
      r: 28,
      maxHp: 1550,
      fireRate: 2.05,
      burstCount: 4,
      burstSpread: 0.28,
      bulletSpeed: 220
    })
  ]),
  wake: Object.freeze({
    spawnIntervalSec: 0.22,
    maxCells: 16,
    cellLifeSec: 2.8,
    cellRadiusPx: 34,
    damage: 10,
    tickCooldownSec: 0.45
  }),
  gasMines: Object.freeze({
    baseIntervalSec: 3.6,
    minIntervalSec: 2.1,
    maxMines: 6,
    mineRadiusPx: 22,
    mineHp: 45,
    mineLifeSec: 12.0,
    blastRadiusPx: 225,
    hullBlastDamage: 540,
    playerBlastDamage: 14
  }),
  shockwave: Object.freeze({
    baseIntervalSec: 9.2,
    minIntervalSec: 6.4,
    chargeDurationSec: 2.25,
    expandDurationSec: 0.55,
    maxRadiusPx: 540,
    damage: 24,
    pushImpulse: 420
  }),
  deathSequence: Object.freeze({
    durationSec: 10.5,
    breakupEndSec: 3.2,
    plungeEndSec: 8.2,
    splashEndSec: 9.6,
    minScale: 0.32
  }),
  wreckLandmark: Object.freeze({
    drawSize: 268,
    proximityRadius: 170
  })
});

function wrapAngle(a) {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

/**
 * Initializes the multi-part Project 66 Vlastitel Atomic Dirigible boss on a Zone 2 Air Boss entity.
 */
export function initVlastitelBossState(bossEnemy) {
  const cfg = VLASTITEL_BOSS_CONFIG;
  bossEnemy.plane = 1;
  bossEnemy.isSurface = false;
  bossEnemy.isNaval = false;
  bossEnemy.drawSize = cfg.drawSize;
  bossEnemy.r = cfg.hullRadius;
  bossEnemy.speed = cfg.cruiseSpeed;
  bossEnemy.hp = cfg.enragedHullHp;
  bossEnemy.maxHp = cfg.enragedHullHp;
  bossEnemy.isMultiPartVlastitel = true;

  const subsystems = cfg.subsystems.map((s, idx) => ({
    id: s.id,
    label: s.label,
    fwd: s.fwd,
    right: s.right,
    r: s.r,
    hp: s.maxHp,
    maxHp: s.maxHp,
    destroyed: false,
    hitFlash: 0,
    recoil: 0,
    aimAngle: bossEnemy.angle || 0,
    fireRate: s.fireRate,
    fireTimer: 1.0 + idx * 0.45,
    burstCount: s.burstCount,
    burstSpread: s.burstSpread,
    bulletSpeed: s.bulletSpeed,
    wx: bossEnemy.x,
    wy: bossEnemy.y
  }));

  bossEnemy.vlastitelSys = {
    phase: 'subsystems', // 'subsystems' | 'meltdown'
    hullProtected: true,
    enraged: false,
    enrageElapsed: 0,
    patrolDir: 1,
    patrolRetargetTimer: 4.5,
    propAngle: 0,
    hangarTimer: 3.8,
    hangarDoorOpen: 0, // 0..1 smooth bay shutter animation
    ricochetCueCd: 0,
    wakeSpawnTimer: 0,
    wakeHitCd: 0,
    wakeCells: [],     // { x, y, life, maxLife, r }
    mineSpawnTimer: 1.8,
    gasMines: [],      // { id, x, y, vx, vy, r, hp, maxHp, life, maxLife, hitFlash }
    nextMineId: 1,
    shockwaveTimer: 4.8,
    shockwave: null,   // { phase: 'charging'|'expanding', elapsed, duration, maxR, curR, hitPlayer }
    subsystems
  };

  syncVlastitelSubsystemPositions(bossEnemy);
  return bossEnemy.vlastitelSys;
}

/**
 * Syncs world positions for Vlastitel's 3 subsystems (bridge, hangar, reactor) + stern prop cone.
 */
export function syncVlastitelSubsystemPositions(bossEnemy) {
  const sys = bossEnemy && bossEnemy.vlastitelSys;
  if (!sys) return [];
  const ang = bossEnemy.angle || 0;
  const fx = Math.cos(ang);
  const fy = Math.sin(ang);
  const rx = -fy;
  const ry = fx;
  const scale = (bossEnemy.drawSize || VLASTITEL_BOSS_CONFIG.drawSize) / 420;

  for (let i = 0; i < sys.subsystems.length; i++) {
    const s = sys.subsystems[i];
    s.wx = bossEnemy.x + (fx * s.fwd + rx * s.right) * scale;
    s.wy = bossEnemy.y + (fy * s.fwd + ry * s.right) * scale;
  }
  sys.sternX = bossEnemy.x - fx * 194 * scale;
  sys.sternY = bossEnemy.y - fy * 194 * scale;
  return sys.subsystems;
}

export function getAliveVlastitelSubsystems(bossEnemy) {
  const sys = bossEnemy && bossEnemy.vlastitelSys;
  if (!sys) return [];
  return sys.subsystems.filter((s) => !s.destroyed);
}

export function getVlastitelSubsystemStage(sub) {
  if (!sub || sub.destroyed || sub.hp <= 0) return 'destroyed';
  const ratio = sub.hp / Math.max(1, sub.maxHp);
  if (ratio > 0.66) return 'intact';
  if (ratio > 0.33) return 'smoking';
  return 'burning';
}

export function getVlastitelHullHeat(bossEnemy) {
  const sys = bossEnemy && bossEnemy.vlastitelSys;
  if (!sys || !sys.enraged) return 0;
  const ratio = Math.max(0, Math.min(1, bossEnemy.hp / Math.max(1, bossEnemy.maxHp)));
  return 1 - ratio;
}

export function findNearestAliveVlastitelSubsystem(bossEnemy, x, y, maxDist = Infinity) {
  syncVlastitelSubsystemPositions(bossEnemy);
  const alive = getAliveVlastitelSubsystems(bossEnemy);
  let best = null;
  let bestD = maxDist;
  for (let i = 0; i < alive.length; i++) {
    const s = alive[i];
    const d = Math.hypot(s.wx - x, s.wy - y);
    if (d <= bestD) {
      bestD = d;
      best = s;
    }
  }
  return best;
}

/**
 * Resolves weapon damage against Vlastitel:
 * - Phase 1: hits on an alive subsystem damage it; armored envelope hits ricochet.
 * - Phase 2 (Cherenkov Meltdown): exposed nuclear spine & hull take full damage.
 */
export function resolveVlastitelHit(bossEnemy, {
  hitX = null,
  hitY = null,
  hitRadius = 18,
  dmg = 10,
  explicitSubsystem = null
} = {}) {
  const sys = bossEnemy && bossEnemy.vlastitelSys;
  if (!sys) {
    return { target: 'hull', appliedDmg: dmg, ricochet: false, subsystem: null, destroyedNow: false, allSubsystemsDown: false };
  }

  syncVlastitelSubsystemPositions(bossEnemy);
  const alive = getAliveVlastitelSubsystems(bossEnemy);

  if (sys.hullProtected && alive.length > 0) {
    let targetSub = explicitSubsystem && !explicitSubsystem.destroyed ? explicitSubsystem : null;
    if (!targetSub && hitX !== null && hitY !== null) {
      let bestDist = Infinity;
      for (let i = 0; i < alive.length; i++) {
        const s = alive[i];
        const d = Math.hypot(s.wx - hitX, s.wy - hitY);
        const catchR = s.r + hitRadius + 18;
        if (d <= catchR && d < bestDist) {
          bestDist = d;
          targetSub = s;
        }
      }
    }

    if (!targetSub) {
      return { target: 'hull', appliedDmg: 0, ricochet: true, subsystem: null, destroyedNow: false, allSubsystemsDown: false };
    }

    targetSub.hp = Math.max(0, targetSub.hp - dmg);
    targetSub.hitFlash = 0.16;
    const destroyedNow = targetSub.hp <= 0;
    let allSubsystemsDown = false;

    if (destroyedNow) {
      targetSub.destroyed = true;
      if (getAliveVlastitelSubsystems(bossEnemy).length === 0) {
        allSubsystemsDown = true;
        sys.hullProtected = false;
        sys.enraged = true;
        sys.phase = 'meltdown';
        sys.enrageElapsed = 0;
        sys.mineSpawnTimer = 1.2;
        sys.shockwaveTimer = 4.2;
        sys.wakeSpawnTimer = 0.1;
        bossEnemy.speed = VLASTITEL_BOSS_CONFIG.enragedSpeed;
      }
    }

    return {
      target: 'subsystem',
      appliedDmg: dmg,
      ricochet: false,
      subsystem: targetSub,
      destroyedNow,
      allSubsystemsDown
    };
  }

  return {
    target: 'hull',
    appliedDmg: dmg,
    ricochet: false,
    subsystem: null,
    destroyedNow: false,
    allSubsystemsDown: false
  };
}

/**
 * Damages a drifting Pressurized Gas Mine; when destroyed, triggers a chain blast
 * that detonates nearby mines and inflicts heavy hull damage on Vlastitel if within blastRadiusPx!
 */
export function damageVlastitelGasMine(bossEnemy, mine, dmg) {
  const sys = bossEnemy && bossEnemy.vlastitelSys;
  if (!sys || !mine || mine.hp <= 0) return { detonated: false, blasts: [], totalHullDmg: 0 };

  mine.hp = Math.max(0, mine.hp - dmg);
  mine.hitFlash = 0.14;
  if (mine.hp > 0) return { detonated: false, blasts: [], totalHullDmg: 0 };

  const cfg = VLASTITEL_BOSS_CONFIG.gasMines;
  const queue = [mine];
  const blasts = [];
  let totalHullDmg = 0;

  while (queue.length > 0) {
    const cur = queue.shift();
    const idx = sys.gasMines.indexOf(cur);
    if (idx !== -1) sys.gasMines.splice(idx, 1);

    // Check blast overlap with Vlastitel's long hull (sample bow, center, stern for fair big-airship hits!)
    syncVlastitelSubsystemPositions(bossEnemy);
    const fx = Math.cos(bossEnemy.angle || 0);
    const fy = Math.sin(bossEnemy.angle || 0);
    const pts = [
      { x: bossEnemy.x, y: bossEnemy.y },
      { x: bossEnemy.x + fx * 110, y: bossEnemy.y + fy * 110 },
      { x: bossEnemy.x - fx * 110, y: bossEnemy.y - fy * 110 }
    ];
    let hitHull = false;
    for (let p = 0; p < pts.length; p++) {
      if (Math.hypot(cur.x - pts[p].x, cur.y - pts[p].y) <= cfg.blastRadiusPx + 45) {
        hitHull = true;
        break;
      }
    }
    const hullDmg = hitHull ? cfg.hullBlastDamage : 0;
    totalHullDmg += hullDmg;
    blasts.push({ x: cur.x, y: cur.y, radius: cfg.blastRadiusPx, hullDmg });

    // Chain-detonate any neighboring gas mines inside the fireball!
    for (let i = sys.gasMines.length - 1; i >= 0; i--) {
      const other = sys.gasMines[i];
      if (Math.hypot(other.x - cur.x, other.y - cur.y) <= cfg.blastRadiusPx * 1.05) {
        other.hp = 0;
        queue.push(other);
      }
    }
  }

  return { detonated: true, blasts, totalHullDmg };
}

/**
 * Steps Vlastitel's flight, subsystem attacks, hangar Foxbat launches, Phase 2 ionized wake,
 * drifting shootable Gas Mines, and dual-altitude Cherenkov Shockwave Dome.
 */
export function stepVlastitelBossBehavior(bossEnemy, player, dt, {
  activeEscortCount = 0
} = {}) {
  const sys = bossEnemy && bossEnemy.vlastitelSys;
  if (!sys || !player) {
    return { bullets: [], launchEscorts: [], wakeHit: false, shockwaveWarn: false, shockwaveBlast: false, shockwaveHitPlayer: false };
  }

  const cfg = VLASTITEL_BOSS_CONFIG;
  const bullets = [];
  const launchEscorts = [];
  let wakeHit = false;
  let shockwaveWarn = false;
  let shockwaveBlast = false;
  let shockwaveHitPlayer = false;

  if (sys.ricochetCueCd > 0) sys.ricochetCueCd = Math.max(0, sys.ricochetCueCd - dt);
  if (sys.wakeHitCd > 0) sys.wakeHitCd = Math.max(0, sys.wakeHitCd - dt);

  const heat = getVlastitelHullHeat(bossEnemy);
  // Giant counter-rotating stern turbine spins noticeably faster in Cherenkov Meltdown!
  sys.propAngle = (sys.propAngle + dt * (sys.enraged ? (22 + heat * 16) : 11)) % (Math.PI * 2);

  // Smooth majestic airship patrol / Phase 2 aggressive sweeping arcs
  sys.patrolRetargetTimer -= dt;
  if (sys.patrolRetargetTimer <= 0) {
    sys.patrolRetargetTimer = sys.enraged ? 3.8 : 5.5;
    if (Math.random() < 0.30) sys.patrolDir *= -1;
  }

  const dx = bossEnemy.x - player.x;
  const dy = bossEnemy.y - player.y;
  const distToPlayer = Math.hypot(dx, dy) || 1;
  const toPlayerAng = Math.atan2(player.y - bossEnemy.y, player.x - bossEnemy.x);

  let desiredAng = bossEnemy.angle || 0;
  if (distToPlayer > cfg.patrolMaxDistPx) {
    desiredAng = toPlayerAng;
  } else if (distToPlayer < cfg.patrolMinDistPx) {
    desiredAng = wrapAngle(toPlayerAng + Math.PI * 0.68 * sys.patrolDir);
  } else {
    desiredAng = wrapAngle(toPlayerAng + Math.PI * (sys.enraged ? 0.42 : 0.50) * sys.patrolDir);
  }

  const turnRate = sys.enraged ? (cfg.enragedTurnRate + heat * 0.22) : cfg.cruiseTurnRate;
  const angDiff = wrapAngle(desiredAng - (bossEnemy.angle || 0));
  const maxTurn = turnRate * dt;
  bossEnemy.angle = wrapAngle((bossEnemy.angle || 0) + Math.max(-maxTurn, Math.min(maxTurn, angDiff)));

  const moveSpd = sys.enraged ? (cfg.enragedSpeed + heat * 36) : cfg.cruiseSpeed;
  bossEnemy.speed = moveSpd;
  bossEnemy.x += Math.cos(bossEnemy.angle) * moveSpd * dt;
  bossEnemy.y += Math.sin(bossEnemy.angle) * moveSpd * dt;

  syncVlastitelSubsystemPositions(bossEnemy);

  const playerAtAngels20 = (player.plane === 1);

  if (!sys.enraged) {
    // ── PHASE 1: 3 DESTRUCTIBLE SUBSYSTEMS ──
    for (let i = 0; i < sys.subsystems.length; i++) {
      const s = sys.subsystems[i];
      if (s.hitFlash > 0) s.hitFlash = Math.max(0, s.hitFlash - dt);
      if (s.recoil > 0) s.recoil = Math.max(0, s.recoil - dt * 5.0);
      if (s.destroyed) continue;

      const aimToP = Math.atan2(player.y - s.wy, player.x - s.wx);
      const aDiff = wrapAngle(aimToP - s.aimAngle);
      s.aimAngle = wrapAngle(s.aimAngle + Math.max(-2.8 * dt, Math.min(2.8 * dt, aDiff)));

      if (s.id === 'hangar') {
        // Periodically slide open crimson hangar doors and scramble 2 Foxbat/MiG escorts!
        sys.hangarTimer -= dt;
        const doorTarget = (sys.hangarTimer <= cfg.hangarDoorOpenLeadSec && activeEscortCount < cfg.maxActiveEscorts) ? 1.0 : 0.0;
        sys.hangarDoorOpen += (doorTarget - sys.hangarDoorOpen) * Math.min(1, dt * 5.5);
        if (sys.hangarTimer <= 0) {
          sys.hangarTimer = cfg.hangarLaunchIntervalSec;
          const slots = Math.max(0, Math.min(2, cfg.maxActiveEscorts - activeEscortCount));
          for (let k = 0; k < slots; k++) {
            const side = k === 0 ? -1 : 1;
            const launchAng = wrapAngle(bossEnemy.angle + side * Math.PI * 0.5);
            launchEscorts.push({
              x: s.wx + Math.cos(launchAng) * 34,
              y: s.wy + Math.sin(launchAng) * 34,
              angle: launchAng,
              plane: 1
            });
          }
        }
      }

      s.fireTimer -= dt;
      const sDist = Math.hypot(player.x - s.wx, player.y - s.wy);
      if (s.fireTimer <= 0 && playerAtAngels20 && sDist < 840) {
        s.fireTimer = s.fireRate;
        s.recoil = 1.0;
        const count = s.burstCount || 2;
        const isReactor = s.id === 'reactor';
        const baseAng = isReactor ? wrapAngle(bossEnemy.angle + Math.PI) : s.aimAngle;
        for (let b = 0; b < count; b++) {
          const spreadOff = (b - (count - 1) * 0.5) * (s.burstSpread || 0.2);
          const fireAng = baseAng + spreadOff;
          bullets.push({
            x: s.wx + Math.cos(fireAng) * 18,
            y: s.wy + Math.sin(fireAng) * 18,
            vx: Math.cos(fireAng) * s.bulletSpeed,
            vy: Math.sin(fireAng) * s.bulletSpeed,
            plane: 1,
            r: isReactor ? 6.5 : 5.5,
            color: isReactor ? '#38bdf8' : '#fb7185',
            life: 4.2
          });
        }
      }
    }
  } else {
    // ── PHASE 2: CHERENKOV MELTDOWN ──
    sys.enrageElapsed += dt;
    sys.hangarDoorOpen = Math.max(0, sys.hangarDoorOpen - dt * 4);

    // 1. Ionized Cherenkov Tail Slipstream behind the stern turbine
    const wCfg = cfg.wake;
    sys.wakeSpawnTimer -= dt;
    if (sys.wakeSpawnTimer <= 0) {
      sys.wakeSpawnTimer = wCfg.spawnIntervalSec;
      sys.wakeCells.push({
        x: sys.sternX,
        y: sys.sternY,
        life: wCfg.cellLifeSec,
        maxLife: wCfg.cellLifeSec,
        r: wCfg.cellRadiusPx
      });
      if (sys.wakeCells.length > wCfg.maxCells) sys.wakeCells.shift();
    }
    for (let i = sys.wakeCells.length - 1; i >= 0; i--) {
      const c = sys.wakeCells[i];
      c.life -= dt;
      if (c.life <= 0) {
        sys.wakeCells.splice(i, 1);
        continue;
      }
      if (playerAtAngels20 && sys.wakeHitCd <= 0 && (player.invuln || 0) <= 0 && !player.barrelRoll && !player.superActive) {
        const dWake = Math.hypot(player.x - c.x, player.y - c.y);
        if (dWake <= c.r + (player.r || 14)) {
          wakeHit = true;
          sys.wakeHitCd = wCfg.tickCooldownSec;
        }
      }
    }

    // 2. Drifting Pressurized Gas Mines (shootable for huge chain blasts against Vlastitel!)
    const mCfg = cfg.gasMines;
    sys.mineSpawnTimer -= dt;
    if (sys.mineSpawnTimer <= 0) {
      sys.mineSpawnTimer = Math.max(mCfg.minIntervalSec, mCfg.baseIntervalSec - heat * (mCfg.baseIntervalSec - mCfg.minIntervalSec));
      const room = mCfg.maxMines - sys.gasMines.length;
      const toSpawn = Math.min(2, Math.max(0, room));
      for (let m = 0; m < toSpawn; m++) {
        const side = m === 0 ? -1 : 1;
        const ejectAng = wrapAngle(bossEnemy.angle + side * (Math.PI * 0.5 + (Math.random() - 0.5) * 0.45));
        const spd = 48 + Math.random() * 28;
        sys.gasMines.push({
          id: sys.nextMineId++,
          x: bossEnemy.x + Math.cos(ejectAng) * 62,
          y: bossEnemy.y + Math.sin(ejectAng) * 62,
          vx: Math.cos(ejectAng) * spd,
          vy: Math.sin(ejectAng) * spd,
          r: mCfg.mineRadiusPx,
          hp: mCfg.mineHp,
          maxHp: mCfg.mineHp,
          life: mCfg.mineLifeSec,
          maxLife: mCfg.mineLifeSec,
          hitFlash: 0
        });
      }
    }
    for (let i = sys.gasMines.length - 1; i >= 0; i--) {
      const m = sys.gasMines[i];
      m.life -= dt;
      if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);
      if (m.life <= 0) {
        sys.gasMines.splice(i, 1);
        continue;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.vx *= Math.pow(0.52, dt);
      m.vy *= Math.pow(0.52, dt);
    }

    // 3. Cherenkov Shockwave Dome (Telegraphed Angels 20 pulse — Cloud Plunge to Hard Deck to dodge!)
    const swCfg = cfg.shockwave;
    if (!sys.shockwave) {
      sys.shockwaveTimer -= dt;
      if (sys.shockwaveTimer <= 0) {
        sys.shockwave = {
          phase: 'charging',
          elapsed: 0,
          duration: swCfg.chargeDurationSec,
          maxR: swCfg.maxRadiusPx,
          curR: 48,
          hitPlayer: false
        };
        shockwaveWarn = true;
      }
    } else {
      const sw = sys.shockwave;
      sw.elapsed += dt;
      if (sw.phase === 'charging') {
        if (sw.elapsed >= sw.duration) {
          sw.phase = 'expanding';
          sw.elapsed = 0;
          sw.duration = swCfg.expandDurationSec;
          sw.curR = 54;
          shockwaveBlast = true;
        }
      } else {
        const u = Math.min(1, sw.elapsed / Math.max(0.05, sw.duration));
        sw.curR = 54 + (sw.maxR - 54) * (1 - Math.pow(1 - u, 2.2));
        // Strictly hits Angels 20! Diving to Hard Deck (plane === 0) dodges cleanly underneath!
        if (!sw.hitPlayer && playerAtAngels20 && (player.invuln || 0) <= 0 && !player.barrelRoll && !player.superActive) {
          const pDist = Math.hypot(player.x - bossEnemy.x, player.y - bossEnemy.y);
          if (pDist <= sw.curR + (player.r || 14)) {
            sw.hitPlayer = true;
            shockwaveHitPlayer = true;
          }
        }
        if (sw.elapsed >= sw.duration) {
          sys.shockwave = null;
          sys.shockwaveTimer = Math.max(swCfg.minIntervalSec, swCfg.baseIntervalSec - heat * (swCfg.baseIntervalSec - swCfg.minIntervalSec));
        }
      }
    }
  }

  return { bullets, launchEscorts, wakeHit, shockwaveWarn, shockwaveBlast, shockwaveHitPlayer };
}

/**
 * Computes Vlastitel's 10.5s theatrical death cutscene pose (bow-to-stern gas-cell chain
 * detonation -> Cherenkov flash -> nose-down cloud plunge -> ocean splash & floating wreck).
 */
export function computeVlastitelDeathPose(seq) {
  const cfg = VLASTITEL_BOSS_CONFIG.deathSequence;
  const t = Math.max(0, seq.elapsed || 0);
  const startX = seq.startX || 0;
  const startY = seq.startY || 0;
  const startAngle = seq.startAngle || 0;
  const fx = Math.cos(startAngle);
  const fy = Math.sin(startAngle);
  const wreckX = startX + fx * 115;
  const wreckY = startY + fy * 115;

  if (t < cfg.breakupEndSec) {
    const u = t / cfg.breakupEndSec;
    const shake = Math.sin(t * 38) * (7 * (1 - u * 0.2));
    return {
      phase: 'breakup',
      x: startX + shake,
      y: startY + Math.cos(t * 31) * 5,
      angle: startAngle + Math.sin(t * 14) * 0.08,
      scale: 1.0 + Math.sin(t * 22) * 0.03,
      alpha: 1.0,
      cherenkovFlash: u > 0.72 ? Math.sin(((u - 0.72) / 0.28) * Math.PI) : 0,
      splashProgress: 0,
      wreckAlpha: 0,
      wreckX,
      wreckY
    };
  }

  if (t < cfg.plungeEndSec) {
    const u = (t - cfg.breakupEndSec) / (cfg.plungeEndSec - cfg.breakupEndSec);
    const ease = 1 - Math.pow(1 - u, 2);
    return {
      phase: 'plunge',
      x: startX + (wreckX - startX) * ease,
      y: startY + (wreckY - startY) * ease + ease * 32,
      angle: startAngle + ease * 0.65,
      scale: 1.0 - ease * (1.0 - cfg.minScale),
      alpha: Math.max(0.18, 1.0 - ease * 0.78),
      cherenkovFlash: Math.max(0, 1 - u * 3.5),
      splashProgress: 0,
      wreckAlpha: Math.max(0, (u - 0.72) / 0.28) * 0.45,
      wreckX,
      wreckY
    };
  }

  if (t < cfg.splashEndSec) {
    const u = (t - cfg.plungeEndSec) / (cfg.splashEndSec - cfg.plungeEndSec);
    return {
      phase: 'splash',
      x: wreckX,
      y: wreckY,
      angle: startAngle + 0.65,
      scale: cfg.minScale,
      alpha: Math.max(0, 0.22 * (1 - u)),
      cherenkovFlash: 0,
      splashProgress: u,
      wreckAlpha: Math.min(1, 0.45 + u * 0.55),
      wreckX,
      wreckY
    };
  }

  return {
    phase: 'wreck_reveal',
    x: wreckX,
    y: wreckY,
    angle: startAngle + 0.65,
    scale: 1.0,
    alpha: 0,
    cherenkovFlash: 0,
    splashProgress: 0,
    wreckAlpha: 1.0,
    wreckX,
    wreckY
  };
}
