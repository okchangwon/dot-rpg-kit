"""src/ → kit.html, game/dot-rpg-kit.js, game/index.html, game/story-sample.js, docs/GUIDE.md
game/story.js and game/platform*.js are yours, so they are never touched"""
import html as H, os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ENGINE = '05-core 08-lang 09-lang-ko 09-lang-ja 09-lang-zh 10-sprites 12-cast 13-weapon 14-modern-cast 15-monsters 16-monsters-4dir 17-dragon 20-nature-town 22-objects 23-buildings 24-terrain 25-items 26-skill-art 27-arms 40-map 41-town 42-road 43-modern 44-indoor 45-sound 48-post 50-engine 52-system 53-job 53-rules 54-ai 54-skill 55-game 55-quest 55-cross 56-save 57-net 58-skin 59-platform 60-ui 62-check'.split()
KIT = '70-library 75-editor 78-designer'.split()
def src(f): return open(os.path.join(R, 'src', f), encoding='utf8').read()
def out(f, s):
    open(os.path.join(R, f), 'w', encoding='utf8', newline='\n').write(s); print(f, len(s.encode()))
MIT = open(os.path.join(R, 'LICENSE'), encoding='utf8').read().strip()
# travels with packed games, which is what the MIT notice requires
VERSION = open(os.path.join(R, 'VERSION')).read().strip()
BANNER = f'Dot RPG Kit {VERSION} https://github.com/okchangwon/dot-rpg-kit\nArt, sound and map data: CC0 1.0 / Code: MIT License below\n\n' + MIT
shell, story = src('shell.html'), src('story.js'); part = lambda f: f'/*<{f[3:]}>*/\n{src(f + ".js")}/*</{f[3:]}>*/\n' if f.startswith('09-lang-') else src(f + '.js'); eng = ''.join(part(f) for f in ENGINE).replace('__VERSION__', VERSION)
i = shell.index('<main id="stage">')
out('kit.html', shell[:i] + '<script id="story">\n' + story + '</script>\n' + shell[i:] + '\n<script>\n/*\n' + BANNER + '\n*/\n"use strict";\n' + eng + ''.join(src(f + '.js') for f in KIT) + '</script></body></html>\n')
BOOT = """/* 언어 고르기: 전에 고른 것 → 기기 언어 → 첫 번째. askLanguage면 처음 한 번 물어본다 */
const pickLang = async (s, l) => { const L = storyLangs(s), k = firstLang(L); let kept = null; try { kept = localStorage.getItem('dot-rpg-kit-lang'); } catch (e) { } if (!s.askLanguage || L.length < 2 || L.includes(kept) || L.includes(urlLang()) || !l) return k; const c = await new Promise(res => { const box = el('div', 'retry'); for (const x of L) { const b = el('button', '', LANGS[x] || x); b.lang = x; b.onclick = () => res(x); box.append(b); } l.replaceChildren(box); }); try { localStorage.setItem('dot-rpg-kit-lang', c); } catch (e) { } return c; };
KIT.boot = async root => { const l = $('load'); try { setPlatform(window.PLATFORM); mountGame(root); try { PF.me = await PF.user(); } catch (e) { PF.me = null; } const s = window.STORY(KIT); S0 = s; useWords(s); trDOM($('stage')); setLang(await pickLang(s, l)); document.title = tr(s.title) || document.title; setSystem(s.system); let n; for (;;) { n = await SAVE.newest(); if (!SAVE.failed || n || SAVE.mode() === 'none') break; const again = await new Promise(res => { const b1 = el('button', '', tr('Try again')), b2 = el('button', '', tr('Start a new game')), box = el('div', 'retry'); b1.onclick = () => res(true); b2.onclick = () => res(false); box.append(el('p', '', tr("Couldn't load your save")), el('small', '', SAVE.failed), b1, b2); l.replaceChildren(box); }); l.textContent = tr('Getting ready…'); if (!again) break; } startGame(s, n ? n.g : null); if (l) l.remove(); if (location.hash === '#world') saveWorld(); if (location.hash === '#check') showCheck(); await PF.ready(KIT); } catch (e) { if (l) l.remove(); report(e); } };
})();
"""
out('game/dot-rpg-kit.js', '/*\n' + BANNER + '\n*/\n(() => {\n"use strict";\n' + eng + BOOT)
c1 = shell[shell.index('<style>'):shell.index('</style></head>') + 8].replace('--top:calc(56px + env(safe-area-inset-top))', '--top:env(safe-area-inset-top,0px)')
j = shell.index('<style>\n#play'); c2 = shell[j:shell.index('</style>', j) + 8]
out('game/index.html', '''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>My game</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
'''+c1+c2+'''
</head><body><main id="stage"><section id="play"></section><div id="toast" role="status"></div><div id="err" hidden></div><div id="load">Getting ready…</div></main>
<script src="platform.js"></script><!-- where it runs -->
<script src="story.js"></script><!-- your story -->
<script src="dot-rpg-kit.js"></script>
<script>setTimeout(() => KIT.boot(document.getElementById('play')), 30);</script>
</body></html>''')
out('game/story-sample.js', story)

