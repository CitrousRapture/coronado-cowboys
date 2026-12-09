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

test('bi-directional vessel hydrodynamics scales roll/pitch/heave by displacement class and emits bow sprays cleanly', async () => {
  const {
    VESSEL_HYDRO_CLASSES,
    sampleSeaHeightWorld,
    createVesselHydroState,
    stepVesselHydrodynamics,
    computeVesselTransform25D,
    createBowSprayPool,
    pushBowSprayBurst,
    stepAndDrawBowSprays
  } = await import('../src/vfx/vesselHydrodynamics.js');

  assert.ok(VESSEL_HYDRO_CLASSES.carrier.rollGain < VESSEL_HYDRO_CLASSES.escort.rollGain);
  assert.ok(VESSEL_HYDRO_CLASSES.escort.rollGain < VESSEL_HYDRO_CLASSES.corvette.rollGain);
  assert.ok(VESSEL_HYDRO_CLASSES.corvette.rollGain < VESSEL_HYDRO_CLASSES.skiff.rollGain);

  const hCalm = sampleSeaHeightWorld(120, -340, { time: 4.2, seaState: 0.35, rollerAmt: 0.0 });
  const hStorm = sampleSeaHeightWorld(120, -340, { time: 4.2, seaState: 1.0, rollerAmt: 0.85 });
  assert.ok(Number.isFinite(hCalm) && Number.isFinite(hStorm));
  assert.ok(hStorm >= hCalm, 'storm + breaking roller wave height should exceed calm sea');

  const cvn = createVesselHydroState('carrier');
  const skiff = createVesselHydroState('skiff');
  let maxCvnRoll = 0;
  let maxSkiffRoll = 0;
  for (let i = 1; i <= 90; i++) {
    const t = i * 0.033;
    stepVesselHydrodynamics(cvn, { dt: 0.033, frameId: i, x: 0, y: 0, heading: -Math.PI / 2, halfLen: 600, halfBeam: 130, time: t, seaState: 0.9, rollerAmt: 0.6 });
    stepVesselHydrodynamics(skiff, { dt: 0.033, frameId: i, x: 0, y: 0, heading: -Math.PI / 2, halfLen: 36, halfBeam: 14, time: t, seaState: 0.9, rollerAmt: 0.6 });
    maxCvnRoll = Math.max(maxCvnRoll, Math.abs(cvn.roll));
    maxSkiffRoll = Math.max(maxSkiffRoll, Math.abs(skiff.roll));
  }
  assert.ok(maxSkiffRoll > maxCvnRoll * 2.0, `skiff roll (${maxSkiffRoll}) should be much more pronounced than carrier (${maxCvnRoll})`);

  const tf = computeVesselTransform25D(skiff);
  assert.ok(tf.scaleX > 0.7 && tf.scaleX <= 1.0);
  assert.ok(tf.heaveScale > 0.9 && tf.heaveScale < 1.1);

  const pool = createBowSprayPool(16);
  pushBowSprayBurst(pool, { x: 0, y: -300, heading: -Math.PI / 2, intensity: 0.9, scale: 1.1 });
  assert.ok(pool.items.length >= 2);
  stepAndDrawBowSprays(null, pool, 0.05, 10, 0);
  assert.ok(pool.items.length >= 2);
});

test('true-scale Carrier Battle Group projection places escorts at realistic NM spacing and stretches Ocean zones', async () => {
  const {
    OCEAN_PX_PER_NM,
    OCEAN_ZONE_NM,
    OCEAN_CVBG_ESCORTS,
    getTheaterPxPerNm,
    getOceanBattleGroupThreatInfo,
    mapOceanNmToSeaScapeNm
  } = await import('../src/engine/oceanScale.js');

  assert.equal(OCEAN_PX_PER_NM, 6816);
  assert.equal(getTheaterPxPerNm('ocean'), 6816);
  assert.equal(getTheaterPxPerNm('coronado'), 140);

  const cg52 = OCEAN_CVBG_ESCORTS[0];
  const cgDistNm = Math.hypot(cg52.x, cg52.y) / OCEAN_PX_PER_NM;
  assert.ok(cgDistNm >= 0.9 && cgDistNm <= 1.15, `CG-52 Shotgun should sit at ~1.0 NM, got ${cgDistNm.toFixed(2)}`);
  assert.ok(cg52.lengthPx > 580 && cg52.lengthPx < 680, `CG-52 should be ~636px true scale, got ${cg52.lengthPx}`);

  const ddg54 = OCEAN_CVBG_ESCORTS[4];
  const ddg54Nm = Math.hypot(ddg54.x, ddg54.y) / OCEAN_PX_PER_NM;
  assert.ok(ddg54Nm >= 9.5 && ddg54Nm <= 11.5, `DDG-54 deep picket should sit at ~10.4 NM, got ${ddg54Nm.toFixed(2)}`);

  assert.equal(getOceanBattleGroupThreatInfo(0.2).lvl, 0);
  assert.equal(getOceanBattleGroupThreatInfo(1.0).lvl, 1);
  assert.equal(getOceanBattleGroupThreatInfo(5.6).lvl, 2);
  assert.equal(getOceanBattleGroupThreatInfo(10.4).lvl, 3);
  assert.equal(getOceanBattleGroupThreatInfo(14.5).lvl, 4);

  assert.ok(mapOceanNmToSeaScapeNm(OCEAN_ZONE_NM.z1Max) >= 15.9 && mapOceanNmToSeaScapeNm(OCEAN_ZONE_NM.z1Max) <= 16.1);
  assert.ok(mapOceanNmToSeaScapeNm(OCEAN_ZONE_NM.z3Max) >= 75.9 && mapOceanNmToSeaScapeNm(OCEAN_ZONE_NM.z3Max) <= 76.1);
});

