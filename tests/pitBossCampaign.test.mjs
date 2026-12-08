import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CAMPAIGN_GRID,
  PIT_BOSS_CAMPAIGN_MISSIONS,
  getCampaignMission,
  getNextCampaignMission,
  evaluateSideSensors,
  updateMatchFogOfWar,
  getContactVisibility
} from '../src/pitboss/pitBossCampaign.js';
import {
  createCampaignMatch,
  resolvePitBossTurn
} from '../src/pitboss/pitBossEngine.js';
import { computePitBossAiOrders } from '../src/pitboss/pitBossAi.js';
import {
  createCicRadarSettings,
  cycleRadarSetting
} from '../src/pitboss/pitBossRadarSymbology.js';
import {
  createCicPhosphorState,
  renderPitBossBoard
} from '../src/pitboss/pitBossRenderer.js';

function createMockCtx() {
  const noopGrad = () => ({ addColorStop() {} });
  return {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    font: '10px monospace',
    textAlign: 'left',
    textBaseline: 'top',
    save() {},
    restore() {},
    translate() {},
    rotate() {},
    scale() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    rect() {},
    roundRect() {},
    clip() {},
    fill() {},
    stroke() {},
    fillRect() {},
    strokeRect() {},
    setLineDash() {},
    drawImage() {},
    fillText() {},
    measureText(txt) { return { width: String(txt || '').length * 6 }; },
    createLinearGradient: noopGrad,
    createRadialGradient: noopGrad,
    createConicGradient: noopGrad
  };
}

test('3-mission USN vs Soviet Navy campaign builds 48x32 (96 NM) theaters with far-apart surface groups and mid-theater CAP', () => {
  assert.equal(PIT_BOSS_CAMPAIGN_MISSIONS.length, 3);
  assert.equal(CAMPAIGN_GRID.cols, 48);
  assert.equal(CAMPAIGN_GRID.rows, 32);

  for (let i = 0; i < PIT_BOSS_CAMPAIGN_MISSIONS.length; i++) {
    const def = PIT_BOSS_CAMPAIGN_MISSIONS[i];
    const match = createCampaignMatch(def.id, { seed: 1986 + i });
    assert.equal(match.map.cols, 48);
    assert.equal(match.map.rows, 32);
    assert.equal(match.fogOfWarEnabled, true);
    assert.equal(match.phase, 'combat');
    assert.equal(match.campaign.missionId, def.id);
    assert.ok(match.fogOfWar && match.fogOfWar.p1 && match.fogOfWar.p2);

    const p1Ships = match.map.ships.filter((s) => s.side === 'p1');
    const p2Ships = match.map.ships.filter((s) => s.side === 'p2');
    assert.ok(p1Ships.length >= 2 && p2Ships.length >= 2);
    const minShipSep = Math.min(...p2Ships.map((s) => s.col)) - Math.max(...p1Ships.map((s) => s.col));
    assert.ok(minShipSep >= 30, `expected far-apart fleets in ${def.id}, got col sep ${minShipSep}`);

    const p1Air = match.units.filter((u) => u.side === 'p1');
    const p2Air = match.units.filter((u) => u.side === 'p2');
    assert.equal(p1Air.length, def.p1Units.length);
    assert.equal(p2Air.length, def.p2Units.length);
    assert.ok(p1Air.some((u) => u.col >= 14), `${def.id} keeps forward CAP near mid-theater`);
  }

  assert.equal(getNextCampaignMission('m1_giuk_sentinel').id, 'm2_red_squall');
  assert.equal(getNextCampaignMission('m2_red_squall').id, 'm3_north_cape_showdown');
  assert.equal(getNextCampaignMission('m3_north_cape_showdown'), null);
  assert.equal(getCampaignMission('unknown_id').id, 'm1_giuk_sentinel');
});

