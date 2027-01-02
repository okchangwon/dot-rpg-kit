# Classes: defaults, changing every part, the guide's own example, gear limits, basic attacks, changing class, saves, the checker, co-op and a server
import t,re,os,json,shutil,subprocess,time,html
MORE="""jobs: { mage: { sprite: 'witch', grow: { mat: 3 } }, cleric: null }"""
SRV=subprocess.Popen(['python3','-m','http.server','8125','--bind','127.0.0.1','-d',t.ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1);s=None
ARGS=['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']
guide=open(t.ROOT+'/docs/GUIDE.md',encoding='utf8').read();g=guide[guide.index('## Classes'):guide.index('## Shops')];JOBS=re.search(r'```(?:js)?\n(jobs: \{.*?\n\})\n?```',g,re.S)[1];ITEMS=re.search(r'```(?:js)?\n(items: .*?)\n?```',g,re.S)[1]
try:
  with t.sync_playwright() as p:
    b=p.chromium.launch(args=ARGS);c=b.new_context(locale='ko-KR',viewport={'width':390,'height':760},device_scale_factor=2)
    def page():
        pg=c.new_page();pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:400]));pg.goto('http://127.0.0.1:8125/kit.html');pg.wait_for_timeout(2000)
        pg.evaluate("""()=>{$('cont').hidden=true;window.go=s=>{for(let i=0;i<s*60;i++)update(1/60)};window.begin=(o={})=>{startGame({...S0,jobs:undefined,system:undefined,onStart:null,hero:{},...o},{map:'village',x:15,y:24,hour:14});paused=false;ev.busy=0};
          window.foe=(x,y)=>{for(const a of actors.slice())if(a.kind===2)delActor(a);clearCool();ART.clear();for(const s of shots)s.on=false;hero.x=240;hero.y=384;hero.row=Math.abs(x)>=Math.abs(y)?x>0?2:3:y>0?0:1;hero.kb=0;hero.dash=null;hero.anim='idle';hero.cast=0;hero.inv=9;const m=mkMon('mush',240+x,384+y,{solo:true});m.hp=m.max=900;m.mon={...m.mon,ai:'still',stat:{...m.mon.stat,def:0,atk:0}};addActor(m);return m};
          window.hitOnce=(x,y)=>{const m=foe(x,y);G.mp=1;G.crit=0;action();go(1);return [900-m.hp>0,+(G.mp-1).toFixed(1)]}}""");return pg
    A=page()
    print('defaults',A.evaluate("()=>Object.keys(JOB).map(j=>{begin({hero:{job:j}});return [j,G.sprite,G.maxhp,G.skills.join(),G.equip.weapon,G.items.potion,'|',hitOnce(28,0),hitOnce(75,0),hitOnce(0,-70)].join(' ')}).join(' / ')"))
    print('without a class: same as before',A.evaluate("()=>{begin({hero:{sprite:'hero',atk:5}});const r=[!!G.job,G.atk,RULE.swing(G),RULE.basic(G),hitOnce(28,0),hitOnce(60,0),$('actL').textContent];RULE.addExp(G,16);return [...r,G.atk,G.maxhp,RULE.give(G,'bow')&&RULE.equip(G,'bow')]}"))
    print('levels teach skills',A.evaluate("()=>{begin({hero:{job:'mage'}});const r=[];for(let i=0;i<7;i++){r.push(G.lv+':'+G.skills.length);RULE.addExp(G,need(G.lv)-G.exp)}return r.join(' ')}"))
    # 전직: 레벨과 따로 올린 능력치는 남고, 앞 기술은 잊고, 못 드는 것은 벗고, 처음 한 번만 받는다
    print('changing class',A.evaluate("""async()=>{begin({hero:{job:'mage'}});for(let i=0;i<4;i++)RULE.addExp(G,need(G.lv)-G.exp);RULE.give(G,'heart');RULE.use(G,'heart');G.skills.push('blink');const hp=G.maxhp;await g.job('swordsman');const a=[G.lv,G.maxhp-RULE.natural(G,'maxhp'),G.skills.join(),G.equip.weapon,G.sprite,hero.sheet.id];const n=G.items.sword_wood;await g.job('mage');const b=[G.maxhp===hp,G.skills.join(),G.equip.weapon];await g.job('swordsman');return [...a,...b,G.items.sword_wood===n]}"""))
    print('keep, looks',A.evaluate("async()=>{begin({hero:{job:'mage'}});await g.job('archer',{keep:true,sprite:false});return [G.skills.join(),G.sprite,g.isJob('archer'),g.isJob('mage'),g.isJob()]}"))
    print('gear',A.evaluate("()=>['swordsman','mage','archer','cleric'].map(j=>{begin({hero:{job:j}});return ['sword','staff','bow','armor_iron','armor','tome','quiver','shield'].map(i=>{RULE.give(G,i);return RULE.equip(G,i)?1:0}).join('')})"),'limits off',A.evaluate("()=>{begin({hero:{job:'mage'},system:{jobs:{wear:false}}});RULE.give(G,'sword');return RULE.equip(G,'sword')}"))
    # 가이드의 예제 그대로
    A.evaluate("([j,i])=>{const x=new Function('return ({'+j+',\\n'+i+'\\n})')();begin({jobs:x.jobs,items:x.items,hero:{job:'monk'}});window.X=x}",[JOBS,ITEMS])
    print('guide example',A.evaluate("()=>[Object.keys(JOB).join(),JOB.mage.sprite,JOB.mage.grow.mat,JOB.mage.grow.maxhp,JOB.ranger.learn[1][0],JOB.ranger.attack.range,JOB.ranger.attack.shot,G.maxhp,G.skills.join(),JSON.stringify(G.equip),RULE.canWear(G,ITEM.sword),RULE.canWear(G,ITEM.armor_iron),hitOnce(24,0),hitOnce(40,0)]"))
    print(' monk swings faster',A.evaluate("()=>{const len=()=>{foe(300,0);action();let n=0;while(hero.anim==='attack'&&n<200){update(1/60);n++}return n};const a=len();G.job=null;const b=len();return a<b}"))
    print(' two arrows, no class shoots, keeps old skills',A.evaluate("""async()=>{begin({jobs:X.jobs,items:X.items,hero:{job:'archer'}});RULE.give(G,'bow_twin');RULE.equip(G,'bow_twin');foe(200,0);action();go(.25);const n=shots.filter(s=>s.on).length;begin({items:X.items,system:X.system,hero:{sprite:'hero'}});const a=[!!G.job,hitOnce(70,0)];G.skills=['fire'];await g.job('mage');await g.job('swordsman');return [n,...a,G.skills.join()]}"""))
    print('what it holds',A.evaluate("()=>['monk','mage','archer','swordsman'].map(j=>{begin({jobs:X.jobs,hero:{job:j}});const a=armArt(hero);return a===NOARM?'none':a===ARMS.glow?'glow':a===ARMS.bow?'bow':a===WEAPON?'sword':'?'})"),'own look',A.evaluate("()=>{begin({hero:{job:'swordsman'},jobs:{swordsman:{attack:{look:'staff'}}}});return armArt(hero)===ARMS.staff}"))
    print('weapon wins over class',A.evaluate("()=>{begin({hero:{job:'swordsman'},items:{throw:{name:'x',icon:['dagger','steel'],kind:'equip',slot:'weapon',atk:3,attack:{shot:'icelance',pierce:true,range:90}}}});RULE.give(G,'throw');RULE.equip(G,'throw');return [RULE.attack(G).shot,hitOnce(70,0)]}"))
    print('range ends',A.evaluate("()=>{begin({hero:{job:'cleric'}});return [hitOnce(70,0)[0],hitOnce(125,0)[0]]}"))
    # 고르는 화면
    A.evaluate("()=>{begin();window.R=null;g.job(['archer','mage'],{title:'길을 골라라',cancel:true}).then(r=>R=[r,G.job])}");A.wait_for_timeout(300);print('picker',A.evaluate("[$('jobn').textContent,[...document.querySelectorAll('.job b')].map(x=>x.textContent),$('jobgo').textContent,$('jobx').hidden,document.querySelectorAll('.jsk span').length]"));A.screenshot(path='shot/job_pick.png');A.locator('.job').nth(1).click();A.locator('#jobgo').click();A.wait_for_timeout(200);print(' picked',A.evaluate("R"),A.evaluate("$('jobp').hidden"))
    A.evaluate("()=>{window.R=1;g.job(null,{cancel:true}).then(r=>R=r)}");A.wait_for_timeout(200);A.locator('#jobx').click();A.wait_for_timeout(100);print(' cancelled',A.evaluate("[R,G.job]"))
    print(' your own screen',A.evaluate("async()=>{begin({system:{screens:{job:(box,g,o)=>{box.textContent=o.list.map(x=>x.id).join();setTimeout(()=>o.pick('cleric'),30)}}}});const r=await g.job();return [r,$('jobl').textContent]}"))
    print('button',A.evaluate("()=>['mage','archer','swordsman'].map(j=>{begin({hero:{job:j}});for(const a of actors.slice())if(a!==hero)delActor(a);go(.1);return $('actL').textContent})"))
    print('bag and shop say so',A.evaluate("()=>{begin({hero:{job:'mage'}});RULE.give(G,'sword');ui.mt='bag';ui.menu('bag');ui.sel='sword';ui.redraw();const r=[document.querySelector('#bagl .cant').textContent,document.querySelector('#bagl .do').disabled];ui.closeMenu();return r}"))
    A.evaluate("()=>{begin({hero:{job:'archer'}});ui.menu('skill')}");A.wait_for_timeout(200);print('later skills',A.evaluate("[...document.querySelectorAll('.later b')].map(x=>x.textContent)"));A.evaluate("ui.closeMenu()")
    print('save and load',A.evaluate("()=>{begin({hero:{job:'cleric'}});RULE.addExp(G,16);const s=packState(),q=[G.job,G.maxhp,G.skills.join()].join();startGame(S0,JSON.parse(JSON.stringify(s)));return [[G.job,G.maxhp,G.skills.join()].join()===q,G.jobs.join()]}"))
    print('a mage without a class still slashes',A.evaluate("()=>{begin({hero:{sprite:'mage'}});const m=foe(26,0);action();return [hero.anim,fxs.some(f=>f.on&&f.id==='slash'),m.hp<900]}"))
    print('checker',A.evaluate("()=>checkStory({...S0,hero:{job:'wizard'},jobs:{mage:{learn:{1:['fier']},equip:{weapon:'sword'}},x:{from:'nobody',sprite:'zzz',items:{nope:1},attack:{shot:'pea'}}}}).errors.filter(x=>/lass/.test(x))"))
    # 함께하기: 남이 쏜 것이 보이고, 방장의 몬스터가 맞는다
    B=page()
    for i,x in enumerate([A,B]):x.evaluate("i=>{S0={...S0,hero:{}};setJobs();startGame(S0,{...newState(),map:'forest',x:S0.maps.forest.layout.spots[0][0]+i,y:S0.maps.forest.layout.spots[0][1]+2});RULE.setJob(G,i?'mage':'archer',{});g.sprite(JOB[G.job].sprite)}",i);x.evaluate("n=>NET.join('tab',n)",'AB'[i])
    A.wait_for_timeout(2500);H,Q=(A,B) if A.evaluate("NET.host") else (B,A)
    H.evaluate("()=>{for(const m of actors)if(m.kind===2){m.hp=m.max=900;m.mon={...m.mon,stat:{...m.mon.stat,atk:0}}}window.saw=0;const f=peerShot;peerShot=(...a)=>{saw++;return f(...a)}}");Q.wait_for_timeout(600)
    print('co-op',Q.evaluate("""async()=>{const zz=s=>new Promise(r=>setTimeout(r,s));for(let i=0;i<14;i++){const m=actors.find(a=>a.pup);hero.x=m.x-30;hero.y=m.y;hero.row=2;hero.kb=0;G.hp=G.maxhp;hero.anim='idle';action();await zz(350)}return true}"""),H.evaluate("()=>[saw>3,actors.some(m=>m.kind===2&&m.hp<900),actors.some(a=>a.peer&&a.arm)]"))
    # 서버: 직업으로 들어가고, 쏘아서 맞히고, MP가 돌아온다
    w=json.loads(A.evaluate("()=>{NET.leave();begin({hero:{job:'archer'}});return JSON.stringify(KIT.bakeWorld({...window.STORY(KIT),hero:{job:'archer'}}))}"));w['start']={'map':'forest','at':w['maps']['forest']['mons'][0]['at'],'face':'right'}
    for m in w['mons'].values():m['stat'].update(hp=9000,atk=0,gold=0)
    for q in w['maps']['forest']['mons']:q['hp']=9000
    b.close();open('/tmp/lkjob.json','w').write(json.dumps(w));shutil.rmtree('/tmp/lkjobd',ignore_errors=True);s=subprocess.Popen(['node',t.ROOT+'/examples/server/server.js','--sample'],env={**os.environ,'DATA':'/tmp/lkjobd','PORT':'8093','WORLD':'/tmp/lkjob.json'});time.sleep(1.2)
    b=p.chromium.launch(args=ARGS);pg=b.new_page(locale='ko-KR');pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:400]));pg.goto('http://127.0.0.1:8093/');pg.wait_for_timeout(2500);pg.evaluate("()=>{setInterval(()=>{const $=i=>document.getElementById(i);if(!$('dlg').hidden)$('dlg').click();else if(!$('got').hidden)$('got').click()},60)}");pg.wait_for_timeout(4500);pg.evaluate("()=>KIT.NET.connect('ws://127.0.0.1:8093','솔')");pg.wait_for_timeout(1500)
    print('server',pg.evaluate("[KIT.NET.mode,KIT.g.state.job,KIT.g.state.sprite,KIT.g.state.skills.join(),KIT.g.state.equip.weapon]"))
    print(' arrows land',pg.evaluate("""async()=>{const h=KIT.g.hero,G=KIT.g.state,zz=s=>new Promise(r=>setTimeout(r,s)),L=()=>KIT.actors().filter(a=>a.pup&&!a.dead),sum=()=>L().reduce((a,m)=>a+m.hp,0),h0=sum();for(let i=0;i<40&&sum()>=h0;i++){const q=L().sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y))[0],x=q.x-h.x,y=q.y-h.y;h.row=Math.abs(x)>Math.abs(y)?x>0?2:3:y>0?0:1;document.getElementById('act').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await zz(450)}return sum()<h0}"""));b.close()
finally:
    SRV.kill()
    if s:s.kill()
