// Coronado Cowboys — Bundled Offline Geographic Vector Dataset (San Diego / Coronado Theater)
// Zero-network fallback geometry for coastal landmass, Mission Bay, motorways, roads, parks, urban zones & airfields.

export const ORIGIN_LAT = 32.6992; // NAS North Island (FAA verified)
export const ORIGIN_LNG = -117.2153;
export const PX_PER_NM = 140; // 1 NM = 140 world px
export const PX_PER_DEG_LAT = 60 * PX_PER_NM; // 8400 px / deg
export const PX_PER_DEG_LNG = PX_PER_DEG_LAT * Math.cos(ORIGIN_LAT * Math.PI / 180);

export function latLngToWorld(lat, lng) {
  return [
    (lng - ORIGIN_LNG) * PX_PER_DEG_LNG,
    -(lat - ORIGIN_LAT) * PX_PER_DEG_LAT
  ];
}

export function worldToLatLng(wx, wy) {
  return {
    lat: ORIGIN_LAT - wy / PX_PER_DEG_LAT,
    lng: ORIGIN_LNG + wx / PX_PER_DEG_LNG
  };
}

// Accurate Southern California & Baja Coastline Polygon
export const SD_MAINLAND_LL = [
  [33.45, -117.65], [33.20, -117.39], [33.05, -117.30], [32.96, -117.27],
  [32.90, -117.255], [32.861, -117.255], [32.848, -117.275], [32.818, -117.270],
  [32.796, -117.257], [32.775, -117.253], [32.758, -117.253],
  [32.754, -117.246], [32.754, -117.220], [32.770, -117.206], [32.792, -117.212], [32.794, -117.235], [32.778, -117.248], [32.758, -117.248],
  [32.748, -117.254], [32.715, -117.256], [32.670, -117.242],
  [32.675, -117.232], [32.705, -117.235], [32.725, -117.225],
  [32.728, -117.195], [32.724, -117.175], [32.706, -117.168],
  [32.690, -117.145], [32.668, -117.124], [32.635, -117.110],
  [32.600, -117.105], [32.596, -117.130],
  [32.615, -117.136], [32.655, -117.152], [32.681, -117.178],
  [32.694, -117.168], [32.708, -117.185], [32.712, -117.212],
  [32.701, -117.228], [32.686, -117.214], [32.678, -117.184],
  [32.652, -117.158], [32.612, -117.141], [32.582, -117.133],
  [32.535, -117.124], [32.450, -117.105], [32.250, -116.990], [31.950, -116.850],
  [31.950, -115.800], [33.450, -115.800]
];

export const MISSION_BAY_LL = [
  [32.790, -117.246], [32.794, -117.220], [32.782, -117.206],
  [32.762, -117.210], [32.758, -117.240], [32.772, -117.248]
];

export const SD_LANDMARKS_LL = {
  coronadoBridge: [[32.692, -117.172], [32.689, -117.161], [32.690, -117.150], [32.694, -117.143]],
  hotelDel: [32.6809, -117.1785],
  pointLomaLight: [32.6716, -117.2411],
  downtownSD: [32.7157, -117.1611],
  embarcadero: [32.7105, -117.1735],
  jackMurphy: [32.7831, -117.1196],
  lindberghField: [32.7338, -117.1933],
  miramarBase: [32.8683, -117.1425],
  laJollaShores: [32.8614, -117.2553]
};