def guide(lang, path, head, note):
    """The Guide tab of kit.html as Markdown. Edit src/shell.html, not the result"""
    s = shell[shell.index(f'<div class="d-{lang}"'):]; s = s[s.index('</p>') + 4:s.index('\n</div>')]; keep = []
    s = re.sub(r'<pre><code>(.*?)</code></pre>', lambda m: keep.append('\n```js\n' + H.unescape(m[1]).strip('\n') + '\n```\n') or f'\0{len(keep) - 1}\0', s, flags=re.S)
    s = re.sub(r'<button.*?</button>', '', s); s = re.sub(r'<code>(.*?)</code>', lambda m: '`' + m[1] + '`', s); s = re.sub(r'</?b>', '**', s)
    s = re.sub(r'<table>(.*?)</table>', lambda m: '\n' + head + '\n|---|---|\n' + '\n'.join('| ' + ' | '.join(c.strip().replace('|', '\\|') for c in re.findall(r'<td>(.*?)</td>', r, re.S)) + ' |' for r in re.findall(r'<tr>(.*?)</tr>', m[1], re.S)) + '\n', s, flags=re.S)
    s = re.sub(r'<ol>(.*?)</ol>', lambda m: '\n' + '\n'.join(f'{i + 1}. {x}' for i, x in enumerate(re.findall(r'<li>(.*?)</li>', m[1], re.S))) + '\n', s, flags=re.S)
    s = re.sub(r'<li>(.*?)</li>', r'- \1\n', s, flags=re.S); s = re.sub(r'<h2>(.*?)</h2>', r'\n## \1\n', s); s = re.sub(r'</?(p|ul)[^>]*>', '\n', s); left = re.findall(r'<[a-z/][^>]*>', s); assert not left, left
    s = re.sub(r'\0(\d+)\0', lambda m: keep[int(m[1])], H.unescape(s)); heads = re.findall(r'^## (.*)$', s, re.M); slug = lambda h: re.sub(r'[^\w\- ]', '', h.lower()).replace(' ', '-')
    out(path, note + '\n\n' + '\n'.join(f'- [{h}](#{slug(h)})' for h in heads) + '\n\n' + re.sub(r'\n{3,}', '\n\n', s).strip() + '\n')
GEN = '<!-- Made by tools/build.py from src/shell.html. Do not edit -->'
guide('en', 'docs/GUIDE.md', '| Code | What it does |', f'# Guide\n\n[한국어](ko/GUIDE.md)\n\n{GEN}\n\nThe same text as the Guide tab in `kit.html`.')
guide('ko', 'docs/ko/GUIDE.md', '| 쓰는 법 | 하는 일 |', f'# 사용법\n\n[English](../GUIDE.md)\n\n{GEN}\n\n`kit.html`의 [사용법] 탭과 같은 내용입니다.')

# The small kit is cut from the one above
import shutil, subprocess
if shutil.which('node') and os.path.isdir(os.path.join(R, 'node_modules', 'esbuild')): subprocess.run(['node', os.path.join(R, 'tools', 'slim.mjs')], check=True)
else: print('slim/ was not made again. Run npm install once, and then npm run slim')
