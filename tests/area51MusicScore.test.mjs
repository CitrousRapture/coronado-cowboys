import test from 'node:test';
import assert from 'node:assert/strict';

import {
  STRATUM_SCORE_PROFILES,
  getStratumScoreProfile,
  midiToHz,
  generateBarPattern,
  synthesizeKarplusString,
  createArea51MusicScore
} from '../src/area51/area51MusicScore.js';

const EXPECTED_STEP_KEYS = [
  'kick',
  'snare',
  'hat',
  'metallic',
  'bassMidi',
  'bassAccent',
  'arpMidi',
  'pluckMidi',
  'choirChord',
  'organChord',
  'stabMidi'
];

function countBarEvents(pattern) {
  let count = 0;
  for (const step of pattern.steps) {
    if (step.kick > 0) count++;
    if (step.snare > 0) count++;
    if (step.hat > 0) count++;
    if (step.metallic > 0) count++;
    if (step.bassMidi !== null) count++;
    if (step.arpMidi !== null) count++;
    if (step.pluckMidi !== null) count++;
    if (step.choirChord && step.choirChord.length > 0) count += step.choirChord.length;
    if (step.organChord && step.organChord.length > 0) count += step.organChord.length;
    if (step.stabMidi !== null) count++;
  }
  return count;
}

function createMockAudioParam(initial = 0) {
  const calls = [];
  return {
    value: initial,
    calls,
    setValueAtTime(v, t) {
      this.value = v;
      calls.push(['setValueAtTime', v, t]);
    },
    linearRampToValueAtTime(v, t) {
      this.value = v;
      calls.push(['linearRampToValueAtTime', v, t]);
    },
    exponentialRampToValueAtTime(v, t) {
      this.value = v;
      calls.push(['exponentialRampToValueAtTime', v, t]);
    },
    setTargetAtTime(v, t, tc) {
      this.value = v;
      calls.push(['setTargetAtTime', v, t, tc]);
    },
    cancelScheduledValues(t) {
      calls.push(['cancelScheduledValues', t]);
    }
  };
}

function createMockAudioContext() {
  const createdOscillators = [];
  const createdBufferSources = [];
  const createdFilters = [];
  const createdGains = [];
  const createdWaveShapers = [];
  const createdPanners = [];

  const ctx = {
    currentTime: 0,
    sampleRate: 44100,
    destination: { connect() {}, disconnect() {} },
    createdOscillators,
    createdBufferSources,
    createdFilters,
    createdGains,
    createdWaveShapers,
    createdPanners,

    createBuffer(channels, length, sampleRate) {
      const chData = Array.from({ length: Math.max(1, channels) }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        duration: length / sampleRate,
        getChannelData(idx = 0) {
          return chData[idx] || chData[0];
        }
      };
    },
    createGain() {
      const node = {
        gain: createMockAudioParam(1),
        connectedTo: [],
        disconnected: false,
        connect(target) {
          this.connectedTo.push(target);
          return target;
        },
        disconnect() {
          this.disconnected = true;
        }
      };
      createdGains.push(node);
      return node;
    },
    createBiquadFilter() {
      const node = {
        type: 'lowpass',
        frequency: createMockAudioParam(350),
        Q: createMockAudioParam(1),
        gain: createMockAudioParam(0),
        connectedTo: [],
        disconnected: false,
        connect(target) {
          this.connectedTo.push(target);
          return target;
        },
        disconnect() {
          this.disconnected = true;
        }
      };
      createdFilters.push(node);
      return node;
    },
    createWaveShaper() {
      const node = {
        curve: null,
        oversample: 'none',
        connectedTo: [],
        disconnected: false,
        connect(target) {
          this.connectedTo.push(target);
          return target;
        },
        disconnect() {
          this.disconnected = true;
        }
      };
      createdWaveShapers.push(node);
      return node;
    },
    createStereoPanner() {
      const node = {
        pan: createMockAudioParam(0),
        connectedTo: [],
        disconnected: false,
        connect(target) {
          this.connectedTo.push(target);
          return target;
        },
        disconnect() {
          this.disconnected = true;
        }
      };
      createdPanners.push(node);
      return node;
    },
    createOscillator() {
      const osc = {
        type: 'sine',
        frequency: createMockAudioParam(440),
        detune: createMockAudioParam(0),
        started: false,
        stopped: false,
        startTime: null,
        stopTime: null,
        disconnected: false,
        onended: null,
        connect(target) {
          return target;
        },
        disconnect() {
          this.disconnected = true;
        },
        start(t = 0) {
          this.started = true;
          this.startTime = t;
        },
        stop(t = 0) {
          this.stopped = true;
          this.stopTime = t;
        }
      };
      createdOscillators.push(osc);
      return osc;
    },
    createBufferSource() {
      const src = {
        buffer: null,
        loop: false,
        detune: createMockAudioParam(0),
        started: false,
        stopped: false,
        startTime: null,
        stopTime: null,
        disconnected: false,
        onended: null,
        connect(target) {
          return target;
        },
        disconnect() {
          this.disconnected = true;
        },
        start(t = 0) {
          this.started = true;
          this.startTime = t;
        },
        stop(t = 0) {
          this.stopped = true;
          this.stopTime = t;
        }
      };
      createdBufferSources.push(src);
      return src;
    }
  };

  return ctx;
}

