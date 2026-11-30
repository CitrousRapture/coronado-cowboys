// ============================================================
// THE PIT: COLLECTOR TRADING CARD RENDERER, BINDER & DUST FORGE UI
// ============================================================
// Self-contained controller for Mode 3 ("THE PIT") Hub and Tower Buzz card minting.

import {
  PIT_CARD_TIERS,
  getPitTierMeta,
  computeArenaCombatStats,
  getCardCrushDust,
  mintCardFromSortieSnapshot
} from './cardSchema.js';
import { CHASE_CARD_BLUEPRINTS, instantiateBlueprintCard } from './chaseCards.js';
import {
  PIT_BINDER_CAP,
  normalizePitVault,
  getActiveDuelCard,
  selectActivePitCard,
  toggleFavoritePitCard,
  addCardToPitVault,
  crushCardInPitVault
} from './cardVault.js';
import {
  DUST_ROLL_COST,
  PITY_THRESHOLD_ROLLS,
  executeDustForgeRoll
} from './dustRoller.js';
import { getPitModeConfig } from './pitStormSystem.js';
import { pickAiOpponentCard } from './pitCombatBalance.js';
import { createLocalAiTransport, createBroadcastChannelTransport, createWebSocketRoomTransport, normalizePitServerUrl, DEFAULT_PIT_SERVER_URL } from './pitTransport.js';
import { createPitArenaController } from './pitArenaEngine.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getJetSilhouetteSvg(aircraftId = 'f14', accent = '#38bdf8') {
  if (aircraftId === 'sr71') {
    return `<svg viewBox="0 0 80 64" class="w-16 h-14 drop-shadow-[0_0_8px_rgba(244,63,94,0.45)]" fill="none">
      <path d="M40 4 L45 24 L69 48 L67 54 L52 50 L50 58 L46 58 L45 50 L40 56 L35 50 L34 58 L30 58 L28 50 L13 54 L11 48 L35 24 Z" fill="rgba(15,23,42,0.92)" stroke="${accent}" stroke-width="1.8"/>
      <ellipse cx="40" cy="24" rx="2.4" ry="5.5" fill="${accent}" opacity="0.9"/>
    </svg>`;
  }
  if (aircraftId === 'f22') {
    return `<svg viewBox="0 0 80 64" class="w-16 h-14 drop-shadow-[0_0_8px_rgba(192,132,252,0.45)]" fill="none">
      <path d="M40 5 L46 21 L70 36 L66 44 L51 43 L57 54 L46 53 L43 58 L37 58 L34 53 L23 54 L29 43 L14 44 L10 36 L34 21 Z" fill="rgba(15,23,42,0.92)" stroke="${accent}" stroke-width="1.8"/>
      <ellipse cx="40" cy="22" rx="2.8" ry="6" fill="${accent}" opacity="0.9"/>
    </svg>`;
  }
  if (aircraftId === 'a6') {
    return `<svg viewBox="0 0 80 64" class="w-16 h-14 drop-shadow-[0_0_8px_rgba(251,191,36,0.4)]" fill="none">
      <path d="M40 7 L47 22 L72 34 L70 42 L48 41 L52 54 L43 54 L40 59 L37 54 L28 54 L32 41 L10 42 L8 34 L33 22 Z" fill="rgba(15,23,42,0.92)" stroke="${accent}" stroke-width="1.8"/>
      <ellipse cx="40" cy="22" rx="4" ry="6.2" fill="${accent}" opacity="0.88"/>
    </svg>`;
  }
  if (aircraftId === 'fa18') {
    return `<svg viewBox="0 0 80 64" class="w-16 h-14 drop-shadow-[0_0_8px_rgba(56,189,248,0.4)]" fill="none">
      <path d="M40 5 L44 21 L70 33 L68 41 L47 40 L55 54 L46 55 L43 59 L37 59 L34 55 L25 54 L33 40 L12 41 L10 33 L36 21 Z" fill="rgba(15,23,42,0.92)" stroke="${accent}" stroke-width="1.8"/>
      <ellipse cx="40" cy="21" rx="2.5" ry="5.6" fill="${accent}" opacity="0.9"/>
    </svg>`;
  }
  // Iconic F-14A Tomcat twin-tail variable-sweep silhouette
  return `<svg viewBox="0 0 80 64" class="w-16 h-14 drop-shadow-[0_0_8px_rgba(250,204,21,0.45)]" fill="none">
    <path d="M40 5 L45 19 L51 24 L72 37 L68 43 L50 38 L56 54 L48 56 L45 49 L43 58 L37 58 L35 49 L32 56 L24 54 L30 38 L12 43 L8 37 L29 24 L35 19 Z" fill="rgba(15,23,42,0.92)" stroke="${accent}" stroke-width="1.8"/>
    <ellipse cx="40" cy="20" rx="2.6" ry="6.2" fill="${accent}" opacity="0.9"/>
    <line x1="34" y1="45" x2="34" y2="55" stroke="${accent}" stroke-width="1.4" opacity="0.75"/>
    <line x1="46" y1="45" x2="46" y2="55" stroke="${accent}" stroke-width="1.4" opacity="0.75"/>
  </svg>`;
}

