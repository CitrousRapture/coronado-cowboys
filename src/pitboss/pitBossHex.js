// ============================================================
// PIT BOSS: HEX GRID, 6-FACING FLIGHT ENVELOPES & FREE-RULER OVERLAY GEOMETRY
// ============================================================
// Pure JS (zero DOM dependencies) shared by Browser CIC Renderer & Node Server.
// Pointy-top hex grid using odd-r offset coordinates (col, row) mapped cleanly
// to axial (q, r) coordinates, with continuous Euclidean free-ruler overlays
// (lines, cones, splash circles, and blink vectors) intersecting hex cells live.

export const PIT_BOSS_GRID = Object.freeze({
  cols: 28,
  rows: 19,
  nmPerHex: 2.0
});

// Pointy-top hex 6-direction facing table (flat edges at 0, 60, 120, 180, 240, 300 deg)
// Direction 0 = East (+X), increasing clockwise on screen (+Y down)
export const HEX_FACING_DIRS = Object.freeze([
  Object.freeze({ dir: 0, label: 'E',  dq:  1, dr:  0, rad: 0 }),
  Object.freeze({ dir: 1, label: 'SE', dq:  0, dr:  1, rad: Math.PI / 3 }),
  Object.freeze({ dir: 2, label: 'SW', dq: -1, dr:  1, rad: (2 * Math.PI) / 3 }),
  Object.freeze({ dir: 3, label: 'W',  dq: -1, dr:  0, rad: Math.PI }),
  Object.freeze({ dir: 4, label: 'NW', dq:  0, dr: -1, rad: -(2 * Math.PI) / 3 }),
  Object.freeze({ dir: 5, label: 'NE', dq:  1, dr: -1, rad: -Math.PI / 3 })
]);

export const SQRT3 = Math.sqrt(3);

export function normFacing(dir) {
  const n = Math.round(Number(dir) || 0);
  return ((n % 6) + 6) % 6;
}

export function normAngleRad(a) {
  let r = Number(a) || 0;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

export function angleDiffRad(target, current) {
  return normAngleRad(target - current);
}

export function facingToRad(dir) {
  return HEX_FACING_DIRS[normFacing(dir)].rad;
}

export function radToNearestFacing(rad) {
  let best = 0;
  let bestAbs = Infinity;
  for (let i = 0; i < 6; i++) {
    const d = Math.abs(angleDiffRad(rad, HEX_FACING_DIRS[i].rad));
    if (d < bestAbs) {
      bestAbs = d;
      best = i;
    }
  }
  return best;
}

export function facingStepDelta(fromDir, toDir) {
  const a = normFacing(fromDir);
  const b = normFacing(toDir);
  let d = b - a;
  if (d > 3) d -= 6;
  if (d < -3) d += 6;
  return d;
}

export function offsetToAxial(col, row) {
  const q = col - ((row - (row & 1)) >> 1);
  return { q, r: row };
}

export function axialToOffset(q, r) {
  const col = q + ((r - (r & 1)) >> 1);
  return { col, row: r };
}

export function hexKey(col, row) {
  return `${col},${row}`;
}

export function isHexInBounds(col, row, cols = PIT_BOSS_GRID.cols, rows = PIT_BOSS_GRID.rows) {
  return Number.isInteger(col) && Number.isInteger(row) && col >= 0 && col < cols && row >= 0 && row < rows;
}

export function hexDistance(a, b) {
  if (!a || !b) return 999;
  const ax = offsetToAxial(a.col, a.row);
  const bx = offsetToAxial(b.col, b.row);
  const dq = ax.q - bx.q;
  const dr = ax.r - bx.r;
  const ds = -dq - dr;
  return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(ds));
}

export function stepHexInDir(col, row, dir) {
  const ax = offsetToAxial(col, row);
  const d = HEX_FACING_DIRS[normFacing(dir)];
  return axialToOffset(ax.q + d.dq, ax.r + d.dr);
}

/**
 * Converts offset (col, row) to normalized board space where adjacent hex centers
 * are exactly 1.0 hex-unit apart (hex circumradius = 1 / sqrt(3) ~= 0.57735).
 */
