// Adaptive Procedural WebAudio Music Score Engine for Coronado Cowboys Level 3 (Area 51)
// Transitions seamlessly from 90s Descent dark-industrial techno-synth (Stratum I)
// through subterranean excavation hybrid (Stratum II) into Diablo I/II gothic cathedral dread
// (Strata III-IV) and an epic industrial-cathedral boss requiem for Archon Malakor (Stratum V),
// plus Boarding Ambient, Resonance Cascade Tension, and Vault 18 Epilogue Shimmer.

function freezeProfile(profile) {
  return Object.freeze({
    ...profile,
    scale: Object.freeze([...profile.scale])
  });
}

export const STRATUM_SCORE_PROFILES = Object.freeze({
  1: freezeProfile({
    id: 1,
    name: 'Cheyenne Grid (Descent Industrial)',
    bpm: 118,
    rootMidi: 38,
    scale: [0, 1, 3, 5, 7, 8, 10],
    style: 'descent_industrial',
    swing: 0.04,
    reverbMix: 0.25
  }),
  2: freezeProfile({
    id: 2,
    name: 'Fractured Basalt (Subterranean Hybrid)',
    bpm: 108,
    rootMidi: 38,
    scale: [0, 1, 3, 6, 7, 8, 10],
    style: 'excavation_hybrid',
    swing: 0.03,
    reverbMix: 0.36
  }),
  3: freezeProfile({
    id: 3,
    name: 'Calcified Ossuary (Cathedral Dread)',
    bpm: 82,
    rootMidi: 38,
    scale: [0, 2, 3, 5, 6, 7, 8, 11],
    style: 'diablo_cathedral',
    swing: 0.0,
    reverbMix: 0.58
  }),
  4: freezeProfile({
    id: 4,
    name: 'Vascular Labyrinth (Abyssal Dread)',
    bpm: 76,
    rootMidi: 36,
    scale: [0, 1, 3, 6, 7, 8, 11],
    style: 'vascular_dread',
    swing: 0.0,
    reverbMix: 0.62
  }),
  5: freezeProfile({
    id: 5,
    name: 'Living Core (Archon Requiem)',
    bpm: 130,
    rootMidi: 38,
    scale: [0, 1, 3, 5, 6, 7, 8, 10],
    style: 'boss_requiem',
    swing: 0.02,
    reverbMix: 0.52
  }),
  boarding: freezeProfile({
    id: 'boarding',
    name: 'S-4 Hangar (Dark Ambient Boarding)',
    bpm: 84,
    rootMidi: 38,
    scale: [0, 2, 3, 5, 7, 8, 10],
    style: 'boarding_ambient',
    swing: 0.0,
    reverbMix: 0.44
  }),
  cascade: freezeProfile({
    id: 'cascade',
    name: 'Resonance Cascade (Containment Breach)',
    bpm: 124,
    rootMidi: 38,
    scale: [0, 1, 3, 6, 7, 8, 11],
    style: 'cascade_tension',
    swing: 0.0,
    reverbMix: 0.48
  }),
  epilogue: freezeProfile({
    id: 'epilogue',
    name: 'Vault 18 Epilogue (Space-Cathedral Shimmer)',
    bpm: 68,
    rootMidi: 38,
    scale: [0, 2, 3, 5, 7, 8, 9, 10],
    style: 'epilogue_shimmer',
    swing: 0.0,
    reverbMix: 0.72
  })
});

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function getStratumScoreProfile(floorNum, phase = 'mine') {
  const normalizedPhase = typeof phase === 'string' ? phase.toLowerCase() : 'mine';
  if (normalizedPhase === 'boarding') return STRATUM_SCORE_PROFILES.boarding;
  if (normalizedPhase === 'cascade') return STRATUM_SCORE_PROFILES.cascade;
  if (normalizedPhase === 'cutscene' || normalizedPhase === 'credits' || normalizedPhase === 'epilogue') {
    return STRATUM_SCORE_PROFILES.epilogue;
  }

  if (typeof floorNum === 'string') {
    const key = floorNum.toLowerCase();
    if (key === 'boarding') return STRATUM_SCORE_PROFILES.boarding;
    if (key === 'cascade') return STRATUM_SCORE_PROFILES.cascade;
    if (key === 'epilogue' || key === 'cutscene' || key === 'credits') return STRATUM_SCORE_PROFILES.epilogue;
  }

  const parsed = Number(floorNum);
  const clampedFloor = Number.isFinite(parsed) ? clamp(Math.round(parsed), 1, 5) : 1;
  return STRATUM_SCORE_PROFILES[clampedFloor];
}

export function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function emptyStep() {
  return {
    kick: 0,
    snare: 0,
    hat: 0,
    metallic: 0,
    bassMidi: null,
    bassAccent: false,
    arpMidi: null,
    pluckMidi: null,
    choirChord: null,
    organChord: null,
    stabMidi: null
  };
}

function scaleNote(rootMidi, scale, degree, octaveOffset = 0) {
  const len = scale.length;
  const wrapped = ((degree % len) + len) % len;
  const extraOct = Math.floor(degree / len);
  return rootMidi + scale[wrapped] + (extraOct + octaveOffset) * 12;
}

// --- Stratum 1: Cheyenne Grid (90s Descent Dark-Industrial Techno-Synth) ---
function buildStratum1Bar(profile, bar8, bar4, heat) {
  const steps = Array.from({ length: 16 }, emptyStep);
  const root = profile.rootMidi; // 38 (D2)
  const scale = profile.scale;   // D Phrygian: 0,1,3,5,7,8,10
  const rootOffsets = [0, 0, 1, 0, 0, 0, 5, 1];
  const barRoot = root + rootOffsets[bar8];

  // Driving 16th-note Descent-style resonant bass sequence with 4/8-bar phrase turns
  const bassPhrases = [
    [0, null, 0, 12, 0, null, 1, 0, 0, null, 7, 0, 10, null, 1, 0],
    [0, null, 0, 12, 0, 7, 1, null, 0, 12, 0, 10, 0, 1, 3, 1],
    [0, 0, null, 12, 0, null, 3, 0, 0, null, 7, 8, 7, null, 3, 1],
    [0, null, 12, 0, 1, 0, 7, null, 10, null, 7, 5, 3, 1, 0, -2]
  ];
  const phraseRow = bassPhrases[bar4];
  const accentMask = [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0];

  for (let i = 0; i < 16; i++) {
    const step = steps[i];
    const rel = phraseRow[i];
    if (rel !== null) {
      step.bassMidi = barRoot + rel;
      step.bassAccent = Boolean(accentMask[i] || (heat > 0.45 && i % 4 === 2));
    } else if (heat > 0.55 && (i === 5 || i === 13)) {
      step.bassMidi = barRoot + (bar8 >= 4 ? 12 : 0);
      step.bassAccent = true;
    }

    // Tight industrial kick
    if (i === 0 || i === 4 || i === 8 || i === 12) {
      step.kick = i === 0 ? 1.0 : 0.88;
    }
    if ((bar4 === 1 || bar4 === 3) && i === 14) step.kick = 0.72;
    if (bar8 === 7 && i === 15) step.kick = 0.78;
    if (heat > 0.45 && i === 10) step.kick = Math.max(step.kick, 0.74);
    if (heat > 0.72 && i === 2) step.kick = Math.max(step.kick, 0.65);

    // Hydraulic industrial snare
    if (i === 4 || i === 12) step.snare = 0.92;
    if (bar4 === 3 && i === 15) step.snare = 0.68;
    if (heat > 0.6 && bar4 >= 2 && i === 14) step.snare = 0.62;

    // Hi-hats: crisp 8ths calm, double-time 16ths in combat
    if (i % 2 === 0) {
      step.hat = i % 4 === 2 ? 0.68 : 0.34;
    } else if (heat > 0.25) {
      step.hat = 0.36 + heat * 0.32;
    }

    // Metallic industrial clang
    if ((bar4 % 2 === 0 && i === 7) || (bar4 % 2 === 1 && i === 11)) {
      step.metallic = 0.55 + heat * 0.25;
    }
    if (bar4 === 3 && i === 14) step.metallic = 0.78;
    if (heat > 0.5 && i === 3) step.metallic = Math.max(step.metallic, 0.52);

    // Combat heat > 0.3 unlocks aggressive syncopated sawtooth lead stabs
    if (heat > 0.3) {
      const stabSteps = bar8 < 4 ? [0, 3, 6, 10, 14] : [0, 3, 6, 9, 12, 14];
      const idx = stabSteps.indexOf(i);
      if (idx !== -1) {
        const stabDegrees = [0, 1, 2, 4, 5, 1];
        const deg = stabDegrees[(idx + bar4) % stabDegrees.length];
        step.stabMidi = scaleNote(root, scale, deg, 2);
      }
    }

    // High combat heat adds rapid resonant Descent synth arpeggio
    if (heat > 0.52) {
      const activeArp = heat > 0.78 || i % 2 === 0;
      if (activeArp) {
        const arpPattern = [0, 2, 4, 1, 5, 4, 2, 1];
        const deg = arpPattern[(i + bar8) % arpPattern.length];
        step.arpMidi = scaleNote(root, scale, deg, 2);
      }
    }
  }

  return { bpm: profile.bpm, steps };
}

// --- Stratum 2: Fractured Basalt (Subterranean Excavation Hybrid) ---
function buildStratum2Bar(profile, bar8, bar4, heat) {
  const steps = Array.from({ length: 16 }, emptyStep);
  const root = profile.rootMidi; // 38 (D2)
  const scale = profile.scale;   // D Hungarian/Phrygian dark: 0,1,3,6,7,8,10
  const rootOffsets = [0, 0, 6, 1, 3, 0, 8, 6];
  const barRoot = root + rootOffsets[bar8];

  const subDrops = bar4 % 2 === 0
    ? [0, null, null, 0, null, null, 6, null, 0, null, 1, null, null, null, 10, null]
    : [0, null, 12, null, null, 0, 3, null, 0, null, 6, 1, null, 0, null, 1];

  const eerieArpSlots = bar8 < 4 ? [0, 3, 6, 10, 12] : [0, 2, 6, 9, 12, 14];
  const eerieDegrees = [0, 1, 3, 4, 5, 2, 3, 1];

  for (let i = 0; i < 16; i++) {
    const step = steps[i];

    // Deep sub-bass drops
    const rel = subDrops[i];
    if (rel !== null) {
      step.bassMidi = barRoot + rel - (i === 0 ? 12 : 0);
      step.bassAccent = i === 0 || i === 6 || i === 10;
    } else if (heat > 0.45 && (i === 4 || i === 12)) {
      step.bassMidi = barRoot;
      step.bassAccent = true;
    }

    // Syncopated subterranean groove kick
    const kickHits = bar4 % 2 === 0 ? [0, 6, 8, 10] : [0, 3, 8, 11, 14];
    if (kickHits.includes(i)) {
      step.kick = i === 0 ? 0.96 : 0.78;
    }
    if (heat > 0.5 && (i === 2 || i === 14)) {
      step.kick = Math.max(step.kick, 0.74);
    }

    // Snare + breakbeat fills on combat heat
    if (i === 4 || i === 12) step.snare = 0.88;
    if (heat > 0.28 && (i === 7 || i === 15)) step.snare = 0.56 + heat * 0.25;
    if (heat > 0.62 && bar4 === 3 && (i === 9 || i === 14)) step.snare = 0.74;

    // Hats
    if (i % 4 === 2) step.hat = 0.55;
    if (heat > 0.25 && i % 2 === 0) step.hat = Math.max(step.hat, 0.44);
    if (heat > 0.55 && i % 2 === 1) step.hat = 0.35 + heat * 0.25;

    // Metallic drill-anvil accents
    if (i === 2 || i === 13 || (bar4 === 3 && i === 15)) {
      step.metallic = 0.68 + heat * 0.22;
    }
    if (heat > 0.4 && i === 7) step.metallic = 0.62;

    // Sparse eerie arpeggios
    const arpIdx = eerieArpSlots.indexOf(i);
    if (arpIdx !== -1) {
      step.arpMidi = scaleNote(root, scale, eerieDegrees[(arpIdx + bar8) % eerieDegrees.length], 2);
    } else if (heat > 0.68 && i % 2 === 1) {
      step.arpMidi = scaleNote(root, scale, eerieDegrees[(i + bar4) % eerieDegrees.length], 2);
    }

    // Foreshadow Stratum 3 with rare echoing modal pluck at bar turnaround
    if ((bar4 === 3) && (i === 8 || i === 11)) {
      step.pluckMidi = scaleNote(root, scale, i === 8 ? 3 : 1, 1);
    }

    // Distorted power fifths & dark stabs in combat
    if (heat > 0.35 && (i === 0 || i === 6 || (heat > 0.65 && i === 10))) {
      step.stabMidi = barRoot + 24 + (i === 6 ? 7 : 0);
    }
    if (heat > 0.45 && i === 0) {
      step.organChord = [barRoot, barRoot + 7, barRoot + 12];
    }
  }

  return { bpm: profile.bpm, steps };
}

