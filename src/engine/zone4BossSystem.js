// ============================================================
// ZONE 4 FINALE BOSS SYSTEM (LEVEL 1 CLIMAX)
// ============================================================
// Powers BOTH Level 1 Zone 4 colossal finale titans:
// 1) Yakovlev VVP-6 "HELICARRIER" (740px, Angels 20) -> RODINA-MAT
//    - 6 animated side rotors, 4 destructible Phase 1 subsystems (Fwd/Aft SA-2
//      Guideline Batteries + Port/Starboard Rotor Outrigger Banks), and deck-launched
//      Yak-38 Forger VTOL escorts!
//    - Phase 2 (RODINA-MAT • THE MOTHERLAND CALLS!): Blazing rotor downwash vortex
//      pulses and sweeping golden-crimson Motherland Saber beam arcs!
// 2) Bartini A-57 "NEPTUN-57" (820px, Hard Deck) -> SPUTNIK STAR EMPRESS
//    - Colossal blended-delta flying-boat nuclear bomber with 4 destructible
//      Phase 1 subsystems (Dorsal Tsybin Dock, Port/Stbd NK-10B Banks, Nose Cone).
//    - Phase 2 (SPUTNIK STAR EMPRESS • 1957 ORBITAL OVERDRIVE!): Launches the
//      piggyback Mach-3 Tsybin RSR parasite jet off her spine, blasts downward
//      VTOL ocean steam shock-rings, and fires wide forward supersonic Mach Cones!

