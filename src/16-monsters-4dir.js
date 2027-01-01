/* ───────── 몬스터 앞·뒤 모습 ─────────
   행 순서는 인물과 같다: 앞, 뒤, 오른쪽, 왼쪽(반전). 앞모습은 왼쪽 절반을 그리고 접은 뒤 빛 방향에 맞춰 오른쪽을 한 단계 어둡게 */
const mir = (s, mid, keep) => A(s).map((r, i) => { const m = keep ? {} : { 1: '2', a: 'b' }, L = [...r], Rr = L.slice().reverse().map(c => m[c] || c); const o = L.concat(mid ? [mid[i] || L[L.length - 1]] : [], Rr); let k = 0; for (let j = o.length - 1; j >= 0 && k < 2; j--) if (o[j] !== '.') { o[j] = { 2: '3', b: 'c', 3: '4' }[o[j]] || o[j]; k++; } return o.join(''); });
const wipe = (a, m) => a.map(r => [...r].map(c => m[c] || c).join('')), P1 = MPARTS;
/* 원래 정면에 가까운 몸은 얼굴 자리만 옮긴다 */
P1.slime.none = wipe(P1.slime.b, { x: '2', i: '2', r: '2' }); P1.slime.none[3] = '...21i1222222233....'; P1.slime.ff = ['xx....xx', 'xi....xi', 'xx....xx', '...rr...'];
P1.bat.none = wipe(P1.bat.b, { x: '2', r: '3', i: '3' }); P1.bat.side = A(`
.....2..2..
....23..32.
...232.232.
..222222222
.2222222222
.2222222x22
.222222xi23
.2222222222
..222222rrr
..33222irri
...3322222.
....33333..
.....33....`);
P1.mush.bodyN = wipe(P1.mush.body, { x: 'b', i: 'b', r: 'b' }); P1.mush.bodyS = A(`
..aabbbbbbbc..
.aaabbbbbbbcc.
.aabbbxxbbxxc.
.aabbbxibbxic.
.aabbbrbbbbrc.
.aabbbbbccbcc.
..abbbbbbbcc..
..aabbbbbccc..`);
P1.ghost.none = wipe(P1.ghost.b, { x: '1' }); P1.ghost.none[2] = '..111i11111222.....'; P1.ghost.face = ['xx....xx', 'xi....xi', 'xx....xx', '........', '...xx...', '...xx...'];
P1.imp.hN = wipe(P1.imp.h, { y: '2', x: '2', i: '2' }); P1.imp.hS = A(`
..a......a...
..ab.....ab..
...ab2222ab..
...2221222...
..222122222..
..222222yx2y.
..222222yx2y.
...2222222i..
....222233...`);
P1.plant.hF = mir(`
....3333
..332222
.3322112
.3221222
332xx222
322xi222
32222222
.3iririr
.3rrrrrr
.32rrrrr
.332irir
...33222
.....333`); P1.plant.hC = mir(`
....3333
..332222
.3322112
.3221222
332xx222
322xi222
32222222
.32i2i2i
.33i3i3i
..332222
....3333`); P1.plant.hN = mir(`
....3333
..332222
.3322112
.3221222
33222222
32222222
32222222
.3222222
.3322222
..332222
....3333`);
P1.skel.hF = mir(`
..1111
.11111
.1i111
111111
11xxx1
11xrx1
.11111
..111x
..1i1i
...2.2`, null, 1); P1.skel.hN = mir(`
..1111
.11111
.1i111
111111
111111
111111
.11112
..1112
...222`, null, 1); P1.skel.tN = ['..1112..', '.1.12.2.', '.11122..', '.1.12.2.', '..1122..', '...12...', '..1122..', '.112122.'];
P1.goblin.hF = mir(`
....3333
...33222
3..32211
33332211
.3322222
..32xx22
..32yx22
...22222
...32222
....2iri
.....333`); P1.goblin.hN = mir(`
....3333
...33222
3..32211
33332211
.3322222
..322222
..322222
...22222
...33222
....3333`);
P1.boar.hF = mir(`
.....4.4
....4333
.3.33333
333.3322
.3332222
.4322222
.32xx222
.32xi222
.3222222
.i322333
.ii33rr3
..i34rx3
...43rr3
....4444`); P1.boar.bF = mir(`
...33333
.3332222
33222222
33222222
33222222
.3322222
..444444`); P1.boar.bN = mir(`
....4.4.
...43333
.3333332
33332222
33222222
33222222
33222222
33222222
.3322222
.4332222
..433333
...44444`);
P1.wolf.hF = mir(`
..2.....
.232....
.2332...
.2332222
.2222221
.2222211
22xx2211
22xi2211
.2222111
..221111
...211xx
...2111x
....1rrr
.....111`, null, 1); P1.wolf.hN = mir(`
..2.....
.232....
.2222...
.2222222
.2222222
.2222222
.2222222
..222222
...22222`, null, 1); P1.wolf.bF = mir(`
.222221
2222211
2222211
2222211
.222211
..22221`, null, 1); P1.wolf.bN = mir(`
...2222
..22222
.222221
.222222
2222222
2222222
2222223
.222233`, null, 1); P1.wolf.tN = ['.444.', '42234', '42234', '42234', '42234', '41134', '.414.']; P1.wolf.tN2 = ['.444..', '42234.', '422334', '.42234', '..4234', '..4114', '...44.']; P1.wolf.leg = ['222', '223', '223', '22.', '122'];
P1.beetle.shF = mir(`
....2222
..222112
.2221122
22211222
22222222
22222222
.3333333
..444444`, '33333334'); P1.beetle.shN = mir(`
....2222
..222112
.2221122
22211222
22112222
22122222
22222222
22222222
.2222222
.3333333
..444444`, '33333333334'); P1.beetle.hF = mir(`
..bb
.bbb
bxxb
bxib
bbbb
.ccc`); P1.beetle.hnF = ['a.....a', 'ab...ab', 'aab.abb', '.aabab.', '..abb..', '..abb..', '...b...']; P1.beetle.hnN = ['a.....a', 'ab...ab', '.ab.ab.', '..aab..'];
P1.spider.aF = mir(`
...2222
.222112
2221122
2222222
2222222
.222222
..33333`); P1.spider.hF = mir(`
.bbb
bbxb
bxib
bbbb
.cbb
.i.c`); P1.spider.aN = mir(`
...2222
.222112
2221122
222222r
22222rr
22222rr
222222r
2222222
.222222
..33333`); P1.spider.hN = ['.bbbb.', 'bbbbbc'];
/* 앞(d=1)과 뒤(d=-1) 자세 */
const MPOSE_FB = {
  slime(a, f, d) { const o = MPOSE.slime(a, f), x = 6, L = [['none', x, 17 + (a === 'attack' && f === 1 ? d * 2 : 0), {}]]; if (d > 0) L.push(['ff', 12, 21 + (a === 'attack' && f === 1 ? 2 : 0), {}]); return { L, q: o.q, up: o.up }; },
  bat(a, f, d) { const o = MPOSE.bat(a, f), atk = a === 'attack' ? [-1, 3, 1][f] : 0; return { L: o.L.map(([n, x, y, q]) => [n === 'b' && d < 0 ? 'none' : n, x - atk + (a === 'attack' ? 0 : 0), y + (a === 'attack' ? atk * (d - 1) : 0), q]) }; },
  mush(a, f, d) { const o = MPOSE.mush(a, f); return { L: o.L.map(([n, x, y, q]) => [n === 'body' && d < 0 ? 'bodyN' : n, x, y, q]), q: o.q }; },
  ghost(a, f, d) { const y = 4 + (a === 'idle' ? f : a === 'walk' ? [0, 1, 2, 1][f] : 0) + (a === 'attack' ? [-2, 3, 1][f] * (d > 0 ? 1 : -0.6) | 0 : 0), t = f & 1 ? 't1' : 't0', r = a === 'attack' ? [3, 0, 0][f] : 0, L = [[t, 6, y + 12, {}], ['none', 7, y, {}], ['arm', 5, y + 9 - r, {}], ['arm', 21, y + 9 - r, { f: 1 }]]; if (d > 0) L.push(['face', 12, y + 4, {}]); return { L }; },
  imp(a, f, d) { const o = MPOSE.imp(a, f), L = o.L.filter(l => l[0] !== 'fire').map(([n, x, y, q]) => [n === 'h' && d < 0 ? 'hN' : n, x, y, q]); if (d < 0) { const w = L.filter(l => /wing/.test(l[0])), r = L.filter(l => !/wing/.test(l[0])); return { L: [...r, ...w.map(([n, x, y, q]) => [n, x + (q.f ? -2 : 2), y, q])] }; } if (a === 'attack' && f < 2) L.push(['fire', 14, L.find(l => l[0] === 'h')[2] + 9 + f, {}]); return { L }; },
  plant(a, f, d) { const y = 7 + (a === 'idle' ? f : 0) + (a === 'attack' ? [-2, 4, 1][f] : 0), s = a === 'walk' ? [0, 1, 0, -1][f] : 0; return { L: [['stem', 13, 19, {}], ['leaf', 6, 25, {}], [d < 0 ? 'hN' : a === 'attack' && f === 1 || a === 'walk' && f & 1 ? 'hC' : 'hF', 8 + s, y, {}]] }; },
  skel(a, f, d) { const w = a === 'walk' ? f : -1, b = w === 1 || w === 3 ? -1 : 0, br = a === 'idle' ? f : 0, at = a === 'attack' ? f : -1, y = 18 + b + br + (at === 1 ? d : 0), L = [], sx = d > 0 ? 20 : 2, sw = () => at === 0 ? ['sw', sx - 1, 6, d > 0 ? {} : { f: 1 }] : at > 0 ? ['sw', sx - (d > 0 ? 3 : -1), 21, d > 0 ? { v: 1 } : { v: 1, f: 1 }] : ['sw', sx, 14 + b + br, d > 0 ? {} : { f: 1 }]; if (d < 0) L.push(sw()); L.push(['leg', 11, 26 - (w === 0 ? 1 : 0), {}], ['legB', 17, 26 - (w === 2 ? 1 : 0), {}], ['arm', 8, y, {}], [d > 0 ? 't' : 'tN', 11, y, {}], ['arm', 20, y, { f: 1 }], [d > 0 ? 'hF' : 'hN', 10, y - 10, {}]); if (d > 0) L.push(sw()); return { L }; },
  goblin(a, f, d) { const w = a === 'walk' ? f : -1, b = w === 1 || w === 3 ? -1 : 0, br = a === 'idle' ? f : 0, at = a === 'attack' ? f : -1, y = 13 + b + br + (at === 1 ? d : 0), cx1 = d > 0 ? 21 : 4, cl = () => at > 0 ? ['club', cx1, y + 11, { v: 1 }] : ['club', cx1, y + (at === 0 ? -1 : 4), d > 0 ? {} : { f: 1 }], L = []; if (d < 0) L.push(cl()); L.push(['leg', 11, 28 - (w === 0 ? 1 : 0), {}], ['leg', 17, 28 - (w === 2 ? 1 : 0), {}], ['arm', 8, y + 10 - (at === 0 && d < 0 ? 3 : 0), {}], ['arm', 20, y + 10 - (at === 0 && d > 0 ? 3 : 0), { f: 1 }], ['t', 10, y + 9, {}], [d > 0 ? 'hF' : 'hN', 8, y, {}]); if (d > 0) L.push(cl()); return { L }; },
  boar(a, f, d) { const w = a === 'walk' ? f : a === 'attack' ? [0, 1, 3][f] : -1, y = 12 + (w === 1 || w === 3 ? -1 : 0) + (a === 'idle' ? f : 0), h = a === 'attack' ? [-2, 3, 1][f] : 0, l = w === 0 ? 1 : 0, r = w === 2 ? 1 : 0; return d > 0 ? { L: [['bF', 8, y - 2, {}], ['l1', 10, 26 - l, {}], ['l1', 18, 26 - r, {}], ['hF', 8, y + 1 + h, {}]] } : { L: [['l1', 10, 26 - l, {}], ['l1', 18, 26 - r, {}], ['bN', 8, y + 3 - (h > 0 ? 1 : 0), {}], ['tail', 15 + (f & 1), y + 8, {}]] }; },
  wolf(a, f, d) { const w = a === 'walk' ? f : a === 'attack' ? [0, 1, 3][f] : -1, y = 9 + (w === 1 || w === 3 ? -1 : 0) + (a === 'idle' ? f : 0), h = a === 'attack' ? [-2, 3, 1][f] : 0, l = w === 0 ? 1 : 0, r = w === 2 ? 1 : 0; return d > 0 ? { L: [['tN', 19 + (f & 1), y + 4, { v: 1 }], ['bF', 9, y + 11, {}], ['leg', 10, 25 - l, {}], ['leg', 19, 25 - r, {}], ['hF', 8, y + h, {}]] } : { L: [['hN', 8, y - (h > 0 ? 1 : 0), {}], ['leg', 10, 25 - l, {}], ['leg', 19, 25 - r, {}], ['bN', 9, y + 8, {}], [f & 1 ? 'tN2' : 'tN', 14, y + 9, {}]] }; },
  beetle(a, f, d) { const k = a === 'walk' ? f & 1 : 0, y = 15 + (a === 'idle' ? f : a === 'walk' ? -(f & 1) : 0), h = a === 'attack' ? [-1, 3, 1][f] : 0, legs = [[k ? 'leg' : 'legB', 6, 22 + k, {}], [k ? 'legB' : 'leg', 6, 26, {}], [k ? 'legB' : 'leg', 23, 22 + (1 - k), { f: 1 }], [k ? 'leg' : 'legB', 23, 26, { f: 1 }]]; return d > 0 ? { L: [...legs, ['shF', 7, y, {}], ['hF', 12, y + 7 + h, {}], ['hnF', 12, y + 1 + h, {}]] } : { L: [['hnN', 12, y - 3 - (h > 0 ? 1 : 0), {}], ...legs, ['shN', 7, y, {}]] }; },
  spider(a, f, d) { const k = a === 'walk' ? f & 1 : a === 'attack' && f === 1 ? 1 : 0, y = 13 + (a === 'idle' ? f : 0), h = a === 'attack' ? [-1, 3, 1][f] : 0, l = 'l' + k, m = 'l' + (1 - k), legs = [[l, 3, 22, {}], [m, 6, 25, {}], [l, 19, 25, { f: 1 }], [m, 22, 22, { f: 1 }]]; return d > 0 ? { L: [['aF', 9, y, {}], ...legs, ['hF', 12, y + 7 + h, {}]] } : { L: [['hN', 13, y + 1 - (h > 0 ? 2 : 0), {}], ...legs, ['aN', 9, y + 2, {}]] }; }
};
{ const o = MPOSE.bat; MPOSE.bat = (a, f) => { const r = o(a, f), b = r.L[2], w = r.L[0][0]; return { L: [[w, b[1] + 6, r.L[1][2], { f: 1 }], ['side', b[1] + 1, b[2], {}], [w, b[1] - 6, r.L[0][2], {}]] }; }; const m = MPOSE.mush; MPOSE.mush = (a, f) => { const r = m(a, f); return { ...r, L: r.L.map(l => l[0] === 'body' ? ['bodyS', ...l.slice(1)] : l) }; }; const i = MPOSE.imp; MPOSE.imp = (a, f) => { const r = i(a, f); return { L: r.L.map(l => l[0] === 'h' ? ['hS', ...l.slice(1)] : l).filter((l, k) => k !== 1) }; }; MPOSE_FB.imp = ((fb) => (a, f, d) => { MPOSE.imp = i; const r = fb(a, f, d); MPOSE.imp = side; return r; })(MPOSE_FB.imp); const side = MPOSE.imp; MPOSE_FB.bat = (fb => (a, f, d) => { const s = MPOSE.bat; MPOSE.bat = o; const r = fb(a, f, d); MPOSE.bat = s; return r; })(MPOSE_FB.bat); MPOSE_FB.mush = (fb => (a, f, d) => { const s = MPOSE.mush; MPOSE.mush = m; const r = fb(a, f, d); MPOSE.mush = s; return r; })(MPOSE_FB.mush); }
/* 보스 앞·뒤: v = 1 앞, -1 뒤, 0 옆 */
const BOSS_FB = {
  golem(p, q, R, G, v) { const { b, s, arm } = q, a1 = v > 0 ? arm : -Math.max(0, -arm); const foot = (x, k) => rock(p, x, 55 - Math.max(0, k), 7, 7, R, x); foot(23, s); foot(41, -s); const armL = (x, k, sd) => { rock(p, x, 34 + b + k * 0.6, 7, 8, R, sd); rock(p, x + (x < 32 ? -1 : 1), 46 + b + k, 7, 7, R, sd + 1); }; if (v < 0) { armL(12, a1 + s, 7); armL(52, a1 - s, 9); } rock(p, 32, 36 + b, 17, 14, R, 5); if (v > 0) { armL(12, a1 + s, 7); armL(52, a1 - s, 9); } rock(p, 32, 17 + b, 11, 9, R, 6);
    for (let i = 0; i < (v > 0 ? 26 : 60); i++) { const X = 15 + hash(i, 3, 8) * 34 | 0, Y = 9 + b + hash(i, 4, 8) * (v > 0 ? 18 : 30) | 0; if (p.a(X, Y)) { p.rect(X, Y, 3, 1, (R === RAMP.stone ? RAMP.leaf : G)[4]); p.rect(X, Y + 1, 2, 1, (R === RAMP.stone ? RAMP.leaf : G)[2]); } } 
    if (v > 0) { for (const e of [24, 36]) { p.rect(e, 16 + b, 4, 3, BLACK); p.rect(e + (e < 30 ? 1 : 0), 16 + b, 3, 2, G[4]); p.set(e + 1, 16 + b, G[5]); } p.rect(23, 13 + b, 18, 2, R[1]); for (const [i, j] of [[27, 33], [28, 34], [29, 35], [30, 36], [31, 35], [32, 34], [33, 35], [34, 36], [35, 37], [31, 38], [30, 40], [32, 31], [33, 30]]) { p.set(i, j + b, G[4]); p.set(i, j + 1 + b, G[2]); } } else { for (let i = 0; i < 9; i++) p.rect(31 + (i % 2), 26 + i * 2 + b, 2, 1, R[1]); p.rect(22, 30 + b, 7, 1, R[1]); p.rect(36, 34 + b, 8, 1, R[1]); }
    p.outline(R[0], R[0]); },
  dragon(p, q, R, G, v) { const { b, s, arm } = q, wing = (q.b & 1) * 4, fan = (ox, oy, d) => { for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) { const u = i / 23, e = 24 * (1 - u * 0.5) - Math.abs(((i + 3) % 8) - 4) * 1.1; if (j > e - u * 6) continue; p.set(ox + d * i, oy + j - u * 13 + wing * u * 2, G[(i % 8) === 0 ? 1 : j < 2 ? 4 : j > e * 0.6 ? 1 : 2]); } }; const wings = () => { fan(25, 25 + b, -1); fan(39, 25 + b, 1); };
    if (v > 0) { wings(); for (let i = 0; i < 16; i++) { const w = 3.5 - i * 0.2, X = 44 + Math.sin(i / 5) * 7, Y = 56 - i; for (let k = -w; k <= w; k++) p.set(X + k, Y, R[k < 0 ? 4 : 2]); } rock(p, 32, 45 + b * 0.5, 14, 12, R, 1); rock(p, 21, 57 - Math.max(0, s), 6, 4, R, 2); rock(p, 43, 57 - Math.max(0, -s), 6, 4, R, 3); for (let i = 0; i < 11; i++) { const w = 7 - Math.abs(i - 4) * 0.5; p.rect(32 - w, 35 + i * 2 + b * 0.5, w * 2, 1, RAMP.straw[i & 1 ? 4 : 5]); } for (let i = 0; i < 14; i++) for (let k = -6; k <= 6; k++) p.set(32 + k, 34 + b - i, Math.abs(k) < 3 ? RAMP.straw[i & 1 ? 3 : 5] : R[k < 0 ? 4 : 2]); const hy = 15 + b + Math.max(0, arm); rock(p, 32, hy, 10, 8, R, 6); rock(p, 32, hy + 7, 7, 5, R, 7); if (arm > 0) { p.rect(27, hy + 9, 10, 5, RAMP.red[1]); p.rect(29, hy + 11, 6, 2, RAMP.red[4]); } for (let i = 0; i < 4; i++) p.rect(27 + i * 3, hy + (arm > 0 ? 9 : 10), 1, 2, RAMP.plas[4]); for (const e of [24, 36]) { p.rect(e, hy - 2, 4, 3, BLACK); p.rect(e, hy - 2, 3, 2, RAMP.straw[5]); p.set(e + (e < 30 ? 2 : 1), hy - 1, BLACK); } p.set(29, hy + 6, R[0]); p.set(34, hy + 6, R[0]); for (const d of [-1, 1]) for (let i = 0; i < 9; i++) p.rect(32 + d * (6 + (i >> 1)) - 1, hy - 7 - i * 0.8, 2, 2, RAMP.straw[i > 5 ? 3 : 5]); }
    else { rock(p, 21, 57 - Math.max(0, s), 6, 4, R, 2); rock(p, 43, 57 - Math.max(0, -s), 6, 4, R, 3); const hy = 14 + b - (arm > 0 ? 2 : 0); for (const d of [-1, 1]) for (let i = 0; i < 9; i++) p.rect(32 + d * (6 + (i >> 1)) - 1, hy - 7 - i * 0.8, 2, 2, RAMP.straw[i > 5 ? 3 : 5]); rock(p, 32, hy, 10, 8, R, 6); for (let i = 0; i < 16; i++) for (let k = -6; k <= 6; k++) p.set(32 + k, hy + 5 + i, R[k < -2 ? 4 : k < 2 ? 3 : 2]); rock(p, 32, 45 + b * 0.5, 14, 12, R, 1); wings(); for (let i = 0; i < 26; i++) { const w = 4.5 - i * 0.14, X = 32 + Math.sin(i / 6 + s * 0.3) * 5, Y = 40 + i * 0.85; for (let k = -w; k <= w; k++) p.set(X + k, Y, R[k < -1 ? 5 : k < 1 ? 4 : 2]); } for (let i = 0; i < 12; i++) p.rect(31, hy - 3 + i * 3.6, 3, 2, RAMP.straw[i & 1 ? 3 : 5]); } p.outline(R[0], R[0]); }
};
{ const ent = BOSS.ent; BOSS_FB.ent = (p, q, R, G, v) => { if (v > 0) return ent(p, { ...q, x: 0 }, R, G); const W = RAMP.wood; ent(p, { ...q, x: 0, arm: Math.min(0, q.arm) }, R, G); const b = q.b; for (let y = 31; y < 52; y++) for (let k = -10; k <= 10; k++) { const n = hash(k + 40 >> 1, y >> 3, 19), g1 = hash((k + 40) >> 1, 1, 19); p.set(32 + k, y + b, W[k < -6 ? 4 : n > 0.8 ? 1 : g1 > 0.6 ? 2 : k > 6 ? 1 : 3]); } for (let y = 38; y < 46; y++) for (let x = 28; x < 36; x++) if (Math.hypot(x - 31.5, (y - 41.5) * 0.9) < 3.6) p.set(x, y + b, W[Math.hypot(x - 31.5, (y - 41.5) * 0.9) < 2 ? 0 : 1]); crown(p, [[24, 27 + b, 7], [40, 27 + b, 7], [32, 28 + b, 7]], R, 9); }; BOSS.ent = (p, q, R, G) => { const t = new Px(64, 64); ent(t, q, R, G); const W = RAMP.wood, b = q.b, x0 = q.x; ent(p, q, R, G); for (let y = 32; y < 51; y++) for (let k = -10; k <= 11; k++) { const g1 = hash((k + 40) >> 1, 1, 9), n = hash(k + 40 >> 1, y >> 3, 9); p.set(32 + x0 + k, y + b, W[k < -6 ? 4 : n > 0.78 ? 1 : g1 > 0.6 ? 2 : 3]); } const e = 33 + x0; for (const i of [e, e + 8]) { p.rect(i, 35 + b, 4, 5, W[0]); p.rect(i + 1, 36 + b, 3, 3, G[3]); p.rect(i + 2, 36 + b, 2, 2, G[5]); p.rect(i - 1, 33 + b, 5, 2, W[0]); } p.rect(e + 6, 40 + b, 5, 3, W[4]); p.rect(e + 6, 42 + b, 5, 1, W[1]); for (let i = 0; i < 11; i++) { p.rect(e + i, 46 + b, 1, 3, W[0]); if (i % 4 === 1) p.set(e + i, 46 + b, W[5]); } }; }
monSheet = function (id) {
  if (MON[id].prop) return monCache[id] || (monCache[id] = propSheet(MON[id]));
  if (monCache[id]) return monCache[id]; const M1 = MON[id], seq = []; for (const a of ['idle', 'walk', 'attack', 'hit']) for (let f = 0; f < MCOL[a][1]; f++) seq.push([a, f]);
  if (M1.boss) { const c = mk(640, 256), s = mk(640, 256), g1 = cx(c), sg1 = cx(s); seq.forEach(([a, f], i) => { for (const [row, v] of [[0, 1], [1, -1], [2, 0]]) { const p = new Px(64, 64), q = BOSS_POSE(a, f); if (v) BOSS_FB[M1.body](p, q, M1.R, M1.G, v); else BOSS[M1.body](p, q, M1.R, M1.G); const k = p.canvas(); for (const h of [g1, sg1]) { h.setTransform(1, 0, 0, 1, 0, 0); h.drawImage(k, i * 64, row * 64); if (row === 2) { h.setTransform(-1, 0, 0, 1, i * 64 + 64, 0); h.drawImage(k, 0, 192); } } } }); sg1.setTransform(1, 0, 0, 1, 0, 0); sg1.globalCompositeOperation = 'source-in'; sg1.fillRect(0, 0, 640, 256); return monCache[id] = { c, sil: s, n: 10, w: 64, h: 64, colors: [] }; }
  const mkF = fn => seq.map(([a, f]) => { const o = fn(a, f), L = o.up ? o.L.map(l => [l[0], l[1], l[2] - o.up, l[3]]) : o.L; return composeKeys(L, MPARTS[M1.body], M1, 32, 32, o.q); }), B3 = M1.body; return monCache[id] = keysToCanvas([mkF((a, f) => MPOSE_FB[B3](a, f, 1)), mkF((a, f) => MPOSE_FB[B3](a, f, -1)), mkF(MPOSE[B3])], 4, 32, 32, M1.pal, 3);
};