export function hexToUnitPos(col, row) {
  const x = col + (row & 1 ? 0.5 : 0);
  const y = row * (SQRT3 * 0.5);
  return { x, y };
}

/**
 * Converts normalized board space (1.0 = adjacent hex spacing) to pixel coordinates.
 */
export function hexToPixel(col, row, hexSize, originX = 0, originY = 0) {
  const u = hexToUnitPos(col, row);
  const spacing = SQRT3 * hexSize;
  return {
    x: originX + u.x * spacing,
    y: originY + u.y * spacing
  };
}

/**
 * Converts pixel coordinates back to nearest offset hex (col, row) using cube rounding.
 */
export function pixelToHex(px, py, hexSize, originX = 0, originY = 0) {
  const x = px - originX;
  const y = py - originY;
  const qf = ((SQRT3 / 3) * x - (1 / 3) * y) / hexSize;
  const rf = ((2 / 3) * y) / hexSize;
  const sf = -qf - rf;

  let rq = Math.round(qf);
  let rr = Math.round(rf);
  let rs = Math.round(sf);

  const qDiff = Math.abs(rq - qf);
  const rDiff = Math.abs(rr - rf);
  const sDiff = Math.abs(rs - sf);

  if (qDiff > rDiff && qDiff > sDiff) rq = -rr - rs;
  else if (rDiff > sDiff) rr = -rq - rs;

  return axialToOffset(rq, rr);
}

/**
 * True continuous Euclidean distance in hex-units (1.0 = adjacent hex center spacing).
 */
export function unitDistanceBetweenHexes(a, b) {
  const pa = hexToUnitPos(a.col, a.row);
  const pb = hexToUnitPos(b.col, b.row);
  return Math.hypot(pb.x - pa.x, pb.y - pa.y);
}

export function bearingBetweenHexes(a, b) {
  const pa = hexToUnitPos(a.col, a.row);
  const pb = hexToUnitPos(b.col, b.row);
  return Math.atan2(pb.y - pa.y, pb.x - pa.x);
}

/**
 * Computes all valid hex flight destinations and shortest legal curved paths
 * respecting minimum forward stall speed, max hex budget, and 60-degree turn clicks.
 * Jets may turn at most 1 click per step (realistic aero turn arcs), plus agile
 * jets with leftover clicks may adjust final facing +/-1 click on arrival.
 */
