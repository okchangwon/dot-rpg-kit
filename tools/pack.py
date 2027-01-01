"""Pack the game into one file for the place it will run: python3 tools/pack.py <name> [story file]
Uses game/platform.<name>.js if it exists, or window.PLATFORM = '<name>' otherwise (local, pickle, artifact and so on)
Result: dist/<name>/index.html. Folders inside game/ such as music and ui are copied next to it"""
import html as H, os, re, shutil, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); G = os.path.join(R, 'game')
name = sys.argv[1] if len(sys.argv) > 1 else 'local'; story = sys.argv[2] if len(sys.argv) > 2 else 'story.js'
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
# Menu translations the story doesn't list stay out of the file. If the list can't be read, all of them stay
js = re.sub(r'/\*.*?\*/|(?<!:)//[^\n]*', '', code['story.js'], flags=re.S); used = re.findall(r'\blanguages:\s*\[([^\]]*)\]', js); used = set(re.findall(r'[\'"]([\w-]+)[\'"]', ' '.join(used))) if used else None
if used: code['dot-rpg-kit.js'] = re.sub(r'/\*<lang-(\w+)>\*/.*?/\*</lang-\1>\*/\n', lambda m: m[0] if m[1] in used else '', code['dot-rpg-kit.js'], flags=re.S)
html = html.replace('<html lang="en">', f'<html lang="{H.escape(lang)}">', 1)
if title: html = html.replace('<title>My game</title>', f'<title>{H.escape(title, False)}</title>', 1)
else: print("Couldn't read the title from the story. Write title: '…' next to languages, or the page is called My game")
for f, s in code.items():
    tag = f'<script src="{f}"></script>'; assert tag in html, tag
    html = html.replace(tag, '<script>\n' + s.replace('</script', '<\\/script') + '\n</script>')
out = os.path.join(R, 'dist', name); shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
for d in os.listdir(G):
    if os.path.isdir(os.path.join(G, d)): shutil.copytree(os.path.join(G, d), os.path.join(out, d))
open(os.path.join(out, 'index.html'), 'w', encoding='utf8', newline='\n').write(html)
print(f'dist/{name}/index.html', f'{len(html.encode()) // 1024}KB', f'{title or "My game"} ({lang})')
