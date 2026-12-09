import test from 'node:test';
import assert from 'node:assert/strict';

import { AIRCRAFT } from '../src/data/aircraft.js';
import {
  PLAYTEST_WALL_ENABLED,
  PLAYTEST_MAX_LEVEL_IDX,
  isDevOverrideActive,
  isDemoModeActive,
  isStoryModeUnlockedForPlayer,
  shouldAllowUnlockPastLevel1,
  isTheaterUnlockedForPlayer,
  clampSelectedMapIdx,
  shouldLoopLevel1OnClear,
  normalizeDemoOwnedAircraft,
  getDemoVisibleAircraft,
  grantNextDemoAircraft,
  resetDemoLevelState
} from '../src/engine/playtestWall.js';

test('playtest wall defaults to enabled and allows Level 1 + Level 2 (Hormuz) + Level 3 (Area 51 3D)', () => {
  assert.equal(PLAYTEST_WALL_ENABLED, true);
  assert.equal(PLAYTEST_MAX_LEVEL_IDX, 2);
});

test('normal player (Demo Mode): Level 2 Hormuz and Level 3 Area 51 unlock progressively while Story Mode and Level 4+ stay walled off', () => {
  const normalStore = { devMode: false, level2Unlocked: true, level3Unlocked: true };
  assert.equal(isDevOverrideActive(normalStore), false);
  assert.equal(isDemoModeActive(normalStore), true);
  assert.equal(isStoryModeUnlockedForPlayer(normalStore), false);
  assert.equal(shouldAllowUnlockPastLevel1(normalStore), true);

  // Level 1 always unlocked; Level 2 & Level 3 unlocked when baseUnlocked is true; Level 4+ walled off
  assert.equal(isTheaterUnlockedForPlayer(0, normalStore, true), true);
  assert.equal(isTheaterUnlockedForPlayer(1, normalStore, false), false);
  assert.equal(isTheaterUnlockedForPlayer(1, normalStore, true), true);
  assert.equal(isTheaterUnlockedForPlayer(2, normalStore, false), false);
  assert.equal(isTheaterUnlockedForPlayer(2, normalStore, true), true);
  for (let idx = 3; idx <= 5; idx++) {
    assert.equal(isTheaterUnlockedForPlayer(idx, normalStore, true), false);
  }
  assert.equal(clampSelectedMapIdx(6, normalStore, 6), 6);
  assert.equal(clampSelectedMapIdx(5, normalStore, 6), 5);
  assert.equal(clampSelectedMapIdx(6, normalStore, 0), 0);
  assert.equal(clampSelectedMapIdx(5, normalStore, 0), 0);
  assert.equal(clampSelectedMapIdx(4, normalStore, 6), 0);
  assert.equal(shouldLoopLevel1OnClear('indian_ocean', normalStore), false);
  assert.equal(shouldLoopLevel1OnClear('persian_gulf', normalStore), false);
  assert.equal(shouldLoopLevel1OnClear('area51', normalStore), true);
});

test('Demo Mode aircraft unlocks: starts with F-14 only and grants one additional plane down AIRCRAFT list per Tower Buzz clear', () => {
  let owned = normalizeDemoOwnedAircraft([]);
  assert.deepEqual(owned, ['f14']);
  assert.deepEqual(getDemoVisibleAircraft(owned, AIRCRAFT).map((a) => a.id), ['f14']);

  const expectedOrder = AIRCRAFT.map((a) => a.id);
  for (let step = 1; step < expectedOrder.length; step++) {
    const res = grantNextDemoAircraft(owned, AIRCRAFT);
    assert.equal(res.unlockedAircraft.id, expectedOrder[step]);
    owned = res.ownedAircraft;
    assert.deepEqual(owned, expectedOrder.slice(0, step + 1));
    assert.deepEqual(getDemoVisibleAircraft(owned, AIRCRAFT).map((a) => a.id), expectedOrder.slice(0, step + 1));
  }

  // Once all 12 are unlocked, further Tower Buzz clears keep all 12 without error
  const maxed = grantNextDemoAircraft(owned, AIRCRAFT);
  assert.equal(maxed.unlockedAircraft, null);
  assert.deepEqual(maxed.ownedAircraft, expectedOrder);
});

