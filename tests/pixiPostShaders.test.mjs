import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CORONADO_POST_FRAG,
  POST_FX_CFG,
  SHADER_OPTICS_LIST,
  SHADER_OPTICS_META,
  SHADER_OPTICS_MODES,
  THEATER_GRADE_MODES,
  createCoronadoPostFilter,
  createPostFxState,
  packPostFxUniforms,
  resolveShaderOpticsMode,
  resolveTheaterGradeMode,
  stepPostFxState,
  triggerPostDamageFlash,
  triggerPostShockwave,
  triggerPostSplashFlare
} from '../src/vfx/PixiPostShaders.js';

test('THEATER_GRADE_MODES, SHADER_OPTICS_MODES, and POST_FX_CFG expose expected constants', () => {
  assert.deepEqual(THEATER_GRADE_MODES, {
    ocean: 0,
    hormuz: 1,
    night: 2,
    super: 3,
    desert: 4,
    area51: 5
  });
  assert.deepEqual(SHADER_OPTICS_MODES, {
    panavision: 0,
    flir: 1,
    vhs: 2,
    crisp: 3
  });
  assert.deepEqual(SHADER_OPTICS_LIST, ['panavision', 'flir', 'vhs', 'crisp']);
  for (const key of SHADER_OPTICS_LIST) {
    assert.ok(SHADER_OPTICS_META[key] && SHADER_OPTICS_META[key].label);
  }
  assert.equal(POST_FX_CFG.maxShockwaves, 3);
  assert.ok(POST_FX_CFG.defaultShockStrength > 0);
  assert.ok(POST_FX_CFG.defaultShockMaxRadius > 0);
  assert.ok(POST_FX_CFG.defaultShockSpeed > 0);
});

test('resolveTheaterGradeMode prioritizes superActive > isNight > theater theme (including area51)', () => {
  assert.equal(resolveTheaterGradeMode({ theme: 'ocean' }), THEATER_GRADE_MODES.ocean);
  assert.equal(resolveTheaterGradeMode({ theme: 'coronado' }), THEATER_GRADE_MODES.ocean);
  assert.equal(resolveTheaterGradeMode({ theme: 'hormuz' }), THEATER_GRADE_MODES.hormuz);
  assert.equal(resolveTheaterGradeMode({ theme: 'persian_gulf' }), THEATER_GRADE_MODES.hormuz);
  assert.equal(resolveTheaterGradeMode({ theme: 'desert' }), THEATER_GRADE_MODES.desert);
  assert.equal(resolveTheaterGradeMode({ theme: 'chinalake' }), THEATER_GRADE_MODES.desert);
  assert.equal(resolveTheaterGradeMode({ theme: 'miramar' }), THEATER_GRADE_MODES.desert);
  assert.equal(resolveTheaterGradeMode({ theme: 'area51' }), THEATER_GRADE_MODES.area51);
  assert.equal(resolveTheaterGradeMode({ theme: 'groom_lake' }), THEATER_GRADE_MODES.area51);

  assert.equal(
    resolveTheaterGradeMode({ theme: 'hormuz', isNight: true, superActive: false }),
    THEATER_GRADE_MODES.night
  );
  assert.equal(
    resolveTheaterGradeMode({ theme: 'area51', isNight: true, superActive: false }),
    THEATER_GRADE_MODES.night
  );
  assert.equal(
    resolveTheaterGradeMode({ theme: 'hormuz', isNight: true, superActive: true }),
    THEATER_GRADE_MODES.super
  );
  assert.equal(resolveTheaterGradeMode(), THEATER_GRADE_MODES.ocean);
  assert.equal(resolveTheaterGradeMode({ theme: 'unknown_theater' }), THEATER_GRADE_MODES.ocean);
});

test('resolveShaderOpticsMode resolves string IDs, numbers, and invalid fallbacks', () => {
  assert.equal(resolveShaderOpticsMode('panavision'), 0);
  assert.equal(resolveShaderOpticsMode('flir'), 1);
  assert.equal(resolveShaderOpticsMode('VHS'), 2);
  assert.equal(resolveShaderOpticsMode('crisp'), 3);
  assert.equal(resolveShaderOpticsMode(2), 2);
  assert.equal(resolveShaderOpticsMode(99), 3);
  assert.equal(resolveShaderOpticsMode('invalid'), 0);
});