function getCapstoneLabels(capstones = {}) {
  const map = {
    devils_anvil: '★ DEVIL ANVIL',
    mach_ghost: '★ MACH GHOST',
    gooses_guardian: '★ GUARDIAN',
    alpha_dominance: '★ ALPHA DOM'
  };
  return Object.values(capstones || {}).filter(Boolean).map((k) => map[k] || `★ ${String(k).toUpperCase()}`);
}

/**
 * Renders a collector-grade Pit Trading Card HTML snippet.
 */
export function renderPitTradingCardHtml(card, {
  isActive = false,
  compact = false,
  showActions = true,
  confirmCrushId = null
} = {}) {
  const tier = getPitTierMeta(card.rarity);
  const stats = computeArenaCombatStats(card);
  const crushDust = getCardCrushDust(card);
  const capLabels = getCapstoneLabels(card.capstones);
  const perkLabels = (card.customPerks || []).map((p) => p.label);
  const allBadges = [...capLabels, ...perkLabels].slice(0, 3);
  const originTag = card.origin === 'sortie_mint'
    ? 'MINTED BUILD'
    : (card.origin === 'rental' ? 'BASE LOANER' : (card.origin === 'starter' ? 'SQUADRON ISSUE' : 'DUST FORGED'));

  const statRow = (label, val, col) => `
    <div class="flex items-center gap-1.5">
      <span class="font-arcade text-[7.5px] font-bold text-slate-400 w-9 shrink-0">${label}</span>
      <div class="flex-1 h-1.5 rounded-full bg-slate-950/90 overflow-hidden border border-slate-800/80">
        <div class="h-full rounded-full" style="width:${val}%;background:${col}"></div>
      </div>
      <span class="font-arcade text-[7.5px] font-black text-slate-200 w-5 text-right tabular-nums">${val}</span>
    </div>
  `;

  const badgeHtml = allBadges.length
    ? allBadges.map((b) => `<span class="pit-perk-chip font-arcade" style="border-color:${tier.border};color:${tier.color}">${escapeHtml(b)}</span>`).join('')
    : `<span class="pit-perk-chip font-arcade text-slate-300" style="border-color:rgba(148,163,184,0.35)">VULCAN L${(card.weapons && card.weapons.vulcan) || 1}</span>`;

  const isConfirming = confirmCrushId && confirmCrushId === card.id;
  const actionsHtml = showActions && !card.isRental ? `
    <div class="mt-2 pt-2 border-t border-slate-700/60 flex items-center justify-between gap-1.5">
      <button type="button" data-pit-action="select" data-card-id="${escapeHtml(card.id)}" class="flex-1 py-1.5 px-2 rounded-md font-arcade text-[8.5px] font-black tracking-wider transition cursor-pointer ${
        isActive
          ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200'
          : 'bg-slate-900/90 hover:bg-slate-800 border border-slate-600/80 text-sky-200'
      }">
        ${isActive ? '✓ EQUIPPED' : 'EQUIP DUEL'}
      </button>
      <button type="button" data-pit-action="fav" data-card-id="${escapeHtml(card.id)}" title="Favorite Card" class="px-2 py-1.5 rounded-md font-arcade text-[9px] font-black border transition cursor-pointer ${
        card.favorite
          ? 'bg-amber-500/25 border-amber-400 text-amber-300'
          : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:text-amber-200'
      }">★</button>
      <button type="button" data-pit-action="crush" data-card-id="${escapeHtml(card.id)}" class="px-2 py-1.5 rounded-md font-arcade text-[8px] font-black border transition cursor-pointer whitespace-nowrap ${
        isConfirming
          ? 'bg-rose-600/90 border-rose-300 text-white animate-pulse'
          : 'bg-rose-950/75 hover:bg-rose-900/85 border-rose-500/55 text-rose-200'
      }">
        ${isConfirming ? `CONFIRM +${crushDust}` : `CRUSH +${crushDust}`}
      </button>
    </div>
  ` : '';

  return `
    <div class="pit-card pit-tier-${tier.id} ${isActive ? 'is-active-pit-card' : ''} ${compact ? 'p-3' : 'p-3.5'} rounded-xl flex flex-col justify-between gap-2 text-left relative select-none">
      <div>
        <div class="flex items-center justify-between gap-1.5 mb-2">
          <span class="font-arcade text-[8px] font-black px-2 py-0.5 rounded tracking-wider whitespace-nowrap" style="background:${tier.badgeBg};border:1px solid ${tier.border};color:${tier.color}">${tier.label}</span>
          <span class="font-arcade text-[9px] font-black px-1.5 py-0.5 rounded bg-slate-950/90 border border-slate-600/80 text-amber-300 tabular-nums whitespace-nowrap">PWR ${card.powerScore || 100}</span>
        </div>

        <div class="pit-card-art rounded-lg p-2 mb-2 flex items-center justify-between gap-2 relative overflow-hidden" style="border:1px solid ${tier.border}">
          <div class="min-w-0 flex-1 z-10">
            <div class="font-arcade text-[8px] font-bold tracking-widest text-slate-400 uppercase">${escapeHtml(originTag)} • ${escapeHtml(card.callsign || 'PILOT')}</div>
            <div class="font-arcade text-[12px] font-black leading-tight mt-0.5 truncate" style="color:${tier.id === 'mythic' || tier.id === 'topgun' ? '#fef08a' : '#ffffff'}">${escapeHtml(card.title)}</div>
            <div class="text-[10px] text-slate-300/90 truncate mt-0.5">${escapeHtml(card.aircraftName || 'F-14A Tomcat')}</div>
          </div>
          <div class="shrink-0 z-10">${getJetSilhouetteSvg(card.aircraftId, tier.color)}</div>
        </div>

        <div class="space-y-1 mb-2">
          ${statRow('GUNS', stats.bars.guns, '#fbbf24')}
          ${statRow('ORDN', stats.bars.ordnance, '#38bdf8')}
          ${statRow('AGIL', stats.bars.agility, '#34d399')}
          ${statRow('ARMR', stats.bars.armor, '#c084fc')}
        </div>

        <div class="flex flex-wrap gap-1 mb-1.5">${badgeHtml}</div>
        ${!compact ? `<p class="text-[10.5px] text-slate-300/90 leading-snug line-clamp-2">${escapeHtml(card.flavor || '')}</p>` : ''}
      </div>

      <div>
        <div class="flex items-center justify-between text-[8.5px] font-arcade text-slate-400 pt-1">
          <span>RECORD: <strong class="text-emerald-300">${card.wins || 0}W</strong> - <strong class="text-rose-300">${card.losses || 0}L</strong></span>
          <span>HULL ${stats.arenaHull} • ${stats.flareCharges} FLR</span>
        </div>
        ${actionsHtml}
      </div>
    </div>
  `;
}

