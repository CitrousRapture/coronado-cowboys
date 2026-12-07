import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_HORMUZ_SEED,
  generateLinearCorridor,
  sampleCorridorAt,
  isCorridorWaterAt,
  resolveHardDeckCanyonWall,
  resetCorridorProps,
  getCorridorStreamingWindow,
  extendCorridorBreakoutBasin
} from '../src/engine/corridorMapGen.js';

import {
  createHormuzTacticsState,
  stepHormuzAltitudeTactics,
  resolveHormuzPropHit
} from '../src/engine/hormuzCombatSystem.js';

import {
  HORMUZ_BOSS_CONFIGS,
  initHormuzBossState,
  getAliveHormuzSubsystems,
  getExposedHormuzConduits,
  resolveHormuzBossHit,
  stepHormuzBossBehavior,
  createHormuzPlatformWreck,
  getHormuzBossHudState
} from '../src/engine/hormuzBossSystem.js';

import {
  drawCorridorWorld,
  drawCorridorOverheadSpans
} from '../src/vfx/corridorMapRenderer.js';

import {
  drawHormuzBossVisuals,
  drawHormuzPlatformWreckLandmark
} from '../src/vfx/hormuzBossRenderer.js';

import { STAGE_BOSSES_HORMUZ } from '../src/data/bosses.js';
import { SPRITE_URLS } from '../src/data/spriteAtlas.js';

function makeMockCanvasCtx() {
  const noop = () => {};
  const grad = { addColorStop: noop };
  let drawCalls = 0;
  return {
    get drawCalls() { return drawCalls; },
    save: noop,
    restore: noop,
    translate: noop,
    rotate: noop,
    scale: noop,
    clip: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    quadraticCurveTo: noop,
    arc: noop,
    ellipse: noop,
    rect: noop,
    roundRect: noop,
    fill: () => { drawCalls++; },
    stroke: () => { drawCalls++; },
    fillRect: () => { drawCalls++; },
    strokeRect: () => { drawCalls++; },
    fillText: () => { drawCalls++; },
    drawImage: () => { drawCalls++; },
    setLineDash: noop,
    measureText: (txt) => ({ width: String(txt || '').length * 7 }),
    createRadialGradient: () => grad,
    createLinearGradient: () => grad,
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    filter: 'none',
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    lineDashOffset: 0,
    font: '10px sans-serif',
    textAlign: 'left',
    textBaseline: 'alphabetic'
  };
}

function makeMegaPlatform(cor) {
  const cfg = STAGE_BOSSES_HORMUZ[4];
  const boss = {
    id: 404,
    type: 'boss',
    bossKey: 'hormuz_leviathan',
    bossStageLvl: 4,
    bossCfg: cfg,
    x: cor.breakoutCenterX,
    y: cor.breakoutCenterY,
    plane: 0,
    hp: cfg.hp,
    maxHp: cfg.hp,
    r: cfg.r,
    hitFlash: 0,
    angle: -Math.PI * 0.5
  };
  initHormuzBossState(boss, 'hormuz_leviathan', cor);
  return boss;
}

