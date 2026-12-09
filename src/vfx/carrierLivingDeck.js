/**
 * Coronado Cowboys: Living USS Enterprise (CVN-65) Late-1980s High-Tempo Flight Deck Ops
 *
 * Authentic 1986–1989 Carrier Air Wing 11 ("Big E") cyclic / flex-deck operations on the
 * 1:1 true-scale 1260 x 446 px flight deck:
 *  1. BOW LAUNCH CYCLE (Catapult 2 + Starboard Elevator #1, 19s elevated op-tempo):
 *     - Hydraulic Deck-Edge Elevator #1 rises out of the warm sodium-lit hangar bay carrying a
 *       rotating CVW-11 aircraft (F/A-18C, A-6E, F-14A, EA-6B, S-3B, E-2C)
 *     - Yellow-Shirt Taxi Director marshals the jet across the forward deck onto Catapult 2
 *     - Hydraulic Cat 2 JBD raises -> Green-Shirt hooks shuttle & hustles to blast crouch ->
 *       Yellow-Shirt Shooter runs overhead twirl -> knee-drop launch sweep -> billowing
 *       Cat 2 catapult steam + twin burner plumes -> Case I clearing turn off-screen!
 *  2. ANGLED DECK RECOVERY CYCLE (3-Wire Traps + MD-3 Tug + Starboard Elevator #2, 24s cycle):
 *     - Returning Air Wing aircraft descends down the angled groove with approach light & FLOLS Meatball
 *     - Catches Wire #3: visible steel cross-deck pendant wire stretches taut in a V behind the tailhook
 *       with twin white rubber tire-smoke bursts on touchdown -> rapid deceleration -> wire snaps back!
 *     - Jet clears foul line -> MD-3 Yellow Tow Tractor ("Spotting Dolly") + Yellow-Shirt Director +
 *       White-Shirt Wing-Walker hook up tow bar and spot jet onto Starboard Elevator #2
 *     - Tug clears -> warning strobes flash -> Elevator #2 descends into the glowing hangar deck pit
 *       until jet vanishes below deck, then rises flush back to flight-deck level!
 *     - Periodic authentic Bolters + automatic Wave-Off right-of-way whenever the player is on approach!
 *  3. LIVE SUPPORT DECK & SKITTLES BALLET:
 *     - Animated 4 cross-deck arresting wires, LSO "Paddles" platform + glowing FLOLS optical lens
 *     - A/S32A-31 "Tilly" crash crane, Plane Guard SH-3 Sea King (spinning rotors), idling E-2C Hawkeye,
 *       and 6 non-overlapping CVW-11 parked spots + full Catapult 1 articulated Skittles launch crew!
 */

import { CVN65_DECK, cvnUvToLocal, sampleCat2LocalPos } from '../engine/carrierDeckGeo.js';
import { drawBankedAircraftSprite } from './spriteBankShadow.js';
import { drawAircraftRotorsAndProps } from './rotorPropRenderer.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / Math.max(0.0001, b - a));
  return t * t * (3 - 2 * t);
};
function lerpAngle(a, b, t) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

// Authentic USN jersey sleeve & highlight colors matching our tinted Skittles sprites
export const SKITTLE_PALETTES = Object.freeze({
  yellow: { spriteKey: 'deckCrewYellow', sleeve: '#facc15', sleeveDark: '#a16207', wand: true, wandCol: '#ff7b1a' },
  green:  { spriteKey: 'deckCrewGreen',  sleeve: '#22c55e', sleeveDark: '#15803d', wand: false, wandCol: null },
  purple: { spriteKey: 'deckCrewPurple', sleeve: '#a855f7', sleeveDark: '#6b21a8', wand: false, wandCol: null },
  red:    { spriteKey: 'deckCrewRed',    sleeve: '#ef4444', sleeveDark: '#991b1b', wand: false, wandCol: null },
  brown:  { spriteKey: 'deckCrewBrown',  sleeve: '#b47442', sleeveDark: '#713f12', wand: false, wandCol: null },
  white:  { spriteKey: 'deckCrewWhite',  sleeve: '#e2e8f0', sleeveDark: '#64748b', wand: false, wandCol: null }
});

// Authentic late-1980s CVW-11 Air Wing roster cycling through launches & recoveries
export const CVW11_LAUNCH_ROSTER = Object.freeze([
  { spriteKey: 'f18',  lengthPx: 63, hasBurner: true,  isProp: false, rotorSpeed: 0 },
  { spriteKey: 'a6',   lengthPx: 62, hasBurner: false, isProp: false, rotorSpeed: 0 },
  { spriteKey: 'f14',  lengthPx: 68, hasBurner: true,  isProp: false, rotorSpeed: 0 },
  { spriteKey: 'ea6b', lengthPx: 66, hasBurner: false, isProp: false, rotorSpeed: 0 },
  { spriteKey: 's3b',  lengthPx: 60, hasBurner: false, isProp: false, rotorSpeed: 0 },
  { spriteKey: 'e2c',  lengthPx: 65, hasBurner: false, isProp: true,  rotorSpeed: 0.72 }
]);

export const CVW11_RECOVERY_ROSTER = Object.freeze([
  { spriteKey: 'f14',  lengthPx: 68, hasBurner: true,  isProp: false, rotorSpeed: 0 },
  { spriteKey: 'a6',   lengthPx: 62, hasBurner: false, isProp: false, rotorSpeed: 0 },
  { spriteKey: 'f18',  lengthPx: 63, hasBurner: true,  isProp: false, rotorSpeed: 0 },
  { spriteKey: 'ea6b', lengthPx: 66, hasBurner: false, isProp: false, rotorSpeed: 0 },
  { spriteKey: 's3b',  lengthPx: 60, hasBurner: false, isProp: false, rotorSpeed: 0 }
]);

// 6 Parked USN Air Wing spots — strictly clear of Cat 1, Cat 2, Elevators #1/#2, and the angled landing deck!
export const CVN65_PARKED_AIRCRAFT = Object.freeze([
  // Starboard Aft Elevator #3 — Plane Guard SH-3 Sea King idling with spinning blades!
  { id: 'stbd_e3_seaking', spriteKey: 'seaking', u: 0.806, v: 0.768, lengthPx: 64, heading: -1.52, idling: true, rotorSpeed: 0.58 },
  // Port Aft Elevator #4 — E-2C Hawkeye idling twin props
  { id: 'port_e4_e2c', spriteKey: 'e2c', u: 0.215, v: 0.772, lengthPx: 65, heading: -0.78, idling: true, rotorSpeed: 0.34 },
  // Starboard Fantail Patio — S-3B Viking
  { id: 'stbd_aft_s3b', spriteKey: 's3b', u: 0.750, v: 0.858, lengthPx: 60, heading: -2.32, idling: false },
  // Starboard Quarter Fantail — A-6E Intruder parked nose-out
  { id: 'stbd_fantail_a6', spriteKey: 'a6', u: 0.760, v: 0.922, lengthPx: 62, heading: -2.55, idling: false },
  // Behind Island ("The Junkyard") — F/A-18C Hornet standing spare
  { id: 'island_aft_f18', spriteKey: 'f18', u: 0.774, v: 0.706, lengthPx: 63, heading: -2.18, idling: false },
  // Port Bow Spot (port of Cat 2 foul line) — EA-6B Prowler tucked cleanly on solid deck clear of launch rail
  { id: 'port_bow_ea6b', spriteKey: 'ea6b', u: 0.326, v: 0.312, lengthPx: 64, heading: -0.92, idling: false }
]);

// A/S32A-31 "Tilly" Crash & Salvage Crane parked forward-inboard of the Island tower
export const CVN65_TILLY_CRANE = Object.freeze({
  u: 0.735,
  v: 0.568,
  lengthPx: 44,
  heading: -2.22
});

export const CAT2_CYCLE_SEC = 19.0;
export const RECOVERY_CYCLE_SEC = 24.0;
const RECOVERY_PHASE_OFFSET_SEC = 9.5; // Staggered so launches & traps overlap continuously!

/**
 * Legacy tug choreography evaluator (kept exported for test compatibility).
 */
