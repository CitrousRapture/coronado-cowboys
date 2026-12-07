// Coronado Cowboys — Boss Catalogs & Classified Boss Relics (Levels 1-6)

export const BOSS_RELICS = {
  bear_transponder: {
    id: 'bear_transponder', short: 'BEAR-H CIPHER', name: 'BEAR-H BLACK-BOX TRANSPONDER',
    color: '#fbbf24', glow: '#f43f5e', bonusCr: 150, bonusParts: 2,
    desc: 'Choose 1 of 3 Black-Box Signal Weaponizations!',
    options: [
      { key: 'chain_arc', short: 'TESLA ARC', name: 'TESLA ARC DATALINK', tag: 'CHAIN LIGHTNING', color: '#38bdf8',
        desc: 'Every 4th weapon hit unleashes jagged Chain Lightning jumping to 3 nearby hostiles for 65% dmg + stagger.' },
      { key: 'ricochet_rounds', short: 'RICOCHET', name: 'DU RICOCHET ROUNDS', tag: 'BALLISTIC', color: '#fbbf24',
        desc: 'Cannon hits ricochet into a second hostile within 240px for 75% dmg, plus +15% Crit Chance.' },
      { key: 'decoy_ghost', short: 'PHANTOM DECOY', name: 'IFF PHANTOM DECOY', tag: 'TACTICAL', color: '#c084fc',
        desc: 'Every 9s deploys a Holographic Tomcat Decoy that taunts enemy fire and detonates in an EMP blast (180 dmg).' }
    ]
  },
  foxbat_scramjet: {
    id: 'foxbat_scramjet', short: 'MACH-3 SCRAMJET', name: 'FOXBAT MACH-3 SCRAMJET INJECTOR',
    color: '#38bdf8', glow: '#a855f7', bonusCr: 220, bonusParts: 2,
    desc: 'Choose 1 of 3 Mach-3 Propulsion Overdrives!',
    options: [
      { key: 'mach_boom', short: 'SONIC BOOM', name: 'SONIC BOOM SHOCKWAVE', tag: 'SHOCKWAVE', color: '#38bdf8',
        desc: 'Igniting Afterburner or climbing to Angels 20 blasts a 260px Mach Cone (90 dmg + vaporizes enemy bullets).' },
      { key: 'napalm_wake', short: 'PLASMA WAKE', name: 'AFTERBURNER PLASMA WAKE', tag: 'FIRE TRAIL', color: '#fb923c',
        desc: 'Afterburner leaves blazing JP-5 Plasma Fire-Pools behind your jet that scorch hostiles for 55 DPS (+15% Speed).' },
      { key: 'blink_dash', short: 'PHASE BLINK', name: 'SCRAMJET PHASE BLINK', tag: 'HYPER-DASH', color: '#e879f9',
        desc: 'Altitude Swap (E) or Afterburner grants a 1.1s Mach-3 Phase Dash (+55% speed, invulnerable, 140 ram dmg).' }
    ]
  },
  buran_heatshield: {
    id: 'buran_heatshield', short: 'BURAN SHIELD', name: 'BURAN-X ORBITAL HEAT-SHIELD',
    color: '#34d399', glow: '#38bdf8', bonusCr: 320, bonusParts: 3,
    desc: 'Choose 1 of 3 Re-Entry Thermal Defenses!',
    options: [
      { key: 'thorn_nova', short: 'THERMAL NOVA', name: 'ABLATIVE THERMAL NOVA', tag: 'COUNTER-BLAST', color: '#f43f5e',
        desc: '+35 Max Hull & repair. Taking damage erupts a 280px Re-Entry Fire Ring (220 dmg + clears enemy bullets).' },
      { key: 'orbit_tiles', short: 'ORBIT TILES', name: 'ORBITING HEAT-SHIELD TILES', tag: 'ORBITAL', color: '#34d399',
        desc: '4 Ceramic Heat-Shield Plates orbit your jet, physically blocking enemy bullets and slicing hostiles for 65 dmg.' },
      { key: 'phoenix_aegis', short: 'SECOND WIND', name: 'RE-ENTRY SECOND WIND', tag: 'REVIVE AEGIS', color: '#fbbf24',
        desc: 'Fatal-hit Re-Entry Shield (45s CD): instead of ditching, restores 55% Hull, clears screen bullets & grants 3s invuln.' }
    ]
  },
  kosmos_reactor: {
    id: 'kosmos_reactor', short: 'KOSMOS CORE', name: 'KOSMOS-86 ORBITAL REACTOR CORE',
    color: '#f43f5e', glow: '#fde047', bonusCr: 500, bonusParts: 4,
    desc: 'Choose 1 of 3 Orbital Nuclear Protocols!',
    options: [
      { key: 'orbital_laser', short: 'RAILBEAM', name: 'KOSMOS ORBITAL RAILBEAM', tag: 'SUPERWEAPON', color: '#fde047',
        desc: 'Every 6.5s locks onto the toughest hostile on screen and fires a satellite Orbital Laser Strike for 320 AoE dmg.' },
      { key: 'overcharge_super', short: 'MELTDOWN', name: 'REACTOR MELTDOWN OVERDRIVE', tag: 'SUPER AURA', color: '#f43f5e',
        desc: '+65% Super Meter Charge. During Super State, Radiation Pulses blast all enemies within 320px for 75 dmg every 0.8s.' },
      { key: 'twin_core', short: 'FISSION SALVO', name: 'DUAL-FISSION VOLLEY', tag: 'REAR GUARD', color: '#38bdf8',
        desc: '+22% All Dmg. Every 3rd weapon burst fires a mirrored Rear/Flank Fission Salvo auto-targeting threats on your six.' }
    ]
  },
  krivak_sonar: {
    id: 'krivak_sonar', short: 'KRIVAK SONAR', name: 'KRIVAK-II ACTIVE SONAR ARRAY',
    color: '#38bdf8', glow: '#fbbf24', bonusCr: 180, bonusParts: 2,
    desc: 'Choose 1 of 3 Acoustic Warfare Modes!',
    options: [
      { key: 'sonar_ping', short: 'SONAR STUN', name: 'ACTIVE SONAR STUN PING', tag: 'CROWD CONTROL', color: '#38bdf8',
        desc: 'Every 5.5s emits a 380px Sonar Ring slowing hit hostiles by 50% for 3s and marking them for +35% bonus damage.' },
      { key: 'torpedo_drone', short: 'ASW DRONE', name: 'AUTONOMOUS ASW DRONE', tag: 'HUNTER DRONE', color: '#34d399',
        desc: 'Launches an Autonomous Sonar Hunter Drone that patrols around you firing homing micro-torpedoes every 1.4s.' },
      { key: 'salvage_vortex', short: 'SCRAP VORTEX', name: 'MAGNETIC SALVAGE VORTEX', tag: 'LOOT WEAPON', color: '#fbbf24',
        desc: '+110% Loot/XP Magnet Pull. Every XP or Credit pickup launches a homing Scrap Shard at the nearest hostile (45 dmg).' }
    ]
  },
  moskva_bazalt: {
    id: 'moskva_bazalt', short: 'BAZALT WARHEADS', name: 'MOSKVA P-500 BAZALT WARHEADS',
    color: '#fb923c', glow: '#ef4444', bonusCr: 260, bonusParts: 3,
    desc: 'Choose 1 of 3 Heavy Warhead Payloads!',
    options: [
      { key: 'cluster_mirv', short: 'MIRV CLUSTER', name: 'BAZALT MIRV CLUSTER BOMBS', tag: 'CHAIN BOOM', color: '#fb923c',
        desc: 'Every enemy kill erupts into 3 mini-cluster warheads that scatter outward and detonate for 70 AoE dmg each.' },
      { key: 'thermobaric', short: 'THERMOBARIC', name: 'THERMOBARIC VACUUM BLAST', tag: 'IMPLOSION', color: '#ef4444',
        desc: '+85% Splash Radius & +40% Surface Dmg. Explosions violently pull nearby hostiles inward for devastating follow-ups.' },
      { key: 'corrosive_burn', short: 'PHOSPHOR BURN', name: 'WHITE-PHOSPHORUS BURN', tag: 'CONTAGION DOT', color: '#fde047',
        desc: 'All hits ignite hostiles with White-Phosphorus Burn (32 DPS for 4s) that spreads to nearby enemies on death.' }
    ]
  },
  kirov_aegis: {
    id: 'kirov_aegis', short: 'KIROV COIL', name: 'KIROV NUCLEAR REACTOR COIL',
    color: '#4ade80', glow: '#facc15', bonusCr: 380, bonusParts: 4,
    desc: 'Choose 1 of 3 Cruiser Reactor Subsystems!',
    options: [
      { key: 'ciws_turret', short: 'AUTO-CIWS', name: 'AUTO-CIWS POINT DEFENSE', tag: 'POINT DEFENSE', color: '#4ade80',
        desc: 'Fires rapid Phalanx CIWS laser bursts every 0.45s, shooting down incoming enemy bullets and shredding close bandits.' },
      { key: 'nuke_wake', short: 'CHERENKOV', name: 'CHERENKOV RADIATION AURA', tag: 'DAMAGE AURA', color: '#38bdf8',
        desc: 'Surrounds your jet with a 175px Cherenkov Blue-Glow Field dealing 48 DPS to all hostiles inside + 3.5 HP/s regen.' },
      { key: 'vampiric_siphon', short: 'SIPHON LEECH', name: 'REACTOR SIPHON LEECH', tag: 'SUSTAIN', color: '#f43f5e',
        desc: '+4.5s Super Duration. Every 5th kill siphons +6 Hull HP and +12% Afterburner Fuel directly into your jet.' }
    ]
  },
  red_october_drive: {
    id: 'red_october_drive', short: 'CATERPILLAR DRIVE', name: 'RED OCTOBER CATERPILLAR DRIVE',
    color: '#f43f5e', glow: '#38bdf8', bonusCr: 600, bonusParts: 5,
    desc: 'Choose 1 of 3 Silent-Running Doctrines!',
    options: [
      { key: 'silent_ambush', short: 'AMBUSH CLOAK', name: 'SILENT RUNNING AMBUSH', tag: 'STEALTH CRIT', color: '#c084fc',
        desc: 'Staying undamaged for 4s cloaks your jet: your next attack deals 2.6× Critical Ambush Dmg in a 220px shockwave.' },
      { key: 'bullet_time', short: 'BULLET TIME', name: 'HYDRODYNAMIC TIME-DILATION', tag: 'SLOW-MO', color: '#38bdf8',
        desc: 'Near-miss enemy bullets (<75px) trigger 1.6s Bullet-Time: enemies & fire slow to 35% speed while you stay full speed (7s CD).' },
      { key: 'caterpillar_bounty', short: 'GOLD BARRAGE', name: 'RED OCTOBER BLACK-BUDGET', tag: 'CREDIT SALVO', color: '#fbbf24',
        desc: '+45% Credits & +25% All Dmg. Every 150 Credits collected unleashes a Golden Barrage of 6 homing missiles!' }
    ]
  },
  // --- LEVELS 2-5 COLD WAR & BLACK-PROJECT RELICS ---
  backfire_burner: {
    id: 'backfire_burner', short: 'BACKFIRE CORE', name: 'TU-22M3 BACKFIRE AFTERBURNER CORE',
    color: '#fb923c', glow: '#fde047', bonusCr: 280, bonusParts: 3,
    desc: 'Choose 1 of 3 Swing-Wing Combat Injections!',
    options: [
      { key: 'swing_wing_fury', short: 'SWEEP FURY', name: 'VARIABLE-SWEEP OVERCLOCK', tag: 'SPEED = ROF', color: '#fb923c',
        desc: '+20% Speed. The faster you fly, the faster you shoot — up to +55% Fire Rate at Angels 20 or during Afterburner!' },
      { key: 'missile_barrage', short: 'KH-22 SALVO', name: 'KH-22 SALVO OVERLOAD', tag: 'AB VOLLEY', color: '#ef4444',
        desc: '+35% Burner Recharge. Igniting Afterburner automatically launches a 4-Missile Stand-Off Volley at hostiles (4s CD).' },
      { key: 'flame_orbit', short: 'JET CYCLONES', name: 'TWIN JET-WASH CYCLONES', tag: 'ORBITAL FIRE', color: '#fde047',
        desc: 'Spawns 2 blazing counter-rotating Exhaust Cyclones around your wings that scorch bandits (75 dmg) and deflect flak.' }
    ]
  },
  tunguska_radar: {
    id: 'tunguska_radar', short: 'TUNGUSKA LINK', name: '2S6 TUNGUSKA RADAR FIRE-CONTROL',
    color: '#34d399', glow: '#fbbf24', bonusCr: 300, bonusParts: 3,
    desc: 'Choose 1 of 3 Radar Fire-Control Protocols!',
    options: [
      { key: 'lock_execute', short: 'RADAR EXEC', name: 'RADAR EXECUTION LOCK', tag: 'EXECUTE', color: '#f43f5e',
        desc: 'Non-boss hostiles below 22% HP are instantly EXECUTED by a red radar beam; bosses take +40% dmg below 40% HP.' },
      { key: 'flak_curtain', short: 'FLAK WALL', name: '30MM PROXIMITY FLAK WALL', tag: 'AOE BARRAGE', color: '#fbbf24',
        desc: 'Every 2.2s fires a wide 5-burst 30mm Proximity Flak Curtain ahead of your nose that shreds swarms on both planes.' },
      { key: 'crit_cascade', short: 'CRIT LASER', name: 'FIRE-CONTROL CRIT CASCADE', tag: 'CRIT CHAIN', color: '#34d399',
        desc: '+22% Crit Chance. Every Critical Hit fires an automatic Laser Designator Bolt at another hostile for 80 dmg.' }
    ]
  },
  ekranoplan_fin: {
    id: 'ekranoplan_fin', short: 'LUN WING-FIN', name: 'EKRANOPLAN GROUND-EFFECT STABILIZER',
    color: '#38bdf8', glow: '#34d399', bonusCr: 360, bonusParts: 4,
    desc: 'Choose 1 of 3 Ground-Effect Sea-Monster Mods!',
    options: [
      { key: 'tidal_wave', short: 'TIDAL WAVE', name: 'CASPIAN TIDAL SHOCKWAVE', tag: 'HARD DECK', color: '#38bdf8',
        desc: 'Dropping to the Hard Deck blasts a 320px Hydro-Shockwave crushing surface targets for 180 dmg (+25% Armor).' },
      { key: 'ramming_prow', short: 'RAM PROW', name: 'TITANIUM RAMMING PROW', tag: 'BRAWLER', color: '#34d399',
        desc: '+65 Max Hull & repair. Plow straight through non-boss enemies for 240 ramming damage while taking zero collision dmg!' },
      { key: 'wing_cushions', short: 'HOVER SHIELD', name: 'GROUND-EFFECT HOVER SHIELD', tag: 'BARRIER', color: '#22d3ee',
        desc: 'Generates a recharging 60-HP Energy Barrier every 10s that absorbs hits completely before your hull takes damage.' }
    ]
  },
  stealth_coating: {
    id: 'stealth_coating', short: 'BLACK-OPS SKIN', name: 'CHINA LAKE STEALTH RAM COATING',
    color: '#c084fc', glow: '#38bdf8', bonusCr: 440, bonusParts: 4,
    desc: 'Choose 1 of 3 Skunk-Works Stealth Systems!',
    options: [
      { key: 'phase_dodge', short: 'COUNTER-CLOAK', name: 'RADAR-ABSORBENT COUNTER-CLOAK', tag: 'EVADE SALVO', color: '#c084fc',
        desc: '+24% Evasion. Every time you evade a hit, you automatically fire 3 Homing Stealth Darts and gain a 1.5s speed surge.' },
      { key: 'emp_flare', short: 'EMP CHAFF', name: 'BLACK-OPS EMP CHAFF', tag: 'JAMMER CLOUD', color: '#38bdf8',
        desc: 'Every 6s drops an EMP Chaff Cloud behind your jet that vaporizes enemy bullets inside and jams nearby enemies for 2.5s.' },
      { key: 'sniper_pierce', short: 'RAIL-PIERCE', name: 'RAIL-PIERCE STEALTH ROUNDS', tag: 'PIERCING', color: '#e879f9',
        desc: '+40% Stand-Off Missile Dmg & all player projectiles gain +2 Piercing, punching straight through lines of hostiles.' }
    ]
  },
  // --- LEVEL 6 AREA 51 EXTRATERRESTRIAL RELICS ---
  e115_gravity_core: {
    id: 'e115_gravity_core', short: 'ELEMENT-115 CORE', name: 'ELEMENT-115 GRAVITY AMPLIFIER',
    color: '#34d399', glow: '#e879f9', bonusCr: 520, bonusParts: 5,
    desc: 'Choose 1 of 3 Element-115 Gravity Manipulations!',
    options: [
      { key: 'gravity_well', short: 'GRAVITY WELL', name: 'ELEMENT-115 GRAVITY WELL', tag: 'SINGULARITY', color: '#34d399',
        desc: 'Every 7s spawns a swirling Gravity Singularity at the densest enemy cluster, sucking enemies in and crushing them (70 DPS).' },
      { key: 'repulsor_pulse', short: 'REPULSOR', name: 'ANTI-GRAVITY REPULSOR', tag: 'REFLECT', color: '#e879f9',
        desc: 'Every 4.5s fires a Gravity Repulsor Wave that reflects nearby enemy bullets back at hostiles as emerald plasma bolts!' },
      { key: 'zero_g_drift', short: 'ZERO-G DRIVE', name: 'ZERO-G INERTIAL HYPERDRIVE', tag: 'HYPER-FLOW', color: '#22d3ee',
        desc: '+35% Airspeed, -50% Fuel Burn, and Altitude Swaps (E) have zero cooldown and repair +5 Hull on every snap!' }
    ]
  },
  zeta_tachyon: {
    id: 'zeta_tachyon', short: 'TACHYON COIL', name: 'ZETA RETICULI TACHYON CAPACITOR',
    color: '#e879f9', glow: '#34d399', bonusCr: 580, bonusParts: 5,
    desc: 'Choose 1 of 3 Tachyon Chrono-Weapons!',
    options: [
      { key: 'tachyon_echo', short: 'TIME ECHO', name: 'TACHYON TIME-ECHO CLONE', tag: 'AFTERIMAGE', color: '#e879f9',
        desc: 'Spawns a translucent Cyan Time-Echo Afterimage trailing 0.6s behind your jet that mimics your gunfire for +60% firepower!' },
      { key: 'cooldown_warp', short: 'CHRONO WARP', name: 'CHRONO COOLDOWN WARP', tag: 'OVERCLOCK', color: '#34d399',
        desc: '+45% Fire Rate & +65% Super Charge. Every Multi-Kill extends your active Super State duration by +1.5s!' },
      { key: 'chain_freeze', short: 'STASIS CRIT', name: 'TACHYON STASIS FREEZE', tag: 'CRYO-STASIS', color: '#38bdf8',
        desc: '+20% Crit Chance. Critical Hits freeze enemies in Cyan Chrono-Stasis for 2.0s (cannot move or fire).' }
    ]
  },
  pleiadian_shield: {
    id: 'pleiadian_shield', short: 'PHASE SHIELD', name: 'PLEIADIAN SUBSPACE PHASE SHIELD',
    color: '#38bdf8', glow: '#34d399', bonusCr: 640, bonusParts: 6,
    desc: 'Choose 1 of 3 Subspace Harmonic Arrays!',
    options: [
      { key: 'subspace_dome', short: 'PRISM DOME', name: 'SUBSPACE PRISM BARRIER', tag: 'ABSORB', color: '#38bdf8',
        desc: '+60 Max Hull & repair. Orbiting Subspace Prism Nodes convert blocked enemy bullets into +3% Super Meter & +2 Hull!' },
      { key: 'mirror_beam', short: 'PRISM LINK', name: 'PRISMATIC BEAM LINK', tag: 'WINGMAN BEAM', color: '#34d399',
        desc: 'Connects your jet and Wingmen (or a Subspace Anchor) with crackling Energy Beams slicing crossing hostiles for 110 DPS!' },
      { key: 'astral_nova', short: 'ASTRAL NOVA', name: 'PLEIADIAN HEALING NOVA', tag: 'SUSTAIN WAVE', color: '#c084fc',
        desc: 'Every 8s pulses a Restorative Astral Wave healing +12 Hull, refueling +15% JP-5, and blasting nearby hostiles (130 dmg).' }
    ]
  },
  overlord_shard: {
    id: 'overlord_shard', short: 'OVERLORD SHARD', name: 'OVERLORD SINGULARITY CORE SHARD',
    color: '#fde047', glow: '#e879f9', bonusCr: 900, bonusParts: 8,
    desc: 'Choose 1 of 3 Apex Mothership Overloads!',
    options: [
      { key: 'black_hole_kills', short: 'BLACK HOLE', name: 'SINGULARITY COLLAPSE', tag: 'VORTEX KILLS', color: '#e879f9',
        desc: 'Every 4th kill tears open a Mini Black Hole that vacuums nearby hostiles and implodes for 240 AoE damage!' },
      { key: 'omega_beam', short: 'OMEGA BEAM', name: 'OVERLORD OMEGA LASER', tag: 'MEGA BEAM', color: '#fde047',
        desc: 'Every 5s sweeps a massive golden Omega Plasma Beam forward from your nose for 1.2s, melting everything for 280 DPS!' },
      { key: 'ascendant_protocol', short: 'ASCENDANT', name: 'ASCENDANT GOD-MODE', tag: 'APEX HYBRID', color: '#34d399',
        desc: '+50% All Weapon Damage, +6.0s Super Duration, +40% Credits & immediately deploys +1 Permanent Escort Wingman!' }
    ]
  }
};

