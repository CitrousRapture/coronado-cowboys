// ============================================================
// ZONE 3 DUAL-PLANE EKRANOPLAN BOSS SYSTEM
// ============================================================
// Powers BOTH Level 1 Zone 3 dual-plane titans:
// 1) Project 903 "LUN" (Caspian Sea Monster, 580px) -> ZMEY GORYNYCH
//    - Opens on Hard Deck (plane 0) in ground-effect WIG speed, executes
//      telegraphed Zoom-Climbs up to Angels 20 (plane 1) for Moskit dive
//      salvos before slamming back onto the waves!
//    - Phase 2 (ZMEY GORYNYCH): Burning dragon-fire wake across active plane,
//      Triple-Headed Dragon Flame Sweeps, and rapid altitude-hopping dives.
// 2) Beriev Be-2500 "NEPTUN" (Super-Heavy Amphibian, 660px) -> FROST EMPRESS
//    - Opens at Angels 20 (plane 1) as a colossal twin-hull sky-leviathan,
//      then plunges down to Hard Deck (plane 0) in blazing WIG Overdrive!
//    - Phase 2 (FROST EMPRESS / GENERAL WINTER): Angels 20 Stratospheric
//      Blizzard Dome (dodge by diving to Hard Deck!) + Hard Deck Cryo-Ice
//      Mines (shootable chain-shatter blasts!) and icy shock-wake.

export const EKRANOPLAN_BOSS_CONFIG = Object.freeze({
  lun: Object.freeze({
    variant: 'lun',
    startPlane: 0,
    drawSize: 580,
    hullRadius: 148,
    baseRefSize: 580,
    cruiseSpeed: 74,
    wigSpeedMult: 1.38,
    enragedSpeed: 108,
    cruiseTurnRate: 0.68,
    enragedTurnRate: 1.05,
    enragedHullHp: 7600,
    enrageTransformDurationSec: 1.25,
    enrageBannerText: '🔥 ZMEY GORYNYCH AWAKENS! CASPIAN DRAGON UNLEASHED! 🔥',
    enrageCallout: 'ZMEY GORYNYCH!',
    hudEnragedLabel: '🔥 ZMEY GORYNYCH • DUAL-PLANE DRAGON!',
    planeStaySec: 9.2,
    enragedPlaneStaySec: 6.4,
    planeShiftLeadSec: 1.35,
    subsystems: Object.freeze([
      Object.freeze({ id: 'nose_turbines', label: '8× NK-87 TURBOFANS', fwd: 176, right: 0, r: 38, maxHp: 2100, fireRate: 1.45, burstCount: 4, burstSpread: 0.22, bulletSpeed: 265 }),
      Object.freeze({ id: 'moskit_rack',   label: '6× P-270 MOSKIT RACK', fwd: 18,  right: 0, r: 40, maxHp: 2250, fireRate: 1.95, burstCount: 3, burstSpread: 0.28, bulletSpeed: 295 }),
      Object.freeze({ id: 'tail_radar',    label: 'T-TAIL FIRE RADAR',    fwd: -172, right: 0, r: 36, maxHp: 1950, fireRate: 1.30, burstCount: 2, burstSpread: 0.18, bulletSpeed: 255 })
    ]),
    wake: Object.freeze({ spawnIntervalSec: 0.16, maxCells: 18, cellLifeSec: 2.5, cellRadiusPx: 42, damage: 11, tickCooldownSec: 0.45 }),
    dragonSweep: Object.freeze({ baseIntervalSec: 5.4, minIntervalSec: 3.6, beams: 3, shotsPerBeam: 4, speed: 305 }),
    deathSequence: Object.freeze({ durationSec: 9.5, breakupEndSec: 3.6, splashEndSec: 6.8 }),
    wreckLandmark: Object.freeze({ id: 'lun_wreck', kind: 'lun_wreck', drawSize: 440, proximityRadius: 250 })
  }),
  be2500: Object.freeze({
    variant: 'be2500',
    startPlane: 1,
    drawSize: 660,
    hullRadius: 168,
    baseRefSize: 660,
    cruiseSpeed: 64,
    wigSpeedMult: 1.52,
    enragedSpeed: 96,
    cruiseTurnRate: 0.56,
    enragedTurnRate: 0.88,
    enragedHullHp: 8800,
    enrageTransformDurationSec: 1.25,
    enrageBannerText: '❄ FROST EMPRESS AWAKENS! GENERAL WINTER OVERDRIVE! ❄',
    enrageCallout: 'FROST EMPRESS!',
    hudEnragedLabel: '❄ FROST EMPRESS • GENERAL WINTER!',
    planeStaySec: 9.8,
    enragedPlaneStaySec: 6.8,
    planeShiftLeadSec: 1.40,
    subsystems: Object.freeze([
      Object.freeze({ id: 'port_pod',     label: 'PORT TURBOFAN POD',   fwd: 14,  right: -138, r: 42, maxHp: 2350, fireRate: 1.45, burstCount: 3, burstSpread: 0.22, bulletSpeed: 260 }),
      Object.freeze({ id: 'stbd_pod',     label: 'STBD TURBOFAN POD',   fwd: 14,  right: 138,  r: 42, maxHp: 2350, fireRate: 1.45, burstCount: 3, burstSpread: 0.22, bulletSpeed: 260 }),
      Object.freeze({ id: 'dorsal_spine', label: 'CATAMARAN COMMAND',   fwd: 122, right: 0,    r: 44, maxHp: 2550, fireRate: 1.85, burstCount: 5, burstSpread: 0.20, bulletSpeed: 275 })
    ]),
    wake: Object.freeze({ spawnIntervalSec: 0.18, maxCells: 18, cellLifeSec: 2.8, cellRadiusPx: 48, damage: 11, tickCooldownSec: 0.48 }),
    cryoMines: Object.freeze({ baseIntervalSec: 3.4, minIntervalSec: 2.1, maxMines: 7, mineRadiusPx: 23, mineHp: 48, mineLifeSec: 13.0, blastRadiusPx: 235, hullBlastDamage: 620, playerBlastDamage: 15 }),
    blizzardDome: Object.freeze({ baseIntervalSec: 8.6, minIntervalSec: 6.0, chargeDurationSec: 2.1, expandDurationSec: 0.55, maxRadiusPx: 590, damage: 26 }),
    deathSequence: Object.freeze({ durationSec: 10.0, breakupEndSec: 3.8, splashEndSec: 7.2 }),
    wreckLandmark: Object.freeze({ id: 'be2500_wreck', kind: 'be2500_wreck', drawSize: 500, proximityRadius: 270 })
  })
});

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function getEkranoplanConfig(variant = 'lun') {
  return EKRANOPLAN_BOSS_CONFIG[variant] || EKRANOPLAN_BOSS_CONFIG.lun;
}

