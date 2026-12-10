// Coronado Cowboys — Carrier Air Wing Aircraft, System Skins & Dual Weapon Trees

export const HANGAR_UPGRADES = [
  { id: 'engines', name: 'F110-GE-400 Engines', icon: 'afterburner', maxLvl: 5, crCost: 90, partCost: 1, desc: '+10% Airspeed & +15% faster Super State charge per rank.' },
  { id: 'vulcanCore', name: 'M61A1 Overclock', icon: 'vulcan', maxLvl: 5, crCost: 100, partCost: 1, desc: '+18% base Vulcan & weapon damage on every sortie.' },
  { id: 'titanium', name: 'Grumman Titanium Hull', icon: 'hull', maxLvl: 5, crCost: 85, partCost: 1, desc: '+20 permanent starting Max Hull on every launch.' },
  { id: 'startSidewinder', name: 'Pre-Arm AIM-9L Rack', icon: 'sidewinder', maxLvl: 2, crCost: 150, partCost: 2, desc: 'Launch off Catapult 1 already armed with AIM-9L Sidewinders!' },
  { id: 'startFlares', name: 'Pre-Arm ALE-39 Flares', icon: 'flares', maxLvl: 2, crCost: 140, partCost: 2, desc: 'Launch already equipped with automatic Chaff & Flare bursts!' },
  { id: 'salvageRig', name: 'Pacific Salvage Scanner', icon: 'scanner', maxLvl: 4, crCost: 95, partCost: 1, desc: '+25% Loot/EGO magnet pull & higher Salvage drop rates!' }
];


