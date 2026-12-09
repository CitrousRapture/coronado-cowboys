// Coronado Cowboys: 48 kHz Stereo Studio Naval Aviation Sample Bank
// Lazy fetch + WebAudio decode with non-repeating round-robin, micro-pitch jitter, and graceful synth fallback.

export const STUDIO_SFX_MANIFEST = Object.freeze({
  vulcan_1:          'assets/sfx/vulcan_1.mp3',
  vulcan_2:          'assets/sfx/vulcan_2.mp3',
  vulcan_3:          'assets/sfx/vulcan_3.mp3',
  fox2_growl:        'assets/sfx/fox2_growl.mp3',
  fox2_lock:         'assets/sfx/fox2_lock.mp3',
  fox2_launch_1:     'assets/sfx/fox2_launch_1.mp3',
  fox2_launch_2:     'assets/sfx/fox2_launch_2.mp3',
  sparrow_launch_1:  'assets/sfx/sparrow_launch_1.mp3',
  sparrow_launch_2:  'assets/sfx/sparrow_launch_2.mp3',
  phoenix_launch_1:  'assets/sfx/phoenix_launch_1.mp3',
  phoenix_launch_2:  'assets/sfx/phoenix_launch_2.mp3',
  catapult_shot:     'assets/sfx/catapult_shot.mp3',
  wire_trap:         'assets/sfx/wire_trap.mp3',
  explosion_air_1:   'assets/sfx/explosion_air_1.mp3',
  explosion_air_2:   'assets/sfx/explosion_air_2.mp3',
  explosion_air_3:   'assets/sfx/explosion_air_3.mp3',
  explosion_ship_1:  'assets/sfx/explosion_ship_1.mp3',
  explosion_ship_2:  'assets/sfx/explosion_ship_2.mp3',
  chaff_flare:       'assets/sfx/chaff_flare.mp3',
  rwr_search:        'assets/sfx/rwr_search.mp3',
  rwr_launch:        'assets/sfx/rwr_launch.mp3',
  master_caution:    'assets/sfx/master_caution.mp3',
  uhf_squelch:       'assets/sfx/uhf_squelch.mp3',
  sonic_boom:        'assets/sfx/sonic_boom.mp3',
  plane_swap_up:     'assets/sfx/plane_swap_up.mp3',
  plane_swap_down:   'assets/sfx/plane_swap_down.mp3',
  ricochet_1:        'assets/sfx/ricochet_1.mp3',
  ricochet_2:        'assets/sfx/ricochet_2.mp3'
});

export const STUDIO_SFX_GROUPS = Object.freeze({
  vulcan:          Object.freeze(['vulcan_1', 'vulcan_2', 'vulcan_3']),
  fox2_growl:      Object.freeze(['fox2_growl']),
  fox2_lock:       Object.freeze(['fox2_lock']),
  fox2_launch:     Object.freeze(['fox2_launch_1', 'fox2_launch_2']),
  sparrow_launch:  Object.freeze(['sparrow_launch_1', 'sparrow_launch_2']),
  phoenix_launch:  Object.freeze(['phoenix_launch_1', 'phoenix_launch_2']),
  catapult_shot:   Object.freeze(['catapult_shot']),
  wire_trap:       Object.freeze(['wire_trap']),
  explosion_air:   Object.freeze(['explosion_air_1', 'explosion_air_2', 'explosion_air_3']),
  explosion_ship:  Object.freeze(['explosion_ship_1', 'explosion_ship_2']),
  chaff_flare:     Object.freeze(['chaff_flare']),
  rwr_search:      Object.freeze(['rwr_search']),
  rwr_launch:      Object.freeze(['rwr_launch']),
  master_caution:  Object.freeze(['master_caution']),
  uhf_squelch:     Object.freeze(['uhf_squelch']),
  sonic_boom:      Object.freeze(['sonic_boom']),
  plane_swap_up:   Object.freeze(['plane_swap_up']),
  plane_swap_down: Object.freeze(['plane_swap_down']),
  ricochet:        Object.freeze(['ricochet_1', 'ricochet_2'])
});

/**
 * Pure non-repeating round-robin picker for multi-sample SFX groups.
 */
export function pickRoundRobinKey(keys, lastIdx = -1, rng = Math.random) {
  if (!Array.isArray(keys) || keys.length === 0) return { key: null, idx: -1 };
  if (keys.length === 1) return { key: keys[0], idx: 0 };
  let idx = Math.floor(rng() * keys.length);
  if (idx === lastIdx) {
    idx = (idx + 1 + Math.floor(rng() * (keys.length - 1))) % keys.length;
  }
  return { key: keys[idx], idx };
}

