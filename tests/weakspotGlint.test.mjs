import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WEAKSPOT_GLINT_CFG,
  computeScreenStereoPan,
  createWeakspotGlintState,
  selectWeakspotGlintTarget,
  isWeakspotGlintHittable,
  evaluateWeakspotGlintShot,
  evaluateWeakspotGlintTouchTap,
  triggerWeakspotGlintPop,
  stepWeakspotGlintState
} from '../src/engine/weakspotGlint.js';

test('selectWeakspotGlintTarget enforces same-plane spawning and requires a cluster or boss on screen', () => {
  const wrongPlane = [
    { x: 200, y: 0, hp: 50, plane: 0 },
    { x: 240, y: 30, hp: 50, plane: 0 },
    { x: 260, y: -30, hp: 50, plane: 0 }
  ];
  assert.equal(
    selectWeakspotGlintTarget(wrongPlane, { playerX: 0, playerY: 0, playerPlane: 1, camX: 0, camY: 0, viewW: 1280, viewH: 720 }),
    null,
    'never spawns glint on enemies in the opposite altitude plane'
  );

  const tooFew = [
    { x: 240, y: 0, hp: 50, plane: 1 },
    { x: 280, y: 20, hp: 50, plane: 1 }
  ];
  assert.equal(
    selectWeakspotGlintTarget(tooFew, { playerX: 0, playerY: 0, playerPlane: 1, camX: 0, camY: 0, viewW: 1280, viewH: 720 }),
    null,
    'waits for a 3+ enemy cluster (or boss) so popping it is worthwhile'
  );

  const cluster = [
    { id: 'loner', x: -380, y: 0, hp: 50, plane: 1 },
    { id: 'hub', x: 260, y: 0, hp: 50, plane: 1 },
    { id: 'n1', x: 310, y: 40, hp: 50, plane: 1 },
    { id: 'n2', x: 300, y: -45, hp: 50, plane: 1 }
  ];
  const picked = selectWeakspotGlintTarget(cluster, { playerX: 0, playerY: 0, playerPlane: 1, camX: 0, camY: 0, viewW: 1280, viewH: 720 });
  assert.ok(picked && picked.id !== 'loner', `prefers clustered target for chain wave (got ${picked && picked.id})`);
});

test('evaluateWeakspotGlintShot blocks off-axis auto-aim while allowing pipper snaps and tight keyboard nose-lineups', () => {
  const st = createWeakspotGlintState();
  const enemy = { x: 280, y: 0, hp: 100, plane: 1, radius: 18 };
  st.active = {
    target: enemy,
    plane: 1,
    elapsed: WEAKSPOT_GLINT_CFG.windupSec + 0.1,
    windupSec: WEAKSPOT_GLINT_CFG.windupSec,
    peakSec: WEAKSPOT_GLINT_CFG.peakSec,
    graceAfterSec: WEAKSPOT_GLINT_CFG.graceAfterSec,
    totalSec: WEAKSPOT_GLINT_CFG.windupSec + WEAKSPOT_GLINT_CFG.peakSec + WEAKSPOT_GLINT_CFG.graceAfterSec,
    pan: 0.4,
    x: 280,
    y: 0
  };

  assert.equal(isWeakspotGlintHittable(st), true);

  // Pipper on target succeeds; pipper far away fails
  assert.equal(evaluateWeakspotGlintShot(st, { target: enemy, isManualFire: true, aimStyle: 'pipper', aimWorldX: 295, aimWorldY: 12 }), true);
  assert.equal(evaluateWeakspotGlintShot(st, { target: enemy, isManualFire: true, aimStyle: 'pipper', aimWorldX: 460, aimWorldY: 150 }), false);

  // Manual directional/gunpad lock succeeds
  assert.equal(evaluateWeakspotGlintShot(st, { target: enemy, isManualFire: true, aimStyle: 'directional' }), true);

  // Auto-aim firing off-axis (player nose pointing North while target is East) MUST NOT proc glint!
  assert.equal(evaluateWeakspotGlintShot(st, { target: enemy, isManualFire: false, playerX: 0, playerY: 0, playerHeading: -Math.PI / 2 }), false);

  // Keyboard pilot lining nose tightly onto the East glint DOES proc glint!
  assert.equal(evaluateWeakspotGlintShot(st, { target: enemy, isManualFire: false, playerX: 0, playerY: 0, playerHeading: 0.05 }), true);

  // Early wind-up before pre-hit grace is not hittable yet
  st.active.elapsed = 0.02;
  assert.equal(isWeakspotGlintHittable(st), false);
});

