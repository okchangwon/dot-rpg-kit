# 실행 환경 시험: 피클과 비슷한 제약, 내 백엔드 저장, 느린 통로로 협동, 서버 판정 통로(http), 중계 소켓 약속
import t,json,os,shutil,threading,time,subprocess
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from playwright.sync_api import sync_playwright
R=t.ROOT;pack=lambda *a:subprocess.run(['python3',R+'/tools/pack.py',*a],check=True,capture_output=True)
def packed(name,old,new): # a platform file of one's own, packed the way a person would do it. Only what it uses is in the page
    f=R+'/game/platform.zztest.js';s=open(R+f'/game/platform.{name}.js').read();assert old in s
    try:open(f,'w').write(s.replace(old,new));pack('zztest','story-sample.js','--unchecked');return open(R+'/dist/zztest/index.html').read()
    finally:os.remove(f);shutil.rmtree(R+'/dist/zztest',ignore_errors=True)
pack('pickle','story-sample.js','--unchecked');page=open(R+'/dist/pickle/index.html').read()
FULL=packed('pickle',"base: 'pickle',","base:'pickle',storage:P.store.http('/api/save'),user:async()=>({id:'u',name:'피클친구'}),multi:{friends:P.channel.http('/api/room',{every:400,rooms:true}),see:P.channel.http('/api/room',{every:700,coop:false,name:'구경'}),world:P.link.http('/api/link')},event:(n,d)=>{(window.__ev=window.__ev||[]).push(n)},")
KV={};ROOM={};SES={};big=[0,0];calls=[0]
CSP="default-src 'self' 'unsafe-inline' data: blob:; connect-src 'self'"
class H(BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def out(s,b,ct):
        s.send_response(200);s.send_header('content-type',ct);s.send_header('Content-Security-Policy',CSP);s.send_header('content-length',str(len(b)));s.end_headers();s.wfile.write(b)
    def do_GET(s):
        if s.path.startswith('/api') or s.path=='/favicon.ico':s.send_response(404);s.end_headers();return
        h=page
        if s.path.startswith('/full'):h=FULL
        s.out(h.encode(),'text/html; charset=utf-8')
    def do_POST(s):
        n=int(s.headers['content-length']);big[0]=max(big[0],n);calls[0]+=1;b=json.loads(s.rfile.read(n));u=s.headers.get('X-User','?');r={}
        if s.path=='/api/save':
            k=(u,b['key'])
            if b['op']=='save':KV[k]=b['v']
            elif b['op']=='remove':KV.pop(k,None)
            else:r={'v':KV.get(k)}
        elif s.path=='/api/room':
            q=ROOM.setdefault((b['game'],b['room']),{});me=u+':'+b['id'].split(':')[-1];now=time.time()
            if b.get('bye'):q.pop(me,None)
            else:q[me]=(now,b['st'])
            r={'id':me,'peers':[{'id':i,'st':st} for i,(ts,st) in q.items() if i!=me and now-ts<5]}
        elif s.path=='/api/link':
            o=[]
            for m in b.get('msgs',[]):
                if m['t']=='join':o.append({'t':'hi','id':'p1','token':'tk1','me':{'name':m['name'],'sprite':'hero','map':'village','x':15,'y':23,'gold':55,'items':{'potion':1},'equip':{},'skills':[],'skill':None,'flags':{},'quests':{},'opened':{},'hp':30,'mp':10,'lv':1,'exp':0}})
                elif 'rid' in m:o.append({'t':'re','rid':m['rid'],'ok':m['t']!='buy','m':'안 팔아요','r':{'hp':20,'mp':0,'bomb':0}})
            r={'msgs':o}
        else:s.send_response(404);s.end_headers();return
        d=json.dumps(r).encode();big[1]=max(big[1],len(d));s.out(d,'application/json')
srv=ThreadingHTTPServer(('127.0.0.1',8095),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
AUTO="()=>{setInterval(()=>{const $=i=>document.getElementById(i);if(!$('choices').hidden)$('choices').children[0].click();else if(!$('dlg').hidden)$('dlg').click();else if(!$('got').hidden)$('got').click()},50)}"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']);ext=[];errs=[]
    def op(path,u):
        c=b.new_context(locale='ko-KR',viewport={'width':390,'height':760},device_scale_factor=2,has_touch=True,extra_http_headers={'X-User':u});pg=c.new_page();pg.on('pageerror',lambda e:errs.append((path,(e.stack or '')[-900:])));pg.on('console',lambda m:m.type in('error','warning') and 'AudioContext' not in m.text and print('CON',m.text[:200]));pg.on('request',lambda r:not r.url.startswith(('http://127.0.0.1','data:','blob:')) and ext.append(r.url));pg.goto('http://127.0.0.1:8095'+path);pg.wait_for_timeout(2300);pg.evaluate(AUTO);pg.wait_for_timeout(4500+4500);return pg
    S='KIT.g.state';A=op('/plain','a');print('pickle, page only:',A.evaluate("[KIT.platform.name,KIT.ui.tabsOf().map(t=>t.id).join(),KIT.g.map]"),'requests to backend',calls[0]);A.screenshot(path='shot/pk0.png')
    print('save on device',A.evaluate("async()=>{KIT.g.state.gold=77;await KIT.SAVE.write(1,true);return (await KIT.SAVE.read(1)).g.gold}"));A.close()
    A,B=op('/full','a'),op('/full','b');print('backend save',A.evaluate("async()=>{KIT.g.state.gold=88;return KIT.SAVE.write(1,true)}"),{k:json.loads(v)['g']['gold'] for k,v in KV.items() if k[1].endswith(':1')},'other user sees',B.evaluate("KIT.SAVE.read(1)"))
    A.evaluate("()=>KIT.ui.menu('net')");A.wait_for_timeout(300);A.screenshot(path='shot/pk1.png');print('name from login',A.evaluate("document.querySelector('#setd input').value"));A.evaluate("()=>KIT.ui.closeMenu()")
    for x,n in ((A,'가람'),(B,'나래')):x.evaluate("n=>KIT.NET.join('friends',n,{room:'우리방'})",n)
    A.wait_for_timeout(2500);print('peers',[x.evaluate("[KIT.NET.id,[...KIT.NET.peers.values()].map(p=>p.n).join()]") for x in (A,B)])
    for x in (A,B):x.evaluate("()=>KIT.g.warp('forest',[KIT.g.hero.x?14:14,6],'down')")
    A.wait_for_timeout(5000);st="[KIT.NET.host,KIT.actors().filter(a=>a.kind===2).length,KIT.actors().filter(a=>a.pup).length]";s=[x.evaluate(st) for x in (A,B)];print('forest over polling',s,'one host',sum(q[0] for q in s)==1);guest=B if s[0][0] else A;host=A if guest is B else B
    print('guest hunts',guest.evaluate("""async()=>{const h=KIT.g.hero,G=KIT.g.state,m=KIT.actors().find(a=>a.pup);G.hp=G.maxhp=999;let n=0;const e0=G.exp+G.lv*100;while(!m.dead&&n++<40){h.x=m.x-15;h.y=m.y;h.row=2;h.kb=0;if(h.anim==='hit')h.anim='idle';dispatchEvent(new KeyboardEvent('keydown',{key:' '}));await new Promise(r=>setTimeout(r,420))}return [m.dead,n,G.exp+G.lv*100-e0]}"""))
    A.evaluate("()=>KIT.NET.say('안녕!')");A.wait_for_timeout(1300);print('chat',B.evaluate("KIT.NET.log.at(-1).s"));B.screenshot(path='shot/pk2.png');host.evaluate("()=>KIT.NET.leave()");A.wait_for_timeout(8000);print('host left, guest takes over',guest.evaluate(st));guest.evaluate("()=>KIT.NET.leave()")
    for x in (A,B):x.evaluate("()=>{KIT.g.state.hp=KIT.g.state.maxhp=999;return KIT.g.warp('forest',[14,6],'down').then(()=>KIT.NET.join('see','n'))}")
    A.wait_for_timeout(3500);print('see-only: own monsters',[x.evaluate("[KIT.NET.near(),KIT.actors().filter(a=>a.kind===2&&!a.pup).length>5]") for x in (A,B)]);[x.evaluate("()=>KIT.NET.leave()") for x in (A,B)]
    print('server rules over http',A.evaluate("async()=>{await KIT.NET.join('world','손님');const r=await KIT.NET.req({t:'buy',id:'x'}).catch(e=>e.message);return [KIT.NET.mode,KIT.g.state.gold,r]}"),'token kept in backend',[v for k,v in KV.items() if 'token' in k[1]]);A.evaluate("()=>KIT.NET.leave()");print('back to own game',A.evaluate("KIT.g.state.gold"))
    print('page errors',len(errs),errs[:1]);print('events',A.evaluate("[...new Set(__ev)].join()"));print('largest request/response bytes',big,'external requests',len(ext));b.close()
    # 중계 소켓 약속
    code="const{WebSocketServer:S}=require('ws'),s=new S({port:8096});s.on('connection',w=>{w.on('message',b=>{const m=JSON.parse(b);w.k=m.game+m.room;for(const q of s.clients)if(q!==w&&q.k===w.k)q.send(String(b))})})"
    n=subprocess.Popen(['node','-e',code],cwd=R+'/examples/server');time.sleep(.8)
    try:
        b=p.chromium.launch(args=['--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']);P=[]
        for i,r in enumerate(['x','x','y']):
            pg=b.new_page(locale='ko-KR');pg.goto('file://'+R+'/kit.html');pg.wait_for_timeout(2000);pg.evaluate("([i,r])=>{ui.abort();ev.busy=0;$('cont').hidden=true;startGame({...S0,onStart:null});setPlatform(P=>({multi:{r:P.channel.socket('ws://127.0.0.1:8096')}}));return NET.join('r','n'+i,{room:r})}",[i,r]);P.append(pg)
        P[0].wait_for_timeout(1500);print('relay socket, rooms split',[x.evaluate("NET.peers.size") for x in P],'(1, 1, 0)');b.close()
    finally:n.kill()
t.sheet(['pk0','pk1','pk2'],'pk.png')

# Muse: a static page, then the same page with storage and co-op going through declared actions (functions, no URLs)
pack('muse','story-sample.js','--unchecked');page=open(R+'/dist/muse/index.html').read()
ACT="""base: 'muse',storage:P.store.call(i=>act('save',i)),multi:{friends:P.channel.call(i=>act('room',i),{every:500})},"""
def act(name,i,who):
    if name=='save':
        k=(who,i['key'])
        if i['op']=='save':act.db[k]=i['v']
        elif i['op']=='remove':act.db.pop(k,None)
        else:return {'v':act.db.get(k)}
        return None
    q=act.room.setdefault(i['room'],{})
    if i.get('bye'):q.pop(i['id'],None);return None
    q[i['id']]=(time.time(),i['st']);return {'peers':[{'id':k,'st':v[1]} for k,v in q.items() if k!=i['id'] and time.time()-v[0]<5]}
act.db={};act.room={}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--disable-renderer-backgrounding']);err=[];req=[]
    def op(h,who):
        c=b.new_context(locale='ko-KR',viewport={'width':390,'height':760});pg=c.new_page();pg.on('pageerror',lambda e:err.append(str(e)));pg.expose_function('act',lambda n,i:act(n,i,who));pg.route('**/*',lambda r:(req.append(r.request.url),r.fulfill(body=h,content_type='text/html; charset=utf-8')));pg.goto('http://muse.test/');pg.wait_for_timeout(1500);pg.evaluate(AUTO);pg.wait_for_timeout(9000+4500);return pg
    A=op(page,'a');print('muse page',A.evaluate("async()=>{KIT.g.state.gold=61;await KIT.SAVE.write(1,true);return [KIT.platform.name,KIT.ui.tabsOf().map(t=>t.id).join(),(await KIT.SAVE.read(1)).g.gold]}"),'requests',len(req));A.close()
    h=packed('muse',"base: 'muse',",ACT);A,B=op(h,'a'),op(h,'b');print('muse actions save',A.evaluate("async()=>{KIT.g.state.gold=62;return KIT.SAVE.write(1,true)}"),'other person sees',B.evaluate("KIT.SAVE.read(1)"),len(act.db)>0)
    for x,n in((A,'가람'),(B,'나래')):x.evaluate("n=>KIT.NET.join('friends',n)",n)
    A.wait_for_timeout(3000);print('muse co-op',[x.evaluate("[...KIT.NET.peers.values()].map(p=>p.n).join()") for x in(A,B)],'requests',len(req),'errors',err);b.close()
