// Studio Procedural WebAudio DSP Engine for Coronado Cowboys Level 3 (Area 51)
// Master soft-clip saturator + DynamicsCompressor + pre-baked white/pink/high-voltage crackle buffers
// Tailored stereo DSP for Twin AA Tachyon Lance, Phase Arc, Scatter-Prism, Singularity Orb,
// Randomized Nano-Chunk Weapon Morph foley, Electric Skin-Crawl, Wall Fizzle, and Stratum Ambient Drone.

function buildAudioBuffers(ctx) {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * 1.5);
  const white = ctx.createBuffer(1, len, sr);
  const pink = ctx.createBuffer(1, len, sr);
  const crackle = ctx.createBuffer(1, len, sr);
  const w = white.getChannelData(0);
  const p = pink.getChannelData(0);
  const c = crackle.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  let spikeDecay = 0;
  let spikeSign = 1;
  for (let i = 0; i < len; i++) {
    const r = Math.random() * 2 - 1;
    w[i] = r;
    b0 = 0.99886 * b0 + r * 0.0555179;
    b1 = 0.99332 * b1 + r * 0.0750759;
    b2 = 0.96900 * b2 + r * 0.1538520;
    b3 = 0.86650 * b3 + r * 0.3104856;
    b4 = 0.55000 * b4 + r * 0.5329522;
    b5 = -0.7616 * b5 - r * 0.0168980;
    p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + r * 0.5362) * 0.11;
    b6 = r * 0.115926;
    if (Math.random() < 0.0085) {
      spikeDecay = 0.55 + Math.random() * 0.45;
      spikeSign = Math.random() < 0.5 ? -1 : 1;
    }
    spikeDecay *= 0.86;
    c[i] = spikeSign * spikeDecay + r * 0.045;
  }
  return { white, pink, crackle };
}

function makeSatCurve(amount = 2.0) {
  const n = 256;
  const curve = new Float32Array(n);
  const norm = Math.tanh(amount);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = Math.tanh(x * amount) / norm;
  }
  return curve;
}

