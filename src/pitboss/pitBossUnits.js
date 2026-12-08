// ============================================================
// PIT BOSS: PIT CARD -> TABLETOP DATASHEET, BV & TIME-BENDING TRAITS
// ============================================================
// Converts any collectible Pit Trading Card into a balanced BattleTech-style
// tabletop aircraft datasheet with discrete hex speeds, 60-deg turn clicks,
// weapon brackets, Free-Ruler Special Templates, Nested Time-Beat Traits,
// and a Battle Value (BV) budget rating.

import { computeArenaCombatStats, computeTrophyMintBonus, computeCardPowerScore } from '../pit/cardSchema.js';
import { ensureCardHexEdges } from './pitBossFormations.js';

export const AIRFRAME_TABLETOP_PROFILES = Object.freeze({
  f14: Object.freeze({
    role: 'INTERCEPTOR',
    minMove: 2,
    baseMaxMove: 5,
    abBonus: 2,
    baseTurnClicks: 2,
    beatClass: 'ace',
    spriteDay: 'assets/sprite_f14.png',
    spriteNight: 'assets/sprite_f14_swept_night.png',
    timeTrait: Object.freeze({
      id: 'swept_wing_snap',
      name: 'SWEPT-WING SNAP',
      beatLabel: 'BEAT 2 PURSUIT',
      desc: 'Gains +1 pursuit hex or facing click in Beat 2 if locked target crosses forward arc during Beat 1.'
    }),
    rulerSpecial: Object.freeze({
      id: 'precision_strafe',
      kind: 'line',
      name: 'M61 STRAFE VECTOR',
      rangeUnits: 4.6,
      halfWidthUnits: 0.34,
      damage: 24,
      cooldown: 2,
      desc: 'Drag a free-angle brass ruler up to 9.2 NM; every hostile hex along the line takes a 2D6 gun strafe.'
    })
  }),
  f18: Object.freeze({
    role: 'MULTIROLE',
    minMove: 1,
    baseMaxMove: 4,
    abBonus: 2,
    baseTurnClicks: 3,
    beatClass: 'ace',
    spriteDay: 'assets/sprite_f18.png',
    spriteNight: 'assets/sprite_f18_night.png',
    timeTrait: Object.freeze({
      id: 'high_alpha_nose',
      name: 'HIGH-ALPHA NOSE',
      beatLabel: 'BEAT 2 SNAP-AIM',
      desc: 'Free +/-1 final facing snap toward closest hostile inside 4 NM right before Beat 3 dogfight fire.'
    }),
    rulerSpecial: Object.freeze({
      id: 'amraam_fan',
      kind: 'cone',
      name: 'HORNET RADAR FAN',
      rangeUnits: 5.5,
      halfAngleDeg: 24,
      damage: 22,
      cooldown: 2,
      desc: 'Sweep a free-angle 48-deg radar cone; launches high-alpha seeker checks at up to 2 targets inside.'
    })
  }),
  f22: Object.freeze({
    role: 'STEALTH SUPERIORITY',
    minMove: 2,
    baseMaxMove: 5,
    abBonus: 2,
    baseTurnClicks: 3,
    beatClass: 'ace',
    spriteDay: 'assets/sprite_f22.png',
    spriteNight: 'assets/sprite_f22_night.png',
    timeTrait: Object.freeze({
      id: 'supercruise_ambush',
      name: 'SUPERCRUISE AMBUSH',
      beatLabel: 'BEAT 2.5 FIRST-STRIKE',
      desc: 'Fires primary weapon at the midpoint of Beat 2 before slower targets execute Beat 3 return fire.'
    }),
    rulerSpecial: Object.freeze({
      id: 'thrust_vector_slash',
      kind: 'line',
      name: 'VECTOR SLASH',
      rangeUnits: 5.0,
      halfWidthUnits: 0.36,
      damage: 28,
      cooldown: 2,
      desc: 'Free-angle hypersonic strafing line up to 10 NM with -1 To-Hit stealth surprise bonus.'
    })
  }),
  f35: Object.freeze({
    role: 'STEALTH STRIKE',
    minMove: 1,
    baseMaxMove: 4,
    abBonus: 2,
    baseTurnClicks: 2,
    beatClass: 'ace',
    spriteDay: 'assets/sprite_f35.png',
    spriteNight: 'assets/sprite_f35_night.png',
    timeTrait: Object.freeze({
      id: 'ghost_vector',
      name: 'GHOST VECTOR',
      beatLabel: 'BEAT 2 CLOAK',
      desc: 'Always moves in Beat 2 regardless of Initiative roll; immune to enemy BVR locks while at Angels 20.'
    }),
    rulerSpecial: Object.freeze({
      id: 'das_salvo',
      kind: 'cone',
      name: 'DAS OFF-BORESIGHT',
      rangeUnits: 5.8,
      halfAngleDeg: 30,
      damage: 25,
      cooldown: 2,
      desc: 'Aim a 60-deg DAS sensor cone in any direction (even off-nose!) to fire precision missiles.'
    })
  }),
  sr71: Object.freeze({
    role: 'MACH 3 RECON',
    minMove: 3,
    baseMaxMove: 6,
    abBonus: 3,
    baseTurnClicks: 1,
    beatClass: 'ace',
    spriteDay: 'assets/sprite_sr71.png',
    spriteNight: 'assets/sprite_sr71_night.png',
    timeTrait: Object.freeze({
      id: 'mach3_flash',
      name: 'MACH 3 FLASH',
      beatLabel: 'SPLIT-BEAT BLITZ',
      desc: 'Fires at the midpoint of its flight path then finishes its high-speed egress (+2 hexes) before Beat 3.'
    }),
    rulerSpecial: Object.freeze({
      id: 'sonic_corridor',
      kind: 'line',
      name: 'SONIC BOOM CORRIDOR',
      rangeUnits: 6.2,
      halfWidthUnits: 0.44,
      damage: 26,
      cooldown: 2,
      desc: 'Projects a 12.4 NM Mach-3 shock corridor that damages and disorients (+1 TN) every jet crossed.'
    })
  }),
  x29: Object.freeze({
    role: 'CANARD DRIFTER',
    minMove: 1,
    baseMaxMove: 5,
    abBonus: 2,
    baseTurnClicks: 3,
    beatClass: 'ace',
    spriteDay: 'assets/sprite_x29.png',
    spriteNight: 'assets/sprite_x29_night.png',
    timeTrait: Object.freeze({
      id: 'drift_slip',
      name: 'DRIFT SLIP',
      beatLabel: 'BEAT 2 LATE PIVOT',
      desc: 'Automatically bends final hex facing +/-1 click to track its locked target after Beat 1 movement.'
    }),
    rulerSpecial: Object.freeze({
      id: 'forward_sweep_rake',
      kind: 'line',
      name: 'CANARD DRIFT RAKE',
      rangeUnits: 4.5,
      halfWidthUnits: 0.36,
      damage: 26,
      cooldown: 2,
      desc: 'Drag a free-angle firing ruler up to 9 NM off-axis while sliding sideways through a high-G turn.'
    })
  }),
  a6: Object.freeze({
    role: 'HEAVY STRIKE',
    minMove: 1,
    baseMaxMove: 3,
    abBonus: 1,
    baseTurnClicks: 2,
    beatClass: 'line',
    spriteDay: 'assets/sprite_a6.png',
    spriteNight: 'assets/sprite_a6_night.png',
    timeTrait: Object.freeze({
      id: 'iron_hand_strike',
      name: 'IRON HAND ARMOR',
      beatLabel: 'HEAVY BREACHER',
      desc: 'Reinforced titanium tub reduces crit severity; splash templates ignore Hard Deck island cover.'
    }),
    rulerSpecial: Object.freeze({
      id: 'napalm_carpet',
      kind: 'circle',
      name: 'MK-77 NAPALM DROP',
      rangeUnits: 4.2,
      radiusUnits: 1.35,
      damage: 28,
      burnTurns: 2,
      cooldown: 2,
      desc: 'Place a free-centered blast circle up to 8.4 NM away; scorches touched hexes and ignites fire for 2 turns.'
    })
  }),
  ea6b: Object.freeze({
    role: 'ELECTRONIC WARFARE',
    minMove: 1,
    baseMaxMove: 3,
    abBonus: 1,
    baseTurnClicks: 2,
    beatClass: 'recon',
    spriteDay: 'assets/sprite_ea6b.png',
    spriteNight: 'assets/sprite_ea6b_night.png',
    timeTrait: Object.freeze({
      id: 'ecm_blackout',
      name: 'ALQ-99 BLACKOUT',
      beatLabel: 'BEAT 0 JAMMER',
      desc: 'Resolves in Beat 0 before any weapons; jammed hostiles suffer +2 TN and lose all BVR missile locks.'
    }),
    rulerSpecial: Object.freeze({
      id: 'alq99_jam_cone',
      kind: 'cone',
      name: 'ECM JAMMING WEDGE',
      rangeUnits: 7.2,
      halfAngleDeg: 28,
      damage: 0,
      jamTurns: 1,
      cooldown: 1,
      desc: 'Sweep a 56-deg electronic blackout cone across 14.4 NM in Beat 0, blinding enemy radar locks and adding +2 TN.'
    })
  }),
  e2c: Object.freeze({
    role: 'AWACS COMMAND',
    minMove: 1,
    baseMaxMove: 3,
    abBonus: 1,
    baseTurnClicks: 1,
    beatClass: 'recon',
    spriteDay: 'assets/sprite_e2c.png',
    spriteNight: 'assets/sprite_e2c_night.png',
    timeTrait: Object.freeze({
      id: 'awacs_databank',
      name: 'HAWKEYE DATALINK',
      beatLabel: 'BEAT 0 COMMAND',
      desc: 'Grants +2 Squadron Initiative every round; painted enemies inside radar cone take -1 TN from all allies.'
    }),
    rulerSpecial: Object.freeze({
      id: 'aps138_paint_cone',
      kind: 'cone',
      name: 'APS-138 RADAR SWEEP',
      rangeUnits: 8.5,
      halfAngleDeg: 32,
      damage: 0,
      paintTurns: 1,
      cooldown: 1,
      desc: 'Sweep a 64-deg AWACS datalink cone across 17 NM in Beat 0; paints targets for -1 TN and clears stealth.'
    })
  }),
  s3b: Object.freeze({
    role: 'SEA CONTROL',
    minMove: 1,
    baseMaxMove: 3,
    abBonus: 1,
    baseTurnClicks: 2,
    beatClass: 'line',
    spriteDay: 'assets/sprite_s3b.png',
    spriteNight: 'assets/sprite_s3b_night.png',
    timeTrait: Object.freeze({
      id: 'sea_control_hunter',
      name: 'HARPOON TRACKER',
      beatLabel: 'DECK SPECIALIST',
      desc: 'Gains -1 TN against Hard Deck targets and replenishes +1 Flare charge every second round.'
    }),
    rulerSpecial: Object.freeze({
      id: 'harpoon_salvo',
      kind: 'circle',
      name: 'AGM-84 CLUSTER',
      rangeUnits: 5.5,
      radiusUnits: 1.25,
      damage: 26,
      cooldown: 2,
      desc: 'Drop a free-centered maritime strike ring up to 11 NM away; bonus +6 damage vs Hard Deck targets.'
    })
  }),
  ac130: Object.freeze({
    role: 'HEAVY GUNSHIP',
    minMove: 1,
    baseMaxMove: 2,
    abBonus: 1,
    baseTurnClicks: 2,
    beatClass: 'line',
    spriteDay: 'assets/sprite_ac130.png',
    spriteNight: 'assets/sprite_ac130_night.png',
    timeTrait: Object.freeze({
      id: 'spooky_orbit',
      name: 'PYLON ORBIT',
      beatLabel: 'PORT BROADSIDE',
      desc: 'Fires heavy cannons from a wide 90-deg port-side broadside arc while orbiting target hexes.'
    }),
    rulerSpecial: Object.freeze({
      id: 'howitzer_105',
      kind: 'circle',
      name: '105MM HOWITZER SHELL',
      rangeUnits: 5.2,
      radiusUnits: 1.45,
      damage: 34,
      burnTurns: 1,
      cooldown: 2,
      desc: 'Drop a massive 105mm free-centered splash template up to 10.4 NM off port flank; heavy blast & fire.'
    })
  }),
  s4: Object.freeze({
    role: 'EXOTIC INTERCEPTOR',
    minMove: 1,
    baseMaxMove: 5,
    abBonus: 2,
    baseTurnClicks: 3,
    beatClass: 'ace',
    spriteDay: 'assets/sprite_s4saucer.png',
    spriteNight: 'assets/sprite_s4saucer_night.png',
    timeTrait: Object.freeze({
      id: 'chrono_phase',
      name: 'CHRONO PHASE',
      beatLabel: 'BEAT 2 WARP',
      desc: 'Blinks along a free-ruler vector at the end of Beat 2; incoming Beat 3 missiles suffer +2 TN.'
    }),
    rulerSpecial: Object.freeze({
      id: 'gravitic_blink',
      kind: 'blink',
      name: 'ELEMENT-115 BLINK',
      rangeUnits: 4.5,
      damage: 20,
      cooldown: 2,
      desc: 'Drag a free-angle warp vector up to 9 NM to blink directly onto the destination hex and pulse nearby foes.'
    })
  })
});