// ============================================================
// PER-AIRCRAFT NON-WEAPON UPGRADE & SUPPORT SYSTEM SKINS
// Every aircraft gets bespoke flight-system, propulsion, defense & hull names!
// ============================================================
export const AIRCRAFT_SYSTEM_SKINS = {
  f14: {
    inflight: {
      wingman:     { name: 'VF-1 Tomcat Wingman',    tag: 'WINGMAN',     desc: (l) => l === 0 ? 'Calls in an F-14 wingman flying formation on your plane.' : `Lvl ${l+1}: +1 F-14 escort (up to 4).` },
      flares:      { name: 'ALE-39 Chaff & Flares',  tag: 'DEFENSE',     desc: (l) => l === 0 ? 'Periodic IR flare ring that clears enemy fire & scorches close bogeys.' : `Lvl ${l+1}: Wider flare burst & faster cycle.` },
      afterburner: { name: 'F110 Afterburner Core',  tag: 'SUPER STATE', desc: (l) => `Lvl ${l+1}: +30% faster Super charge & +2.2s longer ★ Inverted Mode.` },
      sweep:       { name: 'Variable-Sweep Wings',   tag: 'AGILITY',     desc: (l) => `Lvl ${l+1}: +14% airspeed, longer Barrel-Roll i-frames & wider magnet.` },
      hull:        { name: 'Grumman Airframe',       tag: 'REPAIR',      desc: () => 'Repairs +35 F-14 Hull immediately and boosts Max Hull by +20.' }
    },
    hangar: {
      engines:         { name: 'F110-GE-400 Engines',    desc: '+10% Airspeed & +15% faster Super State charge per rank.' },
      vulcanCore:      { name: 'M61A1 Overclock',        desc: '+18% base Vulcan & weapon damage on every sortie.' },
      titanium:        { name: 'Grumman Titanium Hull',  desc: '+20 starting Max Hull on every launch.' },
      startSidewinder: { name: 'Pre-Arm AIM-9L Rack',    desc: 'Launch already armed with AIM-9L Sidewinders!' },
      startFlares:     { name: 'Pre-Arm ALE-39 Flares',  desc: 'Launch already equipped with automatic Chaff & Flare bursts!' },
      salvageRig:      { name: 'Pacific Salvage Scanner',desc: '+25% Loot/EGO magnet pull & higher Salvage drop rates!' }
    }
  },
  f18: {
    inflight: {
      wingman:     { name: 'VFA-25 Hornet Wingman',  tag: 'WINGMAN',     desc: (l) => l === 0 ? 'Calls in an F/A-18C Hornet wingman flying formation.' : `Lvl ${l+1}: +1 Hornet escort (up to 4).` },
      flares:      { name: 'ALE-39 Chaff & Flares',  tag: 'DEFENSE',     desc: (l) => l === 0 ? 'Periodic countermeasure burst clearing enemy fire.' : `Lvl ${l+1}: Wider ALE-39 burst & faster cycle.` },
      afterburner: { name: 'F404-GE-400 Burner',     tag: 'SUPER STATE', desc: (l) => `Lvl ${l+1}: +30% faster Super charge & +2.2s longer ★ AMRAAM Salvo.` },
      sweep:       { name: 'High-Alpha LEX Strakes', tag: 'AGILITY',     desc: (l) => `Lvl ${l+1}: +14% airspeed, tighter high-alpha rolls & wider magnet.` },
      hull:        { name: 'Hornet Reinforced Frame',tag: 'REPAIR',      desc: () => 'Repairs +35 F/A-18C Hull immediately and boosts Max Hull by +20.' }
    },
    hangar: {
      engines:         { name: 'F404 Twin-Turbofans',    desc: '+10% Airspeed & +15% faster AMRAAM Salvo charge per rank.' },
      vulcanCore:      { name: 'M61A2 High-ROF Core',    desc: '+18% base cannon & multirole ordnance damage.' },
      titanium:        { name: 'Carrier-Grade Airframe', desc: '+20 starting Max Hull on every launch.' },
      startSidewinder: { name: 'Pre-Arm AIM-9X Rack',    desc: 'Launch already armed with AIM-9X High-G seekers!' },
      startFlares:     { name: 'Pre-Arm ALE-39 Flares',  desc: 'Launch already equipped with automatic Chaff & Flare bursts!' },
      salvageRig:      { name: 'NITE Hawk FLIR Scanner', desc: '+25% Loot/EGO magnet pull & higher Salvage drop rates!' }
    }
  },
  a6: {
    inflight: {
      wingman:     { name: 'VA-115 Intruder Wingman',tag: 'WINGMAN',     desc: (l) => l === 0 ? 'Calls in an A-6E Intruder wingman on your flank.' : `Lvl ${l+1}: +1 Intruder escort (up to 4).` },
      flares:      { name: 'Iron Hand ECM Flares',   tag: 'DEFENSE',     desc: (l) => l === 0 ? 'Heavy flak-clearing countermeasure ring around your hull.' : `Lvl ${l+1}: Wider ECM burst & faster cycle.` },
      afterburner: { name: 'J52-P-8B Turbojets',     tag: 'SUPER STATE', desc: (l) => `Lvl ${l+1}: +30% faster Super charge & +2.2s longer ★ Carpet Bomb.` },
      sweep:       { name: 'Blown-Flap Low-Alt Trim',tag: 'AGILITY',     desc: (l) => `Lvl ${l+1}: +14% airspeed, better evasive rolls & wider magnet.` },
      hull:        { name: 'Armored Titanium Tub',   tag: 'REPAIR',      desc: () => 'Repairs +35 A-6E Armor immediately and boosts Max Hull by +20.' }
    },
    hangar: {
      engines:         { name: 'J52 Heavy-Lift Engines', desc: '+10% Airspeed & +15% faster Carpet Bomb charge per rank.' },
      vulcanCore:      { name: 'Mk-4 HE Pod Overclock',  desc: '+18% base Gun Pod & heavy ground ordnance damage.' },
      titanium:        { name: 'Grumman Armored Tub',    desc: '+20 starting Max Hull on every launch.' },
      startSidewinder: { name: 'Pre-Arm Zuni Rocket Pod',desc: 'Launch already armed with Zuni 5" rocket salvos!' },
      startFlares:     { name: 'Pre-Arm Iron Hand ECM',  desc: 'Launch already equipped with automatic Chaff & Flare bursts!' },
      salvageRig:      { name: 'TRAM Target Scanner',    desc: '+25% Loot/EGO magnet pull & higher Salvage drop rates!' }
    }
  },
  ea6b: {
    inflight: {
      wingman:     { name: 'VAQ-136 Prowler Wingman',tag: 'WINGMAN',     desc: (l) => l === 0 ? 'Calls in an EA-6B EW escort flying formation.' : `Lvl ${l+1}: +1 Prowler escort (up to 4).` },
      flares:      { name: 'ALQ-99 Chaff & EMP Burst',tag: 'DEFENSE',    desc: (l) => l === 0 ? 'Periodic EMP & chaff burst clearing nearby enemy fire.' : `Lvl ${l+1}: Wider EMP burst & faster cycle.` },
      afterburner: { name: 'J52-P-408 EW Core',      tag: 'SUPER STATE', desc: (l) => `Lvl ${l+1}: +30% faster Super charge & +2.2s longer ★ Total Blackout.` },
      sweep:       { name: 'EW Pod Aero Fairings',   tag: 'AGILITY',     desc: (l) => `Lvl ${l+1}: +14% airspeed, smoother rolls & wider magnet.` },
      hull:        { name: 'Shielded Avionics Hull', tag: 'REPAIR',      desc: () => 'Repairs +35 EA-6B Hull immediately and boosts Max Hull by +20.' }
    },
    hangar: {
      engines:         { name: 'J52-P-408 Powerplant',   desc: '+10% Airspeed & +15% faster Total Blackout charge per rank.' },
      vulcanCore:      { name: 'ALQ-99 Pulse Amplifier', desc: '+18% base EMP & anti-radiation weapon damage.' },
      titanium:        { name: 'EM-Shielded Bulkheads',  desc: '+20 starting Max Hull on every launch.' },
      startSidewinder: { name: 'Pre-Arm AGM-88 HARM',    desc: 'Launch already armed with AGM-88 HARM seekers!' },
      startFlares:     { name: 'Pre-Arm ALQ-99 Chaff',   desc: 'Launch already equipped with automatic EMP & Chaff bursts!' },
      salvageRig:      { name: 'Band-9 SIGINT Receiver', desc: '+25% Loot/EGO magnet pull & higher Salvage drop rates!' }
    }
  },
  f35: {
    inflight: {
      wingman:     { name: 'VMFA-121 Stealth Wingman',tag: 'WINGMAN',    desc: (l) => l === 0 ? 'Calls in an F-35B stealth wingman on your wing.' : `Lvl ${l+1}: +1 Lightning II escort (up to 4).` },
      flares:      { name: 'DAS Optical Decoys',     tag: 'DEFENSE',     desc: (l) => l === 0 ? '360° Distributed Aperture countermeasure ring clearing enemy fire.' : `Lvl ${l+1}: Wider DAS burst & faster cycle.` },
      afterburner: { name: 'F135-PW-600 LiftFan',    tag: 'SUPER STATE', desc: (l) => `Lvl ${l+1}: +30% faster Super charge & +2.2s longer ★ VTOL Blossom.` },
      sweep:       { name: 'VTOL Thrust-Vectoring',  tag: 'AGILITY',     desc: (l) => `Lvl ${l+1}: +14% airspeed, longer evasive i-frames & wider magnet.` },
      hull:        { name: 'RAM Composite Frame',    tag: 'REPAIR',      desc: () => 'Repairs +35 F-35B Hull immediately and boosts Max Hull by +20.' }
    },
    hangar: {
      engines:         { name: 'F135-PW-600 Engine',     desc: '+10% Airspeed & +15% faster VTOL Blossom charge per rank.' },
      vulcanCore:      { name: 'GAU-22/A 25mm Overclock',desc: '+18% base stealth cannon & internal-bay weapon damage.' },
      titanium:        { name: 'RAM Stealth Composite',  desc: '+20 starting Max Hull on every launch.' },
      startSidewinder: { name: 'Pre-Arm AIM-9X Bay',     desc: 'Launch already armed with AIM-9X Block II seekers!' },
      startFlares:     { name: 'Pre-Arm DAS Decoys',     desc: 'Launch already equipped with automatic countermeasure bursts!' },
      salvageRig:      { name: 'AN/APG-81 AESA Scanner', desc: '+25% Loot/EGO magnet pull & higher Salvage drop rates!' }
    }
  },
  f22: {
    inflight: {
      wingman:     { name: '1st FW Raptor Wingman',  tag: 'WINGMAN',     desc: (l) => l === 0 ? 'Calls in an F-22A Raptor wingman flying stealth formation.' : `Lvl ${l+1}: +1 Raptor escort (up to 4).` },
      flares:      { name: 'AN/ALE-52 Stealth Flares',tag: 'DEFENSE',    desc: (l) => l === 0 ? 'High-energy stealth countermeasure burst clearing enemy fire.' : `Lvl ${l+1}: Wider ALE-52 burst & faster cycle.` },
      afterburner: { name: 'F119 Supercruise Core',  tag: 'SUPER STATE', desc: (l) => `Lvl ${l+1}: +30% faster Super charge & +2.2s longer ★ Supercruise.` },
      sweep:       { name: '2D Thrust-Vector Paddles',tag: 'AGILITY',    desc: (l) => `Lvl ${l+1}: +14% airspeed, razor evasive rolls & wider magnet.` },
      hull:        { name: 'Carbon-Ti Stealth Frame',tag: 'REPAIR',      desc: () => 'Repairs +35 F-22A Hull immediately and boosts Max Hull by +20.' }
    },
    hangar: {
      engines:         { name: 'F119-PW-100 Turbofans',  desc: '+10% Airspeed & +15% faster Supercruise charge per rank.' },
      vulcanCore:      { name: 'M61A2 Apex Overclock',   desc: '+18% base hyper-velocity cannon & BVR weapon damage.' },
      titanium:        { name: 'Carbon-Ti Stealth Hull', desc: '+20 starting Max Hull on every launch.' },
      startSidewinder: { name: 'Pre-Arm AIM-9X Side Bay',desc: 'Launch already armed with AIM-9X Block III seekers!' },
      startFlares:     { name: 'Pre-Arm ALE-52 Flares',  desc: 'Launch already equipped with automatic stealth flare bursts!' },
      salvageRig:      { name: 'AN/APG-77 LPI Scanner',  desc: '+25% Loot/EGO magnet pull & higher Salvage drop rates!' }
    }
  },
  sr71: {
    inflight: {
      wingman:     { name: 'Det-1 Habu Recon Drone', tag: 'WINGMAN',     desc: (l) => l === 0 ? 'Deploys a Mach-3 D-21 recon drone flying formation.' : `Lvl ${l+1}: +1 D-21 recon escort (up to 4).` },
      flares:      { name: 'Mach-3 Thermal Decoys',  tag: 'DEFENSE',     desc: (l) => l === 0 ? 'Superheated titanium decoy ring clearing incoming fire.' : `Lvl ${l+1}: Wider decoy burst & faster cycle.` },
      afterburner: { name: 'J58-P4 Turboramjet Core',tag: 'SUPER STATE', desc: (l) => `Lvl ${l+1}: +30% faster Super charge & +2.2s longer ★ Mach 3.5 Boom.` },
      sweep:       { name: 'Blended Chine Trim',     tag: 'AGILITY',     desc: (l) => `Lvl ${l+1}: +14% airspeed, sharper Mach-3 rolls & wider magnet.` },
      hull:        { name: 'Beta-Titanium Frame',    tag: 'REPAIR',      desc: () => 'Repairs +35 SR-71A Hull immediately and boosts Max Hull by +20.' }
    },
    hangar: {
      engines:         { name: 'Pratt & Whitney J58s',   desc: '+10% Airspeed & +15% faster Mach 3.5 Boom charge per rank.' },
      vulcanCore:      { name: 'Recon Laser Overclock',  desc: '+18% base kinetic laser & Mach-4 spear damage.' },
      titanium:        { name: 'Beta-Titanium Heat Hull',desc: '+20 starting Max Hull on every launch.' },
      startSidewinder: { name: 'Pre-Arm AIM-47 Falcon',  desc: 'Launch already armed with AIM-47 Falcon spears!' },
      startFlares:     { name: 'Pre-Arm Thermal Decoys', desc: 'Launch already equipped with automatic Mach-3 decoy bursts!' },
      salvageRig:      { name: 'ASARS-1 Orbital Scanner',desc: '+25% Loot/EGO magnet pull & higher Salvage drop rates!' }
    }
  },
  s4: {
    inflight: {
      wingman:     { name: 'Foo-Fighter Escort Orb', tag: 'ESCORT ORB',  desc: (l) => l === 0 ? 'Manifests an autonomous Element-115 plasma orb in formation.' : `Lvl ${l+1}: +1 Foo-Fighter orb (up to 4).` },
      flares:      { name: 'Gravity-A Pulse Barrier',tag: 'PHASE FIELD', desc: (l) => l === 0 ? 'Periodic subspace distortion ring deleting enemy fire & scorching aliens.' : `Lvl ${l+1}: Wider distortion wave & faster cycle.` },
      afterburner: { name: 'Element-115 Reactor Core',tag: 'SINGULARITY',desc: (l) => `Lvl ${l+1}: +30% faster Singularity charge & +2.2s longer ★ Singularity.` },
      sweep:       { name: 'Zero-Inertia Amplifiers',tag: 'GRAVITY',     desc: (l) => `Lvl ${l+1}: +14% velocity, longer phase-shift i-frames & wider tractor pull.` },
      hull:        { name: 'Metamaterial Hull Lattice',tag: 'SHIELD',    desc: () => 'Restores +35 S-4 Shield immediately and boosts Max Shield by +20.' }
    },
    hangar: {
      engines:         { name: 'Omicron Gravity Drive',  desc: '+10% Velocity & +15% faster Singularity charge per rank.' },
      vulcanCore:      { name: 'Gravity-A Beam Focus',   desc: '+18% base directed-energy & alien ordnance damage.' },
      titanium:        { name: 'Metamaterial Shielding', desc: '+20 starting Max Shield on every launch.' },
      startSidewinder: { name: 'Pre-Arm Foo-Fighter Orbs',desc: 'Launch already armed with homing Foo-Fighter plasma orbs!' },
      startFlares:     { name: 'Pre-Arm Pulse Barrier',  desc: 'Launch already equipped with automatic subspace pulse barriers!' },
      salvageRig:      { name: 'Subspace Tractor Array', desc: '+25% Tractor magnet pull & higher Salvage drop rates!' }
    }        },
  e2c: {
    inflight: {
      wingman:     { name: 'VAW-117 CAP Tomcat Escort',tag: 'CAP ESCORT',  desc: (l) => l === 0 ? 'Vectors an extra carrier F-14 CAP escort onto your wing.' : `Lvl ${l+1}: +1 CAP escort fighter (up to 6).` },
      flares:      { name: 'ALE-39 AEW Chaff Cloud',   tag: 'DEFENSE',     desc: (l) => l === 0 ? 'Wide-area chaff & decoy curtain clearing incoming enemy fire.' : `Lvl ${l+1}: Wider AEW chaff cloud & faster cycle.` },
      afterburner: { name: 'T56-A-427 Rotodome Sync',  tag: 'ALPHA STRIKE',desc: (l) => `Lvl ${l+1}: +30% faster Alpha Strike charge & +2.2s longer ★ Fleet Barrage.` },
      sweep:       { name: 'APS-138 Rotodome Trim',    tag: 'AWACS',       desc: (l) => `Lvl ${l+1}: +14% airspeed, tighter evasive turns & wider AWACS magnet.` },
      hull:        { name: 'Carrier AEW Bulkheads',    tag: 'REPAIR',      desc: () => 'Repairs +35 E-2C Hull immediately and boosts Max Hull by +20.' }
    },
    hangar: {
      engines:         { name: 'T56-A-427 Turboprops',   desc: '+10% Airspeed & +15% faster Alpha Strike charge per rank.' },
      vulcanCore:      { name: 'APS-138 Fire-Control',   desc: '+18% base CAP data-link & fleet ordnance damage.' },
      titanium:        { name: 'Reinforced AEW Airframe',desc: '+20 starting Max Hull on every launch.' },
      startSidewinder: { name: 'Pre-Arm Fox-Two Relay',  desc: 'Launch already linked to vectored CAP Fox-2 salvos!' },
      startFlares:     { name: 'Pre-Arm AEW Chaff Rack', desc: 'Launch already equipped with automatic AEW chaff bursts!' },
      salvageRig:      { name: 'Rotodome SIGINT Array',  desc: '+25% Loot/EGO magnet pull & higher Salvage drop rates!' }
    }
  },
  s3b: {
    inflight: {
      wingman:     { name: 'VS-21 Viking Wingman',     tag: 'WINGMAN',     desc: (l) => l === 0 ? 'Calls in an S-3B Viking sub-hunter on your flank.' : `Lvl ${l+1}: +1 Viking wingman (up to 4).` },
      flares:      { name: 'Acoustic Decoy Chaff',     tag: 'DEFENSE',     desc: (l) => l === 0 ? 'Periodic acoustic & IR countermeasure ring clearing enemy fire.' : `Lvl ${l+1}: Wider decoy ring & faster cycle.` },
      afterburner: { name: 'TF34-GE-400 Surge Core',   tag: 'MAD BOOM',    desc: (l) => `Lvl ${l+1}: +30% faster MAD Boom charge & +2.2s longer ★ Depth-Charge Pulse.` },
      sweep:       { name: 'MAD Tail-Boom Stabilizer', tag: 'ENDURANCE',   desc: (l) => `Lvl ${l+1}: +14% airspeed, smoother rolls & wider salvage pull.` },
      hull:        { name: 'ASW Pressure Airframe',    tag: 'REPAIR',      desc: () => 'Repairs +35 S-3B Hull immediately and boosts Max Hull by +20.' }
    },
    hangar: {
      engines:         { name: 'TF34-GE-400 Turbofans',  desc: '+10% Airspeed & +15% faster MAD Boom charge per rank.' },
      vulcanCore:      { name: 'Harpoon Fire-Control',   desc: '+18% base sonobuoy mine & anti-ship weapon damage.' },
      titanium:        { name: 'ASW Reinforced Hull',    desc: '+20 starting Max Hull on every launch.' },
      startSidewinder: { name: 'Pre-Arm MK-46 Seekers',  desc: 'Launch already armed with MK-46 homing seekers!' },
      startFlares:     { name: 'Pre-Arm Acoustic Chaff', desc: 'Launch already equipped with automatic decoy bursts!' },
      salvageRig:      { name: 'MAD Anomaly Scanner',    desc: '+25% Loot/EGO magnet pull & higher Salvage drop rates!' }
    }
  },
  x29: {
    inflight: {
      wingman:     { name: 'NASA Dryden Chase Plane',  tag: 'CHASE JET',   desc: (l) => l === 0 ? 'Calls in a Dryden test-range chase jet flying formation.' : `Lvl ${l+1}: +1 Dryden chase wingman (up to 4).` },
      flares:      { name: 'X-Plane Thermal Flares',   tag: 'DEFENSE',     desc: (l) => l === 0 ? 'High-G flare ring clearing incoming fire during snap-drifts.' : `Lvl ${l+1}: Wider flare burst & faster cycle.` },
      afterburner: { name: 'F404-GE-400 Prototype Core',tag: 'UNSTABLE',   desc: (l) => `Lvl ${l+1}: +30% faster Unstable Mach charge & +2.2s longer ★ Hyper-Drift.` },
      sweep:       { name: 'Forward-Swept Canards',    tag: 'DRIFT',       desc: (l) => `Lvl ${l+1}: +14% airspeed, razor snap-drift rolls & wider magnet.` },
      hull:        { name: 'Aeroelastic Carbon Frame', tag: 'REPAIR',      desc: () => 'Repairs +35 X-29A Hull immediately and boosts Max Hull by +20.' }
    },
    hangar: {
      engines:         { name: 'F404 Prototype Burner',  desc: '+10% Airspeed & +15% faster Unstable Mach charge per rank.' },
      vulcanCore:      { name: 'Canard Snap-Gun Core',   desc: '+18% base 360° rotary & high-G missile damage.' },
      titanium:        { name: 'Carbon-Epoxy Airframe',  desc: '+20 starting Max Hull on every launch.' },
      startSidewinder: { name: 'Pre-Arm Off-Boresight 9X',desc: 'Launch already armed with high-G AIM-9X seekers!' },
      startFlares:     { name: 'Pre-Arm X-Plane Flares', desc: 'Launch already equipped with automatic thermal flare bursts!' },
      salvageRig:      { name: 'Dryden Telemetry Rig',   desc: '+25% Loot/EGO magnet pull & higher Salvage drop rates!' }
    }
  },
  ac130: {
    inflight: {
      wingman:     { name: '16th SOS Escort Gunship',  tag: 'GUNSHIP',     desc: (l) => l === 0 ? 'Calls in an armed gunship escort covering your orbit.' : `Lvl ${l+1}: +1 Spectre escort (up to 4).` },
      flares:      { name: 'Angel-Wing Flare Curtain', tag: 'DEFENSE',     desc: (l) => l === 0 ? 'Massive golden flare curtain clearing enemy fire around the gunship.' : `Lvl ${l+1}: Wider Angel-Wing curtain & faster cycle.` },
      afterburner: { name: '4× Allison T56 Overdrive', tag: 'SPECTRE',     desc: (l) => `Lvl ${l+1}: +30% faster Angel of Death charge & +2.2s longer ★ 105mm Barrage.` },
      sweep:       { name: 'Pylon-Turn Stabilizers',   tag: 'ORBIT',       desc: (l) => `Lvl ${l+1}: +14% orbit speed, tighter bank control & wider salvage pull.` },
      hull:        { name: 'Gunship Kevlar Armor Tub', tag: 'ARMOR',       desc: () => 'Repairs +35 AC-130H Armor immediately and boosts Max Hull by +20.' }
    },
    hangar: {
      engines:         { name: '4× Allison T56-A-15s',   desc: '+10% Airspeed & +15% faster Angel of Death charge per rank.' },
      vulcanCore:      { name: '105mm Howitzer Breech',  desc: '+18% base 40mm Bofors & 105mm Howitzer broadside damage.' },
      titanium:        { name: 'Gunship Kevlar Plating', desc: '+20 starting Max Hull on every launch.' },
      startSidewinder: { name: 'Pre-Arm 105mm HE Rack',  desc: 'Launch already loaded with heavy 105mm howitzer shells!' },
      startFlares:     { name: 'Pre-Arm Angel Flares',   desc: 'Launch already equipped with automatic Angel-Wing flare bursts!' },
      salvageRig:      { name: 'ALLTV FLIR Sensor Ball', desc: '+25% Loot/EGO magnet pull & higher Salvage drop rates!' }
    }
  }
};

