import test from 'node:test';
import assert from 'node:assert/strict';

import { createAudioManager } from '../src/audio/audioManager.js';

function createMockAudioContext() {
  const oscillators = [];
  const filters = [];
  const bufferSources = [];
  const waveShapers = [];

  function makeParam(initial = 0) {
    const events = [];
    return {
      value: initial,
      events,
      setValueAtTime(v, t) {
        this.value = v;
        events.push({ op: 'set', v, t });
      },
      linearRampToValueAtTime(v, t) {
        this.value = v;
        events.push({ op: 'linear', v, t });
      },
      exponentialRampToValueAtTime(v, t) {
        this.value = v;
        events.push({ op: 'exp', v, t });
      },
      setTargetAtTime(v, t, tc) {
        this.value = v;
        events.push({ op: 'target', v, t, tc });
      }
    };
  }

  function makeConnectable(extra = {}) {
    return {
      connections: [],
      connect(dest) {
        this.connections.push(dest);
        return dest;
      },
      ...extra
    };
  }

  class MockAudioContext {
    constructor() {
      this.currentTime = 10.0;
      this.sampleRate = 44100;
      this.state = 'running';
      this.destination = makeConnectable({ kind: 'destination' });
    }
    resume() {
      this.state = 'running';
      return Promise.resolve();
    }
    createDynamicsCompressor() {
      return makeConnectable({
        threshold: makeParam(-24),
        knee: makeParam(30),
        ratio: makeParam(12),
        attack: makeParam(0.003),
        release: makeParam(0.25)
      });
    }
    createGain() {
      return makeConnectable({ gain: makeParam(1) });
    }
    createWaveShaper() {
      const ws = makeConnectable({ curve: null, oversample: 'none' });
      waveShapers.push(ws);
      return ws;
    }
    createConvolver() {
      return makeConnectable({ buffer: null });
    }
    createBuffer(channels, length, sampleRate) {
      const data = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        sampleRate,
        duration: length / sampleRate,
        getChannelData(ch) { return data[ch]; }
      };
    }
    createOscillator() {
      const osc = makeConnectable({
        type: 'sine',
        frequency: makeParam(440),
        startedAt: null,
        stoppedAt: null,
        start(t = 0) { this.startedAt = t; },
        stop(t = 0) { this.stoppedAt = t; }
      });
      oscillators.push(osc);
      return osc;
    }
    createBiquadFilter() {
      const f = makeConnectable({
        type: 'lowpass',
        frequency: makeParam(350),
        Q: makeParam(1)
      });
      filters.push(f);
      return f;
    }
    createBufferSource() {
      const src = makeConnectable({
        buffer: null,
        loop: false,
        startedAt: null,
        stoppedAt: null,
        start(t = 0) { this.startedAt = t; },
        stop(t = 0) { this.stoppedAt = t; }
      });
      bufferSources.push(src);
      return src;
    }
  }

  return { MockAudioContext, oscillators, filters, bufferSources, waveShapers };
}

test('createAudioManager exposes combat audio synth contract and runs safely headless in Node', () => {
  assert.equal(typeof globalThis.window, 'undefined');
  const audio = createAudioManager({ bgmElement: null });

  const requiredMethods = [
    'explode',
    'sonicBoom',
    'wingCrunch',
    'rwrLockWarn',
    'ricochet',
    'afterburnerPulse'
  ];

  for (const name of requiredMethods) {
    assert.equal(typeof audio[name], 'function', `Expected audio.${name} to be a function`);
  }

  assert.doesNotThrow(() => {
    audio.explode(false);
    audio.explode(true);
    audio.sonicBoom();
    audio.sonicBoom(); // cooldown path
    audio.wingCrunch(false);
    audio.wingCrunch(true);
    audio.rwrLockWarn(0);
    audio.rwrLockWarn(0.5);
    audio.rwrLockWarn(1.0);
    audio.rwrLockWarn(Number.NaN);
    audio.ricochet();
    audio.afterburnerPulse();

    // Also verify muted state returns cleanly
    audio.setMuted(true);
    audio.explode(true);
    audio.sonicBoom();
    audio.wingCrunch(true);
    audio.rwrLockWarn(1.0);
    audio.ricochet();
    audio.afterburnerPulse();
  });
});

