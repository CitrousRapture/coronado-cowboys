import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CROSSROADS_CONFIG,
  CUTSCENE_BEATS,
  NPC_DIALOGUE_LINES,
  NPC_DIALOGUE_TOPICS,
  createCrossroadsHubState,
  stepCrossroadsHub,
  skipCutscene,
  replayCutscene,
  advanceNpcDialogue,
  selectDialogueTopic,
  closeNpcDialogue,
  inspectCrossroadsTarget,
  chooseCrossroadsPath,
  getInteractablePrompt,
  getCutsceneBeatInfo,
  getCameraPose
} from '../src/area51/area51CrossroadsHub.js';

function advanceSeconds(state, seconds, input = {}, dt = 0.05) {
  let remaining = seconds;
  while (remaining > 1e-9) {
    const step = Math.min(dt, remaining);
    stepCrossroadsHub(state, input, step);
    remaining -= step;
  }
  return state;
}

test('Arrival cutscene progresses through all 3 beats and transitions cleanly to hub_explore', () => {
  const state = createCrossroadsHubState();
  assert.equal(state.phase, 'cutscene_portal_arrival');
  assert.equal(state.cutsceneBeat, 0);
  assert.equal(state.cutsceneBeatId, 'vortex_transit');
  assert.ok(state.vortexIntensity > 0.9);
  assert.equal(state.shutterOpen, 0);

  const skipPrompt = getInteractablePrompt(state);
  assert.equal(skipPrompt.target, 'cutscene');
  assert.equal(skipPrompt.action, 'SKIP');

  // Mid Beat 1 (1.1s)
  advanceSeconds(state, 1.1);
  assert.equal(state.cutsceneBeat, 0);
  assert.equal(state.cutsceneBeatId, CUTSCENE_BEATS[0].id);

  // Mid Beat 2 (3.3s total): S-4 materialization, shutters opening, vortex fading
  advanceSeconds(state, 2.2);
  assert.equal(state.cutsceneBeat, 1);
  assert.equal(state.cutsceneBeatId, 's4_materialize');
  assert.ok(state.shutterOpen > 0.2 && state.shutterOpen < 1.0);
  assert.ok(state.vortexIntensity < 0.25);

  // Mid Beat 3 (5.2s total): settled on Dr. Elena Vance and split-axis table
  advanceSeconds(state, 1.9);
  assert.equal(state.cutsceneBeat, 2);
  assert.equal(state.cutsceneBeatId, 'archivist_briefing');
  assert.equal(state.shutterOpen, 1);
  assert.equal(state.vortexIntensity, 0);
  assert.equal(state.klaxonLevel, 0);

  // Past 6.5s -> enters hub_explore
  advanceSeconds(state, 1.6);
  assert.equal(state.phase, 'hub_explore');
  assert.equal(state.cutsceneTime, CROSSROADS_CONFIG.cutsceneDuration);
  assert.equal(state.lastEvent, 'cutscene_completed');
  assert.equal(getCutsceneBeatInfo(6.5).index, 2);
});

test('Cutscene supports skipCutscene, input.skipCutscene, and replayCutscene', () => {
  const state = createCrossroadsHubState();
  advanceSeconds(state, 0.8);
  skipCutscene(state);

  assert.equal(state.phase, 'hub_explore');
  assert.equal(state.cutsceneSkipped, true);
  assert.equal(state.shutterOpen, 1);
  assert.equal(state.vortexIntensity, 0);

  // Replay resets back to Beat 1 at t=0
  replayCutscene(state);
  assert.equal(state.phase, 'cutscene_portal_arrival');
  assert.equal(state.cutsceneTime, 0);
  assert.equal(state.cutsceneBeat, 0);
  assert.equal(state.cutsceneSkipped, false);
  assert.equal(state.vortexIntensity, 1);
  assert.equal(state.shutterOpen, 0);

  // Skip via input flag during stepCrossroadsHub
  stepCrossroadsHub(state, { skipCutscene: true }, 0.05);
  assert.equal(state.phase, 'hub_explore');
  assert.equal(state.cutsceneSkipped, true);
});

