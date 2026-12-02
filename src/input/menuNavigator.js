// Spatial 2D controller navigation across all 21 Coronado Cowboys overlays.
// Applies .gp-focus cockpit focus ring, A confirm, B back/cancel, and LB/RB tab switching.

const OVERLAY_PRIORITY = [
  'resetConfirmOverlay',
  'settingsOverlay',
  'devModeOverlay',
  'pitMintOverlay',
  'splashOverlay',
  'storyIntroOverlay',
  'storyResultOverlay',
  'leaderboardOverlay',
  'shadowboxOverlay',
  'radioCommPopup',
  'upgradeOverlay',
  'relicChoiceOverlay',
  'pauseOverlay',
  'gameOverOverlay',
  'pitstopOverlay',
  'hangarOverlay',
  'readyRoomOverlay',
  'preflightOverlay',
  'pitHubOverlay',
  'storyHubOverlay',
  'aircraftSelectOverlay',
  'pilotSelectOverlay',
  'modeSelectOverlay',
  'titleOverlay'
];

const BACK_BUTTON_MAP = {
  resetConfirmOverlay: ['cancelResetBtn'],
  settingsOverlay: ['closeSettingsBtn'],
  devModeOverlay: ['closeDevModeBtn', 'closeDevModeGateBtn'],
  pitMintOverlay: ['pitMintCloseBtn'],
  pitHubOverlay: ['pitBackToModesBtn'],
  storyIntroOverlay: ['skipIntroBtn'],
  storyResultOverlay: ['storyResultHubBtn'],
  leaderboardOverlay: ['closeLeaderboardBtn'],
  shadowboxOverlay: ['closeShadowboxBtn'],
  radioCommPopup: ['radioCommDismissBtn'],
  pauseOverlay: ['resumeBtn'],
  pitstopOverlay: ['pitstopResumeBtn'],
  hangarOverlay: ['closeHangarBtn'],
  readyRoomOverlay: ['closeReadyRoomBtn'],
  storyHubOverlay: ['storyBackToModesBtn'],
  aircraftSelectOverlay: ['backToPilotSelectBtn'],
  pilotSelectOverlay: ['cancelCreatePilotBtn', 'pilotToDeckBtn'],
  titleOverlay: ['arcadeSwitchModeBtn']
};

function isOverlayVisible(el) {
  if (!el) return false;
  if (el.id === 'radioCommPopup') {
    return el.classList.contains('pointer-events-auto') && !el.classList.contains('opacity-0');
  }
  if (el.classList.contains('hidden')) return false;
  const style = typeof window !== 'undefined' ? window.getComputedStyle(el) : null;
  if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
  return true;
}

function isFocusableVisible(el) {
  if (!el || el.disabled) return false;
  if (el.classList && el.classList.contains('hidden')) return false;
  const rect = el.getBoundingClientRect();
  if (!rect || rect.width < 2 || rect.height < 2) return false;
  const style = typeof window !== 'undefined' ? window.getComputedStyle(el) : null;
  if (style && (style.display === 'none' || style.visibility === 'hidden' || style.pointerEvents === 'none')) {
    return false;
  }
  return true;
}