test('Demo Mode level clear reset: clears boss/upgrade/weapon state while preserving Pilot Career progression', () => {
  const profile = {
    level: 4,
    xp: 85,
    xpNext: 220,
    pilotTalents: { ace_reflexes: 2 },
    sorties: 3,
    clears: 1,
    highScore: 9500,
    extractions: 2,
    clearedMaps: { indian_ocean: true },
    credits: 1200,
    intel: 6,
    parts: 9,
    currentCampaignIdx: 1,
    missionSave: { mapId: 'indian_ocean', bossDefeatedStages: { 1: true, 2: true } },
    carriedWeapons: { vulcan: 5, sidewinder: 3 },
    carriedLevel: 7,
    missilesTreeUnlocked: true,
    freeMissilePick: true,
    freeMissilePickByAc: { f18: true },
    aircraftTrees: { f14: { g1_rotary: true, g2_rapid: true } },
    upgrades: { engines: 3, vulcanCore: 2, titanium: 4, startSidewinder: 1, startFlares: 1, salvageRig: 2 }
  };
  const sessionUnlocks = {
    altitude: true,
    missiles: true,
    afterburner: true,
    superState: true,
    ballisticManeuver: true
  };

  resetDemoLevelState(profile, sessionUnlocks, false);

  // Boss, upgrade, weapon, and run-currency states fully reset
  assert.equal(profile.missionSave, null);
  assert.equal(profile.carriedWeapons, null);
  assert.equal(profile.carriedLevel, 1);
  assert.equal(profile.currentCampaignIdx, 0);
  assert.equal(profile.missilesTreeUnlocked, false);
  assert.equal(profile.freeMissilePick, false);
  assert.deepEqual(profile.freeMissilePickByAc, {});
  assert.deepEqual(profile.aircraftTrees, { f14: { g1_rotary: true } });
  assert.deepEqual(profile.upgrades, {
    engines: 0, vulcanCore: 0, titanium: 0, startSidewinder: 0, startFlares: 0, salvageRig: 0
  });
  assert.equal(profile.credits, 0);
  assert.equal(profile.intel, 0);
  assert.equal(profile.parts, 0);
  assert.deepEqual(sessionUnlocks, {
    altitude: false,
    missiles: false,
    afterburner: false,
    superState: false,
    ballisticManeuver: false,
    vertrep: false,
    skyhook: false
  });

  // Pilot Career progression strictly preserved
  assert.equal(profile.level, 4);
  assert.equal(profile.xp, 85);
  assert.equal(profile.xpNext, 220);
  assert.deepEqual(profile.pilotTalents, { ace_reflexes: 2 });
  assert.equal(profile.sorties, 3);
  assert.equal(profile.clears, 1);
  assert.equal(profile.highScore, 9500);
  assert.equal(profile.extractions, 2);
  assert.deepEqual(profile.clearedMaps, { indian_ocean: true });
});

test('dev mode: retains complete unrestricted access to Story Mode, Levels 2-6, and campaign progression', () => {
  const devStore = {
    devMode: true,
    devFlags: { unlockAllLevels: true, unlockStoryMode: true }
  };
  assert.equal(isDevOverrideActive(devStore), true);
  assert.equal(isDemoModeActive(devStore), false);
  assert.equal(isStoryModeUnlockedForPlayer(devStore), true);
  assert.equal(shouldAllowUnlockPastLevel1(devStore), true);

  for (let idx = 0; idx <= 5; idx++) {
    assert.equal(isTheaterUnlockedForPlayer(idx, devStore, true), true);
  }
  assert.equal(clampSelectedMapIdx(5, devStore, 5), 5);
  assert.equal(clampSelectedMapIdx(2, devStore, 3), 2);
  assert.equal(shouldLoopLevel1OnClear('indian_ocean', devStore), false);
});

test('dev mode: respects individual Dev Console toggles when toggled OFF', () => {
  const devToggledOff = {
    devMode: true,
    devFlags: { unlockAllLevels: false, unlockStoryMode: false }
  };
  assert.equal(isDevOverrideActive(devToggledOff), true);
  assert.equal(isStoryModeUnlockedForPlayer(devToggledOff), false);
  assert.equal(isTheaterUnlockedForPlayer(0, devToggledOff, true), true);
  assert.equal(isTheaterUnlockedForPlayer(1, devToggledOff, false), false);
  assert.equal(isTheaterUnlockedForPlayer(1, devToggledOff, true), true);
});

test('disabling wall flag opens everything cleanly for future release', () => {
  const normalStore = { devMode: false };
  assert.equal(isDemoModeActive(normalStore, false), false);
  assert.equal(isStoryModeUnlockedForPlayer(normalStore, false), true);
  assert.equal(shouldAllowUnlockPastLevel1(normalStore, false), true);
  assert.equal(isTheaterUnlockedForPlayer(2, normalStore, true, false), true);
  assert.equal(clampSelectedMapIdx(3, normalStore, 5, false), 3);
  assert.equal(shouldLoopLevel1OnClear('indian_ocean', normalStore, false), false);
});
