/* ───────── 몬스터: 오른쪽을 보는 도트 + 좌우 반전. 열 = 대기2 이동4 공격3 피격1 ───────── */
const MCOL = { idle: [0, 2], walk: [2, 4], attack: [6, 3], hit: [9, 1] };
const MON = {}, MPARTS = {};
const ramp5 = { green: ['#d9f59a', '#7fcf6a', '#3f9a62', '#256a5e', '#173c48'], blue: ['#d2f4f2', '#74c3dd', '#3f86bd', '#2f5690', '#1f2c58'], red: ['#ffe2a0', '#f58f55', '#d24a4a', '#8f2c4c', '#451a3c'], purple: ['#f3c8f0', '#c07cd0', '#824aa6', '#553080', '#2c1a4e'], gray: ['#f6f3e6', '#b9bcc4', '#80839a', '#565676', '#2d2b4a'], brown: ['#f0c890', '#c08a5a', '#8a5a4a', '#5c3a42', '#301f36'], gold: ['#fff6c0', '#f5cc60', '#cf8f42', '#8f5640', '#472a3c'], ice: ['#ffffff', '#c4e8f0', '#82b8d6', '#5078ac', '#283a6a'], dark: ['#a8a2c8', '#6c6594', '#453f6c', '#2c284c', '#171430'], pink: ['#fff0ea', '#f9b8c4', '#dc7294', '#a04274', '#4e2248'] };
/* 색 자리: 1 밝음 2 중간 3 그늘 4 깊은 그늘 5 외곽 / 보조 a b c d / i 흰색 y 노랑 r 붉은 속살 x 검정 */
function defMon(id, name, o) {
  if (o.char) { MON[id] = { id, name, w: 24, h: 32, ...o, drops: o.drops || [] }; delete monCache[id]; return; }
  const R = ramp5[o.ramp], Q = ramp5[o.sub || 'brown'], pal = { 1: R[0], 2: R[1], 3: R[2], 4: R[3], 5: R[4], a: Q[0], b: Q[1], c: Q[2], d: Q[3], e: Q[4], i: '#fffdf0', y: '#ffd95e', r: '#d8495a', x: '#1c1430' };
  const dark = { 1: '5', 2: '5', 3: '5', 4: '5', 5: '5', a: 'e', b: 'e', c: 'e', d: 'e', e: 'e', i: '5', y: '5', r: '5', x: 'x' }, lit = { ...dark, 1: '4', 2: '4', a: 'd', b: 'd' };
  MON[id] = { id, name, w: 32, h: 32, pal, dark, lit, body: o.body, stat: o.stat, ai: o.ai, drops: o.drops || [], fly: o.fly, scale: 1 }; }
