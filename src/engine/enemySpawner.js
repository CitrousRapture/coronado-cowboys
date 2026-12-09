// Coronado Cowboys — Modular Enemy Archetype Roster, Level 1 Zone Boundaries & Spawner Factory
// Extracted from gameEngine.js so theater wave compositions and enemy stats are clean and easy to tune.

export const NM_TO_PX = 140;
export const SURFACE_ENEMY_TYPES = Object.freeze(new Set(['bmp', 'tank', 'frigate', 'tarantul', 'matryoshkaSkiff', 'hind', 'ekranoplan', 'ka50']));
export const NAVAL_ENEMY_TYPES = Object.freeze(new Set(['frigate', 'tarantul', 'matryoshkaSkiff', 'ekranoplan']));
export const AMPHIBIOUS_SURFACE_TYPES = Object.freeze(new Set(['hind', 'ka50']));
export const ENEMY_MANEUVERS = Object.freeze(['bankingPass', 'strafeArc', 'boomZoom']);

/**
 * Level 1 (Indian Ocean) progressive zone roster:
 * Each zone introduces exactly 1 unique Air enemy and 1 unique Hard Deck (maritime/low-alt) enemy.
 * Outer-zone enemies cannot cross inward past their home zone's inner boundary,
 * while lower-zone enemies may freely pursue the player outward into outer zones.
 */
export const LEVEL1_ZONE_ROSTER = Object.freeze({
  1: Object.freeze({ minNM: 5.5,  air: 'mig28',    surface: 'frigate'  }),
  2: Object.freeze({ minNM: 16.0, air: 'flanker',  surface: 'hind'     }),
  3: Object.freeze({ minNM: 36.0, air: 'foxhound', surface: 'tarantul' }),
  4: Object.freeze({ minNM: 76.0, air: 'berkut',   surface: 'ka50'     })
});

// Pyramid swarm weighting: Zone 1 units form the dense bulk of the swarm even in outer zones,
// while rarer, tougher Zone 2/3/4 unique units are sprinkled throughout as priority threats!
export const LEVEL1_ZONE_WEIGHTS = Object.freeze({
  1: Object.freeze([1.0]),
  2: Object.freeze([0.78, 0.22]),
  3: Object.freeze([0.66, 0.22, 0.12]),
  4: Object.freeze([0.58, 0.22, 0.13, 0.07])
});

export function getLevel1EnemyHomeZone(type) {
  for (let z = 1; z <= 4; z++) {
    const entry = LEVEL1_ZONE_ROSTER[z];
    if (entry.air === type || entry.surface === type) return z;
  }
  return 1;
}

export function getLevel1MinZoneRadiusPx(homeZone) {
  const z = Math.max(1, Math.min(4, Math.floor(homeZone) || 1));
  if (z <= 1) return 0; // Zone 1 enemies use the Carrier CIWS perimeter as their inner floor
  return LEVEL1_ZONE_ROSTER[z].minNM * NM_TO_PX;
}

export function pickLevel1ZoneEnemy(plane = 1, threatLvl = 1, rng = Math.random) {
  const maxZone = Math.max(1, Math.min(4, Math.floor(threatLvl) || 1));
  const weights = LEVEL1_ZONE_WEIGHTS[maxZone] || LEVEL1_ZONE_WEIGHTS[1];
  const r = rng();
  let acc = 0;
  let chosenZone = maxZone;
  for (let i = 0; i < weights.length; i++) {
    acc += weights[i];
    if (r < acc) {
      chosenZone = i + 1;
      break;
    }
  }
  const entry = LEVEL1_ZONE_ROSTER[chosenZone];
  return {
    type: plane === 0 ? entry.surface : entry.air,
    homeZone: chosenZone
  };
}

/**
 * Prevents outer-zone Level 1 enemies from moving inward past their home zone's inner boundary,
 * while leaving outward pursuit completely unrestricted.
 */
