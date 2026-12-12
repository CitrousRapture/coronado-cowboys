// Coronado Cowboys: 100% Procedural Carved-From-Rock Subterranean Engine for Three.js WebGL2
// Ported from the photorealistic Area 51 Carved-Rock Architecture Lab:
// - Floor 1 (Stratum I): Cheyenne Mountain / Groom Lake granite-carved military complex
//   (arched aircraft hangars, NORAD spring-mounted command modules, blast highway junctions,
//    board-formed concrete walls, chipped olive dado paint, sealed specular concrete floor,
//    cast-iron waffle-coffer ribs, overhead bridge cranes, 2-story flight-ops bunkers,
//    insulated HVAC trunks, suspended fluorescent tube banks, ajar steel blast doors, sagging cables)
// - Floors 2..4: Carved volcanic basalt -> obsidian + snaking Hell tendrils -> half-organic bio-rock
// - Real 3D Volumetric SDF Soft Shadows & Ambient Occlusion (THREE.Data3DTexture)
// - Dynamic nearest-16 physical fixture lights + Cook-Torrance GGX PBR + SSR reflectivity mask in alpha

import * as THREE from 'three';

const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vScale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const vDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vLen = (a) => Math.hypot(a[0], a[1], a[2]);
const vDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const vNorm = (a) => { const l = vLen(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const vLerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const smoothstepJS = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

function safeBasis(fwdIn) {
  const fwd = vNorm(fwdIn);
  const upRef = Math.abs(fwd[1]) > 0.92 ? [1, 0, 0] : [0, 1, 0];
  const right = vNorm(vCross(fwd, upRef));
  const up = vNorm(vCross(right, fwd));
  return { fwd, right, up };
}

function catmullRomPt(pts, t) {
  const n = pts.length;
  if (n < 2) return pts[0] || [0, 0, 0];
  const scaled = Math.max(0, Math.min(n - 1 - 1e-5, t * (n - 1)));
  const i = Math.floor(scaled);
  const u = scaled - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i];
  const p2 = pts[Math.min(n - 1, i + 1)], p3 = pts[Math.min(n - 1, i + 2)];
  const u2 = u * u, u3 = u2 * u;
  const out = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    out[k] = 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3);
  }
  return out;
}

function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const CARVED_STRATA = {
  1: {
    id: 1,
    bg: [0.028, 0.043, 0.068], fog: [0.043, 0.070, 0.110],
    rockA: [0.47, 0.49, 0.51], rockB: [0.22, 0.24, 0.26], rockStrata: [0.55, 0.56, 0.57],
    orgA: [0.36, 0.14, 0.20], orgB: [0.16, 0.05, 0.10],
    trim: [0.38, 0.84, 1.0], warmLight: [1.0, 0.78, 0.46],
    steel: [0.45, 0.52, 0.60], darkSteel: [0.30, 0.36, 0.43],
    emberFloor: 0.0, pulse: 0.0, blendK: 1.5, cragPct: 30, organicPct: 0, tendrilsOn: false
  },
  2: {
    id: 2,
    bg: [0.032, 0.052, 0.080], fog: [0.044, 0.074, 0.114],
    rockA: [0.41, 0.40, 0.40], rockB: [0.17, 0.18, 0.20], rockStrata: [0.49, 0.45, 0.41],
    orgA: [0.42, 0.15, 0.22], orgB: [0.18, 0.06, 0.12],
    trim: [0.26, 0.80, 1.0], warmLight: [1.0, 0.68, 0.30],
    steel: [0.48, 0.55, 0.62], darkSteel: [0.28, 0.35, 0.42],
    emberFloor: 0.0, pulse: 0.0, blendK: 2.3, cragPct: 45, organicPct: 0, tendrilsOn: false
  },
  3: {
    id: 3,
    bg: [0.068, 0.032, 0.032], fog: [0.102, 0.044, 0.044],
    rockA: [0.35, 0.26, 0.23], rockB: [0.11, 0.08, 0.08], rockStrata: [0.47, 0.29, 0.21],
    orgA: [0.54, 0.12, 0.14], orgB: [0.20, 0.04, 0.06],
    trim: [1.0, 0.42, 0.16], warmLight: [1.0, 0.48, 0.18],
    steel: [0.44, 0.34, 0.30], darkSteel: [0.28, 0.20, 0.18],
    emberFloor: 0.85, pulse: 0.25, blendK: 2.9, cragPct: 68, organicPct: 6, tendrilsOn: true
  },
  4: {
    id: 4,
    bg: [0.074, 0.024, 0.060], fog: [0.110, 0.032, 0.086],
    rockA: [0.30, 0.22, 0.24], rockB: [0.11, 0.07, 0.10], rockStrata: [0.42, 0.24, 0.28],
    orgA: [0.56, 0.15, 0.28], orgB: [0.22, 0.05, 0.14],
    trim: [0.98, 0.30, 0.56], warmLight: [1.0, 0.36, 0.52],
    steel: [0.56, 0.26, 0.38], darkSteel: [0.34, 0.14, 0.22],
    emberFloor: 0.35, pulse: 0.72, blendK: 3.3, cragPct: 65, organicPct: 50, tendrilsOn: true
  },
  5: {
    id: 5,
    bg: [0.084, 0.028, 0.036], fog: [0.130, 0.040, 0.052],
    rockA: [0.28, 0.18, 0.16], rockB: [0.11, 0.05, 0.07], rockStrata: [0.42, 0.22, 0.18],
    orgA: [0.60, 0.19, 0.16], orgB: [0.24, 0.06, 0.11],
    trim: [1.0, 0.76, 0.24], warmLight: [1.0, 0.78, 0.26],
    steel: [0.66, 0.34, 0.22], darkSteel: [0.41, 0.17, 0.11],
    emberFloor: 0.20, pulse: 1.0, blendK: 3.8, cragPct: 60, organicPct: 90, tendrilsOn: true
  }
};

function hash3i(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) | 0;
  return ((Math.imul(n, 1274126177) ^ (n >>> 16)) >>> 0) / 4294967295;
}

function noise3JS(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz);
  const n000 = hash3i(ix, iy, iz), n100 = hash3i(ix + 1, iy, iz);
  const n010 = hash3i(ix, iy + 1, iz), n110 = hash3i(ix + 1, iy + 1, iz);
  const n001 = hash3i(ix, iy, iz + 1), n101 = hash3i(ix + 1, iy, iz + 1);
  const n011 = hash3i(ix, iy + 1, iz + 1), n111 = hash3i(ix + 1, iy + 1, iz + 1);
  const nx00 = n000 + (n100 - n000) * ux, nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux, nx11 = n011 + (n111 - n011) * ux;
  return (nx00 + (nx10 - nx00) * uy) * (1 - uz) + (nx01 + (nx11 - nx01) * uy) * uz;
}

function smin(a, b, k) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

/**
 * Convert a live Area 51 maze descriptor (Floors 1..4) into a Carved-Rock excavation graph.
 * Excludes Floor 4's rotating Klein corridor segments (rendered separately as a dynamic group)
 * and Floor 3's distant +5000X cathedral vault (rendered separately for portalRT culling).
 */
export function buildCarvedGraphFromMaze(maze) {
  const isCheyenne = maze.floor === 1;
  const isFloor2 = maze.floor === 2;
  const an = maze.anomaly;
  const kleinSegIds = new Set(
    an && an.type === 'klein_corridor' && Array.isArray(an.segmentRoomIds) ? an.segmentRoomIds : []
  );
  const rooms = [];
  const roomIdxById = new Map();
  let yTop = -Infinity;
  let yBot = Infinity;

  for (const rm of maze.rooms) {
    if (kleinSegIds.has(rm.id)) continue;
    const idx = rooms.length;
    roomIdxById.set(rm.id, idx);
    const [hx, hy, hz] = rm.half;
    const isCompromisedEntry = isFloor2 && (rm.role === 'start' || rm.id === 0);
    let shape;
    let halfW = hx, halfL = hz, floorH = rm.floorH || hy, archTop = rm.archTop || hy, rotY = rm.rotY || 0;
    if (isCheyenne) {
      shape = rm.cheyenneShape || (rm.id === 0 ? 'cheyenne_hangar' : (rm.role === 'portal' || rm.role === 'seal' ? 'cheyenne_cmd' : 'cheyenne_jct'));
      if (shape === 'cheyenne_hangar') {
        halfW = rm.id === 0 ? 17.5 : 15.5;
        halfL = rm.id === 0 ? 21.0 : 18.5;
        floorH = 6.5;
        archTop = 12.2;
      } else if (shape === 'cheyenne_cmd') {
        halfW = 14.5; halfL = 14.5; floorH = 6.5; archTop = 11.2; rotY = 0;
      } else {
        halfW = 10.5; halfL = 10.5; floorH = 6.5; archTop = 8.6; rotY = 0;
      }
    } else if (isCompromisedEntry) {
      // Stratum II entry continuity: buckled, compromised Cheyenne Mountain military vault
      shape = 'cheyenne_cmd';
      halfW = Math.max(hx + 1.5, 11.2);
      halfL = Math.max(hz + 1.5, 11.2);
      floorH = Math.max(hy - 0.4, 7.2);
      archTop = Math.max(hy + 2.4, 10.2);
      rotY = 0;
    } else {
      const shapes = ['icosa_dome', 'hex_silo', 'crystal_vault', 'penta_nexus'];
      shape = rm.role === 'portal' || rm.role === 'seal' ? 'hex_silo' : shapes[rm.id % shapes.length];
      floorH = hy + 0.8;
      archTop = hy + 1.2;
    }
    const radius = Math.max(hx, hz) + (isCheyenne || isCompromisedEntry ? 0.5 : 1.8);
    const height = (floorH + archTop);
    rooms.push({
      id: idx,
      mazeRoomId: rm.id,
      pos: [...rm.pos],
      shape,
      role: rm.role === 'start' ? 'entry' : rm.role,
      isCompromisedEntry,
      halfW,
      halfL,
      floorH,
      archTop,
      rotY,
      radius,
      height,
      isBoxCavern: !isCheyenne && !isCompromisedEntry && ((an && an.type === 'five_corner' && an.corners && an.corners.some((c) => c.roomId === rm.id)) || (an && an.type === 'monolith_portal' && an.roomId === rm.id))
    });
    if (rm.pos[1] > yTop) yTop = rm.pos[1];
    if (rm.pos[1] < yBot) yBot = rm.pos[1];
  }

  // On Floor 2, also carve the hidden BAY 05 secret room so when the bulkhead opens it's solid carved rock!
  let bay5Idx = -1;
  if (an && an.type === 'five_corner' && an.bay5Room) {
    bay5Idx = rooms.length;
    const b5 = an.bay5Room;
    rooms.push({
      id: bay5Idx,
      mazeRoomId: -5,
      pos: [...b5.pos],
      shape: 'hex_silo',
      role: 'seal',
      isCompromisedEntry: false,
      halfW: b5.half[0],
      halfL: b5.half[2],
      floorH: b5.half[1] + 0.5,
      archTop: b5.half[1] + 0.8,
      rotY: 0,
      radius: Math.max(b5.half[0], b5.half[2]) + 1.4,
      height: b5.half[1] * 2 + 1.4,
      isBoxCavern: true
    });
    if (b5.pos[1] > yTop) yTop = b5.pos[1];
    if (b5.pos[1] < yBot) yBot = b5.pos[1];
  }

  const edges = [];
  const pushEdge = (aIdx, bIdx, axis, radius, isLoop = false) => {
    if (aIdx === undefined || bIdx === undefined || aIdx < 0 || bIdx < 0) return;
    const ra = rooms[aIdx], rb = rooms[bIdx];
    const edgeIsArched = isCheyenne && axis !== 'y';
    edges.push({
      id: edges.length,
      a: aIdx,
      b: bIdx,
      axis,
      isLoop,
      isArched: edgeIsArched,
      tunnelR: radius + (isCheyenne ? 0.2 : 0.65),
      tunnelHalfW: 5.7,
      tunnelFloorH: 6.5,
      tunnelArchH: 5.2,
      curvePts: [ra.pos.slice(), vLerp(ra.pos, rb.pos, 0.5), rb.pos.slice()]
    });
  };

  for (const t of maze.tunnels) {
    if (kleinSegIds.has(t.fromId) || kleinSegIds.has(t.toId)) continue;
    pushEdge(roomIdxById.get(t.fromId), roomIdxById.get(t.toId), t.axis, t.radius, false);
  }
  if (an && an.type === 'five_corner') {
    if (an.closingTunnel) {
      pushEdge(roomIdxById.get(an.closingTunnel.fromId), roomIdxById.get(an.closingTunnel.toId), an.closingTunnel.axis, an.closingTunnel.radius, true);
    }
    if (an.bay5Tunnel && bay5Idx >= 0 && an.bay5HostRoomId !== undefined) {
      pushEdge(roomIdxById.get(an.bay5HostRoomId), bay5Idx, an.bay5Tunnel.axis, an.bay5Tunnel.radius, false);
    }
  }

  // On Floor 4, add a carved rock mouth stub transitioning from entryRoom into the Klein corridor
  if (an && an.type === 'klein_corridor' && an.entryRoomId !== undefined) {
    const entryIdx = roomIdxById.get(an.entryRoomId);
    if (entryIdx !== undefined) {
      const ra = rooms[entryIdx];
      const stubEnd = [ra.pos[0], ra.pos[1], ra.pos[2] - 18.0];
      edges.push({
        id: edges.length,
        a: entryIdx,
        b: entryIdx,
        axis: 'z',
        isLoop: false,
        isArched: false,
        isStub: true,
        tunnelR: (an.corridorRadius || 6.2) + 0.5,
        tunnelHalfW: 5.7,
        tunnelFloorH: 6.5,
        tunnelArchH: 5.2,
        curvePts: [ra.pos.slice(), stubEnd]
      });
    }
  }

  const entryRoom = rooms.find((r) => r.role === 'entry' || r.mazeRoomId === 0) || rooms[0];
  return {
    floor: maze.floor,
    rooms,
    edges,
    entryPos: entryRoom ? [...entryRoom.pos] : [0, 0, 0],
    yTop: isFinite(yTop) ? yTop + 12 : 12,
    yBot: isFinite(yBot) ? yBot - 12 : -40,
    hasCheyenneGeom: isCheyenne || isFloor2
  };
}

