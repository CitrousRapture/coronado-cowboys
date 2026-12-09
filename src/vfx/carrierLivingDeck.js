/**
 * Coronado Cowboys: Living USS Enterprise (CVN-65) Flight Deck Choreography
 *
 * Brings the 1:1 true-scale 1260 x 446 px carrier flight deck to life with:
 *  - Properly scaled parked USN Air Wing aircraft (F/A-18C, EA-6B, S-3B, E-2C, SH-3 Sea King
 *    with live spinning rotors/props, plus Catapult 2 companion Hornet)
 *  - A/S32A-31 "Tilly" crash crane parked forward of the island
 *  - Active MD-3 yellow deck tow tractor ("Spotting Dolly") slowly towing an A-6E Intruder
 *    along the starboard taxiway with a beckoning Yellow-Shirt Director & White-Shirt Wing-Walker
 *  - Articulated 2-segment arm "Skittles" deck crew choreography around Catapult 1:
 *      * Yellow-Shirt Shooter: ready -> overhead run-up twirl -> knee-drop bow-point launch sweep
 *      * Green-Shirt Catapult Hookup: shuttle check -> hustle across foul line -> blast crouch
 *      * Brown-Shirt Plane Captain & White-Shirt Safety Checker: wing/intake clear -> step clear & duck
 *      * Purple-Shirt ("Grapes") & Red-Shirt Ordnance stationed near island & elevators
 *  - Raised Catapult 1 & Catapult 2 Jet Blast Deflectors (JBDs) with live spool-up exhaust wash
 */

import { CVN65_DECK, cvnUvToLocal } from '../engine/carrierDeckGeo.js';
import { drawBankedAircraftSprite } from './spriteBankShadow.js';
import { drawAircraftRotorsAndProps } from './rotorPropRenderer.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / Math.max(0.0001, b - a));
  return t * t * (3 - 2 * t);
};

// Authentic USN jersey sleeve & highlight colors matching our tinted Skittles sprites
export const SKITTLE_PALETTES = Object.freeze({
  yellow: { spriteKey: 'deckCrewYellow', sleeve: '#facc15', sleeveDark: '#a16207', wand: true, wandCol: '#ff7b1a' },
  green:  { spriteKey: 'deckCrewGreen',  sleeve: '#22c55e', sleeveDark: '#15803d', wand: false, wandCol: null },
  purple: { spriteKey: 'deckCrewPurple', sleeve: '#a855f7', sleeveDark: '#6b21a8', wand: false, wandCol: null },
  red:    { spriteKey: 'deckCrewRed',    sleeve: '#ef4444', sleeveDark: '#991b1b', wand: false, wandCol: null },
  brown:  { spriteKey: 'deckCrewBrown',  sleeve: '#b47442', sleeveDark: '#713f12', wand: false, wandCol: null },
  white:  { spriteKey: 'deckCrewWhite',  sleeve: '#e2e8f0', sleeveDark: '#64748b', wand: false, wandCol: null }
});

// Parked USN Air Wing & Deck Vehicles (true deck scale, verified clear of Cat 1 & landing strip)
export const CVN65_PARKED_AIRCRAFT = Object.freeze([
  // Catapult 2 companion Hornet staged behind Cat 2 JBD
  { id: 'cat2_hornet', spriteKey: 'f18', u: 0.436, v: 0.295, lengthPx: 63, heading: CVN65_DECK.cat2.angle, idling: true },
  // Starboard Elevator #1 (forward of island)
  { id: 'stbd_e1_f18', spriteKey: 'f18', u: 0.802, v: 0.415, lengthPx: 63, heading: -2.42, idling: false },
  // Starboard Elevator #2 (just forward of island)
  { id: 'stbd_e2_ea6b', spriteKey: 'ea6b', u: 0.800, v: 0.502, lengthPx: 67, heading: -2.18, idling: false },
  // Starboard Aft Elevator #3 — Plane Guard SH-3 Sea King idling with spinning blades!
  { id: 'stbd_e3_seaking', spriteKey: 'seaking', u: 0.806, v: 0.768, lengthPx: 64, heading: -1.52, idling: true, rotorSpeed: 0.55 },
  // Starboard Fantail Patio — S-3B Viking parked clear of arresting wires
  { id: 'stbd_aft_s3b', spriteKey: 's3b', u: 0.742, v: 0.865, lengthPx: 60, heading: -2.25, idling: false },
  // Port Aft Elevator #4 — E-2C Hawkeye spotting & idling twin props
  { id: 'port_e4_e2c', spriteKey: 'e2c', u: 0.215, v: 0.772, lengthPx: 65, heading: -0.78, idling: true, rotorSpeed: 0.32 }
]);

