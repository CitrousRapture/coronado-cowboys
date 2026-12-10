// ============================================================
// IN-FLIGHT ORDNANCE CARDS: UNIFIED 4-TIER RARITY, RE-ROLLS & GRAIL CAPSTONES
// ============================================================
// Powers every level-up ordnance draw across Guns, Flight, RIO/Defense, and
// Munitions (once fitted at base). Rare 1-per-sortie Grail Capstones set clean
// hooks on `player.capstones` for future custom aircraft VFX / sprite swaps.

export const CARD_RARITIES = Object.freeze({
  standard: Object.freeze({
    id: 'standard',
    label: 'STANDARD',
    mult: 1.0,
    rankGain: 1,
    baseWeight: 56,
    color: '#94a3b8',
    badgeBg: 'rgba(30, 41, 59, 0.90)',
    border: 'rgba(148, 163, 184, 0.45)',
    glow: 'rgba(56, 189, 248, 0.14)',
    ctaColor: '#38bdf8'
  }),
  milspec: Object.freeze({
    id: 'milspec',
    label: 'MIL-SPEC',
    mult: 1.4,
    rankGain: 1,
    baseWeight: 28,
    color: '#34d399',
    badgeBg: 'rgba(6, 78, 59, 0.85)',
    border: 'rgba(52, 211, 153, 0.72)',
    glow: 'rgba(16, 185, 129, 0.24)',
    ctaColor: '#34d399'
  }),
  classified: Object.freeze({
    id: 'classified',
    label: 'CLASSIFIED',
    mult: 1.85,
    rankGain: 2,
    baseWeight: 12,
    color: '#c084fc',
    badgeBg: 'rgba(88, 28, 135, 0.85)',
    border: 'rgba(192, 132, 252, 0.82)',
    glow: 'rgba(168, 85, 247, 0.30)',
    ctaColor: '#d8b4fe'
  }),
  topgun: Object.freeze({
    id: 'topgun',
    label: '★ ACE TIER',
    mult: 2.4,
    rankGain: 2,
    baseWeight: 4,
    color: '#fde047',
    badgeBg: 'rgba(120, 53, 15, 0.92)',
    border: 'rgba(250, 204, 21, 0.95)',
    glow: 'rgba(251, 191, 36, 0.42)',
    ctaColor: '#fde047',
    shimmer: true
  })
});

export const CARD_RARITY_ORDER = Object.freeze(['standard', 'milspec', 'classified', 'topgun']);

export const GRAIL_CAPSTONES = Object.freeze([
  Object.freeze({
    id: 'grail_devils_anvil',
    capstoneSlot: 'guns',
    capstoneKey: 'devils_anvil',
    category: 'GUNS GRAIL',
    icon: 'vulcan',
    requiresMunitions: false,
    name: "M61A1 DEVIL'S ANVIL",
    desc: 'Molten-gold DU incendiary drums! Every burst gains +40% Gun Dmg, +30% ROF, 58px SAPHEI blast splash, and ignites targets for burn DPS.',
    chips: ['+40% GUN DMG', '+30% ROF', '58px BLAST + BURN']
  }),
  Object.freeze({
    id: 'grail_mach_ghost',
    capstoneSlot: 'flight',
    capstoneKey: 'mach_ghost',
    category: 'FLIGHT GRAIL',
    icon: 'sweep',
    requiresMunitions: false,
    name: 'ACE TIER: MACH GHOST',
    desc: 'Unchained TF30 flight envelope! +25% Airspeed & G-Turn, -40% Roll Cooldown, and every Barrel Roll unleashes a 190px sonic shockwave + 3s Hyper-Fire.',
    chips: ['+25% SPD/TURN', '-40% ROLL CD', 'ROLL SONIC BOOM']
  }),
  Object.freeze({
    id: 'grail_gooses_guardian',
    capstoneSlot: 'defense',
    capstoneKey: 'gooses_guardian',
    category: 'RIO GRAIL',
    icon: 'flares',
    requiresMunitions: false,
    name: "RIO'S GUARDIAN",
    desc: 'Full Hull Repair + +45 Max Hull, +30% Boss/Elite Dmg & EGO XP, and ALE-39 flares auto-fire on near-miss converting bullets into homing golden sparks!',
    chips: ['FULL REPAIR +45 HP', '+30% BOSS DMG', 'AUTO COUNTER-FLARES']
  }),
  Object.freeze({
    id: 'grail_alpha_dominance',
    capstoneSlot: 'munitions',
    capstoneKey: 'alpha_dominance',
    category: 'MUNITIONS GRAIL',
    icon: 'phoenix',
    requiresMunitions: true,
    name: 'AWG-9 ALPHA DOMINANCE',
    desc: 'Full carrier-wing ordnance link! +1 extra munition per salvo on all tiers, +35% AoE blast radius, and -22% munition reload cooldown.',
    chips: ['+1 VOLLEY ALL TIERS', '+35% BLAST R', '-22% COOLDOWN']
  })
]);

