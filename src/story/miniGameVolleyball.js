// Coronado Cowboys - Retro Arcade Mini-Game #2: Miramar Beach Volleyball (2v2)
// Maverick & Goose vs. Iceman & Slider (First to 5 Points!)

import { pickBestStoryGrade } from '../data/storyMissions.js';
import { computeVolleyballGrade } from './storyHelpers.js';

export function createVolleyballMiniGame(deps) {
  const {
    getState,
    setState,
    createInitialState,
    getView,
    getCtx,
    hudLayer,
    keys,
    getGpFrame,
    getActiveGlyphs,
    getTouchSteer,
    getTouchBoost,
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

  let vballState = null;

  function spawnVballPuff(vs, nx, ny, color, count = 6) {
    if (!vs || !vs.puffs) return;
    for (let i = 0; i < count && vs.puffs.length < 48; i++) {
      vs.puffs.push({
        x: nx + (Math.random() - 0.5) * 0.04,
        y: ny,
        vx: (Math.random() - 0.5) * 0.55,
        vy: 0.18 + Math.random() * 0.35,
        r: 3 + Math.random() * 4,
        life: 0.38,
        maxLife: 0.38,
        color
      });
    }
  }

  function startVolleyballMiniGame() {
    hideAllMajorOverlays();
    if (hudLayer) {
      hudLayer.classList.add('hidden');
      hudLayer.classList.remove('flex');
    }
    let state = getState();
    if (!state) {
      state = createInitialState('minigame_volleyball');
      setState(state);
    }
    state.mode = 'minigame_volleyball';
    state.storyMode = null;

    vballState = {
      time: 0,
      scoreL: 0,
      scoreR: 0,
      goalPts: 5,
      spikes: 0,
      puffs: [],
      serveTimer: 0.9,
      serveSide: -1,
      mav: { x: -0.45, y: 0, vy: 0, hitAnim: 0, facing: 1 },
      goose: { x: -0.78, y: 0, vy: 0, hitAnim: 0, facing: 1 },
      ice: { x: 0.45, y: 0, vy: 0, hitAnim: 0, facing: -1 },
      slider: { x: 0.78, y: 0, vy: 0, hitAnim: 0, facing: -1 },
      ball: { x: -0.45, y: 0.55, vx: 0, vy: 0, spin: 0, spike: false, trail: [] },
      banner: 'FIRST TO 5! A/D MOVE • SPACE/W JUMP & POWER SPIKE!',
      bannerTimer: 2.8,
      shake: 0,
      finished: false,
      finishTimer: 0
    };
    syncMiniGameTouchHud('minigame_volleyball');
    const ex = document.getElementById('minigameExitBtn');
    if (ex) ex.classList.remove('hidden');
    AudioFX.playTrack('miramar', false);
    AudioFX.armed();
  }

  function finishVolleyballMiniGame() {
    const vs = vballState;
    const won = !!(vs && vs.scoreL > vs.scoreR);
    syncMiniGameTouchHud(null);
    const ex = document.getElementById('minigameExitBtn');
    if (ex) ex.classList.add('hidden');
    const state = getState();
    if (state) state.mode = 'title';
    const sp = getStoryProgress();
    const mavPts = vs ? vs.scoreL : 0;
    const icePts = vs ? vs.scoreR : 0;
    const spikes = vs ? (vs.spikes || 0) : 0;
    const grade = computeVolleyballGrade({ mavPts, icePts, spikes });
    sp.mg2Best = pickBestStoryGrade(sp.mg2Best, grade);
    const cDebrief = flushPendingCareerXP(won ? 180 : 90);
    saveProfile();

    showStoryResultModal({
      badge: won ? '★ MIRAMAR BEACH VICTORY ★' : '★ BEACH VOLLEYBALL COMPLETE ★',
      rank: grade,
      title: won ? "PLAYIN' WITH THE BOYS!" : 'ICEMAN TOOK THE SET!',
      desc: won
        ? "High-fives in the Miramar sunset! Maverick & Goose owned the sand courts. Next up: Viper's Canyon over China Lake!"
        : 'Iceman & Slider edged out the set. Jump at the peak of your leap to slam blazing Power Spikes past them!',
      stats: `FINAL SET: ${mavPts}-${icePts} • POWER SPIKES: ${spikes} • RANK: ${grade} • +${cDebrief ? cDebrief.awarded : 150} CAREER XP`,
      primaryText: "NEXT: MISSION 3 (VIPER'S CANYON) ▶",
      onPrimary: () => onNextMission(),
      replayText: '↺ PLAY REMATCH',
      onReplay: () => startVolleyballMiniGame()
    });
  }

  function updateVolleyballMiniGame(dt) {
    const vs = vballState;
    if (!vs) return;
    vs.time += dt;
    if (vs.shake > 0) vs.shake = Math.max(0, vs.shake - dt * 28);
    if (vs.bannerTimer > 0) vs.bannerTimer = Math.max(0, vs.bannerTimer - dt);
    for (let i = vs.puffs.length - 1; i >= 0; i--) {
      const pf = vs.puffs[i];
      pf.x += pf.vx * dt;
      pf.y += pf.vy * dt;
      pf.vy -= 0.9 * dt;
      pf.life -= dt;
      if (pf.life <= 0) vs.puffs.splice(i, 1);
    }
    if (vs.finished) {
      vs.finishTimer -= dt;
      if (vs.finishTimer <= 0) finishVolleyballMiniGame();
      return;
    }

    const gpFrame = getGpFrame();
    const touchSteer = getTouchSteer ? getTouchSteer() : 0;
    const touchBoost = getTouchBoost ? getTouchBoost() : false;
    const rawSteer = (keys['ArrowRight'] || keys['KeyD'] ? 1 : 0) - (keys['ArrowLeft'] || keys['KeyA'] ? 1 : 0) + touchSteer + (gpFrame.connected ? gpFrame.moveX : 0);
    const steer = Math.max(-1, Math.min(1, rawSteer));
    const wantJump = !!(keys['Space'] || keys['KeyW'] || keys['ArrowUp'] || touchBoost || (gpFrame.connected && (gpFrame.held.jump || gpFrame.held.boost || gpFrame.pressed.confirm)));
    vs.mav.x = Math.max(-0.92, Math.min(-0.08, vs.mav.x + steer * 1.15 * dt));
    if (wantJump && vs.mav.y <= 0.001) {
      vs.mav.vy = 1.65;
      spawnVballPuff(vs, vs.mav.x, 0.01, '#f3d9a4', 6);
      AudioFX.click();
    }

    const b = vs.ball;
    const gooseTarget = b.x < -0.52 ? Math.max(-0.92, Math.min(-0.55, b.x)) : -0.78;
    vs.goose.x += (gooseTarget - vs.goose.x) * Math.min(1, dt * 4.5);
    if (b.x < -0.52 && b.y > 0.25 && b.y < 0.72 && b.vy < 0 && vs.goose.y <= 0.001 && Math.abs(b.x - vs.goose.x) < 0.14) vs.goose.vy = 1.42;

    const iceTarget = b.x > 0 && b.x < 0.56 ? Math.max(0.09, Math.min(0.56, b.x)) : 0.36;
    vs.ice.x += (iceTarget - vs.ice.x) * Math.min(1, dt * 4.2);
    if (b.x > 0.05 && b.x < 0.56 && b.y > 0.28 && b.y < 0.78 && b.vy < 0 && vs.ice.y <= 0.001 && Math.abs(b.x - vs.ice.x) < 0.14) vs.ice.vy = 1.48;

    const sliderTarget = b.x >= 0.52 ? Math.max(0.52, Math.min(0.92, b.x)) : 0.76;
    vs.slider.x += (sliderTarget - vs.slider.x) * Math.min(1, dt * 3.8);
    if (b.x >= 0.52 && b.y > 0.22 && b.y < 0.70 && b.vy < 0 && vs.slider.y <= 0.001 && Math.abs(b.x - vs.slider.x) < 0.15) vs.slider.vy = 1.38;

    for (const pl of [vs.mav, vs.goose, vs.ice, vs.slider]) {
      if (pl.hitAnim > 0) pl.hitAnim = Math.max(0, pl.hitAnim - dt * 4);
      const wasAir = pl.y > 0.02;
      if (pl.y > 0 || pl.vy > 0) {
        pl.y += pl.vy * dt;
        pl.vy -= 4.4 * dt;
        if (pl.y <= 0) {
          pl.y = 0;
          pl.vy = 0;
          if (wasAir) spawnVballPuff(vs, pl.x, 0.01, '#e7c68c', 5);
        }
      }
    }

    if (vs.serveTimer > 0) {
      vs.serveTimer -= dt;
      b.x = vs.serveSide < 0 ? vs.mav.x + 0.04 : vs.ice.x - 0.04;
      b.y = 0.42 + Math.sin(vs.time * 8) * 0.03;
      b.vx = 0;
      b.vy = 0;
      b.spike = false;
      b.trail.length = 0;
      if (vs.serveTimer <= 0) {
        b.vx = vs.serveSide < 0 ? 0.68 : -0.68;
        b.vy = 1.45;
        AudioFX.chaff();
      }
      return;
    }

    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy -= 2.35 * dt;
    b.spin += b.vx * dt * 10;
    if (b.spike) {
      b.trail.push({ x: b.x, y: b.y, life: 0.24 });
      if (b.trail.length > 14) b.trail.shift();
    }
    for (let i = b.trail.length - 1; i >= 0; i--) {
      b.trail[i].life -= dt;
      if (b.trail[i].life <= 0) b.trail.splice(i, 1);
    }

    if (b.x < -0.96) { b.x = -0.96; b.vx = Math.abs(b.vx) * 0.85; }
    if (b.x > 0.96) { b.x = 0.96; b.vx = -Math.abs(b.vx) * 0.85; }

    if (Math.abs(b.x) < 0.035 && b.y < 0.46) {
      b.x = b.x < 0 ? -0.036 : 0.036;
      b.vx = -b.vx * 0.65;
      if (b.y > 0.40) b.vy = Math.abs(b.vy) * 0.5 + 0.35;
      AudioFX.click();
    }

    const hitCheck = (pl, isLeft, isMav) => {
      const dx = b.x - pl.x;
      const dy = b.y - (pl.y + 0.16);
      if (Math.hypot(dx, dy) < 0.145) {
        pl.hitAnim = 1.0;
        const airborne = pl.y > 0.16;
        const powerSpike = isMav && airborne;
        const dir = isLeft ? 1 : -1;
        b.vx = dir * (powerSpike ? (1.28 + Math.random() * 0.18) : (0.62 + Math.abs(dx) * 1.4));
        b.vy = powerSpike ? 0.88 : (1.36 + (airborne ? 0.16 : 0));
        b.y = Math.max(b.y, pl.y + 0.25);
        b.spike = powerSpike;
        if (powerSpike) {
          vs.spikes = (vs.spikes || 0) + 1;
          vs.shake = 10;
          vs.banner = '★ POWER SPIKE! ★';
          vs.bannerTimer = 1.2;
          spawnVballPuff(vs, b.x, b.y, '#fde047', 10);
          AudioFX.hit('missile');
        } else {
          AudioFX.hit('gun');
        }
      }
    };
    hitCheck(vs.mav, true, true);
    hitCheck(vs.goose, true, false);
    hitCheck(vs.ice, false, false);
    hitCheck(vs.slider, false, false);

    if (b.y <= 0.05) {
      spawnVballPuff(vs, b.x, 0.02, '#fef08a', 8);
      if (b.x > 0) {
        vs.scoreL++;
        vs.serveSide = -1;
        vs.banner = vs.scoreL >= vs.goalPts ? '★ MAVERICK & GOOSE WIN THE SET! ★' : 'POINT MAVERICK & GOOSE!';
        AudioFX.coinLoot(vs.scoreL >= vs.goalPts);
      } else {
        vs.scoreR++;
        vs.serveSide = 1;
        vs.banner = vs.scoreR >= vs.goalPts ? 'ICEMAN & SLIDER TAKE THE SET!' : 'POINT ICEMAN & SLIDER!';
        AudioFX.playerHit();
      }
      vs.bannerTimer = 1.8;
      vs.shake = 8;
      if (vs.scoreL >= vs.goalPts || vs.scoreR >= vs.goalPts) {
        vs.finished = true;
        vs.finishTimer = 1.5;
      } else {
        vs.serveTimer = 1.1;
      }
    }
  }

  function renderVolleyballMiniGame() {
    const vs = vballState;
    if (!vs) return;
    const ctx = getCtx();
    const { W, H } = getView();
    ctx.save();
    if (vs.shake > 0) ctx.translate((Math.random() - 0.5) * vs.shake, (Math.random() - 0.5) * vs.shake);

    const sandY = H * 0.76;
    const skyG = ctx.createLinearGradient(0, 0, 0, sandY);
    skyG.addColorStop(0, '#0f172a');
    skyG.addColorStop(0.38, '#1e3a8a');
    skyG.addColorStop(0.72, '#ea580c');
    skyG.addColorStop(1, '#fde047');
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, W, sandY);

    // Retro Synthwave Sunset Sun
    const sunX = W * 0.5, sunY = sandY * 0.66, sunR = Math.min(W, H) * 0.145;
    ctx.fillStyle = 'rgba(254, 240, 138, 0.88)';
    ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ea580c';
    for (let s = 0; s < 4; s++) ctx.fillRect(sunX - sunR, sunY + s * 11, sunR * 2, 3.5);

    // Animated Pacific Ocean Surf Band + Golden Sun Glints
    const seaTop = sandY - 30;
    const seaG = ctx.createLinearGradient(0, seaTop, 0, sandY);
    seaG.addColorStop(0, '#0c4a6e');
    seaG.addColorStop(1, '#0284c7');
    ctx.fillStyle = seaG;
    ctx.fillRect(0, seaTop, W, 30);
    for (let r = 0; r < 14; r++) {
      const rx = ((r * 97 + vs.time * (18 + (r % 3) * 8)) % (W + 80)) - 40;
      const ry = seaTop + 6 + (r % 4) * 5;
      ctx.fillStyle = r % 2 === 0 ? 'rgba(254, 240, 138, 0.45)' : 'rgba(186, 230, 253, 0.35)';
      ctx.fillRect(rx, ry, 28 + (r % 3) * 14, 2);
    }
    // White ocean foam line lapping onto sand
    ctx.fillStyle = 'rgba(248, 250, 252, 0.55)';
    const foamWave = Math.sin(vs.time * 2.6) * 2.5;
    ctx.fillRect(0, sandY - 3 + foamWave, W, 3);

    // Swaying Coastal Palm Tree Silhouettes flanking the beach
    const drawBeachPalm = (px, dir, heightScale) => {
      const sway = Math.sin(vs.time * 1.9 + px * 0.01) * 7;
      const topX = px + dir * 24 + sway;
      const topY = sandY - H * 0.34 * heightScale;
      ctx.save();
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 10 * heightScale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, sandY + 4);
      ctx.quadraticCurveTo(px + dir * 6, sandY - H * 0.17 * heightScale, topX, topY);
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      for (let f = 0; f < 6; f++) {
        const ang = (f / 6) * Math.PI * 2 + sway * 0.015;
        ctx.beginPath();
        ctx.ellipse(topX + Math.cos(ang) * 24 * heightScale, topY + Math.sin(ang) * 12 * heightScale, 26 * heightScale, 5.5 * heightScale, ang, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    drawBeachPalm(W * 0.04, 1, 1.0);
    drawBeachPalm(W * 0.96, -1, 0.95);

    // Golden Coronado Beach Sand
    const sandG = ctx.createLinearGradient(0, sandY, 0, H);
    sandG.addColorStop(0, '#eab676');
    sandG.addColorStop(1, '#c8924d');
    ctx.fillStyle = sandG;
    ctx.fillRect(0, sandY, W, H - sandY);
    ctx.fillStyle = 'rgba(180, 120, 48, 0.45)';
    ctx.fillRect(0, sandY, W, 6);

    const courtW = Math.min(W * 0.88, 760);
    const cx = W * 0.5;
    const toX = nx => cx + nx * (courtW * 0.5);
    const toY = ny => sandY - ny * (H * 0.56);

    // Court baseline tape
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(toX(-0.96), sandY + 6); ctx.lineTo(toX(0.96), sandY + 6); ctx.stroke();

    // Detailed Volleyball Net (post + mesh grid + bright yellow top tape)
    const netTop = toY(0.45);
    const netBot = toY(0.14);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.fillRect(cx - 5, netTop, 10, netBot - netTop);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
    ctx.lineWidth = 1;
    for (let my = netTop + 6; my < netBot; my += 8) {
      ctx.beginPath(); ctx.moveTo(cx - 5, my); ctx.lineTo(cx + 5, my); ctx.stroke();
    }
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, sandY + 4); ctx.lineTo(cx, netTop); ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(cx - 6, netTop - 2, 12, 5);

    // Athletic 16-Bit Silhouette Volleyball Players (tapered torso, dynamic jump/spike arms, aviator shades)
    const drawPlayer = (pl, label, shortsCol, accentCol, skinCol, facing) => {
      const px = toX(pl.x), py = toY(pl.y);
      const airborne = pl.y > 0.04;
      const spiking = pl.hitAnim > 0.25 || pl.y > 0.18;
      // Sand shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.beginPath(); ctx.ellipse(px, sandY + 5, Math.max(8, 19 - pl.y * 11), 5, 0, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(px, py);
      // Legs (spread slightly when jumping!)
      ctx.strokeStyle = skinCol;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, -18); ctx.lineTo(airborne ? -8 : -6, airborne ? -2 : 0);
      ctx.moveTo(4, -18); ctx.lineTo(airborne ? 8 : 6, airborne ? -3 : 0);
      ctx.stroke();

      // Boardshorts
      ctx.fillStyle = shortsCol;
      ctx.beginPath(); ctx.roundRect(-10, -28, 20, 13, 3); ctx.fill();
      ctx.fillStyle = accentCol;
      ctx.fillRect(-10, -28, 20, 3);

      // Athletic tapered torso + dog tags glint
      ctx.fillStyle = skinCol;
      ctx.beginPath();
      ctx.moveTo(-11, -46); ctx.lineTo(11, -46); ctx.lineTo(8, -27); ctx.lineTo(-8, -27);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
      ctx.fillRect(-1, -42, 2, 7);

      // Dynamic Arms (overhead spike pose or ready-bump stance)
      ctx.strokeStyle = skinCol;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      if (spiking) {
        ctx.moveTo(-9, -44); ctx.lineTo(-13, -61);
        ctx.moveTo(9, -44); ctx.lineTo(9 + facing * 7, -64);
      } else {
        ctx.moveTo(-9, -44); ctx.lineTo(-14, -31);
        ctx.moveTo(9, -44); ctx.lineTo(13 + facing * 4, -33);
      }
      ctx.stroke();

      // Head + Hair + Aviator Sunglasses
      ctx.fillStyle = skinCol;
      ctx.beginPath(); ctx.arc(0, -54, 8.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = label === 'ICEMAN' ? '#fde047' : '#3b2414';
      ctx.beginPath(); ctx.arc(0, -57, 8.2, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-5.5 + facing * 1.5, -56, 11, 3.6);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.fillRect(-4.5 + facing * 1.5, -55.3, 3.5, 1.6);
      ctx.fillRect(1 + facing * 1.5, -55.3, 3.5, 1.6);
      ctx.restore();

      ctx.font = '800 9px Orbitron, sans-serif'; ctx.textAlign = 'center';
      fillOutlinedText(label, px, py - 70, shortsCol === '#2563eb' ? '#fde047' : '#bae6fd', '#000', 2.5);
    };
    drawPlayer(vs.goose, 'GOOSE', '#2563eb', '#fde047', '#f5cba7', 1);
    drawPlayer(vs.mav, 'MAVERICK', '#2563eb', '#38bdf8', '#f0b27a', 1);
    drawPlayer(vs.ice, 'ICEMAN', '#dc2626', '#f8fafc', '#f5cba7', -1);
    drawPlayer(vs.slider, 'SLIDER', '#dc2626', '#fbbf24', '#f0b27a', -1);

    // Sand-kick & Spike Puffs
    for (const pf of vs.puffs) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pf.life / pf.maxLife) * 0.85;
      ctx.fillStyle = pf.color;
      ctx.beginPath(); ctx.arc(toX(pf.x), toY(pf.y), pf.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Ball + Flaming Power-Spike Trail + Landing Target Ring on Sand!
    const b = vs.ball;
    for (const tr of b.trail) {
      ctx.fillStyle = `rgba(251, 146, 60, ${Math.min(0.82, tr.life * 3.6)})`;
      ctx.beginPath(); ctx.arc(toX(tr.x), toY(tr.y), 11 * (tr.life / 0.24), 0, Math.PI * 2); ctx.fill();
    }
    const bx = toX(b.x), by = toY(b.y);
    // Sand landing target ring
    ctx.strokeStyle = b.spike ? 'rgba(251, 113, 133, 0.78)' : 'rgba(254, 240, 138, 0.58)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(bx, sandY + 5, 13, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
    ctx.beginPath(); ctx.ellipse(bx, sandY + 5, 9, 3, 0, 0, Math.PI * 2); ctx.fill();

    ctx.save(); ctx.translate(bx, by); ctx.rotate(b.spin);
    ctx.fillStyle = b.spike ? '#fef08a' : '#f8fafc';
    ctx.strokeStyle = b.spike ? '#ef4444' : '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.moveTo(0, -11); ctx.lineTo(0, 11); ctx.stroke();
    ctx.restore();

    // Top Scoreboard (centered, clear of top-right #minigameExitBtn)
    const sbW = Math.min(350, W - 260);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(cx - sbW * 0.5, 12, sbW, 50, 10); ctx.fill(); ctx.stroke();
    ctx.font = `900 ${sbW < 300 ? 11 : 13}px Orbitron, sans-serif`; ctx.textAlign = 'center';
    fillOutlinedText(`MAV & GOOSE  ${vs.scoreL}  -  ${vs.scoreR}  ICE & SLIDER`, cx, 34, '#fde047', '#000', 3);
    ctx.font = '700 8.5px Orbitron, sans-serif';
    const _vbG = getActiveGlyphs();
    fillOutlinedText(`MIRAMAR BEACH • FIRST TO 5 • ${_vbG.scheme === 'kbm' ? 'A/D MOVE • SPACE SPIKE' : `${_vbG.move} • ${_vbG.confirm} SPIKE`}`, cx, 52, '#bae6fd', '#000', 2);

    if (vs.bannerTimer > 0 && vs.banner) {
      ctx.font = '900 16px Orbitron, sans-serif'; ctx.textAlign = 'center';
      fillOutlinedText(vs.banner, cx, H * 0.27, '#fde047', '#000', 4);
    }
    ctx.restore();
  }

  return {
    start: startVolleyballMiniGame,
    update: updateVolleyballMiniGame,
    render: renderVolleyballMiniGame,
    getState: () => vballState
  };
}
