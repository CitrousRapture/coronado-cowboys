// Coronado Cowboys — Topgun All-Time Leaderboard View Renderer

export function renderLeaderboardTable({
  rows,
  activeTab,
  lastEntryId,
  portraitUrls,
  wrapEl = typeof document !== 'undefined' ? document.getElementById('leaderboardTableWrap') : null,
  tabAllEl = typeof document !== 'undefined' ? document.getElementById('lbTabAllBtn') : null,
  tabMineEl = typeof document !== 'undefined' ? document.getElementById('lbTabMineBtn') : null
}) {
  if (!wrapEl) return;

  if (tabAllEl && tabMineEl) {
    tabAllEl.className = activeTab === 'all'
      ? 'px-2.5 py-1 rounded-lg font-arcade text-[9px] font-black bg-amber-400 text-slate-950 cursor-pointer'
      : 'px-2.5 py-1 rounded-lg font-arcade text-[9px] font-bold bg-slate-900 text-slate-300 border border-slate-700 cursor-pointer';
    tabMineEl.className = activeTab === 'mine'
      ? 'px-2.5 py-1 rounded-lg font-arcade text-[9px] font-black bg-amber-400 text-slate-950 cursor-pointer'
      : 'px-2.5 py-1 rounded-lg font-arcade text-[9px] font-bold bg-slate-900 text-slate-300 border border-slate-700 cursor-pointer';
  }

  const visible = (activeTab === 'mine' ? rows.filter((r) => !r.isSeed) : rows).slice(0, 10);
  if (!visible.length) {
    wrapEl.innerHTML = '<div class="mfd-card rounded-xl p-5 text-center font-arcade text-xs text-slate-300">NO RECORDED SORTIES YET — LAUNCH OFF CATAPULT 1 TO CLAIM #1!</div>';
    return;
  }

  wrapEl.innerHTML = visible.map((r, i) => {
    const rank = i + 1;
    const isNew = r.id === lastEntryId;
    const rankCol = rank === 1 ? 'text-amber-300' : (rank === 2 ? 'text-slate-200' : (rank === 3 ? 'text-orange-300' : 'text-slate-400'));
    const badge = r.isSeed
      ? '<span class="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-arcade text-[7px]">SQUADRON</span>'
      : `<span class="px-1.5 py-0.5 rounded ${isNew ? 'bg-amber-400 text-slate-950' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'} font-arcade text-[7px] font-black">${isNew ? 'NEW!' : 'YOU'}</span>`;
    const outCol = r.outcome === 'BUZZED' ? 'text-amber-300' : (r.outcome === 'TRAPPED' ? 'text-emerald-300' : 'text-rose-300');
    const portrait = (portraitUrls && (portraitUrls[r.helmet] || portraitUrls.maverick)) || '';
    return `
      <div class="mfd-card rounded-xl px-3 py-2 flex items-center justify-between gap-2 ${isNew ? 'border-amber-400/80 ring-1 ring-amber-400/40' : ''}">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="font-arcade text-sm font-black w-6 text-center shrink-0 ${rankCol}">#${rank}</span>
          <img src="${portrait}" alt="${r.callsign}" class="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 object-contain shrink-0" />
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="font-arcade text-xs font-black text-white truncate">${r.callsign}</span>
              ${badge}
            </div>
            <div class="font-arcade text-[8px] text-slate-400 truncate">${r.aircraft} • ${r.theater} • ${r.kills} SPLASH • ${r.maxNM} NM</div>
          </div>
        </div>
        <div class="text-right shrink-0">
          <div class="font-arcade text-xs sm:text-sm font-black text-amber-300 tabular-nums">${r.score.toLocaleString()}</div>
          <div class="font-arcade text-[8px] font-bold ${outCol}">${r.outcome}</div>
        </div>
      </div>
    `;
  }).join('');
}