// A/S32A-31 "Tilly" Crash & Salvage Crane parked forward-inboard of the Island tower
export const CVN65_TILLY_CRANE = Object.freeze({
  u: 0.735,
  v: 0.568,
  lengthPx: 44,
  heading: -2.22
});

/**
 * Evaluates the live MD-3 Yellow Tow Tractor + towed A-6E Intruder + marshaling team
 * along the open starboard/central taxiway ("The Street") in carrier-local coordinates.
 */
export function evaluateTugTowChoreography(time = 0) {
  const startPt = cvnUvToLocal(0.618, 0.558);
  const endPt = cvnUvToLocal(0.556, 0.432);
  const cycleSec = 28.0;
  const phase = ((Number(time) || 0) % cycleSec + cycleSec) % cycleSec;

  // 0..10s: smooth forward tow | 10..14s: brake/chock check pause | 14..24s: slow pushback | 24..28s: pause
  let u = 0;
  let moving = 0; // +1 forward, -1 reverse, 0 paused
  if (phase < 10.0) {
    u = smoothstep(0, 10.0, phase);
    moving = 1;
  } else if (phase < 14.0) {
    u = 1.0;
    moving = 0;
  } else if (phase < 24.0) {
    u = 1.0 - smoothstep(14.0, 24.0, phase);
    moving = -1;
  } else {
    u = 0.0;
    moving = 0;
  }

  const dx = endPt.x - startPt.x;
  const dy = endPt.y - startPt.y;
  const trackAng = Math.atan2(dy, dx); // pointing forward-port up the taxiway
  const dirX = Math.cos(trackAng);
  const dirY = Math.sin(trackAng);
  const perpX = -dirY;
  const perpY = dirX;

  const tugX = startPt.x + dx * u;
  const tugY = startPt.y + dy * u;

  // Tow bar attaches tug rear hitch to towed A-6E Intruder nose gear
  const towGap = 44;
  const jetX = tugX - dirX * towGap;
  const jetY = tugY - dirY * towGap;

  // Yellow-Shirt Plane Director walks 22px ahead of tug facing back toward tractor driver
  const dirWalkBob = moving !== 0 ? Math.sin(time * 5.2) * 1.1 : 0;
  const director = {
    x: tugX + dirX * 23 + perpX * (5 + dirWalkBob),
    y: tugY + dirY * 23 + perpY * (5 + dirWalkBob),
    facing: trackAng + Math.PI, // facing back toward tug & jet
    pose: moving !== 0 ? 'director_beckon' : 'inspect_clear',
    moving: moving !== 0
  };

  // White-Shirt Wing-Walker pacing safely off the towed A-6E's port wingtip
  const walker = {
    x: jetX - perpX * 36 + dirX * 4,
    y: jetY - perpY * 36 + dirY * 4,
    facing: trackAng + Math.PI * 0.35,
    pose: moving !== 0 ? 'wing_walker' : 'idle_deck',
    moving: moving !== 0
  };

  return {
    tug: { x: tugX, y: tugY, heading: trackAng, lengthPx: 25, moving },
    jet: { x: jetX, y: jetY, heading: trackAng, lengthPx: 62, spriteKey: 'a6' },
    towBar: {
      x0: tugX - dirX * 11,
      y0: tugY - dirY * 11,
      x1: jetX + dirX * 23,
      y1: jetY + dirY * 23
    },
    director,
    walker
  };
}

/**
 * Computes exact carrier-local positions, facing angles, and articulated arm poses for
 * all Catapult 1, Catapult 2, and Island flight-deck Skittles crew members.
 *
 * catPhase: 'overview' | 'dive' | 'spool' | 'fired' | 'idle'
 * phaseT:   0..1 normalized progress inside the current cat phase
 */
