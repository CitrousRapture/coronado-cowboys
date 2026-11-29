// Coronado Cowboys - Optional Steamworks Bridge (steamworks.js + local userData fallback)
// Loads steamworks.js when present and Steam is running; otherwise persists cloud files
// and achievements cleanly inside the app's local userData folder so desktop builds never crash.

const fs = require('node:fs');
const path = require('node:path');

function sanitizeFilename(name) {
  return String(name || 'save.json').replace(/[^a-zA-Z0-9._-]/g, '_');
}

function createSteamworksBridge({ appId = 480, fallbackDir = null, loader = null } = {}) {
  let client = null;
  let mode = 'fallback';
  const localDir = fallbackDir || path.join(process.cwd(), '.coronado-cloud');
  const achFile = path.join(localDir, '_achievements.json');

  const tryLoad = loader || (() => {
    // Optional dependency: installed only when packaging for Steam
    // eslint-disable-next-line global-require
    return require('steamworks.js');
  });

  try {
    const sw = tryLoad();
    if (sw && typeof sw.init === 'function') {
      client = sw.init(Number(appId) || 480);
      mode = 'steamworks';
    }
  } catch (_) {
    client = null;
    mode = 'fallback';
  }

  function ensureLocalDir() {
    fs.mkdirSync(localDir, { recursive: true });
  }

  function readLocalAchievements() {
    try {
      if (!fs.existsSync(achFile)) return {};
      const parsed = JSON.parse(fs.readFileSync(achFile, 'utf8'));
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function writeLocalAchievements(map) {
    try {
      ensureLocalDir();
      fs.writeFileSync(achFile, JSON.stringify(map, null, 2), 'utf8');
    } catch (_) {}
  }

  function readFile(name) {
    const safe = sanitizeFilename(name);
    if (client && client.cloud && typeof client.cloud.readFile === 'function') {
      try {
        if (typeof client.cloud.fileExists === 'function' && !client.cloud.fileExists(safe)) {
          return null;
        }
        return client.cloud.readFile(safe);
      } catch (_) {}
    }
    try {
      const target = path.join(localDir, safe);
      if (!fs.existsSync(target)) return null;
      return fs.readFileSync(target, 'utf8');
    } catch (_) {
      return null;
    }
  }

  function writeFile(name, content) {
    const safe = sanitizeFilename(name);
    const data = String(content ?? '');
    if (client && client.cloud && typeof client.cloud.writeFile === 'function') {
      try {
        return Boolean(client.cloud.writeFile(safe, data));
      } catch (_) {}
    }
    try {
      ensureLocalDir();
      fs.writeFileSync(path.join(localDir, safe), data, 'utf8');
      return true;
    } catch (_) {
      return false;
    }
  }

  function deleteFile(name) {
    const safe = sanitizeFilename(name);
    if (client && client.cloud && typeof client.cloud.deleteFile === 'function') {
      try {
        return Boolean(client.cloud.deleteFile(safe));
      } catch (_) {}
    }
    try {
      const target = path.join(localDir, safe);
      if (fs.existsSync(target)) fs.unlinkSync(target);
      return true;
    } catch (_) {
      return false;
    }
  }

  function unlockAchievement(id) {
    const key = String(id || '').trim();
    if (!key) return false;
    if (client && client.achievement && typeof client.achievement.activate === 'function') {
      try {
        client.achievement.activate(key);
        return true;
      } catch (_) {}
    }
    const local = readLocalAchievements();
    local[key] = new Date().toISOString();
    writeLocalAchievements(local);
    return true;
  }

  function isAchievementUnlocked(id) {
    const key = String(id || '').trim();
    if (!key) return false;
    if (client && client.achievement && typeof client.achievement.isActivated === 'function') {
      try {
        return Boolean(client.achievement.isActivated(key));
      } catch (_) {}
    }
    const local = readLocalAchievements();
    return Boolean(local[key]);
  }

  return {
    mode,
    isSteamAvailable: mode === 'steamworks',
    cloud: {
      readFile,
      writeFile,
      deleteFile
    },
    achievements: {
      unlock: unlockAchievement,
      isUnlocked: isAchievementUnlocked
    }
  };
}

module.exports = { createSteamworksBridge };
