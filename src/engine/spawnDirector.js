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
  isL1Z1 = false,
  threat = { lvl: 1, spawnMult: 1, deepFactor: 0 },
  playerLevel = 1,
  stateTime = 0,
  director = null,
  rng = Math.random,
  config = SPAWN_DIRECTOR_CONFIG
} = {}) {
  const lvlProg = Math.min(1, Math.max(0, ((playerLevel || 1) - 1) / 4));
  const timeProg = Math.min(1, (stateTime || 0) / (isL1Z1 ? 130 : 110));
  const earlyPace = threat.lvl >= 2 ? 1.0 : Math.min(1, lvlProg * 0.55 + timeProg * 0.45);

  const baseMaxCap = isL1Z1
    ? Math.round(9 + earlyPace * 16)
    : (threat.lvl <= 1
        ? Math.round(12 + earlyPace * 18)
        : Math.min(72, 32 + threat.lvl * 8 + Math.floor((threat.deepFactor || 0) * 6)));

  const rateMult = director && Number.isFinite(director.rateMult) ? director.rateMult : 1.0;
  // Slightly ease active enemy cap when the director pulls back during low-HP relief,
  // and gently allow more active bogeys when ramping up above 1.0.
  const capScale = Math.max(0.55, Math.min(1.2, rateMult));
  const maxCap = Math.max(4, Math.round(baseMaxCap * capScale));

  const baseInterval = isL1Z1
    ? (1.55 - earlyPace * 0.85)
    : (threat.lvl <= 1 ? (1.25 - earlyPace * 0.60) : 0.92);

  const combinedMult = Math.max(0.15, (threat.spawnMult || 1) * rateMult);
  const nextInterval = Math.max(
    config.minSpawnIntervalSec || 0.18,
    Math.min(config.maxSpawnIntervalSec || 3.2, baseInterval / combinedMult)
  );

  let pack = threat.lvl >= 4
    ? ((threat.deepFactor || 0) >= 1.5 ? 4 : 3)
    : (threat.lvl >= 2 ? 2 : (rng() < (0.35 + earlyPace * 0.35) ? 2 : 1));

  // Under sharp low-HP relief, keep packs compact so recovery feels fair
  if (rateMult < 0.72 && pack > 1) {
    pack = Math.max(1, pack - 1);
  }

  return { maxCap, nextInterval, pack, rateMult, earlyPace };
}