test('late-80s elevated op-tempo CVN-65 cyclic flight ops drive Elevators #1/#2, Cat 2 launches, 3-wire traps, bolters, and wave-offs', async () => {
  const {
    CAT2_CYCLE_SEC,
    RECOVERY_CYCLE_SEC,
    evaluateCat2LaunchCycle,
    evaluateRecoveryAndElevatorCycle
  } = await import('../src/vfx/carrierLivingDeck.js');

  // 1. Verify full Bow Launch Cycle (Elevator #1 rise -> taxi -> Cat 2 hookup/spool/stroke -> climb clear -> elev1 reset)
  const baseLaunchT = CAT2_CYCLE_SEC - 5.2; // t_cycle = 0
  const lRise = evaluateCat2LaunchCycle(baseLaunchT + 1.2);
  assert.equal(lRise.phase, 'elev1_rise');
  assert.ok(lRise.elev1.depth > 0.1 && lRise.elev1.depth < 0.95, 'Elevator #1 smoothly rises out of hangar bay');
  assert.equal(lRise.jet.onElev1, true);

  const lTaxi = evaluateCat2LaunchCycle(baseLaunchT + 5.0);
  assert.equal(lTaxi.phase, 'taxi_to_cat2');
  assert.equal(lTaxi.crew.find((c) => c.id === 'elev1_director').pose, 'director_beckon');

  const lSpool = evaluateCat2LaunchCycle(baseLaunchT + 11.4);
  assert.equal(lSpool.phase, 'cat2_spool');
  assert.equal(lSpool.jbd2.raise, 1.0);
  assert.ok(lSpool.jbd2.spoolIntensity > 0.5);
  assert.equal(lSpool.crew.find((c) => c.id === 'cat2_green').pose, 'blast_crouch');

  const lStroke = evaluateCat2LaunchCycle(baseLaunchT + 13.1);
  assert.equal(lStroke.phase, 'cat2_stroke');
  assert.equal(lStroke.steam.active, 1.0);
  assert.ok(lStroke.jet.y < CVN65_DECK.cat2.stage.y - 60, 'Cat 2 jet surges rapidly toward bow lip');

  const lClimb = evaluateCat2LaunchCycle(baseLaunchT + 15.2);
  assert.equal(lClimb.phase, 'cat2_climb_clear');
  assert.ok(lClimb.jet.alt > 0.4 && lClimb.jet.y < CVN65_DECK.cat2.end.y - 180, 'Launched jet climbs & vectors off bow');

  const lNextRoster = evaluateCat2LaunchCycle(baseLaunchT + CAT2_CYCLE_SEC + 1.2);
  assert.notEqual(lNextRoster.jet.spriteKey, lRise.jet.spriteKey, 'CVW-11 launch roster rotates across cycles');

  // 2. Verify full Angled Deck Recovery Cycle (Groove -> 3-Wire Trap -> MD-3 Tug -> Elevator #2 down to Hangar)
  const baseRecT = RECOVERY_CYCLE_SEC - 9.5; // cycleIdx = 1 (non-bolter), t_cycle = 0
  const rApproach = evaluateRecoveryAndElevatorCycle(baseRecT + 1.8);
  assert.equal(rApproach.phase, 'groove_approach');
  assert.equal(rApproach.flols.active, true);
  assert.equal(rApproach.jet.approachLight, true);

  const rTrap = evaluateRecoveryAndElevatorCycle(baseRecT + 4.3);
  assert.equal(rTrap.phase, 'wire_trap');
  assert.ok(rTrap.wire3.tension > 0.4, 'Wire #3 stretches taut under arrestment load');
  assert.ok(rTrap.tireSmoke.active > 0.1, 'Touchdown emits main-gear rubber tire smoke');

  const rTow = evaluateRecoveryAndElevatorCycle(baseRecT + 12.2);
  assert.equal(rTow.phase, 'tug_to_elev2');
  assert.equal(rTow.towBar.visible, true);
  assert.equal(rTow.director.pose, 'director_beckon');

  const rElevDown = evaluateRecoveryAndElevatorCycle(baseRecT + 19.0);
  assert.equal(rElevDown.phase, 'elev2_cycle');
  assert.ok(rElevDown.elev2.depth > 0.25 && rElevDown.elev2.hangarGlow > 0.2, 'Elevator #2 lowers trapped jet into sodium-lit hangar pit');

  const rElevEmpty = evaluateRecoveryAndElevatorCycle(baseRecT + 21.0);
  assert.equal(rElevEmpty.jet.visible, false, 'Trapped jet vanishes cleanly into hangar bay');

  // 3. Verify Player Approach Wave-Off Priority & Periodic Scheduled Bolter
  const rWaveOff = evaluateRecoveryAndElevatorCycle(baseRecT + 2.5, { playerOnApproach: true });
  assert.equal(rWaveOff.isWaveOff, true);
  assert.equal(rWaveOff.flols.waveOff, true);

  const bolterBaseT = 4 * RECOVERY_CYCLE_SEC - 9.5; // cycleIdx = 4 -> scheduled bolter
  const rBolter = evaluateRecoveryAndElevatorCycle(bolterBaseT + 5.2);
  assert.equal(rBolter.isBolter, true);
  assert.equal(rBolter.phase, 'bolter_go_around');
});