export const LEVEL1_EPIC_BOSS_KEYS = new Set([
  'bear', 'vlastitel', 'lunEkranoplan', 'vvp6Helicarrier', 'foxbat', 'buran', 'kosmos',
  'sokolHydrofoil', 'zubrHovercraft', 'be2500Neptun', 'bartiniA57', 'krivakLeader', 'moskva', 'kirov', 'redOctober'
]);

export const STAGE_BOSSES = {
  1: {
    key: 'bear', bossMusic: 'boss_air1',
    title: 'ZONE 1 AIR BOSS • Tu-95MS "BEAR-H" COMMAND BOMBER',
    shortName: 'Tu-95 "BEAR-H"',
    sprite: 'bearBoss',
    hp: 2600, speed: 42, r: 102, drawSize: 356, fireRate: 1.25,
    killsNeeded: 68, score: 3600, xp: 180, crDrop: 240, intelDrop: 2, partDrop: 3,
    relicId: 'bear_transponder'
  },
  2: {
    key: 'vlastitel', bossMusic: 'boss_air2',
    title: 'ZONE 2 AIR BOSS • PROJECT 66 "VLASTITEL" ATOMIC DIRIGIBLE',
    shortName: 'P-66 "VLASTITEL"',
    sprite: 'vlastitelBoss',
    hp: 5600, speed: 38, r: 138, drawSize: 520, fireRate: 1.35,
    killsNeeded: 68, score: 5800, xp: 260, crDrop: 340, intelDrop: 2, partDrop: 3,
    relicId: 'foxbat_scramjet'
  },
  3: {
    key: 'lunEkranoplan', bossMusic: 'boss_air3',
    title: 'ZONE 3 DUAL-PLANE BOSS • PROJECT 903 "LUN" CASPIAN SEA MONSTER',
    shortName: 'P-903 "LUN"',
    sprite: 'lunBoss',
    hp: 7600, speed: 74, r: 148, drawSize: 580, fireRate: 1.20,
    killsNeeded: 82, score: 9200, xp: 340, crDrop: 440, intelDrop: 3, partDrop: 4,
    relicId: 'buran_heatshield'
  },
  4: {
    key: 'vvp6Helicarrier', bossMusic: 'boss_air4',
    title: 'ZONE 4 FINALE AIR BOSS • YAKOVLEV VVP-6 SAM HELICARRIER',
    shortName: 'YAK VVP-6',
    sprite: 'vvp6Boss',
    hp: 10800, speed: 42, r: 186, drawSize: 740, fireRate: 1.10,
    killsNeeded: 100, score: 15000, xp: 480, crDrop: 620, intelDrop: 4, partDrop: 5,
    relicId: 'kosmos_reactor'
  }
};

