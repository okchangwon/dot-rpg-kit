import t
# 수련장: 들어가면 기술 24개와 마르지 않는 MP, 표식 여섯, 쓰러지지 않는 허수아비, 나가면 원래대로
bad=[]
def ok(n,a,b=True):
    if a!=b:bad.append((n,a,b))
with t.sync_playwright() as p:
    b,c,pg=t.open_(p);ev=pg.evaluate
    ev("()=>{$('cont').hidden=true;startGame(S0,{...newState(),map:'village',x:21.2,y:27.6,hour:19.4});window.auto=setInterval(()=>{if(!$('choices').hidden)$('choices').children[0].click();else if(dlg.on||ui.gotRes)ui.press()},80)}");pg.wait_for_timeout(1200);ev("()=>{ui.abort();ev.busy=0;G.hp=17;G.mp=5;G.skills=['fire','bolt'];ui.hud()}")
    ev("()=>{const a=who('master');hero.x=a.x-16;hero.y=a.y;hero.row=2;action()}");pg.wait_for_timeout(7000);ok('inside',ev("[G.map,G.skills.length,G.mp,ev.busy]"),['yard',36,14,0]);pg.screenshot(path='shot/yd1.png')
    seen=set()
    for i in range(6):
        ev("i=>{const e=evs.filter(e=>tr(e.label)==='끼우기')[i];hero.x=e.x;hero.y=e.y+12;hero.row=1;action()}",i);pg.wait_for_timeout(1100);L=ev("G.bar.on");ok(f'mark {i}',None in L,False);seen|=set(L)
    ok('marks cover every skill',len(seen),24)
    ev("()=>{g.skillSlots(['holy','meteor','vortex','bolt']);hero.x=14*16;hero.y=11.6*16;hero.row=1}")
    for k in('#skill','#skill2','#skill3')*3:pg.locator(k).tap();pg.wait_for_timeout(800)
    ok('dummies stay, MP full',ev("[actors.filter(a=>a.kind===2).length,G.mp]"),[6,14]);pg.wait_for_timeout(4500);ok('back in place',ev("actors.every(m=>m.kind!==2||Math.hypot(m.x-m.home[0],m.y-m.home[1])<2&&m.hp===m.max)"))
    ev("()=>{G.hp=30;const m=actors.find(a=>a.id==='dummy_red');hero.x=m.x-16;hero.y=m.y}");pg.wait_for_timeout(2500);ok('red one hits',ev("G.hp<30"));pg.wait_for_timeout(7000);ok('but never beats',ev("G.hp>0&&G.map==='yard'"))
    ev("()=>{const s=packState();startGame(S0,s)}");pg.wait_for_timeout(900);ok('saved inside',ev("[G.map,G.skills.length]"),['yard',36])
    ev("()=>{hero.x=14*16;hero.y=26.4*16;keys.add('ArrowDown')}");pg.wait_for_timeout(1800);ev("keys.clear()");ok('everything back',ev("[G.map,G.hp,G.mp,G.skills,skillBar(),!G.practice]"),['village',17,5,['fire','bolt'],['fire','bolt',None,None],True]);b.close()
print('problems',len(bad),bad)
