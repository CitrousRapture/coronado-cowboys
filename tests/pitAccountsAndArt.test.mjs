import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHASE_CARD_BLUEPRINTS, instantiateBlueprintCard } from '../src/pit/chaseCards.js';
import {
  PIT_TIER_ORDER,
  PIT_TIER_TEXTURES,
  PIT_CARD_BACKDROPS,
  PIT_BINDER_ASSETS,
  PIT_UI_ASSETS,
  PIT_CARD_BACK_ASSET,
  mintCardFromSortieSnapshot,
  resolveCardArtAssets
} from '../src/pit/cardSchema.js';
import { MINT_PORTRAIT_CHOICES } from '../src/pit/mintCeremony.js';
import { PIT_BOSS_UI_ASSETS, PIT_BOSS_CAMPAIGN_MISSIONS } from '../src/pitboss/pitBossCampaign.js';
import { WAR_TABLE_ASSETS } from '../src/pitboss/pitBossWarTableMath.js';
import { sanitizePilotIdentity, validatePilotPassword, generateRandomCallsign, CALLSIGN_POOLS } from '../src/pit/pilotSanitizer.js';
import { createPitRoomServer } from '../server/pitServer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

test('All Pit card blueprints and minted cards resolve to existing sprite, portrait, tier texture, backdrop & card-back assets', () => {
  const seenPrestigePortraits = new Set();
  const seenPrestigeNames = new Set();

  for (const bp of CHASE_CARD_BLUEPRINTS) {
    const card = instantiateBlueprintCard(bp, 'dust_roll');
    const art = resolveCardArtAssets(card);
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, art.aircraftSprite)), `Missing aircraft sprite: ${art.aircraftSprite}`);
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, art.portraitAsset)), `Missing portrait asset: ${art.portraitAsset}`);
    assert.equal(art.tierTexture, PIT_TIER_TEXTURES[bp.rarity]);
    assert.equal(art.backdropAsset, PIT_CARD_BACKDROPS[bp.rarity]);
    assert.equal(art.cardBackAsset, PIT_CARD_BACK_ASSET);

    if (bp.rarity === 'topgun' || bp.rarity === 'mythic') {
      assert.ok(bp.pilotName && bp.pilotName.length >= 6, `Prestige card ${bp.templateId} needs unique pilotName`);
      assert.equal(seenPrestigePortraits.has(art.portraitAsset), false, `Duplicate prestige portrait: ${art.portraitAsset}`);
      assert.equal(seenPrestigeNames.has(bp.pilotName), false, `Duplicate prestige pilotName: ${bp.pilotName}`);
      seenPrestigePortraits.add(art.portraitAsset);
      seenPrestigeNames.add(bp.pilotName);
    }
  }
  assert.ok(seenPrestigePortraits.size >= 5, 'Expected at least 2 Top Gun + 3 Mythic unique portraits');

  // Minted card uses custom pilot displayName + rookie placeholder portrait
  const minted = mintCardFromSortieSnapshot(
    { aircraftId: 'f14', aircraftName: 'F-14A Tomcat', level: 8, kills: 42 },
    'NIGHTHAWK',
    { displayName: 'Alex Mercer', callsign: 'ALEX', portraitAsset: 'assets/pit_portrait_rookie.png' }
  );
  const mintedArt = resolveCardArtAssets(minted);
  assert.equal(minted.pilotName, 'Alex Mercer');
  assert.equal(mintedArt.portraitAsset, 'assets/pit_portrait_rookie.png');
  assert.equal(mintedArt.cardBackAsset, PIT_CARD_BACK_ASSET);
  assert.ok(fs.existsSync(path.join(PUBLIC_DIR, mintedArt.portraitAsset)));

  // Tier-distinct fallback portraits when no explicit pilotId or portraitAsset is set
  assert.equal(resolveCardArtAssets({ rarity: 'trash' }).portraitAsset, 'assets/pit/portrait_boneyard_scrapper.png');
  assert.equal(resolveCardArtAssets({ rarity: 'milspec' }).portraitAsset, 'assets/pit/portrait_milspec_vet.png');
  assert.equal(resolveCardArtAssets({ rarity: 'classified' }).portraitAsset, 'assets/pit/portrait_classified_wso.png');
  assert.equal(resolveCardArtAssets({ rarity: 'classified', pilotId: 'nightops_ace' }).portraitAsset, 'assets/pit/portrait_nightops_ace.png');
});