export function initEkranoplanBossState(bossEnemy, variant = 'lun') {
  const cfg = getEkranoplanConfig(variant);
  bossEnemy.plane = cfg.startPlane;
  bossEnemy.visualPlane = cfg.startPlane;
  bossEnemy.isDualPlaneBoss = true;
  bossEnemy.isMultiPartEkranoplan = true;
  bossEnemy.ekranoplanVariant = cfg.variant;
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
    fireTimer: 0.8 + Math.random() * 0.65,
    burstCount: s.burstCount,
    burstSpread: s.burstSpread,
    bulletSpeed: s.bulletSpeed,
    wx: bossEnemy.x,
    wy: bossEnemy.y
  }));

  const totalSubHp = subsystems.reduce((sum, s) => sum + s.maxHp, 0);
  bossEnemy.hp = totalSubHp;
  bossEnemy.maxHp = totalSubHp;

  bossEnemy.ekSys = {
    variant: cfg.variant,
    phase: 'armored', // 'armored' | 'enraged'
    enraged: false,
    hullProtected: true,
    subsystems,
    planeStayTimer: cfg.planeStaySec * 0.65,
    planeShift: null, // { fromPlane, toPlane, elapsed, duration }
    visualPlane: cfg.startPlane,
    orbitSign: Math.random() < 0.5 ? 1 : -1,
    wakeCells: [],
    wakeTimer: 0,
    wakeDamageCd: 0,
    dragonSweepTimer: 3.2,
    cryoMines: [],
    cryoMineTimer: 2.6,
    blizzardDome: null, // { phase: 'charging'|'expanding', elapsed, duration, curR, maxR, hitApplied }
    blizzardTimer: 4.5,
    ricochetCueCd: 0,
    nextMineId: 1
  };

  syncEkranoplanSubsystemWorldPositions(bossEnemy);
  return bossEnemy.ekSys;
}

