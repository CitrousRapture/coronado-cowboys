import test from 'node:test';
import assert from 'node:assert/strict';
import { AIRCRAFT } from '../src/data/aircraft.js';
import {
  AFTERBURNER_TRAIL_FRAG,
  AFTERBURNER_TRAIL_VERT,
  TRAIL_LIMITS,
  TRAIL_MODES,
  TRAIL_PROFILES,
  computeWorldNozzlePositions,
  createAfterburnerTrailState,
  getTrailProfile,
  resetAfterburnerTrails,
  resolveAircraftNozzles,
  stepAfterburnerTrails,
  writeTrailsToBuffers
} from '../src/vfx/AfterburnerTrailSystem.js';

function allocBuffers() {
  const maxQuads = TRAIL_LIMITS.maxRibbons * (TRAIL_LIMITS.maxPointsPerRibbon - 1);
  const maxVerts = maxQuads * 4;
  return {
    positions: new Float32Array(maxVerts * 2),
    uvs: new Float32Array(maxVerts * 2),
    metas: new Float32Array(maxVerts * 2),
    indices: new Uint32Array(maxQuads * 6)
  };
}

test('all 12 aircraft define calibrated exhausts, exhaustKind, and valid trail profiles', () => {
  assert.equal(AIRCRAFT.length, 12);
  for (const ac of AIRCRAFT) {
    assert.ok(Array.isArray(ac.exhausts), `${ac.id} exhausts array`);
    assert.ok(Number.isFinite(ac.exhaustY), `${ac.id} exhaustY finite`);
    assert.ok(ac.exhaustKind, `${ac.id} exhaustKind present`);
    assert.ok(ac.trailProfile && TRAIL_PROFILES[ac.trailProfile], `${ac.id} trailProfile registered`);

    const resolved = resolveAircraftNozzles(ac, 0);
    assert.equal(resolved.exhaustKind, ac.exhaustKind);
    assert.ok(resolved.trailAnchors.length <= TRAIL_LIMITS.maxRibbons, `${ac.id} ribbons <= maxRibbons`);

    const prof = getTrailProfile(ac);
    assert.equal(prof.id, ac.trailProfile);
    assert.equal(prof.kind, ac.exhaustKind);
  }
});

test('propulsion archetypes separate glowing fighters from non-glowing turboprop air turbulence', () => {
  const byId = Object.fromEntries(AIRCRAFT.map((a) => [a.id, a]));

  // Turboprop planes use translucent normal-blended helical prop-wash turbulence
  for (const id of ['e2c', 'ac130']) {
    const prof = getTrailProfile(byId[id]);
    assert.equal(prof.kind, 'propwash');
    assert.equal(prof.mode, TRAIL_MODES.propwash);
    assert.equal(prof.blend, 'normal');
    assert.ok(prof.cruiseIntensity > 0, `${id} emits subtle cruise prop-wash`);
  }
  assert.equal(byId.e2c.exhausts.length, 2);
  assert.equal(byId.ac130.exhausts.length, 4);

  // Supersonic fighters use additive Mach-diamond afterburners positioned at tailpipe lips
  for (const id of ['f14', 'f18', 'f35', 'f22', 'sr71', 'x29']) {
    const ac = byId[id];
    const prof = getTrailProfile(ac);
    assert.equal(prof.kind, 'afterburner');
    assert.equal(prof.mode, TRAIL_MODES.afterburner);
    assert.equal(prof.blend, 'add');
    assert.ok(ac.exhaustY >= 29, `${id} tailpipe should sit at aft lip (>= 29), got ${ac.exhaustY}`);
  }

  // Subsonic jets use normal-blended warm exhaust + turbulent smoke wake
  for (const id of ['a6', 'ea6b', 's3b']) {
    const prof = getTrailProfile(byId[id]);
    assert.equal(prof.kind, 'subsonic');
    assert.equal(prof.mode, TRAIL_MODES.subsonic);
    assert.equal(prof.blend, 'normal');
  }

  // Area 51 S-4 uses gravitic wake anchored at center
  const s4Noz = resolveAircraftNozzles(byId.s4, 0);
  assert.equal(s4Noz.exhaustKind, 'gravitic');
  assert.deepEqual(s4Noz.trailAnchors, [0]);
  assert.equal(getTrailProfile(byId.s4).mode, TRAIL_MODES.gravitic);
});

