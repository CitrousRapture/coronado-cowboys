import test from 'node:test';
import assert from 'node:assert/strict';

import { AIRCRAFT } from '../src/data/aircraft.js';
import {
  GLASS_CANNON_SPEED_DMG_CFG,
  isGlassCannonAircraft,
  computeGlassCannonSpeedDmgMult,
  getPlayerGlassCannonSpeedDmgMult,
  formatSpeedDmgBadge
} from '../src/engine/speedDamageScaling.js';
import { drawCockpitEdgeHud } from '../src/vfx/cockpitFlavorVfx.js';

test('all glass-cannon aircraft are tagged in AIRCRAFT while tank/support/hybrid airframes stay at 1.0x', () => {
  const glassIds = AIRCRAFT.filter((a) => isGlassCannonAircraft(a)).map((a) => a.id).sort();
  assert.deepEqual(glassIds, ['f14', 'f22', 'sr71', 'x29']);

  for (const ac of AIRCRAFT) {
    if (glassIds.includes(ac.id)) {
      assert.ok(ac.speedDmgProfile && ac.speedDmgProfile.id, `${ac.id} exposes speedDmgProfile hook`);
      assert.ok(computeGlassCannonSpeedDmgMult(ac, 700) > 2.2, `${ac.id} gets big afterburner kinetic surge`);
    } else {
      assert.equal(computeGlassCannonSpeedDmgMult(ac, 900), 1.0, `${ac.id} stays 1.0x at high speed`);
    }
  }
});

test('computeGlassCannonSpeedDmgMult scales monotonically from 1.0x cruise to huge afterburner multipliers and respects soft cap', () => {
  const f14 = AIRCRAFT.find((a) => a.id === 'f14');
  const f22 = AIRCRAFT.find((a) => a.id === 'f22');
  const sr71 = AIRCRAFT.find((a) => a.id === 'sr71');

  // Idle cruise / airbrake never penalizes below 1.0x
  assert.equal(computeGlassCannonSpeedDmgMult(f14, 0), 1.0);
  assert.equal(computeGlassCannonSpeedDmgMult(f14, 120), 1.0);
  assert.equal(computeGlassCannonSpeedDmgMult(f22, 140), 1.0);

  // Military thrust vs stock Zone-5 Afterburner speeds
  const mCruise = computeGlassCannonSpeedDmgMult(f14, 290);  // Stock F-14 military thrust
  const mF14Ab  = computeGlassCannonSpeedDmgMult(f14, 535);  // Stock F-14 afterburner
  const mF22Ab  = computeGlassCannonSpeedDmgMult(f22, 714);  // Stock F-22 afterburner
  const mSr71Ab = computeGlassCannonSpeedDmgMult(sr71, 870); // Stock SR-71 Mach-3.2 afterburner
  const mRedline = computeGlassCannonSpeedDmgMult(sr71, 1400);

  assert.ok(mCruise > 1.20 && mCruise < 1.35, `expected F-14 thrust ~1.26x, got ${mCruise}`);
  assert.ok(mF14Ab > 1.80 && mF14Ab < 2.05, `expected F-14 burner ~1.91x, got ${mF14Ab}`);
  assert.ok(mF22Ab > 2.35 && mF22Ab < 2.65, `expected F-22 burner ~2.50x, got ${mF22Ab}`);
  assert.ok(mSr71Ab > 2.95 && mSr71Ab < 3.25, `expected SR-71 burner ~3.09x, got ${mSr71Ab}`);
  assert.ok(mRedline > mSr71Ab && mRedline <= GLASS_CANNON_SPEED_DMG_CFG.maxMult, `expected smooth asymptotic approach <= maxMult, got ${mRedline}`);

  // Player convenience reader uses live actualSpeed
  assert.equal(getPlayerGlassCannonSpeedDmgMult(f22, { actualSpeed: 714 }), mF22Ab);
  assert.equal(getPlayerGlassCannonSpeedDmgMult(f22, { actualSpeed: 100 }), 1.0);
  assert.equal(formatSpeedDmgBadge(1.0), '');
  assert.equal(formatSpeedDmgBadge(2.51), '2.5×');
});

test('per-aircraft speedDmgProfile supports future bespoke curves and cockpit HUD renders KIN X.X× for glass cannons', () => {
  const customAc = {
    id: 'x29_custom',
    isGlassCannon: true,
    speedDmgProfile: {
      maxMult: 4.5,
      compute: (spd) => 1 + spd / 200
    }
  };
  assert.equal(computeGlassCannonSpeedDmgMult(customAc, 600), 4.0);
  assert.equal(computeGlassCannonSpeedDmgMult(customAc, 1200), 4.5);

  const texts = [];
  const mockCtx = {
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, stroke() {}, arc() {}, fill() {},
    fillText(txt) { texts.push(String(txt)); }
  };

  drawCockpitEdgeHud(mockCtx, { W: 1280, H: 720, isGlassCannon: true, speedDmgMult: 2.52, abActive: true });
  assert.ok(texts.includes('KIN 2.5×'), `expected KIN 2.5× in cockpit HUD, got ${JSON.stringify(texts)}`);

  texts.length = 0;
  drawCockpitEdgeHud(mockCtx, { W: 1280, H: 720, isGlassCannon: false, speedDmgMult: 1.0 });
  assert.equal(texts.some((t) => t.startsWith('KIN ')), false, 'non-glass-cannon omits KIN readout');
});
