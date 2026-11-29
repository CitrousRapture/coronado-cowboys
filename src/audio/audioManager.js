// Coronado Cowboys — Audio Manager (BGM Soundtrack + WebAudio Arcade SFX + Volume Persistence)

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
  boss_naval4: 'assets/bgm_boss_naval4.mp3'
});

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
    const n = 256;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = Math.tanh(x * (1 + amount * 0.12));
    }
    return curve;
  }

  function bakeNoiseBuffers() {
    if (!actx || _bufWhite) return;
    const sr = actx.sampleRate || 44100;
    const len = Math.floor(sr * 1.6);
    _bufWhite = actx.createBuffer(1, len, sr);
    _bufPink = actx.createBuffer(1, len, sr);
    _bufBrown = actx.createBuffer(1, len, sr);
    const dw = _bufWhite.getChannelData(0);
    const dp = _bufPink.getChannelData(0);
    const db = _bufBrown.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, lastB = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      dw[i] = w;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      dp[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.18) * 2.1));
      lastB = (lastB + 0.045 * w) / 1.045;
      db[i] = Math.max(-1, Math.min(1, lastB * 3.4));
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
    return true;
  }

  function unlock() {
    ensureContext();
  }

  function setMuted(m) {
    muted = Boolean(m);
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

  const api = {
    unlock,
    setMuted,
    isMuted,
    setMasterVolume,
    setMusicVolume,
    setSfxVolume,
    getVolumes,
    click() { playTone(880, 1240, 0.045, 'triangle', 0.075); },
    sampleBossBeat(dt = 0.016) {
      if (!this._bands) this._bands = new Float32Array(16);
      const bands = this._bands;
      const now = performance.now();
      let energy = 0;
      let hit = false;
      let gotRealSignal = false;
      if (bgmAnalyser && bgmFreqData && !muted && bgmEl && !bgmEl.paused) {
        try {
          bgmAnalyser.getByteFrequencyData(bgmFreqData);
          let lowSum = 0;
          for (let i = 0; i < 14; i++) lowSum += bgmFreqData[i];
          energy = lowSum / (14 * 255);
          if (energy > 0.025) {
            gotRealSignal = true;
            for (let b = 0; b < 16; b++) {
              const start = b * 4;
              let s = 0;
              for (let j = 0; j < 4; j++) s += (bgmFreqData[start + j] || 0);
              const target = Math.min(1, (s / (4 * 255)) * 1.28);
              bands[b] = Math.max(target, bands[b] - dt * 3.2);
            }
            if ((energy > beatAvg * 1.07 && energy > 0.24 && (now - lastBeatDropMs) > 220) || (now - lastBeatDropMs) > 480) {
              beatPulseVal = 1.0;
              lastBeatDropMs = now;
              hit = true;
            }
            beatAvg = beatAvg * 0.90 + energy * 0.10;
          }
        } catch (_) {}
      }
      if (!gotRealSignal) {
        // Crisp 136 BPM fallback clock if muted or analyser is silent
        const tSec = now * 0.001;
        const cyc = (tSec * (136 / 60)) % 1;
        energy = Math.pow(Math.max(0, 1 - cyc * 2.0), 1.8) * 0.85;
        if (cyc < 0.08 && (now - lastBeatDropMs) > 360) {
          beatPulseVal = 1.0; lastBeatDropMs = now; hit = true;
        }
        for (let b = 0; b < 16; b++) {
          const wave = 0.25 + 0.75 * Math.abs(Math.sin(tSec * (4.2 + b * 0.55) + b * 0.7));
          const target = Math.min(1, (b < 4 ? energy * 1.15 : energy * 0.72 * wave + 0.12));
          bands[b] = Math.max(target, bands[b] - dt * 3.0);
        }
      }
      beatPulseVal = Math.max(energy * 0.92, beatPulseVal - dt * 2.9);
      return { energy, pulse: Math.min(1, beatPulseVal), hit, bands };
    },
    catapult() {
      playSubPunch(125, 30, 0.42, 0.42, 0, true);
      playSweepNoise(0.68, 0.34, 920, 260, 'lowpass', 0.85, 'sfx', 0, 'brown', true, true);
      playSweepNoise(0.52, 0.24, 3400, 950, 'bandpass', 1.1, 'sfx', 0.03, 'pink', false, true);
      playTone(130, 560, 0.52, 'sawtooth', 0.14, 'sfx', 1400, 0.04, true);
    },
    afterburnerPulse() {
      playSweepNoise(0.20, 0.20, 460, 190, 'lowpass', 0.8, 'sfx', 0, 'brown', true, false);
      playSubPunch(74, 48, 0.16, 0.16, 0, false);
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
      playChime(1520, 0.055, 0.09, 'sine', 0);
      playChime(2040, 0.065, 0.09, 'sine', 0.045);
      playSubPunch(145, 42, 0.16, 0.28, 0.035, true);
      playSweepNoise(0.04, 0.26, 5200, 1800, 'highpass', 0.9, 'sfx', 0.035, 'white', true, false);
      playSweepNoise(0.38, 0.28, 3200, 520, 'bandpass', 0.85, 'sfx', 0.04, 'pink', true, true);
      playSweepNoise(0.34, 0.22, 720, 180, 'lowpass', 0.8, 'sfx', 0.04, 'brown', true, true);
    },
    foxTwo() {
      if (!this._allowSfx('foxTwo', 105)) return;
      playChime(880, 0.09, 0.065, 'sawtooth', 0);
      playChime(922, 0.09, 0.065, 'sawtooth', 0);
      playSubPunch(135, 38, 0.18, 0.28, 0.03, true);
      playSweepNoise(0.035, 0.24, 4800, 1500, 'highpass', 0.85, 'sfx', 0.03, 'white', true, false);
      playSweepNoise(0.42, 0.28, 2600, 360, 'lowpass', 0.85, 'sfx', 0.035, 'pink', true, true);
      playSweepNoise(0.36, 0.22, 680, 160, 'lowpass', 0.8, 'sfx', 0.035, 'brown', true, true);
    },
    phoenix() {
      if (!this._allowSfx('phoenix', 135)) return;
      playSubPunch(118, 26, 0.36, 0.44, 0, true);
      playSweepNoise(0.055, 0.30, 4400, 1200, 'bandpass', 0.9, 'sfx', 0, 'white', true, true);
      playSweepNoise(0.54, 0.34, 1600, 180, 'lowpass', 0.8, 'sfx', 0.015, 'brown', true, true);
      playSweepNoise(0.38, 0.22, 2900, 750, 'bandpass', 1.0, 'sfx', 0.03, 'pink', true, true);
    },
    chaff() {
      [0, 50, 100].forEach((ms) => {
        const d = ms * 0.001;
        playSweepNoise(0.075, 0.22, 4200, 1100, 'bandpass', 1.3, 'sfx', d, 'white', true, false);
        playSubPunch(180, 70, 0.055, 0.14, d, false);
      });
    },
    planeSwap(toHigh) {
      playSweepNoise(0.24, 0.22, toHigh ? 1850 : 620, toHigh ? 520 : 190, 'bandpass', 0.9, 'sfx', 0, 'pink', false, true);
      playTone(toHigh ? 220 : 540, toHigh ? 680 : 190, 0.22, 'triangle', 0.11, 'sfx', 1400, 0, false);
    },
    dodgeBonus() { playTone(659.25, 987.77, 0.13, 'triangle', 0.09); },
    goingBallistic() {
      playSubPunch(115, 32, 0.32, 0.38, 0, true);
      playSweepNoise(0.36, 0.30, 1600, 320, 'lowpass', 0.9, 'sfx', 0, 'pink', true, true);
      playTone(150, 720, 0.26, 'sawtooth', 0.15, 'sfx', 1800, 0, true);
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => playChime(n, 0.18, 0.13, 'triangle', i * 0.042));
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
      } else {
        if (!this._allowSfx('hitGun', 58)) return;
        const jit = 0.92 + Math.random() * 0.18;
        playChime(1240 * jit, 0.075, 0.075, 'triangle', 0);
        playChime(1890 * jit, 0.060, 0.055, 'sine', 0);
        playSweepNoise(0.042, 0.14, 3800 * jit, 1100, 'bandpass', 1.4, 'sfx', 0, 'white', true, false);
      }
    },
    playerHit() {
      playSubPunch(105, 26, 0.34, 0.44, 0, true);
      playSweepNoise(0.06, 0.30, 3400, 800, 'bandpass', 1.2, 'sfx', 0, 'white', true, true);
      playSweepNoise(0.32, 0.30, 680, 140, 'lowpass', 0.9, 'sfx', 0.01, 'brown', true, true);
    },
    explode(big = false) {
      playSubPunch(big ? 98 : 135, big ? 20 : 28, big ? 0.62 : 0.30, big ? 0.54 : 0.38, 0, true);
      playSweepNoise(big ? 0.075 : 0.042, big ? 0.38 : 0.26, 5200, 1100, 'highpass', 0.85, 'sfx', 0, 'white', true, true);
      playSweepNoise(big ? 0.72 : 0.32, big ? 0.42 : 0.28, big ? 950 : 1250, big ? 95 : 150, 'lowpass', 0.8, 'sfx', 0.012, 'brown', true, true);
      playSweepNoise(big ? 0.48 : 0.20, big ? 0.26 : 0.16, 2200, 420, 'bandpass', 0.95, 'sfx', 0.035, 'pink', true, true);
      if (big) {
        playSubPunch(84, 22, 0.46, 0.38, 0.16, true);
        playSweepNoise(0.45, 0.30, 1600, 140, 'lowpass', 0.85, 'sfx', 0.18, 'brown', true, true);
      }
    },
    coinLoot(rare = false) {
      if (rare) {
        if (!this._allowSfx('rareLoot', 110)) return;
        [659.25, 830.61, 987.77, 1318.5].forEach((n, i) => playChime(n, 0.18, 0.09, 'triangle', i * 0.055));
      } else {
        if (!this._allowSfx('coin', 75)) return;
        playChime(987.77, 0.11, 0.075, 'sine', 0);
        playChime(1318.5, 0.15, 0.08, 'triangle', 0.05);
      }
    },
    pickup(combo = 0) {
      if (!this._allowSfx('xp', 65)) return;
      const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const note = scale[Math.min(scale.length - 1, combo % scale.length)];
      playChime(note, 0.12, 0.065, 'sine', 0);
    },
    armed() { [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => setTimeout(() => playTone(n, n * 1.02, 0.15, 'sawtooth', 0.13), i * 58)); },
    carrierTrap() {
      playNoise(0.32, 0.18, 2100);
      [261.63, 329.63, 392.0, 523.25, 659.25, 783.99].forEach((n, i) => setTimeout(() => playTone(n, n, 0.24, 'triangle', 0.15), 180 + i * 70));
    },
    levelUp() { [440, 554.37, 659.25, 880].forEach((n, i) => setTimeout(() => playTone(n, n * 1.02, 0.16, 'triangle', 0.14), i * 70)); },
    superIgnite() {
      playNoise(0.45, 0.22, 650);
      [329.63, 440, 554.37, 659.25, 880, 1318.5].forEach((n, i) => setTimeout(() => playTone(n, n * 1.05, 0.2, 'sawtooth', 0.14), i * 45));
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
        applyGainLevels();
        bgmEl.playbackRate = 1.0;
        if (!muted) {
          const p = bgmEl.play();
          if (p && p.catch) p.catch(() => {});
        }
      } catch (_) {}
    },
    resetMusic(trackKey = null) {
      this.playTrack(trackKey || currentTrackKey || 'menu', true);
    },
    pauseMusic(paused) {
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
      if (bgmEl.paused && !muted && isPlaying()) {
        const p = bgmEl.play();
        if (p && p.catch) p.catch(() => {});
      }
      const targetRate = isSuper ? 1.06 : 1.0;
      const targetBaseVol = isSuper ? 0.82 : 0.65;
      if (Math.abs(bgmEl.playbackRate - targetRate) > 0.01) bgmEl.playbackRate = targetRate;
      if (Math.abs(bgmBaseVolume - targetBaseVol) > 0.01) {
        bgmBaseVolume = targetBaseVol;
        applyGainLevels();
      }
    }
  };

  return api;
}