export function normalizePitBossAircraftId(rawId) {
  const k = String(rawId || 'f14').toLowerCase();
  if (k === 'fa18') return 'f18';
  return AIRFRAME_TABLETOP_PROFILES[k] ? k : 'f14';
}

export function getAirframeTabletopProfile(aircraftId) {
  return AIRFRAME_TABLETOP_PROFILES[normalizePitBossAircraftId(aircraftId)];
}

/**
 * Builds the discrete tabletop weapons rack for a Pit Card.
 * Distances are expressed in continuous hex-units (1.0 hex-unit = 2.0 NM).
 */
export function buildUnitWeapons(card, arenaStats, profile) {
  const w = (card && card.weapons) || {};
  const gunScale = Math.max(0.75, Math.min(1.65, (arenaStats.gunDps || 42) / 44));
  const ordScale = Math.max(0.8, Math.min(1.55, 0.88 + (arenaStats.ordnanceRating || 20) / 140));
  const isGunship = profile.timeTrait.id === 'spooky_orbit';

  const rack = [
    {
      id: 'vulcan',
      label: isGunship ? '40mm Bofors Broadside' : 'M61 Vulcan',
      shortLabel: isGunship ? '40MM' : 'VULCAN',
      kind: 'gun',
      arc: isGunship ? 'port_broadside' : 'nose',
      shortR: 2.2,
      medR: 3.6,
      longR: 4.6,
      damage: Math.round((isGunship ? 26 : 19) * gunScale),
      ammo: -1, // unlimited
      maxAmmo: -1,
      flaresBlock: false
    }
  ];

  const swLvl = Number(w.sidewinder) || 0;
  if (swLvl > 0 || profile.role.includes('INTERCEPTOR') || profile.role.includes('MULTIROLE') || profile.role.includes('STEALTH')) {
    rack.push({
      id: 'sidewinder',
      label: 'AIM-9L Sidewinder',
      shortLabel: 'AIM-9',
      kind: 'ir_missile',
      arc: 'forward_cone',
      shortR: 2.6,
      medR: 4.4,
      longR: 5.6,
      damage: Math.round((23 + Math.min(4, swLvl) * 2) * ordScale),
      ammo: Math.max(2, 2 + Math.min(3, swLvl)),
      maxAmmo: Math.max(2, 2 + Math.min(3, swLvl)),
      flaresBlock: true,
      flareTN: 7
    });
  }

  const spLvl = Number(w.sparrow) || 0;
  if (spLvl > 0) {
    rack.push({
      id: 'sparrow',
      label: 'AIM-7M Sparrow',
      shortLabel: 'AIM-7',
      kind: 'radar_missile',
      arc: 'forward_cone',
      shortR: 3.4,
      medR: 5.6,
      longR: 7.2,
      damage: Math.round((26 + Math.min(4, spLvl) * 2.5) * ordScale),
      ammo: Math.max(2, 1 + Math.min(3, spLvl)),
      maxAmmo: Math.max(2, 1 + Math.min(3, spLvl)),
      flaresBlock: true,
      flareTN: 8
    });
  }

  const phLvl = Number(w.phoenix) || 0;
  if (phLvl > 0 || normalizePitBossAircraftId(card && card.aircraftId) === 'f14') {
    rack.push({
      id: 'phoenix',
      label: 'AIM-54C Phoenix',
      shortLabel: 'AIM-54',
      kind: 'radar_missile',
      arc: 'forward_cone',
      shortR: 4.5,
      medR: 7.0,
      longR: 9.2,
      damage: Math.round((31 + Math.min(4, phLvl) * 3) * ordScale),
      ammo: Math.max(1, Math.min(4, phLvl || 1)),
      maxAmmo: Math.max(1, Math.min(4, phLvl || 1)),
      flaresBlock: true,
      flareTN: 8
    });
  }

  return rack;
}