export function enforceEnemyMinZoneBoundary(enemy, dt = 0.016) {
  if (!enemy || enemy.type === 'boss') return false;
  const minR = Number(enemy.minZoneRadiusPx) || 0;
  if (minR <= 0) return false;

  const dist = Math.hypot(enemy.x, enemy.y);
  const softBuf = 140;
  if (dist >= minR + softBuf) return false;

  const outAng = dist > 0.001 ? Math.atan2(enemy.y, enemy.x) : -Math.PI * 0.5;
  let clamped = false;

  // Soft steering buffer: peel smoothly along the zone perimeter when heading inward
  let relHeading = (enemy.angle || 0) - outAng;
  while (relHeading > Math.PI) relHeading -= Math.PI * 2;
  while (relHeading < -Math.PI) relHeading += Math.PI * 2;

  if (Math.cos(relHeading) < 0.15) {
    const turnDir = enemy.turnSign || (relHeading >= 0 ? 1 : -1);
    const tangentOut = outAng + turnDir * 0.95;
    let diff = tangentOut - (enemy.angle || 0);
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const turnStep = Math.max(2.4, (enemy.isSurface ? 2.2 : 4.2)) * Math.max(0.016, dt);
    enemy.angle = (enemy.angle || 0) + Math.max(-turnStep, Math.min(turnStep, diff));
  }

  // Hard radial floor: never allow inward crossing past the home zone's inner boundary
  if (dist < minR) {
    enemy.x = Math.cos(outAng) * minR;
    enemy.y = Math.sin(outAng) * minR;
    if (Math.cos((enemy.angle || 0) - outAng) < 0) {
      const turnDir = enemy.turnSign || 1;
      enemy.angle = outAng + turnDir * 0.72;
    }
    clamped = true;
  }

  return clamped;
}

