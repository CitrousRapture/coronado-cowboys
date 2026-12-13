/**
 * Area 51 Crossroads Hub & Cutscene State Machine (Pure ESM JS)
 *
 * Zero DOM / browser / Three.js dependencies so Node tests and any renderer
 * (Three.js or standalone WebGL2) can drive the exact same sequence, spatial
 * chamber bounds, NPC dialogue tree, proximity highlights, and branch launches.
 */

export const CROSSROADS_CONFIG = Object.freeze({
  chamberHalfWidth: 7.5,
  chamberHalfDepth: 7.5,
  ceilingHeight: 5.4,
  eyeHeight: 1.68,
  walkSpeed: 4.4,
  sprintMultiplier: 1.55,
  turnSpeed: 1.9,
  pitchLimit: 1.05,
  cutsceneDuration: 6.5,
  launchDuration: 2.4,
  spawn: Object.freeze({ x: 0.0, z: 5.2, yaw: 0.0, pitch: -0.04 }),
  holoTable: Object.freeze({ x: 0.0, z: 0.0, radius: 1.68 }),
  npc: Object.freeze({
    id: 'npc',
    name: 'Dr. Elena Vance',
    title: 'S-4 Chief Archivist',
    x: 0.95,
    z: -1.95,
    collisionRadius: 0.68,
    interactRadius: 3.6
  }),
  descendBay: Object.freeze({
    id: 'descend',
    label: 'DESCEND: S-4 Hangar Airlock',
    x: -5.6,
    z: 1.4,
    interactRadius: 3.25
  }),
  ascendBay: Object.freeze({
    id: 'ascend',
    label: 'ASCEND: Matrix Sky-Lift Conduit',
    x: 5.6,
    z: -2.2,
    interactRadius: 3.25
  })
});

export const CUTSCENE_BEATS = Object.freeze([
  Object.freeze({
    index: 0,
    id: 'vortex_transit',
    start: 0.0,
    end: 2.2,
    label: 'BEAT 1 / 3: SILO PORTAL VORTEX',
    speaker: 'TELEMETRY LINK',
    caption: 'Breakout Basin silo doors breached. Transit through the emerald wormhole conduit underway.'
  }),
  Object.freeze({
    index: 1,
    id: 's4_materialize',
    start: 2.2,
    end: 4.4,
    label: 'BEAT 2 / 3: S-4 SUB-LEVEL ZERO',
    speaker: 'FACILITY PA',
    caption: 'Hard materialization inside Area 51 S-4 Sub-Level Zero. Blast shutters retracting as emergency klaxons settle into subterranean hum.'
  }),
  Object.freeze({
    index: 2,
    id: 'archivist_briefing',
    start: 4.4,
    end: 6.5,
    label: 'BEAT 3 / 3: THE SPLIT-AXIS NEXUS',
    speaker: 'DR. ELENA VANCE',
    caption: 'Welcome to the S-4 Nexus, pilot. Below lies the Cheyenne subterranean abyss. Above rises the simulated Matrix sky-metropolis.'
  })
]);

export const NPC_DIALOGUE_LINES = Object.freeze([
  Object.freeze({
    id: 'intro',
    topic: 'overview',
    speaker: 'Dr. Elena Vance (S-4 Chief Archivist)',
    text: 'You made it through the Breakout Basin oil rig silo drop. The portal folded you straight into Sub-Level Zero, the Area 51 S-4 Nexus.',
    highlight: 'holo'
  }),
  Object.freeze({
    id: 'anomaly_split',
    topic: 'overview',
    speaker: 'Dr. Elena Vance (S-4 Chief Archivist)',
    text: 'Study the holographic split-axis table. Two live anomalies branch from this chamber: deep underground vaults below us and a synthetic sky-metropolis above.',
    highlight: 'holo'
  }),
  Object.freeze({
    id: 'path_descend',
    topic: 'descend',
    speaker: 'Dr. Elena Vance (S-4 Chief Archivist)',
    text: 'South-West bay is DESCEND. Cross the hazard airlock to board the S-4 Sport Model saucer and fly 6-DOF strata through Cheyenne Complex down to the Living Core.',
    highlight: 'descend'
  }),
  Object.freeze({
    id: 'path_ascend',
    topic: 'ascend',
    speaker: 'Dr. Elena Vance (S-4 Chief Archivist)',
    text: 'North-East bay is ASCEND. Step into the emerald Matrix code-rain lift to upload into the infinite simulated Matrix Cityscape 3D arcade battle.',
    highlight: 'ascend'
  }),
  Object.freeze({
    id: 'decision',
    topic: 'overview',
    speaker: 'Dr. Elena Vance (S-4 Chief Archivist)',
    text: 'Both conduits are primed and unlocked. Walk over to inspect either bay, ask me about a vector, or commit DESCEND or ASCEND whenever you are ready.',
    highlight: 'both'
  })
]);