test('midiToHz computes exact A440, A220, and exact octave doubling', () => {
  assert.equal(midiToHz(69), 440);
  assert.equal(midiToHz(57), 220);
  assert.equal(midiToHz(81), 880);
  assert.equal(midiToHz(45), 110);

  for (let midi = 24; midi <= 96; midi += 5) {
    const base = midiToHz(midi);
    const upOctave = midiToHz(midi + 12);
    assert.ok(Math.abs(upOctave - base * 2) < 1e-9, `Expected exact octave doubling at MIDI ${midi}`);
  }
});

test('STRATUM_SCORE_PROFILES and getStratumScoreProfile expose distinct frozen profiles for Strata 1..5 and narrative phases', () => {
  assert.equal(Object.isFrozen(STRATUM_SCORE_PROFILES), true);

  const s1 = getStratumScoreProfile(1, 'mine');
  const s2 = getStratumScoreProfile(2, 'mine');
  const s3 = getStratumScoreProfile(3, 'mine');
  const s4 = getStratumScoreProfile(4, 'mine');
  const s5 = getStratumScoreProfile(5, 'mine');
  const boarding = getStratumScoreProfile(1, 'boarding');
  const cascade = getStratumScoreProfile(5, 'cascade');
  const cutscene = getStratumScoreProfile(5, 'cutscene');
  const credits = getStratumScoreProfile(1, 'credits');

  assert.equal(s1.bpm, 118);
  assert.equal(s1.rootMidi, 38);
  assert.equal(s1.style, 'descent_industrial');
  assert.equal(s1.reverbMix, 0.25);

  assert.equal(s2.bpm, 108);
  assert.equal(s2.style, 'excavation_hybrid');
  assert.equal(s2.reverbMix, 0.36);

  assert.equal(s3.bpm, 82);
  assert.equal(s3.style, 'diablo_cathedral');
  assert.equal(s3.reverbMix, 0.58);

  assert.equal(s4.bpm, 76);
  assert.equal(s4.rootMidi, 36);
  assert.equal(s4.style, 'vascular_dread');
  assert.equal(s4.reverbMix, 0.62);

  assert.equal(s5.bpm, 130);
  assert.equal(s5.style, 'boss_requiem');
  assert.equal(s5.reverbMix, 0.52);

  assert.equal(boarding.id, 'boarding');
  assert.equal(cascade.id, 'cascade');
  assert.equal(cutscene.id, 'epilogue');
  assert.equal(credits.id, 'epilogue');
  assert.strictEqual(cutscene, credits);

  // Distinct styles across all strata and phases
  const uniqueStyles = new Set([s1, s2, s3, s4, s5, boarding, cascade, cutscene].map((p) => p.style));
  assert.equal(uniqueStyles.size, 8);

  // Out-of-bounds floors clamp safely
  assert.strictEqual(getStratumScoreProfile(0, 'mine'), s1);
  assert.strictEqual(getStratumScoreProfile(99, 'mine'), s5);
});

