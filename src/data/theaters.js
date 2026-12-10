// Coronado Cowboys — Combat Theater Registry, Palettes, Threat Rings & Altitude Configs

export const THEATER_PALETTES = {
  ocean: {
    seaTop: '#0a3366', seaBot: '#041d3d',
    sunInner: 'rgba(253, 224, 71, 0.32)', sunMid: 'rgba(249, 115, 22, 0.16)',
    disc0: 'rgba(254, 240, 138, 0.34)', disc1: 'rgba(249, 115, 22, 0.26)', disc2: 'rgba(225, 29, 72, 0.20)',
    stripe: 'rgba(10, 45, 94, 0.42)',
    swell: 'rgba(56, 189, 248, 0.15)', foam: 'rgba(224, 242, 254, 0.24)', glint: 'rgba(254, 240, 138, 0.17)',
    wash: null, baseHue: 0
  },
  hormuz: {
    seaTop: '#0b4a5e', seaBot: '#052536',
    sunInner: 'rgba(253, 224, 130, 0.36)', sunMid: 'rgba(245, 158, 11, 0.18)',
    disc0: 'rgba(254, 243, 199, 0.34)', disc1: 'rgba(251, 146, 60, 0.24)', disc2: 'rgba(20, 184, 166, 0.20)',
    stripe: 'rgba(10, 68, 86, 0.44)',
    swell: 'rgba(45, 212, 191, 0.18)', foam: 'rgba(240, 253, 250, 0.28)', glint: 'rgba(254, 240, 138, 0.22)',
    wash: 'rgba(217, 119, 6, 0.035)', baseHue: -8
  },
  area51: {
    seaTop: '#131826', seaBot: '#060810',
    sunInner: 'rgba(148, 210, 168, 0.28)', sunMid: 'rgba(116, 94, 152, 0.16)',
    disc0: 'rgba(176, 224, 188, 0.30)', disc1: 'rgba(104, 172, 176, 0.24)', disc2: 'rgba(122, 86, 150, 0.20)',
    stripe: 'rgba(16, 20, 32, 0.54)',
    swell: 'rgba(128, 158, 176, 0.15)', foam: 'rgba(176, 212, 194, 0.22)', glint: 'rgba(166, 206, 178, 0.17)',
    wash: 'rgba(64, 118, 96, 0.045)', baseHue: 18
  }
};

export const MAPS = [
  {
    id: 'indian_ocean', num: 1, short: 'IND OCEAN',
    name: 'Level 1: Indian Ocean • USS Enterprise (CVN-65)',
    baseType: 'carrier', baseShort: 'CVN-65', baseCall: 'USS ENTERPRISE',
    theme: 'ocean'
  },
  {
    id: 'persian_gulf', num: 2, short: 'HORMUZ',
    name: 'Level 2: Persian Gulf • Strait of Hormuz (CVN-68)',
    baseType: 'carrier', baseShort: 'CVN-68', baseCall: 'USS NIMITZ',
    theme: 'hormuz', usesRingZones: false
  },
  {
    id: 'area51', num: 3, short: '★ AREA 51',
    name: 'Level 3 (Final): Groom Lake • Area 51, Nevada',
    baseType: 'airbase', baseShort: 'KXTA', baseCall: 'GROOM LAKE • AREA 51',
    theme: 'area51', secret: true, mode: 'fp3d', usesRingZones: false
  }
];

// Focused 3-Level Arcade Campaign Roster
export const ARCADE_MAPS = Object.freeze([
  Object.freeze({ mapIdx: 0, arcadeNum: 1, id: 'indian_ocean', short: 'IND OCEAN',  name: MAPS[0].name }),
  Object.freeze({ mapIdx: 1, arcadeNum: 2, id: 'persian_gulf', short: 'HORMUZ',     name: MAPS[1].name }),
  Object.freeze({ mapIdx: 2, arcadeNum: 3, id: 'area51',       short: '★ AREA 51',  name: MAPS[2].name })
]);

export const SAFE_ZONE_NM = 1.9;
export const SAFE_ZONE_PX = Math.round(SAFE_ZONE_NM * 140);
export const ESCORT_CIWS_PX = 132;

