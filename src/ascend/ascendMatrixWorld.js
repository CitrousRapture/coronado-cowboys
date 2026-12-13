// Pure-JS Infinite Matrix Cityscape & 3rd-Person Arcade Flight Engine
// Zero DOM, browser, or WebGL dependencies so Node tests can import it directly.

export const CHUNK_SIZE = 96;
export const DEFAULT_SEED = 1999;
export const AVENUE_HALF_WIDTH = 14;

export const FLIGHT_CONFIG = Object.freeze({
  baseSpeed: 46,
  boostSpeed: 88,
  brakeSpeed: 22,
  accelRate: 64,
  turnRate: 1.55,
  brakeTurnMult: 1.38,
  pitchRate: 1.28,
  maxPitch: 0.78,
  maxBank: 0.82,
  playerRadius: 2.3,
  minAltitude: 3.4,
  maxAltitude: 148,
  maxBoost: 100,
  boostDrainPerSec: 28,
  boostRegenPerSec: 15,
  maxShield: 100,
  shieldRegenDelay: 4.5,
  shieldRegenPerSec: 5.5,
  barrelRollDuration: 0.56,
  barrelRollCooldown: 0.25,
  deflectRadius: 6.2,
  laserCooldown: 0.11,
  laserSpeed: 225,
  laserDamage: 24,
  laserLife: 1.75,
  maxLocks: 4,
  lockInterval: 0.13,
  lockRangeMin: 10,
  lockRangeMax: 220,
  lockConeDot: 0.78,
  missileSpeed: 142,
  missileTurnRate: 6.4,
  missileDamage: 72,
  missileLife: 3.8,
  peelSpeed: 84,
  peelMaxRadius: 290,
  morphDuration: 0.44
});

export const CRAFT_FORM_ORDER = Object.freeze(['saucer', 'f14', 'arwing']);

export const CRAFT_FORMS = Object.freeze({
  saucer: Object.freeze({
    key: 'saucer',
    label: 'S-4 SAUCER',
    title: 'S-4 SPORT MODEL: 3D ARCADE FLIGHT',
    thrusterStyle: 'gravitic',
    muzzleX: 1.05,
    muzzleY: -0.32,
    muzzleZ: 2.2
  }),
  f14: Object.freeze({
    key: 'f14',
    label: 'F-14A TOMCAT',
    title: 'F-14A TOMCAT: SWING-WING INTERCEPTOR',
    thrusterStyle: 'twin_burner',
    muzzleX: 0.65,
    muzzleY: -0.22,
    muzzleZ: 3.1
  }),
  arwing: Object.freeze({
    key: 'arwing',
    label: 'ARWING',
    title: 'ARWING: G-DIFFUSER STARFIGHTER',
    thrusterStyle: 'tri_ion',
    muzzleX: 1.65,
    muzzleY: -0.18,
    muzzleZ: 2.4
  })
});

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashChunkSeed(cx, cz, seed = DEFAULT_SEED) {
  let h = (seed | 0) ^ 0x9E3779B9;
  h = Math.imul(h ^ (cx | 0), 0x85EBCA6B);
  h = (h ^ (h >>> 13)) | 0;
  h = Math.imul(h ^ (cz | 0), 0xC2B2AE35);
  h = (h ^ (h >>> 16)) | 0;
  h = Math.imul(h ^ ((cx << 7) - (cz << 3)), 0x27D4EB2D);
  return (h ^ (h >>> 15)) >>> 0;
}

export function chunkKey(cx, cz) {
  return `${cx},${cz}`;
}

export function worldToChunk(x, z) {
  return {
    cx: Math.round(x / CHUNK_SIZE),
    cz: Math.round(z / CHUNK_SIZE)
  };
}

export function forwardFromYawPitch(yaw, pitch) {
  const cp = Math.cos(pitch);
  return {
    x: -Math.sin(yaw) * cp,
    y: Math.sin(pitch),
    z: -Math.cos(yaw) * cp
  };
}