export function buildCarvedSdfField(graph, stratum, isCheyenne) {
  const prims = [];
  const hasCheyenne = isCheyenne || !!graph.hasCheyenneGeom;
  const blendK = stratum.blendK;
  const cragAmp = (stratum.cragPct / 100) * (isCheyenne ? 1.45 : 1.95);
  const pad = blendK + cragAmp + 5.0;

  for (const r of graph.rooms) {
    const [cx, cy, cz] = r.pos;
    if (r.shape.startsWith('cheyenne')) {
      const cosR = Math.cos(-r.rotY), sinR = Math.sin(-r.rotY);
      const maxXZ = Math.max(r.halfW, r.halfL) + pad;
      prims.push({
        kind: 'arched_room', cx, cy, cz, halfW: r.halfW, halfL: r.halfL, floorH: r.floorH, archTop: r.archTop, cosR, sinR,
        minX: cx - maxXZ, maxX: cx + maxXZ, minY: cy - r.floorH - pad, maxY: cy + r.archTop + pad, minZ: cz - maxXZ, maxZ: cz + maxXZ
      });
    } else if (r.isBoxCavern) {
      const hx = r.halfW + 1.2, hy = r.floorH + 0.8, hz = r.halfL + 1.2;
      prims.push({
        kind: 'box_room', cx, cy, cz, hx, hy, hz,
        minX: cx - hx - pad, maxX: cx + hx + pad, minY: cy - hy - pad, maxY: cy + hy + pad, minZ: cz - hz - pad, maxZ: cz + hz + pad
      });
    } else if (r.shape === 'hex_silo' || r.shape === 'penta_nexus') {
      const halfH = r.height * 0.5, maxR = r.radius * 1.12 + pad;
      prims.push({
        kind: 'cyl_room', cx, cy, cz, rBot: r.radius, rTop: r.radius * 0.94, halfH,
        minX: cx - maxR, maxX: cx + maxR, minY: cy - halfH - pad, maxY: cy + halfH + pad, minZ: cz - maxR, maxZ: cz + maxR
      });
    } else {
      const rad = r.radius;
      prims.push({
        kind: 'sphere_room', cx, cy, cz, rad,
        minX: cx - rad - pad, maxX: cx + rad + pad, minY: cy - rad - pad, maxY: cy + rad + pad, minZ: cz - rad - pad, maxZ: cz + rad + pad
      });
    }
  }

  for (const e of graph.edges) {
    const pts = e.curvePts;
    if (e.isArched && pts.length >= 2) {
      // Collapse straight/collinear arched tunnels into a single continuous primitive (zero midpoint joint pinch!)
      let segPairs = [];
      let isCollinear = true;
      if (pts.length > 2) {
        const a0 = pts[0], b0 = pts[pts.length - 1];
        const totalVec = vSub(b0, a0);
        const totalLen = vLen(totalVec) || 1;
        const dir = vScale(totalVec, 1 / totalLen);
        for (let i = 1; i < pts.length - 1; i++) {
          const rel = vSub(pts[i], a0);
          const proj = vDot(rel, dir);
          const perp = vLen(vSub(rel, vScale(dir, proj)));
          if (perp > 0.25) { isCollinear = false; break; }
        }
      }
      if (isCollinear) {
        segPairs.push([pts[0], pts[pts.length - 1]]);
      } else {
        for (let i = 0; i < pts.length - 1; i++) segPairs.push([pts[i], pts[i + 1]]);
      }
      for (let si = 0; si < segPairs.length; si++) {
        const [a, b] = segPairs[si];
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
        const lenSq = dx * dx + dy * dy + dz * dz;
        if (lenSq < 0.01) continue;
        const len = Math.sqrt(lenSq), hLen = Math.hypot(dx, dz) || 1;
        const extStart = si > 0 ? e.tunnelHalfW : 0;
        const extEnd = si < segPairs.length - 1 ? e.tunnelHalfW : 0;
        const rPad = e.tunnelHalfW + pad + Math.max(extStart, extEnd);
        prims.push({
          kind: 'arched_tunnel', ax: a[0], ay: a[1], az: a[2], dx, dy, dz, len, lenSq,
          dirX: dx / len, dirY: dy / len, dirZ: dz / len, latX: -dz / hLen, latZ: dx / hLen,
          halfW: e.tunnelHalfW, floorH: e.tunnelFloorH, archH: e.tunnelArchH,
          extStart, extEnd,
          minX: Math.min(a[0], b[0]) - rPad, maxX: Math.max(a[0], b[0]) + rPad,
          minY: Math.min(a[1], b[1]) - e.tunnelFloorH - pad, maxY: Math.max(a[1], b[1]) + e.tunnelArchH + pad,
          minZ: Math.min(a[2], b[2]) - rPad, maxZ: Math.max(a[2], b[2]) + rPad
        });
      }
    } else {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
        const lenSq = dx * dx + dy * dy + dz * dz;
        if (lenSq < 0.01) continue;
        const rad = e.tunnelR, rPad = rad + pad;
        prims.push({
          kind: 'capsule', ax: a[0], ay: a[1], az: a[2], dx, dy, dz, lenSq, rad,
          minX: Math.min(a[0], b[0]) - rPad, maxX: Math.max(a[0], b[0]) + rPad,
          minY: Math.min(a[1], b[1]) - rPad, maxY: Math.max(a[1], b[1]) + rPad,
          minZ: Math.min(a[2], b[2]) - rPad, maxZ: Math.max(a[2], b[2]) + rPad
        });
      }
    }
  }

  const invB = 1 / 16.0;
  const blocks = new Map();
  const bKey = (bx, by, bz) => ((bx + 512) * 1024 + (by + 512)) * 1024 + (bz + 512);
  for (const pr of prims) {
    for (let bz = Math.floor(pr.minZ * invB); bz <= Math.floor(pr.maxZ * invB); bz++) {
      for (let by = Math.floor(pr.minY * invB); by <= Math.floor(pr.maxY * invB); by++) {
        for (let bx = Math.floor(pr.minX * invB); bx <= Math.floor(pr.maxX * invB); bx++) {
          const k = bKey(bx, by, bz);
          let list = blocks.get(k);
          if (!list) { list = []; blocks.set(k, list); }
          list.push(pr);
        }
      }
    }
  }

  function evalPrim(pr, x, y, z) {
    if (pr.kind === 'sphere_room') return Math.hypot(x - pr.cx, y - pr.cy, z - pr.cz) - pr.rad;
    if (pr.kind === 'box_room') {
      const qx = Math.abs(x - pr.cx) - pr.hx, qy = Math.abs(y - pr.cy) - pr.hy, qz = Math.abs(z - pr.cz) - pr.hz;
      return Math.min(Math.max(qx, qy, qz), 0) + Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0));
    }
    if (pr.kind === 'cyl_room') {
      const dx = x - pr.cx, dy = y - pr.cy, dz = z - pr.cz;
      const t = Math.max(0, Math.min(1, (dy + pr.halfH) / (2 * pr.halfH)));
      const dr = Math.hypot(dx, dz) - (pr.rBot + (pr.rTop - pr.rBot) * t);
      const dv = Math.abs(dy) - pr.halfH;
      return Math.min(Math.max(dr, dv), 0) + Math.hypot(Math.max(dr, 0), Math.max(dv, 0));
    }
    if (pr.kind === 'capsule') {
      const px = x - pr.ax, py = y - pr.ay, pz = z - pr.az;
      const h = Math.max(0, Math.min(1, (px * pr.dx + py * pr.dy + pz * pr.dz) / pr.lenSq));
      return Math.hypot(px - pr.dx * h, py - pr.dy * h, pz - pr.dz * h) - pr.rad;
    }
    if (pr.kind === 'arched_room') {
      const rx = x - pr.cx, rz = z - pr.cz;
      const lx = rx * pr.cosR - rz * pr.sinR, lz = rx * pr.sinR + rz * pr.cosR, ly = y - pr.cy;
      const nx = Math.abs(lx) / pr.halfW;
      const roofY = 2.0 + (pr.archTop - 2.0) * Math.max(0, 1 - nx * nx * 0.68);
      const dX = Math.abs(lx) - pr.halfW, dZ = Math.abs(lz) - pr.halfL;
      const dY = Math.max(-pr.floorH - ly, ly - roofY);
      return Math.min(Math.max(dX, dZ, dY), 0) + Math.hypot(Math.max(dX, 0), Math.max(dY, 0), Math.max(dZ, 0));
    }
    const px = x - pr.ax, py0 = y - pr.ay, pz = z - pr.az;
    const along = px * pr.dirX + py0 * pr.dirY + pz * pr.dirZ;
    const u = Math.max(0, Math.min(1, along / pr.len));
    const cx = pr.ax + pr.dx * u, cy = pr.ay + pr.dy * u, cz = pr.az + pr.dz * u;
    const lat = Math.abs((x - cx) * pr.latX + (z - cz) * pr.latZ);
    const py = y - cy;
    const dAlong = Math.max(-(along + (pr.extStart || 0)), along - (pr.len + (pr.extEnd || 0)));
    const nLat = lat / pr.halfW;
    const roofY = 0.9 + (pr.archH - 0.9) * Math.max(0, 1 - nLat * nLat * 0.78);
    const dLat = lat - pr.halfW, dY = Math.max(-pr.floorH - py, py - roofY);
    return Math.min(Math.max(dLat, dAlong, dY), 0) + Math.hypot(Math.max(dLat, 0), Math.max(dY, 0), Math.max(dAlong, 0));
  }

  function evalFloorClearance(x, y, z) {
    if (!hasCheyenne) return 10.0;
    const list = blocks.get(bKey(Math.floor(x * invB), Math.floor(y * invB), Math.floor(z * invB)));
    if (!list) return 10.0;
    let minClear = 10.0;
    for (let i = 0; i < list.length; i++) {
      const pr = list[i];
      if (pr.kind === 'arched_room') {
        const rx = x - pr.cx, rz = z - pr.cz;
        const lx = rx * pr.cosR - rz * pr.sinR, lz = rx * pr.sinR + rz * pr.cosR;
        if (Math.abs(lx) <= pr.halfW + 3.0 && Math.abs(lz) <= pr.halfL + 3.0) {
          const c = (y - pr.cy) + pr.floorH;
          if (c < minClear) minClear = c;
        }
      } else if (pr.kind === 'arched_tunnel') {
        const px = x - pr.ax, py0 = y - pr.ay, pz = z - pr.az;
        const along = px * pr.dirX + py0 * pr.dirY + pz * pr.dirZ;
        if (along >= -2.5 && along <= pr.len + 2.5) {
          const u = Math.max(0, Math.min(1, along / pr.len));
          const cx = pr.ax + pr.dx * u, cy = pr.ay + pr.dy * u, cz = pr.az + pr.dz * u;
          const lat = Math.abs((x - cx) * pr.latX + (z - cz) * pr.latZ);
          if (lat <= pr.halfW + 3.0) {
            const c = (y - cy) + pr.floorH;
            if (c < minClear) minClear = c;
          }
        }
      }
    }
    return minClear;
  }

  function evalBaseSDF(x, y, z) {
    const list = blocks.get(bKey(Math.floor(x * invB), Math.floor(y * invB), Math.floor(z * invB)));
    if (!list) return 24.0;
    let d = 24.0;
    for (let i = 0; i < list.length; i++) {
      const v = evalPrim(list[i], x, y, z);
      d = d > 20.0 ? v : smin(d, v, blendK);
    }
    return d;
  }

  function evalFullSDF(x, y, z) {
    const base = evalBaseSDF(x, y, z);
    if (base > cragAmp + 4.5 || base < -(cragAmp + 4.5) || cragAmp < 0.04) return base;
    const floorProtect = hasCheyenne ? smoothstepJS(0.6, 3.0, evalFloorClearance(x, y, z)) : 1.0;
    if (floorProtect < 0.01) return base;
    const n1 = noise3JS(x * 0.11, y * 0.13, z * 0.11);
    const n2 = 1.0 - Math.abs(noise3JS(x * 0.24 + 3.1, y * 0.28 + 1.7, z * 0.24 + 5.3) * 2.0 - 1.0);
    const strataLedge = Math.sin(y * 0.62 + n1 * 2.6) * 0.22;
    return base + ((n1 - 0.5) * 1.15 + (n2 - 0.5) * 0.85 + strataLedge) * cragAmp * floorProtect;
  }

  function evalGrad(x, y, z) {
    const e = 0.45;
    const gx = evalFullSDF(x + e, y, z) - evalFullSDF(x - e, y, z);
    const gy = evalFullSDF(x, y + e, z) - evalFullSDF(x, y - e, z);
    const gz = evalFullSDF(x, y, z + e) - evalFullSDF(x, y, z - e);
    const l = Math.hypot(gx, gy, gz) || 1;
    return [-gx / l, -gy / l, -gz / l];
  }

  return { prims, evalBaseSDF, evalFullSDF, evalGrad, evalFloorClearance, cragAmp, hasCheyenne };
}

const CUBE_EDGES = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];

function extractCarvedRockMesh(sdfField, cellSize, isCheyenne) {
  const h = cellSize, invH = 1 / h;
  const cornerVals = new Map();
  const activeCells = [];
  const cellToVert = new Map();
  const visited = new Set();
  const key3 = (ix, iy, iz) => ((ix + 512) * 1024 + (iy + 512)) * 1024 + (iz + 512);
  const getCorner = (ix, iy, iz) => {
    const k = key3(ix, iy, iz);
    let v = cornerVals.get(k);
    if (v === undefined) { v = sdfField.evalFullSDF(ix * h, iy * h, iz * h); cornerVals.set(k, v); }
    return v;
  };

  const shellBand = sdfField.cragAmp + h * 3.6;
  for (const pr of sdfField.prims) {
    const ix0 = Math.floor(pr.minX * invH) - 1, ix1 = Math.ceil(pr.maxX * invH) + 1;
    const iy0 = Math.floor(pr.minY * invH) - 1, iy1 = Math.ceil(pr.maxY * invH) + 1;
    const iz0 = Math.floor(pr.minZ * invH) - 1, iz1 = Math.ceil(pr.maxZ * invH) + 1;
    for (let iz = iz0; iz <= iz1; iz++) {
      const wz = (iz + 0.5) * h;
      for (let iy = iy0; iy <= iy1; iy++) {
        const wy = (iy + 0.5) * h;
        for (let ix = ix0; ix <= ix1; ix++) {
          const ck = key3(ix, iy, iz);
          if (visited.has(ck)) continue;
          visited.add(ck);
          if (Math.abs(sdfField.evalBaseSDF((ix + 0.5) * h, wy, wz)) > shellBand) continue;
          const v0 = getCorner(ix, iy, iz), v1 = getCorner(ix + 1, iy, iz);
          const v2 = getCorner(ix, iy + 1, iz), v3 = getCorner(ix + 1, iy + 1, iz);
          const v4 = getCorner(ix, iy, iz + 1), v5 = getCorner(ix + 1, iy, iz + 1);
          const v6 = getCorner(ix, iy + 1, iz + 1), v7 = getCorner(ix + 1, iy + 1, iz + 1);
          let mask = 0;
          if (v0 < 0) mask |= 1; if (v1 < 0) mask |= 2; if (v2 < 0) mask |= 4; if (v3 < 0) mask |= 8;
          if (v4 < 0) mask |= 16; if (v5 < 0) mask |= 32; if (v6 < 0) mask |= 64; if (v7 < 0) mask |= 128;
          if (mask === 0 || mask === 255) continue;
          activeCells.push({ ix, iy, iz, ck, vals: [v0, v1, v2, v3, v4, v5, v6, v7] });
        }
      }
    }
  }

  const pos = [], nrm = [], flr = [];
  for (let i = 0; i < activeCells.length; i++) {
    const c = activeCells[i], vs = c.vals;
    let sx = 0, sy = 0, sz = 0, cnt = 0;
    for (let e = 0; e < 12; e++) {
      const a = CUBE_EDGES[e][0], b = CUBE_EDGES[e][1], va = vs[a], vb = vs[b];
      if ((va < 0) !== (vb < 0)) {
        const t = va / (va - vb);
        sx += (a & 1) + ((b & 1) - (a & 1)) * t;
        sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
        sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t;
        cnt++;
      }
    }
    const invC = 1 / Math.max(1, cnt);
    const wx = (c.ix + sx * invC) * h, wy = (c.iy + sy * invC) * h, wz = (c.iz + sz * invC) * h;
    const [nx, ny, nz] = sdfField.evalGrad(wx, wy, wz);
    cellToVert.set(c.ck, i);
    pos.push(wx, wy, wz);
    nrm.push(nx, ny, nz);
    const isFlr = (isCheyenne || sdfField.hasCheyenne) && ny > 0.68 && sdfField.evalFloorClearance(wx, wy, wz) < 1.35 ? 1.0 : 0.0;
    flr.push(isFlr);
  }

  const idx = [];
  const emitQuad = (i0, i1, i2, i3, ax, ay, az) => {
    if (i0 === undefined || i1 === undefined || i2 === undefined || i3 === undefined) return;
    const p0x = pos[i0 * 3], p0y = pos[i0 * 3 + 1], p0z = pos[i0 * 3 + 2];
    const e1x = pos[i1 * 3] - p0x, e1y = pos[i1 * 3 + 1] - p0y, e1z = pos[i1 * 3 + 2] - p0z;
    const e2x = pos[i2 * 3] - p0x, e2y = pos[i2 * 3 + 1] - p0y, e2z = pos[i2 * 3 + 2] - p0z;
    const dot = (e1y * e2z - e1z * e2y) * ax + (e1z * e2x - e1x * e2z) * ay + (e1x * e2y - e1y * e2x) * az;
    if (dot >= 0) idx.push(i0, i1, i2, i0, i2, i3);
    else idx.push(i0, i3, i2, i0, i2, i1);
  };

  for (let i = 0; i < activeCells.length; i++) {
    const { ix, iy, iz, vals } = activeCells[i];
    const v0 = vals[0];
    if ((v0 < 0) !== (vals[1] < 0)) emitQuad(i, cellToVert.get(key3(ix, iy - 1, iz)), cellToVert.get(key3(ix, iy - 1, iz - 1)), cellToVert.get(key3(ix, iy, iz - 1)), v0 < 0 ? -1 : 1, 0, 0);
    if ((v0 < 0) !== (vals[2] < 0)) emitQuad(i, cellToVert.get(key3(ix - 1, iy, iz)), cellToVert.get(key3(ix - 1, iy, iz - 1)), cellToVert.get(key3(ix, iy, iz - 1)), 0, v0 < 0 ? -1 : 1, 0);
    if ((v0 < 0) !== (vals[4] < 0)) emitQuad(i, cellToVert.get(key3(ix - 1, iy, iz)), cellToVert.get(key3(ix - 1, iy - 1, iz)), cellToVert.get(key3(ix, iy - 1, iz)), 0, 0, v0 < 0 ? -1 : 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nrm), 3));
  geo.setAttribute('aFloor', new THREE.BufferAttribute(new Float32Array(flr), 1));
  geo.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
  geo.computeBoundingSphere();
  return geo;
}

function createMeshBuilder() {
  const pos = [], nrm = [], col = [], tag = [], idx = [];
  let vCount = 0;
  return {
    addBox(cx, cy, cz, sx, sy, sz, rotY, rgb, matTag = 0) {
      const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
      const c = Math.cos(rotY), s = Math.sin(rotY);
      const faces = [
        [[0,0,1], [[-hx,-hy,hz],[hx,-hy,hz],[hx,hy,hz],[-hx,hy,hz]]],
        [[0,0,-1], [[hx,-hy,-hz],[-hx,-hy,-hz],[-hx,hy,-hz],[hx,hy,-hz]]],
        [[1,0,0], [[hx,-hy,hz],[hx,-hy,-hz],[hx,hy,-hz],[hx,hy,hz]]],
        [[-1,0,0], [[-hx,-hy,-hz],[-hx,-hy,hz],[-hx,hy,hz],[-hx,hy,-hz]]],
        [[0,1,0], [[-hx,hy,hz],[hx,hy,hz],[hx,hy,-hz],[-hx,hy,-hz]]],
        [[0,-1,0], [[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz],[-hx,-hy,hz]]]
      ];
      for (const [n, verts] of faces) {
        const rnx = n[0] * c + n[2] * s, rnz = -n[0] * s + n[2] * c;
        const base = vCount;
        for (const v of verts) {
          const rx = v[0] * c + v[2] * s, rz = -v[0] * s + v[2] * c;
          pos.push(cx + rx, cy + v[1], cz + rz);
          nrm.push(rnx, n[1], rnz);
          col.push(rgb[0], rgb[1], rgb[2]);
          tag.push(matTag);
          vCount++;
        }
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    },
    addTube(pts, rStart, rEnd, radSegs, rgb, matTag = 0) {
      const nPts = pts.length;
      if (nPts < 2) return;
      const base = vCount;
      const rings = [];
      for (let i = 0; i < nPts; i++) {
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(nPts - 1, i + 1)];
        const tan = vNorm(vSub(next, prev));
        const { right, up } = safeBasis(tan);
        const u = i / (nPts - 1);
        const rad = rStart + (rEnd - rStart) * Math.pow(u, 0.72);
        rings.push({ p: pts[i], right, up, rad, u });
      }
      for (let i = 0; i < nPts; i++) {
        const { p, right, up, rad, u } = rings[i];
        for (let j = 0; j <= radSegs; j++) {
          const ang = (j / radSegs) * Math.PI * 2;
          const ca = Math.cos(ang), sa = Math.sin(ang);
          const nx = right[0] * ca + up[0] * sa, ny = right[1] * ca + up[1] * sa, nz = right[2] * ca + up[2] * sa;
          pos.push(p[0] + nx * rad, p[1] + ny * rad, p[2] + nz * rad);
          nrm.push(nx, ny, nz);
          col.push(rgb[0], rgb[1], rgb[2]);
          tag.push(matTag >= 2 ? (matTag + u * 0.99) : matTag);
          vCount++;
        }
      }
      const stride = radSegs + 1;
      for (let i = 0; i < nPts - 1; i++) {
        for (let j = 0; j < radSegs; j++) {
          const a = base + i * stride + j;
          const b = base + (i + 1) * stride + j;
          const c = base + (i + 1) * stride + j + 1;
          const d = base + i * stride + j + 1;
          idx.push(a, b, d, b, c, d);
        }
      }
    },
    addRing(center, axisDir, majorR, tubeR, segs, rgb, matTag = 0) {
      const { right, up } = safeBasis(axisDir);
      const pts = [];
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pts.push([
          center[0] + (right[0] * Math.cos(a) + up[0] * Math.sin(a)) * majorR,
          center[1] + (right[1] * Math.cos(a) + up[1] * Math.sin(a)) * majorR,
          center[2] + (right[2] * Math.cos(a) + up[2] * Math.sin(a)) * majorR
        ]);
      }
      this.addTube(pts, tubeR, tubeR, 6, rgb, matTag);
    },
    addParabolicArch(center, yaw, halfW, floorH, archTop, tubeR, segs, rgb, matTag = 0) {
      const c = Math.cos(yaw), s = Math.sin(yaw);
      const pts = [];
      pts.push([center[0] - halfW * c, center[1] - floorH, center[2] + halfW * s]);
      for (let i = 0; i <= segs; i++) {
        const x = -halfW + (i / segs) * 2 * halfW;
        const nx = x / halfW;
        const y = 1.1 + (archTop - 1.1) * Math.max(0, 1 - nx * nx * 0.78);
        pts.push([center[0] + x * c, center[1] + y, center[2] - x * s]);
      }
      pts.push([center[0] + halfW * c, center[1] - floorH, center[2] - halfW * s]);
      this.addTube(pts, tubeR, tubeR, 6, rgb, matTag);
    },
    toGeometry() {
      if (!idx.length) return null;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nrm), 3));
      geo.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array(col), 3));
      geo.setAttribute('aTag', new THREE.BufferAttribute(new Float32Array(tag), 1));
      geo.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
      geo.computeBoundingSphere();
      return geo;
    }
  };
}