export function selectEnemyType({
  plane = 1,
  theme = 'ocean',
  threatLvl = 1,
  onOcean = true,
  zone1Kills = 0,
  rng = Math.random
}) {
  const isCoronado = theme === 'coronado';
  const isMiramar = theme === 'miramar';
  const isPax = theme === 'pax';
  const isChinaLake = theme === 'chinalake';
  const isArea51 = theme === 'area51';
  const isHormuz = theme === 'hormuz';

  // Level 1 (Indian Ocean): clean cumulative 1 Air + 1 Hard Deck per zone progression
  if (theme === 'ocean') {
    return pickLevel1ZoneEnemy(plane, threatLvl, rng).type;
  }

  if (plane === 0) {
    if (isArea51) {
      return (threatLvl >= 2 && rng() < 0.55) ? 'ufo_heavy' : 'ufo_scout';
    }
    if (isHormuz) {
      if (onOcean) {
        if (threatLvl >= 3) return rng() < 0.54 ? 'tarantul' : (rng() < 0.78 ? 'frigate' : 'ka50');
        return rng() < 0.62 ? 'tarantul' : (rng() < 0.86 ? 'frigate' : 'hind');
      }
      return threatLvl >= 2 ? (rng() < 0.52 ? 'tank' : (rng() < 0.80 ? 'hind' : 'bmp')) : (rng() < 0.56 ? 'bmp' : 'tank');
    }
    if (isCoronado) {
      if (onOcean) {
        if (threatLvl >= 3) return rng() < 0.45 ? 'ka50' : 'ekranoplan';
        return (threatLvl >= 2 && rng() < 0.58) ? 'ekranoplan' : 'frigate';
      }
      if (threatLvl >= 3) return rng() < 0.56 ? 'ka50' : (rng() < 0.72 ? 'hind' : 'tank');
      return rng() < 0.62 ? 'hind' : 'tank';
    }
    if (isMiramar) {
      if (threatLvl >= 3) return rng() < 0.45 ? 'ka50' : (rng() < 0.78 ? 'tank' : 'hind');
      if (threatLvl === 2) return rng() < 0.42 ? 'hind' : (rng() < 0.78 ? 'tank' : 'bmp');
      return rng() < 0.52 ? 'tank' : 'bmp';
    }
    if (isPax) {
      if (onOcean) {
        if (threatLvl >= 3) return rng() < 0.52 ? 'ekranoplan' : 'ka50';
        return rng() < 0.55 ? 'ekranoplan' : 'frigate';
      }
      return threatLvl >= 3 ? (rng() < 0.55 ? 'ka50' : 'tank') : (rng() < 0.55 ? 'hind' : 'tank');
    }
    if (isChinaLake) {
      if (threatLvl >= 3) return rng() < 0.52 ? 'ka50' : 'tank';
      if (threatLvl === 2) return rng() < 0.45 ? 'ka50' : (rng() < 0.78 ? 'tank' : 'hind');
      return rng() < 0.48 ? 'hind' : 'tank';
    }
    if (onOcean) return 'frigate';
    const tankChance = threatLvl >= 2 ? 0.48 : 0.34;
    return rng() < tankChance ? 'tank' : 'bmp';
  }

  const r = rng();
  if (isArea51) {
    return (threatLvl >= 2 && r < (0.35 + threatLvl * 0.12)) ? 'ufo_heavy' : 'ufo_scout';
  }
  if (isHormuz) {
    if (threatLvl >= 3) return r < 0.34 ? 'flanker' : (r < 0.64 ? 'foxhound' : (r < 0.86 ? 'su34' : 'flogger'));
    if (threatLvl === 2) return r < 0.36 ? 'flogger' : (r < 0.68 ? 'flanker' : (r < 0.88 ? 'fishbed' : 'mig28'));
    return r < 0.42 ? 'flogger' : (r < 0.76 ? 'fishbed' : 'mig28');
  }
  if (isCoronado) {
    if (threatLvl >= 4) return r < 0.32 ? 'mig144' : (r < 0.58 ? 'su34' : (r < 0.80 ? 'blackjack' : 'berkut'));
    if (threatLvl === 3) return r < 0.30 ? 'su34' : (r < 0.55 ? 'foxhound' : (r < 0.78 ? 'blackjack' : 'frogfoot'));
    if (threatLvl === 2) return r < 0.28 ? 'flanker' : (r < 0.58 ? 'frogfoot' : (r < 0.82 ? 'flogger' : 'fishbed'));
    return r < 0.42 ? 'fishbed' : (r < 0.78 ? 'flogger' : 'flanker');
  }
  if (isMiramar) {
    if (threatLvl >= 4) return r < 0.36 ? 'mig144' : (r < 0.64 ? 'su34' : (r < 0.84 ? 'berkut' : 'blackjack'));
    if (threatLvl === 3) return r < 0.32 ? 'su34' : (r < 0.60 ? 'berkut' : (r < 0.82 ? 'foxhound' : 'blackjack'));
    if (threatLvl === 2) return r < 0.34 ? 'foxhound' : (r < 0.64 ? 'flanker' : (r < 0.84 ? 'frogfoot' : 'flogger'));
    return r < 0.44 ? 'flanker' : (r < 0.76 ? 'frogfoot' : 'flogger');
  }
  if (isPax) {
    if (threatLvl >= 4) return r < 0.38 ? 'mig144' : (r < 0.66 ? 'berkut' : (r < 0.86 ? 'su34' : 'blackjack'));
    if (threatLvl === 3) return r < 0.34 ? 'berkut' : (r < 0.62 ? 'su34' : (r < 0.84 ? 'foxhound' : 'blackjack'));
    if (threatLvl === 2) return r < 0.36 ? 'foxhound' : (r < 0.66 ? 'su34' : (r < 0.86 ? 'flanker' : 'freestyle'));
    return r < 0.42 ? 'flanker' : (r < 0.74 ? 'foxhound' : 'freestyle');
  }
  if (isChinaLake) {
    if (threatLvl >= 4) return r < 0.44 ? 'mig144' : (r < 0.74 ? 'berkut' : 'su34');
    if (threatLvl === 3) return r < 0.36 ? 'mig144' : (r < 0.66 ? 'berkut' : (r < 0.86 ? 'su34' : 'freestyle'));
    if (threatLvl === 2) return r < 0.36 ? 'berkut' : (r < 0.68 ? 'foxhound' : 'freestyle');
    return r < 0.40 ? 'foxhound' : (r < 0.72 ? 'freestyle' : 'su34');
  }

  const scoutCut = zone1Kills < 12 ? 0.60 : 0.35;
  return r < scoutCut ? 'scout' : 'mig28';
}

