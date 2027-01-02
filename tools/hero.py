"""Makes docs/images/battle.gif, the clip at the top of README: a silver-haired swordsman against a dragon in a starlit field.
Time is stepped by hand, one picture at a time, and read straight from the game's canvas, so it is smooth on any computer.
Usage: python3 tools/hero.py [folder for single frames]"""
import base64, io, os, sys
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); OUT = R + '/docs/images/battle.gif'
W, H, UP, MS, SEC = 300, 216, 2, 70, 9.94; KEEP = 18

page = open(R + '/kit.html', encoding='utf8').read()
def swap(a, b):
    global page
    assert page.count(a) == 1, a; page = page.replace(a, b)
swap('function loop(t) { requestAnimationFrame(loop);', 'function loop(t) { if (!window.MANUAL) requestAnimationFrame(loop);')
swap("sw = Math.min(innerWidth, Math.round(vh * 0.64)); SCL = Math.max(1, Math.round(sw * dpr / 180));", 'sw = innerWidth; SCL = 2;')
swap('function hurtHero(dmg, fx0, fy, force) {', 'function hurtHero(dmg, fx0, fy, force) { return;')      # an actor who never flinches

STAGE = r"""() => {
  const w = 44, h = 32, cx = 22, cy = 16, G0 = Array.from({ length: h }, () => Array(w).fill('m')), n = (x, y, s) => Math.sin(x * 0.9 + s) * 0.5 + Math.sin(y * 1.3 + s * 2) * 0.5;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = Math.hypot((x - cx) / 1.5, y - cy), lake = Math.hypot((x - 13.2) / 1.5, y - 23.4) + n(x, y, 1) * 0.5, pond = Math.hypot((x - 31.5) / 1.5, y - 8.6) + n(x, y, 4) * 0.5;
    if (n(x / 2.4, y / 2, 3) > 0.42) G0[y][x] = '.';
    if (Math.abs(d - 3.6 + n(x, y, 7) * 0.35) < 0.62 || d < 1.1) G0[y][x] = 'p';
    if (lake < 4.1 || pond < 2.9) G0[y][x] = '~';
  }
  const O = [
    ['blossom1', 12.4, 12.6], ['blossom2', 14.9, 10.8], ['blossom3', 30.9, 14.2], ['blossom1', 32, 18.6], ['blossom2', 29.6, 22.2], ['blossom3', 20.4, 9.9], ['blossom2', 11.6, 17.4], ['blossom1', 25.6, 24.6], ['blossom3', 9.4, 14.8], ['blossom1', 17.6, 8.6], ['blossom2', 35, 16],
    ['crystal_blue', 17.1, 11.7], ['crystal_violet', 18.3, 11.2], ['crystal_blue', 30.2, 19.6], ['crystal_pink', 31.1, 20.2], ['crystal_violet', 13.1, 15.4], ['crystal_blue', 23.8, 22.2], ['crystal_violet', 27, 21.9], ['crystal_blue', 26.4, 10.9],
    ['shroom_blue', 29.2, 12.3], ['shroom_blue', 13.9, 17.5], ['pillar', 24.4, 10.6], ['pillar_broken', 22.2, 10.8], ['lamp', 15.7, 13.1], ['lamp', 28.7, 17.9],
    ['lily', 15.4, 21.8], ['lily', 13.2, 22.4], ['lily', 30.6, 8.8], ['reeds', 18.6, 20.9], ['reeds', 11.4, 19.6], ['flowers', 18.2, 13], ['flowers', 26.8, 13.1], ['flowers', 20.6, 20.1], ['flowers', 27.3, 18.9], ['flowers', 16.4, 16.1], ['tall_grass', 25.2, 20.2], ['tall_grass', 16.1, 18.3] ];
  startGame({ id: 'hero-shot', languages: ['en'], title: '-', start: { map: 'a', at: [18.4, 16.3], face: 'right', hour: 19.35 }, hero: { sprite: 'hero_black', hp: 200, mp: 999, atk: 14, mat: 12, items: { sword_ice: 1 }, equip: { weapon: 'sword_ice' }, skills: Object.keys(SKILL) },
    maps: { a: { name: ' ', weather: 'petal', layout: { id: 'hero-shot', size: [w, h], base: 'm', grid: G0.map(r => r.join('')), objects: O } } } });
  let seed = 7; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;          // nearly the same take every time
  ui.abort(); ev.busy = 0; ev.fade = 0; ev.tasks.length = 0; grace = 0; window.MANUAL = true; G.mp = G.maxmp = 999; setGfx(2);
  const foe = (t, x, y, hp, o) => { const m = mkMon(t, x * 16, y * 16, { range: 20, sight: 20 }); m.hp = m.max = hp; m.seen = true; m.mon = { ...m.mon, drops: [], stat: { ...m.mon.stat, exp: 0, gold: 0, ...(t === 'dragon' ? { spd: 3 } : {}) } }; Object.assign(m, o); addActor(m); return m; };
  const F = { a: foe('goblin_red', 21.8, 16.4, 52), b: foe('mush', 23.6, 17.2, 46), c: foe('slime', 24.8, 16.2, 46), d: foe('skeleton', 14.8, 15, 78), e: foe('imp', 15.4, 18.4, 78), f: foe('skeleton_gold', 25.6, 18.6, 108), D: foe('dragon', 22.6, 14, 900, { cd: 2.4 }) };
  const face = d => { hero.row = { down: 0, up: 1, right: 2, left: 3 }[d]; }, go = (...k) => { keys.clear(); for (const d of k) keys.add('Arrow' + d); }, cast = (k, d) => () => { go(); if (d) face(d); hero.anim = 'idle'; hero.cast = 0; clearCool(); G.mp = 999; castSkill(k); }, slash = d => () => { go(); face(d); action(); };
  window.PLAN = __PLAN__; window.F = F; window.NOW = 0; window.CLK = performance.now(); last = CLK;
  window.step = () => { for (let i = 0; i < 3; i++) { while (PLAN.length && PLAN[0][0] <= NOW) PLAN.shift()[1](); CLK += __MS__ / 3; NOW += __MS__ / 3000; loop(CLK); } return view.toDataURL(); };
}"""
PLAN = r"""[
  [0.35, cast('dash', 'right')], [0.85, slash('right')], [1.2, cast('spin', 'right')],
  [1.9, () => go('Left')], [2.3, cast('bolt', 'left')],
  [3.1, () => go('Left', 'Down')], [3.45, cast('ice', 'left')],
  [4.4, cast('vortex', 'down')], [5.25, cast('chain', 'right')],
  [6.05, () => go('Right')], [6.25, cast('meteor', 'up')],
  [7.1, () => go('Up')], [7.45, cast('holy', 'up')], [8.3, () => { F.D.hp = Math.min(F.D.hp, 1); hurtMon(F.D, 99, 1, 0); }]
]"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': W * 2, 'height': H * 2}); pg.on('pageerror', lambda e: print('ERR', e)); pg.route('http://hero.test/', lambda r: r.fulfill(body=page, content_type='text/html')); pg.goto('http://hero.test/'); pg.wait_for_timeout(2500)
    pg.evaluate(STAGE.replace('__PLAN__', PLAN).replace('__MS__', str(MS))); 
    fr = [Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB') for u in (pg.evaluate('step()') for _ in range(round(SEC * 1000 / MS)))]; print(pg.evaluate("Object.entries(F).map(([k,m])=>[k,m.id,Math.round(m.hp),!!m.dead,Math.round(m.x/16),Math.round(m.y/16)])")); b.close()
print(len(fr), 'frames', fr[0].size)
if len(sys.argv) > 1: os.makedirs(sys.argv[1], exist_ok=True); [f.save(f'{sys.argv[1]}/{i:03d}.png') for i, f in enumerate(fr)]
# the last half second melts into the first picture, so the loop has no seam
K = 7; [fr.__setitem__(len(fr) - K + i, Image.blend(fr[len(fr) - K + i], fr[0], (i + 1) / (K + 1))) for i in range(K)]
# one palette for the whole clip, so colors never flicker. Pixels that barely change keep the color they had, which makes the file a third of the size
# Rare bright colors, such as crystals and lightning, count for more than their share, or 255 colors would all go to the dark ground
c, k = np.unique(np.concatenate([np.array(f).reshape(-1, 3) >> 2 for f in fr[::3]]), axis=0, return_counts=True); k = np.ceil(k ** 0.42 * (1 + (c.max(1).astype(int) - c.min(1)) / 40)).astype(int)
c = (c.repeat(k, 0) << 2 | 2).astype(np.uint8); n = len(c) // 512; pal = Image.fromarray(c[:n * 512].reshape(n, 512, 3)).quantize(255, method=Image.Quantize.MEDIANCUT, kmeans=2)
rgb = np.array(pal.getpalette()[:765], np.int16).reshape(-1, 3); shown = None; q = []
for f in fr:
    a = np.array(f.quantize(palette=pal, dither=Image.Dither.NONE)); a = np.minimum(a, 254)
    if shown is None: shown = a.copy(); o = a
    else: new = np.abs(np.array(f, np.int16) - rgb[shown]).max(axis=2) > KEEP; o = np.where(new, a, 255).astype(np.uint8); shown = np.where(new, a, shown)
    i = Image.fromarray(o.repeat(UP, 0).repeat(UP, 1)); i.putpalette(pal.getpalette()[:765] + [0, 0, 0]); q.append(i)
q[0].save(OUT, save_all=True, append_images=q[1:], duration=MS, loop=0, optimize=False, disposal=1, transparency=255); print(OUT, q[0].size, os.path.getsize(OUT) // 1024, 'KB')
