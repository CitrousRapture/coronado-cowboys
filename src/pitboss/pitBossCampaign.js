// ============================================================
// PIT BOSS: 1986 USN vs SOVIET NAVY CAMPAIGN & FOG OF WAR ENGINE
// ============================================================
// Pure JS module defining:
// 1. Realistic Visual + Radar Fog of War (persistent ID while continuously
//    tracked, resets when slipping into Fog of War, permanent high-RCS ships).
// 2. Authentic 1986 USN Carrier Air Wing & Soviet Naval Aviation presets.
// 3. A 3-Mission Single-Player Campaign across spacious 48x32 (96 NM) charts.

import {
  PIT_BOSS_GRID,
  facingToRad,
  angleDiffRad,
  hexKey,
  unitDistanceBetweenHexes,
  bearingBetweenHexes
} from './pitBossHex.js';

export const CAMPAIGN_GRID = Object.freeze({
  cols: 48,
  rows: 32,
  nmPerHex: PIT_BOSS_GRID.nmPerHex // 2.0 NM/hex => 96 NM x 64 NM theater
});

const CAMPAIGN_STORAGE_KEY = 'coronado_pitboss_campaign_v1';

// Authentic 1986 radar cross-section & sensor envelopes (in Nautical Miles)
const AIRFRAME_SENSOR_SPECS = Object.freeze({
  e2c:   Object.freeze({ radarNm: 34, idNm: 24, visNm: 10, coneDeg: 360, rcs: 1.55, lookDown: 0.88 }),
  ea6b:  Object.freeze({ radarNm: 20, idNm: 13, visNm: 9,  coneDeg: 90,  rcs: 1.15, lookDown: 0.72 }),
  f14:   Object.freeze({ radarNm: 28, idNm: 18, visNm: 10, coneDeg: 84,  rcs: 1.05, lookDown: 0.74 }),
  f18:   Object.freeze({ radarNm: 22, idNm: 14, visNm: 10, coneDeg: 78,  rcs: 0.90, lookDown: 0.70 }),
  f22:   Object.freeze({ radarNm: 26, idNm: 17, visNm: 10, coneDeg: 86,  rcs: 0.42, lookDown: 0.78 }),
  f35:   Object.freeze({ radarNm: 26, idNm: 17, visNm: 10, coneDeg: 96,  rcs: 0.44, lookDown: 0.78 }),
  sr71:  Object.freeze({ radarNm: 26, idNm: 16, visNm: 10, coneDeg: 70,  rcs: 0.65, lookDown: 0.72 }),
  x29:   Object.freeze({ radarNm: 20, idNm: 13, visNm: 10, coneDeg: 74,  rcs: 0.85, lookDown: 0.68 }),
  a6:    Object.freeze({ radarNm: 18, idNm: 12, visNm: 9,  coneDeg: 72,  rcs: 1.15, lookDown: 0.68 }),
  s3b:   Object.freeze({ radarNm: 24, idNm: 15, visNm: 9,  coneDeg: 140, rcs: 1.25, lookDown: 0.82 }),
  ac130: Object.freeze({ radarNm: 22, idNm: 14, visNm: 9,  coneDeg: 120, rcs: 1.65, lookDown: 0.80 })
});

export function getUnitSensorSpec(unit) {
  const acId = (unit && unit.sheet && unit.sheet.aircraftId) || 'f14';
  const base = AIRFRAME_SENSOR_SPECS[acId] || AIRFRAME_SENSOR_SPECS.f14;
  const customRcs = unit && Number.isFinite(unit.rcs) ? unit.rcs : (unit && unit.sheet && Number.isFinite(unit.sheet.rcs) ? unit.sheet.rcs : base.rcs);
  return {
    radarNm: (unit && Number.isFinite(unit.radarNm)) ? unit.radarNm : base.radarNm,
    idNm: (unit && Number.isFinite(unit.idNm)) ? unit.idNm : base.idNm,
    visNm: (unit && Number.isFinite(unit.visNm)) ? unit.visNm : base.visNm,
    coneDeg: (unit && Number.isFinite(unit.coneDeg)) ? unit.coneDeg : base.coneDeg,
    rcs: customRcs,
    lookDown: base.lookDown
  };
}

export function getShipSensorSpec(ship) {
  const cls = (ship && ship.shipClass) || 'carrier';
  if (cls === 'cruiser') {
    return { radarNm: ship.radarNm || 38, idNm: 20, visNm: ship.visNm || 9, coneDeg: 360, rcs: ship.rcs || 3.8 };
  }
  if (cls === 'frigate') {
    return { radarNm: ship.radarNm || 26, idNm: 14, visNm: ship.visNm || 8, coneDeg: 360, rcs: ship.rcs || 2.8 };
  }
  return { radarNm: ship.radarNm || 34, idNm: 18, visNm: ship.visNm || 9, coneDeg: 360, rcs: ship.rcs || 5.0 };
}

function isUnitInStormCloud(unit, map) {
  if (!unit || !map || !Array.isArray(map.clouds)) return false;
  for (const c of map.clouds) {
    if (unitDistanceBetweenHexes(unit, c) <= 1.15) return true;
  }
  return false;
}

