// ============================================================
// PIT BOSS: HEX-EDGE FORMATION SYNERGY & FLIGHT LOCK ENGINE
// ============================================================
// Pure JS (zero DOM dependencies) shared across Pit Cards, Pit Hub Binder,
// Pit Boss Ready Room, CIC AN/SPS-67 Renderer, WEGO Engine, and Node Server.
//
// Each Pit Card has 6 directional hex edges (relative to aircraft nose):
//   0: NOSE       1: STBD BOW     2: STBD QTR
//   3: SIX        4: PORT QTR     5: PORT BOW
//
// Matching edges between adjacent same-altitude friendly aircraft snap into
// glowing Formation Links and recognized naval shapes (Wingman Pair, Vic,
// Echelon, Diamond / Finger-Four) with synchronized LOCK FLIGHT movement.

import {
  PIT_BOSS_GRID,
  normFacing,
  offsetToAxial,
  axialToOffset,
  stepHexInDir,
  isHexInBounds,
  hexKey,
  computeFlightEnvelope
} from './pitBossHex.js';

export const HEX_LOCAL_EDGE_LABELS = Object.freeze([
  'NOSE (12)',
  'STBD BOW (2)',
  'STBD QTR (4)',
  'SIX (6)',
  'PORT QTR (8)',
  'PORT BOW (10)'
]);

export const HEX_BASE_COLORS = Object.freeze(['red', 'cyan', 'amber', 'emerald']);

export const HEX_EDGE_TYPES = Object.freeze({
  dead: Object.freeze({
    id: 'dead',
    name: 'INACTIVE EDGE',
    shortLabel: 'DEAD',
    color: '#475569',
    glow: 'rgba(71, 85, 105, 0.28)',
    rgb: '100, 116, 139',
    desc: 'Unwired airframe edge. Cannot link with adjacent aircraft.'
  }),
  red: Object.freeze({
    id: 'red',
    name: 'GUN LINK',
    shortLabel: 'GUN',
    color: '#fb3a3a',
    glow: 'rgba(251, 58, 58, 0.55)',
    rgb: '251, 58, 58',
    desc: 'Shared fire control: -1 TN on Guns/IR & +15% weapon damage per link (stacks).'
  }),
  cyan: Object.freeze({
    id: 'cyan',
    name: 'LINK 11',
    shortLabel: 'L11',
    color: '#22d3ee',
    glow: 'rgba(34, 211, 238, 0.55)',
    rgb: '34, 211, 238',
    desc: 'Sensor fusion: +2 NM weapon reach, -1 TN on Radar Missiles & shared AWACS paint.'
  }),
  amber: Object.freeze({
    id: 'amber',
    name: 'SLIPSTREAM',
    shortLabel: 'SLIP',
    color: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.55)',
    rgb: '251, 191, 36',
    desc: 'Aerodynamic draft: +1 Max Move hex & +1 Initiative roll bonus per link.'
  }),
  emerald: Object.freeze({
    id: 'emerald',
    name: 'MUTUAL COVER',
    shortLabel: 'CVR',
    color: '#34d399',
    glow: 'rgba(52, 211, 153, 0.55)',
    rgb: '52, 211, 153',
    desc: 'Wingman tail watch: +1 Flare Save bonus & +1 TN penalty to incoming attackers.'
  }),
  gold: Object.freeze({
    id: 'gold',
    name: 'GOLD WILD',
    shortLabel: 'WILD',
    color: '#fde047',
    glow: 'rgba(253, 224, 71, 0.68)',
    rgb: '253, 224, 71',
    desc: 'Links with ANY active color. Gold-to-Gold grants Universal Synergy (+8% DMG, +1 NM, +1 Init, +1 Flare).'
  }),
  gold_universal: Object.freeze({
    id: 'gold_universal',
    name: 'UNIVERSAL SYNERGY',
    shortLabel: 'UNIV',
    color: '#fef08a',
    glow: 'rgba(254, 240, 138, 0.72)',
    rgb: '254, 240, 138',
    desc: 'Gold-to-Gold universal link: +8% weapon damage, +1 NM reach, +1 Initiative & +1 Flare Save.'
  })
});

