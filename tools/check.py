"""Check the game in game/story.js: python3 tools/check.py [story file] [--quick]
1. reads the story for names that don't exist, places that can't be reached, quests that can't be finished, unfair fights
2. runs every conversation and event for real, in several situations (skipped with --quick)
3. saves pictures to dist/check/: the whole of each map with markers, and the first screen of each map as the player sees it
Needs: pip install playwright, playwright install chromium. Without them, open game/index.html#check in a browser for step 1"""
import base64, json, os, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); a = [x for x in sys.argv[1:] if not x.startswith('--')]; story = os.path.join(R, 'game', a[0] if a else 'story.js'); O = os.path.join(R, 'dist', 'check')
try: from playwright.sync_api import sync_playwright
except ImportError: sys.exit('Playwright is not installed. Run: pip install playwright && playwright install chromium\nOr open game/index.html#check in a browser')
os.makedirs(O, exist_ok=True); [os.remove(os.path.join(O, f)) for f in os.listdir(O) if f.endswith('.png')]
code = open(story, encoding='utf8').read()
with sync_playwright() as p:
    b = p.chromium.launch(); err = []
    def fresh():  # a new player every time, so nothing carries over in saves
        pg = b.new_context(viewport={'width': 390, 'height': 760}, device_scale_factor=2).new_page()
        pg.on('pageerror', lambda e: err.append(str(e).split('\n')[0])); pg.on('console', lambda m: m.type == 'error' and err.append(m.text.split('\n')[0])); pg.route('**/story.js', lambda r: r.fulfill(body=code, content_type='text/javascript; charset=utf-8'))
        pg.goto('file://' + os.path.join(R, 'game', 'index.html')); pg.wait_for_timeout(1500); return pg
    pg = fresh()
    if not pg.evaluate('!!(window.KIT && KIT.g.state)'): sys.exit('The game does not start:\n' + '\n'.join(dict.fromkeys(err)) + '\n' + (pg.evaluate("(document.getElementById('err')||{}).textContent||''")))
    r = pg.evaluate('KIT.check()'); print(pg.evaluate('r => KIT.checkText(r)', r)); n = len(r['errors'])
    if '--quick' not in sys.argv:
        t = pg.evaluate('KIT.tryScenes()'); n += len(t['problems']); print(f"\nSCENES: played {t['played']}, {len(t['problems'])} with problems. Ending {'reached' if t['ended'] else 'not reached'}")
        for x in t['problems']: print('- ' + x)
        if t['skipped']: print('Never ran, because of their when condition. Check these by hand:'); [print('- ' + x) for x in t['skipped']]
    pg = fresh(); at = pg.evaluate("(() => { const S = window.STORY(KIT), o = { [S.start.map]: S.start.at }; for (const k in S.maps) for (const e of S.maps[k].exits || []) if (!o[e.to]) o[e.to] = e.at; return o; })()")
    for m in r['maps']:
        open(os.path.join(O, m + '.png'), 'wb').write(base64.b64decode(pg.evaluate('m => KIT.overview(m)', m).split(',')[1]))
        if m in at: pg.evaluate("([m, a]) => { KIT.ui.abort(); KIT.g.warp(m, a, 'down'); }", [m, at[m]]); pg.wait_for_timeout(1700); pg.screenshot(path=os.path.join(O, m + '-screen.png'))
    b.close()
if err: print('\nERRORS WHILE RUNNING'); [print('- ' + x) for x in dict.fromkeys(err)]; n += 1
print(f"\nPictures: {os.path.relpath(O, R)}/ (star start, X exit, E event, C chest, S sign, M monster)"); sys.exit(1 if n else 0)