test('Corridor set-pieces (pipeline spans, island splits, Zagros overhangs, searchlight gantries, flare towers) are deterministic and collision-safe', () => {
  const c1 = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const c2 = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const c3 = generateLinearCorridor(19860999);

  // 100% deterministic across same seed, fresh variation across different seeds
  assert.deepEqual(c1.pipelineSpans, c2.pipelineSpans);
  assert.deepEqual(c1.islandSplits, c2.islandSplits);
  assert.deepEqual(c1.islandFortifications, c2.islandFortifications);
  assert.deepEqual(c1.cliffOverhangs, c2.cliffOverhangs);
  assert.deepEqual(c1.searchlightGantries, c2.searchlightGantries);
  assert.deepEqual(c1.flareTowers, c2.flareTowers);
  assert.notEqual(c1.pipelineSpans[0].cx, c3.pipelineSpans[0].cx, 'different seed shifts pipeline span geometry');

  // A. Overhead Oil-Pipeline Spans cross cliff-to-cliff across Zones 1-3 without obstructing Hard Deck water
  assert.ok(c1.pipelineSpans.length >= 6, 'generates multiple overhead pipeline spans across Zones 1-3');
  const pipeZones = new Set(c1.pipelineSpans.map((p) => p.sectorIdx));
  assert.ok(pipeZones.has(1) && pipeZones.has(2) && pipeZones.has(3), 'pipeline spans appear across Zones 1, 2, and 3');
  for (const span of c1.pipelineSpans) {
    assert.equal(span.obstructsWater, false);
    assert.ok(span.anchorLeftX < span.leftX && span.anchorRightX > span.rightX, `${span.id} anchors cleanly into both canyon rims`);
    const sp = sampleCorridorAt(c1, span.cx, span.y);
    // Guarantee navigable open water passes safely beneath every pipeline span
    const testX = sp.islands.length === 0 ? span.cx : (sp.leftX + 80);
    assert.equal(isCorridorWaterAt(c1, testX, span.y), true, `${span.id} leaves navigable Hard Deck water underneath`);
    const jet = { x: testX, y: span.y, heading: -Math.PI * 0.5, plane: 0, r: 20, hp: 100, maxHp: 100, canyonScrapeCd: 0 };
    const hit = resolveHardDeckCanyonWall(c1, jet, 0.016);
    assert.equal(hit.wallHit, false, `${span.id} never causes false Hard Deck wall collision`);
  }

  // B. Dual-Channel River Island Splits have mesa-top AA fortifications seated solidly on island rock
  assert.ok(c1.islandSplits.length >= 4, 'populates dual-channel and 3-lane river island split metadata');
  assert.ok(c1.islandFortifications.length >= 8, 'places fortified AA/radar vantages atop split river islands');
  for (const fort of c1.islandFortifications) {
    assert.equal(isCorridorWaterAt(c1, fort.x, fort.y), false, `${fort.id} sits solidly on island rock mesa`);
    const sp = sampleCorridorAt(c1, fort.x, fort.y);
    assert.equal(sp.inIsland, true, `${fort.id} maps cleanly inside a braided river island`);
  }

  // Island fortifications are destructible at Angels 20 and cleanly restored by resetCorridorProps
  const fort0 = c1.islandFortifications[0];
  const tactics = createHormuzTacticsState();
  const fortHit = resolveHormuzPropHit(c1, { hitX: fort0.x, hitY: fort0.y, hitRadius: 18, dmg: 200, plane: 1 });
  assert.equal(fortHit.hit, true);
  assert.equal(fortHit.destroyed, true);
  assert.equal(fortHit.kind, 'islandTurret');
  assert.equal(fort0.alive, false);
  stepHormuzAltitudeTactics(tactics, { corridor: c1, player: { x: fort0.x, y: fort0.y + 100, plane: 1 }, dt: 0.05 });
  resetCorridorProps(c1);
  assert.equal(fort0.alive, true);
  assert.equal(fort0.hp, fort0.maxHp);

  // C. Terraced Zagros Cliff Overhangs & Sweeping Searchlight/Radar Gantries
  assert.ok(c1.cliffOverhangs.length >= 10, 'generates terraced Zagros cliff overhangs across zones');
  assert.ok(c1.searchlightGantries.length >= 12, 'generates searchlight/radar gantries with strong Zone 3/4 presence');
  const z34Gantries = c1.searchlightGantries.filter((g) => g.sectorIdx >= 3);
  assert.ok(z34Gantries.length >= 8, 'concentrates sweeping searchlight gantries in Zone 3 Zagros Gorge & Zone 4 Basin');
  assert.ok(c1.searchlightGantries.some((g) => g.beamColor === 'amber') && c1.searchlightGantries.some((g) => g.beamColor === 'cyan'));

  // D. Breakout Basin Offshore Flare Towers sit in open water while preserving a wide maneuvering arena around Island Zero
  assert.ok(c1.flareTowers.length >= 10, 'generates approach gauntlet and Breakout Basin perimeter flare towers');
  for (const tower of c1.flareTowers) {
    assert.equal(isCorridorWaterAt(c1, tower.x, tower.y), true, `${tower.id} sits cleanly in open navigable water`);
    const distFromBossCenter = Math.hypot(tower.x - c1.breakoutCenterX, tower.y - c1.breakoutCenterY);
    assert.ok(distFromBossCenter >= 720, `${tower.id} keeps central Mega Platform maneuvering basin clear (dist=${distFromBossCenter.toFixed(0)})`);
  }
});

