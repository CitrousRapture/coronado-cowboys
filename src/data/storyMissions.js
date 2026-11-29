// Coronado Cowboys - Story Mode Campaign Catalog, Medal Grading & Unlock Rules

export const STORY_GRADE_RANK = Object.freeze({
  BRONZE: 1,
  SILVER: 2,
  'GOLD ACE': 3
});

export function pickBestStoryGrade(existing, candidate) {
  const curRank = STORY_GRADE_RANK[existing] || 0;
  const nextRank = STORY_GRADE_RANK[candidate] || 0;
  return nextRank > curRank ? candidate : (existing || candidate || null);
}

export function computeStoryMissionGrade({ hullRatio = 1, elapsedSec = 0, targetGoldSec = 240 } = {}) {
  const hr = Math.max(0, Math.min(1, Number.isFinite(hullRatio) ? hullRatio : 0));
  const sec = Math.max(0, Number.isFinite(elapsedSec) ? elapsedSec : 0);
  if (hr >= 0.70 && (sec <= targetGoldSec || sec === 0)) return 'GOLD ACE';
  if (hr >= 0.35) return 'SILVER';
  return 'BRONZE';
}

export function formatStoryDuration(seconds = 0) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const STORY_CHAPTERS = Object.freeze([
  {
    id: 'm1',
    kind: 'mission',
    stepNum: 1,
    tag: 'MISSION 1 • INDIAN OCEAN (USS ENTERPRISE)',
    title: 'CONTACT MiG-28',
    loadout: 'F-14A TOMCAT • Vulcan Lv.2 + AIM-9L Sidewinders Lv.2 + Scripted Inverted Super',
    desc: "Scramble off USS Enterprise CVN-65 to investigate unidentified bogeys closing on Cougar's wing in the Indian Ocean.",
    unlockReq: null,
    lockHint: 'AVAILABLE IMMEDIATELY',
    clearedKey: 'm1Cleared',
    gradeKey: 'm1Grade',
    goldTimeSec: 210,
    launchLabel: 'LAUNCH MISSION 1 ▶',
    replayLabel: 'REPLAY MISSION 1 ▶'
  },
  {
    id: 'mg1',
    kind: 'minigame',
    stepNum: 2,
    tag: 'INTERMISSION #1 • NAS MIRAMAR FLIGHTLINE',
    title: 'GPZ900R NINJA: RUNWAY SPRINT',
    loadout: '1986 KAWASAKI GPZ900R NINJA • OutRun / Road-Fighter Retro Arcade Throwback',
    desc: 'Blast 1,200m down the Miramar perimeter road alongside a launching F-14A Tomcat! Dodge JP-5 trucks & cones, grab Nitro chevrons, pop Turbo Wheelies, and beat the jet to liftoff!',
    unlockReq: 'm1Cleared',
    lockHint: 'CLEAR MISSION 1 TO UNLOCK',
    clearedKey: 'mg1Best',
    gradeKey: 'mg1Best',
    launchLabel: 'RACE THE F-14 ▶',
    replayLabel: 'RACE AGAIN ▶'
  },
  {
    id: 'm2',
    kind: 'mission',
    stepNum: 3,
    tag: 'MISSION 2 • NAS MIRAMAR (FIGHTERTOWN USA)',
    title: "FIGHTERTOWN HOP 1: JESTER'S TRAP",
    loadout: 'F-14A TOMCAT • Vulcan Lv.2 + AIM-9L Lv.2 + AIM-7 Sparrow Lv.1 (NFWS ACM Hop)',
    desc: "Your first Top Gun ACM hop over Miramar! Clear the aggressor wing at Angels 20, survive Jester's Hard Deck bait trap, win the instructor duel against LCDR Jester, and touch down on Runway 24R.",
    unlockReq: 'm1Cleared',
    lockHint: 'CLEAR MISSION 1 TO UNLOCK',
    clearedKey: 'm2Cleared',
    gradeKey: 'm2Grade',
    goldTimeSec: 225,
    launchLabel: 'LAUNCH MISSION 2 ▶',
    replayLabel: 'REPLAY MISSION 2 ▶'
  },
  {
    id: 'mg2',
    kind: 'minigame',
    stepNum: 4,
    tag: 'INTERMISSION #2 • MIRAMAR SAND COURTS',
    title: 'MIRAMAR BEACH VOLLEYBALL',
    loadout: 'MAVERICK & GOOSE vs. ICEMAN & SLIDER • 16-Bit 2v2 Retro Arcade Rally (First to 5)',
    desc: 'Hit the Miramar sand at 1600! Move left and right, leap at the peak to unleash blazing Power Spikes, and beat Iceman & Slider to 5 points!',
    unlockReq: 'm2Cleared',
    lockHint: 'CLEAR MISSION 2 TO UNLOCK',
    clearedKey: 'mg2Best',
    gradeKey: 'mg2Best',
    launchLabel: 'HIT THE SAND ▶',
    replayLabel: 'PLAY REMATCH ▶'
  },
  {
    id: 'm3',
    kind: 'mission',
    stepNum: 5,
    tag: 'MISSION 3 • NAWS CHINA LAKE (MOJAVE CANYON)',
    title: "VIPER'S CANYON",
    loadout: 'F-14A TOMCAT • Vulcan Lv.3 + AIM-9L Lv.2 + AIM-7 Sparrow Lv.2 (Graduation Hop)',
    desc: 'Low-level Mojave canyon run against Aggressor strike flights, an Angels 20 bounce, and a high-G graduation duel against Top Gun CO CDR Viper himself!',
    unlockReq: 'm2Cleared',
    lockHint: 'CLEAR MISSION 2 TO UNLOCK',
    clearedKey: 'm3Cleared',
    gradeKey: 'm3Grade',
    goldTimeSec: 240,
    launchLabel: 'LAUNCH MISSION 3 ▶',
    replayLabel: 'REPLAY MISSION 3 ▶'
  },
  {
    id: 'mg3',
    kind: 'minigame',
    stepNum: 6,
    tag: "INTERMISSION #3 • MIRAMAR OFFICERS' CLUB",
    title: 'O-CLUB RHYTHM',
    loadout: '1986 MIRAMAR O-CLUB JUKEBOX • 4-Lane Retro Arcade Rhythm Challenge',
    desc: "Grab the mic at the Officers' Club! Hit the 4 neon jukebox lanes on the beat to build Crowd Hype, chain combos, and bring down the house before deployment!",
    unlockReq: 'm3Cleared',
    lockHint: 'CLEAR MISSION 3 TO UNLOCK',
    clearedKey: 'mg3Best',
    gradeKey: 'mg3Best',
    launchLabel: 'HIT THE JUKEBOX ▶',
    replayLabel: 'ENCORE SET ▶'
  },
  {
    id: 'm4',
    kind: 'mission',
    stepNum: 7,
    tag: 'MISSION 4 • CORONADO ISLAND (NAS NORTH ISLAND • NIGHT OPS)',
    title: 'THE CORONADO LINE',
    loadout: 'F-14A TOMCAT • Vulcan Lv.3 + AIM-9L Lv.3 + AIM-7 Lv.2 + AIM-54C Phoenix Lv.1',
    desc: 'Midnight scramble off NAS North Island! Intercept a Soviet coastal probe over illuminated San Diego Bay, sink naval raiders on the Hard Deck, splash a Tu-22M3 Backfire-C, and fly a Night PAPI recovery.',
    unlockReq: 'm3Cleared',
    lockHint: 'CLEAR MISSION 3 TO UNLOCK',
    clearedKey: 'm4Cleared',
    gradeKey: 'm4Grade',
    goldTimeSec: 255,
    launchLabel: 'LAUNCH MISSION 4 ▶',
    replayLabel: 'REPLAY MISSION 4 ▶'
  },
  {
    id: 'm5',
    kind: 'mission',
    stepNum: 8,
    tag: 'MISSION 5 • INDIAN OCEAN (USS ENTERPRISE CVN-65)',
    title: 'CRISIS IN THE INDIAN OCEAN',
    loadout: 'F-14A TOMCAT • Vulcan Lv.4 + AIM-9L Lv.3 + AIM-7 Lv.3 + AIM-54C Phoenix Lv.2',
    desc: "Alert 5 launch to save Iceman's outnumbered Tomcat in the Indian Ocean! Break the elite MiG-28 Ace wing, sink the Soviet flagship cruiser Moskva, and bring your jet home to USS Enterprise.",
    unlockReq: 'm4Cleared',
    lockHint: 'CLEAR MISSION 4 TO UNLOCK',
    clearedKey: 'm5Cleared',
    gradeKey: 'm5Grade',
    goldTimeSec: 270,
    launchLabel: 'LAUNCH MISSION 5 ▶',
    replayLabel: 'REPLAY MISSION 5 ▶'
  },
  {
    id: 'm6',
    kind: 'mission',
    stepNum: 9,
    tag: 'MISSION 6 • AREA 51 / GROOM LAKE (MIDNIGHT EPILOGUE)',
    title: 'GROOM LAKE EPILOGUE',
    loadout: 'F-14A BLACK-PROJECT • Max Vulcan / AIM-9L / AIM-7 / AIM-54C + Midnight Ops',
    desc: 'Classified ONI black-envelope deployment to Groom Lake, Nevada! Intercept unidentified Zeta Scouts and TR-3B Cruisers over Hangar 18, destroy Zeta Mothership Prime, and unlock the permanent TOPGUN TROPHY!',
    unlockReq: 'm5Cleared',
    lockHint: 'CLEAR MISSION 5 TO UNLOCK',
    clearedKey: 'm6Cleared',
    gradeKey: 'm6Grade',
    goldTimeSec: 300,
    launchLabel: 'LAUNCH FINAL EPILOGUE ▶',
    replayLabel: 'REPLAY EPILOGUE ▶'
  }
]);

