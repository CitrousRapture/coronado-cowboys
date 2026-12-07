// ============================================================
// GLASS CANNON VELOCITY-LINKED KINETIC DAMAGE SCALING
// ============================================================
// All glass-cannon aircraft gain a continuous damage multiplier tied directly to
// their real actual move speed (px/s), surging sharply in Afterburner and Super
// high-speed passes. Each aircraft can optionally override parameters (or supply
// a custom curve function later) via `ac.speedDmgProfile`.

export const GLASS_CANNON_SPEED_DMG_CFG = Object.freeze({
  minSpeedPx: 140,       // Idle cruise / airbrake baseline -> 1.00x (never penalizes below 1.0x)
  refSpanPx: 240,        // Normalization span above baseline speed
  linearCoeff: 0.26,     // Immediate responsive ramp from cruise into military thrust
  kineticCoeff: 0.21,    // Super-linear kinetic surge (~v^1.65) so Afterburner deals huge damage
  kineticExp: 1.65,
  softCapStart: 2.95,    // Smooth asymptotic taper above 2.95x so speed upgrades always stay rewarding
  maxMult: 3.75          // Clean ceiling against runaway scaling
});

/**
 * Returns true if the given aircraft configuration belongs to the glass-cannon
 * high-speed archetype eligible for velocity-linked kinetic damage scaling.
 */
export function isGlassCannonAircraft(ac) {
  if (!ac || typeof ac !== 'object') return false;
  if (ac.isGlassCannon === true) return true;
  if (ac.isGlassCannon === false) return false;
  const role = typeof ac.role === 'string' ? ac.role.toUpperCase() : '';
  return role.includes('GLASS CANNON');
}

/**
 * Computes the continuous velocity-linked damage multiplier for glass-cannon
 * aircraft based on real actual movement speed (`actualSpeedPx` in px/s).
 *
 * Typical stock values:
 * - Idle cruise / brake (~120–140 px/s): 1.00x
 * - Military thrust (~290–370 px/s):     1.26x – 1.45x
 * - Zone-5 Afterburner (~535–870 px/s):  1.91x (F-14A) | 2.50x (F-22A / X-29A) | 3.09x (SR-71A)
 * - Upgraded Burner + Super (1100+ px/s): smoothly approaches 3.40x – 3.75x
 */
export function computeGlassCannonSpeedDmgMult(ac, actualSpeedPx, ctx = null) {
  if (!isGlassCannonAircraft(ac)) return 1.0;

  const spd = Number.isFinite(actualSpeedPx) ? Math.max(0, actualSpeedPx) : 0;
  const prof = (ac.speedDmgProfile && typeof ac.speedDmgProfile === 'object') ? ac.speedDmgProfile : null;

  // Hook for future per-aircraft bespoke speed-damage formulas
  if (prof && typeof prof.compute === 'function') {
    const custom = Number(prof.compute(spd, ctx, ac));
    if (Number.isFinite(custom) && custom >= 1.0) {
      const cap = Number.isFinite(prof.maxMult) ? prof.maxMult : GLASS_CANNON_SPEED_DMG_CFG.maxMult;
      return Math.min(cap, custom);
    }
  }

  const minSpd = Number.isFinite(prof && prof.minSpeedPx) ? prof.minSpeedPx : GLASS_CANNON_SPEED_DMG_CFG.minSpeedPx;
  const refSpan = Math.max(1, Number.isFinite(prof && prof.refSpanPx) ? prof.refSpanPx : GLASS_CANNON_SPEED_DMG_CFG.refSpanPx);
  const lin = Number.isFinite(prof && prof.linearCoeff) ? prof.linearCoeff : GLASS_CANNON_SPEED_DMG_CFG.linearCoeff;
  const kin = Number.isFinite(prof && prof.kineticCoeff) ? prof.kineticCoeff : GLASS_CANNON_SPEED_DMG_CFG.kineticCoeff;
  const exp = Number.isFinite(prof && prof.kineticExp) ? prof.kineticExp : GLASS_CANNON_SPEED_DMG_CFG.kineticExp;
  const softStart = Number.isFinite(prof && prof.softCapStart) ? prof.softCapStart : GLASS_CANNON_SPEED_DMG_CFG.softCapStart;
  const maxMult = Math.max(1.0, Number.isFinite(prof && prof.maxMult) ? prof.maxMult : GLASS_CANNON_SPEED_DMG_CFG.maxMult);

  if (spd <= minSpd) return 1.0;
  const excess = (spd - minSpd) / refSpan;
  const raw = 1.0 + lin * excess + kin * Math.pow(excess, exp);

  if (raw <= softStart) return Math.min(maxMult, raw);
  const headroom = Math.max(0.05, maxMult - softStart);
  const over = raw - softStart;
  return softStart + headroom * (1 - Math.exp(-over / headroom));
}

/**
 * Convenience reader for live gameplay: derives the active glass-cannon damage
 * multiplier straight from `player.actualSpeed`.
 */
export function getPlayerGlassCannonSpeedDmgMult(ac, player) {
  if (!player || !isGlassCannonAircraft(ac)) return 1.0;
  const spd = Number.isFinite(player.actualSpeed) ? player.actualSpeed : 0;
  return computeGlassCannonSpeedDmgMult(ac, spd, player);
}

/**
 * Formats a concise tactical multiplier string for cockpit/HUD badges.
 */
export function formatSpeedDmgBadge(mult) {
  const m = Number(mult);
  if (!Number.isFinite(m) || m < 1.05) return '';
  return `${m.toFixed(1)}×`;
}
