// ============================================================
// PIT BOSS & PIT HUB: INTERACTIVE CARD HEX KEY & HOVER LEGEND
// ============================================================
// Renders a compact 6-edge colored Hex Key SVG badge on any Pit Trading Card
// (Pit Binder, Mint Ceremony, Pit Boss Ready Room, and CIC Deployment/Combat
// Sidebar). Hovering over any Hex Key badge for ~550ms pops up an enlarged
// illuminated 1986 CIC legend explaining every edge color's formation synergy.

import {
  HEX_EDGE_TYPES,
  HEX_LOCAL_EDGE_LABELS,
  ensureCardHexEdges,
  isValidHexEdgesArray
} from './pitBossFormations.js';

const EDGE_SHORT_TAGS = ['NOSE', 'S-BW', 'S-QT', 'SIX', 'P-QT', 'P-BW'];

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getPointyHexVertices(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = ((60 * i - 30) * Math.PI) / 180;
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return pts;
}

/**
 * Generates a crisp inline SVG showing all 6 directional hex edges in their
 * exact synergy colors around a miniature nose heading chevron (pointing East
 * toward Edge 0 = NOSE, matching the CIC board geometry 1-to-1).
 */
export function renderHexKeySvg(hexEdges, { size = 32, detailed = false } = {}) {
  const edges = isValidHexEdgesArray(hexEdges)
    ? hexEdges
    : ['dead', 'dead', 'dead', 'dead', 'dead', 'dead'];
  const vb = detailed ? 154 : 44;
  const cx = vb * 0.5;
  const cy = vb * 0.5;
  const r = detailed ? 42 : 16.5;
  const pts = getPointyHexVertices(cx, cy, r);
  const strokeW = detailed ? 5.0 : 3.1;

  const linesHtml = [];
  for (let i = 0; i < 6; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % 6];
    const edgeId = edges[i] || 'dead';
    const meta = HEX_EDGE_TYPES[edgeId] || HEX_EDGE_TYPES.dead;
    const isDead = edgeId === 'dead';
    const dash = isDead ? (detailed ? 'stroke-dasharray="4 4"' : 'stroke-dasharray="2.5 2.5"') : '';
    const op = isDead ? '0.52' : '0.98';

    // Subtle colored glow under active edges
    if (!isDead) {
      linesHtml.push(
        `<line x1="${p0.x.toFixed(1)}" y1="${p0.y.toFixed(1)}" x2="${p1.x.toFixed(1)}" y2="${p1.y.toFixed(1)}" stroke="${meta.glow}" stroke-width="${(strokeW * 2.1).toFixed(1)}" stroke-linecap="round" />`
      );
    }
    linesHtml.push(
      `<line x1="${p0.x.toFixed(1)}" y1="${p0.y.toFixed(1)}" x2="${p1.x.toFixed(1)}" y2="${p1.y.toFixed(1)}" stroke="${meta.color}" stroke-width="${strokeW.toFixed(1)}" stroke-linecap="round" opacity="${op}" ${dash} />`
    );

    if (detailed) {
      const mx = (p0.x + p1.x) * 0.5;
      const my = (p0.y + p1.y) * 0.5;
      const ang = Math.atan2(my - cy, mx - cx);
      const lx = cx + Math.cos(ang) * (r + 19.5);
      const ly = cy + Math.sin(ang) * (r + 16.5);
      linesHtml.push(
        `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" fill="${isDead ? '#64748b' : meta.color}" font-family="Orbitron, monospace" font-size="6.8" font-weight="800" text-anchor="middle" dominant-baseline="central">${EDGE_SHORT_TAGS[i]}</text>`
      );
    }
  }

  // Dark inner glass fill + crisp fighter nose arrow pointing East (Edge 0 = NOSE)
  const polyPts = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const arrowScale = detailed ? 15 : 5.6;
  const arrowPts = [
    `${(cx + arrowScale * 1.15).toFixed(1)},${cy.toFixed(1)}`,
    `${(cx - arrowScale * 0.72).toFixed(1)},${(cy - arrowScale * 0.78).toFixed(1)}`,
    `${(cx - arrowScale * 0.34).toFixed(1)},${cy.toFixed(1)}`,
    `${(cx - arrowScale * 0.72).toFixed(1)},${(cy + arrowScale * 0.78).toFixed(1)}`
  ].join(' ');

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${vb} ${vb}" fill="none" xmlns="http://www.w3.org/2000/svg" class="block shrink-0" aria-hidden="true">
      <polygon points="${polyPts}" fill="#040b08" />
      ${linesHtml.join('')}
      <polygon points="${arrowPts}" fill="#d1fae5" opacity="0.92" />
    </svg>
  `.trim();
}

/**
 * Renders the compact hoverable Hex Key badge HTML for any Pit card tile.
 */
export function renderHexKeyBadgeHtml(cardOrEdges, {
  size = 28,
  title = '',
  rarity = ''
} = {}) {
  const edges = Array.isArray(cardOrEdges)
    ? cardOrEdges
    : ensureCardHexEdges(cardOrEdges);
  const activeCount = edges.filter((e) => e !== 'dead').length;
  const goldCount = edges.filter((e) => e === 'gold').length;
  const cardTitle = title || (cardOrEdges && !Array.isArray(cardOrEdges) ? (cardOrEdges.callsign || cardOrEdges.title || '') : '');
  const cardRarity = rarity || (cardOrEdges && !Array.isArray(cardOrEdges) ? (cardOrEdges.rarity || '') : '');

  return `
    <span
      class="pb-hex-key-trigger inline-flex items-center gap-1 px-1 py-0.5 rounded bg-[#03100a]/90 border ${goldCount > 0 ? 'border-[#fde047]/65' : 'border-[#36ff70]/45'} hover:border-[#fde047] transition cursor-help shrink-0"
      data-pb-hex-edges="${escHtml(edges.join(','))}"
      data-pb-hex-title="${escHtml(cardTitle)}"
      data-pb-hex-rarity="${escHtml(cardRarity)}"
      title="Hold hover for Formation Hex Key synergy legend"
    >
      ${renderHexKeySvg(edges, { size, detailed: false })}
      <span class="font-arcade text-[7px] font-black leading-none ${goldCount > 0 ? 'text-[#fde047]' : 'text-[#8affaa]'}">${activeCount}/6</span>
    </span>
  `.trim();
}

let _popoverInstalled = false;
let _popoverEl = null;
let _hoverTimer = null;
let _activeTrigger = null;

function buildPopoverContent(edges, title, rarity) {
  const activeCount = edges.filter((e) => e !== 'dead').length;
  const goldCount = edges.filter((e) => e === 'gold').length;
  const deadCount = 6 - activeCount;

  // Present legend rows for all colors appearing on this card (plus core active color key)
  const presentOrder = ['gold', 'red', 'cyan', 'amber', 'emerald', 'dead'].filter((id) => edges.includes(id));

  const legendRows = presentOrder.map((id) => {
    const meta = HEX_EDGE_TYPES[id];
    const count = edges.filter((e) => e === id).length;
    return `
      <div class="flex items-start gap-2 py-1 border-b border-slate-800/80 last:border-b-0">
        <span class="w-2.5 h-2.5 rounded-sm mt-0.5 shrink-0" style="background:${meta.color}; box-shadow:0 0 8px ${meta.glow};"></span>
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-2">
            <span class="font-arcade text-[8.5px] font-black tracking-wider" style="color:${meta.color};">${escHtml(meta.name)}</span>
            <span class="font-arcade text-[7.5px] font-black text-slate-400">×${count}</span>
          </div>
          <div class="text-[9.5px] text-slate-300 leading-snug">${escHtml(meta.desc)}</div>
        </div>
      </div>
    `;
  }).join('');

  const edgeStrip = edges.map((id, idx) => {
    const meta = HEX_EDGE_TYPES[id] || HEX_EDGE_TYPES.dead;
    return `<span class="px-1 py-0.5 rounded bg-[#040912] border text-[7px] font-arcade font-black" style="border-color:${meta.color}66; color:${meta.color};">${HEX_LOCAL_EDGE_LABELS[idx].split(' ')[0]}: ${meta.shortLabel}</span>`;
  }).join('');

  return `
    <div class="flex items-center justify-between gap-2 pb-1.5 mb-2 border-b border-[#ff6b1a]/45">
      <div>
        <div class="font-arcade text-[9.5px] font-black tracking-widest text-[#8affaa]">⬡ FORMATION HEX KEY</div>
        <div class="font-arcade text-[8px] text-blue-300 uppercase">${escHtml(title || 'AIRCRAFT LINK PROFILE')}${rarity ? ` • ${escHtml(rarity)}` : ''}</div>
      </div>
      <span class="px-1.5 py-0.5 rounded bg-[#052412] border border-[#36ff70]/65 font-arcade text-[8px] font-black text-[#a8ffc0] whitespace-nowrap">
        ${activeCount}/6 LIVE${goldCount > 0 ? ` • ${goldCount} WILD` : ''}${deadCount > 0 ? ` • ${deadCount} DEAD` : ''}
      </span>
    </div>

    <div class="flex items-center gap-3 mb-2">
      <div class="p-1 rounded-lg bg-[#030a07] border border-[#36ff70]/35 shrink-0">
        ${renderHexKeySvg(edges, { size: 122, detailed: true })}
      </div>
      <div class="flex-1 min-w-0 text-[9.5px] text-slate-200 leading-relaxed">
        <div class="font-arcade text-[8px] font-black text-[#ffaa5c] mb-1">MATCHING EDGES ONLY</div>
        <div>Snap adjacent same-altitude wingmen along matching colored edges to stack bonuses &amp; unlock <b>Pair</b>, <b>Vic</b>, <b>Echelon</b>, or <b>Diamond</b> formations.</div>
        <div class="flex flex-wrap gap-1 mt-1.5">${edgeStrip}</div>
      </div>
    </div>

    <div class="rounded bg-[#040812]/90 border border-slate-800 px-2 py-1">
      ${legendRows}
    </div>
  `;
}

function positionPopover(triggerEl) {
  if (!_popoverEl || !triggerEl) return;
  const rect = triggerEl.getBoundingClientRect();
  const popW = 356;
  const popH = _popoverEl.offsetHeight || 290;
  let left = rect.right + 10;
  if (left + popW > window.innerWidth - 12) {
    left = rect.left - popW - 10;
  }
  if (left < 12) {
    left = Math.max(12, Math.min(window.innerWidth - popW - 12, rect.left + rect.width * 0.5 - popW * 0.5));
  }
  let top = rect.top - 24;
  if (top + popH > window.innerHeight - 12) {
    top = window.innerHeight - popH - 12;
  }
  if (top < 12) top = 12;
  _popoverEl.style.left = `${Math.round(left)}px`;
  _popoverEl.style.top = `${Math.round(top)}px`;
}

function showPopoverForTrigger(triggerEl) {
  if (!_popoverEl || !triggerEl) return;
  const raw = triggerEl.getAttribute('data-pb-hex-edges') || '';
  const edges = raw.split(',').map((s) => s.trim()).filter(Boolean);
  if (edges.length !== 6) return;
  const title = triggerEl.getAttribute('data-pb-hex-title') || '';
  const rarity = triggerEl.getAttribute('data-pb-hex-rarity') || '';
  _popoverEl.innerHTML = buildPopoverContent(edges, title, rarity);
  _popoverEl.classList.remove('hidden');
  positionPopover(triggerEl);
}

function hidePopover() {
  if (_hoverTimer) {
    clearTimeout(_hoverTimer);
    _hoverTimer = null;
  }
  _activeTrigger = null;
  if (_popoverEl) _popoverEl.classList.add('hidden');
}

/**
 * Installs a single lightweight delegated hover popover on `document` so any
 * card Hex Key badge anywhere in The Pit Binder or Pit Boss pops up its
 * enlarged illuminated CIC synergy legend after ~550ms hover dwell.
 */
export function installHexKeyHoverPopover() {
  if (_popoverInstalled || typeof document === 'undefined') return;
  _popoverInstalled = true;

  _popoverEl = document.createElement('div');
  _popoverEl.id = 'pbHexKeyPopover';
  _popoverEl.className = 'hidden fixed z-[9999] w-[356px] max-w-[92vw] rounded-lg p-3 bg-[#050a14]/98 border-2 border-[#36ff70]/70 shadow-[0_14px_40px_rgba(0,0,0,0.88),0_0_24px_rgba(54,255,112,0.22)] pointer-events-none select-none';
  document.body.appendChild(_popoverEl);

  document.addEventListener('mouseover', (e) => {
    const trig = e.target && e.target.closest ? e.target.closest('.pb-hex-key-trigger') : null;
    if (!trig) return;
    if (_activeTrigger === trig) return;
    hidePopover();
    _activeTrigger = trig;
    _hoverTimer = setTimeout(() => {
      if (_activeTrigger === trig && document.body.contains(trig)) {
        showPopoverForTrigger(trig);
      }
    }, 520);
  });

  document.addEventListener('mouseout', (e) => {
    if (!_activeTrigger) return;
    const rel = e.relatedTarget;
    if (rel && _activeTrigger.contains(rel)) return;
    const leftTrig = e.target && e.target.closest ? e.target.closest('.pb-hex-key-trigger') : null;
    if (leftTrig === _activeTrigger) {
      hidePopover();
    }
  });

  document.addEventListener('scroll', hidePopover, true);
  window.addEventListener('blur', hidePopover);
}