export const TACTICAL_EARLY_CARDS = Object.freeze([
  Object.freeze({
    id: 'saphei_rounds',
    category: 'GUNS ZONE',
    icon: 'vulcan',
    name: 'PGU-28 SAPHEI Shells',
    maxStacks: 4,
    requiresMunitions: false,
    build(rarity) {
      const splashR = Math.round(28 + 10 * rarity.mult);
      const dmgPct = Math.round(9 * rarity.mult);
      return {
        desc: `Loads armor-piercing explosive 20mm rounds: +${dmgPct}% Gun Dmg and ${splashR}px explosive micro-splash on Vulcan hits.`,
        chips: [`+${dmgPct}% GUN DMG`, `${splashR}px SPLASH`],
        effect: { gunDmgBonus: dmgPct / 100, gunSplashR: splashR, gunSplashRatio: 0.24 + 0.06 * rarity.mult }
      };
    }
  }),
  Object.freeze({
    id: 'awg9_lead',
    category: 'GUNS ZONE',
    icon: 'vulcan',
    name: 'AN/AWG-9 Lead Computer',
    maxStacks: 5,
    requiresMunitions: false,
    build(rarity) {
      const critPct = Math.round(7 * rarity.mult);
      const critDmgPct = Math.round(16 * rarity.mult);
      return {
        desc: `Tightens optical gun-sight tracking for +${critPct}% Critical Hit chance and +${critDmgPct}% Critical Damage on all gun bursts.`,
        chips: [`+${critPct}% CRIT`, `+${critDmgPct}% CRIT DMG`],
        effect: { gunCritChance: critPct / 100, gunCritDmg: critDmgPct / 100 }
      };
    }
  }),
  Object.freeze({
    id: 'rotary_overclock',
    category: 'GUNS ZONE',
    icon: 'vulcan',
    name: 'Rotary Drum Overclock',
    maxStacks: 4,
    requiresMunitions: false,
    build(rarity) {
      const rofPct = Math.round(10 * rarity.mult);
      const surgePct = Math.round(20 * rarity.mult);
      return {
        desc: `Spools the M61A1 feed drum +${rofPct}% faster permanently, and every 3rd kill triggers a 3.2s +${surgePct}% fire-rate surge!`,
        chips: [`+${rofPct}% ROF`, `KILL SURGE +${surgePct}%`],
        effect: { gunRofBonus: rofPct / 100, killOverclockRof: surgePct / 100 }
      };
    }
  }),
  Object.freeze({
    id: 'burner_trim',
    category: 'FLIGHT',
    icon: 'afterburner',
    name: 'TF30 Burner Trim',
    maxStacks: 4,
    requiresMunitions: false,
    build(rarity) {
      const rechPct = Math.round(16 * rarity.mult);
      const spdPct = Math.round(7 * rarity.mult);
      return {
        desc: `Re-tunes twin TF30 nozzles for +${rechPct}% faster afterburner recharge and +${spdPct}% hotter burner thrust speed.`,
        chips: [`+${rechPct}% AB RECHARGE`, `+${spdPct}% AB THRUST`],
        effect: { abChargeBonus: rechPct / 100, abSpeedBonus: spdPct / 100 }
      };
    }
  }),
  Object.freeze({
    id: 'snap_roll',
    category: 'FLIGHT',
    icon: 'sweep',
    name: '4G Snap-Roll Thrusters',
    maxStacks: 4,
    requiresMunitions: false,
    build(rarity) {
      const cdPct = Math.round(13 * rarity.mult);
      const rofPct = Math.round(18 * rarity.mult);
      return {
        desc: `Cuts Barrel-Roll cooldown by -${cdPct}% and kicks guns into +${rofPct}% rapid-fire for 2.4s right out of every roll.`,
        chips: [`-${cdPct}% ROLL CD`, `POST-ROLL +${rofPct}% ROF`],
        effect: { rollCdReduction: cdPct / 100, postRollRofBonus: rofPct / 100 }
      };
    }
  }),
  Object.freeze({
    id: 'rio_lock',
    category: 'RIO / UTILITY',
    icon: 'wingman',
    name: 'RIO Precision Radar Lock',
    maxStacks: 4,
    requiresMunitions: false,
    build(rarity) {
      const bossPct = Math.round(13 * rarity.mult);
      const xpPct = Math.round(12 * rarity.mult);
      return {
        desc: `Your RIO calls high-value threat locks from the back seat: +${bossPct}% Dmg vs Bosses & Elites and +${xpPct}% EGO XP gain.`,
        chips: [`+${bossPct}% BOSS DMG`, `+${xpPct}% EGO XP`],
        effect: { bossDmgBonus: bossPct / 100, xpBonus: xpPct / 100 }
      };
    }
  })
]);