test('generateBarPattern is deterministic, produces 16 valid steps, and evolves across an 8-bar phrase', () => {
  for (const id of [1, 2, 3, 4, 5, 'boarding', 'cascade', 'epilogue']) {
    const barA = generateBarPattern(id, 3, 0.5, 2);
    const barB = generateBarPattern(id, 3, 0.5, 2);
    assert.deepEqual(barA, barB, `Pattern for stratum ${id} must be deterministic`);
    assert.equal(barA.steps.length, 16);
    assert.ok(barA.bpm >= 60 && barA.bpm <= 160);

    for (const step of barA.steps) {
      for (const key of EXPECTED_STEP_KEYS) {
        assert.ok(key in step, `Missing key "${key}" in step descriptor`);
      }
      assert.equal(typeof step.kick, 'number');
      assert.equal(typeof step.snare, 'number');
      assert.equal(typeof step.hat, 'number');
      assert.equal(typeof step.metallic, 'number');
      assert.equal(typeof step.bassAccent, 'boolean');
    }

    // Verify 4/8-bar phrase evolution (bars 0..7 are not a repetitive 1-bar loop)
    const serialized = new Set();
    for (let b = 0; b < 8; b++) {
      serialized.add(JSON.stringify(generateBarPattern(id, b, 0.2, 1).steps));
    }
    assert.ok(serialized.size >= 4, `Expected multi-bar phrase evolution for stratum ${id}, got ${serialized.size} unique bars`);
  }
});

test('generateBarPattern shifts musically from Stratum 1 Descent industrial to Stratum 3 Diablo cathedral and escalates with combatHeat and bossPhase', () => {
  // Stratum 1 (Descent industrial): high BPM, active bass/kick/snare
  const s1Calm = generateBarPattern(1, 0, 0.0, 1);
  const s1Combat = generateBarPattern(1, 0, 1.0, 1);
  assert.equal(s1Calm.bpm, 118);
  assert.ok(s1Calm.steps.some((s) => s.bassMidi !== null), 'Stratum 1 should have active bass');
  assert.ok(s1Calm.steps.some((s) => s.kick > 0), 'Stratum 1 should have active kick');
  assert.ok(s1Calm.steps.some((s) => s.snare > 0), 'Stratum 1 should have active snare');
  assert.equal(s1Calm.steps.some((s) => s.stabMidi !== null), false, 'Stratum 1 calm should hold back lead stabs');
  assert.ok(s1Combat.steps.some((s) => s.stabMidi !== null), 'Stratum 1 combatHeat > 0.3 should unlock lead stabs');

  // Stratum 3 (Diablo cathedral): lower BPM, active pluckMidi & organChord
  const s3Calm = generateBarPattern(3, 0, 0.0, 1);
  const s3Combat = generateBarPattern(3, 0, 1.0, 1);
  assert.ok(s3Calm.bpm < s1Calm.bpm, 'Stratum 3 BPM must be lower than Stratum 1');
  assert.equal(s3Calm.bpm, 82);
  assert.ok(s3Calm.steps.some((s) => s.pluckMidi !== null), 'Stratum 3 should have active gothic pluckMidi');
  assert.ok(s3Calm.steps.some((s) => Array.isArray(s.organChord) && s.organChord.length >= 3), 'Stratum 3 should have sustained organChord');
  assert.equal(s3Calm.steps.some((s) => s.kick > 0), false, 'Stratum 3 calm should remain sparse cathedral ambience');
  assert.ok(s3Combat.steps.some((s) => s.kick > 0), 'Stratum 3 combat should introduce war-timpani');
  assert.ok(s3Combat.steps.some((s) => Array.isArray(s.choirChord) && s.choirChord.length >= 3), 'Stratum 3 combat should introduce choir/bowed swells');

  // Combat heat strictly increases event density across Strata 1..5
  for (const stratum of [1, 2, 3, 4, 5]) {
    const calmEvents = countBarEvents(generateBarPattern(stratum, 1, 0.0, 1));
    const hotEvents = countBarEvents(generateBarPattern(stratum, 1, 1.0, 1));
    assert.ok(hotEvents > calmEvents, `Expected Stratum ${stratum} event density to rise with combatHeat (${calmEvents} -> ${hotEvents})`);
  }

  // Stratum 5 Boss Phase 1 -> 2 -> 3 escalation (density, double-kick, choir octave, +8 BPM in Phase 3)
  const boss1 = generateBarPattern(5, 0, 0.5, 1);
  const boss2 = generateBarPattern(5, 0, 0.5, 2);
  const boss3 = generateBarPattern(5, 0, 0.5, 3);

  assert.equal(boss1.bpm, 130);
  assert.ok(boss2.bpm > boss1.bpm);
  assert.equal(boss3.bpm, 138);

  const kicksP1 = boss1.steps.filter((s) => s.kick > 0).length;
  const kicksP2 = boss2.steps.filter((s) => s.kick > 0).length;
  const kicksP3 = boss3.steps.filter((s) => s.kick > 0).length;
  assert.ok(kicksP2 > kicksP1, 'Boss Phase 2 should add double-kick');
  assert.ok(kicksP3 >= kicksP2, 'Boss Phase 3 should sustain/exceed double-kick');

  assert.ok(
    boss2.steps[0].choirChord.length > boss1.steps[0].choirChord.length,
    'Boss Phase 2 should add octave voice to abyssal choir'
  );

  const e1 = countBarEvents(boss1);
  const e2 = countBarEvents(boss2);
  const e3 = countBarEvents(boss3);
  assert.ok(e2 > e1, `Boss Phase 2 events (${e2}) should exceed Phase 1 (${e1})`);
  assert.ok(e3 > e2, `Boss Phase 3 events (${e3}) should exceed Phase 2 (${e2})`);
});