/**
 * Evaluates realistic Visual + Radar Fog of War for `observerSide` across every
 * hostile aircraft in `state`.
 *
 * Rules:
 * - Ships have massive RCS and are ALWAYS visible on radar across the entire chart.
 * - Hostile aircraft inside radar sight (but not yet visually/ID-range spotted) show as 'bogey'.
 * - Once identified (visual sight, fighter/AWACS ID range, or AWACS painted), a contact
 *   STAYS 'identified' while continuously inside ANY friendly visual or radar sight.
 * - If it slips back into Fog of War (outside all visual & radar sight), its identification
 *   resets and it must be re-spotted & re-identified again; a decaying LKP marker records where it vanished.
 */
export function evaluateSideSensors(state, observerSide = 'p1', { prevSideIntel = null, radarSettings = null } = {}) {
  const nmPerHex = PIT_BOSS_GRID.nmPerHex;
  const contacts = {};
  const lkpByUnitId = {};
  if (!state || !Array.isArray(state.units)) {
    return { contacts, lkpByUnitId, identifiedCount: 0, bogeyCount: 0, hiddenCount: 0 };
  }

  const prevContacts = (prevSideIntel && prevSideIntel.contacts) || {};
  const prevLkps = (prevSideIntel && prevSideIntel.lkpByUnitId) || {};
  const fowActive = state.fogOfWarEnabled !== false && (!radarSettings || radarSettings.fogOfWar !== false);
  const isEmcon = Boolean(radarSettings && radarSettings.emissionMode === 'emcon');
  const ftcOn = Boolean(radarSettings && radarSettings.ftcOn);
  const stcHigh = Boolean(radarSettings && radarSettings.clutterGain === 'high');

  const ownShips = (state.map && Array.isArray(state.map.ships) ? state.map.ships : [])
    .filter((s) => s.side === observerSide);
  const ownAir = state.units.filter((u) => u.alive && u.side === observerSide);
  const hostiles = state.units.filter((u) => u.alive && u.side !== observerSide);

  let identifiedCount = 0;
  let bogeyCount = 0;
  let hiddenCount = 0;

  for (const target of hostiles) {
    if (!fowActive) {
      contacts[target.id] = {
        status: 'identified',
        detected: true,
        identified: true,
        byVisual: true,
        byRadar: true,
        strength: 1.0
      };
      identifiedCount += 1;
      continue;
    }

    const prev = prevContacts[target.id] || null;
    const wasIdentified = Boolean(prev && prev.identified);
    const tSpec = getUnitSensorSpec(target);
    const inStorm = isUnitInStormCloud(target, state.map);
    const isDeck = target.altitude === 0;
    const stormRadarMult = inStorm ? (ftcOn ? 0.90 : 0.72) : 1.0;
    const visStormMult = inStorm ? 0.58 : 1.0;
    const stcDeckMult = (stcHigh && isDeck) ? 0.84 : 1.0;
    const rcsFactor = Math.pow(Math.max(0.25, tSpec.rcs), 0.55);
    const idRcsFactor = Math.pow(Math.max(0.25, tSpec.rcs), 0.45);

    let byVisual = false;
    let byRadar = false;
    let canIdentifyNow = Boolean(target.statuses && target.statuses.painted > 0);
    let bestStrength = canIdentifyNow ? 0.95 : 0;
    if (canIdentifyNow) byRadar = true;

    // 1. Friendly Surface Task Group radars & visual lookouts
    for (const s of ownShips) {
      const sp = getShipSensorSpec(s);
      const distNm = unitDistanceBetweenHexes(s, target) * nmPerHex;
      const effVis = sp.visNm * visStormMult;
      if (distNm <= effVis) {
        byVisual = true;
        canIdentifyNow = true;
        bestStrength = 1.0;
      }
      if (!isEmcon) {
        const deckMult = isDeck ? 0.58 : 1.0; // Radar horizon limits shipboard detection of sea-skimmers
        const effRadar = sp.radarNm * rcsFactor * deckMult * stormRadarMult * stcDeckMult;
        if (distNm <= effRadar) {
          byRadar = true;
          bestStrength = Math.max(bestStrength, Math.max(0.28, 1 - distNm / (effRadar * 1.15)));
          if (distNm <= sp.idNm * idRcsFactor * deckMult) {
            canIdentifyNow = true;
          }
        }
      }
    }

    // 2. Friendly Aircraft visual lookouts & directional / 360° AWACS radars
    for (const f of ownAir) {
      const sp = getUnitSensorSpec(f);
      const distNm = unitDistanceBetweenHexes(f, target) * nmPerHex;
      const effVis = sp.visNm * visStormMult;
      if (distNm <= effVis) {
        byVisual = true;
        canIdentifyNow = true;
        bestStrength = 1.0;
      }

      const radarDisabled = isEmcon || (f.statuses && f.statuses.jammed > 0) || (f.crits && f.crits.radarLoss > 0);
      if (radarDisabled) continue;

      let inCone = true;
      if (sp.coneDeg < 360) {
        const brg = bearingBetweenHexes(f, target);
        const hdg = facingToRad(f.facing);
        inCone = Math.abs(angleDiffRad(brg, hdg)) <= (sp.coneDeg * 0.5) * (Math.PI / 180);
      }
      if (inCone) {
        const lookDownMult = isDeck ? sp.lookDown : 1.0;
        const effRadar = sp.radarNm * rcsFactor * lookDownMult * stormRadarMult;
        if (distNm <= effRadar) {
          byRadar = true;
          bestStrength = Math.max(bestStrength, Math.max(0.32, 1 - distNm / (effRadar * 1.15)));
          const effId = sp.idNm * idRcsFactor * lookDownMult * (inStorm ? 0.85 : 1.0);
          if (distNm <= effId) {
            canIdentifyNow = true;
          }
        }
      }
    }

    const detected = byVisual || byRadar;
    if (detected) {
      // Persistent ID rule: stay identified while continuously seen by visual or radar!
      const identified = wasIdentified || canIdentifyNow;
      contacts[target.id] = {
        status: identified ? 'identified' : 'bogey',
        detected: true,
        identified,
        byVisual,
        byRadar,
        strength: Math.max(0.3, Math.min(1, bestStrength))
      };
      // Refresh LKP while tracked
      lkpByUnitId[target.id] = {
        col: target.col,
        row: target.row,
        turnSeen: state.turn || 1,
        wasIdentified: identified,
        callsign: identified ? target.sheet.callsign : null
      };
      if (identified) identifiedCount += 1;
      else bogeyCount += 1;
    } else {
      // Slipped back into Fog of War -> loses identification, must be re-spotted & re-ID'd!
      contacts[target.id] = {
        status: 'hidden',
        detected: false,
        identified: false,
        byVisual: false,
        byRadar: false,
        strength: 0
      };
      const oldLkp = prevLkps[target.id];
      if (oldLkp && ((state.turn || 1) - (oldLkp.turnSeen || 0)) <= 3) {
        lkpByUnitId[target.id] = { ...oldLkp };
      }
      hiddenCount += 1;
    }
  }

  return { contacts, lkpByUnitId, identifiedCount, bogeyCount, hiddenCount };
}

