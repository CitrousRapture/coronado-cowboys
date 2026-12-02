// ============================================================
// LEVEL 2: STRAIT OF HORMUZ — 4 SOLO CANYON-NATIVE BOSS SYSTEMS
// ============================================================
// Pure, deterministic simulation module for Hormuz's 4 unique zone bosses:
//  - Zone 1 (hormuz_behemoth):  "GULF BEHEMOTH" Armed ULCC Super-Tanker Q-Ship
//      Paces ahead north up the Approach lane, trailing Burning Crude-Oil
//      Slicks (Hard Deck hazard) while scrambling Hinds & sweeping twin flak.
//  - Zone 2 (hormuz_sahand):    "SAHAND BARRICADE" Twin-Hull Laser-Catamaran
//      Paces through the Narrows projecting Cliff-to-Cliff Plasma Tethers into
//      both canyon walls at Hard Deck; knock out port/stbd pylons to drop its
//      central reactor shield.
//  - Zone 3 (hormuz_silkworm):  "SILKWORM SPAN" Cliff-Rail Rolling Gantry
//      Spans dynamically from Left Cliff Rim to Right Cliff Rim on mesa tracks!
//      Flank over the Angels 20 rim overhang to destroy its West & East cliff
//      bogies, or dive to Hard Deck to blast its under-slung gorge laser core.
//  - Zone 4 (hormuz_leviathan): "ISLAND ZERO" Nuclear Mobile Sea-Base
//      Colossal octagonal fortress anchored in the 360-degree Breakout Basin
//      with 4 corner bastions + rotating flaming crude rings & Silkworm storms.

import { sampleCorridorAt } from './corridorMapGen.js';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export const HORMUZ_BOSS_CONFIGS = Object.freeze({
  hormuz_behemoth: Object.freeze({
    kind: 'hormuz_behemoth',
    stageLvl: 1,
    name: 'GULF BEHEMOTH • ARMED ULCC SUPER-TANKER',
    shortName: 'GULF BEHEMOTH',
    spriteKey: 'hormuzBehemoth',
    hullW: 195,
    hullH: 430,
    drawSize: 420,
    leadAheadPx: 235,
    enrageHpRatio: 0.50,
    enrageTitle: 'CRUDE INFERNO',
    enrageBanner: '🔥 GULF BEHEMOTH ENRAGED — CRUDE OIL INFERNO! POP ANGELS 20 OR WEAVE THE SLICKS! 🔥',
    subsystems: [
      { id: 'bridge',   label: 'RADAR BRIDGE CIWS',   ox: 0,  oy: 108, r: 44, hpRatio: 0.24, prefPlane: null },
      { id: 'manifold', label: 'CRUDE OIL MANIFOLD',  ox: 0,  oy: -12, r: 48, hpRatio: 0.26, prefPlane: 0 },
      { id: 'helipad',  label: 'STERN HIND HELIPAD',  ox: 0,  oy: 168, r: 42, hpRatio: 0.22, prefPlane: 1 }
    ]
  }),
  hormuz_sahand: Object.freeze({
    kind: 'hormuz_sahand',
    stageLvl: 2,
    name: 'SAHAND BARRICADE • TWIN-HULL LASER CATAMARAN',
    shortName: 'SAHAND BARRICADE',
    spriteKey: 'hormuzSahand',
    hullW: 450,
    hullH: 420,
    drawSize: 445,
    leadAheadPx: 245,
    enrageHpRatio: 0.50,
    enrageTitle: 'NARROWS OVERLOAD',
    enrageBanner: '⚡ SAHAND BARRICADE OVERLOAD — CLIFF TETHERS SURGING! SWAP ALTITUDE TO EVADE! ⚡',
    subsystems: [
      { id: 'port_pylon', label: 'PORT TETHER PYLON',   ox: -195, oy: 45,  r: 46, hpRatio: 0.26, prefPlane: null },
      { id: 'stbd_pylon', label: 'STBD TETHER PYLON',   ox:  195, oy: 45,  r: 46, hpRatio: 0.26, prefPlane: null },
      { id: 'core',       label: 'PLASMA REACTOR CORE', ox:    0, oy: 12,  r: 52, hpRatio: 0.30, prefPlane: null }
    ]
  }),
  hormuz_silkworm: Object.freeze({
    kind: 'hormuz_silkworm',
    stageLvl: 3,
    name: 'SILKWORM SPAN • CLIFF-RAIL ROLLING GANTRY',
    shortName: 'SILKWORM SPAN',
    spriteKey: 'hormuzSilkworm',
    hullW: 760,
    hullH: 260,
    drawSize: 640,
    leadAheadPx: 255,
    enrageHpRatio: 0.50,
    enrageTitle: 'ZAGROS BARRAGE',
    enrageBanner: '🚀 SILKWORM SPAN OVERDRIVE — CLIFF RAILS RED-HOT! FLANK THE RIM AT ANGELS 20! 🚀',
    subsystems: [
      { id: 'west_bogie',     label: 'WEST CLIFF-RAIL BOGIE', ox: -360, oy: 0,  r: 56, hpRatio: 0.28, prefPlane: 1 },
      { id: 'east_bogie',     label: 'EAST CLIFF-RAIL BOGIE', ox:  360, oy: 0,  r: 56, hpRatio: 0.28, prefPlane: 1 },
      { id: 'underslung_gun', label: 'GORGE LASER CORE',      ox:    0, oy: 8,  r: 54, hpRatio: 0.28, prefPlane: 0 }
    ]
  }),
  hormuz_leviathan: Object.freeze({
    kind: 'hormuz_leviathan',
    stageLvl: 4,
    name: 'ISLAND ZERO • NUCLEAR SEA-BASE LEVIATHAN',
    shortName: 'ISLAND ZERO',
    spriteKey: 'hormuzLeviathan',
    hullW: 580,
    hullH: 580,
    drawSize: 620,
    leadAheadPx: 0,
    enrageHpRatio: 0.52,
    enrageTitle: 'GULF APOCALYPSE',
    enrageBanner: '☢ ISLAND ZERO CRITICAL — FLAMING CRUDE RINGS IGNITED! 360° FINAL ASSAULT! ☢',
    subsystems: [
      { id: 'nw_silkworm', label: 'NW SILKWORM SILOS',  ox: -158, oy: -152, r: 52, hpRatio: 0.19, prefPlane: null },
      { id: 'ne_flak',     label: 'NE COMMAND FLAK',    ox:  158, oy: -152, r: 52, hpRatio: 0.19, prefPlane: null },
      { id: 'sw_crane_aa', label: 'SW CRANE BATTERY',   ox: -158, oy:  152, r: 52, hpRatio: 0.19, prefPlane: null },
      { id: 'se_hangar',   label: 'SE JET LAUNCH DECK', ox:  158, oy:  152, r: 52, hpRatio: 0.19, prefPlane: null }
    ]
  })
});