MPARTS.slime = { b: A(`
.......222222.......
.....2221122222.....
....211122222223....
...21i1222222233....
...2112222222233....
..2212222x222x233...
..222222xi22xi333...
.2222222xx22xx3334..
.22222222222223334..
.222232222r223333 4.
22223222222223333 44
22222222222233334 44
.333333333333444444.
..3344444444444444..`.replace(/ (4+\.?)/g, '$1')) };
MPARTS.bat = { b: A(`
..2......2..
.232....232.
.2332..2332.
.2222222223.
222122222233
22x22222x233
2rxi222xi233
222222222333
.22rrrrr233.
.22irrri333.
..22222333..
...222333...
....2.33....`), u: A(`
33........
3333......
4333333...
.4333333..
.44333333.
..4433333.
...4.4433.
.......43.`), d: A(`
.......33.
.....3333.
...333333.
..4333333.
.43333333.
43344333..
434..43...
4....4....`), m: A(`
..........
.333......
43333333..
.443333333
..44433333
....44.43.
.......4..`) };
MPARTS.mush = { cap: A(`
.......2222.......
.....2222222......
...22i1222222233..
..2ii112222ii2233.
..2i11222222i22233
.221122222222223334
.22222ii222222333 34
222222i22222ii3333 4
23222222222222333344
.3333333333333333344
..4444444444444444..`.replace(/ (3?4)/g, '$1')), body: A(`
..aabbbbbbbc..
.aaabbbbbbbcc.
.aabxxbbxxbcc.
.aabxibbxibcc.
.arrbbbbbbrrc.
.aabbbccbbbcc.
..abbbbbbbcc..
..aabbbbbccc..`), f1: ['aabb.', 'bbbcc'], f2: ['bbcc', 'bcccc'] };
MPARTS.ghost = { b: A(`
.....1111122.......
...1111111222......
..111i11111222.....
..11i1111111222....
.111111111112222...
.11111xx111xx222...
.11111xi111xi223...
.11111xx111xx223...
.111111111111223...
.1111111xx1112233..
.11111111xx112233..
..11111111112223...
..1111111122233....`), t0: A(`
..111111112223...
...11111112233...
....111111223....
.....1111223.....
.......11223.....
.........223.....
..........33.....`), t1: A(`
..111111112223...
...1111112233....
...111111223.....
...11112223......
...1112233.......
..122.33.........
..23.............`), arm: ['.111', '1122', '223.'] };
MPARTS.boar = { b: A(`
.......4.4.44.............
.....4433343334...........
...223333333333433........
..2222333333333333333.....
.222222223333333333333....
.2222222222233323334233...
2222222222222333333x2233..
2222222222222233333xi22322
2222222222222223333332233r
2322222222222222333322333r
.33222222222222333332ii33.
.3333222222223334333i3344.
..33333333333333443333 44..
...4433333344444.4444.....`.replace(' ', '')), ear: ['.33.', '2333', '.244'], l1: ['333.', '333.', '.344', '.dd.'], l2: ['444.', '444.', '.445', '.dd.'], tail: ['.3', '3.', '.4'] };
MPARTS.wolf = { b: A(`
...................2..2...
...................22.32..
..................2222233.
..............3.222212222.
........2222233221222x223.
.....2222222232221222xi222
...22222222222322122222225
..222222222222233211222ii.
.222222222222233321112rr..
.22222222222223332111i....
.2222222222222333321......
.33222222222233333........
..3331133333334443........
..333..444444.444.........`), jaw: ['2222.', '22225', 'iriri', 'rrrr.', 'i1i..'], l1: ['222.', '223.', '.22.', '.23.', '.222'], l2: ['333.', '334.', '.34.', '.34.', '.333'], tail: A(`
.....3
...333
..2233
.22233
12233.
1133..`), tail2: A(`
12....
11233.
.22333
..2233
....33`) };
MPARTS.skel = { h: A(`
....11111...
..111111112.
.11i11111122
.111111111122
.1111111111 2
.11xxx11xx12.
.11xrx11rx12.
.111xx1xxx2..
..11111x112..
...1i1i1i2..
...2.2.2.2..`.replace(' ', '2')), t: A(`
...1112...
.11.12.12.
..11122...
.1..12..2.
..11122...
....12....
...1122...
..112122..`), arm: ['12.', '.12', '.12', '12.', '11.'], armF: ['12...', '.1122', '...11'], leg: ['12.', '12.', '.12', '.12', '.112'], legB: ['.12', '.12', '12.', '12.', '112'], sw: A(`
.........i
........ib
.......ib.
......ib..
.....ib...
.y..ib....
..yib.....
...yy.....
..d..y....
.d........`), sw2: A(`
......................
y.....................
yiiiiiiiiiiib.........
ybbbbbbbbbbb..........
y.....................`) };
MPARTS.beetle = { b: A(`
.......222222........
.....2221122233......
...22211222323333....
..222112222323333 3..
..221122222323333 33.
.2221222222233333 334
.22222222222233333334
2222222222222333333 44
23322222222333333 3444
.4433333333333344 44..
...444444444444444...`.replace(/ /g, '')), h: A(`
.bb...
bbbbb.
bbxxbb
bbxibc
.bbccc
..ccd.`), horn: A(`
.....a
....ab
...aab
..aab.
aaabb.
abbb..`), leg: ['d..', 'dd.', '.d.', '.dd'], legB: ['..d', '.dd', '.d.', 'dd.'] };
MPARTS.plant = { h: A(`
....333333........
..3322222333......
.332112222233.....
.321122222222 33..
3322222xx222222333.
3222222xi2222223i3
332222222222iii.r..
.33322iirrrr......
.3ii.rrrrrrr......
.33rrrrrrrii......
.3322ii.rr.iii....
..3322222iii22i...
...3332222222233..
.....33333333.....`.replace(/ /g, '')), h2: A(`
.....333333........
...3322222333......
..332112222233.....
..32112222222233...
.332222xx222222233.
.322222xi222222223.
.3322222222222233i.
..3332iririririi...
..33322i2i2i2i33...
...3332222222233...
.....333333333.....`), stem: ['.bb..', '.bbc.', '..bbc', '..bbc', '.bbc.', 'bbc..', 'bbc..'], leaf: A(`
...bb.........bb...
.bbabb..bbc.bbabb..
bbabbbbbbbcbbabbbbc
.bbbbcccbccccbbbcc.
...cc..dddddd..c...`) };
MPARTS.goblin = { h: A(`
.....33333.......
...33222223......
..3221122222.....
33322112222223333
.332222xx22xx233.
..32222yx22yx23..
...222222222223..
...32222222232...
....2iririri2....
.....3333333.....`), t: A(`
..bbbbbbb..
.babbbbbbc.
.bbbbcbbbc.
..ddddddd..
..bbbbbcc..
..bbcbbcc..`), arm: ['22.', '222', '.23', '.22'], armF: ['22...', '22222', '..233'], leg: ['222.', '.33.', '.ddd'], club: A(`
...bbc
..babc
..bbbc
..bbc.
.bbc..
.bc...
.c....`), club2: A(`
..........
.....bbbb.
ccbbbbaabb
.cccccbbcc
......ccc.`) };
MPARTS.spider = { b: A(`
....2222.........
..22222222.......
.2211222223......
22112222r2233....
2212222rr222333..
222222rrr22233bb.
22222rrr222333xbb
.222222r2233bbxib
.3322222333.bxbbc
..33333333..bibc.
.............cicc`), l0: ['..4...4', '.4.4.4.', '4...4..', '4...4..', '4....4.'], l1: ['.4...4.', '4.4.4.4', '4..4...', '.4..4..', '.4...4.'] };
MPARTS.imp = { h: A(`
.a.........a.
.ab.......ab.
..ab22222ab..
...2221223...
..222122223..
..22yx22yx3..
..222222223..
...2iiiii3...
....22233....`), t: ['.2222.', '222233', '2112 33'.replace(' ', ''), '.2233.', '.2.33.', '.3..3.'], wing: ['4....4.', '44..44.', '444444.', '.44444.', '..4.44.'], wing2: ['.......', '...444.', '.44444.', '444444.', '44.444.', '4...4..'], tail: ['r..', '3..', '.33'], arm: ['22', '.2', '2.'], fire: ['..r.', '.ryr', 'ryiy', 'ryyr', '.rr.'] };
const bobs = [0, -1, 0, -1];
const MPOSE = {
  slime(a, f) { const q = a === 'idle' ? [[1, 1], [1.06, .92]][f] : a === 'walk' ? [[1.14, .82], [.9, 1.14], [.96, 1.06], [1.1, .88]][f] : a === 'attack' ? [[1.2, .74], [.84, 1.22], [1.08, .94]][f] : [1.16, .8]; const up = a === 'walk' ? [0, 4, 6, 1][f] : a === 'attack' ? [0, 5, 0][f] : 0; return { L: [['b', 6 + (a === 'attack' ? [-1, 4, 2][f] : 0), 17, {}]], q, up }; },
  bat(a, f) { const w = a === 'hit' ? 'd' : ['u', 'm', 'd', 'm'][a === 'idle' ? f * 2 : a === 'attack' ? [0, 2, 1][f] : f], y = 8 + ({ u: 1, m: 0, d: -1 })[w] + (a === 'attack' ? [-2, 4, 2][f] : 0), x = 10 + (a === 'attack' ? [-1, 3, 1][f] : 0), wy = { u: -3, m: 2, d: 5 }[w]; return { L: [[w, x - 8, y + wy, {}], [w, x + 10, y + wy, { f: 1 }], ['b', x, y, {}]] }; },
  mush(a, f) { const w = a === 'walk', b = w ? bobs[f] : 0, sq = a === 'idle' ? f : 0, t = a === 'attack' ? [2, -2, 0][f] : 0; return { L: [['f1', w && f === 0 ? 7 : 9, 28 - (w && f === 1 ? 1 : 0), {}], ['f2', w && f === 0 ? 18 : 16, 28 - (w && f === 3 ? 1 : 0), {}], ['body', 9, 20 + b, {}], ['cap', 6, 11 + b + sq + t, {}]], q: a === 'attack' && f === 0 ? [1.08, .9] : a === 'hit' ? [1.1, .88] : null }; },
  ghost(a, f) { const y = 4 + (a === 'idle' ? f : a === 'walk' ? [0, 1, 2, 1][f] : 0), x = 7 + (a === 'attack' ? [-2, 3, 2][f] : 0), t = f & 1 ? 't1' : 't0'; return { L: [[t, x - 1, y + 12, {}], ['b', x, y, {}], ['arm', x + 13, y + 8 - (a === 'attack' ? [4, 0, -1][f] : 0), { f: 1 }], ['arm', x + 2, y + 10 - (a === 'attack' ? [4, 0, 0][f] : 0), { f: 1 }]] }; },
  boar(a, f) { const w = a === 'walk' ? f : a === 'attack' ? [0, 1, 3][f] : -1, y = 13 + (w === 1 || w === 3 ? -1 : 0) + (a === 'idle' ? f : 0), x = 3 + (a === 'attack' ? [-2, 3, 2][f] : 0), s = [[3, -2], [0, 0], [-2, 3], [0, 0]][w] || [0, 0]; return { L: [['l2', x + 5 - s[0], 26 - (w === 3 ? 1 : 0), {}], ['l2', x + 14 + s[0], 26 - (w === 1 ? 1 : 0), {}], ['tail', x - 1, y + 4, {}], ['b', x, y, {}], ['l1', x + 3 + s[0], 26 - (w === 1 ? 1 : 0), {}], ['l1', x + 12 - s[0], 26 - (w === 3 ? 1 : 0), {}], ['ear', x + 14, y + 1, {}]] }; },
  wolf(a, f) { const w = a === 'walk' ? f : a === 'attack' ? [0, 1, 3][f] : -1, y = 13 + (w === 1 || w === 3 ? -1 : 0) + (a === 'idle' ? f : 0), x = 4 + (a === 'attack' ? [-2, 1, 0][f] : 0), s = [[4, -3], [1, -1], [-3, 4], [0, 0]][w] || [0, 0], L = [[a === 'idle' && f ? 'tail2' : a === 'walk' ? 'tail2' : 'tail', x - 4, y + 4, {}], ['l2', x + 4 - s[0], 25, {}], ['l2', x + 15 + s[0], 25 - (w === 1 ? 1 : 0), {}], ['b', x, y, {}], ['l1', x + 1 + s[0], 25, {}], ['l1', x + 12 - s[0], 25 - (w === 3 ? 1 : 0), {}]]; if (a === 'attack' && f === 1) L.push(['jaw', x + 22, y + 5, {}]); return { L }; },
  skel(a, f) { const w = a === 'walk' ? f : -1, b = w & 1 && w > 0 ? -1 : 0, br = a === 'idle' ? f : 0, x = a === 'attack' ? [-1, 1, 1][f] : 0, L = [['leg', 11 + (w === 0 ? 2 : w === 2 ? -2 : 0), 26, {}], ['legB', 16 + (w === 0 ? -2 : w === 2 ? 2 : 0), 26, {}], ['arm', 9 + x, 18 + b + br, {}], ['t', 11 + x, 18 + b + br, {}], ['h', 10 + x, 8 + b + br, {}]]; if (a === 'attack') { if (f === 0) L.push(['sw', 17, 6, {}]); else L.push(['armF', 19 + x, 19, {}], ['sw2', f === 1 ? 23 : 22, 18, { sf: 9, sd: 0 }]); } else L.push(['arm', 20 + x, 18 + b + br, {}], ['sw', 20, 14 + b + br, {}]); return { L }; },
  beetle(a, f) { const w = a === 'walk' ? f : 0, y = 17 + (a === 'idle' ? f : a === 'walk' ? (f & 1 ? -1 : 0) : 0), x = 4 + (a === 'attack' ? [-2, 3, 1][f] : 0), k = w & 1; return { L: [['horn', x + 20, y + (a === 'attack' && f === 0 ? 2 : -2), {}], ['h', x + 17, y + 3, {}], [k ? 'leg' : 'legB', x + 3, 26, {}], [k ? 'legB' : 'leg', x + 9, 26, {}], [k ? 'leg' : 'legB', x + 15, 26, {}], ['b', x, y, {}]] }; },
  plant(a, f) { const s = a === 'walk' ? [0, 1, 0, -1][f] : a === 'idle' ? f : a === 'attack' ? [-4, 5, 2][f] : -2, y = 7 + (a === 'idle' ? f : 0) + (a === 'attack' ? [-1, 3, 1][f] : 0); return { L: [['stem', 13 + Math.sign(s), 19, { sf: 0, sd: 0 }], ['leaf', 6, 25, {}], [a === 'attack' && f === 1 || a === 'walk' && f & 1 ? 'h2' : 'h', 6 + s, y, {}]] }; },
  goblin(a, f) { const w = a === 'walk' ? f : -1, b = w === 1 || w === 3 ? -1 : 0, br = a === 'idle' ? f : 0, x = a === 'attack' ? [-1, 2, 1][f] : 0, y = 13 + b + br, L = [['leg', 11 + (w === 0 ? 2 : w === 2 ? -2 : 0), 28 - (w === 1 ? 1 : 0), {}], ['leg', 16 + (w === 0 ? -2 : w === 2 ? 2 : 0), 28 - (w === 3 ? 1 : 0), {}], ['arm', 9 + x, y + 10, {}], ['t', 11 + x, y + 9, {}]]; if (a === 'attack' && f) L.push(['h', 7 + x, y, {}], ['armF', 18 + x, y + 10, {}], ['club2', 21, y + 9, {}]); else L.push(['club', 20, y + (a === 'attack' ? 0 : 5), {}], ['h', 7 + x, y, {}], ['arm', 20 + x, y + (a === 'attack' ? 6 : 10), {}]); return { L }; },
  spider(a, f) { const k = a === 'walk' ? f & 1 : a === 'attack' && f === 1 ? 1 : 0, y = 17 + (a === 'idle' ? f : 0) + (a === 'attack' ? [2, -3, 0][f] : 0), x = 7 + (a === 'attack' ? [-2, 3, 1][f] : 0), l = 'l' + k, m = 'l' + (1 - k); return { L: [[l, x - 5, 24, {}], [m, x + 1, 25, {}], [l, x + 9, 25, { f: 1 }], [m, x + 14, 24, { f: 1 }], ['b', x, y, {}]] }; },
  imp(a, f) { const k = a === 'idle' ? f : f & 1, y = 7 + (a === 'walk' ? [0, 1, 2, 1][f] : k) + (a === 'attack' ? [-2, 1, 0][f] : 0), x = 9 + (a === 'attack' ? [-1, 1, 0][f] : 0), w = k ? 'wing2' : 'wing', L = [[w, x - 4, y + 7, {}], [w, x + 11, y + 7, { f: 1 }], ['tail', x + 1, y + 14, {}], ['t', x + 4, y + 9, {}], ['h', x, y, {}], ['arm', x + 2, y + 10, {}], ['arm', x + 10, y + 10 - (a === 'attack' ? 2 : 0), { f: 1 }]]; if (a === 'attack' && f < 2) L.push(['fire', x + 12, y + 6 - f, {}]); return { L }; }
};
/* 이름, 그림, 색, 능력치, 행동. 스토리 쪽에서 KIT.monster()로 더 늘릴 수 있다 */
const S = (hp, atk, def, spd, exp, gold) => ({ hp, atk, def, spd, exp, gold });
[['slime', 'Green Slime', 'slime', 'green', 'brown', S(10, 4, 0, 22, 4, 3), 'hop', [['jelly', .5]]], ['slime_blue', 'Water Slime', 'slime', 'blue', 'brown', S(14, 5, 1, 24, 6, 4), 'hop', [['jelly', .5], ['potion', .15]]], ['slime_red', 'Fire Slime', 'slime', 'red', 'brown', S(20, 8, 1, 30, 10, 7), 'hop', [['ruby', .08]]], ['slime_gold', 'Golden Slime', 'slime', 'gold', 'brown', S(8, 3, 6, 52, 40, 60), 'flee', [['coin', 1]]],
['bat', 'Cave Bat', 'bat', 'purple', 'brown', S(8, 5, 0, 40, 5, 3), 'fly', [['fang', .3]]], ['bat_red', 'Vampire Bat', 'bat', 'red', 'brown', S(16, 9, 1, 46, 12, 8), 'fly', [['fang', .5]]],
['mush', 'Cap Shroom', 'mush', 'red', 'gold', S(14, 5, 1, 14, 6, 4), 'shoot:spore', [['mushroom', .8]]], ['mush_blue', 'Blue Cap Shroom', 'mush', 'blue', 'ice', S(20, 7, 2, 14, 10, 6), 'shoot:spore', [['mushroom_blue', .7]]],
['ghost', 'White Ghost', 'ghost', 'ice', 'brown', S(16, 7, 0, 26, 9, 5), 'fly', [['ether', .2]]], ['ghost_dark', 'Shade Ghost', 'ghost', 'dark', 'brown', S(26, 11, 1, 30, 18, 12), 'fly', [['ether', .3]]],
['boar', 'Boar', 'boar', 'brown', 'brown', S(26, 8, 2, 26, 12, 6), 'charge', [['meat', .7]]], ['boar_snow', 'Snow Boar', 'boar', 'ice', 'dark', S(34, 10, 3, 28, 18, 10), 'charge', [['meat', .8]]],
['wolf', 'Gray Wolf', 'wolf', 'gray', 'brown', S(20, 9, 1, 44, 12, 5), 'chase', [['fang', .5]]], ['wolf_dark', 'Shadow Wolf', 'wolf', 'dark', 'brown', S(32, 13, 2, 50, 22, 12), 'chase', [['fang', .6]]],
['skeleton', 'Skeleton', 'skel', 'gray', 'brown', S(24, 9, 3, 24, 14, 10), 'chase', [['bone', .8]]], ['skeleton_gold', 'Golden Skeleton', 'skel', 'gold', 'brown', S(44, 14, 5, 28, 30, 40), 'chase', [['bone', .8], ['key', .1]]],
['beetle', 'Horned Beetle', 'beetle', 'blue', 'gray', S(18, 7, 6, 18, 11, 7), 'charge', [['shell', .5]]], ['beetle_red', 'Lava Beetle', 'beetle', 'red', 'dark', S(30, 11, 8, 20, 20, 14), 'charge', [['shell', .6]]],
['plant', 'Snapper Plant', 'plant', 'pink', 'green', S(22, 9, 1, 0, 10, 6), 'root', [['herb', .8]]], ['plant_poison', 'Poison Snapper', 'plant', 'purple', 'green', S(30, 12, 2, 0, 18, 9), 'root:poison', [['herb', .9]]],
['goblin', 'Goblin', 'goblin', 'green', 'brown', S(22, 8, 2, 32, 12, 12), 'chase', [['bread', .3]]], ['goblin_red', 'Goblin Chief', 'goblin', 'red', 'gold', S(48, 13, 4, 36, 32, 40), 'chase', [['bread', .5], ['sapphire', .3]]],
['spider', 'Forest Spider', 'spider', 'dark', 'purple', S(16, 8, 1, 38, 10, 5), 'chase', [['silk', .6]]], ['spider_gold', 'Striped Spider', 'spider', 'gold', 'brown', S(26, 11, 2, 42, 16, 9), 'shoot:web', [['silk', .8]]],
['imp', 'Imp', 'imp', 'red', 'gold', S(22, 10, 1, 30, 16, 12), 'shoot:fire', [['ruby', .15]]], ['imp_ice', 'Frost Imp', 'imp', 'ice', 'blue', S(26, 11, 2, 30, 18, 12), 'shoot:ice', [['sapphire', .15]]]
].forEach(([id, n, body, ramp, sub, stat, ai, drops]) => defMon(id, n, { body, ramp, sub, stat, ai, drops, fly: ai === 'fly' || body === 'imp' }));