export function syncEkranoplanSubsystemWorldPositions(bossEnemy) {
  const sys = bossEnemy && bossEnemy.ekSys;
  if (!sys) return;
  const cfg = getEkranoplanConfig(sys.variant);
  const ang = bossEnemy.angle || 0;
  const fx = Math.cos(ang);
  const fy = Math.sin(ang);
  const rx = -fy;
  const ry = fx;
  const scale = (bossEnemy.drawSize || cfg.drawSize) / cfg.baseRefSize;
  for (let i = 0; i < sys.subsystems.length; i++) {
    const s = sys.subsystems[i];
    s.wx = bossEnemy.x + (fx * s.fwd + rx * s.right) * scale;
    s.wy = bossEnemy.y + (fy * s.fwd + ry * s.right) * scale;
  }
}

export function getAliveEkranoplanSubsystems(bossEnemy) {
  const sys = bossEnemy && bossEnemy.ekSys;
  if (!sys) return [];
  return sys.subsystems.filter((s) => !s.destroyed && s.hp > 0);
}

export function getEkranoplanSubsystemStage(sub) {
  if (!sub || sub.destroyed || sub.hp <= 0) return 'destroyed';
  return (sub.hp / Math.max(1, sub.maxHp)) <= 0.5 ? 'damaged' : 'intact';
}

