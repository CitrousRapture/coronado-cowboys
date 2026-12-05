import test from 'node:test';
import assert from 'node:assert/strict';

import { createAudioManager } from '../src/audio/audioManager.js';

function createMockAudioContext() {
  const oscillators = [];
  const filters = [];
  const bufferSources = [];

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
      return makeConnectable({ curve: null, oversample: 'none' });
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

  return { MockAudioContext, oscillators, filters, bufferSources };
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

    // 5. Muted mode schedules zero nodes
    audio.setMuted(true);
    delete audio._sfxCd.sonicBoom;
    delete audio._sfxCd.wingCrunchHeavy;
    delete audio._sfxCd.rwrLockWarn;
    const oscBeforeMute = oscillators.length;
    const srcBeforeMute = bufferSources.length;
    audio.explode(true);
    audio.sonicBoom();
    audio.wingCrunch(true);
    audio.rwrLockWarn(1.0);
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
