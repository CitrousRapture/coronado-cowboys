import assert from 'node:assert/strict';
import test from 'node:test';

import {
  rollHexEdgesForRarity,
  isValidHexEdgesArray,
  ensureCardHexEdges,
  getWorldEdgeColor,
  resolveEdgeLinkColor,
  classifyFormationShape,
  computeSideFormations,
  rotateAxialOffset,
  computeRigidFormationTargets,
  computeLockedFlightEnvelope,
  previewCandidateFormationLinks,
  formatFormationBonusSummary
} from '../src/pitboss/pitBossFormations.js';
import { stepHexInDir } from '../src/pitboss/pitBossHex.js';
import {
  createPitBossMatch,
  getUnitEffectiveMoveLimits,
  computeAttackBreakdown,
  resolvePitBossTurn,
  movePieceInPlacement,
  collectReplayEventBatch
} from '../src/pitboss/pitBossEngine.js';
import { computeCinemaFocus, computeWarTableDimensions } from '../src/pitboss/pitBossWarTableMath.js';
import { buildPitBossDatasheet } from '../src/pitboss/pitBossUnits.js';
import { mintCardFromSortieSnapshot, createRentalCadetCard } from '../src/pit/cardSchema.js';
import { CHASE_CARD_BLUEPRINTS, instantiateBlueprintCard } from '../src/pit/chaseCards.js';
import { normalizePitVault } from '../src/pit/cardVault.js';

function makeDeterministicRng(seed = 42) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('rollHexEdgesForRarity obeys rarity active-edge & Gold Wild scaling across all 6 tiers', () => {
  const rng = makeDeterministicRng(1986);
  const rules = {
    trash: { minAct: 1, maxAct: 2, minGold: 0, maxGold: 0 },
    standard: { minAct: 3, maxAct: 4, minGold: 0, maxGold: 0 },
    milspec: { minAct: 4, maxAct: 5, minGold: 0, maxGold: 0 },
    classified: { minAct: 5, maxAct: 6, minGold: 0, maxGold: 1 },
    topgun: { minAct: 6, maxAct: 6, minGold: 1, maxGold: 1 },
    mythic: { minAct: 6, maxAct: 6, minGold: 2, maxGold: 3 }
  };

  for (const [rarity, spec] of Object.entries(rules)) {
    for (let i = 0; i < 40; i++) {
      const edges = rollHexEdgesForRarity(rarity, rng);
      assert.equal(isValidHexEdgesArray(edges), true, `invalid edges for ${rarity}`);
      const active = edges.filter((e) => e !== 'dead').length;
      const golds = edges.filter((e) => e === 'gold').length;
      assert.ok(active >= spec.minAct && active <= spec.maxAct, `${rarity} active=${active}`);
      assert.ok(golds >= spec.minGold && golds <= spec.maxGold, `${rarity} golds=${golds}`);
    }
  }
});

test('minted, forged, rental, legacy vault cards & datasheets always carry valid 6-edge Hex Keys', () => {
  const minted = mintCardFromSortieSnapshot({
    aircraftId: 'f14',
    aircraftName: 'F-14A Tomcat',
    callsign: 'ICE',
    kills: 120,
    score: 25000,
    level: 10,
    weapons: { vulcan: 4, sidewinder: 2 }
  });
  assert.equal(isValidHexEdgesArray(minted.hexEdges), true);

  const mythicBp = CHASE_CARD_BLUEPRINTS.find((b) => b.rarity === 'mythic');
  const forgedMythic = instantiateBlueprintCard(mythicBp, 'dust_roll');
  assert.equal(isValidHexEdgesArray(forgedMythic.hexEdges), true);
  assert.equal(forgedMythic.hexEdges.filter((e) => e !== 'dead').length, 6);
  const mythicGolds = forgedMythic.hexEdges.filter((e) => e === 'gold').length;
  assert.ok(mythicGolds >= 2 && mythicGolds <= 3);

  const rental = createRentalCadetCard();
  assert.equal(isValidHexEdgesArray(rental.hexEdges), true);

  // Legacy saved vault card without hexEdges gets deterministically backfilled
  const legacyCard = { id: 'legacy_01', rarity: 'topgun', aircraftId: 'f14', title: 'LEGACY' };
  const v1 = normalizePitVault({ cards: [legacyCard] });
  const v2 = normalizePitVault({ cards: [{ ...legacyCard }] });
  assert.equal(isValidHexEdgesArray(v1.cards[0].hexEdges), true);
  assert.deepEqual(v1.cards[0].hexEdges, v2.cards[0].hexEdges);
  assert.equal(v1.cards[0].hexEdges.filter((e) => e === 'gold').length, 1);

  const sheet = buildPitBossDatasheet(forgedMythic);
  assert.deepEqual(sheet.hexEdges, forgedMythic.hexEdges);
});