test('Hub exploration enforces chamber wall bounds [-7.5, 7.5] and central holo-table + NPC collision', () => {
  const state = createCrossroadsHubState({ startInExplore: true });
  assert.equal(state.phase, 'hub_explore');

  // Walk straight forward toward the central holo-table at (0, 0)
  advanceSeconds(state, 3.0, { forward: 1, sprint: true });
  const distToTable = Math.hypot(
    state.player.x - CROSSROADS_CONFIG.holoTable.x,
    state.player.z - CROSSROADS_CONFIG.holoTable.z
  );
  assert.ok(
    distToTable >= CROSSROADS_CONFIG.holoTable.radius - 1e-6,
    `Expected player outside holo-table radius, got ${distToTable}`
  );

  // Walk hard West (-X) to test outer chamber wall clamping
  state.player.x = -5.0;
  state.player.z = 4.0;
  state.player.yaw = 0;
  advanceSeconds(state, 2.5, { strafe: -1, sprint: true });
  assert.equal(state.player.x, -CROSSROADS_CONFIG.chamberHalfWidth);

  // Walk hard South (+Z) and East (+X) to test opposite walls
  advanceSeconds(state, 5.0, { forward: -1, strafe: 1, sprint: true });
  assert.equal(state.player.z, CROSSROADS_CONFIG.chamberHalfDepth);
  assert.ok(state.player.x <= CROSSROADS_CONFIG.chamberHalfWidth);

  // Test NPC circular collision push-out
  state.player.x = CROSSROADS_CONFIG.npc.x;
  state.player.z = CROSSROADS_CONFIG.npc.z + 1.1;
  state.player.yaw = 0;
  advanceSeconds(state, 1.5, { forward: 1 });
  const distToNpc = Math.hypot(
    state.player.x - CROSSROADS_CONFIG.npc.x,
    state.player.z - CROSSROADS_CONFIG.npc.z
  );
  assert.ok(
    distToNpc >= CROSSROADS_CONFIG.npc.collisionRadius - 1e-6,
    `Expected player outside NPC collision radius, got ${distToNpc}`
  );

  // Test pitch clamping
  stepCrossroadsHub(state, { lookPitchDelta: 10.0 }, 0.05);
  assert.equal(state.player.pitch, CROSSROADS_CONFIG.pitchLimit);
  stepCrossroadsHub(state, { lookPitchDelta: -20.0 }, 0.05);
  assert.equal(state.player.pitch, -CROSSROADS_CONFIG.pitchLimit);
});

test('NPC proximity highlights and interactive dialogue tree advance and branch by topic', () => {
  const state = createCrossroadsHubState({ startInExplore: true });
  // At spawn, out of range of all interactables
  assert.equal(state.proximity.target, null);
  assert.equal(getInteractablePrompt(state), null);

  // Inspect NPC puts player in range of Dr. Elena Vance
  inspectCrossroadsTarget(state, 'npc');
  assert.equal(state.proximity.target, 'npc');
  assert.equal(state.proximity.npcInRange, true);

  const npcPrompt = getInteractablePrompt(state);
  assert.equal(npcPrompt.target, 'npc');
  assert.equal(npcPrompt.action, 'TALK');
  assert.equal(npcPrompt.key, 'E');

  // Press interact to open dialogue
  stepCrossroadsHub(state, { interact: true }, 0.05);
  assert.equal(state.npcDialogue.open, true);
  assert.equal(state.npcDialogue.hasSpoken, true);
  assert.equal(state.npcDialogue.lineIndex, 0);
  assert.equal(state.npcDialogue.text, NPC_DIALOGUE_LINES[0].text);

  // Advance through all dialogue lines
  for (let i = 1; i < NPC_DIALOGUE_LINES.length; i += 1) {
    advanceNpcDialogue(state);
    assert.equal(state.npcDialogue.lineIndex, i);
    assert.equal(state.npcDialogue.text, NPC_DIALOGUE_LINES[i].text);
  }
  assert.equal(state.npcDialogue.completedBriefing, true);

  // Topic selection jumps to dedicated branch dossiers
  selectDialogueTopic(state, 'descend');
  assert.equal(state.npcDialogue.activeTopic, 'descend');
  assert.equal(state.npcDialogue.text, NPC_DIALOGUE_TOPICS.descend.text);
  assert.equal(state.npcDialogue.highlight, 'descend');

  selectDialogueTopic(state, 'ascend');
  assert.equal(state.npcDialogue.activeTopic, 'ascend');
  assert.equal(state.npcDialogue.text, NPC_DIALOGUE_TOPICS.ascend.text);
  assert.equal(state.npcDialogue.highlight, 'ascend');

  // Close dialogue cleanly
  closeNpcDialogue(state);
  assert.equal(state.npcDialogue.open, false);
});

