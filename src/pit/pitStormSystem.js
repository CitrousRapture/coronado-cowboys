// ============================================================
// THE PIT: MULTI-MODE SHRINKING STORM RING & CARRIER PLACEMENT
// ============================================================
// Pure deterministic zone math supporting 1v1 Duel, 8-Jet FFA, 16-Jet Royale,
// and 4v4 Squadron Team Deathmatch.

export const PIT_NM_TO_PX = 140;

export const PIT_MATCH_MODES = Object.freeze({
  duel_1v1: Object.freeze({
    id: 'duel_1v1',
    label: '1V1 DUEL',
    shortLabel: '1V1',
    maxPlayers: 2,
    teamBased: false,
    openRadiusNM: 16.0,
    carrierRadiusNM: 11.5,
    phase2RadiusNM: 10.0,
    phase3RadiusNM: 5.5,
    suddenDeathRadiusNM: 2.4,
    maxPickups: 5
  }),
  ffa_4: Object.freeze({
    id: 'ffa_4',
    label: '4-JET SCRAMBLE',
    shortLabel: '4 FFA',
    maxPlayers: 4,
    teamBased: false,
    openRadiusNM: 18.5,
    carrierRadiusNM: 13.8,
    phase2RadiusNM: 11.5,
    phase3RadiusNM: 6.2,
    suddenDeathRadiusNM: 2.5,
    maxPickups: 7
  }),
  ffa_8: Object.freeze({
    id: 'ffa_8',
    label: '8-JET FREE-FOR-ALL',
    shortLabel: '8 FFA',
    maxPlayers: 8,
    teamBased: false,
    openRadiusNM: 22.0,
    carrierRadiusNM: 16.5,
    phase2RadiusNM: 13.5,
    phase3RadiusNM: 7.2,
    suddenDeathRadiusNM: 2.8,
    maxPickups: 9
  }),
  ffa_16: Object.freeze({
    id: 'ffa_16',
    label: '16-JET FURBALL ROYALE',
    shortLabel: '16 ROYALE',
    maxPlayers: 16,
    teamBased: false,
    openRadiusNM: 26.0,
    carrierRadiusNM: 20.5,
    phase2RadiusNM: 16.0,
    phase3RadiusNM: 8.5,
    suddenDeathRadiusNM: 3.0,
    maxPickups: 14
  }),
  tdm_4v4: Object.freeze({
    id: 'tdm_4v4',
    label: '4V4 SQUADRON TDM',
    shortLabel: '4V4 TDM',
    maxPlayers: 8,
    teamBased: true,
    openRadiusNM: 22.0,
    carrierRadiusNM: 16.5,
    phase2RadiusNM: 13.5,
    phase3RadiusNM: 7.0,
    suddenDeathRadiusNM: 2.8,
    maxPickups: 10
  })
});

export function getPitModeConfig(modeId = 'duel_1v1') {
  return PIT_MATCH_MODES[modeId] || PIT_MATCH_MODES.duel_1v1;
}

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

export function createPitStormState(rng = Math.random, modeId = 'duel_1v1') {
  const modeCfg = getPitModeConfig(modeId);
  const angle = rng() * Math.PI * 2;
  const dist = (3.5 + rng() * 4.0) * PIT_NM_TO_PX;
  return {
    modeId: modeCfg.id,
    elapsed: 0,
    centerX: 0,
    centerY: 0,
    openRadiusNM: modeCfg.openRadiusNM,
    phase2RadiusNM: modeCfg.phase2RadiusNM,
    phase3RadiusNM: modeCfg.phase3RadiusNM,
    suddenDeathRadiusNM: modeCfg.suddenDeathRadiusNM,
    radiusPx: modeCfg.openRadiusNM * PIT_NM_TO_PX,
    radiusNM: modeCfg.openRadiusNM,
    phase: 'open', // 'open' | 'closing_1' | 'closing_2' | 'sudden_death' | 'wandering'
    phaseLabel: 'OPEN AIRSPACE • CARRIERS ACTIVE',
    suddenDeathTriggered: false,
    wanderingTriggered: false,
    targetX: Math.cos(angle) * dist,
    targetY: Math.sin(angle) * dist
  };
}

const CARRIER_NAMES = [
  'USS ENTERPRISE', 'USS RANGER', 'USS KITTY HAWK', 'USS CONSTELLATION',
  'USS CARL VINSON', 'USS NIMITZ', 'USS MIDWAY', 'USS CORAL SEA',
  'USS SARATOGA', 'USS FORRESTAL', 'USS INDEPENDENCE', 'USS AMERICA',
  'USS KENNEDY', 'USS ROOSEVELT', 'USS LINCOLN', 'USS WASHINGTON'
];