// Bundled offline San Diego road, park, urban/military, and runway geometry
// Replaces hard runtime dependency on https://overpass-api.de/api/interpreter
export const SD_OFFLINE_VECTOR_FEATURES = {
  motorways: [
    // Interstate 5 (San Ysidro -> Chula Vista -> Downtown -> Mission Bay -> La Jolla -> Del Mar -> Oceanside)
    [
      [32.543, -117.031], [32.582, -117.078], [32.628, -117.095], [32.668, -117.112],
      [32.697, -117.140], [32.716, -117.152], [32.728, -117.166], [32.754, -117.198],
      [32.788, -117.206], [32.828, -117.226], [32.874, -117.234], [32.912, -117.224],
      [32.962, -117.252], [33.040, -117.285], [33.195, -117.372]
    ],
    // Interstate 8 (Ocean Beach -> Old Town -> Mission Valley -> La Mesa -> El Cajon)
    [
      [32.755, -117.245], [32.758, -117.216], [32.761, -117.196], [32.767, -117.163],
      [32.775, -117.136], [32.782, -117.105], [32.779, -117.064], [32.774, -117.015],
      [32.796, -116.955]
    ],
    // Interstate 15 (Naval Base -> Mid-City -> Mission Valley -> Miramar -> Poway -> Escondido)
    [
      [32.692, -117.120], [32.716, -117.115], [32.752, -117.107], [32.786, -117.112],
      [32.828, -117.116], [32.868, -117.115], [32.915, -117.114], [32.978, -117.088],
      [33.055, -117.072]
    ],
    // Interstate 805 (San Ysidro -> Chula Vista -> National City -> Kearny Mesa -> Sorrento Valley)
    [
      [32.546, -117.028], [32.600, -117.058], [32.658, -117.082], [32.705, -117.102],
      [32.748, -117.126], [32.786, -117.148], [32.835, -117.176], [32.885, -117.204],
      [32.905, -117.224]
    ],
    // SR-163 (Downtown -> Balboa Park -> Mission Valley -> Kearny Mesa -> Miramar)
    [
      [32.718, -117.155], [32.735, -117.156], [32.765, -117.162], [32.805, -117.156],
      [32.848, -117.138], [32.885, -117.118]
    ],
    // SR-94 (Downtown -> Lemon Grove -> Spring Valley)
    [
      [32.712, -117.152], [32.712, -117.120], [32.724, -117.082], [32.735, -117.032],
      [32.742, -116.975]
    ],
    // SR-52 (La Jolla -> Clairemont -> Miramar South -> Santee)
    [
      [32.839, -117.234], [32.842, -117.194], [32.843, -117.148], [32.841, -117.095],
      [32.838, -117.020], [32.845, -116.968]
    ],
    // SR-75 (Coronado Bridge -> Orange Ave -> Silver Strand -> Imperial Beach)
    [
      [32.694, -117.143], [32.690, -117.158], [32.692, -117.175], [32.681, -117.179],
      [32.652, -117.156], [32.612, -117.139], [32.584, -117.128], [32.584, -117.082]
    ]
  ],
  roads: [
    // Harbor Drive (Point Loma -> Shelter Island -> Lindbergh -> Embarcadero -> Naval Base)
    [
      [32.715, -117.234], [32.726, -117.216], [32.727, -117.194], [32.722, -117.174],
      [32.707, -117.167], [32.692, -117.146], [32.671, -117.123]
    ],
    // Rosecrans St / Cabrillo Memorial Dr (Point Loma Spine)
    [
      [32.671, -117.241], [32.695, -117.244], [32.721, -117.236], [32.742, -117.217],
      [32.754, -117.204]
    ],
    // Mission Blvd / Pacific Beach Coastal Arterial
    [
      [32.759, -117.252], [32.778, -117.252], [32.797, -117.255], [32.818, -117.266],
      [32.847, -117.272], [32.861, -117.254], [32.898, -117.246]
    ],
    // Miramar Road (UTC -> MCAS Miramar -> Scripps Ranch)
    [
      [32.878, -117.224], [32.880, -117.186], [32.883, -117.148], [32.887, -117.114]
    ],
    // Friars Road (Mission Valley -> Jack Murphy Stadium)
    [
      [32.765, -117.200], [32.772, -117.166], [32.780, -117.136], [32.786, -117.116]
    ],
    // Coronado 3rd/4th St & Ocean Blvd loop
    [
      [32.698, -117.205], [32.696, -117.185], [32.692, -117.175], [32.683, -117.183],
      [32.689, -117.205]
    ],
    // Torrey Pines / Genesee Coastal Link
    [
      [32.892, -117.248], [32.884, -117.224], [32.852, -117.208], [32.812, -117.186]
    ]
  ],
  parks: [
    // Balboa Park
    [
      [32.742, -117.160], [32.742, -117.138], [32.724, -117.138], [32.724, -117.160]
    ],
    // Torrey Pines State Natural Reserve & Golf Course
    [
      [32.930, -117.260], [32.930, -117.242], [32.894, -117.244], [32.894, -117.256]
    ],
    // Cabrillo National Monument (Point Loma Tip)
    [
      [32.684, -117.247], [32.684, -117.235], [32.669, -117.237], [32.669, -117.244]
    ],
    // Mission Trails Regional Park
    [
      [32.845, -117.075], [32.845, -117.022], [32.805, -117.025], [32.808, -117.078]
    ],
    // Coronado Golf Course
    [
      [32.689, -117.175], [32.689, -117.165], [32.677, -117.169], [32.679, -117.177]
    ],
    // Fiesta Island (Mission Bay)
    [
      [32.785, -117.224], [32.783, -117.213], [32.770, -117.214], [32.772, -117.223]
    ]
  ],
  urban: [
    // Downtown San Diego Core / Gaslamp
    [
      [32.722, -117.172], [32.722, -117.148], [32.705, -117.148], [32.705, -117.169]
    ],
    // Naval Base San Diego (32nd Street Naval Station)
    [
      [32.692, -117.144], [32.692, -117.122], [32.664, -117.110], [32.664, -117.126]
    ],
    // MCRD & Liberty Station
    [
      [32.748, -117.214], [32.748, -117.196], [32.733, -117.196], [32.733, -117.214]
    ],
    // Kearny Mesa / Aero Industrial District
    [
      [32.840, -117.168], [32.840, -117.122], [32.808, -117.122], [32.808, -117.168]
    ],
    // UTC / La Jolla Golden Triangle
    [
      [32.882, -117.226], [32.882, -117.196], [32.862, -117.196], [32.862, -117.226]
    ],
    // Chula Vista Bayfront Industrial
    [
      [32.642, -117.110], [32.642, -117.088], [32.612, -117.088], [32.612, -117.106]
    ],
    // MCAS Miramar Base Cantonment
    [
      [32.882, -117.162], [32.882, -117.118], [32.854, -117.118], [32.854, -117.162]
    ]
  ],
  runways: [
    // San Diego Intl (Lindbergh Field RWY 09/27)
    [[32.7366, -117.2070], [32.7306, -117.1778]],
    // Montgomery-Gibbs Executive (10L/28R & 05/23)
    [[32.8184, -117.1475], [32.8132, -117.1312]],
    [[32.8122, -117.1445], [32.8195, -117.1342]],
    // MCAS Miramar Dual Runways (24R/06L & 24L/06R)
    [[32.8624, -117.1585], [32.8758, -117.1255]],
    [[32.8598, -117.1568], [32.8732, -117.1238]],
    // Naval Outlying Landing Field Imperial Beach
    [[32.5625, -117.1205], [32.5675, -117.1065]],
    // Brown Field Municipal
    [[32.5720, -116.9920], [32.5725, -116.9680]]
  ]
};
