// Coronado Cowboys: 3-Tier Distance-Adaptive Fractal Greebling System (Stratum I & II)
// 100% Procedural Geometry & GLSL3 PBR + Procedural CanvasTexture Stencil Plaques.
// All pure-JS geometry grammar, golden-ratio BSP subdivision, LOD weight math, and
// flight-corridor clearance checks run cleanly under Node.js (`node --test`) without DOM/WebGL.

import * as THREE from 'three';

export const GOLDEN_RATIO = 1.61803398875;
const INV_PHI = 1 / GOLDEN_RATIO; // ~0.61803398875
const COMP_PHI = 1 - INV_PHI;     // ~0.38196601125

export const GREEBLE_LOD_TIERS = Object.freeze({
  MACRO_DIST: 45,
  MESO_DIST: 14,
  MICRO_FADE_START: 18,
  MICRO_FADE_FULL: 11
});

export const GREEBLE_ARCHETYPES = Object.freeze({
  0: Object.freeze(['buttress', 'cable_tray', 'anchor_plate', 'duct_trunk']),
  1: Object.freeze(['pipe_manifold', 'louver_fan', 'breaker_cabinet', 'drain_grate', 'service_ladder']),
  2: Object.freeze([
    'rivet_cluster',
    'valve_wheel',
    'pipe_clamp',
    'pressure_gauge',
    'stencil_plaque',
    'floodlight_cage',
    'tie_ring',
    'mineral_crystal'
  ])
});

export const STENCIL_PLAQUE_LABELS = Object.freeze([
  { top: 'SECTOR S-4', sub: 'GROOM LAKE // LVL 01', accent: '#d8a632', bg: '#262b24' },
  { top: 'BLAST ZONE', sub: 'STAND CLEAR OF DOORS', accent: '#e08b22', bg: '#2c221b' },
  { top: 'HIGH VOLTAGE', sub: '480V 3-PHASE BUS', accent: '#e8b62c', bg: '#242528' },
  { top: 'AIRLOCK 04', sub: 'SEAL PRESSURE 14.7 PSI', accent: '#58b8c8', bg: '#1e272b' },
  { top: 'BAY 01', sub: 'HANGAR APRON NORTH', accent: '#d6a434', bg: '#252a25' },
  { top: 'BAY 02', sub: 'ORDNANCE TRANSFER', accent: '#d6a434', bg: '#252a25' },
  { top: 'BAY 03', sub: 'EXCAVATION SHAFT C', accent: '#d88c28', bg: '#28231e' },
  { top: 'BAY 04', sub: 'SEISMIC SHORING RING', accent: '#d88c28', bg: '#28231e' },
  { top: 'BAY 05', sub: 'BREACH SEAL ACCESS', accent: '#44d0e0', bg: '#1c2429' }
]);

// ==================== PURE-JS DETERMINISTIC HASHING & MATH ====================
function hashInt(n) {
  let x = (n | 0) ^ 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}

function hashSeed(seed, a = 0, b = 0) {
  let h = hashInt((seed | 0) ^ Math.imul(a | 0, 0x27d4eb2d));
  h = hashInt(h ^ Math.imul(b | 0, 0x165667b1));
  return h;
}

function seedToUnit(h) {
  return (h >>> 0) / 4294967296;
}

function themeTagHash(theme) {
  const s = String(theme || 'cheyenne');
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function smoothstep01(e0, e1, x) {
  if (Math.abs(e1 - e0) < 1e-8) return x >= e1 ? 1 : 0;
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

function pickArchetypeKind(tier, cellSeed, theme, width, height) {
  const r = seedToUnit(hashSeed(cellSeed, 71, tier + 1));
  const isBasalt = theme === 'basalt' || theme === 'stratum2';
  const isHybrid = theme === 'hybrid';
  const aspect = width / Math.max(0.01, height);

  if (tier === 0) {
    if (aspect > 1.75 && r < 0.55) return r < 0.28 ? 'cable_tray' : 'duct_trunk';
    if (aspect < 0.65 && r < 0.55) return 'buttress';
    const list = GREEBLE_ARCHETYPES[0];
    return list[Math.floor(r * list.length) % list.length];
  }

  if (tier === 1) {
    if (aspect < 0.58 && r < 0.45) return 'service_ladder';
    if (aspect > 1.65 && r < 0.42) return r < 0.22 ? 'pipe_manifold' : 'drain_grate';
    const list = GREEBLE_ARCHETYPES[1];
    return list[Math.floor(r * list.length) % list.length];
  }

  // Tier 2 (Micro)
  if (isBasalt) {
    if (r < 0.34) return 'mineral_crystal';
    const basaltMicro = ['stencil_plaque', 'floodlight_cage', 'rivet_cluster', 'tie_ring', 'valve_wheel', 'pipe_clamp', 'pressure_gauge'];
    const idx = Math.floor(((r - 0.34) / 0.66) * basaltMicro.length) % basaltMicro.length;
    return basaltMicro[idx];
  }
  if (isHybrid && r < 0.16) return 'mineral_crystal';
  const cheyMicro = ['rivet_cluster', 'valve_wheel', 'pipe_clamp', 'pressure_gauge', 'stencil_plaque', 'floodlight_cage', 'tie_ring'];
  return cheyMicro[Math.floor(r * cheyMicro.length) % cheyMicro.length];
}

/**
 * Deterministic seeded recursive golden-ratio BSP panel subdivider.
 * Partitions rectangular bounds { u0, u1, v0, v1 } into exact non-overlapping sub-panels
 * using 0.382 / 0.618 golden-ratio splits with seeded jitter up to `depth` (0..3).
 * Returns leaf cells: { u0, u1, v0, v1, width, height, depth, tier, kind, seed }.
 */
export function subdividePanelRecursive(bounds, depth = 2, seed = 1986, theme = 'cheyenne') {
  const rawU0 = Number(bounds?.u0 ?? 0);
  const rawU1 = Number(bounds?.u1 ?? 4);
  const rawV0 = Number(bounds?.v0 ?? 0);
  const rawV1 = Number(bounds?.v1 ?? 3);
  const u0 = Math.min(rawU0, rawU1);
  const u1 = Math.max(rawU0, rawU1);
  const v0 = Math.min(rawV0, rawV1);
  const v1 = Math.max(rawV0, rawV1);

  const maxDepth = clamp(Math.floor(Number(depth) || 0), 0, 3);
  const baseSeed = hashSeed(Number(seed) | 0, themeTagHash(theme), 1337);
  const leaves = [];

  function recurse(cu0, cu1, cv0, cv1, level, minorCount, nodeSeed) {
    const width = cu1 - cu0;
    const height = cv1 - cv0;

    if (level >= maxDepth) {
      const tier = maxDepth === 0 ? 0 : Math.min(2, minorCount);
      const kind = pickArchetypeKind(tier, nodeSeed, theme, width, height);
      leaves.push({
        u0: cu0,
        u1: cu1,
        v0: cv0,
        v1: cv1,
        width,
        height,
        depth: level,
        tier,
        kind,
        seed: nodeSeed >>> 0
      });
      return;
    }

    const rAxis = seedToUnit(hashSeed(nodeSeed, level + 1, 11));
    const rFlip = seedToUnit(hashSeed(nodeSeed, level + 1, 23));
    const rJit = seedToUnit(hashSeed(nodeSeed, level + 1, 37));

    // Prefer splitting the longer axis to keep panels architecturally legible; allow seeded flip near square
    const ratioUV = width / Math.max(1e-5, height);
    let splitU;
    if (ratioUV > 1.28) splitU = true;
    else if (ratioUV < 1 / 1.28) splitU = false;
    else splitU = rAxis < 0.5;

    // Golden-ratio 0.382 / 0.618 split with slight seeded variation (+/- 0.045)
    const jitter = (rJit - 0.5) * 0.09;
    const minorFirst = rFlip < 0.5;
    const splitFrac = clamp((minorFirst ? COMP_PHI : INV_PHI) + jitter, 0.31, 0.69);

    const seedA = hashSeed(nodeSeed, level * 3 + 1, 101);
    const seedB = hashSeed(nodeSeed, level * 3 + 2, 211);
    const minorA = minorCount + (minorFirst ? 1 : 0);
    const minorB = minorCount + (minorFirst ? 0 : 1);

    if (splitU) {
      const uMid = cu0 + width * splitFrac;
      recurse(cu0, uMid, cv0, cv1, level + 1, minorA, seedA);
      recurse(uMid, cu1, cv0, cv1, level + 1, minorB, seedB);
    } else {
      const vMid = cv0 + height * splitFrac;
      recurse(cu0, cu1, cv0, vMid, level + 1, minorA, seedA);
      recurse(cu0, cu1, vMid, cv1, level + 1, minorB, seedB);
    }
  }

  recurse(u0, u1, v0, v1, 0, 0, baseSeed);
  return leaves;
}

/**
 * Smoothstep distance-adaptive LOD weights for Macro (Tier 0), Meso (Tier 1), and Micro (Tier 2).
 * - macro: always 1.0
 * - meso:  ramps smoothly from 0 at 48 * scale to 1 at 34 * scale
 * - micro: ramps smoothly from 0 at 18 * scale (MICRO_FADE_START) to 1 at 11 * scale (MICRO_FADE_FULL)
 */
export function computeLodWeights(dist, lodRadiusScale = 1.0) {
  const d = Math.max(0, Number(dist) || 0);
  const scale = Math.max(0.1, Number(lodRadiusScale) || 1.0);
  const microStart = GREEBLE_LOD_TIERS.MICRO_FADE_START * scale;
  const microFull = GREEBLE_LOD_TIERS.MICRO_FADE_FULL * scale;
  const mesoStart = 48.0 * scale;
  const mesoFull = 34.0 * scale;

  const micro = 1.0 - smoothstep01(microFull, microStart, d);
  const meso = 1.0 - smoothstep01(mesoFull, mesoStart, d);
  return { macro: 1.0, meso, micro };
}

function toVec3Arr(p) {
  if (Array.isArray(p)) return [p[0] || 0, p[1] || 0, p[2] || 0];
  return [p?.x || 0, p?.y || 0, p?.z || 0];
}

function extentRadius(halfExtent) {
  if (typeof halfExtent === 'number') return Math.max(0, halfExtent);
  if (Array.isArray(halfExtent)) {
    return Math.hypot(halfExtent[0] || 0, halfExtent[1] || 0, halfExtent[2] || 0);
  }
  if (halfExtent && typeof halfExtent === 'object') {
    return Math.hypot(halfExtent.x || 0, halfExtent.y || 0, halfExtent.z || 0);
  }
  return 0;
}

function distPointToSegment3D(p, a, b) {
  const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
  const lenSq = abx * abx + aby * aby + abz * abz;
  if (lenSq < 1e-8) return Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]);
  const t = clamp(((p[0] - a[0]) * abx + (p[1] - a[1]) * aby + (p[2] - a[2]) * abz) / lenSq, 0, 1);
  const cx = a[0] + abx * t;
  const cy = a[1] + aby * t;
  const cz = a[2] + abz * t;
  return Math.hypot(p[0] - cx, p[1] - cy, p[2] - cz);
}

/**
 * Verifies that a greeble at `worldPos` with bounding `halfExtent` keeps at least
 * `shipRadius + margin` clearance from the navigable flight centerline of `roomOrEdge`
 * (supports a room descriptor, an edge descriptor with `curvePts`, or a full `{ rooms, edges }` graph).
 */
