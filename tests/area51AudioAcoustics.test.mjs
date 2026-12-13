import test from 'node:test';
import assert from 'node:assert/strict';

import {
  STRATUM_ACOUSTIC_PROFILES,
  generateStratumImpulseResponseData,
  synthesizeArcWelderData,
  synthesizeRockGravelData,
  synthesizeMetalModalData,
  buildCinemaFoleyBuffers,
  computeDistanceAcoustics,
  computePropulsionParams,
  createAcousticSpaceRack,
  createSpatialVoiceRouter,
  createStratumAmbienceEngine,
  createSaucerPropulsionEngine
} from '../src/area51/area51AudioAcoustics.js';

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
      assert.ok(v > 0, `exponentialRampToValueAtTime requires > 0, got ${v}`);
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

function createMockAudioContext({ legacyListener = false, sampleRate = 24000 } = {}) {
  const createdNodes = [];

  function baseNode(kind, extra = {}) {
    const node = {
      kind,
      connectedTo: [],
      disconnected: false,
      connect(dest) {
        this.connectedTo.push(dest);
        return dest;
      },
      disconnect() {
        this.disconnected = true;
      },
      ...extra
    };
    createdNodes.push(node);
    return node;
  }

  const listener = legacyListener
    ? {
        pos: null,
        orient: null,
        setPosition(x, y, z) { this.pos = [x, y, z]; },
        setOrientation(fx, fy, fz, ux, uy, uz) { this.orient = [fx, fy, fz, ux, uy, uz]; }
      }
    : {
        positionX: createMockAudioParam(0),
        positionY: createMockAudioParam(0),
        positionZ: createMockAudioParam(0),
        forwardX: createMockAudioParam(0),
        forwardY: createMockAudioParam(0),
        forwardZ: createMockAudioParam(-1),
        upX: createMockAudioParam(0),
        upY: createMockAudioParam(1),
        upZ: createMockAudioParam(0)
      };

  const ctx = {
    sampleRate,
    currentTime: 1.0,
    destination: baseNode('destination'),
    listener,
    createdNodes,
    createGain() {
      return baseNode('gain', { gain: createMockAudioParam(1) });
    },
    createBiquadFilter() {
      return baseNode('biquad', {
        type: 'lowpass',
        frequency: createMockAudioParam(350),
        Q: createMockAudioParam(1),
        gain: createMockAudioParam(0)
      });
    },
    createDelay(maxDelayTime = 1.0) {
      return baseNode('delay', {
        maxDelayTime,
        delayTime: createMockAudioParam(0)
      });
    },
    createWaveShaper() {
      return baseNode('waveShaper', {
        curve: null,
        oversample: 'none'
      });
    },
    createOscillator() {
      return baseNode('oscillator', {
        type: 'sine',
        frequency: createMockAudioParam(440),
        detune: createMockAudioParam(0),
        started: false,
        stopped: false,
        onended: null,
        start() { this.started = true; },
        stop() { this.stopped = true; if (typeof this.onended === 'function') this.onended(); }
      });
    },
    createBuffer(channels, length, sr) {
      const data = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        sampleRate: sr,
        duration: length / sr,
        getChannelData(ch) { return data[ch]; }
      };
    },
    createBufferSource() {
      return baseNode('bufferSource', {
        buffer: null,
        loop: false,
        playbackRate: createMockAudioParam(1),
        started: false,
        stopped: false,
        onended: null,
        start() { this.started = true; },
        stop() { this.stopped = true; if (typeof this.onended === 'function') this.onended(); }
      });
    },
    createConvolver() {
      return baseNode('convolver', {
        buffer: null,
        normalize: true
      });
    },
    createPanner() {
      return baseNode('panner', {
        panningModel: 'equalpower',
        distanceModel: 'inverse',
        refDistance: 1,
        maxDistance: 10000,
        rolloffFactor: 1,
        positionX: createMockAudioParam(0),
        positionY: createMockAudioParam(0),
        positionZ: createMockAudioParam(0)
      });
    },
    createStereoPanner() {
      return baseNode('stereoPanner', {
        pan: createMockAudioParam(0)
      });
    }
  };

  return ctx;
}

