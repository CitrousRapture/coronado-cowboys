// Pure geometry and state machine for PC Mouse & Gamepad Manual Full-Screen Gun Aiming.
// Zero DOM dependencies for deterministic unit testing.

/**
 * Computes the visible viewport rectangle in world coordinates, with optional small margin.
 */
export function getViewportWorldBounds(camX, camY, W, H, pad = 14) {
  const halfW = (W || 0) * 0.5 + pad;
  const halfH = (H || 0) * 0.5 + pad;
  return {
    minX: camX - halfW,
    maxX: camX + halfW,
    minY: camY - halfH,
    maxY: camY + halfH
  };
}

/**
 * Casts a ray from (originX, originY) along (dirX, dirY) and returns the exit point on bounds.
 */
export function rayToViewportEdge(originX, originY, dirX, dirY, bounds) {
  const len = Math.hypot(dirX, dirY);
  const ux = len > 1e-6 ? dirX / len : 0;
  const uy = len > 1e-6 ? dirY / len : -1;

  let tMin = Infinity;

  if (Math.abs(ux) > 1e-6) {
    const tx1 = (bounds.minX - originX) / ux;
    const tx2 = (bounds.maxX - originX) / ux;
    if (tx1 > 0 && tx1 < tMin) tMin = tx1;
    if (tx2 > 0 && tx2 < tMin) tMin = tx2;
  }
  if (Math.abs(uy) > 1e-6) {
    const ty1 = (bounds.minY - originY) / uy;
    const ty2 = (bounds.maxY - originY) / uy;
    if (ty1 > 0 && ty1 < tMin) tMin = ty1;
    if (ty2 > 0 && ty2 < tMin) tMin = ty2;
  }

  if (!Number.isFinite(tMin) || tMin <= 0) {
    tMin = Math.max(200, Math.hypot((bounds.maxX - bounds.minX) * 0.5, (bounds.maxY - bounds.minY) * 0.5));
  }

  return {
    x: originX + ux * tMin,
    y: originY + uy * tMin,
    dist: tMin
  };
}

/**
 * Two-stage viewport-clamped Pipper-Aperture + Full-Screen Ray-Corridor hitscan target resolver.
 * - Strictly enforces viewport bounds so off-screen enemies cannot be sniped blindly.
 * - Preserves trawler targeting regardless of altitude plane.
 * - Tracks opposite-altitude enemy directly under pipper as altMismatchTarget for the ALT cue.
 * - Converts gunRangeMult > 1 into a wider lock aperture so range-tree nodes stay valuable.
 */
