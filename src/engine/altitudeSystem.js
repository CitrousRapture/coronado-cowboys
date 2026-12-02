// ============================================================
// ALTITUDE TIME-DILATION & SWAP COOLDOWN SYSTEM
// ============================================================
// The altitude plane the player is NOT currently occupying slows down to
// near-stasis ("almost paused, not quite"), creating a tactical two-layer
// dogfight space balanced by a short altitude-swap cooldown.

export const ALTITUDE_CONFIG = {
  // Short tactical cooldown after swapping altitude (prevents instant ping-pong invulnerability)
  swapCooldownSec: 2.2,
  // Briefer recovery cooldown after exiting Going Ballistic / Super State onto a combat plane
  exitSuperCooldownSec: 1.0,
  // Time-dilation scale for the off-altitude plane (8% speed: visibly creeping, almost paused)
  offPlaneTimeScale: 0.08,
  // Active combat plane (and both planes during Super State) run at full real-time speed
  activePlaneTimeScale: 1.0
};

/**
 * Returns the simulation time scale for an entity on `entityPlane`.
 * Off-altitude entities slow down to `offPlaneTimeScale` unless the player is in Super State
 * or the entity is a `dualPlaneTarget` (such as Hormuz canyon bosses).
 */
export function getPlaneTimeScale(entityPlane, player, config = ALTITUDE_CONFIG, dualPlaneTarget = false) {
  if (dualPlaneTarget || !player || player.superActive) return config.activePlaneTimeScale;
  return entityPlane === player.plane ? config.activePlaneTimeScale : config.offPlaneTimeScale;
}

/**
 * Returns the scaled delta time (`dt`) for an entity on `entityPlane`.
 */
export function getPlaneDelta(dt, entityPlane, player, config = ALTITUDE_CONFIG, dualPlaneTarget = false) {
  return dt * getPlaneTimeScale(entityPlane, player, config, dualPlaneTarget);
}

/**
 * Returns true when `entityPlane` is currently slowed down (off-altitude while not in Super State).
 */
export function isPlaneTimeDilated(entityPlane, player, dualPlaneTarget = false) {
  if (dualPlaneTarget) return false;
  return Boolean(player && !player.superActive && entityPlane !== player.plane);
}

/**
 * Computes normalized recharge progress for the player's altitude swap ability.
 */
export function getSwapCooldownProgress(player, config = ALTITUDE_CONFIG) {
  const maxSec = (player && player.swapCooldownMax > 0) ? player.swapCooldownMax : config.swapCooldownSec;
  const remainingSec = player && player.swapCooldown > 0 ? player.swapCooldown : 0;
  const onCooldown = remainingSec > 0;
  const readyRatio = onCooldown ? Math.max(0, Math.min(1, 1 - remainingSec / maxSec)) : 1;
  return { onCooldown, remainingSec, maxSec, readyRatio };
}