export const SURFACE_BOSSES_OCEAN = {
  1: {
    key: 'sokolHydrofoil', bossMusic: 'sokol_boss',
    title: 'HARD DECK BOSS • PROJECT 1141 "SOKOL" HYDROFOIL',
    shortName: 'P-1141 SOKOL',
    sprite: 'sokolBoss',
    isSurface: true, isNaval: true,
    hp: 2800, speed: 48, r: 96, drawSize: 356, fireRate: 1.25,
    killsNeeded: 88, score: 3800, xp: 185, crDrop: 240, intelDrop: 2, partDrop: 3,
    relicId: 'krivak_sonar'
  },
  2: {
    key: 'zubrHovercraft', bossMusic: 'boss_naval2',
    title: 'ZONE 2 DECK BOSS • PROJECT 12322 "ZUBR" ASSAULT HOVERCRAFT',
    shortName: 'P-12322 "ZUBR"',
    sprite: 'zubrBoss',
    isSurface: true, isNaval: true,
    hp: 5800, speed: 54, r: 128, drawSize: 480, fireRate: 1.25,
    killsNeeded: 78, score: 6200, xp: 265, crDrop: 350, intelDrop: 2, partDrop: 3,
    relicId: 'moskva_bazalt'
  },
  3: {
    key: 'be2500Neptun', bossMusic: 'boss_naval3',
    title: 'ZONE 3 DUAL-PLANE TITAN • BERIEV Be-2500 "NEPTUN" EKRANOPLAN',
    shortName: 'BERIEV Be-2500',
    sprite: 'be2500Boss',
    isSurface: true, isNaval: true,
    hp: 8800, speed: 64, r: 168, drawSize: 660, fireRate: 1.15,
    killsNeeded: 92, score: 10400, xp: 380, crDrop: 490, intelDrop: 3, partDrop: 4,
    relicId: 'kirov_aegis'
  },
  4: {
    key: 'bartiniA57', bossMusic: 'boss_naval4',
    title: 'ZONE 4 FINAL BOSS • BARTINI A-57 SUPERSONIC FLYING-BOAT BOMBER',
    shortName: 'BARTINI A-57',
    sprite: 'a57Boss',
    isSurface: true, isNaval: true,
    hp: 12400, speed: 54, r: 210, drawSize: 820, fireRate: 1.05,
    killsNeeded: 110, score: 16500, xp: 520, crDrop: 680, intelDrop: 4, partDrop: 5,
    relicId: 'red_october_drive'
  }
};