/**
 * Computes transparent Battle Value (BV) for a Pit Boss tabletop datasheet
 * so players immediately see unit cost and can transition to points-cap squadrons.
 */
export function computePitBossBV(sheet) {
  if (!sheet) return 200;
  let bv = 0;
  bv += Math.round(sheet.maxHull * 1.15);
  bv += Math.round(sheet.armorMit * 240);
  bv += sheet.maxMove * 24 + sheet.turnClicks * 22;
  bv += (6 - sheet.baseSkill) * 42;
  bv += sheet.maxFlares * 16;
  const maxWepDmg = (sheet.weapons || []).reduce((acc, w) => Math.max(acc, w.damage || 0), 18);
  bv += maxWepDmg * 2 + (sheet.weapons ? sheet.weapons.length * 14 : 0);
  if (sheet.beatClass === 'ace') bv += 35;
  else if (sheet.beatClass === 'recon') bv += 40;
  return Math.max(150, Math.round(bv / 5) * 5);
}

/**
 * Converts a Pit Trading Card into a full Pit Boss tabletop unit datasheet.
 */
export function buildPitBossDatasheet(card) {
  const safeCard = card || {};
  const acId = normalizePitBossAircraftId(safeCard.aircraftId);
  const profile = getAirframeTabletopProfile(acId);
  const arenaStats = computeArenaCombatStats(safeCard);
  const trophy = computeTrophyMintBonus(safeCard);

  const rarity = safeCard.rarity || 'standard';
  let baseSkill = 4;
  if (rarity === 'trash') baseSkill = 5;
  else if (rarity === 'topgun' || rarity === 'mythic' || trophy.grade >= 4) baseSkill = 3;

  const speedBonusHex = arenaStats.speedPx >= 375 ? 1 : (arenaStats.speedPx <= 245 ? -1 : 0);
  const maxMove = Math.max(profile.minMove + 1, Math.min(7, profile.baseMaxMove + speedBonusHex));
  const turnBonusClick = arenaStats.turnRate >= 12.2 ? 1 : (arenaStats.turnRate <= 7.2 ? -1 : 0);
  const turnClicks = Math.max(1, Math.min(3, profile.baseTurnClicks + turnBonusClick));

  const isHeavy = acId === 'a6' || acId === 'ac130' || acId === 'e2c' || acId === 'ea6b' || acId === 's3b';
  const maxHull = Math.max(65, Math.min(220, Math.round(arenaStats.arenaHull * (isHeavy ? 0.56 : 0.44))));
  const armorMit = Number(Math.max(0.04, Math.min(0.42, (arenaStats.armorMit || 0.08) + (isHeavy ? 0.08 : 0))).toFixed(2));
  const maxFlares = Math.max(0, Math.min(5, arenaStats.flareCharges));
  const weapons = buildUnitWeapons(safeCard, arenaStats, profile);

  const useNight = rarity === 'classified' || rarity === 'mythic';
  const sheet = {
    cardId: safeCard.id || `unit_${acId}`,
    title: safeCard.title || `${acId.toUpperCase()} FIGHTER`,
    callsign: safeCard.callsign || 'VIPER',
    aircraftId: acId,
    aircraftName: safeCard.aircraftName || acId.toUpperCase(),
    rarity,
    role: profile.role,
    beatClass: profile.beatClass,
    spriteAsset: useNight ? profile.spriteNight : profile.spriteDay,
    maxHull,
    armorMit,
    minMove: profile.minMove,
    maxMove,
    abBonus: profile.abBonus,
    turnClicks,
    baseSkill,
    maxFlares,
    weapons,
    timeTrait: profile.timeTrait,
    rulerSpecial: profile.rulerSpecial,
    rcs: Number.isFinite(safeCard.rcs) ? safeCard.rcs : undefined,
    powerScore: safeCard.powerScore || computeCardPowerScore(safeCard),
    hexEdges: ensureCardHexEdges(safeCard)
  };
  sheet.bv = computePitBossBV(sheet);
  return sheet;
}

