/**
 * Coronado Cowboys: True-Scale Carrier Battle Group (CVBG) Distance & Ocean Zone System
 *
 * Calibrated directly to the 1:1 USS Enterprise (CVN-65) world length:
 *   - Real CVN-65 length: 342.3 m -> 1260 world px -> 3.681 px/m
 *   - 1 Nautical Mile (1852 m) = 6816 world px
 *   - Ticonderoga-class Aegis Cruiser (CG-52, 173 m) = 636 px
 *   - Arleigh Burke-class DDG (154 m) = 566 px
 *
 * Legacy theaters (Coronado, Miramar, Pax River, China Lake, Area 51) keep their
 * original 140 px/NM map projection completely unchanged.
 */

export const LEGACY_PX_PER_NM = 140;
export const OCEAN_PX_PER_NM = 6816;

// True-scale Carrier Battle Group zone boundaries in real nautical miles
export const OCEAN_ZONE_NM = Object.freeze({
  safe: 0.45, // ~3,067 px (~12s climb-out clear of CVN-65 flight ops)
  z1Max: 3.8, // Inner screen (CG-52 @ 1.0 NM, flank DDGs @ 2.3–2.5 NM)
  z2Max: 7.5, // Outer AAW picket (DDG-53 @ 5.6 NM)
  z3Max: 13.5 // Deep forward radar picket (DDG-54 @ 10.4 NM); >13.5 NM = Zone 4 Black-Ops
});

export const OCEAN_ZONE_REQ_NM = Object.freeze([
  0,
  OCEAN_ZONE_NM.safe,
  OCEAN_ZONE_NM.z1Max,
  OCEAN_ZONE_NM.z2Max,
  OCEAN_ZONE_NM.z3Max
]);

export const OCEAN_CARRIER_CIWS_PX = 960;

// Real-world best-guess Carrier Battle Group escort spread around CVN-65 (0, 0)
export const OCEAN_CVBG_ESCORTS = Object.freeze([
  Object.freeze({
    x: 2450, y: -6360, // ~1.00 NM ahead-starboard ("Shotgun" Inner Aegis Cruiser)
    zone: 1, role: 'aegis', hull: 'CG-52 USS BUNKER HILL',
    lengthPx: 636, scale: 3.53, ciwsR: 540, wakeLen: 2600, wakeW: 195
  }),
  Object.freeze({
    x: -11200, y: -11000, // ~2.30 NM port-bow flank screen
    zone: 1, role: 'ddg', hull: 'DDG-51 USS ARLEIGH BURKE',
    lengthPx: 566, scale: 3.14, ciwsR: 480, wakeLen: 2250, wakeW: 165
  }),
  Object.freeze({
    x: 12400, y: 11800, // ~2.51 NM starboard-quarter flank screen
    zone: 1, role: 'ddg', hull: 'DDG-52 USS BARRY',
    lengthPx: 566, scale: 3.14, ciwsR: 480, wakeLen: 2250, wakeW: 165
  }),
  Object.freeze({
    x: 24800, y: -29200, // ~5.62 NM outer AAW picket (Zone 2)
    zone: 2, role: 'ddg', hull: 'DDG-53 USS JOHN PAUL JONES',
    lengthPx: 566, scale: 3.14, ciwsR: 480, wakeLen: 2250, wakeW: 165
  }),
  Object.freeze({
    x: -48000, y: 52000, // ~10.38 NM deep forward radar picket (Zone 3)
    zone: 3, role: 'ddg', hull: 'DDG-54 USS CURTIS WILBUR',
    lengthPx: 566, scale: 3.14, ciwsR: 480, wakeLen: 2250, wakeW: 165
  })
]);

export function isTrueScaleOceanTheme(theme) {
  return theme === 'ocean';
}

export function getTheaterPxPerNm(theme) {
  return isTrueScaleOceanTheme(theme) ? OCEAN_PX_PER_NM : LEGACY_PX_PER_NM;
}

export function getTheaterSafeZoneNm(theme) {
  return isTrueScaleOceanTheme(theme) ? OCEAN_ZONE_NM.safe : 1.9;
}

export function getTheaterSafeZonePx(theme) {
  return isTrueScaleOceanTheme(theme)
    ? Math.round(OCEAN_ZONE_NM.safe * OCEAN_PX_PER_NM)
    : Math.round(1.9 * LEGACY_PX_PER_NM);
}

export function getTheaterCarrierCiwsPx(theme, baseType = 'carrier') {
  if (baseType === 'airbase') return Math.round(1.9 * LEGACY_PX_PER_NM);
  return isTrueScaleOceanTheme(theme) ? OCEAN_CARRIER_CIWS_PX : 680;
}

