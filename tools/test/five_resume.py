"""여섯 장면마다 창을 닫았다 다시 열고, 보스마다 한 번씩 쓰러져도 엔딩까지 가는지 본다"""
import t, shutil, tempfile
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':220,'height':420}); pg=c.new_page(); pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500])); pg.on('console',lambda m:print('CON',m.text[:300]) if m.type=='error' else None)
    d=tempfile.mkdtemp(); shutil.copytree(t.ROOT+'/game',d+'/g'); k=open(d+'/g/dot-rpg-kit.js').read(); i=k.rindex('})();'); open(d+'/g/dot-rpg-kit.js','w').write(k[:i]+open(t.ROOT+'/tools/test/bot.js').read()+'\nwindow.DBG=x=>eval(x);\n'+k[i:])
    pg.goto('file://'+d+'/g/index.html'); pg.wait_for_timeout(2500); ids=pg.evaluate("DBG('S0.steps.map(s=>s.id)')"); downs=0; died=set()
    for stop in ids[5::6]+['']:
        pg.evaluate("s=>{window.B=BOT({stop:s})}",stop)
        for _ in range(3000):
            pg.wait_for_timeout(80); r=pg.evaluate("[B.done,B.stuck,DBG('ui.bossM&&!ev.busy&&ui.bossM.hp<ui.bossM.max*.7?S0.steps[G.flags.m].id:null')]")
            if r[2] and r[2] not in died: died.add(r[2]); downs+=1; pg.evaluate("DBG('hero.inv=0;G.hp=1;hurtHero(9999,hero.x,hero.y)')")
            if r[0] or r[1]: break
        if r[1]: print('막힘',stop,r[1]); break
        if not stop: print('엔딩 도착'); break
        pg.wait_for_timeout(1800); a=pg.evaluate("DBG('[G.flags.m,G.lv,G.map]')"); pg.reload(); pg.wait_for_timeout(1500); z=pg.evaluate("DBG('[G.flags.m,G.lv,G.map]')"); cam=pg.evaluate("DBG('Math.abs(cam.x+W/2-hero.x)<W&&Math.abs(cam.y+H/2-hero.y)<H')"); print('이어하기','' if cam else '카메라 벗어남','같음' if a[0]==z[0] and a[1]==z[1] else '다름',a,z)
    print('쓰러진 보스전',downs,sorted(died)); b.close()
