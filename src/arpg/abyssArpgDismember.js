/**
 * Abyss Marine ARPG Dismemberment, Maximum-Splatter & Slow-Mo Kill-Cam Engine
 * Pure ESM (Zero DOM / Three.js Dependencies)
 *
 * Implements Jedi Outcast-style dual-plane chainsaw bisection, Carmageddon/Postal/Killdozer
 * dragged blood skid-smears, directional arterial sprays, vertical wall-splatter decals,
 * destructible gothic prop shattering, and dynamic hit-stop + slow-mo execution zoom.
 */

import { TILE_WALL, TILE_PILLAR } from './abyssArpgEngine.js';

export const GORE_DECAL_CAP = 220;
export const WALL_SPLATTER_CAP = 96;
export const GIB_CAP = 90;
export const DROPLET_CAP = 240;
export const BISECTION_PIECE_CAP = 36;
export const DEBRIS_CAP = 96;

export const KILL_CAM_DEFAULTS = {
  hitStopDuration: 0.045,
  slowMoDuration: 0.55,
  slowMoScale: 0.22,
  targetZoom: 1.65,
  cooldownDuration: 3.4,
  minManualZoom: 0.75,
  maxManualZoom: 1.85,
  multiKillWindow: 0.65,
};

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function safeNum(v, fallback = 0) {
  return Number.isFinite(v) ? v : fallback;
}

function normalize3(x, y, z) {
  const len = Math.hypot(x, y, z);
  if (len < 1e-6) return [0, 1, 0];
  return [x / len, y / len, z / len];
}

