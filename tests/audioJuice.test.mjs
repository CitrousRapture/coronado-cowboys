import test from 'node:test';
import assert from 'node:assert/strict';

import {
  STREAK_ARPEGGIO_SCALE,
  getStreakArpeggioStep,
  BALLISTIC_AUDIO_PROFILES,
  AFTERBURNER_AUDIO_PROFILES,
  getAfterburnerAudioProfile,
  createAudioManager
} from '../src/audio/audioManager.js';
import { AIRCRAFT } from '../src/data/aircraft.js';

test('streak arpeggio scale ascends strictly across all 10 steps and pops at full', () => {
  assert.equal(STREAK_ARPEGGIO_SCALE.length, 10);
  let prevFreq = 0;
  for (let step = 1; step <= 10; step++) {
    const info = getStreakArpeggioStep(step, 10);
    assert.equal(info.step, step);
    assert.ok(info.freq > prevFreq, `Expected step ${step} freq (${info.freq}) > ${prevFreq}`);
    assert.ok(info.harmonicFreq > info.freq, `Expected harmonic shimmer above base note at step ${step}`);
    assert.equal(info.isPop, step === 10);
    prevFreq = info.freq;
  }
  const clampedLow = getStreakArpeggioStep(0, 10);
  assert.equal(clampedLow.step, 1);
  assert.equal(clampedLow.isPop, false);

  const clampedHigh = getStreakArpeggioStep(14, 10);
  assert.equal(clampedHigh.step, 10);
  assert.equal(clampedHigh.isPop, true);
});

test('every aircraft in AIRCRAFT has a unique, well-formed Going Ballistic audio profile', () => {
  assert.ok(AIRCRAFT.length >= 12);
  const labels = new Set();
  for (const ac of AIRCRAFT) {
    const prof = BALLISTIC_AUDIO_PROFILES[ac.id];
    assert.ok(prof, `Missing BALLISTIC_AUDIO_PROFILES entry for aircraft "${ac.id}"`);
    assert.ok(typeof prof.label === 'string' && prof.label.length > 4);
    assert.ok(prof.subStart > prof.subEnd, `Expected downward sub sweep for ${ac.id}`);
    assert.ok(prof.noiseHi > prof.noiseLo, `Expected noiseHi > noiseLo for ${ac.id}`);
    assert.ok(Array.isArray(prof.chord) && prof.chord.length >= 2, `Expected chord notes for ${ac.id}`);
    labels.add(prof.label);
  }
  assert.equal(labels.size, AIRCRAFT.length, 'Each aircraft should have a distinct ballistic audio profile label');
});

test('every aircraft resolves to a valid continuous Afterburner audio profile', () => {
  assert.ok(Object.keys(AFTERBURNER_AUDIO_PROFILES).length >= 5);
  assert.equal(getAfterburnerAudioProfile('f14').id, 'fighter');
  assert.equal(getAfterburnerAudioProfile('f18').id, 'fighter');
  assert.equal(getAfterburnerAudioProfile('f35').id, 'fighter');
  assert.equal(getAfterburnerAudioProfile('f22').id, 'fighter');
  assert.equal(getAfterburnerAudioProfile('x29').id, 'fighter');
  assert.equal(getAfterburnerAudioProfile('sr71').id, 'ramjet');
  assert.equal(getAfterburnerAudioProfile('s4').id, 'gravitic');
  assert.equal(getAfterburnerAudioProfile('a6').id, 'heavy');
  assert.equal(getAfterburnerAudioProfile('ea6b').id, 'heavy');
  assert.equal(getAfterburnerAudioProfile('s3b').id, 'heavy');
  assert.equal(getAfterburnerAudioProfile('e2c').id, 'turboprop');
  assert.equal(getAfterburnerAudioProfile('ac130').id, 'turboprop');
  for (const ac of AIRCRAFT) {
    const prof = getAfterburnerAudioProfile(ac.id);
    assert.ok(prof && prof.label, `Missing afterburner profile for ${ac.id}`);
    assert.ok(prof.coreCutoff[1] > prof.coreCutoff[0]);
    assert.ok(prof.crackleFreq[1] > prof.crackleFreq[0]);
    assert.ok(prof.turbineN2[1] > prof.turbineN2[0]);
  }
});

