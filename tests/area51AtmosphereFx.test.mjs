import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import {
  computeBallastFlicker,
  computeDownwashImpulse,
  createDustFallPool,
  createArea51AtmosphereFx
} from '../src/area51/area51AtmosphereFx.js';
import { generateArea51Floor } from '../src/area51/area51MazeGenerator.js';
import { buildCarvedGraphFromMaze, buildCarvedSdfField, CARVED_STRATA } from '../src/area51/area51CarvedRock.js';

test('computeBallastFlicker is deterministic, bounded in [0.15, 1.15], mostly steady, and exhibits crisp dips over 10s', () => {
  const seeds = [1, 7.5, 42.3, 1986, 9001];

  for (const seed of seeds) {
    let minVal = Infinity;
    let maxVal = -Infinity;
    let steadySamples = 0;
    let dipSamples = 0;
    const totalSamples = 1000; // 10 seconds at 100Hz (10ms steps)

    for (let i = 0; i < totalSamples; i++) {
      const t = i * 0.01;
      const v1 = computeBallastFlicker(t, seed);
      const v2 = computeBallastFlicker(t, seed);

      // 100% deterministic for same (time, fixtureSeed)
      assert.equal(v1, v2, `Non-deterministic flicker at t=${t}, seed=${seed}`);
      assert.ok(Number.isFinite(v1), `Non-finite flicker value at t=${t}, seed=${seed}`);
      assert.ok(v1 >= 0.15 && v1 <= 1.15, `Out-of-bounds flicker ${v1} at t=${t}, seed=${seed}`);

      if (v1 < minVal) minVal = v1;
      if (v1 > maxVal) maxVal = v1;
      if (v1 >= 0.95 && v1 <= 1.05) steadySamples++;
      if (v1 < 0.65) dipSamples++;
    }

    assert.ok(steadySamples / totalSamples >= 0.55, `Expected mostly steady ballast for seed ${seed}, got ${steadySamples}/${totalSamples}`);
    assert.ok(dipSamples >= 5, `Expected real flicker dips over 10s for seed ${seed}, got ${dipSamples}`);
    assert.ok(minVal <= 0.55, `Expected crisp micro-arc dip <= 0.55 for seed ${seed}, got min ${minVal}`);
  }

  // Edge inputs must stay finite and bounded
  for (const [t, s] of [[0, 0], [-5.25, 3], [NaN, 12], [1.5, NaN]]) {
    const v = computeBallastFlicker(t, s);
    assert.ok(Number.isFinite(v) && v >= 0.15 && v <= 1.15);
  }
});