export function verifyGreebleClearance(worldPos, halfExtent, roomOrEdge, shipRadius = 1.45, margin = 0.75) {
  if (!roomOrEdge) return true;
  const p = toVec3Arr(worldPos);
  const ext = extentRadius(halfExtent);
  const minRequired = Math.max(0, Number(shipRadius) || 0) + Math.max(0, Number(margin) || 0);

  // Full graph object
  if (Array.isArray(roomOrEdge.rooms) && Array.isArray(roomOrEdge.edges)) {
    for (let i = 0; i < roomOrEdge.rooms.length; i++) {
      if (!verifyGreebleClearance(p, ext, roomOrEdge.rooms[i], shipRadius, margin)) return false;
    }
    for (let i = 0; i < roomOrEdge.edges.length; i++) {
      if (!verifyGreebleClearance(p, ext, roomOrEdge.edges[i], shipRadius, margin)) return false;
    }
    return true;
  }

  // Edge / tunnel descriptor
  if (Array.isArray(roomOrEdge.curvePts) && roomOrEdge.curvePts.length >= 2) {
    const pts = roomOrEdge.curvePts;
    let minD = Infinity;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = distPointToSegment3D(p, pts[i], pts[i + 1]);
      if (d < minD) minD = d;
    }
    return (minD - ext) >= minRequired;
  }

  // Room descriptor
  if (roomOrEdge.pos) {
    const c = toVec3Arr(roomOrEdge.pos);
    const dCenter = Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]);
    return (dCenter - ext) >= minRequired;
  }

  return true;
}

// ==================== PURE-JS PROCEDURAL ARCHETYPE GEOMETRY BUILDER ====================
function createGeoBuilder() {
  const pos = [];
  const nrm = [];
  const uvs = [];
  const col = [];
  const props = []; // [roughness, metallic, emissiveTag]
  const idx = [];
  let vCount = 0;

  const pushVert = (px, py, pz, nx, ny, nz, u, v, rgb, rough, metal, emis) => {
    pos.push(px, py, pz);
    nrm.push(nx, ny, nz);
    uvs.push(u, v);
    col.push(rgb[0], rgb[1], rgb[2]);
    props.push(rough, metal, emis);
    return vCount++;
  };

  return {
    addBox(cx, cy, cz, sx, sy, sz, rgb, rough = 0.52, metal = 0.65, emis = 0.0, rotZ = 0, rotX = 0) {
      const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
      const czR = Math.cos(rotZ), szR = Math.sin(rotZ);
      const cxR = Math.cos(rotX), sxR = Math.sin(rotX);
      const xform = (x, y, z) => {
        const y1 = y * cxR - z * sxR;
        const z1 = y * sxR + z * cxR;
        const x2 = x * czR - y1 * szR;
        const y2 = x * szR + y1 * czR;
        return [x2, y2, z1];
      };
      const faces = [
        [[0, 0, 1], [[-hx, -hy, hz, 0, 0], [hx, -hy, hz, 1, 0], [hx, hy, hz, 1, 1], [-hx, hy, hz, 0, 1]]],
        [[0, 0, -1], [[hx, -hy, -hz, 0, 0], [-hx, -hy, -hz, 1, 0], [-hx, hy, -hz, 1, 1], [hx, hy, -hz, 0, 1]]],
        [[1, 0, 0], [[hx, -hy, hz, 0, 0], [hx, -hy, -hz, 1, 0], [hx, hy, -hz, 1, 1], [hx, hy, hz, 0, 1]]],
        [[-1, 0, 0], [[-hx, -hy, -hz, 0, 0], [-hx, -hy, hz, 1, 0], [-hx, hy, hz, 1, 1], [-hx, hy, -hz, 0, 1]]],
        [[0, 1, 0], [[-hx, hy, hz, 0, 0], [hx, hy, hz, 1, 0], [hx, hy, -hz, 1, 1], [-hx, hy, -hz, 0, 1]]],
        [[0, -1, 0], [[-hx, -hy, -hz, 0, 0], [hx, -hy, -hz, 1, 0], [hx, -hy, hz, 1, 1], [-hx, -hy, hz, 0, 1]]]
      ];
      for (const [fn, verts] of faces) {
        const [rnx, rny, rnz] = xform(fn[0], fn[1], fn[2]);
        const base = vCount;
        for (const v of verts) {
          const [rx, ry, rz] = xform(v[0], v[1], v[2]);
          pushVert(cx + rx, cy + ry, cz + rz, rnx, rny, rnz, v[3], v[4], rgb, rough, metal, emis);
        }
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    },

    // Cylinder along axis ('x' | 'y' | 'z')
    addCylinder(cx, cy, cz, rBot, rTop, len, segs, axis, rgb, rough = 0.45, metal = 0.72, emis = 0.0, capped = true) {
      const half = len * 0.5;
      const mapPt = (a, b, c) => {
        if (axis === 'x') return [cx + c, cy + a, cz + b];
        if (axis === 'y') return [cx + a, cy + c, cz + b];
        return [cx + a, cy + b, cz + c];
      };
      const mapN = (a, b, c) => {
        const l = Math.hypot(a, b, c) || 1;
        const na = a / l, nb = b / l, nc = c / l;
        if (axis === 'x') return [nc, na, nb];
        if (axis === 'y') return [na, nc, nb];
        return [na, nb, nc];
      };
      const slope = (rBot - rTop) / Math.max(1e-4, len);
      const base = vCount;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const ang = u * Math.PI * 2;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const p0 = mapPt(ca * rBot, sa * rBot, -half);
        const p1 = mapPt(ca * rTop, sa * rTop, half);
        const n = mapN(ca, sa, slope);
        pushVert(p0[0], p0[1], p0[2], n[0], n[1], n[2], u, 0, rgb, rough, metal, emis);
        pushVert(p1[0], p1[1], p1[2], n[0], n[1], n[2], u, 1, rgb, rough, metal, emis);
      }
      for (let i = 0; i < segs; i++) {
        const a = base + i * 2;
        const b = a + 1;
        const c = a + 3;
        const d = a + 2;
        if (axis === 'y') idx.push(a, d, c, a, c, b);
        else idx.push(a, b, c, a, c, d);
      }
      if (capped) {
        for (const end of [-1, 1]) {
          const rad = end < 0 ? rBot : rTop;
          if (rad < 1e-4) continue;
          const n = mapN(0, 0, end);
          const pc = mapPt(0, 0, end * half);
          const cIdx = pushVert(pc[0], pc[1], pc[2], n[0], n[1], n[2], 0.5, 0.5, rgb, rough, metal, emis);
          const ringStart = vCount;
          for (let i = 0; i <= segs; i++) {
            const ang = (i / segs) * Math.PI * 2;
            const ca = Math.cos(ang), sa = Math.sin(ang);
            const pt = mapPt(ca * rad, sa * rad, end * half);
            pushVert(pt[0], pt[1], pt[2], n[0], n[1], n[2], 0.5 + ca * 0.5, 0.5 + sa * 0.5, rgb, rough, metal, emis);
          }
          for (let i = 0; i < segs; i++) {
            const flip = (end > 0) !== (axis === 'y');
            if (flip) idx.push(cIdx, ringStart + i, ringStart + i + 1);
            else idx.push(cIdx, ringStart + i + 1, ringStart + i);
          }
        }
      }
    },

    // Torus in XY plane centered at (cx, cy, cz)
    addTorusXY(cx, cy, cz, majorR, tubeR, segs, tubeSegs, rgb, rough = 0.42, metal = 0.68, emis = 0.0, arc = Math.PI * 2, startAng = 0) {
      const base = vCount;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const a = startAng + u * arc;
        const ca = Math.cos(a), sa = Math.sin(a);
        for (let j = 0; j <= tubeSegs; j++) {
          const v = j / tubeSegs;
          const b = v * Math.PI * 2;
          const cb = Math.cos(b), sb = Math.sin(b);
          const r = majorR + cb * tubeR;
          const px = cx + ca * r;
          const py = cy + sa * r;
          const pz = cz + sb * tubeR;
          const nx = ca * cb, ny = sa * cb, nz = sb;
          pushVert(px, py, pz, nx, ny, nz, u, v, rgb, rough, metal, emis);
        }
      }
      const stride = tubeSegs + 1;
      for (let i = 0; i < segs; i++) {
        for (let j = 0; j < tubeSegs; j++) {
          const a = base + i * stride + j;
          const b = base + (i + 1) * stride + j;
          const c = base + (i + 1) * stride + j + 1;
          const d = base + i * stride + j + 1;
          idx.push(a, b, c, a, c, d);
        }
      }
    },

    // Faceted tapered hexagonal crystal prism erupting from (bx, by, bz) along unit dir (dx, dy, dz)
    addCrystalSpire(bx, by, bz, dx, dy, dz, radius, length, rgb, emis = 3.0) {
      const dl = Math.hypot(dx, dy, dz) || 1;
      const ux = dx / dl, uy = dy / dl, uz = dz / dl;
      const ref = Math.abs(uy) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      let rx = uy * ref[2] - uz * ref[1];
      let ry = uz * ref[0] - ux * ref[2];
      let rz = ux * ref[1] - uy * ref[0];
      const rl = Math.hypot(rx, ry, rz) || 1;
      rx /= rl; ry /= rl; rz /= rl;
      const fx = ry * uz - rz * uy;
      const fy = rz * ux - rx * uz;
      const fz = rx * uy - ry * ux;

      const sides = 6;
      const shaftLen = length * 0.72;
      const tipX = bx + ux * length, tipY = by + uy * length, tipZ = bz + uz * length;
      const baseRgb = [rgb[0] * 0.45, rgb[1] * 0.45, rgb[2] * 0.48];
      const tipRgb = [Math.min(1, rgb[0] * 1.25), Math.min(1, rgb[1] * 1.25), Math.min(1, rgb[2] * 1.25)];

      for (let i = 0; i < sides; i++) {
        const a0 = (i / sides) * Math.PI * 2;
        const a1 = ((i + 1) / sides) * Math.PI * 2;
        const am = (a0 + a1) * 0.5;
        const c0 = Math.cos(a0), s0 = Math.sin(a0);
        const c1 = Math.cos(a1), s1 = Math.sin(a1);
        const cm = Math.cos(am), sm = Math.sin(am);
        const rMid = radius * 0.86;

        const p0 = [bx + (rx * c0 + fx * s0) * radius, by + (ry * c0 + fy * s0) * radius, bz + (rz * c0 + fz * s0) * radius];
        const p1 = [bx + (rx * c1 + fx * s1) * radius, by + (ry * c1 + fy * s1) * radius, bz + (rz * c1 + fz * s1) * radius];
        const p2 = [bx + ux * shaftLen + (rx * c1 + fx * s1) * rMid, by + uy * shaftLen + (ry * c1 + fy * s1) * rMid, bz + uz * shaftLen + (rz * c1 + fz * s1) * rMid];
        const p3 = [bx + ux * shaftLen + (rx * c0 + fx * s0) * rMid, by + uy * shaftLen + (ry * c0 + fy * s0) * rMid, bz + uz * shaftLen + (rz * c0 + fz * s0) * rMid];

        const fnx = rx * cm + fx * sm, fny = ry * cm + fy * sm, fnz = rz * cm + fz * sm;
        const qBase = vCount;
        pushVert(p0[0], p0[1], p0[2], fnx, fny, fnz, 0, 0, baseRgb, 0.22, 0.15, emis * 0.45);
        pushVert(p1[0], p1[1], p1[2], fnx, fny, fnz, 1, 0, baseRgb, 0.22, 0.15, emis * 0.45);
        pushVert(p2[0], p2[1], p2[2], fnx, fny, fnz, 1, 0.72, rgb, 0.16, 0.18, emis);
        pushVert(p3[0], p3[1], p3[2], fnx, fny, fnz, 0, 0.72, rgb, 0.16, 0.18, emis);
        idx.push(qBase, qBase + 1, qBase + 2, qBase, qBase + 2, qBase + 3);

        // Faceted pyramid tip
        const tnx = fnx * 0.78 + ux * 0.62;
        const tny = fny * 0.78 + uy * 0.62;
        const tnz = fnz * 0.78 + uz * 0.62;
        const tl = Math.hypot(tnx, tny, tnz) || 1;
        const tBase = vCount;
        pushVert(p3[0], p3[1], p3[2], tnx / tl, tny / tl, tnz / tl, 0, 0.72, rgb, 0.12, 0.20, emis);
        pushVert(p2[0], p2[1], p2[2], tnx / tl, tny / tl, tnz / tl, 1, 0.72, rgb, 0.12, 0.20, emis);
        pushVert(tipX, tipY, tipZ, tnx / tl, tny / tl, tnz / tl, 0.5, 1.0, tipRgb, 0.10, 0.22, emis);
        idx.push(tBase, tBase + 1, tBase + 2);
      }
    },

    toGeometry() {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nrm), 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvs), 2));
      geo.setAttribute('aMatColor', new THREE.BufferAttribute(new Float32Array(col), 3));
      geo.setAttribute('aMatProps', new THREE.BufferAttribute(new Float32Array(props), 3));
      geo.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
      geo.computeBoundingSphere();
      return geo;
    }
  };
}

