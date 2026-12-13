import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CHUNK_SIZE,
  FLIGHT_CONFIG,
  generateCityChunk,
  createAscendWorldState,
  updateActiveChunks,
  resolveCityCollision,
  stepAscendWorld,
  triggerBarrelRoll,
  triggerRealityPeel,
  acquireLockTargets,
  fireLockedMissiles,
  spawnDroneSquadron,
  spawnCarrierWave,
  CRAFT_FORM_ORDER,
  CRAFT_FORMS,
  setCraftForm,
  cycleCraftForm
} from '../src/ascend/ascendMatrixWorld.js';

describe('ascendMatrixWorld deterministic infinite city & arcade flight', () => {
  it('generates identical deterministic chunks for any (cx, cz) including negative coordinates', () => {
    const a1 = generateCityChunk(-7, -13, 1999);
    const a2 = generateCityChunk(-7, -13, 1999);
    const b1 = generateCityChunk(-7, -12, 1999);
    const c1 = generateCityChunk(4, -8, 4242);

    assert.deepEqual(a1, a2);
    assert.notDeepEqual(a1.buildings, b1.buildings);
    assert.ok(a1.buildings.length >= 6, 'chunk should contain skyline towers');
    assert.ok(a1.boostRings.length >= 1, 'chunk should contain at least one boost ring');
    assert.ok(a1.skybridges.length >= 1, 'chunk should contain skybridges');
    assert.ok(a1.colliders.length >= a1.buildings.length, 'chunk should expose AABB colliders');
    assert.equal(c1.ox, 4 * CHUNK_SIZE);
    assert.equal(c1.oz, -8 * CHUNK_SIZE);

    // Check that Mega-Spire landmark chunks appear roughly every ~4th chunk
    let megaCount = 0;
    for (let z = -12; z <= 12; z++) {
      const ch = generateCityChunk(0, z, 1999);
      if (ch.isMegaSpire) {
        megaCount++;
        assert.ok(ch.buildings.some((b) => b.isMegaSpire && b.h >= 100), 'Mega-Spire chunk has tall spire');
      }
    }
    assert.ok(megaCount >= 4 && megaCount <= 10, `expected ~1/4 mega-spires, got ${megaCount}`);
  });

  it('streams a constant 5x5 chunk window cleanly as the player flies 1000+ units forward and sideways', () => {
    const state = createAscendWorldState({ seed: 1999 });
    assert.equal(state.chunks.size, 25);
    assert.deepEqual(state.currentChunk, { cx: 0, cz: 0 });

    // Fly 1150 units forward (-Z) in 0.05s steps
    for (let i = 0; i < 420; i++) {
      stepAscendWorld(state, { boost: true }, 0.05);
    }
    const distZ = Math.abs(state.player.z);
    assert.ok(distZ > 1000, `expected >1000 units flown forward, got ${distZ.toFixed(1)}`);
    assert.equal(state.chunks.size, 25, 'active chunk count must remain flat at 25');
    assert.ok(state.currentChunk.cz <= -10, `expected currentChunk.cz <= -10, got ${state.currentChunk.cz}`);
    assert.equal(state.chunks.has('0,0'), false, 'old origin chunk should be evicted');

    // Now fly 1050 units sideways (+X)
    state.player.yaw = -Math.PI / 2;
    state.player.pitch = 0;
    state.player.y = 110; // High above towers to travel uninterrupted
    const startX = state.player.x;
    for (let i = 0; i < 420; i++) {
      stepAscendWorld(state, { boost: true }, 0.05);
    }
    assert.ok(state.player.x - startX > 1000, 'expected >1000 units flown sideways');
    assert.equal(state.chunks.size, 25, 'active chunk count remains 25 after sideways travel');
    assert.ok(state.currentChunk.cx >= 10, 'currentChunk.cx should track sideways travel');
  });

  it('deflects the craft cleanly off building AABBs instead of clipping through', () => {
    const state = createAscendWorldState({ seed: 1999 });
    const originChunk = state.chunks.get('0,0');
    const towerBox = originChunk.colliders.find((c) => c.kind === 'building');
    assert.ok(towerBox, 'origin chunk should have a building collider');

    // Place player just inside the -X face of the building flying +X into it
    state.player.x = towerBox.minX + 0.5;
    state.player.y = Math.min(20, towerBox.maxY - 4);
    state.player.z = (towerBox.minZ + towerBox.maxZ) * 0.5;
    state.player.vx = 48;
    state.player.vy = 0;
    state.player.vz = -10;
    const shieldBefore = state.player.shield;

    const res = resolveCityCollision(state, FLIGHT_CONFIG.playerRadius);
    assert.equal(res.collided, true);
    assert.ok(state.player.x <= towerBox.minX - FLIGHT_CONFIG.playerRadius + 0.05, 'player pushed outside building face');
    assert.ok(state.player.vx < 0, 'velocity deflected away from building face');
    assert.ok(state.player.shield < shieldBefore, 'glancing scrape applies shield damage');
  });

  it('responds to afterburner boost and airbrake speed controls', () => {
    const state = createAscendWorldState({ seed: 1999 });
    state.player.y = 110; // clear sky
    const baseSpeed = state.player.speed;

    for (let i = 0; i < 30; i++) {
      stepAscendWorld(state, { boost: true }, 0.05);
    }
    assert.ok(state.player.speed > baseSpeed + 25, `boost should raise speed above ${baseSpeed}`);
    assert.ok(state.player.boostEnergy < FLIGHT_CONFIG.maxBoost, 'boost consumes energy');

    for (let i = 0; i < 40; i++) {
      stepAscendWorld(state, { brake: true }, 0.05);
    }
    assert.ok(state.player.speed < baseSpeed - 15, 'airbrake should slow craft below base cruise speed');
    assert.equal(state.player.isBraking, true);
  });

  it('activates barrel roll deflect frames and bounces incoming enemy plasma bolts', () => {
    const state = createAscendWorldState({ seed: 1999 });
    state.player.y = 65;
    const started = triggerBarrelRoll(state, 1);
    assert.equal(started, true);
    assert.equal(state.player.isDeflecting, true);

    // Place an incoming enemy plasma bolt within deflect radius
    state.enemyBolts.push({
      id: 'ebolt:test',
      x: state.player.x,
      y: state.player.y,
      z: state.player.z - 2.5,
      vx: 0,
      vy: 0,
      vz: 80,
      age: 0,
      life: 2.0,
      alive: true
    });

    const lasersBefore = state.lasers.length;
    stepAscendWorld(state, {}, 0.02);

    assert.equal(state.deflectCount, 1, 'bolt should be deflected');
    assert.equal(state.enemyBolts.length, 0, 'enemy bolt consumed upon deflection');
    assert.equal(state.lasers.length, lasersBefore + 1, 'deflected bolt spawns allied counter-bolt');
    assert.equal(state.lasers[state.lasers.length - 1].deflected, true);
    assert.ok(state.score >= 150, 'deflecting awards score bonus');
  });

  it('fires twin alternating laser bolts and destroys enemy drones for score', () => {
    const state = createAscendWorldState({ seed: 1999 });
    state.drones = [];
    state.carriers = [];
    state.player.x = 0;
    state.player.y = 55;
    state.player.z = 0;
    state.player.yaw = 0;
    state.player.pitch = 0;

    // Place a drone directly in the line of fire
    const [drone] = spawnDroneSquadron(state, 0, 55, -36, 1);
    drone.homeX = 0;
    drone.homeY = 55;
    drone.x = 0;
    drone.y = 55;
    drone.z = -36;

    const sides = new Set();
    let destroyed = false;
    for (let i = 0; i < 60; i++) {
      stepAscendWorld(state, { fire: true, brake: true }, 0.025);
      for (const b of state.lasers) sides.add(b.side);
      if (state.kills > 0) {
        destroyed = true;
        break;
      }
    }

    assert.ok(sides.has(1) && sides.has(-1), 'twin cannons should alternate left and right muzzles');
    assert.equal(destroyed, true, 'twin lasers should destroy the drone');
    assert.ok(state.score >= 300, 'destroying drone should award score');
  });

  it('acquires multi-target lock-on up to 4 targets and hits with curving homing missiles', () => {
    const state = createAscendWorldState({ seed: 1999 });
    state.drones = [];
    state.carriers = [];
    state.player.x = 0;
    state.player.y = 50;
    state.player.z = 0;
    state.player.yaw = 0;
    state.player.pitch = 0;

    // Spawn 4 drones ahead inside the lock cone
    for (let i = 0; i < 4; i++) {
      const [d] = spawnDroneSquadron(state, (i - 1.5) * 8, 50, -70 - i * 6, 1);
      d.x = (i - 1.5) * 8;
      d.y = 50;
      d.z = -70 - i * 6;
      d.homeX = d.x;
      d.homeY = d.y;
    }

    // Hold lock to acquire up to 4 targets
    for (let i = 0; i < 20; i++) {
      stepAscendWorld(state, { lockHold: true, brake: true }, 0.04);
    }
    assert.equal(state.lockedTargets.length, 4, 'should lock onto 4 targets in forward cone');

    // Release lockHold (or trigger fireMissiles) to launch curving homing salvo
    const launched = fireLockedMissiles(state);
    assert.equal(launched.length, 4, 'should launch 4 homing missiles');
    assert.equal(state.lockedTargets.length, 0, 'locks cleared after launch');

    // Step simulation until missiles curve in and destroy targets
    for (let i = 0; i < 120; i++) {
      stepAscendWorld(state, { brake: true }, 0.025);
      if (state.kills >= 4) break;
    }
    assert.ok(state.kills >= 3, `homing missiles should destroy locked drones, got ${state.kills} kills`);
    assert.ok(state.score > 1000, 'multi-kill salvo should grant high combo score');
  });

  it('recharges boost energy and boosts score multiplier when flying through a Boost Ring', () => {
    const state = createAscendWorldState({ seed: 1999 });
    const ring = state.chunks.get('0,0').boostRings[0];
    assert.ok(ring, 'origin chunk should have a boost ring');

    state.player.x = ring.x;
    state.player.y = ring.y;
    state.player.z = ring.z + 5;
    state.player.yaw = 0;
    state.player.pitch = 0;
    state.player.boostEnergy = 25;

    const scoreBefore = state.score;
    const comboBefore = state.combo;

    for (let i = 0; i < 15; i++) {
      stepAscendWorld(state, {}, 0.025);
      if (state.ringsCleared > 0) break;
    }

    assert.equal(state.ringsCleared, 1, 'player should clear the boost ring');
    assert.ok(state.player.boostEnergy >= 58, `boost ring should recharge +35 boost, got ${state.player.boostEnergy}`);
    assert.ok(state.combo > comboBefore, 'boost ring should increase combo multiplier');
    assert.ok(state.score > scoreBefore, 'boost ring should award score');
  });

  it('spawns colossal Aerial Carriers with destructible core nodes and advances Reality Peel wave', () => {
    const state = createAscendWorldState({ seed: 1999 });
    state.carriers = [];
    const carrier = spawnCarrierWave(state, { distance: 90, altitude: 48, withEscort: false });
    assert.equal(carrier.cores.length, 4);

    // Lock directly onto carrier cores
    state.drones = [];
    state.player.y = 48;
    const locks = acquireLockTargets(state, true);
    assert.equal(locks.length, 4, 'should lock all 4 carrier core nodes');

    triggerRealityPeel(state);
    assert.equal(state.peel.active, true);
    stepAscendWorld(state, {}, 0.05);
    assert.ok(state.peel.radius > 0, 'Reality Peel wave radius expands');
  });

  it('cycles and morphs smoothly between S-4 Saucer, F-14A Tomcat, and Arwing with variable wing sweep', () => {
    const state = createAscendWorldState({ seed: 1999 });
    assert.deepEqual([...CRAFT_FORM_ORDER], ['saucer', 'f14', 'arwing']);
    assert.equal(state.player.craftForm, 'saucer');
    assert.equal(state.player.morphActive, false);

    // Cycle saucer -> f14
    assert.equal(cycleCraftForm(state), true);
    assert.equal(state.player.prevCraftForm, 'saucer');
    assert.equal(state.player.craftForm, 'f14');
    assert.equal(state.player.morphActive, true);
    assert.equal(state.player.morphProgress, 0);
    assert.ok(CRAFT_FORMS.f14.label.includes('F-14'));

    // Advance partway through morph
    stepAscendWorld(state, { boost: true }, 0.04);
    assert.equal(state.player.morphActive, true);
    assert.ok(state.player.morphProgress > 0 && state.player.morphProgress < 1);

    // Advance past morphDuration to complete morph and sweep wings back on boost
    for (let i = 0; i < 18; i++) {
      stepAscendWorld(state, { boost: true }, 0.04);
    }
    assert.equal(state.player.morphActive, false);
    assert.equal(state.player.morphProgress, 1);
    const sweptBack = state.player.wingSweep;
    assert.ok(sweptBack > 0.75, `F-14 wings should sweep back on boost, got ${sweptBack}`);

    // Airbrake spreads F-14 wings forward
    for (let i = 0; i < 18; i++) {
      stepAscendWorld(state, { brake: true }, 0.04);
    }
    assert.ok(state.player.wingSweep < sweptBack - 0.45, `F-14 wings should spread on brake, got ${state.player.wingSweep}`);

    // Cycle f14 -> arwing -> saucer via step input
    stepAscendWorld(state, { cycleForm: 1 }, 0.02);
    assert.equal(state.player.craftForm, 'arwing');
    assert.equal(state.player.morphActive, true);

    assert.equal(setCraftForm(state, 'saucer'), true);
    assert.equal(state.player.craftForm, 'saucer');
    assert.equal(setCraftForm(state, 'unknown_craft'), false);
  });
});
