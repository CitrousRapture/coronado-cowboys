import test from 'node:test';
import assert from 'node:assert/strict';

import {
  AIRFRAME_LIGHTING_PRESETS,
  AIRFRAME_LIGHT_RIGS,
  AIRFRAME_VERT_GLSL300,
  AIRFRAME_FRAG_GLSL300,
  resolveAirframeLightRig,
  resolveZoneLightingPreset,
  sampleAviationStrobe,
  computeSunGlintTrigger,
  computeTurnBeaconGains,
  createAirframeLightingRenderer
} from '../src/vfx/airframeLightingEngine.js';

import { SPRITE_TRUE_SCALE_META, TRUE_SCALE_PPM } from '../src/data/spriteAtlas.js';
import {
  AIRCRAFT_ROTOR_PROP_RIGS,
  resolveRotorPropRig,
  drawAircraftRotorsAndProps
} from '../src/vfx/rotorPropRenderer.js';

test('all 15 USN unified aircraft light rigs define valid symmetrical UV hardpoints', () => {
  const expectedKeys = [
    'f14', 'f14Swept', 'f14Belly', 'f18', 'a6', 'ea6b', 'e2c', 's3b',
    'seaking', 'f35', 'f22', 'sr71', 'x29', 'ac130', 's4saucer'
  ];
  for (const key of expectedKeys) {
    const rig = AIRFRAME_LIGHT_RIGS[key];
    assert.ok(rig, `missing light rig for ${key}`);
    assert.ok(rig.portTip[0] >= 0 && rig.portTip[0] < 0.5, `${key} portTip x should be on left side`);
    assert.ok(rig.stbdTip[0] > 0.5 && rig.stbdTip[0] <= 1.0, `${key} stbdTip x should be on right side`);
    assert.ok(rig.portTip[1] >= 0 && rig.portTip[1] <= 1.0, `${key} portTip y in 0..1`);
    assert.ok(rig.stbdTip[1] >= 0 && rig.stbdTip[1] <= 1.0, `${key} stbdTip y in 0..1`);
    assert.equal(resolveAirframeLightRig(`${key}Night`), rig, `Night suffix resolves to base rig for ${key}`);
  }
});

test('all 24 Batch 2A and 2B Soviet Air Wing light rigs and true-scale metadata are registered cleanly', () => {
  const sovietKeys = [
    'mig28', 'fishbed', 'frogfoot', 'flogger', 'foxbat', 'flanker',
    'foxhound', 'su34', 'backfire', 'bear', 'mainstay', 'blackjack',
    'ka50', 'yak38Forger', 'hind', 'freestyle', 'felon', 'mig144',
    'berkut', 'firefox', 'mig41', 'tsybinRsr', 'buran', 'halo'
  ];
  for (const key of sovietKeys) {
    const rig = AIRFRAME_LIGHT_RIGS[key];
    assert.ok(rig, `missing Soviet light rig for ${key}`);
    assert.ok(rig.portTip[0] >= 0 && rig.portTip[0] < 0.5, `${key} portTip x should be left`);
    assert.ok(rig.stbdTip[0] > 0.5 && rig.stbdTip[0] <= 1.0, `${key} stbdTip x should be right`);
    assert.equal(resolveAirframeLightRig(`${key}Night`), rig, `Night suffix resolves to base rig for ${key}`);
    const meta = SPRITE_TRUE_SCALE_META[key];
    assert.ok(meta, `missing true-scale metadata for ${key}`);
    assert.equal(meta.ppm, TRUE_SCALE_PPM);
    assert.ok(meta.lengthM > 10 && meta.spanM > 6);
  }
});

test('live rotor and turboprop rigs cover all 4 helicopters and 3 turboprops cleanly', () => {
  assert.equal(AIRCRAFT_ROTOR_PROP_RIGS.seaking.mainRotors[0].blades, 5);
  assert.equal(AIRCRAFT_ROTOR_PROP_RIGS.hind.mainRotors[0].blades, 5);
  assert.equal(AIRCRAFT_ROTOR_PROP_RIGS.ka50.mainRotors.length, 2, 'Ka-50 has counter-rotating coaxial rotors');
  assert.equal(AIRCRAFT_ROTOR_PROP_RIGS.ka50.mainRotors[0].dir, -AIRCRAFT_ROTOR_PROP_RIGS.ka50.mainRotors[1].dir);
  assert.equal(AIRCRAFT_ROTOR_PROP_RIGS.halo.mainRotors[0].blades, 8);
  assert.equal(AIRCRAFT_ROTOR_PROP_RIGS.e2c.props.length, 2);
  assert.equal(AIRCRAFT_ROTOR_PROP_RIGS.ac130.props.length, 4);
  assert.equal(AIRCRAFT_ROTOR_PROP_RIGS.bear.props.length, 4);
  assert.ok(AIRCRAFT_ROTOR_PROP_RIGS.bear.props.every((p) => p.contra), 'Tu-95 Bear-D uses contra-rotating NK-12 props');
  assert.equal(resolveRotorPropRig('seakingNight'), AIRCRAFT_ROTOR_PROP_RIGS.seaking);
  assert.equal(resolveRotorPropRig('f14'), null);
  assert.equal(drawAircraftRotorsAndProps(null, 'seaking', 64, 64), false);
});