// Color palette aligned with Cheyenne Mountain industrial hardware & Stratum II volcanic basalt
const PAL = {
  gunmetal: [0.24, 0.27, 0.31],
  darkIron: [0.16, 0.18, 0.20],
  olive: [0.24, 0.31, 0.22],
  rust: [0.34, 0.21, 0.14],
  steelLight: [0.46, 0.50, 0.54],
  concrete: [0.39, 0.38, 0.35],
  hazardYel: [0.80, 0.58, 0.14],
  cableBlk: [0.08, 0.085, 0.095],
  copper: [0.64, 0.38, 0.24],
  brass: [0.74, 0.60, 0.28],
  valveRed: [0.74, 0.16, 0.12],
  dialFace: [0.88, 0.85, 0.76],
  warmGlow: [1.0, 0.78, 0.42],
  coolGlow: [0.74, 0.92, 1.0],
  ledGreen: [0.20, 0.98, 0.46],
  ledAmber: [1.0, 0.66, 0.16],
  basalt: [0.18, 0.17, 0.19],
  crystalCyan: [0.24, 0.86, 0.98],
  crystalAmber: [1.0, 0.64, 0.22]
};

function buildArchetypeGeometries() {
  const geos = {};

  // ---- TIER 0 (MACRO) ----
  // 1. buttress: Heavy riveted wall rib gusset + I-beam flange + hazard base shoe
  {
    const b = createGeoBuilder();
    b.addBox(0, 0, 0.04, 0.82, 0.94, 0.08, PAL.darkIron, 0.62, 0.65, 0);
    b.addBox(0, 0, 0.19, 0.18, 0.88, 0.30, PAL.olive, 0.54, 0.58, 0);
    b.addBox(0, 0.04, 0.32, 0.38, 0.84, 0.07, PAL.gunmetal, 0.42, 0.74, 0);
    b.addBox(0, -0.38, 0.22, 0.54, 0.16, 0.34, PAL.hazardYel, 0.60, 0.20, 4.0);
    b.addBox(0, 0.38, 0.20, 0.48, 0.14, 0.28, PAL.rust, 0.68, 0.45, 0);
    for (const sx of [-0.28, 0.28]) {
      for (const sy of [-0.30, 0.0, 0.30]) {
        b.addCylinder(sx, sy, 0.095, 0.032, 0.032, 0.04, 6, 'z', PAL.steelLight, 0.34, 0.82, 0);
      }
    }
    geos.buttress = b.toGeometry();
  }

  // 2. cable_tray: Ladder-style industrial cable tray + 3 thick power conduits
  {
    const b = createGeoBuilder();
    b.addBox(0, 0.34, 0.12, 0.96, 0.07, 0.22, PAL.gunmetal, 0.46, 0.74, 0);
    b.addBox(0, -0.34, 0.12, 0.96, 0.07, 0.22, PAL.gunmetal, 0.46, 0.74, 0);
    for (let i = -3; i <= 3; i++) {
      b.addBox(i * 0.135, 0, 0.06, 0.04, 0.66, 0.04, PAL.darkIron, 0.55, 0.70, 0);
    }
    b.addCylinder(0, 0.16, 0.15, 0.068, 0.068, 0.98, 8, 'x', PAL.cableBlk, 0.52, 0.18, 0);
    b.addCylinder(0, 0.0, 0.16, 0.078, 0.078, 0.98, 8, 'x', PAL.cableBlk, 0.48, 0.20, 0);
    b.addCylinder(0, -0.17, 0.14, 0.056, 0.056, 0.98, 8, 'x', PAL.rust, 0.58, 0.48, 0);
    for (const sx of [-0.36, 0.36]) {
      b.addBox(sx, 0, 0.19, 0.06, 0.74, 0.05, PAL.steelLight, 0.38, 0.80, 0);
    }
    geos.cable_tray = b.toGeometry();
  }

  // 3. anchor_plate: Heavy seismic rock-anchor base plate + raised clevis boss + corner hex bolts
  {
    const b = createGeoBuilder();
    b.addBox(0, 0, 0.045, 0.88, 0.88, 0.09, PAL.gunmetal, 0.50, 0.72, 0);
    b.addBox(0, 0, 0.11, 0.64, 0.64, 0.06, PAL.olive, 0.58, 0.46, 0);
    b.addBox(0, 0, 0.13, 0.78, 0.10, 0.06, PAL.rust, 0.66, 0.42, 0);
    b.addBox(0, 0, 0.13, 0.10, 0.78, 0.06, PAL.rust, 0.66, 0.42, 0);
    b.addCylinder(0, 0, 0.17, 0.16, 0.13, 0.14, 8, 'z', PAL.darkIron, 0.44, 0.78, 0);
    b.addCylinder(0, 0, 0.24, 0.07, 0.07, 0.07, 6, 'z', PAL.steelLight, 0.30, 0.88, 0);
    for (const sx of [-0.32, 0.32]) {
      for (const sy of [-0.32, 0.32]) {
        b.addCylinder(sx, sy, 0.11, 0.055, 0.055, 0.07, 6, 'z', PAL.steelLight, 0.32, 0.85, 0);
      }
    }
    geos.anchor_plate = b.toGeometry();
  }

  // 4. duct_trunk: Ribbed rectangular sheet-metal HVAC duct trunk with expansion flanges
  {
    const b = createGeoBuilder();
    b.addBox(0, 0, 0.19, 0.94, 0.64, 0.34, PAL.steelLight, 0.42, 0.76, 0);
    for (const sx of [-0.42, 0.0, 0.42]) {
      b.addBox(sx, 0, 0.20, 0.08, 0.72, 0.40, PAL.gunmetal, 0.48, 0.78, 0);
    }
    b.addBox(0, 0, 0.37, 0.32, 0.36, 0.04, PAL.olive, 0.54, 0.52, 0);
    b.addBox(0.11, 0, 0.39, 0.04, 0.14, 0.04, PAL.darkIron, 0.40, 0.82, 0);
    geos.duct_trunk = b.toGeometry();
  }

  // ---- TIER 1 (MESO) ----
  // 5. pipe_manifold: 3 parallel pressurized industrial pipes + collared joints + wall saddles
  {
    const b = createGeoBuilder();
    b.addBox(0, 0, 0.03, 0.92, 0.84, 0.06, PAL.darkIron, 0.60, 0.62, 0);
    const py = [-0.24, 0.0, 0.24];
    const pCols = [PAL.olive, PAL.copper, PAL.gunmetal];
    const pRads = [0.082, 0.095, 0.072];
    for (let i = 0; i < 3; i++) {
      b.addCylinder(0, py[i], 0.17, pRads[i], pRads[i], 0.96, 10, 'x', pCols[i], 0.36, 0.78, 0);
      for (const sx of [-0.28, 0.28]) {
        b.addCylinder(sx, py[i], 0.17, pRads[i] * 1.32, pRads[i] * 1.32, 0.07, 10, 'x', PAL.darkIron, 0.44, 0.80, 0);
      }
    }
    b.addBox(0, 0, 0.17, 0.14, 0.68, 0.18, PAL.rust, 0.58, 0.60, 0);
    geos.pipe_manifold = b.toGeometry();
  }

  // 6. louver_fan: Recessed backlit exhaust fan housing + outer grille frame (rotor animated separately!)
  {
    const b = createGeoBuilder();
    // Recessed backlit cavity glow
    b.addBox(0, 0, 0.04, 0.78, 0.78, 0.04, PAL.warmGlow, 0.40, 0.10, 1.0);
    // Outer frame rails
    b.addBox(0, 0.41, 0.14, 0.94, 0.12, 0.24, PAL.gunmetal, 0.46, 0.74, 0);
    b.addBox(0, -0.41, 0.14, 0.94, 0.12, 0.24, PAL.gunmetal, 0.46, 0.74, 0);
    b.addBox(-0.41, 0, 0.14, 0.12, 0.74, 0.24, PAL.gunmetal, 0.46, 0.74, 0);
    b.addBox(0.41, 0, 0.14, 0.12, 0.74, 0.24, PAL.gunmetal, 0.46, 0.74, 0);
    // Circular shroud ring
    b.addTorusXY(0, 0, 0.16, 0.35, 0.04, 16, 6, PAL.darkIron, 0.44, 0.78, 0);
    // Angled protective front louver slats (spaced so spinning blades are clearly visible behind!)
    for (const sy of [-0.26, -0.09, 0.09, 0.26]) {
      b.addBox(0, sy, 0.255, 0.76, 0.036, 0.06, PAL.steelLight, 0.38, 0.82, 0, 0, 0.45);
    }
    geos.louver_fan = b.toGeometry();
  }

  // 6b. louver_fan_rotor: Separate animated spinning 5-blade exhaust fan rotor
  {
    const b = createGeoBuilder();
    b.addCylinder(0, 0, 0.14, 0.085, 0.075, 0.08, 10, 'z', PAL.darkIron, 0.38, 0.82, 0);
    const blades = 5;
    for (let i = 0; i < blades; i++) {
      const ang = (i / blades) * Math.PI * 2;
      const cx = Math.cos(ang) * 0.18;
      const cy = Math.sin(ang) * 0.18;
      b.addBox(cx, cy, 0.14, 0.26, 0.095, 0.025, PAL.steelLight, 0.34, 0.85, 0, ang, 0.32);
    }
    geos.louver_fan_rotor = b.toGeometry();
  }

  // 7. breaker_cabinet: Recessed NORAD electrical breaker box + handle + pulsing green/amber LEDs
  {
    const b = createGeoBuilder();
    b.addBox(0, 0, 0.13, 0.84, 0.92, 0.26, PAL.olive, 0.50, 0.56, 0);
    b.addBox(0, 0, 0.265, 0.74, 0.80, 0.04, PAL.gunmetal, 0.44, 0.70, 0);
    b.addBox(0, -0.32, 0.285, 0.70, 0.11, 0.025, PAL.hazardYel, 0.55, 0.20, 4.0);
    // Latch handle & hinges
    b.addBox(0.28, 0.0, 0.30, 0.06, 0.22, 0.06, PAL.steelLight, 0.32, 0.86, 0);
    b.addBox(-0.37, 0.24, 0.27, 0.05, 0.12, 0.06, PAL.darkIron, 0.48, 0.78, 0);
    b.addBox(-0.37, -0.24, 0.27, 0.05, 0.12, 0.06, PAL.darkIron, 0.48, 0.78, 0);
    // Top conduit nipples
    b.addCylinder(-0.18, 0.48, 0.12, 0.045, 0.045, 0.14, 8, 'y', PAL.darkIron, 0.44, 0.80, 0);
    b.addCylinder(0.18, 0.48, 0.12, 0.045, 0.045, 0.14, 8, 'y', PAL.darkIron, 0.44, 0.80, 0);
    // Pulsing green & amber status LEDs (emissiveTag = 2.0)
    b.addCylinder(-0.18, 0.26, 0.295, 0.042, 0.042, 0.035, 8, 'z', PAL.ledGreen, 0.15, 0.10, 2.0);
    b.addCylinder(-0.04, 0.26, 0.295, 0.042, 0.042, 0.035, 8, 'z', PAL.ledAmber, 0.15, 0.10, 2.2);
    // Small meter recessed window
    b.addBox(0.14, 0.24, 0.29, 0.20, 0.12, 0.02, PAL.dialFace, 0.25, 0.12, 0.85);
    geos.breaker_cabinet = b.toGeometry();
  }

  // 8. drain_grate: Heavy cast-iron slotted trench/sump grate
  {
    const b = createGeoBuilder();
    b.addBox(0, 0, 0.02, 0.86, 0.84, 0.03, [0.05, 0.055, 0.06], 0.90, 0.10, 0);
    b.addBox(0, 0.41, 0.06, 0.94, 0.10, 0.11, PAL.darkIron, 0.56, 0.74, 0);
    b.addBox(0, -0.41, 0.06, 0.94, 0.10, 0.11, PAL.darkIron, 0.56, 0.74, 0);
    b.addBox(-0.42, 0, 0.06, 0.10, 0.74, 0.11, PAL.darkIron, 0.56, 0.74, 0);
    b.addBox(0.42, 0, 0.06, 0.10, 0.74, 0.11, PAL.darkIron, 0.56, 0.74, 0);
    for (let i = -3; i <= 3; i++) {
      b.addBox(i * 0.11, 0, 0.075, 0.045, 0.74, 0.08, PAL.rust, 0.64, 0.62, 0);
    }
    b.addBox(0, 0, 0.085, 0.78, 0.05, 0.05, PAL.gunmetal, 0.50, 0.72, 0);
    geos.drain_grate = b.toGeometry();
  }

  // 9. service_ladder: Industrial steel wall ladder section with standoffs
  {
    const b = createGeoBuilder();
    b.addCylinder(-0.28, 0, 0.18, 0.036, 0.036, 0.96, 8, 'y', PAL.hazardYel, 0.52, 0.42, 0);
    b.addCylinder(0.28, 0, 0.18, 0.036, 0.036, 0.96, 8, 'y', PAL.hazardYel, 0.52, 0.42, 0);
    for (let i = 0; i < 5; i++) {
      const y = -0.38 + i * 0.19;
      b.addCylinder(0, y, 0.18, 0.025, 0.025, 0.56, 8, 'x', PAL.steelLight, 0.36, 0.82, 0);
    }
    for (const sx of [-0.28, 0.28]) {
      for (const sy of [-0.34, 0.34]) {
        b.addBox(sx, sy, 0.09, 0.06, 0.08, 0.18, PAL.darkIron, 0.54, 0.74, 0);
        b.addBox(sx, sy, 0.02, 0.14, 0.16, 0.04, PAL.gunmetal, 0.50, 0.74, 0);
      }
    }
    geos.service_ladder = b.toGeometry();
  }

  // ---- TIER 2 (MICRO) ----
  // 10. rivet_cluster: Bolted structural reinforcement splice plate with 3x3 raised hex bolts
  {
    const b = createGeoBuilder();
    b.addBox(0, 0, 0.035, 0.90, 0.84, 0.07, PAL.gunmetal, 0.46, 0.74, 0);
    b.addBox(0, 0, 0.075, 0.78, 0.12, 0.04, PAL.rust, 0.62, 0.55, 0);
    for (const sx of [-0.30, 0.0, 0.30]) {
      for (const sy of [-0.26, 0.0, 0.26]) {
        b.addCylinder(sx, sy, 0.095, 0.062, 0.052, 0.065, 6, 'z', PAL.steelLight, 0.30, 0.88, 0);
      }
    }
    geos.rivet_cluster = b.toGeometry();
  }

  // 11. valve_wheel: Classic red spoked industrial handwheel valve + brass stem + flange
  {
    const b = createGeoBuilder();
    b.addCylinder(0, 0, 0.05, 0.22, 0.20, 0.10, 10, 'z', PAL.darkIron, 0.50, 0.76, 0);
    b.addCylinder(0, 0, 0.18, 0.068, 0.062, 0.22, 10, 'z', PAL.brass, 0.32, 0.86, 0);
    b.addTorusXY(0, 0, 0.30, 0.34, 0.052, 18, 8, PAL.valveRed, 0.42, 0.46, 0);
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      b.addBox(Math.cos(ang) * 0.17, Math.sin(ang) * 0.17, 0.30, 0.32, 0.045, 0.042, PAL.valveRed, 0.44, 0.46, 0, ang, 0);
    }
    b.addCylinder(0, 0, 0.33, 0.075, 0.065, 0.07, 6, 'z', PAL.steelLight, 0.30, 0.88, 0);
    geos.valve_wheel = b.toGeometry();
  }

  // 12. pipe_clamp: Twin heavy U-bolt saddle clamps gripping stub conduit pipes
  {
    const b = createGeoBuilder();
    b.addBox(0, 0, 0.03, 0.92, 0.44, 0.06, PAL.darkIron, 0.56, 0.70, 0);
    b.addCylinder(0, 0.10, 0.16, 0.085, 0.085, 0.96, 10, 'x', PAL.copper, 0.34, 0.82, 0);
    b.addCylinder(0, -0.10, 0.15, 0.068, 0.068, 0.96, 10, 'x', PAL.olive, 0.44, 0.62, 0);
    for (const sx of [-0.26, 0.26]) {
      b.addBox(sx, 0, 0.16, 0.09, 0.48, 0.22, PAL.steelLight, 0.36, 0.84, 0);
      b.addCylinder(sx, 0.20, 0.28, 0.035, 0.035, 0.05, 6, 'z', PAL.brass, 0.32, 0.86, 0);
      b.addCylinder(sx, -0.20, 0.28, 0.035, 0.035, 0.05, 6, 'z', PAL.brass, 0.32, 0.86, 0);
    }
    geos.pipe_clamp = b.toGeometry();
  }

  // 13. pressure_gauge: Brass & steel analog manometer dial with indicator needle
  {
    const b = createGeoBuilder();
    b.addBox(0, -0.22, 0.06, 0.32, 0.28, 0.12, PAL.darkIron, 0.52, 0.74, 0);
    b.addCylinder(0, -0.06, 0.11, 0.055, 0.055, 0.24, 8, 'y', PAL.brass, 0.32, 0.86, 0);
    // Dial housing & brass bezel
    b.addCylinder(0, 0.14, 0.15, 0.28, 0.28, 0.16, 16, 'z', PAL.brass, 0.34, 0.84, 0);
    b.addTorusXY(0, 0.14, 0.23, 0.26, 0.032, 16, 6, PAL.steelLight, 0.28, 0.88, 0);
    // Backlit dial face
    b.addCylinder(0, 0.14, 0.225, 0.23, 0.23, 0.02, 16, 'z', PAL.dialFace, 0.25, 0.08, 0.90);
    // Red warning zone arc & indicator needle
    b.addBox(0.11, 0.22, 0.24, 0.11, 0.045, 0.015, PAL.valveRed, 0.40, 0.10, 0.85, -0.65, 0);
    b.addBox(0.05, 0.18, 0.25, 0.20, 0.028, 0.018, PAL.cableBlk, 0.30, 0.20, 0, 0.55, 0);
    b.addCylinder(0, 0.14, 0.255, 0.035, 0.035, 0.03, 8, 'z', PAL.darkIron, 0.35, 0.85, 0);
    geos.pressure_gauge = b.toGeometry();
  }

  // 14. stencil_plaque: Textured industrial signage plate (separate textured shader)
  {
    const b = createGeoBuilder();
    // Backing frame & bolts (uv mapped cleanly on front face!)
    b.addBox(0, 0, 0.04, 0.92, 0.56, 0.06, PAL.steelLight, 0.46, 0.55, 0);
    geos.stencil_plaque = b.toGeometry();
  }

  // 15. floodlight_cage: Armored industrial bulkhead cage lamp with glowing tungsten bulb
  {
    const b = createGeoBuilder();
    b.addBox(0, 0, 0.04, 0.48, 0.62, 0.08, PAL.darkIron, 0.52, 0.74, 0);
    b.addCylinder(0, 0, 0.12, 0.20, 0.18, 0.10, 12, 'z', PAL.gunmetal, 0.44, 0.78, 0);
    // Glowing bulb core (emissiveTag = 1.0)
    b.addCylinder(0, 0, 0.23, 0.13, 0.09, 0.18, 12, 'z', PAL.warmGlow, 0.12, 0.05, 1.0);
    // Protective wire cage bars & ring
    b.addTorusXY(0, 0, 0.24, 0.19, 0.022, 14, 6, PAL.steelLight, 0.36, 0.84, 0);
    b.addTorusXY(0, 0, 0.33, 0.14, 0.020, 14, 6, PAL.steelLight, 0.36, 0.84, 0);
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      b.addCylinder(Math.cos(ang) * 0.18, Math.sin(ang) * 0.18, 0.22, 0.018, 0.018, 0.24, 6, 'z', PAL.steelLight, 0.36, 0.84, 0);
    }
    geos.floodlight_cage = b.toGeometry();
  }

  // 16. tie_ring: Forged steel mooring D-ring + bolted escutcheon plate
  {
    const b = createGeoBuilder();
    b.addCylinder(0, 0, 0.04, 0.32, 0.30, 0.08, 12, 'z', PAL.gunmetal, 0.48, 0.76, 0);
    b.addBox(0, 0.08, 0.11, 0.24, 0.14, 0.12, PAL.darkIron, 0.46, 0.78, 0);
    b.addTorusXY(0, -0.06, 0.18, 0.21, 0.048, 16, 8, PAL.steelLight, 0.34, 0.86, 0);
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
      b.addCylinder(Math.cos(ang) * 0.21, Math.sin(ang) * 0.21, 0.09, 0.036, 0.036, 0.04, 6, 'z', PAL.rust, 0.56, 0.65, 0);
    }
    geos.tie_ring = b.toGeometry();
  }

  // 17. mineral_crystal: Stratum II basalt mineral crystal cluster (cyan + amber glowing prisms!)
  {
    const b = createGeoBuilder();
    // Jagged dark basalt crust base
    b.addCylinder(0, 0, 0.05, 0.38, 0.28, 0.10, 7, 'z', PAL.basalt, 0.88, 0.08, 0);
    b.addCrystalSpire(0.0, 0.0, 0.06, 0.10, 0.14, 0.98, 0.11, 0.72, PAL.crystalCyan, 3.0);
    b.addCrystalSpire(-0.14, 0.09, 0.06, -0.44, 0.30, 0.85, 0.085, 0.54, PAL.crystalCyan, 3.0);
    b.addCrystalSpire(0.16, -0.08, 0.06, 0.48, -0.26, 0.84, 0.082, 0.50, PAL.crystalAmber, 3.2);
    b.addCrystalSpire(-0.08, -0.15, 0.06, -0.25, -0.48, 0.84, 0.072, 0.44, PAL.crystalCyan, 3.0);
    b.addCrystalSpire(0.11, 0.16, 0.06, 0.32, 0.42, 0.85, 0.068, 0.40, PAL.crystalAmber, 3.2);
    geos.mineral_crystal = b.toGeometry();
  }

  return geos;
}

