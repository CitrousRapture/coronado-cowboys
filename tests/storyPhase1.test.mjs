import test from 'node:test';
import assert from 'node:assert/strict';

import {
  STORY_CHAPTERS,
  getStoryChapterById,
  isStoryChapterUnlocked,
  computeStoryMissionGrade,
  pickBestStoryGrade,
  summarizeStoryCampaign,
  formatStoryDuration
} from '../src/data/storyMissions.js';

test('STORY_CHAPTERS defines all 6 combat missions and 3 intermission mini-games in order', () => {
  assert.equal(STORY_CHAPTERS.length, 9);
  assert.equal(STORY_CHAPTERS.filter((c) => c.kind === 'mission').length, 6);
  assert.equal(STORY_CHAPTERS.filter((c) => c.kind === 'minigame').length, 3);
  assert.equal(getStoryChapterById('m1').title, 'CONTACT MiG-28');
  assert.equal(getStoryChapterById('m6').title, 'GROOM LAKE EPILOGUE');
});

test('Story chapter unlocks cascade cleanly and devMode unlocks all 9 chapters', () => {
  const empty = {};
  assert.equal(isStoryChapterUnlocked(getStoryChapterById('m1'), empty, false), true);
  assert.equal(isStoryChapterUnlocked(getStoryChapterById('mg1'), empty, false), false);
  assert.equal(isStoryChapterUnlocked(getStoryChapterById('m2'), empty, false), false);
  assert.equal(isStoryChapterUnlocked(getStoryChapterById('m6'), empty, true), true);

  const afterM1 = { m1Cleared: true };
  assert.equal(isStoryChapterUnlocked(getStoryChapterById('mg1'), afterM1, false), true);
  assert.equal(isStoryChapterUnlocked(getStoryChapterById('m2'), afterM1, false), true);
  assert.equal(isStoryChapterUnlocked(getStoryChapterById('m3'), afterM1, false), false);
});

test('computeStoryMissionGrade and pickBestStoryGrade rank BRONZE < SILVER < GOLD ACE', () => {
  assert.equal(computeStoryMissionGrade({ hullRatio: 0.85, elapsedSec: 120, targetGoldSec: 210 }), 'GOLD ACE');
  assert.equal(computeStoryMissionGrade({ hullRatio: 0.85, elapsedSec: 300, targetGoldSec: 210 }), 'SILVER');
  assert.equal(computeStoryMissionGrade({ hullRatio: 0.50, elapsedSec: 90, targetGoldSec: 210 }), 'SILVER');
  assert.equal(computeStoryMissionGrade({ hullRatio: 0.20, elapsedSec: 90, targetGoldSec: 210 }), 'BRONZE');

  assert.equal(pickBestStoryGrade(null, 'SILVER'), 'SILVER');
  assert.equal(pickBestStoryGrade('SILVER', 'BRONZE'), 'SILVER');
  assert.equal(pickBestStoryGrade('SILVER', 'GOLD ACE'), 'GOLD ACE');
  assert.equal(pickBestStoryGrade('GOLD ACE', 'SILVER'), 'GOLD ACE');
});

test('summarizeStoryCampaign computes mission completion percentage, medal counts, and next chapter', () => {
  const start = summarizeStoryCampaign({});
  assert.equal(start.clearedMissions, 0);
  assert.equal(start.completionPct, 0);
  assert.equal(start.nextChapterId, 'm1');
  assert.equal(start.campaignCleared, false);

  const mid = summarizeStoryCampaign({
    m1Cleared: true,
    m1Grade: 'GOLD ACE',
    mg1Best: 'SILVER',
    m2Cleared: true,
    m2Grade: 'GOLD ACE'
  });
  assert.equal(mid.clearedMissions, 2);
  assert.equal(mid.completionPct, 33);
  assert.equal(mid.goldCount, 2);
  assert.equal(mid.medalCount, 3);
  assert.equal(mid.nextChapterId, 'mg2');

  assert.equal(formatStoryDuration(0), '0:00');
  assert.equal(formatStoryDuration(125), '2:05');
});