test('triggerPostShockwave caps at 3 active and replaces weakest or oldest', () => {
  const st = createPostFxState();

  triggerPostShockwave(st, { u: 0.1, v: 0.2, strength: 1.0 });
  triggerPostShockwave(st, { u: 0.4, v: 0.5, strength: 1.0 });
  triggerPostShockwave(st, { u: 0.7, v: 0.8, strength: 1.0 });
  assert.equal(st.shockwaves.length, 3);

  triggerPostShockwave(st, { u: 0.9, v: 0.3, strength: 1.0 });
  assert.equal(st.shockwaves.length, 3);
  assert.ok(Math.abs(st.shockwaves[0].u - 0.9) < 1e-6);

  const st2 = createPostFxState();
  triggerPostShockwave(st2, { u: 0.2, v: 0.2, strength: 1.2 });
  triggerPostShockwave(st2, { u: 0.5, v: 0.5, strength: 0.25 });
  triggerPostShockwave(st2, { u: 0.8, v: 0.8, strength: 0.95 });
  triggerPostShockwave(st2, { u: 0.65, v: 0.35, strength: 1.1 });
  assert.equal(st2.shockwaves.length, 3);
  assert.ok(Math.abs(st2.shockwaves[1].u - 0.65) < 1e-6);

  assert.equal(triggerPostShockwave(st2, { u: 0.5, v: 0.5, strength: 0 }), null);
  const clamped = triggerPostShockwave(createPostFxState(), { u: -0.4, v: 1.8, strength: 0.8 });
  assert.equal(clamped.u, 0);
  assert.equal(clamped.v, 1);
});

test('stepPostFxState ramps cinema/event parameters and decays damageFlash & splashFlare cleanly', () => {
  const st = createPostFxState();
  triggerPostShockwave(st, { u: 0.5, v: 0.5, strength: 1.0, maxRadius: 0.4, speed: 1.0 });
  triggerPostDamageFlash(st, 0.9);
  triggerPostSplashFlare(st, { u: 0.72, v: 0.35, intensity: 1.0 });
  const initialRadius = st.shockwaves[0].radius;

  stepPostFxState(st, 0.016, {
    aspect: 1.77,
    theme: 'hormuz',
    opticsMode: 'flir',
    gForce: 0.85,
    altBlend: 1.0,
    scanlinesEnabled: true,
    machWarp: 1.0,
    heatHaze: 0.8,
    dangerPulse: 0.9,
    superGlow: 0.6,
    jetScreenU: 0.3,
    jetScreenV: 0.7
  });

  assert.equal(st.gradeMode, THEATER_GRADE_MODES.hormuz);
  assert.equal(st.opticsMode, SHADER_OPTICS_MODES.flir);
  assert.ok(st.gForce > 0.05 && st.gForce < 0.5);
  assert.ok(st.altBlend > 0.04 && st.altBlend < 0.5);
  assert.ok(st.damageFlash > 0.5 && st.damageFlash < 0.9);
  assert.ok(st.splashFlare > 0.7 && st.splashFlare < 1.0);
  assert.ok(st.shockwaves[0].radius > initialRadius);

  for (let i = 0; i < 60; i++) {
    stepPostFxState(st, 0.025, {
      theme: 'hormuz',
      opticsMode: 'flir',
      gForce: 0.85,
      altBlend: 1.0,
      machWarp: 1.0,
      heatHaze: 0.8,
      dangerPulse: 0.0,
      jetScreenU: 0.3,
      jetScreenV: 0.7
    });
  }

  assert.equal(st.shockwaves.length, 0);
  assert.ok(st.machWarp > 0.98);
  assert.ok(st.gForce > 0.82);
  assert.ok(st.altBlend > 0.98);
  assert.equal(st.damageFlash, 0);
  assert.ok(st.splashFlare < 0.05);
});

