/* ───────── 동행, 표시, 사람 모습의 적 ─────────
   g.party(['hagen', 'viola'])  주인공을 따라다니며 함께 싸운다. 저장에 포함된다. STORY.mates = { nadir: { range: 110, pow: 0.4 } }
   mark: true 또는 함수         인물·이벤트·출구에 붙이면 느낌표나 반짝임이 뜨고, 화면 밖이면 가장자리 화살표가 가리킨다
   mapDef.tick(g, dt, busy)      맵에 있는 동안 매 순간 불린다. 거기서 장면을 시작하려면 g.run(async g => …)
   K.defMon(id, 이름, { char: 'guard', ash: true, scale: 2, stat, ai, boss })  인물 그림을 쓰는 적 */
const mates = () => actors.filter(a => a.mate); let trailP = [];
function spawnParty() { trailP = []; (G.flags.party || []).forEach((id, i) => { if (!CHARS[id] || actors.some(a => a.id === id)) return; const a = baseActor({ id, name: CHARS[id].name, def: { sprite: id, fixed: true }, sheet: charSheet(id), x: hero.x, y: hero.y - 1 - i * 0.1, row: hero.row, ghost: true, mate: i + 1, cd: 1 + Math.random() }); actors.push(a); }); }
Object.assign(g, { run: fn => ev.busy ? null : run(fn), party(list) { if (list) { G.flags.party = list.slice(); for (const a of mates()) delActor(a); const n = actors.length; spawnParty(); for (const a of actors.slice(n)) drawList.push(a); } return G.flags.party || []; } });
function tickMate(a, dt) {
  if (a.scripted) return; a.cd -= dt; const o = (S0.mates || {})[a.id] || {}, far = Math.hypot(a.x - hero.x, a.y - hero.y); if (far > 170) { a.x = hero.x; a.y = hero.y; }
  let m = null, d = 1e9; if (!ev.busy) for (const q of actors) if (q.kind === 2 && !q.dead && Math.hypot(q.x - hero.x, q.y - hero.y) < 115) { const k = Math.hypot(q.x - a.x, q.y - a.y); if (k < d) { d = k; m = q; } }
  const go = (x, y, sp) => { const dx = x - a.x, dy = y - a.y, k = Math.hypot(dx, dy); if (k < 2) { if (a.anim === 'walk') setAnim(a, 'idle'); return; } const s = Math.min(k, sp * dt); if (!move(a, dx / k * s, dy / k * s) && far > 60) { a.x += dx / k * s; a.y += dy / k * s; } if (Math.abs(Math.abs(dx) - Math.abs(dy)) > 2) face(a, dx, dy); if (a.anim !== 'attack') setAnim(a, 'walk'); };
  if (m && far < 130) { const R = o.range || (m.boss ? 34 : 22); if (d > R) go(m.x + (a.mate % 2 ? 12 : -12), m.y + 2, 74); else { if (a.anim === 'walk') setAnim(a, 'idle'); if (a.cd <= 0) { a.cd = o.rate || 1.5; face(a, m.x - a.x, m.y - a.y); if (a.sheet.n > 6) setAnim(a, 'attack'); else squash(a, 0.3); const p = (stat('atk') + 1) * (o.pow || 0.35); if (o.range) { const k = Math.max(1, d); shoot(o.shot || 'leaf', a.x, a.y - 12, (m.x - a.x) / k * 190, (m.y - 10 - a.y + 12) / k * 190, p, true); } else { playFx('hit', m.x, m.y - m.sheet.h * 0.4); hurtMon(m, p, m.x - a.x, m.y - a.y, 60); } } } return; }
  const t = trailP[Math.max(0, trailP.length - 1 - a.mate * 5)]; if (t && far > 15) go(t[0], t[1], far > 60 ? 120 : 74); else if (a.anim === 'walk') setAnim(a, 'idle');
}
function tickParty(dt) {
  const q = trailP[trailP.length - 1]; if (!q || Math.hypot(q[0] - hero.x, q[1] - hero.y) > 4) { trailP.push([hero.x, hero.y]); if (trailP.length > 60) trailP.shift(); }
  if (mapDef.tick) mapDef.tick(g, dt, !!ev.busy);
}
/* 이야기가 mark로 직접 표시한 사람과 물건: 퀘스트 길잡이와 같은 그림으로 보여 주고, 이 맵에 있으면 화살표도 그쪽을 먼저 가리킨다.
   인물의 folk.mark는 곁 퀘스트라서 서브로 센다 */
