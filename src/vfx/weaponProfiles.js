/**
 * Signature PixiJS WebGL weapon visual profiles for Coronado Cowboys.
 * Maps every aircraft, weapon tree upgrade, missile class, and super mode
 * to a distinct GPU visual style matching its name and tactical role.
 */

export function hexToInt(hex, fallback = 0xfde047) {
  if (typeof hex === 'number' && Number.isFinite(hex)) return hex;
  if (typeof hex !== 'string') return fallback;
  const clean = hex.trim().replace('#', '');
  if (clean.length === 3) {
    const r = clean[0] + clean[0];
    const g = clean[1] + clean[1];
    const b = clean[2] + clean[2];
    const n = parseInt(r + g + b, 16);
    return Number.isFinite(n) ? n : fallback;
  }
  if (clean.length === 6) {
    const n = parseInt(clean, 16);
    return Number.isFinite(n) ? n : fallback;
  }
  return fallback;
}

export const GUN_VFX_PROFILES = {
  vulcan_rotary: {
    id: 'vulcan_rotary',
    label: 'M61A1 Rotary Cannon',
    style: 'rotary',
    coreColor: 0xfffbeb,
    midColor: 0xfde047,
    glowColor: 0xf97316,
    sparkColor: 0xfbbf24,
    muzzleScale: 1.0,
    widthScale: 1.05,
    bloomAlpha: 0.58
  },
  vulcan_overclock: {
    id: 'vulcan_overclock',
    label: 'Bleed-Air Plasma Overclock',
    style: 'overclock',
    coreColor: 0xffffff,
    midColor: 0x7dd3fc,
    glowColor: 0xf59e0b,
    sparkColor: 0xfef08a,
    muzzleScale: 1.55,
    widthScale: 1.45,
    bloomAlpha: 0.82
  },
  tcs_optical_crit: {
    id: 'tcs_optical_crit',
    label: 'AN/AXX-1 TCS Optical Lock',
    style: 'optical_crit',
    coreColor: 0xffffff,
    midColor: 0xfef08a,
    glowColor: 0xf59e0b,
    sparkColor: 0xfde047,
    muzzleScale: 1.85,
    widthScale: 1.65,
    bloomAlpha: 0.92
  },
  saphei_flak: {
    id: 'saphei_flak',
    label: 'SAPHEI / Incendiary Flak',
    style: 'incendiary',
    coreColor: 0xfff7ed,
    midColor: 0xfb923c,
    glowColor: 0xea580c,
    sparkColor: 0xfde047,
    muzzleScale: 1.35,
    widthScale: 1.35,
    bloomAlpha: 0.78
  },
  chain_lightning: {
    id: 'chain_lightning',
    label: 'EMP / Arc-Lightning Conduit',
    style: 'lightning',
    coreColor: 0xffffff,
    midColor: 0x67e8f9,
    glowColor: 0x8b5cf6,
    sparkColor: 0x38bdf8,
    muzzleScale: 1.25,
    widthScale: 1.15,
    bloomAlpha: 0.88
  },
  emp_tesla: {
    id: 'emp_tesla',
    label: 'ALQ-99 EMP Tesla Arc',
    style: 'lightning',
    coreColor: 0xf5f3ff,
    midColor: 0xc084fc,
    glowColor: 0x6366f1,
    sparkColor: 0x38bdf8,
    muzzleScale: 1.45,
    widthScale: 1.35,
    bloomAlpha: 0.92
  },
  flir_laser: {
    id: 'flir_laser',
    label: 'NITE Hawk FLIR / EOTS Designator',
    style: 'flir',
    coreColor: 0xecfdf5,
    midColor: 0x4ade80,
    glowColor: 0x10b981,
    sparkColor: 0x86efac,
    muzzleScale: 1.3,
    widthScale: 1.15,
    bloomAlpha: 0.85
  },
  sr71_rail: {
    id: 'sr71_rail',
    label: 'Mach-3 Hypersonic Rail',
    style: 'railgun',
    coreColor: 0xffffff,
    midColor: 0x7dd3fc,
    glowColor: 0x0ea5e9,
    sparkColor: 0xe0f2fe,
    muzzleScale: 1.65,
    widthScale: 1.3,
    bloomAlpha: 0.92
  },
  grav_beam: {
    id: 'grav_beam',
    label: 'Element-115 Gravity-A Beam',
    style: 'helix',
    coreColor: 0xecfdf5,
    midColor: 0x34d399,
    glowColor: 0xa855f7,
    sparkColor: 0x6ee7b7,
    muzzleScale: 1.6,
    widthScale: 1.4,
    bloomAlpha: 0.92
  },
  howitzer_broadside: {
    id: 'howitzer_broadside',
    label: '105mm M102 Howitzer Broadside',
    style: 'howitzer',
    coreColor: 0xfffbeb,
    midColor: 0xfbbf24,
    glowColor: 0xdc2626,
    sparkColor: 0xfde047,
    muzzleScale: 2.1,
    widthScale: 1.85,
    bloomAlpha: 0.94
  },
  x29_snap: {
    id: 'x29_snap',
    label: 'Canard Unstable-Mach Snap-Gun',
    style: 'snap_mach',
    coreColor: 0xfff1f2,
    midColor: 0xfb7185,
    glowColor: 0xe11d48,
    sparkColor: 0xfda4af,
    muzzleScale: 1.35,
    widthScale: 1.25,
    bloomAlpha: 0.84
  },
  awacs_link: {
    id: 'awacs_link',
    label: 'Link-11 CAP Data-Link',
    style: 'datalink',
    coreColor: 0xecfeff,
    midColor: 0x22d3ee,
    glowColor: 0x0284c7,
    sparkColor: 0x67e8f9,
    muzzleScale: 1.15,
    widthScale: 1.05,
    bloomAlpha: 0.78
  },
  orbital_strike: {
    id: 'orbital_strike',
    label: 'OXCART Orbital Recon Strike',
    style: 'orbital',
    coreColor: 0xffffff,
    midColor: 0xbae6fd,
    glowColor: 0x38bdf8,
    sparkColor: 0x7dd3fc,
    muzzleScale: 2.4,
    widthScale: 2.4,
    bloomAlpha: 0.96
  },
  singularity_spoke: {
    id: 'singularity_spoke',
    label: 'Element-115 Tachyon Singularity',
    style: 'helix',
    coreColor: 0xffffff,
    midColor: 0x34d399,
    glowColor: 0xc084fc,
    sparkColor: 0x6ee7b7,
    muzzleScale: 1.7,
    widthScale: 1.5,
    bloomAlpha: 0.92
  },
  vtol_blossom: {
    id: 'vtol_blossom',
    label: 'F-35B VTOL Death Blossom',
    style: 'blossom',
    coreColor: 0xffffff,
    midColor: 0x22d3ee,
    glowColor: 0xe879f9,
    sparkColor: 0x67e8f9,
    muzzleScale: 1.5,
    widthScale: 1.4,
    bloomAlpha: 0.9
  },
  wingman_tracer: {
    id: 'wingman_tracer',
    label: 'VF-1 Wingman Escort Fire',
    style: 'rotary',
    coreColor: 0xf0f9ff,
    midColor: 0x7dd3fc,
    glowColor: 0x0284c7,
    sparkColor: 0xbae6fd,
    muzzleScale: 0.85,
    widthScale: 0.9,
    bloomAlpha: 0.62
  }
};

