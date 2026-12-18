import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SQRT3,
  hexToUnitPos
} from '../src/pitboss/pitBossHex.js';
import {
  createPitBossMatch,
  createCampaignMatch
} from '../src/pitboss/pitBossEngine.js';
import {
  WAR_TABLE_ASSETS,
  WAR_TABLE_THEATERS,
  WAR_TABLE_CAMERA_PRESETS,
  resolveWarTableTheater,
  computeWarTableDimensions,
  hexUnitToTableXZ,
  hexToTableXZ,
  tableXZToHexUnit,
  pickHexFromTableXZ,
  altitudeBandToTableY,
  computeCinemaFocus,
  resolveDiecastAircraftArchetype
} from '../src/pitboss/pitBossWarTableMath.js';
import {
  PitBossWarTable3D,
  createPitBossWarTable3D
} from '../src/pitboss/pitBossWarTable3d.js';

test('WAR_TABLE_ASSETS defines all 11 carved table, bulkhead, compass, terrain, storm cloud, and VFX assets with valid relative paths', () => {
  const expected = {
    tableMahoganyTrim: 'assets/pitboss/table/table_mahogany_trim.webp',
    tableWarroomFloor: 'assets/pitboss/table/table_warroom_floor.webp',
    cloudStormA: 'assets/pitboss/table/cloud_storm_cell_a.png',
    cloudStormB: 'assets/pitboss/table/cloud_storm_cell_b.png',
    terrainRockCliff: 'assets/pitboss/table/terrain_rock_cliff.webp',
    terrainAtollSand: 'assets/pitboss/table/terrain_atoll_sand.webp',
    vfxExplosionFireball: 'assets/pitboss/table/vfx_explosion_fireball.png',
    vfxWaterPlume: 'assets/pitboss/table/vfx_water_plume.png',
    warroomBulkheadBoards: 'assets/pitboss/table/warroom_bulkhead_boards.webp',
    tableBrassCompassRose: 'assets/pitboss/table/table_brass_compass_rose.png',
    vfxSmokePlume: 'assets/pitboss/table/vfx_smoke_plume.png'
  };

  assert.equal(Object.keys(WAR_TABLE_ASSETS).length, 11);
  for (const [k, relPath] of Object.entries(expected)) {
    assert.equal(WAR_TABLE_ASSETS[k], relPath);
    assert.ok(!WAR_TABLE_ASSETS[k].startsWith('/'), `asset path ${k} must be relative`);
    assert.ok(WAR_TABLE_ASSETS[k].startsWith('assets/pitboss/table/'), `asset path ${k} must live in assets/pitboss/table/`);
  }
});

