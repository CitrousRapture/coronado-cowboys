import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CORONADO_POST_FRAG,
  POST_FX_CFG,
  THEATER_GRADE_MODES,
  createCoronadoPostFilter,
  createPostFxState,
  packPostFxUniforms,
  resolveTheaterGradeMode,
  stepPostFxState,
  triggerPostShockwave
} from '../src/vfx/PixiPostShaders.js';

test('THEATER_GRADE_MODES and POST_FX_CFG expose expected constants', () => {
  assert.deepEqual(THEATER_GRADE_MODES, {
    ocean: 0,
    hormuz: 1,
    night: 2,
    super: 3,
    desert: 4
  });
  assert.equal(POST_FX_CFG.maxShockwaves, 3);
  assert.ok(POST_FX_CFG.defaultShockStrength > 0);
  assert.ok(POST_FX_CFG.defaultShockMaxRadius > 0);
  assert.ok(POST_FX_CFG.defaultShockSpeed > 0);
});

test('resolveTheaterGradeMode prioritizes superActive > isNight > theater theme', () => {
  assert.equal(resolveTheaterGradeMode({ theme: 'ocean' }), THEATER_GRADE_MODES.ocean);
  assert.equal(resolveTheaterGradeMode({ theme: 'coronado' }), THEATER_GRADE_MODES.ocean);
  assert.equal(resolveTheaterGradeMode({ theme: 'hormuz' }), THEATER_GRADE_MODES.hormuz);
  assert.equal(resolveTheaterGradeMode({ theme: 'persian_gulf' }), THEATER_GRADE_MODES.hormuz);
  assert.equal(resolveTheaterGradeMode({ theme: 'desert' }), THEATER_GRADE_MODES.desert);
  assert.equal(resolveTheaterGradeMode({ theme: 'chinalake' }), THEATER_GRADE_MODES.desert);
  assert.equal(resolveTheaterGradeMode({ theme: 'miramar' }), THEATER_GRADE_MODES.desert);
  assert.equal(resolveTheaterGradeMode({ theme: 'area51' }), THEATER_GRADE_MODES.desert);

  // Night Ops overrides theater theme
  assert.equal(
    resolveTheaterGradeMode({ theme: 'hormuz', isNight: true, superActive: false }),
    THEATER_GRADE_MODES.night
  );
  assert.equal(
    resolveTheaterGradeMode({ theme: 'area51', isNight: true, superActive: false }),
    THEATER_GRADE_MODES.night
  );

  // Super Mode overrides both theater theme and Night Ops
  assert.equal(
    resolveTheaterGradeMode({ theme: 'hormuz', isNight: true, superActive: true }),
    THEATER_GRADE_MODES.super
  );

  // Safe fallback for missing/unknown values
  assert.equal(resolveTheaterGradeMode(), THEATER_GRADE_MODES.ocean);
  assert.equal(resolveTheaterGradeMode({ theme: 'unknown_theater' }), THEATER_GRADE_MODES.ocean);
});

test('triggerPostShockwave caps at 3 active and replaces weakest or oldest', () => {
  const st = createPostFxState();

  // Fill 3 slots with equal strength -> 4th replaces oldest (slot 0)
  triggerPostShockwave(st, { u: 0.1, v: 0.2, strength: 1.0 });
  triggerPostShockwave(st, { u: 0.4, v: 0.5, strength: 1.0 });
  triggerPostShockwave(st, { u: 0.7, v: 0.8, strength: 1.0 });
  assert.equal(st.shockwaves.length, 3);

  triggerPostShockwave(st, { u: 0.9, v: 0.3, strength: 1.0 });
  assert.equal(st.shockwaves.length, 3);
  assert.ok(Math.abs(st.shockwaves[0].u - 0.9) < 1e-6, 'oldest slot should be replaced on equal strength');

  // Now test replacement of weakest slot when strengths differ
  const st2 = createPostFxState();
  triggerPostShockwave(st2, { u: 0.2, v: 0.2, strength: 1.2 });
  triggerPostShockwave(st2, { u: 0.5, v: 0.5, strength: 0.25 });
  triggerPostShockwave(st2, { u: 0.8, v: 0.8, strength: 0.95 });
  triggerPostShockwave(st2, { u: 0.65, v: 0.35, strength: 1.1 });
  assert.equal(st2.shockwaves.length, 3);
  assert.ok(Math.abs(st2.shockwaves[1].u - 0.65) < 1e-6, 'weakest slot should be replaced');

  // Non-positive strength is ignored; out-of-range UV is clamped
  assert.equal(triggerPostShockwave(st2, { u: 0.5, v: 0.5, strength: 0 }), null);
  const clamped = triggerPostShockwave(createPostFxState(), { u: -0.4, v: 1.8, strength: 0.8 });
  assert.equal(clamped.u, 0);
  assert.equal(clamped.v, 1);
});