export function rightFromYaw(yaw) {
  return {
    x: Math.cos(yaw),
    y: 0,
    z: -Math.sin(yaw)
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function normalize3(x, y, z) {
  const len = Math.hypot(x, y, z) || 1;
  return { x: x / len, y: y / len, z: z / len };
}

function isMegaSpireChunk(cx, cz) {
  if (cx === 0 && cz === 0) return false;
  if (cx === 0 && cz === -2) return true;
  const mod = (((cx * 3 + cz * 5) % 4) + 4) % 4;
  return mod === 0;
}

export function generateCityChunk(cx, cz, seed = DEFAULT_SEED) {
  const rng = mulberry32(hashChunkSeed(cx, cz, seed));
  const ox = cx * CHUNK_SIZE;
  const oz = cz * CHUNK_SIZE;
  const isMegaSpire = isMegaSpireChunk(cx, cz);

  const buildings = [];
  const skybridges = [];
  const highways = [];
  const boostRings = [];
  const streetProps = [];
  const colliders = [];

  const megaQuadIdx = isMegaSpire ? Math.floor(rng() * 4) : -1;

  // 4 Quadrants around the clear 28-unit cross avenues (|x - ox| <= 14, |z - oz| <= 14)
  const quads = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1]
  ];

  for (let qi = 0; qi < quads.length; qi++) {
    const [sx, sz] = quads[qi];
    const quadIsSpire = isMegaSpire && qi === megaQuadIdx;

    if (quadIsSpire) {
      const w = 22 + rng() * 5;
      const d = 22 + rng() * 5;
      const h = 104 + rng() * 36;
      const bx = ox + sx * (AVENUE_HALF_WIDTH + 4 + w * 0.5);
      const bz = oz + sz * (AVENUE_HALF_WIDTH + 4 + d * 0.5);
      const sh = 18 + rng() * 14;
      const sw = w * 0.62;
      const sd = d * 0.62;
      const spireH = 16 + rng() * 12;

      const b = {
        x: bx,
        z: bz,
        w,
        d,
        h,
        baseH: 4.5,
        isMegaSpire: true,
        setback: { w: sw, d: sd, h: sh },
        penthouse: { ox: 0, oz: 0, w: sw * 0.55, d: sd * 0.55, h: 5.5 },
        antenna: { h: spireH, width: 0.72 },
        spireRings: [
          { y: h * 0.58, radius: Math.max(w, d) * 0.78 },
          { y: h * 0.78, radius: Math.max(w, d) * 0.92 },
          { y: h + sh * 0.45, radius: Math.max(w, d) * 0.64 }
        ]
      };
      buildings.push(b);
      colliders.push({
        minX: bx - w * 0.5,
        maxX: bx + w * 0.5,
        minY: 0,
        maxY: h,
        minZ: bz - d * 0.5,
        maxZ: bz + d * 0.5,
        kind: 'megaspire'
      });
      colliders.push({
        minX: bx - sw * 0.5,
        maxX: bx + sw * 0.5,
        minY: h,
        maxY: h + sh + 5.5,
        minZ: bz - sd * 0.5,
        maxZ: bz + sd * 0.5,
        kind: 'megaspire_top'
      });
      continue;
    }

    // Primary corner skyscraper framing the avenue
    const w1 = 13.5 + rng() * 5.5;
    const d1 = 13.5 + rng() * 5.5;
    const h1 = (isMegaSpire ? 48 : 30) + rng() * (isMegaSpire ? 52 : 48);
    const bx1 = ox + sx * (AVENUE_HALF_WIDTH + 2.2 + w1 * 0.5);
    const bz1 = oz + sz * (AVENUE_HALF_WIDTH + 2.2 + d1 * 0.5);
    const hasSetback1 = h1 > 34 && rng() > 0.25;
    const sb1 = hasSetback1
      ? { w: w1 * (0.58 + rng() * 0.16), d: d1 * (0.58 + rng() * 0.16), h: 7 + rng() * 14 }
      : null;
    const topY1 = h1 + (sb1 ? sb1.h : 0);
    const ant1 = rng() > 0.38 ? { h: 7 + rng() * 14, width: 0.44 } : null;

    buildings.push({
      x: bx1,
      z: bz1,
      w: w1,
      d: d1,
      h: h1,
      baseH: 3.4,
      isMegaSpire: false,
      setback: sb1,
      penthouse: {
        ox: (rng() - 0.5) * w1 * 0.18,
        oz: (rng() - 0.5) * d1 * 0.18,
        w: w1 * 0.34,
        d: d1 * 0.34,
        h: 2.8
      },
      antenna: ant1,
      spireRings: null
    });

    colliders.push({
      minX: bx1 - w1 * 0.5,
      maxX: bx1 + w1 * 0.5,
      minY: 0,
      maxY: h1,
      minZ: bz1 - d1 * 0.5,
      maxZ: bz1 + d1 * 0.5,
      kind: 'building'
    });
    if (sb1) {
      colliders.push({
        minX: bx1 - sb1.w * 0.5,
        maxX: bx1 + sb1.w * 0.5,
        minY: h1,
        maxY: topY1 + 2.8,
        minZ: bz1 - sb1.d * 0.5,
        maxZ: bz1 + sb1.d * 0.5,
        kind: 'building_setback'
      });
    }

    // Secondary outer-quadrant tower for dense skyline parallax
    const w2 = 11.5 + rng() * 5.0;
    const d2 = 11.5 + rng() * 5.0;
    const h2 = 24 + rng() * 54;
    const bx2 = ox + sx * (38.0 + (rng() - 0.5) * 3.0);
    const bz2 = oz + sz * (38.0 + (rng() - 0.5) * 3.0);
    const hasSetback2 = h2 > 38 && rng() > 0.4;
    const sb2 = hasSetback2
      ? { w: w2 * 0.62, d: d2 * 0.62, h: 6 + rng() * 10 }
      : null;

    buildings.push({
      x: bx2,
      z: bz2,
      w: w2,
      d: d2,
      h: h2,
      baseH: 3.0,
      isMegaSpire: false,
      setback: sb2,
      penthouse: { ox: 0, oz: 0, w: w2 * 0.32, d: d2 * 0.32, h: 2.4 },
      antenna: rng() > 0.5 ? { h: 6 + rng() * 10, width: 0.38 } : null,
      spireRings: null
    });

    colliders.push({
      minX: bx2 - w2 * 0.5,
      maxX: bx2 + w2 * 0.5,
      minY: 0,
      maxY: h2 + (sb2 ? sb2.h : 0),
      minZ: bz2 - d2 * 0.5,
      maxZ: bz2 + d2 * 0.5,
      kind: 'building'
    });
  }

  // Elevated Skybridges spanning across the Z or X avenue high enough to fly cleanly under or over
  const numBridges = rng() > 0.22 ? 2 : 1;
  for (let bi = 0; bi < numBridges; bi++) {
    const alongX = bi === 0 ? rng() > 0.35 : rng() > 0.65;
    const y = 26 + rng() * 24;
    const thickness = 3.6;
    const depth = 5.0;
    const span = AVENUE_HALF_WIDTH * 2 + 5.0;
    const offset = (bi === 0 ? -24 : 24) + (rng() - 0.5) * 8;
    const bridge = alongX
      ? { x: ox, y, z: oz + offset, w: span, h: thickness, d: depth, axis: 'x' }
      : { x: ox + offset, y, z: oz, w: depth, h: thickness, d: span, axis: 'z' };
    skybridges.push(bridge);
    colliders.push({
      minX: bridge.x - bridge.w * 0.5,
      maxX: bridge.x + bridge.w * 0.5,
      minY: bridge.y - bridge.h * 0.5,
      maxY: bridge.y + bridge.h * 0.5,
      minZ: bridge.z - bridge.d * 0.5,
      maxZ: bridge.z + bridge.d * 0.5,
      kind: 'skybridge'
    });
  }

  // Elevated Side-Expressway Highway along one avenue edge (keeps central 20-unit flight lane open!)
  if (rng() > 0.32) {
    const side = rng() > 0.5 ? 1 : -1;
    const alongZ = rng() > 0.4;
    const y = 9.5;
    const deckW = 4.6;
    const deckH = 1.1;
    const hw = alongZ
      ? { x: ox + side * 12.2, y, z: oz, w: deckW, h: deckH, d: CHUNK_SIZE, axis: 'z' }
      : { x: ox, y, z: oz + side * 12.2, w: CHUNK_SIZE, h: deckH, d: deckW, axis: 'x' };
    highways.push(hw);
    colliders.push({
      minX: hw.x - hw.w * 0.5,
      maxX: hw.x + hw.w * 0.5,
      minY: hw.y - hw.h * 0.5,
      maxY: hw.y + hw.h * 0.5,
      minZ: hw.z - hw.d * 0.5,
      maxZ: hw.z + hw.d * 0.5,
      kind: 'highway'
    });
  }

  // Floating Glowing Boost Rings along open avenues
  const ringCount = isMegaSpire ? 2 : 1;
  for (let ri = 0; ri < ringCount; ri++) {
    const alongZ = ri === 0 ? true : false;
    const jitter = (rng() - 0.5) * 6.5;
    const rx = alongZ ? ox + jitter : ox + (rng() > 0.5 ? 24 : -24);
    const rz = alongZ ? oz + (ri === 0 ? -12 + (rng() - 0.5) * 20 : 22) : oz + jitter;
    const ry = cx === 0 && cz === 0 ? 18.0 : 15.0 + rng() * 20.0;
    boostRings.push({
      id: `ring:${cx},${cz}:${ri}`,
      x: cx === 0 && cz === 0 ? ox : rx,
      y: ry,
      z: cx === 0 && cz === 0 ? oz - 28 : rz,
      radius: 6.4,
      axis: alongZ ? 'z' : 'x'
    });
  }

  // Streetlamps & boxy vans tucked along avenue curbs for ground-level speed parallax
  for (const side of [-1, 1]) {
    for (let k = -1; k <= 1; k++) {
      streetProps.push({
        kind: 'lamp',
        x: ox + side * 12.4,
        z: oz + k * 28,
        side
      });
    }
  }
  if (rng() > 0.35) {
    streetProps.push({
      kind: 'van',
      x: ox + (rng() > 0.5 ? 7.6 : -7.6),
      z: oz + (rng() - 0.5) * 52
    });
  }

  return {
    cx,
    cz,
    key: chunkKey(cx, cz),
    ox,
    oz,
    isMegaSpire,
    buildings,
    skybridges,
    highways,
    boostRings,
    streetProps,
    colliders
  };
}

