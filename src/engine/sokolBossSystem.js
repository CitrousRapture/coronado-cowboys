// ============================================================
// PROJECT 1141 "SOKOL" (BABOCHKA-CLASS) HYDROFOIL BOSS SYSTEM
// ============================================================
// Phase 1: Massive hull-borne Soviet 450-ton hydrofoil sub-hunter (Hard Deck)
//          with 4 destructible naval turrets and an armored ricocheting hull.
// Phase 2: "RASPUTIN FOIL-MODE" — Possessed by the spirit of Rasputin! Pops
//          onto its butterfly hydrofoils, tints the sea crimson, and carves
//          unlocked velocity-matched circles around the player while pulsing
//          and launching inward cursed wake-wave arcs that escalate as HP drops.
// Death:   11.2-second theatrical capsizing cutscene synced to the Bear Victory
//          track, leaving a persistent sunken hydrofoil landmark with waving
//          sailors and Rasputin's tattered cloak snagged on the snapped foil.

export const SOKOL_BOSS_CONFIG = Object.freeze({
  drawSize: 356,
  hullRadius: 96,
  cruiseSpeed: 48,
  cruiseTurnRate: 0.36,
  patrolMinDistPx: 460,
  patrolMaxDistPx: 1150,
  enragedHullHp: 2800,
  enrageTransformDurationSec: 1.15,
  // High-speed unlocked foil-orbit parameters (carves tight, on-screen 360° laps around the player!)
  orbitRadiusPx: 320,
  orbitMinClearancePx: 245,
  orbitMaxLeashPx: 395,
  orbitBaseTangentialSpeed: 395,
  orbitMaxTangentialSpeed: 625,
  orbitRadialSpring: 7.5,
  orbitRadialDamp: 4.8,
  orbitAccel: 3800,
  orbitMinMaxSpeed: 840,
  orbitPlayerSpeedHeadroom: 540,
  wave: Object.freeze({
    baseIntervalSec: 1.55,
    minIntervalSec: 0.78,
    baseSpeed: 205,
    maxSpeed: 280,
    baseArcHalfRad: 0.30,
    maxArcHalfRad: 0.42,
    thicknessPx: 22,
    maxLifeSec: 3.1,
    damage: 11,
    pushImpulse: 210
  }),
  // Exact normalized turret pad coordinates measured from sprite_sokol_boss.png (at 356px drawSize)
  turrets: Object.freeze([
    Object.freeze({
      id: 'bow',
      label: 'BOW AK-630',
      fwd: 108,
      right: 0,
      r: 22,
      maxHp: 650,
      fireRate: 1.30,
      burstCount: 3,
      burstSpread: 0.16,
      bulletSpeed: 225,
      arcCenterOffset: 0,
      arcHalfRad: 2.15
    }),
    Object.freeze({
      id: 'port_mid',
      label: 'PORT BATTERY',
      fwd: -64,
      right: -25,
      r: 20,
      maxHp: 580,
      fireRate: 1.62,
      burstCount: 2,
      burstSpread: 0.19,
      bulletSpeed: 210,
      arcCenterOffset: -Math.PI * 0.5,
      arcHalfRad: 1.85
    }),
    Object.freeze({
      id: 'stbd_mid',
      label: 'STBD BATTERY',
      fwd: -64,
      right: 25,
      r: 20,
      maxHp: 580,
      fireRate: 1.62,
      burstCount: 2,
      burstSpread: 0.19,
      bulletSpeed: 210,
      arcCenterOffset: Math.PI * 0.5,
      arcHalfRad: 1.85
    }),
    Object.freeze({
      id: 'stern',
      label: 'STERN CIWS',
      fwd: -110,
      right: 0,
      r: 22,
      maxHp: 650,
      fireRate: 1.28,
      burstCount: 3,
      burstSpread: 0.15,
      bulletSpeed: 230,
      arcCenterOffset: Math.PI,
      arcHalfRad: 2.05
    })
  ]),
  enrageBannerText: '☠ RA-RA-RASPUTIN! FOILS UP! ☠',
  deathSequence: Object.freeze({
    durationSec: 12.35,
    breakupEndSec: 2.6,
    capsizeEndSec: 8.8,
    splashEndSec: 10.3
  }),
  sunkLandmark: Object.freeze({
    drawSize: 255,
    proximityRadius: 160
  })
});

