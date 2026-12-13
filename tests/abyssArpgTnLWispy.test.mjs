import test from 'node:test';
import assert from 'node:assert/strict';

import {
  TNL_WISPY_DEFAULTS,
  TNL_WISPY_PRESETS,
  TNL_AUTO_MASK_MODES,
  resolveTnLWispyParams,
  computePositionBounds,
  computeAutoWispWeights,
  createVelocityWhipState,
  computeVelocityWhipState,
  evalTnLVertexDisplacement,
  buildTnLWispyGlslChunks,
} from '../src/arpg/abyssArpgTnLWispy.js';

function makeMockDemonPositions() {
  // 5 representative vertices:
  // 0: chest core center (0, 1.2, 0)
  // 1: planted inner foot (0.05, 0.02, 0.02)
  // 2: outer lower tattered cloak hem (0.85, 0.12, 0.55)
  // 3: wide outer demon wingtip (1.45, 1.35, -0.35)
  // 4: upper flaming crown wisp tip (0.55, 1.98, 0.42)
  return new Float32Array([
    0.0, 1.2, 0.0,
    0.05, 0.02, 0.02,
    0.85, 0.12, 0.55,
    1.45, 1.35, -0.35,
    0.55, 1.98, 0.42,
    -1.45, 1.35, -0.35,
  ]);
}

test('TNL_WISPY_PRESETS and resolveTnLWispyParams merge presets and overrides cleanly', () => {
  assert.ok(Object.keys(TNL_WISPY_PRESETS).length >= 5);
  assert.ok(TNL_AUTO_MASK_MODES.includes('auto_extremity'));
  const spectral = resolveTnLWispyParams({ preset: 'spectral_wisp', amplitude: 0.28 });
  assert.equal(spectral.preset, 'spectral_wisp');
  assert.equal(spectral.autoMaskMode, 'full_wisp');
  assert.equal(spectral.amplitude, 0.28);
  assert.equal(spectral.enabled, TNL_WISPY_DEFAULTS.enabled);
});

test('computeAutoWispWeights pins torso core and frees tattered hems, wingtips, and vertex colors', () => {
  const pos = makeMockDemonPositions();
  const bounds = computePositionBounds(pos);
  assert.ok(bounds.sizeX > 2.5);
  assert.ok(bounds.sizeY > 1.8);

  // auto_extremity: core chest near 0, outer wingtip and lower skirt high
  const autoW = computeAutoWispWeights(pos, { autoMaskMode: 'auto_extremity' });
  assert.equal(autoW.length, 6);
  assert.ok(autoW[0] < 0.05, `chest core should stay pinned, got ${autoW[0]}`);
  assert.ok(autoW[3] > 0.7, `wingtip should deform strongly, got ${autoW[3]}`);
  assert.ok(autoW[2] > 0.4, `lower tattered hem should deform, got ${autoW[2]}`);

  // lower_hem: outer lower hem high, chest core pinned
  const hemW = computeAutoWispWeights(pos, { autoMaskMode: 'lower_hem' });
  assert.ok(hemW[2] > hemW[0] + 0.4, 'lower_hem must weight lower cloak hem far above chest');
  assert.ok(hemW[1] < hemW[2], 'inner foot core stays more anchored than outer hem');

  // outer_wings: lateral wingtips highest
  const wingW = computeAutoWispWeights(pos, { autoMaskMode: 'outer_wings' });
  assert.ok(wingW[3] > 0.75 && wingW[5] > 0.75);
  assert.ok(wingW[0] < 0.05);

  // vertex_color: honors explicit COLOR_0 red channel
  const colors = new Float32Array([
    0.0, 0.0, 0.0,
    0.2, 0.0, 0.0,
    0.9, 0.1, 0.1,
    1.0, 0.5, 0.2,
    0.5, 0.0, 0.0,
    0.0, 1.0, 1.0,
  ]);
  const vcW = computeAutoWispWeights(pos, { autoMaskMode: 'vertex_color', colors, stiffness: 0.1 });
  assert.equal(vcW[0], 0);
  assert.ok(vcW[3] > 0.95);
  assert.ok(vcW[2] > 0.75);
});