// --- Stratum 3: Calcified Ossuary (Diablo I/II Gothic Guitar + Cathedral Organ) ---
function buildStratum3Bar(profile, bar8, bar4, heat) {
  const steps = Array.from({ length: 16 }, emptyStep);
  const root = profile.rootMidi; // 38 (D2)

  // 8-bar Diablo I/II gothic nylon/12-string plucked arpeggio figures (D minor + b2 + tritone + #7)
  // MIDI ref: D3=50, Eb3=51, E3=52, F3=53, G3=55, Ab3=56, A3=57, Bb3=58, C#4=61, D4=62, Eb4=63, E4=64, F4=65, G4=67, Ab4=68, A4=69
  const gothicArps = [
    // Bar 0: Dm(b9) Tristram-style sigh
    [50, null, 57, null, 62, null, 65, 64, 57, null, 65, null, 63, null, 62, null],
    // Bar 1: Dm -> tritone shadow (Ab4 -> G4 -> F4 -> E4)
    [50, null, 57, null, 62, null, 68, null, 67, null, 65, 64, 62, null, 57, null],
    // Bar 2: Bb -> Ab dim gothic descent
    [46, null, 53, null, 58, null, 62, null, 61, null, 58, null, 56, 53, 57, null],
    // Bar 3: A7(b9) harmonic minor cadence
    [45, null, 52, null, 57, null, 61, 58, 57, null, 55, null, 52, null, 57, null],
    // Bar 4: Open Dm fifths with C# leading tone
    [50, null, 57, null, 65, null, 62, null, 61, null, 62, 65, 57, null, 53, null],
    // Bar 5: Gm -> tritone turn
    [43, null, 50, null, 55, null, 58, null, 56, null, 55, null, 53, 52, 50, null],
    // Bar 6: Eb Phrygian dread over D pedal
    [51, null, 58, null, 62, null, 67, null, 65, null, 63, null, 62, null, 61, null],
    // Bar 7: A7(b9) haunting unresolved turnaround
    [45, null, 52, null, 58, null, 61, null, 64, null, 61, 58, 57, null, 52, null]
  ];

  // Sustained cathedral pipe-organ fifths & dark triads
  const organProgressions = [
    [38, 45, 50],       // D5
    [38, 45, 50, 56],   // D5 + tritone shadow
    [34, 41, 46],       // Bb5
    [33, 40, 45],       // A5
    [38, 45, 50, 53],   // Dm
    [43, 50, 55],       // G5
    [39, 46, 51],       // Eb5
    [33, 40, 45, 49]    // A major gothic V
  ];

  const choirProgressions = [
    [50, 53, 57],
    [50, 56, 57],
    [46, 50, 53],
    [45, 49, 52, 58],
    [50, 53, 57, 62],
    [43, 46, 50],
    [51, 55, 58],
    [45, 49, 58]
  ];

  const arpRow = gothicArps[bar8];
  const organVoicing = organProgressions[bar8];
  const choirVoicing = choirProgressions[bar8];

  for (let i = 0; i < 16; i++) {
    const step = steps[i];

    // Haunting plucked gothic guitar arpeggio
    if (arpRow[i] !== null) {
      step.pluckMidi = arpRow[i];
    } else if (heat > 0.55 && (i === 5 || i === 13)) {
      // Extra agitated 16th ornament during combat
      step.pluckMidi = (arpRow[i - 1] ?? root + 24) + 1;
    }

    // Cathedral pipe organ sustained fifths
    if (i === 0) {
      step.organChord = organVoicing;
    } else if (i === 8 && (bar4 === 2 || bar4 === 3 || heat > 0.35)) {
      step.organChord = organVoicing;
    }

    // Distant stone vault chime on bar 0 & 4 even when calm
    if (i === 0 && (bar8 === 0 || bar8 === 4)) {
      step.metallic = 0.34;
    }

    // Combat Heat unlocks booming cathedral war-timpani & dissonant bowed-string swells
    if (heat > 0.25) {
      if (i === 0 || i === 6 || i === 8 || i === 12) {
        step.kick = (i === 0 || i === 8) ? 0.85 + heat * 0.15 : 0.62 + heat * 0.2;
      }
      if (i === 4 || i === 12 || (bar4 === 3 && (i === 14 || i === 15))) {
        step.snare = 0.58 + heat * 0.3;
      }
      if (i === 0 || i === 8) {
        step.metallic = Math.max(step.metallic, 0.45 + heat * 0.25);
      }
    }

    if (heat > 0.42) {
      // Dissonant bowed-string / abyssal choir swells
      if (i === 0 || (heat > 0.65 && i === 8)) {
        step.choirChord = choirVoicing;
      }
      // Deep organ pedal sub-bass pulse
      if (i === 0 || i === 8) {
        step.bassMidi = organVoicing[0];
        step.bassAccent = i === 0;
      }
    }

    if (heat > 0.68) {
      // Fierce war-timpani gallop + bowed dissonant stabs
      if (i === 3 || i === 10 || i === 14) step.kick = Math.max(step.kick, 0.72);
      if (i === 2 || i === 10) step.stabMidi = choirVoicing[choirVoicing.length - 1] + 12;
      if (i % 4 === 2) step.hat = 0.42;
    }
  }

  return { bpm: profile.bpm, steps };
}

// --- Stratum 4: Vascular Labyrinth (Abyssal Choir & Ritual Sub-Drums) ---
function buildStratum4Bar(profile, bar8, bar4, heat) {
  const steps = Array.from({ length: 16 }, emptyStep);
  const root = profile.rootMidi; // 36 (C2)
  const scale = profile.scale;   // C dark chromatic minor: 0,1,3,6,7,8,11

  const choirChords = [
    [48, 51, 55],       // Cm ("oo")
    [48, 51, 54],       // Cm(b5) tritone ("ah")
    [49, 51, 56],       // Db/Eb abyssal cluster
    [47, 51, 55, 60],   // B/Cm eerie inversion
    [44, 48, 51],       // Ab
    [42, 48, 51],       // Gb tritone shadow
    [49, 55, 56],       // Db/G minor-2nd tension
    [43, 47, 51, 55]    // G(b13) dark cadence
  ];

  const pedalRoots = [36, 36, 37, 35, 32, 30, 37, 31];
  const barPedal = pedalRoots[bar8];

  for (let i = 0; i < 16; i++) {
    const step = steps[i];

    // Eerie vowel-formant abyssal choir chords present throughout
    if (i === 0) {
      step.choirChord = choirChords[bar8];
    } else if (i === 8 && (bar4 === 1 || bar4 === 3 || heat > 0.35)) {
      step.choirChord = heat > 0.55
        ? [...choirChords[bar8], choirChords[bar8][0] + 12]
        : choirChords[bar8];
    }

    // Deep abyssal sub-pedal
    if (i === 0 || (i === 8 && bar4 % 2 === 1)) {
      step.bassMidi = barPedal;
      step.bassAccent = i === 0;
    }

    // Unsettling 76 BPM dark ritual heartbeat sub-drums
    if (i === 0 || i === 3 || i === 8) {
      step.kick = i === 0 ? 0.88 : (i === 3 ? 0.58 : 0.72);
    }
    if (bar4 === 3 && i === 11) step.kick = 0.64;

    // Sparse echoing metallic chimes
    if ((bar4 % 2 === 0 && (i === 5 || i === 13)) || (bar4 % 2 === 1 && (i === 7 || i === 15))) {
      step.metallic = 0.52 + heat * 0.25;
    }

    // Ghostly bone-harp pluck echoes on odd bars
    if (bar4 % 2 === 1 && (i === 4 || i === 10 || i === 14)) {
      step.pluckMidi = scaleNote(root, scale, (i + bar8) % scale.length, 2);
    }

    // Combat Heat intensifies visceral tribal sub-tom pulses & dissonant swells
    if (heat > 0.25) {
      if (i === 6 || i === 10 || i === 14) {
        step.kick = Math.max(step.kick, 0.65 + heat * 0.25);
      }
      if (i === 4 || i === 12 || (heat > 0.5 && (i === 14 || i === 15))) {
        step.snare = 0.62 + heat * 0.3;
      }
      if (i === 0) {
        step.organChord = [barPedal, barPedal + 6, barPedal + 12];
      }
    }

    if (heat > 0.48) {
      if (i % 4 === 2) {
        step.bassMidi = barPedal + (i === 10 ? 6 : 1);
        step.bassAccent = true;
      }
      if (i === 2 || i === 6 || i === 10 || i === 14) {
        step.arpMidi = scaleNote(root, scale, (i / 2 + bar8) % scale.length, 2);
      }
    }

    if (heat > 0.72) {
      if (i === 1 || i === 7 || i === 13) step.kick = Math.max(step.kick, 0.72);
      if (i === 4 || i === 12) step.stabMidi = choirChords[bar8][0] + 18;
      if (i % 2 === 0) step.hat = 0.46;
    }
  }

  return { bpm: profile.bpm, steps };
}

// --- Stratum 5: Living Core — Archon Malakor Boss Requiem ---
function buildStratum5Bar(profile, bar8, bar4, heat, bossPhase) {
  const phase = clamp(Math.round(Number(bossPhase) || 1), 1, 3);
  const bpm = profile.bpm + (phase === 2 ? 4 : phase === 3 ? 8 : 0);
  const steps = Array.from({ length: 16 }, emptyStep);
  const root = profile.rootMidi; // 38 (D2)
  const scale = profile.scale;   // D Phrygian + tritone: 0,1,3,5,6,7,8,10

  const barRootOffsets = [0, 1, 3, 7, 0, 10, 6, 1];
  const barRoot = root + barRootOffsets[bar8];

  const organVoicings = [
    [38, 45, 50],
    [39, 46, 51],
    [41, 48, 53],
    [45, 52, 57],
    [38, 45, 50, 53],
    [36, 43, 48],
    [44, 50, 56],
    [39, 45, 51]
  ];

  const choirVoicings = [
    [50, 53, 57],
    [51, 55, 58],
    [53, 56, 60],
    [57, 60, 64],
    [50, 53, 57],
    [48, 51, 55],
    [50, 56, 60],
    [51, 57, 61]
  ];

  const ostinatoOffsets = [0, 0, 12, 0, 1, 0, 7, 0, 0, 12, 6, 0, 8, 7, 1, 0];

  for (let i = 0; i < 16; i++) {
    const step = steps[i];

    // Driving bass ostinato (denser with combatHeat and bossPhase)
    const bassActive = phase >= 2 || heat > 0.35 || (i % 2 === 0 || i === 3 || i === 11 || i === 15);
    if (bassActive) {
      step.bassMidi = barRoot + ostinatoOffsets[(i + bar4) % 16];
      step.bassAccent = i % 4 === 0 || i === 6 || i === 14;
    }

    // War percussion escalating across Boss Phase 1 -> 2 -> 3
    if (phase === 1) {
      if (i === 0 || i === 4 || i === 8 || i === 10 || i === 12) step.kick = i === 0 ? 1.0 : 0.88;
      if (i === 4 || i === 12) step.snare = 0.94;
      if (i % 2 === 0) step.hat = i % 4 === 2 ? 0.65 : 0.38;
      if (i === 0 || i === 8 || (bar4 === 3 && i === 14)) step.metallic = 0.72;
    } else if (phase === 2) {
      // Phase 2 adds double-kick war drums + 16th hats
      if (i % 2 === 0 || (bar4 % 2 === 1 && i === 15)) step.kick = i % 4 === 0 ? 1.0 : 0.82;
      if (i === 4 || i === 12 || (bar4 === 3 && i === 14)) step.snare = 0.96;
      step.hat = i % 2 === 0 ? 0.62 : 0.42;
      if (i === 0 || i === 6 || i === 8 || i === 14) step.metallic = 0.78;
    } else {
      // Phase 3: relentless double-kick barrage, blazing fills & metallic clangs
      if (i % 2 === 0 || i === 3 || i === 7 || i === 11 || i === 15) {
        step.kick = i % 4 === 0 ? 1.0 : 0.86;
      }
      if (i === 4 || i === 12 || i === 14 || (bar4 >= 2 && i === 15)) step.snare = 1.0;
      step.hat = i % 2 === 0 ? 0.76 : 0.54;
      if (i % 4 === 0 || i === 6 || i === 14) step.metallic = 0.86;
    }

    // Combat heat extra percussive intensity even within phase 1
    if (heat > 0.5 && (i === 2 || i === 14)) {
      step.kick = Math.max(step.kick, 0.82);
    }
    if (heat > 0.65 && bar4 === 3 && (i === 13 || i === 15)) {
      step.snare = Math.max(step.snare, 0.82);
    }

    // Cathedral organ power chords
    if (i === 0 || i === 8) {
      const baseOrg = organVoicings[bar8];
      step.organChord = phase >= 3 ? [...baseOrg, baseOrg[0] + 24] : baseOrg;
    }

    // Abyssal formant choir (Phase 2+ adds octave doubling & step 8 re-articulation!)
    const baseChoir = choirVoicings[bar8];
    if (i === 0) {
      step.choirChord = phase >= 2
        ? [...baseChoir, baseChoir[0] + 12]
        : baseChoir;
    } else if (i === 8 && (phase >= 2 || heat > 0.6)) {
      step.choirChord = phase >= 3
        ? [...baseChoir, baseChoir[0] + 12, baseChoir[2] + 12]
        : [...baseChoir, baseChoir[0] + 12];
    }

    // Aggressive arpeggio stabs & counter-melodies
    if (phase === 1 && heat > 0.25) {
      if (i === 0 || i === 6 || i === 10 || i === 14) {
        step.stabMidi = scaleNote(root, scale, (i + bar8) % scale.length, 2);
      }
    } else if (phase === 2) {
      if (i % 2 === 0) {
        step.arpMidi = scaleNote(root, scale, (i / 2 + bar8) % scale.length, 2);
      }
      if (i === 0 || i === 3 || i === 6 || i === 10 || i === 14) {
        step.stabMidi = scaleNote(root, scale, (i + bar4) % scale.length, 2);
      }
      if (bar4 % 2 === 1 && (i === 4 || i === 8 || i === 12)) {
        step.pluckMidi = scaleNote(root, scale, (bar8 + i) % scale.length, 2);
      }
    } else if (phase >= 3) {
      // Blazing 16th arpeggio + relentless harmonic stabs
      step.arpMidi = scaleNote(root, scale, (i + bar8 * 2) % scale.length, 2);
      if (i === 0 || i === 2 || i === 6 || i === 8 || i === 10 || i === 14) {
        step.stabMidi = scaleNote(root, scale, (i + bar8) % scale.length, 2) + (i === 14 ? 12 : 0);
      }
      if (i % 4 === 0) {
        step.pluckMidi = scaleNote(root, scale, (i / 4 + bar8) % scale.length, 2);
      }
    }
  }

  return { bpm, steps };
}