test('triggerWeakspotGlintPop arms 45ms hitstop and cascades staggered domino hops with stereo panning', () => {
  const st = createWeakspotGlintState();
  const origin = { id: 'a', x: 200, y: 0, hp: 100, plane: 1 };
  const hop1 = { id: 'b', x: 340, y: 20, hp: 100, plane: 1 };
  const hop2 = { id: 'c', x: 460, y: -30, hp: 100, plane: 1 };
  const otherPlane = { id: 'd', x: 230, y: 10, hp: 100, plane: 0 };
  const enemies = [origin, hop1, hop2, otherPlane];

  st.active = {
    target: origin,
    plane: 1,
    elapsed: 0.25,
    windupSec: 0.13,
    peakSec: 0.75,
    graceAfterSec: 0.18,
    totalSec: 1.06,
    pan: 0.3,
    x: origin.x,
    y: origin.y
  };

  const pop = triggerWeakspotGlintPop(st, enemies, { baseCritDmg: 240, camX: 0, viewW: 1280 });
  assert.ok(pop);
  assert.equal(pop.scheduledHops, 2, 'schedules same-plane domino hops only (skips plane 0 enemy)');
  assert.equal(st.hitstopTimer, WEAKSPOT_GLINT_CFG.hitstopSec);

  // First step stays in 45ms hitstop freeze
  const hs = stepWeakspotGlintState(st, 0.02, { enemies, playerPlane: 1, allowSpawn: false });
  assert.equal(hs.inHitstop, true);
  assert.equal(hs.firedHops.length, 0);

  // Advance past hitstop + staggered hop delays and verify hops fire in domino order
  const firedIds = [];
  for (let i = 0; i < 20; i++) {
    const res = stepWeakspotGlintState(st, 0.025, { enemies, playerPlane: 1, camX: 0, viewW: 1280, allowSpawn: false });
    for (const h of res.firedHops) firedIds.push(h.target.id);
  }
  assert.deepEqual(firedIds, ['b', 'c'], 'domino hops fire sequentially across formation');

  // Stereo pan maps left/right cleanly
  assert.ok(computeScreenStereoPan(-450, 0, 1280) < -0.5);
  assert.ok(computeScreenStereoPan(450, 0, 1280) > 0.5);
});

test('swapping altitude right as a glint wind-up starts quietly aborts without burning the long cooldown', () => {
  const st = createWeakspotGlintState();
  st.cooldown = 12.0;
  const target = { x: 240, y: 0, hp: 100, plane: 1 };
  st.active = {
    target,
    plane: 1,
    elapsed: 0.08, // inside 130ms wind-up
    windupSec: 0.13,
    peakSec: 0.75,
    graceAfterSec: 0.18,
    totalSec: 1.06,
    pan: 0.3,
    x: 240,
    y: 0
  };

  // Player hits E to dive to Hard Deck (plane 0) right during the wind-up
  stepWeakspotGlintState(st, 1 / 60, { enemies: [target], playerPlane: 0, allowSpawn: false });
  assert.equal(st.active, null, 'glint quietly aborts when player leaves its plane');
  assert.ok(st.cooldown <= 1.0, `cooldown is refunded instead of burning 10-15s (got ${st.cooldown})`);
});

test('evaluateWeakspotGlintTouchTap pops on mobile taps within generous hit radius and blocks occluded Angels 20 glints', () => {
  const st = createWeakspotGlintState();
  const target = { x: 320, y: -140, hp: 120, plane: 1, r: 18 };
  st.active = {
    target,
    plane: 1,
    elapsed: 0.30, // inside peak window
    windupSec: 0.13,
    peakSec: 0.75,
    graceAfterSec: 0.18,
    totalSec: 1.06,
    pan: 0.4,
    x: target.x,
    y: target.y
  };

  assert.equal(evaluateWeakspotGlintTouchTap(st, { tapWorldX: 355, tapWorldY: -120, camZoom: 1, angelsVis: 1 }), true, 'direct mobile tap within touch radius pops glint');
  assert.equal(evaluateWeakspotGlintTouchTap(st, { tapWorldX: 520, tapWorldY: -140, camZoom: 1, angelsVis: 1 }), false, 'far away tap does not trigger glint');
  assert.equal(evaluateWeakspotGlintTouchTap(st, { tapWorldX: 320, tapWorldY: -140, camZoom: 1, angelsVis: 0 }), false, 'occluded Angels 20 glint cannot be tapped from Hard Deck');
});