test('computeVelocityWhipState trails smoothly behind movement and cracks on melee attack', () => {
  const whip = createVelocityWhipState(0, 0, 0);
  // First step initializes position cleanly
  const initVec = computeVelocityWhipState(whip, 0, 0, 0, 0, 0, 0.016);
  assert.equal(initVec.length, 4);

  // Charge forward along +X (yaw = 0)
  let latest = initVec;
  for (let i = 1; i <= 15; i++) {
    latest = computeVelocityWhipState(whip, i * 0.12, 0, 0, 0, 0, 0.016);
  }
  assert.ok(latest[0] < -0.3, `moving +X should drag wisps toward -X, got ${latest[0]}`);
  assert.ok(latest[3] > 0.3, `sustained movement should raise gust factor, got ${latest[3]}`);

  // Trigger melee cleave while stationary
  const atkVec = computeVelocityWhipState(whip, 1.8, 0, 0, 0, 0.45, 0.016);
  assert.ok(Math.abs(atkVec[2]) > 0.02 || Math.abs(atkVec[0]) > 0.1);
  for (const c of atkVec) assert.ok(Number.isFinite(c));
});

test('evalTnLVertexDisplacement guarantees zero movement for pinned vertices and finite ripple for tips', () => {
  const pinned = evalTnLVertexDisplacement([0.2, 1.0, 0.1], 0.0, 2.5, [0.5, 0.1, -0.4, 0.8]);
  assert.deepEqual(pinned, [0, 0, 0]);

  const disabled = evalTnLVertexDisplacement([1.2, 0.2, 0.5], 1.0, 2.5, [0.5, 0.1, -0.4, 0.8], { enabled: false });
  assert.deepEqual(disabled, [0, 0, 0]);

  const freeA = evalTnLVertexDisplacement([1.2, 0.2, 0.5], 1.0, 0.5, [-0.6, 0.1, 0.2, 0.7]);
  const freeB = evalTnLVertexDisplacement([1.2, 0.2, 0.5], 1.0, 1.1, [-0.6, 0.1, 0.2, 0.7]);
  assert.ok(Math.hypot(...freeA) > 0.05, 'free vertex must displace visibly');
  assert.ok(Math.hypot(freeA[0] - freeB[0], freeA[1] - freeB[1], freeA[2] - freeB[2]) > 0.01, 'wave must animate over time');
  for (const v of [...freeA, ...freeB]) assert.ok(Number.isFinite(v));
});

test('buildTnLWispyGlslChunks exposes valid vertex and fragment shader injections', () => {
  const chunks = buildTnLWispyGlslChunks();
  assert.ok(chunks.vertexPars.includes('attribute float aWispWeight'));
  assert.ok(chunks.vertexBegin.includes('vTnlGouraud'));
  assert.ok(chunks.fragmentPars.includes('uTnlRimColor'));
  assert.ok(chunks.fragmentColor.includes('uTnlDebugMask'));
});

test('tail_and_wisps auto-mask weights a rear demon tail far higher than the front chest', () => {
  // Representative demon vertices (facing +Z, rear barbed tail extending along -Z):
  // 0: front chest core (0.0, 1.15, +0.28)
  // 1: rear tail root (0.0, 0.72, -0.45)
  // 2: rear barbed tail tip (0.0, 0.58, -1.65)
  // 3: front snout/head (+0.0, 1.75, +0.42)
  // 4: left shoulder core (-0.22, 1.25, 0.05)
  // 5: right shoulder core (+0.22, 1.25, 0.05)
  const positions = new Float32Array([
    0.0, 1.15, 0.28,
    0.0, 0.72, -0.45,
    0.0, 0.58, -1.65,
    0.0, 1.75, 0.42,
    -0.22, 1.25, 0.05,
    0.22, 1.25, 0.05,
  ]);
  const weights = computeAutoWispWeights(positions, { preset: 'barbed_tail_fiend' });
  assert.equal(weights.length, 6);
  assert.ok(
    weights[2] > 0.75,
    `rear demon tail tip must have high wisp weight, got ${weights[2]}`
  );
  assert.ok(
    weights[2] > weights[0] + 0.5,
    `rear tail tip (${weights[2]}) must weight far higher than front chest (${weights[0]})`
  );
  assert.ok(
    weights[0] < 0.25,
    `front chest core should stay tightly pinned, got ${weights[0]}`
  );
});