test('computeDownwashImpulse returns zero outside radius, pushes radially outward beneath saucer, avoids NaN at dist=0, and scales with throttle', () => {
  const shipPos = [10, 5, -20];
  const shipUp = [0, 1, 0];
  const maxR = 11.0;

  // Outside maxRadius (and exactly at maxRadius) -> exact zero vector
  assert.deepEqual(computeDownwashImpulse([25, 5, -20], shipPos, shipUp, 0.8, maxR), [0, 0, 0]);
  assert.deepEqual(computeDownwashImpulse([10 + maxR, 5, -20], shipPos, shipUp, 1.0, maxR), [0, 0, 0]);
  assert.deepEqual(computeDownwashImpulse([10, 5, -20], shipPos, shipUp, 0.8, 0), [0, 0, 0]);

  // Coincident point (dist === 0) and exact axis beneath ship -> zero NaN
  const atCenter = computeDownwashImpulse(shipPos, shipPos, shipUp, 0.7, maxR);
  assert.equal(atCenter.length, 3);
  for (const c of atCenter) assert.ok(Number.isFinite(c), `Expected finite impulse at dist=0, got ${atCenter}`);

  const onAxisBelow = computeDownwashImpulse([10, 2, -20], shipPos, shipUp, 0.7, maxR);
  for (const c of onAxisBelow) assert.ok(Number.isFinite(c));
  assert.ok(onAxisBelow[1] < 0, `Expected downward jet directly beneath saucer axis, got ${onAxisBelow}`);

  // Outward radial repulsion beneath saucer across multiple azimuths
  const offsets = [
    [3.0, -2.5, 0.0],
    [-3.0, -2.5, 0.0],
    [0.0, -2.5, 3.0],
    [2.2, -2.0, -2.2]
  ];
  for (const off of offsets) {
    const p = [shipPos[0] + off[0], shipPos[1] + off[1], shipPos[2] + off[2]];
    const imp = computeDownwashImpulse(p, shipPos, shipUp, 0.8, maxR);
    for (const c of imp) assert.ok(Number.isFinite(c));
    const radialDot = imp[0] * off[0] + imp[2] * off[2];
    assert.ok(radialDot > 0.5, `Expected positive outward radial repulsion for offset ${off}, got dot=${radialDot}`);
  }

  // Smooth inverse-distance falloff: closer particle receives stronger impulse than farther particle
  const nearImp = computeDownwashImpulse([12.5, 3.0, -20], shipPos, shipUp, 0.8, maxR);
  const farImp = computeDownwashImpulse([18.5, 3.0, -20], shipPos, shipUp, 0.8, maxR);
  const nearMag = Math.hypot(nearImp[0], nearImp[1], nearImp[2]);
  const farMag = Math.hypot(farImp[0], farImp[1], farImp[2]);
  assert.ok(nearMag > farMag && farMag > 0, `Expected smooth falloff near=${nearMag} > far=${farMag}`);

  // Ventral amplification: particle beneath saucer feels stronger wash than symmetric point above
  const belowImp = computeDownwashImpulse([13.0, 2.5, -20], shipPos, shipUp, 0.8, maxR);
  const aboveImp = computeDownwashImpulse([13.0, 7.5, -20], shipPos, shipUp, 0.8, maxR);
  assert.ok(
    Math.hypot(...belowImp) > Math.hypot(...aboveImp),
    'Expected ventral gravity amplifier downwash to be stronger below saucer than above'
  );

  // Scales monotonically with throttle
  const testPt = [13.2, 2.8, -20.0];
  const lowMag = Math.hypot(...computeDownwashImpulse(testPt, shipPos, shipUp, 0.15, maxR));
  const midMag = Math.hypot(...computeDownwashImpulse(testPt, shipPos, shipUp, 0.55, maxR));
  const highMag = Math.hypot(...computeDownwashImpulse(testPt, shipPos, shipUp, 1.0, maxR));
  assert.ok(highMag > midMag && midMag > lowMag, `Expected throttle scaling: ${lowMag} < ${midMag} < ${highMag}`);

  // Supports THREE.Vector3 inputs cleanly
  const vImp = computeDownwashImpulse(
    new THREE.Vector3(13, 3, -20),
    new THREE.Vector3(10, 5, -20),
    new THREE.Vector3(0, 1, 0),
    0.75,
    maxR
  );
  assert.ok(vImp[0] > 0 && Number.isFinite(vImp[1]) && Number.isFinite(vImp[2]));
});

test('createDustFallPool handles burst spawning, gravity fall, expiration/recycling, and zero NaN', () => {
  const pool = createDustFallPool(32, 1986);
  assert.equal(pool.maxParticles, 32);
  assert.equal(pool.activeCount, 0);

  // Trigger a ceiling impact burst
  const spawned = pool.triggerBurst([0, 8, -12], [0, -1, 0], 1.0);
  assert.ok(spawned >= 10 && spawned <= 32);
  assert.equal(pool.activeCount, spawned);

  let pebbleCount = 0;
  let puffCount = 0;
  let avgYBefore = 0;
  for (let i = 0; i < pool.maxParticles; i++) {
    const pt = pool.getParticle(i);
    if (!pt.active) continue;
    if (pt.kind === 1) pebbleCount++;
    else puffCount++;
    avgYBefore += pt.pos[1];
  }
  avgYBefore /= spawned;
  assert.ok(pebbleCount > 0 && puffCount > 0, 'Expected mix of rock flecks and dust puffs');

  // Step 0.35s forward and confirm gravity drops average height downward with zero NaN
  pool.step(0.35);
  let avgYAfter = 0;
  let aliveNow = 0;
  for (let i = 0; i < pool.maxParticles; i++) {
    const pt = pool.getParticle(i);
    if (!pt.active) continue;
    aliveNow++;
    for (const v of [...pt.pos, ...pt.vel, ...pt.rot, pt.age, pt.life, pt.size]) {
      assert.ok(Number.isFinite(v), 'Expected zero NaN after stepping dust pool');
    }
    avgYAfter += pt.pos[1];
  }
  assert.ok(aliveNow > 0);
  avgYAfter /= aliveNow;
  assert.ok(avgYAfter < avgYBefore - 0.4, `Expected downward gravity fall: before=${avgYBefore}, after=${avgYAfter}`);

  // Invalid dt values are ignored safely without NaN
  pool.step(0);
  pool.step(-0.2);
  pool.step(NaN);
  for (let i = 0; i < pool.pos.length; i++) {
    assert.ok(Number.isFinite(pool.pos[i]) && Number.isFinite(pool.vel[i]));
  }

  // Advance well past max particle lifetime -> all expire cleanly
  pool.step(4.0);
  assert.equal(pool.activeCount, 0);

  // Rapid bursts exceeding capacity recycle slots cleanly without exceeding maxParticles
  for (let b = 0; b < 6; b++) {
    pool.triggerBurst([b * 2, 6, -b], [0, 0, 0], 1.5); // also tests zero-length normal fallback
    pool.step(0.05);
  }
  assert.ok(pool.activeCount > 0 && pool.activeCount <= pool.maxParticles);
  for (let i = 0; i < pool.pos.length; i++) {
    assert.ok(Number.isFinite(pool.pos[i]) && Number.isFinite(pool.vel[i]));
  }
});