test('turboprop profile differentiates Allison T56 blade-pass acoustics from fighter, heavy, ramjet, and gravitic', () => {
  const tp = AFTERBURNER_AUDIO_PROFILES.turboprop;
  assert.ok(tp, 'Expected AFTERBURNER_AUDIO_PROFILES.turboprop');
  assert.equal(tp.id, 'turboprop');
  assert.equal(tp.isProp, true);
  assert.ok(Array.isArray(tp.bladePassHz) && tp.bladePassHz.length === 2);
  assert.ok(tp.bladePassHz[0] >= 65 && tp.bladePassHz[0] <= 75, `Expected low BPF near 68Hz, got ${tp.bladePassHz[0]}`);
  assert.ok(tp.bladePassHz[1] >= 104 && tp.bladePassHz[1] <= 116, `Expected high BPF near 112Hz, got ${tp.bladePassHz[1]}`);
  assert.equal(tp.bladeHarmonic2Ratio, 2.0);
  assert.ok(tp.igniteHz[1] > tp.igniteHz[0], 'Turboprop engage should swell upward (governor spool-up) instead of downward Zone-5 boom');
  assert.ok(tp.airLpHz < 2400, `Turboprop air slipstream should stay smooth below 2.4kHz, got ${tp.airLpHz}`);

  for (const jetKey of ['fighter', 'heavy', 'ramjet', 'gravitic']) {
    const jet = AFTERBURNER_AUDIO_PROFILES[jetKey];
    assert.ok(!jet.isProp, `Expected ${jetKey} profile not to set isProp`);
    assert.ok(tp.crackleFreq[1] < jet.crackleFreq[1], `Turboprop wash ceiling (${tp.crackleFreq[1]}) should sit below ${jetKey} crackle (${jet.crackleFreq[1]})`);
    assert.ok(tp.coreCutoff[1] < jet.coreCutoff[1], `Turboprop core ceiling (${tp.coreCutoff[1]}) should sit below ${jetKey} core (${jet.coreCutoff[1]})`);
    assert.ok(tp.turbineN2[1] < jet.turbineN2[1], `Turboprop T56 gearbox N2 (${tp.turbineN2[1]}) should sit below ${jetKey} turbine whine (${jet.turbineN2[1]})`);
    assert.ok(jet.igniteHz[0] > jet.igniteHz[1], `Jet profile ${jetKey} should retain downward ignite swell`);
  }
});

test('AudioFX new reward & combat methods run safely headless without AudioContext', () => {
  const audio = createAudioManager({ bgmElement: null });
  assert.doesNotThrow(() => {
    for (let s = 1; s <= 10; s++) audio.streakStep(s, 10);
    audio.streakFull();
    audio.bossPhaseHorn();
    audio.armed();
    audio.carrierTrap();
    audio.levelUp();
    audio.superIgnite();
    audio.coinLoot(false);
    audio.coinLoot(true);
    audio.dodgeBonus();
    audio.pickup(true);
    audio.planeSwap(true);
    audio.planeSwap(false);
    audio.setAfterburner(true, { aircraftId: 'f14', plane: 0, gLoad: 0.5 });
    audio.setAfterburner(true, { aircraftId: 'e2c', plane: 0, gLoad: 0.4, speedNorm: 0.8, overdrive: true });
    audio.setAfterburner(true, { aircraftId: 'ac130', plane: 1, gLoad: 0.7, speedNorm: 0.9, fuelRatio: 0.5 });
    audio.setAfterburner(false, { owner: 'flight' });
    audio.stopAfterburner(true);
    for (const ac of AIRCRAFT) {
      audio.goingBallistic(ac.id);
    }
    audio.goingBallistic('unknown_fallback');
  });
});