/**
 * Built-in zero-risk starter loaner cards across diverse naval aviation roles
 * so players and friends can immediately test 1v1, 2v2, and 4v4 Pit Boss matches.
 */
export const PIT_BOSS_LOANER_CARDS = Object.freeze([
  Object.freeze({
    id: 'pb_loaner_f14_wolfpack',
    origin: 'loaner',
    rarity: 'milspec',
    title: 'VF-1 WOLFPACK LEAD',
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    callsign: 'MAVERICK',
    maxHp: 112,
    weapons: { vulcan: 3, sidewinder: 2, sparrow: 1, phoenix: 2, flares: 2, sweep: 2 },
    cardMods: { speedBonus: 0.12, gunDmgBonus: 0.12 },
    hexEdges: Object.freeze(['red', 'cyan', 'emerald', 'dead', 'amber', 'red'])
  }),
  Object.freeze({
    id: 'pb_loaner_f18_knifefight',
    origin: 'loaner',
    rarity: 'milspec',
    title: 'VFA-25 KNIFEFIGHTER',
    aircraftId: 'f18',
    aircraftName: 'F/A-18C Hornet',
    callsign: 'STING',
    maxHp: 118,
    weapons: { vulcan: 3, sidewinder: 3, sparrow: 2, phoenix: 0, flares: 2, sweep: 2 },
    cardMods: { turnBonus: 0.18, gunRofBonus: 0.14 },
    hexEdges: Object.freeze(['red', 'emerald', 'amber', 'dead', 'cyan', 'red'])
  }),
  Object.freeze({
    id: 'pb_loaner_e2c_hawkeye',
    origin: 'loaner',
    rarity: 'classified',
    title: 'VAW-117 HAWKEYE CIC',
    aircraftId: 'e2c',
    aircraftName: 'E-2C Hawkeye',
    callsign: 'OVERLORD',
    maxHp: 148,
    weapons: { vulcan: 1, sidewinder: 0, sparrow: 0, phoenix: 0, flares: 3, sweep: 0 },
    cardMods: { armorMitBonus: 0.14 },
    hexEdges: Object.freeze(['cyan', 'emerald', 'cyan', 'amber', 'gold', 'cyan'])
  }),
  Object.freeze({
    id: 'pb_loaner_ea6b_prowler',
    origin: 'loaner',
    rarity: 'classified',
    title: 'VAQ-136 IRON JAMMER',
    aircraftId: 'ea6b',
    aircraftName: 'EA-6B Prowler',
    callsign: 'STATIC',
    maxHp: 142,
    weapons: { vulcan: 2, sidewinder: 1, sparrow: 1, phoenix: 0, flares: 3, sweep: 0 },
    cardMods: { armorMitBonus: 0.12 },
    hexEdges: Object.freeze(['cyan', 'amber', 'gold', 'emerald', 'cyan', 'emerald'])
  }),
  Object.freeze({
    id: 'pb_loaner_f22_raptor',
    origin: 'loaner',
    rarity: 'topgun',
    title: 'RAPTOR SHADOW ONE',
    aircraftId: 'f22',
    aircraftName: 'F-22A Raptor',
    callsign: 'SPECTER',
    maxHp: 116,
    weapons: { vulcan: 4, sidewinder: 3, sparrow: 2, phoenix: 0, flares: 2, sweep: 3 },
    cardMods: { speedBonus: 0.20, turnBonus: 0.22, gunDmgBonus: 0.18 },
    hexEdges: Object.freeze(['gold', 'red', 'cyan', 'emerald', 'amber', 'red'])
  }),
  Object.freeze({
    id: 'pb_loaner_x29_drifter',
    origin: 'loaner',
    rarity: 'classified',
    title: 'X-29A FORWARD SWEEP',
    aircraftId: 'x29',
    aircraftName: 'X-29A Experimental',
    callsign: 'RAZOR',
    maxHp: 102,
    weapons: { vulcan: 4, sidewinder: 2, sparrow: 0, phoenix: 0, flares: 2, sweep: 3 },
    cardMods: { turnBonus: 0.30, speedBonus: 0.14 },
    hexEdges: Object.freeze(['red', 'amber', 'red', 'dead', 'cyan', 'amber'])
  }),
  Object.freeze({
    id: 'pb_loaner_sr71_habu',
    origin: 'loaner',
    rarity: 'topgun',
    title: 'DET-1 HABU FLASH',
    aircraftId: 'sr71',
    aircraftName: 'SR-71A Blackbird',
    callsign: 'HABU',
    maxHp: 108,
    weapons: { vulcan: 2, sidewinder: 0, sparrow: 2, phoenix: 2, flares: 3, sweep: 3 },
    cardMods: { speedBonus: 0.35 },
    hexEdges: Object.freeze(['amber', 'gold', 'cyan', 'amber', 'cyan', 'emerald'])
  }),
  Object.freeze({
    id: 'pb_loaner_a6_intruder',
    origin: 'loaner',
    rarity: 'standard',
    title: 'VA-115 IRON HAND',
    aircraftId: 'a6',
    aircraftName: 'A-6E Intruder',
    callsign: 'HAMMER',
    maxHp: 158,
    weapons: { vulcan: 3, sidewinder: 1, sparrow: 0, phoenix: 0, flares: 3, sweep: 0 },
    cardMods: { armorMitBonus: 0.16, munitionDmgBonus: 0.20 },
    hexEdges: Object.freeze(['red', 'dead', 'emerald', 'amber', 'dead', 'red'])
  }),
  Object.freeze({
    id: 'pb_loaner_ac130_spooky',
    origin: 'loaner',
    rarity: 'classified',
    title: 'SPOOKY 01 GUNSHIP',
    aircraftId: 'ac130',
    aircraftName: 'AC-130H Spectre',
    callsign: 'SPOOKY',
    maxHp: 185,
    weapons: { vulcan: 4, sidewinder: 0, sparrow: 0, phoenix: 0, flares: 4, sweep: 0 },
    cardMods: { armorMitBonus: 0.20, gunDmgBonus: 0.20 },
    hexEdges: Object.freeze(['emerald', 'red', 'emerald', 'dead', 'red', 'amber'])
  })
]);

export function getDefaultLoanerSquad(format = '2v2', side = 'p1') {
  const count = format === '1v1' ? 1 : (format === '4v4' ? 4 : 2);
  const p1Pool = [
    PIT_BOSS_LOANER_CARDS[0], // F-14A
    PIT_BOSS_LOANER_CARDS[2], // E-2C Hawkeye
    PIT_BOSS_LOANER_CARDS[5], // X-29A Drifter
    PIT_BOSS_LOANER_CARDS[7]  // A-6E Intruder
  ];
  const p2Pool = [
    PIT_BOSS_LOANER_CARDS[1], // F/A-18C
    PIT_BOSS_LOANER_CARDS[3], // EA-6B Prowler
    PIT_BOSS_LOANER_CARDS[4], // F-22A Raptor
    PIT_BOSS_LOANER_CARDS[8]  // AC-130H Spooky
  ];
  const src = side === 'p2' ? p2Pool : p1Pool;
  return src.slice(0, count).map((c) => ({ ...c }));
}