export function createInflightCardMods() {
  return {
    gunDmgBonus: 0,
    gunRofBonus: 0,
    gunCritChance: 0,
    gunCritDmg: 0,
    gunSplashR: 0,
    gunSplashRatio: 0,
    gunBurnDps: 0,
    killOverclockRof: 0,
    speedBonus: 0,
    turnBonus: 0,
    abChargeBonus: 0,
    abSpeedBonus: 0,
    rollCdReduction: 0,
    postRollRofBonus: 0,
    bossDmgBonus: 0,
    xpBonus: 0,
    armorMitBonus: 0,
    munitionDmgBonus: 0,
    munitionBlastBonus: 0,
    munitionCdReduction: 0,
    munitionBonusVolley: 0,
    stacks: {}
  };
}

export function createInflightCapstones() {
  return {
    guns: null,
    flight: null,
    defense: null,
    munitions: null
  };
}

/**
 * Rolls one of the 4 rarity tiers, gently boosted by Ace Streak and Threat Zone depth.
 */
export function rollCardRarity({ aceStreak = 0, threatLvl = 1, rng = Math.random } = {}) {
  const streakBoost = Math.min(10, Math.max(0, aceStreak || 0));
  const zoneBoost = Math.min(4, Math.max(0, (threatLvl || 1) - 1));
  const weights = {
    standard: Math.max(30, CARD_RARITIES.standard.baseWeight - streakBoost * 1.4 - zoneBoost * 2.5),
    milspec: CARD_RARITIES.milspec.baseWeight + streakBoost * 0.6 + zoneBoost * 1.0,
    classified: CARD_RARITIES.classified.baseWeight + streakBoost * 0.5 + zoneBoost * 1.0,
    topgun: CARD_RARITIES.topgun.baseWeight + streakBoost * 0.35 + zoneBoost * 0.8
  };
  const total = weights.standard + weights.milspec + weights.classified + weights.topgun;
  let roll = rng() * total;
  for (let i = 0; i < CARD_RARITY_ORDER.length; i++) {
    const key = CARD_RARITY_ORDER[i];
    roll -= weights[key];
    if (roll <= 0) return CARD_RARITIES[key];
  }
  return CARD_RARITIES.standard;
}

/**
 * Computes current re-roll availability and credit cost for the sortie.
 */
export function getCardRerollStatus(player, cargoCredits = 0) {
  const freeLeft = Math.max(0, Number(player && player.cardRerollsFree) || 0);
  const paidUsed = Math.max(0, Number(player && player.cardRerollsPaid) || 0);
  const nextCost = freeLeft > 0 ? 0 : (35 + paidUsed * 15);
  const canReroll = freeLeft > 0 || (cargoCredits || 0) >= nextCost;
  return { freeLeft, paidUsed, nextCost, canReroll };
}