function buildVolumetricLightCones(cones) {
  if (!cones || !cones.length) return null;
  const pos = [], nrm = [], uvs = [], cols = [], ints = [], idx = [];
  let vCount = 0;
  const segs = 12;

  for (const c of cones) {
    const dir = vNorm(c.dir || [0, -1, 0]);
    const h = c.height || 8.0;
    const yaw = c.yaw || 0;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    // Construct lateral axes orthogonal to dir, aligned with yaw when dir is downward
    let right = [cy, 0, -sy];
    const rDot = vDot(right, dir);
    right = vNorm([right[0] - dir[0] * rDot, right[1] - dir[1] * rDot, right[2] - dir[2] * rDot]);
    const fwd = vNorm(vCross(dir, right));

    const topRX = c.topRX ?? c.topR ?? 0.45;
    const topRZ = c.topRZ ?? c.topR ?? 0.45;
    const botRX = c.botRX ?? c.botR ?? 2.8;
    const botRZ = c.botRZ ?? c.botR ?? 2.8;
    const col = c.col || [0.94, 0.98, 1.0];
    const inten = c.intensity ?? 0.11;
    const base = vCount;

    for (let ring = 0; ring < 2; ring++) {
      const v = ring;
      const rx = ring === 0 ? topRX : botRX;
      const rz = ring === 0 ? topRZ : botRZ;
      const ctr = [
        c.top[0] + dir[0] * (h * v),
        c.top[1] + dir[1] * (h * v),
        c.top[2] + dir[2] * (h * v)
      ];
      for (let j = 0; j <= segs; j++) {
        const u = j / segs;
        const ang = u * Math.PI * 2;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const px = ctr[0] + right[0] * (ca * rx) + fwd[0] * (sa * rz);
        const py = ctr[1] + right[1] * (ca * rx) + fwd[1] * (sa * rz);
        const pz = ctr[2] + right[2] * (ca * rx) + fwd[2] * (sa * rz);
        // Outward elliptical normal
        const nx0 = right[0] * (ca / Math.max(0.15, rx)) + fwd[0] * (sa / Math.max(0.15, rz));
        const ny0 = right[1] * (ca / Math.max(0.15, rx)) + fwd[1] * (sa / Math.max(0.15, rz));
        const nz0 = right[2] * (ca / Math.max(0.15, rx)) + fwd[2] * (sa / Math.max(0.15, rz));
        const nn = vNorm([nx0, ny0, nz0]);
        pos.push(px, py, pz);
        nrm.push(nn[0], nn[1], nn[2]);
        uvs.push(u, v);
        cols.push(col[0], col[1], col[2]);
        ints.push(inten);
        vCount++;
      }
    }

    const stride = segs + 1;
    for (let j = 0; j < segs; j++) {
      const a = base + j;
      const b = base + stride + j;
      const d = base + stride + j + 1;
      const e = base + j + 1;
      idx.push(a, b, e, b, d, e);
    }
  }

  if (!idx.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nrm), 3));
  geo.setAttribute('aUv', new THREE.BufferAttribute(new Float32Array(uvs), 2));
  geo.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(cols), 3));
  geo.setAttribute('aIntensity', new THREE.BufferAttribute(new Float32Array(ints), 1));
  geo.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
  geo.computeBoundingSphere();
  return geo;
}