test('edge rotation, matching rules, Gold-to-Gold universal synergy, same-altitude enforcement, and uncapped stacking', () => {
  assert.equal(resolveEdgeLinkColor('dead', 'gold'), null);
  assert.equal(resolveEdgeLinkColor('red', 'cyan'), null);
  assert.equal(resolveEdgeLinkColor('red', 'red'), 'red');
  assert.equal(resolveEdgeLinkColor('gold', 'cyan'), 'cyan');
  assert.equal(resolveEdgeLinkColor('gold', 'gold'), 'gold_universal');

  // Local edge 0 = NOSE faces worldDir === facing
  const edges = ['red', 'cyan', 'amber', 'emerald', 'dead', 'gold'];
  assert.equal(getWorldEdgeColor(edges, 0, 0), 'red');
  assert.equal(getWorldEdgeColor(edges, 2, 2), 'red'); // rotated facing=2 (SW), nose is at worldDir=2
  assert.equal(getWorldEdgeColor(edges, 2, 3), 'cyan');

  // Build 4 same-side jets: u0 at center (6,6) surrounded by 3 red-linked wingmen -> uncapped 3x red stacking!
  const n0 = stepHexInDir(6, 6, 0);
  const n1 = stepHexInDir(6, 6, 1);
  const n5 = stepHexInDir(6, 6, 5);
  const makeUnit = (id, col, row, facing, altitude, hexEdges) => ({
    id,
    side: 'p1',
    alive: true,
    col,
    row,
    facing,
    altitude,
    sheet: { callsign: id.toUpperCase(), hexEdges }
  });

  const units = [
    makeUnit('lead', 6, 6, 0, 1, ['red', 'red', 'dead', 'dead', 'dead', 'red']),
    makeUnit('w1', n0.col, n0.row, 0, 1, ['dead', 'dead', 'dead', 'red', 'dead', 'dead']), // touches lead dir 0 <-> w1 dir 3
    makeUnit('w2', n1.col, n1.row, 0, 1, ['dead', 'dead', 'dead', 'dead', 'red', 'dead']), // touches lead dir 1 <-> w2 dir 4
    makeUnit('w3', n5.col, n5.row, 0, 1, ['dead', 'dead', 'red', 'dead', 'dead', 'dead'])  // touches lead dir 5 <-> w3 dir 2
  ];

  const f = computeSideFormations(units, 'p1');
  const leadBonus = f.byUnitId.get('lead');
  assert.equal(leadBonus.packSize, 4);
  assert.equal(leadBonus.shapeId, 'diamond');
  assert.equal(leadBonus.gunTnMod, -3); // 3x uncapped red links!
  assert.equal(leadBonus.dmgBonusPct, 45); // 3 * +15% = +45%
  assert.equal(leadBonus.allTnMod, -1); // Diamond perk!
  assert.equal(leadBonus.sharedLock, true);

  // Altitude mismatch breaks link immediately
  units[1].altitude = 0;
  const fAlt = computeSideFormations(units, 'p1');
  assert.equal(fAlt.byUnitId.get('lead').packSize, 3);
  assert.equal(fAlt.byUnitId.get('lead').shapeId, 'vic');
  assert.equal(fAlt.byUnitId.get('w1').packSize, 1);

  // Gold-to-Gold link grants universal synergy across all 4 stats
  const goldPair = [
    makeUnit('g1', 6, 6, 0, 1, ['gold', 'dead', 'dead', 'dead', 'dead', 'dead']),
    makeUnit('g2', n0.col, n0.row, 0, 1, ['dead', 'dead', 'dead', 'gold', 'dead', 'dead'])
  ];
  const gf = computeSideFormations(goldPair, 'p1');
  const g1b = gf.byUnitId.get('g1');
  assert.equal(g1b.shapeId, 'pair');
  assert.equal(g1b.dmgBonusPct, 8);
  assert.equal(g1b.rangeBonusUnits, 0.5);
  assert.equal(g1b.initBonus, 2); // +1 gold_universal + +1 pair
  assert.equal(g1b.flareBonus, 1);
  assert.ok(formatFormationBonusSummary(g1b).includes('+8% DMG'));
});