export function computeFlightEnvelope({
  col,
  row,
  facing,
  minMove = 1,
  maxMove = 4,
  turnClicks = 2,
  cols = PIT_BOSS_GRID.cols,
  rows = PIT_BOSS_GRID.rows
}) {
  const startFacing = normFacing(facing);
  const loMove = Math.max(1, Math.round(minMove));
  const hiMove = Math.max(loMove, Math.round(maxMove));
  const maxTurns = Math.max(1, Math.min(4, Math.round(turnClicks)));

  // Edge safety: if jet faces straight out of the board on step 1, allow a free emergency bank
  const firstAhead = stepHexInDir(col, row, startFacing);
  const edgeEmergencyBonus = !isHexInBounds(firstAhead.col, firstAhead.row, cols, rows) ? 1 : 0;
  const effTurns = maxTurns + edgeEmergencyBonus;

  const destinations = new Map(); // key: `${col},${row},${facing}` -> state
  const byHex = new Map();        // key: `${col},${row}` -> array of facing states

  // BFS queue of partial flight states
  const visited = new Map();
  const queue = [{
    col,
    row,
    facing: startFacing,
    steps: 0,
    turnsUsed: 0,
    path: [{ col, row, facing: startFacing }]
  }];

  let qHead = 0;
  while (qHead < queue.length) {
    const cur = queue[qHead++];

    // Record valid stopping state once minimum forward speed is met
    if (cur.steps >= loMove && cur.steps <= hiMove) {
      const recordState = (finalFacing, turnsTotal, finalPivot = 0) => {
        const dKey = `${cur.col},${cur.row},${finalFacing}`;
        const prev = destinations.get(dKey);
        const better = !prev
          || turnsTotal < prev.turnsUsed
          || (turnsTotal === prev.turnsUsed && Math.abs(finalPivot) < Math.abs(prev.finalPivot || 0))
          || (turnsTotal === prev.turnsUsed && Math.abs(finalPivot) === Math.abs(prev.finalPivot || 0) && cur.steps < prev.steps);
        if (better) {
          const finalPath = cur.path.slice();
          finalPath[finalPath.length - 1] = { col: cur.col, row: cur.row, facing: finalFacing };
          const entry = {
            col: cur.col,
            row: cur.row,
            facing: finalFacing,
            steps: cur.steps,
            turnsUsed: turnsTotal,
            finalPivot,
            path: finalPath
          };
          destinations.set(dKey, entry);
        }
      };

      // Every jet can always hold arrival heading (0) OR pivot +/-1 hex edge (+/-60 deg)
      // at the end of its move to line up nose weapons and radar cones.
      recordState(cur.facing, cur.turnsUsed, 0);
      recordState(normFacing(cur.facing + 1), cur.turnsUsed, 1);
      recordState(normFacing(cur.facing - 1), cur.turnsUsed, -1);
    }

    if (cur.steps >= hiMove) continue;

    // Candidate steering choices for next hex step: straight (0), bank right (+1), bank left (-1)
    const deltas = cur.turnsUsed < effTurns ? [0, 1, -1] : [0];
    for (const dTurn of deltas) {
      const nextFacing = normFacing(cur.facing + dTurn);
      const nextPos = stepHexInDir(cur.col, cur.row, nextFacing);
      if (!isHexInBounds(nextPos.col, nextPos.row, cols, rows)) continue;

      const nextSteps = cur.steps + 1;
      const nextTurns = cur.turnsUsed + (dTurn === 0 ? 0 : 1);
      const vKey = `${nextPos.col},${nextPos.row},${nextFacing},${nextSteps}`;
      const bestTurns = visited.get(vKey);
      if (bestTurns !== undefined && bestTurns <= nextTurns) continue;
      visited.set(vKey, nextTurns);

      queue.push({
        col: nextPos.col,
        row: nextPos.row,
        facing: nextFacing,
        steps: nextSteps,
        turnsUsed: nextTurns,
        path: cur.path.concat([{ col: nextPos.col, row: nextPos.row, facing: nextFacing }])
      });
    }
  }

  // Fallback if boxed into an extreme corner with tight minMove: allow a 1-hex emergency turn-out
  if (destinations.size === 0) {
    for (let d = 0; d < 6; d++) {
      const f = normFacing(startFacing + d);
      const p = stepHexInDir(col, row, f);
      if (isHexInBounds(p.col, p.row, cols, rows)) {
        const entry = {
          col: p.col,
          row: p.row,
          facing: f,
          steps: 1,
          turnsUsed: Math.abs(facingStepDelta(startFacing, f)),
          finalPivot: 0,
          path: [{ col, row, facing: startFacing }, { col: p.col, row: p.row, facing: f }]
        };
        destinations.set(`${p.col},${p.row},${f}`, entry);
      }
    }
  }

  for (const entry of destinations.values()) {
    const hKey = hexKey(entry.col, entry.row);
    if (!byHex.has(hKey)) byHex.set(hKey, []);
    byHex.get(hKey).push(entry);
  }
  for (const list of byHex.values()) {
    list.sort((a, b) => a.facing - b.facing);
  }

  return { destinations, byHex };
}

/**
 * Checks firing arc alignment between shooter and target hex.
 * arcType: 'nose' (+/-38 deg), 'forward_cone' (+/-68 deg), 'port_broadside' (-90 +/- 50 deg), '360'
 */
export function isTargetInFiringArc(shooter, target, arcType = 'nose') {
  if (!shooter || !target) return false;
  if (shooter.col === target.col && shooter.row === target.row) return true;
  if (arcType === '360') return true;
  const bear = bearingBetweenHexes(shooter, target);
  const fRad = facingToRad(shooter.facing);
  if (arcType === 'port_broadside') {
    const portRad = normAngleRad(fRad - Math.PI * 0.5);
    return Math.abs(angleDiffRad(bear, portRad)) <= (50 * Math.PI) / 180;
  }
  const maxHalf = arcType === 'forward_cone' ? (68 * Math.PI) / 180 : (38 * Math.PI) / 180;
  return Math.abs(angleDiffRad(bear, fRad)) <= maxHalf;
}