export function evaluateCat1CrewChoreography({
  time = 0,
  catPhase = 'idle',
  phaseT = 0
} = {}) {
  const c1 = CVN65_DECK.cat1;
  const clearProg = catPhase === 'overview'
    ? 0
    : (catPhase === 'dive' ? smoothstep(0.05, 0.92, phaseT) : 1.0);
  const isDiving = catPhase === 'dive' && clearProg > 0.04 && clearProg < 0.96;
  const isSpool = catPhase === 'spool';
  const isFired = catPhase === 'fired';

  // 1) Yellow-Shirt Catapult 1 Shooter (star of the launch ballet!)
  const shPos = c1.shooter;
  const shooterPose = isFired
    ? 'shooter_salute_launch'
    : (isSpool
      ? (phaseT >= 0.66 ? 'shooter_salute_launch' : 'shooter_runup')
      : (catPhase === 'dive' ? 'shooter_runup' : 'shooter_ready'));
  // Shooter faces toward Cat 1 jet while ready/spooling, snaps body toward bow on launch sweep
  const shooterFacing = shooterPose === 'shooter_salute_launch'
    ? c1.angle + 0.14
    : Math.atan2(c1.stage.y - shPos.y, c1.stage.x - shPos.x);

  // 2) Green-Shirt Catapult Hookup Crewman: checks nose gear shuttle -> hustles port across foul line -> blast crouch!
  const grStart = cvnUvToLocal(0.606, 0.282);
  const grSafe = cvnUvToLocal(0.518, 0.296);
  const grX = grStart.x + (grSafe.x - grStart.x) * clearProg;
  const grY = grStart.y + (grSafe.y - grStart.y) * clearProg;
  const grFacing = isDiving
    ? Math.atan2(grSafe.y - grStart.y, grSafe.x - grStart.x)
    : Math.atan2(c1.stage.y - grY, c1.stage.x - grX);
  const grPose = catPhase === 'overview'
    ? 'hookup_work'
    : (isDiving ? 'hustle_run' : ((isSpool || isFired) ? 'blast_crouch' : 'idle_deck'));

  // 3) Brown-Shirt Plane Captain (starboard forward of Cat 1): checks intakes -> thumbs-up clear -> steps clear & crouches
  const brStart = cvnUvToLocal(0.706, 0.268);
  const brSafe = cvnUvToLocal(0.742, 0.280);
  const brX = brStart.x + (brSafe.x - brStart.x) * clearProg;
  const brY = brStart.y + (brSafe.y - brStart.y) * clearProg;
  const brPose = catPhase === 'overview'
    ? 'inspect_clear'
    : (isDiving ? 'hustle_run' : ((isSpool || isFired) ? 'blast_crouch' : 'idle_deck'));

  // 4) White-Shirt Safety / Final Checker (port aft of Cat 1 wing): scans wing/flaps -> hustles back clear of JBD -> crouches
  const whStart = cvnUvToLocal(0.580, 0.318);
  const whSafe = cvnUvToLocal(0.516, 0.340);
  const whX = whStart.x + (whSafe.x - whStart.x) * clearProg;
  const whY = whStart.y + (whSafe.y - whStart.y) * clearProg;
  const whPose = catPhase === 'overview'
    ? 'inspect_clear'
    : (isDiving ? 'hustle_run' : ((isSpool || isFired) ? 'blast_crouch' : 'idle_deck'));

  // 5) Catapult 2 Crew (companion Green-Shirt hookup + Yellow-Shirt Shooter tending Cat 2 Hornet)
  const c2Green = cvnUvToLocal(0.394, 0.286);
  const c2Shooter = cvnUvToLocal(0.348, 0.258);

  // 6) Island & Elevator Operations Crew (Purple "Grapes" fuelers + Red Ordnance near Tilly/Elevators)
  const grape1 = cvnUvToLocal(0.716, 0.432);
  const grape2 = cvnUvToLocal(0.718, 0.518);
  const ord1 = cvnUvToLocal(0.688, 0.592);
  const seaKingDir = cvnUvToLocal(0.728, 0.768);

  return [
    { id: 'cat1_shooter', color: 'yellow', x: shPos.x, y: shPos.y, facing: shooterFacing, pose: shooterPose, phaseT, scale: 1.08, hasWands: true },
    { id: 'cat1_green',   color: 'green',  x: grX, y: grY, facing: grFacing, pose: grPose, phaseT, scale: 0.96, hasWands: false },
    { id: 'cat1_brown',   color: 'brown',  x: brX, y: brY, facing: Math.atan2(c1.stage.y - brY, c1.stage.x - brX), pose: brPose, phaseT, scale: 0.96, hasWands: false },
    { id: 'cat1_white',   color: 'white',  x: whX, y: whY, facing: Math.atan2(c1.stage.y - whY, c1.stage.x - whX), pose: whPose, phaseT, scale: 0.96, hasWands: false },
    { id: 'cat2_green',   color: 'green',  x: c2Green.x, y: c2Green.y, facing: 0.25, pose: 'hookup_work', phaseT: 0, scale: 0.94, hasWands: false },
    { id: 'cat2_shooter', color: 'yellow', x: c2Shooter.x, y: c2Shooter.y, facing: 0.32, pose: 'shooter_ready', phaseT: 0, scale: 1.0, hasWands: true },
    { id: 'grape_e1',     color: 'purple', x: grape1.x, y: grape1.y, facing: 0.15 + Math.sin(time * 0.7) * 0.25, pose: 'idle_deck', phaseT: 0, scale: 0.92, hasWands: false },
    { id: 'grape_e2',     color: 'purple', x: grape2.x, y: grape2.y, facing: -0.25 + Math.cos(time * 0.6) * 0.2, pose: 'idle_deck', phaseT: 0, scale: 0.92, hasWands: false },
    { id: 'ord_island',   color: 'red',    x: ord1.x, y: ord1.y, facing: -1.1 + Math.sin(time * 0.5) * 0.2, pose: 'idle_deck', phaseT: 0, scale: 0.92, hasWands: false },
    { id: 'helo_dir',     color: 'yellow', x: seaKingDir.x, y: seaKingDir.y, facing: 0.05, pose: 'director_beckon', phaseT: 0, scale: 0.96, hasWands: true }
  ];
}