export const MISSILE_VFX_PROFILES = {
  sidewinder: {
    id: 'sidewinder',
    label: 'AIM-9 Sidewinder (Fox 2)',
    trailStyle: 'corkscrew',
    coreColor: 0xfffbeb,
    trailColor: 0xfb923c,
    smokeColor: 0x94a3b8,
    glowColor: 0xf97316,
    lockColor: 0xfb7185,
    ribbonWidth: 4.5,
    flareScale: 1.0,
    machCone: false,
    corkscrewAmp: 4.2,
    corkscrewFreq: 18
  },
  sparrow: {
    id: 'sparrow',
    label: 'AIM-7 Sparrow / AMRAAM (Fox 1/3)',
    trailStyle: 'mach_radar',
    coreColor: 0xf0f9ff,
    trailColor: 0x38bdf8,
    smokeColor: 0x64748b,
    glowColor: 0x0ea5e9,
    lockColor: 0x38bdf8,
    ribbonWidth: 5.2,
    flareScale: 1.2,
    machCone: true,
    corkscrewAmp: 0,
    corkscrewFreq: 0
  },
  phoenix: {
    id: 'phoenix',
    label: 'AIM-54C Phoenix / Harpoon BVR',
    trailStyle: 'phoenix_vortex',
    coreColor: 0xffffff,
    trailColor: 0xfacc15,
    smokeColor: 0x78716c,
    glowColor: 0xf59e0b,
    lockColor: 0xfde047,
    ribbonWidth: 7.4,
    flareScale: 1.65,
    machCone: true,
    corkscrewAmp: 1.8,
    corkscrewFreq: 12
  },
  superPhoenix: {
    id: 'superPhoenix',
    label: 'Apex / Alpha Strike Barrage',
    trailStyle: 'solar_comet',
    coreColor: 0xffffff,
    trailColor: 0xfde047,
    smokeColor: 0xfb923c,
    glowColor: 0xf43f5e,
    lockColor: 0xfef08a,
    ribbonWidth: 8.6,
    flareScale: 1.95,
    machCone: true,
    corkscrewAmp: 2.2,
    corkscrewFreq: 15
  },
  foo_orb: {
    id: 'foo_orb',
    label: 'Foo-Fighter Element-115 Orb',
    trailStyle: 'cosmic_orb',
    coreColor: 0xecfdf5,
    trailColor: 0x34d399,
    smokeColor: 0x6d28d9,
    glowColor: 0xa855f7,
    lockColor: 0x34d399,
    ribbonWidth: 6.4,
    flareScale: 1.75,
    machCone: false,
    corkscrewAmp: 5.5,
    corkscrewFreq: 14
  },
  tachyon_lance: {
    id: 'tachyon_lance',
    label: 'Tachyon Phase-Lance',
    trailStyle: 'phase_spear',
    coreColor: 0xffffff,
    trailColor: 0xe879f9,
    smokeColor: 0x0ea5e9,
    glowColor: 0x22d3ee,
    lockColor: 0xe879f9,
    ribbonWidth: 5.8,
    flareScale: 1.5,
    machCone: true,
    corkscrewAmp: 0,
    corkscrewFreq: 0
  },
  zuni_rocket: {
    id: 'zuni_rocket',
    label: 'Zuni 5-Inch Rocket Salvo',
    trailStyle: 'corkscrew',
    coreColor: 0xfff7ed,
    trailColor: 0xf97316,
    smokeColor: 0x57534e,
    glowColor: 0xdc2626,
    lockColor: 0xfb923c,
    ribbonWidth: 5.5,
    flareScale: 1.25,
    machCone: false,
    corkscrewAmp: 2.8,
    corkscrewFreq: 14
  }
};