export function getHormuzBossKindForZone(stageLvl) {
  if (stageLvl === 1) return 'hormuz_behemoth';
  if (stageLvl === 2) return 'hormuz_sahand';
  if (stageLvl === 3) return 'hormuz_silkworm';
  return 'hormuz_leviathan';
}

export function initHormuzBossState(bossObj, kind, corridor = null) {
  const cfg = HORMUZ_BOSS_CONFIGS[kind] || HORMUZ_BOSS_CONFIGS.hormuz_behemoth;
  const maxHp = Math.max(400, bossObj.maxHp || bossObj.hp || 1800);

  bossObj.isHormuzBoss = true;
  bossObj.hormuzKind = cfg.kind;
  bossObj.dualPlaneTarget = true; // Engageable from BOTH Hard Deck & Angels 20!
  bossObj.isSurface = false;
  bossObj.isNaval = cfg.kind === 'hormuz_behemoth' || cfg.kind === 'hormuz_sahand';
  bossObj.r = Math.max(bossObj.r || 95, Math.round(Math.min(cfg.hullW, cfg.hullH) * 0.42));
  bossObj.angle = -Math.PI * 0.5;

  const subsystems = cfg.subsystems.map((s) => {
    const subHp = Math.max(90, Math.round(maxHp * s.hpRatio));
    return {
      id: s.id,
      label: s.label,
      ox: s.ox,
      oy: s.oy,
      r: s.r,
      prefPlane: s.prefPlane,
      hp: subHp,
      maxHp: subHp,
      alive: true,
      hitFlash: 0,
      wx: bossObj.x + s.ox,
      wy: bossObj.y + s.oy
    };
  });

  bossObj.hzSys = {
    kind: cfg.kind,
    cfg,
    phase: 1,
    enraged: false,
    time: 0,
    swayPhase: 0,
    attackTimer: 1.35,
    attackSeq: 0,
    escortTimer: 4.5,
    slickTimer: 0.85,
    hazardDamageCd: 0,
    // Dynamic canyon span bounds (used by Sahand plasma tethers & Silkworm cliff-rail bogies!)
    leftWallX: bossObj.x - 420,
    rightWallX: bossObj.x + 420,
    spanWidth: cfg.hullW,
    // Active environmental hazards rendered & checked every frame:
    oilSlicks: [],         // Zone 1 Behemoth burning crude patches { x, y, r, life, maxLife }
    tetherActive: true,    // Zone 2 Sahand port/stbd cliff plasma tethers (Hard Deck hazard)
    tetherPulsePhase: 0,
    gorgeBeamAngle: 0,     // Zone 3 Silkworm sweeping Hard Deck gorge laser beam
    gorgeBeamActive: false,
    gorgeBeamTimer: 0,
    apocalypseRingAngle: 0, // Zone 4 Island Zero rotating 4-sector flaming crude rings
    subsystems
  };

  syncHormuzSubsystems(bossObj, corridor);
  return bossObj.hzSys;
}