test('F-14A swing-wing sweep shifts calibrated nozzle coordinates aft', () => {
  const f14 = AIRCRAFT.find((a) => a.id === 'f14');
  const openNoz = resolveAircraftNozzles(f14, 0.1);
  const sweptNoz = resolveAircraftNozzles(f14, 0.9);
  assert.equal(openNoz.exhaustY, 31);
  assert.deepEqual(openNoz.exhausts, [-6.5, 6.5]);
  assert.equal(sweptNoz.exhaustY, 33);
  assert.deepEqual(sweptNoz.exhausts, [-6.0, 6.0]);
});

test('computeWorldNozzlePositions projects aft exhausts and bank foreshortening accurately', () => {
  const sr71 = AIRCRAFT.find((a) => a.id === 'sr71');
  // Heading East (0 rad): aft is -X, starboard (+sx) is +Y, port (-sx) is -Y
  const east = computeWorldNozzlePositions({ x: 100, y: 200, heading: 0 }, sr71, 1.0, 0.5, 0);
  assert.equal(east.nozzles.length, 2);
  assert.ok(Math.abs(east.nozzles[0].x - (100 - 29)) < 1e-6);
  assert.ok(Math.abs(east.nozzles[0].y - (200 - 6.1)) < 1e-6);
  assert.ok(Math.abs(east.nozzles[1].y - (200 + 6.1)) < 1e-6);

  // Heading North (-PI/2 rad): aft is +Y, starboard (+sx) is +X, port (-sx) is -X
  const north = computeWorldNozzlePositions({ x: 50, y: 80, heading: -Math.PI / 2 }, sr71, 1.2, 1.0, 0);
  assert.ok(Math.abs(north.nozzles[0].x - (50 - 12.2 * 1.2)) < 1e-6);
  assert.ok(Math.abs(north.nozzles[0].y - (80 + 29 * 1.2)) < 1e-6);
  assert.ok(Math.abs(north.nozzles[1].x - (50 + 12.2 * 1.2)) < 1e-6);
});

test('hanging afterburner trails linger in world space, drift with wind, break cleanly on re-burn, and expire', () => {
  const f14 = AIRCRAFT.find((a) => a.id === 'f14');
  const state = createAfterburnerTrailState();
  const bufs = allocBuffers();
  const player = { x: 0, y: 0, heading: 0, abActive: true, superActive: false, wingSweep: 0.9 };

  // Burn for 0.45s while banking through a curve
  let prof;
  for (let i = 0; i < 28; i++) {
    player.heading += 0.03;
    player.x += Math.cos(player.heading) * 14;
    player.y += Math.sin(player.heading) * 14;
    prof = stepAfterburnerTrails(state, {
      dt: 1 / 60,
      player,
      aircraftCfg: f14,
      playerScale: 1.0,
      bankScaleX: 0.85,
      wind: { vx: 40, vy: -20 }
    });
  }

  const burningStats = writeTrailsToBuffers(state, prof, bufs.positions, bufs.uvs, bufs.metas, bufs.indices);
  assert.ok(burningStats.quadCount >= 20, `expected hanging twin ribbon quads, got ${burningStats.quadCount}`);
  assert.ok(state.ribbons[0].count >= 10);
  assert.ok(state.ribbons[1].count >= 10);

  // Check vertex buffer integrity (no NaNs)
  for (let i = 0; i < burningStats.vertexCount * 2; i++) {
    assert.ok(Number.isFinite(bufs.positions[i]), 'position finite');
    assert.ok(Number.isFinite(bufs.uvs[i]), 'uv finite');
    assert.ok(Number.isFinite(bufs.metas[i]), 'meta finite');
  }

  // Cut afterburner and fly forward: existing trail MUST stay hanging in world space and drift with wind
  const snapPt0X = state.ribbons[0].pts[0].x;
  const snapPt0Y = state.ribbons[0].pts[0].y;
  player.abActive = false;
  for (let i = 0; i < 15; i++) {
    player.x += Math.cos(player.heading) * 10;
    player.y += Math.sin(player.heading) * 10;
    prof = stepAfterburnerTrails(state, {
      dt: 1 / 60,
      player,
      aircraftCfg: f14,
      playerScale: 1.0,
      wind: { vx: 60, vy: -30 }
    });
  }
  const hangingStats = writeTrailsToBuffers(state, prof, bufs.positions, bufs.uvs, bufs.metas, bufs.indices);
  assert.ok(hangingStats.quadCount >= 16, 'trail continues hanging after cutting throttle');
  assert.ok(state.ribbons[0].pts[0].x > snapPt0X, 'hanging trail drifts +X with east wind');
  assert.ok(state.ribbons[0].pts[0].y < snapPt0Y, 'hanging trail drifts -Y with north wind');

  // Re-engage afterburner far away: previous stroke must have breakAfter=true so no phantom bridge quad appears
  const lastOldIdx = state.ribbons[0].count - 1;
  assert.equal(state.ribbons[0].pts[lastOldIdx].breakAfter, true);
  player.abActive = true;
  player.x += 180;
  stepAfterburnerTrails(state, { dt: 1 / 60, player, aircraftCfg: f14, playerScale: 1.0 });
  assert.equal(state.ribbons[0].pts[lastOldIdx].breakAfter, true);

  // Advance past maxAge with throttle off: all ribbons expire cleanly to 0 quads
  player.abActive = false;
  for (let i = 0; i < 120; i++) {
    prof = stepAfterburnerTrails(state, { dt: 0.02, player, aircraftCfg: f14, playerScale: 1.0 });
  }
  const expiredStats = writeTrailsToBuffers(state, prof, bufs.positions, bufs.uvs, bufs.metas, bufs.indices);
  assert.equal(expiredStats.quadCount, 0);

  resetAfterburnerTrails(state);
  assert.equal(state.ribbons[0].count, 0);
});

