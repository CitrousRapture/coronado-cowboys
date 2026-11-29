import test from 'node:test';
import assert from 'node:assert/strict';
import { computeBossBeatBloomMetrics } from '../src/vfx/bossBeatLighting.js';
import { createAudioManager } from '../src/audio/audioManager.js';

test('computeBossBeatBloomMetrics scales purely visual halo and star flare on strong beats', () => {
  const quiet = computeBossBeatBloomMetrics(0);
  const mid = computeBossBeatBloomMetrics(0.5);
  const peak = computeBossBeatBloomMetrics(1.0);

  assert.equal(quiet.starAlpha, 0);
  assert.ok(mid.haloScale > quiet.haloScale);
  assert.ok(peak.haloScale > mid.haloScale);
  assert.ok(peak.haloAlpha > mid.haloAlpha);
  assert.ok(peak.starAlpha > 0.75);
  assert.ok(peak.particleBloomAlpha > quiet.particleBloomAlpha);
  assert.ok(peak.waveGlowAlpha > quiet.waveGlowAlpha);
});

test('audioManager.sampleBossBeat produces bounded 0..1 pulse and scales cleanly with bgmSpeedMultiplier', () => {
  const audio = createAudioManager({ bgmElement: null });
  audio.setBgmSpeedMultiplier(1.35);
  assert.equal(audio.getBgmSpeedMultiplier(), 1.35);
  const sample = audio.sampleBossBeat(0.016);
  assert.ok(sample.pulse >= 0 && sample.pulse <= 1);
  assert.ok(sample.energy >= 0 && sample.energy <= 1);
  assert.equal(sample.bands.length, 16);
});
