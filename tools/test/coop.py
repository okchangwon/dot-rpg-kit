import t
# 같은 기기의 탭 방식으로 세 사람 접속 시험
import subprocess,time,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8123','--bind','127.0.0.1','-d',t.ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']);c=b.new_context(locale='ko-KR',viewport={'width':412,'height':800},device_scale_factor=2,has_touch=True);P=[]
    for i in range(3):
        pg=c.new_page();pg.on('pageerror',lambda e,i=i:print('ERR',i,e,(e.stack or '')[:400]));pg.on('console',lambda m,i=i:m.type in('error','warning') and 'AudioContext' not in m.text and print('CON',i,m.text[:300]))
        pg.goto('http://127.0.0.1:8123/kit.html');pg.wait_for_timeout(1800);pg.evaluate("()=>{$('cont').hidden=true;startGame(S0,{...newState(),map:'village',x:15+%f,y:23})}"%i);P.append(pg)
    P[0].bring_to_front();P[0].evaluate("()=>{ui.mt='net';ui.menu('net')}");P[0].wait_for_timeout(300);P[0].screenshot(path='shot/net2.png');P[0].evaluate("()=>ui.closeMenu()")
    P[1].evaluate("()=>g.sprite(Object.keys(CHARS).filter(i=>charSheet(i).n>6)[1])");P[2].evaluate("()=>g.sprite(Object.keys(CHARS).filter(i=>charSheet(i).n>6)[2])")
    for i,pg in enumerate(P):pg.evaluate("n=>NET.join('tab',n)",['라온','세렌','도윤'][i])
    P[0].wait_for_timeout(2500);al=lambda s:[pg.evaluate(s) for pg in P]
    x=al("[NET.host,[...NET.peers.values()].map(p=>p.n).join(),actors.filter(a=>a.peer).length]");print('peers hosts',sum(v[0] for v in x),'each sees',sorted(v[2] for v in x),x)
    P[1].evaluate("()=>{NET.say('<img src=x onerror=alert(1)> 안녕!');NET.emo('♥')}");P[0].wait_for_timeout(500);print('chat',al("NET.log.at(-1).s"),P[0].evaluate("document.querySelectorAll('#tags img').length"));P[0].bring_to_front();P[0].wait_for_timeout(300);P[0].screenshot(path='shot/net1.png')
    P[0].evaluate("()=>{$('chatb').click()}");P[0].wait_for_timeout(300);P[0].screenshot(path='shot/net3.png');P[0].evaluate("()=>{$('chatx').click()}")
    # 숲으로 모두
    for i,pg in enumerate(P):pg.evaluate("i=>loadMap('forest',[S0.maps.forest.layout.spots[0][0]+i,S0.maps.forest.layout.spots[0][1]+3],'up')",i)
    P[0].wait_for_timeout(2500);x=al("[NET.host,actors.filter(a=>a.kind===2).length,actors.filter(a=>a.pup).length,actors.filter(a=>a.peer).length]");print('forest hosts',sum(v[0] for v in x),'everyone sees the same number',len({v[1] for v in x})==1,'and both others',all(v[3]==2 for v in x),x)
    print('same monsters',len({json.dumps(x) for x in al("actors.filter(a=>a.kind===2).map(a=>a.mid).sort()")}),'drift px',P[1].evaluate("Math.max(...actors.filter(a=>a.pup).map(a=>Math.hypot(a.px-a.x,a.py-a.y)))"))
    g=[i for i,h in enumerate(al("NET.host")) if not h][0];H=al("NET.host").index(True);print('host',H,'guest',g)
    print('guest hunt',P[g].evaluate("""async()=>{const m=actors.find(a=>a.pup);const id=m.mid,e0=G.exp+G.lv*1000;let n=0;G.hp=G.maxhp=999;while(!m.dead&&n++<40){hero.x=m.x-15;hero.y=m.y;hero.row=2;hero.kb=0;if(hero.anim==='hit')hero.anim='idle';action();await new Promise(r=>setTimeout(r,330))}return [m.dead,n,G.exp+G.lv*1000-e0,id]}"""))
    P[0].wait_for_timeout(600);x=al("[G.lv*1000+G.exp,actors.filter(a=>a.kind===2&&!a.dead).length]");print('others got exp',all(v[0]>1000 for v in x),'same for all',len({v[0] for v in x})==1,'same monsters left',len({v[1] for v in x})==1,x)
    # 손님이 맞기
    P[g].evaluate("()=>{const m=actors.find(a=>a.pup&&!a.dead);hero.x=m.x+10;hero.y=m.y;window.h0=G.hp}");P[0].wait_for_timeout(4000);print('guest hurt',P[g].evaluate("[h0,G.hp]"))
    print('state bytes',P[H].evaluate("()=>{let n=0;const o=NET.tr.send;NET.tr.send=s=>{n=Math.max(n,new TextEncoder().encode(JSON.stringify(s)).length);o(s)};return new Promise(r=>setTimeout(()=>{NET.tr.send=o;r(n)},1500))}"))
    # 방장이 메뉴를 열어도 계속되나
    P[H].evaluate("()=>ui.menu('bag')");a=P[g].evaluate("actors.filter(a=>a.pup).map(a=>[a.px,a.py]).join()");P[0].wait_for_timeout(2500);print('moves while host menu',a!=P[g].evaluate("actors.filter(a=>a.pup).map(a=>[a.px,a.py]).join()"))
    P[g].bring_to_front();P[g].wait_for_timeout(300);P[g].screenshot(path='shot/net4.png')
    # 방장 나가기
    P[H].evaluate("()=>{ui.closeMenu();NET.leave()}");P[0].wait_for_timeout(2500);x=al("[NET.on,NET.host,actors.filter(a=>a.kind===2&&!a.dead).length,actors.filter(a=>a.pup).length]");print('after host leave, still on',sum(v[0] for v in x),'hosts',sum(v[1] for v in x),'one follows',sum(v[0] and not v[1] and v[2]==v[3]>0 for v in x)==1,x)
    P[g].close();P.pop(g);P[0].wait_for_timeout(5500);x=al("[NET.on,NET.host,NET.peers.size,actors.filter(a=>a.pup).length]");print('after close, on',sum(v[0] for v in x),'hosts',sum(v[1] for v in x),x);b.close()
finally: srv.kill()
import t;t.sheet(['net1','net2','net3','net4'],'gn.png')