test('stepPostFxState smoothly ramps parameters and expires completed shockwaves', () => {
  const st = createPostFxState();
  triggerPostShockwave(st, { u: 0.5, v: 0.5, strength: 1.0, maxRadius: 0.4, speed: 1.0 });
  const initialRadius = st.shockwaves[0].radius;

  // Single 16ms frame smoothly ramps toward targets without snapping instantaneously
  stepPostFxState(st, 0.016, {
    aspect: 1.77,
    theme: 'hormuz',
    machWarp: 1.0,
    heatHaze: 0.8,
    dangerPulse: 0.9,
    superGlow: 0.6,
    jetScreenU: 0.3,
    jetScreenV: 0.7
  });

  assert.equal(st.gradeMode, THEATER_GRADE_MODES.hormuz);
  assert.ok(st.time > 0.015 && st.time < 0.017);
  assert.ok(st.machWarp > 0.05 && st.machWarp < 0.5, 'machWarp should smoothly ramp');
  assert.ok(st.heatHaze > 0.03 && st.heatHaze < 0.5, 'heatHaze should smoothly ramp');
  assert.ok(st.dangerPulse > 0.05 && st.dangerPulse < 0.5, 'dangerPulse should smoothly ramp');
  assert.ok(st.jetScreenU < 0.5 && st.jetScreenU > 0.3, 'jetScreenU should smoothly track target');
  assert.ok(st.jetScreenV > 0.5 && st.jetScreenV < 0.7, 'jetScreenV should smoothly track target');
  assert.equal(st.shockwaves.length, 1);
  assert.ok(st.shockwaves[0].radius > initialRadius, 'shockwave radius should expand');
  assert.ok(st.shockwaves[0].strength < 1.0, 'shockwave strength should decay as it expands');

  // Advance enough time to converge ramps and expire shockwave
  for (let i = 0; i < 40; i++) {
    stepPostFxState(st, 0.02, {
      theme: 'hormuz',
      machWarp: 1.0,
      heatHaze: 0.8,
      dangerPulse: 0.0,
      jetScreenU: 0.3,
      jetScreenV: 0.7
    });
  }

  assert.equal(st.shockwaves.length, 0, 'shockwave should expire once radius exceeds maxRadius');
  assert.ok(st.machWarp > 0.98, 'machWarp should converge toward 1.0');
  assert.ok(st.dangerPulse < 0.05, 'dangerPulse should smoothly decay back near 0');
});

test('packPostFxUniforms guarantees finite values, clamps UVs, and reuses buffers in-place', () => {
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
    shockwaves: [
      { u: -1.5, v: 2.5, radius: 0.25, strength: 0.9 }
    ]
  };

  const prealloc = {
    uTimeAspect: new Float32Array(4),
    uGradeParams: new Float32Array(4),
    uWarpParams: new Float32Array(4),
    uShock0: new Float32Array(4),
    uShock1: new Float32Array(4),
    uShock2: new Float32Array(4)
  };
  const originalRef = prealloc.uTimeAspect;

  const packed = packPostFxUniforms(dirtyState, prealloc);
  assert.equal(packed, prealloc);
  assert.equal(packed.uTimeAspect, originalRef, 'should mutate Float32Array buffers in-place');

  for (const key of ['uTimeAspect', 'uGradeParams', 'uWarpParams', 'uShock0', 'uShock1', 'uShock2']) {
    assert.ok(packed[key] instanceof Float32Array);
    assert.equal(packed[key].length, 4);
    for (let i = 0; i < 4; i++) {
      assert.ok(Number.isFinite(packed[key][i]), `${key}[${i}] must be finite`);
    }
  }

  // UV clamping checks
  assert.equal(packed.uWarpParams[2], 0, 'jetScreenU clamped to >= 0');
  assert.equal(packed.uWarpParams[3], 1, 'jetScreenV clamped to <= 1');
  assert.equal(packed.uShock0[0], 0, 'shock u clamped to >= 0');
  assert.equal(packed.uShock0[1], 1, 'shock v clamped to <= 1');
  assert.ok(packed.uShock0[3] > 0.89 && packed.uShock0[3] < 0.91);

  // Inactive shock slots reset cleanly
  assert.deepEqual(Array.from(packed.uShock1), [0.5, 0.5, 0, 0]);
  assert.deepEqual(Array.from(packed.uShock2), [0.5, 0.5, 0, 0]);
});

test('CORONADO_POST_FRAG satisfies PixiJS v8 GLSL300 filter contract', () => {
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
    'uniform vec4 uShock0;',
    'uniform vec4 uShock1;',
    'uniform vec4 uShock2;',
    'uOutputFrame.zw * uInputSize.zw',
    'clamp(',
    'finalColor = vec4(outRgb, outA);'
  ];
  for (const token of requiredTokens) {
    assert.ok(
      CORONADO_POST_FRAG.includes(token),
      `CORONADO_POST_FRAG must include "${token}"`
    );
  }
  // Ensure no GLSL `in` parameter qualifiers inside function signatures that could collide with Pixi WebGL1 defines
  assert.equal(/\(\s*in\s+vec|\,\s*in\s+vec/.test(CORONADO_POST_FRAG), false);
});

test('createCoronadoPostFilter passes expected GLSL and uniform layout to Filter.from', () => {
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
  for (const key of ['uTimeAspect', 'uGradeParams', 'uWarpParams', 'uShock0', 'uShock1', 'uShock2']) {
    assert.equal(uniforms[key].type, 'vec4<f32>');
    assert.ok(uniforms[key].value instanceof Float32Array);
    assert.equal(uniforms[key].value.length, 4);
  }
});
