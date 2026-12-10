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
    desc: 'Choose 1 of 3 Black-Projects Stealth Systems!',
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
    hp: 2600, speed: 32, r: 102, drawSize: 356, fireRate: 1.45,
    killsNeeded: 20, score: 3600, xp: 180, crDrop: 240, intelDrop: 2, partDrop: 3,
    relicId: 'bear_transponder'
  },
  2: {
    key: 'vlastitel', bossMusic: 'boss_air2',
    title: 'ZONE 2 AIR BOSS • PROJECT 66 "VLASTITEL" ATOMIC DIRIGIBLE',
    shortName: 'P-66 "VLASTITEL"',
    sprite: 'vlastitelBoss',
    hp: 5600, speed: 29, r: 138, drawSize: 520, fireRate: 1.55,
    killsNeeded: 22, score: 5800, xp: 260, crDrop: 340, intelDrop: 2, partDrop: 3,
    relicId: 'foxbat_scramjet'
  },
  3: {
    key: 'lunEkranoplan', bossMusic: 'boss_air3',
    title: 'ZONE 3 DUAL-PLANE BOSS • PROJECT 903 "LUN" CASPIAN SEA MONSTER',
    shortName: 'P-903 "LUN"',
    sprite: 'lunBoss',
    hp: 7600, speed: 56, r: 148, drawSize: 580, fireRate: 1.40,
    killsNeeded: 26, score: 9200, xp: 340, crDrop: 440, intelDrop: 3, partDrop: 4,
    relicId: 'buran_heatshield'
  },
  4: {
    key: 'vvp6Helicarrier', bossMusic: 'boss_air4',
    title: 'ZONE 4 FINALE AIR BOSS • YAKOVLEV VVP-6 SAM HELICARRIER',
    shortName: 'YAK VVP-6',
    sprite: 'vvp6Boss',
    hp: 10800, speed: 32, r: 186, drawSize: 740, fireRate: 1.30,
    killsNeeded: 30, score: 15000, xp: 480, crDrop: 620, intelDrop: 4, partDrop: 5,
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
    hp: 2800, speed: 36, r: 96, drawSize: 356, fireRate: 1.45,
    killsNeeded: 28, score: 3800, xp: 185, crDrop: 240, intelDrop: 2, partDrop: 3,
    relicId: 'krivak_sonar'
  },
  2: {
    key: 'zubrHovercraft', bossMusic: 'boss_naval2',
    title: 'ZONE 2 DECK BOSS • PROJECT 12322 "ZUBR" ASSAULT HOVERCRAFT',
    shortName: 'P-12322 "ZUBR"',
    sprite: 'zubrBoss',
    isSurface: true, isNaval: true,
    hp: 5800, speed: 41, r: 128, drawSize: 480, fireRate: 1.45,
    killsNeeded: 30, score: 6200, xp: 265, crDrop: 350, intelDrop: 2, partDrop: 3,
    relicId: 'moskva_bazalt'
  },
  3: {
    key: 'be2500Neptun', bossMusic: 'boss_naval3',
    title: 'ZONE 3 DUAL-PLANE TITAN • BERIEV Be-2500 "NEPTUN" EKRANOPLAN',
    shortName: 'BERIEV Be-2500',
    sprite: 'be2500Boss',
    isSurface: true, isNaval: true,
    hp: 8800, speed: 48, r: 168, drawSize: 660, fireRate: 1.35,
    killsNeeded: 34, score: 10400, xp: 380, crDrop: 490, intelDrop: 3, partDrop: 4,
    relicId: 'kirov_aegis'
  },
  4: {
    key: 'bartiniA57', bossMusic: 'boss_naval4',
    title: 'ZONE 4 FINAL BOSS • BARTINI A-57 SUPERSONIC FLYING-BOAT BOMBER',
    shortName: 'BARTINI A-57',
    sprite: 'a57Boss',
    isSurface: true, isNaval: true,
    hp: 12400, speed: 41, r: 210, drawSize: 820, fireRate: 1.25,
    killsNeeded: 38, score: 16500, xp: 520, crDrop: 680, intelDrop: 4, partDrop: 5,
    relicId: 'red_october_drive'
  }
};

// LEVEL 2: STRAIT OF HORMUZ — SURFACE NAVAL BOSS TABLE
export const SURFACE_BOSSES_L2 = {
  1: {
    key: 'zubr', bossMusic: 'boss_naval1',
    title: 'HORMUZ Z1 SURFACE • "ZUBR" POMORNIK ASSAULT HOVERCRAFT',
    shortName: '"ZUBR" HOVERCRAFT',
    sprite: 'zubr',
    isSurface: true, isNaval: true,
    hp: 4400, speed: 74, r: 50, drawSize: 156, fireRate: 1.08,
    killsNeeded: 48, score: 3400, xp: 145, crDrop: 195, intelDrop: 1, partDrop: 2
  },
  2: {
    key: 'udaloy', bossMusic: 'boss_naval2',
    title: 'HORMUZ Z2 SURFACE • UDALOY-II DESTROYER "CHABANENKO"',
    shortName: 'UDALOY-II "CHABANENKO"',
    sprite: 'moskva',
    isSurface: true, isNaval: true,
    hp: 7800, speed: 48, r: 56, drawSize: 215, fireRate: 0.90,
    killsNeeded: 62, score: 5400, xp: 205, crDrop: 285, intelDrop: 2, partDrop: 3
  },
  3: {
    key: 'typhoon', bossMusic: 'boss_naval3',
    title: 'HORMUZ Z3 SURFACE • "TYPHOON" AKULA-941 BALLISTIC SUB',
    shortName: '"TYPHOON" SSBN-941',
    sprite: 'typhoon',
    isSurface: true, isNaval: true,
    hp: 12800, speed: 44, r: 62, drawSize: 224, fireRate: 0.80,
    killsNeeded: 74, score: 8200, xp: 280, crDrop: 390, intelDrop: 3, partDrop: 4
  },
  4: {
    key: 'tbilisi', bossMusic: 'boss_naval4',
    title: 'HORMUZ FINAL FLEET • CARRIER CRUISER "TBILISI"',
    shortName: 'CARRIER "TBILISI"',
    sprite: 'tbilisi',
    isSurface: true, isNaval: true,
    hp: 19500, speed: 36, r: 74, drawSize: 270, fireRate: 0.68,
    killsNeeded: 88, score: 15000, xp: 450, crDrop: 620, intelDrop: 5, partDrop: 6
  }
};

// Auto-upgrade Level 2 Surface bosses to the Epic Milestone standard (1.85x HP + unique Classified Relics!)
(() => {
  const L2_SRF_REL = [null, 'tunguska_radar', 'moskva_bazalt', 'buran_heatshield', 'red_october_drive'];
  for (let z = 1; z <= 4; z++) {
    const b = SURFACE_BOSSES_L2[z];
    if (!b) continue;
    b.hp = Math.round(b.hp * 1.85);
    b.score = Math.round(b.score * 1.35);
    b.crDrop = Math.round((b.crDrop || 180) * 1.35);
    if (!b.relicId && L2_SRF_REL[z]) b.relicId = L2_SRF_REL[z];
  }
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

