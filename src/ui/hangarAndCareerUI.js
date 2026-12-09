// Coronado Cowboys: Hangar, Ready Room, Career Shadowbox, Leaderboard, Pitstop & Selection UI
// Extracted cleanly from src/game/gameEngine.js (Phase 2, Module 1).

import {
  HANGAR_UPGRADES,
  AIRCRAFT_SYSTEM_SKINS,
  AIRCRAFT,
  AIRCRAFT_TREES
} from "../data/aircraft.js";
import {
  BUILTIN_PILOTS,
  PILOT_TALENT_TREES,
  defaultPilotRecord
} from "../data/pilots.js";
import {
  MAPS,
  ARCADE_MAPS
} from "../data/theaters.js";
import { UI_ICONS } from "../data/icons.js";
import { SPRITE_URLS, PORTRAIT_URLS } from "../data/spriteAtlas.js";
import { renderGreenieBoardHTML as defaultRenderGreenieBoardHTML } from "../engine/carrierOps.js";
import { getBallisticManeuver } from "../engine/ballisticManeuverSystem.js";
import {
  isDemoModeActive,
  isTheaterUnlockedForPlayer,
  clampSelectedMapIdx
} from "../engine/playtestWall.js";
import { renderLeaderboardTable } from "./leaderboardView.js";
import { renderShadowbox } from "./shadowboxView.js";

// Authentic U.S. Navy Ribbon & Medal stripe palettes (real USN patterns + on-theme Naval Aviation honors!)
export const USN_RIBBON_STYLES = {
  // Hotshot / Valor & Air Combat
  hs_redline:  { bg: 'linear-gradient(90deg, #1d3557 0 24%, #eab308 24% 38%, #1d3557 38% 62%, #eab308 62% 76%, #1d3557 76% 100%)', dev: '' },
  hs_danger:   { bg: 'linear-gradient(90deg, #facc15 0 26%, #1d4ed8 26% 40%, #dc2626 40% 48%, #f8fafc 48% 52%, #1d4ed8 52% 60%, #dc2626 60% 74%, #facc15 74% 100%)', dev: '' },
  hs_buzz:     { bg: 'linear-gradient(90deg, #1e3a8a 0 18%, #f59e0b 18% 32%, #1e3a8a 32% 68%, #f59e0b 68% 82%, #1e3a8a 82% 100%)', dev: '★' },
  hs_reflex:   { bg: 'linear-gradient(90deg, #065f46 0 14%, #f97316 14% 24%, #065f46 24% 76%, #f97316 76% 86%, #065f46 86% 100%)', dev: '' },
  hs_blood:    { bg: 'linear-gradient(90deg, #1e3a8a 0 22%, #f8fafc 22% 36%, #dc2626 36% 64%, #f8fafc 64% 78%, #1e3a8a 78% 100%)', dev: '★', devCol: '#e2e8f0' },
  hs_streak:   { bg: 'linear-gradient(90deg, #1e3a8a 0 12%, #f8fafc 12% 18%, #1e3a8a 18% 41%, #f8fafc 41% 46%, #dc2626 46% 54%, #f8fafc 54% 59%, #1e3a8a 59% 82%, #f8fafc 82% 88%, #1e3a8a 88% 100%)', dev: '★', devCol: '#fde047' },
  hs_keystone: { bg: 'linear-gradient(90deg, #172554 0 38%, #f8fafc 38% 62%, #172554 62% 100%)', dev: '★', devCol: '#facc15' },

  // Tactician / Precision & Command
  tc_firectl:  { bg: 'linear-gradient(90deg, #1e3a8a 0 18%, #15803d 18% 30%, #1e3a8a 30% 70%, #15803d 70% 82%, #1e3a8a 82% 100%)', dev: 'E', devCol: '#e2e8f0' },
  tc_telem:    { bg: 'linear-gradient(90deg, #1d4ed8 0 14%, #f8fafc 14% 86%, #1d4ed8 86% 100%)', dev: 'E', devCol: '#0f172a' },
  tc_econ:     { bg: 'linear-gradient(90deg, #065f46 0 16%, #f8fafc 16% 24%, #065f46 24% 76%, #f8fafc 76% 84%, #065f46 84% 100%)', dev: '' },
  tc_alpha:    { bg: 'linear-gradient(90deg, #1d4ed8 0 14%, #f8fafc 14% 22%, #0d9488 22% 78%, #f8fafc 78% 86%, #1d4ed8 86% 100%)', dev: '' },
  tc_wing:     { bg: 'linear-gradient(90deg, #9f1239 0 14%, #f8fafc 14% 22%, #9f1239 22% 78%, #f8fafc 78% 86%, #9f1239 86% 100%)', dev: '' },
  tc_exec:     { bg: 'linear-gradient(90deg, #f8fafc 0 10%, #be123c 10% 90%, #f8fafc 90% 100%)', dev: 'V', devCol: '#fbbf24' },
  tc_keystone: { bg: 'linear-gradient(90deg, #38bdf8 0 33%, #facc15 33% 67%, #dc2626 67% 100%)', dev: '★', devCol: '#fef08a' },

  // Veteran / Endurance & Combat Fortitude
  vt_bulkhead: { bg: 'linear-gradient(90deg, #dc2626 0 28%, #facc15 28% 36%, #1e3a8a 36% 42%, #f8fafc 42% 46%, #dc2626 46% 54%, #f8fafc 54% 58%, #1e3a8a 58% 64%, #facc15 64% 72%, #dc2626 72% 100%)', dev: '' },
  vt_mud:      { bg: 'linear-gradient(90deg, #eab308 0 34%, #1e3a8a 34% 43%, #dc2626 43% 57%, #1e3a8a 57% 66%, #eab308 66% 100%)', dev: '' },
  vt_patch:    { bg: 'linear-gradient(90deg, #f8fafc 0 12%, #6d28d9 12% 88%, #f8fafc 88% 100%)', dev: '' },
  vt_flak:     { bg: 'linear-gradient(90deg, #dc2626 0 40%, #f8fafc 40% 45%, #1e3a8a 45% 55%, #f8fafc 55% 60%, #dc2626 60% 100%)', dev: 'V', devCol: '#fbbf24' },
  vt_tanker:   { bg: 'linear-gradient(90deg, #991b1b 0 100%)', dev: '★', devCol: '#f59e0b' },
  vt_jugger:   { bg: 'linear-gradient(90deg, #1e3a8a 0 33%, #facc15 33% 67%, #dc2626 67% 100%)', dev: '' },
  vt_keystone: { bg: 'linear-gradient(90deg, #60a5fa 0 100%)', dev: '★★★', devCol: '#ffffff' },

  // Scavenger / Unit Citations & Naval Aviation Logistics
  sv_magnet:   { bg: 'linear-gradient(90deg, #15803d 0 14%, #dc2626 14% 26%, #facc15 26% 38%, #1d4ed8 38% 62%, #facc15 62% 74%, #dc2626 74% 86%, #15803d 86% 100%)', dev: '' },
  sv_fast:     { bg: 'linear-gradient(90deg, #15803d 0 28%, #1d4ed8 28% 36%, #facc15 36% 44%, #dc2626 44% 56%, #facc15 56% 64%, #1d4ed8 64% 72%, #15803d 72% 100%)', dev: '' },
  sv_cargo:    { bg: 'linear-gradient(180deg, #1d4ed8 0 33%, #facc15 33% 67%, #dc2626 67% 100%)', dev: '' },
  sv_payroll:  { bg: 'linear-gradient(90deg, #15803d 0 16%, #eab308 16% 24%, #78350f 24% 32%, #0f172a 32% 40%, #38bdf8 40% 47%, #1d4ed8 47% 53%, #f8fafc 53% 57%, #dc2626 57% 64%, #38bdf8 64% 72%, #eab308 72% 84%, #15803d 84% 100%)', dev: '' },
  sv_jackpot:  { bg: 'linear-gradient(90deg, #0f172a 0 20%, #eab308 20% 34%, #059669 34% 66%, #eab308 66% 80%, #0f172a 80% 100%)', dev: '★', devCol: '#fef08a' },
  sv_overchg:  { bg: 'linear-gradient(90deg, #ca8a04 0 24%, #1e3a8a 24% 42%, #dc2626 42% 58%, #1e3a8a 58% 76%, #ca8a04 76% 100%)', dev: '★', devCol: '#fde047' },
  sv_keystone: { bg: 'linear-gradient(90deg, #1e3a8a 0 34%, #facc15 34% 66%, #1e3a8a 66% 100%)', dev: '★', devCol: '#fef08a' },

  // EW Jammer (SPARKS)
  ew_band:     { bg: 'linear-gradient(90deg, #4c1d95 0 28%, #38bdf8 28% 72%, #4c1d95 72% 100%)', dev: 'E', devCol: '#f8fafc' },
  ew_chaff:    { bg: 'linear-gradient(90deg, #1d4ed8 0 18%, #facc15 18% 36%, #dc2626 36% 64%, #facc15 64% 82%, #1d4ed8 82% 100%)', dev: '' },
  ew_pulse:    { bg: 'linear-gradient(90deg, #1e3a8a 0 22%, #f59e0b 22% 40%, #1e3a8a 40% 60%, #f59e0b 60% 78%, #1e3a8a 78% 100%)', dev: '' },
  ew_shield:   { bg: 'linear-gradient(90deg, #15803d 0 26%, #f8fafc 26% 36%, #15803d 36% 64%, #f8fafc 64% 74%, #15803d 74% 100%)', dev: 'V', devCol: '#fde047' },
  ew_jam:      { bg: 'linear-gradient(90deg, #991b1b 0 14%, #f8fafc 14% 24%, #991b1b 24% 76%, #f8fafc 76% 86%, #991b1b 86% 100%)', dev: 'V', devCol: '#fde047' },
  ew_surge:    { bg: 'linear-gradient(90deg, #1e3a8a 0 28%, #f8fafc 28% 38%, #dc2626 38% 62%, #f8fafc 62% 72%, #1e3a8a 72% 100%)', dev: '★', devCol: '#fde047' },
  ew_keystone: { bg: 'linear-gradient(90deg, #1e3a8a 0 34%, #facc15 34% 66%, #1e3a8a 66% 100%)', dev: '★', devCol: '#fef08a' },

  // Deck LSO (PADDLES)
  lso_fuel:    { bg: 'linear-gradient(90deg, #0f172a 0 22%, #38bdf8 22% 38%, #facc15 38% 62%, #38bdf8 62% 78%, #0f172a 78% 100%)', dev: '' },
  lso_deck:    { bg: 'linear-gradient(90deg, #15803d 0 24%, #facc15 24% 40%, #dc2626 40% 60%, #facc15 60% 76%, #15803d 76% 100%)', dev: '' },
  lso_night:   { bg: 'linear-gradient(90deg, #020617 0 25%, #facc15 25% 42%, #1d4ed8 42% 58%, #facc15 58% 75%, #020617 75% 100%)', dev: '' },
  lso_ball:    { bg: 'linear-gradient(90deg, #065f46 0 24%, #facc15 24% 40%, #065f46 40% 60%, #facc15 60% 76%, #065f46 76% 100%)', dev: '' },
  lso_wire:    { bg: 'linear-gradient(90deg, #dc2626 0 34%, #f8fafc 34% 44%, #1d4ed8 44% 56%, #f8fafc 56% 66%, #dc2626 66% 100%)', dev: 'V', devCol: '#fde047' },
  lso_sar:     { bg: 'linear-gradient(90deg, #1e3a8a 0 33%, #facc15 33% 67%, #dc2626 67% 100%)', dev: '★', devCol: '#fef08a' },
  lso_keystone:{ bg: 'linear-gradient(90deg, #38bdf8 0 100%)', dev: '★★★', devCol: '#ffffff' },

  // Test Pilot (GHOST)
  tp_mach:     { bg: 'linear-gradient(90deg, #dc2626 0 26%, #f8fafc 26% 34%, #1d4ed8 34% 42%, #facc15 42% 58%, #1d4ed8 58% 66%, #f8fafc 66% 74%, #dc2626 74% 100%)', dev: '' },
  tp_crit:     { bg: 'linear-gradient(90deg, #0f172a 0 24%, #f8fafc 24% 42%, #1e3a8a 42% 58%, #f8fafc 58% 76%, #0f172a 76% 100%)', dev: '' },
  tp_evade:    { bg: 'linear-gradient(90deg, #1e3a8a 0 28%, #f8fafc 28% 38%, #dc2626 38% 62%, #f8fafc 62% 72%, #1e3a8a 72% 100%)', dev: '' },
  tp_kinetic:  { bg: 'linear-gradient(90deg, #1e3a8a 0 22%, #f59e0b 22% 40%, #1e3a8a 40% 60%, #f59e0b 60% 78%, #1e3a8a 78% 100%)', dev: '' },
  tp_4th:      { bg: 'linear-gradient(90deg, #1d4ed8 0 24%, #f8fafc 24% 38%, #dc2626 38% 62%, #f8fafc 62% 76%, #1d4ed8 76% 100%)', dev: '★', devCol: '#f8fafc' },
  tp_super:    { bg: 'linear-gradient(90deg, #0284c7 0 26%, #f8fafc 26% 36%, #dc2626 36% 64%, #f8fafc 64% 74%, #0284c7 74% 100%)', dev: '★', devCol: '#fde047' },
  tp_keystone: { bg: 'linear-gradient(90deg, #1e3a8a 0 38%, #f8fafc 38% 62%, #1e3a8a 62% 100%)', dev: '★', devCol: '#fde047' },

  // Fire Control (SPOOKY)
  gs_splash:   { bg: 'linear-gradient(90deg, #dc2626 0 24%, #f59e0b 24% 42%, #1e293b 42% 58%, #f59e0b 58% 76%, #dc2626 76% 100%)', dev: '' },
  gs_armor:    { bg: 'linear-gradient(180deg, #1d4ed8 0 33%, #facc15 33% 67%, #dc2626 67% 100%)', dev: '' },
  gs_rof:      { bg: 'linear-gradient(90deg, #b45309 0 26%, #facc15 26% 42%, #7f1d1d 42% 58%, #facc15 58% 74%, #b45309 74% 100%)', dev: '' },
  gs_repair:   { bg: 'linear-gradient(90deg, #15803d 0 26%, #f8fafc 26% 36%, #15803d 36% 64%, #f8fafc 64% 74%, #15803d 74% 100%)', dev: '' },
  gs_boss:     { bg: 'linear-gradient(90deg, #1d4ed8 0 24%, #f8fafc 24% 38%, #dc2626 38% 62%, #f8fafc 62% 76%, #1d4ed8 76% 100%)', dev: '★', devCol: '#fde047' },
  gs_retal:    { bg: 'linear-gradient(90deg, #f8fafc 0 12%, #6b21a8 12% 88%, #f8fafc 88% 100%)', dev: '★', devCol: '#fde047' },
  gs_keystone: { bg: 'linear-gradient(90deg, #0284c7 0 28%, #facc15 28% 42%, #dc2626 42% 58%, #facc15 58% 72%, #0284c7 72% 100%)', dev: '★', devCol: '#fef08a' }
};