/**
 * Computes left & right 2-segment arm joint coordinates in crew-local space
 * (origin = torso center, -Y = facing forward, +X = crewman's right side).
 */
export function computeSkittleArmKinematics(pose, time = 0, phaseT = 0, bodyW = 9.0) {
  const sX = bodyW * 0.36;
  const sY = -bodyW * 0.04;
  const uLen = bodyW * 0.28;
  const fLen = bodyW * 0.27;

  // Helper: 2-segment forward kinematics from shoulder (angles: 0 = straight ahead/-Y, + = outward right)
  const fk = (side, upperAng, elbowDelta, lenMult = 1.0) => {
    const sx = side * sX;
    const sy = sY;
    const a1 = side * upperAng;
    const ex = sx + Math.sin(a1) * (uLen * lenMult);
    const ey = sy - Math.cos(a1) * (uLen * lenMult);
    const a2 = a1 + side * elbowDelta;
    const hx = ex + Math.sin(a2) * (fLen * lenMult);
    const hy = ey - Math.cos(a2) * (fLen * lenMult);
    return { sx, sy, ex, ey, hx, hy, handDirX: Math.sin(a2), handDirY: -Math.cos(a2) };
  };

  if (pose === 'shooter_runup') {
    // Classic USN Catapult Officer "TURN IT UP!" circular overhead right-arm twirl + left steady hold
    const spin = time * 14.5;
    const rElbowX = sX + Math.cos(spin) * (uLen * 0.65) + 0.8;
    const rElbowY = sY - 1.2 + Math.sin(spin) * (uLen * 0.60);
    const rHandX = rElbowX + Math.cos(spin + 0.70) * (fLen * 0.90);
    const rHandY = rElbowY + Math.sin(spin + 0.70) * (fLen * 0.90);
    const left = fk(-1, 0.78 + Math.sin(time * 4.5) * 0.08, -0.45);
    const rLen = Math.hypot(rHandX - rElbowX, rHandY - rElbowY) || 1;
    return {
      crouchScale: 1.0,
      left,
      right: {
        sx: sX, sy: sY, ex: rElbowX, ey: rElbowY, hx: rHandX, hy: rHandY,
        handDirX: (rHandX - rElbowX) / rLen, handDirY: (rHandY - rElbowY) / rLen
      }
    };
  }

  if (pose === 'shooter_salute_launch') {
    // Iconic Top Gun Shooter knee-drop & crisp forward right-arm bow-point sweep!
    const sweep = smoothstep(0.64, 0.90, phaseT);
    const rightAng = (1.05 * (1 - sweep)) + (0.06 * sweep);
    const rightElbow = (0.28 * (1 - sweep)) - (0.04 * sweep);
    const left = fk(-1, 2.05, -0.30, 0.92); // left arm braced aft for knee-drop balance
    const right = fk(1, rightAng, rightElbow, 1.15); // right arm extended straight down the bow!
    return { crouchScale: 0.92, left, right };
  }

  if (pose === 'shooter_ready') {
    const wave = Math.sin(time * 3.4);
    return {
      crouchScale: 1.0,
      left: fk(-1, 1.02 + wave * 0.10, -0.52),
      right: fk(1, 0.68 - wave * 0.14, -0.35)
    };
  }

  if (pose === 'director_beckon') {
    // Classic USN Plane Director rhythmic paired "come ahead" marshaling arm sweeps
    const cyc = Math.sin(time * 6.8);
    const upper = 0.98 - cyc * 0.34;
    const elbow = -0.82 - cyc * 0.38;
    return {
      crouchScale: 1.0,
      left: fk(-1, upper, elbow),
      right: fk(1, upper, elbow)
    };
  }

  if (pose === 'wing_walker') {
    const bob = Math.sin(time * 5.2) * 0.16;
    return {
      crouchScale: 1.0,
      left: fk(-1, 1.32 + bob, -0.22),
      right: fk(1, 0.42, -0.18)
    };
  }

  if (pose === 'hookup_work') {
    const wrk = Math.sin(time * 7.5) * 0.20;
    return {
      crouchScale: 0.92,
      left: fk(-1, 0.44 + wrk, -0.45, 0.85),
      right: fk(1, 0.44 - wrk, -0.45, 0.85)
    };
  }

  if (pose === 'hustle_run') {
    const stride = Math.sin(time * 18.0);
    return {
      crouchScale: 0.98,
      left: fk(-1, 0.95 + stride * 0.55, -0.68, 0.90),
      right: fk(1, 0.95 - stride * 0.55, -0.68, 0.90)
    };
  }

  if (pose === 'blast_crouch') {
    // Tight low safety crouch hugging hands over cranial ear-cups against full-MIL blast
    return {
      crouchScale: 0.86,
      left: fk(-1, 0.52, -1.15, 0.62),
      right: fk(1, 0.52, -1.15, 0.62)
    };
  }

  if (pose === 'inspect_clear') {
    const scan = Math.sin(time * 3.8);
    return {
      crouchScale: 1.0,
      left: fk(-1, 1.05 + scan * 0.20, -0.35),
      right: fk(1, 0.68 - scan * 0.16, -0.28)
    };
  }

  // Default calm idle deck posture
  const breathe = Math.sin(time * 2.2) * 0.08;
  return {
    crouchScale: 1.0,
    left: fk(-1, 1.34 + breathe, -0.42, 0.85),
    right: fk(1, 1.34 - breathe, -0.42, 0.85)
  };
}

