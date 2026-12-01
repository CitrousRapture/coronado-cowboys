// Demo Mode / Playtest Content Wall
// Gates untested modes & levels past Level 1 for normal players, grants one
// additional aircraft down the AIRCRAFT list per Tower Buzz clear, and resets
// level/boss/upgrade state on loop while preserving Pilot Career progression.
// Dev Mode bypasses the wall with complete unrestricted access via its toggles.

export const PLAYTEST_WALL_ENABLED = true;
export const PLAYTEST_MAX_LEVEL_IDX = 0; // Level 1 (Indian Ocean)

export function isDevOverrideActive(profileStore) {
  return Boolean(profileStore && profileStore.devMode);
}

export function isDemoModeActive(profileStore, wallEnabled = PLAYTEST_WALL_ENABLED) {
  return Boolean(wallEnabled && !isDevOverrideActive(profileStore));
}

export function isStoryModeUnlockedForPlayer(profileStore, wallEnabled = PLAYTEST_WALL_ENABLED) {
  if (!wallEnabled) return true;
  if (isDevOverrideActive(profileStore)) {
    const df = profileStore.devFlags;
    if (df && df.unlockStoryMode === false) return false;
    return true;
  }
  return false;
}

export function shouldAllowUnlockPastLevel1(profileStore, wallEnabled = PLAYTEST_WALL_ENABLED) {
  return !wallEnabled || isDevOverrideActive(profileStore);
}

export function isTheaterUnlockedForPlayer(levelIdx, profileStore, baseUnlocked, wallEnabled = PLAYTEST_WALL_ENABLED) {
  if (levelIdx <= PLAYTEST_MAX_LEVEL_IDX) return true;
  if (!wallEnabled) return Boolean(baseUnlocked);
  if (isDevOverrideActive(profileStore)) return Boolean(baseUnlocked);
  return false;
}

export function clampSelectedMapIdx(requestedIdx, profileStore, maxUnlockedIdx = 5, wallEnabled = PLAYTEST_WALL_ENABLED) {
  if (!wallEnabled || isDevOverrideActive(profileStore)) {
    const hi = Math.max(0, Number.isFinite(maxUnlockedIdx) ? Math.floor(maxUnlockedIdx) : 0);
    return Math.max(0, Math.min(hi, Math.floor(requestedIdx || 0)));
  }
  return PLAYTEST_MAX_LEVEL_IDX;
}

export function shouldLoopLevel1OnClear(curMapId, profileStore, wallEnabled = PLAYTEST_WALL_ENABLED) {
  return Boolean(wallEnabled && !isDevOverrideActive(profileStore) && curMapId === 'indian_ocean');
}

export function normalizeDemoOwnedAircraft(ownedAircraft) {
  const list = Array.isArray(ownedAircraft) ? ownedAircraft.filter(Boolean) : [];
  if (!list.includes('f14')) list.unshift('f14');
  return [...new Set(list)];
}

export function getDemoVisibleAircraft(ownedAircraft, aircraftList) {
  const ownedSet = new Set(normalizeDemoOwnedAircraft(ownedAircraft));
  return (Array.isArray(aircraftList) ? aircraftList : []).filter((ac) => ownedSet.has(ac.id));
}

export function grantNextDemoAircraft(ownedAircraft, aircraftList) {
  const owned = normalizeDemoOwnedAircraft(ownedAircraft);
  const ownedSet = new Set(owned);
  const nextAc = (Array.isArray(aircraftList) ? aircraftList : []).find((ac) => !ownedSet.has(ac.id)) || null;
  if (!nextAc) {
    return { unlockedAircraft: null, ownedAircraft: owned };
  }
  return {
    unlockedAircraft: nextAc,
    ownedAircraft: [...owned, nextAc.id]
  };
}

export function resetDemoLevelState(profile, sessionUnlocks, keepSystems = false) {
  if (profile) {
    // Fully reset level, boss checkpoint, weapon/airframe upgrade & run-currency states
    // while keeping Pilot Career progression (level, xp, xpNext, pilotTalents, sorties,
    // clears, highScore, extractions, greenieBoard, clearedMaps) intact.
    profile.missionSave = null;
    profile.carriedWeapons = null;
    profile.carriedLevel = 1;
    profile.currentCampaignIdx = 0;
    profile.missilesTreeUnlocked = false;
    profile.freeMissilePick = false;
    profile.freeMissilePickByAc = {};
    profile.aircraftTrees = { f14: { g1_rotary: true } };
    profile.upgrades = {
      engines: 0,
      vulcanCore: 0,
      titanium: 0,
      startSidewinder: 0,
      startFlares: 0,
      salvageRig: 0
    };
    profile.credits = 0;
    profile.intel = 0;
    profile.parts = 0;
  }
  if (sessionUnlocks) {
    const keep = Boolean(keepSystems);
    sessionUnlocks.altitude = keep;
    sessionUnlocks.missiles = keep;
    sessionUnlocks.afterburner = keep;
    sessionUnlocks.superState = keep;
    sessionUnlocks.ballisticManeuver = keep;
    sessionUnlocks.vertrep = keep;
    sessionUnlocks.skyhook = keep;
  }
}
