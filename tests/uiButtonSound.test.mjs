import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyUiButtonSound,
  installGlobalUiButtonAudio
} from '../src/audio/uiButtonSound.js';

function makeBtn({ id = '', textContent = '', className = '', dataset = {}, disabled = false, ariaLabel = '' } = {}) {
  return {
    id,
    textContent,
    className,
    dataset,
    disabled,
    getAttribute(name) {
      if (name === 'data-ui-sound') return dataset.uiSound || null;
      if (name === 'aria-label') return ariaLabel || null;
      return null;
    },
    closest() {
      return this;
    }
  };
}

test('classifyUiButtonSound routes affirmative/forward UI actions to positive and back/close/cancel/skip/destructive/locked actions to negative', () => {
  // Positive buttons
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'selectArcadeModeBtn', textContent: 'ARCADE MODE' })), 'positive');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'startBtn', textContent: 'LAUNCH SORTIE' })), 'positive');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'radioCommDismissBtn', textContent: 'ROGER THAT ▶' })), 'positive');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'openHangarTitleBtn', textContent: 'HANGAR' })), 'positive');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'pitConfirmMintBtn', textContent: 'MINT CARD' })), 'positive');
  assert.equal(classifyUiButtonSound(makeBtn({ textContent: 'EQUIP F-14A' })), 'positive');

  // Negative buttons
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'closeHangarBtn', textContent: 'BACK' })), 'negative');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'closeSettingsBtn', textContent: 'DONE' })), 'negative');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'cancelResetBtn', textContent: 'CANCEL' })), 'negative');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'confirmResetBtn', className: 'btn-danger', textContent: 'RESET SAVE' })), 'negative');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'skipCutsceneBtn', textContent: 'SKIP' })), 'negative');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'pitCoffeeSkipRollBtn', textContent: 'SKIP & ROLL GRADE' })), 'negative');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'pitSignOutBtn', textContent: 'SIGN OUT' })), 'negative');
  assert.equal(classifyUiButtonSound(makeBtn({ textContent: '✕' })), 'negative');
  assert.equal(classifyUiButtonSound(makeBtn({ textContent: '🔒 LOCKED (CLEAR Z1)' })), 'negative');
  assert.equal(classifyUiButtonSound(makeBtn({ textContent: 'SCRAP FOR 40 DUST' })), 'negative');
  assert.equal(classifyUiButtonSound(makeBtn({ className: 'btn-danger', textContent: 'PURGE' })), 'negative');
});

test('classifyUiButtonSound excludes in-flight combat controls, handles ON/OFF toggles, and honors data-ui-sound overrides', () => {
  // In-flight combat & minigame controls should not trigger UI menu click sounds
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'afterburnerBtn', textContent: 'BURNER' })), 'none');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'altSwapBtn', textContent: 'ANGELS 20' })), 'none');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'superBtn', textContent: 'INVERTED' })), 'none');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'pitMobileFlareBtn', textContent: 'FLARE' })), 'none');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'pitCoffeeLeftBtn', textContent: '◀ TILT' })), 'none');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'ninjaBoostBtn', textContent: 'BOOST' })), 'none');

  // Toggle buttons play negative when turning OFF and positive when turning ON
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'settingsScanlinesToggleBtn', textContent: 'ON' })), 'negative');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'settingsScanlinesToggleBtn', textContent: 'OFF' })), 'positive');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'settingsMuteToggleBtn', textContent: 'LIVE' })), 'negative');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'settingsMuteToggleBtn', textContent: 'MUTED' })), 'positive');

  // Explicit dataset overrides win over everything
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'closeHangarBtn', dataset: { uiSound: 'positive' } })), 'positive');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'startBtn', dataset: { uiSound: 'negative' } })), 'negative');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'startBtn', dataset: { uiSound: 'none' } })), 'none');
  assert.equal(classifyUiButtonSound(makeBtn({ id: 'startBtn', disabled: true })), 'none');
});

test('installGlobalUiButtonAudio routes capture-phase clicks to clickPositive and clickNegative cleanly', () => {
  let captureListener = null;
  const fakeDoc = {
    addEventListener(type, fn, capture) {
      if (type === 'click' && capture === true) captureListener = fn;
    },
    removeEventListener(type, fn, capture) {
      if (type === 'click' && capture === true && captureListener === fn) captureListener = null;
    }
  };

  const calls = [];
  const fakeAudio = {
    muted: false,
    isMuted() { return this.muted; },
    unlock() { calls.push('unlock'); },
    clickPositive() { calls.push('positive'); },
    clickNegative() { calls.push('negative'); }
  };

  const uninstall = installGlobalUiButtonAudio(fakeAudio, fakeDoc);
  assert.equal(typeof captureListener, 'function');

  // Positive button click
  captureListener({ target: makeBtn({ id: 'selectArcadeModeBtn', textContent: 'ARCADE MODE' }) });
  assert.deepEqual(calls, ['unlock', 'positive']);

  // Negative button click
  calls.length = 0;
  captureListener({ target: makeBtn({ id: 'closeSettingsBtn', textContent: 'CLOSE' }) });
  assert.deepEqual(calls, ['unlock', 'negative']);

  // Combat HUD button click -> ignored
  calls.length = 0;
  captureListener({ target: makeBtn({ id: 'afterburnerBtn', textContent: 'BURNER' }) });
  assert.deepEqual(calls, []);

  // Unmuting while muted defers to bubble handler so it plays after unmuting
  calls.length = 0;
  fakeAudio.muted = true;
  captureListener({ target: makeBtn({ id: 'settingsMuteToggleBtn', textContent: 'MUTED' }) });
  assert.deepEqual(calls, []);

  uninstall();
  assert.equal(captureListener, null);
});
