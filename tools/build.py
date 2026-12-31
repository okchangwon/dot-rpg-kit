"""src/ → kit.html, game/lantern-kit.js, game/index.html, game/story-sample.js
game/story.js는 직접 쓰는 파일이므로 건드리지 않는다"""
import os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ENGINE = '05-core 10-sprites 12-cast 13-weapon 15-monsters 16-monsters-4dir 20-nature-town 22-objects 24-terrain 25-items 40-map 45-sound 48-post 50-engine 52-system 53-rules 54-ai 55-game 56-save 57-net 58-skin 59-platform 60-ui'.split()
KIT = '70-library 75-editor 78-designer'.split()
def src(f): return open(os.path.join(R, 'src', f), encoding='utf8').read()
def out(f, s):
    open(os.path.join(R, f), 'w', encoding='utf8', newline='\n').write(s); print(f, len(s.encode()))
shell, story = src('shell.html'), src('story.js'); eng = ''.join(src(f + '.js') for f in ENGINE)
i = shell.index('<main id="stage">')
out('kit.html', shell[:i] + '<script id="story">\n' + story + '</script>\n' + shell[i:] + '\n<script>\n"use strict";\n' + eng + ''.join(src(f + '.js') for f in KIT) + '</script></body></html>\n')
BOOT = """KIT.boot = async root => { const l = $('load'); try { setPlatform(window.PLATFORM); mountGame(root); try { PF.me = await PF.user(); } catch (e) { PF.me = null; } const s = window.STORY(KIT); document.title = s.title || document.title; S0 = s; setSystem(s.system); let n; for (;;) { n = await SAVE.newest(); if (!SAVE.failed || n || SAVE.mode() === 'none') break; const again = await new Promise(res => { const b1 = el('button', '', '다시 시도'), b2 = el('button', '', '새로 시작'), box = el('div', 'retry'); b1.onclick = () => res(true); b2.onclick = () => res(false); box.append(el('p', '', '저장한 기록을 불러오지 못했어요'), el('small', '', SAVE.failed), b1, b2); l.replaceChildren(box); }); l.textContent = '준비하는 중…'; if (!again) break; } startGame(s, n ? n.g : null); if (l) l.remove(); if (location.hash === '#world') saveWorld(); await PF.ready(KIT); } catch (e) { if (l) l.remove(); report(e); } };
})();
"""
out('game/lantern-kit.js', '/* 등불 게임 키트 엔진 + 에셋. STORY만 쓰면 됩니다. README.md 참고 */\n(() => {\n"use strict";\n' + eng + BOOT)
c1 = shell[shell.index('<style>'):shell.index('</style></head>') + 8].replace('--top:calc(56px + env(safe-area-inset-top))', '--top:env(safe-area-inset-top,0px)')
j = shell.index('<style>\n#play'); c2 = shell[j:shell.index('</style>', j) + 8]
out('game/index.html', '''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>나의 게임</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
'''+c1+c2+'''
</head><body><main id="stage"><section id="play"></section><div id="toast" role="status"></div><div id="err" hidden></div><div id="load">준비하는 중…</div></main>
<script src="platform.js"></script><!-- 어디서 돌릴지 -->
<script src="story.js"></script><!-- 이야기 -->
<script src="lantern-kit.js"></script>
<script>setTimeout(() => KIT.boot(document.getElementById('play')), 30);</script>
</body></html>''')
out('game/story-sample.js', story)