export const SURFACE_BOSSES_LAND = {
  1: {
    key: 'shilkaCmd', bossMusic: 'boss_naval1',
    title: 'HARD DECK BOSS • SOVIET COMMAND TANK "VOLGA"',
    shortName: 'CMD TANK "VOLGA"',
    sprite: 'groundBoss',
    isSurface: true, isNaval: false,
    hp: 3900, speed: 48, r: 44, drawSize: 152, fireRate: 1.18,
    killsNeeded: 48, score: 2600, xp: 115, crDrop: 150, intelDrop: 1, partDrop: 2
  },
  2: {
    key: 'juggernaut', bossMusic: 'boss_naval2',
    title: 'HARD DECK BOSS • T-80U TWIN-CANNON JUGGERNAUT',
    shortName: 'T-80U JUGGERNAUT',
    sprite: 'groundBoss',
    isSurface: true, isNaval: false,
    hp: 6900, speed: 44, r: 50, drawSize: 170, fireRate: 0.96,
    killsNeeded: 62, score: 4200, xp: 170, crDrop: 230, intelDrop: 2, partDrop: 3
  },
  3: {
    key: 'mamont', bossMusic: 'boss_naval3',
    title: 'HARD DECK BOSS • "MAMONT" MOBILE SAM FORTRESS',
    shortName: 'MAMONT SAM FORTRESS',
    sprite: 'groundBoss',
    isSurface: true, isNaval: false,
    hp: 11400, speed: 38, r: 56, drawSize: 188, fireRate: 0.84,
    killsNeeded: 74, score: 6800, xp: 240, crDrop: 330, intelDrop: 3, partDrop: 4
  },
  4: {
    key: 'kremlin86', bossMusic: 'boss_naval4',
    title: 'FINAL GROUND BOSS • "KREMLIN-86" LAND CRUISER',
    shortName: 'KREMLIN-86 CRUISER',
    sprite: 'groundBoss',
    isSurface: true, isNaval: false,
    hp: 17800, speed: 34, r: 64, drawSize: 204, fireRate: 0.74,
    killsNeeded: 90, score: 12000, xp: 360, crDrop: 500, intelDrop: 4, partDrop: 5
  }
};