export function createAscendWorldState(options = {}) {
  const seed = options.seed ?? DEFAULT_SEED;
  const streamRadiusX = options.streamRadiusX ?? 2;
  const streamRadiusZ = options.streamRadiusZ ?? 2;

  const state = {
    seed,
    time: 0,
    streamRadiusX,
    streamRadiusZ,
    nextEntityId: 1,
    chunks: new Map(),
    currentChunk: { cx: 0, cz: 0 },
    totalChunksGenerated: 0,
    player: {
      x: 0,
      y: 18,
      z: 18,
      vx: 0,
      vy: 0,
      vz: -FLIGHT_CONFIG.baseSpeed,
      yaw: 0,
      pitch: 0,
      bank: 0,
      speed: FLIGHT_CONFIG.baseSpeed,
      boostEnergy: FLIGHT_CONFIG.maxBoost,
      boostSurgeTimer: 0,
      isBoosting: false,
      isBraking: false,
      shield: FLIGHT_CONFIG.maxShield,
      maxShield: FLIGHT_CONFIG.maxShield,
      timeSinceDamage: 10,
      hitInvuln: 0,
      collisionFlash: 0,
      barrelRollTimer: 0,
      barrelRollCooldown: 0,
      barrelRollDir: 1,
      barrelRollAngle: 0,
      isDeflecting: false,
      laserCooldown: 0,
      muzzleSide: 1,
      lockAcquireTimer: 0,
      wasLockHolding: false,
      craftForm: 'saucer',
      prevCraftForm: 'saucer',
      morphActive: false,
      morphProgress: 1,
      morphSeed: 1,
      wingSweep: 0.28
    },
    score: 0,
    combo: 1,
    comboTimer: 0,
    kills: 0,
    carriersDestroyed: 0,
    ringsCleared: 0,
    deflectCount: 0,
    peel: {
      active: false,
      radius: 0,
      origin: [0, 18, 18]
    },
    ringCooldowns: new Map(),
    lockedTargets: [],
    drones: [],
    carriers: [],
    lasers: [],
    missiles: [],
    enemyBolts: [],
    explosions: [],
    events: []
  };

  updateActiveChunks(state);
  // Seed initial action right down the starting avenue so the scene starts alive
  spawnDroneSquadron(state, 0, 20, -64, 3);
  spawnCarrierWave(state, { distance: 138, altitude: 42, withEscort: true });
  return state;
}

export function spawnDroneSquadron(state, cx, cy, cz, count = 3) {
  if (state.drones.length >= 16) return [];
  const spawned = [];
  for (let i = 0; i < count; i++) {
    const spread = (i - (count - 1) * 0.5) * 9.5;
    const drone = {
      id: `drone:${state.nextEntityId++}`,
      x: cx + spread,
      y: clamp(cy + (i % 2 === 0 ? 1.8 : -2.2), 10, 88),
      z: cz - Math.abs(spread) * 0.5,
      homeX: cx + spread,
      homeY: clamp(cy, 12, 85),
      homeZ: cz,
      vx: 0,
      vy: 0,
      vz: 16,
      yaw: Math.PI,
      hp: 40,
      maxHp: 40,
      radius: 2.6,
      phase: (state.nextEntityId * 1.37) % (Math.PI * 2),
      fireTimer: 1.1 + (i * 0.45),
      hitFlash: 0,
      alive: true
    };
    state.drones.push(drone);
    spawned.push(drone);
  }
  return spawned;
}

export function spawnCarrierWave(state, options = {}) {
  const fwd = forwardFromYawPitch(state.player.yaw, 0);
  const dist = options.distance ?? 145;
  const alt = options.altitude ?? clamp(state.player.y + 18, 36, 72);
  const px = state.player.x + fwd.x * dist;
  const pz = state.player.z + fwd.z * dist;

  // Snap carrier onto the nearest open avenue X or Z coordinate so it cruises above the canyon
  const nearChunk = worldToChunk(px, pz);
  const cx = Math.abs(fwd.z) >= Math.abs(fwd.x) ? nearChunk.cx * CHUNK_SIZE : px;
  const cz = Math.abs(fwd.x) > Math.abs(fwd.z) ? nearChunk.cz * CHUNK_SIZE : pz;

  const carrierId = `carrier:${state.nextEntityId++}`;
  const coreOffsets = [
    { lx: -8.6, ly: -1.8, lz: 8.5 },
    { lx: 8.6, ly: -1.8, lz: 8.5 },
    { lx: -8.6, ly: 2.2, lz: -8.5 },
    { lx: 8.6, ly: 2.2, lz: -8.5 }
  ];
  const carrier = {
    id: carrierId,
    x: cx,
    y: alt,
    z: cz,
    vx: fwd.x * 11,
    vy: 0,
    vz: fwd.z * 11,
    yaw: state.player.yaw,
    w: 18,
    h: 10.5,
    d: 36,
    fireTimer: 1.6,
    alive: true,
    cores: coreOffsets.map((off, idx) => ({
      id: `${carrierId}:core:${idx}`,
      index: idx,
      lx: off.lx,
      ly: off.ly,
      lz: off.lz,
      x: cx + off.lx,
      y: alt + off.ly,
      z: cz + off.lz,
      hp: 80,
      maxHp: 80,
      radius: 3.4,
      hitFlash: 0,
      alive: true
    }))
  };

  syncCarrierCoreWorldPositions(carrier);
  state.carriers.push(carrier);
  // Keep at most 3 active carriers at once
  if (state.carriers.length > 3) {
    state.carriers.shift();
  }

  if (options.withEscort !== false) {
    spawnDroneSquadron(state, cx, alt - 10, cz + (fwd.z < 0 ? 22 : -22), 3);
  }
  return carrier;
}

export function syncCarrierCoreWorldPositions(carrier) {
  const cy = Math.cos(carrier.yaw);
  const sy = Math.sin(carrier.yaw);
  for (const core of carrier.cores) {
    core.x = carrier.x + core.lx * cy + core.lz * sy;
    core.y = carrier.y + core.ly;
    core.z = carrier.z - core.lx * sy + core.lz * cy;
  }
}

export function updateActiveChunks(state) {
  const { cx, cz } = worldToChunk(state.player.x, state.player.z);
  state.currentChunk = { cx, cz };

  const needed = new Set();
  const added = [];
  const removed = [];

  for (let dz = -state.streamRadiusZ; dz <= state.streamRadiusZ; dz++) {
    for (let dx = -state.streamRadiusX; dx <= state.streamRadiusX; dx++) {
      const ncx = cx + dx;
      const ncz = cz + dz;
      const key = chunkKey(ncx, ncz);
      needed.add(key);
      if (!state.chunks.has(key)) {
        const chunk = generateCityChunk(ncx, ncz, state.seed);
        state.chunks.set(key, chunk);
        state.totalChunksGenerated++;
        added.push(chunk);

        // Dynamically populate distant newly-streamed chunks with patrolling drones
        if ((Math.abs(dx) >= 2 || Math.abs(dz) >= 2) && state.drones.length < 12) {
          const rng = mulberry32(hashChunkSeed(ncx, ncz, state.seed ^ 0x51A7));
          if (rng() > 0.45) {
            spawnDroneSquadron(state, chunk.ox, 16 + rng() * 24, chunk.oz, 2 + (rng() > 0.65 ? 1 : 0));
          }
          if (chunk.isMegaSpire && state.carriers.length < 2 && rng() > 0.55) {
            spawnCarrierWave(state, { distance: 150, altitude: 48, withEscort: false });
          }
        }
      }
    }
  }

  for (const [key, chunk] of state.chunks.entries()) {
    if (!needed.has(key)) {
      state.chunks.delete(key);
      removed.push(chunk);
    }
  }

  return { added, removed, currentChunk: { cx, cz } };
}

