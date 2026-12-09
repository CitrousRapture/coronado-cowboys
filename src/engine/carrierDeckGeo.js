/**
 * Coronado Cowboys: True-Scale USS Enterprise (CVN-65) Flight Deck Geometry
 *
 * Real-world USS Enterprise (CVN-65) is 342.3 m long vs F-14A Tomcat 19.10 m (17.92x).
 * With the player F-14A rendered at ~70 px in Arcade world space (~3.66 px/m),
 * full 1:1 true scale for CVN-65 is 1260 x 446 px (matching the 1042 x 2943 px
 * 4-tile native high-res carrier atlas to within 0.5%).
 *
 * All deck features below are pixel-measured directly from the unified CVN-65 deck art
 * in normalized UV space (u: 0=port .. 1=starboard, v: 0=bow .. 1=stern) and converted
 * to carrier-local coordinates with origin (0, 0) at hull center and bow pointing UP (-Y).
 */

export const CVN65_WORLD_H = 1260;
export const CVN65_WORLD_W = 446;

export function cvnUvToLocal(u, v) {
  return {
    x: (u - 0.5) * CVN65_WORLD_W,
    y: (v - 0.5) * CVN65_WORLD_H
  };
}

const cat1Jbd = cvnUvToLocal(0.654, 0.354);
const cat1Start = cvnUvToLocal(0.652, 0.322);
const cat1Stage = cvnUvToLocal(0.649, 0.296);
const cat1End = cvnUvToLocal(0.602, 0.025);
const cat1Dx = cat1End.x - cat1Start.x;
const cat1Dy = cat1End.y - cat1Start.y;
const cat1Len = Math.hypot(cat1Dx, cat1Dy);
const cat1Angle = Math.atan2(cat1Dy, cat1Dx);

const cat2Jbd = cvnUvToLocal(0.440, 0.354);
const cat2Start = cvnUvToLocal(0.435, 0.322);
const cat2Stage = cvnUvToLocal(0.433, 0.296);
const cat2End = cvnUvToLocal(0.415, 0.025);
const cat2Dx = cat2End.x - cat2Start.x;
const cat2Dy = cat2End.y - cat2Start.y;
const cat2Len = Math.hypot(cat2Dx, cat2Dy);
const cat2Angle = Math.atan2(cat2Dy, cat2Dx);

const sternCenter = cvnUvToLocal(0.585, 0.960);
const wire3Center = cvnUvToLocal(0.485, 0.785);
const foulLineEnd = cvnUvToLocal(0.235, 0.320);
const angledDx = foulLineEnd.x - sternCenter.x;
const angledDy = foulLineEnd.y - sternCenter.y;
const angledAngle = Math.atan2(angledDy, angledDx);

// Deck-edge aircraft elevators pixel-measured on the 1:1 CVN-65 flight deck atlas
const elev1Center = cvnUvToLocal(0.805, 0.412); // Starboard Forward (launch supply UP to Bow Cats)
const elev2Center = cvnUvToLocal(0.804, 0.504); // Starboard Mid fwd of Island (recovery strike DOWN to Hangar)
const elev3Center = cvnUvToLocal(0.806, 0.768); // Starboard Aft behind Island (Plane Guard / Helo)
const elev4Center = cvnUvToLocal(0.215, 0.772); // Port Aft (E-2C / Hawkeye staging)

export const CVN65_DECK = Object.freeze({
  width: CVN65_WORLD_W,
  height: CVN65_WORLD_H,
  cat1: Object.freeze({
    jbd: Object.freeze(cat1Jbd),
    start: Object.freeze(cat1Start),
    stage: Object.freeze(cat1Stage),
    end: Object.freeze(cat1End),
    length: cat1Len,
    angle: cat1Angle,
    dirX: cat1Dx / cat1Len,
    dirY: cat1Dy / cat1Len,
    shooter: Object.freeze(cvnUvToLocal(0.545, 0.258))
  }),
  cat2: Object.freeze({
    jbd: Object.freeze(cat2Jbd),
    start: Object.freeze(cat2Start),
    stage: Object.freeze(cat2Stage),
    end: Object.freeze(cat2End),
    length: cat2Len,
    angle: cat2Angle,
    dirX: cat2Dx / cat2Len,
    dirY: cat2Dy / cat2Len,
    shooter: Object.freeze(cvnUvToLocal(0.348, 0.258))
  }),
  elevators: Object.freeze({
    e1: Object.freeze({ id: 'e1', ...elev1Center, w: 62, h: 90, side: 'stbd' }),
    e2: Object.freeze({ id: 'e2', ...elev2Center, w: 62, h: 90, side: 'stbd' }),
    e3: Object.freeze({ id: 'e3', ...elev3Center, w: 62, h: 90, side: 'stbd' }),
    e4: Object.freeze({ id: 'e4', ...elev4Center, w: 62, h: 90, side: 'port' })
  }),
  landing: Object.freeze({
    stern: Object.freeze(sternCenter),
    wire3: Object.freeze(wire3Center),
    foulLine: Object.freeze(foulLineEnd),
    angle: angledAngle,
    dirX: angledDx / Math.hypot(angledDx, angledDy),
    dirY: angledDy / Math.hypot(angledDx, angledDy),
    flols: Object.freeze(cvnUvToLocal(0.145, 0.655)),
    lso: Object.freeze(cvnUvToLocal(0.282, 0.906)),
    wiresY: Object.freeze([0.710, 0.758, 0.806, 0.854].map((v) => (v - 0.5) * CVN65_WORLD_H))
  }),
  island: Object.freeze({
    center: Object.freeze(cvnUvToLocal(0.755, 0.635)),
    masthead: Object.freeze(cvnUvToLocal(0.778, 0.618))
  }),
  bowCenter: Object.freeze(cvnUvToLocal(0.500, 0.045))
});

