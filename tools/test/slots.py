import t
# 기술 칸: 저절로 채우기, 원하는 칸에 끼우기, 서로 바꾸기, 빼기, 길게 누르기, 숫자 키, 예전 저장, 칸 수
bad=[]
def ok(n,a,b):
    if a!=b:bad.append((n,a,b))
with t.sync_playwright() as p:
    b,c,pg=t.open_(p);ev=pg.evaluate
    ev("()=>{$('cont').hidden=true;startGame(S0,{...newState(),map:'village',x:15,y:24})}");pg.wait_for_timeout(700);ev("()=>{ui.abort();ev.busy=0;G.skills=[];G.skill=null;G.bar=undefined;ui.hud()}")
    vis="ui.bars.map(b=>!b.hidden)";on="G.bar.on"
    ok('none',ev(vis),[False]*4)
    for i,k in enumerate(['fire','ice','bolt','heal','holy']):
        ev("k=>g.learn(k)",k);pg.wait_for_timeout(120);ok('learn '+k,ev(vis),[j<=i for j in range(4)])
        if i<4:pg.screenshot(path=f'shot/sl{i+1}.png')
    ok('fifth waits',ev(on),['fire','ice','bolt','heal'])
    R=ev("ui.bars.map(b=>{const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width/2]}).concat([(r=>[r.left+r.width/2,r.top+r.height/2,r.width/2])($('act').getBoundingClientRect()),(r=>[r.left+r.width/2,r.top+r.height/2,r.width/2])($('pad').getBoundingClientRect())])")
    for i in range(6):
        for j in range(i):
            d=((R[i][0]-R[j][0])**2+(R[i][1]-R[j][1])**2)**.5-R[i][2]-R[j][2]
            if d<1:bad.append(('buttons overlap',i,j,round(d,1)))
    if any(x+r>360 for x,_,r in R):bad.append('off screen')
    # 탭에서 끼우기
    tap=lambda s:(pg.locator(s).tap(),pg.wait_for_timeout(120))
    ev("()=>ui.menu('skill')");pg.wait_for_timeout(300);S='.skbar .slot >> nth=%d';row=lambda n:f'#bagp .irow:has-text("{n}")'
    tap(S%1);tap(row('빛기둥'));ok('put in slot 2',ev(on),['fire','holy','bolt','heal'])
    tap(S%0);tap(row('치유'));ok('swap 1 and 4',ev(on),['heal','holy','bolt','fire']);pg.screenshot(path='shot/sl5.png')
    tap(S%2);tap(row('낙뢰'));ok('take out',ev(on),['heal','holy',None,'fire']);ok('gap stays',ev(vis),[True,True,False,True])
    ev("()=>g.learn('wind')");ok('new one fills the gap',ev("(ui.hud(),G.bar.on)"),['heal','holy','wind','fire'])
    ev("()=>{ui.closeMenu();G.bar.on[2]=null;ui.hud()}");ok('taken out stays out',ev("(ui.hud(),G.bar.on)"),['heal','holy',None,'fire'])
    # 쓰기: 버튼, 숫자 키, MP 모자람
    ev("()=>{G.mp=G.maxmp=60;ui.hud()}");tap('#skill2');ok('button casts its own',ev("[G.skill,60-G.mp]"),['holy',12]);pg.wait_for_timeout(500);pg.keyboard.press('4');pg.wait_for_timeout(80);ok('key 4',ev("[G.skill,60-G.mp]"),['fire',16]);ev("()=>{G.mp=5;ui.hud()}");ok('too costly looks dim',ev("ui.bars.map(b=>b.classList.contains('low'))"),[False,True,False,False])
    pg.wait_for_timeout(500);bx=pg.locator('#skill4').bounding_box();pg.mouse.move(bx['x']+20,bx['y']+20);pg.mouse.down();pg.wait_for_timeout(600);pg.mouse.up();ok('hold opens that slot',ev("[ui.mt,ui.slot]"),['skill',3]);ev("()=>ui.closeMenu()")
    # 저장과 예전 저장
    ok('saved',ev("packState().bar.on"),['heal','holy',None,'fire']);ok('old save',ev("()=>{const s=packState();delete s.bar;s.skill='bolt';startGame(S0,s);ui.hud();return G.bar.on}"),['bolt','fire','ice','heal'])
    for n in (1,2,3):
        ev("n=>{setSystem({...S0.system,skillSlots:n});G.bar=undefined;ui.hud()}",n);ok(f'{n} slots',ev("G.bar.on.length"),n)
    ev("()=>{setSystem({...S0.system,skillSlots:1});ui.hud();ui.menu('skill')}");pg.wait_for_timeout(250);tap(row('치유'));ok('one slot works as before',ev("[G.skill,G.bar.on,document.querySelectorAll('.skbar').length]"),['heal',['heal'],0])
    b.close();t.sheet(['sl1','sl2','sl3','sl4','sl5'],'slots.png')
print('problems',len(bad),bad)
