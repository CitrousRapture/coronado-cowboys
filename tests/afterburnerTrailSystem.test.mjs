import test from 'node:test';
import assert from 'node:assert/strict';
import { AIRCRAFT } from '../src/data/aircraft.js';
import {
  AFTERBURNER_TRAIL_FRAG,
  AFTERBURNER_TRAIL_VERT,
  DAMAGE_SMOKE_CONFIG,
  TRAIL_LIMITS,
  TRAIL_MODES,
  TRAIL_PROFILES,
  collectTrailSegmentHits,
  computeStarboardDamageNozzleWorld,
  computeWorldNozzlePositions,
  createAfterburnerTrailState,
  createDamageSmokeState,
  createJetTrailRegistry,
  drawDamageSmokeRibbon2D,
  drawHangingTrail2D,
  getJetTrailEntry,
  getTrailProfile,
  hasActiveTrailSegments,
  resetAfterburnerTrails,
  resetDamageSmokeState,
  resetJetTrailRegistry,
  resolveAircraftNozzles,
  resolveStarboardDamageNozzle,
  stepAfterburnerTrails,
  stepDamageSmokeRibbon,
  stepJetTrailRegistry,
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
  for (let i = 0; i < 135; i++) {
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

test('collectTrailSegmentHits detects curved Napalm Wake hits, filters dead/wrong-plane/far enemies, and respects breakAfter gaps', () => {
  const f14 = AIRCRAFT.find((a) => a.id === 'f14');
  const state = createAfterburnerTrailState();
  const player = { x: 0, y: 0, heading: 0, plane: 1, abActive: true, superActive: false, wingSweep: 0.9 };

  // Burn along a curved arc to lay down a live Napalm Wake fire ribbon
  for (let i = 0; i < 24; i++) {
    player.heading += 0.04;
    player.x += Math.cos(player.heading) * 14;
    player.y += Math.sin(player.heading) * 14;
    stepAfterburnerTrails(state, {
      dt: 1 / 60,
      player,
      aircraftCfg: f14,
      playerScale: 1.0,
      hasNapalmWake: true
    });
  }

  assert.equal(hasActiveTrailSegments(state), true);
  const midPt = state.ribbons[0].pts[Math.floor(state.ribbons[0].count * 0.5)];
  const endStroke1 = { x: state.ribbons[0].pts[state.ribbons[0].count - 1].x, y: state.ribbons[0].pts[state.ribbons[0].count - 1].y };

  // Cut throttle: fire ribbon hangs in world space and MUST still damage enemies crossing it
  player.abActive = false;
  for (let i = 0; i < 6; i++) {
    player.x += 20;
    stepAfterburnerTrails(state, { dt: 1 / 60, player, aircraftCfg: f14, playerScale: 1.0, hasNapalmWake: true });
  }

  const eOnCurve = { id: 'hit_curve', x: midPt.x + 8, y: midPt.y - 6, hp: 100, plane: 1, r: 18 };
  const eDead = { id: 'dead', x: midPt.x, y: midPt.y, hp: 0, plane: 1, r: 18 };
  const eWrongPlane = { id: 'wrong_plane', x: midPt.x, y: midPt.y, hp: 100, plane: 0, r: 18 };
  const eDualPlane = { id: 'dual_plane', x: midPt.x + 5, y: midPt.y, hp: 100, plane: 2, r: 16 };
  const eFar = { id: 'far', x: midPt.x + 600, y: midPt.y + 600, hp: 100, plane: 1, r: 18 };

  const hits = collectTrailSegmentHits(state, [eOnCurve, eDead, eWrongPlane, eDualPlane, eFar], {
    playerPlane: 1,
    superActive: false,
    hitRadius: 30,
    maxAgeRatio: 0.88
  });

  const hitIds = hits.map((h) => h.enemy.id);
  assert.deepEqual(hitIds, ['hit_curve', 'dual_plane'], 'hits only alive same-plane or plane-2 enemies near the curved ribbon');
  assert.ok(hits[0].dist < 30 + 18);
  assert.ok(Number.isFinite(hits[0].x) && Number.isFinite(hits[0].y));
  assert.ok(hits[0].ageRatio >= 0 && hits[0].ageRatio <= 0.88);

  // Super mode hits across altitude planes
  const superHits = collectTrailSegmentHits(state, [eOnCurve, eWrongPlane, eDead], {
    playerPlane: 1,
    superActive: true,
    hitRadius: 30,
    maxAgeRatio: 0.88
  });
  assert.deepEqual(superHits.map((h) => h.enemy.id), ['hit_curve', 'wrong_plane']);

  // Jump far away and start a second burn stroke to create a breakAfter gap
  const gapStartX = endStroke1.x;
  const gapStartY = endStroke1.y;
  player.x = gapStartX + 420;
  player.y = gapStartY;
  player.heading = 0;
  player.abActive = true;
  for (let i = 0; i < 6; i++) {
    player.x += 12;
    stepAfterburnerTrails(state, { dt: 1 / 60, player, aircraftCfg: f14, playerScale: 1.0, hasNapalmWake: true });
  }

  // Enemy sitting dead-center inside the breakAfter gap between stroke 1 and stroke 2 MUST NOT be hit
  const eInGap = { id: 'in_gap', x: gapStartX + 200, y: gapStartY, hp: 100, plane: 1, r: 18 };
  const gapHits = collectTrailSegmentHits(state, [eInGap], {
    playerPlane: 1,
    superActive: false,
    hitRadius: 30,
    maxAgeRatio: 0.88
  });
  assert.equal(gapHits.length, 0, 'breakAfter gap must never produce phantom bridge fire damage');

  // Advancing past maxAgeRatio stops burning aged-out wisps
  player.abActive = false;
  for (let i = 0; i < 105; i++) {
    stepAfterburnerTrails(state, { dt: 0.02, player, aircraftCfg: f14, playerScale: 1.0, hasNapalmWake: true });
  }
  const agedHits = collectTrailSegmentHits(state, [eOnCurve], {
    playerPlane: 1,
    superActive: false,
    hitRadius: 30,
    maxAgeRatio: 0.88
  });
  assert.equal(agedHits.length, 0);
});

test('starboard battle-damage nozzle resolution and oil-smoke ribbon emission respect threshold, super state, and wind', () => {
  const byId = Object.fromEntries(AIRCRAFT.map((a) => [a.id, a]));

  // Rightmost positive X nozzle on twin/quad engines; center 0 on single-engine & gravitic craft
  assert.equal(resolveStarboardDamageNozzle(byId.f14, 0.0).sx, 6.5);
  assert.equal(resolveStarboardDamageNozzle(byId.f14, 0.0).exhaustY, 31);
  assert.equal(resolveStarboardDamageNozzle(byId.f14, 0.9).sx, 6.0);
  assert.equal(resolveStarboardDamageNozzle(byId.f14, 0.9).exhaustY, 33);
  assert.equal(resolveStarboardDamageNozzle(byId.sr71, 0).sx, 12.2);
  assert.equal(resolveStarboardDamageNozzle(byId.ac130, 0).sx, 24.5);
  assert.equal(resolveStarboardDamageNozzle(byId.f35, 0).sx, 0);
  assert.equal(resolveStarboardDamageNozzle(byId.x29, 0).sx, 0);
  assert.equal(resolveStarboardDamageNozzle(byId.s4, 0).sx, 0);

  // World projection matches starboard side (+Y when flying East at heading=0)
  const worldNoz = computeStarboardDamageNozzleWorld({ x: 100, y: 200, heading: 0 }, byId.f14, 1.0, 0.5, 0.0, 0);
  assert.ok(Math.abs(worldNoz.x - (100 - 31)) < 1e-6);
  assert.ok(Math.abs(worldNoz.y - (200 + 3.25)) < 1e-6);

  const smoke = createDamageSmokeState();
  const player = { x: 0, y: 0, heading: 0, hp: 50, maxHp: 100, superActive: false, wingSweep: 0 };

  // Below threshold (damageRatio = 0.50 <= 0.62): must NOT emit
  const lowStep = stepDamageSmokeRibbon(smoke, {
    dt: 1 / 60,
    player,
    aircraftCfg: byId.f14,
    damageRatio: 0.50,
    playerScale: 1.0,
    wind: { vx: 50, vy: -20 }
  });
  assert.equal(lowStep.emitting, false);
  assert.equal(lowStep.count, 0);

  // Super mode suppresses heavy battle damage smoke even at critical damageRatio
  player.superActive = true;
  const superStep = stepDamageSmokeRibbon(smoke, {
    dt: 1 / 60,
    player,
    aircraftCfg: byId.f14,
    damageRatio: 0.85,
    playerScale: 1.0
  });
  assert.equal(superStep.emitting, false);
  assert.equal(superStep.count, 0);

  // Heavy damage (damageRatio = 0.80 > 0.62) and !superActive: emits continuous smoke ribbon + hot embers
  player.superActive = false;
  let lastRes = null;
  let sawEmbers = false;
  for (let i = 0; i < 30; i++) {
    player.x += 12;
    lastRes = stepDamageSmokeRibbon(smoke, {
      dt: 1 / 60,
      player,
      aircraftCfg: byId.f14,
      damageRatio: 0.80,
      playerScale: 1.0,
      wind: { vx: 50, vy: -30 },
      rng: () => 0.35
    });
    if (lastRes.activeEmbers > 0) sawEmbers = true;
  }
  assert.equal(lastRes.emitting, true);
  assert.ok(lastRes.count >= 12, `expected billowing smoke ribbon nodes, got ${lastRes.count}`);
  assert.equal(sawEmbers, true, 'expected intermittent hot orange ember streaks');
  assert.equal(lastRes.nozzle.sx, 6.5);

  // Verify wind drift after repairing below threshold (existing smoke lingers, breaks cleanly, drifts, and expires)
  const snapX = smoke.pts[0].x;
  const snapY = smoke.pts[0].y;
  for (let i = 0; i < 15; i++) {
    stepDamageSmokeRibbon(smoke, {
      dt: 1 / 60,
      player,
      aircraftCfg: byId.f14,
      damageRatio: 0.20,
      playerScale: 1.0,
      wind: { vx: 80, vy: -40 },
      rng: () => 0.5
    });
  }
  assert.equal(smoke.emitting, false);
  assert.ok(smoke.count > 0, 'existing smoke curls and lingers after repair');
  assert.equal(smoke.pts[smoke.count - 1].breakAfter, true);
  assert.ok(smoke.pts[0].x > snapX, 'smoke drifts +X with wind');
  assert.ok(smoke.pts[0].y < snapY, 'smoke drifts -Y with wind');

  // Advance past maxAge -> all smoke and embers expire cleanly
  for (let i = 0; i < 120; i++) {
    stepDamageSmokeRibbon(smoke, {
      dt: 0.02,
      player,
      aircraftCfg: byId.f14,
      damageRatio: 0.0,
      playerScale: 1.0
    });
  }
  assert.equal(smoke.count, 0);
  assert.equal(smoke.embers.some((e) => e.active), false);

  resetDamageSmokeState(smoke);
  assert.equal(DAMAGE_SMOKE_CONFIG.threshold, 0.62);
});

test('per-jet Pit trail registry manages multi-jet histories, wind drift, throttle-cut hanging, death cleanup, and 2D rendering', () => {
  const byId = Object.fromEntries(AIRCRAFT.map((a) => [a.id, a]));
  const registry = createJetTrailRegistry();
  const wind = { vx: 36, vy: -18 };

  const jets = [
    { id: 'p1', aircraftId: 'f14', x: 0, y: 0, heading: 0, bank: 0.25, plane: 1, hp: 100, abActive: true },
    { id: 'ai_raptor', aircraftId: 'f22', x: 200, y: -120, heading: Math.PI * 0.5, bank: -0.4, plane: 1, hp: 100, abActive: true },
    { id: 'ai_spectre', aircraftId: 'ac130', x: -180, y: 80, heading: -Math.PI * 0.5, bank: 0.3, plane: 0, hp: 140, abActive: false },
    { id: 'ai_intruder', aircraftId: 'a6', x: -60, y: 200, heading: 0.4, bank: 0.1, plane: 0, hp: 120, abActive: true },
    { id: 'ai_s4', aircraftId: 's4', x: 100, y: 260, heading: -0.3, bank: 0.0, plane: 1, hp: 130, abActive: false }
  ];

  for (let step = 0; step < 24; step++) {
    for (const j of jets) {
      j.heading += 0.02;
      j.x += Math.cos(j.heading) * 14;
      j.y += Math.sin(j.heading) * 14;
    }
    stepJetTrailRegistry(registry, jets, { dt: 1 / 60, aircraftById: byId, wind });
  }

  assert.equal(registry.entries.size, 5, 'tracks local player + all AI/multiplayer jets');
  const f14Entry = getJetTrailEntry(registry, 'p1');
  const f22Entry = getJetTrailEntry(registry, 'ai_raptor');
  const ac130Entry = getJetTrailEntry(registry, 'ai_spectre');
  const a6Entry = getJetTrailEntry(registry, 'ai_intruder');
  const s4Entry = getJetTrailEntry(registry, 'ai_s4');

  assert.equal(f14Entry.profile.id, 'tomcat_mach');
  assert.equal(f22Entry.profile.id, 'raptor_plasma');
  assert.equal(ac130Entry.profile.id, 'gunship_propwash');
  assert.equal(a6Entry.profile.id, 'intruder_wash');
  assert.equal(s4Entry.profile.id, 'element115_wake');

  assert.ok(f14Entry.trailState.ribbons[0].count >= 8);
  assert.ok(f22Entry.trailState.ribbons[1].count >= 8);
  for (let r = 0; r < 4; r++) {
    assert.ok(ac130Entry.trailState.ribbons[r].count >= 6, `AC-130 nacelle ${r} has helical prop-wash history`);
  }
  assert.ok(s4Entry.trailState.ribbons[0].count >= 6, 'S-4 has center gravitic wake');

  // Verify Canvas 2D renderer executes cleanly across all 4 propulsion modes + ghosting + damage smoke
  const mockCtx = {
    strokeCount: 0,
    fillCount: 0,
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    lineCap: 'butt',
    lineJoin: 'miter',
    lineWidth: 1,
    strokeStyle: '',
    fillStyle: '',
    save() {},
    restore() {},
    beginPath() {},
    moveTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); },
    lineTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); },
    arc(x, y, r) { assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(r) && r >= 0); },
    stroke() { this.strokeCount++; },
    fill() { this.fillCount++; }
  };
  for (const entry of registry.entries.values()) {
    drawHangingTrail2D(mockCtx, entry.trailState, entry.profile, { time: 1.25, isGhost: false, planeFilter: entry.lastPlane });
    drawHangingTrail2D(mockCtx, entry.trailState, entry.profile, { time: 1.25, isGhost: true, planeFilter: entry.lastPlane });
  }
  assert.ok(mockCtx.strokeCount > 40, `expected 2D trail strokes across all 4 modes, got ${mockCtx.strokeCount}`);

  const smokeDemo = createDamageSmokeState();
  for (let i = 0; i < 12; i++) {
    stepDamageSmokeRibbon(smokeDemo, {
      dt: 1 / 60,
      player: { x: i * 12, y: 0, heading: 0, superActive: false },
      aircraftCfg: byId.f14,
      damageRatio: 0.85,
      rng: () => 0.25
    });
  }
  drawDamageSmokeRibbon2D(mockCtx, smokeDemo, { isNightOps: false, alphaScale: 1.0 });
  assert.ok(mockCtx.fillCount > 10);

  // Cut throttle on F-14: trail hangs, drifts with wind, marks breakAfter, and expires smoothly
  const snapX = f14Entry.trailState.ribbons[0].pts[0].x;
  const snapY = f14Entry.trailState.ribbons[0].pts[0].y;
  jets[0].abActive = false;
  for (let i = 0; i < 12; i++) {
    jets[0].x += 12;
    stepJetTrailRegistry(registry, jets, { dt: 1 / 60, aircraftById: byId, wind });
  }
  assert.equal(hasActiveTrailSegments(f14Entry.trailState), true, 'F-14 trail hangs after throttle cut');
  assert.equal(f14Entry.trailState.ribbons[0].pts[f14Entry.trailState.ribbons[0].count - 1].breakAfter, true);
  assert.ok(f14Entry.trailState.ribbons[0].pts[0].x > snapX, 'hanging Pit trail drifts +X with wind');
  assert.ok(f14Entry.trailState.ribbons[0].pts[0].y < snapY, 'hanging Pit trail drifts -Y with wind');

  // Altitude swap breaks stroke cleanly
  const raptorLastBeforeSwap = f22Entry.trailState.ribbons[0].count - 1;
  jets[1].plane = 0;
  jets[1].x += 15;
  stepJetTrailRegistry(registry, jets, { dt: 1 / 60, aircraftById: byId, wind });
  assert.equal(f22Entry.trailState.ribbons[0].pts[raptorLastBeforeSwap].breakAfter, true);

  // Shooting down a jet clears its registry entry immediately
  jets[1].hp = 0;
  stepJetTrailRegistry(registry, jets, { dt: 1 / 60, aircraftById: byId, wind });
  assert.equal(getJetTrailEntry(registry, 'ai_raptor'), null, 'dead jet trail entry cleared immediately');

  // Advance past maxAge with F-14 throttle off -> expires cleanly to 0 segments
  for (let i = 0; i < 135; i++) {
    stepJetTrailRegistry(registry, jets, { dt: 0.02, aircraftById: byId, wind });
  }
  assert.equal(hasActiveTrailSegments(f14Entry.trailState), false, 'hanging F-14 trail expires cleanly');

  // Full match reset clears all entries
  resetJetTrailRegistry(registry);
  assert.equal(registry.entries.size, 0);
});

