// Coronado Cowboys — Pure Progression & Stat Calculation Engine
// Extracted from gameEngine.js so aircraft weapon trees, pilot talent trees, and synergies can be tuned & tested cleanly.

export function computeAircraftTreeBonuses(acId = 'f14', owned = {}) {
  let gunDmgMult = 1.0, gunRofMult = 1.0, gunRangeMult = 1.0;
  let missileDmgMult = 1.0, missileCdMult = 1.0, missileSpeedMult = 1.0, missileRangeMult = 1.0;
  let gunTierCount = 0, missileTierCount = 0;

  if (acId === 'e2c') {
    if (owned.e2_g2_roto)     { gunDmgMult += 0.24; gunRangeMult += 0.22; gunTierCount++; }
    if (owned.e2_g3_link11)   { gunRofMult += 0.22; gunTierCount++; }
    if (owned.e2_g4_cap)      { gunTierCount++; }
    if (owned.e2_g5_vaw)      { gunDmgMult += 0.35; gunRofMult += 0.20; gunTierCount++; }
    if (owned.e2_m2_cec)      { missileDmgMult += 0.26; missileRangeMult += 0.30; missileTierCount++; }
    if (owned.e2_m3_tomahawk) { missileTierCount++; }
    if (owned.e2_m4_bg)       { missileDmgMult += 0.40; missileCdMult *= 0.75; missileTierCount++; }
    return {
      dmgMult: Math.max(gunDmgMult, missileDmgMult),
      gunDmgMult, gunRofMult, gunRangeMult, missileDmgMult, missileCdMult, missileSpeedMult, missileRangeMult,
      gunTierCount, missileTierCount,
      hasTcsCrit: !!owned.e2_g2_roto, hasFlirCrossPlane: !!owned.e2_g5_vaw, hasSapheiSplash: false,
      splashRadius: 54, groundBonusMult: 1.0, missileGroundBonusMult: 1.15,
      hasHudChain: !!owned.e2_g3_link11, chainCount: owned.e2_g3_link11 ? 2 : 1, extraGunBeams: owned.e2_g4_cap ? 1 : 0,
      hasGunOverclock: false, fuelPerGunKill: 0, hullPerGunKill: 0,
      hasSeamPlume: !!owned.e2_m2_cec, extraTwsSalvo: owned.e2_m2_cec ? 1 : 0, hasSixPallet: false, subSeekerCount: 2,
      hasRioRipple: !!owned.e2_m4_bg, hasSixShooter: !!owned.e2_m4_bg, alphaStrikeKills: 8, alphaStrikeCount: 4,
      vulcanBonus: owned.e2_g4_cap ? 2 : 0,
      sidewinderBonus: (owned.e2_m1_relay ? 1 : 0) + (owned.e2_m4_bg ? 1 : 0),
      sparrowBonus: (owned.e2_m1_aps ? 1 : 0) + (owned.e2_m4_bg ? 1 : 0),
      phoenixBonus: (owned.e2_m3_tomahawk ? 1 : 0) + (owned.e2_m4_bg ? 1 : 0)
    };
  }
  if (acId === 's3b') {
    if (owned.s3_g2_sono)     { gunDmgMult += 0.24; gunRangeMult += 0.20; gunTierCount++; }
    if (owned.s3_g3_depth)    { gunDmgMult += 0.28; gunTierCount++; }
    if (owned.s3_g4_quad)     { gunTierCount++; }
    if (owned.s3_g5_hoover)   { gunDmgMult += 0.36; gunRofMult += 0.20; gunTierCount++; }
    if (owned.s3_m2_isar)     { missileDmgMult += 0.26; missileTierCount++; }
    if (owned.s3_m3_harpoon)  { missileTierCount++; }
    if (owned.s3_m4_hk)       { missileDmgMult += 0.40; missileCdMult *= 0.75; missileTierCount++; }
    return {
      dmgMult: Math.max(gunDmgMult, missileDmgMult),
      gunDmgMult, gunRofMult, gunRangeMult, missileDmgMult, missileCdMult, missileSpeedMult, missileRangeMult,
      gunTierCount, missileTierCount,
      hasTcsCrit: false, hasFlirCrossPlane: false, hasSapheiSplash: !!owned.s3_g3_depth,
      splashRadius: owned.s3_g3_depth ? 68 : 48, groundBonusMult: owned.s3_g2_sono ? 1.35 : 1.0,
      missileGroundBonusMult: owned.s3_m2_isar ? 1.40 : 1.0,
      hasHudChain: false, chainCount: 1, extraGunBeams: owned.s3_g4_quad ? 1 : 0,
      hasGunOverclock: false, fuelPerGunKill: owned.s3_g5_hoover ? 2.0 : 0, hullPerGunKill: owned.s3_g5_hoover ? 2.0 : 0,
      hasSeamPlume: !!owned.s3_m2_isar, extraTwsSalvo: owned.s3_m2_isar ? 1 : 0, hasSixPallet: !!owned.s3_m4_hk, subSeekerCount: owned.s3_m4_hk ? 3 : 2,
      hasRioRipple: !!owned.s3_m4_hk, hasSixShooter: false, alphaStrikeKills: 99, alphaStrikeCount: 0,
      vulcanBonus: owned.s3_g4_quad ? 2 : 0,
      sidewinderBonus: (owned.s3_m1_mk46 ? 1 : 0) + (owned.s3_m4_hk ? 1 : 0),
      sparrowBonus: (owned.s3_m1_mav ? 1 : 0) + (owned.s3_m4_hk ? 1 : 0),
      phoenixBonus: (owned.s3_m3_harpoon ? 1 : 0) + (owned.s3_m4_hk ? 1 : 0)
    };
  }
  if (acId === 'x29') {
    if (owned.x2_g2_fbw)      { gunDmgMult += 0.22; gunRofMult += 0.28; gunTierCount++; }
    if (owned.x2_g3_aero)     { gunDmgMult += 0.32; gunTierCount++; }
    if (owned.x2_g4_drum)     { gunTierCount++; }
    if (owned.x2_g5_mach)     { gunTierCount++; }
    if (owned.x2_m2_darpa)    { missileDmgMult += 0.28; missileSpeedMult += 0.45; missileTierCount++; }
    if (owned.x2_m3_lance)    { missileTierCount++; }
    if (owned.x2_m4_dryden)   { missileDmgMult += 0.42; missileCdMult *= 0.72; missileTierCount++; }
    return {
      dmgMult: Math.max(gunDmgMult, missileDmgMult),
      gunDmgMult, gunRofMult, gunRangeMult, missileDmgMult, missileCdMult, missileSpeedMult, missileRangeMult,
      gunTierCount, missileTierCount,
      hasTcsCrit: !!owned.x2_g3_aero, hasFlirCrossPlane: false, hasSapheiSplash: false,
      splashRadius: 50, groundBonusMult: 1.0, missileGroundBonusMult: 1.0,
      hasHudChain: !!owned.x2_g3_aero, chainCount: 2, extraGunBeams: owned.x2_g4_drum ? 2 : 0,
      hasGunOverclock: !!owned.x2_g5_mach, fuelPerGunKill: owned.x2_g5_mach ? 2.0 : 0, hullPerGunKill: 0,
      hasSeamPlume: !!owned.x2_m2_darpa, extraTwsSalvo: owned.x2_m2_darpa ? 1 : 0, hasSixPallet: false, subSeekerCount: 2,
      hasRioRipple: !!owned.x2_m4_dryden, hasSixShooter: !!owned.x2_m4_dryden, alphaStrikeKills: 7, alphaStrikeCount: 4,
      vulcanBonus: owned.x2_g4_drum ? 2 : 0,
      sidewinderBonus: (owned.x2_m1_9x ? 1 : 0) + (owned.x2_m4_dryden ? 1 : 0),
      sparrowBonus: (owned.x2_m1_vec ? 1 : 0) + (owned.x2_m4_dryden ? 1 : 0),
      phoenixBonus: (owned.x2_m3_lance ? 1 : 0) + (owned.x2_m4_dryden ? 1 : 0)
    };
  }
  if (acId === 'ac130') {
    if (owned.ac_g2_ball)     { gunDmgMult += 0.26; gunRangeMult += 0.30; gunTierCount++; }
    if (owned.ac_g3_105mm)    { gunDmgMult += 0.35; gunTierCount++; }
    if (owned.ac_g4_vulcan)   { gunTierCount++; }
    if (owned.ac_g5_spooky)   { gunDmgMult += 0.42; gunRofMult += 0.25; gunTierCount++; }
    if (owned.ac_m2_alltv)    { missileDmgMult += 0.30; missileTierCount++; }
    if (owned.ac_m3_sat)      { missileTierCount++; }
    if (owned.ac_m4_angel)    { missileDmgMult += 0.45; missileCdMult *= 0.72; missileTierCount++; }
    return {
      dmgMult: Math.max(gunDmgMult, missileDmgMult),
      gunDmgMult, gunRofMult, gunRangeMult, missileDmgMult, missileCdMult, missileSpeedMult, missileRangeMult,
      gunTierCount, missileTierCount,
      hasTcsCrit: false, hasFlirCrossPlane: !!owned.ac_g2_ball, hasSapheiSplash: !!owned.ac_g3_105mm,
      splashRadius: owned.ac_g3_105mm ? 76 : 54, groundBonusMult: owned.ac_g3_105mm ? 1.50 : 1.15,
      missileGroundBonusMult: owned.ac_m2_alltv ? 1.45 : 1.15,
      hasHudChain: false, chainCount: 1, extraGunBeams: owned.ac_g4_vulcan ? 2 : 0,
      hasGunOverclock: false, fuelPerGunKill: 0, hullPerGunKill: owned.ac_g5_spooky ? 2.5 : 0,
      hasSeamPlume: !!owned.ac_m2_alltv, extraTwsSalvo: owned.ac_m2_alltv ? 2 : 0, hasSixPallet: !!owned.ac_m4_angel, subSeekerCount: 3,
      hasRioRipple: !!owned.ac_m4_angel, hasSixShooter: !!owned.ac_m4_angel, alphaStrikeKills: 7, alphaStrikeCount: 5,
      vulcanBonus: owned.ac_g4_vulcan ? 2 : 0,
      sidewinderBonus: (owned.ac_m1_105 ? 1 : 0) + (owned.ac_m4_angel ? 1 : 0),
      sparrowBonus: (owned.ac_m1_pods ? 1 : 0) + (owned.ac_m4_angel ? 1 : 0),
      phoenixBonus: (owned.ac_m3_sat ? 1 : 0) + (owned.ac_m4_angel ? 1 : 0)
    };
  }
  if (acId === 'ea6b') {
    if (owned.e_g2_voltage) { gunDmgMult += 0.22; gunRangeMult += 0.15; gunTierCount++; }
    if (owned.e_g3_jamclk)  { gunRofMult += 0.20; gunTierCount++; }
    if (owned.e_g4_decoy)   { gunDmgMult += 0.25; gunTierCount++; }
    if (owned.e_g5_tesla)   { gunDmgMult += 0.35; gunRofMult += 0.20; gunTierCount++; }
    if (owned.e_m2_dual)    { missileDmgMult += 0.24; missileTierCount++; }
    if (owned.e_m3_storm)   { missileTierCount++; }
    if (owned.e_m4_overload){ missileDmgMult += 0.38; missileTierCount++; }
    return {
      dmgMult: Math.max(gunDmgMult, missileDmgMult),
      gunDmgMult, gunRofMult, gunRangeMult, missileDmgMult, missileCdMult, missileSpeedMult, missileRangeMult,
      gunTierCount, missileTierCount,
      hasTcsCrit: false, hasFlirCrossPlane: !!owned.e_g5_tesla, hasSapheiSplash: false,
      splashRadius: 48, groundBonusMult: 1.0, missileGroundBonusMult: 1.0,
      hasHudChain: true, chainCount: owned.e_g5_tesla ? 3 : 2, extraGunBeams: owned.e_g3_jamclk ? 1 : 0,
      hasGunOverclock: false, fuelPerGunKill: 0, hullPerGunKill: owned.e_g4_decoy ? 2.0 : 0,
      hasSeamPlume: false, extraTwsSalvo: owned.e_m2_dual ? 1 : 0, hasSixPallet: false, subSeekerCount: 2,
      hasRioRipple: false, hasSixShooter: false, alphaStrikeKills: 99, alphaStrikeCount: 0,
      vulcanBonus: owned.e_g3_jamclk ? 1 : 0,
      sidewinderBonus: (owned.e_m1_harm ? 1 : 0) + (owned.e_m2_dual ? 1 : 0),
      sparrowBonus: (owned.e_m1_shrike ? 1 : 0) + (owned.e_m4_overload ? 1 : 0),
      phoenixBonus: owned.e_m3_storm ? 1 : 0
    };
  }
  if (acId === 'sr71') {
    if (owned.sr_g2_darts)  { gunDmgMult += 0.24; gunRangeMult += 0.18; gunTierCount++; }
    if (owned.sr_g3_ti)     { gunTierCount++; }
    if (owned.sr_g4_rail)   { gunDmgMult += 0.30; gunTierCount++; }
    if (owned.sr_g5_skunk)  { gunDmgMult += 0.42; gunRofMult += 0.22; gunTierCount++; }
    if (owned.sr_m2_mach4)  { missileDmgMult += 0.28; missileSpeedMult += 0.35; missileTierCount++; }
    if (owned.sr_m3_oxcart) { missileTierCount++; }
    if (owned.sr_m4_sat)    { missileDmgMult += 0.45; missileTierCount++; }
    return {
      dmgMult: Math.max(gunDmgMult, missileDmgMult),
      gunDmgMult, gunRofMult, gunRangeMult, missileDmgMult, missileCdMult, missileSpeedMult, missileRangeMult,
      gunTierCount, missileTierCount,
      hasTcsCrit: !!owned.sr_g2_darts, hasFlirCrossPlane: !!owned.sr_m1_paint, hasSapheiSplash: false,
      splashRadius: 56, groundBonusMult: 1.0, missileGroundBonusMult: 1.0,
      hasHudChain: false, chainCount: 1, extraGunBeams: owned.sr_g4_rail ? 1 : 0,
      hasGunOverclock: !!owned.sr_g3_ti, fuelPerGunKill: 0, hullPerGunKill: 0,
      hasSeamPlume: !!owned.sr_m2_mach4, extraTwsSalvo: owned.sr_m2_mach4 ? 1 : 0, hasSixPallet: false, subSeekerCount: 2,
      hasRioRipple: false, hasSixShooter: false, alphaStrikeKills: 99, alphaStrikeCount: 0,
      vulcanBonus: owned.sr_g4_rail ? 1 : 0,
      sidewinderBonus: (owned.sr_m1_falcon ? 1 : 0) + (owned.sr_m2_mach4 ? 1 : 0),
      sparrowBonus: (owned.sr_m1_paint ? 1 : 0) + (owned.sr_m4_sat ? 1 : 0),
      phoenixBonus: owned.sr_m3_oxcart ? 1 : 0
    };
  }
  if (acId === 's4') {
    if (owned.s_g2_amp)        { gunDmgMult += 0.22; gunRofMult += 0.28; gunTierCount++; }
    if (owned.s_g2_phase)      { gunRangeMult += 0.35; gunTierCount++; }
    if (owned.s_g3_antimatter) { gunDmgMult += 0.35; gunTierCount++; }
    if (owned.s_g3_tesla)      { gunTierCount++; }
    if (owned.s_g4_reactor)    { gunTierCount++; }
    if (owned.s_g5_omicron)    { gunTierCount++; }
    if (owned.s_m2_zeropoint)  { missileDmgMult += 0.28; missileSpeedMult += 0.45; missileTierCount++; }
    if (owned.s_m2_hive)       { missileRangeMult += 0.35; missileTierCount++; }
    if (owned.s_m3_novabomb)   { missileTierCount++; }
    if (owned.s_m4_fractal)    { missileTierCount++; }
    if (owned.s_m4_chrono)     { missileCdMult *= 0.72; missileTierCount++; }
    if (owned.s_m5_omega)      { missileDmgMult += 0.40; gunDmgMult += 0.22; missileTierCount++; }
    const t2B = owned.s_m2_zeropoint ? 1 : 0, capB = owned.s_m5_omega ? 2 : 0;
    return {
      dmgMult: Math.max(gunDmgMult, missileDmgMult),
      gunDmgMult, gunRofMult, gunRangeMult, missileDmgMult, missileCdMult, missileSpeedMult, missileRangeMult,
      gunTierCount, missileTierCount,
      hasTcsCrit: false, hasFlirCrossPlane: !!owned.s_g2_phase, hasSapheiSplash: !!owned.s_g3_antimatter,
      splashRadius: owned.s_g3_antimatter ? 72 : 48, groundBonusMult: owned.s_g3_antimatter ? 1.45 : 1.0,
      missileGroundBonusMult: owned.s_m2_zeropoint ? 1.35 : 1.0, hasHudChain: !!owned.s_g3_tesla,
      chainCount: owned.s_g3_tesla ? 3 : 1, extraGunBeams: owned.s_g4_reactor ? 2 : 0,
      hasGunOverclock: !!owned.s_g5_omicron, fuelPerGunKill: owned.s_g5_omicron ? 3.0 : 0,
      hullPerGunKill: owned.s_g5_omicron ? 2.0 : 0, hasSeamPlume: !!owned.s_m2_zeropoint,
      extraTwsSalvo: owned.s_m2_hive ? 2 : 0, hasSixPallet: !!owned.s_m4_fractal, subSeekerCount: owned.s_m4_fractal ? 3 : 2,
      hasRioRipple: !!owned.s_m4_chrono, hasSixShooter: !!owned.s_m5_omega, alphaStrikeKills: 7, alphaStrikeCount: 5,
      vulcanBonus: owned.s_g4_reactor ? 2 : 0,
      sidewinderBonus: owned.s_m1_foo ? (1 + t2B + capB) : 0,
      sparrowBonus: owned.s_m1_tachyon ? (1 + t2B + capB) : 0,
      phoenixBonus: owned.s_m3_novabomb ? (1 + capB) : 0
    };
  }
  if (acId === 'f22') {
    if (owned.r_g2_overclock)   { gunDmgMult += 0.24; gunRofMult += 0.30; gunTierCount++; }
    if (owned.r_g2_ir_lock)     { gunRangeMult += 0.32; gunTierCount++; }
    if (owned.r_g3_tungsten)    { gunDmgMult += 0.36; gunTierCount++; }
    if (owned.r_g3_arc)         { gunTierCount++; }
    if (owned.r_g4_twinbay)     { gunTierCount++; }
    if (owned.r_g5_supercruise) { gunTierCount++; }
    if (owned.r_m2_apg77)       { missileDmgMult += 0.28; missileSpeedMult += 0.45; missileTierCount++; }
    if (owned.r_m2_ifdl)        { missileRangeMult += 0.35; missileTierCount++; }
    if (owned.r_m3_jatm_heavy)  { missileTierCount++; }
    if (owned.r_m4_baymax)      { missileTierCount++; }
    if (owned.r_m4_ripple)      { missileCdMult *= 0.72; missileTierCount++; }
    if (owned.r_m5_airdominance){ missileDmgMult += 0.40; gunDmgMult += 0.20; missileTierCount++; }
    const t2B = owned.r_m2_apg77 ? 1 : 0, capB = owned.r_m5_airdominance ? 2 : 0;
    return {
      dmgMult: Math.max(gunDmgMult, missileDmgMult),
      gunDmgMult, gunRofMult, gunRangeMult, missileDmgMult, missileCdMult, missileSpeedMult, missileRangeMult,
      gunTierCount, missileTierCount,
      hasTcsCrit: !!owned.r_g2_ir_lock, hasFlirCrossPlane: false, hasSapheiSplash: !!owned.r_g3_tungsten,
      splashRadius: owned.r_g3_tungsten ? 58 : 46, groundBonusMult: owned.r_g3_tungsten ? 1.35 : 1.0,
      missileGroundBonusMult: 1.0, hasHudChain: !!owned.r_g3_arc, chainCount: owned.r_g3_arc ? 2 : 1,
      extraGunBeams: owned.r_g4_twinbay ? 2 : 0, hasGunOverclock: !!owned.r_g5_supercruise,
      fuelPerGunKill: owned.r_g5_supercruise ? 2.0 : 0, hasSeamPlume: !!owned.r_m2_apg77,
      extraTwsSalvo: owned.r_m2_ifdl ? 2 : 0, hasSixPallet: !!owned.r_m4_baymax, subSeekerCount: owned.r_m4_baymax ? 3 : 2,
      hasRioRipple: !!owned.r_m4_ripple, hasSixShooter: !!owned.r_m5_airdominance, alphaStrikeKills: 7, alphaStrikeCount: 5,
      vulcanBonus: owned.r_g4_twinbay ? 2 : 0,
      sidewinderBonus: owned.r_m1_aim9x ? (1 + t2B + capB) : 0,
      sparrowBonus: owned.r_m1_aim260 ? (1 + t2B + capB) : 0,
      phoenixBonus: owned.r_m3_jatm_heavy ? (1 + capB) : 0
    };
  }
  if (acId === 'f35') {
    if (owned.f_g2_das)         { gunDmgMult += 0.18; gunRofMult += 0.24; gunTierCount++; }
    if (owned.f_g2_eots)        { gunRangeMult += 0.28; gunTierCount++; }
    if (owned.f_g3_apex)        { gunDmgMult += 0.28; gunTierCount++; }
    if (owned.f_g3_prism)       { gunTierCount++; }
    if (owned.f_g4_dualbay)     { gunTierCount++; }
    if (owned.f_g5_blossom)     { gunTierCount++; }
    if (owned.f_m2_apg81)       { missileDmgMult += 0.22; missileSpeedMult += 0.38; missileTierCount++; }
    if (owned.f_m2_madl)        { missileRangeMult += 0.30; missileTierCount++; }
    if (owned.f_m3_jsm)         { missileTierCount++; }
    if (owned.f_m4_sdb2)        { missileTierCount++; }
    if (owned.f_m4_beastmode)   { missileCdMult *= 0.75; missileTierCount++; }
    if (owned.f_m5_loyalwingman){ missileDmgMult += 0.35; gunDmgMult += 0.18; missileTierCount++; }
    const has9x = !!owned.f_m1_aim9x;
    const has120 = !!owned.f_m1_aim120d;
    const t2B = owned.f_m2_apg81 ? 1 : 0;
    const capB = owned.f_m5_loyalwingman ? 2 : 0;
    return {
      dmgMult: Math.max(gunDmgMult, missileDmgMult),
      gunDmgMult, gunRofMult, gunRangeMult,
      missileDmgMult, missileCdMult, missileSpeedMult, missileRangeMult,
      gunTierCount, missileTierCount,
      hasTcsCrit: false,
      hasFlirCrossPlane: !!owned.f_g2_eots,
      hasSapheiSplash: !!owned.f_g3_apex,
      splashRadius: owned.f_g3_apex ? 60 : 46,
      groundBonusMult: owned.f_g3_apex ? 1.40 : 1.0,
      missileGroundBonusMult: owned.f_m2_apg81 ? 1.35 : 1.0,
      hasHudChain: !!owned.f_g3_prism,
      chainCount: owned.f_g3_prism ? 2 : 1,
      extraGunBeams: owned.f_g4_dualbay ? 1 : 0,
      hasGunOverclock: !!owned.f_g5_blossom,
      fuelPerGunKill: owned.f_g5_blossom ? 1.5 : 0,
      burnPerGunKill: owned.f_g5_blossom ? 2.5 : 0,
      hasSeamPlume: !!owned.f_m2_apg81,
      extraTwsSalvo: owned.f_m2_madl ? 1 : 0,
      hasSixPallet: !!owned.f_m4_sdb2,
      subSeekerCount: owned.f_m4_sdb2 ? 3 : 2,
      hasRioRipple: !!owned.f_m4_beastmode,
      hasSixShooter: !!owned.f_m5_loyalwingman,
      alphaStrikeKills: 8,
      alphaStrikeCount: 4,
      vulcanBonus: owned.f_g4_dualbay ? 2 : 0,
      sidewinderBonus: has9x ? (1 + t2B + capB) : 0,
      sparrowBonus: has120 ? (1 + t2B + capB) : 0,
      phoenixBonus: owned.f_m3_jsm ? (1 + capB) : 0
    };
  }
  if (acId === 'a6') {
    if (owned.a_g2_heavybarrels) { gunDmgMult += 0.18; gunRofMult += 0.22; gunTierCount++; }
    if (owned.a_g2_trams)        { gunRangeMult += 0.28; gunTierCount++; }
    if (owned.a_g3_napalm)       { gunDmgMult += 0.28; gunTierCount++; }
    if (owned.a_g3_cbu)          { gunTierCount++; }
    if (owned.a_g4_quadpods)     { gunTierCount++; }
    if (owned.a_g5_ironhand)     { gunTierCount++; }
    if (owned.a_m2_diane)        { missileDmgMult += 0.22; missileSpeedMult += 0.35; missileTierCount++; }
    if (owned.a_m2_mer)          { missileRangeMult += 0.26; missileTierCount++; }
    if (owned.a_m3_harpoon)      { missileTierCount++; }
    if (owned.a_m4_walleye)      { missileTierCount++; }
    if (owned.a_m4_sead)         { missileCdMult *= 0.75; missileTierCount++; }
    if (owned.a_m5_alphastrike)  { missileDmgMult += 0.35; gunDmgMult += 0.18; missileTierCount++; }
    const hasZ = !!owned.a_m1_zuni;
    const hasM = !!owned.a_m1_maverick;
    const t2B = owned.a_m2_diane ? 1 : 0;
    const capB = owned.a_m5_alphastrike ? 2 : 0;
    return {
      dmgMult: Math.max(gunDmgMult, missileDmgMult),
      gunDmgMult, gunRofMult, gunRangeMult,
      missileDmgMult, missileCdMult, missileSpeedMult, missileRangeMult,
      gunTierCount, missileTierCount,
      hasTcsCrit: false,
      hasFlirCrossPlane: !!owned.a_g2_trams,
      hasSapheiSplash: !!owned.a_g3_napalm,
      splashRadius: owned.a_g3_napalm ? 68 : 48,
      groundBonusMult: owned.a_g3_napalm ? 1.50 : 1.0,
      missileGroundBonusMult: owned.a_m2_diane ? 1.40 : 1.0,
      hasHudChain: !!owned.a_g3_cbu,
      chainCount: owned.a_g3_cbu ? 2 : 1,
      extraGunBeams: owned.a_g4_quadpods ? 1 : 0,
      hasGunOverclock: !!owned.a_g5_ironhand,
      hullPerGunKill: owned.a_g5_ironhand ? 2.5 : 0,
      hullPerMissileKill: owned.a_m4_sead ? 1.5 : 0,
      fuelPerGunKill: 0,
      hasSeamPlume: !!owned.a_m2_diane,
      extraTwsSalvo: owned.a_m2_mer ? 1 : 0,
      hasSixPallet: !!owned.a_m4_walleye,
      subSeekerCount: owned.a_m4_walleye ? 3 : 2,
      hasRioRipple: !!owned.a_m4_sead,
      hasSixShooter: !!owned.a_m5_alphastrike,
      alphaStrikeKills: 8,
      alphaStrikeCount: 4,
      vulcanBonus: owned.a_g4_quadpods ? 2 : 0,
      sidewinderBonus: hasZ ? (1 + t2B + capB) : 0,
      sparrowBonus: hasM ? (1 + t2B + capB) : 0,
      phoenixBonus: owned.a_m3_harpoon ? (1 + capB) : 0
    };
  }
  if (acId === 'f18') {
    if (owned.h_g2_highalpha) { gunDmgMult += 0.16; gunRofMult += 0.22; gunTierCount++; }
    if (owned.h_g2_flir)      { gunRangeMult += 0.26; gunTierCount++; }
    if (owned.h_g3_he)        { gunDmgMult += 0.24; gunTierCount++; }
    if (owned.h_g3_jhmcs)     { gunTierCount++; }
    if (owned.h_g4_twin_pod)  { gunTierCount++; }
    if (owned.h_g5_superhornet){ gunTierCount++; }
    if (owned.h_m2_apg73)     { missileDmgMult += 0.20; missileSpeedMult += 0.35; missileTierCount++; }
    if (owned.h_m2_datalink)  { missileRangeMult += 0.28; missileTierCount++; }
    if (owned.h_m3_harm)      { missileTierCount++; }
    if (owned.h_m4_jsow)      { missileTierCount++; }
    if (owned.h_m4_wildweasel){ missileCdMult *= 0.75; missileTierCount++; }
    if (owned.h_m5_strikegroup){ missileDmgMult += 0.30; gunDmgMult += 0.15; missileTierCount++; }
    const hasSw = !!owned.h_m1_aim9x;
    const hasSp = !!owned.h_m1_amraam;
    const t2Bonus = owned.h_m2_apg73 ? 1 : 0;
    const capBonus = owned.h_m5_strikegroup ? 2 : 0;
    return {
      dmgMult: Math.max(gunDmgMult, missileDmgMult),
      gunDmgMult, gunRofMult, gunRangeMult,
      missileDmgMult, missileCdMult, missileSpeedMult, missileRangeMult,
      gunTierCount, missileTierCount,
      hasTcsCrit: false,
      hasFlirCrossPlane: !!owned.h_g2_flir,
      hasSapheiSplash: !!owned.h_g3_he,
      splashRadius: owned.h_g3_he ? 54 : 46,
      groundBonusMult: owned.h_g3_he ? 1.40 : 1.0,
      missileGroundBonusMult: owned.h_m2_apg73 ? 1.30 : 1.0,
      hasHudChain: !!owned.h_g3_jhmcs,
      chainCount: owned.h_g3_jhmcs ? 2 : 1,
      extraGunBeams: owned.h_g4_twin_pod ? 1 : 0,
      hasGunOverclock: !!owned.h_g5_superhornet,
      fuelPerGunKill: owned.h_g5_superhornet ? 2.0 : 0,
      hasSeamPlume: !!owned.h_m2_apg73,
      extraTwsSalvo: owned.h_m2_datalink ? 1 : 0,
      hasSixPallet: !!owned.h_m4_jsow,
      subSeekerCount: owned.h_m4_jsow ? 3 : 2,
      hasRioRipple: !!owned.h_m4_wildweasel,
      hasSixShooter: !!owned.h_m5_strikegroup,
      alphaStrikeKills: 8,
      alphaStrikeCount: 4,
      vulcanBonus: owned.h_g4_twin_pod ? 2 : 0,
      sidewinderBonus: hasSw ? (1 + t2Bonus + capBonus) : 0,
      sparrowBonus: hasSp ? (1 + t2Bonus + capBonus) : 0,
      phoenixBonus: owned.h_m3_harm ? (1 + capBonus) : 0
    };
  }

  // Default: F-14A Tomcat weapon tree
  if (owned.g2_cyclic) { gunDmgMult += 0.14; gunRofMult += 0.20; gunTierCount++; }
  if (owned.g2_tcs)    { gunRangeMult += 0.26; gunTierCount++; }
  if (owned.g3_du)     { gunDmgMult += 0.26; gunTierCount++; }
  if (owned.g3_hud)    { gunTierCount++; }
  if (owned.g4_twin)   { gunTierCount++; }
  if (owned.g5_overdrive) { gunTierCount++; }
  if (owned.m2_seam || owned.m2_salvo) { missileDmgMult += 0.18; missileSpeedMult += 0.38; missileTierCount++; }
  if (owned.m2_tws)    { missileRangeMult += 0.25; missileTierCount++; }
  if (owned.m3_phoenix) { missileTierCount++; }
  if (owned.m4_pallet) { missileTierCount++; }
  if (owned.m4_ripple) { missileCdMult *= 0.75; missileTierCount++; }
  if (owned.m5_sixshooter) { missileDmgMult += 0.30; gunDmgMult += 0.15; missileTierCount++; }

  const hasSw = !!owned.m1_sidewinder;
  const hasSp = !!owned.m1_sparrow;
  const seamBonus = (owned.m2_seam || owned.m2_salvo) ? 1 : 0;
  const sixBonus = owned.m5_sixshooter ? 2 : 0;
  return {
    dmgMult: Math.max(gunDmgMult, missileDmgMult),
    gunDmgMult, gunRofMult, gunRangeMult,
    missileDmgMult, missileCdMult, missileSpeedMult, missileRangeMult,
    gunTierCount, missileTierCount,
    hasTcsCrit: !!owned.g2_tcs,
    hasFlirCrossPlane: false,
    hasSapheiSplash: !!owned.g3_du,
    splashRadius: 46,
    groundBonusMult: 1.0,
    missileGroundBonusMult: 1.0,
    hasHudChain: !!owned.g3_hud,
    chainCount: 1,
    extraGunBeams: owned.g4_twin ? 1 : 0,
    hasGunOverclock: !!owned.g5_overdrive,
    fuelPerGunKill: 0,
    hasSeamPlume: !!(owned.m2_seam || owned.m2_salvo),
    extraTwsSalvo: owned.m2_tws ? 1 : 0,
    hasSixPallet: !!owned.m4_pallet,
    subSeekerCount: 2,
    hasRioRipple: !!owned.m4_ripple,
    hasSixShooter: !!owned.m5_sixshooter,
    alphaStrikeKills: 10,
    alphaStrikeCount: 3,
    vulcanBonus: owned.g4_twin ? 2 : 0,
    sidewinderBonus: hasSw ? (1 + seamBonus + sixBonus) : 0,
    sparrowBonus: hasSp ? (1 + seamBonus + sixBonus) : 0,
    phoenixBonus: owned.m3_phoenix ? (1 + sixBonus) : 0
  };
}

