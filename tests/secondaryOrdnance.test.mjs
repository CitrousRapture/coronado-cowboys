import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SECONDARY_ORDNANCE_CONFIG,
  getAirframeSecondaryMechanic,
  getAirframeMunitionPlanePolicy,
  canMunitionTargetEnemy,
  computeSecondarySalvoPlan,
  getSecondaryDetonationProfile
} from '../src/engine/secondaryOrdnanceSystem.js';

test('Secondary ordnance stays low-frequency and low-count at L1 while delivering weighty AoE punch', () => {
  const sw1 = computeSecondarySalvoPlan({ slot: 'sidewinder', level: 1, mslDmgMult: 1.0 });
  const sp1 = computeSecondarySalvoPlan({ slot: 'sparrow', level: 1, mslDmgMult: 1.0 });
  const ph1 = computeSecondarySalvoPlan({ slot: 'phoenix', level: 1, mslDmgMult: 1.0 });

  assert.equal(sw1.count, 1);
  assert.equal(sp1.count, 1);
  assert.equal(ph1.count, 1);

  assert.ok(sw1.cooldownSec >= 4.0, `Expected calm L1 Sidewinder cooldown, got ${sw1.cooldownSec}`);
  assert.ok(sp1.cooldownSec > sw1.cooldownSec, 'Sparrow should cycle slower than Sidewinder');
  assert.ok(ph1.cooldownSec > sp1.cooldownSec, 'Phoenix should cycle slowest as heavy payload');

  assert.ok(sw1.blastR >= 50 && sp1.blastR > sw1.blastR && ph1.blastR > sp1.blastR,
    'Area-effect blast radius should escalate cleanly from Sidewinder -> Sparrow -> Phoenix');
  assert.ok(sw1.directDmg >= 40 && sp1.directDmg > sw1.directDmg && ph1.directDmg > sp1.directDmg,
    'Direct damage should escalate sharply from Sidewinder -> Sparrow -> Phoenix');
});

test('Secondary ordnance scales strongly from L1 to L10 with hard caps preventing missile spam', () => {
  const maxTree = { missileCdMult: 0.72, extraTwsSalvo: 2, hasSixPallet: true, subSeekerCount: 3 };
  for (const slot of ['sidewinder', 'sparrow', 'phoenix']) {
    const l1 = computeSecondarySalvoPlan({ slot, level: 1, mslDmgMult: 1.0 });
    const l10 = computeSecondarySalvoPlan({ slot, level: 10, treeBonuses: maxTree, mslDmgMult: 1.4 });
    const spec = SECONDARY_ORDNANCE_CONFIG[slot];

    assert.ok(l10.directDmg > l1.directDmg * 3.0, `${slot} should have generous L1->L10 damage scaling`);
    assert.ok(l10.blastR > l1.blastR * 1.5, `${slot} should expand AoE blast radius substantially by L10`);
    assert.ok(l10.cooldownSec < l1.cooldownSec && l10.cooldownSec >= spec.minCdSec,
      `${slot} cooldown should tighten cleanly without dropping below floor ${spec.minCdSec}s`);
    assert.ok(l10.count <= spec.maxCountWithTree && l10.count <= 4,
      `${slot} salvo count must stay tightly capped (got ${l10.count})`);
  }
});

test('F-14A Tomcat munitions strictly hit Angels 20 (plane 1) only; hybrid airframes can engage both planes', () => {
  const f14Policy = getAirframeMunitionPlanePolicy('f14');
  assert.equal(f14Policy.airOnly, true);
  assert.equal(canMunitionTargetEnemy('f14', 1), true);
  assert.equal(canMunitionTargetEnemy('f14', 0), false);
  for (const slot of ['sidewinder', 'sparrow', 'phoenix']) {
    assert.equal(computeSecondarySalvoPlan({ slot, level: 3, aircraftId: 'f14' }).airOnly, true);
  }

  const f18Policy = getAirframeMunitionPlanePolicy('f18');
  assert.equal(f18Policy.airOnly, false);
  assert.equal(canMunitionTargetEnemy('f18', 1), true);
  assert.equal(canMunitionTargetEnemy('f18', 0), true);
  const f18Mech = getAirframeSecondaryMechanic('f18');
  assert.equal(f18Mech.id, 'f18_hybrid_agm');
  assert.ok(f18Mech.groundBonusMult >= 1.2, 'F/A-18C hybrid AGM munitions should carry a Hard Deck bonus multiplier');
  for (const slot of ['sidewinder', 'sparrow', 'phoenix']) {
    const plan = computeSecondarySalvoPlan({ slot, level: 3, aircraftId: 'f18' });
    assert.equal(plan.airOnly, false);
    assert.equal(plan.mechanicId, 'f18_hybrid_agm');
    assert.ok(plan.groundBonusMult >= 1.2);
  }
});

test('getSecondaryDetonationProfile equips all missile tiers with AoE blasts and ignores non-secondary shots', () => {
  for (const kind of ['sidewinder', 'sparrow', 'phoenix', 'superPhoenix']) {
    const det = getSecondaryDetonationProfile({ kind });
    assert.ok(det, `Expected AoE detonation profile for ${kind}`);
    assert.ok(det.blastR >= 55 && det.splashDmgRatio >= 0.55);
    assert.ok(det.ringColor && det.burstColor);
  }
  assert.equal(getSecondaryDetonationProfile({ kind: 'gun' }), null);
  assert.equal(getAirframeSecondaryMechanic('f14').usesAreaBlast, true);
});
