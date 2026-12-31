import t
# 서버 방식 시험: 월드 굽기 → 서버 실행 → 두 화면 접속 → 플레이, 속임수 거부, 다시 접속
import subprocess,time,json,os,shutil,urllib.request
from playwright.sync_api import sync_playwright
K=t.ROOT+'/examples/server/'
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(locale='ko-KR');pg.on('pageerror',lambda e:print('ERR',e));pg.goto('file://'+t.ROOT+'/kit.html');pg.wait_for_timeout(2500)
    w=pg.evaluate("()=>{const t=performance.now();const w=KIT.bakeWorld();window.bt=performance.now()-t;return JSON.stringify(w)}");open(K+'world-sample.json','w').write(w);print('bake',len(w),'bytes',round(pg.evaluate('bt')),'ms');b.close()
    shutil.rmtree('/tmp/lkdata',ignore_errors=True);E={**os.environ,'DATA':'/tmp/lkdata','PORT':'8090'};start=lambda:subprocess.Popen(['node',K+'server.js','--sample'],env=E)
    s=start();time.sleep(1.2)
    try:
        b=p.chromium.launch(args=['--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']);P=[]
        for n in ['라온','세렌']:
            c=b.new_context(locale='ko-KR',viewport={'width':412,'height':800},device_scale_factor=2,has_touch=True);pg=c.new_page();pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500]));pg.on('console',lambda m:m.type in('error','warning') and 'AudioContext' not in m.text and print('CON',m.text[:300]));pg.goto('http://127.0.0.1:8090/');pg.wait_for_timeout(2500)
            pg.evaluate("()=>{window.auto=setInterval(()=>{const $=i=>document.getElementById(i);if(!$('choices').hidden)$('choices').children[0].click();else if(!$('dlg').hidden)$('dlg').click();else if(!$('got').hidden)$('got').click();if(!$('end').hidden)$('endb').click()},60)}");pg.wait_for_timeout(4500)
            pg.evaluate("n=>KIT.NET.connect('ws://127.0.0.1:8090',n)",n);P.append(pg)
        A,B=P;A.wait_for_timeout(1000);G="KIT.g.state";al=lambda q:[x.evaluate(q) for x in P]
        print('peers',al("[KIT.NET.mode,[...KIT.NET.peers.values()].map(p=>p.n).join()]"))
        raw=lambda x,o:x.evaluate("o=>KIT.NET.req(o).then(r=>'허용 '+JSON.stringify(r),e=>'거부: '+e.message)",o)
        # 속임수
        A.evaluate("()=>{const G=KIT.g.state;G.gold=999999;G.atk=999;G.items.elixir=99}");print('buy with fake gold',raw(A,{'t':'buy','id':'sword'}))
        for o in [{'t':'chest','key':'chest:forest:key'},{'t':'grant','id':'bell'},{'t':'quest','id':'bell'},{'t':'use','id':'elixir'},{'t':'warp','map':'cave'},{'t':'equip','id':'constructor'},{'t':'grant','id':'__proto__'},{'t':'warp','map':'constructor'}]:print(' ',o,raw(A,o))
        A.evaluate("()=>{KIT.g.hero.x+=200}");A.wait_for_timeout(500);print('teleport corrected',A.evaluate("KIT.g.hero.x/16"),'server gold restored after own action',raw(A,{'t':'grant','id':'bolt'}),A.evaluate("[KIT.g.state.gold,KIT.g.state.atk,KIT.g.state.items.elixir||0]"),'again',raw(A,{'t':'grant','id':'bolt'}))
        # 걸어서 숲으로
        for x in P:x.evaluate("()=>KIT.g.hero.scripted=false")
        def walk(x,to):
            return x.evaluate("async to=>{await KIT.g.move('hero',to,{speed:4});return [KIT.g.hero.x/16,KIT.g.hero.y/16]}",to)
        print('walk',walk(A,[15,24]),walk(A,[15,38.6]));walk(B,[15,24]);walk(B,[15.4,38.6])
        for x in P:x.keyboard.down('ArrowDown')
        A.wait_for_timeout(1500)
        for x in P:x.keyboard.up('ArrowDown')
        A.wait_for_timeout(700);print('maps',al("[KIT.g.map,KIT.NET.near()]"))
        # 사냥: 진짜 속도로 다가가 베기
        hunt="""async sec=>{const N=KIT.NET,h=KIT.g.hero,t0=performance.now();let kills=0;const G0=KIT.g.state,e0=G0.exp+G0.lv*100;while(performance.now()-t0<sec*1000){const L=window.__act();if(!L.length)break;L.sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y));const m=L[0],dx=m.x-h.x,dy=m.y-h.y;const k=c=>dispatchEvent(new KeyboardEvent('keydown',{key:c})),u=c=>dispatchEvent(new KeyboardEvent('keyup',{key:c}));for(const c of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])u(c);if(Math.hypot(dx,dy)>20){if(Math.abs(dx)>6)k(dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dy)>6)k(dy>0?'ArrowDown':'ArrowUp')}else{h.row=Math.abs(dx)>Math.abs(dy)?(dx>0?2:3):dy>0?0:1;k(' ')}await new Promise(r=>setTimeout(r,60))}for(const c of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])dispatchEvent(new KeyboardEvent('keyup',{key:c}));const G=KIT.g.state;return {hp:G.hp,exp:G.exp,lv:G.lv,gold:G.gold,items:G.items,map:KIT.g.map}}"""
        for x in P:x.evaluate("()=>{window.__act=()=>KIT.actors().filter(a=>a.pup&&!a.dead)}")
        print('A hunts',A.evaluate(hunt,16));print('B sees',B.evaluate("[KIT.g.state.exp,KIT.g.state.lv,KIT.actors().filter(a=>a.pup).length]"));A.screenshot(path='shot/srv1.png');B.screenshot(path='shot/srv2.png')
        before=A.evaluate("JSON.stringify([KIT.g.state.lv,KIT.g.state.exp,KIT.g.state.gold,KIT.g.state.skills])");print('status',urllib.request.urlopen('http://127.0.0.1:8090/status').read().decode())
        # 서버 껐다 켜도 이어지나
        s.terminate();s.wait(10);A.wait_for_timeout(800);print('after stop',A.evaluate("[KIT.NET.on,KIT.g.map,KIT.g.state.gold]"));s=start();time.sleep(1.2);A.evaluate("()=>KIT.NET.connect('ws://127.0.0.1:8090','라온')");A.wait_for_timeout(500);print('resume',before==A.evaluate("JSON.stringify([KIT.g.state.lv,KIT.g.state.exp,KIT.g.state.gold,KIT.g.state.skills])"),before);b.close()
    finally:s.terminate()