test('createArea51MusicScore schedules bars on mock AudioContext, smoothly adapts context, pulses reality shift, and cleans up on dispose', async () => {
  const ctx = createMockAudioContext();
  const musicBus = ctx.createGain();
  const reverbSend = ctx.createGain();

  const score = createArea51MusicScore(ctx, musicBus, reverbSend, null);
  assert.equal(score.getState().isRunning, false);

  score.setVolume(0.65);
  score.setContext({ floorNum: 1, combatHeat: 0.9, phase: 'mine', bossPhase: 1 });
  score.start();
  assert.equal(score.getState().isRunning, true);

  // Advance mock audio clock through more than 1 full bar at 118 BPM (~2.03s) in small increments
  // while letting setInterval ticks execute cleanly
  for (let i = 0; i < 12; i++) {
    ctx.currentTime += 0.22;
    await new Promise((r) => setTimeout(r, 32));
  }

  const afterBar1 = score.getState();
  assert.ok(afterBar1.scheduledStepsCount >= 16, `Expected >= 16 scheduled steps, got ${afterBar1.scheduledStepsCount}`);
  assert.ok(afterBar1.barIndex >= 1, `Expected barIndex >= 1, got ${afterBar1.barIndex}`);
  assert.ok(afterBar1.currentHeat > 0.3, `Expected smooth combatHeat attack ramp > 0.3, got ${afterBar1.currentHeat}`);
  assert.ok(ctx.createdOscillators.length > 10, 'Expected procedural oscillators to be scheduled');

  // Switch to Stratum 3 Diablo Cathedral and cool down combatHeat
  score.setContext({ floorNum: 3, combatHeat: 0.0, phase: 'mine' });
  assert.equal(score.getState().profile.style, 'diablo_cathedral');

  ctx.currentTime += 0.35;
  await new Promise((r) => setTimeout(r, 35));
  const heatAfterShortCool = score.getState().currentHeat;
  assert.ok(heatAfterShortCool < afterBar1.currentHeat, 'Expected combatHeat to start cooling down');
  assert.ok(heatAfterShortCool > 0.05, 'Expected release ramp (~4.5s) to cool gradually rather than snap to 0');

  // Pulse reality shift and verify active tonal oscillators receive detune modulation
  const beforeDetuneCalls = ctx.createdOscillators.reduce((sum, o) => sum + o.detune.calls.length, 0);
  assert.doesNotThrow(() => score.pulseRealityShift(1.2));
  const afterDetuneCalls = ctx.createdOscillators.reduce((sum, o) => sum + o.detune.calls.length, 0);
  assert.ok(afterDetuneCalls > beforeDetuneCalls, 'Expected pulseRealityShift to detune active tonal oscillators');

  // Switch through Stratum 4, Boss Phase 3, and Epilogue without throwing
  for (const nextCtx of [
    { floorNum: 4, combatHeat: 0.8, phase: 'mine' },
    { floorNum: 5, combatHeat: 1.0, phase: 'mine', bossPhase: 3 },
    { floorNum: 5, combatHeat: 0.0, phase: 'credits' }
  ]) {
    assert.doesNotThrow(() => score.setContext(nextCtx));
    ctx.currentTime += 0.25;
    await new Promise((r) => setTimeout(r, 35));
  }

  // Dispose must stop active nodes, clear intervals, and prevent restart
  score.dispose();
  const finalState = score.getState();
  assert.equal(finalState.isRunning, false);
  assert.equal(finalState.disposed, true);
  assert.equal(finalState.activeNodeCount, 0);

  const stepsAtDispose = finalState.scheduledStepsCount;
  ctx.currentTime += 0.5;
  await new Promise((r) => setTimeout(r, 45));
  assert.equal(score.getState().scheduledStepsCount, stepsAtDispose, 'No steps may schedule after dispose()');
});

