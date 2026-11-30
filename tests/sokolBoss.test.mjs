import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SOKOL_BOSS_CONFIG,
  initSokolBossState,
  getAliveSokolTurrets,
  resolveSokolHit,
  stepSokolBossBehavior,
  stepSokolWaves,
  getSokolEnragedPulseScale,
  getSokolBgmPlaybackRate,
  computeSokolDeathPose
} from '../src/engine/sokolBossSystem.js';

function makeSokol(x = 340, y = 0) {
  const e = { x, y, angle: 0, plane: 0, hp: 1000, maxHp: 1000 };
  initSokolBossState(e);
  return e;
}

test('initSokolBossState configures Bear-sized Hard Deck hydrofoil with 4 armored turrets', () => {
  const sokol = makeSokol();
  assert.equal(sokol.plane, 0);
  assert.equal(sokol.isMultiPartSokol, true);
  assert.equal(sokol.drawSize, SOKOL_BOSS_CONFIG.drawSize);
  assert.equal(sokol.drawSize, 356);
  assert.equal(getAliveSokolTurrets(sokol).length, 4);
  assert.equal(sokol.sokolSys.hullProtected, true);
  assert.equal(sokol.sokolSys.enraged, false);
});

test('resolveSokolHit ricochets hull hits while turrets live and triggers RA-RA-RASPUTIN when all 4 fall', () => {
  const sokol = makeSokol(0, 0);
  const hullRes = resolveSokolHit(sokol, { hitX: 0, hitY: 0, hitRadius: 10, dmg: 200 });
  assert.equal(hullRes.ricochet, true);
  assert.equal(hullRes.appliedDmg, 0);

  let finalRes = null;
  for (const t of [...getAliveSokolTurrets(sokol)]) {
    finalRes = resolveSokolHit(sokol, { hitX: t.wx, hitY: t.wy, hitRadius: 20, dmg: 1000, explicitTurret: t });
    assert.equal(finalRes.destroyedNow, true);
  }
  assert.equal(finalRes.allTurretsDown, true);
  assert.equal(sokol.sokolSys.enraged, true);
  assert.equal(sokol.sokolSys.hullProtected, false);
  assert.match(SOKOL_BOSS_CONFIG.enrageBannerText, /RA-RA-RASPUTIN/);

  const enragedHit = resolveSokolHit(sokol, { hitX: 0, hitY: 0, hitRadius: 14, dmg: 350 });
  assert.equal(enragedHit.ricochet, false);
  assert.equal(enragedHit.target, 'hull');
  assert.equal(enragedHit.appliedDmg, 350);
});

test('RA-RA-RASPUTIN unlocked foil-orbit keeps pace with a sprinting player and escalates wave cadence', () => {
  const sokol = makeSokol(340, 0);
  for (const t of [...getAliveSokolTurrets(sokol)]) {
    resolveSokolHit(sokol, { hitX: t.wx, hitY: t.wy, dmg: 9999, explicitTurret: t });
  }

  // Simulate player sprinting east at 360 px/s for 3 seconds (180 frames)
  const player = { x: 0, y: 0, vx: 360, vy: 0, plane: 0, r: 14, invuln: 0 };
  let totalWavesFullHp = 0;
  for (let f = 0; f < 180; f++) {
    player.x += player.vx * (1 / 60);
    const out = stepSokolBossBehavior(sokol, player, 1 / 60);
    totalWavesFullHp += out.waves.length;
  }

  const distAfterSprint = Math.hypot(sokol.x - player.x, sokol.y - player.y);
  assert.ok(distAfterSprint >= 200 && distAfterSprint <= 520, `expected orbiting distance near player, got ${distAfterSprint.toFixed(1)}`);
  assert.ok(totalWavesFullHp >= 1, 'should emit inward wake-waves while orbiting');

  // Drop hull HP to 15% and verify faster wave cadence
  sokol.hp = sokol.maxHp * 0.15;
  let totalWavesLowHp = 0;
  for (let f = 0; f < 180; f++) {
    player.x += player.vx * (1 / 60);
    const out = stepSokolBossBehavior(sokol, player, 1 / 60);
    totalWavesLowHp += out.waves.length;
  }
  assert.ok(totalWavesLowHp >= totalWavesFullHp, `low HP wave count (${totalWavesLowHp}) should escalate over full HP (${totalWavesFullHp})`);
});

test('getSokolEnragedPulseScale thumps strongly on BGM beats and surges on wave emission', () => {
  assert.equal(getSokolEnragedPulseScale(1.0, false, 0, 1.0), 1.0);
  const beatOff = getSokolEnragedPulseScale(0, true, 0, 0);
  const beatPeak = getSokolEnragedPulseScale(0, true, 0, 1.0);
  const beatWithWave = getSokolEnragedPulseScale(0, true, 1.0, 1.0);
  assert.ok(beatOff <= 0.92 && beatPeak >= 1.22, `Expected strong on-beat pulse, got off=${beatOff}, peak=${beatPeak}`);
  assert.ok(beatWithWave > beatPeak + 0.05);
});

