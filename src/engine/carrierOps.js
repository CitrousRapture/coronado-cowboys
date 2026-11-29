// Coronado Cowboys — Carrier Operations: Approach Lineup, LSO Trap Grading & Greenie Board
// Extracted from gameEngine.js for clean testing and balance tuning.

export function renderGreenieBoardHTML(pd, compact = false) {
  const list = (pd && Array.isArray(pd.greenieBoard)) ? pd.greenieBoard : [];
  const slots = [];
  for (let i = 0; i < 5; i++) {
    const g = list[i];
    if (!g) {
      slots.push(`<div class="flex-1 rounded border border-slate-700/70 bg-slate-950/70 py-1 text-center font-arcade text-[9px] text-slate-600">--</div>`);
    } else {
      const palette = {
        night_ok: 'bg-emerald-500/25 border-amber-300/90 text-amber-200 shadow-[0_0_8px_rgba(251,191,36,0.35)]',
        ok: 'bg-emerald-600/30 border-emerald-400/80 text-emerald-200',
        fair: 'bg-amber-600/25 border-amber-400/75 text-amber-200',
        bolter: 'bg-sky-700/30 border-sky-400/75 text-sky-200',
        waveoff: 'bg-rose-700/30 border-rose-400/75 text-rose-200'
      };
      const cls = palette[g.tier] || palette.ok;
      slots.push(`<div title="${g.label}${g.bonus ? ' (+' + g.bonus + ' CR)' : ''}" class="flex-1 rounded border ${cls} py-1 px-1 text-center leading-tight">
        <div class="font-arcade text-[9px] font-black tracking-tight">${g.night ? '★' : ''}${g.code}</div>
        <div class="text-[7px] opacity-80 font-mono">${g.wire || ''}</div>
      </div>`);
    }
  }
  const okCount = list.filter((x) => x.tier === 'ok' || x.tier === 'night_ok').length;
  return `
    <div class="flex items-center justify-between gap-2 mb-1.5">
      <span class="font-arcade text-[9px] font-black tracking-widest text-emerald-300">GREENIE BOARD // LAST 5 TRAPS</span>
      <span class="font-arcade text-[8px] font-bold text-slate-400">${list.length ? `${okCount}/${list.length} OK` : 'NO TRAPS LOGGED'}</span>
    </div>
    <div class="flex items-center gap-1.5">${slots.join('')}</div>
  `;
}

export function computeApproachLineup(p, fleetTurn = 0) {
  const ft = Number.isFinite(fleetTurn) ? fleetTurn : 0;
  const cos = Math.cos(-ft);
  const sin = Math.sin(-ft);
  const lx = p.x * cos - p.y * sin;
  const ly = p.x * sin + p.y * cos;
  const idealHdg = -Math.PI * 0.5 + ft;
  let hdgErr = p.heading - idealHdg;
  while (hdgErr > Math.PI) hdgErr -= Math.PI * 2;
  while (hdgErr < -Math.PI) hdgErr += Math.PI * 2;
  const absHdg = Math.abs(hdgErr);

  const devX = Math.max(-1, Math.min(1, lx / 74));

  let devSpd = 0;
  if (p.abActive) {
    devSpd = 0.78;
  } else if (ly < -55) {
    devSpd = 0.52;
  } else {
    const zoneBias = Math.max(-0.55, Math.min(0.55, (-ly + 32) / 170));
    const hdgBias = Math.min(0.45, Math.max(0, (absHdg - 0.35) * 0.42)) * (hdgErr >= 0 ? 1 : -1);
    devSpd = Math.max(-1, Math.min(1, zoneBias * 0.65 + hdgBias));
  }

  const absX = Math.abs(devX);
  const absS = Math.abs(devSpd);
  let status = 'BALL';
  if (p.abActive) status = 'TOO FAST! CUT BURNER';
  else if (absX > 0.54) status = devX < 0 ? 'LINE UP RIGHT ▶' : '◀ LINE UP LEFT';
  else if (devSpd > 0.44) status = 'HIGH / LONG';
  else if (devSpd < -0.46) status = 'LOW / SHORT';

  let wireNum = 3;
  if (absX <= 0.42 && absS <= 0.44 && absHdg < 0.85 && !p.abActive) {
    wireNum = 3;
  } else if (absX <= 0.68 && !p.abActive) {
    wireNum = devSpd >= 0.05 ? 4 : 2;
  } else {
    wireNum = p.abActive ? 4 : 1;
  }

  return { lx, ly, devX, devSpd, absHdg, status, wireNum };
}

export function evaluateCarrierTrap({
  player: p,
  fleetTurn = 0,
  isNightOps = false,
  grooveLock = 0,
  isLsoSpecialty = false,
  allBossesCleared = false
}) {
  const ap = computeApproachLineup(p, fleetTurn);
  const absX = Math.abs(ap.devX);
  const isNight = !!isNightOps;
  const groove = Math.max(0, Math.min(1, Number(grooveLock) || 0));
  const lsoMult = isLsoSpecialty ? 2.0 : 1.0;
  const grooveMult = (1 + groove * 0.45) * lsoMult;
  const canSafelyBolter = p.hp > p.maxHp * 0.30 && p.fuel > p.maxFuel * 0.16 && !allBossesCleared;

  if (canSafelyBolter && p.abActive && absX > 0.45) {
    return { bolter: true, tier: 'bolter', code: 'B', wire: 'BOLTER', label: 'BOLTER! CUT BURNER & GO AROUND!', bonus: 0, xp: 0, night: isNight };
  }
  if (ap.wireNum === 3 || groove >= 0.72) {
    const baseCr = isNight ? 180 : 65;
    const baseXp = isNight ? 90 : 30;
    const cr = Math.round(baseCr * grooveMult);
    const xp = Math.round(baseXp * grooveMult);
    const tag = groove >= 0.72 ? 'TEXTBOOK ' : '';
    return isNight
      ? { bolter: false, tier: 'night_ok', code: 'OK', wire: '3-WIRE', label: `${tag}NIGHT OK 3-WIRE`, bonus: cr, xp, night: true }
      : { bolter: false, tier: 'ok', code: 'OK', wire: '3-WIRE', label: `${tag}OK 3-WIRE`, bonus: cr, xp, night: false };
  }
  if (ap.wireNum === 2 || ap.wireNum === 4) {
    const w = `${ap.wireNum}-WIRE`;
    const baseCr = isNight ? 110 : 40;
    const baseXp = isNight ? 55 : 20;
    return isNight
      ? { bolter: false, tier: 'night_ok', code: '(OK)', wire: w, label: `NIGHT (OK) ${w}`, bonus: Math.round(baseCr * grooveMult), xp: Math.round(baseXp * grooveMult), night: true }
      : { bolter: false, tier: 'ok', code: '(OK)', wire: w, label: `OK ${w}`, bonus: Math.round(baseCr * grooveMult), xp: Math.round(baseXp * grooveMult), night: false };
  }
  return isNight
    ? { bolter: false, tier: 'fair', code: '-', wire: '1-WIRE', label: 'NIGHT FAIR 1-WIRE', bonus: 60, xp: 30, night: true }
    : { bolter: false, tier: 'fair', code: '-', wire: '1-WIRE', label: 'FAIR 1-WIRE', bonus: 20, xp: 10, night: false };
}