function windowRms(samples, startIdx, endIdx) {
  const s = Math.max(0, startIdx);
  const e = Math.min(samples.length, endIdx);
  if (e <= s) return 0;
  let sumSq = 0;
  for (let i = s; i < e; i++) {
    sumSq += samples[i] * samples[i];
  }
  return Math.sqrt(sumSq / (e - s));
}

function stereoCorrelation(left, right) {
  let dot = 0;
  let magL = 0;
  let magR = 0;
  for (let i = 0; i < left.length; i++) {
    dot += left[i] * right[i];
    magL += left[i] * left[i];
    magR += right[i] * right[i];
  }
  return dot / Math.max(1e-9, Math.sqrt(magL * magR));
}

test('STRATUM_ACOUSTIC_PROFILES exposes frozen profiles for all 5 strata with exact upgraded acoustic specs', () => {
  assert.equal(Object.isFrozen(STRATUM_ACOUSTIC_PROFILES), true);
  assert.deepEqual(Object.keys(STRATUM_ACOUSTIC_PROFILES).map(Number), [1, 2, 3, 4, 5]);

  const expected = {
    1: { rt60: 2.25, preDelayMs: 18, earlyCount: 14, earlySpreadMs: 88, dampHz: 4800, lowBoostDb: 4.5, wetLevel: 0.42, brightTail: 0.68 },
    2: { rt60: 3.10, preDelayMs: 26, earlyCount: 16, earlySpreadMs: 118, dampHz: 3200, lowBoostDb: 6.0, wetLevel: 0.50, brightTail: 0.48 },
    3: { rt60: 4.40, preDelayMs: 38, earlyCount: 18, earlySpreadMs: 155, dampHz: 4200, lowBoostDb: 3.5, wetLevel: 0.62, brightTail: 0.64 },
    4: { rt60: 2.65, preDelayMs: 16, earlyCount: 12, earlySpreadMs: 74, dampHz: 1550, lowBoostDb: 7.5, wetLevel: 0.54, brightTail: 0.24 },
    5: { rt60: 5.20, preDelayMs: 46, earlyCount: 20, earlySpreadMs: 180, dampHz: 3700, lowBoostDb: 6.5, wetLevel: 0.66, brightTail: 0.58 }
  };

  for (let s = 1; s <= 5; s++) {
    const p = STRATUM_ACOUSTIC_PROFILES[s];
    assert.equal(Object.isFrozen(p), true);
    assert.equal(p.id, s);
    for (const [k, v] of Object.entries(expected[s])) {
      assert.equal(p[k], v, `Stratum ${s}.${k} mismatch`);
    }
  }
});

