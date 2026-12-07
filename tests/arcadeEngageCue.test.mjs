import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARCADE_ENGAGE_CUE_CFG,
  createArcadeEngageCueState,
  computeOutwardEdgePoint,
  stepArcadeEngageCue
} from '../src/engine/arcadeEngageCue.js';

test('Outward directional vignette tracks outward vector away from base and anchors to the outward viewport edge', () => {
  const cue = createArcadeEngageCueState();

  // Player East of carrier -> outward direction is +X (angle 0, right edge of screen)
  for (let i = 0; i < 60; i++) {
    stepArcadeEngageCue(cue, {
      x: 900,
      y: 0,
      heading: 0,
      currentZoneLvl: 1,
      frontierZone: 1,
      nextZoneNM: 16,
      active: true,
      dt: 1 / 60
    });
  }
  assert.ok(cue.vignetteAlpha > 0.95, 'baseline directional red vignette is always present in Arcade mode');
  assert.ok(Math.abs(cue.outAng) < 0.05, `outward angle points East (+X), got ${cue.outAng.toFixed(3)}`);
  assert.equal(cue.inClearedZone, false, 'active frontier zone is not treated as cleared');
  assert.equal(cue.urgency, 0, 'no linger urgency while fighting in active frontier zone');

  const rightEdge = computeOutwardEdgePoint(1280, 720, cue.outAng);
  assert.ok(Math.abs(rightEdge.ex - 1280) < 2, `anchors to right edge (ex=${rightEdge.ex.toFixed(1)})`);
  assert.ok(Math.abs(rightEdge.ey - 360) < 12, `centers vertically on right edge (ey=${rightEdge.ey.toFixed(1)})`);

  // Player Northwest of carrier -> anchors to top-left quadrant edge
  const nwEdge = computeOutwardEdgePoint(1280, 720, Math.atan2(-600, -800));
  assert.ok(nwEdge.ex < 640 && nwEdge.ey < 360, 'NW outward vector anchors in upper-left edge region');
});