export const NPC_DIALOGUE_TOPICS = Object.freeze({
  overview: Object.freeze({
    id: 'overview',
    label: 'Nexus Overview',
    speaker: 'Dr. Elena Vance (S-4 Chief Archivist)',
    text: 'Sub-Level Zero bridges the real subterranean S-4 hangar and the upper Matrix simulation lattice. Choose DESCEND for the saucer abyss or ASCEND for the sky-metropolis.',
    highlight: 'holo'
  }),
  descend: Object.freeze({
    id: 'descend',
    label: 'About DESCEND (S-4 Abyss)',
    speaker: 'Dr. Elena Vance (S-4 Chief Archivist)',
    text: 'Behind the South-West glass airlock sits a primed S-4 Sport Model saucer. Taking DESCEND launches the 6-DOF subterranean descent from Cold Storage through Cheyenne Complex to the Living Core.',
    highlight: 'descend'
  }),
  ascend: Object.freeze({
    id: 'ascend',
    label: 'About ASCEND (Matrix Sky-Lift)',
    speaker: 'Dr. Elena Vance (S-4 Chief Archivist)',
    text: 'The North-East code-rain conduit runs straight upward into a digital atmosphere. Taking ASCEND launches the infinite Matrix Cityscape 3D arcade shooter path.',
    highlight: 'ascend'
  }),
  silo_portal: Object.freeze({
    id: 'silo_portal',
    label: 'Breakout Basin Silo Drop',
    speaker: 'Dr. Elena Vance (S-4 Chief Archivist)',
    text: 'Those offshore oil rig silo doors mask an Einstein-Rosen aperture wired straight to our arrival pad. Once the shutters open, return travel seals off until a vector completes.',
    highlight: 'holo'
  })
});

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hypot2(dx, dz) {
  return Math.hypot(dx, dz);
}

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Resolve beat metadata for any timestamp in [0, cutsceneDuration].
 */
export function getCutsceneBeatInfo(cutsceneTime) {
  const t = clamp(Number(cutsceneTime) || 0, 0, CROSSROADS_CONFIG.cutsceneDuration);
  for (let i = 0; i < CUTSCENE_BEATS.length; i += 1) {
    const beat = CUTSCENE_BEATS[i];
    const isLast = i === CUTSCENE_BEATS.length - 1;
    if (t >= beat.start && (t < beat.end || isLast)) {
      const span = Math.max(0.001, beat.end - beat.start);
      const localProgress = clamp((t - beat.start) / span, 0, 1);
      return {
        ...beat,
        localProgress,
        globalProgress: clamp(t / CROSSROADS_CONFIG.cutsceneDuration, 0, 1)
      };
    }
  }
  return {
    ...CUTSCENE_BEATS[0],
    localProgress: 0,
    globalProgress: 0
  };
}

/**
 * Push a 2D point outside circular obstacles (central holo-table and NPC)
 * and clamp inside the chamber walls [-7.5, 7.5].
 */
