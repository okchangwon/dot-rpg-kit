"""Keep only what a game uses. slim/kit.min.js is the whole kit made small, slim/parts.json says where each part is and what it needs.
tools/pack.py uses this. slim/pick.mjs does the same thing for Vite and webpack, and tools/test/slim.py checks that both give the same file"""
import hashlib, json, os, re
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); A = re.ASCII
TOKEN = re.compile(r"/\*[\s\S]*?\*/|//[^\n]*|'(?:\\.|[^'\\\n])*'|\"(?:\\.|[^\"\\\n])*\"|`(?:\\[\s\S]|[^`\\])*`"); LIST = re.compile(r'[a-z0-9_ ,|/:-]+')

WATCH = "(c=>{for(const t in c)if(KIT[t]){const s=new Set(c[t]),w=k=>{if(s.has(k))(window.__missing=window.__missing||new Set()).add(k)};Object.setPrototypeOf(KIT[t],new Proxy({},{get(o,k){w(k);return o[k]},has(o,k){w(k);return k in o}}))}})(%s);\n"

def load(): return open(os.path.join(R, 'slim', 'kit.min.js'), encoding='utf8').read(), json.load(open(os.path.join(R, 'slim', 'parts.json'), encoding='utf8'))

def bare(js): return TOKEN.sub(lambda m: ' ' if m[0][:2] in ('/*', '//') else m[0], js)

def read(js):
    """Every name the story could mean: words in the code, strings that are a name or a list of names, and the two ends of names put together from pieces"""
    js = bare(js); code, words, heads, tails, at = [], set(), set(), set(), 0
    def text(v):
        if LIST.fullmatch(v): words.update(re.findall(r'\w+', v, A))
        elif re.fullmatch(r'\w+', v, A): words.add(v)
    for m in TOKEN.finditer(js):
        code.append(js[at:m.start()]); at = m.end(); v = m[0][1:-1]
        if m[0][0] == '`' and '${' in v:
            bits = re.split(r'\$\{([^{}]*)\}', v)
            for i, b in enumerate(bits):
                if i % 2: code.append(b); continue
                text(b); h, t = re.search(r'(\w+)$', b, A), re.match(r'\w+', b, A)
                if h and i < len(bits) - 1: heads.add(h[1])
                if t and i: tails.add(t[0])
            continue
        text(v)
        if re.fullmatch(r'\w+', v, A):
            if re.match(r'\s*\+', js[at:at + 9]): heads.add(v)
            if re.search(r'\+\s*$', js[max(0, m.start() - 9):m.start()]): tails.add(v)
    code = ' '.join(code + [js[at:]]); words.update(re.findall(r'\w+', code, A)); return code, words, heads, tails

def languages(story):
    """The languages a story lists, or None when it can't be read"""
    L = re.findall(r'\blanguages:\s*\[([^\]]*)\]', bare(story)); return re.findall(r'[\'"]([\w-]+)[\'"]', ' '.join(L), A) if L else None

def together(story, platform):
    """Is playing together possible in this game? If not, the code for it can go"""
    if re.search(r'\bmodes:\s*\[\s*\]', bare(story)): return False
    p = bare(platform); m = re.search(r'\bmulti\s*:\s*(\{\s*\})?', p)
    if m: return not m[1]
    b = re.search(r"\b(?:base\s*:|PLATFORM\s*=)\s*['\"](\w+)", p); return not (b and b[1] in ('pickle', 'muse'))

def pick(kit, parts, story, platform='', langs=None, keep=(), level=2, check=False):
    """level 0: only what can't matter. 1: also features the game never turns on. 2: also art, monsters, items, skills and sounds it never uses"""
    P = parts['parts']; names = parts['names']; code, words, heads, tails = read(story + '\n' + platform); words |= set(keep); multi = together(story, platform); alive = [False] * len(P); todo = list(parts['core'])
    off = lambda p: p.get('lang') and langs is not None and p['lang'] not in langs or p.get('feature') == 'check' and not check or p.get('feature') == 'multi' and not multi and level > 0
    todo += [i for i, p in enumerate(P) if p.get('feature') or p.get('stay')]
    if level < 2: todo += [i for i, p in enumerate(P) if 'any' not in p]
    for w in words: todo += names.get(w, ())
    for n, L in names.items():
        if any(len(h) > 1 and n.startswith(h) for h in heads) or any(len(t) > 1 and n.endswith(t) for t in tails): todo += L
    for t, L in parts['tables'].items():
        if re.search(r'\b' + t + r'\b(?!\s*\.\s*\w|\s*\[\s*[\'"])', code): todo += sum(L.values(), [])
    while todo:
        i = todo.pop(); p = P[i]
        if alive[i] or off(p): continue
        alive[i] = True; todo += p.get('needs', ())
        if 'up' in p: todo.append(p['up'])
    for i, p in enumerate(P):
        if 'any' in p and not off(p) and any(alive[j] for j in p['any']): alive[i] = True
    if check:   # a game being checked tells which of the things taken out it asked for
        cut = {t: sorted(n for n, I in L.items() if not any(alive[i] for i in I)) for t, L in parts['tables'].items()}
        kit += WATCH % json.dumps({t: L for t, L in cut.items() if L}, separators=(',', ':'), sort_keys=True)
    out, at = [], 0
    for p in sorted((p for i, p in enumerate(P) if not alive[i]), key=lambda p: (p['at'][0], -p['at'][1])):
        a, b = p['at']
        if a < at: continue
        out += [kit[at:a], p.get('put', '')]; at = b
    return ''.join(out) + kit[at:]

