/* ───────── 퀘스트 길잡이 ─────────
   상단의 진행 개수, 갈 곳을 가리키는 화살표, 부탁할 사람과 알릴 사람 머리 위의 ! ? 를 맡는다. 모두 STORY.system.quest에서 끌 수 있다.
   퀘스트에 적는 것(모두 없어도 된다):
     from: 'bori'                 부탁하는 사람. 받기 전까지 !가 뜬다. when: g => … 으로 때를 정한다
     to: ['forest', 'elder']      단계마다 갈 곳. 하나만 적으면 모든 단계에 쓴다. null이면 그 단계는 안내하지 않는다
     back: 'bori'                 다 모으고 알릴 사람. 그때부터 ?가 뜬다. need나 kill이 있고 비워 두면 from과 같다
   갈 곳은 인물 id, 이벤트나 상자 id, 맵 id, '맵:인물이나 이벤트', { map, at: [x, y] } 가운데 하나. g => … 로 적으면 그때그때 정한다. 다른 맵이면 그리로 가는 출구를 가리킨다.
   이벤트로 넘어가는 맵은 이벤트에 to: '맵'을 적으면 그 길도 안다 */
const questOn = k => G.quests[k] && !G.quests[k].done && !!(S0.quests || {})[k];
/* 메인과 서브: 본줄거리에 main: true를 적은 게임에서만 나눈다. 서브는 하늘색이고 표시가 조금 작다 */
const questSplit = () => Object.values(S0.quests || {}).some(D => D.main), questSide = k => questSplit() && !S0.quests[k].main;
/* 따라가는 퀘스트: 고른 것 → main: true인 것 → 가장 나중에 받은 것 */
const questNow = () => { if (G.track && questOn(G.track)) return G.track; const L = Object.keys(G.quests).filter(questOn); return L.filter(k => S0.quests[k].main).pop() || L.pop() || null; };
const questAsks = D => Object.keys(D.need || {}).length + Object.keys(D.kill || {}).length > 0;
/* 세어 보일 것. 하나뿐인 열쇠 같은 것은 0/1이라고 적지 않는다 */
const questCounts = D => { const L = [...Object.entries(D.need || {}).map(([id, n]) => ({ id, n, have: Math.min(n, G.items[id] || 0) })), ...Object.entries(D.kill || {}).map(([id, n]) => ({ id, n, kill: true, have: Math.min(n, g.kills(id)) }))]; return L.length > 1 || L.some(c => c.n > 1) ? L : []; };
const questSteps = D => Math.max(1, trAll(D.steps || []).length);
/* 끝났다고 알릴 때가 됐는가 */
const questReady = k => { const D = S0.quests[k]; return questAsks(D) ? met(D) : !!D.back && G.quests[k].step >= questSteps(D); };
const questBack = D => D.back || (questAsks(D) ? D.from : null);
/* 적은 곳을 실제 자리로: { map, x, y, who } */
function questPlace(t) {
  if (typeof t === 'function') t = t(g); if (!t) return null; if (typeof t === 'object') return S0.maps[t.map] ? t.at ? { map: t.map, x: t.at[0] * 16, y: t.at[1] * 16 } : t.npc || t.event ? questPlace(`${t.map}:${t.npc || t.event}`) : { map: t.map } : null;
  const [m, one] = t.includes(':') ? t.split(':') : [null, t], ids = m ? [m] : [G.map, ...Object.keys(S0.maps).filter(k => k !== G.map)];
  for (const sure of [true, false]) for (const id of ids) { const D = S0.maps[id]; if (!D) continue; if (id === G.map) { const a = actors.find(a => a.kind === 1 && a.id === one && !a.hidden); if (a) return { map: id, x: a.x, y: a.y, who: a }; }
    const n = (D.npcs || []).find(n => n.id === one && (!sure || ok(n.when))); if (n && !(id === G.map && sure)) return { map: id, x: n.at[0] * 16, y: n.at[1] * 16 }; const e = [...(D.events || []), ...(D.chests || [])].find(e => e.id === one && (!sure || ok(e.when))); if (e) return e.at ? { map: id, x: e.at[0] * 16, y: e.at[1] * 16 } : { map: id, x: (e.rect[0] + e.rect[2] / 2) * 16, y: (e.rect[1] + e.rect[3] / 2) * 16 }; }
  return S0.maps[one] ? { map: one } : null;
}
/* 다른 맵이면 그쪽으로 이어지는 첫 출구 */
const mapWays = id => { const D = S0.maps[id] || {}; return [...(D.exits || []), ...(D.events || []).filter(e => e.to)].filter(e => S0.maps[e.to] && ok(e.when)); };
function questWay(to) { const seen = new Set([G.map]), todo = mapWays(G.map).map(e => [e.to, e]); while (todo.length) { const [id, e] = todo.shift(); if (id === to) return e.rect ? { x: (e.rect[0] + e.rect[2] / 2) * 16, y: (e.rect[1] + e.rect[3] / 2) * 16 } : { x: e.at[0] * 16, y: e.at[1] * 16 }; if (seen.has(id)) continue; seen.add(id); for (const n of mapWays(id)) if (!seen.has(n.to)) todo.push([n.to, e]); } return null; }
const QG = { key: '', acc: 0, idle: 0, counts: {}, at: null, side: false, marks: [], top: 40, low: 60,
  /* 상단 글. 바뀐 것이 있을 때만 다시 그린다 */
  show() {
    const o = SYS.quest, k = SYS.hud.quest ? questNow() : null, box = $('qnow'); if (!k) { if (QG.key) { QG.key = ''; QG.counts = {}; } box.hidden = true; return; }
    const D = S0.quests[k], q = G.quests[k], C = o.count ? questCounts(D) : [], done = questAsks(D) && met(D), text = questStep(D, q.step), key = [k, q.step, text, done, ...C.map(c => c.have)].join('|'); box.hidden = false; if (key === QG.key) return; const side = questSide(k);
    const was = QG.key.split('|')[0] === k ? QG.counts : null; QG.key = key; QG.idle = 0; QG.counts = Object.fromEntries(C.map(c => [c.id, c.have])); box.classList.toggle('ready', done && C.length > 0); box.classList.toggle('side', side);
    box.replaceChildren(...(side ? [el('i', 'qs', tr('Side')), ' '] : []), el('span', '', text + (C.length ? ' ' : '')), ...C.map(c => { const s = el('b', 'cnt' + (c.have >= c.n ? ' full' : '')); if (C.length > 1) s.append(c.kill ? el('small', '', MON[c.id] ? MON[c.id].name : c.id) : ITEM[c.id] ? icoEl(c.id, 1) : ''); s.append(`${c.have}/${c.n}`); if (was && c.have > (was[c.id] || 0)) s.classList.add('bump'); return s; }));
    if (was && done && C.length && C.some(c => c.have > (was[c.id] || 0))) sfx('quest'); ui.under();
  },
  /* 1초에 네 번: 개수, 머리 위 표시, 가리킬 곳 */
  tick(dt) {
    QG.idle += dt; if ((QG.acc -= dt) > 0) return; QG.acc = 0.25; QG.show(); const o = SYS.quest, Q = S0.quests || {}; QG.marks = [];
    if (o.marks) for (const k in Q) { const D = Q[k], on = questOn(k), t = !G.quests[k] && D.from && ok(D.when) ? [D.from, '!'] : on && questReady(k) && questBack(D) ? [questBack(D), '?'] : null, p = t && questPlace(t[0]); if (p && p.who) { const m = [p.who, t[1], questSide(k)], i = QG.marks.findIndex(m => m[0] === p.who), old = QG.marks[i], w = m => (m[1] === '?' ? 2 : 0) + (m[2] ? 0 : 1); if (!old) QG.marks.push(m); else if (w(m) > w(old)) QG.marks[i] = m; } }
    QG.at = null; const k = questNow(); if (!k || !o.guide || o.guide === 'off' || o.guide === 'lost' && QG.idle < o.lost) return; const D = Q[k], s = Array.isArray(D.to) ? D.to[G.quests[k].step - 1] : D.to, p = questPlace(questReady(k) && questBack(D) || s); if (!p) return;
    QG.at = p.map === G.map ? p.x === undefined ? null : p : questWay(p.map); QG.side = questSide(k);
    const px = (devicePixelRatio || 1) / SCL, a = $('qnow'), b = $('pad'); QG.top = ((a.hidden ? $('bars').offsetHeight + $('hud').offsetTop : a.offsetTop + a.offsetHeight) + 14) * px; QG.low = b.offsetTop ? (b.offsetTop - 12) * px : H - 20;
  },
  /* 게임 화면 위에 도트로 그린다 */
  draw(c) {
    if (ev.busy || ev.fade > 0 || ui.dark || !G) return; const bob = calm ? 0 : Math.round(Math.sin(T * 4) * 1.4);
    for (const [a, m, z] of QG.marks) if (!a.hidden && !(a.emoT > 0) && actors.includes(a)) c.drawImage(questArt(m, z), Math.round(a.x) - cam.x - 7, Math.round(a.y) - cam.y - a.sheet.h - 13 + (a.id === 'kid' ? 8 : 0) + bob);
    const p = QG.at; if (!p || ui.bossOf()) return; const w = p.who, tx = (w ? w.x : p.x) - cam.x, ty = (w ? w.y : p.y) - cam.y - 8, hx = hero.x - cam.x, hy = hero.y - cam.y - 10, l = 14, r = W - 14, t = QG.top, b = Math.max(t + 30, QG.low), dx = tx - hx, dy = ty - hy, d = Math.hypot(dx, dy);
    if (tx > l && tx < r && ty > t && ty < b) { if (d > 44 && !(w && QG.marks.some(m => m[0] === w))) c.drawImage(questArt(4, QG.side), Math.round(tx) - 8, Math.round(ty) - (w ? 34 : 22) + bob); return; }
    if (d < 30) return; let k = 1; if (dx > 0) k = Math.min(k, (r - hx) / dx); if (dx < 0) k = Math.min(k, (l - hx) / dx); if (dy > 0) k = Math.min(k, (b - hy) / dy); if (dy < 0) k = Math.min(k, (t - hy) / dy); k = Math.max(0, k); const i = Math.round(Math.atan2(dy, dx) / Math.PI * 8 + 16) % 16;
    c.drawImage(questArt(i, QG.side), Math.round(hx + dx * k + dx / d * bob) - 8, Math.round(hy + dy * k + dy / d * bob) - 8);
  } };