/**
 * Creates the interactive controller for #pitHubOverlay and #pitMintOverlay.
 */
export function createPitHubController({
  saveService,
  audio,
  onCloseToModes,
  onLaunchArenaPreview
}) {
  let vault = normalizePitVault(saveService && saveService.loadPitVault ? saveService.loadPitVault() : null);
  let activeTab = 'binder'; // 'binder' | 'forge' | 'arena'
  let binderFilter = 'all'; // 'all' | 'fav' | 'minted' | 'high'
  let confirmCrushId = null;
  let isRolling = false;
  let lastForgeResult = null;
  let pendingMintSnapshot = null;
  let hasMintedCurrentSnapshot = false;

  const persist = () => {
    if (saveService && saveService.savePitVault) saveService.savePitVault(vault);
  };
  // Persist initial starter vault on first launch so state survives reloads immediately
  persist();

  const getEl = (id) => document.getElementById(id);

  function renderHeaderStats() {
    const dustEl = getEl('pitDustBalance');
    const capEl = getEl('pitBinderCount');
    const recEl = getEl('pitRecordBadge');
    if (dustEl) dustEl.textContent = `${vault.cardDust} DUST`;
    if (capEl) capEl.textContent = `${vault.cards.length} / ${PIT_BINDER_CAP} CARDS`;
    if (recEl) recEl.textContent = `PIT RECORD ${vault.stats.wins}W - ${vault.stats.losses}L`;
  }

  function renderTabButtons() {
    ['binder', 'forge', 'arena'].forEach((tab) => {
      const btn = getEl(`pitTabBtn_${tab}`);
      const panel = getEl(`pitTabPanel_${tab}`);
      if (btn) {
        btn.className = tab === activeTab
          ? 'px-3.5 py-2 rounded-lg font-arcade text-[10px] font-black tracking-wider bg-rose-500/25 border border-rose-400 text-rose-100 cursor-pointer transition'
          : 'px-3.5 py-2 rounded-lg font-arcade text-[10px] font-black tracking-wider bg-slate-900/80 border border-slate-700 text-slate-400 hover:text-white cursor-pointer transition';
      }
      if (panel) {
        panel.classList.toggle('hidden', tab !== activeTab);
      }
    });
  }

  function renderBinderTab() {
    const grid = getEl('pitBinderGrid');
    const activeWrap = getEl('pitActiveCardPreview');
    const filterRow = getEl('pitBinderFilters');
    if (!grid) return;

    if (filterRow) {
      filterRow.querySelectorAll('button[data-filter]').forEach((b) => {
        const isSel = b.dataset.filter === binderFilter;
        b.className = isSel
          ? 'px-2.5 py-1 rounded-md font-arcade text-[9px] font-black bg-amber-400/25 border border-amber-400 text-amber-200 cursor-pointer'
          : 'px-2.5 py-1 rounded-md font-arcade text-[9px] font-bold bg-slate-900/85 border border-slate-700 text-slate-400 hover:text-slate-200 cursor-pointer';
      });
    }

    const activeCard = getActiveDuelCard(vault);
    if (activeWrap) {
      activeWrap.innerHTML = renderPitTradingCardHtml(activeCard, { isActive: true, compact: true, showActions: false });
    }

    let list = vault.cards.slice();
    if (binderFilter === 'fav') list = list.filter((c) => c.favorite);
    else if (binderFilter === 'minted') list = list.filter((c) => c.origin === 'sortie_mint');
    else if (binderFilter === 'high') list = list.filter((c) => ['classified', 'topgun', 'mythic'].includes(c.rarity));

    if (list.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full mfd-card rounded-xl p-6 text-center">
          <div class="font-arcade text-xs font-black text-amber-300 mb-1">NO MATCHING CARDS IN BINDER</div>
          <p class="text-xs text-slate-300">Spin the <strong class="text-rose-300">Dust Forge</strong> or clear an Arcade Tower Buzz to mint your own aircraft build!</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = list.map((c) => renderPitTradingCardHtml(c, {
      isActive: c.id === activeCard.id,
      compact: false,
      showActions: true,
      confirmCrushId
    })).join('');
  }

  function renderForgeTab() {
    const dustLbl = getEl('pitForgeDustLbl');
    const pityLbl = getEl('pitForgePityLbl');
    const pityBar = getEl('pitForgePityBar');
    const spinBtn = getEl('pitForgeSpinBtn');
    const codexWrap = getEl('pitMythicCodex');
    const revealWrap = getEl('pitForgeRevealWrap');

    const pity = vault.pityCounter || 0;
    const pityReady = pity >= PITY_THRESHOLD_ROLLS;
    if (dustLbl) dustLbl.textContent = `${vault.cardDust} DUST`;
    if (pityLbl) {
      pityLbl.textContent = pityReady
        ? '★ CLASSIFIED+ GUARANTEED NEXT SPIN! ★'
        : `PITY CHARGE: ${pity} / ${PITY_THRESHOLD_ROLLS}`;
      pityLbl.style.color = pityReady ? '#fde047' : '#cbd5e1';
    }
    if (pityBar) pityBar.style.width = `${Math.min(100, (pity / PITY_THRESHOLD_ROLLS) * 100)}%`;

    if (spinBtn) {
      const canAfford = vault.cardDust >= DUST_ROLL_COST && !isRolling;
      spinBtn.disabled = !canAfford;
      spinBtn.textContent = isRolling
        ? 'SPINNING RADAR REEL...'
        : (vault.cardDust >= DUST_ROLL_COST
            ? `⚡ SPIN DUST FORGE (${DUST_ROLL_COST} DUST)`
            : `NEED ${DUST_ROLL_COST} DUST (HAVE ${vault.cardDust})`);
      spinBtn.classList.toggle('opacity-50', !canAfford);
      spinBtn.classList.toggle('cursor-not-allowed', !canAfford);
    }

    if (revealWrap && lastForgeResult && !isRolling) {
      const r = lastForgeResult;
      const tier = getPitTierMeta(r.rarity);
      const crushVal = getCardCrushDust(r.card);
      const stillInBinder = vault.cards.some((c) => c.id === r.card.id);
      revealWrap.innerHTML = `
        <div class="rounded-xl p-3.5 bg-slate-950/90 border flex flex-col sm:flex-row items-center gap-4" style="border-color:${tier.border};box-shadow:0 0 24px ${tier.glow}">
          <div class="w-full sm:w-64 shrink-0">${renderPitTradingCardHtml(r.card, { compact: true, showActions: false })}</div>
          <div class="flex-1 text-left">
            <div class="font-arcade text-[10px] font-black tracking-widest mb-1" style="color:${tier.color}">${tier.label} PULL!</div>
            <div class="font-stencil text-2xl text-white leading-tight mb-1">${escapeHtml(r.card.title)}</div>
            <p class="text-xs text-slate-300 leading-relaxed mb-3">${escapeHtml(r.card.flavor)}</p>
            ${r.storedInBinder
              ? `<div class="flex flex-wrap items-center gap-2">
                  <span class="font-arcade text-[9px] font-bold text-emerald-300 px-2 py-1 rounded bg-emerald-950/80 border border-emerald-500/40">✓ ADDED TO BINDER</span>
                  ${stillInBinder ? `<button type="button" data-pit-action="quick_crush" data-card-id="${escapeHtml(r.card.id)}" class="px-3 py-1 rounded-md font-arcade text-[9px] font-black bg-rose-950/90 hover:bg-rose-900 border border-rose-500/70 text-rose-200 cursor-pointer">CRUSH IMMEDIATELY (+${crushVal} DUST)</button>` : '<span class="font-arcade text-[9px] text-rose-300">CRUSHED INTO DUST</span>'}
                </div>`
              : `<div class="font-arcade text-[10px] font-bold text-amber-300">BINDER FULL (${PIT_BINDER_CAP}/${PIT_BINDER_CAP}) • AUTO-CRUSHED FOR +${r.autoDustRefund} DUST!</div>`
            }
          </div>
        </div>
      `;
    }

    if (codexWrap && !codexWrap.dataset.rendered) {
      codexWrap.dataset.rendered = '1';
      const mythics = CHASE_CARD_BLUEPRINTS.filter((b) => b.rarity === 'mythic').map((b) => instantiateBlueprintCard(b, 'dust_roll'));
      codexWrap.innerHTML = mythics.map((m) => renderPitTradingCardHtml(m, { compact: true, showActions: false })).join('');
    }
  }

  function renderArenaTab() {
    const activeSlot = getEl('pitArenaStakedCard');
    if (activeSlot) {
      const card = getActiveDuelCard(vault);
      activeSlot.innerHTML = renderPitTradingCardHtml(card, { isActive: true, compact: false, showActions: false });
    }
  }

  function renderAll() {
    renderHeaderStats();
    renderTabButtons();
    renderBinderTab();
    renderForgeTab();
    renderArenaTab();
  }

  function runDustForgeSpin() {
    if (isRolling) return null;
    const res = executeDustForgeRoll(vault);
    if (!res.ok) {
      if (audio && audio.click) audio.click();
      renderForgeTab();
      return res;
    }
    persist();
    isRolling = true;
    lastForgeResult = res;
    renderHeaderStats();
    renderForgeTab();

    const track = getEl('pitForgeReelTrack');
    const revealWrap = getEl('pitForgeRevealWrap');
    if (revealWrap) {
      revealWrap.innerHTML = `<div class="rounded-xl p-4 bg-slate-950/85 border border-amber-400/35 text-center font-arcade text-[11px] font-black text-amber-200 tracking-widest animate-pulse">SCANNING BONEYARD &amp; BLACK-OPS VAULT...</div>`;
    }

    if (track) {
      const itemW = 148;
      const gap = 8;
      const stride = itemW + gap;
      track.style.transition = 'none';
      track.style.transform = 'translateX(0px)';
      track.innerHTML = res.reel.strip.map((item) => {
        const t = getPitTierMeta(item.rarity);
        return `
          <div class="pit-reel-slot shrink-0 rounded-lg p-2 flex flex-col justify-between" style="width:${itemW}px;border:1.5px solid ${t.border};background:${t.badgeBg};box-shadow:inset 0 0 12px ${t.glow}">
            <div class="font-arcade text-[7.5px] font-black tracking-wider truncate" style="color:${t.color}">${t.shortLabel}</div>
            <div class="font-arcade text-[9.5px] font-black text-white leading-tight line-clamp-2 my-1">${escapeHtml(item.title)}</div>
            <div class="font-arcade text-[7.5px] text-slate-300 truncate">${escapeHtml(item.callsign || '')}</div>
          </div>
        `;
      }).join('');

      // Force layout reflow before launching smooth deceleration spin
      void track.offsetWidth;
      const viewport = track.parentElement;
      const centerOffset = viewport ? Math.round(viewport.clientWidth / 2 - itemW / 2) : 220;
      const targetX = -(res.reel.winIndex * stride - centerOffset);
      track.style.transition = 'transform 1.85s cubic-bezier(0.12, 0.86, 0.20, 1)';
      track.style.transform = `translateX(${targetX}px)`;

      // Cadenced audio ticks matching decelerating reel
      const tickMs = [60, 130, 210, 300, 410, 540, 690, 860, 1060, 1300, 1580];
      tickMs.forEach((ms, idx) => {
        setTimeout(() => {
          if (audio && audio.dustReelTick) audio.dustReelTick(idx / tickMs.length);
        }, ms);
      });

      setTimeout(() => {
        isRolling = false;
        if (audio && audio.dustReveal) audio.dustReveal(res.rarity);
        renderAll();
      }, 1920);
    } else {
      isRolling = false;
      if (audio && audio.dustReveal) audio.dustReveal(res.rarity);
      renderAll();
    }
    return res;
  }

  function openPitHub(initialTab = 'binder') {
    activeTab = initialTab;
    confirmCrushId = null;
    const ov = getEl('pitHubOverlay');
    if (ov) {
      ov.classList.remove('hidden');
      ov.classList.add('flex');
    }
    renderAll();
  }

  function closePitHub() {
    const ov = getEl('pitHubOverlay');
    if (ov) {
      ov.classList.add('hidden');
      ov.classList.remove('flex');
    }
    if (onCloseToModes) onCloseToModes();
  }

  function renderMintPreview() {
    if (!pendingMintSnapshot) return;
    const input = getEl('pitMintNameInput');
    const wrap = getEl('pitMintCardPreview');
    const btn = getEl('pitConfirmMintBtn');
    const status = getEl('pitMintStatusText');
    const previewCard = mintCardFromSortieSnapshot(pendingMintSnapshot, input ? input.value : '');
    if (wrap) {
      wrap.innerHTML = renderPitTradingCardHtml(previewCard, { isActive: false, compact: false, showActions: false });
    }
    const isFull = vault.cards.length >= PIT_BINDER_CAP;
    if (btn) {
      btn.disabled = hasMintedCurrentSnapshot || isFull;
      btn.textContent = hasMintedCurrentSnapshot
        ? '✓ MINTED INTO PIT BINDER'
        : (isFull ? `BINDER FULL (${PIT_BINDER_CAP}/${PIT_BINDER_CAP})` : '★ MINT TRADING CARD INTO BINDER');
    }
    if (status) {
      status.textContent = hasMintedCurrentSnapshot
        ? 'Card sealed into your Pit Binder! Visit Mode 3: THE PIT to equip or duel with it.'
        : (isFull
            ? `Your ${PIT_BINDER_CAP}-card binder is full. Open THE PIT to crush a card first.`
            : `Binder Space: ${vault.cards.length} / ${PIT_BINDER_CAP} slots used.`);
    }
  }

  function openMintModal(snapshot) {
    if (!snapshot) return;
    pendingMintSnapshot = snapshot;
    hasMintedCurrentSnapshot = false;
    const input = getEl('pitMintNameInput');
    if (input) {
      const acShort = (snapshot.aircraftName || 'F-14A').split(' ')[0];
      input.value = `${snapshot.pilotCallsign || 'MAVERICK'} ${acShort}`;
    }
    const ov = getEl('pitMintOverlay');
    if (ov) {
      ov.classList.remove('hidden');
      ov.classList.add('flex');
    }
    renderMintPreview();
  }

  function closeMintModal() {
    const ov = getEl('pitMintOverlay');
    if (ov) {
      ov.classList.add('hidden');
      ov.classList.remove('flex');
    }
  }

  function bindDomEvents() {
    ['binder', 'forge', 'arena'].forEach((tab) => {
      const btn = getEl(`pitTabBtn_${tab}`);
      if (btn) {
        btn.addEventListener('click', () => {
          activeTab = tab;
          confirmCrushId = null;
          if (audio && audio.click) audio.click();
          renderAll();
        });
      }
    });

    const backBtn = getEl('pitBackToModesBtn');
    if (backBtn) backBtn.addEventListener('click', () => { if (audio && audio.click) audio.click(); closePitHub(); });

    const filterRow = getEl('pitBinderFilters');
    if (filterRow) {
      filterRow.addEventListener('click', (ev) => {
        const b = ev.target.closest('button[data-filter]');
        if (!b) return;
        binderFilter = b.dataset.filter;
        confirmCrushId = null;
        if (audio && audio.click) audio.click();
        renderBinderTab();
      });
    }

    const hubOv = getEl('pitHubOverlay');
    if (hubOv) {
      hubOv.addEventListener('click', (ev) => {
        const btn = ev.target.closest('button[data-pit-action]');
        if (!btn) return;
        const action = btn.dataset.pitAction;
        const cardId = btn.dataset.cardId;
        if (action === 'select') {
          selectActivePitCard(vault, cardId);
          confirmCrushId = null;
          persist();
          if (audio && audio.click) audio.click();
          renderAll();
        } else if (action === 'fav') {
          toggleFavoritePitCard(vault, cardId);
          persist();
          if (audio && audio.click) audio.click();
          renderBinderTab();
        } else if (action === 'crush') {
          if (confirmCrushId !== cardId) {
            confirmCrushId = cardId;
            if (audio && audio.click) audio.click();
            renderBinderTab();
          } else {
            const res = crushCardInPitVault(vault, cardId);
            confirmCrushId = null;
            if (res.ok) {
              persist();
              if (audio && audio.cardCrush) audio.cardCrush();
              renderAll();
            }
          }
        } else if (action === 'quick_crush') {
          const res = crushCardInPitVault(vault, cardId);
          if (res.ok) {
            persist();
            if (audio && audio.cardCrush) audio.cardCrush();
            renderAll();
          }
        }
      });
    }

    const spinBtn = getEl('pitForgeSpinBtn');
    if (spinBtn) spinBtn.addEventListener('click', () => runDustForgeSpin());

    let selectedModeId = 'duel_1v1';
    const arenaCtrl = createPitArenaController({
      getVault: () => vault,
      saveVault: (v) => { vault = v; persist(); },
      audio,
      onReturnToHub: () => openPitHub('binder')
    });

    function syncModeFormatBar() {
      const bar = getEl('pitModeFormatBar');
      const cfg = getPitModeConfig(selectedModeId);
      if (bar) {
        bar.querySelectorAll('button[data-pit-mode]').forEach((b) => {
          const active = b.dataset.pitMode === selectedModeId;
          b.className = active
            ? 'px-2 py-2 rounded-lg font-arcade text-[9.5px] font-black bg-amber-400/25 border border-amber-400 text-amber-200 cursor-pointer'
            : 'px-2 py-2 rounded-lg font-arcade text-[9.5px] font-bold bg-slate-900/90 border border-slate-700 text-slate-300 hover:text-white cursor-pointer';
        });
      }
      const launchBtn = getEl('pitLaunchAiDuelBtn');
      if (launchBtn) launchBtn.textContent = `⚡ LAUNCH ${cfg.label} ▶`;
    }

    getEl('pitModeFormatBar')?.addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-pit-mode]');
      if (!b) return;
      selectedModeId = b.dataset.pitMode;
      if (audio && audio.click) audio.click();
      syncModeFormatBar();
    });

    function launchAiDuel(tierOverride = null, modeOverride = null) {
      const sel = getEl('pitAiTierSelect');
      const aiTier = tierOverride || (sel ? sel.value : 'match');
      const modeId = modeOverride || selectedModeId;
      const localCard = getActiveDuelCard(vault);
      const transport = createLocalAiTransport({ localCard, modeId, aiTier });
      getEl('pitHubOverlay')?.classList.add('hidden');
      getEl('pitHubOverlay')?.classList.remove('flex');
      arenaCtrl.startMatch({ localCard, transport });
    }

    function launchTwoTabRoom(role = 'host', codeOverride = null) {
      const codeInput = getEl('pitRoomCodeInput');
      const roomCode = codeOverride || (codeInput ? codeInput.value : 'PIT-1');
      const localCard = getActiveDuelCard(vault);
      const transport = createBroadcastChannelTransport({ roomCode, role, localCard });
      getEl('pitHubOverlay')?.classList.add('hidden');
      getEl('pitHubOverlay')?.classList.remove('flex');
      arenaCtrl.startMatch({ localCard, transport });
    }

    function initSavedServerInputs() {
      const urlInput = getEl('pitWsServerInput');
      const codeInput = getEl('pitWsRoomInput');
      try {
        const params = new URLSearchParams(window.location.search || '');
        const qpServer = params.get('pitServer');
        const qpRoom = params.get('pitRoom');
        const savedUrl = localStorage.getItem('cc_pit_server_url');
        const isHttpsPage = window.location && window.location.protocol === 'https:';
        if (urlInput) {
          if (qpServer) {
            urlInput.value = normalizePitServerUrl(qpServer);
          } else if (savedUrl && !(isHttpsPage && /^ws:\/\/(127\.0\.0\.1|localhost)/i.test(savedUrl))) {
            urlInput.value = normalizePitServerUrl(savedUrl);
          } else {
            urlInput.value = DEFAULT_PIT_SERVER_URL;
          }
        }
        if (codeInput && qpRoom) {
          codeInput.value = qpRoom.trim().toUpperCase();
        }
      } catch (_) {}
    }
    initSavedServerInputs();

    function launchOnlineWsRoom(serverUrlOverride = null, roomCodeOverride = null, modeOverride = null) {
      const urlInput = getEl('pitWsServerInput');
      const codeInput = getEl('pitWsRoomInput');
      const rawUrl = (serverUrlOverride || (urlInput ? urlInput.value : DEFAULT_PIT_SERVER_URL)).trim();
      const serverUrl = normalizePitServerUrl(rawUrl);
      if (urlInput && !serverUrlOverride) urlInput.value = serverUrl;
      try { localStorage.setItem('cc_pit_server_url', serverUrl); } catch (_) {}
      const roomCode = (roomCodeOverride || (codeInput ? codeInput.value : 'ONLINE-1')).trim();
      const modeId = modeOverride || selectedModeId;
      const localCard = getActiveDuelCard(vault);
      const transport = createWebSocketRoomTransport({ serverUrl, roomCode, modeId, localCard });
      getEl('pitHubOverlay')?.classList.add('hidden');
      getEl('pitHubOverlay')?.classList.remove('flex');
      arenaCtrl.startMatch({ localCard, transport });
    }

    getEl('pitLaunchAiDuelBtn')?.addEventListener('click', () => {
      if (audio && audio.click) audio.click();
      launchAiDuel();
    });
    getEl('pitJoinOnlineRoomBtn')?.addEventListener('click', () => {
      if (audio && audio.click) audio.click();
      launchOnlineWsRoom();
    });
    getEl('pitHostRoomBtn')?.addEventListener('click', () => {
      if (audio && audio.click) audio.click();
      launchTwoTabRoom('host');
    });
    getEl('pitJoinRoomBtn')?.addEventListener('click', () => {
      if (audio && audio.click) audio.click();
      launchTwoTabRoom('guest');
    });

    const mintInput = getEl('pitMintNameInput');
    if (mintInput) mintInput.addEventListener('input', () => renderMintPreview());

    const mintCloseBtn = getEl('pitMintCloseBtn');
    if (mintCloseBtn) mintCloseBtn.addEventListener('click', () => { if (audio && audio.click) audio.click(); closeMintModal(); });

    const mintConfirmBtn = getEl('pitConfirmMintBtn');
    if (mintConfirmBtn) {
      mintConfirmBtn.addEventListener('click', () => {
        if (!pendingMintSnapshot || hasMintedCurrentSnapshot) return;
        const card = mintCardFromSortieSnapshot(pendingMintSnapshot, mintInput ? mintInput.value : '');
        const res = addCardToPitVault(vault, card, { source: 'mint' });
        if (res.ok) {
          hasMintedCurrentSnapshot = true;
          persist();
          if (audio && audio.cardMint) audio.cardMint();
          renderMintPreview();
          renderAll();
        }
      });
    }

    const mintOpenPitBtn = getEl('pitMintOpenBinderBtn');
    if (mintOpenPitBtn) {
      mintOpenPitBtn.addEventListener('click', () => {
        if (audio && audio.click) audio.click();
        closeMintModal();
        openPitHub('binder');
      });
    }

    syncModeFormatBar();
    return { arenaCtrl, launchAiDuel, launchTwoTabRoom, launchOnlineWsRoom };
  }

  const arenaBindings = bindDomEvents();

  return {
    getVault: () => vault,
    openPitHub,
    closePitHub,
    openMintModal,
    closeMintModal,
    runDustForgeSpin,
    launchAiDuel: arenaBindings.launchAiDuel,
    launchTwoTabRoom: arenaBindings.launchTwoTabRoom,
    launchOnlineWsRoom: arenaBindings.launchOnlineWsRoom,
    getArenaMatch: () => arenaBindings.arenaCtrl.getActiveMatch(),
    debugTriggerVictory: (tier = 'mythic') => {
      const oppCard = pickAiOpponentCard(tier, getActiveDuelCard(vault));
      arenaBindings.arenaCtrl.debugTriggerVictory(oppCard);
    },
    renderAll
  };
}
