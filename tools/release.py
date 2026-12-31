"""Make the zip for a GitHub release: python3 tools/release.py
Result: dist/dot-rpg-kit-<version>.zip, with only what you need to make a game. The version comes from VERSION"""
import os, subprocess, sys, zipfile
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); V = open(os.path.join(R, 'VERSION')).read().strip()
subprocess.run([sys.executable, os.path.join(R, 'tools', 'build.py')], check=True, stdout=subprocess.DEVNULL)
if f'\n## {V} ' not in open(os.path.join(R, 'CHANGELOG.md'), encoding='utf8').read(): sys.exit(f'Add {V} to CHANGELOG.md first')
START = f'''Dot RPG Kit {V}
https://github.com/okchangwon/dot-rpg-kit

[English]
1. Open kit.html in a browser: sample game, map editor, look designer, assets and guide.
2. Write your game in game/story.js and open game/index.html. Or open this folder in an AI coding agent and say what game you want.
3. To publish: python3 tools/pack.py local   (or pickle, muse, server)
The guide is in docs/GUIDE.md, and design notes are in docs/DESIGN.md.
To move a game to a newer version, replace game/dot-rpg-kit.js and game/index.html, and keep your story.js and platform files.

[한국어]
1. kit.html을 브라우저로 엽니다: 예시 게임, 맵 편집기, 화면 꾸미기, 에셋, 사용법.
2. game/story.js에 이야기를 쓰고 game/index.html을 엽니다. 또는 이 폴더를 AI 코딩 에이전트에서 열고 만들고 싶은 게임을 말하세요.
3. 올릴 때: python3 tools/pack.py local   (또는 pickle, muse, server)
사용법은 docs/ko/GUIDE.md, 기획 노트는 docs/ko/DESIGN.md에 있습니다.
만들던 게임을 새 버전으로 옮기려면 game/dot-rpg-kit.js와 game/index.html을 새 파일로 바꾸고, story.js와 platform 파일은 그대로 두세요.
'''
files = ['kit.html', 'LICENSE', 'LICENSE-ASSETS', 'CHANGELOG.md', 'AGENTS.md', 'CLAUDE.md', 'tools/pack.py', 'tools/check.py']
for d in ('game', 'docs'):
    for p, ds, fs in os.walk(os.path.join(R, d)):
        ds[:] = sorted(x for x in ds if x != 'images'); files += [os.path.relpath(os.path.join(p, f), R) for f in sorted(fs) if not f.startswith('.')]
top = f'dot-rpg-kit-{V}'; os.makedirs(os.path.join(R, 'dist'), exist_ok=True); Z = os.path.join(R, 'dist', top + '.zip')
with zipfile.ZipFile(Z, 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr(top + '/START-HERE.txt', '\ufeff' + START)
    for f in files: z.write(os.path.join(R, f), top + '/' + f.replace(os.sep, '/'))
print(os.path.relpath(Z, R), os.path.getsize(Z) // 1024, 'KB', len(files) + 1, 'files')