// --- Special Narrative Phases: Boarding, Cascade, Epilogue ---
function buildBoardingBar(profile, bar8, bar4) {
  const steps = Array.from({ length: 16 }, emptyStep);
  const root = profile.rootMidi;
  const scale = profile.scale;
  const padChords = [
    [50, 57, 62],
    [50, 55, 62],
    [46, 53, 57],
    [45, 52, 57]
  ];

  steps[0].bassMidi = root + (bar4 === 2 ? -4 : bar4 === 3 ? -5 : 0);
  if (bar8 % 2 === 0) {
    steps[0].choirChord = padChords[bar4];
  }
  steps[4].arpMidi = scaleNote(root, scale, bar8 % scale.length, 2);
  steps[10].arpMidi = scaleNote(root, scale, (bar8 + 2) % scale.length, 2);
  if (bar4 === 3) {
    steps[14].metallic = 0.25;
  }
  return { bpm: profile.bpm, steps };
}

function buildCascadeBar(profile, bar8, bar4, heat) {
  const steps = Array.from({ length: 16 }, emptyStep);
  const root = profile.rootMidi;
  const scale = profile.scale;
  const climb = bar8; // Climbs over 8 bars for rising containment-breach tension

  for (let i = 0; i < 16; i++) {
    const step = steps[i];
    if (i % 2 === 0) {
      step.bassMidi = root + (i % 4 === 0 ? 0 : 1);
      step.bassAccent = i % 4 === 0;
    }
    if (i === 0 || i === 4 || i === 8 || i === 12) step.kick = 0.85;
    if (i === 4 || i === 12) step.snare = 0.65;
    step.hat = i % 2 === 0 ? 0.5 : 0.28;
    if (i === 0 || i === 6 || i === 12) step.metallic = 0.68;
    if (i % 2 === 0) {
      step.arpMidi = scaleNote(root, scale, (i / 2 + climb) % scale.length, 2);
    }
    if (i === 0) {
      step.organChord = [root, root + 6, root + 12];
      step.choirChord = [50, 56, 61 + (bar4 % 2)];
    }
    if (heat > 0.3 && (i === 3 || i === 11)) {
      step.stabMidi = scaleNote(root, scale, (climb + i) % scale.length, 2);
    }
  }
  return { bpm: profile.bpm, steps };
}

function buildEpilogueBar(profile, bar8) {
  const steps = Array.from({ length: 16 }, emptyStep);
  // Haunting unresolved D-minor space-cathedral shimmer (Dm9 -> Bbmaj7 -> C6/9 -> Dsus2)
  const chords = [
    [50, 53, 57, 64], // Dm9
    [50, 57, 62, 64], // Dsus2 shimmer
    [46, 53, 57, 62], // Bbmaj7
    [48, 55, 57, 62], // C6/9
    [50, 53, 57, 62], // Dm
    [45, 52, 57, 60], // Am
    [46, 53, 57, 64], // Bbmaj7(#11)
    [50, 57, 64, 69]  // Unresolved open D9 shimmer
  ];
  const organFifths = [
    [38, 45, 50],
    [38, 45, 50],
    [34, 41, 46],
    [36, 43, 48],
    [38, 45, 50],
    [33, 40, 45],
    [34, 41, 46],
    [38, 45, 50]
  ];
  const shimmerPlucks = [62, 64, 65, 69, 64, 62, 69, 74];

  steps[0].choirChord = chords[bar8];
  steps[0].organChord = organFifths[bar8];
  steps[0].pluckMidi = shimmerPlucks[bar8];
  steps[6].pluckMidi = shimmerPlucks[(bar8 + 2) % 8];
  steps[12].pluckMidi = shimmerPlucks[(bar8 + 5) % 8];
  steps[4].arpMidi = shimmerPlucks[(bar8 + 3) % 8] + 12;
  steps[10].arpMidi = shimmerPlucks[(bar8 + 1) % 8] + 12;
  if (bar8 % 2 === 0) {
    steps[8].metallic = 0.28;
  }

  return { bpm: profile.bpm, steps };
}

export function generateBarPattern(stratumId, barIndex, combatHeat = 0, bossPhase = 1) {
  const profile = getStratumScoreProfile(stratumId, typeof stratumId === 'string' ? stratumId : 'mine');
  const safeBar = Number.isFinite(Number(barIndex)) ? Math.floor(Number(barIndex)) : 0;
  const bar8 = ((safeBar % 8) + 8) % 8;
  const bar4 = ((safeBar % 4) + 4) % 4;
  const heat = clamp(Number.isFinite(Number(combatHeat)) ? Number(combatHeat) : 0, 0, 1);

  switch (profile.style) {
    case 'descent_industrial':
      return buildStratum1Bar(profile, bar8, bar4, heat);
    case 'excavation_hybrid':
      return buildStratum2Bar(profile, bar8, bar4, heat);
    case 'diablo_cathedral':
      return buildStratum3Bar(profile, bar8, bar4, heat);
    case 'vascular_dread':
      return buildStratum4Bar(profile, bar8, bar4, heat);
    case 'boss_requiem':
      return buildStratum5Bar(profile, bar8, bar4, heat, bossPhase);
    case 'boarding_ambient':
      return buildBoardingBar(profile, bar8, bar4);
    case 'cascade_tension':
      return buildCascadeBar(profile, bar8, bar4, heat);
    case 'epilogue_shimmer':
      return buildEpilogueBar(profile, bar8);
    default:
      return buildStratum1Bar(STRATUM_SCORE_PROFILES[1], bar8, bar4, heat);
  }
}

// --- Pure-JS Karplus-Strong Waveguide Plucked String Synthesizer ---
// Genuine fractional-delay waveguide model with pick-noise excitation, pick-position comb,
// 1-pole damped string-body lowpass loop, and warm acoustic guitar body resonance EQ.
export function synthesizeKarplusString(
  freqHz,
  durationSec = 1.6,
  sampleRate = 44100,
  brightness = 0.65,
  seed = 1337
) {
  const sr = clamp(Number.isFinite(Number(sampleRate)) ? Math.round(Number(sampleRate)) : 44100, 8000, 96000);
  const freq = clamp(Number.isFinite(Number(freqHz)) ? Number(freqHz) : 220, 27.5, sr * 0.42);
  const dur = clamp(Number.isFinite(Number(durationSec)) ? Number(durationSec) : 1.6, 0.05, 8.0);
  const bright = clamp(Number.isFinite(Number(brightness)) ? Number(brightness) : 0.65, 0.05, 1.0);
  let rng = (Number.isFinite(Number(seed)) ? (Math.floor(Number(seed)) >>> 0) : 1337) || 1;

  const nextRand = () => {
    rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
    return (rng / 0xffffffff) * 2 - 1;
  };

  const numSamples = Math.max(64, Math.floor(dur * sr));
  const out = new Float32Array(numSamples);

  // Two-point damped string lowpass inside loop: y[n] = (1 - dampS) * x[n] + dampS * x[n - 1]
  // Low-frequency phase delay is exactly dampS samples; higher brightness yields lighter HF damping.
  const dampS = clamp(0.5 - bright * 0.34, 0.14, 0.5);

  // Fractional waveguide delay line (integer delay + 1st-order Thiran allpass for exact tuning)
  const exactPeriod = sr / freq;
  const rawDelay = Math.max(2.2, exactPeriod - dampS);
  const delayLen = Math.max(2, Math.floor(rawDelay - 0.1));
  const frac = rawDelay - delayLen;
  const apCoeff = (1 - frac) / (1 + frac);

  // Pick-noise burst excitation with pick-hardness lowpass & acoustic pick-position comb filter
  const delayLine = new Float32Array(delayLen);
  const rawExc = new Float32Array(delayLen);
  const excAlpha = clamp(0.18 + bright * 0.72, 0.15, 0.92);
  let excPrev = 0;
  let excMean = 0;
  for (let i = 0; i < delayLen; i++) {
    const n = nextRand();
    excPrev += excAlpha * (n - excPrev);
    rawExc[i] = excPrev;
    excMean += excPrev;
  }
  excMean /= delayLen;

  // Pluck near ~18% string length for rich gothic 12-string acoustic harmonic contour
  const pickPosSamples = Math.max(1, Math.min(delayLen - 1, Math.round(delayLen * 0.18)));
  let combMean = 0;
  for (let i = 0; i < delayLen; i++) {
    const a = rawExc[i] - excMean;
    const b = rawExc[(i - pickPosSamples + delayLen) % delayLen] - excMean;
    const val = a - 0.55 * b;
    delayLine[i] = val;
    combMean += val;
  }
  combMean /= delayLen;
  for (let i = 0; i < delayLen; i++) {
    delayLine[i] -= combMean;
  }

  // Frequency-compensated per-cycle decay gain for natural acoustic string sustain
  const cycles = Math.max(4, freq * dur * (0.72 + bright * 0.35));
  const decayRho = clamp(Math.pow(0.006, 1 / cycles), 0.984, 0.9993);

  // Acoustic guitar wooden body resonance EQ (Helmholtz air A0 ~108Hz + spruce top T1 ~218Hz)
  const makePeakingBiquad = (fc, Q, gainDb) => {
    const w0 = (2 * Math.PI * clamp(fc, 30, sr * 0.42)) / sr;
    const A = Math.pow(10, gainDb / 40);
    const alpha = Math.sin(w0) / (2 * Q);
    const cosW0 = Math.cos(w0);
    const b0 = 1 + alpha * A;
    const b1 = -2 * cosW0;
    const b2 = 1 - alpha * A;
    const a0 = 1 + alpha / A;
    const a1 = -2 * cosW0;
    const a2 = 1 - alpha / A;
    return {
      b0: b0 / a0, b1: b1 / a0, b2: b2 / a0,
      a1: a1 / a0, a2: a2 / a0,
      x1: 0, x2: 0, y1: 0, y2: 0
    };
  };
  const stepBiquad = (bq, x) => {
    const y = bq.b0 * x + bq.b1 * bq.x1 + bq.b2 * bq.x2 - bq.a1 * bq.y1 - bq.a2 * bq.y2;
    bq.x2 = bq.x1;
    bq.x1 = x;
    bq.y2 = bq.y1;
    bq.y1 = y;
    return y;
  };

  const bodyAir = makePeakingBiquad(108, 2.2, 4.2);
  const bodyWood = makePeakingBiquad(218, 1.9, 3.2);
  const warmAlpha = clamp(1 - Math.exp((-2 * Math.PI * (2200 + bright * 3400)) / sr), 0.08, 0.95);

  let readPtr = 0;
  let lpPrev = delayLine[delayLen - 1];
  let apInPrev = 0;
  let apOutPrev = 0;
  let warmState = 0;
  let dcXPrev = 0;
  let dcYPrev = 0;
  let peak = 0;

  for (let i = 0; i < numSamples; i++) {
    const raw = delayLine[readPtr];

    // Damped waveguide string lowpass
    const damped = decayRho * ((1 - dampS) * raw + dampS * lpPrev);
    lpPrev = raw;

    // 1st-order Thiran allpass fractional delay
    const fracDelayed = apCoeff * damped + apInPrev - apCoeff * apOutPrev;
    apInPrev = damped;
    apOutPrev = fracDelayed;

    delayLine[readPtr] = fracDelayed;
    readPtr++;
    if (readPtr >= delayLen) readPtr = 0;

    // Acoustic guitar body resonance EQ + warm wooden top-end rolloff + DC block
    let sample = stepBiquad(bodyAir, raw);
    sample = stepBiquad(bodyWood, sample);
    warmState += warmAlpha * (sample - warmState);
    const dcBlocked = warmState - dcXPrev + 0.996 * dcYPrev;
    dcXPrev = warmState;
    dcYPrev = dcBlocked;

    out[i] = dcBlocked;
    const abs = Math.abs(dcBlocked);
    if (abs > peak) peak = abs;
  }

  // Clean normalization + de-click micro fade-in & smooth tail fade-out
  const norm = peak > 1e-6 ? (0.92 / peak) : 0;
  const fadeInLen = Math.min(Math.floor(sr * 0.0018), Math.floor(numSamples * 0.1));
  const fadeOutLen = Math.min(Math.floor(sr * 0.03), Math.floor(numSamples * 0.25));
  for (let i = 0; i < numSamples; i++) {
    let s = out[i] * norm;
    if (i < fadeInLen) {
      s *= i / Math.max(1, fadeInLen);
    } else if (i > numSamples - fadeOutLen) {
      s *= (numSamples - i) / Math.max(1, fadeOutLen);
    }
    out[i] = clamp(s, -1, 1);
  }

  return out;
}