export const FORMATION_SHAPES = Object.freeze({
  pair: Object.freeze({
    id: 'pair',
    name: 'WINGMAN PAIR',
    shortLabel: 'PAIR',
    perkDesc: '+1 Initiative tiebreak for linked element.'
  }),
  vic: Object.freeze({
    id: 'vic',
    name: 'VIC / V-FORMATION',
    shortLabel: 'VIC',
    perkDesc: '+10% weapon damage & +1 Initiative across the flight.'
  }),
  echelon: Object.freeze({
    id: 'echelon',
    name: 'ECHELON FLIGHT',
    shortLabel: 'ECHELON',
    perkDesc: '+1 Turn Click maneuverability for the formation.'
  }),
  diamond: Object.freeze({
    id: 'diamond',
    name: 'DIAMOND / FINGER-FOUR',
    shortLabel: 'DIAMOND',
    perkDesc: '-1 TN across ALL weapons & shared target locks / AWACS paint.'
  })
});

function hashStringSeed(str) {
  let h = 0x811c9dc5;
  const s = String(str || 'coronado');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h || 0x19860516;
}

function makeSeededRng(seed) {
  let a = (Number(seed) >>> 0) || 0x19860516;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleInPlace(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Rolls 6 directional hex-edge link colors based on card rarity:
 * - trash:      1-2 active edges, 4-5 dead edges
 * - standard:   3-4 active edges, 2-3 dead edges
 * - milspec:    4-5 active edges, 1-2 dead edges
 * - classified: 5-6 active edges (35% chance of 1 Gold Wild)
 * - topgun:     6 active edges (1 Gold Wild)
 * - mythic:     6 active edges (2-3 Gold Wilds!)
 */
export function rollHexEdgesForRarity(rarity = 'standard', rng = Math.random) {
  const r = String(rarity || 'standard').toLowerCase();
  const pickBase = () => HEX_BASE_COLORS[Math.floor(rng() * HEX_BASE_COLORS.length)];

  let activeCount = 3;
  let goldCount = 0;

  if (r === 'trash') {
    activeCount = rng() < 0.58 ? 1 : 2;
  } else if (r === 'standard') {
    activeCount = rng() < 0.55 ? 3 : 4;
  } else if (r === 'milspec') {
    activeCount = rng() < 0.50 ? 4 : 5;
  } else if (r === 'classified') {
    activeCount = rng() < 0.45 ? 5 : 6;
    goldCount = rng() < 0.35 ? 1 : 0;
  } else if (r === 'topgun') {
    activeCount = 6;
    goldCount = 1;
  } else if (r === 'mythic') {
    activeCount = 6;
    goldCount = rng() < 0.55 ? 2 : 3;
  } else {
    activeCount = 4;
  }

  const edges = [];
  for (let i = 0; i < goldCount; i++) edges.push('gold');
  const baseNeeded = Math.max(0, activeCount - goldCount);
  // Guarantee varied colors while allowing occasional matching pairs for strong wing builds
  for (let i = 0; i < baseNeeded; i++) {
    edges.push(pickBase());
  }
  while (edges.length < 6) {
    edges.push('dead');
  }
  return shuffleInPlace(edges, rng);
}

const VALID_EDGE_SET = new Set(['dead', 'red', 'cyan', 'amber', 'emerald', 'gold']);

export function isValidHexEdgesArray(arr) {
  return Array.isArray(arr) && arr.length === 6 && arr.every((e) => VALID_EDGE_SET.has(e));
}

/**
 * Ensures any Pit Card (newly minted, legacy Vault card, or Pit Boss loaner)
 * has a permanent, deterministic 6-edge Hex Key array.
 */
export function ensureCardHexEdges(card) {
  if (!card || typeof card !== 'object') {
    return ['red', 'cyan', 'amber', 'emerald', 'dead', 'dead'];
  }
  if (isValidHexEdgesArray(card.hexEdges)) {
    return card.hexEdges.slice();
  }
  const seed = hashStringSeed(`${card.id || card.title || card.aircraftId || 'jet'}:${card.rarity || 'standard'}:hexv1`);
  const rng = makeSeededRng(seed);
  const rolled = rollHexEdgesForRarity(card.rarity || 'standard', rng);
  card.hexEdges = rolled.slice();
  return rolled;
}

/**
 * Returns the edge color facing `worldDir` (0=E..5=NE) for an aircraft facing `facing` (0..5).
 */
export function getWorldEdgeColor(hexEdges, facing, worldDir) {
  if (!isValidHexEdgesArray(hexEdges)) return 'dead';
  const localIdx = normFacing(worldDir - facing);
  return hexEdges[localIdx] || 'dead';
}

/**
 * Checks whether two touching hex edges form a legal Formation Link.
 * Returns null if incompatible, 'gold_universal' for Gold+Gold, or matched base color.
 */
export function resolveEdgeLinkColor(edgeA, edgeB) {
  if (!edgeA || !edgeB || edgeA === 'dead' || edgeB === 'dead') return null;
  if (edgeA === 'gold' && edgeB === 'gold') return 'gold_universal';
  if (edgeA === 'gold') return edgeB;
  if (edgeB === 'gold') return edgeA;
  return edgeA === edgeB ? edgeA : null;
}

/**
 * Classifies a connected formation pack of 2+ units into a real naval aviation shape.
 */
export function classifyFormationShape(members) {
  if (!Array.isArray(members) || members.length < 2) return null;
  if (members.length === 2) return FORMATION_SHAPES.pair;

  // Check if all members lie along a single straight hex axis (q, r, or s constant -> Echelon!)
  const ax = members.map((u) => {
    const a = offsetToAxial(u.col, u.row);
    return { q: a.q, r: a.r, s: -a.q - a.r };
  });
  const sameQ = ax.every((a) => a.q === ax[0].q);
  const sameR = ax.every((a) => a.r === ax[0].r);
  const sameS = ax.every((a) => a.s === ax[0].s);
  if (sameQ || sameR || sameS) {
    return FORMATION_SHAPES.echelon;
  }

  if (members.length >= 4) {
    return FORMATION_SHAPES.diamond;
  }
  return FORMATION_SHAPES.vic;
}

export function createEmptyUnitFormationBonus() {
  return {
    links: [],
    packId: null,
    packSize: 1,
    memberIds: [],
    shapeId: null,
    shapeName: null,
    shapeShort: null,
    shapePerkDesc: null,
    gunTnMod: 0,
    radarTnMod: 0,
    allTnMod: 0,
    dmgBonusPct: 0,
    rangeBonusUnits: 0,
    moveBonus: 0,
    turnBonus: 0,
    initBonus: 0,
    flareBonus: 0,
    defenseTnMod: 0,
    sharedLock: false
  };
}

/**
 * Computes all active matching-edge links, connected Formation Packs, recognized
 * naval formation shapes, and stacked per-unit bonuses for `side` (or all sides).
 */
export function computeSideFormations(units, side = null) {
  const alive = (Array.isArray(units) ? units : []).filter(
    (u) => u && u.alive && (side ? u.side === side : true)
  );
  const byCoordKey = new Map();
  for (const u of alive) {
    const k = `${u.side}:${u.altitude}:${hexKey(u.col, u.row)}`;
    if (!byCoordKey.has(k)) byCoordKey.set(k, u);
  }

  const allLinks = [];
  const adjByUnit = new Map(alive.map((u) => [u.id, []]));
  const seenPairs = new Set();

  for (const uA of alive) {
    const edgesA = (uA.sheet && uA.sheet.hexEdges) || uA.hexEdges;
    if (!isValidHexEdgesArray(edgesA)) continue;

    for (let dir = 0; dir < 6; dir++) {
      const nb = stepHexInDir(uA.col, uA.row, dir);
      const uB = byCoordKey.get(`${uA.side}:${uA.altitude}:${hexKey(nb.col, nb.row)}`);
      if (!uB || uB.id === uA.id) continue;

      const pairKey = uA.id < uB.id ? `${uA.id}|${uB.id}` : `${uB.id}|${uA.id}`;
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);

      const edgesB = (uB.sheet && uB.sheet.hexEdges) || uB.hexEdges;
      if (!isValidHexEdgesArray(edgesB)) continue;

      const oppDir = (dir + 3) % 6;
      const colA = getWorldEdgeColor(edgesA, uA.facing, dir);
      const colB = getWorldEdgeColor(edgesB, uB.facing, oppDir);
      const matched = resolveEdgeLinkColor(colA, colB);
      if (!matched) continue;

      const linkRec = {
        aId: uA.id,
        bId: uB.id,
        side: uA.side,
        altitude: uA.altitude,
        dirFromA: dir,
        dirFromB: oppDir,
        color: matched,
        rawA: colA,
        rawB: colB,
        isUniversal: matched === 'gold_universal'
      };
      allLinks.push(linkRec);
      adjByUnit.get(uA.id).push({ partner: uB, worldDir: dir, link: linkRec });
      adjByUnit.get(uB.id).push({ partner: uA, worldDir: oppDir, link: linkRec });
    }
  }

  // Group connected components into Formation Packs
  const visited = new Set();
  const packs = [];
  const byUnitId = new Map();
  const unitById = new Map(alive.map((u) => [u.id, u]));

  for (const u of alive) {
    byUnitId.set(u.id, createEmptyUnitFormationBonus());
  }

  let packCounter = 0;
  for (const u of alive) {
    if (visited.has(u.id)) continue;
    const neighbors = adjByUnit.get(u.id) || [];
    if (neighbors.length === 0) {
      visited.add(u.id);
      continue;
    }

    const compIds = [];
    const queue = [u.id];
    visited.add(u.id);
    while (queue.length > 0) {
      const curId = queue.shift();
      compIds.push(curId);
      for (const edge of (adjByUnit.get(curId) || [])) {
        if (!visited.has(edge.partner.id)) {
          visited.add(edge.partner.id);
          queue.push(edge.partner.id);
        }
      }
    }

    const members = compIds.map((id) => unitById.get(id)).filter(Boolean);
    const shape = classifyFormationShape(members);
    const compSet = new Set(compIds);
    const packLinks = allLinks.filter((l) => compSet.has(l.aId) && compSet.has(l.bId));
    const packId = `${u.side}_pack_${packCounter++}`;

    packs.push({
      packId,
      side: u.side,
      altitude: u.altitude,
      memberIds: compIds,
      members,
      links: packLinks,
      shape
    });

    for (const member of members) {
      const b = byUnitId.get(member.id);
      b.packId = packId;
      b.packSize = members.length;
      b.memberIds = compIds.slice();
      if (shape) {
        b.shapeId = shape.id;
        b.shapeName = shape.name;
        b.shapeShort = shape.shortLabel;
        b.shapePerkDesc = shape.perkDesc;
      }

      // Accumulate linear stacked bonuses from every matched edge touching this jet
      for (const adj of (adjByUnit.get(member.id) || [])) {
        const c = adj.link.color;
        b.links.push({
          partnerId: adj.partner.id,
          partnerCallsign: (adj.partner.sheet && adj.partner.sheet.callsign) || adj.partner.id,
          worldDir: adj.worldDir,
          color: c,
          isUniversal: adj.link.isUniversal
        });
        if (c === 'red') {
          b.gunTnMod -= 1;
          b.dmgBonusPct += 15;
        } else if (c === 'cyan') {
          b.radarTnMod -= 1;
          b.rangeBonusUnits += 1.0; // +2.0 NM
          b.sharedLock = true;
        } else if (c === 'amber') {
          b.moveBonus += 1;
          b.initBonus += 1;
        } else if (c === 'emerald') {
          b.flareBonus += 1;
          b.defenseTnMod += 1;
        } else if (c === 'gold_universal') {
          b.dmgBonusPct += 8;
          b.rangeBonusUnits += 0.5; // +1.0 NM
          b.initBonus += 1;
          b.flareBonus += 1;
        }
      }

      // Named Formation Shape tactical perk
      if (shape) {
        if (shape.id === 'pair') {
          b.initBonus += 1;
        } else if (shape.id === 'vic') {
          b.dmgBonusPct += 10;
          b.initBonus += 1;
        } else if (shape.id === 'echelon') {
          b.turnBonus += 1;
        } else if (shape.id === 'diamond') {
          b.allTnMod -= 1;
          b.sharedLock = true;
        }
      }
    }
  }

  return { links: allLinks, packs, byUnitId };
}

/**
 * Rotates an axial hex offset (dq, dr) clockwise by `steps` 60-degree increments.
 * Uses exact cube rotation: (q, r, s) -> (-r, -s, -q) for +1 clockwise click (E->SE->SW->W->NW->NE).
 */
export function rotateAxialOffset(dq, dr, steps) {
  let q = dq;
  let r = dr;
  let s = -dq - dr;
  const k = normFacing(steps);
  for (let i = 0; i < k; i++) {
    const nq = -r;
    const nr = -s;
    const ns = -q;
    q = nq;
    r = nr;
    s = ns;
  }
  return { dq: q || 0, dr: r || 0 };
}

/**
 * Computes rigid-body destination hexes & facings for every member of a locked flight
 * when the Flight Lead moves to (leadDestCol, leadDestRow, leadDestFacing).
 */
export function computeRigidFormationTargets(
  leadUnit,
  memberUnits,
  leadDestCol,
  leadDestRow,
  leadDestFacing,
  cols = PIT_BOSS_GRID.cols,
  rows = PIT_BOSS_GRID.rows
) {
  if (!leadUnit || !Array.isArray(memberUnits) || memberUnits.length === 0) {
    return { valid: false, targetsByUnitId: new Map() };
  }
  const leadStartAx = offsetToAxial(leadUnit.col, leadUnit.row);
  const leadEndAx = offsetToAxial(leadDestCol, leadDestRow);
  const deltaClicks = normFacing(leadDestFacing - leadUnit.facing);
  const targetsByUnitId = new Map();
  const occupied = new Set();

  for (const m of memberUnits) {
    const mAx = offsetToAxial(m.col, m.row);
    const rel = rotateAxialOffset(mAx.q - leadStartAx.q, mAx.r - leadStartAx.r, deltaClicks);
    const destOff = axialToOffset(leadEndAx.q + rel.dq, leadEndAx.r + rel.dr);
    if (!isHexInBounds(destOff.col, destOff.row, cols, rows)) {
      return { valid: false, targetsByUnitId: new Map() };
    }
    const okKey = hexKey(destOff.col, destOff.row);
    if (occupied.has(okKey)) {
      return { valid: false, targetsByUnitId: new Map() };
    }
    occupied.add(okKey);
    targetsByUnitId.set(m.id, {
      unitId: m.id,
      col: destOff.col,
      row: destOff.row,
      facing: normFacing(m.facing + deltaClicks)
    });
  }
  return { valid: true, targetsByUnitId };
}

/**
 * Computes the legal flight envelope for a LOCKED formation pack moved via `leadUnit`.
 * Uses the slowest member's move/turn limits (plus active Amber Slipstream / Echelon bonuses)
 * and keeps every wingman strictly inside board bounds.
 */
export function computeLockedFlightEnvelope({
  leadUnit,
  memberUnits,
  getLimitsFn,
  formationByUnitId = null,
  useAfterburner = false,
  cols = PIT_BOSS_GRID.cols,
  rows = PIT_BOSS_GRID.rows
}) {
  if (!leadUnit || !Array.isArray(memberUnits) || memberUnits.length <= 1) {
    return null;
  }

  let minMove = 1;
  let maxMove = 99;
  let turnClicks = 99;
  for (const m of memberUnits) {
    const baseLim = getLimitsFn(m, useAfterburner);
    const bonus = formationByUnitId ? formationByUnitId.get(m.id) : null;
    const effMax = baseLim.maxMove + ((bonus && bonus.moveBonus) || 0);
    const effTurn = baseLim.turnClicks + ((bonus && bonus.turnBonus) || 0);
    minMove = Math.max(minMove, baseLim.minMove);
    maxMove = Math.min(maxMove, effMax);
    turnClicks = Math.min(turnClicks, effTurn);
  }
  maxMove = Math.max(minMove, maxMove);
  turnClicks = Math.max(1, turnClicks);

  const rawEnv = computeFlightEnvelope({
    col: leadUnit.col,
    row: leadUnit.row,
    facing: leadUnit.facing,
    minMove,
    maxMove,
    turnClicks,
    cols,
    rows
  });

  const destinations = new Map();
  const byHex = new Map();
  for (const [dKey, entry] of rawEnv.destinations.entries()) {
    const rigid = computeRigidFormationTargets(
      leadUnit,
      memberUnits,
      entry.col,
      entry.row,
      entry.facing,
      cols,
      rows
    );
    if (!rigid.valid) continue;
    const wrapped = { ...entry, formationTargets: rigid.targetsByUnitId };
    destinations.set(dKey, wrapped);
    const hk = hexKey(entry.col, entry.row);
    if (!byHex.has(hk)) byHex.set(hk, []);
    byHex.get(hk).push(wrapped);
  }

  return { destinations, byHex, minMove, maxMove, turnClicks };
}

/**
 * Previews which adjacent friendly aircraft would link with `unit` if placed/moved
 * to `(candCol, candRow, candFacing, candAltitude)`.
 */
export function previewCandidateFormationLinks(unit, candCol, candRow, candFacing, candAltitude, allUnits) {
  const edgesA = (unit && unit.sheet && unit.sheet.hexEdges) || (unit && unit.hexEdges);
  if (!isValidHexEdgesArray(edgesA)) return [];
  const matches = [];
  for (let dir = 0; dir < 6; dir++) {
    const nb = stepHexInDir(candCol, candRow, dir);
    const partner = (allUnits || []).find(
      (u) => u.alive && u.id !== unit.id && u.side === unit.side && u.altitude === candAltitude && u.col === nb.col && u.row === nb.row
    );
    if (!partner) continue;
    const edgesB = (partner.sheet && partner.sheet.hexEdges) || partner.hexEdges;
    if (!isValidHexEdgesArray(edgesB)) continue;
    const colA = getWorldEdgeColor(edgesA, candFacing, dir);
    const colB = getWorldEdgeColor(edgesB, partner.facing, (dir + 3) % 6);
    const matched = resolveEdgeLinkColor(colA, colB);
    if (matched) {
      matches.push({
        partner,
        worldDir: dir,
        color: matched
      });
    }
  }
  return matches;
}

/**
 * Formats a concise one-line synergy summary string for CIC readouts and sidebar badges.
 */
export function formatFormationBonusSummary(bonus) {
  if (!bonus || bonus.packSize < 2) return '';
  const parts = [];
  if (bonus.dmgBonusPct > 0) parts.push(`+${bonus.dmgBonusPct}% DMG`);
  if (bonus.allTnMod < 0) parts.push(`${bonus.allTnMod} ALL TN`);
  if (bonus.gunTnMod < 0) parts.push(`${bonus.gunTnMod} GUN/IR TN`);
  if (bonus.radarTnMod < 0) parts.push(`${bonus.radarTnMod} BVR TN`);
  if (bonus.rangeBonusUnits > 0) parts.push(`+${(bonus.rangeBonusUnits * PIT_BOSS_GRID.nmPerHex).toFixed(0)} NM`);
  if (bonus.moveBonus > 0) parts.push(`+${bonus.moveBonus} HEX`);
  if (bonus.turnBonus > 0) parts.push(`+${bonus.turnBonus} TURN`);
  if (bonus.initBonus > 0) parts.push(`+${bonus.initBonus} INIT`);
  if (bonus.flareBonus > 0) parts.push(`+${bonus.flareBonus} FLARE`);
  if (bonus.defenseTnMod > 0) parts.push(`+${bonus.defenseTnMod} DEF TN`);
  return parts.join(' • ');
}
