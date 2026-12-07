import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeMachConeIntensity,
  computeDownwashIntensity,
  drawOceanSwellsAndCaustics,
  drawPacificCloudShadows,
  drawHardDeckDownwash,
  drawMachVaporCone
} from '../src/vfx/oceanAtmosphereVfx.js';
import { drawCorridorWorld } from '../src/vfx/corridorMapRenderer.js';
import { generateLinearCorridor } from '../src/engine/corridorMapGen.js';

function createMockCtx() {
  const calls = [];
  const counts = {};
  const record = (name, args = []) => {
    calls.push({ name, args });
    counts[name] = (counts[name] || 0) + 1;
  };
  const makeGradient = () => ({
    stops: [],
    addColorStop(offset, color) {
      this.stops.push([offset, color]);
    }
  });

  const ctx = {
    calls,
    counts,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    lineDashOffset: 0,
    font: '',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    filter: 'none',
    save() { record('save'); },
    restore() { record('restore'); },
    translate(x, y) { record('translate', [x, y]); },
    rotate(a) { record('rotate', [a]); },
    scale(x, y) { record('scale', [x, y]); },
    beginPath() { record('beginPath'); },
    closePath() { record('closePath'); },
    moveTo(x, y) { record('moveTo', [x, y]); },
    lineTo(x, y) { record('lineTo', [x, y]); },
    quadraticCurveTo(cpx, cpy, x, y) { record('quadraticCurveTo', [cpx, cpy, x, y]); },
    bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y) { record('bezierCurveTo', [cp1x, cp1y, cp2x, cp2y, x, y]); },
    arc(x, y, r, s, e) { record('arc', [x, y, r, s, e]); },
    ellipse(x, y, rx, ry, rot, s, e) { record('ellipse', [x, y, rx, ry, rot, s, e]); },
    roundRect(x, y, w, h, r) { record('roundRect', [x, y, w, h, r]); },
    fill() { record('fill'); },
    stroke() { record('stroke'); },
    fillRect(x, y, w, h) { record('fillRect', [x, y, w, h]); },
    strokeRect(x, y, w, h) { record('strokeRect', [x, y, w, h]); },
    setLineDash(d) { record('setLineDash', [d]); },
    measureText(txt) { return { width: String(txt || '').length * 7 }; },
    fillText(txt, x, y) { record('fillText', [txt, x, y]); },
    drawImage() { record('drawImage'); },
    createRadialGradient(x0, y0, r0, x1, y1, r1) {
      record('createRadialGradient', [x0, y0, r0, x1, y1, r1]);
      return makeGradient();
    },
    createLinearGradient(x0, y0, x1, y1) {
      record('createLinearGradient', [x0, y0, x1, y1]);
      return makeGradient();
    }
  };
  return ctx;
}

test('computeMachConeIntensity is zero at cruise and spikes boldly on Afterburner, Hormuz Mach speeds, and Super State', () => {
  const cruise = computeMachConeIntensity({ abActive: false, superActive: false, speedMult: 1.0, abTimer: 0 });
  assert.deepEqual(cruise, { alpha: 0, scale: 0, ringAlpha: 0 });

  const abSteady = computeMachConeIntensity({ abActive: true, superActive: false, speedMult: 1.0, abTimer: 0 });
  assert.ok(abSteady.alpha >= 0.6 && abSteady.alpha <= 1, `expected bold AB alpha, got ${abSteady.alpha}`);
  assert.ok(abSteady.scale >= 0.65 && abSteady.scale <= 1, `expected valid AB scale, got ${abSteady.scale}`);
  assert.ok(abSteady.ringAlpha >= 0.55 && abSteady.ringAlpha <= 1, `expected bold AB ringAlpha, got ${abSteady.ringAlpha}`);

  const abBurst = computeMachConeIntensity({ abActive: true, superActive: false, speedMult: 1.0, abTimer: 0.35 });
  assert.ok(abBurst.alpha > abSteady.alpha, 'afterburner ignition timer spikes cone alpha');
  assert.ok(abBurst.ringAlpha > abSteady.ringAlpha, 'afterburner ignition timer spikes shock ring alpha');

  const zone2 = computeMachConeIntensity({ abActive: false, superActive: false, speedMult: 1.16, abTimer: 0 });
  const zone3 = computeMachConeIntensity({ abActive: false, superActive: false, speedMult: 1.34, abTimer: 0 });
  assert.ok(zone2.alpha > 0.15, `expected transonic cone onset in Hormuz Zone 2, got ${zone2.alpha}`);
  assert.ok(zone3.alpha > zone2.alpha && zone3.alpha >= 0.6, `expected bold Mach cone in Zone 3, got ${zone3.alpha}`);

  const superState = computeMachConeIntensity({ abActive: false, superActive: true, speedMult: 1.0, abTimer: 0 });
  assert.ok(superState.alpha >= 0.9 && superState.alpha <= 1, `expected max bold Super State alpha, got ${superState.alpha}`);
  assert.equal(superState.scale, 1);
  assert.ok(superState.ringAlpha >= 0.9 && superState.ringAlpha <= 1);
});