test('upgraded explode, sonicBoom, wingCrunch, and rwrLockWarn synthesize expected arcade layers and rate-limits', () => {
  const { MockAudioContext, oscillators, filters, bufferSources } = createMockAudioContext();
  const prevWindow = globalThis.window;
  globalThis.window = { AudioContext: MockAudioContext };

  try {
    const audio = createAudioManager({ bgmElement: null });

    // 1. Upgraded explode(false) & explode(true): 45Hz -> 24Hz sub-bass drop + 1.4-2.6kHz bandpass crackle
    audio.explode(false);
    const smallSub45 = oscillators.find((o) =>
      o.type === 'sine' &&
      o.frequency.events.some((e) => e.op === 'set' && e.v === 45) &&
      o.frequency.events.some((e) => e.op === 'exp' && e.v === 24)
    );
    assert.ok(smallSub45, 'explode(false) should layer a 45Hz -> 24Hz sub-bass sine pitch-drop thump');

    const smallDebrisBp = filters.find((f) =>
      f.type === 'bandpass' &&
      f.frequency.events.some((e) => e.op === 'set' && e.v >= 1400 && e.v <= 2600) &&
      f.frequency.events.some((e) => e.op === 'exp' && e.v >= 1400 && e.v <= 2600)
    );
    assert.ok(smallDebrisBp, 'explode(false) should layer a 1.4-2.6kHz bandpass metallic debris crackle');

    const oscBeforeBig = oscillators.length;
    audio.explode(true);
    const bigSub45 = oscillators.slice(oscBeforeBig).find((o) =>
      o.type === 'sine' &&
      o.frequency.events.some((e) => e.op === 'set' && e.v === 45) &&
      o.frequency.events.some((e) => e.op === 'exp' && e.v === 24)
    );
    assert.ok(bigSub45, 'explode(true) should layer a 45Hz -> 24Hz sub-bass sine pitch-drop thump');
    assert.ok(
      (bigSub45.stoppedAt - bigSub45.startedAt) > (smallSub45.stoppedAt - smallSub45.startedAt),
      'explode(true) sub-bass thump should be longer than explode(false)'
    );

    // 2. sonicBoom(): double N-wave 95Hz -> 34Hz pops (~45ms apart) + 420 -> 1400 -> 320Hz wash + 450ms cooldown
    const oscBeforeBoom = oscillators.length;
    const filtBeforeBoom = filters.length;
    audio.sonicBoom();
    const boomOscs = oscillators.slice(oscBeforeBoom);
    const boomNWaveSines = boomOscs.filter((o) =>
      o.type === 'sine' &&
      o.frequency.events.some((e) => e.op === 'set' && e.v === 95) &&
      o.frequency.events.some((e) => e.op === 'exp' && e.v === 34)
    );
    assert.equal(boomNWaveSines.length, 2, 'sonicBoom should schedule two 95Hz -> 34Hz N-wave sine punch drops');
    const gapSec = boomNWaveSines[1].startedAt - boomNWaveSines[0].startedAt;
    assert.ok(Math.abs(gapSec - 0.045) < 0.005, `Expected ~45ms N-wave spacing, got ${gapSec}s`);

    const boomWashFilter = filters.slice(filtBeforeBoom).find((f) =>
      f.type === 'bandpass' &&
      f.frequency.events.some((e) => e.op === 'set' && e.v === 420) &&
      f.frequency.events.some((e) => e.op === 'exp' && e.v === 1400) &&
      f.frequency.events.some((e) => e.op === 'exp' && e.v === 320)
    );
    assert.ok(boomWashFilter, 'sonicBoom should sweep bandpass jet turbine wash 420Hz -> 1400Hz -> 320Hz');

    // Immediate repeat should be suppressed by 450ms anti-spam cooldown
    const oscAfterBoom1 = oscillators.length;
    const srcAfterBoom1 = bufferSources.length;
    audio.sonicBoom();
    assert.equal(oscillators.length, oscAfterBoom1, 'sonicBoom cooldown should suppress immediate repeat oscillators');
    assert.equal(bufferSources.length, srcAfterBoom1, 'sonicBoom cooldown should suppress immediate repeat noise');

    // 3. wingCrunch(false) vs wingCrunch(true)
    const oscBeforeCrunch = oscillators.length;
    const srcBeforeCrunch = bufferSources.length;
    audio.wingCrunch(false);
    const lightOscs = oscillators.slice(oscBeforeCrunch);
    const lightSrcs = bufferSources.slice(srcBeforeCrunch);
    assert.ok(
      lightOscs.some((o) => o.type === 'sine' && o.frequency.events.some((e) => e.v === 110) && o.frequency.events.some((e) => e.v === 42)),
      'wingCrunch should include a 110Hz -> 42Hz hull thud'
    );
    assert.ok(lightOscs.some((o) => o.type === 'sawtooth'), 'wingCrunch should include a sawtooth shear chirp');
    assert.ok(lightOscs.some((o) => o.type === 'square'), 'wingCrunch should include a square shear chirp');
    assert.ok(lightSrcs.length >= 1, 'wingCrunch should include a metallic scrape noise burst');

    const oscBeforeHeavy = oscillators.length;
    const srcBeforeHeavy = bufferSources.length;
    audio.wingCrunch(true);
    assert.ok(oscillators.length - oscBeforeHeavy > lightOscs.length, 'wingCrunch(true) should add heavier structural impact layers');
    assert.ok(bufferSources.length - srcBeforeHeavy > lightSrcs.length, 'wingCrunch(true) should add heavier scrape crunch');

    // 4. rwrLockWarn(urgency): scales 1480Hz -> 2150Hz and rate-limits rapid frame calls
    const oscBeforeRwr0 = oscillators.length;
    audio.rwrLockWarn(0);
    const rwr0Oscs = oscillators.slice(oscBeforeRwr0);
    assert.ok(rwr0Oscs.some((o) => o.type === 'square' && o.frequency.events.some((e) => e.op === 'set' && Math.abs(e.v - 1480) < 1)));
    assert.ok(rwr0Oscs.some((o) => o.type === 'triangle'));

    // Immediate next-frame call must be rate-limited
    const oscAfterRwr0 = oscillators.length;
    audio.rwrLockWarn(1);
    assert.equal(oscillators.length, oscAfterRwr0, 'rwrLockWarn should rate-limit back-to-back calls');

    // Clear cooldown to test urgency = 1.0 pitch scaling at 2150Hz
    delete audio._sfxCd.rwrLockWarn;
    const oscBeforeRwr1 = oscillators.length;
    audio.rwrLockWarn(1.0);
    const rwr1Oscs = oscillators.slice(oscBeforeRwr1);
    assert.ok(rwr1Oscs.some((o) => o.type === 'square' && o.frequency.events.some((e) => e.op === 'set' && Math.abs(e.v - 2150) < 1)));

    // 4b. Realistic ricochet(): steel impact ping + FM/AM tumbling Doppler whine + spark/air noise + 95ms throttle
    const oscBeforeRic = oscillators.length;
    const filtBeforeRic = filters.length;
    const srcBeforeRic = bufferSources.length;
    audio.ricochet();
    const ricOscs = oscillators.slice(oscBeforeRic);
    const ricFilts = filters.slice(filtBeforeRic);
    const ricSrcs = bufferSources.slice(srcBeforeRic);
    assert.ok(ricOscs.length >= 6, `ricochet should layer steel ping modes, whine carrier/overtone, and tumble LFO (got ${ricOscs.length})`);
    assert.ok(ricOscs.some((o) => o.type === 'sawtooth'), 'ricochet should include a metallic overtone partial');
    assert.ok(
      ricOscs.some((o) => o.type === 'sine' && o.frequency.events.some((e) => e.op === 'set' && e.v >= 35 && e.v <= 62)),
      'ricochet should include a 36..60Hz tumbling spin LFO'
    );
    assert.ok(ricFilts.filter((f) => f.type === 'bandpass').length >= 3, 'ricochet should bandpass-shape spark crack, whine, and air whiz');
    assert.ok(ricSrcs.length >= 2, 'ricochet should layer spark-crack and receding air-whiz noise bursts');

    const oscAfterRic = oscillators.length;
    audio.ricochet();
    assert.equal(oscillators.length, oscAfterRic, 'ricochet should rate-limit immediate back-to-back calls');

    // 5. Muted mode schedules zero nodes
    audio.setMuted(true);
    delete audio._sfxCd.sonicBoom;
    delete audio._sfxCd.wingCrunchHeavy;
    delete audio._sfxCd.rwrLockWarn;
    delete audio._sfxCd.ricochet;
    const oscBeforeMute = oscillators.length;
    const srcBeforeMute = bufferSources.length;
    audio.explode(true);
    audio.sonicBoom();
    audio.wingCrunch(true);
    audio.rwrLockWarn(1.0);
    audio.ricochet();
    assert.equal(oscillators.length, oscBeforeMute, 'Muted audio must not schedule oscillators');
    assert.equal(bufferSources.length, srcBeforeMute, 'Muted audio must not schedule buffer sources');
  } finally {
    if (prevWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = prevWindow;
    }
  }
});

