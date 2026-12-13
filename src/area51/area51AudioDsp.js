// Studio 3D Spatial Cinema WebAudio DSP Engine for Coronado Cowboys Level 3 (Area 51)
// Physical-modeling foley buffers (120Hz arc-welder plasma, forged-steel modal clangs, stereo granite rockfall,
// deep brown sub-air), 5-stratum stereo-decorrelated Convolution Reverb + Tunnel Ping-Pong Slapback,
// 3D HRTF spatialization, living stratum ambience, Element-115 propulsion & VTOL downwash,
// and Descent-to-Diablo adaptive score.

import {
  STRATUM_ACOUSTIC_PROFILES,
  buildCinemaFoleyBuffers,
  createAcousticSpaceRack,
  createSpatialVoiceRouter,
  createStratumAmbienceEngine,
  createSaucerPropulsionEngine
} from './area51AudioAcoustics.js';
import { createArea51MusicScore } from './area51MusicScore.js';

function makeSatCurve(amount = 2.2, asym = 0.08) {
  const n = 256;
  const curve = new Float32Array(n);
  const norm = Math.tanh(amount);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = Math.tanh((x + asym * x * x) * amount) / norm;
  }
  return curve;
}

function clamp01(v, fallback = 0.85) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}

export function createArea51AudioDsp(initialMix = {}) {
  let audioCtx = null;
  let masterMixBus = null;
  let masterGain = null;
  let sfxBus = null;
  let ambienceBus = null;
  let musicBus = null;
  let buffers = null;
  let weaponDriveCurve = null;

  let acousticRack = null;
  let spatialRouter = null;
  let ambienceEngine = null;
  let propulsionEngine = null;
  let musicScore = null;

  let currentStratum = 1;
  let currentPhase = 'mine';
  let lastRockfallAt = -10;

  const mix = {
    master: clamp01(initialMix.master, 0.85),
    sfx: clamp01(initialMix.sfx, 0.90),
    ambience: clamp01(initialMix.ambience, 0.78),
    music: clamp01(initialMix.music, 0.65),
    hrtf: initialMix.hrtf === undefined ? true : Boolean(initialMix.hrtf),
    reverbWet: Number.isFinite(Number(initialMix.reverbWet))
      ? Math.max(0, Math.min(1.5, Number(initialMix.reverbWet)))
      : 1.0
  };

  function applyMixToNodes() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    try {
      if (masterGain) masterGain.gain.setTargetAtTime(0.60 * mix.master, now, 0.04);
      if (sfxBus) sfxBus.gain.setTargetAtTime(0.98 * mix.sfx, now, 0.04);
      if (ambienceBus) ambienceBus.gain.setTargetAtTime(0.96 * mix.ambience, now, 0.05);
      if (musicBus) musicBus.gain.setTargetAtTime(0.50 * mix.music, now, 0.06);
      if (musicScore) musicScore.setVolume(mix.music);
      if (spatialRouter) spatialRouter.setHrtfEnabled(mix.hrtf);
      if (acousticRack) acousticRack.setReverbWet(mix.reverbWet);
    } catch { /* noop */ }
  }

  function ensureAudio() {
    if (audioCtx) {
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return true;
    }
    try {
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return false;
      audioCtx = new AC();
      weaponDriveCurve = makeSatCurve(3.4, 0.14);

      // Dedicated Studio Sub-Buses
      sfxBus = audioCtx.createGain();
      ambienceBus = audioCtx.createGain();
      musicBus = audioCtx.createGain();
      masterMixBus = audioCtx.createGain();
      masterMixBus.gain.value = 0.94;

      sfxBus.connect(masterMixBus);
      ambienceBus.connect(masterMixBus);
      musicBus.connect(masterMixBus);

      // Studio Master Chain: Sub-Weight Low-Shelf -> Presence Bite -> Oversampled Tube/Tape Saturator -> Limiter
      let chainHead = masterMixBus;
      if (typeof audioCtx.createBiquadFilter === 'function') {
        const lowShelf = audioCtx.createBiquadFilter();
        lowShelf.type = 'lowshelf';
        lowShelf.frequency.value = 82;
        lowShelf.gain.value = 2.4;

        const presence = audioCtx.createBiquadFilter();
        presence.type = 'peaking';
        presence.frequency.value = 3200;
        presence.Q.value = 0.8;
        presence.gain.value = 1.2;

        chainHead.connect(lowShelf);
        lowShelf.connect(presence);
        chainHead = presence;
      }

      const shaper = audioCtx.createWaveShaper();
      shaper.curve = makeSatCurve(2.0, 0.06);
      shaper.oversample = '2x';

      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -10.5;
      comp.knee.value = 12;
      comp.ratio.value = 5.5;
      comp.attack.value = 0.0025;
      comp.release.value = 0.11;

      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.60 * mix.master;

      chainHead.connect(shaper);
      shaper.connect(comp);
      comp.connect(masterGain);
      masterGain.connect(audioCtx.destination);

      // Pre-bake physical-modeling foley buffers once at boot (<20ms)
      buffers = buildCinemaFoleyBuffers(audioCtx);

      // 5-Stratum Stereo Convolution Reverb + Tunnel Ping-Pong Slapback + 3D HRTF Router
      acousticRack = createAcousticSpaceRack(audioCtx, masterMixBus, masterMixBus, {
        stratum: currentStratum,
        reverbWet: mix.reverbWet
      });
      spatialRouter = createSpatialVoiceRouter(audioCtx, sfxBus, acousticRack.reverbSend, {
        hrtfEnabled: mix.hrtf
      });

      // Living Stratum Environment Ambience & S-4 Element-115 Propulsion + VTOL Downwash
      ambienceEngine = createStratumAmbienceEngine(audioCtx, ambienceBus, acousticRack.reverbSend, buffers);
      ambienceEngine.setStratum(currentStratum);

      propulsionEngine = createSaucerPropulsionEngine(audioCtx, sfxBus, acousticRack.reverbSend, buffers);
      propulsionEngine.setActive(currentPhase === 'mine');

      // Adaptive Descent-to-Diablo Procedural Music Score
      musicScore = createArea51MusicScore(audioCtx, musicBus, acousticRack.reverbSend, buffers);
      musicScore.setContext({ floorNum: currentStratum, phase: currentPhase, combatHeat: 0, bossPhase: 1 });
      musicScore.start();

      applyMixToNodes();
      return true;
    } catch {
      return false;
    }
  }

  function makeTarget({ worldPos = null, pan = 0, dryMul = 1.0, wetMul = 0.55, refDistance = 8, maxDistance = 135, holdSec = 0.65 } = {}) {
    if (!audioCtx || !sfxBus) return { input: null, release: () => {} };
    if (spatialRouter) {
      const vt = spatialRouter.createVoiceTarget(worldPos, { pan, dryMul, wetMul, refDistance, maxDistance });
      vt.cleanup(holdSec + 0.16);
      return { input: vt.input, release: () => vt.cleanup(0.02) };
    }
    return { input: sfxBus, release: () => {} };
  }

  function playBuf(bufKey, {
    when = 0, dur = 0.2, vol = 0.25, rate = 1.0, rateEnd = null,
    filterType = 'bandpass', f0 = 1800, f1 = 900, q = 1.4,
    pan = 0, attack = 0.002, loop = true, randomOffset = true,
    drive = false, worldPos = null, wetMul = 0.55, target = null
  } = {}) {
    if (!audioCtx || !sfxBus || !buffers || !buffers[bufKey]) return;
    try {
      const buf = buffers[bufKey];
      const t0 = audioCtx.currentTime + when;
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.loop = loop;
      src.playbackRate.setValueAtTime(Math.max(0.15, rate), t0);
      if (rateEnd !== null) {
        src.playbackRate.exponentialRampToValueAtTime(Math.max(0.15, rateEnd), t0 + Math.max(0.01, dur));
      }
      const offset = randomOffset ? Math.random() * Math.max(0.05, buf.duration - 0.14) : 0;

      let node = src;
      if (drive && weaponDriveCurve && typeof audioCtx.createWaveShaper === 'function') {
        const ws = audioCtx.createWaveShaper();
        ws.curve = weaponDriveCurve;
        node.connect(ws);
        node = ws;
      }

      if (filterType && filterType !== 'none') {
        const flt = audioCtx.createBiquadFilter();
        flt.type = filterType;
        flt.frequency.setValueAtTime(Math.max(32, f0), t0);
        flt.frequency.exponentialRampToValueAtTime(Math.max(32, f1), t0 + Math.max(0.008, dur));
        flt.Q.value = q;
        node.connect(flt);
        node = flt;
      }

      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + attack);
      g.gain.exponentialRampToValueAtTime(0.0006, t0 + Math.max(attack + 0.01, dur));
      const dest = target || makeTarget({ worldPos, pan, wetMul, holdSec: when + dur + 0.18 }).input;
      if (!dest) return;
      node.connect(g);
      g.connect(dest);
      src.start(t0, offset);
      src.stop(t0 + dur + 0.035);
    } catch { /* noop */ }
  }

  function playOsc(type, {
    when = 0, f0 = 180, f1 = 42, dur = 0.14, vol = 0.24,
    pan = 0, attack = 0.002, fmFreq = 0, fmDepth = 0,
    lpHz = 0, drive = false, worldPos = null, wetMul = 0.48, target = null
  } = {}) {
    if (!audioCtx || !sfxBus) return;
    try {
      const t0 = audioCtx.currentTime + when;
      const o = audioCtx.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(Math.max(16, f0), t0);
      o.frequency.exponentialRampToValueAtTime(Math.max(16, f1), t0 + Math.max(0.008, dur));
      if (fmFreq > 0 && fmDepth > 0) {
        const mod = audioCtx.createOscillator();
        const modG = audioCtx.createGain();
        mod.type = 'sine';
        mod.frequency.setValueAtTime(fmFreq, t0);
        modG.gain.setValueAtTime(fmDepth, t0);
        modG.gain.exponentialRampToValueAtTime(Math.max(1, fmDepth * 0.06), t0 + Math.max(0.008, dur));
        mod.connect(modG).connect(o.frequency);
        mod.start(t0);
        mod.stop(t0 + dur + 0.03);
      }

      let node = o;
      if (drive && weaponDriveCurve && typeof audioCtx.createWaveShaper === 'function') {
        const ws = audioCtx.createWaveShaper();
        ws.curve = weaponDriveCurve;
        node.connect(ws);
        node = ws;
      }
      if (lpHz > 0) {
        const lp = audioCtx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(Math.max(60, lpHz), t0);
        lp.frequency.exponentialRampToValueAtTime(Math.max(60, lpHz * 0.35), t0 + Math.max(0.01, dur));
        node.connect(lp);
        node = lp;
      }

      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + attack);
      g.gain.exponentialRampToValueAtTime(0.0006, t0 + dur + 0.012);
      const dest = target || makeTarget({ worldPos, pan, wetMul, holdSec: when + dur + 0.16 }).input;
      if (!dest) return;
      node.connect(g);
      g.connect(dest);
      o.start(t0);
      o.stop(t0 + dur + 0.035);
    } catch { /* noop */ }
  }

  function setMix(partial = {}) {
    if (partial.master !== undefined) mix.master = clamp01(partial.master, mix.master);
    if (partial.sfx !== undefined) mix.sfx = clamp01(partial.sfx, mix.sfx);
    if (partial.ambience !== undefined) mix.ambience = clamp01(partial.ambience, mix.ambience);
    if (partial.music !== undefined) mix.music = clamp01(partial.music, mix.music);
    if (partial.hrtf !== undefined) mix.hrtf = Boolean(partial.hrtf);
    if (partial.reverbWet !== undefined && Number.isFinite(Number(partial.reverbWet))) {
      mix.reverbWet = Math.max(0, Math.min(1.5, Number(partial.reverbWet)));
    }
    applyMixToNodes();
    return { ...mix };
  }

  function setStratum(floorNum = 1, phase = 'mine') {
    const f = Math.max(1, Math.min(5, Math.round(Number(floorNum) || 1)));
    currentStratum = f;
    currentPhase = phase || 'mine';
    if (!audioCtx) return;
    if (acousticRack) acousticRack.setStratum(f, 0.85);
    if (ambienceEngine) ambienceEngine.setStratum(f);
    if (propulsionEngine) propulsionEngine.setActive(currentPhase === 'mine');
    if (musicScore) musicScore.setContext({ floorNum: f, phase: currentPhase });
  }

  function updateListener(pos, fwd, up) {
    if (!audioCtx || !spatialRouter) return;
    spatialRouter.updateListener(pos, fwd, up);
  }

  function updateAmbient({ level = 0.13 } = {}) {
    if (!audioCtx || !ambienceEngine) return;
    ambienceEngine.setLevel(Math.max(0.05, Math.min(1.2, level * 6.0)));
  }

  function updateFrame(dt, time, state = {}) {
    if (!audioCtx) return;
    const floorNum = state.floorNum ?? currentStratum;
    const phase = state.phase ?? currentPhase;
    if (floorNum !== currentStratum || phase !== currentPhase) {
      setStratum(floorNum, phase);
    }
    if (state.listenerPos && state.listenerFwd && state.listenerUp) {
      spatialRouter?.updateListener(state.listenerPos, state.listenerFwd, state.listenerUp);
    }
    ambienceEngine?.update(dt, time, {
      floorNum: currentStratum,
      listenerPos: state.listenerPos || [0, 0, 0],
      flickerLevel: state.flickerLevel || 0
    });
    if (propulsionEngine) {
      const active = state.activePropulsion !== undefined ? Boolean(state.activePropulsion) : (currentPhase === 'mine');
      propulsionEngine.setActive(active);
      if (active && state.flight) {
        propulsionEngine.update(dt, state.flight);
      }
    }
    if (musicScore) {
      musicScore.setContext({
        floorNum: currentStratum,
        phase: currentPhase,
        combatHeat: state.combatHeat ?? 0,
        bossPhase: state.bossPhase ?? 1
      });
    }
  }

  // Non-Euclidean Reality Seam Shift: reverse-suction vacuum pressure drop + metallic groan (zero sci-fi sine whistle!)
  function pulseRealityShift(intensity = 1.0) {
    if (!audioCtx) return;
    const amt = Math.max(0.25, Math.min(1.5, Number(intensity) || 1.0));
    ambienceEngine?.pulseRealityShift(amt);
    musicScore?.pulseRealityShift(amt);
    const sign = Math.random() < 0.5 ? -1 : 1;
    const tgt = makeTarget({ pan: sign * 0.42, wetMul: 1.0, holdSec: 0.95 }).input;
    // Reverse vacuum pressure inhale into low drop
    playBuf('brown', { dur: 0.28, vol: 0.34 * amt, filterType: 'bandpass', f0: 120, f1: 720, q: 2.8, attack: 0.18, target: tgt });
    playOsc('sine', { when: 0.24, f0: 96, f1: 28, dur: 0.48, vol: 0.28 * amt, drive: true, target: tgt });
    // Deep metallic structural groan bending pitch
    playBuf('metalClang', {
      when: 0.12, dur: 0.72, vol: 0.20 * amt, rate: 0.42, rateEnd: 0.28,
      filterType: 'bandpass', f0: 420, f1: 165, q: 2.4, loop: false, randomOffset: false, target: tgt
    });
  }

  return {
    ensureAudio,
    setMix,
    getMix: () => ({ ...mix }),
    setStratum,
    updateListener,
    updateAmbient,
    updateFrame,
    pulseRealityShift,
    getAcousticProfiles: () => STRATUM_ACOUSTIC_PROFILES,

    playTone(type, f0, f1, dur, vol = 0.22) {
      playOsc(type, { f0, f1, dur, vol, lpHz: 2400, wetMul: 0.45 });
    },

    // 1. Twin Staggered AA Tachyon Lance — heavy mechanical breech slam + distorted plasma rip + harsh 120Hz arc-welder whip
    playLanceFire(side = -1, worldPos = null) {
      if (!audioCtx) return;
      const pan = side * 0.36;
      const jitter = 0.94 + Math.random() * 0.12;
      const tgt = makeTarget({ worldPos, pan, dryMul: 1.0, wetMul: 0.68, holdSec: 0.46 }).input;
      // Heavy chest sub-punch (asymmetric tube-saturated pitch drop)
      playOsc('sine', { f0: 182 * jitter, f1: 32, dur: 0.13, vol: 0.42, attack: 0.001, drive: true, target: tgt });
      // Physical AA breech-bolt steel clack (forged modal plate transient)
      playBuf('metalClang', {
        dur: 0.065, vol: 0.30, rate: (side < 0 ? 2.4 : 2.65) * jitter,
        filterType: 'bandpass', f0: 2100, f1: 850, q: 1.5, loop: false, randomOffset: false, attack: 0.001, target: tgt
      });
      // Brutal clipped ionized plasma tear (low-mid grit, zero laser pew!)
      playOsc('sawtooth', {
        f0: 360 * jitter, f1: 68, dur: 0.145, vol: 0.22,
        fmFreq: 120 * jitter, fmDepth: 320, lpHz: 2800, drive: true, target: tgt
      });
      // Harsh 120Hz substation electrical arc-welder whip-crack
      playBuf('arcWelder', {
        dur: 0.16, vol: 0.38, rate: 1.05 * jitter,
        filterType: 'highpass', f0: 1950, f1: 980, q: 0.9, drive: true, attack: 0.001, target: tgt
      });
    },

    // 2. Violent Electric Skin-Crawl Discharge on Enemies / Boss (3D Spatial)
    playElectricCrawlHit(worldPos = null) {
      if (!audioCtx) return;
      const pan = (Math.random() - 0.5) * 0.38;
      const tgt = makeTarget({ worldPos, pan, dryMul: 1.0, wetMul: 0.78, refDistance: 10, holdSec: 0.58 }).input;
      playOsc('sine', { f0: 155, f1: 36, dur: 0.11, vol: 0.32, drive: true, target: tgt });
      playBuf('arcWelder', {
        dur: 0.38, vol: 0.44, rate: 0.92 + Math.random() * 0.24,
        filterType: 'bandpass', f0: 3600, f1: 1150, q: 1.6, drive: true, target: tgt
      });
      playBuf('metalClang', {
        dur: 0.12, vol: 0.18, rate: 1.7 + Math.random() * 0.5,
        filterType: 'bandpass', f0: 1800, f1: 700, q: 1.8, loop: false, randomOffset: false, target: tgt
      });
    },

    // 3. Localized Wall Plasma Fizzle + Hot Rock Sizzle (3D Spatial)
    playWallFizzle(worldPos = null) {
      if (!audioCtx) return;
      const pan = (Math.random() - 0.5) * 0.52;
      const tgt = makeTarget({ worldPos, pan, dryMul: 0.92, wetMul: 0.78, refDistance: 9, holdSec: 0.48 }).input;
      playBuf('arcWelder', {
        dur: 0.34, vol: 0.28, rate: 1.15 + Math.random() * 0.25,
        filterType: 'bandpass', f0: 4200, f1: 1350, q: 1.9, drive: true, attack: 0.002, target: tgt
      });
      playBuf('pink', {
        dur: 0.24, vol: 0.14, filterType: 'highpass', f0: 2800, f1: 1200, q: 1.2, target: tgt
      });
    },

    // 4. Physical Granite / Concrete Ceiling Rockfall Cascade (Stereo 3D Spatial)
    playRockfallDebris(worldPos = null, intensity = 1.0) {
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      if (now - lastRockfallAt < 0.22) return;
      lastRockfallAt = now;
      const amt = Math.max(0.25, Math.min(1.4, Number(intensity) || 1.0));
      const pan = (Math.random() - 0.5) * 0.6;
      const tgt = makeTarget({ worldPos, pan, dryMul: 0.92, wetMul: 0.88, refDistance: 11, holdSec: 1.45 }).input;
      // Deep structural stone shift rumble
      playBuf('brown', { dur: 0.55, vol: 0.30 * amt, filterType: 'lowpass', f0: 360, f1: 75, q: 1.1, target: tgt });
      // Genuine stereo granite pebble/rubble cascade buffer!
      playBuf('rockGravel', {
        dur: 1.25, vol: 0.42 * amt, rate: 0.88 + Math.random() * 0.24,
        filterType: 'bandpass', f0: 1450, f1: 680, q: 0.85, loop: false, randomOffset: false, target: tgt
      });
    },

    // 5. Phase Arc Continuous 120Hz Substation Tesla Transformer Beam
    playPhaseArc(worldPos = null) {
      if (!audioCtx) return;
      const pan = (Math.random() - 0.5) * 0.42;
      const tgt = makeTarget({ worldPos, pan, dryMul: 1.0, wetMul: 0.68, holdSec: 0.32 }).input;
      // 120Hz/240Hz brutal saturated transformer growl
      playOsc('sawtooth', { f0: 120, f1: 117, dur: 0.15, vol: 0.24, fmFreq: 240, fmDepth: 155, lpHz: 1400, drive: true, target: tgt });
      // Aggressive Jacob's-ladder erratic arc whip
      playBuf('arcWelder', {
        dur: 0.17, vol: 0.44, rate: 0.85 + Math.random() * 0.35,
        filterType: 'bandpass', f0: 3400, f1: 1500, q: 1.3, drive: true, target: tgt
      });
    },

    // 6. Scatter-Prism Heavy Pneumatic Rail-Shotgun + Forged-Steel 3D Tunnel Ricochets
    playPrismFire(worldPos = null) {
      if (!audioCtx) return;
      const tgt = makeTarget({ worldPos, pan: 0, dryMul: 1.0, wetMul: 0.78, holdSec: 0.55 }).input;
      // Massive pneumatic breech sub-boom
      playOsc('sine', { f0: 165, f1: 30, dur: 0.19, vol: 0.44, attack: 0.001, drive: true, target: tgt });
      playBuf('brown', { dur: 0.26, vol: 0.40, filterType: 'lowpass', f0: 950, f1: 120, q: 1.2, drive: true, target: tgt });
      // Forged metallic shrapnel spray (stereo L/R modal clangs)
      playBuf('metalClang', {
        dur: 0.24, vol: 0.32, rate: 1.55, pan: -0.34, wetMul: 0.82,
        filterType: 'bandpass', f0: 2600, f1: 950, q: 1.2, loop: false, randomOffset: false
      });
      playBuf('metalClang', {
        when: 0.014, dur: 0.24, vol: 0.30, rate: 1.88, pan: 0.34, wetMul: 0.82,
        filterType: 'bandpass', f0: 2900, f1: 1050, q: 1.2, loop: false, randomOffset: false
      });
      playBuf('arcWelder', { dur: 0.12, vol: 0.22, filterType: 'highpass', f0: 2600, f1: 1200, q: 1.0, target: tgt });
    },
    playPrismBounce(worldPos = null) {
      if (!audioCtx) return;
      const pan = (Math.random() - 0.5) * 0.82;
      const rate = 1.9 + Math.random() * 1.15;
      const tgt = makeTarget({ worldPos, pan, dryMul: 0.90, wetMul: 0.94, refDistance: 10, holdSec: 0.55 }).input;
      // Real stiff-plate forged steel ricochet zing (zero FM sine beep!)
      playBuf('metalClang', {
        dur: 0.34, vol: 0.34, rate, rateEnd: rate * 0.86,
        filterType: 'bandpass', f0: 3200, f1: 1400, q: 1.6, loop: false, randomOffset: false, target: tgt
      });
    },

    // 7. Singularity Orb Vacuum Launch & Seismic LFE Gravity Implosion (3D Spatial)
    playOrbFire(worldPos = null) {
      if (!audioCtx) return;
      const tgt = makeTarget({ worldPos, pan: 0, dryMul: 1.0, wetMul: 0.85, holdSec: 0.85 }).input;
      // Reverse vacuum inhale into magnetic bass cannon thump
      playBuf('brown', { dur: 0.22, vol: 0.32, filterType: 'bandpass', f0: 140, f1: 880, q: 3.0, attack: 0.16, target: tgt });
      playOsc('sine', { when: 0.14, f0: 120, f1: 24, dur: 0.55, vol: 0.44, drive: true, target: tgt });
      playOsc('sawtooth', { when: 0.14, f0: 76, f1: 26, dur: 0.48, vol: 0.24, pan: -0.28, lpHz: 420, drive: true, wetMul: 0.78 });
      playOsc('sawtooth', { when: 0.14, f0: 79.5, f1: 27.5, dur: 0.48, vol: 0.24, pan: 0.28, lpHz: 420, drive: true, wetMul: 0.78 });
      playBuf('arcWelder', { when: 0.15, dur: 0.26, vol: 0.24, filterType: 'bandpass', f0: 2100, f1: 420, q: 1.8, target: tgt });
    },
    playOrbImpact(worldPos = null) {
      if (!audioCtx) return;
      const tgt = makeTarget({ worldPos, pan: 0, dryMul: 1.0, wetMul: 1.0, refDistance: 16, maxDistance: 170, holdSec: 1.65 }).input;
      // 75ms vacuum pressure suck-in right before detonation!
      playBuf('brown', { dur: 0.08, vol: 0.32, filterType: 'bandpass', f0: 160, f1: 920, q: 2.5, attack: 0.055, target: tgt });
      // Cinema LFE subwoofer shockwave drop
      playOsc('sine', { when: 0.075, f0: 138, f1: 19, dur: 0.92, vol: 0.54, attack: 0.002, drive: true, target: tgt });
      playBuf('brown', { when: 0.075, dur: 1.15, vol: 0.52, filterType: 'lowpass', f0: 680, f1: 55, q: 1.2, drive: true, target: tgt });
      // High-energy arc shock + tumbling granite debris rain
      playBuf('arcWelder', { when: 0.08, dur: 0.45, vol: 0.36, filterType: 'bandpass', f0: 2800, f1: 680, q: 1.1, drive: true, target: tgt });
      playBuf('rockGravel', {
        when: 0.12, dur: 1.15, vol: 0.32, rate: 0.82,
        filterType: 'lowpass', f0: 2600, f1: 520, q: 0.9, loop: false, randomOffset: false, target: tgt
      });
    },

    // 8. Alien Nano-Chunk Weapon Morph Foley — Heavy Titanium Plate Latches & Hydraulic Bolt Lock (Zero Beeps!)
    playMorphStart(dur = 0.28) {
      if (!audioCtx) return;
      // Mechanical unlatch clunk
      playBuf('metalClang', {
        dur: 0.09, vol: 0.32, rate: 1.15, filterType: 'bandpass', f0: 1400, f1: 520, q: 1.6,
        loop: false, randomOffset: false, wetMul: 0.55
      });
      // Rapid micro-staggered titanium nano-plate clacks panning across stereo
      const count = dur > 0.5 ? 12 : 8;
      const span = Math.min(0.82, dur * 0.72);
      for (let i = 0; i < count; i++) {
        const when = 0.018 + (i / count) * span * (0.74 + Math.random() * 0.42);
        const rate = 1.55 + Math.random() * 2.15;
        const pan = (Math.random() - 0.5) * 0.92;
        playBuf('metalClang', {
          when, dur: 0.055 + Math.random() * 0.03, vol: 0.22, rate, pan,
          filterType: 'bandpass', f0: 2200 + Math.random() * 1400, f1: 950, q: 1.8,
          loop: false, randomOffset: false, wetMul: 0.52
        });
      }
      // Magnetic servo arc-hum bind
      playBuf('arcWelder', {
        when: 0.025, dur: span, vol: 0.20, filterType: 'bandpass', f0: 2200, f1: 3800, q: 2.0, wetMul: 0.48
      });
    },
    playMorphLock() {
      if (!audioCtx) return;
      // Heavy gun-bolt hydraulic SLAM + deep steel lock resonance
      playOsc('sine', { f0: 165, f1: 34, dur: 0.11, vol: 0.38, attack: 0.001, drive: true, wetMul: 0.58 });
      playBuf('metalClang', {
        dur: 0.24, vol: 0.42, rate: 0.88, filterType: 'lowpass', f0: 2800, f1: 680, q: 1.2,
        loop: false, randomOffset: false, attack: 0.001, wetMul: 0.62
      });
      playBuf('white', { dur: 0.03, vol: 0.26, filterType: 'bandpass', f0: 2200, f1: 750, q: 2.2, attack: 0.001, wetMul: 0.45 });
    },

    // 9. Combat Impacts, Kills, Enemy Fire & Boss Phases (3D Spatialized)
    playHit(heavy = false, worldPos = null) {
      if (!audioCtx) return;
      if (heavy) {
        this.playOrbImpact(worldPos);
        return;
      }
      const tgt = makeTarget({ worldPos, dryMul: 1.0, wetMul: 0.65, refDistance: 10, holdSec: 0.32 }).input;
      playOsc('sine', { f0: 210, f1: 48, dur: 0.10, vol: 0.30, drive: true, target: tgt });
      playBuf('metalClang', {
        dur: 0.12, vol: 0.26, rate: 1.4 + Math.random() * 0.4,
        filterType: 'bandpass', f0: 1950, f1: 620, q: 1.5, loop: false, randomOffset: false, target: tgt
      });
    },
    playKill(isBio = false, worldPos = null) {
      if (!audioCtx) return;
      const tgt = makeTarget({ worldPos, dryMul: 1.0, wetMul: 0.96, refDistance: 14, maxDistance: 165, holdSec: 1.45 }).input;
      // Massive LFE detonation sub-drop
      playOsc('sine', { f0: 132, f1: 19, dur: 0.92, vol: 0.52, attack: 0.002, drive: true, target: tgt });
      playBuf('brown', { dur: 1.05, vol: 0.48, filterType: 'lowpass', f0: isBio ? 1150 : 950, f1: 64, q: 1.2, drive: true, target: tgt });
      if (isBio) {
        // Visceral wet organic tear + bone crunch
        playBuf('rockGravel', {
          dur: 0.65, vol: 0.34, rate: 0.68, filterType: 'bandpass', f0: 1200, f1: 280, q: 1.6,
          loop: false, randomOffset: false, drive: true, target: tgt
        });
        playOsc('sawtooth', { f0: 155, f1: 26, dur: 0.68, vol: 0.24, fmFreq: 32, fmDepth: 140, lpHz: 900, drive: true, target: tgt });
      } else {
        // Shattering heavy metal hull & arc overload
        playBuf('metalClang', {
          dur: 0.72, vol: 0.36, rate: 0.62, filterType: 'lowpass', f0: 2400, f1: 380, q: 1.1,
          loop: false, randomOffset: false, target: tgt
        });
        playBuf('arcWelder', { dur: 0.54, vol: 0.34, filterType: 'bandpass', f0: 2600, f1: 720, q: 1.3, drive: true, target: tgt });
      }
    },
    playBossPhase(phase = 2, worldPos = null) {
      if (!audioCtx) return;
      const base = phase >= 3 ? 52 : 66;
      const tgt = makeTarget({ worldPos, dryMul: 1.0, wetMul: 1.0, refDistance: 22, maxDistance: 190, holdSec: 1.85 }).input;
      // Towering subterranean War-of-the-Worlds / Doom brass-steel monster roar
      playOsc('sawtooth', { f0: base, f1: base * 0.42, dur: 1.45, vol: 0.38, fmFreq: 21, fmDepth: 52, lpHz: 850, drive: true, target: tgt });
      playOsc('sawtooth', { f0: base * 1.028, f1: base * 0.43, dur: 1.45, vol: 0.34, lpHz: 780, drive: true, target: tgt });
      playBuf('metalClang', {
        dur: 1.25, vol: 0.32, rate: 0.34, rateEnd: 0.22, filterType: 'bandpass', f0: 520, f1: 180, q: 2.2,
        loop: false, randomOffset: false, drive: true, target: tgt
      });
      playBuf('brown', { dur: 1.4, vol: 0.46, filterType: 'lowpass', f0: 520, f1: 55, q: 1.4, target: tgt });
      playBuf('rockGravel', {
        when: 0.15, dur: 1.35, vol: 0.30, rate: 0.72, filterType: 'lowpass', f0: 1800, f1: 420, q: 1.0,
        loop: false, randomOffset: false, target: tgt
      });
    },
    playEnemyFire(isBio = false, worldPos = null) {
      if (!audioCtx) return;
      const tgt = makeTarget({ worldPos, dryMul: 0.96, wetMul: 0.80, refDistance: 11, maxDistance: 130, holdSec: 0.52 }).input;
      if (isBio) {
        playOsc('sawtooth', { f0: 210, f1: 52, dur: 0.32, vol: 0.26, fmFreq: 38, fmDepth: 195, lpHz: 1200, drive: true, target: tgt });
        playBuf('brown', { dur: 0.28, vol: 0.28, filterType: 'bandpass', f0: 920, f1: 210, q: 2.8, target: tgt });
      } else {
        playOsc('sawtooth', { f0: 340, f1: 66, dur: 0.26, vol: 0.24, fmFreq: 140, fmDepth: 210, lpHz: 1850, drive: true, target: tgt });
        playBuf('arcWelder', { dur: 0.18, vol: 0.24, filterType: 'bandpass', f0: 2400, f1: 680, q: 1.6, drive: true, target: tgt });
      }
    },

    // 10. Portal, Pickup, Hull Thud, Flare, Heartbeat, HL1 Cart & Cascade Foley
    playWarpPortal() {
      if (!audioCtx) return;
      playBuf('brown', { dur: 0.78, vol: 0.38, filterType: 'bandpass', f0: 160, f1: 1400, q: 2.6, attack: 0.22, wetMul: 0.95 });
      playOsc('sine', { f0: 110, f1: 380, dur: 0.76, vol: 0.26, pan: -0.32, drive: true, wetMul: 0.95 });
      playBuf('metalClang', {
        when: 0.08, dur: 0.72, vol: 0.22, rate: 0.58, rateEnd: 1.25, pan: 0.32,
        filterType: 'bandpass', f0: 950, f1: 2600, q: 1.8, loop: false, randomOffset: false, wetMul: 0.95
      });
    },
    playPickup() {
      if (!audioCtx) return;
      playBuf('metalClang', {
        dur: 0.22, vol: 0.20, rate: 1.45, pan: -0.22, filterType: 'bandpass', f0: 1800, f1: 2600, q: 1.6,
        loop: false, randomOffset: false, wetMul: 0.65
      });
      playOsc('sine', { f0: 293.66, f1: 587.33, dur: 0.28, vol: 0.18, pan: -0.18, wetMul: 0.68 });
      playOsc('triangle', { when: 0.06, f0: 440, f1: 880, dur: 0.32, vol: 0.14, pan: 0.18, lpHz: 2200, wetMul: 0.72 });
    },
    playHullThud(intensity = 1.0) {
      if (!audioCtx) return;
      const v = Math.min(1.2, Math.max(0.28, intensity));
      const tgt = makeTarget({ dryMul: 1.0, wetMul: 0.78, holdSec: 0.52 }).input;
      // Heavy metallic airframe impact + sub-thud + bulkhead ring
      playOsc('sine', { f0: 118, f1: 24, dur: 0.22, vol: 0.44 * v, attack: 0.001, drive: true, target: tgt });
      playBuf('metalClang', {
        dur: 0.34, vol: 0.34 * v, rate: 0.56 + Math.random() * 0.18,
        filterType: 'lowpass', f0: 1450, f1: 260, q: 1.2, loop: false, randomOffset: false, target: tgt
      });
      playBuf('brown', { dur: 0.18, vol: 0.32 * v, filterType: 'lowpass', f0: 420, f1: 85, q: 1.2, target: tgt });
    },
    playFlare(worldPos = null) {
      if (!audioCtx) return;
      const tgt = makeTarget({ worldPos, dryMul: 0.94, wetMul: 0.80, holdSec: 0.45 }).input;
      playBuf('metalClang', { dur: 0.06, vol: 0.22, rate: 2.2, filterType: 'highpass', f0: 1600, f1: 900, q: 1.2, loop: false, randomOffset: false, target: tgt });
      playBuf('pink', { when: 0.02, dur: 0.34, vol: 0.26, filterType: 'bandpass', f0: 2800, f1: 950, q: 1.7, target: tgt });
    },
    playHeartbeat(isDub = false, strength = 1.0) {
      if (!audioCtx) return;
      playOsc('sine', { f0: isDub ? 58 : 74, f1: isDub ? 21 : 24, dur: isDub ? 0.22 : 0.28, vol: (isDub ? 0.18 : 0.26) * strength, drive: true, wetMul: 0.55 });
    },
    playCartClick() {
      if (!audioCtx) return;
      const tgt = makeTarget({ dryMul: 0.94, wetMul: 0.82, holdSec: 0.28 }).input;
      playBuf('metalClang', {
        dur: 0.09, vol: 0.26, rate: 1.15 + Math.random() * 0.2,
        filterType: 'bandpass', f0: 1450, f1: 540, q: 1.8, loop: false, randomOffset: false, target: tgt
      });
    },
    playCascade(closing = false) {
      if (!audioCtx) return;
      const tgt = makeTarget({ dryMul: 1.0, wetMul: 1.0, holdSec: 2.0 }).input;
      if (closing) {
        playOsc('sine', { f0: 320, f1: 24, dur: 1.35, vol: 0.42, drive: true, target: tgt });
        playBuf('brown', { dur: 1.25, vol: 0.40, filterType: 'lowpass', f0: 1400, f1: 65, q: 1.4, target: tgt });
        playBuf('metalClang', { dur: 1.1, vol: 0.28, rate: 0.44, rateEnd: 0.22, filterType: 'lowpass', f0: 1600, f1: 220, q: 1.2, loop: false, randomOffset: false, target: tgt });
      } else {
        playOsc('sawtooth', { f0: 72, f1: 380, dur: 1.65, vol: 0.36, fmFreq: 48, fmDepth: 140, lpHz: 2200, drive: true, target: tgt });
        playBuf('arcWelder', { dur: 1.6, vol: 0.46, filterType: 'bandpass', f0: 1600, f1: 4800, q: 1.5, drive: true, target: tgt });
        playBuf('rockGravel', { when: 0.2, dur: 1.35, vol: 0.32, rate: 0.78, filterType: 'lowpass', f0: 2200, f1: 480, q: 1.0, loop: false, randomOffset: false, target: tgt });
      }
    },
    playFootstep() {
      if (!audioCtx) return;
      const tgt = makeTarget({ dryMul: 0.90, wetMul: 0.78, holdSec: 0.26 }).input;
      playOsc('sine', { f0: 96, f1: 30, dur: 0.09, vol: 0.16, target: tgt });
      playBuf('rockGravel', {
        dur: 0.065, vol: 0.16, rate: 1.35 + Math.random() * 0.25,
        filterType: 'lowpass', f0: 1100, f1: 340, q: 1.1, loop: false, randomOffset: true, target: tgt
      });
    },

    close() {
      try { musicScore?.dispose(); } catch { /* noop */ }
      try { propulsionEngine?.dispose(); } catch { /* noop */ }
      try { ambienceEngine?.dispose(); } catch { /* noop */ }
      try { spatialRouter?.dispose(); } catch { /* noop */ }
      try { acousticRack?.dispose(); } catch { /* noop */ }
      try { audioCtx?.close(); } catch { /* noop */ }
      musicScore = null;
      propulsionEngine = null;
      ambienceEngine = null;
      spatialRouter = null;
      acousticRack = null;
      audioCtx = null;
      masterMixBus = null;
      masterGain = null;
      sfxBus = null;
      ambienceBus = null;
      musicBus = null;
      buffers = null;
      weaponDriveCurve = null;
    }
  };
}