test('packPostFxUniforms guarantees finite values, clamps UVs, and reuses all 8 vec4 buffers in-place', () => {
  const dirtyState = {
    time: Number.NaN,
    aspect: Number.POSITIVE_INFINITY,
    gradeMode: 99,
    gradeStrength: 4.5,
    dangerPulse: -2.0,
    bloomLift: Number.NaN,
    nightFactor: 3.0,
    superGlow: -0.5,
    machWarp: 2.4,
    heatHaze: Number.NEGATIVE_INFINITY,
    jetScreenU: -0.7,
    jetScreenV: 1.9,
    opticsMode: 'vhs',
    gForce: 2.2,
    altBlend: -0.4,
    scanlinesEnabled: 0,
    damageFlash: 3.1,
    splashFlare: -1.0,
    flareU: 2.0,
    flareV: -0.5,
    shockwaves: [
      { u: -1.5, v: 2.5, radius: 0.25, strength: 0.9 }
    ]
  };

  const keys = ['uTimeAspect', 'uGradeParams', 'uWarpParams', 'uCinemaParams', 'uEventParams', 'uShock0', 'uShock1', 'uShock2'];
  const prealloc = Object.fromEntries(keys.map((k) => [k, new Float32Array(4)]));
  const originalRef = prealloc.uTimeAspect;

  const packed = packPostFxUniforms(dirtyState, prealloc);
  assert.equal(packed, prealloc);
  assert.equal(packed.uTimeAspect, originalRef);

  for (const key of keys) {
    assert.ok(packed[key] instanceof Float32Array);
    assert.equal(packed[key].length, 4);
    for (let i = 0; i < 4; i++) {
      assert.ok(Number.isFinite(packed[key][i]), `${key}[${i}] must be finite`);
    }
  }

  assert.equal(packed.uCinemaParams[0], SHADER_OPTICS_MODES.vhs);
  assert.equal(packed.uCinemaParams[1], 1);
  assert.equal(packed.uCinemaParams[2], 0);
  assert.equal(packed.uCinemaParams[3], 0);
  assert.equal(packed.uEventParams[0], 1);
  assert.equal(packed.uEventParams[1], 0);
  assert.equal(packed.uEventParams[2], 1);
  assert.equal(packed.uEventParams[3], 0);
  assert.equal(packed.uWarpParams[2], 0);
  assert.equal(packed.uWarpParams[3], 1);
  assert.equal(packed.uShock0[0], 0);
  assert.equal(packed.uShock0[1], 1);
  assert.deepEqual(Array.from(packed.uShock1), [0.5, 0.5, 0, 0]);
  assert.deepEqual(Array.from(packed.uShock2), [0.5, 0.5, 0, 0]);
});

test('CORONADO_POST_FRAG satisfies PixiJS v8 GLSL300 full-screen filter contract', () => {
  assert.equal(typeof CORONADO_POST_FRAG, 'string');
  const requiredTokens = [
    'in vec2 vTextureCoord;',
    'out vec4 finalColor;',
    'uniform sampler2D uTexture;',
    'uniform vec4 uInputSize;',
    'uniform vec4 uOutputFrame;',
    'uniform vec4 uTimeAspect;',
    'uniform vec4 uGradeParams;',
    'uniform vec4 uWarpParams;',
    'uniform vec4 uCinemaParams;',
    'uniform vec4 uEventParams;',
    'uniform vec4 uShock0;',
    'uniform vec4 uShock1;',
    'uniform vec4 uShock2;',
    'uOutputFrame.zw * uInputSize.zw',
    'clamp(',
    'finalColor = vec4(outRgb, outA);'
  ];
  for (const token of requiredTokens) {
    assert.ok(CORONADO_POST_FRAG.includes(token), `CORONADO_POST_FRAG must include "${token}"`);
  }
  assert.equal(/\(\s*in\s+vec|\,\s*in\s+vec/.test(CORONADO_POST_FRAG), false);
});

test('createCoronadoPostFilter passes expected GLSL and 8 vec4 uniforms to Filter.from', () => {
  assert.throws(() => createCoronadoPostFilter({}), /requires/);

  let captured = null;
  const mockFilter = {
    from(opts) {
      captured = opts;
      return { mock: true, resources: opts.resources };
    }
  };
  const fakeVert = 'in vec2 aPosition; out vec2 vTextureCoord; void main() {}';
  const result = createCoronadoPostFilter({ Filter: mockFilter, defaultFilterVert: fakeVert });

  assert.equal(result.mock, true);
  assert.equal(captured.gl.vertex, fakeVert);
  assert.equal(captured.gl.fragment, CORONADO_POST_FRAG);

  const uniforms = captured.resources.postUniforms;
  for (const key of ['uTimeAspect', 'uGradeParams', 'uWarpParams', 'uCinemaParams', 'uEventParams', 'uShock0', 'uShock1', 'uShock2']) {
    assert.equal(uniforms[key].type, 'vec4<f32>');
    assert.ok(uniforms[key].value instanceof Float32Array);
    assert.equal(uniforms[key].value.length, 4);
  }
});
