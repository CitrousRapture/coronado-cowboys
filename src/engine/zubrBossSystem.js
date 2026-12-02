// ============================================================
// PROJECT 12322 "ZUBR" -> "MATRYOSHKA WARLORD" BOSS SYSTEM
// ============================================================
// Level 1 Zone 2 Hard Deck Boss (plane = 0):
// 550-ton Soviet LCAC heavy assault hovercraft that powerslides across
// the surf on a roaring air cushion, pushes tail-chasers back with its
// 3 giant shrouded stern fans, and launches mini Matryoshka hover-skiffs.
// - Phase 1 ("PROJECT 12322 ZUBR"): Armored hover-skirt & deck ricochet
//   hull shots while 3 destructible subsystems operate:
//     1) Bow Assault Ramp (opens to deploy Matryoshka Hover-Skiffs)
//     2) Twin MS-227 "Ogon" 140mm Rocket Pods (sweeping rocket cones)
//     3) Twin AK-630 CIWS Rotary Mounts (rapid point-defense tracers)
// - Phase 2 ("MATRYOSHKA WARLORD"): All 3 subsystems destroyed ->
//   lacquered crimson-and-gold nesting-doll warlord transformation!
//   Executes high-speed Bull-Charge Powerslides that fling shootable
//   Contact Sea Mines across the surf, launches aggressive skiff waves,
//   and fires telegraphed 140mm "Ogon" Ring Barrages on Hard Deck.
// - Death: 9.5s skirt rupture, stern fan shatter & deck flooding leaving
//   a permanent half-submerged `zubr_wreck` Hard Deck landmark.