/**
 * Updates `state.fogOfWar` for both sides in place and returns it.
 */
export function updateMatchFogOfWar(state, radarSettings = null) {
  if (!state) return null;
  const prev = state.fogOfWar || {};
  state.fogOfWar = {
    p1: evaluateSideSensors(state, 'p1', { prevSideIntel: prev.p1, radarSettings }),
    p2: evaluateSideSensors(state, 'p2', { prevSideIntel: prev.p2, radarSettings: null })
  };
  return state.fogOfWar;
}

/**
 * Returns live visibility status ('friendly' | 'identified' | 'bogey' | 'hidden')
 * for a given unit from `viewerSide`'s point of view.
 */
export function getContactVisibility(state, unit, viewerSide = 'p1', radarSettings = null) {
  if (!unit) return { status: 'hidden', detected: false, identified: false, strength: 0 };
  if (unit.side === viewerSide) {
    return { status: 'friendly', detected: true, identified: true, byVisual: true, byRadar: true, strength: 1.0 };
  }
  if (!state || state.fogOfWarEnabled === false || (radarSettings && radarSettings.fogOfWar === false)) {
    return { status: 'identified', detected: true, identified: true, byVisual: true, byRadar: true, strength: 1.0 };
  }
  const sideIntel = state.fogOfWar && state.fogOfWar[viewerSide];
  if (sideIntel && sideIntel.contacts && sideIntel.contacts[unit.id]) {
    return sideIntel.contacts[unit.id];
  }
  const fresh = evaluateSideSensors(state, viewerSide, { prevSideIntel: sideIntel, radarSettings });
  return fresh.contacts[unit.id] || { status: 'hidden', detected: false, identified: false, strength: 0 };
}

// ============================================================
// 1986 USN & SOVIET NAVAL AVIATION CAMPAIGN CARD TEMPLATES
// ============================================================

function makeCampaignCard(def) {
  return Object.freeze({
    origin: 'campaign',
    rarity: def.rarity || 'milspec',
    ...def,
    hexEdges: Object.freeze(def.hexEdges || ['red', 'cyan', 'emerald', 'dead', 'amber', 'red'])
  });
}