export function resolveChamberPosition(x, z) {
  const cfg = CROSSROADS_CONFIG;
  let px = Number.isFinite(x) ? x : cfg.spawn.x;
  let pz = Number.isFinite(z) ? z : cfg.spawn.z;

  const obstacles = [
    { x: cfg.holoTable.x, z: cfg.holoTable.z, r: cfg.holoTable.radius },
    { x: cfg.npc.x, z: cfg.npc.z, r: cfg.npc.collisionRadius }
  ];

  // Two passes guarantee clean separation near tight edges.
  for (let pass = 0; pass < 2; pass += 1) {
    for (let i = 0; i < obstacles.length; i += 1) {
      const ob = obstacles[i];
      const dx = px - ob.x;
      const dz = pz - ob.z;
      const dist = hypot2(dx, dz);
      if (dist < ob.r) {
        if (dist < 1e-6) {
          pz = ob.z + ob.r;
        } else {
          const scale = ob.r / dist;
          px = ob.x + dx * scale;
          pz = ob.z + dz * scale;
        }
      }
    }
    px = clamp(px, -cfg.chamberHalfWidth, cfg.chamberHalfWidth);
    pz = clamp(pz, -cfg.chamberHalfDepth, cfg.chamberHalfDepth);
  }

  return { x: px, z: pz };
}

/**
 * Recompute proximity status for NPC, Descend bay, and Ascend bay.
 */
export function updateProximityState(state) {
  const cfg = CROSSROADS_CONFIG;
  const px = state.player.x;
  const pz = state.player.z;

  const npcDistance = hypot2(px - cfg.npc.x, pz - cfg.npc.z);
  const descendDistance = hypot2(px - cfg.descendBay.x, pz - cfg.descendBay.z);
  const ascendDistance = hypot2(px - cfg.ascendBay.x, pz - cfg.ascendBay.z);

  const npcInRange = npcDistance <= cfg.npc.interactRadius;
  const descendInRange = descendDistance <= cfg.descendBay.interactRadius;
  const ascendInRange = ascendDistance <= cfg.ascendBay.interactRadius;

  let target = null;
  let minDistance = Infinity;

  if (npcInRange && npcDistance < minDistance) {
    target = 'npc';
    minDistance = npcDistance;
  }
  if (descendInRange && descendDistance < minDistance) {
    target = 'descend';
    minDistance = descendDistance;
  }
  if (ascendInRange && ascendDistance < minDistance) {
    target = 'ascend';
    minDistance = ascendDistance;
  }

  state.proximity = {
    target,
    distance: Number.isFinite(minDistance) ? minDistance : null,
    npcInRange,
    descendInRange,
    ascendInRange,
    npcDistance,
    descendDistance,
    ascendDistance
  };

  return state.proximity;
}

/**
 * Create a fresh Area 51 Crossroads Hub state machine.
 */
export function createCrossroadsHubState(options = {}) {
  const startInExplore = Boolean(options.startInExplore);
  const cfg = CROSSROADS_CONFIG;
  const initialCutsceneTime = startInExplore ? cfg.cutsceneDuration : 0;
  const beatInfo = getCutsceneBeatInfo(initialCutsceneTime);

  const state = {
    phase: startInExplore ? 'hub_explore' : 'cutscene_portal_arrival',
    elapsed: 0,
    cutsceneTime: initialCutsceneTime,
    cutsceneDuration: cfg.cutsceneDuration,
    cutsceneBeat: beatInfo.index,
    cutsceneBeatId: beatInfo.id,
    cutsceneCaption: beatInfo.caption,
    cutsceneSpeaker: beatInfo.speaker,
    cutsceneSkipped: false,
    shutterOpen: startInExplore ? 1 : 0,
    vortexIntensity: startInExplore ? 0 : 1,
    klaxonLevel: startInExplore ? 0 : 0.25,
    player: {
      x: cfg.spawn.x,
      y: cfg.eyeHeight,
      z: cfg.spawn.z,
      yaw: cfg.spawn.yaw,
      pitch: cfg.spawn.pitch,
      walkBob: 0,
      moving: false
    },
    npcDialogue: {
      open: false,
      lineIndex: 0,
      activeTopic: null,
      speaker: NPC_DIALOGUE_LINES[0].speaker,
      text: NPC_DIALOGUE_LINES[0].text,
      highlight: NPC_DIALOGUE_LINES[0].highlight,
      hasSpoken: false,
      completedBriefing: false,
      availableTopics: Object.keys(NPC_DIALOGUE_TOPICS)
    },
    proximity: {
      target: null,
      distance: null,
      npcInRange: false,
      descendInRange: false,
      ascendInRange: false,
      npcDistance: 0,
      descendDistance: 0,
      ascendDistance: 0
    },
    launchTime: 0,
    launchDuration: cfg.launchDuration,
    launchProgress: 0,
    selectedBranch: null,
    completed: false,
    lastEvent: startInExplore ? 'hub_ready' : 'cutscene_started'
  };

  updateProximityState(state);
  return state;
}