/* 큰 몬스터: 코드로 덩어리를 쌓아 그린다 (64×64) */
function rock(p, cx0, cy, rx, ry, R, seed, lim = 1) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx0 - rx); x <= cx0 + rx; x++) { const u = (x - cx0) / rx, v = (y - cy) / ry, e = Math.pow(Math.abs(u), 2.6) + Math.pow(Math.abs(v), 2.6) + (hash(x >> 1, y >> 1, seed) - 0.5) * 0.12; if (e > lim) continue; const fc = Math.floor((u + 1) * 1.6 + v * 0.7 + hash(seed, 1) * 2) + Math.floor((v + 1) * 1.5 - u * 0.4) * 3, l = -u * 0.6 - v * 0.95 + (hash(fc, seed, 3) - 0.5) * 0.65; p.set(x, y, R[l > 0.75 ? 5 : l > 0.25 ? 4 : l > -0.3 ? 3 : l > -0.85 ? 2 : 1]); } }
const BOSS_POSE = (a, f) => ({ b: a === 'idle' ? f : a === 'walk' ? [0, -1, 0, -1][f] : a === 'attack' ? [-2, 2, 1][f] : 1, s: a === 'walk' ? [2, 0, -2, 0][f] : 0, arm: a === 'attack' ? [-14, 7, 5][f] : 0, x: a === 'attack' ? [-2, 3, 2][f] : a === 'hit' ? -2 : 0 });
const BOSS = {
  golem(p, q, R, G) { const { b, s, arm, x } = q; rock(p, 23 + x, 55 - Math.max(0, s), 7, 7, R, 1); rock(p, 41 + x, 55 - Math.max(0, -s), 7, 7, R, 2); rock(p, 11 + x, 36 + b - s, 7, 8, R, 3); rock(p, 10 + x, 47 + b - s, 7, 6, R, 4); rock(p, 32 + x, 36 + b, 17, 14, R, 5); rock(p, 33 + x, 17 + b, 11, 9, R, 6);
    for (const e of [29, 38]) { p.rect(e + x, 16 + b, 4, 3, BLACK); p.rect(e + 1 + x, 16 + b, 3, 2, G[4]); p.set(e + 2 + x, 16 + b, G[5]); } p.rect(27 + x, 13 + b, 17, 2, R[1]); for (const [i, j] of [[28, 33], [29, 34], [30, 35], [31, 36], [32, 35], [33, 34], [34, 35], [35, 36], [36, 37], [32, 38], [31, 40], [33, 31], [34, 30]]) { p.set(i + x, j + b, G[4]); p.set(i + x, j + 1 + b, G[2]); }
    rock(p, 51 + x, 34 + b + s + arm * 0.6, 7, 8, R, 7); rock(p, 51 + x, 46 + b + s + arm, 8, 7, R, 8); for (let i = 0; i < 26; i++) { const X = 16 + hash(i, 3, 8) * 32 | 0, Y = 9 + b + hash(i, 4, 8) * 18 | 0; if (p.a(X, Y) && !p.a(X, Y - 5)) { p.rect(X, Y, 3, 1, (R === RAMP.stone ? RAMP.leaf : G)[4]); p.rect(X, Y + 1, 2, 1, (R === RAMP.stone ? RAMP.leaf : G)[2]); } } p.outline(R[0], R[0]); },
  ent(p, q, R, G) { const { b, s, arm, x } = q, W = RAMP.wood; const limb = (x0, y0, x1, y1, w0, w1) => { const n = 30; for (let i = 0; i <= n; i++) { const t = i / n, X = x0 + (x1 - x0) * t, Y = y0 + (y1 - y0) * t + Math.sin(t * 3.1) * -3, w = w0 + (w1 - w0) * t; for (let k = -w; k <= w; k += 0.5) p.set(X + k, Y, W[k < -w * 0.4 ? 4 : k < w * 0.3 ? 3 : k < w * 0.7 ? 2 : 1]); } };
    limb(25 + x, 50, 15 + x + s, 60, 5, 3); limb(38 + x, 50, 48 + x + s, 60, 5, 3); limb(32 + x, 50, 32 + x - s, 61, 5, 3); limb(20 + x, 38 + b, 6 + x, 42 + b - s, 4, 2);
    for (let y = 26; y < 54; y++) { const w = 12 + Math.abs(y - 40) * 0.14; for (let k = -w; k <= w; k++) { const g = hash((k + 40) >> 1, 1, 9), n = hash(k + 40 >> 1, y >> 3, 9); p.set(32 + x + k, y + b, W[k < -w * 0.55 ? 4 : n > 0.78 ? 1 : g > 0.6 ? 2 : k > w * 0.6 ? 1 : 3]); } }
    for (const e of [27, 37]) { p.rect(e + x, 35 + b, 5, 5, W[0]); p.rect(e + 1 + x, 36 + b, 3, 3, G[3]); p.rect(e + 2 + x, 36 + b, 2, 2, G[5]); p.rect(e - 1 + x, 33 + b + (e < 30 ? 0 : 1), 6, 2, W[0]); } p.rect(33 + x, 40 + b, 2, 4, W[4]); for (let i = 0; i < 15; i++) { p.rect(26 + x + i, 46 + b + (i % 4 < 2 ? 0 : 1), 1, 3, W[0]); if (i % 4 === 1) p.set(26 + x + i, 46 + b, W[5]); }
    limb(43 + x, 38 + b, 57 + x, 42 + b + s + arm * 0.8, 4, 2); limb(57 + x, 42 + b + s + arm * 0.8, 61, 48 + b + arm, 2, 1); limb(55 + x, 43 + b + s + arm * 0.8, 54, 50 + b + arm, 2, 1);
    crown(p, [[32 + x, 13 + b, 12], [18 + x, 18 + b, 9], [46 + x, 18 + b, 9], [25 + x, 24 + b, 8], [40 + x, 24 + b, 8], [32 + x, 21 + b, 8]], R, 4); p.outline(R[0], R[0]); },
  dragon(p, q, R, G) { const { b, s, arm, x } = q, wing = q.b & 1 ? 4 : 0; const fan = (ox, oy, d) => { for (let i = 0; i < 26; i++) for (let j = 0; j < 24; j++) { const u = i / 25, e = 24 * (1 - u * 0.55) - Math.abs(((i + 3) % 8) - 4) * 1.1; if (j > e - u * 6) continue; const sh = (i % 8) === 0 ? 1 : j < 2 ? 4 : j > e * 0.6 ? 1 : 2; p.set(ox + d * i, oy + j - u * 14 + wing * u * 2, G[sh]); } };
    fan(26 + x, 24 + b, -1); for (let i = 0; i < 22; i++) { const w = 4 - i * 0.16, X = 16 - i * 0.7 + x, Y = 52 - Math.sin(i / 7) * 7; for (let k = -w; k <= w; k++) p.set(X, Y + k, R[k < -1 ? 4 : k < 1 ? 3 : 2]); }
    rock(p, 24 + x, 46 + b * 0.5, 14, 11, R, 1); rock(p, 18 + x + s, 56, 6, 5, R, 2); rock(p, 35 + x - s, 57, 6, 4, R, 3); for (let i = 0; i < 9; i++) p.rect(27 + x + (i >> 2), 41 + i * 2 + b * 0.5, 9 - (i >> 1), 1, RAMP.straw[i & 1 ? 4 : 5]);
    for (let i = 0; i < 18; i++) { const t = i / 17, X = 31 + x + t * 9 + Math.sin(t * 3) * 3, Y = 40 + b - t * 20, w = 6 - t * 1.6; for (let k = -w; k <= w; k++) p.set(X + k, Y, k > w * 0.45 ? RAMP.straw[i & 1 ? 3 : 5] : R[k < -w * 0.4 ? 4 : 3]); }
    const hy = 14 + b + (arm > 0 ? 3 : 0); rock(p, 44 + x, hy, 8, 7, R, 6); rock(p, 53 + x, hy + 2, 7, 4, R, 7); p.rect(47 + x, hy + 7 + (arm > 0 ? 3 : 0), 11, 2, R[2]); if (arm > 0) { p.rect(48 + x, hy + 6, 10, 4, RAMP.red[1]); } for (let i = 0; i < 4; i++) p.set(49 + x + i * 3, hy + 6, RAMP.plas[4]); p.rect(45 + x, hy - 2, 4, 3, BLACK); p.rect(46 + x, hy - 2, 3, 2, RAMP.straw[5]); p.set(47 + x, hy - 1, BLACK); p.set(58 + x, hy + 1, R[0]);
    for (let i = 0; i < 9; i++) { p.rect(41 + x - i, hy - 6 - (i >> 1), 2, 2, RAMP.straw[i > 5 ? 3 : 5]); } fan(29 + x, 26 + b, -1); p.outline(R[0], R[0]); }
};
function defBoss(id, name, body, R, G, stat, ai, drops) { MON[id] = { id, name, w: 64, h: 64, boss: true, body, R, G, stat, ai, drops, fly: false }; }
defBoss('golem', 'Moss Golem', 'golem', RAMP.stone, RAMP.teal, S(120, 14, 5, 16, 80, 80), 'boss:rock', [['sapphire', 1]]);
defBoss('golem_lava', 'Lava Golem', 'golem', ['#1c1430', '#2f2342', '#4a3450', '#6b4a5c', '#8f6a6a', '#b89080'].map(hexRGB), RAMP.red, S(200, 20, 8, 18, 160, 150), 'boss:fire', [['ruby', 1]]);
defBoss('ent', 'Thornwood King', 'ent', RAMP.leaf, RAMP.straw, S(150, 13, 3, 16, 100, 100), 'boss:leaf', [['emerald', 1]]);
defBoss('ent_dead', 'Withered King', 'ent', RAMP.pink, RAMP.red, S(220, 18, 4, 20, 180, 160), 'boss:leaf', [['ruby', 1]]);
defBoss('dragon', 'Sunset Wyvern', 'dragon', RAMP.red, RAMP.straw, S(280, 22, 7, 24, 300, 300), 'boss:fire', [['dragon_scale', 1]]);
defBoss('dragon_ice', 'Frost Wyvern', 'dragon', RAMP.blue, ['#283a6a', '#5078ac', '#82b8d6', '#a8d4e6', '#c4e8f0', '#ffffff'].map(hexRGB), S(280, 22, 7, 24, 300, 300), 'boss:ice', [['dragon_scale', 1]]);
/* 훈련용 허수아비: 제자리에 서서 맞기만 하고(keep: 쓰러지지 않는다), 붉은 쪽은 다가온 사람을 때린다. 그림은 배경 물건의 허수아비를 쓴다 */
for (const [id, name, ai, atk, tint] of [['dummy', 'Training dummy', 'still', 0, null], ['dummy_red', 'Sparring dummy', 'root', 7, 'rgba(226,74,52,.42)']]) MON[id] = { id, name, w: 32, h: 40, prop: true, keep: true, tint, stat: S(300, atk, 0, 0, 0, 0), ai, drops: [], fly: false, scale: 1 };
const propSheet = M => { const c = mk(320, 160), g = cx(c), D = PROP.dummy; for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) { const o = D[i === 9 ? 1 : i > 5 ? [0, 2, 2, 1][i - 5] : 0], dx = i === 9 ? 1 : i > 6 && i < 9 ? [0, 0, 3, -3][r] : 0; g.drawImage(o, i * 32 + 3 + dx, r * 40 + 5); } if (M.tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = M.tint; g.fillRect(0, 0, 320, 160); g.globalCompositeOperation = 'source-over'; } const sil = mk(320, 160), sg = cx(sil); sg.drawImage(c, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillRect(0, 0, 320, 160); return { c, sil, n: 10, w: 32, h: 40, colors: [] }; };
const monCache = {};
let monSheet = function (id) {
  if (monCache[id]) return monCache[id]; const M = MON[id], seq = []; for (const a of ['idle', 'walk', 'attack', 'hit']) for (let f = 0; f < MCOL[a][1]; f++) seq.push([a, f]);
  if (M.boss) { const c = mk(640, 128), s = mk(640, 128), g = cx(c), sg = cx(s); seq.forEach(([a, f], i) => { const p = new Px(64, 64); BOSS[M.body](p, BOSS_POSE(a, f), M.R, M.G); const k = p.canvas(); for (const [h, m] of [[g, 0], [sg, 1]]) { h.setTransform(1, 0, 0, 1, 0, 0); h.drawImage(k, i * 64, 0); h.setTransform(-1, 0, 0, 1, i * 64 + 64, 0); h.drawImage(k, 0, 64); } }); sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillRect(0, 0, 640, 128); return monCache[id] = { c, sil: s, n: 10, w: 64, h: 64, colors: [] }; }
  const F = [seq.map(([a, f]) => { const o = MPOSE[M.body](a, f), L = o.up ? o.L.map(l => [l[0], l[1], l[2] - o.up, l[3]]) : o.L; return composeKeys(L, MPARTS[M.body], M, 32, 32, o.q); })];
  return monCache[id] = keysToCanvas(F, 2, 32, 32, M.pal, 1);
};