const USN_CARDS = Object.freeze({
  f14_lead: makeCampaignCard({
    id: 'camp_usn_f14_maverick',
    title: 'VF-1 WOLFPACK LEAD',
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    callsign: 'COWBOY',
    maxHp: 118,
    weapons: { vulcan: 3, sidewinder: 2, sparrow: 2, phoenix: 3, flares: 2, sweep: 2 },
    cardMods: { speedBonus: 0.14, gunDmgBonus: 0.12 },
    hexEdges: ['red', 'cyan', 'emerald', 'dead', 'amber', 'red']
  }),
  f14_wing: makeCampaignCard({
    id: 'camp_usn_f14_iceman',
    title: 'VF-1 WOLFPACK TWO',
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    callsign: 'FROST',
    maxHp: 118,
    weapons: { vulcan: 3, sidewinder: 2, sparrow: 2, phoenix: 3, flares: 2, sweep: 2 },
    cardMods: { speedBonus: 0.12, gunDmgBonus: 0.12 },
    hexEdges: ['red', 'amber', 'cyan', 'dead', 'emerald', 'red']
  }),
  f18_cap: makeCampaignCard({
    id: 'camp_usn_f18_sting',
    title: 'VFA-25 FIST OF THE FLEET',
    aircraftId: 'f18',
    aircraftName: 'F/A-18C Hornet',
    callsign: 'STING',
    maxHp: 120,
    weapons: { vulcan: 3, sidewinder: 3, sparrow: 2, phoenix: 0, flares: 2, sweep: 2 },
    cardMods: { turnBonus: 0.18, gunRofBonus: 0.14 },
    hexEdges: ['red', 'emerald', 'amber', 'dead', 'cyan', 'red']
  }),
  f18_wing: makeCampaignCard({
    id: 'camp_usn_f18_blaze',
    title: 'VFA-25 HORNET TWO',
    aircraftId: 'f18',
    aircraftName: 'F/A-18C Hornet',
    callsign: 'BLAZE',
    maxHp: 120,
    weapons: { vulcan: 3, sidewinder: 3, sparrow: 2, phoenix: 0, flares: 2, sweep: 2 },
    cardMods: { turnBonus: 0.16, gunRofBonus: 0.12 },
    hexEdges: ['red', 'cyan', 'amber', 'dead', 'emerald', 'red']
  }),
  e2c_awacs: makeCampaignCard({
    id: 'camp_usn_e2c_overlord',
    rarity: 'classified',
    title: 'VAW-117 WALLBANGERS',
    aircraftId: 'e2c',
    aircraftName: 'E-2C Hawkeye',
    callsign: 'OVERLORD',
    maxHp: 155,
    weapons: { vulcan: 1, sidewinder: 0, sparrow: 0, phoenix: 0, flares: 3, sweep: 0 },
    cardMods: { armorMitBonus: 0.14 },
    hexEdges: ['cyan', 'emerald', 'cyan', 'amber', 'gold', 'cyan']
  }),
  ea6b_ew: makeCampaignCard({
    id: 'camp_usn_ea6b_static',
    rarity: 'classified',
    title: 'VAQ-136 GAUNTLETS',
    aircraftId: 'ea6b',
    aircraftName: 'EA-6B Prowler',
    callsign: 'STATIC',
    maxHp: 146,
    weapons: { vulcan: 2, sidewinder: 1, sparrow: 1, phoenix: 0, flares: 3, sweep: 0 },
    cardMods: { armorMitBonus: 0.14 },
    hexEdges: ['cyan', 'amber', 'gold', 'emerald', 'cyan', 'emerald']
  }),
  a6_strike: makeCampaignCard({
    id: 'camp_usn_a6_hammer',
    title: 'VA-115 EAGLES',
    aircraftId: 'a6',
    aircraftName: 'A-6E Intruder',
    callsign: 'HAMMER',
    maxHp: 162,
    weapons: { vulcan: 3, sidewinder: 1, sparrow: 0, phoenix: 0, flares: 3, sweep: 0 },
    cardMods: { armorMitBonus: 0.16, munitionDmgBonus: 0.22 },
    hexEdges: ['red', 'dead', 'emerald', 'amber', 'dead', 'red']
  })
});