function wrapAngle(a) {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

/**
 * Initializes the multi-part Project 1141 Sokol boss state on a Zone 1 Surface Boss entity.
 */
export function initSokolBossState(bossEnemy) {
  const cfg = SOKOL_BOSS_CONFIG;
  bossEnemy.plane = 0;
  bossEnemy.isSurface = true;
  bossEnemy.isNaval = true;
  bossEnemy.drawSize = cfg.drawSize;
  bossEnemy.r = cfg.hullRadius;
  bossEnemy.speed = cfg.cruiseSpeed;
  bossEnemy.hp = cfg.enragedHullHp;
  bossEnemy.maxHp = cfg.enragedHullHp;
  bossEnemy.isMultiPartSokol = true;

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
    fireTimer: 0.95 + idx * 0.36,
    burstCount: t.burstCount,
    burstSpread: t.burstSpread,
    bulletSpeed: t.bulletSpeed,
    arcCenterOffset: t.arcCenterOffset,
    arcHalfRad: t.arcHalfRad,
    wx: bossEnemy.x,
    wy: bossEnemy.y
  }));

  bossEnemy.sokolSys = {
    phase: 'turrets', // 'turrets' | 'enraged'
    hullProtected: true,
    enraged: false,
    enrageElapsed: 0,
    orbitDir: 1, // +1 CW / -1 CCW
    vx: Math.cos(bossEnemy.angle || 0) * cfg.cruiseSpeed,
    vy: Math.sin(bossEnemy.angle || 0) * cfg.cruiseSpeed,
    prevPlayerX: null,
    prevPlayerY: null,
    patrolDir: 1,
    patrolRetargetTimer: 2.2,
    waveTimer: 1.1,
    wavePulseFlash: 0,
    wakeSampleTimer: 0,
    wakeTrail: [],
    ricochetCueCd: 0,
    turrets
  };

  syncSokolTurretWorldPositions(bossEnemy);
  return bossEnemy.sokolSys;
}

/**
 * Computes world coordinates for all 4 Sokol naval turrets from the ship's position and heading.
 */
export function syncSokolTurretWorldPositions(bossEnemy) {
  const sys = bossEnemy && bossEnemy.sokolSys;
  if (!sys) return [];
  const ang = bossEnemy.angle || 0;
  const fx = Math.cos(ang);
  const fy = Math.sin(ang);
  const rx = -fy;
  const ry = fx;
  const scale = (bossEnemy.drawSize || SOKOL_BOSS_CONFIG.drawSize) / 356;

  for (let i = 0; i < sys.turrets.length; i++) {
    const t = sys.turrets[i];
    t.wx = bossEnemy.x + (fx * t.fwd + rx * t.right) * scale;
    t.wy = bossEnemy.y + (fy * t.fwd + ry * t.right) * scale;
  }
  return sys.turrets;
}

export function getAliveSokolTurrets(bossEnemy) {
  const sys = bossEnemy && bossEnemy.sokolSys;
  if (!sys) return [];
  return sys.turrets.filter((t) => !t.destroyed);
}

export function getSokolTurretDamageStage(turret) {
  if (!turret || turret.destroyed || turret.hp <= 0) return 'destroyed';
  const ratio = turret.hp / Math.max(1, turret.maxHp);
  if (ratio > 0.66) return 'intact';
  if (ratio > 0.33) return 'smoking';
  return 'burning';
}

export function getSokolHullDamageStage(bossEnemy) {
  const sys = bossEnemy && bossEnemy.sokolSys;
  if (!sys || !sys.enraged) return 0;
  const ratio = Math.max(0, bossEnemy.hp) / Math.max(1, bossEnemy.maxHp);
  if (ratio > 0.72) return 0;
  if (ratio > 0.45) return 1;
  if (ratio > 0.20) return 2;
  return 3;
}

/**
 * Strong, noticeable pulsing scale multiplier while RA-RA-RASPUTIN Foil-Mode is active,
 * driven directly by the live BGM beatPulse (0..1) so it accelerates with the song.
 */