test('Lingering in a cleared zone flashes ENGAGE briefly (~2.6s) every ~25s and clears upon advancing', () => {
  const cue = createArcadeEngageCueState();
  const dt = 1 / 30;

  // Step through initial grace period (10s) -> no warning yet
  for (let i = 0; i < Math.floor((ARCADE_ENGAGE_CUE_CFG.graceSec - 0.4) / dt); i++) {
    const res = stepArcadeEngageCue(cue, {
      x: 900,
      y: 0,
      heading: Math.PI * 0.5, // circling perpendicular to outward +X
      currentZoneLvl: 1,
      frontierZone: 2,
      nextZoneNM: 16,
      active: true,
      dt
    });
    assert.equal(res.warningActive, false, 'respects initial grace period before reminding');
  }

  // Cross grace threshold -> first brief ~2.6s ENGAGE flash burst triggers with 1 cockpit ping
  let firstBurstActiveTicks = 0;
  let firstBurstPings = 0;
  for (let i = 0; i < Math.ceil((ARCADE_ENGAGE_CUE_CFG.flashBurstSec + 1.2) / dt); i++) {
    const res = stepArcadeEngageCue(cue, {
      x: 900,
      y: 0,
      heading: Math.PI * 0.5,
      currentZoneLvl: 1,
      frontierZone: 2,
      nextZoneNM: 16,
      active: true,
      dt
    });
    if (res.warningActive) firstBurstActiveTicks++;
    if (res.alertPing) firstBurstPings++;
  }
  const firstBurstSec = firstBurstActiveTicks * dt;
  assert.ok(
    firstBurstSec >= ARCADE_ENGAGE_CUE_CFG.flashBurstSec - 0.15 &&
    firstBurstSec <= ARCADE_ENGAGE_CUE_CFG.flashBurstSec + 0.15,
    `first ENGAGE burst lasts ~${ARCADE_ENGAGE_CUE_CFG.flashBurstSec}s (got ${firstBurstSec.toFixed(2)}s)`
  );
  assert.equal(firstBurstPings, 1, 'triggers exactly 1 polite ping for the first flash burst');
  assert.ok(cue.warningAlpha < 0.05, 'ENGAGE note fades off cleanly after the brief burst');

  // Remain lingering for ~22s inside the 25s quiet interval -> warning must stay OFF
  let quietActiveTicks = 0;
  for (let i = 0; i < Math.floor((ARCADE_ENGAGE_CUE_CFG.reminderIntervalSec - 3.0) / dt); i++) {
    const res = stepArcadeEngageCue(cue, {
      x: 900,
      y: 0,
      heading: -Math.PI, // flying inward
      currentZoneLvl: 1,
      frontierZone: 2,
      nextZoneNM: 16,
      active: true,
      dt
    });
    if (res.warningActive) quietActiveTicks++;
  }
  assert.equal(quietActiveTicks, 0, 'stays quiet during the ~25s cooldown between ENGAGE bursts');

  // Step another 4.5s across the 25s mark -> second brief burst begins with 1 ping
  let secondBurstSeen = false;
  let secondBurstPings = 0;
  for (let i = 0; i < Math.ceil(4.5 / dt); i++) {
    const res = stepArcadeEngageCue(cue, {
      x: 900,
      y: 0,
      heading: -Math.PI,
      currentZoneLvl: 1,
      frontierZone: 2,
      nextZoneNM: 16,
      active: true,
      dt
    });
    if (res.warningActive) secondBurstSeen = true;
    if (res.alertPing) secondBurstPings++;
  }
  assert.equal(secondBurstSeen, true, 'fires a second brief ENGAGE reminder after ~25s');
  assert.equal(secondBurstPings, 1, 'fires exactly 1 ping for the second reminder burst');

  // Player finally crosses into Zone 2 -> warning clears immediately while baseline outward vignette remains
  for (let i = 0; i < 45; i++) {
    stepArcadeEngageCue(cue, {
      x: 2400,
      y: 0,
      heading: 0,
      currentZoneLvl: 2,
      frontierZone: 2,
      nextZoneNM: 16,
      active: true,
      dt
    });
  }
  assert.equal(cue.inClearedZone, false);
  assert.equal(cue.urgency, 0, 'urgency resets immediately in active frontier zone');
  assert.equal(cue.burstRemaining, 0, 'active burst clears immediately on entering frontier zone');
  assert.ok(cue.warningAlpha < 0.02, 'ENGAGE note fades out cleanly');
  assert.ok(cue.vignetteAlpha > 0.95, 'moderate outward red vignette remains present');
});

test('Actively flying straight outward across a wide cleared zone avoids premature nagging, and inactive mode fades cleanly', () => {
  const cue = createArcadeEngageCueState();
  const dt = 1 / 30;

  // Player cleared Zone 3 and flies straight outward (+X) for 12s toward Zone 4
  for (let i = 0; i < Math.ceil(12.0 / dt); i++) {
    const res = stepArcadeEngageCue(cue, {
      x: 5600 + i * 10,
      y: 0,
      heading: 0, // dead outward
      currentZoneLvl: 3,
      frontierZone: 4,
      nextZoneNM: 76,
      active: true,
      dt
    });
    assert.equal(res.warningActive, false, 'does not falsely nag a pilot flying straight outward');
  }

  // Story mode / all bosses cleared disables both vignette and warning
  for (let i = 0; i < 60; i++) {
    stepArcadeEngageCue(cue, {
      x: 1000,
      y: 0,
      heading: 0,
      currentZoneLvl: 1,
      frontierZone: 2,
      nextZoneNM: 16,
      active: false,
      dt
    });
  }
  assert.equal(cue.vignetteAlpha, 0, 'vignette fades completely when inactive');
  assert.equal(cue.warningAlpha, 0, 'warning fades completely when inactive');
});
