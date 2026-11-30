// ============================================================
// GLOBAL UI BUTTON SOUND CLASSIFIER & DELEGATED AUDIO HOOK
// ============================================================
// Routes every UI button across menus, overlays, Hangar, Settings,
// Story Hub, and The Pit to either:
// - 'positive' (assets/UI_button_da.mp3)
// - 'negative' (assets/UI_button_nye.mp3)
// - 'none'     (in-flight combat / minigame controls with own SFX)

export const COMBAT_HUD_BUTTON_IDS = new Set([
  'altSwapBtn',
  'afterburnerBtn',
  'superBtn',
  'skyhookBtn',
  'pitMobileSwapBtn',
  'pitMobileFlareBtn',
  'pitMobileAbBtn',
  'pitCoffeeLeftBtn',
  'pitCoffeeRightBtn',
  'ninjaLeftBtn',
  'ninjaRightBtn',
  'ninjaBoostBtn'
]);

export const POSITIVE_BUTTON_IDS = new Set([
  'splashPlayBtn',
  'startBtn',
  'confirmPreflightBtn',
  'radioCommDismissBtn',
  'confirmPilotBtn',
  'confirmCreatePilotBtn',
  'toggleCreatePilotBtn',
  'confirmAircraftBtn',
  'selectStoryModeBtn',
  'selectArcadeModeBtn',
  'selectPitModeBtn',
  'launchFromHangarBtn',
  'readyRoomLaunchBtn',
  'pitstopResumeBtn',
  'resumeBtn',
  'restartBtn',
  'sellIntelBtn',
  'rerollUpgradeBtn',
  'mintBuzzCardBtn',
  'pitForgeSpinBtn',
  'pitLaunchAiDuelBtn',
  'pitJoinOnlineRoomBtn',
  'pitHostRoomBtn',
  'pitJoinRoomBtn',
  'pitOpenAuthBtn',
  'pitAuthSubmitBtn',
  'pitCoffeeStartBtn',
  'pitConfirmMintBtn',
  'pitMintRandomizeBtn',
  'pitMintOpenBinderBtn',
  'storyResultPrimaryBtn',
  'storyResultReplayBtn',
  'enableDevModeBtn',
  'devGrantLootBtn',
  'devGrantLvlBtn',
  'settingsExportSaveBtn',
  'settingsImportSaveBtn',
  'settingsFullscreenBtn'
]);

export const NEGATIVE_BUTTON_IDS = new Set([
  'pauseBtn',
  'quitDesktopBtn',
  'pauseQuitDesktopBtn',
  'settingsQuitDesktopBtn',
  'skipIntroBtn',
  'skipCutsceneBtn',
  'cancelCreatePilotBtn',
  'cancelResetBtn',
  'confirmResetBtn',
  'openResetConfirmBtn',
  'backToPilotSelectBtn',
  'pilotToDeckBtn',
  'pitBackToModesBtn',
  'storyBackToModesBtn',
  'arcadeSwitchModeBtn',
  'storyResultHubBtn',
  'pitSpecLeaveBtn',
  'pitSignOutBtn',
  'pitAuthCloseBtn',
  'pitCoffeeSkipRollBtn',
  'pitMintSkipRandomBtn',
  'pitMintCloseBtn',
  'pitArenaExitBtn',
  'minigameExitBtn',
  'closeReadyRoomBtn',
  'closeHangarBtn',
  'closeLeaderboardBtn',
  'closeShadowboxBtn',
  'closeDevModeGateBtn',
  'closeDevModeBtn',
  'disableDevModeBtn',
  'closeSettingsBtn',
  'restartFromPauseBtn',
  'dismissRotateBtn'
]);

const TOGGLE_BUTTON_IDS = new Set([
  'muteBtn',
  'settingsMuteToggleBtn',
  'settingsScanlinesToggleBtn',
  'settingsShakeToggleBtn',
  'settingsHapticsToggleBtn',
  'pauseManualAimToggleBtn',
  'autopilotBtn',
  'mobileGunPadToggleBtn'
]);

