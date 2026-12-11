// Coronado Cowboys: 100% Procedural 3D Tree-Maze Generator for Area 51 (Floors 1 -> 4)
// Generates a non-overlapping 3D branching tree on a cubic lattice with mandatory verticality (+/-Y),
// randomized event/seal ordering, side-branch Element-115 caches, and exact 1:1 analytical SDF collision.

export const S4_SPORT_BASELINE = Object.freeze({
  shipRadius: 1.45,
  accel: 38.0,
  damping: 2.35,
  pitchRate: 1.72,
  yawRate: 1.82,
  rollRate: 2.25,
  maxShield: 100,
  maxFlux: 100,
  fluxRegen: 5.8,
  laserCooldown: 0.13,
  laserSpeed: 74.0,
  laserDamage: 18,
  orbCooldown: 0.55,
  orbSpeed: 48.0,
  orbDamage: 58,
  startingOrbs: 10
});

export const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  scale: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  rotAxis: (v, axis, ang) => {
    const c = Math.cos(ang);
    const s = Math.sin(ang);
    const k = v3.norm(axis);
    const kv = v3.dot(k, v);
    const kxv = v3.cross(k, v);
    return [
      v[0] * c + kxv[0] * s + k[0] * kv * (1 - c),
      v[1] * c + kxv[1] * s + k[1] * kv * (1 - c),
      v[2] * c + kxv[2] * s + k[2] * kv * (1 - c)
    ];
  }
};

export function createBasis(fwdVec = [0, 0, -1], upVec = [0, 1, 0]) {
  const fwd = v3.norm(fwdVec);
  const right = v3.norm(v3.cross(fwd, upVec));
  const up = v3.norm(v3.cross(right, fwd));
  return { fwd, right, up };
}

export function rotateBasis6DOF(basis, pitchRad, yawRad, rollRad) {
  let { fwd, right, up } = basis;
  if (Math.abs(pitchRad) > 1e-6) {
    fwd = v3.rotAxis(fwd, right, pitchRad);
    up = v3.rotAxis(up, right, pitchRad);
  }
  if (Math.abs(yawRad) > 1e-6) {
    fwd = v3.rotAxis(fwd, up, yawRad);
    right = v3.rotAxis(right, up, yawRad);
  }
  if (Math.abs(rollRad) > 1e-6) {
    up = v3.rotAxis(up, fwd, -rollRad);
    right = v3.rotAxis(right, fwd, -rollRad);
  }
  fwd = v3.norm(fwd);
  right = v3.norm(v3.cross(fwd, up));
  up = v3.norm(v3.cross(right, fwd));
  return { fwd, right, up };
}

export const MAZE_CELL_SIZE = 32; // Distance between adjacent 3D lattice cell centers

export const FLOOR_THEMES = Object.freeze([
  {
    floor: 1,
    id: 'cold_storage',
    name: 'STRATUM I // CHEYENNE COMPLEX (GROOM LAKE)',
    subtitle: 'Granite-carved subterranean aircraft hangars, steel shoring, and blast tunnels. Shatter the Security Seal to ignite the Floor 1 Warp Portal.',
    hellBlend: 0.0,
    morph: 0.0,
    shaderFx: Object.freeze({ peristalsis: 0.0, warp: 0.0, eyes: 0.0, nerves: 0.04, topo: 0.0, chroma: 0.0, trip: 0.0, bloom: 0.22 }),
    surfaceKind: 'industrial',
    roomCount: 7,
    targetDrops: 1,
    enemyCount: 5,
    hasLava: false,
    hasBraziers: false,
    isBossFloor: false
  },
  {
    floor: 2,
    id: 'breached_excavation',
    name: 'STRATUM II // THE FRACTURED EXCAVATION',
    subtitle: 'Titanium bulkheads split open into volcanic basalt and glowing mineral veins. Break the Breach Seal.',
    hellBlend: 0.30,
    morph: 0.28,
    shaderFx: Object.freeze({ peristalsis: 0.22, warp: 0.28, eyes: 0.08, nerves: 0.35, topo: 0.24, chroma: 0.18, trip: 0.12, bloom: 0.50 }),
    surfaceKind: 'basalt',
    roomCount: 8,
    targetDrops: 2,
    enemyCount: 6,
    hasLava: true,
    hasBraziers: false,
    isBossFloor: false
  },
  {
    floor: 3,
    id: 'calcified_ossuary',
    name: 'STRATUM III // CALCIFIED OSSUARY',
    subtitle: 'Steel ribs bend into vaulted bone arches as crimson tendons and watching eyes breach the catacombs.',
    hellBlend: 0.62,
    morph: 0.55,
    shaderFx: Object.freeze({ peristalsis: 0.58, warp: 0.68, eyes: 0.38, nerves: 0.85, topo: 0.65, chroma: 0.45, trip: 0.38, bloom: 0.90 }),
    surfaceKind: 'ossuary',
    roomCount: 8,
    targetDrops: 2,
    enemyCount: 6,
    hasLava: true,
    hasBraziers: true,
    isBossFloor: false
  },
  {
    floor: 4,
    id: 'vascular_labyrinth',
    name: 'STRATUM IV // THE VASCULAR LABYRINTH',
    subtitle: 'Zero straight edges remain. Peristaltic living walls breathe around you; shatter the Neural Seal to reach the Core.',
    hellBlend: 0.86,
    morph: 0.80,
    shaderFx: Object.freeze({ peristalsis: 1.05, warp: 1.18, eyes: 0.85, nerves: 1.35, topo: 1.15, chroma: 0.95, trip: 0.85, bloom: 1.45 }),
    surfaceKind: 'vascular',
    roomCount: 9,
    targetDrops: 2,
    enemyCount: 7,
    hasLava: true,
    hasBraziers: false,
    isBossFloor: false
  },
  {
    floor: 5,
    id: 'living_core',
    name: 'STRATUM V // GROUND ZERO: THE LIVING CORE',
    subtitle: 'Inside a colossal beating alien organism! Destroy ARCHON MALAKOR guarding the Abyssal Portal to reach Containment.',
    hellBlend: 1.0,
    morph: 1.0,
    shaderFx: Object.freeze({ peristalsis: 1.45, warp: 1.55, eyes: 1.25, nerves: 1.75, topo: 1.65, chroma: 1.55, trip: 1.45, bloom: 1.95 }),
    surfaceKind: 'living_core',
    roomCount: 2,
    targetDrops: 0,
    enemyCount: 3,
    hasLava: true,
    hasBraziers: true,
    isBossFloor: true
  }
]);