// ==================== PROCEDURAL STENCIL PLAQUE CANVAS TEXTURE ATLAS ====================
function createStencilPlaqueAtlas() {
  if (typeof document === 'undefined') {
    const data = new Uint8Array([180, 150, 90, 255]);
    const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
    tex.needsUpdate = true;
    return { texture: tex, cols: 3, rows: 3 };
  }

  const cols = 3, rows = 3;
  const tileW = 384, tileH = 224;
  const canvas = document.createElement('canvas');
  canvas.width = cols * tileW;
  canvas.height = rows * tileH;
  const ctx = canvas.getContext('2d');

  for (let i = 0; i < STENCIL_PLAQUE_LABELS.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const ox = col * tileW;
    const oy = row * tileH;
    const item = STENCIL_PLAQUE_LABELS[i];

    // Weathered painted metal base
    ctx.fillStyle = item.bg;
    ctx.fillRect(ox, oy, tileW, tileH);

    // Subtle brushed steel horizontal grain & grime speckles
    for (let y = 0; y < tileH; y += 3) {
      const a = 0.03 + 0.04 * seedToUnit(hashSeed(i * 97 + y, 3, 7));
      ctx.fillStyle = y % 6 === 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.4})`;
      ctx.fillRect(ox, oy + y, tileW, 2);
    }

    // Hazard chevron top/bottom border bands
    const bandH = 26;
    ctx.save();
    ctx.beginPath();
    ctx.rect(ox + 10, oy + 10, tileW - 20, bandH);
    ctx.rect(ox + 10, oy + tileH - 10 - bandH, tileW - 20, bandH);
    ctx.clip();
    ctx.fillStyle = item.accent;
    ctx.fillRect(ox, oy, tileW, tileH);
    ctx.fillStyle = '#141618';
    for (let sx = -tileH; sx < tileW + tileH; sx += 34) {
      ctx.beginPath();
      ctx.moveTo(ox + sx, oy);
      ctx.lineTo(ox + sx + 17, oy);
      ctx.lineTo(ox + sx - 40, oy + tileH);
      ctx.lineTo(ox + sx - 57, oy + tileH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Inner recessed border line
    ctx.strokeStyle = item.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(ox + 14, oy + 42, tileW - 28, tileH - 84);

    // Corner mounting bolts
    for (const bx of [ox + 22, ox + tileW - 22]) {
      for (const by of [oy + 22, oy + tileH - 22]) {
        ctx.fillStyle = '#6c747a';
        ctx.beginPath();
        ctx.arc(bx, by, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1b1f22';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    // Crisp military stencil typography
    ctx.fillStyle = '#ece9dc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 46px monospace';
    ctx.fillText(item.top, ox + tileW * 0.5, oy + tileH * 0.45);

    ctx.fillStyle = item.accent;
    ctx.font = 'bold 20px monospace';
    ctx.fillText(item.sub, ox + tileW * 0.5, oy + tileH * 0.67);

    // Scuff / wear scratches
    ctx.fillStyle = 'rgba(20,18,16,0.22)';
    for (let s = 0; s < 18; s++) {
      const sx = ox + seedToUnit(hashSeed(i, s, 19)) * tileW;
      const sy = oy + seedToUnit(hashSeed(i, s, 29)) * tileH;
      const sw = 6 + seedToUnit(hashSeed(i, s, 43)) * 22;
      ctx.fillRect(sx, sy, sw, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return { texture, cols, rows };
}

// ==================== GLSL3 ZERO-ALPHA PBR INSTANCED GREEBLE SHADERS ====================
const GREEBLE_VS = `
  in vec3 aMatColor;
  in vec3 aMatProps;
  uniform float uHorizonBend;
  out vec3 vWorldPos;
  out vec3 vWorldNorm;
  out vec3 vMatColor;
  out vec3 vMatProps;
  out vec2 vUv;
  out float vViewDepth;
  out float vInstPhase;

  void main() {
    #ifdef USE_INSTANCING
      vec4 localPos = instanceMatrix * vec4(position, 1.0);
      mat3 im = mat3(instanceMatrix);
      vec3 scaleSq = max(vec3(1e-5), vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2])));
      vec3 localNorm = im * (normal / scaleSq);
      vInstPhase = fract(dot(instanceMatrix[3].xyz, vec3(0.37, 0.71, 0.53)));
    #else
      vec4 localPos = vec4(position, 1.0);
      vec3 localNorm = normal;
      vInstPhase = 0.25;
    #endif

    vec4 worldPos = modelMatrix * localPos;
    vWorldPos = worldPos.xyz;
    vWorldNorm = normalize(mat3(modelMatrix) * localNorm);
    vMatColor = aMatColor;
    vMatProps = aMatProps;
    vUv = uv;

    vec4 mv = viewMatrix * worldPos;
    if (uHorizonBend > 0.00001) {
      float farD = max(0.0, length(mv.xyz) - 18.0);
      mv.y += uHorizonBend * farD * farD;
    }
    vViewDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const GREEBLE_FS = `
  precision highp float;
  uniform float uTime;
  uniform vec3 uCamPos;
  uniform vec3 uCamFwd;
  uniform vec3 uFogColor;
  uniform float uStratumBlend;
  uniform int uLightCount;
  uniform vec3 uLights[16];
  uniform vec3 uLightCols[16];

  in vec3 vWorldPos;
  in vec3 vWorldNorm;
  in vec3 vMatColor;
  in vec3 vMatProps;
  in vec2 vUv;
  in float vViewDepth;
  in float vInstPhase;

  out vec4 outColor;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float noise3(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float D_GGX(float NoH, float a) {
    float a2 = a * a;
    float d = (NoH * NoH) * (a2 - 1.0) + 1.0;
    return a2 / max(0.0001, 3.14159 * d * d);
  }
  float G_Smith(float NoV, float NoL, float r) {
    float k = (r + 1.0) * (r + 1.0) * 0.125;
    return (NoV / (NoV * (1.0 - k) + k)) * (NoL / (NoL * (1.0 - k) + k));
  }
  vec3 F_Schlick(float VoH, vec3 F0) {
    return F0 + (1.0 - F0) * pow(clamp(1.0 - VoH, 0.0, 1.0), 5.0);
  }

  void main() {
    vec3 N = normalize(vWorldNorm);
    if (!gl_FrontFacing) N = -N;
    vec3 toCam = uCamPos - vWorldPos;
    float distCam = length(toCam);
    vec3 V = toCam / max(0.001, distCam);
    vec3 rayDir = -V;

    float rough = clamp(vMatProps.x, 0.08, 0.96);
    float metal = clamp(vMatProps.y, 0.0, 1.0);
    float emisTag = vMatProps.z;
    vec3 base = vMatColor;
    vec3 emis = vec3(0.0);

    float nA = noise3(vWorldPos * 1.4);
    float nB = noise3(vWorldPos * 6.2 + vec3(3.1, 7.3, 1.9));

    if (emisTag > 3.5) {
      // Hazard diagonal stripe trim
      float stripe = step(0.5, fract((vWorldPos.x + vWorldPos.y + vWorldPos.z) * 1.85));
      float chip = smoothstep(0.28, 0.72, nB);
      vec3 haz = mix(vec3(0.08, 0.09, 0.10), vMatColor, stripe);
      base = mix(vec3(0.22, 0.21, 0.19), haz, 0.78 + 0.22 * chip);
      rough = mix(0.76, 0.46, chip);
    } else if (emisTag >= 2.8) {
      // Pulsing Stratum II mineral crystal glow (cyan/amber)
      float pulse = 0.62 + 0.38 * sin(uTime * 2.6 + vInstPhase * 6.2831 + (emisTag - 3.0) * 5.0);
      float fres = pow(1.0 - max(0.0, dot(N, V)), 2.2);
      emis = base * (1.35 * pulse + fres * 1.15);
      rough = 0.14;
      metal = 0.12;
    } else if (emisTag >= 1.8) {
      // Pulsing green / amber breaker cabinet status LEDs
      float freq = (emisTag > 2.1) ? 3.8 : 2.1;
      float blink = 0.45 + 0.55 * smoothstep(-0.2, 0.6, sin(uTime * freq + vInstPhase * 12.566));
      emis = base * (3.2 * blink);
    } else if (emisTag >= 0.8) {
      // Steady warm backlit fan grille / floodlight bulb / illuminated gauge dial
      float hum = 0.94 + 0.06 * sin(uTime * 11.0 + vInstPhase * 6.2831);
      emis = base * (2.6 * hum * (emisTag < 0.95 ? 0.48 : 1.0));
    } else {
      // Procedural industrial metal / paint weathering + micro-rust
      float wear = smoothstep(0.45, 0.82, nA * 0.6 + nB * 0.4);
      vec3 rustCol = mix(vec3(0.20, 0.10, 0.055), vec3(0.34, 0.17, 0.08), nB);
      base = mix(base * (0.86 + 0.26 * nB), rustCol, wear * (0.30 + 0.28 * uStratumBlend));
      rough = clamp(rough + wear * 0.22 - (1.0 - nB) * 0.08, 0.12, 0.94);
    }

    vec3 F0 = mix(vec3(0.04), base, metal);
    float NoV = max(0.001, dot(N, V));
    vec3 Lo = vec3(0.0);

    for (int i = 0; i < 16; i++) {
      if (i >= uLightCount) break;
      vec3 Lvec = uLights[i] - vWorldPos;
      float d2 = dot(Lvec, Lvec);
      if (d2 > 960.0) continue;
      float d = sqrt(d2);
      vec3 L = Lvec / max(0.001, d);
      float NoL = max(0.0, dot(N, L));
      if (NoL <= 0.0) continue;
      vec3 H = normalize(L + V);
      float att = 1.0 / (1.0 + 0.020 * d2 + 0.048 * d);
      vec3 radiance = uLightCols[i] * (4.2 * att);
      vec3 F = F_Schlick(max(0.0, dot(V, H)), F0);
      float D = D_GGX(max(0.0, dot(N, H)), rough * rough);
      float G = G_Smith(NoV, NoL, rough);
      vec3 spec = (D * G * F) / max(0.001, 4.0 * NoV * NoL);
      Lo += ((vec3(1.0) - F) * (1.0 - metal) * base / 3.14159 + spec) * radiance * NoL;
    }

    // Tactical nose headlight
    float spot = smoothstep(0.66, 0.96, dot(rayDir, uCamFwd));
    float attSpot = 1.0 / (1.0 + 0.008 * distCam * distCam);
    Lo += base * vec3(0.92, 0.95, 1.0) * (max(0.0, dot(N, V)) * spot * 0.42 * attSpot);

    float hemi = N.y * 0.5 + 0.5;
    vec3 amb = base * mix(vec3(0.075, 0.082, 0.095), vec3(0.18, 0.19, 0.20), hemi);
    vec3 col = amb + Lo + emis;

    float fogF = 1.0 - exp(-pow(vViewDepth * 0.0068, 1.52));
    col = mix(col, uFogColor * 0.42, clamp(fogF, 0.0, 0.88));

    // MANDATORY ZERO ALPHA so Screen-Space Floor Reflections NEVER treat wall/ceiling greebles as floors!
    outColor = vec4(col, 0.0);
  }
`;