const NEGATIVE_ID_RE = /(close|cancel|back|exit|quit|skip|reset|delete|remove|clear|disable|signout|logout|dismiss|leave|abort|scrap|disenchant|dust|burn|decline|reject|revoke|unlink)/i;
const NEGATIVE_TEXT_RE = /(^\s*[✕✖×]\s*$|\b(close|back|cancel|exit|quit|skip|reset|wipe|delete|remove|clear|disable|sign out|log out|leave|abort|retreat|forfeit|surrender|decline|later|nevermind|scrap|disenchant|salvage|burn|locked|insufficient)\b|🔒)/i;
const TOGGLE_ON_RE = /\b(on|live|enabled|active)\b/i;
const TOGGLE_OFF_RE = /\b(off|muted|disabled)\b/i;

/**
 * Classifies a UI button element (or lightweight descriptor for unit testing)
 * into 'positive', 'negative', or 'none'.
 */
export function classifyUiButtonSound(el) {
  if (!el) return 'none';

  const explicit = el.dataset && typeof el.dataset.uiSound === 'string'
    ? el.dataset.uiSound.trim().toLowerCase()
    : (typeof el.getAttribute === 'function' ? (el.getAttribute('data-ui-sound') || '').trim().toLowerCase() : '');
  if (explicit === 'none' || explicit === 'off') return 'none';
  if (explicit === 'negative' || explicit === 'neg' || explicit === 'nye') return 'negative';
  if (explicit === 'positive' || explicit === 'pos' || explicit === 'da') return 'positive';

  if (el.disabled) return 'none';

  const id = typeof el.id === 'string' ? el.id.trim() : '';
  if (id && COMBAT_HUD_BUTTON_IDS.has(id)) return 'none';
  if (id && POSITIVE_BUTTON_IDS.has(id)) return 'positive';
  if (id && NEGATIVE_BUTTON_IDS.has(id)) return 'negative';

  const text = String(el.textContent || '').trim();
  const aria = typeof el.getAttribute === 'function' ? String(el.getAttribute('aria-label') || '').trim() : '';
  const className = typeof el.className === 'string' ? el.className : '';

  // Toggle buttons: turning OFF / MUTED plays negative; turning ON / LIVE plays positive
  if (id && TOGGLE_BUTTON_IDS.has(id)) {
    if (TOGGLE_OFF_RE.test(text) || TOGGLE_OFF_RE.test(aria)) return 'positive';
    if (TOGGLE_ON_RE.test(text) || TOGGLE_ON_RE.test(aria)) return 'negative';
    return 'positive';
  }

  // Danger-styled or explicitly locked buttons play negative
  if (/\bbtn-danger\b|\bis-locked\b/i.test(className)) return 'negative';

  if (id && NEGATIVE_ID_RE.test(id)) return 'negative';
  if (NEGATIVE_TEXT_RE.test(text) || NEGATIVE_TEXT_RE.test(aria)) return 'negative';

  return 'positive';
}

let _installedDoc = null;

/**
 * Installs a single capture-phase click listener on `document` so every UI
 * button (static or dynamically rendered) automatically plays the positive
 * or negative button sound, without double-firing alongside existing handlers.
 */
export function installGlobalUiButtonAudio(audioFX, rootDoc = (typeof document !== 'undefined' ? document : null)) {
  if (!audioFX || !rootDoc || typeof rootDoc.addEventListener !== 'function') return () => {};
  if (_installedDoc === rootDoc) return () => {};
  _installedDoc = rootDoc;

  const onCaptureClick = (ev) => {
    const rawTarget = ev && ev.target;
    if (!rawTarget || typeof rawTarget.closest !== 'function') return;
    const btn = rawTarget.closest('button, [role="button"], [data-ui-sound]');
    if (!btn) return;

    const kind = classifyUiButtonSound(btn);
    if (kind === 'none') return;

    // Never wake audio while already muted on mute-toggle unmute; bubble handler unmutes & clicks positively.
    const isMuteToggle = btn.id === 'muteBtn' || btn.id === 'settingsMuteToggleBtn';
    if (isMuteToggle && typeof audioFX.isMuted === 'function' && audioFX.isMuted()) {
      return;
    }

    if (typeof audioFX.unlock === 'function') audioFX.unlock();
    if (kind === 'negative' && typeof audioFX.clickNegative === 'function') {
      audioFX.clickNegative();
    } else if (typeof audioFX.clickPositive === 'function') {
      audioFX.clickPositive();
    } else if (typeof audioFX.click === 'function') {
      audioFX.click();
    }
  };

  rootDoc.addEventListener('click', onCaptureClick, true);
  return () => {
    rootDoc.removeEventListener('click', onCaptureClick, true);
    if (_installedDoc === rootDoc) _installedDoc = null;
  };
}