// LEVEL 2: CORONADO (NAS NORTH ISLAND) — 8 BRAND-NEW SOVIET BOSSES (4 AIR + 4 COASTAL/NAVAL)!
export const STAGE_BOSSES_L2 = {
  1: {
    key: 'backfire', bossMusic: 'boss_air1',
    title: 'CORONADO Z1 BOSS • Tu-22M3 "BACKFIRE-C" BOMBER',
    shortName: 'Tu-22M3 "BACKFIRE"',
    sprite: 'backfire',
    hp: 3400, speed: 96, r: 54, drawSize: 156, fireRate: 1.15,
    killsNeeded: 40, score: 3200, xp: 140, crDrop: 185, intelDrop: 1, partDrop: 2
  },
  2: {
    key: 'mainstay', bossMusic: 'boss_air2',
    title: 'CORONADO Z2 BOSS • A-50 "MAINSTAY" AWACS COMMAND',
    shortName: 'A-50 "MAINSTAY"',
    sprite: 'mainstay',
    hp: 7400, speed: 78, r: 58, drawSize: 168, fireRate: 0.92,
    killsNeeded: 54, score: 5000, xp: 195, crDrop: 270, intelDrop: 2, partDrop: 3
  },
  3: {
    key: 'blackjackBoss', bossMusic: 'boss_air3',
    title: 'CORONADO Z3 BOSS • Tu-160 "BLACKJACK-M" WHITE SWAN',
    shortName: 'Tu-160 "BLACKJACK-M"',
    sprite: 'blackjack',
    hp: 12200, speed: 146, r: 58, drawSize: 172, fireRate: 0.78,
    killsNeeded: 66, score: 7600, xp: 265, crDrop: 365, intelDrop: 3, partDrop: 4
  },
  4: {
    key: 'ferret', bossMusic: 'boss_air4',
    title: 'CORONADO FINAL AIR • MiG-37B "FERRET-E" STEALTH PROTOTYPE',
    shortName: 'MiG-37B "FERRET-E"',
    sprite: 'ferret',
    hp: 18500, speed: 178, r: 52, drawSize: 158, fireRate: 0.66,
    killsNeeded: 82, score: 13500, xp: 410, crDrop: 550, intelDrop: 5, partDrop: 6
  }
};

export const SURFACE_BOSSES_L2 = {
  1: {
    key: 'zubr', bossMusic: 'boss_naval1',
    title: 'CORONADO Z1 SURFACE • "ZUBR" POMORNIK ASSAULT HOVERCRAFT',
    shortName: '"ZUBR" HOVERCRAFT',
    sprite: 'zubr',
    isSurface: true, isNaval: true,
    hp: 4400, speed: 74, r: 50, drawSize: 156, fireRate: 1.08,
    killsNeeded: 48, score: 3400, xp: 145, crDrop: 195, intelDrop: 1, partDrop: 2
  },
  2: {
    key: 'udaloy', bossMusic: 'boss_naval2',
    title: 'CORONADO Z2 SURFACE • UDALOY-II DESTROYER "CHABANENKO"',
    shortName: 'UDALOY-II "CHABANENKO"',
    sprite: 'moskva',
    isSurface: true, isNaval: true,
    hp: 7800, speed: 48, r: 56, drawSize: 215, fireRate: 0.90,
    killsNeeded: 62, score: 5400, xp: 205, crDrop: 285, intelDrop: 2, partDrop: 3
  },
  3: {
    key: 'typhoon', bossMusic: 'boss_naval3',
    title: 'CORONADO Z3 SURFACE • "TYPHOON" AKULA-941 BALLISTIC SUB',
    shortName: '"TYPHOON" SSBN-941',
    sprite: 'typhoon',
    isSurface: true, isNaval: true,
    hp: 12800, speed: 44, r: 62, drawSize: 224, fireRate: 0.80,
    killsNeeded: 74, score: 8200, xp: 280, crDrop: 390, intelDrop: 3, partDrop: 4
  },
  4: {
    key: 'tbilisi', bossMusic: 'boss_naval4',
    title: 'CORONADO FINAL FLEET • CARRIER CRUISER "TBILISI"',
    shortName: 'CARRIER "TBILISI"',
    sprite: 'tbilisi',
    isSurface: true, isNaval: true,
    hp: 19500, speed: 36, r: 74, drawSize: 270, fireRate: 0.68,
    killsNeeded: 88, score: 15000, xp: 450, crDrop: 620, intelDrop: 5, partDrop: 6
  }
};

// LEVEL 3: NAS MIRAMAR — FIGHTERTOWN USA (8 BRAND-NEW SOVIET DESERT INVASION BOSSES!)
export const STAGE_BOSSES_L3 = {
  1: {
    key: 'halo', bossMusic: 'boss_air1',
    title: 'MIRAMAR Z1 AIR • Mi-26 "HALO" HEAVY GUNSHIP',
    shortName: 'Mi-26 "HALO"',
    sprite: 'halo',
    hp: 4200, speed: 78, r: 58, drawSize: 168, fireRate: 1.06,
    killsNeeded: 42, score: 4000, xp: 170, crDrop: 225, intelDrop: 1, partDrop: 2
  },
  2: {
    key: 'candid', bossMusic: 'boss_air2',
    title: 'MIRAMAR Z2 AIR • Il-76 "CANDID" COMMAND GUNSHIP',
    shortName: 'Il-76 "CANDID"',
    sprite: 'mainstay',
    hp: 8600, speed: 84, r: 60, drawSize: 172, fireRate: 0.88,
    killsNeeded: 56, score: 6200, xp: 230, crDrop: 325, intelDrop: 2, partDrop: 3
  },
  3: {
    key: 'mriya', bossMusic: 'boss_air3',
    title: 'MIRAMAR Z3 AIR • An-225 "MRIYA-X" SKY-FORTRESS',
    shortName: 'An-225 "MRIYA-X"',
    sprite: 'mriya',
    hp: 14200, speed: 72, r: 68, drawSize: 204, fireRate: 0.76,
    killsNeeded: 68, score: 9400, xp: 315, crDrop: 440, intelDrop: 3, partDrop: 4
  },
  4: {
    key: 'firefox', bossMusic: 'boss_air4',
    title: 'MIRAMAR FINAL AIR • "FIREFOX-86" MiG-31M HYPERSONIC',
    shortName: '"FIREFOX-86" MiG-31M',
    sprite: 'firefox',
    hp: 22000, speed: 192, r: 54, drawSize: 166, fireRate: 0.62,
    killsNeeded: 84, score: 16500, xp: 490, crDrop: 660, intelDrop: 5, partDrop: 6
  }
};

