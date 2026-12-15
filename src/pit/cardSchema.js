// ============================================================
// THE PIT: TRADING CARD SCHEMA, MINT SERIALIZER & ARENA NORMALIZER
// ============================================================
// Immutable collectible aircraft build snapshots minted from Arcade Tower Buzz
// clears or forged in the Dust Forge rolling mini-game.

import { getMintGradeMeta } from './mintCeremony.js';
import { rollHexEdgesForRarity, ensureCardHexEdges } from '../pitboss/pitBossFormations.js';

export const PIT_CARD_TIERS = Object.freeze({
  trash: Object.freeze({
    id: 'trash',
    label: 'BONEYARD TRASH',
    shortLabel: 'TRASH',
    order: 0,
    dustValue: 15,
    rollWeight: 55,
    color: '#a8a29e',
    accent: '#78716c',
    badgeBg: 'rgba(41, 37, 36, 0.92)',
    border: 'rgba(120, 113, 108, 0.70)',
    glow: 'rgba(120, 113, 108, 0.16)'
  }),
  standard: Object.freeze({
    id: 'standard',
    label: 'STANDARD ISSUE',
    shortLabel: 'STANDARD',
    order: 1,
    dustValue: 35,
    rollWeight: 22,
    color: '#94a3b8',
    accent: '#38bdf8',
    badgeBg: 'rgba(15, 23, 42, 0.92)',
    border: 'rgba(148, 163, 184, 0.62)',
    glow: 'rgba(56, 189, 248, 0.20)'
  }),
  milspec: Object.freeze({
    id: 'milspec',
    label: 'MIL-SPEC',
    shortLabel: 'MIL-SPEC',
    order: 2,
    dustValue: 65,
    rollWeight: 13,
    color: '#34d399',
    accent: '#10b981',
    badgeBg: 'rgba(6, 78, 59, 0.90)',
    border: 'rgba(52, 211, 153, 0.80)',
    glow: 'rgba(16, 185, 129, 0.28)'
  }),
  classified: Object.freeze({
    id: 'classified',
    label: 'CLASSIFIED',
    shortLabel: 'CLASSIFIED',
    order: 3,
    dustValue: 120,
    rollWeight: 6,
    color: '#c084fc',
    accent: '#a855f7',
    badgeBg: 'rgba(88, 28, 135, 0.90)',
    border: 'rgba(192, 132, 252, 0.86)',
    glow: 'rgba(168, 85, 247, 0.34)'
  }),
  topgun: Object.freeze({
    id: 'topgun',
    label: '★ ACE TIER',
    shortLabel: 'ACE TIER',
    order: 4,
    dustValue: 220,
    rollWeight: 3,
    color: '#fde047',
    accent: '#f59e0b',
    badgeBg: 'rgba(120, 53, 15, 0.94)',
    border: 'rgba(250, 204, 21, 0.95)',
    glow: 'rgba(251, 191, 36, 0.44)'
  }),
  mythic: Object.freeze({
    id: 'mythic',
    label: '✦ MYTHIC CHASE',
    shortLabel: 'MYTHIC',
    order: 5,
    dustValue: 450,
    rollWeight: 1,
    color: '#fda4af',
    accent: '#f43f5e',
    badgeBg: 'rgba(136, 19, 55, 0.94)',
    border: 'rgba(251, 113, 133, 0.98)',
    glow: 'rgba(244, 63, 94, 0.52)'
  })
});

export const PIT_TIER_ORDER = Object.freeze([
  'trash',
  'standard',
  'milspec',
  'classified',
  'topgun',
  'mythic'
]);

export const PIT_CARD_BACK_ASSET = 'assets/pit/pit_card_back.webp';

export const PIT_TIER_TEXTURES = Object.freeze({
  trash: 'assets/pit/tier_trash.webp',
  standard: 'assets/pit/tier_standard.webp',
  milspec: 'assets/pit/tier_milspec.webp',
  classified: 'assets/pit/tier_classified.webp',
  topgun: 'assets/pit/tier_topgun.webp',
  mythic: 'assets/pit/tier_mythic.webp'
});