test('All bespoke Pit tier plates, backdrops, binder hardware, card back, and 10 painted portraits exist on disk', () => {
  assert.equal(MINT_PORTRAIT_CHOICES.length, 10, 'Expected 10 selectable painted portraits');
  const portraitIds = new Set(MINT_PORTRAIT_CHOICES.map((p) => p.id));
  for (const reqId of ['rookie', 'callahan', 'reyes', 'phantom', 'valkyrie', 'specter', 'scrapper', 'milspec_vet', 'classified_wso', 'nightops_ace']) {
    assert.ok(portraitIds.has(reqId), `Missing portrait choice id: ${reqId}`);
  }
  for (const p of MINT_PORTRAIT_CHOICES) {
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, p.asset)), `Missing painted portrait file: ${p.asset}`);
  }
  for (const tierId of PIT_TIER_ORDER) {
    assert.ok(PIT_TIER_TEXTURES[tierId], `Missing tier texture entry for ${tierId}`);
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, PIT_TIER_TEXTURES[tierId])), `Missing tier texture file: ${PIT_TIER_TEXTURES[tierId]}`);
    assert.ok(PIT_CARD_BACKDROPS[tierId], `Missing backdrop entry for ${tierId}`);
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, PIT_CARD_BACKDROPS[tierId])), `Missing backdrop file: ${PIT_CARD_BACKDROPS[tierId]}`);
  }
  for (const [key, relPath] of Object.entries(PIT_BINDER_ASSETS)) {
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, relPath)), `Missing binder asset (${key}): ${relPath}`);
  }
  for (const [key, relPath] of Object.entries(PIT_UI_ASSETS)) {
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, relPath)), `Missing Pit UI asset (${key}): ${relPath}`);
  }
  for (const [key, relPath] of Object.entries(PIT_BOSS_UI_ASSETS)) {
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, relPath)), `Missing Pit Boss UI asset (${key}): ${relPath}`);
  }
  for (const [key, relPath] of Object.entries(WAR_TABLE_ASSETS)) {
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, relPath)), `Missing War Table 3D asset (${key}): ${relPath}`);
  }
  for (const mission of PIT_BOSS_CAMPAIGN_MISSIONS) {
    assert.ok(mission.artAsset, `Mission ${mission.code} missing artAsset`);
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, mission.artAsset)), `Missing mission artAsset (${mission.code}): ${mission.artAsset}`);
  }
  assert.ok(fs.existsSync(path.join(PUBLIC_DIR, PIT_CARD_BACK_ASSET)), `Missing card back asset: ${PIT_CARD_BACK_ASSET}`);
});

test('Pilot identity sanitizer strips unsafe characters and generates serious, funny, and random callsigns', () => {
  const ok = sanitizePilotIdentity('  <Pete>  ', ' Mitchell" ');
  assert.equal(ok.ok, true);
  assert.equal(ok.firstName, 'Pete');
  assert.equal(ok.lastName, 'Mitchell');
  assert.equal(ok.displayName, 'Pete Mitchell');
  assert.equal(ok.handleKey, 'pete_mitchell');

  const single = sanitizePilotIdentity('Iceman', '');
  assert.equal(single.ok, true);
  assert.equal(single.displayName, 'Iceman');

  const serious = generateRandomCallsign('serious', { rng: () => 0.1 });
  const funny = generateRandomCallsign('funny', { rng: () => 0.2 });
  const rand = generateRandomCallsign('random', { rng: () => 0.3 });
  assert.ok(CALLSIGN_POOLS.serious.includes(serious));
  assert.ok(CALLSIGN_POOLS.funny.includes(funny));
  assert.equal(sanitizePilotIdentity(rand, '').ok, true);

  assert.equal(sanitizePilotIdentity('A', '').ok, false);
  assert.equal(validatePilotPassword('123').ok, false);
  assert.equal(validatePilotPassword('topgun86').ok, true);
});

test('Pit Server HTTP API supports pilot registration, scrypt login, cloud binder sync, and public roster', async () => {
  const srv = createPitRoomServer({ port: 0, host: '127.0.0.1', secret: 'test_pit_secret_123' });
  const { port } = await srv.listen();
  const base = `http://127.0.0.1:${port}`;

  try {
    // 1. Health includes storage backend
    const health = await (await fetch(`${base}/health`)).json();
    assert.equal(health.ok, true);
    assert.equal(health.storage, 'memory');

    // 2. Register pilot
    const regResp = await fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName: 'Casey', lastName: 'Vance', password: 'jetfuel86' })
    });
    assert.equal(regResp.status, 201);
    const reg = await regResp.json();
    assert.equal(reg.ok, true);
    assert.equal(reg.pilot.displayName, 'Casey Vance');
    assert.ok(reg.token && reg.vault && Array.isArray(reg.vault.cards));

    // 3. Duplicate registration rejected with 409
    const dupResp = await fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName: 'casey', lastName: 'VANCE', password: 'otherpassword' })
    });
    assert.equal(dupResp.status, 409);

    // 4. Wrong password rejected with 401
    const badLogin = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName: 'Casey', lastName: 'Vance', password: 'wrong' })
    });
    assert.equal(badLogin.status, 401);

    // 5. Save updated binder vault to server
    const updatedVault = { ...reg.vault, cardDust: 777 };
    const putResp = await fetch(`${base}/api/vault`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg.token}`
      },
      body: JSON.stringify({ vault: updatedVault })
    });
    assert.equal(putResp.status, 200);
    const saved = await putResp.json();
    assert.equal(saved.ok, true);
    assert.equal(saved.version, 2);

    // 6. Login again and confirm updated binder persisted
    const loginResp = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName: 'Casey', lastName: 'Vance', password: 'jetfuel86' })
    });
    assert.equal(loginResp.status, 200);
    const logged = await loginResp.json();
    assert.equal(logged.vault.cardDust, 777);

    // 7. Public roster lists pilot without leaking password hash
    const rosterJson = await (await fetch(`${base}/api/roster`)).json();
    assert.equal(rosterJson.ok, true);
    assert.equal(rosterJson.roster.length, 1);
    assert.equal(rosterJson.roster[0].displayName, 'Casey Vance');
    assert.equal('password_hash' in rosterJson.roster[0], false);
  } finally {
    await srv.close();
  }
});