export function getSokolEnragedPulseScale(time, enraged, wavePulseFlash = 0, beatPulse = null) {
  if (!enraged) return 1.0;
  const waveSurge = Math.max(0, Math.min(1, wavePulseFlash || 0));
  if (beatPulse !== null && beatPulse !== undefined && Number.isFinite(beatPulse)) {
    const p = Math.max(0, Math.min(1, beatPulse));
    return 0.91 + Math.pow(p, 0.85) * 0.32 + waveSurge * 0.08;
  }
  const basePulse = Math.sin((time || 0) * 9.5) * 0.095;
  return 1.0 + basePulse + waveSurge * 0.13;
}

/**
 * Computes Rasputin enraged heat intensity (0 at full enraged HP -> 1 near death).
 */
export function getSokolEnrageHeat(bossEnemy) {
  const sys = bossEnemy && bossEnemy.sokolSys;
  if (!sys || !sys.enraged) return 0;
  const ratio = Math.max(0, Math.min(1, bossEnemy.hp / Math.max(1, bossEnemy.maxHp)));
  return 1 - ratio;
}

/**
 * Computes BGM playback speed multiplier synchronized with RA-RA-RASPUTIN's foil-orbit speed ramp.
 * Phase 1 stays at 1.0x; Phase 2 kicks up to 1.08x on Foil-Up and accelerates smoothly to 1.48x near defeat.
 */
export function getSokolBgmPlaybackRate(bossEnemy) {
  const sys = bossEnemy && bossEnemy.sokolSys;
  if (!sys || !sys.enraged) return 1.0;
  const heat = getSokolEnrageHeat(bossEnemy);
  return 1.08 + heat * 0.40;
}

/**
 * Finds the nearest alive Sokol turret within maxDist of (x, y).
 */
export function findNearestAliveSokolTurret(bossEnemy, x, y, maxDist = Infinity) {
  syncSokolTurretWorldPositions(bossEnemy);
  const alive = getAliveSokolTurrets(bossEnemy);
  let best = null;
  let bestD = maxDist;
  for (let i = 0; i < alive.length; i++) {
    const t = alive[i];
    const d = Math.hypot(t.wx - x, t.wy - y);
    if (d <= bestD) {
      bestD = d;
      best = t;
    }
  }
  return best;
}

/**
 * Resolves a projectile or weapon hit against the multi-part Project 1141 Sokol.
 * Phase 1: Hits overlapping an alive turret damage that turret; hull hits ricochet.
 * Phase 2 (Rasputin Enraged): All turrets are gone, so hits damage the main hull directly.
 */
export function resolveSokolHit(bossEnemy, { hitX = null, hitY = null, hitRadius = 18, dmg = 10, explicitTurret = null } = {}) {
  const sys = bossEnemy && bossEnemy.sokolSys;
  if (!sys) {
    return { target: 'hull', appliedDmg: dmg, ricochet: false, turret: null, destroyedNow: false, allTurretsDown: false };
  }

  syncSokolTurretWorldPositions(bossEnemy);
  const alive = getAliveSokolTurrets(bossEnemy);

  if (sys.hullProtected && alive.length > 0) {
    let targetTurret = explicitTurret && !explicitTurret.destroyed ? explicitTurret : null;
    if (!targetTurret && hitX !== null && hitY !== null) {
      let bestDist = Infinity;
      for (let i = 0; i < alive.length; i++) {
        const t = alive[i];
        const d = Math.hypot(t.wx - hitX, t.wy - hitY);
        const catchR = t.r + hitRadius + 16;
        if (d <= catchR && d < bestDist) {
          bestDist = d;
          targetTurret = t;
        }
      }
    }

    if (!targetTurret) {
      return { target: 'hull', appliedDmg: 0, ricochet: true, turret: null, destroyedNow: false, allTurretsDown: false };
    }

    targetTurret.hp = Math.max(0, targetTurret.hp - dmg);
    targetTurret.hitFlash = 0.16;
    const destroyedNow = targetTurret.hp <= 0;
    let allTurretsDown = false;

    if (destroyedNow) {
      targetTurret.destroyed = true;
      if (getAliveSokolTurrets(bossEnemy).length === 0) {
        allTurretsDown = true;
        sys.hullProtected = false;
        sys.enraged = true;
        sys.phase = 'enraged';
        sys.enrageElapsed = 0;
        sys.waveTimer = 0.85;
        sys.wavePulseFlash = 1.0;
        sys.wakeTrail = [];
        bossEnemy.speed = SOKOL_BOSS_CONFIG.orbitBaseTangentialSpeed;
      }
    }

    return {
      target: 'turret',
      appliedDmg: dmg,
      ricochet: false,
      turret: targetTurret,
      destroyedNow,
      allTurretsDown
    };
  }

  // Phase 2: Rasputin Enraged Foil-Mode — main hull takes full damage
  return {
    target: 'hull',
    appliedDmg: dmg,
    ricochet: false,
    turret: null,
    destroyedNow: false,
    allTurretsDown: false
  };
}