function buildShoringProps(graph, stratum) {
  const mb = createMeshBuilder();
  const fixtures = [];
  const volCones = [];
  const yellow = [0.76, 0.56, 0.15];
  const tugYellow = [0.84, 0.62, 0.12];
  const tubbingOlive = [0.22, 0.29, 0.21];
  const ironRust = [0.24, 0.20, 0.17];
  const gunmetal = [0.20, 0.23, 0.26];
  const darkHousing = [0.10, 0.12, 0.13];
  const rawConcrete = [0.42, 0.41, 0.38];
  const insulWhite = [0.78, 0.79, 0.76];
  const cryoSteel = [0.74, 0.79, 0.84];
  const fireRed = [0.66, 0.11, 0.09];
  const cableBlack = [0.06, 0.065, 0.07];
  const fluorCool = [0.94, 0.98, 1.0];
  const fluorWarm = [1.0, 0.88, 0.68];
  const amberBack = [1.0, 0.56, 0.14];
  const crtGreen = [0.16, 0.98, 0.42];
  const elemCyan = [0.18, 0.92, 1.0];

  const addFixture = (pos, col, intensity = 1.0) => {
    fixtures.push({
      id: fixtures.length,
      pos: pos.slice(),
      col: [col[0] * intensity, col[1] * intensity, col[2] * intensity]
    });
  };

  const addCatenaryCable = (p0, p1, sag, rad, rgb) => {
    const pts = [];
    for (let i = 0; i <= 6; i++) {
      const u = i / 6;
      const p = vLerp(p0, p1, u);
      p[1] -= Math.sin(u * Math.PI) * sag;
      pts.push(p);
    }
    mb.addTube(pts, rad, rad, 4, rgb, 0.0);
  };

  const isInsideRoom = (p, r, pad = 1.0) => {
    if (r.shape.startsWith('cheyenne')) {
      const rx = p[0] - r.pos[0], rz = p[2] - r.pos[2];
      const c = Math.cos(-r.rotY), s = Math.sin(-r.rotY);
      const lx = rx * c - rz * s, lz = rx * s + rz * c;
      return Math.abs(lx) < r.halfW + pad && Math.abs(lz) < r.halfL + pad && p[1] > r.pos[1] - r.floorH - pad && p[1] < r.pos[1] + r.archTop + pad;
    }
    return vDist(p, r.pos) < r.radius + pad;
  };

  const sides = stratum.id === 3 ? 6 : 12;

  for (const e of graph.edges) {
    if (e.isStub) continue;
    const ra = graph.rooms[e.a], rb = graph.rooms[e.b];
    if (e.isArched) {
      const vec = vSub(rb.pos, ra.pos);
      const hLen = Math.max(1, Math.hypot(vec[0], vec[2]));
      const hx = vec[0] / hLen, hz = vec[2] / hLen;
      const yaw = Math.atan2(hx, hz);
      const rx = -hz, rz = hx;
      const wallExt = (r) => {
        const c = Math.cos(r.rotY), s = Math.sin(r.rotY);
        return Math.abs(hx * c - hz * s) * r.halfW + Math.abs(hx * s + hz * c) * r.halfL;
      };
      const startH = wallExt(ra) + 0.35;
      const endH = hLen - (wallExt(rb) + 0.35);

      for (let endIdx = 0; endIdx < 2; endIdx++) {
        const md = endIdx === 0 ? startH : endH;
        const u = Math.max(0.02, Math.min(0.98, md / hLen));
        const p = vLerp(ra.pos, rb.pos, u);
        const outDir = endIdx === 0 ? -1 : 1;
        mb.addParabolicArch(p, yaw, 6.24, 6.5, 5.44, 0.68, 14, rawConcrete, 0.2);
        mb.addParabolicArch(p, yaw, 5.92, 6.5, 5.12, 0.24, 14, ironRust, 0.0);
        for (const side of [-1, 1]) {
          const bx = p[0] + rx * (side * 6.45), bz = p[2] + rz * (side * 6.45);
          mb.addBox(bx, p[1] - 2.4, bz, 1.15, 8.0, 1.8, yaw, rawConcrete, 0.2);
          mb.addBox(p[0] + rx * (side * 5.98), p[1] - 5.75, p[2] + rz * (side * 5.98), 0.30, 1.45, 1.55, yaw, yellow, 0.5);
          if (side === 1) {
            const doorYaw = yaw + (endIdx === 0 ? 0.30 : -0.30);
            const dx = p[0] + rx * 5.65 + hx * (outDir * 0.92);
            const dz = p[2] + rz * 5.65 + hz * (outDir * 0.92);
            mb.addBox(dx, p[1] - 3.10, dz, 0.40, 6.2, 2.65, doorYaw, gunmetal, 0.0);
            mb.addBox(dx - rx * 0.24, p[1] - 2.9, dz - rz * 0.24, 0.16, 0.26, 1.05, doorYaw, ironRust, 0.0);
          }
          const lampPos = [p[0] + rx * (side * 5.45), p[1] + 2.35, p[2] + rz * (side * 5.45)];
          mb.addBox(p[0] + rx * (side * 5.78), p[1] + 2.45, p[2] + rz * (side * 5.78), 0.45, 0.20, 0.20, yaw, ironRust, 0.0);
          mb.addBox(lampPos[0], lampPos[1], lampPos[2], 0.24, 0.36, 0.24, yaw, fluorWarm, 1.0);
          if (side === -1) addFixture(lampPos, fluorWarm, 0.65);
        }
        mb.addBox(p[0] + hx * (outDir * 0.45), p[1] + 4.95, p[2] + hz * (outDir * 0.45), 1.95, 0.72, 0.32, yaw, gunmetal, 0.0);
      }

      if (endH > startH + 6) {
        const spanH = endH - startH;
        const ribN = Math.max(3, Math.round(spanH / 5.8));
        const pStart = vLerp(ra.pos, rb.pos, startH / hLen);
        const pEnd = vLerp(ra.pos, rb.pos, endH / hLen);

        for (const nx of [-0.82, -0.46, 0.0, 0.46, 0.82]) {
          const lat = nx * 5.30;
          const yOff = 1.05 + (4.92 - 1.05) * Math.max(0, 1 - nx * nx * 0.78);
          mb.addTube(
            [[pStart[0] + rx * lat, pStart[1] + yOff, pStart[2] + rz * lat],
             [pEnd[0] + rx * lat, pEnd[1] + yOff, pEnd[2] + rz * lat]],
            0.18, 0.18, 4, tubbingOlive, 0.0
          );
        }

        mb.addTube([[pStart[0], pStart[1] + 4.30, pStart[2]], [pEnd[0], pEnd[1] + 4.30, pEnd[2]]], 0.54, 0.54, 8, insulWhite, 0.7);

        let prevRibP = pStart;
        for (let k = 1; k <= ribN; k++) {
          const md = startH + (k / ribN) * spanH;
          const u = md / hLen;
          const p = vLerp(ra.pos, rb.pos, u);
          if (k < ribN) {
            mb.addParabolicArch(p, yaw, 5.30, 6.45, 4.94, 0.34, 14, k % 2 === 0 ? tubbingOlive : ironRust, 0.0);
            mb.addRing([p[0], p[1] + 4.30, p[2]], [hx, (rb.pos[1] - ra.pos[1]) / hLen, hz], 0.58, 0.07, 8, gunmetal, 0.0);
            for (const side of [-1, 1]) {
              const lx = p[0] + rx * (side * 2.30), lz = p[2] + rz * (side * 2.30);
              const ly = p[1] + 3.40;
              mb.addTube([[lx, p[1] + 4.55, lz], [lx, ly + 0.12, lz]], 0.035, 0.035, 4, gunmetal, 0.0);
              mb.addBox(lx, ly + 0.08, lz, 0.24, 0.14, 2.85, yaw, gunmetal, 0.0);
              mb.addBox(lx, ly - 0.04, lz, 0.15, 0.12, 2.55, yaw, fluorCool, 1.0);
            }
            const isAlt = (k % 2 === 0);
            const fixCol = isAlt ? fluorCool : [0.98, 0.92, 0.80];
            addFixture([p[0], p[1] + 3.20, p[2]], fixCol, 1.25);
            // Soft volumetric overhead light shaft on alternating tunnel bays
            if (k % 2 === 1) {
              volCones.push({
                top: [p[0], p[1] + 3.30, p[2]],
                dir: [0, -1, 0],
                height: 7.4,
                topRX: 2.1,
                topRZ: 1.25,
                botRX: 4.1,
                botRZ: 2.6,
                yaw,
                col: fixCol,
                intensity: 0.075
              });
            }
            for (const side of [-1, 1]) {
              mb.addBox(p[0] + rx * (side * 5.02), p[1] - 6.38, p[2] + rz * (side * 5.02), 0.24, 0.12, 0.55, yaw, fluorWarm, 1.0);
            }
          }
          // Recessed backlit tunnel exhaust fan bays tucked flush in wall bays between ribs!
          if (k % 2 === 1) {
            const bayMid = vLerp(prevRibP, p, 0.5);
            for (const side of [-1, 1]) {
              const fLat = side * 5.34;
              const fx = bayMid[0] + rx * fLat;
              const fy = bayMid[1] - 0.45;
              const fz = bayMid[2] + rz * fLat;
              // Outer steel duct surround frame flush with tunnel wall
              mb.addBox(fx + rx * (side * 0.14), fy, fz + rz * (side * 0.14), 0.34, 2.15, 2.35, yaw, gunmetal, 0.0);
              // Warm amber industrial backlight panel recessed behind louvers
              mb.addBox(fx + rx * (side * 0.06), fy, fz + rz * (side * 0.06), 0.10, 1.72, 1.92, yaw, amberBack, 1.0);
              // Central dark exhaust fan hub silhouette + cross struts
              mb.addBox(fx - rx * (side * 0.02), fy, fz - rz * (side * 0.02), 0.08, 0.55, 0.55, yaw, darkHousing, 0.0);
              // 5 horizontal dark steel louver slats masking the warm backlight
              for (let sl = -2; sl <= 2; sl++) {
                mb.addBox(fx - rx * (side * 0.08), fy + sl * 0.34, fz - rz * (side * 0.08), 0.10, 0.13, 2.02, yaw, gunmetal, 0.0);
              }
            }
          }
          for (const side of [-1, 1]) {
            const cOff = side * 5.08;
            addCatenaryCable(
              [prevRibP[0] + rx * cOff, prevRibP[1] - 2.1, prevRibP[2] + rz * cOff],
              [p[0] + rx * cOff, p[1] - 2.1, p[2] + rz * cOff],
              0.62, 0.095, cableBlack
            );
            addCatenaryCable(
              [prevRibP[0] + rx * cOff, prevRibP[1] - 2.65, prevRibP[2] + rz * cOff],
              [p[0] + rx * cOff, p[1] - 2.65, p[2] + rz * cOff],
              0.78, 0.075, cableBlack
            );
            const jOff = side * 2.35;
            addCatenaryCable(
              [prevRibP[0] + rx * jOff, prevRibP[1] + 3.50, prevRibP[2] + rz * jOff],
              [p[0] + rx * jOff, p[1] + 3.50, p[2] + rz * jOff],
              0.42, 0.04, cableBlack
            );
          }
          prevRibP = p;
        }
      }
    } else {
      // Vertical blast shafts on Floor 1 & carved rock tunnels on Floors 2..4
      const pts = e.curvePts;
      const samples = 24;
      let uMin = -1, uMax = -1;
      for (let s = 0; s <= samples; s++) {
        const u = s / samples;
        const p = catmullRomPt(pts, u);
        if (!isInsideRoom(p, ra, 0.5) && !isInsideRoom(p, rb, 0.5)) {
          if (uMin < 0) uMin = u;
          uMax = u;
        }
      }
      if (uMin < 0 || uMax <= uMin + 0.05) {
        uMin = 0.25; uMax = 0.75;
      }
      const ribN = Math.max(2, Math.min(6, Math.round(vDist(ra.pos, rb.pos) / 9.5)));
      const tunR = e.tunnelR || 5.4;
      for (let k = 0; k <= ribN; k++) {
        const u = uMin + (k / ribN) * (uMax - uMin);
        const p = catmullRomPt(pts, u);
        const pNext = catmullRomPt(pts, Math.min(1, u + 0.03));
        const tan = vNorm(vSub(pNext, p));
        const isMouth = (k === 0 || k === ribN);
        const isHaz = (stratum.id <= 2) && isMouth;
        mb.addRing(p, tan, tunR + 0.15, isMouth ? 0.42 : 0.30, sides, isHaz ? yellow : stratum.darkSteel, isHaz ? 0.5 : 0.0);
        if (isMouth || k % 2 === 1) {
          const lc = k % 2 === 1 ? stratum.trim : stratum.warmLight;
          mb.addRing(p, tan, tunR - 0.08, isMouth ? 0.11 : 0.085, sides, lc, 1.0);
          if (k % 2 === 1) addFixture(p, lc, 1.05);
        }
      }
    }
  }

  for (const r of graph.rooms) {
    if (r.shape === 'cheyenne_hangar' || r.shape === 'cheyenne_cmd') {
      const c = Math.cos(r.rotY), s = Math.sin(r.rotY);
      const toWorld = (lx, ly, lz) => [r.pos[0] + lx * c + lz * s, r.pos[1] + ly, r.pos[2] - lx * s + lz * c];
      const putBox = (lx, ly, lz, sx, sy, sz, rgb, tag = 0) => {
        const p = toWorld(lx, ly, lz);
        mb.addBox(p[0], p[1], p[2], sx, sy, sz, r.rotY, rgb, tag);
      };
      const putBoxYaw = (lx, ly, lz, sx, sy, sz, yawOff, rgb, tag = 0) => {
        const p = toWorld(lx, ly, lz);
        mb.addBox(p[0], p[1], p[2], sx, sy, sz, r.rotY + yawOff, rgb, tag);
      };
      const hasSideExit = (sideSign) => graph.edges.some((ed) => {
        if (ed.a !== r.id && ed.b !== r.id) return false;
        const other = graph.rooms[ed.a === r.id ? ed.b : ed.a];
        if (!other) return false;
        const dx = other.pos[0] - r.pos[0], dz = other.pos[2] - r.pos[2];
        const lx = dx * c - dz * s;
        return sideSign < 0 ? lx < -8.0 : lx > 8.0;
      });

      const isCompromised = !!r.isCompromisedEntry;
      const ribFracs = r.shape === 'cheyenne_hangar' ? [-0.82, -0.46, 0.46, 0.82] : [-0.70, 0.70];
      for (let i = 0; i < ribFracs.length; i++) {
        const zOff = ribFracs[i] * r.halfL;
        const px = r.pos[0] + s * zOff, pz = r.pos[2] + c * zOff;
        // On Stratum II compromised entry vault, skew the forward rib slightly to telegraph structural buckling!
        const ribYaw = r.rotY + (isCompromised && i === 0 ? 0.085 : 0);
        const ribCol = isCompromised ? ironRust : (i % 2 === 0 ? tubbingOlive : ironRust);
        mb.addParabolicArch([px, r.pos[1], pz], ribYaw, r.halfW - 0.45, r.floorH, r.archTop - 0.45, 0.50, 16, ribCol, 0.0);
      }
      for (const nx of [-0.74, -0.40, 0.0, 0.40, 0.74]) {
        const lx = nx * (r.halfW - 0.5);
        const ly = 1.1 + (r.archTop - 1.55) * Math.max(0, 1 - nx * nx * 0.78);
        mb.addTube([toWorld(lx, ly, -r.halfL * 0.90), toWorld(lx, ly, r.halfL * 0.90)], 0.24, 0.24, 4, isCompromised ? ironRust : tubbingOlive, 0.0);
      }
      mb.addTube([toWorld(0, r.archTop - 1.55, -r.halfL * 0.92), toWorld(0, r.archTop - 1.55, r.halfL * 0.92)], 0.88, 0.88, 10, insulWhite, 0.7);
      for (const zf of [-0.65, -0.22, 0.22, 0.65]) {
        mb.addRing(toWorld(0, r.archTop - 1.55, zf * r.halfL), [s, 0, c], 0.93, 0.09, 10, gunmetal, 0.0);
      }

      const lightZs = r.shape === 'cheyenne_hangar' ? [-0.64, -0.22, 0.22, 0.64] : [-0.55, 0.0, 0.55];
      const lightLat = r.halfW * 0.34;
      const lightY = r.archTop - 2.65;
      for (let li = 0; li < lightZs.length; li++) {
        const lz = lightZs[li] * r.halfL;
        const bankCol = isCompromised
          ? (li === 1 ? [0.85, 0.94, 1.0] : amberBack)
          : (li % 2 === 0 ? fluorCool : [0.98, 0.92, 0.80]);
        for (const side of [-1, 1]) {
          const lx = side * lightLat;
          // In compromised Stratum II vault, drop one fixture slightly askew with a dangling wire
          const sagY = isCompromised && li === 0 && side === -1 ? -0.75 : 0.0;
          const bankYaw = isCompromised && li === 0 && side === -1 ? 0.16 : 0.0;
          mb.addTube([toWorld(lx, r.archTop - 1.2, lz), toWorld(lx, lightY + 0.14 + sagY, lz)], 0.045, 0.045, 4, gunmetal, 0.0);
          putBoxYaw(lx, lightY + 0.12 + sagY, lz, 0.34, 0.18, 4.4, bankYaw, gunmetal, 0.0);
          putBoxYaw(lx, lightY - 0.04 + sagY, lz, 0.22, 0.14, 4.1, bankYaw, isCompromised ? bankCol : fluorCool, 1.0);
          if (li > 0) {
            addCatenaryCable(toWorld(lx, lightY + 0.14, lightZs[li - 1] * r.halfL), toWorld(lx, lightY + 0.14 + sagY, lz), 0.55, 0.045, cableBlack);
          }
          // Soft additive volumetric light cones beneath major overhead fluorescent banks
          volCones.push({
            top: toWorld(lx, lightY - 0.10 + sagY, lz),
            dir: [0, -1, 0],
            height: Math.max(5.5, (lightY + r.floorH) * 0.72),
            topRX: 0.42,
            topRZ: 1.95,
            botRX: 2.35,
            botRZ: 3.45,
            yaw: r.rotY + bankYaw,
            col: bankCol,
            intensity: isCompromised ? 0.105 : 0.088
          });
        }
        addFixture(toWorld(0, lightY - 0.25, lz), bankCol, isCompromised ? 1.18 : 1.28);
      }

      if (r.shape === 'cheyenne_hangar') {
        const craneY = r.archTop - 4.1;
        const craneOchre = [0.56, 0.40, 0.12];
        putBox(0, craneY, -4.6, r.halfW * 1.78, 0.82, 0.62, craneOchre, 0.0);
        putBox(0, craneY, -6.4, r.halfW * 1.78, 0.82, 0.62, craneOchre, 0.0);
        putBox(0, craneY + 0.44, -5.5, r.halfW * 1.65, 0.18, 1.35, gunmetal, 0.0);
        putBox(-(r.halfW - 1.0), craneY - 0.62, 0, 0.85, 0.60, r.halfL * 1.75, ironRust, 0.0);
        putBox(+(r.halfW - 1.0), craneY - 0.62, 0, 0.85, 0.60, r.halfL * 1.75, ironRust, 0.0);
        putBox(-4.2, craneY - 0.62, -5.5, 2.7, 1.0, 2.3, gunmetal, 0.0);
        putBox(-4.2, craneY - 1.25, -5.5, 1.1, 0.20, 0.45, fluorWarm, 1.0);
        mb.addTube([toWorld(-4.65, craneY - 1.05, -5.5), toWorld(-4.65, craneY - 2.9, -5.5)], 0.055, 0.055, 4, cableBlack, 0.0);
        mb.addTube([toWorld(-3.75, craneY - 1.05, -5.5), toWorld(-3.75, craneY - 2.9, -5.5)], 0.055, 0.055, 4, cableBlack, 0.0);
        putBox(-4.2, craneY - 3.15, -5.5, 1.80, 0.52, 0.82, yellow, 0.5);
        for (let fi = 0; fi < 4; fi++) {
          const x0 = -3.0 + fi * 3.1, x1 = x0 + 3.1;
          addCatenaryCable(toWorld(x0, craneY - 0.45, -4.55), toWorld(x1, craneY - 0.45, -4.55), 0.78, 0.055, cableBlack);
        }

        // 2-story Flight-Ops Bunker (starboard alcove)
        const tx = r.halfW - 3.3, tz = -r.halfL + 6.8;
        putBox(tx, -r.floorH + 0.34, tz, 4.9, 0.68, 8.6, yellow, 0.5);
        putBox(tx, -r.floorH + 2.25, tz, 4.4, 3.15, 8.0, rawConcrete, 0.2);
        putBox(tx - 2.24, -r.floorH + 1.85, tz + 1.6, 0.18, 2.25, 1.45, gunmetal, 0.0);
        putBox(tx - 2.30, -r.floorH + 3.18, tz + 1.6, 0.16, 0.20, 0.48, fluorWarm, 1.0);
        for (let pi = 0; pi < 5; pi++) {
          const pzOff = tz - 2.8 + pi * 0.32;
          mb.addTube([toWorld(tx - 2.28, -r.floorH + 0.6, pzOff), toWorld(tx - 2.28, -r.floorH + 6.3, pzOff)], 0.085, 0.085, 5, tubbingOlive, 0.0);
        }
        putBox(tx - 2.34, -r.floorH + 2.1, tz - 0.55, 0.34, 1.15, 0.85, gunmetal, 0.0);
        putBox(tx - 2.52, -r.floorH + 2.45, tz - 0.72, 0.06, 0.08, 0.08, crtGreen, 1.0);
        putBox(tx - 2.52, -r.floorH + 2.45, tz - 0.54, 0.06, 0.08, 0.08, fluorWarm, 1.0);
        for (let gi = 0; gi < 4; gi++) {
          const gz = tz + 3.35 + gi * 0.36;
          mb.addTube([toWorld(tx - 2.58, -r.floorH + 0.68, gz), toWorld(tx - 2.58, -r.floorH + 2.28, gz)], 0.14, 0.13, 6, gi % 2 === 0 ? tubbingOlive : ironRust, 0.0);
        }
        putBox(tx - 2.58, -r.floorH + 1.65, tz + 3.9, 0.38, 0.10, 1.65, gunmetal, 0.0);
        putBox(tx - 0.25, -r.floorH + 4.95, tz, 5.1, 2.45, 8.4, ironRust, 0.0);
        putBox(tx - 0.35, -r.floorH + 6.32, tz, 5.4, 0.35, 8.8, gunmetal, 0.0);
        // Darkened flight-ops booth interior backing + glowing phosphor-green CRT consoles behind mullioned windows!
        putBox(tx - 2.74, -r.floorH + 5.0, tz, 0.16, 1.22, 6.6, [0.10, 0.16, 0.19], 0.0);
        for (const cz of [-2.45, -1.10, 0.25, 1.60, 2.55]) {
          // CRT bezel housing
          putBox(tx - 2.81, -r.floorH + 4.92, tz + cz, 0.14, 0.64, 0.78, darkHousing, 0.0);
          // Glowing phosphor-green CRT status screen
          putBox(tx - 2.86, -r.floorH + 4.94, tz + cz, 0.07, 0.44, 0.58, crtGreen, 1.0);
          // Amber telemetry indicator bar under each CRT
          putBox(tx - 2.86, -r.floorH + 4.66, tz + cz, 0.07, 0.07, 0.42, amberBack, 1.0);
        }
        // Subtle warm interior ceiling strip inside flight-ops window
        putBox(tx - 2.80, -r.floorH + 5.52, tz, 0.12, 0.12, 6.4, [0.76, 0.88, 0.86], 1.0);
        for (const mz of [-2.2, 0.0, 2.2]) putBox(tx - 2.90, -r.floorH + 5.0, tz + mz, 0.24, 1.28, 0.18, gunmetal, 0.0);
        putBox(tx - 2.82, -r.floorH + 4.22, tz, 0.22, 0.20, 6.6, fluorWarm, 1.0);
        addFixture(toWorld(tx - 3.6, -r.floorH + 4.8, tz), fluorWarm, 0.70);
        mb.addTube([toWorld(tx, -r.floorH + 6.5, tz - 1.5), toWorld(tx, -r.floorH + 9.2, tz - 1.5)], 0.09, 0.045, 5, gunmetal, 0.0);
        putBox(tx, -r.floorH + 9.25, tz - 1.5, 0.26, 0.26, 0.26, [1.0, 0.22, 0.10], 1.0);

        // Wheeled Liquid Nitrogen / Cryo Dewar Tanks + Red Fire-Suppression Cabinet tucked next to the 2-story flight-ops bunker!
        const cryoX = tx - 1.25;
        const cryoZ = tz + 5.35;
        for (let di = 0; di < 2; di++) {
          const dz = cryoZ + di * 1.28;
          // Wheeled dolly base & caster feet
          putBox(cryoX, -r.floorH + 0.16, dz, 0.96, 0.14, 0.96, gunmetal, 0.0);
          for (const wx of [-0.36, 0.36]) {
            for (const wz of [-0.36, 0.36]) {
              putBox(cryoX + wx, -r.floorH + 0.06, dz + wz, 0.12, 0.12, 0.12, cableBlack, 0.0);
            }
          }
          // Brushed cryo stainless pressure vessel + frost-white insulated collar + pressure manifold
          mb.addTube([toWorld(cryoX, -r.floorH + 0.22, dz), toWorld(cryoX, -r.floorH + 2.05, dz)], 0.38, 0.38, 10, cryoSteel, 0.0);
          mb.addTube([toWorld(cryoX, -r.floorH + 2.05, dz), toWorld(cryoX, -r.floorH + 2.32, dz)], 0.38, 0.16, 10, insulWhite, 0.7);
          mb.addRing(toWorld(cryoX, -r.floorH + 1.55, dz), [0, 1, 0], 0.41, 0.045, 10, yellow, 0.5);
          mb.addRing(toWorld(cryoX, -r.floorH + 2.38, dz), [0, 1, 0], 0.22, 0.035, 8, gunmetal, 0.0);
          // Push handle loop
          mb.addTube([toWorld(cryoX + 0.46, -r.floorH + 0.24, dz - 0.26), toWorld(cryoX + 0.52, -r.floorH + 1.85, dz - 0.26)], 0.035, 0.035, 4, gunmetal, 0.0);
          mb.addTube([toWorld(cryoX + 0.46, -r.floorH + 0.24, dz + 0.26), toWorld(cryoX + 0.52, -r.floorH + 1.85, dz + 0.26)], 0.035, 0.035, 4, gunmetal, 0.0);
        }
        // Red Fire-Suppression Cabinet & Halon Cylinder Rack mounted against bunker south end
        const fcX = tx - 2.36;
        const fcZ = tz + 4.45;
        putBox(fcX, -r.floorH + 1.45, fcZ, 0.48, 1.65, 1.08, fireRed, 0.0);
        putBox(fcX - 0.25, -r.floorH + 1.62, fcZ, 0.06, 0.72, 0.68, [0.58, 0.68, 0.72], 0.0);
        putBox(fcX - 0.26, -r.floorH + 1.38, fcZ + 0.36, 0.08, 0.34, 0.07, cryoSteel, 0.0);
        putBox(fcX - 0.18, -r.floorH + 2.42, fcZ, 0.18, 0.22, 0.22, [1.0, 0.16, 0.08], 1.0);
        for (let hi = 0; hi < 2; hi++) {
          const hz = fcZ + 0.82 + hi * 0.34;
          mb.addTube([toWorld(fcX + 0.05, -r.floorH + 0.05, hz), toWorld(fcX + 0.05, -r.floorH + 1.55, hz)], 0.13, 0.12, 6, fireRed, 0.0);
          putBox(fcX + 0.05, -r.floorH + 1.62, hz, 0.12, 0.16, 0.12, gunmetal, 0.0);
        }

        const px = -r.halfW + 2.5, pz = -r.halfL + 6.8;
        putBox(px + 1.35, -r.floorH + 1.15, pz, 0.55, 2.3, 8.0, rawConcrete, 0.2);
        putBox(px, -r.floorH + 4.2, pz, 3.2, 0.32, 8.2, gunmetal, 0.0);
        putBox(px + 1.52, -r.floorH + 4.95, pz, 0.12, 0.12, 8.2, craneOchre, 0.0);
        for (const dz of [-3.6, 0, 3.6]) putBox(px + 1.4, -r.floorH + 2.1, pz + dz, 0.28, 4.2, 0.28, ironRust, 0.0);
        addCatenaryCable(toWorld(px + 1.68, -r.floorH + 2.0, pz - 3.6), toWorld(px + 1.68, -r.floorH + 2.0, pz + 3.6), 0.72, 0.11, cableBlack);
        addCatenaryCable(toWorld(px + 1.68, -r.floorH + 1.55, pz - 3.6), toWorld(px + 1.68, -r.floorH + 1.55, pz + 3.6), 0.86, 0.08, cableBlack);
        putBox(px + 3.4, -r.floorH + 0.22, pz + 2.8, 2.6, 0.44, 0.55, rawConcrete, 0.2);
        putBox(tx - 4.4, -r.floorH + 0.22, tz + 2.8, 2.6, 0.44, 0.55, rawConcrete, 0.2);
        putBox(px - 0.1, -r.floorH + 0.95, pz - 1.8, 2.1, 1.9, 2.7, tubbingOlive, 0.0);
        putBox(px + 0.1, -r.floorH + 0.70, pz + 1.8, 1.75, 1.40, 2.3, craneOchre, 0.0);
        putBox(px + 1.05, -r.floorH + 1.15, pz + 1.8, 0.16, 0.26, 0.45, fluorWarm, 1.0);

        // Port Apron Grounded 1986 Storytelling Landmarks (strictly outside central flight lane!)
        const hasNxExit = hasSideExit(-1);
        const hasPxExit = hasSideExit(1);
        if (!hasNxExit) {
          // 1. Classic 1986 low-profile yellow MD-3 aircraft tow-tug parked near port hangar apron (x ~ -11.5)
          const tugX = -(r.halfW - 6.0); // -11.5 in entry hangar (halfW = 17.5)
          const tugZ = -1.6;
          const tugYaw = 0.14;
          const ct = Math.cos(tugYaw), st = Math.sin(tugYaw);
          const tugPt = (dx, dy, dz) => [tugX + dx * ct + dz * st, -r.floorH + dy, tugZ - dx * st + dz * ct];
          const tugBox = (dx, dy, dz, sx, sy, sz, rgb, tag = 0) => {
            const lp = tugPt(dx, dy, dz);
            putBoxYaw(lp[0], lp[1], lp[2], sx, sy, sz, tugYaw, rgb, tag);
          };
          // Low-slung heavy ballast yellow body + sloped engine hood + rear hazard counterweight
          tugBox(0, 0.62, 0.0, 1.78, 0.66, 3.25, tugYellow, 0.0);
          tugBox(0, 1.04, -0.78, 1.56, 0.34, 1.42, tugYellow, 0.0);
          tugBox(0, 0.94, -1.52, 1.18, 0.42, 0.12, darkHousing, 0.0); // Front radiator grille
          tugBox(0, 0.56, 1.66, 1.82, 0.56, 0.28, yellow, 0.5);       // Rear hazard bumper
          tugBox(0, 0.48, -1.64, 1.80, 0.32, 0.22, gunmetal, 0.0);    // Front steel push bumper
          // Recessed driver station: bucket seat, angled steering column, steering wheel & console
          tugBox(0, 1.02, 0.72, 0.78, 0.32, 0.64, tubbingOlive, 0.0);
          tugBox(0, 1.32, 0.96, 0.74, 0.54, 0.16, tubbingOlive, 0.0);
          const colBase = tugPt(0, 0.96, 0.04);
          const colTop = tugPt(0, 1.56, 0.32);
          mb.addTube([toWorld(...colBase), toWorld(...colTop)], 0.055, 0.045, 5, gunmetal, 0.0);
          mb.addRing(toWorld(...colTop), [Math.sin(r.rotY + tugYaw) * 0.42, 0.90, Math.cos(r.rotY + tugYaw) * 0.42], 0.22, 0.032, 8, cableBlack, 0.0);
          tugBox(0, 1.16, 0.04, 0.52, 0.14, 0.24, darkHousing, 0.0);
          tugBox(0.10, 1.24, 0.06, 0.14, 0.04, 0.10, crtGreen, 1.0);
          // 4 chunky rubber tires with yellow hubcaps resting flush on floor
          for (const wx of [-0.94, 0.94]) {
            for (const wz of [-1.05, 1.02]) {
              const pIn = tugPt(wx - Math.sign(wx) * 0.14, 0.34, wz);
              const pOut = tugPt(wx + Math.sign(wx) * 0.14, 0.34, wz);
              mb.addTube([toWorld(...pIn), toWorld(...pOut)], 0.34, 0.34, 8, cableBlack, 0.0);
              tugBox(wx + Math.sign(wx) * 0.14, 0.34, wz, 0.06, 0.24, 0.24, tugYellow, 0.0);
            }
          }
          // Twin glowing halogen headlights + amber deck beacon
          for (const hx of [-0.58, 0.58]) {
            tugBox(hx, 0.92, -1.62, 0.24, 0.18, 0.12, fluorWarm, 1.0);
          }
          tugBox(-0.62, 1.38, 1.28, 0.16, 0.22, 0.16, amberBack, 1.0);
          // Heavy steel aircraft tow bar extending neatly forward along apron (-Z)
          const tb0 = tugPt(0, 0.42, -1.68);
          const tb1 = tugPt(0, 0.34, -3.95);
          mb.addTube([toWorld(...tb0), toWorld(...tb1)], 0.065, 0.055, 5, tugYellow, 0.0);
          mb.addRing(toWorld(...tb1), [0, 1, 0], 0.14, 0.035, 8, gunmetal, 0.0);

          // 2. Shielded Element-115 cylindrical rail transport cask mounted on heavy steel dolly (x ~ -11.8, z ~ +4.5)
          const caskX = -(r.halfW - 5.7); // -11.8 in entry hangar
          const caskZ = 4.5;
          // Recessed twin floor transfer rails underneath dolly
          for (const rxOff of [-0.88, 0.88]) {
            putBox(caskX + rxOff, -r.floorH + 0.05, caskZ, 0.14, 0.10, 5.8, ironRust, 0.0);
          }
          // Heavy low-profile steel flatbed rail dolly + flanged steel wheels + yellow hazard chevrons
          putBox(caskX, -r.floorH + 0.42, caskZ, 2.25, 0.34, 4.35, gunmetal, 0.0);
          for (const dz of [-2.18, 2.18]) {
            putBox(caskX, -r.floorH + 0.42, caskZ + dz, 2.30, 0.38, 0.22, yellow, 0.5);
          }
          for (const wx of [-0.88, 0.88]) {
            for (const wz of [-1.45, 0.0, 1.45]) {
              mb.addTube([toWorld(caskX + wx - 0.10, -r.floorH + 0.20, caskZ + wz), toWorld(caskX + wx + 0.10, -r.floorH + 0.20, caskZ + wz)], 0.20, 0.20, 8, ironRust, 0.0);
            }
          }
          // Twin heavy steel cradle saddles supporting the cylindrical cask
          for (const sz of [-1.15, 1.15]) {
            putBox(caskX, -r.floorH + 0.84, caskZ + sz, 1.95, 0.54, 0.42, tubbingOlive, 0.0);
          }
          // Shielded cylindrical Element-115 lead-steel containment cask + bolted end caps + cooling fin collars
          mb.addTube([toWorld(caskX, -r.floorH + 1.48, caskZ - 1.75), toWorld(caskX, -r.floorH + 1.48, caskZ + 1.75)], 0.78, 0.78, 12, gunmetal, 0.0);
          mb.addTube([toWorld(caskX, -r.floorH + 1.48, caskZ - 1.95), toWorld(caskX, -r.floorH + 1.48, caskZ - 1.72)], 0.62, 0.78, 10, ironRust, 0.0);
          mb.addTube([toWorld(caskX, -r.floorH + 1.48, caskZ + 1.72), toWorld(caskX, -r.floorH + 1.48, caskZ + 1.95)], 0.78, 0.62, 10, ironRust, 0.0);
          for (const fz of [-1.42, -0.72, 0.0, 0.72, 1.42]) {
            const isHazCollar = Math.abs(fz) > 1.0;
            mb.addRing(toWorld(caskX, -r.floorH + 1.48, caskZ + fz), [s, 0, c], 0.84, 0.085, 12, isHazCollar ? yellow : ironRust, isHazCollar ? 0.5 : 0.0);
          }
          // Faint cyan containment telemetry windows recessed along inboard face of cask + gauge box
          for (const wz of [-0.36, 0.36]) {
            putBox(caskX + 0.76, -r.floorH + 1.54, caskZ + wz, 0.14, 0.34, 0.46, darkHousing, 0.0);
            putBox(caskX + 0.82, -r.floorH + 1.54, caskZ + wz, 0.06, 0.22, 0.34, elemCyan, 1.0);
          }
          putBox(caskX + 0.92, -r.floorH + 0.92, caskZ + 1.72, 0.28, 0.48, 0.34, gunmetal, 0.0);
          putBox(caskX + 1.06, -r.floorH + 1.02, caskZ + 1.72, 0.05, 0.16, 0.22, crtGreen, 1.0);
          addFixture(toWorld(caskX + 1.4, -r.floorH + 1.65, caskZ), elemCyan, 0.34);
        }

        // Recessed backlit exhaust fan bays mounted high on hangar side walls
        for (const side of [-1, 1]) {
          if ((side < 0 && hasNxExit) || (side > 0 && hasPxExit)) continue;
          const fx = side * (r.halfW - 0.52);
          for (const fz of [6.5, 11.8]) {
            putBox(fx + side * 0.16, 2.2, fz, 0.36, 2.4, 2.8, gunmetal, 0.0);
            putBox(fx + side * 0.04, 2.2, fz, 0.10, 1.95, 2.35, amberBack, 1.0);
            putBox(fx - side * 0.04, 2.2, fz, 0.08, 0.65, 0.65, darkHousing, 0.0);
            for (let sl = -2; sl <= 2; sl++) {
              putBox(fx - side * 0.10, 2.2 + sl * 0.38, fz, 0.10, 0.14, 2.48, gunmetal, 0.0);
            }
          }
        }

        // Colossal biparting Cheyenne Mountain armored blast hangar doors behind the Floor 1 player spawn (+Z wall)
        if (r.role === 'entry' || r.role === 'start') {
          const hasPzExit = graph.edges.some((ed) => {
            if (ed.a !== r.id && ed.b !== r.id) return false;
            const other = graph.rooms[ed.a === r.id ? ed.b : ed.a];
            return other && (other.pos[2] - r.pos[2]) > 8.0;
          });
          if (!hasPzExit) {
            const dzWall = r.halfL - 1.35;
            const doorH = 12.6;
            const doorCenterY = -r.floorH + doorH * 0.5;
            const leafW = 10.2;
            const jambX = leafW + 1.45;

            // Poured-concrete heavy blast surround jambs & overhead lintel beam
            putBox(-jambX, doorCenterY + 0.35, dzWall - 0.55, 2.7, doorH + 1.2, 2.1, rawConcrete, 0.2);
            putBox(+jambX, doorCenterY + 0.35, dzWall - 0.55, 2.7, doorH + 1.2, 2.1, rawConcrete, 0.2);
            putBox(0, -r.floorH + doorH + 1.05, dzWall - 0.65, jambX * 2 + 2.7, 2.2, 2.3, rawConcrete, 0.2);
            // Yellow/black safety skirt along jamb bases & protective concrete wheel bollards
            putBox(-jambX, -r.floorH + 0.95, dzWall - 1.55, 2.4, 1.9, 0.32, yellow, 0.5);
            putBox(+jambX, -r.floorH + 0.95, dzWall - 1.55, 2.4, 1.9, 0.32, yellow, 0.5);
            putBox(-jambX + 0.4, -r.floorH + 0.65, dzWall - 2.35, 0.72, 1.3, 0.72, yellow, 0.5);
            putBox(+jambX - 0.4, -r.floorH + 0.65, dzWall - 2.35, 0.72, 1.3, 0.72, yellow, 0.5);

            // Overhead steel slide-rail track & dual giant hydraulic drive rams
            putBox(0, -r.floorH + doorH + 2.35, dzWall - 1.15, r.halfW * 1.65, 0.65, 1.15, gunmetal, 0.0);
            for (const sx of [-1, 1]) {
              mb.addTube([toWorld(sx * 13.8, -r.floorH + doorH + 2.35, dzWall - 1.55), toWorld(sx * 2.2, -r.floorH + doorH + 2.35, dzWall - 1.55)], 0.36, 0.30, 8, ironRust, 0.0);
              putBox(sx * 7.8, -r.floorH + doorH + 2.35, dzWall - 1.45, 1.85, 1.25, 1.25, tubbingOlive, 0.0);
            }

            // Twin massive biparting armored steel blast-door leaves
            for (const side of [-1, 1]) {
              const lx = side * (leafW * 0.5 + 0.22);
              // Main armored steel slab
              putBox(lx, doorCenterY, dzWall - 0.15, leafW, doorH, 0.95, gunmetal, 0.0);
              // Recessed olive-drab armor coffer panels
              putBox(lx, doorCenterY + 0.4, dzWall - 0.52, leafW - 1.1, doorH - 2.2, 0.36, tubbingOlive, 0.0);
              // Heavy horizontal box-girder stiffening ribs across each leaf
              for (const ry of [1.85, 5.1, 8.35, 11.45]) {
                putBox(lx, -r.floorH + ry, dzWall - 0.78, leafW + 0.1, 0.58, 0.56, ironRust, 0.0);
              }
              // Vertical structural steel I-beam ribs
              for (const rxOff of [-3.4, 0.0, 3.4]) {
                putBox(lx + rxOff, doorCenterY + 0.4, dzWall - 0.76, 0.48, doorH - 1.4, 0.52, gunmetal, 0.0);
              }
              // Bottom yellow/black industrial hazard bumper skirt
              putBox(lx, -r.floorH + 0.75, dzWall - 0.80, leafW - 0.15, 1.45, 0.42, yellow, 0.5);
              // Hydraulic warning lamps & steel cages flanking upper jambs
              putBox(side * (jambX - 0.85), -r.floorH + doorH - 1.2, dzWall - 1.75, 0.58, 0.58, 0.45, gunmetal, 0.0);
              putBox(side * (jambX - 0.85), -r.floorH + doorH - 1.2, dzWall - 2.02, 0.34, 0.44, 0.26, [1.0, 0.58, 0.14], 1.0);
            }

            // Central armored interlocking seam channel + 4 heavy horizontal steel locking bolts
            putBox(0, doorCenterY, dzWall - 0.72, 0.52, doorH, 0.78, [0.14, 0.16, 0.18], 0.0);
            for (const by of [2.6, 5.8, 9.0, 11.1]) {
              putBox(0, -r.floorH + by, dzWall - 1.05, 2.35, 0.52, 0.48, craneOchre, 0.0);
              putBox(0, -r.floorH + by, dzWall - 1.28, 0.65, 0.68, 0.28, gunmetal, 0.0);
            }
            // Floor recessed steel slide-track channel
            putBox(0, -r.floorH + 0.06, dzWall - 1.10, jambX * 2 + 1.0, 0.14, 0.55, gunmetal, 0.0);

            // Overhead downward-aimed bay floodlights illuminating the rear blast doors + volumetric floodlight cones!
            for (const fx of [-6.0, 6.0]) {
              putBox(fx, -r.floorH + doorH + 0.35, dzWall - 1.85, 1.8, 0.24, 0.55, gunmetal, 0.0);
              putBox(fx, -r.floorH + doorH + 0.18, dzWall - 1.85, 1.5, 0.16, 0.36, fluorWarm, 1.0);
              addFixture(toWorld(fx, -r.floorH + doorH - 0.5, dzWall - 2.6), fluorWarm, 0.92);
              volCones.push({
                top: toWorld(fx, -r.floorH + doorH + 0.08, dzWall - 1.85),
                dir: [0, -0.94, 0.34],
                height: 11.5,
                topRX: 0.95,
                topRZ: 0.45,
                botRX: 4.4,
                botRZ: 2.8,
                yaw: r.rotY,
                col: fluorWarm,
                intensity: 0.115
              });
            }
          }
        }
      } else if (r.shape === 'cheyenne_cmd') {
        if (isCompromised) {
          // Stratum II Buckled & Compromised Cheyenne Mountain Military Entry Vault (safe outside central flight lane!)
          for (const side of [-1, 1]) {
            const mx = side * (r.halfW - 1.95);
            const mz = r.halfL - 4.4;
            // Crushed shock-absorber springs & buckled NORAD equipment cabinet tucked in rear corner
            for (const oz of [-1.6, 1.6]) {
              mb.addTube([toWorld(mx, -r.floorH, mz + oz), toWorld(mx, -r.floorH + 1.05, mz + oz)], 0.42, 0.34, 6, ironRust, 0.0);
              mb.addRing(toWorld(mx, -r.floorH + 0.52, mz + oz), [0, 1, 0], 0.46, 0.09, 8, yellow, 0.5);
            }
            const tiltYaw = side * 0.09;
            putBoxYaw(mx, -r.floorH + 3.25, mz, 2.7, 4.4, 4.8, tiltYaw, gunmetal, 0.0);
            putBoxYaw(mx, -r.floorH + 5.65, mz, 2.9, 0.42, 5.1, tiltYaw, ironRust, 0.0);
            // Darkened glass + flickering phosphor-green & amber CRT consoles inside damaged alcove
            putBoxYaw(mx - side * 1.38, -r.floorH + 3.4, mz, 0.14, 1.05, 3.2, tiltYaw, darkHousing, 0.0);
            for (const cz of [-0.95, 0.0, 0.95]) {
              putBoxYaw(mx - side * 1.44, -r.floorH + 3.42, mz + cz, 0.07, 0.44, 0.58, tiltYaw, cz === 0 ? amberBack : crtGreen, 1.0);
            }
            // Emergency amber strobe sconce mounted on vault side wall
            putBox(side * (r.halfW - 0.65), 1.85, 0.0, 0.42, 0.46, 0.42, gunmetal, 0.0);
            putBox(side * (r.halfW - 0.92), 1.85, 0.0, 0.24, 0.36, 0.24, amberBack, 1.0);
            addFixture(toWorld(side * (r.halfW - 2.2), 1.85, 0.0), amberBack, 0.85);
            // Dangling severed power cables from damaged arch
            addCatenaryCable(
              toWorld(side * (r.halfW - 1.2), r.archTop - 2.4, -r.halfL * 0.45),
              toWorld(side * (r.halfW - 1.4), r.archTop - 3.8, r.halfL * 0.35),
              1.45, 0.075, cableBlack
            );
          }
          // Breached steel bulkhead collar framing the -Z transition mouth into raw volcanic basalt
          const mouthZ = -r.halfL + 0.65;
          mb.addParabolicArch(toWorld(0, 0, mouthZ), r.rotY, 5.95, r.floorH, 5.45, 0.44, 12, ironRust, 0.0);
          for (const side of [-1, 1]) {
            putBox(side * 6.4, -r.floorH + 1.15, mouthZ, 0.95, 2.3, 1.1, yellow, 0.5);
            putBox(side * 5.75, 2.4, mouthZ + 0.35, 0.28, 0.38, 0.28, amberBack, 1.0);
          }
        } else {
          // Stratum I Intact Spring-Mounted NORAD Command Modules
          for (const side of [-1, 1]) {
            const mx = side * 10.3, mz = -9.8;
            for (const ox of [-1.7, 1.7]) {
              for (const oz of [-2.3, 2.3]) {
                mb.addTube([toWorld(mx + ox, -r.floorH, mz + oz), toWorld(mx + ox, -r.floorH + 1.35, mz + oz)], 0.50, 0.42, 6, ironRust, 0.0);
                mb.addRing(toWorld(mx + ox, -r.floorH + 0.65, mz + oz), [0, 1, 0], 0.54, 0.11, 8, yellow, 0.5);
              }
            }
            putBox(mx, -r.floorH + 4.1, mz, 4.6, 5.5, 6.4, gunmetal, 0.0);
            putBox(mx, -r.floorH + 7.1, mz, 4.9, 0.52, 6.8, ironRust, 0.0);
            putBox(mx, -r.floorH + 7.8, mz, 2.6, 0.95, 3.2, stratum.steel, 0.0);
            for (let pi = 0; pi < 4; pi++) {
              mb.addTube([toWorld(mx - side * 2.36, -r.floorH + 1.2, mz + 1.8 + pi * 0.30), toWorld(mx - side * 2.36, -r.floorH + 7.0, mz + 1.8 + pi * 0.30)], 0.08, 0.08, 5, tubbingOlive, 0.0);
            }
            // Dark recessed window backing + phosphor-green CRT status console banks behind mullions!
            putBox(mx - side * 2.30, -r.floorH + 3.0, mz - 0.6, 0.14, 0.94, 3.6, [0.10, 0.16, 0.19], 0.0);
            putBox(mx - side * 2.30, -r.floorH + 5.2, mz - 0.6, 0.14, 0.94, 3.6, [0.16, 0.14, 0.11], 0.0);
            for (const cz of [-1.25, -0.40, 0.45, 1.25]) {
              // Lower tier: phosphor-green NORAD radar/telemetry CRTs
              putBox(mx - side * 2.36, -r.floorH + 2.98, mz - 0.6 + cz, 0.08, 0.42, 0.56, crtGreen, 1.0);
              // Upper tier: warm backlit tactical status & phosphor console monitors
              putBox(mx - side * 2.36, -r.floorH + 5.18, mz - 0.6 + cz, 0.08, 0.42, 0.56, Math.abs(cz) < 0.6 ? crtGreen : fluorWarm, 1.0);
            }
            for (const wm of [-1.2, 0.0, 1.2]) {
              putBox(mx - side * 2.40, -r.floorH + 3.0, mz - 0.6 + wm, 0.22, 0.98, 0.16, gunmetal, 0.0);
              putBox(mx - side * 2.40, -r.floorH + 5.2, mz - 0.6 + wm, 0.22, 0.98, 0.16, gunmetal, 0.0);
            }
            addFixture(toWorld(mx - side * 3.2, -r.floorH + 4.0, mz), fluorWarm, 0.72);
          }
          // Overhead NORAD command skybridge with glowing phosphor-green master tactical display behind mullions
          putBox(0, 6.4, -9.8, 16.4, 2.2, 3.2, gunmetal, 0.0);
          putBox(0, 6.4, -8.18, 10.2, 1.35, 0.14, [0.10, 0.16, 0.20], 0.0);
          for (const bx of [-3.6, -1.8, 0.0, 1.8, 3.6]) {
            putBox(bx, 6.38, -8.12, 1.15, 0.74, 0.08, bx === 0 ? elemCyan : crtGreen, 1.0);
          }
          for (const mxOff of [-2.7, -0.9, 0.9, 2.7]) {
            putBox(mxOff, 6.4, -8.08, 0.16, 1.40, 0.20, gunmetal, 0.0);
          }
          putBox(0, 7.22, -8.15, 10.4, 0.20, 0.22, fluorWarm, 1.0);
          putBox(0, 5.22, -9.8, 16.8, 0.32, 3.4, yellow, 0.5);
        }
      }
    } else if (r.shape === 'cheyenne_jct') {
      const gy = r.pos[1] + 5.95;
      mb.addBox(r.pos[0], gy, r.pos[2], 14.5, 0.44, 0.82, 0, ironRust, 0.0);
      mb.addBox(r.pos[0], gy, r.pos[2], 0.82, 0.44, 14.5, 0, ironRust, 0.0);
      mb.addBox(r.pos[0], gy - 0.34, r.pos[2], 3.8, 0.32, 3.8, 0, gunmetal, 0.0);
      mb.addBox(r.pos[0], gy - 0.54, r.pos[2], 2.9, 0.14, 2.9, 0, fluorCool, 1.0);
      addFixture([r.pos[0], gy - 0.75, r.pos[2]], fluorCool, 1.55);
      volCones.push({
        top: [r.pos[0], gy - 0.62, r.pos[2]],
        dir: [0, -1, 0],
        height: 10.2,
        topRX: 1.55,
        topRZ: 1.55,
        botRX: 4.8,
        botRZ: 4.8,
        yaw: 0,
        col: fluorCool,
        intensity: 0.095
      });
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const bx = r.pos[0] + sx * 7.8, bz = r.pos[2] + sz * 7.8;
          mb.addBox(bx, r.pos[1] - r.floorH + 0.85, bz, 1.35, 1.70, 1.35, 0, rawConcrete, 0.2);
          mb.addBox(bx, r.pos[1] - r.floorH + 1.82, bz, 1.25, 0.28, 1.25, 0, yellow, 0.5);
          mb.addBox(bx, r.pos[1] - r.floorH + 2.12, bz, 0.42, 0.32, 0.42, 0, fluorWarm, 1.0);
        }
      }
    } else {
      // Floors 2..4 carved chamber floor collar + ambient overhead fixture
      if (!r.isBoxCavern) {
        mb.addRing([r.pos[0], r.pos[1] - r.floorH * 0.68, r.pos[2]], [0, 1, 0], r.radius * 0.56, 0.36, 14, stratum.darkSteel, 0.0);
        mb.addRing([r.pos[0], r.pos[1] - r.floorH * 0.64, r.pos[2]], [0, 1, 0], r.radius * 0.53, 0.10, 14, stratum.trim, 1.0);
      }
      addFixture([r.pos[0], r.pos[1] + 2.8, r.pos[2]], stratum.warmLight, 1.35);
    }
  }

  return {
    geo: mb.toGeometry(),
    volGeo: buildVolumetricLightCones(volCones),
    fixtures
  };
}

