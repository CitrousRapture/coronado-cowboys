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

test('boss Phase 1 glint anchors randomly on a living turret and popping it flags single-turret instakill', async () => {
  const { resolveWeakspotGlintAnchor, drawWeakspotGlintWorld } = await import('../src/engine/weakspotGlint.js');
  const t1 = { id: 'nose_gun', wx: 180, wy: -120, hp: 420, maxHp: 420, r: 22, destroyed: false };
  const t2 = { id: 'port_wing', wx: 120, wy: -80, hp: 420, maxHp: 420, r: 22, destroyed: false };
  const t3 = { id: 'stbd_wing', wx: 240, wy: -80, hp: 420, maxHp: 420, r: 22, destroyed: false };
  const bearBoss = {
    id: 'bear',
    type: 'boss',
    x: 180,
    y: -80,
    r: 84,
    hp: 1260,
    plane: 1,
    angle: -Math.PI * 0.5,
    isMultiPartBear: true,
    bearSys: { enraged: false, turrets: [t1, t2, t3] }
  };

  const pickedIds = new Set();
  const seq = [0.05, 0.55, 0.92];
  for (let i = 0; i < seq.length; i++) {
    const a = resolveWeakspotGlintAnchor(bearBoss, { rng: () => seq[i], playerPlane: 1 });
    assert.equal(a.anchorKind, 'turret');
    assert.ok(a.subsystem && a.subsystemId);
    assert.equal(a.x, a.subsystem.wx);
    assert.equal(a.y, a.subsystem.wy);
    pickedIds.add(a.subsystemId);
  }
  assert.equal(pickedIds.size, 3, 'Phase 1 glint distributes across living turrets');

  // Spawn via stepWeakspotGlintState and verify hitting THAT turret pops with instakillTurret=true
  const st = createWeakspotGlintState();
  st.cooldown = 0;
  stepWeakspotGlintState(st, 0.016, {
    enemies: [bearBoss],
    playerX: 180,
    playerY: 160,
    playerPlane: 1,
    camX: 180,
    camY: 0,
    viewW: 1280,
    viewH: 720,
    rng: () => 0.4 // picks t2 (port_wing at 120, -80)
  });
  assert.ok(st.active && st.active.anchorKind === 'turret');
  assert.equal(st.active.subsystem, t2);
  st.active.elapsed = WEAKSPOT_GLINT_CFG.windupSec + 0.1;

  // Aiming at wrong far side of boss does NOT pop turret glint; aiming on t2 DOES pop it!
  assert.equal(evaluateWeakspotGlintShot(st, { target: bearBoss, isManualFire: true, aimStyle: 'pipper', aimWorldX: 280, aimWorldY: -80 }), false);
  assert.equal(evaluateWeakspotGlintShot(st, { target: bearBoss, isManualFire: true, aimStyle: 'pipper', aimWorldX: t2.wx + 8, aimWorldY: t2.wy - 6 }), true);

  const pop = triggerWeakspotGlintPop(st, [bearBoss], { baseCritDmg: 240, camX: 180, viewW: 1280 });
  assert.equal(pop.instakillTurret, true);
  assert.equal(pop.subsystem, t2);
  assert.ok(pop.turretKillDmg >= t2.hp, 'turretKillDmg guarantees instakill of that single turret');
  assert.equal(pop.originX, t2.wx);
  assert.equal(pop.originY, t2.wy);

  // Verify optical spark renderer draws zero icon badge text or rotating square reticle
  let strokeRects = 0;
  let fillTexts = 0;
  const mockGrad = { addColorStop() {} };
  const mockCtx = {
    save() {}, restore() {}, translate() {}, rotate() {}, beginPath() {}, closePath() {},
    moveTo() {}, lineTo() {}, arc() {}, fill() {}, stroke() {},
    strokeRect() { strokeRects++; },
    fillText() { fillTexts++; },
    strokeText() { fillTexts++; },
    createRadialGradient() { return mockGrad; },
    createLinearGradient() { return mockGrad; }
  };
  st.active = {
    target: bearBoss, plane: 1, anchorKind: 'turret', subsystem: t1, subsystemId: t1.id,
    localFwd: 0, localRight: 0, elapsed: 0.25, windupSec: 0.13, peakSec: 0.78, graceAfterSec: 0.18,
    totalSec: 1.09, pan: 0, x: t1.wx, y: t1.wy, sparkSeed: 12
  };
  drawWeakspotGlintWorld(mockCtx, st, 1.5, 1.0);
  assert.equal(strokeRects, 0, 'optical glint spark must not draw a rotating square icon reticle');
  assert.equal(fillTexts, 0, 'optical glint spark must not draw a CRIT text icon badge');
});

