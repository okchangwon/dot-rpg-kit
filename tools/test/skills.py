import t
# 기술 전부를 혼자, 협동, 서버에서 써 보고 제 효과를 내는지 확인한다
import subprocess,time,json,os,shutil
from playwright.sync_api import sync_playwright
HURT=set('fire lance ice snow bolt chain meteor quake leaf wind wave mist vortex drain holy spin dash edge flurry slam jabs rise kick palm rain pierce volley'.split())
ST={'lance':'slow','ice':'freeze','snow':'slow','quake':'stun','vortex':'slow','lull':'sleep','slam':'stun','rise':'stun','kick':'stun'}
def judge(where,R,quiet=False):
    bad=[]
    for k,r in R.items():
        if k!='parry' and (k in HURT)!=(r['dmg']>0):bad.append([k,'damage',r['dmg']])
        if k in ST and ST[k] not in r['st']:bad.append([k,'state',r['st']])
        if r['mp']<=0:bad.append([k,'mp',r['mp']])
        if k in('dash','blink') and r['dx']<50:bad.append([k,'moved',r['dx']])
        if k in('heal','regen','drain') and r['hp']<=0:bad.append([k,'heal',r['hp']])
        if k in('regen','guard','might','haste','focus') and k not in r['buff']:bad.append([k,'buff',r['buff']])
    if not quiet:print(where,len(R),'skills, problems:',bad or 0)
    return bad
