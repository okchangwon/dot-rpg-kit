"""게임을 올릴 곳에 맞춰 묶는다: python3 tools/pack.py <이름>
game/platform.<이름>.js 가 있으면 그것을, 없으면 window.PLATFORM = '<이름>' 을 쓴다 (local, pickle, artifact …)
결과: dist/<이름>/index.html 한 파일. game/ 에 둔 music, ui 같은 폴더는 옆에 복사한다"""
import os, re, shutil, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); G = os.path.join(R, 'game')
name = sys.argv[1] if len(sys.argv) > 1 else 'local'; story = sys.argv[2] if len(sys.argv) > 2 else 'story.js'
if not re.fullmatch(r'[a-z0-9_-]+', name): sys.exit('이름은 영어 소문자와 숫자로 적어 주세요')
rd = lambda f: open(os.path.join(G, f), encoding='utf8').read(); pf = f'platform.{name}.js'
code = {'platform.js': rd(pf) if os.path.exists(os.path.join(G, pf)) else f"window.PLATFORM = '{name}';", 'story.js': rd(story), 'dot-rpg-kit.js': rd('dot-rpg-kit.js')}
html = rd('index.html')
for f, s in code.items():
    tag = f'<script src="{f}"></script>'; assert tag in html, tag
    html = html.replace(tag, '<script>\n' + s.replace('</script', '<\\/script') + '\n</script>')
out = os.path.join(R, 'dist', name); shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
for d in os.listdir(G):
    if os.path.isdir(os.path.join(G, d)): shutil.copytree(os.path.join(G, d), os.path.join(out, d))
open(os.path.join(out, 'index.html'), 'w', encoding='utf8', newline='\n').write(html)
print(f'dist/{name}/index.html', f'{len(html.encode()) // 1024}KB', '|', re.search(r'<title>|title:\s*[\'"](.*?)[\'"]', code['story.js']).group(1))
