import t
# 가게 안: 다섯 방의 길, 배치·말 바꾸기, 만들기와 강화, 여관, 마을의 문
bad=[]
def ok(n,a,b=True):
    if a!=b:bad.append((n,a,b))
with t.sync_playwright() as p:
    b,c,pg=t.open_(p);ev=pg.evaluate;tap=lambda s:(pg.locator(s).tap(),pg.wait_for_timeout(350))
    go="()=>{$('cont').hidden=true;ui.abort();ev.busy=0}";W=lambda ms=400:pg.wait_for_timeout(ms)
    PATH="""()=>{const h={fly:false},s=new Set(),q=[[Math.round(M.def.entry[0]*4),Math.round(M.def.entry[1]*4)]];while(q.length){const [x,y]=q.pop(),k=x+','+y;if(s.has(k)||!pass(h,x*4,y*4))continue;s.add(k);q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}const near=(X,Y,r)=>[...s].some(k=>{const[a,b]=k.split(',');return Math.hypot(a*4-X*16,b*4-Y*16)<r}),P=M.def.places;return [P.guest,...P.beds].filter(a=>!near(a[0],a[1],8)).length}"""
    ev("()=>{$('cont').hidden=true}")
    for k in ['weaponshop','smithy','inn','apothecary','store']:
        for n in (1,2):
            ev("([k,n])=>{const m=KIT.indoor(k,{number:n,out:['r',[3,3]]});startGame({id:'r',languages:['ko'],title:'-',start:{map:'r',at:m.layout.entry,face:'up'},hero:{sprite:'hero'},maps:{r:m}})}",[k,n]);W(150);ok(f'{k} {n} reach',ev(PATH),0);ok(f'{k} {n} exit',ev("evs.some(e=>e.exit)"))
    # 바꾸기
    ev("""()=>{const m=KIT.indoor('smithy',{out:['r',[3,3]],name:'불씨',without:['barrel','crate'],add:[['lamp',7,9]],floor:'w',keeper:{sprite:'fisher',name:'물결'},goods:null,say:{hello:'또 왔구먼!',bye:'잘 가게.'},label:{forge:'하나 만들어 주세요',bye:'아니에요'},forge:{make:[{id:'dagger',need:{ore:1},gold:5}],upgrade:{max:2,need:[{ore:1}],gold:[10]}},more:[{label:'날씨 이야기',run:g=>g.say('smithy_keeper','비가 오겠어.')}]});startGame({id:'r2',languages:['ko'],title:'-',start:{map:'r',at:m.layout.places.guest,face:'up'},hero:{sprite:'hero',gold:100,atk:3,items:{ore:5,sword:1},equip:{weapon:'sword'}},maps:{r:m}})}""");W(500)
    ok('room changed',ev("[M.def.objects.some(o=>o[0]==='barrel'),M.def.objects.some(o=>o[0]==='lamp'),mapDef.name]"),[False,True,'불씨'])
    ev("()=>{action()}");W(900)
    for _ in range(4):
        if ev("$('choices').hidden"):ev("()=>ui.press()");W(300)
    ok('own words',ev("[$('dname').textContent,$('dtext').textContent,[...$('choices').children].map(b=>b.textContent)]"),['물결','또 왔구먼!',['하나 만들어 주세요','날씨 이야기','아니에요']])
    tap('#choices button >> nth=0');W(500);pg.screenshot(path='shot/in1.png');tap('#shopl .do >> nth=0');ok('made',ev("[G.items.dagger,G.items.ore,G.gold]"),[1,4,95])
    a0=ev("stat('atk')");tap('#shopl .filt button >> nth=1');pg.screenshot(path='shot/in2.png');tap('#shopl .irow:has-text("철검") .do');ok('+1',ev("[G.plus.sword,G.gold,itemOf('sword').name]"),[1,85,'철검 +1']);ok('stronger',ev("stat('atk')")-a0,1);tap('#shopl .irow:has-text("철검") .do');ok('+2 and no more',ev("[G.plus.sword,!!RULE.plusCost(G,'sword',{max:2})]"),[2,False]);tap('#shopx');W(300)
    ok('shown in bag',ev("()=>{ui.menu('bag');ui.sel='sword';ui.redraw();let r=$('bagl').textContent.includes('철검 +2');ui.menu('stat');r=r&&$('bagl').textContent.includes('무기 +2');ui.closeMenu();return r}"));ok('kept in saves',ev("packState().plus.sword"),2);ev("()=>{RULE.take(G,'sword')}");ok('gone with the item',ev("G.plus.sword===undefined"))
    # 샘플 마을의 여관: 문으로 들어가 자고 나오기
    ev("()=>{startGame(window.STORY(KIT),{...newState(),map:'village',x:24.5,y:11.2,hour:21,gold:20})}");W(900);ev("()=>{ui.abort();ev.busy=0;G.hp=5;G.mp=1;keys.add('ArrowUp')}");W(1300);ev("keys.clear()");ok('through the door',ev("G.map"),'inn_in')
    ev("()=>{window.auto=setInterval(()=>{if(!$('choices').hidden){const q=[...$('choices').children],b=q.find(b=>b.textContent==='다음에')||q[0];b.click()}else if(dlg.on||ui.gotRes)ui.press()},90);const P=M.def.places.guest;hero.x=P[0]*16;hero.y=P[1]*16;hero.row=1;action()}");W(9500);ok('slept',ev("[G.gold,G.hp===stat('maxhp'),G.mp===stat('maxmp'),Math.floor(G.hour),ev.busy]"),[12,True,True,7,0]);pg.screenshot(path='shot/in3.png')
    ev("()=>{clearInterval(auto);const e=M.def.exit;hero.x=e[0]*16;hero.y=(e[1]-1)*16;keys.add('ArrowDown')}");W(1400);ev("keys.clear()");ok('back outside',ev("G.map"),'village')
    ev("()=>{hero.x=24.9*16;hero.y=21.8*16;keys.add('ArrowUp')}");W(1300);ev("keys.clear()");ok('smithy door',ev("G.map"),'smithy_in');pg.screenshot(path='shot/in4.png')
    ok('server lists',ev("(()=>{const o=bakeWorld().online;return [o.shops.length,o.forges.length,o.inns.map(i=>i.price)]})()"),[3,1,[8]])
    b.close();t.sheet(['in1','in2','in3','in4'],'indoor.png')
print('problems',len(bad),bad)