function snapToWall(pt, sdfField, offAir = -0.55) {
  const p = pt.slice();
  for (let s = 0; s < 5; s++) {
    const d = sdfField.evalFullSDF(p[0], p[1], p[2]);
    const err = d - offAir;
    if (Math.abs(err) < 0.25) break;
    const [nx, ny, nz] = sdfField.evalGrad(p[0], p[1], p[2]);
    p[0] += nx * err * 0.65; p[1] += ny * err * 0.65; p[2] += nz * err * 0.65;
  }
  return p;
}

function buildHellTendrils(graph, sdfField, stratum, seed) {
  const rng = makeRng(seed * 97 + stratum.id * 419);
  const mb = createMeshBuilder();
  const baseRgb = stratum.id >= 4 ? [0.96, 0.24, 0.38] : [1.0, 0.22, 0.08];

  for (const room of graph.rooms) {
    if (room.shape.startsWith('cheyenne') || room.isBoxCavern) continue;
    const R = room.radius;
    const perRoom = stratum.id >= 4 ? 4 : 3;
    for (let t = 0; t < perRoom; t++) {
      const baseAz = (t / perRoom) * Math.PI * 2 + (rng() - 0.5) * 0.45;
      const climbSpan = (0.48 + rng() * 0.45) * Math.PI * (rng() > 0.5 ? 1 : -1);
      const ctrl = [];
      for (let s = 0; s <= 5; s++) {
        const u = s / 5;
        const az = baseAz + climbSpan * u + Math.sin(u * Math.PI * 2.2 + t) * 0.24;
        const y = room.pos[1] - room.floorH * 0.90 + u * (room.floorH + room.archTop * 0.72);
        const rad = R * (0.92 - Math.pow(Math.abs(u - 0.5) * 1.4, 2) * 0.14);
        ctrl.push(snapToWall([room.pos[0] + Math.cos(az) * rad, y, room.pos[2] + Math.sin(az) * rad], sdfField, s === 0 ? 0.45 : s === 5 ? -1.4 : -0.55));
      }
      const smooth = [];
      for (let k = 0; k <= 12; k++) smooth.push(catmullRomPt(ctrl, k / 12));
      const r0 = 0.78 + rng() * 0.34;
      mb.addTube(smooth, r0, 0.14, 5, baseRgb, 2.0);
    }
  }
  return mb.toGeometry();
}

