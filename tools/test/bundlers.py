import t
# 같은 게임을 파이썬, Vite, webpack으로 만들어 크기와 동작을 견준다. npm으로 받을 것이 있어 인터넷이 필요하다
import importlib.metadata,json,os,re,shutil,subprocess,tempfile,time
from playwright.sync_api import sync_playwright
W=tempfile.mkdtemp(prefix='kitb');ENV={**os.environ,'PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD':'1','NO_COLOR':'1'};ENV.pop('FORCE_COLOR',None)
def sh(c,cwd,ok=True):
    r=subprocess.run(c,shell=True,cwd=cwd,env=ENV,capture_output=True,text=True)
    if ok and r.returncode:print('BAD',c,(r.stdout+r.stderr)[-900:])
    return r.stdout+r.stderr
sh(f'npm pack --pack-destination {W}',t.ROOT);tgz=[f for f in os.listdir(W) if f.endswith('.tgz')][0];PW=importlib.metadata.version('playwright')
def try_(pg,url,name):
    err=[];pg.on('pageerror',lambda e:err.append(str(e)[:200]));pg.on('console',lambda m:m.type=='error' and err.append(m.text[:200]));pg.goto(url);pg.wait_for_function('window.KIT&&KIT.g.state',timeout=20000);pg.wait_for_timeout(1200)
    for _ in range(30):
        pg.evaluate("for(const i of['dlg','got']){const e=document.getElementById(i);if(!e.hidden)e.click()}")
        pg.wait_for_timeout(120)
    a=pg.evaluate("[KIT.g.hero.x,KIT.g.hero.y]");pg.keyboard.down('ArrowUp');pg.wait_for_timeout(700);pg.keyboard.up('ArrowUp');z=pg.evaluate("[KIT.g.hero.x,KIT.g.hero.y]");pg.screenshot(path=f'shot/bundle_{name}.png');pg.context.close()
    return ['walked',a!=z,'errors',err]
size=lambda d:sum(os.path.getsize(os.path.join(r,f)) for r,_,F in os.walk(d) for f in F)//1024
with sync_playwright() as p:
    b=p.chromium.launch();new=lambda:b.new_context(viewport={'width':390,'height':760}).new_page()
    def built(d,name):
        pg=new();pg.route('**/*',lambda r:(lambda f:r.fulfill(path=f) if os.path.isfile(f) else r.fulfill(status=204,body=''))(d+(r.request.url.split('game.test')[1].split('?')[0].replace('/','/index.html',1) if r.request.url.endswith('.test/') else r.request.url.split('game.test')[1])));return try_(pg,'http://game.test/',name)
    sh('python3 tools/pack.py local',t.ROOT);print('python',built(t.ROOT+'/dist/local','python'));S={'python':size(t.ROOT+'/dist/local')}
    for k,out in(('vite','dist'),('webpack','public')):
        d=f'{W}/{k}';shutil.copytree(f'{t.ROOT}/examples/{k}',d,ignore=shutil.ignore_patterns('node_modules','dist'));j=json.load(open(d+'/package.json'));j['dependencies']['dot-rpg-kit']='file:../'+tgz;j['devDependencies']['playwright']=PW;json.dump(j,open(d+'/package.json','w'));sh('for i in 1 2 3; do npm install --no-audit --no-fund && exit; sleep 5; done; exit 1',d)
        said=sh('npm run build',d);print(k,'before the check, everything stays:','until the story is tried' in said);first=size(d+'/'+out)
        print(k,re.findall(r'Tried.*whole game',sh('npm run check',d)));said=sh('npm run build',d);print(k,'after it, less:','until the story is tried' not in said,size(d+'/'+out)<first-100,built(d+'/'+out,k));S[k]=size(d+'/'+out)
        js=''.join(open(os.path.join(r,f),encoding='utf8').read() for r,_,F in os.walk(d+'/'+out) for f in F if re.search(r'\.(js|txt)$',f));print(k,'keeps the license:','MIT License' in js)
        s=open(d+'/story.js').read();open(d+'/story.js','w').write(s.replace("onStart: async g => {","onStart: async g => { await g.give(['cr', 'own'].join(''));",1));print(k,'changed story, everything again:','until the story is tried' in sh('npm run build',d));print(k,re.findall(r'Kept because.*',sh('npm run check',d)))
        port={'vite':5197,'webpack':5198}[k];q=subprocess.Popen(['npx',*(['vite','--port',str(port),'--strictPort'] if k=='vite' else ['webpack','serve','--mode','development','--port',str(port)])],cwd=d,env=ENV,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True)
        try:
            for _ in range(60):
                time.sleep(.5)
                if subprocess.run(['curl','-sf','--noproxy','localhost','-o','/dev/null',f'http://localhost:{port}/']).returncode==0:break
            pg=new();print(k,'while developing',try_(pg,f'http://localhost:{port}/',k+'_dev'))
        finally:
            import signal;os.killpg(q.pid,signal.SIGTERM)
    print('KB',S);b.close()
shutil.rmtree(W,ignore_errors=True)
