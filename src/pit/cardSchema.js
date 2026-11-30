// ============================================================
// THE PIT: TRADING CARD SCHEMA, MINT SERIALIZER & ARENA NORMALIZER
// ============================================================
// Immutable collectible aircraft build snapshots minted from Arcade Tower Buzz
// clears or forged in the Dust Forge rolling mini-game.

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
    label: '★ TOP GUN',
    shortLabel: 'TOP GUN',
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

export function getPitTierMeta(tierId) {
  return PIT_CARD_TIERS[tierId] || PIT_CARD_TIERS.standard;
}

export function generatePitCardId(prefix = 'card') {
  const rand = Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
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

  const handicap = Number(card.trashPenalty) || 0;
  score -= handicap;

  return Math.max(45, Math.min(999, Math.round(score)));
}

/**
 * Infers rarity tier for player-minted Tower Buzz builds based on Grails & Power Score.
 */
export function classifyMintedRarity(card) {
  const power = computeCardPowerScore(card);
  const capCount = Object.values(card.capstones || {}).filter(Boolean).length;
  if (capCount >= 2 || power >= 640) return 'topgun';
  if (capCount >= 1 || power >= 480) return 'classified';
  if (power >= 340) return 'milspec';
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

  const hasPerk = (key) => perks.some((p) => p && p.key === key);

  // Normalized PvP Arena stats (hull ~240-520, cruise speed ~255-435, balanced DPS)
  const rawHull = (card && card.maxHp) || 120;
  const armorMit = Math.min(0.45, (m.armorMitBonus || 0) + (hasPerk('titanium_shell') ? 0.14 : 0));
  const arenaHull = Math.round((230 + Math.min(240, rawHull * 0.72) + (caps.defense ? 45 : 0)) * penaltyScale);

  const gunDps = Math.round(
    (26 + (w.vulcan || 1) * 5.2) *
    (1 + (m.gunDmgBonus || 0) * 0.55) *
    (1 + (m.gunRofBonus || 0) * 0.45) *
    (hasPerk('twin_saphei') ? 1.24 : 1.0) *
    penaltyScale
  );

  const ordnanceRating = Math.round(
    ((w.sidewinder || 0) * 14 +
      (w.sparrow || 0) * 18 +
      (w.phoenix || 0) * 24 +
      (w.wingman || 0) * 15 +
      (m.munitionBonusVolley || 0) * 26 +
      (hasPerk('apex_salvo') ? 38 : 0)) *
    (1 + (m.munitionDmgBonus || 0) * 0.5) *
    penaltyScale
  );

  const speedPx = Math.round(
    (270 + (w.sweep || 0) * 16 + (m.speedBonus || 0) * 155 + (hasPerk('mach_vector') ? 52 : 0)) *
    Math.max(0.72, penaltyScale)
  );

  const turnRate = Number(
    ((8.5 + (w.sweep || 0) * 0.75) * (1 + (m.turnBonus || 0) * 0.65) * (hasPerk('mach_vector') ? 1.25 : 1.0) * Math.max(0.75, penaltyScale)).toFixed(2)
  );

  const flareCharges = Math.max(
    hasPerk('no_flares') ? 0 : 1,
    1 + (w.flares || 0) + (caps.defense === 'gooses_guardian' ? 2 : 0) + (hasPerk('dual_guardian') ? 2 : 0)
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
    bars
  };
}

/**
 * Mints a permanent Trading Card from a pre-reset Tower Buzz sortie snapshot.
 */
export function mintCardFromSortieSnapshot(snapshot, customTitle = '', customPilot = null) {
  const snap = snapshot || {};
  const cleanTitle = String(customTitle || '').trim().slice(0, 28);
  const aircraftName = snap.aircraftName || 'F-14A Tomcat';
  const pilotDisplay = (customPilot && customPilot.displayName) || snap.pilotName || snap.pilotCallsign || 'ROOKIE PILOT';
  const pilotCallsign = (customPilot && customPilot.callsign) || snap.pilotCallsign || pilotDisplay.split(/\s+/)[0].toUpperCase().slice(0, 12);

  const card = {
    id: generatePitCardId('mint'),
    schemaVersion: 1,
    origin: 'sortie_mint',
    mintedAt: Date.now(),
    title: cleanTitle || `${pilotCallsign}'s ${aircraftName.split(' ')[0]}`,
    subtitle: `${aircraftName} • ${snap.mapName || 'Indian Ocean'} Clear`,
    flavor: snap.flavor || `Minted live off the deck after buzzing the tower at Level ${snap.level || 1} (${snap.kills || 0} splashes).`,
    aircraftId: snap.aircraftId || 'f14',
    aircraftName,
    pilotId: snap.pilotId || 'rookie',
    pilotName: pilotDisplay,
    portraitAsset: (customPilot && customPilot.portraitAsset) || 'assets/pit_portrait_rookie.png',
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

  card.powerScore = computeCardPowerScore(card);
  card.rarity = classifyMintedRarity(card);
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
  return card;
}

/**
 * Maps any Pit card to its reusable aircraft sprite and bespoke/reused pilot portrait path.
 */
export function resolveCardArtAssets(card) {
  const c = card || {};
  const useNight = c.rarity === 'classified' || c.rarity === 'mythic';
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

  if (c.portraitAsset) {
    return { aircraftSprite, portraitAsset: c.portraitAsset };
  }
  const tplPortraitMap = {
    tg_devils_tomcat: 'assets/pit_portrait_tg_callahan.png',
    tg_hornet_knifefighter: 'assets/pit_portrait_tg_reyes.png',
    mythic_black_phantom_zero: 'assets/pit_portrait_mythic_phantom.png',
    mythic_ghost_coronado: 'assets/pit_portrait_mythic_specter.png',
    mythic_solar_valkyrie: 'assets/pit_portrait_mythic_valkyrie.png'
  };
  if (c.templateId && tplPortraitMap[c.templateId]) {
    return { aircraftSprite, portraitAsset: tplPortraitMap[c.templateId] };
  }
  if (c.origin === 'sortie_mint' || c.origin === 'rental') {
    return { aircraftSprite, portraitAsset: 'assets/pit_portrait_rookie.png' };
  }
  const pilotPortraitMap = {
    maverick: 'assets/portrait_maverick.png',
    iceman: 'assets/portrait_iceman.png',
    viper: 'assets/portrait_viper.png',
    hollywood: 'assets/portrait_hollywood.png',
    ghost: 'assets/portrait_ghost.png',
    jester: 'assets/portrait_spooky.png',
    goose: 'assets/portrait_paddles.png',
    slider: 'assets/portrait_sparks.png'
  };
  return {
    aircraftSprite,
    portraitAsset: pilotPortraitMap[c.pilotId] || 'assets/pit_portrait_rookie.png'
  };
}

export function getCardCrushDust(card) {
  if (!card || card.isRental) return 0;
  const tier = getPitTierMeta(card.rarity);
  const winBonus = Math.min(40, (card.wins || 0) * 6);
  return tier.dustValue + winBonus;
}