export const PIT_CARD_BACKDROPS = Object.freeze({
  trash: 'assets/pit/bg_hormuz_storm.webp',
  standard: 'assets/pit/bg_carrier_launch.webp',
  milspec: 'assets/pit/bg_hormuz_storm.webp',
  classified: 'assets/pit/bg_area51_hangar.webp',
  topgun: 'assets/pit/bg_mach2_sunset.webp',
  mythic: 'assets/pit/bg_afterburner_sky.webp'
});

export const PIT_BINDER_ASSETS = Object.freeze({
  leather: 'assets/pit/pit_binder_leather.webp',
  page: 'assets/pit/pit_binder_page.webp',
  rings: 'assets/pit/pit_binder_rings.png'
});

export const PIT_UI_ASSETS = Object.freeze({
  squadronCrest: 'assets/pit/ui_squadron_crest.png',
  mainHeroBanner: 'assets/pit/ui_main_hero_banner.webp',
  modePitArt: 'assets/pit/ui_mode_pit_art.webp',
  pitHubHeaderBg: 'assets/pit/ui_pit_hub_header_bg.webp',
  dustForgeConsole: 'assets/pit/ui_dust_forge_console.webp',
  arenaDeckBanner: 'assets/pit/ui_arena_deck_banner.webp',
  mintStageBg: 'assets/pit/ui_mint_stage_bg.webp'
});

export function getPitTierMeta(tierId) {
  return PIT_CARD_TIERS[tierId] || PIT_CARD_TIERS.standard;
}

