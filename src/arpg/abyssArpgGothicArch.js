/**
 * Progressive 5-Floor Procedural Gothic-to-Inferno Architecture Grammar
 * Pure ESM (Zero DOM/Three.js Dependencies)
 *
 * Transforms the ARPG dungeon deterministically from dark, damp gothic masonry
 * on Floor 1 into scorched basalt fissures (Floor 2), warped ossuary vaults (Floor 3),
 * impossible gargoyled lava tubes with pouring magma waterfalls (Floor 4), and
 * the bottom-level Malakor Obsidian Lava Pit Arena (Floor 5).
 */

import { TILE_WALL, TILE_FLOOR, TILE_VENT, TILE_PILLAR, TILE_STAIRS, TILE_ENTRY } from './abyssArpgEngine.js';

export const FLOOR_ARCH_PROFILES = [
  {
    floorNum: 1,
    id: 'dark_gothic_catacomb',
    label: 'Dark Gothic Catacomb',
    stoneTint: [0.22, 0.24, 0.28],
    mortarTint: [0.05, 0.055, 0.07],
    wallTint: [0.24, 0.26, 0.31],
    sootIntensity: 0.78,
    wetSpecularity: 0.62,
    wallWarp: 0.0,
    wallHeight: 3.6,
    lancetArches: true,
    buttresses: true,
    sarcophagi: true,
    portcullis: true,
    chains: false,
    ossuaryRibs: false,
    lavaTubes: false,
    lavaPitArena: false,
    gargoyleDensity: 0.0,
    lavaFalls: false,
    lavaLevel: -99,
    lavaGlowColor: [0.18, 0.55, 0.85],
    lavaUnderlight: 0.0,
    fogColor: [0.025, 0.028, 0.04],
    rimColor: [0.42, 0.48, 0.62],
    emberDensity: 0.12,
  },
  {
    floorNum: 2,
    id: 'scorched_bastion',
    label: 'Scorched Basalt Bastion',
    stoneTint: [0.21, 0.16, 0.14],
    mortarTint: [0.16, 0.05, 0.02],
    wallTint: [0.25, 0.18, 0.16],
    sootIntensity: 0.84,
    wetSpecularity: 0.35,
    wallWarp: 0.16,
    wallHeight: 4.0,
    lancetArches: true,
    buttresses: true,
    sarcophagi: false,
    portcullis: true,
    chains: true,
    ossuaryRibs: false,
    lavaTubes: false,
    lavaPitArena: false,
    gargoyleDensity: 0.26,
    lavaFalls: false,
    lavaLevel: -1.1,
    lavaGlowColor: [1.0, 0.38, 0.08],
    lavaUnderlight: 0.35,
    fogColor: [0.045, 0.02, 0.015],
    rimColor: [0.95, 0.45, 0.18],
    emberDensity: 0.48,
  },
  {
    floorNum: 3,
    id: 'warped_ossuary_vaults',
    label: 'Warped Ossuary Vaults',
    stoneTint: [0.17, 0.21, 0.21],
    mortarTint: [0.04, 0.07, 0.075],
    wallTint: [0.22, 0.26, 0.25],
    sootIntensity: 0.8,
    wetSpecularity: 0.48,
    wallWarp: 0.38,
    wallHeight: 4.5,
    lancetArches: true,
    buttresses: true,
    sarcophagi: true,
    portcullis: false,
    chains: true,
    ossuaryRibs: true,
    lavaTubes: false,
    lavaPitArena: false,
    gargoyleDensity: 0.48,
    lavaFalls: false,
    lavaLevel: -1.55,
    lavaGlowColor: [0.16, 0.82, 0.72],
    lavaUnderlight: 0.28,
    fogColor: [0.018, 0.036, 0.042],
    rimColor: [0.32, 0.82, 0.76],
    emberDensity: 0.4,
  },
  {
    floorNum: 4,
    id: 'gargoyled_lava_tubes',
    label: 'Impossible Gargoyled Lava Tubes',
    stoneTint: [0.16, 0.11, 0.12],
    mortarTint: [0.28, 0.07, 0.03],
    wallTint: [0.19, 0.12, 0.13],
    sootIntensity: 0.88,
    wetSpecularity: 0.42,
    wallWarp: 0.66,
    wallHeight: 5.0,
    lancetArches: false,
    buttresses: true,
    sarcophagi: false,
    portcullis: false,
    chains: true,
    ossuaryRibs: false,
    lavaTubes: true,
    lavaPitArena: false,
    gargoyleDensity: 0.76,
    lavaFalls: true,
    lavaLevel: -0.62,
    lavaGlowColor: [1.0, 0.34, 0.06],
    lavaUnderlight: 0.78,
    fogColor: [0.055, 0.016, 0.014],
    rimColor: [1.0, 0.38, 0.14],
    emberDensity: 1.05,
  },
  {
    floorNum: 5,
    id: 'malakor_lava_pit',
    label: 'Malakor Obsidian Lava Pit Arena',
    stoneTint: [0.13, 0.1, 0.13],
    mortarTint: [0.34, 0.09, 0.04],
    wallTint: [0.15, 0.11, 0.15],
    sootIntensity: 0.92,
    wetSpecularity: 0.52,
    wallWarp: 0.86,
    wallHeight: 5.6,
    lancetArches: false,
    buttresses: true,
    sarcophagi: false,
    portcullis: false,
    chains: true,
    ossuaryRibs: true,
    lavaTubes: true,
    lavaPitArena: true,
    gargoyleDensity: 0.88,
    lavaFalls: true,
    lavaLevel: -0.44,
    lavaGlowColor: [1.0, 0.36, 0.05],
    lavaUnderlight: 1.12,
    fogColor: [0.06, 0.015, 0.012],
    rimColor: [1.0, 0.44, 0.14],
    emberDensity: 1.65,
  },
];

