import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARCADE_BOUNDARY_CFG,
  createArcadeBoundaryState,
  clampDistNMToClearedAirspace,
  stepArcadeSoftBoundary
} from '../src/engine/arcadeSoftBoundary.js';
import { getThreatInfo } from '../src/data/theaters.js';

test('Arcade soft boundary allows smooth overshoot, flashes LOL NOPE, and banks back inbounds with short lockout', () => {
  const bState = createArcadeBoundaryState();
  const maxPx = 2184;
  let x = maxPx + 18;
  let y = 0;
  let heading = 0; // flying straight outward (+X)
  let bank = 0;

  // Frame 1: crosses edge -> triggers LOL NOPE and autopilot override, without snapping back to maxPx
  const first = stepArcadeSoftBoundary(bState, { x, y, heading, bank, maxPx, maxZone: 1, baseSpeed: 280, dt: 1 / 60 });
  assert.equal(first.triggered, true, 'first overshoot triggers LOL NOPE flash');
  assert.equal(first.overrideControl, true, 'autopilot takes control during turnback');
  assert.ok(bState.lolNopeTimer > 1.0, 'LOL NOPE timer is active');
  assert.ok(Math.hypot(first.x, first.y) > maxPx, 'no instant hard glass-wall clamp at maxPx');

  x = first.x;
  y = first.y;
  heading = first.heading;
  bank = first.bank;

  let maxOvershootDist = Math.hypot(x, y);
  let releaseFrame = -1;
  let peakBank = 0;
  for (let frame = 1; frame <= 140; frame++) {
    const res = stepArcadeSoftBoundary(bState, { x, y, heading, bank, maxPx, maxZone: 1, baseSpeed: 280, dt: 1 / 60 });
    x = res.x;
    y = res.y;
    heading = res.heading;
    bank = res.bank;
    maxOvershootDist = Math.max(maxOvershootDist, Math.hypot(x, y));
    peakBank = Math.max(peakBank, Math.abs(bank));
    if (!res.overrideControl) {
      releaseFrame = frame;
      break;
    }
  }

  assert.ok(maxOvershootDist > maxPx + 35, `jet traces natural arc past boundary (peak overshoot ${(maxOvershootDist - maxPx).toFixed(1)}px)`);
  assert.ok(peakBank > 0.7, `jet rolls into a crisp high-G bank during turnback (peak bank ${peakBank.toFixed(2)})`);
  assert.ok(releaseFrame > 30 && releaseFrame < 120, `short control lockout releases cleanly (released at frame ${releaseFrame})`);
  assert.ok(Math.hypot(x, y) < maxPx - 20, `jet finishes turnback safely back inside cleared airspace (${Math.hypot(x, y).toFixed(1)} < ${maxPx})`);
  // Heading should now point back inward (toward -X, cos(heading) < -0.5)
  assert.ok(Math.cos(heading) < -0.5, `heading is pointed cleanly back inward (cos=${Math.cos(heading).toFixed(2)})`);
});

test('Arcade soft boundary holds minimum lockout on grazing angle to prevent frantic edge-riding', () => {
  const bState = createArcadeBoundaryState();
  const maxPx = 2184;
  let x = maxPx + 4;
  let y = 0;
  let heading = Math.PI * 0.55; // nearly tangent, slightly inward
  let bank = 0;

  let overrideCount = 0;
  for (let frame = 0; frame < 45; frame++) {
    const res = stepArcadeSoftBoundary(bState, { x, y, heading, bank, maxPx, maxZone: 2, baseSpeed: 270, dt: 1 / 60 });
    if (res.overrideControl) {
      overrideCount++;
      x = res.x;
      y = res.y;
      heading = res.heading;
      bank = res.bank;
    } else {
      break;
    }
  }

  const minFrames = Math.floor(ARCADE_BOUNDARY_CFG.minLockoutSec * 60);
  assert.ok(overrideCount >= minFrames, `holds at least ${minFrames} frames of lockout (held ${overrideCount})`);
  assert.ok(Math.hypot(x, y) < maxPx - 40, 'jet exits lockout cleanly inside perimeter');
});

test('bypassBoundary flag and infinite maxPx disable boundary override cleanly for future aircraft edge cases', () => {
  const bState = createArcadeBoundaryState();
  const bypassed = stepArcadeSoftBoundary(bState, { x: 5000, y: 0, maxPx: 2184, bypassBoundary: true, dt: 1 / 60 });
  assert.equal(bypassed.overrideControl, false);
  assert.equal(bypassed.triggered, false);

  const openZone = stepArcadeSoftBoundary(bState, { x: 25000, y: 0, maxPx: Infinity, dt: 1 / 60 });
  assert.equal(openZone.overrideControl, false);
  assert.equal(openZone.triggered, false);
});

test('Zone 2 and Zone 3 ROE boundaries enforce turnback and clamp soft overshoots to cleared airspace', () => {
  // Zone 1 ROE (15.6 NM = 2184 px): overshooting past 16.0 NM stays logically in Zone 1
  assert.equal(getThreatInfo(clampDistNMToClearedAirspace(16.4, 15.6 * 140)).lvl, 1);
  // Zone 2 ROE (35.6 NM = 4984 px): overshooting past 36.0 NM stays logically in Zone 2
  assert.equal(getThreatInfo(clampDistNMToClearedAirspace(36.6, 35.6 * 140)).lvl, 2);
  // Zone 3 ROE (75.6 NM = 10584 px): overshooting past 76.0 NM stays logically in Zone 3
  assert.equal(getThreatInfo(clampDistNMToClearedAirspace(76.8, 75.6 * 140)).lvl, 3);
  // Zone 4 open (Infinity): enters Zone 4 cleanly
  assert.equal(getThreatInfo(clampDistNMToClearedAirspace(80.0, Infinity)).lvl, 4);

  // Soft boundary turnback works cleanly at Zone 2 (35.6 NM) and Zone 3 (75.6 NM) walls
  for (const [maxZone, maxNM] of [[2, 35.6], [3, 75.6]]) {
    const bState = createArcadeBoundaryState();
    const maxPx = maxNM * 140;
    let x = maxPx + 22;
    let y = 0;
    let heading = 0;
    let bank = 0;
    let released = false;
    for (let f = 0; f < 140; f++) {
      const res = stepArcadeSoftBoundary(bState, { x, y, heading, bank, maxPx, maxZone, baseSpeed: 310, dt: 1 / 60 });
      x = res.x;
      y = res.y;
      heading = res.heading;
      bank = res.bank;
      if (f === 0) {
        assert.equal(res.triggered, true, `Zone ${maxZone} ROE triggers LOL NOPE`);
        assert.equal(bState.lockedZone, maxZone);
      }
      if (!res.overrideControl) {
        released = true;
        break;
      }
    }
    assert.equal(released, true, `Zone ${maxZone} ROE releases autopilot cleanly`);
    assert.ok(Math.hypot(x, y) < maxPx - 20, `Zone ${maxZone} ROE returns jet safely inside ${maxNM} NM`);
  }
});
