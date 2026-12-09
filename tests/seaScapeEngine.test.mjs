import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LOCKED_WIND_ANGLE,
  SEA_SCAPE_PRESETS,
  isOceanTheaterTheme,
  resolveSeaScapePreset,
  createSeaScapeEngine
} from '../src/vfx/seaScapeEngine.js';

test('SEA_SCAPE_PRESETS defines all 6 distinct theater & outer-ring palettes with escalating sea states', () => {
  const ids = ['z1_dusk', 'z2_overcast', 'z3_storm', 'z4_apex', 'hormuz', 'night'];
  for (const id of ids) {
    const p = SEA_SCAPE_PRESETS[id];
    assert.ok(p, `preset ${id} exists`);
    for (const key of ['deep', 'mid', 'crest', 'sssCol', 'shoalCol', 'spec', 'foam', 'haze']) {
      assert.equal(p[key].length, 3, `${id}.${key} is RGB tuple`);
      for (const ch of p[key]) {
        assert.ok(ch >= 0 && ch <= 1, `${id}.${key} channel within [0,1]`);
      }
    }
    assert.ok(typeof p.sssAmt === 'number' && p.sssAmt >= 0);
    assert.ok(typeof p.shoalAmt === 'number' && p.shoalAmt >= 0);
    assert.ok(typeof p.causticAmt === 'number' && p.causticAmt >= 0);
  }

  // Sea state escalates strictly from Z1 -> Z2 -> Z3 -> Z4
  assert.ok(SEA_SCAPE_PRESETS.z1_dusk.seaState < SEA_SCAPE_PRESETS.z2_overcast.seaState);
  assert.ok(SEA_SCAPE_PRESETS.z2_overcast.seaState < SEA_SCAPE_PRESETS.z3_storm.seaState);
  assert.ok(SEA_SCAPE_PRESETS.z3_storm.seaState < SEA_SCAPE_PRESETS.z4_apex.seaState);

  // Z1 golden hour gold specular (R > G > B)
  assert.ok(SEA_SCAPE_PRESETS.z1_dusk.spec[0] > SEA_SCAPE_PRESETS.z1_dusk.spec[1]);
  assert.ok(SEA_SCAPE_PRESETS.z1_dusk.spec[1] > SEA_SCAPE_PRESETS.z1_dusk.spec[2]);

  // Z2 very grey overcast (low RGB channel spread)
  const z2Spread = Math.max(...SEA_SCAPE_PRESETS.z2_overcast.mid) - Math.min(...SEA_SCAPE_PRESETS.z2_overcast.mid);
  assert.ok(z2Spread < 0.04, `Z2 midtone should be neutral grey (spread=${z2Spread})`);

  // Z3 dark storm breaking whitecaps
  assert.ok(SEA_SCAPE_PRESETS.z3_storm.deep[2] < 0.06);
  assert.ok(SEA_SCAPE_PRESETS.z3_storm.whitecapAmt >= 0.9);

  // Z4 vibrant blood red + full wind-whipped breaking rollers + glowing crimson SSS
  assert.ok(SEA_SCAPE_PRESETS.z4_apex.crest[0] > 0.85 && SEA_SCAPE_PRESETS.z4_apex.crest[1] < 0.12);
  assert.equal(SEA_SCAPE_PRESETS.z4_apex.rollerAmt, 1.0);
  assert.ok(SEA_SCAPE_PRESETS.z4_apex.sssAmt > 0.8 && SEA_SCAPE_PRESETS.z4_apex.sssCol[0] > 0.9);

  // Hormuz glowing Persian Gulf tropical turquoise + full optical SSS, shoals & Voronoi seabed caustics
  assert.ok(SEA_SCAPE_PRESETS.hormuz.crest[1] > 0.90 && SEA_SCAPE_PRESETS.hormuz.crest[2] > 0.80);
  assert.ok(SEA_SCAPE_PRESETS.hormuz.mid[1] > 0.60 && SEA_SCAPE_PRESETS.hormuz.mid[0] < 0.05);
  assert.ok(SEA_SCAPE_PRESETS.hormuz.sssAmt > 1.0, 'Hormuz should have strong tropical SSS');
  assert.ok(SEA_SCAPE_PRESETS.hormuz.shoalAmt > 0.8, 'Hormuz should show shallow turquoise sandbars');
  assert.equal(SEA_SCAPE_PRESETS.hormuz.causticAmt, 1.0, 'Hormuz should enable refracted seabed caustics');

  // Night Ops real dark base + high moonlit specularity
  assert.ok(SEA_SCAPE_PRESETS.night.deep[2] <= 0.025);
  assert.ok(SEA_SCAPE_PRESETS.night.glintAmt >= 1.4);
  assert.ok(Number.isFinite(LOCKED_WIND_ANGLE));
});

test('isOceanTheaterTheme distinguishes ocean/coastal theaters from desert/land maps', () => {
  assert.equal(isOceanTheaterTheme('ocean'), true);
  assert.equal(isOceanTheaterTheme('hormuz'), true);
  assert.equal(isOceanTheaterTheme('coronado'), true);
  assert.equal(isOceanTheaterTheme('pax'), true);
  assert.equal(isOceanTheaterTheme('miramar'), false);
  assert.equal(isOceanTheaterTheme('chinalake'), false);
  assert.equal(isOceanTheaterTheme('area51'), false);
});

test('resolveSeaScapePreset smoothly blends across radial zones and respects Hormuz and Night Ops', () => {
  const z1 = resolveSeaScapePreset({ theme: 'ocean', distNM: 4 });
  assert.equal(z1.id, 'z1_dusk');

  const mid12 = resolveSeaScapePreset({ theme: 'ocean', distNM: 17 });
  assert.ok(mid12.seaState > SEA_SCAPE_PRESETS.z1_dusk.seaState);
  assert.ok(mid12.seaState < SEA_SCAPE_PRESETS.z2_overcast.seaState);
  assert.ok(mid12.sssAmt < SEA_SCAPE_PRESETS.z1_dusk.sssAmt && mid12.sssAmt > SEA_SCAPE_PRESETS.z2_overcast.sssAmt);

  const z3 = resolveSeaScapePreset({ theme: 'ocean', distNM: 48 });
  assert.equal(z3.id, 'z3_storm');
  assert.ok(z3.whitecapAmt >= 0.9);

  const z4 = resolveSeaScapePreset({ theme: 'ocean', distNM: 88 });
  assert.equal(z4.id, 'z4_apex');
  assert.equal(z4.rollerAmt, 1.0);

  const hormuz = resolveSeaScapePreset({ theme: 'hormuz', distNM: 50, usesRingZones: false });
  assert.equal(hormuz.id, 'hormuz');
  assert.equal(hormuz.causticAmt, 1.0);

  const night = resolveSeaScapePreset({ theme: 'hormuz', distNM: 50, isNight: true });
  assert.equal(night.id, 'night');
  assert.equal(night.causticAmt, 0.0);
});

test('createSeaScapeEngine degrades gracefully to false in headless Node without throwing', () => {
  const engine = createSeaScapeEngine();
  assert.equal(engine.isAvailable(), false);
  const rendered = engine.renderToCanvas2D({}, 800, 600, { camX: 0, camY: 0, time: 1.0 });
  assert.equal(rendered, false);
});