test('Corridor streaming window and Breakout Basin extension cleanly stream and extend Zone 4 without mutating earlier spine nodes', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  assert.equal(cor.sectors.length, 5, 'exposes Zones 0..4 sector metadata');
  assert.equal(cor.sectors[4].isBreakout, true);

  // Streaming window around Zone 4 Breakout Center surfaces basin props and Zone 4 sector
  const win = getCorridorStreamingWindow(cor, cor.breakoutCenterY, { lookAheadPx: 2600, lookBehindPx: 2600 });
  assert.ok(win.activeSectors.includes(4));
  assert.ok(win.flareTowers.length > 0, 'Breakout Basin streaming window includes offshore flare towers');
  assert.ok(win.searchlightGantries.length > 0, 'Breakout Basin streaming window includes perimeter searchlight gantries');

  // Extend Breakout Basin northward cleanly while preserving existing spine prefix
  const prevLen = cor.spine.length;
  const prevEndY = cor.endY;
  const snapNode120 = structuredClone(cor.spine[120]);
  extendCorridorBreakoutBasin(cor, 2400);

  assert.ok(cor.spine.length > prevLen, 'appends new Zone 4 Breakout Basin spine rows northward');
  assert.equal(cor.endY, prevEndY - 2400, 'extends corridor endY cleanly northward');
  assert.deepEqual(cor.spine[120], snapNode120, 'earlier canyon spine nodes remain completely untouched');
  const extSample = sampleCorridorAt(cor, cor.breakoutCenterX, prevEndY - 1200);
  assert.equal(extSample.sectorIdx, 4);
  assert.equal(extSample.inBreakoutBasin, true);
  assert.ok(extSample.halfWidth >= 1050, 'extended Breakout Basin preserves wide maneuvering water');
});