export function resolveCityCollision(state, radius = FLIGHT_CONFIG.playerRadius) {
  const p = state.player;
  let collided = false;
  let bestNormal = [0, 0, 0];
  let bestKind = null;
  let maxPen = 0;

  // Ground deck bounce
  if (p.y < FLIGHT_CONFIG.minAltitude) {
    const pen = FLIGHT_CONFIG.minAltitude - p.y;
    p.y = FLIGHT_CONFIG.minAltitude;
    if (p.vy < 0) p.vy = Math.abs(p.vy) * 0.45 + 6.0;
    if (p.pitch < 0) p.pitch = Math.max(0.06, -p.pitch * 0.35);
    collided = true;
    bestNormal = [0, 1, 0];
    bestKind = 'ground';
    maxPen = pen;
  }

  // Soft ceiling
  if (p.y > FLIGHT_CONFIG.maxAltitude) {
    p.y = FLIGHT_CONFIG.maxAltitude;
    if (p.vy > 0) p.vy = 0;
    if (p.pitch > 0) p.pitch *= 0.5;
  }

  const { cx, cz } = worldToChunk(p.x, p.z);
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      const chunk = state.chunks.get(chunkKey(cx + dx, cz + dz));
      if (!chunk) continue;

      for (const box of chunk.colliders) {
        const closestX = clamp(p.x, box.minX, box.maxX);
        const closestY = clamp(p.y, box.minY, box.maxY);
        const closestZ = clamp(p.z, box.minZ, box.maxZ);

        const diffX = p.x - closestX;
        const diffY = p.y - closestY;
        const diffZ = p.z - closestZ;
        const distSq = diffX * diffX + diffY * diffY + diffZ * diffZ;

        if (distSq < radius * radius) {
          let nx = 0, ny = 0, nz = 0, pen = 0;
          if (distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            nx = diffX / dist;
            ny = diffY / dist;
            nz = diffZ / dist;
            pen = radius - dist;
          } else {
            // Craft center is inside box: push out along nearest face
            const penMinX = Math.abs(p.x - box.minX);
            const penMaxX = Math.abs(box.maxX - p.x);
            const penMinY = Math.abs(p.y - box.minY);
            const penMaxY = Math.abs(box.maxY - p.y);
            const penMinZ = Math.abs(p.z - box.minZ);
            const penMaxZ = Math.abs(box.maxZ - p.z);
            const minFace = Math.min(penMinX, penMaxX, penMinY, penMaxY, penMinZ, penMaxZ);
            if (minFace === penMinX) { nx = -1; pen = penMinX + radius; }
            else if (minFace === penMaxX) { nx = 1; pen = penMaxX + radius; }
            else if (minFace === penMinY) { ny = -1; pen = penMinY + radius; }
            else if (minFace === penMaxY) { ny = 1; pen = penMaxY + radius; }
            else if (minFace === penMinZ) { nz = -1; pen = penMinZ + radius; }
            else { nz = 1; pen = penMaxZ + radius; }
          }

          // Push craft cleanly outside AABB
          p.x += nx * (pen + 0.08);
          p.y = Math.max(FLIGHT_CONFIG.minAltitude, p.y + ny * (pen + 0.08));
          p.z += nz * (pen + 0.08);

          // Glancing velocity deflection (preserve tangential flight speed)
          const vn = p.vx * nx + p.vy * ny + p.vz * nz;
          if (vn < 0) {
            const bounce = 1.42;
            p.vx -= bounce * vn * nx;
            p.vy -= bounce * vn * ny;
            p.vz -= bounce * vn * nz;
            // Nudge yaw smoothly toward deflected horizontal vector
            const hLen = Math.hypot(p.vx, p.vz);
            if (hLen > 4) {
              const targetYaw = Math.atan2(-p.vx, -p.vz);
              let dYaw = targetYaw - p.yaw;
              while (dYaw > Math.PI) dYaw -= Math.PI * 2;
              while (dYaw < -Math.PI) dYaw += Math.PI * 2;
              p.yaw += dYaw * 0.38;
            }
          }

          collided = true;
          if (pen >= maxPen) {
            maxPen = pen;
            bestNormal = [nx, ny, nz];
            bestKind = box.kind;
          }
        }
      }
    }
  }

  if (collided && bestKind !== 'ground' && p.hitInvuln <= 0) {
    p.collisionFlash = 0.35;
    p.hitInvuln = 0.4;
    if (!p.isDeflecting) {
      p.shield = Math.max(8, p.shield - 7);
      p.timeSinceDamage = 0;
    }
    state.events.push({ type: 'collision', kind: bestKind, normal: bestNormal });
  }

  return { collided, normal: bestNormal, kind: bestKind, penetration: maxPen };
}

export function triggerBarrelRoll(state, dir = 1) {
  const p = state.player;
  if (p.barrelRollTimer > 0 || p.barrelRollCooldown > 0) return false;
  p.barrelRollDir = dir < 0 ? -1 : 1;
  p.barrelRollTimer = FLIGHT_CONFIG.barrelRollDuration;
  p.barrelRollCooldown = FLIGHT_CONFIG.barrelRollDuration + FLIGHT_CONFIG.barrelRollCooldown;
  p.isDeflecting = true;
  state.events.push({ type: 'barrel_roll', dir: p.barrelRollDir });
  return true;
}

export function triggerRealityPeel(state) {
  state.peel.active = true;
  state.peel.radius = 0;
  state.peel.origin = [state.player.x, state.player.y, state.player.z];
  state.events.push({ type: 'peel_wave' });
}

function getAllLockableTargets(state) {
  const list = [];
  for (const d of state.drones) {
    if (d.alive) {
      list.push({ targetId: d.id, kind: 'drone', x: d.x, y: d.y, z: d.z, radius: d.radius, ref: d });
    }
  }
  for (const c of state.carriers) {
    if (!c.alive) continue;
    for (const core of c.cores) {
      if (core.alive) {
        list.push({
          targetId: core.id,
          kind: 'carrier_core',
          carrierId: c.id,
          nodeIndex: core.index,
          x: core.x,
          y: core.y,
          z: core.z,
          radius: core.radius,
          ref: core,
          carrier: c
        });
      }
    }
  }
  return list;
}

function findTargetById(state, targetId) {
  for (const d of state.drones) {
    if (d.alive && d.id === targetId) return { kind: 'drone', x: d.x, y: d.y, z: d.z, radius: d.radius, ref: d };
  }
  for (const c of state.carriers) {
    if (!c.alive) continue;
    for (const core of c.cores) {
      if (core.alive && core.id === targetId) {
        return { kind: 'carrier_core', x: core.x, y: core.y, z: core.z, radius: core.radius, ref: core, carrier: c };
      }
    }
  }
  return null;
}