test('resolveDiecastAircraftArchetype maps USN, Soviet, and unknown aircraft IDs to distinct 3D sculpted diecast specs', () => {
  const f14 = resolveDiecastAircraftArchetype('f14');
  assert.deepEqual(f14, {
    archetype: 'f14_tomcat',
    wingStyle: 'swept_delta',
    twinTail: true,
    twinEngine: true,
    hasRotodome: false,
    propCount: 0,
    lengthScale: 1.08,
    spanScale: 1.06
  });

  const f18 = resolveDiecastAircraftArchetype('f18');
  const fa18 = resolveDiecastAircraftArchetype('fa18');
  assert.equal(f18.archetype, 'f18_hornet');
  assert.equal(f18.wingStyle, 'straked_trap');
  assert.deepEqual(fa18, f18);

  const sr71 = resolveDiecastAircraftArchetype('sr71');
  assert.equal(sr71.archetype, 'sr71_blackbird');
  assert.equal(sr71.wingStyle, 'chined_delta');
  assert.equal(sr71.lengthScale, 1.24);
  assert.equal(sr71.spanScale, 0.86);

  const e2c = resolveDiecastAircraftArchetype('e2c');
  assert.equal(e2c.archetype, 'e2c_hawkeye');
  assert.equal(e2c.wingStyle, 'straight_high');
  assert.equal(e2c.hasRotodome, true);
  assert.equal(e2c.propCount, 2);

  const a6 = resolveDiecastAircraftArchetype('a6');
  assert.equal(a6.archetype, 'a6_intruder');
  assert.deepEqual(resolveDiecastAircraftArchetype('ea6b'), a6);

  const stealth = resolveDiecastAircraftArchetype('f22');
  assert.equal(stealth.archetype, 'stealth_fighter');
  assert.deepEqual(resolveDiecastAircraftArchetype('f35'), stealth);
  assert.deepEqual(resolveDiecastAircraftArchetype('x29'), stealth);

  const su27 = resolveDiecastAircraftArchetype('su27');
  assert.equal(su27.archetype, 'flanker_fulcrum');
  assert.equal(su27.wingStyle, 'blended_swept');
  assert.deepEqual(resolveDiecastAircraftArchetype('mig29'), su27);
  assert.deepEqual(resolveDiecastAircraftArchetype('su34'), su27);

  const su24 = resolveDiecastAircraftArchetype('su24');
  assert.equal(su24.archetype, 'su24_fencer');
  assert.equal(su24.wingStyle, 'high_swept_strike');
  assert.equal(su24.twinTail, false);

  const tu95 = resolveDiecastAircraftArchetype('tu95');
  assert.equal(tu95.archetype, 'tu95_bear');
  assert.equal(tu95.wingStyle, 'heavy_swept_prop');
  assert.equal(tu95.propCount, 4);
  assert.equal(tu95.lengthScale, 1.38);
  assert.equal(tu95.spanScale, 1.48);

  const tu22m = resolveDiecastAircraftArchetype('tu22m');
  assert.equal(tu22m.archetype, 'tu22m_backfire');
  assert.equal(tu22m.wingStyle, 'heavy_swing_bomber');
  assert.deepEqual(resolveDiecastAircraftArchetype('tu160'), tu22m);

  // Unknown aircraft IDs fall back cleanly to f14_tomcat (USN) or flanker_fulcrum (Soviet/p2)
  assert.equal(resolveDiecastAircraftArchetype('unknown_proto').archetype, 'f14_tomcat');
  assert.equal(resolveDiecastAircraftArchetype('unknown_proto', 'p2').archetype, 'flanker_fulcrum');
  assert.equal(resolveDiecastAircraftArchetype('mig31').archetype, 'flanker_fulcrum');
});

test('computeWarTableDimensions frames 14x9, 28x19, and 48x32 hex grids cleanly inside centered mahogany basin', () => {
  const sizes = [
    [14, 9],
    [28, 19],
    [48, 32]
  ];

  for (const [cols, rows] of sizes) {
    const dims = computeWarTableDimensions(cols, rows);
    assert.equal(dims.cols, cols);
    assert.equal(dims.rows, rows);
    assert.ok(dims.tableWidth > 45 && dims.tableWidth < 80, `tableWidth for ${cols}x${rows} should frame cleanly: ${dims.tableWidth}`);
    assert.ok(dims.tableDepth > 25 && dims.tableDepth < 60, `tableDepth for ${cols}x${rows} should frame cleanly: ${dims.tableDepth}`);
    assert.ok(Math.abs(dims.hexRadius - dims.spacing / SQRT3) < 1e-9, 'hexRadius must match spacing / sqrt(3)');
    assert.ok(dims.railWidth > 0 && dims.railHeight > 0, 'carved mahogany rails must have positive dimensions');

    // First and last hex centers must be symmetric about the table origin (0, 0)
    const first = hexToTableXZ(0, 0, dims);
    const last = hexToTableXZ(cols - 1, rows - 1, dims);
    const midX = (first.x + last.x) * 0.5;
    const midZ = (first.z + last.z) * 0.5;
    assert.ok(Math.abs(midX) <= dims.spacing * 0.51, `board should be centered on X for ${cols}x${rows}, midX=${midX}`);
    assert.ok(Math.abs(midZ) < 1e-6, `board should be centered on Z for ${cols}x${rows}, midZ=${midZ}`);

    // All hex centers must remain well inside the recessed ocean basin bounds
    assert.ok(Math.abs(first.x) + dims.hexRadius < dims.tableWidth * 0.5);
    assert.ok(Math.abs(last.x) + dims.hexRadius < dims.tableWidth * 0.5);
    assert.ok(Math.abs(first.z) + dims.hexRadius < dims.tableDepth * 0.5);
    assert.ok(Math.abs(last.z) + dims.hexRadius < dims.tableDepth * 0.5);
  }
});

