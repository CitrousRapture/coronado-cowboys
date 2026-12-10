import test from 'node:test';
import assert from 'node:assert/strict';

import {
  FLOOR_THEMES,
  v3,
  createBasis,
  rotateBasis6DOF,
  generateArea51Floor,
  evalTreeMazeSDF,
  resolveTreeMazeCollision
} from '../src/area51/area51MazeGenerator.js';

test('6-DOF orthonormal basis preserves orthogonality across arbitrary pitch, yaw, and 360-degree rolls', () => {
  let b = createBasis();
  for (let i = 0; i < 240; i++) {
    b = rotateBasis6DOF(b, 0.043, -0.031, 0.067);
    assert.ok(Math.abs(v3.len(b.fwd) - 1) < 1e-6);
    assert.ok(Math.abs(v3.len(b.right) - 1) < 1e-6);
    assert.ok(Math.abs(v3.len(b.up) - 1) < 1e-6);
    assert.ok(Math.abs(v3.dot(b.fwd, b.right)) < 1e-6);
    assert.ok(Math.abs(v3.dot(b.fwd, b.up)) < 1e-6);
    assert.ok(Math.abs(v3.dot(b.right, b.up)) < 1e-6);
  }
});

test('procedural 3D tree-maze generates non-overlapping connected 3D layouts across 30 seeds and all 4 floors', () => {
  for (let seed = 1001; seed < 1031; seed++) {
    for (const floorNum of [1, 2, 3, 4]) {
      const maze = generateArea51Floor(floorNum, seed);
      assert.equal(maze.floor, floorNum);
      assert.equal(maze.theme.floor, floorNum);

      // 1. Every room occupies a unique 3D lattice cell
      const seen = new Set();
      for (const rm of maze.rooms) {
        const key = `${rm.gx},${rm.gy},${rm.gz}`;
        assert.ok(!seen.has(key), `Duplicate lattice cell ${key} on floor ${floorNum} seed ${seed}`);
        seen.add(key);
        // Room center must be deep inside open air
        assert.ok(evalTreeMazeSDF(maze, rm.pos) > 5.0, `Room ${rm.id} center not open on floor ${floorNum}`);
      }

      // 2. Start, Portal, Seal, Pickups, Enemies & Boss all sit inside navigable open space!
      assert.ok(evalTreeMazeSDF(maze, maze.startPos) > 4.0);
      assert.ok(evalTreeMazeSDF(maze, maze.portalPos) > 5.0);
      if (maze.sealPos) assert.ok(evalTreeMazeSDF(maze, maze.sealPos) > 5.0);
      for (const pk of maze.pickups) assert.ok(evalTreeMazeSDF(maze, pk.pos) > 4.0);
      for (const en of maze.enemies) assert.ok(evalTreeMazeSDF(maze, en.pos) > 1.2);
      if (maze.boss) assert.ok(evalTreeMazeSDF(maze, maze.boss.pos) > 5.0);

      // 3. Floors 1..3 must be genuine 3D trees (spanning at least 2 distinct Y levels)
      if (floorNum <= 3) {
        const yLevels = new Set(maze.rooms.map((r) => r.gy));
        assert.ok(yLevels.size >= 2, `Floor ${floorNum} seed ${seed} should include vertical shafts`);
        assert.equal(maze.tunnels.length, maze.rooms.length - 1, 'Tree must have N-1 tunnels for N rooms');
      } else {
        assert.equal(maze.isBossFloor, true);
        assert.ok(maze.boss && maze.boss.hp > 300);
      }
    }
  }
});

test('different run seeds produce distinct 3D maze geometry and portal coordinates', () => {
  const layouts = new Set();
  for (let seed = 10; seed < 30; seed++) {
    const m = generateArea51Floor(2, seed);
    const sig = m.rooms.map((r) => `${r.gx},${r.gy},${r.gz}:${r.role}`).join('|');
    layouts.add(sig);
  }
  assert.ok(layouts.size >= 10, `Expected high procedural variety across seeds, got ${layouts.size}`);
  assert.equal(FLOOR_THEMES.length, 4);
});

test('resolveTreeMazeCollision slides smoothly along procedural tunnel walls', () => {
  const maze = generateArea51Floor(1, 1986);
  const t = maze.tunnels[0]; // guaranteed -Z tunnel from room 0 to room 1
  const nearWall = [t.pos[0] + t.radius - 0.6, t.pos[1], t.pos[2]];
  const res = resolveTreeMazeCollision(maze, nearWall, [18, 0, -14], 0.05, 1.45);
  assert.equal(res.hitWall, true);
  assert.ok(evalTreeMazeSDF(maze, res.pos) >= 1.44);
  assert.ok(res.vel[2] < -8.0);
});
