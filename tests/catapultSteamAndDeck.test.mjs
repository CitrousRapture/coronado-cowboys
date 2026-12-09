import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CVN65_WORLD_H,
  CVN65_WORLD_W,
  CVN65_DECK,
  carrierLocalToWorld,
  worldToCarrierLocal,
  sampleCat1WorldPos,
  isPointOnCarrierDeck
} from '../src/engine/carrierDeckGeo.js';

import {
  CATAPULT_STEAM_VERT_GLSL300,
  CATAPULT_STEAM_FRAG_GLSL300,
  resolveCatapultSteamPalette,
  createCatapultSteamRenderer
} from '../src/vfx/catapultSteamShader.js';

import {
  SKITTLE_PALETTES,
  CVN65_PARKED_AIRCRAFT,
  CVN65_TILLY_CRANE,
  evaluateTugTowChoreography,
  evaluateCat1CrewChoreography,
  computeSkittleArmKinematics
} from '../src/vfx/carrierLivingDeck.js';

test('CVN-65 full-size deck geometry matches 1:1 true scale and places Cat 1 ahead of JBD to bow lip', () => {
  assert.equal(CVN65_WORLD_H, 1260);
  assert.equal(CVN65_WORLD_W, 446);
  const c1 = CVN65_DECK.cat1;
  assert.ok(c1.length > 340 && c1.length < 410, `Cat 1 rail length should be ~375px, got ${c1.length}`);
  assert.ok(c1.stage.y < c1.jbd.y, 'Tomcat staging sits forward of the Jet Blast Deflector');
  assert.ok(c1.end.y < c1.start.y, 'Catapult 1 launches forward toward the bow (-Y)');
  assert.ok(c1.start.x > 0, 'Catapult 1 sits on the starboard bow');
  assert.ok(CVN65_DECK.cat2.start.x < 0, 'Catapult 2 sits on the port bow');
});

test('carrier local/world transforms and Cat 1 rail sampler are rotation-consistent', () => {
  const ft = 0.24;
  const w0 = sampleCat1WorldPos(0, ft);
  const w1 = sampleCat1WorldPos(1, ft);
  const dist = Math.hypot(w1.x - w0.x, w1.y - w0.y);
  assert.ok(Math.abs(dist - CVN65_DECK.cat1.length) < 0.01);

  const rt = worldToCarrierLocal(w1.x, w1.y, ft);
  assert.ok(Math.abs(rt.x - CVN65_DECK.cat1.end.x) < 0.01);
  assert.ok(Math.abs(rt.y - CVN65_DECK.cat1.end.y) < 0.01);
});

test('isPointOnCarrierDeck accepts the full-size angled 3-wire landing deck and rejects open ocean or island', () => {
  const ft = 0.15;
  const w3 = carrierLocalToWorld(CVN65_DECK.landing.wire3.x, CVN65_DECK.landing.wire3.y, ft);
  assert.equal(isPointOnCarrierDeck(w3.x, w3.y, ft, true), true, '3-wire center is on deck');

  const island = carrierLocalToWorld(CVN65_DECK.island.center.x + 80, CVN65_DECK.island.center.y, ft);
  assert.equal(isPointOnCarrierDeck(island.x, island.y, ft, true), false, 'far starboard off-deck is not landing corridor');

  assert.equal(isPointOnCarrierDeck(0, -700, 0, true), false, 'water ahead of bow is off deck');
  assert.equal(isPointOnCarrierDeck(0, 0, 0, false), true, 'airbase fallback still accepts center');
});

test('WebGL2 linear catapult volumetric steam shader defines all required uniforms and degrades safely in Node', () => {
  assert.ok(CATAPULT_STEAM_VERT_GLSL300.startsWith('#version 300 es'));
  assert.ok(CATAPULT_STEAM_FRAG_GLSL300.startsWith('#version 300 es'));
  for (const u of [
    'uTime', 'uPreSteam', 'uShuttleT', 'uStrokeActive', 'uResidual',
    'uNightMix', 'uAspect', 'uWindVec', 'uSunCol', 'uShadowCol', 'uFloodCol', 'uLightning'
  ]) {
    assert.ok(CATAPULT_STEAM_FRAG_GLSL300.includes(u), `missing uniform ${u}`);
  }
  const duskPal = resolveCatapultSteamPalette({ theme: 'ocean', threatLvl: 0, isNightOps: false });
  const nightPal = resolveCatapultSteamPalette({ theme: 'ocean', threatLvl: 0, isNightOps: true });
  assert.ok(duskPal.nightMix < 0.25);
  assert.ok(nightPal.nightMix > 0.85);

  const renderer = createCatapultSteamRenderer();
  assert.equal(renderer.isReady(), false);
  assert.equal(renderer.drawTrackSteam(null, 0, 0, 0, -375, { preSteam: 0.8 }), false);
});

test('living CVN-65 deck places parked USN air wing, Tilly crane, moving MD-3 tug, and articulated Skittles cleanly', () => {
  assert.equal(Object.keys(SKITTLE_PALETTES).length, 6);
  assert.ok(CVN65_PARKED_AIRCRAFT.length >= 6);
  for (const ac of CVN65_PARKED_AIRCRAFT) {
    assert.ok(ac.u > 0.1 && ac.u < 0.9, `${ac.id} u within deck`);
    assert.ok(ac.v > 0.1 && ac.v < 0.95, `${ac.id} v within deck`);
  }
  assert.ok(CVN65_TILLY_CRANE.u > 0.5 && CVN65_TILLY_CRANE.v > 0.4);

  const tow0 = evaluateTugTowChoreography(0);
  const tow5 = evaluateTugTowChoreography(5);
  assert.ok(Math.hypot(tow5.tug.x - tow0.tug.x, tow5.tug.y - tow0.tug.y) > 25, 'MD-3 tug moves smoothly along taxiway');
  assert.equal(tow5.director.pose, 'director_beckon');

  const crewOverview = evaluateCat1CrewChoreography({ time: 1.2, catPhase: 'overview', phaseT: 0 });
  const crewSpoolLaunch = evaluateCat1CrewChoreography({ time: 2.5, catPhase: 'spool', phaseT: 0.85 });
  const shOv = crewOverview.find((c) => c.id === 'cat1_shooter');
  const shLaunch = crewSpoolLaunch.find((c) => c.id === 'cat1_shooter');
  const grOv = crewOverview.find((c) => c.id === 'cat1_green');
  const grLaunch = crewSpoolLaunch.find((c) => c.id === 'cat1_green');

  assert.equal(shOv.pose, 'shooter_ready');
  assert.equal(shLaunch.pose, 'shooter_salute_launch');
  assert.equal(grOv.pose, 'hookup_work');
  assert.equal(grLaunch.pose, 'blast_crouch');
  assert.ok(grLaunch.x < grOv.x - 20, 'Green-shirt hookup crew hustles port across foul line before spool-up');

  for (const pose of [
    'shooter_ready', 'shooter_runup', 'shooter_salute_launch',
    'director_beckon', 'wing_walker', 'hookup_work', 'hustle_run', 'blast_crouch', 'inspect_clear', 'idle_deck'
  ]) {
    const kin = computeSkittleArmKinematics(pose, 1.4, 0.8, 12);
    assert.ok(Number.isFinite(kin.left.hx) && Number.isFinite(kin.right.hy), `finite arm joints for ${pose}`);
  }
});