export const AIRCRAFT = [
  {
    id: 'f14', short: 'F-14A', name: 'F-14A TOMCAT', role: 'AIR-TO-AIR',
    roleColor: 'text-sky-300', cost: 0,
    sprite: 'f14', sweptSprite: 'f14Swept', bellySprite: 'f14Belly',
    hasSwingWings: true, hasAfterburner: true, hasLexVapor: false, hasGroundSplash: false,
    superType: 'inverted', superName: '★ INVERTED', superTag: '★ INVERTED ★', reversesControls: false,
    superBanner: '★ INVERTED - GIVING THEM THE FINGER ★',
    airDmgMult: 1.24, groundDmgMult: 0.92, speedMult: 1.08, turnMult: 1.0,
    hullBonus: 0, fuelMax: 100, abMult: 1.85, abFuelMult: 1.0,
    isGlassCannon: true, speedDmgProfile: { id: 'default_glass_cannon' },
    exhausts: [-6.5, 6.5], exhaustY: 31, exhaustsSwept: [-6.0, 6.0], exhaustYSwept: 33,
    exhaustKind: 'afterburner', trailProfile: 'tomcat_mach',
    desc: '+24% Air-to-Air Dmg • Velocity Kinetic Dmg (surges in Afterburner) • 68° swing-wings on Afterburner.',
    arsenal: {
      vulcan:     { name: 'M61A1 Vulcan 20mm',   icon: 'vulcan', desc: (l) => `Close-In Guns Ring: ${l === 1 ? 'Adds extra 20mm rotary cannon streams & faster fire rate. Only Tomcat weapon able to strafe Hard Deck.' : `Lvl ${l+1}: +1 close-range stream & +16% cyclic rate.`}` },
      sidewinder: { name: 'AIM-9L Sidewinders',  icon: 'sidewinder', desc: (l) => `Stand-Off Munitions (Angels 20 ONLY): Lvl ${l+1} heat-seekers locking airborne bogeys outside the Guns Ring.` },
      sparrow:    { name: 'AIM-7M Sparrow Radar',icon: 'sparrow', desc: (l) => `Stand-Off Munitions (Angels 20 ONLY): Lvl ${l+1} semi-active radar air-to-air missiles with heavy blast splash.` },
      phoenix:    { name: 'AIM-54C Phoenix BVR', icon: 'phoenix', desc: (l) => `Stand-Off Munitions (Angels 20 ONLY): Lvl ${l+1} long-range multi-target Phoenix air-to-air splash salvos.` }
    }
  },
  {
    id: 'f18', short: 'F/A-18C', name: 'F/A-18C HORNET', role: 'HYBRID AGM',
    roleColor: 'text-amber-300', cost: 220,
    sprite: 'f18', sweptSprite: null, bellySprite: null,
    hasSwingWings: false, hasAfterburner: true, hasLexVapor: true, hasGroundSplash: false,
    superType: 'amraam', superName: '★ ALPHA STRIKE', superTag: '★ ALPHA STRIKE ★', reversesControls: false,
    superBanner: '★ HORNET ALPHA STRIKE! AMRAAM + AGM SALVO! ★',
    airDmgMult: 1.05, groundDmgMult: 1.22, speedMult: 1.02, turnMult: 1.28,
    hullBonus: 15, fuelMax: 108, abMult: 1.78, abFuelMult: 0.85,
    exhausts: [-3.5, 3.5], exhaustY: 31, exhaustKind: 'afterburner', trailProfile: 'hornet_mach',
    desc: '+22% Hard Deck Gun Dmg • Dual-altitude AGM/AAM Munitions • Razor-sharp agility & 15% better fuel economy.',
    arsenal: {
      vulcan:     { name: 'M61A2 20mm Strike Gun',     icon: 'vulcan', desc: (l) => `Close-In Guns Ring: Lvl ${l+1} rapid nose cannon tuned for +22% Hard Deck surface bite.` },
      sidewinder: { name: 'AIM-9X / Zuni Dual-Mode',   icon: 'sidewinder', desc: (l) => `Stand-Off Munitions (Current Altitude): Lvl ${l+1} agile seekers hitting Angels 20 OR Hard Deck.` },
      sparrow:    { name: 'AGM-65 Maverick / AMRAAM',  icon: 'sparrow', desc: (l) => `Stand-Off Munitions (Cross-Altitude): Lvl ${l+1} smart AGM/AAM targeting the opposite plane automatically.` },
      phoenix:    { name: 'Mk-83 JDAM / AGM-88 HARM',  icon: 'phoenix', desc: (l) => `Stand-Off Munitions (Dual-Altitude Heavy): Lvl ${l+1} high-blast strike bombs & HARMs (+25% vs Hard Deck).` }
    }
  },
  {
    id: 'a6', short: 'A-6E', name: 'A-6E INTRUDER', role: 'AIR-TO-GROUND',
    roleColor: 'text-emerald-300', cost: 280,
    sprite: 'a6', sweptSprite: null, bellySprite: null,
    hasSwingWings: false, hasAfterburner: false, hasLexVapor: false, hasGroundSplash: true,
    superType: 'carpetBomb', superName: '★ CARPET BOMB', superTag: '★ IRON HAND ★', reversesControls: false,
    superBanner: '★ IRON HAND CARPET BOMB — BOMBS AWAY! ★',
    airDmgMult: 0.90, groundDmgMult: 1.55, speedMult: 0.92, turnMult: 0.94,
    hullBonus: 95, fuelMax: 145, armorMitigation: 0.25, hullRegenPerSec: 1.8, abMult: 1.55, abFuelMult: 0.70,
    exhausts: [-6.4, 6.4], exhaustY: 17, exhaustKind: 'subsonic', trailProfile: 'intruder_wash',
    desc: 'FLYING TANK: +95 Hull • -25% Incoming Dmg • Auto-Armor Regen • +55% Hard Deck Dmg & HE Splash!',
    arsenal: {
      vulcan:     { name: 'Mk-4 20mm Gun Pods',  icon: 'vulcan', desc: (l) => `Close-In Guns Ring: Lvl ${l+1} twin underwing explosive HE cannon pods with ground splash.` },
      sidewinder: { name: 'Zuni 5" Rocket Pods', icon: 'sidewinder', desc: (l) => `Stand-Off Missiles Ring: Lvl ${l+1} high-explosive stand-off rocket salvos outside Guns Ring.` },
      sparrow:    { name: 'AGM-65 Maverick',     icon: 'sparrow', desc: (l) => `Stand-Off Missiles Ring: Lvl ${l+1} precision cross-plane armor & ship killer missiles.` },
      phoenix:    { name: 'AGM-84 Harpoon',      icon: 'phoenix', desc: (l) => `Stand-Off Missiles Ring: Lvl ${l+1} massive anti-ship & bunker-buster splash missiles.` }
    }
  },
  {
    id: 'f35', short: 'F-35B', name: 'F-35B LIGHTNING II', role: 'STEALTH VTOL',
    roleColor: 'text-cyan-300', cost: 420,
    sprite: 'f35', sweptSprite: null, bellySprite: null,
    hasSwingWings: false, hasAfterburner: true, hasLexVapor: true, hasGroundSplash: false,
    superType: 'vtolBlossom', superName: '★ VTOL BLOSSOM', superTag: '★ DEATH BLOSSOM ★', reversesControls: false,
    superBanner: '★ VTOL HOVER LOCKED — 360° DEATH BLOSSOM ENGAGED! ★',
    airDmgMult: 1.22, groundDmgMult: 1.28, speedMult: 1.06, turnMult: 1.18,
    hullBonus: 55, fuelMax: 125, armorMitigation: 0.12, abMult: 1.80, abFuelMult: 0.90,
    exhausts: [0], exhaustY: 30, exhaustKind: 'afterburner', trailProfile: 'lightning_mach',
    desc: 'STEALTH ALL-ROUNDER: +22% Air & +28% Ground Dmg • -12% Stealth Mitigation • ★ VTOL Hover 360° Death Blossom Laser!',
    arsenal: {
      vulcan:     { name: 'GAU-22/A 25mm Stealth', icon: 'vulcan', desc: (l) => `Close-In Guns Ring: Lvl ${l+1} internal-bay 25mm stealth rotary cannon streams.` },
      sidewinder: { name: 'AIM-9X Block II',       icon: 'sidewinder', desc: (l) => `Stand-Off Missiles Ring: Lvl ${l+1} lock-after-launch internal bay Fox 2 seekers.` },
      sparrow:    { name: 'AIM-120D AMRAAM',       icon: 'sparrow', desc: (l) => `Stand-Off Missiles Ring: Lvl ${l+1} long-range cross-plane Fox 3 active-radar missiles.` },
      phoenix:    { name: 'JSM Stealth Strike',    icon: 'phoenix', desc: (l) => `Stand-Off Missiles Ring: Lvl ${l+1} Joint Strike anti-ship & bunker-buster splash missiles.` }
    }
  },
  {
    id: 'f22', short: 'F-22A', name: 'F-22A RAPTOR', role: 'GLASS CANNON',
    roleColor: 'text-fuchsia-300', cost: 580,
    sprite: 'f22', sweptSprite: null, bellySprite: null,
    hasSwingWings: false, hasAfterburner: true, hasLexVapor: true, hasGroundSplash: false,
    superType: 'raptorApex', superName: '★ SUPERCRUISE', superTag: '★ APEX RAPTOR ★', reversesControls: false,
    superBanner: '★ F-22A SUPERCRUISE — 6-TARGET STEALTH ALPHA! ★',
    airDmgMult: 1.65, groundDmgMult: 1.15, speedMult: 1.24, turnMult: 1.32,
    hullBonus: -30, fuelMax: 115, armorMitigation: -0.25, abMult: 2.15, abFuelMult: 1.05,
    isGlassCannon: true, speedDmgProfile: { id: 'default_glass_cannon' },
    exhausts: [-4.2, 4.2], exhaustY: 29, exhaustKind: 'afterburner', trailProfile: 'raptor_plasma',
    desc: 'EXTREME GLASS CANNON: +65% Air Dmg • Velocity Kinetic Dmg (huge Afterburner surge) • Fragile (-30 Hull, +25% Dmg Taken)!',
    arsenal: {
      vulcan:     { name: 'M61A2 Apex 20mm',     icon: 'vulcan', desc: (l) => `Close-In Guns Ring: Lvl ${l+1} blazing hyper-velocity internal stealth rotary streams.` },
      sidewinder: { name: 'AIM-9X Block III',    icon: 'sidewinder', desc: (l) => `Stand-Off Missiles Ring: Lvl ${l+1} ultra-agile high-G side-bay Fox 2 seekers.` },
      sparrow:    { name: 'AIM-260 JATM Fox 3',  icon: 'sparrow', desc: (l) => `Stand-Off Missiles Ring: Lvl ${l+1} classified ultra-long-range cross-plane BVR killers.` },
      phoenix:    { name: 'AIM-260X Heavy BVR',  icon: 'phoenix', desc: (l) => `Stand-Off Missiles Ring: Lvl ${l+1} devastating multi-target stealth BVR splash salvos.` }
    }
  },
  {
    id: 'ea6b', short: 'EA-6B', name: 'EA-6B PROWLER', role: 'EW JAMMER',
    roleColor: 'text-violet-300', cost: 340,
    sprite: 'ea6b', sweptSprite: null, bellySprite: null,
    hasSwingWings: false, hasAfterburner: false, hasLexVapor: false, hasGroundSplash: false,
    hasEwJammer: true,
    superType: 'empBlackout', superName: '★ BLACKOUT', superTag: '★ ALQ-99 EMP ★', reversesControls: false,
    superBanner: '★ ALQ-99 TOTAL BLACKOUT — ENEMY RADAR & WEAPONS JAMMED! ★',
    airDmgMult: 1.04, groundDmgMult: 1.15, speedMult: 0.96, turnMult: 1.06,
    hullBonus: 45, fuelMax: 132, armorMitigation: 0.14, abMult: 1.62, abFuelMult: 0.80,
    exhausts: [-6.0, 6.0], exhaustY: 18, exhaustKind: 'subsonic', trailProfile: 'prowler_ew',
    desc: 'EW CONTROLLER: ALQ-99 Jamming Aura slows nearby bullets 28% • Chain-Arc EMP hits • ★ Total Blackout freezes enemy fire!',
    arsenal: {
      vulcan:     { name: 'ALQ-99 EMP Pulse Pods', icon: 'vulcan', desc: (l) => `Close-In EW Ring: Lvl ${l+1} high-voltage EMP burst pods with chain-arc lightning.` },
      sidewinder: { name: 'AGM-88 HARM Seeker',    icon: 'sidewinder', desc: (l) => `Stand-Off Ring: Lvl ${l+1} anti-radiation seekers locking active enemy radars.` },
      sparrow:    { name: 'Shrike Cross-Plane EW', icon: 'sparrow', desc: (l) => `Stand-Off Ring: Lvl ${l+1} dual-band cross-plane EW missiles hitting EITHER altitude.` },
      phoenix:    { name: 'Blackout Storm Pods',   icon: 'phoenix', desc: (l) => `Stand-Off Ring: Lvl ${l+1} wide-radius EMP splash pods scrambling swarms & bosses.` }
    }
  },
  {
    id: 'sr71', short: 'SR-71A', name: 'SR-71A BLACKBIRD', role: 'MACH 3.2 SNIPER',
    roleColor: 'text-indigo-300', cost: 680,
    sprite: 'sr71', sweptSprite: null, bellySprite: null,
    hasSwingWings: false, hasAfterburner: true, hasLexVapor: true, hasGroundSplash: false,
    hasSonicWake: true,
    superType: 'sonicBoom', superName: '★ MACH 3.5 BOOM', superTag: '★ BLACKBIRD ★', reversesControls: false,
    superBanner: '★ MACH 3.5 SONIC BOOM — ORBITAL RECON STRIKE ENGAGED! ★',
    airDmgMult: 1.38, groundDmgMult: 1.25, speedMult: 1.38, turnMult: 0.72,
    hullBonus: 10, fuelMax: 155, armorMitigation: 0.05, abMult: 2.35, abFuelMult: 0.85,
    isGlassCannon: true, speedDmgProfile: { id: 'default_glass_cannon' },
    exhausts: [-12.2, 12.2], exhaustY: 29, exhaustKind: 'afterburner', trailProfile: 'blackbird_ramjet',
    desc: 'MACH 3.2 JOUSTER: Sweeping wide turns • Velocity Kinetic Dmg (massive Mach-3 Afterburner surge) • Sonic-Boom Wake • ★ Orbital Recon Strike!',
    arsenal: {
      vulcan:     { name: 'Recon Laser Designator', icon: 'vulcan', desc: (l) => `Close-In Beam: Lvl ${l+1} razor-straight Mach-3 kinetic sniper beams.` },
      sidewinder: { name: 'AIM-47 Falcon Spear',    icon: 'sidewinder', desc: (l) => `Stand-Off Ring: Lvl ${l+1} hyper-velocity long-range Mach-4 intercept spears.` },
      sparrow:    { name: 'Orbital Target Painter', icon: 'sparrow', desc: (l) => `Stand-Off Ring: Lvl ${l+1} cross-plane orbital laser designators hitting EITHER altitude.` },
      phoenix:    { name: 'OXCART Orbital Barrage', icon: 'phoenix', desc: (l) => `Stand-Off Ring: Lvl ${l+1} devastating supersonic shockwave & satellite strike salvos.` }
    }
  },
  {
    id: 's4', short: 'S-4 UFO', name: 'S-4 "LENTICULAR"', role: 'ELEMENT-115',
    roleColor: 'text-emerald-300', cost: 999,
    sprite: 's4saucer', sweptSprite: null, bellySprite: null,
    hasSwingWings: false, hasAfterburner: true, hasLexVapor: false, hasGroundSplash: true,
    superType: 'singularity', superName: '★ SINGULARITY', superTag: '★ ELEMENT-115 ★', reversesControls: false,
    superBanner: '★ ELEMENT-115 GRAVITY SINGULARITY — OMICRON MODE! ★',
    airDmgMult: 1.48, groundDmgMult: 1.48, speedMult: 1.30, turnMult: 1.48,
    hullBonus: 80, fuelMax: 160, armorMitigation: 0.20, hullRegenPerSec: 1.5, abMult: 2.25, abFuelMult: 0.65,
    exhausts: [], exhaustY: 6, exhaustKind: 'gravitic', trailProfile: 'element115_wake',
    desc: 'AREA 51 TEST ARTICLE: Zero-Inertia Gravity Drive • +48% All Dmg • +80 Shield • ★ Element-115 Singularity Super!',
    arsenal: {
      vulcan:     { name: 'Gravity-A Energy Beam',  icon: 'vulcan', desc: (l) => `Close-In Emitter: Lvl ${l+1} zero-recoil Element-115 cyan-emerald directed energy beams.` },
      sidewinder: { name: 'Foo-Fighter Orbs',       icon: 'sidewinder', desc: (l) => `Subspace Ring: Lvl ${l+1} homing extraterrestrial emerald-cyan plasma orbs.` },
      sparrow:    { name: 'Tachyon Phase-Lances',   icon: 'sparrow', desc: (l) => `Subspace Ring: Lvl ${l+1} cross-plane alien phase-lances hitting EITHER altitude.` },
      phoenix:    { name: 'Dark-Matter Singularity',icon: 'phoenix', desc: (l) => `Subspace Ring: Lvl ${l+1} violet-emerald antimatter gravity-well splash bombs.` }
    }
  },
  {
    id: 'e2c', short: 'E-2C', name: 'E-2C HAWKEYE', role: 'SECRET • AWACS',
    roleColor: 'text-cyan-300', cost: 750, isSecretBonus: true,
    sprite: 'e2c', sweptSprite: null, bellySprite: null,
    hasSwingWings: false, hasAfterburner: false, hasLexVapor: false, hasGroundSplash: false,
    hasAwacsAura: true, bonusWingmen: 2,
    superType: 'alphaStrike', superName: '★ ALPHA STRIKE', superTag: '★ HAWKEYE ★', reversesControls: false,
    superBanner: '★ AWACS ALPHA STRIKE — CARRIER FLEET BARRAGE INBOUND! ★',
    airDmgMult: 1.25, groundDmgMult: 1.25, speedMult: 0.90, turnMult: 0.96,
    hullBonus: 55, fuelMax: 170, armorMitigation: 0.14, abMult: 1.55, abFuelMult: 0.72,
    exhausts: [-13.5, 13.5], exhaustY: 0, exhaustKind: 'propwash', trailProfile: 'turboprop_vortex',
    desc: 'SECRET BONUS • FLEET QUARTERBACK: Spinning AWACS Radar Aura (+25% Dmg) • Starts with +2 CAP Escorts • ★ Carrier Alpha Strike Super!',
    arsenal: {
      vulcan:     { name: 'CAP Data-Link Turrets',    icon: 'vulcan', desc: (l) => `Close-In Link: Lvl ${l+1} radar-guided defensive tracers painting targets.` },
      sidewinder: { name: 'Escort Fox-Two Relay',     icon: 'sidewinder', desc: (l) => `Stand-Off Ring: Lvl ${l+1} vectored Sidewinder volleys from CAP escorts.` },
      sparrow:    { name: 'APS-138 Cross-Lock',       icon: 'sparrow', desc: (l) => `Stand-Off Ring: Lvl ${l+1} long-range AWACS radar beams across both planes.` },
      phoenix:    { name: 'Carrier Tomahawk Salvo',   icon: 'phoenix', desc: (l) => `Stand-Off Ring: Lvl ${l+1} off-axis fleet missile strikes on painted targets.` }
    }
  },
  {
    id: 's3b', short: 'S-3B', name: 'S-3B VIKING', role: 'SECRET • WAR HOOVER',
    roleColor: 'text-sky-300', cost: 780, isSecretBonus: true,
    sprite: 's3b', sweptSprite: null, bellySprite: null,
    hasSwingWings: false, hasAfterburner: false, hasLexVapor: false, hasGroundSplash: true,
    hasSonobuoyMines: true,
    superType: 'madBoom', superName: '★ MAD BOOM', superTag: '★ WAR HOOVER ★', reversesControls: false,
    superBanner: '★ MAGNETIC ANOMALY PULSE — CLUSTER DEPTH-CHARGE BARRAGE! ★',
    airDmgMult: 1.12, groundDmgMult: 1.45, speedMult: 0.98, turnMult: 1.06,
    hullBonus: 45, fuelMax: 185, armorMitigation: 0.12, abMult: 1.68, abFuelMult: 0.65,
    exhausts: [-11.2, 11.2], exhaustY: 6, exhaustKind: 'subsonic', trailProfile: 'viking_bypass',
    desc: 'SECRET BONUS • SUB-HUNTER: Massive 185 JP-5 Endurance • Drops Trailing Sonobuoy Shock-Mines • +45% Naval/Surface Dmg • ★ MAD Boom!',
    arsenal: {
      vulcan:     { name: 'AGM-84 Harpoon Rack',      icon: 'vulcan', desc: (l) => `Close-In Strike: Lvl ${l+1} heavy anti-ship cannon & acoustic mine drops.` },
      sidewinder: { name: 'MK-46 Homing Torpedoes',   icon: 'sidewinder', desc: (l) => `Stand-Off Ring: Lvl ${l+1} relentless lock-on seekers.` },
      sparrow:    { name: 'Maverick IR Seekers',      icon: 'sparrow', desc: (l) => `Stand-Off Ring: Lvl ${l+1} cross-plane anti-surface/air precision missiles.` },
      phoenix:    { name: 'Harpoon Fleet Killers',    icon: 'phoenix', desc: (l) => `Stand-Off Ring: Lvl ${l+1} massive explosive anti-ship salvoes.` }
    }
  },
  {
    id: 'x29', short: 'X-29A', name: 'GRUMMAN X-29A', role: 'SECRET • DRIFTER',
    roleColor: 'text-rose-300', cost: 840, isSecretBonus: true,
    sprite: 'x29', sweptSprite: null, bellySprite: null,
    hasSwingWings: false, hasAfterburner: true, hasLexVapor: true, hasGroundSplash: false,
    hasDriftSnap: true,
    superType: 'unstableMach', superName: '★ UNSTABLE MACH', superTag: '★ X-29A DRIFT ★', reversesControls: false,
    superBanner: '★ FORWARD-SWEPT UNSTABLE MACH — 360° HYPER-DRIFT ENGAGED! ★',
    airDmgMult: 1.38, groundDmgMult: 1.18, speedMult: 1.24, turnMult: 1.55,
    hullBonus: -10, fuelMax: 120, armorMitigation: 0.04, abMult: 2.15, abFuelMult: 0.85,
    isGlassCannon: true, speedDmgProfile: { id: 'default_glass_cannon' },
    exhausts: [0], exhaustY: 32, exhaustKind: 'afterburner', trailProfile: 'x29_drift',
    desc: 'SECRET BONUS • FORWARD-SWEPT GLASS CANNON: +55% Turn Rate • Velocity Kinetic Dmg (huge Afterburner surge) • Wide-Arc Drift Guns • ★ Unstable Mach!',
    arsenal: {
      vulcan:     { name: '360° Canard Snap-Guns',    icon: 'vulcan', desc: (l) => `Close-In Drift: Lvl ${l+1} hyper-agile wide-arc rotary bursts.` },
      sidewinder: { name: 'High-Off-Boresight AIM-9X',icon: 'sidewinder', desc: (l) => `Stand-Off Ring: Lvl ${l+1} snap-turning high-G heat-seekers.` },
      sparrow:    { name: 'Vector-Snap Sparrows',     icon: 'sparrow', desc: (l) => `Stand-Off Ring: Lvl ${l+1} rapid cross-plane intercept missiles.` },
      phoenix:    { name: 'X-Plane Mach Lance',       icon: 'phoenix', desc: (l) => `Stand-Off Ring: Lvl ${l+1} blazing supersonic piercing salvos.` }
    }
  },
  {
    id: 'ac130', short: 'AC-130H', name: 'AC-130H SPECTRE', role: 'SECRET • GUNSHIP',
    roleColor: 'text-amber-300', cost: 920, isSecretBonus: true,
    sprite: 'ac130', sweptSprite: null, bellySprite: null,
    hasSwingWings: false, hasAfterburner: false, hasLexVapor: false, hasGroundSplash: true,
    hasBroadsideGuns: true,
    superType: 'angelOfDeath', superName: '★ ANGEL OF DEATH', superTag: '★ SPECTRE ★', reversesControls: false,
    superBanner: '★ ANGEL OF DEATH — FLARE CURTAIN & 105MM HOWITZER BARRAGE! ★',
    airDmgMult: 1.32, groundDmgMult: 1.55, speedMult: 0.78, turnMult: 0.84,
    hullBonus: 120, fuelMax: 190, armorMitigation: 0.24, abMult: 1.45, abFuelMult: 0.70,
    exhausts: [-24.5, -14.0, 14.0, 24.5], exhaustY: -1, exhaustKind: 'propwash', trailProfile: 'gunship_propwash',
    desc: 'SECRET BONUS • HEAVY GUNSHIP: +120 Armor Hull • Port-Side 40mm Bofors & 105mm Howitzer Broadside Artillery • ★ Angel of Death Flare Curtain!',
    arsenal: {
      vulcan:     { name: 'Port 40mm Bofors Cannon',  icon: 'vulcan', desc: (l) => `Broadside Auto: Lvl ${l+1} explosive 40mm flak bursts on both planes.` },
      sidewinder: { name: '105mm Howitzer Shells',    icon: 'sidewinder', desc: (l) => `Heavy Artillery: Lvl ${l+1} massive splash-damage howitzer rounds.` },
      sparrow:    { name: 'Twin 20mm Vulcan Pods',    icon: 'sparrow', desc: (l) => `Cross-Plane Fire: Lvl ${l+1} relentless twin rotary cannon streams.` },
      phoenix:    { name: 'Spectre Saturation Strike',icon: 'phoenix', desc: (l) => `Full Broadside: Lvl ${l+1} devastating orbital-grade gunship shells.` }
    }
  }
];

