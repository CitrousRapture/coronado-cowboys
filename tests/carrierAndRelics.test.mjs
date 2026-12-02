import test from 'node:test';
import assert from 'node:assert/strict';

import {
  renderGreenieBoardHTML,
  computeApproachLineup,
  evaluateCarrierTrap
} from '../src/engine/carrierOps.js';
import { createRelicSimulation } from '../src/engine/relicSimulation.js';

test('computeApproachLineup and evaluateCarrierTrap grade 3-wire, LSO Night Ops, and Bolters', () => {
  const idealPlayer = { x: 0, y: 20, heading: -Math.PI * 0.5, abActive: false, hp: 100, maxHp: 100, fuel: 100, maxFuel: 100 };
  const ap = computeApproachLineup(idealPlayer, 0);
  assert.equal(ap.status, 'BALL');
  assert.equal(ap.wireNum, 3);

  const dayTrap = evaluateCarrierTrap({ player: idealPlayer, fleetTurn: 0, isNightOps: false, grooveLock: 0.8, isLsoSpecialty: false });
  assert.equal(dayTrap.bolter, false);
  assert.equal(dayTrap.tier, 'ok');
  assert.equal(dayTrap.wire, '3-WIRE');

  const nightLsoTrap = evaluateCarrierTrap({ player: idealPlayer, fleetTurn: 0, isNightOps: true, grooveLock: 0.8, isLsoSpecialty: true });
  assert.equal(nightLsoTrap.tier, 'night_ok');
  assert.ok(nightLsoTrap.bonus > dayTrap.bonus * 4, 'Night + LSO 2x bonus should dramatically outpay day trap');

  const fastOffCenter = { ...idealPlayer, x: 55, abActive: true };
  const bolter = evaluateCarrierTrap({ player: fastOffCenter, fleetTurn: 0, isNightOps: false, grooveLock: 0 });
  assert.equal(bolter.bolter, true);
  assert.equal(bolter.wire, 'BOLTER');

  // Emergency low-HP landing should NOT force a bolter
  const emergency = { ...fastOffCenter, hp: 20 };
  const emergTrap = evaluateCarrierTrap({ player: emergency, fleetTurn: 0, isNightOps: false, grooveLock: 0 });
  assert.equal(emergTrap.bolter, false);
});

test('renderGreenieBoardHTML formats 5 trap slots and OK tally cleanly', () => {
  const html = renderGreenieBoardHTML({
    greenieBoard: [
      { tier: 'night_ok', code: 'OK', wire: '3-WIRE', label: 'NIGHT OK 3-WIRE', bonus: 250, night: true },
      { tier: 'fair', code: '-', wire: '1-WIRE', label: 'FAIR 1-WIRE', bonus: 20, night: false }
    ]
  });
  assert.ok(html.includes('1/2 OK'));
  assert.ok(html.includes('3-WIRE'));
  assert.ok(html.includes('--'));
});

test('createRelicSimulation executes swap, hit-chain, kill-siphon, and CIWS update ticks', () => {
  const dmgLog = [];
  const state = {
    time: 10,
    screenShake: 0,
    player: { x: 0, y: 0, heading: -Math.PI / 2, plane: 0, hp: 60, maxHp: 100, abFuel: 50, swapCooldown: 0.3, invuln: 0, weapons: { wingman: 1 } },
    enemies: [
      { id: 1, x: 60, y: 0, plane: 0, isSurface: true, hp: 200, maxHp: 200, radius: 20 },
      { id: 2, x: 140, y: 0, plane: 0, isSurface: true, hp: 200, maxHp: 200, radius: 20 }
    ],
    playerBullets: [],
    enemyBullets: [{ x: 80, y: 0, vx: -100, vy: 0, plane: 0 }],
    relicOptSet: { tidal_wave: true, chain_arc: true, vampiric_siphon: true, ciws_turret: true },
    relicFx: {
      hitCounter: 3, killCounter: 4, aegisCd: 0, bulletTime: 0, bulletTimeCd: 0,
      phaseDashTimer: 0, evadeSpeedTimer: 0, hoverShield: 0, hoverShieldMax: 60, hoverShieldCd: 0,
      stealthTimer: 0, stealthReady: false, droneAngle: 0, omegaBeamTimer: 0,
      arcs: [], beams: [], decoys: [], chaff: [], wells: [], firePools: [], trailHist: [],
      timers: { machBoomCd: 0, abMissileCd: 0, napalmDrop: 0, decoy: 5, orbital: 5, overPulse: 0, sonar: 5, droneShot: 1, ciws: 0, nukeTick: 0, flak: 2, empChaff: 5, gravWell: 5, repulsor: 4, echoShot: 0.4, mirrorTick: 0.2, astralNova: 5, omegaCd: 5 }
    }
  };

  const swapRemove = (arr, i) => { arr[i] = arr[arr.length - 1]; arr.pop(); };
  const sim = createRelicSimulation({
    getState: () => state,
    hasRelicOpt: (k) => !!state.relicOptSet[k],
    damageEnemy: (en, amt) => { en.hp -= amt; dmgLog.push({ id: en.id, amt }); },
    spawnRing: () => {},
    spawnExplosion: () => {},
    addFloatingText: () => {},
    swapRemove
  });

  // 1. Tidal Wave on Hard Deck swap
  sim.triggerRelicOnSwap(0);
  assert.equal(dmgLog.length, 2, 'Tidal wave should damage both surface hostiles');

  // 2. 4th hit triggers Tesla chain_arc
  sim.triggerRelicOnHit(state.enemies[0], 40, false, false, 'gun');
  assert.ok(state.relicFx.arcs.length >= 1, 'Tesla chain_arc should spawn visual lightning arc');

  // 3. 5th kill triggers vampiric_siphon heal + AB fuel
  sim.triggerRelicOnKill(state.enemies[0]);
  assert.equal(state.player.hp, 66);
  assert.equal(state.player.abFuel, 62);

  // 4. CIWS intercepts nearby enemy bullet on update tick
  sim.updateRelicPowers(0.05);
  assert.equal(state.enemyBullets.length, 0, 'CIWS turret should shoot down enemy projectile within 210px');
});