test('stepSokolWaves hits Hard Deck players but passes harmlessly beneath Angels 20 players', () => {
  const makeWave = () => ({
    kind: 'sokol_wave',
    plane: 0,
    x: 100,
    y: 0,
    angle: Math.PI,
    vx: -200,
    vy: 0,
    speed: 200,
    arcRadius: 50,
    arcHalfRad: 0.35,
    thickness: 20,
    life: 2.0,
    maxLife: 2.0,
    damage: 11,
    hitPlayer: false
  });

  // Angels 20 player avoids Hard Deck wave
  const highWaves = [makeWave()];
  let highHits = 0;
  const highPlayer = { x: 0, y: 0, plane: 1, r: 14, invuln: 0 };
  for (let i = 0; i < 60; i++) stepSokolWaves(highWaves, highPlayer, 1 / 60, () => { highHits++; });
  assert.equal(highHits, 0);

  // Hard Deck player directly in path gets struck once
  const lowWaves = [makeWave()];
  let lowHits = 0;
  const lowPlayer = { x: 0, y: 0, plane: 0, r: 14, invuln: 0 };
  for (let i = 0; i < 60; i++) stepSokolWaves(lowWaves, lowPlayer, 1 / 60, () => { lowHits++; });
  assert.equal(lowHits, 1);
});

test('computeSokolDeathPose transitions cleanly through 11.2s synced victory sequence', () => {
  const seq = { startX: 100, startY: 200, startAngle: 0, duration: 11.2 };
  assert.equal(computeSokolDeathPose({ ...seq, elapsed: 0.5 }).phase, 'breakup');
  assert.equal(computeSokolDeathPose({ ...seq, elapsed: 4.5 }).phase, 'capsize');
  assert.equal(computeSokolDeathPose({ ...seq, elapsed: 8.8 }).phase, 'splash');
  const endPose = computeSokolDeathPose({ ...seq, elapsed: 10.6 });
  assert.equal(endPose.phase, 'sunk_reveal');
  assert.equal(endPose.sunkAlpha, 1.0);
});

test('getSokolBgmPlaybackRate stays 1.0x in Phase 1 and accelerates with RA-RA-RASPUTIN circle speed', () => {
  const sokol = makeSokol();
  assert.equal(getSokolBgmPlaybackRate(sokol), 1.0);

  for (const t of [...getAliveSokolTurrets(sokol)]) {
    resolveSokolHit(sokol, { hitX: t.wx, hitY: t.wy, dmg: 9999, explicitTurret: t });
  }
  const fullHpRate = getSokolBgmPlaybackRate(sokol);
  assert.ok(fullHpRate > 1.05 && fullHpRate < 1.15, `expected ~1.08x at full enraged HP, got ${fullHpRate}`);

  sokol.hp = sokol.maxHp * 0.5;
  const midHpRate = getSokolBgmPlaybackRate(sokol);
  sokol.hp = sokol.maxHp * 0.1;
  const lowHpRate = getSokolBgmPlaybackRate(sokol);
  assert.ok(midHpRate > fullHpRate, 'BGM speed should increase at 50% HP');
  assert.ok(lowHpRate > midHpRate && lowHpRate <= 1.5, `BGM speed should peak near ~1.44x at 10% HP, got ${lowHpRate}`);
});

test('RA-RA-RASPUTIN low-HP orbit stays tightly on-screen without centrifugal drift even under Angels 20 time dilation', () => {
  const sokol = makeSokol(320, 0);
  for (const t of [...getAliveSokolTurrets(sokol)]) {
    resolveSokolHit(sokol, { hitX: t.wx, hitY: t.wy, dmg: 9999, explicitTurret: t });
  }
  sokol.hp = sokol.maxHp * 0.05; // peak heat / max speed!

  // 1) 8 seconds of sustained Hard Deck combat with player banking in circles (no explicit vx/vy, just like live engine)
  const player = { x: 0, y: 0, plane: 0, r: 14, invuln: 0 };
  let maxDistHardDeck = 0;
  for (let f = 0; f < 480; f++) {
    const t = f / 60;
    player.x = Math.cos(t * 1.4) * 180;
    player.y = Math.sin(t * 1.4) * 180;
    stepSokolBossBehavior(sokol, player, 1 / 60, 1 / 60);
    maxDistHardDeck = Math.max(maxDistHardDeck, Math.hypot(sokol.x - player.x, sokol.y - player.y));
  }
  assert.ok(maxDistHardDeck <= 450, `expected Sokol to stay tightly on-screen at 5% HP, maxDist was ${maxDistHardDeck.toFixed(1)}px`);

  // 2) Player climbs to Angels 20 (time-dilated eDt = 0.15 * dt while player sprints at 420 px/s!)
  // Velocity must NOT explode by 6.67x from dividing real displacement by tiny eDt!
  player.plane = 1;
  let maxSpeedDilated = 0;
  for (let f = 0; f < 120; f++) {
    player.x += 420 * (1 / 60);
    stepSokolBossBehavior(sokol, player, (1 / 60) * 0.15, 1 / 60);
    maxSpeedDilated = Math.max(maxSpeedDilated, sokol.speed);
  }
  assert.ok(maxSpeedDilated <= 1120, `time-dilated Angels 20 must not explode Sokol speed, maxSpeed was ${maxSpeedDilated.toFixed(1)}px/s`);

  // 3) Diving back to Hard Deck smoothly reels Sokol right back into the tight on-screen orbit ring
  player.plane = 0;
  for (let f = 0; f < 180; f++) {
    stepSokolBossBehavior(sokol, player, 1 / 60, 1 / 60);
  }
  const recoveredDist = Math.hypot(sokol.x - player.x, sokol.y - player.y);
  assert.ok(recoveredDist <= 425, `expected Sokol to reel cleanly back on-screen after diving to Hard Deck, got ${recoveredDist.toFixed(1)}px`);
});
