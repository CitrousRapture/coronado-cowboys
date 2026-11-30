// ============================================================
// THE PIT: 4-STAGE SHRINKING STORM RING & WANDERING SUDDEN DEATH EYE
// ============================================================
// Pure deterministic zone math shared by 1v1 duels today and 8-16 plane FFA later.

export const PIT_NM_TO_PX = 140;

export const PIT_STORM_CONFIG = Object.freeze({
  openRadiusNM: 16.0,
  phase1EndSec: 25.0,
  phase1RadiusNM: 16.0,
  phase2EndSec: 55.0,
  phase2RadiusNM: 10.0,
  phase3EndSec: 85.0,
  phase3RadiusNM: 5.5,
  suddenDeathEndSec: 110.0,
  suddenDeathRadiusNM: 2.4,
  wanderSpeedPx: 125.0,
  wanderMaxOffsetNM: 8.5,
  carrierRadiusNM: 11.5,
  carrierCiwsRadiusPx: 235,
  stormBaseDps: 6.0,
  stormMaxDps: 18.0,
  stormRampSec: 4.0
});

function lerp(a, b, t) {
  const c = Math.max(0, Math.min(1, t));
  return a + (b - a) * c;
}

export function createPitStormState(rng = Math.random) {
  const angle = rng() * Math.PI * 2;
  const dist = (3.5 + rng() * 4.0) * PIT_NM_TO_PX;
  return {
    elapsed: 0,
    centerX: 0,
    centerY: 0,
    radiusPx: PIT_STORM_CONFIG.openRadiusNM * PIT_NM_TO_PX,
    radiusNM: PIT_STORM_CONFIG.openRadiusNM,
    phase: 'open', // 'open' | 'closing_1' | 'closing_2' | 'sudden_death' | 'wandering'
    phaseLabel: 'OPEN AIRSPACE • CARRIERS ACTIVE',
    suddenDeathTriggered: false,
    wanderingTriggered: false,
    targetX: Math.cos(angle) * dist,
    targetY: Math.sin(angle) * dist
  };
}

/**
 * Generates two opposing carriers at ~11.5 NM from center (~23 NM apart) with
 * randomized bearing so every 1v1 launches from a fresh axis.
 */
export function generateOpposingCarriers(rng = Math.random) {
  const r = PIT_STORM_CONFIG.carrierRadiusNM * PIT_NM_TO_PX;
  const baseAng = rng() * Math.PI * 2;
  const oppJitter = (rng() - 0.5) * 0.45;
  const angA = baseAng;
  const angB = baseAng + Math.PI + oppJitter;
  return [
    {
      id: 'carrier_p1',
      owner: 'p1',
      name: 'USS ENTERPRISE',
      x: Math.cos(angA) * r,
      y: Math.sin(angA) * r,
      heading: Math.atan2(-Math.sin(angA), -Math.cos(angA)),
      ciwsRadius: PIT_STORM_CONFIG.carrierCiwsRadiusPx,
      color: '#38bdf8'
    },
    {
      id: 'carrier_p2',
      owner: 'p2',
      name: 'USS RANGER',
      x: Math.cos(angB) * r,
      y: Math.sin(angB) * r,
      heading: Math.atan2(-Math.sin(angB), -Math.cos(angB)),
      ciwsRadius: PIT_STORM_CONFIG.carrierCiwsRadiusPx,
      color: '#fb7185'
    }
  ];
}

/**
 * Advances the Pit storm ring by dt seconds and returns edge-transition events.
 */
export function stepPitStorm(storm, dt, rng = Math.random) {
  const cfg = PIT_STORM_CONFIG;
  const prevPhase = storm.phase;
  storm.elapsed += Math.max(0, dt);
  const t = storm.elapsed;

  let radNM = cfg.openRadiusNM;
  if (t < cfg.phase1EndSec) {
    storm.phase = 'open';
    radNM = cfg.openRadiusNM;
    storm.phaseLabel = 'OPEN AIRSPACE • CARRIERS ACTIVE';
  } else if (t < cfg.phase2EndSec) {
    storm.phase = 'closing_1';
    const frac = (t - cfg.phase1EndSec) / (cfg.phase2EndSec - cfg.phase1EndSec);
    radNM = lerp(cfg.phase1RadiusNM, cfg.phase2RadiusNM, frac);
    storm.phaseLabel = 'STORM CLOSING • PHASE 1';
  } else if (t < cfg.phase3EndSec) {
    storm.phase = 'closing_2';
    const frac = (t - cfg.phase2EndSec) / (cfg.phase3EndSec - cfg.phase2EndSec);
    radNM = lerp(cfg.phase2RadiusNM, cfg.phase3RadiusNM, frac);
    storm.phaseLabel = 'ARENA SQUEEZE • PHASE 2';
  } else if (t < cfg.suddenDeathEndSec) {
    storm.phase = 'sudden_death';
    const frac = (t - cfg.phase3EndSec) / (cfg.suddenDeathEndSec - cfg.phase3EndSec);
    radNM = lerp(cfg.phase3RadiusNM, cfg.suddenDeathRadiusNM, frac);
    storm.phaseLabel = '☠ SUDDEN DEATH PINCH';
  } else {
    storm.phase = 'wandering';
    radNM = cfg.suddenDeathRadiusNM;
    storm.phaseLabel = '☠ WANDERING EYE • KEEP MOVING';

    // Glide smoothly toward curved random waypoints across the central ocean
    const dx = storm.targetX - storm.centerX;
    const dy = storm.targetY - storm.centerY;
    const dist = Math.hypot(dx, dy);
    if (dist < 48) {
      const nextAng = rng() * Math.PI * 2;
      const nextDist = (2.5 + rng() * (cfg.wanderMaxOffsetNM - 2.5)) * PIT_NM_TO_PX;
      storm.targetX = Math.cos(nextAng) * nextDist;
      storm.targetY = Math.sin(nextAng) * nextDist;
    } else if (dt > 0) {
      const step = Math.min(dist, cfg.wanderSpeedPx * dt);
      storm.centerX += (dx / dist) * step;
      storm.centerY += (dy / dist) * step;
    }
  }

  storm.radiusNM = radNM;
  storm.radiusPx = radNM * PIT_NM_TO_PX;

  const events = [];
  if (prevPhase !== storm.phase) {
    if (storm.phase === 'sudden_death' && !storm.suddenDeathTriggered) {
      storm.suddenDeathTriggered = true;
      events.push('sudden_death');
    } else if (storm.phase === 'wandering' && !storm.wanderingTriggered) {
      storm.wanderingTriggered = true;
      events.push('wandering');
    } else {
      events.push(storm.phase);
    }
  }
  return events;
}

export function isInsidePitStormSafeZone(storm, x, y) {
  const dx = x - storm.centerX;
  const dy = y - storm.centerY;
  return (dx * dx + dy * dy) <= (storm.radiusPx * storm.radiusPx);
}

/**
 * Computes soft-edge escalating storm DPS for a jet outside the safe zone.
 */
export function computeStormBurnDps(exposureSec = 0, hasStormProofHull = false) {
  const cfg = PIT_STORM_CONFIG;
  const frac = Math.max(0, Math.min(1, exposureSec / cfg.stormRampSec));
  const raw = cfg.stormBaseDps + (cfg.stormMaxDps - cfg.stormBaseDps) * frac;
  return hasStormProofHull ? raw * 0.5 : raw;
}
