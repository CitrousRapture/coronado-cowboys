// Demo Mode / Playtest Content Wall
// Gates untested modes & levels past Level 3 (Indian Ocean + Strait of Hormuz + Area 51 3D)
// for normal players, unlocks Level 2 upon clearing Level 1 and Level 3 upon clearing Level 2,
// grants one additional aircraft down the AIRCRAFT list per Tower Buzz clear, and preserves
// Pilot Career progression. Dev Mode bypasses the wall with unrestricted access.

export const PLAYTEST_WALL_ENABLED = true;
export const PLAYTEST_MAX_LEVEL_IDX = 2; // Arcade Level 1 (Indian Ocean) + Level 2 (Strait of Hormuz) + Level 3 (Area 51 3D)
export const PLAYTEST_ALLOWED_MAP_IDXS = Object.freeze([0, 6, 5]); // MAPS[0] indian_ocean, MAPS[6] persian_gulf, MAPS[5] area51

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
  return !wallEnabled || isDevOverrideActive(profileStore) || PLAYTEST_MAX_LEVEL_IDX >= 1;
}

export function shouldAllowUnlockPastLevel2(profileStore, wallEnabled = PLAYTEST_WALL_ENABLED) {
  return !wallEnabled || isDevOverrideActive(profileStore) || PLAYTEST_MAX_LEVEL_IDX >= 2;
}

export function isTheaterUnlockedForPlayer(levelIdx, profileStore, baseUnlocked, wallEnabled = PLAYTEST_WALL_ENABLED) {
  if (levelIdx <= 0) return true;
  if (!wallEnabled || isDevOverrideActive(profileStore)) return Boolean(baseUnlocked);
  if (levelIdx <= PLAYTEST_MAX_LEVEL_IDX) return Boolean(baseUnlocked);
  return false;
}

export function clampSelectedMapIdx(requestedIdx, profileStore, maxUnlockedIdx = 6, wallEnabled = PLAYTEST_WALL_ENABLED) {
  const req = Math.floor(requestedIdx || 0);
  if (!wallEnabled || isDevOverrideActive(profileStore)) {
    const hi = Math.max(0, Number.isFinite(maxUnlockedIdx) ? Math.floor(maxUnlockedIdx) : 0);
    return Math.max(0, Math.min(hi, req));
  }
  // In playtest/demo mode, allow Level 1 (0), Level 2 Hormuz (6), and Level 3 Area 51 (5) once unlocked!
  if (req === 6 && maxUnlockedIdx >= 6) return 6;
  if (req === 5 && maxUnlockedIdx >= 5) return 5;
  return 0;
}

export function shouldLoopLevel1OnClear(curMapId, profileStore, wallEnabled = PLAYTEST_WALL_ENABLED) {
  // Clearing Level 1 advances into Level 2 (Strait of Hormuz), clearing Level 2 advances
  // into Level 3 (Area 51 3D), and clearing Level 3 loops cleanly in Playtest/Demo mode.
  return Boolean(wallEnabled && !isDevOverrideActive(profileStore) && curMapId === 'area51');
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