test('createArea51MusicScore degrades gracefully when AudioContext is unavailable', () => {
  const score = createArea51MusicScore(null, null, null, null);
  assert.doesNotThrow(() => {
    score.setContext({ floorNum: 3, combatHeat: 0.7, bossPhase: 2, phase: 'mine' });
    score.setVolume(0.5);
    score.start();
    score.pulseRealityShift(1.0);
    score.stop();
    score.dispose();
  });
  assert.equal(score.getState().disposed, true);
});

test('synthesizeKarplusString generates deterministic, pitch-accurate, naturally decaying plucked guitar waveforms with brightness damping', () => {
  const sr = 44100;
  const dur = 1.4;
  const freqD3 = midiToHz(50); // ~146.83 Hz
  const freqA3 = midiToHz(57); // 220.0 Hz

  const strA = synthesizeKarplusString(freqD3, dur, sr, 0.65, 4242);
  const strB = synthesizeKarplusString(freqD3, dur, sr, 0.65, 4242);
  const strDiffSeed = synthesizeKarplusString(freqD3, dur, sr, 0.65, 9999);

  assert.ok(strA instanceof Float32Array, 'Must return a Float32Array');
  assert.equal(strA.length, Math.floor(dur * sr));
  assert.deepEqual(strA, strB, 'Identical arguments must synthesize bit-identical waveforms');

  let diffSum = 0;
  let maxAbs = 0;
  for (let i = 0; i < strA.length; i++) {
    assert.ok(Number.isFinite(strA[i]), `Sample ${i} must be finite`);
    const abs = Math.abs(strA[i]);
    if (abs > maxAbs) maxAbs = abs;
    diffSum += Math.abs(strA[i] - strDiffSeed[i]);
  }
  assert.ok(maxAbs > 0.5 && maxAbs <= 1.0, `Expected normalized peak in (0.5, 1.0], got ${maxAbs}`);
  assert.ok(diffSum > 10, 'Different pick-noise seeds should yield distinct micro-transients');

  // Verify natural plucked string energy decay (strong initial pluck, decayed tail)
  const rmsWindow = (buf, startSec, endSec) => {
    const s0 = Math.floor(startSec * sr);
    const s1 = Math.min(buf.length, Math.floor(endSec * sr));
    let sumSq = 0;
    for (let i = s0; i < s1; i++) sumSq += buf[i] * buf[i];
    return Math.sqrt(sumSq / Math.max(1, s1 - s0));
  };
  const earlyRms = rmsWindow(strA, 0.01, 0.16);
  const lateRms = rmsWindow(strA, 1.15, 1.35);
  assert.ok(earlyRms > 0.05, `Expected strong early pluck RMS, got ${earlyRms}`);
  assert.ok(lateRms < earlyRms * 0.45, `Expected natural string decay (${earlyRms} -> ${lateRms})`);

  // Verify fundamental pitch accuracy via autocorrelation on ringing body for both D3 and A3
  const measureAutocorrLag = (buf, expectedFreq) => {
    const expectedLag = sr / expectedFreq;
    const minLag = Math.floor(expectedLag * 0.85);
    const maxLag = Math.ceil(expectedLag * 1.15);
    const start = Math.floor(0.08 * sr);
    const winLen = Math.floor(0.18 * sr);
    let bestLag = minLag;
    let bestCorr = -Infinity;
    for (let lag = minLag; lag <= maxLag; lag++) {
      let acc = 0;
      for (let i = 0; i < winLen; i++) {
        acc += buf[start + i] * buf[start + i + lag];
      }
      if (acc > bestCorr) {
        bestCorr = acc;
        bestLag = lag;
      }
    }
    return bestLag;
  };

  const lagD3 = measureAutocorrLag(strA, freqD3);
  assert.ok(
    Math.abs(lagD3 - sr / freqD3) <= 1.5,
    `Expected D3 period ~${(sr / freqD3).toFixed(2)} samples, measured ${lagD3}`
  );

  const strA3 = synthesizeKarplusString(freqA3, dur, sr, 0.65, 1337);
  const lagA3 = measureAutocorrLag(strA3, freqA3);
  assert.ok(
    Math.abs(lagA3 - sr / freqA3) <= 1.5,
    `Expected A3 period ~${(sr / freqA3).toFixed(2)} samples, measured ${lagA3}`
  );

  // Verify brightness parameter controls high-frequency spectral energy (1-pole loop damping)
  const darkStr = synthesizeKarplusString(freqA3, 0.8, sr, 0.12, 777);
  const brightStr = synthesizeKarplusString(freqA3, 0.8, sr, 0.92, 777);
  const hfRatio = (buf) => {
    let diffEnergy = 0;
    let totalEnergy = 0;
    const s0 = Math.floor(0.03 * sr);
    const s1 = Math.floor(0.35 * sr);
    for (let i = s0 + 1; i < s1; i++) {
      const d = buf[i] - buf[i - 1];
      diffEnergy += d * d;
      totalEnergy += buf[i] * buf[i];
    }
    return diffEnergy / Math.max(1e-9, totalEnergy);
  };
  const darkHf = hfRatio(darkStr);
  const brightHf = hfRatio(brightStr);
  assert.ok(
    brightHf > darkHf * 1.4,
    `Expected brighter string (${brightHf.toFixed(4)}) to carry significantly more HF energy than dark string (${darkHf.toFixed(4)})`
  );
});