export function evaluateTugTowChoreography(time = 0) {
  const startPt = cvnUvToLocal(0.618, 0.558);
  const endPt = cvnUvToLocal(0.556, 0.432);
  const cycleSec = 28.0;
  const phase = ((Number(time) || 0) % cycleSec + cycleSec) % cycleSec;

  let u = 0;
  let moving = 0;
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
  const trackAng = Math.atan2(dy, dx);
  const dirX = Math.cos(trackAng);
  const dirY = Math.sin(trackAng);
  const perpX = -dirY;
  const perpY = dirX;

  const tugX = startPt.x + dx * u;
  const tugY = startPt.y + dy * u;
  const towGap = 44;
  const jetX = tugX - dirX * towGap;
  const jetY = tugY - dirY * towGap;

  const dirWalkBob = moving !== 0 ? Math.sin(time * 5.2) * 1.1 : 0;
  return {
    tug: { x: tugX, y: tugY, heading: trackAng, lengthPx: 25, moving },
    jet: { x: jetX, y: jetY, heading: trackAng, lengthPx: 62, spriteKey: 'a6' },
    towBar: {
      x0: tugX - dirX * 11,
      y0: tugY - dirY * 11,
      x1: jetX + dirX * 23,
      y1: jetY + dirY * 23
    },
    director: {
      x: tugX + dirX * 23 + perpX * (5 + dirWalkBob),
      y: tugY + dirY * 23 + perpY * (5 + dirWalkBob),
      facing: trackAng + Math.PI,
      pose: moving !== 0 ? 'director_beckon' : 'inspect_clear',
      moving: moving !== 0
    },
    walker: {
      x: jetX - perpX * 36 + dirX * 4,
      y: jetY - perpY * 36 + dirY * 4,
      facing: trackAng + Math.PI * 0.35,
      pose: moving !== 0 ? 'wing_walker' : 'idle_deck',
      moving: moving !== 0
    }
  };
}

/**
 * Evaluates the continuous high-tempo BOW LAUNCH CYCLE (Elevator #1 UP -> Taxi -> Catapult 2 Launch -> Clearing Turn).
 * Runs completely clear of the player's Catapult 1 rail!
 */
export function evaluateCat2LaunchCycle(time = 0) {
  const safeT = Math.max(0, Number(time) || 0);
  // Start slightly pre-staged at +5.2s so the very first Overview frame already shows active taxi/launch motion!
  const shifted = safeT + 5.2;
  const cycleIdx = Math.floor(shifted / CAT2_CYCLE_SEC);
  const t = shifted - cycleIdx * CAT2_CYCLE_SEC;
  const ac = CVW11_LAUNCH_ROSTER[cycleIdx % CVW11_LAUNCH_ROSTER.length];

  const e1 = CVN65_DECK.elevators.e1;
  const c2 = CVN65_DECK.cat2;
  const wpMid = cvnUvToLocal(0.558, 0.398); // Central taxi turn point strictly aft of Cat 1 JBD!
  const wpEntry = cvnUvToLocal(0.456, 0.365); // Approach behind Cat 2 JBD before rolling onto shuttle

  let phase = 'elev1_rise';
  let phaseT = 0;
  let elevDepth = 0; // 0 = flush with flight deck, 1 = down at hangar bay
  let elevStrobe = false;
  let jbdRaise = 0;
  let spoolIntensity = 0;
  let steamActive = 0;
  let steamShuttleT = 0;
  let steamResidual = 0;

  let visible = true;
  let x = e1.x;
  let y = e1.y;
  let heading = -Math.PI; // Nose pointing inboard (port) off Starboard Elevator #1
  let bank = 0;
  let alt = 0;
  let alpha = 1;
  let scale = 1;
  let abIntensity = 0;
  let onElev1 = false;
  let dirBeckon = false;

  if (t < 3.0) {
    // Beat 1: Starboard Elevator #1 rises from warm-lit Hangar Bay carrying fresh CVW-11 jet!
    phase = 'elev1_rise';
    phaseT = t / 3.0;
    const ease = smoothstep(0.08, 0.92, phaseT);
    elevDepth = 1.0 - ease;
    elevStrobe = phaseT < 0.94;
    onElev1 = true;
    x = e1.x;
    y = e1.y;
    heading = -Math.PI + 0.16;
    scale = lerp(0.84, 1.0, ease);
    alpha = smoothstep(0.02, 0.30, phaseT);
  } else if (t < 7.4) {
    // Beat 2: Jet taxis under power off Elevator #1 across forward deck onto Catapult 2 rail!
    phase = 'taxi_to_cat2';
    phaseT = (t - 3.0) / 4.4;
    elevDepth = 0;
    dirBeckon = true;
    if (phaseT < 0.42) {
      const u = smoothstep(0, 0.42, phaseT);
      x = lerp(e1.x, wpMid.x, u);
      y = lerp(e1.y, wpMid.y, u);
      heading = lerpAngle(-Math.PI + 0.16, Math.atan2(wpMid.y - e1.y, wpMid.x - e1.x), smoothstep(0, 0.3, u));
    } else if (phaseT < 0.76) {
      const u = smoothstep(0.42, 0.76, phaseT);
      x = lerp(wpMid.x, wpEntry.x, u);
      y = lerp(wpMid.y, wpEntry.y, u);
      heading = lerpAngle(Math.atan2(wpMid.y - e1.y, wpMid.x - e1.x), Math.atan2(c2.stage.y - wpEntry.y, c2.stage.x - wpEntry.x), u);
    } else {
      const u = smoothstep(0.76, 1.0, phaseT);
      x = lerp(wpEntry.x, c2.stage.x, u);
      y = lerp(wpEntry.y, c2.stage.y, u);
      heading = lerpAngle(Math.atan2(c2.stage.y - wpEntry.y, c2.stage.x - wpEntry.x), c2.angle, u);
    }
    abIntensity = 0.08;
  } else if (t < 9.8) {
    // Beat 3: Catapult 2 JBD hydraulically rises; Green-Shirt hooks nose shuttle & hustles clear!
    phase = 'cat2_hookup';
    phaseT = (t - 7.4) / 2.4;
    jbdRaise = smoothstep(0.05, 0.55, phaseT);
    x = c2.stage.x;
    y = c2.stage.y;
    heading = c2.angle;
    spoolIntensity = 0.08;
    steamResidual = 0.18; // Pre-launch wispy track steam
  } else if (t < 12.6) {
    // Beat 4: Full-power spool against raised Cat 2 JBD; Shooter overhead run-up twirl -> knee-drop!
    phase = 'cat2_spool';
    phaseT = (t - 9.8) / 2.8;
    jbdRaise = 1.0;
    spoolIntensity = 0.22 + smoothstep(0, 0.65, phaseT) * 0.78;
    abIntensity = ac.hasBurner ? (0.35 + spoolIntensity * 0.65) : (0.18 + spoolIntensity * 0.35);
    const jitter = Math.sin(safeT * 58) * (0.35 + spoolIntensity * 1.15);
    x = c2.stage.x + c2.dirX * jitter;
    y = c2.stage.y + c2.dirY * jitter;
    heading = c2.angle;
    steamResidual = 0.26 + spoolIntensity * 0.18;
  } else if (t < 13.55) {
    // Beat 5: Fierce C-13-1 Catapult 2 stroke down the 375px port-bow rail with billowing steam!
    phase = 'cat2_stroke';
    phaseT = (t - 12.6) / 0.95;
    jbdRaise = 1.0;
    spoolIntensity = 1.0 - phaseT * 0.55;
    abIntensity = ac.hasBurner ? 1.0 : 0.55;
    const railT = 0.06 + (phaseT * phaseT * 0.70 + phaseT * 0.30) * 1.02;
    const pos = sampleCat2LocalPos(railT);
    x = pos.x;
    y = pos.y;
    heading = c2.angle;
    steamActive = 1.0;
    steamShuttleT = clamp01(railT);
    steamResidual = 0.45;
  } else if (t < 17.6) {
    // Beat 6: Lift-off off bow lip -> Case I port clearing turn -> climbs & vectors cleanly off-screen!
    phase = 'cat2_climb_clear';
    phaseT = (t - 13.55) / 4.05;
    jbdRaise = 1.0 - smoothstep(0.18, 0.55, phaseT);
    steamActive = Math.max(0, 1.0 - phaseT * 3.8);
    steamShuttleT = 1.0;
    steamResidual = Math.max(0, 1.0 - phaseT * 1.15);

    const bowPos = sampleCat2LocalPos(1.08);
    const climbDist = phaseT * 1120 + phaseT * phaseT * 420;
    // Authentic Case I port bow clearing turn (curves ~22 deg port away from Cat 1 & landing traffic!)
    const turnRad = -0.38 * smoothstep(0.06, 0.78, phaseT);
    const avgAng = c2.angle + turnRad * 0.52;
    x = bowPos.x + Math.cos(avgAng) * climbDist;
    y = bowPos.y + Math.sin(avgAng) * climbDist;
    heading = c2.angle + turnRad;
    bank = -0.44 * Math.sin(Math.min(1, phaseT * 1.4) * Math.PI);
    alt = smoothstep(0.0, 0.55, phaseT);
    scale = 1.0 + alt * 0.24;
    abIntensity = ac.hasBurner ? Math.max(0.25, 1.0 - phaseT * 0.55) : 0.35;
    alpha = 1.0 - smoothstep(0.74, 0.98, phaseT);
    visible = alpha > 0.01;
  } else {
    // Beat 7: Empty Elevator #1 drops back down into the hangar bay to fetch the next CVW-11 jet!
    phase = 'elev1_reset';
    phaseT = (t - 17.6) / 1.4;
    elevDepth = smoothstep(0.08, 0.92, phaseT);
    elevStrobe = true;
    visible = false;
  }

  // Dynamic Catapult 2 Crew + Elevator #1 Taxi Director
  const shPos = c2.shooter;
  const shPose = phase === 'cat2_stroke'
    ? 'shooter_salute_launch'
    : (phase === 'cat2_spool'
      ? (phaseT >= 0.72 ? 'shooter_salute_launch' : 'shooter_runup')
      : 'shooter_ready');
  const shFacing = shPose === 'shooter_salute_launch'
    ? c2.angle - 0.14
    : Math.atan2(c2.stage.y - shPos.y, c2.stage.x - shPos.x);

  const grWork = cvnUvToLocal(0.396, 0.286);
  const grSafe = cvnUvToLocal(0.324, 0.312);
  const grClear = phase === 'cat2_hookup'
    ? smoothstep(0.55, 0.98, phaseT)
    : ((phase === 'cat2_spool' || phase === 'cat2_stroke') ? 1.0 : 0.0);
  const grX = lerp(grWork.x, grSafe.x, grClear);
  const grY = lerp(grWork.y, grSafe.y, grClear);
  const grPose = (phase === 'cat2_hookup' && grClear < 0.06)
    ? 'hookup_work'
    : ((grClear > 0.06 && grClear < 0.94)
      ? 'hustle_run'
      : ((phase === 'cat2_spool' || phase === 'cat2_stroke') ? 'blast_crouch' : 'idle_deck'));

  const taxiDirPos = cvnUvToLocal(0.676, 0.398);
  const crew = [
    { id: 'cat2_shooter', color: 'yellow', x: shPos.x, y: shPos.y, facing: shFacing, pose: shPose, phaseT, scale: 1.0, hasWands: true },
    { id: 'cat2_green', color: 'green', x: grX, y: grY, facing: Math.atan2(c2.stage.y - grY, c2.stage.x - grX), pose: grPose, phaseT, scale: 0.94, hasWands: false },
    {
      id: 'elev1_director',
      color: 'yellow',
      x: taxiDirPos.x,
      y: taxiDirPos.y,
      facing: Math.atan2(y - taxiDirPos.y, x - taxiDirPos.x),
      pose: dirBeckon ? 'director_beckon' : 'inspect_clear',
      phaseT,
      scale: 0.96,
      hasWands: true
    }
  ];

  return {
    cycleIdx,
    phase,
    phaseT,
    elev1: {
      ...e1,
      depth: elevDepth,
      stanchionsUp: elevDepth > 0.04 || elevStrobe,
      strobeOn: elevStrobe,
      hangarGlow: smoothstep(0.05, 0.65, elevDepth)
    },
    jbd2: { raise: jbdRaise, spoolIntensity },
    steam: { active: steamActive, shuttleT: steamShuttleT, residual: steamResidual },
    jet: {
      visible,
      spriteKey: ac.spriteKey,
      lengthPx: ac.lengthPx,
      x,
      y,
      heading,
      bank,
      alt,
      alpha,
      scale,
      abIntensity,
      idling: ac.isProp,
      rotorSpeed: ac.isProp ? (phase === 'cat2_spool' || phase === 'cat2_stroke' || phase === 'cat2_climb_clear' ? 1.15 : 0.62) : 0,
      onElev1
    },
    crew
  };
}