export function getStoryChapterById(id) {
  return STORY_CHAPTERS.find((ch) => ch.id === id) || STORY_CHAPTERS[0];
}

export function isStoryChapterUnlocked(chapter, storyProgress = {}, devMode = false) {
  if (!chapter) return false;
  if (devMode || !chapter.unlockReq) return true;
  return Boolean(storyProgress && storyProgress[chapter.unlockReq]);
}

export function summarizeStoryCampaign(storyProgress = {}) {
  const sp = storyProgress || {};
  const missions = STORY_CHAPTERS.filter((ch) => ch.kind === 'mission');
  const clearedMissions = missions.filter((ch) => Boolean(sp[ch.clearedKey])).length;
  const totalChapters = STORY_CHAPTERS.length;
  const grades = STORY_CHAPTERS.map((ch) => sp[ch.gradeKey]).filter(Boolean);
  const goldCount = grades.filter((g) => g === 'GOLD ACE').length;
  const medalCount = grades.length;
  const nextChapter = STORY_CHAPTERS.find((ch) => !sp[ch.clearedKey]) || STORY_CHAPTERS[STORY_CHAPTERS.length - 1];
  return {
    clearedMissions,
    totalMissions: missions.length,
    totalChapters,
    medalCount,
    goldCount,
    completionPct: Math.round((clearedMissions / missions.length) * 100),
    campaignCleared: Boolean(sp.campaignCleared || clearedMissions >= missions.length),
    nextChapterId: nextChapter ? nextChapter.id : 'm1'
  };
}
