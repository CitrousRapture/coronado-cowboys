// Coronado Cowboys — Audio Manager (BGM Soundtrack + WebAudio Arcade SFX + Volume Persistence)

import { installGlobalUiButtonAudio } from './uiButtonSound.js';
import { createStudioSfxBank } from './studioSfxBank.js';

export const BGM_TRACKS = Object.freeze({
  menu:        'assets/level1_bgm.mp3',
  dangerzone:  'assets/bgm_danger_zone.mp3',
  ocean:       'assets/bgm_m1_indian_ocean.mp3',
  miramar:     'assets/bgm_m2_miramar.mp3',
  pax:         'assets/bgm_m3_pax_river.mp3',
  chinalake:   'assets/bgm_m4_china_lake.mp3',
  coronado:    'assets/bgm_m5_coronado.mp3',
  area51:      'assets/bgm_m6_area51.mp3',
  boss_air1:   'assets/bgm_boss_air1.mp3',
  boss_air2:   'assets/bgm_boss_air2.mp3',
  boss_air3:   'assets/bgm_boss_air3.mp3',
  boss_air4:   'assets/bgm_boss_air4.mp3',
  boss_naval1: 'assets/bgm_boss_naval1.mp3',
  boss_naval2: 'assets/bgm_boss_naval2.mp3',
  boss_naval3: 'assets/bgm_boss_naval3.mp3',
  boss_naval4: 'assets/bgm_boss_naval4.mp3',
  bear_boss:   'assets/bgm_bear_boss.mp3',
  sokol_boss:  'assets/bgm_sokol_boss.mp3',
  bear_victory:'assets/bgm_bear_victory.mp3',
  boss_victory:'assets/bgm_bear_victory.mp3'
});

export const UI_BUTTON_SOUNDS = Object.freeze({
  positive: 'assets/UI_button_da.mp3',
  negative: 'assets/UI_button_nye.mp3'
});

export const STREAK_ARPEGGIO_SCALE = Object.freeze([
  293.66, // 1: D4
  329.63, // 2: E4
  369.99, // 3: F#4
  440.00, // 4: A4
  493.88, // 5: B4
  587.33, // 6: D5
  659.25, // 7: E5
  739.99, // 8: F#5
  880.00, // 9: A5
  987.77  // 10: B5 (Pop!)
]);

/**
 * Computes the ascending harmonic arpeggio pitch for a given streak step (1..maxStep).
 */
export function getStreakArpeggioStep(step, maxStep = 10) {
  const safeMax = Math.max(1, Math.floor(maxStep) || 10);
  const clamped = Math.max(1, Math.min(safeMax, Math.floor(step) || 1));
  const ratio = clamped / safeMax;
  const idx = Math.min(STREAK_ARPEGGIO_SCALE.length - 1, Math.floor(((clamped - 1) / Math.max(1, safeMax - 1)) * (STREAK_ARPEGGIO_SCALE.length - 1)));
  const freq = STREAK_ARPEGGIO_SCALE[idx];
  return {
    step: clamped,
    ratio,
    freq,
    harmonicFreq: clamped >= Math.max(2, safeMax - 3) ? freq * 1.5 : freq * 2.0,
    isPop: clamped >= safeMax
  };
}

/**
 * Airframe-tailored Going Ballistic sound profiles for all 12 aircraft.
 */
export const BALLISTIC_AUDIO_PROFILES = Object.freeze({
  f14:   { label: 'Twin-F110 Sweep Crack',     subStart: 120, subEnd: 30, noiseHi: 2200, noiseLo: 340, sweepStart: 165, sweepEnd: 740, wave: 'sawtooth', chord: [587.33, 739.99, 880.0, 1174.66] },
  f18:   { label: 'Twin-F404 High-Alpha Bark', subStart: 145, subEnd: 38, noiseHi: 2800, noiseLo: 460, sweepStart: 220, sweepEnd: 920, wave: 'sawtooth', chord: [659.25, 830.61, 987.77, 1318.51] },
  a6:    { label: 'J52 Iron-Bomb Thump',       subStart: 92,  subEnd: 22, noiseHi: 1100, noiseLo: 150, sweepStart: 110, sweepEnd: 360, wave: 'sawtooth', chord: [293.66, 440.0, 587.33] },
  f35:   { label: 'F135 Lift-Fan Vector Snap', subStart: 155, subEnd: 46, noiseHi: 3600, noiseLo: 680, sweepStart: 320, sweepEnd: 1240, wave: 'triangle', chord: [739.99, 987.77, 1174.66, 1479.98] },
  f22:   { label: 'Twin-F119 Vector Mach Roar',subStart: 130, subEnd: 28, noiseHi: 3400, noiseLo: 380, sweepStart: 195, sweepEnd: 1080, wave: 'sawtooth', chord: [587.33, 880.0, 1174.66, 1479.98] },
  ea6b:  { label: 'ALQ-99 EMP Jammer Discharge',subStart: 135,subEnd: 44, noiseHi: 4800, noiseLo: 950, sweepStart: 960, sweepEnd: 240, wave: 'square',   chord: [523.25, 783.99, 1046.5, 1567.98] },
  sr71:  { label: 'J58 Mach-3.2 Double N-Wave',subStart: 105, subEnd: 20, noiseHi: 4200, noiseLo: 260, sweepStart: 240, sweepEnd: 1480, wave: 'sawtooth', chord: [880.0, 1174.66, 1760.0], doubleBoom: true },
  s4:    { label: 'Element-115 Gravity Warp',  subStart: 88,  subEnd: 18, noiseHi: 2600, noiseLo: 190, sweepStart: 640, sweepEnd: 115, wave: 'sine',     chord: [440.0, 659.25, 987.77, 1318.51, 1975.53], alienWarp: true },
  e2c:   { label: 'AWACS Rotodome Ping Surge', subStart: 108, subEnd: 34, noiseHi: 1800, noiseLo: 420, sweepStart: 280, sweepEnd: 620, wave: 'triangle', chord: [783.99, 1046.5, 1567.98], radarPing: true },
  s3b:   { label: 'TF34 Hoover Sonar Ping',    subStart: 114, subEnd: 32, noiseHi: 2400, noiseLo: 540, sweepStart: 420, sweepEnd: 880, wave: 'sine',     chord: [1318.51, 1567.98], sonarPing: true },
  x29:   { label: 'Forward-Swept Mach Whip',   subStart: 140, subEnd: 34, noiseHi: 3800, noiseLo: 480, sweepStart: 280, sweepEnd: 1340, wave: 'sawtooth', chord: [659.25, 987.77, 1318.51, 1760.0] },
  ac130: { label: '105mm Howitzer Shock Boom', subStart: 82,  subEnd: 18, noiseHi: 1400, noiseLo: 110, sweepStart: 140, sweepEnd: 58,  wave: 'sawtooth', chord: [220.0, 329.63, 440.0], doubleBoom: true }
});

/**
 * Airframe-tailored continuous Afterburner acoustic profiles.
 */
export const AFTERBURNER_AUDIO_PROFILES = Object.freeze({
  fighter: Object.freeze({
    id: 'fighter',
    label: 'Twin-Spool Zone-5 Afterburner',
    coreCutoff: [220, 620],
    crackleFreq: [920, 2150],
    crackleQ: 0.62,
    turbineN1: [200, 340],
    turbineN2: [820, 1420],
    turbineWave: 'triangle',
    turbineGain: 0.022,
    coreGain: 0.175,
    crackleGain: 0.21,
    airGain: 0.048,
    masterGain: 0.31,
    igniteHz: [88, 42],
    driveAmount: 5
  }),
  ramjet: Object.freeze({
    id: 'ramjet',
    label: 'J58 Mach-3.2 Turboramjet',
    coreCutoff: [250, 720],
    crackleFreq: [1100, 2600],
    crackleQ: 0.65,
    turbineN1: [225, 390],
    turbineN2: [940, 1620],
    turbineWave: 'triangle',
    turbineGain: 0.024,
    coreGain: 0.185,
    crackleGain: 0.225,
    airGain: 0.064,
    masterGain: 0.32,
    igniteHz: [94, 40],
    driveAmount: 6
  }),
  heavy: Object.freeze({
    id: 'heavy',
    label: 'Heavy Twin-Turbine Overboost',
    coreCutoff: [180, 490],
    crackleFreq: [720, 1620],
    crackleQ: 0.60,
    turbineN1: [152, 255],
    turbineN2: [610, 1060],
    turbineWave: 'triangle',
    turbineGain: 0.019,
    coreGain: 0.20,
    crackleGain: 0.18,
    airGain: 0.034,
    masterGain: 0.31,
    igniteHz: [76, 36],
    driveAmount: 5
  }),
  turboprop: Object.freeze({
    id: 'turboprop',
    label: 'Allison T56 Turboprop Overboost',
    isProp: true,
    bladePassHz: [68, 112],
    bladeHarmonic2Ratio: 2.0,
    propFilterCutoff: [260, 460],
    coreCutoff: [145, 310],
    crackleFreq: [280, 600],
    crackleQ: 0.62,
    turbineN1: [275, 420],
    turbineN2: [540, 840],
    turbineWave: 'triangle',
    turbineGain: 0.062,
    propGain: 0.115,
    coreGain: 0.16,
    crackleGain: 0.18,
    airGain: 0.042,
    airHpHz: 680,
    airLpHz: 1850,
    masterGain: 0.31,
    igniteHz: [62, 96],
    driveAmount: 3
  }),
  gravitic: Object.freeze({
    id: 'gravitic',
    label: 'Element-115 Gravitic Drive',
    coreCutoff: [165, 430],
    crackleFreq: [1200, 2750],
    crackleQ: 1.05,
    turbineN1: [220, 440],
    turbineN2: [660, 1320],
    turbineWave: 'sine',
    turbineGain: 0.040,
    coreGain: 0.115,
    crackleGain: 0.145,
    airGain: 0.052,
    masterGain: 0.29,
    igniteHz: [112, 52],
    driveAmount: 2
  })
});

const TURBOPROP_ENGINE_CONFIGS = Object.freeze({
  e2c: Object.freeze({
    engineCount: 2,
    bpfRange: [74, 112],
    engines: Object.freeze([
      Object.freeze({ ratio: 1.000, fundGain: 0.58, harm2Gain: 0.34, phaseOffsetSec: 0.0 }),
      Object.freeze({ ratio: 1.018, fundGain: 0.36, harm2Gain: 0.22, phaseOffsetSec: 0.0038 })
    ]),
    lfoSlowHz: 2.3,
    lfoFastHz: 6.8,
    gearDetune: 1.014,
    coreWeight: 0.96
  }),
  ac130: Object.freeze({
    engineCount: 4,
    bpfRange: [68, 104],
    engines: Object.freeze([
      Object.freeze({ ratio: 0.986, fundGain: 0.30, harm2Gain: 0.18, phaseOffsetSec: 0.0029 }),
      Object.freeze({ ratio: 1.000, fundGain: 0.48, harm2Gain: 0.28, phaseOffsetSec: 0.0 }),
      Object.freeze({ ratio: 1.015, fundGain: 0.26, harm2Gain: 0.16, phaseOffsetSec: 0.0061 }),
      Object.freeze({ ratio: 1.033, fundGain: 0.21, harm2Gain: 0.13, phaseOffsetSec: 0.0094 })
    ]),
    lfoSlowHz: 1.85,
    lfoFastHz: 5.1,
    gearDetune: 1.009,
    coreWeight: 1.08
  })
});

export function getAfterburnerAudioProfile(aircraftId = 'f14') {
  if (aircraftId === 'sr71') return AFTERBURNER_AUDIO_PROFILES.ramjet;
  if (aircraftId === 's4') return AFTERBURNER_AUDIO_PROFILES.gravitic;
  if (aircraftId === 'e2c' || aircraftId === 'ac130') {
    return AFTERBURNER_AUDIO_PROFILES.turboprop;
  }
  if (aircraftId === 'a6' || aircraftId === 'ea6b' || aircraftId === 's3b') {
    return AFTERBURNER_AUDIO_PROFILES.heavy;
  }
  return AFTERBURNER_AUDIO_PROFILES.fighter;
}

function clamp01(v, fallback = 1) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}