export const ZONE4_BOSS_CONFIG = Object.freeze({
  vvp6: Object.freeze({
    variant: 'vvp6',
    plane: 1,
    drawSize: 740,
    hullRadius: 186,
    baseRefSize: 740,
    cruiseSpeed: 42,
    enragedSpeed: 64,
    cruiseTurnRate: 0.44,
    enragedTurnRate: 0.72,
    enragedHullHp: 10800,
    enrageTransformDurationSec: 1.35,
    enrageBannerText: '⚔ RODINA-MAT AWAKENS! THE MOTHERLAND CALLS! ⚔',
    enrageCallout: 'RODINA-MAT!',
    hudEnragedLabel: '⚔ RODINA-MAT • THE MOTHERLAND CALLS!',
    rotorHubs: Object.freeze([
      Object.freeze({ fwd: 194, right: -184 }),
      Object.freeze({ fwd: 194, right: 184 }),
      Object.freeze({ fwd: 4,   right: -184 }),
      Object.freeze({ fwd: 4,   right: 184 }),
      Object.freeze({ fwd: -188, right: -184 }),
      Object.freeze({ fwd: -188, right: 184 })
    ]),
    subsystems: Object.freeze([
      Object.freeze({ id: 'fwd_sam',    label: 'FWD SA-2 BATTERY',   fwd: 132, right: 0,    r: 44, maxHp: 2800, fireRate: 1.50, burstCount: 4, burstSpread: 0.24, bulletSpeed: 260 }),
      Object.freeze({ id: 'aft_sam',    label: 'AFT SA-2 BATTERY',   fwd: -44, right: 0,    r: 44, maxHp: 2800, fireRate: 1.65, burstCount: 3, burstSpread: 0.26, bulletSpeed: 270 }),
      Object.freeze({ id: 'port_rotor', label: 'PORT ROTOR PYLONS',  fwd: 12,  right: -176, r: 48, maxHp: 2650, fireRate: 1.40, burstCount: 3, burstSpread: 0.22, bulletSpeed: 250 }),
      Object.freeze({ id: 'stbd_rotor', label: 'STBD ROTOR PYLONS',  fwd: 12,  right: 176,  r: 48, maxHp: 2650, fireRate: 1.40, burstCount: 3, burstSpread: 0.22, bulletSpeed: 250 })
    ]),
    yak38Launch: Object.freeze({ intervalSec: 7.4, maxAlive: 4, hp: 165, speed: 168, score: 340, xp: 24 }),
    rotorVortex: Object.freeze({ baseIntervalSec: 7.8, minIntervalSec: 5.4, chargeSec: 1.45, blastRadiusPx: 470, pushSpeed: 280, damage: 18 }),
    saberSweep: Object.freeze({ baseIntervalSec: 6.4, minIntervalSec: 4.3, chargeSec: 1.30, sweepSec: 1.15, rangePx: 620, arcHalfRad: 0.88, damage: 24 }),
    deathSequence: Object.freeze({ durationSec: 10.5, breakupEndSec: 4.0, splashEndSec: 7.4 }),
    wreckLandmark: Object.freeze({ id: 'vvp6_wreck', kind: 'vvp6_wreck', drawSize: 540, proximityRadius: 290 })
  }),
  a57: Object.freeze({
    variant: 'a57',
    plane: 0,
    drawSize: 820,
    hullRadius: 210,
    baseRefSize: 820,
    cruiseSpeed: 54,
    enragedSpeed: 82,
    cruiseTurnRate: 0.42,
    enragedTurnRate: 0.68,
    enragedHullHp: 12400,
    enrageTransformDurationSec: 1.35,
    enrageBannerText: '★ SPUTNIK STAR EMPRESS! 1957 ORBITAL OVERDRIVE! ★',
    enrageCallout: 'SPUTNIK EMPRESS!',
    hudEnragedLabel: '★ SPUTNIK STAR EMPRESS • ORBITAL OVERDRIVE!',
    subsystems: Object.freeze([
      Object.freeze({ id: 'tsybin_dock', label: 'TSYBIN RSR DOCK',     fwd: 36,   right: 0,    r: 46, maxHp: 3100, fireRate: 1.55, burstCount: 4, burstSpread: 0.18, bulletSpeed: 295 }),
      Object.freeze({ id: 'port_nk10',   label: 'PORT NK-10B BANK',    fwd: -156, right: -102, r: 46, maxHp: 2950, fireRate: 1.45, burstCount: 3, burstSpread: 0.24, bulletSpeed: 265 }),
      Object.freeze({ id: 'stbd_nk10',   label: 'STBD NK-10B BANK',    fwd: -156, right: 102,  r: 46, maxHp: 2950, fireRate: 1.45, burstCount: 3, burstSpread: 0.24, bulletSpeed: 265 }),
      Object.freeze({ id: 'nose_spine',  label: 'NOSE SONIC SPINE',    fwd: 256,  right: 0,    r: 44, maxHp: 2900, fireRate: 1.35, burstCount: 5, burstSpread: 0.20, bulletSpeed: 280 })
    ]),
    wake: Object.freeze({ spawnIntervalSec: 0.16, maxCells: 18, cellLifeSec: 2.7, cellRadiusPx: 54, damage: 12, tickCooldownSec: 0.48 }),
    tsybinParasite: Object.freeze({ respawnSec: 15.0, maxAlive: 1, hp: 520, speed: 245, score: 650, xp: 45 }),
    vtolShockRing: Object.freeze({ baseIntervalSec: 7.4, minIntervalSec: 5.0, chargeSec: 1.55, expandSec: 0.55, maxRadiusPx: 560, damage: 22 }),
    sonicCone: Object.freeze({ baseIntervalSec: 6.2, minIntervalSec: 4.2, chargeSec: 1.40, fireSec: 0.70, rangePx: 680, halfAngleRad: 0.44, damage: 26 }),
    deathSequence: Object.freeze({ durationSec: 11.0, breakupEndSec: 4.2, splashEndSec: 7.8 }),
    wreckLandmark: Object.freeze({ id: 'a57_wreck', kind: 'a57_wreck', drawSize: 600, proximityRadius: 310 })
  })
});

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function getZone4BossConfig(variant = 'vvp6') {
  return ZONE4_BOSS_CONFIG[variant] || ZONE4_BOSS_CONFIG.vvp6;
}