export function resolveManualGunTargets({
  originX,
  originY,
  aimWorldX,
  aimWorldY,
  aimAngle = -Math.PI / 2,
  bounds,
  enemies = [],
  discoveries = [],
  playerPlane = 1,
  gunRangeMult = 1,
  directionalOnly = false
}) {
  const startX = originX;
  const startY = originY;
  const rdx = aimWorldX - startX;
  const rdy = aimWorldY - startY;
  const rayLen = Math.hypot(rdx, rdy);
  const ux = directionalOnly
    ? Math.cos(aimAngle)
    : (rayLen > 1e-3 ? rdx / rayLen : Math.cos(aimAngle));
  const uy = directionalOnly
    ? Math.sin(aimAngle)
    : (rayLen > 1e-3 ? rdy / rayLen : Math.sin(aimAngle));

  const rangeBonus = Math.max(0, (gunRangeMult || 1) - 1);
  const pipperPad = 26 + rangeBonus * 28;
  const corridorPad = directionalOnly
    ? (24 + rangeBonus * 22)
    : (14 + rangeBonus * 12);

  const scored = [];
  let altMismatch = null;
  let altMismatchScore = Infinity;

  const isCircleVisible = (cx, cy, cr) => (
    cx >= bounds.minX - cr &&
    cx <= bounds.maxX + cr &&
    cy >= bounds.minY - cr &&
    cy <= bounds.maxY + cr
  );

  const scoreCircle = (cx, cy, cr, planeMatches) => {
    // Strict full-screen visibility gate
    if (!isCircleVisible(cx, cy, cr)) {
      return { matchScore: Infinity, mismatchScore: Infinity };
    }

    if (directionalOnly) {
      // Pure directional firing lane from the jet along (ux, uy) across the visible screen
      const ex = cx - startX;
      const ey = cy - startY;
      const proj = ex * ux + ey * uy;
      if (proj <= 0) return { matchScore: Infinity, mismatchScore: Infinity };
      const perpSq = Math.max(0, (ex * ex + ey * ey) - proj * proj);
      const coneSpread = proj * 0.115; // ~6.5 deg half-angle directional corridor
      const corLim = cr + corridorPad + coneSpread;
      if (perpSq > corLim * corLim) return { matchScore: Infinity, mismatchScore: Infinity };

      const laneScore = proj + perpSq * 0.008;
      return planeMatches
        ? { matchScore: laneScore, mismatchScore: Infinity }
        : { matchScore: Infinity, mismatchScore: laneScore };
    }

    const pdx = cx - aimWorldX;
    const pdy = cy - aimWorldY;
    const pipDistSq = pdx * pdx + pdy * pdy;
    const pipLim = cr + pipperPad;

    // Track opposite-altitude target directly under the pipper for the ALT swap cue
    if (!planeMatches) {
      return pipDistSq <= pipLim * pipLim
        ? { matchScore: Infinity, mismatchScore: pipDistSq }
        : { matchScore: Infinity, mismatchScore: Infinity };
    }

    // Stage 1: Pipper Aperture lock (highest priority)
    if (pipDistSq <= pipLim * pipLim) {
      return { matchScore: pipDistSq, mismatchScore: Infinity };
    }

    // Stage 2: Full-screen Ray-Corridor from muzzle through pipper toward viewport edge
    const ex = cx - startX;
    const ey = cy - startY;
    const proj = ex * ux + ey * uy;
    if (proj > 0) {
      const perpSq = Math.max(0, (ex * ex + ey * ey) - proj * proj);
      const corLim = cr + corridorPad;
      if (perpSq <= corLim * corLim) {
        const score = 1e7 + Math.abs(proj - rayLen) * 50 + perpSq;
        return { matchScore: score, mismatchScore: Infinity };
      }
    }

    return { matchScore: Infinity, mismatchScore: Infinity };
  };

  const evalCandidate = (e, isTrawler) => {
    if (!e || e.hp <= 0) return;
    const er = e.r || (isTrawler ? 42 : 18);
    const planeMatches = isTrawler || Boolean(e.dualPlaneTarget) || e.plane === playerPlane;

    const mainRes = scoreCircle(e.x, e.y, er, planeMatches);
    let bestMatch = mainRes.matchScore;
    let bestMismatch = mainRes.mismatchScore;

    // Multi-part bosses expose outer turrets/subsystems (Bear, Sokol, Vlastitel, Zubr, Ekranoplan, Zone 4, Hormuz)
    const subList = (e.isHormuzBoss && e.hzSys && Array.isArray(e.hzSys.subsystems)) ? e.hzSys.subsystems
      : (e.isMultiPartBear && e.bearSys && !e.bearSys.enraged ? e.bearSys.turrets
      : (e.isMultiPartSokol && e.sokolSys && !e.sokolSys.enraged ? e.sokolSys.turrets
      : (e.isMultiPartVlastitel && e.vlastitelSys && !e.vlastitelSys.enraged ? e.vlastitelSys.subsystems
      : (e.isMultiPartZubr && e.zubrSys && !e.zubrSys.enraged ? e.zubrSys.subsystems
      : (e.isMultiPartEkranoplan && e.ekSys && !e.ekSys.enraged ? e.ekSys.subsystems
      : (e.isMultiPartZone4 && e.z4Sys && !e.z4Sys.enraged ? e.z4Sys.subsystems : null))))));
    if (Array.isArray(subList)) {
      for (let si = 0; si < subList.length; si++) {
        const sub = subList[si];
        if (!sub || sub.destroyed || sub.alive === false || sub.hp <= 0) continue;
        if (!Number.isFinite(sub.wx) || !Number.isFinite(sub.wy)) continue;
        const subRes = scoreCircle(sub.wx, sub.wy, sub.r || sub.radius || 32, planeMatches);
        if (subRes.matchScore < bestMatch) bestMatch = subRes.matchScore;
        if (subRes.mismatchScore < bestMismatch) bestMismatch = subRes.mismatchScore;
      }
    }

    if (bestMatch < Infinity) {
      scored.push({ target: e, score: bestMatch });
    } else if (bestMismatch < altMismatchScore) {
      altMismatchScore = bestMismatch;
      altMismatch = e;
    }
  };

  for (let i = 0; i < enemies.length; i++) {
    evalCandidate(enemies[i], false);
  }
  if (discoveries && discoveries.length) {
    for (let i = 0; i < discoveries.length; i++) {
      if (discoveries[i] && discoveries[i].kind === 'trawler') {
        evalCandidate(discoveries[i], true);
      }
    }
  }

  if (scored.length > 1) {
    scored.sort((a, b) => a.score - b.score);
  }

  const targets = scored.map((s) => s.target);
  const lockedTarget = targets[0] || null;
  const altMismatchTarget = lockedTarget ? null : altMismatch;

  return {
    targets,
    lockedTarget,
    altMismatchTarget,
    startX,
    startY,
    ux,
    uy
  };
}

