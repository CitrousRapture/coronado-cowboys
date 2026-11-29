/**
 * Pure Story Mode & Mini-Game helpers for Coronado Cowboys.
 * Extracted for deterministic behavior across Desktop, Steam Deck, and Mobile viewports.
 */

/**
 * Word-wraps a string into lines using a custom width measurer (Canvas 2D ctx.measureText or char count).
 * @param {string} text
 * @param {number} maxWidth
 * @param {(s: string) => number} measureFn
 * @param {number} [maxLines=2]
 * @returns {string[]}
 */
export function wrapTextLines(text, maxWidth, measureFn, maxLines = 2) {
  const clean = String(text || '').trim();
  if (!clean) return [];
  const limit = Math.max(40, Number(maxWidth) || 240);
  const words = clean.split(/\s+/);
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (!current || measureFn(candidate) <= limit) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) {
        // Pack remaining words onto the final line, truncating with ellipsis only if needed
        let tail = [current, ...words.slice(i + 1)].join(' ');
        if (measureFn(tail) > limit) {
          while (tail.length > 4 && measureFn(`${tail}...`) > limit) {
            tail = tail.slice(0, -1).trimEnd();
          }
          tail = `${tail}...`;
        }
        lines.push(tail);
        return lines;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Canvas 2D convenience wrapper for subtitle word-wrapping.
 */
export function wrapCanvasText(ctx, text, maxWidth, maxLines = 2) {
  return wrapTextLines(text, maxWidth, (s) => ctx.measureText(s).width, maxLines);
}

/**
 * Normalizes an angle delta into [-PI, PI].
 */
function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Steps allied wingman LT "Iceman" Kazansky's F-14A during Story Mission 5.
 * Returns { fireTarget: enemy | null } when Iceman's Vulcan bursts should fire this tick.
 *
 * @param {{x:number,y:number,heading:number,fireCd:number,abOn:boolean,orbitAngle?:number}} iceman
 * @param {{x:number,y:number,heading:number}} player
 * @param {Array<{id?:number,x:number,y:number,hp:number,fleeing?:boolean,plane?:number}>} enemies
 * @param {number} phase
 * @param {number} dt
 */
export function stepIcemanWingman(iceman, player, enemies, phase, dt) {
  if (!iceman || !player) return { fireTarget: null };
  const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0));
  iceman.orbitAngle = (iceman.orbitAngle || 0) + safeDt * 1.65;
  iceman.fireCd = Math.max(0, (iceman.fireCd || 0) - safeDt);

  const pHead = Number.isFinite(player.heading) ? player.heading : -Math.PI / 2;
  const rightX = Math.cos(pHead + Math.PI / 2);
  const rightY = Math.sin(pHead + Math.PI / 2);
  const fwdX = Math.cos(pHead);
  const fwdY = Math.sin(pHead);

  // Default starboard parade wing position off Maverick's F-14
  let goalX = player.x + rightX * 78 - fwdX * 36;
  let goalY = player.y + rightY * 78 - fwdY * 36;
  let desiredSpeed = 235;
  let bestEnemy = null;

  if (phase < 4 && Array.isArray(enemies) && enemies.length > 0) {
    let bestScore = Infinity;
    for (let i = 0; i < enemies.length; i++) {
      const en = enemies[i];
      if (!en || en.hp <= 0 || en.fleeing) continue;
      const dPlayer = Math.hypot(en.x - player.x, en.y - player.y);
      const dIce = Math.hypot(en.x - iceman.x, en.y - iceman.y);
      if (dPlayer > 580 && dIce > 540) continue;
      const score = dIce * 0.6 + dPlayer * 0.4;
      if (score < bestScore) {
        bestScore = score;
        bestEnemy = en;
      }
    }
  }

  if (bestEnemy) {
    const orbitR = 135;
    goalX = bestEnemy.x + Math.cos(iceman.orbitAngle) * orbitR;
    goalY = bestEnemy.y + Math.sin(iceman.orbitAngle) * orbitR;
    desiredSpeed = 275;
  }

  const dx = goalX - iceman.x;
  const dy = goalY - iceman.y;
  const dist = Math.hypot(dx, dy);
  const targetAngle = dist > 18 ? Math.atan2(dy, dx) : pHead;
  const turnDelta = normalizeAngle(targetAngle - (iceman.heading ?? -Math.PI / 2));
  const maxTurn = 4.2 * safeDt;
  iceman.heading = normalizeAngle((iceman.heading ?? -Math.PI / 2) + Math.max(-maxTurn, Math.min(maxTurn, turnDelta)));

  const speed = dist > 260 ? desiredSpeed * 1.24 : (dist < 42 ? Math.max(120, desiredSpeed * 0.72) : desiredSpeed);
  iceman.abOn = dist > 185 || Boolean(bestEnemy);
  iceman.x += Math.cos(iceman.heading) * speed * safeDt;
  iceman.y += Math.sin(iceman.heading) * speed * safeDt;

  let fireTarget = null;
  if (bestEnemy && iceman.fireCd <= 0) {
    const distToEnemy = Math.hypot(bestEnemy.x - iceman.x, bestEnemy.y - iceman.y);
    if (distToEnemy <= 340) {
      iceman.fireCd = 0.56;
      fireTarget = bestEnemy;
    }
  }

  return { fireTarget };
}

/**
 * Computes arcade medal grade for GPZ900R Runway Sprint.
 */
export function computeNinjaGrade({ won = false, leadDist = 0, nitroCount = 0 } = {}) {
  if (!won) return 'BRONZE';
  if (leadDist >= 45 || nitroCount >= 4) return 'GOLD ACE';
  return 'SILVER';
}

/**
 * Computes arcade medal grade for Miramar Beach Volleyball.
 */
export function computeVolleyballGrade({ mavPts = 0, icePts = 0, spikes = 0 } = {}) {
  const won = mavPts > icePts;
  if (!won) return 'BRONZE';
  const margin = mavPts - icePts;
  if (margin >= 3 || spikes >= 4) return 'GOLD ACE';
  return 'SILVER';
}

/**
 * Computes arcade medal grade for O-Club Jukebox Rhythm.
 */
export function computeOClubGrade({ accuracyPct = 0, maxCombo = 0, score = 0 } = {}) {
  if (accuracyPct >= 82 || (accuracyPct >= 72 && maxCombo >= 10) || score >= 13500) return 'GOLD ACE';
  if (accuracyPct >= 60 || score >= 8000) return 'SILVER';
  return 'BRONZE';
}
