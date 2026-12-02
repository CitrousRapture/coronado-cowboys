// Coronado Cowboys — U.S. Navy Career Shadowbox View Renderer

export function renderShadowbox({
  boxEl = typeof document !== 'undefined' ? document.getElementById('shadowboxContent') : null,
  pctBadgeEl = typeof document !== 'undefined' ? document.getElementById('shadowboxPctBadge') : null,
  builtinPilots,
  aircraftList,
  mapsList,
  pilotTalentTrees,
  portraitUrls,
  spriteUrls,
  visPilotIds,
  ownedAcIds,
  visAcIds,
  clearedMaps,
  profileStore,
  activePilotData,
  activePilotCfg,
  levelUnlocks,
  storyCleared,
  renderNavyRibbonBar,
  renderGreenieBoardHTML
}) {
  if (!boxEl) return;

  let totSorties = 0;
  let totTraps = 0;
  let bestScore = 0;
  let nightTraps = 0;
  let mysteryDone = false;
  let totRibbonsEarned = 0;
  let totRibbonsMax = 0;

  const pMap = (profileStore && (profileStore.profiles || profileStore.pilots)) || {};
  Object.values(pMap).forEach((rec) => {
    if (!rec) return;
    totSorties += rec.sorties || 0;
    totTraps += rec.extractions || 0;
    bestScore = Math.max(bestScore, rec.highScore || 0);
    if (rec.mysteryFound) mysteryDone = true;
    if (Array.isArray(rec.greenieBoard)) {
      nightTraps += rec.greenieBoard.filter((g) => g && g.night && !g.bolter).length;
    }
  });

  builtinPilots.forEach((pl) => {
    const tree = pilotTalentTrees[pl.specialty];
    if (!tree) return;
    totRibbonsMax += tree.nodes.length;
    const rec = pMap[pl.id];
    if (rec && rec.pilotTalents) {
      totRibbonsEarned += tree.nodes.filter((n) => (rec.pilotTalents[n.id] || 0) > 0).length;
    }
  });

  const unlockedPilotsCount = builtinPilots.filter((p) => visPilotIds.includes(p.id)).length;
  const unlockedAcCount = aircraftList.filter((a) => ownedAcIds.includes(a.id)).length;
  const clearedMapsCount = mapsList.filter((m) => !!clearedMaps[m.id]).length;
  const honors = [
    { id: 'trap1', name: 'TAILHOOK QUALIFIED', sub: 'Complete 1 Carrier Trap', done: totTraps >= 1 },
    { id: 'night1', name: 'MIDNIGHT AVIATOR', sub: 'Log a Night Ops Carrier Trap', done: nightTraps >= 1 },
    { id: 'mystery', name: 'CLASSIFIED CONTACT', sub: 'Scan the "?" Ocean Anomaly', done: mysteryDone },
    { id: 'area51', name: 'BLACK PROJECT ACE', sub: 'Clear All 6 Combat Theaters', done: clearedMapsCount >= mapsList.length },
    { id: 'story', name: 'TOPGUN TROPHY', sub: 'Clear Story Campaign (+1 Arcade Wingman & +12% DMG)', done: Boolean(storyCleared) }
  ];
  const honorsDone = honors.filter((h) => h.done).length;

  const totalUnlockables = builtinPilots.length + aircraftList.length + mapsList.length + honors.length;
  const totalUnlocked = unlockedPilotsCount + unlockedAcCount + clearedMapsCount + honorsDone;
  const pct = Math.round((totalUnlocked / Math.max(1, totalUnlockables)) * 100);
  if (pctBadgeEl) pctBadgeEl.textContent = `${totalUnlocked}/${totalUnlockables} UNLOCKED • ${pct}%`;

  const summaryHtml = `
    <div class="shadowbox-plaque rounded-lg p-3">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span class="font-arcade text-[10px] font-black text-amber-200 tracking-widest">CAREER COMPLETION</span>
        <span class="font-arcade text-[10px] font-bold text-amber-300/90 tabular-nums">${pct}% • ${totSorties} SORTIES • ${totTraps} TRAPS • RECORD ${bestScore.toLocaleString()} PTS</span>
      </div>
      <div class="w-full h-2.5 rounded bg-slate-950/90 border border-amber-500/40 overflow-hidden">
        <div class="h-full bg-gradient-to-r from-amber-500 via-yellow-300 to-emerald-400 transition-all" style="width:${pct}%"></div>
      </div>
    </div>
  `;

  const pilotHints = ['UNLOCKED', 'CLEAR L1', 'CLEAR L2', 'CLEAR L3', 'CLEAR L2', 'CLEAR L3', 'CLEAR L4', 'CLEAR L5'];
  const pilotsHtml = `
    <div>
      <div class="flex items-center justify-between mb-2">
        <h3 class="font-arcade text-[11px] font-black tracking-widest text-amber-300">SQUADRON ROSTER (${unlockedPilotsCount}/${builtinPilots.length})</h3>
        <span class="text-[10px] text-slate-400 font-mono">HELMETS &amp; CALLSIGNS</span>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${builtinPilots.map((pl, idx) => {
          const unlocked = visPilotIds.includes(pl.id);
          const rec = pMap[pl.id] || { level: 1, pilotTalents: {} };
          const pUrl = portraitUrls[pl.helmet] || portraitUrls.maverick;
          const ribCount = (pilotTalentTrees[pl.specialty] ? pilotTalentTrees[pl.specialty].nodes.filter((n) => (rec.pilotTalents || {})[n.id] > 0).length : 0);
          return `
            <div class="rounded-lg p-2 border ${unlocked ? 'bg-slate-900/80 border-amber-400/45' : 'bg-slate-950/70 border-slate-800/80'} flex items-center gap-2.5">
              <div class="w-11 h-11 rounded bg-slate-950/90 border ${unlocked ? 'border-amber-400/40' : 'border-slate-800'} flex items-center justify-center shrink-0 overflow-hidden">
                <img src="${pUrl}" alt="${unlocked ? pl.callsign : 'Locked Pilot'}" class="w-9 h-9 object-contain ${unlocked ? '' : 'shadowbox-ghost'}" />
              </div>
              <div class="min-w-0">
                <div class="font-arcade text-[10px] font-black truncate ${unlocked ? 'text-white' : 'text-slate-500'}">${unlocked ? pl.callsign : 'CLASSIFIED'}</div>
                <div class="text-[9px] truncate ${unlocked ? 'text-amber-300/90' : 'text-slate-600'}">${unlocked ? pl.title : pilotHints[idx] || 'LOCKED'}</div>
                <div class="text-[8px] font-mono ${unlocked ? 'text-emerald-300/85' : 'text-slate-700'}">${unlocked ? `LV.${rec.level || 1} • ${ribCount}/7 RIBBONS` : 'LOCKED SLOT'}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  const aircraftHtml = `
    <div>
      <div class="flex items-center justify-between mb-2">
        <h3 class="font-arcade text-[11px] font-black tracking-widest text-amber-300">CARRIER AIR WING (${unlockedAcCount}/${aircraftList.length})</h3>
        <span class="text-[10px] text-slate-400 font-mono">8 CORE + 4 SECRET END-GAME</span>
      </div>
      <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
        ${aircraftList.map((ac) => {
          const owned = ownedAcIds.includes(ac.id);
          const visible = visAcIds.includes(ac.id);
          const spUrl = spriteUrls[ac.sprite] || spriteUrls.f14;
          const label = owned ? ac.short : (ac.isSecretBonus && !visible ? 'SECRET' : (visible ? ac.short : '???'));
          const sub = owned ? ac.role : (ac.isSecretBonus && !visible ? 'CLEAR AREA 51' : (visible ? `${ac.cost} CR` : 'CLASSIFIED'));
          return `
            <div class="rounded-lg p-2 border text-center ${owned ? 'bg-slate-900/80 border-sky-400/45' : 'bg-slate-950/75 border-slate-800/80'}">
              <div class="h-12 flex items-center justify-center mb-1">
                <img src="${spUrl}" alt="${owned ? ac.name : 'Locked Aircraft'}" class="max-h-11 max-w-full object-contain ${owned ? '' : 'shadowbox-ghost'}" />
              </div>
              <div class="font-arcade text-[9px] font-black truncate ${owned ? 'text-white' : 'text-slate-500'}">${label}</div>
              <div class="text-[7px] font-mono truncate ${owned ? 'text-sky-300/85' : 'text-slate-600'}">${sub}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  const theatersHtml = `
    <div>
      <div class="flex items-center justify-between mb-2">
        <h3 class="font-arcade text-[11px] font-black tracking-widest text-amber-300">COMBAT THEATERS (${clearedMapsCount}/${mapsList.length})</h3>
        <span class="text-[10px] text-slate-400 font-mono">CAMPAIGN PLAQUES</span>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
        ${mapsList.map((m, idx) => {
          const cleared = !!clearedMaps[m.id];
          const unlocked = Boolean(levelUnlocks[idx]);
          return `
            <div class="rounded-lg p-2.5 border ${cleared ? 'shadowbox-plaque border-amber-300/75' : (unlocked ? 'bg-slate-900/75 border-slate-700' : 'bg-slate-950/70 border-slate-800/70 opacity-60')}">
              <div class="flex items-center justify-between gap-1">
                <span class="font-arcade text-[8px] font-black ${cleared ? 'text-amber-300' : 'text-slate-500'}">THEATER ${idx + 1}</span>
                <span class="font-arcade text-[8px] font-black ${cleared ? 'text-emerald-300' : 'text-slate-600'}">${cleared ? 'CLEARED ★' : (unlocked ? 'ACTIVE' : 'LOCKED')}</span>
              </div>
              <div class="font-arcade text-[10px] font-black mt-0.5 truncate ${cleared || unlocked ? 'text-white' : 'text-slate-600'}">${cleared || unlocked ? m.name : 'CLASSIFIED ZONE'}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  const activeTree = pilotTalentTrees[activePilotCfg.specialty] || pilotTalentTrees.hotshot;
  const pTal = (activePilotData && activePilotData.pilotTalents) ? activePilotData.pilotTalents : {};
  const ribbonsHtml = `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
      <div class="rounded-lg p-3 bg-slate-950/75 border border-amber-500/30">
        <div class="flex items-center justify-between mb-2">
          <h3 class="font-arcade text-[10px] font-black tracking-widest text-amber-300">${activePilotCfg.callsign} RIBBONS &amp; MEDALS</h3>
          <span class="text-[9px] font-mono text-slate-400">CAREER TOTAL: ${totRibbonsEarned}/${totRibbonsMax}</span>
        </div>
        <div class="grid grid-cols-1 gap-1.5">
          ${activeTree.nodes.map((n) => {
            const rk = pTal[n.id] || 0;
            const earned = rk > 0;
            return `
              <div class="flex items-center gap-2.5 px-2 py-1 rounded border ${earned ? 'bg-slate-900/90 border-amber-400/35' : 'bg-slate-950/60 border-slate-800/70'}">
                <div class="${earned ? '' : 'opacity-25 grayscale'} shrink-0">${renderNavyRibbonBar(n.id, rk, n.maxRank, true)}</div>
                <div class="min-w-0 flex-1">
                  <div class="font-arcade text-[9px] font-black truncate ${earned ? 'text-white' : 'text-slate-600'}">${earned ? n.name : 'UNEARNED DECORATION'}</div>
                  <div class="text-[8px] truncate ${earned ? 'text-emerald-300/85' : 'text-slate-700'}">${earned ? `RANK ${rk}/${n.maxRank}` : `TIER ${n.tier} • EARN IN READY ROOM`}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
      <div class="space-y-3">
        <div class="rounded-lg p-3 bg-slate-950/75 border border-amber-500/30">
          <h3 class="font-arcade text-[10px] font-black tracking-widest text-amber-300 mb-2">SPECIAL CAREER HONORS (${honorsDone}/${honors.length})</h3>
          <div class="grid grid-cols-2 gap-2">
            ${honors.map((h) => `
              <div class="rounded p-2 border ${h.done ? 'shadowbox-plaque border-amber-300/70' : 'bg-slate-950/70 border-slate-800/70 opacity-55'}">
                <div class="font-arcade text-[9px] font-black ${h.done ? 'text-amber-200' : 'text-slate-500'}">${h.done ? '★ ' : ''}${h.name}</div>
                <div class="text-[8px] mt-0.5 ${h.done ? 'text-amber-100/80' : 'text-slate-600'}">${h.sub}</div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="rounded-lg p-3 bg-slate-950/75 border border-amber-500/30">
          ${renderGreenieBoardHTML(activePilotData, false)}
        </div>
      </div>
    </div>
  `;

  boxEl.innerHTML = summaryHtml + pilotsHtml + aircraftHtml + theatersHtml + ribbonsHtml;
}