def fresh():
    """Were slim/ and the kit made from the same source?"""
    try: return json.load(open(os.path.join(R, 'slim', 'parts.json'), encoding='utf8'))['from'] == hashlib.sha256(open(os.path.join(R, 'game', 'dot-rpg-kit.js'), 'rb').read().replace(b'\r\n', b'\n')).hexdigest()[:16]
    except (OSError, KeyError, ValueError): return False

def prove(page, make, keep=(), say=print):
    """Play the game with the small kit and with the whole one. page(kit) is the finished HTML, make(level, keep) the kit in it.
    Returns (what to keep in addition, problems, scenes nobody could reach, scenes played)"""
    import mimetypes; from playwright.sync_api import sync_playwright
    run = open(os.path.join(R, 'slim', 'prove.js'), encoding='utf8').read(); run = run[run.index('async (scenes'):]; G = os.path.join(R, 'game')
    with sync_playwright() as p:
        b = p.chromium.launch()
        def start(kit):
            pg = b.new_context(viewport={'width': 390, 'height': 760}).new_page(); errors = []; html = page(kit)
            pg.on('pageerror', lambda e: errors.append(str(e).split('\n')[0])); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and 'status of 404' not in m.text and errors.append(m.text.split('\n')[0]))
            def serve(r):
                f = os.path.normpath(os.path.join(G, r.request.url.split('://', 1)[1].split('/', 1)[1].split('?')[0]))
                if f == G: r.fulfill(body=html, content_type='text/html; charset=utf-8')
                elif f.startswith(G + os.sep) and os.path.isfile(f): r.fulfill(path=f, content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
                else: r.fulfill(status=404, body='')
            pg.route('**/*', serve); pg.goto('http://game.test/'); pg.wait_for_function('window.KIT && KIT.g.state || !document.getElementById("err").hidden', timeout=15000); return pg, errors
        def play(kit, scenes):   # a few windows at once, each with some of the maps
            first = start(kit); ids = first[0].evaluate('KIT.story() ? Object.keys(KIT.story().maps) : []'); n = min(4, len(ids)) if scenes else 1; W = [first] + [start(kit) for _ in range(n - 1)]; r = {'maps': {}, 'errors': [], 'problems': [], 'skipped': [], 'missing': [], 'played': 0}
            if not ids or not first[0].evaluate('!!KIT.g.state'): r['problems'] = ['the game does not start: ' + '; '.join(first[1])[:300]]; n = 0
            for i in range(n): W[i][0].evaluate(f'([m, o]) => {{ ({run})(m, o).then(r => {{ window.__done = r; }}, e => {{ window.__done = {{ broken: String(e) }}; }}); }}', [ids[i::n] if scenes else None, i == 0])
            for i in range(n):
                W[i][0].wait_for_function('window.__done', timeout=1800000); q = W[i][0].evaluate('window.__done'); r['maps'].update(q.get('maps', {})); r['played'] += q.get('played', 0); r['problems'] += q.get('problems', [q.get('broken')]) + list(dict.fromkeys(W[i][1]))
                for k in ('errors', 'skipped', 'missing'): r[k] += [x for x in q.get(k, []) if x not in r[k]]
            for w, _ in W: w.context.close()
            return r
        whole, extra = play(make(0, ()), False), []
        if not whole['maps']: b.close(); return [], whole['problems'], [], 0
        for _ in range(4):
            r = play(make(2, list(keep) + extra), True); new = [x for x in r['missing'] if x not in extra]
            if not new: break
            extra += new
        bad = [f"map '{m}' looks different" for m in whole['maps'] if r['maps'].get(m) != whole['maps'][m]] + [x for x in r['errors'] if x not in whole['errors']]
        if r['problems']: old = set(play(make(0, ()), True)['problems']); bad += [x for x in r['problems'] if x not in old]
        b.close(); return extra, bad, r['skipped'], r['played']