test('classifyFormationShape distinguishes Pair, Echelon, Vic, and Diamond accurately', () => {
  const a0 = { col: 5, row: 6 };
  const a1 = stepHexInDir(a0.col, a0.row, 0); // East
  const a2 = stepHexInDir(a1.col, a1.row, 0); // Straight line East -> Echelon!
  const b2 = stepHexInDir(a0.col, a0.row, 1); // SE off-axis -> Vic!
  const b3 = stepHexInDir(a1.col, a1.row, 1); // 4th non-colinear -> Diamond!

  assert.equal(classifyFormationShape([a0, a1]).id, 'pair');
  assert.equal(classifyFormationShape([a0, a1, a2]).id, 'echelon');
  assert.equal(classifyFormationShape([a0, a1, b2]).id, 'vic');
  assert.equal(classifyFormationShape([a0, a1, b2, b3]).id, 'diamond');
});

test('rotateAxialOffset & computeRigidFormationTargets preserve exact relative geometry & edge links across turns', () => {
  // Rotating (1, 0) [East] clockwise 6 times returns to (1, 0)
  let dq = 1;
  let dr = 0;
  for (let i = 0; i < 6; i++) {
    const nxt = rotateAxialOffset(dq, dr, 1);
    dq = nxt.dq;
    dr = nxt.dr;
  }
  assert.equal(dq, 1);
  assert.equal(dr, 0);

  const match = createPitBossMatch({ format: '2v2', startInPlacement: true });
  const [u0, u1] = match.units.filter((u) => u.side === 'p1');
  // Snap u0 at (4, 8) facing 0 and u1 at SE neighbor facing 0
  const se = stepHexInDir(4, 8, 1);
  u0.sheet.hexEdges = ['red', 'cyan', 'emerald', 'amber', 'dead', 'red'];
  u1.sheet.hexEdges = ['cyan', 'amber', 'red', 'emerald', 'cyan', 'dead']; // dir 4 = cyan matches u0 dir 1 = cyan!
  movePieceInPlacement(match, 'p1', { pieceKind: 'unit', pieceId: u0.id, col: 4, row: 8, facing: 0, altitude: 1 });
  movePieceInPlacement(match, 'p1', { pieceKind: 'unit', pieceId: u1.id, col: se.col, row: se.row, facing: 0, altitude: 1 });

  const preLinks = computeSideFormations(match.units, 'p1');
  assert.equal(preLinks.packs.length, 1);
  assert.equal(preLinks.links[0].color, 'cyan');

  // Preview candidate link helper detects the match
  const preview = previewCandidateFormationLinks(u0, 4, 8, 0, 1, match.units);
  assert.equal(preview.length, 1);
  assert.equal(preview[0].color, 'cyan');

  // Rotate & translate rigid formation to (7, 9, facing=1) and confirm link stays intact!
  const rigid = computeRigidFormationTargets(u0, [u0, u1], 7, 9, 1, match.map.cols, match.map.rows);
  assert.equal(rigid.valid, true);
  const t0 = rigid.targetsByUnitId.get(u0.id);
  const t1 = rigid.targetsByUnitId.get(u1.id);
  u0.col = t0.col; u0.row = t0.row; u0.facing = t0.facing;
  u1.col = t1.col; u1.row = t1.row; u1.facing = t1.facing;

  const postLinks = computeSideFormations(match.units, 'p1');
  assert.equal(postLinks.packs.length, 1);
  assert.equal(postLinks.links[0].color, 'cyan');
});