function buildSdfVolumeTexture(sdfField) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const pr of sdfField.prims) {
    if (pr.minX < minX) minX = pr.minX; if (pr.maxX > maxX) maxX = pr.maxX;
    if (pr.minY < minY) minY = pr.minY; if (pr.maxY > maxY) maxY = pr.maxY;
    if (pr.minZ < minZ) minZ = pr.minZ; if (pr.maxZ > maxZ) maxZ = pr.maxZ;
  }
  const pad = 4.0;
  minX -= pad; maxX += pad; minY -= pad; maxY += pad; minZ -= pad; maxZ += pad;
  const sx = Math.max(8, maxX - minX), sy = Math.max(8, maxY - minY), sz = Math.max(8, maxZ - minZ);
  const nx = Math.max(24, Math.min(92, Math.round(sx / 2.2)));
  const ny = Math.max(20, Math.min(52, Math.round(sy / 1.9)));
  const nz = Math.max(24, Math.min(92, Math.round(sz / 2.2)));

  const data = new Uint8Array(nx * ny * nz);
  const dx = sx / nx, dy = sy / ny, dz = sz / nz;
  let ptr = 0;
  for (let iz = 0; iz < nz; iz++) {
    const wz = minZ + (iz + 0.5) * dz;
    for (let iy = 0; iy < ny; iy++) {
      const wy = minY + (iy + 0.5) * dy;
      for (let ix = 0; ix < nx; ix++) {
        const wx = minX + (ix + 0.5) * dx;
        const distAir = -sdfField.evalBaseSDF(wx, wy, wz);
        const norm = Math.max(0, Math.min(1, (distAir / 18.0) * 0.5 + 0.5));
        data[ptr++] = (norm * 255 + 0.5) | 0;
      }
    }
  }

  const tex = new THREE.Data3DTexture(data, nx, ny, nz);
  tex.format = THREE.RedFormat;
  tex.type = THREE.UnsignedByteType;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.wrapR = THREE.ClampToEdgeWrapping;
  tex.unpackAlignment = 1;
  tex.needsUpdate = true;

  return {
    tex,
    min: new THREE.Vector3(minX, minY, minZ),
    invSize: new THREE.Vector3(1 / sx, 1 / sy, 1 / sz)
  };
}

// ==================== THREE.JS GLSL3 COOK-TORRANCE GGX CARVED ROCK & PROP SHADERS ====================
const CARVED_ROCK_VS = `
  in float aFloor;
  uniform float uTime;
  uniform float uOrganicMix;
  uniform float uPulse;
  uniform float uHorizonBend;
  out vec3 vWorldPos;
  out vec3 vWorldNorm;
  out float vViewDepth;
  out float vFloor;
  void main() {
    vec3 p = position;
    if (uOrganicMix > 0.25 && uPulse > 0.05) {
      float b = sin(p.x * 0.22 + uTime * 2.1) * cos(p.y * 0.20 - uTime * 1.6) * sin(p.z * 0.22 + uTime * 1.4);
      p += normal * (b * 0.24 * uOrganicMix * uPulse);
    }
    vec4 worldPos = modelMatrix * vec4(p, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNorm = normalize(mat3(modelMatrix) * normal);
    vFloor = aFloor;
    vec4 mv = viewMatrix * worldPos;
    if (uHorizonBend > 0.00001) {
      float farD = max(0.0, length(mv.xyz) - 18.0);
      mv.y += uHorizonBend * farD * farD;
    }
    vViewDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const CARVED_ROCK_FS = `
  precision highp float;
  precision highp sampler3D;
  uniform float uTime;
  uniform sampler3D uSdfTex;
  uniform vec3 uSdfMin;
  uniform vec3 uSdfInvSize;
  uniform vec3 uRockA, uRockB, uRockStrata, uOrgA, uOrgB, uTrim, uWarmLight, uFogColor;
  uniform vec3 uCamPos, uCamFwd;
  uniform vec3 uEntryPos;
  uniform vec3 uFlarePos;
  uniform float uFlareInt;
  uniform float uOrganicMix, uEmberFloor, uPulse, uIsCheyenne, uEntryBlendMode;
  uniform int uLightCount;
  uniform vec3 uLights[16];
  uniform vec3 uLightCols[16];
  in vec3 vWorldPos, vWorldNorm;
  in float vViewDepth, vFloor;
  out vec4 outColor;

  float sampleSdfAir(vec3 wp) {
    vec3 uvw = (wp - uSdfMin) * uSdfInvSize;
    if (any(lessThan(uvw, vec3(0.002))) || any(greaterThan(uvw, vec3(0.998)))) return 12.0;
    return (texture(uSdfTex, uvw).r * 2.0 - 1.0) * 18.0;
  }
  float computeSdfAO(vec3 wp, vec3 N) {
    float occ = 0.0;
    float w = 1.0;
    for (int s = 1; s <= 5; s++) {
      float h = 0.14 * float(s * s) + 0.52 * float(s);
      float d = sampleSdfAir(wp + N * h);
      occ += clamp((h - d) / max(0.5, h), 0.0, 1.0) * w;
      w *= 0.60;
    }
    return clamp(1.0 - occ * 0.44, 0.18, 1.0);
  }
  float computeSdfShadow(vec3 wp, vec3 N, vec3 lPos, float distL) {
    if (distL < 2.2) return 1.0;
    vec3 ro = wp + N * 0.72;
    vec3 rd = lPos - ro;
    float maxT = length(rd);
    if (maxT < 1.5) return 1.0;
    rd /= maxT;
    float t = 0.75;
    float res = 1.0;
    for (int s = 0; s < 10; s++) {
      float d = sampleSdfAir(ro + rd * t);
      if (d < -0.22) return 0.04;
      res = min(res, clamp(3.4 * max(0.0, d) / max(0.65, t), 0.04, 1.0));
      t += clamp(d, 0.75, 4.2);
      if (t > maxT - 1.2) break;
    }
    return res;
  }
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  vec3 triplanarMicroNormal(vec3 wp, vec3 gN, float freq) {
    vec3 w = pow(abs(gN), vec3(4.0));
    w /= max(0.001, w.x + w.y + w.z);
    float eps = 0.025;
    vec2 uvX = wp.yz * freq;
    float hx0 = noise2(uvX);
    vec3 dX = vec3(0.0, noise2(uvX + vec2(eps, 0.0)) - hx0, noise2(uvX + vec2(0.0, eps)) - hx0);
    vec2 uvY = wp.xz * freq;
    float hy0 = noise2(uvY);
    vec3 dY = vec3(noise2(uvY + vec2(eps, 0.0)) - hy0, 0.0, noise2(uvY + vec2(0.0, eps)) - hy0);
    vec2 uvZ = wp.xy * freq;
    float hz0 = noise2(uvZ);
    vec3 dZ = vec3(noise2(uvZ + vec2(eps, 0.0)) - hz0, noise2(uvZ + vec2(0.0, eps)) - hz0, 0.0);
    vec3 g = (dX * w.x + dY * w.y + dZ * w.z) / eps;
    return g - gN * dot(g, gN);
  }
  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float noise3(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i+vec3(0,0,0)), hash31(i+vec3(1,0,0)), f.x),
          mix(hash31(i+vec3(0,1,0)), hash31(i+vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i+vec3(0,0,1)), hash31(i+vec3(1,0,1)), f.x),
          mix(hash31(i+vec3(0,1,1)), hash31(i+vec3(1,1,1)), f.x), f.y), f.z);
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
    vec3 geomN = normalize(vWorldNorm);
    vec3 toCam = uCamPos - vWorldPos;
    float distCam = length(toCam);
    vec3 V = toCam / max(0.001, distCam);

    vec3 wpR = vWorldPos * 0.16;
    float nLow = noise3(wpR * 0.85);
    float nMid = noise3(wpR * 2.45 + vec3(4.1, 1.7, 8.3));
    float nHi = noise3(vWorldPos * 1.95 + vec3(nLow * 0.8));
    float fineGrit = noise3(vWorldPos * 8.6);
    float microGrit = noise3(vWorldPos * 22.0);
    float fbm = nLow * 0.50 + nMid * 0.32 + nHi * 0.18;

    // Stratum II Cheyenne-to-Basalt entry continuity blend (1.0 everywhere on Floor 1; smooth dissolve out of Room 0 on Floor 2)
    float entryDist = length(vWorldPos - uEntryPos);
    float cheyBlend = clamp(
      max(uIsCheyenne, uEntryBlendMode * (1.0 - smoothstep(10.5, 29.0, entryDist + (nLow - 0.5) * 6.5))),
      0.0,
      1.0
    );

    float strataWave = sin(vWorldPos.y * 0.52 + nLow * 2.1 + nMid * 0.65);
    float strataBand = smoothstep(0.25, 0.85, strataWave * 0.5 + 0.5);
    float fissure = (1.0 - smoothstep(0.0, 0.14, abs(nMid - 0.5) * 2.0)) * smoothstep(0.35, 0.85, nLow);

    float e = 0.22;
    vec3 pN = wpR * 2.45 + vec3(4.1, 1.7, 8.3);
    vec3 dNRock = vec3(
      noise3(pN + vec3(e,0,0)) - nMid,
      (noise3(pN + vec3(0,e,0)) - nMid) + cos(vWorldPos.y * 0.52 + nLow * 2.1) * 0.08,
      noise3(pN + vec3(0,0,e)) - nMid
    ) / e;
    vec3 N_rock = normalize(geomN + dNRock * 0.62 + vec3(nHi - 0.5, fineGrit - 0.5, (microGrit - 0.5) * 0.7) * 0.26);

    vec3 rockCol = mix(uRockB * 0.92, uRockA * 1.12, clamp(fbm * 1.15 - 0.08, 0.0, 1.0));
    rockCol = mix(rockCol, uRockStrata * 1.06, strataBand * 0.26);
    rockCol *= (0.82 + 0.26 * smoothstep(0.10, 0.85, N_rock.y));
    rockCol *= (1.0 - fissure * 0.46) * (0.85 + 0.28 * fineGrit);

    float floorMask = smoothstep(0.38, 0.86, vFloor) * cheyBlend;
    vec3 albedo = rockCol;
    vec3 N = N_rock;
    float roughness = mix(0.88, 0.74, strataBand);
    float metallic = 0.02;
    float ao = 1.0 - fissure * 0.36;
    float wetOrgMask = 0.0;
    float puddleMask = 0.0;

    // CHEYENNE MOUNTAIN BOARD-FORMED CONCRETE LINING + TIE-ROD DIMPLES + CHIPPED OLIVE DADO SCUFFING + ROCK BOLTS
    float cheyWall = cheyBlend * (1.0 - floorMask);
    if (cheyWall > 0.05) {
      float damageCrack = uEntryBlendMode * smoothstep(0.28, 0.62, fissure * 1.45 + nMid * 0.48);
      float concreteMask = smoothstep(0.26, 0.66, nLow * 0.72 + (1.0 - abs(geomN.y)) * 0.24 + max(0.0, -geomN.y) * 0.35)
                         * cheyWall * (1.0 - damageCrack * 0.78);
      float plankCoord = (abs(geomN.x) > abs(geomN.z)) ? vWorldPos.z : vWorldPos.x;
      float plankY = vWorldPos.y * 2.85 + plankCoord * 0.015;
      float plankRow = floor(plankY);
      float plankSeg = floor(plankCoord * 0.26 + fract(plankRow * 0.37) * 3.0);
      float plankVar = hash31(vec3(plankRow, plankSeg, 13.7));
      float plankSeamH = smoothstep(0.455, 0.495, abs(fract(plankY) - 0.5));
      float plankSeamV = smoothstep(0.482, 0.498, abs(fract(plankCoord * 0.26 + fract(plankRow * 0.37) * 3.0) - 0.5));
      float plankSeam = max(plankSeamH, plankSeamV * 0.75);
      float woodGrain = noise3(vec3(plankCoord * 1.65, vWorldPos.y * 13.5, (vWorldPos.x + vWorldPos.z) * 0.35));

      // Regular poured-concrete formwork snap-tie rod cone dimples along concrete lifts + lime/rust drip trails
      vec2 tieGrid = vec2(plankCoord * 0.38, vWorldPos.y * 0.56);
      vec2 tieCell = floor(tieGrid);
      vec2 tieUv = fract(tieGrid) - 0.5;
      float tieOn = step(0.18, hash31(vec3(tieCell, 7.3)));
      float tieDist = length(tieUv);
      float tieHole = tieOn * (1.0 - smoothstep(0.022, 0.054, tieDist));
      float tieRim = tieOn * smoothstep(0.044, 0.062, tieDist) * (1.0 - smoothstep(0.062, 0.098, tieDist));
      float tieDrip = tieOn * (1.0 - smoothstep(0.0, 0.044, abs(tieUv.x + (nHi - 0.5) * 0.03)))
                    * smoothstep(-0.42, -0.02, tieUv.y) * step(tieUv.y, 0.0);

      vec3 pouredBase = mix(vec3(0.24, 0.23, 0.20), vec3(0.33, 0.31, 0.27), plankVar);
      vec3 pouredWall = pouredBase * (0.86 + 0.24 * woodGrain) * (1.0 - plankSeam * 0.36);
      pouredWall = pouredWall * (1.0 - tieHole * 0.64) + vec3(0.045, 0.043, 0.038) * tieRim;
      pouredWall *= (1.0 - tieDrip * 0.30);

      // Chipped olive-drab dado band + horizontal scuffing / exposed concrete scrapes + dark top pinstripe
      float dadoBand = smoothstep(0.02, 0.20, vFloor) * (1.0 - smoothstep(0.38, 0.58, vFloor));
      float dadoTopLine = smoothstep(0.34, 0.38, vFloor) * (1.0 - smoothstep(0.40, 0.44, vFloor));
      float scuffHoriz = noise3(vec3(plankCoord * 0.92, vWorldPos.y * 7.6, (vWorldPos.x + vWorldPos.z) * 0.35));
      float scuffZone = smoothstep(0.04, 0.16, vFloor) * (1.0 - smoothstep(0.24, 0.38, vFloor));
      float scuffMask = smoothstep(0.55, 0.80, scuffHoriz * 0.70 + nHi * 0.30) * scuffZone;
      float paintChip = smoothstep(0.30, 0.62, nMid * 0.62 + nHi * 0.38) * (1.0 - scuffMask * 0.78) * (1.0 - damageCrack * 0.85);
      vec3 olivePaint = vec3(0.13, 0.22, 0.13) * (0.84 + 0.28 * fineGrit);
      float oliveCov = dadoBand * paintChip * cheyWall * 0.84;
      pouredWall = mix(pouredWall, olivePaint, oliveCov);
      // Exposed pale chipped concrete & dark rubber/metal bumper scuffs along lower dado
      pouredWall = mix(pouredWall, vec3(0.32, 0.31, 0.28), dadoBand * scuffMask * (1.0 - paintChip) * 0.58);
      pouredWall = mix(pouredWall, vec3(0.075, 0.08, 0.075), scuffMask * smoothstep(0.64, 0.86, fineGrit) * 0.50);
      pouredWall = mix(pouredWall, vec3(0.065, 0.085, 0.065), dadoTopLine * paintChip * cheyWall * 0.68);

      float seepN = noise3(vec3(vWorldPos.x * 0.48, vWorldPos.y * 0.055, vWorldPos.z * 0.48));
      float wallSeep = smoothstep(0.52, 0.84, seepN) * (1.0 - abs(geomN.y)) * cheyWall;
      pouredWall *= (1.0 - wallSeep * 0.40);

      vec3 boltCell = abs(fract(vWorldPos * 0.285) - 0.5);
      float boltPlate = (1.0 - smoothstep(0.024, 0.040, max(boltCell.y, min(boltCell.x, boltCell.z)))) * (1.0 - abs(geomN.y)) * (1.0 - concreteMask * 0.85);

      albedo = mix(albedo, pouredWall, concreteMask * 0.88);
      albedo = mix(albedo, vec3(0.18, 0.16, 0.14), boltPlate * cheyWall * 0.72);
      vec3 tieDimpleN = vec3(tieUv.x * 0.45, tieUv.y * 0.45, 0.0) * (tieRim * 2.2);
      vec3 N_conc = normalize(geomN + vec3(dNRock.x * 0.18, (plankSeam - 0.5) * 0.32 + (woodGrain - 0.5) * 0.16, dNRock.z * 0.18) + tieDimpleN);
      N = normalize(mix(N, N_conc, concreteMask * 0.82));
      float concRough = mix(mix(0.76, 0.54, oliveCov), 0.22, wallSeep);
      concRough = mix(concRough, 0.86, scuffMask * 0.65);
      roughness = mix(roughness, concRough, concreteMask * 0.88);
      ao *= mix(1.0, 0.42, smoothstep(0.05, 0.38, vFloor) * (1.0 - floorMask));
    }

    // WORN SEALED INDUSTRIAL CONCRETE HANGAR FLOOR + ORGANIC OIL/MOISTURE PUDDLES + SPECULAR AISLE POLISH
    float floorSpecBoost = 0.0;
    float cheySsr = 0.0;
    if (floorMask > 0.01) {
      vec2 fGrid = abs(fract(vWorldPos.xz * 0.125) - 0.5);
      float slabSeam = smoothstep(0.478, 0.498, max(fGrid.x, fGrid.y));
      float grime = smoothstep(0.32, 0.76, nLow * 0.58 + nMid * 0.42);
      float puddleField = noise3(vWorldPos * 0.095 + vec3(3.1, 0.0, 7.4)) * 0.58
                        + noise3(vWorldPos * 0.28 + vec3(nLow * 1.4, 0.0, nMid * 1.4)) * 0.42;
      float oilSpot = smoothstep(0.72, 0.88, noise3(vWorldPos * 0.24 + vec3(9.1, 0.0, 3.7)));
      puddleMask = clamp(smoothstep(0.46, 0.72, puddleField) + oilSpot * 0.65, 0.0, 1.0) * (1.0 - slabSeam * 0.85);

      vec3 concrete = vec3(0.24, 0.23, 0.20) * (0.84 + 0.28 * fineGrit) * (0.90 + 0.18 * microGrit);
      concrete *= (1.0 - slabSeam * 0.58) * (1.0 - grime * 0.28) * mix(1.0, 0.64, puddleMask) * (1.0 - oilSpot * 0.24);
      // Faint oil-slick thin-film sheen on deep oil spots
      vec3 oilIrid = 0.5 + 0.5 * cos(vec3(0.0, 2.1, 4.2) + (nHi * 5.0 + max(0.0, dot(geomN, V)) * 4.5));
      concrete += oilIrid * (oilSpot * puddleMask * 0.028);

      float paintWear = smoothstep(0.26, 0.70, nHi * 0.62 + fineGrit * 0.38);
      vec2 modG = abs(mod(vWorldPos.xz + 32.0, 64.0) - 32.0);
      float tireTrack = max(exp(-pow((modG.x - 1.65) * 2.1, 2.0)), exp(-pow((modG.y - 1.65) * 2.1, 2.0))) * (0.45 + 0.55 * nMid);
      concrete *= (1.0 - tireTrack * 0.22);

      float stripe = max((1.0 - smoothstep(0.14, 0.24, modG.x)) * step(0.38, fract(vWorldPos.z * 0.15)),
                         (1.0 - smoothstep(0.14, 0.24, modG.y)) * step(0.38, fract(vWorldPos.x * 0.15)));
      float curb = max(smoothstep(4.95, 5.2, modG.x) * (1.0 - smoothstep(5.45, 5.7, modG.x)),
                       smoothstep(4.95, 5.2, modG.y) * (1.0 - smoothstep(5.45, 5.7, modG.y)));
      float apronBox = max(smoothstep(11.4, 11.65, modG.x) * (1.0 - smoothstep(11.85, 12.1, modG.x)),
                           smoothstep(11.4, 11.65, modG.y) * (1.0 - smoothstep(11.85, 12.1, modG.y)));
      concrete = mix(concrete, vec3(0.56, 0.41, 0.13), clamp((stripe * 0.78 + curb * 0.36) * paintWear, 0.0, 0.78));
      concrete = mix(concrete, vec3(0.48, 0.49, 0.47), apronBox * paintWear * 0.34);

      albedo = mix(albedo, concrete, floorMask);
      float aislePolish = 1.0 - smoothstep(0.8, 5.8, min(modG.x, modG.y));
      // Modulate GGX roughness cleanly between 0.06 glossy wet oil/moisture puddles and 0.34 worn matte concrete
      float dryRough = clamp(0.34 + grime * 0.08 + slabSeam * 0.26 - aislePolish * 0.06, 0.22, 0.62);
      float floorRough = mix(dryRough, 0.06, puddleMask);
      roughness = mix(roughness, floorRough, floorMask);
      floorSpecBoost = floorMask * (1.0 - floorRough);
      // Organic SSR weight breakup matching real damp underground concrete puddles
      cheySsr = mix(0.14 + aislePolish * 0.14, 0.88, puddleMask) * (1.0 - slabSeam * 0.78);
      vec3 floorN = normalize(geomN + vec3(fineGrit - 0.5, 0.0, microGrit - 0.5) * mix(0.085, 0.010, clamp(puddleMask * 0.92 + aislePolish * 0.30, 0.0, 1.0)));
      N = normalize(mix(N, floorN, floorMask));
      ao *= mix(1.0, 0.52, smoothstep(0.86, 0.40, vFloor));
    }

    // STRATUM II VOLCANIC BASALT: GLOWING CYAN/AMBER MINERAL SEAMS + SUBTLE WET BASALT SPECULAR FLOOR REFLECTIONS
    float mineralGlow = 0.0;
    vec3 mineralCol = uTrim;
    float basaltSsr = 0.0;
    if (uEntryBlendMode > 0.05) {
      float basaltArea = uEntryBlendMode * (1.0 - cheyBlend);
      float seamVein = (1.0 - smoothstep(0.0, 0.095, abs(nMid - 0.5) * 2.0)) * smoothstep(0.44, 0.82, nLow);
      float seamSelect = smoothstep(0.34, 0.66, noise3(vWorldPos * 0.085 + vec3(5.2, 1.3, 9.4)));
      mineralCol = mix(uTrim, uWarmLight, seamSelect);
      mineralGlow = seamVein * basaltArea * (0.62 + 0.38 * sin(uTime * 1.45 + vWorldPos.x * 0.14 + vWorldPos.z * 0.14));

      float basaltFloorMask = uEntryBlendMode * (1.0 - floorMask) * smoothstep(0.62, 0.86, geomN.y);
      if (basaltFloorMask > 0.01) {
        float bWet = smoothstep(0.32, 0.74, noise3(vWorldPos * 0.11 + vec3(1.7, 0.0, 5.9)) * 0.58 + nMid * 0.42);
        albedo *= mix(1.0, 0.66, bWet * basaltFloorMask);
        roughness = mix(roughness, mix(0.44, 0.13, bWet), basaltFloorMask);
        N = normalize(mix(N, normalize(geomN + dNRock * 0.14), basaltFloorMask * bWet * 0.72));
        floorSpecBoost = max(floorSpecBoost, basaltFloorMask * mix(0.24, 0.62, bWet));
        basaltSsr = basaltFloorMask * mix(0.16, 0.38, bWet);
      }
    }

    // Distance-faded close-range triplanar micro-normal perturbation (distCam < 18.0) for tactile detail without distance shimmer
    if (distCam < 18.0) {
      float microFade = 1.0 - smoothstep(3.8, 18.0, distCam);
      float microAmp = mix(0.16, 0.075 * (1.0 - puddleMask * 0.85), floorMask);
      vec3 microN = triplanarMicroNormal(vWorldPos, geomN, 17.5);
      N = normalize(N + microN * (microFade * microAmp));
    }

    float bioEmissive = 0.0;
    if (uOrganicMix > 0.02) {
      float orgField = nLow * 0.62 + nMid * 0.38;
      float thresh = mix(1.02, 0.08, uOrganicMix);
      wetOrgMask = smoothstep(thresh - 0.09, thresh + 0.09, orgField) * (1.0 - floorMask);
      if (wetOrgMask > 0.01) {
        float vein = 1.0 - smoothstep(0.0, 0.13, abs(nHi - 0.52));
        float pulse = 0.65 + 0.35 * sin(uTime * 2.8 - length(vWorldPos) * 0.10);
        vec3 bioCol = mix(uOrgB, uOrgA, clamp(fbm * 1.1, 0.0, 1.0)) * (0.84 + 0.30 * smoothstep(-0.2, 0.8, N_rock.y));
        albedo = mix(albedo, bioCol, wetOrgMask);
        N = normalize(mix(N, normalize(geomN + dNRock * 0.45), wetOrgMask));
        roughness = mix(roughness, 0.22, wetOrgMask);
        bioEmissive = vein * wetOrgMask * (0.45 + 0.55 * uPulse) * pulse;
      }
    }

    float emberGlow = 0.0;
    if (uEmberFloor > 0.02) {
      float lavaCrack = (1.0 - smoothstep(0.0, 0.12, abs(nMid - 0.5))) * smoothstep(0.42, 0.85, nLow);
      emberGlow = lavaCrack * smoothstep(0.16, 0.72, geomN.y) * uEmberFloor * (0.78 + 0.22 * sin(uTime * 2.4 + vWorldPos.x * 0.2));
    }

    vec3 F0 = mix(vec3(0.04) + vec3(0.032) * floorSpecBoost, albedo, metallic);
    float NoV = max(0.001, dot(N, V));
    vec3 Lo = vec3(0.0);
    vec3 volScatter = vec3(0.0);
    vec3 rayDir = -V;

    ao *= computeSdfAO(vWorldPos, geomN);

    for (int i = 0; i < 16; i++) {
      if (i >= uLightCount) break;
      vec3 Lvec = uLights[i] - vWorldPos;
      float d2 = dot(Lvec, Lvec);
      if (d2 < 880.0) {
        float d = sqrt(d2);
        vec3 L = Lvec / max(0.001, d);
        float NoL = max(0.0, dot(N, L));
        if (NoL > 0.0) {
          float sh = (i < 6) ? computeSdfShadow(vWorldPos, geomN, uLights[i], d) : 1.0;
          if (sh > 0.02) {
            vec3 H = normalize(L + V);
            float NoH = max(0.0, dot(N, H));
            float VoH = max(0.0, dot(V, H));
            float shroud = mix(0.36, 1.38, smoothstep(-0.22, 0.52, L.y));
            float att = 1.0 / (1.0 + 0.022 * d2 + 0.052 * d);
            vec3 radiance = uLightCols[i] * (4.15 * att * shroud * sh);
            vec3 F = F_Schlick(VoH, F0);
            float D = D_GGX(NoH, roughness * roughness);
            float G = G_Smith(NoV, NoL, roughness);
            vec3 spec = (D * G * F) / max(0.001, 4.0 * NoV * NoL);
            vec3 kD = (vec3(1.0) - F) * (1.0 - metallic);
            Lo += (kD * albedo / 3.14159 + spec * (1.0 + floorSpecBoost * 1.15)) * radiance * NoL;
          }
        }
      }
      if (i < 8) {
        vec3 camToL = uLights[i] - uCamPos;
        float tProj = dot(camToL, rayDir);
        if (tProj > 0.6 && tProj < distCam) {
          vec3 closest = uCamPos + rayDir * tProj;
          float dRay2 = dot(closest - uLights[i], closest - uLights[i]);
          volScatter += uLightCols[i] * ((0.018 / (1.0 + dRay2 * 1.55)) * exp(-tProj * 0.028));
        }
      }
    }

    // Tactical S-4 nose light + deployed Element-115 flare
    float spot = smoothstep(0.68, 0.96, dot(rayDir, uCamFwd));
    float attSpot = 1.0 / (1.0 + 0.008 * distCam * distCam);
    {
      float NoL = max(0.0, dot(N, V));
      vec3 F = F_Schlick(NoV, F0);
      float D = D_GGX(NoV, roughness * roughness);
      Lo += ((1.0 - F) * albedo * 0.3183 + F * D * 0.06) * vec3(0.92, 0.94, 0.98) * (NoL * spot * 0.65 * attSpot);
    }
    if (uFlareInt > 0.02) {
      vec3 fVec = uFlarePos - vWorldPos;
      float fd2 = dot(fVec, fVec);
      float fNoL = max(0.0, dot(N, fVec / max(0.001, sqrt(fd2))));
      Lo += albedo * vec3(0.32, 1.0, 0.72) * (fNoL * uFlareInt * 4.5 / (1.0 + 0.02 * fd2));
    }

    vec3 amb = mix(mix(uRockB, uOrgB, wetOrgMask) * 0.38, mix(uRockA, uOrgA, wetOrgMask) * 0.72, N.y * 0.5 + 0.5) * 0.18 * ao;
    float mica = pow(max(0.0, nHi * fineGrit), 10.0) * 0.14 * (1.0 - floorMask) * (1.0 - wetOrgMask);
    float fres = pow(1.0 - NoV, 3.6) * (0.015 + wetOrgMask * 0.34);

    vec3 col = amb * albedo + Lo * mix(1.0, ao, 0.52) + uWarmLight * mica + uTrim * fres + volScatter;
    col += uTrim * (bioEmissive * 0.95) + mineralCol * (mineralGlow * 0.88) + vec3(1.0, 0.32, 0.06) * (emberGlow * 2.4);

    float fogF = 1.0 - exp(-pow(vViewDepth * 0.0068, 1.52));
    col = mix(col, uFogColor * 0.42, clamp(fogF, 0.0, 0.90));

    // Strictly 0.0 on walls/ceilings; organic puddle-modulated floor SSR on Stratum I & subtle wet basalt floor SSR on Stratum II
    float ssrWeight = clamp(floorMask * cheySsr + basaltSsr, 0.0, 0.90);
    outColor = vec4(col, ssrWeight);
  }