/**
 * Rotates a carrier-local coordinate (lx, ly) into world space given fleetTurn (rad).
 */
export function carrierLocalToWorld(lx, ly, fleetTurn = 0) {
  const c = Math.cos(fleetTurn);
  const s = Math.sin(fleetTurn);
  return {
    x: lx * c - ly * s,
    y: lx * s + ly * c
  };
}

/**
 * Rotates a world coordinate (wx, wy) into carrier-local space given fleetTurn (rad).
 */
export function worldToCarrierLocal(wx, wy, fleetTurn = 0) {
  const c = Math.cos(-fleetTurn);
  const s = Math.sin(-fleetTurn);
  return {
    x: wx * c - wy * s,
    y: wx * s + wy * c
  };
}

/**
 * Evaluates a point along Catapult 1 (t = 0 at shuttle holdback, t = 1 at bow lip)
 * in world coordinates for the given fleetTurn.
 */
export function sampleCat1WorldPos(t = 0, fleetTurn = 0, jitterLat = 0) {
  const c1 = CVN65_DECK.cat1;
  const clamped = Math.max(-0.15, Math.min(1.6, Number(t) || 0));
  const nx = -c1.dirY;
  const ny = c1.dirX;
  const lx = c1.start.x + (c1.end.x - c1.start.x) * clamped + nx * jitterLat;
  const ly = c1.start.y + (c1.end.y - c1.start.y) * clamped + ny * jitterLat;
  return carrierLocalToWorld(lx, ly, fleetTurn);
}

/**
 * Evaluates a point along Catapult 2 (t = 0 at shuttle holdback, t = 1 at bow lip)
 * in carrier-local coordinates.
 */
export function sampleCat2LocalPos(t = 0, jitterLat = 0) {
  const c2 = CVN65_DECK.cat2;
  const clamped = Math.max(-0.15, Math.min(2.4, Number(t) || 0));
  const nx = -c2.dirY;
  const ny = c2.dirX;
  return {
    x: c2.start.x + (c2.end.x - c2.start.x) * clamped + nx * jitterLat,
    y: c2.start.y + (c2.end.y - c2.start.y) * clamped + ny * jitterLat
  };
}

/**
 * Returns true if the world point (wx, wy) sits inside the full-size CVN-65
 * angled landing deck recovery corridor (or airbase runway when isCarrier=false).
 */
export function isPointOnCarrierDeck(wx, wy, fleetTurn = 0, isCarrier = true) {
  if (!isCarrier) {
    return Math.abs(wx) < 86 && Math.abs(wy) < 156;
  }
  const loc = worldToCarrierLocal(wx, wy, fleetTurn);
  // Generous recovery box covering the entire angled landing deck & arresting wires
  // while excluding the starboard island tower and off-hull water.
  if (loc.y < -220 || loc.y > 605) return false;
  // Centerline X of angled deck interpolates cleanly from stern (+38 at y=+580) to foul line (-118 at y=-227)
  const frac = Math.max(0, Math.min(1, (loc.y - CVN65_DECK.landing.foulLine.y) / (CVN65_DECK.landing.stern.y - CVN65_DECK.landing.foulLine.y)));
  const centerX = CVN65_DECK.landing.foulLine.x + (CVN65_DECK.landing.stern.x - CVN65_DECK.landing.foulLine.x) * frac;
  return Math.abs(loc.x - centerX) <= 108;
}
