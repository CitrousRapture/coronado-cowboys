// Coronado Cowboys - Retro Arcade Mini-Game #1: Kawasaki GPZ900R Ninja Runway Sprint
// OutRun / Road-Fighter throwback alongside a launching F-14A Tomcat!

import { isMobileTouchViewport } from '../input/controlSchemes.js';
import { pickBestStoryGrade } from '../data/storyMissions.js';
import { computeNinjaGrade } from './storyHelpers.js';

export function createNinjaMiniGame(deps) {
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
    AudioFX,
    SPRITES,
    spriteReady,
    hideAllMajorOverlays,
    getStoryProgress,
    saveProfile,
    showStoryResultModal,
    onNextMission
  } = deps;

  let ninjaState = null;
  let ninjaTouchSteer = 0;
  let ninjaTouchBoost = false;
  let eventsBound = false;

  function syncMiniGameTouchHud(mode) {
    ninjaTouchSteer = 0;
    ninjaTouchBoost = false;
    const nh = document.getElementById('ninjaControlsHud');
    const nb = document.getElementById('ninjaBoostBtn');
    const showTouch = isMobileTouchViewport();
    if (nh) {
      if (showTouch && (mode === 'minigame_ninja' || mode === 'minigame_volleyball')) {
        nh.classList.remove('hidden');
      } else {
        nh.classList.add('hidden');
      }
    }
    if (nb) {
      nb.textContent = mode === 'minigame_volleyball' ? '🏐 JUMP / SPIKE' : '⚡ WHEELIE NITRO';
    }
  }

  function startNinjaMiniGame() {
    hideAllMajorOverlays();
    if (hudLayer) {
      hudLayer.classList.add('hidden');
      hudLayer.classList.remove('flex');
    }
    let state = getState();
    if (!state) {
      state = createInitialState('minigame_ninja');
      setState(state);
    }
    state.mode = 'minigame_ninja';
    state.storyMode = null;

    ninjaState = {
      time: 0,
      dist: 0,
      goalDist: 1200,
      bikeX: 0,        // -1.0 (left lane) to +1.0 (right lane)
      bikeVx: 0,
      speed: 78,       // MPH (max ~155 normal, ~195 turbo wheelie!)
      nitro: 100,
      nitroCount: 0,
      boosting: false,
      wheelie: 0,
      hitCooldown: 0,
      shake: 0,
      f14Dist: 35,     // F-14 starts slightly ahead on Runway 24R and accelerates!
      f14Speed: 88,
      f14Lift: 0,
      obstacles: [],
      nitros: [],
      sparks: [],
      spawnTimer: 0.7,
      nitroTimer: 1.4,
      finished: false,
      finishTimer: 0,
      won: false
    };
    syncMiniGameTouchHud('minigame_ninja');
    const ex = document.getElementById('minigameExitBtn');
    if (ex) ex.classList.remove('hidden');
    AudioFX.playTrack('menu', false);
    AudioFX.superIgnite();
  }

  function finishNinjaMiniGame() {
    const ns = ninjaState;
    const won = !!(ns && ns.won);
    syncMiniGameTouchHud(null);
    const ex = document.getElementById('minigameExitBtn');
    if (ex) ex.classList.add('hidden');
    const state = getState();
    if (state) state.mode = 'title';
    const sp = getStoryProgress();
    const leadDist = ns ? (ns.dist - ns.f14Dist) : 0;
    const grade = computeNinjaGrade({ won, leadDist, nitroCount: ns ? (ns.nitroCount || 0) : 0 });
    sp.mg1Best = pickBestStoryGrade(sp.mg1Best, grade);
    saveProfile();

    showStoryResultModal({
      badge: won ? '★ RUNWAY SPRINT VICTORY ★' : '★ RUNWAY SPRINT COMPLETE ★',
      rank: grade,
      title: won ? 'HIGHWAY TO THE DANGER ZONE!' : 'SO CLOSE: RUN IT BACK!',
      desc: won
        ? 'Maverick pumps his fist as the F-14A roars overhead into the Miramar sunset! Welcome to Fightertown USA.'
        : 'The Tomcat rotated just ahead of your GPZ900R! Hit those golden Nitro chevrons and pop Turbo Wheelies to beat it to liftoff!',
      stats: `TOP RUN: 1,200m • VS F-14 MARGIN: ${Math.round(leadDist)}m • NITROS: ${ns ? (ns.nitroCount || 0) : 0} • RANK: ${grade}`,
      primaryText: 'NEXT: MISSION 2 (FIGHTERTOWN HOP 1) ▶',
      onPrimary: () => onNextMission(),
      replayText: '↺ RACE AGAIN',
      onReplay: () => startNinjaMiniGame()
    });
  }

  function updateNinjaMiniGame(dt) {
    const ns = ninjaState;
    if (!ns) return;
    ns.time += dt;
    ns.shake = Math.max(0, ns.shake - dt * 22);
    if (ns.hitCooldown > 0) ns.hitCooldown = Math.max(0, ns.hitCooldown - dt);

    // Step exhaust/boost sparks
    for (let i = ns.sparks.length - 1; i >= 0; i--) {
      const sp = ns.sparks[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= dt;
      if (sp.life <= 0) ns.sparks.splice(i, 1);
    }

    if (ns.finished) {
      ns.finishTimer += dt;
      ns.f14Lift = Math.min(1, ns.f14Lift + dt * 0.9);
      if (ns.won && Math.random() < 0.35 && ns.sparks.length < 48) {
        ns.sparks.push({
          x: ns.bikeX + (Math.random() - 0.5) * 0.16,
          y: 0.72 + (Math.random() - 0.5) * 0.08,
          vx: (Math.random() - 0.5) * 0.5,
          vy: -0.35 - Math.random() * 0.35,
          life: 0.45,
          maxLife: 0.45,
          color: Math.random() < 0.5 ? '#fde047' : '#38bdf8'
        });
      }
      if (ns.finishTimer >= 1.55) {
        finishNinjaMiniGame();
      }
      return;
    }

    const gpFrame = getGpFrame();
    // Steering input (keyboard + mobile touch buttons + gamepad)
    let steer = ninjaTouchSteer + (gpFrame.connected ? gpFrame.moveX : 0);
    if (keys['ArrowLeft'] || keys['KeyA']) steer -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) steer += 1;
    steer = Math.max(-1, Math.min(1, steer));

    const wantBoost = ninjaTouchBoost || Boolean(
      keys['ShiftLeft'] || keys['ShiftRight'] || keys['Space'] || keys['ArrowUp'] || keys['KeyW'] ||
      (gpFrame.connected && (gpFrame.held.boost || gpFrame.held.confirm))
    );
    ns.boosting = wantBoost && ns.nitro > 2 && ns.hitCooldown <= 0;

    if (ns.boosting) {
      ns.nitro = Math.max(0, ns.nitro - 38 * dt);
      ns.wheelie = Math.min(1, ns.wheelie + dt * 7);
      ns.speed += (196 - ns.speed) * Math.min(1, dt * 3.8);
      if (ns.sparks.length < 48 && Math.random() < 0.72) {
        ns.sparks.push({
          x: ns.bikeX + (Math.random() - 0.5) * 0.05,
          y: 0.81,
          vx: (Math.random() - 0.5) * 0.32,
          vy: 0.45 + Math.random() * 0.4,
          life: 0.28,
          maxLife: 0.28,
          color: Math.random() < 0.6 ? '#38bdf8' : '#fde047'
        });
      }
    } else {
      ns.nitro = Math.min(100, ns.nitro + 11 * dt);
      ns.wheelie = Math.max(0, ns.wheelie - dt * 6);
      const targetSpd = ns.hitCooldown > 0 ? 58 : 146;
      ns.speed += (targetSpd - ns.speed) * Math.min(1, dt * 2.2);
    }

    ns.bikeVx += (steer * 2.4 - ns.bikeVx) * Math.min(1, dt * 11);
    ns.bikeX = Math.max(-0.92, Math.min(0.92, ns.bikeX + ns.bikeVx * dt));

    // Advance distance (meters)
    const mps = ns.speed * 0.48;
    ns.dist += mps * dt;

    // Rival F-14A Tomcat accelerates smoothly down parallel Runway 24R!
    const f14Prog = Math.min(1, ns.f14Dist / ns.goalDist);
    ns.f14Speed = 92 + f14Prog * 94;
    ns.f14Dist += ns.f14Speed * 0.48 * dt;
    if (ns.f14Dist > ns.goalDist * 0.92) {
      ns.f14Lift = Math.min(1, (ns.f14Dist - ns.goalDist * 0.92) / (ns.goalDist * 0.12));
    }

    // Spawn road obstacles (JP-5 fuel trucks, flight-line cones, oil slicks)
    ns.spawnTimer -= dt;
    if (ns.spawnTimer <= 0 && ns.dist < ns.goalDist - 90) {
      ns.spawnTimer = 0.58 + Math.random() * 0.42;
      const lanes = [-0.66, 0, 0.66];
      const lane = lanes[Math.floor(Math.random() * 3)];
      const r = Math.random();
      const kind = r < 0.36 ? 'truck' : (r < 0.72 ? 'cones' : 'oil');
      ns.obstacles.push({ lane, y: -0.15, kind, hit: false });
    }

    // Spawn golden NITRO chevrons
    ns.nitroTimer -= dt;
    if (ns.nitroTimer <= 0 && ns.dist < ns.goalDist - 80) {
      ns.nitroTimer = 1.45 + Math.random() * 0.85;
      const lanes = [-0.66, 0, 0.66];
      ns.nitros.push({ lane: lanes[Math.floor(Math.random() * 3)], y: -0.12, got: false });
    }

    const scrollRate = (ns.speed / 130) * 0.95;
    for (let i = ns.obstacles.length - 1; i >= 0; i--) {
      const ob = ns.obstacles[i];
      ob.y += (ob.kind === 'truck' ? scrollRate * 0.72 : scrollRate) * dt;
      if (!ob.hit && Math.abs(ob.y - 0.78) < 0.068 && Math.abs(ob.lane - ns.bikeX) < (ob.kind === 'truck' ? 0.30 : 0.23)) {
        ob.hit = true;
        ns.hitCooldown = 0.55;
        ns.speed = Math.max(52, ns.speed * 0.56);
        ns.shake = 12;
        for (let k = 0; k < 10; k++) {
          ns.sparks.push({
            x: ns.bikeX,
            y: 0.78,
            vx: (Math.random() - 0.5) * 0.9,
            vy: (Math.random() - 0.5) * 0.6,
            life: 0.34,
            maxLife: 0.34,
            color: '#f97316'
          });
        }
        AudioFX.playerHit();
      }
      if (ob.y > 1.2) ns.obstacles.splice(i, 1);
    }

    for (let i = ns.nitros.length - 1; i >= 0; i--) {
      const nt = ns.nitros[i];
      nt.y += scrollRate * dt;
      if (!nt.got && Math.abs(nt.y - 0.78) < 0.075 && Math.abs(nt.lane - ns.bikeX) < 0.28) {
        nt.got = true;
        ns.nitroCount = (ns.nitroCount || 0) + 1;
        ns.nitro = Math.min(100, ns.nitro + 36);
        ns.speed = Math.min(205, ns.speed + 22);
        for (let k = 0; k < 12; k++) {
          ns.sparks.push({
            x: ns.bikeX,
            y: 0.78,
            vx: (Math.random() - 0.5) * 0.75,
            vy: (Math.random() - 0.5) * 0.55,
            life: 0.38,
            maxLife: 0.38,
            color: '#fde047'
          });
        }
        AudioFX.coinLoot(true);
      }
      if (nt.y > 1.2 || nt.got) ns.nitros.splice(i, 1);
    }

    // Check finish line!
    if (ns.dist >= ns.goalDist || ns.f14Dist >= ns.goalDist + 95) {
      ns.finished = true;
      ns.won = ns.dist >= ns.f14Dist;
      ns.finishTimer = 0;
      if (ns.won) AudioFX.levelUp();
      else AudioFX.dodgeBonus();
    }
  }

  function renderNinjaMiniGame() {
    const ns = ninjaState;
    if (!ns) return;
    const ctx = getCtx();
    const { W, H, camZoom } = getView();
    ctx.save();
    if (ns.shake > 0.2) ctx.translate((Math.random() - 0.5) * ns.shake, (Math.random() - 0.5) * ns.shake);

    // 1986 Miramar Sunset Desert Backdrop + Horizon Mesa Glow
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#17123b');
    bgGrad.addColorStop(0.22, '#9a3412');
    bgGrad.addColorStop(0.45, '#c2410c');
    bgGrad.addColorStop(1, '#5c280b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Warm sunset glow halo near top horizon
    const sunGlow = ctx.createRadialGradient(W * 0.62, 74, 8, W * 0.62, 74, Math.min(W, H) * 0.35);
    sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
    sunGlow.addColorStop(0.45, 'rgba(251, 146, 60, 0.22)');
    sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 54, W, H * 0.45);

    // Layout: Left Desert Shoulder + Perimeter Road + Chain-Link Fence + Parallel Runway 24R + Right Progress Bar
    const roadLeft = Math.max(46, W * 0.11);
    const roadW = Math.min(W * 0.45, 380);
    const roadCenter = roadLeft + roadW * 0.5;
    const fenceX = roadLeft + roadW + 10;
    const rwyLeft = fenceX + 16;
    const rightMargin = 46;
    const rwyW = Math.max(94, W - rwyLeft - rightMargin);
    const rwyCenter = rwyLeft + rwyW * 0.5;

    // Scrolling NAS Miramar Desert Palms & Hangar Silhouettes along Left Shoulder
    const propOff = (ns.dist * 11) % 210;
    for (let y = -160 + propOff; y < H + 160; y += 210) {
      const px = roadLeft * 0.45;
      // Palm tree silhouette
      ctx.save();
      ctx.translate(px, y);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
      ctx.beginPath(); ctx.ellipse(0, 6, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3f2010';
      ctx.fillRect(-3, -12, 6, 16);
      ctx.fillStyle = '#14532d';
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2 + 0.3;
        ctx.beginPath();
        ctx.ellipse(Math.cos(ang) * 11, -12 + Math.sin(ang) * 7, 10, 3.2, ang, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      // Hangar / Control Tower silhouette alternating on every other interval
      if (Math.floor((y - propOff) / 210) % 2 === 0 && roadLeft > 64) {
        ctx.save();
        ctx.translate(px - 4, y + 102);
        ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
        ctx.fillRect(-20, -24, 38, 48);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.fillRect(-16, -20, 30, 5);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.fillRect(-14, -8, 26, 4);
        ctx.restore();
      }
    }

    // Scrolling Asphalt Perimeter Road
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(roadLeft, 0, roadW, H);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(roadLeft, 0, 5, H);
    ctx.fillRect(roadLeft + roadW - 5, 0, 5, H);

    // Scrolling Lane Dashes (3 lanes)
    const dashOff = (ns.dist * 14) % 64;
    ctx.fillStyle = 'rgba(253, 224, 71, 0.72)';
    for (let l = 1; l <= 2; l++) {
      const lx = roadLeft + (roadW * l) / 3;
      for (let y = -64 + dashOff; y < H + 64; y += 64) {
        ctx.fillRect(lx - 2, y, 4, 30);
      }
    }

    // High-speed motion streaks on road shoulders above 150 MPH
    if (ns.speed > 150) {
      const streakAlpha = Math.min(0.45, (ns.speed - 150) / 100);
      ctx.strokeStyle = `rgba(224, 242, 254, ${streakAlpha})`;
      ctx.lineWidth = 1.6;
      const stOff = (ns.time * 920) % 120;
      for (let s = 0; s < 8; s++) {
        const sy = ((s * 115 + stOff) % (H + 90)) - 45;
        const sx = (s % 2 === 0) ? roadLeft + 14 + (s * 7) % 24 : roadLeft + roadW - 18 - (s * 5) % 22;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + 36); ctx.stroke();
      }
    }

    // Chain-link Perimeter Fence posts scrolling
    ctx.fillStyle = '#475569';
    ctx.fillRect(fenceX, 0, 4, H);
    const postOff = (ns.dist * 14) % 52;
    ctx.fillStyle = '#cbd5e1';
    for (let y = -52 + postOff; y < H + 52; y += 52) {
      ctx.fillRect(fenceX - 2, y, 8, 5);
    }

    // Parallel NAS Miramar Runway 24R
    ctx.fillStyle = '#334155';
    ctx.fillRect(rwyLeft, 0, rwyW, H);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
    ctx.fillRect(rwyLeft + 4, 0, 4, H);
    ctx.fillRect(rwyLeft + rwyW - 8, 0, 4, H);
    const rDash = (ns.dist * 14) % 90;
    for (let y = -90 + rDash; y < H + 90; y += 90) {
      ctx.fillRect(rwyCenter - 3, y, 6, 42);
    }
    // Subtle runway 24R stencil mark
    ctx.save();
    ctx.fillStyle = 'rgba(248, 250, 252, 0.14)';
    ctx.font = '900 18px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('24R', rwyCenter, H - 24);
    ctx.restore();

    // Checkered Finish Line on Road & Runway as player approaches 1,200m!
    const remM = ns.goalDist - ns.dist;
    if (remM < 120) {
      const fy = H * 0.78 - remM * 7.2;
      if (fy > -40 && fy < H + 40) {
        for (let cx = roadLeft; cx < rwyLeft + rwyW; cx += 16) {
          ctx.fillStyle = ((Math.floor(cx / 16)) % 2 === 0) ? '#ffffff' : '#0f172a';
          ctx.fillRect(cx, fy, 16, 12);
        }
      }
    }

    // Draw Golden NITRO Chevrons with pulsing glow
    const chevPulse = 0.65 + 0.35 * Math.sin(ns.time * 12);
    for (const nt of ns.nitros) {
      const nx = roadCenter + nt.lane * (roadW * 0.44);
      const ny = nt.y * H;
      ctx.save(); ctx.translate(nx, ny);
      ctx.fillStyle = `rgba(250, 204, 21, ${0.14 * chevPulse})`;
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
      for (let c = -1; c <= 1; c++) {
        ctx.beginPath();
        ctx.moveTo(-14, c * 9 + 6); ctx.lineTo(0, c * 9 - 5); ctx.lineTo(14, c * 9 + 6);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw Road Obstacles
    for (const ob of ns.obstacles) {
      const ox = roadCenter + ob.lane * (roadW * 0.44);
      const oy = ob.y * H;
      ctx.save(); ctx.translate(ox, oy);
      if (ob.kind === 'truck') {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.45)'; ctx.fillRect(-16, -24, 38, 58);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(-19, -28, 38, 58);
        ctx.fillStyle = '#facc15'; ctx.fillRect(-16, -24, 32, 48);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(-13, -18, 26, 11);
        ctx.fillStyle = '#ef4444'; ctx.fillRect(-14, 18, 8, 5); ctx.fillRect(6, 18, 8, 5);
        ctx.fillStyle = '#0f172a'; ctx.font = '900 8px Orbitron, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('JP-5', 0, 5);
      } else if (ob.kind === 'cones') {
        for (const cx of [-12, 0, 12]) {
          ctx.fillStyle = '#f97316';
          ctx.beginPath(); ctx.moveTo(cx, -10); ctx.lineTo(cx - 7, 8); ctx.lineTo(cx + 7, 8); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 4, -2, 8, 3);
        }
      } else {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath(); ctx.ellipse(0, 0, 22, 11, 0.15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
    }

    // Draw exhaust/boost sparks
    for (const sp of ns.sparks) {
      const sx = roadCenter + sp.x * (roadW * 0.44);
      const sy = sp.y * H;
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
      ctx.fillStyle = sp.color;
      ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Draw Parallel Launching F-14A Tomcat on Runway 24R!
    const f14RelM = ns.f14Dist - ns.dist;
    const f14Y = H * 0.78 - f14RelM * 4.5;
    if (f14Y > -140 && f14Y < H + 160) {
      ctx.save();
      ctx.translate(rwyCenter, f14Y);
      const fScale = 1 + ns.f14Lift * 0.45;
      ctx.scale(fScale, fScale);
      // Ground shadow offset as it lifts off
      ctx.fillStyle = 'rgba(2, 6, 23, 0.34)';
      ctx.beginPath(); ctx.ellipse(10 + ns.f14Lift * 18, 10 + ns.f14Lift * 24, 34, 42, 0, 0, Math.PI * 2); ctx.fill();
      // Twin Afterburner Plumes!
      const flk = 0.75 + Math.sin(ns.time * 48) * 0.25;
      for (const ex of [-11, 11]) {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.moveTo(ex - 5, 36); ctx.lineTo(ex + 5, 36); ctx.lineTo(ex, 36 + 40 * flk); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.moveTo(ex - 2.5, 36); ctx.lineTo(ex + 2.5, 36); ctx.lineTo(ex, 36 + 22 * flk); ctx.closePath(); ctx.fill();
      }
      if (spriteReady('f14Swept')) {
        ctx.drawImage(SPRITES.f14Swept, -46, -50, 92, 100);
      } else if (spriteReady('f14')) {
        ctx.drawImage(SPRITES.f14, -46, -50, 92, 100);
      }
      ctx.restore();
    }

    // Draw Maverick's 1986 Red-and-Black Kawasaki GPZ900R Ninja!
    const bx = roadCenter + ns.bikeX * (roadW * 0.44);
    const by = H * 0.78;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(ns.bikeVx * 0.14);
    const wScale = 1 + ns.wheelie * 0.14;
    ctx.scale(wScale, wScale);
    // Bike ground shadow
    ctx.fillStyle = 'rgba(2, 6, 23, 0.44)';
    ctx.beginPath(); ctx.ellipse(3, 5, 11, 24, 0, 0, Math.PI * 2); ctx.fill();
    // Headlight cone
    const hlGrad = ctx.createLinearGradient(0, -18, 0, -110);
    hlGrad.addColorStop(0, 'rgba(254, 249, 195, 0.45)');
    hlGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
    ctx.fillStyle = hlGrad;
    ctx.beginPath(); ctx.moveTo(-6, -18); ctx.lineTo(6, -18); ctx.lineTo(26, -110); ctx.lineTo(-26, -110); ctx.closePath(); ctx.fill();
    // Turbo exhaust flame on wheelie!
    if (ns.boosting) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.moveTo(-5, 24); ctx.lineTo(5, 24); ctx.lineTo(0, 50 + Math.random() * 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.moveTo(-2.5, 24); ctx.lineTo(2.5, 24); ctx.lineTo(0, 36 + Math.random() * 8); ctx.closePath(); ctx.fill();
    }
    // Rear & Front Tires
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-4.5, -26, 9, 14);
    ctx.fillRect(-5.5, 11, 11, 15);
    // Red & Black GPZ900R Fairing
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(0, -24); ctx.lineTo(9, -8); ctx.lineTo(8, 14); ctx.lineTo(0, 20); ctx.lineTo(-8, 14); ctx.lineTo(-9, -8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.fillRect(-6, -12, 12, 7);
    // Maverick (Leather Jacket + Aviator Shades + Victory Fist-Pump on Win!)
    ctx.fillStyle = '#78350f';
    ctx.beginPath(); ctx.ellipse(0, 2, 8, 9, 0, 0, Math.PI * 2); ctx.fill();
    if (ns.finished && ns.won) {
      const pumpWave = Math.sin(ns.finishTimer * 18) * 3;
      ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(15, -15 + pumpWave); ctx.stroke();
      ctx.fillStyle = '#f0b27a';
      ctx.beginPath(); ctx.arc(16, -17 + pumpWave, 3.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(0, -3, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-4, -6, 8, 3);
    ctx.restore();

    // Vertical Right-Margin Race Progress Tracker (BIKE vs F-14A -> 1,200m)
    const trkX = W - 24;
    const trkTop = 76;
    const trkBot = isMobileTouchViewport() ? H - 118 : H - 30;
    const trkH = Math.max(80, trkBot - trkTop);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(trkX - 11, trkTop - 10, 22, trkH + 20, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.fillRect(trkX - 7, trkTop - 3, 14, 3);
    const bikeP = Math.max(0, Math.min(1, ns.dist / ns.goalDist));
    const jetP = Math.max(0, Math.min(1, ns.f14Dist / ns.goalDist));
    const bikeMarkY = trkBot - bikeP * trkH;
    const jetMarkY = trkBot - jetP * trkH;
    // F-14 cyan dot
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(trkX + 4, jetMarkY, 4.5, 0, Math.PI * 2); ctx.fill();
    // Bike gold dot
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(trkX - 4, bikeMarkY, 4.8, 0, Math.PI * 2); ctx.fill();

    // Retro Arcade Top HUD Strip (cleared of top-left #minigameExitBtn under any camera zoom)
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.fillRect(0, 0, W, 54);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 54); ctx.lineTo(W, 54); ctx.stroke();

    const leftX = Math.max(148, Math.ceil(136 / Math.max(0.5, camZoom)));
    ctx.font = `900 ${W < 620 ? 11 : 12}px Orbitron, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fde047';
    ctx.fillText(`GPZ900R • ${Math.round(ns.speed)} MPH`, leftX, 22);
    ctx.font = `700 ${W < 620 ? 9 : 10}px Orbitron, sans-serif`;
    ctx.fillStyle = '#38bdf8';
    const gap = Math.round(ns.dist - ns.f14Dist);
    ctx.fillText(`DIST: ${Math.min(ns.goalDist, Math.round(ns.dist))}/${ns.goalDist}m  •  VS F-14: ${gap >= 0 ? '+' : ''}${gap}m`, leftX, 41);

    // Nitro Bar (Top Right)
    const nbW = Math.min(132, W * 0.22);
    const nbX = W - nbW - 18;
    ctx.fillStyle = '#0f172a'; ctx.fillRect(nbX, 14, nbW, 12);
    ctx.fillStyle = ns.boosting ? '#f43f5e' : '#38bdf8';
    ctx.fillRect(nbX, 14, nbW * (ns.nitro / 100), 12);
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.5; ctx.strokeRect(nbX, 14, nbW, 12);
    ctx.font = '800 9px Orbitron, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#e2e8f0';
    const _njG = getActiveGlyphs();
    ctx.fillText(_njG.scheme === 'kbm' ? 'NITRO (SHIFT / SPACE)' : `NITRO (${_njG.afterburner} / ${_njG.confirm})`, nbX + nbW, 41);

    if (ns.finished) {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.62)';
      ctx.fillRect(0, H * 0.36, W, 92);
      ctx.font = '900 24px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = ns.won ? '#fde047' : '#fb7185';
      ctx.fillText(ns.won ? '★ F-14 OUTRUN! FIST PUMP! ★' : 'F-14 HIT LIFTOFF FIRST!', W * 0.5, H * 0.36 + 54);
    }
    ctx.restore();
  }

  function bindEvents() {
    if (eventsBound) return;
    eventsBound = true;

    const _nLeft = document.getElementById('ninjaLeftBtn');
    const _nRight = document.getElementById('ninjaRightBtn');
    const _nBoost = document.getElementById('ninjaBoostBtn');
    let _nSteerPointerId = null;
    let _nBoostPointerId = null;

    if (_nLeft) {
      _nLeft.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        _nSteerPointerId = e.pointerId;
        try { _nLeft.setPointerCapture(e.pointerId); } catch (_) {}
        ninjaTouchSteer = -1;
      });
      const relL = (e) => {
        if (_nSteerPointerId === null || e.pointerId === _nSteerPointerId) {
          _nSteerPointerId = null;
          if (ninjaTouchSteer < 0) ninjaTouchSteer = 0;
        }
      };
      _nLeft.addEventListener('pointerup', relL);
      _nLeft.addEventListener('pointercancel', relL);
      _nLeft.addEventListener('lostpointercapture', relL);
    }

    if (_nRight) {
      _nRight.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        _nSteerPointerId = e.pointerId;
        try { _nRight.setPointerCapture(e.pointerId); } catch (_) {}
        ninjaTouchSteer = 1;
      });
      const relR = (e) => {
        if (_nSteerPointerId === null || e.pointerId === _nSteerPointerId) {
          _nSteerPointerId = null;
          if (ninjaTouchSteer > 0) ninjaTouchSteer = 0;
        }
      };
      _nRight.addEventListener('pointerup', relR);
      _nRight.addEventListener('pointercancel', relR);
      _nRight.addEventListener('lostpointercapture', relR);
    }

    if (_nBoost) {
      _nBoost.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        AudioFX.unlock();
        _nBoostPointerId = e.pointerId;
        try { _nBoost.setPointerCapture(e.pointerId); } catch (_) {}
        ninjaTouchBoost = true;
      });
      const relB = (e) => {
        if (_nBoostPointerId === null || e.pointerId === _nBoostPointerId) {
          _nBoostPointerId = null;
          ninjaTouchBoost = false;
        }
      };
      _nBoost.addEventListener('pointerup', relB);
      _nBoost.addEventListener('pointercancel', relB);
      _nBoost.addEventListener('lostpointercapture', relB);
    }
  }

  return {
    start: startNinjaMiniGame,
    update: updateNinjaMiniGame,
    render: renderNinjaMiniGame,
    getState: () => ninjaState,
    getTouchSteer: () => ninjaTouchSteer,
    getTouchBoost: () => ninjaTouchBoost,
    setTouchSteer: (val) => { ninjaTouchSteer = Number(val) || 0; },
    setTouchBoost: (val) => { ninjaTouchBoost = Boolean(val); },
    syncTouchHud: syncMiniGameTouchHud,
    bindEvents
  };
}