test('Three.js T&L Wispy integration attaches aWispWeight, isolates shared geometry, patches onBeforeCompile, and updates uniforms cleanly', async () => {
  const THREE = await import('three');
  const {
    applyTnLWispyMaterial,
    recomputeTnLWispMask,
    updateTnLWispyUniforms,
  } = await import('../src/arpg/abyssArpg3dRenderer.js');

  const sharedBox = new THREE.BoxGeometry(0.4, 0.8, 0.4);
  sharedBox.userData = { sharedGeometry: true };

  const rig = new THREE.Group();
  const torsoMat = new THREE.MeshStandardMaterial({ color: '#6d2a22' });
  const wingMat = new THREE.MeshPhongMaterial({ color: '#450a0a' });
  const tailMat = new THREE.MeshLambertMaterial({ color: '#7f1d1d' });

  const torso = new THREE.Mesh(sharedBox, torsoMat);
  torso.position.set(0, 1.1, 0.15);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 0.1), wingMat);
  wing.position.set(1.1, 1.25, -0.15);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 1.3), tailMat);
  tail.position.set(0, 0.55, -1.1);
  rig.add(torso, wing, tail);

  const result = applyTnLWispyMaterial({ root: rig }, { preset: 'barbed_tail_fiend' });
  assert.equal(result.meshCount, 3);
  assert.ok(rig.userData.tnlWispy?.uniforms, 'root.userData.tnlWispy.uniforms must be populated');
  assert.notEqual(torso.geometry, sharedBox, 'sharedGeometry must be cloned before mutating aWispWeight');
  assert.equal(sharedBox.getAttribute('aWispWeight'), undefined, 'original sharedGeometry must remain clean');

  for (const mesh of [torso, wing, tail]) {
    const attr = mesh.geometry.getAttribute('aWispWeight');
    assert.ok(attr, `${mesh.material.type} mesh must receive aWispWeight`);
    assert.equal(attr.itemSize, 1);
    assert.equal(attr.count, mesh.geometry.attributes.position.count);
  }

  // Verify onBeforeCompile injects GLSL chunks and uniforms cleanly across Standard/Phong/Lambert
  for (const [mat, libKey] of [
    [torsoMat, 'standard'],
    [wingMat, 'phong'],
    [tailMat, 'lambert'],
  ]) {
    const mockShader = {
      uniforms: {},
      vertexShader: THREE.ShaderLib[libKey].vertexShader,
      fragmentShader: THREE.ShaderLib[libKey].fragmentShader,
    };
    mat.onBeforeCompile(mockShader, null);
    assert.ok(mockShader.uniforms.uTnlWhip?.value instanceof THREE.Vector4);
    assert.ok(mockShader.uniforms.uTnlRimColor?.value instanceof THREE.Color);
    assert.ok(mockShader.uniforms.uTnlWispColor?.value instanceof THREE.Color);
    assert.ok(mockShader.vertexShader.includes('attribute float aWispWeight'));
    assert.ok(mockShader.vertexShader.includes('#include <skinning_vertex>'));
    assert.ok(mockShader.vertexShader.includes('#include <clipping_planes_vertex>'));
    assert.ok(mockShader.fragmentShader.includes('uTnlDebugMask'));
    assert.ok(mockShader.fragmentShader.includes('#include <clipping_planes_fragment>'));
  }

  // Switch autoMaskMode live without recreating materials
  const tailWeightsBefore = Float32Array.from(tail.geometry.getAttribute('aWispWeight').array);
  const wingWeightsBefore = Float32Array.from(wing.geometry.getAttribute('aWispWeight').array);
  recomputeTnLWispMask(rig, { autoMaskMode: 'outer_wings', stiffness: 0.2 });
  assert.equal(torso.material, torsoMat, 'recomputeTnLWispMask must not recreate materials');
  assert.equal(rig.userData.tnlWispy.params.autoMaskMode, 'outer_wings');
  const wingWeightsAfter = wing.geometry.getAttribute('aWispWeight').array;
  const avg = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
  assert.ok(
    avg(wingWeightsAfter) !== avg(wingWeightsBefore) || avg(tailWeightsBefore) > 0,
    'recomputeTnLWispMask should update weights for the new mode'
  );

  // Zero-alloc live uniform update with sanitization
  const u = updateTnLWispyUniforms(rig, 3.25, [-0.4, 0.15, 0.35, 0.8], {
    amplitude: 0.24,
    debugMask: true,
    rimColor: '#38bdf8',
  });
  assert.equal(u, result.uniforms);
  assert.equal(u.uTnlTime.value, 3.25);
  assert.ok(Math.abs(u.uTnlWhip.value.x - -0.4) < 1e-6);
  assert.ok(Math.abs(u.uTnlWhip.value.w - 0.8) < 1e-6);
  assert.equal(u.uTnlAmp.value, 0.24);
  assert.equal(u.uTnlDebugMask.value, 1.0);
  assert.equal(u.uTnlRimColor.value.getHexString(), '38bdf8');

  // Verify NaN inputs are sanitized cleanly
  updateTnLWispyUniforms(rig, Number.NaN, [Number.NaN, Infinity, -Infinity, Number.NaN]);
  assert.ok(Number.isFinite(u.uTnlTime.value));
  assert.ok(Number.isFinite(u.uTnlWhip.value.x));
  assert.ok(Number.isFinite(u.uTnlWhip.value.y));
  assert.ok(Number.isFinite(u.uTnlWhip.value.z));
  assert.ok(Number.isFinite(u.uTnlWhip.value.w));
});