export function createSeededRng(seed) {
  let s = (Math.floor(Number(seed)) >>> 0) || 19860516;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DIRS = [
  { key: 'px', opp: 'nx', dx: 1, dy: 0, dz: 0, axis: 'x' },
  { key: 'nx', opp: 'px', dx: -1, dy: 0, dz: 0, axis: 'x' },
  { key: 'py', opp: 'ny', dx: 0, dy: 1, dz: 0, axis: 'y' },
  { key: 'ny', opp: 'py', dx: 0, dy: -1, dz: 0, axis: 'y' },
  { key: 'pz', opp: 'nz', dx: 0, dy: 0, dz: 1, axis: 'z' },
  { key: 'nz', opp: 'pz', dx: 0, dy: 0, dz: -1, axis: 'z' }
];

function cellKey(gx, gy, gz) {
  return `${gx},${gy},${gz}`;
}

/**
 * Generate a 3D branching tree-maze for Floors 1..4.
 * Guaranteed rules:
 * - Zero overlapping rooms or tunnels (strict 3D integer lattice occupancy)
 * - Always connected (tree spanning from start room 0 to every room)
 * - Floors 1..3 include vertical shafts (-Y/+Y), randomized Seal/Event branch, side-branch E-115 caches, and an end Warp Portal
 * - Floor 4 builds an entry Gothic Vestibule opening straight into the colossal Boss Sanctum & Portal to Hell!
 */
export function generateArea51Floor(floorNum = 1, runSeed = 1986) {
  const theme = FLOOR_THEMES[Math.max(0, Math.min(FLOOR_THEMES.length - 1, floorNum - 1))];
  const floorSeed = ((Math.floor(runSeed) >>> 0) ^ Math.imul(floorNum, 0x9E3779B1)) >>> 0;
  const rng = createSeededRng(floorSeed);

  if (theme.isBossFloor) {
    return generateBossFloor(theme, floorSeed, rng);
  }

  const occupied = new Map();
  const rooms = [];
  const tunnels = [];
  const isCheyenne = theme.floor === 1;
  const cellXZ = isCheyenne ? 64 : MAZE_CELL_SIZE;
  const cellY = isCheyenne ? 34 : MAZE_CELL_SIZE;

  const addRoom = (gx, gy, gz, role = 'normal', depth = 0, parentId = -1) => {
    const id = rooms.length;
    const isPortal = role === 'portal';
    const isSeal = role === 'seal';
    const isStart = role === 'start';
    let hx, hy, hz, cheyenneShape = null, rotY = 0, floorH = 6.5, archTop = 10.5;
    if (isCheyenne) {
      if (isStart) {
        cheyenneShape = 'cheyenne_hangar';
        hx = 17.5; hy = 6.5; hz = 21.0; floorH = 6.5; archTop = 12.2; rotY = 0;
      } else if (id === 1) {
        cheyenneShape = 'cheyenne_jct';
        hx = 10.5; hy = 6.5; hz = 10.5; floorH = 6.5; archTop = 8.6; rotY = 0;
      } else if (isPortal || isSeal) {
        cheyenneShape = 'cheyenne_cmd';
        hx = 14.5; hy = 6.5; hz = 14.5; floorH = 6.5; archTop = 11.2; rotY = 0;
      } else {
        const isJct = ((Math.abs(gx) + Math.abs(gz)) % 2 === 1);
        cheyenneShape = isJct ? 'cheyenne_jct' : (rng() < 0.56 ? 'cheyenne_hangar' : 'cheyenne_cmd');
        if (cheyenneShape === 'cheyenne_hangar') {
          hx = 15.5; hy = 6.5; hz = 18.5; floorH = 6.5; archTop = 12.2;
          rotY = ((Math.abs(gx + gz) % 2) === 0) ? 0 : Math.PI * 0.5;
        } else if (cheyenneShape === 'cheyenne_cmd') {
          hx = 14.5; hy = 6.5; hz = 14.5; floorH = 6.5; archTop = 11.2; rotY = 0;
        } else {
          hx = 10.5; hy = 6.5; hz = 10.5; floorH = 6.5; archTop = 8.6; rotY = 0;
        }
      }
    } else {
      hx = isPortal ? 12.0 : (isSeal ? 11.2 : (isStart ? 9.5 : (9.2 + rng() * 2.2)));
      hy = isPortal ? 10.5 : (isSeal ? 9.6 : (isStart ? 7.8 : (8.0 + rng() * 2.0)));
      hz = isPortal ? 12.0 : (isSeal ? 11.2 : (isStart ? 9.5 : (9.2 + rng() * 2.2)));
    }
    const room = {
      id,
      gx,
      gy,
      gz,
      pos: [gx * cellXZ, gy * cellY, gz * cellXZ],
      half: [hx, hy, hz],
      role,
      depth,
      parentId,
      cheyenneShape,
      rotY,
      floorH,
      archTop,
      portals: { px: false, nx: false, py: false, ny: false, pz: false, nz: false },
      hasPillars: !isCheyenne && !isStart && (theme.floor >= 2 || rng() < 0.55),
      hasLavaFloor: theme.hasLava && !isStart && (isPortal || isSeal || rng() < 0.65),
      hasBraziers: theme.hasBraziers || (theme.floor === 2 && (isPortal || isSeal))
    };
    rooms.push(room);
    occupied.set(cellKey(gx, gy, gz), id);
    return room;
  };

  const linkRooms = (a, b, dir) => {
    a.portals[dir.key] = true;
    b.portals[dir.opp] = true;
    const r = isCheyenne ? (dir.axis === 'y' ? 6.0 : 5.7) : (dir.axis === 'y' ? 5.6 : 5.1);
    const mid = [
      (a.pos[0] + b.pos[0]) * 0.5,
      (a.pos[1] + b.pos[1]) * 0.5,
      (a.pos[2] + b.pos[2]) * 0.5
    ];
    // Length spans cleanly from wall to wall with slight overlap for watertight SDF union
    const span = dir.axis === 'y' ? cellY : cellXZ;
    tunnels.push({
      id: tunnels.length,
      fromId: a.id,
      toId: b.id,
      axis: dir.axis,
      dirKey: dir.key,
      pos: mid,
      radius: r,
      halfLen: span * 0.5,
      hasTurbine: dir.axis === 'y' && theme.floor <= 2 && rng() < 0.65
    });
  };

  // 1. Start Room at lattice (0, 0, 0) + guaranteed forward room at (0, 0, -1) so player starts facing an open shaft!
  const startRoom = addRoom(0, 0, 0, 'start', 0, -1);
  const firstHall = addRoom(0, 0, -1, 'normal', 1, startRoom.id);
  linkRooms(startRoom, firstHall, DIRS.find((d) => d.key === 'nz'));

  // 2. Grow main descending spine with guaranteed downward drops (-Y) so every floor feels truly 3D!
  const spineLen = Math.max(4, theme.roomCount - 2);
  let cur = firstHall;
  let dropsMade = 0;

  for (let step = 2; step < spineLen; step++) {
    const candidates = DIRS.filter((d) => {
      if (d.key === 'pz' && step < 3) return false; // Keep momentum away from start initially
      if (d.key === 'py' && dropsMade < theme.targetDrops) return false;
      const nx = cur.gx + d.dx, ny = cur.gy + d.dy, nz = cur.gz + d.dz;
      return !occupied.has(cellKey(nx, ny, nz));
    });
    if (candidates.length === 0) break;

    // Weight downward (-Y) strongly when we still need vertical drops, otherwise favor -Z / lateral branching
    const weighted = [];
    for (const d of candidates) {
      let w = 2;
      if (d.key === 'ny') w = dropsMade < theme.targetDrops ? 9 : 2;
      else if (d.key === 'nz') w = 4;
      else if (d.key === 'px' || d.key === 'nx') w = 3;
      else if (d.key === 'py') w = 1;
      for (let k = 0; k < w; k++) weighted.push(d);
    }
    const pick = weighted[Math.floor(rng() * weighted.length)];
    if (pick.key === 'ny') dropsMade++;
    const role = (step === spineLen - 1) ? 'portal' : 'normal';
    const next = addRoom(cur.gx + pick.dx, cur.gy + pick.dy, cur.gz + pick.dz, role, cur.depth + 1, cur.id);
    linkRooms(cur, next, pick);
    cur = next;
  }

  // Ensure the final spine room is marked as the Floor Warp Portal room
  cur.role = 'portal';
  if (isCheyenne) {
    cur.cheyenneShape = 'cheyenne_cmd';
    cur.half = [14.5, 6.5, 14.5];
    cur.floorH = 6.5;
    cur.archTop = 11.2;
    cur.rotY = 0;
  } else {
    cur.half = [12.0, 10.5, 12.0];
  }
  let portalRoom = cur;

  // 3. Grow 2-3 branching tree arms off interior spine rooms!
  // One side branch ALWAYS becomes the 'seal' chamber (randomized placement along the tree!);
  // remaining branches become 'cache' chambers (Element-115 shield + Singularity Orb refills!).
  const branchTarget = Math.max(2, theme.roomCount - rooms.length);
  const branchRooms = [];
  for (let b = 0; b < branchTarget + 2 && branchRooms.length < branchTarget; b++) {
    const eligible = rooms.filter((rm) => rm.id > 0 && rm.role !== 'portal');
    const host = eligible[Math.floor(rng() * eligible.length)];
    if (!host) break;
    const dirs = DIRS.filter((d) => !occupied.has(cellKey(host.gx + d.dx, host.gy + d.dy, host.gz + d.dz)));
    if (dirs.length === 0) continue;
    const pick = dirs[Math.floor(rng() * dirs.length)];
    const role = branchRooms.length === 0 ? 'seal' : 'cache';
    const child = addRoom(host.gx + pick.dx, host.gy + pick.dy, host.gz + pick.dz, role, host.depth + 1, host.id);
    linkRooms(host, child, pick);
    branchRooms.push(child);
  }

  // Guarantee a Seal room always exists (if no side branch could attach, assign the midpoint spine room)
  let sealRoom = rooms.find((r) => r.role === 'seal');
  if (!sealRoom) {
    sealRoom = rooms[Math.max(1, Math.floor(rooms.length / 2))];
    sealRoom.role = 'seal';
    if (isCheyenne) {
      sealRoom.cheyenneShape = 'cheyenne_cmd';
      sealRoom.half = [14.5, 6.5, 14.5];
      sealRoom.floorH = 6.5;
      sealRoom.archTop = 11.2;
      sealRoom.rotY = 0;
    } else {
      sealRoom.half = [11.2, 9.6, 11.2];
    }
  }
  const cacheRooms = rooms.filter((r) => r.role === 'cache');

  // 3B. Attach Floor-Specific Non-Euclidean Set-Piece Geometry (Floor 1 remains 100% honest Euclidean!)
  let anomaly = { type: 'none' };
  let sealPos = [sealRoom.pos[0], sealRoom.pos[1], sealRoom.pos[2]];

  if (theme.floor === 2) {
    // STRATUM II: 5-Corner Square (2x2 ring on MAZE_CELL_SIZE lattice near Seal sector)
    const dirByDelta = (dx, dz) => DIRS.find((d) => d.dx === dx && d.dy === 0 && d.dz === dz);
    const ringCandidates = [sealRoom, ...rooms.filter((r) => r.id !== startRoom.id && r.role !== 'portal' && r.id !== sealRoom.id)];
    let ringBuilt = null;
    const quads = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    for (const host of ringCandidates) {
      for (const [sx, sz] of quads) {
        const g1 = [host.gx + sx, host.gy, host.gz];
        const g2 = [host.gx + sx, host.gy, host.gz + sz];
        const g3 = [host.gx, host.gy, host.gz + sz];
        if (!occupied.has(cellKey(...g1)) && !occupied.has(cellKey(...g2)) && !occupied.has(cellKey(...g3))) {
          // Ensure a free outer cell off g2 for the hidden BAY 05 breach alcove
          const bay5Dir = !occupied.has(cellKey(g2[0] + sx, g2[1], g2[2]))
            ? dirByDelta(sx, 0)
            : (!occupied.has(cellKey(g2[0], g2[1], g2[2] + sz)) ? dirByDelta(0, sz) : null);
          if (!bay5Dir) continue;

          const c0 = host;
          const c1 = addRoom(g1[0], g1[1], g1[2], 'normal', c0.depth + 1, c0.id);
          const c2 = addRoom(g2[0], g2[1], g2[2], 'normal', c1.depth + 1, c1.id);
          const c3 = addRoom(g3[0], g3[1], g3[2], 'normal', c2.depth + 1, c2.id);
          // Uniform square corner sizing for crisp 90-degree sightline occlusion
          for (const cr of [c1, c2, c3]) {
            cr.half = [9.8, 8.6, 9.8];
            cr.hasPillars = false;
          }
          linkRooms(c0, c1, dirByDelta(sx, 0));
          linkRooms(c1, c2, dirByDelta(0, sz));
          linkRooms(c2, c3, dirByDelta(-sx, 0));

          // 4th closing edge stored in anomaly.closingTunnel so maze.tunnels keeps tree invariant (N-1)!
          const closeDir = dirByDelta(0, -sz);
          c3.portals[closeDir.key] = true;
          c0.portals[closeDir.opp] = true;
          const closingTunnel = {
            id: -1,
            fromId: c3.id,
            toId: c0.id,
            axis: closeDir.axis,
            dirKey: closeDir.key,
            pos: [(c3.pos[0] + c0.pos[0]) * 0.5, c0.pos[1], (c3.pos[2] + c0.pos[2]) * 0.5],
            radius: 5.1,
            halfLen: MAZE_CELL_SIZE * 0.5
          };

          // BAY 05 hidden breach alcove off corner c2 housing the Floor 2 Seal!
          const b5Pos = [
            c2.pos[0] + bay5Dir.dx * MAZE_CELL_SIZE,
            c2.pos[1],
            c2.pos[2] + bay5Dir.dz * MAZE_CELL_SIZE
          ];
          const bay5Room = {
            gx: c2.gx + bay5Dir.dx,
            gy: c2.gy,
            gz: c2.gz + bay5Dir.dz,
            pos: b5Pos,
            half: [10.6, 9.2, 10.6],
            dirKey: bay5Dir.key,
            oppKey: bay5Dir.opp
          };
          const bay5Tunnel = {
            axis: bay5Dir.axis,
            dirKey: bay5Dir.key,
            pos: [(c2.pos[0] + b5Pos[0]) * 0.5, c2.pos[1], (c2.pos[2] + b5Pos[2]) * 0.5],
            radius: 5.1,
            halfLen: MAZE_CELL_SIZE * 0.5
          };
          c2.portals[bay5Dir.key] = true;

          // Order corners clockwise in XZ around ringCenter for unambiguous turn tracking
          const ringCenter = [(c0.pos[0] + c2.pos[0]) * 0.5, c0.pos[1], (c0.pos[2] + c2.pos[2]) * 0.5];
          const corners = [c0, c1, c2, c3]
            .map((rm) => ({
              roomId: rm.id,
              pos: [...rm.pos],
              ang: Math.atan2(rm.pos[2] - ringCenter[2], rm.pos[0] - ringCenter[0])
            }))
            .sort((a, b) => a.ang - b.ang)
            .map((c, idx) => ({ idx, roomId: c.roomId, pos: c.pos, bayLabel: `BAY 0${idx + 1}` }));

          sealPos = [...b5Pos];
          ringBuilt = {
            type: 'five_corner',
            ringCenter,
            corners,
            closingTunnel,
            bay5HostRoomId: c2.id,
            bay5DirKey: bay5Dir.key,
            bay5Room,
            bay5Tunnel,
            drillCornerPos: [...corners[0].pos],
            outerHintPos: [...c2.pos],
            turnCount: 0,
            sectorPhase: 0,
            unlockedBay5: false
          };
          break;
        }
      }
      if (ringBuilt) break;
    }
    if (ringBuilt) anomaly = ringBuilt;
  } else if (theme.floor === 3) {
    // STRATUM III: Bigger-on-the-Inside Monolith (freestanding 2m obsidian/bone doorframe -> +5000X cathedral vault)
    sealRoom.half = [16.0, 12.5, 16.0];
    sealRoom.hasPillars = false;
    const doorPos = [sealRoom.pos[0], sealRoom.pos[1], sealRoom.pos[2]];
    const portalOffset = [5000, 0, 0];
    const vaultPos = [doorPos[0] + portalOffset[0], doorPos[1], doorPos[2]];
    const vaultHalf = [24.0, 18.0, 28.0];
    const returnDoorPos = [vaultPos[0], vaultPos[1], vaultPos[2] + 18.0];
    sealPos = [vaultPos[0], vaultPos[1], vaultPos[2] - 10.0];
    anomaly = {
      type: 'monolith_portal',
      roomId: sealRoom.id,
      doorPos,
      doorNormal: [0, 0, 1],
      doorHalf: [4.2, 5.4],
      doorHalfThick: 1.05,
      portalOffset,
      vaultPos,
      vaultHalf,
      returnDoorPos,
      outerHintPos: [doorPos[0], doorPos[1], doorPos[2] + 5.5]
    };
  } else if (theme.floor === 4) {
    // STRATUM IV: Parity-Flip Klein Corridor (guaranteed 96-unit straight 3-cell -Z approach to Warp Portal)
    // Pick the room with minimum gz so (gx, gy, gz-1..-3) are mathematically guaranteed unoccupied on EVERY seed!
    portalRoom.role = 'normal';
    let host = rooms[1];
    for (const rm of rooms) {
      if (rm.id > 0 && rm.gz < host.gz) host = rm;
    }
    const dirNZ = DIRS.find((d) => d.key === 'nz');
    const k1 = addRoom(host.gx, host.gy, host.gz - 1, 'normal', host.depth + 1, host.id);
    const k2 = addRoom(host.gx, host.gy, host.gz - 2, 'normal', k1.depth + 1, k1.id);
    const k3 = addRoom(host.gx, host.gy, host.gz - 3, 'portal', k2.depth + 1, k2.id);
    for (const kr of [k1, k2]) {
      kr.half = [7.2, 7.2, 16.0];
      kr.hasPillars = false;
      kr.hasLavaFloor = false;
      kr.isKleinSegment = true;
    }
    k3.half = [12.0, 10.5, 12.0];
    linkRooms(host, k1, dirNZ);
    linkRooms(k1, k2, dirNZ);
    linkRooms(k2, k3, dirNZ);
    portalRoom = k3;

    const zStart = host.pos[2];
    const zEnd = k3.pos[2];
    anomaly = {
      type: 'klein_corridor',
      entryRoomId: host.id,
      portalRoomId: k3.id,
      segmentRoomIds: [k1.id, k2.id],
      centerXY: [host.pos[0], host.pos[1]],
      zStart,
      zEnd,
      length: Math.abs(zStart - zEnd), // 96 units (3 * MAZE_CELL_SIZE)
      corridorPos: [host.pos[0], host.pos[1], (zStart + zEnd) * 0.5],
      corridorHalfLen: Math.abs(zStart - zEnd) * 0.5,
      corridorRadius: 6.2
    };
  }

  // 4. Populate Procedural Enemies across non-start rooms
  const enemies = [];
  const spawnCandidates = rooms.filter((r) => r.id !== startRoom.id && !r.isKleinSegment);
  for (let i = 0; i < theme.enemyCount; i++) {
    const rm = spawnCandidates[i % spawnCandidates.length];
    const ang = rng() * Math.PI * 2;
    const rad = 2.6 + rng() * 2.2;
    const ex = rm.pos[0] + Math.cos(ang) * rad;
    const ey = rm.pos[1] + (rng() - 0.5) * 3.0;
    const ez = rm.pos[2] + Math.sin(ang) * rad;
    let type = 0;
    if (theme.floor === 1) type = i % 3 === 0 ? 1 : 0;
    else if (theme.floor === 2) type = i >= theme.enemyCount - 2 ? 2 : (i % 2);
    else type = i === 0 ? 1 : 2;
    const baseHp = type === 2 ? 78 : (type === 1 ? 56 : 42);
    enemies.push({
      id: i,
      pos: [ex, ey, ez],
      home: [ex, ey, ez],
      hp: baseHp,
      maxHp: baseHp,
      type,
      r: type === 2 ? 2.0 : (type === 1 ? 1.85 : 1.55),
      alive: true,
      fireT: 1.6 + rng() * 1.8,
      hitT: 0,
      phase: rng() * Math.PI * 2
    });
  }

  // 5. Place Element-115 Pickups in Cache side-branch rooms
  const pickups = cacheRooms.map((rm, idx) => ({
    id: idx,
    pos: [rm.pos[0], rm.pos[1], rm.pos[2]],
    collected: false,
    shieldRestore: 40,
    orbsGrant: 4
  }));

  // 6. Place Procedural Tracking Wall Eyes & Swaying Organic Tendrils on Floors 3-4
  const wallEyes = [];
  const tendrils = [];
  if (theme.floor >= 3) {
    const eyesPerRoom = theme.floor >= 4 ? 2 : 1;
    for (const rm of rooms) {
      if (rm.isKleinSegment) continue;
      const [cx, cy, cz] = rm.pos;
      const [hx, hy, hz] = rm.half;
      const wallCandidates = [];
      if (!rm.portals.nx) wallCandidates.push([cx - hx + 0.9, cy + (rng() - 0.5) * hy * 0.7, cz + (rng() - 0.5) * hz * 0.6]);
      if (!rm.portals.px) wallCandidates.push([cx + hx - 0.9, cy + (rng() - 0.5) * hy * 0.7, cz + (rng() - 0.5) * hz * 0.6]);
      if (!rm.portals.nz) wallCandidates.push([cx + (rng() - 0.5) * hx * 0.6, cy + (rng() - 0.5) * hy * 0.7, cz - hz + 0.9]);
      if (!rm.portals.pz) wallCandidates.push([cx + (rng() - 0.5) * hx * 0.6, cy + (rng() - 0.5) * hy * 0.7, cz + hz - 0.9]);
      for (let ei = 0; ei < Math.min(eyesPerRoom, wallCandidates.length); ei++) {
        const pickIdx = Math.floor(rng() * wallCandidates.length);
        const pos = wallCandidates.splice(pickIdx, 1)[0];
        wallEyes.push({ pos, radius: (theme.floor >= 4 ? 1.55 : 1.15) + rng() * 0.4, phase: rng() * Math.PI * 2 });
      }
      const sx = rng() < 0.5 ? -1 : 1;
      const sz = rng() < 0.5 ? -1 : 1;
      tendrils.push({
        start: [cx + sx * hx * 0.88, cy + hy * 0.86, cz + sz * hz * 0.45],
        mid:   [cx + sx * hx * 0.62, cy + (rng() - 0.3) * hy * 0.45, cz + sz * hz * 0.64],
        end:   [cx + sx * hx * 0.86, cy - hy * 0.75, cz + sz * hz * 0.82],
        radius: 0.28 + (theme.floor >= 4 ? 0.14 : 0.0),
        phase: rng() * Math.PI * 2
      });
    }
  }

  const portalPos = [portalRoom.pos[0], portalRoom.pos[1], portalRoom.pos[2]];

  return {
    floor: theme.floor,
    seed: floorSeed,
    theme,
    isBossFloor: false,
    anomaly,
    rooms,
    tunnels,
    startPos: isCheyenne
      ? [startRoom.pos[0], startRoom.pos[1] - 1.2, startRoom.pos[2] + 11.5]
      : [startRoom.pos[0], startRoom.pos[1], startRoom.pos[2] + 3.0],
    startFwd: [0, 0, -1],
    sealRoomId: sealRoom.id,
    sealPos,
    sealMaxHp: 75 + theme.floor * 20,
    portalRoomId: portalRoom.id,
    portalPos,
    enemies,
    pickups,
    wallEyes,
    tendrils,
    boss: null
  };
}

function generateBossFloor(theme, floorSeed, rng) {
  // Floor 5: Gothic Entry Vestibule (0,0,0) -> Short Portal Tunnel -> Giant 110x110x110 Escher 6-Face Cube Boss Arena!
  const vest = {
    id: 0,
    gx: 0, gy: 0, gz: 0,
    pos: [0, 0, 0],
    half: [10.0, 9.5, 10.0],
    role: 'start',
    depth: 0,
    parentId: -1,
    portals: { px: false, nx: false, py: false, ny: false, pz: false, nz: true },
    hasPillars: false,
    hasLavaFloor: false,
    hasBraziers: true
  };
  const sanctum = {
    id: 1,
    gx: 0, gy: 0, gz: -2,
    pos: [0, 0, -70],
    half: [55.0, 55.0, 55.0],
    role: 'boss',
    depth: 1,
    parentId: 0,
    portals: { px: false, nx: false, py: false, ny: false, pz: true, nz: false },
    hasPillars: false,
    hasLavaFloor: true,
    hasBraziers: true
  };
  const tunnel = {
    id: 0,
    fromId: 0,
    toId: 1,
    axis: 'z',
    dirKey: 'nz',
    pos: [0, 0, -12.5],
    radius: 6.4,
    halfLen: 6.5,
    hasTurbine: false
  };

  const enemies = [
    { id: 0, pos: [-20, 6, -54], home: [-20, 6, -54], hp: 80, maxHp: 80, type: 2, r: 2.0, alive: true, fireT: 2.2, hitT: 0, phase: 0.7 },
    { id: 1, pos: [ 20, -6, -56], home: [ 20, -6, -56], hp: 80, maxHp: 80, type: 2, r: 2.0, alive: true, fireT: 2.8, hitT: 0, phase: 2.3 },
    { id: 2, pos: [  0, 14, -44], home: [  0, 14, -44], hp: 80, maxHp: 80, type: 2, r: 2.0, alive: true, fireT: 3.1, hitT: 0, phase: 4.1 }
  ];

  // Two side Element-115 Recharge Caches inside the Boss Escher Cube so the player can recover mid-fight!
  const pickups = [
    { id: 0, pos: [-26, -8, -42], collected: false, shieldRestore: 50, orbsGrant: 5 },
    { id: 1, pos: [ 26, -8, -42], collected: false, shieldRestore: 50, orbsGrant: 5 }
  ];

  const wallEyes = [
    { pos: [-53.0,  12, -52], radius: 3.2, phase: 0.4 },
    { pos: [ 53.0,  12, -52], radius: 3.2, phase: 1.9 },
    { pos: [-53.0, -10, -84], radius: 3.6, phase: 3.2 },
    { pos: [ 53.0, -10, -84], radius: 3.6, phase: 4.7 },
    { pos: [ -16,  52.5, -70], radius: 3.4, phase: 2.6 },
    { pos: [  16,  52.5, -70], radius: 3.4, phase: 5.1 }
  ];

  const tendrils = [
    { start: [-52, 42, -46], mid: [-34, 16, -56], end: [-52, -32, -62], radius: 0.72, phase: 0.2 },
    { start: [ 52, 42, -46], mid: [ 34, 16, -56], end: [ 52, -32, -62], radius: 0.72, phase: 1.7 },
    { start: [-52, 38, -94], mid: [-34, 8, -86],  end: [-52, -36, -82], radius: 0.78, phase: 3.1 },
    { start: [ 52, 38, -94], mid: [ 34, 8, -86],  end: [ 52, -36, -82], radius: 0.78, phase: 4.6 }
  ];

  const boss = {
    name: 'ARCHON MALAKOR // LIVING CORE WARDEN',
    pos: [0, 2.0, -68.0],
    home: [0, 2.0, -68.0],
    hp: 420,
    maxHp: 420,
    r: 5.8,
    alive: true,
    phase: 1,
    fireT: 1.5,
    novaT: 4.2,
    hitT: 0,
    orbitAng: rng() * Math.PI * 2
  };

  return {
    floor: theme.floor,
    seed: floorSeed,
    theme,
    isBossFloor: true,
    anomaly: {
      type: 'escher_cube',
      center: [0, 0, -70],
      half: [55.0, 55.0, 55.0],
      cubeSize: 110.0
    },
    rooms: [vest, sanctum],
    tunnels: [tunnel],
    startPos: [0, 0, 3.0],
    startFwd: [0, 0, -1],
    sealRoomId: -1,
    sealPos: null,
    sealMaxHp: 0,
    portalRoomId: 1,
    portalPos: [0, 0, -116.0], // Far -Z Escher face -> after boss dies, transforms into Containment Landing Portal!
    enemies,
    pickups,
    wallEyes,
    tendrils,
    boss
  };
}

// ==================== EXACT ANALYTICAL SDF FOR ANY GENERATED 3D TREE-MAZE ====================
function sdBox(px, py, pz, bx, by, bz) {
  const qx = Math.abs(px) - bx;
  const qy = Math.abs(py) - by;
  const qz = Math.abs(pz) - bz;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, Math.max(qy, qz)), 0);
}

