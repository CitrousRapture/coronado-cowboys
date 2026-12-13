import test from 'node:test';
import assert from 'node:assert/strict';

import {
  OBERHEIM_PATCH_VERSION,
  DEFAULT_OBERHEIM_PATCH,
  OBERHEIM_FACTORY_PRESETS,
  normalizeOberheimPatch,
  serializeOberheimPatch,
  parseOberheimPatch,
  computeVoiceCardOffset,
  createOberheimSynth
} from '../src/area51/area51OberheimSynth.js';

function createMockAudioParam(initial = 0) {
  const calls = [];
  return {
    value: initial,
    calls,
    setValueAtTime(v, t) {
      assert.ok(Number.isFinite(v), `setValueAtTime value must be finite, got ${v}`);
      assert.ok(Number.isFinite(t), `setValueAtTime time must be finite, got ${t}`);
      this.value = v;
      calls.push(['setValueAtTime', v, t]);
    },
    linearRampToValueAtTime(v, t) {
      assert.ok(Number.isFinite(v), `linearRamp value must be finite, got ${v}`);
      this.value = v;
      calls.push(['linearRampToValueAtTime', v, t]);
    },
    exponentialRampToValueAtTime(v, t) {
      assert.ok(Number.isFinite(v) && v > 0, `exponentialRamp value must be > 0, got ${v}`);
      this.value = v;
      calls.push(['exponentialRampToValueAtTime', v, t]);
    },
    setTargetAtTime(v, t, tc) {
      assert.ok(Number.isFinite(v), `setTargetAtTime value must be finite, got ${v}`);
      assert.ok(Number.isFinite(tc) && tc > 0, `setTargetAtTime tc must be > 0, got ${tc}`);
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
  const createdDelays = [];
  const createdBuffers = [];

  function attachNodeMethods(node) {
    node.connectedTo = [];
    node.disconnected = false;
    node.connect = (target) => {
      node.connectedTo.push(target);
      return target;
    };
    node.disconnect = () => {
      node.disconnected = true;
    };
    return node;
  }

  const ctx = {
    currentTime: 0,
    sampleRate: 44100,
    destination: attachNodeMethods({ kind: 'destination' }),
    createdOscillators,
    createdBufferSources,
    createdFilters,
    createdGains,
    createdWaveShapers,
    createdPanners,
    createdDelays,
    createdBuffers,

    createBuffer(channels, length, sampleRate) {
      const chData = Array.from({ length: Math.max(1, channels) }, () => new Float32Array(length));
      const buf = {
        numberOfChannels: channels,
        length,
        sampleRate,
        duration: length / sampleRate,
        getChannelData(idx = 0) {
          return chData[idx] || chData[0];
        }
      };
      createdBuffers.push(buf);
      return buf;
    },
    createGain() {
      const node = attachNodeMethods({
        kind: 'gain',
        gain: createMockAudioParam(1)
      });
      createdGains.push(node);
      return node;
    },
    createBiquadFilter() {
      const node = attachNodeMethods({
        kind: 'biquad',
        type: 'lowpass',
        frequency: createMockAudioParam(1000),
        Q: createMockAudioParam(1),
        detune: createMockAudioParam(0),
        gain: createMockAudioParam(0)
      });
      createdFilters.push(node);
      return node;
    },
    createOscillator() {
      const node = attachNodeMethods({
        kind: 'oscillator',
        type: 'sine',
        frequency: createMockAudioParam(440),
        detune: createMockAudioParam(0),
        started: false,
        stopped: false,
        startTime: null,
        stopTime: null,
        start(t = 0) {
          this.started = true;
          this.startTime = t;
        },
        stop(t = 0) {
          this.stopped = true;
          this.stopTime = t;
        }
      });
      createdOscillators.push(node);
      return node;
    },
    createBufferSource() {
      const node = attachNodeMethods({
        kind: 'bufferSource',
        buffer: null,
        loop: false,
        playbackRate: createMockAudioParam(1),
        started: false,
        stopped: false,
        startTime: null,
        stopTime: null,
        start(t = 0) {
          this.started = true;
          this.startTime = t;
        },
        stop(t = 0) {
          this.stopped = true;
          this.stopTime = t;
        }
      });
      createdBufferSources.push(node);
      return node;
    },
    createWaveShaper() {
      const node = attachNodeMethods({
        kind: 'waveShaper',
        curve: null,
        oversample: 'none'
      });
      createdWaveShapers.push(node);
      return node;
    },
    createStereoPanner() {
      const node = attachNodeMethods({
        kind: 'stereoPanner',
        pan: createMockAudioParam(0)
      });
      createdPanners.push(node);
      return node;
    },
    createDelay(maxDelayTime = 1) {
      const node = attachNodeMethods({
        kind: 'delay',
        maxDelayTime,
        delayTime: createMockAudioParam(0)
      });
      createdDelays.push(node);
      return node;
    }
  };

  return ctx;
}

test('DEFAULT_OBERHEIM_PATCH and OBERHEIM_PATCH_VERSION match canonical schema', () => {
  assert.equal(OBERHEIM_PATCH_VERSION, 1);
  assert.ok(Object.isFrozen(DEFAULT_OBERHEIM_PATCH));
  assert.equal(DEFAULT_OBERHEIM_PATCH.version, 1);
  assert.equal(DEFAULT_OBERHEIM_PATCH.name, 'OB-8 Cheyenne Brass');
  assert.equal(DEFAULT_OBERHEIM_PATCH.targetSlot, 'score_pad');
  assert.equal(DEFAULT_OBERHEIM_PATCH.filterMode, 'lp12');
  assert.equal(DEFAULT_OBERHEIM_PATCH.cutoffHz, 1150);
  assert.equal(DEFAULT_OBERHEIM_PATCH.unison, false);
  assert.deepStrictEqual(normalizeOberheimPatch(DEFAULT_OBERHEIM_PATCH), DEFAULT_OBERHEIM_PATCH);
});

test('all 8 OBERHEIM_FACTORY_PRESETS normalize identically to themselves and have distinct sonic profiles', () => {
  assert.ok(Object.isFrozen(OBERHEIM_FACTORY_PRESETS));
  assert.equal(OBERHEIM_FACTORY_PRESETS.length, 8);

  const expectedNames = [
    'OB-8 Cheyenne Brass',
    'Matrix-12 Abyssal Pad',
    'SEM Descent Acid Bass',
    'OB-Xa S-4 Gravity Drone',
    'Xpander Alien X-Mod Bell',
    'Groom Lake 1986 Poly',
    'Malakor Sub-Horn',
    'Ossuary Hollow Strings'
  ];

  const actualNames = OBERHEIM_FACTORY_PRESETS.map((p) => p.name);
  assert.deepStrictEqual(actualNames, expectedNames);

  for (const preset of OBERHEIM_FACTORY_PRESETS) {
    assert.ok(Object.isFrozen(preset), `preset ${preset.name} must be frozen`);
    assert.ok(!preset.name.includes('\u2014'), `preset name must not contain em dash: ${preset.name}`);
    if (preset.description) {
      assert.ok(
        !preset.description.includes('\u2014'),
        `preset description must not contain em dash: ${preset.name}`
      );
    }
    assert.deepStrictEqual(normalizeOberheimPatch(preset), preset);
  }

  // Verify every pair of presets has a clearly distinct sonic signature
  const sonicKeys = [
    'vco1Wave',
    'vco1Oct',
    'vco2Wave',
    'vco2Semi',
    'xMod',
    'subLevel',
    'filterMode',
    'cutoffHz',
    'resonance',
    'filterEnvAmt',
    'filterDrive',
    'aAtk',
    'lfoWave',
    'lfoToPwm',
    'unison'
  ];

  for (let i = 0; i < OBERHEIM_FACTORY_PRESETS.length; i++) {
    for (let j = i + 1; j < OBERHEIM_FACTORY_PRESETS.length; j++) {
      const a = OBERHEIM_FACTORY_PRESETS[i];
      const b = OBERHEIM_FACTORY_PRESETS[j];
      let diffs = 0;
      for (const k of sonicKeys) {
        if (a[k] !== b[k]) diffs++;
      }
      assert.ok(
        diffs >= 4,
        `Presets "${a.name}" and "${b.name}" should differ across at least 4 sonic params, got ${diffs}`
      );
    }
  }

  // Verify variety across slots, filter modes, unison, and LFO waves
  const slots = new Set(OBERHEIM_FACTORY_PRESETS.map((p) => p.targetSlot));
  const filterModes = new Set(OBERHEIM_FACTORY_PRESETS.map((p) => p.filterMode));
  const lfoWaves = new Set(OBERHEIM_FACTORY_PRESETS.map((p) => p.lfoWave));
  assert.ok(slots.has('score_pad') && slots.has('score_bass') && slots.has('drone') && slots.has('weapon'));
  assert.ok(filterModes.has('lp12') && filterModes.has('lp24') && filterModes.has('bp12') && filterModes.has('hp12'));
  assert.ok(lfoWaves.has('sh'));
  assert.ok(OBERHEIM_FACTORY_PRESETS.some((p) => p.unison === true));
  assert.ok(OBERHEIM_FACTORY_PRESETS.some((p) => p.filterEnvAmt < 0));
});

test('normalizeOberheimPatch clamps out-of-range values and rejects invalid enums safely', () => {
  const dirty = {
    version: 999,
    name: '   ',
    targetSlot: 'laser_banana',
    vco1Wave: 'sine_invalid',
    vco1Oct: 9.7,
    vco1Pw: 0.001,
    vco2Wave: 'noise_invalid',
    vco2Semi: -99,
    vco2Detune: 250,
    oscMix: -5,
    xMod: 42,
    subLevel: Number.NaN,
    noiseLevel: Infinity,
    filterMode: 'comb64',
    cutoffHz: 999999,
    resonance: 1.5,
    filterEnvAmt: -9.5,
    keyTrack: -0.4,
    filterDrive: 8,
    fAtk: 0,
    fDec: -1,
    fSus: 4,
    fRel: 100,
    aAtk: 'not-a-number',
    aDec: null,
    aSus: undefined,
    aRel: -5,
    lfoWave: 'chaos',
    lfoRateHz: 1000,
    lfoToPitch: -1,
    lfoToFilter: 2,
    lfoToPwm: Number.NaN,
    lfoToXMod: 3,
    voiceSpread: 9,
    analogDrift: -2,
    unison: 'true',
    unisonDetune: 120,
    glideMs: 9999,
    reverbSend: -0.5,
    gain: 5
  };

  const norm = normalizeOberheimPatch(dirty);

  assert.equal(norm.version, OBERHEIM_PATCH_VERSION);
  assert.equal(norm.name, DEFAULT_OBERHEIM_PATCH.name);
  assert.equal(norm.targetSlot, DEFAULT_OBERHEIM_PATCH.targetSlot);
  assert.equal(norm.vco1Wave, DEFAULT_OBERHEIM_PATCH.vco1Wave);
  assert.equal(norm.vco1Oct, 2);
  assert.equal(norm.vco1Pw, 0.08);
  assert.equal(norm.vco2Wave, DEFAULT_OBERHEIM_PATCH.vco2Wave);
  assert.equal(norm.vco2Semi, -24);
  assert.equal(norm.vco2Detune, 50);
  assert.equal(norm.oscMix, 0);
  assert.equal(norm.xMod, 1);
  assert.equal(norm.subLevel, DEFAULT_OBERHEIM_PATCH.subLevel);
  assert.equal(norm.noiseLevel, DEFAULT_OBERHEIM_PATCH.noiseLevel);
  assert.equal(norm.filterMode, DEFAULT_OBERHEIM_PATCH.filterMode);
  assert.equal(norm.cutoffHz, 16000);
  assert.equal(norm.resonance, 0.96);
  assert.equal(norm.filterEnvAmt, -1);
  assert.equal(norm.keyTrack, 0);
  assert.equal(norm.filterDrive, 1);
  assert.equal(norm.fAtk, 0.002);
  assert.equal(norm.fDec, 0.005);
  assert.equal(norm.fSus, 1);
  assert.equal(norm.fRel, 12);
  assert.equal(norm.aAtk, DEFAULT_OBERHEIM_PATCH.aAtk);
  assert.equal(norm.aDec, DEFAULT_OBERHEIM_PATCH.aDec);
  assert.equal(norm.aSus, DEFAULT_OBERHEIM_PATCH.aSus);
  assert.equal(norm.aRel, 0.005);
  assert.equal(norm.lfoWave, DEFAULT_OBERHEIM_PATCH.lfoWave);
  assert.equal(norm.lfoRateHz, 24);
  assert.equal(norm.lfoToPitch, 0);
  assert.equal(norm.lfoToFilter, 1);
  assert.equal(norm.lfoToPwm, DEFAULT_OBERHEIM_PATCH.lfoToPwm);
  assert.equal(norm.lfoToXMod, 1);
  assert.equal(norm.voiceSpread, 1);
  assert.equal(norm.analogDrift, 0);
  assert.equal(norm.unison, true);
  assert.equal(norm.unisonDetune, 50);
  assert.equal(norm.glideMs, 400);
  assert.equal(norm.reverbSend, 0);
  assert.equal(norm.gain, 1);

  for (const [k, v] of Object.entries(norm)) {
    if (typeof v === 'number') {
      assert.ok(Number.isFinite(v), `field ${k} must be finite`);
    }
  }

  // Null / primitive inputs safely normalize to default
  assert.deepStrictEqual(normalizeOberheimPatch(null), DEFAULT_OBERHEIM_PATCH);
  assert.deepStrictEqual(normalizeOberheimPatch(undefined), DEFAULT_OBERHEIM_PATCH);
  assert.deepStrictEqual(normalizeOberheimPatch('bad'), DEFAULT_OBERHEIM_PATCH);
});

test('serializeOberheimPatch and parseOberheimPatch round-trip cleanly and reject invalid JSON', () => {
  for (const preset of OBERHEIM_FACTORY_PRESETS) {
    const json = serializeOberheimPatch(preset);
    assert.ok(json.includes('\n'), 'serialized JSON should be pretty-printed');
    const parsed = parseOberheimPatch(json);
    assert.equal(parsed.ok, true);
    assert.deepStrictEqual(parsed.patch, preset);
  }

  // Partial object input succeeds and fills defaults
  const partialRes = parseOberheimPatch({ name: 'Custom Lead', cutoffHz: 2400, filterMode: 'notch' });
  assert.equal(partialRes.ok, true);
  assert.equal(partialRes.patch.name, 'Custom Lead');
  assert.equal(partialRes.patch.cutoffHz, 2400);
  assert.equal(partialRes.patch.filterMode, 'notch');
  assert.equal(partialRes.patch.vco1Wave, DEFAULT_OBERHEIM_PATCH.vco1Wave);

  // Malformed or invalid inputs return { ok: false, error }
  const badInputs = [
    '{not valid json',
    '',
    '   ',
    '[]',
    '42',
    '"hello"',
    'null',
    null,
    undefined,
    [],
    123,
    { version: -1 }
  ];
  for (const bad of badInputs) {
    const res = parseOberheimPatch(bad);
    assert.equal(res.ok, false, `expected failure for input ${JSON.stringify(bad)}`);
    assert.equal(typeof res.error, 'string');
    assert.ok(res.error.length > 0);
  }
});

test('computeVoiceCardOffset alternates stereo pan across cards 0..7 and scales drift monotonically', () => {
  // Zero spread and zero drift produce exact neutral card values
  for (let i = 0; i < 8; i++) {
    const neutral = computeVoiceCardOffset(i, 0, 0, 1986);
    assert.equal(neutral.pan, 0);
    assert.equal(neutral.driftCents, 0);
    assert.equal(neutral.cutoffMul, 1);
  }

  // Alternating L/R pan across voice cards 0..7
  const pans = [];
  for (let i = 0; i < 8; i++) {
    const off = computeVoiceCardOffset(i, 0.85, 0.5, 1986);
    pans.push(off.pan);
    if (i % 2 === 0) {
      assert.ok(off.pan < 0, `even card ${i} should pan left (< 0), got ${off.pan}`);
    } else {
      assert.ok(off.pan > 0, `odd card ${i} should pan right (> 0), got ${off.pan}`);
    }
    assert.ok(off.pan >= -1 && off.pan <= 1);
  }
  // Card wraparound modulo 8 matches card 0
  assert.deepStrictEqual(
    computeVoiceCardOffset(8, 0.85, 0.5, 1986),
    computeVoiceCardOffset(0, 0.85, 0.5, 1986)
  );

  // Monotonic scaling with analogDrift across all 8 cards
  const driftLevels = [0, 0.25, 0.5, 0.75, 1.0];
  for (let card = 0; card < 8; card++) {
    let prevPitchMag = -1;
    let prevCutoffMag = -1;
    for (const drift of driftLevels) {
      const off = computeVoiceCardOffset(card, 0.7, drift, 1986);
      const pitchMag = Math.abs(off.driftCents);
      const cutoffMag = Math.abs(off.cutoffMul - 1);
      assert.ok(
        pitchMag > prevPitchMag,
        `card ${card} driftCents magnitude should grow monotonically at drift=${drift}`
      );
      assert.ok(
        cutoffMag > prevCutoffMag,
        `card ${card} cutoffMul deviation should grow monotonically at drift=${drift}`
      );
      prevPitchMag = pitchMag;
      prevCutoffMag = cutoffMag;
    }
  }
});

test('createOberheimSynth polyphonic, PWM, Unison, filter modes, playChord, allNotesOff, and dispose smoke test', () => {
  const ctx = createMockAudioContext();
  const dryDest = ctx.createGain();
  const wetDest = ctx.createGain();

  const synth = createOberheimSynth(ctx, dryDest, wetDest);
  assert.deepStrictEqual(synth.getPatch(), DEFAULT_OBERHEIM_PATCH);

  // 1. Trigger polyphonic notes including voice stealing past 8 voices
  const tokens = [];
  for (let i = 0; i < 10; i++) {
    const tok = synth.noteOn(48 + i, 0.82);
    assert.equal(typeof tok, 'number');
    tokens.push(tok);
  }
  assert.ok(ctx.createdOscillators.length >= 20, 'should spawn VCO1/VCO2/Sub oscillators');
  assert.ok(ctx.createdFilters.length >= 20, 'should create dual-stage BiquadFilter pairs per voice');
  assert.ok(ctx.createdPanners.length >= 10, 'should create hardware voice-card StereoPanner nodes');
  assert.ok(ctx.createdWaveShapers.length >= 10, 'should create pre-filter analog drive WaveShapers');

  // 2. Switch filter modes live across lp12, lp24, bp12, hp12, notch
  const modes = [
    ['lp12', 'lowpass', 'allpass'],
    ['lp24', 'lowpass', 'lowpass'],
    ['bp12', 'bandpass', 'allpass'],
    ['hp12', 'highpass', 'allpass'],
    ['notch', 'notch', 'allpass']
  ];
  for (const [mode, expected1, expected2] of modes) {
    const updated = synth.setPatch({ filterMode: mode, cutoffHz: 1400, resonance: 0.45 });
    assert.equal(updated.filterMode, mode);
    const filterCountBefore = ctx.createdFilters.length;
    synth.noteOn(60, 0.8);
    const newFilters = ctx.createdFilters.slice(filterCountBefore);
    assert.equal(newFilters.length, 2);
    assert.equal(newFilters[0].type, expected1);
    assert.equal(newFilters[1].type, expected2);
    synth.noteOff(60);
  }

  // 3. Test PWM ('pulse' wave uses DelayNode) and Sample-and-Hold LFO ('sh')
  const delaysBefore = ctx.createdDelays.length;
  const loadedBell = synth.loadPreset('Xpander Alien X-Mod Bell');
  assert.equal(loadedBell.name, 'Xpander Alien X-Mod Bell');
  assert.equal(loadedBell.lfoWave, 'sh');

  const loadedPoly = synth.loadPreset(5); // Groom Lake 1986 Poly (dual pulse PWM)
  assert.equal(loadedPoly.name, 'Groom Lake 1986 Poly');
  assert.equal(loadedPoly.vco1Wave, 'pulse');
  assert.equal(loadedPoly.vco2Wave, 'pulse');
  synth.noteOn(64, 0.85);
  assert.ok(
    ctx.createdDelays.length >= delaysBefore + 2,
    'pulse waveform should construct dual-saw DelayNode PWM topology'
  );
  synth.setPatch({ vco1Pw: 0.25, lfoToPwm: 0.75 });
  synth.noteOff(64);

  // Invalid preset lookup returns null safely
  assert.equal(synth.loadPreset('Nonexistent Preset'), null);
  assert.equal(synth.loadPreset(99), null);

  // 4. Test Unison mode (stacks 4 voice cards per note!)
  const unisonPreset = synth.loadPreset('Malakor Sub-Horn');
  assert.equal(unisonPreset.unison, true);
  const pannersBeforeUnison = ctx.createdPanners.length;
  const unisonTok = synth.noteOn(38, 0.9);
  assert.equal(typeof unisonTok, 'number');
  const unisonPanners = ctx.createdPanners.slice(pannersBeforeUnison);
  assert.equal(unisonPanners.length, 4, 'Unison mode must allocate 4 stacked voice cards');
  // Verify balanced left and right stereo spread across the 4 stacked unison cards
  const leftCount = unisonPanners.filter((p) => p.pan.value < 0).length;
  const rightCount = unisonPanners.filter((p) => p.pan.value > 0).length;
  assert.equal(leftCount, 2);
  assert.equal(rightCount, 2);

  // Trigger additional Unison notes to exercise Unison voice stealing without error
  synth.noteOn(41, 0.85);
  synth.noteOn(45, 0.85);
  synth.noteOff(38);
  synth.noteOff(41);
  synth.noteOff(45);

  // 5. Test playChord and allNotesOff
  synth.loadPreset(0);
  const chordTokens = synth.playChord([48, 55, 60, 64], 1.2, 0.8);
  assert.equal(chordTokens.length, 4);
  synth.allNotesOff();

  // 6. Test dispose cleans up cleanly and subsequent calls are safe no-ops
  synth.dispose();
  assert.equal(synth.noteOn(60, 0.8), null);
  assert.doesNotThrow(() => synth.noteOff(60));
  assert.doesNotThrow(() => synth.allNotesOff());
  assert.deepStrictEqual(synth.playChord([60, 64], 0.5, 0.8), []);
  assert.doesNotThrow(() => synth.dispose());
});
