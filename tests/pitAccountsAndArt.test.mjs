import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHASE_CARD_BLUEPRINTS, instantiateBlueprintCard } from '../src/pit/chaseCards.js';
import { mintCardFromSortieSnapshot, resolveCardArtAssets } from '../src/pit/cardSchema.js';
import { sanitizePilotIdentity, validatePilotPassword, generateRandomCallsign, CALLSIGN_POOLS } from '../src/pit/pilotSanitizer.js';
import { createPitRoomServer } from '../server/pitServer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

test('All Pit card blueprints and minted cards resolve to existing sprite & portrait assets with unique Top Gun / Mythic aces', () => {
  const seenPrestigePortraits = new Set();
  const seenPrestigeNames = new Set();

  for (const bp of CHASE_CARD_BLUEPRINTS) {
    const card = instantiateBlueprintCard(bp, 'dust_roll');
    const art = resolveCardArtAssets(card);
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, art.aircraftSprite)), `Missing aircraft sprite: ${art.aircraftSprite}`);
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, art.portraitAsset)), `Missing portrait asset: ${art.portraitAsset}`);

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
  assert.ok(fs.existsSync(path.join(PUBLIC_DIR, mintedArt.portraitAsset)));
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