export const ZUBR_BOSS_CONFIG = Object.freeze({
  drawSize: 480,
  hullRadius: 128,
  cruiseSpeed: 54,
  enragedSpeed: 88,
  chargeSpeed: 215,
  cruiseTurnRate: 0.72,
  enragedTurnRate: 1.15,
  driftDrag: 2.35,
  enragedHullHp: 5800,
  enrageTransformDurationSec: 1.25,
  enrageBannerText: '★ MATRYOSHKA WARLORD AWAKENS! OVERPRESSURE SKIRT RAMPAGE! ★',
  maxActiveSkiffs: 4,
  rampLaunchIntervalSec: 7.2,
  enragedRampIntervalSec: 8.6,
  rampOpenLeadSec: 1.25,
  // Exact subsystem pads aligned to public/assets/sprite_zubr_boss.png (346x540 @ drawSize 480)
  subsystems: Object.freeze([
    Object.freeze({
      id: 'bow_ramp',
      label: 'BOW ASSAULT RAMP',
      fwd: 186,
      right: 0,
      r: 34,
      maxHp: 1650,
      fireRate: 2.1,
      burstCount: 2,
      burstSpread: 0.28,
      bulletSpeed: 210
    }),
    Object.freeze({
      id: 'ogon_pods',
      label: 'MS-227 OGON ROCKETS',
      fwd: 78,
      right: 0,
      r: 34,
      maxHp: 1550,
      fireRate: 1.65,
      burstCount: 4,
      burstSpread: 0.24,
      bulletSpeed: 245
    }),
    Object.freeze({
      id: 'ciws_mounts',
      label: 'TWIN AK-630 CIWS',
      fwd: -54,
      right: 0,
      r: 34,
      maxHp: 1550,
      fireRate: 1.15,
      burstCount: 3,
      burstSpread: 0.16,
      bulletSpeed: 285
    })
  ]),
  fanWash: Object.freeze({
    coneLengthPx: 295,
    coneHalfAngleRad: 0.50,
    pushSpeedPxPerSec: 270,
    enragedPushMult: 1.35
  }),
  seaMines: Object.freeze({
    maxMines: 7,
    mineRadiusPx: 21,
    mineHp: 45,
    mineLifeSec: 13.0,
    blastRadiusPx: 215,
    hullBlastDamage: 520,
    playerBlastDamage: 14
  }),
  powerslide: Object.freeze({
    baseIntervalSec: 7.8,
    minIntervalSec: 5.4,
    chargeLeadSec: 0.85,
    chargeDurationSec: 1.35,
    slideDurationSec: 0.85
  }),
  ogonRing: Object.freeze({
    baseIntervalSec: 8.8,
    minIntervalSec: 6.2,
    warnDurationSec: 1.45,
    rocketCount: 16,
    rocketSpeed: 230,
    ringTelegraphRadiusPx: 360
  }),
  deathSequence: Object.freeze({
    durationSec: 9.5,
    ruptureEndSec: 3.2,
    collapseEndSec: 6.8
  }),
  wreckLandmark: Object.freeze({
    drawSize: 390,
    proximityRadius: 230
  })
});

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function initZubrBossState(bossEnemy) {
  const cfg = ZUBR_BOSS_CONFIG;
  bossEnemy.plane = 0;
  bossEnemy.isSurface = true;
  bossEnemy.isNaval = true;
  bossEnemy.isMultiPartZubr = true;
  bossEnemy.drawSize = bossEnemy.drawSize || cfg.drawSize;
  bossEnemy.r = bossEnemy.r || cfg.hullRadius;

  const subsystems = cfg.subsystems.map((s) => ({
    id: s.id,
    label: s.label,
    fwd: s.fwd,
    right: s.right,
    r: s.r,
    hp: s.maxHp,
    maxHp: s.maxHp,
    destroyed: false,
    hitFlash: 0,
    fireRate: s.fireRate,
    fireTimer: 0.75 + Math.random() * 0.65,
    burstCount: s.burstCount,
    burstSpread: s.burstSpread,
    bulletSpeed: s.bulletSpeed,
    wx: bossEnemy.x,
    wy: bossEnemy.y
  }));

  const totalSubHp = subsystems.reduce((sum, s) => sum + s.maxHp, 0);
  bossEnemy.hp = totalSubHp;
  bossEnemy.maxHp = totalSubHp;

  bossEnemy.zubrSys = {
    phase: 'armored', // 'armored' | 'matryoshka'
    enraged: false,
    hullProtected: true,
    subsystems,
    vx: 0,
    vy: 0,
    fanSpin: 0,
    skirtPulse: 0,
    rampOpen: 0,
    rampTimer: cfg.rampLaunchIntervalSec * 0.55,
    driftSign: Math.random() < 0.5 ? 1 : -1,
    slideState: 'cruise', // 'cruise' | 'telegraph' | 'charge' | 'slide'
    slideTimer: 3.6,
    slideElapsed: 0,
    slideHeading: bossEnemy.angle || 0,
    ogonRingTimer: 5.5,
    ogonRingWarn: null, // { elapsed, duration }
    seaMines: [],
    sprayTrail: [],
    sprayTimer: 0,
    ricochetCueCd: 0,
    nextMineId: 1
  };

  syncZubrSubsystemWorldPositions(bossEnemy);
  return bossEnemy.zubrSys;
}

export function syncZubrSubsystemWorldPositions(bossEnemy) {
  const sys = bossEnemy && bossEnemy.zubrSys;
  if (!sys) return;
  const ang = bossEnemy.angle || 0;
  const fx = Math.cos(ang);
  const fy = Math.sin(ang);
  const rx = -fy;
  const ry = fx;
  const scale = (bossEnemy.drawSize || ZUBR_BOSS_CONFIG.drawSize) / 480;
  for (let i = 0; i < sys.subsystems.length; i++) {
    const s = sys.subsystems[i];
    s.wx = bossEnemy.x + (fx * s.fwd + rx * s.right) * scale;
    s.wy = bossEnemy.y + (fy * s.fwd + ry * s.right) * scale;
  }
}

export function getAliveZubrSubsystems(bossEnemy) {
  const sys = bossEnemy && bossEnemy.zubrSys;
  if (!sys) return [];
  return sys.subsystems.filter((s) => !s.destroyed && s.hp > 0);
}