test('generateStratumImpulseResponseData produces deterministic, finite, stereo-decorrelated IRs with low-band overhang for all 5 strata', () => {
  const sr = 24000;
  for (let s = 1; s <= 5; s++) {
    const profile = STRATUM_ACOUSTIC_PROFILES[s];
    const irA = generateStratumImpulseResponseData(s, sr, 1986);
    const irB = generateStratumImpulseResponseData(s, sr, 1986);

    assert.equal(irA.stratum, s);
    assert.equal(irA.sampleRate, sr);
    assert.ok(irA.left instanceof Float32Array);
    assert.ok(irA.right instanceof Float32Array);
    assert.equal(irA.left.length, irA.right.length);
    assert.ok(irA.peak > 0.1 && irA.peak <= 0.85, `Stratum ${s} peak out of range: ${irA.peak}`);

    // Duration matches rt60 (+ preDelayMs)
    const expectedDur = profile.rt60 + profile.preDelayMs / 1000;
    assert.ok(Math.abs(irA.durationSec - expectedDur) < 0.01, `Stratum ${s} duration mismatch`);
    assert.ok(Math.abs(irA.left.length / sr - expectedDur) < 0.01);

    // Pre-delay silence verification
    const preSamples = Math.floor((profile.preDelayMs / 1000) * sr);
    for (let i = 0; i < preSamples; i++) {
      assert.equal(irA.left[i], 0, `Stratum ${s} left sample ${i} should be silent during pre-delay`);
      assert.equal(irA.right[i], 0, `Stratum ${s} right sample ${i} should be silent during pre-delay`);
    }

    // Deterministic equality + finite check + stereo decorrelation
    let diffCount = 0;
    for (let i = 0; i < irA.left.length; i++) {
      const l = irA.left[i];
      const r = irA.right[i];
      assert.ok(Number.isFinite(l) && Number.isFinite(r), `Non-finite sample in stratum ${s} at ${i}`);
      assert.equal(l, irB.left[i], `Non-deterministic left sample in stratum ${s}`);
      assert.equal(r, irB.right[i], `Non-deterministic right sample in stratum ${s}`);
      if (Math.abs(l - r) > 1e-5) diffCount++;
    }

    assert.ok(diffCount > irA.left.length * 0.5, `Stratum ${s} L/R should differ across most samples`);
    const corr = stereoCorrelation(irA.left, irA.right);
    assert.ok(Math.abs(corr) < 0.30, `Stratum ${s} stereo correlation too high: ${corr}`);

    // Verify warm subterranean low-band overhang decays slower than high band
    const lpAlpha = 1 - Math.exp((-2 * Math.PI * 180) / sr);
    const lowBand = new Float32Array(irA.left.length);
    const highBand = new Float32Array(irA.left.length);
    let lpState = 0;
    for (let i = 0; i < irA.left.length; i++) {
      const x = irA.left[i];
      lpState += lpAlpha * (x - lpState);
      lowBand[i] = lpState;
      highBand[i] = x - lpState;
    }
    const eStart = preSamples + Math.floor(0.12 * sr);
    const eEnd = preSamples + Math.floor(0.42 * sr);
    const lStart = preSamples + Math.floor(profile.rt60 * 0.55 * sr);
    const lEnd = preSamples + Math.floor(profile.rt60 * 0.85 * sr);
    const lowRetention = windowRms(lowBand, lStart, lEnd) / Math.max(1e-9, windowRms(lowBand, eStart, eEnd));
    const highRetention = windowRms(highBand, lStart, lEnd) / Math.max(1e-9, windowRms(highBand, eStart, eEnd));
    assert.ok(
      lowRetention > highRetention * 1.15,
      `Stratum ${s} low-band retention (${lowRetention}) should exceed high-band (${highRetention})`
    );
  }
});

test('Strata 3 & 5 exhibit longer reverberant decay tails than Strata 1 & 4', () => {
  const sr = 16000;
  const ir1 = generateStratumImpulseResponseData(1, sr, 1986);
  const ir3 = generateStratumImpulseResponseData(3, sr, 1986);
  const ir4 = generateStratumImpulseResponseData(4, sr, 1986);
  const ir5 = generateStratumImpulseResponseData(5, sr, 1986);

  assert.ok(ir3.durationSec > ir1.durationSec);
  assert.ok(ir3.durationSec > ir4.durationSec);
  assert.ok(ir5.durationSec > ir1.durationSec);
  assert.ok(ir5.durationSec > ir4.durationSec);

  // Compare late-tail RMS energy at 1.4s..2.1s relative to early body energy
  const winStart = Math.floor(1.4 * sr);
  const winEnd = Math.floor(2.1 * sr);
  const earlyStart = Math.floor(0.08 * sr);
  const earlyEnd = Math.floor(0.35 * sr);

  const ratio = (ir) =>
    (windowRms(ir.left, winStart, winEnd) + windowRms(ir.right, winStart, winEnd)) /
    Math.max(1e-9, windowRms(ir.left, earlyStart, earlyEnd) + windowRms(ir.right, earlyStart, earlyEnd));

  const r1 = ratio(ir1);
  const r3 = ratio(ir3);
  const r4 = ratio(ir4);
  const r5 = ratio(ir5);

  assert.ok(r3 > r1 * 2.0, `Expected Stratum 3 late tail (${r3}) > 2x Stratum 1 (${r1})`);
  assert.ok(r3 > r4 * 1.4, `Expected Stratum 3 late tail (${r3}) > 1.4x Stratum 4 (${r4})`);
  assert.ok(r5 > r1 * 2.5, `Expected Stratum 5 late tail (${r5}) > 2.5x Stratum 1 (${r1})`);
  assert.ok(r5 > r4 * 1.8, `Expected Stratum 5 late tail (${r5}) > 1.8x Stratum 4 (${r4})`);
});