/**
 * Evaluates the continuous ANGLED DECK RECOVERY CYCLE:
 * Inbound Groove -> 3-Wire Trap (or Bolter / Player Wave-Off) -> Clear Foul Line ->
 * MD-3 Tug Hookup & Tow -> Starboard Elevator #2 DOWN to Hangar Deck -> Empty Elevator Reset!
 */
export function evaluateRecoveryAndElevatorCycle(time = 0, { playerOnApproach = false } = {}) {
  const safeT = Math.max(0, Number(time) || 0);
  const shifted = safeT + RECOVERY_PHASE_OFFSET_SEC;
  const cycleIdx = Math.floor(shifted / RECOVERY_CYCLE_SEC);
  const t = shifted - cycleIdx * RECOVERY_CYCLE_SEC;
  const ac = CVW11_RECOVERY_ROSTER[cycleIdx % CVW11_RECOVERY_ROSTER.length];

  const ld = CVN65_DECK.landing;
  const e2 = CVN65_DECK.elevators.e2;
  const wire3Pt = ld.wire3;
  // Exact 100% clear angled-deck centerline touchdown & roll-out points
  const trapStopPt = {
    x: wire3Pt.x + ld.dirX * 165,
    y: wire3Pt.y + ld.dirY * 165
  };
  // Forward-mid staging pocket completely clear of the angled foul line, Cat 1, and Cat 2
  const clearSpot = cvnUvToLocal(0.556, 0.506);
  const tugStandby = cvnUvToLocal(0.655, 0.538);

  // Every 5th pass is a real carrier Bolter; if the player is on final approach, inbound jets Wave Off cleanly!
  const scheduledBolter = (cycleIdx % 5 === 4);
  const isWaveOff = Boolean(playerOnApproach && t < 5.2);
  const isBolter = scheduledBolter || isWaveOff;

  let phase = 'groove_approach';
  let phaseT = 0;
  let elevDepth = 0;
  let elevStrobe = false;

  let visible = true;
  let x = wire3Pt.x;
  let y = wire3Pt.y;
  let heading = ld.angle;
  let bank = 0;
  let alt = 0;
  let alpha = 1;
  let scale = 1;
  let abIntensity = 0;
  let approachLight = false;
  let onElev2 = false;

  let wireTension = 0;
  let wirePullX = wire3Pt.x;
  let wirePullY = wire3Pt.y;
  let tireSmokeActive = 0;
  let flolsActive = false;
  let flolsBallOffset = 0;

  let tugX = tugStandby.x;
  let tugY = tugStandby.y;
  let tugHeading = Math.PI;
  let tugMoving = 0;
  let towAttached = false;
  let towBar = { visible: false, x0: 0, y0: 0, x1: 0, y1: 0 };

  let dirX = tugStandby.x - 18;
  let dirY = tugStandby.y - 14;
  let dirFacing = Math.PI;
  let dirPose = 'idle_deck';
  let walkX = tugStandby.x - 22;
  let walkY = tugStandby.y + 18;
  let walkFacing = Math.PI * 0.75;
  let walkPose = 'idle_deck';

  if (isBolter && t < 8.6) {
    // Authentic BOLTER or PLAYER-PRIORITY WAVE-OFF!
    if (t < 3.8) {
      phase = isWaveOff ? 'wave_off' : 'groove_approach';
      phaseT = t / 3.8;
      flolsActive = true;
      const distAft = lerp(1120, 0, phaseT);
      x = wire3Pt.x - ld.dirX * distAft;
      y = wire3Pt.y - ld.dirY * distAft;
      heading = ld.angle;
      alt = isWaveOff ? Math.max(0.28, 1.0 - phaseT * 0.75) : (1.0 - smoothstep(0.0, 0.96, phaseT));
      scale = 1.0 + alt * 0.28;
      alpha = smoothstep(0.0, 0.14, phaseT);
      approachLight = true;
      flolsBallOffset = isWaveOff ? 0.8 : Math.sin(phaseT * 6.0) * 0.22;
    } else {
      phase = isWaveOff ? 'wave_off' : 'bolter_go_around';
      phaseT = (t - 3.8) / 4.8;
      flolsActive = phaseT < 0.25;
      const runDist = phaseT * 1240 + phaseT * phaseT * 460;
      const turnRad = -0.32 * smoothstep(0.22, 0.85, phaseT);
      const avgAng = ld.angle + turnRad * 0.45;
      x = wire3Pt.x + Math.cos(avgAng) * runDist;
      y = wire3Pt.y + Math.sin(avgAng) * runDist;
      heading = ld.angle + turnRad;
      bank = -0.42 * smoothstep(0.18, 0.55, phaseT) * (1 - smoothstep(0.7, 1.0, phaseT));
      alt = isWaveOff ? lerp(0.28, 1.0, smoothstep(0, 0.45, phaseT)) : smoothstep(0.14, 0.62, phaseT);
      scale = 1.0 + alt * 0.28;
      abIntensity = ac.hasBurner ? 1.0 : 0.65;
      tireSmokeActive = (!isWaveOff && phaseT < 0.14) ? (1 - phaseT / 0.14) : 0;
      alpha = 1.0 - smoothstep(0.70, 0.98, phaseT);
      visible = alpha > 0.01;
    }
  } else if (isBolter) {
    phase = 'deck_clear';
    phaseT = (t - 8.6) / (RECOVERY_CYCLE_SEC - 8.6);
    visible = false;
  } else if (t < 3.8) {
    // Beat 1: Inbound groove approach along angled deck centerline with approach light & converging shadow!
    phase = 'groove_approach';
    phaseT = t / 3.8;
    flolsActive = true;
    const distAft = lerp(1120, 0, phaseT);
    x = wire3Pt.x - ld.dirX * distAft;
    y = wire3Pt.y - ld.dirY * distAft;
    heading = ld.angle;
    alt = 1.0 - smoothstep(0.0, 0.98, phaseT);
    scale = 1.0 + alt * 0.28;
    alpha = smoothstep(0.0, 0.15, phaseT);
    approachLight = true;
    flolsBallOffset = Math.sin(phaseT * 5.2) * 0.18;
    dirPose = 'inspect_clear';
  } else if (t < 5.2) {
    // Beat 2: 3-WIRE ARRESTED TRAP! Wire #3 stretches taut into a steel V + twin tire-smoke puffs!
    phase = 'wire_trap';
    phaseT = (t - 3.8) / 1.4;
    flolsActive = phaseT < 0.35;
    const decel = 1.0 - Math.pow(1.0 - phaseT, 2.35);
    x = lerp(wire3Pt.x, trapStopPt.x, decel);
    y = lerp(wire3Pt.y, trapStopPt.y, decel);
    heading = ld.angle;
    alt = 0;
    approachLight = phaseT < 0.65;
    abIntensity = (phaseT < 0.45 && ac.hasBurner) ? (0.45 * (1 - phaseT / 0.45)) : 0; // Pilot goes full MIL on touchdown per USN NATOPS!
    wireTension = Math.sin(Math.min(1, phaseT * 1.15) * Math.PI * 0.5);
    wirePullX = x - Math.cos(heading) * (ac.lengthPx * 0.44);
    wirePullY = y - Math.sin(heading) * (ac.lengthPx * 0.44);
    tireSmokeActive = phaseT < 0.45 ? (1.0 - phaseT / 0.45) : 0;
    dirPose = 'director_beckon';
  } else if (t < 7.4) {
    // Beat 3: Wire snaps smoothly back into battery; jet taxis starboard off angled deck clear of foul line!
    phase = 'wire_retract_taxi';
    phaseT = (t - 5.2) / 2.2;
    const wireSnap = Math.max(0, 1.0 - phaseT * 2.6);
    wireTension = wireSnap;
    wirePullX = lerp(wire3Pt.x, trapStopPt.x - Math.cos(ld.angle) * (ac.lengthPx * 0.44), wireSnap);
    wirePullY = lerp(wire3Pt.y, trapStopPt.y - Math.sin(ld.angle) * (ac.lengthPx * 0.44), wireSnap);
    const u = smoothstep(0.12, 0.96, phaseT);
    x = lerp(trapStopPt.x, clearSpot.x, u);
    y = lerp(trapStopPt.y, clearSpot.y, u);
    heading = lerpAngle(ld.angle, 0.0, smoothstep(0.18, 0.92, phaseT)); // Turns nose starboard toward Elevator #2!
    dirX = clearSpot.x + 56;
    dirY = clearSpot.y - 10;
    dirFacing = Math.PI;
    dirPose = 'director_beckon';
  } else if (t < 9.2) {
    // Beat 4: MD-3 Yellow Tow Tractor rolls out from Island standby to jet nose gear & latches tow bar!
    phase = 'tug_hookup';
    phaseT = (t - 7.4) / 1.8;
    x = clearSpot.x;
    y = clearSpot.y;
    heading = 0.0; // Facing starboard (+X) toward Elevator #2
    const hookPos = { x: clearSpot.x + 44, y: clearSpot.y };
    const u = smoothstep(0, 0.85, phaseT);
    tugX = lerp(tugStandby.x, hookPos.x, u);
    tugY = lerp(tugStandby.y, hookPos.y, u);
    tugHeading = lerpAngle(Math.PI, 0.0, smoothstep(0.45, 0.92, phaseT));
    tugMoving = u < 0.85 ? 1 : 0;
    towAttached = phaseT >= 0.78;
    dirX = hookPos.x + 24;
    dirY = hookPos.y - 8;
    dirFacing = Math.PI;
    dirPose = phaseT < 0.78 ? 'director_beckon' : 'inspect_clear';
    walkX = x - 8;
    walkY = y - 34;
    walkFacing = Math.PI * 0.5;
    walkPose = 'wing_walker';
  } else if (t < 15.8) {
    // Beat 5: MD-3 Tug + Tow Bar + Director + Wing-Walker smoothly tow trapped jet onto Starboard Elevator #2!
    phase = 'tug_to_elev2';
    phaseT = (t - 9.2) / 6.6;
    const u = smoothstep(0.0, 0.96, phaseT);
    x = lerp(clearSpot.x, e2.x - 4, u);
    y = lerp(clearSpot.y, e2.y, u);
    heading = 0.0;
    tugX = x + 44;
    tugY = y;
    tugHeading = 0.0;
    tugMoving = u < 0.96 ? 1 : 0;
    towAttached = true;
    const bob = Math.sin(safeT * 5.4) * 1.2;
    // Director walks inboard ahead-side of tug (never steps off deck edge!)
    dirX = Math.min(e2.x - 30, tugX - 8);
    dirY = y - 24 + bob;
    dirFacing = Math.atan2(y - dirY, x - dirX);
    dirPose = 'director_beckon';
    walkX = Math.min(e2.x - 34, x - 6);
    walkY = y + 32 - bob;
    walkFacing = -Math.PI * 0.45;
    walkPose = 'wing_walker';
  } else if (t < 17.4) {
    // Beat 6: Tow bar disconnects; MD-3 Tug backs clear to standby; Elevator #2 strobes begin flashing!
    phase = 'tug_clear';
    phaseT = (t - 15.8) / 1.6;
    x = e2.x - 4;
    y = e2.y;
    heading = 0.0;
    onElev2 = true;
    elevStrobe = phaseT > 0.45;
    const u = smoothstep(0.10, 0.95, phaseT);
    tugX = lerp(e2.x + 20, tugStandby.x, u);
    tugY = lerp(e2.y + 18, tugStandby.y, u);
    tugHeading = Math.atan2(tugStandby.y - (e2.y + 18), tugStandby.x - (e2.x + 20));
    tugMoving = -1;
    dirX = tugStandby.x - 16;
    dirY = tugStandby.y - 16;
    dirFacing = 0.1;
    dirPose = 'inspect_clear';
    walkX = tugStandby.x - 22;
    walkY = tugStandby.y + 18;
    walkFacing = -0.2;
    walkPose = 'idle_deck';
  } else {
    // Beat 7: Starboard Elevator #2 descends smoothly into glowing hangar pit -> jet vanishes -> empty elevator rises flush!
    phase = 'elev2_cycle';
    phaseT = (t - 17.4) / 6.6;
    elevStrobe = true;
    x = e2.x - 4;
    y = e2.y;
    heading = 0.0;
    onElev2 = true;
    if (phaseT < 0.46) {
      // Descending with trapped jet into the warm sodium-lit hangar deck
      const u = smoothstep(0.0, 0.46, phaseT);
      elevDepth = u;
      scale = lerp(1.0, 0.84, u);
      alpha = 1.0 - smoothstep(0.72, 1.0, u);
      visible = alpha > 0.01;
    } else if (phaseT < 0.62) {
      // Open hangar bay glow beat (trapped jet moved off into hangar deck!)
      elevDepth = 1.0;
      visible = false;
    } else {
      // Empty Elevator #2 rises back flush to flight-deck level ready for next recovery!
      const u = smoothstep(0.62, 0.98, phaseT);
      elevDepth = 1.0 - u;
      visible = false;
      elevStrobe = phaseT < 0.95;
    }
    dirPose = 'inspect_clear';
  }

  if (towAttached && visible) {
    const noseX = x + Math.cos(heading) * (ac.lengthPx * 0.36);
    const noseY = y + Math.sin(heading) * (ac.lengthPx * 0.36);
    const hitchX = tugX - Math.cos(tugHeading) * 11;
    const hitchY = tugY - Math.sin(tugHeading) * 11;
    towBar = { visible: true, x0: hitchX, y0: hitchY, x1: noseX, y1: noseY };
  }

  // Two White-Shirt LSO ("Paddles") Officers standing on the Port Aft LSO Platform watching the groove!
  const lsoPt = ld.lso;
  const lsoCrew = [
    {
      id: 'lso_paddles_1',
      color: 'white',
      x: lsoPt.x,
      y: lsoPt.y,
      facing: Math.atan2(wire3Pt.y + 160 - lsoPt.y, wire3Pt.x - lsoPt.x),
      pose: flolsActive ? 'inspect_clear' : 'idle_deck',
      phaseT,
      scale: 0.94,
      hasWands: false
    },
    {
      id: 'lso_paddles_2',
      color: 'white',
      x: lsoPt.x - 10,
      y: lsoPt.y + 13,
      facing: Math.atan2(wire3Pt.y + 140 - (lsoPt.y + 13), wire3Pt.x - (lsoPt.x - 10)),
      pose: 'idle_deck',
      phaseT,
      scale: 0.90,
      hasWands: false
    }
  ];

  return {
    cycleIdx,
    isBolter,
    isWaveOff,
    phase,
    phaseT,
    elev2: {
      ...e2,
      depth: elevDepth,
      stanchionsUp: elevDepth > 0.04 || elevStrobe,
      strobeOn: elevStrobe,
      hangarGlow: smoothstep(0.05, 0.65, elevDepth)
    },
    wire3: { pullX: wirePullX, pullY: wirePullY, tension: wireTension },
    tireSmoke: { active: tireSmokeActive, x, y, heading },
    flols: { active: flolsActive || playerOnApproach, ballOffset: flolsBallOffset, waveOff: isWaveOff },
    jet: {
      visible,
      spriteKey: ac.spriteKey,
      lengthPx: ac.lengthPx,
      x,
      y,
      heading,
      bank,
      alt,
      alpha,
      scale,
      abIntensity,
      approachLight,
      idling: ac.isProp,
      rotorSpeed: ac.isProp ? 0.65 : 0,
      onElev2
    },
    tug: { x: tugX, y: tugY, heading: tugHeading, lengthPx: 25, moving: tugMoving, attached: towAttached },
    towBar,
    director: { x: dirX, y: dirY, facing: dirFacing, pose: dirPose },
    walker: { x: walkX, y: walkY, facing: walkFacing, pose: walkPose },
    lsoCrew
  };
}