export const SURFACE_BOSSES_L3 = {
  1: {
    key: 'tunguska', bossMusic: 'boss_naval1',
    title: 'MIRAMAR Z1 GROUND • 2S6 "TUNGUSKA" RADAR AA BATTERY',
    shortName: '2S6 "TUNGUSKA"',
    sprite: 'tunguska',
    isSurface: true, isNaval: false,
    hp: 5400, speed: 52, r: 52, drawSize: 152, fireRate: 1.02,
    killsNeeded: 48, score: 4200, xp: 175, crDrop: 235, intelDrop: 1, partDrop: 2
  },
  2: {
    key: 'scud', bossMusic: 'boss_naval2',
    title: 'MIRAMAR Z2 GROUND • "SCUD-B" MAZ-543 BALLISTIC LAUNCHER',
    shortName: '"SCUD-B" LAUNCHER',
    sprite: 'groundBoss',
    isSurface: true, isNaval: false,
    hp: 9200, speed: 46, r: 58, drawSize: 184, fireRate: 0.88,
    killsNeeded: 62, score: 6600, xp: 240, crDrop: 340, intelDrop: 2, partDrop: 3
  },
  3: {
    key: 'obj279', bossMusic: 'boss_naval3',
    title: 'MIRAMAR Z3 GROUND • "OBJECT 279" NUCLEAR QUAD-TRACK TANK',
    shortName: '"OBJECT 279" SUPER-TANK',
    sprite: 'obj279',
    isSurface: true, isNaval: false,
    hp: 15000, speed: 48, r: 62, drawSize: 176, fireRate: 0.76,
    killsNeeded: 76, score: 9800, xp: 330, crDrop: 465, intelDrop: 3, partDrop: 4
  },
  4: {
    key: 'tsar86', bossMusic: 'boss_naval4',
    title: 'MIRAMAR FINAL GROUND • "TSAR-86" ARMORED LAND-DREADNOUGHT',
    shortName: '"TSAR-86" DREADNOUGHT',
    sprite: 'tsar86',
    isSurface: true, isNaval: false,
    hp: 23500, speed: 36, r: 74, drawSize: 224, fireRate: 0.64,
    killsNeeded: 90, score: 18000, xp: 520, crDrop: 720, intelDrop: 5, partDrop: 6
  }
};

// LEVEL 4: NAS PATUXENT RIVER — CHESAPEAKE BAY (8 SECRET SOVIET TEST-RANGE & NAVAL BOSSES!)
export const STAGE_BOSSES_L4 = {
  1: {
    key: 'albatross', bossMusic: 'boss_air1',
    title: 'PAX RIVER Z1 AIR • BERIEV A-40 "ALBATROSS" JET BOAT',
    shortName: 'A-40 "ALBATROSS"',
    sprite: 'backfire',
    hp: 5200, speed: 94, r: 58, drawSize: 168, fireRate: 1.00,
    killsNeeded: 44, score: 5000, xp: 205, crDrop: 270, intelDrop: 2, partDrop: 2
  },
  2: {
    key: 'felon', bossMusic: 'boss_air2',
    title: 'PAX RIVER Z2 AIR • Su-57 "FELON-86" T-50 STEALTH',
    shortName: 'Su-57 "FELON-86"',
    sprite: 'felon',
    hp: 10200, speed: 168, r: 52, drawSize: 162, fireRate: 0.82,
    killsNeeded: 58, score: 7800, xp: 275, crDrop: 380, intelDrop: 2, partDrop: 3
  },
  3: {
    key: 'spiral50', bossMusic: 'boss_air3',
    title: 'PAX RIVER Z3 AIR • "SPIRAL-50" MiG-105 SPACEPLANE',
    shortName: '"SPIRAL-50" SPACEPLANE',
    sprite: 'buran',
    hp: 16800, speed: 158, r: 56, drawSize: 168, fireRate: 0.72,
    killsNeeded: 70, score: 11800, xp: 370, crDrop: 520, intelDrop: 3, partDrop: 4
  },
  4: {
    key: 'tu2000', bossMusic: 'boss_air4',
    title: 'PAX RIVER FINAL AIR • Tu-2000 "SATAN-86" HYPERSONIC',
    shortName: 'Tu-2000 "SATAN-86"',
    sprite: 'tu2000',
    hp: 26000, speed: 196, r: 62, drawSize: 192, fireRate: 0.58,
    killsNeeded: 86, score: 21000, xp: 580, crDrop: 790, intelDrop: 5, partDrop: 6
  }
};

export const SURFACE_BOSSES_L4 = {
  1: {
    key: 'lun', bossMusic: 'boss_naval1',
    title: 'PAX RIVER Z1 BAY • "LUN" MD-160 MISSILE EKRANOPLAN',
    shortName: '"LUN" EKRANOPLAN',
    sprite: 'lun',
    isSurface: true, isNaval: true,
    hp: 6400, speed: 92, r: 56, drawSize: 186, fireRate: 0.96,
    killsNeeded: 50, score: 5200, xp: 210, crDrop: 280, intelDrop: 2, partDrop: 2
  },
  2: {
    key: 'bora', bossMusic: 'boss_naval2',
    title: 'PAX RIVER Z2 BAY • "BORA" DERGACH MISSILE CATAMARAN',
    shortName: '"BORA" CATAMARAN',
    sprite: 'zubr',
    isSurface: true, isNaval: true,
    hp: 11000, speed: 78, r: 54, drawSize: 172, fireRate: 0.84,
    killsNeeded: 64, score: 8200, xp: 285, crDrop: 395, intelDrop: 2, partDrop: 3
  },
  3: {
    key: 'oscar', bossMusic: 'boss_naval3',
    title: 'PAX RIVER Z3 BAY • "OSCAR-II" KURSK CRUISE-MISSILE SUB',
    shortName: '"OSCAR-II" SSGN',
    sprite: 'oscar',
    isSurface: true, isNaval: true,
    hp: 17800, speed: 48, r: 64, drawSize: 220, fireRate: 0.72,
    killsNeeded: 78, score: 12400, xp: 390, crDrop: 550, intelDrop: 3, partDrop: 4
  },
  4: {
    key: 'ulyanovsk', bossMusic: 'boss_naval4',
    title: 'PAX RIVER FINAL FLEET • "ULYANOVSK" NUCLEAR SUPERCARRIER',
    shortName: 'CARRIER "ULYANOVSK"',
    sprite: 'ulyanovsk',
    isSurface: true, isNaval: true,
    hp: 28000, speed: 34, r: 78, drawSize: 280, fireRate: 0.60,
    killsNeeded: 92, score: 22500, xp: 620, crDrop: 840, intelDrop: 6, partDrop: 7
  }
};