export function getZubrSubsystemStage(sub) {
  if (!sub || sub.destroyed || sub.hp <= 0) return 'destroyed';
  return (sub.hp / Math.max(1, sub.maxHp)) <= 0.5 ? 'damaged' : 'intact';
}

export function findNearestAliveZubrSubsystem(bossEnemy, x, y, maxDist = Infinity) {
  const alive = getAliveZubrSubsystems(bossEnemy);
  if (!alive.length) return null;
  syncZubrSubsystemWorldPositions(bossEnemy);
  let best = null;
  let bestD = maxDist;
  for (let i = 0; i < alive.length; i++) {
    const s = alive[i];
    const d = Math.hypot(x - s.wx, y - s.wy);
    if (d <= bestD) {
      bestD = d;
      best = s;
    }
  }
  return best;
}

export function resolveZubrHit(bossEnemy, {
  hitX = null,
  hitY = null,
  hitRadius = 20,
  dmg = 0,
  explicitSubsystem = null
} = {}) {
  const sys = bossEnemy && bossEnemy.zubrSys;
  if (!sys || dmg <= 0) {
    return { target: 'hull', subsystem: null, ricochet: false, destroyedNow: false, allSubsystemsDown: false, appliedDmg: dmg };
  }

  syncZubrSubsystemWorldPositions(bossEnemy);
  const alive = getAliveZubrSubsystems(bossEnemy);

  if (!sys.enraged && alive.length > 0) {
    let hitSub = explicitSubsystem && !explicitSubsystem.destroyed ? explicitSubsystem : null;
    if (!hitSub && hitX !== null && hitY !== null) {
      let bestDist = Infinity;
      const scale = (bossEnemy.drawSize || ZUBR_BOSS_CONFIG.drawSize) / 480;
      for (let i = 0; i < alive.length; i++) {
        const s = alive[i];
        const d = Math.hypot(hitX - s.wx, hitY - s.wy);
        const hitLim = s.r * scale + hitRadius + 14;
        if (d <= hitLim && d < bestDist) {
          bestDist = d;
          hitSub = s;
        }
      }
    }

    if (!hitSub) {
      return { target: 'ricochet', subsystem: null, ricochet: true, destroyedNow: false, allSubsystemsDown: false, appliedDmg: 0 };
    }

    const prevHp = hitSub.hp;
    hitSub.hp = Math.max(0, hitSub.hp - dmg);
    hitSub.hitFlash = 0.22;
    const applied = prevHp - hitSub.hp;
    const destroyedNow = hitSub.hp <= 0 && !hitSub.destroyed;
    if (destroyedNow) {
      hitSub.destroyed = true;
    }

    const remAlive = getAliveZubrSubsystems(bossEnemy);
    const allSubsystemsDown = remAlive.length === 0;
    if (allSubsystemsDown) {
      sys.enraged = true;
      sys.hullProtected = false;
      sys.phase = 'matryoshka';
      sys.slideState = 'cruise';
      sys.slideTimer = 2.0;
      sys.ogonRingTimer = 4.2;
      bossEnemy.hp = ZUBR_BOSS_CONFIG.enragedHullHp;
      bossEnemy.maxHp = ZUBR_BOSS_CONFIG.enragedHullHp;
      bossEnemy.speed = ZUBR_BOSS_CONFIG.enragedSpeed;
    } else {
      bossEnemy.hp = remAlive.reduce((sum, s) => sum + s.hp, 0);
    }

    return {
      target: 'subsystem',
      subsystem: hitSub,
      ricochet: false,
      destroyedNow,
      allSubsystemsDown,
      appliedDmg: applied
    };
  }

  return {
    target: 'hull',
    subsystem: null,
    ricochet: false,
    destroyedNow: false,
    allSubsystemsDown: false,
    appliedDmg: dmg
  };
}

/**
 * Damages a Zubr Contact Sea Mine; detonating one chain-blasts neighboring mines
 * and deals heavy blast damage to Zubr if detonated near her hover-skirt!
 */