`;

const CARVED_PROP_VS = `
  in vec3 aCol;
  in float aTag;
  uniform float uTime;
  uniform float uHorizonBend;
  out vec3 vWorldPos, vWorldNorm, vCol;
  out float vTag, vViewDepth;
  void main() {
    vec3 p = position;
    if (aTag >= 2.0) {
      float u = fract(aTag);
      float tip = smoothstep(0.15, 1.0, u);
      p.x += sin(uTime * 2.2 + u * 7.5 + p.x * 0.25) * 0.22 * tip;
      p.z += cos(uTime * 1.9 + u * 6.5 + p.z * 0.25) * 0.18 * tip;
    }
    vec4 worldPos = modelMatrix * vec4(p, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNorm = normalize(mat3(modelMatrix) * normal);
    vCol = aCol;
    vTag = aTag;
    vec4 mv = viewMatrix * worldPos;
    if (uHorizonBend > 0.00001) {
      float farD = max(0.0, length(mv.xyz) - 18.0);
      mv.y += uHorizonBend * farD * farD;
    }
    vViewDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const CARVED_PROP_FS = `
  precision highp float;
  precision highp sampler3D;
  uniform float uTime;
  uniform sampler3D uSdfTex;
  uniform vec3 uSdfMin;
  uniform vec3 uSdfInvSize;
  uniform vec3 uCamPos, uCamFwd, uFogColor;
  uniform int uLightCount;
  uniform vec3 uLights[16];
  uniform vec3 uLightCols[16];
  in vec3 vWorldPos, vWorldNorm, vCol;
  in float vTag, vViewDepth;
  out vec4 outColor;

  float sampleSdfAir(vec3 wp) {
    vec3 uvw = (wp - uSdfMin) * uSdfInvSize;
    if (any(lessThan(uvw, vec3(0.002))) || any(greaterThan(uvw, vec3(0.998)))) return 12.0;
    return (texture(uSdfTex, uvw).r * 2.0 - 1.0) * 18.0;
  }
  float computeSdfAO(vec3 wp, vec3 N) {
    float occ = 0.0, w = 1.0;
    for (int s = 1; s <= 4; s++) {
      float h = 0.16 * float(s * s) + 0.55 * float(s);
      float d = sampleSdfAir(wp + N * h);
      occ += clamp((h - d) / max(0.5, h), 0.0, 1.0) * w;
      w *= 0.58;
    }
    return clamp(1.0 - occ * 0.36, 0.28, 1.0);
  }
  float computeSdfShadow(vec3 wp, vec3 N, vec3 lPos, float distL) {
    if (distL < 2.2) return 1.0;
    vec3 ro = wp + N * 0.65;
    vec3 rd = lPos - ro;
    float maxT = length(rd);
    if (maxT < 1.5) return 1.0;
    rd /= maxT;
    float t = 0.75, res = 1.0;
    for (int s = 0; s < 10; s++) {
      float d = sampleSdfAir(ro + rd * t);
      if (d < -0.22) return 0.05;
      res = min(res, clamp(3.4 * max(0.0, d) / max(0.65, t), 0.05, 1.0));
      t += clamp(d, 0.75, 4.2);
      if (t > maxT - 1.2) break;
    }
    return res;
  }
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  vec3 triplanarMicroNormal(vec3 wp, vec3 gN, float freq) {
    vec3 w = pow(abs(gN), vec3(4.0));
    w /= max(0.001, w.x + w.y + w.z);
    float eps = 0.025;
    vec2 uvX = wp.yz * freq;
    float hx0 = noise2(uvX);
    vec3 dX = vec3(0.0, noise2(uvX + vec2(eps, 0.0)) - hx0, noise2(uvX + vec2(0.0, eps)) - hx0);
    vec2 uvY = wp.xz * freq;
    float hy0 = noise2(uvY);
    vec3 dY = vec3(noise2(uvY + vec2(eps, 0.0)) - hy0, 0.0, noise2(uvY + vec2(0.0, eps)) - hy0);
    vec2 uvZ = wp.xy * freq;
    float hz0 = noise2(uvZ);
    vec3 dZ = vec3(noise2(uvZ + vec2(eps, 0.0)) - hz0, noise2(uvZ + vec2(0.0, eps)) - hz0, 0.0);
    vec3 g = (dX * w.x + dY * w.y + dZ * w.z) / eps;
    return g - gN * dot(g, gN);
  }
  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float noise3(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i+vec3(0,0,0)), hash31(i+vec3(1,0,0)), f.x),
          mix(hash31(i+vec3(0,1,0)), hash31(i+vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i+vec3(0,0,1)), hash31(i+vec3(1,0,1)), f.x),
          mix(hash31(i+vec3(0,1,1)), hash31(i+vec3(1,1,1)), f.x), f.y), f.z);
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
    vec3 geomN = normalize(vWorldNorm) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 N = geomN;
    vec3 toCam = uCamPos - vWorldPos;
    float distCam = length(toCam);
    vec3 V = toCam / max(0.001, distCam);
    vec3 rayDir = -V;
    vec3 col;

    if (vTag >= 2.0) {
      float u = fract(vTag);
      float twist = sin(vWorldPos.y * 2.4 + u * 22.0 + vWorldPos.x * 1.3) * 0.5 + 0.5;
      float ridge = smoothstep(0.62, 0.94, twist);
      float pulse = 0.55 + 0.45 * sin(u * 16.0 - uTime * 3.8);
      vec3 skin = mix(vec3(0.05, 0.015, 0.02), vec3(0.22, 0.04, 0.05), twist);
      float ndl = max(0.0, dot(N, V)) * 0.85 + (N.y * 0.5 + 0.5) * 0.35;
      float spec = pow(max(0.0, dot(N, normalize(V + vec3(0.2, 0.8, 0.2)))), 30.0) * 0.42;
      float fres = pow(1.0 - max(0.0, dot(N, V)), 2.5);
      col = skin * (0.35 + ndl) + vec3(0.9, 0.50, 0.40) * spec + vCol * (ridge * pulse * 1.15 * mix(1.35, 0.45, u) + fres * 0.30);
    } else if (vTag > 0.85) {
      float scan = 0.94 + 0.06 * sin(vWorldPos.y * 28.0 + uTime * 3.0);
      col = vCol * (3.65 * scan);
    } else {
      float nA = noise3(vWorldPos * 0.85);
      float nB = noise3(vWorldPos * 3.6 + vec3(2.3, 5.1, 1.7));
      float nMicro = noise3(vWorldPos * 14.0);
      vec3 base = vCol;
      float roughness = 0.52;
      float metallic = 0.55;

      if (vTag > 0.62 && vTag < 0.82) {
        float crinkle = sin(vWorldPos.z * 7.5 + vWorldPos.x * 7.5 + nB * 2.4) * 0.5 + 0.5;
        base = vCol * (0.82 + 0.20 * crinkle) * (0.90 + 0.14 * nMicro);
        roughness = mix(0.68, 0.40, crinkle);
        metallic = 0.12;
        N = normalize(N + vec3(nB - 0.5, (crinkle - 0.5) * 0.25, nMicro - 0.5) * 0.18);
      } else if (vTag > 0.35 && vTag < 0.62) {
        float stripe = step(0.5, fract((vWorldPos.x + vWorldPos.y + vWorldPos.z) * 0.82));
        float chip = smoothstep(0.32, 0.72, nB * 0.6 + nMicro * 0.4);
        vec3 haz = mix(vec3(0.10, 0.11, 0.12), vec3(0.60, 0.44, 0.12), stripe);
        base = mix(vec3(0.20, 0.19, 0.17), haz, chip * 0.85) * (0.82 + 0.24 * nA);
        roughness = mix(0.84, 0.54, chip);
        metallic = 0.08;
      } else if (vTag > 0.15 && vTag < 0.35) {
        float plank = smoothstep(0.44, 0.495, abs(fract(vWorldPos.y * 3.4) - 0.5));
        float damp = smoothstep(0.48, 0.82, noise3(vec3(vWorldPos.x * 0.5, vWorldPos.y * 0.08, vWorldPos.z * 0.5)));
        base = vCol * (0.76 + 0.28 * nB) * (0.88 + 0.18 * nMicro) * (1.0 - plank * 0.28) * (1.0 - damp * 0.32);
        roughness = mix(0.88, 0.42, damp);
        metallic = 0.02;
        N = normalize(N + vec3(nB - 0.5, nMicro - 0.5, (nA - 0.5)) * 0.20);
      } else {
        vec3 pGrid = abs(fract(vWorldPos * 0.65) - 0.5);
        float seam = smoothstep(0.455, 0.495, max(pGrid.y, min(pGrid.x, pGrid.z)));
        // Cast-iron rib bolt heads & vertical rust streaks dripping downward beneath bolts and pipe brackets
        vec2 boltCoord = (abs(geomN.x) > abs(geomN.z)) ? vWorldPos.zy : vWorldPos.xy;
        vec2 bGrid = boltCoord * 1.35;
        vec2 bCell = floor(bGrid);
        vec2 bUv = fract(bGrid) - 0.5;
        float bOn = step(0.24, hash31(vec3(bCell, 19.3)));
        float boltHead = bOn * (1.0 - smoothstep(0.042, 0.082, length(bUv)));
        float sideFactor = 1.0 - abs(geomN.y);
        float dripWander = (nB - 0.5) * 0.045;
        float boltDrip = bOn * (1.0 - smoothstep(0.014, 0.056, abs(bUv.x + dripWander)))
                       * smoothstep(-0.48, -0.02, bUv.y) * step(bUv.y, 0.0) * sideFactor;
        float bracketDrip = smoothstep(0.40, 0.49, pGrid.y) * sideFactor * smoothstep(0.32, 0.78, nA);
        float streakMask = clamp(boltDrip * 0.88 + bracketDrip * 0.52, 0.0, 1.0);

        float rustMask = smoothstep(0.46, 0.78, nA * 0.55 + nB * 0.45 + seam * 0.45);
        vec3 rustCol = mix(vec3(0.20, 0.09, 0.045), vec3(0.34, 0.16, 0.065), nMicro);
        vec3 streakRustCol = mix(vec3(0.18, 0.068, 0.028), vec3(0.30, 0.125, 0.045), nB);
        base = mix(vCol * (0.84 + 0.22 * nB), rustCol, rustMask * 0.78);
        base = mix(base, streakRustCol, streakMask * 0.72);
        base = base * (1.0 - seam * 0.44) + vec3(0.07) * boltHead;
        roughness = mix(mix(0.34, 0.84, rustMask), 0.88, streakMask);
        metallic = mix(mix(0.70, 0.14, rustMask), 0.10, streakMask);
        N = normalize(N + vec3(nB - 0.5, nMicro - 0.5, seam * 0.3) * 0.16);
      }

      // Distance-faded close-range triplanar micro-normal perturbation (distCam < 18.0)
      if (distCam < 18.0) {
        float microFade = 1.0 - smoothstep(3.5, 18.0, distCam);
        vec3 microN = triplanarMicroNormal(vWorldPos, geomN, 20.0);
        N = normalize(N + microN * (microFade * 0.14));
      }

      float propAo = computeSdfAO(vWorldPos, N);
      vec3 F0 = mix(vec3(0.04), base, metallic);
      float NoV = max(0.001, dot(N, V));
      vec3 Lo = vec3(0.0);
      for (int i = 0; i < 16; i++) {
        if (i >= uLightCount) break;
        vec3 Lvec = uLights[i] - vWorldPos;
        float d2 = dot(Lvec, Lvec);
        if (d2 > 880.0) continue;
        float d = sqrt(d2);
        vec3 L = Lvec / max(0.001, d);
        float NoL = max(0.0, dot(N, L));
        if (NoL <= 0.0) continue;
        float sh = (i < 6) ? computeSdfShadow(vWorldPos, N, uLights[i], d) : 1.0;
        if (sh <= 0.02) continue;
        vec3 H = normalize(L + V);
        float shroud = mix(0.42, 1.35, smoothstep(-0.22, 0.52, L.y));
        float att = 1.0 / (1.0 + 0.022 * d2 + 0.052 * d);
        vec3 radiance = uLightCols[i] * (4.15 * att * shroud * sh);
        vec3 F = F_Schlick(max(0.0, dot(V, H)), F0);
        float D = D_GGX(max(0.0, dot(N, H)), roughness * roughness);
        float G = G_Smith(NoV, NoL, roughness);
        vec3 spec = (D * G * F) / max(0.001, 4.0 * NoV * NoL);
        Lo += ((vec3(1.0) - F) * (1.0 - metallic) * base / 3.14159 + spec) * radiance * NoL;
      }
      float spot = smoothstep(0.68, 0.96, dot(rayDir, uCamFwd));
      float attSpot = 1.0 / (1.0 + 0.008 * distCam * distCam);
      Lo += base * vec3(0.92, 0.94, 0.98) * (max(0.0, dot(N, V)) * spot * 0.32 * attSpot);
      float hemi = N.y * 0.5 + 0.5;
      vec3 amb = base * mix(vec3(0.045, 0.048, 0.052), vec3(0.11, 0.115, 0.112), hemi) * propAo;
      col = amb + Lo * mix(1.0, propAo, 0.35);
    }

    if (vTag < 0.85) {
      for (int i = 0; i < 8; i++) {
        if (i >= uLightCount) break;
        vec3 camToL = uLights[i] - uCamPos;
        float tProj = dot(camToL, rayDir);
        if (tProj > 0.6 && tProj < distCam) {
          vec3 closest = uCamPos + rayDir * tProj;
          float dRay2 = dot(closest - uLights[i], closest - uLights[i]);
          col += uLightCols[i] * ((0.018 / (1.0 + dRay2 * 1.55)) * exp(-tProj * 0.028));
        }
      }
    }

    float fogF = 1.0 - exp(-pow(vViewDepth * 0.0068, 1.52));
    col = mix(col, uFogColor * 0.42, clamp(fogF, 0.0, 0.90));
    outColor = vec4(col, 0.0);
  }
`;

// Soft additive Fresnel-faded volumetric light-shaft cones (preserves destination alpha = 0.0 for SSR!)
const VOLUMETRIC_CONE_VS = `
  in vec2 aUv;
  in vec3 aColor;
  in float aIntensity;
  uniform float uHorizonBend;
  out vec3 vWorldPos, vWorldNorm, vColor;
  out vec2 vUv;
  out float vIntensity, vViewDepth;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNorm = normalize(mat3(modelMatrix) * normal);
    vColor = aColor;
    vUv = aUv;
    vIntensity = aIntensity;
    vec4 mv = viewMatrix * worldPos;
    if (uHorizonBend > 0.00001) {
      float farD = max(0.0, length(mv.xyz) - 18.0);
      mv.y += uHorizonBend * farD * farD;
    }
    vViewDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const VOLUMETRIC_CONE_FS = `
  precision highp float;
  uniform float uTime;
  uniform vec3 uCamPos;
  in vec3 vWorldPos, vWorldNorm, vColor;
  in vec2 vUv;
  in float vIntensity, vViewDepth;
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
      mix(mix(hash31(i+vec3(0,0,0)), hash31(i+vec3(1,0,0)), f.x),
          mix(hash31(i+vec3(0,1,0)), hash31(i+vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i+vec3(0,0,1)), hash31(i+vec3(1,0,1)), f.x),
          mix(hash31(i+vec3(0,1,1)), hash31(i+vec3(1,1,1)), f.x), f.y), f.z);
  }

  void main() {
    vec3 N = normalize(vWorldNorm);
    vec3 toCam = uCamPos - vWorldPos;
    float distCam = length(toCam);
    vec3 V = toCam / max(0.001, distCam);

    // Soft Fresnel edge fade so cone sides melt smoothly into darkness
    float edgeFade = pow(clamp(abs(dot(N, V)), 0.0, 1.0), 1.75);
    float topSoft = smoothstep(0.0, 0.14, vUv.y);
    float botFade = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 1.85);
    float camFade = smoothstep(1.8, 7.4, distCam);
    float distAtt = exp(-max(0.0, vViewDepth) * 0.014);
    float haze = 0.78 + 0.22 * noise3(vWorldPos * 0.38 + vec3(0.0, uTime * 0.16, uTime * 0.08));

    float a = vIntensity * edgeFade * topSoft * botFade * camFade * distAtt * haze;
    outColor = vec4(vColor * a, 0.0);
  }