export function getThreatInfo(distNM) {
  if (distNM < SAFE_ZONE_NM) return { lvl: 0, name: 'FORTIFIED BASE • CIWS', color: '#4ade80', lootMult: 1.0, spawnMult: 0.0, hpMult: 1.0, seaTop: '#0a3366', seaBot: '#041d3d', deepFactor: 0 };
  if (distNM < 16) return { lvl: 1, name: 'OUTER PATROL', color: '#38bdf8', lootMult: 1.4, spawnMult: 1.0, hpMult: 1.18, seaTop: '#0b2d5c', seaBot: '#041a38', deepFactor: 0 };
  if (distNM < 36) return { lvl: 2, name: 'CONTESTED WATERS', color: '#facc15', lootMult: 2.1, spawnMult: 1.38, hpMult: 1.72, seaTop: '#1c244f', seaBot: '#0a1633', deepFactor: 0 };
  if (distNM < 76) return { lvl: 3, name: 'DANGER ZONE', color: '#f97316', lootMult: 3.2, spawnMult: 1.82, hpMult: 2.45, seaTop: '#381938', seaBot: '#121029', deepFactor: 0 };
  const deep = Math.max(0, distNM - 76) / 28;
  return {
    lvl: 4,
    name: deep >= 1 ? `BLACK-OPS ENDLESS +${Math.floor(deep)}` : 'BLACK-OPS ENDLESS',
    color: '#f43f5e',
    lootMult: +(4.5 + deep * 1.25).toFixed(2),
    spawnMult: Math.min(4.2, 2.25 + deep * 0.45),
    hpMult: 3.3 + deep * 1.5,
    seaTop: '#4a1026',
    seaBot: '#120717',
    deepFactor: deep
  };
}

export const PLANE_CFG = [
  { name: 'HARD DECK', alt: '500 FT', scale: 0.72, color: '#f59e0b' },
  { name: 'ANGELS 20', alt: '20,000 FT', scale: 1.24, color: '#38bdf8' },
  { name: 'INVERTED', alt: '4G NEGATIVE', scale: 1.54, color: '#fde047' }
];

export const UPGRADE_POOL = [
  { id: 'vulcan', name: 'M61A1 Vulcan 20mm', tag: 'NOSE GUN', icon: 'vulcan', maxLvl: 12, desc: (lvl) => lvl === 1 ? 'Adds extra nose-cannon streams & higher cyclic rate on your active plane.' : `Lvl ${lvl + 1}: +1 tracer stream & +16% fire rate.` },
  { id: 'sidewinder', name: 'AIM-9L Sidewinders', tag: 'FOX TWO', icon: 'sidewinder', maxLvl: 10, desc: (lvl) => lvl === 0 ? 'Passive frag heat-seeker that detonates in an AoE burst on your active plane.' : `Lvl ${lvl + 1}: Bigger frag blast, heavier damage & faster cycle.` },
  { id: 'sparrow', name: 'AIM-7M Sparrow Radar', tag: 'CROSS-PLANE', icon: 'sparrow', maxLvl: 10, desc: (lvl) => lvl === 0 ? 'Passive radar shockwave missile that climbs or dives to blast the OTHER plane!' : `Lvl ${lvl + 1}: Wider shockwave radius, heavier hit & faster cycle.` },
  { id: 'phoenix', name: 'AIM-54C Phoenix', tag: 'F-14 ICON', icon: 'phoenix', maxLvl: 10, desc: (lvl) => lvl === 0 ? 'Heavy long-range thermobaric warhead that clears clumps across BOTH planes!' : `Lvl ${lvl + 1}: Huge blast radius, heavier warhead & faster cycle.` },
  { id: 'wingman', name: 'VF-1 Tomcat Wingman', tag: 'ICEMAN', icon: 'wingman', maxLvl: 4, desc: (lvl) => lvl === 0 ? 'Calls in an F-14 wingman flying formation on your plane.' : `Lvl ${lvl + 1}: +1 F-14 escort (up to 4).` },
  { id: 'flares', name: 'Goose Chaff & Flares', tag: 'DEFENSE', icon: 'flares', maxLvl: 5, desc: (lvl) => lvl === 0 ? 'Periodic IR flare ring that clears enemy fire & scorches close MiGs.' : `Lvl ${lvl + 1}: Wider flare burst & faster cycle.` },
  { id: 'afterburner', name: 'F110 Afterburner Core', tag: 'SUPER STATE', icon: 'afterburner', maxLvl: 4, desc: (lvl) => `Lvl ${lvl + 1}: +30% faster Afterburner charge & +2.2s longer ★ Inverted Mode.` },
  { id: 'sweep', name: 'Variable-Sweep Wings', tag: 'AGILITY', icon: 'sweep', maxLvl: 4, desc: (lvl) => `Lvl ${lvl + 1}: +14% airspeed, longer Barrel-Roll i-frames & wider magnet.` },
  { id: 'hull', name: 'Grumman Airframe', tag: 'REPAIR', icon: 'hull', maxLvl: 99, desc: () => 'Repairs +35 F-14 Hull immediately and boosts Max Hull by +20.' }
];