/**
 * Immediately finish the arrival cutscene and enter hub exploration.
 */
export function skipCutscene(state) {
  if (!state) return state;
  const cfg = CROSSROADS_CONFIG;
  if (state.phase === 'cutscene_portal_arrival') {
    state.cutsceneTime = state.cutsceneDuration;
    const endBeat = getCutsceneBeatInfo(state.cutsceneDuration);
    state.cutsceneBeat = endBeat.index;
    state.cutsceneBeatId = endBeat.id;
    state.cutsceneCaption = endBeat.caption;
    state.cutsceneSpeaker = endBeat.speaker;
    state.cutsceneSkipped = true;
    state.shutterOpen = 1;
    state.vortexIntensity = 0;
    state.klaxonLevel = 0;
    state.phase = 'hub_explore';
    state.player.x = cfg.spawn.x;
    state.player.y = cfg.eyeHeight;
    state.player.z = cfg.spawn.z;
    state.player.yaw = cfg.spawn.yaw;
    state.player.pitch = cfg.spawn.pitch;
    state.lastEvent = 'cutscene_skipped';
    updateProximityState(state);
  }
  return state;
}

/**
 * Reset and replay the arrival cutscene from t = 0.
 */
export function replayCutscene(state) {
  if (!state) return state;
  const cfg = CROSSROADS_CONFIG;
  const startBeat = getCutsceneBeatInfo(0);
  state.phase = 'cutscene_portal_arrival';
  state.cutsceneTime = 0;
  state.cutsceneBeat = startBeat.index;
  state.cutsceneBeatId = startBeat.id;
  state.cutsceneCaption = startBeat.caption;
  state.cutsceneSpeaker = startBeat.speaker;
  state.cutsceneSkipped = false;
  state.shutterOpen = 0;
  state.vortexIntensity = 1;
  state.klaxonLevel = 0.25;
  state.launchTime = 0;
  state.launchProgress = 0;
  state.selectedBranch = null;
  state.completed = false;
  state.npcDialogue.open = false;
  state.player.x = cfg.spawn.x;
  state.player.y = cfg.eyeHeight;
  state.player.z = cfg.spawn.z;
  state.player.yaw = cfg.spawn.yaw;
  state.player.pitch = cfg.spawn.pitch;
  state.lastEvent = 'cutscene_replayed';
  updateProximityState(state);
  return state;
}

/**
 * Open or step forward through Dr. Elena Vance's Crossroads briefing dialogue.
 */
export function advanceNpcDialogue(state) {
  if (!state) return state;
  if (state.phase === 'cutscene_portal_arrival') {
    skipCutscene(state);
  }
  if (state.phase !== 'hub_explore') {
    return state;
  }

  const dlg = state.npcDialogue;
  if (!dlg.open) {
    dlg.open = true;
    dlg.activeTopic = null;
    dlg.hasSpoken = true;
    const line = NPC_DIALOGUE_LINES[dlg.lineIndex] || NPC_DIALOGUE_LINES[0];
    dlg.speaker = line.speaker;
    dlg.text = line.text;
    dlg.highlight = line.highlight;
    state.lastEvent = 'dialogue_opened';
    return state;
  }

  if (dlg.activeTopic !== null) {
    // Return from a topic dossier back to the sequential line.
    dlg.activeTopic = null;
    const line = NPC_DIALOGUE_LINES[dlg.lineIndex] || NPC_DIALOGUE_LINES[0];
    dlg.speaker = line.speaker;
    dlg.text = line.text;
    dlg.highlight = line.highlight;
    state.lastEvent = 'dialogue_topic_closed';
    return state;
  }

  if (dlg.lineIndex < NPC_DIALOGUE_LINES.length - 1) {
    dlg.lineIndex += 1;
    const line = NPC_DIALOGUE_LINES[dlg.lineIndex];
    dlg.speaker = line.speaker;
    dlg.text = line.text;
    dlg.highlight = line.highlight;
    if (dlg.lineIndex === NPC_DIALOGUE_LINES.length - 1) {
      dlg.completedBriefing = true;
    }
    state.lastEvent = 'dialogue_advanced';
  } else {
    dlg.completedBriefing = true;
    dlg.open = false;
    dlg.lineIndex = 0;
    state.lastEvent = 'dialogue_finished';
  }

  return state;
}

