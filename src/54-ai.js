/* ───────── 몬스터 행동 ─────────
   규칙과 마찬가지로 브라우저와 서버가 함께 쓴다. 세상과의 접점은 모두 E를 거친다:
   E = { time(), targets(m) → [{x, y}], move(m, dx, dy) → 움직였나, pass(m, x, y), hurt(대상, 피해, x, y), shoot(종류, x, y, vx, vy, 피해), cue(m, 신호, 값) } */
function makeAI(E, rnd = Math.random) {
  const anim = (m, n) => { if (m.anim !== n) { m.anim = n; m.at = 0; } };
  const face = (m, dx, dy) => { const ax = Math.abs(dx), ay = Math.abs(dy); if (ax + ay < 0.5) return; const side = m.row > 1 ? ax * 1.35 > ay : ax > ay * 1.35; m.row = side ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; };
  return function step(m, dt) {
    const s = m.mon.stat, [ai, sub] = m.mon.ai.split(':'), sp = s.spd * dt * (m.slowT > E.time() ? 0.45 : 1), all = E.targets(m); let t = null, d = 1e9; for (const q of all) { const k = Math.hypot(q.x - m.x, q.y - m.y); if (k < d) { d = k; t = q; } } const dx = t ? t.x - m.x : 1, dy = t ? t.y - m.y : 0; d = Math.max(1, Math.min(d, 9999)); m.cd -= dt;
    if (m.vx || m.vy) { E.move(m, m.vx * dt, m.vy * dt); const f = Math.max(0, 1 - dt * 9); m.vx *= f; m.vy *= f; if (Math.abs(m.vx) + Math.abs(m.vy) < 4) m.vx = m.vy = 0; }
    /* 허수아비: 밀려난 자리에서 잠시 뒤 제자리로 */
    if (ai === 'still') { anim(m, m.cd > 0 && m.st === 'hurt' ? 'hit' : 'idle'); if (m.cd < -1.1) { m.st = 'roam'; const hx = m.home[0] - m.x, hy = m.home[1] - m.y, h = Math.hypot(hx, hy); if (h > 1) { const v = Math.min(h, 60 * dt); m.x += hx / h * v; m.y += hy / h * v; } } return; }
    if (m.stopT > E.time()) { if (m.st !== 'hurt') { m.st = 'rest'; m.cd = 0.25; } anim(m, 'idle'); return; }
    if (m.st === 'hurt') { if (m.cd <= 0) { m.st = 'roam'; m.cd = 0.2; } return; }
    const see = !!t && d < m.sight, reach = m.boss ? 34 : 17;
    if (m.st === 'wind') { face(m, dx, dy); E.move(m, -dx / d * 16 * dt, -dy / d * 16 * dt); if (m.cd <= 0) { m.st = 'dash'; m.cd = 0.55; m.dx = dx / d; m.dy = dy / d; anim(m, 'attack'); E.cue(m, 'dash'); } return; }
    if (m.st === 'dash') { E.cue(m, 'trail', dt); if (!E.move(m, m.dx * 135 * dt, m.dy * 135 * dt) || m.cd <= 0) { m.st = 'rest'; m.cd = 0.9; } anim(m, 'walk'); for (const q of all) if (Math.hypot(q.x - m.x, q.y - m.y) < 18) E.hurt(q, s.atk * 1.3, m.x, m.y); return; }
    if (m.st === 'atk') { if (!m.done && m.cd < m.half) { m.done = true; E.cue(m, 'strike', m.act); if (m.act === 'bite') E.move(m, dx / d * 6, dy / d * 6); if (m.act === 'slam') { for (const q of all) if (Math.hypot(q.x - m.x, q.y - m.y) < 52) E.hurt(q, s.atk, m.x, m.y); } else if (m.act === 'shot') { const n = m.boss ? 5 : 1, a0 = Math.atan2(dy - 6, dx), v = m.boss ? 95 : 80; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.32; E.shoot(sub, m.x + Math.sign(dx) * m.w * 0.2, m.y - m.h * 0.35, Math.cos(a) * v, Math.sin(a) * v, s.atk * 0.85); } } else if (t && d < reach + 10) E.hurt(t, s.atk, m.x, m.y); } if (m.cd <= 0) { m.st = 'rest'; m.cd = m.boss ? 0.7 : 0.5; } return; }
    if (m.st === 'rest') { anim(m, 'idle'); if (m.cd <= 0) { m.st = 'roam'; m.cd = 0.4; } return; }
    const start = (act, time) => { m.st = 'atk'; m.act = act; m.cd = time; m.half = time * 0.5; m.done = false; m.at = 0; m.anim = 'attack'; E.cue(m, 'ready'); face(m, dx, dy); };
    if (see) {
      if (!m.seen) { m.seen = true; E.cue(m, 'spot'); }
      if (m.boss) { if (d < 40 && m.cd <= 0) return start('slam', 0.9); if (m.cd <= -1.6) { m.cd = 0; return start('shot', 0.8); } }
      else if (ai === 'charge' && d < 74 && d > 20 && m.cd <= 0) { m.st = 'wind'; m.cd = 0.5; anim(m, 'idle'); E.cue(m, 'wind'); return; } else if ((ai === 'shoot' || sub === 'poison') && d < 90 && d > 22 && m.cd <= -0.8) return start('shot', 0.6);
      if (!m.boss && d < reach && m.cd <= 0) return start('bite', 0.5);
      if (ai === 'root') { anim(m, 'idle'); face(m, dx, dy); return; } let k = 1; if (ai === 'flee') k = -1; if (ai === 'shoot' && d < 46) k = -0.8; if (ai === 'hop') { const ph = (E.time() * 1.6 + m.home[0]) % 1; if (ph > 0.62) { anim(m, 'idle'); return; } k *= 1.6; }
      if (d > reach * 0.7 || k < 0) { const wv = ai === 'fly' ? Math.sin(E.time() * 3 + m.home[0]) * 0.9 : 0; E.move(m, (dx / d - dy / d * wv) * sp * k, (dy / d + dx / d * wv) * sp * k); face(m, dx * k, dy * k); anim(m, 'walk'); } else anim(m, 'idle');
    } else { m.seen = false; if (ai === 'root') return anim(m, 'idle'); const ex = m.tx - m.x, ey = m.ty - m.y, e = Math.hypot(ex, ey); if (e < 3) { anim(m, 'idle'); if (m.cd <= 0) { m.cd = 1.2 + rnd() * 2; const a = rnd() * 6.28, r = rnd() * m.range; m.tx = m.home[0] + Math.cos(a) * r; m.ty = m.home[1] + Math.sin(a) * r * 0.7; if (!E.pass(m, m.tx, m.ty)) { m.tx = m.x; m.ty = m.y; } } } else { anim(m, 'walk'); face(m, ex, ey); if (!E.move(m, ex / e * sp * 0.6, ey / e * sp * 0.6)) { m.tx = m.x; m.ty = m.y; } } }
  };
}
if (typeof module !== 'undefined') module.exports.makeAI = makeAI;