test('hexUnitToTableXZ -> tableXZToHexUnit -> pickHexFromTableXZ round-trips exactly on interior, edge, and perturbed points', () => {
  for (const [cols, rows] of [[14, 9], [28, 19], [48, 32]]) {
    const dims = computeWarTableDimensions(cols, rows);
    const samples = [
      [0, 0],
      [cols - 1, 0],
      [0, rows - 1],
      [cols - 1, rows - 1],
      [Math.floor(cols * 0.5), Math.floor(rows * 0.5)],
      [Math.floor(cols * 0.5), Math.floor(rows * 0.5) + 1],
      [3, 1],
      [cols - 2, rows - 2]
    ];

    for (const [col, row] of samples) {
      const u = hexToUnitPos(col, row);
      const xz = hexUnitToTableXZ(u.x, u.y, dims);
      const backU = tableXZToHexUnit(xz.x, xz.z, dims);
      assert.ok(Math.abs(backU.ux - u.x) < 1e-9, `ux round-trip mismatch at (${col},${row})`);
      assert.ok(Math.abs(backU.uy - u.y) < 1e-9, `uy round-trip mismatch at (${col},${row})`);

      const picked = pickHexFromTableXZ(xz.x, xz.z, dims);
      assert.equal(picked.col, col, `exact center col mismatch at (${col},${row})`);
      assert.equal(picked.row, row, `exact center row mismatch at (${col},${row})`);
      assert.equal(picked.inBounds, true);

      // Perturb within 35% of the hex apothem in 4 directions: must still pick the exact same hex
      const delta = dims.spacing * 0.25;
      for (const [dx, dz] of [[delta, 0], [-delta, 0], [0, delta], [0, -delta]]) {
        const sub = pickHexFromTableXZ(xz.x + dx, xz.z + dz, dims);
        assert.equal(sub.col, col, `sub-hex col mismatch at (${col},${row}) offset (${dx},${dz})`);
        assert.equal(sub.row, row, `sub-hex row mismatch at (${col},${row}) offset (${dx},${dz})`);
      }
    }

    // Far outside the basin must report inBounds: false
    const outside = pickHexFromTableXZ(dims.tableWidth * 1.5, dims.tableDepth * 1.5, dims);
    assert.equal(outside.inBounds, false);
  }
});

test('resolveWarTableTheater maps OP-01, OP-02, OP-03, Indian Ocean, and Strait of Hormuz cleanly', () => {
  const requiredTheaters = ['giuk_gap', 'red_squall', 'north_cape', 'indian_ocean', 'hormuz'];
  for (const key of requiredTheaters) {
    const th = WAR_TABLE_THEATERS[key];
    assert.ok(th, `missing theater ${key}`);
    assert.ok(th.oceanDeep && th.oceanShallow && th.oceanFoam);
    assert.ok(th.sunLightColor && th.lampLightColor && th.ambientFog && th.gridGlowColor);
    assert.ok(['fjord', 'atoll', 'hormuz'].includes(th.terrainStyle));
    assert.equal(typeof th.lightningChance, 'number');
  }

  // Real campaign states from pitBossEngine
  const op1 = createCampaignMatch('m1_giuk_sentinel', { seed: 101 });
  const op2 = createCampaignMatch('m2_red_squall', { seed: 102 });
  const op3 = createCampaignMatch('m3_north_cape_showdown', { seed: 103 });
  assert.equal(resolveWarTableTheater(op1).id, 'giuk_gap');
  assert.equal(resolveWarTableTheater(op1).terrainStyle, 'fjord');
  assert.equal(resolveWarTableTheater(op2).id, 'red_squall');
  assert.ok(resolveWarTableTheater(op2).lightningChance > 0.5, 'Red Squall should have stormy lightning');
  assert.equal(resolveWarTableTheater(op3).id, 'north_cape');

  // Skirmish states
  const ind = createPitBossMatch({ format: '2v2', mapTheme: 'pacific', seed: 201 });
  const hmz = createPitBossMatch({ format: '2v2', mapTheme: 'hormuz', seed: 202 });
  assert.equal(resolveWarTableTheater(ind).id, 'indian_ocean');
  assert.equal(resolveWarTableTheater(ind).terrainStyle, 'atoll');
  assert.equal(resolveWarTableTheater(hmz).id, 'hormuz');
  assert.equal(resolveWarTableTheater(hmz).terrainStyle, 'hormuz');

  // Explicit campaignMissionId shorthand property
  assert.equal(resolveWarTableTheater({ campaignMissionId: 'm2_red_squall' }).id, 'red_squall');
  assert.equal(resolveWarTableTheater(null).id, 'indian_ocean');
});