export function computePilotTalentBonuses(pl, pData, ac, pilotTalentTrees) {
  const t = (pData && pData.pilotTalents) || {};
  const tree = (pilotTalentTrees && pilotTalentTrees[pl.specialty]) || (pilotTalentTrees && pilotTalentTrees.hotshot) || { favAcIds: [] };
  const isFavAc = Array.isArray(tree.favAcIds) && tree.favAcIds.includes(ac.id);
  const r = (id) => t[id] || 0;

  const b = {
    speedMult: 1.0, abChargeMult: 1.0, abBurnMult: 1.0, fuelBurnMult: 1.0,
    maxFuelBonus: 0, hullBonus: 0, armorMitigation: 0, evasionChance: 0,
    gunDmgMult: 1.0, missileDmgMult: 1.0, airDmgMult: 1.0, groundDmgMult: 1.0,
    bossDmgMult: 1.0, allDmgMult: 1.0, rofMult: 1.0,
    abRofBonus: 0, abCritBonus: 0, critChance: 0, critDmgMult: 1.75,
    superDurBonus: 0, superChargeMult: 1.0, streakPerKill: 1, hitDrainsSuper: 0,
    lowHpDmgMult: 1.0, lowHpSpeedMult: 1.0, healMult: 1.0,
    streakShieldCd: 0, invulnBonus: 0, openerBonus: false, every4thCrit: false,
    every5thOverdrive: false, startSuperCharge: 0,
    hullRegenPerSec: 0, hullOnKill: 0, splashRMult: 1.0,
    retaliateRank: 0, smallHitStreakImmune: false, cheatDeath: false,
    magnetMult: 1.0, lootMult: 1.0, xpGainMult: 1.0, dropRateMult: 1.0,
    vaultDmgRank: 0, bossJackpot: false, lvlUpOvercharge: false,
    creditSnowball: false, startLevelBonus: 0, isFavAc
  };

  // --- HOTSHOT (MAVERICK) ---
  if (r('hs_redline')) {
    const n = r('hs_redline');
    b.speedMult += 0.12 * n; b.abChargeMult += 0.18 * n; b.fuelBurnMult += 0.10 * n;
  }
  if (r('hs_danger')) {
    const n = r('hs_danger');
    b.gunDmgMult += 0.18 * n; b.missileDmgMult -= 0.08 * n;
  }
  if (r('hs_buzz')) {
    const n = r('hs_buzz');
    b.abRofBonus += 0.28 * n; b.abCritBonus += 0.20 * n; b.hullBonus -= 12 * n;
  }
  if (r('hs_reflex')) {
    const n = r('hs_reflex');
    b.evasionChance += 0.11 * n; b.superDurBonus += 1.5 * n; b.armorMitigation -= 0.12 * n;
  }
  if (r('hs_blood')) {
    b.lowHpDmgMult = 1.45; b.lowHpSpeedMult = 1.25; b.healMult = 0.60;
  }
  if (r('hs_streak')) {
    b.streakPerKill = 2; b.superChargeMult += 0.40; b.hitDrainsSuper = 25;
  }
  if (r('hs_keystone')) {
    b.every5thOverdrive = true; b.hullBonus -= 25;
    if (isFavAc) { b.critDmgMult += 0.25; b.startSuperCharge = 35; }
  }

  // --- TACTICIAN (ICEMAN) ---
  if (r('tc_firectl')) {
    const n = r('tc_firectl');
    b.missileDmgMult += 0.16 * n; b.critChance += 0.10 * n; b.speedMult -= 0.06 * n;
  }
  if (r('tc_telem')) {
    const n = r('tc_telem');
    b.bossDmgMult += 0.20 * n; b.gunDmgMult -= 0.10 * n;
  }
  if (r('tc_econ')) {
    const n = r('tc_econ');
    b.fuelBurnMult -= 0.18 * n; b.armorMitigation += 0.12 * n; b.abChargeMult -= 0.15 * n;
  }
  if (r('tc_alpha')) {
    const n = r('tc_alpha');
    b.critDmgMult += 0.45 * n; b.critChance += 0.08 * n; b.rofMult -= 0.10 * n;
  }
  if (r('tc_wing')) {
    b.streakShieldCd = 12; b.invulnBonus += 0.35; b.superDurBonus -= 1.5;
  }
  if (r('tc_exec')) {
    b.openerBonus = true;
  }
  if (r('tc_keystone')) {
    b.every4thCrit = true; b.speedMult -= 0.12;
    if (isFavAc) { b.allDmgMult += 0.20; b.superChargeMult += 0.20; }
  }

  // --- VETERAN (VIPER) ---
  if (r('vt_bulkhead')) {
    const n = r('vt_bulkhead');
    b.hullBonus += 35 * n; b.armorMitigation += 0.08 * n; b.speedMult -= 0.06 * n;
  }
  if (r('vt_mud')) {
    const n = r('vt_mud');
    b.groundDmgMult += 0.22 * n; b.splashRMult += 0.20 * n; b.airDmgMult -= 0.08 * n;
  }
  if (r('vt_patch')) {
    const n = r('vt_patch');
    b.hullRegenPerSec += 1.6 * n; b.hullOnKill += 2.5 * n; b.lootMult -= 0.12 * n;
  }
  if (r('vt_flak')) {
    const n = r('vt_flak');
    b.retaliateRank = n; b.speedMult -= 0.05 * n;
  }
  if (r('vt_tanker')) {
    b.maxFuelBonus += 50; b.fuelBurnMult -= 0.22; b.abBurnMult = 1.35;
  }
  if (r('vt_jugger')) {
    b.armorMitigation += 0.20; b.smallHitStreakImmune = true; b.speedMult -= 0.12;
  }
  if (r('vt_keystone')) {
    b.cheatDeath = true; b.speedMult -= 0.10; b.abChargeMult -= 0.15;
    if (isFavAc) { b.hullBonus += 40; b.groundDmgMult += 0.25; }
  }

  // --- SALVAGE ACE (HOLLYWOOD) ---
  if (r('sv_magnet')) {
    const n = r('sv_magnet');
    b.magnetMult += 0.35 * n; b.lootMult += 0.25 * n; b.hullBonus -= 10 * n;
  }
  if (r('sv_fast')) {
    const n = r('sv_fast');
    b.xpGainMult += 0.28 * n; b.allDmgMult -= 0.06 * n;
  }
  if (r('sv_cargo')) {
    const n = r('sv_cargo');
    b.dropRateMult += 0.35 * n; b.armorMitigation -= 0.10 * n;
  }
  if (r('sv_payroll')) {
    b.vaultDmgRank = r('sv_payroll');
  }
  if (r('sv_jackpot')) {
    b.bossJackpot = true; b.hullBonus -= 15;
  }
  if (r('sv_overchg')) {
    b.lvlUpOvercharge = true; b.fuelBurnMult += 0.15;
  }
  if (r('sv_keystone')) {
    b.creditSnowball = true; b.hullBonus -= 20;
    if (isFavAc) { b.lootMult += 0.35; b.startLevelBonus = 1; }
  }

  // Safe clamps so drawbacks feel punchy without breaking controls
  b.speedMult = Math.max(0.72, b.speedMult);
  b.abChargeMult = Math.max(0.50, b.abChargeMult);
  b.fuelBurnMult = Math.max(0.45, b.fuelBurnMult);
  b.gunDmgMult = Math.max(0.65, b.gunDmgMult);
  b.missileDmgMult = Math.max(0.65, b.missileDmgMult);
  b.airDmgMult = Math.max(0.70, b.airDmgMult);
  b.groundDmgMult = Math.max(0.70, b.groundDmgMult);
  b.allDmgMult = Math.max(0.75, b.allDmgMult);
  b.rofMult = Math.max(0.72, b.rofMult);
  b.lootMult = Math.max(0.60, b.lootMult);
  b.evasionChance = Math.min(0.42, Math.max(0, b.evasionChance));
  b.critChance = Math.min(0.75, Math.max(0, b.critChance));

  // --- EW JAMMER (SPARKS) ---
  if (r('ew_band'))     { const n = r('ew_band'); b.allDmgMult += 0.16 * n; b.superChargeMult += 0.14 * n; b.speedMult -= 0.06 * n; }
  if (r('ew_chaff'))    { const n = r('ew_chaff'); b.evasionChance += 0.10 * n; b.splashRMult += 0.20 * n; b.hullBonus -= 10 * n; }
  if (r('ew_pulse'))    { const n = r('ew_pulse'); b.rofMult += 0.20 * n; b.abChargeMult += 0.15 * n; b.fuelBurnMult += 0.08 * n; }
  if (r('ew_shield'))   { const n = r('ew_shield'); b.hullBonus += 20 * n; b.hullOnKill += 1.0 * n; b.gunDmgMult -= 0.06 * n; }
  if (r('ew_jam'))      { b.missileDmgMult += 0.28; b.superDurBonus += 2.2; b.speedMult -= 0.12; }
  if (r('ew_surge'))    { b.streakPerKill = Math.max(b.streakPerKill, 2); b.startSuperCharge = Math.max(b.startSuperCharge, 30); b.hitDrainsSuper += 0.15; }
  if (r('ew_keystone')) { b.allDmgMult += 0.30; b.superChargeMult += 0.30; b.splashRMult += 0.25; b.hullBonus -= 15; if (isFavAc) b.every5thOverdrive = true; }

  // --- DECK LSO (PADDLES) ---
  if (r('lso_fuel'))     { const n = r('lso_fuel'); b.maxFuelBonus += 25 * n; b.fuelBurnMult -= 0.14 * n; b.speedMult -= 0.04 * n; }
  if (r('lso_deck'))     { const n = r('lso_deck'); b.hullBonus += 25 * n; b.armorMitigation += 0.10 * n; b.critChance -= 0.06 * n; }
  if (r('lso_night'))    { const n = r('lso_night'); b.allDmgMult += 0.18 * n; b.lootMult += 0.18 * n; b.abChargeMult -= 0.05 * n; }
  if (r('lso_ball'))     { const n = r('lso_ball'); b.hullRegenPerSec += 1.2 * n; b.magnetMult += 0.25 * n; b.speedMult -= 0.08 * n; }
  if (r('lso_wire'))     { b.groundDmgMult += 0.35; b.splashRMult += 0.30; b.airDmgMult -= 0.08; }
  if (r('lso_sar'))      { b.cheatDeath = true; b.superChargeMult -= 0.10; }
  if (r('lso_keystone')) { b.hullBonus += 40; b.allDmgMult += 0.25; b.lootMult += 0.30; b.speedMult -= 0.06; if (isFavAc) { b.hullOnKill += 2.0; b.bossDmgMult += 0.35; } }

  // --- TEST PILOT (GHOST) ---
  if (r('tp_mach'))     { const n = r('tp_mach'); b.speedMult += 0.14 * n; b.abChargeMult += 0.20 * n; b.hullBonus -= 10 * n; }
  if (r('tp_crit'))     { const n = r('tp_crit'); b.critChance += 0.14 * n; b.airDmgMult += 0.18 * n; b.fuelBurnMult += 0.08 * n; }
  if (r('tp_evade'))    { const n = r('tp_evade'); b.evasionChance += 0.12 * n; b.invulnBonus += 0.20 * n; b.hullBonus -= 12 * n; }
  if (r('tp_kinetic'))  { const n = r('tp_kinetic'); b.abRofBonus += 0.30 * n; b.abCritBonus += 0.25 * n; b.armorMitigation -= 0.08 * n; }
  if (r('tp_4th'))      { b.every4thCrit = true; b.hullBonus -= 15; }
  if (r('tp_super'))    { b.superDurBonus += 3.0; b.superChargeMult += 0.35; b.fuelBurnMult += 0.12; }
  if (r('tp_keystone')) { b.speedMult += 0.20; b.critDmgMult += 0.35; b.every5thOverdrive = true; b.hullBonus -= 25; if (isFavAc) b.startSuperCharge = Math.max(b.startSuperCharge, 40); }

  // --- FIRE CONTROL (SPOOKY) ---
  if (r('gs_splash'))   { const n = r('gs_splash'); b.splashRMult += 0.25 * n; b.groundDmgMult += 0.16 * n; b.speedMult -= 0.05 * n; }
  if (r('gs_armor'))    { const n = r('gs_armor'); b.hullBonus += 30 * n; b.armorMitigation += 0.10 * n; b.abChargeMult -= 0.05 * n; }
  if (r('gs_rof'))      { const n = r('gs_rof'); b.rofMult += 0.18 * n; b.allDmgMult += 0.16 * n; b.fuelBurnMult += 0.08 * n; }
  if (r('gs_repair'))   { const n = r('gs_repair'); b.hullOnKill += 1.5 * n; b.maxFuelBonus += 20 * n; b.speedMult -= 0.06 * n; }
  if (r('gs_boss'))     { b.bossDmgMult += 0.40; b.missileDmgMult += 0.30; b.speedMult -= 0.10; }
  if (r('gs_retal'))    { b.retaliateRank += 1; b.evasionChance = Math.max(0, b.evasionChance - 0.08); }
  if (r('gs_keystone')) { b.splashRMult += 0.45; b.allDmgMult += 0.30; b.hullBonus += 40; b.speedMult -= 0.08; if (isFavAc) { b.rofMult += 0.25; b.hullOnKill += 2.5; } }

  return b;
}