// ============================================================
// CONTINUOUS FREE-RULER OVERLAY INTERSECTIONS (UNIT HEX SPACE)
// ============================================================

const HEX_HIT_RADIUS_UNITS = 0.48;

function pointToSegmentDist(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const lenSq = vx * vx + vy * vy;
  if (lenSq < 1e-8) return { dist: Math.hypot(px - ax, py - ay), t: 0 };
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / lenSq));
  const cx = ax + vx * t;
  const cy = ay + vy * t;
  return { dist: Math.hypot(px - cx, py - cy), t };
}

/**
 * Intersects a continuous free-angle brass line ruler with the hex grid.
 * Returns every hex touched by the line segment sorted near-to-far (excluding origin hex).
 */
export function intersectRulerLineHexes({
  originCol,
  originRow,
  angleRad,
  rangeUnits = 4.5,
  halfWidthUnits = 0.30,
  includeOrigin = false,
  cols = PIT_BOSS_GRID.cols,
  rows = PIT_BOSS_GRID.rows
}) {
  const orig = hexToUnitPos(originCol, originRow);
  const len = Math.max(0.5, Number(rangeUnits) || 4.5);
  const endX = orig.x + Math.cos(angleRad) * len;
  const endY = orig.y + Math.sin(angleRad) * len;
  const threshold = HEX_HIT_RADIUS_UNITS + Math.max(0.05, Number(halfWidthUnits) || 0.25);
  const hits = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!includeOrigin && c === originCol && r === originRow) continue;
      const p = hexToUnitPos(c, r);
      const { dist, t } = pointToSegmentDist(p.x, p.y, orig.x, orig.y, endX, endY);
      if (dist <= threshold) {
        hits.push({
          col: c,
          row: r,
          distUnits: Number(Math.hypot(p.x - orig.x, p.y - orig.y).toFixed(2)),
          alongUnits: Number((t * len).toFixed(2)),
          perpUnits: Number(dist.toFixed(2))
        });
      }
    }
  }
  hits.sort((a, b) => a.distUnits - b.distUnits);
  return hits;
}

/**
 * Intersects a continuous free-angle directional wedge/cone (AWACS radar, ECM jammer, broadside)
 * overlaid across the hex board.
 */
export function intersectRulerConeHexes({
  originCol,
  originRow,
  angleRad,
  rangeUnits = 7.0,
  halfAngleDeg = 26,
  includeOrigin = false,
  cols = PIT_BOSS_GRID.cols,
  rows = PIT_BOSS_GRID.rows
}) {
  const orig = hexToUnitPos(originCol, originRow);
  const maxR = Math.max(1.0, Number(rangeUnits) || 7.0);
  const halfRad = (Math.max(5, Number(halfAngleDeg) || 26) * Math.PI) / 180;
  const hits = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!includeOrigin && c === originCol && r === originRow) continue;
      const p = hexToUnitPos(c, r);
      const dx = p.x - orig.x;
      const dy = p.y - orig.y;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR + HEX_HIT_RADIUS_UNITS * 0.65) continue;
      const bear = Math.atan2(dy, dx);
      // Slight angular margin proportional to hex footprint at distance
      const hexAngPad = dist > 0.2 ? Math.min(0.24, Math.asin(Math.min(0.95, (HEX_HIT_RADIUS_UNITS * 0.55) / dist))) : Math.PI;
      if (Math.abs(angleDiffRad(bear, angleRad)) <= halfRad + hexAngPad) {
        hits.push({
          col: c,
          row: r,
          distUnits: Number(dist.toFixed(2))
        });
      }
    }
  }
  hits.sort((a, b) => a.distUnits - b.distUnits);
  return hits;
}

/**
 * Intersects a free-centered splash circle (AC-130 105mm, A-6 Cluster Bombs)
 * placed at any continuous unit coordinate (targetX, targetY) within ruler range.
 */