test('boss Phase 2 glint randomizes across the boss sprite silhouette and formation glints randomize plane canopies', async () => {
  const { resolveWeakspotGlintAnchor } = await import('../src/engine/weakspotGlint.js');
  const enragedBoss = {
    id: 'bear_p2',
    type: 'boss',
    x: 200,
    y: -100,
    r: 86,
    hp: 3400,
    plane: 1,
    angle: -Math.PI * 0.5,
    isMultiPartBear: true,
    bearSys: { enraged: true, turrets: [] }
  };

  const offsets = [];
  const seeds = [0.1, 0.3, 0.45, 0.7, 0.85, 0.2];
  let idx = 0;
  const rng = () => seeds[idx++ % seeds.length];
  for (let i = 0; i < 3; i++) {
    const a = resolveWeakspotGlintAnchor(enragedBoss, { rng, playerPlane: 1 });
    assert.equal(a.anchorKind, 'boss_hull');
    const distFromCenter = Math.hypot(a.x - enragedBoss.x, a.y - enragedBoss.y);
    assert.ok(distFromCenter > 10 && distFromCenter <= enragedBoss.r * 0.82, `Phase 2 glint must land off-center inside boss sprite (got ${distFromCenter})`);
    offsets.push(`${Math.round(a.x)},${Math.round(a.y)}`);
  }
  assert.ok(new Set(offsets).size >= 2, 'Phase 2 boss glint varies across different spots on the sprite');

  // Formation: 4 planes sharing formation id -> randomizes which plane is chosen and anchors on its canopy
  const form = [
    { id: 'f0', x: 260, y: -120, r: 18, hp: 60, plane: 1, angle: Math.PI * 0.5, formation: { id: 7 } },
    { id: 'f1', x: 310, y: -155, r: 18, hp: 60, plane: 1, angle: Math.PI * 0.5, formation: { id: 7 } },
    { id: 'f2', x: 210, y: -155, r: 18, hp: 60, plane: 1, angle: Math.PI * 0.5, formation: { id: 7 } },
    { id: 'f3', x: 360, y: -190, r: 18, hp: 60, plane: 1, angle: Math.PI * 0.5, formation: { id: 7 } }
  ];
  const chosenPlanes = new Set();
  for (const rVal of [0.05, 0.35, 0.65, 0.92]) {
    const picked = selectWeakspotGlintTarget(form, {
      playerX: 260, playerY: 140, playerPlane: 1, camX: 260, camY: 0, viewW: 1280, viewH: 720, rng: () => rVal
    });
    assert.ok(picked, 'formation yields a valid plane target');
    chosenPlanes.add(picked.id);
    const anc = resolveWeakspotGlintAnchor(picked, { playerPlane: 1 });
    assert.equal(anc.anchorKind, 'canopy');
    // Canopy offset sits forward along plane heading (angle = +PI/2 -> +y), strictly on the plane sprite!
    assert.ok(anc.y > picked.y && anc.y - picked.y < picked.r * 0.5, 'formation glint sits directly on chosen plane canopy');
    assert.ok(Math.abs(anc.x - picked.x) < 1e-6);
  }
  assert.ok(chosenPlanes.size >= 3, `formation glint randomizes across planes in the formation (got ${chosenPlanes.size})`);
});