export function acquireLockTargets(state, immediateFill = false) {
  const p = state.player;
  const fwd = forwardFromYawPitch(p.yaw, p.pitch);
  const candidates = getAllLockableTargets(state);

  // Drop dead or out-of-cone existing locks
  state.lockedTargets = state.lockedTargets.filter((lt) => {
    const t = findTargetById(state, lt.targetId);
    if (!t) return false;
    const dx = t.x - p.x, dy = t.y - p.y, dz = t.z - p.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < FLIGHT_CONFIG.lockRangeMin || dist > FLIGHT_CONFIG.lockRangeMax) return false;
    const dot = (dx * fwd.x + dy * fwd.y + dz * fwd.z) / dist;
    return dot >= FLIGHT_CONFIG.lockConeDot - 0.08;
  });

  if (state.lockedTargets.length >= FLIGHT_CONFIG.maxLocks) return state.lockedTargets;

  const existing = new Set(state.lockedTargets.map((t) => t.targetId));
  const scored = [];
  for (const c of candidates) {
    if (existing.has(c.targetId)) continue;
    const dx = c.x - p.x, dy = c.y - p.y, dz = c.z - p.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < FLIGHT_CONFIG.lockRangeMin || dist > FLIGHT_CONFIG.lockRangeMax) continue;
    const dot = (dx * fwd.x + dy * fwd.y + dz * fwd.z) / dist;
    if (dot >= FLIGHT_CONFIG.lockConeDot) {
      scored.push({ candidate: c, score: dot * 2.0 - dist / FLIGHT_CONFIG.lockRangeMax });
    }
  }
  scored.sort((a, b) => b.score - a.score);

  const toAdd = immediateFill ? FLIGHT_CONFIG.maxLocks - state.lockedTargets.length : 1;
  for (let i = 0; i < Math.min(toAdd, scored.length); i++) {
    const c = scored[i].candidate;
    state.lockedTargets.push({
      targetId: c.targetId,
      kind: c.kind,
      carrierId: c.carrierId ?? null,
      nodeIndex: c.nodeIndex ?? -1
    });
    state.events.push({ type: 'lock_acquired', targetId: c.targetId });
  }
  return state.lockedTargets;
}

export function fireLockedMissiles(state) {
  if (state.lockedTargets.length === 0) {
    acquireLockTargets(state, true);
  }
  if (state.lockedTargets.length === 0) return [];

  const p = state.player;
  const fwd = forwardFromYawPitch(p.yaw, p.pitch);
  const right = rightFromYaw(p.yaw);
  const launched = [];
  const targets = state.lockedTargets.splice(0, FLIGHT_CONFIG.maxLocks);

  for (let i = 0; i < targets.length; i++) {
    const lt = targets[i];
    const side = i % 2 === 0 ? -1 : 1;
    const spreadOut = 18 + (i >> 1) * 10;
    const upKick = 6 + (i % 2) * 4;
    const m = {
      id: `missile:${state.nextEntityId++}`,
      targetId: lt.targetId,
      x: p.x + right.x * side * 2.4 + fwd.x * 2.0,
      y: p.y - 0.5,
      z: p.z + right.z * side * 2.4 + fwd.z * 2.0,
      vx: fwd.x * (p.speed + 24) + right.x * side * spreadOut,
      vy: fwd.y * (p.speed + 24) + upKick,
      vz: fwd.z * (p.speed + 24) + right.z * side * spreadOut,
      age: 0,
      life: FLIGHT_CONFIG.missileLife,
      trail: [],
      alive: true
    };
    state.missiles.push(m);
    launched.push(m);
  }
  state.events.push({ type: 'missile_salvo', count: launched.length });
  return launched;
}

export function setCraftForm(state, formKey) {
  if (!CRAFT_FORMS[formKey]) return false;
  const p = state.player;
  if (p.craftForm === formKey && !p.morphActive) return false;
  p.prevCraftForm = p.craftForm;
  p.craftForm = formKey;
  p.morphActive = true;
  p.morphProgress = 0;
  p.morphSeed = ((p.morphSeed * 1664525 + 1013904223) >>> 0) || 1;
  state.events.push({ type: 'craft_morph', from: p.prevCraftForm, to: formKey });
  return true;
}

export function cycleCraftForm(state, dir = 1) {
  const idx = CRAFT_FORM_ORDER.indexOf(state.player.craftForm);
  const step = dir < 0 ? -1 : 1;
  const nextIdx = (idx + step + CRAFT_FORM_ORDER.length) % CRAFT_FORM_ORDER.length;
  return setCraftForm(state, CRAFT_FORM_ORDER[nextIdx]);
}

function fireTwinLaser(state) {
  const p = state.player;
  const fwd = forwardFromYawPitch(p.yaw, p.pitch);
  const right = rightFromYaw(p.yaw);
  p.muzzleSide *= -1;
  const form = CRAFT_FORMS[p.craftForm] || CRAFT_FORMS.saucer;

  // Soft aim assist toward closest target inside narrow 6-degree reticle cone
  let aimX = fwd.x, aimY = fwd.y, aimZ = fwd.z;
  let bestDot = 0.992;
  for (const t of getAllLockableTargets(state)) {
    const dx = t.x - p.x, dy = t.y - p.y, dz = t.z - p.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 6 || dist > 230) continue;
    const dot = (dx * fwd.x + dy * fwd.y + dz * fwd.z) / dist;
    if (dot > bestDot) {
      bestDot = dot;
      aimX = dx / dist;
      aimY = dy / dist;
      aimZ = dz / dist;
    }
  }

  const sx = p.x + right.x * p.muzzleSide * form.muzzleX + fwd.x * form.muzzleZ;
  const sy = p.y + form.muzzleY + fwd.y * form.muzzleZ;
  const sz = p.z + right.z * p.muzzleSide * form.muzzleX + fwd.z * form.muzzleZ;

  const bolt = {
    id: `laser:${state.nextEntityId++}`,
    x: sx,
    y: sy,
    z: sz,
    vx: aimX * FLIGHT_CONFIG.laserSpeed,
    vy: aimY * FLIGHT_CONFIG.laserSpeed,
    vz: aimZ * FLIGHT_CONFIG.laserSpeed,
    age: 0,
    life: FLIGHT_CONFIG.laserLife,
    damage: FLIGHT_CONFIG.laserDamage,
    side: p.muzzleSide,
    deflected: false,
    alive: true
  };
  state.lasers.push(bolt);
  return bolt;
}

function addScore(state, basePoints) {
  state.score += Math.round(basePoints * state.combo);
  state.comboTimer = 5.5;
}

function bumpCombo(state, amount = 1) {
  state.combo = Math.min(12, state.combo + amount);
  state.comboTimer = 5.5;
}

function spawnExplosion(state, x, y, z, radius, kind = 'drone') {
  state.explosions.push({
    id: `fx:${state.nextEntityId++}`,
    x,
    y,
    z,
    age: 0,
    duration: kind === 'carrier' ? 1.4 : 0.65,
    radius,
    kind
  });
}

