// Coronado Cowboys — Hidden Dynamic Spawn Director & Arcade Wave Pacing
// Quietly tunes global enemy spawn pacing behind the scenes based on player health band & kill tempo.

export const SPAWN_DIRECTOR_CONFIG = Object.freeze({
  tickIntervalSec: 7.0,
  highHpThreshold: 0.70,
  lowHpThreshold: 0.33,
  stepUpBase: 0.05,
  stepUpKillBonus: 0.07,
  killPaceTarget: 5,
  stepDownSharp: 0.22,
  minRateMult: 0.42,
  maxRateMult: 1.55,
  minSpawnIntervalSec: 0.18,
  maxSpawnIntervalSec: 3.2
});

export function createSpawnDirectorState() {
  return {
    rateMult: 1.0,
    tickTimer: 0,
    killsInWindow: 0,
    lastBand: 'hold',
    totalTicks: 0
  };
}

export function recordDirectorKill(director, weight = 1) {
  if (!director) return;
  const w = Number.isFinite(weight) && weight > 0 ? weight : 1;
  director.killsInWindow = (director.killsInWindow || 0) + w;
}

/**
 * Advances the hidden spawn director timer. Every ~7 seconds, adjusts global spawn rate:
 * - HP > 70%: ticks up one gradual step (faster when player is clearing kills quickly)
 * - 33% <= HP <= 70%: holds steady
 * - HP < 33%: drops sharply so low-health pilots get breathing room
 */
export function tickSpawnDirector(director, dt, playerHpRatio, config = SPAWN_DIRECTOR_CONFIG) {
  if (!director || !Number.isFinite(dt) || dt <= 0) {
    return { ticked: false, band: director ? director.lastBand : 'hold', rateMult: director ? director.rateMult : 1.0, delta: 0 };
  }

  const interval = Math.max(1.0, Number(config.tickIntervalSec) || 7.0);
  director.tickTimer = (director.tickTimer || 0) + dt;
  if (director.tickTimer < interval) {
    return { ticked: false, band: director.lastBand || 'hold', rateMult: director.rateMult, delta: 0 };
  }

  const hp = Math.max(0, Math.min(1, Number.isFinite(playerHpRatio) ? playerHpRatio : 1));
  let totalDelta = 0;
  let band = 'hold';

  while (director.tickTimer >= interval) {
    director.tickTimer -= interval;
    director.totalTicks = (director.totalTicks || 0) + 1;

    const prev = Number.isFinite(director.rateMult) ? director.rateMult : 1.0;
    let delta = 0;
    if (hp > config.highHpThreshold) {
      band = 'up';
      const killRatio = Math.min(1, Math.max(0, (director.killsInWindow || 0) / Math.max(1, config.killPaceTarget || 5)));
      delta = (config.stepUpBase || 0.05) + (config.stepUpKillBonus || 0.07) * killRatio;
    } else if (hp < config.lowHpThreshold) {
      band = 'down';
      delta = -(config.stepDownSharp || 0.22);
    } else {
      band = 'hold';
      delta = 0;
    }

    const next = Math.max(
      config.minRateMult || 0.42,
      Math.min(config.maxRateMult || 1.55, Number((prev + delta).toFixed(4)))
    );
    totalDelta += (next - prev);
    director.rateMult = next;
    director.lastBand = band;
    director.killsInWindow = 0;
  }

  return { ticked: true, band, rateMult: director.rateMult, delta: totalDelta };
}

/**
 * Computes the next Arcade enemy wave interval, active enemy cap, and formation pack size
 * combining zone threat progression with the hidden Spawn Director multiplier.
 */
export function computeArcadeSpawnPlan({
  isLevel1 = false,
  isL1Z1 = false,
  threat = { lvl: 1, spawnMult: 1, deepFactor: 0 },
  playerLevel = 1,
  stateTime = 0,
  director = null,
  rng = Math.random,
  config = SPAWN_DIRECTOR_CONFIG
} = {}) {
  const lvlProg = Math.min(1, Math.max(0, ((playerLevel || 1) - 1) / 4));
  const timeProg = Math.min(1, (stateTime || 0) / (isL1Z1 ? 120 : 110));
  const earlyPace = threat.lvl >= 2 ? 1.0 : Math.min(1, lvlProg * 0.55 + timeProg * 0.45);
  const useL1Swarm = isLevel1 || isL1Z1;

  let baseMaxCap;
  let baseInterval;
  let pack;

  if (useL1Swarm) {
    // Level 1 swarm tuning: dense waves of Zone 1 fodder with rarer outer-zone elites sprinkled in
    if (threat.lvl <= 1) {
      baseMaxCap = Math.round(26 + earlyPace * 26); // 26 -> 52 active bogeys in Zone 1
      baseInterval = 0.78 - earlyPace * 0.36;       // 0.78s -> 0.42s
      pack = earlyPace < 0.35 ? 3 : (rng() < 0.55 ? 4 : 5);
    } else if (threat.lvl === 2) {
      baseMaxCap = 72;
      baseInterval = 0.48;
      pack = rng() < 0.5 ? 5 : 4;
    } else if (threat.lvl === 3) {
      baseMaxCap = 94;
      baseInterval = 0.40;
      pack = rng() < 0.5 ? 6 : 5;
    } else {
      baseMaxCap = Math.min(128, 114 + Math.floor((threat.deepFactor || 0) * 6));
      baseInterval = 0.34;
      pack = (threat.deepFactor || 0) >= 1.5 ? 8 : (rng() < 0.5 ? 7 : 6);
    }
  } else {
    baseMaxCap = threat.lvl <= 1
      ? Math.round(12 + earlyPace * 18)
      : Math.min(72, 32 + threat.lvl * 8 + Math.floor((threat.deepFactor || 0) * 6));
    baseInterval = threat.lvl <= 1 ? (1.25 - earlyPace * 0.60) : 0.92;
    pack = threat.lvl >= 4
      ? ((threat.deepFactor || 0) >= 1.5 ? 4 : 3)
      : (threat.lvl >= 2 ? 2 : (rng() < (0.35 + earlyPace * 0.35) ? 2 : 1));
  }

  const rateMult = director && Number.isFinite(director.rateMult) ? director.rateMult : 1.0;
  // Slightly ease active enemy cap when the director pulls back during low-HP relief,
  // and gently allow more active bogeys when ramping up above 1.0.
  const capScale = Math.max(0.55, Math.min(1.2, rateMult));
  const maxCap = Math.max(4, Math.round(baseMaxCap * capScale));

  const combinedMult = Math.max(0.15, (threat.spawnMult || 1) * rateMult);
  const nextInterval = Math.max(
    config.minSpawnIntervalSec || 0.18,
    Math.min(config.maxSpawnIntervalSec || 3.2, baseInterval / combinedMult)
  );

  // Under sharp low-HP relief, trim pack size cleanly so recovery feels fair
  if (rateMult < 0.72 && pack > 1) {
    pack = Math.max(1, Math.round(pack * 0.6));
  }

  return { maxCap, nextInterval, pack, rateMult, earlyPace };
}