// LEVEL 5: NAWS CHINA LAKE — MOJAVE WEAPONS RANGE (8 BLACK-PROJECT SOVIET SUPER-BOSSES!)
export const STAGE_BOSSES_L5 = {
  1: {
    key: 'freestyleBoss', bossMusic: 'boss_air1',
    title: 'CHINA LAKE Z1 AIR • Yak-141M "FREESTYLE-X" VTOL',
    shortName: 'Yak-141M "FREESTYLE-X"',
    sprite: 'freestyle',
    hp: 6400, speed: 128, r: 54, drawSize: 162, fireRate: 0.94,
    killsNeeded: 46, score: 6200, xp: 245, crDrop: 325, intelDrop: 2, partDrop: 3
  },
  2: {
    key: 'mig41', bossMusic: 'boss_air2',
    title: 'CHINA LAKE Z2 AIR • MiG-41 "PAK-DP" MACH-4 INTERCEPTOR',
    shortName: 'MiG-41 "PAK-DP"',
    sprite: 'mig41',
    hp: 12400, speed: 205, r: 54, drawSize: 172, fireRate: 0.76,
    killsNeeded: 60, score: 9800, xp: 330, crDrop: 460, intelDrop: 2, partDrop: 4
  },
  3: {
    key: 'checkmate', bossMusic: 'boss_air3',
    title: 'CHINA LAKE Z3 AIR • Su-75 "CHECKMATE-86" STEALTH',
    shortName: 'Su-75 "CHECKMATE-86"',
    sprite: 'felon',
    hp: 20000, speed: 184, r: 56, drawSize: 172, fireRate: 0.68,
    killsNeeded: 74, score: 15000, xp: 440, crDrop: 630, intelDrop: 4, partDrop: 5
  },
  4: {
    key: 'buranOmega', bossMusic: 'boss_air4',
    title: 'CHINA LAKE FINAL AIR • "BURAN-OMEGA" ORBITAL RAILGUN',
    shortName: '"BURAN-OMEGA" RAILGUN',
    sprite: 'tu2000',
    hp: 32000, speed: 174, r: 66, drawSize: 204, fireRate: 0.56,
    killsNeeded: 88, score: 26500, xp: 680, crDrop: 940, intelDrop: 6, partDrop: 7
  }
};

export const SURFACE_BOSSES_L5 = {
  1: {
    key: 'pantsir', bossMusic: 'boss_naval1',
    title: 'CHINA LAKE Z1 GROUND • "PANTSIR-86" RADAR SAM BATTERY',
    shortName: '"PANTSIR-86" SAM',
    sprite: 'tunguska',
    isSurface: true, isNaval: false,
    hp: 7600, speed: 56, r: 54, drawSize: 162, fireRate: 0.92,
    killsNeeded: 52, score: 6600, xp: 255, crDrop: 340, intelDrop: 2, partDrop: 3
  },
  2: {
    key: 'iskander', bossMusic: 'boss_naval2',
    title: 'CHINA LAKE Z2 GROUND • "ISKANDER-86" HYPERSONIC CRAWLER',
    shortName: '"ISKANDER-86" CRAWLER',
    sprite: 's400',
    isSurface: true, isNaval: false,
    hp: 13200, speed: 50, r: 58, drawSize: 186, fireRate: 0.80,
    killsNeeded: 66, score: 10400, xp: 345, crDrop: 480, intelDrop: 2, partDrop: 4
  },
  3: {
    key: 's400Boss', bossMusic: 'boss_naval3',
    title: 'CHINA LAKE Z3 GROUND • "S-400 TRIUMF-X" COMMAND FORTRESS',
    shortName: '"S-400 TRIUMF-X"',
    sprite: 's400',
    isSurface: true, isNaval: false,
    hp: 21500, speed: 46, r: 64, drawSize: 204, fireRate: 0.68,
    killsNeeded: 80, score: 15800, xp: 465, crDrop: 670, intelDrop: 4, partDrop: 5
  },
  4: {
    key: 'katyushaOmega', bossMusic: 'boss_naval4',
    title: 'CHINA LAKE FINAL GROUND • "KATYUSHA-OMEGA" ATOMIC CRAWLER',
    shortName: '"KATYUSHA-OMEGA"',
    sprite: 'katyusha',
    isSurface: true, isNaval: false,
    hp: 34000, speed: 38, r: 78, drawSize: 238, fireRate: 0.58,
    killsNeeded: 94, score: 28000, xp: 720, crDrop: 990, intelDrop: 6, partDrop: 8
  }
};

// SECRET LEVEL 6: GROOM LAKE — AREA 51, NEVADA (8 EXTRATERRESTRIAL ALIEN BOSSES!)
export const STAGE_BOSSES_L6 = {
  1: {
    key: 'fooPrime', bossMusic: 'boss_air1',
    title: 'AREA 51 Z1 AIR • "FOO-FIGHTER PRIME" ZETA SCOUT LEADER',
    shortName: '"FOO-FIGHTER PRIME"',
    sprite: 'ufo_scout',
    hp: 7800, speed: 155, r: 54, drawSize: 162, fireRate: 0.88,
    killsNeeded: 46, score: 8000, xp: 290, crDrop: 400, intelDrop: 2, partDrop: 3
  },
  2: {
    key: 'dreadTriangle', bossMusic: 'boss_air2',
    title: 'AREA 51 Z2 AIR • "TR-3B DREAD-TRIANGLE" OBSIDIAN CRUISER',
    shortName: '"TR-3B DREAD-TRIANGLE"',
    sprite: 'ufo_heavy',
    hp: 15000, speed: 175, r: 58, drawSize: 176, fireRate: 0.72,
    killsNeeded: 62, score: 12500, xp: 390, crDrop: 560, intelDrop: 3, partDrop: 4
  },
  3: {
    key: 'pleiadian', bossMusic: 'boss_air3',
    title: 'AREA 51 Z3 AIR • "PLEIADIAN" CRYSTALLINE DREADNOUGHT',
    shortName: '"PLEIADIAN" DREADNOUGHT',
    sprite: 'alien_crystal',
    hp: 24000, speed: 145, r: 66, drawSize: 204, fireRate: 0.64,
    killsNeeded: 76, score: 19500, xp: 520, crDrop: 760, intelDrop: 4, partDrop: 5
  },
  4: {
    key: 'zetaPrime', bossMusic: 'boss_air4',
    title: 'FINAL COSMIC BOSS • "ZETA RETICULI" MOTHERSHIP PRIME',
    shortName: '"ZETA MOTHERSHIP PRIME"',
    sprite: 'alien_mothership',
    hp: 38000, speed: 95, r: 80, drawSize: 248, fireRate: 0.52,
    killsNeeded: 90, score: 40000, xp: 900, crDrop: 1400, intelDrop: 8, partDrop: 10
  }
};

export const SURFACE_BOSSES_L6 = {
  1: {
    key: 'abductor01', bossMusic: 'boss_naval1',
    title: 'AREA 51 Z1 LOW-ALT • "ABDUCTOR-01" HARVESTER SAUCER',
    shortName: '"ABDUCTOR-01" SAUCER',
    sprite: 'alien_harvester',
    isSurface: true, isNaval: false,
    hp: 9200, speed: 88, r: 58, drawSize: 174, fireRate: 0.86,
    killsNeeded: 52, score: 8500, xp: 300, crDrop: 420, intelDrop: 2, partDrop: 3
  },
  2: {
    key: 'monolithX', bossMusic: 'boss_naval2',
    title: 'AREA 51 Z2 LOW-ALT • "MONOLITH-X" ALIEN CRYSTAL SPIRE',
    shortName: '"MONOLITH-X" SPIRE',
    sprite: 'alien_crystal',
    isSurface: true, isNaval: false,
    hp: 16200, speed: 74, r: 62, drawSize: 188, fireRate: 0.74,
    killsNeeded: 68, score: 13200, xp: 410, crDrop: 590, intelDrop: 3, partDrop: 4
  },
  3: {
    key: 'greyHarvester', bossMusic: 'boss_naval3',
    title: 'AREA 51 Z3 LOW-ALT • "GREY HARVESTER" WAR-SAUCER',
    shortName: '"GREY HARVESTER"',
    sprite: 'alien_harvester',
    isSurface: true, isNaval: false,
    hp: 26000, speed: 86, r: 68, drawSize: 212, fireRate: 0.62,
    killsNeeded: 82, score: 21000, xp: 550, crDrop: 820, intelDrop: 4, partDrop: 6
  },
  4: {
    key: 'overlordCore', bossMusic: 'boss_naval4',
    title: 'FINAL ALIEN CORE • "OVERLORD SINGULARITY" PLANETARY ENGINE',
    shortName: '"OVERLORD SINGULARITY"',
    sprite: 'alien_mothership',
    isSurface: true, isNaval: false,
    hp: 42000, speed: 68, r: 84, drawSize: 256, fireRate: 0.52,
    killsNeeded: 96, score: 45000, xp: 980, crDrop: 1600, intelDrop: 8, partDrop: 10
  }
};


