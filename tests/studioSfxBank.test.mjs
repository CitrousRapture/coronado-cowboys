import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  STUDIO_SFX_MANIFEST,
  STUDIO_SFX_GROUPS,
  pickRoundRobinKey,
  createStudioSfxBank
} from '../src/audio/studioSfxBank.js';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

test('all 28 mastered studio SFX MP3s exist on disk and are non-empty', () => {
  const entries = Object.entries(STUDIO_SFX_MANIFEST);
  assert.equal(entries.length, 28);
  for (const [key, relUrl] of entries) {
    const absPath = path.join(PUBLIC_DIR, relUrl);
    assert.ok(fs.existsSync(absPath), `Missing studio SFX asset for ${key}: ${absPath}`);
    const stat = fs.statSync(absPath);
    assert.ok(stat.size > 4000, `Studio SFX asset too small for ${key}: ${stat.size} bytes`);
  }
});

test('every STUDIO_SFX_GROUPS member resolves to a valid manifest key', () => {
  for (const [group, keys] of Object.entries(STUDIO_SFX_GROUPS)) {
    assert.ok(keys.length >= 1, `Empty group ${group}`);
    for (const k of keys) {
      assert.ok(STUDIO_SFX_MANIFEST[k], `Group ${group} references unknown key ${k}`);
    }
  }
});

test('pickRoundRobinKey never repeats the same index consecutively on multi-variant groups', () => {
  const keys = STUDIO_SFX_GROUPS.vulcan;
  let prev = -1;
  for (let i = 0; i < 40; i++) {
    const picked = pickRoundRobinKey(keys, prev);
    assert.ok(picked.key && keys.includes(picked.key));
    if (prev >= 0) assert.notEqual(picked.idx, prev);
    prev = picked.idx;
  }
});

test('createStudioSfxBank gracefully returns false before audio buffers decode', () => {
  const bank = createStudioSfxBank({
    getContext: () => null,
    getOutNode: () => null,
    getReverbNode: () => null,
    isMuted: () => false
  });
  assert.equal(bank.playGroup('vulcan'), false);
  const st = bank.getStatus();
  assert.equal(st.total, 28);
  assert.equal(st.decoded, 0);
  assert.equal(st.ready, false);
});