test('synthesizeArcWelderData produces deterministic, harsh 120Hz AC substation arc crackle', () => {
  const sr = 24000;
  const a = synthesizeArcWelderData(sr, 2.0, 19860120);
  const b = synthesizeArcWelderData(sr, 2.0, 19860120);

  assert.ok(a.samples instanceof Float32Array);
  assert.equal(a.samples.length, sr * 2);
  assert.equal(a.sampleRate, sr);
  assert.equal(a.durationSec, 2.0);
  assert.ok(a.peak > 0.7 && a.peak <= 0.96, `Unexpected arcWelder peak: ${a.peak}`);

  let sum = 0;
  let highDiffEnergy = 0;
  let snapCount = 0;
  for (let i = 0; i < a.samples.length; i++) {
    const v = a.samples[i];
    assert.ok(Number.isFinite(v), `Non-finite arc sample at ${i}`);
    assert.equal(v, b.samples[i], `Non-deterministic arc sample at ${i}`);
    sum += v;
    if (i > 0) {
      const d = Math.abs(v - a.samples[i - 1]);
      highDiffEnergy += d * d;
      if (d > 0.45) snapCount++;
    }
  }

  const dcMean = Math.abs(sum / a.samples.length);
  const rms = windowRms(a.samples, 0, a.samples.length);
  const hfRms = Math.sqrt(highDiffEnergy / a.samples.length);

  assert.ok(dcMean < 0.03, `Arc welder DC offset too high: ${dcMean}`);
  assert.ok(rms > 0.14, `Arc welder RMS too weak/gentle: ${rms}`);
  assert.ok(hfRms > 0.12, `Arc welder lacks harsh high-frequency crackle bite: ${hfRms}`);
  assert.ok(snapCount >= 200, `Arc welder should contain dense bipolar micro-snaps, got ${snapCount}`);
});

test('synthesizeRockGravelData produces deterministic stereo granite/rubble cascade with 45+ stone impacts', () => {
  const sr = 24000;
  const a = synthesizeRockGravelData(sr, 1.6, 19860245);
  const b = synthesizeRockGravelData(sr, 1.6, 19860245);

  assert.ok(a.left instanceof Float32Array);
  assert.ok(a.right instanceof Float32Array);
  assert.equal(a.left.length, Math.round(sr * 1.6));
  assert.equal(a.right.length, a.left.length);
  assert.ok(a.impactCount >= 45, `Expected >= 45 tumbling stone impacts, got ${a.impactCount}`);
  assert.ok(a.peak > 0.6 && a.peak <= 0.95, `Unexpected rockGravel peak: ${a.peak}`);

  let diffSamples = 0;
  for (let i = 0; i < a.left.length; i++) {
    assert.ok(Number.isFinite(a.left[i]) && Number.isFinite(a.right[i]));
    assert.equal(a.left[i], b.left[i]);
    assert.equal(a.right[i], b.right[i]);
    if (Math.abs(a.left[i] - a.right[i]) > 1e-4) diffSamples++;
  }

  assert.ok(diffSamples > a.left.length * 0.5, 'rockGravel L/R should be strongly stereo panned');
  const corr = stereoCorrelation(a.left, a.right);
  assert.ok(Math.abs(corr) < 0.65, `rockGravel stereo correlation too high: ${corr}`);
});