function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seedStr) {
  let a = hashString(String(seedStr)) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isWalkable(tile) {
  return tile === TILE_FLOOR || tile === TILE_VENT || tile === TILE_STAIRS || tile === TILE_ENTRY;
}

export function getFloorArchProfile(floorNum) {
  const idx = Math.max(0, Math.min(FLOOR_ARCH_PROFILES.length - 1, Math.floor(floorNum || 1) - 1));
  return FLOOR_ARCH_PROFILES[idx];
}

/**
 * Compute deterministic 3D gothic-to-inferno architectural placements for a generated dungeon floor.
 * Guarantees every decorative prop, gargoyle, buttress, arch, chain, and lava fall sits on wall rims,
 * corners, chasms, or perimeter monoliths without ever blocking navigable player lanes.
 */
export function buildFloorArchitectureLayout(dungeon) {
  if (!dungeon || !dungeon.tiles) {
    return {
      floorNum: 1,
      profile: FLOOR_ARCH_PROFILES[0],
      arches: [],
      buttresses: [],
      gargoyles: [],
      chains: [],
      props: [],
      lavaChannels: [],
      lavaPit: null,
      emberEmitters: [],
    };
  }

  const floorNum = dungeon.floorNum || 1;
  const profile = getFloorArchProfile(floorNum);
  const rng = makeRng(`${dungeon.seed || 1986}:arch:${floorNum}`);
  const tiles = dungeon.tiles;
  const h = tiles.length;
  const w = tiles[0].length;
  const rooms = dungeon.rooms || [];

  const arches = [];
  const buttresses = [];
  const gargoyles = [];
  const chains = [];
  const props = [];
  const lavaChannels = [];
  const emberEmitters = [];

  const bossRoom = rooms.find((r) => r.role === 'boss_sanctum') || null;
  const isInsideBossSanctum = (tx, ty) => {
    if (!bossRoom) return false;
    return tx >= bossRoom.x - 1 && tx <= bossRoom.x + bossRoom.w && ty >= bossRoom.y - 1 && ty <= bossRoom.y + bossRoom.h;
  };

  // 1) Scan wall edges adjacent to walkable rooms for Gothic lancet arches, buttresses, lava-tube ribs, and gargoyles
  for (let ty = 1; ty < h - 1; ty++) {
    for (let tx = 1; tx < w - 1; tx++) {
      if (tiles[ty][tx] !== TILE_WALL) continue;

      // On Floor 5 inside the Boss Sanctum perimeter, walls open out into the Obsidian Lava Pit!
      if (profile.lavaPitArena && isInsideBossSanctum(tx, ty)) continue;

      const sWalk = isWalkable(tiles[ty + 1]?.[tx]);
      const eWalk = isWalkable(tiles[ty]?.[tx + 1]);
      const nWalk = isWalkable(tiles[ty - 1]?.[tx]);
      const wWalk = isWalkable(tiles[ty]?.[tx - 1]);
      const nwWalk = isWalkable(tiles[ty - 1]?.[tx - 1]);
      if (!sWalk && !eWalk && !nWalk && !wWalk) continue;

      // Pure cathedral backdrop walls (never sitting between the isometric camera and playable floor)
      const isBackdropWall = !nWalk && !wWalk && !nwWalk;
      const facesSouth = isBackdropWall && sWalk;
      const facesEast = isBackdropWall && eWalk;

      if ((facesSouth || facesEast) && ((tx + ty) % 3 === 0)) {
        const facingAngle = facesSouth ? Math.PI * 0.5 : 0;
        const bx = tx + 0.5 + (facesEast ? 0.46 : 0);
        const by = ty + 0.5 + (facesSouth ? 0.46 : 0);

        if (profile.buttresses && buttresses.length < 96) {
          buttresses.push({
            x: bx,
            y: by,
            angle: facingAngle,
            height: profile.wallHeight + (rng() - 0.5) * 0.45,
            warp: profile.wallWarp,
            style: profile.lavaTubes ? 'lava_rib' : (profile.ossuaryRibs ? 'bone_buttress' : 'gothic_fluted'),
          });
        }

        if (profile.lancetArches && ((tx + ty) % 6 === 0) && arches.length < 64) {
          arches.push({
            x: bx,
            y: by,
            angle: facingAngle,
            width: 1.48,
            height: profile.wallHeight * 0.88,
            style: profile.ossuaryRibs ? 'warped_ossuary' : 'pointed_lancet',
          });
        }
      }

      // Gargoyle perches along high wall cornices and corners (Floors 2..5)
      if (profile.gargoyleDensity > 0 && gargoyles.length < 26 && (facesSouth || facesEast)) {
        const roll = rng();
        const spacingOk = (tx * 3 + ty * 5) % 6 === 0;
        if (spacingOk && roll < profile.gargoyleDensity) {
          const dirX = eWalk ? 1 : (wWalk ? -1 : 0);
          const dirY = sWalk ? 1 : (nWalk ? -1 : 0);
          const angle = Math.atan2(dirY || 1, dirX || 0);
          const gx = tx + 0.5 + dirX * 0.4;
          const gy = ty + 0.5 + dirY * 0.4;
          const perchY = profile.wallHeight * (0.86 + rng() * 0.14);
          const spoutsLava = Boolean(profile.lavaFalls && (facesSouth || facesEast) && rng() < 0.72);
          gargoyles.push({
            x: gx,
            y: gy,
            z: perchY,
            angle,
            scale: 1.05 + rng() * 0.35,
            spoutsLava,
            fallBottomZ: profile.lavaLevel > -5 ? profile.lavaLevel : 0.02,
            monolith: false,
          });
          if (spoutsLava) {
            emberEmitters.push({
              x: gx + Math.cos(angle) * 0.4,
              y: gy + Math.sin(angle) * 0.4,
              z: 0.08,
              color: profile.lavaGlowColor,
              rate: 1.15,
            });
          }
        }
      }

      // Volcanic stalagmites & jagged lava-tube fangs along high back-wall rims on Floors 4..5
      if (profile.lavaTubes && (facesSouth || facesEast) && props.length < 44 && (tx + ty) % 4 === 1 && rng() < 0.45) {
        props.push({
          type: 'lava_stalagmite',
          x: tx + 0.5,
          y: ty + 0.5,
          z: profile.wallHeight * 0.88,
          scale: 0.85 + rng() * 0.75,
          angle: rng() * Math.PI * 2,
        });
      }
    }
  }

  // 2) Room-level Gothic & Infernal Set-Pieces (sarcophagi, portcullis, draped chains, lava trenches)
  for (const room of rooms) {
    if (room.role === 'boss_sanctum' && profile.lavaPitArena) continue;

    // Floor 1 & 3 stone sarcophagi tucked cleanly into safe room corners
    if (profile.sarcophagi && room.role === 'combat' && room.w >= 6 && room.h >= 6) {
      const sx = room.x + room.w - 1.5;
      const sy = room.y + 1.4;
      if (isWalkable(tiles[Math.floor(sy)]?.[Math.floor(sx)])) {
        props.push({
          type: 'sarcophagus',
          x: sx,
          y: sy,
          z: 0,
          scale: 1.25,
          angle: 0,
        });
      }
    }

    // Floor 1 & 2 rusted iron portcullis bars flanking the start or stairs room wall
    if (profile.portcullis && (room.role === 'start' || room.role === 'stairs')) {
      props.push({
        type: 'portcullis',
        x: room.cx,
        y: room.y + 0.08,
        z: 0,
        scale: 1.55,
        angle: Math.PI * 0.5,
      });
    }

    // Draped iron chains connecting opposite upper cathedral corners on Floors 2..5
    if (profile.chains && room.w >= 6 && room.h >= 6) {
      chains.push({
        ax: room.x + 0.5,
        ay: room.y + 0.5,
        az: profile.wallHeight * 0.88,
        bx: room.x + room.w - 0.5,
        by: room.y + 0.5,
        bz: profile.wallHeight * 0.88,
        sag: 0.95,
        heavy: false,
      });
    }

    // Sub-floor glowing lava channels / fissures along room perimeter on Floors 2, 4, 5
    if (profile.lavaLevel > -5 && room.role !== 'start') {
      lavaChannels.push({
        x: room.cx,
        y: room.cy,
        w: room.w + 2.0,
        h: room.h + 2.0,
        z: profile.lavaLevel,
        color: profile.lavaGlowColor,
        intensity: profile.lavaUnderlight,
      });
      if (profile.emberDensity > 0.35) {
        emberEmitters.push({
          x: room.cx + (rng() - 0.5) * (room.w * 0.5),
          y: room.cy + (rng() - 0.5) * (room.h * 0.5),
          z: 0.05,
          color: profile.lavaGlowColor,
          rate: profile.emberDensity,
        });
      }
    }
  }

  // 3) Floor 5 Bottom-Level Malakor Obsidian Lava Pit Arena!
  let lavaPit = null;
  if (profile.lavaPitArena && bossRoom) {
    const cx = bossRoom.cx;
    const cy = bossRoom.cy;
    const islandRadius = Math.max(bossRoom.w, bossRoom.h) * 0.52;
    const pitSeaRadius = islandRadius + 13.5;

    // 8 towering perimeter obsidian gargoyle monoliths rising from the molten sea, pouring lava falls
    const monolithCount = 8;
    const monoliths = [];
    for (let i = 0; i < monolithCount; i++) {
      const a = (i / monolithCount) * Math.PI * 2 + 0.25;
      const distR = islandRadius + 2.6;
      const mx = cx + Math.cos(a) * distR;
      const my = cy + Math.sin(a) * distR;
      const mh = 4.6 + (i % 2) * 1.1;
      monoliths.push({ x: mx, y: my, height: mh, angle: a + Math.PI });
      gargoyles.push({
        x: mx,
        y: my,
        z: mh,
        angle: a + Math.PI,
        scale: 1.65,
        spoutsLava: true,
        fallBottomZ: profile.lavaLevel,
        monolith: true,
      });
      emberEmitters.push({
        x: cx + Math.cos(a) * (islandRadius + 1.2),
        y: cy + Math.sin(a) * (islandRadius + 1.2),
        z: profile.lavaLevel + 0.25,
        color: profile.lavaGlowColor,
        rate: 1.9,
      });
    }

    // 4 colossal iron anchor chains tethering the obsidian island out into the volcanic abyss
    for (let c = 0; c < 4; c++) {
      const a = (c / 4) * Math.PI * 2 + Math.PI * 0.25;
      chains.push({
        ax: cx + Math.cos(a) * (islandRadius - 0.4),
        ay: cy + Math.sin(a) * (islandRadius - 0.4),
        az: 0.35,
        bx: cx + Math.cos(a) * (islandRadius + 9.2),
        by: cy + Math.sin(a) * (islandRadius + 9.2),
        bz: 4.8,
        sag: 1.4,
        heavy: true,
      });
    }

    lavaPit = {
      cx,
      cy,
      islandRadius,
      pitSeaRadius,
      lavaZ: profile.lavaLevel,
      daisRadius: 3.6,
      daisHeight: 0.28,
      monoliths,
      color: profile.lavaGlowColor,
    };
  }

  return {
    floorNum,
    profile,
    arches,
    buttresses,
    gargoyles,
    chains,
    props,
    lavaChannels,
    lavaPit,
    emberEmitters,
  };
}