/**
 * Generates N carriers around the arena perimeter (2 opposite for 1v1, evenly
 * spaced clock-face for 8/16 FFA, or opposing task forces for 4v4 Squadron TDM).
 */
export function generateArenaCarriers(playerIds = ['p1', 'p2'], modeId = 'duel_1v1', rng = Math.random) {
  const modeCfg = getPitModeConfig(modeId);
  const count = Math.max(2, playerIds.length);
  const r = modeCfg.carrierRadiusNM * PIT_NM_TO_PX;
  const baseAng = rng() * Math.PI * 2;

  if (modeCfg.teamBased) {
    // Blue Squadron (first half) on one hemisphere, Red Aggressors (second half) directly opposite!
    const half = Math.ceil(count / 2);
    return playerIds.map((pid, idx) => {
      const isBlue = idx < half;
      const lane = isBlue ? idx : (idx - half);
      const laneTotal = isBlue ? half : Math.max(1, count - half);
      const spread = (lane - (laneTotal - 1) / 2) * 0.34;
      const ang = (isBlue ? baseAng : baseAng + Math.PI) + spread;
      return {
        id: `carrier_${pid}`,
        owner: pid,
        team: isBlue ? 'blue' : 'red',
        name: CARRIER_NAMES[idx % CARRIER_NAMES.length],
        x: Math.cos(ang) * r,
        y: Math.sin(ang) * r,
        heading: Math.atan2(-Math.sin(ang), -Math.cos(ang)),
        ciwsRadius: PIT_STORM_CONFIG.carrierCiwsRadiusPx,
        color: isBlue ? '#38bdf8' : '#fb7185'
      };
    });
  }

  return playerIds.map((pid, idx) => {
    const jitter = count === 2 && idx === 1 ? (rng() - 0.5) * 0.45 : (rng() - 0.5) * 0.12;
    const ang = baseAng + (idx / count) * Math.PI * 2 + jitter;
    return {
      id: `carrier_${pid}`,
      owner: pid,
      team: null,
      name: CARRIER_NAMES[idx % CARRIER_NAMES.length],
      x: Math.cos(ang) * r,
      y: Math.sin(ang) * r,
      heading: Math.atan2(-Math.sin(ang), -Math.cos(ang)),
      ciwsRadius: PIT_STORM_CONFIG.carrierCiwsRadiusPx,
      color: idx === 0 ? '#38bdf8' : '#fb7185'
    };
  });
}

/**
 * Legacy helper preserved for 1v1 calls & unit tests.
 */
export function generateOpposingCarriers(rng = Math.random) {
  return generateArenaCarriers(['p1', 'p2'], 'duel_1v1', rng);
}

/**
 * Advances the Pit storm ring by dt seconds and returns edge-transition events.
 */
export function stepPitStorm(storm, dt, rng = Math.random) {
  const cfg = PIT_STORM_CONFIG;
  const openNM = storm.openRadiusNM || cfg.openRadiusNM;
  const p2NM = storm.phase2RadiusNM || cfg.phase2RadiusNM;
  const p3NM = storm.phase3RadiusNM || cfg.phase3RadiusNM;
  const sdNM = storm.suddenDeathRadiusNM || cfg.suddenDeathRadiusNM;
  const prevPhase = storm.phase;

  storm.elapsed += Math.max(0, dt);
  const t = storm.elapsed;

  let radNM = openNM;
  if (t < cfg.phase1EndSec) {
    storm.phase = 'open';
    radNM = openNM;
    storm.phaseLabel = 'OPEN AIRSPACE • CARRIERS ACTIVE';
  } else if (t < cfg.phase2EndSec) {
    storm.phase = 'closing_1';
    const frac = (t - cfg.phase1EndSec) / (cfg.phase2EndSec - cfg.phase1EndSec);
    radNM = lerp(openNM, p2NM, frac);
    storm.phaseLabel = 'STORM CLOSING • PHASE 1';
  } else if (t < cfg.phase3EndSec) {
    storm.phase = 'closing_2';
    const frac = (t - cfg.phase2EndSec) / (cfg.phase3EndSec - cfg.phase2EndSec);
    radNM = lerp(p2NM, p3NM, frac);
    storm.phaseLabel = 'ARENA SQUEEZE • PHASE 2';
  } else if (t < cfg.suddenDeathEndSec) {
    storm.phase = 'sudden_death';
    const frac = (t - cfg.phase3EndSec) / (cfg.suddenDeathEndSec - cfg.phase3EndSec);
    radNM = lerp(p3NM, sdNM, frac);
    storm.phaseLabel = '☠ SUDDEN DEATH PINCH';
  } else {
    storm.phase = 'wandering';
    radNM = sdNM;
    storm.phaseLabel = '☠ WANDERING EYE • KEEP MOVING';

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