export function createHangarAndCareerUI(deps = {}) {
  const {
    getState,
    getProfile,
    getProfileStore,
    profileStore: profileStoreRef,
    saveProfile,
    AudioFX,
    getSessionUnlocks: getSessionUnlocksDep,
    sessionUnlocks: sessionUnlocksRef,
    getSelectedPilotCfg,
    getSelectedPilotData,
    getSelectedAircraftCfg,
    getAircraftTreeOwned,
    getAircraftTreeBonuses,
    hasFittedMissileTree,
    checkZone1MunitionsUnlock,
    getPilotTotalTalentPoints,
    getPilotSpentTalentPoints,
    getPilotAvailableTalentPoints,
    getPilotTalentBonuses,
    invalidatePilotTalentCache,
    getPilotAircraftSynergy,
    switchActivePilot,
    getOwnedAircraft,
    getVisibleAircraft,
    getVisiblePilots,
    getCurrentMap,
    getSelectedMapIdx,
    setSelectedMapIdx,
    getMaxUnlockedMapIdx,
    isLevel2Unlocked,
    isLevel3Unlocked,
    isLevel4Unlocked,
    isLevel5Unlocked,
    isLevel6Unlocked,
    getStoryProgress,
    loadLeaderboard,
    getLbLastEntryId,
    syncLivePlayerUpgrades,
    refreshRecordLine,
    openArcadeTitle,
    openPitMintModal,
    setLastTowerBuzzMintSnapshot,
    invalidateAircraftCache,
    getUiIcon: getUiIconDep,
    getAircraftSystemSkin: getAircraftSystemSkinDep,
    renderGreenieBoardHTML: renderGreenieBoardHTMLDep,
    doc = typeof document !== "undefined" ? document : null,
    titleOverlay: titleOverlayOverride = null,
    hangarOverlay: hangarOverlayOverride = null,
    gameOverOverlay: gameOverOverlayOverride = null,
    hudLayer: hudLayerOverride = null
  } = deps;

  // Module-internal UI state
  let lbActiveTab = "all";
  let activeHangarTab = "all";
  let _acCacheKey = "";
  let selectedCustomHelmet = "maverick";
  let shadowboxEventsBound = false;
  let hangarTabEventsBound = false;

  const getEl = (id) => (doc && typeof doc.getElementById === "function" ? doc.getElementById(id) : null);
  const queryAll = (sel) => (doc && typeof doc.querySelectorAll === "function" ? Array.from(doc.querySelectorAll(sel)) : []);
  const createEl = (tag) => doc.createElement(tag);

  const getLiveState = () => (typeof getState === "function" ? getState() : null);
  const getLiveProfile = () => (typeof getProfile === "function" ? getProfile() : null);
  const getLiveProfileStore = () => (typeof getProfileStore === "function" ? getProfileStore() : profileStoreRef);
  const getLiveSessionUnlocks = () => (typeof getSessionUnlocksDep === "function" ? getSessionUnlocksDep() : (sessionUnlocksRef || {}));
  const getTitleOverlay = () => titleOverlayOverride || getEl("titleOverlay");
  const getHangarOverlay = () => hangarOverlayOverride || getEl("hangarOverlay");
  const getGameOverOverlay = () => gameOverOverlayOverride || getEl("gameOverOverlay");
  const getHudLayer = () => hudLayerOverride || getEl("hudLayer");
  const renderGreenieBoardHTML = renderGreenieBoardHTMLDep || defaultRenderGreenieBoardHTML;
  const getUiIcon = getUiIconDep || ((key) => UI_ICONS[key] || UI_ICONS.vulcan);
  const getAircraftSystemSkin = getAircraftSystemSkinDep || ((acId = null) => {
    const id = acId || getSelectedAircraftCfg().id;
    return AIRCRAFT_SYSTEM_SKINS[id] || AIRCRAFT_SYSTEM_SKINS.f14;
  });

  // ============================================================
  // TOPGUN "BEST OF THE BEST" ALL-TIME LEADERBOARD UI
  // ============================================================
  function getLbActiveTab() {
    return lbActiveTab;
  }

  function setLbActiveTab(tab) {
    lbActiveTab = tab;
    return lbActiveTab;
  }

  function renderLeaderboardUI() {
    renderLeaderboardTable({
      rows: loadLeaderboard(),
      activeTab: lbActiveTab,
      lastEntryId: typeof getLbLastEntryId === "function" ? getLbLastEntryId() : null,
      portraitUrls: PORTRAIT_URLS
    });
  }

  function openLeaderboard() {
    const ov = getEl('leaderboardOverlay');
    if (!ov) return;
    renderLeaderboardUI();
    ov.classList.remove('hidden');
    ov.classList.add('flex');
  }

  function closeLeaderboard() {
    const ov = getEl('leaderboardOverlay');
    if (!ov) return;
    ov.classList.add('hidden');
    ov.classList.remove('flex');
  }

  // ============================================================
  // U.S. NAVY CAREER SHADOWBOX (PILOTS, AIRCRAFT, THEATERS, MEDALS)
  // ============================================================
  function renderShadowboxUI() {
    const profile = getLiveProfile();
    const profileStore = getLiveProfileStore();
    renderShadowbox({
      builtinPilots: BUILTIN_PILOTS,
      aircraftList: AIRCRAFT,
      mapsList: MAPS,
      pilotTalentTrees: PILOT_TALENT_TREES,
      portraitUrls: PORTRAIT_URLS,
      spriteUrls: SPRITE_URLS,
      visPilotIds: getVisiblePilots().map(p => p.id),
      ownedAcIds: getOwnedAircraft(),
      visAcIds: getVisibleAircraft().map(a => a.id),
      clearedMaps: (profile && profile.clearedMaps) ? profile.clearedMaps : {},
      profileStore,
      activePilotData: getSelectedPilotData(),
      activePilotCfg: getSelectedPilotCfg(),
      levelUnlocks: [true, isLevel2Unlocked(), isLevel3Unlocked(), isLevel4Unlocked(), isLevel5Unlocked(), isLevel6Unlocked()],
      storyCleared: !!(typeof getStoryProgress === "function" && getStoryProgress().campaignCleared),
      renderNavyRibbonBar,
      renderGreenieBoardHTML
    });
  }

  function openShadowbox() {
    AudioFX.click();
    renderShadowboxUI();
    const ov = getEl('shadowboxOverlay');
    if (ov) { ov.classList.remove('hidden'); ov.classList.add('flex'); }
  }

  function closeShadowbox() {
    AudioFX.click();
    const ov = getEl('shadowboxOverlay');
    if (ov) { ov.classList.add('hidden'); ov.classList.remove('flex'); }
  }

  function bindShadowboxEvents() {
    if (shadowboxEventsBound) return;
    shadowboxEventsBound = true;
    const _openSbBtn = getEl('openShadowboxTitleBtn');
    if (_openSbBtn) _openSbBtn.addEventListener('click', openShadowbox);
    const _closeSbBtn = getEl('closeShadowboxBtn');
    if (_closeSbBtn) _closeSbBtn.addEventListener('click', closeShadowbox);
  }

  // ============================================================
  // FLIGHT DECK PITSTOP RECOMMENDATIONS
  // ============================================================
  function renderPitstopRecs() {
    const grid = getEl('pitstopRecsGrid');
    const vault = getEl('pitstopVaultBadge');
    if (!grid) return;
    const profile = getLiveProfile();
    const sessionUnlocks = getLiveSessionUnlocks();
    if (vault) vault.textContent = `${profile.credits} CR • ${profile.intel} INT • ${profile.parts} PRT`;
    grid.innerHTML = '';

    const ac = getSelectedAircraftCfg();
    const tree = AIRCRAFT_TREES[ac.id] || AIRCRAFT_TREES.f14;
    const owned = getAircraftTreeOwned(ac.id);
    const recs = [];
    checkZone1MunitionsUnlock({ announce: false });
    const freeMslAvail = !!(profile.freeMissilePick || (profile.freeMissilePickByAc && profile.freeMissilePickByAc[ac.id])) && !hasFittedMissileTree(ac.id);
    const missilesOpen = !!(profile.missilesTreeUnlocked || sessionUnlocks.missiles);

    const checkNodes = (nodes, isMsl) => {
      for (const n of nodes) {
        if (owned[n.id]) continue;
        if (isMsl && !missilesOpen && !freeMslAvail) continue;
        const reqOk = (!n.req || n.req.every(r => owned[r])) && (!n.reqAny || n.reqAny.some(r => owned[r]));
        if (!reqOk) continue;
        const isFree = isMsl && n.tier === 1 && freeMslAvail;
        const crCost = isFree ? 0 : n.cr;
        const prtCost = isFree ? 0 : n.prt;
        const canBuy = profile.credits >= crCost && profile.parts >= prtCost;
        recs.push({
          priority: isFree ? 0 : (canBuy ? 1 : 3),
          badge: isFree ? '★ FREE MISSILE FIT' : (isMsl ? `T${n.tier} MISSILES` : `T${n.tier} GUNS`),
          name: n.name,
          desc: n.desc,
          costText: isFree ? 'FREE INSTALL ▶' : `${crCost} CR${prtCost ? ` + ${prtCost} PRT` : ''}`,
          canBuy, isFree,
          onBuy: () => {
            const curProfile = getLiveProfile();
            if (isFree) {
              curProfile.freeMissilePick = false;
              if (curProfile.freeMissilePickByAc) curProfile.freeMissilePickByAc[ac.id] = false;
            } else {
              curProfile.credits -= crCost;
              curProfile.parts -= prtCost;
            }
            owned[n.id] = true;
            saveProfile();
            syncLivePlayerUpgrades();
            AudioFX.levelUp();
            renderPitstopRecs();
          }
        });
      }
    };
    checkNodes(tree.missiles, true);
    checkNodes(tree.guns, false);

    const _pSkins = getAircraftSystemSkin(ac.id).hangar || {};
    for (const rawU of HANGAR_UPGRADES) {
      const u = _pSkins[rawU.id] ? { ...rawU, name: _pSkins[rawU.id].name, desc: _pSkins[rawU.id].desc } : rawU;
      const lvl = profile.upgrades[u.id] || 0;
      if (lvl >= u.maxLvl) continue;
      const crNeed = (u.crCost || 90) * (lvl + 1);
      const prtNeed = (u.partCost || 1) * (lvl + 1);
      const canBuy = profile.credits >= crNeed && profile.parts >= prtNeed;
      recs.push({
        priority: canBuy ? 2 : 4,
        badge: `AIRFRAME LVL ${lvl + 1}/${u.maxLvl}`,
        name: u.name,
        desc: u.desc,
        costText: `${crNeed} CR${prtNeed ? ` + ${prtNeed} PRT` : ''}`,
        canBuy, isFree: false,
        onBuy: () => {
          const curProfile = getLiveProfile();
          curProfile.credits -= crNeed;
          curProfile.parts -= prtNeed;
          curProfile.upgrades[u.id] = lvl + 1;
          saveProfile();
          syncLivePlayerUpgrades();
          AudioFX.levelUp();
          renderPitstopRecs();
        }
      });
    }

    recs.sort((a, b) => a.priority - b.priority);
    const topRecs = recs.slice(0, 4);
    if (!topRecs.length) {
      grid.innerHTML = '<div class="col-span-2 text-center py-3 text-xs text-emerald-300 font-arcade">ALL RECOMMENDED SYSTEMS MAXED — READY FOR TAKEOFF!</div>';
      return;
    }
    topRecs.forEach(item => {
      const btn = createEl('button');
      btn.type = 'button';
      btn.className = `mfd-card w-full text-left rounded-xl p-3 transition flex flex-col justify-between gap-2 ${
        item.canBuy ? 'cursor-pointer border-amber-400/60 hover:border-amber-300' : 'opacity-65 cursor-not-allowed'
      }`;
      btn.innerHTML = `
        <div class="pointer-events-none">
          <div class="flex items-center justify-between gap-1 mb-1">
            <span class="font-arcade text-[9px] font-black px-1.5 py-0.5 rounded ${item.isFree ? 'bg-amber-400 text-slate-950' : 'bg-sky-950 text-sky-300 border border-sky-400/40'}">${item.badge}</span>
            <span class="font-arcade text-[10px] font-black ${item.canBuy ? 'text-amber-300' : 'text-slate-400'}">${item.costText}</span>
          </div>
          <div class="font-arcade text-xs font-black text-white">${item.name}</div>
          <p class="text-[11px] text-slate-300 leading-snug mt-0.5 line-clamp-2">${item.desc}</p>
        </div>
      `;
      if (item.canBuy) {
        btn.addEventListener('pointerup', (ev) => { ev.preventDefault(); ev.stopPropagation(); item.onBuy(); });
        btn.addEventListener('click', (ev) => { if (ev.detail === 0) item.onBuy(); });
      }
      grid.appendChild(btn);
    });
  }

  function openFlightDeckPitstop(haul) {
    const ov = getEl('pitstopOverlay');
    const haulLine = getEl('pitstopHaulLine');
    if (haulLine && haul) {
      haulLine.textContent = `BANKED: +${haul.credits} CR • +${haul.intel} INTEL • +${haul.parts} PARTS  (MAX ${haul.maxNM.toFixed(1)} NM)`;
    }
    renderPitstopRecs();
    if (ov) { ov.classList.remove('hidden'); ov.classList.add('flex'); }
  }

  // ============================================================
  // READY ROOM & U.S. NAVY RIBBON RACK UI
  // ============================================================
  function updateReadyRoomBadges() {
    const avail = getPilotAvailableTalentPoints();
    const label = avail > 0 ? `★ READY ROOM (${avail})` : '★ READY ROOM';
    ['openReadyRoomTitleBtn', 'openReadyRoomHangarBtn', 'openReadyRoomGoBtn'].forEach((id) => {
      const b = getEl(id);
      if (!b) return;
      b.textContent = label;
      b.classList.toggle('animate-pulse', avail > 0);
    });
    // Keep Ready Room strictly between missions — hide Hangar's Ready Room button while docked mid-mission!
    const hBtn = getEl('openReadyRoomHangarBtn');
    if (hBtn) {
      const state = getLiveState();
      const midDocked = !!(state && state.midMissionDocked);
      hBtn.classList.toggle('hidden', midDocked);
    }
  }

  function openReadyRoom() {
    const state = getLiveState();
    if (state && state.midMissionDocked) return; // Strictly between missions
    if (state) state.mode = 'readyroom';
    const titleOverlay = getTitleOverlay();
    const hangarOverlay = getHangarOverlay();
    const gameOverOverlay = getGameOverOverlay();
    const hudLayer = getHudLayer();
    if (titleOverlay) titleOverlay.classList.add('hidden');
    if (hangarOverlay) { hangarOverlay.classList.add('hidden'); hangarOverlay.classList.remove('flex'); }
    if (gameOverOverlay) { gameOverOverlay.classList.add('hidden'); gameOverOverlay.classList.remove('flex'); }
    if (hudLayer) { hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex'); }
    renderReadyRoomUI();
    const ov = getEl('readyRoomOverlay');
    if (ov) { ov.classList.remove('hidden'); ov.classList.add('flex'); }
  }

  function closeReadyRoomToTitle() {
    openArcadeTitle();
    updateReadyRoomBadges();
  }

  function renderNavyRibbonBar(nodeId, curRank = 0, maxRank = 1, compact = false) {
    const cfg = USN_RIBBON_STYLES[nodeId] || { bg: 'linear-gradient(90deg, #1e3a8a 0 33%, #facc15 33% 67%, #1e3a8a 67% 100%)', dev: '' };
    const w = compact ? '38px' : '54px';
    const h = compact ? '13px' : '18px';
    let devTxt = cfg.dev || '';
    // Multi-rank ribbons earn a Gold Award Star at Rank 2+!
    if (curRank >= 2 && !devTxt) devTxt = '★';
    const devCol = cfg.devCol || (curRank >= 2 ? '#fde047' : '#f8fafc');
    const fontSz = compact ? '7px' : '9px';
    const dimStyle = (!compact && curRank === 0) ? 'opacity:0.65; filter:saturate(0.7);' : '';
    return `<span class="usn-ribbon" style="width:${w};height:${h};background:${cfg.bg};${dimStyle}">${devTxt ? `<span class="usn-ribbon-dev" style="color:${devCol};font-size:${fontSz};letter-spacing:0.5px;">${devTxt}</span>` : ''}</span>`;
  }

  function renderPilotRibbonRack(pl, pd, mode = 'full') {
    const tree = PILOT_TALENT_TREES[pl.specialty] || PILOT_TALENT_TREES.hotshot;
    const earned = [...tree.nodes]
      .filter(n => ((pd.pilotTalents || {})[n.id] || 0) > 0)
      .sort((a, b) => b.tier - a.tier);
    if (!earned.length) {
      if (mode === 'strip') return '';
      return `<div class="mt-1.5 px-2 py-0.5 rounded bg-slate-900/80 border border-slate-700/70 font-arcade text-[7px] text-slate-500 tracking-wider">RIBBON RACK EMPTY</div>`;
    }
    // Build authentic 3-across Dress Blues rows (top row centered when 1-2 ribbons, bottom rows 3-wide!)
    const rows = [];
    const rem = earned.length % 3;
    let idx = 0;
    if (rem > 0) { rows.push(earned.slice(0, rem)); idx = rem; }
    while (idx < earned.length) { rows.push(earned.slice(idx, idx + 3)); idx += 3; }

    const isMini = mode !== 'full';
    const rw = mode === 'strip' ? '22px' : (mode === 'card' ? '30px' : '40px');
    const rh = mode === 'strip' ? '7px'  : (mode === 'card' ? '10px' : '13px');
    const fsz = mode === 'strip' ? '5px' : (mode === 'card' ? '6.5px' : '7.5px');

    const rackRowsHtml = rows.map(row => `
      <div class="flex items-center justify-center gap-[2px]">
        ${row.map(n => {
          const rk = (pd.pilotTalents || {})[n.id] || 1;
          const cfg = USN_RIBBON_STYLES[n.id] || { bg: 'linear-gradient(90deg,#1e3a8a,#facc15,#1e3a8a)', dev: '' };
          let devTxt = cfg.dev || '';
          if (rk >= 2 && !devTxt) devTxt = '★';
          const devCol = cfg.devCol || (rk >= 2 ? '#fde047' : '#f8fafc');
          return `<span class="usn-ribbon" title="${n.name}${rk >= 2 ? ' (Gold Star)' : ''}" style="width:${rw};height:${rh};background:${cfg.bg};">${devTxt ? `<span class="usn-ribbon-dev" style="color:${devCol};font-size:${fsz};letter-spacing:0.3px;">${devTxt}</span>` : ''}</span>`;
        }).join('')}
      </div>
    `).join('');

    // On full Ready Room header, also show hanging metallic medal pendants for Tier 3 & 4 high decorations!
    const highMedals = mode === 'full' ? earned.filter(n => n.tier >= 3) : [];
    const medalsHtml = highMedals.length ? `
      <div class="flex items-center justify-center gap-2 mt-1.5 pt-1.5 border-t border-amber-400/20">
        ${highMedals.map(m => {
          const isT4 = m.tier === 4;
          const sym = m.id === 'hs_keystone' ? '✚' : (m.id === 'vt_keystone' ? '★' : (isT4 ? '✦' : '★'));
          const metalBg = isT4
            ? 'radial-gradient(circle at 35% 30%, #fef08a, #eab308 55%, #a16207 100%)'
            : (m.id === 'hs_blood' ? 'radial-gradient(circle at 35% 30%, #f8fafc, #cbd5e1 58%, #64748b 100%)' : 'radial-gradient(circle at 35% 30%, #fde68a, #d97706 60%, #78350f 100%)');
          return `<span title="${m.name}" class="inline-flex flex-col items-center">
            <span style="width:10px;height:6px;background:${(USN_RIBBON_STYLES[m.id]||{}).bg || '#1e3a8a'};border:1px solid rgba(255,255,255,0.28);border-radius:1px;"></span>
            <span class="inline-flex items-center justify-center rounded-full font-black leading-none shadow-md" style="width:${isT4 ? 17 : 14}px;height:${isT4 ? 17 : 14}px;margin-top:-1px;background:${metalBg};color:#0f172a;font-size:${isT4 ? 10 : 8}px;border:1px solid rgba(255,255,255,0.55);">${sym}</span>
          </span>`;
        }).join('')}
      </div>
    ` : '';

    return `
      <div class="${isMini ? 'mt-1.5' : ''} inline-flex flex-col items-center bg-slate-950/90 ${isMini ? 'px-1.5 py-1' : 'px-2.5 py-1.5'} rounded border border-amber-400/35 shadow-inner">
        ${mode === 'full' ? '<div class="font-arcade text-[7px] text-amber-300/90 font-bold tracking-widest mb-1">DRESS BLUES RIBBON RACK</div>' : ''}
        <div class="flex flex-col gap-[2px]">${rackRowsHtml}</div>
        ${medalsHtml}
      </div>
    `;
  }

  function renderReadyRoomUI() {
    const panel = getEl('readyRoomTreePanel');
    const strip = getEl('readyRoomPilotStrip');
    if (!panel) return;
    const profileStore = getLiveProfileStore();
    const visPilots = getVisiblePilots();
    if (strip) {
      strip.classList.toggle('hidden', visPilots.length <= 1);
      strip.innerHTML = '';
      if (visPilots.length > 1) {
        visPilots.forEach((pl) => {
          const active = pl.id === profileStore.selectedPilot;
          const pRec = profileStore.profiles[pl.id] || defaultPilotRecord();
          const av = getPilotAvailableTalentPoints(pRec);
          const btn = createEl('button');
          btn.type = 'button';
          btn.className = `rounded-xl p-2 border font-arcade text-left flex items-center gap-2 transition cursor-pointer ${
            active ? 'bg-emerald-500/20 border-amber-300 text-white' : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-sky-400'
          }`;
          btn.innerHTML = `
            <img src="${PORTRAIT_URLS[pl.helmet] || PORTRAIT_URLS.maverick}" alt="${pl.callsign}" class="w-9 h-9 rounded-lg bg-slate-950 border border-slate-700 object-contain shrink-0" />
            <div class="min-w-0">
              <div class="text-[10px] font-black truncate">${pl.callsign}</div>
              <div class="text-[8px] ${av > 0 ? 'text-amber-300 font-black' : 'text-slate-400'}">LV.${pRec.level} • ${av > 0 ? `${av} PT READY` : `${getPilotSpentTalentPoints(pRec)} RIBBONS`}</div>
              ${renderPilotRibbonRack(pl, pRec, 'strip')}
            </div>
          `;
          btn.addEventListener('click', () => {
            AudioFX.click();
            switchActivePilot(pl.id);
            renderReadyRoomUI();
          });
          strip.appendChild(btn);
        });
      }
    }

    const pl = getSelectedPilotCfg();
    const pd = getSelectedPilotData();
    const ac = getSelectedAircraftCfg();
    const tree = PILOT_TALENT_TREES[pl.specialty] || PILOT_TALENT_TREES.hotshot;
    if (!pd.pilotTalents) pd.pilotTalents = {};
    const totalPts = getPilotTotalTalentPoints(pd);
    const spentPts = getPilotSpentTalentPoints(pd);
    const availPts = Math.max(0, totalPts - spentPts);
    const xpPct = Math.min(100, Math.round(((pd.xp || 0) / Math.max(1, pd.xpNext || 120)) * 100));
    const pt = getPilotTalentBonuses(pl, pd, ac);

    // Zero-spoiler favorite airframes display
    const visIds = getVisibleAircraft().map(a => a.id);
    const favNames = tree.favAcIds
      .filter(id => visIds.includes(id))
      .map(id => (AIRCRAFT.find(a => a.id === id) || {}).short || id.toUpperCase());
    const favLabel = favNames.length ? favNames.join(' / ') : ac.short;

    const stats = [];
    const fmtPct = (v) => `${v >= 0 ? '+' : ''}${Math.round(v * 100)}%`;
    if (Math.abs(pt.speedMult - 1) > 0.005) stats.push({ k: 'SPD', v: fmtPct(pt.speedMult - 1), good: pt.speedMult >= 1 });
    if (pt.hullBonus !== 0) stats.push({ k: 'HULL', v: `${pt.hullBonus > 0 ? '+' : ''}${pt.hullBonus}`, good: pt.hullBonus > 0 });
    if (Math.abs(pt.armorMitigation) > 0.005) stats.push({ k: 'ARMOR', v: fmtPct(pt.armorMitigation), good: pt.armorMitigation > 0 });
    if (pt.evasionChance > 0) stats.push({ k: 'EVADE', v: `${Math.round(pt.evasionChance * 100)}%`, good: true });
    if (Math.abs(pt.gunDmgMult - 1) > 0.005) stats.push({ k: 'GUNS', v: fmtPct(pt.gunDmgMult - 1), good: pt.gunDmgMult >= 1 });
    if (Math.abs(pt.missileDmgMult - 1) > 0.005) stats.push({ k: 'MSLS', v: fmtPct(pt.missileDmgMult - 1), good: pt.missileDmgMult >= 1 });
    if (pt.critChance > 0) stats.push({ k: 'CRIT', v: `${Math.round(pt.critChance * 100)}%`, good: true });
    if (Math.abs(pt.fuelBurnMult - 1) > 0.005) stats.push({ k: 'FUEL BURN', v: fmtPct(pt.fuelBurnMult - 1), good: pt.fuelBurnMult <= 1 });
    if (Math.abs(pt.lootMult - 1) > 0.005) stats.push({ k: 'LOOT', v: fmtPct(pt.lootMult - 1), good: pt.lootMult >= 1 });
    if (pt.xpGainMult > 1.005) stats.push({ k: 'EGO XP', v: fmtPct(pt.xpGainMult - 1), good: true });

    panel.innerHTML = `
      <div class="rounded-2xl p-3.5 bg-slate-950/90 border border-emerald-400/45 mb-3">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <img src="${PORTRAIT_URLS[pl.helmet] || PORTRAIT_URLS.maverick}" alt="${pl.callsign}" class="w-14 h-14 rounded-xl bg-slate-900 border border-amber-400/60 object-contain shrink-0" />
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-arcade text-sm font-black text-white">${pl.callsign}</span>
                <span class="font-arcade text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 font-black">CAREER LV.${pd.level}</span>
                <span class="font-arcade text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-black">${tree.title}</span>
              </div>
              <div class="text-[11px] text-slate-300 mt-0.5">${tree.subtitle}</div>
              <div class="mt-1.5 flex items-center gap-2 max-w-xs">
                <div class="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-700/80">
                  <div class="h-full bg-amber-400" style="width:${xpPct}%"></div>
                </div>
                <span class="font-arcade text-[8px] text-amber-200 tabular-nums shrink-0">${pd.xp || 0}/${pd.xpNext || 120} XP</span>
              </div>
              <div class="font-arcade text-[9px] mt-1 ${pt.isFavAc ? 'text-amber-300' : 'text-slate-400'}">
                ★ FAVORITE AIRFRAME SYNERGY: ${favLabel} ${pt.isFavAc ? '(ACTIVE ✓)' : '(EQUIP IN HANGAR FOR KEYSTONE BONUS)'}
              </div>
            </div>
          </div>
          <div class="flex items-center gap-2 ml-auto">
            <div class="px-3 py-1.5 rounded-xl font-arcade text-xs font-black ${availPts > 0 ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/25' : 'bg-slate-900 text-slate-300 border border-slate-700'}">
              ${availPts} ${availPts === 1 ? 'PT' : 'PTS'} READY <span class="opacity-70 text-[9px]">(${spentPts}/${totalPts})</span>
            </div>
            <button id="respecPilotTalentsBtn" type="button" ${spentPts === 0 ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-xl font-arcade text-[10px] font-black bg-slate-900 hover:bg-rose-950/90 text-rose-300 border border-rose-400/45 transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed">
              ↺ FREE RESPEC
            </button>
          </div>
        </div>
        <div class="mt-2.5 pt-2 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-1.5 text-[9px] font-arcade">
            <span class="text-slate-400 mr-1">ACTIVE BUILD:</span>
            ${stats.length
              ? stats.map(s => `<span class="px-1.5 py-0.5 rounded ${s.good ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/35' : 'bg-rose-950/80 text-rose-300 border border-rose-500/35'}">${s.k} ${s.v}</span>`).join('')
              : '<span class="text-slate-400">No ribbons pinned yet — earn Tier 1 service ribbons below!</span>'}
          </div>
          ${renderPilotRibbonRack(pl, pd, 'full')}
        <div class="mt-2.5 pt-2 border-t border-slate-700/60">${renderGreenieBoardHTML(pd, false)}</div>
        </div>
      </div>
      <div id="pilotTreeTiersWrap" class="flex flex-col gap-2.5"></div>
    `;

    const respecBtn = getEl('respecPilotTalentsBtn');
    if (respecBtn) {
      respecBtn.addEventListener('click', () => {
        pd.pilotTalents = {};
        invalidatePilotTalentCache();
        saveProfile();
        AudioFX.click();
        updateReadyRoomBadges();
        renderReadyRoomUI();
      });
    }

    const tiersWrap = getEl('pilotTreeTiersWrap');
    const tierLabels = {
      1: 'TIER 1 • SERVICE & QUALIFICATION RIBBONS (0 PTS REQ)',
      2: 'TIER 2 • COMMENDATION & AIR MEDALS (2 PTS REQ)',
      3: 'TIER 3 • COMBAT VALOR MEDALS (4 PTS REQ)',
      4: 'TIER 4 • ★ HIGHEST NAVAL DECORATIONS (6 PTS REQ)'
    };

    [1, 2, 3, 4].forEach((tierNum) => {
      const tNodes = tree.nodes.filter(n => n.tier === tierNum);
      const reqPts = tNodes[0] ? tNodes[0].reqPts : 0;
      const tierUnlocked = spentPts >= reqPts;

      const tierBox = createEl('div');
      tierBox.className = 'rounded-xl p-2.5 bg-slate-900/55 border ' + (tierNum === 4 ? 'border-amber-400/50 bg-amber-950/15' : (tierUnlocked ? 'border-slate-700/80' : 'border-slate-800/70 opacity-75'));
      tierBox.innerHTML = `
        <div class="flex items-center justify-between mb-2">
          <span class="font-arcade text-[9px] font-black tracking-widest ${tierNum === 4 ? 'text-amber-300' : (tierUnlocked ? 'text-sky-300' : 'text-slate-500')}">${tierLabels[tierNum]}</span>
          <span class="font-arcade text-[8px] px-1.5 py-0.5 rounded ${tierUnlocked ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/35' : 'bg-slate-950 text-slate-400 border border-slate-700'}">
            ${tierUnlocked ? 'UNLOCKED' : `SPEND ${reqPts - spentPts} MORE PT${reqPts - spentPts === 1 ? '' : 'S'}`}
          </span>
        </div>
        <div class="grid ${tierNum === 4 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'} gap-2.5"></div>
      `;
      const grid = tierBox.querySelector('.grid');

      tNodes.forEach((n) => {
        const curRank = pd.pilotTalents[n.id] || 0;
        const maxed = curRank >= n.maxRank;
        const canInvest = tierUnlocked && !maxed && availPts > 0;
        const isActive = curRank > 0;

        const card = createEl('button');
        card.type = 'button';
        card.className = `text-left rounded-xl p-3 border transition flex flex-col justify-between gap-2 ${
          maxed
            ? (tierNum === 4 ? 'bg-amber-950/50 border-amber-300 shadow-lg shadow-amber-400/15 cursor-default' : 'bg-emerald-950/45 border-emerald-400/80 cursor-default')
            : canInvest
              ? 'bg-slate-950/90 border-sky-400/75 hover:border-amber-300 hover:bg-sky-950/45 cursor-pointer shadow-md'
              : isActive
                ? 'bg-emerald-950/30 border-emerald-500/55 cursor-default'
                : 'bg-slate-950/75 border-slate-800 cursor-not-allowed opacity-80'
        }`;

        const pips = Array.from({ length: n.maxRank }, (_, idx) =>
          `<span class="inline-block w-2.5 h-2.5 rounded-full border ${idx < curRank ? 'bg-amber-400 border-amber-200' : 'bg-slate-900 border-slate-600'}"></span>`
        ).join('');

        card.innerHTML = `
          <div>
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <div class="flex items-center gap-2 min-w-0">
                ${renderNavyRibbonBar(n.id, curRank, n.maxRank, false)}
                <span class="font-arcade text-xs font-black ${tierNum === 4 ? 'text-amber-200' : 'text-white'} truncate">${n.name}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <div class="flex items-center gap-1">${pips}</div>
                <span class="font-arcade text-[9px] font-black px-1.5 py-0.5 rounded ${maxed ? 'bg-emerald-500/25 text-emerald-300' : 'bg-slate-900 text-slate-300'}">${curRank}/${n.maxRank}</span>
              </div>
            </div>
            <div class="text-[11px] font-semibold text-emerald-300 leading-snug">+ ${n.buff}</div>
            <div class="text-[10px] font-semibold text-rose-300/95 leading-snug mt-1">− ${n.drawback}</div>
          </div>
          <div class="pt-1.5 border-t border-slate-800/80 flex items-center justify-between font-arcade text-[9px] font-black">
            <span class="${maxed ? 'text-emerald-300' : (canInvest ? 'text-amber-300' : 'text-slate-500')}">
              ${maxed ? '✓ PINNED TO RACK' : (canInvest ? 'CLICK TO AWARD RIBBON (1 PT) ▶' : (!tierUnlocked ? `LOCKED (${reqPts} PTS REQ)` : 'FINISH SORTIES TO EARN PTS'))}
            </span>
          </div>
        `;

        if (canInvest) {
          card.addEventListener('click', () => {
            pd.pilotTalents[n.id] = curRank + 1;
            invalidatePilotTalentCache();
            saveProfile();
            AudioFX.levelUp();
            updateReadyRoomBadges();
            renderReadyRoomUI();
          });
        }
        grid.appendChild(card);
      });

      tiersWrap.appendChild(tierBox);
    });
  }

  // ============================================================
  // HANGAR & DUAL WEAPON UPGRADE TREES UI
  // ============================================================
  function openHangar(haul = null) {
    const state = getLiveState();
    if (state) state.mode = 'hangar';
    const titleOverlay = getTitleOverlay();
    const gameOverOverlay = getGameOverOverlay();
    const hudLayer = getHudLayer();
    const hangarOverlay = getHangarOverlay();
    if (titleOverlay) titleOverlay.classList.add('hidden');
    if (gameOverOverlay) { gameOverOverlay.classList.add('hidden'); gameOverOverlay.classList.remove('flex'); }
    if (hudLayer) { hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex'); }

    const haulBox = getEl('extractionHaulBox');
    const mintBtn = getEl('mintBuzzCardBtn');
    if (haul) {
      if (haulBox) haulBox.classList.remove('hidden');
      const cdTxt = haul.careerDebrief && haul.careerDebrief.awarded > 0
        ? ` • ★ +${haul.careerDebrief.awarded} CAREER XP${haul.careerDebrief.levelsGained > 0 ? ` (PROMOTED TO LV.${haul.careerDebrief.newLevel} • +${haul.careerDebrief.levelsGained} TALENT PT!)` : ''}`
        : '';
      const haulTextEl = getEl('haulText');
      if (haulTextEl) {
        haulTextEl.textContent = haul.level1Loop
          ? (haul.unlockedAircraftName
            ? `☕ TOWER BUZZED! ★ NEW AIRFRAME UNLOCKED: ${haul.unlockedAircraftName}! Pilot Career saved • Level & Upgrades reset → ${haul.nextMapName}${cdTxt}`
            : `${haul.buzzCleared ? '☕ TOWER BUZZED! ' : '★ '}DEMO LEVEL 1 CLEARED! Pilot Career saved • Level & Upgrades reset → ${haul.nextMapName}${cdTxt}`)
          : (haul.rescuedIceman
            ? `★ LT "ICEMAN" RESCUED! RTB TO NASNI CORONADO — F/A-18C HORNET & LEVEL 2 UNLOCKED! (+${haul.credits} CR${cdTxt})`
            : (haul.buzzCleared
              ? `☕ TOWER BUZZED! +${haul.credits} CR • +${haul.intel} INTEL • +${haul.parts} PARTS → NEXT: ${haul.nextMapName}${cdTxt}`
              : `+${haul.credits} CR • +${haul.intel} INTEL • +${haul.parts} PARTS (Peak ${haul.maxNM.toFixed(1)} NM)${haul.checkpointSaved ? ' • ✓ MISSION STATE SAVED AT BASE!' : ''}${cdTxt}`));
      }
      if (mintBtn) {
        const canMint = Boolean(haul.buzzCleared && haul.mintSnapshot);
        mintBtn.classList.toggle('hidden', !canMint);
        if (canMint && typeof setLastTowerBuzzMintSnapshot === "function") {
          setLastTowerBuzzMintSnapshot(haul.mintSnapshot);
        }
      }
    } else {
      if (haulBox) haulBox.classList.add('hidden');
      if (mintBtn) mintBtn.classList.add('hidden');
    }
    renderHangarUI();
    if (hangarOverlay) { hangarOverlay.classList.remove('hidden'); hangarOverlay.classList.add('flex'); }
    if (haul && haul.buzzCleared && haul.mintSnapshot && typeof openPitMintModal === "function") {
      openPitMintModal(haul.mintSnapshot);
    }
  }

  function renderWeaponTreesUI() {
    const wrap = getEl('hangarWeaponTrees');
    const freeBanner = getEl('freeMissileBanner');
    const hdr = getEl('hangarTreeHeader');
    if (!wrap) return;
    const profile = getLiveProfile();
    const sessionUnlocks = getLiveSessionUnlocks();
    const ac = getSelectedAircraftCfg();
    const tree = AIRCRAFT_TREES[ac.id] || AIRCRAFT_TREES.f14;
    const owned = getAircraftTreeOwned(ac.id);
    checkZone1MunitionsUnlock({ announce: false });
    const missilesOpen = !!(profile.missilesTreeUnlocked || sessionUnlocks.missiles);
    const acFreeFlag = ac.id === 'f18'
      ? !!(profile.freeMissilePickByAc && profile.freeMissilePickByAc.f18)
      : !!profile.freeMissilePick;
    const hasFreePick = missilesOpen && acFreeFlag && !hasFittedMissileTree(ac.id);

    if (hdr) hdr.textContent = `${ac.name} — WEAPON UPGRADE TREES`;
    if (freeBanner) freeBanner.classList.toggle('hidden', !hasFreePick);

    const renderBranch = (title, accentCls, borderCls, nodes, isMissileTree) => {
      const lockedTree = isMissileTree && !missilesOpen;
      const col = createEl('div');
      col.className = `rounded-xl p-3 bg-slate-950/85 border ${borderCls} flex flex-col gap-2`;
      col.innerHTML = `
        <div class="flex items-center justify-between pb-1.5 border-b border-slate-800">
          <span class="font-arcade text-[10px] font-black tracking-widest ${accentCls}">${title}</span>
          <span class="font-arcade text-[8px] px-1.5 py-0.5 rounded ${lockedTree ? 'bg-slate-900 text-slate-400 border border-slate-700' : (isMissileTree && hasFreePick ? 'bg-amber-400 text-slate-950 font-black' : 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40')}">
            ${lockedTree ? 'LOCKED • BEAT Z1 SURFACE BOSS' : (isMissileTree && hasFreePick ? 'FREE FIRST PICK!' : 'ACTIVE TREE')}
          </span>
        </div>
      `;
      if (lockedTree) {
        const lockBox = createEl('div');
        lockBox.className = 'rounded-lg p-4 bg-slate-900/65 border border-slate-800 text-center space-y-1.5 my-auto';
        lockBox.innerHTML = `
          <div class="font-arcade text-xs font-black text-slate-300 tracking-wider">WING PYLONS LOCKED</div>
          <p class="text-[11px] text-slate-400 leading-snug">Clear the <strong class="text-amber-300">Tu-95 Bear</strong> and the <strong class="text-sky-300">Zone 1 Surface Boss</strong> on Guns Only to unlock the Munitions Tree and earn your first munitions system <strong class="text-emerald-300">FREE</strong> at base.</p>
        `;
        col.appendChild(lockBox);
        return col;
      }

      let hiddenCount = 0;
      nodes.forEach(n => {
        const isOwned = !!owned[n.id];
        const reqMet = (n.req ? n.req.every(r => owned[r]) : true) && (n.reqAny ? n.reqAny.some(r => owned[r]) : true);
        if (!isOwned && !reqMet) { hiddenCount++; return; }
        const isFreeNow = isMissileTree && hasFreePick && n.tier === 1 && !isOwned;
        const crCost = isFreeNow ? 0 : n.cr;
        const prtCost = isFreeNow ? 0 : n.prt;
        const canBuy = !isOwned && reqMet && profile.credits >= crCost && profile.parts >= prtCost;

        const row = createEl('div');
        row.className = `mfd-card rounded-lg p-2.5 flex flex-col gap-1.5 ${isFreeNow ? 'border-amber-400/80 ring-1 ring-amber-400/40' : ''}`;
        row.innerHTML = `
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="mfd-icon-badge shrink-0">${getUiIcon(n.icon)}</span>
              <div class="min-w-0">
                <div class="font-arcade text-[10px] font-black text-white leading-tight">${n.name}</div>
                <div class="font-arcade text-[8px] text-slate-400">TIER ${n.tier}${n.branch ? ' • CHOICE' : ''}</div>
              </div>
            </div>
            <span class="font-arcade text-[8px] px-1.5 py-0.5 rounded shrink-0 ${
              isOwned ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40' : (isFreeNow ? 'bg-amber-400 text-slate-950 font-black' : 'bg-slate-900 text-slate-400 border border-slate-700')
            }">${isOwned ? 'FITTED ✓' : (isFreeNow ? 'FREE' : (reqMet ? 'READY' : 'LOCKED'))}</span>
          </div>
          <p class="text-[10px] text-slate-300 leading-snug">${n.desc}</p>
          ${isOwned ? '' : `
            <button type="button" class="w-full py-1.5 rounded-lg font-arcade text-[9px] font-black tracking-wider transition ${
              canBuy ? 'btn-catapult cursor-pointer' : 'bg-slate-900/90 text-slate-500 border border-slate-800 cursor-not-allowed'
            }">
              ${!reqMet ? 'UNLOCK PREVIOUS TIER FIRST' : (isFreeNow ? '★ FIT FREE MISSILE SYSTEM ★' : `FIT SYSTEM (${crCost} CR + ${prtCost} PRT)`)}
            </button>
          `}
        `;
        const btn = row.querySelector('button');
        if (btn && canBuy) {
          btn.addEventListener('click', () => {
            const curProfile = getLiveProfile();
            const curSessionUnlocks = getLiveSessionUnlocks();
            if (!isFreeNow) {
              curProfile.credits -= crCost;
              curProfile.parts -= prtCost;
            } else {
              if (ac.id === 'f18') {
                if (!curProfile.freeMissilePickByAc) curProfile.freeMissilePickByAc = {};
                curProfile.freeMissilePickByAc.f18 = false;
              } else {
                curProfile.freeMissilePick = false;
              }
            }
            owned[n.id] = true;
            if (isMissileTree) curSessionUnlocks.missiles = true;
            // Also carry newly fitted pylon directly into any saved mid-mission checkpoint!
            if (curProfile.missionSave && curProfile.missionSave.weapons) {
              const tb = getAircraftTreeBonuses(ac.id);
              curProfile.missionSave.weapons.vulcan = Math.max(curProfile.missionSave.weapons.vulcan || 1, 1 + tb.vulcanBonus);
              curProfile.missionSave.weapons.sidewinder = Math.max(curProfile.missionSave.weapons.sidewinder || 0, tb.sidewinderBonus);
              curProfile.missionSave.weapons.sparrow = Math.max(curProfile.missionSave.weapons.sparrow || 0, tb.sparrowBonus);
              curProfile.missionSave.weapons.phoenix = Math.max(curProfile.missionSave.weapons.phoenix || 0, tb.phoenixBonus);
            }
            saveProfile();
            AudioFX.levelUp();
            renderHangarUI();
          });
        }
        col.appendChild(row);
      });
      if (hiddenCount > 0) {
        const hint = createEl('div');
        hint.className = 'rounded-lg px-2.5 py-2 bg-slate-900/60 border border-dashed border-slate-700/80 text-center font-arcade text-[8px] text-slate-400 tracking-wider';
        hint.textContent = `CLASSIFIED • ${hiddenCount} FURTHER SYSTEM${hiddenCount > 1 ? 'S' : ''} REVEAL AS YOU FIT UPGRADES`;
        col.appendChild(hint);
      }
      return col;
    };

    const _tbStats = getAircraftTreeBonuses(ac.id);
    const statsStrip = createEl('div');
    statsStrip.className = 'sm:col-span-2 rounded-lg px-3 py-1.5 bg-slate-950/90 border border-slate-700/80 flex flex-wrap items-center justify-between gap-2 font-arcade text-[9px] text-slate-300';
    statsStrip.innerHTML = `
      <span>GUN DMG <strong class="text-amber-300">+${Math.round((_tbStats.gunDmgMult - 1) * 100)}%</strong> • ROF <strong class="text-amber-300">+${Math.round((_tbStats.gunRofMult - 1) * 100)}%</strong> • REACH <strong class="text-amber-300">+${Math.round((_tbStats.gunRangeMult - 1) * 100)}%</strong></span>
      <span>MUNITION DMG <strong class="text-sky-300">+${Math.round((_tbStats.missileDmgMult - 1) * 100)}%</strong> • CD <strong class="text-sky-300">-${Math.round((1 - _tbStats.missileCdMult) * 100)}%</strong> • CAP <strong class="text-emerald-300">L12 GUN / L10 MUN</strong></span>
    `;
    wrap.innerHTML = '';
    wrap.appendChild(statsStrip);
    wrap.appendChild(renderBranch('GUNS TREE (CLOSE-IN)', 'text-amber-300', 'border-amber-500/40', tree.guns, false));
    wrap.appendChild(renderBranch('MUNITIONS TREE (STAND-OFF)', 'text-sky-300', 'border-sky-500/40', tree.missiles, true));
  }

  function renderHangarUI() {
    const profile = getLiveProfile();
    const sessionUnlocks = getLiveSessionUnlocks();
    const vaultCredits = getEl('vaultCredits');
    const vaultIntel = getEl('vaultIntel');
    const vaultParts = getEl('vaultParts');
    if (vaultCredits) vaultCredits.innerHTML = `<span class="inline-flex items-center gap-1">${UI_ICONS.credits}<span>${profile.credits} CR</span></span>`;
    if (vaultIntel) vaultIntel.innerHTML = `<span class="inline-flex items-center gap-1">${UI_ICONS.intel}<span>${profile.intel} INTEL</span></span>`;
    if (vaultParts) vaultParts.innerHTML = `<span class="inline-flex items-center gap-1">${UI_ICONS.parts}<span>${profile.parts} PARTS</span></span>`;

    const sellBtn = getEl('sellIntelBtn');
    if (sellBtn) {
      sellBtn.disabled = profile.intel <= 0;
      sellBtn.textContent = profile.intel > 0 ? `DEBRIEF ${profile.intel} INTEL (+${profile.intel * 60} CR)` : 'NO INTEL TO DEBRIEF';
    }

    renderAircraftBayUI();
    renderWeaponTreesUI();
    updateReadyRoomBadges();
    const grid = getEl('hangarUpgradesGrid');
    if (!grid) return;
    grid.innerHTML = '';
    const _hSkins = getAircraftSystemSkin().hangar || {};
    HANGAR_UPGRADES.filter(u => u.id !== 'startSidewinder' || sessionUnlocks.missiles).forEach((rawU) => {
      const sk = _hSkins[rawU.id];
      const u = sk ? { ...rawU, name: sk.name, desc: sk.desc } : rawU;
      const lvl = profile.upgrades[u.id] || 0;
      const maxed = lvl >= u.maxLvl;
      const crNeed = u.crCost * (lvl + 1);
      const partNeed = u.partCost * (lvl + 1);
      const canAfford = !maxed && profile.credits >= crNeed && profile.parts >= partNeed;

      const card = createEl('div');
      card.className = 'mfd-card rounded-xl p-3 flex flex-col justify-between gap-2 transition';
      card.innerHTML = `
        <div>
          <div class="flex items-center justify-between mb-1.5">
            <span class="mfd-icon-badge">${getUiIcon(u.icon)}</span>
            <span class="font-arcade text-[10px] font-bold px-2 py-0.5 rounded bg-sky-950/80 border border-sky-400/35 text-sky-300">LVL ${lvl}/${u.maxLvl}</span>
          </div>
          <div class="font-arcade text-xs font-black text-white tracking-wide">${u.name}</div>
          <p class="text-[11px] text-slate-300 mt-1 leading-snug">${u.desc}</p>
        </div>
        <button class="w-full py-1.5 rounded-lg font-arcade text-[10px] font-black transition cursor-pointer ${
          maxed ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-500/40 cursor-default'
                : (canAfford ? 'btn-catapult' : 'bg-slate-900/90 text-slate-400 border border-slate-700 cursor-not-allowed')
        }">
          ${maxed ? 'MAXED OUT ✓' : `INSTALL (${crNeed} CR + ${partNeed} PRT)`}
        </button>
      `;
      const btn = card.querySelector('button');
      if (canAfford) {
        btn.addEventListener('click', () => {
          const curProfile = getLiveProfile();
          curProfile.credits -= crNeed; curProfile.parts -= partNeed;
          curProfile.upgrades[u.id] = lvl + 1;
          saveProfile(); AudioFX.levelUp(); renderHangarUI();
        });
      }
      grid.appendChild(card);
    });
  }

  // ============================================================
  // HANGAR BAY SECTION TABS (All / Airframes / Weapons / Support)
  // ============================================================
  function getActiveHangarTab() {
    return activeHangarTab;
  }

  function setActiveHangarTab(tabKey = 'all') {
    activeHangarTab = tabKey;
    const _hangarTabButtons = queryAll('[data-hangar-tab]');
    const _hangarSectionMap = {
      airframes: getEl('hangarSectionAirframes'),
      weapons: getEl('hangarSectionWeapons'),
      support: getEl('hangarSectionSupport')
    };
    _hangarTabButtons.forEach((btn) => {
      const isAct = btn.getAttribute('data-hangar-tab') === tabKey;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
    Object.entries(_hangarSectionMap).forEach(([secKey, secEl]) => {
      if (!secEl) return;
      const show = tabKey === 'all' || tabKey === secKey;
      secEl.classList.toggle('hidden', !show);
    });
  }

  function bindHangarTabEvents() {
    if (hangarTabEventsBound) return;
    hangarTabEventsBound = true;
    const _hangarTabButtons = queryAll('[data-hangar-tab]');
    _hangarTabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        AudioFX.unlock();
        AudioFX.click();
        setActiveHangarTab(btn.getAttribute('data-hangar-tab') || 'all');
      });
    });
  }

  // ============================================================
  // HELMET PICKER & PILOT SELECTOR UI
  // ============================================================
  function getSelectedCustomHelmet() {
    return selectedCustomHelmet;
  }

  function setSelectedCustomHelmet(hk) {
    selectedCustomHelmet = hk;
    return selectedCustomHelmet;
  }

  function renderHelmetPicker() {
    const picker = getEl('customHelmetPicker');
    if (!picker) return;
    picker.innerHTML = '';
    ['maverick', 'iceman', 'viper', 'hollywood'].forEach(hk => {
      const active = hk === selectedCustomHelmet;
      const btn = createEl('button');
      btn.type = 'button';
      btn.className = `rounded-xl p-1.5 border flex flex-col items-center gap-1 transition cursor-pointer ${
        active ? 'bg-amber-500/25 border-amber-300 shadow-md' : 'bg-slate-900/90 border-slate-700 hover:border-sky-400'
      }`;
      btn.innerHTML = `<img src="${PORTRAIT_URLS[hk]}" alt="${hk}" class="w-12 h-12 object-contain" />`;
      btn.addEventListener('click', () => { selectedCustomHelmet = hk; renderHelmetPicker(); });
      picker.appendChild(btn);
    });
  }

  function renderPilotSelector() {
    const profileStore = getLiveProfileStore();
    const roster = getEl('pilotRosterCards');
    const summary = getEl('selectedPilotSummary');
    const cur = getSelectedPilotCfg();
    const curData = getSelectedPilotData();

    // Update Title Screen Active Pilot Badge
    const activeIcon = getEl('activePilotIcon');
    const activeName = getEl('activePilotName');
    const activeLvl  = getEl('activePilotLvl');
    const perkLine   = getEl('pilotPerkLine');
    if (activeIcon) activeIcon.src = PORTRAIT_URLS[cur.helmet] || PORTRAIT_URLS.maverick;
    if (activeName) activeName.textContent = cur.callsign;
    if (activeLvl)  activeLvl.textContent = `LV.${curData.level}`;
    const _curSpent = getPilotSpentTalentPoints(curData);
    const _curAvail = getPilotAvailableTalentPoints(curData);
    if (perkLine)   perkLine.textContent = `${cur.perk} • ${_curSpent} Ribbons${_curAvail > 0 ? ` (${_curAvail} PT READY!)` : ''}`;
    updateReadyRoomBadges();

    const createBtn = getEl('toggleCreatePilotBtn');
    const createBox = getEl('createPilotBox');
    const descEl = getEl('pilotSelectDesc');
    const swPilotBtn = getEl('switchPilotBtn');
    const l2Open = isLevel2Unlocked();
    if (createBtn) createBtn.classList.add('hidden');
    if (createBox) createBox.classList.add('hidden');
    if (swPilotBtn) swPilotBtn.classList.toggle('hidden', !l2Open);
    if (descEl) {
      descEl.textContent = l2Open
        ? 'Squadron Active: LTJG MAVERICK & rescued LT ICEMAN cleared for Indian Ocean & NASNI Coronado.'
        : 'Level 1 Deployment: LTJG MAVERICK assigned to VF-1.';
    }

    if (!roster) return;
    const visiblePilots = getVisiblePilots();
    roster.className = visiblePilots.length === 1
      ? 'grid grid-cols-1 max-w-[230px] mx-auto gap-2.5 mb-4'
      : 'grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4';
    roster.innerHTML = '';
    visiblePilots.forEach((pl) => {
      const active = pl.id === profileStore.selectedPilot;
      const pd = profileStore.profiles[pl.id] || defaultPilotRecord();
      const xpPct = Math.min(100, Math.round((pd.xp / Math.max(1, pd.xpNext)) * 100));
      const clears = Object.keys(pd.clearedMaps || {}).length;
      const card = createEl('button');
      card.type = 'button';
      card.className = `rounded-xl p-2.5 text-center border font-arcade transition cursor-pointer flex flex-col items-center ${
        active
          ? 'bg-sky-500/25 text-white border-amber-300 shadow-lg shadow-sky-500/20'
          : 'bg-slate-950/85 text-slate-300 border-slate-700 hover:border-sky-400'
      }`;
      card.innerHTML = `
        <div class="w-16 h-16 rounded-xl bg-slate-900/90 border border-slate-700/80 flex items-center justify-center mb-1.5 overflow-hidden">
          <img src="${PORTRAIT_URLS[pl.helmet] || PORTRAIT_URLS.maverick}" alt="${pl.callsign}" class="w-14 h-14 object-contain" />
        </div>
        <div class="text-[11px] font-black text-white truncate w-full">${pl.callsign}</div>
        <div class="text-[9px] text-amber-300 font-bold">LV.${pd.level} • ${pl.title}</div>
        <div class="text-[8px] text-slate-400 mt-0.5">${pd.credits} CR • ${clears}/6 CLEARS • ${getPilotAvailableTalentPoints(pd) > 0 ? `<span class="text-emerald-300 font-black">${getPilotAvailableTalentPoints(pd)} PT READY</span>` : `${getPilotSpentTalentPoints(pd)} RIBBONS`}</div>
        ${renderPilotRibbonRack(pl, pd, 'card')}
        <div class="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden mt-1.5">
          <div class="h-full bg-amber-400" style="width:${xpPct}%"></div>
        </div>
      `;
      card.addEventListener('click', () => {
        AudioFX.unlock();
        switchActivePilot(pl.id);
      });
      roster.appendChild(card);
    });
    if (summary) summary.textContent = `ACTIVE: ${cur.callsign} (LV.${curData.level}) • ${cur.perk}`;
    const cpb = getEl('confirmPilotBtn');
    if (cpb) cpb.textContent = (isLevel2Unlocked() && getOwnedAircraft().length > 1) ? 'CHOOSE AIRFRAME ▶' : 'REPORT TO CATAPULT 1 ▶';
  }

  // ============================================================
  // AIRCRAFT BAY UI (SPLASH / FLIGHT DECK / HANGAR SHOWCASE)
  // ============================================================
  function invalidateAircraftBayCache() {
    _acCacheKey = "";
    if (typeof invalidateAircraftCache === "function") invalidateAircraftCache();
  }

  function renderAircraftBayUI() {
    const profile = getLiveProfile();
    const profileStore = getLiveProfileStore();
    const owned = getOwnedAircraft();
    const curAc = getSelectedAircraftCfg();
    const curPl = getSelectedPilotCfg();
    const activeSyn = getPilotAircraftSynergy(curPl, curAc);
    _acCacheKey = `${curAc.id}|${curPl.id}|${owned.join(',')}|${profile ? profile.credits : 0}`;
    const roleLine = getEl('aircraftRoleLine');
    if (roleLine) {
      if (isDemoModeActive(profileStore)) {
        roleLine.textContent = owned.length >= AIRCRAFT.length
          ? `ALL ${AIRCRAFT.length}/${AIRCRAFT.length} DEMO AIRFRAMES UNLOCKED`
          : `${owned.length}/${AIRCRAFT.length} UNLOCKED • BUZZ TOWER FOR NEXT`;
      } else {
        roleLine.textContent = activeSyn ? `${activeSyn.name} (${curAc.short})` : `${curAc.name} • ${curAc.role}`;
      }
    }

    // 0. Splash Screen 3 Aircraft Select Cards!
    const splashCards = getEl('splashAircraftCards');
    const acPilotIcon = getEl('acPilotIcon');
    const acPilotLabel = getEl('acPilotLabel');
    const synStatus = getEl('splashSynergyStatus');
    if (acPilotIcon) acPilotIcon.src = PORTRAIT_URLS[curPl.helmet] || PORTRAIT_URLS.maverick;
    if (acPilotLabel) acPilotLabel.textContent = `${curPl.callsign} • ${profile.credits} CR`;
    if (synStatus) synStatus.textContent = activeSyn ? `${activeSyn.name}: ${activeSyn.desc}` : `${curAc.name} READY FOR LAUNCH`;

    const visibleAcs = getVisibleAircraft();
    if (splashCards) {
      splashCards.innerHTML = '';
      visibleAcs.forEach(ac => {
        const isOwned = owned.includes(ac.id);
        const active = ac.id === curAc.id;
        const canBuy = !isOwned && profile.credits >= ac.cost;
        const syn = getPilotAircraftSynergy(curPl, ac);
        const bm = getBallisticManeuver(ac.id);
        const card = createEl('div');
        card.className = `aircraft-showcase-card rounded-xl p-3.5 flex flex-col justify-between gap-2.5 ${active ? 'is-equipped' : ''}`;
        card.innerHTML = `
          <div>
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="font-arcade text-[10px] font-black tracking-wider ${ac.roleColor}">${ac.role}</span>
              ${syn ? `<span class="font-arcade text-[9px] px-2 py-0.5 rounded bg-amber-400/20 text-amber-200 border border-amber-400/50 font-black">★ SYNERGY</span>` : ''}
            </div>
            <div class="aircraft-bay-pad w-full h-24 rounded-lg flex items-center justify-center mb-2.5">
              <img src="${SPRITE_URLS[ac.sprite]}" alt="${ac.name}" class="w-20 h-20 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.65)] ${isOwned ? '' : 'opacity-45 grayscale'}" />
            </div>
            <div class="font-arcade text-sm font-black text-white tracking-wide">${ac.name}</div>
            <p class="text-[11px] text-slate-300 leading-snug mt-1">${ac.desc}</p>
            <div class="mt-2 px-2 py-1 rounded bg-slate-900/75 border border-slate-700/70 text-[10px] leading-snug">
              <span class="font-arcade font-black tracking-wider" style="color:${bm.color}">ALT-SWAP: ${bm.name}</span>
              <div class="text-slate-300 mt-0.5">${bm.shortDesc}</div>
            </div>
            ${syn ? `<div class="mt-2 text-[10px] font-arcade text-amber-300 font-bold leading-snug">${syn.name}: ${syn.desc}</div>` : ''}
          </div>
          <button type="button" class="w-full py-2 rounded-lg font-arcade text-[11px] font-black tracking-wider transition cursor-pointer ${
            active
              ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/60'
              : (isOwned
                  ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                  : (canBuy ? 'bg-amber-400 hover:bg-amber-300 text-slate-950' : 'bg-slate-800 text-slate-500 cursor-not-allowed'))
          }">${active ? '✓ SELECTED' : (isOwned ? 'FLY THIS JET' : `UNLOCK UNIVERSAL • ${ac.cost} CR`)}</button>
        `;
        const b = card.querySelector('button');
        b.addEventListener('click', () => {
          if (active) return;
          const curProfile = getLiveProfile();
          const curStore = getLiveProfileStore();
          if (isOwned) {
            curProfile.selectedAircraft = ac.id;
            saveProfile();
            AudioFX.planeSwap(true);
            renderAircraftBayUI();
          } else if (canBuy) {
            curProfile.credits -= ac.cost;
            curStore.ownedAircraft = [...owned, ac.id];
            curProfile.selectedAircraft = ac.id;
            saveProfile();
            AudioFX.levelUp();
            renderAircraftBayUI();
          }
        });
        splashCards.appendChild(card);
      });
    }

    // 1. Flight Deck Illuminated Aircraft Selector Cards
    const titleGrid = getEl('titleAircraftGrid');
    if (titleGrid) {
      const isSingleAc = visibleAcs.length === 1;
      titleGrid.className = isSingleAc
        ? 'grid grid-cols-1 gap-2'
        : (visibleAcs.length === 2 ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-1 sm:grid-cols-3 gap-2');
      titleGrid.innerHTML = '';
      visibleAcs.forEach(ac => {
        const isOwned = owned.includes(ac.id);
        const active = ac.id === curAc.id;
        const syn = getPilotAircraftSynergy(curPl, ac);
        const btn = createEl('button');
        btn.type = 'button';
        if (isSingleAc) {
          btn.className = `aircraft-showcase-card rounded-xl p-3.5 font-arcade text-left cursor-pointer flex items-center gap-4 ${active ? 'is-equipped' : ''}`;
          btn.innerHTML = `
            <div class="aircraft-bay-pad w-20 h-20 rounded-xl flex items-center justify-center shrink-0">
              <img src="${SPRITE_URLS[ac.sprite]}" alt="${ac.name}" class="w-16 h-16 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.7)] ${isOwned ? '' : 'opacity-45 grayscale'}" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2 flex-wrap">
                <div class="text-sm font-black text-white tracking-wide">${ac.name}</div>
                ${syn ? `<span class="text-[9px] px-2 py-0.5 rounded bg-amber-400/20 text-amber-200 border border-amber-400/50 font-black">${syn.name}</span>` : ''}
              </div>
              <div class="text-[10px] font-bold mt-0.5 ${isOwned ? ac.roleColor : 'text-amber-300'}">${isOwned ? ac.role : `LOCKED • ${ac.cost} CR`}</div>
              <p class="font-sans text-xs text-slate-300 leading-snug mt-1.5">${ac.desc}</p>
            </div>
          `;
        } else {
          btn.className = `aircraft-showcase-card rounded-xl p-2 font-arcade text-left cursor-pointer flex items-center gap-2.5 ${active ? 'is-equipped' : ''}`;
          btn.innerHTML = `
            <div class="aircraft-bay-pad w-12 h-12 rounded-lg flex items-center justify-center shrink-0">
              <img src="${SPRITE_URLS[ac.sprite]}" alt="${ac.short}" class="w-10 h-10 object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.65)] ${isOwned ? '' : 'opacity-45 grayscale'}" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="text-[11px] font-black text-white leading-tight">${ac.short}</div>
              <div class="text-[9px] font-bold mt-0.5 leading-tight ${isOwned ? ac.roleColor : 'text-amber-300'}">${isOwned ? ac.role : `LOCKED • ${ac.cost} CR`}</div>
            </div>
          `;
        }
        btn.addEventListener('click', () => {
          if (isOwned) {
            const curProfile = getLiveProfile();
            curProfile.selectedAircraft = ac.id;
            saveProfile();
            renderAircraftBayUI();
          } else {
            AudioFX.unlock();
            openHangar(null);
          }
        });
        titleGrid.appendChild(btn);
      });
    }

    // 2. Full Hangar Aircraft Showcase Bay Cards (Buy / Equip!)
    const hangarGrid = getEl('hangarAircraftGrid');
    if (hangarGrid) {
      hangarGrid.className = visibleAcs.length === 1
        ? 'grid grid-cols-1 sm:max-w-md gap-3'
        : 'grid grid-cols-1 md:grid-cols-3 gap-3';
      hangarGrid.innerHTML = '';
      visibleAcs.forEach(ac => {
        const isOwned = owned.includes(ac.id);
        const active = ac.id === curAc.id;
        const canBuy = !isOwned && profile.credits >= ac.cost;
        const syn = getPilotAircraftSynergy(curPl, ac);
        const card = createEl('div');
        card.className = `aircraft-showcase-card rounded-xl p-3.5 flex flex-col justify-between gap-3 ${active ? 'is-equipped' : ''}`;
        card.innerHTML = `
          <div class="flex items-start gap-3">
            <div class="aircraft-bay-pad w-16 h-16 rounded-xl flex items-center justify-center shrink-0">
              <img src="${SPRITE_URLS[ac.sprite]}" alt="${ac.name}" class="w-14 h-14 object-contain drop-shadow-[0_8px_10px_rgba(0,0,0,0.7)] ${isOwned ? '' : 'opacity-45 grayscale'}" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-1.5 flex-wrap">
                <div class="font-arcade text-xs font-black text-white">${ac.name}</div>
                ${syn ? `<span class="font-arcade text-[8px] px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 border border-amber-400/50 font-black">★ SYNERGY</span>` : ''}
              </div>
              <div class="font-arcade text-[10px] font-bold mt-0.5 ${ac.roleColor}">${ac.role}</div>
              <div class="text-[11px] text-slate-300 leading-snug mt-1">${ac.desc}</div>
            </div>
          </div>
          <button type="button" class="w-full py-2 rounded-lg font-arcade text-[11px] font-black tracking-wider transition cursor-pointer ${
            active
              ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/60'
              : (isOwned
                  ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                  : (canBuy ? 'bg-amber-400 hover:bg-amber-300 text-slate-950' : 'bg-slate-800 text-slate-500 cursor-not-allowed'))
          }">${active ? '✓ EQUIPPED' : (isOwned ? 'SELECT AIRFRAME' : `BUY AIRFRAME • ${ac.cost} CR`)}</button>
        `;
        const btn = card.querySelector('button');
        btn.addEventListener('click', () => {
          if (active) return;
          const curProfile = getLiveProfile();
          const curStore = getLiveProfileStore();
          if (isOwned) {
            curProfile.selectedAircraft = ac.id;
            saveProfile();
            AudioFX.planeSwap(true);
            renderAircraftBayUI();
          } else if (canBuy) {
            curProfile.credits -= ac.cost;
            curStore.ownedAircraft = [...owned, ac.id];
            curProfile.selectedAircraft = ac.id;
            saveProfile();
            AudioFX.levelUp();
            renderHangarUI();
          }
        });
        hangarGrid.appendChild(card);
      });
    }
  }

  // ============================================================
  // THEATER / MAP SELECTOR UI
  // ============================================================
  function renderMapSelector() {
    const profile = getLiveProfile();
    const profileStore = getLiveProfileStore();
    const panel = getEl('theaterSelectorPanel');
    if (panel) panel.classList.remove('hidden');
    const arcadeUnlocks = [
      true,
      isLevel2Unlocked(),
      isLevel3Unlocked() || isLevel6Unlocked()
    ];
    const validArcadeIdxs = ARCADE_MAPS.map((am) => am.mapIdx);
    let selectedMapIdx = getSelectedMapIdx();
    if (!validArcadeIdxs.includes(selectedMapIdx)) {
      selectedMapIdx = 0;
    }
    selectedMapIdx = clampSelectedMapIdx(selectedMapIdx, profileStore, getMaxUnlockedMapIdx());
    const selSlotIdx = ARCADE_MAPS.findIndex((am) => am.mapIdx === selectedMapIdx);
    if (selSlotIdx < 0 || !isTheaterUnlockedForPlayer(selSlotIdx, profileStore, arcadeUnlocks[selSlotIdx])) {
      selectedMapIdx = 0;
    }
    setSelectedMapIdx(selectedMapIdx);
    profile.currentCampaignIdx = selectedMapIdx;
    const grid = getEl('mapSelectorGrid');
    const desc = getEl('mapDescLine');
    if (!grid) return;
    grid.className = 'grid grid-cols-3 gap-2';
    grid.innerHTML = '';
    const demoOn = isDemoModeActive(profileStore);
    ARCADE_MAPS.forEach((am, slotIdx) => {
      const idx = am.mapIdx;
      const m = MAPS[idx] || MAPS[0];
      const allowed = isTheaterUnlockedForPlayer(slotIdx, profileStore, arcadeUnlocks[slotIdx]);
      const isSelected = allowed && idx === selectedMapIdx;
      const cleared = !!profile.clearedMaps[m.id];
      const btn = createEl('button');
      btn.type = 'button';
      btn.dataset.mapIdx = String(idx);
      btn.dataset.arcadeLevel = String(am.arcadeNum);
      if (!allowed) {
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
        btn.dataset.locked = 'true';
        btn.className = 'rounded-lg py-2 px-2 text-center border font-arcade text-[10px] font-black transition opacity-50 grayscale cursor-not-allowed select-none bg-slate-900/55 text-slate-300 border-slate-600/70';
        btn.innerHTML = `<div>LEVEL ${am.arcadeNum}</div><div class="text-[8.5px] text-slate-400 truncate">${demoOn ? 'COMING SOON' : 'LOCKED'}</div>`;
      } else {
        btn.disabled = false;
        btn.setAttribute('aria-disabled', 'false');
        btn.dataset.locked = 'false';
        btn.className = `rounded-lg py-2 px-2 text-center border font-arcade text-[10px] font-black transition cursor-pointer ${
          isSelected
            ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
            : 'bg-slate-900/90 text-sky-200 border-sky-400/50 hover:border-amber-300'
        }`;
        btn.innerHTML = `<div>${cleared ? '✓ ' : ''}LEVEL ${am.arcadeNum}</div><div class="text-[9px] opacity-90 truncate">${am.short}</div>`;
        btn.addEventListener('click', () => {
          const curStore = getLiveProfileStore();
          if (!isTheaterUnlockedForPlayer(slotIdx, curStore, arcadeUnlocks[slotIdx])) return;
          AudioFX.unlock();
          setSelectedMapIdx(idx);
          const curProfile = getLiveProfile();
          curProfile.currentCampaignIdx = idx;
          saveProfile();
          renderMapSelector();
          refreshRecordLine();
        });
      }
      grid.appendChild(btn);
    });
    if (desc) desc.textContent = getCurrentMap().name;
  }

  return {
    renderLeaderboardUI,
    openLeaderboard,
    closeLeaderboard,
    setLbActiveTab,
    getLbActiveTab,
    renderShadowboxUI,
    openShadowbox,
    closeShadowbox,
    bindShadowboxEvents,
    renderPitstopRecs,
    openFlightDeckPitstop,
    updateReadyRoomBadges,
    openReadyRoom,
    closeReadyRoomToTitle,
    renderNavyRibbonBar,
    renderPilotRibbonRack,
    renderReadyRoomUI,
    openHangar,
    renderWeaponTreesUI,
    renderHangarUI,
    setActiveHangarTab,
    getActiveHangarTab,
    bindHangarTabEvents,
    renderHelmetPicker,
    getSelectedCustomHelmet,
    setSelectedCustomHelmet,
    renderPilotSelector,
    renderAircraftBayUI,
    renderMapSelector,
    invalidateAircraftBayCache
  };
}