test('synthesizeMetalModalData produces deterministic stereo forged-steel Bessel modal plate impact', () => {
  const sr = 24000;
  const baseFreq = 215;
  const a = synthesizeMetalModalData(sr, 1.2, 19860390, baseFreq);
  const b = synthesizeMetalModalData(sr, 1.2, 19860390, baseFreq);

  assert.ok(a.left instanceof Float32Array);
  assert.ok(a.right instanceof Float32Array);
  assert.equal(a.left.length, Math.round(sr * 1.2));
  assert.equal(a.right.length, a.left.length);
  assert.ok(a.peak > 0.6 && a.peak <= 0.95, `Unexpected metalClang peak: ${a.peak}`);

  // Verify exact stiff-plate Bessel mode ratios [1.0, 2.756, 5.404, 8.933, 13.344]
  assert.equal(a.modes.length, 5);
  assert.ok(Math.abs(a.modes[0] - baseFreq * 1.0) < 1e-6);
  assert.ok(Math.abs(a.modes[1] - baseFreq * 2.756) < 1e-6);
  assert.ok(Math.abs(a.modes[2] - baseFreq * 5.404) < 1e-6);
  assert.ok(Math.abs(a.modes[3] - baseFreq * 8.933) < 1e-6);
  assert.ok(Math.abs(a.modes[4] - baseFreq * 13.344) < 1e-6);

  for (let i = 0; i < a.left.length; i++) {
    assert.ok(Number.isFinite(a.left[i]) && Number.isFinite(a.right[i]));
    assert.equal(a.left[i], b.left[i]);
    assert.equal(a.right[i], b.right[i]);
  }

  // Impact attack should be stronger than late resonant ring, and L/R should diverge via stereo mode detune
  const attackRms = windowRms(a.left, 0, Math.floor(0.04 * sr));
  const tailRms = windowRms(a.left, Math.floor(0.45 * sr), Math.floor(0.95 * sr));
  assert.ok(attackRms > tailRms * 2.0, `Expected crisp metallic impact transient (${attackRms}) > 2x tail (${tailRms})`);
  assert.ok(tailRms > 0.015, `Expected audible resonant steel ring tail, got ${tailRms}`);
  const corr = stereoCorrelation(a.left, a.right);
  assert.ok(Math.abs(corr) < 0.45, `metalClang stereo mode detune correlation too high: ${corr}`);
});