function damageTarget(state, target, dmg) {
  if (target.kind === 'drone') {
    const d = target.ref;
    if (!d.alive) return false;
    d.hp -= dmg;
    d.hitFlash = 0.16;
    if (d.hp <= 0) {
      d.alive = false;
      state.kills++;
      bumpCombo(state, 1);
      addScore(state, 300);
      spawnExplosion(state, d.x, d.y, d.z, 7.5, 'drone');
      state.events.push({ type: 'drone_destroyed', id: d.id });
      return true;
    }
    return false;
  }

  if (target.kind === 'carrier_core') {
    const core = target.ref;
    const carrier = target.carrier;
    if (!core.alive || !carrier.alive) return false;
    core.hp -= dmg;
    core.hitFlash = 0.18;
    if (core.hp <= 0) {
      core.alive = false;
      bumpCombo(state, 1);
      addScore(state, 600);
      spawnExplosion(state, core.x, core.y, core.z, 10.5, 'core');
      state.events.push({ type: 'carrier_core_destroyed', carrierId: carrier.id, coreId: core.id });

      const anyLeft = carrier.cores.some((c) => c.alive);
      if (!anyLeft) {
        carrier.alive = false;
        state.carriersDestroyed++;
        bumpCombo(state, 2);
        addScore(state, 3000);
        state.player.boostEnergy = FLIGHT_CONFIG.maxBoost;
        state.player.shield = Math.min(state.player.maxShield, state.player.shield + 35);
        spawnExplosion(state, carrier.x, carrier.y, carrier.z, 28.0, 'carrier');
        state.events.push({ type: 'carrier_destroyed', carrierId: carrier.id });
      }
      return true;
    }
    return false;
  }
  return false;
}

export function computeAutoPilotInput(state) {
  const p = state.player;
  const { cx } = worldToChunk(p.x, p.z);
  const avenueCenterX = cx * CHUNK_SIZE;

  // Keep flying boldly down the -Z avenue with smooth weaving & ring hunting
  let targetX = avenueCenterX + Math.sin(state.time * 0.65) * 4.5;
  let targetY = 20 + Math.sin(state.time * 0.48) * 5.0;

  // Steer toward closest upcoming Boost Ring in the current or forward chunk
  let bestRingDist = 95;
  for (const chunk of state.chunks.values()) {
    for (const ring of chunk.boostRings) {
      const dz = p.z - ring.z;
      const dx = Math.abs(ring.x - p.x);
      if (dz > 8 && dz < bestRingDist && dx < 20) {
        bestRingDist = dz;
        targetX = ring.x;
        targetY = ring.y;
      }
    }
  }

  // Avoid skybridges directly ahead in our altitude band
  for (const chunk of state.chunks.values()) {
    for (const br of chunk.skybridges) {
      const dz = p.z - br.z;
      if (dz > 4 && dz < 48 && Math.abs(p.x - br.x) < br.w * 0.5 + 3) {
        if (Math.abs(targetY - br.y) < 7.5) {
          targetY = br.y > 28 ? br.y - 10 : br.y + 10;
        }
      }
    }
  }

  const desiredYaw = clamp(-Math.atan2(targetX - p.x, 42), -0.45, 0.45);
  let yawErr = desiredYaw - p.yaw;
  while (yawErr > Math.PI) yawErr -= Math.PI * 2;
  while (yawErr < -Math.PI) yawErr += Math.PI * 2;

  const desiredPitch = clamp((targetY - p.y) * 0.032, -0.35, 0.35);
  const pitchErr = desiredPitch - p.pitch;

  // Check for nearby enemy bolts to trigger a cinematic barrel roll deflect!
  let barrelRoll = 0;
  for (const eb of state.enemyBolts) {
    if (!eb.alive) continue;
    const d = Math.hypot(eb.x - p.x, eb.y - p.y, eb.z - p.z);
    if (d < 16 && p.barrelRollCooldown <= 0) {
      barrelRoll = (Math.floor(state.time) % 2 === 0) ? 1 : -1;
      break;
    }
  }

  // Engage targets ahead
  const fwd = forwardFromYawPitch(p.yaw, p.pitch);
  let hasTargetAhead = false;
  let lockCount = state.lockedTargets.length;
  for (const t of getAllLockableTargets(state)) {
    const dx = t.x - p.x, dy = t.y - p.y, dz = t.z - p.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist > 14 && dist < 170) {
      const dot = (dx * fwd.x + dy * fwd.y + dz * fwd.z) / dist;
      if (dot > 0.86) {
        hasTargetAhead = true;
        break;
      }
    }
  }

  const periodicSalvo = lockCount >= 3 || (lockCount >= 1 && (state.time % 3.2) < 0.08);
  const periodicBoost = p.boostEnergy > 65 && (Math.sin(state.time * 0.55) > 0.55);

  return {
    steerX: clamp(-yawErr * 2.4, -1, 1),
    steerY: clamp(pitchErr * 2.6, -1, 1),
    boost: periodicBoost,
    brake: false,
    fire: hasTargetAhead,
    lockHold: hasTargetAhead && !periodicSalvo,
    fireMissiles: periodicSalvo,
    barrelRoll,
    peelWave: false
  };
}