test('resolvePitBossTurn moves LOCK FLIGHT on slowest member Beat and applies formation combat bonuses', () => {
  const match = createPitBossMatch({ format: '2v2', seed: 99911 });
  const p1Units = match.units.filter((u) => u.side === 'p1');
  const p2Units = match.units.filter((u) => u.side === 'p2');

  // Put p1[0] (F-14A, ace/line) & p1[1] (E-2C, recon/slow) into a Red+Amber+Cyan linked pair
  p1Units[0].sheet.beatClass = 'ace';
  p1Units[1].sheet.beatClass = 'line';
  p1Units[0].sheet.hexEdges = ['red', 'red', 'amber', 'dead', 'dead', 'dead'];
  p1Units[1].sheet.hexEdges = ['dead', 'dead', 'dead', 'dead', 'red', 'dead'];

  const startLeadCol = 6;
  const startLeadRow = 9;
  const se = stepHexInDir(startLeadCol, startLeadRow, 1);
  p1Units[0].col = startLeadCol; p1Units[0].row = startLeadRow; p1Units[0].facing = 0; p1Units[0].altitude = 1;
  p1Units[1].col = se.col; p1Units[1].row = se.row; p1Units[1].facing = 0; p1Units[1].altitude = 1;

  // Put enemy close in front so Beat 3 guns engage with GUN LINK bonus!
  p2Units[0].col = 11; p2Units[0].row = 9; p2Units[0].facing = 3; p2Units[0].altitude = 1;
  p2Units[1].col = 15; p2Units[1].row = 12; p2Units[1].facing = 3; p2Units[1].altitude = 1;

  const forms = computeSideFormations(match.units, 'p1');
  assert.equal(forms.packs.length, 1);
  const env = computeLockedFlightEnvelope({
    leadUnit: p1Units[0],
    memberUnits: p1Units,
    getLimitsFn: (u, ab) => getUnitEffectiveMoveLimits(u, ab, null),
    formationByUnitId: forms.byUnitId,
    useAfterburner: false,
    cols: match.map.cols,
    rows: match.map.rows
  });
  assert.ok(env && env.destinations.size > 0);

  // Pick a legal forward destination for lead
  const straight = Array.from(env.destinations.values()).find((d) => d.facing === 0 && d.steps >= 2);
  assert.ok(straight, 'expected legal straight locked flight destination');

  const p1Orders = {
    units: {
      [p1Units[0].id]: {
        destCol: straight.col,
        destRow: straight.row,
        destFacing: straight.facing,
        altitude: 1,
        weaponId: p1Units[0].weapons[0].id,
        targetUnitId: p2Units[0].id,
        lockedFlightLeadId: p1Units[0].id
      },
      [p1Units[1].id]: {
        destCol: straight.formationTargets.get(p1Units[1].id).col,
        destRow: straight.formationTargets.get(p1Units[1].id).row,
        destFacing: straight.formationTargets.get(p1Units[1].id).facing,
        altitude: 1,
        weaponId: p1Units[1].weapons[0].id,
        targetUnitId: p2Units[0].id,
        lockedFlightLeadId: p1Units[0].id
      }
    }
  };

  const { nextState, replay } = resolvePitBossTurn(match, p1Orders, { units: {} });

  // Both locked wingmen MUST move on the SAME beat (Beat 1 because p1[1] is line!)
  const p1MoveEvts = replay.events.filter((e) => e.type === 'move' && e.side === 'p1');
  assert.equal(p1MoveEvts.length, 2);
  assert.equal(p1MoveEvts[0].beat, 'BEAT 1');
  assert.equal(p1MoveEvts[1].beat, 'BEAT 1');
  assert.equal(p1MoveEvts[0].lockedFlightLeadId, p1Units[0].id);
  assert.equal(p1MoveEvts[1].lockedFlightLeadId, p1Units[0].id);

  // Post-move formation stays intact and logs formation_active
  const postForms = computeSideFormations(nextState.units, 'p1');
  assert.equal(postForms.packs.length, 1);
  assert.ok(replay.events.some((e) => e.type === 'formation_active' && e.side === 'p1'));

  // Verify computeAttackBreakdown directly reflects GUN LINK (-1 TN, +15% DMG)
  const afterLead = nextState.units.find((u) => u.id === p1Units[0].id);
  const afterEnemy = nextState.units.find((u) => u.id === p2Units[0].id);
  const brkNoForm = computeAttackBreakdown(afterLead, afterEnemy, afterLead.weapons[0], nextState.map);
  const brkWithForm = computeAttackBreakdown(afterLead, afterEnemy, afterLead.weapons[0], nextState.map, {
    attackerFormation: postForms.byUnitId.get(afterLead.id)
  });
  if (brkNoForm.valid && brkWithForm.valid) {
    assert.equal(brkWithForm.dmgBonusPct, 15);
    assert.ok(brkWithForm.modifiers.some((m) => m.label === 'GUN LINK' && m.val === -1));
  }
});

