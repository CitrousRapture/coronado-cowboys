// ============================================================
// PER-AIRCRAFT ALTITUDE-SWAP ACTIVE ATTACK SYSTEM
// ============================================================
// Triggered when swapping altitude near an enemy (same trigger as the classic
// Going Ballistic maneuver, now governed by the altitude-swap cooldown).
// Only the F-14A Tomcat retains the "GOING BALLISTIC" name; every other
// airframe has its own signature maneuver name and tactical active effect.
// All balance numbers live in BALLISTIC_MANEUVERS for easy hand-tuning.

export const BALLISTIC_MANEUVERS = Object.freeze({
  f14: Object.freeze({
    id: 'f14',
    name: 'GOING BALLISTIC',
    shortDesc: 'Twin-F110 Mach shockwave that blasts & shoves bogeys, clears close fire, and overclocks guns for 1.8s.',
    bannerText: 'GOING BALLISTIC! MACH SHOCKWAVE + GUN OVERCLOCK!',
    bannerClass: 'border-amber-400 text-amber-300',
    effectType: 'mach_shockwave',
    color: '#fde047',
    color2: '#38bdf8',
    burstKind: 'detonation',
    tracerStyle: null,
    triggerRadius: 76,
    effectRadius: 150,
    baseDmg: 68,
    dmgPerLvl: 12,
    bossDmgMult: 1.15,
    airDmgMult: 1.15,
    surfaceDmgMult: 0.90,
    maxTargets: 0,
    bulletClearRadius: 125,
    knockbackPx: 88,
    pullPx: 0,
    overdriveSec: 1.8,
    invulnBonusSec: 0.15,
    markDurationSec: 0,
    empJamSec: 0,
    hullHealOnHit: 0,
    sonobuoyCount: 0,
    clusterCount: 0,
    burnChargeGain: 9,
    scorePerHit: 220,
    screenShake: 12
  }),

  f18: Object.freeze({
    id: 'f18',
    name: 'HIGH-ALPHA SNAP',
    shortDesc: 'LEX nose-snap firing 3 multi-target off-boresight bolts (+25% vs Hard Deck) with extra roll i-frames.',
    bannerText: 'HIGH-ALPHA SNAP! MULTI-TARGET BORESIGHT BURST!',
    bannerClass: 'border-sky-400 text-sky-200',
    effectType: 'high_alpha_snap',
    color: '#38bdf8',
    color2: '#fbbf24',
    burstKind: 'flak',
    tracerStyle: 'flir_laser',
    triggerRadius: 96,
    effectRadius: 215,
    baseDmg: 56,
    dmgPerLvl: 11,
    bossDmgMult: 1.0,
    airDmgMult: 1.0,
    surfaceDmgMult: 1.25,
    maxTargets: 3,
    bulletClearRadius: 85,
    knockbackPx: 32,
    pullPx: 0,
    overdriveSec: 0,
    invulnBonusSec: 0.35,
    markDurationSec: 0,
    empJamSec: 0,
    hullHealOnHit: 0,
    sonobuoyCount: 0,
    clusterCount: 0,
    burnChargeGain: 8,
    scorePerHit: 210,
    screenShake: 9
  }),

  a6: Object.freeze({
    id: 'a6',
    name: 'IRON HAND DROP',
    shortDesc: 'Drops a 3-bomb Snakeye cluster line (+40% vs Hard Deck armor) and patches +6 Hull on impact.',
    bannerText: 'IRON HAND DROP! SNAKEYE CLUSTER RELEASE!',
    bannerClass: 'border-emerald-400 text-emerald-200',
    effectType: 'cluster_drop',
    color: '#f97316',
    color2: '#fde047',
    burstKind: 'detonation',
    tracerStyle: null,
    triggerRadius: 84,
    effectRadius: 105,
    baseDmg: 74,
    dmgPerLvl: 13,
    bossDmgMult: 1.15,
    airDmgMult: 0.85,
    surfaceDmgMult: 1.40,
    maxTargets: 0,
    bulletClearRadius: 90,
    knockbackPx: 36,
    pullPx: 0,
    overdriveSec: 0,
    invulnBonusSec: 0.15,
    markDurationSec: 0,
    empJamSec: 0,
    hullHealOnHit: 6,
    sonobuoyCount: 0,
    clusterCount: 3,
    clusterSpacingPx: 62,
    burnChargeGain: 8,
    scorePerHit: 220,
    screenShake: 13
  }),

  f35: Object.freeze({
    id: 'f35',
    name: 'VECTOR FLARE',
    shortDesc: 'LiftFan thermal downwash wipes close fire and EOTS-marks hit bogeys (+35% dmg taken for 4.5s).',
    bannerText: 'VECTOR FLARE! EOTS TARGETS MARKED (+35% DMG)!',
    bannerClass: 'border-cyan-400 text-cyan-200',
    effectType: 'liftfan_mark',
    color: '#22d3ee',
    color2: '#e0f2fe',
    burstKind: 'flak',
    tracerStyle: null,
    triggerRadius: 84,
    effectRadius: 170,
    baseDmg: 54,
    dmgPerLvl: 10,
    bossDmgMult: 1.05,
    airDmgMult: 1.05,
    surfaceDmgMult: 1.10,
    maxTargets: 0,
    bulletClearRadius: 155,
    knockbackPx: 50,
    pullPx: 0,
    overdriveSec: 0,
    invulnBonusSec: 0.22,
    markDurationSec: 4.5,
    empJamSec: 0,
    hullHealOnHit: 0,
    sonobuoyCount: 0,
    clusterCount: 0,
    burnChargeGain: 9,
    scorePerHit: 210,
    screenShake: 10
  }),

  f22: Object.freeze({
    id: 'f22',
    name: 'COBRA AMBUSH',
    shortDesc: 'Razor thrust-vectoring strike on up to 2 close targets (+35% air dmg) plus 0.85s stealth escape i-frames.',
    bannerText: 'COBRA AMBUSH! THRUST-VECTOR PRECISION STRIKE!',
    bannerClass: 'border-fuchsia-400 text-fuchsia-200',
    effectType: 'cobra_ambush',
    color: '#e879f9',
    color2: '#fb7185',
    burstKind: 'flash',
    tracerStyle: 'x29_snap',
    triggerRadius: 84,
    effectRadius: 165,
    baseDmg: 92,
    dmgPerLvl: 16,
    bossDmgMult: 1.20,
    airDmgMult: 1.35,
    surfaceDmgMult: 0.90,
    maxTargets: 2,
    bulletClearRadius: 105,
    knockbackPx: 40,
    pullPx: 0,
    overdriveSec: 1.0,
    invulnBonusSec: 0.85,
    markDurationSec: 0,
    empJamSec: 0,
    hullHealOnHit: 0,
    sonobuoyCount: 0,
    clusterCount: 0,
    burnChargeGain: 9,
    scorePerHit: 240,
    screenShake: 11
  }),

  ea6b: Object.freeze({
    id: 'ea6b',
    name: 'ALQ-99 SURGE',
    shortDesc: 'Wide EMP pulse erases bullets within 240px, jams enemy fire for 1.8s, and chains arcs to 4 bogeys.',
    bannerText: 'ALQ-99 SURGE! ENEMY RADARS & FIRE JAMMED!',
    bannerClass: 'border-violet-400 text-violet-200',
    effectType: 'emp_surge',
    color: '#a78bfa',
    color2: '#38bdf8',
    burstKind: 'singularity',
    tracerStyle: 'emp_tesla',
    triggerRadius: 96,
    effectRadius: 235,
    baseDmg: 38,
    dmgPerLvl: 8,
    bossDmgMult: 0.90,
    airDmgMult: 1.0,
    surfaceDmgMult: 1.05,
    maxTargets: 4,
    bulletClearRadius: 240,
    knockbackPx: 24,
    pullPx: 0,
    overdriveSec: 0,
    invulnBonusSec: 0.25,
    markDurationSec: 0,
    empJamSec: 1.8,
    hullHealOnHit: 0,
    sonobuoyCount: 0,
    clusterCount: 0,
    burnChargeGain: 8,
    scorePerHit: 200,
    screenShake: 9
  }),

  sr71: Object.freeze({
    id: 'sr71',
    name: 'MACH 3.2 N-WAVE',
    shortDesc: 'Tears a supersonic N-Wave corridor along your flight path, shoving bogeys aside with a 1.6s speed surge.',
    bannerText: 'MACH 3.2 N-WAVE! SUPERSONIC SHOCK CORRIDOR!',
    bannerClass: 'border-indigo-400 text-indigo-200',
    effectType: 'nwave_corridor',
    color: '#818cf8',
    color2: '#e0f2fe',
    burstKind: 'detonation',
    tracerStyle: 'orbital_strike',
    triggerRadius: 88,
    effectRadius: 190,
    corridorLength: 260,
    corridorHalfWidth: 92,
    baseDmg: 72,
    dmgPerLvl: 13,
    bossDmgMult: 1.15,
    airDmgMult: 1.20,
    surfaceDmgMult: 1.0,
    maxTargets: 0,
    bulletClearRadius: 135,
    knockbackPx: 95,
    pullPx: 0,
    overdriveSec: 1.6,
    invulnBonusSec: 0.20,
    markDurationSec: 0,
    empJamSec: 0,
    hullHealOnHit: 0,
    sonobuoyCount: 0,
    clusterCount: 0,
    burnChargeGain: 9,
    scorePerHit: 230,
    screenShake: 12
  }),

  s4: Object.freeze({
    id: 's4',
    name: 'GRAVITY SHIFT',
    shortDesc: 'Element-115 implosion well pulls non-boss bogeys into a tight cluster and erases incoming projectiles.',
    bannerText: 'GRAVITY SHIFT! ELEMENT-115 IMPLOSION WELL!',
    bannerClass: 'border-emerald-400 text-emerald-300',
    effectType: 'gravity_well',
    color: '#34d399',
    color2: '#a855f7',
    burstKind: 'singularity',
    tracerStyle: 'singularity_spoke',
    triggerRadius: 92,
    effectRadius: 215,
    baseDmg: 62,
    dmgPerLvl: 12,
    bossDmgMult: 1.05,
    airDmgMult: 1.10,
    surfaceDmgMult: 1.10,
    maxTargets: 0,
    bulletClearRadius: 180,
    knockbackPx: 0,
    pullPx: 72,
    overdriveSec: 0,
    invulnBonusSec: 0.30,
    markDurationSec: 0,
    empJamSec: 0,
    hullHealOnHit: 0,
    sonobuoyCount: 0,
    clusterCount: 0,
    burnChargeGain: 9,
    scorePerHit: 225,
    screenShake: 11
  }),

  e2c: Object.freeze({
    id: 'e2c',
    name: 'ROTODOME PAINT',
    shortDesc: '280px AWACS sweep paints up to 6 targets (+35% dmg for 5.5s) and triggers a 4-target CAP volley.',
    bannerText: 'ROTODOME PAINT! AWACS TARGET LOCK + CAP VOLLEY!',
    bannerClass: 'border-cyan-400 text-cyan-200',
    effectType: 'rotodome_paint',
    color: '#22d3ee',
    color2: '#7dd3fc',
    burstKind: 'flash',
    tracerStyle: 'wingman_tracer',
    triggerRadius: 100,
    effectRadius: 280,
    baseDmg: 44,
    dmgPerLvl: 9,
    bossDmgMult: 1.05,
    airDmgMult: 1.05,
    surfaceDmgMult: 1.05,
    maxTargets: 6,
    volleyMaxTargets: 4,
    bulletClearRadius: 110,
    knockbackPx: 0,
    pullPx: 0,
    overdriveSec: 0,
    invulnBonusSec: 0.20,
    markDurationSec: 5.5,
    empJamSec: 0,
    hullHealOnHit: 0,
    sonobuoyCount: 0,
    clusterCount: 0,
    burnChargeGain: 9,
    scorePerHit: 195,
    screenShake: 8
  }),

  s3b: Object.freeze({
    id: 's3b',
    name: 'ACTIVE PING',
    shortDesc: 'Resonant sonar ping (+40% vs Hard Deck, 4.5s mark) that deploys 2 armed Sonobuoy Shock-Mines.',
    bannerText: 'ACTIVE PING! SONOBUOY MINES DEPLOYED!',
    bannerClass: 'border-sky-400 text-sky-200',
    effectType: 'sonar_mines',
    color: '#38bdf8',
    color2: '#fde047',
    burstKind: 'flak',
    tracerStyle: null,
    triggerRadius: 90,
    effectRadius: 215,
    baseDmg: 48,
    dmgPerLvl: 10,
    bossDmgMult: 1.05,
    airDmgMult: 0.90,
    surfaceDmgMult: 1.40,
    maxTargets: 0,
    bulletClearRadius: 115,
    knockbackPx: 30,
    pullPx: 0,
    overdriveSec: 0,
    invulnBonusSec: 0.18,
    markDurationSec: 4.5,
    empJamSec: 0,
    hullHealOnHit: 0,
    sonobuoyCount: 2,
    clusterCount: 0,
    burnChargeGain: 8,
    scorePerHit: 210,
    screenShake: 9
  }),

  x29: Object.freeze({
    id: 'x29',
    name: 'CANARD WHIP',
    shortDesc: 'Forward-swept 360-degree drift slash cutting up to 4 bogeys with snap beams and 1.4s hyper-drift speed.',
    bannerText: 'CANARD WHIP! 360-DEGREE DRIFT SLASH!',
    bannerClass: 'border-rose-400 text-rose-200',
    effectType: 'canard_whip',
    color: '#fb7185',
    color2: '#fde047',
    burstKind: 'flash',
    tracerStyle: 'x29_snap',
    triggerRadius: 88,
    effectRadius: 185,
    baseDmg: 64,
    dmgPerLvl: 12,
    bossDmgMult: 1.05,
    airDmgMult: 1.15,
    surfaceDmgMult: 1.0,
    maxTargets: 4,
    bulletClearRadius: 100,
    knockbackPx: 42,
    pullPx: 0,
    overdriveSec: 1.4,
    invulnBonusSec: 0.25,
    markDurationSec: 0,
    empJamSec: 0,
    hullHealOnHit: 0,
    sonobuoyCount: 0,
    clusterCount: 0,
    burnChargeGain: 9,
    scorePerHit: 220,
    screenShake: 10
  }),

  ac130: Object.freeze({
    id: 'ac130',
    name: 'DANGER CLOSE',
    shortDesc: 'Dumps an Angel-Wing flare curtain erasing bullets within 210px and slams a 105mm HE shell onto the closest pack.',
    bannerText: 'DANGER CLOSE! ANGEL FLARES + 105MM IMPACT!',
    bannerClass: 'border-amber-400 text-amber-200',
    effectType: 'danger_close',
    color: '#fbbf24',
    color2: '#f97316',
    burstKind: 'chaff',
    tracerStyle: 'howitzer_broadside',
    triggerRadius: 96,
    effectRadius: 145,
    lockRadius: 270,
    baseDmg: 108,
    dmgPerLvl: 18,
    bossDmgMult: 1.25,
    airDmgMult: 0.95,
    surfaceDmgMult: 1.35,
    maxTargets: 0,
    bulletClearRadius: 210,
    knockbackPx: 64,
    pullPx: 0,
    overdriveSec: 0,
    invulnBonusSec: 0.20,
    markDurationSec: 0,
    empJamSec: 0,
    hullHealOnHit: 0,
    sonobuoyCount: 0,
    clusterCount: 1,
    burnChargeGain: 9,
    scorePerHit: 235,
    screenShake: 15
  })
});