test('altitudeBandToTableY maintains strict monotonic ordering waterline < DECK < MID < HIGH', () => {
  for (const [cols, rows] of [[14, 9], [28, 19], [48, 32]]) {
    const dims = computeWarTableDimensions(cols, rows);
    const yWater = altitudeBandToTableY('waterline', dims);
    const yDeck = altitudeBandToTableY(0, dims);
    const yMid = altitudeBandToTableY(1, dims);
    const yHigh = altitudeBandToTableY(2, dims);

    assert.ok(yWater > 0, 'waterline Y should sit cleanly on ocean surface');
    assert.ok(yWater < yDeck, `waterline (${yWater}) < DECK (${yDeck})`);
    assert.ok(yDeck < yMid, `DECK (${yDeck}) < MID (${yMid})`);
    assert.ok(yMid < yHigh, `MID (${yMid}) < HIGH (${yHigh})`);

    // String aliases match numeric bands
    assert.equal(altitudeBandToTableY('deck', dims), yDeck);
    assert.equal(altitudeBandToTableY('mid', dims), yMid);
    assert.equal(altitudeBandToTableY('high', dims), yHigh);

    // Continuous climb/dive interpolation stays strictly ordered
    const yClimb = altitudeBandToTableY(0.5, dims);
    assert.ok(yClimb > yDeck && yClimb < yMid);
  }
});

test('WAR_TABLE_CAMERA_PRESETS and computeCinemaFocus produce valid framed targets for combat & fallback states', () => {
  assert.deepEqual(WAR_TABLE_CAMERA_PRESETS.diorama, {
    pitchDeg: 44,
    yawDeg: 0,
    distanceScale: 0.90,
    fov: 40,
    label: 'WAR TABLE 3D'
  });
  assert.deepEqual(WAR_TABLE_CAMERA_PRESETS.tactical, {
    pitchDeg: 78,
    yawDeg: 0,
    distanceScale: 0.96,
    fov: 34,
    label: 'OVERHEAD 3D'
  });
  assert.deepEqual(WAR_TABLE_CAMERA_PRESETS.cinema, {
    pitchDeg: 24,
    yawDeg: -14,
    distanceScale: 0.44,
    fov: 44,
    label: 'CINEMA DIP'
  });

  const match = createCampaignMatch('m1_giuk_sentinel', { seed: 303 });
  const dims = computeWarTableDimensions(match.map.cols, match.map.rows);

  // Idle cinema focus frames alive units inside basin bounds
  const idleFocus = computeCinemaFocus(match, null, dims);
  for (const key of ['x', 'y', 'z', 'yawDeg', 'pitchDeg', 'dist']) {
    assert.ok(Number.isFinite(idleFocus[key]), `idleFocus.${key} must be finite`);
  }
  assert.ok(idleFocus.dist > 5 && idleFocus.dist < dims.tableWidth);

  // Active attack event frames midpoint between shooter and target tightly
  const pA = hexToTableXZ(19, 12, dims);
  const pB = hexToTableXZ(28, 15, dims);
  const atkFocus = computeCinemaFocus(match, {
    type: 'attack',
    from: { col: 19, row: 12, altitude: 1 },
    to: { col: 28, row: 15, altitude: 1 },
    splashed: true
  }, dims);
  assert.ok(Math.abs(atkFocus.x - (pA.x + pB.x) * 0.5) < 0.01);
  assert.ok(Math.abs(atkFocus.z - (pA.z + pB.z) * 0.5) < 0.01);
  assert.equal(atkFocus.pitchDeg, 22);

  // Free-ruler circle barrage focuses impact center
  const circleFocus = computeCinemaFocus(match, {
    type: 'ruler_circle',
    origin: { col: 16, row: 23 },
    centerX: 20,
    centerY: 16,
    radiusUnits: 1.35
  }, dims);
  assert.ok(Number.isFinite(circleFocus.x) && Number.isFinite(circleFocus.z) && circleFocus.dist > 5);
});

test('PitBossWarTable3D degrades gracefully without WebGL in Node and exposes clean API', () => {
  const table = createPitBossWarTable3D(null);
  assert.ok(table instanceof PitBossWarTable3D);
  assert.equal(table.isSupported, false);
  assert.ok(table.initError instanceof Error);
  assert.equal(table.render(null, {}, 0.016), null);
  assert.equal(table.pickHexAtClient(100, 100), null);
  assert.equal(table.triggerShowcaseCombat(), false);
  assert.equal(table.setShowcaseEyeLevel(), false);
  table.resize(800, 600);
  table.dispose();
  assert.equal(table.disposed, true);
});