export function damageZubrSeaMine(bossEnemy, mine, dmg = 50) {
  const sys = bossEnemy && bossEnemy.zubrSys;
  if (!sys || !mine || !sys.seaMines.length) {
    return { detonated: false, blasts: [], totalHullDmg: 0 };
  }
  mine.hp = Math.max(0, (mine.hp || 0) - dmg);
  mine.hitFlash = 0.2;
  if (mine.hp > 0) return { detonated: false, blasts: [], totalHullDmg: 0 };

  const cfg = ZUBR_BOSS_CONFIG.seaMines;
  const blasts = [];
  const queue = [mine];
  const seen = new Set([mine.id]);
  let totalHullDmg = 0;

  while (queue.length > 0) {
    const cur = queue.shift();
    const distBoss = Math.hypot(cur.x - bossEnemy.x, cur.y - bossEnemy.y);
    const hitsBoss = distBoss <= (cfg.blastRadiusPx + (bossEnemy.r || cfg.hullRadius || 128) * 0.72);
    const hullDmg = hitsBoss ? cfg.hullBlastDamage : 0;
    totalHullDmg += hullDmg;
    blasts.push({
      id: cur.id,
      x: cur.x,
      y: cur.y,
      radius: cfg.blastRadiusPx,
      hullDmg
    });

    for (let i = 0; i < sys.seaMines.length; i++) {
      const other = sys.seaMines[i];
      if (!other || seen.has(other.id)) continue;
      if (Math.hypot(other.x - cur.x, other.y - cur.y) <= cfg.blastRadiusPx * 1.05) {
        seen.add(other.id);
        queue.push(other);
      }
    }
  }

  sys.seaMines = sys.seaMines.filter((m) => !seen.has(m.id));
  return { detonated: true, blasts, totalHullDmg };
}

/**
 * Steps Zubr's hover-drift physics, stern fan backblast, bow ramp Matryoshka hover-skiff
 * deployments, Phase 1 subsystem salvos, and Phase 2 Bull-Charge Powerslide + Sea Mines + Ogon Ring.
 */