/**
 * Returns the altitude-swap maneuver definition for an aircraft ID (fallback: F-14).
 */
export function getBallisticManeuver(aircraftId = 'f14') {
  return BALLISTIC_MANEUVERS[aircraftId] || BALLISTIC_MANEUVERS.f14;
}

function calcTargetDmg(spec, level, enemy) {
  const lvl = Math.max(1, Math.floor(Number(level) || 1));
  const raw = spec.baseDmg + (lvl - 1) * spec.dmgPerLvl;
  const isBoss = enemy.type === 'boss';
  const isSurface = Boolean(enemy.plane === 0 || enemy.isSurface);
  const roleMult = isSurface ? (spec.surfaceDmgMult || 1) : (spec.airDmgMult || 1);
  const bossMult = isBoss ? (spec.bossDmgMult || 1) : 1;
  return Math.round(raw * roleMult * bossMult);
}

/**
 * Computes a deterministic execution plan for an aircraft's altitude-swap active attack.
 * Returns { triggered: false, spec } if no living enemy is within the airframe's trigger range.
 */
export function computeBallisticPlan({
  aircraftId = 'f14',
  player = {},
  enemies = [],
  enemyBullets = [],
  nextPlane = 1
} = {}) {
  const spec = getBallisticManeuver(aircraftId);
  const px = Number(player.x) || 0;
  const py = Number(player.y) || 0;
  const heading = Number.isFinite(player.heading) ? player.heading : -Math.PI / 2;
  const level = Math.max(1, Math.floor(Number(player.level) || 1));

  // 1) Proximity check: same intuitive trigger as classic Going Ballistic
  const living = [];
  let triggerCount = 0;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (!e || e.hp <= 0) continue;
    const dist = Math.hypot(e.x - px, e.y - py);
    const entry = { enemy: e, dist };
    living.push(entry);
    if (dist < (e.r || 16) + spec.triggerRadius) {
      triggerCount++;
    }
  }

  if (triggerCount === 0) {
    return { triggered: false, spec };
  }

  living.sort((a, b) => a.dist - b.dist);

  const hits = [];
  const clusterBlasts = [];
  const sonobuoySpawns = [];
  const tracers = [];
  const rings = [];

  const fwdX = Math.cos(heading);
  const fwdY = Math.sin(heading);
  const perpX = -fwdY;
  const perpY = fwdX;

  if (spec.effectType === 'cluster_drop') {
    // A-6E IRON HAND DROP: 3 retarded Snakeye bombs dropped along flight path
    const count = spec.clusterCount || 3;
    const spacing = spec.clusterSpacingPx || 62;
    const hitMap = new Map();
    for (let k = 0; k < count; k++) {
      const offset = (k - 1) * spacing;
      const bx = px - fwdX * offset;
      const by = py - fwdY * offset;
      clusterBlasts.push({ x: bx, y: by, radius: spec.effectRadius, plane: nextPlane });
      rings.push({ x: bx, y: by, color: k === 1 ? spec.color2 : spec.color, startR: 12, maxR: spec.effectRadius, plane: nextPlane });
      for (const { enemy } of living) {
        if (Math.hypot(enemy.x - bx, enemy.y - by) <= spec.effectRadius + (enemy.r || 16)) {
          const prev = hitMap.get(enemy) || 0;
          // Secondary cluster overlap deals 45% bonus rather than full 3x stack
          const add = prev === 0 ? calcTargetDmg(spec, level, enemy) : Math.round(calcTargetDmg(spec, level, enemy) * 0.45);
          hitMap.set(enemy, prev + add);
        }
      }
    }
    for (const [enemy, dmg] of hitMap.entries()) {
      const dx = enemy.x - px, dy = enemy.y - py, d = Math.hypot(dx, dy) || 1;
      hits.push({
        enemy,
        dmg,
        isBoss: enemy.type === 'boss',
        knockDx: enemy.type === 'boss' ? 0 : (dx / d) * spec.knockbackPx,
        knockDy: enemy.type === 'boss' ? 0 : (dy / d) * spec.knockbackPx,
        markDurationSec: 0
      });
    }
  } else if (spec.effectType === 'danger_close') {
    // AC-130H DANGER CLOSE: Angel-Wing flare dump + 105mm HE impact centered on densest close enemy
    const anchor = living[0].enemy;
    const bx = anchor.x;
    const by = anchor.y;
    clusterBlasts.push({ x: bx, y: by, radius: spec.effectRadius, plane: anchor.plane });
    tracers.push({ x1: px, y1: py, x2: bx, y2: by, color: spec.color, width: 4.4, plane: anchor.plane, life: 0.24, maxLife: 0.24, vfxStyle: spec.tracerStyle });
    rings.push({ x: px, y: py, color: spec.color, startR: 16, maxR: spec.bulletClearRadius, plane: nextPlane });
    rings.push({ x: bx, y: by, color: spec.color2, startR: 14, maxR: spec.effectRadius, plane: anchor.plane });
    for (const { enemy } of living) {
      const dBlast = Math.hypot(enemy.x - bx, enemy.y - by);
      if (dBlast <= spec.effectRadius + (enemy.r || 16)) {
        const dx = enemy.x - bx, dy = enemy.y - by, d = dBlast || 1;
        hits.push({
          enemy,
          dmg: calcTargetDmg(spec, level, enemy),
          isBoss: enemy.type === 'boss',
          knockDx: enemy.type === 'boss' ? 0 : (dx / d) * spec.knockbackPx,
          knockDy: enemy.type === 'boss' ? 0 : (dy / d) * spec.knockbackPx,
          markDurationSec: 0
        });
      }
    }
  } else if (spec.effectType === 'nwave_corridor') {
    // SR-71A MACH 3.2 N-WAVE: Supersonic corridor forward & aft along heading
    const halfLen = (spec.corridorLength || 260) * 0.5;
    const halfW = spec.corridorHalfWidth || 92;
    tracers.push({
      x1: px - fwdX * halfLen, y1: py - fwdY * halfLen,
      x2: px + fwdX * halfLen, y2: py + fwdY * halfLen,
      color: spec.color2, width: 4.0, plane: nextPlane, life: 0.28, maxLife: 0.28, vfxStyle: spec.tracerStyle
    });
    rings.push({ x: px + fwdX * 42, y: py + fwdY * 42, color: spec.color2, startR: 14, maxR: 145, plane: nextPlane });
    rings.push({ x: px - fwdX * 42, y: py - fwdY * 42, color: spec.color, startR: 10, maxR: 115, plane: nextPlane });
    for (const { enemy, dist } of living) {
      const relX = enemy.x - px;
      const relY = enemy.y - py;
      const along = relX * fwdX + relY * fwdY;
      const across = relX * perpX + relY * perpY;
      const rPad = enemy.r || 16;
      if ((Math.abs(along) <= halfLen + rPad && Math.abs(across) <= halfW + rPad) || dist <= spec.triggerRadius + rPad) {
        const sideSign = across >= 0 ? 1 : -1;
        hits.push({
          enemy,
          dmg: calcTargetDmg(spec, level, enemy),
          isBoss: enemy.type === 'boss',
          knockDx: enemy.type === 'boss' ? 0 : perpX * sideSign * spec.knockbackPx,
          knockDy: enemy.type === 'boss' ? 0 : perpY * sideSign * spec.knockbackPx,
          markDurationSec: 0
        });
      }
    }
  } else if (spec.effectType === 'rotodome_paint') {
    // E-2C ROTODOME PAINT: Wide AWACS paint (up to 6) + CAP tracer volley (up to 4)
    rings.push({ x: px, y: py, color: spec.color, startR: 18, maxR: spec.effectRadius, plane: nextPlane });
    rings.push({ x: px, y: py, color: spec.color2, startR: 10, maxR: Math.round(spec.effectRadius * 0.62), plane: nextPlane });
    const inRange = living.filter(({ enemy, dist }) => dist <= spec.effectRadius + (enemy.r || 16));
    const maxPaint = spec.maxTargets || 6;
    const maxVolley = spec.volleyMaxTargets || 4;
    for (let i = 0; i < Math.min(maxPaint, inRange.length); i++) {
      const { enemy } = inRange[i];
      const getsVolley = i < maxVolley;
      hits.push({
        enemy,
        dmg: getsVolley ? calcTargetDmg(spec, level, enemy) : 0,
        isBoss: enemy.type === 'boss',
        knockDx: 0,
        knockDy: 0,
        markDurationSec: spec.markDurationSec
      });
      if (getsVolley) {
        tracers.push({ x1: px, y1: py, x2: enemy.x, y2: enemy.y, color: spec.color, width: 2.6, plane: enemy.plane, life: 0.20, maxLife: 0.20, vfxStyle: spec.tracerStyle });
      }
    }
  } else {
    // Radial / multi-target maneuvers: f14, f18, f35, f22, ea6b, s4, s3b, x29
    rings.push({ x: px, y: py, color: spec.color, startR: 14, maxR: spec.effectRadius, plane: nextPlane });
    rings.push({ x: px, y: py, color: spec.color2, startR: 10, maxR: Math.round(spec.effectRadius * 0.72), plane: nextPlane });

    const candidates = living.filter(({ enemy, dist }) => dist <= spec.effectRadius + (enemy.r || 16));
    const capped = spec.maxTargets > 0 ? candidates.slice(0, spec.maxTargets) : candidates;

    for (const { enemy, dist } of capped) {
      const dx = enemy.x - px;
      const dy = enemy.y - py;
      const d = dist || 1;
      let knockDx = 0;
      let knockDy = 0;
      if (enemy.type !== 'boss') {
        if (spec.knockbackPx > 0) {
          knockDx = (dx / d) * spec.knockbackPx;
          knockDy = (dy / d) * spec.knockbackPx;
        } else if (spec.pullPx > 0 && d > 58) {
          const pull = Math.min(spec.pullPx, d - 52);
          knockDx = -(dx / d) * pull;
          knockDy = -(dy / d) * pull;
        }
      }
      hits.push({
        enemy,
        dmg: calcTargetDmg(spec, level, enemy),
        isBoss: enemy.type === 'boss',
        knockDx,
        knockDy,
        markDurationSec: spec.markDurationSec || 0
      });
      if (spec.tracerStyle) {
        tracers.push({
          x1: px, y1: py, x2: enemy.x, y2: enemy.y,
          color: spec.color, width: 3.1, plane: enemy.plane,
          life: 0.22, maxLife: 0.22, vfxStyle: spec.tracerStyle
        });
      }
    }

    if (spec.sonobuoyCount > 0) {
      for (let s = 0; s < spec.sonobuoyCount; s++) {
        const side = s === 0 ? -1 : 1;
        sonobuoySpawns.push({
          x: px - fwdX * 26 + perpX * side * 30,
          y: py - fwdY * 26 + perpY * side * 30,
          life: 9.5,
          r: 98
        });
      }
    }
  }

  // 2) Enemy bullet clearing radius
  const clearedBulletIndices = [];
  if (spec.bulletClearRadius > 0 && enemyBullets && enemyBullets.length) {
    const clearSq = spec.bulletClearRadius * spec.bulletClearRadius;
    for (let i = 0; i < enemyBullets.length; i++) {
      const b = enemyBullets[i];
      if (!b) continue;
      const dx = b.x - px;
      const dy = b.y - py;
      if (dx * dx + dy * dy <= clearSq) {
        clearedBulletIndices.push(i);
      }
    }
  }

  const effectiveHits = Math.max(1, hits.length);
  return {
    triggered: true,
    spec,
    hits,
    clusterBlasts,
    sonobuoySpawns,
    clearedBulletIndices,
    playerEffects: {
      overdriveSec: spec.overdriveSec || 0,
      invulnBonusSec: spec.invulnBonusSec || 0,
      hullHeal: hits.length > 0 ? (spec.hullHealOnHit || 0) : 0,
      empJamSec: spec.empJamSec || 0,
      burnChargeBase: spec.burnChargeGain || 8,
      scoreGain: (spec.scorePerHit || 200) * effectiveHits
    },
    visuals: {
      primaryColor: spec.color,
      secondaryColor: spec.color2,
      burstKind: spec.burstKind,
      rings,
      tracers,
      screenShake: spec.screenShake || 10,
      bannerText: spec.bannerText,
      bannerClass: spec.bannerClass,
      floatingText: `${spec.name}! x${effectiveHits}`
    }
  };
}
