import t
# 저장 칸, 자동 저장, 코드, 직접 만든 저장소, 옛 기록, 클라우드·실시간 방(모의) 시험
import t,json
from playwright.sync_api import sync_playwright
MOCK="""(()=>{const bc=new BroadcastChannel('mockroom'),me='k'+Math.random().toString(36).slice(2,8),st={},L=new Map(),hs=new Set();window.__max=0;const peers=()=>[{peer:me,presence:st,sameTab:true,isMe:true,kind:'viewer'},...[...L].map(([peer,presence])=>({peer,presence,sameTab:false,isMe:false,kind:'viewer'}))];const fire=()=>hs.forEach(h=>h({peers:peers()}));bc.onmessage=e=>{if(e.data.hi)bc.postMessage({id:me,p:st});if(e.data.p)L.set(e.data.id,e.data.p);fire()};
const db={};window.claude={use:async n=>n==='room'?{presence:async p=>{for(const k in p)if(p[k]===null)delete st[k];else st[k]=JSON.parse(JSON.stringify(p[k]));window.__max=Math.max(window.__max,new TextEncoder().encode(JSON.stringify(st)).length);bc.postMessage({id:me,p:st})},onPeers:h=>{hs.add(h);setTimeout(()=>{bc.postMessage({id:me,hi:1});fire()},50);return()=>hs.delete(h)}}:n==='user'?{id:async()=>'u1'}:n==='db'?{doc:path=>({get:async()=>({exists:path in db,data:()=>db[path],metadata:{}}),set:async v=>{if(path.split('/').length%2)throw new Error('odd path');db[path]=v;window.__db=db},delete:async()=>{delete db[path]}})}:null}})()"""
with sync_playwright() as p:
    b,c,pg=t.open_(p,2,412,860);ev=pg.evaluate
    ev("()=>{ui.abort();ev.busy=0;startGame({...S0,onStart:null})}");pg.wait_for_timeout(300)
    print('slots',ev("async()=>{G.gold=111;await SAVE.write(1,true);G.gold=222;await SAVE.write(2,true);return (await SAVE.list()).map(x=>[x.slot,x.d&&x.d.g.gold])}"))
    ev("()=>{ui.mt='save';ui.menu('save')}");pg.wait_for_timeout(400);pg.screenshot(path='shot/sv1.png')
    pg.locator('#setd .srow button',has_text='불러오기').first.tap();pg.wait_for_timeout(500);print('loaded',ev("G.gold"))
    ev("()=>{SAVE.last=-1e9;run(g=>g.warp('forest',[S0.maps.forest.layout.exit[0],3],'down'))}");pg.wait_for_timeout(1500);print('auto',ev("async()=>{const d=await SAVE.read('auto');return d&&[d.map,d.g.map]}"))
    print('code',ev("()=>{G.name='라온이';const c=SAVE.code();const d=SAVE.fromCode(c);let bad=0;for(const x of ['','LK1.!!!','hello'])try{SAVE.fromCode(x)}catch(e){bad++}return [c.length,d.g.name,d.g.map,bad]}"))
    print('custom',ev("async()=>{const mem={};setSystem({save:{slots:1,version:3,migrate:(o,v)=>({...o,luck:v}),allow:g=>g.map==='x'||'안 돼요',store:{load:async k=>mem[k],save:async(k,v)=>{mem[k]=v},remove:async k=>{delete mem[k]}}}});const menu=await SAVE.write(1),story=await ui.save();mem[SAVE.key(1)]=mem[SAVE.key(1)].replace('\"v\":3','\"v\":2');const d=await SAVE.read(1);return [menu,story,Object.keys(mem),d.g.luck]}"))
    print('old format',ev("async()=>{setSystem({});localStorage.clear();localStorage.setItem('lantern-kit:'+S0.id,JSON.stringify({...packState(),gold:777}));const d=await SAVE.newest();return [d.slot,d.g.gold]}"))
    print('old name',ev("async()=>{localStorage.clear();const o=SAVE.wrap();o.g.gold=555;localStorage.setItem('lantern-kit:'+SAVE.key(2),JSON.stringify(o));const a=(await SAVE.newest()).g.gold;await SAVE.write(2,true,true);const r=[a,Object.keys(localStorage).join()];localStorage.clear();localStorage.setItem('lantern-kit:'+S0.id,JSON.stringify({...packState(),gold:777}));return r}"))
    pg.reload();pg.wait_for_timeout(2500);print('boot resumes',ev("[G.gold,!$('cont').hidden]"));ev("$('cont').hidden=true")
    ev("()=>{setTab('design');des.sec='save';ui.mt='save';desPrev();desDraw()}");pg.wait_for_timeout(400);pg.screenshot(path='shot/sv2.png');b.close()
    b=p.chromium.launch();c=b.new_context(locale='ko-KR',viewport={'width':412,'height':860},device_scale_factor=2);c.add_init_script(MOCK);P=[]
    import subprocess,time;s=subprocess.Popen(['python3','-m','http.server','8124','--bind','127.0.0.1','-d',t.ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
    try:
        for i in range(4):
            q=c.new_page();q.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:300]));q.goto('http://127.0.0.1:8124/kit.html');q.wait_for_timeout(1500);q.evaluate("i=>{ui.abort();ev.busy=0;$('cont').hidden=true;startGame({...S0,onStart:null});return NET.join('room','손님'+i)}",i);P.append(q)
        for q in P:q.evaluate("()=>loadMap('forest',S0.maps.forest.layout.spots[0],'up')")
        P[0].wait_for_timeout(2500);print('room',[q.evaluate("[NET.host,NET.near(),actors.filter(a=>a.pup).length]") for q in P]);P[0].evaluate("()=>{for(let i=0;i<30;i++)NET.ev('s','fire',1000,1000,-100,-100,12.5);NET.send()}");print('biggest presence',max(q.evaluate("__max") for q in P))
        print('cloud',P[0].evaluate("async()=>{await STORES.cloud.save(SAVE.key('cloud'),JSON.stringify(SAVE.wrap()));return [Object.keys(__db),SAVE.open(await STORES.cloud.load(SAVE.key('cloud'))).g.map]}"))
        P[1].evaluate("()=>{NET.leave();ui.mt='net';ui.menu('net')}");P[1].bring_to_front();P[1].wait_for_timeout(400);P[1].screenshot(path='shot/sv3.png');P[1].evaluate("()=>ui.menu('save')");P[1].wait_for_timeout(400);P[1].screenshot(path='shot/sv4.png');b.close()
    finally:s.kill()
t.sheet(['sv1','sv2','sv3','sv4'],'gs.png')