const PLAQUE_VS = `
  in vec2 aTileUv;
  uniform vec2 uTileScale;
  uniform float uHorizonBend;
  out vec3 vWorldPos;
  out vec3 vWorldNorm;
  out vec2 vAtlasUv;
  out float vViewDepth;
  out float vIsFront;

  void main() {
    #ifdef USE_INSTANCING
      vec4 localPos = instanceMatrix * vec4(position, 1.0);
      mat3 im = mat3(instanceMatrix);
      vec3 scaleSq = max(vec3(1e-5), vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2])));
      vec3 localNorm = im * (normal / scaleSq);
    #else
      vec4 localPos = vec4(position, 1.0);
      vec3 localNorm = normal;
    #endif

    vec4 worldPos = modelMatrix * localPos;
    vWorldPos = worldPos.xyz;
    vWorldNorm = normalize(mat3(modelMatrix) * localNorm);
    vAtlasUv = aTileUv + uv * uTileScale;
    vIsFront = step(0.5, normal.z);

    vec4 mv = viewMatrix * worldPos;
    if (uHorizonBend > 0.00001) {
      float farD = max(0.0, length(mv.xyz) - 18.0);
      mv.y += uHorizonBend * farD * farD;
    }
    vViewDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const PLAQUE_FS = `
  precision highp float;
  uniform sampler2D uAtlasTex;
  uniform vec3 uCamPos;
  uniform vec3 uCamFwd;
  uniform vec3 uFogColor;
  uniform int uLightCount;
  uniform vec3 uLights[16];
  uniform vec3 uLightCols[16];

  in vec3 vWorldPos;
  in vec3 vWorldNorm;
  in vec2 vAtlasUv;
  in float vViewDepth;
  in float vIsFront;

  out vec4 outColor;

  void main() {
    vec3 N = normalize(vWorldNorm);
    if (!gl_FrontFacing) N = -N;
    vec3 toCam = uCamPos - vWorldPos;
    float distCam = length(toCam);
    vec3 V = toCam / max(0.001, distCam);
    vec3 rayDir = -V;

    vec3 texCol = texture(uAtlasTex, vAtlasUv).rgb;
    vec3 base = mix(vec3(0.22, 0.24, 0.26), texCol, vIsFront);

    vec3 Lo = vec3(0.0);
    for (int i = 0; i < 16; i++) {
      if (i >= uLightCount) break;
      vec3 Lvec = uLights[i] - vWorldPos;
      float d2 = dot(Lvec, Lvec);
      if (d2 > 960.0) continue;
      float d = sqrt(d2);
      vec3 L = Lvec / max(0.001, d);
      float NoL = max(0.0, dot(N, L));
      float att = 1.0 / (1.0 + 0.020 * d2 + 0.048 * d);
      Lo += base * uLightCols[i] * (1.85 * att * NoL);
    }

    float spot = smoothstep(0.64, 0.96, dot(rayDir, uCamFwd));
    float attSpot = 1.0 / (1.0 + 0.008 * distCam * distCam);
    Lo += base * vec3(0.95, 0.96, 1.0) * (max(0.0, dot(N, V)) * spot * 0.52 * attSpot);

    vec3 col = base * 0.24 + Lo;
    float fogF = 1.0 - exp(-pow(vViewDepth * 0.0068, 1.52));
    col = mix(col, uFogColor * 0.42, clamp(fogF, 0.0, 0.88));
    outColor = vec4(col, 0.0);
  }