SRV=subprocess.Popen(['python3','-m','http.server','8124','--bind','127.0.0.1','-d',t.ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);s=None
ARGS=['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=ARGS);c=b.new_context(locale='ko-KR',viewport={'width':412,'height':800},has_touch=True)
    def page():
        pg=c.new_page();pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500]));pg.goto('http://127.0.0.1:8124/kit.html');pg.wait_for_timeout(2000);return pg
    A=page();ids=A.evaluate("Object.keys(SKILL)")
    print('icons',A.evaluate("Object.keys(SKILL).filter(k=>!SKI[SKILL[k].icon[0]]||!ELEM[SKILL[k].icon[1]])"),'unknown effects',A.evaluate("Object.keys(SKILL).flatMap(k=>['cast','big','hit','link','step'].map(q=>SKILL[k][q]).filter(i=>i&&!FXD[i]))"),'unknown sounds',A.evaluate("Object.keys(SKILL).filter(k=>!SFX[SKILL[k].sound])"),'without Korean',A.evaluate("Object.keys(SKILL).filter(k=>!/[가-힣]/.test(SKILL[k].name+'')||!/[가-힣]/.test(SKILL[k].desc+''))"))
    ONE="""async k=>{for(const a of actors.slice())if(a.kind===2)delActor(a);ART.clear();hero.x=15*16;hero.y=24*16;hero.row=2;hero.dash=null;hero.kb=0;hero.anim='idle';hero.cast=0;Object.assign(G,{hp:20,maxhp:60,mp:99,maxmp:99,mat:5,atk:5,buff:{},skills:Object.keys(SKILL),skill:k});ev.busy=0;
      const L=[[40,0],[66,10],[24,40],[-40,-10]].map(([x,y])=>{const m=mkMon('mush',hero.x+x,hero.y+y,{solo:SOLO});m.hp=m.max=900;m.cd=9;m.mon={...m.mon,stat:{...m.mon.stat,atk:0}};addActor(m);return m});const st=new Set(),x0=hero.x;hero.inv=9;castSkill();const mp=99-G.mp;for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,50));for(const m of L){if(m.slowT>T)st.add('slow');if(m.stopT>T)st.add(m.stopK)}}return {dmg:L.reduce((a,m)=>a+900-m.hp,0),st:[...st],mp,dx:Math.abs(hero.x-x0),hp:G.hp-20,buff:Object.keys(G.buff)}}"""
    A.evaluate("()=>{$('cont').hidden=true;startGame(S0,{...newState(),map:'village',x:15,y:24,hour:14})}");A.wait_for_timeout(600)
    judge('alone',{k:A.evaluate(ONE.replace('SOLO','true'),k) for k in ids})
    # 보호막이 피해를 먼저 받고, 다 쓰면 깨진다. 강화는 저장되지 않는다
    print('barrier',A.evaluate("()=>{const o=[];G.hp=50;G.buff={};G.mp=99;RULE.cast(G,'guard');const g0=G.buff.guard.guard;hero.inv=0;hurtHero(8,0,0);o.push(G.hp,G.buff.guard.guard<g0);hero.inv=0;hurtHero(90,0,0);o.push(G.hp<50&&G.hp>=0,!G.buff.guard);G.hp=50;return o}"),'not in saves',A.evaluate("packState().buff===undefined"))
    A.evaluate("()=>{ui.abort();ev.busy=0}")
    print('own skill',A.evaluate("""()=>{const s={...S0,skills:{nova:{name:'Nova',mp:3,pow:2,area:60,big:'judgement',icon:['light','sea']}}};startGame(s,{...newState(),map:'village',x:15,y:24});const r=[SKILL.nova.name,!!drawIcon(...SKILL.nova.icon)];delete SKILL.nova;return r}"""))
    # 협동: 손님이 쓴 기술이 방장의 몬스터에게 듣고, 회복은 곁의 사람에게도 간다
    B=page()
    for i,x in enumerate([A,B]):
        x.evaluate("i=>{$('cont').hidden=true;startGame(S0,{...newState(),map:'forest',x:S0.maps.forest.layout.spots[0][0]+i,y:S0.maps.forest.layout.spots[0][1]+2})}",i);x.evaluate("n=>NET.join('tab',n)",'AB'[i])
    A.wait_for_timeout(2500);h=[x.evaluate("NET.host") for x in [A,B]];H,Q=(A,B) if h[0] else (B,A);print('host',h)
    H.evaluate("()=>{for(const m of actors)if(m.kind===2){m.hp=m.max=900;m.mon={...m.mon,stat:{...m.mon.stat,atk:0}}}}");Q.wait_for_timeout(600)
    print('guest to host',Q.evaluate("""async()=>{const m=actors.find(a=>a.pup);window.mm=m.mid;hero.x=m.x-20;hero.y=m.y;hero.row=2;hero.kb=0;Object.assign(G,{mp:99,maxmp:99,mat:5,skill:'quake',hp:99,maxhp:99});G.skills=['quake','heal'];castSkill();return m.mid}"""));mid=Q.evaluate("mm")
    print(' host sees',H.evaluate("async i=>{const r=[false,false];for(let k=0;k<40&&!(r[0]&&r[1]);k++){const m=actors.find(a=>a.mid===i);if(m&&m.hp<900)r[0]=true;if(m&&m.stopT>T)r[1]=m.stopK;await new Promise(q=>setTimeout(q,50))}return r}",mid))
    H.evaluate("()=>{G.maxhp=99;G.hp=10;const q=actors.find(a=>a.peer);hero.x=q.x+10;hero.y=q.y}");Q.wait_for_timeout(300);Q.evaluate("()=>{hero.anim='idle';hero.kb=0;G.skill='heal';castSkill()}");Q.wait_for_timeout(700);print(' friend healed',H.evaluate("G.hp>10"))
    # 서버
    w=json.loads(A.evaluate("()=>{NET.leave();return JSON.stringify(KIT.bakeWorld(window.STORY(KIT)))}"));sp=w['maps']['forest']['mons'][0]['at'];w['start']={'map':'forest','at':sp,'face':'right'};w['hero'].update(hp=5000,mp=900,skills=ids)
    for m in w['mons'].values():m['stat'].update(hp=90000,atk=8,gold=0)
    for q in w['maps']['forest']['mons']:q['hp']=90000
    b.close();open('/tmp/lkworld.json','w').write(json.dumps(w));shutil.rmtree('/tmp/lkskill',ignore_errors=True);s=subprocess.Popen(['node',t.ROOT+'/examples/server/server.js','--sample'],env={**os.environ,'DATA':'/tmp/lkskill','PORT':'8092','WORLD':'/tmp/lkworld.json'});time.sleep(1.2)
    b=p.chromium.launch(args=ARGS);pg=b.new_page(locale='ko-KR');pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500]));pg.goto('http://127.0.0.1:8092/');pg.wait_for_timeout(2500);pg.evaluate("()=>{window.auto=setInterval(()=>{const $=i=>document.getElementById(i);if(!$('dlg').hidden)$('dlg').click();else if(!$('got').hidden)$('got').click()},60)}");pg.wait_for_timeout(4500);pg.evaluate("()=>KIT.NET.connect('ws://127.0.0.1:8092','라온')");pg.wait_for_timeout(1500)
    print('joined',pg.evaluate('[KIT.NET.mode,KIT.g.map,KIT.g.hero.x/16,KIT.g.hero.y/16,KIT.actors().filter(a=>a.pup).length]'),flush=True)
    R={}
    tries={}
    def once(k,i):
        return pg.evaluate("""async ([k,turn])=>{const h=KIT.g.hero,G=KIT.g.state,zz=ms=>new Promise(r=>setTimeout(r,ms)),L=()=>KIT.actors().filter(a=>a.pup&&!a.dead),near=()=>L().sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y))[0];const key=(t,c)=>dispatchEvent(new KeyboardEvent(t,{key:c}));for(let i=0;i<60&&Math.hypot(near().x-h.x,near().y-h.y)>40;i++){const q=near(),a=q.x-h.x,b=q.y-h.y,side=i%12>7;const c=(Math.abs(a)>Math.abs(b))!==side?(a>0?'ArrowRight':'ArrowLeft'):b>0?'ArrowDown':'ArrowUp';key('keydown',c);await zz(100);key('keyup',c)}
          const m=near(),dx=m.x-h.x,dy=m.y-h.y,mv=k==='dash'||k==='blink';G.bar={on:[k],seen:[...G.skills]};await zz(60);for(let i=0;i<700&&(h.anim==='hit'||h.kb>0||document.getElementById('skill').classList.contains('cool'));i++)await zz(25);h.row=mv&&turn?(turn+1)%4:Math.abs(dx)>Math.abs(dy)?(dx>0?2:3):dy>0?0:1;G.skill=k;const sum=()=>L().reduce((a,m)=>a+m.hp,0),h0=sum(),x0=h.x,y0=h.y,p0=G.mp,l0=G.hp;let hp=0;const st=new Set();await zz(60);let b0=document.getElementById('skill');b0.hidden=false;b0.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));const mp=p0-G.mp;let last=G.hp,far=0;for(let i=0;i<32;i++){await zz(50);if(G.hp>last)hp+=G.hp-last;last=G.hp;far=Math.max(far,Math.hypot(h.x-x0,h.y-y0));for(const m of L()){if(m.slowT>0)st.add('slow');if(m.stopT>0)st.add(m.stopK)}}for(const m of L())m.slowT=m.stopT=0;return {dmg:h0-sum(),st:[...st],mp,dx:far,hp,buff:Object.keys(G.buff||{}),l0}}""",[k,i])
    for k in ids: # 맞는 중이거나 앞이 막혔으면 방향과 때를 바꿔 다시
        for i in range(6):
            r=once(k,i if i%2 else 0);tries[k]=i+1 # 홀수 번째는 트인 쪽으로, 짝수 번째는 몬스터 쪽으로
            if k in R:r.update(dmg=max(r['dmg'],R[k]['dmg']),dx=max(r['dx'],R[k]['dx']),st=r['st']+R[k]['st'],mp=max(r['mp'],R[k]['mp']),hp=max(r['hp'],R[k]['hp']))
            R[k]=r
            if '-v' in os.sys.argv:print(k,i,r,flush=True)
            if not judge('',{k:R[k]},True):break
    judge('server',R);print(' more than one try',{k:n for k,n in tries.items() if n>1})
    if '-v' in os.sys.argv:print(json.dumps(R))
    print('server buffs reach stats',pg.evaluate("()=>{const G=KIT.g.state;return [G.mp,G.hp>0,JSON.stringify(G.buff)]}"))
    # 서버에서 받아치기: 몬스터가 먼저 때리게 두고 기다린다
    print('server counter',pg.evaluate("""async()=>{const h=KIT.g.hero,G=KIT.g.state,zz=ms=>new Promise(r=>setTimeout(r,ms)),b=document.getElementById('skill'),key=(t,c)=>dispatchEvent(new KeyboardEvent(t,{key:c}));G.bar={on:['parry'],seen:[...G.skills]};for(let n=0;n<40;n++){const L=()=>KIT.actors().filter(a=>a.pup&&!a.dead),q=L().sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y))[0];if(Math.hypot(q.x-h.x,q.y-h.y)>34){const c=Math.abs(q.x-h.x)>Math.abs(q.y-h.y)?(q.x>h.x?'ArrowRight':'ArrowLeft'):(q.y>h.y?'ArrowDown':'ArrowUp');key('keydown',c);await zz(250);key('keyup',c);continue}for(let i=0;i<300&&b.classList.contains('cool');i++)await zz(25);const s=()=>L().reduce((a,m)=>a+m.hp,0),h0=s(),l0=G.hp;dispatchEvent(new KeyboardEvent('keydown',{key:'1'}));dispatchEvent(new KeyboardEvent('keyup',{key:'1'}));for(let i=0;i<24;i++){await zz(50);if(s()<h0)return [true,G.hp>=l0]}}return 'never'}"""),flush=True)
    b.close()
finally:
    SRV.kill()
    if s:s.terminate()