test('computeDownwashIntensity activates only on Hard Deck over water and scales with speed', () => {
  const hardWater = computeDownwashIntensity({ plane: 0, onWater: true, speedMult: 1.0 });
  assert.equal(hardWater.active, true);
  assert.ok(hardWater.alpha > 0.4 && hardWater.alpha <= 1);
  assert.ok(hardWater.ringRadius >= 30);

  const fastHardWater = computeDownwashIntensity({ plane: 0, onWater: true, speedMult: 1.34 });
  assert.equal(fastHardWater.active, true);
  assert.ok(fastHardWater.alpha > hardWater.alpha, 'faster speed boosts downwash intensity');
  assert.ok(fastHardWater.ringRadius > hardWater.ringRadius, 'faster speed expands downwash ring');

  const angelsWater = computeDownwashIntensity({ plane: 1, onWater: true, speedMult: 1.2 });
  assert.deepEqual(angelsWater, { active: false, alpha: 0, ringRadius: 0 });

  const hardLand = computeDownwashIntensity({ plane: 0, onWater: false, speedMult: 1.2 });
  assert.deepEqual(hardLand, { active: false, alpha: 0, ringRadius: 0 });
});

test('drawOceanSwellsAndCaustics draws batched curved wave arcs and caustics with zero fillRect bars', () => {
  for (const cfg of [
    { theme: 'ocean', isNight: false },
    { theme: 'ocean', isNight: true },
    { theme: 'hormuz', isNight: false },
    { theme: 'hormuz', isNight: true }
  ]) {
    const ctx = createMockCtx();
    drawOceanSwellsAndCaustics(ctx, {
      startX: -1280,
      endX: 1280,
      startY: -768,
      endY: 768,
      tile: 128,
      time: 3.4,
      isNight: cfg.isNight,
      theme: cfg.theme,
      glintColor: 'rgba(255,251,235,0.45)'
    });

    assert.equal(ctx.counts.fillRect || 0, 0, `${cfg.theme}/${cfg.isNight} must never emit flat horizontal fillRect bars`);
    assert.ok((ctx.counts.quadraticCurveTo || 0) > 20, `${cfg.theme}/${cfg.isNight} should emit curved wave swell arcs`);
    assert.ok((ctx.counts.stroke || 0) >= 1 && (ctx.counts.stroke || 0) <= 3, `wave swells must be batched into <= 3 stroke calls (got ${ctx.counts.stroke})`);
    assert.ok((ctx.counts.fill || 0) >= 1, 'should render sunlit diamond/oval caustic glints');
  }
});

test('drawPacificCloudShadows renders drifting cloud shadows on ocean theme without diagonal top-down streaks', () => {
  const ctxDay = createMockCtx();
  drawPacificCloudShadows(ctxDay, {
    camX: 400,
    camY: -900,
    viewW: 1440,
    viewH: 900,
    time: 6.2,
    isNight: false,
    playerPlane: 1,
    theme: 'ocean'
  });
  assert.equal(ctxDay.counts.fillRect || 0, 0, 'cloud shadows must not use fillRect');
  assert.ok((ctxDay.counts.ellipse || 0) >= 2, 'cloud shadows use soft elliptical silhouettes');
  assert.equal(ctxDay.counts.createLinearGradient || 0, 0, 'Angels 20 must not emit diagonal top-down streak bands');

  const ctxNight = createMockCtx();
  drawPacificCloudShadows(ctxNight, {
    camX: 0,
    camY: 0,
    viewW: 1280,
    viewH: 720,
    time: 2.1,
    isNight: true,
    playerPlane: 1,
    theme: 'ocean'
  });
  assert.ok((ctxNight.counts.ellipse || 0) >= 2, 'Night Ops still renders soft drifting cloud shadows');
  assert.equal(ctxNight.counts.createLinearGradient || 0, 0, 'Night Ops must not emit diagonal top-down streak bands');

  const ctxHormuz = createMockCtx();
  drawPacificCloudShadows(ctxHormuz, {
    camX: 0,
    camY: 0,
    viewW: 1280,
    viewH: 720,
    time: 2.1,
    isNight: false,
    playerPlane: 1,
    theme: 'hormuz'
  });
  assert.equal(ctxHormuz.calls.length, 0, 'Pacific cloud shadows skip non-ocean themes');
});

