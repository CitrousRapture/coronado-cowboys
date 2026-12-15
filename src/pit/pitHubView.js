// ============================================================
// THE PIT: COLLECTOR TRADING CARD RENDERER, BINDER & DUST FORGE UI
// ============================================================
// Self-contained controller for Mode 3 ("THE PIT") Hub and Tower Buzz card minting.

import {
  PIT_CARD_TIERS,
  PIT_CARD_BACK_ASSET,
  getPitTierMeta,
  computeTrophyMintBonus,
  computeArenaCombatStats,
  getCardCrushDust,
  mintCardFromSortieSnapshot,
  resolveCardArtAssets
} from './cardSchema.js';
import {
  MINT_PORTRAIT_CHOICES,
  MINT_FINISH_CHOICES,
  MINT_MOTTO_CHOICES,
  getMintGradeMeta,
  getRemintDustCost,
  getCoffeeDifficultyProfile,
  rollSkipMintGrade,
  randomizeMintCustomization,
  createCoffeeBalanceState,
  stepCoffeeBalance,
  drawCoffeeBalanceCanvas,
  createMintRevealFxState,
  stepMintRevealFx,
  drawMintRevealFxCanvas
} from './mintCeremony.js';
import { CHASE_CARD_BLUEPRINTS, instantiateBlueprintCard } from './chaseCards.js';
import {
  PIT_BINDER_CAP,
  normalizePitVault,
  getActiveDuelCard,
  selectActivePitCard,
  cycleActivePitCard,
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
import { sanitizePilotIdentity, generateRandomCallsign } from './pilotSanitizer.js';
import {
  loadStoredPilotSession,
  saveStoredPilotSession,
  registerPitPilot,
  loginPitPilot,
  fetchPitPilotSession,
  syncPitVaultToServer,
  fetchPitPilotRoster
} from './pitAccountClient.js';
import { renderHexKeyBadgeHtml, renderHexKeySvg, installHexKeyHoverPopover } from '../pitboss/pitBossHexKeyUi.js';
import { HEX_EDGE_TYPES, HEX_LOCAL_EDGE_LABELS, ensureCardHexEdges } from '../pitboss/pitBossFormations.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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

export function computeCardSerialTag(cardId) {
  const str = String(cardId || 'card');
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return '#' + ((h >>> 0) & 0xfff).toString(16).toUpperCase().padStart(3, '0');
}

function getFinishLabel(finishId) {
  const f = MINT_FINISH_CHOICES.find((x) => x.id === finishId);
  return f ? f.label : 'NAVY MATTE';
}

/**
 * Renders a collector-grade Pit Trading Card HTML snippet with metallic tier plate texture,
 * illustrated artwork backdrop, painted pilot portrait medallion, dynamic 3D tilt & optical foil layers,
 * embossed serial tag, Hex Key badge, and Inspect button.
 */
export function renderPitTradingCardHtml(card, {
  isActive = false,
  compact = false,
  showActions = true,
  confirmCrushId = null,
  spotlightStamp = false,
  showInspect = true,
  showcase = false
} = {}) {
  const tier = getPitTierMeta(card.rarity);
  const stats = computeArenaCombatStats(card);
  const trophy = computeTrophyMintBonus(card);
  const art = resolveCardArtAssets(card);
  const crushDust = getCardCrushDust(card);
  const capLabels = getCapstoneLabels(card.capstones);
  const perkLabels = (card.customPerks || []).map((p) => p.label);
  const allBadges = [...capLabels, ...perkLabels].slice(0, 3);
  const serialTag = computeCardSerialTag(card.id);
  const originTag = card.origin === 'sortie_mint'
    ? (trophy.isTrophy ? `TROPHY G${trophy.grade} (+${trophy.bonusPct}%)` : 'MINTED BUILD')
    : (card.origin === 'rental' ? 'BASE LOANER' : (card.origin === 'starter' ? 'SQUADRON ISSUE' : 'DUST FORGED'));
  const pilotDisplay = card.pilotName || card.callsign || 'ROOKIE PILOT';
  const isPrestige = tier.id === 'mythic' || tier.id === 'topgun';
  const finishId = (card.mintFinish && MINT_FINISH_CHOICES.some((f) => f.id === card.mintFinish))
    ? card.mintFinish
    : 'standard';
  const finishCls = `pit-finish-${finishId}`;
  const minterStampText = card.origin === 'sortie_mint'
    ? (card.mintedBy || 'ANONYMOUS MINTER')
    : '';
  const minterVerified = Boolean(card.mintedByVerified);

  const statRow = (label, val, col) => `
    <div class="flex items-center gap-1.5">
      <span class="font-arcade text-[7.5px] font-bold text-slate-300/90 w-9 shrink-0 tracking-wider">${label}</span>
      <div class="pit-stat-track flex-1 h-1.5 rounded-full overflow-hidden">
        <div class="h-full rounded-full" style="width:${val}%;background:linear-gradient(90deg, ${col}bb, ${col})"></div>
      </div>
      <span class="font-arcade text-[7.5px] font-black text-slate-100 w-5 text-right tabular-nums">${val}</span>
    </div>
  `;

  const badgeHtml = allBadges.length
    ? allBadges.map((b) => `<span class="pit-perk-chip font-arcade" style="border-color:${tier.border};color:${tier.color}">${escapeHtml(b)}</span>`).join('')
    : `<span class="pit-perk-chip font-arcade text-slate-300" style="border-color:rgba(148,163,184,0.35)">VULCAN L${(card.weapons && card.weapons.vulcan) || 1}</span>`;

  const minterStampHtml = minterStampText ? `
    <div class="pit-minter-stamp ${spotlightStamp ? 'is-stamp-spotlight' : ''} mt-1.5 flex items-center justify-between gap-1.5">
      <span class="font-arcade text-[7px] font-bold tracking-widest text-amber-300/85 uppercase whitespace-nowrap">MINTED BY</span>
      <span class="font-arcade text-[8.5px] font-black tracking-wider truncate ${minterVerified ? 'text-amber-200' : 'text-slate-300'}">${minterVerified ? '★ ' : ''}${escapeHtml(minterStampText)}</span>
    </div>
  ` : '';

  const inspectBtnHtml = showInspect ? `
    <button type="button" data-pit-action="inspect" data-card-id="${escapeHtml(card.id)}" title="Inspect & Flip Card in 3D" class="pit-inspect-pill-inline font-arcade">
      <svg class="w-2.5 h-2.5 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/></svg>
      <span>${compact ? '' : 'INSPECT'}</span>
    </button>
  ` : '';

  const isConfirming = confirmCrushId && confirmCrushId === card.id;
  const isSelectableCard = Boolean(showActions && !card.isRental);
  const actionsHtml = isSelectableCard ? `
    <div class="mt-2 pt-2 border-t border-slate-700/60 flex items-center justify-between gap-1.5">
      <button type="button" data-pit-action="select" data-card-id="${escapeHtml(card.id)}" class="flex-1 py-1.5 px-2 rounded-md font-arcade text-[8px] font-black tracking-wider transition cursor-pointer whitespace-nowrap ${
        isActive
          ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200'
          : 'bg-slate-900/90 hover:bg-emerald-950/80 hover:border-emerald-400/80 border border-slate-600/80 text-sky-200 hover:text-emerald-200'
      }">
        ${isActive ? '✓ ACTIVE' : '★ EQUIP'}
      </button>
      <button type="button" data-pit-action="fav" data-card-id="${escapeHtml(card.id)}" title="Favorite Card" class="px-2 py-1.5 rounded-md font-arcade text-[9px] font-black border transition cursor-pointer shrink-0 ${
        card.favorite
          ? 'bg-amber-500/25 border-amber-400 text-amber-300'
          : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:text-amber-200'
      }">★</button>
      <button type="button" data-pit-action="crush" data-card-id="${escapeHtml(card.id)}" class="px-2 py-1.5 rounded-md font-arcade text-[8px] font-black border transition cursor-pointer whitespace-nowrap shrink-0 ${
        isConfirming
          ? 'bg-rose-600/90 border-rose-300 text-white animate-pulse'
          : 'bg-rose-950/75 hover:bg-rose-900/85 border-rose-500/55 text-rose-200'
      }">
        ${isConfirming ? `CONFIRM +${crushDust}` : `CRUSH +${crushDust}`}
      </button>
    </div>
  ` : '';

  const tiltAttr = showcase ? '' : 'data-pit-tilt-card="card"';

  return `
    <div ${tiltAttr} ${isSelectableCard ? `data-pit-select-card="${escapeHtml(card.id)}" title="Click to set as active staked card"` : ''} class="pit-card pit-tier-${tier.id} ${finishCls} ${isActive ? 'is-active-pit-card' : ''} ${showcase ? 'is-showcase-card' : ''} ${isSelectableCard ? 'cursor-pointer' : ''} ${compact ? 'p-3' : 'p-3.5'} rounded-xl flex flex-col justify-between gap-2 text-left relative select-none">
      <div class="pit-card-plate-bg" style="background-image:url('${escapeHtml(art.tierTexture)}');" aria-hidden="true"></div>
      <div class="pit-card-plate-scrim" aria-hidden="true"></div>
      <div class="pit-card-rivets" aria-hidden="true"></div>
      <div class="pit-card-foil-layer" aria-hidden="true"></div>
      <div class="pit-card-glare-layer" aria-hidden="true"></div>

      <div class="pit-card-content">
        <div class="flex items-center justify-between gap-1.5 mb-2">
          <span class="font-arcade text-[7.5px] font-black px-2 py-0.5 rounded tracking-wider whitespace-nowrap shrink-0" style="background:${tier.badgeBg};border:1px solid ${tier.border};color:${tier.color}">${tier.shortLabel || tier.label}</span>
          <div class="flex items-center gap-1 shrink-0">
            ${renderHexKeyBadgeHtml(card, { size: compact ? 18 : 20 })}
            <span class="font-arcade text-[8.5px] font-black px-1.5 py-0.5 rounded bg-slate-950/90 border border-slate-600/80 text-amber-300 tabular-nums whitespace-nowrap">PWR ${card.powerScore || 100}</span>
          </div>
        </div>

        <div class="pit-card-art rounded-lg p-2.5 mb-2 flex flex-col gap-1.5 relative overflow-hidden" style="border:1px solid ${tier.border}">
          <img src="${escapeHtml(art.backdropAsset)}" alt="" class="pit-card-backdrop" />
          <div class="pit-card-art-vignette" aria-hidden="true"></div>
          <div class="relative z-10 flex items-center justify-between gap-1.5">
            ${trophy.isTrophy
              ? `<span class="pit-trophy-seal font-arcade">★ G${trophy.grade} +${trophy.bonusPct}%</span>`
              : `<span class="font-arcade text-[7px] font-bold tracking-widest text-slate-200/95 uppercase truncate">${escapeHtml(originTag)}</span>`}
            ${inspectBtnHtml}
          </div>
          <div class="relative z-10 min-w-0">
            <div class="font-arcade text-[12px] font-black leading-tight truncate drop-shadow" style="color:${isPrestige ? '#fef08a' : '#ffffff'}">${escapeHtml(card.title)}</div>
            <div class="text-[10px] text-slate-200/90 truncate mt-0.5 drop-shadow">${escapeHtml(card.aircraftName || 'F-14A Tomcat')}</div>
          </div>
          <div class="relative z-10 flex items-center justify-between gap-2 pt-0.5">
            <div class="flex items-center gap-2 min-w-0 flex-1">
              <div class="pit-card-portrait-frame shrink-0" style="border:1.5px solid ${tier.border}">
                <img src="${escapeHtml(art.portraitAsset)}" alt="${escapeHtml(pilotDisplay)}" class="pit-card-portrait-img" />
              </div>
              <div class="min-w-0">
                <div class="font-arcade text-[6.5px] font-bold tracking-wider uppercase" style="color:${isPrestige ? tier.color : '#cbd5e1'}">${isPrestige ? '★ ACE PILOT' : 'PILOT'}</div>
                <div class="font-arcade text-[8.5px] font-black text-white leading-tight truncate drop-shadow">${escapeHtml(pilotDisplay)}</div>
              </div>
            </div>
            <div class="shrink-0 flex items-center justify-center">
              <img src="${escapeHtml(art.aircraftSprite)}" alt="${escapeHtml(card.aircraftName || 'Fighter')}" class="pit-card-sprite" />
            </div>
          </div>
        </div>

        <div class="space-y-1 mb-2">
          ${statRow('GUNS', stats.bars.guns, '#fbbf24')}
          ${statRow('ORDN', stats.bars.ordnance, '#38bdf8')}
          ${statRow('AGIL', stats.bars.agility, '#34d399')}
          ${statRow('ARMR', stats.bars.armor, '#c084fc')}
        </div>

        <div class="flex flex-wrap gap-1 mb-1.5">${badgeHtml}</div>
        ${!compact ? `<p class="text-[10.5px] text-slate-200/90 leading-snug line-clamp-2">${escapeHtml(card.flavor || '')}</p>` : ''}
        ${minterStampHtml}
      </div>

      <div class="pit-card-content">
        <div class="flex items-center justify-between text-[8px] font-arcade text-slate-300/85 pt-1 gap-1">
          <span>REC <strong class="text-emerald-300">${card.wins || 0}W</strong>-<strong class="text-rose-300">${card.losses || 0}L</strong></span>
          <div class="flex items-center gap-1.5">
            <span>HULL ${stats.arenaHull} • ${stats.flareCharges}F</span>
            <span class="pit-serial-tag font-arcade">${serialTag}</span>
          </div>
        </div>
        ${actionsHtml}
      </div>
    </div>
  `;
}

/**
 * Wraps a collector trading card in a 3D card-back-to-front flip reveal stage
 * starting from the embossed squadron card back and snapping cleanly into the foil front face.
 */
function renderFlipRevealCardHtml(card, {
  isActive = false,
  compact = false,
  showActions = false,
  showInspect = true,
  spotlightStamp = false,
  isMint = false
} = {}) {
  const art = resolveCardArtAssets(card);
  const tier = getPitTierMeta(card.rarity);
  const serialTag = computeCardSerialTag(card.id);
  return `
    <div class="pit-card-flip-reveal ${isMint ? 'pit-mint-flip-reveal' : ''}">
      <div class="pit-card-flip-stage">
        <div class="pit-flip-face pit-flip-front">
          ${renderPitTradingCardHtml(card, { isActive, compact, showActions, showInspect, spotlightStamp })}
        </div>
        <div class="pit-flip-face pit-flip-back" style="border-color:${tier.border}">
          <img src="${escapeHtml(art.cardBackAsset || PIT_CARD_BACK_ASSET)}" alt="Coronado Cowboys Collector Card Back" class="pit-card-back-img" />
          <div class="pit-card-back-overlay">
            <div class="flex items-center justify-between">
              <span class="pit-serial-tag font-arcade">${serialTag}</span>
              <span class="font-arcade text-[7.5px] font-black px-1.5 py-0.5 rounded bg-slate-950/85 border border-amber-400/60 text-amber-200">USN-86</span>
            </div>
            <div class="text-center font-arcade text-[8px] font-black tracking-widest text-amber-200/90 drop-shadow">CORONADO COWBOYS • THE PIT</div>
          </div>
        </div>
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
  onLaunchArenaPreview,
  onMintCountChanged = null
}) {
  installHexKeyHoverPopover();
  let vault = normalizePitVault(saveService && saveService.loadPitVault ? saveService.loadPitVault() : null);
  let activeTab = 'binder'; // 'binder' | 'forge' | 'arena'
  let binderFilter = 'all'; // 'all' | 'fav' | 'minted' | 'high'
  let confirmCrushId = null;
  let isRolling = false;
  let lastForgeResult = null;
  let lastForgeFlippedCardId = null;
  let mythicCodexCards = [];
  let inspectedCardId = null;
  let inspectFlipped = false;
  let pendingMintSnapshot = null;
  let hasMintedCurrentSnapshot = false;
  let lastMintedCardId = null;
  let pilotSession = loadStoredPilotSession();
  let syncStatus = pilotSession ? 'synced' : 'local'; // 'local' | 'syncing' | 'synced' | 'offline'
  let syncTimer = null;
  let authMode = 'register'; // 'register' | 'login'

  const getEl = (id) => document.getElementById(id);

  function findCardById(cardId) {
    if (!cardId) return null;
    const fromVault = vault.cards.find((c) => c.id === cardId);
    if (fromVault) return fromVault;
    const activeCard = getActiveDuelCard(vault);
    if (activeCard && activeCard.id === cardId) return activeCard;
    if (lastForgeResult && lastForgeResult.card && lastForgeResult.card.id === cardId) return lastForgeResult.card;
    const fromCodex = mythicCodexCards.find((c) => c.id === cardId);
    if (fromCodex) return fromCodex;
    return null;
  }

  function renderInspectModal(card) {
    const modal = getEl('pitCardInspectModal');
    const titleEl = getEl('pitInspectModalTitle');
    const stageEl = getEl('pitInspectCardStage');
    const dossierEl = getEl('pitInspectDossier');
    if (!modal || !stageEl || !dossierEl || !card) return;

    const tier = getPitTierMeta(card.rarity);
    const stats = computeArenaCombatStats(card);
    const trophy = computeTrophyMintBonus(card);
    const art = resolveCardArtAssets(card);
    const serialTag = computeCardSerialTag(card.id);
    const edges = ensureCardHexEdges(card);
    const activeEdges = edges.filter((e) => e !== 'dead').length;
    const inVault = vault.cards.some((c) => c.id === card.id);
    const isActive = inVault && vault.activeCardId === card.id;
    const finishLabel = getFinishLabel(card.mintFinish || 'standard');
    const capLabels = getCapstoneLabels(card.capstones);
    const perks = Array.isArray(card.customPerks) ? card.customPerks : [];

    if (titleEl) {
      titleEl.textContent = `${card.title || 'SQUADRON CARD'} (${serialTag})`;
    }

    stageEl.innerHTML = `
      <div class="pit-inspect-tilt" data-pit-tilt-card="inspect">
        <div id="pitInspectFlipper" class="pit-inspect-flipper ${inspectFlipped ? 'is-flipped' : ''}" title="Click to flip card 180 degrees">
          <div class="pit-inspect-face pit-inspect-face-front">
            ${renderPitTradingCardHtml(card, { isActive, compact: false, showActions: false, showInspect: false, showcase: true })}
          </div>
          <div class="pit-inspect-face pit-inspect-face-back pit-finish-${escapeHtml(card.mintFinish || 'standard')}" style="border:2px solid ${tier.border}">
            <img src="${escapeHtml(art.cardBackAsset || PIT_CARD_BACK_ASSET)}" alt="Coronado Cowboys Squadron Collector Card Back" class="pit-card-back-img" />
            <div class="pit-card-foil-layer" aria-hidden="true"></div>
            <div class="pit-card-glare-layer" aria-hidden="true"></div>
            <div class="pit-card-back-overlay">
              <div class="flex items-center justify-between gap-2">
                <span class="pit-serial-tag font-arcade">${serialTag}</span>
                <span class="font-arcade text-[8px] font-black px-2 py-0.5 rounded bg-slate-950/90 border" style="border-color:${tier.border};color:${tier.color}">${tier.shortLabel}</span>
              </div>
              <div class="rounded-lg bg-slate-950/88 border border-amber-400/50 px-3 py-2 text-center">
                <div class="font-arcade text-[7.5px] font-bold tracking-widest text-amber-300/90">USN CORONADO COWBOYS • 1986</div>
                <div class="font-arcade text-[10px] font-black text-white tracking-wider truncate mt-0.5">${escapeHtml(card.title)}</div>
                <div class="font-arcade text-[7.5px] text-slate-300 mt-0.5">${escapeHtml(finishLabel)} EDITION • PWR ${card.powerScore || 100}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const weaponPairs = [
      ['VULCAN', card.weapons && card.weapons.vulcan],
      ['SIDEWINDER', card.weapons && card.weapons.sidewinder],
      ['SPARROW', card.weapons && card.weapons.sparrow],
      ['PHOENIX', card.weapons && card.weapons.phoenix],
      ['WINGMAN', card.weapons && card.weapons.wingman],
      ['FLARES', card.weapons && card.weapons.flares],
      ['BURNER', card.weapons && card.weapons.afterburner],
      ['SWEEP', card.weapons && card.weapons.sweep]
    ].filter(([, lvl]) => Number(lvl) > 0);

    const weaponsHtml = weaponPairs.length
      ? weaponPairs.map(([name, lvl]) => `<span class="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 font-arcade text-[8px] font-black text-sky-200">${name} L${lvl}</span>`).join('')
      : '<span class="font-arcade text-[8px] text-slate-400">STOCK FLIGHT LINE LOADOUT</span>';

    const capAndPerkHtml = [
      ...capLabels.map((lbl) => `<div class="px-2 py-1 rounded bg-amber-950/50 border border-amber-400/55 font-arcade text-[8px] font-black text-amber-200">${escapeHtml(lbl)}</div>`),
      ...perks.map((p) => `<div class="px-2 py-1 rounded bg-slate-900/90 border border-slate-700 text-[9.5px] text-slate-200"><strong class="font-arcade text-[8px] text-amber-300">${escapeHtml(p.label)}</strong>${p.desc ? ` • ${escapeHtml(p.desc)}` : ''}</div>`)
    ].join('') || '<div class="text-[10px] text-slate-400">Standard fleet avionics package.</div>';

    const edgeStrip = edges.map((id, idx) => {
      const meta = HEX_EDGE_TYPES[id] || HEX_EDGE_TYPES.dead;
      return `<span class="px-1.5 py-0.5 rounded bg-slate-950/90 border font-arcade text-[7px] font-black" style="border-color:${meta.color}66;color:${meta.color}">${HEX_LOCAL_EDGE_LABELS[idx].split(' ')[0]}: ${meta.shortLabel}</span>`;
    }).join('');

    const provenanceLine = card.origin === 'sortie_mint'
      ? `${card.mintedByVerified ? '★ ' : ''}${escapeHtml(card.mintedBy || 'ANONYMOUS MINTER')} • ${trophy.isTrophy ? `Grade G${trophy.grade} (+${trophy.bonusPct}% Weight)` : 'Tower Buzz Mint'}`
      : (card.origin === 'rental' ? 'Base Flight-Line Loaner (Un-Stealable)' : (card.origin === 'starter' ? 'Squadron Ready Issue' : 'Dust Forge Vault Pull'));

    dossierEl.innerHTML = `
      <div class="rounded-xl p-3 bg-slate-950/90 border border-slate-700/80 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-1.5">
          <span class="font-arcade text-[8.5px] font-black px-2 py-0.5 rounded" style="background:${tier.badgeBg};border:1px solid ${tier.border};color:${tier.color}">${tier.label}</span>
          <span class="font-arcade text-[8.5px] font-black text-amber-200">${escapeHtml(finishLabel)} • ${serialTag}</span>
        </div>
        <div class="text-xs font-bold text-white">${escapeHtml(card.aircraftName || 'F-14A Tomcat')} • Pilot: <span class="text-amber-300">${escapeHtml(card.pilotName || card.callsign || 'ROOKIE PILOT')}</span></div>
        <div class="text-[11px] text-slate-300 leading-snug">${escapeHtml(card.flavor || '')}</div>
        <div class="pt-1.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-1.5 text-[9px] font-arcade">
          <span class="text-slate-400">PROVENANCE: <strong class="text-amber-200">${provenanceLine}</strong></span>
        </div>
      </div>

      <div class="grid grid-cols-3 gap-2">
        <div class="rounded-lg p-2 bg-slate-950/90 border border-slate-800 text-center">
          <div class="font-arcade text-[7px] text-slate-400">ARENA HULL</div>
          <div class="font-arcade text-xs font-black text-emerald-300 tabular-nums">${stats.arenaHull}</div>
        </div>
        <div class="rounded-lg p-2 bg-slate-950/90 border border-slate-800 text-center">
          <div class="font-arcade text-[7px] text-slate-400">GUN DPS / ORDN</div>
          <div class="font-arcade text-xs font-black text-amber-300 tabular-nums">${stats.gunDps} / ${stats.ordnanceRating}</div>
        </div>
        <div class="rounded-lg p-2 bg-slate-950/90 border border-slate-800 text-center">
          <div class="font-arcade text-[7px] text-slate-400">W-L / FLARES</div>
          <div class="font-arcade text-xs font-black text-sky-200 tabular-nums">${card.wins || 0}W-${card.losses || 0}L • ${stats.flareCharges}F</div>
        </div>
      </div>

      <div class="rounded-xl p-2.5 bg-slate-950/90 border border-slate-800">
        <div class="font-arcade text-[8px] font-black text-sky-300 tracking-wider mb-1.5">WEAPONS &amp; SYSTEMS</div>
        <div class="flex flex-wrap gap-1">${weaponsHtml}</div>
      </div>

      <div class="rounded-xl p-2.5 bg-slate-950/90 border border-slate-800">
        <div class="font-arcade text-[8px] font-black text-amber-300 tracking-wider mb-1.5">CAPSTONES &amp; PERKS</div>
        <div class="space-y-1">${capAndPerkHtml}</div>
      </div>

      <div class="rounded-xl p-2.5 bg-slate-950/90 border border-emerald-500/35 flex items-center gap-3">
        <div class="p-1 rounded-lg bg-[#030a07] border border-emerald-400/35 shrink-0">
          ${renderHexKeySvg(edges, { size: 74, detailed: false })}
        </div>
        <div class="min-w-0 flex-1">
          <div class="font-arcade text-[8px] font-black text-emerald-300 tracking-wider mb-1">⬡ FORMATION HEX KEY (${activeEdges}/6 LIVE)</div>
          <div class="flex flex-wrap gap-1">${edgeStrip}</div>
        </div>
      </div>

      ${inVault ? `
        <div class="flex items-center gap-2 pt-1">
          <button type="button" data-inspect-action="select" data-card-id="${escapeHtml(card.id)}" class="flex-1 py-2 px-3 rounded-lg font-arcade text-[9.5px] font-black tracking-wider border transition cursor-pointer ${
            isActive
              ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
              : 'bg-slate-900/90 hover:bg-emerald-950/85 border-emerald-400/70 text-emerald-200'
          }">${isActive ? '✓ ACTIVE STAKED CARD' : '★ SET AS ACTIVE CARD'}</button>
          <button type="button" data-inspect-action="fav" data-card-id="${escapeHtml(card.id)}" class="px-3 py-2 rounded-lg font-arcade text-[9.5px] font-black border transition cursor-pointer ${
            card.favorite
              ? 'bg-amber-500/25 border-amber-400 text-amber-200'
              : 'bg-slate-900/90 border-slate-600 text-slate-300 hover:text-amber-200'
          }">${card.favorite ? '★ FAVORITED' : '☆ FAVORITE'}</button>
        </div>
      ` : ''}
    `;

    syncInspectFlipButtons();
  }

  function syncInspectFlipButtons() {
    const flipper = getEl('pitInspectFlipper');
    if (flipper) flipper.classList.toggle('is-flipped', inspectFlipped);
    const label = inspectFlipped ? '↻ FLIP TO FRONT' : '↻ FLIP TO BACK';
    const b1 = getEl('pitInspectFlipBtn');
    const b2 = getEl('pitInspectFlipTopBtn');
    if (b1) b1.textContent = label;
    if (b2) b2.textContent = label;
  }

  function inspectCard(cardId) {
    const card = findCardById(cardId) || getActiveDuelCard(vault);
    if (!card) return false;
    inspectedCardId = card.id;
    inspectFlipped = false;
    renderInspectModal(card);
    const modal = getEl('pitCardInspectModal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }
    if (audio && audio.click) audio.click();
    return true;
  }

  function flipInspectCard() {
    if (!inspectedCardId) return false;
    inspectFlipped = !inspectFlipped;
    syncInspectFlipButtons();
    if (audio && audio.click) audio.click();
    return inspectFlipped;
  }

  function closeInspectModal() {
    inspectedCardId = null;
    inspectFlipped = false;
    const modal = getEl('pitCardInspectModal');
    if (modal) {
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
  }

  const getConfiguredServerUrl = () => {
    const inp = getEl('pitWsServerInput');
    return normalizePitServerUrl((inp && inp.value) || (pilotSession && pilotSession.serverUrl) || DEFAULT_PIT_SERVER_URL);
  };

  function renderPilotAccountBar() {
    const nameEl = getEl('pitPilotNameLbl');
    const badgeEl = getEl('pitSyncBadge');
    const subEl = getEl('pitPilotSubLbl');
    const authBtn = getEl('pitOpenAuthBtn');
    const outBtn = getEl('pitSignOutBtn');
    const p = pilotSession && pilotSession.pilot;

    if (nameEl) nameEl.textContent = p ? p.displayName.toUpperCase() : 'GUEST AVIATOR';
    if (badgeEl) {
      if (!p) {
        badgeEl.textContent = 'LOCAL BINDER';
        badgeEl.className = 'font-arcade text-[8.5px] font-black px-2 py-0.5 rounded bg-slate-900 border border-slate-600 text-slate-300 tracking-wider whitespace-nowrap';
      } else if (syncStatus === 'syncing') {
        badgeEl.textContent = '↻ SYNCING...';
        badgeEl.className = 'font-arcade text-[8.5px] font-black px-2 py-0.5 rounded bg-amber-950/90 border border-amber-400/70 text-amber-200 tracking-wider whitespace-nowrap';
      } else if (syncStatus === 'offline') {
        badgeEl.textContent = 'LOCAL CACHE';
        badgeEl.className = 'font-arcade text-[8.5px] font-black px-2 py-0.5 rounded bg-rose-950/85 border border-rose-500/60 text-rose-200 tracking-wider whitespace-nowrap';
      } else {
        badgeEl.textContent = '☁ CLOUD SYNCED';
        badgeEl.className = 'font-arcade text-[8.5px] font-black px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-400/75 text-emerald-200 tracking-wider whitespace-nowrap';
      }
    }
    if (subEl) {
      subEl.textContent = p
        ? `Callsign ${p.callsign} • Binder synced to server & stamped on minted cards.`
        : 'Create a custom Pilot to stamp minted cards & save your binder to the server.';
    }
    if (authBtn) authBtn.classList.toggle('hidden', Boolean(p));
    if (outBtn) outBtn.classList.toggle('hidden', !p);
  }

  function scheduleCloudSync() {
    if (!pilotSession || !pilotSession.token) return;
    syncStatus = 'syncing';
    renderPilotAccountBar();
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(async () => {
      syncTimer = null;
      if (!pilotSession || !pilotSession.token) return;
      try {
        const res = await syncPitVaultToServer(getConfiguredServerUrl(), pilotSession.token, vault);
        if (res && res.ok) {
          syncStatus = 'synced';
        } else if (res && res.status === 401) {
          pilotSession = null;
          saveStoredPilotSession(null);
          syncStatus = 'local';
        } else {
          syncStatus = 'offline';
        }
      } catch (_) {
        syncStatus = 'offline';
      }
      renderPilotAccountBar();
    }, 350);
  }

  const persist = ({ skipCloud = false } = {}) => {
    if (saveService && saveService.savePitVault) saveService.savePitVault(vault);
    if (!skipCloud && pilotSession && pilotSession.token) {
      scheduleCloudSync();
    }
  };
  // Persist initial starter vault on first launch so state survives reloads immediately
  persist({ skipCloud: true });

  function renderHeaderStats() {
    const dustEl = getEl('pitDustBalance');
    const capEl = getEl('pitBinderCount');
    const recEl = getEl('pitRecordBadge');
    if (dustEl) dustEl.textContent = `${vault.cardDust} DUST`;
    if (capEl) capEl.textContent = `${vault.cards.length} / ${PIT_BINDER_CAP} CARDS`;
    if (recEl) recEl.textContent = `PIT RECORD ${vault.stats.wins}W - ${vault.stats.losses}L`;
    renderPilotAccountBar();
  }

  function renderTabButtons() {
    ['binder', 'forge', 'arena'].forEach((tab) => {
      const btn = getEl(`pitTabBtn_${tab}`);
      const panel = getEl(`pitTabPanel_${tab}`);
      if (btn) {
        btn.className = tab === activeTab
          ? 'px-3.5 py-2 rounded-lg font-arcade text-[10px] font-black tracking-wider bg-rose-500/25 border border-rose-400 text-rose-100 cursor-pointer'
          : 'px-3.5 py-2 rounded-lg font-arcade text-[10px] font-black tracking-wider bg-slate-900/80 border border-slate-700 text-slate-400 hover:text-white cursor-pointer';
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
        b.className = `pit-binder-tab ${isSel ? 'is-active-tab' : ''}`;
      });
    }

    const activeCard = getActiveDuelCard(vault);
    if (activeWrap) {
      activeWrap.innerHTML = renderPitTradingCardHtml(activeCard, { isActive: true, compact: true, showActions: false, showInspect: true });
    }
    const canCycleBinder = vault.cards.length > 1;
    ['pitBinderPrevCardBtn', 'pitBinderNextCardBtn'].forEach((id) => {
      const btn = getEl(id);
      if (!btn) return;
      btn.disabled = !canCycleBinder;
      btn.classList.toggle('opacity-40', !canCycleBinder);
      btn.classList.toggle('cursor-not-allowed', !canCycleBinder);
    });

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

    const pocketCardsHtml = list.map((c) => {
      const isAct = c.id === activeCard.id;
      return `
        <div class="pit-vinyl-pocket ${isAct ? 'is-active-pocket' : ''}">
          ${renderPitTradingCardHtml(c, {
            isActive: isAct,
            compact: false,
            showActions: true,
            confirmCrushId,
            showInspect: true
          })}
        </div>
      `;
    });

    // Pad the trailing archival binder row cleanly with empty dashed-vinyl collector sleeves
    const targetSlots = Math.min(PIT_BINDER_CAP, Math.max(3, Math.ceil(list.length / 3) * 3));
    const emptyCount = Math.max(0, targetSlots - list.length);
    for (let i = 0; i < emptyCount; i++) {
      const slotNum = String(list.length + i + 1).padStart(2, '0');
      pocketCardsHtml.push(`
        <div class="pit-vinyl-pocket-empty select-none" aria-hidden="true">
          <svg class="w-10 h-10 text-slate-500/40" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M24 8L28 20L42 25V29L28 27L27 35L32 39V42L24 39.5L16 42V39L21 35L20 27L6 29V25L20 20L24 8Z" />
          </svg>
          <div class="font-arcade text-[8.5px] font-black tracking-widest text-slate-400/70">SLOT ${slotNum} / ${PIT_BINDER_CAP}</div>
          <div class="font-arcade text-[7.5px] text-slate-500/75 tracking-wider">EMPTY ARCHIVAL SLEEVE</div>
        </div>
      `);
    }

    grid.innerHTML = pocketCardsHtml.join('');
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
      const isForgedActive = vault.activeCardId === r.card.id;
      const shouldFlip = lastForgeFlippedCardId !== r.card.id;
      if (shouldFlip) lastForgeFlippedCardId = r.card.id;
      const cardMarkup = shouldFlip
        ? renderFlipRevealCardHtml(r.card, { isActive: isForgedActive, compact: true, showActions: false, showInspect: true })
        : renderPitTradingCardHtml(r.card, { isActive: isForgedActive, compact: true, showActions: false, showInspect: true });
      revealWrap.innerHTML = `
        <div class="rounded-xl p-3.5 bg-slate-950/90 border flex flex-col sm:flex-row items-center gap-4" style="border-color:${tier.border};box-shadow:0 0 24px ${tier.glow}">
          <div id="pitForgeResultCard" class="w-full sm:w-64 shrink-0">${cardMarkup}</div>
          <div class="flex-1 text-left">
            <div class="font-arcade text-[10px] font-black tracking-widest mb-1" style="color:${tier.color}">${tier.label} PULL!</div>
            <div class="font-stencil text-2xl text-white leading-tight mb-1">${escapeHtml(r.card.title)}</div>
            <p class="text-xs text-slate-300 leading-relaxed mb-3">${escapeHtml(r.card.flavor)}</p>
            ${r.storedInBinder
              ? `<div class="flex flex-wrap items-center gap-2">
                  <span class="font-arcade text-[9px] font-bold text-emerald-300 px-2 py-1 rounded bg-emerald-950/80 border border-emerald-500/40">✓ ADDED TO BINDER</span>
                  <button type="button" data-pit-action="inspect" data-card-id="${escapeHtml(r.card.id)}" class="px-3 py-1 rounded-md font-arcade text-[9px] font-black bg-amber-950/85 hover:bg-amber-900 border border-amber-400/70 text-amber-200 cursor-pointer">↻ INSPECT / FLIP</button>
                  ${stillInBinder ? `<button type="button" data-pit-action="select" data-card-id="${escapeHtml(r.card.id)}" class="px-3 py-1 rounded-md font-arcade text-[9px] font-black border transition cursor-pointer ${
                    isForgedActive
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-sky-950/90 hover:bg-emerald-950/90 border-sky-400/70 hover:border-emerald-400 text-sky-200 hover:text-emerald-200'
                  }">${isForgedActive ? '✓ ACTIVE CARD' : '★ SET AS ACTIVE CARD'}</button>` : ''}
                  ${stillInBinder ? `<button type="button" data-pit-action="quick_crush" data-card-id="${escapeHtml(r.card.id)}" class="px-3 py-1 rounded-md font-arcade text-[9px] font-black bg-rose-950/90 hover:bg-rose-900 border border-rose-500/70 text-rose-200 cursor-pointer">CRUSH IMMEDIATELY (+${crushVal} DUST)</button>` : '<span class="font-arcade text-[9px] text-rose-300">CRUSHED INTO DUST</span>'}
                </div>`
              : `<div class="flex flex-wrap items-center gap-2">
                  <div class="font-arcade text-[10px] font-bold text-amber-300">BINDER FULL (${PIT_BINDER_CAP}/${PIT_BINDER_CAP}) • AUTO-CRUSHED FOR +${r.autoDustRefund} DUST!</div>
                  <button type="button" data-pit-action="inspect" data-card-id="${escapeHtml(r.card.id)}" class="px-3 py-1 rounded-md font-arcade text-[9px] font-black bg-amber-950/85 hover:bg-amber-900 border border-amber-400/70 text-amber-200 cursor-pointer">↻ INSPECT</button>
                </div>`
            }
          </div>
        </div>
      `;
    }

    if (codexWrap && !codexWrap.dataset.rendered) {
      codexWrap.dataset.rendered = '1';
      mythicCodexCards = CHASE_CARD_BLUEPRINTS.filter((b) => b.rarity === 'mythic').map((b) => instantiateBlueprintCard(b, 'dust_roll'));
      codexWrap.innerHTML = mythicCodexCards.map((m) => renderPitTradingCardHtml(m, { compact: true, showActions: false, showInspect: true })).join('');
    }
  }

  function renderArenaTab() {
    const activeSlot = getEl('pitArenaStakedCard');
    const selectEl = getEl('pitArenaCardSelect');
    const counterEl = getEl('pitArenaCardCounter');
    const card = getActiveDuelCard(vault);
    const totalCards = vault.cards.length;
    const activeIdx = vault.cards.findIndex((c) => c.id === card.id);
    const canCycle = totalCards > 1;

    if (counterEl) {
      counterEl.textContent = totalCards > 0
        ? `${(activeIdx >= 0 ? activeIdx : 0) + 1} / ${totalCards}`
        : 'LOANER';
    }
    ['pitArenaPrevCardBtn', 'pitArenaNextCardBtn'].forEach((id) => {
      const btn = getEl(id);
      if (!btn) return;
      btn.disabled = !canCycle;
      btn.classList.toggle('opacity-40', !canCycle);
      btn.classList.toggle('cursor-not-allowed', !canCycle);
    });
    if (selectEl) {
      if (totalCards === 0) {
        selectEl.innerHTML = '<option value="">CADET LOANER (NO BINDER CARDS)</option>';
        selectEl.disabled = true;
      } else {
        selectEl.disabled = false;
        selectEl.innerHTML = vault.cards.map((c) => {
          const t = getPitTierMeta(c.rarity);
          const star = c.favorite ? '★ ' : '';
          return `<option value="${escapeHtml(c.id)}">${star}[${escapeHtml(t.shortLabel)}] ${escapeHtml(c.title)} • PWR ${c.powerScore || 100}</option>`;
        }).join('');
        selectEl.value = card.id;
      }
    }
    if (activeSlot) {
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

  async function hydratePilotSession() {
    if (!pilotSession || !pilotSession.token) return;
    syncStatus = 'syncing';
    renderPilotAccountBar();
    try {
      const res = await fetchPitPilotSession(getConfiguredServerUrl(), pilotSession.token);
      if (res && res.ok && res.pilot && res.vault) {
        pilotSession = { ...pilotSession, pilot: res.pilot };
        saveStoredPilotSession(pilotSession);
        vault = normalizePitVault(res.vault);
        syncStatus = 'synced';
        persist({ skipCloud: true });
        renderAll();
      } else if (res && res.status === 401) {
        pilotSession = null;
        saveStoredPilotSession(null);
        syncStatus = 'local';
        renderPilotAccountBar();
      } else {
        syncStatus = 'offline';
        renderPilotAccountBar();
      }
    } catch (_) {
      syncStatus = 'offline';
      renderPilotAccountBar();
    }
  }

  async function refreshServerRoster() {
    const wrap = getEl('pitRosterList');
    if (!wrap) return;
    wrap.innerHTML = '<span class="font-arcade text-[9px] text-amber-200 animate-pulse">LOADING ROSTER FROM SERVER...</span>';
    try {
      const res = await fetchPitPilotRoster(getConfiguredServerUrl());
      if (!res || !res.ok || !Array.isArray(res.roster)) {
        wrap.innerHTML = '<span class="text-[10px] text-slate-400">Server asleep or unreachable. Click Refresh once awake.</span>';
        return;
      }
      if (res.roster.length === 0) {
        wrap.innerHTML = '<span class="text-[10px] text-slate-400">No pilots registered yet. Create the first Pit aviator above!</span>';
        return;
      }
      wrap.innerHTML = res.roster.slice(0, 12).map((pl) => `
        <div class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-900/95 border border-slate-700/80">
          <img src="${escapeHtml(pl.portraitAsset || 'assets/pit_portrait_rookie.png')}" alt="" class="w-5 h-5 rounded object-cover" />
          <span class="font-arcade text-[8.5px] font-black text-sky-200">${escapeHtml(pl.displayName)}</span>
          <span class="font-arcade text-[8px] text-amber-300">${pl.cardCount}c</span>
          <span class="font-arcade text-[8px] text-emerald-300">${pl.wins}W-${pl.losses}L</span>
        </div>
      `).join('');
    } catch (_) {
      wrap.innerHTML = '<span class="text-[10px] text-slate-400">Server asleep or unreachable. Click Refresh once awake.</span>';
    }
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
    if (pilotSession && pilotSession.token) hydratePilotSession();
    if (initialTab === 'arena') refreshServerRoster();
  }

  function closePitHub() {
    closeInspectModal();
    const ov = getEl('pitHubOverlay');
    if (ov) {
      ov.classList.add('hidden');
      ov.classList.remove('flex');
    }
    if (onCloseToModes) onCloseToModes();
  }

  // ---- 3-Phase Tower Buzz Card Minting Ceremony State ----
  let mintPhase = 'coffee'; // 'coffee' | 'customize' | 'reveal'
  let mintGradeLocked = 1;
  let mintMethodLocked = 'coffee_balance';
  let mintDifficultyTier = 0;
  let mintRollCost = 0;
  let paidDustForCurrentRoll = false;
  let mintCrushDrawerOpen = false;
  let mintCrushConfirmId = null;
  let mintCrushFeedbackMsg = '';
  let mintCustom = {
    portraitAsset: MINT_PORTRAIT_CHOICES[0].asset,
    mintFinish: 'standard',
    mintMotto: MINT_MOTTO_CHOICES[0]
  };
  let coffeeState = null;
  let coffeeRunning = false;
  let coffeeRafId = 0;
  let coffeeLastTs = 0;
  let coffeeInputLeft = false;
  let coffeeInputRight = false;
  let coffeePointerSteer = 0;
  let coffeePointerActive = false;
  let skipRollTimer = null;
  let revealFxState = null;
  let revealRafId = 0;
  let revealLastTs = 0;

  function getSnapshotMintCount(snap) {
    return Math.max(0, Math.floor(Number(snap && snap._mintedCount) || 0));
  }

  function getSnapshotBaseTierDust(snap) {
    if (!snap) return 0;
    if (Number.isFinite(snap._baseTierDust) && snap._baseTierDust > 0) return snap._baseTierDust;
    const probe = mintCardFromSortieSnapshot(snap, '', null, { mintGrade: 0 });
    const tier = getPitTierMeta(probe && probe.rarity);
    const val = (tier && tier.dustValue) || 0;
    snap._baseTierDust = val;
    return val;
  }

  function stopMintAnimations() {
    if (coffeeRafId) { cancelAnimationFrame(coffeeRafId); coffeeRafId = 0; }
    if (revealRafId) { cancelAnimationFrame(revealRafId); revealRafId = 0; }
    if (skipRollTimer) { clearInterval(skipRollTimer); skipRollTimer = null; }
    coffeeRunning = false;
    coffeeInputLeft = false;
    coffeeInputRight = false;
    coffeePointerActive = false;
    coffeePointerSteer = 0;
  }

  function onMintKeyDown(ev) {
    if (mintPhase !== 'coffee') return;
    if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') {
      if (!coffeeRunning && !skipRollTimer && (mintRollCost === 0 || paidDustForCurrentRoll)) startCoffeeBalanceRun();
      coffeeInputLeft = true;
      ev.preventDefault();
    }
    if (ev.code === 'ArrowRight' || ev.code === 'KeyD') {
      if (!coffeeRunning && !skipRollTimer && (mintRollCost === 0 || paidDustForCurrentRoll)) startCoffeeBalanceRun();
      coffeeInputRight = true;
      ev.preventDefault();
    }
  }

  function onMintKeyUp(ev) {
    if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') coffeeInputLeft = false;
    if (ev.code === 'ArrowRight' || ev.code === 'KeyD') coffeeInputRight = false;
  }

  function renderMintCrushDrawer() {
    const drawer = getEl('pitMintCrushDrawer');
    const toggleBtn = getEl('pitMintCrushToggleBtn');
    const listEl = getEl('pitMintCrushList');
    const fbEl = getEl('pitMintCrushFeedback');
    if (toggleBtn) {
      toggleBtn.textContent = mintCrushDrawerOpen
        ? `▲ HIDE CONVERTER (${vault.cards.length})`
        : `♻ CONVERT CARDS TO DUST (${vault.cards.length})`;
    }
    if (fbEl) fbEl.textContent = mintCrushFeedbackMsg;
    if (!drawer) return;
    drawer.classList.toggle('hidden', !mintCrushDrawerOpen);
    if (!mintCrushDrawerOpen || !listEl) return;

    if (!vault.cards.length) {
      listEl.innerHTML = `<div class="text-[10px] font-arcade text-slate-400 text-center py-2">No binder cards available to scrap. Win Pit duels or mint cards to earn more Card Dust.</div>`;
      return;
    }

    const sorted = [...vault.cards].sort((a, b) => {
      if (Boolean(a.favorite) !== Boolean(b.favorite)) return a.favorite ? 1 : -1;
      const oa = (PIT_CARD_TIERS[a.rarity] && PIT_CARD_TIERS[a.rarity].order) || 0;
      const ob = (PIT_CARD_TIERS[b.rarity] && PIT_CARD_TIERS[b.rarity].order) || 0;
      if (oa !== ob) return oa - ob;
      return (a.powerScore || 0) - (b.powerScore || 0);
    });

    listEl.innerHTML = sorted.map((card) => {
      const tier = getPitTierMeta(card.rarity);
      const dustVal = getCardCrushDust(card);
      const isActive = vault.activeCardId === card.id;
      const isConfirm = mintCrushConfirmId === card.id;
      const gMeta = Number.isFinite(card.mintGrade) ? getMintGradeMeta(card.mintGrade) : null;
      return `
        <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700/80">
          <div class="min-w-0 flex-1 text-left">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-arcade text-[7.5px] font-black px-1.5 py-0.5 rounded" style="background:${tier.color}22;color:${tier.color};border:1px solid ${tier.color}66">${escapeHtml(tier.shortLabel || tier.label)}</span>
              <span class="font-arcade text-[9.5px] font-black text-white truncate">${escapeHtml(card.title || card.aircraftName || 'CARD')}</span>
              ${gMeta ? `<span class="font-arcade text-[7.5px] font-bold" style="color:${gMeta.color}">${escapeHtml(gMeta.shortLabel)}</span>` : ''}
              ${card.favorite ? '<span class="font-arcade text-[7.5px] font-black text-amber-300">★ FAV</span>' : ''}
              ${isActive ? '<span class="font-arcade text-[7.5px] font-black text-emerald-300">ACTIVE</span>' : ''}
            </div>
            <div class="font-arcade text-[8px] text-slate-400">PWR ${Math.round(card.powerScore || 0)} • ${escapeHtml(card.aircraftName || '')}</div>
          </div>
          <button type="button" data-mint-crush-id="${escapeHtml(card.id)}" class="px-2.5 py-1 rounded-md font-arcade text-[8.5px] font-black tracking-wider border transition cursor-pointer whitespace-nowrap ${
            isConfirm
              ? 'bg-rose-600/90 border-amber-300 text-amber-100 shadow-[0_0_10px_rgba(244,63,94,0.4)]'
              : 'bg-slate-950/90 border-rose-400/55 text-rose-200 hover:bg-rose-950/70'
          }">
            ${isConfirm ? `CONFIRM +${dustVal} DUST?` : `CRUSH +${dustVal} DUST`}
          </button>
        </div>
      `;
    }).join('');
  }

  function renderMintWalletBar() {
    const dustEl = getEl('pitMintDustValue');
    const binderEl = getEl('pitMintBinderCount');
    const costBadge = getEl('pitMintRollCostBadge');
    const warnEl = getEl('pitCoffeeDustWarn');
    const startBtn = getEl('pitCoffeeStartBtn');
    const skipBtn = getEl('pitCoffeeSkipRollBtn');
    const cancelBtn = getEl('pitCoffeeCancelBtn');
    const skipHint = getEl('pitCoffeeSkipHint');
    const remintBtn = getEl('pitMintRemintBtn');
    const remintHint = getEl('pitMintRemintHint');

    const dustHave = Math.max(0, Math.round(vault.cardDust || 0));
    const isFull = vault.cards.length >= PIT_BINDER_CAP;
    const activeCost = mintPhase === 'reveal'
      ? getRemintDustCost(getSnapshotMintCount(pendingMintSnapshot), getSnapshotBaseTierDust(pendingMintSnapshot))
      : mintRollCost;
    const activeTier = mintPhase === 'reveal'
      ? getSnapshotMintCount(pendingMintSnapshot)
      : mintDifficultyTier;
    const diffProf = getCoffeeDifficultyProfile(activeTier);

    if (dustEl) dustEl.textContent = String(dustHave);
    if (binderEl) {
      binderEl.textContent = `${vault.cards.length}/${PIT_BINDER_CAP}`;
      binderEl.className = isFull ? 'text-rose-300 font-black' : '';
    }
    if (costBadge) {
      if (mintPhase !== 'reveal' && paidDustForCurrentRoll && mintRollCost > 0) {
        costBadge.textContent = `PAID ${mintRollCost} DUST • ${diffProf.label}`;
        costBadge.className = 'font-arcade text-[8.5px] font-black px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/70 text-amber-200 tracking-wider';
      } else if (activeCost <= 0) {
        costBadge.textContent = '1ST MINT • FREE';
        costBadge.className = 'font-arcade text-[8.5px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/70 text-emerald-200 tracking-wider';
      } else {
        costBadge.textContent = `RE-MINT #${activeTier + 1} • ${activeCost} DUST`;
        costBadge.className = 'font-arcade text-[8.5px] font-black px-2 py-0.5 rounded-full bg-rose-500/25 border border-rose-400/75 text-rose-200 tracking-wider';
      }
    }

    if (mintPhase === 'coffee') {
      const needsDust = !paidDustForCurrentRoll && mintRollCost > 0 && dustHave < mintRollCost;
      const showCancel = mintRollCost > 0 && !paidDustForCurrentRoll && !coffeeRunning && !skipRollTimer;
      if (cancelBtn) cancelBtn.classList.toggle('hidden', !showCancel);

      if (warnEl) {
        if (isFull) {
          warnEl.classList.remove('hidden');
          warnEl.textContent = `BINDER FULL (${PIT_BINDER_CAP}/${PIT_BINDER_CAP}) • CONVERT A CARD TO DUST ABOVE TO FREE A SLOT!`;
        } else if (needsDust) {
          warnEl.classList.remove('hidden');
          warnEl.textContent = `NEED ${mintRollCost} CARD DUST (HAVE ${dustHave}) • CONVERT EXISTING BINDER CARDS ABOVE FOR DUST!`;
        } else {
          warnEl.classList.add('hidden');
          warnEl.textContent = '';
        }
      }

      if (startBtn && !coffeeRunning && !skipRollTimer) {
        startBtn.disabled = false;
        startBtn.textContent = mintRollCost > 0 && !paidDustForCurrentRoll
          ? `☕ PAY ${mintRollCost} DUST • START (${diffProf.durationSec}s)`
          : `☕ START BALANCE CHALLENGE (${diffProf.durationSec}s)`;
      }
      if (skipBtn && !coffeeRunning && !skipRollTimer) {
        skipBtn.disabled = false;
        skipBtn.textContent = mintRollCost > 0 && !paidDustForCurrentRoll
          ? `🎲 PAY ${mintRollCost} DUST • SKIP ROLL`
          : '🎲 SKIP & ROLL GRADE';
      }
      if (skipHint) {
        skipHint.textContent = mintDifficultyTier > 0
          ? `${diffProf.label}: narrower gold zone, ${diffProf.gusts.length} stronger shockwaves, and harsher Skip & Roll odds!`
          : 'Playing the balance game earns higher Trophy Weight much more reliably than Skip & Roll.';
      }
    }

    if (mintPhase === 'reveal' && remintBtn) {
      const nextCount = getSnapshotMintCount(pendingMintSnapshot);
      const nextCost = getRemintDustCost(nextCount, getSnapshotBaseTierDust(pendingMintSnapshot));
      const nextProf = getCoffeeDifficultyProfile(nextCount);
      const canAfford = !isFull && dustHave >= nextCost;
      remintBtn.textContent = isFull
        ? `♻ BINDER FULL (${PIT_BINDER_CAP}/${PIT_BINDER_CAP}) • CONVERT CARDS TO RE-MINT`
        : (canAfford
            ? `★ RE-MINT THIS BUILD (${nextCost} DUST • ${nextProf.label})`
            : `♻ NEED ${nextCost} DUST TO RE-MINT (HAVE ${dustHave}) • SCRAP CARDS`);
      remintBtn.className = canAfford
        ? 'w-full mb-2 py-2.5 px-4 rounded-xl font-arcade text-[10.5px] font-black tracking-wider bg-rose-600/85 hover:bg-rose-500 border border-amber-300/80 text-amber-100 shadow-[0_0_16px_rgba(244,63,94,0.35)] transition cursor-pointer'
        : 'w-full mb-2 py-2.5 px-4 rounded-xl font-arcade text-[10px] font-black tracking-wider bg-slate-900/90 hover:bg-slate-800 border border-amber-400/60 text-amber-200 transition cursor-pointer';
      if (remintHint) {
        remintHint.textContent = `Minted ${nextCount}× from this sortie • Next roll: ${nextCost} Dust, ${nextProf.durationSec}s run, ${nextProf.gusts.length} shockwaves (narrower gold zone).`;
      }
    }

    renderMintCrushDrawer();
  }

  function commitDustForCurrentRoll() {
    if (paidDustForCurrentRoll) return { ok: true };
    if (vault.cards.length >= PIT_BINDER_CAP) {
      mintCrushDrawerOpen = true;
      mintCrushFeedbackMsg = 'FREE 1 SLOT FIRST';
      renderMintWalletBar();
      return { ok: false, reason: 'binder_full' };
    }
    if (mintRollCost > 0) {
      const dustHave = Math.max(0, Math.round(vault.cardDust || 0));
      if (dustHave < mintRollCost) {
        mintCrushDrawerOpen = true;
        mintCrushFeedbackMsg = `NEED +${mintRollCost - dustHave} DUST`;
        renderMintWalletBar();
        return { ok: false, reason: 'insufficient_dust' };
      }
      vault.cardDust = dustHave - mintRollCost;
      paidDustForCurrentRoll = true;
      mintCrushDrawerOpen = false;
      mintCrushConfirmId = null;
      mintCrushFeedbackMsg = '';
      persist();
      renderAll();
      renderMintWalletBar();
      return { ok: true };
    }
    paidDustForCurrentRoll = true;
    renderMintWalletBar();
    return { ok: true };
  }

  function setMintPhaseUi(phase) {
    mintPhase = phase;
    const stepCoffee = getEl('pitMintStepCoffee');
    const stepCust = getEl('pitMintStepCustomize');
    const stepRev = getEl('pitMintStepReveal');
    const badge = getEl('pitMintPhaseBadge');
    const headline = getEl('pitMintHeadline');
    const sub = getEl('pitMintSubtitle');

    if (stepCoffee) stepCoffee.classList.toggle('hidden', phase !== 'coffee');
    if (stepCust) stepCust.classList.toggle('hidden', phase !== 'customize');
    if (stepRev) stepRev.classList.toggle('hidden', phase !== 'reveal');

    if (phase === 'coffee') {
      const prof = getCoffeeDifficultyProfile(mintDifficultyTier);
      if (badge) {
        badge.textContent = mintDifficultyTier > 0
          ? `⚡ RE-MINT #${mintDifficultyTier + 1} • ${prof.label} • PHASE 1/3 ⚡`
          : '★ TOWER BUZZ VICTORY • PHASE 1/3: AIR BOSS COFFEE BALANCE ★';
      }
      if (headline) {
        headline.textContent = mintDifficultyTier > 0
          ? 'HOLD STEADY THROUGH HEAVY TURBULENCE'
          : 'KEEP THE AIR BOSS COFFEE UPRIGHT';
      }
      if (sub) {
        sub.textContent = mintDifficultyTier > 0
          ? `${prof.label}: tighter bullseye, ${prof.gusts.length} stronger shockwaves, and ${prof.durationSec}s balance test.`
          : 'Hold A/D, Arrow Keys, or Left/Right buttons to ride out the sonic shockwaves for a higher Trophy Mint Grade.';
      }
    } else if (phase === 'customize') {
      if (badge) badge.textContent = '★ PHASE 2/3: CUSTOMIZE YOUR TROPHY CARD ★';
      if (headline) headline.textContent = 'DIAL IN YOUR CALLSIGN EDITION';
      if (sub) sub.textContent = 'Pick your pilot portrait, foil finish, and motto, or hit Randomize before stamping.';
    } else {
      if (badge) badge.textContent = '✦ PHASE 3/3: TROPHY CARD SEALED & STAMPED ✦';
      if (headline) headline.textContent = 'FRESHLY MINTED TROPHY!';
      if (sub) sub.textContent = 'Permanently stamped with your provenance seal and loaded with Trophy Weight for The Pit.';
    }
    renderMintWalletBar();
  }

  function updateCoffeeHud(perfectionPct, projectedGrade) {
    const meta = getMintGradeMeta(projectedGrade);
    const badge = getEl('pitMintLiveGradeBadge');
    const pctEl = getEl('pitMintLivePct');
    const spillEl = getEl('pitMintSpillCount');
    if (badge) {
      badge.textContent = `${meta.shortLabel} • ${meta.label}`;
      badge.style.color = meta.color;
      badge.style.borderColor = meta.color;
    }
    if (pctEl) pctEl.textContent = `${Math.round(perfectionPct)}%`;
    if (spillEl && coffeeState) spillEl.textContent = `SPILLS: ${coffeeState.spills}`;
  }

  function renderCoffeeFrame() {
    const canvas = getEl('pitMintCoffeeCanvas');
    if (!canvas || !coffeeState) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawCoffeeBalanceCanvas(ctx, canvas.width, canvas.height, coffeeState);
  }

  function startCoffeeBalanceRun() {
    if (coffeeRunning || mintPhase !== 'coffee') return;
    const commit = commitDustForCurrentRoll();
    if (!commit.ok) {
      if (audio && audio.ricochet) audio.ricochet();
      return;
    }
    if (skipRollTimer) { clearInterval(skipRollTimer); skipRollTimer = null; }
    coffeeState = createCoffeeBalanceState(mintDifficultyTier);
    coffeeRunning = true;
    coffeeLastTs = performance.now();
    const startBtn = getEl('pitCoffeeStartBtn');
    const skipBtn = getEl('pitCoffeeSkipRollBtn');
    const cancelBtn = getEl('pitCoffeeCancelBtn');
    if (startBtn) {
      startBtn.disabled = true;
      startBtn.textContent = mintDifficultyTier > 0
        ? `☕ RIDING ${coffeeState.difficultyLabel}...`
        : '☕ BALANCING THROUGH TOWER SHOCKWAVE...';
    }
    if (skipBtn) skipBtn.disabled = false;
    if (cancelBtn) cancelBtn.classList.add('hidden');
    if (audio && audio.armed) audio.armed();

    const tick = (now) => {
      if (!coffeeRunning || mintPhase !== 'coffee') return;
      const dt = Math.min(0.05, Math.max(0.001, (now - coffeeLastTs) / 1000));
      coffeeLastTs = now;
      const steer = coffeePointerActive
        ? coffeePointerSteer
        : ((coffeeInputRight ? 1 : 0) - (coffeeInputLeft ? 1 : 0));
      const res = stepCoffeeBalance(coffeeState, dt, steer);
      renderCoffeeFrame();
      updateCoffeeHud(res.perfectionPct, res.projectedGrade);
      if (res.spilledNow && audio && audio.ricochet) audio.ricochet();
      if (res.gustStarted && audio && audio.bossPhaseHorn) audio.bossPhaseHorn();

      if (res.done) {
        coffeeRunning = false;
        coffeeRafId = 0;
        mintGradeLocked = res.projectedGrade;
        mintMethodLocked = 'coffee_balance';
        if (audio && audio.streakFull) audio.streakFull();
        enterCustomizePhase();
        return;
      }
      coffeeRafId = requestAnimationFrame(tick);
    };
    coffeeRafId = requestAnimationFrame(tick);
  }

  function runSkipAndRollGrade() {
    if (mintPhase !== 'coffee' || skipRollTimer) return;
    const commit = commitDustForCurrentRoll();
    if (!commit.ok) {
      if (audio && audio.ricochet) audio.ricochet();
      return;
    }
    stopMintAnimations();
    const targetGrade = rollSkipMintGrade(Math.random, mintDifficultyTier);
    const startBtn = getEl('pitCoffeeStartBtn');
    const skipBtn = getEl('pitCoffeeSkipRollBtn');
    const cancelBtn = getEl('pitCoffeeCancelBtn');
    if (startBtn) startBtn.disabled = true;
    if (cancelBtn) cancelBtn.classList.add('hidden');
    if (skipBtn) {
      skipBtn.disabled = true;
      skipBtn.textContent = '🎲 ROLLING MINT GRADE...';
    }
    let ticks = 0;
    const totalTicks = 10;
    skipRollTimer = setInterval(() => {
      ticks++;
      const showG = ticks < totalTicks ? (ticks % 6) : targetGrade;
      const meta = getMintGradeMeta(showG);
      updateCoffeeHud(showG * 18 + 5, showG);
      if (audio && audio.click) audio.click();
      if (ticks >= totalTicks) {
        clearInterval(skipRollTimer);
        skipRollTimer = null;
        mintGradeLocked = targetGrade;
        mintMethodLocked = 'skip_roll';
        if (skipBtn) skipBtn.textContent = `🎲 ROLLED ${meta.shortLabel}!`;
        setTimeout(() => {
          if (mintPhase === 'coffee') enterCustomizePhase();
        }, 380);
      }
    }, 60);
  }

  function renderMintCustomizerControls() {
    const pGrid = getEl('pitMintPortraitGrid');
    if (pGrid) {
      pGrid.innerHTML = MINT_PORTRAIT_CHOICES.map((p) => {
        const active = mintCustom.portraitAsset === p.asset;
        return `
          <button type="button" data-mint-portrait="${escapeHtml(p.asset)}" class="p-1 rounded-lg border transition cursor-pointer flex flex-col items-center gap-0.5 ${
            active
              ? 'bg-amber-400/20 border-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.28)]'
              : 'bg-slate-900/90 border-slate-700 hover:border-sky-400/70'
          }">
            <img src="${escapeHtml(p.asset)}" alt="${escapeHtml(p.label)}" class="w-9 h-9 rounded object-cover" />
            <span class="font-arcade text-[6.5px] font-black leading-tight truncate max-w-full ${active ? 'text-amber-200' : 'text-slate-400'}">${escapeHtml(p.label)}</span>
          </button>
        `;
      }).join('');
    }

    const fGrid = getEl('pitMintFinishGrid');
    if (fGrid) {
      fGrid.innerHTML = MINT_FINISH_CHOICES.map((f) => {
        const active = mintCustom.mintFinish === f.id;
        return `
          <button type="button" data-mint-finish="${escapeHtml(f.id)}" class="px-2 py-1 rounded-md font-arcade text-[7.5px] font-black border transition cursor-pointer inline-flex items-center gap-1 ${
            active
              ? 'bg-amber-400/20 border-amber-300 text-amber-200'
              : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:text-slate-200'
          }">
            <span class="w-2 h-2 rounded-full" style="background:${f.swatch}"></span>
            <span>${escapeHtml(f.label)}</span>
          </button>
        `;
      }).join('');
    }

    const mGrid = getEl('pitMintMottoGrid');
    if (mGrid) {
      mGrid.innerHTML = MINT_MOTTO_CHOICES.map((m) => {
        const active = mintCustom.mintMotto === m;
        return `
          <button type="button" data-mint-motto="${escapeHtml(m)}" class="px-1.5 py-0.5 rounded font-arcade text-[7px] font-bold border transition cursor-pointer ${
            active
              ? 'bg-sky-500/25 border-sky-300 text-sky-200'
              : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:text-slate-200'
          }">${escapeHtml(m)}</button>
        `;
      }).join('');
    }
  }

  function buildCurrentMintCard() {
    const input = getEl('pitMintNameInput');
    const customPilot = pilotSession && pilotSession.pilot ? pilotSession.pilot : null;
    return mintCardFromSortieSnapshot(pendingMintSnapshot, input ? input.value : '', customPilot, {
      mintGrade: mintGradeLocked,
      mintMethod: mintMethodLocked,
      mintFinish: mintCustom.mintFinish,
      mintMotto: mintCustom.mintMotto,
      portraitAsset: mintCustom.portraitAsset
    });
  }

  function renderMintPreview() {
    if (!pendingMintSnapshot) return;
    const wrap = getEl('pitMintCardPreview');
    const btn = getEl('pitConfirmMintBtn');
    const status = getEl('pitMintStatusText');
    const gradeLbl = getEl('pitMintLockedGradeLabel');
    const stampPrev = getEl('pitMintStampPreview');
    const previewCard = buildCurrentMintCard();
    const trophy = computeTrophyMintBonus(previewCard);
    const meta = getMintGradeMeta(trophy.grade);

    if (gradeLbl) {
      gradeLbl.textContent = `${meta.shortLabel} • ${meta.label} (+${trophy.bonusPct}% PIT WEIGHT${trophy.bonusFlares ? ' • +1 FLARE' : ''})`;
      gradeLbl.style.color = meta.color;
    }
    if (stampPrev) {
      stampPrev.textContent = `MINTED BY ${previewCard.mintedBy}`;
      stampPrev.className = `font-arcade text-[10px] font-black ${previewCard.mintedByVerified ? 'text-amber-300' : 'text-slate-300'}`;
    }
    if (wrap) {
      wrap.innerHTML = renderPitTradingCardHtml(previewCard, { isActive: false, compact: false, showActions: false, showInspect: false });
    }
    const isFull = vault.cards.length >= PIT_BINDER_CAP;
    if (btn) {
      btn.disabled = hasMintedCurrentSnapshot || isFull;
      btn.textContent = hasMintedCurrentSnapshot
        ? '✓ STAMPED & MINTED'
        : (isFull ? `BINDER FULL (${PIT_BINDER_CAP}/${PIT_BINDER_CAP}) • SCRAP ABOVE` : '★ STAMP & MINT TROPHY CARD');
    }
    if (status) {
      status.textContent = isFull
        ? `Your ${PIT_BINDER_CAP}-card binder is full. Use CONVERT CARDS TO DUST above to free a slot.`
        : `Binder Space: ${vault.cards.length} / ${PIT_BINDER_CAP} slots used • Method: ${mintMethodLocked === 'skip_roll' ? 'SKIP & ROLL' : 'AIR BOSS COFFEE BALANCE'}`;
    }
    renderMintWalletBar();
  }

  function enterCustomizePhase() {
    stopMintAnimations();
    setMintPhaseUi('customize');
    renderMintCustomizerControls();
    renderMintPreview();
  }

  function syncMintRevealEquipBtn() {
    const btn = getEl('pitMintEquipBtn');
    if (!btn) return;
    const stillExists = Boolean(lastMintedCardId && vault.cards.some((c) => c.id === lastMintedCardId));
    const isActive = stillExists && vault.activeCardId === lastMintedCardId;
    btn.classList.toggle('hidden', !stillExists);
    btn.disabled = isActive;
    if (isActive) {
      btn.textContent = '✓ ACTIVE STAKED PIT CARD';
      btn.className = 'w-full mb-2 py-2.5 px-4 rounded-xl font-arcade text-[10.5px] font-black tracking-wider bg-emerald-500/30 border border-emerald-400 text-emerald-100 cursor-default';
    } else {
      btn.textContent = '★ SET AS ACTIVE PIT CARD';
      btn.className = 'w-full mb-2 py-2.5 px-4 rounded-xl font-arcade text-[10.5px] font-black tracking-wider bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/80 text-emerald-200 transition cursor-pointer';
    }
  }

  function finalizeAndLaunchEpicReveal() {
    if (!pendingMintSnapshot || hasMintedCurrentSnapshot) return;
    if (vault.cards.length >= PIT_BINDER_CAP) {
      mintCrushDrawerOpen = true;
      renderMintPreview();
      return;
    }
    const card = buildCurrentMintCard();
    const res = addCardToPitVault(vault, card, { source: 'mint' });
    if (!res.ok) {
      renderMintPreview();
      return;
    }
    hasMintedCurrentSnapshot = true;
    lastMintedCardId = card.id;
    pendingMintSnapshot._mintedCount = getSnapshotMintCount(pendingMintSnapshot) + 1;
    persist();
    renderAll();
    if (typeof onMintCountChanged === 'function') {
      onMintCountChanged(pendingMintSnapshot);
    }

    // Launch Phase 3: 3D Card-Back-to-Front Flip Reveal + Confetti Vortex + Permanent Minter Stamp Spotlight!
    stopMintAnimations();
    setMintPhaseUi('reveal');
    syncMintRevealEquipBtn();
    if (audio && audio.cardMint) audio.cardMint();
    if (audio && audio.streakFull) audio.streakFull();

    const trophy = computeTrophyMintBonus(card);
    const meta = getMintGradeMeta(trophy.grade);
    const slot = getEl('pitMintRevealCardSlot');
    const callout = getEl('pitMintRevealStampCallout');
    const summary = getEl('pitMintRevealBonusSummary');

    if (slot) {
      slot.innerHTML = `<div id="pitMintRevealCard">${renderFlipRevealCardHtml(card, { isActive: false, compact: false, showActions: false, showInspect: false, spotlightStamp: true, isMint: true })}</div>`;
    }
    if (callout) {
      callout.classList.add('opacity-0');
      callout.classList.remove('opacity-100');
      callout.textContent = card.mintedByVerified
        ? `★ PERMANENTLY STAMPED BY ${card.mintedBy} ★`
        : '✦ PERMANENTLY STAMPED AS ANONYMOUS MINTER ✦';
    }
    if (summary) {
      const extras = [
        `+${trophy.bonusPct}% PIT COMBAT WEIGHT`,
        trophy.bonusFlares ? '+1 BONUS FLARE' : null,
        trophy.trophyPerk ? trophy.trophyPerk.label : null
      ].filter(Boolean).join(' • ');
      summary.textContent = `${meta.shortLabel} TROPHY BONUSES: ${extras}`;
    }

    const canvas = getEl('pitMintRevealFxCanvas');
    revealFxState = createMintRevealFxState(meta.color);
    revealLastTs = performance.now();
    const tickReveal = (now) => {
      if (mintPhase !== 'reveal' || !revealFxState) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - revealLastTs) / 1000));
      revealLastTs = now;
      const step = stepMintRevealFx(revealFxState, dt);
      if (step.stampImpactNow) {
        if (audio && audio.glintDetonate) audio.glintDetonate(0, 0);
        if (callout) {
          callout.classList.remove('opacity-0');
          callout.classList.add('opacity-100');
        }
      }
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) drawMintRevealFxCanvas(ctx, canvas.width, canvas.height, revealFxState);
      }
      revealRafId = requestAnimationFrame(tickReveal);
    };
    revealRafId = requestAnimationFrame(tickReveal);
  }

  function openMintModal(snapshot) {
    if (!snapshot) return;
    stopMintAnimations();
    pendingMintSnapshot = snapshot;
    const prevCount = getSnapshotMintCount(snapshot);
    mintDifficultyTier = prevCount;
    mintRollCost = getRemintDustCost(prevCount, getSnapshotBaseTierDust(snapshot));
    paidDustForCurrentRoll = false;
    hasMintedCurrentSnapshot = false;
    mintCrushDrawerOpen = false;
    mintCrushConfirmId = null;
    mintCrushFeedbackMsg = '';
    mintGradeLocked = 1;
    mintMethodLocked = 'coffee_balance';
    const loggedCallsign = (pilotSession && pilotSession.pilot && pilotSession.pilot.callsign) || '';
    const customPilot = pilotSession && pilotSession.pilot ? pilotSession.pilot : null;
    mintCustom = {
      portraitAsset: (customPilot && customPilot.portraitAsset) || MINT_PORTRAIT_CHOICES[0].asset,
      mintFinish: 'standard',
      mintMotto: MINT_MOTTO_CHOICES[0]
    };

    const input = getEl('pitMintNameInput');
    if (input) {
      const acShort = (snapshot.aircraftName || 'F-14A').split(' ')[0];
      const tag = loggedCallsign || snapshot.pilotCallsign || 'COWBOY';
      input.value = prevCount > 0 ? `${tag} ${acShort} #${prevCount + 1}`.slice(0, 28) : `${tag} ${acShort}`;
    }

    coffeeState = createCoffeeBalanceState(mintDifficultyTier);
    setMintPhaseUi('coffee');
    updateCoffeeHud(75, 2);
    const ov = getEl('pitMintOverlay');
    if (ov) {
      ov.classList.remove('hidden');
      ov.classList.add('flex');
    }
    renderCoffeeFrame();
    window.addEventListener('keydown', onMintKeyDown);
    window.addEventListener('keyup', onMintKeyUp);
  }

  function closeMintModal() {
    stopMintAnimations();
    window.removeEventListener('keydown', onMintKeyDown);
    window.removeEventListener('keyup', onMintKeyUp);
    const ov = getEl('pitMintOverlay');
    if (ov) {
      ov.classList.add('hidden');
      ov.classList.remove('flex');
    }
    if (pendingMintSnapshot && typeof onMintCountChanged === 'function') {
      onMintCountChanged(pendingMintSnapshot);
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

    const stepActiveCard = (delta) => {
      if (vault.cards.length <= 1) return;
      const next = cycleActivePitCard(vault, delta);
      if (!next) return;
      confirmCrushId = null;
      persist();
      if (audio && audio.click) audio.click();
      renderAll();
    };
    getEl('pitBinderPrevCardBtn')?.addEventListener('click', () => stepActiveCard(-1));
    getEl('pitBinderNextCardBtn')?.addEventListener('click', () => stepActiveCard(1));
    getEl('pitArenaPrevCardBtn')?.addEventListener('click', () => stepActiveCard(-1));
    getEl('pitArenaNextCardBtn')?.addEventListener('click', () => stepActiveCard(1));
    getEl('pitArenaCardSelect')?.addEventListener('change', (ev) => {
      const cardId = ev.target && ev.target.value;
      if (!cardId || !selectActivePitCard(vault, cardId)) return;
      confirmCrushId = null;
      persist();
      if (audio && audio.click) audio.click();
      renderAll();
    });

    const hubOv = getEl('pitHubOverlay');
    if (hubOv) {
      hubOv.addEventListener('click', (ev) => {
        const btn = ev.target.closest('button[data-pit-action]');
        if (btn) {
          const action = btn.dataset.pitAction;
          const cardId = btn.dataset.cardId;
          if (action === 'inspect') {
            inspectCard(cardId);
          } else if (action === 'select') {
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
          return;
        }
        if (ev.target.closest('button, select, input, a')) return;
        const cardEl = ev.target.closest('[data-pit-select-card]');
        if (!cardEl) return;
        const cardId = cardEl.dataset.pitSelectCard;
        if (!cardId || cardId === vault.activeCardId) return;
        if (selectActivePitCard(vault, cardId)) {
          confirmCrushId = null;
          persist();
          if (audio && audio.click) audio.click();
          renderAll();
        }
      });
    }

    // ---- Card Inspect & 180-Degree 3D Flip Lightbox Bindings ----
    const inspectModal = getEl('pitCardInspectModal');
    if (inspectModal) {
      inspectModal.addEventListener('click', (ev) => {
        if (ev.target === inspectModal) {
          if (audio && audio.click) audio.click();
          closeInspectModal();
          return;
        }
        const actBtn = ev.target.closest('button[data-inspect-action]');
        if (actBtn) {
          const act = actBtn.dataset.inspectAction;
          const cid = actBtn.dataset.cardId;
          if (act === 'select' && selectActivePitCard(vault, cid)) {
            confirmCrushId = null;
            persist();
            if (audio && audio.click) audio.click();
            renderAll();
            const card = findCardById(cid);
            if (card) renderInspectModal(card);
          } else if (act === 'fav') {
            toggleFavoritePitCard(vault, cid);
            persist();
            if (audio && audio.click) audio.click();
            renderBinderTab();
            const card = findCardById(cid);
            if (card) renderInspectModal(card);
          }
          return;
        }
        if (ev.target.closest('#pitInspectFlipper') && !ev.target.closest('button')) {
          flipInspectCard();
        }
      });
    }
    getEl('pitInspectFlipBtn')?.addEventListener('click', () => flipInspectCard());
    getEl('pitInspectFlipTopBtn')?.addEventListener('click', () => flipInspectCard());
    getEl('pitInspectCloseBtn')?.addEventListener('click', () => {
      if (audio && audio.click) audio.click();
      closeInspectModal();
    });
    window.addEventListener('keydown', (ev) => {
      if (ev.code === 'Escape' && inspectedCardId) {
        closeInspectModal();
      }
    });

    // ---- Delegated Live Pointer-Tracked 3D Tilt & Foil Shimmer ----
    const resetTiltCard = (el) => {
      if (!el) return;
      el.classList.remove('is-tilting');
      el.style.setProperty('--card-rx', '0deg');
      el.style.setProperty('--card-ry', '0deg');
      el.style.setProperty('--foil-x', '50%');
      el.style.setProperty('--foil-y', '50%');
      el.style.setProperty('--glare-op', '0');
    };
    const bindTiltContainer = (container) => {
      if (!container) return;
      let activeTiltEl = null;
      container.addEventListener('pointermove', (ev) => {
        const target = ev.target && ev.target.closest ? ev.target.closest('[data-pit-tilt-card]') : null;
        if (activeTiltEl && activeTiltEl !== target) {
          resetTiltCard(activeTiltEl);
        }
        activeTiltEl = target;
        if (!target) return;
        const rect = target.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = Math.max(-0.5, Math.min(0.5, (ev.clientX - rect.left) / rect.width - 0.5));
        const ny = Math.max(-0.5, Math.min(0.5, (ev.clientY - rect.top) / rect.height - 0.5));
        const maxTilt = target.dataset.pitTiltCard === 'inspect' ? 16 : 11;
        target.classList.add('is-tilting');
        target.style.setProperty('--card-rx', `${(-ny * maxTilt).toFixed(2)}deg`);
        target.style.setProperty('--card-ry', `${(nx * maxTilt).toFixed(2)}deg`);
        target.style.setProperty('--foil-x', `${((nx + 0.5) * 100).toFixed(1)}%`);
        target.style.setProperty('--foil-y', `${((ny + 0.5) * 100).toFixed(1)}%`);
        target.style.setProperty('--glare-op', '0.92');
      });
      container.addEventListener('pointerleave', () => {
        if (activeTiltEl) {
          resetTiltCard(activeTiltEl);
          activeTiltEl = null;
        }
      });
    };
    bindTiltContainer(hubOv);
    bindTiltContainer(inspectModal);
    bindTiltContainer(getEl('pitMintOverlay'));
    bindTiltContainer(getEl('pitPostMatchOverlay'));

    const spinBtn = getEl('pitForgeSpinBtn');
    if (spinBtn) spinBtn.addEventListener('click', () => runDustForgeSpin());

    let selectedModeId = 'ffa_4';
    const arenaCtrl = createPitArenaController({
      getVault: () => vault,
      saveVault: (v) => { vault = v; persist(); },
      audio,
      onReturnToHub: () => openPitHub('binder'),
      onRematchRoom: (room) => launchOnlineWsRoom(room.serverUrl, room.roomCode, room.modeId)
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
        const qpMode = params.get('pitMode');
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
        if (qpMode && getPitModeConfig(qpMode).id === qpMode) {
          selectedModeId = qpMode;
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
      const rawMode = modeOverride || selectedModeId;
      // Keep live online testing focused on 2 to 4 players (1V1 Duel or 4-Jet Scramble)
      const modeId = (rawMode === 'duel_1v1' || rawMode === 'ffa_4') ? rawMode : 'ffa_4';
      const baseCard = getActiveDuelCard(vault);
      const customCallsign = pilotSession && pilotSession.pilot && pilotSession.pilot.callsign;
      const localCard = customCallsign ? { ...baseCard, callsign: customCallsign } : baseCard;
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

    // Phase 1: Air Boss Coffee Cup Balance Controls (Buttons + Canvas Pointer Tilt + Skip & Roll)
    getEl('pitCoffeeStartBtn')?.addEventListener('click', () => {
      if (audio && audio.click) audio.click();
      startCoffeeBalanceRun();
    });
    getEl('pitCoffeeSkipRollBtn')?.addEventListener('click', () => {
      if (audio && audio.click) audio.click();
      runSkipAndRollGrade();
    });
    const bindHoldBtn = (id, side) => {
      const btn = getEl(id);
      if (!btn) return;
      const onDown = (e) => {
        e.preventDefault();
        if (!coffeeRunning && mintPhase === 'coffee') startCoffeeBalanceRun();
        if (side < 0) coffeeInputLeft = true; else coffeeInputRight = true;
      };
      const onUp = () => {
        if (side < 0) coffeeInputLeft = false; else coffeeInputRight = false;
      };
      btn.addEventListener('pointerdown', onDown);
      btn.addEventListener('pointerup', onUp);
      btn.addEventListener('pointerleave', onUp);
      btn.addEventListener('pointercancel', onUp);
    };
    bindHoldBtn('pitCoffeeLeftBtn', -1);
    bindHoldBtn('pitCoffeeRightBtn', 1);

    const coffeeCanvas = getEl('pitMintCoffeeCanvas');
    if (coffeeCanvas) {
      const updateCanvasTilt = (e) => {
        const rect = coffeeCanvas.getBoundingClientRect();
        if (!rect.width) return;
        const norm = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        coffeePointerSteer = Math.max(-1, Math.min(1, norm * 1.45));
      };
      coffeeCanvas.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!coffeeRunning && mintPhase === 'coffee') startCoffeeBalanceRun();
        coffeePointerActive = true;
        updateCanvasTilt(e);
      });
      coffeeCanvas.addEventListener('pointermove', (e) => {
        if (!coffeePointerActive) return;
        updateCanvasTilt(e);
      });
      const stopTilt = () => { coffeePointerActive = false; coffeePointerSteer = 0; };
      coffeeCanvas.addEventListener('pointerup', stopTilt);
      coffeeCanvas.addEventListener('pointerleave', stopTilt);
      coffeeCanvas.addEventListener('pointercancel', stopTilt);
    }

    // Phase 2: Card Customizer (Portrait, Foil Finish, Motto, Randomize, Skip & Random Mint)
    getEl('pitMintPortraitGrid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mint-portrait]');
      if (!btn) return;
      if (audio && audio.click) audio.click();
      mintCustom.portraitAsset = btn.getAttribute('data-mint-portrait') || MINT_PORTRAIT_CHOICES[0].asset;
      renderMintCustomizerControls();
      renderMintPreview();
    });
    getEl('pitMintFinishGrid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mint-finish]');
      if (!btn) return;
      if (audio && audio.click) audio.click();
      mintCustom.mintFinish = btn.getAttribute('data-mint-finish') || 'standard';
      renderMintCustomizerControls();
      renderMintPreview();
    });
    getEl('pitMintMottoGrid')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mint-motto]');
      if (!btn) return;
      if (audio && audio.click) audio.click();
      mintCustom.mintMotto = btn.getAttribute('data-mint-motto') || '';
      renderMintCustomizerControls();
      renderMintPreview();
    });

    const applyRandomLook = () => {
      const loggedCallsign = (pilotSession && pilotSession.pilot && pilotSession.pilot.callsign) || '';
      const rnd = randomizeMintCustomization(pendingMintSnapshot || {}, loggedCallsign);
      mintCustom.portraitAsset = rnd.portraitAsset;
      mintCustom.mintFinish = rnd.mintFinish;
      mintCustom.mintMotto = rnd.mintMotto;
      if (mintInput) mintInput.value = rnd.title;
      renderMintCustomizerControls();
      renderMintPreview();
    };
    getEl('pitMintRandomizeBtn')?.addEventListener('click', () => {
      if (audio && audio.click) audio.click();
      applyRandomLook();
    });
    getEl('pitMintSkipRandomBtn')?.addEventListener('click', () => {
      if (audio && audio.click) audio.click();
      applyRandomLook();
      finalizeAndLaunchEpicReveal();
    });

    const mintCloseBtn = getEl('pitMintCloseBtn');
    if (mintCloseBtn) mintCloseBtn.addEventListener('click', () => { if (audio && audio.click) audio.click(); closeMintModal(); });

    const coffeeCancelBtn = getEl('pitCoffeeCancelBtn');
    if (coffeeCancelBtn) {
      coffeeCancelBtn.addEventListener('click', () => {
        if (coffeeRunning || skipRollTimer || paidDustForCurrentRoll) return;
        if (audio && audio.click) audio.click();
        closeMintModal();
      });
    }

    const crushToggleBtn = getEl('pitMintCrushToggleBtn');
    if (crushToggleBtn) {
      crushToggleBtn.addEventListener('click', () => {
        if (audio && audio.click) audio.click();
        mintCrushDrawerOpen = !mintCrushDrawerOpen;
        mintCrushConfirmId = null;
        if (!mintCrushDrawerOpen) mintCrushFeedbackMsg = '';
        renderMintWalletBar();
      });
    }

    const crushList = getEl('pitMintCrushList');
    if (crushList) {
      crushList.addEventListener('click', (ev) => {
        const btn = ev.target.closest('button[data-mint-crush-id]');
        if (!btn) return;
        const cardId = btn.dataset.mintCrushId;
        if (!cardId) return;
        if (mintCrushConfirmId !== cardId) {
          mintCrushConfirmId = cardId;
          if (audio && audio.click) audio.click();
          renderMintCrushDrawer();
        } else {
          const res = crushCardInPitVault(vault, cardId);
          mintCrushConfirmId = null;
          if (res.ok) {
            mintCrushFeedbackMsg = `+${res.dustGained} DUST GAINED!`;
            persist();
            if (audio && audio.cardCrush) audio.cardCrush();
            renderAll();
            if (mintPhase === 'customize') renderMintPreview();
            else {
              renderMintWalletBar();
              if (mintPhase === 'reveal') syncMintRevealEquipBtn();
            }
          }
        }
      });
    }

    const mintRemintBtn = getEl('pitMintRemintBtn');
    if (mintRemintBtn) {
      mintRemintBtn.addEventListener('click', () => {
        if (!pendingMintSnapshot) return;
        const nextCount = getSnapshotMintCount(pendingMintSnapshot);
        const nextCost = getRemintDustCost(nextCount, getSnapshotBaseTierDust(pendingMintSnapshot));
        const dustHave = Math.max(0, Math.round(vault.cardDust || 0));
        if (vault.cards.length >= PIT_BINDER_CAP) {
          if (audio && audio.ricochet) audio.ricochet();
          mintCrushDrawerOpen = true;
          mintCrushFeedbackMsg = 'BINDER FULL • SCRAP 1 CARD';
          renderMintWalletBar();
          return;
        }
        if (dustHave < nextCost) {
          if (audio && audio.ricochet) audio.ricochet();
          mintCrushDrawerOpen = true;
          mintCrushFeedbackMsg = `NEED +${nextCost - dustHave} DUST`;
          renderMintWalletBar();
          return;
        }
        if (audio && audio.click) audio.click();
        openMintModal(pendingMintSnapshot);
      });
    }

    const mintConfirmBtn = getEl('pitConfirmMintBtn');
    if (mintConfirmBtn) {
      mintConfirmBtn.addEventListener('click', () => {
        finalizeAndLaunchEpicReveal();
      });
    }

    const mintEquipBtn = getEl('pitMintEquipBtn');
    if (mintEquipBtn) {
      mintEquipBtn.addEventListener('click', () => {
        if (!lastMintedCardId || !selectActivePitCard(vault, lastMintedCardId)) return;
        confirmCrushId = null;
        persist();
        if (audio && audio.click) audio.click();
        renderAll();
        syncMintRevealEquipBtn();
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

    // ---- Custom Pilot Account Modal (Create Pilot / Sign In / Cloud Binder Sync) ----
    const LAST_CALLSIGN_KEY = 'cc_pit_last_callsign';

    function setAuthError(msg) {
      const errBox = getEl('pitAuthErrorBox');
      if (!errBox) return;
      if (!msg) {
        errBox.classList.add('hidden');
        errBox.textContent = '';
      } else {
        errBox.classList.remove('hidden');
        errBox.textContent = msg;
      }
    }

    function syncAuthModalUi() {
      const regBtn = getEl('pitAuthTabRegister');
      const logBtn = getEl('pitAuthTabLogin');
      const subBtn = getEl('pitAuthSubmitBtn');
      const genRow = getEl('pitAuthGenRow');
      const activeCls = 'py-2 rounded-lg font-arcade text-[10px] font-black bg-emerald-500/25 border border-emerald-400 text-emerald-100 cursor-pointer';
      const idleCls = 'py-2 rounded-lg font-arcade text-[10px] font-bold bg-slate-900/90 border border-slate-700 text-slate-400 cursor-pointer';
      if (regBtn) regBtn.className = authMode === 'register' ? activeCls : idleCls;
      if (logBtn) logBtn.className = authMode === 'login' ? activeCls : idleCls;
      if (genRow) genRow.classList.toggle('hidden', authMode !== 'register');
      if (subBtn) {
        subBtn.textContent = authMode === 'register'
          ? '★ CREATE PILOT & SYNC BINDER'
          : '★ SIGN IN & LOAD BINDER';
      }
    }

    function updateAuthPreviewName() {
      const f = getEl('pitAuthFirstInput')?.value || '';
      const prev = getEl('pitAuthPreviewName');
      if (!prev) return;
      const clean = f.trim();
      prev.textContent = clean ? clean.toUpperCase() : 'NEW PILOT';
    }

    function openAuthModal(mode = null) {
      let remembered = '';
      try { remembered = (localStorage.getItem(LAST_CALLSIGN_KEY) || '').trim(); } catch (_) {}
      authMode = mode || (remembered ? 'login' : 'register');
      setAuthError('');
      syncAuthModalUi();
      const nameInput = getEl('pitAuthFirstInput');
      if (nameInput && remembered && !nameInput.value.trim()) {
        nameInput.value = remembered;
      }
      updateAuthPreviewName();
      const ov = getEl('pitAuthOverlay');
      if (ov) {
        ov.classList.remove('hidden');
        ov.classList.add('flex');
      }
      if (remembered && nameInput && nameInput.value.trim()) {
        getEl('pitAuthPassInput')?.focus();
      } else {
        nameInput?.focus();
      }
    }

    function closeAuthModal() {
      const ov = getEl('pitAuthOverlay');
      if (ov) {
        ov.classList.add('hidden');
        ov.classList.remove('flex');
      }
    }

    getEl('pitOpenAuthBtn')?.addEventListener('click', () => {
      if (audio && audio.click) audio.click();
      openAuthModal();
    });
    getEl('pitAuthCloseBtn')?.addEventListener('click', () => {
      if (audio && audio.click) audio.click();
      closeAuthModal();
    });
    getEl('pitAuthTabRegister')?.addEventListener('click', () => {
      authMode = 'register';
      setAuthError('');
      syncAuthModalUi();
    });
    getEl('pitAuthTabLogin')?.addEventListener('click', () => {
      authMode = 'login';
      setAuthError('');
      syncAuthModalUi();
    });
    getEl('pitAuthFirstInput')?.addEventListener('input', updateAuthPreviewName);
    getEl('pitAuthGenRow')?.addEventListener('click', (ev) => {
      const btn = ev.target.closest('button[data-callsign-style]');
      if (!btn) return;
      const inp = getEl('pitAuthFirstInput');
      if (!inp) return;
      if (audio && audio.click) audio.click();
      inp.value = generateRandomCallsign(btn.dataset.callsignStyle, { previous: inp.value });
      updateAuthPreviewName();
    });

    getEl('pitSignOutBtn')?.addEventListener('click', () => {
      if (audio && audio.click) audio.click();
      pilotSession = null;
      saveStoredPilotSession(null);
      syncStatus = 'local';
      renderPilotAccountBar();
    });

    getEl('pitRefreshRosterBtn')?.addEventListener('click', () => {
      if (audio && audio.click) audio.click();
      refreshServerRoster();
    });

    getEl('pitTabBtn_arena')?.addEventListener('click', () => {
      refreshServerRoster();
    });

    getEl('pitAuthForm')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      setAuthError('');
      const firstName = getEl('pitAuthFirstInput')?.value || '';
      const password = getEl('pitAuthPassInput')?.value || '';
      const check = sanitizePilotIdentity(firstName, '');
      if (!check.ok) { setAuthError(check.error); return; }

      const subBtn = getEl('pitAuthSubmitBtn');
      const prevLabel = subBtn ? subBtn.textContent : '';
      if (subBtn) { subBtn.disabled = true; subBtn.textContent = 'CONNECTING TO PIT SERVER...'; }

      try {
        const srvUrl = getConfiguredServerUrl();
        const res = authMode === 'register'
          ? await registerPitPilot(srvUrl, { firstName: check.firstName, lastName: '', password, initialVault: vault })
          : await loginPitPilot(srvUrl, { firstName: check.firstName, lastName: '', password });

        if (!res || !res.ok) {
          setAuthError((res && res.error) || 'Could not reach Pit server. Wait a few seconds if Render is waking up and try again.');
        } else {
          pilotSession = { token: res.token, pilot: res.pilot, serverUrl: srvUrl };
          saveStoredPilotSession(pilotSession);
          try { localStorage.setItem(LAST_CALLSIGN_KEY, res.pilot.displayName || check.firstName); } catch (_) {}
          if (res.vault) {
            vault = normalizePitVault(res.vault);
            persist({ skipCloud: true });
          }
          syncStatus = 'synced';
          if (getEl('pitAuthPassInput')) getEl('pitAuthPassInput').value = '';
          closeAuthModal();
          renderAll();
          refreshServerRoster();
        }
      } catch (_) {
        setAuthError('Server is waking up or unreachable. Try again in ~15 seconds.');
      } finally {
        if (subBtn) { subBtn.disabled = false; subBtn.textContent = prevLabel; }
      }
    });

    let pitBossCtrl = null;
    async function openPitBoss() {
      if (audio && audio.click) audio.click();
      if (!pitBossCtrl) {
        const mod = await import('../pitboss/pitBossController.js');
        pitBossCtrl = mod.createPitBossController({
          getVault: () => vault,
          getPilotSession: () => pilotSession,
          getServerUrl: () => getConfiguredServerUrl(),
          audio
        });
      }
      pitBossCtrl.open();
      return pitBossCtrl;
    }

    getEl('pitOpenPitBossBtn')?.addEventListener('click', () => {
      openPitBoss();
    });

    syncModeFormatBar();
    return { arenaCtrl, launchAiDuel, launchTwoTabRoom, launchOnlineWsRoom, openPitBoss };
  }

  const arenaBindings = bindDomEvents();

  const controller = {
    getVault: () => vault,
    openPitHub,
    closePitHub,
    openMintModal,
    closeMintModal,
    runDustForgeSpin,
    inspectCard,
    flipInspectCard,
    closeInspectModal,
    launchAiDuel: arenaBindings.launchAiDuel,
    launchTwoTabRoom: arenaBindings.launchTwoTabRoom,
    launchOnlineWsRoom: arenaBindings.launchOnlineWsRoom,
    openPitBoss: arenaBindings.openPitBoss,
    getArenaMatch: () => arenaBindings.arenaCtrl.getActiveMatch(),
    debugTriggerVictory: (tier = 'mythic') => {
      const oppCard = pickAiOpponentCard(tier, getActiveDuelCard(vault));
      arenaBindings.arenaCtrl.debugTriggerVictory(oppCard);
    },
    renderAll
  };

  if (typeof window !== 'undefined') {
    window.__pitHubDebug = controller;
  }

  return controller;
}