export function getTheaterZoneReqNm(theme) {
  return isTrueScaleOceanTheme(theme)
    ? OCEAN_ZONE_REQ_NM
    : [0, 5.5, 16, 36, 76];
}

export function getOceanMinZoneRadiusPx(homeZone) {
  const z = Math.max(1, Math.min(4, Math.floor(homeZone) || 1));
  if (z <= 1) return 0;
  if (z === 2) return Math.round(OCEAN_ZONE_NM.z1Max * OCEAN_PX_PER_NM);
  if (z === 3) return Math.round(OCEAN_ZONE_NM.z2Max * OCEAN_PX_PER_NM);
  return Math.round(OCEAN_ZONE_NM.z3Max * OCEAN_PX_PER_NM);
}

/**
 * Evaluates threat zone info for a true-scale Ocean theater distance (real NM).
 */
export function getOceanBattleGroupThreatInfo(distNM) {
  if (distNM < OCEAN_ZONE_NM.safe) {
    return {
      lvl: 0,
      name: 'CARRIER OPS • INNER CIWS',
      color: '#4ade80',
      lootMult: 1.0,
      spawnMult: 0.0,
      hpMult: 1.0,
      seaTop: '#0a3366',
      seaBot: '#041d3d',
      deepFactor: 0
    };
  }
  if (distNM < OCEAN_ZONE_NM.z1Max) {
    return {
      lvl: 1,
      name: 'CVBG INNER SCREEN',
      color: '#38bdf8',
      lootMult: 1.4,
      spawnMult: 1.0,
      hpMult: 1.18,
      seaTop: '#0b2d5c',
      seaBot: '#041a38',
      deepFactor: 0
    };
  }
  if (distNM < OCEAN_ZONE_NM.z2Max) {
    return {
      lvl: 2,
      name: 'OUTER AAW PICKET',
      color: '#facc15',
      lootMult: 2.1,
      spawnMult: 1.32,
      hpMult: 1.68,
      seaTop: '#1c244f',
      seaBot: '#0a1633',
      deepFactor: 0
    };
  }
  if (distNM < OCEAN_ZONE_NM.z3Max) {
    return {
      lvl: 3,
      name: 'DEEP RADAR PICKET',
      color: '#f97316',
      lootMult: 3.2,
      spawnMult: 1.65,
      hpMult: 2.35,
      seaTop: '#381938',
      seaBot: '#121029',
      deepFactor: 0
    };
  }
  const deep = Math.max(0, distNM - OCEAN_ZONE_NM.z3Max) / 6.0;
  return {
    lvl: 4,
    name: deep >= 1 ? `BLACK-OPS ENDLESS +${Math.floor(deep)}` : 'BLACK-OPS ENDLESS',
    color: '#f43f5e',
    lootMult: +(4.5 + deep * 1.25).toFixed(2),
    spawnMult: Math.min(3.4, 2.0 + deep * 0.38),
    hpMult: 3.15 + deep * 1.35,
    seaTop: '#4a1026',
    seaBot: '#120717',
    deepFactor: deep
  };
}

/**
 * Maps real-scale Ocean NM (0..13.5+ NM) smoothly onto SeaScapeEngine's ring-zone
 * weather scale (0..76+ NM) so Z1 Dusk -> Z2 Overcast -> Z3 Dark Storm -> Z4 Blood Rollers
 * transition seamlessly right across the real CVBG zone boundaries!
 */
export function mapOceanNmToSeaScapeNm(distNM) {
  const d = Math.max(0, Number(distNM) || 0);
  if (d <= OCEAN_ZONE_NM.safe) {
    return (d / OCEAN_ZONE_NM.safe) * 1.9;
  }
  if (d <= OCEAN_ZONE_NM.z1Max) {
    const t = (d - OCEAN_ZONE_NM.safe) / (OCEAN_ZONE_NM.z1Max - OCEAN_ZONE_NM.safe);
    return 1.9 + t * (16.0 - 1.9);
  }
  if (d <= OCEAN_ZONE_NM.z2Max) {
    const t = (d - OCEAN_ZONE_NM.z1Max) / (OCEAN_ZONE_NM.z2Max - OCEAN_ZONE_NM.z1Max);
    return 16.0 + t * (36.0 - 16.0);
  }
  if (d <= OCEAN_ZONE_NM.z3Max) {
    const t = (d - OCEAN_ZONE_NM.z2Max) / (OCEAN_ZONE_NM.z3Max - OCEAN_ZONE_NM.z2Max);
    return 36.0 + t * (76.0 - 36.0);
  }
  return 76.0 + (d - OCEAN_ZONE_NM.z3Max) * 5.0;
}