test('resolveZoneLightingPreset maps theaters, threat zones, and Night Ops cleanly', () => {
  assert.equal(resolveZoneLightingPreset({ theme: 'pacific', threatLvl: 0, isNightOps: false }).id, 'pacific_dusk');
  assert.equal(resolveZoneLightingPreset({ theme: 'hormuz', threatLvl: 0, isNightOps: false }).id, 'hormuz_noon');
  assert.equal(resolveZoneLightingPreset({ theme: 'pacific', threatLvl: 2, isNightOps: false }).id, 'arctic_storm');
  assert.equal(resolveZoneLightingPreset({ theme: 'pacific', threatLvl: 3, isNightOps: false }).id, 'zone4_crimson');
  assert.equal(resolveZoneLightingPreset({ theme: 'pacific', threatLvl: 0, isNightOps: true }).id, 'night_ops');
  assert.ok(AIRFRAME_LIGHTING_PRESETS.night_ops.nightMix > 0.85);
  assert.ok(AIRFRAME_LIGHTING_PRESETS.night_ops.navLights > 1.0);
});

test('sampleAviationStrobe outputs a crisp double-pulse flash and computeSunGlintTrigger responds to chrome', () => {
  const pulse1 = sampleAviationStrobe(0.12);
  const gap = sampleAviationStrobe(0.20);
  const pulse2 = sampleAviationStrobe(0.28);
  const dark = sampleAviationStrobe(0.95);
  assert.ok(pulse1 > 0.9, `pulse1=${pulse1}`);
  assert.ok(pulse2 > 0.75, `pulse2=${pulse2}`);
  assert.ok(gap < 0.35, `gap=${gap}`);
  assert.ok(dark < 0.01, `dark=${dark}`);

  const enamelGlint = computeSunGlintTrigger({ bank: -0.45, heading: 0, chrome: 0, sheen: 0.48 });
  const chromeGlint = computeSunGlintTrigger({ bank: -0.45, heading: 0, chrome: 0.95, sheen: 0.85 });
  assert.ok(chromeGlint > enamelGlint, '80s chrome mode boosts sun-angle starburst glints');
});

test('GLSL300 shader sources declare required uniforms and renderer degrades safely in Node', () => {
  assert.ok(AIRFRAME_VERT_GLSL300.startsWith('#version 300 es'));
  assert.ok(AIRFRAME_FRAG_GLSL300.startsWith('#version 300 es'));
  for (const u of [
    'uHeading', 'uBank', 'uNightMix', 'uSunDir', 'uSheen', 'uChrome',
    'uMachHeat', 'uStealth', 'uNavIntensity', 'uStrobeFlash', 'uBurner',
    'uLightning', 'uPortTip', 'uStbdTip', 'uNozzleL', 'uNozzleR'
  ]) {
    assert.ok(AIRFRAME_FRAG_GLSL300.includes(u), `missing uniform ${u}`);
  }
  const renderer = createAirframeLightingRenderer();
  assert.equal(renderer.isReady(), false);
  assert.equal(renderer.drawShadedSprite(null, null, 64, 64), false);
});

test('computeTurnBeaconGains brightens inside-turn wingtip beacon and dims opposite wingtip', () => {
  const level = computeTurnBeaconGains(0);
  assert.equal(level.port, 1);
  assert.equal(level.stbd, 1);

  const left = computeTurnBeaconGains(-0.8);
  assert.ok(left.port > 1.8, `expected bright port RED beacon on left bank, got ${left.port}`);
  assert.ok(left.stbd < 0.65, `expected dimmed stbd GREEN beacon on left bank, got ${left.stbd}`);

  const right = computeTurnBeaconGains(0.8);
  assert.ok(right.stbd > 1.8, `expected bright stbd GREEN beacon on right bank, got ${right.stbd}`);
  assert.ok(right.port < 0.65, `expected dimmed port RED beacon on right bank, got ${right.port}`);
});