function wrapAngleDiff(target, current) {
  let d = target - current;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function createManualAimController() {
  let mouseFireDown = false;
  let gamepadFireDown = false;
  let touchFireDown = false;
  let lastManualSource = 'mouse';
  let anchorMouseX = null;
  let anchorMouseY = null;
  let pendingModeSwitch = null; // 'manual' | 'auto' | null
  let gamepadAimMode = 'directional'; // 'directional' (Chud Points Way) | 'pipper' (Cracked Drone Operator)

  const state = {
    mode: 'auto',
    active: false,
    locked: false,
    rangeUnlocked: false,
    source: 'none',
    aimStyle: 'pipper', // 'pipper' (mouse or Cracked Drone Operator pad) | 'directional' (Chud Points Way pad or mobile right D-pad)
    gamepadAimMode: 'directional',
    firing: false,
    autoFireOnLock: true,
    screenX: 0,
    screenY: 0,
    worldX: 0,
    worldY: 0,
    angle: -Math.PI / 2,
    rawAngle: -Math.PI / 2,
    stickMag: 0,
    lockedTarget: null,
    altMismatchTarget: null,
    recoil: 0,
    hitFlash: 0,
    hitWasCrit: false,
    rangeRingFade: 1,
    manualTransitionPulse: 0,
    altHintLabel: 'E'
  };

  function resolveAimStyle(source) {
    if (source === 'touchpad') return 'directional';
    if (source === 'gamepad') return gamepadAimMode === 'pipper' ? 'pipper' : 'directional';
    return 'pipper';
  }

  function setGamepadAimMode(mode) {
    const next = mode === 'pipper' ? 'pipper' : 'directional';
    gamepadAimMode = next;
    state.gamepadAimMode = next;
    if (state.active && state.source === 'gamepad') {
      state.aimStyle = resolveAimStyle('gamepad');
    }
    return gamepadAimMode;
  }

  function engageManual(source, lockFlag = false) {
    const wasActive = state.active;
    state.mode = 'manual';
    state.active = true;
    state.rangeUnlocked = true;
    state.source = source || lastManualSource || 'mouse';
    state.aimStyle = resolveAimStyle(state.source);
    lastManualSource = state.source;
    if (lockFlag) state.locked = true;
    if (!wasActive) {
      state.manualTransitionPulse = 1.0;
      pendingModeSwitch = 'manual';
    }
  }

  function disengageToAuto(emitBanner = true) {
    const wasActive = state.active;
    state.mode = 'auto';
    state.active = false;
    state.locked = false;
    state.rangeUnlocked = false;
    state.source = 'none';
    state.aimStyle = 'pipper';
    state.firing = false;
    state.stickMag = 0;
    state.lockedTarget = null;
    state.altMismatchTarget = null;
    mouseFireDown = false;
    gamepadFireDown = false;
    touchFireDown = false;
    anchorMouseX = null;
    anchorMouseY = null;
    if (wasActive && emitBanner) {
      pendingModeSwitch = 'auto';
    }
  }

  function clampScreen(x, y, W, H) {
    const maxW = Math.max(1, W || 1280);
    const maxH = Math.max(1, H || 800);
    return {
      x: Math.max(0, Math.min(maxW, x)),
      y: Math.max(0, Math.min(maxH, y))
    };
  }

  function onMouseMove(screenX, screenY, W = 1280, H = 800) {
    const pt = clampScreen(screenX, screenY, W, H);
    state.screenX = pt.x;
    state.screenY = pt.y;

    if (!state.active) {
      if (anchorMouseX === null || anchorMouseY === null) {
        anchorMouseX = pt.x;
        anchorMouseY = pt.y;
        return;
      }
      if (Math.hypot(pt.x - anchorMouseX, pt.y - anchorMouseY) >= 6 || mouseFireDown) {
        engageManual('mouse', false);
      }
    } else {
      state.source = 'mouse';
      state.aimStyle = 'pipper';
      lastManualSource = 'mouse';
    }
  }

  function onMouseButton(button, down) {
    if (button !== 0) return;
    mouseFireDown = Boolean(down);
    if (mouseFireDown) {
      engageManual('mouse', false);
    }
    state.firing = state.active && (mouseFireDown || gamepadFireDown || touchFireDown);
  }

  function applyDirectionalAim(aimX, aimY, aimMag, fireHeld, playerScreenX, playerScreenY, W = 1280, H = 800, dt = 1 / 60, source = 'gamepad') {
    const mag = Math.max(0, Math.min(1, aimMag || 0));
    state.stickMag = mag;
    const isActiveFire = Boolean(fireHeld) || mag > 0.12;
    if (source === 'touchpad') {
      touchFireDown = isActiveFire;
      gamepadFireDown = false;
    } else {
      gamepadFireDown = isActiveFire;
      touchFireDown = false;
    }

    const screenBounds = { minX: 14, maxX: Math.max(28, W - 14), minY: 14, maxY: Math.max(28, H - 14) };

    if (mag > 0.01) {
      engageManual(source, false);
      const len = Math.hypot(aimX, aimY) || 1;
      const ux = aimX / len;
      const uy = aimY / len;
      state.rawAngle = Math.atan2(uy, ux);
      const edge = rayToViewportEdge(playerScreenX, playerScreenY, ux, uy, screenBounds);
      state.screenX = Math.max(14, Math.min(W - 14, edge.x));
      state.screenY = Math.max(14, Math.min(H - 14, edge.y));
    } else if (fireHeld && !state.active) {
      engageManual(source, false);
      const ux = Math.cos(state.rawAngle);
      const uy = Math.sin(state.rawAngle);
      const edge = rayToViewportEdge(playerScreenX, playerScreenY, ux, uy, screenBounds);
      state.screenX = Math.max(14, Math.min(W - 14, edge.x));
      state.screenY = Math.max(14, Math.min(H - 14, edge.y));
    } else if (state.active && state.aimStyle === 'directional') {
      const ux = Math.cos(state.angle);
      const uy = Math.sin(state.angle);
      const edge = rayToViewportEdge(playerScreenX, playerScreenY, ux, uy, screenBounds);
      state.screenX = Math.max(14, Math.min(W - 14, edge.x));
      state.screenY = Math.max(14, Math.min(H - 14, edge.y));
    }

    state.firing = state.active && (mouseFireDown || gamepadFireDown || touchFireDown);
  }

  function applyGamepadPipperAim(aimX, aimY, aimMag, fireHeld, playerScreenX, playerScreenY, W = 1280, H = 800, dt = 1 / 60) {
    gamepadFireDown = Boolean(fireHeld);
    touchFireDown = false;
    state.stickMag = Math.max(0, Math.min(1, aimMag || 0));

    if (state.stickMag > 0.01) {
      engageManual('gamepad', false);
      const len = Math.hypot(aimX, aimY) || 1;
      const ux = aimX / len;
      const uy = aimY / len;
      const screenBounds = { minX: 18, maxX: Math.max(36, W - 18), minY: 18, maxY: Math.max(36, H - 18) };
      const edge = rayToViewportEdge(playerScreenX, playerScreenY, ux, uy, screenBounds);
      // Cracked Drone Operator mode: full-screen LCOS pipper smoothly positioned by stick deflection
      const minStandOff = Math.min(edge.dist, 120);
      const maxStandOff = Math.min(edge.dist, Math.max(240, Math.hypot(W, H) * 0.46));
      const targetDist = minStandOff + (maxStandOff - minStandOff) * state.stickMag;
      const targetX = Math.max(14, Math.min(W - 14, playerScreenX + ux * targetDist));
      const targetY = Math.max(14, Math.min(H - 14, playerScreenY + uy * targetDist));
      const lerp = Math.min(1, (dt || 1 / 60) * 26);
      if (state.screenX === 0 && state.screenY === 0) {
        state.screenX = targetX;
        state.screenY = targetY;
      } else {
        state.screenX += (targetX - state.screenX) * lerp;
        state.screenY += (targetY - state.screenY) * lerp;
      }
      state.rawAngle = Math.atan2(uy, ux);
    } else if (gamepadFireDown && !state.active) {
      engageManual('gamepad', false);
      const ux = Math.cos(state.rawAngle);
      const uy = Math.sin(state.rawAngle);
      const pt = clampScreen(playerScreenX + ux * 220, playerScreenY + uy * 220, W, H);
      state.screenX = pt.x;
      state.screenY = pt.y;
    }

    state.firing = state.active && (mouseFireDown || gamepadFireDown || touchFireDown);
  }

  function onGamepadAim(aimX, aimY, aimMag, fireHeld, playerScreenX, playerScreenY, W = 1280, H = 800, dt = 1 / 60) {
    if (gamepadAimMode === 'pipper') {
      applyGamepadPipperAim(aimX, aimY, aimMag, fireHeld, playerScreenX, playerScreenY, W, H, dt);
    } else {
      applyDirectionalAim(aimX, aimY, aimMag, fireHeld, playerScreenX, playerScreenY, W, H, dt, 'gamepad');
    }
  }

  function onTouchAim(aimX, aimY, aimMag, held, playerScreenX, playerScreenY, W = 1280, H = 800, dt = 1 / 60) {
    if (!held) {
      touchFireDown = false;
      state.stickMag = 0;
      state.firing = state.active && (mouseFireDown || gamepadFireDown);
      return;
    }
    applyDirectionalAim(aimX, aimY, aimMag, true, playerScreenX, playerScreenY, W, H, dt, 'touchpad');
  }

  function toggleManual(defaultScreenX = 640, defaultScreenY = 300, source = null) {
    if (state.active) {
      disengageToAuto(true);
    } else {
      if (state.screenX === 0 && state.screenY === 0) {
        state.screenX = defaultScreenX;
        state.screenY = defaultScreenY;
      }
      engageManual(source || lastManualSource || 'mouse', true);
    }
    return state.active;
  }

  function setManualEnabled(enabled, source = 'mouse', screenX = null, screenY = null) {
    if (enabled) {
      if (typeof screenX === 'number' && typeof screenY === 'number') {
        state.screenX = screenX;
        state.screenY = screenY;
      }
      engageManual(source || 'mouse', true);
    } else {
      disengageToAuto(true);
    }
    return state.active;
  }

  function notifyFired() {
    state.recoil = Math.min(1, state.recoil + 0.75);
  }

  function notifyHit(wasCrit = false) {
    state.hitFlash = 1.0;
    state.hitWasCrit = Boolean(wasCrit);
  }

  function clearTriggers() {
    mouseFireDown = false;
    gamepadFireDown = false;
    touchFireDown = false;
    state.firing = false;
  }

  function resetToAuto() {
    disengageToAuto(false);
    state.rangeRingFade = 1;
    state.manualTransitionPulse = 0;
    state.recoil = 0;
    state.hitFlash = 0;
    pendingModeSwitch = null;
  }

  function setAltHintLabel(label) {
    state.altHintLabel = label || 'E';
  }

  function consumeModeSwitch() {
    const sw = pendingModeSwitch;
    pendingModeSwitch = null;
    return sw;
  }

  function update(dt, {
    mode = 'playing',
    superActive = false,
    playerX = 0,
    playerY = 0,
    playerHeading = -Math.PI / 2,
    camX = 0,
    camY = 0,
    W = 1280,
    H = 800
  } = {}) {
    const step = Math.max(0, Math.min(0.1, dt || 1 / 60));

    // Clamp screen coords to viewport
    if (state.screenX === 0 && state.screenY === 0 && W > 0 && H > 0) {
      state.screenX = W * 0.5;
      state.screenY = H * 0.35;
    } else {
      state.screenX = Math.max(0, Math.min(W, state.screenX));
      state.screenY = Math.max(0, Math.min(H, state.screenY));
    }

    if (mode !== 'playing') {
      mouseFireDown = false;
      gamepadFireDown = false;
      touchFireDown = false;
      state.firing = false;
      state.lockedTarget = null;
      state.altMismatchTarget = null;
      return state;
    }

    state.firing = state.active && !superActive && (mouseFireDown || gamepadFireDown || touchFireDown);

    if (state.active && state.aimStyle === 'directional') {
      // Smooth angular tracking directly from stick/D-pad bearing without drifting as the jet flies
      const diff = wrapAngleDiff(state.rawAngle, state.angle);
      state.angle += diff * Math.min(1, step * 32);
      while (state.angle > Math.PI) state.angle -= Math.PI * 2;
      while (state.angle < -Math.PI) state.angle += Math.PI * 2;

      const vpBounds = getViewportWorldBounds(camX, camY, W, H, -14);
      const edge = rayToViewportEdge(playerX, playerY, Math.cos(state.angle), Math.sin(state.angle), vpBounds);
      state.worldX = edge.x;
      state.worldY = edge.y;
      state.screenX = Math.max(0, Math.min(W, W * 0.5 + (edge.x - camX)));
      state.screenY = Math.max(0, Math.min(H, H * 0.5 + (edge.y - camY)));
    } else {
      // Exact shake-free screen-to-world conversion (Mouse & Cracked Drone Operator Pipper mode)
      state.worldX = camX + (state.screenX - W * 0.5);
      state.worldY = camY + (state.screenY - H * 0.5);

      const dx = state.worldX - playerX;
      const dy = state.worldY - playerY;
      if (Math.hypot(dx, dy) > 2) {
        state.rawAngle = Math.atan2(dy, dx);
      } else {
        state.rawAngle = playerHeading;
      }

      const diff = wrapAngleDiff(state.rawAngle, state.angle);
      state.angle += diff * Math.min(1, step * 28);
      while (state.angle > Math.PI) state.angle -= Math.PI * 2;
      while (state.angle < -Math.PI) state.angle += Math.PI * 2;
    }

    // Visual decays
    state.recoil = Math.max(0, state.recoil - step * 14);
    state.hitFlash = Math.max(0, state.hitFlash - step * 9);
    state.manualTransitionPulse = Math.max(0, state.manualTransitionPulse - step * 2.3);

    const targetFade = state.active ? 0 : 1;
    if (state.rangeRingFade < targetFade) {
      state.rangeRingFade = Math.min(targetFade, state.rangeRingFade + step * 3.8);
    } else if (state.rangeRingFade > targetFade) {
      state.rangeRingFade = Math.max(targetFade, state.rangeRingFade - step * 3.8);
    }

    if (superActive) {
      state.lockedTarget = null;
      state.altMismatchTarget = null;
    }

    return state;
  }

  function getState() {
    return state;
  }

  return {
    onMouseMove,
    onMouseButton,
    onGamepadAim,
    onTouchAim,
    setGamepadAimMode,
    toggleManual,
    setManualEnabled,
    notifyFired,
    notifyHit,
    clearTriggers,
    resetToAuto,
    setAltHintLabel,
    consumeModeSwitch,
    update,
    getState
  };
}