test('drawHardDeckDownwash renders whitewater chevrons and spray only on Hard Deck over water', () => {
  const ctxActive = createMockCtx();
  drawHardDeckDownwash(ctxActive, {
    x: 120,
    y: -340,
    heading: -Math.PI * 0.5,
    time: 1.75,
    plane: 0,
    onWater: true,
    speedMult: 1.2,
    isNight: false
  });
  assert.equal(ctxActive.counts.fillRect || 0, 0);
  assert.ok((ctxActive.counts.quadraticCurveTo || 0) >= 6, 'draws curved whitewater wake chevrons & twin exhaust tracks');
  assert.ok((ctxActive.counts.ellipse || 0) >= 8, 'draws elliptical spray mist droplets');

  const ctxAngels = createMockCtx();
  drawHardDeckDownwash(ctxAngels, {
    x: 120,
    y: -340,
    heading: -Math.PI * 0.5,
    time: 1.75,
    plane: 1,
    onWater: true
  });
  assert.equal(ctxAngels.calls.length, 0, 'no downwash at Angels 20');

  const ctxLand = createMockCtx();
  drawHardDeckDownwash(ctxLand, {
    x: 120,
    y: -340,
    heading: -Math.PI * 0.5,
    time: 1.75,
    plane: 0,
    onWater: false
  });
  assert.equal(ctxLand.calls.length, 0, 'no downwash over land');
});

test('drawMachVaporCone skips at cruise and renders layered vapor collar plus wingtip vortex ribbons at transonic speeds', () => {
  const ctxCruise = createMockCtx();
  drawMachVaporCone(ctxCruise, {
    x: 0,
    y: 0,
    heading: -Math.PI * 0.5,
    time: 4.0,
    abActive: false,
    superActive: false,
    speedMult: 1.0,
    abBurstTimer: 0
  });
  assert.equal(ctxCruise.calls.length, 0, 'no vapor cone drawn at subsonic cruise');

  const ctxAB = createMockCtx();
  drawMachVaporCone(ctxAB, {
    x: 0,
    y: 0,
    heading: -Math.PI * 0.5,
    time: 4.0,
    abActive: true,
    superActive: false,
    speedMult: 1.0,
    abBurstTimer: 0.25
  });
  assert.equal(ctxAB.counts.fillRect || 0, 0);
  assert.ok((ctxAB.counts.fill || 0) >= 4, 'draws radial vapor shimmer plus 3 parabolic cloud collar shells');
  assert.ok((ctxAB.counts.stroke || 0) >= 6, 'draws shock-ring rim plus twin wingtip vortex condensation ribbons');

  const ctxSuper = createMockCtx();
  drawMachVaporCone(ctxSuper, {
    x: 50,
    y: -200,
    heading: -Math.PI * 0.35,
    time: 8.2,
    abActive: false,
    superActive: true,
    speedMult: 1.34,
    abBurstTimer: 0
  });
  assert.ok((ctxSuper.counts.fill || 0) >= 4 && (ctxSuper.counts.stroke || 0) >= 6);
});

test('drawCorridorWorld renders eastern cliff shadow, oil rig smoke plumes, canyon embers, and locking radar lens flare cleanly', () => {
  const corridor = generateLinearCorridor(19860516);
  // Pick a Zone 3 spine node and ensure an intact rig, a destroyed rig, and a locking radar are in view
  const z3Node = corridor.spine.find((n) => n.sectorIdx === 3) || corridor.spine[Math.floor(corridor.spine.length * 0.65)];
  const intactRig = { x: z3Node.cx - 40, y: z3Node.y + 40, flareSide: 1, sectorIdx: 3, alive: true, hp: 100, maxHp: 100 };
  const burningRig = { x: z3Node.cx + 55, y: z3Node.y - 60, flareSide: -1, sectorIdx: 3, alive: false, hp: 0, maxHp: 100 };
  const lockingRadar = { id: 'rad-test-lock', x: z3Node.rightX + 90, y: z3Node.y, alive: true, hp: 80, maxHp: 80 };

  const testCorridor = {
    ...corridor,
    oilRigs: [intactRig, burningRig],
    rimRadars: [lockingRadar]
  };

  const ctx = createMockCtx();
  drawCorridorWorld(ctx, testCorridor, z3Node.cx, z3Node.y, 1280, 720, null, 5.25, {
    isNight: false,
    playerPlane: 0,
    nearWall: false,
    trenchBonusActive: true,
    speedMult: 1.34,
    inBreakoutBasin: false,
    tactics: {
      samLockProgress: 0.78,
      lockedRadarId: lockingRadar.id,
      lockedRadarX: lockingRadar.x,
      lockedRadarY: lockingRadar.y
    },
    playerX: z3Node.cx,
    playerY: z3Node.y
  });

  assert.ok((ctx.counts.createLinearGradient || 0) >= 2, 'locking Rim Radar draws horizontal + vertical anamorphic crimson lens flare');
  assert.ok((ctx.counts.createRadialGradient || 0) >= 12, 'oil rig smoke plumes & flare glows render layered gradients');
  assert.ok((ctx.counts.arc || 0) >= 15, 'drifting fiery canyon embers & smoke puffs draw cleanly');
});