test('Mega Oil Platform Fortress Phase 1 -> Phase 2 -> Phase 3 lifecycle, dual-altitude sweep beams, core meltdown shockwaves, and wreck landmark', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const boss = makeMegaPlatform(cor);

  assert.equal(STAGE_BOSSES_HORMUZ[4].name, 'ISLAND ZERO • MEGA OIL PLATFORM FORTRESS');
  assert.equal(SPRITE_URLS.hormuzLeviathanWreck, 'assets/sprite_hormuz_leviathan_wreck.png');
  assert.equal(HORMUZ_BOSS_CONFIGS.hormuz_leviathan.wreckSpriteKey, 'hormuzLeviathanWreck');

  // ------------------------------------------------------------
  // PHASE 1: Outer Perimeter Defense (4 corner CIWS/SAM derrick turrets)
  // ------------------------------------------------------------
  assert.equal(boss.hzSys.phase, 1);
  assert.deepEqual(
    boss.hzSys.subsystems.map((s) => s.id),
    ['nw_ciws', 'ne_sam', 'sw_sam', 'se_ciws'],
    'mounts 4 named CIWS/SAM corner derrick turrets'
  );
  assert.equal(boss.hzSys.flareStacks.length, 2, 'mounts twin animated gas-flare stacks');
  assert.equal(getExposedHormuzConduits(boss).length, 0, 'inner conduits stay sealed during Phase 1');

  // Central superstructure heavily armored with deflect sparks while corner turrets stand
  const armorHit = resolveHormuzBossHit(boss, { hitX: boss.x, hitY: boss.y, dmg: 100, playerPlane: 1 });
  assert.equal(armorHit.armored, true);
  assert.equal(armorHit.deflectSparks, true);
  assert.equal(armorHit.appliedDmg, 25, 'Phase 1 central superstructure takes 0.25x chip damage');

  // Corner turret altitude synergy + helipad interceptor/drone launch check
  const nwCiws = boss.hzSys.subsystems.find((s) => s.id === 'nw_ciws');
  const p1Synergy = resolveHormuzBossHit(boss, { hitX: nwCiws.wx, hitY: nwCiws.wy, dmg: 100, playerPlane: 0 });
  assert.equal(p1Synergy.hitSubsystem?.id, 'nw_ciws');
  assert.equal(p1Synergy.appliedDmg, 125, 'Hard Deck CIWS engagement earns +25% altitude synergy');

  const escorts = [];
  const p1Bullets = [];
  for (let i = 0; i < 180; i++) {
    stepHormuzBossBehavior(boss, {
      dt: 0.05,
      player: { x: boss.x + 380, y: boss.y + 220, plane: 1, r: 20 },
      corridor: cor,
      enemies: [boss],
      enemyBullets: p1Bullets,
      onSpawnEscort: (esc) => escorts.push(esc)
    });
  }
  assert.ok(escorts.length >= 1, 'Phase 1 helipad/launch deck scrambles interceptor/drone escorts');
  assert.ok(p1Bullets.length > 0, 'Phase 1 corner turrets & silos fire volleys');
  assert.ok(getHormuzBossHudState(boss).label.includes('PHASE 1/3'));

  // ------------------------------------------------------------
  // PHASE 2: Deck Rupture & Crude Inferno (destroying all 4 corner turrets)
  // ------------------------------------------------------------
  const phaseEvents = [];
  const shockwaves = [];
  for (const sub of boss.hzSys.subsystems) {
    if (!sub.alive) continue;
    resolveHormuzBossHit(boss, {
      hitX: sub.wx,
      hitY: sub.wy,
      dmg: sub.hp + 50,
      playerPlane: 1,
      onPhaseChange: (_b, ph) => phaseEvents.push(ph),
      onShockwave: (sw) => shockwaves.push(sw)
    });
  }
  assert.equal(getAliveHormuzSubsystems(boss).length, 0);
  assert.equal(boss.hzSys.phase, 2, 'enters Phase 2 immediately once all 4 corner turrets fall');
  assert.equal(boss.hzSys.deckRuptured, true);
  assert.ok(phaseEvents.includes(2));
  assert.equal(getExposedHormuzConduits(boss).length, 2, 'exposes both inner Manifold / Power-Core Conduits in Phase 2');
  assert.ok(getHormuzBossHudState(boss).label.includes('PHASE 2/3'));

  // Cracked central deck hatch takes full 1.0x unarmored damage; exposed conduit takes 1.20x weakpoint damage
  const p2Center = resolveHormuzBossHit(boss, { hitX: boss.x, hitY: boss.y, dmg: 100, playerPlane: 1 });
  assert.equal(p2Center.armored, false);
  assert.equal(p2Center.appliedDmg, 100);

  const westConduit = boss.hzSys.conduits.find((c) => c.id === 'west_manifold');
  const p2ConduitHit = resolveHormuzBossHit(boss, { hitX: westConduit.wx, hitY: westConduit.wy, dmg: 100, playerPlane: 0 });
  assert.equal(p2ConduitHit.hitConduit?.id, 'west_manifold');
  assert.equal(p2ConduitHit.appliedDmg, 120, 'exposed inner manifold takes 1.20x weakpoint damage');

  // Step Phase 2 to verify telegraphed charge -> sweeping dual-altitude lasers, flame geysers, and burning oil rings
  let sawBeamCharging = false;
  let sawBeamSweeping = false;
  let sawOilRing = false;
  let sawActiveGeyser = false;
  for (let i = 0; i < 120; i++) {
    stepHormuzBossBehavior(boss, {
      dt: 0.05,
      player: { x: boss.x + 420, y: boss.y + 420, plane: 1, r: 20 },
      corridor: cor,
      enemies: [boss],
      enemyBullets: []
    });
    if (boss.hzSys.sweepBeams.state === 'charging') sawBeamCharging = true;
    if (boss.hzSys.sweepBeams.state === 'sweeping') sawBeamSweeping = true;
    if (boss.hzSys.oilRings.length > 0) sawOilRing = true;
    if (boss.hzSys.flameGeysers.some((g) => g.active)) sawActiveGeyser = true;
  }
  assert.equal(sawBeamCharging, true, 'Phase 2 telegraphs dual-altitude sweep beams before firing');
  assert.equal(sawBeamSweeping, true, 'Phase 2 transitions telegraphed sweep lasers into active rotation');
  assert.equal(sawOilRing, true, 'Phase 2 emits expanding drifting burning oil-slick rings');
  assert.equal(sawActiveGeyser, true, 'Phase 2 erupts superheated crude flame geysers on deck');

  // ------------------------------------------------------------
  // PHASE 3: Core Meltdown Overdrive (hull <= 32%)
  // ------------------------------------------------------------
  const dropToP3 = boss.hp - Math.floor(boss.maxHp * 0.28);
  const p3Trig = resolveHormuzBossHit(boss, {
    hitX: boss.x,
    hitY: boss.y,
    dmg: dropToP3,
    playerPlane: 1,
    onPhaseChange: (_b, ph) => phaseEvents.push(ph),
    onShockwave: (sw) => shockwaves.push(sw)
  });
  assert.equal(p3Trig.triggeredPhase3, true);
  assert.equal(boss.hzSys.phase, 3);
  assert.equal(boss.hzSys.coreExposed, true);
  assert.equal(boss.hzSys.flareBlowout, true);
  assert.equal(boss.dualPlaneTarget, true);
  assert.ok(getHormuzBossHudState(boss).label.includes('PHASE 3/3'));

  // Exposed Phase 3 core is vulnerable on BOTH Hard Deck (plane 0) AND Angels 20 (plane 1)!
  const coreHitDeck = resolveHormuzBossHit(boss, { hitX: boss.x, hitY: boss.y, dmg: 100, playerPlane: 0 });
  const coreHitHigh = resolveHormuzBossHit(boss, { hitX: boss.x, hitY: boss.y, dmg: 100, playerPlane: 1 });
  assert.equal(coreHitDeck.armored, false);
  assert.equal(coreHitHigh.armored, false);
  assert.equal(coreHitDeck.appliedDmg, 115, 'Phase 3 exposed core takes critical damage on Hard Deck');
  assert.equal(coreHitHigh.appliedDmg, 115, 'Phase 3 exposed core takes critical damage on Angels 20');

  // Periodic radial meltdown shockwave pulses trigger onShockwave callback & return out.shockwave + twin-spiral flak waves
  const p3Shockwaves = [];
  const p3Bullets = [];
  for (let i = 0; i < 140; i++) {
    const stepRes = stepHormuzBossBehavior(boss, {
      dt: 0.05,
      player: { x: boss.x + 650, y: boss.y, plane: 1, r: 20 },
      corridor: cor,
      enemies: [boss],
      enemyBullets: p3Bullets,
      onShockwave: (sw) => p3Shockwaves.push(sw)
    });
    if (stepRes.shockwave) {
      assert.equal(stepRes.shockwave.x, boss.x);
      assert.equal(stepRes.shockwave.y, boss.y);
      assert.ok(stepRes.shockwave.strength > 0.8);
      assert.ok(stepRes.shockwave.maxRadius > 0.5);
      assert.ok(stepRes.shockwave.speed > 0.8);
    }
  }
  assert.ok(p3Shockwaves.length >= 1, 'Phase 3 fires periodic radial meltdown shockwave pulses via onShockwave');
  assert.ok(p3Bullets.some((b) => b.ordnanceKind === 'flak'), 'Phase 3 fires desperate twin-spiral flak waves');
  assert.ok(p3Bullets.some((b) => b.ordnanceKind === 'silkworm'), 'Phase 3 interlaces silkworm salvos');

  // ------------------------------------------------------------
  // MULTI-BLAST COLLAPSE & WRECK LANDMARK
  // ------------------------------------------------------------
  const wreck = createHormuzPlatformWreck(boss);
  assert.equal(wreck.kind, 'hormuz_platform_wreck');
  assert.equal(wreck.bossKey, 'hormuz_leviathan');
  assert.equal(wreck.x, boss.x);
  assert.equal(wreck.y, boss.y);
  assert.equal(wreck.spriteKey, 'hormuzLeviathanWreck');
  assert.ok(wreck.slickOffsets.length >= 4, 'wreck includes drifting crude-fire slick positions');
  assert.ok(wreck.smokeVents.length >= 4, 'wreck includes smoldering smoke vent positions');
});