test('screen-space optical glint cue flashes briefly (~140ms) centered on the glint without opaque full-screen wash', async () => {
  const {
    computeWeakspotGlintScreenCueEnvelope,
    drawWeakspotGlintScreenCue
  } = await import('../src/engine/weakspotGlint.js');

  const baseAct = {
    target: { id: 'boss_1', type: 'boss', x: 120, y: -80, r: 80, hp: 2000, plane: 1, angle: 0 },
    plane: 1,
    anchorKind: 'boss_hull',
    subsystem: null,
    localFwd: 10,
    localRight: 0,
    windupSec: 0.13,
    peakSec: 0.78,
    graceAfterSec: 0.18,
    totalSec: 1.09,
    x: 130,
    y: -80
  };

  // Inactive during windup and after cueSec elapses
  assert.equal(computeWeakspotGlintScreenCueEnvelope({ ...baseAct, elapsed: 0.05 }).active, false);
  assert.equal(computeWeakspotGlintScreenCueEnvelope({ ...baseAct, elapsed: 0.30 }).active, false);

  // Peaks crisp right after windupSec (~20ms in)
  const peak = computeWeakspotGlintScreenCueEnvelope({ ...baseAct, elapsed: 0.15 });
  assert.equal(peak.active, true);
  assert.ok(peak.env > 0.9, `expected peak env > 0.9, got ${peak.env}`);

  // Draws additive radial sheen + anamorphic streak centered at projected screen coords (sx, sy)
  const radialCenters = [];
  const alphas = [];
  let fillCalls = 0;
  let usedComposite = null;
  const recordStop = (_stop, color) => {
    const m = /rgba\([^,]+,[^,]+,[^,]+,\s*([0-9.]+)\)/.exec(color);
    if (m) alphas.push(Number(m[1]));
  };
  const mockCtx = {
    globalCompositeOperation: 'source-over',
    save() {},
    restore() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    fill() {
      fillCalls++;
      usedComposite = this.globalCompositeOperation;
    },
    createRadialGradient(x0, y0) {
      radialCenters.push([x0, y0]);
      return { addColorStop: recordStop };
    },
    createLinearGradient() {
      return { addColorStop: recordStop };
    }
  };

  const st = createWeakspotGlintState();
  st.active = { ...baseAct, elapsed: 0.15 };
  drawWeakspotGlintScreenCue(mockCtx, st, { W: 1280, H: 720, camX: 0, camY: 0, angelsVis: 1.0 });

  assert.equal(usedComposite, 'lighter', 'screen glint cue uses additive light blending');
  assert.equal(fillCalls, 4, 'draws radial sheen + outer streak + inner core filament + vertical pinpoint');
  assert.equal(radialCenters.length, 1);
  // Target at (120, -80) with angle=0, localFwd=10 -> world (130, -80) -> screen (770, 280)
  assert.ok(Math.abs(radialCenters[0][0] - 770) < 0.5, `radial sheen centered on sx=770 (got ${radialCenters[0][0]})`);
  assert.ok(Math.abs(radialCenters[0][1] - 280) < 0.5, `radial sheen centered on sy=280 (got ${radialCenters[0][1]})`);
  const maxAlpha = Math.max(...alphas);
  assert.ok(maxAlpha > 0.12 && maxAlpha <= 0.25, `keeps translucent optical cue strictly subtle (maxAlpha=${maxAlpha})`);

  // Draws nothing when altitude layer is occluded
  fillCalls = 0;
  drawWeakspotGlintScreenCue(mockCtx, st, { W: 1280, H: 720, camX: 0, camY: 0, angelsVis: 0.0 });
  assert.equal(fillCalls, 0);
});