test('AC-130H emits 4 helical prop-wash turbulence wakes and Super/Napalm overrides work cleanly', () => {
  const ac130 = AIRCRAFT.find((a) => a.id === 'ac130');
  const f14 = AIRCRAFT.find((a) => a.id === 'f14');
  const state = createAfterburnerTrailState();
  const bufs = allocBuffers();
  const player = { x: 0, y: 0, heading: -Math.PI / 2, abActive: false, superActive: false };

  let prof;
  for (let i = 0; i < 20; i++) {
    player.y -= 10;
    prof = stepAfterburnerTrails(state, {
      dt: 1 / 60,
      player,
      aircraftCfg: ac130,
      playerScale: 1.0,
      gNorm: 0.6
    });
  }

  assert.equal(prof.id, 'gunship_propwash');
  assert.equal(prof.mode, TRAIL_MODES.propwash);
  assert.equal(prof.blend, 'normal');
  for (let r = 0; r < 4; r++) {
    assert.ok(state.ribbons[r].count >= 5, `prop nacelle ${r} emits turbulence wake`);
  }
  const stats = writeTrailsToBuffers(state, prof, bufs.positions, bufs.uvs, bufs.metas, bufs.indices);
  assert.ok(stats.quadCount >= 20);

  // Super Mode and Napalm Wake relic overrides
  assert.equal(getTrailProfile(f14, { isSuper: true }).id, 'super_gold');
  assert.equal(getTrailProfile(f14, { hasNapalmWake: true }).id, 'napalm_fire');
  // Propwash stays propwash on Super unless Napalm Wake relic is active
  assert.equal(getTrailProfile(ac130, { isSuper: true }).id, 'gunship_propwash');
  assert.equal(getTrailProfile(ac130, { hasNapalmWake: true }).id, 'napalm_fire');

  // Shader sources are valid GLSL300 ES shaders containing all 4 propulsion branches
  assert.ok(AFTERBURNER_TRAIL_VERT.includes('#version 300 es'));
  assert.ok(AFTERBURNER_TRAIL_FRAG.includes('#version 300 es'));
  assert.ok(AFTERBURNER_TRAIL_FRAG.includes('mode < 0.5'));
  assert.ok(AFTERBURNER_TRAIL_FRAG.includes('mode < 1.5'));
  assert.ok(AFTERBURNER_TRAIL_FRAG.includes('mode < 2.5'));
});