test('continuous setAfterburner builds seamless multi-layer voice once, modulates without node spam, and respects owner + mute', () => {
  const { MockAudioContext, oscillators, filters, bufferSources } = createMockAudioContext();
  const prevWindow = globalThis.window;
  globalThis.window = { AudioContext: MockAudioContext };

  try {
    const audio = createAudioManager({ bgmElement: null });
    assert.equal(typeof audio.setAfterburner, 'function');
    assert.equal(typeof audio.stopAfterburner, 'function');
    assert.equal(audio.isAfterburnerActive(), false);

    // First engage creates continuous jet layers + ignition transient
    audio.setAfterburner(true, { owner: 'flight', aircraftId: 'f14', plane: 0, gLoad: 0.2, speedNorm: 0.8, fuelRatio: 0.9 });
    assert.equal(audio.isAfterburnerActive(), true);
    const oscAfterStart = oscillators.length;
    const srcAfterStart = bufferSources.length;
    const filtAfterStart = filters.length;
    assert.ok(srcAfterStart >= 4, `Expected continuous brown/pink/white + ignition sources, got ${srcAfterStart}`);
    assert.ok(oscAfterStart >= 5, `Expected twin-spool turbine + turbulence LFO + soft ignition oscillators, got ${oscAfterStart}`);
    assert.ok(filtAfterStart >= 5, `Expected core/crackle/air/turbine filters, got ${filtAfterStart}`);

    // Holding afterburner for 20 consecutive frames must NOT spawn new oscillators or buffer sources
    for (let i = 0; i < 20; i++) {
      audio.setAfterburner(true, {
        owner: 'flight',
        aircraftId: 'f14',
        plane: i % 2,
        gLoad: (i % 5) * 0.2,
        speedNorm: 0.9,
        fuelRatio: 1 - i * 0.04
      });
    }
    assert.equal(oscillators.length, oscAfterStart, 'Continuous burn frames must modulate existing nodes instead of spawning new oscillators');
    assert.equal(bufferSources.length, srcAfterStart, 'Continuous burn frames must modulate existing nodes instead of spawning new noise bursts');

    // Different owner cannot accidentally turn off flight afterburner
    audio.setAfterburner(false, { owner: 'pit' });
    assert.equal(audio.isAfterburnerActive(), true, 'Different owner false call should not cut off active owner');

    // Same owner cleanly spools down afterburner
    audio.setAfterburner(false, { owner: 'flight' });
    assert.equal(audio.isAfterburnerActive(), false);

    // Mute immediately kills afterburner and prevents re-engagement
    audio.setAfterburner(true, { owner: 'pit', aircraftId: 'sr71', plane: 1 });
    assert.equal(audio.isAfterburnerActive(), true);
    audio.setMuted(true);
    assert.equal(audio.isAfterburnerActive(), false);
    const srcWhileMuted = bufferSources.length;
    audio.setAfterburner(true, { owner: 'pit', aircraftId: 'sr71', plane: 1 });
    assert.equal(audio.isAfterburnerActive(), false);
    assert.equal(bufferSources.length, srcWhileMuted, 'Muted setAfterburner must not create nodes');
    audio.stopAfterburner(true);
  } finally {
    if (prevWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = prevWindow;
    }
  }
});