export function stepAscendWorld(state, rawInput = {}, dt = 1 / 60) {
  const stepDt = clamp(dt, 0.0001, 0.05);
  state.time += stepDt;
  state.events.length = 0;

  const input = rawInput.autoPilot ? computeAutoPilotInput(state) : rawInput;
  const p = state.player;

  // 1. Peel wave
  if (input.peelWave) {
    triggerRealityPeel(state);
  }
  if (state.peel.active) {
    state.peel.radius += stepDt * FLIGHT_CONFIG.peelSpeed;
    if (state.peel.radius >= FLIGHT_CONFIG.peelMaxRadius) {
      state.peel.active = false;
      state.peel.radius = 0;
    }
  }

  // 1B. Craft Airframe Morphing (S-4 Saucer <-> F-14A Tomcat <-> Arwing)
  if (rawInput.craftForm) {
    setCraftForm(state, rawInput.craftForm);
  } else if (rawInput.cycleForm) {
    cycleCraftForm(state, rawInput.cycleForm);
  }
  if (p.morphActive) {
    p.morphProgress = Math.min(1, p.morphProgress + stepDt / FLIGHT_CONFIG.morphDuration);
    if (p.morphProgress >= 1) {
      p.morphActive = false;
      p.prevCraftForm = p.craftForm;
    }
  }

  // 2. Timers & combo decay
  if (p.hitInvuln > 0) p.hitInvuln = Math.max(0, p.hitInvuln - stepDt);
  if (p.collisionFlash > 0) p.collisionFlash = Math.max(0, p.collisionFlash - stepDt);
  if (p.boostSurgeTimer > 0) p.boostSurgeTimer = Math.max(0, p.boostSurgeTimer - stepDt);
  if (p.laserCooldown > 0) p.laserCooldown = Math.max(0, p.laserCooldown - stepDt);
  if (p.barrelRollCooldown > 0) p.barrelRollCooldown = Math.max(0, p.barrelRollCooldown - stepDt);

  p.timeSinceDamage += stepDt;
  if (p.timeSinceDamage >= FLIGHT_CONFIG.shieldRegenDelay && p.shield < p.maxShield) {
    p.shield = Math.min(p.maxShield, p.shield + FLIGHT_CONFIG.shieldRegenPerSec * stepDt);
  }

  if (state.combo > 1) {
    state.comboTimer -= stepDt;
    if (state.comboTimer <= 0) {
      state.combo = 1;
    }
  }

  // Ring cooldowns decay
  for (const [ringId, cd] of state.ringCooldowns.entries()) {
    if (cd - stepDt <= 0) state.ringCooldowns.delete(ringId);
    else state.ringCooldowns.set(ringId, cd - stepDt);
  }

  // 3. Barrel Roll & Active Deflect Frames
  if (input.barrelRoll) {
    triggerBarrelRoll(state, input.barrelRoll);
  }
  if (p.barrelRollTimer > 0) {
    p.barrelRollTimer = Math.max(0, p.barrelRollTimer - stepDt);
    const prog = 1 - p.barrelRollTimer / FLIGHT_CONFIG.barrelRollDuration;
    p.barrelRollAngle = prog * Math.PI * 2 * p.barrelRollDir;
    p.isDeflecting = p.barrelRollTimer > 0.04;
    if (p.barrelRollTimer <= 0) {
      p.barrelRollAngle = 0;
      p.isDeflecting = false;
    }
  } else {
    p.barrelRollAngle = 0;
    p.isDeflecting = false;
  }

  // 4. Boost / Airbrake Throttle
  const wantsBoost = Boolean(input.boost) && p.boostEnergy > 1;
  const wantsBrake = Boolean(input.brake) && !wantsBoost;
  p.isBoosting = wantsBoost;
  p.isBraking = wantsBrake;

  let targetSpeed = FLIGHT_CONFIG.baseSpeed;
  if (wantsBoost) {
    targetSpeed = FLIGHT_CONFIG.boostSpeed;
    p.boostEnergy = Math.max(0, p.boostEnergy - FLIGHT_CONFIG.boostDrainPerSec * stepDt);
  } else {
    p.boostEnergy = Math.min(FLIGHT_CONFIG.maxBoost, p.boostEnergy + FLIGHT_CONFIG.boostRegenPerSec * stepDt);
    if (wantsBrake) {
      targetSpeed = FLIGHT_CONFIG.brakeSpeed;
    }
  }
  if (p.boostSurgeTimer > 0) {
    targetSpeed += 20;
  }

  const speedDiff = targetSpeed - p.speed;
  const maxStep = FLIGHT_CONFIG.accelRate * stepDt;
  p.speed += clamp(speedDiff, -maxStep, maxStep);

  // Smooth F-14A variable-sweep wing articulation (spread wide on brake, swept tight on boost)
  const targetSweep = wantsBoost ? 1.0 : (wantsBrake ? 0.0 : clamp((p.speed - 28) / 48, 0.14, 0.72));
  p.wingSweep += (targetSweep - p.wingSweep) * Math.min(1, stepDt * 6.5);

  // 5. Arcade 3D Steering & Banking
  const steerX = clamp(Number(input.steerX) || 0, -1, 1);
  const steerY = clamp(Number(input.steerY) || 0, -1, 1);
  const turnMult = wantsBrake ? FLIGHT_CONFIG.brakeTurnMult : 1.0;

  p.yaw -= steerX * FLIGHT_CONFIG.turnRate * turnMult * stepDt;
  if (Math.abs(steerY) > 0.01) {
    p.pitch = clamp(p.pitch + steerY * FLIGHT_CONFIG.pitchRate * stepDt, -FLIGHT_CONFIG.maxPitch, FLIGHT_CONFIG.maxPitch);
  } else {
    // Gentle arcade horizon auto-level
    p.pitch *= Math.max(0, 1 - stepDt * 1.45);
  }

  const targetBank = -steerX * FLIGHT_CONFIG.maxBank;
  p.bank += (targetBank - p.bank) * Math.min(1, stepDt * 8.5);

  const fwd = forwardFromYawPitch(p.yaw, p.pitch);
  const prevX = p.x, prevY = p.y, prevZ = p.z;
  p.vx = fwd.x * p.speed;
  p.vy = fwd.y * p.speed;
  p.vz = fwd.z * p.speed;

  p.x += p.vx * stepDt;
  p.y += p.vy * stepDt;
  p.z += p.vz * stepDt;

  // 6. Infinite Chunk Streaming + Building AABB Collision Deflection
  const streamResult = updateActiveChunks(state);
  const collision = resolveCityCollision(state, FLIGHT_CONFIG.playerRadius);

  // 7. Boost Ring Pass-Through Check
  for (const chunk of state.chunks.values()) {
    for (const ring of chunk.boostRings) {
      if (state.ringCooldowns.has(ring.id)) continue;
      // Check closest point on player's segment (prev -> curr) to ring center
      const sx = p.x - prevX, sy = p.y - prevY, sz = p.z - prevZ;
      const segLenSq = sx * sx + sy * sy + sz * sz;
      let t = 1;
      if (segLenSq > 1e-6) {
        t = clamp(((ring.x - prevX) * sx + (ring.y - prevY) * sy + (ring.z - prevZ) * sz) / segLenSq, 0, 1);
      }
      const cx = prevX + sx * t;
      const cy = prevY + sy * t;
      const cz = prevZ + sz * t;
      const dist = Math.hypot(cx - ring.x, cy - ring.y, cz - ring.z);
      if (dist <= ring.radius + 1.6) {
        state.ringCooldowns.set(ring.id, 6.0);
        p.boostEnergy = Math.min(FLIGHT_CONFIG.maxBoost, p.boostEnergy + 35);
        p.boostSurgeTimer = 1.25;
        state.ringsCleared++;
        bumpCombo(state, 1);
        addScore(state, 250);
        state.events.push({ type: 'boost_ring', ringId: ring.id });
      }
    }
  }

  // 8. Weapons: Twin Laser Cannons & Multi-Target Lock-On Homing Missiles
  if (input.fire && p.laserCooldown <= 0) {
    fireTwinLaser(state);
    p.laserCooldown = FLIGHT_CONFIG.laserCooldown;
  }

  const lockHold = Boolean(input.lockHold);
  if (lockHold) {
    p.lockAcquireTimer -= stepDt;
    if (p.lockAcquireTimer <= 0) {
      acquireLockTargets(state, false);
      p.lockAcquireTimer = FLIGHT_CONFIG.lockInterval;
    }
  } else if (p.wasLockHolding && state.lockedTargets.length > 0) {
    fireLockedMissiles(state);
  }
  p.wasLockHolding = lockHold;

  if (input.fireMissiles) {
    fireLockedMissiles(state);
  }

  // 9. Update Enemy Drones
  for (const d of state.drones) {
    if (!d.alive) continue;
    if (d.hitFlash > 0) d.hitFlash = Math.max(0, d.hitFlash - stepDt);

    const dx = p.x - d.x, dy = p.y - d.y, dz = p.z - d.z;
    const dist = Math.hypot(dx, dy, dz);

    // Despawn drones far behind the player so infinite flight stays fresh
    if (dist > 310) {
      d.alive = false;
      continue;
    }

    // Weave smoothly between skyscrapers while orbiting/cruising ahead
    const weaveX = Math.sin(state.time * 1.35 + d.phase) * 14;
    const weaveY = Math.cos(state.time * 1.15 + d.phase) * 5;
    const targetX = d.homeX + weaveX;
    const targetY = clamp(d.homeY + weaveY, 10, 92);

    d.vx += ((targetX - d.x) * 1.4 - d.vx) * Math.min(1, stepDt * 3.0);
    d.vy += ((targetY - d.y) * 1.4 - d.vy) * Math.min(1, stepDt * 3.0);
    // Patrol along Z avenue gently
    d.vz = Math.cos(state.time * 0.45 + d.phase) * 16;

    d.x += d.vx * stepDt;
    d.y += d.vy * stepDt;
    d.z += d.vz * stepDt;
    d.yaw = Math.atan2(-dx, -dz);

    // Fire glowing enemy plasma bolt back at player
    d.fireTimer -= stepDt;
    if (d.fireTimer <= 0 && dist < 165 && dist > 18) {
      d.fireTimer = 2.0 + ((d.phase * 1.7) % 1.4);
      const dir = normalize3(dx + p.vx * 0.18, dy + p.vy * 0.12, dz + p.vz * 0.18);
      state.enemyBolts.push({
        id: `ebolt:${state.nextEntityId++}`,
        x: d.x,
        y: d.y,
        z: d.z,
        vx: dir.x * 84,
        vy: dir.y * 84,
        vz: dir.z * 84,
        age: 0,
        life: 3.0,
        alive: true
      });
    }
  }
  state.drones = state.drones.filter((d) => d.alive);

  // 10. Update Colossal Aerial Carriers
  for (const c of state.carriers) {
    if (!c.alive) continue;
    c.x += c.vx * stepDt;
    c.z += c.vz * stepDt;
    c.y += Math.sin(state.time * 0.6) * 0.8 * stepDt;
    syncCarrierCoreWorldPositions(c);

    for (const core of c.cores) {
      if (core.hitFlash > 0) core.hitFlash = Math.max(0, core.hitFlash - stepDt);
    }

    const dist = Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z);
    if (dist > 360) {
      c.alive = false;
      continue;
    }

    c.fireTimer -= stepDt;
    if (c.fireTimer <= 0 && dist < 190) {
      c.fireTimer = 2.1;
      for (const core of c.cores) {
        if (!core.alive) continue;
        const dir = normalize3(p.x - core.x, p.y - core.y, p.z - core.z);
        state.enemyBolts.push({
          id: `ebolt:${state.nextEntityId++}`,
          x: core.x,
          y: core.y,
          z: core.z,
          vx: dir.x * 78,
          vy: dir.y * 78,
          vz: dir.z * 78,
          age: 0,
          life: 3.2,
          alive: true
        });
        break;
      }
    }
  }
  state.carriers = state.carriers.filter((c) => c.alive);

  // 11. Update Player Twin Laser Bolts & Hits
  const lockables = getAllLockableTargets(state);
  for (const b of state.lasers) {
    if (!b.alive) continue;
    const prevBx = b.x, prevBy = b.y, prevBz = b.z;
    b.x += b.vx * stepDt;
    b.y += b.vy * stepDt;
    b.z += b.vz * stepDt;
    b.age += stepDt;
    if (b.age >= b.life) {
      b.alive = false;
      continue;
    }

    for (const t of lockables) {
      if (!t.ref.alive) continue;
      // Segment-sphere check so high-speed bolts never tunnel!
      const sx = b.x - prevBx, sy = b.y - prevBy, sz = b.z - prevBz;
      const lenSq = sx * sx + sy * sy + sz * sz;
      let u = 1;
      if (lenSq > 1e-6) {
        u = clamp(((t.x - prevBx) * sx + (t.y - prevBy) * sy + (t.z - prevBz) * sz) / lenSq, 0, 1);
      }
      const cx = prevBx + sx * u, cy = prevBy + sy * u, cz = prevBz + sz * u;
      const hitRad = t.radius + 1.35;
      if ((cx - t.x) ** 2 + (cy - t.y) ** 2 + (cz - t.z) ** 2 <= hitRad * hitRad) {
        b.alive = false;
        damageTarget(state, t, b.damage);
        break;
      }
    }
  }
  state.lasers = state.lasers.filter((b) => b.alive);

  // 12. Update Curving Homing Missiles
  for (const m of state.missiles) {
    if (!m.alive) continue;
    m.age += stepDt;
    if (m.age >= m.life) {
      m.alive = false;
      continue;
    }

    const target = findTargetById(state, m.targetId);
    if (target) {
      const to = normalize3(target.x - m.x, target.y - m.y, target.z - m.z);
      const cur = normalize3(m.vx, m.vy, m.vz);
      const turn = Math.min(1, stepDt * (m.age < 0.18 ? 2.5 : FLIGHT_CONFIG.missileTurnRate));
      const steered = normalize3(
        cur.x + (to.x - cur.x) * turn,
        cur.y + (to.y - cur.y) * turn,
        cur.z + (to.z - cur.z) * turn
      );
      m.vx = steered.x * FLIGHT_CONFIG.missileSpeed;
      m.vy = steered.y * FLIGHT_CONFIG.missileSpeed;
      m.vz = steered.z * FLIGHT_CONFIG.missileSpeed;
    }

    const prevMx = m.x, prevMy = m.y, prevMz = m.z;
    m.x += m.vx * stepDt;
    m.y += m.vy * stepDt;
    m.z += m.vz * stepDt;

    m.trail.push([m.x, m.y, m.z]);
    if (m.trail.length > 10) m.trail.shift();

    if (target) {
      const sx = m.x - prevMx, sy = m.y - prevMy, sz = m.z - prevMz;
      const lenSq = sx * sx + sy * sy + sz * sz;
      let u = 1;
      if (lenSq > 1e-6) {
        u = clamp(((target.x - prevMx) * sx + (target.y - prevMy) * sy + (target.z - prevMz) * sz) / lenSq, 0, 1);
      }
      const cx = prevMx + sx * u, cy = prevMy + sy * u, cz = prevMz + sz * u;
      const hitRad = target.radius + 2.4;
      if ((cx - target.x) ** 2 + (cy - target.y) ** 2 + (cz - target.z) ** 2 <= hitRad * hitRad) {
        m.alive = false;
        damageTarget(state, target, FLIGHT_CONFIG.missileDamage);
        spawnExplosion(state, cx, cy, cz, 5.5, 'missile');
      }
    }
  }
  state.missiles = state.missiles.filter((m) => m.alive);

  // 13. Update Enemy Plasma Bolts & Barrel-Roll Deflection!
  for (const eb of state.enemyBolts) {
    if (!eb.alive) continue;
    eb.x += eb.vx * stepDt;
    eb.y += eb.vy * stepDt;
    eb.z += eb.vz * stepDt;
    eb.age += stepDt;
    if (eb.age >= eb.life) {
      eb.alive = false;
      continue;
    }

    const dist = Math.hypot(eb.x - p.x, eb.y - p.y, eb.z - p.z);
    if (p.isDeflecting && dist <= FLIGHT_CONFIG.deflectRadius) {
      // Bounce incoming plasma bolt right back as a glowing allied counter-bolt!
      eb.alive = false;
      state.deflectCount++;
      bumpCombo(state, 1);
      addScore(state, 150);
      state.lasers.push({
        id: `deflect:${state.nextEntityId++}`,
        x: eb.x,
        y: eb.y,
        z: eb.z,
        vx: -eb.vx * 2.2,
        vy: -eb.vy * 2.2,
        vz: -eb.vz * 2.2,
        age: 0,
        life: 1.8,
        damage: 45,
        side: 0,
        deflected: true,
        alive: true
      });
      state.events.push({ type: 'bolt_deflected', id: eb.id });
      continue;
    }

    if (dist <= FLIGHT_CONFIG.playerRadius + 1.1 && p.hitInvuln <= 0) {
      eb.alive = false;
      p.shield = Math.max(10, p.shield - 11);
      p.timeSinceDamage = 0;
      p.hitInvuln = 0.35;
      p.collisionFlash = 0.25;
      state.events.push({ type: 'player_hit' });
    }
  }
  state.enemyBolts = state.enemyBolts.filter((eb) => eb.alive);

  // 14. Update Explosions
  for (const fx of state.explosions) {
    fx.age += stepDt;
  }
  state.explosions = state.explosions.filter((fx) => fx.age < fx.duration);

  return { streamResult, collision };
}