const SOVIET_CARDS = Object.freeze({
  mig29_1: makeCampaignCard({
    id: 'camp_red_mig29_1',
    title: 'SOVIET NAVY MIG-29 FULCRUM',
    aircraftId: 'f18',
    aircraftName: 'MiG-29 Fulcrum',
    callsign: 'FULCRUM-1',
    maxHp: 108,
    weapons: { vulcan: 3, sidewinder: 3, sparrow: 2, phoenix: 0, flares: 2, sweep: 2 },
    cardMods: { turnBonus: 0.16, speedBonus: 0.12 },
    rcs: 0.92,
    hexEdges: ['red', 'amber', 'red', 'dead', 'cyan', 'amber']
  }),
  mig29_2: makeCampaignCard({
    id: 'camp_red_mig29_2',
    title: 'SOVIET NAVY MIG-29 FULCRUM',
    aircraftId: 'f18',
    aircraftName: 'MiG-29 Fulcrum',
    callsign: 'FULCRUM-2',
    maxHp: 108,
    weapons: { vulcan: 3, sidewinder: 3, sparrow: 2, phoenix: 0, flares: 2, sweep: 2 },
    cardMods: { turnBonus: 0.14, speedBonus: 0.10 },
    rcs: 0.92,
    hexEdges: ['red', 'cyan', 'amber', 'dead', 'red', 'amber']
  }),
  su27_1: makeCampaignCard({
    id: 'camp_red_su27_1',
    rarity: 'classified',
    title: 'NORTHERN FLEET SU-27 FLANKER',
    aircraftId: 'f14',
    aircraftName: 'Su-27 Flanker',
    callsign: 'FLANKER-1',
    maxHp: 122,
    weapons: { vulcan: 3, sidewinder: 3, sparrow: 2, phoenix: 1, flares: 2, sweep: 2 },
    cardMods: { speedBonus: 0.14, turnBonus: 0.14, gunDmgBonus: 0.10 },
    rcs: 1.05,
    hexEdges: ['red', 'cyan', 'emerald', 'dead', 'amber', 'red']
  }),
  su27_2: makeCampaignCard({
    id: 'camp_red_su27_2',
    rarity: 'classified',
    title: 'NORTHERN FLEET SU-27 FLANKER',
    aircraftId: 'f14',
    aircraftName: 'Su-27 Flanker',
    callsign: 'FLANKER-2',
    maxHp: 122,
    weapons: { vulcan: 3, sidewinder: 3, sparrow: 2, phoenix: 1, flares: 2, sweep: 2 },
    cardMods: { speedBonus: 0.14, turnBonus: 0.14, gunDmgBonus: 0.10 },
    rcs: 1.05,
    hexEdges: ['red', 'amber', 'emerald', 'dead', 'cyan', 'red']
  }),
  su24_1: makeCampaignCard({
    id: 'camp_red_su24_1',
    title: 'SNA SU-24M FENCER STRIKE',
    aircraftId: 'a6',
    aircraftName: 'Su-24M Fencer',
    callsign: 'FENCER-1',
    maxHp: 132,
    weapons: { vulcan: 2, sidewinder: 1, sparrow: 1, phoenix: 0, flares: 2, sweep: 0 },
    cardMods: { armorMitBonus: 0.10, speedBonus: 0.08 },
    rcs: 0.62,
    hexEdges: ['amber', 'red', 'dead', 'emerald', 'amber', 'dead']
  }),
  su24_2: makeCampaignCard({
    id: 'camp_red_su24_2',
    title: 'SNA SU-24M FENCER STRIKE',
    aircraftId: 'a6',
    aircraftName: 'Su-24M Fencer',
    callsign: 'FENCER-2',
    maxHp: 132,
    weapons: { vulcan: 2, sidewinder: 1, sparrow: 1, phoenix: 0, flares: 2, sweep: 0 },
    cardMods: { armorMitBonus: 0.10, speedBonus: 0.08 },
    rcs: 0.62,
    hexEdges: ['amber', 'dead', 'red', 'emerald', 'dead', 'amber']
  }),
  tu22m_1: makeCampaignCard({
    id: 'camp_red_tu22m_1',
    rarity: 'classified',
    title: 'MRA TU-22M BACKFIRE',
    aircraftId: 'sr71',
    aircraftName: 'Tu-22M Backfire',
    callsign: 'BACKFIRE-1',
    maxHp: 145,
    weapons: { vulcan: 2, sidewinder: 0, sparrow: 2, phoenix: 2, flares: 2, sweep: 2 },
    cardMods: { speedBonus: 0.12, armorMitBonus: 0.10 },
    rcs: 1.55,
    hexEdges: ['amber', 'gold', 'cyan', 'amber', 'cyan', 'emerald']
  }),
  tu22m_2: makeCampaignCard({
    id: 'camp_red_tu22m_2',
    rarity: 'classified',
    title: 'MRA TU-22M BACKFIRE',
    aircraftId: 'sr71',
    aircraftName: 'Tu-22M Backfire',
    callsign: 'BACKFIRE-2',
    maxHp: 145,
    weapons: { vulcan: 2, sidewinder: 0, sparrow: 2, phoenix: 2, flares: 2, sweep: 2 },
    cardMods: { speedBonus: 0.12, armorMitBonus: 0.10 },
    rcs: 1.55,
    hexEdges: ['amber', 'cyan', 'gold', 'amber', 'emerald', 'cyan']
  }),
  tu95_recon: makeCampaignCard({
    id: 'camp_red_tu95_1',
    title: 'NORTHERN FLEET TU-95 BEAR-D',
    aircraftId: 'e2c',
    aircraftName: 'Tu-95 Bear-D',
    callsign: 'BEAR-1',
    maxHp: 158,
    weapons: { vulcan: 2, sidewinder: 0, sparrow: 0, phoenix: 0, flares: 3, sweep: 0 },
    cardMods: { armorMitBonus: 0.14 },
    rcs: 1.85,
    hexEdges: ['cyan', 'emerald', 'cyan', 'amber', 'gold', 'cyan']
  })
});

function buildSquallCluster(cx, cy, radius = 2) {
  const out = [];
  for (let dr = -radius; dr <= radius; dr++) {
    for (let dc = -radius; dc <= radius; dc++) {
      if (Math.hypot(dc, dr * 0.9) <= radius + 0.25) {
        const col = Math.max(2, Math.min(CAMPAIGN_GRID.cols - 3, cx + dc));
        const row = Math.max(2, Math.min(CAMPAIGN_GRID.rows - 3, cy + dr));
        out.push({ col, row });
      }
    }
  }
  return out;
}

// ============================================================
// 3-MISSION SINGLE-PLAYER USN vs SOVIET NAVY CAMPAIGN
// ============================================================

export const PIT_BOSS_UI_ASSETS = Object.freeze({
  cicBulkhead: 'assets/pitboss/pb_cic_bulkhead.webp',
  cicConsolePanel: 'assets/pitboss/pb_cic_console_panel.webp',
  op01Art: 'assets/pitboss/pb_op01_giuk_gap.webp',
  op02Art: 'assets/pitboss/pb_op02_red_squall.webp',
  op03Art: 'assets/pitboss/pb_op03_north_cape.webp'
});