export function findNearestAliveEkranoplanSubsystem(bossEnemy, x, y, maxDist = Infinity) {
  const alive = getAliveEkranoplanSubsystems(bossEnemy);
  if (!alive.length) return null;
  syncEkranoplanSubsystemWorldPositions(bossEnemy);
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

export function resolveEkranoplanHit(bossEnemy, {
  hitX = null,
  hitY = null,
  hitRadius = 22,
  dmg = 0,
  explicitSubsystem = null
} = {}) {
  const sys = bossEnemy && bossEnemy.ekSys;
  if (!sys || dmg <= 0) {
    return { target: 'hull', subsystem: null, ricochet: false, destroyedNow: false, allSubsystemsDown: false, appliedDmg: dmg };
  }

  const cfg = getEkranoplanConfig(sys.variant);
  syncEkranoplanSubsystemWorldPositions(bossEnemy);
  const alive = getAliveEkranoplanSubsystems(bossEnemy);

  if (!sys.enraged && alive.length > 0) {
    let hitSub = explicitSubsystem && !explicitSubsystem.destroyed ? explicitSubsystem : null;
    if (!hitSub && hitX !== null && hitY !== null) {
      let bestDist = Infinity;
      const scale = (bossEnemy.drawSize || cfg.drawSize) / cfg.baseRefSize;
      for (let i = 0; i < alive.length; i++) {
        const s = alive[i];
        const d = Math.hypot(hitX - s.wx, hitY - s.wy);
        const lim = s.r * scale + hitRadius + 16;
        if (d <= lim && d < bestDist) {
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
    if (destroyedNow) hitSub.destroyed = true;

    const remAlive = getAliveEkranoplanSubsystems(bossEnemy);
    const allSubsystemsDown = remAlive.length === 0;
    if (allSubsystemsDown) {
      sys.enraged = true;
      sys.hullProtected = false;
      sys.phase = 'enraged';
      sys.planeStayTimer = Math.min(sys.planeStayTimer, 2.2);
      bossEnemy.hp = cfg.enragedHullHp;
      bossEnemy.maxHp = cfg.enragedHullHp;
      bossEnemy.speed = cfg.enragedSpeed;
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
 * Shootable Cryo-Ice Mines dropped by Be-2500 Frost Empress on Hard Deck.
 * Detonating one chain-shatters neighboring mines and blasts Be-2500's hull!
 */
export function damageEkranoplanCryoMine(bossEnemy, mine, dmg = 50) {
  const sys = bossEnemy && bossEnemy.ekSys;
  if (!sys || !mine || !sys.cryoMines.length) {
    return { detonated: false, blasts: [], totalHullDmg: 0 };
  }
  mine.hp = Math.max(0, (mine.hp || 0) - dmg);
  mine.hitFlash = 0.2;
  if (mine.hp > 0) return { detonated: false, blasts: [], totalHullDmg: 0 };

  const cfg = EKRANOPLAN_BOSS_CONFIG.be2500.cryoMines;
  const blasts = [];
  const queue = [mine];
  const seen = new Set([mine.id]);
  let totalHullDmg = 0;

  while (queue.length > 0) {
    const cur = queue.shift();
    const distBoss = Math.hypot(cur.x - bossEnemy.x, cur.y - bossEnemy.y);
    const hitsBoss = distBoss <= (cfg.blastRadiusPx + (bossEnemy.r || 168) * 0.72);
    const hullDmg = hitsBoss ? cfg.hullBlastDamage : 0;
    totalHullDmg += hullDmg;
    blasts.push({ id: cur.id, x: cur.x, y: cur.y, radius: cfg.blastRadiusPx, hullDmg });

    for (let i = 0; i < sys.cryoMines.length; i++) {
      const other = sys.cryoMines[i];
      if (!other || seen.has(other.id)) continue;
      if (Math.hypot(other.x - cur.x, other.y - cur.y) <= cfg.blastRadiusPx * 1.05) {
        seen.add(other.id);
        queue.push(other);
      }
    }
  }

  sys.cryoMines = sys.cryoMines.filter((m) => !seen.has(m.id));
  return { detonated: true, blasts, totalHullDmg };
}

/**
 * Steps dual-plane Ekranoplan flight, telegraphed Hard Deck <-> Angels 20 altitude shifts,
 * Phase 1 subsystem barrages, and Phase 2 Zmey Gorynych / Frost Empress specials.
 */
export function stepEkranoplanBossBehavior(bossEnemy, player, dt = 0.016) {
  const sys = bossEnemy && bossEnemy.ekSys;
  if (!sys || !player) {
    return {
      shots: [],
      planeShiftStart: null,
      planeShiftComplete: null,
      wakeHit: false,
      blizzardWarn: false,
      blizzardBlast: false,
      blizzardHitPlayer: false,
      mineHitPlayer: false,
      dragonSweepFired: false
    };
  }

  const cfg = getEkranoplanConfig(sys.variant);
  const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0.016));
  const shots = [];
  let planeShiftStart = null;
  let planeShiftComplete = null;
  let wakeHit = false;
  let blizzardWarn = false;
  let blizzardBlast = false;
  let blizzardHitPlayer = false;
  let mineHitPlayer = false;
  let dragonSweepFired = false;

  if (sys.ricochetCueCd > 0) sys.ricochetCueCd = Math.max(0, sys.ricochetCueCd - safeDt);
  if (sys.wakeDamageCd > 0) sys.wakeDamageCd = Math.max(0, sys.wakeDamageCd - safeDt);

  for (let i = 0; i < sys.subsystems.length; i++) {
    if (sys.subsystems[i].hitFlash > 0) {
      sys.subsystems[i].hitFlash = Math.max(0, sys.subsystems[i].hitFlash - safeDt);
    }
  }

  const hpFrac = bossEnemy.maxHp > 0 ? Math.max(0, Math.min(1, bossEnemy.hp / bossEnemy.maxHp)) : 1;

  // 1. Dual-Plane Altitude Transition State Machine (Hard Deck 0 <-> Angels 20 1)
  if (!sys.planeShift) {
    sys.planeStayTimer -= safeDt;
    if (sys.planeStayTimer <= 0 && !sys.blizzardDome) {
      const fromPlane = bossEnemy.plane === 0 ? 0 : 1;
      const toPlane = fromPlane === 0 ? 1 : 0;
      sys.planeShift = {
        fromPlane,
        toPlane,
        elapsed: 0,
        duration: cfg.planeShiftLeadSec
      };
      planeShiftStart = { fromPlane, toPlane };
    }
  } else {
    sys.planeShift.elapsed += safeDt;
    const u = Math.max(0, Math.min(1, sys.planeShift.elapsed / Math.max(0.1, sys.planeShift.duration)));
    sys.visualPlane = sys.planeShift.fromPlane + (sys.planeShift.toPlane - sys.planeShift.fromPlane) * u;
    bossEnemy.visualPlane = sys.visualPlane;
    if (sys.planeShift.elapsed >= sys.planeShift.duration) {
      const done = { fromPlane: sys.planeShift.fromPlane, toPlane: sys.planeShift.toPlane };
      bossEnemy.plane = done.toPlane;
      bossEnemy.visualPlane = done.toPlane;
      sys.visualPlane = done.toPlane;
      sys.planeShift = null;
      sys.planeStayTimer = sys.enraged ? cfg.enragedPlaneStaySec : cfg.planeStaySec;
      sys.orbitSign = -sys.orbitSign;
      planeShiftComplete = done;
    }
  }

  // 2. Sweeping WIG / High-Altitude Flight Path (Ground-effect boosts speed on Hard Deck!)
  const dxP = player.x - bossEnemy.x;
  const dyP = player.y - bossEnemy.y;
  const distP = Math.hypot(dxP, dyP) || 1;
  const angToPlayer = Math.atan2(dyP, dxP);

  let desiredAng = angToPlayer;
  if (distP < 310) {
    desiredAng = angToPlayer + sys.orbitSign * 1.45;
  } else if (distP > 640) {
    desiredAng = angToPlayer + sys.orbitSign * 0.25;
  } else {
    desiredAng = angToPlayer + sys.orbitSign * 0.92;
  }

  const turnRate = sys.enraged ? cfg.enragedTurnRate : cfg.cruiseTurnRate;
  const diff = normalizeAngle(desiredAng - (bossEnemy.angle || 0));
  bossEnemy.angle = normalizeAngle((bossEnemy.angle || 0) + Math.max(-turnRate * safeDt, Math.min(turnRate * safeDt, diff)));

  const baseSpd = sys.enraged ? cfg.enragedSpeed : cfg.cruiseSpeed;
  const wigMult = bossEnemy.plane === 0 ? cfg.wigSpeedMult : 1.0;
  const effSpd = baseSpd * wigMult;
  bossEnemy.x += Math.cos(bossEnemy.angle) * effSpd * safeDt;
  bossEnemy.y += Math.sin(bossEnemy.angle) * effSpd * safeDt;
  syncEkranoplanSubsystemWorldPositions(bossEnemy);

  // 3. Active-Plane Elemental Wake (Dragon-fire for Zmey, Cryo-frost for Frost Empress, sea-spray on Hard Deck)
  sys.wakeTimer -= safeDt;
  if (sys.wakeTimer <= 0 && (sys.enraged || bossEnemy.plane === 0)) {
    sys.wakeTimer = cfg.wake.spawnIntervalSec;
    const aftDist = (bossEnemy.drawSize || cfg.drawSize) * 0.36;
    sys.wakeCells.push({
      x: bossEnemy.x - Math.cos(bossEnemy.angle) * aftDist,
      y: bossEnemy.y - Math.sin(bossEnemy.angle) * aftDist,
      plane: bossEnemy.plane,
      r: cfg.wake.cellRadiusPx,
      life: cfg.wake.cellLifeSec,
      maxLife: cfg.wake.cellLifeSec,
      damaging: sys.enraged
    });
    if (sys.wakeCells.length > cfg.wake.maxCells) sys.wakeCells.shift();
  }
  for (let i = sys.wakeCells.length - 1; i >= 0; i--) {
    const c = sys.wakeCells[i];
    c.life -= safeDt;
    if (c.life <= 0) {
      sys.wakeCells.splice(i, 1);
      continue;
    }
    if (c.damaging && sys.wakeDamageCd <= 0 && player.plane === c.plane && (player.invuln || 0) <= 0) {
      if (Math.hypot(player.x - c.x, player.y - c.y) <= c.r + (player.r || 14)) {
        wakeHit = true;
        sys.wakeDamageCd = cfg.wake.tickCooldownSec;
      }
    }
  }

  // 4. Phase 1 Subsystem Weapon Salvos (on boss's active plane!)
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
            plane: bossEnemy.plane,
            r: s.id === 'moskit_rack' || s.id === 'dorsal_spine' ? 6.8 : 5.2,
            dmg: s.id === 'moskit_rack' || s.id === 'dorsal_spine' ? 13 : 10,
            color: sys.variant === 'be2500' ? '#7dd3fc' : '#fb923c',
            life: 3.6
          });
        }
      }
    }
  } else if (sys.variant === 'lun') {
    // 5A. ZMEY GORYNYCH Phase 2: Triple-Headed Dragon Flame Sweep across active plane!
    sys.dragonSweepTimer -= safeDt;
    if (sys.dragonSweepTimer <= 0) {
      const ds = cfg.dragonSweep;
      sys.dragonSweepTimer = ds.minIntervalSec + hpFrac * (ds.baseIntervalSec - ds.minIntervalSec);
      dragonSweepFired = true;
      const aim = angToPlayer;
      const beamOffsets = [-0.42, 0, 0.42];
      for (let bi = 0; bi < beamOffsets.length; bi++) {
        const ba = aim + beamOffsets[bi];
        for (let si = 0; si < ds.shotsPerBeam; si++) {
          const spd = ds.speed + si * 28;
          shots.push({
            x: bossEnemy.x + Math.cos(ba) * (75 + si * 14),
            y: bossEnemy.y + Math.sin(ba) * (75 + si * 14),
            vx: Math.cos(ba) * spd,
            vy: Math.sin(ba) * spd,
            plane: bossEnemy.plane,
            r: 7.2,
            dmg: 14,
            color: si % 2 === 0 ? '#fde047' : '#fb7185',
            life: 3.5
          });
        }
      }
    }
  } else {
    // 5B. FROST EMPRESS Phase 2:
    // - On Hard Deck (plane 0): drops shootable Cryo-Ice Mines!
    // - At Angels 20 (plane 1): charges Stratospheric Blizzard Dome (dive to Hard Deck to dodge!)
    if (bossEnemy.plane === 0) {
      sys.cryoMineTimer -= safeDt;
      if (sys.cryoMineTimer <= 0 && sys.cryoMines.length < cfg.cryoMines.maxMines) {
        sys.cryoMineTimer = cfg.cryoMines.minIntervalSec + hpFrac * (cfg.cryoMines.baseIntervalSec - cfg.cryoMines.minIntervalSec);
        const side = Math.random() < 0.5 ? -1 : 1;
        const ma = bossEnemy.angle + side * (Math.PI * 0.55);
        sys.cryoMines.push({
          id: sys.nextMineId++,
          x: bossEnemy.x + Math.cos(ma) * 115,
          y: bossEnemy.y + Math.sin(ma) * 115,
          vx: Math.cos(ma) * 65,
          vy: Math.sin(ma) * 65,
          r: cfg.cryoMines.mineRadiusPx,
          hp: cfg.cryoMines.mineHp,
          maxHp: cfg.cryoMines.mineHp,
          life: cfg.cryoMines.mineLifeSec,
          maxLife: cfg.cryoMines.mineLifeSec,
          hitFlash: 0
        });
      }
    } else if (!sys.planeShift) {
      if (!sys.blizzardDome) {
        sys.blizzardTimer -= safeDt;
        if (sys.blizzardTimer <= 0) {
          sys.blizzardDome = {
            phase: 'charging',
            elapsed: 0,
            duration: cfg.blizzardDome.chargeDurationSec,
            curR: 40,
            maxR: cfg.blizzardDome.maxRadiusPx,
            hitApplied: false
          };
          blizzardWarn = true;
        }
      } else {
        const bd = sys.blizzardDome;
        bd.elapsed += safeDt;
        if (bd.phase === 'charging') {
          if (bd.elapsed >= bd.duration) {
            bd.phase = 'expanding';
            bd.elapsed = 0;
            bd.duration = cfg.blizzardDome.expandDurationSec;
            bd.curR = 50;
            blizzardBlast = true;
          }
        } else {
          const u = Math.max(0, Math.min(1, bd.elapsed / Math.max(0.05, bd.duration)));
          bd.curR = 50 + (bd.maxR - 50) * u;
          if (!bd.hitApplied && player.plane === 1 && (player.invuln || 0) <= 0) {
            const dp = Math.hypot(player.x - bossEnemy.x, player.y - bossEnemy.y);
            if (dp <= bd.curR) {
              bd.hitApplied = true;
              blizzardHitPlayer = true;
            }
          }
          if (bd.elapsed >= bd.duration) {
            sys.blizzardDome = null;
            sys.blizzardTimer = cfg.blizzardDome.minIntervalSec + hpFrac * (cfg.blizzardDome.baseIntervalSec - cfg.blizzardDome.minIntervalSec);
          }
        }
      }
    }
  }

  // 6. Step floating Cryo-Ice Mines (Hard Deck)
  for (let i = sys.cryoMines.length - 1; i >= 0; i--) {
    const m = sys.cryoMines[i];
    m.life -= safeDt;
    if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - safeDt);
    m.x += m.vx * safeDt;
    m.y += m.vy * safeDt;
    m.vx *= Math.max(0, 1 - safeDt * 1.9);
    m.vy *= Math.max(0, 1 - safeDt * 1.9);
    if (m.life <= 0) {
      sys.cryoMines.splice(i, 1);
      continue;
    }
    if (player.plane === 0 && (player.invuln || 0) <= 0) {
      if (Math.hypot(player.x - m.x, player.y - m.y) <= m.r + (player.r || 14) + 6) {
        mineHitPlayer = true;
        sys.cryoMines.splice(i, 1);
      }
    }
  }

  return {
    shots,
    planeShiftStart,
    planeShiftComplete,
    wakeHit,
    blizzardWarn,
    blizzardBlast,
    blizzardHitPlayer,
    mineHitPlayer,
    dragonSweepFired
  };
}