/**
 * Select a specific dialogue topic from Dr. Elena Vance's interactive tree.
 */
export function selectDialogueTopic(state, topicId) {
  if (!state) return state;
  const topic = NPC_DIALOGUE_TOPICS[topicId];
  if (!topic) return state;

  if (state.phase === 'cutscene_portal_arrival') {
    skipCutscene(state);
  }
  if (state.phase !== 'hub_explore') {
    return state;
  }

  state.npcDialogue.open = true;
  state.npcDialogue.hasSpoken = true;
  state.npcDialogue.activeTopic = topic.id;
  state.npcDialogue.speaker = topic.speaker;
  state.npcDialogue.text = topic.text;
  state.npcDialogue.highlight = topic.highlight;
  state.lastEvent = `dialogue_topic_${topic.id}`;
  return state;
}

/**
 * Close the NPC dialogue box if currently open.
 */
export function closeNpcDialogue(state) {
  if (!state) return state;
  state.npcDialogue.open = false;
  state.npcDialogue.activeTopic = null;
  state.lastEvent = 'dialogue_closed';
  return state;
}

/**
 * Reposition and aim the player smoothly to inspect a landmark in the hub.
 * Useful for both HUD quick-inspect buttons and guided camera framing.
 */
export function inspectCrossroadsTarget(state, targetId) {
  if (!state) return state;
  if (state.phase === 'cutscene_portal_arrival') {
    skipCutscene(state);
  }
  if (state.phase === 'launching_descend' || state.phase === 'launching_ascend') {
    state.phase = 'hub_explore';
    state.launchTime = 0;
    state.launchProgress = 0;
    state.selectedBranch = null;
    state.completed = false;
  }

  const cfg = CROSSROADS_CONFIG;
  let px = cfg.spawn.x;
  let pz = cfg.spawn.z;
  let lookX = 0;
  let lookZ = 0;
  let pitch = -0.04;

  if (targetId === 'npc') {
    px = 2.45;
    pz = 1.25;
    lookX = 0.45;
    lookZ = -1.05;
    pitch = -0.02;
  } else if (targetId === 'descend') {
    px = -3.15;
    pz = 2.15;
    lookX = cfg.descendBay.x - 0.15;
    lookZ = cfg.descendBay.z;
    pitch = -0.40;
  } else if (targetId === 'ascend') {
    px = 3.45;
    pz = -2.20;
    lookX = cfg.ascendBay.x + 0.4;
    lookZ = cfg.ascendBay.z;
    pitch = 0.30;
  } else {
    px = cfg.spawn.x;
    pz = cfg.spawn.z;
    lookX = 0;
    lookZ = -1.2;
    pitch = -0.04;
  }

  const resolved = resolveChamberPosition(px, pz);
  state.player.x = resolved.x;
  state.player.y = cfg.eyeHeight;
  state.player.z = resolved.z;
  const dx = lookX - resolved.x;
  const dz = lookZ - resolved.z;
  // Forward is (-sin(yaw), -cos(yaw)), so yaw = atan2(-dx, -dz).
  state.player.yaw = normalizeAngle(Math.atan2(-dx, -dz));
  state.player.pitch = clamp(pitch, -cfg.pitchLimit, cfg.pitchLimit);
  state.lastEvent = `inspect_${targetId || 'center'}`;
  updateProximityState(state);
  return state;
}