export function intersectRulerCircleHexes({
  centerX,
  centerY,
  radiusUnits = 1.35,
  cols = PIT_BOSS_GRID.cols,
  rows = PIT_BOSS_GRID.rows
}) {
  const rad = Math.max(0.4, Number(radiusUnits) || 1.35);
  const threshold = rad + HEX_HIT_RADIUS_UNITS * 0.72;
  const hits = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p = hexToUnitPos(c, r);
      const dist = Math.hypot(p.x - centerX, p.y - centerY);
      if (dist <= threshold) {
        hits.push({
          col: c,
          row: r,
          distUnits: Number(dist.toFixed(2))
        });
      }
    }
  }
  hits.sort((a, b) => a.distUnits - b.distUnits);
  return hits;
}

/**
 * Resolves the destination hex for a free-ruler blink vector (S-4 Chrono Phase).
 */
export function resolveRulerBlinkHex({
  originCol,
  originRow,
  angleRad,
  distUnits = 4.0,
  cols = PIT_BOSS_GRID.cols,
  rows = PIT_BOSS_GRID.rows
}) {
  const orig = hexToUnitPos(originCol, originRow);
  const tx = orig.x + Math.cos(angleRad) * distUnits;
  const ty = orig.y + Math.sin(angleRad) * distUnits;
  let best = { col: originCol, row: originRow, dist: Infinity };
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p = hexToUnitPos(c, r);
      const d = Math.hypot(p.x - tx, p.y - ty);
      if (d < best.dist) best = { col: c, row: r, dist: d };
    }
  }
  return { col: best.col, row: best.row, facing: radToNearestFacing(angleRad) };
}

/**
 * Returns the legal pre-match deployment column/row bounds for a side.
 * On the 28 x 19 theater, Blue deploys in cols 0..7 and Red in cols 20..27.
 */
export function getDeploymentZoneBounds(map, side = 'p1') {
  const cols = (map && map.cols) || PIT_BOSS_GRID.cols;
  const rows = (map && map.rows) || PIT_BOSS_GRID.rows;
  const depth = cols >= 40
    ? Math.min(18, Math.max(8, Math.floor(cols * 0.36)))
    : Math.min(8, Math.max(4, Math.floor(cols * 0.29)));
  if (side === 'p2') {
    return {
      minCol: Math.max(0, cols - depth),
      maxCol: cols - 1,
      minRow: 0,
      maxRow: rows - 1
    };
  }
  return {
    minCol: 0,
    maxCol: Math.min(cols - 1, depth - 1),
    minRow: 0,
    maxRow: rows - 1
  };
}