export const PIT_BOSS_CAMPAIGN_MISSIONS = Object.freeze([
  Object.freeze({
    id: 'm1_giuk_sentinel',
    index: 0,
    code: 'OP-01',
    title: 'GIUK GAP SENTINEL',
    subtitle: 'North Atlantic CAP Intercept vs Soviet Recon & Backfire Probe',
    theater: 'GIUK GAP • CHART 86-N1 (96 NM)',
    artAsset: PIT_BOSS_UI_ASSETS.op01Art,
    mapTheme: 'pacific',
    cols: CAMPAIGN_GRID.cols,
    rows: CAMPAIGN_GRID.rows,
    maxTurns: 20,
    matchupSummary: 'USN (E-2C, 2x F-14A, F/A-18C) vs SOVIET (Tu-95, Tu-22M, 2x MiG-29)',
    briefing: 'CVN-65 Enterprise is holding station 84 NM west of a Soviet surface vanguard. Push your E-2C Hawkeye and mid-theater F-14A CAP east through Fog of War to spot, identify, and splash the incoming Bear-D recon and Backfire bomber raid.',
    objective: 'Identify and splash all Soviet aircraft probing the GIUK Gap.',
    p1Name: 'TF-65 ENTERPRISE',
    p2Name: 'SOVIET NORTHERN FLEET',
    ships: [
      { id: 'p1_s0', side: 'p1', shipClass: 'carrier', col: 3, row: 16, facing: 0, label: 'CVN-65 ENTERPRISE', shortName: 'CVN-65', hullCode: 'CVN-65', roleLabel: 'AN/SPS-67 RADAR HUB', radarHub: true, radarNm: 34, visNm: 9, rcs: 5.0 },
      { id: 'p1_s1', side: 'p1', shipClass: 'cruiser', col: 6, row: 11, facing: 0, label: 'CG-52 BUNKER HILL', shortName: 'CG-52', hullCode: 'CG-52', roleLabel: 'AEGIS CRUISER', radarHub: false, radarNm: 38, visNm: 9, rcs: 3.8 },
      { id: 'p2_s1', side: 'p2', shipClass: 'cruiser', col: 44, row: 13, facing: 3, label: 'CGN-099 KIROV', shortName: 'KIROV', hullCode: 'CGN-99', roleLabel: 'BATTLECRUISER', radarHub: true, radarNm: 36, visNm: 9, rcs: 3.8 },
      { id: 'p2_s2', side: 'p2', shipClass: 'frigate', col: 42, row: 20, facing: 3, label: 'DDG-402 UDALOY', shortName: 'UDALOY', hullCode: 'DDG-402', roleLabel: 'DESTROYER ESCORT', radarHub: false, radarNm: 26, visNm: 8, rcs: 2.8 }
    ],
    islands: [
      { col: 11, row: 6, name: 'FAEROE SHOAL' },
      { col: 12, row: 6, name: 'FAEROE SHOAL' },
      { col: 23, row: 16, name: 'SONAR BUOY' },
      { col: 24, row: 16, name: 'SONAR BUOY' },
      { col: 34, row: 8, name: 'ROCKALL RIDGE' },
      { col: 35, row: 24, name: 'NORTH SEAMOUNT' }
    ],
    clouds: [
      ...buildSquallCluster(27, 9, 2),
      ...buildSquallCluster(22, 23, 2)
    ],
    p1Units: [
      { card: USN_CARDS.e2c_awacs, col: 14, row: 16, facing: 0, altitude: 1 },
      { card: USN_CARDS.f14_lead,  col: 19, row: 12, facing: 0, altitude: 1 },
      { card: USN_CARDS.f14_wing,  col: 19, row: 20, facing: 0, altitude: 1 },
      { card: USN_CARDS.f18_cap,   col: 16, row: 23, facing: 0, altitude: 1 }
    ],
    p2Units: [
      { card: SOVIET_CARDS.tu95_recon, col: 28, row: 15, facing: 3, altitude: 1 },
      { card: SOVIET_CARDS.mig29_1,    col: 29, row: 11, facing: 3, altitude: 1 },
      { card: SOVIET_CARDS.mig29_2,    col: 30, row: 20, facing: 3, altitude: 1 },
      { card: SOVIET_CARDS.tu22m_1,    col: 34, row: 17, facing: 3, altitude: 1 }
    ]
  }),
  Object.freeze({
    id: 'm2_red_squall',
    index: 1,
    code: 'OP-02',
    title: 'OPERATION RED SQUALL',
    subtitle: 'Norwegian Sea Storm Ambush vs Low-Altitude Su-24 Sea-Skimmers',
    theater: 'NORWEGIAN SEA • CHART 86-N2 (96 NM)',
    artAsset: PIT_BOSS_UI_ASSETS.op02Art,
    mapTheme: 'pacific',
    cols: CAMPAIGN_GRID.cols,
    rows: CAMPAIGN_GRID.rows,
    maxTurns: 22,
    matchupSummary: 'USN (E-2C, 2x F-14A, F/A-18C, EA-6B) vs SOVIET (2x Su-24 DECK, 2x Su-27, MiG-29)',
    briefing: 'CVHG-01 Minsk has launched low-RCS Su-24M Fencers skimming the waves under heavy Norwegian Sea storm cells, covered by high-altitude Su-27 Flankers. Use E-2C look-down radar, EA-6B jamming cones, and FTC clutter filtering to hunt them out of the squalls.',
    objective: 'Intercept the low-altitude Fencer strike and clear Flanker fighter cover.',
    p1Name: 'TF-65 ENTERPRISE',
    p2Name: 'CVHG-01 MINSK GROUP',
    ships: [
      { id: 'p1_s0', side: 'p1', shipClass: 'carrier', col: 3, row: 16, facing: 0, label: 'CVN-65 ENTERPRISE', shortName: 'CVN-65', hullCode: 'CVN-65', roleLabel: 'AN/SPS-67 RADAR HUB', radarHub: true, radarNm: 34, visNm: 9, rcs: 5.0 },
      { id: 'p1_s1', side: 'p1', shipClass: 'cruiser', col: 6, row: 11, facing: 0, label: 'CG-52 BUNKER HILL', shortName: 'CG-52', hullCode: 'CG-52', roleLabel: 'AEGIS CRUISER', radarHub: false, radarNm: 38, visNm: 9, rcs: 3.8 },
      { id: 'p1_s2', side: 'p1', shipClass: 'frigate', col: 7, row: 21, facing: 0, label: 'FFG-46 RENTZ', shortName: 'FFG-46', hullCode: 'FFG-46', roleLabel: 'RADAR PICKET FRIGATE', radarHub: false, radarNm: 26, visNm: 8, rcs: 2.8 },
      { id: 'p2_s0', side: 'p2', shipClass: 'carrier', col: 44, row: 16, facing: 3, label: 'CVHG-01 MINSK', shortName: 'MINSK', hullCode: 'CVHG-01', roleLabel: 'SOVIET CARRIER FLAGSHIP', radarHub: true, radarNm: 32, visNm: 9, rcs: 5.0 },
      { id: 'p2_s1', side: 'p2', shipClass: 'cruiser', col: 41, row: 11, facing: 3, label: 'CGN-099 KIROV', shortName: 'KIROV', hullCode: 'CGN-99', roleLabel: 'BATTLECRUISER', radarHub: false, radarNm: 36, visNm: 9, rcs: 3.8 },
      { id: 'p2_s2', side: 'p2', shipClass: 'frigate', col: 40, row: 21, facing: 3, label: 'DDG-402 UDALOY', shortName: 'UDALOY', hullCode: 'DDG-402', roleLabel: 'ESCORT DESTROYER', radarHub: false, radarNm: 26, visNm: 8, rcs: 2.8 }
    ],
    islands: [
      { col: 14, row: 7, name: 'JAN MAYEN REEF' },
      { col: 24, row: 14, name: 'STORM BUOY' },
      { col: 25, row: 14, name: 'STORM BUOY' },
      { col: 32, row: 24, name: 'LOFOTEN SHOAL' }
    ],
    clouds: [
      ...buildSquallCluster(26, 9, 3),
      ...buildSquallCluster(24, 22, 3),
      ...buildSquallCluster(32, 16, 2)
    ],
    p1Units: [
      { card: USN_CARDS.e2c_awacs, col: 14, row: 16, facing: 0, altitude: 1 },
      { card: USN_CARDS.f14_lead,  col: 19, row: 11, facing: 0, altitude: 1 },
      { card: USN_CARDS.f14_wing,  col: 19, row: 21, facing: 0, altitude: 1 },
      { card: USN_CARDS.f18_cap,   col: 18, row: 16, facing: 0, altitude: 0 },
      { card: USN_CARDS.ea6b_ew,   col: 15, row: 22, facing: 0, altitude: 1 }
    ],
    p2Units: [
      { card: SOVIET_CARDS.su24_1,  col: 28, row: 10, facing: 3, altitude: 0 },
      { card: SOVIET_CARDS.su24_2,  col: 28, row: 22, facing: 3, altitude: 0 },
      { card: SOVIET_CARDS.su27_1,  col: 32, row: 12, facing: 3, altitude: 1 },
      { card: SOVIET_CARDS.su27_2,  col: 32, row: 20, facing: 3, altitude: 1 },
      { card: SOVIET_CARDS.mig29_1, col: 34, row: 16, facing: 3, altitude: 1 }
    ]
  }),
  Object.freeze({
    id: 'm3_north_cape_showdown',
    index: 2,
    code: 'OP-03',
    title: 'NORTH CAPE SHOWDOWN',
    subtitle: 'Full USN Carrier Battle Group vs Soviet Northern Fleet Heavy Strike',
    theater: 'BARENTS SEA • CHART 86-N3 (96 NM)',
    artAsset: PIT_BOSS_UI_ASSETS.op03Art,
    mapTheme: 'pacific',
    cols: CAMPAIGN_GRID.cols,
    rows: CAMPAIGN_GRID.rows,
    maxTurns: 24,
    matchupSummary: 'USN (E-2C, 2x F-14A, 2x F/A-18C, A-6E) vs SOVIET (2x Su-27, 2x MiG-29, 2x Tu-22M)',
    briefing: 'Decisive fleet clash off the North Cape. Both Carrier Battle Groups are committed 82 NM apart. Coordinate Hex-Edge wingman formations, AWACS Link-11 painting, AIM-54 Phoenix volleys, and A-6E heavy strikes to defeat the Northern Fleet air wing.',
    objective: 'Achieve fleet air superiority over the Barents Sea and destroy the Soviet strike group.',
    p1Name: 'TF-65 ENTERPRISE',
    p2Name: 'NORTHERN FLEET FLAG',
    ships: [
      { id: 'p1_s0', side: 'p1', shipClass: 'carrier', col: 3, row: 16, facing: 0, label: 'CVN-65 ENTERPRISE', shortName: 'CVN-65', hullCode: 'CVN-65', roleLabel: 'AN/SPS-67 RADAR HUB', radarHub: true, radarNm: 34, visNm: 9, rcs: 5.0 },
      { id: 'p1_s1', side: 'p1', shipClass: 'cruiser', col: 6, row: 10, facing: 0, label: 'CG-52 BUNKER HILL', shortName: 'CG-52', hullCode: 'CG-52', roleLabel: 'AEGIS CRUISER', radarHub: false, radarNm: 38, visNm: 9, rcs: 3.8 },
      { id: 'p1_s2', side: 'p1', shipClass: 'frigate', col: 7, row: 22, facing: 0, label: 'FFG-46 RENTZ', shortName: 'FFG-46', hullCode: 'FFG-46', roleLabel: 'RADAR PICKET FRIGATE', radarHub: false, radarNm: 26, visNm: 8, rcs: 2.8 },
      { id: 'p2_s0', side: 'p2', shipClass: 'carrier', col: 44, row: 16, facing: 3, label: 'CVHG-01 MINSK', shortName: 'MINSK', hullCode: 'CVHG-01', roleLabel: 'SOVIET CARRIER FLAGSHIP', radarHub: true, radarNm: 32, visNm: 9, rcs: 5.0 },
      { id: 'p2_s1', side: 'p2', shipClass: 'cruiser', col: 41, row: 10, facing: 3, label: 'CGN-099 KIROV', shortName: 'KIROV', hullCode: 'CGN-99', roleLabel: 'BATTLECRUISER', radarHub: false, radarNm: 36, visNm: 9, rcs: 3.8 },
      { id: 'p2_s2', side: 'p2', shipClass: 'frigate', col: 40, row: 22, facing: 3, label: 'DDG-402 UDALOY', shortName: 'UDALOY', hullCode: 'DDG-402', roleLabel: 'ESCORT DESTROYER', radarHub: false, radarNm: 26, visNm: 8, rcs: 2.8 }
    ],
    islands: [
      { col: 15, row: 6, name: 'BEAR ISLAND' },
      { col: 16, row: 6, name: 'BEAR ISLAND' },
      { col: 24, row: 16, name: 'NORTH CAPE BUOY' },
      { col: 33, row: 25, name: 'KOLA REEF' },
      { col: 34, row: 25, name: 'KOLA REEF' }
    ],
    clouds: [
      ...buildSquallCluster(26, 11, 2),
      ...buildSquallCluster(25, 22, 2),
      ...buildSquallCluster(35, 16, 2)
    ],
    p1Units: [
      { card: USN_CARDS.e2c_awacs, col: 14, row: 16, facing: 0, altitude: 1 },
      { card: USN_CARDS.f14_lead,  col: 20, row: 12, facing: 0, altitude: 1 },
      { card: USN_CARDS.f14_wing,  col: 20, row: 20, facing: 0, altitude: 1 },
      { card: USN_CARDS.f18_cap,   col: 18, row: 14, facing: 0, altitude: 1 },
      { card: USN_CARDS.f18_wing,  col: 18, row: 18, facing: 0, altitude: 1 },
      { card: USN_CARDS.a6_strike, col: 16, row: 22, facing: 0, altitude: 0 }
    ],
    p2Units: [
      { card: SOVIET_CARDS.su27_1,  col: 29, row: 11, facing: 3, altitude: 1 },
      { card: SOVIET_CARDS.su27_2,  col: 29, row: 21, facing: 3, altitude: 1 },
      { card: SOVIET_CARDS.mig29_1, col: 31, row: 14, facing: 3, altitude: 1 },
      { card: SOVIET_CARDS.mig29_2, col: 31, row: 18, facing: 3, altitude: 1 },
      { card: SOVIET_CARDS.tu22m_1, col: 35, row: 13, facing: 3, altitude: 1 },
      { card: SOVIET_CARDS.tu22m_2, col: 35, row: 19, facing: 3, altitude: 1 }
    ]
  })
]);

