import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_CIWS_LOCKOUT_TEXT,
  VERTREP_BOSS_COOLDOWN_SEC,
  VERTREP_NORMAL_COOLDOWN_SEC,
  getVertrepCooldownSec,
  enforcePlayerBossCiwsLockout
} from '../src/vfx/bossCiwsLockout.js';

test('boss CIWS lockout text and VERTREP cooldown durations match specification', () => {
  assert.equal(BOSS_CIWS_LOCKOUT_TEXT, "AH FUCK - I CAN'T BELIEVE YOU'VE DONE THIS");
  assert.equal(getVertrepCooldownSec(true), VERTREP_BOSS_COOLDOWN_SEC);
  assert.equal(getVertrepCooldownSec(false), VERTREP_NORMAL_COOLDOWN_SEC);
  assert.ok(VERTREP_BOSS_COOLDOWN_SEC >= 30, 'VERTREP boss fight cooldown should be decently long');
});

test('enforcePlayerBossCiwsLockout repels player cleanly outside Carrier and Escort CIWS bubbles', () => {
  const bubbles = [
    { x: 0, y: 0, r: 266, label: 'CARRIER' },
    { x: 860, y: -950, r: 185, label: 'USS BUNKER HILL' }
  ];

  // Player attempting to fly into Carrier CIWS bubble
  const pCarrier = { x: 100, y: 0, vx: -180, vy: 20 };
  const res1 = enforcePlayerBossCiwsLockout(pCarrier, bubbles, 14);
  assert.equal(res1.blocked, true);
  assert.equal(res1.bubble.label, 'CARRIER');
  assert.ok(Math.hypot(pCarrier.x, pCarrier.y) >= 280 - 0.01);
  assert.ok(pCarrier.vx > 0, 'inward velocity is reversed outward');

  // Player attempting to camp inside Escort Cruiser CIWS bubble
  const pEscort = { x: 860, y: -880, vx: 0, vy: -120 };
  const res2 = enforcePlayerBossCiwsLockout(pEscort, bubbles, 14);
  assert.equal(res2.blocked, true);
  assert.equal(res2.bubble.label, 'USS BUNKER HILL');
  assert.ok(Math.hypot(pEscort.x - 860, pEscort.y + 950) >= 199 - 0.01);
  assert.ok(pEscort.vy > 0, 'inward velocity toward escort center is reversed outward');

  // Player outside all bubbles (e.g. near VERTREP station at 368, -115) is untouched
  const pVertrep = { x: 368, y: -115, vx: 10, vy: -15 };
  const res3 = enforcePlayerBossCiwsLockout(pVertrep, bubbles, 14);
  assert.equal(res3.blocked, false);
  assert.equal(pVertrep.x, 368);
  assert.equal(pVertrep.y, -115);
});