/**
 * Steps the Project 1141 Sokol boss movement, turret aiming/firing, OR unlocked
 * Rasputin foil-orbit + inward wave emission for a single simulation frame.
 */
export function stepSokolBossBehavior(bossEnemy, player, dt, realDt = dt) {
  const sys = bossEnemy && bossEnemy.sokolSys;
  if (!sys || !player) return { bullets: [], waves: [], waveFired: false };

  const cfg = SOKOL_BOSS_CONFIG;
  const bullets = [];
  const waves = [];
  let waveFired = false;

  if (sys.ricochetCueCd > 0) sys.ricochetCueCd = Math.max(0, sys.ricochetCueCd - dt);
  if (sys.wavePulseFlash > 0) sys.wavePulseFlash = Math.max(0, sys.wavePulseFlash - dt * 2.3);

  // Estimate player velocity using REAL frame dt (never time-dilated eDt!) so climbing to
  // Angels 20 never inflates pvx/pvy by 6.67x and slingshots Sokol off-screen.
  const velDt = Math.max(0.004, Number(realDt) || Number(dt) || (1 / 60));
  let rawPvx = 0;
  let rawPvy = 0;
  if (Number.isFinite(player.vx) && Number.isFinite(player.vy)) {
    rawPvx = player.vx;
    rawPvy = player.vy;
  } else if (sys.prevPlayerX !== null) {
    rawPvx = (player.x - sys.prevPlayerX) / velDt;
    rawPvy = (player.y - sys.prevPlayerY) / velDt;
    const pSpdCheck = Math.hypot(rawPvx, rawPvy);
    if (pSpdCheck > 1100) {
      rawPvx = 0;
      rawPvy = 0;
    } else if (pSpdCheck > 620) {
      const sc = 620 / pSpdCheck;
      rawPvx *= sc;
      rawPvy *= sc;
    }
  } else if (Number.isFinite(player.speed) && Number.isFinite(player.heading)) {
    rawPvx = Math.cos(player.heading) * player.speed;
    rawPvy = Math.sin(player.heading) * player.speed;
  }
  sys.prevPlayerX = player.x;
  sys.prevPlayerY = player.y;

  // Low-pass filter estimated player velocity to remove single-frame spikes
  const vSmooth = Math.min(1, velDt * 12);
  sys.smoothPvx = (Number.isFinite(sys.smoothPvx) ? sys.smoothPvx : rawPvx) + (rawPvx - (Number.isFinite(sys.smoothPvx) ? sys.smoothPvx : rawPvx)) * vSmooth;
  sys.smoothPvy = (Number.isFinite(sys.smoothPvy) ? sys.smoothPvy : rawPvy) + (rawPvy - (Number.isFinite(sys.smoothPvy) ? sys.smoothPvy : rawPvy)) * vSmooth;
  const pvx = sys.smoothPvx;
  const pvy = sys.smoothPvy;

  const dx = bossEnemy.x - player.x;
  const dy = bossEnemy.y - player.y;
  const distToPlayer = Math.hypot(dx, dy) || 1;

  if (!sys.enraged) {
    // ── PHASE 1: Slow majestic hull-borne naval patrol ──
    sys.patrolRetargetTimer -= dt;
    if (sys.patrolRetargetTimer <= 0) {
      sys.patrolRetargetTimer = 5.5;
      if (Math.random() < 0.25) sys.patrolDir *= -1;
    }

    const toPlayerAng = Math.atan2(player.y - bossEnemy.y, player.x - bossEnemy.x);
    let desiredAng = bossEnemy.angle || 0;
    if (distToPlayer > cfg.patrolMaxDistPx) {
      desiredAng = toPlayerAng;
    } else if (distToPlayer < cfg.patrolMinDistPx) {
      desiredAng = wrapAngle(toPlayerAng + Math.PI * 0.72 * sys.patrolDir);
    } else {
      desiredAng = wrapAngle(toPlayerAng + Math.PI * 0.5 * sys.patrolDir);
    }

    const diff = wrapAngle(desiredAng - (bossEnemy.angle || 0));
    const maxTurn = cfg.cruiseTurnRate * dt;
    bossEnemy.angle = wrapAngle((bossEnemy.angle || 0) + Math.max(-maxTurn, Math.min(maxTurn, diff)));
    bossEnemy.speed = cfg.cruiseSpeed;
    sys.vx = Math.cos(bossEnemy.angle) * bossEnemy.speed;
    sys.vy = Math.sin(bossEnemy.angle) * bossEnemy.speed;
    bossEnemy.x += sys.vx * dt;
    bossEnemy.y += sys.vy * dt;

    syncSokolTurretWorldPositions(bossEnemy);

    // 4 Independent naval turrets track and fire Hard Deck bursts when player is in range
    const playerOnHardDeck = (player.plane === 0);
    for (let i = 0; i < sys.turrets.length; i++) {
      const t = sys.turrets[i];
      if (t.hitFlash > 0) t.hitFlash = Math.max(0, t.hitFlash - dt);
      if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - dt * 5.2);
      if (t.destroyed) continue;

      const aimToP = Math.atan2(player.y - t.wy, player.x - t.wx);
      const centerAng = wrapAngle(bossEnemy.angle + t.arcCenterOffset);
      const rel = wrapAngle(aimToP - centerAng);
      const clampedRel = Math.max(-t.arcHalfRad, Math.min(t.arcHalfRad, rel));
      const targetAim = wrapAngle(centerAng + clampedRel);
      const aimDiff = wrapAngle(targetAim - t.aimAngle);
      t.aimAngle = wrapAngle(t.aimAngle + Math.max(-2.6 * dt, Math.min(2.6 * dt, aimDiff)));

      t.fireTimer -= dt;
      const inArc = Math.abs(rel) <= t.arcHalfRad + 0.14;
      const tDist = Math.hypot(player.x - t.wx, player.y - t.wy);
      if (t.fireTimer <= 0 && playerOnHardDeck && inArc && tDist < 780) {
        t.fireTimer = t.fireRate;
        t.recoil = 1.0;
        const count = t.burstCount || 2;
        for (let b = 0; b < count; b++) {
          const spreadOff = (b - (count - 1) * 0.5) * (t.burstSpread || 0.16);
          const fireAng = t.aimAngle + spreadOff;
          bullets.push({
            x: t.wx + Math.cos(fireAng) * 16,
            y: t.wy + Math.sin(fireAng) * 16,
            vx: Math.cos(fireAng) * t.bulletSpeed,
            vy: Math.sin(fireAng) * t.bulletSpeed,
            plane: 0,
            r: 5.5,
            color: '#fb923c',
            life: 4.0
          });
        }
      }
    }
  } else {
    // ── PHASE 2: RASPUTIN ENRAGED FOIL-MODE (Centripetal-Compensated Tight On-Screen Orbit) ──
    sys.enrageElapsed += dt;
    const heat = getSokolEnrageHeat(bossEnemy);

    // Unit radial (player -> sokol) & unit tangent along orbit direction
    const rx = dx / distToPlayer;
    const ry = dy / distToPlayer;
    const tx = -ry * sys.orbitDir;
    const ty = rx * sys.orbitDir;

    // Escalating orbital speed that stays exhilarating AND comfortably on-screen
    const orbitSpeed = cfg.orbitBaseTangentialSpeed + heat * (cfg.orbitMaxTangentialSpeed - cfg.orbitBaseTangentialSpeed);
    const targetR = cfg.orbitRadiusPx;

    // Centripetal inward lead compensation prevents fast orbits from centrifuging wider & wider!
    // On a circle of radius targetR at speed orbitSpeed, lag tau shifts the tangent outward by ~v^2/r.
    const relVx = sys.vx - pvx;
    const relVy = sys.vy - pvy;
    const curRadialVel = relVx * rx + relVy * ry;
    const centripetalComp = Math.min(280, (orbitSpeed * orbitSpeed) / Math.max(180, targetR) * 0.16);

    const radialErr = targetR - distToPlayer;
    let radialSpeed = radialErr * cfg.orbitRadialSpring - curRadialVel * (cfg.orbitRadialDamp * 0.35) - centripetalComp;
    if (distToPlayer < cfg.orbitMinClearancePx) {
      radialSpeed += (cfg.orbitMinClearancePx - distToPlayer) * 6.5;
    } else if (distToPlayer > cfg.orbitMaxLeashPx) {
      // Strong inward reel-in whenever Sokol drifts past the comfortable on-screen ring
      radialSpeed -= (distToPlayer - cfg.orbitMaxLeashPx) * 8.5;
    }
    radialSpeed = Math.max(-720, Math.min(520, radialSpeed));

    // When far outside the orbit ring, trade a slice of tangential speed for decisive inward recovery
    const overLeash = Math.max(0, distToPlayer - cfg.orbitMaxLeashPx);
    const tangentScale = overLeash > 0 ? Math.max(0.55, 1 - overLeash / 360) : 1.0;

    // Unlocked feedforward desired velocity: tracks player motion + carves centripetal-locked orbit
    const desVx = pvx + tx * (orbitSpeed * tangentScale) + rx * radialSpeed;
    const desVy = pvy + ty * (orbitSpeed * tangentScale) + ry * radialSpeed;

    // Dynamic top speed stays fast enough to keep orbiting even when player hits afterburner
    const pSpeed = Math.hypot(pvx, pvy);
    const maxAllowedSpeed = Math.max(cfg.orbitMinMaxSpeed, pSpeed + cfg.orbitPlayerSpeedHeadroom + heat * 100);
    const desMag = Math.hypot(desVx, desVy) || 1;
    const clampedDesVx = desMag > maxAllowedSpeed ? (desVx / desMag) * maxAllowedSpeed : desVx;
    const clampedDesVy = desMag > maxAllowedSpeed ? (desVy / desMag) * maxAllowedSpeed : desVy;

    // Responsive hydrofoil acceleration (organic feel without centrifugal lag drift)
    const dvx = clampedDesVx - sys.vx;
    const dvy = clampedDesVy - sys.vy;
    const dvMag = Math.hypot(dvx, dvy);
    const maxDeltaV = (cfg.orbitAccel + pSpeed * 2.8 + heat * 1200) * dt;
    if (dvMag > maxDeltaV && dvMag > 0.001) {
      sys.vx += (dvx / dvMag) * maxDeltaV;
      sys.vy += (dvy / dvMag) * maxDeltaV;
    } else {
      sys.vx = clampedDesVx;
      sys.vy = clampedDesVy;
    }

    bossEnemy.x += sys.vx * dt;
    bossEnemy.y += sys.vy * dt;

    // Soft outer distance leash on Hard Deck so Sokol NEVER spirals off-screen at low HP
    if (player.plane === 0) {
      const postDx = bossEnemy.x - player.x;
      const postDy = bossEnemy.y - player.y;
      const postDist = Math.hypot(postDx, postDy) || 1;
      const hardMaxR = cfg.orbitMaxLeashPx + 35;
      if (postDist > hardMaxR) {
        const pullDist = hardMaxR + (postDist - hardMaxR) * Math.exp(-dt * 14);
        const sc = pullDist / postDist;
        bossEnemy.x = player.x + postDx * sc;
        bossEnemy.y = player.y + postDy * sc;
        // Strip outward radial velocity so it glides tangentially along the outer ring instead of bouncing
        const nrx = postDx / postDist;
        const nry = postDy / postDist;
        const outV = (sys.vx - pvx) * nrx + (sys.vy - pvy) * nry;
        if (outV > 0) {
          sys.vx -= nrx * outV;
          sys.vy -= nry * outV;
        }
      }
    }

    bossEnemy.speed = Math.hypot(sys.vx, sys.vy);

    // Smoothly align bow heading along travel direction (looks like carving on foils!)
    if (bossEnemy.speed > 20) {
      const velAng = Math.atan2(sys.vy, sys.vx);
      const aDiff = wrapAngle(velAng - (bossEnemy.angle || 0));
      bossEnemy.angle = wrapAngle((bossEnemy.angle || 0) + aDiff * Math.min(1, dt * 10.0));
    }

    syncSokolTurretWorldPositions(bossEnemy);

    // Record foaming crimson hydrofoil wake trail behind the carving boat
    sys.wakeSampleTimer -= dt;
    if (sys.wakeSampleTimer <= 0) {
      sys.wakeSampleTimer = 0.045;
      const sternX = bossEnemy.x - Math.cos(bossEnemy.angle) * 90;
      const sternY = bossEnemy.y - Math.sin(bossEnemy.angle) * 90;
      sys.wakeTrail.push({ x: sternX, y: sternY, age: 0, maxAge: 1.45 });
      if (sys.wakeTrail.length > 36) sys.wakeTrail.shift();
    }
    for (let i = sys.wakeTrail.length - 1; i >= 0; i--) {
      sys.wakeTrail[i].age += dt;
      if (sys.wakeTrail[i].age >= sys.wakeTrail[i].maxAge) {
        sys.wakeTrail.splice(i, 1);
      }
    }

    // Inward cursed wake-wave emission peeling off the inner butterfly foil toward the player
    const wCfg = cfg.wave;
    sys.waveTimer -= dt;
    if (sys.waveTimer <= 0) {
      const interval = wCfg.baseIntervalSec - heat * (wCfg.baseIntervalSec - wCfg.minIntervalSec);
      sys.waveTimer = Math.max(wCfg.minIntervalSec, interval);
      sys.wavePulseFlash = 1.0;
      waveFired = true;

      const inwardAng = Math.atan2(player.y - bossEnemy.y, player.x - bossEnemy.x);
      const launchR = 62;
      const waveSpeed = wCfg.baseSpeed + heat * (wCfg.maxSpeed - wCfg.baseSpeed);
      const arcHalf = wCfg.baseArcHalfRad + heat * (wCfg.maxArcHalfRad - wCfg.baseArcHalfRad);

      waves.push({
        kind: 'sokol_wave',
        plane: 0,
        originX: bossEnemy.x + Math.cos(inwardAng) * launchR,
        originY: bossEnemy.y + Math.sin(inwardAng) * launchR,
        x: bossEnemy.x + Math.cos(inwardAng) * launchR,
        y: bossEnemy.y + Math.sin(inwardAng) * launchR,
        angle: inwardAng,
        vx: Math.cos(inwardAng) * waveSpeed,
        vy: Math.sin(inwardAng) * waveSpeed,
        speed: waveSpeed,
        arcRadius: 48,
        arcHalfRad: arcHalf,
        thickness: wCfg.thicknessPx,
        life: wCfg.maxLifeSec,
        maxLife: wCfg.maxLifeSec,
        damage: wCfg.damage,
        pushImpulse: wCfg.pushImpulse,
        hitPlayer: false,
        heat
      });
    }
  }

  return { bullets, waves, waveFired };
}