export function getCampaignMission(missionId) {
  return PIT_BOSS_CAMPAIGN_MISSIONS.find((m) => m.id === missionId) || PIT_BOSS_CAMPAIGN_MISSIONS[0];
}

export function getNextCampaignMission(missionId) {
  const idx = PIT_BOSS_CAMPAIGN_MISSIONS.findIndex((m) => m.id === missionId);
  if (idx < 0 || idx + 1 >= PIT_BOSS_CAMPAIGN_MISSIONS.length) return null;
  return PIT_BOSS_CAMPAIGN_MISSIONS[idx + 1];
}

export function loadCampaignProgress() {
  try {
    if (typeof localStorage === 'undefined') return { clearedIds: [] };
    const raw = localStorage.getItem(CAMPAIGN_STORAGE_KEY);
    if (!raw) return { clearedIds: [] };
    const parsed = JSON.parse(raw);
    const clearedIds = Array.isArray(parsed && parsed.clearedIds) ? parsed.clearedIds.filter((x) => typeof x === 'string') : [];
    return { clearedIds };
  } catch {
    return { clearedIds: [] };
  }
}

export function markCampaignMissionCleared(missionId) {
  const prog = loadCampaignProgress();
  if (missionId && !prog.clearedIds.includes(missionId)) {
    prog.clearedIds.push(missionId);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(prog));
      }
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
  }
  return prog;
}