export function createDefaultTaskForceShips(cols = PIT_BOSS_GRID.cols, rows = PIT_BOSS_GRID.rows) {
  const midR = Math.floor(rows / 2); // 9 on 19-row board, 16 on 32-row board
  const flankSpread = rows >= 28 ? 5 : 3;
  const upR = Math.max(2, midR - flankSpread);
  const dnR = Math.min(rows - 3, midR + flankSpread);
  const p1CarCol = cols >= 40 ? 3 : Math.min(2, Math.floor(cols * 0.1));
  const p2CarCol = cols >= 40 ? cols - 4 : Math.max(cols - 3, cols - 1 - p1CarCol);
  const escLead = cols >= 40 ? 3 : 2;

  return [
    {
      id: 'p1_s0',
      side: 'p1',
      shipClass: 'carrier',
      col: p1CarCol,
      row: midR,
      facing: 0,
      label: 'CVN-65 ENTERPRISE',
      shortName: 'CVN-65',
      hullCode: 'CVN-65',
      roleLabel: 'AN/SPS-67 RADAR HUB',
      radarHub: true,
      radarNm: 34,
      visNm: 9,
      rcs: 5.0
    },
    {
      id: 'p1_s1',
      side: 'p1',
      shipClass: 'cruiser',
      col: Math.min(p1CarCol + escLead, cols - 1),
      row: upR,
      facing: 0,
      label: 'CG-52 BUNKER HILL',
      shortName: 'CG-52',
      hullCode: 'CG-52',
      roleLabel: 'AEGIS CRUISER',
      radarHub: false,
      radarNm: 38,
      visNm: 9,
      rcs: 3.8
    },
    {
      id: 'p1_s2',
      side: 'p1',
      shipClass: 'frigate',
      col: Math.min(p1CarCol + escLead + 1, cols - 1),
      row: dnR,
      facing: 0,
      label: 'FFG-46 RENTZ',
      shortName: 'FFG-46',
      hullCode: 'FFG-46',
      roleLabel: 'RADAR PICKET FRIGATE',
      radarHub: false,
      radarNm: 26,
      visNm: 8,
      rcs: 2.8
    },
    {
      id: 'p2_s0',
      side: 'p2',
      shipClass: 'carrier',
      col: p2CarCol,
      row: midR,
      facing: 3,
      label: 'CVHG-01 MINSK',
      shortName: 'MINSK',
      hullCode: 'CVHG-01',
      roleLabel: 'SOVIET CARRIER FLAGSHIP',
      radarHub: true,
      radarNm: 32,
      visNm: 9,
      rcs: 5.0
    },
    {
      id: 'p2_s1',
      side: 'p2',
      shipClass: 'cruiser',
      col: Math.max(0, p2CarCol - escLead),
      row: upR,
      facing: 3,
      label: 'CGN-099 KIROV',
      shortName: 'KIROV',
      hullCode: 'CGN-99',
      roleLabel: 'BATTLECRUISER',
      radarHub: false,
      radarNm: 36,
      visNm: 9,
      rcs: 3.8
    },
    {
      id: 'p2_s2',
      side: 'p2',
      shipClass: 'frigate',
      col: Math.max(0, p2CarCol - escLead - 1),
      row: dnR,
      facing: 3,
      label: 'DDG-402 UDALOY',
      shortName: 'UDALOY',
      hullCode: 'DDG-402',
      roleLabel: 'ESCORT DESTROYER',
      radarHub: false,
      radarNm: 26,
      visNm: 8,
      rcs: 2.8
    }
  ];
}

/**
 * Generates a symmetric 1986 Naval CIC sea-chart (defaults to 28 x 19; campaign
 * theaters use spacious 48 x 32 / 96 NM x 64 NM layouts with far-flank carriers).
 */