export function makeDismemberRng(seed = 1986) {
  let s = (Number(seed) || 1986) >>> 0;
  if (s === 0) s = 1337;
  return function next() {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isSolidWallTile(tiles, tx, ty) {
  if (!tiles || !tiles.length) return false;
  if (ty < 0 || ty >= tiles.length) return true;
  const row = tiles[ty];
  if (!row || tx < 0 || tx >= row.length) return true;
  const t = row[tx];
  return t === TILE_WALL || t === TILE_PILLAR;
}

function pushCapped(arr, item, cap) {
  arr.push(item);
  while (arr.length > cap) arr.shift();
}

/**
 * Create an isolated dismemberment, splatter, debris, and kill-cam simulation state.
 */
export function createDismemberSystem(options = {}) {
  return {
    nextId: 1,
    halves: [],
    gibs: [],
    droplets: [],
    floorDecals: [],
    wallDecals: [],
    debris: [],
    killCam: {
      enabled: options.killCamEnabled !== false,
      active: false,
      hitStopTimer: 0,
      slowMoTimer: 0,
      slowMoDuration: safeNum(options.slowMoDuration, KILL_CAM_DEFAULTS.slowMoDuration),
      slowMoScale: safeNum(options.slowMoScale, KILL_CAM_DEFAULTS.slowMoScale),
      timeScale: 1.0,
      zoom: safeNum(options.manualZoom, 1.0),
      targetZoom: safeNum(options.manualZoom, 1.0),
      manualZoom: clamp(
        safeNum(options.manualZoom, 1.0),
        KILL_CAM_DEFAULTS.minManualZoom,
        KILL_CAM_DEFAULTS.maxManualZoom
      ),
      focusX: 0,
      focusY: 0,
      cooldown: 0,
      recentKillTimes: [],
      simClock: 0,
    },
    stats: {
      bisections: 0,
      decapitations: 0,
      gibBursts: 0,
      propsSmashed: 0,
      killCamsTriggered: 0,
      floorSmears: 0,
      wallSplatters: 0,
    },
  };
}

/**
 * Clear transient floor gore when descending to a new dungeon floor while
 * preserving the player's Kill-Cam preference and manual showcase zoom.
 */
export function resetDismemberFloor(system) {
  if (!system) return;
  system.halves.length = 0;
  system.gibs.length = 0;
  system.droplets.length = 0;
  system.floorDecals.length = 0;
  system.wallDecals.length = 0;
  system.debris.length = 0;
  system.killCam.active = false;
  system.killCam.hitStopTimer = 0;
  system.killCam.slowMoTimer = 0;
  system.killCam.timeScale = 1.0;
  system.killCam.zoom = system.killCam.manualZoom;
  system.killCam.targetZoom = system.killCam.manualZoom;
  system.killCam.cooldown = 0;
  system.killCam.recentKillTimes.length = 0;
}

/**
 * Compute an exact 3D local-space bisection cut plane from the killing attack.
 * Local rig coordinates use Y-up (0 = ground feet, ~1.5-2.8 = head).
 */
export function computeCutPlane(
  killAngle = 0,
  source = 'chainsaw',
  weaponTier = 1,
  isBoss = false,
  rng = Math.random
) {
  const angle = safeNum(killAngle, 0);
  const tier = clamp(Math.round(safeNum(weaponTier, 1)), 0, 4);
  const roll = typeof rng === 'function' ? rng() : 0.5;

  let mode = 'diagonal_bisect';
  let cutY = isBoss ? 1.55 : 0.96;
  let tilt = 0.42;
  let impulseScale = 1.0;

  if (source === 'micro_rocket') {
    mode = isBoss ? 'waist_bisect' : 'explosive_gib';
    cutY = isBoss ? 1.48 : 0.85;
    tilt = 0.22;
    impulseScale = 1.65;
  } else if (source === 'scattergun') {
    mode = !isBoss && roll < 0.62 ? 'explosive_gib' : 'waist_bisect';
    cutY = isBoss ? 1.52 : 0.92;
    tilt = 0.16;
    impulseScale = 1.38;
  } else if (source === 'plasma_rifle' || source === 'arc_cannon') {
    mode = roll < 0.55 ? 'diagonal_bisect' : 'waist_bisect';
    cutY = isBoss ? 1.6 : 1.0;
    tilt = mode === 'diagonal_bisect' ? 0.36 : 0.08;
    impulseScale = 1.08;
  } else if (source === 'chainsaw_whirlwind') {
    // High-speed 360-degree chainsaw blender: clean waist bisection, diagonal shear, or flying decapitation
    if (!isBoss && roll < 0.2) {
      mode = 'decapitate';
      cutY = 1.34;
      tilt = 0.1;
      impulseScale = 1.52;
    } else if (roll < 0.75) {
      mode = 'waist_bisect';
      cutY = isBoss ? 1.48 : 0.92;
      tilt = 0.08 + roll * 0.08;
      impulseScale = 1.48;
    } else {
      mode = 'diagonal_bisect';
      cutY = isBoss ? 1.6 : 0.98;
      tilt = 0.44;
      impulseScale = 1.46;
    }
  } else {
    // Ripper Chainsaw cleave: diagonal shoulder-to-hip, clean waist, or high decapitation
    if (!isBoss && roll < 0.22) {
      mode = 'decapitate';
      cutY = 1.32;
      tilt = 0.14;
      impulseScale = 1.18;
    } else if (roll < 0.68) {
      mode = 'diagonal_bisect';
      cutY = isBoss ? 1.62 : 0.98;
      tilt = 0.48 + (roll - 0.22) * 0.25;
      impulseScale = 1.15;
    } else {
      mode = 'waist_bisect';
      cutY = isBoss ? 1.46 : 0.88;
      tilt = 0.07;
      impulseScale = 1.1;
    }
  }

  // Orient diagonal slash tilt perpendicular to the attack direction
  const perpX = -Math.sin(angle);
  const perpZ = Math.cos(angle);
  const normal = normalize3(perpX * tilt, 1.0, perpZ * tilt);

  // Mk-IV Solar Plasma Chainsaw (tier >= 4) and plasma/arc weapons cauterize the cut face
  const isSolarChainsaw = (source === 'chainsaw' || source === 'chainsaw_whirlwind') && tier >= 4;
  const cauterized = isSolarChainsaw || source === 'plasma_rifle' || source === 'arc_cannon';
  let glowColor = '#991b1b';
  if (isSolarChainsaw) {
    glowColor = '#ff8a1f';
  } else if (source === 'plasma_rifle') {
    glowColor = '#38bdf8';
  } else if (source === 'arc_cannon') {
    glowColor = '#c084fc';
  }

  return {
    mode,
    normal,
    cutY,
    cutAngle: angle,
    cauterized,
    glowColor,
    impulseScale,
  };
}

/**
 * Raymarch from a blood/kill origin along (dirX, dirY) to find the first vertical
 * dungeon wall or pillar face within maxDist so vertical wall splatters stick cleanly.
 */
export function castWallSplatter(
  tiles,
  originX,
  originY,
  originZ = 0.85,
  dirX = 1,
  dirY = 0,
  maxDist = 2.85
) {
  if (!tiles || !tiles.length) return { hit: false };
  const len = Math.hypot(dirX, dirY);
  if (len < 1e-6) return { hit: false };
  const dx = dirX / len;
  const dy = dirY / len;

  const step = 0.075;
  let prevX = originX;
  let prevY = originY;
  const startTx = Math.floor(originX);
  const startTy = Math.floor(originY);

  for (let d = step; d <= maxDist; d += step) {
    const sx = originX + dx * d;
    const sy = originY + dy * d;
    const tx = Math.floor(sx);
    const ty = Math.floor(sy);
    if (tx === startTx && ty === startTy) {
      prevX = sx;
      prevY = sy;
      continue;
    }
    if (isSolidWallTile(tiles, tx, ty)) {
      // Determine which tile face we crossed into
      const prevTx = Math.floor(prevX);
      const prevTy = Math.floor(prevY);
      let nx = 0;
      let ny = 0;
      if (tx !== prevTx && ty === prevTy) {
        nx = tx > prevTx ? -1 : 1;
      } else if (ty !== prevTy && tx === prevTx) {
        ny = ty > prevTy ? -1 : 1;
      } else {
        // Corner crossing: choose face normal most opposing ray direction
        if (Math.abs(dx) >= Math.abs(dy)) {
          nx = dx > 0 ? -1 : 1;
        } else {
          ny = dy > 0 ? -1 : 1;
        }
      }

      // Snap cleanly onto the wall face with a tiny epsilon offset to prevent Z-fighting
      let hitX = prevX;
      let hitY = prevY;
      if (nx === -1) hitX = tx - 0.02;
      else if (nx === 1) hitX = tx + 1.02;
      if (ny === -1) hitY = ty - 0.02;
      else if (ny === 1) hitY = ty + 1.02;

      return {
        hit: true,
        x: hitX,
        y: hitY,
        z: clamp(originZ - d * 0.08, 0.25, 1.38),
        nx,
        ny,
        tileX: tx,
        tileY: ty,
        dist: d,
      };
    }
    prevX = sx;
    prevY = sy;
  }

  return { hit: false };
}

/**
 * Spawn bisected body halves, directional arterial blood fountain droplets,
 * bouncing bone/horn/chitin gibs, glossy floor puddles, and vertical wall splatters.
 */
export function createBisectionPieces(
  system,
  enemy,
  killMeta = {},
  tiles = null,
  rng = Math.random
) {
  if (!system || !enemy) {
    return { cutPlane: null, halves: [], dropletsSpawned: 0, gibsSpawned: 0, wallSplattersSpawned: 0 };
  }

  const rand = typeof rng === 'function' ? rng : Math.random;
  const source = killMeta.source || enemy.killSource || 'chainsaw';
  const weaponTier = safeNum(killMeta.weaponTier, 1);
  const killAngle = safeNum(
    killMeta.killAngle,
    safeNum(enemy.killAngle, safeNum(enemy.facing, 0))
  );
  const isBoss = Boolean(enemy.isBoss);
  const isElite = Boolean(enemy.isElite || (enemy.maxHp || 0) >= 130);
  const isWhirlwind = source === 'chainsaw_whirlwind';
  const cutPlane = killMeta.cutPlane || computeCutPlane(killAngle, source, weaponTier, isBoss, rand);

  const ichorColor = enemy.ichorColor || '#991b1b';
  const bodyColor = enemy.bodyColor || '#6d2a22';
  const trimColor = enemy.trimColor || '#c97a38';
  const eyeColor = enemy.eyeColor || '#fde047';
  const baseScale = isBoss ? 1.95 : (isElite ? 1.22 : 1.0);
  const cosA = Math.cos(killAngle);
  const sinA = Math.sin(killAngle);
  const perpX = -sinA;
  const perpY = cosA;

  const spawnedHalves = [];
  const baseLaunch = (isBoss ? 3.2 : 4.4) * cutPlane.impulseScale;
  const spinBoost = isWhirlwind ? 1.75 : 1.0;

  if (cutPlane.mode !== 'explosive_gib') {
    const topPiece = {
      id: system.nextId++,
      enemyId: enemy.id || 0,
      rigType: enemy.rigType || 'malebranche',
      archetype: enemy.archetype || 'malebranche_harrier',
      side: 'top',
      cutPlane,
      x: enemy.x + cosA * 0.08,
      y: enemy.y + sinA * 0.08,
      z: cutPlane.cutY * 0.42,
      vx: cosA * baseLaunch * (0.95 + rand() * 0.4) + perpX * (0.9 + rand() * 0.9),
      vy: sinA * baseLaunch * (0.95 + rand() * 0.4) + perpY * (0.9 + rand() * 0.9),
      vz: (cutPlane.mode === 'decapitate' ? 5.6 : (isWhirlwind ? 4.9 : 4.2)) + rand() * 1.9,
      yaw: safeNum(enemy.facing, killAngle),
      pitch: 0.12,
      roll: 0.08,
      vYaw: (rand() - 0.5) * 9.0 * spinBoost,
      vPitch: (2.8 + rand() * 4.2) * (rand() < 0.5 ? 1 : -1) * (isWhirlwind ? 1.35 : 1.0),
      vRoll: (3.2 + rand() * 4.5) * (rand() < 0.5 ? 1 : -1) * (isWhirlwind ? 1.45 : 1.0),
      scale: baseScale,
      radius: safeNum(enemy.radius, 0.45),
      bodyColor,
      trimColor,
      eyeColor,
      ichorColor,
      cauterized: cutPlane.cauterized,
      glowColor: cutPlane.glowColor,
      isBoss,
      age: 0,
      maxAge: isBoss ? 22 : 16,
      bounces: 0,
      grounded: false,
      smearDist: 0,
      lastSmearX: enemy.x,
      lastSmearY: enemy.y,
    };

    const bottomPiece = {
      id: system.nextId++,
      enemyId: enemy.id || 0,
      rigType: enemy.rigType || 'malebranche',
      archetype: enemy.archetype || 'malebranche_harrier',
      side: 'bottom',
      cutPlane,
      x: enemy.x - cosA * 0.05,
      y: enemy.y - sinA * 0.05,
      z: 0.06,
      vx: cosA * baseLaunch * 0.38 - perpX * (0.8 + rand() * 0.7),
      vy: sinA * baseLaunch * 0.38 - perpY * (0.8 + rand() * 0.7),
      vz: (isWhirlwind ? 2.0 : 1.45) + rand() * 1.1,
      yaw: safeNum(enemy.facing, killAngle),
      pitch: 0,
      roll: 0,
      vYaw: (rand() - 0.5) * 3.8 * spinBoost,
      vPitch: (1.5 + rand() * 2.2) * (rand() < 0.5 ? 1 : -1),
      vRoll: (1.8 + rand() * 2.4) * (rand() < 0.5 ? 1 : -1),
      scale: baseScale,
      radius: safeNum(enemy.radius, 0.45),
      bodyColor,
      trimColor,
      eyeColor,
      ichorColor,
      cauterized: cutPlane.cauterized,
      glowColor: cutPlane.glowColor,
      isBoss,
      age: 0,
      maxAge: isBoss ? 22 : 16,
      bounces: 0,
      grounded: false,
      smearDist: 0,
      lastSmearX: enemy.x,
      lastSmearY: enemy.y,
    };

    pushCapped(system.halves, topPiece, BISECTION_PIECE_CAP);
    pushCapped(system.halves, bottomPiece, BISECTION_PIECE_CAP);
    spawnedHalves.push(topPiece, bottomPiece);
    if (cutPlane.mode === 'decapitate') {
      system.stats.decapitations += 1;
    } else {
      system.stats.bisections += 1;
    }
  } else {
    // Explosive rocket/scattergun burst: leave mangled lower stump + launch extra gibs
    const stumpPiece = {
      id: system.nextId++,
      enemyId: enemy.id || 0,
      rigType: enemy.rigType || 'malebranche',
      archetype: enemy.archetype || 'malebranche_harrier',
      side: 'bottom',
      cutPlane,
      x: enemy.x,
      y: enemy.y,
      z: 0.04,
      vx: cosA * baseLaunch * 0.52,
      vy: sinA * baseLaunch * 0.52,
      vz: 2.1 + rand() * 1.2,
      yaw: safeNum(enemy.facing, killAngle),
      pitch: 0.15,
      roll: -0.1,
      vYaw: (rand() - 0.5) * 6.0,
      vPitch: 2.6,
      vRoll: -2.9,
      scale: baseScale,
      radius: safeNum(enemy.radius, 0.45),
      bodyColor,
      trimColor,
      eyeColor,
      ichorColor,
      cauterized: cutPlane.cauterized,
      glowColor: cutPlane.glowColor,
      isBoss,
      age: 0,
      maxAge: 15,
      bounces: 0,
      grounded: false,
      smearDist: 0,
      lastSmearX: enemy.x,
      lastSmearY: enemy.y,
    };
    pushCapped(system.halves, stumpPiece, BISECTION_PIECE_CAP);
    spawnedHalves.push(stumpPiece);
    system.stats.gibBursts += 1;
  }

  // High-velocity directional arterial blood/ichor spray arcs (boosted on whirlwind blender kills)
  const baseDroplets = isBoss
    ? 48
    : (isElite ? 38 : (cutPlane.mode === 'explosive_gib' ? 36 : 28));
  const dropletCount = baseDroplets + (isWhirlwind ? 14 : 0);
  const fanWidth = cutPlane.mode === 'explosive_gib' ? Math.PI * 2 : (isWhirlwind ? 2.4 : 1.55);
  for (let i = 0; i < dropletCount; i++) {
    const spread = (rand() - 0.5) * fanWidth;
    const a = killAngle + spread;
    const spd = (2.6 + rand() * 6.8) * cutPlane.impulseScale * (isWhirlwind ? 1.16 : 1.0);
    pushCapped(
      system.droplets,
      {
        x: enemy.x + (rand() - 0.5) * 0.28,
        y: enemy.y + (rand() - 0.5) * 0.28,
        z: clamp(cutPlane.cutY * (0.55 + rand() * 0.45), 0.25, 2.2),
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        vz: (isWhirlwind ? 2.6 : 2.0) + rand() * 5.4,
        size: (0.045 + rand() * 0.065) * (isBoss ? 1.4 : (isWhirlwind ? 1.15 : 1.0)),
        color: i % 5 === 0 && cutPlane.cauterized ? cutPlane.glowColor : ichorColor,
        age: 0,
        maxAge: 0.9 + rand() * 0.85,
        grounded: false,
      },
      DROPLET_CAP
    );
  }

  // Bouncing bone, horn, chitin, and viscera gib chunks
  const gibCount =
    (isBoss ? 14 : (cutPlane.mode === 'explosive_gib' ? 12 : (isElite ? 8 : 6))) +
    (isWhirlwind ? 4 : 0);
  const gibKinds = ['bone', 'horn', 'chitin', 'viscera', 'skull'];
  for (let i = 0; i < gibCount; i++) {
    const a = killAngle + (rand() - 0.5) * Math.PI * (isWhirlwind ? 2.0 : 1.65);
    const spd = (2.2 + rand() * 5.4) * cutPlane.impulseScale;
    const kind = gibKinds[i % gibKinds.length];
    const gibColor =
      kind === 'bone' || kind === 'skull'
        ? '#d6ccb8'
        : kind === 'horn'
          ? '#3b2b25'
          : kind === 'chitin'
            ? trimColor
            : ichorColor;
    pushCapped(
      system.gibs,
      {
        id: system.nextId++,
        kind,
        x: enemy.x + (rand() - 0.5) * 0.26,
        y: enemy.y + (rand() - 0.5) * 0.26,
        z: clamp(cutPlane.cutY * 0.72 + rand() * 0.35, 0.28, 2.0),
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        vz: 3.1 + rand() * 4.4,
        rx: rand() * 6.28,
        ry: rand() * 6.28,
        rz: rand() * 6.28,
        vrx: (rand() - 0.5) * 14,
        vry: (rand() - 0.5) * 14,
        vrz: (rand() - 0.5) * 14,
        size: (0.09 + rand() * 0.11) * (isBoss ? 1.45 : 1.0),
        color: gibColor,
        ichorColor,
        age: 0,
        maxAge: 14 + rand() * 6,
        bounces: 0,
      },
      GIB_CAP
    );
  }

  // Multi-layer glossy wet crimson floor puddles + directional slash spray
  const puddleLayers = (isBoss ? 5 : 3) + (isWhirlwind ? 2 : 0);
  for (let i = 0; i < puddleLayers; i++) {
    const forward = i * (0.42 + rand() * 0.25);
    const lateral = (rand() - 0.5) * (isWhirlwind ? 0.85 : 0.55);
    pushCapped(
      system.floorDecals,
      {
        type: i === 0 ? 'puddle' : 'spray',
        x: enemy.x + cosA * forward + perpX * lateral,
        y: enemy.y + sinA * forward + perpY * lateral,
        rx: (isBoss ? 1.35 : 0.68) * (1 - i * 0.12) + rand() * 0.28,
        ry: (isBoss ? 1.05 : 0.48) * (1 - i * 0.09) + rand() * 0.22,
        angle: killAngle + (rand() - 0.5) * 0.5,
        color: ichorColor,
        alpha: 0.92 - i * 0.08,
        wetness: 0.95,
        seed: rand() * 6.28,
        cauterized: cutPlane.cauterized && i === 0,
      },
      GORE_DECAL_CAP
    );
  }

  // Project directional arterial splatter rays onto nearby vertical dungeon walls/pillars
  let wallSplattersSpawned = 0;
  if (tiles && tiles.length) {
    const rayAngles = isWhirlwind
      ? [0, Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75, Math.PI, -Math.PI * 0.75, -Math.PI * 0.5, -Math.PI * 0.25]
      : [-0.46, -0.18, 0.0, 0.22, 0.48, Math.PI * 0.5, -Math.PI * 0.5];
    const maxWallDist = isBoss ? 4.2 : (isWhirlwind ? 3.5 : 2.9);
    for (let i = 0; i < rayAngles.length; i++) {
      const ra = killAngle + rayAngles[i] + (rand() - 0.5) * 0.14;
      const hit = castWallSplatter(
        tiles,
        enemy.x,
        enemy.y,
        cutPlane.cutY * 0.85,
        Math.cos(ra),
        Math.sin(ra),
        maxWallDist
      );
      if (hit.hit) {
        const proximity = clamp(1 - hit.dist / 3.4, 0.35, 1.0);
        pushCapped(
          system.wallDecals,
          {
            id: system.nextId++,
            x: hit.x,
            y: hit.y,
            z: hit.z,
            nx: hit.nx,
            ny: hit.ny,
            width: (0.42 + rand() * 0.44) * proximity * (isBoss ? 1.45 : 1.0),
            height: (0.48 + rand() * 0.52) * proximity * (isBoss ? 1.45 : 1.0),
            color: ichorColor,
            alpha: 0.88 * proximity + 0.1,
            dripLen: 0.18 + rand() * 0.36,
            seed: rand() * 6.28,
            tileX: hit.tileX,
            tileY: hit.tileY,
          },
          WALL_SPLATTER_CAP
        );
        wallSplattersSpawned += 1;
        system.stats.wallSplatters += 1;
      }
    }
  }

  return {
    cutPlane,
    halves: spawnedHalves,
    dropletsSpawned: dropletCount,
    gibsSpawned: gibCount,
    wallSplattersSpawned,
  };
}

/**
 * Shatter a destructible gothic prop (sarcophagus, crate, brazier, urn) into
 * tumbling 3D stone/wood/iron rubble chunks and scattered burning coals.
 */
export function shatterDestructibleProp(
  system,
  prop,
  impactAngle = 0,
  power = 1.0,
  rng = Math.random
) {
  if (!system || !prop) return { debrisSpawned: 0, coalsSpawned: 0 };
  const rand = typeof rng === 'function' ? rng : Math.random;
  const kind = prop.kind || prop.type || 'crate';
  const px = safeNum(prop.x, 0);
  const py = safeNum(prop.y, 0);
  const pwr = clamp(safeNum(power, 1.0), 0.5, 2.5);

  const count = kind === 'sarcophagus' ? 16 : (kind === 'brazier' ? 14 : 12);
  let coalsSpawned = 0;

  for (let i = 0; i < count; i++) {
    const a = impactAngle + (rand() - 0.5) * Math.PI * 1.85;
    const spd = (1.9 + rand() * 4.6) * pwr;
    let pieceKind = 'wood';
    let color = '#6b472a';
    let emissive = 0.0;

    if (kind === 'sarcophagus' || kind === 'altar' || kind === 'urn') {
      pieceKind = i % 4 === 0 ? 'bone' : 'stone';
      color = pieceKind === 'bone' ? '#cfc4ae' : (i % 2 === 0 ? '#4d5159' : '#32363e');
    } else if (kind === 'brazier') {
      if (i % 2 === 0) {
        pieceKind = 'coal';
        color = '#ff6b1a';
        emissive = 1.8;
        coalsSpawned += 1;
      } else {
        pieceKind = 'iron';
        color = '#2b2d33';
      }
    } else {
      pieceKind = i % 3 === 0 ? 'iron' : 'wood';
      color = pieceKind === 'iron' ? '#3f4550' : (i % 2 === 0 ? '#784e2d' : '#58381e');
    }

    pushCapped(
      system.debris,
      {
        id: system.nextId++,
        kind: pieceKind,
        x: px + (rand() - 0.5) * 0.42,
        y: py + (rand() - 0.5) * 0.42,
        z: 0.25 + rand() * 0.65,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        vz: 2.5 + rand() * 4.2,
        rx: rand() * 6.28,
        ry: rand() * 6.28,
        rz: rand() * 6.28,
        vrx: (rand() - 0.5) * 12,
        vry: (rand() - 0.5) * 12,
        vrz: (rand() - 0.5) * 12,
        size: (pieceKind === 'coal' ? 0.08 : 0.14) + rand() * 0.14,
        color,
        emissive,
        age: 0,
        maxAge: 16 + rand() * 6,
        bounces: 0,
      },
      DEBRIS_CAP
    );
  }

  system.stats.propsSmashed += 1;
  return { debrisSpawned: count, coalsSpawned };
}

/**
 * Evaluate whether a kill merits triggering the Dynamic Slow-Mo Execution Zoom
 * (boss kill, elite kill, crit kill, multi-kill within 0.65s, or explicit force).
 */
export function shouldAutoTriggerKillCam(system, enemy, killMeta = {}) {
  if (!system || !system.killCam || !system.killCam.enabled) return false;
  if (killMeta.force) return true;
  const kc = system.killCam;
  const now = kc.simClock;
  kc.recentKillTimes.push(now);
  while (
    kc.recentKillTimes.length > 0 &&
    now - kc.recentKillTimes[0] > KILL_CAM_DEFAULTS.multiKillWindow
  ) {
    kc.recentKillTimes.shift();
  }

  if (enemy && enemy.isBoss) return true;
  if (kc.cooldown > 0) return false;
  if (enemy && (enemy.isElite || (enemy.maxHp || 0) >= 120)) return true;
  if (killMeta.isCrit) return true;
  if (kc.recentKillTimes.length >= 2) return true;
  return false;
}

/**
 * Trigger the 45ms impact hit-stop followed by 0.22x slow-motion and 1.65x execution zoom.
 */
export function triggerKillCam(system, focusX, focusY, weight = 1.0, options = {}) {
  if (!system || !system.killCam) return false;
  const kc = system.killCam;
  if (!kc.enabled && !options.force) return false;
  if (kc.cooldown > 0 && !options.force) return false;

  const w = clamp(safeNum(weight, 1.0), 0.7, 1.6);
  kc.active = true;
  kc.hitStopTimer = safeNum(options.hitStopDuration, KILL_CAM_DEFAULTS.hitStopDuration);
  kc.slowMoDuration = safeNum(options.slowMoDuration, KILL_CAM_DEFAULTS.slowMoDuration) * w;
  kc.slowMoTimer = kc.slowMoDuration;
  kc.slowMoScale = clamp(safeNum(options.slowMoScale, KILL_CAM_DEFAULTS.slowMoScale), 0.1, 0.6);
  kc.targetZoom = clamp(
    safeNum(options.targetZoom, KILL_CAM_DEFAULTS.targetZoom),
    Math.max(1.35, kc.manualZoom),
    1.95
  );
  kc.focusX = safeNum(focusX, 0);
  kc.focusY = safeNum(focusY, 0);
  kc.cooldown = safeNum(options.cooldownDuration, KILL_CAM_DEFAULTS.cooldownDuration);
  system.stats.killCamsTriggered += 1;
  return true;
}

export function setManualZoom(system, zoomValue) {
  if (!system || !system.killCam) return 1.0;
  const clamped = clamp(
    safeNum(zoomValue, 1.0),
    KILL_CAM_DEFAULTS.minManualZoom,
    KILL_CAM_DEFAULTS.maxManualZoom
  );
  system.killCam.manualZoom = clamped;
  if (!system.killCam.active) {
    system.killCam.targetZoom = clamped;
  }
  return clamped;
}

export function toggleKillCamEnabled(system, explicitValue) {
  if (!system || !system.killCam) return false;
  const next = typeof explicitValue === 'boolean' ? explicitValue : !system.killCam.enabled;
  system.killCam.enabled = next;
  if (!next) {
    system.killCam.active = false;
    system.killCam.hitStopTimer = 0;
    system.killCam.slowMoTimer = 0;
    system.killCam.timeScale = 1.0;
    system.killCam.targetZoom = system.killCam.manualZoom;
  }
  return next;
}

/**
 * Step the Kill-Cam hit-stop, slow-motion time dilation, and isometric zoom spring.
 */
export function updateKillCam(system, rawDt) {
  const dt = clamp(safeNum(rawDt, 0.016), 0, 0.1);
  if (!system || !system.killCam) {
    return {
      simDt: dt,
      timeScale: 1.0,
      zoom: 1.0,
      focusX: 0,
      focusY: 0,
      active: false,
      inHitStop: false,
    };
  }

  const kc = system.killCam;
  kc.simClock += dt;
  if (kc.cooldown > 0) kc.cooldown = Math.max(0, kc.cooldown - dt);

  let inHitStop = false;
  if (kc.active) {
    if (kc.hitStopTimer > 0) {
      kc.hitStopTimer = Math.max(0, kc.hitStopTimer - dt);
      kc.timeScale = 0.0;
      inHitStop = true;
    } else if (kc.slowMoTimer > 0) {
      kc.slowMoTimer = Math.max(0, kc.slowMoTimer - dt);
      const fracLeft = kc.slowMoDuration > 0 ? kc.slowMoTimer / kc.slowMoDuration : 0;
      if (fracLeft > 0.3) {
        kc.timeScale = kc.slowMoScale;
      } else {
        const recoverT = 1 - fracLeft / 0.3;
        kc.timeScale = kc.slowMoScale + (1.0 - kc.slowMoScale) * recoverT * recoverT;
      }
      if (kc.slowMoTimer <= 0) {
        kc.active = false;
        kc.timeScale = 1.0;
        kc.targetZoom = kc.manualZoom;
      }
    } else {
      kc.active = false;
      kc.timeScale = 1.0;
      kc.targetZoom = kc.manualZoom;
    }
  } else {
    kc.timeScale = 1.0;
    kc.targetZoom = kc.manualZoom;
  }

  const zoomLerp = 1 - Math.exp(-(kc.active ? 11.5 : 6.2) * dt);
  kc.zoom += (kc.targetZoom - kc.zoom) * zoomLerp;
  if (Math.abs(kc.zoom - kc.targetZoom) < 0.002) kc.zoom = kc.targetZoom;

  return {
    simDt: dt * kc.timeScale,
    timeScale: kc.timeScale,
    zoom: kc.zoom,
    focusX: kc.focusX,
    focusY: kc.focusY,
    active: kc.active,
    inHitStop,
  };
}

/**
 * Step all bisected body halves, gibs, arterial droplets, destructible prop debris,
 * dragged Carmageddon-style floor blood smears, and Kill-Cam timing.
 */
export function stepDismemberSystem(system, tiles, rawDt, rng = Math.random) {
  const frame = updateKillCam(system, rawDt);
  if (!system) return frame;

  const dt = frame.simDt;
  if (dt <= 0) return frame;

  const rand = typeof rng === 'function' ? rng : Math.random;
  const gravity = 15.2;

  // 1) Step bisected body halves (gravity, floor bounce, wall bounce, dragged blood skid-smears)
  for (let i = system.halves.length - 1; i >= 0; i--) {
    const p = system.halves[i];
    p.age += dt;
    if (p.age >= p.maxAge) {
      system.halves.splice(i, 1);
      continue;
    }

    const nextX = p.x + p.vx * dt;
    const nextY = p.y + p.vy * dt;

    if (tiles && isSolidWallTile(tiles, Math.floor(nextX), Math.floor(p.y))) {
      const hitWall = castWallSplatter(tiles, p.x, p.y, Math.max(0.32, p.z + 0.2), p.vx, 0, 1.2);
      if (hitWall.hit && Math.abs(p.vx) > 1.2) {
        pushCapped(
          system.wallDecals,
          {
            id: system.nextId++,
            x: hitWall.x,
            y: hitWall.y,
            z: hitWall.z,
            nx: hitWall.nx,
            ny: hitWall.ny,
            width: 0.45 + rand() * 0.25,
            height: 0.52 + rand() * 0.28,
            color: p.ichorColor,
            alpha: 0.9,
            dripLen: 0.25 + rand() * 0.25,
            seed: rand() * 6.28,
            tileX: hitWall.tileX,
            tileY: hitWall.tileY,
          },
          WALL_SPLATTER_CAP
        );
        system.stats.wallSplatters += 1;
      }
      p.vx = -p.vx * 0.42;
    } else {
      p.x = nextX;
    }

    if (tiles && isSolidWallTile(tiles, Math.floor(p.x), Math.floor(nextY))) {
      const hitWall = castWallSplatter(tiles, p.x, p.y, Math.max(0.32, p.z + 0.2), 0, p.vy, 1.2);
      if (hitWall.hit && Math.abs(p.vy) > 1.2) {
        pushCapped(
          system.wallDecals,
          {
            id: system.nextId++,
            x: hitWall.x,
            y: hitWall.y,
            z: hitWall.z,
            nx: hitWall.nx,
            ny: hitWall.ny,
            width: 0.45 + rand() * 0.25,
            height: 0.52 + rand() * 0.28,
            color: p.ichorColor,
            alpha: 0.9,
            dripLen: 0.25 + rand() * 0.25,
            seed: rand() * 6.28,
            tileX: hitWall.tileX,
            tileY: hitWall.tileY,
          },
          WALL_SPLATTER_CAP
        );
        system.stats.wallSplatters += 1;
      }
      p.vy = -p.vy * 0.42;
    } else {
      p.y = nextY;
    }

    p.vz -= gravity * dt;
    p.z += p.vz * dt;

    p.yaw += p.vYaw * dt;
    p.pitch += p.vPitch * dt;
    p.roll += p.vRoll * dt;

    if (p.z <= 0) {
      p.z = 0;
      if (Math.abs(p.vz) > 1.25 && p.bounces < 3) {
        p.vz = -p.vz * 0.34;
        p.vx *= 0.78;
        p.vy *= 0.78;
        p.vYaw *= 0.65;
        p.vPitch *= 0.62;
        p.vRoll *= 0.62;
        p.bounces += 1;
        // Impact splash puddle on first hard bounce
        if (p.bounces === 1) {
          pushCapped(
            system.floorDecals,
            {
              type: 'puddle',
              x: p.x,
              y: p.y,
              rx: (p.isBoss ? 0.85 : 0.44) + rand() * 0.2,
              ry: (p.isBoss ? 0.7 : 0.36) + rand() * 0.16,
              angle: Math.atan2(p.vy, p.vx),
              color: p.ichorColor,
              alpha: 0.86,
              wetness: 0.94,
              seed: rand() * 6.28,
              cauterized: false,
            },
            GORE_DECAL_CAP
          );
        }
      } else {
        p.vz = 0;
        p.grounded = true;
        const slideDrag = Math.exp(-3.6 * dt);
        p.vx *= slideDrag;
        p.vy *= slideDrag;
        p.vYaw *= Math.exp(-7.5 * dt);
        p.vPitch *= Math.exp(-7.5 * dt);
        p.vRoll *= Math.exp(-7.5 * dt);
      }

      // Carmageddon / Postal / Killdozer dragged blood skid-smear trail while sliding
      const spd = Math.hypot(p.vx, p.vy);
      if (spd > 0.35) {
        const moved = Math.hypot(p.x - p.lastSmearX, p.y - p.lastSmearY);
        p.smearDist += moved;
        if (moved >= 0.2) {
          const slideAngle = Math.atan2(p.vy, p.vx);
          pushCapped(
            system.floorDecals,
            {
              type: 'smear',
              x: (p.x + p.lastSmearX) * 0.5,
              y: (p.y + p.lastSmearY) * 0.5,
              rx: clamp(moved * 0.85 + 0.24, 0.28, 0.72),
              ry: (p.isBoss ? 0.34 : 0.21) + rand() * 0.08,
              angle: slideAngle,
              color: p.ichorColor,
              alpha: clamp(0.84 - p.age * 0.04, 0.42, 0.86),
              wetness: 0.96,
              seed: rand() * 6.28,
              cauterized: false,
            },
            GORE_DECAL_CAP
          );
          system.stats.floorSmears += 1;
          p.lastSmearX = p.x;
          p.lastSmearY = p.y;
        }
      }
    }
  }

  // 2) Step bouncing bone/horn/chitin gib chunks
  for (let i = system.gibs.length - 1; i >= 0; i--) {
    const g = system.gibs[i];
    g.age += dt;
    if (g.age >= g.maxAge) {
      system.gibs.splice(i, 1);
      continue;
    }
    const nx = g.x + g.vx * dt;
    const ny = g.y + g.vy * dt;
    if (tiles && isSolidWallTile(tiles, Math.floor(nx), Math.floor(g.y))) {
      g.vx = -g.vx * 0.5;
    } else {
      g.x = nx;
    }
    if (tiles && isSolidWallTile(tiles, Math.floor(g.x), Math.floor(ny))) {
      g.vy = -g.vy * 0.5;
    } else {
      g.y = ny;
    }
    g.vz -= gravity * dt;
    g.z += g.vz * dt;
    g.rx += g.vrx * dt;
    g.ry += g.vry * dt;
    g.rz += g.vrz * dt;
    if (g.z <= 0) {
      g.z = 0;
      if (Math.abs(g.vz) > 1.1 && g.bounces < 3) {
        g.vz = -g.vz * 0.42;
        g.vx *= 0.74;
        g.vy *= 0.74;
        g.bounces += 1;
      } else {
        g.vz = 0;
        const drag = Math.exp(-5.0 * dt);
        g.vx *= drag;
        g.vy *= drag;
        g.vrx *= drag;
        g.vry *= drag;
        g.vrz *= drag;
      }
    }
  }

  // 3) Step arterial blood/ichor droplets (landing droplets paint glossy floor flecks)
  for (let i = system.droplets.length - 1; i >= 0; i--) {
    const d = system.droplets[i];
    d.age += dt;
    if (d.age >= d.maxAge) {
      system.droplets.splice(i, 1);
      continue;
    }
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.vz -= gravity * 0.92 * dt;
    d.z += d.vz * dt;
    if (d.z <= 0 && !d.grounded) {
      d.z = 0;
      d.grounded = true;
      d.vx = 0;
      d.vy = 0;
      d.vz = 0;
      if (rand() < 0.34) {
        pushCapped(
          system.floorDecals,
          {
            type: 'spray',
            x: d.x,
            y: d.y,
            rx: 0.12 + rand() * 0.14,
            ry: 0.09 + rand() * 0.1,
            angle: rand() * 6.28,
            color: d.color,
            alpha: 0.76,
            wetness: 0.92,
            seed: rand() * 6.28,
            cauterized: false,
          },
          GORE_DECAL_CAP
        );
      }
      system.droplets.splice(i, 1);
    }
  }

  // 4) Step destructible gothic prop rubble & burning coals
  for (let i = system.debris.length - 1; i >= 0; i--) {
    const r = system.debris[i];
    r.age += dt;
    if (r.age >= r.maxAge) {
      system.debris.splice(i, 1);
      continue;
    }
    const nx = r.x + r.vx * dt;
    const ny = r.y + r.vy * dt;
    if (tiles && isSolidWallTile(tiles, Math.floor(nx), Math.floor(r.y))) {
      r.vx = -r.vx * 0.45;
    } else {
      r.x = nx;
    }
    if (tiles && isSolidWallTile(tiles, Math.floor(r.x), Math.floor(ny))) {
      r.vy = -r.vy * 0.45;
    } else {
      r.y = ny;
    }
    r.vz -= gravity * dt;
    r.z += r.vz * dt;
    r.rx += r.vrx * dt;
    r.ry += r.vry * dt;
    r.rz += r.vrz * dt;
    if (r.z <= 0) {
      r.z = 0;
      if (Math.abs(r.vz) > 1.0 && r.bounces < 3) {
        r.vz = -r.vz * 0.36;
        r.vx *= 0.72;
        r.vy *= 0.72;
        r.bounces += 1;
      } else {
        r.vz = 0;
        const drag = Math.exp(-5.4 * dt);
        r.vx *= drag;
        r.vy *= drag;
        r.vrx *= drag;
        r.vry *= drag;
        r.vrz *= drag;
      }
    }
  }

  return frame;
}

/**
 * Compact gore telemetry snapshot for HUD indicators and automated QA hooks.
 */
export function getGoreTelemetry(system) {
  if (!system) {
    return {
      halves: 0,
      gibs: 0,
      droplets: 0,
      floorDecals: 0,
      wallDecals: 0,
      debris: 0,
      killCamActive: false,
      killCamEnabled: false,
      zoom: 1.0,
      timeScale: 1.0,
      stats: {},
    };
  }
  return {
    halves: system.halves.length,
    gibs: system.gibs.length,
    droplets: system.droplets.length,
    floorDecals: system.floorDecals.length,
    wallDecals: system.wallDecals.length,
    debris: system.debris.length,
    killCamActive: system.killCam.active,
    killCamEnabled: system.killCam.enabled,
    zoom: Number(system.killCam.zoom.toFixed(3)),
    manualZoom: Number(system.killCam.manualZoom.toFixed(3)),
    timeScale: Number(system.killCam.timeScale.toFixed(3)),
    stats: { ...system.stats },
  };
}