export function createStudioSfxBank({
  getContext,
  getOutNode,
  getReverbNode,
  isMuted
}) {
  const rawBytes = Object.create(null);
  const buffers = Object.create(null);
  const fetching = Object.create(null);
  const decoding = Object.create(null);
  const lastIdxByGroup = Object.create(null);
  let preloadStarted = false;

  function fetchSample(key) {
    const url = STUDIO_SFX_MANIFEST[key];
    if (!url || rawBytes[key] || fetching[key] || typeof fetch !== 'function') return;
    fetching[key] = true;
    fetch(url)
      .then((res) => (res && res.ok ? res.arrayBuffer() : null))
      .then((buf) => {
        fetching[key] = false;
        if (!buf) return;
        rawBytes[key] = buf;
        decodeSample(key);
      })
      .catch(() => {
        fetching[key] = false;
      });
  }

  function decodeSample(key) {
    if (buffers[key] || decoding[key] || !rawBytes[key]) return;
    const actx = typeof getContext === 'function' ? getContext() : null;
    if (!actx || typeof actx.decodeAudioData !== 'function') return;
    decoding[key] = true;
    try {
      const copy = rawBytes[key].slice(0);
      const p = actx.decodeAudioData(
        copy,
        (decoded) => {
          decoding[key] = false;
          if (decoded) buffers[key] = decoded;
        },
        () => { decoding[key] = false; }
      );
      if (p && typeof p.then === 'function') {
        p.then((decoded) => {
          decoding[key] = false;
          if (decoded) buffers[key] = decoded;
        }).catch(() => { decoding[key] = false; });
      }
    } catch {
      decoding[key] = false;
    }
  }

  function preloadAll() {
    if (typeof window === 'undefined' || typeof fetch !== 'function') return;
    const keys = Object.keys(STUDIO_SFX_MANIFEST);
    if (!preloadStarted) {
      preloadStarted = true;
      for (const k of keys) fetchSample(k);
    } else {
      for (const k of keys) {
        if (rawBytes[k] && !buffers[k]) decodeSample(k);
      }
    }
  }

  function playGroup(groupName, opts = {}) {
    if (typeof isMuted === 'function' && isMuted()) return false;
    const actx = typeof getContext === 'function' ? getContext() : null;
    if (!actx) return false;
    preloadAll();

    const keys = STUDIO_SFX_GROUPS[groupName];
    if (!keys) return false;

    // Pick among already-decoded buffers in this group
    const readyKeys = keys.filter((k) => Boolean(buffers[k]));
    if (readyKeys.length === 0) return false;

    const prevIdx = lastIdxByGroup[groupName] ?? -1;
    const picked = pickRoundRobinKey(readyKeys, prevIdx);
    lastIdxByGroup[groupName] = picked.idx;
    const buffer = buffers[picked.key];
    if (!buffer) return false;

    const now = actx.currentTime + Math.max(0, opts.delay || 0);
    const src = actx.createBufferSource();
    src.buffer = buffer;

    const jitter = Number.isFinite(opts.jitter) ? opts.jitter : 0.03;
    const baseRate = Number.isFinite(opts.rate) ? opts.rate : 1.0;
    src.playbackRate.setValueAtTime(
      Math.max(0.5, Math.min(2.0, baseRate * (1 + (Math.random() * 2 - 1) * jitter))),
      now
    );

    const gainNode = actx.createGain();
    const vol = Number.isFinite(opts.gain) ? opts.gain : 0.85;
    gainNode.gain.setValueAtTime(vol, now);

    let lastNode = src;
    if (Number.isFinite(opts.pan) && Math.abs(opts.pan) > 0.005 && typeof actx.createStereoPanner === 'function') {
      const panner = actx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.9, Math.min(0.9, opts.pan)), now);
      lastNode.connect(panner);
      lastNode = panner;
    }

    lastNode.connect(gainNode);
    const outNode = typeof getOutNode === 'function' ? getOutNode() : actx.destination;
    gainNode.connect(outNode || actx.destination);

    const revSend = Number.isFinite(opts.reverbSend) ? opts.reverbSend : 0;
    const revNode = typeof getReverbNode === 'function' ? getReverbNode() : null;
    if (revSend > 0.005 && revNode) {
      const wet = actx.createGain();
      wet.gain.setValueAtTime(revSend, now);
      gainNode.connect(wet);
      wet.connect(revNode);
    }

    try {
      src.start(now);
      return true;
    } catch {
      return false;
    }
  }

  function getStatus() {
    const total = Object.keys(STUDIO_SFX_MANIFEST).length;
    let loaded = 0;
    let decoded = 0;
    for (const k of Object.keys(STUDIO_SFX_MANIFEST)) {
      if (rawBytes[k]) loaded++;
      if (buffers[k]) decoded++;
    }
    return { total, loaded, decoded, ready: decoded === total };
  }

  return {
    preloadAll,
    playGroup,
    getStatus
  };
}
