import t
# 서버 방식: 쓰러짐, 보스, 퀘스트 완료까지
import subprocess,time,json,os,hashlib
from playwright.sync_api import sync_playwright
K=t.ROOT+'/examples/server/';E={**os.environ,'DATA':'/tmp/lkdata2','PORT':'8091'};os.makedirs('/tmp/lkdata2',exist_ok=True)
W=json.load(open(K+'world-sample.json'));ex=[w for w in W['online']['warps'] if w['from']=='forest'][0];bx,by=W['online']['battles']['golem']['list'][0][1]
def save(tok,**o):
    g=dict(maxhp=60,maxmp=20,atk=40,mat=3,**{'def':0},spd=0,crit=0,hp=60,mp=20,lv=5,exp=0,gold=100,items={'sword_wood':1},equip={'weapon':'sword_wood'},skills=['fire'],skill='fire',name='x',sprite='hero');g.update(o.pop('g',{}))
    json.dump(dict(v=1,g=g,done={},opened={},kills={},story=dict(flags={},quests={'bell':{'step':2,'done':False}},opened={}),**o),open('/tmp/lkdata2/'+hashlib.sha256(tok.encode()).hexdigest()+'.json','w'))
T1='a'*48;T2='b'*48;save(T1,x=bx*16,y=by*16+90,map='cave');fm=W['maps']['forest']['mons'][0];save(T2,x=fm['at'][0]*16,y=fm['at'][1]*16,map='forest',g=dict(hp=3,atk=1))
s=subprocess.Popen(['node',K+'server.js','--sample'],env=E);time.sleep(1.2)
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def op(tok):
        c=b.new_context(locale='ko-KR',viewport={'width':412,'height':800},device_scale_factor=2);pg=c.new_page();pg.on('pageerror',lambda e:print('ERR',e));pg.on('console',lambda m:m.type in('error','warning') and 'AudioContext' not in m.text and print('CON',m.text[:300]));pg.goto('http://127.0.0.1:8091/');pg.evaluate("t=>localStorage.setItem('dot-rpg-kit:token:ws://127.0.0.1:8091',t)",tok);pg.wait_for_timeout(2500)
        pg.evaluate("()=>{window.auto=setInterval(()=>{const $=i=>document.getElementById(i);if(!$('choices').hidden)$('choices').children[0].click();else if(!$('dlg').hidden)$('dlg').click();else if(!$('got').hidden)$('got').click();if(!$('end').hidden)$('endb').click()},60)}");pg.wait_for_timeout(4000);pg.evaluate("()=>KIT.NET.connect('ws://127.0.0.1:8091','시험')");return pg
    B=op(T2);r=[]
    for i in range(24):
        r.append(B.evaluate("[KIT.g.map,Math.ceil(KIT.g.state.hp)]"));B.wait_for_timeout(400)
        if r[-1][0]!='forest':break
    print('down',r[0],'->',r[-1],B.evaluate("[KIT.g.state.gold,KIT.g.state.maxhp]"));B.keyboard.down('ArrowUp');y=B.evaluate("KIT.g.hero.y");B.wait_for_timeout(600);B.keyboard.up('ArrowUp');print('moves again',y-B.evaluate("KIT.g.hero.y"))
    A=op(T1);print('at',A.evaluate("[KIT.g.map,KIT.g.hero.x/16,KIT.g.hero.y/16]"));A.keyboard.down('ArrowUp')
    for i in range(80):
        A.wait_for_timeout(150)
        if A.evaluate("KIT.actors().some(a=>a.boss)"):break
    A.keyboard.up('ArrowUp');A.wait_for_timeout(600);A.screenshot(path='shot/srv3.png');print('boss',A.evaluate("KIT.actors().filter(a=>a.boss).map(a=>[a.id,a.hp])"))
    for i in range(120):
        q=A.evaluate("()=>{const h=KIT.g.hero,m=KIT.actors().find(a=>a.boss&&!a.dead),k=(t,c)=>dispatchEvent(new KeyboardEvent(t,{key:c}));for(const c of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])k('keyup',c);if(!m)return KIT.g.map;const dx=m.x-h.x,dy=m.y-h.y;if(Math.hypot(dx,dy)>38){if(Math.abs(dx)>6)k('keydown',dx>0?'ArrowRight':'ArrowLeft');if(Math.abs(dy)>6)k('keydown',dy>0?'ArrowDown':'ArrowUp')}else{h.row=Math.abs(dx)>Math.abs(dy)?(dx>0?2:3):dy>0?0:1;k('keydown',' ')}return KIT.g.map}");A.wait_for_timeout(120)
        if q=='village':break
    A.wait_for_timeout(3000);print('after boss',A.evaluate("[KIT.g.map,KIT.g.state.items,KIT.g.state.quests,KIT.g.state.hp]"))
    print('quest',A.evaluate("KIT.g.questDone('bell').then(r=>[r,KIT.g.state.gold,KIT.g.state.items],e=>e.message)"));print('again',A.evaluate("KIT.NET.req({t:'quest',id:'bell'}).then(()=>'?',e=>e.message)"))
    b.close()
finally:s.terminate()
E['PORT']='8092'
for n in (50,150):
    s=subprocess.Popen(['node',K+'server.js','--sample'],env={**E,'DATA':'/tmp/lkbots'},stdout=subprocess.DEVNULL);time.sleep(1);print(n,subprocess.run(['node',K+'bots.js',str(n),'10'],env={**E,'URL':'ws://127.0.0.1:8092'},capture_output=True,text=True).stdout.strip());s.terminate();s.wait()