test('buildCinemaFoleyBuffers creates white, pink, brown, crackle/arcWelder, stereo rockGravel, and stereo metalClang buffers', () => {
  const nullBufs = buildCinemaFoleyBuffers(null);
  assert.equal(nullBufs.white, null);
  assert.equal(nullBufs.brown, null);
  assert.equal(nullBufs.rockGravel, null);
  assert.equal(nullBufs.metalClang, null);

  const ctx = createMockAudioContext({ sampleRate: 16000 });
  const bufs = buildCinemaFoleyBuffers(ctx);

  assert.equal(bufs.white.numberOfChannels, 1);
  assert.equal(bufs.white.length, 32000);
  assert.equal(bufs.pink.numberOfChannels, 1);
  assert.equal(bufs.pink.length, 32000);
  assert.equal(bufs.brown.numberOfChannels, 1);
  assert.equal(bufs.brown.length, 32000);
  assert.equal(bufs.crackle.numberOfChannels, 1);
  assert.equal(bufs.crackle.length, 32000);
  assert.equal(bufs.arcWelder, bufs.crackle);
  assert.equal(bufs.rockGravel.numberOfChannels, 2);
  assert.equal(bufs.rockGravel.length, Math.round(16000 * 1.6));
  assert.equal(bufs.metalClang.numberOfChannels, 2);
  assert.equal(bufs.metalClang.length, Math.round(16000 * 1.2));

  // Verify brown noise is DC-blocked and has much higher low-frequency weight than white noise
  const brown = bufs.brown.getChannelData(0);
  const white = bufs.white.getChannelData(0);
  let brownMean = 0;
  let brownDiffSq = 0;
  let whiteDiffSq = 0;
  for (let i = 0; i < brown.length; i++) {
    brownMean += brown[i];
    if (i > 0) {
      const bd = brown[i] - brown[i - 1];
      const wd = white[i] - white[i - 1];
      brownDiffSq += bd * bd;
      whiteDiffSq += wd * wd;
    }
  }
  assert.ok(Math.abs(brownMean / brown.length) < 0.03, 'Brown noise should be DC-blocked');
  const brownRoughness = Math.sqrt(brownDiffSq / brown.length) / Math.max(1e-9, windowRms(brown, 0, brown.length));
  const whiteRoughness = Math.sqrt(whiteDiffSq / white.length) / Math.max(1e-9, windowRms(white, 0, white.length));
  assert.ok(brownRoughness < whiteRoughness * 0.35, 'Brown noise should be heavily low-frequency weighted vs white noise');
});

test('computeDistanceAcoustics monotonically drops airCutoffHz and raises wetSend from 2m to 80m', () => {
  const missing = computeDistanceAcoustics(null, [0, 0, 0]);
  assert.equal(missing.dist, 0);
  assert.equal(missing.airCutoffHz, 18000);
  assert.equal(missing.wetSend, 0.22);
  assert.equal(missing.gainScale, 1.0);

  const distances = [2, 5, 10, 20, 35, 50, 65, 75, 80];
  let prev = null;
  for (const d of distances) {
    const res = computeDistanceAcoustics([d, 0, 0], [0, 0, 0]);
    assert.ok(Math.abs(res.dist - d) < 1e-6);
    assert.ok(res.airCutoffHz >= 2200 && res.airCutoffHz <= 18000);
    assert.ok(res.wetSend >= 0.22 && res.wetSend <= 0.92);
    assert.ok(res.gainScale >= 0.06 && res.gainScale <= 1.0);

    if (prev) {
      assert.ok(res.airCutoffHz <= prev.airCutoffHz, `airCutoffHz rose at ${d}m`);
      assert.ok(res.wetSend >= prev.wetSend, `wetSend dropped at ${d}m`);
      assert.ok(res.gainScale <= prev.gainScale, `gainScale rose at ${d}m`);
    }
    prev = res;
  }

  const near = computeDistanceAcoustics([2, 0, 0], [0, 0, 0]);
  const mid = computeDistanceAcoustics({ x: 35, y: 0, z: 0 }, { x: 0, y: 0, z: 0 });
  const far = computeDistanceAcoustics([80, 0, 0], [0, 0, 0]);

  assert.equal(near.airCutoffHz, 18000);
  assert.ok(mid.airCutoffHz < near.airCutoffHz && mid.airCutoffHz > far.airCutoffHz);
  assert.equal(far.airCutoffHz, 2200);
  assert.ok(near.wetSend < mid.wetSend && mid.wetSend < far.wetSend);
  assert.equal(far.wetSend, 0.92);
});