/**
 * Resolves the gun VFX profile for a fired tracer based on explicit weaponStyle,
 * active aircraft ID, and combat flags (crit, overclock, saphei, chain, etc.).
 */
export function resolveGunProfile(tr, aircraftId = 'f14') {
  if (tr.vfxStyle && GUN_VFX_PROFILES[tr.vfxStyle]) {
    return GUN_VFX_PROFILES[tr.vfxStyle];
  }
  const col = (tr.color || '').toLowerCase();
  if (col === '#4ade80') return GUN_VFX_PROFILES.flir_laser;
  if (col === '#a78bfa') return GUN_VFX_PROFILES.emp_tesla;
  if (col === '#e0f2fe') return GUN_VFX_PROFILES.orbital_strike;
  if (col === '#fb7185') return GUN_VFX_PROFILES.x29_snap;
  if (col === '#c084fc') return GUN_VFX_PROFILES.singularity_spoke;
  if (col === '#e879f9') return GUN_VFX_PROFILES.vtol_blossom;

  switch (aircraftId) {
    case 'ea6b': return GUN_VFX_PROFILES.emp_tesla;
    case 'sr71': return GUN_VFX_PROFILES.sr71_rail;
    case 's4':   return GUN_VFX_PROFILES.grav_beam;
    case 'ac130': return GUN_VFX_PROFILES.howitzer_broadside;
    case 'x29':  return GUN_VFX_PROFILES.x29_snap;
    case 'e2c':  return GUN_VFX_PROFILES.awacs_link;
    case 'a6':   return GUN_VFX_PROFILES.saphei_flak;
    default:     return GUN_VFX_PROFILES.vulcan_rotary;
  }
}

/**
 * Resolves the missile VFX profile based on bullet properties and active aircraft.
 */
export function resolveMissileProfile(b, aircraftId = 'f14') {
  if (b.vfxStyle && MISSILE_VFX_PROFILES[b.vfxStyle]) {
    return MISSILE_VFX_PROFILES[b.vfxStyle];
  }
  if (aircraftId === 's4') {
    if (b.kind === 'sparrow') return MISSILE_VFX_PROFILES.tachyon_lance;
    return MISSILE_VFX_PROFILES.foo_orb;
  }
  if (aircraftId === 'f22' && (b.kind === 'superPhoenix' || b.trailColor === '#e879f9')) {
    return MISSILE_VFX_PROFILES.tachyon_lance;
  }
  if (aircraftId === 'a6' && b.kind === 'sidewinder') {
    return MISSILE_VFX_PROFILES.zuni_rocket;
  }
  if (b.kind === 'superPhoenix') return MISSILE_VFX_PROFILES.superPhoenix;
  if (b.kind === 'phoenix') return MISSILE_VFX_PROFILES.phoenix;
  if (b.kind === 'sparrow') return MISSILE_VFX_PROFILES.sparrow;
  return MISSILE_VFX_PROFILES.sidewinder;
}