function sdOctTube(px, py, pz, axis, r, halfL) {
  let a, b, l;
  if (axis === 'x') { a = Math.abs(py); b = Math.abs(pz); l = Math.abs(px) - halfL; }
  else if (axis === 'y') { a = Math.abs(px); b = Math.abs(pz); l = Math.abs(py) - halfL; }
  else { a = Math.abs(px); b = Math.abs(py); l = Math.abs(pz) - halfL; }
  const oct = Math.max(a, Math.max(b, (a + b) * 0.70710678)) - r;
  return Math.hypot(Math.max(oct, 0), Math.max(l, 0)) + Math.min(Math.max(oct, l), 0);
}

/**
 * Exact analytical signed distance to solid walls inside ANY generated Area 51 3D tree-maze.
 * Positive inside flyable rooms/tunnels (including static anomaly cavities), negative inside solid walls/rock.
 */
export function evalTreeMazeSDF(maze, p) {
  const x = p[0], y = p[1], z = p[2];
  let cav = 1e9;
  for (let i = 0; i < maze.rooms.length; i++) {
    const rm = maze.rooms[i];
    const d = sdBox(x - rm.pos[0], y - rm.pos[1], z - rm.pos[2], rm.half[0], rm.half[1], rm.half[2]);
    if (d < cav) cav = d;
  }
  for (let i = 0; i < maze.tunnels.length; i++) {
    const t = maze.tunnels[i];
    const d = sdOctTube(x - t.pos[0], y - t.pos[1], z - t.pos[2], t.axis, t.radius, t.halfLen);
    if (d < cav) cav = d;
  }
  const an = maze.anomaly;
  if (an && an.type !== 'none') {
    if (an.type === 'five_corner') {
      if (an.closingTunnel) {
        const ct = an.closingTunnel;
        const d = sdOctTube(x - ct.pos[0], y - ct.pos[1], z - ct.pos[2], ct.axis, ct.radius, ct.halfLen);
        if (d < cav) cav = d;
      }
      if (an.bay5Room) {
        const br = an.bay5Room;
        const d = sdBox(x - br.pos[0], y - br.pos[1], z - br.pos[2], br.half[0], br.half[1], br.half[2]);
        if (d < cav) cav = d;
      }
      if (an.bay5Tunnel) {
        const bt = an.bay5Tunnel;
        const d = sdOctTube(x - bt.pos[0], y - bt.pos[1], z - bt.pos[2], bt.axis, bt.radius, bt.halfLen);
        if (d < cav) cav = d;
      }
    } else if (an.type === 'monolith_portal' && an.vaultPos && an.vaultHalf) {
      const d = sdBox(x - an.vaultPos[0], y - an.vaultPos[1], z - an.vaultPos[2], an.vaultHalf[0], an.vaultHalf[1], an.vaultHalf[2]);
      if (d < cav) cav = d;
    } else if (an.type === 'klein_corridor' && an.corridorPos) {
      const d = sdOctTube(x - an.corridorPos[0], y - an.corridorPos[1], z - an.corridorPos[2], 'z', an.corridorRadius || 6.2, (an.corridorHalfLen || 48) + 14.0);
      if (d < cav) cav = d;
    }
  }
  return -cav;
}

