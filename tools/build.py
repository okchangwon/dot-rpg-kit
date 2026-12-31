"""src/ → kit.html, game/dot-rpg-kit.js, game/index.html, game/story-sample.js
game/story.js는 직접 쓰는 파일이므로 건드리지 않는다"""
import html as H, os, re
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ENGINE = '05-core 10-sprites 12-cast 13-weapon 15-monsters 16-monsters-4dir 20-nature-town 22-objects 24-terrain 25-items 40-map 45-sound 48-post 50-engine 52-system 53-rules 54-ai 55-game 56-save 57-net 58-skin 59-platform 60-ui'.split()
KIT = '70-library 75-editor 78-designer'.split()
def src(f): return open(os.path.join(R, 'src', f), encoding='utf8').read()
def out(f, s):
    open(os.path.join(R, f), 'w', encoding='utf8', newline='\n').write(s); print(f, len(s.encode()))
MIT = open(os.path.join(R, 'LICENSE'), encoding='utf8').read().strip()
# 묶은 게임에도 따라가서 MIT의 고지 조건을 채운다
BANNER = 'Dot RPG Kit (도트 RPG 키트) https://github.com/okchangwon/lantern-kit\n그림, 소리, 맵 데이터: CC0 1.0 / 코드: 아래 MIT License\n\n' + MIT
shell, story = src('shell.html'), src('story.js'); eng = ''.join(src(f + '.js') for f in ENGINE)
i = shell.index('<main id="stage">')
out('kit.html', shell[:i] + '<script id="story">\n' + story + '</script>\n' + shell[i:] + '\n<script>\n/*\n' + BANNER + '\n*/\n"use strict";\n' + eng + ''.join(src(f + '.js') for f in KIT) + '</script></body></html>\n')
BOOT = """KIT.boot = async root => { const l = $('load'); try { setPlatform(window.PLATFORM); mountGame(root); try { PF.me = await PF.user(); } catch (e) { PF.me = null; } const s = window.STORY(KIT); document.title = s.title || document.title; S0 = s; setSystem(s.system); let n; for (;;) { n = await SAVE.newest(); if (!SAVE.failed || n || SAVE.mode() === 'none') break; const again = await new Promise(res => { const b1 = el('button', '', '다시 시도'), b2 = el('button', '', '새로 시작'), box = el('div', 'retry'); b1.onclick = () => res(true); b2.onclick = () => res(false); box.append(el('p', '', '저장한 기록을 불러오지 못했어요'), el('small', '', SAVE.failed), b1, b2); l.replaceChildren(box); }); l.textContent = '준비하는 중…'; if (!again) break; } startGame(s, n ? n.g : null); if (l) l.remove(); if (location.hash === '#world') saveWorld(); await PF.ready(KIT); } catch (e) { if (l) l.remove(); report(e); } };
})();
"""
out('game/dot-rpg-kit.js', '/*\n' + BANNER + '\n*/\n(() => {\n"use strict";\n' + eng + BOOT)
c1 = shell[shell.index('<style>'):shell.index('</style></head>') + 8].replace('--top:calc(56px + env(safe-area-inset-top))', '--top:env(safe-area-inset-top,0px)')
j = shell.index('<style>\n#play'); c2 = shell[j:shell.index('</style>', j) + 8]
out('game/index.html', '''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>나의 게임</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
'''+c1+c2+'''
</head><body><main id="stage"><section id="play"></section><div id="toast" role="status"></div><div id="err" hidden></div><div id="load">준비하는 중…</div></main>
<script src="platform.js"></script><!-- 어디서 돌릴지 -->
<script src="story.js"></script><!-- 이야기 -->
<script src="dot-rpg-kit.js"></script>
<script>setTimeout(() => KIT.boot(document.getElementById('play')), 30);</script>
</body></html>''')
out('game/story-sample.js', story)

def guide():
    """kit.html의 사용법 탭을 docs/GUIDE.md로 옮긴다. 고칠 곳은 src/shell.html"""
    s = shell[shell.index('<section id="doc"'):]; s = s[s.index('</p>') + 4:s.index('</section>')]; keep = []
    s = re.sub(r'<pre><code>(.*?)</code></pre>', lambda m: keep.append('\n```js\n' + H.unescape(m[1]).strip('\n') + '\n```\n') or f'\0{len(keep) - 1}\0', s, flags=re.S)
    s = re.sub(r'<button[^>]*id="dworld".*?</button>', '', s); s = re.sub(r'<code>(.*?)</code>', lambda m: '`' + m[1] + '`', s); s = re.sub(r'</?b>', '**', s)
    s = re.sub(r'<table>(.*?)</table>', lambda m: '\n| 쓰는 법 | 하는 일 |\n|---|---|\n' + '\n'.join('| ' + ' | '.join(c.strip().replace('|', '\\|') for c in re.findall(r'<td>(.*?)</td>', r, re.S)) + ' |' for r in re.findall(r'<tr>(.*?)</tr>', m[1], re.S)) + '\n', s, flags=re.S)
    s = re.sub(r'<ol>(.*?)</ol>', lambda m: '\n' + '\n'.join(f'{i + 1}. {x}' for i, x in enumerate(re.findall(r'<li>(.*?)</li>', m[1], re.S))) + '\n', s, flags=re.S)
    s = re.sub(r'<li>(.*?)</li>', r'- \1\n', s, flags=re.S); s = re.sub(r'<h2>(.*?)</h2>', r'\n## \1\n', s); s = re.sub(r'</?(p|ul)[^>]*>', '\n', s); left = re.findall(r'<[a-z/][^>]*>', s); assert not left, left
    s = re.sub(r'\0(\d+)\0', lambda m: keep[int(m[1])], H.unescape(s)); heads = re.findall(r'^## (.*)$', s, re.M); slug = lambda h: re.sub(r'[^\w\- ]', '', h.lower()).replace(' ', '-')
    out('docs/GUIDE.md', '# 사용법\n\n<!-- tools/build.py가 src/shell.html의 사용법 탭으로 만듭니다. 직접 고치지 마세요 -->\n\n`kit.html`의 [사용법] 탭과 같은 내용입니다.\n\n' + '\n'.join(f'- [{h}](#{slug(h)})' for h in heads) + '\n\n' + re.sub(r'\n{3,}', '\n\n', s).strip() + '\n')
guide()