/**
 * Computes exact carrier-local positions, facing angles, and articulated arm poses for
 * all Catapult 1 and Island flight-deck Skittles crew members.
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

  const shPos = c1.shooter;
  const shooterPose = isFired
    ? 'shooter_salute_launch'
    : (isSpool
      ? (phaseT >= 0.66 ? 'shooter_salute_launch' : 'shooter_runup')
      : (catPhase === 'dive' ? 'shooter_runup' : 'shooter_ready'));
  const shooterFacing = shooterPose === 'shooter_salute_launch'
    ? c1.angle + 0.14
    : Math.atan2(c1.stage.y - shPos.y, c1.stage.x - shPos.x);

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

  const brStart = cvnUvToLocal(0.706, 0.268);
  const brSafe = cvnUvToLocal(0.742, 0.280);
  const brX = brStart.x + (brSafe.x - brStart.x) * clearProg;
  const brY = brStart.y + (brSafe.y - brStart.y) * clearProg;
  const brPose = catPhase === 'overview'
    ? 'inspect_clear'
    : (isDiving ? 'hustle_run' : ((isSpool || isFired) ? 'blast_crouch' : 'idle_deck'));

  const whStart = cvnUvToLocal(0.580, 0.318);
  const whSafe = cvnUvToLocal(0.516, 0.340);
  const whX = whStart.x + (whSafe.x - whStart.x) * clearProg;
  const whY = whStart.y + (whSafe.y - whStart.y) * clearProg;
  const whPose = catPhase === 'overview'
    ? 'inspect_clear'
    : (isDiving ? 'hustle_run' : ((isSpool || isFired) ? 'blast_crouch' : 'idle_deck'));

  // Island & Elevator Operations Crew (Purple "Grapes" fuelers, Red Ordnance, Helo Director)
  const grape1 = cvnUvToLocal(0.714, 0.432);
  const grape2 = cvnUvToLocal(0.716, 0.518);
  const ord1 = cvnUvToLocal(0.688, 0.592);
  const ord2 = cvnUvToLocal(0.700, 0.678);
  const seaKingDir = cvnUvToLocal(0.728, 0.768);

  return [
    { id: 'cat1_shooter', color: 'yellow', x: shPos.x, y: shPos.y, facing: shooterFacing, pose: shooterPose, phaseT, scale: 1.08, hasWands: true },
    { id: 'cat1_green',   color: 'green',  x: grX, y: grY, facing: grFacing, pose: grPose, phaseT, scale: 0.96, hasWands: false },
    { id: 'cat1_brown',   color: 'brown',  x: brX, y: brY, facing: Math.atan2(c1.stage.y - brY, c1.stage.x - brX), pose: brPose, phaseT, scale: 0.96, hasWands: false },
    { id: 'cat1_white',   color: 'white',  x: whX, y: whY, facing: Math.atan2(c1.stage.y - whY, c1.stage.x - whX), pose: whPose, phaseT, scale: 0.96, hasWands: false },
    { id: 'grape_e1',     color: 'purple', x: grape1.x, y: grape1.y, facing: 0.15 + Math.sin(time * 0.7) * 0.25, pose: 'idle_deck', phaseT: 0, scale: 0.92, hasWands: false },
    { id: 'grape_e2',     color: 'purple', x: grape2.x, y: grape2.y, facing: -0.25 + Math.cos(time * 0.6) * 0.2, pose: 'idle_deck', phaseT: 0, scale: 0.92, hasWands: false },
    { id: 'ord_island',   color: 'red',    x: ord1.x, y: ord1.y, facing: -1.1 + Math.sin(time * 0.5) * 0.2, pose: 'idle_deck', phaseT: 0, scale: 0.92, hasWands: false },
    { id: 'ord_aft',      color: 'red',    x: ord2.x, y: ord2.y, facing: -0.6 + Math.cos(time * 0.45) * 0.25, pose: 'inspect_clear', phaseT: 0, scale: 0.90, hasWands: false },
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
    const sweep = smoothstep(0.64, 0.90, phaseT);
    const rightAng = (1.05 * (1 - sweep)) + (0.06 * sweep);
    const rightElbow = (0.28 * (1 - sweep)) - (0.04 * sweep);
    const left = fk(-1, 2.05, -0.30, 0.92);
    const right = fk(1, rightAng, rightElbow, 1.15);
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

  const breathe = Math.sin(time * 2.2) * 0.08;
  return {
    crouchScale: 1.0,
    left: fk(-1, 1.34 + breathe, -0.42, 0.85),
    right: fk(1, 1.34 - breathe, -0.42, 0.85)
  };
}

/**
 * Draws a live animated CVN-65 Deck-Edge Aircraft Elevator:
 * - Warm sodium-vapor lit hangar bay shaft underneath when lowered
 * - Hydraulic steel deck platform shrinking with vertical descent parallax
 * - Flashing amber warning strobes & perimeter safety stanchion lines when moving
 */