test('computePropulsionParams responds to speed, boost, floor proximity downwash, VTOL flutter, and wall skim', () => {
  const idle = computePropulsionParams({ speed: 0, boost: 0, wallDist: 14, floorDist: 14 });
  const cruise = computePropulsionParams({ speed: 16, thrust: 0.7, wallDist: 14, floorDist: 14 });
  const boosted = computePropulsionParams({ speed: 26, thrust: 1.0, boost: 1.0, wallDist: 14, floorDist: 14 });

  assert.ok(idle.baseHz >= 36 && idle.baseHz <= 78);
  assert.ok(cruise.baseHz > idle.baseHz);
  assert.ok(boosted.baseHz > cruise.baseHz && boosted.baseHz <= 78);
  assert.ok(cruise.filterHz > idle.filterHz);
  assert.ok(boosted.filterHz > cruise.filterHz);
  assert.ok(boosted.harm2Hz > boosted.baseHz && boosted.harm3Hz > boosted.harm2Hz);
  assert.ok(idle.flutterHz >= 9 && idle.flutterHz <= 16);
  assert.ok(boosted.flutterHz > idle.flutterHz && boosted.flutterHz <= 16);
  assert.equal(idle.downwashLevel, 0);
  assert.equal(idle.wallSkimLevel, 0);

  const lowHover = computePropulsionParams({ speed: 4, floorDist: 2.5, wallDist: 14 });
  const nearFloor = computePropulsionParams({ speed: 12, floorDist: 5.0, wallDist: 14 });
  assert.ok(nearFloor.downwashLevel > 0.1, `Expected elevated downwash at floorDist=5m, got ${nearFloor.downwashLevel}`);
  assert.ok(lowHover.downwashLevel > nearFloor.downwashLevel);

  const slowNearWall = computePropulsionParams({ speed: 2, wallDist: 2.0, floorDist: 14 });
  const fastNearWall = computePropulsionParams({ speed: 18, wallDist: 2.5, floorDist: 14, boost: 0.5 });
  assert.equal(slowNearWall.wallSkimLevel, 0);
  assert.ok(fastNearWall.wallSkimLevel > 0.3, `Expected strong wallSkimLevel, got ${fastNearWall.wallSkimLevel}`);
});

