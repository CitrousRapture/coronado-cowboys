// ============================================================
// THE PIT: HAND-CRAFTED DUST FORGE CATALOG (BONEYARD TRASH -> MYTHIC CHASE)
// ============================================================
// Common pulls are comedic boneyard wrecks; Mythic Chase cards are bespoke,
// unbuildable arena legends hand-tuned to be genuine threats in 1v1 duels.

import { computeCardPowerScore, generatePitCardId } from './cardSchema.js';
import { rollHexEdgesForRarity } from '../pitboss/pitBossFormations.js';

export const CHASE_CARD_BLUEPRINTS = Object.freeze([
  // ---------------- BONEYARD TRASH (Common comedic pulls) ----------------
  Object.freeze({
    templateId: 'trash_leaky_tf30',
    rarity: 'trash',
    title: 'LEAKY TF30 TOMCAT',
    subtitle: 'F-14A Boneyard Pull • Compressor Stall',
    flavor: 'Smokes on idle and coughs black soot whenever you touch the afterburner. Still flies... mostly.',
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    pilotId: 'maverick',
    callsign: 'GREASE',
    maxHp: 88,
    weapons: { vulcan: 1, sidewinder: 0, sparrow: 0, phoenix: 0, wingman: 0, flares: 0, afterburner: 0, sweep: 0 },
    cardMods: { gunDmgBonus: -0.05, speedBonus: -0.08 },
    capstones: { guns: null, flight: null, defense: null, munitions: null },
    customPerks: [{ key: 'leaky_burner', label: 'LEAKY BURNER', desc: 'Leaves thick black oil smoke; -8% top airspeed.' }],
    trashPenalty: 68
  }),
  Object.freeze({
    templateId: 'trash_mig_bait',
    rarity: 'trash',
    title: 'NO-FLARES MIG BAIT',
    subtitle: 'F-14A Training Frame • Empty Countermeasures',
    flavor: 'Ordnance crew forgot to load the ALE-39 buckets. Just dodge, kid.',
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    pilotId: 'goose',
    callsign: 'BAIT',
    maxHp: 92,
    weapons: { vulcan: 1, sidewinder: 1, sparrow: 0, phoenix: 0, wingman: 0, flares: 0, afterburner: 0, sweep: 0 },
    cardMods: { gunRofBonus: 0.05 },
    capstones: { guns: null, flight: null, defense: null, munitions: null },
    customPerks: [{ key: 'no_flares', label: 'ZERO CHAFF', desc: 'Starts duels with 0 flare charges.' }],
    trashPenalty: 62
  }),
  Object.freeze({
    templateId: 'trash_bent_sweep',
    rarity: 'trash',
    title: 'STUCK-WING TRAINER',
    subtitle: 'F-14A Salvage • Welded 68-Deg Sweep',
    flavor: 'Wings jammed half-back after a hard 4-wire trap. Turns like a cruise ship.',
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    pilotId: 'jester',
    callsign: 'CLANK',
    maxHp: 96,
    weapons: { vulcan: 1, sidewinder: 0, sparrow: 0, phoenix: 0, wingman: 0, flares: 1, afterburner: 0, sweep: 0 },
    cardMods: { turnBonus: -0.18, speedBonus: 0.06 },
    capstones: { guns: null, flight: null, defense: null, munitions: null },
    customPerks: [{ key: 'jammed_wings', label: 'WELDED SWEEP', desc: 'Sluggish G-turns, slightly faster straight line.' }],
    trashPenalty: 58
  }),
  Object.freeze({
    templateId: 'trash_clogged_drum',
    rarity: 'trash',
    title: 'JAMMED VULCAN SPECIAL',
    subtitle: 'F-14A Scrapyard • Rusted Feed Chute',
    flavor: 'Fires every other Tuesday, but the hull is patched with half-inch boiler plate.',
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    pilotId: 'viper',
    callsign: 'RUSTY',
    maxHp: 118,
    weapons: { vulcan: 1, sidewinder: 0, sparrow: 0, phoenix: 0, wingman: 0, flares: 0, afterburner: 0, sweep: 0 },
    cardMods: { gunRofBonus: -0.16, armorMitBonus: 0.06 },
    capstones: { guns: null, flight: null, defense: null, munitions: null },
    customPerks: [{ key: 'rusted_drum', label: 'RUSTED FEED', desc: 'Slower 20mm spool, modest boiler-plate armor.' }],
    trashPenalty: 64
  }),
  Object.freeze({
    templateId: 'trash_deck_tug',
    rarity: 'trash',
    title: 'HANGAR QUEEN #404',
    subtitle: 'F/A-18C Cannibalized Parts Jet',
    flavor: 'Missing two radar panels and an altimeter. Great for crushing straight into Dust.',
    aircraftId: 'fa18',
    aircraftName: 'F/A-18C Hornet',
    pilotId: 'iceman',
    callsign: 'SCRAP',
    maxHp: 94,
    weapons: { vulcan: 1, sidewinder: 1, sparrow: 0, phoenix: 0, wingman: 0, flares: 0, afterburner: 0, sweep: 0 },
    cardMods: { gunDmgBonus: -0.06 },
    capstones: { guns: null, flight: null, defense: null, munitions: null },
    customPerks: [{ key: 'spare_parts', label: 'PARTS DONOR', desc: 'Stripped avionics; crush for easy Card Dust.' }],
    trashPenalty: 60
  }),

  // ---------------- STANDARD ISSUE ----------------
  Object.freeze({
    templateId: 'std_vf1_line',
    rarity: 'standard',
    title: 'VF-1 LINE TOMCAT',
    subtitle: 'F-14A Fleet Standard • Combat Ready',
    flavor: 'Fresh off Catapult 1 with bore-sighted Vulcan drums and twin Sidewinders.',
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    pilotId: 'maverick',
    callsign: 'WOLFPACK',
    maxHp: 122,
    weapons: { vulcan: 2, sidewinder: 2, sparrow: 0, phoenix: 0, wingman: 0, flares: 1, afterburner: 0, sweep: 1 },
    cardMods: { gunDmgBonus: 0.09, speedBonus: 0.05 },
    capstones: { guns: null, flight: null, defense: null, munitions: null },
    customPerks: [],
    trashPenalty: 0
  }),
  Object.freeze({
    templateId: 'std_hornet_cap',
    rarity: 'standard',
    title: 'BLUE ANGELS SPARE',
    subtitle: 'F/A-18C Hornet • Crisp Turn Fighter',
    flavor: 'High-alpha nose authority tuned for tight mid-ocean knife fights.',
    aircraftId: 'fa18',
    aircraftName: 'F/A-18C Hornet',
    pilotId: 'iceman',
    callsign: 'SKIPPER',
    maxHp: 120,
    weapons: { vulcan: 2, sidewinder: 1, sparrow: 1, phoenix: 0, wingman: 0, flares: 1, afterburner: 0, sweep: 2 },
    cardMods: { turnBonus: 0.12, gunCritChance: 0.08 },
    capstones: { guns: null, flight: null, defense: null, munitions: null },
    customPerks: [],
    trashPenalty: 0
  }),

  // ---------------- MIL-SPEC ----------------
  Object.freeze({
    templateId: 'mil_saphei_brawler',
    rarity: 'milspec',
    title: 'PACIFIC GUNS INSTRUCTOR',
    subtitle: 'F-14A Tomcat • SAPHEI Close-Range Specialist',
    flavor: 'Packed with PGU-28 explosive shells and a tight optical lead computer.',
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    pilotId: 'viper',
    callsign: 'SABRE-01',
    maxHp: 142,
    weapons: { vulcan: 4, sidewinder: 2, sparrow: 1, phoenix: 0, wingman: 0, flares: 2, afterburner: 0, sweep: 2 },
    cardMods: { gunDmgBonus: 0.18, gunSplashR: 44, gunSplashRatio: 0.34, gunCritChance: 0.14 },
    capstones: { guns: null, flight: null, defense: null, munitions: null },
    customPerks: [],
    trashPenalty: 0
  }),
  Object.freeze({
    templateId: 'mil_burner_interceptor',
    rarity: 'milspec',
    title: 'MACH-2 INTERCEPTOR',
    subtitle: 'F-14A Tomcat • Hit-and-Run Flanker',
    flavor: 'Built to live on the edge of the closing storm and strike from high altitude.',
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    pilotId: 'slider',
    callsign: 'SCORCH',
    maxHp: 132,
    weapons: { vulcan: 3, sidewinder: 2, sparrow: 2, phoenix: 0, wingman: 0, flares: 2, afterburner: 1, sweep: 3 },
    cardMods: { speedBonus: 0.16, abChargeBonus: 0.25, rollCdReduction: 0.22, postRollRofBonus: 0.24 },
    capstones: { guns: null, flight: null, defense: null, munitions: null },
    customPerks: [],
    trashPenalty: 0
  }),

  // ---------------- CLASSIFIED ----------------
  Object.freeze({
    templateId: 'cls_awg9_sniper',
    rarity: 'classified',
    title: 'BLACK-OPS FLEET DEFENDER',
    subtitle: 'F-14A Tomcat • Full AWG-9 Missile Rack',
    flavor: 'Carries live AIM-54 Phoenix pallets and twin VF-1 escorts into the Pit.',
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    pilotId: 'iceman',
    callsign: 'ZERO-COLD',
    maxHp: 158,
    weapons: { vulcan: 4, sidewinder: 3, sparrow: 3, phoenix: 2, wingman: 1, flares: 3, afterburner: 1, sweep: 2 },
    cardMods: { munitionDmgBonus: 0.24, gunCritChance: 0.18, armorMitBonus: 0.12 },
    capstones: { guns: null, flight: null, defense: null, munitions: 'alpha_dominance' },
    customPerks: [],
    trashPenalty: 0
  }),
  Object.freeze({
    templateId: 'cls_iron_intruder',
    rarity: 'classified',
    title: 'TITANIUM JUGGERNAUT',
    subtitle: 'A-6E Intruder • Armored Gunboat',
    flavor: 'Absorbs cannon bursts that shred lighter jets and wins every closing-ring brawl.',
    aircraftId: 'a6',
    aircraftName: 'A-6E Intruder',
    pilotId: 'jester',
    callsign: 'ANVIL-6',
    maxHp: 210,
    weapons: { vulcan: 4, sidewinder: 2, sparrow: 2, phoenix: 2, wingman: 0, flares: 3, afterburner: 1, sweep: 1 },
    cardMods: { armorMitBonus: 0.22, gunDmgBonus: 0.20, gunSplashR: 52, gunSplashRatio: 0.36 },
    capstones: { guns: null, flight: null, defense: 'gooses_guardian', munitions: null },
    customPerks: [],
    trashPenalty: 0
  }),

  // ---------------- ACE TIER (Unique Ace Pilots + Gold Trophy Foil) ----------------
  Object.freeze({
    templateId: 'tg_devils_tomcat',
    rarity: 'topgun',
    title: "DEVIL'S ANVIL ACE",
    subtitle: 'F-14A Tomcat • Molten DU Incendiary Guns',
    flavor: 'Ace Tier trophy frame loaded with incendiary drums and razor-sharp snap rolls.',
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    pilotId: 'tg_callahan',
    pilotName: 'LT. JACK "ANVIL" CALLAHAN',
    portraitAsset: 'assets/pit_portrait_tg_callahan.png',
    callsign: 'ANVIL',
    maxHp: 174,
    weapons: { vulcan: 5, sidewinder: 3, sparrow: 3, phoenix: 2, wingman: 1, flares: 3, afterburner: 2, sweep: 3 },
    cardMods: { gunDmgBonus: 0.42, gunRofBonus: 0.30, gunSplashR: 58, gunSplashRatio: 0.38, gunBurnDps: 42, speedBonus: 0.14 },
    capstones: { guns: 'devils_anvil', flight: null, defense: null, munitions: null },
    customPerks: [{ key: 'topgun_edge', label: 'TROPHY TRIM', desc: '+10% opening burst punch in the first 20s.' }],
    trashPenalty: 0
  }),
  Object.freeze({
    templateId: 'tg_hornet_knifefighter',
    rarity: 'topgun',
    title: 'HORNET KNIFE-FIGHTER',
    subtitle: 'F/A-18C Hornet • High-Alpha Dogfight Trophy',
    flavor: 'Built for ruthless closing-ring merge turns. Snaps onto a six faster than any Tomcat can track.',
    aircraftId: 'fa18',
    aircraftName: 'F/A-18C Hornet',
    pilotId: 'tg_reyes',
    pilotName: 'LT. MAYA "SABRE-6" REYES',
    portraitAsset: 'assets/pit_portrait_tg_reyes.png',
    callsign: 'SABRE-6',
    maxHp: 168,
    weapons: { vulcan: 5, sidewinder: 4, sparrow: 3, phoenix: 1, wingman: 1, flares: 4, afterburner: 2, sweep: 4 },
    cardMods: { gunDmgBonus: 0.34, gunRofBonus: 0.34, gunCritChance: 0.22, speedBonus: 0.20, turnBonus: 0.28, rollCdReduction: 0.32 },
    capstones: { guns: null, flight: 'mach_ghost', defense: null, munitions: null },
    customPerks: [{ key: 'topgun_edge', label: 'APEX MERGE', desc: '+28% snap-turn rate inside the closing storm.' }],
    trashPenalty: 0
  }),

  // ---------------- MYTHIC CHASE LEGENDS (Unique Bespoke Aces + Prismatic Holo!) ----------------
  Object.freeze({
    templateId: 'mythic_black_phantom_zero',
    rarity: 'mythic',
    title: 'BLACK PHANTOM ZERO',
    subtitle: 'UNBUILDABLE MYTHIC • Experimental F-14X',
    flavor: 'Declassified black-projects Tomcat. Twin-linked molten SAPHEI drums paired with permanent Mach Ghost sonic rolls.',
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    pilotId: 'mythic_phantom',
    pilotName: 'CDR. VANCE "PHANTOM" KOWALSKI',
    portraitAsset: 'assets/pit_portrait_mythic_phantom.png',
    callsign: 'PHANTOM-0',
    maxHp: 215,
    weapons: { vulcan: 5, sidewinder: 4, sparrow: 4, phoenix: 3, wingman: 2, flares: 4, afterburner: 3, sweep: 4 },
    cardMods: {
      gunDmgBonus: 0.52,
      gunRofBonus: 0.38,
      gunCritChance: 0.24,
      gunSplashR: 64,
      gunSplashRatio: 0.42,
      gunBurnDps: 52,
      speedBonus: 0.28,
      turnBonus: 0.26,
      rollCdReduction: 0.45,
      postRollRofBonus: 0.48
    },
    capstones: { guns: 'devils_anvil', flight: 'mach_ghost', defense: null, munitions: null },
    customPerks: [
      { key: 'twin_saphei', label: 'TWIN-LINKED DU', desc: 'Unbuildable dual-feed 20mm incendiary streams.' },
      { key: 'mach_vector', label: 'THRUST VECTORING', desc: '+52 px/s cruise & instant snap-turn authority.' }
    ],
    trashPenalty: 0
  }),
  Object.freeze({
    templateId: 'mythic_ghost_coronado',
    rarity: 'mythic',
    title: 'GHOST OF CORONADO',
    subtitle: 'UNBUILDABLE MYTHIC • Phantom Carrier Specter',
    flavor: 'Legend says it launched into fog off North Island in 1986 and never trapped back aboard. Counters every lock with golden flares.',
    aircraftId: 'f22',
    aircraftName: 'F-22A Raptor',
    pilotId: 'mythic_specter',
    pilotName: 'CAPT. ELENA "SPECTER" MARQUEZ',
    portraitAsset: 'assets/pit_portrait_mythic_specter.png',
    callsign: 'SPECTER',
    maxHp: 235,
    weapons: { vulcan: 5, sidewinder: 4, sparrow: 4, phoenix: 4, wingman: 2, flares: 5, afterburner: 3, sweep: 4 },
    cardMods: {
      gunDmgBonus: 0.40,
      gunRofBonus: 0.32,
      armorMitBonus: 0.26,
      speedBonus: 0.26,
      turnBonus: 0.24,
      munitionBonusVolley: 1,
      munitionDmgBonus: 0.34,
      munitionCdReduction: 0.24
    },
    capstones: { guns: null, flight: 'mach_ghost', defense: 'gooses_guardian', munitions: 'alpha_dominance' },
    customPerks: [
      { key: 'dual_guardian', label: 'AEGIS SPECTER', desc: 'Auto-flares trigger twice as fast with +2 flare charges.' },
      { key: 'apex_salvo', label: 'ALPHA VOLLEY+', desc: 'Unbuildable extra homing micro-salvo on every lock.' }
    ],
    trashPenalty: 0
  }),
  Object.freeze({
    templateId: 'mythic_solar_valkyrie',
    rarity: 'mythic',
    title: 'SOLAR VALKYRIE X',
    subtitle: 'UNBUILDABLE MYTHIC • Mach-3 Titanium Apex',
    flavor: 'Hand-built orbital interceptor that owns the wandering Sudden Death ring and laughs off storm burn.',
    aircraftId: 'sr71',
    aircraftName: 'SR-71A Blackbird',
    pilotId: 'mythic_valkyrie',
    pilotName: 'MAJ. DARIUS "VALKYRIE" CHEN',
    portraitAsset: 'assets/pit_portrait_mythic_valkyrie.png',
    callsign: 'VALKYRIE',
    maxHp: 225,
    weapons: { vulcan: 5, sidewinder: 3, sparrow: 4, phoenix: 4, wingman: 1, flares: 4, afterburner: 4, sweep: 5 },
    cardMods: {
      gunDmgBonus: 0.48,
      gunRofBonus: 0.34,
      gunCritChance: 0.28,
      speedBonus: 0.34,
      turnBonus: 0.24,
      abChargeBonus: 0.45,
      abSpeedBonus: 0.25,
      armorMitBonus: 0.22
    },
    capstones: { guns: 'devils_anvil', flight: 'mach_ghost', defense: 'gooses_guardian', munitions: null },
    customPerks: [
      { key: 'titanium_shell', label: 'STORM-PROOF HULL', desc: 'Halves outer storm burn & adds +14% hull armor.' },
      { key: 'mach_vector', label: 'MACH-3 AFTERBURN', desc: 'Unmatched closing speed across the entire ocean.' }
    ],
    trashPenalty: 0
  })
]);

