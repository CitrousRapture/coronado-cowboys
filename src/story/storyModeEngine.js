// Coronado Cowboys - Story Mode Engine (Maverick Narrative Campaign + Cutscenes + Chapter Hub)
// Completely decoupled from Arcade Mode: scripted beats, cutscenes, bosses, and debrief modals.

import { isMobileTouchViewport } from '../input/controlSchemes.js';
import { isStoryModeUnlockedForPlayer } from '../engine/playtestWall.js';
import { countLivingEnemies } from '../engine/entityUtils.js';
import { defaultPilotRecord } from '../data/pilots.js';
import {
  STORY_CHAPTERS,
  getStoryChapterById,
  isStoryChapterUnlocked,
  computeStoryMissionGrade,
  pickBestStoryGrade,
  summarizeStoryCampaign,
  formatStoryDuration
} from '../data/storyMissions.js';
import { wrapCanvasText, stepIcemanWingman } from './storyHelpers.js';

export function createStoryModeEngine(deps) {
  const {
    getState,
    setState,
    createInitialState,
    getView,
    getCtx,
    hudLayer,
    profileStore,
    getProfile,
    setProfile,
    clearSelectedPilotCfgCache,
    setSelectedMapIdx,
    sessionUnlocks,
    applySessionUnlockHUD,
    nextEnemyUid,
    getCurrentMap,
    getEffectiveThreatInfo,
    getGpFrame,
    getActiveGlyphs,
    AudioFX,
    platformBridge,
    SPRITES,
    spriteReady,
    PORTRAIT_URLS,
    PORTRAIT_IMGS,
    portraitReady,
    hideAllMajorOverlays,
    openModeSelect,
    openArcadeTitle,
    saveProfile,
    flushPendingCareerXP,
    updateWeaponsHud,
    showBanner,
    queueInstructorNote,
    checkSuperArmed,
    pushTracer,
    damageEnemy,
    drawWorldOceanAndCarrier,
    drawCatShotDeckCrewWorld,
    miniGames
  } = deps;

  let storyCutscene = null;
  let eventsBound = false;

  function getStoryProgress() {
    if (!profileStore.storyProgress) {
      profileStore.storyProgress = {
        m1Cleared: false, m1Grade: null,
        mg1Best: null,
        m2Cleared: false, m2Grade: null,
        mg2Best: null,
        m3Cleared: false, m3Grade: null,
        mg3Best: null,
        m4Cleared: false, m4Grade: null,
        m5Cleared: false, m5Grade: null,
        m6Cleared: false, m6Grade: null,
        campaignCleared: false
      };
    }
    return profileStore.storyProgress;
  }

  function prepareStoryPilotAndMap(mapIdx) {
    profileStore.selectedPilot = 'maverick';
    if (clearSelectedPilotCfgCache) clearSelectedPilotCfgCache();
    const maverickProfile = profileStore.profiles['maverick'] || defaultPilotRecord();
    profileStore.profiles['maverick'] = maverickProfile;
    maverickProfile.selectedAircraft = 'f14';
    setProfile(maverickProfile);
    setSelectedMapIdx(mapIdx);

    sessionUnlocks.altitude = true;
    sessionUnlocks.missiles = true;
    sessionUnlocks.afterburner = true;
    sessionUnlocks.superState = true;
    if (typeof applySessionUnlockHUD === 'function') applySessionUnlockHUD();
  }

  function openStoryHub() {
    if (!isStoryModeUnlockedForPlayer(profileStore)) {
      openModeSelect();
      return;
    }
    hideAllMajorOverlays();
    if (hudLayer) {
      hudLayer.classList.add('hidden');
      hudLayer.classList.remove('flex');
    }
    const state = getState();
    if (state) {
      state.mode = 'title';
      state.storyMode = null;
    }
    renderStoryHubUI();
    const ov = document.getElementById('storyHubOverlay');
    if (ov) {
      ov.classList.remove('hidden');
      ov.classList.add('flex');
    }
  }

  function closeStoryHub() {
    const ov = document.getElementById('storyHubOverlay');
    if (ov) {
      ov.classList.add('hidden');
      ov.classList.remove('flex');
    }
    openModeSelect();
  }

  function launchStoryChapterById(id) {
    if (id === 'mg1') return miniGames.startNinja();
    if (id === 'mg2') return miniGames.startVolleyball();
    if (id === 'mg3') return miniGames.startOClub();
    return startStoryMissionById(id);
  }

  function renderStoryHubUI() {
    const sp = getStoryProgress();
    const devOn = !!(profileStore && profileStore.devMode);
    const port = document.getElementById('storyMavPortrait');
    if (port) port.src = PORTRAIT_URLS.maverick;

    const summary = summarizeStoryCampaign(sp);
    const pill = document.getElementById('storyProgressPill');
    const medalsPill = document.getElementById('storyMedalsPill');
    const progressBar = document.getElementById('storyProgressBar');
    if (pill) pill.textContent = summary.campaignCleared ? '★ CAMPAIGN COMPLETE ★' : `${summary.clearedMissions}/${summary.totalMissions} MISSIONS`;
    if (medalsPill) medalsPill.textContent = `★ ${summary.goldCount} GOLD • ${summary.medalCount}/${summary.totalChapters} RANKED`;
    if (progressBar) progressBar.style.width = `${summary.completionPct}%`;

    const list = document.getElementById('storyChaptersList');
    if (!list) return;
    list.innerHTML = '';

    const medalStyle = (grade) => {
      if (grade === 'GOLD ACE') return 'bg-amber-400/20 border-amber-300 text-amber-200';
      if (grade === 'SILVER') return 'bg-sky-400/20 border-sky-300/80 text-sky-200';
      return 'bg-orange-500/20 border-orange-400/60 text-orange-200';
    };

    STORY_CHAPTERS.forEach((ch) => {
      const unlocked = isStoryChapterUnlocked(ch, sp, devOn);
      const cleared = Boolean(sp[ch.clearedKey]);
      const grade = sp[ch.gradeKey] || null;
      const isNext = unlocked && !cleared && ch.id === summary.nextChapterId;
      const isMini = ch.kind === 'minigame';

      const card = document.createElement('div');
      card.className = `mfd-card rounded-xl p-4 flex flex-col justify-between gap-3 transition ${
        unlocked
          ? (isNext
              ? 'border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.16)]'
              : (isMini ? 'border-sky-400/50 hover:border-sky-300' : 'border-slate-700/90 hover:border-amber-400/70'))
          : 'border-slate-800/80 bg-slate-950/65 opacity-60'
      }`;

      const badgeHtml = [
        `<span class="font-arcade text-[9px] font-black tracking-wider ${isMini ? 'text-sky-300' : 'text-amber-300'}">${ch.tag}</span>`,
        isNext ? '<span class="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-arcade text-[8px] font-black">NEXT UP</span>' : '',
        cleared ? '<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 font-arcade text-[8px] font-black text-emerald-300">CLEARED ✓</span>' : '',
        grade ? `<span class="px-1.5 py-0.5 rounded border font-arcade text-[8px] font-black ${medalStyle(grade)}">★ ${grade}</span>` : ''
      ].filter(Boolean).join('');

      card.innerHTML = `
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-1.5 mb-1.5">${badgeHtml}</div>
          <div class="font-stencil text-xl sm:text-2xl ${unlocked ? 'text-white' : 'text-slate-400'} leading-tight">${ch.title}</div>
          <div class="font-arcade text-[9px] ${unlocked ? 'text-sky-300' : 'text-slate-500'} mt-1">${unlocked ? ch.loadout : 'CLASSIFIED BRIEFING • COMPLETE PRIOR SORTIE'}</div>
          <p class="text-xs ${unlocked ? 'text-slate-300' : 'text-slate-500'} mt-1.5 leading-snug">${unlocked ? ch.desc : `Locked dossier chapter. ${ch.lockHint}.`}</p>
        </div>
        <div class="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
          <span class="font-arcade text-[9px] font-bold text-slate-400">CHAPTER 0${ch.stepNum} / 09</span>
          <button type="button" ${unlocked ? '' : 'disabled'} class="shrink-0 py-2 px-4 rounded-lg font-arcade text-[10px] font-black tracking-wider transition ${
            unlocked
              ? (isNext ? 'btn-catapult cursor-pointer' : 'btn-navy text-amber-200 hover:border-amber-300 cursor-pointer')
              : 'bg-slate-900/90 text-slate-500 border border-slate-800 cursor-not-allowed'
          }">${unlocked ? (cleared ? ch.replayLabel : ch.launchLabel) : `🔒 ${ch.lockHint}`}</button>
        </div>
      `;
      const btn = card.querySelector('button');
      if (unlocked && btn) {
        btn.addEventListener('click', () => {
          AudioFX.unlock();
          AudioFX.click();
          launchStoryChapterById(ch.id);
        });
      }
      list.appendChild(card);
    });
  }

  function showStoryResultModal({
    badge = '★ MISSION ACCOMPLISHED ★',
    badgeTone = 'emerald',
    rank = null,
    title = 'SORTIE COMPLETE',
    desc = '',
    stats = '',
    primaryText = 'CONTINUE ▶',
    onPrimary = null,
    replayText = null,
    onReplay = null
  } = {}) {
    const b = document.getElementById('storyResultBadge');
    const rWrap = document.getElementById('storyResultRankBadge');
    const rTxt = document.getElementById('storyResultRankText');
    const t = document.getElementById('storyResultTitle');
    const d = document.getElementById('storyResultDesc');
    const st = document.getElementById('storyResultStats');
    const pBtn = document.getElementById('storyResultPrimaryBtn');
    const repBtn = document.getElementById('storyResultReplayBtn');

    if (b) {
      b.textContent = badge;
      b.className = badgeTone === 'rose'
        ? 'inline-block px-3 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/70 text-rose-200 font-arcade text-[10px] font-black tracking-widest mb-2'
        : 'inline-block px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 font-arcade text-[10px] font-black tracking-widest mb-2';
    }
    if (rWrap && rTxt) {
      if (rank) {
        rTxt.textContent = `★ RANK: ${rank} ★`;
        rTxt.className = rank === 'GOLD ACE'
          ? 'inline-block px-3 py-1 rounded-lg bg-amber-400/20 border border-amber-300 font-arcade text-xs font-black text-amber-200 tracking-widest'
          : (rank === 'SILVER'
              ? 'inline-block px-3 py-1 rounded-lg bg-sky-400/20 border border-sky-300 font-arcade text-xs font-black text-sky-200 tracking-widest'
              : 'inline-block px-3 py-1 rounded-lg bg-orange-500/20 border border-orange-400 font-arcade text-xs font-black text-orange-200 tracking-widest');
        rWrap.classList.remove('hidden');
      } else {
        rWrap.classList.add('hidden');
      }
    }
    if (t) t.textContent = title;
    if (d) d.textContent = desc;
    if (st) st.textContent = stats;
    if (pBtn) {
      pBtn.textContent = primaryText;
      pBtn.onclick = typeof onPrimary === 'function' ? () => { AudioFX.unlock(); AudioFX.click(); onPrimary(); } : null;
    }
    if (repBtn) {
      if (replayText && typeof onReplay === 'function') {
        repBtn.textContent = replayText;
        repBtn.classList.remove('hidden');
        repBtn.onclick = () => { AudioFX.unlock(); AudioFX.click(); onReplay(); };
      } else {
        repBtn.classList.add('hidden');
        repBtn.onclick = null;
      }
    }
    const ov = document.getElementById('storyResultOverlay');
    if (ov) {
      ov.classList.remove('hidden');
      ov.classList.add('flex');
    }
  }

  function recordStoryMissionClear(missionId, xpBonus = 250) {
    const state = getState();
    const ch = getStoryChapterById(missionId);
    const sp = getStoryProgress();
    if (ch && ch.clearedKey) sp[ch.clearedKey] = true;
    const p = state && state.player ? state.player : { hp: 100, maxHp: 100 };
    const sm = state && state.storyMode ? state.storyMode : {};
    const hullRatio = p.maxHp > 0 ? Math.max(0, Math.min(1, p.hp / p.maxHp)) : 1;
    const elapsedSec = sm.elapsed || 0;
    const grade = computeStoryMissionGrade({
      hullRatio,
      elapsedSec,
      targetGoldSec: (ch && ch.goldTimeSec) || 240
    });
    if (ch && ch.gradeKey) {
      sp[ch.gradeKey] = pickBestStoryGrade(sp[ch.gradeKey], grade);
    }
    const cDebrief = flushPendingCareerXP(xpBonus);
    saveProfile();
    return { grade, hullPct: Math.round(hullRatio * 100), elapsedStr: formatStoryDuration(elapsedSec), cDebrief };
  }

  function failStoryMission() {
    const state = getState();
    const sm = state && state.storyMode ? state.storyMode : { missionId: 'm1', phase: 1, elapsed: 0 };
    const ch = getStoryChapterById(sm.missionId || 'm1');
    const reason = state && state.player && state.player.fuel <= 0.1 ? 'BINGO FUEL' : 'AIRFRAME LOST';
    if (state) state.mode = 'story_failed';
    if (hudLayer) {
      hudLayer.classList.add('hidden');
      hudLayer.classList.remove('flex');
    }
    const sh = document.getElementById('storyObjHud');
    if (sh) sh.classList.add('hidden');
    AudioFX.playTrack('menu', false);

    showStoryResultModal({
      badge: `⚠ SORTIE ABORTED • ${reason} ⚠`,
      badgeTone: 'rose',
      rank: null,
      title: `${ch.title} FAILED`,
      desc: reason === 'BINGO FUEL'
        ? 'Your JP-5 tanks ran dry before completing the objective. Feather Afterburner on transit legs and launch right back in!'
        : 'SH-3 Sea King pulled you from the water safely. Your Arcade Mode upgrades and career progress are untouched. Ready to launch again?',
      stats: `PHASE REACHED: ${sm.phase || 1}/4 • SPLASHES: ${state ? state.kills : 0} • TIME: ${formatStoryDuration(sm.elapsed || 0)}`,
      primaryText: `↺ RETRY ${ch.title.toUpperCase()} ▶`,
      onPrimary: () => startStoryMissionById(ch.id),
      replayText: null,
      onReplay: null
    });
  }

  function updateStoryObjHud() {
    const state = getState();
    const wrap = document.getElementById('storyObjHud');
    const tag = document.getElementById('storyObjTag');
    const txt = document.getElementById('storyObjText');
    const sub = document.getElementById('storyObjSub');
    if (!wrap || !state || !state.storyMode || !state.storyMode.active || state.mode === 'story_cutscene') {
      if (wrap) wrap.classList.add('hidden');
      return;
    }
    const sm = state.storyMode;
    const _g = getActiveGlyphs();
    const gpFrame = getGpFrame();
    const _isMob = isMobileTouchViewport() && !gpFrame.connected;
    const altHint = _isMob ? 'TAP JET' : _g.altKeycap;
    const superHint = _isMob ? 'SUPER BTN' : _g.superKeycap;

    wrap.classList.remove('hidden');
    if (sm.missionId === 'm6') {
      if (sm.phase === 1) {
        if (tag) tag.textContent = 'M6 • OBJ 1/4';
        if (txt) txt.textContent = `INTERCEPT ZETA SCOUTS (${sm.phaseKills}/${sm.phaseTarget})`;
        if (sub) sub.textContent = 'Intercept unidentified extraterrestrial scouts over Groom Dry Lake!';
      } else if (sm.phase === 2) {
        if (tag) tag.textContent = 'M6 • OBJ 2/4';
        if (txt) txt.textContent = `DESTROY TR-3B CRUISERS (${sm.phaseKills}/${sm.phaseTarget})`;
        if (sub) sub.textContent = `Engage the heavy Obsidian Triangles across Angels 20 & Hard Deck (${altHint})!`;
      } else if (sm.phase === 3) {
        if (tag) tag.textContent = 'M6 • OBJ 3/4';
        if (txt) txt.textContent = 'FINAL BOSS: ZETA MOTHERSHIP PRIME';
        if (sub) sub.textContent = 'Destroy the cosmic Mothership hovering over Area 51 Hangar 18!';
      } else {
        if (tag) tag.textContent = 'M6 • OBJ 4/4';
        if (txt) txt.textContent = 'LAND AT GROOM LAKE: RUNWAY 14/32';
        if (sub) sub.textContent = 'Mothership neutralized! Follow the green Home Beacon back to Hangar 18!';
      }
    } else if (sm.missionId === 'm5') {
      if (sm.phase === 1) {
        if (tag) tag.textContent = 'M5 • OBJ 1/4';
        if (txt) txt.textContent = `RELIEVE ICEMAN: FURBALL (${sm.phaseKills}/${sm.phaseTarget})`;
        if (sub) sub.textContent = "Clear the MiG-28 & Flanker bogeys swarming Iceman's Tomcat!";
      } else if (sm.phase === 2) {
        if (tag) tag.textContent = 'M5 • OBJ 2/4';
        if (txt) txt.textContent = `BREAK THE ACE SQUADRON (${sm.phaseKills}/${sm.phaseTarget})`;
        if (sub) sub.textContent = `You & Iceman vs. the elite Soviet Aces. Hit ${superHint} for ★ INVERTED SUPER!`;
      } else if (sm.phase === 3) {
        if (tag) tag.textContent = 'M5 • OBJ 3/4';
        if (txt) txt.textContent = 'SINK FLAGSHIP CRUISER "MOSKVA"';
        if (sub) sub.textContent = `Drop to Hard Deck (${altHint}) and sink the Soviet flagship guarding the task force!`;
      } else {
        if (tag) tag.textContent = 'M5 • OBJ 4/4';
        if (txt) txt.textContent = 'VICTORY TRAP: USS ENTERPRISE CVN-65';
        if (sub) sub.textContent = 'Hostiles bugging out! Follow the green Home Beacon & catch the 3-wire!';
      }
    } else if (sm.missionId === 'm4') {
      if (sm.phase === 1) {
        if (tag) tag.textContent = 'M4 • OBJ 1/4';
        if (txt) txt.textContent = `MIDNIGHT COASTAL PROBE (${sm.phaseKills}/${sm.phaseTarget})`;
        if (sub) sub.textContent = 'Intercept the Soviet night fighters probing San Diego Bay at Angels 20!';
      } else if (sm.phase === 2) {
        if (tag) tag.textContent = 'M4 • OBJ 2/4';
        if (txt) txt.textContent = `SINK AMPHIBIOUS RAIDERS (${sm.phaseKills}/${sm.phaseTarget})`;
        if (sub) sub.textContent = `Drop to Hard Deck (${altHint}) and sink the Soviet ships off Coronado Beach!`;
      } else if (sm.phase === 3) {
        if (tag) tag.textContent = 'M4 • OBJ 3/4';
        if (txt) txt.textContent = 'BOSS: Tu-22M3 "BACKFIRE-C"';
        if (sub) sub.textContent = 'Splash the Soviet Backfire-C bomber threatening the Coronado Bridge!';
      } else {
        if (tag) tag.textContent = 'M4 • OBJ 4/4';
        if (txt) txt.textContent = 'NIGHT PAPI RECOVERY: NAS NORTH ISLAND';
        if (sub) sub.textContent = 'Coast clear! Follow the green Home Beacon to illuminated Runway 18/36!';
      }
    } else if (sm.missionId === 'm3') {
      if (sm.phase === 1) {
        if (tag) tag.textContent = 'M3 • OBJ 1/4';
        if (txt) txt.textContent = `MOJAVE CANYON RUN (${sm.phaseKills}/${sm.phaseTarget})`;
        if (sub) sub.textContent = `Fly low on the Hard Deck (${altHint}) and clear the Mojave Aggressor strike flight!`;
      } else if (sm.phase === 2) {
        if (tag) tag.textContent = 'M3 • OBJ 2/4';
        if (txt) txt.textContent = `ANGELS 20 AMBUSH (${sm.phaseKills}/${sm.phaseTarget})`;
        if (sub) sub.textContent = `Climb to Angels 20 (${altHint}) and break Viper's high-altitude bounce!`;
      } else if (sm.phase === 3) {
        if (tag) tag.textContent = 'M3 • OBJ 3/4';
        if (txt) txt.textContent = 'GRADUATION DUEL: CDR "VIPER"';
        if (sub) sub.textContent = 'Defeat Top Gun Commander Viper in a supersonic canyon dogfight!';
      } else {
        if (tag) tag.textContent = 'M3 • OBJ 4/4';
        if (txt) txt.textContent = 'LAND AT NAWS CHINA LAKE';
        if (sub) sub.textContent = 'Viper salutes you! Follow the green Home Beacon back to China Lake runway!';
      }
    } else if (sm.missionId === 'm2') {
      if (sm.phase === 1) {
        if (tag) tag.textContent = 'M2 • OBJ 1/4';
        if (txt) txt.textContent = `ACM HOP: AGGRESSOR WING (${sm.phaseKills}/${sm.phaseTarget})`;
        if (sub) sub.textContent = 'Clear the Top Gun Aggressor flight at Angels 20 over Miramar!';
      } else if (sm.phase === 2) {
        if (tag) tag.textContent = 'M2 • OBJ 2/4';
        if (txt) txt.textContent = `JESTER'S HARD DECK BAIT (${sm.phaseKills}/${sm.phaseTarget})`;
        if (sub) sub.textContent = `Drop to Hard Deck (${altHint}) and clear Jester's low-altitude ambush flight!`;
      } else if (sm.phase === 3) {
        if (tag) tag.textContent = 'M2 • OBJ 3/4';
        if (txt) txt.textContent = 'INSTRUCTOR DUEL: LCDR "JESTER"';
        if (sub) sub.textContent = "Score a simulated guns/missile kill on Jester's Aggressor Lead!";
      } else {
        if (tag) tag.textContent = 'M2 • OBJ 4/4';
        if (txt) txt.textContent = 'LAND ON NAS MIRAMAR RUNWAY 24R';
        if (sub) sub.textContent = 'Jester conceded the hop! Follow the green Home Beacon & touch down at Miramar!';
      }
    } else {
      if (sm.phase === 1) {
        if (tag) tag.textContent = 'OBJ 1/4';
        if (txt) txt.textContent = `INTERCEPT MiG-28 WING (${sm.phaseKills}/${sm.phaseTarget})`;
        if (sub) sub.textContent = 'Clear the MiG-28 interceptors harassing Cougar!';
      } else if (sm.phase === 2) {
        if (tag) tag.textContent = 'OBJ 2/4';
        if (txt) txt.textContent = `INVERTED DOGFIGHT: ACES (${sm.phaseKills}/${sm.phaseTarget})`;
        if (sub) sub.textContent = `Press ${superHint} for ★ INVERTED SUPER & splash the 4 MiG-28 Aces!`;
      } else if (sm.phase === 3) {
        if (tag) tag.textContent = 'OBJ 3/4';
        if (txt) txt.textContent = 'SPLASH MiG-28 LEAD "RED BARON-1"';
        if (sub) sub.textContent = 'Watch for telegraphed Crescendo salvos & take down the Squadron Leader!';
      } else {
        if (tag) tag.textContent = 'OBJ 4/4';
        if (txt) txt.textContent = sm.cougarLanded ? 'LAND ON USS ENTERPRISE CVN-65' : 'ESCORT COUGAR BACK TO USS ENTERPRISE';
        if (sub) sub.textContent = sm.cougarLanded
          ? 'Cougar is safe on deck! Follow the green Home Beacon & trap the 3-wire!'
          : 'Stay with Cougar and guide him south to the carrier deck!';
      }
    }
  }

  function spawnStoryEnemy(kind, distMin = 390, distMax = 530, forcePlane = 1) {
    const state = getState();
    const p = state.player;
    const ang = p.heading + (Math.random() - 0.5) * 1.25;
    const dist = distMin + Math.random() * (distMax - distMin);
    const x = p.x + Math.cos(ang) * dist;
    const y = p.y + Math.sin(ang) * dist;
    const isAce = kind === 'ace';
    const eType = (kind === 'ace' || kind === 'mig') ? (isAce ? 'ace' : 'mig') : kind;
    state.enemies.push({
      id: nextEnemyUid(),
      type: eType,
      x, y, plane: forcePlane,
      isSurface: false, isNaval: false,
      hp: isAce ? 125 : 58,
      maxHp: isAce ? 125 : 58,
      speed: isAce ? 162 : 132,
      r: isAce ? 19 : 16,
      fireRate: isAce ? 1.65 : 2.25,
      fireTimer: 1.15 + Math.random() * 0.7,
      score: isAce ? 260 : 120,
      xp: isAce ? 28 : 14,
      emblemDrop: 0.14,
      hitFlash: 0,
      phaseTimer: 0,
      angle: Math.atan2(p.y - y, p.x - x),
      maneuver: isAce ? 'flank' : 'pursuit',
      turnSign: Math.random() < 0.5 ? -1 : 1,
      lootMult: 1.0,
      isStoryTarget: true
    });
  }

  function spawnStoryM1Boss() {
    const state = getState();
    const p = state.player;
    const ang = p.heading;
    const bx = p.x + Math.cos(ang) * 470;
    const by = p.y + Math.sin(ang) * 470;
    const cfg = {
      key: 'bear',
      bossMusic: 'boss_air1',
      title: 'STORY BOSS • MiG-28 LEAD "RED BARON-1"',
      shortName: 'RED BARON-1 (MiG-28)',
      sprite: 'foxbat',
      hp: 3400, speed: 118, r: 44, drawSize: 124, fireRate: 1.12,
      killsNeeded: 0, score: 4500, xp: 150, crDrop: 250, intelDrop: 2, partDrop: 2
    };
    state.enemies.push({
      id: nextEnemyUid(), type: 'boss', bossKey: 'bear', bossStageLvl: 1,
      bossCfg: cfg, isSurface: false, isNaval: false, isStoryBoss: true,
      x: bx, y: by, plane: 1,
      hp: cfg.hp, maxHp: cfg.hp, speed: cfg.speed, r: cfg.r,
      fireRate: cfg.fireRate, fireTimer: 1.25, bossPhase: 1, phaseTimer: 0,
      maneuver: 'orbit', turnSign: 1,
      score: cfg.score, xp: cfg.xp, emblemDrop: 0.5,
      angle: Math.atan2(p.y - by, p.x - bx), hitFlash: 0, lootMult: 1.5
    });
    AudioFX.playTrack('boss_air1', true);
    showBanner('★ BOGEY LEAD INBOUND: "RED BARON-1" (MiG-28 SQUADRON COMMANDER)! ★', 'border-rose-500 text-rose-200');
  }

  // ============================================================
  // IN-ENGINE SCRIPTED OPENING CUTSCENE: MiG-28s HARASSING COUGAR
  // Uses existing F-14 & MiG-28 sprites over open water -> cuts to Alert 5 Catapult 1!
  // ============================================================

  function startStoryMission1() {
    hideAllMajorOverlays();
    prepareStoryPilotAndMap(0);

    const state = createInitialState('story_cutscene');
    setState(state);
    const p = state.player;
    p.weapons.vulcan = 2;
    p.weapons.sidewinder = 2;
    p.weapons.sparrow = 0;
    p.weapons.phoenix = 0;
    p.weapons.flares = 1;
    p.weapons.afterburner = 1;
    p.hp = p.maxHp;
    p.fuel = p.maxFuel;
    p.invuln = 3.0;

    state.storyMode = {
      active: true,
      missionId: 'm1',
      phase: 1,
      phaseKills: 0,
      phaseTarget: 6,
      spawnTimer: 1.8,
      completed: false,
      cougar: null,
      cougarLanded: false
    };

    // Initialize the scripted Cougar Harassment cutscene 4.2 NM north of CVN-65!
    storyCutscene = {
      timer: 0,
      duration: 7.4,
      cougarX: 0,
      cougarY: -590,
      mig1X: -190, mig1Y: -470,
      mig2X: 190, mig2Y: -450,
      lockBeepCd: 0,
      beepedLock: false
    };
    state.camX = 0;
    state.camY = -590;

    if (hudLayer) {
      hudLayer.classList.add('hidden');
      hudLayer.classList.remove('flex');
    }
    const sk = document.getElementById('skipCutsceneBtn');
    if (sk) sk.classList.remove('hidden');
    AudioFX.playTrack(getCurrentMap().theme, false);
  }

  function finishStoryM1CutsceneToAlert5() {
    storyCutscene = null;
    const sk = document.getElementById('skipCutsceneBtn');
    if (sk) sk.classList.add('hidden');
    const state = getState();
    if (!state) return;

    // Cut cleanly to Maverick prefueled & hot on Alert 5 Catapult 1!
    const p = state.player;
    p.x = 0; p.y = -10;
    p.heading = -Math.PI / 2;
    p.plane = 1; p.visualPlane = 1;
    p.hp = p.maxHp; p.fuel = p.maxFuel;
    p.invuln = 3.5;
    state.camX = 0; state.camY = -10;
    state.mode = 'catshot';
    state.catShot = { rpm: 0.15, dir: 1, timer: 0, fired: false, shooterPose: 0, grade: null };
    state.launchTimer = 1.25;
    state.trapGrace = 4.5;

    if (hudLayer) {
      hudLayer.classList.remove('hidden');
      hudLayer.classList.add('flex');
    }
    updateWeaponsHud();
    updateStoryObjHud();
    showBanner('★ ALERT 5 — PREFUELED ON CATAPULT 1! HIT SPACE / TAP TO LAUNCH! ★', 'border-amber-400 text-amber-200');
  }

  function startMissionIntroCutscene(missionId, onFinish) {
    const state = getState();
    const durations = { m2: 6.6, m3: 6.8, m4: 6.8, m5: 7.0, m6: 7.2 };
    storyCutscene = {
      missionId,
      timer: 0,
      duration: durations[missionId] || 6.6,
      onFinish,
      lockBeepCd: 0.4,
      sfxPlayed: {},
      jet1X: -48, jet1Y: 160,
      jet2X: 48, jet2Y: 195,
      bogeyX: 290, bogeyY: -240,
      sledX: -420, sledY: 40,
      ufoAlpha: 0
    };
    state.mode = 'story_cutscene';
    state.camX = 0;
    state.camY = 0;
    if (hudLayer) {
      hudLayer.classList.add('hidden');
      hudLayer.classList.remove('flex');
    }
    const sk = document.getElementById('skipCutsceneBtn');
    if (sk) sk.classList.remove('hidden');
  }

  function finishActiveStoryCutscene() {
    const sc = storyCutscene;
    if (!sc || !sc.missionId || sc.missionId === 'm1') {
      finishStoryM1CutsceneToAlert5();
      return;
    }
    const cb = sc.onFinish;
    storyCutscene = null;
    const sk = document.getElementById('skipCutsceneBtn');
    if (sk) sk.classList.add('hidden');
    const state = getState();
    if (state) {
      state.mode = 'catshot';
      state.camX = 0;
      state.camY = 0;
    }
    if (hudLayer) {
      hudLayer.classList.remove('hidden');
      hudLayer.classList.add('flex');
    }
    updateWeaponsHud();
    updateStoryObjHud();
    if (typeof cb === 'function') cb();
  }

  function updateStoryCutscene(dt) {
    const sc = storyCutscene;
    if (!sc) { finishActiveStoryCutscene(); return; }
    const state = getState();
    if (!state) return;
    sc.timer += dt;
    const mid = sc.missionId || 'm1';

    if (mid === 'm1') {
      // Cougar's F-14 cruises North over open ocean
      sc.cougarY -= 82 * dt;
      sc.cougarX = Math.sin(sc.timer * 1.4) * 28;
      const lockT = Math.min(1, sc.timer / 2.6);
      const targetM1X = sc.cougarX, targetM1Y = sc.cougarY + 108;
      const targetM2X = sc.cougarX + 95, targetM2Y = sc.cougarY + 132;
      sc.mig1X += (targetM1X - sc.mig1X) * Math.min(1, dt * (1.8 + lockT * 2.4));
      sc.mig1Y += (targetM1Y - sc.mig1Y) * Math.min(1, dt * (1.8 + lockT * 2.4));
      sc.mig2X += (targetM2X - sc.mig2X) * Math.min(1, dt * (1.5 + lockT * 2.0));
      sc.mig2Y += (targetM2Y - sc.mig2Y) * Math.min(1, dt * (1.5 + lockT * 2.0));
      if (sc.timer >= 2.4 && sc.timer < 6.0) {
        sc.lockBeepCd -= dt;
        if (sc.lockBeepCd <= 0) { sc.lockBeepCd = 0.38; AudioFX.dodgeBonus(); }
      }
      if (sc.timer < 5.8) {
        state.camX += (sc.cougarX - state.camX) * Math.min(1, dt * 6);
        state.camY += (sc.cougarY + 30 - state.camY) * Math.min(1, dt * 6);
      } else {
        state.camX += (0 - state.camX) * Math.min(1, dt * 6);
        state.camY += (-10 - state.camY) * Math.min(1, dt * 6);
      }
    } else if (mid === 'm2') {
      // M2: NAS Miramar, tandem F-14 takeoff, Jester's A-4 drops out of the sun!
      sc.jet1Y -= 98 * dt;
      sc.jet2Y -= 94 * dt;
      if (sc.timer >= 2.0) {
        sc.bogeyX += ((sc.jet1X + 14) - sc.bogeyX) * Math.min(1, dt * 3.1);
        sc.bogeyY += ((sc.jet1Y + 92) - sc.bogeyY) * Math.min(1, dt * 3.1);
        if (!sc.sfxPlayed.jester) { sc.sfxPlayed.jester = true; AudioFX.dodgeBonus(); }
      }
      state.camX += (sc.jet1X * 0.3 - state.camX) * Math.min(1, dt * 5);
      state.camY += ((sc.timer < 5.1 ? sc.jet1Y + 10 : 0) - state.camY) * Math.min(1, dt * 5);
    } else if (mid === 'm3') {
      // M3: China Lake, low-altitude canyon run, Mach-5 SNORT rocket sled, Viper rolls inverted!
      sc.jet1Y -= 118 * dt;
      sc.jet1X = Math.sin(sc.timer * 2.2) * 34;
      sc.sledX += 460 * dt;
      sc.sledY = sc.jet1Y - 120;
      if (sc.timer >= 2.3) {
        sc.bogeyX += (sc.jet1X - sc.bogeyX) * Math.min(1, dt * 3.8);
        sc.bogeyY += ((sc.jet1Y - 26) - sc.bogeyY) * Math.min(1, dt * 3.8);
        if (!sc.sfxPlayed.viper) { sc.sfxPlayed.viper = true; AudioFX.superIgnite && AudioFX.superIgnite(); }
      }
      state.camX += (sc.jet1X * 0.5 - state.camX) * Math.min(1, dt * 5);
      state.camY += ((sc.timer < 5.3 ? sc.jet1Y : 0) - state.camY) * Math.min(1, dt * 5);
    } else if (mid === 'm4') {
      // M4: Coronado Night Ops, midnight bridge/searchlight pan, Bear-H & Backfire radar blips crossing coast!
      sc.bogeyX -= 76 * dt;
      sc.bogeyY += 44 * dt;
      if (sc.timer >= 2.0 && sc.timer < 5.2) {
        sc.lockBeepCd -= dt;
        if (sc.lockBeepCd <= 0) { sc.lockBeepCd = 0.45; AudioFX.dodgeBonus(); }
      }
      if (sc.timer < 5.0) {
        state.camX += ((-110 + sc.timer * 28) - state.camX) * Math.min(1, dt * 3.5);
        state.camY += ((-140 + sc.timer * 22) - state.camY) * Math.min(1, dt * 3.5);
      } else {
        state.camX += (0 - state.camX) * Math.min(1, dt * 6);
        state.camY += (0 - state.camY) * Math.min(1, dt * 6);
      }
    } else if (mid === 'm5') {
      // M5: Crisis in the Indian Ocean, Iceman 6-on-1 over Moskva cruiser, then cut to Enterprise Cat 1!
      sc.jet1Y -= 86 * dt;
      sc.jet1X = Math.sin(sc.timer * 2.8) * 52;
      if (sc.timer >= 1.8 && sc.timer < 5.2) {
        sc.lockBeepCd -= dt;
        if (sc.lockBeepCd <= 0) { sc.lockBeepCd = 0.34; AudioFX.dodgeBonus(); }
      }
      if (sc.timer < 5.2) {
        state.camX += (sc.jet1X - state.camX) * Math.min(1, dt * 5);
        state.camY += (sc.jet1Y - state.camY) * Math.min(1, dt * 5);
      } else {
        state.camX += (0 - state.camX) * Math.min(1, dt * 6);
        state.camY += (-10 - state.camY) * Math.min(1, dt * 6);
      }
    } else if (mid === 'm6') {
      // M6: Area 51 Groom Lake Epilogue, Hangar 18 / S-4 beam & Zeta Mothership Prime decloaking!
      if (sc.timer >= 1.8) {
        sc.ufoAlpha = Math.min(1, sc.ufoAlpha + dt * 0.65);
        if (!sc.sfxPlayed.ufo) { sc.sfxPlayed.ufo = true; AudioFX.superIgnite && AudioFX.superIgnite(); }
      }
      if (sc.timer < 5.5) {
        state.camX += (0 - state.camX) * Math.min(1, dt * 4);
        state.camY += ((-180) - state.camY) * Math.min(1, dt * 3.2);
      } else {
        state.camX += (0 - state.camX) * Math.min(1, dt * 6);
        state.camY += (0 - state.camY) * Math.min(1, dt * 6);
      }
    }

    if (sc.timer >= sc.duration) {
      finishActiveStoryCutscene();
    }
  }

  function drawCutsceneBurnerPlume(ctx, x, y, t, blue = false, scale = 1) {
    const flicker = Math.sin(t * 44 + x * 0.2) * 3.5;
    const outerLen = (16 + flicker) * scale;
    const innerLen = (8 + flicker * 0.45) * scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = blue ? 'rgba(56, 189, 248, 0.82)' : 'rgba(251, 146, 60, 0.80)';
    ctx.beginPath();
    ctx.ellipse(0, outerLen * 0.5, 4.2 * scale, outerLen * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = blue ? 'rgba(224, 242, 254, 0.95)' : 'rgba(254, 240, 138, 0.94)';
    ctx.beginPath();
    ctx.ellipse(0, innerLen * 0.45, 2.0 * scale, innerLen * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderStoryCutscene() {
    const sc = storyCutscene;
    if (!sc) return;
    const state = getState();
    if (!state) return;
    const ctx = getCtx();
    const { W, H } = getView();
    const mid = sc.missionId || 'm1';
    const distNM = Math.hypot(state.camX, state.camY) / 140;
    drawWorldOceanAndCarrier(distNM, getEffectiveThreatInfo(distNM));

    ctx.save();
    ctx.translate(W * 0.5 - state.camX, H * 0.5 - state.camY);

    let topTitle = '';
    let speaker = '';
    let line = '';
    let speakerColor = '#38bdf8';
    let portraitKey = 'maverick';

    if (mid === 'm1') {
      if (sc.timer < 5.8) {
        if (sc.timer >= 2.3) {
          const pulse = 0.5 + 0.5 * Math.sin(sc.timer * 18);
          ctx.save();
          ctx.fillStyle = `rgba(239, 68, 68, ${0.14 + pulse * 0.14})`;
          ctx.beginPath();
          ctx.moveTo(sc.mig1X, sc.mig1Y - 12);
          ctx.lineTo(sc.cougarX - 28, sc.cougarY + 12);
          ctx.lineTo(sc.cougarX + 28, sc.cougarY + 12);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = pulse > 0.5 ? '#ef4444' : '#fde047';
          ctx.lineWidth = 2.6;
          const lr = 34 + pulse * 6;
          ctx.beginPath();
          ctx.moveTo(sc.cougarX, sc.cougarY - lr); ctx.lineTo(sc.cougarX + lr, sc.cougarY);
          ctx.lineTo(sc.cougarX, sc.cougarY + lr); ctx.lineTo(sc.cougarX - lr, sc.cougarY);
          ctx.closePath(); ctx.stroke();
          ctx.font = '900 10px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fca5a5';
          ctx.fillText('⚠ HARD RADAR LOCK! ⚠', sc.cougarX, sc.cougarY - 46);
          ctx.restore();
        }
        ctx.save(); ctx.translate(sc.cougarX, sc.cougarY);
        drawCutsceneBurnerPlume(ctx, -7, 30, sc.timer, true, 0.95);
        drawCutsceneBurnerPlume(ctx, 7, 30, sc.timer + 0.4, true, 0.95);
        if (spriteReady('f14')) ctx.drawImage(SPRITES.f14, -36, -38, 72, 76);
        ctx.font = '900 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#38bdf8';
        ctx.fillText('COUGAR (F-14A)', 0, 56);
        ctx.restore();
        [[sc.mig1X, sc.mig1Y, 'MiG-28 LEAD'], [sc.mig2X, sc.mig2Y, 'MiG-28 #2']].forEach(([mx, my, lbl]) => {
          ctx.save(); ctx.translate(mx, my);
          drawCutsceneBurnerPlume(ctx, 0, 24, sc.timer, false, 0.9);
          if (spriteReady('mig28')) ctx.drawImage(SPRITES.mig28, -28, -30, 56, 60);
          ctx.font = '800 8px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fb7185';
          ctx.fillText(lbl, 0, 44);
          ctx.restore();
        });
      } else {
        drawCatShotDeckCrewWorld();
        ctx.save(); ctx.translate(0, -10);
        drawCutsceneBurnerPlume(ctx, -7, 32, sc.timer, false, 0.8);
        drawCutsceneBurnerPlume(ctx, 7, 32, sc.timer + 0.3, false, 0.8);
        if (spriteReady('f14')) ctx.drawImage(SPRITES.f14, -36, -38, 72, 76);
        ctx.font = '900 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047';
        ctx.fillText('MAVERICK • ALERT 5 READY', 0, 56);
        ctx.restore();
      }
      topTitle = sc.timer < 5.8 ? 'INDIAN OCEAN • 4.2 NM NORTH OF USS ENTERPRISE (CVN-65)' : 'USS ENTERPRISE (CVN-65) • ALERT 5 CATAPULT 1';
      speaker = 'UHF 243.0 • LTJG "COUGAR"';
      portraitKey = 'hollywood';
      line = '"Mustang, I got two unidentified bogeys closing fast from the north. Those are MiG-28s!"';
      if (sc.timer >= 2.5 && sc.timer < 5.6) {
        speaker = 'UHF 243.0 • LTJG "COUGAR" (DISTRESS)';
        line = '"He\'s right on my tail! HARD RADAR LOCK! I can\'t shake him, requesting immediate backup!"';
        speakerColor = '#fb7185';
      } else if (sc.timer >= 5.6) {
        speaker = 'UHF 255.4 • AIR BOSS • USS ENTERPRISE';
        portraitKey = 'paddles';
        speakerColor = '#fde047';
        line = '"Alert 5! Maverick, you\'re prefueled and hot on Catapult 1. LAUNCH IMMEDIATELY and save Cougar!"';
      }
    } else if (mid === 'm2') {
      // M2: NAS MIRAMAR, golden-hour tandem takeoff & Jester's A-4 bounce!
      ctx.save();
      ctx.fillStyle = 'rgba(251, 146, 60, 0.14)';
      ctx.fillRect(state.camX - W, state.camY - H, W * 2, H * 2);
      ctx.restore();
      [[sc.jet1X, sc.jet1Y, 'MAVERICK / GOOSE', '#fde047', false], [sc.jet2X, sc.jet2Y, 'ICEMAN / SLIDER', '#38bdf8', true]].forEach(([jx, jy, lbl, col, blue]) => {
        ctx.save(); ctx.translate(jx, jy);
        drawCutsceneBurnerPlume(ctx, -7, 30, sc.timer, blue, 1.0);
        drawCutsceneBurnerPlume(ctx, 7, 30, sc.timer + 0.35, blue, 1.0);
        if (spriteReady('f14')) ctx.drawImage(SPRITES.f14, -34, -36, 68, 72);
        ctx.font = '900 8px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = col;
        ctx.fillText(lbl, 0, 58);
        ctx.restore();
      });
      if (sc.timer >= 2.0) {
        const pulse = 0.5 + 0.5 * Math.sin(sc.timer * 14);
        ctx.save(); ctx.translate(sc.bogeyX, sc.bogeyY);
        drawCutsceneBurnerPlume(ctx, 0, 22, sc.timer, false, 0.85);
        if (spriteReady('mig28')) ctx.drawImage(SPRITES.mig28, -26, -28, 52, 56);
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.arc(0, 0, 32 + pulse * 6, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '900 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fbbf24';
        ctx.fillText('JESTER (AGGRESSOR A-4)', 0, 48);
        ctx.restore();
        ctx.font = '900 11px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047';
        ctx.fillText('★ HARD DECK IS 10,000 FEET • FIGHT\'S ON! ★', sc.jet1X, sc.jet1Y - 56);
      }
      topTitle = 'NAS MIRAMAR, SAN DIEGO • FIGHTERTOWN USA • HOP 1';
      speaker = sc.timer < 2.2 ? 'UHF 255.4 • CDR "VIPER" • TOP GUN CO' : 'UHF 243.0 • LCDR "JESTER" (AGGRESSOR)';
      portraitKey = sc.timer < 2.2 ? 'viper' : 'hollywood';
      speakerColor = sc.timer < 2.2 ? '#38bdf8' : '#fbbf24';
      line = sc.timer < 2.2
        ? '"Gentlemen, welcome to Fightertown. Two Tomcats off Runway 24R. Keep your heads on a swivel!"'
        : '"Right out of the sun, Maverick! Hard deck is 10,000 feet. Let\'s see if you\'re as hot as they say. FIGHT\'S ON!"';
    } else if (mid === 'm3') {
      // M3: CHINA LAKE, canyon fly-through + Mach-5 SNORT rocket sled + Viper inverted roll!
      ctx.save();
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.35)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-600, sc.sledY); ctx.lineTo(600, sc.sledY); ctx.stroke();
      const sledGrad = ctx.createLinearGradient(sc.sledX - 210, sc.sledY, sc.sledX, sc.sledY);
      sledGrad.addColorStop(0, 'rgba(249, 115, 22, 0)');
      sledGrad.addColorStop(0.6, 'rgba(249, 115, 22, 0.85)');
      sledGrad.addColorStop(1, '#fef08a');
      ctx.fillStyle = sledGrad;
      ctx.fillRect(sc.sledX - 210, sc.sledY - 7, 210, 14);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(sc.sledX, sc.sledY - 7, 28, 14);
      ctx.font = '800 8px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fdba74';
      ctx.fillText('SNORT MACH-5 SLED', sc.sledX, sc.sledY - 14);
      ctx.restore();
      ctx.save(); ctx.translate(sc.jet1X, sc.jet1Y);
      drawCutsceneBurnerPlume(ctx, -7, 30, sc.timer, true, 1.05);
      drawCutsceneBurnerPlume(ctx, 7, 30, sc.timer + 0.3, true, 1.05);
      if (spriteReady('f14')) ctx.drawImage(SPRITES.f14, -34, -36, 68, 72);
      ctx.font = '900 8px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#38bdf8';
      ctx.fillText('MAVERICK (HARD DECK)', 0, 56);
      ctx.restore();
      if (sc.timer >= 2.3) {
        const rollScale = Math.cos((sc.timer - 2.3) * 4.5);
        const pulse = 0.5 + 0.5 * Math.sin(sc.timer * 14);
        ctx.save(); ctx.translate(sc.bogeyX, sc.bogeyY);
        ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 34 + pulse * 5, 0, Math.PI * 2); ctx.stroke();
        ctx.scale(Math.max(0.28, Math.abs(rollScale)) * (rollScale < 0 ? -1 : 1), 1);
        drawCutsceneBurnerPlume(ctx, 0, 24, sc.timer, false, 0.9);
        if (spriteReady('mig28')) ctx.drawImage(SPRITES.mig28, -28, -30, 56, 60);
        ctx.restore();
        ctx.font = '900 10px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047';
        ctx.fillText('VIPER (INVERTED PASS!)', sc.bogeyX, sc.bogeyY - 42);
      }
      topTitle = 'NAWS CHINA LAKE • MOJAVE CANYON GRADUATION HOP';
      speaker = 'UHF 255.4 • CDR "VIPER" • TOP GUN CO';
      portraitKey = 'viper';
      speakerColor = '#fbbf24';
      line = sc.timer < 2.6
        ? '"Down in the dirt, Maverick! Thread the Mojave canyon past the SNORT rocket track and stay sharp."'
        : '"Welcome to the canyon, kid. Don\'t lose sight. Today you\'re flying against me!"';
    } else if (mid === 'm4') {
      // M4: CORONADO NIGHT OPS, midnight bridge, rotating searchlight, Bear-H & Backfire blips!
      const klaxon = sc.timer >= 2.0 ? (0.5 + 0.5 * Math.sin(sc.timer * 14)) : 0;
      ctx.save();
      const slAng = -0.8 + Math.sin(sc.timer * 1.4) * 0.7;
      ctx.translate(-180, 90);
      ctx.rotate(slAng);
      const beamG = ctx.createLinearGradient(0, 0, 520, 0);
      beamG.addColorStop(0, 'rgba(253, 224, 71, 0.34)');
      beamG.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = beamG;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(520, -74); ctx.lineTo(520, 74); ctx.closePath(); ctx.fill();
      ctx.restore();
      [[sc.bogeyX, sc.bogeyY, 'BEAR-H BOMBER', 'bear'], [sc.bogeyX + 85, sc.bogeyY - 55, 'BACKFIRE #1', 'backfire'], [sc.bogeyX - 70, sc.bogeyY - 45, 'BACKFIRE #2', 'backfire']].forEach(([bx, by, lbl, sp]) => {
        ctx.save(); ctx.translate(bx, by);
        if (spriteReady(sp)) ctx.drawImage(SPRITES[sp], -32, -32, 64, 64);
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.45 + klaxon * 0.55})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 38 + klaxon * 5, 0, Math.PI * 2); ctx.stroke();
        ctx.font = '800 8px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fca5a5';
        ctx.fillText(lbl, 0, 44);
        ctx.restore();
      });
      if (sc.timer >= 2.0) {
        ctx.font = '900 12px Orbitron, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = klaxon > 0.5 ? '#ef4444' : '#fde047';
        ctx.fillText('⚠ SCRAMBLE! DEFEND SAN DIEGO BAY! ⚠', state.camX, state.camY - 90);
      }
      topTitle = 'NAS NORTH ISLAND • CORONADO MIDNIGHT ALERT (NIGHT OPS)';
      speaker = sc.timer < 2.5 ? 'UHF 255.4 • NORAD COASTAL RADAR' : 'UHF 255.4 • NASNI TOWER • RED ALERT';
      portraitKey = sc.timer < 2.5 ? 'sparks' : 'viper';
      speakerColor = '#fb7185';
      line = sc.timer < 2.5
        ? '"Multiple heavy radar contacts crossing the 12-mile line off Point Loma: Bear-H bombers and Backfire escorts!"'
        : '"SCRAMBLE! THIS IS NOT A DRILL! Launch off North Island and hold the Coronado Line!"';
    } else if (mid === 'm5') {
      // M5: CRISIS IN THE INDIAN OCEAN, Iceman 6-on-1 over Moskva cruiser -> cut to Enterprise!
      if (sc.timer < 5.2) {
        ctx.save(); ctx.translate(sc.jet1X + 40, sc.jet1Y + 130);
        if (spriteReady('moskva')) ctx.drawImage(SPRITES.moskva, -46, -90, 92, 180);
        ctx.font = '900 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fb923c';
        ctx.fillText('MOSKVA MISSILE CRUISER', 0, 104);
        ctx.restore();
        ctx.save(); ctx.translate(sc.jet1X, sc.jet1Y);
        drawCutsceneBurnerPlume(ctx, -7, 30, sc.timer, true, 1.05);
        drawCutsceneBurnerPlume(ctx, 7, 30, sc.timer + 0.3, true, 1.05);
        if (spriteReady('f14')) ctx.drawImage(SPRITES.f14, -34, -36, 68, 72);
        ctx.font = '900 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#38bdf8';
        ctx.fillText('ICEMAN (ENGAGED 6-ON-1)', 0, 56);
        ctx.restore();
        const pulse = 0.5 + 0.5 * Math.sin(sc.timer * 18);
        [[-90, 85], [90, 85], [-130, 130], [130, 130]].forEach(([ox, oy]) => {
          const mx = sc.jet1X + ox * (1 - Math.min(0.35, sc.timer * 0.08));
          const my = sc.jet1Y + oy;
          ctx.save();
          ctx.fillStyle = `rgba(239, 68, 68, ${0.10 + pulse * 0.12})`;
          ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(sc.jet1X - 18, sc.jet1Y); ctx.lineTo(sc.jet1X + 18, sc.jet1Y); ctx.closePath(); ctx.fill();
          ctx.translate(mx, my);
          drawCutsceneBurnerPlume(ctx, 0, 22, sc.timer, false, 0.8);
          if (spriteReady('mig28')) ctx.drawImage(SPRITES.mig28, -24, -26, 48, 52);
          ctx.restore();
        });
      } else {
        drawCatShotDeckCrewWorld();
        ctx.save(); ctx.translate(0, -10);
        drawCutsceneBurnerPlume(ctx, -7, 32, sc.timer, true, 0.9);
        drawCutsceneBurnerPlume(ctx, 7, 32, sc.timer + 0.2, true, 0.9);
        if (spriteReady('f14')) ctx.drawImage(SPRITES.f14, -36, -38, 72, 76);
        ctx.font = '900 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047';
        ctx.fillText('MAVERICK • WEAPONS FREE!', 0, 56);
        ctx.restore();
      }
      topTitle = sc.timer < 5.2 ? 'INDIAN OCEAN CRISIS ZONE • 18 NM NORTH OF CVN-65' : 'USS ENTERPRISE (CVN-65) • LAUNCH THE ALERT FIVE!';
      speaker = sc.timer < 5.0 ? 'UHF 243.0 • LT "ICEMAN" (ENGAGED)' : 'UHF 255.4 • AIR BOSS • USS ENTERPRISE';
      portraitKey = sc.timer < 5.0 ? 'iceman' : 'paddles';
      speakerColor = sc.timer < 5.0 ? '#fb7185' : '#fde047';
      line = sc.timer < 5.0
        ? '"Hollywood\'s down and Moskva\'s locking radar! I\'ve got six MiGs on my tail. Maverick, I need a wingman NOW!"'
        : '"Launch the Alert Five! Maverick, take the cat shot, WEAPONS FREE! Relieve Iceman and sink that cruiser!"';
    } else if (mid === 'm6') {
      // M6: GROOM LAKE EPILOGUE, Hangar 18 / Sector S-4 emerald tractor beam & Zeta Mothership decloak!
      const beamPulse = 0.65 + 0.35 * Math.sin(sc.timer * 12);
      if (sc.timer >= 1.2) {
        ctx.save();
        const beamG = ctx.createLinearGradient(-72, 0, 72, 0);
        beamG.addColorStop(0, 'rgba(52, 211, 153, 0)');
        beamG.addColorStop(0.5, `rgba(110, 231, 183, ${0.45 * beamPulse})`);
        beamG.addColorStop(1, 'rgba(52, 211, 153, 0)');
        ctx.fillStyle = beamG;
        ctx.fillRect(-72, -700, 144, 640);
        ctx.fillStyle = `rgba(236, 253, 245, ${0.38 * beamPulse})`;
        ctx.fillRect(-14, -700, 28, 640);
        ctx.restore();
      }
      if (sc.ufoAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = sc.ufoAlpha;
        ctx.translate(0, -210 + Math.sin(sc.timer * 3) * 10);
        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 88 + Math.sin(sc.timer * 10) * 6, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(110, 231, 183, 0.45)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, 108 - Math.sin(sc.timer * 8) * 5, 0, Math.PI * 2); ctx.stroke();
        if (spriteReady('ufoBoss')) {
          ctx.drawImage(SPRITES.ufoBoss, -74, -74, 148, 148);
        } else {
          ctx.fillStyle = '#064e3b'; ctx.beginPath(); ctx.ellipse(0, 0, 74, 34, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#34d399'; ctx.beginPath(); ctx.arc(0, -6, 22, 0, Math.PI * 2); ctx.fill();
        }
        ctx.font = '900 10px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#6ee7b7';
        ctx.fillText('⚠ ZETA MOTHERSHIP PRIME (DECLOAKING) ⚠', 0, 96);
        ctx.restore();
      }
      topTitle = 'AREA 51 • GROOM LAKE / SECTOR S-4 (EYES ONLY)';
      speaker = sc.timer < 3.4 ? 'UHF 311.0 • HANGAR 18 RADAR' : 'UHF 311.0 • SECTOR S-4 COMMAND';
      portraitKey = sc.timer < 3.4 ? 'ghost' : 'viper';
      speakerColor = '#34d399';
      line = sc.timer < 3.4
        ? '"Massive gravitational spike directly above Sector S-4. Emerald tractor beam locked on the dry lakebed!"'
        : '"EYES ONLY, Maverick. Intercept unknown craft immediately and keep Groom Lake off the evening news!"';
    }
    ctx.restore();

    // Cinematic Letterbox Bars + Pilot Portrait UHF Dialogue Panel + Wrapped Subtitles
    const topBarH = Math.max(38, Math.min(54, H * 0.085));
    const botBarH = Math.max(78, Math.min(104, H * 0.175));
    ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
    ctx.fillRect(0, 0, W, topBarH);
    ctx.fillRect(0, H - botBarH, W, botBarH);

    // Thin brass/cyan telemetry accent seams on letterbox borders
    ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
    ctx.fillRect(0, topBarH - 1, W, 1);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
    ctx.fillRect(0, H - botBarH, W, 1);

    // Top theater title (clipped/wrapped safely away from top-right Skip button)
    ctx.font = `900 ${W < 760 ? 10 : 11}px Orbitron, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    const titleMaxW = Math.max(180, W - 260);
    const titleLines = wrapCanvasText(ctx, topTitle, titleMaxW, 1);
    ctx.fillText(titleLines[0] || topTitle, W * 0.5, topBarH * 0.58);

    // Bottom UHF Dialogue Card centered cleanly inside bottom letterbox
    const cardW = Math.min(760, W - 28);
    const cardX = (W - cardW) * 0.5;
    const portraitSize = Math.max(46, Math.min(62, botBarH - 20));
    const hasPortrait = portraitReady(portraitKey);
    const textLeft = hasPortrait ? cardX + portraitSize + 14 : cardX + 8;
    const textMaxW = Math.max(160, cardX + cardW - textLeft - 8);
    const cardTop = H - botBarH + (botBarH - portraitSize) * 0.5 - 2;

    if (hasPortrait) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cardX, cardTop, portraitSize, portraitSize, 8);
      ctx.clip();
      ctx.drawImage(PORTRAIT_IMGS[portraitKey], cardX, cardTop, portraitSize, portraitSize);
      ctx.restore();
      ctx.strokeStyle = speakerColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(cardX, cardTop, portraitSize, portraitSize, 8);
      ctx.stroke();
    }

    // Speaker line + live 4-bar UHF radio equalizer
    ctx.textAlign = 'left';
    ctx.font = `900 ${W < 760 ? 9 : 10}px Orbitron, sans-serif`;
    ctx.fillStyle = speakerColor;
    const speakerY = cardTop + 13;
    ctx.fillText(speaker, textLeft, speakerY);
    const speakerW = ctx.measureText(speaker).width;
    const eqX = Math.min(cardX + cardW - 28, textLeft + speakerW + 10);
    for (let b = 0; b < 4; b++) {
      const bh = 3 + Math.abs(Math.sin(sc.timer * (11 + b * 3.1) + b * 1.3)) * 8;
      ctx.fillStyle = speakerColor;
      ctx.fillRect(eqX + b * 4.5, speakerY - bh + 1, 2.8, bh);
    }

    // Wrapped subtitle lines (never clip off screen on mobile or desktop!)
    const subFontSize = W < 760 ? 11 : 12.5;
    ctx.font = `600 ${subFontSize}px Inter, sans-serif`;
    ctx.fillStyle = '#f8fafc';
    const wrappedLines = wrapCanvasText(ctx, line, textMaxW, 2);
    const lineStep = subFontSize + 5;
    wrappedLines.forEach((wl, idx) => {
      ctx.fillText(wl, textLeft, speakerY + 18 + idx * lineStep);
    });

    // Subtle cutscene timeline progress bar along very bottom edge
    const progress = Math.max(0, Math.min(1, sc.timer / Math.max(0.1, sc.duration)));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(0, H - 3, W, 3);
    ctx.fillStyle = speakerColor;
    ctx.fillRect(0, H - 3, W * progress, 3);

    // Smooth cinema fade-in (0.42s) and fade-out (0.32s)
    let fadeAlpha = 0;
    if (sc.timer < 0.42) fadeAlpha = 1 - sc.timer / 0.42;
    else if (sc.timer > sc.duration - 0.32) fadeAlpha = Math.min(1, (sc.timer - (sc.duration - 0.32)) / 0.32);
    if (fadeAlpha > 0.01) {
      ctx.fillStyle = `rgba(2, 6, 23, ${fadeAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function handleStoryKill(e) {
    const state = getState();
    if (!state || !state.storyMode || !state.storyMode.active) return;
    const sm = state.storyMode;
    const p = state.player;
    if (sm.missionId === 'm6') {
      if (sm.phase === 1 && !e.isStoryBoss) {
        sm.phaseKills++;
        updateStoryObjHud();
        if (sm.phaseKills >= sm.phaseTarget) {
          sm.phase = 2; sm.phaseKills = 0; sm.phaseTarget = 6;
          p.burnCharge = 100; p.aceStreak = Math.max(p.aceStreak, 10); p.superCooldown = 0; checkSuperArmed();
          updateWeaponsHud();
          updateStoryObjHud();
          AudioFX.levelUp();
          queueInstructorNote(
            'viper',
            'UHF 311.0 • SECTOR S-4 COMMAND',
            '"Scouts neutralized. Heavy TR-3B Obsidian Cruisers just dropped out of orbit! Hit ★ INVERTED SUPER and clear the Groom Lake perimeter!"',
            '★ PHASE 2: TR-3B OBSIDIAN CRUISERS ★',
            false
          );
        }
      } else if (sm.phase === 2 && !e.isStoryBoss) {
        sm.phaseKills++;
        updateStoryObjHud();
        if (sm.phaseKills >= sm.phaseTarget) {
          sm.phase = 3;
          updateStoryObjHud();
          spawnStoryM6Boss();
          queueInstructorNote(
            'viper',
            'UHF 311.0 • SECTOR S-4 COMMAND',
            '"Massive radar return directly over Hangar 18: ZETA MOTHERSHIP PRIME! Give it everything you\'ve got, Maverick!"',
            '★ FINAL COSMIC BOSS: ZETA MOTHERSHIP PRIME ★',
            false
          );
        }
      } else if (sm.phase === 3 && e.isStoryBoss) {
        sm.phase = 4;
        state.enemies.forEach(en => { if (en.hp > 0) en.fleeing = true; });
        state.enemyBullets.length = 0;
        updateStoryObjHud();
        AudioFX.playTrack('area51', false);
        AudioFX.superIgnite();
        queueInstructorNote(
          'viper',
          'UHF 311.0 • SECTOR S-4 COMMAND',
          '"Direct hit! The Mothership is breaking up! Unbelievable flying, Maverick. Bring your Tomcat back to Groom Lake Runway 14/32. This never happened."',
          '★ EPILOGUE RTB: LAND AT GROOM LAKE ★',
          false
        );
      }
      return;
    }
    if (sm.missionId === 'm5') {
      if (sm.phase === 1 && !e.isStoryBoss) {
        sm.phaseKills++;
        updateStoryObjHud();
        if (sm.phaseKills >= sm.phaseTarget) {
          sm.phase = 2; sm.phaseKills = 0; sm.phaseTarget = 6;
          p.burnCharge = 100; p.aceStreak = Math.max(p.aceStreak, 10); p.superCooldown = 0; checkSuperArmed();
          updateWeaponsHud();
          updateStoryObjHud();
          AudioFX.levelUp();
          queueInstructorNote(
            'iceman',
            'UHF 243.0 • LT "ICEMAN" • FORMING ON YOUR WING',
            '"Good shooting, Maverick! Their elite Ace flight is diving in. I\'ve got your six, hit your ★ INVERTED SUPER and let\'s clear the sky!"',
            '★ PHASE 2: WINGMEN vs. SOVIET ACES ★',
            false
          );
        }
      } else if (sm.phase === 2 && !e.isStoryBoss) {
        sm.phaseKills++;
        updateStoryObjHud();
        if (sm.phaseKills >= sm.phaseTarget) {
          sm.phase = 3;
          updateStoryObjHud();
          spawnStoryM5Boss();
          queueInstructorNote(
            'viper',
            'UHF 255.4 • AIR BOSS • USS ENTERPRISE',
            '"All bandits down, but their flagship cruiser MOSKVA is locking onto the carrier! Drop to the Hard Deck and put her under!"',
            '★ FINAL FLEET BOSS: CRUISER "MOSKVA" ★',
            false
          );
        }
      } else if (sm.phase === 3 && e.isStoryBoss) {
        sm.phase = 4;
        state.enemies.forEach(en => { if (en.hp > 0) en.fleeing = true; });
        state.enemyBullets.length = 0;
        updateStoryObjHud();
        AudioFX.playTrack('ocean', false);
        AudioFX.levelUp();
        queueInstructorNote(
          'iceman',
          'UHF 243.0 • LT "ICEMAN"',
          '"MOSKVA is sinking and the whole squadron is bugging out! You can be my wingman anytime. Let\'s bring it home to USS Enterprise!"',
          '★ VICTORY RTB: TRAP ON CVN-65 ★',
          false
        );
      }
      return;
    }
    if (sm.missionId === 'm4') {
      if (sm.phase === 1 && !e.isStoryBoss) {
        sm.phaseKills++;
        updateStoryObjHud();
        if (sm.phaseKills >= sm.phaseTarget) {
          sm.phase = 2; sm.phaseKills = 0; sm.phaseTarget = 5;
          updateStoryObjHud();
          AudioFX.levelUp();
          queueInstructorNote(
            'viper',
            'UHF 255.4 • NASNI RADAR CONTROL',
            '"Air cover cleared. Surface radar shows Soviet frigates and ekranoplans closing on Coronado Beach! Drop to Hard Deck and sink them!"',
            '★ PHASE 2: COASTAL SURFACE RAIDERS ★',
            false
          );
        }
      } else if (sm.phase === 2 && !e.isStoryBoss) {
        sm.phaseKills++;
        updateStoryObjHud();
        if (sm.phaseKills >= sm.phaseTarget) {
          sm.phase = 3;
          updateStoryObjHud();
          spawnStoryM4Boss();
          queueInstructorNote(
            'viper',
            'UHF 255.4 • NASNI TOWER',
            '"Heavy bogey inbound from Point Loma: Tu-22M3 Backfire-C lining up on the Coronado Bridge! Intercept and splash it!"',
            '★ BOSS: Tu-22M3 "BACKFIRE-C" ★',
            false
          );
        }
      } else if (sm.phase === 3 && e.isStoryBoss) {
        sm.phase = 4;
        state.enemies.forEach(en => { if (en.hp > 0) en.fleeing = true; });
        state.enemyBullets.length = 0;
        updateStoryObjHud();
        AudioFX.playTrack('coronado', false);
        AudioFX.levelUp();
        queueInstructorNote(
          'viper',
          'UHF 255.4 • NASNI TOWER',
          '"Splash one Backfire! San Diego is safe. Lights are up on Runway 18/36, fly the PAPI lights home!"',
          '★ NIGHT PAPI RECOVERY: NAS NORTH ISLAND ★',
          false
        );
      }
      return;
    }
    if (sm.missionId === 'm3') {
      if (sm.phase === 1 && !e.isStoryBoss) {
        sm.phaseKills++;
        updateStoryObjHud();
        if (sm.phaseKills >= sm.phaseTarget) {
          sm.phase = 2; sm.phaseKills = 0; sm.phaseTarget = 6;
          updateStoryObjHud();
          AudioFX.levelUp();
          queueInstructorNote(
            'viper',
            'UHF 255.4 • CDR "VIPER" • TOP GUN CO',
            '"Good canyon flying! Now check your six at Angels 20! Aggressor high cover just bounced you from the sun!"',
            '★ PHASE 2: HIGH-ALTITUDE AMBUSH ★',
            false
          );
        }
      } else if (sm.phase === 2 && !e.isStoryBoss) {
        sm.phaseKills++;
        updateStoryObjHud();
        if (sm.phaseKills >= sm.phaseTarget) {
          sm.phase = 3;
          updateStoryObjHud();
          spawnStoryM3Boss();
          queueInstructorNote(
            'viper',
            'UHF 255.4 • CDR "VIPER" • TOP GUN CO',
            '"Fights on, Maverick! Let\'s see if you\'ve got what it takes to fly with the best of the best!"',
            '★ GRADUATION DUEL: CDR "VIPER" ★',
            false
          );
        }
      } else if (sm.phase === 3 && e.isStoryBoss) {
        sm.phase = 4;
        state.enemies.forEach(en => { if (en.hp > 0) en.fleeing = true; });
        state.enemyBullets.length = 0;
        updateStoryObjHud();
        AudioFX.playTrack('chinalake', false);
        AudioFX.levelUp();
        queueInstructorNote(
          'viper',
          'UHF 255.4 • CDR "VIPER" • TOP GUN CO',
          '"Knock it off! Hell of a hop, Maverick. Your old man would\'ve been proud. Bring her home to China Lake runway!"',
          '★ RTB: LAND AT NAWS CHINA LAKE ★',
          false
        );
      }
      return;
    }
    if (sm.missionId === 'm2') {
      if (sm.phase === 1 && !e.isStoryBoss) {
        sm.phaseKills++;
        updateStoryObjHud();
        if (sm.phaseKills >= sm.phaseTarget) {
          sm.phase = 2; sm.phaseKills = 0; sm.phaseTarget = 5;
          updateStoryObjHud();
          AudioFX.levelUp();
          queueInstructorNote(
            'hollywood',
            'UHF 255.4 • LCDR "JESTER" • AGGRESSOR LEAD',
            '"Not bad, rookie. Now let\'s see how you handle low-altitude energy fighting! Dropping to the Hard Deck. Come get us if you dare!"',
            '★ PHASE 2: JESTER\'S HARD DECK BAIT ★',
            false
          );
        }
      } else if (sm.phase === 2 && !e.isStoryBoss) {
        sm.phaseKills++;
        updateStoryObjHud();
        if (sm.phaseKills >= sm.phaseTarget) {
          sm.phase = 3;
          updateStoryObjHud();
          spawnStoryM2Boss();
          queueInstructorNote(
            'hollywood',
            'UHF 255.4 • LCDR "JESTER" • AGGRESSOR LEAD',
            '"That\'s enough warm-up, Maverick. Jester\'s on your tail! Show me what got you sent to Top Gun!"',
            '★ INSTRUCTOR DUEL: LCDR "JESTER" ★',
            false
          );
        }
      } else if (sm.phase === 3 && e.isStoryBoss) {
        sm.phase = 4;
        state.enemies.forEach(en => { if (en.hp > 0) en.fleeing = true; });
        state.enemyBullets.length = 0;
        updateStoryObjHud();
        AudioFX.playTrack('miramar', false);
        AudioFX.levelUp();
        queueInstructorNote(
          'viper',
          'UHF 255.4 • CDR "VIPER" • TOP GUN CO',
          '"Knock it off! Jester\'s out. Hell of a gun solution, Maverick! Bring your Tomcat back to NAS Miramar Runway 24R."',
          '★ RTB: LAND AT NAS MIRAMAR ★',
          false
        );
      }
      return;
    }
    if (sm.phase === 1 && !e.isStoryBoss) {
      sm.phaseKills++;
      updateStoryObjHud();
      if (sm.phaseKills >= sm.phaseTarget) {
        sm.phase = 2;
        sm.phaseKills = 0;
        sm.phaseTarget = 4;
        sm.spawnTimer = 1.0;
        p.weapons.vulcan = Math.max(p.weapons.vulcan, 3);
        p.weapons.sparrow = Math.max(p.weapons.sparrow, 2);
        p.burnCharge = 100;
        p.aceStreak = Math.max(p.aceStreak, 10);
        checkSuperArmed();
        updateWeaponsHud();
        updateStoryObjHud();
        AudioFX.levelUp();
        queueInstructorNote(
          'maverick',
          'UHF 243.0 • LTJG "MAVERICK" & "GOOSE"',
          '"He\'s right above us! AIM-7M Sparrows armed & INVERTED SUPER IS READY (SPACE)! Let\'s go inverted, keep up foreign relations, and splash these 4 MiG-28 Aces!"',
          '★ SCRIPTED UPGRADE: +VULCAN, +AIM-7M SPARROW & INVERTED ARMED! ★',
          true
        );
      }
    } else if (sm.phase === 2 && !e.isStoryBoss) {
      sm.phaseKills++;
      updateStoryObjHud();
      if (sm.phaseKills >= sm.phaseTarget) {
        sm.phase = 3;
        updateStoryObjHud();
        spawnStoryM1Boss();
        queueInstructorNote(
          'iceman',
          'UHF 255.4 • AIR BOSS • USS ENTERPRISE',
          '"Warning! MiG-28 Squadron Commander RED BARON-1 just crossed the line! Splash the lead bogey and clear the sky for Cougar!"',
          '★ BOSS ENGAGEMENT: MiG-28 LEAD "RED BARON-1" ★',
          false
        );
      }
    } else if (sm.phase === 3 && e.isStoryBoss) {
      sm.phase = 4;
      state.enemies.forEach(en => { if (en.hp > 0) en.fleeing = true; });
      state.enemyBullets.length = 0;
      // Spawn Cougar's shaken F-14 nearby so you literally escort him back to USS Enterprise!
      sm.cougar = { x: p.x + 90, y: p.y - 60, heading: Math.atan2(-p.y, -p.x) };
      sm.cougarLanded = false;
      updateStoryObjHud();
      AudioFX.playTrack(getCurrentMap().theme, false);
      queueInstructorNote(
        'viper',
        'UHF 243.0 • LTJG "MAVERICK" (ESCORTING COUGAR)',
        '"Splash one Red Baron! Cougar\'s shaken up and low on fuel. Form up on him and talk him back aboard USS Enterprise first, then trap the 3-wire!"',
        '★ OBJECTIVE: ESCORT COUGAR TO USS ENTERPRISE CVN-65 ★',
        false
      );
    }
  }

  function updateStoryMode(dt) {
    const state = getState();
    if (!state || !state.storyMode || !state.storyMode.active) return;
    const sm = state.storyMode;
    sm.elapsed = (sm.elapsed || 0) + dt;
    const p = state.player;
    if (sm.missionId === 'm6') {
      if (sm.phase === 1 || sm.phase === 2) {
        const alive = countLivingEnemies(state.enemies, { excludeFleeing: true });
        sm.spawnTimer -= dt;
        const remaining = Math.max(0, sm.phaseTarget - sm.phaseKills - alive);
        if (sm.spawnTimer <= 0 && remaining > 0 && alive < 4) {
          sm.spawnTimer = sm.phase === 1 ? 0.95 : 0.85;
          if (sm.phase === 1) spawnStoryEnemy('ufo_scout', 400, 540, 1);
          else spawnStoryEnemy('ufo_heavy', 400, 540, Math.random() < 0.65 ? 1 : 0);
        }
      } else if (sm.phase === 4 && !sm.completed) {
        if (Math.hypot(p.x, p.y) < 220) completeStoryMission6();
      }
      return;
    }
    if (sm.missionId === 'm5') {
      if (sm.iceman) {
        const { fireTarget } = stepIcemanWingman(sm.iceman, p, state.enemies, sm.phase, dt);
        if (fireTarget && fireTarget.hp > 0) {
          const ic = sm.iceman;
          const perpX = Math.cos(ic.heading + Math.PI / 2) * 8;
          const perpY = Math.sin(ic.heading + Math.PI / 2) * 8;
          pushTracer(ic.x + perpX, ic.y + perpY, fireTarget.x, fireTarget.y, '#38bdf8', 2.4, 1, 0.14);
          pushTracer(ic.x - perpX, ic.y - perpY, fireTarget.x, fireTarget.y, '#fde047', 1.8, 1, 0.12);
          damageEnemy(fireTarget, 28, false, 'gun');
        }
      }
      if (sm.phase === 1 || sm.phase === 2) {
        const alive = countLivingEnemies(state.enemies, { excludeFleeing: true });
        sm.spawnTimer -= dt;
        const remaining = Math.max(0, sm.phaseTarget - sm.phaseKills - alive);
        if (sm.spawnTimer <= 0 && remaining > 0 && alive < 4) {
          sm.spawnTimer = sm.phase === 1 ? 0.95 : 0.85;
          if (sm.phase === 1) spawnStoryEnemy(Math.random() < 0.55 ? 'mig' : 'flanker', 390, 530, 1);
          else spawnStoryEnemy(Math.random() < 0.5 ? 'ace' : 'berkut', 400, 540, 1);
        }
      } else if (sm.phase === 4 && !sm.completed) {
        if (Math.hypot(p.x, p.y) < 210) completeStoryMission5();
      }
      return;
    }
    if (sm.missionId === 'm4') {
      if (sm.phase === 1 || sm.phase === 2) {
        const alive = countLivingEnemies(state.enemies, { excludeFleeing: true });
        sm.spawnTimer -= dt;
        const remaining = Math.max(0, sm.phaseTarget - sm.phaseKills - alive);
        if (sm.spawnTimer <= 0 && remaining > 0 && alive < 3) {
          sm.spawnTimer = sm.phase === 1 ? 1.05 : 0.95;
          if (sm.phase === 1) spawnStoryEnemy(Math.random() < 0.5 ? 'flanker' : 'foxhound', 400, 540, 1);
          else spawnStoryEnemy(Math.random() < 0.45 ? 'frigate' : (Math.random() < 0.75 ? 'ekranoplan' : 'ka50'), 380, 520, 0);
        }
      } else if (sm.phase === 4 && !sm.completed) {
        if (Math.hypot(p.x, p.y) < 210) completeStoryMission4();
      }
      return;
    }
    if (sm.missionId === 'm3') {
      if (sm.phase === 1 || sm.phase === 2) {
        const alive = countLivingEnemies(state.enemies, { excludeFleeing: true });
        sm.spawnTimer -= dt;
        const remaining = Math.max(0, sm.phaseTarget - sm.phaseKills - alive);
        if (sm.spawnTimer <= 0 && remaining > 0 && alive < 3) {
          sm.spawnTimer = sm.phase === 1 ? 1.1 : 1.0;
          if (sm.phase === 1) spawnStoryEnemy(Math.random() < 0.5 ? 'frogfoot' : 'hind', 390, 520, 0);
          else spawnStoryEnemy(Math.random() < 0.5 ? 'flanker' : 'foxhound', 410, 540, 1);
        }
      } else if (sm.phase === 4 && !sm.completed) {
        if (Math.hypot(p.x, p.y) < 210) completeStoryMission3();
      }
      return;
    }
    if (sm.missionId === 'm2') {
      if (sm.phase === 1 || sm.phase === 2) {
        const alive = countLivingEnemies(state.enemies, { excludeFleeing: true });
        sm.spawnTimer -= dt;
        const remaining = Math.max(0, sm.phaseTarget - sm.phaseKills - alive);
        if (sm.spawnTimer <= 0 && remaining > 0 && alive < 3) {
          sm.spawnTimer = sm.phase === 1 ? 1.15 : 1.05;
          if (sm.phase === 1) spawnStoryEnemy(Math.random() < 0.5 ? 'flogger' : 'fishbed', 400, 540, 1);
          else spawnStoryEnemy(Math.random() < 0.5 ? 'flogger' : 'frogfoot', 380, 520, 0);
        }
      } else if (sm.phase === 4 && !sm.completed) {
        if (Math.hypot(p.x, p.y) < 210) completeStoryMission2();
      }
      return;
    }
    if (sm.phase === 1 || sm.phase === 2) {
      const alive = countLivingEnemies(state.enemies);
      const remaining = Math.max(0, sm.phaseTarget - sm.phaseKills);
      sm.spawnTimer -= dt;
      if (sm.spawnTimer <= 0 && alive < Math.min(3, remaining)) {
        sm.spawnTimer = sm.phase === 1 ? 1.2 : 1.05;
        spawnStoryEnemy(sm.phase === 2 ? 'ace' : 'mig');
      }
    } else if (sm.phase === 4 && !sm.completed) {
      // Move Cougar smoothly toward USS Enterprise (0, 0) once player is near or guiding him!
      if (sm.cougar && !sm.cougarLanded) {
        const c = sm.cougar;
        const dHome = Math.hypot(c.x, c.y);
        if (dHome < 120) {
          sm.cougarLanded = true;
          updateStoryObjHud();
          AudioFX.levelUp();
          showBanner('✓ COUGAR TRAPPED THE 3-WIRE! NOW BRING YOUR F-14 HOME, MAVERICK!', 'border-emerald-400 text-emerald-200');
        } else {
          const ang = Math.atan2(-c.y, -c.x);
          c.heading = ang;
          const dPlayer = Math.hypot(p.x - c.x, p.y - c.y);
          const cSpd = dPlayer < 420 ? 195 : 115;
          c.x += Math.cos(ang) * cSpd * dt;
          c.y += Math.sin(ang) * cSpd * dt;
        }
      }
      // Complete Mission 1 when Cougar is safe on deck and Maverick traps USS Enterprise!
      if (sm.cougarLanded && Math.hypot(p.x, p.y) < 200) {
        completeStoryMission1();
      }
    }
  }

  function completeStoryMission1() {
    const state = getState();
    if (!state || !state.storyMode || state.storyMode.completed) return;
    state.storyMode.completed = true;
    state.mode = 'story_complete';
    const { grade, hullPct, elapsedStr, cDebrief } = recordStoryMissionClear('m1', 250);

    if (hudLayer) {
      hudLayer.classList.add('hidden');
      hudLayer.classList.remove('flex');
    }
    const sh = document.getElementById('storyObjHud');
    if (sh) sh.classList.add('hidden');
    AudioFX.playTrack('menu', false);
    AudioFX.levelUp();

    showStoryResultModal({
      badge: '★ STORY MISSION 1 ACCOMPLISHED ★',
      rank: grade,
      title: 'ORDERS TO MIRAMAR: TOP GUN!',
      desc: 'You talked Cougar safely onto the 3-wire and brought your Tomcat home. Stinger just handed you orders to Naval Fighter Weapons School. Time to fire up your Kawasaki GPZ900R Ninja!',
      stats: `SCORE: ${state.score.toLocaleString()} • SPLASHES: ${state.kills} • HULL: ${hullPct}% • TIME: ${elapsedStr} • +${cDebrief ? cDebrief.awarded : 250} XP`,
      primaryText: 'PLAY MINI-GAME: GPZ900R RUNWAY SPRINT ▶',
      onPrimary: () => miniGames.startNinja(),
      replayText: '↺ REPLAY MISSION 1',
      onReplay: () => startStoryMission1()
    });
  }

  function startStoryMissionById(id) {
    if (id === 'm6') return startStoryMission6();
    if (id === 'm5') return startStoryMission5();
    if (id === 'm4') return startStoryMission4();
    if (id === 'm3') return startStoryMission3();
    if (id === 'm2') return startStoryMission2();
    return startStoryMission1();
  }

  function spawnStoryM4Boss() {
    const state = getState();
    const p = state.player;
    const ang = p.heading;
    const bx = p.x + Math.cos(ang) * 500;
    const by = p.y + Math.sin(ang) * 500;
    const cfg = {
      key: 'backfire',
      bossMusic: 'boss_air2',
      title: 'COASTAL STRIKER • Tu-22M3 "BACKFIRE-C"',
      shortName: 'Tu-22M3 "BACKFIRE-C"',
      sprite: 'backfire',
      hp: 6200, speed: 102, r: 54, drawSize: 158, fireRate: 1.06,
      killsNeeded: 0, score: 8200, xp: 260, crDrop: 420, intelDrop: 3, partDrop: 3
    };
    state.enemies.push({
      id: nextEnemyUid(), type: 'boss', bossKey: 'backfire', bossStageLvl: 2,
      bossCfg: cfg, isSurface: false, isNaval: false, isStoryBoss: true,
      x: bx, y: by, plane: 1,
      hp: cfg.hp, maxHp: cfg.hp, speed: cfg.speed, r: cfg.r,
      fireRate: cfg.fireRate, fireTimer: 1.1, bossPhase: 1, phaseTimer: 0,
      maneuver: 'orbit', turnSign: 1,
      score: cfg.score, xp: cfg.xp, emblemDrop: 0.5,
      angle: Math.atan2(p.y - by, p.x - bx), hitFlash: 0, lootMult: 1.7
    });
    AudioFX.playTrack('boss_air2', true);
    showBanner('★ RED ALERT: Tu-22M3 "BACKFIRE-C" INBOUND ON CORONADO BRIDGE! ★', 'border-rose-500 text-rose-200');
  }

  function startStoryMission4() {
    hideAllMajorOverlays();
    prepareStoryPilotAndMap(1); // Level 2: Coronado Island, NAS North Island!

    const state = createInitialState('catshot');
    setState(state);
    state.isNightOps = true; // Forced Midnight Ops over illuminated San Diego Bay!
    const p = state.player;
    p.x = 0; p.y = -10;
    p.heading = -Math.PI / 2;
    p.plane = 1; p.visualPlane = 1;
    p.weapons.vulcan = 3;
    p.weapons.sidewinder = 3;
    p.weapons.sparrow = 2;
    p.weapons.phoenix = 1;
    p.weapons.flares = 2;
    p.weapons.afterburner = 2;
    p.hp = p.maxHp;
    p.fuel = p.maxFuel;
    p.invuln = 3.5;

    state.storyMode = {
      active: true,
      missionId: 'm4',
      phase: 1,
      phaseKills: 0,
      phaseTarget: 7,
      spawnTimer: 1.45,
      completed: false
    };
    state.catShot = { rpm: 0.15, dir: 1, timer: 0, fired: false, shooterPose: 0, grade: null };
    state.launchTimer = 1.2;
    state.trapGrace = 4.5;

    AudioFX.playTrack('coronado', false);
    startMissionIntroCutscene('m4', () => {
      showBanner('★ MIDNIGHT SCRAMBLE AT NAS NORTH ISLAND • HIT SPACE / TAP TO LAUNCH! ★', 'border-sky-400 text-sky-200');
      queueInstructorNote(
        'viper',
        'UHF 255.4 • NASNI TOWER • MIDNIGHT ALERT',
        '"This is not a drill, Maverick! Unidentified Soviet fighters and amphibious raiders just crossed the 12-mile line off Coronado Beach. Defend San Diego Bay!"',
        '★ STORY MISSION 4: THE CORONADO LINE (NIGHT OPS) ★',
        false
      );
    });
  }

  function completeStoryMission4() {
    const state = getState();
    if (!state || !state.storyMode || state.storyMode.completed) return;
    state.storyMode.completed = true;
    state.mode = 'story_complete';
    const { grade, hullPct, elapsedStr, cDebrief } = recordStoryMissionClear('m4', 400);

    if (hudLayer) {
      hudLayer.classList.add('hidden');
      hudLayer.classList.remove('flex');
    }
    const sh = document.getElementById('storyObjHud');
    if (sh) sh.classList.add('hidden');
    AudioFX.playTrack('menu', false);
    AudioFX.levelUp();

    showStoryResultModal({
      badge: '★ STORY MISSION 4 ACCOMPLISHED ★',
      rank: grade,
      title: 'CORONADO LINE HELD: FLEET ALERT!',
      desc: 'San Diego Bay is safe and you nailed the midnight PAPI touchdown! Flash traffic just came in from the Indian Ocean: USS Enterprise is under attack and Iceman needs immediate backup!',
      stats: `SCORE: ${state.score.toLocaleString()} • SPLASHES: ${state.kills} • HULL: ${hullPct}% • TIME: ${elapsedStr} • +${cDebrief ? cDebrief.awarded : 400} XP`,
      primaryText: 'NEXT: MISSION 5 (INDIAN OCEAN CRISIS) ▶',
      onPrimary: () => startStoryMission5(),
      replayText: '↺ REPLAY MISSION 4',
      onReplay: () => startStoryMission4()
    });
  }

  function spawnStoryM5Boss() {
    const state = getState();
    const p = state.player;
    const ang = p.heading;
    const bx = p.x + Math.cos(ang) * 510;
    const by = p.y + Math.sin(ang) * 510;
    const cfg = {
      key: 'moskva',
      bossMusic: 'boss_naval3',
      title: 'SOVIET FLAGSHIP • SLAVA-CLASS CRUISER "MOSKVA"',
      shortName: 'CRUISER "MOSKVA"',
      sprite: 'moskva',
      isSurface: true, isNaval: true,
      hp: 7600, speed: 46, r: 58, drawSize: 220, fireRate: 0.90,
      killsNeeded: 0, score: 11500, xp: 340, crDrop: 550, intelDrop: 4, partDrop: 4
    };
    state.enemies.push({
      id: nextEnemyUid(), type: 'boss', bossKey: 'moskva', bossStageLvl: 3,
      bossCfg: cfg, isSurface: true, isNaval: true, isStoryBoss: true,
      x: bx, y: by, plane: 0,
      hp: cfg.hp, maxHp: cfg.hp, speed: cfg.speed, r: cfg.r,
      fireRate: cfg.fireRate, fireTimer: 1.05, bossPhase: 1, phaseTimer: 0,
      maneuver: 'orbit', turnSign: 1,
      score: cfg.score, xp: cfg.xp, emblemDrop: 0.6,
      angle: Math.atan2(p.y - by, p.x - bx), hitFlash: 0, lootMult: 1.9
    });
    AudioFX.playTrack('boss_naval3', true);
    showBanner('★ SOVIET FLAGSHIP SPOTTED: SLAVA-CLASS CRUISER "MOSKVA" ON HARD DECK! ★', 'border-rose-500 text-rose-200');
  }

  function startStoryMission5() {
    hideAllMajorOverlays();
    prepareStoryPilotAndMap(0); // Level 1: Indian Ocean, USS Enterprise CVN-65!

    const state = createInitialState('catshot');
    setState(state);
    state.isNightOps = false;
    const p = state.player;
    p.x = 0; p.y = -10;
    p.heading = -Math.PI / 2;
    p.plane = 1; p.visualPlane = 1;
    p.weapons.vulcan = 4;
    p.weapons.sidewinder = 3;
    p.weapons.sparrow = 3;
    p.weapons.phoenix = 2;
    p.weapons.flares = 2;
    p.weapons.afterburner = 2;
    p.hp = p.maxHp;
    p.fuel = p.maxFuel;
    p.invuln = 3.5;

    state.storyMode = {
      active: true,
      missionId: 'm5',
      phase: 1,
      phaseKills: 0,
      phaseTarget: 8,
      spawnTimer: 1.35,
      completed: false,
      iceman: { x: 88, y: -140, heading: -Math.PI / 2, fireCd: 0.45, abOn: true, orbitAngle: 0 }
    };
    state.catShot = { rpm: 0.15, dir: 1, timer: 0, fired: false, shooterPose: 0, grade: null };
    state.launchTimer = 1.2;
    state.trapGrace = 4.5;

    AudioFX.playTrack('ocean', false);
    startMissionIntroCutscene('m5', () => {
      showBanner('★ CRISIS ALERT 5 • LAUNCH OFF CVN-65 TO RELIEVE ICEMAN! ★', 'border-amber-400 text-amber-200');
      queueInstructorNote(
        'iceman',
        'UHF 243.0 • LT "ICEMAN" • ENGAGED 6-ON-1',
        '"Hollywood\'s hit and I\'ve got six MiGs on my tail! Maverick, get off that catapult and get in here, I need a wingman NOW!"',
        '★ STORY MISSION 5: CRISIS IN THE INDIAN OCEAN ★',
        false
      );
    });
  }

  function completeStoryMission5() {
    const state = getState();
    if (!state || !state.storyMode || state.storyMode.completed) return;
    state.storyMode.completed = true;
    state.mode = 'story_complete';
    const { grade, hullPct, elapsedStr, cDebrief } = recordStoryMissionClear('m5', 500);

    if (hudLayer) {
      hudLayer.classList.add('hidden');
      hudLayer.classList.remove('flex');
    }
    const sh = document.getElementById('storyObjHud');
    if (sh) sh.classList.add('hidden');
    AudioFX.playTrack('menu', false);
    AudioFX.levelUp();

    showStoryResultModal({
      badge: '★ STORY MISSION 5 ACCOMPLISHED ★',
      rank: grade,
      title: 'YOU CAN BE MY WINGMAN ANYTIME!',
      desc: 'The Soviet fleet is retreating and the whole flight deck is cheering! Wait: ONI just handed you a sealed black envelope with coordinates for Groom Lake, Nevada. Final Epilogue unlocked!',
      stats: `SCORE: ${state.score.toLocaleString()} • SPLASHES: ${state.kills} • HULL: ${hullPct}% • TIME: ${elapsedStr} • +${cDebrief ? cDebrief.awarded : 500} XP`,
      primaryText: 'NEXT: FINAL EPILOGUE (GROOM LAKE) ▶',
      onPrimary: () => startStoryMission6(),
      replayText: '↺ REPLAY MISSION 5',
      onReplay: () => startStoryMission5()
    });
  }

  function spawnStoryM3Boss() {
    const state = getState();
    const p = state.player;
    const ang = p.heading;
    const bx = p.x + Math.cos(ang) * 480;
    const by = p.y + Math.sin(ang) * 480;
    const cfg = {
      key: 'firefox',
      bossMusic: 'boss_air3',
      title: 'NFWS COMMANDER • CDR "VIPER" (AGGRESSOR CO)',
      shortName: 'CDR "VIPER"',
      sprite: 'berkut',
      hp: 5200, speed: 162, r: 46, drawSize: 132, fireRate: 0.96,
      killsNeeded: 0, score: 6800, xp: 220, crDrop: 360, intelDrop: 2, partDrop: 3
    };
    state.enemies.push({
      id: nextEnemyUid(), type: 'boss', bossKey: 'firefox', bossStageLvl: 3,
      bossCfg: cfg, isSurface: false, isNaval: false, isStoryBoss: true,
      x: bx, y: by, plane: 1,
      hp: cfg.hp, maxHp: cfg.hp, speed: cfg.speed, r: cfg.r,
      fireRate: cfg.fireRate, fireTimer: 1.1, bossPhase: 1, phaseTimer: 0,
      maneuver: 'orbit', turnSign: 1,
      score: cfg.score, xp: cfg.xp, emblemDrop: 0.5,
      angle: Math.atan2(p.y - by, p.x - bx), hitFlash: 0, lootMult: 1.6
    });
    AudioFX.playTrack('boss_air3', true);
    showBanner('★ TOP GUN CO INBOUND: CDR "VIPER" IS ON YOUR SIX! ★', 'border-rose-400 text-rose-200');
  }

  function startStoryMission3() {
    hideAllMajorOverlays();
    prepareStoryPilotAndMap(4); // NAWS China Lake, Mojave Canyon Range!

    const state = createInitialState('catshot');
    setState(state);
    state.isNightOps = false;
    const p = state.player;
    p.x = 0; p.y = -10;
    p.heading = -Math.PI / 2;
    p.plane = 0; p.visualPlane = 0;
    p.weapons.vulcan = 3;
    p.weapons.sidewinder = 2;
    p.weapons.sparrow = 2;
    p.weapons.phoenix = 0;
    p.weapons.flares = 2;
    p.weapons.afterburner = 2;
    p.hp = p.maxHp;
    p.fuel = p.maxFuel;
    p.invuln = 3.5;

    state.storyMode = {
      active: true,
      missionId: 'm3',
      phase: 1,
      phaseKills: 0,
      phaseTarget: 7,
      spawnTimer: 1.5,
      completed: false
    };
    state.catShot = { rpm: 0.15, dir: 1, timer: 0, fired: false, shooterPose: 0, grade: null };
    state.launchTimer = 1.2;
    state.trapGrace = 4.5;

    AudioFX.playTrack('chinalake', false);
    startMissionIntroCutscene('m3', () => {
      showBanner('★ MOJAVE GRADUATION HOP • HIT SPACE / TAP TO LAUNCH! ★', 'border-amber-400 text-amber-200');
      queueInstructorNote(
        'viper',
        'UHF 255.4 • CDR "VIPER" • TOP GUN CO',
        '"Today\'s the graduation hop in the Mojave range, Maverick. Start low on the Hard Deck through the canyon, then watch the sun, because I\'m coming down after you myself."',
        '★ STORY MISSION 3: VIPER\'S CANYON ★',
        false
      );
    });
  }

  function completeStoryMission3() {
    const state = getState();
    if (!state || !state.storyMode || state.storyMode.completed) return;
    state.storyMode.completed = true;
    state.mode = 'story_complete';
    const { grade, hullPct, elapsedStr, cDebrief } = recordStoryMissionClear('m3', 350);

    if (hudLayer) {
      hudLayer.classList.add('hidden');
      hudLayer.classList.remove('flex');
    }
    const sh = document.getElementById('storyObjHud');
    if (sh) sh.classList.add('hidden');
    AudioFX.playTrack('menu', false);
    AudioFX.levelUp();

    showStoryResultModal({
      badge: '★ STORY MISSION 3 ACCOMPLISHED ★',
      rank: grade,
      title: 'TOP GUN GRADUATE: VIPER SALUTES!',
      desc: "You survived Viper's canyon bounce and beat the CO himself! The whole class is celebrating at the Miramar Officers' Club. Time to hit the jukebox!",
      stats: `SCORE: ${state.score.toLocaleString()} • SPLASHES: ${state.kills} • HULL: ${hullPct}% • TIME: ${elapsedStr} • +${cDebrief ? cDebrief.awarded : 350} XP`,
      primaryText: 'PLAY MINI-GAME: O-CLUB RHYTHM ▶',
      onPrimary: () => miniGames.startOClub(),
      replayText: '↺ REPLAY MISSION 3',
      onReplay: () => startStoryMission3()
    });
  }

  function spawnStoryM2Boss() {
    const state = getState();
    const p = state.player;
    const ang = p.heading;
    const bx = p.x + Math.cos(ang) * 470;
    const by = p.y + Math.sin(ang) * 470;
    const cfg = {
      key: 'foxbat',
      bossMusic: 'boss_air2',
      title: 'NFWS INSTRUCTOR • LCDR "JESTER" (AGGRESSOR LEAD)',
      shortName: 'LCDR "JESTER"',
      sprite: 'flanker',
      hp: 4200, speed: 146, r: 44, drawSize: 126, fireRate: 1.04,
      killsNeeded: 0, score: 5200, xp: 180, crDrop: 300, intelDrop: 2, partDrop: 2
    };
    state.enemies.push({
      id: nextEnemyUid(), type: 'boss', bossKey: 'foxbat', bossStageLvl: 2,
      bossCfg: cfg, isSurface: false, isNaval: false, isStoryBoss: true,
      x: bx, y: by, plane: 1,
      hp: cfg.hp, maxHp: cfg.hp, speed: cfg.speed, r: cfg.r,
      fireRate: cfg.fireRate, fireTimer: 1.15, bossPhase: 1, phaseTimer: 0,
      maneuver: 'orbit', turnSign: 1,
      score: cfg.score, xp: cfg.xp, emblemDrop: 0.5,
      angle: Math.atan2(p.y - by, p.x - bx), hitFlash: 0, lootMult: 1.5
    });
    AudioFX.playTrack('boss_air2', true);
    showBanner('★ INSTRUCTOR DUEL: LCDR "JESTER" JUST ROLLED IN ON YOUR SIX! ★', 'border-amber-400 text-amber-200');
  }

  function startStoryMission2() {
    hideAllMajorOverlays();
    prepareStoryPilotAndMap(2); // Level 3: NAS Miramar, Fightertown USA!

    const state = createInitialState('catshot');
    setState(state);
    state.isNightOps = false;
    const p = state.player;
    p.x = 0; p.y = -10;
    p.heading = -Math.PI / 2;
    p.plane = 1; p.visualPlane = 1;
    p.weapons.vulcan = 2;
    p.weapons.sidewinder = 2;
    p.weapons.sparrow = 1;
    p.weapons.phoenix = 0;
    p.weapons.flares = 1;
    p.weapons.afterburner = 1;
    p.hp = p.maxHp;
    p.fuel = p.maxFuel;
    p.invuln = 3.5;

    state.storyMode = {
      active: true,
      missionId: 'm2',
      phase: 1,
      phaseKills: 0,
      phaseTarget: 6,
      spawnTimer: 1.6,
      completed: false
    };
    state.catShot = { rpm: 0.15, dir: 1, timer: 0, fired: false, shooterPose: 0, grade: null };
    state.launchTimer = 1.2;
    state.trapGrace = 4.5;

    AudioFX.playTrack('miramar', false);
    startMissionIntroCutscene('m2', () => {
      showBanner('★ NAS MIRAMAR HOP 1 • HIT SPACE / TAP TO SCRAMBLE OFF RUNWAY 24R! ★', 'border-amber-400 text-amber-200');
      queueInstructorNote(
        'viper',
        'UHF 255.4 • CDR "VIPER" • TOP GUN CO',
        '"Welcome to Fightertown USA, Maverick. Today\'s Hop 1 is live ACM against Jester\'s Aggressor flight. Watch your altitude speed split and don\'t let him bait you into a sloppy trap!"',
        '★ STORY MISSION 2: FIGHTERTOWN HOP 1 ★',
        false
      );
    });
  }

  function completeStoryMission2() {
    const state = getState();
    if (!state || !state.storyMode || state.storyMode.completed) return;
    state.storyMode.completed = true;
    state.mode = 'story_complete';
    const { grade, hullPct, elapsedStr, cDebrief } = recordStoryMissionClear('m2', 300);

    if (hudLayer) {
      hudLayer.classList.add('hidden');
      hudLayer.classList.remove('flex');
    }
    const sh = document.getElementById('storyObjHud');
    if (sh) sh.classList.add('hidden');
    AudioFX.playTrack('menu', false);
    AudioFX.levelUp();

    showStoryResultModal({
      badge: '★ STORY MISSION 2 ACCOMPLISHED ★',
      rank: grade,
      title: 'JESTER DOWN: HOP 1 VICTORY!',
      desc: 'You beat Jester at his own Hard Deck trap and greased Runway 24R! Iceman & Slider are already talking trash down at the Miramar sand courts. Time for Beach Volleyball!',
      stats: `SCORE: ${state.score.toLocaleString()} • SPLASHES: ${state.kills} • HULL: ${hullPct}% • TIME: ${elapsedStr} • +${cDebrief ? cDebrief.awarded : 300} XP`,
      primaryText: 'PLAY MINI-GAME: MIRAMAR BEACH VOLLEYBALL ▶',
      onPrimary: () => miniGames.startVolleyball(),
      replayText: '↺ REPLAY MISSION 2',
      onReplay: () => startStoryMission2()
    });
  }

  function spawnStoryM6Boss() {
    const state = getState();
    const p = state.player;
    const ang = p.heading;
    const bx = p.x + Math.cos(ang) * 520;
    const by = p.y + Math.sin(ang) * 520;
    const cfg = {
      key: 'zetaPrime',
      bossMusic: 'boss_air4',
      title: 'FINAL COSMIC BOSS • "ZETA MOTHERSHIP PRIME"',
      shortName: 'ZETA MOTHERSHIP PRIME',
      sprite: 'alien_mothership',
      hp: 9600, speed: 92, r: 78, drawSize: 244, fireRate: 0.72,
      killsNeeded: 0, score: 25000, xp: 550, crDrop: 1000, intelDrop: 6, partDrop: 6
    };
    state.enemies.push({
      id: nextEnemyUid(), type: 'boss', bossKey: 'zetaPrime', bossStageLvl: 4,
      bossCfg: cfg, isSurface: false, isNaval: false, isStoryBoss: true,
      x: bx, y: by, plane: 1,
      hp: cfg.hp, maxHp: cfg.hp, speed: cfg.speed, r: cfg.r,
      fireRate: cfg.fireRate, fireTimer: 1.0, bossPhase: 1, phaseTimer: 0,
      maneuver: 'orbit', turnSign: 1,
      score: cfg.score, xp: cfg.xp, emblemDrop: 1.0,
      angle: Math.atan2(p.y - by, p.x - bx), hitFlash: 0, lootMult: 2.2
    });
    AudioFX.playTrack('boss_air4', true);
    showBanner('★ EYES ONLY: "ZETA MOTHERSHIP PRIME" DESCENDING OVER HANGAR 18! ★', 'border-emerald-400 text-emerald-200');
  }

  function startStoryMission6() {
    hideAllMajorOverlays();
    prepareStoryPilotAndMap(5); // Secret Level 6: Groom Lake, Area 51, Nevada!

    const state = createInitialState('catshot');
    setState(state);
    state.isNightOps = true; // Midnight Groom Lake Black-Project Ops!
    const p = state.player;
    p.x = 0; p.y = -10;
    p.heading = -Math.PI / 2;
    p.plane = 1; p.visualPlane = 1;
    p.weapons.vulcan = 4;
    p.weapons.sidewinder = 4;
    p.weapons.sparrow = 3;
    p.weapons.phoenix = 3;
    p.weapons.flares = 3;
    p.weapons.afterburner = 3;
    p.hp = p.maxHp;
    p.fuel = p.maxFuel;
    p.invuln = 3.5;

    state.storyMode = {
      active: true,
      missionId: 'm6',
      phase: 1,
      phaseKills: 0,
      phaseTarget: 8,
      spawnTimer: 1.3,
      completed: false
    };
    state.catShot = { rpm: 0.15, dir: 1, timer: 0, fired: false, shooterPose: 0, grade: null };
    state.launchTimer = 1.2;
    state.trapGrace = 4.5;

    AudioFX.playTrack('area51', false);
    startMissionIntroCutscene('m6', () => {
      showBanner('★ EYES ONLY • SCRAMBLE OFF GROOM LAKE RUNWAY 14/32! ★', 'border-emerald-400 text-emerald-200');
      queueInstructorNote(
        'viper',
        'UHF 311.0 • SECTOR S-4 COMMAND (CLASSIFIED)',
        '"Welcome to Groom Lake, Maverick. Whatever just entered Nevada airspace isn\'t Soviet. Your Tomcat\'s loaded with experimental max-tier ordnance. Intercept and keep it quiet."',
        '★ FINAL EPILOGUE: GROOM LAKE (AREA 51) ★',
        false
      );
    });
  }

  function completeStoryMission6() {
    const state = getState();
    if (!state || !state.storyMode || state.storyMode.completed) return;
    state.storyMode.completed = true;
    state.mode = 'story_complete';
    const sp = getStoryProgress();
    sp.campaignCleared = true;
    const profile = getProfile();
    if (profile) profile.credits = (profile.credits || 0) + 1000;
    const { grade, hullPct, elapsedStr, cDebrief } = recordStoryMissionClear('m6', 750);
    platformBridge.unlockAchievement('ACH_STORY_CAMPAIGN_COMPLETE');

    if (hudLayer) {
      hudLayer.classList.add('hidden');
      hudLayer.classList.remove('flex');
    }
    const sh = document.getElementById('storyObjHud');
    if (sh) sh.classList.add('hidden');
    AudioFX.playTrack('menu', false);
    AudioFX.superIgnite();

    showStoryResultModal({
      badge: '★ STORY CAMPAIGN COMPLETE • TOPGUN TROPHY UNLOCKED ★',
      rank: grade,
      title: 'CORONADO COWBOYS: LEGENDARY ACE!',
      desc: 'You cleared all 6 Story Missions from the Indian Ocean to Area 51! PERMANENT ARCADE UNLOCK: The TOPGUN TROPHY is now mounted in The Shadowbox. Every Arcade sortie now launches with +1 Permanent Escort Wingman and +12% All-Weapons Damage!',
      stats: `SCORE: ${state.score.toLocaleString()} • HULL: ${hullPct}% • TIME: ${elapsedStr} • +1,000 CR • +${cDebrief ? cDebrief.awarded : 750} XP`,
      primaryText: 'ENTER ARCADE MODE WITH TOPGUN TROPHY ▶',
      onPrimary: () => openArcadeTitle(),
      replayText: '↺ REPLAY EPILOGUE',
      onReplay: () => startStoryMission6()
    });
  }

  function bindEvents() {
    if (eventsBound) return;
    eventsBound = true;

    const _stBackBtn = document.getElementById('storyBackToModesBtn');
    if (_stBackBtn) _stBackBtn.addEventListener('click', () => { AudioFX.click(); closeStoryHub(); });
    const _skCut = document.getElementById('skipCutsceneBtn');
    if (_skCut) _skCut.addEventListener('click', () => { AudioFX.click(); finishActiveStoryCutscene(); });
    const _mgExit = document.getElementById('minigameExitBtn');
    if (_mgExit) _mgExit.addEventListener('click', () => {
      AudioFX.click();
      openStoryHub();
      AudioFX.playTrack('menu', false);
    });
    const _stResHub = document.getElementById('storyResultHubBtn');
    if (_stResHub) _stResHub.addEventListener('click', () => { AudioFX.click(); openStoryHub(); });
  }

  return {
    getStoryProgress,
    openStoryHub,
    closeStoryHub,
    renderStoryHubUI,
    launchStoryChapterById,
    showStoryResultModal,
    recordStoryMissionClear,
    failStoryMission,
    updateStoryObjHud,
    startStoryMissionById,
    startStoryMission: startStoryMissionById,
    startStoryMission1,
    startStoryMission2,
    startStoryMission3,
    startStoryMission4,
    startStoryMission5,
    startStoryMission6,
    startMissionIntroCutscene,
    finishStoryM1CutsceneToAlert5,
    finishActiveStoryCutscene,
    updateStoryCutscene,
    renderStoryCutscene,
    getStoryCutscene: () => storyCutscene,
    handleStoryKill,
    updateStoryMode,
    bindEvents
  };
}