export function initZone4BossState(bossEnemy, variant = 'vvp6') {
  const cfg = getZone4BossConfig(variant);
  bossEnemy.plane = cfg.plane;
  bossEnemy.visualPlane = cfg.plane;
  bossEnemy.isMultiPartZone4 = true;
  bossEnemy.zone4Variant = cfg.variant;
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
    fireTimer: 0.85 + Math.random() * 0.65,
    burstCount: s.burstCount,
    burstSpread: s.burstSpread,
    bulletSpeed: s.bulletSpeed,
    wx: bossEnemy.x,
    wy: bossEnemy.y
  }));

  const totalSubHp = subsystems.reduce((sum, s) => sum + s.maxHp, 0);
  bossEnemy.hp = totalSubHp;
  bossEnemy.maxHp = totalSubHp;

  bossEnemy.z4Sys = {
    variant: cfg.variant,
    phase: 'armored', // 'armored' | 'enraged'
    enraged: false,
    hullProtected: true,
    subsystems,
    orbitSign: Math.random() < 0.5 ? 1 : -1,
    rotorSpin: 0,
    yak38Timer: 3.4,
    rotorVortex: null, // { phase: 'charging'|'pulse', elapsed, duration, curR, maxR, hitApplied }
    rotorVortexTimer: 4.8,
    saberSweep: null, // { phase: 'charging'|'sweeping', elapsed, duration, baseAngle, curAngle, hitApplied }
    saberSweepTimer: 3.2,
    wakeCells: [],
    wakeTimer: 0,
    wakeDamageCd: 0,
    tsybinLaunchedOnce: false,
    tsybinTimer: 0.4,
    vtolShockRing: null, // { phase: 'charging'|'expanding', elapsed, duration, curR, maxR, hitApplied }
    vtolShockTimer: 4.2,
    sonicCone: null, // { phase: 'charging'|'firing', elapsed, duration, aimAngle, hitApplied }
    sonicConeTimer: 2.8,
    ricochetCueCd: 0
  };

  syncZone4SubsystemWorldPositions(bossEnemy);
  return bossEnemy.z4Sys;
}