export function instantiateBlueprintCard(blueprint, origin = 'dust_roll') {
  const card = {
    id: generatePitCardId(origin === 'starter' ? 'starter' : 'forge'),
    schemaVersion: 1,
    templateId: blueprint.templateId,
    origin,
    mintedAt: Date.now(),
    title: blueprint.title,
    subtitle: blueprint.subtitle,
    flavor: blueprint.flavor,
    aircraftId: blueprint.aircraftId,
    aircraftName: blueprint.aircraftName,
    pilotId: blueprint.pilotId,
    pilotName: blueprint.pilotName || blueprint.callsign,
    portraitAsset: blueprint.portraitAsset || null,
    callsign: blueprint.callsign,
    maxHp: blueprint.maxHp,
    level: blueprint.rarity === 'mythic' ? 12 : (blueprint.rarity === 'topgun' ? 9 : (blueprint.rarity === 'classified' ? 7 : 4)),
    weapons: { ...blueprint.weapons },
    cardMods: { ...(blueprint.cardMods || {}) },
    capstones: { ...(blueprint.capstones || { guns: null, flight: null, defense: null, munitions: null }) },
    customPerks: (blueprint.customPerks || []).map((p) => ({ ...p })),
    trashPenalty: blueprint.trashPenalty || 0,
    rarity: blueprint.rarity,
    wins: 0,
    losses: 0,
    favorite: false
  };
  card.powerScore = computeCardPowerScore(card);
  card.hexEdges = rollHexEdgesForRarity(blueprint.rarity);
  return card;
}

export function getBlueprintsByRarity(rarityId) {
  return CHASE_CARD_BLUEPRINTS.filter((bp) => bp.rarity === rarityId);
}