export function stepZubrBossBehavior(bossEnemy, player, dt = 0.016, {
  activeSkiffCount = 0
} = {}) {
  const sys = bossEnemy && bossEnemy.zubrSys;
  if (!sys || !player) {
    return {
      shots: [],
      launchSkiffs: [],
      fanPushX: 0,
      fanPushY: 0,
      driftCue: false,
      ogonWarn: false,
      ogonBurst: false,
      mineHitPlayer: false
    };
  }

  const cfg = ZUBR_BOSS_CONFIG;
  const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0.016));
  const shots = [];
  const launchSkiffs = [];
  let driftCue = false;
  let ogonWarn = false;
  let ogonBurst = false;
  let mineHitPlayer = false;

  if (sys.ricochetCueCd > 0) sys.ricochetCueCd = Math.max(0, sys.ricochetCueCd - safeDt);
  sys.fanSpin = (sys.fanSpin + safeDt * (sys.enraged ? 34 : 21)) % (Math.PI * 2);
  sys.skirtPulse = (sys.skirtPulse + safeDt * (sys.enraged ? 8.5 : 4.2)) % (Math.PI * 2);

  for (let i = 0; i < sys.subsystems.length; i++) {
    if (sys.subsystems[i].hitFlash > 0) {
      sys.subsystems[i].hitFlash = Math.max(0, sys.subsystems[i].hitFlash - safeDt);
    }
  }

  const dxP = player.x - bossEnemy.x;
  const dyP = player.y - bossEnemy.y;
  const distP = Math.hypot(dxP, dyP) || 1;
  const angToPlayer = Math.atan2(dyP, dxP);
  const hpFrac = bossEnemy.maxHp > 0 ? Math.max(0, Math.min(1, bossEnemy.hp / bossEnemy.maxHp)) : 1;

  // 1. Hovercraft momentum + powerslide steering
  let thrustSpd = sys.enraged ? cfg.enragedSpeed : cfg.cruiseSpeed;
  let desiredAng = angToPlayer;
  let turnRate = sys.enraged ? cfg.enragedTurnRate : cfg.cruiseTurnRate;

  if (!sys.enraged) {
    // Phase 1: broad sweeping figure-8 surf arcs keeping twin Ogon pods & AK-630s on target
    if (distP < 280) {
      desiredAng = angToPlayer + sys.driftSign * 1.48;
    } else if (distP > 540) {
      desiredAng = angToPlayer + sys.driftSign * 0.35;
    } else {
      desiredAng = angToPlayer + sys.driftSign * 1.05;
    }
    const diff = normalizeAngle(desiredAng - (bossEnemy.angle || 0));
    bossEnemy.angle = normalizeAngle((bossEnemy.angle || 0) + Math.max(-turnRate * safeDt, Math.min(turnRate * safeDt, diff)));

    const ax = Math.cos(bossEnemy.angle) * thrustSpd;
    const ay = Math.sin(bossEnemy.angle) * thrustSpd;
    const blend = Math.min(1, safeDt * cfg.driftDrag);
    sys.vx += (ax - sys.vx) * blend;
    sys.vy += (ay - sys.vy) * blend;
  } else {
    // Phase 2 MATRYOSHKA WARLORD: cruise -> telegraph -> bull-charge -> 90-degree powerslide flinging sea mines!
    if (sys.slideState === 'cruise') {
      sys.slideTimer -= safeDt;
      desiredAng = distP < 250 ? angToPlayer + sys.driftSign * 1.3 : angToPlayer + sys.driftSign * 0.55;
      const diff = normalizeAngle(desiredAng - (bossEnemy.angle || 0));
      bossEnemy.angle = normalizeAngle((bossEnemy.angle || 0) + Math.max(-turnRate * safeDt, Math.min(turnRate * safeDt, diff)));
      const blend = Math.min(1, safeDt * cfg.driftDrag);
      sys.vx += (Math.cos(bossEnemy.angle) * thrustSpd - sys.vx) * blend;
      sys.vy += (Math.sin(bossEnemy.angle) * thrustSpd - sys.vy) * blend;

      if (sys.slideTimer <= 0) {
        sys.slideState = 'telegraph';
        sys.slideElapsed = 0;
        sys.slideHeading = angToPlayer;
        driftCue = true;
      }
    } else if (sys.slideState === 'telegraph') {
      sys.slideElapsed += safeDt;
      sys.slideHeading = angToPlayer;
      const diff = normalizeAngle(sys.slideHeading - (bossEnemy.angle || 0));
      bossEnemy.angle = normalizeAngle((bossEnemy.angle || 0) + Math.max(-2.6 * safeDt, Math.min(2.6 * safeDt, diff)));
      sys.vx *= Math.max(0, 1 - safeDt * 3.0);
      sys.vy *= Math.max(0, 1 - safeDt * 3.0);
      if (sys.slideElapsed >= cfg.powerslide.chargeLeadSec) {
        sys.slideState = 'charge';
        sys.slideElapsed = 0;
        driftCue = true;
      }
    } else if (sys.slideState === 'charge') {
      sys.slideElapsed += safeDt;
      const chargeV = cfg.chargeSpeed * (1.0 + (1 - hpFrac) * 0.18);
      const blend = Math.min(1, safeDt * 4.8);
      sys.vx += (Math.cos(bossEnemy.angle) * chargeV - sys.vx) * blend;
      sys.vy += (Math.sin(bossEnemy.angle) * chargeV - sys.vy) * blend;
      if (sys.slideElapsed >= cfg.powerslide.chargeDurationSec) {
        sys.slideState = 'slide';
        sys.slideElapsed = 0;
        sys.driftSign = -sys.driftSign;
        driftCue = true;
        // Whip a fan of 3 shootable Contact Sea Mines across the surf!
        const mineBaseAng = bossEnemy.angle + sys.driftSign * (Math.PI * 0.5);
        for (let mi = -1; mi <= 1; mi++) {
          if (sys.seaMines.length >= cfg.seaMines.maxMines) break;
          const ma = mineBaseAng + mi * 0.42;
          sys.seaMines.push({
            id: sys.nextMineId++,
            x: bossEnemy.x + Math.cos(ma) * 95,
            y: bossEnemy.y + Math.sin(ma) * 95,
            vx: Math.cos(ma) * (88 + Math.abs(mi) * 18),
            vy: Math.sin(ma) * (88 + Math.abs(mi) * 18),
            r: cfg.seaMines.mineRadiusPx,
            hp: cfg.seaMines.mineHp,
            maxHp: cfg.seaMines.mineHp,
            life: cfg.seaMines.mineLifeSec,
            maxLife: cfg.seaMines.mineLifeSec,
            hitFlash: 0
          });
        }
      }
    } else if (sys.slideState === 'slide') {
      sys.slideElapsed += safeDt;
      // Rotate nose sharply sideways while momentum keeps sliding across the waves!
      bossEnemy.angle = normalizeAngle((bossEnemy.angle || 0) + sys.driftSign * 2.15 * safeDt);
      sys.vx *= Math.max(0, 1 - safeDt * 1.45);
      sys.vy *= Math.max(0, 1 - safeDt * 1.45);
      if (sys.slideElapsed >= cfg.powerslide.slideDurationSec) {
        sys.slideState = 'cruise';
        sys.slideElapsed = 0;
        sys.slideTimer = cfg.powerslide.minIntervalSec + hpFrac * (cfg.powerslide.baseIntervalSec - cfg.powerslide.minIntervalSec);
      }
    }
  }

  bossEnemy.x += sys.vx * safeDt;
  bossEnemy.y += sys.vy * safeDt;
  syncZubrSubsystemWorldPositions(bossEnemy);

  // 2. Foaming hover-skirt sea-spray wake trail
  sys.sprayTimer -= safeDt;
  if (sys.sprayTimer <= 0) {
    sys.sprayTimer = sys.slideState === 'charge' || sys.slideState === 'slide' ? 0.06 : 0.14;
    const aftX = bossEnemy.x - Math.cos(bossEnemy.angle) * 145;
    const aftY = bossEnemy.y - Math.sin(bossEnemy.angle) * 145;
    sys.sprayTrail.push({
      x: aftX,
      y: aftY,
      r: sys.slideState === 'slide' ? 76 : 58,
      life: 1.5,
      maxLife: 1.5,
      enraged: sys.enraged
    });
    if (sys.sprayTrail.length > 18) sys.sprayTrail.shift();
  }
  for (let i = sys.sprayTrail.length - 1; i >= 0; i--) {
    sys.sprayTrail[i].life -= safeDt;
    if (sys.sprayTrail[i].life <= 0) sys.sprayTrail.splice(i, 1);
  }

  // 3. Stern 3-Fan Backblast Push Cone (Hard Deck only!)
  let fanPushX = 0;
  let fanPushY = 0;
  if (player.plane === 0) {
    const aftDirX = -Math.cos(bossEnemy.angle);
    const aftDirY = -Math.sin(bossEnemy.angle);
    const scale = (bossEnemy.drawSize || cfg.drawSize) / 480;
    const sternX = bossEnemy.x + aftDirX * (165 * scale);
    const sternY = bossEnemy.y + aftDirY * (165 * scale);
    const relX = player.x - sternX;
    const relY = player.y - sternY;
    const relD = Math.hypot(relX, relY);
    if (relD > 8 && relD <= cfg.fanWash.coneLengthPx) {
      const dot = (relX / relD) * aftDirX + (relY / relD) * aftDirY;
      if (dot >= Math.cos(cfg.fanWash.coneHalfAngleRad)) {
        const strength = (1 - relD / cfg.fanWash.coneLengthPx) *
          cfg.fanWash.pushSpeedPxPerSec *
          (sys.enraged ? cfg.fanWash.enragedPushMult : 1.0);
        fanPushX = aftDirX * strength * safeDt;
        fanPushY = aftDirY * strength * safeDt;
      }
    }
  }

  // 4. Bow Assault Ramp Matryoshka Hover-Skiff Launches (Phase 1 when Bow Ramp alive, or Phase 2 enraged!)
  const rampSub = sys.subsystems.find((s) => s.id === 'bow_ramp');
  const canLaunchRamp = sys.enraged || (rampSub && !rampSub.destroyed && rampSub.hp > 0);
  if (canLaunchRamp) {
    sys.rampTimer -= safeDt;
    if (sys.rampTimer <= cfg.rampOpenLeadSec) {
      sys.rampOpen = Math.min(1, sys.rampOpen + safeDt * 3.2);
    } else {
      sys.rampOpen = Math.max(0, sys.rampOpen - safeDt * 2.4);
    }
    if (sys.rampTimer <= 0) {
      sys.rampTimer = sys.enraged ? cfg.enragedRampIntervalSec : cfg.rampLaunchIntervalSec;
      const room = Math.max(0, cfg.maxActiveSkiffs - activeSkiffCount);
      const count = Math.min(2, room);
      const scale = (bossEnemy.drawSize || cfg.drawSize) / 480;
      const bowX = bossEnemy.x + Math.cos(bossEnemy.angle) * (205 * scale);
      const bowY = bossEnemy.y + Math.sin(bossEnemy.angle) * (205 * scale);
      for (let i = 0; i < count; i++) {
        const side = i === 0 ? -1 : 1;
        const perp = bossEnemy.angle + Math.PI * 0.5;
        launchSkiffs.push({
          x: bowX + Math.cos(perp) * side * 34,
          y: bowY + Math.sin(perp) * side * 34,
          angle: bossEnemy.angle + side * 0.34,
          plane: 0
        });
      }
    }
  } else {
    sys.rampOpen = Math.max(0, sys.rampOpen - safeDt * 2.5);
  }

  // 5. Phase 1 Subsystem Weapon Salvos (Hard Deck bullets!)
  if (!sys.enraged) {
    for (let i = 0; i < sys.subsystems.length; i++) {
      const s = sys.subsystems[i];
      if (s.destroyed || s.hp <= 0) continue;
      s.fireTimer -= safeDt;
      if (s.fireTimer <= 0) {
        s.fireTimer = s.fireRate;
        const aim = Math.atan2(player.y - s.wy, player.x - s.wx);
        const half = (s.burstCount - 1) * 0.5;
        for (let k = 0; k < s.burstCount; k++) {
          const a = aim + (k - half) * s.burstSpread;
          shots.push({
            x: s.wx,
            y: s.wy,
            vx: Math.cos(a) * s.bulletSpeed,
            vy: Math.sin(a) * s.bulletSpeed,
            plane: 0,
            r: s.id === 'ogon_pods' ? 6.5 : 5,
            dmg: s.id === 'ogon_pods' ? 12 : 9,
            color: s.id === 'ogon_pods' ? '#fb923c' : (s.id === 'ciws_mounts' ? '#fde047' : '#f43f5e'),
            life: 3.4
          });
        }
      }
    }
  } else {
    // 6. Phase 2 MATRYOSHKA WARLORD: 140mm Ogon Ring Barrage (telegraphed radial rocket salvo!)
    if (!sys.ogonRingWarn) {
      sys.ogonRingTimer -= safeDt;
      if (sys.ogonRingTimer <= 0) {
        sys.ogonRingWarn = {
          elapsed: 0,
          duration: cfg.ogonRing.warnDurationSec
        };
        ogonWarn = true;
      }
    } else {
      sys.ogonRingWarn.elapsed += safeDt;
      if (sys.ogonRingWarn.elapsed >= sys.ogonRingWarn.duration) {
        sys.ogonRingWarn = null;
        sys.ogonRingTimer = cfg.ogonRing.minIntervalSec + hpFrac * (cfg.ogonRing.baseIntervalSec - cfg.ogonRing.minIntervalSec);
        ogonBurst = true;
        const count = cfg.ogonRing.rocketCount;
        const baseA = bossEnemy.angle || 0;
        for (let k = 0; k < count; k++) {
          const a = baseA + (k / count) * Math.PI * 2;
          shots.push({
            x: bossEnemy.x + Math.cos(a) * 62,
            y: bossEnemy.y + Math.sin(a) * 62,
            vx: Math.cos(a) * cfg.ogonRing.rocketSpeed,
            vy: Math.sin(a) * cfg.ogonRing.rocketSpeed,
            plane: 0,
            r: 7,
            dmg: 14,
            color: k % 2 === 0 ? '#fbbf24' : '#fb7185',
            life: 3.8
          });
        }
      }
    }
  }

  // 7. Update floating Contact Sea Mines
  for (let i = sys.seaMines.length - 1; i >= 0; i--) {
    const m = sys.seaMines[i];
    m.life -= safeDt;
    if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - safeDt);
    m.x += m.vx * safeDt;
    m.y += m.vy * safeDt;
    m.vx *= Math.max(0, 1 - safeDt * 1.8);
    m.vy *= Math.max(0, 1 - safeDt * 1.8);
    if (m.life <= 0) {
      sys.seaMines.splice(i, 1);
      continue;
    }
    if (player.plane === 0 && (player.invuln || 0) <= 0) {
      const dm = Math.hypot(player.x - m.x, player.y - m.y);
      if (dm <= m.r + (player.r || 14) + 6) {
        mineHitPlayer = true;
        sys.seaMines.splice(i, 1);
      }
    }
  }

  return {
    shots,
    launchSkiffs,
    fanPushX,
    fanPushY,
    driftCue,
    ogonWarn,
    ogonBurst,
    mineHitPlayer
  };
}