export function syncZone4SubsystemWorldPositions(bossEnemy) {
  const sys = bossEnemy && bossEnemy.z4Sys;
  if (!sys) return;
  const cfg = getZone4BossConfig(sys.variant);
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

export function getAliveZone4Subsystems(bossEnemy) {
  const sys = bossEnemy && bossEnemy.z4Sys;
  if (!sys) return [];
  return sys.subsystems.filter((s) => !s.destroyed && s.hp > 0);
}

export function getZone4SubsystemStage(sub) {
  if (!sub || sub.destroyed || sub.hp <= 0) return 'destroyed';
  return (sub.hp / Math.max(1, sub.maxHp)) <= 0.5 ? 'damaged' : 'intact';
}

export function findNearestAliveZone4Subsystem(bossEnemy, x, y, maxDist = Infinity) {
  const alive = getAliveZone4Subsystems(bossEnemy);
  if (!alive.length) return null;
  syncZone4SubsystemWorldPositions(bossEnemy);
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

export function resolveZone4Hit(bossEnemy, {
  hitX = null,
  hitY = null,
  hitRadius = 24,
  dmg = 0,
  explicitSubsystem = null
} = {}) {
  const sys = bossEnemy && bossEnemy.z4Sys;
  if (!sys || dmg <= 0) {
    return { target: 'hull', subsystem: null, ricochet: false, destroyedNow: false, allSubsystemsDown: false, appliedDmg: dmg };
  }

  const cfg = getZone4BossConfig(sys.variant);
  syncZone4SubsystemWorldPositions(bossEnemy);
  const alive = getAliveZone4Subsystems(bossEnemy);

  if (!sys.enraged && alive.length > 0) {
    let hitSub = explicitSubsystem && !explicitSubsystem.destroyed ? explicitSubsystem : null;
    if (!hitSub && hitX !== null && hitY !== null) {
      let bestDist = Infinity;
      const scale = (bossEnemy.drawSize || cfg.drawSize) / cfg.baseRefSize;
      for (let i = 0; i < alive.length; i++) {
        const s = alive[i];
        const d = Math.hypot(hitX - s.wx, hitY - s.wy);
        const lim = s.r * scale + hitRadius + 18;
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

    const remAlive = getAliveZone4Subsystems(bossEnemy);
    const allSubsystemsDown = remAlive.length === 0;
    if (allSubsystemsDown) {
      sys.enraged = true;
      sys.hullProtected = false;
      sys.phase = 'enraged';
      bossEnemy.hp = cfg.enragedHullHp;
      bossEnemy.maxHp = cfg.enragedHullHp;
      bossEnemy.speed = cfg.enragedSpeed;
      if (sys.variant === 'a57') {
        sys.tsybinTimer = 0.25;
      }
    } else {
      bossEnemy.hp = remAlive.reduce((sum, s) => sum + s.hp, 0);
    }

    return { target: 'subsystem', subsystem: hitSub, ricochet: false, destroyedNow, allSubsystemsDown, appliedDmg: applied };
  }

  const prevHp = bossEnemy.hp;
  bossEnemy.hp = Math.max(0, bossEnemy.hp - dmg);
  bossEnemy.hitFlash = 0.14;
  return { target: 'hull', subsystem: null, ricochet: false, destroyedNow: false, allSubsystemsDown: false, appliedDmg: prevHp - bossEnemy.hp };
}

export function stepZone4BossBehavior(bossEnemy, {
  dt = 0.016,
  player = null,
  enemies = [],
  enemyBullets = [],
  onSpawnYak38 = null,
  onSpawnTsybin = null,
  onSaberSweep = null,
  onRotorVortex = null,
  onVtolShockRing = null,
  onSonicCone = null,
  onPlayerHazardHit = null
} = {}) {
  const sys = bossEnemy && bossEnemy.z4Sys;
  if (!sys || !player) return;

  const cfg = getZone4BossConfig(sys.variant);
  const clampedDt = Math.max(0, Math.min(0.1, dt));
  const hpFrac = sys.enraged ? Math.max(0, Math.min(1, bossEnemy.hp / Math.max(1, bossEnemy.maxHp))) : 1;

  if (sys.ricochetCueCd > 0) sys.ricochetCueCd = Math.max(0, sys.ricochetCueCd - clampedDt);
  if (sys.wakeDamageCd > 0) sys.wakeDamageCd = Math.max(0, sys.wakeDamageCd - clampedDt);
  if (sys.variant === 'vvp6') {
    sys.rotorSpin += clampedDt * (sys.enraged ? 18.5 : 11.5);
  }

  // 1. Wide majestic orbital patrol so these 740-820px titans stay framed around the player
  const dx = player.x - bossEnemy.x;
  const dy = player.y - bossEnemy.y;
  const dist = Math.hypot(dx, dy) || 1;
  const toPlayer = Math.atan2(dy, dx);
  const desiredDist = sys.variant === 'a57' ? (sys.enraged ? 340 : 410) : (sys.enraged ? 320 : 390);
  const radialPush = Math.max(-0.52, Math.min(0.75, (dist - desiredDist) / 280));
  const desiredAngle = toPlayer + sys.orbitSign * (Math.PI * 0.5 - radialPush);
  const turnRate = sys.enraged ? cfg.enragedTurnRate : cfg.cruiseTurnRate;
  const angleErr = normalizeAngle(desiredAngle - (bossEnemy.angle || 0));
  bossEnemy.angle = (bossEnemy.angle || 0) + Math.max(-turnRate * clampedDt, Math.min(turnRate * clampedDt, angleErr));

  const moveSpd = sys.enraged ? (cfg.enragedSpeed * (1 + (1 - hpFrac) * 0.22)) : cfg.cruiseSpeed;
  bossEnemy.vx = Math.cos(bossEnemy.angle) * moveSpd;
  bossEnemy.vy = Math.sin(bossEnemy.angle) * moveSpd;
  bossEnemy.x += bossEnemy.vx * clampedDt;
  bossEnemy.y += bossEnemy.vy * clampedDt;

  syncZone4SubsystemWorldPositions(bossEnemy);

  // 2. Phase 1 Subsystem Fire
  const samePlane = player.plane === bossEnemy.plane;
  for (let i = 0; i < sys.subsystems.length; i++) {
    const s = sys.subsystems[i];
    if (s.hitFlash > 0) s.hitFlash = Math.max(0, s.hitFlash - clampedDt);
    if (s.destroyed || s.hp <= 0 || sys.enraged) continue;
    s.fireTimer -= clampedDt;
    if (s.fireTimer <= 0 && samePlane) {
      s.fireTimer = s.fireRate + Math.random() * 0.35;
      const aim = Math.atan2(player.y - s.wy, player.x - s.wx);
      const count = s.burstCount || 3;
      const spread = s.burstSpread || 0.22;
      const col = sys.variant === 'a57' ? '#7dd3fc' : '#fb923c';
      for (let k = 0; k < count; k++) {
        const off = (k - (count - 1) * 0.5) * spread;
        enemyBullets.push({
          x: s.wx,
          y: s.wy,
          vx: Math.cos(aim + off) * s.bulletSpeed,
          vy: Math.sin(aim + off) * s.bulletSpeed,
          plane: bossEnemy.plane,
          r: 5.8,
          dmg: 11,
          color: col,
          life: 4.5,
          isBossShot: true
        });
      }
    }
  }

  // 3. Yakovlev VVP-6 ("Helicarrier" -> RODINA-MAT) Specials
  if (sys.variant === 'vvp6') {
    // Phase 1 Yak-38 Forger VTOL Escort launches from aft deck
    if (!sys.enraged && samePlane) {
      sys.yak38Timer -= clampedDt;
      if (sys.yak38Timer <= 0) {
        sys.yak38Timer = cfg.yak38Launch.intervalSec;
        const aliveYaks = enemies.filter((e) => e && e.isVvp6Yak38 && e.hp > 0).length;
        if (aliveYaks < cfg.yak38Launch.maxAlive && typeof onSpawnYak38 === 'function') {
          const deckX = bossEnemy.x - Math.cos(bossEnemy.angle) * 210;
          const deckY = bossEnemy.y - Math.sin(bossEnemy.angle) * 210;
          const spawnN = Math.min(2, cfg.yak38Launch.maxAlive - aliveYaks);
          for (let j = 0; j < spawnN; j++) {
            const side = (j === 0 ? -1 : 1) * 34;
            onSpawnYak38({
              x: deckX - Math.sin(bossEnemy.angle) * side,
              y: deckY + Math.cos(bossEnemy.angle) * side,
              angle: bossEnemy.angle + (j === 0 ? -0.35 : 0.35),
              cfg: cfg.yak38Launch
            });
          }
        }
      }
    }

    // Phase 2 RODINA-MAT Specials
    if (sys.enraged) {
      // 3a. Motherland Saber Sweep Arc!
      if (sys.saberSweep) {
        const sw = sys.saberSweep;
        sw.elapsed += clampedDt;
        if (sw.phase === 'charging') {
          if (sw.elapsed >= sw.duration) {
            sw.phase = 'sweeping';
            sw.elapsed = 0;
            sw.duration = cfg.saberSweep.sweepSec;
            if (typeof onSaberSweep === 'function') onSaberSweep('fire', sw);
          }
        } else {
          const u = Math.max(0, Math.min(1, sw.elapsed / Math.max(0.05, sw.duration)));
          sw.curAngle = sw.baseAngle - cfg.saberSweep.arcHalfRad + u * (cfg.saberSweep.arcHalfRad * 2);
          // Emit blazing crescent energy darts along the sweeping saber beam
          if (Math.random() < clampedDt * 22) {
            enemyBullets.push({
              x: bossEnemy.x + Math.cos(sw.curAngle) * 145,
              y: bossEnemy.y + Math.sin(sw.curAngle) * 145,
              vx: Math.cos(sw.curAngle) * 330,
              vy: Math.sin(sw.curAngle) * 330,
              plane: 1,
              r: 6.4,
              dmg: 13,
              color: '#fde047',
              life: 3.4,
              isBossShot: true
            });
          }
          // Direct beam intersection check on Angels 20
          if (!sw.hitApplied && player.plane === 1) {
            const pd = Math.hypot(player.x - bossEnemy.x, player.y - bossEnemy.y);
            if (pd <= cfg.saberSweep.rangePx) {
              const pa = Math.atan2(player.y - bossEnemy.y, player.x - bossEnemy.x);
              if (Math.abs(normalizeAngle(pa - sw.curAngle)) <= 0.16) {
                sw.hitApplied = true;
                if (typeof onPlayerHazardHit === 'function') {
                  onPlayerHazardHit({ type: 'saber_sweep', damage: cfg.saberSweep.damage, x: player.x, y: player.y });
                }
              }
            }
          }
          if (sw.elapsed >= sw.duration) {
            sys.saberSweep = null;
          }
        }
      } else if (samePlane) {
        sys.saberSweepTimer -= clampedDt;
        if (sys.saberSweepTimer <= 0) {
          sys.saberSweepTimer = Math.max(cfg.saberSweep.minIntervalSec, cfg.saberSweep.baseIntervalSec - (1 - hpFrac) * 1.8);
          sys.saberSweep = {
            phase: 'charging',
            elapsed: 0,
            duration: cfg.saberSweep.chargeSec,
            baseAngle: toPlayer,
            curAngle: toPlayer - cfg.saberSweep.arcHalfRad,
            hitApplied: false
          };
          if (typeof onSaberSweep === 'function') onSaberSweep('charge', sys.saberSweep);
        }
      }

      // 3b. Rotor Downwash Vortex Blast!
      if (sys.rotorVortex) {
        const rv = sys.rotorVortex;
        rv.elapsed += clampedDt;
        if (rv.phase === 'charging') {
          rv.curR = rv.maxR * Math.min(1, rv.elapsed / Math.max(0.05, rv.duration));
          if (rv.elapsed >= rv.duration) {
            rv.phase = 'pulse';
            rv.elapsed = 0;
            rv.duration = 0.55;
            if (typeof onRotorVortex === 'function') onRotorVortex('blast', rv);
            // Burst 14 fiery rotor embers
            for (let k = 0; k < 14; k++) {
              const a = (k / 14) * Math.PI * 2 + bossEnemy.angle;
              enemyBullets.push({
                x: bossEnemy.x + Math.cos(a) * 110,
                y: bossEnemy.y + Math.sin(a) * 110,
                vx: Math.cos(a) * 255,
                vy: Math.sin(a) * 255,
                plane: 1,
                r: 6.2,
                dmg: 12,
                color: '#fb923c',
                life: 3.6,
                isBossShot: true
              });
            }
            if (!rv.hitApplied && player.plane === 1) {
              const pd = Math.hypot(player.x - bossEnemy.x, player.y - bossEnemy.y);
              if (pd <= rv.maxR) {
                rv.hitApplied = true;
                if (typeof onPlayerHazardHit === 'function') {
                  onPlayerHazardHit({ type: 'rotor_vortex', damage: cfg.rotorVortex.damage, x: player.x, y: player.y });
                }
              }
            }
          }
        } else if (rv.elapsed >= rv.duration) {
          sys.rotorVortex = null;
        }
      } else if (samePlane) {
        sys.rotorVortexTimer -= clampedDt;
        if (sys.rotorVortexTimer <= 0) {
          sys.rotorVortexTimer = Math.max(cfg.rotorVortex.minIntervalSec, cfg.rotorVortex.baseIntervalSec - (1 - hpFrac) * 2.0);
          sys.rotorVortex = {
            phase: 'charging',
            elapsed: 0,
            duration: cfg.rotorVortex.chargeSec,
            curR: 40,
            maxR: cfg.rotorVortex.blastRadiusPx,
            hitApplied: false
          };
          if (typeof onRotorVortex === 'function') onRotorVortex('charge', sys.rotorVortex);
        }
      }
    }
  }

  // 4. Bartini A-57 ("Neptun-57" -> SPUTNIK STAR EMPRESS) Specials
  if (sys.variant === 'a57') {
    // Ocean hydro-ski wake trail on Hard Deck
    sys.wakeTimer -= clampedDt;
    if (sys.wakeTimer <= 0) {
      sys.wakeTimer = cfg.wake.spawnIntervalSec;
      const tailX = bossEnemy.x - Math.cos(bossEnemy.angle) * 230;
      const tailY = bossEnemy.y - Math.sin(bossEnemy.angle) * 230;
      sys.wakeCells.push({
        x: tailX,
        y: tailY,
        r: cfg.wake.cellRadiusPx,
        life: cfg.wake.cellLifeSec,
        maxLife: cfg.wake.cellLifeSec
      });
      if (sys.wakeCells.length > cfg.wake.maxCells) sys.wakeCells.shift();
    }
    for (let i = sys.wakeCells.length - 1; i >= 0; i--) {
      const c = sys.wakeCells[i];
      c.life -= clampedDt;
      if (c.life <= 0) {
        sys.wakeCells.splice(i, 1);
        continue;
      }
      if (sys.enraged && player.plane === 0 && sys.wakeDamageCd <= 0) {
        if (Math.hypot(player.x - c.x, player.y - c.y) <= c.r + 14) {
          sys.wakeDamageCd = cfg.wake.tickCooldownSec;
          if (typeof onPlayerHazardHit === 'function') {
            onPlayerHazardHit({ type: 'orbital_wake', damage: cfg.wake.damage, x: c.x, y: c.y });
          }
        }
      }
    }

    // Phase 2 SPUTNIK STAR EMPRESS Specials
    if (sys.enraged) {
      // 4a. Detached Mach-3 Tsybin RSR Parasite Jet!
      const aliveTsybin = enemies.filter((e) => e && e.isA57Tsybin && e.hp > 0).length;
      if (aliveTsybin < cfg.tsybinParasite.maxAlive) {
        sys.tsybinTimer -= clampedDt;
        if (sys.tsybinTimer <= 0) {
          sys.tsybinLaunchedOnce = true;
          sys.tsybinTimer = cfg.tsybinParasite.respawnSec;
          if (typeof onSpawnTsybin === 'function') {
            onSpawnTsybin({
              x: bossEnemy.x + Math.cos(bossEnemy.angle) * 40,
              y: bossEnemy.y + Math.sin(bossEnemy.angle) * 40,
              angle: bossEnemy.angle,
              cfg: cfg.tsybinParasite
            });
          }
        }
      }

      // 4b. Supersonic Nose Mach Cone / Orbital Starburst!
      if (sys.sonicCone) {
        const sc = sys.sonicCone;
        sc.elapsed += clampedDt;
        if (sc.phase === 'charging') {
          // Track player gently during first 65% of charge, then lock aim so dodging to the flank feels fair!
          if (sc.elapsed < sc.duration * 0.65) {
            const err = normalizeAngle(toPlayer - sc.aimAngle);
            sc.aimAngle += Math.max(-1.1 * clampedDt, Math.min(1.1 * clampedDt, err));
          }
          if (sc.elapsed >= sc.duration) {
            sc.phase = 'firing';
            sc.elapsed = 0;
            sc.duration = cfg.sonicCone.fireSec;
            if (typeof onSonicCone === 'function') onSonicCone('fire', sc);
            // Unleash dense 9-star orbital Mach volley inside the cone
            for (let k = -4; k <= 4; k++) {
              const a = sc.aimAngle + (k / 4) * cfg.sonicCone.halfAngleRad;
              for (let r = 0; r < 2; r++) {
                const spd = 295 + r * 85;
                enemyBullets.push({
                  x: bossEnemy.x + Math.cos(a) * 185,
                  y: bossEnemy.y + Math.sin(a) * 185,
                  vx: Math.cos(a) * spd,
                  vy: Math.sin(a) * spd,
                  plane: 0,
                  r: 6.4,
                  dmg: 14,
                  color: r === 0 ? '#fef08a' : '#38bdf8',
                  life: 3.4,
                  isBossShot: true
                });
              }
            }
            if (!sc.hitApplied && player.plane === 0) {
              const pd = Math.hypot(player.x - bossEnemy.x, player.y - bossEnemy.y);
              const pa = Math.atan2(player.y - bossEnemy.y, player.x - bossEnemy.x);
              if (pd <= cfg.sonicCone.rangePx && Math.abs(normalizeAngle(pa - sc.aimAngle)) <= cfg.sonicCone.halfAngleRad) {
                sc.hitApplied = true;
                if (typeof onPlayerHazardHit === 'function') {
                  onPlayerHazardHit({ type: 'sonic_cone', damage: cfg.sonicCone.damage, x: player.x, y: player.y });
                }
              }
            }
          }
        } else if (sc.elapsed >= sc.duration) {
          sys.sonicCone = null;
        }
      } else if (samePlane) {
        sys.sonicConeTimer -= clampedDt;
        if (sys.sonicConeTimer <= 0) {
          sys.sonicConeTimer = Math.max(cfg.sonicCone.minIntervalSec, cfg.sonicCone.baseIntervalSec - (1 - hpFrac) * 1.6);
          sys.sonicCone = {
            phase: 'charging',
            elapsed: 0,
            duration: cfg.sonicCone.chargeSec,
            aimAngle: toPlayer,
            hitApplied: false
          };
          if (typeof onSonicCone === 'function') onSonicCone('charge', sys.sonicCone);
        }
      }

      // 4c. Downward VTOL Lift-Jet Steam Shock-Ring!
      if (sys.vtolShockRing) {
        const vr = sys.vtolShockRing;
        vr.elapsed += clampedDt;
        if (vr.phase === 'charging') {
          if (vr.elapsed >= vr.duration) {
            vr.phase = 'expanding';
            vr.elapsed = 0;
            vr.duration = cfg.vtolShockRing.expandSec;
            if (typeof onVtolShockRing === 'function') onVtolShockRing('blast', vr);
          }
        } else {
          const u = Math.max(0, Math.min(1, vr.elapsed / Math.max(0.05, vr.duration)));
          vr.curR = 80 + u * (vr.maxR - 80);
          if (!vr.hitApplied && player.plane === 0) {
            const pd = Math.hypot(player.x - bossEnemy.x, player.y - bossEnemy.y);
            if (Math.abs(pd - vr.curR) <= 44) {
              vr.hitApplied = true;
              if (typeof onPlayerHazardHit === 'function') {
                onPlayerHazardHit({ type: 'vtol_shock_ring', damage: cfg.vtolShockRing.damage, x: player.x, y: player.y });
              }
            }
          }
          if (vr.elapsed >= vr.duration) {
            sys.vtolShockRing = null;
          }
        }
      } else if (samePlane) {
        sys.vtolShockTimer -= clampedDt;
        if (sys.vtolShockTimer <= 0) {
          sys.vtolShockTimer = Math.max(cfg.vtolShockRing.minIntervalSec, cfg.vtolShockRing.baseIntervalSec - (1 - hpFrac) * 2.0);
          sys.vtolShockRing = {
            phase: 'charging',
            elapsed: 0,
            duration: cfg.vtolShockRing.chargeSec,
            curR: 80,
            maxR: cfg.vtolShockRing.maxRadiusPx,
            hitApplied: false
          };
          if (typeof onVtolShockRing === 'function') onVtolShockRing('charge', sys.vtolShockRing);
        }
      }
    }
  }
}

export function computeZone4DeathPose(seq) {
  const cfg = getZone4BossConfig(seq && seq.variant ? seq.variant : 'vvp6');
  const ds = cfg.deathSequence;
  const t = Math.max(0, Math.min(ds.durationSec, seq ? seq.elapsed : 0));
  const sx = seq ? seq.startX : 0;
  const sy = seq ? seq.startY : 0;
  const ang = seq ? seq.angle : 0;

  if (t <= ds.breakupEndSec) {
    const u = t / Math.max(0.01, ds.breakupEndSec);
    return {
      phase: 'breakup',
      x: sx + Math.sin(t * 28) * 9 * (1 - u * 0.4),
      y: sy + Math.cos(t * 24) * 7 * (1 - u * 0.4),
      angle: ang + Math.sin(t * 9) * 0.08,
      scale: 1 - u * 0.08,
      hullAlpha: 1,
      wreckAlpha: 0,
      wreckX: sx,
      wreckY: sy,
      splashRadius: 120 + u * 260
    };
  }
  if (t <= ds.splashEndSec) {
    const u = (t - ds.breakupEndSec) / Math.max(0.01, ds.splashEndSec - ds.breakupEndSec);
    return {
      phase: 'splashdown',
      x: sx,
      y: sy + u * 28,
      angle: ang + u * 0.24,
      scale: 0.92 - u * 0.22,
      hullAlpha: Math.max(0, 1 - u * 1.15),
      wreckAlpha: Math.min(1, u * 1.25),
      wreckX: sx,
      wreckY: sy + 18,
      splashRadius: 380 + u * 240
    };
  }
  const u = (t - ds.splashEndSec) / Math.max(0.01, ds.durationSec - ds.splashEndSec);
  return {
    phase: 'wreck_reveal',
    x: sx,
    y: sy + 28,
    angle: ang + 0.24,
    scale: 0.70,
    hullAlpha: 0,
    wreckAlpha: 1,
    wreckX: sx,
    wreckY: sy + 18,
    splashRadius: 620 - u * 130
  };
}
