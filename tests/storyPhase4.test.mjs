import test from 'node:test';
import assert from 'node:assert/strict';
import {
  wrapTextLines,
  wrapCanvasText,
  stepIcemanWingman,
  computeNinjaGrade,
  computeVolleyballGrade,
  computeOClubGrade
} from '../src/story/storyHelpers.js';
import { pickBestStoryGrade, summarizeStoryCampaign } from '../src/data/storyMissions.js';

const fixedCharWidth = (s) => s.length * 8;

test('wrapTextLines keeps short text on a single line and wraps long dialogue into 2 lines', () => {
  const shortLines = wrapTextLines('Alert 5 launch!', 240, fixedCharWidth, 2);
  assert.deepEqual(shortLines, ['Alert 5 launch!']);

  const wrapped = wrapTextLines(
    '"Mustang, I got two unidentified bogeys closing fast from the north. Those are MiG-28s!"',
    360,
    fixedCharWidth,
    2
  );
  assert.equal(wrapped.length, 2);
  assert.ok(fixedCharWidth(wrapped[0]) <= 360);
  assert.ok(fixedCharWidth(wrapped[1]) <= 360);
});

test('wrapCanvasText delegates to ctx.measureText and truncates overflow gracefully with ellipsis', () => {
  const mockCtx = { measureText: (s) => ({ width: s.length * 10 }) };
  const lines = wrapCanvasText(
    mockCtx,
    'Massive gravitational spike directly above Sector S-4 with an emerald tractor beam locked onto the dry lakebed!',
    220,
    2
  );
  assert.equal(lines.length, 2);
  assert.ok(lines[1].endsWith('...'));
  assert.ok(mockCtx.measureText(lines[1]).width <= 220);
});

test('stepIcemanWingman pursues nearby bogeys and fires Vulcan bursts in combat phases', () => {
  const iceman = { x: 100, y: -120, heading: -Math.PI / 2, fireCd: 0, abOn: false, orbitAngle: 0 };
  const player = { x: 0, y: 0, heading: -Math.PI / 2 };
  const enemies = [
    { id: 1, x: 140, y: -220, hp: 100, fleeing: false },
    { id: 2, x: 1200, y: -1200, hp: 100, fleeing: false },
    { id: 3, x: 90, y: -130, hp: 0, fleeing: false }
  ];

  const { fireTarget } = stepIcemanWingman(iceman, player, enemies, 1, 0.03);
  assert.equal(fireTarget?.id, 1);
  assert.ok(iceman.fireCd > 0.5);
  assert.equal(iceman.abOn, true);

  // Subsequent tick during cooldown should not double-fire
  const second = stepIcemanWingman(iceman, player, enemies, 1, 0.03);
  assert.equal(second.fireTarget, null);
});

test('stepIcemanWingman forms up on Maverick starboard wing during Phase 4 RTB', () => {
  const iceman = { x: 320, y: 120, heading: Math.PI, fireCd: 0, abOn: true, orbitAngle: 0 };
  const player = { x: 0, y: 0, heading: -Math.PI / 2 };
  const enemies = [{ id: 9, x: 40, y: -40, hp: 100, fleeing: false }];

  // In Phase 4 RTB, Iceman should not shoot and should converge toward (+78, +36) starboard aft
  for (let i = 0; i < 60; i++) {
    const res = stepIcemanWingman(iceman, player, enemies, 4, 0.05);
    assert.equal(res.fireTarget, null);
  }
  const distToWing = Math.hypot(iceman.x - 78, iceman.y - 36);
  assert.ok(distToWing < 70, `Expected Iceman near starboard wing (+78, +36), got dist=${distToWing.toFixed(1)}`);
});

test('Mini-game grade helpers return canonical GOLD ACE / SILVER / BRONZE labels compatible with Story Hub', () => {
  assert.equal(computeNinjaGrade({ won: true, leadDist: 62, nitroCount: 2 }), 'GOLD ACE');
  assert.equal(computeNinjaGrade({ won: true, leadDist: 10, nitroCount: 4 }), 'GOLD ACE');
  assert.equal(computeNinjaGrade({ won: true, leadDist: 12, nitroCount: 1 }), 'SILVER');
  assert.equal(computeNinjaGrade({ won: false, leadDist: -25, nitroCount: 5 }), 'BRONZE');

  assert.equal(computeVolleyballGrade({ mavPts: 5, icePts: 2, spikes: 1 }), 'GOLD ACE');
  assert.equal(computeVolleyballGrade({ mavPts: 5, icePts: 4, spikes: 4 }), 'GOLD ACE');
  assert.equal(computeVolleyballGrade({ mavPts: 5, icePts: 4, spikes: 1 }), 'SILVER');
  assert.equal(computeVolleyballGrade({ mavPts: 3, icePts: 5, spikes: 5 }), 'BRONZE');

  assert.equal(computeOClubGrade({ accuracyPct: 86, maxCombo: 6, score: 9000 }), 'GOLD ACE');
  assert.equal(computeOClubGrade({ accuracyPct: 74, maxCombo: 11, score: 9500 }), 'GOLD ACE');
  assert.equal(computeOClubGrade({ accuracyPct: 64, maxCombo: 4, score: 6200 }), 'SILVER');
  assert.equal(computeOClubGrade({ accuracyPct: 35, maxCombo: 2, score: 2400 }), 'BRONZE');

  // Ensure grades integrate cleanly with Story Hub summary
  assert.equal(pickBestStoryGrade('SILVER', computeNinjaGrade({ won: true, leadDist: 55 })), 'GOLD ACE');
  const summary = summarizeStoryCampaign({
    m1Cleared: true,
    m1Grade: 'GOLD ACE',
    mg1Best: computeNinjaGrade({ won: true, leadDist: 55 }),
    mg2Best: computeVolleyballGrade({ mavPts: 5, icePts: 1 }),
    mg3Best: computeOClubGrade({ accuracyPct: 90 })
  });
  assert.equal(summary.goldCount, 4);
  assert.equal(summary.medalCount, 4);
});