test('turboprop setAfterburner synthesizes twin (e2c) and quad (ac130) Allison T56 blade-pass thrum with clean lifecycle and zero-DC shaper', () => {
  const { MockAudioContext, oscillators, filters, bufferSources, waveShapers } = createMockAudioContext();
  const prevWindow = globalThis.window;
  globalThis.window = { AudioContext: MockAudioContext };

  try {
    const audio = createAudioManager({ bgmElement: null });

    // 1. E-2C Twin Allison T56 engage
    audio.setAfterburner(true, {
      owner: 'flight',
      aircraftId: 'e2c',
      plane: 0,
      gLoad: 0.1,
      speedNorm: 0.5,
      fuelRatio: 1.0,
      overdrive: false
    });
    assert.equal(audio.isAfterburnerActive(), true);

    const e2cOscStart = oscillators.length;
    const e2cSrcStart = bufferSources.length;

    // Twin engine: 2 staggered fundamental triangle oscillators + 2 2nd-harmonic sine oscillators
    const e2cFundOscs = oscillators.filter((o) =>
      o.type === 'triangle' &&
      o.frequency.events.some((e) => e.op === 'target' && e.v >= 65 && e.v <= 118)
    );
    const e2cHarm2Oscs = oscillators.filter((o) =>
      o.type === 'sine' &&
      o.frequency.events.some((e) => e.op === 'target' && e.v >= 130 && e.v <= 235)
    );
    assert.equal(e2cFundOscs.length, 2, `Expected 2 twin-engine blade-pass fundamental oscillators on e2c, got ${e2cFundOscs.length}`);
    assert.equal(e2cHarm2Oscs.length, 2, `Expected 2 twin-engine 2nd-harmonic oscillators on e2c, got ${e2cHarm2Oscs.length}`);
    assert.notEqual(
      e2cFundOscs[0].frequency.value,
      e2cFundOscs[1].frequency.value,
      'Twin e2c prop voices should be staggered/detuned for realistic synchrophaser beating'
    );

    // Engage transient should be an upward governor torque swell (not downward Zone-5 boom)
    const upwardBite = oscillators.find((o) =>
      o.type === 'sine' &&
      o.stoppedAt !== null &&
      o.frequency.events.some((e) => e.op === 'set' && e.v >= 50 && e.v <= 72) &&
      o.frequency.events.some((e) => e.op === 'exp' && e.v >= 80 && e.v <= 110)
    );
    assert.ok(upwardBite, 'Turboprop engage should play an upward pitch-governor blade-bite swell');

    // Verify smooth low-pass T56 gearbox filter and smooth <2.2kHz slipstream air filter
    assert.ok(
      filters.some((f) => f.type === 'lowpass' && f.frequency.value <= 2000 && f.frequency.value >= 1500),
      'Turboprop slipstream air should be smoothly lowpass-filtered below 2kHz'
    );
    assert.ok(
      filters.some((f) => f.type === 'highpass' && f.frequency.value === 30),
      'Turboprop shaper path should include a 30Hz post-shaper DC blocker'
    );

    // WaveShaper distortion curves must have odd length and exact 0.0 center (zero DC offset)
    assert.ok(waveShapers.length >= 2, 'Expected sfxDrive and afterburner WaveShaper nodes');
    for (const ws of waveShapers) {
      assert.ok(ws.curve && ws.curve.length % 2 === 1, 'WaveShaper curve must have odd sample count');
      const mid = (ws.curve.length - 1) / 2;
      assert.equal(ws.curve[mid], 0, 'WaveShaper center sample must map 0.0 -> exact 0.0');
    }

    // 2. Continuous modulation frames (speedNorm/gLoad/overdrive) must NOT spawn new nodes and must raise BPF
    const e2cBaseBpf = e2cFundOscs[0].frequency.value;
    for (let i = 0; i < 15; i++) {
      audio.setAfterburner(true, {
        owner: 'flight',
        aircraftId: 'e2c',
        plane: i % 2,
        gLoad: 0.85,
        speedNorm: 1.0,
        fuelRatio: 0.8,
        overdrive: true
      });
    }
    assert.equal(oscillators.length, e2cOscStart, 'Continuous turboprop frames must modulate existing oscillators without spawning');
    assert.equal(bufferSources.length, e2cSrcStart, 'Continuous turboprop frames must not spawn new noise buffers');
    assert.ok(
      e2cFundOscs[0].frequency.value > e2cBaseBpf + 10,
      `Expected overdrive/high-speed BPF (${e2cFundOscs[0].frequency.value}Hz) to rise above cruise (${e2cBaseBpf}Hz)`
    );

    // 3. Smooth prop-governor feather / spool-down on release drops blade-pass pitch cleanly
    audio.setAfterburner(false, { owner: 'flight' });
    assert.equal(audio.isAfterburnerActive(), false);
    assert.ok(
      e2cFundOscs[0].frequency.value < 60,
      `Expected prop-governor feather release to drop BPF below 60Hz, got ${e2cFundOscs[0].frequency.value}`
    );

    // 4. Switch to AC-130 Quad Allison T56: rebuilds with 4 staggered engine pairs and stops old e2c voices
    const oscBeforeAc130 = oscillators.length;
    audio.setAfterburner(true, {
      owner: 'flight',
      aircraftId: 'ac130',
      plane: 0,
      gLoad: 0.2,
      speedNorm: 0.7,
      fuelRatio: 1.0,
      overdrive: false
    });
    assert.equal(audio.isAfterburnerActive(), true);
    assert.ok(e2cFundOscs.every((o) => o.stoppedAt !== null), 'Switching e2c -> ac130 must stop previous twin prop oscillators');

    const ac130Oscs = oscillators.slice(oscBeforeAc130);
    const ac130FundOscs = ac130Oscs.filter((o) =>
      o.type === 'triangle' &&
      o.frequency.events.some((e) => e.op === 'target' && e.v >= 65 && e.v <= 112)
    );
    const ac130Harm2Oscs = ac130Oscs.filter((o) =>
      o.type === 'sine' &&
      o.frequency.events.some((e) => e.op === 'target' && e.v >= 130 && e.v <= 225)
    );
    assert.equal(ac130FundOscs.length, 4, `Expected 4 quad-engine blade-pass fundamental oscillators on ac130, got ${ac130FundOscs.length}`);
    assert.equal(ac130Harm2Oscs.length, 4, `Expected 4 quad-engine 2nd-harmonic oscillators on ac130, got ${ac130Harm2Oscs.length}`);
    const uniqueQuadFreqs = new Set(ac130FundOscs.map((o) => Number(o.frequency.value.toFixed(3))));
    assert.equal(uniqueQuadFreqs.size, 4, 'All 4 ac130 engines should have distinct detuned blade-pass frequencies');

    // Continuous frames on ac130 spawn zero new nodes
    const ac130OscAfter = oscillators.length;
    const ac130SrcAfter = bufferSources.length;
    for (let i = 0; i < 12; i++) {
      audio.setAfterburner(true, {
        owner: 'flight',
        aircraftId: 'ac130',
        plane: i % 2,
        gLoad: 0.5,
        speedNorm: 0.9,
        fuelRatio: 0.7,
        overdrive: true
      });
    }
    assert.equal(oscillators.length, ac130OscAfter, 'Continuous ac130 burn frames must not spawn oscillators');
    assert.equal(bufferSources.length, ac130SrcAfter, 'Continuous ac130 burn frames must not spawn buffer sources');

    // 5. Mid-session switch ac130 -> f14 cleanly stops quad prop voices and activates fighter jet profile
    audio.setAfterburner(true, { owner: 'flight', aircraftId: 'f14', plane: 0, gLoad: 0.3, speedNorm: 0.85 });
    assert.ok(ac130FundOscs.every((o) => o.stoppedAt !== null), 'Switching ac130 -> f14 must tear down quad prop oscillators');
    assert.equal(audio.isAfterburnerActive(), true);

    audio.stopAfterburner(true);
    assert.equal(audio.isAfterburnerActive(), false);
  } finally {
    if (prevWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = prevWindow;
    }
  }
});