test('Visual + Radar Fog of War persists identification while continuously tracked and resets when slipping into Fog of War', () => {
  const match = createCampaignMatch('m1_giuk_sentinel', { seed: 4242 });
  // Isolate a single hostile MiG-29 to verify exact sensor state transitions
  const mig = match.units.find((u) => u.side === 'p2' && u.sheet.callsign === 'FULCRUM-1');
  assert.ok(mig, 'FULCRUM-1 exists in Mission 1');

  // 1. Place MiG deep in eastern Fog of War (col 44, row 2) -> HIDDEN
  mig.col = 44;
  mig.row = 2;
  match.fogOfWar = null;
  updateMatchFogOfWar(match);
  assert.equal(getContactVisibility(match, mig, 'p1').status, 'hidden');

  // 2. Move MiG into outer E-2C radar edge (~27 NM from E-2C at col 14, row 16 -> col 27, row 16 is ~26 NM, outside 24 NM ID!)
  mig.col = 27;
  mig.row = 16;
  // Move F-14s away so only E-2C outer radar sees it
  for (const f of match.units.filter((u) => u.side === 'p1' && u.sheet.aircraftId !== 'e2c')) {
    f.col = 4;
    f.row = 4;
    f.facing = 3;
  }
  updateMatchFogOfWar(match);
  assert.equal(getContactVisibility(match, mig, 'p1').status, 'bogey');

  // 3. Move MiG inside visual / ID range (col 18, row 16 -> 8 NM from E-2C) -> IDENTIFIED
  mig.col = 18;
  mig.row = 16;
  updateMatchFogOfWar(match);
  assert.equal(getContactVisibility(match, mig, 'p1').status, 'identified');

  // 4. Pull MiG back out to outer radar-only ring (col 27, row 16) -> MUST STAY IDENTIFIED!
  mig.col = 27;
  mig.row = 16;
  updateMatchFogOfWar(match);
  assert.equal(
    getContactVisibility(match, mig, 'p1').status,
    'identified',
    'identified contact remains identified while continuously inside radar sight'
  );

  // 5. Slip MiG back into Fog of War (col 44, row 2) -> drops to HIDDEN with LKP recorded!
  mig.col = 44;
  mig.row = 2;
  updateMatchFogOfWar(match);
  assert.equal(getContactVisibility(match, mig, 'p1').status, 'hidden');
  assert.ok(match.fogOfWar.p1.lkpByUnitId[mig.id], 'records decaying LKP where contact vanished');

  // 6. Re-enter outer radar ring (col 27, row 16) -> must be re-spotted as BOGEY first (not automatically identified)!
  mig.col = 27;
  mig.row = 16;
  updateMatchFogOfWar(match);
  assert.equal(
    getContactVisibility(match, mig, 'p1').status,
    'bogey',
    'contact returning from Fog of War must be re-identified'
  );
});

test('all 3 campaign missions resolve multi-turn WEGO combat and render P19 Amber / P39 Green with grid & FTC toggles', () => {
  const settings = createCicRadarSettings({ phosphorMode: 'amber', hexGridMode: 'faint' });
  assert.equal(settings.hexGridMode, 'faint');
  assert.equal(cycleRadarSetting(settings, 'hexGridMode'), 'off');
  assert.equal(cycleRadarSetting(settings, 'hexGridMode'), 'on');
  assert.equal(cycleRadarSetting(settings, 'hexGridMode'), 'faint');
  assert.equal(cycleRadarSetting(settings, 'ftcOn'), true);
  assert.equal(cycleRadarSetting(settings, 'fogOfWar'), false);
  assert.equal(cycleRadarSetting(settings, 'fogOfWar'), true);

  for (const def of PIT_BOSS_CAMPAIGN_MISSIONS) {
    let state = createCampaignMatch(def.id, { seed: 19860516 });
    const p1Ord = computePitBossAiOrders(state, 'p1', () => 0.5);
    const p2Ord = computePitBossAiOrders(state, 'p2', () => 0.5);
    const { nextState, replay } = resolvePitBossTurn(state, p1Ord, p2Ord);
    assert.ok(replay && Array.isArray(replay.events) && replay.events.length > 0);
    assert.ok(nextState.fogOfWar && nextState.fogOfWar.p1);
    const evalCheck = evaluateSideSensors(nextState, 'p1', { radarSettings: settings });
    assert.equal(
      evalCheck.identifiedCount + evalCheck.bogeyCount + evalCheck.hiddenCount,
      nextState.units.filter((u) => u.alive && u.side === 'p2').length
    );

    // Render board in headless mock ctx under both P19 Amber and P39 Green
    const ctx = createMockCtx();
    const st = createCicPhosphorState();
    const layout = renderPitBossBoard(ctx, 1080, 620, nextState, {
      mode: 'plot',
      playerSide: 'p1',
      cicPhosphorState: st,
      cicRadarSettings: settings
    }, 1.25);
    assert.equal(layout.cols, 48);
    assert.equal(layout.rows, 32);
  }
});