export function createAudioManager(options = {}) {
  const bgmEl = options.bgmElement !== undefined
    ? options.bgmElement
    : (typeof document !== 'undefined' ? document.getElementById('bgmAudio') : null);
  const saveService = options.saveService || null;
  const isPlaying = typeof options.isPlaying === 'function' ? options.isPlaying : () => false;

  const initialSettings = saveService && typeof saveService.loadSettings === 'function'
    ? saveService.loadSettings()
    : { masterVolume: 1.0, musicVolume: 0.72, sfxVolume: 1.0, muted: false };

  let actx = null;
  let master = null;
  let musicBus = null;
  let sfxBus = null;
  let masterVolume = clamp01(initialSettings.masterVolume, 1.0);
  let musicVolume = clamp01(initialSettings.musicVolume, 0.72);
  let sfxVolume = clamp01(initialSettings.sfxVolume, 1.0);
  let muted = Boolean(initialSettings.muted);
  let bgmBaseVolume = 0.42;
  let bgmSpeedMult = 1.0;
  let wasPlayingBeforeHide = false;

  let currentTrackKey = 'menu';
  let queuedNextTrackKey = null;
  let bgmAnalyser = null;
  let bgmSourceConnected = false;
  let bgmFreqData = null;
  let beatAvg = 0.28;
  let beatPulseVal = 0;
  let lastBeatDropMs = 0;

  let sfxDrive = null;
  let sfxReverb = null;
  let _bufWhite = null;
  let _bufPink = null;
  let _bufBrown = null;

  // Continuous real-time Afterburner jet synth state
  let abNodes = null;
  let abActive = false;
  let abOwner = null;
  let abLastPingMs = 0;
  let abLastIgniteMs = -1e9;
  let abTeardownTimer = null;
  let abWatchdogTimer = null;

  function persistAudioSettings() {
    if (saveService && typeof saveService.saveSettings === 'function') {
      saveService.saveSettings({
        masterVolume,
        musicVolume,
        sfxVolume,
        muted
      });
    }
  }

  function applyGainLevels() {
    if (master && actx) {
      master.gain.setTargetAtTime(muted ? 0 : (0.98 * masterVolume), actx.currentTime, 0.02);
    }
    if (musicBus && actx) {
      musicBus.gain.setTargetAtTime(0.72 * musicVolume, actx.currentTime, 0.02);
    }
    if (sfxBus && actx) {
      sfxBus.gain.setTargetAtTime(2.85 * sfxVolume, actx.currentTime, 0.02);
    }
    if (bgmEl) {
      bgmEl.muted = muted;
      const effectiveBgm = Math.max(0, Math.min(1, bgmBaseVolume * masterVolume * (musicVolume / 0.72)));
      bgmEl.volume = effectiveBgm;
    }
  }

  if (bgmEl) {
    applyGainLevels();
    bgmEl.addEventListener('ended', () => {
      if (queuedNextTrackKey) {
        const nxt = queuedNextTrackKey;
        queuedNextTrackKey = null;
        api.playTrack(nxt, true, null);
      }
    });
  }

  if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopAfterburner(true);
      }
      if (!bgmEl) return;
      if (document.hidden) {
        wasPlayingBeforeHide = !bgmEl.paused;
        try { bgmEl.pause(); } catch (_) {}
      } else if (wasPlayingBeforeHide && !muted) {
        wasPlayingBeforeHide = false;
        try {
          const p = bgmEl.play();
          if (p && p.catch) p.catch(() => {});
        } catch (_) {}
      }
    });
  }

  function makeDistortionCurve(amount = 18) {
    // Odd sample count guarantees index (n-1)/2 maps input 0.0 -> exact 0.0 (zero DC offset)
    const n = 257;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / (n - 1) - 1;
      curve[i] = Math.tanh(x * (1 + amount * 0.12));
    }
    return curve;
  }

  function bakeNoiseBuffers() {
    if (!actx || _bufWhite) return;
    const sr = actx.sampleRate || 44100;
    const len = Math.floor(sr * 2.4);
    const fadeLen = Math.min(Math.floor(sr * 0.16), Math.floor(len * 0.2));
    const totalLen = len + fadeLen;
    _bufWhite = actx.createBuffer(1, len, sr);
    _bufPink = actx.createBuffer(1, len, sr);
    _bufBrown = actx.createBuffer(1, len, sr);
    const dw = _bufWhite.getChannelData(0);
    const dp = _bufPink.getChannelData(0);
    const db = _bufBrown.getChannelData(0);
    const rawPink = new Float32Array(totalLen);
    const rawBrown = new Float32Array(totalLen);
    let b0 = 0, b1 = 0, b2 = 0, lastB = 0;
    for (let i = 0; i < totalLen; i++) {
      const w = Math.random() * 2 - 1;
      if (i < len) dw[i] = w;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      rawPink[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.18) * 2.1));
      lastB = (lastB + 0.045 * w) / 1.045;
      rawBrown[i] = Math.max(-1, Math.min(1, lastB * 3.4));
    }
    // Equal-power loop seam crossfade so continuous looping jet roar has zero periodic pops
    let pinkSum = 0;
    let brownSum = 0;
    for (let i = 0; i < len; i++) {
      if (i < fadeLen) {
        const t = i / Math.max(1, fadeLen);
        const fadeIn = Math.sin(t * Math.PI * 0.5);
        const fadeOut = Math.cos(t * Math.PI * 0.5);
        dp[i] = rawPink[i] * fadeIn + rawPink[len + i] * fadeOut;
        db[i] = rawBrown[i] * fadeIn + rawBrown[len + i] * fadeOut;
      } else {
        dp[i] = rawPink[i];
        db[i] = rawBrown[i];
      }
      pinkSum += dp[i];
      brownSum += db[i];
    }
    // Strip DC offset from pink & brown noise so looping low-frequency filters stay centered and click-free
    const pinkMean = pinkSum / Math.max(1, len);
    const brownMean = brownSum / Math.max(1, len);
    for (let i = 0; i < len; i++) {
      dp[i] = Math.max(-1, Math.min(1, dp[i] - pinkMean));
      db[i] = Math.max(-1, Math.min(1, db[i] - brownMean));
    }
  }

  function ensureContext() {
    if (typeof window === 'undefined') return false;
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      actx = new AC();
      const comp = actx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 14;
      comp.ratio.value = 5.5;
      comp.attack.value = 0.002;
      comp.release.value = 0.12;
      master = actx.createGain();
      master.gain.value = muted ? 0 : (0.98 * masterVolume);
      musicBus = actx.createGain();
      musicBus.gain.value = 0.72 * musicVolume;
      sfxBus = actx.createGain();
      sfxBus.gain.value = 2.85 * sfxVolume;
      // Analog Arcade Overdrive Bus (gives cannons, rockets & explosions real punch & grit!)
      try {
        sfxDrive = actx.createWaveShaper();
        sfxDrive.curve = makeDistortionCurve(22);
        sfxDrive.oversample = '2x';
        const drvGain = actx.createGain();
        drvGain.gain.value = 0.92;
        sfxDrive.connect(drvGain);
        drvGain.connect(sfxBus);
      } catch (_) { sfxDrive = sfxBus; }
      // Subtle 0.34s Airspace Slapback Reverb Send (gives explosions & cat-shots huge open-sky depth!)
      try {
        const irLen = Math.floor((actx.sampleRate || 44100) * 0.34);
        const irBuf = actx.createBuffer(2, irLen, actx.sampleRate || 44100);
        for (let ch = 0; ch < 2; ch++) {
          const chD = irBuf.getChannelData(ch);
          for (let i = 0; i < irLen; i++) {
            const decay = Math.pow(1 - i / irLen, 2.4);
            chD[i] = (Math.random() * 2 - 1) * decay;
          }
        }
        sfxReverb = actx.createConvolver();
        sfxReverb.buffer = irBuf;
        const revGain = actx.createGain();
        revGain.gain.value = 0.22;
        sfxReverb.connect(revGain);
        revGain.connect(comp);
      } catch (_) { sfxReverb = null; }

      musicBus.connect(comp);
      sfxBus.connect(comp);
      comp.connect(master);
      master.connect(actx.destination);
      bakeNoiseBuffers();
    }
    if (actx && bgmEl && !bgmSourceConnected) {
      try {
        const srcNode = actx.createMediaElementSource(bgmEl);
        bgmAnalyser = actx.createAnalyser();
        bgmAnalyser.fftSize = 256;
        bgmAnalyser.smoothingTimeConstant = 0.72;
        bgmFreqData = new Uint8Array(bgmAnalyser.frequencyBinCount);
        srcNode.connect(bgmAnalyser);
        bgmAnalyser.connect(actx.destination);
        bgmSourceConnected = true;
      } catch (_) {}
    }
    if (actx.state === 'suspended') {
      actx.resume().catch(() => {});
    }
    decodeUiButtonSamples();
    studioBank.preloadAll();
    return true;
  }

  const studioBank = createStudioSfxBank({
    getContext: () => actx,
    getOutNode: () => sfxBus || (actx && actx.destination),
    getReverbNode: () => sfxReverb,
    isMuted: () => muted
  });

  function unlock() {
    ensureContext();
  }

  function setMuted(m) {
    muted = Boolean(m);
    if (muted) stopAfterburner(true);
    applyGainLevels();
    persistAudioSettings();
  }

  function isMuted() {
    return muted;
  }

  function setMasterVolume(v) {
    masterVolume = clamp01(v, masterVolume);
    applyGainLevels();
    persistAudioSettings();
    return masterVolume;
  }

  function setMusicVolume(v) {
    musicVolume = clamp01(v, musicVolume);
    applyGainLevels();
    persistAudioSettings();
    return musicVolume;
  }

  function setSfxVolume(v) {
    sfxVolume = clamp01(v, sfxVolume);
    applyGainLevels();
    persistAudioSettings();
    return sfxVolume;
  }

  function getVolumes() {
    return {
      masterVolume,
      musicVolume,
      sfxVolume,
      muted
    };
  }

  function playTone(freq, endFreq, dur, type = 'sawtooth', vol = 0.14, bus = 'sfx', cutoff = 0, delay = 0, drive = false) {
    if (muted || !ensureContext() || !freq) return;
    const now = actx.currentTime + delay;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(18, endFreq), now + dur);

    const atk = Math.min(0.0025, dur * 0.12);
    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.linearRampToValueAtTime(vol, now + atk);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    const dest = bus === 'music' ? musicBus : (drive && sfxDrive ? sfxDrive : sfxBus);
    if (cutoff > 0) {
      const lp = actx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(cutoff, now);
      lp.frequency.exponentialRampToValueAtTime(Math.max(180, cutoff * 0.35), now + dur);
      osc.connect(lp); lp.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(dest);
    osc.start(now); osc.stop(now + dur + 0.025);
  }

  function playPannedTone(freq, endFreq, dur, type = 'triangle', vol = 0.14, pan = 0, delay = 0, wet = false) {
    if (muted || !ensureContext() || !freq) return;
    const now = actx.currentTime + delay;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(18, endFreq), now + dur);

    const atk = Math.min(0.004, dur * 0.18);
    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.linearRampToValueAtTime(vol, now + atk);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    osc.connect(gain);
    const clampedPan = Math.max(-0.85, Math.min(0.85, Number(pan) || 0));
    if (typeof actx.createStereoPanner === 'function') {
      const panner = actx.createStereoPanner();
      panner.pan.setValueAtTime(clampedPan, now);
      gain.connect(panner);
      panner.connect(sfxBus);
      if (wet && sfxReverb) panner.connect(sfxReverb);
    } else {
      gain.connect(sfxBus);
      if (wet && sfxReverb) gain.connect(sfxReverb);
    }
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  function playSubPunch(startHz = 135, endHz = 28, dur = 0.28, vol = 0.36, delay = 0, wet = false) {
    if (muted || !ensureContext()) return;
    const now = actx.currentTime + delay;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endHz), now + dur * 0.72);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.0015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(gain);
    gain.connect(sfxDrive || sfxBus);
    if (wet && sfxReverb) gain.connect(sfxReverb);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  function playNoise(dur, vol = 0.16, freq = 260, bus = 'sfx') {
    playSweepNoise(dur, vol, freq, Math.max(120, freq * 0.55), 'bandpass', 1.1, bus, 0, 'pink', false, false);
  }

  function playSweepNoise(dur, vol = 0.18, startFreq = 1600, endFreq = 320, filterType = 'lowpass', q = 1.0, bus = 'sfx', delay = 0, color = 'pink', drive = false, wet = false) {
    if (muted || !ensureContext()) return;
    bakeNoiseBuffers();
    const now = actx.currentTime + delay;
    const srcNode = actx.createBufferSource();
    srcNode.buffer = (color === 'brown' ? _bufBrown : (color === 'white' ? _bufWhite : _bufPink)) || _bufWhite;
    srcNode.loop = true;
    const filter = actx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(Math.max(40, startFreq), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    const gain = actx.createGain();
    const atk = Math.min(0.002, dur * 0.12);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + atk);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    srcNode.connect(filter); filter.connect(gain);
    const dest = bus === 'music' ? musicBus : (drive && sfxDrive ? sfxDrive : sfxBus);
    gain.connect(dest);
    if (wet && sfxReverb) gain.connect(sfxReverb);
    const randOff = Math.random() * 0.8;
    srcNode.start(now, randOff);
    srcNode.stop(now + dur + 0.025);
  }

  function playChime(freq, dur = 0.14, vol = 0.09, type = 'triangle', delay = 0) {
    if (muted || !ensureContext() || !freq) return;
    const now = actx.currentTime + delay;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(gain);
    gain.connect(sfxBus);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  // ============================================================
  // CONTINUOUS SUPERSONIC AFTERBURNER JET ENGINE SYNTH
  // ============================================================
  function playSoftSubSwell(startHz = 88, endHz = 40, dur = 0.24, vol = 0.22, attackSec = 0.015, wet = true) {
    if (muted || !ensureContext()) return;
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(22, endHz), now + dur * 0.82);
    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.linearRampToValueAtTime(vol, now + Math.min(attackSec, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(gain);
    gain.connect(sfxBus);
    if (wet && sfxReverb) gain.connect(sfxReverb);
    osc.start(now);
    osc.stop(now + dur + 0.025);
  }

  function playAfterburnerIgnite(prof, aircraftId = 'f14') {
    if (muted || !ensureContext()) return;
    const nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    if ((nowMs - abLastIgniteMs) < 380) return;
    abLastIgniteMs = nowMs;

    if (prof && (prof.isProp || prof.id === 'turboprop')) {
      const isQuad = aircraftId === 'ac130';
      const [igLo, igHi] = prof.igniteHz || [62, 96];
      const now = actx.currentTime;
      // 1. Smooth upward pitch-governor blade-bite torque swell (no supersonic Zone-5 boom)
      const biteOsc = actx.createOscillator();
      const biteGain = actx.createGain();
      biteOsc.type = 'sine';
      biteOsc.frequency.setValueAtTime(isQuad ? igLo * 0.92 : igLo, now);
      biteOsc.frequency.exponentialRampToValueAtTime(isQuad ? igHi * 0.92 : igHi, now + 0.24);
      biteGain.gain.setValueAtTime(0.0005, now);
      biteGain.gain.linearRampToValueAtTime(0.036, now + 0.055);
      biteGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
      biteOsc.connect(biteGain);
      biteGain.connect(sfxBus);
      biteOsc.start(now);
      biteOsc.stop(now + 0.30);

      // 2. Warm low-mid prop-wash airflow surge handing off into the continuous blade-pass bed
      bakeNoiseBuffers();
      const washDur = 0.30;
      const washSrc = actx.createBufferSource();
      washSrc.buffer = _bufPink || _bufWhite;
      washSrc.loop = true;
      const washBp = actx.createBiquadFilter();
      washBp.type = 'bandpass';
      washBp.Q.value = 0.78;
      washBp.frequency.setValueAtTime(175, now);
      washBp.frequency.exponentialRampToValueAtTime(420, now + washDur);
      const washGain = actx.createGain();
      washGain.gain.setValueAtTime(0.0005, now);
      washGain.gain.linearRampToValueAtTime(0.048, now + 0.06);
      washGain.gain.exponentialRampToValueAtTime(0.0008, now + washDur);
      washSrc.connect(washBp);
      washBp.connect(washGain);
      washGain.connect(sfxBus);
      washSrc.start(now, Math.random() * 0.8);
      washSrc.stop(now + washDur + 0.03);
      return;
    }

    // 1. Soft-attack pressurized Zone-5 fuel light-off "FOOMP" (no harsh kick-drum click)
    const [igHi, igLo] = prof.igniteHz || [88, 40];
    playSoftSubSwell(igHi, igLo, 0.24, 0.15, 0.018, true);

    // 2. Subtle throttle-gate MIL detent snap
    playSweepNoise(0.028, 0.055, 2200, 960, 'bandpass', 1.7, 'sfx', 0, 'pink', false, false);

    // 3. Upward-blooming nozzle-opening roar that hands off seamlessly into the continuous jet bed
    bakeNoiseBuffers();
    const now = actx.currentTime;
    const dur = 0.28;
    const src = actx.createBufferSource();
    src.buffer = _bufPink || _bufWhite;
    src.loop = true;
    const bp = actx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 0.85;
    bp.frequency.setValueAtTime(380, now);
    bp.frequency.exponentialRampToValueAtTime(Math.max(700, (prof.crackleFreq && prof.crackleFreq[1]) ? prof.crackleFreq[1] * 0.86 : 1650), now + dur);
    const gain = actx.createGain();
    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.linearRampToValueAtTime(0.13, now + 0.022);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(sfxBus);
    if (sfxReverb) gain.connect(sfxReverb);
    src.start(now, Math.random() * 0.8);
    src.stop(now + dur + 0.03);
  }

  function clearAbTimers() {
    if (abTeardownTimer) {
      clearTimeout(abTeardownTimer);
      abTeardownTimer = null;
    }
    if (abWatchdogTimer) {
      clearInterval(abWatchdogTimer);
      abWatchdogTimer = null;
    }
  }

  function teardownAfterburnerNodes() {
    if (abTeardownTimer) {
      clearTimeout(abTeardownTimer);
      abTeardownTimer = null;
    }
    if (!abNodes) return;
    const nodes = abNodes;
    abNodes = null;
    const isClosed = Boolean(actx && actx.state === 'closed');
    const stopNow = actx ? actx.currentTime + 0.01 : 0;
    for (const s of nodes.stopList) {
      if (!isClosed) {
        try { s.stop(stopNow); } catch (_) {}
      }
      try { if (s.disconnect) s.disconnect(); } catch (_) {}
    }
    for (const n of nodes.disconnectList) {
      try { if (n.disconnect) n.disconnect(); } catch (_) {}
    }
  }

  function ensureAfterburnerNodes(prof, aircraftId = 'f14') {
    if (abNodes) return abNodes;
    if (!ensureContext() || !actx || !sfxBus) return null;
    bakeNoiseBuffers();
    const now = actx.currentTime;
    const isProp = Boolean(prof && (prof.isProp || prof.id === 'turboprop'));
    const propCfg = isProp ? (TURBOPROP_ENGINE_CONFIGS[aircraftId] || TURBOPROP_ENGINE_CONFIGS.e2c) : null;

    const abMaster = actx.createGain();
    abMaster.gain.setValueAtTime(0.0001, now);
    abMaster.connect(sfxBus);

    let abWet = null;
    if (sfxReverb) {
      abWet = actx.createGain();
      abWet.gain.value = isProp ? 0.08 : 0.11;
      abMaster.connect(abWet);
      abWet.connect(sfxReverb);
    }

    let abDrive = abMaster;
    let shaper = null;
    let propDcHp = null;
    try {
      shaper = actx.createWaveShaper();
      shaper.curve = makeDistortionCurve(prof.driveAmount || 7);
      shaper.oversample = '2x';
      if (isProp) {
        // Post-shaper 30Hz DC blocker keeps even-harmonic prop beating strictly centered at 0.0000 DC
        propDcHp = actx.createBiquadFilter();
        propDcHp.type = 'highpass';
        propDcHp.frequency.setValueAtTime(30, now);
        propDcHp.Q.value = 0.7;
        shaper.connect(propDcHp);
        propDcHp.connect(abMaster);
      } else {
        shaper.connect(abMaster);
      }
      abDrive = shaper;
    } catch (_) {
      abDrive = abMaster;
    }

    // Layer 1: Deep Nozzle Thrust / Prop-Wash Exhaust Core (seamless DC-free brown noise)
    const coreSrc = actx.createBufferSource();
    coreSrc.buffer = _bufBrown || _bufWhite;
    coreSrc.loop = true;
    const coreHp = actx.createBiquadFilter();
    coreHp.type = 'highpass';
    coreHp.frequency.setValueAtTime(isProp ? 38 : 42, now);
    coreHp.Q.value = 0.7;
    const coreLp = actx.createBiquadFilter();
    coreLp.type = 'lowpass';
    coreLp.frequency.setValueAtTime(prof.coreCutoff[0], now);
    coreLp.Q.value = isProp ? 0.78 : 0.82;
    const coreGain = actx.createGain();
    coreGain.gain.setValueAtTime(prof.coreGain, now);
    coreSrc.connect(coreHp);
    coreHp.connect(coreLp);
    coreLp.connect(coreGain);
    coreGain.connect(abDrive);

    // Layer 2: Supersonic Shock-Diamond Crackle (jets) OR Smooth Turbulent Prop-Wash Rush (turboprop)
    const crackleSrc = actx.createBufferSource();
    crackleSrc.buffer = _bufPink || _bufWhite;
    crackleSrc.loop = true;
    const crackleBp = actx.createBiquadFilter();
    crackleBp.type = 'bandpass';
    crackleBp.frequency.setValueAtTime(prof.crackleFreq[0], now);
    crackleBp.Q.value = prof.crackleQ;
    const crackleGain = actx.createGain();
    crackleGain.gain.setValueAtTime(prof.crackleGain, now);
    crackleSrc.connect(crackleBp);
    crackleBp.connect(crackleGain);
    crackleGain.connect(isProp ? abMaster : abDrive);

    // Layer 3: Air Slipstream (high-Mach 2.1-7.2 kHz sheen for jets; smooth 680-1950 Hz prop wash for turboprops)
    const airSrc = actx.createBufferSource();
    airSrc.buffer = _bufWhite;
    airSrc.loop = true;
    const airHp = actx.createBiquadFilter();
    airHp.type = 'highpass';
    airHp.frequency.setValueAtTime(prof.airHpHz || 2100, now);
    airHp.Q.value = 0.65;
    const airLp = actx.createBiquadFilter();
    airLp.type = 'lowpass';
    airLp.frequency.setValueAtTime(prof.airLpHz || 7200, now);
    airLp.Q.value = 0.7;
    const airGain = actx.createGain();
    airGain.gain.setValueAtTime(prof.airGain, now);
    airSrc.connect(airHp);
    airHp.connect(airLp);
    airLp.connect(airGain);
    airGain.connect(abMaster);

    // Layer 4: Twin-Spool Turbine Whine (jets) OR Warm Low-Mid Allison T56 Gearbox Hum (turboprop)
    const turb1Osc = actx.createOscillator();
    turb1Osc.type = prof.turbineWave || 'triangle';
    turb1Osc.frequency.setValueAtTime(isProp ? prof.turbineN1[0] * 0.86 : prof.turbineN1[0], now);
    const turb1Gain = actx.createGain();
    turb1Gain.gain.setValueAtTime(isProp ? 0.56 : 0.42, now);

    const turb2Osc = actx.createOscillator();
    turb2Osc.type = 'sine';
    turb2Osc.frequency.setValueAtTime(isProp ? prof.turbineN2[0] * 0.86 : prof.turbineN2[0], now);
    const turb2Gain = actx.createGain();
    turb2Gain.gain.setValueAtTime(isProp ? 0.26 : 0.36, now);

    const turb2bOsc = actx.createOscillator();
    turb2bOsc.type = 'sine';
    const gearDetune = isProp ? (propCfg.gearDetune || 1.012) : 1.013;
    turb2bOsc.frequency.setValueAtTime((isProp ? prof.turbineN2[0] * 0.86 : prof.turbineN2[0]) * gearDetune, now);
    const turb2bGain = actx.createGain();
    turb2bGain.gain.setValueAtTime(isProp ? 0.18 : 0.26, now);

    const turbBp = actx.createBiquadFilter();
    turbBp.type = isProp ? 'lowpass' : 'bandpass';
    turbBp.frequency.setValueAtTime(isProp ? prof.turbineN2[0] * 1.15 : prof.turbineN2[0], now);
    turbBp.Q.value = isProp ? 0.72 : 1.65;
    const turbGain = actx.createGain();
    turbGain.gain.setValueAtTime(prof.turbineGain, now);

    turb1Osc.connect(turb1Gain);
    turb2Osc.connect(turb2Gain);
    turb2bOsc.connect(turb2bGain);
    turb1Gain.connect(turbBp);
    turb2Gain.connect(turbBp);
    turb2bGain.connect(turbBp);
    turbBp.connect(turbGain);
    turbGain.connect(abMaster);

    // Layer 4b (Turboprop Only): Staggered Twin (E-2C) or Quad (AC-130) Blade-Pass Harmonic Thrum
    let propBus = null;
    let propHp = null;
    let propLp = null;
    let propGain = null;
    const propVoices = [];
    const propStopList = [];
    const propDisconnectList = [];

    if (isProp && propCfg) {
      propBus = actx.createGain();
      propBus.gain.setValueAtTime(1.0, now);
      propHp = actx.createBiquadFilter();
      propHp.type = 'highpass';
      propHp.frequency.setValueAtTime(42, now);
      propHp.Q.value = 0.7;
      propLp = actx.createBiquadFilter();
      propLp.type = 'lowpass';
      propLp.frequency.setValueAtTime((prof.propFilterCutoff && prof.propFilterCutoff[0]) || 250, now);
      propLp.Q.value = 1.05;
      propGain = actx.createGain();
      propGain.gain.setValueAtTime(prof.propGain || 0.22, now);

      propBus.connect(propHp);
      propHp.connect(propLp);
      propLp.connect(propGain);
      propGain.connect(abDrive);
      propDisconnectList.push(propBus, propHp, propLp, propGain);

      const startBpf = ((propCfg.bpfRange && propCfg.bpfRange[0]) || 68) * 0.82;
      const harm2Mult = prof.bladeHarmonic2Ratio || 2.0;
      for (const eng of propCfg.engines) {
        const fundOsc = actx.createOscillator();
        fundOsc.type = 'triangle';
        fundOsc.frequency.setValueAtTime(startBpf * eng.ratio, now);
        const fGain = actx.createGain();
        fGain.gain.setValueAtTime(eng.fundGain, now);
        fundOsc.connect(fGain);
        fGain.connect(propBus);

        const harm2Osc = actx.createOscillator();
        harm2Osc.type = 'sine';
        harm2Osc.frequency.setValueAtTime(startBpf * harm2Mult * eng.ratio, now);
        const h2Gain = actx.createGain();
        h2Gain.gain.setValueAtTime(eng.harm2Gain, now);
        harm2Osc.connect(h2Gain);
        h2Gain.connect(propBus);

        const startAt = now + (eng.phaseOffsetSec || 0);
        fundOsc.start(startAt);
        harm2Osc.start(startAt);
        propVoices.push({ ratio: eng.ratio, fundOsc, harm2Osc });
        propStopList.push(fundOsc, harm2Osc);
        propDisconnectList.push(fGain, h2Gain);
      }
    }

    // Layer 5: Organic Non-Rhythmic Exhaust / Prop-Wash Turbulence LFOs
    const lfoSlow = actx.createOscillator();
    lfoSlow.type = 'sine';
    lfoSlow.frequency.setValueAtTime(isProp ? propCfg.lfoSlowHz : 2.7, now);
    const lfoSlowFiltGain = actx.createGain();
    lfoSlowFiltGain.gain.setValueAtTime(isProp ? 38 : 62, now);
    lfoSlow.connect(lfoSlowFiltGain);
    try { lfoSlowFiltGain.connect(crackleBp.frequency); } catch (_) {}

    let lfoSlowAmpGain = null;
    let lfoSlowCoreGain = null;
    if (isProp) {
      // Modulate pre-master prop-wash core gain so abMaster fades cleanly to dead silence on release
      lfoSlowCoreGain = actx.createGain();
      lfoSlowCoreGain.gain.setValueAtTime(0.014, now);
      lfoSlow.connect(lfoSlowCoreGain);
      try { lfoSlowCoreGain.connect(coreGain.gain); } catch (_) {}
    } else {
      lfoSlowAmpGain = actx.createGain();
      lfoSlowAmpGain.gain.setValueAtTime(0.012, now);
      lfoSlow.connect(lfoSlowAmpGain);
      try { lfoSlowAmpGain.connect(abMaster.gain); } catch (_) {}
    }

    const lfoFast = actx.createOscillator();
    lfoFast.type = 'sine';
    lfoFast.frequency.setValueAtTime(isProp ? propCfg.lfoFastHz : 6.3, now);
    const lfoFastCoreGain = actx.createGain();
    lfoFastCoreGain.gain.setValueAtTime(isProp ? 24 : 36, now);
    lfoFast.connect(lfoFastCoreGain);
    try { lfoFastCoreGain.connect(coreLp.frequency); } catch (_) {}

    // Start sources at mutually prime offsets for wide, non-repeating turbulence
    const bufDur = (_bufBrown && _bufBrown.duration) ? _bufBrown.duration : 2.4;
    coreSrc.start(now, 0.05 % bufDur);
    crackleSrc.start(now, 0.79 % bufDur);
    airSrc.start(now, 1.53 % bufDur);
    turb1Osc.start(now);
    turb2Osc.start(now);
    turb2bOsc.start(now);
    lfoSlow.start(now);
    lfoFast.start(now);

    abNodes = {
      profileId: prof.id,
      isProp,
      propEngineCount: propCfg ? propCfg.engineCount : 0,
      propCfg,
      abMaster,
      abWet,
      shaper,
      propDcHp,
      propLp,
      propGain,
      propVoices,
      coreLp,
      coreGain,
      crackleBp,
      crackleGain,
      airGain,
      turb1Osc,
      turb2Osc,
      turb2bOsc,
      turbBp,
      turbGain,
      lfoSlowAmpGain,
      stopList: [coreSrc, crackleSrc, airSrc, turb1Osc, turb2Osc, turb2bOsc, lfoSlow, lfoFast, ...propStopList],
      disconnectList: [
        abMaster, abWet, shaper, propDcHp,
        coreHp, coreLp, coreGain,
        crackleBp, crackleGain,
        airHp, airLp, airGain,
        turb1Gain, turb2Gain, turb2bGain, turbBp, turbGain,
        lfoSlowFiltGain, lfoSlowAmpGain, lfoSlowCoreGain, lfoFastCoreGain,
        ...propDisconnectList
      ].filter(Boolean)
    };
    return abNodes;
  }

  function startAbWatchdog() {
    if (abWatchdogTimer || typeof setInterval !== 'function') return;
    abWatchdogTimer = setInterval(() => {
      if (!abActive) {
        clearInterval(abWatchdogTimer);
        abWatchdogTimer = null;
        return;
      }
      const nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      if ((nowMs - abLastPingMs) > 280) {
        stopAfterburner(false);
      }
    }, 160);
  }

  function stopAfterburner(immediate = false) {
    abActive = false;
    abOwner = null;
    if (abWatchdogTimer) {
      clearInterval(abWatchdogTimer);
      abWatchdogTimer = null;
    }
    if (!abNodes || !actx || actx.state === 'closed') {
      clearAbTimers();
      abNodes = null;
      return;
    }
    const now = actx.currentTime;
    const nodes = abNodes;
    if (immediate) {
      try {
        nodes.abMaster.gain.setTargetAtTime(0.0001, now, 0.012);
        if (nodes.lfoSlowAmpGain) nodes.lfoSlowAmpGain.gain.setTargetAtTime(0, now, 0.008);
      } catch (_) {}
      if (abTeardownTimer) clearTimeout(abTeardownTimer);
      if (typeof setTimeout === 'function') {
        abTeardownTimer = setTimeout(teardownAfterburnerNodes, 75);
      } else {
        teardownAfterburnerNodes();
      }
      return;
    }

    const prof = AFTERBURNER_AUDIO_PROFILES[nodes.profileId] || AFTERBURNER_AUDIO_PROFILES.fighter;
    if (nodes.isProp) {
      // Realistic prop-governor blade feathering & T56 torque spool-down (~0.35-0.45s)
      const propCfg = nodes.propCfg || TURBOPROP_ENGINE_CONFIGS.e2c;
      const baseBpf = (propCfg.bpfRange && propCfg.bpfRange[0]) || 68;
      const harm2Mult = prof.bladeHarmonic2Ratio || 2.0;
      try {
        nodes.abMaster.gain.setTargetAtTime(0.0001, now, 0.095);
        nodes.coreLp.frequency.setTargetAtTime(95, now, 0.11);
        nodes.crackleBp.frequency.setTargetAtTime(210, now, 0.10);
        if (nodes.propLp) nodes.propLp.frequency.setTargetAtTime(135, now, 0.11);
        nodes.turb1Osc.frequency.setTargetAtTime(prof.turbineN1[0] * 0.68, now, 0.15);
        nodes.turb2Osc.frequency.setTargetAtTime(prof.turbineN2[0] * 0.68, now, 0.15);
        nodes.turb2bOsc.frequency.setTargetAtTime(prof.turbineN2[0] * 0.68 * (propCfg.gearDetune || 1.012), now, 0.15);
        nodes.turbBp.frequency.setTargetAtTime(prof.turbineN2[0] * 0.72, now, 0.14);
        if (nodes.propVoices) {
          for (const v of nodes.propVoices) {
            v.fundOsc.frequency.setTargetAtTime(Math.max(40, baseBpf * 0.62 * v.ratio), now, 0.145);
            v.harm2Osc.frequency.setTargetAtTime(Math.max(80, baseBpf * 0.62 * harm2Mult * v.ratio), now, 0.145);
          }
        }
      } catch (_) {}

      if (abTeardownTimer) clearTimeout(abTeardownTimer);
      if (typeof setTimeout === 'function') {
        abTeardownTimer = setTimeout(teardownAfterburnerNodes, 540);
      }
      return;
    }

    // Natural turbine spool-down & exhaust nozzle closing sigh (~0.35s)
    try {
      nodes.abMaster.gain.setTargetAtTime(0.0001, now, 0.095);
      if (nodes.lfoSlowAmpGain) nodes.lfoSlowAmpGain.gain.setTargetAtTime(0, now, 0.045);
      nodes.coreLp.frequency.setTargetAtTime(140, now, 0.11);
      nodes.crackleBp.frequency.setTargetAtTime(480, now, 0.10);
      nodes.turb1Osc.frequency.setTargetAtTime(prof.turbineN1[0] * 0.72, now, 0.14);
      nodes.turb2Osc.frequency.setTargetAtTime(prof.turbineN2[0] * 0.72, now, 0.14);
      nodes.turb2bOsc.frequency.setTargetAtTime(prof.turbineN2[0] * 0.72 * 1.013, now, 0.14);
      nodes.turbBp.frequency.setTargetAtTime(prof.turbineN2[0] * 0.72, now, 0.14);
    } catch (_) {}

    if (abTeardownTimer) clearTimeout(abTeardownTimer);
    if (typeof setTimeout === 'function') {
      abTeardownTimer = setTimeout(teardownAfterburnerNodes, 480);
    }
  }

  function setAfterburner(active, opts = {}) {
    const owner = (opts && opts.owner) ? String(opts.owner) : 'flight';
    if (!active || muted) {
      if (abActive && (!abOwner || abOwner === owner || muted)) {
        stopAfterburner(Boolean(muted));
      }
      return;
    }
    const aircraftId = opts.aircraftId || 'f14';
    const prof = getAfterburnerAudioProfile(aircraftId);
    const propEngineCount = (prof.isProp || prof.id === 'turboprop') ? (aircraftId === 'ac130' ? 4 : 2) : 0;
    // Rebuild cleanly if airframe propulsion profile or twin/quad prop layout switched mid-session
    if (abNodes && (abNodes.profileId !== prof.id || abNodes.propEngineCount !== propEngineCount)) {
      teardownAfterburnerNodes();
    }
    if (abTeardownTimer) {
      clearTimeout(abTeardownTimer);
      abTeardownTimer = null;
    }
    const nodes = ensureAfterburnerNodes(prof, aircraftId);
    if (!nodes || !actx) return;

    const wasActive = abActive;
    abActive = true;
    abOwner = owner;
    abLastPingMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    startAbWatchdog();

    if (!wasActive) {
      playAfterburnerIgnite(prof, aircraftId);
    }

    const now = actx.currentTime;
    const isAngels = opts.plane === 1;
    const gLoad = Math.max(0, Math.min(1, Number(opts.gLoad) || 0));
    const speedNorm = Math.max(0, Math.min(1, Number.isFinite(Number(opts.speedNorm)) ? Number(opts.speedNorm) : 0.75));
    const fuelRatio = Math.max(0, Math.min(1, Number.isFinite(Number(opts.fuelRatio)) ? Number(opts.fuelRatio) : 1.0));
    const overdrive = Boolean(opts.overdrive);
    const lowFuelScale = fuelRatio < 0.14 ? (0.86 + (fuelRatio / 0.14) * 0.14) : 1.0;

    if (nodes.isProp) {
      const propCfg = nodes.propCfg || TURBOPROP_ENGINE_CONFIGS.e2c;
      const [bpfLo, bpfHi] = propCfg.bpfRange || prof.bladePassHz || [68, 112];
      const propLoad = Math.max(0, Math.min(1, speedNorm * 0.62 + gLoad * 0.22 + (overdrive ? 0.18 : 0)));
      const bpf = (bpfLo + (bpfHi - bpfLo) * propLoad) * lowFuelScale;
      const harm2Mult = prof.bladeHarmonic2Ratio || 2.0;

      const [pFiltLo, pFiltHi] = prof.propFilterCutoff || [250, 440];
      const propFiltHz = (pFiltLo + (pFiltHi - pFiltLo) * propLoad) * (isAngels ? 0.94 : 1.05) + gLoad * 36;
      const coreHz = (prof.coreCutoff[0] + (prof.coreCutoff[1] - prof.coreCutoff[0]) * propLoad)
        * (isAngels ? 0.92 : 1.06) + gLoad * 32;
      const washHz = (prof.crackleFreq[0] + (prof.crackleFreq[1] - prof.crackleFreq[0]) * propLoad)
        * (isAngels ? 1.05 : 0.96) + gLoad * 55;
      const n1Hz = (prof.turbineN1[0] + (prof.turbineN1[1] - prof.turbineN1[0]) * propLoad) * lowFuelScale + gLoad * 14;
      const n2Hz = (prof.turbineN2[0] + (prof.turbineN2[1] - prof.turbineN2[0]) * propLoad) * lowFuelScale + gLoad * 24;

      const targetMaster = prof.masterGain * (0.94 + gLoad * 0.07 + (overdrive ? 0.06 : 0)) * lowFuelScale;
      const targetPropGain = (prof.propGain || 0.22) * (isAngels ? 0.95 : 1.05) * (0.92 + propLoad * 0.14);
      const targetCoreGain = prof.coreGain * (propCfg.coreWeight || 1.0) * (isAngels ? 0.88 : 1.10);
      const targetAirGain = prof.airGain * (isAngels ? 1.22 : 0.88) * (0.85 + speedNorm * 0.28);

      const masterTc = wasActive ? 0.08 : 0.11;
      const pitchTc = wasActive ? 0.095 : 0.125;
      try {
        nodes.abMaster.gain.setTargetAtTime(targetMaster, now, masterTc);
        if (nodes.propGain) nodes.propGain.gain.setTargetAtTime(targetPropGain, now, 0.09);
        if (nodes.propLp) nodes.propLp.frequency.setTargetAtTime(Math.max(140, propFiltHz), now, 0.09);
        nodes.coreGain.gain.setTargetAtTime(targetCoreGain, now, 0.09);
        nodes.airGain.gain.setTargetAtTime(targetAirGain, now, 0.09);
        nodes.coreLp.frequency.setTargetAtTime(Math.max(80, coreHz), now, 0.09);
        nodes.crackleBp.frequency.setTargetAtTime(Math.max(180, washHz), now, 0.09);
        nodes.turb1Osc.frequency.setTargetAtTime(Math.max(180, n1Hz), now, 0.12);
        nodes.turb2Osc.frequency.setTargetAtTime(Math.max(320, n2Hz), now, 0.12);
        nodes.turb2bOsc.frequency.setTargetAtTime(Math.max(320, n2Hz * (propCfg.gearDetune || 1.012)), now, 0.12);
        nodes.turbBp.frequency.setTargetAtTime(Math.max(440, n2Hz * 1.15), now, 0.12);
        if (nodes.propVoices) {
          for (const v of nodes.propVoices) {
            v.fundOsc.frequency.setTargetAtTime(Math.max(48, bpf * v.ratio), now, pitchTc);
            v.harm2Osc.frequency.setTargetAtTime(Math.max(96, bpf * harm2Mult * v.ratio), now, pitchTc);
          }
        }
      } catch (_) {}
      return;
    }

    const thrust = Math.min(1.15, 0.72 + speedNorm * 0.28 + (overdrive ? 0.12 : 0));

    // Hard Deck = denser low-end sea-level roar; Angels 20 = airier high-Mach slipstream
    const coreHz = (prof.coreCutoff[0] + (prof.coreCutoff[1] - prof.coreCutoff[0]) * thrust)
      * (isAngels ? 0.92 : 1.08) + gLoad * 95;
    const crackleHz = (prof.crackleFreq[0] + (prof.crackleFreq[1] - prof.crackleFreq[0]) * thrust)
      * (isAngels ? 1.08 : 0.96) + gLoad * 210;
    const n1Hz = (prof.turbineN1[0] + (prof.turbineN1[1] - prof.turbineN1[0]) * thrust) * lowFuelScale + gLoad * 18;
    const n2Hz = (prof.turbineN2[0] + (prof.turbineN2[1] - prof.turbineN2[0]) * thrust) * lowFuelScale + gLoad * 65;

    const targetMaster = prof.masterGain * (0.94 + gLoad * 0.08 + (overdrive ? 0.06 : 0)) * lowFuelScale;
    const targetCoreGain = prof.coreGain * (isAngels ? 0.88 : 1.12);
    const targetAirGain = prof.airGain * (isAngels ? 1.24 : 0.85) * (0.85 + speedNorm * 0.25);

    const tc = wasActive ? 0.075 : 0.065;
    try {
      nodes.abMaster.gain.setTargetAtTime(targetMaster, now, tc);
      if (nodes.lfoSlowAmpGain) nodes.lfoSlowAmpGain.gain.setTargetAtTime(0.012, now, 0.06);
      nodes.coreGain.gain.setTargetAtTime(targetCoreGain, now, 0.09);
      nodes.airGain.gain.setTargetAtTime(targetAirGain, now, 0.09);
      nodes.coreLp.frequency.setTargetAtTime(Math.max(80, coreHz), now, 0.085);
      nodes.crackleBp.frequency.setTargetAtTime(Math.max(240, crackleHz), now, 0.085);
      nodes.turb1Osc.frequency.setTargetAtTime(Math.max(60, n1Hz), now, 0.12);
      nodes.turb2Osc.frequency.setTargetAtTime(Math.max(180, n2Hz), now, 0.12);
      nodes.turb2bOsc.frequency.setTargetAtTime(Math.max(180, n2Hz * 1.013), now, 0.12);
      nodes.turbBp.frequency.setTargetAtTime(Math.max(180, n2Hz), now, 0.12);
    } catch (_) {}
  }

  // ============================================================
  // CUSTOM UI BUTTON MP3 SAMPLES (positive: da, negative: nye)
  // ============================================================
  const uiBtnRawBytes = { positive: null, negative: null };
  const uiBtnBuffers = { positive: null, negative: null };
  const uiBtnDecoding = { positive: false, negative: false };
  const uiBtnHtmlFallback = { positive: null, negative: null };
  const UI_BTN_PROFILES = {
    positive: { src: UI_BUTTON_SOUNDS.positive, gain: 0.19, offsetSec: 0.0 },
    negative: { src: UI_BUTTON_SOUNDS.negative, gain: 0.22, offsetSec: 0.0 }
  };
  let _lastUiBtnSoundMs = -1e9;

  function preloadUiButtonSamples() {
    if (typeof fetch !== 'function' || typeof window === 'undefined') return;
    for (const key of ['positive', 'negative']) {
      const prof = UI_BTN_PROFILES[key];
      if (typeof Audio === 'function' && !uiBtnHtmlFallback[key]) {
        try {
          const el = new Audio(prof.src);
          el.preload = 'auto';
          uiBtnHtmlFallback[key] = el;
        } catch (_) {}
      }
      fetch(prof.src)
        .then((res) => (res && res.ok ? res.arrayBuffer() : null))
        .then((buf) => {
          if (!buf) return;
          uiBtnRawBytes[key] = buf;
          if (actx) decodeUiButtonSample(key);
        })
        .catch(() => {});
    }
  }

  function decodeUiButtonSample(key) {
    if (!actx || uiBtnBuffers[key] || uiBtnDecoding[key] || !uiBtnRawBytes[key]) return;
    uiBtnDecoding[key] = true;
    try {
      const copy = uiBtnRawBytes[key].slice(0);
      actx.decodeAudioData(copy).then((decoded) => {
        uiBtnBuffers[key] = decoded;
        uiBtnDecoding[key] = false;
      }).catch(() => {
        uiBtnDecoding[key] = false;
      });
    } catch (_) {
      uiBtnDecoding[key] = false;
    }
  }

  function decodeUiButtonSamples() {
    decodeUiButtonSample('positive');
    decodeUiButtonSample('negative');
  }

  function playUiButtonSound(kind = 'positive', force = false) {
    if (muted) return false;
    const key = kind === 'negative' ? 'negative' : 'positive';
    const nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    if (!force && (nowMs - _lastUiBtnSoundMs) < 55) return false;
    _lastUiBtnSoundMs = nowMs;

    const prof = UI_BTN_PROFILES[key];
    const hasCtx = ensureContext();
    if (hasCtx && actx && sfxBus && uiBtnBuffers[key]) {
      try {
        const src = actx.createBufferSource();
        const gain = actx.createGain();
        src.buffer = uiBtnBuffers[key];
        gain.gain.value = prof.gain;
        src.connect(gain);
        gain.connect(sfxBus);
        const startOffset = Math.min(prof.offsetSec, Math.max(0, src.buffer.duration - 0.05));
        src.start(actx.currentTime, startOffset);
        return true;
      } catch (_) {}
    }

    // Immediate HTMLAudio fallback if clicked before WebAudio decode finishes
    const htmlEl = uiBtnHtmlFallback[key];
    if (htmlEl && typeof htmlEl.cloneNode === 'function') {
      try {
        const inst = htmlEl.cloneNode(true);
        inst.volume = Math.max(0, Math.min(1, 0.72 * masterVolume * sfxVolume));
        if (prof.offsetSec > 0) {
          try { inst.currentTime = prof.offsetSec; } catch (_) {}
        }
        const p = inst.play();
        if (p && p.catch) p.catch(() => {});
        return true;
      } catch (_) {}
    }

    // Headless / offline synth fallback
    if (key === 'negative') {
      playTone(520, 310, 0.075, 'triangle', 0.085);
    } else {
      playTone(880, 1240, 0.045, 'triangle', 0.075);
    }
    return true;
  }

  preloadUiButtonSamples();

  const api = {
    unlock,
    setMuted,
    isMuted,
    setMasterVolume,
    setMusicVolume,
    setSfxVolume,
    getVolumes,
    click(force = false) { return playUiButtonSound('positive', force); },
    clickPositive(force = false) { return playUiButtonSound('positive', force); },
    clickNegative(force = false) { return playUiButtonSound('negative', force); },
    sampleBossBeat(dt = 0.016) {
      if (!this._bands) this._bands = new Float32Array(16);
      const bands = this._bands;
      const now = performance.now();
      const rateMult = Math.max(0.5, Math.min(2.0, bgmSpeedMult || 1.0));
      const minBeatGapMs = Math.max(130, Math.round(235 / rateMult));
      const maxFallbackGapMs = Math.max(240, Math.round(520 / rateMult));
      let energy = 0;
      let hit = false;
      let gotRealSignal = false;
      if (bgmAnalyser && bgmFreqData && !muted && bgmEl && !bgmEl.paused) {
        try {
          bgmAnalyser.getByteFrequencyData(bgmFreqData);
          // Focus on punchy sub-bass + kick-drum bins (0..6 @ 256 FFT ≈ 0–1.0kHz)
          let lowSum = 0;
          for (let i = 0; i < 7; i++) lowSum += bgmFreqData[i];
          energy = lowSum / (7 * 255);
          if (energy > 0.025) {
            gotRealSignal = true;
            for (let b = 0; b < 16; b++) {
              const start = b * 4;
              let s = 0;
              for (let j = 0; j < 4; j++) s += (bgmFreqData[start + j] || 0);
              const target = Math.min(1, (s / (4 * 255)) * 1.28);
              bands[b] = Math.max(target, bands[b] - dt * 3.4);
            }
            const strongKick = energy > beatAvg * 1.13 && energy > 0.25 && (now - lastBeatDropMs) > minBeatGapMs;
            const steadyDrop = energy > 0.34 && (now - lastBeatDropMs) > maxFallbackGapMs;
            if (strongKick || steadyDrop) {
              beatPulseVal = 1.0;
              lastBeatDropMs = now;
              hit = true;
            }
            beatAvg = beatAvg * 0.91 + energy * 0.09;
          }
        } catch (_) {}
      }
      if (!gotRealSignal) {
        // Speed-synced fallback clock (scales cleanly with RA-RA-RASPUTIN BGM acceleration)
        const bpm = 132 * rateMult;
        const tSec = now * 0.001;
        const cyc = (tSec * (bpm / 60)) % 1;
        energy = Math.pow(Math.max(0, 1 - cyc * 2.2), 2.0) * 0.88;
        if (cyc < 0.09 && (now - lastBeatDropMs) > minBeatGapMs) {
          beatPulseVal = 1.0;
          lastBeatDropMs = now;
          hit = true;
        }
        for (let b = 0; b < 16; b++) {
          const wave = 0.25 + 0.75 * Math.abs(Math.sin(tSec * (4.2 * rateMult + b * 0.55) + b * 0.7));
          const target = Math.min(1, (b < 4 ? energy * 1.15 : energy * 0.72 * wave + 0.12));
          bands[b] = Math.max(target, bands[b] - dt * 3.2);
        }
      }
      // Snappy exponential decay so strong beats pop like an additive lighting strobe
      const decay = Math.exp(-Math.max(0, dt) * 6.8 * rateMult);
      beatPulseVal = Math.max(energy * 0.28, beatPulseVal * decay);
      return { energy, pulse: Math.max(0, Math.min(1, beatPulseVal)), hit, bands };
    },
    catapult() {
      if (studioBank.playGroup('catapult_shot', { gain: 0.96, jitter: 0.015, reverbSend: 0.14 })) return;
      playSubPunch(125, 30, 0.42, 0.42, 0, true);
      playSweepNoise(0.68, 0.34, 920, 260, 'lowpass', 0.85, 'sfx', 0, 'brown', true, true);
      playSweepNoise(0.52, 0.24, 3400, 950, 'bandpass', 1.1, 'sfx', 0.03, 'pink', false, true);
      playTone(130, 560, 0.52, 'sawtooth', 0.14, 'sfx', 1400, 0.04, true);
    },
    setAfterburner,
    stopAfterburner,
    isAfterburnerActive() {
      return abActive;
    },
    afterburnerPulse() {
      // Crisp one-shot fighter jet afterburner scramble / flyby whoosh
      if (muted || !ensureContext()) return;
      playSoftSubSwell(90, 44, 0.22, 0.18, 0.015, true);
      playSweepNoise(0.32, 0.19, 440, 1480, 'bandpass', 0.85, 'sfx', 0, 'pink', false, true);
      playSweepNoise(0.28, 0.15, 580, 210, 'lowpass', 0.85, 'sfx', 0.04, 'brown', false, false);
      playTone(540, 980, 0.22, 'sine', 0.038, 'sfx', 1800, 0.01, false);
    },
    heliRotor() {
      playSweepNoise(0.09, 0.16, 220, 95, 'lowpass', 1.0, 'sfx', 0, 'brown', false, false);
      playSubPunch(78, 38, 0.085, 0.14, 0, false);
    },
    _sfxCd: {},
    _allowSfx(key, ms) {
      const now = performance.now();
      if (this._sfxCd[key] && (now - this._sfxCd[key]) < ms) return false;
      this._sfxCd[key] = now;
      return true;
    },
    vulcan() {
      if (!this._allowSfx('vulcan', 78)) return;
      if (studioBank.playGroup('vulcan', { gain: 0.72, jitter: 0.035, reverbSend: 0.08 })) return;
      const jit = 0.94 + Math.random() * 0.12;
      for (let b = 0; b < 3; b++) {
        const d = b * 0.022;
        playSweepNoise(0.028, 0.22, 4600 * jit, 1300, 'bandpass', 1.2, 'sfx', d, 'white', true, false);
        playSubPunch(155 * jit, 52, 0.042, 0.22, d, false);
        playSweepNoise(0.048, 0.15, 1150 * jit, 260, 'lowpass', 0.9, 'sfx', d, 'pink', true, false);
      }
    },
    sparrow() {
      if (!this._allowSfx('sparrow', 105)) return;
      if (studioBank.playGroup('sparrow_launch', { gain: 0.88, jitter: 0.03, reverbSend: 0.16 })) return;
      playChime(1520, 0.055, 0.09, 'sine', 0);
      playChime(2040, 0.065, 0.09, 'sine', 0.045);
      playSubPunch(145, 42, 0.16, 0.28, 0.035, true);
      playSweepNoise(0.04, 0.26, 5200, 1800, 'highpass', 0.9, 'sfx', 0.035, 'white', true, false);
      playSweepNoise(0.38, 0.28, 3200, 520, 'bandpass', 0.85, 'sfx', 0.04, 'pink', true, true);
      playSweepNoise(0.34, 0.22, 720, 180, 'lowpass', 0.8, 'sfx', 0.04, 'brown', true, true);
    },
    foxTwo() {
      if (!this._allowSfx('foxTwo', 105)) return;
      if (studioBank.playGroup('fox2_launch', { gain: 0.88, jitter: 0.03, reverbSend: 0.16 })) return;
      playChime(880, 0.09, 0.065, 'sawtooth', 0);
      playChime(922, 0.09, 0.065, 'sawtooth', 0);
      playSubPunch(135, 38, 0.18, 0.28, 0.03, true);
      playSweepNoise(0.035, 0.24, 4800, 1500, 'highpass', 0.85, 'sfx', 0.03, 'white', true, false);
      playSweepNoise(0.42, 0.28, 2600, 360, 'lowpass', 0.85, 'sfx', 0.035, 'pink', true, true);
      playSweepNoise(0.36, 0.22, 680, 160, 'lowpass', 0.8, 'sfx', 0.035, 'brown', true, true);
    },
    phoenix() {
      if (!this._allowSfx('phoenix', 135)) return;
      if (studioBank.playGroup('phoenix_launch', { gain: 0.95, jitter: 0.025, reverbSend: 0.18 })) return;
      playSubPunch(118, 26, 0.36, 0.44, 0, true);
      playSweepNoise(0.055, 0.30, 4400, 1200, 'bandpass', 0.9, 'sfx', 0, 'white', true, true);
      playSweepNoise(0.54, 0.34, 1600, 180, 'lowpass', 0.8, 'sfx', 0.015, 'brown', true, true);
      playSweepNoise(0.38, 0.22, 2900, 750, 'bandpass', 1.0, 'sfx', 0.03, 'pink', true, true);
    },
    chaff() {
      if (studioBank.playGroup('chaff_flare', { gain: 0.82, jitter: 0.03, reverbSend: 0.10 })) return;
      [0, 50, 100].forEach((ms) => {
        const d = ms * 0.001;
        playSweepNoise(0.075, 0.22, 4200, 1100, 'bandpass', 1.3, 'sfx', d, 'white', true, false);
        playSubPunch(180, 70, 0.055, 0.14, d, false);
      });
    },
    planeSwap(toHigh) {
      if (studioBank.playGroup(toHigh ? 'plane_swap_up' : 'plane_swap_down', { gain: 0.85, jitter: 0.015, reverbSend: 0.12 })) return;
      if (toHigh) {
        // SUNBREAK (UP -> ANGELS 20): Airy high-pass whoosh opening upward + crisp sunlit harmonic shimmer
        playSweepNoise(0.28, 0.21, 620, 5200, 'highpass', 1.15, 'sfx', 0, 'white', false, true);
        playSubPunch(105, 58, 0.12, 0.16, 0, false);
        playTone(310, 960, 0.24, 'triangle', 0.125, 'sfx', 3200, 0, false);
        playChime(1318.51, 0.20, 0.085, 'sine', 0.085);
      } else {
        // CLOUD PLUNGE (DOWN -> HARD DECK): Muffled bassy low-pass pressure rush + deep canopy drop thump
        playSweepNoise(0.32, 0.30, 1550, 180, 'lowpass', 1.65, 'sfx', 0, 'pink', true, true);
        playSubPunch(175, 32, 0.26, 0.36, 0, true);
        playTone(460, 130, 0.26, 'sawtooth', 0.12, 'sfx', 720, 0, true);
      }
    },
    dodgeBonus() {
      playChime(659.25, 0.11, 0.09, 'triangle', 0);
      playChime(987.77, 0.16, 0.11, 'triangle', 0.055);
      playTone(1318.51, 1480, 0.11, 'sine', 0.065, 'sfx', 0, 0.09, false);
    },
    engageAlert(urgency = 0) {
      if (!this._allowSfx('engageAlert', 420)) return;
      const u = Math.max(0, Math.min(1, Number(urgency) || 0));
      const baseHz = 740 + u * 240;
      const vol = 0.055 + u * 0.045;
      playTone(baseHz, baseHz * 1.12, 0.075, 'triangle', vol, 'sfx', 2400, 0, false);
      playTone(baseHz * 1.24, baseHz * 1.18, 0.095, 'sine', vol * 0.85, 'sfx', 2800, 0.085, false);
    },
    vlastitelGeigerWarn() {
      if (!this._allowSfx('vlastitelGeigerWarn', 900)) return;
      // Rising Cold War nuclear siren + rapid Geiger-counter crackle burst
      playTone(320, 960, 0.65, 'sawtooth', 0.11, 'sfx', 1800, 0, true);
      playTone(480, 1440, 0.65, 'triangle', 0.075, 'sfx', 2600, 0.05, false);
      for (let i = 0; i < 6; i++) {
        playTone(2400 + i * 280, 1800, 0.018, 'square', 0.055, 'sfx', 4800, i * 0.085, false);
      }
    },
    vlastitelShockwave() {
      playSubPunch(125, 26, 0.55, 0.50, 0, true);
      playSweepNoise(0.45, 0.34, 4200, 260, 'bandpass', 1.1, 'sfx', 0, 'white', true, true);
      playTone(1320, 240, 0.42, 'sine', 0.14, 'sfx', 3200, 0.02, true);
    },
    vlastitelMineDetonate() {
      playSubPunch(148, 36, 0.32, 0.44, 0, true);
      playSweepNoise(0.24, 0.28, 2200, 240, 'lowpass', 1.0, 'sfx', 0, 'brown', true, true);
      playTone(540, 110, 0.22, 'sawtooth', 0.12, 'sfx', 1200, 0, true);
    },
    zubrHoverDrift() {
      if (!this._allowSfx('zubrHoverDrift', 650)) return;
      playTone(88, 175, 0.42, 'sawtooth', 0.11, 'sfx', 720, 0, true);
      playSweepNoise(0.46, 0.24, 1650, 420, 'bandpass', 0.9, 'sfx', 0.02, 'white', false, true);
    },
    zubrOgonSalvo() {
      if (!this._allowSfx('zubrOgonSalvo', 480)) return;
      for (let i = 0; i < 4; i++) {
        playSweepNoise(0.14, 0.16, 2800, 620, 'bandpass', 1.2, 'sfx', i * 0.055, 'white', true, false);
        playTone(420 - i * 35, 130, 0.14, 'sawtooth', 0.085, 'sfx', 1400, i * 0.055, false);
      }
    },
    zubrMineDetonate() {
      playSubPunch(118, 28, 0.42, 0.50, 0, true);
      playSweepNoise(0.32, 0.30, 1400, 180, 'lowpass', 0.9, 'sfx', 0, 'brown', true, true);
      playTone(280, 72, 0.28, 'triangle', 0.13, 'sfx', 900, 0, true);
    },
    ekranoplanPlaneShift(climbing = true) {
      if (!this._allowSfx('ekranoplanPlaneShift', 600)) return;
      if (climbing) {
        playTone(130, 560, 0.52, 'sawtooth', 0.12, 'sfx', 1900, 0, true);
        playSweepNoise(0.45, 0.22, 600, 3200, 'bandpass', 1.1, 'sfx', 0.04, 'white', false, true);
      } else {
        playTone(460, 95, 0.52, 'sawtooth', 0.13, 'sfx', 1500, 0, true);
        playSubPunch(135, 34, 0.36, 0.42, 0.12, true);
        playSweepNoise(0.42, 0.26, 2600, 420, 'bandpass', 0.95, 'sfx', 0.06, 'white', true, true);
      }
    },
    ekranoplanDragonSweep() {
      if (!this._allowSfx('ekranoplanDragonSweep', 550)) return;
      playSweepNoise(0.48, 0.28, 1800, 340, 'bandpass', 1.1, 'sfx', 0, 'brown', true, true);
      playTone(340, 115, 0.42, 'sawtooth', 0.12, 'sfx', 1400, 0, true);
    },
    ekranoplanBlizzardBlast() {
      playSubPunch(110, 26, 0.52, 0.48, 0, true);
      playSweepNoise(0.55, 0.32, 6200, 900, 'bandpass', 1.6, 'sfx', 0, 'white', true, true);
      playTone(1760, 420, 0.48, 'sine', 0.12, 'sfx', 4200, 0.02, true);
    },
    vvp6SaberSweep() {
      playSubPunch(140, 38, 0.36, 0.42, 0, true);
      playSweepNoise(0.45, 0.28, 3200, 480, 'bandpass', 1.8, 'sfx', 0, 'white', true, true);
      playTone(880, 220, 0.46, 'sawtooth', 0.14, 'sfx', 2400, 0, true);
    },
    vvp6RotorVortex() {
      playSubPunch(96, 24, 0.52, 0.48, 0, true);
      playSweepNoise(0.62, 0.34, 920, 220, 'bandpass', 1.0, 'sfx', 0, 'brown', true, true);
      playTone(190, 72, 0.54, 'triangle', 0.15, 'sfx', 880, 0, true);
    },
    a57SonicCone() {
      playSubPunch(165, 32, 0.34, 0.50, 0, true);
      playSweepNoise(0.32, 0.36, 5400, 620, 'bandpass', 1.4, 'sfx', 0, 'white', true, true);
      playTone(1320, 310, 0.36, 'sawtooth', 0.14, 'sfx', 3200, 0, true);
    },
    a57VtolShockRing() {
      playSubPunch(112, 26, 0.48, 0.48, 0, true);
      playSweepNoise(0.58, 0.34, 2800, 380, 'bandpass', 1.1, 'sfx', 0, 'pink', true, true);
      playTone(320, 95, 0.46, 'sine', 0.14, 'sfx', 1400, 0, true);
    },
    a57ParasiteLaunch() {
      playSubPunch(148, 48, 0.22, 0.34, 0, true);
      playSweepNoise(0.38, 0.28, 900, 4800, 'bandpass', 1.5, 'sfx', 0, 'white', false, true);
      playTone(440, 1480, 0.32, 'sawtooth', 0.12, 'sfx', 3600, 0, true);
    },
    glintCue(pan = 0) {
      if (!this._allowSfx('glintCue', 260)) return;
      // Stage 1 (0..130ms): subtle rising metallic "shing" wind-up panned toward the target
      playPannedTone(520, 1760, 0.135, 'triangle', 0.085, pan, 0, false);
      playSweepNoise(0.125, 0.095, 2200, 6200, 'bandpass', 2.4, 'sfx', 0, 'white', false, false);
      // Stage 2 (+130ms, exact frame the glint blooms): razor-crisp stereo-panned twin-harmonic chime
      playPannedTone(1760, 1820, 0.24, 'sine', 0.145, pan, 0.128, true);
      playPannedTone(2637.02, 2637.02, 0.20, 'triangle', 0.085, pan, 0.132, true);
    },
    glintDetonate(hopIdx = 0, pan = 0) {
      if (hopIdx === 0) {
        // Initial precision crit snap: deep sub-punch + shattering plasma chime!
        playSubPunch(158, 34, 0.24, 0.42, 0, true);
        playSweepNoise(0.09, 0.28, 5200, 1200, 'bandpass', 1.2, 'sfx', 0, 'white', true, true);
        playPannedTone(2093, 1046.5, 0.19, 'triangle', 0.16, pan, 0, true);
        playPannedTone(3135.96, 2093, 0.16, 'sine', 0.10, pan, 0.015, true);
      } else {
        // Staggered domino chain pop climbing by musical half-steps (+5.9% per enemy) across the stereo field
        const hop = Math.min(10, Math.max(1, hopIdx));
        const semiMult = Math.pow(2, hop / 12);
        const pitch = 440 * semiMult;
        playSubPunch(122 * semiMult, 42 * Math.sqrt(semiMult), 0.14, 0.25, 0, false);
        playSweepNoise(0.065, 0.16, 2600 * semiMult, 820 * semiMult, 'bandpass', 1.4, 'sfx', 0, 'white', false, true);
        playPannedTone(pitch, pitch * 1.28, 0.17, 'triangle', 0.125, pan, 0, true);
        playPannedTone(pitch * 2, pitch * 1.5, 0.13, 'sine', 0.08, pan, 0.012, true);
      }
    },
    streakStep(step = 1, maxStep = 10) {
      if (!this._allowSfx('streakStep', 65)) return;
      const st = getStreakArpeggioStep(step, maxStep);
      if (st.isPop) {
        this.streakFull();
        return;
      }
      const vol = 0.075 + st.ratio * 0.055;
      // Crisp ascending synth-bell + brass harmonic staircase as streak bar climbs
      playTone(st.freq, st.freq * 1.015, 0.15, 'triangle', vol, 'sfx', 2400, 0, false);
      playChime(st.harmonicFreq, 0.14, vol * 0.52, 'sine', 0.025);
      if (st.step >= Math.max(2, maxStep - 3)) {
        // Excitement shimmer as bar approaches full!
        playChime(st.freq * 1.25, 0.16, vol * 0.45, 'triangle', 0.05);
      }
    },
    streakFull() {
      if (!this._allowSfx('streakFull', 220)) return;
      // Iconic Full-Bar Pop: crisp sub-pressure pop + cockpit latch + heroic D-maj9 shimmer chord!
      playSubPunch(170, 42, 0.20, 0.38, 0, true);
      playSweepNoise(0.06, 0.26, 4800, 1400, 'bandpass', 1.4, 'sfx', 0, 'white', false, true);
      playTone(587.33, 1174.66, 0.18, 'triangle', 0.14, 'sfx', 2800, 0.02, false);
      const fanfare = [587.33, 739.99, 880.0, 1108.73, 1174.66, 1479.98];
      fanfare.forEach((n, i) => {
        const d = 0.045 + i * 0.036;
        playTone(n, n * 1.008, 0.34, i < 3 ? 'sawtooth' : 'triangle', 0.095, 'sfx', 2600, d, false);
        playChime(n * 2, 0.28, 0.042, 'sine', d + 0.015);
      });
    },
    bossPhaseHorn() {
      if (!this._allowSfx('bossPhaseHorn', 450)) return;
      // Ominous 2-pulse naval combat klaxon + sub rumble
      [0, 0.22].forEach((d) => {
        playSubPunch(96, 36, 0.24, 0.36, d, true);
        playTone(233.08, 220.0, 0.20, 'sawtooth', 0.16, 'sfx', 1100, d, true);
        playTone(311.13, 293.66, 0.20, 'sawtooth', 0.11, 'sfx', 1300, d, true);
      });
    },
    ricochet() {
      if (!this._allowSfx('ricochet', 95)) return;
      if (muted || !ensureContext()) return;
      if (studioBank.playGroup('ricochet', { gain: 0.80, jitter: 0.04, pan: (Math.random() - 0.5) * 0.9, reverbSend: 0.14 })) return;
      bakeNoiseBuffers();

      const now = actx.currentTime;
      // Randomize glancing angle, initial velocity, and end-over-end slug spin
      const angleVar = Math.random();
      const startHz = 1850 + angleVar * 1450;                 // 1850..3300 Hz initial scream
      const peakHz = startHz * (1.10 + Math.random() * 0.08); // brief upward glancing shear bite
      const endHz = 290 + Math.random() * 340;                // 290..630 Hz receding Doppler pitch
      const whineDur = 0.21 + Math.random() * 0.13;           // 210..340 ms tumbling zip-away
      const tumbleStartHz = 36 + Math.random() * 24;          // 36..60 Hz spin flutter
      const tumbleEndHz = 13 + Math.random() * 9;             // drag slows slug tumble
      const panVal = (Math.random() - 0.5) * 1.15;

      // Dedicated voice bus with subtle stereo zip-away and open-air reverb
      const outBus = actx.createGain();
      outBus.gain.setValueAtTime(1.0, now);
      if (typeof actx.createStereoPanner === 'function') {
        const panner = actx.createStereoPanner();
        const startPan = Math.max(-0.75, Math.min(0.75, panVal));
        const endPan = Math.max(-0.88, Math.min(0.88, startPan + (startPan >= 0 ? 0.34 : -0.34)));
        panner.pan.setValueAtTime(startPan, now);
        panner.pan.linearRampToValueAtTime(endPan, now + whineDur);
        outBus.connect(panner);
        panner.connect(sfxBus);
        if (sfxReverb) {
          const wet = actx.createGain();
          wet.gain.setValueAtTime(0.22, now);
          panner.connect(wet);
          wet.connect(sfxReverb);
        }
      } else {
        outBus.connect(sfxBus);
        if (sfxReverb) {
          const wet = actx.createGain();
          wet.gain.setValueAtTime(0.22, now);
          outBus.connect(wet);
          wet.connect(sfxReverb);
        }
      }

      // 1. Hardened-steel impact "PING / CLINK" transient (inharmonic metal plate modes)
      const steelRoot = 2650 + Math.random() * 1450;
      const steelModes = [
        { freq: steelRoot, endMul: 0.96, dur: 0.036, vol: 0.095 },
        { freq: steelRoot * 1.58, endMul: 0.94, dur: 0.024, vol: 0.062 },
        { freq: steelRoot * 2.31, endMul: 0.92, dur: 0.016, vol: 0.038 }
      ];
      for (const m of steelModes) {
        const pOsc = actx.createOscillator();
        const pGain = actx.createGain();
        pOsc.type = 'sine';
        pOsc.frequency.setValueAtTime(m.freq, now);
        pOsc.frequency.exponentialRampToValueAtTime(Math.max(200, m.freq * m.endMul), now + m.dur);
        pGain.gain.setValueAtTime(0.0001, now);
        pGain.gain.linearRampToValueAtTime(m.vol, now + 0.0012);
        pGain.gain.exponentialRampToValueAtTime(0.0001, now + m.dur);
        pOsc.connect(pGain);
        pGain.connect(outBus);
        pOsc.start(now);
        pOsc.stop(now + m.dur + 0.015);
      }

      // Sharp metallic spark-crack transient (high-Q bandpassed noise burst)
      const crackSrc = actx.createBufferSource();
      crackSrc.buffer = _bufWhite;
      crackSrc.loop = true;
      const crackBp = actx.createBiquadFilter();
      crackBp.type = 'bandpass';
      crackBp.Q.value = 3.8;
      crackBp.frequency.setValueAtTime(4800 + Math.random() * 1400, now);
      crackBp.frequency.exponentialRampToValueAtTime(2400, now + 0.022);
      const crackGain = actx.createGain();
      crackGain.gain.setValueAtTime(0.0001, now);
      crackGain.gain.linearRampToValueAtTime(0.18, now + 0.001);
      crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);
      crackSrc.connect(crackBp);
      crackBp.connect(crackGain);
      crackGain.connect(outBus);
      crackSrc.start(now, Math.random() * 0.7);
      crackSrc.stop(now + 0.032);

      // 2. Tumbling spinning-slug Doppler whine with decaying FM + AM spin warble
      const whineStart = now + 0.004;
      const biteTime = whineStart + 0.014;
      const whineEnd = whineStart + whineDur;

      const carrier = actx.createOscillator();
      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(startHz, whineStart);
      carrier.frequency.exponentialRampToValueAtTime(peakHz, biteTime);
      carrier.frequency.exponentialRampToValueAtTime(endHz, whineEnd);

      const overtone = actx.createOscillator();
      overtone.type = 'sawtooth';
      overtone.frequency.setValueAtTime(startHz * 1.49, whineStart);
      overtone.frequency.exponentialRampToValueAtTime(peakHz * 1.49, biteTime);
      overtone.frequency.exponentialRampToValueAtTime(endHz * 1.49, whineEnd);

      const tumbleLfo = actx.createOscillator();
      tumbleLfo.type = 'sine';
      tumbleLfo.frequency.setValueAtTime(tumbleStartHz, whineStart);
      tumbleLfo.frequency.exponentialRampToValueAtTime(tumbleEndHz, whineEnd);

      const fmDepth = actx.createGain();
      const fmHz = 135 + Math.random() * 115;
      fmDepth.gain.setValueAtTime(fmHz, whineStart);
      fmDepth.gain.exponentialRampToValueAtTime(fmHz * 0.22, whineEnd);
      tumbleLfo.connect(fmDepth);
      fmDepth.connect(carrier.frequency);
      fmDepth.connect(overtone.frequency);

      const carrierMix = actx.createGain();
      carrierMix.gain.setValueAtTime(0.145, whineStart);
      const overtoneMix = actx.createGain();
      overtoneMix.gain.setValueAtTime(0.042, whineStart);

      const whineBp = actx.createBiquadFilter();
      whineBp.type = 'bandpass';
      whineBp.Q.value = 2.6;
      whineBp.frequency.setValueAtTime(Math.min(5400, startHz * 1.25), whineStart);
      whineBp.frequency.exponentialRampToValueAtTime(Math.max(320, endHz * 1.35), whineEnd);

      const whineEnv = actx.createGain();
      whineEnv.gain.setValueAtTime(0.0001, whineStart);
      whineEnv.gain.linearRampToValueAtTime(1.0, biteTime);
      whineEnv.gain.exponentialRampToValueAtTime(0.28, whineStart + whineDur * 0.58);
      whineEnv.gain.exponentialRampToValueAtTime(0.0001, whineEnd);

      const amStage = actx.createGain();
      amStage.gain.setValueAtTime(0.76, whineStart);
      const amDepth = actx.createGain();
      amDepth.gain.setValueAtTime(0.24, whineStart);
      tumbleLfo.connect(amDepth);
      amDepth.connect(amStage.gain);

      carrier.connect(carrierMix);
      overtone.connect(overtoneMix);
      carrierMix.connect(whineBp);
      overtoneMix.connect(whineBp);
      whineBp.connect(whineEnv);
      whineEnv.connect(amStage);
      amStage.connect(outBus);

      carrier.start(whineStart);
      overtone.start(whineStart);
      tumbleLfo.start(whineStart);
      carrier.stop(whineEnd + 0.02);
      overtone.stop(whineEnd + 0.02);
      tumbleLfo.stop(whineEnd + 0.02);

      // 3. Receding high-speed air-deflection whiz tail
      const whizDur = whineDur * 0.72;
      const whizSrc = actx.createBufferSource();
      whizSrc.buffer = _bufWhite;
      whizSrc.loop = true;
      const whizBp = actx.createBiquadFilter();
      whizBp.type = 'bandpass';
      whizBp.Q.value = 2.2;
      whizBp.frequency.setValueAtTime(Math.min(5600, startHz * 1.45), whineStart);
      whizBp.frequency.exponentialRampToValueAtTime(Math.max(480, endHz * 1.6), whineStart + whizDur);
      const whizGain = actx.createGain();
      whizGain.gain.setValueAtTime(0.0001, whineStart);
      whizGain.gain.linearRampToValueAtTime(0.055, whineStart + 0.012);
      whizGain.gain.exponentialRampToValueAtTime(0.0001, whineStart + whizDur);
      whizSrc.connect(whizBp);
      whizBp.connect(whizGain);
      whizGain.connect(outBus);
      whizSrc.start(whineStart, Math.random() * 0.7);
      whizSrc.stop(whineStart + whizDur + 0.02);
    },
    waterSplash() {
      if (!this._allowSfx('waterSplash', 300)) return;
      playSubPunch(125, 34, 0.36, 0.38, 0, true);
      playSweepNoise(0.85, 0.34, 2400, 320, 'bandpass', 0.8, 'sfx', 0.02, 'pink', true, true);
      playSweepNoise(0.55, 0.24, 4200, 900, 'highpass', 0.7, 'sfx', 0.06, 'white', false, true);
    },
    cardMint() {
      playSubPunch(155, 44, 0.16, 0.32, 0, true);
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        playTone(freq, freq * 1.01, 0.28, 'triangle', 0.11, 'sfx', 3200, 0.03 + i * 0.045, false);
      });
      playChime(1567.98, 0.36, 0.085, 'sine', 0.20);
    },
    cardCrush() {
      playSubPunch(135, 32, 0.18, 0.36, 0, true);
      playSweepNoise(0.22, 0.28, 3400, 420, 'bandpass', 1.2, 'sfx', 0.01, 'white', true, true);
      playTone(340, 110, 0.19, 'sawtooth', 0.12, 'sfx', 1400, 0.02, true);
    },
    dustReelTick(progress = 0) {
      const f = 520 + Math.min(1, Math.max(0, progress)) * 540;
      playTone(f, f * 0.85, 0.032, 'triangle', 0.065, 'sfx', 3600, 0, false);
    },
    dustReveal(tierId = 'standard') {
      if (tierId === 'trash') {
        playTone(290, 175, 0.20, 'sawtooth', 0.11, 'sfx', 900, 0, true);
        playTone(196, 130, 0.26, 'sawtooth', 0.10, 'sfx', 720, 0.16, true);
        return;
      }
      if (tierId === 'mythic' || tierId === 'topgun') {
        playSubPunch(175, 36, 0.26, 0.42, 0, true);
        const notes = tierId === 'mythic'
          ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
          : [440, 554.37, 659.25, 880, 1108.73];
        notes.forEach((n, i) => {
          playTone(n, n * 1.01, 0.38, i < 3 ? 'sawtooth' : 'triangle', 0.10, 'sfx', 3200, 0.03 + i * 0.045, false);
          playChime(n * 2, 0.32, 0.05, 'sine', 0.05 + i * 0.045);
        });
        return;
      }
      const base = tierId === 'classified' ? 587.33 : (tierId === 'milspec' ? 493.88 : 392.0);
      [base, base * 1.25, base * 1.5].forEach((n, i) => {
        playTone(n, n * 1.01, 0.22, 'triangle', 0.095, 'sfx', 2800, i * 0.045, false);
      });
    },
    bossVictoryFanfare() {
      // Plays custom assets/bgm_bear_victory.mp3 (11.16s) synced with the Bear ditching cutscene; falls back to synth if blocked
      if (bgmEl) {
        try {
          queuedNextTrackKey = null;
          currentTrackKey = 'bear_victory';
          bgmEl.pause();
          bgmEl.loop = false;
          bgmEl.src = BGM_TRACKS.bear_victory;
          bgmEl.load();
          bgmEl.currentTime = 0;
          bgmBaseVolume = 0.46;
          applyGainLevels();
          bgmEl.playbackRate = 1.0;
          if (!muted) {
            const p = bgmEl.play();
            if (p && typeof p.catch === 'function') {
              p.catch(() => this._playSynthVictoryFanfare());
            }
          }
          return;
        } catch (_) {}
      }
      this._playSynthVictoryFanfare();
    },
    _playSynthVictoryFanfare() {
      if (!this._allowSfx('victorySynth', 2000)) return;
      // 1943 / Top Gun style heroic synth brass cadence (~10.5s total)
      const notes = [
        [0.0, 392.0, 0.35], [0.4, 523.25, 0.35], [0.8, 659.25, 0.45], [1.3, 783.99, 0.75],
        [2.3, 659.25, 0.35], [2.7, 783.99, 0.35], [3.1, 1046.5, 1.15],
        [4.6, 880.0, 0.45], [5.1, 783.99, 0.45], [5.6, 659.25, 0.55], [6.2, 783.99, 0.95],
        [7.5, 523.25, 0.35], [7.9, 659.25, 0.35], [8.3, 783.99, 0.45], [8.8, 1046.5, 1.65]
      ];
      notes.forEach(([d, f, dur]) => {
        playTone(f, f * 1.005, dur, 'sawtooth', 0.09, 'sfx', 2400, d, false);
        playChime(f * 2, dur * 0.85, 0.035, 'triangle', d + 0.02);
      });
    },
    goingBallistic(aircraftId = 'f14') {
      const prof = BALLISTIC_AUDIO_PROFILES[aircraftId] || BALLISTIC_AUDIO_PROFILES.f14;
      playSubPunch(prof.subStart, prof.subEnd, 0.34, 0.42, 0, true);
      playSweepNoise(0.36, 0.32, prof.noiseHi, prof.noiseLo, 'lowpass', 0.9, 'sfx', 0, 'pink', true, true);
      playTone(prof.sweepStart, prof.sweepEnd, 0.28, prof.wave, 0.15, 'sfx', 2100, 0, true);

      if (prof.doubleBoom) {
        // SR-71 Mach 3.2 N-Wave / AC-130 105mm secondary shock concussion
        playSubPunch(prof.subStart * 0.88, prof.subEnd, 0.32, 0.40, 0.075, true);
        playSweepNoise(0.24, 0.28, prof.noiseHi * 0.85, prof.noiseLo, 'bandpass', 1.1, 'sfx', 0.075, 'white', true, true);
      }
      if (prof.alienWarp) {
        // S-4 Sport Model gravitational harmonic bend
        playTone(180, 960, 0.34, 'sine', 0.14, 'sfx', 0, 0.04, false);
        playTone(960, 240, 0.36, 'triangle', 0.12, 'sfx', 0, 0.09, false);
      }
      if (prof.radarPing) {
        // E-2C Hawkeye AWACS dual radar ping
        playChime(1480, 0.24, 0.14, 'sine', 0.02);
        playChime(1975.53, 0.28, 0.12, 'sine', 0.11);
      }
      if (prof.sonarPing) {
        // S-3B Viking resonant active sonar ping
        playChime(1318.51, 0.42, 0.16, 'sine', 0.03);
        playChime(2637.02, 0.26, 0.06, 'sine', 0.04);
      }
      (prof.chord || [587.33, 739.99, 880.0, 1174.66]).forEach((n, i) => {
        playChime(n, 0.20, 0.12, 'triangle', 0.02 + i * 0.038);
      });
    },
    hit(kind = 'gun') {
      if (kind === 'heavyMissile') {
        if (!this._allowSfx('hitHeavy', 85)) return;
        playSubPunch(112, 24, 0.42, 0.48, 0, true);
        playSweepNoise(0.05, 0.32, 5000, 1400, 'highpass', 0.9, 'sfx', 0, 'white', true, true);
        playSweepNoise(0.48, 0.36, 1300, 120, 'lowpass', 0.85, 'sfx', 0.01, 'brown', true, true);
        playSweepNoise(0.24, 0.22, 2400, 620, 'bandpass', 1.0, 'sfx', 0.02, 'pink', true, true);
      } else if (kind === 'missile') {
        if (!this._allowSfx('hitMsl', 70)) return;
        playSubPunch(130, 28, 0.28, 0.38, 0, true);
        playSweepNoise(0.038, 0.26, 4800, 1400, 'bandpass', 1.0, 'sfx', 0, 'white', true, false);
        playSweepNoise(0.34, 0.30, 1400, 160, 'lowpass', 0.85, 'sfx', 0.008, 'brown', true, true);
      } else if (kind === 'gunCrit') {
        if (!this._allowSfx('hitGunCrit', 45)) return;
        const jit = 0.94 + Math.random() * 0.14;
        playSubPunch(225 * jit, 64, 0.085, 0.34, 0, true);
        playSweepNoise(0.062, 0.28, 2800 * jit, 740, 'bandpass', 1.2, 'sfx', 0, 'pink', true, false);
        playSweepNoise(0.032, 0.20, 5400 * jit, 2100, 'highpass', 1.0, 'sfx', 0, 'white', true, false);
        playTone(1180 * jit, 640 * jit, 0.065, 'triangle', 0.12, 'sfx', 3200, 0, false);
      } else {
        if (!this._allowSfx('hitGun', 48)) return;
        const jit = 0.92 + Math.random() * 0.16;
        // Punchy 20mm Vulcan impact: low-mid chest thump + saturated metallic armor-rip crunch + crisp brass crack
        playSubPunch(195 * jit, 58, 0.072, 0.28, 0, true);
        playSweepNoise(0.052, 0.24, 2150 * jit, 620, 'bandpass', 1.25, 'sfx', 0, 'pink', true, false);
        playSweepNoise(0.028, 0.16, 4600 * jit, 1850, 'highpass', 1.1, 'sfx', 0, 'white', true, false);
        playTone(860 * jit, 420 * jit, 0.048, 'triangle', 0.095, 'sfx', 2400, 0, false);
      }
    },
    cardReroll() {
      playSweepNoise(0.055, 0.14, 3400, 1200, 'bandpass', 1.5, 'sfx', 0, 'white', false, false);
      [523.25, 659.25, 783.99].forEach((n, i) => {
        playTone(n, n * 1.04, 0.065, 'triangle', 0.09, 'sfx', 2600, i * 0.032, false);
      });
    },
    grailPull() {
      playSubPunch(140, 36, 0.28, 0.34, 0, true);
      [587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((n, i) => {
        const d = i * 0.045;
        playTone(n, n * 1.015, 0.30, 'triangle', 0.13, 'sfx', 3200, d, false);
        playChime(n * 2, 0.24, 0.055, 'sine', d + 0.012);
      });
    },
    playerHit() {
      playSubPunch(105, 26, 0.34, 0.44, 0, true);
      playSweepNoise(0.06, 0.30, 3400, 800, 'bandpass', 1.2, 'sfx', 0, 'white', true, true);
      playSweepNoise(0.32, 0.30, 680, 140, 'lowpass', 0.9, 'sfx', 0.01, 'brown', true, true);
    },
    explode(big = false) {
      if (muted) return;
      if (studioBank.playGroup(big ? 'explosion_ship' : 'explosion_air', {
        gain: big ? 0.98 : 0.86,
        jitter: 0.04,
        pan: (Math.random() - 0.5) * 0.45,
        reverbSend: big ? 0.22 : 0.14
      })) return;
      // Deep 45Hz -> 24Hz sub-bass sine pitch-drop chest thump (stronger & longer on big demolitions)
      playSubPunch(45, 24, big ? 0.80 : 0.36, big ? 0.58 : 0.38, 0, true);
      // Existing punchy arcade explosion rumble & pressure blast
      playSubPunch(big ? 98 : 135, big ? 20 : 28, big ? 0.62 : 0.30, big ? 0.54 : 0.38, 0, true);
      playSweepNoise(big ? 0.075 : 0.042, big ? 0.38 : 0.26, 5200, 1100, 'highpass', 0.85, 'sfx', 0, 'white', true, true);
      playSweepNoise(big ? 0.72 : 0.32, big ? 0.42 : 0.28, big ? 950 : 1250, big ? 95 : 150, 'lowpass', 0.8, 'sfx', 0.012, 'brown', true, true);
      playSweepNoise(big ? 0.48 : 0.20, big ? 0.26 : 0.16, 2200, 420, 'bandpass', 0.95, 'sfx', 0.035, 'pink', true, true);
      // Crisp mid-band metallic debris crackle burst (1.4-2.6 kHz bandpass)
      playSweepNoise(big ? 0.22 : 0.11, big ? 0.30 : 0.20, 2600, 1400, 'bandpass', 2.1, 'sfx', 0.018, 'white', true, true);
      if (big) {
        playSubPunch(84, 22, 0.46, 0.38, 0.16, true);
        playSweepNoise(0.45, 0.30, 1600, 140, 'lowpass', 0.85, 'sfx', 0.18, 'brown', true, true);
        playSweepNoise(0.18, 0.24, 2350, 1450, 'bandpass', 2.3, 'sfx', 0.11, 'white', true, true);
        playSweepNoise(0.24, 0.19, 2050, 1400, 'bandpass', 2.0, 'sfx', 0.22, 'white', false, true);
      }
    },
    sonicBoom() {
      if (muted || !api._allowSfx('sonicBoom', 450)) return;
      if (studioBank.playGroup('sonic_boom', { gain: 0.96, jitter: 0.02, reverbSend: 0.20 })) return;
      // Supersonic double-thump N-wave pressure pop (two 45ms-spaced 95Hz -> 34Hz sine/triangle drops)
      playSubPunch(95, 34, 0.16, 0.46, 0, true);
      playTone(95, 34, 0.12, 'triangle', 0.22, 'sfx', 320, 0, true);
      playSweepNoise(0.032, 0.26, 3600, 900, 'bandpass', 1.3, 'sfx', 0, 'white', true, true);

      playSubPunch(95, 34, 0.20, 0.42, 0.045, true);
      playTone(95, 34, 0.14, 'triangle', 0.18, 'sfx', 280, 0.045, true);
      playSweepNoise(0.038, 0.22, 3100, 760, 'bandpass', 1.2, 'sfx', 0.045, 'white', true, true);

      // Sweeping high-velocity jet turbine roar wash (420Hz -> 1400Hz -> 320Hz over 0.38s)
      if (!ensureContext()) return;
      bakeNoiseBuffers();
      const now = actx.currentTime + 0.02;
      const washDur = 0.38;
      const src = actx.createBufferSource();
      src.buffer = _bufPink || _bufWhite;
      src.loop = true;
      const bp = actx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 1.35;
      bp.frequency.setValueAtTime(420, now);
      bp.frequency.exponentialRampToValueAtTime(1400, now + washDur * 0.38);
      bp.frequency.exponentialRampToValueAtTime(320, now + washDur);
      const gain = actx.createGain();
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + washDur);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(sfxDrive || sfxBus);
      if (sfxReverb) gain.connect(sfxReverb);
      src.start(now, Math.random() * 0.8);
      src.stop(now + washDur + 0.025);
    },
    wingCrunch(heavy = false) {
      if (muted || !api._allowSfx(heavy ? 'wingCrunchHeavy' : 'wingCrunch', heavy ? 90 : 75)) return;
      const jit = 0.93 + Math.random() * 0.14;
      // Punchy 110Hz -> 42Hz hull thud
      playSubPunch(110, 42, heavy ? 0.24 : 0.14, heavy ? 0.48 : 0.32, 0, true);
      // Tactile metallic airframe shear chirp (sawtooth + square)
      playTone((heavy ? 640 : 780) * jit, (heavy ? 185 : 270) * jit, heavy ? 0.17 : 0.10, 'sawtooth', heavy ? 0.17 : 0.11, 'sfx', heavy ? 2600 : 2100, 0, true);
      playTone((heavy ? 1120 : 1280) * jit, (heavy ? 360 : 520) * jit, heavy ? 0.12 : 0.075, 'square', heavy ? 0.10 : 0.065, 'sfx', 3200, 0.012, true);
      // Short bandpass metallic scrape
      playSweepNoise(heavy ? 0.22 : 0.12, heavy ? 0.34 : 0.22, (heavy ? 3400 : 2900) * jit, (heavy ? 880 : 1150) * jit, 'bandpass', heavy ? 2.4 : 1.9, 'sfx', 0.008, 'white', true, true);
      if (heavy) {
        playSubPunch(82, 30, 0.22, 0.34, 0.045, true);
        playSweepNoise(0.16, 0.24, 4200 * jit, 1350 * jit, 'bandpass', 2.8, 'sfx', 0.055, 'white', true, true);
      }
    },
    rwrLockWarn(urgency = 0.5) {
      if (muted) return;
      const u = clamp01(urgency, 0.5);
      const cooldownMs = Math.round(340 - u * 160);
      if (!api._allowSfx('rwrLockWarn', cooldownMs)) return;
      if (studioBank.playGroup(u >= 0.65 ? 'rwr_launch' : 'rwr_search', { gain: 0.68, jitter: 0.01 })) return;
      // Authentic 1986 F-14 RWR pulsed threat-lock warble (1480Hz -> 2150Hz with urgency)
      const baseHz = 1480 + u * 670;
      const secondHz = Math.min(2400, baseHz * 1.12);
      const sqVol = 0.062 + u * 0.028;
      const triVol = 0.055 + u * 0.025;
      playTone(baseHz, baseHz * 1.06, 0.042, 'square', sqVol, 'sfx', 3800, 0, false);
      playTone(baseHz * 1.01, baseHz * 1.08, 0.044, 'triangle', triVol, 'sfx', 4400, 0, false);
      playTone(secondHz, baseHz * 1.02, 0.048, 'square', sqVol * 0.95, 'sfx', 3800, 0.058, false);
      playTone(secondHz * 0.99, baseHz * 1.03, 0.050, 'triangle', triVol * 0.95, 'sfx', 4400, 0.058, false);
    },
    radioSquelch() {
      if (muted || !api._allowSfx('uhfSquelch', 180)) return;
      studioBank.playGroup('uhf_squelch', { gain: 0.65, jitter: 0.02 });
    },
    masterCaution() {
      if (muted || !api._allowSfx('masterCaution', 400)) return;
      studioBank.playGroup('master_caution', { gain: 0.72, jitter: 0.005 });
    },
    fox2Growl() {
      if (muted || !api._allowSfx('fox2Growl', 350)) return;
      studioBank.playGroup('fox2_growl', { gain: 0.55, jitter: 0.01 });
    },
    fox2Lock() {
      if (muted || !api._allowSfx('fox2Lock', 280)) return;
      studioBank.playGroup('fox2_lock', { gain: 0.65, jitter: 0.01 });
    },
    coinLoot(rare = false) {
      if (rare) {
        if (!this._allowSfx('rareLoot', 100)) return;
        playSubPunch(165, 55, 0.14, 0.22, 0, false);
        [587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((n, i) => {
          playChime(n, 0.24, 0.10, 'triangle', i * 0.048);
          playChime(n * 2, 0.18, 0.038, 'sine', i * 0.048 + 0.01);
        });
      } else {
        if (!this._allowSfx('coin', 70)) return;
        playChime(987.77, 0.11, 0.08, 'sine', 0);
        playChime(1318.5, 0.17, 0.09, 'triangle', 0.045);
      }
    },
    pickup(combo = 0) {
      if (!this._allowSfx('xp', 60)) return;
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
      const note = scale[Math.min(scale.length - 1, combo % scale.length)];
      playChime(note, 0.13, 0.075, 'triangle', 0);
      playChime(note * 1.5, 0.09, 0.03, 'sine', 0.02);
    },
    armed() {
      // Iconic Super-State Armed pop + master-arm brass triad!
      playSubPunch(155, 38, 0.24, 0.36, 0, true);
      playSweepNoise(0.08, 0.24, 5200, 1500, 'bandpass', 1.3, 'sfx', 0, 'white', false, true);
      [587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((n, i) => {
        const d = i * 0.046;
        playTone(n, n * 1.015, 0.26, 'sawtooth', 0.12, 'sfx', 2600, d, false);
        playChime(n * 2, 0.22, 0.045, 'triangle', d + 0.015);
      });
    },
    carrierTrap() {
      if (studioBank.playGroup('wire_trap', { gain: 0.96, jitter: 0.015, reverbSend: 0.16 })) return;
      // Authentic 3-wire carrier deck touchdown: tire chirp + arresting wire steel twang + recovery brass!
      playSweepNoise(0.11, 0.26, 3600, 1200, 'bandpass', 1.6, 'sfx', 0, 'white', false, true);
      playSubPunch(130, 34, 0.24, 0.40, 0.04, true);
      playTone(460, 148, 0.28, 'sawtooth', 0.16, 'sfx', 1900, 0.06, true); // steel arresting wire twang!
      [293.66, 369.99, 440.0, 587.33, 739.99, 880.0].forEach((n, i) => {
        playTone(n, n, 0.28, 'triangle', 0.13, 'sfx', 2400, 0.18 + i * 0.062, false);
      });
    },
    levelUp() {
      playSubPunch(150, 42, 0.22, 0.30, 0, true);
      [440, 554.37, 659.25, 880, 1108.73].forEach((n, i) => {
        const d = i * 0.056;
        playTone(n, n * 1.015, 0.24, 'triangle', 0.13, 'sfx', 2600, d, false);
        playChime(n * 2, 0.20, 0.045, 'sine', d + 0.012);
      });
    },
    superIgnite() {
      playSubPunch(118, 24, 0.46, 0.48, 0, true);
      playSweepNoise(0.54, 0.34, 1400, 220, 'lowpass', 0.85, 'sfx', 0, 'brown', true, true);
      playSweepNoise(0.36, 0.24, 3400, 880, 'bandpass', 1.1, 'sfx', 0.02, 'pink', true, true);
      [369.99, 440, 587.33, 739.99, 880, 1174.66, 1479.98].forEach((n, i) => {
        playTone(n, n * 1.03, 0.28, 'sawtooth', 0.12, 'sfx', 2800, i * 0.038, false);
      });
    },
    playTrack(key = 'menu', restart = false, nextLoopKey = null) {
      if (!bgmEl) return;
      const targetKey = BGM_TRACKS[key] ? key : 'menu';
      try {
        queuedNextTrackKey = (nextLoopKey && BGM_TRACKS[nextLoopKey]) ? nextLoopKey : null;
        bgmEl.loop = !queuedNextTrackKey;
        if (targetKey !== currentTrackKey) {
          currentTrackKey = targetKey;
          bgmEl.src = BGM_TRACKS[targetKey];
          bgmEl.load();
          bgmEl.currentTime = 0;
        } else if (restart) {
          bgmEl.currentTime = 0;
        }
        bgmBaseVolume = targetKey === 'menu' ? 0.36 : 0.42;
        bgmSpeedMult = 1.0;
        applyGainLevels();
        bgmEl.playbackRate = 1.0;
        if (!muted) {
          const p = bgmEl.play();
          if (p && p.catch) p.catch(() => {});
        }
      } catch (_) {}
    },
    setBgmSpeedMultiplier(mult = 1.0) {
      const safe = Number.isFinite(mult) ? Math.max(0.5, Math.min(2.0, mult)) : 1.0;
      bgmSpeedMult = safe;
      if (bgmEl && Math.abs(bgmEl.playbackRate - safe) > 0.008) {
        try { bgmEl.playbackRate = safe; } catch (_) {}
      }
    },
    getBgmSpeedMultiplier() {
      return bgmSpeedMult;
    },
    resetMusic(trackKey = null) {
      this.playTrack(trackKey || currentTrackKey || 'menu', true);
    },
    pauseMusic(paused) {
      if (paused) stopAfterburner(false);
      if (!bgmEl) return;
      try {
        if (paused) bgmEl.pause();
        else if (!muted) {
          const p = bgmEl.play();
          if (p && p.catch) p.catch(() => {});
        }
      } catch (_) {}
    },
    tickMidiScore(dt, isSuper, threatLvl) {
      if (!bgmEl) return;
      if (bgmEl.paused && !(bgmEl.ended && !bgmEl.loop) && !muted && isPlaying()) {
        const p = bgmEl.play();
        if (p && p.catch) p.catch(() => {});
      }
      const baseRate = isSuper ? 1.06 : 1.0;
      const targetRate = Math.max(0.5, Math.min(2.0, baseRate * bgmSpeedMult));
      const targetBaseVol = isSuper ? 0.82 : 0.65;
      if (Math.abs(bgmEl.playbackRate - targetRate) > 0.008) {
        try { bgmEl.playbackRate = targetRate; } catch (_) {}
      }
      if (Math.abs(bgmBaseVolume - targetBaseVol) > 0.01) {
        bgmBaseVolume = targetBaseVol;
        applyGainLevels();
      }
    },
    getUiButtonAudioStatus() {
      return {
        positiveLoaded: Boolean(uiBtnRawBytes.positive),
        negativeLoaded: Boolean(uiBtnRawBytes.negative),
        positiveDecoded: Boolean(uiBtnBuffers.positive),
        negativeDecoded: Boolean(uiBtnBuffers.negative)
      };
    },
    getStudioSfxStatus() {
      return studioBank.getStatus();
    }
  };

  installGlobalUiButtonAudio(api);

  return api;
}
