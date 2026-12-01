// ============================================================
// LEVEL 2: PERSIAN GULF / STRAIT OF HORMUZ GEOGRAPHY
// ============================================================
// Centered with the Carrier Strike Group staging in the Western Persian Gulf
// at (0, 0), facing East-Northeast directly into the iconic curved Strait of
// Hormuz chokepoint flanked by the Iranian coast (North), Qeshm & Tunb Islands,
// the jagged Musandam Peninsula (South), offshore oil platforms, and TSS
// supertanker shipping lanes opening into the Gulf of Oman to the East.

export const HORMUZ_IRAN_POLY = Object.freeze([
  [-9500, -9500],
  [12500, -9500],
  [12500, -2450],
  [9200, -2750],
  [6800, -2600],
  [5150, -1980],
  [3950, -1620],
  [2750, -1580],
  [1750, -1920],
  [820, -2140],
  [-450, -2250],
  [-1900, -2050],
  [-3600, -2380],
  [-6200, -2680],
  [-9500, -2850]
]);

export const HORMUZ_OMAN_POLY = Object.freeze([
  [-9500, 9500],
  [-9500, 3450],
  [-5400, 3100],
  [-2400, 2650],
  [-350, 2180],
  [1120, 1620],
  [2350, 960],
  [3320, 480],
  [4180, 620],
  [4850, 1180],
  [5650, 2120],
  [7150, 3380],
  [9600, 4650],
  [12500, 5600],
  [12500, 9500]
]);

export const HORMUZ_ISLANDS = Object.freeze([
  Object.freeze({
    id: 'qeshm',
    name: 'QESHM ISLAND',
    cx: 2150, cy: -1120,
    poly: Object.freeze([
      [1280, -1180], [1680, -1420], [2380, -1440], [3060, -1160],
      [3180, -920], [2680, -820], [1920, -880], [1340, -980]
    ])
  }),
  Object.freeze({
    id: 'larak',
    name: 'LARAK ISLAND',
    cx: 3560, cy: -880,
    poly: Object.freeze([
      [3360, -940], [3560, -1060], [3780, -940], [3740, -730], [3440, -720]
    ])
  }),
  Object.freeze({
    id: 'hormuz_isle',
    name: 'HORMUZ ISLAND',
    cx: 3820, cy: -1360,
    poly: Object.freeze([
      [3650, -1420], [3860, -1520], [4020, -1380], [3950, -1220], [3710, -1250]
    ])
  }),
  Object.freeze({
    id: 'greater_tunb',
    name: 'GREATER TUNB',
    cx: 780, cy: -620,
    poly: Object.freeze([
      [630, -650], [780, -760], [940, -640], [880, -490], [670, -510]
    ])
  }),
  Object.freeze({
    id: 'abu_musa',
    name: 'ABU MUSA',
    cx: 420, cy: 840,
    poly: Object.freeze([
      [280, 810], [430, 710], [580, 820], [520, 970], [320, 950]
    ])
  })
]);

export const HORMUZ_OIL_RIGS = Object.freeze([
  Object.freeze({ id: 'sirri_1',  name: 'SIRRI PLATFORM',   x: -720, y: -960,  r: 72, flareSide: 1 }),
  Object.freeze({ id: 'sassan_a', name: 'SASSAN COMPLEX',   x: -540, y: 1120,  r: 78, flareSide: -1 }),
  Object.freeze({ id: 'mubarak',  name: 'MUBARAK FIELD',    x: 1180, y: 420,   r: 76, flareSide: 1 }),
  Object.freeze({ id: 'hengam',   name: 'HENGAM RIG',       x: 2420, y: -320,  r: 72, flareSide: -1 }),
  Object.freeze({ id: 'salman',   name: 'SALMAN TERMINAL',  x: 4720, y: -680,  r: 82, flareSide: 1 }),
  Object.freeze({ id: 'fateh',    name: 'OMAN APPROACH',    x: 6150, y: 340,   r: 76, flareSide: -1 })
]);

// Curved Traffic Separation Scheme (TSS) centerline running through the Strait of Hormuz
export const HORMUZ_SHIPPING_LANE = Object.freeze([
  Object.freeze({ x: -2400, y: 360 }),
  Object.freeze({ x: -800,  y: 260 }),
  Object.freeze({ x: 850,   y: 120 }),
  Object.freeze({ x: 2150,  y: -140 }),
  Object.freeze({ x: 3450,  y: -260 }),
  Object.freeze({ x: 4850,  y: -110 }),
  Object.freeze({ x: 6600,  y: 520 }),
  Object.freeze({ x: 8800,  y: 1280 })
]);

export const HORMUZ_COASTAL_SITES = Object.freeze([
  Object.freeze({ id: 'bandar_abbas', kind: 'pier',  x: 2950, y: -1620, angle: 1.48 }),
  Object.freeze({ id: 'radar_north',  kind: 'radar', x: 1620, y: -2060, angle: 0 }),
  Object.freeze({ id: 'radar_strait', kind: 'radar', x: 4320, y: -1820, angle: 0 }),
  Object.freeze({ id: 'radar_oman',   kind: 'radar', x: 3420, y: 740,   angle: 0 })
]);

export function pointInHormuzPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isHormuzOceanAt(x, y) {
  if (pointInHormuzPoly(x, y, HORMUZ_IRAN_POLY)) return false;
  if (pointInHormuzPoly(x, y, HORMUZ_OMAN_POLY)) return false;
  for (let i = 0; i < HORMUZ_ISLANDS.length; i++) {
    if (pointInHormuzPoly(x, y, HORMUZ_ISLANDS[i].poly)) return false;
  }
  return true;
}