// --- Saturation & Nonlinear Waveshaper Curve Builders ---
function makeAsymmetricDriveCurve(drive = 3.8, samples = 512) {
  const curve = new Float32Array(samples);
  const k = Math.max(0.5, drive);
  const normPos = Math.tanh(k) || 1;
  for (let i = 0; i < samples; i++) {
    const x = (i / (samples - 1)) * 2 - 1;
    // Asymmetric diode/tube clip for rich even + odd industrial guitar harmonics
    const shaped = x >= 0
      ? Math.tanh(x * k * 1.15) / normPos
      : (Math.tanh(x * k * 0.82) - 0.11 * x * x) / normPos;
    curve[i] = clamp(shaped, -1, 1);
  }
  return curve;
}

function makeTapeSatCurve(drive = 1.55, samples = 512) {
  const curve = new Float32Array(samples);
  const k = Math.max(0.4, drive);
  const denom = Math.tanh(k) || 1;
  for (let i = 0; i < samples; i++) {
    const x = (i / (samples - 1)) * 2 - 1;
    curve[i] = Math.tanh(x * k) / denom;
  }
  return curve;
}

// Map profile.reverbMix (0.25..0.72) into generous subterranean cavern routing (0.38..0.72)
function computeStratumReverbSend(profile) {
  const raw = profile && Number.isFinite(profile.reverbMix) ? profile.reverbMix : 0.45;
  return clamp(0.38 + ((raw - 0.25) / 0.47) * 0.34, 0.38, 0.72);
}

// --- Procedural Noise & High-Voltage Arc-Crackle Buffers (zero external samples) ---
function createArcCrackleBuffer(ctx) {
  if (!ctx || typeof ctx.createBuffer !== 'function') return null;
  try {
    const sr = ctx.sampleRate || 44100;
    const len = Math.max(256, Math.floor(sr * 1.0));
    const buf = ctx.createBuffer(1, len, sr);
    const ch = buf && typeof buf.getChannelData === 'function' ? buf.getChannelData(0) : null;
    if (!ch) return null;

    let seed = 0x9e3779b9;
    let burstLeft = 0;
    let burstPolarity = 1;
    let prev = 0;
    for (let i = 0; i < len; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const u = seed / 0xffffffff;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const n = (seed / 0xffffffff) * 2 - 1;

      if (burstLeft <= 0 && u < 0.018) {
        burstLeft = 3 + (seed % 14);
        burstPolarity = n >= 0 ? 1 : -1;
      }

      let sample = 0;
      if (burstLeft > 0) {
        // Sharp jagged electrical discharge spike + rapid polarity snap
        const decay = burstLeft / 16;
        sample = (n * 0.72 + burstPolarity * 0.48) * clamp(decay * 1.6, 0.25, 1.0);
        burstPolarity = -burstPolarity * 0.85;
        burstLeft--;
      } else {
        // Subtle high-voltage corona hiss floor
        sample = n * 0.04;
      }
      // Slight high-pass differentiation for harsh electrical snap
      const diff = sample - prev * 0.62;
      prev = sample;
      ch[i] = clamp(diff, -1, 1);
    }
    return buf;
  } catch {
    return null;
  }
}

function createFallbackNoiseBuffers(ctx) {
  if (!ctx || typeof ctx.createBuffer !== 'function') return null;
  try {
    const sr = ctx.sampleRate || 44100;
    const len = Math.max(256, Math.floor(sr * 1.0));
    const white = ctx.createBuffer(1, len, sr);
    const pink = ctx.createBuffer(1, len, sr);
    const w = white && typeof white.getChannelData === 'function' ? white.getChannelData(0) : null;
    const p = pink && typeof pink.getChannelData === 'function' ? pink.getChannelData(0) : null;
    if (w && p) {
      let seed = 0x51a51a51;
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const r = (seed / 0xffffffff) * 2 - 1;
        w[i] = r;
        b0 = 0.997 * b0 + r * 0.029;
        b1 = 0.985 * b1 + r * 0.032;
        b2 = 0.950 * b2 + r * 0.048;
        p[i] = (b0 + b1 + b2 + r * 0.18) * 0.45;
      }
    }
    return { white, pink, arcCrackle: createArcCrackleBuffer(ctx) };
  } catch {
    return null;
  }
}