/* 금빛 느낌표와 물음표, 열여섯 방향 화살표(0 오른쪽, 4 아래) */
const questPix = {}, questArt = (k, side = false) => questPix[k + (side ? 's' : '')] || (questPix[k + (side ? 's' : '')] = (() => {
  const R = (side ? ['#1c4a7a', '#2a6fae', '#3f9ae0', '#62bdf5', '#9adcff', '#e4f7ff'] : ['#8a4a1c', '#c77a1e', '#f0a82c', '#ffc93f', '#ffdf6e', '#fff4b8']).map(hexRGB); if (typeof k === 'string') { const S = k === '!' ? ['.####', '.####', '.####', '.####', '.####', '..##.', '..##.', '.....', '..##.', '..##.'] : ['.#####..', '#######.', '###.####', '.....###', '...####.', '..####..', '..###...', '........', '..###...', '..###...'], p = new Px(14, 14); if (side) { S.splice(1, 1); S.splice(4, 1); } S.forEach((s, y) => [...s].forEach((h, x) => { if (h === '#' && !(side && k === '!' && x === 1)) p.set(x + (k === '!' ? 4 : 3), y + (side ? 4 : 2), R[s[x - 1] !== '#' && y < 7 ? 5 : y < 3 ? 4 : y < 8 ? 3 : 2]); })); return p.outline(INKC, INKC).canvas(); }
  const p = new Px(17, 17), a = k * Math.PI / 8, c = Math.cos(a), s = Math.sin(a); for (let y = 0; y < 17; y++) for (let x = 0; x < 17; x++) { const u = (x - 8) * c + (y - 8) * s, v = Math.abs(-(x - 8) * s + (y - 8) * c); if (u > -5 && u < 6.2 && v < (6 - u) * 0.62 && u > -5 + Math.max(0, 3.4 - v) * 0.9) p.set(x, y, R[-(x - 8) * 0.4 - (y - 8) > 2.4 ? 5 : y > 10 ? 3 : 4]); } return p.outline(INKC, INKC).canvas(); })());
