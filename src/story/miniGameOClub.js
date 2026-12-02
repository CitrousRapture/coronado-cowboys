// Coronado Cowboys - Retro Arcade Mini-Game #3: O-Club Rhythm (1986 Miramar Jukebox)
// 4-Lane Neon Synthwave Rhythm Game (A / S / D / F or Arrow Keys or Touch/Pointer!)

import { pickBestStoryGrade } from '../data/storyMissions.js';
import { computeOClubGrade } from './storyHelpers.js';

export function createOClubMiniGame(deps) {
  const {
    getState,
    setState,
    createInitialState,
    getView,
    getCtx,
    canvas,
    hudLayer,
    getActiveScheme,
    getGpFrame,
    getActiveGlyphs,
    syncMiniGameTouchHud,
    fillOutlinedText,
    AudioFX,
    hideAllMajorOverlays,
    getStoryProgress,
    flushPendingCareerXP,
    saveProfile,
    showStoryResultModal,
    onNextMission
  } = deps;

  let oclubState = null;
  let eventsBound = false;

  function startOClubMiniGame() {
    hideAllMajorOverlays();
    if (hudLayer) {
      hudLayer.classList.add('hidden');
      hudLayer.classList.remove('flex');
    }
    let state = getState();
    if (!state) {
      state = createInitialState('minigame_oclub');
      setState(state);
    }
    state.mode = 'minigame_oclub';
    state.storyMode = null;

    const notes = [];
    const pattern = [0, 1, 2, 3, 2, 1, 0, 2, 1, 3, 2, 0, 3, 1, 2, 3];
    let t = 1.6;
    for (let i = 0; i < 44; i++) {
      const lane = pattern[i % pattern.length];
      notes.push({ lane, hitTime: t, hit: false, missed: false });
      if (i % 8 === 7) notes.push({ lane: (lane + 2) % 4, hitTime: t, hit: false, missed: false });
      t += (i % 4 === 3) ? 0.62 : 0.48;
    }
    oclubState = {
      time: 0,
      duration: t + 1.8,
      notes,
      score: 0,
      combo: 0,
      maxCombo: 0,
      hits: 0,
      misses: 0,
      hype: 50,
      laneFlash: [0, 0, 0, 0],
      hitSparks: [],
      judgeText: `PRESS ${getActiveGlyphs().oclubLanes} ON THE BEAT!`,
      judgeColor: '#fde047',
      judgeTimer: 2.6,
      finished: false
    };
    syncMiniGameTouchHud(null);
    const ex = document.getElementById('minigameExitBtn');
    if (ex) ex.classList.remove('hidden');
    AudioFX.playTrack('dangerzone', false);
    AudioFX.armed();
  }

  function triggerOClubLane(lane) {
    const os = oclubState;
    if (!os || os.finished || lane < 0 || lane > 3) return;
    os.laneFlash[lane] = 1.0;
    const laneCols = ['#f43f5e', '#38bdf8', '#4ade80', '#fde047'];
    let best = null, bestErr = 999;
    for (const n of os.notes) {
      if (n.hit || n.missed || n.lane !== lane) continue;
      const err = Math.abs(n.hitTime - os.time);
      if (err < bestErr) { bestErr = err; best = n; }
    }
    if (best && bestErr <= 0.22) {
      best.hit = true;
      os.hits++;
      os.combo++;
      if (os.combo > os.maxCombo) os.maxCombo = os.combo;
      const perfect = bestErr <= 0.095;
      os.score += (perfect ? 200 : 120) + Math.min(200, os.combo * 10);
      os.hype = Math.min(100, os.hype + (perfect ? 5 : 3));
      os.judgeText = perfect ? `★ PERFECT! (${os.combo}×) ★` : `GOOD! (${os.combo}×)`;
      os.judgeColor = perfect ? '#4ade80' : '#38bdf8';
      os.judgeTimer = 0.65;
      const burstCount = perfect ? 14 : 8;
      for (let k = 0; k < burstCount && os.hitSparks.length < 72; k++) {
        const ang = (Math.PI * 2 * k) / burstCount + (Math.random() - 0.5) * 0.4;
        const spd = (perfect ? 130 : 85) + Math.random() * 70;
        os.hitSparks.push({
          lane,
          ox: 0,
          oy: 0,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          life: 0.42,
          maxLife: 0.42,
          color: perfect && k % 2 === 0 ? '#ffffff' : laneCols[lane]
        });
      }
      AudioFX.pickup(lane + (perfect ? 2 : 0));
    } else {
      os.combo = 0;
      os.hype = Math.max(0, os.hype - 4);
      os.judgeText = 'OFF BEAT!';
      os.judgeColor = '#fb7185';
      os.judgeTimer = 0.45;
      AudioFX.click();
    }
  }

  function finishOClubMiniGame() {
    const os = oclubState;
    syncMiniGameTouchHud(null);
    const ex = document.getElementById('minigameExitBtn');
    if (ex) ex.classList.add('hidden');
    const state = getState();
    if (state) state.mode = 'title';
    const total = Math.max(1, os.notes.length);
    const acc = Math.round((os.hits / total) * 100);
    const grade = computeOClubGrade({ accuracyPct: acc, maxCombo: os.maxCombo, score: os.score });
    const sp = getStoryProgress();
    sp.mg3Best = pickBestStoryGrade(sp.mg3Best, grade);
    const cDebrief = flushPendingCareerXP(acc >= 60 ? 190 : 100);
    saveProfile();

    showStoryResultModal({
      badge: '★ O-CLUB RHYTHM COMPLETE ★',
      rank: grade,
      title: acc >= 60 ? 'BROUGHT DOWN THE HOUSE!' : 'TOUGH CROWD AT THE O-CLUB!',
      desc: acc >= 60
        ? "The whole Miramar Officers' Club was singing along! Suddenly the red alert phone rings: Soviet bombers are probing the San Diego coast. Next up: The Coronado Line!"
        : 'Not quite Carnegie Hall, Maverick. Hit the pads right as the neon bars cross the glowing strike line!',
      stats: `SCORE: ${os.score.toLocaleString()} • ACCURACY: ${acc}% • MAX COMBO: ${os.maxCombo}× • +${cDebrief ? cDebrief.awarded : 150} CAREER XP`,
      primaryText: 'NEXT: MISSION 4 (THE CORONADO LINE) ▶',
      onPrimary: () => onNextMission(),
      replayText: '↺ ENCORE SET',
      onReplay: () => startOClubMiniGame()
    });
  }

  function updateOClubMiniGame(dt) {
    const os = oclubState;
    if (!os) return;
    os.time += dt;
    if (os.judgeTimer > 0) os.judgeTimer = Math.max(0, os.judgeTimer - dt);
    for (let i = 0; i < 4; i++) os.laneFlash[i] = Math.max(0, os.laneFlash[i] - dt * 5.5);
    for (let i = os.hitSparks.length - 1; i >= 0; i--) {
      const sp = os.hitSparks[i];
      sp.ox += sp.vx * dt;
      sp.oy += sp.vy * dt;
      sp.vy += 220 * dt;
      sp.life -= dt;
      if (sp.life <= 0) os.hitSparks.splice(i, 1);
    }

    for (const n of os.notes) {
      if (!n.hit && !n.missed && os.time - n.hitTime > 0.24) {
        n.missed = true;
        os.misses++;
        os.combo = 0;
        os.hype = Math.max(0, os.hype - 6);
        os.judgeText = 'MISS!';
        os.judgeColor = '#f43f5e';
        os.judgeTimer = 0.5;
      }
    }
    if (!os.finished && os.time >= os.duration) {
      os.finished = true;
      finishOClubMiniGame();
    }
  }

  function renderOClubMiniGame() {
    const os = oclubState;
    if (!os) return;
    const ctx = getCtx();
    const { W, H } = getView();
    const activeScheme = getActiveScheme();
    const gpFrame = getGpFrame();

    ctx.save();
    const bgG = ctx.createLinearGradient(0, 0, 0, H);
    bgG.addColorStop(0, '#090418');
    bgG.addColorStop(0.55, '#1e1038');
    bgG.addColorStop(1, '#070510');
    ctx.fillStyle = bgG;
    ctx.fillRect(0, 0, W, H);

    const beat = 0.5 + 0.5 * Math.sin(os.time * 8.2);
    const hypeFrac = Math.max(0.15, os.hype / 100);

    // Sweeping O-Club Neon Stage Spotlights
    for (let s = 0; s < 2; s++) {
      ctx.save();
      ctx.translate(s === 0 ? W * 0.18 : W * 0.82, 0);
      ctx.rotate((s === 0 ? 0.35 : -0.35) + Math.sin(os.time * 1.4 + s) * 0.22);
      ctx.fillStyle = s === 0 ? `rgba(244, 63, 94, ${0.10 + beat * 0.09})` : `rgba(56, 189, 248, ${0.10 + beat * 0.09})`;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-96, H); ctx.lineTo(96, H); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // Pulsing 16-Bar Retro Audio Equalizer Spectrum flanking the jukebox stage
    const eqBars = 16;
    const eqBarW = Math.max(8, (W - 40) / eqBars - 6);
    for (let i = 0; i < eqBars; i++) {
      const phase = os.time * (5.5 + (i % 5) * 1.1) + i * 0.72;
      const amp = (0.28 + 0.72 * Math.abs(Math.sin(phase))) * hypeFrac;
      const bh = Math.max(12, amp * H * 0.32);
      const ex = 20 + i * ((W - 40) / eqBars);
      const ey = H - 36 - bh;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(244, 63, 94, 0.20)' : 'rgba(56, 189, 248, 0.20)';
      ctx.fillRect(ex, ey, eqBarW, bh);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 191, 36, 0.45)' : 'rgba(74, 222, 128, 0.45)';
      ctx.fillRect(ex, ey, eqBarW, 3);
    }

    const boardW = Math.min(W * 0.84, 412);
    const laneW = boardW / 4;
    const bx = W * 0.5 - boardW * 0.5;
    const hitY = H * 0.77;
    const laneCols = ['#f43f5e', '#38bdf8', '#4ade80', '#fde047'];
    const laneKeys = activeScheme !== 'kbm'
      ? (gpFrame.brand === 'playstation' ? ['□ / ←', '✕ / ↓', '○ / ↑', '△ / →'] : ['X / ←', 'A / ↓', 'B / ↑', 'Y / →'])
      : ['A / ←', 'S / ↓', 'D / ↑', 'F / →'];

    // 1986 Neon Jukebox Arch Cabinet Frame + Combo Aura Glow!
    const auraCol = os.combo >= 10
      ? `rgba(251, 191, 36, ${0.42 + beat * 0.25})`
      : (os.combo >= 5 ? `rgba(56, 189, 248, ${0.34 + beat * 0.2})` : 'rgba(244, 63, 94, 0.30)');
    ctx.save();
    ctx.strokeStyle = auraCol;
    ctx.lineWidth = os.combo >= 5 ? 8 : 5;
    ctx.beginPath(); ctx.roundRect(bx - 12, 70, boardW + 24, H - 86, [28, 28, 12, 12]); ctx.stroke();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.90)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.82)';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(bx - 6, 74, boardW + 12, H - 94, [24, 24, 10, 10]); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Subtle scrolling beat grid lines inside highway
    const scrollSpeed = (hitY - 90) / 1.45;
    const beatStep = scrollSpeed * 0.48;
    const beatOff = (os.time * scrollSpeed) % beatStep;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.10)';
    ctx.lineWidth = 1;
    for (let gy = 84 + beatOff; gy < hitY; gy += beatStep) {
      ctx.beginPath(); ctx.moveTo(bx, gy); ctx.lineTo(bx + boardW, gy); ctx.stroke();
    }

    for (let i = 0; i < 4; i++) {
      const lx = bx + i * laneW;
      if (os.laneFlash[i] > 0.02) {
        ctx.fillStyle = laneCols[i];
        ctx.globalAlpha = os.laneFlash[i] * 0.32;
        ctx.fillRect(lx + 2, 78, laneW - 4, H - 102);
        ctx.globalAlpha = 1;
      }
      if (i > 0) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(lx, 78); ctx.lineTo(lx, H - 24); ctx.stroke();
      }

      // Glowing strike receptor pad
      ctx.fillStyle = os.laneFlash[i] > 0.2 ? laneCols[i] : 'rgba(15, 23, 42, 0.94)';
      ctx.strokeStyle = laneCols[i]; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(lx + 8, hitY - 18, laneW - 16, 36, 8); ctx.fill(); ctx.stroke();
      ctx.font = '900 10.5px Orbitron, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = os.laneFlash[i] > 0.2 ? '#020617' : laneCols[i];
      ctx.fillText(laneKeys[i], lx + laneW * 0.5, hitY + 4);
    }

    // Falling Neon Synth Notes
    for (const n of os.notes) {
      if (n.hit || n.missed) continue;
      const dtHit = n.hitTime - os.time;
      if (dtHit > 1.55 || dtHit < -0.25) continue;
      const ny = hitY - dtHit * scrollSpeed;
      const lx = bx + n.lane * laneW;
      ctx.fillStyle = laneCols[n.lane];
      ctx.beginPath(); ctx.roundRect(lx + 10, ny - 11, laneW - 20, 22, 6); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(lx + 16, ny - 3, laneW - 32, 4);
    }

    // Hit-Burst Particle Sparks!
    for (const sp of os.hitSparks) {
      const sx = bx + (sp.lane + 0.5) * laneW + sp.ox;
      const sy = hitY + sp.oy;
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
      ctx.fillStyle = sp.color;
      ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Animated O-Club Crowd Silhouettes bouncing to the beat along left & right stage floor
    const crowdCount = Math.max(6, Math.floor(W / 68));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    for (let c = 0; c < crowdCount; c++) {
      const cxPos = (c + 0.5) * (W / crowdCount);
      if (cxPos > bx - 18 && cxPos < bx + boardW + 18) continue;
      const bounce = Math.abs(Math.sin(os.time * 8.2 + c * 1.1)) * (5 + hypeFrac * 9);
      const cyPos = H - 10 - bounce;
      ctx.beginPath(); ctx.arc(cxPos, cyPos - 18, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cxPos, cyPos + 4, 15, 16, 0, Math.PI, 0); ctx.fill();
    }

    // Top Jukebox Scoreboard & Hype Meter (cleared of #minigameExitBtn)
    const sbW = Math.min(370, W - 260);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.72)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(W * 0.5 - sbW * 0.5, 10, sbW, 52, 10); ctx.fill(); ctx.stroke();
    ctx.font = `900 ${sbW < 310 ? 10 : 12}px Orbitron, sans-serif`; ctx.textAlign = 'center';
    fillOutlinedText(`O-CLUB JUKEBOX • ${os.score.toLocaleString()} PTS • ${os.combo}×`, W * 0.5, 32, '#fde047', '#000', 3);
    const hmW = Math.min(220, sbW - 40);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(W * 0.5 - hmW * 0.5, 42, hmW, 10);
    ctx.fillStyle = os.hype >= 75 ? '#4ade80' : (os.hype >= 40 ? '#38bdf8' : '#f43f5e');
    ctx.fillRect(W * 0.5 - hmW * 0.5, 42, (hmW * os.hype) / 100, 10);

    if (os.judgeTimer > 0 && os.judgeText) {
      ctx.font = '900 15px Orbitron, sans-serif'; ctx.textAlign = 'center';
      fillOutlinedText(os.judgeText, W * 0.5, hitY - 48, os.judgeColor, '#000', 3.5);
    }
    ctx.restore();
  }

  function bindEvents() {
    if (eventsBound) return;
    eventsBound = true;

    window.addEventListener('keydown', (e) => {
      const state = getState();
      if (!state || state.mode !== 'minigame_oclub' || e.repeat) return;
      const map = { KeyA: 0, ArrowLeft: 0, KeyS: 1, ArrowDown: 1, KeyD: 2, ArrowUp: 2, KeyF: 3, ArrowRight: 3 };
      if (map[e.code] !== undefined) {
        e.preventDefault();
        triggerOClubLane(map[e.code]);
      }
    });

    if (canvas) {
      canvas.addEventListener('pointerdown', (e) => {
        const state = getState();
        if (!state || state.mode !== 'minigame_oclub') return;
        const { W, camZoom } = getView();
        const rect = canvas.getBoundingClientRect();
        const cx = (e.clientX - rect.left) / camZoom;
        const boardW = Math.min(W * 0.84, 412);
        const bx = W * 0.5 - boardW * 0.5;
        const lane = Math.floor((cx - bx) / (boardW / 4));
        if (lane >= 0 && lane <= 3) triggerOClubLane(lane);
      });
    }
  }

  return {
    start: startOClubMiniGame,
    update: updateOClubMiniGame,
    render: renderOClubMiniGame,
    triggerLane: triggerOClubLane,
    getState: () => oclubState,
    bindEvents
  };
}