function drawHydraulicElevatorBay(ctx, elev, time, isNightOps) {
  const hw = elev.w * 0.5;
  const hh = elev.h * 0.5;
  const depth = clamp01(elev.depth || 0);

  ctx.save();
  ctx.translate(elev.x, elev.y);

  // 1. Recessed Hangar Bay Pit (visible whenever the elevator drops below flight-deck level!)
  if (depth > 0.015) {
    // Deep recessed dark hangar shaft opening
    ctx.fillStyle = '#070b14';
    ctx.fillRect(-hw, -hh, elev.w, elev.h);

    // Warm sodium-vapor hangar deck lighting spilling out of the open inboard hangar door!
    const glow = clamp01(elev.hangarGlow || depth);
    const doorGrad = ctx.createLinearGradient(-hw, 0, hw * 0.85, 0);
    doorGrad.addColorStop(0, `rgba(251, 191, 36, ${(0.42 * glow).toFixed(3)})`);
    doorGrad.addColorStop(0.32, `rgba(245, 158, 11, ${(0.22 * glow).toFixed(3)})`);
    doorGrad.addColorStop(0.75, `rgba(30, 41, 59, ${(0.18 * glow).toFixed(3)})`);
    doorGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = doorGrad;
    ctx.fillRect(-hw + 2, -hh + 3, elev.w - 4, elev.h - 6);

    // Steel hydraulic guide rails along fore & aft bulkhead walls
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 2.0;
    for (const ry of [-hh + 7, hh - 7]) {
      ctx.beginPath();
      ctx.moveTo(-hw + 2, ry);
      ctx.lineTo(hw - 4, ry);
      ctx.stroke();
    }

    // Descending / rising hydraulic steel deck platform (parallax inset as it drops!)
    const inset = depth * 6.5;
    const pw = Math.max(12, elev.w - inset * 2);
    const ph = Math.max(16, elev.h - inset * 2);
    const shade = Math.round(lerp(isNightOps ? 34 : 62, 18, depth));
    ctx.fillStyle = `rgb(${shade}, ${shade + 5}, ${shade + 12})`;
    ctx.fillRect(-pw * 0.5, -ph * 0.5, pw, ph);

    // Non-skid tie-down grid lines on moving platform
    ctx.strokeStyle = `rgba(203, 213, 225, ${(0.18 * (1 - depth * 0.65)).toFixed(3)})`;
    ctx.lineWidth = 0.8;
    ctx.strokeRect(-pw * 0.5 + 3, -ph * 0.5 + 3, pw - 6, ph - 6);

    // Yellow-black hazard border along moving elevator lip
    ctx.strokeStyle = `rgba(250, 204, 21, ${(0.68 * (1 - depth * 0.45)).toFixed(3)})`;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-pw * 0.5, -ph * 0.5, pw, ph);
  }

  // 2. Flight-deck perimeter safety stanchions & flashing amber warning beacons when active
  if (elev.stanchionsUp) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.78)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(-hw, -hh);
    ctx.lineTo(-hw, hh);
    ctx.moveTo(-hw, -hh);
    ctx.lineTo(hw - 2, -hh);
    ctx.moveTo(-hw, hh);
    ctx.lineTo(hw - 2, hh);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (elev.strobeOn) {
    const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 13.0));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const sy of [-hh + 3, hh - 3]) {
      const sg = ctx.createRadialGradient(-hw + 2, sy, 0.8, -hw + 2, sy, 11);
      sg.addColorStop(0, `rgba(254, 240, 138, ${(0.85 * pulse).toFixed(3)})`);
      sg.addColorStop(0.5, `rgba(245, 158, 11, ${(0.45 * pulse).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(-hw + 2, sy, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws the 4 cross-deck arresting pendant wires across the angled landing deck,
 * dynamically stretching Wire #3 into a taut V attached to any trapping jet's tailhook!
 */
function drawArrestingWires(ctx, wire3State, isNightOps) {
  const ld = CVN65_DECK.landing;
  const wiresY = ld.wiresY;
  const fY = ld.foulLine.y;
  const sY = ld.stern.y;

  ctx.save();
  for (let i = 0; i < wiresY.length; i++) {
    const wy = wiresY[i];
    const frac = clamp01((wy - fY) / Math.max(1, sY - fY));
    const cx = lerp(ld.foulLine.x, ld.stern.x, frac);
    // Deck-edge arresting gear sheaves perpendicular to angled runway (~54px each side)
    const perpX = -ld.dirY;
    const perpY = ld.dirX;
    const xL = cx - perpX * 52;
    const yL = wy - perpY * 52;
    const xR = cx + perpX * 52;
    const yR = wy + perpY * 52;

    const isPulling = (i === 2 && wire3State && wire3State.tension > 0.02);
    ctx.strokeStyle = isPulling
      ? (isNightOps ? 'rgba(226, 232, 240, 0.85)' : 'rgba(241, 245, 249, 0.90)')
      : (isNightOps ? 'rgba(148, 163, 184, 0.30)' : 'rgba(15, 23, 42, 0.52)');
    ctx.lineWidth = isPulling ? 2.1 : 1.3;
    ctx.beginPath();
    ctx.moveTo(xL, yL);
    if (isPulling) {
      ctx.lineTo(wire3State.pullX, wire3State.pullY);
    }
    ctx.lineTo(xR, yR);
    ctx.stroke();

    // Subtle metallic sheen along stretched wire under arrestment load
    if (isPulling) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.38)';
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(xL, yL);
      ctx.lineTo(wire3State.pullX, wire3State.pullY);
      ctx.lineTo(xR, yR);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Draws the Port-Mid FLOLS Optical Landing System ("Meatball") lens & datum lights.
 */
function drawFlolsMeatball(ctx, flolsState, time, isNightOps) {
  const pt = CVN65_DECK.landing.flols;
  ctx.save();
  ctx.translate(pt.x, pt.y);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-9, -4, 18, 8);
  const bright = flolsState && flolsState.active ? 1.0 : (isNightOps ? 0.55 : 0.35);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // Green horizontal datum lights
  ctx.fillStyle = `rgba(34, 197, 94, ${(0.88 * bright).toFixed(3)})`;
  ctx.fillRect(-8, -1.2, 5, 2.4);
  ctx.fillRect(3, -1.2, 5, 2.4);
  // Center amber meatball (or flashing red wave-off lights!)
  if (flolsState && flolsState.waveOff) {
    const blink = Math.sin(time * 22) > 0 ? 1.0 : 0.2;
    ctx.fillStyle = `rgba(244, 63, 94, ${blink.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const ballY = (flolsState ? flolsState.ballOffset : 0) * 2.2;
    const g = ctx.createRadialGradient(0, ballY, 0.5, 0, ballY, 6.5);
    g.addColorStop(0, `rgba(254, 240, 138, ${(0.95 * bright).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(251, 146, 60, ${(0.55 * bright).toFixed(3)})`);
    g.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, ballY, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

/**
 * Draws procedural volumetric-look white catapult steam racing out of the Catapult 2 track
 * behind an accelerating AI launch jet and drifting aft across the bow in the 18kt wind!
 */
function drawCat2TrackSteam(ctx, steam, time, isNightOps) {
  if (!steam || (steam.active <= 0.01 && steam.residual <= 0.02)) return;
  const c2 = CVN65_DECK.cat2;
  const strokeAmt = clamp01(steam.active || 0);
  const resAmt = clamp01(steam.residual || 0);
  const maxT = strokeAmt > 0.05 ? clamp01(steam.shuttleT) : 1.0;

  ctx.save();
  const puffs = strokeAmt > 0.05 ? 18 : 10;
  for (let i = 0; i < puffs; i++) {
    const frac = (i + 0.5) / puffs;
    if (frac > maxT) continue;
    const p = sampleCat2LocalPos(frac);
    const drift = ((time * 0.85 + i * 0.37) % 1.0);
    const windOffX = Math.sin(time * 1.4 + i * 1.9) * (6 + drift * 12) + drift * 9;
    const windOffY = drift * 22;
    const trailingFade = strokeAmt > 0.05
      ? smoothstep(0.0, 0.12, maxT - frac) * (0.45 + 0.55 * frac)
      : (1.0 - drift) * 0.55;
    const alpha = Math.min(0.68, (strokeAmt * 0.52 + resAmt * 0.24) * trailingFade);
    if (alpha <= 0.015) continue;

    const rad = (strokeAmt > 0.05 ? 11 : 8) + drift * 14 + (i % 3) * 3;
    const gr = ctx.createRadialGradient(p.x + windOffX, p.y + windOffY, 1.5, p.x + windOffX, p.y + windOffY, rad);
    if (isNightOps) {
      gr.addColorStop(0, `rgba(226, 232, 240, ${(alpha * 0.72).toFixed(3)})`);
      gr.addColorStop(0.55, `rgba(148, 163, 184, ${(alpha * 0.34).toFixed(3)})`);
      gr.addColorStop(1, 'rgba(148, 163, 184, 0)');
    } else {
      gr.addColorStop(0, `rgba(255, 251, 240, ${alpha.toFixed(3)})`);
      gr.addColorStop(0.52, `rgba(226, 232, 240, ${(alpha * 0.45).toFixed(3)})`);
      gr.addColorStop(1, 'rgba(226, 232, 240, 0)');
    }
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(p.x + windOffX, p.y + windOffY, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draws twin white rubber touchdown smoke puffs off both main landing gear during a 3-wire trap or bolter.
 */
function drawTouchdownTireSmoke(ctx, smoke, isNightOps) {
  if (!smoke || smoke.active <= 0.02) return;
  const a = clamp01(smoke.active);
  const perpX = -Math.sin(smoke.heading);
  const perpY = Math.cos(smoke.heading);
  const aftX = -Math.cos(smoke.heading);
  const aftY = -Math.sin(smoke.heading);
  ctx.save();
  for (const side of [-1, 1]) {
    for (let k = 0; k < 2; k++) {
      const px = smoke.x + perpX * (side * 9) + aftX * (10 + (1 - a) * 26 + k * 9);
      const py = smoke.y + perpY * (side * 9) + aftY * (10 + (1 - a) * 26 + k * 9);
      const r = 7 + (1 - a) * 14 + k * 4;
      const g = ctx.createRadialGradient(px, py, 1, px, py, r);
      const col = isNightOps ? '203, 213, 225' : '248, 250, 252';
      g.addColorStop(0, `rgba(${col}, ${(0.55 * a).toFixed(3)})`);
      g.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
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
  ctx.rotate((member.facing || 0) + Math.PI * 0.5);

  ctx.fillStyle = isNightOps ? 'rgba(2, 6, 18, 0.55)' : 'rgba(2, 6, 23, 0.38)';
  ctx.beginPath();
  ctx.ellipse(1.0, 1.3, bw * 0.58, bh * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();

  const drawArm = (arm) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0b1120';
    ctx.lineWidth = Math.max(2.3, bw * 0.30);
    ctx.beginPath();
    ctx.moveTo(arm.sx, arm.sy);
    ctx.lineTo(arm.ex, arm.ey);
    ctx.lineTo(arm.hx, arm.hy);
    ctx.stroke();

    ctx.strokeStyle = isNightOps ? pal.sleeveDark : pal.sleeve;
    ctx.lineWidth = Math.max(1.5, bw * 0.20);
    ctx.beginPath();
    ctx.moveTo(arm.sx, arm.sy);
    ctx.lineTo(arm.ex, arm.ey);
    ctx.lineTo(arm.hx, arm.hy);
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(arm.hx, arm.hy, Math.max(1.0, bw * 0.12), 0, Math.PI * 2);
    ctx.fill();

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

  if (sprite && sprite.complete && sprite.naturalWidth > 0) {
    if (isNightOps) ctx.globalAlpha = 0.88;
    ctx.drawImage(sprite, -bw * 0.5, -bh * 0.5, bw, bh);
  } else {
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
 * Draws an animated hydraulic steel Jet Blast Deflector (JBD) + live spool-up exhaust shimmer blast.
 */
function drawJetBlastDeflector(ctx, pos, trackAngle, raise = 1.0, spoolIntensity = 0, time = 0, isNightOps = false) {
  const r = clamp01(raise);
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(trackAngle + Math.PI * 0.5);

  // Flush deck recess / raised blast pit shadow
  ctx.fillStyle = `rgba(2, 6, 23, ${(0.24 + 0.38 * r).toFixed(3)})`;
  ctx.fillRect(-31, -7, 62, 12 + r * 5);

  const panelH = 8 + r * 4.5;
  ctx.fillStyle = isNightOps ? (r > 0.3 ? '#1e293b' : '#111827') : (r > 0.3 ? '#334155' : '#26303f');
  ctx.fillRect(-29, -panelH * 0.5, 58, panelH);
  ctx.strokeStyle = isNightOps ? '#475569' : '#64748b';
  ctx.lineWidth = 1.0;
  for (let i = -20; i <= 20; i += 10) {
    ctx.beginPath();
    ctx.moveTo(i, -panelH * 0.5);
    ctx.lineTo(i, panelH * 0.5);
    ctx.stroke();
  }
  ctx.strokeStyle = isNightOps
    ? `rgba(245, 158, 11, ${(0.26 + 0.44 * r).toFixed(3)})`
    : `rgba(245, 158, 11, ${(0.35 + 0.65 * r).toFixed(3)})`;
  ctx.lineWidth = 1.1 + r * 0.6;
  ctx.strokeRect(-29, -panelH * 0.5, 58, panelH);

  // Spool-up twin jet-blast wash deflecting off the raised JBD face!
  if (spoolIntensity > 0.04 && r > 0.3) {
    const flicker = 0.82 + Math.sin(time * 52) * 0.18;
    const glow = clamp01(spoolIntensity) * flicker * r;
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
 * Draws a parked, taxiing, launching, trapping, or elevator-riding true-scale USN aircraft
 * with real-time WebGL2 banking lighting, altitude shadow offset, burner plumes, approach light, and spinning props/rotors.
 */
function drawDeckAircraft(ctx, spec, sprites, opts) {
  if (!spec || spec.visible === false) return;
  const { time = 0, theme = 'ocean', threatLvl = 0, isNightOps = false, lightning = 0, lightningDir = 0, fleetTurn = 0 } = opts;
  const img = sprites ? sprites[spec.spriteKey] : null;
  if (!img || !img.complete || img.naturalWidth <= 0) return;

  const sc = spec.scale || 1.0;
  const sh = spec.lengthPx * sc;
  const sw = sh * (img.naturalWidth / img.naturalHeight);
  const heading = spec.heading || 0;
  const bank = spec.bank || 0;
  const alt = clamp01(spec.alt || 0);
  const alpha = spec.alpha !== undefined ? clamp01(spec.alpha) : 1.0;
  if (alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(spec.x, spec.y);
  ctx.rotate(heading + Math.PI * 0.5);

  // Dynamic deck / airborne shadow (tight when on deck, pulls down-right & softens when airborne!)
  ctx.save();
  const shOffX = 2.5 + alt * 26;
  const shOffY = 3.2 + alt * 28;
  ctx.translate(shOffX, shOffY);
  ctx.globalAlpha = alpha * (isNightOps ? 0.50 : 0.36) * (1.0 - alt * 0.45);
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.ellipse(0, 2, sw * (0.34 - alt * 0.05), sh * (0.42 - alt * 0.05), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Twin afterburner / MIL jet exhaust plumes during spool, launch stroke, bolter, or climb-out
  if ((spec.abIntensity || 0) > 0.06) {
    const ab = clamp01(spec.abIntensity);
    const flk = 0.85 + Math.sin(time * 68 + spec.x) * 0.15;
    const pLen = (14 + ab * 26) * sc * flk;
    const pW = (3.4 + ab * 2.4) * sc;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const nx of [-sw * 0.085, sw * 0.085]) {
      const by = sh * 0.44;
      const g = ctx.createLinearGradient(nx, by, nx, by + pLen);
      g.addColorStop(0, `rgba(255, 250, 220, ${(0.90 * ab).toFixed(3)})`);
      g.addColorStop(0.35, `rgba(251, 146, 60, ${(0.72 * ab).toFixed(3)})`);
      g.addColorStop(0.75, `rgba(56, 189, 248, ${(0.35 * ab).toFixed(3)})`);
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(nx - pW, by);
      ctx.lineTo(nx, by + pLen);
      ctx.lineTo(nx + pW, by);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Nose landing / approach floodlight cone on inbound traps
  if (spec.approachLight) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const ny = -sh * 0.46;
    const lg = ctx.createRadialGradient(0, ny, 1.5, 0, ny - 18, 28);
    lg.addColorStop(0, 'rgba(255, 252, 235, 0.90)');
    lg.addColorStop(0.4, 'rgba(254, 240, 138, 0.36)');
    lg.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(0, ny, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawBankedAircraftSprite(ctx, img, sw, sh, bank, {
    spriteKey: spec.spriteKey,
    heading: heading + fleetTurn + Math.PI * 0.5,
    time,
    theme,
    threatLvl,
    isNightOps,
    abOn: (spec.abIntensity || 0) > 0.45,
    isSuper: false,
    lightning,
    lightningDir
  });

  // Live spinning rotors / turboprop blades on SH-3 Sea King & E-2C Hawkeye!
  if (spec.idling) {
    drawAircraftRotorsAndProps(ctx, spec.spriteKey, sw, sh, {
      time: time * (spec.rotorSpeed || 0.45),
      bank,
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
  spoolIntensity = 0,
  playerOnApproach = false
} = {}) {
  if (!ctx || !sprites) return;

  // Evaluate both elevated-tempo flight-ops pipelines!
  const launchOps = evaluateCat2LaunchCycle(time);
  const recOps = evaluateRecoveryAndElevatorCycle(time, { playerOnApproach });
  const acOpts = { time, theme, threatLvl, isNightOps, lightning, lightningDir, fleetTurn };

  // 1. Live Deck-Edge Hydraulic Elevators #1 (Launch Supply) & #2 (Recovery Strike)
  drawHydraulicElevatorBay(ctx, launchOps.elev1, time, isNightOps);
  drawHydraulicElevatorBay(ctx, recOps.elev2, time, isNightOps);

  // 2. Animated 4 Cross-Deck Arresting Pendant Wires + FLOLS Optical Landing System
  drawArrestingWires(ctx, recOps.wire3, isNightOps);
  drawFlolsMeatball(ctx, recOps.flols, time, isNightOps);

  // 3. Animated Hydraulic Jet Blast Deflectors (Cat 1 Player + Cat 2 Active AI Launch)
  const cat1JbdRaise = (catPhase === 'overview' || catPhase === 'dive' || catPhase === 'spool' || catPhase === 'fired') ? 1.0 : 0.08;
  drawJetBlastDeflector(ctx, CVN65_DECK.cat1.jbd, CVN65_DECK.cat1.angle, cat1JbdRaise, spoolIntensity, time, isNightOps);
  drawJetBlastDeflector(ctx, CVN65_DECK.cat2.jbd, CVN65_DECK.cat2.angle, launchOps.jbd2.raise, launchOps.jbd2.spoolIntensity, time + 3.1, isNightOps);

  // 4. A/S32A-31 "Tilly" Crash & Salvage Crane parked forward-inboard of Island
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

  // 5. Parked USN Air Wing (Elevators #3/#4, Fantail Patio, Island Aft, Port Bow)
  for (let i = 0; i < CVN65_PARKED_AIRCRAFT.length; i++) {
    const pSpec = CVN65_PARKED_AIRCRAFT[i];
    const lp = cvnUvToLocal(pSpec.u, pSpec.v);
    drawDeckAircraft(ctx, { ...pSpec, x: lp.x, y: lp.y }, sprites, acOpts);
  }

  // 6. Catapult 2 Volumetric Track Steam (beneath accelerating Cat 2 jet!)
  drawCat2TrackSteam(ctx, launchOps.steam, time, isNightOps);

  // 7. Recovery MD-3 Tow Bar + Trapped Jet (when on deck / on Elevator #2) + MD-3 Spotting Dolly Tug
  if (recOps.towBar.visible) {
    ctx.save();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(recOps.towBar.x0, recOps.towBar.y0);
    ctx.lineTo(recOps.towBar.x1, recOps.towBar.y1);
    ctx.stroke();
    ctx.strokeStyle = isNightOps ? '#ca8a04' : '#facc15';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(recOps.towBar.x0, recOps.towBar.y0);
    ctx.lineTo(recOps.towBar.x1, recOps.towBar.y1);
    ctx.stroke();
    ctx.restore();
  }

  // Draw deck-level / elevator-riding jets first, then airborne climbing/approaching jets above crew!
  if (launchOps.jet.visible && launchOps.jet.alt < 0.05) {
    drawDeckAircraft(ctx, launchOps.jet, sprites, acOpts);
  }
  if (recOps.jet.visible && recOps.jet.alt < 0.05) {
    drawTouchdownTireSmoke(ctx, recOps.tireSmoke, isNightOps);
    drawDeckAircraft(ctx, recOps.jet, sprites, acOpts);
  }

  // Yellow MD-3 Spotting Dolly Tow Tractor
  const tugImg = sprites.deckTug;
  ctx.save();
  ctx.translate(recOps.tug.x, recOps.tug.y);
  ctx.rotate(recOps.tug.heading + Math.PI * 0.5);
  if (isNightOps) {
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
    const th = recOps.tug.lengthPx;
    const tw = th * (tugImg.naturalWidth / tugImg.naturalHeight);
    ctx.fillStyle = isNightOps ? 'rgba(2, 6, 18, 0.55)' : 'rgba(2, 6, 23, 0.38)';
    ctx.fillRect(-tw * 0.48 + 1.5, -th * 0.48 + 2.0, tw * 0.96, th * 0.96);
    if (isNightOps) ctx.globalAlpha = 0.84;
    ctx.drawImage(tugImg, -tw * 0.5, -th * 0.5, tw, th);
  }
  ctx.restore();

  // 8. Articulated "Skittles" Flight Deck Crew Ballet (Cat 1, Cat 2, Elev #1 Director, Tow Team, LSOs, Island)
  const crewList = evaluateCat1CrewChoreography({ time, catPhase, phaseT });
  for (let i = 0; i < launchOps.crew.length; i++) crewList.push(launchOps.crew[i]);
  for (let i = 0; i < recOps.lsoCrew.length; i++) crewList.push(recOps.lsoCrew[i]);
  crewList.push({
    id: 'tow_director',
    color: 'yellow',
    x: recOps.director.x,
    y: recOps.director.y,
    facing: recOps.director.facing,
    pose: recOps.director.pose,
    phaseT: 0,
    scale: 0.96,
    hasWands: true
  });
  crewList.push({
    id: 'tow_walker',
    color: 'white',
    x: recOps.walker.x,
    y: recOps.walker.y,
    facing: recOps.walker.facing,
    pose: recOps.walker.pose,
    phaseT: 0,
    scale: 0.92,
    hasWands: false
  });

  for (let i = 0; i < crewList.length; i++) {
    drawDeckCrewMember(ctx, crewList[i], sprites, time, isNightOps);
  }

  // 9. Airborne Launching / Approaching / Boltering CVW-11 Jets drawn cleanly OVER the flight deck & crew!
  if (launchOps.jet.visible && launchOps.jet.alt >= 0.05) {
    drawDeckAircraft(ctx, launchOps.jet, sprites, acOpts);
  }
  if (recOps.jet.visible && recOps.jet.alt >= 0.05) {
    drawDeckAircraft(ctx, recOps.jet, sprites, acOpts);
  }

  return {
    cat2Steam: launchOps.steam,
    cat2Spool: launchOps.jbd2.spoolIntensity
  };
}
