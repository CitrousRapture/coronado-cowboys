/**
 * Keeps Arcade Mode bosses inside the exact same AWACS ROE cleared-airspace boundary as the player.
 */

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Computes the effective outer radius (px) a boss may occupy inside cleared airspace.
 * Returns Infinity when the ROE wall is disabled (Zone 4+, Story Mode, or Dev noRoeWall).
 */
export function getBossMaxRadius(roeMaxPx, bossRadius = 40, minSafePx = 0) {
  if (!Number.isFinite(roeMaxPx) || roeMaxPx === Infinity) return Infinity;
  const margin = Math.max(24, Number(bossRadius) || 40) + 24;
  return Math.max(minSafePx + margin, roeMaxPx - margin);
}

/**
 * Clamps a boss spawn position strictly inside the player's cleared-airspace ROE radius.
 * If the initial outward spawn point exceeds maxR, pulls it inward along the player-to-center arc.
 */
export function clampBossSpawnPos(x, y, roeMaxPx, bossRadius = 40, minSafePx = 0) {
  const maxR = getBossMaxRadius(roeMaxPx, bossRadius, minSafePx);
  if (!Number.isFinite(maxR)) return { x, y, clamped: false };
  const dist = Math.hypot(x, y);
  if (dist <= maxR) return { x, y, clamped: false };
  const scale = maxR / Math.max(1, dist);
  return { x: x * scale, y: y * scale, clamped: true };
}

/**
 * Enforces the outer AWACS ROE cleared-airspace boundary on an active boss each tick.
 * - Soft-steers heavy sweeping bombers inward as they approach the outer wall so they turn naturally.
 * - Hard-clamps all boss types strictly inside maxR so no boss can ever drift where the player cannot fly.
 */
export function enforceBossAirspaceBoundary(boss, roeMaxPx, dt = 0.016, minSafePx = 0) {
  if (!boss) return false;
  const maxR = getBossMaxRadius(roeMaxPx, boss.r || 40, minSafePx);
  if (!Number.isFinite(maxR)) return false;

  const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0.016));
  const dist = Math.hypot(boss.x, boss.y);
  const softStart = Math.max(minSafePx + 80, maxR - 220);

  // Soft inward bank near the outer perimeter so heavy bombers arc back naturally
  if (dist > softStart && Number.isFinite(boss.angle)) {
    const inwardAng = Math.atan2(-boss.y, -boss.x);
    const diff = normalizeAngle(inwardAng - boss.angle);
    const turnGain = dist >= maxR ? 5.0 : 1.6;
    boss.angle = normalizeAngle(boss.angle + Math.max(-turnGain * safeDt, Math.min(turnGain * safeDt, diff)));
    if (boss.bearState === 'egress' && dist > maxR - 110) {
      boss.bearState = 'bank_turn';
      boss.bearTimer = 0;
    }
  }

  // Hard radial clamp so the boss can NEVER leave the player's cleared airspace
  if (dist > maxR) {
    const scale = maxR / Math.max(1, dist);
    boss.x *= scale;
    boss.y *= scale;
    return true;
  }
  return false;
}

/**
 * Determines which boss (if any) should spawn next in the active combat zone.
 * Enforces strict progression order in every zone:
 * 1) Never spawns a second boss while any boss is already active.
 * 2) Guarantees Zone 1 Air Boss (Bear) never gets skipped.
 * 3) Always spawns the zone's Angels 20 Air Boss first (e.g. Vlastitel in Zone 2).
 * 4) Only spawns the zone's Hard Deck Surface Boss after altitude is unlocked AND that zone's Air Boss is defeated.
 */
export function selectZoneBossToSpawn({
  zLvl = 1,
  kills = 0,
  zoneKills = {},
  altitudeUnlocked = false,
  hasActiveBoss = false,
  bossSpawnedStages = {},
  bossDefeatedStages = {},
  surfaceBossSpawnedStages = {},
  surfaceBossDefeatedStages = {},
  z1AirKillsNeeded = null,
  airKillsNeeded = null,
  surfaceKillsNeeded = null,
  soloBossPerZone = false
} = {}) {
  if (hasActiveBoss || zLvl < 1) return null;

  // Guarantee Zone 1 Bear never gets skipped
  if (
    !soloBossPerZone &&
    z1AirKillsNeeded !== null &&
    !bossSpawnedStages[1] &&
    !bossDefeatedStages[1] &&
    kills >= z1AirKillsNeeded
  ) {
    return { kind: 'air', stageLvl: 1 };
  }

  const zk = (zoneKills && zoneKills[zLvl]) || 0;

  // Always spawn the zone's Angels 20 Air Boss FIRST (or sole zone boss in soloBossPerZone mode)
  if (
    airKillsNeeded !== null &&
    !bossSpawnedStages[zLvl] &&
    !bossDefeatedStages[zLvl] &&
    zk >= airKillsNeeded
  ) {
    return { kind: 'air', stageLvl: zLvl };
  }

  // Only spawn the zone's Hard Deck Surface Boss in dual-boss theaters (Level 1 etc.)
  if (
    !soloBossPerZone &&
    altitudeUnlocked &&
    surfaceKillsNeeded !== null &&
    !!bossDefeatedStages[zLvl] &&
    !surfaceBossSpawnedStages[zLvl] &&
    !surfaceBossDefeatedStages[zLvl] &&
    zk >= surfaceKillsNeeded
  ) {
    return { kind: 'surface', stageLvl: zLvl };
  }

  return null;
}