export function evalTreeMazeNormal(maze, p) {
  const e = 0.08;
  const dx = evalTreeMazeSDF(maze, [p[0] + e, p[1], p[2]]) - evalTreeMazeSDF(maze, [p[0] - e, p[1], p[2]]);
  const dy = evalTreeMazeSDF(maze, [p[0], p[1] + e, p[2]]) - evalTreeMazeSDF(maze, [p[0], p[1] - e, p[2]]);
  const dz = evalTreeMazeSDF(maze, [p[0], p[1], p[2] + e]) - evalTreeMazeSDF(maze, [p[0], p[1], p[2] - e]);
  const l = Math.hypot(dx, dy, dz) || 1;
  return [dx / l, dy / l, dz / l];
}

export function resolveTreeMazeCollision(maze, pos, vel, dt, shipRadius = 1.45) {
  const nextPos = [pos[0] + vel[0] * dt, pos[1] + vel[1] * dt, pos[2] + vel[2] * dt];
  const dWall = evalTreeMazeSDF(maze, nextPos);
  if (dWall >= shipRadius) {
    return { pos: nextPos, vel, hitWall: false, impactSpeed: 0 };
  }
  const n = evalTreeMazeNormal(maze, nextPos);
  const pen = shipRadius - dWall;
  const pushed = [
    nextPos[0] + n[0] * (pen + 0.02),
    nextPos[1] + n[1] * (pen + 0.02),
    nextPos[2] + n[2] * (pen + 0.02)
  ];
  const vn = vel[0] * n[0] + vel[1] * n[1] + vel[2] * n[2];
  let outVel = vel;
  let impactSpeed = 0;
  if (vn < 0) {
    impactSpeed = Math.abs(vn);
    outVel = [
      vel[0] - n[0] * vn * 1.35,
      vel[1] - n[1] * vn * 1.35,
      vel[2] - n[2] * vn * 1.35
    ];
  }
  return { pos: pushed, vel: outVel, hitWall: true, impactSpeed };
}