export function buildEnemyStats(type, threat, stateTime = 0) {
  const hpScale = (threat.hpMult || 1) * (1 + (stateTime || 0) / 240) * 1.24;
  const lvl = threat.lvl || 1;
  const deepSpd = (threat.deepFactor || 0) * 10;
  const deepRoF = (threat.deepFactor || 0) * 0.06;

  const configs = {
    scout:      { hp: 22 * hpScale,  speed: 144 + lvl * 13 + deepSpd,       r: 15, score: 55,   xp: 5,  fireRate: 0,                               emblemDrop: 0.025 },
    mig28:      { hp: 38 * hpScale,  speed: 122 + lvl * 11 + deepSpd,       r: 18, score: 95,   xp: 8,  fireRate: 2.95 - lvl * 0.16 - deepRoF,     emblemDrop: 0.045 },
    flanker:    { hp: 66 * hpScale,  speed: 148 + lvl * 12 + deepSpd,       r: 20, score: 185,  xp: 14, fireRate: 2.35 - lvl * 0.12 - deepRoF,     emblemDrop: 0.13 },
    foxhound:   { hp: 88 * hpScale,  speed: 186 + lvl * 14 + deepSpd,       r: 21, score: 255,  xp: 19, fireRate: 2.15 - lvl * 0.10 - deepRoF,     emblemDrop: 0.18 },
    berkut:     { hp: 126 * hpScale, speed: 174 + lvl * 14 + deepSpd,       r: 23, score: 360,  xp: 26, fireRate: 1.95 - lvl * 0.08 - deepRoF,     emblemDrop: 0.28 },
    freestyle:  { hp: 158 * hpScale, speed: 110 + lvl * 8 + deepSpd * 0.6,  r: 26, score: 390,  xp: 28, fireRate: 1.85 - lvl * 0.08 - deepRoF,     emblemDrop: 0.30 },
    bomber:     { hp: 96 * hpScale,  speed: 74 + lvl * 8 + deepSpd * 0.5,   r: 27, score: 210,  xp: 17, fireRate: 2.45 - lvl * 0.10 - deepRoF,     emblemDrop: 0.22 },
    ace:        { hp: 60 * hpScale,  speed: 154 + lvl * 13 + deepSpd,       r: 19, score: 180,  xp: 14, fireRate: 2.55 - lvl * 0.14 - deepRoF,     emblemDrop: 0.16 },
    fishbed:    { hp: 28 * hpScale,  speed: 158 + lvl * 13 + deepSpd,       r: 16, score: 70,   xp: 6,  fireRate: 3.10 - lvl * 0.15 - deepRoF,     emblemDrop: 0.035 },
    flogger:    { hp: 52 * hpScale,  speed: 140 + lvl * 12 + deepSpd,       r: 19, score: 145,  xp: 11, fireRate: 2.55 - lvl * 0.13 - deepRoF,     emblemDrop: 0.09 },
    frogfoot:   { hp: 112 * hpScale, speed: 96 + lvl * 8 + deepSpd * 0.5,   r: 23, score: 245,  xp: 18, fireRate: 2.25 - lvl * 0.10 - deepRoF,     emblemDrop: 0.20 },
    blackjack:  { hp: 168 * hpScale, speed: 126 + lvl * 10 + deepSpd * 0.6, r: 29, score: 420,  xp: 30, fireRate: 1.95 - lvl * 0.08 - deepRoF,     emblemDrop: 0.32 },
    hind:       { hp: 78 * hpScale,  speed: 78 + lvl * 6 + deepSpd * 0.4,   r: 22, score: 190,  xp: 14, fireRate: 2.35 - lvl * 0.10 - deepRoF,     emblemDrop: 0.15 },
    ekranoplan: { hp: 132 * hpScale, speed: 92 + lvl * 7 + deepSpd * 0.5,   r: 28, score: 295,  xp: 22, fireRate: 2.20 - lvl * 0.10 - deepRoF,     emblemDrop: 0.24 },
    ka50:       { hp: 148 * hpScale, speed: 98 + lvl * 8 + deepSpd * 0.5,   r: 24, score: 340,  xp: 24, fireRate: 1.88 - lvl * 0.08 - deepRoF,     emblemDrop: 0.26 },
    su34:       { hp: 175 * hpScale, speed: 152 + lvl * 12 + deepSpd * 0.7, r: 26, score: 440,  xp: 30, fireRate: 1.78 - lvl * 0.08 - deepRoF,     emblemDrop: 0.30 },
    mig144:     { hp: 220 * hpScale, speed: 198 + lvl * 14 + deepSpd * 0.8, r: 25, score: 560,  xp: 38, fireRate: 1.58 - lvl * 0.08 - deepRoF,     emblemDrop: 0.36 },
    ufo_scout:  { hp: 165 * hpScale, speed: 185 + lvl * 15 + deepSpd,       r: 22, score: 480,  xp: 34, fireRate: 1.72 - lvl * 0.08 - deepRoF,     emblemDrop: 0.30 },
    ufo_heavy:  { hp: 265 * hpScale, speed: 155 + lvl * 12 + deepSpd * 0.8, r: 27, score: 680,  xp: 46, fireRate: 1.48 - lvl * 0.08 - deepRoF,     emblemDrop: 0.42 },
    bmp:        { hp: 38 * hpScale,  speed: 62 + lvl * 6 + deepSpd * 0.4,   r: 18, score: 90,   xp: 8,  fireRate: 2.95 - lvl * 0.14 - deepRoF,     emblemDrop: 0.05 },
    tank:       { hp: 74 * hpScale,  speed: 44 + lvl * 4 + deepSpd * 0.3,   r: 22, score: 165,  xp: 13, fireRate: 2.65 - lvl * 0.12 - deepRoF,     emblemDrop: 0.13 },
    frigate:    { hp: 68 * hpScale,  speed: 48 + lvl * 5 + deepSpd * 0.3,   r: 23, score: 155,  xp: 13, fireRate: 2.75 - lvl * 0.12 - deepRoF,     emblemDrop: 0.11 },
    tarantul:   { hp: 118 * hpScale, speed: 108 + lvl * 8 + deepSpd * 0.5,  r: 22, score: 295,  xp: 22, fireRate: 2.05 - lvl * 0.10 - deepRoF,     emblemDrop: 0.24 },
    matryoshkaSkiff: { hp: 82 * hpScale, speed: 122 + lvl * 7,              r: 19, score: 165,  xp: 12, fireRate: 2.15 - lvl * 0.08,               emblemDrop: 0.08 },
    boss:       { hp: 750 * hpScale, speed: 95 + lvl * 10,                  r: 42, score: 1800, xp: 95, fireRate: 0.92,                            emblemDrop: 1.0 }
  };

  const base = configs[type] || configs.mig28;
  // Tactical non-swarm tuning: slower deliberate flight speeds & generous per-bogey rewards
  return {
    ...base,
    speed: Math.round(base.speed * 0.68),
    score: Math.round(base.score * 2.1),
    xp: Math.round(base.xp * 2.1),
    emblemDrop: Math.min(0.65, base.emblemDrop * 1.85)
  };
}

