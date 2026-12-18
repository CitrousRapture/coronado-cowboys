// ============================================================
// PIT BOSS: PROCEDURAL WEBAUDIO NAVAL CIC SFX SYNTHESIZER
// ============================================================
// Lightweight, zero-asset procedural WebAudio sound controller for
// the 1986 USN Carrier CIC War Table. Reuses baseAudio's AudioContext
// when exposed, or lazily initializes its own on user gesture.
// Degrades to a silent no-op in Node / headless runtimes without throwing.

function resolveAudioContextCtor() {
  if (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
    return window.AudioContext || window.webkitAudioContext;
  }
  if (typeof globalThis !== 'undefined' && (globalThis.AudioContext || globalThis.webkitAudioContext)) {
    return globalThis.AudioContext || globalThis.webkitAudioContext;
  }
  return null;
}

function buildNoiseBuffers(ctx) {
  const sr = ctx.sampleRate || 44100;
  const len = Math.max(1024, Math.floor(sr * 1.6));

  const white = ctx.createBuffer(1, len, sr);
  const wData = white.getChannelData(0);
  for (let i = 0; i < len; i++) {
    wData[i] = Math.random() * 2 - 1;
  }

  const pink = ctx.createBuffer(1, len, sr);
  const pData = pink.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < len; i++) {
    const w = wData[i];
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.96900 * b2 + w * 0.1538520;
    b3 = 0.86650 * b3 + w * 0.3104856;
    b4 = 0.55000 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.0168980;
    pData[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11));
    b6 = w * 0.115926;
  }

  const brown = ctx.createBuffer(1, len, sr);
  const brData = brown.getChannelData(0);
  let acc = 0;
  for (let i = 0; i < len; i++) {
    acc = (acc + 0.02 * wData[i]) / 1.02;
    brData[i] = Math.max(-1, Math.min(1, acc * 3.4));
  }

  return { white, pink, brown };
}