QG.more = () => { const on = m => m && (m === true || ok(m)), track = questNow(), want = track ? questSide(track) : false; let best = null, bd = 1e9; if (ev.depth) return;
  const see = (x, y, side, who) => { const d = Math.hypot(x - hero.x, y - hero.y) + (side === want ? 0 : 1e5); if (d < bd) { bd = d; best = { x, y, side, who }; } };
  for (const a of actors) if (a.kind === 1 && a.def && !a.hidden && on(a.def.mark)) { const side = !!(a.def.folk && on(a.def.folk.mark)); if (!QG.marks.some(m => m[0] === a)) QG.marks.push([a, '!', side]); see(a.x, a.y, side, a); }
  for (const e of evs) if (e.mark && !e.skip?.() && on(e.mark)) { const x = e.rect ? e.rect[0] + e.rect[2] / 2 : e.x, y = e.rect ? e.rect[1] + e.rect[3] / 2 : e.y; e.mk = (e.mk || 0) + 1; if (e.mk % 6 === 1 && Math.abs(x - hero.x) < 160 && Math.abs(y - hero.y) < 240) playFx('sparkle', x, Math.min(M.H - 6, Math.max(24, y - 4))); see(x, y, false); }
  if (best && (!QG.at || best.side === want)) { QG.at = best; QG.side = questSplit() && best.side; } };
{ const tick = QG.tick; QG.tick = dt => { const now = QG.acc - dt <= 0; tick(dt); if (now) QG.more(); }; }
/* 사람 모습의 적: 인물 그림의 줄과 칸을 몬스터 배열로 옮긴다 */
const monSheet0 = monSheet; monSheet = id => { const D = MON[id]; if (!D || !D.char) return monSheet0(id); if (monCache[id]) return monCache[id]; const s = charSheet(D.char), k = D.scale || 1, w = 24 * k, h = 32 * k, c = mk(w * 10, h * 4), q = cx(c), cols = s.n > 6 ? [0, 1, 2, 3, 4, 5, 6, 8, 9, 10] : [0, 1, 2, 3, 4, 5, 1, 0, 1, 0]; q.imageSmoothingEnabled = false; const put = () => { for (let r = 0; r < 4; r++) cols.forEach((x, i) => q.drawImage(s.c, x * 24, r * 32, 24, 32, i * w, r * h, w, h)); }; put(); if (D.ash) { q.globalCompositeOperation = 'saturation'; q.fillStyle = '#808080'; q.fillRect(0, 0, w * 10, h * 4); q.globalCompositeOperation = 'multiply'; q.fillStyle = D.tint || '#c8c4d8'; q.fillRect(0, 0, w * 10, h * 4); q.globalCompositeOperation = 'destination-in'; put2(); q.globalCompositeOperation = 'source-over'; } function put2() { const c2 = mk(w * 10, h * 4), q2 = cx(c2); q2.imageSmoothingEnabled = false; for (let r = 0; r < 4; r++) cols.forEach((x, i) => q2.drawImage(s.c, x * 24, r * 32, 24, 32, i * w, r * h, w, h)); q.drawImage(c2, 0, 0); } const sil = mk(w * 10, h * 4), z = cx(sil); z.drawImage(c, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#000'; z.fillRect(0, 0, w * 10, h * 4); return monCache[id] = { c, sil, n: 10, w, h, colors: [] }; };