/**
 * Consumes either 1 free re-roll or cargo credits. Returns true if allowed.
 */
export function consumeCardReroll(player, cargo) {
  const credits = (cargo && cargo.credits) || 0;
  const st = getCardRerollStatus(player, credits);
  if (!st.canReroll) return false;
  if (st.freeLeft > 0) {
    player.cardRerollsFree = st.freeLeft - 1;
    return true;
  }
  if (cargo && credits >= st.nextCost) {
    cargo.credits -= st.nextCost;
    player.cardRerollsPaid = st.paidUsed + 1;
    return true;
  }
  return false;
}

/**
 * Builds a 3-card in-flight ordnance hand with 4-tier rarity scaling, smart Hull/Armor swap,
 * anti-repeat protection on re-rolls, and rare 1-per-sortie Grail Capstone pulls.
 */
export function dealInflightCardHand({
  coreCandidates = [],
  player,
  missilesFitted = false,
  aceStreak = 0,
  threatLvl = 1,
  prevCardIds = [],
  rng = Math.random
} = {}) {
  const mods = (player && player.cardMods) || createInflightCardMods();
  const capstones = (player && player.capstones) || createInflightCapstones();
  const stacks = mods.stacks || {};
  const hpRatio = player && player.maxHp > 0 ? (player.hp / player.maxHp) : 1;

  // 1. Assemble unified eligible pool (core weapon/system cards + new early tactical cards)
  const pool = [];
  for (let i = 0; i < coreCandidates.length; i++) {
    pool.push({ kind: 'core', item: coreCandidates[i] });
  }
  for (let i = 0; i < TACTICAL_EARLY_CARDS.length; i++) {
    const tc = TACTICAL_EARLY_CARDS[i];
    if (tc.requiresMunitions && !missilesFitted) continue;
    if ((stacks[tc.id] || 0) >= tc.maxStacks) continue;
    pool.push({ kind: 'tactical', item: tc });
  }

  // Eligible unclaimed Grail Capstones
  const eligibleGrails = GRAIL_CAPSTONES.filter((g) => {
    if (g.requiresMunitions && !missilesFitted) return false;
    return !capstones[g.capstoneSlot];
  });

  // Prefer cards not in the immediately preceding hand when re-rolling
  const prevSet = new Set(Array.isArray(prevCardIds) ? prevCardIds : []);
  const freshPool = pool.filter((entry) => !prevSet.has(entry.item.id));
  const fallbackPool = pool.filter((entry) => prevSet.has(entry.item.id));

  const shuffle = (arr) => {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
    }
    return copy;
  };

  const ordered = [...shuffle(freshPool), ...shuffle(fallbackPool)];
  const chosenEntries = ordered.slice(0, 3);

  let grailUsedInHand = false;
  const hand = chosenEntries.map((entry) => {
    const rarity = rollCardRarity({ aceStreak, threatLvl, rng });

    // Rare TOP GUN roll can elevate into a 1-per-sortie Grail Capstone!
    if (rarity.id === 'topgun' && !grailUsedInHand && eligibleGrails.length > 0 && rng() < 0.65) {
      grailUsedInHand = true;
      const grail = eligibleGrails[Math.floor(rng() * eligibleGrails.length)];
      return {
        id: grail.id,
        kind: 'grail',
        isGrail: true,
        grail,
        rarity: CARD_RARITIES.topgun,
        rarityLabel: '★ GRAIL',
        name: grail.name,
        icon: grail.icon,
        tag: grail.category,
        desc: grail.desc,
        chips: grail.chips,
        ctaText: 'CLAIM GRAIL CAPSTONE ▶'
      };
    }

    if (entry.kind === 'tactical') {
      const tc = entry.item;
      const built = tc.build(rarity);
      const curStack = stacks[tc.id] || 0;
      return {
        id: tc.id,
        kind: 'tactical',
        isGrail: false,
        rarity,
        rarityLabel: rarity.label,
        name: tc.name,
        icon: tc.icon,
        tag: tc.category,
        desc: built.desc,
        chips: built.chips,
        effect: built.effect,
        ctaText: curStack === 0 ? `INSTALL ${rarity.label} ▶` : `BOOST RANK ${curStack + 1} ▶`
      };
    }

    // Core weapon / hull / flares / sweep / munitions card scaled cleanly by rarity
    const u = entry.item;
    const curLvl = u.id === 'hull' ? 0 : ((player && player.weapons && player.weapons[u.id]) || 0);

    if (u.id === 'hull') {
      // Smart Hull Swap: if player is already healthy (>85% HP), offer Armored Plating instead of wasted heal!
      if (hpRatio > 0.85) {
        const hpGain = Math.round(22 * rarity.mult);
        const mitPct = Math.round(5 * rarity.mult);
        return {
          id: 'hull',
          kind: 'hull_armor',
          isGrail: false,
          rarity,
          rarityLabel: rarity.label,
          name: 'Titanium Armor Plating',
          icon: u.icon,
          tag: 'ARMOR',
          desc: `Hull is already combat-ready! Bolts reinforced titanium plating onto the frame: +${hpGain} Max Hull and +${mitPct}% incoming damage reduction.`,
          chips: [`+${hpGain} MAX HULL`, `+${mitPct}% ARMOR`],
          effect: { maxHpBonus: hpGain, repairAmt: hpGain, armorMitBonus: mitPct / 100 },
          ctaText: 'BOLT ARMOR ▶'
        };
      }
      const repairAmt = Math.round(35 * rarity.mult);
      const maxHpGain = Math.round(20 * rarity.mult);
      return {
        id: 'hull',
        kind: 'hull_repair',
        isGrail: false,
        rarity,
        rarityLabel: rarity.label,
        name: u.name,
        icon: u.icon,
        tag: 'REPAIR',
        desc: `Emergency in-flight patch: restores +${repairAmt} Hull immediately and boosts Max Hull by +${maxHpGain}.`,
        chips: [`+${repairAmt} REPAIR`, `+${maxHpGain} MAX HULL`],
        effect: { maxHpBonus: maxHpGain, repairAmt },
        ctaText: 'REPAIR & FORTIFY ▶'
      };
    }

    const maxRemaining = Math.max(1, (u.maxLvl || 5) - curLvl);
    const rankGain = Math.min(maxRemaining, rarity.rankGain);
    const bonusPct = rarity.id === 'standard' ? 0 : Math.round((rarity.mult - 1) * 24);
    const isMunition = (u.id === 'sidewinder' || u.id === 'sparrow' || u.id === 'phoenix' || u.id === 'wingman');
    const chips = [`+${rankGain} RANK`];
    const effect = { rankGain };

    if (u.id === 'vulcan' && bonusPct > 0) {
      chips.push(`+${bonusPct}% GUN DMG`);
      effect.gunDmgBonus = bonusPct / 100;
    } else if (u.id === 'sweep' && bonusPct > 0) {
      const spdPct = Math.round(bonusPct * 0.55);
      chips.push(`+${spdPct}% AGILITY`);
      effect.speedBonus = spdPct / 100;
      effect.turnBonus = spdPct / 100;
    } else if (isMunition && bonusPct > 0) {
      chips.push(`+${bonusPct}% MUNITION DMG`);
      effect.munitionDmgBonus = bonusPct / 100;
    }

    const baseDesc = typeof u.desc === 'function' ? u.desc(curLvl) : (u.desc || '');
    const extraLine = bonusPct > 0 ? ` [${rarity.label} bonus: ${chips[1]}]` : '';

    return {
      id: u.id,
      kind: 'core',
      isGrail: false,
      rarity,
      rarityLabel: rarity.label,
      name: u.name,
      icon: u.icon,
      tag: u.tag || 'ORDNANCE',
      desc: baseDesc + extraLine,
      chips,
      effect,
      ctaText: curLvl === 0 ? `EQUIP (+${rankGain}) ▶` : `UPGRADE → LVL ${curLvl + rankGain} ▶`
    };
  });

  return hand;
}

