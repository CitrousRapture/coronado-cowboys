// Coronado Cowboys — Real-World Geographic Projection & Offline-First San Diego Vector Renderer
import {
  latLngToWorld,
  worldToLatLng,
  SD_MAINLAND_LL,
  MISSION_BAY_LL,
  SD_LANDMARKS_LL,
  SD_OFFLINE_VECTOR_FEATURES
} from '../data/offlineMapData.js';

export function pointInPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = ((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / ((yj - yi) || 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

export function createRealWorldGeo(deps = {}) {
  const getCtx = typeof deps.getCtx === 'function' ? deps.getCtx : () => null;
  const getViewport = typeof deps.getViewport === 'function' ? deps.getViewport : () => ({ W: 1280, H: 720 });
  const getState = typeof deps.getState === 'function' ? deps.getState : () => null;
  const getFXCache = typeof deps.getFXCache === 'function' ? deps.getFXCache : () => null;
  const getSprites = typeof deps.getSprites === 'function' ? deps.getSprites : () => ({});
  const spriteReady = typeof deps.spriteReady === 'function' ? deps.spriteReady : () => false;
  const canLandAtBase = typeof deps.canLandAtBase === 'function' ? deps.canLandAtBase : () => true;
  const fillOutlinedText = typeof deps.fillOutlinedText === 'function' ? deps.fillOutlinedText : () => {};
  const isLiveOverpassAllowed = typeof deps.isLiveOverpassAllowed === 'function' ? deps.isLiveOverpassAllowed : () => false;

  // Pre-projected world coordinates for instant 60fps rendering
  const SD_MAINLAND_XY = SD_MAINLAND_LL.map(([la, ln]) => latLngToWorld(la, ln));
  const MISSION_BAY_XY = MISSION_BAY_LL.map(([la, ln]) => latLngToWorld(la, ln));
  const LANDMARKS = {
    coronadoBridge: SD_LANDMARKS_LL.coronadoBridge.map(([a, b]) => latLngToWorld(a, b)),
    hotelDel: latLngToWorld(...SD_LANDMARKS_LL.hotelDel),
    pointLomaLight: latLngToWorld(...SD_LANDMARKS_LL.pointLomaLight),
    downtownSD: latLngToWorld(...SD_LANDMARKS_LL.downtownSD),
    embarcadero: latLngToWorld(...SD_LANDMARKS_LL.embarcadero),
    jackMurphy: latLngToWorld(...SD_LANDMARKS_LL.jackMurphy),
    lindberghField: latLngToWorld(...SD_LANDMARKS_LL.lindberghField),
    miramarBase: latLngToWorld(...SD_LANDMARKS_LL.miramarBase),
    laJollaShores: latLngToWorld(...SD_LANDMARKS_LL.laJollaShores)
  };

  function addPath(target, pts, close) {
    if (!target || pts.length < 2) return;
    target.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length; k++) target.lineTo(pts[k][0], pts[k][1]);
    if (close) target.closePath();
  }

  // Build bundled offline vector layer once at startup (zero network calls!)
  function buildBundledOfflineTile() {
    const hasPath2D = typeof Path2D === 'function';
    const pParks = hasPath2D ? new Path2D() : null;
    const pUrban = hasPath2D ? new Path2D() : null;
    const pMotor = hasPath2D ? new Path2D() : null;
    const pRoad = hasPath2D ? new Path2D() : null;
    const pRunway = hasPath2D ? new Path2D() : null;

    const parks = [];
    const urban = [];
    const roads = [];
    const runways = [];

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const trackBounds = (pts) => {
      for (const [x, y] of pts) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    };

    for (const poly of SD_OFFLINE_VECTOR_FEATURES.parks) {
      const pts = poly.map(([la, ln]) => latLngToWorld(la, ln));
      parks.push(pts);
      trackBounds(pts);
      addPath(pParks, pts, true);
    }
    for (const poly of SD_OFFLINE_VECTOR_FEATURES.urban) {
      const pts = poly.map(([la, ln]) => latLngToWorld(la, ln));
      urban.push(pts);
      trackBounds(pts);
      addPath(pUrban, pts, true);
    }
    for (const line of SD_OFFLINE_VECTOR_FEATURES.motorways) {
      const pts = line.map(([la, ln]) => latLngToWorld(la, ln));
      roads.push({ pts, isMotorway: true });
      trackBounds(pts);
      addPath(pMotor, pts, false);
    }
    for (const line of SD_OFFLINE_VECTOR_FEATURES.roads) {
      const pts = line.map(([la, ln]) => latLngToWorld(la, ln));
      roads.push({ pts, isMotorway: false });
      trackBounds(pts);
      addPath(pRoad, pts, false);
    }
    for (const rw of SD_OFFLINE_VECTOR_FEATURES.runways) {
      const pts = rw.map(([la, ln]) => latLngToWorld(la, ln));
      runways.push(pts);
      trackBounds(pts);
      addPath(pRunway, pts, false);
    }

    return {
      status: 'ready',
      offlineBundled: true,
      minX: minX - 400,
      maxX: maxX + 400,
      minY: minY - 400,
      maxY: maxY + 400,
      roads,
      runways,
      parks,
      urban,
      paths: hasPath2D ? { parks: pParks, urban: pUrban, motor: pMotor, road: pRoad, runway: pRunway } : null
    };
  }

  const bundledTile = buildBundledOfflineTile();

  // Optional live Overpass cache (disabled by default for zero-network offline builds)
  const TILE_DEG = 0.06;
  const tileCache = new Map();
  let lastFetchTime = 0;
  let liveTileCount = 0;

  function ensureTile(lat, lng) {
    if (!isLiveOverpassAllowed()) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    const ty = Math.floor(lat / TILE_DEG);
    const tx = Math.floor(lng / TILE_DEG);
    const key = `${tx},${ty}`;
    if (tileCache.has(key)) return;
    const now = performance.now();
    if (now - lastFetchTime < 2800 || tileCache.size >= 16) return;
    lastFetchTime = now;

    const sLat = ty * TILE_DEG, nLat = (ty + 1) * TILE_DEG;
    const wLng = tx * TILE_DEG, eLng = (tx + 1) * TILE_DEG;
    const [bx1, by1] = latLngToWorld(sLat, wLng);
    const [bx2, by2] = latLngToWorld(nLat, eLng);
    const entry = {
      status: 'loading',
      minX: Math.min(bx1, bx2) - 240, maxX: Math.max(bx1, bx2) + 240,
      minY: Math.min(by1, by2) - 240, maxY: Math.max(by1, by2) + 240,
      roads: [], runways: [], parks: [], water: [], urban: []
    };
    tileCache.set(key, entry);

    const q = `[out:json][timeout:8];(` +
      `way["highway"~"motorway|trunk|primary"](${sLat},${wLng},${nLat},${eLng});` +
      `way["aeroway"="runway"](${sLat},${wLng},${nLat},${eLng});` +
      `way["leisure"~"park|golf_course"](${sLat},${wLng},${nLat},${eLng});` +
      `way["landuse"~"commercial|industrial|military"](${sLat},${wLng},${nLat},${eLng});` +
      `);out geom;`;

    (async () => {
      try {
        const r = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: 'data=' + encodeURIComponent(q)
        });
        if (!r.ok) { entry.status = 'err'; return; }
        const data = await r.json();
        if (!data || !Array.isArray(data.elements)) { entry.status = 'err'; return; }
        const hasPath2D = typeof Path2D === 'function';
        const pParks = hasPath2D ? new Path2D() : null;
        const pUrban = hasPath2D ? new Path2D() : null;
        const pMotor = hasPath2D ? new Path2D() : null;
        const pRoad = hasPath2D ? new Path2D() : null;
        const pRunway = hasPath2D ? new Path2D() : null;
        for (const el of data.elements) {
          if (!el.geometry || el.geometry.length < 2) continue;
          const pts = el.geometry.map((g) => latLngToWorld(g.lat, g.lon));
          const tags = el.tags || {};
          if (tags.aeroway === 'runway') { entry.runways.push(pts); addPath(pRunway, pts, false); }
          else if (tags.highway) {
            const isM = tags.highway === 'motorway';
            entry.roads.push({ pts, isMotorway: isM });
            addPath(isM ? pMotor : pRoad, pts, false);
          } else if (tags.leisure) { entry.parks.push(pts); addPath(pParks, pts, true); }
          else if (tags.landuse) { entry.urban.push(pts); addPath(pUrban, pts, true); }
        }
        entry.paths = hasPath2D ? { parks: pParks, urban: pUrban, motor: pMotor, road: pRoad, runway: pRunway } : null;
        entry.status = 'ready';
        liveTileCount++;
      } catch (_) {
        entry.status = 'err';
      }
    })();
  }

  function tracePoly(ctx, pts) {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
      else ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.closePath();
  }

  function traceLine(ctx, pts) {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
      else ctx.lineTo(pts[i][0], pts[i][1]);
    }
  }

  function renderVectorTile(ctx, tile, isNight, viewMinX, viewMaxX, viewMinY, viewMaxY) {
    if (!tile || tile.status !== 'ready') return;
    if (tile.maxX < viewMinX || tile.minX > viewMaxX || tile.maxY < viewMinY || tile.minY > viewMaxY) return;
    if (tile.paths) {
      if (tile.parks.length) { ctx.fillStyle = isNight ? 'rgba(6, 48, 36, 0.52)' : 'rgba(22, 101, 52, 0.55)'; ctx.fill(tile.paths.parks); }
      if (tile.urban.length) { ctx.fillStyle = isNight ? 'rgba(15, 23, 42, 0.68)' : 'rgba(30, 41, 59, 0.48)'; ctx.fill(tile.paths.urban); }
      if (tile.roads.length) {
        ctx.strokeStyle = isNight ? 'rgba(251, 191, 36, 0.26)' : 'rgba(148, 163, 184, 0.42)'; ctx.lineWidth = 2.5; ctx.stroke(tile.paths.road);
        ctx.strokeStyle = isNight ? 'rgba(251, 191, 36, 0.62)' : 'rgba(251, 191, 36, 0.52)'; ctx.lineWidth = 5; ctx.stroke(tile.paths.motor);
      }
      if (tile.runways.length) {
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 18; ctx.stroke(tile.paths.runway);
        ctx.strokeStyle = isNight ? 'rgba(253, 224, 71, 0.82)' : 'rgba(248, 250, 252, 0.7)'; ctx.lineWidth = 1.8; ctx.setLineDash([8, 8]);
        ctx.stroke(tile.paths.runway); ctx.setLineDash([]);
      }
      return;
    }
    ctx.fillStyle = isNight ? 'rgba(6, 48, 36, 0.52)' : 'rgba(22, 101, 52, 0.55)';
    for (const poly of tile.parks) { tracePoly(ctx, poly); ctx.fill(); }
    ctx.fillStyle = isNight ? 'rgba(15, 23, 42, 0.68)' : 'rgba(30, 41, 59, 0.48)';
    for (const poly of tile.urban) { tracePoly(ctx, poly); ctx.fill(); }
    for (const rd of tile.roads) {
      ctx.strokeStyle = rd.isMotorway ? (isNight ? 'rgba(251, 191, 36, 0.62)' : 'rgba(251, 191, 36, 0.52)') : (isNight ? 'rgba(251, 191, 36, 0.26)' : 'rgba(148, 163, 184, 0.42)');
      ctx.lineWidth = rd.isMotorway ? 5 : 2.5;
      traceLine(ctx, rd.pts); ctx.stroke();
    }
    for (const rw of tile.runways) {
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 18; traceLine(ctx, rw); ctx.stroke();
      ctx.strokeStyle = isNight ? 'rgba(253, 224, 71, 0.82)' : 'rgba(248, 250, 252, 0.7)'; ctx.lineWidth = 1.8; ctx.setLineDash([8, 8]);
      traceLine(ctx, rw); ctx.stroke(); ctx.setLineDash([]);
    }
  }

  function isWaterAt(wx, wy) {
    if (pointInPoly(wx, wy, MISSION_BAY_XY)) return true;
    return !pointInPoly(wx, wy, SD_MAINLAND_XY);
  }

  function drawSanDiegoWorld(camX, camY, p, time) {
    const ctx = getCtx();
    if (!ctx) return;
    const { W, H } = getViewport();
    const state = getState();
    const FXCache = getFXCache();
    const SPRITES = getSprites();

    const curLL = worldToLatLng(camX, camY);
    ensureTile(curLL.lat, curLL.lng);
    const isNight = !!(state && state.isNightOps && !p.superActive);

    // 1. REAL-WORLD SAN DIEGO & BAJA LANDMASS
    ctx.save();
    tracePoly(ctx, SD_MAINLAND_XY);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isNight ? 'rgba(56, 189, 248, 0.14)' : 'rgba(14, 165, 233, 0.30)';
    ctx.lineWidth = 34; ctx.stroke();
    ctx.strokeStyle = isNight ? 'rgba(186, 230, 253, 0.22)' : 'rgba(224, 242, 254, 0.46)';
    ctx.lineWidth = 21; ctx.stroke();
    ctx.strokeStyle = isNight ? 'rgba(71, 85, 105, 0.55)' : '#e2c286';
    ctx.lineWidth = 13; ctx.stroke();
    const sdLandPat = FXCache ? FXCache.getLandPattern(ctx, 'coronado', isNight) : null;
    ctx.fillStyle = sdLandPat || (isNight ? '#0a1222' : '#475741');
    ctx.fill();

    ctx.clip();

    // Subtle San Diego coastal urban neighborhood blocks
    const gTile = 320;
    const gx0 = Math.floor((camX - W * 0.7) / gTile) * gTile;
    const gy0 = Math.floor((camY - H * 0.7) / gTile) * gTile;
    for (let gy = gy0; gy < camY + H * 0.7 + gTile; gy += gTile) {
      for (let gx = gx0; gx < camX + W * 0.7 + gTile; gx += gTile) {
        const h = Math.sin(gx * 0.017 + gy * 0.031) * 43758.5453;
        const frac = h - Math.floor(h);
        if (frac > 0.54 && frac < 0.82) {
          ctx.fillStyle = isNight ? 'rgba(15, 23, 42, 0.58)' : 'rgba(30, 41, 59, 0.24)';
          ctx.fillRect(gx + 36, gy + 44, 68, 42);
          ctx.fillRect(gx + 132, gy + 104, 64, 38);
          if (isNight) {
            ctx.fillStyle = 'rgba(251, 191, 36, 0.65)';
            ctx.fillRect(gx + 44, gy + 52, 6, 4);
            ctx.fillRect(gx + 64, gy + 64, 8, 4);
            ctx.fillRect(gx + 144, gy + 114, 7, 4);
            ctx.fillRect(gx + 168, gy + 126, 6, 4);
            ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
            ctx.fillRect(gx + 82, gy + 56, 5, 3);
            ctx.fillRect(gx + 156, gy + 120, 5, 3);
          }
        }
      }
    }

    // Render bundled offline San Diego road/park/urban/runway vector layer (and any optional live tiles)
    const viewMinX = camX - W * 0.65 - 200, viewMaxX = camX + W * 0.65 + 200;
    const viewMinY = camY - H * 0.65 - 200, viewMaxY = camY + H * 0.65 + 200;
    renderVectorTile(ctx, bundledTile, isNight, viewMinX, viewMaxX, viewMinY, viewMaxY);
    tileCache.forEach((tile) => renderVectorTile(ctx, tile, isNight, viewMinX, viewMaxX, viewMinY, viewMaxY));

    // Mission Bay water cutout
    tracePoly(ctx, MISSION_BAY_XY);
    ctx.fillStyle = isNight ? '#030b1c' : '#0a3366';
    ctx.fill();
    ctx.strokeStyle = isNight ? 'rgba(148, 163, 184, 0.28)' : '#d6b47c';
    ctx.lineWidth = 5;
    ctx.stroke();

    // 1) Hotel del Coronado
    const [hx, hy] = LANDMARKS.hotelDel;
    if (isNight) {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.24)';
      ctx.beginPath(); ctx.arc(hx, hy, 58, 0, Math.PI * 2); ctx.fill();
    }
    if (spriteReady('lmHotelDel')) {
      ctx.save(); ctx.globalAlpha = isNight ? 0.82 : 0.96;
      ctx.drawImage(SPRITES.lmHotelDel, hx - 46, hy - 46, 92, 92);
      ctx.restore();
    } else {
      ctx.fillStyle = isNight ? '#fde68a' : '#f8fafc'; ctx.fillRect(hx - 22, hy - 12, 44, 24);
      ctx.fillStyle = isNight ? '#991b1b' : '#dc2626';
      ctx.beginPath(); ctx.moveTo(hx - 26, hy - 12); ctx.lineTo(hx, hy - 26); ctx.lineTo(hx + 26, hy - 12); ctx.closePath(); ctx.fill();
    }

    // 2) Old Point Loma Lighthouse
    const [plx, ply] = LANDMARKS.pointLomaLight;
    if (isNight) {
      const lhAng = time * 1.15;
      ctx.save(); ctx.translate(plx, ply - 14); ctx.rotate(lhAng);
      const lhGrad = ctx.createLinearGradient(0, 0, 175, 0);
      lhGrad.addColorStop(0, 'rgba(254, 240, 138, 0.46)');
      lhGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = lhGrad;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(175, -26); ctx.lineTo(175, 26); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if (spriteReady('lmPointLoma')) {
      ctx.save(); ctx.globalAlpha = isNight ? 0.80 : 0.96;
      ctx.drawImage(SPRITES.lmPointLoma, plx - 34, ply - 34, 68, 68);
      ctx.restore();
    } else {
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(plx, ply, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(plx, ply, 3.5, 0, Math.PI * 2); ctx.fill();
    }

    // 3) 1986 Jack Murphy Stadium
    const [jmx, jmy] = LANDMARKS.jackMurphy;
    if (isNight) {
      const stGrad = ctx.createRadialGradient(jmx, jmy, 12, jmx, jmy, 88);
      stGrad.addColorStop(0, 'rgba(254, 249, 195, 0.42)');
      stGrad.addColorStop(0.55, 'rgba(253, 224, 71, 0.16)');
      stGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = stGrad;
      ctx.beginPath(); ctx.arc(jmx, jmy, 88, 0, Math.PI * 2); ctx.fill();
    }
    if (spriteReady('lmSdStadium')) {
      ctx.save(); ctx.globalAlpha = isNight ? 0.88 : 0.96;
      ctx.drawImage(SPRITES.lmSdStadium, jmx - 58, jmy - 58, 116, 116);
      ctx.restore();
    }

    // San Diego International Airport (Lindbergh Field)
    const [lx, ly] = LANDMARKS.lindberghField;
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(0.16);
    ctx.fillStyle = '#1e293b'; ctx.fillRect(-105, -14, 210, 28);
    ctx.strokeStyle = isNight ? 'rgba(253,224,71,0.85)' : 'rgba(248,250,252,0.7)'; ctx.setLineDash([10, 8]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-95, 0); ctx.lineTo(95, 0); ctx.stroke(); ctx.setLineDash([]);
    if (isNight) {
      ctx.fillStyle = '#fde047';
      for (let rx = -96; rx <= 96; rx += 24) {
        ctx.fillRect(rx - 1.5, -15, 3, 2.5);
        ctx.fillRect(rx - 1.5, 12.5, 3, 2.5);
      }
    }
    ctx.restore();

    // MCAS Miramar
    const [mx, my] = LANDMARKS.miramarBase;
    ctx.save(); ctx.translate(mx, my); ctx.rotate(-0.4);
    ctx.fillStyle = isNight ? '#1e293b' : '#334155'; ctx.fillRect(-130, -45, 260, 90);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(-120, -24, 240, 18); ctx.fillRect(-120, 8, 240, 18);
    if (isNight) {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.72)';
      for (let rx = -110; rx <= 110; rx += 28) {
        ctx.fillRect(rx - 1, -25, 2.5, 2); ctx.fillRect(rx - 1, 25, 2.5, 2);
      }
    }
    ctx.font = '800 10px Orbitron, sans-serif'; ctx.fillStyle = '#fde047'; ctx.textAlign = 'center';
    ctx.fillText('★ MCAS MIRAMAR', 0, -52);
    ctx.restore();

    ctx.restore(); // End landmass clip

    // 1b. SAN DIEGO EMBARCADERO MARINA PIER & BAY SAILBOATS
    const [emx, emy] = LANDMARKS.embarcadero;
    if (spriteReady('lmEmbarcadero')) {
      ctx.save();
      if (isNight) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.18)';
        ctx.beginPath(); ctx.arc(emx, emy, 64, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = isNight ? 0.82 : 0.96;
      ctx.drawImage(SPRITES.lmEmbarcadero, emx - 54, emy - 54, 108, 108);
      ctx.restore();
    }
    ctx.save();
    for (let sb = 0; sb < 5; sb++) {
      const angB = time * (0.08 + sb * 0.015) + sb * 1.4;
      const sbx = emx - 95 + Math.cos(angB) * (70 + sb * 22);
      const sby = emy + 85 + Math.sin(angB * 0.8) * (48 + sb * 18);
      if (!isWaterAt(sbx, sby)) continue;
      ctx.fillStyle = isNight ? 'rgba(226, 232, 240, 0.65)' : '#f8fafc';
      ctx.beginPath(); ctx.moveTo(sbx, sby - 5); ctx.lineTo(sbx + 3.5, sby + 4); ctx.lineTo(sbx - 3.5, sby + 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = isNight ? 'rgba(186, 230, 253, 0.35)' : 'rgba(224, 242, 254, 0.55)';
      ctx.fillRect(sbx - 1.5, sby + 5, 3, 5);
    }
    ctx.restore();

    // 2. SAN DIEGO-CORONADO BRIDGE
    ctx.save();
    ctx.strokeStyle = isNight ? '#334155' : '#94a3b8'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    traceLine(ctx, LANDMARKS.coronadoBridge); ctx.stroke();
    if (isNight) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.30)'; ctx.lineWidth = 17;
      traceLine(ctx, LANDMARKS.coronadoBridge); ctx.stroke();
    }
    ctx.strokeStyle = isNight ? 'rgba(254, 240, 138, 0.92)' : 'rgba(253, 224, 71, 0.72)';
    ctx.lineWidth = isNight ? 2.8 : 2; ctx.setLineDash([7, 7]);
    traceLine(ctx, LANDMARKS.coronadoBridge); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();

    // 3. NAS NORTH ISLAND AIRBASE HOME BASE AT (0, 0)
    ctx.save();
    ctx.fillStyle = isNight ? '#1e293b' : '#475569'; ctx.fillRect(-125, -105, 240, 200);
    if (isNight) {
      const apGrad = ctx.createRadialGradient(-78, 0, 10, -78, 0, 92);
      apGrad.addColorStop(0, 'rgba(251, 191, 36, 0.24)');
      apGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = apGrad;
      ctx.fillRect(-140, -110, 180, 220);
    }
    ctx.save(); ctx.rotate(-0.56);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(-140, -19, 280, 38);
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.45)'; ctx.lineWidth = 1.6; ctx.setLineDash([10, 10]);
    ctx.beginPath(); ctx.moveTo(-124, 0); ctx.lineTo(124, 0); ctx.stroke(); ctx.setLineDash([]);
    if (isNight) {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.78)';
      for (let rx = -130; rx <= 130; rx += 26) {
        ctx.beginPath(); ctx.arc(rx, -18, 2, 0, Math.PI * 2); ctx.arc(rx, 18, 2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    ctx.save(); ctx.rotate(0.26);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(-25, -154, 50, 308);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.78)';
    for (const ty of [-146, 134]) {
      for (let px = -19; px <= 15; px += 6) ctx.fillRect(px, ty, 3, 11);
    }
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)'; ctx.lineWidth = 2.2; ctx.setLineDash([12, 10]);
    ctx.beginPath(); ctx.moveTo(0, -126); ctx.lineTo(0, 126); ctx.stroke(); ctx.setLineDash([]);
    if (isNight) {
      for (let ry = -144; ry <= 144; ry += 24) {
        ctx.fillStyle = (Math.abs(ry) > 115) ? '#4ade80' : '#fde047';
        ctx.beginPath(); ctx.arc(-25, ry, 2.4, 0, Math.PI * 2); ctx.arc(25, ry, 2.4, 0, Math.PI * 2); ctx.fill();
      }
      const rabIdx = Math.floor(time * 9) % 5;
      for (let ri = 0; ri < 5; ri++) {
        const ry = 236 - ri * 18;
        const lit = ri === rabIdx;
        ctx.fillStyle = lit ? '#ffffff' : 'rgba(74, 222, 128, 0.45)';
        ctx.beginPath(); ctx.arc(0, ry, lit ? 4.4 : 2.2, 0, Math.PI * 2); ctx.fill();
      }
      for (let pi = 0; pi < 4; pi++) {
        ctx.fillStyle = pi < 2 ? '#ef4444' : '#ffffff';
        ctx.beginPath(); ctx.arc(-44 + pi * 5.5, 112, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();

    ctx.fillStyle = isNight ? '#475569' : '#cbd5e1';
    ctx.fillRect(-114, -72, 52, 34); ctx.fillRect(-114, -22, 52, 34); ctx.fillRect(-114, 28, 52, 34);
    if (isNight) {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.65)';
      ctx.fillRect(-64, -68, 3, 26); ctx.fillRect(-64, -18, 3, 26); ctx.fillRect(-64, 32, 3, 26);
    }
    ctx.fillStyle = isNight ? '#334155' : '#64748b'; ctx.fillRect(58, -54, 24, 24);
    if (isNight) {
      const bAng = time * 2.2;
      ctx.save(); ctx.translate(70, -42); ctx.rotate(bAng);
      ctx.fillStyle = 'rgba(74, 222, 128, 0.24)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(135, -18); ctx.lineTo(135, 18); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(248, 250, 252, 0.20)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-135, -16); ctx.lineTo(-135, 16); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = Math.floor(time * 4) % 2 === 0 ? '#ef4444' : '#4ade80';
    ctx.beginPath(); ctx.arc(70, -42, 4.2, 0, Math.PI * 2); ctx.fill();

    if (state && state.mode === 'playing' && state.trapGrace <= 0) {
      const canTrap = canLandAtBase(p);
      const pulse = 0.55 + Math.sin(time * 8) * 0.35;
      if (canTrap && !state.allBossesCleared) {
        ctx.save(); ctx.rotate(0.26);
        for (let ch = 0; ch < 3; ch++) {
          const cy = 192 + ch * 32;
          const cAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 7 - ch * 1.1));
          ctx.strokeStyle = isNight ? `rgba(74, 222, 128, ${cAlpha})` : `rgba(253, 224, 71, ${cAlpha})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-22 - ch * 4, cy + 12); ctx.lineTo(0, cy); ctx.lineTo(22 + ch * 4, cy + 12);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.strokeStyle = canTrap ? `rgba(74, 222, 128, ${pulse})` : `rgba(251, 191, 36, ${pulse})`;
      ctx.lineWidth = 2.8; ctx.setLineDash([7, 5]);
      ctx.strokeRect(-42, -92, 84, 184); ctx.setLineDash([]);
      if (state.trapProgress > 0) {
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, 0, 62, -Math.PI / 2, -Math.PI / 2 + state.trapProgress * Math.PI * 2); ctx.stroke();
      }
      ctx.font = '800 10px Orbitron, sans-serif'; ctx.textAlign = 'center';
      const msg = state.trapProgress > 0
        ? `TOUCHDOWN NAS NORTH ISLAND... ${Math.round(state.trapProgress * 100)}%`
        : (canTrap ? '★ LAND ON RUNWAY 18/36 TO BANK CARGO' : '▼ SWAP TO HARD DECK TO LAND');
      fillOutlinedText(msg, 0, -166, canTrap ? '#4ade80' : '#fde047', '#000000', 3.4);
    }
    ctx.restore();
  }

  return {
    latLngToWorld,
    worldToLatLng,
    drawSanDiegoWorld,
    pointInPoly,
    isWaterAt,
    getLiveTileCount: () => liveTileCount,
    getOfflineFeatureCounts: () => ({
      roads: bundledTile.roads.length,
      parks: bundledTile.parks.length,
      urban: bundledTile.urban.length,
      runways: bundledTile.runways.length
    })
  };
}