export function getAliveHormuzSubsystems(bossObj) {
  if (!bossObj || !bossObj.hzSys) return [];
  return bossObj.hzSys.subsystems.filter((s) => s.alive && s.hp > 0);
}

/**
 * Finds the closest alive Hormuz boss subsystem within `sub.r + maxDist` of `(x, y)`,
 * applying a slight tiebreak bonus when `sub.prefPlane === preferredPlane`.
 */
export function findHormuzSubsystemAt(bossObj, x, y, maxDist = Infinity, preferredPlane = null) {
  if (!bossObj || !bossObj.hzSys || !Array.isArray(bossObj.hzSys.subsystems)) return null;
  const subs = bossObj.hzSys.subsystems;
  const limitPad = Number.isFinite(maxDist) ? maxDist : Infinity;
  let best = null;
  let bestScore = Infinity;

  for (let i = 0; i < subs.length; i++) {
    const sub = subs[i];
    if (!sub || !sub.alive || sub.hp <= 0) continue;
    const dist = Math.hypot(x - sub.wx, y - sub.wy);
    if (!Number.isFinite(dist)) continue;
    if (dist > (sub.r || 0) + limitPad) continue;
    const planeBonus = (preferredPlane !== null && preferredPlane !== undefined && sub.prefPlane === preferredPlane)
      ? 16
      : 0;
    const score = dist - planeBonus;
    if (score < bestScore) {
      bestScore = score;
      best = sub;
    }
  }
  return best;
}

export function syncHormuzSubsystems(bossObj, corridor = null) {
  if (!bossObj || !bossObj.hzSys) return;
  const sys = bossObj.hzSys;
  if (corridor) {
    const sp = sampleCorridorAt(corridor, bossObj.x, bossObj.y);
    sys.leftWallX = sp.leftX;
    sys.rightWallX = sp.rightX;
    if (sys.kind === 'hormuz_silkworm') {
      // Bolt West & East rail bogies directly onto the left & right sandstone cliff rims!
      const rimPad = 82;
      const westX = sp.leftX - rimPad;
      const eastX = sp.rightX + rimPad;
      bossObj.x = (westX + eastX) * 0.5;
      sys.spanWidth = Math.max(540, eastX - westX + 120);
      const halfSpan = (eastX - westX) * 0.5;
      for (let i = 0; i < sys.subsystems.length; i++) {
        const sub = sys.subsystems[i];
        if (sub.id === 'west_bogie') sub.ox = -halfSpan;
        else if (sub.id === 'east_bogie') sub.ox = halfSpan;
      }
    }
  }

  for (let i = 0; i < sys.subsystems.length; i++) {
    const sub = sys.subsystems[i];
    sub.wx = bossObj.x + sub.ox;
    sub.wy = bossObj.y + sub.oy;
  }
}

/**
 * Resolves weapon hits against a Hormuz multi-part boss:
 * - Hits matching an alive subsystem damage both that subsystem AND the boss hull.
 * - Altitude synergy bonuses reward using the right altitude for each canyon boss!
 * - Sahand central core takes reduced armor damage while BOTH outer pylons still stand.
 * - Island Zero central reactor takes reduced armor damage while corner bastions still stand.
 */