/**
 * Applies a selected in-flight card (Standard -> Top Gun or Grail Capstone) to the player.
 */
export function applyInflightCardChoice(player, card) {
  if (!player || !card) return { isGrail: false };
  if (!player.cardMods) player.cardMods = createInflightCardMods();
  if (!player.capstones) player.capstones = createInflightCapstones();
  const mods = player.cardMods;
  const eff = card.effect || {};

  if (card.isGrail && card.grail) {
    const g = card.grail;
    player.capstones[g.capstoneSlot] = g.capstoneKey;
    if (g.id === 'grail_devils_anvil') {
      mods.gunDmgBonus += 0.40;
      mods.gunRofBonus += 0.30;
      mods.gunSplashR = Math.max(mods.gunSplashR, 58);
      mods.gunSplashRatio = Math.max(mods.gunSplashRatio, 0.38);
      mods.gunBurnDps = Math.max(mods.gunBurnDps, 42);
    } else if (g.id === 'grail_mach_ghost') {
      mods.speedBonus += 0.25;
      mods.turnBonus += 0.25;
      mods.rollCdReduction = Math.min(0.65, mods.rollCdReduction + 0.40);
      mods.postRollRofBonus += 0.45;
    } else if (g.id === 'grail_gooses_guardian') {
      player.maxHp += 45;
      player.hp = player.maxHp;
      mods.bossDmgBonus += 0.30;
      mods.xpBonus += 0.30;
      player.weapons.flares = Math.max(player.weapons.flares || 0, 2);
    } else if (g.id === 'grail_alpha_dominance') {
      mods.munitionBonusVolley += 1;
      mods.munitionBlastBonus += 0.35;
      mods.munitionCdReduction = Math.min(0.45, mods.munitionCdReduction + 0.22);
    }
    return { isGrail: true, capstoneName: g.name };
  }

  if (card.kind === 'hull_armor' || card.kind === 'hull_repair') {
    player.maxHp += eff.maxHpBonus || 20;
    player.hp = Math.min(player.maxHp, player.hp + (eff.repairAmt || 35));
    if (eff.armorMitBonus) mods.armorMitBonus = Math.min(0.45, mods.armorMitBonus + eff.armorMitBonus);
    return { isGrail: false };
  }

  if (card.kind === 'core') {
    const gain = eff.rankGain || 1;
    player.weapons[card.id] = (player.weapons[card.id] || 0) + gain;
  } else if (card.kind === 'tactical') {
    mods.stacks[card.id] = (mods.stacks[card.id] || 0) + 1;
  }

  if (eff.gunDmgBonus) mods.gunDmgBonus += eff.gunDmgBonus;
  if (eff.gunRofBonus) mods.gunRofBonus += eff.gunRofBonus;
  if (eff.gunCritChance) mods.gunCritChance = Math.min(0.65, mods.gunCritChance + eff.gunCritChance);
  if (eff.gunCritDmg) mods.gunCritDmg += eff.gunCritDmg;
  if (eff.gunSplashR) mods.gunSplashR = Math.max(mods.gunSplashR, eff.gunSplashR);
  if (eff.gunSplashRatio) mods.gunSplashRatio = Math.max(mods.gunSplashRatio, eff.gunSplashRatio);
  if (eff.killOverclockRof) mods.killOverclockRof = Math.max(mods.killOverclockRof, eff.killOverclockRof);
  if (eff.speedBonus) mods.speedBonus += eff.speedBonus;
  if (eff.turnBonus) mods.turnBonus += eff.turnBonus;
  if (eff.abChargeBonus) mods.abChargeBonus += eff.abChargeBonus;
  if (eff.abSpeedBonus) mods.abSpeedBonus += eff.abSpeedBonus;
  if (eff.rollCdReduction) mods.rollCdReduction = Math.min(0.60, mods.rollCdReduction + eff.rollCdReduction);
  if (eff.postRollRofBonus) mods.postRollRofBonus += eff.postRollRofBonus;
  if (eff.bossDmgBonus) mods.bossDmgBonus += eff.bossDmgBonus;
  if (eff.xpBonus) mods.xpBonus += eff.xpBonus;
  if (eff.munitionDmgBonus) mods.munitionDmgBonus += eff.munitionDmgBonus;

  return { isGrail: false };
}