export function computeZubrDeathPose(seq) {
  const cfg = ZUBR_BOSS_CONFIG.deathSequence;
  const elapsed = Math.max(0, seq.elapsed || 0);
  const startX = seq.startX || 0;
  const startY = seq.startY || 0;
  const startAngle = seq.startAngle || 0;

  if (elapsed < cfg.ruptureEndSec) {
    const u = elapsed / cfg.ruptureEndSec;
    return {
      phase: 'rupture',
      x: startX + Math.sin(elapsed * 22) * (5 + u * 7),
      y: startY + Math.cos(elapsed * 18) * (4 + u * 6),
      angle: startAngle + Math.sin(elapsed * 9) * 0.12 * u,
      scale: 1.0 - u * 0.04,
      hullAlpha: 1.0,
      wreckAlpha: 0,
      foamRadius: 110 + u * 90,
      wreckX: startX,
      wreckY: startY
    };
  }
  if (elapsed < cfg.collapseEndSec) {
    const u = (elapsed - cfg.ruptureEndSec) / Math.max(0.1, cfg.collapseEndSec - cfg.ruptureEndSec);
    return {
      phase: 'collapse',
      x: startX + Math.sin(elapsed * 14) * (4 * (1 - u)),
      y: startY + u * 18,
      angle: startAngle + u * 0.24,
      scale: 0.96 - u * 0.14,
      hullAlpha: Math.max(0, 1.0 - u * 1.15),
      wreckAlpha: Math.min(1, u * 1.1),
      foamRadius: 200 + u * 120,
      wreckX: startX,
      wreckY: startY + 18
    };
  }
  const u = Math.min(1, (elapsed - cfg.collapseEndSec) / Math.max(0.1, cfg.durationSec - cfg.collapseEndSec));
  return {
    phase: 'wreck_reveal',
    x: startX,
    y: startY + 18,
    angle: startAngle + 0.24,
    scale: 0.82,
    hullAlpha: 0,
    wreckAlpha: 1.0,
    foamRadius: 320 * (1 - u * 0.35),
    wreckX: startX,
    wreckY: startY + 18
  };
}