test('createArea51AtmosphereFx builds SSR-safe Stratum I and Stratum II rigs with flicker, beacons, survey lasers, and impact dust', () => {
  const assertSsrSafeMaterials = (rootGroup) => {
    let transparentMatCount = 0;
    rootGroup.traverse((obj) => {
      if (!obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m.transparent) {
          transparentMatCount++;
          assert.equal(m.depthWrite, false, 'Transparent material must set depthWrite: false');
          assert.equal(m.blending, THREE.CustomBlending, 'Transparent material must use THREE.CustomBlending');
          assert.equal(m.blendSrc, THREE.SrcAlphaFactor);
          assert.equal(m.blendDst, THREE.OneFactor);
          assert.equal(m.blendSrcAlpha, THREE.ZeroFactor);
          assert.equal(m.blendDstAlpha, THREE.OneFactor);
        }
      }
    });
    assert.ok(transparentMatCount > 0, 'Expected at least one SSR-safe transparent material');
  };

  // Stratum I rig with real carved SDF field
  const maze1 = generateArea51Floor(1, 1986);
  const graph1 = buildCarvedGraphFromMaze(maze1);
  const sdfField1 = buildCarvedSdfField(graph1, CARVED_STRATA[1], true);
  const fixtures1 = Array.from({ length: 24 }, (_, i) => ({
    pos: [i * 4, 8, -i * 3],
    col: [1.0, 0.96, 0.9]
  }));

  const fx1 = createArea51AtmosphereFx({
    graph: graph1,
    floorNum: 1,
    fixtures: fixtures1,
    anomaly: maze1.anomaly,
    sdfField: sdfField1,
    seed: 1986
  });

  assertSsrSafeMaterials(fx1.group);
  assert.equal(fx1.beaconCount, 0);
  assert.equal(fx1.laserCount, 0);
  assert.ok(fx1.agingFixtureIndices.length >= 3 && fx1.agingFixtureIndices.length <= 6, 'Expected ~18% aging fixtures');

  const agingSet = new Set(fx1.agingFixtureIndices);
  for (let i = 0; i < fixtures1.length; i++) {
    if (!agingSet.has(i)) {
      assert.equal(fx1.getFixtureFlickerScale(i, 3.25), 1.0);
    } else {
      let dipped = false;
      for (let s = 0; s < 500; s++) {
        const val = fx1.getFixtureFlickerScale(i, s * 0.02);
        assert.ok(val >= 0.15 && val <= 1.15);
        if (val < 0.7) dipped = true;
      }
      assert.ok(dipped, `Expected aging fixture ${i} to flicker over 10s`);
    }
  }

  fx1.triggerImpactDust([0, 6, -10], [0, -1, 0], 1.2);
  assert.ok(fx1.dustPool.activeCount > 0);
  assert.doesNotThrow(() => {
    fx1.update(0.016, 1.0, { pos: [0, 0, -10], basis: { up: [0, 1, 0] }, throttle: 0.9 }, [0, 2, -2]);
    fx1.update(0.016, 1.016, { pos: [40, 0, -50], basis: { up: [0, 1, 0] }, throttle: 0.6 }, [40, 2, -42]);
    fx1.dispose();
  });

  // Stratum II rig (Emergency Beacons + Survey Laser Grids + Volcanic Embers)
  const maze2 = generateArea51Floor(2, 1986);
  const graph2 = buildCarvedGraphFromMaze(maze2);
  const fx2 = createArea51AtmosphereFx({
    graph: graph2,
    floorNum: 2,
    fixtures: fixtures1,
    anomaly: maze2.anomaly,
    seed: 1986
  });

  assertSsrSafeMaterials(fx2.group);
  assert.ok(fx2.beaconCount >= 2 && fx2.beaconCount <= 3, `Expected 2-3 Stratum II beacons, got ${fx2.beaconCount}`);
  assert.ok(fx2.laserCount >= 3 && fx2.laserCount <= 4, `Expected 3-4 Stratum II survey lasers, got ${fx2.laserCount}`);

  assert.doesNotThrow(() => {
    fx2.triggerImpactDust([2, 5, -18], [-1, 0, 0], 1.0);
    fx2.update(0.016, 2.5, { pos: [0, 0, -18], basis: { up: [0, 1, 0] }, throttle: 1.0 }, [0, 2, -10], { horizonBend: 0.0 });
    fx2.dispose();
  });
});