// --- WebAudio Procedural Synthesis & Lookahead Sequencer ---
export function createArea51MusicScore(ctx, musicBus, reverbSend, noiseBuffers = null) {
  const TICK_MS = 28;
  const LOOKAHEAD_SEC = 0.11;
  const HEAT_ATTACK_TAU = 0.6;
  const HEAT_RELEASE_TAU = 4.5;

  let isRunning = false;
  let disposed = false;
  let timerId = null;

  let floorNum = 1;
  let phase = 'mine';
  let bossPhase = 1;
  let targetHeat = 0;
  let currentHeat = 0;
  let volume = 0.78;
  let activeProfile = getStratumScoreProfile(floorNum, phase);

  let barIndex = 0;
  let stepIndex = 0;
  let nextStepTime = 0;
  let lastTickAudioTime = 0;
  let currentBarPattern = generateBarPattern(activeProfile.id, barIndex, currentHeat, bossPhase);
  let realityShiftCents = 0;
  let scheduledStepsCount = 0;

  const activeNodes = new Set();
  const activeTonalOscs = new Set();
  const karplusCache = new Map();

  // Audio buses & procedural noise sources
  const hasAudio = Boolean(ctx && typeof ctx.createGain === 'function' && typeof ctx.createOscillator === 'function');
  const baseBuffers = noiseBuffers || (hasAudio ? createFallbackNoiseBuffers(ctx) : null);
  const arcCrackleBuffer = (baseBuffers && baseBuffers.arcCrackle) || (hasAudio ? createArcCrackleBuffer(ctx) : null);
  const buffers = baseBuffers
    ? { ...baseBuffers, arcCrackle: arcCrackleBuffer }
    : (arcCrackleBuffer ? { arcCrackle: arcCrackleBuffer } : null);

  // Precomputed saturation curves (shared across voices, zero per-note allocations)
  const curveTapeMaster = makeTapeSatCurve(1.48);
  const curveKickSat = makeTapeSatCurve(2.25);
  const curveGuitarDrive = makeAsymmetricDriveCurve(3.85);
  const curveGuitarHeavy = makeAsymmetricDriveCurve(5.2);
  const curveAnvilClip = makeAsymmetricDriveCurve(4.4);

  let musicOut = null;
  let dryBus = null;
  let wetSend = null;
  let warmShelf = null;
  let highCutFilter = null;
  let tapeSat = null;
  let realityFilter = null;

  function createShaper(curve) {
    if (!ctx || typeof ctx.createWaveShaper !== 'function') return null;
    try {
      const ws = ctx.createWaveShaper();
      ws.curve = curve;
      ws.oversample = '2x';
      return ws;
    } catch {
      return null;
    }
  }

  if (hasAudio) {
    try {
      // Dedicated stereo musicOut with low-end warmth, 7.5kHz high-cut ceiling, and subtle tape saturation
      musicOut = ctx.createGain();
      musicOut.gain.value = volume;

      dryBus = ctx.createGain();
      dryBus.gain.value = 1.0;

      let chain = dryBus;

      if (typeof ctx.createBiquadFilter === 'function') {
        warmShelf = ctx.createBiquadFilter();
        warmShelf.type = 'lowshelf';
        warmShelf.frequency.value = 105;
        if (warmShelf.gain) warmShelf.gain.value = 2.2;
        chain.connect(warmShelf);
        chain = warmShelf;

        // Gentle high-cut above 7.5kHz eliminates digital harshness on studio headphones
        highCutFilter = ctx.createBiquadFilter();
        highCutFilter.type = 'lowpass';
        highCutFilter.frequency.value = 7500;
        highCutFilter.Q.value = 0.65;
        chain.connect(highCutFilter);
        chain = highCutFilter;
      }

      tapeSat = createShaper(curveTapeMaster);
      if (tapeSat) {
        chain.connect(tapeSat);
        chain = tapeSat;
      }

      if (typeof ctx.createBiquadFilter === 'function') {
        realityFilter = ctx.createBiquadFilter();
        realityFilter.type = 'lowpass';
        realityFilter.frequency.value = 18000;
        realityFilter.Q.value = 0.7;
        chain.connect(realityFilter);
        chain = realityFilter;
      }

      chain.connect(musicOut);

      const destinationBus = musicBus || ctx.destination;
      if (destinationBus) {
        musicOut.connect(destinationBus);
      }

      // Generous subterranean cavern reverb routing (0.38..0.72 depending on stratum)
      wetSend = ctx.createGain();
      wetSend.gain.value = computeStratumReverbSend(activeProfile) * volume;
      if (reverbSend) {
        wetSend.connect(reverbSend);
      } else if (destinationBus) {
        wetSend.connect(musicOut);
      }
    } catch {
      // Degrade gracefully under partial mock environments
    }
  }

  function safeParam(param, method, ...args) {
    if (!param || typeof param[method] !== 'function') return;
    try {
      param[method](...args);
    } catch { /* noop */ }
  }

  function trackSource(node, stopTime, isTonal = false) {
    activeNodes.add(node);
    const tonalEntry = isTonal ? { osc: node, stopTime } : null;
    if (tonalEntry) activeTonalOscs.add(tonalEntry);

    const cleanup = () => {
      activeNodes.delete(node);
      if (tonalEntry) activeTonalOscs.delete(tonalEntry);
      try { node.disconnect(); } catch { /* noop */ }
    };
    try {
      node.onended = cleanup;
    } catch { /* noop */ }

    if (realityShiftCents !== 0 && isTonal && node.detune) {
      safeParam(node.detune, 'setValueAtTime', realityShiftCents, ctx.currentTime);
      safeParam(node.detune, 'setTargetAtTime', 0, ctx.currentTime + 0.03, 0.14);
    }
  }

  function routeVoice(voiceGain, wetAmount = 0.35, pan = 0) {
    if (!dryBus) return;
    let out = voiceGain;
    if (typeof ctx.createStereoPanner === 'function' && Math.abs(pan) > 0.01) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = clamp(pan, -0.88, 0.88);
      voiceGain.connect(panner);
      out = panner;
    }
    out.connect(dryBus);
    if (wetSend && wetAmount > 0.01) {
      const sendG = ctx.createGain();
      sendG.gain.value = clamp(wetAmount, 0, 1.35);
      out.connect(sendG);
      sendG.connect(wetSend);
    }
  }

  function makeNoiseSource(bufKey, time, dur) {
    if (!buffers || !ctx || typeof ctx.createBufferSource !== 'function') return null;
    const buf = buffers[bufKey] || buffers.white || buffers.pink;
    if (!buf) return null;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const offset = buf.duration > 0.2 ? ((barIndex * 0.17 + stepIndex * 0.073) % (buf.duration - 0.1)) : 0;
    src.start(time, offset);
    src.stop(time + dur + 0.02);
    trackSource(src, time + dur + 0.02, false);
    return src;
  }

  function getKarplusAudioBuffer(freqHz, durationSec, brightness, seed) {
    if (!ctx || typeof ctx.createBuffer !== 'function') return null;
    const sr = ctx.sampleRate || 44100;
    const key = `${Math.round(freqHz * 10)}_${Math.round(durationSec * 10)}_${Math.round(brightness * 100)}_${seed}`;
    if (karplusCache.has(key)) return karplusCache.get(key);

    const samples = synthesizeKarplusString(freqHz, durationSec, sr, brightness, seed);
    const buf = ctx.createBuffer(1, samples.length, sr);
    if (buf && typeof buf.getChannelData === 'function') {
      buf.getChannelData(0).set(samples);
    }
    if (karplusCache.size >= 72) {
      const oldestKey = karplusCache.keys().next().value;
      if (oldestKey !== undefined) karplusCache.delete(oldestKey);
    }
    karplusCache.set(key, buf);
    return buf;
  }

  // --- Instrument 1: Heavy Distorted Industrial Bass / Palm-Muted Drop-D Chug & Bowed Contrabass ---
  function playAcidBass(time, midi, stepDur, accent, heat, style) {
    if (!hasAudio || !dryBus) return;
    try {
      const rawFreq = midiToHz(midi);
      const isGothicPedal = style === 'diablo_cathedral' || style === 'vascular_dread' || style === 'boarding_ambient';
      const isHeavySubStyle = style === 'excavation_hybrid';

      if (isGothicPedal) {
        // Lush Bowed Contrabass / Deep Cathedral Sub-Pedal Dread
        const baseFreq = rawFreq > 98 ? rawFreq * 0.5 : rawFreq;
        const dur = stepDur * 2.8;
        const stopT = time + dur + 0.16;

        const sub = ctx.createOscillator();
        sub.type = 'sine';
        safeParam(sub.frequency, 'setValueAtTime', Math.max(28, baseFreq), time);

        const bowA = ctx.createOscillator();
        bowA.type = 'sawtooth';
        safeParam(bowA.frequency, 'setValueAtTime', baseFreq, time);
        safeParam(bowA.detune, 'setValueAtTime', -6, time);

        const bowB = ctx.createOscillator();
        bowB.type = 'sawtooth';
        safeParam(bowB.frequency, 'setValueAtTime', baseFreq, time);
        safeParam(bowB.detune, 'setValueAtTime', 7, time);

        const bodyFlt = ctx.createBiquadFilter();
        bodyFlt.type = 'lowpass';
        safeParam(bodyFlt.frequency, 'setValueAtTime', 340 + heat * 260, time);
        safeParam(bodyFlt.Q, 'setValueAtTime', 1.6, time);

        const growl = ctx.createBiquadFilter();
        growl.type = 'peaking';
        safeParam(growl.frequency, 'setValueAtTime', 145, time);
        safeParam(growl.Q, 'setValueAtTime', 1.4, time);
        safeParam(growl.gain, 'setValueAtTime', 3.5, time);

        const subG = ctx.createGain();
        subG.gain.value = 0.62;
        const bowG = ctx.createGain();
        bowG.gain.value = 0.38;

        const amp = ctx.createGain();
        const peakAmp = (accent ? 0.23 : 0.17) * (style === 'boarding_ambient' ? 0.72 : 1.0);
        safeParam(amp.gain, 'setValueAtTime', 0.0001, time);
        safeParam(amp.gain, 'linearRampToValueAtTime', peakAmp, time + 0.055);
        safeParam(amp.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur + 0.12);

        sub.connect(subG);
        subG.connect(amp);
        bowA.connect(bodyFlt);
        bowB.connect(bodyFlt);
        bodyFlt.connect(growl);
        growl.connect(bowG);
        bowG.connect(amp);
        routeVoice(amp, 0.56, 0);

        sub.start(time);
        bowA.start(time);
        bowB.start(time);
        sub.stop(stopT);
        bowA.stop(stopT);
        bowB.stop(stopT);
        trackSource(sub, stopT, true);
        trackSource(bowA, stopT, true);
        trackSource(bowB, stopT, true);
        return;
      }

      // Heavy Nine-Inch-Nails / Descent II Industrial Bass & Palm-Muted Drop-D Guitar Chug
      // Keep octave leaps grounded in heavy low-end weight (zero high-pitched acid squeaks)
      const chugFreq = midi >= 50 ? rawFreq * 0.5 : rawFreq;
      const subFreq = Math.max(30, isHeavySubStyle ? chugFreq * 0.5 : (chugFreq > 78 ? chugFreq * 0.5 : chugFreq));
      const dur = isHeavySubStyle ? stepDur * 1.65 : stepDur * (accent ? 0.96 : 0.72);
      const stopT = time + dur + 0.07;

      // 1) Clean Sub-Sine Foundation (rock-solid mono low end)
      const sub = ctx.createOscillator();
      sub.type = 'sine';
      safeParam(sub.frequency, 'setValueAtTime', subFreq, time);

      const subLp = ctx.createBiquadFilter();
      subLp.type = 'lowpass';
      safeParam(subLp.frequency, 'setValueAtTime', 180, time);
      safeParam(subLp.Q, 'setValueAtTime', 0.7, time);

      const subAmp = ctx.createGain();
      const subPeak = (accent ? 0.24 : 0.18) * (isHeavySubStyle ? 1.12 : 1.0);
      safeParam(subAmp.gain, 'setValueAtTime', 0.0001, time);
      safeParam(subAmp.gain, 'linearRampToValueAtTime', subPeak, time + 0.005);
      safeParam(subAmp.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur + 0.045);

      sub.connect(subLp);
      subLp.connect(subAmp);
      routeVoice(subAmp, 0.14, 0);

      // 2) Asymmetric-Clipped Saw/Square Industrial Chug -> Guitar Cabinet LP (900..2200Hz) + 260Hz Mid-Growl
      const saw = ctx.createOscillator();
      saw.type = 'sawtooth';
      safeParam(saw.frequency, 'setValueAtTime', chugFreq, time);
      safeParam(saw.detune, 'setValueAtTime', -7, time);

      const sq = ctx.createOscillator();
      sq.type = 'square';
      safeParam(sq.frequency, 'setValueAtTime', chugFreq, time);
      safeParam(sq.detune, 'setValueAtTime', 8, time);

      const sqGain = ctx.createGain();
      sqGain.gain.value = 0.58;

      const driveIn = ctx.createGain();
      driveIn.gain.value = 1.15 + heat * 0.65 + (accent ? 0.35 : 0);

      const shaper = createShaper(heat > 0.55 || style === 'boss_requiem' ? curveGuitarHeavy : curveGuitarDrive);

      // Guitar-cabinet lowpass strictly capped inside 900..2200Hz (thick, dark, ZERO squeaky bleeps)
      const cabLp = ctx.createBiquadFilter();
      cabLp.type = 'lowpass';
      const cabPeak = clamp(1050 + heat * 820 + (accent ? 330 : 0), 900, 2200);
      const cabRest = clamp(620 + heat * 280, 480, 1050);
      safeParam(cabLp.frequency, 'setValueAtTime', cabPeak, time);
      safeParam(cabLp.frequency, 'exponentialRampToValueAtTime', cabRest, time + Math.min(dur, 0.13));
      safeParam(cabLp.Q, 'setValueAtTime', clamp(1.4 + heat * 1.2 + (accent ? 0.7 : 0), 1.0, 3.4), time);

      // Resonant 260Hz cabinet chest mid-growl
      const midGrowl = ctx.createBiquadFilter();
      midGrowl.type = 'peaking';
      safeParam(midGrowl.frequency, 'setValueAtTime', 260, time);
      safeParam(midGrowl.Q, 'setValueAtTime', 1.65, time);
      safeParam(midGrowl.gain, 'setValueAtTime', 4.5 + heat * 2.4, time);

      const chugPeak = (accent ? 0.175 : 0.125) * (style === 'boss_requiem' ? 1.1 : 1.0);
      const chugAmpL = ctx.createGain();
      safeParam(chugAmpL.gain, 'setValueAtTime', 0.0001, time);
      safeParam(chugAmpL.gain, 'linearRampToValueAtTime', chugPeak, time + 0.004);
      safeParam(chugAmpL.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur + 0.025);

      // Subtle stereo chorus twin (panned opposite with gentle micro-width)
      const chugAmpR = ctx.createGain();
      safeParam(chugAmpR.gain, 'setValueAtTime', 0.0001, time + 0.006);
      safeParam(chugAmpR.gain, 'linearRampToValueAtTime', chugPeak * 0.76, time + 0.011);
      safeParam(chugAmpR.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur + 0.03);

      saw.connect(driveIn);
      sq.connect(sqGain);
      sqGain.connect(driveIn);
      if (shaper) {
        driveIn.connect(shaper);
        shaper.connect(cabLp);
      } else {
        driveIn.connect(cabLp);
      }
      cabLp.connect(midGrowl);
      midGrowl.connect(chugAmpL);
      midGrowl.connect(chugAmpR);

      const chugWet = style === 'boss_requiem' ? 0.34 : 0.24;
      routeVoice(chugAmpL, chugWet, -0.26);
      routeVoice(chugAmpR, chugWet, 0.26);

      // Palm-muted pick-scrape transient on accented industrial chugs
      if (accent) {
        const pick = makeNoiseSource('pink', time, 0.016);
        if (pick) {
          const pf = ctx.createBiquadFilter();
          pf.type = 'bandpass';
          safeParam(pf.frequency, 'setValueAtTime', 640 + heat * 320, time);
          safeParam(pf.Q, 'setValueAtTime', 1.6, time);
          const pg = ctx.createGain();
          safeParam(pg.gain, 'setValueAtTime', 0.14, time);
          safeParam(pg.gain, 'exponentialRampToValueAtTime', 0.001, time + 0.014);
          pick.connect(pf);
          pf.connect(pg);
          routeVoice(pg, 0.2, 0);
        }
      }

      sub.start(time);
      saw.start(time);
      sq.start(time);
      sub.stop(stopT);
      saw.stop(stopT);
      sq.stop(stopT);
      trackSource(sub, stopT, true);
      trackSource(saw, stopT, true);
      trackSource(sq, stopT, true);
    } catch { /* noop */ }
  }

  // --- Instrument 2: Cinema Sub-Punch Kick & Physical Modal War Timpani ---
  function triggerWarTimpani(time, vel, rootMidi, levelScale = 1.0) {
    const baseFreq = clamp(midiToHz(rootMidi), 46, 98);
    const dur = 0.58;
    const amp = ctx.createGain();
    safeParam(amp.gain, 'setValueAtTime', 0.0001, time);
    safeParam(amp.gain, 'linearRampToValueAtTime', 0.34 * vel * levelScale, time + 0.008);
    safeParam(amp.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur);
    routeVoice(amp, 0.64, 0);

    // Authentic circular-membrane modal frequency ratios: [1.0, 1.504, 1.98] with impact pitch-bend
    const modes = [
      { ratio: 1.0, gain: 0.72, decay: dur, bend: 1.19 },
      { ratio: 1.504, gain: 0.30, decay: 0.30, bend: 1.13 },
      { ratio: 1.98, gain: 0.14, decay: 0.18, bend: 1.10 }
    ];
    for (const m of modes) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      const targetHz = baseFreq * m.ratio;
      safeParam(o.frequency, 'setValueAtTime', targetHz * m.bend, time);
      safeParam(o.frequency, 'exponentialRampToValueAtTime', targetHz, time + 0.068);
      const mg = ctx.createGain();
      safeParam(mg.gain, 'setValueAtTime', m.gain, time);
      safeParam(mg.gain, 'exponentialRampToValueAtTime', 0.001, time + m.decay);
      o.connect(mg);
      mg.connect(amp);
      o.start(time);
      o.stop(time + m.decay + 0.04);
      trackSource(o, time + m.decay + 0.04, true);
    }

    // Heavy felt-mallet calfskin thud transient
    const mallet = makeNoiseSource('pink', time, 0.045);
    if (mallet) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      safeParam(lp.frequency, 'setValueAtTime', 340, time);
      safeParam(lp.frequency, 'exponentialRampToValueAtTime', 110, time + 0.04);
      const mg = ctx.createGain();
      safeParam(mg.gain, 'setValueAtTime', 0.28 * vel * levelScale, time);
      safeParam(mg.gain, 'exponentialRampToValueAtTime', 0.001, time + 0.04);
      mallet.connect(lp);
      lp.connect(mg);
      mg.connect(amp);
    }
  }

  function playKick(time, vel, style, rootMidi) {
    if (!hasAudio || !dryBus) return;
    try {
      const isTimpani = style === 'diablo_cathedral' || style === 'vascular_dread';
      if (isTimpani) {
        triggerWarTimpani(time, vel, rootMidi, 1.0);
        return;
      }

      // Massive Cinema Punch Kick: 140Hz -> 36Hz sub-sine + woody beater click + soft-clip saturation
      const dur = 0.27;
      const sum = ctx.createGain();
      sum.gain.value = 1.0;

      const body = ctx.createOscillator();
      body.type = 'sine';
      safeParam(body.frequency, 'setValueAtTime', 140, time);
      safeParam(body.frequency, 'exponentialRampToValueAtTime', 48, time + 0.038);
      safeParam(body.frequency, 'exponentialRampToValueAtTime', 36, time + dur);

      const bodyG = ctx.createGain();
      safeParam(bodyG.gain, 'setValueAtTime', 0.0001, time);
      safeParam(bodyG.gain, 'linearRampToValueAtTime', 0.96, time + 0.0025);
      safeParam(bodyG.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur);
      body.connect(bodyG);
      bodyG.connect(sum);

      // Woody beater transient (pitched wood knock + filtered noise snap)
      const beater = ctx.createOscillator();
      beater.type = 'triangle';
      safeParam(beater.frequency, 'setValueAtTime', 285, time);
      safeParam(beater.frequency, 'exponentialRampToValueAtTime', 84, time + 0.015);
      const beaterG = ctx.createGain();
      safeParam(beaterG.gain, 'setValueAtTime', 0.34, time);
      safeParam(beaterG.gain, 'exponentialRampToValueAtTime', 0.001, time + 0.018);
      beater.connect(beaterG);
      beaterG.connect(sum);

      const clickNoise = makeNoiseSource('pink', time, 0.018);
      if (clickNoise) {
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        safeParam(bp.frequency, 'setValueAtTime', 980, time);
        safeParam(bp.Q, 'setValueAtTime', 1.8, time);
        const cg = ctx.createGain();
        safeParam(cg.gain, 'setValueAtTime', 0.24, time);
        safeParam(cg.gain, 'exponentialRampToValueAtTime', 0.001, time + 0.014);
        clickNoise.connect(bp);
        bp.connect(cg);
        cg.connect(sum);
      }

      // Soft-clip saturation + tight lowpass for chest-thumping analog weight
      const sat = createShaper(curveKickSat);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      safeParam(lp.frequency, 'setValueAtTime', 2600, time);
      safeParam(lp.Q, 'setValueAtTime', 0.7, time);

      const amp = ctx.createGain();
      safeParam(amp.gain, 'setValueAtTime', 0.42 * vel, time);

      if (sat) {
        sum.connect(sat);
        sat.connect(lp);
      } else {
        sum.connect(lp);
      }
      lp.connect(amp);
      routeVoice(amp, 0.16, 0);

      body.start(time);
      beater.start(time);
      body.stop(time + dur + 0.03);
      beater.stop(time + 0.03);
      trackSource(body, time + dur + 0.03, false);
      trackSource(beater, time + 0.03, false);

      // In Stratum V Boss Requiem, layer War Timpani boom beneath heavy downbeats
      if (style === 'boss_requiem' && vel >= 0.95) {
        triggerWarTimpani(time, vel, rootMidi, 0.42);
      }
    } catch { /* noop */ }
  }

  // --- Instrument 3: Industrial Snare / Hydraulic Slam & Cathedral War Drum ---
  function playSnare(time, vel, style) {
    if (!hasAudio || !dryBus) return;
    try {
      const isRitual = style === 'diablo_cathedral' || style === 'vascular_dread';
      const dur = isRitual ? 0.28 : 0.17;

      // 1) Low-mid body thump (190Hz -> 92Hz industrial slam; 138Hz -> 62Hz cathedral war-drum)
      const body = ctx.createOscillator();
      body.type = 'sine';
      safeParam(body.frequency, 'setValueAtTime', isRitual ? 138 : 190, time);
      safeParam(body.frequency, 'exponentialRampToValueAtTime', isRitual ? 62 : 92, time + 0.085);

      const bodySat = createShaper(curveKickSat);
      const bg = ctx.createGain();
      safeParam(bg.gain, 'setValueAtTime', 0.0001, time);
      safeParam(bg.gain, 'linearRampToValueAtTime', (isRitual ? 0.26 : 0.24) * vel, time + 0.0025);
      safeParam(bg.gain, 'exponentialRampToValueAtTime', 0.0008, time + 0.11);

      if (bodySat) {
        body.connect(bodySat);
        bodySat.connect(bg);
      } else {
        body.connect(bg);
      }
      routeVoice(bg, isRitual ? 0.62 : 0.36, 0);
      body.start(time);
      body.stop(time + 0.13);
      trackSource(body, time + 0.13, false);

      // 2) Tight gated noise crack (shaped away from harsh HF fizz) + lush subterranean room tail
      const src = makeNoiseSource(isRitual ? 'pink' : 'white', time, dur + 0.04);
      if (src) {
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        safeParam(bp.frequency, 'setValueAtTime', isRitual ? 540 : 1420, time);
        safeParam(bp.frequency, 'exponentialRampToValueAtTime', isRitual ? 210 : 660, time + dur);
        safeParam(bp.Q, 'setValueAtTime', isRitual ? 1.3 : 1.05, time);

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        safeParam(lp.frequency, 'setValueAtTime', isRitual ? 2400 : 5800, time);

        const ng = ctx.createGain();
        safeParam(ng.gain, 'setValueAtTime', 0.0001, time);
        safeParam(ng.gain, 'linearRampToValueAtTime', (isRitual ? 0.22 : 0.24) * vel, time + 0.0025);
        // Tight gated hold then fast drop into cavernous reverb tail
        safeParam(ng.gain, 'setValueAtTime', (isRitual ? 0.16 : 0.17) * vel, time + dur * 0.42);
        safeParam(ng.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur);

        src.connect(bp);
        bp.connect(lp);
        lp.connect(ng);
        routeVoice(ng, isRitual ? 0.68 : 0.46, 0);
      }

      // 3) Industrial metallic hydraulic shell ring through asymmetric waveshaper
      if (!isRitual) {
        const ringSum = ctx.createGain();
        ringSum.gain.value = 1.0;

        const r1 = ctx.createOscillator();
        r1.type = 'triangle';
        safeParam(r1.frequency, 'setValueAtTime', 342, time);
        const r2 = ctx.createOscillator();
        r2.type = 'triangle';
        safeParam(r2.frequency, 'setValueAtTime', 571, time); // Inharmonic steel rim mode (1.67x)

        const shaper = createShaper(curveAnvilClip);
        const ringBp = ctx.createBiquadFilter();
        ringBp.type = 'bandpass';
        safeParam(ringBp.frequency, 'setValueAtTime', 1180, time);
        safeParam(ringBp.Q, 'setValueAtTime', 2.4, time);

        const rg = ctx.createGain();
        safeParam(rg.gain, 'setValueAtTime', 0.0001, time);
        safeParam(rg.gain, 'linearRampToValueAtTime', 0.11 * vel, time + 0.002);
        safeParam(rg.gain, 'exponentialRampToValueAtTime', 0.0008, time + 0.11);

        r1.connect(ringSum);
        r2.connect(ringSum);
        if (shaper) {
          ringSum.connect(shaper);
          shaper.connect(ringBp);
        } else {
          ringSum.connect(ringBp);
        }
        ringBp.connect(rg);
        routeVoice(rg, 0.48, (stepIndex % 2 === 0 ? -0.14 : 0.14));

        r1.start(time);
        r2.start(time);
        r1.stop(time + 0.125);
        r2.stop(time + 0.125);
        trackSource(r1, time + 0.125, false);
        trackSource(r2, time + 0.125, false);
      }
    } catch { /* noop */ }
  }

  // --- Instrument 4: Hydraulic Valve Tick & High-Voltage Electrical Arc-Crackle Glitch ---
  function playHat(time, vel, heat, style) {
    if (!hasAudio || !dryBus) return;
    try {
      const isIndustrial = style === 'descent_industrial' || style === 'excavation_hybrid' || style === 'boss_requiem' || style === 'cascade_tension';
      const isOffBeat = (stepIndex % 2 === 1) || (stepIndex % 4 === 2);
      const triggerArcCrackle = isIndustrial && isOffBeat && (heat > 0.22 || vel > 0.62);

      if (triggerArcCrackle && buffers && buffers.arcCrackle) {
        // Crisp high-voltage electrical / plasma arc-crackle micro-burst on syncopated off-beats
        const dur = 0.024 + clamp(vel, 0.2, 1.0) * 0.028;
        const src = makeNoiseSource('arcCrackle', time, dur);
        if (src) {
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          safeParam(bp.frequency, 'setValueAtTime', 2800 + ((stepIndex * 317) % 1900), time);
          safeParam(bp.Q, 'setValueAtTime', 2.8, time);

          const shaper = createShaper(curveAnvilClip);
          const g = ctx.createGain();
          safeParam(g.gain, 'setValueAtTime', 0.0001, time);
          safeParam(g.gain, 'linearRampToValueAtTime', (0.11 + heat * 0.04) * vel, time + 0.0015);
          safeParam(g.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur);

          src.connect(bp);
          if (shaper) {
            bp.connect(shaper);
            shaper.connect(g);
          } else {
            bp.connect(g);
          }
          const pan = ((stepIndex % 2 === 0 ? -1 : 1) * (0.36 + (barIndex % 2) * 0.14));
          routeVoice(g, 0.36, pan);
          return;
        }
      }

      // Tight, dark metallic industrial percussion tick (bandpassed away from harsh white-noise hiss)
      const open = vel > 0.72;
      const dur = open ? 0.085 : 0.032;
      const src = makeNoiseSource('pink', time, dur);
      if (!src) return;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      safeParam(bp.frequency, 'setValueAtTime', 3800 + heat * 950, time);
      safeParam(bp.Q, 'setValueAtTime', 2.4, time);

      const g = ctx.createGain();
      safeParam(g.gain, 'setValueAtTime', 0.0001, time);
      safeParam(g.gain, 'linearRampToValueAtTime', 0.095 * vel, time + 0.0015);
      safeParam(g.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur);

      src.connect(bp);
      bp.connect(g);
      routeVoice(g, 0.24, (stepIndex % 2 === 0 ? -0.26 : 0.26));
    } catch { /* noop */ }
  }

  // --- Instrument 5: Forged-Steel Anvil / Girder Slam & Cathedral Bronze Bell ---
  function playMetallic(time, vel, style, rootMidi) {
    if (!hasAudio || !dryBus) return;
    try {
      const isChime = style === 'diablo_cathedral' || style === 'vascular_dread' || style === 'epilogue_shimmer' || style === 'boarding_ambient';
      if (isChime) {
        // Deep Gothic Bronze Cathedral Bell Modal Cluster (hum, prime, minor-3rd, 5th, octave)
        const base = clamp(midiToHz(rootMidi + 12), 110, 440);
        const dur = style === 'epilogue_shimmer' ? 2.1 : 1.55;
        const modes = [
          { ratio: 1.0, gain: 0.56, decay: dur },
          { ratio: 1.183, gain: 0.30, decay: dur * 0.78 },
          { ratio: 1.506, gain: 0.22, decay: dur * 0.62 },
          { ratio: 2.0, gain: 0.20, decay: dur * 0.55 },
          { ratio: 2.514, gain: 0.10, decay: dur * 0.36 }
        ];
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        safeParam(lp.frequency, 'setValueAtTime', 3400, time);
        safeParam(lp.frequency, 'exponentialRampToValueAtTime', 1100, time + dur);

        const amp = ctx.createGain();
        safeParam(amp.gain, 'setValueAtTime', 0.0001, time);
        safeParam(amp.gain, 'linearRampToValueAtTime', 0.12 * vel, time + 0.006);
        safeParam(amp.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur);

        lp.connect(amp);
        routeVoice(amp, 0.84, (barIndex % 2 === 0 ? -0.42 : 0.42));

        for (const m of modes) {
          const o = ctx.createOscillator();
          o.type = 'sine';
          safeParam(o.frequency, 'setValueAtTime', base * m.ratio, time);
          const mg = ctx.createGain();
          safeParam(mg.gain, 'setValueAtTime', m.gain, time);
          safeParam(mg.gain, 'exponentialRampToValueAtTime', 0.0008, time + m.decay);
          o.connect(mg);
          mg.connect(lp);
          o.start(time);
          o.stop(time + m.decay + 0.05);
          trackSource(o, time + m.decay + 0.05, true);
        }
        return;
      }

      // Physical Modal Forged-Steel Anvil / Subterranean Girder Slam
      // Authentic inharmonic stiff-plate / bar bending modes: [1.0, 2.756, 5.404, 8.933]
      const baseHz = 285 + ((barIndex * 37 + stepIndex * 11) % 125);
      const maxDur = 0.62;
      const plateModes = [
        { ratio: 1.0, gain: 0.52, decay: 0.58 },
        { ratio: 2.756, gain: 0.36, decay: 0.40 },
        { ratio: 5.404, gain: 0.24, decay: 0.24 },
        { ratio: 8.933, gain: 0.15, decay: 0.13 }
      ];

      const modalSum = ctx.createGain();
      modalSum.gain.value = 1.0;

      const shaper = createShaper(curveAnvilClip);
      const toneLp = ctx.createBiquadFilter();
      toneLp.type = 'lowpass';
      safeParam(toneLp.frequency, 'setValueAtTime', 5600, time);
      safeParam(toneLp.frequency, 'exponentialRampToValueAtTime', 1800, time + maxDur);

      const amp = ctx.createGain();
      safeParam(amp.gain, 'setValueAtTime', 0.0001, time);
      safeParam(amp.gain, 'linearRampToValueAtTime', 0.16 * vel, time + 0.002);
      safeParam(amp.gain, 'exponentialRampToValueAtTime', 0.0008, time + maxDur);

      if (shaper) {
        modalSum.connect(shaper);
        shaper.connect(toneLp);
      } else {
        modalSum.connect(toneLp);
      }
      toneLp.connect(amp);

      // Route heavily into subterranean cavern reverbSend with stereo placement
      const pan = (stepIndex % 2 === 0 ? -0.44 : 0.44);
      routeVoice(amp, 0.70, pan);

      for (const m of plateModes) {
        const o = ctx.createOscillator();
        o.type = 'sine';
        safeParam(o.frequency, 'setValueAtTime', baseHz * m.ratio, time);
        const mg = ctx.createGain();
        safeParam(mg.gain, 'setValueAtTime', m.gain, time);
        safeParam(mg.gain, 'exponentialRampToValueAtTime', 0.0008, time + m.decay);
        o.connect(mg);
        mg.connect(modalSum);
        o.start(time);
        o.stop(time + m.decay + 0.04);
        trackSource(o, time + m.decay + 0.04, false);
      }

      // Forged-steel hammer scrape noise transient right at impact
      const scrape = makeNoiseSource('arcCrackle', time, 0.048);
      if (scrape) {
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        safeParam(bp.frequency, 'setValueAtTime', 2350, time);
        safeParam(bp.Q, 'setValueAtTime', 3.4, time);
        const sg = ctx.createGain();
        safeParam(sg.gain, 'setValueAtTime', 0.24 * vel, time);
        safeParam(sg.gain, 'exponentialRampToValueAtTime', 0.001, time + 0.045);
        scrape.connect(bp);
        bp.connect(sg);
        routeVoice(sg, 0.62, pan);
      }
    } catch { /* noop */ }
  }

  // --- Instrument 6: Real Karplus-Strong Stereo 12-String Acoustic Guitar (Diablo Cathedral Signature) ---
  function playPluck(time, midi, style) {
    if (!hasAudio || !dryBus || typeof ctx.createBufferSource !== 'function') return;
    try {
      const freq = midiToHz(midi);
      const isEpilogue = style === 'epilogue_shimmer';
      const isAbyss = style === 'vascular_dread';
      const dur = isEpilogue ? 2.15 : (isAbyss ? 1.55 : 1.75);
      const brightness = isEpilogue ? 0.72 : (isAbyss ? 0.44 : 0.62);
      const basePan = ((stepIndex % 4) - 1.5) * 0.14;

      // Primary string + sympathetic +5 cent 12-string chorus twin (distinct deterministic pick seeds)
      const twinFreq = freq * Math.pow(2, 5 / 1200);
      const seedA = ((midi * 977 + 31) >>> 0);
      const seedB = ((midi * 1319 + 173) >>> 0);
      const bufL = getKarplusAudioBuffer(freq, dur, brightness, seedA);
      const bufR = getKarplusAudioBuffer(twinFreq, dur, clamp(brightness + 0.06, 0.1, 0.95), seedB);
      if (!bufL || !bufR) return;

      const wetAmt = isEpilogue ? 0.86 : 0.78;
      const baseGain = isEpilogue ? 0.15 : 0.185;

      // Left primary fundamental string
      const srcL = ctx.createBufferSource();
      srcL.buffer = bufL;
      const bodyLpL = ctx.createBiquadFilter();
      bodyLpL.type = 'lowpass';
      safeParam(bodyLpL.frequency, 'setValueAtTime', isAbyss ? 3200 : 5200, time);
      safeParam(bodyLpL.Q, 'setValueAtTime', 0.7, time);
      const ampL = ctx.createGain();
      safeParam(ampL.gain, 'setValueAtTime', baseGain, time);
      srcL.connect(bodyLpL);
      bodyLpL.connect(ampL);
      routeVoice(ampL, wetAmt, clamp(basePan - 0.36, -0.82, 0.82));

      // Right +5 cent 12-string chorus twin with 8ms Haas stereo width
      const haasOffset = 0.008;
      const srcR = ctx.createBufferSource();
      srcR.buffer = bufR;
      const bodyLpR = ctx.createBiquadFilter();
      bodyLpR.type = 'lowpass';
      safeParam(bodyLpR.frequency, 'setValueAtTime', isAbyss ? 2900 : 4800, time + haasOffset);
      safeParam(bodyLpR.Q, 'setValueAtTime', 0.7, time + haasOffset);
      const ampR = ctx.createGain();
      safeParam(ampR.gain, 'setValueAtTime', baseGain * 0.80, time + haasOffset);
      srcR.connect(bodyLpR);
      bodyLpR.connect(ampR);
      routeVoice(ampR, wetAmt, clamp(basePan + 0.36, -0.82, 0.82));

      srcL.start(time);
      srcR.start(time + haasOffset);
      srcL.stop(time + dur + 0.04);
      srcR.stop(time + haasOffset + dur + 0.04);
      trackSource(srcL, time + dur + 0.04, true);
      trackSource(srcR, time + haasOffset + dur + 0.04, true);
    } catch { /* noop */ }
  }

  // --- Instrument 7: Cathedral Pipe Organ (Detuned 16' + 8' + 4' + 2-2/3' Drawbars + Wind-Chest Air) ---
  function playCathedralOrgan(time, chordMidis, dur, heat, style) {
    if (!hasAudio || !dryBus || !Array.isArray(chordMidis) || chordMidis.length === 0) return;
    try {
      // Warm cathedral lowpass strictly < 2.4kHz — solemn, massive, dark
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      const cut = style === 'epilogue_shimmer'
        ? 920
        : clamp(1080 + heat * 1120, 880, 2320);
      safeParam(lp.frequency, 'setValueAtTime', cut, time);
      safeParam(lp.Q, 'setValueAtTime', 0.75, time);

      const amp = ctx.createGain();
      const peak = (style === 'boss_requiem' ? 0.16 : 0.13) / Math.sqrt(chordMidis.length);
      safeParam(amp.gain, 'setValueAtTime', 0.0001, time);
      safeParam(amp.gain, 'linearRampToValueAtTime', peak, time + 0.068);
      safeParam(amp.gain, 'setValueAtTime', peak * 0.92, time + Math.max(0.1, dur - 0.18));
      safeParam(amp.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur + 0.28);

      lp.connect(amp);
      routeVoice(amp, 0.76, 0);

      const stopT = time + dur + 0.32;

      // 16' Sub-Bourdon Pedal on lowest chord tone
      const lowestHz = midiToHz(chordMidis[0]);
      const pedal = ctx.createOscillator();
      pedal.type = 'sine';
      safeParam(pedal.frequency, 'setValueAtTime', Math.max(26, lowestHz * 0.5), time);
      const pedalG = ctx.createGain();
      pedalG.gain.value = 0.62;
      pedal.connect(pedalG);
      pedalG.connect(lp);
      pedal.start(time);
      pedal.stop(stopT);
      trackSource(pedal, stopT, true);

      // Gentle pipe-organ wind-chest air noise swelling with pipe speech
      const wind = makeNoiseSource('pink', time, dur + 0.25);
      if (wind) {
        const wbp = ctx.createBiquadFilter();
        wbp.type = 'bandpass';
        safeParam(wbp.frequency, 'setValueAtTime', 460, time);
        safeParam(wbp.Q, 'setValueAtTime', 0.9, time);
        const wg = ctx.createGain();
        safeParam(wg.gain, 'setValueAtTime', 0.0001, time);
        safeParam(wg.gain, 'linearRampToValueAtTime', 0.055, time + 0.075);
        safeParam(wg.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur + 0.24);
        wind.connect(wbp);
        wbp.connect(wg);
        wg.connect(lp);
      }

      // Rich detuned drawbar cluster per note: 8' (pair) + 4' + 2-2/3' Nazard
      for (let idx = 0; idx < chordMidis.length; idx++) {
        const hz = midiToHz(chordMidis[idx]);
        const drawbars = [
          { type: 'sawtooth', mult: 1.0, detune: -4.5, gain: 0.34 },
          { type: 'sawtooth', mult: 1.0, detune: 4.5, gain: 0.30 },
          { type: 'sine', mult: 2.0, detune: 3.0, gain: 0.24 },
          { type: 'sine', mult: 3.0, detune: -2.5, gain: 0.11 }
        ];
        for (const bar of drawbars) {
          const o = ctx.createOscillator();
          o.type = bar.type;
          safeParam(o.frequency, 'setValueAtTime', hz * bar.mult, time);
          safeParam(o.detune, 'setValueAtTime', bar.detune, time);
          const dg = ctx.createGain();
          dg.gain.value = bar.gain;
          o.connect(dg);
          dg.connect(lp);
          o.start(time);
          o.stop(stopT);
          trackSource(o, stopT, true);
        }
      }
    } catch { /* noop */ }
  }

  // --- Instrument 8: Breathy Abyssal Formant Choir (Wide Stereo Parallel High-Q Formants "oo" <-> "ah") ---
  function playFormantChoir(time, chordMidis, dur, heat, style) {
    if (!hasAudio || !dryBus || !Array.isArray(chordMidis) || chordMidis.length === 0) return;
    try {
      const normScale = 1.0 / Math.sqrt(chordMidis.length);
      const busL = ctx.createGain();
      busL.gain.value = normScale;
      const busR = ctx.createGain();
      busR.gain.value = normScale;

      // Vowel formant glide: dark "oo" [310Hz, 820Hz] <-> solemn "ah" [620Hz, 1150Hz]
      const openToAh = (barIndex % 2 === 0);
      const f1Start = openToAh ? 310 : 620;
      const f1End = openToAh ? 620 : 310;
      const f2Start = openToAh ? 820 : 1150;
      const f2End = openToAh ? 1150 : 820;

      const buildFormantChannel = (inBus, pan, freqOffsetMul) => {
        const f1 = ctx.createBiquadFilter();
        f1.type = 'bandpass';
        safeParam(f1.frequency, 'setValueAtTime', f1Start * freqOffsetMul, time);
        safeParam(f1.frequency, 'exponentialRampToValueAtTime', f1End * freqOffsetMul, time + dur);
        safeParam(f1.Q, 'setValueAtTime', 6.2, time);

        const f2 = ctx.createBiquadFilter();
        f2.type = 'bandpass';
        safeParam(f2.frequency, 'setValueAtTime', f2Start * freqOffsetMul, time);
        safeParam(f2.frequency, 'exponentialRampToValueAtTime', f2End * freqOffsetMul, time + dur);
        safeParam(f2.Q, 'setValueAtTime', 5.8, time);

        const f2Gain = ctx.createGain();
        f2Gain.gain.value = 0.68;

        const amp = ctx.createGain();
        const peak = (style === 'epilogue_shimmer' ? 0.14 : (0.125 + heat * 0.045));
        const attack = Math.min(0.28, dur * 0.24);
        safeParam(amp.gain, 'setValueAtTime', 0.0001, time);
        safeParam(amp.gain, 'linearRampToValueAtTime', peak, time + attack);
        safeParam(amp.gain, 'setValueAtTime', peak * 0.9, time + Math.max(attack + 0.05, dur - 0.22));
        safeParam(amp.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur + 0.42);

        inBus.connect(f1);
        inBus.connect(f2);
        f1.connect(amp);
        f2.connect(f2Gain);
        f2Gain.connect(amp);
        routeVoice(amp, 0.84, pan);
      };

      // Wide stereo vocal formant banks panned L/R into cathedral reverbSend
      buildFormantChannel(busL, -0.54, 0.985);
      buildFormantChannel(busR, 0.54, 1.015);

      // Filtered pink breath-air mixed into both vocal formant banks
      const breath = makeNoiseSource('pink', time, dur + 0.36);
      if (breath) {
        const bFlt = ctx.createBiquadFilter();
        bFlt.type = 'bandpass';
        safeParam(bFlt.frequency, 'setValueAtTime', 920, time);
        safeParam(bFlt.Q, 'setValueAtTime', 0.85, time);
        const bGain = ctx.createGain();
        bGain.gain.value = 0.28;
        breath.connect(bFlt);
        bFlt.connect(bGain);
        bGain.connect(busL);
        bGain.connect(busR);
      }

      // Rich detuned sawtooth vocal ensemble split wide L/R
      const stopT = time + dur + 0.45;
      for (const midi of chordMidis) {
        const hz = midiToHz(midi);
        const oL = ctx.createOscillator();
        oL.type = 'sawtooth';
        safeParam(oL.frequency, 'setValueAtTime', hz, time);
        safeParam(oL.detune, 'setValueAtTime', -8.5, time);
        oL.connect(busL);
        oL.start(time);
        oL.stop(stopT);
        trackSource(oL, stopT, true);

        const oR = ctx.createOscillator();
        oR.type = 'sawtooth';
        safeParam(oR.frequency, 'setValueAtTime', hz, time);
        safeParam(oR.detune, 'setValueAtTime', 8.5, time);
        oR.connect(busR);
        oR.start(time);
        oR.stop(stopT);
        trackSource(oR, stopT, true);
      }
    } catch { /* noop */ }
  }

  // --- Instrument 9: Chunky Distorted Power-Fifth Industrial Stabs & Bowed-Metal Dread ---
  function playStab(time, midi, stepDur, heat, style) {
    if (!hasAudio || !dryBus) return;
    try {
      const isBowed = style === 'diablo_cathedral' || style === 'vascular_dread';
      if (isBowed) {
        // Lush Bowed-Metal / Contrabass Dread Swell
        const lowMidi = midi > 62 ? midi - 12 : midi;
        const hz = midiToHz(lowMidi);
        const dur = stepDur * 2.6;
        const stopT = time + dur + 0.14;

        const sum = ctx.createGain();
        sum.gain.value = 1.0;

        const bodyFlt = ctx.createBiquadFilter();
        bodyFlt.type = 'bandpass';
        safeParam(bodyFlt.frequency, 'setValueAtTime', clamp(hz * 2.2, 320, 1800), time);
        safeParam(bodyFlt.frequency, 'exponentialRampToValueAtTime', clamp(hz * 1.35, 220, 1200), time + dur);
        safeParam(bodyFlt.Q, 'setValueAtTime', 2.8, time);

        const amp = ctx.createGain();
        safeParam(amp.gain, 'setValueAtTime', 0.0001, time);
        safeParam(amp.gain, 'linearRampToValueAtTime', 0.14 + heat * 0.04, time + 0.065);
        safeParam(amp.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur + 0.1);

        sum.connect(bodyFlt);
        bodyFlt.connect(amp);
        routeVoice(amp, 0.76, (stepIndex % 2 === 0 ? -0.34 : 0.34));

        // Rosin bow noise texture
        const rosin = makeNoiseSource('pink', time, dur);
        if (rosin) {
          const rg = ctx.createGain();
          rg.gain.value = 0.22;
          rosin.connect(rg);
          rg.connect(sum);
        }

        for (const spec of [
          { mult: 1.0, detune: -9, type: 'sawtooth' },
          { mult: 1.0, detune: 9, type: 'sawtooth' },
          { mult: 1.498, detune: 3, type: 'triangle' }
        ]) {
          const o = ctx.createOscillator();
          o.type = spec.type;
          safeParam(o.frequency, 'setValueAtTime', hz * spec.mult, time);
          safeParam(o.detune, 'setValueAtTime', spec.detune, time);
          o.connect(sum);
          o.start(time);
          o.stop(stopT);
          trackSource(o, stopT, true);
        }
        return;
      }

      // Chunky Distorted Drop-D Power-Fifth Industrial Guitar Stab (replaces high beepy synth leads!)
      const heavyMidi = midi > 60 ? midi - 12 : midi;
      const rootHz = midiToHz(heavyMidi);
      const dur = stepDur * 1.35;
      const stopT = time + dur + 0.08;

      const sum = ctx.createGain();
      sum.gain.value = 1.25 + heat * 0.5;

      const shaper = createShaper(curveGuitarHeavy);
      const cabLp = ctx.createBiquadFilter();
      cabLp.type = 'lowpass';
      safeParam(cabLp.frequency, 'setValueAtTime', clamp(1450 + heat * 750, 1100, 2200), time);
      safeParam(cabLp.frequency, 'exponentialRampToValueAtTime', 580, time + dur);
      safeParam(cabLp.Q, 'setValueAtTime', 1.6, time);

      const growl = ctx.createBiquadFilter();
      growl.type = 'peaking';
      safeParam(growl.frequency, 'setValueAtTime', 260, time);
      safeParam(growl.Q, 'setValueAtTime', 1.5, time);
      safeParam(growl.gain, 'setValueAtTime', 5.0, time);

      const amp = ctx.createGain();
      safeParam(amp.gain, 'setValueAtTime', 0.0001, time);
      safeParam(amp.gain, 'linearRampToValueAtTime', 0.145 + heat * 0.045, time + 0.005);
      safeParam(amp.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur + 0.05);

      if (shaper) {
        sum.connect(shaper);
        shaper.connect(cabLp);
      } else {
        sum.connect(cabLp);
      }
      cabLp.connect(growl);
      growl.connect(amp);

      const pan = (stepIndex % 2 === 0 ? -0.34 : 0.34);
      routeVoice(amp, 0.42, pan);

      // Power-fifth guitar stack: Root (L/R detuned) + Fifth (1.498x)
      const voices = [
        { mult: 1.0, detune: -9, gain: 0.48 },
        { mult: 1.0, detune: 10, gain: 0.46 },
        { mult: 1.498, detune: -4, gain: 0.36 }
      ];
      for (const v of voices) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        safeParam(o.frequency, 'setValueAtTime', rootHz * v.mult, time);
        safeParam(o.detune, 'setValueAtTime', v.detune, time);
        const vg = ctx.createGain();
        vg.gain.value = v.gain;
        o.connect(vg);
        vg.connect(sum);
        o.start(time);
        o.stop(stopT);
        trackSource(o, stopT, true);
      }
    } catch { /* noop */ }
  }

  // --- Instrument 10: Dark Palm-Muted Industrial Pulse & Cathedral Glass-Bell Shimmer ---
  function playArp(time, midi, stepDur, heat, style) {
    if (!hasAudio || !dryBus) return;
    try {
      const isAmbient = style === 'boarding_ambient' || style === 'epilogue_shimmer';
      if (isAmbient) {
        // Warm Glass-Harmonic / Cathedral Shimmer (never harsh or beepy)
        const hz = midiToHz(midi > 79 ? midi - 12 : midi);
        const dur = stepDur * 2.8;
        const stopT = time + dur + 0.08;

        const o1 = ctx.createOscillator();
        o1.type = 'sine';
        safeParam(o1.frequency, 'setValueAtTime', hz, time);

        const o2 = ctx.createOscillator();
        o2.type = 'sine';
        safeParam(o2.frequency, 'setValueAtTime', hz * 2.0, time);
        const o2G = ctx.createGain();
        safeParam(o2G.gain, 'setValueAtTime', 0.22, time);
        safeParam(o2G.gain, 'exponentialRampToValueAtTime', 0.001, time + dur * 0.45);

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        safeParam(lp.frequency, 'setValueAtTime', 2400, time);
        safeParam(lp.Q, 'setValueAtTime', 0.7, time);

        const amp = ctx.createGain();
        safeParam(amp.gain, 'setValueAtTime', 0.0001, time);
        safeParam(amp.gain, 'linearRampToValueAtTime', 0.072, time + 0.018);
        safeParam(amp.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur + 0.05);

        o1.connect(lp);
        o2.connect(o2G);
        o2G.connect(lp);
        lp.connect(amp);
        routeVoice(amp, 0.80, ((stepIndex % 4) - 1.5) * 0.28);

        o1.start(time);
        o2.start(time);
        o1.stop(stopT);
        o2.stop(stopT);
        trackSource(o1, stopT, true);
        trackSource(o2, stopT, true);
        return;
      }

      // Dark, Palm-Muted Industrial Riff Pulse (low register, cabinet-filtered, zero high beepy synth)
      const groundedMidi = midi > 64 ? midi - 12 : midi;
      const hz = midiToHz(groundedMidi);
      const dur = stepDur * 0.85;
      const stopT = time + dur + 0.05;

      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      safeParam(o.frequency, 'setValueAtTime', hz, time);
      safeParam(o.detune, 'setValueAtTime', (stepIndex % 2 === 0 ? -5 : 5), time);

      const shaper = createShaper(curveGuitarDrive);
      const flt = ctx.createBiquadFilter();
      flt.type = 'lowpass';
      safeParam(flt.frequency, 'setValueAtTime', clamp(1150 + heat * 650, 950, 1850), time);
      safeParam(flt.frequency, 'exponentialRampToValueAtTime', 420, time + dur);
      safeParam(flt.Q, 'setValueAtTime', 1.8, time);

      const amp = ctx.createGain();
      safeParam(amp.gain, 'setValueAtTime', 0.0001, time);
      safeParam(amp.gain, 'linearRampToValueAtTime', 0.088 + heat * 0.025, time + 0.003);
      safeParam(amp.gain, 'exponentialRampToValueAtTime', 0.0008, time + dur + 0.025);

      if (shaper) {
        o.connect(shaper);
        shaper.connect(flt);
      } else {
        o.connect(flt);
      }
      flt.connect(amp);
      routeVoice(amp, 0.44, ((stepIndex % 4) - 1.5) * 0.28);

      o.start(time);
      o.stop(stopT);
      trackSource(o, stopT, true);
    } catch { /* noop */ }
  }

  // --- Step Execution ---
  function scheduleStep(step, stepTime, stepDur) {
    const style = activeProfile.style;
    const rootMidi = activeProfile.rootMidi;
    const halfBarDur = stepDur * 8;
    const fullBarDur = stepDur * 16;

    if (step.kick > 0) playKick(stepTime, step.kick, style, rootMidi);
    if (step.snare > 0) playSnare(stepTime, step.snare, style);
    if (step.hat > 0) playHat(stepTime, step.hat, currentHeat, style);
    if (step.metallic > 0) playMetallic(stepTime, step.metallic, style, rootMidi);
    if (step.bassMidi !== null) playAcidBass(stepTime, step.bassMidi, stepDur, step.bassAccent, currentHeat, style);
    if (step.pluckMidi !== null) playPluck(stepTime, step.pluckMidi, style);
    if (step.arpMidi !== null) playArp(stepTime, step.arpMidi, stepDur, currentHeat, style);
    if (step.stabMidi !== null) playStab(stepTime, step.stabMidi, stepDur, currentHeat, style);
    if (step.organChord) {
      const chordDur = stepIndex === 0 ? halfBarDur : halfBarDur * 0.95;
      playCathedralOrgan(stepTime, step.organChord, chordDur, currentHeat, style);
    }
    if (step.choirChord) {
      const choirDur = stepIndex === 0 ? fullBarDur * 0.92 : halfBarDur * 0.95;
      playFormantChoir(stepTime, step.choirChord, choirDur, currentHeat, style);
    }
    scheduledStepsCount++;
  }

  function advanceHeat(dt) {
    const safeDt = clamp(dt, 0.001, 0.25);
    const tau = targetHeat >= currentHeat ? HEAT_ATTACK_TAU : HEAT_RELEASE_TAU;
    const alpha = 1 - Math.exp(-safeDt / tau);
    currentHeat += (targetHeat - currentHeat) * alpha;
    if (Math.abs(targetHeat - currentHeat) < 0.0005) currentHeat = targetHeat;

    if (Math.abs(realityShiftCents) > 0.1) {
      realityShiftCents *= Math.exp(-safeDt / 0.18);
    } else {
      realityShiftCents = 0;
    }
  }

  function schedulerTick() {
    if (!isRunning || disposed || !ctx) return;
    const now = typeof ctx.currentTime === 'number' ? ctx.currentTime : 0;
    const dt = now > lastTickAudioTime ? (now - lastTickAudioTime) : (TICK_MS / 1000);
    lastTickAudioTime = now;
    advanceHeat(dt);

    // Prune completed tonal oscillator references if onended was delayed
    for (const entry of activeTonalOscs) {
      if (entry.stopTime < now - 0.1) {
        activeTonalOscs.delete(entry);
      }
    }

    // Prevent runaway scheduling if tab slept and woke up far ahead
    if (nextStepTime < now - 0.35) {
      nextStepTime = now + 0.01;
    }

    let safetyGuard = 0;
    while (nextStepTime < now + LOOKAHEAD_SEC && safetyGuard < 32) {
      safetyGuard++;
      if (stepIndex === 0) {
        currentBarPattern = generateBarPattern(activeProfile.id, barIndex, currentHeat, bossPhase);
      }

      const bpm = Math.max(40, currentBarPattern.bpm || activeProfile.bpm);
      const stepDur = 60 / bpm / 4; // 16th note duration in seconds
      const swingOffset = (stepIndex % 2 === 1) ? (activeProfile.swing * stepDur) : 0;
      const step = currentBarPattern.steps[stepIndex];

      if (step) {
        scheduleStep(step, nextStepTime + swingOffset, stepDur);
      }

      nextStepTime += stepDur;
      stepIndex++;
      if (stepIndex >= 16) {
        stepIndex = 0;
        barIndex++;
      }
    }
  }

  function start() {
    if (disposed || isRunning) return;
    isRunning = true;
    const now = ctx && typeof ctx.currentTime === 'number' ? ctx.currentTime : 0;
    nextStepTime = now + 0.015;
    lastTickAudioTime = now;
    currentBarPattern = generateBarPattern(activeProfile.id, barIndex, currentHeat, bossPhase);
    schedulerTick();
    timerId = setInterval(schedulerTick, TICK_MS);
  }

  function stop() {
    isRunning = false;
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    const now = ctx && typeof ctx.currentTime === 'number' ? ctx.currentTime : 0;
    for (const node of Array.from(activeNodes)) {
      try {
        if (typeof node.stop === 'function') node.stop(now);
      } catch { /* noop */ }
      try {
        if (typeof node.disconnect === 'function') node.disconnect();
      } catch { /* noop */ }
    }
    activeNodes.clear();
    activeTonalOscs.clear();
  }

  function setContext(ctxOpts = {}) {
    if (disposed || !ctxOpts || typeof ctxOpts !== 'object') return;
    let profileChanged = false;
    let bossChanged = false;

    if (ctxOpts.floorNum !== undefined) {
      floorNum = ctxOpts.floorNum;
    }
    if (ctxOpts.phase !== undefined) {
      phase = ctxOpts.phase;
    }
    if (ctxOpts.bossPhase !== undefined) {
      const nextBoss = clamp(Math.round(Number(ctxOpts.bossPhase) || 1), 1, 3);
      if (nextBoss !== bossPhase) {
        bossPhase = nextBoss;
        bossChanged = true;
      }
    }
    if (ctxOpts.combatHeat !== undefined) {
      const nextHeat = clamp(Number(ctxOpts.combatHeat) || 0, 0, 1);
      targetHeat = nextHeat;
    }

    const nextProfile = getStratumScoreProfile(floorNum, phase);
    if (nextProfile.id !== activeProfile.id) {
      activeProfile = nextProfile;
      profileChanged = true;
    }

    if (profileChanged && wetSend && ctx) {
      const now = typeof ctx.currentTime === 'number' ? ctx.currentTime : 0;
      safeParam(wetSend.gain, 'setTargetAtTime', computeStratumReverbSend(activeProfile) * volume, now, 0.35);
    }

    if (profileChanged || bossChanged) {
      currentBarPattern = generateBarPattern(activeProfile.id, barIndex, currentHeat, bossPhase);
    }
  }

  function setVolume(vol) {
    volume = clamp(Number.isFinite(Number(vol)) ? Number(vol) : volume, 0, 1.5);
    if (ctx) {
      const now = typeof ctx.currentTime === 'number' ? ctx.currentTime : 0;
      if (musicOut) {
        safeParam(musicOut.gain, 'setTargetAtTime', volume, now, 0.06);
      }
      if (wetSend) {
        safeParam(wetSend.gain, 'setTargetAtTime', computeStratumReverbSend(activeProfile) * volume, now, 0.06);
      }
    }
  }

  function pulseRealityShift(intensity = 1.0) {
    if (disposed || !hasAudio || !ctx) return;
    const amt = clamp(Number.isFinite(Number(intensity)) ? Number(intensity) : 1.0, 0.15, 2.0);
    const now = typeof ctx.currentTime === 'number' ? ctx.currentTime : 0;
    const dipCents = -38 * amt;
    realityShiftCents = dipCents;

    // Detune all currently ringing tonal voices for uncanny non-Euclidean seam warp
    for (const entry of activeTonalOscs) {
      if (entry.osc && entry.osc.detune) {
        safeParam(entry.osc.detune, 'cancelScheduledValues', now);
        safeParam(entry.osc.detune, 'setValueAtTime', dipCents, now);
        safeParam(entry.osc.detune, 'linearRampToValueAtTime', dipCents * 0.45, now + 0.09);
        safeParam(entry.osc.detune, 'setTargetAtTime', 0, now + 0.1, 0.16);
      }
    }

    // Momentary master music bus spectral dip & snap-back (preserves 7.5kHz high-cut ceiling)
    if (realityFilter) {
      const dipFreq = clamp(1600 / amt, 420, 2600);
      safeParam(realityFilter.frequency, 'cancelScheduledValues', now);
      safeParam(realityFilter.frequency, 'setValueAtTime', dipFreq, now);
      safeParam(realityFilter.frequency, 'exponentialRampToValueAtTime', 18000, now + 0.34);
    }
  }

  function getState() {
    return {
      isRunning,
      disposed,
      floorNum,
      phase,
      bossPhase,
      profile: activeProfile,
      bpm: currentBarPattern.bpm,
      barIndex,
      stepIndex,
      currentHeat,
      targetHeat,
      volume,
      activeNodeCount: activeNodes.size,
      scheduledStepsCount
    };
  }

  function dispose() {
    if (disposed) return;
    stop();
    disposed = true;
    karplusCache.clear();
    for (const node of [musicOut, dryBus, wetSend, warmShelf, highCutFilter, tapeSat, realityFilter]) {
      try { node?.disconnect?.(); } catch { /* noop */ }
    }
    musicOut = null;
    dryBus = null;
    wetSend = null;
    warmShelf = null;
    highCutFilter = null;
    tapeSat = null;
    realityFilter = null;
  }

  return {
    start,
    stop,
    setContext,
    setVolume,
    pulseRealityShift,
    getState,
    dispose
  };
}