export function resolveHormuzBossHit(bossObj, {
  hitX = null,
  hitY = null,
  hitRadius = 24,
  dmg = 10,
  playerPlane = 1
} = {}) {
  const out = {
    hitSubsystem: null,
    destroyedSubsystem: null,
    appliedDmg: 0,
    armored: false,
    triggeredEnrage: false
  };
  if (!bossObj || !bossObj.hzSys || bossObj.hp <= 0) return out;
  const sys = bossObj.hzSys;
  const hx = hitX !== null && hitX !== undefined ? hitX : bossObj.x;
  const hy = hitY !== null && hitY !== undefined ? hitY : bossObj.y;

  // Find closest alive subsystem within hit reach
  let targetSub = null;
  let bestDist = Infinity;
  for (let i = 0; i < sys.subsystems.length; i++) {
    const sub = sys.subsystems[i];
    if (!sub.alive || sub.hp <= 0) continue;
    const d = Math.hypot(hx - sub.wx, hy - sub.wy);
    if (d <= sub.r + hitRadius + 18 && d < bestDist) {
      bestDist = d;
      targetSub = sub;
    }
  }

  // Compute damage multiplier (altitude synergy + shield protection)
  let mult = 1.0;
  if (targetSub) {
    if (targetSub.prefPlane !== null && playerPlane === targetSub.prefPlane) {
      mult = 1.25; // Bonus damage for engaging subsystem on its tactical altitude!
    }
    if (sys.kind === 'hormuz_sahand' && targetSub.id === 'core') {
      const pylonsAlive = sys.subsystems.filter(s => s.alive && (s.id === 'port_pylon' || s.id === 'stbd_pylon')).length;
      if (pylonsAlive >= 2) {
        mult *= 0.35;
        out.armored = true;
      }
    }
    const subDmg = Math.max(1, Math.round(dmg * mult));
    targetSub.hp = Math.max(0, targetSub.hp - subDmg);
    targetSub.hitFlash = 0.16;
    out.hitSubsystem = targetSub;
    if (targetSub.hp <= 0) {
      targetSub.alive = false;
      out.destroyedSubsystem = targetSub;
    }
    out.appliedDmg = subDmg;
  } else {
    // Direct hull / core hit
    const aliveSubs = getAliveHormuzSubsystems(bossObj);
    if (sys.kind === 'hormuz_leviathan' && aliveSubs.length > 0) {
      // Corner bastions shield Island Zero's central nuclear derrick until knocked down
      mult = 0.42;
      out.armored = true;
    } else if (sys.kind === 'hormuz_sahand') {
      const pylonsAlive = aliveSubs.filter(s => s.id === 'port_pylon' || s.id === 'stbd_pylon').length;
      if (pylonsAlive >= 2) {
        mult = 0.45;
        out.armored = true;
      }
    } else if (sys.kind === 'hormuz_behemoth' && playerPlane === 0) {
      mult = 1.15; // Low-altitude Hard Deck waterline strafing bonus!
    }
    out.appliedDmg = Math.max(1, Math.round(dmg * mult));
  }

  bossObj.hp = Math.max(0, bossObj.hp - out.appliedDmg);
  bossObj.hitFlash = 0.12;

  // Trigger Phase 2 Enrage at HP threshold or once all subsystems are blown out!
  const aliveAfter = getAliveHormuzSubsystems(bossObj);
  if (!sys.enraged && bossObj.hp > 0 && (bossObj.hp <= bossObj.maxHp * sys.cfg.enrageHpRatio || aliveAfter.length === 0)) {
    sys.enraged = true;
    sys.phase = 2;
    bossObj.bossPhase = 2;
    out.triggeredEnrage = true;
  }

  return out;
}

function pushBossBullet(bullets, x, y, vx, vy, plane, color, r = 5.5, dmg = 11, ordnanceKind = null) {
  if (!bullets) return;
  bullets.push({
    x, y, vx, vy,
    plane,
    r,
    dmg,
    color,
    life: 4.5,
    fromBoss: true,
    ordnanceKind
  });
}

/**
 * Steps Hormuz canyon boss movement, pacing, subsystem attacks, escorts,
 * and unique canyon environmental hazards (burning crude slicks, cliff-to-cliff
 * plasma tethers, gorge laser sweeper, and Breakout Basin flaming oil rings).
 */
