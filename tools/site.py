"""Make the public site in dist/site: python3 tools/site.py [five=<folder> awake=<folder>]
The playground is kit.html from this folder. Each demo is packed inside its own checkout, so branches stay apart"""
import html as H, os, re, shutil, subprocess, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); out = os.path.join(R, 'dist', 'site'); URL = os.environ.get('SITE_URL', 'https://okchangwon.github.io/dot-rpg-kit').rstrip('/')
shutil.rmtree(out, ignore_errors=True); shutil.copytree(os.path.join(R, 'site'), out)
def share(path, title, text, img):
    """What a link looks like when it is shared"""
    p = os.path.join(out, path, 'index.html'); s = open(p, encoding='utf8').read(); e = lambda x: H.escape(x, True); url = f'{URL}/{path}/' if path else URL + '/'; title = title or H.unescape(re.search(r'<title>(.*?)</title>', s)[1])
    tags = f'<meta property="og:type" content="website"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(text)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{URL}/{img}"><meta name="twitter:card" content="summary_large_image">'
    assert '</title>' in s; open(p, 'w', encoding='utf8', newline='\n').write(s.replace('</title>', '</title>\n' + tags, 1))
NAME = {'awake': '눈떠보니 중세 RPG 주인공 · Woke Up as the Hero'}
def game(path, folder, story, text):
    subprocess.run([sys.executable, os.path.join(folder, 'tools', 'pack.py'), 'local', story], check=True); shutil.copytree(os.path.join(folder, 'dist', 'local'), os.path.join(out, path)); share(path, NAME.get(path), text, path + '.jpg')
TEXT = {'five': '다섯 장과 종장으로 된 정통 판타지 도트 RPG. 설치 없이 바로 합니다', 'awake': '밤 열한 시에 퇴근해 잠들었더니 낯선 마을. 25분쯤 걸리는 도트 RPG · Asleep after work, awake in a strange village. A 25-minute pixel-art RPG'}
for a in sys.argv[1:]: k, d = a.split('=', 1); game(k, os.path.abspath(d), 'story.js', TEXT[k])
os.makedirs(os.path.join(out, 'kit')); shutil.copy(os.path.join(R, 'kit.html'), os.path.join(out, 'kit', 'index.html')); share('kit', 'Dot RPG Kit · Playground', 'Play the sample game, then draw a map and walk around in it. A free pixel-art RPG kit', 'kit.jpg')
# the sample used to have its own page. Old links go to the playground
os.makedirs(os.path.join(out, 'lantern')); open(os.path.join(out, 'lantern', 'index.html'), 'w', encoding='utf8', newline='\n').write('<!DOCTYPE html><meta charset="utf-8"><title>Dot RPG Kit</title><script>location.replace("../kit/" + location.search)</script><noscript><meta http-equiv="refresh" content="0;url=../kit/"></noscript><a href="../kit/">Playground</a>\n')
share('', None, 'Pixel-art RPGs to play right in the browser, and a playground to make your own', 'card.jpg'); print('dist/site', f'{sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(out) for f in fs) // 1024}KB')