export const AIRCRAFT_TREES = {
  f14: {
    guns: [
      { id: 'g1_rotary', tier: 1, name: 'M61A1 6-Barrel Rotary', icon: 'vulcan', cr: 0, prt: 0, req: [], freeDefault: true, desc: 'Stock 20mm nose rotary cannon — modest single tracer for close-in dogfights.' },
      { id: 'g2_cyclic', tier: 2, branch: true, name: '6,000 RPM Hydraulic Drive', icon: 'vulcan', cr: 65, prt: 1, req: ['g1_rotary'], desc: '+20% Vulcan cyclic fire rate, +14% cannon dmg & rapid golden muzzle bursts.' },
      { id: 'g2_tcs',    tier: 2, branch: true, name: 'AN/AXX-1 TCS Optical Lock', icon: 'scanner', cr: 65, prt: 1, req: ['g1_rotary'], desc: '+26% Guns Ring reach & every 4th burst fires a blazing 2.2× Optical CRIT beam!' },
      { id: 'g3_du',     tier: 3, branch: true, name: 'PGU-28/B SAPHEI Rounds', icon: 'vulcan', cr: 115, prt: 2, reqAny: ['g2_cyclic', 'g2_tcs'], desc: '+26% gun dmg, +35% vs Bosses & explosive 20mm fiery flak splash on every hit!' },
      { id: 'g3_hud',    tier: 3, branch: true, name: 'AN/AVG-12 Lead HUD Sweep', icon: 'vulcan', cr: 115, prt: 2, reqAny: ['g2_cyclic', 'g2_tcs'], desc: 'Each 20mm burst arcs an electric cyan chain-shot to a nearby bogey (65% dmg)!' },
      { id: 'g4_twin',   tier: 4, name: 'Dual-Feed 675-Rd Drum', icon: 'vulcan', cr: 175, prt: 3, reqAny: ['g3_du', 'g3_hud'], desc: 'Launch with +2 permanent Vulcan ranks & +1 simultaneous target stream!' },
      { id: 'g5_overdrive', tier: 5, name: 'TF30 Bleed-Air Gun Overclock', icon: 'afterburner', cr: 250, prt: 4, req: ['g4_twin'], desc: 'SNOWBALL: Gun splashes stack +5% ROF & +6% dmg (max 12×) into white-hot plasma beams!' }
    ],
    missiles: [
      { id: 'm1_sidewinder', tier: 1, branch: true, name: 'AIM-9L Sidewinder (Fox 2)', icon: 'sidewinder', cr: 100, prt: 1, req: [], desc: 'Angels 20 ONLY: all-aspect heat-seeking air-to-air missile locking airborne bogeys outside Guns Ring.' },
      { id: 'm1_sparrow',    tier: 1, branch: true, name: 'AIM-7M Sparrow (Fox 1)', icon: 'sparrow', cr: 100, prt: 1, req: [], desc: 'Angels 20 ONLY: semi-active radar air-to-air missile delivering heavy mid-range shockwave blasts.' },
      { id: 'm2_seam',       tier: 2, branch: true, name: 'SEAM Off-Boresight Seeker', icon: 'sidewinder', cr: 130, prt: 2, reqAny: ['m1_sidewinder', 'm1_sparrow'], desc: '+1 fitted munition rank, +18% dmg & +38% blazing amber high-G seeker speed!' },
      { id: 'm2_tws',        tier: 2, branch: true, name: 'AN/AWG-9 Track-While-Scan', icon: 'scanner', cr: 130, prt: 2, reqAny: ['m1_sidewinder', 'm1_sparrow'], desc: '+1 extra missile per Sidewinder & Sparrow salvo, +25% range & radar lock rings!' },
      { id: 'm3_phoenix',    tier: 3, name: 'AIM-54C Phoenix BVR', icon: 'phoenix', cr: 195, prt: 3, reqAny: ['m2_seam', 'm2_tws'], desc: 'Angels 20 ONLY: launch armed with Tomcat signature long-range multi-target Phoenix BVR salvos!' },
      { id: 'm4_pallet',     tier: 4, branch: true, name: '6-Rail Belly Pallet Saturation', icon: 'phoenix', cr: 235, prt: 3, req: ['m3_phoenix'], desc: '+1 Phoenix per salvo, +24% double-ring shockwave & splits into homing air-to-air sub-seekers!' },
      { id: 'm4_ripple',     tier: 4, branch: true, name: 'RIO "Ripple Fire" Bus', icon: 'sparrow', cr: 235, prt: 3, req: ['m3_phoenix'], desc: 'SNOWBALL: -25% all munition CDs & every munition kill pulses radar + shaves CD!' },
      { id: 'm5_sixshooter', tier: 5, name: 'AWG-9 "Six-Shooter" Alpha', icon: 'phoenix', cr: 310, prt: 5, reqAny: ['m4_pallet', 'm4_ripple'], desc: 'CAPSTONE: +2 ranks to ALL munitions, +30% dmg & free Golden Phoenix air-to-air barrage!' }
    ]
  },
  f18: {
    guns: [
      { id: 'h_g1_m61a2',      tier: 1, name: 'M61A2 Lightweight 20mm', icon: 'vulcan', cr: 0, prt: 0, req: [], freeDefault: true, desc: 'Stock Hornet nose cannon — balanced hybrid fire for both Air & Hard Deck targets.' },
      { id: 'h_g2_highalpha',  tier: 2, branch: true, name: 'LEX High-Alpha Strafe', icon: 'sweep', cr: 65, prt: 1, req: ['h_g1_m61a2'], desc: '+22% gun ROF, +16% dmg & crisp teal-gold twin high-alpha tracers.' },
      { id: 'h_g2_flir',       tier: 2, branch: true, name: 'AN/AAS-38 NITE Hawk FLIR', icon: 'scanner', cr: 65, prt: 1, req: ['h_g1_m61a2'], desc: '+26% gun reach & every 3rd burst lases an opposite-plane target with a green FLIR strike!' },
      { id: 'h_g3_he',         tier: 3, branch: true, name: 'Mk-20 Rockeye 20mm HE', icon: 'vulcan', cr: 115, prt: 2, reqAny: ['h_g2_highalpha', 'h_g2_flir'], desc: '+24% gun dmg, +40% vs Hard Deck armor/ships & 54px dual-plane frag bursts!' },
      { id: 'h_g3_jhmcs',      tier: 3, branch: true, name: 'JHMCS Helmet Cueing Sight', icon: 'scanner', cr: 115, prt: 2, reqAny: ['h_g2_highalpha', 'h_g2_flir'], desc: 'Off-boresight snap-shots chain emerald-cyan beams to +2 extra targets simultaneously!' },
      { id: 'h_g4_twin_pod',   tier: 4, name: 'Twin Wing-Root Gun Synchro', icon: 'vulcan', cr: 175, prt: 3, reqAny: ['h_g3_he', 'h_g3_jhmcs'], desc: 'Launch with +2 permanent M61A2 ranks & +1 simultaneous gun stream!' },
      { id: 'h_g5_superhornet',tier: 5, name: 'F404-GE-402 "Afterburn" Overdrive', icon: 'afterburner', cr: 250, prt: 4, req: ['h_g4_twin_pod'], desc: 'SNOWBALL: Gun splashes stack +5% ROF & +6% dmg (max 12×) + restore +2% fuel per kill!' }
    ],
    missiles: [
      { id: 'h_m1_aim9x',      tier: 1, branch: true, name: 'AIM-9X / Zuni Dual-Mode', icon: 'sidewinder', cr: 100, prt: 1, req: [], desc: 'Dual-plane munitions locking targets on your current altitude (Angels 20 OR Hard Deck) outside Guns Ring.' },
      { id: 'h_m1_amraam',     tier: 1, branch: true, name: 'AGM-65 Maverick / AMRAAM', icon: 'sparrow', cr: 100, prt: 1, req: [], desc: 'Smart cross-plane munitions: drops Mavericks onto Hard Deck ships while high, or fires AMRAAMs upward while low.' },
      { id: 'h_m2_apg73',      tier: 2, branch: true, name: 'AN/APG-73 Multi-Mode Radar', icon: 'scanner', cr: 130, prt: 2, reqAny: ['h_m1_aim9x', 'h_m1_amraam'], desc: '+1 fitted munition rank, +20% dmg, +35% speed & +30% vs Hard Deck armor & ships!' },
      { id: 'h_m2_datalink',   tier: 2, branch: true, name: 'Link-16 Tactical Datalink', icon: 'sparrow', cr: 130, prt: 2, reqAny: ['h_m1_aim9x', 'h_m1_amraam'], desc: '+1 extra munition per salvo, +28% lock range & cyan Link-16 diamond lock rings!' },
      { id: 'h_m3_harm',       tier: 3, name: 'Mk-83 JDAM / AGM-88 HARM', icon: 'phoenix', cr: 195, prt: 3, reqAny: ['h_m2_apg73', 'h_m2_datalink'], desc: 'Launch armed with heavy dual-altitude JDAM & HARM stand-off strike blasts (+25% vs Hard Deck)!' },
      { id: 'h_m4_jsow',       tier: 4, branch: true, name: 'AGM-154 JSOW Cluster Bus', icon: 'phoenix', cr: 235, prt: 3, req: ['h_m3_harm'], desc: '+1 heavy strike per salvo, +24% blast radius & splits into dual-plane cluster sub-munitions!' },
      { id: 'h_m4_wildweasel', tier: 4, branch: true, name: 'SEAD "Magnum" Rapid Bus', icon: 'sidewinder', cr: 235, prt: 3, req: ['h_m3_harm'], desc: 'SNOWBALL: -25% all munition CDs & every munition kill pulses emerald SEAD to shave cooldowns!' },
      { id: 'h_m5_strikegroup',tier: 5, name: 'CVW-14 "Alpha Strike" Package', icon: 'phoenix', cr: 310, prt: 5, reqAny: ['h_m4_jsow', 'h_m4_wildweasel'], desc: 'CAPSTONE: +2 ranks to ALL munitions, +30% dmg & free dual-plane AMRAAM + AGM Storm!' }
    ]
  },
  a6: {
    guns: [
      { id: 'a_g1_mk4',          tier: 1, name: 'Mk-4 Mod 0 20mm Gun Pods', icon: 'vulcan', cr: 0, prt: 0, req: [], freeDefault: true, desc: 'Stock twin underwing heavy cannon pods — rugged HE bursts with built-in ground splash.' },
      { id: 'a_g2_heavybarrels', tier: 2, branch: true, name: 'Chrome-Lined Heavy Barrels', icon: 'vulcan', cr: 65, prt: 1, req: ['a_g1_mk4'], desc: '+22% pod ROF, +18% dmg & dense molten-amber twin tracer streams.' },
      { id: 'a_g2_trams',        tier: 2, branch: true, name: 'TRAM Laser Targeter Turret', icon: 'scanner', cr: 65, prt: 1, req: ['a_g1_mk4'], desc: '+28% gun reach & every 3rd burst lases an opposite-plane target with a heavy laser strike!' },
      { id: 'a_g3_napalm',       tier: 3, branch: true, name: 'Mk-77 Incendiary HE Shells', icon: 'vulcan', cr: 115, prt: 2, reqAny: ['a_g2_heavybarrels', 'a_g2_trams'], desc: '+28% gun dmg, +50% vs Hard Deck armor/bosses & massive 68px fiery HE flak splash!' },
      { id: 'a_g3_cbu',          tier: 3, branch: true, name: 'CBU-59 APAM Cluster Pods', icon: 'flares', cr: 115, prt: 2, reqAny: ['a_g2_heavybarrels', 'a_g2_trams'], desc: 'Each cannon burst scatters cluster bomblet shrapnel chaining to +2 extra enemies!' },
      { id: 'a_g4_quadpods',     tier: 4, name: 'Quad-Pylon Gunship Mounts', icon: 'vulcan', cr: 175, prt: 3, reqAny: ['a_g3_napalm', 'a_g3_cbu'], desc: 'Launch with +2 permanent Mk-4 Gun Pod ranks & +1 simultaneous heavy cannon stream!' },
      { id: 'a_g5_ironhand',     tier: 5, name: 'J52-P-8B "Iron Hand" Juggernaut', icon: 'hull', cr: 250, prt: 4, req: ['a_g4_quadpods'], desc: 'TANK SNOWBALL: Gun kills stack +5% ROF & +6% dmg (max 12×) AND repair +2.5 Hull HP per kill!' }
    ],
    missiles: [
      { id: 'a_m1_zuni',        tier: 1, branch: true, name: 'Zuni 5" Folding-Fin Rockets', icon: 'sidewinder', cr: 100, prt: 1, req: [], desc: 'Heavy unguided-to-laser high-explosive salvo rockets pounding targets outside Guns Ring.' },
      { id: 'a_m1_maverick',    tier: 1, branch: true, name: 'AGM-65E Laser Maverick', icon: 'sparrow', cr: 100, prt: 1, req: [], desc: 'Heavy cross-plane armor & bunker-killer missiles locking EITHER altitude automatically.' },
      { id: 'a_m2_diane',       tier: 2, branch: true, name: 'DIANE All-Weather Attack Radar', icon: 'scanner', cr: 130, prt: 2, reqAny: ['a_m1_zuni', 'a_m1_maverick'], desc: '+1 fitted missile rank, +22% dmg, +35% speed & +40% vs Hard Deck armor & surface bosses!' },
      { id: 'a_m2_mer',         tier: 2, branch: true, name: 'MER-6 Multiple Ejector Racks', icon: 'sparrow', cr: 130, prt: 2, reqAny: ['a_m1_zuni', 'a_m1_maverick'], desc: '+1 extra rocket/missile per salvo, +26% stand-off reach & amber bomber lock rings!' },
      { id: 'a_m3_harpoon',     tier: 3, name: 'AGM-84D Harpoon Anti-Ship', icon: 'phoenix', cr: 195, prt: 3, reqAny: ['a_m2_diane', 'a_m2_mer'], desc: 'Launch armed with massive bunker-buster & capital-ship Harpoon splash missiles!' },
      { id: 'a_m4_walleye',     tier: 4, branch: true, name: 'AGM-62 Walleye II Glide Cluster', icon: 'phoenix', cr: 235, prt: 3, req: ['a_m3_harpoon'], desc: '+2 Harpoons per salvo, +40% blast radius & splits into 3 homing cluster sub-munitions!' },
      { id: 'a_m4_sead',        tier: 4, branch: true, name: 'VA-115 "Bunker Buster" Bus', icon: 'hull', cr: 235, prt: 3, req: ['a_m3_harpoon'], desc: 'TANK SNOWBALL: -25% all missile CDs, -0.35s CD & +1.5 Hull repair on every missile kill!' },
      { id: 'a_m5_alphastrike', tier: 5, name: 'All-Weather "Iron Hand" Armada', icon: 'phoenix', cr: 310, prt: 5, reqAny: ['a_m4_walleye', 'a_m4_sead'], desc: 'CAPSTONE: +2 ranks to ALL missiles, +35% dmg & free 4-missile Harpoon Storm every 8 kills!' }
    ]
  },
  f35: {
    guns: [
      { id: 'f_g1_gau22',    tier: 1, name: 'GAU-22/A 25mm Stealth Cannon', icon: 'vulcan', cr: 0, prt: 0, req: [], freeDefault: true, desc: 'Internal-bay 25mm stealth cannon — razor-sharp cyan-white bolts for Air & Surface.' },
      { id: 'f_g2_das',      tier: 2, branch: true, name: 'AN/AAQ-37 360° DAS Tracking', icon: 'scanner', cr: 70, prt: 1, req: ['f_g1_gau22'], desc: '+24% gun ROF, +18% dmg & crisp high-velocity cyan stealth tracers.' },
      { id: 'f_g2_eots',     tier: 2, branch: true, name: 'AN/AAQ-40 EOTS Targeting', icon: 'scanner', cr: 70, prt: 1, req: ['f_g1_gau22'], desc: '+28% gun reach & every 3rd burst lases an opposite-plane target with an EOTS laser!' },
      { id: 'f_g3_apex',     tier: 3, branch: true, name: 'PGU-47/U APEX 25mm Rounds', icon: 'vulcan', cr: 120, prt: 2, reqAny: ['f_g2_das', 'f_g2_eots'], desc: '+28% gun dmg, +40% vs armor/bosses & 60px cyan-gold plasma flak splash!' },
      { id: 'f_g3_prism',    tier: 3, branch: true, name: 'Directed-Energy Prism Splitter', icon: 'afterburner', cr: 120, prt: 2, reqAny: ['f_g2_das', 'f_g2_eots'], desc: 'Each burst arcs electric violet-cyan laser chains to +2 nearby bogeys!' },
      { id: 'f_g4_dualbay',  tier: 4, name: 'Internal Twin-Bay Synchro', icon: 'vulcan', cr: 185, prt: 3, reqAny: ['f_g3_apex', 'f_g3_prism'], desc: 'Launch with +2 permanent GAU-22 ranks & +1 simultaneous stealth cannon beam!' },
      { id: 'f_g5_blossom',  tier: 5, name: 'F135-PW-600 "Death Blossom" Core', icon: 'afterburner', cr: 265, prt: 4, req: ['f_g4_dualbay'], desc: 'SNOWBALL: Kills stack +5% ROF & +6% dmg (max 12×) + recharge +2.5% VTOL Blossom & +1.5% Fuel!' }
    ],
    missiles: [
      { id: 'f_m1_aim9x',       tier: 1, branch: true, name: 'AIM-9X Block II Stealth Fox 2', icon: 'sidewinder', cr: 105, prt: 1, req: [], desc: 'Lock-after-launch internal-bay heat-seekers outside Guns Ring.' },
      { id: 'f_m1_aim120d',     tier: 1, branch: true, name: 'AIM-120D AMRAAM (Fox 3)', icon: 'sparrow', cr: 105, prt: 1, req: [], desc: 'Long-range cross-plane Fox 3 active-radar missiles locking EITHER altitude!' },
      { id: 'f_m2_apg81',       tier: 2, branch: true, name: 'AN/APG-81 AESA Stealth Radar', icon: 'scanner', cr: 135, prt: 2, reqAny: ['f_m1_aim9x', 'f_m1_aim120d'], desc: '+1 fitted missile rank, +22% dmg, +38% speed & +35% vs Hard Deck armor & ships!' },
      { id: 'f_m2_madl',        tier: 2, branch: true, name: 'MADL Stealth Datalink', icon: 'sparrow', cr: 135, prt: 2, reqAny: ['f_m1_aim9x', 'f_m1_aim120d'], desc: '+1 extra missile per salvo, +30% lock range & cyan stealth lock diamonds!' },
      { id: 'f_m3_jsm',         tier: 3, name: 'JSM Joint Strike Stealth Missile', icon: 'phoenix', cr: 205, prt: 3, reqAny: ['f_m2_apg81', 'f_m2_madl'], desc: 'Launch armed with internal-bay anti-ship & bunker-buster JSM splash missiles!' },
      { id: 'f_m4_sdb2',        tier: 4, branch: true, name: 'GBU-53/B StormBreaker Bus', icon: 'phoenix', cr: 245, prt: 3, req: ['f_m3_jsm'], desc: '+2 JSMs per salvo, +38% blast radius & splits into 3 homing StormBreaker micro-seekers!' },
      { id: 'f_m4_beastmode',   tier: 4, branch: true, name: '"Beast Mode" External Pylons', icon: 'sidewinder', cr: 245, prt: 3, req: ['f_m3_jsm'], desc: 'SNOWBALL: -25% all missile CDs & every missile kill pulses cyan radar (-0.35s CD)!' },
      { id: 'f_m5_loyalwingman',tier: 5, name: '"Ghost Bat" Stealth Alpha Strike', icon: 'phoenix', cr: 325, prt: 5, reqAny: ['f_m4_sdb2', 'f_m4_beastmode'], desc: 'CAPSTONE: +2 ranks to ALL missiles, +35% dmg & free 4-missile JSM Storm every 8 kills!' }
    ]
  },
  f22: {
    guns: [
      { id: 'r_g1_m61a2',      tier: 1, name: 'M61A2 Internal Stealth 20mm', icon: 'vulcan', cr: 0, prt: 0, req: [], freeDefault: true, desc: 'Blistering 6,000 RPM internal stealth rotary cannon — pure glass-cannon punch.' },
      { id: 'r_g2_overclock',  tier: 2, branch: true, name: '7,200 RPM Apex Rotary Drive', icon: 'vulcan', cr: 75, prt: 1, req: ['r_g1_m61a2'], desc: '+30% gun ROF, +24% dmg & searing violet-white twin tracer streams!' },
      { id: 'r_g2_ir_lock',    tier: 2, branch: true, name: 'AN/AAR-56 MLD Stealth Lock', icon: 'scanner', cr: 75, prt: 1, req: ['r_g1_m61a2'], desc: '+32% Guns Ring reach & every 3rd burst fires a devastating 2.5× Optical CRIT beam!' },
      { id: 'r_g3_tungsten',   tier: 3, branch: true, name: 'DU-22 Tungsten Sabot Shells', icon: 'vulcan', cr: 130, prt: 2, reqAny: ['r_g2_overclock', 'r_g2_ir_lock'], desc: '+36% gun dmg, +45% vs Bosses & 58px hyper-velocity shrapnel splash!' },
      { id: 'r_g3_arc',        tier: 3, branch: true, name: 'Thrust-Vector Snap-Shot Sweep', icon: 'afterburner', cr: 130, prt: 2, reqAny: ['r_g2_overclock', 'r_g2_ir_lock'], desc: 'Each burst chains blazing violet-gold snap-shots to +2 nearby bogeys!' },
      { id: 'r_g4_twinbay',    tier: 4, name: 'Dual-Feed Apex Drum', icon: 'vulcan', cr: 195, prt: 3, reqAny: ['r_g3_tungsten', 'r_g3_arc'], desc: 'Launch with +2 permanent M61A2 ranks & +2 simultaneous target streams!' },
      { id: 'r_g5_supercruise',tier: 5, name: 'F119-PW-100 "Apex Predator"', icon: 'afterburner', cr: 280, prt: 4, req: ['r_g4_twinbay'], desc: 'GLASS CANNON SNOWBALL: Kills stack +6% ROF & +8% dmg (max 12×) + +2% Fuel per kill!' }
    ],
    missiles: [
      { id: 'r_m1_aim9x',        tier: 1, branch: true, name: 'AIM-9X Block III Apex Fox 2', icon: 'sidewinder', cr: 110, prt: 1, req: [], desc: 'Ultra-high-G internal side-bay heat-seekers locking targets outside Guns Ring.' },
      { id: 'r_m1_aim260',       tier: 1, branch: true, name: 'AIM-260 JATM (Fox 3)', icon: 'sparrow', cr: 110, prt: 1, req: [], desc: 'Classified ultra-long-range cross-plane BVR missile locking EITHER altitude!' },
      { id: 'r_m2_apg77',        tier: 2, branch: true, name: 'AN/APG-77 "First-Look" AESA', icon: 'scanner', cr: 145, prt: 2, reqAny: ['r_m1_aim9x', 'r_m1_aim260'], desc: '+1 fitted missile rank, +28% dmg & +45% hypersonic missile speed!' },
      { id: 'r_m2_ifdl',         tier: 2, branch: true, name: 'IFDL Stealth Swarm Datalink', icon: 'sparrow', cr: 145, prt: 2, reqAny: ['r_m1_aim9x', 'r_m1_aim260'], desc: '+2 extra missiles per salvo & +35% lock range!' },
      { id: 'r_m3_jatm_heavy',   tier: 3, name: 'AIM-260X Heavy BVR Salvo', icon: 'phoenix', cr: 220, prt: 3, reqAny: ['r_m2_apg77', 'r_m2_ifdl'], desc: 'Launch armed with devastating long-range multi-target stealth BVR splash salvos!' },
      { id: 'r_m4_baymax',       tier: 4, branch: true, name: '6-Rail Internal Bay Saturation', icon: 'phoenix', cr: 260, prt: 3, req: ['r_m3_jatm_heavy'], desc: '+2 JATM-X per salvo, +40% blast radius & splits into 3 hypersonic sub-seekers!' },
      { id: 'r_m4_ripple',       tier: 4, branch: true, name: '"First-Kill" Rapid Ripple Bus', icon: 'sidewinder', cr: 260, prt: 3, req: ['r_m3_jatm_heavy'], desc: 'SNOWBALL: -28% all missile CDs & -0.40s CD shave on every missile kill!' },
      { id: 'r_m5_airdominance', tier: 5, name: '"AIR DOMINANCE" 6-Target Alpha', icon: 'phoenix', cr: 350, prt: 5, reqAny: ['r_m4_baymax', 'r_m4_ripple'], desc: 'CAPSTONE: +2 ranks to ALL missiles, +40% dmg & free 5-missile Apex Barrage every 7 kills!' }
    ]
  },
  ea6b: {
    guns: [
      { id: 'e_g1_emp',     tier: 1, name: 'ALQ-99 EMP Pods',   icon: 'vulcan', cr: 0,   prt: 0, req: [], freeDefault: true, desc: 'Baseline EW pulse pods with chain-arc lightning.' },
      { id: 'e_g2_voltage', tier: 2, name: 'High-Voltage Arcs', cr: 140, prt: 1, req: ['e_g1_emp'],     desc: '+22% Gun Dmg & wider EMP arc reach.' },
      { id: 'e_g3_jamclk',  tier: 3, name: 'Jammer Overclock',  cr: 240, prt: 2, req: ['e_g2_voltage'], desc: '+20% Cyclic Rate & +1 EMP Pulse stream.' },
      { id: 'e_g4_decoy',   tier: 4, name: 'EW Decoy Matrix',   cr: 380, prt: 3, req: ['e_g3_jamclk'],  desc: '+25% Gun Dmg & +2.0 Hull heal per kill.' },
      { id: 'e_g5_tesla',   tier: 5, name: 'Tesla Grid Apex',   cr: 540, prt: 4, req: ['e_g4_decoy'],   desc: '+35% Gun Dmg & +20% Fire Rate across both planes.' }
    ],
    missiles: [
      { id: 'e_m1_harm',    tier: 1, name: 'AGM-88 HARM',       cr: 130, prt: 1, req: [],               desc: 'Equips anti-radiation stand-off HARM seekers (+1).' },
      { id: 'e_m1_shrike',  tier: 1, name: 'Shrike Cross-EW',   cr: 140, prt: 1, req: [],               desc: 'Equips cross-plane EW radar missiles (+1).' },
      { id: 'e_m2_dual',    tier: 2, name: 'Dual-Band Seeker',  cr: 230, prt: 2, reqAny: ['e_m1_harm', 'e_m1_shrike'], desc: '+24% Missile Dmg & +1 Sidewinder/HARM salvo.' },
      { id: 'e_m3_storm',   tier: 3, name: 'Blackout Storm',    cr: 360, prt: 3, req: ['e_m2_dual'],    desc: 'Equips Blackout Storm EMP splash pods (+1).' },
      { id: 'e_m4_overload',tier: 4, name: 'ALQ-99 Overload',   cr: 520, prt: 4, req: ['e_m3_storm'],   desc: '+38% All Missile Dmg & +1 cross-plane Shrike.' }
    ]
  },
  sr71: {
    guns: [
      { id: 'sr_g1_laser',  tier: 1, name: 'Recon Designator',  icon: 'vulcan', cr: 0,   prt: 0, req: [], freeDefault: true, desc: 'Baseline Mach-3 kinetic sniper beam.' },
      { id: 'sr_g2_darts',  tier: 2, name: 'Mach-3 Darts',      cr: 170, prt: 2, req: ['sr_g1_laser'],  desc: '+24% Gun Dmg & +18% Sniper Range.' },
      { id: 'sr_g3_ti',     tier: 3, name: 'Titanium Heat-Sink',cr: 290, prt: 3, req: ['sr_g2_darts'],  desc: '+25% Fire Rate while Afterburner is active.' },
      { id: 'sr_g4_rail',   tier: 4, name: 'Hypersonic Rail',   cr: 440, prt: 4, req: ['sr_g3_ti'],     desc: '+30% Gun Dmg & +1 beam stream.' },
      { id: 'sr_g5_skunk',  tier: 5, name: 'Black Projects Apex',  cr: 620, prt: 5, req: ['sr_g4_rail'],   desc: '+42% Gun Dmg & blazing Mach-3 cyclic rate.' }
    ],
    missiles: [
      { id: 'sr_m1_falcon', tier: 1, name: 'AIM-47 Falcon',     cr: 160, prt: 1, req: [],               desc: 'Equips Mach-4 long-range Falcon spears (+1).' },
      { id: 'sr_m1_paint',  tier: 1, name: 'Orbital Painter',   cr: 170, prt: 1, req: [],               desc: 'Equips cross-plane orbital laser missiles (+1).' },
      { id: 'sr_m2_mach4',  tier: 2, name: 'Mach-4 Booster',    cr: 270, prt: 2, reqAny: ['sr_m1_falcon', 'sr_m1_paint'], desc: '+28% Missile Dmg & +1 Falcon spear.' },
      { id: 'sr_m3_oxcart', tier: 3, name: 'OXCART Barrage',    cr: 410, prt: 3, req: ['sr_m2_mach4'],  desc: 'Equips heavy OXCART orbital splash salvos (+1).' },
      { id: 'sr_m4_sat',    tier: 4, name: 'Recon Sat Strike',  cr: 590, prt: 5, req: ['sr_m3_oxcart'], desc: '+45% All Missile Dmg & +1 Orbital Painter.' }
    ]
  },
  s4: {
    guns: [
      { id: 's_g1_gravbeam',   tier: 1, name: 'Element-115 Gravity-A Beam', icon: 'vulcan', cr: 0, prt: 0, req: [], freeDefault: true, desc: 'Zero-recoil extraterrestrial directed energy beam — slices through shields and hull alike.' },
      { id: 's_g2_amp',        tier: 2, branch: true, name: 'Triple Gravity Amplifier', icon: 'afterburner', cr: 80, prt: 1, req: ['s_g1_gravbeam'], desc: '+28% beam ROF, +22% dmg & blazing emerald-cyan twin grav-beams!' },
      { id: 's_g2_phase',      tier: 2, branch: true, name: 'Subspace Phase-Shift Lens', icon: 'scanner', cr: 80, prt: 1, req: ['s_g1_gravbeam'], desc: '+35% reach & every 3rd pulse lases an opposite-plane alien craft through subspace!' },
      { id: 's_g3_antimatter', tier: 3, branch: true, name: 'Antimatter Annihilation Pulse', icon: 'vulcan', cr: 140, prt: 2, reqAny: ['s_g2_amp', 's_g2_phase'], desc: '+35% beam dmg, +45% vs Bosses & massive 72px violet-emerald plasma splash!' },
      { id: 's_g3_tesla',      tier: 3, branch: true, name: 'Zeta Arc-Lightning Conduit', icon: 'afterburner', cr: 140, prt: 2, reqAny: ['s_g2_amp', 's_g2_phase'], desc: 'Each pulse arcs cosmic emerald-violet lightning to +3 nearby alien craft!' },
      { id: 's_g4_reactor',    tier: 4, name: 'Bipolar Element-115 Reactor', icon: 'vulcan', cr: 210, prt: 3, reqAny: ['s_g3_antimatter', 's_g3_tesla'], desc: 'Launch with +2 permanent Gravity-A ranks & +2 simultaneous tachyon beams!' },
      { id: 's_g5_omicron',    tier: 5, name: 'Omicron Configuration Overdrive', icon: 'hull', cr: 300, prt: 4, req: ['s_g4_reactor'], desc: 'COSMIC SNOWBALL: Kills stack +6% ROF & +8% dmg (max 12×) + +3% Fuel & +2 Shield Hull!' }
    ],
    missiles: [
      { id: 's_m1_foo',        tier: 1, branch: true, name: 'Foo-Fighter Plasma Orbs', icon: 'sidewinder', cr: 115, prt: 1, req: [], desc: 'Homing extraterrestrial emerald-cyan plasma orbs locking targets outside emitter range.' },
      { id: 's_m1_tachyon',    tier: 1, branch: true, name: 'Tachyon Phase-Lances', icon: 'sparrow', cr: 115, prt: 1, req: [], desc: 'Instant cross-plane alien phase-lances locking EITHER altitude automatically!' },
      { id: 's_m2_zeropoint',  tier: 2, branch: true, name: 'Zero-Point Energy Array', icon: 'scanner', cr: 155, prt: 2, reqAny: ['s_m1_foo', 's_m1_tachyon'], desc: '+1 fitted rank, +28% dmg & +45% relativistic plasma speed!' },
      { id: 's_m2_hive',       tier: 2, branch: true, name: 'Zeta Hive-Mind Datalink', icon: 'sparrow', cr: 155, prt: 2, reqAny: ['s_m1_foo', 's_m1_tachyon'], desc: '+2 extra plasma orbs per salvo & +35% cosmic lock range!' },
      { id: 's_m3_novabomb',   tier: 3, name: 'Dark-Matter Singularity Bombs', icon: 'phoenix', cr: 235, prt: 3, reqAny: ['s_m2_zeropoint', 's_m2_hive'], desc: 'Launch armed with massive violet-emerald gravity-well singularity bombs!' },
      { id: 's_m4_fractal',    tier: 4, branch: true, name: 'Fractal Prism Splitter', icon: 'phoenix', cr: 275, prt: 3, req: ['s_m3_novabomb'], desc: '+2 Singularity Bombs per salvo, +45% blast radius & splits into 3 homing plasma shards!' },
      { id: 's_m4_chrono',     tier: 4, branch: true, name: 'Chrono-Distortion Bus', icon: 'hull', cr: 275, prt: 3, req: ['s_m3_novabomb'], desc: 'SNOWBALL: -28% all CDs & -0.40s CD shave + +1.5 Shield Hull on every kill!' },
      { id: 's_m5_omega',      tier: 5, name: '"ZETA OMEGA" Cosmic Barrage', icon: 'phoenix', cr: 375, prt: 5, reqAny: ['s_m4_fractal', 's_m4_chrono'], desc: 'CAPSTONE: +2 ranks to ALL alien ordnance, +40% dmg & free 5-orb Singularity Storm every 7 kills!' }
    ]        },
  e2c: {
    guns: [
      { id: 'e2_g1_link',   tier: 1, name: 'CAP Data-Link Turrets',     icon: 'vulcan',      cr: 0,   prt: 0, req: [], freeDefault: true, desc: 'Baseline AWACS radar-guided defensive tracers painting nearby bogeys.' },
      { id: 'e2_g2_roto',   tier: 2, name: 'APS-138 Rotodome Tracking', icon: 'scanner',     cr: 140, prt: 1, req: ['e2_g1_link'], desc: '+24% Gun Dmg, +22% AWACS reach & every 4th burst fires a 2.2× painted CRIT!' },
      { id: 'e2_g3_link11', tier: 3, name: 'Link-11 Fleet Fire-Control',icon: 'vulcan',      cr: 245, prt: 2, req: ['e2_g2_roto'], desc: '+22% Fire Rate & arcs cyan data-link shots to +2 nearby bogeys!' },
      { id: 'e2_g4_cap',    tier: 4, name: 'Twin Escort Gun Synchro',   icon: 'vulcan',      cr: 390, prt: 3, req: ['e2_g3_link11'], desc: 'Launch with +2 permanent Data-Link ranks & +1 simultaneous target stream!' },
      { id: 'e2_g5_vaw',    tier: 5, name: 'VAW-117 "Eye of the Fleet"',icon: 'afterburner', cr: 560, prt: 4, req: ['e2_g4_cap'], desc: 'AWACS APEX: +35% Gun Dmg, +20% ROF & cross-plane FLIR target painting!' }
    ],
    missiles: [
      { id: 'e2_m1_relay',  tier: 1, branch: true, name: 'Escort Fox-Two Relay',    icon: 'sidewinder', cr: 135, prt: 1, req: [], desc: 'Vectored Sidewinder volleys relayed from your CAP escort fighters.' },
      { id: 'e2_m1_aps',    tier: 1, branch: true, name: 'APS-138 Cross-Lock',      icon: 'sparrow',    cr: 140, prt: 1, req: [], desc: 'Long-range AWACS radar beams locking bogeys across EITHER altitude.' },
      { id: 'e2_m2_cec',    tier: 2, name: 'CEC Cooperative Engagement',            icon: 'scanner',    cr: 240, prt: 2, reqAny: ['e2_m1_relay', 'e2_m1_aps'], desc: '+26% Missile Dmg, +30% range & +1 extra missile per salvo!' },
      { id: 'e2_m3_tomahawk',tier: 3, name: 'Carrier Tomahawk Salvo',               icon: 'phoenix',    cr: 375, prt: 3, req: ['e2_m2_cec'], desc: 'Launch armed with off-axis carrier Tomahawk splash salvos!' },
      { id: 'e2_m4_bg',     tier: 4, name: 'Battle Group Alpha Strike',             icon: 'phoenix',    cr: 540, prt: 4, req: ['e2_m3_tomahawk'], desc: 'CAPSTONE: +40% Missile Dmg, -25% CDs & free 4-missile fleet barrage every 8 kills!' }
    ]
  },
  s3b: {
    guns: [
      { id: 's3_g1_rack',   tier: 1, name: 'AGM-84 Harpoon Rack',       icon: 'vulcan',      cr: 0,   prt: 0, req: [], freeDefault: true, desc: 'Heavy anti-ship rotary pods paired with trailing acoustic sonobuoy mines.' },
      { id: 's3_g2_sono',   tier: 2, name: 'Acoustic Sonobuoy Chute',   icon: 'scanner',     cr: 145, prt: 1, req: ['s3_g1_rack'], desc: '+24% Gun Dmg, +20% reach & +35% bonus damage vs naval/surface targets!' },
      { id: 's3_g3_depth',  tier: 3, name: 'Mk-46 Depth-Charge Shells', icon: 'vulcan',      cr: 250, prt: 2, req: ['s3_g2_sono'], desc: '+28% Gun Dmg & 68px explosive anti-ship flak splash on every hit!' },
      { id: 's3_g4_quad',   tier: 4, name: 'Quad-Pylon Sub-Hunter',     icon: 'vulcan',      cr: 395, prt: 3, req: ['s3_g3_depth'], desc: 'Launch with +2 permanent Harpoon Rack ranks & +1 simultaneous stream!' },
      { id: 's3_g5_hoover', tier: 5, name: 'VS-21 "War Hoover" Apex',   icon: 'hull',        cr: 565, prt: 4, req: ['s3_g4_quad'], desc: 'ENDURANCE APEX: +36% Gun Dmg, +20% ROF & +2% JP-5 Fuel + 2 Hull per kill!' }
    ],
    missiles: [
      { id: 's3_m1_mk46',   tier: 1, branch: true, name: 'MK-46 Homing Torpedoes',  icon: 'sidewinder', cr: 140, prt: 1, req: [], desc: 'Relentless acoustic/IR homing seekers locking outside close-in range.' },
      { id: 's3_m1_mav',    tier: 1, branch: true, name: 'AGM-65F Navy Maverick',   icon: 'sparrow',    cr: 145, prt: 1, req: [], desc: 'Cross-plane anti-surface & air precision seekers hitting EITHER altitude.' },
      { id: 's3_m2_isar',   tier: 2, name: 'AN/APS-137 ISAR Sea Radar',             icon: 'scanner',    cr: 245, prt: 2, reqAny: ['s3_m1_mk46', 's3_m1_mav'], desc: '+26% Missile Dmg, +40% vs Hard Deck ships & +1 extra seeker per salvo!' },
      { id: 's3_m3_harpoon',tier: 3, name: 'Harpoon Fleet Killers',                 icon: 'phoenix',    cr: 385, prt: 3, req: ['s3_m2_isar'], desc: 'Launch armed with massive capital-ship Harpoon splash salvos!' },
      { id: 's3_m4_hk',     tier: 4, name: 'Hunter-Killer Strike Armada',           icon: 'phoenix',    cr: 550, prt: 4, req: ['s3_m3_harpoon'], desc: 'CAPSTONE: +40% Missile Dmg, -25% CDs & splits into 3 homing sub-seekers!' }
    ]
  },
  x29: {
    guns: [
      { id: 'x2_g1_snap',   tier: 1, name: '360° Canard Snap-Guns',     icon: 'vulcan',      cr: 0,   prt: 0, req: [], freeDefault: true, desc: 'Hyper-agile forward-swept nose rotary firing wide-arc drift bursts.' },
      { id: 'x2_g2_fbw',    tier: 2, name: 'Digital Fly-By-Wire Clock', icon: 'afterburner', cr: 155, prt: 1, req: ['x2_g1_snap'], desc: '+28% Fire Rate, +22% Gun Dmg & blistering high-G drift tracers!' },
      { id: 'x2_g3_aero',   tier: 3, name: 'Aeroelastic Tungsten Rds',  icon: 'vulcan',      cr: 265, prt: 2, req: ['x2_g2_fbw'], desc: '+32% Gun Dmg & every 3rd burst chains a 2.4× optical CRIT snap-shot!' },
      { id: 'x2_g4_drum',   tier: 4, name: 'Dual-Feed Prototype Drum',  icon: 'vulcan',      cr: 415, prt: 3, req: ['x2_g3_aero'], desc: 'Launch with +2 permanent Snap-Gun ranks & +2 simultaneous streams!' },
      { id: 'x2_g5_mach',   tier: 5, name: 'F404 "Unstable Mach" Core', icon: 'afterburner', cr: 590, prt: 4, req: ['x2_g4_drum'], desc: 'DRIFT SNOWBALL: Kills stack +6% ROF & +7% dmg (max 12×) + +2% Fuel per kill!' }
    ],
    missiles: [
      { id: 'x2_m1_9x',     tier: 1, branch: true, name: 'Off-Boresight AIM-9X',    icon: 'sidewinder', cr: 150, prt: 1, req: [], desc: 'Snap-turning high-G seekers pulling instant 60G off-boresight locks.' },
      { id: 'x2_m1_vec',    tier: 1, branch: true, name: 'Vector-Snap Sparrows',    icon: 'sparrow',    cr: 155, prt: 1, req: [], desc: 'Cross-plane vectored intercept missiles hitting EITHER altitude.' },
      { id: 'x2_m2_darpa',  tier: 2, name: 'DARPA Canard Fire-Control',             icon: 'scanner',    cr: 260, prt: 2, reqAny: ['x2_m1_9x', 'x2_m1_vec'], desc: '+28% Missile Dmg, +45% seeker speed & +1 extra missile per salvo!' },
      { id: 'x2_m3_lance',  tier: 3, name: 'X-Plane Mach Lance',                    icon: 'phoenix',    cr: 405, prt: 3, req: ['x2_m2_darpa'], desc: 'Launch armed with supersonic piercing Mach Lance BVR salvos!' },
      { id: 'x2_m4_dryden', tier: 4, name: 'NASA Dryden Apex Package',              icon: 'phoenix',    cr: 580, prt: 4, req: ['x2_m3_lance'], desc: 'CAPSTONE: +42% Missile Dmg, -28% CDs & free 4-missile Lance Barrage every 7 kills!' }
    ]
  },
  ac130: {
    guns: [
      { id: 'ac_g1_bofors', tier: 1, name: 'Port 40mm Bofors Cannon',   icon: 'vulcan',      cr: 0,   prt: 0, req: [], freeDefault: true, desc: 'Heavy side-firing 40mm Bofors flak paired with 105mm broadside artillery.' },
      { id: 'ac_g2_ball',   tier: 2, name: 'Stabilized FLIR Sensor Ball',icon: 'scanner',    cr: 165, prt: 2, req: ['ac_g1_bofors'], desc: '+26% Gun Dmg, +30% reach & cross-plane FLIR target lock!' },
      { id: 'ac_g3_105mm',  tier: 3, name: '105mm M102 Howitzer HE',    icon: 'vulcan',      cr: 280, prt: 3, req: ['ac_g2_ball'], desc: '+35% Gun Dmg, +50% vs surface/bosses & massive 76px artillery splash!' },
      { id: 'ac_g4_vulcan', tier: 4, name: 'Twin 20mm Vulcan Side-Pods',icon: 'vulcan',      cr: 435, prt: 3, req: ['ac_g3_105mm'], desc: 'Launch with +2 permanent Bofors ranks & +2 simultaneous broadside streams!' },
      { id: 'ac_g5_spooky', tier: 5, name: '16th SOS "Spooky" Apex',    icon: 'hull',        cr: 615, prt: 5, req: ['ac_g4_vulcan'], desc: 'GUNSHIP APEX: +42% Gun Dmg, +25% ROF & +2.5 Armor repair per kill!' }
    ],
    missiles: [
      { id: 'ac_m1_105',    tier: 1, branch: true, name: '105mm Howitzer Shells',   icon: 'sidewinder', cr: 155, prt: 1, req: [], desc: 'Heavy splash-damage 105mm artillery rounds pounding targets at stand-off range.' },
      { id: 'ac_m1_pods',   tier: 1, branch: true, name: 'Twin 20mm Cross-Plane',   icon: 'sparrow',    cr: 160, prt: 1, req: [], desc: 'Relentless cross-plane rotary streams locking EITHER altitude automatically.' },
      { id: 'ac_m2_alltv',  tier: 2, name: 'ALLTV Fire-Control Radar',              icon: 'scanner',    cr: 270, prt: 2, reqAny: ['ac_m1_105', 'ac_m1_pods'], desc: '+30% Ordnance Dmg, +45% vs surface bosses & +2 shells per salvo!' },
      { id: 'ac_m3_sat',    tier: 3, name: 'Spectre Saturation Strike',             icon: 'phoenix',    cr: 425, prt: 3, req: ['ac_m2_alltv'], desc: 'Launch armed with heavy saturation broadside cluster salvos!' },
      { id: 'ac_m4_angel',  tier: 4, name: '"Angel of Death" Broadside',            icon: 'phoenix',    cr: 600, prt: 5, req: ['ac_m3_sat'], desc: 'CAPSTONE: +45% Ordnance Dmg, -28% CDs & free 5-shell Howitzer Storm every 7 kills!' }
    ]
  }
};