export function createPitBossMap(theme = 'pacific', opts = {}) {
  const cols = Number.isInteger(opts.cols) && opts.cols >= 12 ? opts.cols : PIT_BOSS_GRID.cols;
  const rows = Number.isInteger(opts.rows) && opts.rows >= 10 ? opts.rows : PIT_BOSS_GRID.rows;
  const isHormuz = theme === 'hormuz';
  const scaleX = cols / PIT_BOSS_GRID.cols;
  const scaleY = rows / PIT_BOSS_GRID.rows;

  const baseIslands = isHormuz
    ? [
        { col: 3, row: 2, name: 'WEST SHOAL' },
        { col: 4, row: 16, name: 'SOUTH REEF' },
        { col: 8, row: 3, name: 'QESHM RIDGE' },
        { col: 9, row: 3, name: 'QESHM RIDGE' },
        { col: 10, row: 4, name: 'QESHM POINT' },
        { col: 9, row: 15, name: 'ABU MUSA' },
        { col: 10, row: 15, name: 'ABU MUSA' },
        { col: 12, row: 6, name: 'SIRRI RIG' },
        { col: 13, row: 9, name: 'TUNB REEF' },
        { col: 14, row: 9, name: 'TUNB REEF' },
        { col: 15, row: 12, name: 'SASSAN RIG' },
        { col: 17, row: 3, name: 'LARAK ROCK' },
        { col: 18, row: 3, name: 'LARAK ROCK' },
        { col: 19, row: 4, name: 'HORMUZ SHOAL' },
        { col: 18, row: 14, name: 'KHASAB REEF' },
        { col: 19, row: 15, name: 'KHASAB REEF' },
        { col: 23, row: 2, name: 'EAST SHOAL' },
        { col: 24, row: 16, name: 'OMAN REEF' }
      ]
    : [
        { col: 3, row: 3, name: 'WEST ATOLL' },
        { col: 4, row: 15, name: 'SOUTH SHOAL' },
        { col: 9, row: 5, name: 'CORAL ATOLL' },
        { col: 10, row: 5, name: 'CORAL ATOLL' },
        { col: 8, row: 13, name: 'DIEGO REEF' },
        { col: 11, row: 10, name: 'CHAGOS SHOAL' },
        { col: 13, row: 9, name: 'RADAR BUOY' },
        { col: 14, row: 9, name: 'RADAR BUOY' },
        { col: 14, row: 3, name: 'NORTH SEAMOUNT' },
        { col: 13, row: 15, name: 'SOUTH SEAMOUNT' },
        { col: 16, row: 8, name: 'EAST SHOAL' },
        { col: 17, row: 13, name: 'MALDIVE REEF' },
        { col: 18, row: 13, name: 'MALDIVE REEF' },
        { col: 19, row: 5, name: 'EAST ATOLL' },
        { col: 23, row: 3, name: 'FAR SHOAL' },
        { col: 24, row: 15, name: 'FAR REEF' }
      ];

  const baseClouds = [
    { col: 6, row: 4 },
    { col: 7, row: 4 },
    { col: 11, row: 2 },
    { col: 12, row: 2 },
    { col: 12, row: 11 },
    { col: 13, row: 12 },
    { col: 15, row: 7 },
    { col: 16, row: 7 },
    { col: 15, row: 16 },
    { col: 16, row: 16 },
    { col: 20, row: 14 },
    { col: 21, row: 14 }
  ];

  const islands = Array.isArray(opts.islands)
    ? opts.islands.map((h) => ({ ...h }))
    : (cols === PIT_BOSS_GRID.cols && rows === PIT_BOSS_GRID.rows
      ? baseIslands
      : baseIslands.map((h) => ({
          col: Math.max(1, Math.min(cols - 2, Math.round(h.col * scaleX))),
          row: Math.max(1, Math.min(rows - 2, Math.round(h.row * scaleY))),
          name: h.name
        })));

  const clouds = Array.isArray(opts.clouds)
    ? opts.clouds.map((h) => ({ ...h }))
    : (cols === PIT_BOSS_GRID.cols && rows === PIT_BOSS_GRID.rows
      ? baseClouds
      : baseClouds.map((h) => ({
          col: Math.max(1, Math.min(cols - 2, Math.round(h.col * scaleX))),
          row: Math.max(1, Math.min(rows - 2, Math.round(h.row * scaleY)))
        })));

  const ships = Array.isArray(opts.ships)
    ? opts.ships.map((s) => ({ ...s }))
    : createDefaultTaskForceShips(cols, rows);
  const carriers = ships.filter((s) => s.shipClass === 'carrier');

  return {
    theme: isHormuz ? 'hormuz' : (theme || 'pacific'),
    title: opts.title || (isHormuz ? 'STRAIT OF HORMUZ • CIC CHART 86-B' : 'INDIAN OCEAN • ENTERPRISE CIC CHART 86-A'),
    cols,
    rows,
    islands,
    clouds,
    ships,
    carriers
  };
}

export function getHexTerrainInfo(map, col, row) {
  if (!map) return { isIsland: false, isCloud: false, isCarrier: false, isShip: false };
  const isIsland = Array.isArray(map.islands) && map.islands.some((h) => h.col === col && h.row === row);
  const isCloud = Array.isArray(map.clouds) && map.clouds.some((h) => h.col === col && h.row === row);
  const allShips = Array.isArray(map.ships) ? map.ships : (Array.isArray(map.carriers) ? map.carriers : []);
  const ship = allShips.find((h) => h.col === col && h.row === row) || null;
  const carrier = Array.isArray(map.carriers) ? map.carriers.find((h) => h.col === col && h.row === row) : null;
  return {
    isIsland,
    isCloud,
    isCarrier: Boolean(carrier),
    carrierSide: carrier ? carrier.side : null,
    isShip: Boolean(ship),
    shipId: ship ? ship.id : null,
    shipSide: ship ? ship.side : null
  };
}