/**
 * Advances inward cursed wake-waves and checks Hard Deck arc collision against the player.
 */
export function stepSokolWaves(waves, player, dt, onPlayerHit = null) {
  if (!Array.isArray(waves) || waves.length === 0) return;
  for (let i = waves.length - 1; i >= 0; i--) {
    const w = waves[i];
    w.life -= dt;
    if (w.life <= 0) {
      waves.splice(i, 1);
      continue;
    }
    w.x += w.vx * dt;
    w.y += w.vy * dt;
    w.arcRadius += w.speed * 0.24 * dt;

    // Only hits player on Hard Deck (plane === 0) and not invulnerable / barrel-rolling / super
    if (!w.hitPlayer && player && player.plane === 0 && (player.invuln || 0) <= 0 && !player.barrelRoll) {
      // Curved crest centered at (w.x - cos(a)*arcRadius, w.y - sin(a)*arcRadius)
      const cx = w.x - Math.cos(w.angle) * w.arcRadius;
      const cy = w.y - Math.sin(w.angle) * w.arcRadius;
      const pdx = player.x - cx;
      const pdy = player.y - cy;
      const pDist = Math.hypot(pdx, pdy);
      const radialGap = Math.abs(pDist - w.arcRadius);
      const hitBand = (w.thickness || 20) * 0.65 + (player.r || 14);
      if (radialGap <= hitBand) {
        const pAng = Math.atan2(pdy, pdx);
        const angDiff = Math.abs(wrapAngle(pAng - w.angle));
        if (angDiff <= w.arcHalfRad) {
          w.hitPlayer = true;
          if (typeof onPlayerHit === 'function') {
            onPlayerHit(w);
          }
        }
      }
    }
  }
}