/**
 * Commit to either 'descend' (S-4 Subterranean Hangar) or 'ascend' (Matrix Sky-Lift).
 */
export function chooseCrossroadsPath(state, branch) {
  if (!state) return state;
  if (branch !== 'descend' && branch !== 'ascend') {
    return state;
  }

  if (state.phase === 'cutscene_portal_arrival') {
    skipCutscene(state);
  }

  state.phase = branch === 'descend' ? 'launching_descend' : 'launching_ascend';
  state.selectedBranch = branch;
  state.launchTime = 0;
  state.launchProgress = 0;
  state.completed = false;
  state.npcDialogue.open = false;
  state.npcDialogue.activeTopic = null;
  state.lastEvent = `launch_${branch}_started`;
  return state;
}

/**
 * Return the current context-sensitive interaction prompt (or null if none).
 */
export function getInteractablePrompt(state) {
  if (!state) return null;

  if (state.phase === 'cutscene_portal_arrival') {
    return {
      target: 'cutscene',
      key: 'SPACE',
      action: 'SKIP',
      label: 'Skip Arrival Cutscene',
      detail: state.cutsceneCaption,
      branch: null
    };
  }

  if (state.phase === 'launching_descend') {
    return {
      target: 'descend',
      key: null,
      action: 'LAUNCHING',
      label: 'DESCENDING: S-4 Hangar Airlock',
      detail: 'Sealing airlock hatch and dropping toward Sport Model saucer bay.',
      branch: 'descend',
      progress: state.launchProgress
    };
  }

  if (state.phase === 'launching_ascend') {
    return {
      target: 'ascend',
      key: null,
      action: 'LAUNCHING',
      label: 'ASCENDING: Matrix Sky-Lift Conduit',
      detail: 'Uploading consciousness into the simulated Matrix Cityscape.',
      branch: 'ascend',
      progress: state.launchProgress
    };
  }

  const target = state.proximity?.target || null;
  if (target === 'npc') {
    return {
      target: 'npc',
      key: 'E',
      action: 'TALK',
      label: state.npcDialogue.open ? 'Continue Briefing with Dr. Elena Vance' : 'Talk to Dr. Elena Vance',
      detail: 'S-4 Chief Archivist standing beside the holographic split-axis table.',
      branch: null
    };
  }

  if (target === 'descend') {
    return {
      target: 'descend',
      key: 'E',
      action: 'DESCEND',
      label: 'DESCEND: Enter S-4 Hangar Airlock',
      detail: 'Board the Sport Model saucer and descend through Cheyenne Complex to the Living Core.',
      branch: 'descend'
    };
  }

  if (target === 'ascend') {
    return {
      target: 'ascend',
      key: 'E',
      action: 'ASCEND',
      label: 'ASCEND: Enter Matrix Sky-Lift Conduit',
      detail: 'Ride the emerald code-rain shaft into the infinite Matrix Cityscape 3D arcade path.',
      branch: 'ascend'
    };
  }

  return null;
}

/**
 * Compute camera pose (position, yaw, pitch, fov) for the active phase.
 */