`;

// ==================== PLACEMENT & SDF WALL SNAPPING ====================
function snapPointToWall(pt, sdfField, offAir = -0.08) {
  if (!sdfField || typeof sdfField.evalFullSDF !== 'function') return pt.slice();
  const p = pt.slice();
  for (let s = 0; s < 5; s++) {
    const d = sdfField.evalFullSDF(p[0], p[1], p[2]);
    const err = d - offAir;
    if (Math.abs(err) < 0.12) break;
    const [nx, ny, nz] = sdfField.evalGrad(p[0], p[1], p[2]);
    p[0] += nx * err * 0.65;
    p[1] += ny * err * 0.65;
    p[2] += nz * err * 0.65;
  }
  return p;
}

function normalize3(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

function basisFromNormal(nIn, tangentHint = null) {
  const zAxis = normalize3(nIn);
  let xAxis;
  if (tangentHint) {
    const dot = tangentHint[0] * zAxis[0] + tangentHint[1] * zAxis[1] + tangentHint[2] * zAxis[2];
    const proj = [
      tangentHint[0] - zAxis[0] * dot,
      tangentHint[1] - zAxis[1] * dot,
      tangentHint[2] - zAxis[2] * dot
    ];
    if (Math.hypot(proj[0], proj[1], proj[2]) > 0.15) {
      xAxis = normalize3(proj);
    }
  }
  if (!xAxis) {
    const upRef = Math.abs(zAxis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    xAxis = normalize3(cross3(upRef, zAxis));
  }
  const yAxis = normalize3(cross3(zAxis, xAxis));
  return { xAxis, yAxis, zAxis };
}

function archetypeScaleForCell(cell, maxScale = 1.65) {
  const { width, height, kind, tier } = cell;
  if (kind === 'stencil_plaque') {
    const w = clamp(width * 0.72, 0.55, 1.35);
    const h = clamp(w * 0.62, 0.34, 0.84);
    return [w, h, 0.55];
  }
  if (kind === 'valve_wheel' || kind === 'pressure_gauge' || kind === 'floodlight_cage' || kind === 'tie_ring') {
    const s = clamp(Math.min(width, height) * 0.52, 0.32, 0.72);
    return [s, s, s];
  }
  if (kind === 'mineral_crystal') {
    const s = clamp(Math.min(width, height) * 0.72, 0.45, 1.15);
    return [s, s, s * 1.18];
  }
  if (kind === 'louver_fan' || kind === 'breaker_cabinet') {
    const w = clamp(width * 0.76, 0.62, 1.42);
    const h = clamp(height * 0.78, 0.68, 1.55);
    return [w, h, clamp((w + h) * 0.45, 0.65, 1.15)];
  }
  if (kind === 'service_ladder') {
    const w = clamp(width * 0.68, 0.58, 0.92);
    const h = clamp(height * 0.88, 1.1, 2.2);
    return [w, h, 0.85];
  }
  if (tier === 0) {
    const w = clamp(width * 0.82, 0.85, maxScale);
    const h = clamp(height * 0.82, 0.85, maxScale);
    return [w, h, clamp(Math.min(w, h) * 0.55, 0.55, 0.95)];
  }
  const w = clamp(width * 0.78, 0.42, 1.35);
  const h = clamp(height * 0.78, 0.42, 1.35);
  return [w, h, clamp(Math.min(w, h) * 0.55, 0.38, 0.85)];
}

/**
 * Pure-JS collector that places subdivided fractal greeble panels across all rooms and tunnels
 * of an Area 51 carved-rock graph, guaranteeing flight-corridor clearance and solid wall backing.
 */
export function collectGreebleCells(graph, sdfField, stratum, opts = {}) {
  const stratumId = typeof stratum === 'number' ? stratum : (stratum?.id ?? 1);
  const isCheyenne = stratumId === 1 || !!graph?.hasCheyenneGeom;
  const depth = clamp(opts.depth ?? 2, 0, 3);
  const seed = (opts.seed ?? 1986) | 0;
  const shipRadius = opts.shipRadius ?? 1.45;
  const margin = opts.margin ?? 0.75;
  const cells = [];

  if (!graph || !Array.isArray(graph.rooms) || !Array.isArray(graph.edges)) return cells;

  let baySeq = 0;

  const tryPushPanelBay = (origin, uDir, vDir, nDir, bayW, bayH, baySeed, theme, hostRef, plaqueOverride = -1, snapToSdf = true) => {
    const subCells = subdividePanelRecursive({ u0: -bayW * 0.5, u1: bayW * 0.5, v0: -bayH * 0.5, v1: bayH * 0.5 }, depth, baySeed, theme);
    for (let i = 0; i < subCells.length; i++) {
      const c = subCells[i];
      const uc = (c.u0 + c.u1) * 0.5;
      const vc = (c.v0 + c.v1) * 0.5;
      let wp = [
        origin[0] + uDir[0] * uc + vDir[0] * vc,
        origin[1] + uDir[1] * uc + vDir[1] * vc,
        origin[2] + uDir[2] * uc + vDir[2] * vc
      ];

      // Ensure solid wall behind the greeble (never float across an open tunnel mouth!)
      if (sdfField && typeof sdfField.evalBaseSDF === 'function') {
        const dFront = sdfField.evalBaseSDF(wp[0] + nDir[0] * 0.45, wp[1] + nDir[1] * 0.45, wp[2] + nDir[2] * 0.45);
        const dBack = sdfField.evalBaseSDF(wp[0] - nDir[0] * 0.85, wp[1] - nDir[1] * 0.85, wp[2] - nDir[2] * 0.85);
        if (dBack < -0.95 || dFront > 0.95) continue;
      }

      let normal = nDir;
      if (snapToSdf && sdfField && typeof sdfField.evalFullSDF === 'function') {
        wp = snapPointToWall(wp, sdfField, -0.06);
        const gn = sdfField.evalGrad(wp[0], wp[1], wp[2]);
        // Only adopt SDF gradient if it broadly agrees with expected inward normal
        const align = gn[0] * nDir[0] + gn[1] * nDir[1] + gn[2] * nDir[2];
        if (align > 0.35) normal = gn;
      }

      const scale = archetypeScaleForCell(c, hostRef?.curvePts ? 1.32 : 1.75);
      // Conservative 3D bounding half-extent for flight corridor clearance check
      const halfExtent = [scale[0] * 0.5, scale[1] * 0.5, scale[2] * 0.45];

      // Guarantee clearance from host room/edge AND every room/edge in the entire graph!
      if (!verifyGreebleClearance(wp, halfExtent, graph, shipRadius, margin)) continue;

      // Also verify the front-most protruding tip is clear
      const tipPos = [
        wp[0] + normal[0] * (scale[2] * 0.35),
        wp[1] + normal[1] * (scale[2] * 0.35),
        wp[2] + normal[2] * (scale[2] * 0.35)
      ];
      if (!verifyGreebleClearance(tipPos, Math.max(halfExtent[0], halfExtent[1]) * 0.6, graph, shipRadius, margin)) continue;

      const plaqueIdx = plaqueOverride >= 0
        ? (plaqueOverride % STENCIL_PLAQUE_LABELS.length)
        : (hashSeed(c.seed, baySeq, 91) % STENCIL_PLAQUE_LABELS.length);

      cells.push({
        ...c,
        worldPos: wp,
        normal,
        tangentU: uDir,
        scale,
        halfExtent,
        theme,
        plaqueIdx,
        hostType: hostRef?.curvePts ? 'edge' : 'room',
        hostId: hostRef?.id ?? 0
      });
    }
    baySeq++;
  };

  // 1. Dress Tunnel Edges (Arched Cheyenne highways + Basalt shafts/tunnels)
  for (const e of graph.edges) {
    if (e.isStub) continue;
    const ra = graph.rooms[e.a];
    const rb = graph.rooms[e.b];
    if (!ra || !rb) continue;

    if (e.isArched) {
      const vx = rb.pos[0] - ra.pos[0];
      const vy = rb.pos[1] - ra.pos[1];
      const vz = rb.pos[2] - ra.pos[2];
      const hLen = Math.max(1, Math.hypot(vx, vz));
      const fx = vx / hLen, fz = vz / hLen;
      const rx = -fz, rz = fx;
      const wallExt = (r) => {
        const c = Math.cos(r.rotY || 0), s = Math.sin(r.rotY || 0);
        return Math.abs(fx * c - fz * s) * (r.halfW || 10) + Math.abs(fx * s + fz * c) * (r.halfL || 10);
      };
      const startH = wallExt(ra) + 2.2;
      const endH = hLen - (wallExt(rb) + 2.2);
      if (endH <= startH + 3.0) continue;

      const span = endH - startH;
      const bayCount = Math.max(1, Math.min(4, Math.floor(span / 5.4)));
      const bayW = Math.min(4.6, (span / bayCount) * 0.86);

      for (let b = 0; b < bayCount; b++) {
        const md = startH + ((b + 0.5) / bayCount) * span;
        const u = md / hLen;
        const cx = ra.pos[0] + vx * u;
        const cy = ra.pos[1] + vy * u;
        const cz = ra.pos[2] + vz * u;

        for (const side of [-1, 1]) {
          const lat = side * (e.tunnelHalfW - 0.14);
          const nDir = [-rx * side, 0, -rz * side];
          const uDir = [fx * side, 0, fz * side];
          const vDir = [0, 1, 0];

          // Main sidewall bay
          tryPushPanelBay(
            [cx + rx * lat, cy - 1.85, cz + rz * lat],
            uDir, vDir, nDir,
            bayW, 4.4,
            hashSeed(seed, e.id * 31 + b, side > 0 ? 1 : 2),
            'cheyenne', e, -1, true
          );

          // Upper curved haunch bay
          const hLat = side * (e.tunnelHalfW * 0.72);
          const haunchN = normalize3([-rx * side * 0.72, -0.69, -rz * side * 0.72]);
          const haunchV = normalize3(cross3(haunchN, uDir));
          tryPushPanelBay(
            [cx + rx * hLat, cy + 3.15, cz + rz * hLat],
            uDir, haunchV, haunchN,
            bayW * 0.85, 2.2,
            hashSeed(seed, e.id * 43 + b, side > 0 ? 3 : 4),
            'cheyenne', e, -1, true
          );
        }
      }
    } else {
      // Basalt circular tunnels & vertical shafts
      const pts = e.curvePts;
      if (!pts || pts.length < 2) continue;
      const a = pts[0], bPt = pts[pts.length - 1];
      const dv = [bPt[0] - a[0], bPt[1] - a[1], bPt[2] - a[2]];
      const segLen = Math.hypot(dv[0], dv[1], dv[2]);
      if (segLen < 6) continue;
      const fwd = [dv[0] / segLen, dv[1] / segLen, dv[2] / segLen];
      const { xAxis: right, yAxis: up } = basisFromNormal(fwd);
      const tunR = (e.tunnelR || 5.4) - 0.12;
      const stations = Math.max(1, Math.min(3, Math.floor(segLen / 11.0)));
      const theme = stratumId >= 2 ? 'basalt' : 'cheyenne';

      for (let st = 0; st < stations; st++) {
        const u = 0.28 + ((st + 0.5) / stations) * 0.44;
        const cp = [a[0] + dv[0] * u, a[1] + dv[1] * u, a[2] + dv[2] * u];
        const sectors = e.axis === 'y' ? 4 : 3;
        for (let s = 0; s < sectors; s++) {
          const ang = e.axis === 'y'
            ? (s / sectors) * Math.PI * 2 + 0.4
            : (-0.15 + (s / (sectors - 1)) * Math.PI * 1.15); // sides + ceiling, skip floor
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const radial = [right[0] * ca + up[0] * sa, right[1] * ca + up[1] * sa, right[2] * ca + up[2] * sa];
          const wp = [cp[0] + radial[0] * tunR, cp[1] + radial[1] * tunR, cp[2] + radial[2] * tunR];
          const nDir = [-radial[0], -radial[1], -radial[2]];
          const vDir = normalize3(cross3(nDir, fwd));
          tryPushPanelBay(
            wp, fwd, vDir, nDir,
            3.6, 2.8,
            hashSeed(seed, e.id * 59 + st * 7 + s, 17),
            theme, e, -1, true
          );
        }
      }
    }
  }

  // 2. Dress Rooms (Cheyenne Hangars/Cmd/Jct + Stratum II Entry Cheyenne Bay + 5-Corner Square + Basalt Chambers)
  let boxCornerCounter = 0;
  for (const r of graph.rooms) {
    const isCheyRoom = r.shape && r.shape.startsWith('cheyenne');
    const isEntryFloor2 = !isCheyRoom && stratumId === 2 && (r.role === 'entry' || r.role === 'start');
    const roomTheme = isCheyRoom ? 'cheyenne' : (isEntryFloor2 ? 'hybrid' : (stratumId >= 2 ? 'basalt' : 'cheyenne'));

    if (isCheyRoom || r.isBoxCavern) {
      const rotY = r.rotY || 0;
      const c = Math.cos(rotY), s = Math.sin(rotY);
      const toW = (lx, ly, lz) => [r.pos[0] + lx * c + lz * s, r.pos[1] + ly, r.pos[2] - lx * s + lz * c];
      const dirW = (dx, dy, dz) => [dx * c + dz * s, dy, -dx * s + dz * c];

      const hw = r.halfW || 10.0;
      const hl = r.halfL || 10.0;
      const midY = -r.floorH * 0.28 + 0.8;
      const bayH = isCheyRoom ? 5.2 : 4.8;
      const isBay5 = r.mazeRoomId === -5;
      const plaqueId = isBay5 ? 8 : (r.isBoxCavern ? (4 + (boxCornerCounter++ % 4)) : -1);

      // Left & Right walls (+/-X)
      const zSlots = hw >= 14 ? [-0.52, 0.0, 0.52] : [-0.42, 0.42];
      for (const side of [-1, 1]) {
        for (let zi = 0; zi < zSlots.length; zi++) {
          const lz = zSlots[zi] * hl * 1.15;
          // Avoid overlapping entry hangar's flight-ops bunker structures at back-corners
          if (r.shape === 'cheyenne_hangar' && lz < -hl + 11.5) continue;
          const posW = toW(side * (hw - 0.16), midY, lz);
          const nDir = dirW(-side, 0, 0);
          const uDir = dirW(0, 0, side);
          tryPushPanelBay(
            posW, uDir, [0, 1, 0], nDir,
            4.8, bayH,
            hashSeed(seed, r.id * 97 + zi * 13, side > 0 ? 11 : 19),
            roomTheme, r, plaqueId, true
          );
        }
      }

      // Front & Back walls (+/-Z)
      const xSlots = hl >= 14 ? [-0.48, 0.48] : [0.0];
      for (const zSide of [-1, 1]) {
        // Never cover the massive Cheyenne Entry Hangar rear blast doors (+Z)
        if (r.shape === 'cheyenne_hangar' && (r.role === 'entry' || r.role === 'start') && zSide === 1) continue;
        // Avoid Cheyenne Cmd back-wall spring modules (-Z)
        if (r.shape === 'cheyenne_cmd' && zSide === -1) continue;
        for (let xi = 0; xi < xSlots.length; xi++) {
          const lx = xSlots[xi] * hw * 1.15;
          const posW = toW(lx, midY, zSide * (hl - 0.16));
          const nDir = dirW(0, 0, -zSide);
          const uDir = dirW(zSide, 0, 0);
          tryPushPanelBay(
            posW, uDir, [0, 1, 0], nDir,
            4.6, bayH,
            hashSeed(seed, r.id * 113 + xi * 17, zSide > 0 ? 29 : 37),
            roomTheme, r, plaqueId, true
          );
        }
      }

      // Cheyenne ceiling crown/haunch strips
      if (isCheyRoom) {
        const crownY = (r.archTop || 9.0) - 2.4;
        for (const side of [-1, 1]) {
          const lx = side * (hw * 0.64);
          const nDir = normalize3(dirW(-side * 0.58, -0.81, 0));
          const uDir = dirW(0, 0, side);
          const vDir = normalize3(cross3(nDir, uDir));
          tryPushPanelBay(
            toW(lx, crownY, 0),
            uDir, vDir, nDir,
            5.2, 2.4,
            hashSeed(seed, r.id * 131, side > 0 ? 41 : 47),
            'cheyenne', r, -1, true
          );
        }
      }
    } else {
      // Domed / cylindrical Stratum II basalt caverns
      const rad = Math.max(6.0, (r.radius || 10.5) - 0.35);
      const count = 6;
      for (let k = 0; k < count; k++) {
        const ang = (k / count) * Math.PI * 2 + (r.id * 0.37);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const yOff = ((k % 2 === 0) ? -0.6 : 1.1);
        const wp = [r.pos[0] + ca * rad, r.pos[1] + yOff, r.pos[2] + sa * rad];
        const nDir = [-ca, 0, -sa];
        const uDir = [-sa, 0, ca];
        tryPushPanelBay(
          wp, uDir, [0, 1, 0], nDir,
          4.2, 3.8,
          hashSeed(seed, r.id * 149 + k * 23, 53),
          roomTheme, r, -1, true
        );
      }
    }
  }

  return cells;
}

// ==================== THREE.JS GPU-INSTANCED FRACTAL GREEBLE RIG ====================
/**
 * Builds the 3-tier distance-adaptive Fractal Greeble Rig for Stratum I (Cheyenne Complex)
 * & Stratum II (The Fractured Excavation).
 * Returns { group, stats: { macroCount, mesoCount, microCount, totalInstances }, cells, update(camPos, time, opts), dispose() }.
 */
export function buildFractalGreebleRig(graph, sdfField, stratum, opts = {}) {
  const stratumObj = typeof stratum === 'object' && stratum ? stratum : { id: Number(stratum) || 1, fog: [0.043, 0.070, 0.110], warmLight: [1.0, 0.78, 0.46] };
  const stratumId = stratumObj.id ?? 1;
  const cells = Array.isArray(opts.prebuiltCells)
    ? opts.prebuiltCells
    : collectGreebleCells(graph, sdfField, stratumObj, opts);

  const geos = buildArchetypeGeometries();
  const atlas = createStencilPlaqueAtlas();

  // Build default lighting fixtures list if caller does not supply live fixtures
  const defaultFixtures = [];
  if (Array.isArray(opts.fixtures) && opts.fixtures.length > 0) {
    for (const f of opts.fixtures) defaultFixtures.push(f);
  } else if (graph && Array.isArray(graph.rooms)) {
    const warm = stratumObj.warmLight || [1.0, 0.78, 0.46];
    for (const r of graph.rooms) {
      defaultFixtures.push({
        pos: [r.pos[0], r.pos[1] + Math.min(4.0, (r.archTop || 6) * 0.55), r.pos[2]],
        col: [warm[0] * 1.25, warm[1] * 1.25, warm[2] * 1.25]
      });
    }
  }

  const lightVecs = Array.from({ length: 16 }, () => new THREE.Vector3(0, 9999, 0));
  const lightCols = Array.from({ length: 16 }, () => new THREE.Vector3(0, 0, 0));
  const fogCol = stratumObj.fog || [0.043, 0.070, 0.110];

  const greebleMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: GREEBLE_VS,
    fragmentShader: GREEBLE_FS,
    side: THREE.FrontSide,
    uniforms: {
      uTime: { value: 0 },
      uCamPos: { value: new THREE.Vector3() },
      uCamFwd: { value: new THREE.Vector3(0, 0, -1) },
      uFogColor: { value: new THREE.Vector3(fogCol[0], fogCol[1], fogCol[2]) },
      uStratumBlend: { value: stratumId >= 2 ? 0.65 : 0.0 },
      uHorizonBend: { value: 0.0 },
      uLightCount: { value: 0 },
      uLights: { value: lightVecs },
      uLightCols: { value: lightCols }
    }
  });

  const plaqueMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: PLAQUE_VS,
    fragmentShader: PLAQUE_FS,
    side: THREE.FrontSide,
    uniforms: {
      uAtlasTex: { value: atlas.texture },
      uTileScale: { value: new THREE.Vector2(1 / atlas.cols, 1 / atlas.rows) },
      uCamPos: { value: new THREE.Vector3() },
      uCamFwd: { value: new THREE.Vector3(0, 0, -1) },
      uFogColor: { value: new THREE.Vector3(fogCol[0], fogCol[1], fogCol[2]) },
      uHorizonBend: { value: 0.0 },
      uLightCount: { value: 0 },
      uLights: { value: lightVecs },
      uLightCols: { value: lightCols }
    }
  });

  // Bucket cells by archetype kind
  const buckets = new Map();
  let macroCount = 0, mesoCount = 0, microCount = 0;

  for (const c of cells) {
    if (c.tier === 0) macroCount++;
    else if (c.tier === 1) mesoCount++;
    else microCount++;

    let list = buckets.get(c.kind);
    if (!list) {
      list = [];
      buckets.set(c.kind, list);
    }
    list.push(c);
  }

  const group = new THREE.Group();
  group.name = 'Area51FractalGreebles';

  const batches = [];
  const fanRotors = [];
  const tmpPos = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpScale = new THREE.Vector3();
  const tmpMat = new THREE.Matrix4();
  const basisMat = new THREE.Matrix4();
  const spinQuat = new THREE.Quaternion();
  const zUnit = new THREE.Vector3(0, 0, 1);
  const rotMatQuat = new THREE.Quaternion();

  for (const [kind, list] of buckets.entries()) {
    const baseGeo = geos[kind];
    if (!baseGeo || list.length === 0) continue;

    const isPlaque = kind === 'stencil_plaque';
    const geo = isPlaque ? baseGeo.clone() : baseGeo;
    const mat = isPlaque ? plaqueMat : greebleMat;
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    mesh.frustumCulled = false;
    mesh.name = `greeble_${kind}`;

    let tileUvArr = null;
    if (isPlaque) {
      tileUvArr = new Float32Array(list.length * 2);
    }

    const records = [];
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      const { xAxis, yAxis, zAxis } = basisFromNormal(c.normal, c.tangentU);
      basisMat.makeBasis(
        new THREE.Vector3(xAxis[0], xAxis[1], xAxis[2]),
        new THREE.Vector3(yAxis[0], yAxis[1], yAxis[2]),
        new THREE.Vector3(zAxis[0], zAxis[1], zAxis[2])
      );
      const q = new THREE.Quaternion().setFromRotationMatrix(basisMat);
      const posArr = c.worldPos;
      const scArr = c.scale;

      tmpPos.set(posArr[0], posArr[1], posArr[2]);
      tmpScale.set(scArr[0], scArr[1], scArr[2]);
      tmpMat.compose(tmpPos, q, tmpScale);
      mesh.setMatrixAt(i, tmpMat);

      if (isPlaque && tileUvArr) {
        const idx = c.plaqueIdx % STENCIL_PLAQUE_LABELS.length;
        const col = idx % atlas.cols;
        const row = Math.floor(idx / atlas.cols);
        tileUvArr[i * 2] = col / atlas.cols;
        // CanvasTexture flips Y by default in Three.js
        tileUvArr[i * 2 + 1] = 1.0 - (row + 1) / atlas.rows;
      }

      records.push({
        index: i,
        tier: c.tier,
        pos: posArr,
        quat: q,
        scale: scArr,
        lastWeight: 1.0
      });
    }

    if (isPlaque && tileUvArr) {
      geo.setAttribute('aTileUv', new THREE.InstancedBufferAttribute(tileUvArr, 2));
    }

    mesh.instanceMatrix.needsUpdate = true;
    group.add(mesh);
    batches.push({ kind, mesh, geo: isPlaque ? geo : null, records });

    // Pair louver_fan housings with animated spinning fan-blade rotors!
    if (kind === 'louver_fan' && geos.louver_fan_rotor) {
      const rotorMesh = new THREE.InstancedMesh(geos.louver_fan_rotor, greebleMat, list.length);
      rotorMesh.frustumCulled = false;
      rotorMesh.name = 'greeble_louver_fan_rotor';
      const rotorRecs = records.map((rec, idx) => ({
        ...rec,
        rpmSpeed: 4.2 + seedToUnit(hashSeed(list[idx].seed, idx, 77)) * 3.6,
        phase: seedToUnit(hashSeed(list[idx].seed, idx, 88)) * Math.PI * 2
      }));
      for (let i = 0; i < rotorRecs.length; i++) {
        const rec = rotorRecs[i];
        tmpPos.set(rec.pos[0], rec.pos[1], rec.pos[2]);
        tmpScale.set(rec.scale[0], rec.scale[1], rec.scale[2]);
        tmpMat.compose(tmpPos, rec.quat, tmpScale);
        rotorMesh.setMatrixAt(i, tmpMat);
      }
      rotorMesh.instanceMatrix.needsUpdate = true;
      group.add(rotorMesh);
      fanRotors.push({ mesh: rotorMesh, records: rotorRecs });
    }
  }

  const update = (camPos, time = 0, updateOpts = {}) => {
    const cp = toVec3Arr(camPos);
    const lodRadiusScale = updateOpts.lodRadiusScale ?? 1.0;
    const maxTier = updateOpts.maxTier ?? 2;
    const showMacro = updateOpts.showMacro ?? true;
    const showMeso = updateOpts.showMeso ?? true;
    const showMicro = updateOpts.showMicro ?? true;
    const cf = updateOpts.camFwd ? toVec3Arr(updateOpts.camFwd) : [0, 0, -1];
    const horizonBend = updateOpts.horizonBend ?? 0.0;
    const activeFixtures = Array.isArray(updateOpts.fixtures) && updateOpts.fixtures.length > 0
      ? updateOpts.fixtures
      : defaultFixtures;

    // Update nearest-16 physical fixture lights
    if (activeFixtures.length > 0) {
      const sorted = activeFixtures.slice().sort((a, b) => {
        const da = (a.pos[0] - cp[0]) ** 2 + (a.pos[1] - cp[1]) ** 2 + (a.pos[2] - cp[2]) ** 2;
        const db = (b.pos[0] - cp[0]) ** 2 + (b.pos[1] - cp[1]) ** 2 + (b.pos[2] - cp[2]) ** 2;
        return da - db;
      });
      const count = Math.min(16, sorted.length);
      for (let i = 0; i < 16; i++) {
        const f = sorted[i];
        if (f) {
          lightVecs[i].set(f.pos[0], f.pos[1], f.pos[2]);
          lightCols[i].set(f.col[0], f.col[1], f.col[2]);
        } else {
          lightVecs[i].set(0, 9999, 0);
          lightCols[i].set(0, 0, 0);
        }
      }
      greebleMat.uniforms.uLightCount.value = count;
      plaqueMat.uniforms.uLightCount.value = count;
    }

    greebleMat.uniforms.uTime.value = time;
    greebleMat.uniforms.uCamPos.value.set(cp[0], cp[1], cp[2]);
    greebleMat.uniforms.uCamFwd.value.set(cf[0], cf[1], cf[2]);
    greebleMat.uniforms.uHorizonBend.value = horizonBend;
    if (typeof updateOpts.stratumBlend === 'number') {
      greebleMat.uniforms.uStratumBlend.value = updateOpts.stratumBlend;
    }

    plaqueMat.uniforms.uCamPos.value.set(cp[0], cp[1], cp[2]);
    plaqueMat.uniforms.uCamFwd.value.set(cf[0], cf[1], cf[2]);
    plaqueMat.uniforms.uHorizonBend.value = horizonBend;

    let activeMacro = 0, activeMeso = 0, activeMicro = 0;

    // Distance-adaptive smooth scale-in for Tier 0 / 1 / 2 (ZERO pop-in!)
    for (let b = 0; b < batches.length; b++) {
      const batch = batches[b];
      let dirty = false;
      for (let i = 0; i < batch.records.length; i++) {
        const rec = batch.records[i];
        const dx = rec.pos[0] - cp[0];
        const dy = rec.pos[1] - cp[1];
        const dz = rec.pos[2] - cp[2];
        const dist = Math.hypot(dx, dy, dz);
        const w = computeLodWeights(dist, lodRadiusScale);

        let targetW = 0.0;
        if (rec.tier === 0) targetW = (showMacro && maxTier >= 0) ? w.macro : 0.0;
        else if (rec.tier === 1) targetW = (showMeso && maxTier >= 1) ? w.meso : 0.0;
        else targetW = (showMicro && maxTier >= 2) ? w.micro : 0.0;

        if (targetW > 0.02) {
          if (rec.tier === 0) activeMacro++;
          else if (rec.tier === 1) activeMeso++;
          else activeMicro++;
        }

        if (Math.abs(targetW - rec.lastWeight) > 0.0025) {
          rec.lastWeight = targetW;
          const eff = targetW < 0.003 ? 0.0 : targetW;
          tmpPos.set(rec.pos[0], rec.pos[1], rec.pos[2]);
          tmpScale.set(rec.scale[0] * eff, rec.scale[1] * eff, rec.scale[2] * eff);
          tmpMat.compose(tmpPos, rec.quat, tmpScale);
          batch.mesh.setMatrixAt(rec.index, tmpMat);
          dirty = true;
        }
      }
      if (dirty) batch.mesh.instanceMatrix.needsUpdate = true;
    }

    // Spin exhaust fan blades smoothly behind backlit grilles
    for (let f = 0; f < fanRotors.length; f++) {
      const fr = fanRotors[f];
      for (let i = 0; i < fr.records.length; i++) {
        const rec = fr.records[i];
        const dx = rec.pos[0] - cp[0];
        const dy = rec.pos[1] - cp[1];
        const dz = rec.pos[2] - cp[2];
        const w = computeLodWeights(Math.hypot(dx, dy, dz), lodRadiusScale);
        const eff = (showMeso && maxTier >= 1 && w.meso > 0.003) ? w.meso : 0.0;
        spinQuat.setFromAxisAngle(zUnit, time * rec.rpmSpeed + rec.phase);
        rotMatQuat.copy(rec.quat).multiply(spinQuat);
        tmpPos.set(rec.pos[0], rec.pos[1], rec.pos[2]);
        tmpScale.set(rec.scale[0] * eff, rec.scale[1] * eff, rec.scale[2] * eff);
        tmpMat.compose(tmpPos, rotMatQuat, tmpScale);
        fr.mesh.setMatrixAt(rec.index, tmpMat);
      }
      fr.mesh.instanceMatrix.needsUpdate = true;
    }

    return { activeMacro, activeMeso, activeMicro };
  };

  const dispose = () => {
    for (const g of Object.values(geos)) g.dispose();
    for (const b of batches) {
      if (b.geo) b.geo.dispose();
      b.mesh.dispose();
    }
    for (const fr of fanRotors) fr.mesh.dispose();
    atlas.texture.dispose();
    greebleMat.dispose();
    plaqueMat.dispose();
  };

  return {
    group,
    stats: {
      macroCount,
      mesoCount,
      microCount,
      totalInstances: macroCount + mesoCount + microCount
    },
    cells,
    update,
    dispose
  };
}