/**
 * Computes Sokol theatrical death cutscene pose across its 11.2s Rasputin exorcism & capsizing sequence.
 */
export function computeSokolDeathPose(seq) {
  const cfg = SOKOL_BOSS_CONFIG.deathSequence;
  const t = Math.max(0, seq.elapsed || 0);
  const startX = seq.startX || 0;
  const startY = seq.startY || 0;
  const startAngle = seq.startAngle || 0;

  if (t < cfg.breakupEndSec) {
    const u = t / cfg.breakupEndSec;
    const shake = Math.sin(t * 36) * (7 * (1 - u * 0.25));
    return {
      phase: 'breakup',
      x: startX + shake,
      y: startY + Math.cos(t * 29) * 4,
      angle: startAngle + Math.sin(t * 14) * 0.12,
      scale: 1.0 + Math.sin(t * 18) * 0.06,
      alpha: 1.0,
      crimsonAlpha: 1.0 - u * 0.45,
      splashProgress: 0,
      sunkAlpha: 0,
      wreckX: startX + Math.cos(startAngle) * 55,
      wreckY: startY + Math.sin(startAngle) * 55
    };
  }

  const wreckX = startX + Math.cos(startAngle) * 55;
  const wreckY = startY + Math.sin(startAngle) * 55;

  if (t < cfg.capsizeEndSec) {
    const u = (t - cfg.breakupEndSec) / (cfg.capsizeEndSec - cfg.breakupEndSec);
    const ease = 1 - Math.pow(1 - u, 2);
    return {
      phase: 'capsize',
      x: startX + (wreckX - startX) * ease,
      y: startY + (wreckY - startY) * ease,
      angle: startAngle + ease * 1.15,
      scale: 1.0 - ease * 0.18,
      alpha: Math.max(0.25, 1.0 - ease * 0.7),
      crimsonAlpha: Math.max(0, 0.55 * (1 - u)),
      splashProgress: ease * 0.35,
      sunkAlpha: Math.max(0, (u - 0.65) / 0.35) * 0.4,
      wreckX,
      wreckY
    };
  }

  if (t < cfg.splashEndSec) {
    const u = (t - cfg.capsizeEndSec) / (cfg.splashEndSec - cfg.capsizeEndSec);
    return {
      phase: 'splash',
      x: wreckX,
      y: wreckY,
      angle: startAngle + 1.15,
      scale: 0.82,
      alpha: Math.max(0, 0.25 * (1 - u)),
      crimsonAlpha: 0,
      splashProgress: u,
      sunkAlpha: Math.min(1, 0.4 + u * 0.6),
      wreckX,
      wreckY
    };
  }

  return {
    phase: 'sunk_reveal',
    x: wreckX,
    y: wreckY,
    angle: startAngle + 1.15,
    scale: 1.0,
    alpha: 0,
    crimsonAlpha: 0,
    splashProgress: 0,
    sunkAlpha: 1.0,
    wreckX,
    wreckY
  };
}