test('Proximity detection distinguishes Descend S-4 Airlock vs Ascend Matrix Conduit', () => {
  const state = createCrossroadsHubState({ startInExplore: true });

  // Move near Descend bay (South-West)
  state.player.x = CROSSROADS_CONFIG.descendBay.x + 1.4;
  state.player.z = CROSSROADS_CONFIG.descendBay.z;
  stepCrossroadsHub(state, {}, 0.05);

  assert.equal(state.proximity.target, 'descend');
  assert.equal(state.proximity.descendInRange, true);
  assert.equal(state.proximity.ascendInRange, false);
  const descendPrompt = getInteractablePrompt(state);
  assert.equal(descendPrompt.target, 'descend');
  assert.equal(descendPrompt.branch, 'descend');
  assert.equal(descendPrompt.action, 'DESCEND');

  // Move near Ascend bay (North-East)
  state.player.x = CROSSROADS_CONFIG.ascendBay.x - 1.4;
  state.player.z = CROSSROADS_CONFIG.ascendBay.z;
  stepCrossroadsHub(state, {}, 0.05);

  assert.equal(state.proximity.target, 'ascend');
  assert.equal(state.proximity.ascendInRange, true);
  assert.equal(state.proximity.descendInRange, false);
  const ascendPrompt = getInteractablePrompt(state);
  assert.equal(ascendPrompt.target, 'ascend');
  assert.equal(ascendPrompt.branch, 'ascend');
  assert.equal(ascendPrompt.action, 'ASCEND');
});

test('Launch sequences complete cleanly for both descend and ascend branches', () => {
  // 1. DESCEND branch
  const descendState = createCrossroadsHubState({ startInExplore: true });
  chooseCrossroadsPath(descendState, 'invalid_branch');
  assert.equal(descendState.phase, 'hub_explore');
  assert.equal(descendState.selectedBranch, null);

  chooseCrossroadsPath(descendState, 'descend');
  assert.equal(descendState.phase, 'launching_descend');
  assert.equal(descendState.selectedBranch, 'descend');
  assert.equal(descendState.launchProgress, 0);
  assert.equal(descendState.completed, false);

  advanceSeconds(descendState, CROSSROADS_CONFIG.launchDuration * 0.5);
  assert.ok(descendState.launchProgress > 0.4 && descendState.launchProgress < 0.6);
  assert.equal(descendState.completed, false);
  const midDescendCam = getCameraPose(descendState);
  assert.ok(midDescendCam.pitch < -0.2);

  advanceSeconds(descendState, CROSSROADS_CONFIG.launchDuration * 0.6);
  assert.equal(descendState.launchProgress, 1);
  assert.equal(descendState.completed, true);
  assert.equal(descendState.selectedBranch, 'descend');
  assert.equal(descendState.lastEvent, 'launch_descend_completed');
  const endDescendCam = getCameraPose(descendState);
  assert.ok(endDescendCam.y < -3.0, 'Descend camera should drop below floor level');

  // 2. ASCEND branch via proximity interact
  const ascendState = createCrossroadsHubState({ startInExplore: true });
  ascendState.player.x = CROSSROADS_CONFIG.ascendBay.x - 1.0;
  ascendState.player.z = CROSSROADS_CONFIG.ascendBay.z;
  stepCrossroadsHub(ascendState, { interact: true }, 0.05);
  assert.equal(ascendState.phase, 'launching_ascend');
  assert.equal(ascendState.selectedBranch, 'ascend');
  assert.equal(ascendState.completed, false);

  advanceSeconds(ascendState, CROSSROADS_CONFIG.launchDuration + 0.2);
  assert.equal(ascendState.launchProgress, 1);
  assert.equal(ascendState.completed, true);
  assert.equal(ascendState.selectedBranch, 'ascend');
  assert.equal(ascendState.lastEvent, 'launch_ascend_completed');
  const endAscendCam = getCameraPose(ascendState);
  assert.ok(endAscendCam.y > 9.0, 'Ascend camera should rise above ceiling conduit');
});