/**
 * Draws a single articulated top-down flight deck Skittle crewman in carrier-local space.
 */
function drawDeckCrewMember(ctx, member, sprites, time, isNightOps) {
  const pal = SKITTLE_PALETTES[member.color] || SKITTLE_PALETTES.yellow;
  const sprite = sprites ? sprites[pal.spriteKey] : null;
  const baseW = 9.0 * (member.scale || 1.0);
  const aspect = (sprite && sprite.naturalWidth > 0) ? (sprite.naturalHeight / sprite.naturalWidth) : 0.68;
  const kin = computeSkittleArmKinematics(member.pose, time, member.phaseT || 0, baseW);
  const bw = baseW * kin.crouchScale;
  const bh = bw * aspect;

  ctx.save();
  ctx.translate(member.x, member.y);
  // Crew sprites & kinematics face -Y (north); rotate by facing + PI/2
  ctx.rotate((member.facing || 0) + Math.PI * 0.5);

  // 1. Ground contact shadow
  ctx.fillStyle = isNightOps ? 'rgba(2, 6, 18, 0.55)' : 'rgba(2, 6, 23, 0.38)';
  ctx.beginPath();
  ctx.ellipse(1.0, 1.3, bw * 0.58, bh * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Articulated 2-segment arms drawn beneath shoulder armor
  const drawArm = (arm) => {
    // Dark ink silhouette outline
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0b1120';
    ctx.lineWidth = Math.max(2.3, bw * 0.30);
    ctx.beginPath();
    ctx.moveTo(arm.sx, arm.sy);
    ctx.lineTo(arm.ex, arm.ey);
    ctx.lineTo(arm.hx, arm.hy);
    ctx.stroke();

    // Jersey sleeve fill
    ctx.strokeStyle = isNightOps ? pal.sleeveDark : pal.sleeve;
    ctx.lineWidth = Math.max(1.5, bw * 0.20);
    ctx.beginPath();
    ctx.moveTo(arm.sx, arm.sy);
    ctx.lineTo(arm.ex, arm.ey);
    ctx.lineTo(arm.hx, arm.hy);
    ctx.stroke();

    // Dark flight-deck work glove at hand tip
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(arm.hx, arm.hy, Math.max(1.0, bw * 0.12), 0, Math.PI * 2);
    ctx.fill();

    // Illuminated Night Ops marshaling wands (and compact high-vis orange cones in Dusk!)
    if (member.hasWands && pal.wand) {
      const wandLen = bw * 0.28;
      const wx = arm.hx + arm.handDirX * wandLen;
      const wy = arm.hy + arm.handDirY * wandLen;
      if (isNightOps) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(255, 140, 28, 0.52)';
        ctx.lineWidth = Math.max(3.2, bw * 0.36);
        ctx.beginPath();
        ctx.moveTo(arm.hx, arm.hy);
        ctx.lineTo(wx, wy);
        ctx.stroke();
        ctx.strokeStyle = '#fff3c4';
        ctx.lineWidth = Math.max(1.2, bw * 0.14);
        ctx.beginPath();
        ctx.moveTo(arm.hx, arm.hy);
        ctx.lineTo(wx, wy);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = Math.max(1.3, bw * 0.15);
        ctx.beginPath();
        ctx.moveTo(arm.hx, arm.hy);
        ctx.lineTo(wx, wy);
        ctx.stroke();
      }
    }
  };

  drawArm(kin.left);
  drawArm(kin.right);

  // 3. Crisp painted Tamiya/OVA crew cranial & float-vest torso sprite
  if (sprite && sprite.complete && sprite.naturalWidth > 0) {
    if (isNightOps) ctx.globalAlpha = 0.88;
    ctx.drawImage(sprite, -bw * 0.5, -bh * 0.5, bw, bh);
  } else {
    // Graceful vector fallback before image decode completes
    ctx.fillStyle = pal.sleeve;
    ctx.beginPath();
    ctx.ellipse(0, 0, bw * 0.46, bh * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -bh * 0.08, bw * 0.24, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Draws a raised steel Jet Blast Deflector (JBD) + live spool-up exhaust shimmer blast.
 */
function drawJetBlastDeflector(ctx, pos, trackAngle, spoolIntensity = 0, time = 0, isNightOps = false) {
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(trackAngle + Math.PI * 0.5);

  // Steel blast pit shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.58)';
  ctx.fillRect(-31, -7, 62, 16);

  // Raised hydraulic steel JBD panels (6 segmented ribs)
  ctx.fillStyle = isNightOps ? '#1e293b' : '#334155';
  ctx.fillRect(-29, -6, 58, 12);
  ctx.strokeStyle = isNightOps ? '#475569' : '#64748b';
  ctx.lineWidth = 1.0;
  for (let i = -20; i <= 20; i += 10) {
    ctx.beginPath();
    ctx.moveTo(i, -6);
    ctx.lineTo(i, 6);
    ctx.stroke();
  }
  // Caution amber perimeter trim
  ctx.strokeStyle = isNightOps ? 'rgba(245, 158, 11, 0.65)' : '#f59e0b';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-29, -6, 58, 12);

  // Spool-up twin TF30 jet-blast wash deflecting off the raised JBD face!
  if (spoolIntensity > 0.04) {
    const flicker = 0.82 + Math.sin(time * 52) * 0.18;
    const glow = clamp01(spoolIntensity) * flicker;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const nx of [-10, 10]) {
      const grad = ctx.createRadialGradient(nx, -3, 1.5, nx, 2, 24 + glow * 14);
      grad.addColorStop(0, `rgba(255, 244, 200, ${(0.55 * glow).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(251, 146, 60, ${(0.34 * glow).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(nx, 1, 18 + glow * 10, 12 + glow * 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws a parked or towed true-scale USN aircraft on the carrier deck using our
 * real-time WebGL2 lighting engine + live spinning rotors/props where applicable.
 */
function drawDeckAircraft(ctx, spec, sprites, opts) {
  const { time = 0, theme = 'ocean', threatLvl = 0, isNightOps = false, lightning = 0, lightningDir = 0, fleetTurn = 0 } = opts;
  const img = sprites ? sprites[spec.spriteKey] : null;
  if (!img || !img.complete || img.naturalWidth <= 0) return;

  const sh = spec.lengthPx;
  const sw = sh * (img.naturalWidth / img.naturalHeight);
  const heading = spec.heading;

  ctx.save();
  ctx.translate(spec.x, spec.y);
  ctx.rotate(heading + Math.PI * 0.5);

  // Tight deck-level contact shadow directly beneath parked/towed fuselage
  ctx.save();
  ctx.translate(2.5, 3.2);
  ctx.globalAlpha = isNightOps ? 0.52 : 0.36;
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.ellipse(0, 2, sw * 0.34, sh * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  drawBankedAircraftSprite(ctx, img, sw, sh, 0, {
    spriteKey: spec.spriteKey,
    heading: heading + fleetTurn + Math.PI * 0.5,
    time,
    theme,
    threatLvl,
    isNightOps,
    abOn: false,
    isSuper: false,
    lightning,
    lightningDir
  });

  // Live idling spinning rotor / turboprop blades on SH-3 Sea King & E-2C Hawkeye!
  if (spec.idling) {
    drawAircraftRotorsAndProps(ctx, spec.spriteKey, sw, sh, {
      time: time * (spec.rotorSpeed || 0.45),
      bank: 0,
      isNightOps,
      abOn: false,
      scale: 1
    });
  }

  ctx.restore();
}

/**
 * Draws the entire Living USS Enterprise (CVN-65) flight deck environment in carrier-local space
 * (call right after drawFullSizeCarrierHull() inside the fleetTurn-rotated context!).
 */
export function drawLivingCarrierDeck(ctx, {
  sprites,
  time = 0,
  theme = 'ocean',
  threatLvl = 0,
  isNightOps = false,
  lightning = 0,
  lightningDir = 0,
  fleetTurn = 0,
  catPhase = 'idle',
  phaseT = 0,
  spoolIntensity = 0
} = {}) {
  if (!ctx || !sprites) return;

  // 1. Raised Jet Blast Deflectors (Cat 1 active + Cat 2 companion)
  drawJetBlastDeflector(ctx, CVN65_DECK.cat1.jbd, CVN65_DECK.cat1.angle, spoolIntensity, time, isNightOps);
  drawJetBlastDeflector(ctx, CVN65_DECK.cat2.jbd, CVN65_DECK.cat2.angle, 0.08, time + 3.1, isNightOps);

  // 2. A/S32A-31 "Tilly" Crash & Salvage Crane parked forward-inboard of Island
  const tillyImg = sprites.deckCrane;
  if (tillyImg && tillyImg.complete && tillyImg.naturalWidth > 0) {
    const tp = cvnUvToLocal(CVN65_TILLY_CRANE.u, CVN65_TILLY_CRANE.v);
    const ch = CVN65_TILLY_CRANE.lengthPx;
    const cw = ch * (tillyImg.naturalWidth / tillyImg.naturalHeight);
    ctx.save();
    ctx.translate(tp.x, tp.y);
    ctx.rotate(CVN65_TILLY_CRANE.heading + Math.PI * 0.5);
    ctx.fillStyle = isNightOps ? 'rgba(2, 6, 18, 0.55)' : 'rgba(2, 6, 23, 0.36)';
    ctx.fillRect(-cw * 0.46 + 2, -ch * 0.46 + 2.5, cw * 0.92, ch * 0.92);
    if (isNightOps) ctx.globalAlpha = 0.78;
    ctx.drawImage(tillyImg, -cw * 0.5, -ch * 0.5, cw, ch);
    ctx.restore();
  }

  // 3. Parked USN Air Wing (Elevators #1–#4, Fantail Patio, Catapult 2 companion)
  const acOpts = { time, theme, threatLvl, isNightOps, lightning, lightningDir, fleetTurn };
  for (let i = 0; i < CVN65_PARKED_AIRCRAFT.length; i++) {
    const pSpec = CVN65_PARKED_AIRCRAFT[i];
    const lp = cvnUvToLocal(pSpec.u, pSpec.v);
    drawDeckAircraft(ctx, { ...pSpec, x: lp.x, y: lp.y }, sprites, acOpts);
  }

  // 4. Active Moving MD-3 Yellow Deck Tug + Steel Tow Bar + Towed A-6E Intruder
  const tow = evaluateTugTowChoreography(time);
  // Tow bar beneath nose gear & rear hitch
  ctx.save();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(tow.towBar.x0, tow.towBar.y0);
  ctx.lineTo(tow.towBar.x1, tow.towBar.y1);
  ctx.stroke();
  ctx.strokeStyle = isNightOps ? '#ca8a04' : '#facc15';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(tow.towBar.x0, tow.towBar.y0);
  ctx.lineTo(tow.towBar.x1, tow.towBar.y1);
  ctx.stroke();
  ctx.restore();

  // Towed A-6E Intruder
  drawDeckAircraft(ctx, tow.jet, sprites, acOpts);

  // Yellow MD-3 Spotting Dolly Tow Tractor
  const tugImg = sprites.deckTug;
  ctx.save();
  ctx.translate(tow.tug.x, tow.tug.y);
  ctx.rotate(tow.tug.heading + Math.PI * 0.5);
  if (isNightOps) {
    // Warm tungsten deck-tug headlight cones sweeping across the wet dark steel deck!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const hl = ctx.createRadialGradient(0, -14, 1, 0, -28, 30);
    hl.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
    hl.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = hl;
    ctx.beginPath();
    ctx.moveTo(-5, -10);
    ctx.lineTo(-17, -42);
    ctx.lineTo(17, -42);
    ctx.lineTo(5, -10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  if (tugImg && tugImg.complete && tugImg.naturalWidth > 0) {
    const th = tow.tug.lengthPx;
    const tw = th * (tugImg.naturalWidth / tugImg.naturalHeight);
    ctx.fillStyle = isNightOps ? 'rgba(2, 6, 18, 0.55)' : 'rgba(2, 6, 23, 0.38)';
    ctx.fillRect(-tw * 0.48 + 1.5, -th * 0.48 + 2.0, tw * 0.96, th * 0.96);
    if (isNightOps) ctx.globalAlpha = 0.84;
    ctx.drawImage(tugImg, -tw * 0.5, -th * 0.5, tw, th);
  }
  ctx.restore();

  // 5. Articulated "Skittles" Flight Deck Crew Ballet (Cat 1, Cat 2, Tow Team, Island)
  const crewList = evaluateCat1CrewChoreography({ time, catPhase, phaseT });
  // Append the active tow team (Yellow-Shirt Director + White-Shirt Wing-Walker)
  crewList.push({
    id: 'tow_director',
    color: 'yellow',
    x: tow.director.x,
    y: tow.director.y,
    facing: tow.director.facing,
    pose: tow.director.pose,
    phaseT: 0,
    scale: 0.96,
    hasWands: true
  });
  crewList.push({
    id: 'tow_walker',
    color: 'white',
    x: tow.walker.x,
    y: tow.walker.y,
    facing: tow.walker.facing,
    pose: tow.walker.pose,
    phaseT: 0,
    scale: 0.92,
    hasWands: false
  });

  for (let i = 0; i < crewList.length; i++) {
    drawDeckCrewMember(ctx, crewList[i], sprites, time, isNightOps);
  }
}