export function computeEkranoplanDeathPose(seq) {
  const cfg = getEkranoplanConfig(seq.variant || 'lun').deathSequence;
  const elapsed = Math.max(0, seq.elapsed || 0);
  const startX = seq.startX || 0;
  const startY = seq.startY || 0;
  const startAngle = seq.startAngle || 0;

  if (elapsed < cfg.breakupEndSec) {
    const u = elapsed / cfg.breakupEndSec;
    return {
      phase: 'breakup',
      x: startX + Math.sin(elapsed * 20) * (5 + u * 7),
      y: startY + Math.cos(elapsed * 16) * (4 + u * 6),
      angle: startAngle + Math.sin(elapsed * 8) * 0.14 * u,
      scale: 1.0 - u * 0.06,
      hullAlpha: 1.0,
      wreckAlpha: 0,
      splashRadius: 120 + u * 90,
      wreckX: startX + 12,
      wreckY: startY + 26
    };
  }
  if (elapsed < cfg.splashEndSec) {
    const u = (elapsed - cfg.breakupEndSec) / Math.max(0.1, cfg.splashEndSec - cfg.breakupEndSec);
    return {
      phase: 'splash',
      x: startX + u * 12,
      y: startY + u * 26,
      angle: startAngle + u * 0.28,
      scale: 0.94 - u * 0.16,
      hullAlpha: Math.max(0, 1.0 - u * 1.15),
      wreckAlpha: Math.min(1, u * 1.15),
      splashRadius: 210 + u * 155,
      wreckX: startX + 12,
      wreckY: startY + 26
    };
  }
  const u = Math.min(1, (elapsed - cfg.splashEndSec) / Math.max(0.1, cfg.durationSec - cfg.splashEndSec));
  return {
    phase: 'wreck_reveal',
    x: startX + 12,
    y: startY + 26,
    angle: startAngle + 0.28,
    scale: 0.78,
    hullAlpha: 0,
    wreckAlpha: 1.0,
    splashRadius: 365 * (1 - u * 0.35),
    wreckX: startX + 12,
    wreckY: startY + 26
  };
}