test('locked flight emits contiguous replay move events with Lead first and batches simultaneously', () => {
  const match = createPitBossMatch({ format: '4v4', seed: 77421 });
  const p1Units = match.units.filter((u) => u.side === 'p1');
  const p2Units = match.units.filter((u) => u.side === 'p2');

  // Put p1[0] and p1[2] (non-adjacent in array order!) in a locked formation, with unlocked p1[1] in between
  p1Units[0].sheet.beatClass = 'line';
  p1Units[1].sheet.beatClass = 'line';
  p1Units[2].sheet.beatClass = 'line';
  p1Units[3].sheet.beatClass = 'line';
  p1Units[0].sheet.hexEdges = ['red', 'red', 'red', 'red', 'red', 'red'];
  p1Units[2].sheet.hexEdges = ['red', 'red', 'red', 'red', 'red', 'red'];

  const leadCol = 7;
  const leadRow = 8;
  const wingHex = stepHexInDir(leadCol, leadRow, 1);
  p1Units[0].col = leadCol; p1Units[0].row = leadRow; p1Units[0].facing = 0; p1Units[0].altitude = 1;
  p1Units[2].col = wingHex.col; p1Units[2].row = wingHex.row; p1Units[2].facing = 0; p1Units[2].altitude = 1;
  // Park p1[1] and p1[3] far away so they are not linked
  p1Units[1].col = 3; p1Units[1].row = 3; p1Units[1].facing = 0; p1Units[1].altitude = 1;
  p1Units[3].col = 3; p1Units[3].row = 14; p1Units[3].facing = 0; p1Units[3].altitude = 1;

  // Use p1[2] as Flight Lead even though p1[0] appears earlier in match.units
  const forms = computeSideFormations(match.units, 'p1');
  const lockedPack = forms.packs.find((p) => p.memberIds.includes(p1Units[0].id) && p.memberIds.includes(p1Units[2].id));
  assert.ok(lockedPack, 'expected p1[0] and p1[2] to link');

  const env = computeLockedFlightEnvelope({
    leadUnit: p1Units[2],
    memberUnits: [p1Units[0], p1Units[2]],
    getLimitsFn: (u, ab) => getUnitEffectiveMoveLimits(u, ab, null),
    formationByUnitId: forms.byUnitId,
    useAfterburner: false,
    cols: match.map.cols,
    rows: match.map.rows
  });
  const straight = Array.from(env.destinations.values()).find((d) => d.facing === 0 && d.steps >= 2);
  assert.ok(straight, 'expected straight locked flight destination');

  const p1Orders = {
    units: {
      [p1Units[2].id]: {
        destCol: straight.col,
        destRow: straight.row,
        destFacing: straight.facing,
        altitude: 1,
        lockedFlightLeadId: p1Units[2].id
      },
      [p1Units[0].id]: {
        destCol: straight.formationTargets.get(p1Units[0].id).col,
        destRow: straight.formationTargets.get(p1Units[0].id).row,
        destFacing: straight.formationTargets.get(p1Units[0].id).facing,
        altitude: 1,
        lockedFlightLeadId: p1Units[2].id
      }
    }
  };

  const { nextState, replay } = resolvePitBossTurn(match, p1Orders, { units: {} });
  const firstLockedIdx = replay.events.findIndex(
    (e) => e.type === 'move' && e.side === 'p1' && e.lockedFlightLeadId === p1Units[2].id
  );
  assert.ok(firstLockedIdx >= 0, 'expected locked move events in replay');

  // Flight Lead must be emitted first, immediately followed by locked wingman
  const batchInfo = collectReplayEventBatch(replay.events, firstLockedIdx);
  assert.equal(batchInfo.isLockedFlightBatch, true);
  assert.equal(batchInfo.batch.length, 2);
  assert.equal(batchInfo.nextIdx, firstLockedIdx + 2);
  assert.equal(batchInfo.batch[0].unitId, p1Units[2].id);
  assert.equal(batchInfo.batch[1].unitId, p1Units[0].id);
  assert.equal(batchInfo.displayEvent.flightMoves.length, 2);
  assert.ok(batchInfo.displayEvent.text.includes('locked'));

  // Unlocked single moves remain unbatched (length 1)
  const soloIdx = replay.events.findIndex(
    (e) => e.type === 'move' && e.side === 'p1' && e.unitId === p1Units[1].id
  );
  assert.ok(soloIdx >= 0);
  const soloInfo = collectReplayEventBatch(replay.events, soloIdx);
  assert.equal(soloInfo.isLockedFlightBatch, false);
  assert.equal(soloInfo.batch.length, 1);
  assert.equal(soloInfo.nextIdx, soloIdx + 1);

  // Cinema Dip computes finite centroid focus covering the simultaneous locked flight
  const dims = computeWarTableDimensions(nextState.map.cols, nextState.map.rows);
  const focus = computeCinemaFocus(nextState, batchInfo.displayEvent, dims);
  assert.ok(Number.isFinite(focus.x) && Number.isFinite(focus.y) && Number.isFinite(focus.z));
  assert.ok(focus.dist > 0);
  // Ensure p2 units didn't break test assumptions
  assert.equal(p2Units.length, 4);
});