export function getCameraPose(state) {
  const cfg = CROSSROADS_CONFIG;
  if (!state) {
    return { x: 0, y: cfg.eyeHeight, z: cfg.spawn.z, yaw: 0, pitch: -0.04, roll: 0, fov: 62 };
  }

  if (state.phase === 'cutscene_portal_arrival') {
    const t = state.cutsceneTime;
    if (t < 2.2) {
      const p = smoothstep(0, 2.2, t);
      return {
        x: Math.sin(t * 3.2) * 0.22 * (1 - p),
        y: cfg.eyeHeight + 0.12 * Math.cos(t * 2.6),
        z: lerp(6.8, 5.8, p),
        yaw: Math.sin(t * 1.9) * 0.08,
        pitch: lerp(-0.22, -0.05, p),
        roll: Math.sin(t * 2.8) * 0.16 * (1 - p * 0.6),
        fov: lerp(84, 68, p)
      };
    }
    if (t < 4.4) {
      const p = smoothstep(2.2, 4.4, t);
      return {
        x: lerp(-0.55, 0.2, p),
        y: lerp(1.38, cfg.eyeHeight + 0.08, p),
        z: lerp(5.9, 5.1, p),
        yaw: lerp(0.24, -0.08, p),
        pitch: lerp(0.14, -0.03, p),
        roll: (1 - p) * 0.04 * Math.sin(t * 7.0),
        fov: lerp(68, 63, p)
      };
    }
    const p = smoothstep(4.4, 6.5, t);
    return {
      x: lerp(0.2, cfg.spawn.x, p),
      y: lerp(cfg.eyeHeight + 0.08, cfg.eyeHeight, p),
      z: lerp(5.1, cfg.spawn.z, p),
      yaw: lerp(-0.08, cfg.spawn.yaw, p),
      pitch: lerp(-0.03, cfg.spawn.pitch, p),
      roll: 0,
      fov: lerp(63, 62, p)
    };
  }

  if (state.phase === 'launching_descend') {
    const p = smoothstep(0, 1, state.launchProgress);
    const bayX = cfg.descendBay.x;
    const bayZ = cfg.descendBay.z;
    const cx = lerp(state.player.x, bayX, smoothstep(0, 0.45, state.launchProgress));
    const cz = lerp(state.player.z, bayZ, smoothstep(0, 0.45, state.launchProgress));
    const cy = lerp(cfg.eyeHeight, -4.4, smoothstep(0.32, 1.0, state.launchProgress));
    return {
      x: cx,
      y: cy,
      z: cz,
      yaw: lerp(state.player.yaw, Math.PI * 0.5, smoothstep(0, 0.5, state.launchProgress)),
      pitch: lerp(state.player.pitch, -0.82, p),
      roll: Math.sin(state.launchTime * 9.0) * 0.025 * p,
      fov: lerp(62, 76, p)
    };
  }

  if (state.phase === 'launching_ascend') {
    const p = smoothstep(0, 1, state.launchProgress);
    const bayX = cfg.ascendBay.x;
    const bayZ = cfg.ascendBay.z;
    const cx = lerp(state.player.x, bayX, smoothstep(0, 0.45, state.launchProgress));
    const cz = lerp(state.player.z, bayZ, smoothstep(0, 0.45, state.launchProgress));
    const cy = lerp(cfg.eyeHeight, 10.6, smoothstep(0.30, 1.0, state.launchProgress));
    return {
      x: cx,
      y: cy,
      z: cz,
      yaw: lerp(state.player.yaw, -Math.PI * 0.35, smoothstep(0, 0.5, state.launchProgress)),
      pitch: lerp(state.player.pitch, 0.78, p),
      roll: Math.sin(state.launchTime * 6.5) * 0.02 * p,
      fov: lerp(62, 82, p)
    };
  }

  const bobOffset = state.player.moving ? Math.sin(state.player.walkBob * 8.5) * 0.032 : 0;
  return {
    x: state.player.x,
    y: state.player.y + bobOffset,
    z: state.player.z,
    yaw: state.player.yaw,
    pitch: state.player.pitch,
    roll: 0,
    fov: 62
  };
}

/**
 * Advance the Crossroads Hub state machine by dt seconds.
 */
