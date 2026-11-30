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

test('Lingering in a cleared zone escalates flash cadence and ENGAGE...ENGAGE urgency, then clears upon advancing', () => {
  const cue = createArcadeEngageCueState();
  const dt = 1 / 30;

  // Player cleared Zone 1 (frontierZone = 2) and is circling inside Zone 1 (tangent heading)
  let sawPing = false;
  let earlyPhaseStep = 0;
  let latePhaseStep = 0;

  // Step through grace period (7.5s) -> no warning yet
  for (let i = 0; i < Math.floor((ARCADE_ENGAGE_CUE_CFG.graceSec - 0.5) / dt); i++) {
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
    assert.equal(res.warningActive, false, 'respects grace period before nagging');
  }

  // Step into early warning (~9s total linger)
  for (let i = 0; i < Math.ceil(2.0 / dt); i++) {
    const prevPhase = cue.flashPhase;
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
    if (res.alertPing) sawPing = true;
    const dPhase = (cue.flashPhase - prevPhase + Math.PI * 2) % (Math.PI * 2);
    if (i === Math.ceil(2.0 / dt) - 1) earlyPhaseStep = dPhase;
  }

  assert.ok(cue.warningAlpha > 0.85, `ENGAGE...ENGAGE warning is visibly active (alpha=${cue.warningAlpha.toFixed(2)})`);
  const earlyUrgency = cue.urgency;
  assert.ok(earlyUrgency > 0.04 && earlyUrgency < 0.35, `early urgency is moderate (${earlyUrgency.toFixed(2)})`);

  // Keep lingering another 16s -> urgency climbs sharply and flash frequency accelerates
  for (let i = 0; i < Math.ceil(16.0 / dt); i++) {
    const prevPhase = cue.flashPhase;
    const res = stepArcadeEngageCue(cue, {
      x: 900,
      y: 0,
      heading: -Math.PI, // flying back inward
      currentZoneLvl: 1,
      frontierZone: 2,
      nextZoneNM: 16,
      active: true,
      dt
    });
    if (res.alertPing) sawPing = true;
    const dPhase = (cue.flashPhase - prevPhase + Math.PI * 2) % (Math.PI * 2);
    if (i === Math.ceil(16.0 / dt) - 1) latePhaseStep = dPhase;
  }

  assert.ok(cue.urgency > 0.9, `urgency escalates near maximum after prolonged linger (${cue.urgency.toFixed(2)})`);
  assert.ok(latePhaseStep > earlyPhaseStep * 2.5, `flash rate accelerates insistently (${earlyPhaseStep.toFixed(3)} -> ${latePhaseStep.toFixed(3)} rad/tick)`);
  assert.equal(sawPing, true, 'triggers cockpit alert pings while flashing');

  // Player finally crosses into Zone 2 -> warning clears quickly while baseline outward vignette remains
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
  assert.ok(cue.warningAlpha < 0.02, 'ENGAGE...ENGAGE warning fades out cleanly');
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