// Auto-upgrade all Levels 2-6 & Land Surface bosses to the Epic Milestone standard (1.85x HP + unique Classified Relics!)
(() => {
  const L2_AIR_REL = [null, 'backfire_burner', 'krivak_sonar', 'ekranoplan_fin', 'kosmos_reactor'];
  const L2_SRF_REL = [null, 'tunguska_radar', 'moskva_bazalt', 'buran_heatshield', 'red_october_drive'];
  const L3_AIR_REL = [null, 'tunguska_radar', 'backfire_burner', 'stealth_coating', 'kosmos_reactor'];
  const L3_SRF_REL = [null, 'moskva_bazalt', 'ekranoplan_fin', 'kirov_aegis', 'red_october_drive'];
  const L4_AIR_REL = [null, 'ekranoplan_fin', 'stealth_coating', 'foxbat_scramjet', 'kosmos_reactor'];
  const L4_SRF_REL = [null, 'krivak_sonar', 'ekranoplan_fin', 'kirov_aegis', 'red_october_drive'];
  const L5_AIR_REL = [null, 'stealth_coating', 'backfire_burner', 'foxbat_scramjet', 'kosmos_reactor'];
  const L5_SRF_REL = [null, 'tunguska_radar', 'moskva_bazalt', 'kirov_aegis', 'red_october_drive'];
  const L6_AIR_REL = [null, 'e115_gravity_core', 'zeta_tachyon', 'pleiadian_shield', 'overlord_shard'];
  const L6_SRF_REL = [null, 'zeta_tachyon', 'e115_gravity_core', 'pleiadian_shield', 'overlord_shard'];

  const upgradeTable = (tbl, relArr, hpScale = 1.85) => {
    if (!tbl) return;
    for (let z = 1; z <= 4; z++) {
      const b = tbl[z];
      if (!b) continue;
      b.hp = Math.round(b.hp * hpScale);
      b.score = Math.round(b.score * 1.35);
      b.crDrop = Math.round((b.crDrop || 180) * 1.35);
      if (!b.relicId && relArr && relArr[z]) b.relicId = relArr[z];
    }
  };
  upgradeTable(SURFACE_BOSSES_LAND, L2_SRF_REL, 1.85);
  upgradeTable(STAGE_BOSSES_L2, L2_AIR_REL, 1.85);
  upgradeTable(SURFACE_BOSSES_L2, L2_SRF_REL, 1.85);
  upgradeTable(STAGE_BOSSES_L3, L3_AIR_REL, 1.85);
  upgradeTable(SURFACE_BOSSES_L3, L3_SRF_REL, 1.85);
  upgradeTable(STAGE_BOSSES_L4, L4_AIR_REL, 1.85);
  upgradeTable(SURFACE_BOSSES_L4, L4_SRF_REL, 1.85);
  upgradeTable(STAGE_BOSSES_L5, L5_AIR_REL, 1.85);
  upgradeTable(SURFACE_BOSSES_L5, L5_SRF_REL, 1.85);
  upgradeTable(STAGE_BOSSES_L6, L6_AIR_REL, 1.90);
  upgradeTable(SURFACE_BOSSES_L6, L6_SRF_REL, 1.90);
})();

// ============================================================
// LEVEL 2: STRAIT OF HORMUZ — 4 SOLO CANYON-NATIVE BOSSES
// ============================================================
export const STAGE_BOSSES_HORMUZ = {
  1: {
    key: 'hormuz_behemoth',
    name: 'GULF BEHEMOTH • ARMED ULCC SUPER-TANKER',
    shortName: 'GULF BEHEMOTH',
    sprite: 'hormuzBehemoth',
    killsNeeded: 14,
    hp: 1650,
    speed: 185,
    r: 120,
    score: 2600,
    xp: 220,
    crDrop: 320,
    fireRate: 1.55,
    color: '#fb923c',
    relicId: 'backfire_burner',
    bossMusic: 'boss_air1',
    banner: '🔥 ZONE 1 BOSS: GULF BEHEMOTH SUPER-TANKER AHEAD! WEAVE THE BURNING CRUDE SLICKS! 🔥'
  },
  2: {
    key: 'hormuz_sahand',
    name: 'SAHAND BARRICADE • TWIN-HULL LASER CATAMARAN',
    shortName: 'SAHAND BARRICADE',
    sprite: 'hormuzSahand',
    killsNeeded: 18,
    hp: 2850,
    speed: 205,
    r: 138,
    score: 4200,
    xp: 340,
    crDrop: 480,
    fireRate: 1.38,
    color: '#facc15',
    relicId: 'moskva_bazalt',
    bossMusic: 'boss_air2',
    banner: '⚡ ZONE 2 BOSS: SAHAND BARRICADE IN THE NARROWS! KNOCK OUT ITS CLIFF-TETHER PYLONS! ⚡'
  },
  3: {
    key: 'hormuz_silkworm',
    name: 'SILKWORM SPAN • CLIFF-RAIL ROLLING GANTRY',
    shortName: 'SILKWORM SPAN',
    sprite: 'hormuzSilkworm',
    killsNeeded: 22,
    hp: 4400,
    speed: 225,
    r: 155,
    score: 6400,
    xp: 480,
    crDrop: 680,
    fireRate: 1.24,
    color: '#f97316',
    relicId: 'ekranoplan_fin',
    bossMusic: 'boss_air3',
    banner: '🚀 ZONE 3 BOSS: SILKWORM SPAN ON THE CLIFF RAILS! BANK OVER THE RIM AT ANGELS 20! 🚀'
  },
  4: {
    key: 'hormuz_leviathan',
    name: 'ISLAND ZERO • MEGA OIL PLATFORM FORTRESS',
    shortName: 'ISLAND ZERO',
    sprite: 'hormuzLeviathan',
    wreckSprite: 'hormuzLeviathanWreck',
    killsNeeded: 26,
    hp: 7600,
    speed: 140,
    r: 240,
    score: 12500,
    xp: 900,
    crDrop: 1350,
    fireRate: 1.05,
    color: '#f43f5e',
    relicId: 'kosmos_reactor',
    bossMusic: 'boss_air4',
    banner: '☢ FINAL BOSS: ISLAND ZERO MEGA OIL PLATFORM FORTRESS! KNOCK OUT ALL 4 CORNER TURRETS! ☢'
  }
};

