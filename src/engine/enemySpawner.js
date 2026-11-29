// Coronado Cowboys — Modular Enemy Archetype Roster & Spawner Factory
// Extracted from gameEngine.js so theater wave compositions and enemy stats are clean and easy to tune.

export const SURFACE_ENEMY_TYPES = Object.freeze(new Set(['bmp', 'tank', 'frigate', 'hind', 'ekranoplan', 'ka50']));
export const NAVAL_ENEMY_TYPES = Object.freeze(new Set(['frigate', 'ekranoplan']));
export const ENEMY_MANEUVERS = Object.freeze(['bankingPass', 'strafeArc', 'boomZoom']);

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

  if (plane === 0) {
    if (isArea51) {
      return (threatLvl >= 2 && rng() < 0.55) ? 'ufo_heavy' : 'ufo_scout';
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

  // Level 1 Indian Ocean
  if (threatLvl >= 4) return r < 0.28 ? 'berkut' : (r < 0.50 ? 'freestyle' : (r < 0.74 ? 'foxhound' : 'ace'));
  if (threatLvl === 3) return r < 0.28 ? 'foxhound' : (r < 0.54 ? 'flanker' : (r < 0.78 ? 'ace' : 'bomber'));
  if (threatLvl === 2) return r < 0.30 ? 'flanker' : (r < 0.56 ? 'bomber' : (r < 0.76 ? 'ace' : 'mig28'));
  const scoutCut = zone1Kills < 12 ? 0.60 : 0.35;
  return r < scoutCut ? 'scout' : 'mig28';
}

export function buildEnemyStats(type, threat, stateTime = 0) {
  const hpScale = (threat.hpMult || 1) * (1 + (stateTime || 0) / 240) * 0.84;
  const lvl = threat.lvl || 1;
  const deepSpd = (threat.deepFactor || 0) * 14;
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
    boss:       { hp: 750 * hpScale, speed: 95 + lvl * 10,                  r: 42, score: 1800, xp: 95, fireRate: 0.92,                            emblemDrop: 1.0 }
  };

  return configs[type] || configs.mig28;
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
  safeZonePx = 420,
  typeOverride = null,
  planeOverride = null,
  rng = Math.random
}) {
  const distNM = Math.hypot(p.x, p.y) / 140;
  const threat = getThreatInfo(distNM);
  const surfaceProb = (selectedMapIdx === 0)
    ? 0.18
    : (currentMap.theme === 'miramar' ? 0.78 : (currentMap.theme === 'chinalake' ? 0.28 : 0.48));
  const plane = planeOverride !== null
    ? planeOverride
    : (altitudeUnlocked ? (rng() < surfaceProb ? 0 : 1) : 1);

  const forwardIntercept = rng() < 0.68;
  const ang = forwardIntercept
    ? p.heading + (rng() - 0.5) * 0.96
    : p.heading + (rng() - 0.5) * Math.PI * 1.5;
  const spawnR = forwardIntercept
    ? Math.max(worldW, worldH) * 0.48 + 45
    : Math.max(worldW, worldH) * 0.56 + 60;
  const x = p.x + Math.cos(ang) * spawnR;
  const y = p.y + Math.sin(ang) * spawnR;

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

  const isSurface = SURFACE_ENEMY_TYPES.has(type);
  const isNaval = NAVAL_ENEMY_TYPES.has(type);
  const c = buildEnemyStats(type, threat, state.time);
  const maneuver = ENEMY_MANEUVERS[Math.floor(rng() * ENEMY_MANEUVERS.length)];
  const turnSign = rng() < 0.5 ? -1 : 1;

  const mapId = currentMap.id;
  const earlyL1Ease = (mapId === 'indian_ocean' && threat.lvl <= 1 && state.kills < 20);
  const earlyL2Ease = (mapId === 'coronado' && threat.lvl <= 1 && state.kills < 16);
  const earlyLateEase = (mapId !== 'indian_ocean' && mapId !== 'coronado' && threat.lvl <= 1 && state.kills < 12);
  const effFireRate = c.fireRate > 0
    ? Math.max(0.75, c.fireRate * (earlyL1Ease ? 1.35 : (earlyL2Ease ? 1.22 : (earlyLateEase ? 1.15 : 1.0))))
    : 0;
  const initFireTimer = earlyL1Ease
    ? (1.45 + rng() * 0.95)
    : (earlyL2Ease ? (1.15 + rng() * 0.75) : (earlyLateEase ? (0.95 + rng() * 0.65) : (0.6 + rng() * 1.0)));

  return {
    id: rng(),
    type,
    x,
    y,
    plane: isSurface ? 0 : plane,
    isSurface,
    isNaval,
    hp: c.hp,
    maxHp: c.hp,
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