export function createSpawnedEnemy({
  player: p,
  state,
  worldW,
  worldH,
  selectedMapIdx = 0,
  currentMap = { id: 'indian_ocean', theme: 'ocean' },
  altitudeUnlocked = false,
  getThreatInfo,
  isOceanAt,
  corridor = null,
  safeZonePx = 420,
  pxPerNm = NM_TO_PX,
  getMinZoneRadiusPx = null,
  typeOverride = null,
  planeOverride = null,
  rng = Math.random
}) {
  const isLevel1 = currentMap.id === 'indian_ocean' || currentMap.theme === 'ocean';
  const effPxPerNm = Number.isFinite(pxPerNm) && pxPerNm > 0 ? pxPerNm : NM_TO_PX;
  const distNM = Math.hypot(p.x, p.y) / effPxPerNm;
  const threat = getThreatInfo(distNM);
  const surfaceProb = isLevel1
    ? 0.36
    : (selectedMapIdx === 0
        ? 0.18
        : (currentMap.theme === 'miramar' ? 0.78 : (currentMap.theme === 'chinalake' ? 0.28 : 0.48)));
  const plane = planeOverride !== null
    ? planeOverride
    : (altitudeUnlocked ? (rng() < surfaceProb ? 0 : 1) : 1);

  let x = p.x;
  let y = p.y;
  if (corridor && currentMap.theme === 'hormuz' && typeof corridor.sampleAt === 'function') {
    const pSample = corridor.sampleAt(p.x, p.y);
    if (!pSample.inBreakoutBasin) {
      // High-speed canyon trench run: spawn oncoming threats ahead to the NORTH inside the corridor!
      const leadDist = Math.max(worldH * 0.56, 460) + rng() * Math.max(220, worldH * 0.34);
      y = Math.max(corridor.endY + 340, p.y - leadDist);
      const sp = corridor.sampleAt(p.x, y);
      const margin = plane === 0 ? 78 : 40;
      const usableHalfW = Math.max(60, sp.halfWidth - margin);
      let candX = sp.cx + (rng() * 2 - 1) * usableHalfW;
      // Keep surface units clear of mid-canyon rock split islands
      if (plane === 0 && sp.islandHalfW > 14 && Math.abs(candX - sp.islandX) < sp.islandHalfW + 46) {
        const pushSide = candX >= sp.islandX ? 1 : -1;
        candX = Math.max(sp.leftX + margin, Math.min(sp.rightX - margin, sp.islandX + pushSide * (sp.islandHalfW + 58)));
      }
      x = candX;
    } else {
      // Zone 4 Breakout Basin: 360-degree dogfight spawning clamped inside the giant northern arena!
      const ang = rng() * Math.PI * 2;
      const spawnR = Math.max(worldW, worldH) * 0.46 + 60 + rng() * 140;
      y = Math.max(corridor.endY + 260, Math.min(corridor.breakoutEntryY - 220, p.y + Math.sin(ang) * spawnR));
      const sp = corridor.sampleAt(p.x, y);
      const margin = plane === 0 ? 90 : 40;
      x = Math.max(sp.leftX + margin, Math.min(sp.rightX - margin, p.x + Math.cos(ang) * spawnR));
    }
  } else {
    const forwardIntercept = rng() < 0.72;
    const ang = forwardIntercept
      ? p.heading + (rng() - 0.5) * 0.88
      : p.heading + (rng() - 0.5) * Math.PI * 1.4;
    const spawnRBase = forwardIntercept
      ? Math.max(worldW, worldH) * 0.52 + 55
      : Math.max(worldW, worldH) * 0.58 + 70;
    const spawnR = spawnRBase + (isLevel1 ? (rng() - 0.5) * 85 : 0);
    x = p.x + Math.cos(ang) * spawnR;
    y = p.y + Math.sin(ang) * spawnR;
  }

  if (Math.hypot(x, y) < safeZonePx + 40) return null;

  const onOcean = isOceanAt(x, y);
  const type = typeOverride || selectEnemyType({
    plane,
    theme: currentMap.theme,
    threatLvl: threat.lvl,
    onOcean,
    zone1Kills: (state.zoneKills && state.zoneKills[1]) || 0,
    rng
  });

  // On Level 1, enforce that outer-zone enemies spawn strictly outside their own zone's inner boundary
  const homeZone = isLevel1 ? getLevel1EnemyHomeZone(type) : 1;
  const minZoneRadiusPx = isLevel1
    ? (typeof getMinZoneRadiusPx === 'function' ? getMinZoneRadiusPx(homeZone) : getLevel1MinZoneRadiusPx(homeZone))
    : 0;
  if (minZoneRadiusPx > 0) {
    const curR = Math.hypot(x, y);
    if (curR < minZoneRadiusPx + 40) {
      const outAng = curR > 0.001 ? Math.atan2(y, x) : (p.heading || -Math.PI * 0.5);
      x = Math.cos(outAng) * (minZoneRadiusPx + 48);
      y = Math.sin(outAng) * (minZoneRadiusPx + 48);
    }
  }

  const isSurface = SURFACE_ENEMY_TYPES.has(type);
  const isNaval = NAVAL_ENEMY_TYPES.has(type);
  const isAmphibious = AMPHIBIOUS_SURFACE_TYPES.has(type);
  const c = buildEnemyStats(type, threat, state.time);
  const maneuver = ENEMY_MANEUVERS[Math.floor(rng() * ENEMY_MANEUVERS.length)];
  const turnSign = rng() < 0.5 ? -1 : 1;

  const mapId = currentMap.id;
  const isL1SwarmFodder = isLevel1 && homeZone === 1;
  const effHp = isL1SwarmFodder ? Math.max(16, Math.round(c.hp * 0.85)) : c.hp;
  const earlyL1Ease = (mapId === 'indian_ocean' && threat.lvl <= 1 && state.kills < 10);
  const earlyL2Ease = (mapId === 'coronado' && threat.lvl <= 1 && state.kills < 10);
  const earlyLateEase = (mapId !== 'indian_ocean' && mapId !== 'coronado' && threat.lvl <= 1 && state.kills < 8);
  const swarmFireEase = isL1SwarmFodder ? 1.50 : 1.15;
  const effFireRate = c.fireRate > 0
    ? Math.max(0.95, c.fireRate * swarmFireEase * (earlyL1Ease ? 1.32 : (earlyL2Ease ? 1.22 : (earlyLateEase ? 1.15 : 1.0))))
    : 0;
  const initFireTimer = earlyL1Ease
    ? (1.75 + rng() * 1.15)
    : (isL1SwarmFodder
        ? (1.25 + rng() * 1.35)
        : (earlyL2Ease ? (1.25 + rng() * 0.75) : (earlyLateEase ? (1.05 + rng() * 0.65) : (0.85 + rng() * 1.0))));

  return {
    id: rng(),
    type,
    x,
    y,
    plane: isSurface ? 0 : plane,
    isSurface,
    isNaval,
    isAmphibious,
    homeZone,
    minZoneRadiusPx,
    hp: effHp,
    maxHp: effHp,
    speed: c.speed,
    r: c.r,
    score: c.score,
    xp: c.xp,
    fireRate: effFireRate,
    fireTimer: initFireTimer,
    emblemDrop: c.emblemDrop,
    hitFlash: 0,
    phaseTimer: 0,
    angle: Math.atan2(p.y - y, p.x - x),
    maneuver,
    turnSign,
    lootMult: threat.lootMult
  };
}