export function stepHormuzBossBehavior(bossObj, {
  dt = 0.016,
  player,
  corridor = null,
  holdY = null,
  enemies = [],
  enemyBullets = [],
  onSpawnEscort = null,
  onEnrage = null,
  onHazardDamage = null
} = {}) {
  const out = { hazardHit: false, hazardLabel: null, hazardDmg: 0 };
  if (!bossObj || !bossObj.hzSys || bossObj.hp <= 0 || !player) return out;
  const safeDt = Math.max(0, Math.min(0.1, Number.isFinite(dt) ? dt : 0.016));
  const sys = bossObj.hzSys;
  sys.time += safeDt;
  sys.swayPhase += safeDt * (sys.enraged ? 1.45 : 0.95);
  if (sys.hazardDamageCd > 0) sys.hazardDamageCd = Math.max(0, sys.hazardDamageCd - safeDt);

  for (let i = 0; i < sys.subsystems.length; i++) {
    if (sys.subsystems[i].hitFlash > 0) {
      sys.subsystems[i].hitFlash = Math.max(0, sys.subsystems[i].hitFlash - safeDt);
    }
  }

  // Trigger enrage callback if crossed via external DoT/AoE
  if (!sys.enraged && bossObj.hp <= bossObj.maxHp * sys.cfg.enrageHpRatio) {
    sys.enraged = true;
    sys.phase = 2;
    bossObj.bossPhase = 2;
    if (typeof onEnrage === 'function') onEnrage(bossObj, sys.cfg);
  }

  // ------------------------------------------------------------
  // 1. CANYON-NATIVE MOVEMENT & PACING
  // ------------------------------------------------------------
  if (sys.kind === 'hormuz_leviathan') {
    // Zone 4 Island Zero: massive fortress anchored in the wide 360-degree Breakout Basin
    const anchorX = corridor ? corridor.breakoutCenterX : bossObj.x;
    const anchorY = corridor ? corridor.breakoutCenterY : bossObj.y;
    const targetX = anchorX + Math.sin(sys.swayPhase * 0.45) * 95;
    const targetY = anchorY + Math.cos(sys.swayPhase * 0.35) * 75;
    bossObj.x += (targetX - bossObj.x) * Math.min(1, safeDt * 1.6);
    bossObj.y += (targetY - bossObj.y) * Math.min(1, safeDt * 1.6);
    bossObj.angle = -Math.PI * 0.5;
  } else {
    // Zones 1-3 Trench Run Bosses: pace dynamically AHEAD of the jet moving North!
    // Clamp north boundary cleanly inside the boss's own zone (around holdY - 220 when a zone gate exists)
    const stageLvl = bossObj.bossStageLvl || sys.cfg.stageLvl;
    const zoneGate = corridor && corridor.zoneBossGates ? corridor.zoneBossGates[stageLvl] : null;
    const resolvedHoldY = Number.isFinite(holdY)
      ? holdY
      : (zoneGate && Number.isFinite(zoneGate.holdY) ? zoneGate.holdY : null);

    let maxNorthY = player.y - 320;
    if (resolvedHoldY !== null) {
      maxNorthY = resolvedHoldY - 220;
    } else if (corridor) {
      const zb = corridor.zoneBreaks;
      const totalNorth = Number.isFinite(corridor.endY) ? -corridor.endY : 44000;
      if (zb && stageLvl === 1 && Number.isFinite(zb.z2StartU)) {
        maxNorthY = -zb.z2StartU * totalNorth + 460;
      } else if (zb && stageLvl === 2 && Number.isFinite(zb.z3StartU)) {
        maxNorthY = -zb.z3StartU * totalNorth + 460;
      } else if (Number.isFinite(corridor.breakoutEntryY)) {
        maxNorthY = corridor.breakoutEntryY + 460;
      }
    }
    const desiredY = Math.max(maxNorthY, player.y - sys.cfg.leadAheadPx);
    bossObj.y += (desiredY - bossObj.y) * Math.min(1, safeDt * 5.2);

    const sp = corridor ? sampleCorridorAt(corridor, bossObj.x, bossObj.y) : null;
    if (sys.kind === 'hormuz_silkworm') {
      // Silkworm Span stays centered directly across left & right cliff lips
      bossObj.x = sp ? sp.cx : bossObj.x;
    } else if (sp) {
      // Steer water-bound warships cleanly into the widest open water chute clear of braided islands!
      let laneCenter = sp.cx;
      let laneHalf = sp.halfWidth;
      if (sp.islands && sp.islands.length > 0) {
        const sorted = sp.islands.slice().sort((a, b) => a.x - b.x);
        const gaps = [];
        let cursorL = sp.leftX;
        for (let k = 0; k < sorted.length; k++) {
          const islL = sorted[k].x - sorted[k].halfW;
          const islR = sorted[k].x + sorted[k].halfW;
          if (islL > cursorL) gaps.push({ l: cursorL, r: islL });
          cursorL = Math.max(cursorL, islR);
        }
        if (sp.rightX > cursorL) gaps.push({ l: cursorL, r: sp.rightX });
        let bestGap = null;
        for (let g = 0; g < gaps.length; g++) {
          if (!bestGap || (gaps[g].r - gaps[g].l) > (bestGap.r - bestGap.l)) bestGap = gaps[g];
        }
        if (bestGap) {
          laneCenter = (bestGap.l + bestGap.r) * 0.5;
          laneHalf = (bestGap.r - bestGap.l) * 0.5;
        }
      }
      const swayFrac = sys.kind === 'hormuz_behemoth' ? 0.36 : 0.20;
      const swayRange = Math.max(20, Math.min(laneHalf * swayFrac, Math.max(20, laneHalf - 95)));
      const targetX = laneCenter + Math.sin(sys.swayPhase) * swayRange;
      bossObj.x += (targetX - bossObj.x) * Math.min(1, safeDt * 4.2);
    }
    bossObj.angle = -Math.PI * 0.5;
  }

  syncHormuzSubsystems(bossObj, corridor);

  const subById = (id) => sys.subsystems.find((s) => s.id === id);

  // ------------------------------------------------------------
  // 2. BOSS-SPECIFIC CANYON HAZARDS & SIGNATURE WEAPONS
  // ------------------------------------------------------------
  if (sys.kind === 'hormuz_behemoth') {
    // ZONE 1: Burning Crude-Oil Slicks trailing behind the super-tanker on Hard Deck!
    const manifold = subById('manifold');
    const slickCadence = sys.enraged ? 0.46 : (manifold && manifold.alive ? 0.78 : 1.35);
    sys.slickTimer -= safeDt;
    if (sys.slickTimer <= 0) {
      sys.slickTimer = slickCadence;
      const offsets = sys.enraged ? [-68, 68] : [0];
      for (let oi = 0; oi < offsets.length; oi++) {
        sys.oilSlicks.push({
          x: bossObj.x + offsets[oi] + (Math.sin(sys.time * 5 + oi) * 18),
          y: bossObj.y + 185,
          r: sys.enraged ? 62 : 52,
          life: 5.2,
          maxLife: 5.2
        });
      }
      if (sys.oilSlicks.length > 18) sys.oilSlicks.splice(0, sys.oilSlicks.length - 18);
    }
    for (let si = sys.oilSlicks.length - 1; si >= 0; si--) {
      const sl = sys.oilSlicks[si];
      sl.life -= safeDt;
      if (sl.life <= 0) {
        sys.oilSlicks.splice(si, 1);
        continue;
      }
      // Hard Deck hazard check (Angels 20 flies cleanly over burning crude!)
      if (player.plane === 0 && sys.hazardDamageCd <= 0) {
        const d = Math.hypot(player.x - sl.x, player.y - sl.y);
        if (d < sl.r + (player.r || 18) * 0.7) {
          sys.hazardDamageCd = 0.65;
          out.hazardHit = true;
          out.hazardLabel = '🔥 CRUDE OIL FIRE!';
          out.hazardDmg = 14;
          if (typeof onHazardDamage === 'function') onHazardDamage(out);
        }
      }
    }

    // Main guns & SAM bursts
    sys.attackTimer -= safeDt;
    if (sys.attackTimer <= 0) {
      sys.attackTimer = sys.enraged ? 1.15 : 1.65;
      sys.attackSeq++;
      const bridge = subById('bridge');
      const aimAng = Math.atan2(player.y - bossObj.y, player.x - bossObj.x);
      const fanCount = sys.enraged ? 7 : (bridge && bridge.alive ? 5 : 3);
      for (let k = 0; k < fanCount; k++) {
        const spread = (k - (fanCount - 1) * 0.5) * 0.19;
        const spd = sys.enraged ? 280 : 235;
        const targetPlane = (k % 2 === 0) ? 0 : 1;
        pushBossBullet(
          enemyBullets,
          bossObj.x,
          bossObj.y + 85,
          Math.cos(aimAng + spread) * spd,
          Math.sin(aimAng + spread) * spd,
          targetPlane,
          targetPlane === 0 ? '#fb923c' : '#fde047',
          5.8,
          10,
          'flak'
        );
      }
    }

    // Stern helipad scrambles Hind gunships
    const helipad = subById('helipad');
    if (helipad && helipad.alive && typeof onSpawnEscort === 'function') {
      sys.escortTimer -= safeDt;
      if (sys.escortTimer <= 0) {
        sys.escortTimer = sys.enraged ? 6.5 : 9.0;
        const activeEscorts = enemies.filter((en) => en.type !== 'boss' && en.hp > 0).length;
        if (activeEscorts < 6) {
          onSpawnEscort({ x: helipad.wx, y: helipad.wy, plane: 1, type: 'hind' });
        }
      }
    }
  } else if (sys.kind === 'hormuz_sahand') {
    // ZONE 2: Cliff-to-Cliff Plasma Tether Beams at Hard Deck from port & stbd pylons!
    const portPylon = subById('port_pylon');
    const stbdPylon = subById('stbd_pylon');
    sys.tetherPulsePhase += safeDt * (sys.enraged ? 3.2 : 1.8);
    // In Phase 2, tethers surge rhythmically; in Phase 1, active whenever their pylon stands
    const surgeOn = !sys.enraged || Math.sin(sys.tetherPulsePhase) > -0.35;
    sys.tetherActive = surgeOn && Boolean((portPylon && portPylon.alive) || (stbdPylon && stbdPylon.alive));

    if (sys.tetherActive && player.plane === 0 && sys.hazardDamageCd <= 0) {
      const beamY = bossObj.y + 45;
      if (Math.abs(player.y - beamY) < 28) {
        const hitPort = portPylon && portPylon.alive && player.x <= portPylon.wx && player.x >= sys.leftWallX - 20;
        const hitStbd = stbdPylon && stbdPylon.alive && player.x >= stbdPylon.wx && player.x <= sys.rightWallX + 20;
        if (hitPort || hitStbd) {
          sys.hazardDamageCd = 0.72;
          out.hazardHit = true;
          out.hazardLabel = '⚡ PLASMA TETHER HIT!';
          out.hazardDmg = 18;
          if (typeof onHazardDamage === 'function') onHazardDamage(out);
        }
      }
    }

    // Twin-pontoon SAM & central plasma volleys
    sys.attackTimer -= safeDt;
    if (sys.attackTimer <= 0) {
      sys.attackTimer = sys.enraged ? 1.05 : 1.50;
      sys.attackSeq++;
      const aimAng = Math.atan2(player.y - bossObj.y, player.x - bossObj.x);
      // Alternating high-altitude flak curtains (force dive to Hard Deck center gap!) & aimed plasma
      if (sys.attackSeq % 2 === 0) {
        const count = sys.enraged ? 8 : 6;
        for (let k = 0; k < count; k++) {
          const frac = (k / Math.max(1, count - 1)) * 2 - 1;
          pushBossBullet(
            enemyBullets,
            bossObj.x + frac * 185,
            bossObj.y + 60,
            frac * 55,
            sys.enraged ? 285 : 240,
            1, // Angels 20 flak curtain!
            '#38bdf8',
            6.2,
            11,
            'plasma'
          );
        }
      } else {
        const n = sys.enraged ? 6 : 4;
        for (let k = 0; k < n; k++) {
          const spread = (k - (n - 1) * 0.5) * 0.22;
          const spd = sys.enraged ? 305 : 255;
          pushBossBullet(
            enemyBullets,
            bossObj.x,
            bossObj.y + 24,
            Math.cos(aimAng + spread) * spd,
            Math.sin(aimAng + spread) * spd,
            player.plane === 2 ? 1 : player.plane,
            '#fbbf24',
            6.0,
            11,
            'plasma'
          );
        }
      }
    }
  } else if (sys.kind === 'hormuz_silkworm') {
    // ZONE 3: Cliff-Rail Rolling Weapons Gantry with sweeping Gorge Laser + Silkworm volleys!
    const coreGun = subById('underslung_gun');
    sys.gorgeBeamTimer += safeDt;
    const cycle = sys.gorgeBeamTimer % (sys.enraged ? 4.2 : 5.4);
    sys.gorgeBeamActive = Boolean(coreGun && coreGun.alive && cycle > 1.8 && cycle < 3.6);
    sys.gorgeBeamAngle = Math.PI * 0.5 + Math.sin(sys.time * (sys.enraged ? 2.4 : 1.55)) * 0.52;

    // Sweeping Hard Deck Gorge Laser collision check
    if (sys.gorgeBeamActive && player.plane === 0 && sys.hazardDamageCd <= 0) {
      const bx = Math.cos(sys.gorgeBeamAngle);
      const by = Math.sin(sys.gorgeBeamAngle);
      const dx = player.x - bossObj.x;
      const dy = player.y - (bossObj.y + 12);
      const proj = dx * bx + dy * by;
      if (proj > 30 && proj < 620) {
        const perpDist = Math.abs(dx * (-by) + dy * bx);
        if (perpDist < 26) {
          sys.hazardDamageCd = 0.65;
          out.hazardHit = true;
          out.hazardLabel = '☢ GORGE LASER HIT!';
          out.hazardDmg = 18;
          if (typeof onHazardDamage === 'function') onHazardDamage(out);
        }
      }
    }

    // Silkworm Anti-Ship Missile salvos launched straight down the gorge + from cliff bogies
    sys.attackTimer -= safeDt;
    if (sys.attackTimer <= 0) {
      sys.attackTimer = sys.enraged ? 0.95 : 1.40;
      sys.attackSeq++;
      const westB = subById('west_bogie');
      const eastB = subById('east_bogie');
      // High-speed Silkworm cruise salvos down the gorge lanes
      const lanes = sys.enraged ? [-220, -110, 0, 110, 220] : [-170, 0, 170];
      for (let li = 0; li < lanes.length; li++) {
        const lx = bossObj.x + lanes[li];
        const planeBit = (li + sys.attackSeq) % 2;
        pushBossBullet(
          enemyBullets,
          lx,
          bossObj.y + 42,
          Math.sin(sys.time + li) * 28,
          sys.enraged ? 340 : 285,
          planeBit,
          planeBit === 0 ? '#f97316' : '#f43f5e',
          6.8,
          12,
          'silkworm'
        );
      }
      // Cliff-rim bogies fire angled flak inward at Angels 20 rim-flankers!
      for (const bogie of [westB, eastB]) {
        if (!bogie || !bogie.alive) continue;
        const bAng = Math.atan2(player.y - bogie.wy, player.x - bogie.wx);
        pushBossBullet(enemyBullets, bogie.wx, bogie.wy, Math.cos(bAng) * 265, Math.sin(bAng) * 265, 1, '#fde047', 5.8, 11, 'flak');
      }
    }
  } else if (sys.kind === 'hormuz_leviathan') {
    // ZONE 4: Island Zero Nuclear Mobile Sea-Base — 360-degree Breakout Basin finale!
    sys.apocalypseRingAngle += safeDt * (sys.enraged ? 0.85 : 0.42);

    // Phase 2 Rotating Flaming Crude-Oil Spokes across the Breakout Basin water (Hard Deck hazard!)
    if (sys.enraged && player.plane === 0 && sys.hazardDamageCd <= 0) {
      const dx = player.x - bossObj.x;
      const dy = player.y - bossObj.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 250 && dist < 880) {
        const pAng = Math.atan2(dy, dx);
        for (let sp = 0; sp < 4; sp++) {
          const spokeAng = sys.apocalypseRingAngle + sp * (Math.PI * 0.5);
          let diff = pAng - spokeAng;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) < 0.14) {
            sys.hazardDamageCd = 0.65;
            out.hazardHit = true;
            out.hazardLabel = '🔥 CRUDE RING INFERNO!';
            out.hazardDmg = 18;
            if (typeof onHazardDamage === 'function') onHazardDamage(out);
            break;
          }
        }
      }
    }

    // 360-degree Bastion & Spiral Silkworm Barrages
    sys.attackTimer -= safeDt;
    if (sys.attackTimer <= 0) {
      sys.attackTimer = sys.enraged ? 0.88 : 1.32;
      sys.attackSeq++;
      const aliveSubs = getAliveHormuzSubsystems(bossObj);
      if (sys.attackSeq % 2 === 0 || aliveSubs.length === 0) {
        // 360-degree spiral ring from central nuclear derrick reactor!
        const spokes = sys.enraged ? 12 : 8;
        const baseRot = sys.time * 0.9;
        for (let k = 0; k < spokes; k++) {
          const a = baseRot + (Math.PI * 2 * k) / spokes;
          const spd = sys.enraged ? 285 : 235;
          const pl = k % 2;
          pushBossBullet(
            enemyBullets,
            bossObj.x + Math.cos(a) * 90,
            bossObj.y + Math.sin(a) * 90,
            Math.cos(a) * spd,
            Math.sin(a) * spd,
            pl,
            pl === 0 ? '#fb923c' : '#f43f5e',
            6.5,
            12,
            'silkworm'
          );
        }
      } else {
        // Each living bastion quadrant fires an aimed burst at the player
        for (let si = 0; si < aliveSubs.length; si++) {
          const sub = aliveSubs[si];
          const a = Math.atan2(player.y - sub.wy, player.x - sub.wx);
          const pl = (si % 2 === 0) ? 1 : 0;
          for (let j = -1; j <= 1; j++) {
            const ang = a + j * 0.16;
            pushBossBullet(
              enemyBullets,
              sub.wx,
              sub.wy,
              Math.cos(ang) * 260,
              Math.sin(ang) * 260,
              pl,
              pl === 0 ? '#fde047' : '#38bdf8',
              5.8,
              11,
              'plasma'
            );
          }
        }
      }
    }

    // SE Jet Launch Deck scrambles supersonic interceptors inside the Breakout Basin!
    const hangar = subById('se_hangar');
    if (hangar && hangar.alive && typeof onSpawnEscort === 'function') {
      sys.escortTimer -= safeDt;
      if (sys.escortTimer <= 0) {
        sys.escortTimer = sys.enraged ? 5.5 : 8.2;
        const activeEscorts = enemies.filter((en) => en.type !== 'boss' && en.hp > 0).length;
        if (activeEscorts < 7) {
          onSpawnEscort({ x: hangar.wx, y: hangar.wy, plane: 1, type: 'mig' });
        }
      }
    }
  }

  return out;
}
