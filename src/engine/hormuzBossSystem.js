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

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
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
    enrageBanner: '🔥 GULF BEHEMOTH ENRAGED: CRUDE OIL INFERNO! POP ANGELS 20 OR WEAVE THE SLICKS! 🔥',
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
    enrageBanner: '⚡ SAHAND BARRICADE OVERLOAD: CLIFF TETHERS SURGING! SWAP ALTITUDE TO EVADE! ⚡',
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
    enrageBanner: '🚀 SILKWORM SPAN OVERDRIVE: CLIFF RAILS RED-HOT! FLANK THE RIM AT ANGELS 20! 🚀',
    subsystems: [
      { id: 'west_bogie',     label: 'WEST CLIFF-RAIL BOGIE', ox: -360, oy: 0,  r: 56, hpRatio: 0.28, prefPlane: 1 },
      { id: 'east_bogie',     label: 'EAST CLIFF-RAIL BOGIE', ox:  360, oy: 0,  r: 56, hpRatio: 0.28, prefPlane: 1 },
      { id: 'underslung_gun', label: 'GORGE LASER CORE',      ox:    0, oy: 8,  r: 54, hpRatio: 0.28, prefPlane: 0 }
    ]
  }),
  hormuz_leviathan: Object.freeze({
    kind: 'hormuz_leviathan',
    stageLvl: 4,
    name: 'ISLAND ZERO • MEGA OIL PLATFORM FORTRESS',
    shortName: 'ISLAND ZERO',
    spriteKey: 'hormuzLeviathan',
    wreckSpriteKey: 'hormuzLeviathanWreck',
    hullW: 600,
    hullH: 600,
    drawSize: 640,
    leadAheadPx: 0,
    enrageHpRatio: 0.65,
    phase2HpRatio: 0.65,
    phase3HpRatio: 0.32,
    enrageTitle: 'DECK RUPTURE',
    phase2Title: 'DECK RUPTURE & CRUDE INFERNO',
    phase3Title: 'CORE MELTDOWN OVERDRIVE',
    enrageBanner: '🔥 PHASE 2: DECK RUPTURE! CRUDE GEYSERS & SWEEP LASERS ONLINE! STRIKE THE EXPOSED MANIFOLDS! 🔥',
    phase2Banner: '🔥 PHASE 2: DECK RUPTURE! CRUDE GEYSERS & SWEEP LASERS ONLINE! STRIKE THE EXPOSED MANIFOLDS! 🔥',
    phase3Banner: '☢ PHASE 3: CORE MELTDOWN OVERDRIVE! REACTOR EXPOSED ON ALL ALTITUDES! WATCH THE SHOCKWAVE! ☢',
    subsystems: [
      { id: 'nw_ciws', label: 'NW CIWS DERRICK TURRET',  ox: -162, oy: -154, r: 54, hpRatio: 0.088, prefPlane: 0, turretKind: 'ciws' },
      { id: 'ne_sam',  label: 'NE SAM DERRICK BATTERY',  ox:  162, oy: -154, r: 54, hpRatio: 0.088, prefPlane: 1, turretKind: 'sam' },
      { id: 'sw_sam',  label: 'SW SAM DERRICK BATTERY',  ox: -162, oy:  154, r: 54, hpRatio: 0.088, prefPlane: 1, turretKind: 'sam' },
      { id: 'se_ciws', label: 'SE CIWS HELIPAD TURRET',  ox:  162, oy:  154, r: 54, hpRatio: 0.088, prefPlane: 0, turretKind: 'ciws' }
    ],
    conduits: [
      { id: 'west_manifold', label: 'WEST CRUDE MANIFOLD', ox: -98, oy: 0, r: 44, hpRatio: 0.14, prefPlane: null },
      { id: 'east_manifold', label: 'EAST POWER CONDUIT',  ox:  98, oy: 0, r: 44, hpRatio: 0.14, prefPlane: null }
    ],
    flareStacks: [
      { id: 'west_flare', ox: -258, oy: -52 },
      { id: 'east_flare', ox:  258, oy: -52 }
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
  bossObj.bossPhase = 1;

  const subsystems = cfg.subsystems.map((s) => {
    const subHp = Math.max(90, Math.round(maxHp * s.hpRatio));
    return {
      id: s.id,
      label: s.label,
      ox: s.ox,
      oy: s.oy,
      r: s.r,
      prefPlane: s.prefPlane,
      turretKind: s.turretKind || null,
      turretAimAngle: Math.PI * 0.5,
      hp: subHp,
      maxHp: subHp,
      alive: true,
      hitFlash: 0,
      wx: bossObj.x + s.ox,
      wy: bossObj.y + s.oy
    };
  });

  const conduits = (cfg.conduits || []).map((c) => {
    const cHp = Math.max(120, Math.round(maxHp * c.hpRatio));
    return {
      id: c.id,
      label: c.label,
      ox: c.ox,
      oy: c.oy,
      r: c.r,
      prefPlane: c.prefPlane,
      hp: cHp,
      maxHp: cHp,
      alive: true,
      exposed: false,
      hitFlash: 0,
      wx: bossObj.x + c.ox,
      wy: bossObj.y + c.oy
    };
  });

  const flareStacks = (cfg.flareStacks || []).map((fl) => ({
    id: fl.id,
    ox: fl.ox,
    oy: fl.oy,
    wx: bossObj.x + fl.ox,
    wy: bossObj.y + fl.oy
  }));

  const flameGeysers = cfg.kind === 'hormuz_leviathan'
    ? [
        { id: 'geyser_nw', ox: -68, oy: -68, phaseOff: 0.0, active: false, intensity: 0, wx: bossObj.x - 68, wy: bossObj.y - 68 },
        { id: 'geyser_ne', ox:  68, oy: -68, phaseOff: 1.5, active: false, intensity: 0, wx: bossObj.x + 68, wy: bossObj.y - 68 },
        { id: 'geyser_sw', ox: -68, oy:  68, phaseOff: 3.0, active: false, intensity: 0, wx: bossObj.x - 68, wy: bossObj.y + 68 },
        { id: 'geyser_se', ox:  68, oy:  68, phaseOff: 4.5, active: false, intensity: 0, wx: bossObj.x + 68, wy: bossObj.y + 68 }
      ]
    : [];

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
    shieldHitFlash: 0,
    phaseTransitionFlash: 0,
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
    // Zone 4 Mega Oil Platform Fortress 3-phase systems:
    apocalypseRingAngle: 0,
    deckRuptured: false,
    coreExposed: false,
    flareBlowout: false,
    flareStacks,
    conduits,
    flameGeysers,
    oilRings: [],          // Phase 2/3 expanding drifting burning oil-slick rings
    oilRingTimer: 2.2,
    sweepBeams: {
      state: 'idle',       // 'idle' | 'charging' | 'sweeping'
      timer: 0,
      cooldownDuration: 1.35,
      chargeDuration: 1.20,
      sweepDuration: 2.65,
      chargeProgress: 0,
      angle: 0.35,
      sweepDir: 1,
      range: 860,
      beams: [
        { offsetRad: 0, plane: 0, color: '#fb923c' },
        { offsetRad: Math.PI, plane: 1, color: '#38bdf8' }
      ]
    },
    meltdownPulse: {
      state: 'idle',       // 'idle' | 'charging' | 'expanding'
      timer: 0,
      cooldownDuration: 1.65,
      chargeDuration: 1.25,
      expandDuration: 1.45,
      chargeProgress: 0,
      radius: 110,
      maxRadius: 960,
      pulseCount: 0
    },
    lastShockwave: null,
    pendingShockwaves: [],
    subsystems
  };

  syncHormuzSubsystems(bossObj, corridor);
  return bossObj.hzSys;
}

export function getAliveHormuzSubsystems(bossObj) {
  if (!bossObj || !bossObj.hzSys) return [];
  return bossObj.hzSys.subsystems.filter((s) => s.alive && s.hp > 0);
}

export function getExposedHormuzConduits(bossObj) {
  if (!bossObj || !bossObj.hzSys || !Array.isArray(bossObj.hzSys.conduits)) return [];
  return bossObj.hzSys.conduits.filter((c) => c.exposed && c.alive && c.hp > 0);
}

/**
 * Finds the closest alive Hormuz boss subsystem (or Phase 2 exposed conduit) within `sub.r + maxDist` of `(x, y)`,
 * applying a slight tiebreak bonus when `sub.prefPlane === preferredPlane`.
 */
export function findHormuzSubsystemAt(bossObj, x, y, maxDist = Infinity, preferredPlane = null) {
  if (!bossObj || !bossObj.hzSys || !Array.isArray(bossObj.hzSys.subsystems)) return null;
  const subs = bossObj.hzSys.subsystems;
  const conduits = getExposedHormuzConduits(bossObj);
  const candidates = conduits.length > 0 ? subs.concat(conduits) : subs;
  const limitPad = Number.isFinite(maxDist) ? maxDist : Infinity;
  let best = null;
  let bestScore = Infinity;

  for (let i = 0; i < candidates.length; i++) {
    const sub = candidates[i];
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
  if (Array.isArray(sys.conduits)) {
    for (let i = 0; i < sys.conduits.length; i++) {
      const c = sys.conduits[i];
      c.wx = bossObj.x + c.ox;
      c.wy = bossObj.y + c.oy;
    }
  }
  if (Array.isArray(sys.flareStacks)) {
    for (let i = 0; i < sys.flareStacks.length; i++) {
      const fl = sys.flareStacks[i];
      fl.wx = bossObj.x + fl.ox;
      fl.wy = bossObj.y + fl.oy;
    }
  }
  if (Array.isArray(sys.flameGeysers)) {
    for (let i = 0; i < sys.flameGeysers.length; i++) {
      const g = sys.flameGeysers[i];
      g.wx = bossObj.x + g.ox;
      g.wy = bossObj.y + g.oy;
    }
  }
}

function emitLeviathanShockwave(bossObj, sys, payload, onShockwave = null) {
  const sw = {
    x: bossObj.x,
    y: bossObj.y,
    worldX: bossObj.x,
    worldY: bossObj.y,
    strength: payload.strength || 1.0,
    maxRadius: payload.maxRadius || 0.72,
    speed: payload.speed || 1.18,
    kind: payload.kind || 'meltdown_pulse'
  };
  sys.lastShockwave = sw;
  if (Array.isArray(sys.pendingShockwaves)) {
    sys.pendingShockwaves.push(sw);
    if (sys.pendingShockwaves.length > 6) sys.pendingShockwaves.splice(0, sys.pendingShockwaves.length - 6);
  }
  if (typeof onShockwave === 'function') {
    onShockwave(sw);
  }
  return sw;
}

function syncLeviathanPhase(bossObj, { onEnrage = null, onPhaseChange = null, onShockwave = null } = {}) {
  const res = { triggeredEnrage: false, triggeredPhase: null, triggeredPhase3: false, shockwave: null };
  if (!bossObj || !bossObj.hzSys || bossObj.hp <= 0) return res;
  const sys = bossObj.hzSys;
  if (sys.kind !== 'hormuz_leviathan') return res;

  const hpRatio = bossObj.hp / Math.max(1, bossObj.maxHp);
  const aliveTurrets = getAliveHormuzSubsystems(bossObj).length;
  const p2Ratio = sys.cfg.phase2HpRatio || 0.65;
  const p3Ratio = sys.cfg.phase3HpRatio || 0.32;

  // Phase 1 -> Phase 2: Deck Rupture & Crude Inferno (all 4 corner turrets down OR hull <= 65%)
  if (sys.phase < 2 && (aliveTurrets === 0 || hpRatio <= p2Ratio)) {
    sys.phase = 2;
    sys.enraged = true;
    bossObj.bossPhase = 2;
    sys.deckRuptured = true;
    sys.phaseTransitionFlash = 1.0;
    if (Array.isArray(sys.conduits)) {
      for (let i = 0; i < sys.conduits.length; i++) {
        sys.conduits[i].exposed = true;
      }
    }
    if (sys.sweepBeams && sys.sweepBeams.state === 'idle') {
      sys.sweepBeams.state = 'charging';
      sys.sweepBeams.timer = 0;
      sys.sweepBeams.chargeProgress = 0;
    }
    res.triggeredEnrage = true;
    res.triggeredPhase = 2;
    res.shockwave = emitLeviathanShockwave(
      bossObj,
      sys,
      { strength: 0.72, maxRadius: 0.52, speed: 1.24, kind: 'deck_rupture' },
      onShockwave
    );
    if (typeof onEnrage === 'function') onEnrage(bossObj, sys.cfg);
    if (typeof onPhaseChange === 'function') onPhaseChange(bossObj, 2, sys.cfg);
  }

  // Phase 2 -> Phase 3: Core Meltdown Overdrive (hull <= 32%)
  if (sys.phase < 3 && hpRatio <= p3Ratio) {
    sys.phase = 3;
    sys.enraged = true;
    bossObj.bossPhase = 3;
    bossObj.dualPlaneTarget = true; // Explicitly vulnerable on BOTH Angels 20 & Hard Deck!
    sys.deckRuptured = true;
    sys.coreExposed = true;
    sys.flareBlowout = true;
    sys.phaseTransitionFlash = 1.0;
    if (sys.meltdownPulse) {
      sys.meltdownPulse.state = 'expanding';
      sys.meltdownPulse.timer = 0;
      sys.meltdownPulse.chargeProgress = 1;
      sys.meltdownPulse.radius = 115;
      sys.meltdownPulse.pulseCount = (sys.meltdownPulse.pulseCount || 0) + 1;
    }
    res.triggeredPhase = 3;
    res.triggeredPhase3 = true;
    res.shockwave = emitLeviathanShockwave(
      bossObj,
      sys,
      { strength: 1.08, maxRadius: 0.78, speed: 1.15, kind: 'meltdown_ignition' },
      onShockwave
    );
    if (typeof onPhaseChange === 'function') onPhaseChange(bossObj, 3, sys.cfg);
  }

  return res;
}

/**
 * Resolves weapon hits against a Hormuz multi-part boss:
 * - Hits matching an alive subsystem damage both that subsystem AND the boss hull.
 * - Altitude synergy bonuses reward using the right altitude for each canyon boss!
 * - Sahand central core takes reduced armor damage while BOTH outer pylons still stand.
 * - Island Zero Mega Oil Platform Fortress:
 *     Phase 1: Central superstructure heavily armored (0.25x + deflect sparks) while corner derrick turrets stand.
 *     Phase 2: Deck ruptured! Cracked central deck takes full 1.0x damage; exposed inner conduits take 1.20x weakpoint damage.
 *     Phase 3: Core Meltdown! Reactor core wide open on BOTH Hard Deck and Angels 20 (1.15x critical damage, unarmored).
 */
export function resolveHormuzBossHit(bossObj, {
  hitX = null,
  hitY = null,
  hitRadius = 24,
  dmg = 10,
  playerPlane = 1,
  explicitSubsystem = null,
  instakillSubsystem = false,
  onPhaseChange = null,
  onShockwave = null
} = {}) {
  const out = {
    hitSubsystem: null,
    destroyedSubsystem: null,
    hitConduit: null,
    appliedDmg: 0,
    armored: false,
    deflectSparks: false,
    triggeredEnrage: false,
    triggeredPhase: null,
    triggeredPhase3: false,
    shockwave: null
  };
  if (!bossObj || !bossObj.hzSys || bossObj.hp <= 0) return out;
  const sys = bossObj.hzSys;
  const hx = hitX !== null && hitX !== undefined ? hitX : bossObj.x;
  const hy = hitY !== null && hitY !== undefined ? hitY : bossObj.y;

  // Find explicit or closest alive subsystem within hit reach
  let targetSub = null;
  let targetConduit = null;
  if (explicitSubsystem && explicitSubsystem.alive !== false && explicitSubsystem.hp > 0) {
    if (Array.isArray(sys.subsystems) && sys.subsystems.includes(explicitSubsystem)) {
      targetSub = explicitSubsystem;
    } else if (Array.isArray(sys.conduits) && sys.conduits.includes(explicitSubsystem) && explicitSubsystem.exposed) {
      targetConduit = explicitSubsystem;
    }
  }
  if (!targetSub && !targetConduit) {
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
  }

  // In Island Zero Phase 2+, also check exposed inner Manifold / Power-Core Conduits
  if (!targetSub && !targetConduit && sys.kind === 'hormuz_leviathan' && sys.phase >= 2 && Array.isArray(sys.conduits)) {
    let bestCDist = Infinity;
    for (let i = 0; i < sys.conduits.length; i++) {
      const c = sys.conduits[i];
      if (!c.exposed || !c.alive || c.hp <= 0) continue;
      const d = Math.hypot(hx - c.wx, hy - c.wy);
      if (d <= c.r + hitRadius + 14 && d < bestCDist) {
        bestCDist = d;
        targetConduit = c;
      }
    }
  }

  // Compute damage multiplier (altitude synergy + shield/armor protection)
  let mult = 1.0;
  if (targetSub) {
    const prevSubHp = targetSub.hp;
    if (instakillSubsystem) {
      targetSub.hp = 0;
      targetSub.hitFlash = 0.22;
      targetSub.alive = false;
      out.hitSubsystem = targetSub;
      out.destroyedSubsystem = targetSub;
      out.appliedDmg = Math.max(1, Math.round(prevSubHp));
    } else {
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
    }
  } else if (targetConduit) {
    // Phase 2/3 exposed inner Manifold / Power-Core Conduit weakpoint hit!
    const prevConduitHp = targetConduit.hp;
    if (instakillSubsystem) {
      targetConduit.hp = 0;
      targetConduit.hitFlash = 0.24;
      targetConduit.alive = false;
      out.hitSubsystem = targetConduit;
      out.hitConduit = targetConduit;
      out.destroyedSubsystem = targetConduit;
      out.appliedDmg = Math.max(1, Math.round(prevConduitHp));
    } else {
      mult = sys.phase >= 3 ? 1.25 : 1.20;
      const cDmg = Math.max(1, Math.round(dmg * mult));
      targetConduit.hp = Math.max(0, targetConduit.hp - cDmg);
      targetConduit.hitFlash = 0.18;
      out.hitSubsystem = targetConduit;
      out.hitConduit = targetConduit;
      if (targetConduit.hp <= 0) {
        targetConduit.alive = false;
        out.destroyedSubsystem = targetConduit;
      }
      out.appliedDmg = cDmg;
    }
  } else {
    // Direct hull / central superstructure / exposed reactor core hit
    const aliveSubs = getAliveHormuzSubsystems(bossObj);
    if (sys.kind === 'hormuz_leviathan') {
      if (sys.phase === 1 && aliveSubs.length > 0) {
        // Phase 1 heavy perimeter armor: deflect sparks & reduced chip damage until outer turrets fall!
        mult = 0.25;
        out.armored = true;
        out.deflectSparks = true;
        sys.shieldHitFlash = 0.24;
      } else if (sys.phase === 2) {
        // Phase 2 ruptured central deck hatch takes full 1.0x damage
        mult = 1.0;
      } else {
        // Phase 3 Core Meltdown Overdrive: exposed core takes critical damage on BOTH Hard Deck & Angels 20!
        mult = 1.15;
      }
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

  if (sys.kind === 'hormuz_leviathan') {
    const pRes = syncLeviathanPhase(bossObj, { onPhaseChange, onShockwave });
    out.triggeredEnrage = pRes.triggeredEnrage;
    out.triggeredPhase = pRes.triggeredPhase;
    out.triggeredPhase3 = pRes.triggeredPhase3;
    out.shockwave = pRes.shockwave;
  } else {
    // Trigger Phase 2 Enrage at HP threshold or once all subsystems are blown out!
    const aliveAfter = getAliveHormuzSubsystems(bossObj);
    if (!sys.enraged && bossObj.hp > 0 && (bossObj.hp <= bossObj.maxHp * sys.cfg.enrageHpRatio || aliveAfter.length === 0)) {
      sys.enraged = true;
      sys.phase = 2;
      bossObj.bossPhase = 2;
      out.triggeredEnrage = true;
      out.triggeredPhase = 2;
    }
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
  onHazardDamage = null,
  onShockwave = null,
  onPhaseChange = null
} = {}) {
  const out = {
    hazardHit: false,
    hazardLabel: null,
    hazardDmg: 0,
    shockwave: null,
    triggeredPhase: null
  };
  if (!bossObj || !bossObj.hzSys || bossObj.hp <= 0 || !player) return out;
  const safeDt = Math.max(0, Math.min(0.1, Number.isFinite(dt) ? dt : 0.016));
  const sys = bossObj.hzSys;
  sys.time += safeDt;
  sys.swayPhase += safeDt * (sys.phase >= 3 ? 1.85 : (sys.enraged ? 1.45 : 0.95));
  if (sys.hazardDamageCd > 0) sys.hazardDamageCd = Math.max(0, sys.hazardDamageCd - safeDt);
  if (sys.shieldHitFlash > 0) sys.shieldHitFlash = Math.max(0, sys.shieldHitFlash - safeDt);
  if (sys.phaseTransitionFlash > 0) sys.phaseTransitionFlash = Math.max(0, sys.phaseTransitionFlash - safeDt * 1.4);

  for (let i = 0; i < sys.subsystems.length; i++) {
    if (sys.subsystems[i].hitFlash > 0) {
      sys.subsystems[i].hitFlash = Math.max(0, sys.subsystems[i].hitFlash - safeDt);
    }
  }
  if (Array.isArray(sys.conduits)) {
    for (let i = 0; i < sys.conduits.length; i++) {
      if (sys.conduits[i].hitFlash > 0) {
        sys.conduits[i].hitFlash = Math.max(0, sys.conduits[i].hitFlash - safeDt);
      }
    }
  }

  // Trigger phase transitions if crossed via external DoT/AoE or damage
  if (sys.kind === 'hormuz_leviathan') {
    const pRes = syncLeviathanPhase(bossObj, { onEnrage, onPhaseChange, onShockwave });
    if (pRes.triggeredPhase) out.triggeredPhase = pRes.triggeredPhase;
    if (pRes.shockwave) out.shockwave = pRes.shockwave;
  } else if (!sys.enraged && bossObj.hp <= bossObj.maxHp * sys.cfg.enrageHpRatio) {
    sys.enraged = true;
    sys.phase = 2;
    bossObj.bossPhase = 2;
    out.triggeredPhase = 2;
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
    // ZONE 4: ISLAND ZERO • MEGA OIL PLATFORM FORTRESS (3-Phase 360-degree Breakout Basin Finale!)
    sys.apocalypseRingAngle += safeDt * (sys.phase >= 3 ? 1.15 : (sys.phase >= 2 ? 0.80 : 0.36));

    // Smoothly track player angle on all living corner derrick turrets
    for (let si = 0; si < sys.subsystems.length; si++) {
      const sub = sys.subsystems[si];
      if (!sub || !sub.alive) continue;
      const desired = Math.atan2(player.y - sub.wy, player.x - sub.wx);
      const cur = Number.isFinite(sub.turretAimAngle) ? sub.turretAimAngle : desired;
      sub.turretAimAngle = cur + clamp(normalizeAngle(desired - cur), -3.2 * safeDt, 3.2 * safeDt);
    }

    // ----------------------------------------------------------
    // PHASE 2 & 3: DECK RUPTURE FLAME GEYSERS, SWEEP LASERS & BURNING OIL RINGS
    // ----------------------------------------------------------
    if (sys.phase >= 2) {
      // 1) Roaring superheated crude flame geysers cycling along ruptured deck cracks
      if (Array.isArray(sys.flameGeysers)) {
        const speed = sys.phase >= 3 ? 1.8 : 1.25;
        for (let gi = 0; gi < sys.flameGeysers.length; gi++) {
          const g = sys.flameGeysers[gi];
          const wave = Math.sin(sys.time * speed + g.phaseOff);
          g.active = wave > 0.15;
          g.intensity = clamp((wave + 0.35) / 1.35, 0, 1);
          if (g.active && player.plane === 0 && sys.hazardDamageCd <= 0) {
            if (Math.hypot(player.x - g.wx, player.y - g.wy) < 58) {
              sys.hazardDamageCd = 0.65;
              out.hazardHit = true;
              out.hazardLabel = '🔥 CRUDE FLAME GEYSER!';
              out.hazardDmg = 15;
              if (typeof onHazardDamage === 'function') onHazardDamage(out);
            }
          }
        }
      }

      // 2) Rotating dual-altitude sweep laser / plasma beams with telegraphed charge lines!
      const sb = sys.sweepBeams;
      if (sb) {
        const cdDur = sys.phase >= 3 ? 0.90 : sb.cooldownDuration;
        const chDur = sys.phase >= 3 ? 0.95 : sb.chargeDuration;
        const swDur = sys.phase >= 3 ? 2.95 : sb.sweepDuration;
        const rotRate = sys.phase >= 3 ? 1.05 : 0.72;
        sb.timer += safeDt;

        if (sb.state === 'idle') {
          sb.chargeProgress = 0;
          if (sb.timer >= cdDur) {
            sb.state = 'charging';
            sb.timer = 0;
            // Anchor starting telegraph angle slightly offset from player so they have clean reaction time!
            sb.angle = Math.atan2(player.y - bossObj.y, player.x - bossObj.x) - sb.sweepDir * 0.68;
          }
        } else if (sb.state === 'charging') {
          sb.chargeProgress = clamp(sb.timer / Math.max(0.1, chDur), 0, 1);
          if (sb.timer >= chDur) {
            sb.state = 'sweeping';
            sb.timer = 0;
            sb.chargeProgress = 1;
          }
        } else if (sb.state === 'sweeping') {
          sb.angle = normalizeAngle(sb.angle + sb.sweepDir * rotRate * safeDt);
          // Check both dual-altitude sweep beams (Beam 0 -> Hard Deck, Beam 1 -> Angels 20)
          if (sys.hazardDamageCd <= 0) {
            const dx = player.x - bossObj.x;
            const dy = player.y - bossObj.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 70 && dist < sb.range) {
              const pAng = Math.atan2(dy, dx);
              for (let bi = 0; bi < sb.beams.length; bi++) {
                const bm = sb.beams[bi];
                if (player.plane !== bm.plane && player.plane !== 2) continue;
                const bAng = normalizeAngle(sb.angle + bm.offsetRad);
                const diff = Math.abs(normalizeAngle(pAng - bAng));
                const perpDist = Math.sin(Math.min(Math.PI * 0.5, diff)) * dist;
                if (diff < 0.25 && perpDist < 26) {
                  sys.hazardDamageCd = 0.68;
                  out.hazardHit = true;
                  out.hazardLabel = bm.plane === 0 ? '🔥 DECK PLASMA SWEEP!' : '⚡ HIGH-ALT SWEEP LASER!';
                  out.hazardDmg = 18;
                  if (typeof onHazardDamage === 'function') onHazardDamage(out);
                  break;
                }
              }
            }
          }
          if (sb.timer >= swDur) {
            sb.state = 'idle';
            sb.timer = 0;
            sb.chargeProgress = 0;
            sb.sweepDir *= -1;
          }
        }
      }

      // 3) Expanding drifting burning oil-slick rings across the Breakout Basin water (Hard Deck hazard!)
      sys.oilRingTimer -= safeDt;
      if (sys.oilRingTimer <= 0) {
        sys.oilRingTimer = sys.phase >= 3 ? 2.6 : 3.4;
        const gapAng = Math.atan2(player.y - bossObj.y, player.x - bossObj.x) + (sys.attackSeq % 2 === 0 ? 0.55 : -0.55);
        sys.oilRings.push({
          x: bossObj.x,
          y: bossObj.y,
          r: 245,
          maxR: 960,
          speed: sys.phase >= 3 ? 158 : 128,
          gapAngle: normalizeAngle(gapAng),
          gapHalfWidth: 0.54,
          life: 1.0
        });
        if (sys.oilRings.length > 4) sys.oilRings.splice(0, sys.oilRings.length - 4);
      }

      for (let ri = sys.oilRings.length - 1; ri >= 0; ri--) {
        const ring = sys.oilRings[ri];
        ring.r += ring.speed * safeDt;
        ring.life = clamp(1 - (ring.r - 245) / Math.max(1, ring.maxR - 245), 0, 1);
        if (ring.r >= ring.maxR) {
          sys.oilRings.splice(ri, 1);
          continue;
        }
        if (player.plane === 0 && sys.hazardDamageCd <= 0) {
          const dx = player.x - ring.x;
          const dy = player.y - ring.y;
          const dist = Math.hypot(dx, dy);
          if (Math.abs(dist - ring.r) < 30) {
            const pAng = Math.atan2(dy, dx);
            const gap1 = Math.abs(normalizeAngle(pAng - ring.gapAngle));
            const gap2 = Math.abs(normalizeAngle(pAng - normalizeAngle(ring.gapAngle + Math.PI)));
            if (gap1 > ring.gapHalfWidth && gap2 > ring.gapHalfWidth) {
              sys.hazardDamageCd = 0.65;
              out.hazardHit = true;
              out.hazardLabel = '🔥 BURNING CRUDE RING!';
              out.hazardDmg = 16;
              if (typeof onHazardDamage === 'function') onHazardDamage(out);
            }
          }
        }
      }

      // 4) Rotating 4-spoke flaming crude inferno on basin water (Hard Deck hazard)
      if (player.plane === 0 && sys.hazardDamageCd <= 0) {
        const dx = player.x - bossObj.x;
        const dy = player.y - bossObj.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 260 && dist < 880) {
          const pAng = Math.atan2(dy, dx);
          for (let sp = 0; sp < 4; sp++) {
            const spokeAng = sys.apocalypseRingAngle + sp * (Math.PI * 0.5);
            if (Math.abs(normalizeAngle(pAng - spokeAng)) < 0.13) {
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
    }

    // ----------------------------------------------------------
    // PHASE 3: CORE MELTDOWN OVERDRIVE RADIAL SHOCKWAVE PULSES
    // ----------------------------------------------------------
    if (sys.phase >= 3 && sys.meltdownPulse) {
      const mp = sys.meltdownPulse;
      mp.timer += safeDt;
      if (mp.state === 'idle') {
        mp.chargeProgress = 0;
        if (mp.timer >= mp.cooldownDuration) {
          mp.state = 'charging';
          mp.timer = 0;
          mp.radius = 110;
        }
      } else if (mp.state === 'charging') {
        mp.chargeProgress = clamp(mp.timer / Math.max(0.1, mp.chargeDuration), 0, 1);
        if (mp.timer >= mp.chargeDuration) {
          mp.state = 'expanding';
          mp.timer = 0;
          mp.chargeProgress = 1;
          mp.radius = 115;
          mp.pulseCount = (mp.pulseCount || 0) + 1;
          out.shockwave = emitLeviathanShockwave(
            bossObj,
            sys,
            { strength: 1.05, maxRadius: 0.74, speed: 1.18, kind: 'meltdown_pulse' },
            onShockwave
          );
        }
      } else if (mp.state === 'expanding') {
        const u = clamp(mp.timer / Math.max(0.1, mp.expandDuration), 0, 1);
        mp.radius = lerp(115, mp.maxRadius, u);
        if (sys.hazardDamageCd <= 0 && !player.superActive) {
          const dist = Math.hypot(player.x - bossObj.x, player.y - bossObj.y);
          if (Math.abs(dist - mp.radius) < 38) {
            sys.hazardDamageCd = 0.78;
            out.hazardHit = true;
            out.hazardLabel = '☢ MELTDOWN SHOCKWAVE!';
            out.hazardDmg = 18;
            if (typeof onHazardDamage === 'function') onHazardDamage(out);
          }
        }
        if (mp.timer >= mp.expandDuration) {
          mp.state = 'idle';
          mp.timer = 0;
          mp.chargeProgress = 0;
        }
      }
    }

    // ----------------------------------------------------------
    // WEAPON SALVOS ACROSS PHASES 1 -> 2 -> 3
    // ----------------------------------------------------------
    sys.attackTimer -= safeDt;
    if (sys.attackTimer <= 0) {
      sys.attackTimer = sys.phase >= 3 ? 0.74 : (sys.phase === 2 ? 0.92 : 1.28);
      sys.attackSeq++;
      const aliveSubs = getAliveHormuzSubsystems(bossObj);

      if (sys.phase >= 3) {
        // Phase 3 Desperate Twin-Spiral Flak & Silkworm Overdrive Waves!
        const spokes = 10;
        const rotA = sys.time * 1.35;
        const rotB = -sys.time * 1.15 + Math.PI / spokes;
        for (let k = 0; k < spokes; k++) {
          const a1 = rotA + (Math.PI * 2 * k) / spokes;
          const pl1 = k % 2;
          pushBossBullet(
            enemyBullets,
            bossObj.x + Math.cos(a1) * 92,
            bossObj.y + Math.sin(a1) * 92,
            Math.cos(a1) * 295,
            Math.sin(a1) * 295,
            pl1,
            pl1 === 0 ? '#fb923c' : '#fde047',
            6.2,
            12,
            'flak'
          );
          if (k % 2 === 0) {
            const a2 = rotB + (Math.PI * 2 * k) / spokes;
            const pl2 = (k / 2) % 2;
            pushBossBullet(
              enemyBullets,
              bossObj.x + Math.cos(a2) * 112,
              bossObj.y + Math.sin(a2) * 112,
              Math.cos(a2) * 270,
              Math.sin(a2) * 270,
              pl2,
              pl2 === 0 ? '#f97316' : '#f43f5e',
              6.6,
              12,
              'silkworm'
            );
          }
        }
      } else if (sys.attackSeq % 2 === 0 || aliveSubs.length === 0) {
        // 360-degree spiral ring from central derrick silos (Phase 1 & 2)
        const spokes = sys.phase === 2 ? 12 : 8;
        const baseRot = sys.time * 0.92;
        for (let k = 0; k < spokes; k++) {
          const a = baseRot + (Math.PI * 2 * k) / spokes;
          const spd = sys.phase === 2 ? 280 : 235;
          const pl = k % 2;
          pushBossBullet(
            enemyBullets,
            bossObj.x + Math.cos(a) * 95,
            bossObj.y + Math.sin(a) * 95,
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
        // Phase 1 / surviving corner derrick turrets fire CIWS plasma & SAM volleys!
        for (let si = 0; si < aliveSubs.length; si++) {
          const sub = aliveSubs[si];
          const a = Math.atan2(player.y - sub.wy, player.x - sub.wx);
          const isSam = sub.turretKind === 'sam';
          const pl = isSam ? 1 : 0;
          const spreadCount = isSam ? 1 : 3;
          for (let j = 0; j < spreadCount; j++) {
            const offset = spreadCount === 1 ? 0 : (j - 1) * 0.16;
            const ang = a + offset;
            const spd = isSam ? 295 : 265;
            pushBossBullet(
              enemyBullets,
              sub.wx,
              sub.wy,
              Math.cos(ang) * spd,
              Math.sin(ang) * spd,
              pl,
              isSam ? '#f43f5e' : '#38bdf8',
              isSam ? 6.4 : 5.8,
              11,
              isSam ? 'silkworm' : 'plasma'
            );
          }
        }
      }
    }

    // Helipad Interceptor / Drone Launches from SE Launch Deck (Phase 1 & 2)
    if (sys.phase <= 2 && typeof onSpawnEscort === 'function') {
      const seTurret = subById('se_ciws');
      const launchReady = sys.phase === 1 ? Boolean(seTurret && seTurret.alive) : true;
      if (launchReady) {
        sys.escortTimer -= safeDt;
        if (sys.escortTimer <= 0) {
          sys.escortTimer = sys.phase === 2 ? 6.2 : 8.0;
          const activeEscorts = enemies.filter((en) => en.type !== 'boss' && en.hp > 0).length;
          if (activeEscorts < 7) {
            const launchX = bossObj.x + 158;
            const launchY = bossObj.y + 156;
            const escortType = (sys.attackSeq % 2 === 0) ? 'mig' : 'hind';
            onSpawnEscort({ x: launchX, y: launchY, plane: 1, type: escortType });
          }
        }
      }
    }
  }

  return out;
}

/**
 * Returns clean HUD status metadata for any Hormuz boss (supports all 3 Mega Oil Platform phases!).
 */
export function getHormuzBossHudState(bossObj) {
  if (!bossObj || !bossObj.hzSys) {
    return { label: '', phase: 1, phaseTitle: '', aliveSubsystems: 0, totalSubsystems: 0, isCritical: false };
  }
  const sys = bossObj.hzSys;
  const totalS = sys.subsystems.length;
  const aliveS = sys.subsystems.filter((s) => s.alive).length;

  if (sys.kind === 'hormuz_leviathan') {
    if (sys.phase >= 3) {
      return {
        label: `☢ ${sys.cfg.shortName} • PHASE 3/3: ${sys.cfg.phase3Title}!`,
        phase: 3,
        phaseTitle: sys.cfg.phase3Title,
        aliveSubsystems: 0,
        totalSubsystems: totalS,
        isCritical: true
      };
    }
    if (sys.phase === 2) {
      const aliveC = getExposedHormuzConduits(bossObj).length;
      return {
        label: `🔥 ${sys.cfg.shortName} • PHASE 2/3: ${sys.cfg.enrageTitle} [MANIFOLDS: ${aliveC}/2]`,
        phase: 2,
        phaseTitle: sys.cfg.phase2Title,
        aliveSubsystems: aliveC,
        totalSubsystems: 2,
        isCritical: false
      };
    }
    return {
      label: `⚠ ${sys.cfg.shortName} • PHASE 1/3: CORNER TURRETS ${aliveS}/${totalS}`,
      phase: 1,
      phaseTitle: 'OUTER PERIMETER DEFENSE',
      aliveSubsystems: aliveS,
      totalSubsystems: totalS,
      isCritical: false
    };
  }

  const label = sys.enraged
    ? `☢ ${sys.cfg.shortName} • ${sys.cfg.enrageTitle}!`
    : `⚠ ${sys.cfg.shortName} • SYSTEMS: ${aliveS}/${totalS}`;
  return {
    label,
    phase: sys.phase || 1,
    phaseTitle: sys.enraged ? sys.cfg.enrageTitle : 'ACTIVE',
    aliveSubsystems: aliveS,
    totalSubsystems: totalS,
    isCritical: Boolean(sys.enraged)
  };
}

/**
 * Creates a persistent sunken/tilted smoking Mega Oil Platform wreck landmark
 * in the Zone 4 Breakout Basin after Island Zero collapses, so USS Nimitz can
 * glide in past the smoldering ruin for Tower Buzz & Extraction.
 */
export function createHormuzPlatformWreck(boss) {
  const bx = boss && Number.isFinite(boss.x) ? boss.x : 0;
  const by = boss && Number.isFinite(boss.y) ? boss.y : 0;
  const angle = boss && Number.isFinite(boss.angle) ? boss.angle : -Math.PI * 0.5;
  const cfg = HORMUZ_BOSS_CONFIGS.hormuz_leviathan;
  return {
    kind: 'hormuz_platform_wreck',
    bossKey: 'hormuz_leviathan',
    label: 'ISLAND ZERO RUIN',
    x: bx,
    y: by,
    angle,
    tiltRad: 0.11,
    drawSize: cfg.drawSize,
    r: 240,
    proximityRadius: 430,
    spriteKey: cfg.wreckSpriteKey || 'hormuzLeviathanWreck',
    createdAt: boss && boss.hzSys ? boss.hzSys.time : 0,
    nearPlayer: false,
    slickOffsets: [
      { ox: -165, oy: -120, r: 78, phase: 0.4 },
      { ox:  175, oy:  -95, r: 72, phase: 1.9 },
      { ox: -140, oy:  145, r: 84, phase: 3.2 },
      { ox:  155, oy:  160, r: 74, phase: 4.8 },
      { ox:    8, oy:   12, r: 96, phase: 2.5 }
    ],
    smokeVents: [
      { ox:    0, oy:  -10, scale: 1.35, phase: 0.1 },
      { ox: -155, oy: -142, scale: 0.92, phase: 0.37 },
      { ox:  158, oy: -135, scale: 0.96, phase: 0.62 },
      { ox: -148, oy:  148, scale: 0.88, phase: 0.81 },
      { ox:  142, oy:  150, scale: 0.90, phase: 0.19 }
    ]
  };
}