test('createArea51MusicScore wires 7.5kHz master high-cut, tape saturation, generous reverbSend, stereo 12-string Karplus plucks, and waveshaped industrial drive', async () => {
  const ctx = createMockAudioContext();
  const musicBus = ctx.createGain();
  const reverbSend = ctx.createGain();

  const score = createArea51MusicScore(ctx, musicBus, reverbSend, null);

  // Master polish checks: 7.5kHz lowpass ceiling + tape saturation shaper + generous reverbSend (0.38..0.72 * vol)
  const hasHighCut7500 = ctx.createdFilters.some((f) => f.type === 'lowpass' && f.frequency.value === 7500);
  assert.equal(hasHighCut7500, true, 'Master chain must include a 7.5kHz high-cut lowpass filter');
  assert.ok(ctx.createdWaveShapers.length >= 1, 'Master chain must include tape saturation WaveShaperNode');

  const wetSendNode = ctx.createdGains.find((g) => g.connectedTo.includes(reverbSend));
  assert.ok(wetSendNode, 'Score must wire wetSend into reverbSend');
  const expectedS1Wet = 0.38 * 0.78;
  assert.ok(
    Math.abs(wetSendNode.gain.value - expectedS1Wet) < 0.02,
    `Expected generous Stratum 1 wetSend ~${expectedS1Wet.toFixed(3)}, got ${wetSendNode.gain.value}`
  );

  // Trigger Stratum III Diablo Cathedral and verify stereo 12-string Karplus-Strong pair (8ms Haas width, zero triangle pluck oscs)
  score.setContext({ floorNum: 3, combatHeat: 0.0, phase: 'mine' });
  const beforeBufCount = ctx.createdBufferSources.length;
  const beforeOscCount = ctx.createdOscillators.length;
  score.start();
  ctx.currentTime += 0.2;
  await new Promise((r) => setTimeout(r, 35));

  const newBufSources = ctx.createdBufferSources.slice(beforeBufCount).filter((s) => s.loop === false && s.buffer);
  assert.ok(newBufSources.length >= 2, `Expected stereo 12-string Karplus-Strong pair (>=2 non-looping buffers), got ${newBufSources.length}`);
  const haasDelta = Math.abs(newBufSources[1].startTime - newBufSources[0].startTime);
  assert.ok(Math.abs(haasDelta - 0.008) < 1e-6, `Expected 8ms Haas width between 12-string pair, got ${haasDelta}`);

  const s3NewOscs = ctx.createdOscillators.slice(beforeOscCount);
  assert.equal(
    s3NewOscs.some((o) => o.type === 'triangle'),
    false,
    'Stratum III calm plucks must use genuine Karplus-Strong buffers instead of triangle oscillators'
  );

  // Switch to Stratum I industrial combat and verify asymmetric waveshaper + 260Hz cabinet mid-growl peaking EQ
  const beforeShapers = ctx.createdWaveShapers.length;
  score.setContext({ floorNum: 1, combatHeat: 0.9, phase: 'mine' });
  ctx.currentTime += 0.25;
  await new Promise((r) => setTimeout(r, 35));
  assert.ok(ctx.createdWaveShapers.length > beforeShapers, 'Stratum I industrial bass/stabs should engage WaveShaperNode saturation');
  const hasMidGrowl260 = ctx.createdFilters.some(
    (f) => f.type === 'peaking' && f.frequency.calls.some((c) => c[1] === 260)
  );
  assert.equal(hasMidGrowl260, true, 'Industrial bass/stabs should include resonant 260Hz peaking mid-growl');

  score.dispose();
  assert.equal(score.getState().activeNodeCount, 0);
});