test('WebAudio acoustic rack (with stereo ping-pong slapback), spatial router, stratum ambience, and propulsion mount, crossfade, update, and dispose cleanly', () => {
  const ctx = createMockAudioContext({ legacyListener: false, sampleRate: 16000 });
  const dryBus = ctx.createGain();
  const wetBus = ctx.createGain();
  const ambBus = ctx.createGain();
  const sfxBus = ctx.createGain();

  const foleyBuffers = buildCinemaFoleyBuffers(ctx);
  const rack = createAcousticSpaceRack(ctx, dryBus, wetBus, { initialStratum: 1 });
  assert.equal(rack.getCurrentStratum(), 1);
  assert.ok(rack.reverbSend);

  // Verify Stereo Tunnel Ping-Pong Slapback Delay nodes (115ms L / 178ms R, 24% cross-feedback, 2.6kHz LP)
  const delayNodes = ctx.createdNodes.filter((n) => n.kind === 'delay');
  assert.equal(delayNodes.length, 2, 'Expected 2 DelayNodes for stereo tunnel ping-pong slapback');
  assert.ok(Math.abs(delayNodes[0].delayTime.value - 0.115) < 1e-6);
  assert.ok(Math.abs(delayNodes[1].delayTime.value - 0.178) < 1e-6);
  const slapDampLps = ctx.createdNodes.filter(
    (n) => n.kind === 'biquad' && n.type === 'lowpass' && Math.abs(n.frequency.value - 2600) < 1
  );
  assert.equal(slapDampLps.length, 2, 'Expected two 2.6kHz concrete-damping lowpass filters in ping-pong loop');
  const slapFeedbackGains = ctx.createdNodes.filter(
    (n) => n.kind === 'gain' && Math.abs(n.gain.value - 0.24) < 1e-6
  );
  assert.equal(slapFeedbackGains.length, 2, 'Expected two 24% cross-feedback gain nodes');

  const router = createSpatialVoiceRouter(ctx, dryBus, rack.reverbSend, { hrtfEnabled: true });
  const ambience = createStratumAmbienceEngine(ctx, ambBus, rack.reverbSend, foleyBuffers);
  const propulsion = createSaucerPropulsionEngine(ctx, sfxBus, rack.reverbSend, foleyBuffers);

  // Verify WaveShaper saturation is wired in propulsion engine
  const shapers = ctx.createdNodes.filter((n) => n.kind === 'waveShaper');
  assert.ok(shapers.length >= 1, 'Expected WaveShaper saturation in physical propulsion engine');

  assert.doesNotThrow(() => {
    // Crossfade through all 5 strata and trigger all stochastic 3D micro-events
    for (let s = 1; s <= 5; s++) {
      ctx.currentTime += 1.0;
      rack.setStratum(s, 0.85);
      assert.equal(rack.getCurrentStratum(), s);
      ambience.setStratum(s);

      // Advance enough time to exercise multiple stochastic 3D micro-events per stratum
      for (let step = 0; step < 45; step++) {
        ctx.currentTime += 0.25;
        ambience.update(0.25, ctx.currentTime, {
          floorNum: s,
          listenerPos: [step * 0.5, 2, -step],
          flickerLevel: s === 1 && step % 5 === 0 ? 0.65 : 0.1
        });
      }
    }

    rack.setReverbWet(1.2);
    ambience.pulseRealityShift(1.1);
    ambience.setLevel(0.85);

    // Spatial voice router: modern AudioParam listener + 3D HRTF + equalpower + 2D stereo pan
    router.updateListener([4, 2, -6], [0, 0, -1], [0, 1, 0]);
    assert.equal(ctx.listener.positionX.value, 4);
    assert.equal(ctx.listener.forwardZ.value, -1);

    const v3d = router.createVoiceTarget([20, 2, -18], { dryMul: 0.9, wetMul: 1.1 });
    assert.ok(v3d.input);
    router.setHrtfEnabled(false);
    const v2d = router.createVoiceTarget(null, { pan: -0.45, dryMul: 1.0, wetMul: 0.5 });
    assert.ok(v2d.input);
    v3d.cleanup(0);
    v2d.cleanup(0.02);

    // Propulsion telemetry lifecycle
    const p1 = propulsion.update(0.016, { speed: 0, floorDist: 12, wallDist: 12 });
    const p2 = propulsion.update(0.016, { speed: 22, thrust: 1, strafe: 0.6, vert: 0.4, yawRate: 1.2, boost: 1, floorDist: 2.2, wallDist: 2.4 });
    assert.ok(p2.baseHz > p1.baseHz);
    assert.ok(p2.downwashLevel > 0.3);
    assert.ok(p2.wallSkimLevel > 0.3);
    assert.ok(p2.flutterHz > p1.flutterHz);
    propulsion.setActive(false);
    propulsion.setLevel(0.75);
    propulsion.setActive(true);

    // Clean disposal
    propulsion.dispose();
    ambience.dispose();
    router.dispose();
    rack.dispose();

    assert.equal(delayNodes[0].disconnected, true);
    assert.equal(delayNodes[1].disconnected, true);

    // Idempotent post-dispose calls do not throw
    rack.setStratum(2);
    ambience.update(0.016, 10, { floorNum: 3 });
    propulsion.update(0.016, { speed: 10 });
  });

  // Verify legacy listener fallback (setPosition/setOrientation)
  const legacyCtx = createMockAudioContext({ legacyListener: true, sampleRate: 16000 });
  const legacyRouter = createSpatialVoiceRouter(legacyCtx, legacyCtx.createGain(), legacyCtx.createGain());
  legacyRouter.updateListener([1, 2, 3], [0, 0, -1], [0, 1, 0]);
  assert.deepEqual(legacyCtx.listener.pos, [1, 2, 3]);
  assert.deepEqual(legacyCtx.listener.orient, [0, 0, -1, 0, 1, 0]);
  legacyRouter.dispose();
});