`;

/**
 * Build the complete Three.js Carved-From-Rock subterranean environment for Floors 1..4.
 * Exposes Phase 2 integration hooks: graph, fixtures, baseFixtureCols, breachPos, setFixtureFlickerFn(fn).
 */
export function buildCarvedRockFloorRig(maze) {
  const stratum = CARVED_STRATA[maze.floor] || CARVED_STRATA[1];
  const isCheyenne = maze.floor === 1;
  const isFloor2 = maze.floor === 2;
  const graph = buildCarvedGraphFromMaze(maze);
  const sdfField = buildCarvedSdfField(graph, stratum, isCheyenne);
  const rockGeo = extractCarvedRockMesh(sdfField, isCheyenne ? 2.4 : 2.6, isCheyenne);
  const sdfVol = buildSdfVolumeTexture(sdfField);
  const shoring = buildShoringProps(graph, stratum);
  const tendrilGeo = stratum.tendrilsOn ? buildHellTendrils(graph, sdfField, stratum, maze.seed || 1986) : null;

  const fixtures = shoring.fixtures.length
    ? shoring.fixtures
    : graph.rooms.map((r, i) => ({ id: i, pos: [r.pos[0], r.pos[1] + 2.5, r.pos[2]], col: stratum.warmLight.slice() }));
  const baseFixtureCols = fixtures.map((f) => f.col.slice());

  const an = maze.anomaly;
  const breachPos = (isFloor2 && an && an.bay5Room && an.bay5Room.pos)
    ? [...an.bay5Room.pos]
    : (an && an.doorPos
      ? [...an.doorPos]
      : (maze.sealPos
        ? [...maze.sealPos]
        : (maze.portalPos ? [...maze.portalPos] : [...(graph.rooms[graph.rooms.length - 1]?.pos || [0, 0, 0])])));

  let fixtureFlickerFn = null;
  const setFixtureFlickerFn = (fn) => {
    fixtureFlickerFn = typeof fn === 'function' ? fn : null;
  };

  const lightVecs = Array.from({ length: 16 }, () => new THREE.Vector3(0, 9999, 0));
  const lightCols = Array.from({ length: 16 }, () => new THREE.Vector3(0, 0, 0));

  const rockMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: CARVED_ROCK_VS,
    fragmentShader: CARVED_ROCK_FS,
    side: THREE.FrontSide,
    uniforms: {
      uTime: { value: 0 },
      uSdfTex: { value: sdfVol.tex },
      uSdfMin: { value: sdfVol.min },
      uSdfInvSize: { value: sdfVol.invSize },
      uRockA: { value: new THREE.Vector3(...stratum.rockA) },
      uRockB: { value: new THREE.Vector3(...stratum.rockB) },
      uRockStrata: { value: new THREE.Vector3(...stratum.rockStrata) },
      uOrgA: { value: new THREE.Vector3(...stratum.orgA) },
      uOrgB: { value: new THREE.Vector3(...stratum.orgB) },
      uTrim: { value: new THREE.Vector3(...stratum.trim) },
      uWarmLight: { value: new THREE.Vector3(...stratum.warmLight) },
      uFogColor: { value: new THREE.Vector3(...stratum.fog) },
      uCamPos: { value: new THREE.Vector3() },
      uCamFwd: { value: new THREE.Vector3(0, 0, -1) },
      uEntryPos: { value: new THREE.Vector3(...(graph.entryPos || [0, 0, 0])) },
      uFlarePos: { value: new THREE.Vector3(0, -999, 0) },
      uFlareInt: { value: 0 },
      uOrganicMix: { value: stratum.organicPct / 100 },
      uEmberFloor: { value: stratum.emberFloor },
      uPulse: { value: stratum.pulse },
      uIsCheyenne: { value: isCheyenne ? 1.0 : 0.0 },
      uEntryBlendMode: { value: isFloor2 ? 1.0 : 0.0 },
      uHorizonBend: { value: 0.0 },
      uLightCount: { value: 0 },
      uLights: { value: lightVecs },
      uLightCols: { value: lightCols }
    }
  });

  const propMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: CARVED_PROP_VS,
    fragmentShader: CARVED_PROP_FS,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uSdfTex: { value: sdfVol.tex },
      uSdfMin: { value: sdfVol.min },
      uSdfInvSize: { value: sdfVol.invSize },
      uCamPos: { value: new THREE.Vector3() },
      uCamFwd: { value: new THREE.Vector3(0, 0, -1) },
      uFogColor: { value: new THREE.Vector3(...stratum.fog) },
      uHorizonBend: { value: 0.0 },
      uLightCount: { value: 0 },
      uLights: { value: lightVecs },
      uLightCols: { value: lightCols }
    }
  });

  let volMat = null;
  let volMesh = null;
  const group = new THREE.Group();
  const rockMesh = new THREE.Mesh(rockGeo, rockMat);
  rockMesh.frustumCulled = false;
  group.add(rockMesh);

  if (shoring.geo) {
    const shoringMesh = new THREE.Mesh(shoring.geo, propMat);
    shoringMesh.frustumCulled = false;
    group.add(shoringMesh);
  }
  if (tendrilGeo) {
    const tendrilMesh = new THREE.Mesh(tendrilGeo, propMat);
    tendrilMesh.frustumCulled = false;
    group.add(tendrilMesh);
  }
  if (shoring.volGeo) {
    volMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VOLUMETRIC_CONE_VS,
      fragmentShader: VOLUMETRIC_CONE_FS,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendEquationAlpha: THREE.AddEquation,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
      uniforms: {
        uTime: { value: 0 },
        uCamPos: { value: new THREE.Vector3() },
        uHorizonBend: { value: 0.0 }
      }
    });
    volMesh = new THREE.Mesh(shoring.volGeo, volMat);
    volMesh.frustumCulled = false;
    volMesh.renderOrder = 12;
    group.add(volMesh);
  }

  const updateFrame = (camPosArr, camFwdArr, time, flarePosArr, flareInt, horizonBend = 0.0) => {
    if (fixtureFlickerFn) {
      for (let i = 0; i < fixtures.length; i++) {
        const scale = fixtureFlickerFn(i, time, fixtures[i], baseFixtureCols[i]);
        if (typeof scale === 'number' && Number.isFinite(scale)) {
          const bc = baseFixtureCols[i];
          fixtures[i].col[0] = bc[0] * scale;
          fixtures[i].col[1] = bc[1] * scale;
          fixtures[i].col[2] = bc[2] * scale;
        }
      }
    }
    const cx = camPosArr[0], cy = camPosArr[1], cz = camPosArr[2];
    const sorted = fixtures.slice().sort((a, b) => {
      const da = (a.pos[0] - cx) ** 2 + (a.pos[1] - cy) ** 2 + (a.pos[2] - cz) ** 2;
      const db = (b.pos[0] - cx) ** 2 + (b.pos[1] - cy) ** 2 + (b.pos[2] - cz) ** 2;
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
    rockMat.uniforms.uTime.value = time;
    rockMat.uniforms.uCamPos.value.set(cx, cy, cz);
    rockMat.uniforms.uCamFwd.value.set(camFwdArr[0], camFwdArr[1], camFwdArr[2]);
    rockMat.uniforms.uFlarePos.value.set(flarePosArr[0], flarePosArr[1], flarePosArr[2]);
    rockMat.uniforms.uFlareInt.value = flareInt;
    rockMat.uniforms.uHorizonBend.value = horizonBend;
    rockMat.uniforms.uLightCount.value = count;

    propMat.uniforms.uTime.value = time;
    propMat.uniforms.uCamPos.value.set(cx, cy, cz);
    propMat.uniforms.uCamFwd.value.set(camFwdArr[0], camFwdArr[1], camFwdArr[2]);
    propMat.uniforms.uHorizonBend.value = horizonBend;
    propMat.uniforms.uLightCount.value = count;

    if (volMat) {
      volMat.uniforms.uTime.value = time;
      volMat.uniforms.uCamPos.value.set(cx, cy, cz);
      volMat.uniforms.uHorizonBend.value = horizonBend;
    }
  };

  const dispose = () => {
    rockGeo.dispose();
    if (shoring.geo) shoring.geo.dispose();
    if (shoring.volGeo) shoring.volGeo.dispose();
    if (tendrilGeo) tendrilGeo.dispose();
    sdfVol.tex.dispose();
    rockMat.dispose();
    propMat.dispose();
    if (volMat) volMat.dispose();
  };

  return {
    group,
    volMesh,
    sdfField,
    graph,
    fixtures,
    baseFixtureCols,
    breachPos,
    setFixtureFlickerFn,
    bgColor: stratum.bg,
    hasCheyenneFloors: isCheyenne || isFloor2,
    updateFrame,
    dispose
  };
}