test('Phase 2 also triggers cleanly via 65% HP threshold even if corner turrets remain standing', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const boss = makeMegaPlatform(cor);
  // Drop boss hull directly to 64% HP while turrets still live
  boss.hp = Math.floor(boss.maxHp * 0.64);
  const phases = [];
  const stepOut = stepHormuzBossBehavior(boss, {
    dt: 0.05,
    player: { x: boss.x, y: boss.y + 420, plane: 1, r: 20 },
    corridor: cor,
    enemies: [boss],
    enemyBullets: [],
    onPhaseChange: (_b, ph) => phases.push(ph)
  });
  assert.equal(boss.hzSys.phase, 2);
  assert.equal(boss.hzSys.deckRuptured, true);
  assert.equal(stepOut.triggeredPhase, 2);
  assert.deepEqual(phases, [2]);
});

test('Corridor set-piece renderers, 3-phase Mega Platform renderer, and wreck landmark renderer execute cleanly across Day/Night and both planes', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const ctx = makeMockCanvasCtx();

  // Render Zones 2-3 gorge with pipeline spans, island splits, overhangs & searchlights (Hard Deck & Angels 20, Day & Night)
  drawCorridorWorld(ctx, cor, 0, -17600, 1280, 720, null, 12.4, {
    isNight: false,
    playerPlane: 0,
    nearWall: true,
    trenchBonusActive: true,
    speedMult: 1.16,
    deferOverhead: true
  });
  drawCorridorOverheadSpans(ctx, cor, 0, -17600, 1280, 720, 12.4, { isNight: false, playerPlane: 0 });
  drawCorridorWorld(ctx, cor, cor.breakoutCenterX, cor.breakoutCenterY, 1280, 720, null, 24.8, {
    isNight: true,
    playerPlane: 1,
    inBreakoutBasin: true,
    speedMult: 1.48
  });

  // Render Mega Oil Platform across Phase 1, Phase 2 (charging + sweeping beams), and Phase 3 (meltdown pulse)
  const boss = makeMegaPlatform(cor);
  const fakeSprites = {
    hormuzLeviathan: { complete: true, naturalWidth: 512, naturalHeight: 512 },
    hormuzLeviathanWreck: { complete: true, naturalWidth: 512, naturalHeight: 512 }
  };
  boss.hzSys.shieldHitFlash = 0.2;
  drawHormuzBossVisuals(ctx, boss, fakeSprites, 3.2, { playerPlane: 0, isNight: false });

  boss.hp = Math.floor(boss.maxHp * 0.55);
  stepHormuzBossBehavior(boss, { dt: 0.05, player: { x: boss.x + 300, y: boss.y, plane: 0, r: 20 }, corridor: cor, enemies: [boss], enemyBullets: [] });
  boss.hzSys.sweepBeams.state = 'charging';
  boss.hzSys.sweepBeams.chargeProgress = 0.7;
  drawHormuzBossVisuals(ctx, boss, fakeSprites, 5.4, { playerPlane: 1, isNight: true });
  boss.hzSys.sweepBeams.state = 'sweeping';
  drawHormuzBossVisuals(ctx, boss, fakeSprites, 6.2, { playerPlane: 0, isNight: true });

  boss.hp = Math.floor(boss.maxHp * 0.22);
  stepHormuzBossBehavior(boss, { dt: 0.05, player: { x: boss.x + 450, y: boss.y, plane: 1, r: 20 }, corridor: cor, enemies: [boss], enemyBullets: [] });
  drawHormuzBossVisuals(ctx, boss, fakeSprites, 9.1, { playerPlane: 1, isNight: true });

  // Render collapsed Mega Oil Platform wreck landmark (both with sprite and fallback!)
  const wreck = createHormuzPlatformWreck(boss);
  wreck.nearPlayer = true;
  drawHormuzPlatformWreckLandmark(ctx, wreck, fakeSprites, 15.0, true);
  drawHormuzPlatformWreckLandmark(ctx, wreck, {}, 15.5, false);

  assert.ok(ctx.drawCalls > 100, `all renderers drew cleanly (${ctx.drawCalls} draw calls)`);
});