export function computePilotAircraftSynergy(pl, ac) {
  if (!pl || !ac) return null;
  if (pl.specialty === 'hotshot' && (ac.id === 'f14' || ac.id === 'f22' || ac.id === 'sr71')) {
    return { name: '★ REDLINE THRUST', desc: '+15% Air-to-Air Dmg & +20% Burner Recharge', airDmg: 1.15, groundDmg: 1.0, hull: 0, loot: 1.0, abCharge: 1.20, splashR: 1.0 };
  }
  if (pl.specialty === 'tactician' && (ac.id === 'f18' || ac.id === 'f35' || ac.id === 'ea6b')) {
    return { name: '★ ICE COLD STRIKE', desc: '+15% All-Target Weapon Dmg & Precision', airDmg: 1.15, groundDmg: 1.15, hull: 0, loot: 1.0, abCharge: 1.0, splashR: 1.0 };
  }
  if (pl.specialty === 'veteran' && (ac.id === 'a6' || ac.id === 'f35' || ac.id === 'sr71')) {
    return { name: '★ IRON HAND', desc: '+30 Armor Hull & +45% HE Splash Radius', airDmg: 1.0, groundDmg: 1.12, hull: 30, loot: 1.0, abCharge: 1.0, splashR: 1.45 };
  }
  if (pl.specialty === 'salvage' && (ac.id === 'f18' || ac.id === 'a6' || ac.id === 'ea6b' || ac.id === 's4')) {
    return { name: '★ GOLDEN HAUL', desc: '+25% Bonus Credits & EGO Drops', airDmg: 1.0, groundDmg: 1.0, hull: 0, loot: 1.25, abCharge: 1.0, splashR: 1.0 };
  }
  if (pl.specialty === 'ew' && (ac.id === 'ea6b' || ac.id === 'e2c' || ac.id === 'f35')) {
    return { name: '★ SPECTRUM DOMINANCE', desc: '+18% All Weapon Dmg & +25% Burner/Super Charge', airDmg: 1.18, groundDmg: 1.18, hull: 15, loot: 1.0, abCharge: 1.25, splashR: 1.15 };
  }
  if (pl.specialty === 'lso' && (ac.id === 's3b' || ac.id === 'a6' || ac.id === 'f18')) {
    return { name: '★ OK 3-WIRE', desc: '+25 Hull, +20% Loot & 2× Call-the-Ball Trap Bonus', airDmg: 1.06, groundDmg: 1.14, hull: 25, loot: 1.20, abCharge: 1.0, splashR: 1.15 };
  }
  if (pl.specialty === 'testpilot' && (ac.id === 'sr71' || ac.id === 'x29' || ac.id === 'f22' || ac.id === 's4')) {
    return { name: '★ BLACK PROJECTS MACH', desc: '+20% Air-to-Air Dmg & +25% Burner Recharge', airDmg: 1.20, groundDmg: 1.08, hull: 0, loot: 1.0, abCharge: 1.25, splashR: 1.0 };
  }
  if (pl.specialty === 'gunship' && (ac.id === 'ac130' || ac.id === 'f18' || ac.id === 'a6')) {
    return { name: '★ DANGER CLOSE', desc: '+35 Armor Hull & +55% Explosive Splash Radius', airDmg: 1.10, groundDmg: 1.22, hull: 35, loot: 1.0, abCharge: 1.0, splashR: 1.55 };
  }
  return null;
}