export function createMenuNavigator({ onFocusChange = null } = {}) {
  let focusedEl = null;
  let lastOverlayId = null;

  function findTopOverlay() {
    if (typeof document === 'undefined') return null;
    for (let i = 0; i < OVERLAY_PRIORITY.length; i++) {
      const el = document.getElementById(OVERLAY_PRIORITY[i]);
      if (isOverlayVisible(el)) return el;
    }
    return null;
  }

  function getFocusableList(overlay) {
    if (!overlay) return [];
    const nodes = overlay.querySelectorAll('button:not(:disabled), input[type="checkbox"]:not(:disabled), input[type="range"]:not(:disabled), select:not(:disabled), [role="button"]');
    const out = [];
    for (let i = 0; i < nodes.length; i++) {
      if (isFocusableVisible(nodes[i])) out.push(nodes[i]);
    }
    return out;
  }

  function clearFocus() {
    if (focusedEl && focusedEl.classList) {
      focusedEl.classList.remove('gp-focus');
    }
    focusedEl = null;
  }

  function setFocus(el) {
    if (focusedEl === el) return;
    if (focusedEl && focusedEl.classList) {
      focusedEl.classList.remove('gp-focus');
    }
    focusedEl = el || null;
    if (focusedEl && focusedEl.classList) {
      focusedEl.classList.add('gp-focus');
      try {
        focusedEl.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      } catch (_) {
        try { focusedEl.scrollIntoView({ block: 'nearest' }); } catch (__) {}
      }
      if (typeof onFocusChange === 'function') onFocusChange(focusedEl);
    }
  }

  function moveSpatial(list, dir) {
    if (!list.length) return;
    const curIdx = list.indexOf(focusedEl);
    if (curIdx < 0) {
      setFocus(list[0]);
      return;
    }

    const curRect = focusedEl.getBoundingClientRect();
    const cx = curRect.left + curRect.width * 0.5;
    const cy = curRect.top + curRect.height * 0.5;

    let best = null;
    let bestScore = Infinity;

    for (let i = 0; i < list.length; i++) {
      if (i === curIdx) continue;
      const cand = list[i];
      const r = cand.getBoundingClientRect();
      const tx = r.left + r.width * 0.5;
      const ty = r.top + r.height * 0.5;
      const dx = tx - cx;
      const dy = ty - cy;

      let primary = 0;
      let secondary = 0;
      if (dir === 'up') {
        if (dy >= -4) continue;
        primary = -dy;
        secondary = Math.abs(dx);
      } else if (dir === 'down') {
        if (dy <= 4) continue;
        primary = dy;
        secondary = Math.abs(dx);
      } else if (dir === 'left') {
        if (dx >= -4) continue;
        primary = -dx;
        secondary = Math.abs(dy);
      } else if (dir === 'right') {
        if (dx <= 4) continue;
        primary = dx;
        secondary = Math.abs(dy);
      }

      const score = primary + secondary * 2.35;
      if (score < bestScore) {
        bestScore = score;
        best = cand;
      }
    }

    if (best) {
      setFocus(best);
      return;
    }

    // Wrap cleanly along DOM order when at boundary
    const delta = (dir === 'up' || dir === 'left') ? -1 : 1;
    const nextIdx = (curIdx + delta + list.length) % list.length;
    setFocus(list[nextIdx]);
  }

  function handleTabs(overlay, dir) {
    if (!overlay) return false;
    if (overlay.id === 'leaderboardOverlay') {
      const tabs = [document.getElementById('lbTabAllBtn'), document.getElementById('lbTabMineBtn')].filter(isFocusableVisible);
      if (tabs.length >= 2) {
        const activeIdx = tabs.findIndex((b) => b.classList.contains('bg-amber-400'));
        const nextIdx = (activeIdx < 0 ? 0 : (activeIdx + dir + tabs.length) % tabs.length);
        tabs[nextIdx].click();
        setFocus(tabs[nextIdx]);
        return true;
      }
    }
    const hangarTabs = Array.from(overlay.querySelectorAll('[data-hangar-tab]')).filter(isFocusableVisible);
    if (hangarTabs.length > 1) {
      const activeIdx = hangarTabs.findIndex((b) => b.classList.contains('is-active'));
      const nextIdx = (activeIdx < 0 ? 0 : (activeIdx + dir + hangarTabs.length) % hangarTabs.length);
      hangarTabs[nextIdx].click();
      setFocus(hangarTabs[nextIdx]);
      return true;
    }
    const schemeBtns = Array.from(overlay.querySelectorAll('[data-control-scheme]')).filter(isFocusableVisible);
    if (schemeBtns.length > 1) {
      const activeIdx = schemeBtns.findIndex((b) => b.classList.contains('is-active'));
      const nextIdx = (activeIdx < 0 ? 0 : (activeIdx + dir + schemeBtns.length) % schemeBtns.length);
      schemeBtns[nextIdx].click();
      setFocus(schemeBtns[nextIdx]);
      return true;
    }
    return false;
  }

  function triggerBack(overlay) {
    if (!overlay) return false;
    const ids = BACK_BUTTON_MAP[overlay.id] || [];
    for (let i = 0; i < ids.length; i++) {
      const btn = document.getElementById(ids[i]);
      if (isFocusableVisible(btn)) {
        btn.click();
        return true;
      }
    }
    return false;
  }

  function nudgeRangeInput(el, dir) {
    if (!el || el.tagName !== 'INPUT' || el.type !== 'range') return false;
    const min = Number(el.min || 0);
    const max = Number(el.max || 100);
    const step = Number(el.step || 5);
    const cur = Number(el.value || 0);
    const next = Math.max(min, Math.min(max, cur + dir * step));
    if (next !== cur) {
      el.value = String(next);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
    return true;
  }

  function update(gamepadFrame, stateMode) {
    const overlay = findTopOverlay();
    if (!overlay) {
      lastOverlayId = null;
      if (focusedEl) clearFocus();
      return false;
    }

    if (!gamepadFrame || !gamepadFrame.connected) return false;

    const p = gamepadFrame.pressed || {};
    const hasNavInput = Boolean(
      p.navUp || p.navDown || p.navLeft || p.navRight ||
      p.confirm || p.back || p.tabLeft || p.tabRight || p.pause
    );

    // Special cinematic intro skip
    if (overlay.id === 'storyIntroOverlay') {
      if (p.confirm || p.back || p.pause) {
        const skip = document.getElementById('skipIntroBtn');
        if (skip) skip.click();
        return true;
      }
      return false;
    }

    // Pressing Start/Pause on title screen launches immediately
    if (overlay.id === 'splashOverlay' && p.pause) {
      const playBtn = document.getElementById('splashPlayBtn');
      if (playBtn) playBtn.click();
      return true;
    }

    const focusables = getFocusableList(overlay);
    if (overlay.id !== lastOverlayId) {
      lastOverlayId = overlay.id;
      clearFocus();
    }

    if (focusedEl && !focusables.includes(focusedEl)) {
      clearFocus();
    }

    // Automatically focus first primary CTA when navigating with gamepad
    if (!focusedEl && focusables.length && (hasNavInput || gamepadFrame.anyActivity)) {
      const preferred =
        overlay.querySelector('.btn-catapult:not(:disabled)') ||
        focusables[0];
      setFocus(isFocusableVisible(preferred) ? preferred : focusables[0]);
    }

    if (!hasNavInput) return false;

    if (p.navUp) moveSpatial(focusables, 'up');
    else if (p.navDown) moveSpatial(focusables, 'down');
    else if (p.navLeft) {
      if (!nudgeRangeInput(focusedEl, -1)) moveSpatial(focusables, 'left');
    } else if (p.navRight) {
      if (!nudgeRangeInput(focusedEl, 1)) moveSpatial(focusables, 'right');
    }

    if (p.tabLeft) handleTabs(overlay, -1);
    else if (p.tabRight) handleTabs(overlay, 1);

    if (p.confirm) {
      if (!focusedEl && focusables.length) setFocus(focusables[0]);
      if (focusedEl && isFocusableVisible(focusedEl)) {
        focusedEl.click();
        return true;
      }
    }

    if (p.back) {
      if (stateMode === 'paused' || overlay.id !== 'upgradeOverlay') {
        if (triggerBack(overlay)) return true;
      }
    }

    return true;
  }

  return {
    update,
    clearFocus,
    getFocusedElement: () => focusedEl
  };
}
