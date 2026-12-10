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
    name: 'STRATUM I // SECTOR S-4 COLD STORAGE',
    subtitle: 'Razor-sharp black-site titanium shafts. Shatter the Security Seal to ignite the Floor 1 Warp Portal.',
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

  const addRoom = (gx, gy, gz, role = 'normal', depth = 0, parentId = -1) => {
    const id = rooms.length;
    const isPortal = role === 'portal';
    const isSeal = role === 'seal';
    const isStart = role === 'start';
    const hx = isPortal ? 12.0 : (isSeal ? 11.2 : (isStart ? 9.5 : (9.2 + rng() * 2.2)));
    const hy = isPortal ? 10.5 : (isSeal ? 9.6 : (isStart ? 7.8 : (8.0 + rng() * 2.0)));
    const hz = isPortal ? 12.0 : (isSeal ? 11.2 : (isStart ? 9.5 : (9.2 + rng() * 2.2)));
    const room = {
      id,
      gx,
      gy,
      gz,
      pos: [gx * MAZE_CELL_SIZE, gy * MAZE_CELL_SIZE, gz * MAZE_CELL_SIZE],
      half: [hx, hy, hz],
      role,
      depth,
      parentId,
      portals: { px: false, nx: false, py: false, ny: false, pz: false, nz: false },
      hasPillars: !isStart && (theme.floor >= 2 || rng() < 0.55),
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
    const r = dir.axis === 'y' ? 5.6 : 5.1;
    const mid = [
      (a.pos[0] + b.pos[0]) * 0.5,
      (a.pos[1] + b.pos[1]) * 0.5,
      (a.pos[2] + b.pos[2]) * 0.5
    ];
    // Length spans cleanly from wall to wall with slight overlap for watertight SDF union
    const span = MAZE_CELL_SIZE;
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
  cur.half = [12.0, 10.5, 12.0];
  const portalRoom = cur;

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
    sealRoom.half = [11.2, 9.6, 11.2];
  }
  const cacheRooms = rooms.filter((r) => r.role === 'cache');

  // 4. Populate Procedural Enemies across non-start rooms
  const enemies = [];
  const spawnCandidates = rooms.filter((r) => r.id !== startRoom.id);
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
    else type = i === 0 ? 1 : 2; // Floor 3: mostly Diablo Horned Abyssal Sentinels!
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

  const sealPos = [sealRoom.pos[0], sealRoom.pos[1], sealRoom.pos[2]];
  const portalPos = [portalRoom.pos[0], portalRoom.pos[1], portalRoom.pos[2]];

  return {
    floor: theme.floor,
    seed: floorSeed,
    theme,
    isBossFloor: false,
    rooms,
    tunnels,
    startPos: [startRoom.pos[0], startRoom.pos[1], startRoom.pos[2] + 3.0],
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
  // Floor 4: Gothic Entry Vestibule (0,0,0) -> Short Portal Tunnel -> Colossal Abyssal Sanctum (0,0,-42)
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
    pos: [0, 0, -48],
    half: [28.0, 24.0, 32.0],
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
    pos: [0, 0, -13],
    radius: 6.2,
    halfLen: 9.0,
    hasTurbine: false
  };

  const enemies = [
    { id: 0, pos: [-14, 5, -44], home: [-14, 5, -44], hp: 80, maxHp: 80, type: 2, r: 2.0, alive: true, fireT: 2.2, hitT: 0, phase: 0.7 },
    { id: 1, pos: [ 14, -4, -46], home: [ 14, -4, -46], hp: 80, maxHp: 80, type: 2, r: 2.0, alive: true, fireT: 2.8, hitT: 0, phase: 2.3 },
    { id: 2, pos: [  0, 10, -34], home: [  0, 10, -34], hp: 80, maxHp: 80, type: 2, r: 2.0, alive: true, fireT: 3.1, hitT: 0, phase: 4.1 }
  ];

  // Two side Element-115 Recharge Caches inside the Boss Sanctum so the player can recover mid-fight!
  const pickups = [
    { id: 0, pos: [-18, -6, -32], collected: false, shieldRestore: 50, orbsGrant: 5 },
    { id: 1, pos: [ 18, -6, -32], collected: false, shieldRestore: 50, orbsGrant: 5 }
  ];

  const wallEyes = [
    { pos: [-26.5,  8, -34], radius: 2.6, phase: 0.4 },
    { pos: [ 26.5,  8, -34], radius: 2.6, phase: 1.9 },
    { pos: [-26.5, -5, -54], radius: 3.1, phase: 3.2 },
    { pos: [ 26.5, -5, -54], radius: 3.1, phase: 4.7 },
    { pos: [ -12,  22.5, -46], radius: 2.8, phase: 2.6 },
    { pos: [  12,  22.5, -46], radius: 2.8, phase: 5.1 }
  ];

  const tendrils = [
    { start: [-26, 22, -32], mid: [-18, 8, -38], end: [-26, -16, -42], radius: 0.55, phase: 0.2 },
    { start: [ 26, 22, -32], mid: [ 18, 8, -38], end: [ 26, -16, -42], radius: 0.55, phase: 1.7 },
    { start: [-26, 20, -60], mid: [-19, 4, -56], end: [-26, -18, -52], radius: 0.62, phase: 3.1 },
    { start: [ 26, 20, -60], mid: [ 19, 4, -56], end: [ 26, -18, -52], radius: 0.62, phase: 4.6 }
  ];

  const boss = {
    name: 'ARCHON MALAKOR // LIVING CORE WARDEN',
    pos: [0, 2.0, -56.0],
    home: [0, 2.0, -56.0],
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
    rooms: [vest, sanctum],
    tunnels: [tunnel],
    startPos: [0, 0, 3.0],
    startFwd: [0, 0, -1],
    sealRoomId: -1,
    sealPos: null,
    sealMaxHp: 0,
    portalRoomId: 1,
    portalPos: [0, 0, -72.0], // Colossal Living Core Portal -> after boss dies, transforms into Containment Landing Portal!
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
 * Positive inside flyable rooms/tunnels, negative inside solid walls/rock.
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