export function stepCrossroadsHub(state, input = {}, dt = 1 / 60) {
  if (!state) return state;
  const safeDt = clamp(Number(dt) || 0, 0, 0.25);
  state.elapsed += safeDt;

  if (input && input.skipCutscene && state.phase === 'cutscene_portal_arrival') {
    return skipCutscene(state);
  }

  if (state.phase === 'cutscene_portal_arrival') {
    state.cutsceneTime = clamp(state.cutsceneTime + safeDt, 0, state.cutsceneDuration);
    const beatInfo = getCutsceneBeatInfo(state.cutsceneTime);
    state.cutsceneBeat = beatInfo.index;
    state.cutsceneBeatId = beatInfo.id;
    state.cutsceneCaption = beatInfo.caption;
    state.cutsceneSpeaker = beatInfo.speaker;

    // Beat 1: vortex full intensity; Beat 2: shutters open & klaxon fades; Beat 3: settled hub.
    if (state.cutsceneTime < 2.2) {
      state.vortexIntensity = 1 - smoothstep(1.65, 2.2, state.cutsceneTime) * 0.25;
      state.shutterOpen = 0;
      state.klaxonLevel = 0.25 + 0.55 * smoothstep(1.5, 2.2, state.cutsceneTime);
    } else if (state.cutsceneTime < 4.4) {
      state.vortexIntensity = 1 - smoothstep(2.2, 2.85, state.cutsceneTime);
      state.shutterOpen = smoothstep(2.45, 4.15, state.cutsceneTime);
      state.klaxonLevel = 0.8 * (1 - smoothstep(2.4, 4.2, state.cutsceneTime));
    } else {
      state.vortexIntensity = 0;
      state.shutterOpen = 1;
      state.klaxonLevel = 0;
    }

    if (state.cutsceneTime >= state.cutsceneDuration) {
      state.phase = 'hub_explore';
      state.lastEvent = 'cutscene_completed';
      updateProximityState(state);
    }
    return state;
  }

  if (state.phase === 'launching_descend' || state.phase === 'launching_ascend') {
    state.launchTime = clamp(state.launchTime + safeDt, 0, state.launchDuration);
    state.launchProgress = clamp(state.launchTime / state.launchDuration, 0, 1);
    if (state.launchProgress >= 1 && !state.completed) {
      state.completed = true;
      state.lastEvent = `launch_${state.selectedBranch}_completed`;
    }
    return state;
  }

  // 'hub_explore' phase: first-person movement, look, collision, and proximity interactions.
  const cfg = CROSSROADS_CONFIG;
  const forward = clamp(Number(input.forward) || 0, -1, 1);
  const strafe = clamp(Number(input.strafe) || 0, -1, 1);
  const turnYaw = clamp(Number(input.turnYaw) || 0, -1, 1);
  const turnPitch = clamp(Number(input.turnPitch) || 0, -1, 1);
  const lookYawDelta = Number(input.lookYawDelta) || 0;
  const lookPitchDelta = Number(input.lookPitchDelta) || 0;

  state.player.yaw = normalizeAngle(state.player.yaw + lookYawDelta + turnYaw * cfg.turnSpeed * safeDt);
  state.player.pitch = clamp(
    state.player.pitch + lookPitchDelta + turnPitch * cfg.turnSpeed * 0.75 * safeDt,
    -cfg.pitchLimit,
    cfg.pitchLimit
  );

  let moveForward = forward;
  let moveStrafe = strafe;
  const mag = Math.hypot(moveForward, moveStrafe);
  if (mag > 1) {
    moveForward /= mag;
    moveStrafe /= mag;
  }

  const speed = cfg.walkSpeed * (input.sprint ? cfg.sprintMultiplier : 1.0);
  const sinY = Math.sin(state.player.yaw);
  const cosY = Math.cos(state.player.yaw);

  // Forward along (-sinY, -cosY); Right along (cosY, -sinY).
  const vx = (-sinY * moveForward + cosY * moveStrafe) * speed;
  const vz = (-cosY * moveForward - sinY * moveStrafe) * speed;

  const nextPos = resolveChamberPosition(state.player.x + vx * safeDt, state.player.z + vz * safeDt);
  const movedDist = hypot2(nextPos.x - state.player.x, nextPos.z - state.player.z);

  state.player.x = nextPos.x;
  state.player.z = nextPos.z;
  state.player.y = cfg.eyeHeight;
  state.player.moving = movedDist > 1e-4;
  if (state.player.moving) {
    state.player.walkBob += safeDt * (input.sprint ? 1.35 : 1.0);
  }

  updateProximityState(state);

  if (input.interact) {
    const target = state.proximity.target;
    if (target === 'npc') {
      advanceNpcDialogue(state);
    } else if (target === 'descend') {
      chooseCrossroadsPath(state, 'descend');
    } else if (target === 'ascend') {
      chooseCrossroadsPath(state, 'ascend');
    }
  }

  return state;
}