export function createPitBossCicAudio(baseAudio = null) {
  let ownCtx = null;
  let cachedCtx = null;
  let masterGain = null;
  let noiseBank = null;
  let localMuted = false;

  function isMuted() {
    if (localMuted) return true;
    if (baseAudio && typeof baseAudio.isMuted === 'function') {
      try {
        return Boolean(baseAudio.isMuted());
      } catch (_) {
        return false;
      }
    }
    return false;
  }

  function readBaseContext() {
    if (!baseAudio) return null;
    try {
      if (typeof baseAudio.getContext === 'function') {
        const ctx = baseAudio.getContext();
        if (ctx) return ctx;
      }
      if (baseAudio.audioContext) return baseAudio.audioContext;
      if (baseAudio.ctx) return baseAudio.ctx;
    } catch (_) {
      return null;
    }
    return null;
  }

  function readBaseOutNode(ctx) {
    if (!baseAudio || !ctx) return null;
    try {
      if (typeof baseAudio.getOutNode === 'function') {
        const node = baseAudio.getOutNode();
        if (node && (!node.context || node.context === ctx)) return node;
      }
    } catch (_) {
      return null;
    }
    return null;
  }

  function ensureGraph() {
    if (isMuted()) return null;

    let ctx = readBaseContext();
    if (!ctx && baseAudio && typeof baseAudio.unlock === 'function') {
      try {
        baseAudio.unlock();
        ctx = readBaseContext();
      } catch (_) {
        ctx = null;
      }
    }

    if (!ctx) {
      if (!ownCtx) {
        const AC = resolveAudioContextCtor();
        if (!AC) return null;
        try {
          ownCtx = new AC();
        } catch (_) {
          return null;
        }
      }
      ctx = ownCtx;
    }

    if (!ctx || typeof ctx.createGain !== 'function') return null;

    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      try {
        const res = ctx.resume();
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch (_) {
        // Ignore browser autoplay rejection before gesture
      }
    }

    if (cachedCtx !== ctx) {
      cachedCtx = ctx;
      noiseBank = null;
      masterGain = ctx.createGain();
      masterGain.gain.value = localMuted ? 0 : 0.85;
      const baseDest = readBaseOutNode(ctx);
      if (baseDest) {
        masterGain.connect(baseDest);
      } else if (typeof ctx.createDynamicsCompressor === 'function') {
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -10;
        comp.knee.value = 14;
        comp.ratio.value = 4;
        comp.attack.value = 0.004;
        comp.release.value = 0.14;
        masterGain.connect(comp);
        comp.connect(ctx.destination);
      } else {
        masterGain.connect(ctx.destination);
      }
    }

    if (!noiseBank && typeof ctx.createBuffer === 'function') {
      try {
        noiseBank = buildNoiseBuffers(ctx);
      } catch (_) {
        noiseBank = null;
      }
    }

    if (masterGain) {
      try {
        masterGain.gain.setTargetAtTime(localMuted ? 0 : 0.85, ctx.currentTime, 0.01);
      } catch (_) {
        masterGain.gain.value = localMuted ? 0 : 0.85;
      }
    }

    return { ctx, out: masterGain, noise: noiseBank };
  }

  function scheduleTone(ctx, out, {
    type = 'sine',
    freqStart = 440,
    freqEnd = null,
    startOffset = 0,
    duration = 0.08,
    attack = 0.003,
    gain = 0.14,
    filterType = null,
    filterFreqStart = null,
    filterFreqEnd = null,
    filterQ = 1.0
  }) {
    const t0 = ctx.currentTime + Math.max(0, startOffset);
    const dur = Math.max(0.012, duration);
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(16, freqStart), t0);
    if (freqEnd !== null && freqEnd > 0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(16, freqEnd), t0 + dur);
    }

    const atk = Math.min(dur * 0.45, Math.max(0.001, attack));
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0005, gain), t0 + atk);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    if (filterType && typeof ctx.createBiquadFilter === 'function') {
      const filt = ctx.createBiquadFilter();
      filt.type = filterType;
      filt.Q.setValueAtTime(filterQ, t0);
      const f0 = Math.max(30, filterFreqStart || 1200);
      filt.frequency.setValueAtTime(f0, t0);
      if (filterFreqEnd && filterFreqEnd > 0) {
        filt.frequency.exponentialRampToValueAtTime(Math.max(30, filterFreqEnd), t0 + dur);
      }
      osc.connect(filt);
      filt.connect(env);
    } else {
      osc.connect(env);
    }

    env.connect(out);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }

  function scheduleNoise(ctx, out, noise, {
    color = 'white',
    startOffset = 0,
    duration = 0.12,
    attack = 0.004,
    gain = 0.18,
    filterType = 'bandpass',
    freqStart = 1800,
    freqEnd = null,
    q = 1.6
  }) {
    if (!noise || !noise[color] || typeof ctx.createBufferSource !== 'function') return;
    const t0 = ctx.currentTime + Math.max(0, startOffset);
    const dur = Math.max(0.012, duration);
    const src = ctx.createBufferSource();
    src.buffer = noise[color];
    src.loop = false;

    const env = ctx.createGain();
    const atk = Math.min(dur * 0.45, Math.max(0.001, attack));
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0005, gain), t0 + atk);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    if (filterType && typeof ctx.createBiquadFilter === 'function') {
      const filt = ctx.createBiquadFilter();
      filt.type = filterType;
      filt.Q.setValueAtTime(q, t0);
      filt.frequency.setValueAtTime(Math.max(30, freqStart), t0);
      if (freqEnd !== null && freqEnd > 0) {
        filt.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t0 + dur);
      }
      src.connect(filt);
      filt.connect(env);
    } else {
      src.connect(env);
    }

    env.connect(out);
    const maxOffset = Math.max(0, src.buffer.duration - dur - 0.05);
    const startSample = maxOffset > 0 ? Math.random() * maxOffset : 0;
    src.start(t0, startSample, dur + 0.03);
    src.stop(t0 + dur + 0.04);
  }

  function safePlay(fn) {
    if (isMuted()) return;
    try {
      const graph = ensureGraph();
      if (!graph) return;
      fn(graph);
    } catch (_) {
      // Never throw in restricted or headless audio environments
    }
  }

  return {
    setMuted(m) {
      localMuted = Boolean(m);
      if (masterGain && cachedCtx) {
        try {
          masterGain.gain.setTargetAtTime(localMuted ? 0 : 0.85, cachedCtx.currentTime, 0.01);
        } catch (_) {
          masterGain.gain.value = localMuted ? 0 : 0.85;
        }
      }
    },

    isMuted,

    unlock() {
      if (baseAudio && typeof baseAudio.unlock === 'function') {
        try { baseAudio.unlock(); } catch (_) {}
      }
      return Boolean(ensureGraph());
    },

    getContext() {
      return readBaseContext() || ownCtx || null;
    },

    /**
     * Crisp machined brass toggle switch click: short bandpass metallic ping
     * paired with a low mechanical housing thump.
     */
    brassSwitch() {
      safePlay(({ ctx, out, noise }) => {
        const jit = 0.96 + Math.random() * 0.08;
        // Low mechanical housing detent thump
        scheduleTone(ctx, out, {
          type: 'triangle',
          freqStart: 190 * jit,
          freqEnd: 62,
          startOffset: 0,
          duration: 0.030,
          attack: 0.002,
          gain: 0.19
        });
        // Crisp machined brass ping (fundamental + bright overtone)
        scheduleTone(ctx, out, {
          type: 'sine',
          freqStart: 2880 * jit,
          freqEnd: 2420 * jit,
          startOffset: 0.002,
          duration: 0.036,
          attack: 0.001,
          gain: 0.11
        });
        scheduleTone(ctx, out, {
          type: 'triangle',
          freqStart: 4380 * jit,
          freqEnd: 3920 * jit,
          startOffset: 0.002,
          duration: 0.024,
          attack: 0.001,
          gain: 0.055
        });
        // Short bandpass metallic contact snap
        scheduleNoise(ctx, out, noise, {
          color: 'white',
          startOffset: 0,
          duration: 0.022,
          attack: 0.001,
          gain: 0.17,
          filterType: 'bandpass',
          freqStart: 3500 * jit,
          freqEnd: 2100 * jit,
          q: 3.4
        });
      });
    },

    /**
     * Authentic 1986 USN UHF radio squelch burst with subtle dual-tone CIC com chime.
     */
    radioSquelch() {
      safePlay(({ ctx, out, noise }) => {
        // Opening UHF carrier crackle burst
        scheduleNoise(ctx, out, noise, {
          color: 'white',
          startOffset: 0,
          duration: 0.068,
          attack: 0.003,
          gain: 0.14,
          filterType: 'bandpass',
          freqStart: 1950,
          freqEnd: 2550,
          q: 2.8
        });
        // Subtle dual-tone CIC intercom chime (C6 -> E6 through speaker lowpass)
        scheduleTone(ctx, out, {
          type: 'sine',
          freqStart: 1046.5,
          freqEnd: 1046.5,
          startOffset: 0.032,
          duration: 0.048,
          attack: 0.004,
          gain: 0.065,
          filterType: 'lowpass',
          filterFreqStart: 2600
        });
        scheduleTone(ctx, out, {
          type: 'sine',
          freqStart: 1318.5,
          freqEnd: 1318.5,
          startOffset: 0.082,
          duration: 0.056,
          attack: 0.004,
          gain: 0.068,
          filterType: 'lowpass',
          filterFreqStart: 2600
        });
        // Closing squelch tail gate drop
        scheduleNoise(ctx, out, noise, {
          color: 'white',
          startOffset: 0.118,
          duration: 0.075,
          attack: 0.002,
          gain: 0.13,
          filterType: 'bandpass',
          freqStart: 2300,
          freqEnd: 920,
          q: 3.1
        });
      });
    },

    /**
     * Tactile 2D6 dice rattle: 5 staggered resonant wood/ivory clicks over 180ms.
     */
    diceRattle() {
      safePlay(({ ctx, out, noise }) => {
        const taps = [
          { t: 0.000, amp: 1.00, pitch: 1.04 },
          { t: 0.036, amp: 0.88, pitch: 0.94 },
          { t: 0.078, amp: 0.95, pitch: 1.12 },
          { t: 0.126, amp: 0.72, pitch: 0.98 },
          { t: 0.174, amp: 0.54, pitch: 1.08 }
        ];
        for (const tap of taps) {
          const j = tap.pitch * (0.96 + Math.random() * 0.08);
          const off = tap.t + Math.random() * 0.005;
          // Mahogany table resonant knock
          scheduleTone(ctx, out, {
            type: 'triangle',
            freqStart: 620 * j,
            freqEnd: 380 * j,
            startOffset: off,
            duration: 0.022,
            attack: 0.001,
            gain: 0.13 * tap.amp
          });
          // Ivory die clack overtone
          scheduleTone(ctx, out, {
            type: 'sine',
            freqStart: 2150 * j,
            freqEnd: 1750 * j,
            startOffset: off,
            duration: 0.018,
            attack: 0.001,
            gain: 0.075 * tap.amp
          });
          // High crisp wood/ivory transient click
          scheduleNoise(ctx, out, noise, {
            color: 'white',
            startOffset: off,
            duration: 0.015,
            attack: 0.001,
            gain: 0.14 * tap.amp,
            filterType: 'bandpass',
            freqStart: 3200 * j,
            freqEnd: 2400 * j,
            q: 4.4
          });
        }
      });
    },

    /**
     * Rocket motor ignition crack + filtered noise Doppler sweep.
     */
    missileWhoosh() {
      safePlay(({ ctx, out, noise }) => {
        // Ignition crack and launch rail thump
        scheduleTone(ctx, out, {
          type: 'sine',
          freqStart: 165,
          freqEnd: 46,
          startOffset: 0,
          duration: 0.075,
          attack: 0.002,
          gain: 0.24
        });
        scheduleNoise(ctx, out, noise, {
          color: 'white',
          startOffset: 0,
          duration: 0.042,
          attack: 0.001,
          gain: 0.22,
          filterType: 'highpass',
          freqStart: 1700,
          freqEnd: 900,
          q: 1.0
        });
        // Solid rocket motor Doppler whoosh
        scheduleNoise(ctx, out, noise, {
          color: 'pink',
          startOffset: 0.018,
          duration: 0.44,
          attack: 0.045,
          gain: 0.26,
          filterType: 'bandpass',
          freqStart: 2500,
          freqEnd: 560,
          q: 1.45
        });
        // Subtle screaming missile tail harmonic
        scheduleTone(ctx, out, {
          type: 'sawtooth',
          freqStart: 540,
          freqEnd: 195,
          startOffset: 0.02,
          duration: 0.39,
          attack: 0.04,
          gain: 0.055,
          filterType: 'lowpass',
          filterFreqStart: 1350,
          filterFreqEnd: 320,
          filterQ: 1.2
        });
      });
    },

    /**
     * Punchy 20mm M61 Vulcan rotary cannon brrrt.
     */
    cannonBurst() {
      safePlay(({ ctx, out, noise }) => {
        const pulses = 6;
        const step = 0.029;
        for (let i = 0; i < pulses; i++) {
          const off = i * step;
          const jit = 0.94 + Math.random() * 0.12;
          // Rotary barrel punch
          scheduleTone(ctx, out, {
            type: 'sawtooth',
            freqStart: 158 * jit,
            freqEnd: 56,
            startOffset: off,
            duration: 0.024,
            attack: 0.001,
            gain: 0.17,
            filterType: 'lowpass',
            filterFreqStart: 720
          });
          // Crisp 20mm muzzle crack
          scheduleNoise(ctx, out, noise, {
            color: 'white',
            startOffset: off,
            duration: 0.022,
            attack: 0.001,
            gain: 0.18,
            filterType: 'bandpass',
            freqStart: 1950 * jit,
            freqEnd: 1150 * jit,
            q: 1.7
          });
        }
        // Continuous rotary gas-drive rasp underneath
        scheduleTone(ctx, out, {
          type: 'sawtooth',
          freqStart: 94,
          freqEnd: 82,
          startOffset: 0,
          duration: pulses * step + 0.035,
          attack: 0.008,
          gain: 0.09,
          filterType: 'bandpass',
          filterFreqStart: 420,
          filterFreqEnd: 290,
          filterQ: 1.8
        });
      });
    },

    /**
     * Crisp explosive impact boom with crackling high-frequency debris tail.
     */
    fireballHit() {
      safePlay(({ ctx, out, noise }) => {
        // Core concussive sub-impact
        scheduleTone(ctx, out, {
          type: 'sine',
          freqStart: 118,
          freqEnd: 26,
          startOffset: 0,
          duration: 0.36,
          attack: 0.003,
          gain: 0.38
        });
        // Expanding fireball roar
        scheduleNoise(ctx, out, noise, {
          color: 'brown',
          startOffset: 0.004,
          duration: 0.48,
          attack: 0.008,
          gain: 0.30,
          filterType: 'lowpass',
          freqStart: 1550,
          freqEnd: 170,
          q: 0.9
        });
        // Crackling metallic shrapnel debris tail
        const crackles = [0.055, 0.125, 0.205, 0.31, 0.40];
        for (let i = 0; i < crackles.length; i++) {
          const c = crackles[i];
          const fade = 1 - i * 0.15;
          scheduleNoise(ctx, out, noise, {
            color: 'white',
            startOffset: c + Math.random() * 0.012,
            duration: 0.038,
            attack: 0.001,
            gain: 0.12 * fade,
            filterType: 'bandpass',
            freqStart: 3200 + i * 380,
            freqEnd: 1800,
            q: 3.4
          });
        }
      });
    },

    /**
     * Deep oceanic water-column impact thump and foaming spray noise wash.
     */
    splashdownBoom() {
      safePlay(({ ctx, out, noise }) => {
        // Heavy oceanic impact thump
        scheduleTone(ctx, out, {
          type: 'sine',
          freqStart: 92,
          freqEnd: 24,
          startOffset: 0,
          duration: 0.44,
          attack: 0.004,
          gain: 0.38
        });
        // Water-column cavitation bloom
        scheduleTone(ctx, out, {
          type: 'sine',
          freqStart: 145,
          freqEnd: 42,
          startOffset: 0.036,
          duration: 0.28,
          attack: 0.015,
          gain: 0.18,
          filterType: 'lowpass',
          filterFreqStart: 280
        });
        // Rising plume and foaming ocean spray wash
        scheduleNoise(ctx, out, noise, {
          color: 'pink',
          startOffset: 0.035,
          duration: 0.76,
          attack: 0.065,
          gain: 0.26,
          filterType: 'bandpass',
          freqStart: 1950,
          freqEnd: 460,
          q: 0.85
        });
        // Fine white-cap spray shimmer tail
        scheduleNoise(ctx, out, noise, {
          color: 'white',
          startOffset: 0.12,
          duration: 0.56,
          attack: 0.08,
          gain: 0.09,
          filterType: 'highpass',
          freqStart: 2400,
          freqEnd: 1200,
          q: 0.7
        });
      });
    },

    /**
     * Heavy steel hull groan followed by a deep underwater bulkhead detonation.
     */
    shipSinking() {
      safePlay(({ ctx, out, noise }) => {
        // Twisting, groaning warship steel hull plates (detuned twin sawtooth)
        scheduleTone(ctx, out, {
          type: 'sawtooth',
          freqStart: 86,
          freqEnd: 51,
          startOffset: 0,
          duration: 1.12,
          attack: 0.09,
          gain: 0.13,
          filterType: 'bandpass',
          filterFreqStart: 460,
          filterFreqEnd: 175,
          filterQ: 4.0
        });
        scheduleTone(ctx, out, {
          type: 'sawtooth',
          freqStart: 89.5,
          freqEnd: 48.5,
          startOffset: 0.02,
          duration: 1.08,
          attack: 0.11,
          gain: 0.11,
          filterType: 'bandpass',
          filterFreqStart: 520,
          filterFreqEnd: 190,
          filterQ: 4.4
        });
        // Deep underwater bulkhead detonation
        scheduleTone(ctx, out, {
          type: 'sine',
          freqStart: 70,
          freqEnd: 18,
          startOffset: 0.18,
          duration: 0.80,
          attack: 0.008,
          gain: 0.42
        });
        scheduleNoise(ctx, out, noise, {
          color: 'brown',
          startOffset: 0.18,
          duration: 0.86,
          attack: 0.015,
          gain: 0.34,
          filterType: 'lowpass',
          freqStart: 240,
          freqEnd: 65,
          q: 1.1
        });
        // Secondary hull collapse rumble and bubbling ocean wash
        scheduleNoise(ctx, out, noise, {
          color: 'pink',
          startOffset: 0.50,
          duration: 0.68,
          attack: 0.08,
          gain: 0.19,
          filterType: 'bandpass',
          freqStart: 580,
          freqEnd: 185,
          q: 1.2
        });
      });
    }
  };
}
