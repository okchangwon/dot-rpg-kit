"""Pack the game into one file for the place it will run: python3 tools/pack.py <name> [story file]
Uses game/platform.<name>.js if it exists, or window.PLATFORM = '<name>' otherwise (local, pickle, artifact and so on)
Result: dist/<name>/index.html. Folders inside game/ such as music and ui are copied next to it

The file holds only what the game uses. With Playwright installed, every scene and map is tried first, in the small game and in the whole one,
and if anything differs the art, monsters, items, skills and sounds all stay. Without Playwright they stay too, and only unused features go.
  --keep golem,boss   keep these as well. The same as writing keep: ['golem', 'boss'] in the story
  --unchecked         leave out what the story never mentions without trying the scenes
  --whole             leave everything in, as it is in game/"""
import html as H, os, re, shutil, sys
import slim
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); G = os.path.join(R, 'game')
A = sys.argv[1:]; keep = []
while '--keep' in A: i = A.index('--keep'); keep += A[i + 1].split(','); del A[i:i + 2]
flags = {x for x in A if x.startswith('--')}; A = [x for x in A if not x.startswith('--')]; name = A[0] if A else 'local'; story = A[1] if len(A) > 1 else 'story.js'
if flags - {'--whole', '--unchecked'}: sys.exit('Unknown option: ' + ' '.join(flags))
if not re.fullmatch(r'[a-z0-9_-]+', name): sys.exit('Use lowercase letters and numbers for the name')
rd = lambda f: open(os.path.join(G, f), encoding='utf8').read(); pf = f'platform.{name}.js'
code = {'platform.js': rd(pf) if os.path.exists(os.path.join(G, pf)) else f"window.PLATFORM = '{name}';", 'story.js': rd(story), 'dot-rpg-kit.js': rd('dot-rpg-kit.js')}
html = rd('index.html')
# The page's own title and language come from the story, so stores and link previews show the game's name before any code runs
def head(js):
    js = re.sub(r'/\*.*?\*/', '', js, flags=re.S); q = r'''(?:'((?:\\.|[^'\\])*)'|"((?:\\.|[^"\\])*)"|`((?:\\.|[^`\\$])*)`)'''; one = lambda m, i=1: re.sub(r'\\(.)', r'\1', next(v for v in m.groups()[i - 1:] if v is not None))
    L = re.search(r'\blanguages:\s*\[([^\]]*)\]', js); langs = re.findall(r'[\'"]([\w-]+)[\'"]', L[1]) if L else ['en']; o = max(0, L.start() - 600) if L else 0; near = js[o:L.end() + 600] if L else js; here = L.start() - o if L else 0
    at = [m for m in re.finditer(r'\btitle:\s*', near)]; at = min(at, key=lambda m: abs(m.start() - here)) if at else None; t = near[at.end():] if at else ''; first = langs[0] if langs else 'en'
    if (v := re.match(r'(?!_\()([A-Za-z_$][\w$]*)\s*[,}\n]', t)) and (d := re.search(r'\b' + re.escape(v[1]) + r'\s*=\s*(?=[\'"`{_])', js)): t = js[d.end():]   # title: TITLE
    if m := re.match(q, t): return first, one(m)
    if t.startswith('{') and (m := re.search(r'\b' + first + r':\s*' + q, t[:400])): return first, one(m)
    if (m := re.match(r'_\(\s*' + q + r'\s*,\s*' + q, t)): v = [x for x in m.groups() if x is not None]; return first, v[1 if first == 'ko' else 0]
    return first, None
lang, title = head(code['story.js'])
used = slim.languages(code['story.js'])   # menu translations the story doesn't list stay out of the file. If the list can't be read, all of them stay
html = html.replace('<html lang="en">', f'<html lang="{H.escape(lang)}">', 1)
if title: html = html.replace('<title>My game</title>', f'<title>{H.escape(title, False)}</title>', 1)
else: print("Couldn't read the title from the story. Write title: '…' next to languages, or the page is called My game")
def page(kit):
    h = html
    for f, s in {**code, 'dot-rpg-kit.js': kit}.items():
        tag = f'<script src="{f}"></script>'; assert tag in h, tag
        h = h.replace(tag, '<script>\n' + s.replace('</script', '<\\/script') + '\n</script>')
    return h
whole = code['dot-rpg-kit.js']
if used: whole = re.sub(r'/\*<lang-(\w+)>\*/.*?/\*</lang-\1>\*/\n', lambda m: m[0] if m[1] in used else '', whole, flags=re.S)
if '--whole' in flags: kit = whole; note = ['Everything is in it (--whole)']
elif not slim.fresh(): kit = whole; note = ["Everything is in it: slim/ doesn't match game/dot-rpg-kit.js. After changing the kit, run npm install and npm run slim"]
else:
    K, P = slim.load(); make = lambda level, more=(), check=False: slim.pick(K, P, code['story.js'], code['platform.js'], used, [*keep, *more], level, check); note = []
    if '--unchecked' in flags: kit = make(2); note = ['Only what the story mentions is in it. Not tried (--unchecked)']
    else:
        try: more, bad, skipped, played = slim.prove(page, lambda level, more: make(level, more, True))
        except Exception as e:
            if not isinstance(e, ImportError) and not type(e).__module__.startswith('playwright'): raise
            kit = make(1); why = 'Playwright is not installed' if isinstance(e, ImportError) else 'the browser could not run: ' + str(e).split('\n')[0]
            note = [f'All art, monsters, items, skills and sounds are in it, because {why}. For a smaller file: pip install playwright && playwright install chromium']
        else:
            kit = make(1 if bad else 2, more)
            if bad: note = ['All art, monsters, items, skills and sounds are in it, because the smaller game was not the same:', *('- ' + x for x in bad[:8])]
            else: note = [f'Only what the game uses is in it. Tried {played} scenes and every map: the same as the whole game']
            if more and not bad: note += ['Added because a scene asked for them: ' + ', '.join(more)]
            if skipped and not bad: note += [f"{len(skipped)} scenes couldn't be tried, because of their when condition. What they name is kept. If one uses something the story never writes out, add keep: ['name'] to the story:", *('- ' + x for x in skipped[:8]), *([f'  and {len(skipped) - 8} more'] if len(skipped) > 8 else [])]
html = page(kit)
out = os.path.join(R, 'dist', name); shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
for d in os.listdir(G):
    if os.path.isdir(os.path.join(G, d)): shutil.copytree(os.path.join(G, d), os.path.join(out, d))
open(os.path.join(out, 'index.html'), 'w', encoding='utf8', newline='\n').write(html)
print(f'dist/{name}/index.html', f'{len(html.encode()) // 1024}KB', f'{title or "My game"} ({lang})')
print('\n'.join(note))