export function createArea51AudioDsp() {
  let audioCtx = null;
  let masterBus = null;
  let masterGain = null;
  let buffers = null;
  let droneOsc1 = null;
  let droneOsc2 = null;
  let droneGain = null;

  function ensureAudio() {
    if (audioCtx) {
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return true;
    }
    try {
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return false;
      audioCtx = new AC();
      masterBus = audioCtx.createGain();
      masterBus.gain.value = 0.85;

      const shaper = audioCtx.createWaveShaper();
      shaper.curve = makeSatCurve(2.0);
      shaper.oversample = '2x';

      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 14;
      comp.ratio.value = 5;
      comp.attack.value = 0.003;
      comp.release.value = 0.12;

      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.46;

      masterBus.connect(shaper).connect(comp).connect(masterGain).connect(audioCtx.destination);
      buffers = buildAudioBuffers(audioCtx);

      // S-4 Anti-Gravity Harmonic Ambient Drone
      droneGain = audioCtx.createGain();
      droneGain.gain.value = 0.13;
      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 210;
      droneOsc1 = audioCtx.createOscillator();
      droneOsc1.type = 'sine';
      droneOsc1.frequency.value = 38;
      droneOsc2 = audioCtx.createOscillator();
      droneOsc2.type = 'triangle';
      droneOsc2.frequency.value = 57;
      droneOsc1.connect(lp);
      droneOsc2.connect(lp);
      lp.connect(droneGain).connect(masterBus);
      droneOsc1.start();
      droneOsc2.start();
      return true;
    } catch {
      return false;
    }
  }

  function mkPan(pan = 0) {
    if (!audioCtx || !masterBus) return null;
    if (typeof audioCtx.createStereoPanner === 'function' && Math.abs(pan) > 0.01) {
      const sp = audioCtx.createStereoPanner();
      sp.pan.value = Math.max(-0.9, Math.min(0.9, pan));
      sp.connect(masterBus);
      return sp;
    }
    return masterBus;
  }

  function playNoise(bufKey, {
    when = 0, dur = 0.12, vol = 0.2, filterType = 'bandpass',
    f0 = 1800, f1 = 900, q = 1.6, pan = 0, attack = 0.003
  } = {}) {
    if (!audioCtx || !masterBus || !buffers || !buffers[bufKey]) return;
    try {
      const buf = buffers[bufKey];
      const t0 = audioCtx.currentTime + when;
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const offset = Math.random() * Math.max(0.05, buf.duration - 0.1);
      const flt = audioCtx.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.setValueAtTime(Math.max(40, f0), t0);
      flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
      flt.Q.value = q;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + attack);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      src.connect(flt).connect(g).connect(mkPan(pan));
      src.start(t0, offset);
      src.stop(t0 + dur + 0.02);
    } catch { /* noop */ }
  }

  function playOsc(type, {
    when = 0, f0 = 440, f1 = 220, dur = 0.1, vol = 0.2,
    pan = 0, attack = 0.002, fmFreq = 0, fmDepth = 0
  } = {}) {
    if (!audioCtx || !masterBus) return;
    try {
      const t0 = audioCtx.currentTime + when;
      const o = audioCtx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(Math.max(20, f0), t0);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
      if (fmFreq > 0 && fmDepth > 0) {
        const mod = audioCtx.createOscillator();
        const modG = audioCtx.createGain();
        mod.type = 'sine';
        mod.frequency.setValueAtTime(fmFreq, t0);
        modG.gain.setValueAtTime(fmDepth, t0);
        modG.gain.exponentialRampToValueAtTime(Math.max(1, fmDepth * 0.08), t0 + dur);
        mod.connect(modG).connect(o.frequency);
        mod.start(t0);
        mod.stop(t0 + dur + 0.02);
      }
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + attack);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur + 0.01);
      o.connect(g).connect(mkPan(pan));
      o.start(t0);
      o.stop(t0 + dur + 0.025);
    } catch { /* noop */ }
  }

  function updateAmbient({ baseHz = 40, harmRatio = 1.5, level = 0.13 } = {}) {
    if (!audioCtx || !droneOsc1 || !droneOsc2 || !droneGain) return;
    const now = audioCtx.currentTime;
    droneOsc1.frequency.setTargetAtTime(Math.max(24, baseHz), now, 0.12);
    droneOsc2.frequency.setTargetAtTime(Math.max(32, baseHz * harmRatio), now, 0.12);
    droneGain.gain.setTargetAtTime(Math.max(0.01, level), now, 0.15);
  }

  function pulseRealityShift(intensity = 1.0) {
    if (!audioCtx || !droneOsc1 || !droneOsc2) return;
    try {
      const now = audioCtx.currentTime;
      const amt = Math.max(0.25, Math.min(1.5, Number(intensity) || 1.0));
      const cents = (16 + Math.random() * 9) * amt;
      const sign = Math.random() < 0.5 ? -1 : 1;
      if (droneOsc1.detune && typeof droneOsc1.detune.setValueAtTime === 'function') {
        droneOsc1.detune.cancelScheduledValues(now);
        droneOsc1.detune.setValueAtTime(sign * cents, now);
        droneOsc1.detune.setTargetAtTime(0, now + 0.04, 0.14);
      }
      if (droneOsc2.detune && typeof droneOsc2.detune.setValueAtTime === 'function') {
        droneOsc2.detune.cancelScheduledValues(now);
        droneOsc2.detune.setValueAtTime(-sign * cents * 1.15, now);
        droneOsc2.detune.setTargetAtTime(0, now + 0.04, 0.16);
      }
      playOsc('sine', { f0: 210 * (1 + sign * 0.04), f1: 112, dur: 0.28, vol: 0.09 * amt, pan: sign * 0.28 });
    } catch { /* noop */ }
  }

  return {
    ensureAudio,
    updateAmbient,
    pulseRealityShift,
    playTone(type, f0, f1, dur, vol = 0.22) {
      playOsc(type, { f0, f1, dur, vol });
    },
    playLanceFire(side = -1) {
      if (!audioCtx) return;
      const pan = side * 0.30;
      const base = (side < 0 ? 790 : 865) + Math.random() * 55;
      playOsc('triangle', { f0: 190, f1: 42, dur: 0.085, vol: 0.28, pan, attack: 0.0015 });
      playNoise('white', { dur: 0.022, vol: 0.24, filterType: 'bandpass', f0: 1950, f1: 720, q: 1.8, pan, attack: 0.001 });
      playOsc('sawtooth', { f0: base, f1: 185, dur: 0.115, vol: 0.17, pan, fmFreq: base * 2.27, fmDepth: 620 });
      playNoise('crackle', { dur: 0.075, vol: 0.22, filterType: 'highpass', f0: 3200, f1: 1900, q: 1.1, pan });
    },
    playElectricCrawlHit() {
      if (!audioCtx) return;
      const pan = (Math.random() - 0.5) * 0.25;
      playOsc('triangle', { f0: 155, f1: 44, dur: 0.075, vol: 0.24, pan });
      playNoise('crackle', { dur: 0.26, vol: 0.34, filterType: 'bandpass', f0: 4400 + Math.random() * 700, f1: 1350, q: 2.2, pan });
      playOsc('sawtooth', { f0: 1320 + Math.random() * 320, f1: 260, dur: 0.13, vol: 0.11, pan, fmFreq: 95, fmDepth: 420 });
    },
    playWallFizzle() {
      if (!audioCtx) return;
      const pan = (Math.random() - 0.5) * 0.45;
      playOsc('sine', { f0: 2150 + Math.random() * 380, f1: 1180, dur: 0.032, vol: 0.055, pan });
      playNoise('crackle', { dur: 0.24, vol: 0.13, filterType: 'bandpass', f0: 3900, f1: 1700, q: 2.6, pan, attack: 0.004 });
    },
    playPhaseArc() {
      if (!audioCtx) return;
      const pan = (Math.random() - 0.5) * 0.32;
      playOsc('sawtooth', { f0: 120, f1: 116, dur: 0.12, vol: 0.16, pan, fmFreq: 240, fmDepth: 110 });
      playOsc('sawtooth', { f0: 760 + Math.random() * 220, f1: 310, dur: 0.095, vol: 0.12, pan, fmFreq: 180, fmDepth: 360 });
      playNoise('crackle', { dur: 0.13, vol: 0.30, filterType: 'bandpass', f0: 3600, f1: 1800, q: 1.8, pan });
    },
    playPrismFire() {
      if (!audioCtx) return;
      playOsc('triangle', { f0: 150, f1: 38, dur: 0.14, vol: 0.32 });
      playNoise('pink', { dur: 0.17, vol: 0.30, filterType: 'lowpass', f0: 1300, f1: 210, q: 1.4 });
      playOsc('triangle', { f0: 660, f1: 420, dur: 0.16, vol: 0.14, pan: -0.24 });
      playOsc('triangle', { f0: 990, f1: 630, dur: 0.15, vol: 0.12, pan: 0.24 });
      playOsc('sine', { f0: 1485, f1: 980, dur: 0.12, vol: 0.09, pan: 0 });
    },
    playPrismBounce() {
      if (!audioCtx) return;
      const pan = (Math.random() - 0.5) * 0.65;
      const f = 1380 + Math.random() * 440;
      playOsc('sine', { f0: f, f1: f * 0.66, dur: 0.068, vol: 0.11, pan, fmFreq: f * 1.41, fmDepth: 160 });
    },
    playOrbFire() {
      if (!audioCtx) return;
      playOsc('sawtooth', { f0: 78, f1: 30, dur: 0.42, vol: 0.24, pan: -0.18 });
      playOsc('sawtooth', { f0: 81.5, f1: 31.5, dur: 0.42, vol: 0.24, pan: 0.18 });
      playOsc('sine', { f0: 420, f1: 145, dur: 0.34, vol: 0.15, fmFreq: 62, fmDepth: 180 });
      playNoise('pink', { dur: 0.36, vol: 0.22, filterType: 'bandpass', f0: 640, f1: 95, q: 4.2 });
    },
    playOrbImpact() {
      if (!audioCtx) return;
      playOsc('sine', { f0: 112, f1: 24, dur: 0.62, vol: 0.42 });
      playOsc('sawtooth', { f0: 88, f1: 26, dur: 0.48, vol: 0.22, fmFreq: 44, fmDepth: 90 });
      playNoise('pink', { dur: 0.55, vol: 0.36, filterType: 'lowpass', f0: 950, f1: 85, q: 1.5 });
      playNoise('crackle', { dur: 0.28, vol: 0.22, filterType: 'highpass', f0: 2200, f1: 900, q: 1.0 });
    },
    playMorphStart(dur = 0.28) {
      if (!audioCtx) return;
      playOsc('sine', { f0: 1680, f1: 520, dur: 0.055, vol: 0.15, fmFreq: 420, fmDepth: 140 });
      playNoise('white', { dur: 0.025, vol: 0.18, filterType: 'bandpass', f0: 2600, f1: 1200, q: 2.5 });
      const count = dur > 0.5 ? 10 : 6;
      const span = Math.min(0.85, dur * 0.70);
      for (let i = 0; i < count; i++) {
        const when = 0.02 + (i / count) * span * (0.78 + Math.random() * 0.35);
        const f = 1150 + Math.random() * 2350;
        const pan = (Math.random() - 0.5) * 0.9;
        playOsc('triangle', {
          when, f0: f, f1: f * (0.75 + Math.random() * 0.45),
          dur: 0.036, vol: 0.075, pan, fmFreq: f * 1.62, fmDepth: 280
        });
      }
      playNoise('crackle', { when: 0.03, dur: span, vol: 0.14, filterType: 'bandpass', f0: 2800, f1: 4200, q: 2.2 });
    },
    playMorphLock() {
      if (!audioCtx) return;
      playOsc('triangle', { f0: 175, f1: 42, dur: 0.085, vol: 0.30, attack: 0.001 });
      playNoise('white', { dur: 0.032, vol: 0.28, filterType: 'bandpass', f0: 1850, f1: 680, q: 2.4, attack: 0.001 });
      playOsc('sine', { when: 0.012, f0: 1180, f1: 1220, dur: 0.085, vol: 0.10, pan: -0.18 });
      playOsc('sine', { when: 0.024, f0: 1770, f1: 1810, dur: 0.095, vol: 0.085, pan: 0.18 });
    },
    playHit(heavy = false) {
      if (!audioCtx) return;
      if (heavy) {
        this.playOrbImpact();
        return;
      }
      playOsc('triangle', { f0: 230, f1: 68, dur: 0.085, vol: 0.22 });
      playNoise('white', { dur: 0.045, vol: 0.18, filterType: 'bandpass', f0: 1600, f1: 620, q: 1.6 });
    },
    playKill(isBio = false) {
      if (!audioCtx) return;
      playOsc('sine', { f0: 120, f1: 22, dur: 0.75, vol: 0.42 });
      playOsc('sawtooth', { f0: isBio ? 165 : 98, f1: 24, dur: 0.65, vol: 0.24, fmFreq: isBio ? 34 : 58, fmDepth: 120 });
      playNoise('pink', { dur: 0.72, vol: 0.38, filterType: 'lowpass', f0: isBio ? 1400 : 1100, f1: 90, q: 1.2 });
      playNoise('crackle', { dur: 0.42, vol: 0.24, filterType: 'bandpass', f0: 2600, f1: 800, q: 1.4 });
    },
    playBossPhase(phase = 2) {
      if (!audioCtx) return;
      const base = phase >= 3 ? 68 : 88;
      playOsc('sawtooth', { f0: base, f1: 24, dur: 0.85, vol: 0.30, pan: -0.22, fmFreq: 22, fmDepth: 48 });
      playOsc('sawtooth', { f0: base * 1.03, f1: 25, dur: 0.85, vol: 0.30, pan: 0.22 });
      playNoise('pink', { dur: 0.78, vol: 0.34, filterType: 'lowpass', f0: 760, f1: 80, q: 1.8 });
    },
    playEnemyFire(isBio = false) {
      if (!audioCtx) return;
      if (isBio) {
        playOsc('sawtooth', { f0: 240, f1: 68, dur: 0.26, vol: 0.20, fmFreq: 42, fmDepth: 190 });
        playNoise('pink', { dur: 0.24, vol: 0.22, filterType: 'bandpass', f0: 980, f1: 240, q: 3.4 });
      } else {
        playOsc('sawtooth', { f0: 420, f1: 88, dur: 0.24, vol: 0.20, fmFreq: 160, fmDepth: 220 });
        playNoise('white', { dur: 0.14, vol: 0.16, filterType: 'bandpass', f0: 1800, f1: 420, q: 1.5 });
      }
    },
    playWarpPortal() {
      if (!audioCtx) return;
      playOsc('sine', { f0: 160, f1: 520, dur: 0.55, vol: 0.24, pan: -0.2 });
      playOsc('triangle', { f0: 240, f1: 780, dur: 0.50, vol: 0.18, pan: 0.2 });
      playNoise('pink', { dur: 0.48, vol: 0.22, filterType: 'bandpass', f0: 420, f1: 1800, q: 2.2 });
    },
    playPickup() {
      if (!audioCtx) return;
      playOsc('sine', { f0: 440, f1: 880, dur: 0.22, vol: 0.20, pan: -0.15 });
      playOsc('triangle', { when: 0.05, f0: 660, f1: 1320, dur: 0.24, vol: 0.16, pan: 0.15 });
    },
    playHullThud(intensity = 1.0) {
      if (!audioCtx) return;
      const v = Math.min(1.0, Math.max(0.25, intensity));
      playOsc('triangle', { f0: 125, f1: 36, dur: 0.12, vol: 0.28 * v });
      playNoise('pink', { dur: 0.09, vol: 0.24 * v, filterType: 'lowpass', f0: 540, f1: 120, q: 1.2 });
    },
    playFlare() {
      if (!audioCtx) return;
      playOsc('sine', { f0: 580, f1: 240, dur: 0.18, vol: 0.15 });
      playNoise('white', { dur: 0.16, vol: 0.16, filterType: 'bandpass', f0: 2400, f1: 950, q: 2.0 });
    },
    playHeartbeat(isDub = false, strength = 1.0) {
      if (!audioCtx) return;
      playOsc('sine', { f0: isDub ? 64 : 78, f1: isDub ? 24 : 28, dur: isDub ? 0.18 : 0.22, vol: (isDub ? 0.14 : 0.20) * strength });
    },
    playCartClick() {
      if (!audioCtx) return;
      playOsc('square', { f0: 145, f1: 72, dur: 0.05, vol: 0.12 });
      playNoise('white', { dur: 0.025, vol: 0.14, filterType: 'bandpass', f0: 1600, f1: 800, q: 2.0 });
    },
    playCascade(closing = false) {
      if (!audioCtx) return;
      if (closing) {
        playOsc('sine', { f0: 440, f1: 42, dur: 0.95, vol: 0.30 });
        playNoise('pink', { dur: 0.85, vol: 0.28, filterType: 'lowpass', f0: 1600, f1: 120, q: 1.5 });
      } else {
        playOsc('sawtooth', { f0: 92, f1: 420, dur: 1.4, vol: 0.32, fmFreq: 46, fmDepth: 110 });
        playNoise('crackle', { dur: 1.3, vol: 0.30, filterType: 'bandpass', f0: 1400, f1: 4200, q: 1.8 });
      }
    },
    playFootstep() {
      if (!audioCtx) return;
      playOsc('triangle', { f0: 105, f1: 34, dur: 0.08, vol: 0.12 });
      playNoise('pink', { dur: 0.04, vol: 0.09, filterType: 'lowpass', f0: 450, f1: 180, q: 1.0 });
    },
    close() {
      try { audioCtx?.close(); } catch { /* noop */ }
      audioCtx = null;
      masterBus = null;
      masterGain = null;
      buffers = null;
      droneOsc1 = null;
      droneOsc2 = null;
      droneGain = null;
    }
  };
}