export function generatePitCardId(prefix = 'card') {
  const rand = Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

/**
 * Computes scaled Trophy Weight & Pit benefits for Tower Buzz minted cards.
 * Combines the run's minted sortie stats AND the Coffee Balance / Skip-Roll Mint Grade (0..5).
 */
export function computeTrophyMintBonus(card) {
  if (!card || card.origin !== 'sortie_mint') {
    return {
      isTrophy: false,
      grade: 0,
      weightMult: 1.0,
      bonusPct: 0,
      bonusFlares: 0,
      dustMult: 1.0,
      trophyPerk: null
    };
  }
  const hasExplicitGrade = card.mintGrade !== undefined && card.mintGrade !== null && Number.isFinite(Number(card.mintGrade));
  const grade = hasExplicitGrade ? Math.max(0, Math.min(5, Math.round(Number(card.mintGrade)))) : 1;
  const meta = getMintGradeMeta(grade);

  // Better minted sortie stats amplify the Trophy Weight further (+0% .. +4% extra!)
  const kills = Math.max(0, Number(card.sortieKills) || 0);
  const score = Math.max(0, Number(card.sortieScore) || 0);
  const lvl = Math.max(1, Number(card.level) || 1);
  const capCount = Object.values(card.capstones || {}).filter(Boolean).length;
  const statQuality = Math.max(0, Math.min(1,
    (Math.min(250, kills) / 250) * 0.35 +
    (Math.min(45000, score) / 45000) * 0.25 +
    (Math.min(18, lvl) / 18) * 0.20 +
    (Math.min(3, capCount) / 3) * 0.20
  ));
  const statAmplifyPct = Math.round(statQuality * (2 + grade * 0.5));
  const bonusPct = Math.min(24, meta.baseBonusPct + statAmplifyPct);
  const weightMult = Number((1 + bonusPct / 100).toFixed(3));
  const trophyPerk = grade >= 5
    ? { key: 'master_brew_ace', label: '✦ MASTER BREW ACE' }
    : (grade >= 4 ? { key: 'tower_buzz_ace', label: '★ TOWER BUZZ ACE' } : null);

  return {
    isTrophy: true,
    grade,
    weightMult,
    bonusPct,
    bonusFlares: meta.bonusFlares || 0,
    dustMult: meta.dustMult || 1.15,
    trophyPerk
  };
}

/**
 * Computes a deterministic 0-999 Arena Power Rating from a card's build payload.
 */
export function computeCardPowerScore(card) {
  if (!card) return 100;
  const w = card.weapons || {};
  const m = card.cardMods || {};
  const caps = card.capstones || {};
  const perks = Array.isArray(card.customPerks) ? card.customPerks : [];

  let score = 140;
  score += (w.vulcan || 1) * 26;
  score += (w.sidewinder || 0) * 22;
  score += (w.sparrow || 0) * 26;
  score += (w.phoenix || 0) * 32;
  score += (w.wingman || 0) * 24;
  score += (w.flares || 0) * 16;
  score += (w.sweep || 0) * 18;
  score += (w.afterburner || 0) * 16;

  score += Math.round((m.gunDmgBonus || 0) * 180);
  score += Math.round((m.gunRofBonus || 0) * 150);
  score += Math.round((m.gunCritChance || 0) * 160);
  score += Math.round((m.speedBonus || 0) * 140);
  score += Math.round((m.turnBonus || 0) * 110);
  score += Math.round((m.armorMitBonus || 0) * 170);
  score += Math.round((m.munitionDmgBonus || 0) * 150);
  score += Math.round((m.munitionBonusVolley || 0) * 65);
  if ((m.gunSplashR || 0) > 0) score += 28;
  if ((m.gunBurnDps || 0) > 0) score += 35;

  const capCount = Object.values(caps).filter(Boolean).length;
  score += capCount * 75;
  score += perks.length * 95;

  const trophy = computeTrophyMintBonus(card);
  if (trophy.isTrophy) {
    score = Math.round(score * trophy.weightMult);
  }

  const handicap = Number(card.trashPenalty) || 0;
  score -= handicap;

  return Math.max(45, Math.min(999, Math.round(score)));
}

/**
 * Infers rarity tier for player-minted Tower Buzz builds based on Grails, Mint Grade & Power Score.
 */
export function classifyMintedRarity(card) {
  const power = computeCardPowerScore(card);
  const capCount = Object.values(card.capstones || {}).filter(Boolean).length;
  const grade = Number(card && card.mintGrade) || 0;
  if (grade >= 5 && (capCount >= 2 || power >= 760)) return 'mythic';
  if (grade >= 4 || capCount >= 2 || power >= 640) return 'topgun';
  if (grade >= 3 || capCount >= 1 || power >= 480) return 'classified';
  if (grade >= 2 || power >= 340) return 'milspec';
  return 'standard';
}

/**
 * Produces normalized 0-100 visual stat bars + PvP Arena combat parameters so
 * raw PvE survivor builds translate into tense 45-90s skill dogfights.
 */
export function computeArenaCombatStats(card) {
  const w = (card && card.weapons) || {};
  const m = (card && card.cardMods) || {};
  const caps = (card && card.capstones) || {};
  const perks = Array.isArray(card && card.customPerks) ? card.customPerks : [];
  const penalty = Number(card && card.trashPenalty) || 0;
  const penaltyScale = Math.max(0.58, 1 - penalty / 280);
  const trophy = computeTrophyMintBonus(card);
  const trophyScale = trophy.isTrophy ? trophy.weightMult : 1.0;

  const hasPerk = (key) => perks.some((p) => p && p.key === key);
  const hasTrophyAce = hasPerk('tower_buzz_ace') || hasPerk('master_brew_ace');

  // Normalized PvP Arena stats (hull ~240-560, cruise speed ~255-465, balanced DPS)
  const rawHull = (card && card.maxHp) || 120;
  const armorMit = Math.min(0.48, (m.armorMitBonus || 0) + (hasPerk('titanium_shell') ? 0.14 : 0) + (trophy.isTrophy ? trophy.grade * 0.012 : 0));
  const arenaHull = Math.round((230 + Math.min(240, rawHull * 0.72) + (caps.defense ? 45 : 0)) * penaltyScale * trophyScale);

  const gunDps = Math.round(
    (26 + (w.vulcan || 1) * 5.2) *
    (1 + (m.gunDmgBonus || 0) * 0.55) *
    (1 + (m.gunRofBonus || 0) * 0.45) *
    (hasPerk('twin_saphei') ? 1.24 : 1.0) *
    (hasTrophyAce ? 1.05 : 1.0) *
    penaltyScale *
    trophyScale
  );

  const ordnanceRating = Math.round(
    ((w.sidewinder || 0) * 14 +
      (w.sparrow || 0) * 18 +
      (w.phoenix || 0) * 24 +
      (w.wingman || 0) * 15 +
      (m.munitionBonusVolley || 0) * 26 +
      (hasPerk('apex_salvo') ? 38 : 0)) *
    (1 + (m.munitionDmgBonus || 0) * 0.5) *
    penaltyScale *
    trophyScale
  );

  const speedPx = Math.round(
    (270 + (w.sweep || 0) * 16 + (m.speedBonus || 0) * 155 + (hasPerk('mach_vector') ? 52 : 0)) *
    Math.max(0.72, penaltyScale) *
    (1 + (trophyScale - 1) * 0.48)
  );

  const turnRate = Number(
    ((8.5 + (w.sweep || 0) * 0.75) * (1 + (m.turnBonus || 0) * 0.65) * (hasPerk('mach_vector') ? 1.25 : 1.0) * Math.max(0.75, penaltyScale) * (1 + (trophyScale - 1) * 0.42)).toFixed(2)
  );

  const flareCharges = Math.max(
    hasPerk('no_flares') ? 0 : 1,
    1 + (w.flares || 0) + (caps.defense === 'gooses_guardian' ? 2 : 0) + (hasPerk('dual_guardian') ? 2 : 0) + trophy.bonusFlares
  );

  // 0-100 visual collector bars
  const bars = {
    guns: Math.max(12, Math.min(100, Math.round((gunDps / 92) * 100))),
    ordnance: Math.max(8, Math.min(100, Math.round((ordnanceRating / 135) * 100))),
    agility: Math.max(15, Math.min(100, Math.round(((speedPx - 210) / 245) * 100))),
    armor: Math.max(14, Math.min(100, Math.round(((arenaHull * (1 + armorMit) - 160) / 420) * 100)))
  };

  return {
    arenaHull,
    armorMit,
    gunDps,
    ordnanceRating,
    speedPx,
    turnRate,
    flareCharges,
    trophyBonusPct: trophy.bonusPct,
    bars
  };
}

/**
 * Mints a permanent Trading Card from a pre-reset Tower Buzz sortie snapshot.
 * Permanently stamps minter callsign (if logged in) or "ANONYMOUS MINTER",
 * Coffee Balance / Skip-Roll Mint Grade (0..5), Trophy perks, and customizer choices.
 */
export function mintCardFromSortieSnapshot(snapshot, customTitle = '', customPilot = null, mintOpts = null) {
  const snap = snapshot || {};
  const opts = mintOpts && typeof mintOpts === 'object' ? mintOpts : {};
  const cleanTitle = String(customTitle || '').trim().slice(0, 28);
  const aircraftName = snap.aircraftName || 'F-14A Tomcat';
  const pilotDisplay = (customPilot && customPilot.displayName) || snap.pilotName || snap.pilotCallsign || 'ROOKIE PILOT';
  const pilotCallsign = (customPilot && customPilot.callsign) || snap.pilotCallsign || pilotDisplay.split(/\s+/)[0].toUpperCase().slice(0, 12);

  // Permanent provenance stamp: logged-in Pit account callsign OR "ANONYMOUS MINTER"
  const rawMinterCallsign = (customPilot && customPilot.callsign) ? String(customPilot.callsign).trim().toUpperCase().slice(0, 16) : '';
  const mintedBy = rawMinterCallsign || 'ANONYMOUS MINTER';
  const mintedByVerified = Boolean(rawMinterCallsign);

  const mintGrade = opts.mintGrade !== undefined && opts.mintGrade !== null
    ? Math.max(0, Math.min(5, Math.round(Number(opts.mintGrade) || 0)))
    : 1;
  const mintMethod = opts.mintMethod === 'skip_roll' ? 'skip_roll' : 'coffee_balance';
  const mintFinish = typeof opts.mintFinish === 'string' && opts.mintFinish ? opts.mintFinish : 'standard';
  const mintMotto = typeof opts.mintMotto === 'string' ? opts.mintMotto.trim().slice(0, 28) : '';
  const portraitAsset = (typeof opts.portraitAsset === 'string' && opts.portraitAsset)
    || (customPilot && customPilot.portraitAsset)
    || 'assets/pit_portrait_rookie.png';

  const card = {
    id: generatePitCardId('mint'),
    schemaVersion: 2,
    origin: 'sortie_mint',
    mintedAt: Date.now(),
    mintedBy,
    mintedByVerified,
    mintGrade,
    mintMethod,
    mintFinish,
    mintMotto,
    title: cleanTitle || `${pilotCallsign}'s ${aircraftName.split(' ')[0]}`,
    subtitle: `${aircraftName} • ${snap.mapName || 'Indian Ocean'} Clear`,
    flavor: mintMotto
      ? `"${mintMotto}" • Buzzed the tower at Level ${snap.level || 1} (${snap.kills || 0} splashes).`
      : (snap.flavor || `Minted live off the deck after buzzing the tower at Level ${snap.level || 1} (${snap.kills || 0} splashes).`),
    aircraftId: snap.aircraftId || 'f14',
    aircraftName,
    pilotId: snap.pilotId || 'rookie',
    pilotName: pilotDisplay,
    portraitAsset,
    callsign: pilotCallsign,
    maxHp: Math.round(snap.maxHp || 120),
    level: Math.max(1, Number(snap.level) || 1),
    sortieScore: Math.round(snap.score || 0),
    sortieKills: Math.round(snap.kills || 0),
    weapons: {
      vulcan: (snap.weapons && snap.weapons.vulcan) || 1,
      sidewinder: (snap.weapons && snap.weapons.sidewinder) || 0,
      sparrow: (snap.weapons && snap.weapons.sparrow) || 0,
      phoenix: (snap.weapons && snap.weapons.phoenix) || 0,
      wingman: (snap.weapons && snap.weapons.wingman) || 0,
      flares: (snap.weapons && snap.weapons.flares) || 0,
      afterburner: (snap.weapons && snap.weapons.afterburner) || 0,
      sweep: (snap.weapons && snap.weapons.sweep) || 0
    },
    cardMods: snap.cardMods ? JSON.parse(JSON.stringify(snap.cardMods)) : {},
    capstones: snap.capstones ? { ...snap.capstones } : { guns: null, flight: null, defense: null, munitions: null },
    customPerks: [],
    trashPenalty: 0,
    wins: 0,
    losses: 0,
    favorite: false
  };

  const trophy = computeTrophyMintBonus(card);
  if (trophy.trophyPerk) {
    card.customPerks.push({ ...trophy.trophyPerk });
  }
  card.trophyBonusPct = trophy.bonusPct;
  card.powerScore = computeCardPowerScore(card);
  card.rarity = classifyMintedRarity(card);
  card.hexEdges = rollHexEdgesForRarity(card.rarity);
  return card;
}

/**
 * Un-stealable fallback card so a pilot who loses every binder card can still fly The Pit.
 */
export function createRentalCadetCard() {
  const card = {
    id: 'pit_rental_cadet_f14',
    schemaVersion: 1,
    origin: 'rental',
    isRental: true,
    mintedAt: 0,
    title: 'CAG LOANER F-14A',
    subtitle: 'F-14A Tomcat • Un-Stealable Loaner',
    flavor: 'Base flight-line spare issued when your binder runs dry. Cannot be claimed on loss.',
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    pilotId: 'rookie',
    pilotName: 'CADET PILOT',
    portraitAsset: 'assets/pit_portrait_rookie.png',
    callsign: 'CADET',
    maxHp: 110,
    level: 1,
    weapons: { vulcan: 2, sidewinder: 1, sparrow: 0, phoenix: 0, wingman: 0, flares: 1, afterburner: 0, sweep: 1 },
    cardMods: {},
    capstones: { guns: null, flight: null, defense: null, munitions: null },
    customPerks: [],
    trashPenalty: 18,
    wins: 0,
    losses: 0,
    favorite: false,
    rarity: 'standard'
  };
  card.powerScore = computeCardPowerScore(card);
  ensureCardHexEdges(card);
  return card;
}

/**
 * Maps any Pit card to its reusable aircraft sprite, pilot portrait, metallic tier plate texture,
 * illustrated artwork backdrop, and embossed collector card back asset.
 */
export function resolveCardArtAssets(card) {
  const c = card || {};
  const rarity = c.rarity || 'standard';
  const useNight = rarity === 'classified' || rarity === 'mythic';
  const airMap = {
    f14: useNight ? 'assets/sprite_f14_swept_night.png' : 'assets/sprite_f14.png',
    fa18: useNight ? 'assets/sprite_f18_night.png' : 'assets/sprite_f18.png',
    f18: useNight ? 'assets/sprite_f18_night.png' : 'assets/sprite_f18.png',
    a6: useNight ? 'assets/sprite_a6_night.png' : 'assets/sprite_a6.png',
    f22: useNight ? 'assets/sprite_f22_night.png' : 'assets/sprite_f22.png',
    f35: useNight ? 'assets/sprite_f35_night.png' : 'assets/sprite_f35.png',
    sr71: useNight ? 'assets/sprite_sr71_night.png' : 'assets/sprite_sr71.png'
  };
  const aircraftSprite = airMap[c.aircraftId] || (useNight ? 'assets/sprite_f14_night.png' : 'assets/sprite_f14.png');
  const tierTexture = PIT_TIER_TEXTURES[rarity] || PIT_TIER_TEXTURES.standard;
  const backdropAsset = PIT_CARD_BACKDROPS[rarity] || PIT_CARD_BACKDROPS.standard;
  const cardBackAsset = PIT_CARD_BACK_ASSET;

  const tplPortraitMap = {
    tg_devils_tomcat: 'assets/pit_portrait_tg_callahan.png',
    tg_hornet_knifefighter: 'assets/pit_portrait_tg_reyes.png',
    mythic_black_phantom_zero: 'assets/pit_portrait_mythic_phantom.png',
    mythic_ghost_coronado: 'assets/pit_portrait_mythic_specter.png',
    mythic_solar_valkyrie: 'assets/pit_portrait_mythic_valkyrie.png'
  };
  const pilotPortraitMap = {
    maverick: 'assets/portrait_maverick.png',
    iceman: 'assets/portrait_iceman.png',
    viper: 'assets/portrait_viper.png',
    hollywood: 'assets/portrait_hollywood.png',
    ghost: 'assets/portrait_ghost.png',
    jester: 'assets/portrait_spooky.png',
    goose: 'assets/portrait_paddles.png',
    slider: 'assets/portrait_sparks.png',
    scrapper: 'assets/pit/portrait_boneyard_scrapper.png',
    milspec_vet: 'assets/pit/portrait_milspec_vet.png',
    classified_wso: 'assets/pit/portrait_classified_wso.png',
    nightops_ace: 'assets/pit/portrait_nightops_ace.png'
  };
  const tierPortraitFallback = {
    trash: 'assets/pit/portrait_boneyard_scrapper.png',
    standard: 'assets/pit_portrait_rookie.png',
    milspec: 'assets/pit/portrait_milspec_vet.png',
    classified: 'assets/pit/portrait_classified_wso.png',
    topgun: 'assets/pit_portrait_tg_callahan.png',
    mythic: 'assets/pit_portrait_mythic_phantom.png'
  };

  let portraitAsset;
  if (c.portraitAsset) {
    portraitAsset = c.portraitAsset;
  } else if (c.templateId && tplPortraitMap[c.templateId]) {
    portraitAsset = tplPortraitMap[c.templateId];
  } else if (c.origin === 'sortie_mint' || c.origin === 'rental') {
    portraitAsset = 'assets/pit_portrait_rookie.png';
  } else if (c.pilotId && pilotPortraitMap[c.pilotId]) {
    portraitAsset = pilotPortraitMap[c.pilotId];
  } else {
    portraitAsset = tierPortraitFallback[rarity] || 'assets/pit_portrait_rookie.png';
  }

  return {
    aircraftSprite,
    portraitAsset,
    tierTexture,
    backdropAsset,
    cardBackAsset
  };
}

export function getCardCrushDust(card) {
  if (!card || card.isRental) return 0;
  const tier = getPitTierMeta(card.rarity);
  const trophy = computeTrophyMintBonus(card);
  const baseDust = Math.round(tier.dustValue * (trophy.isTrophy ? trophy.dustMult : 1.0));
  const winBonus = Math.min(40, (card.wins || 0) * 6);
  return baseDust + winBonus;
}
