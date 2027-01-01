"""현대 장면 시험: 여섯 가지로 넘어갔다가 돌아오기, 옷 갈아입기, 안내 창, 예전 모습, 움직임 줄이기, 잘못 적은 이름"""
import t
from playwright.sync_api import sync_playwright
ST="""()=>{const K=KIT,room=K.autoMap('room',0,0,3),past=K.autoMap('room',0,0,3,{era:'past'}),st=K.autoMap('street',0,0,1),town=K.autoTown('river',0,0,3);KIT.start({id:'modern-test',title:'t',languages:['en'],start:{map:'room',at:room.places.desk,hour:22},hero:{sprite:'hoodie',name:'N'},maps:{room:{name:'Room',layout:room,outfit:'hoodie_f'},past:{name:'Past',layout:past,outfit:'uniform'},street:{name:'Street',layout:st},town:{name:'Town',layout:town}}})}"""
with sync_playwright() as p:
    b,c,pg=t.open_(p,2,390,780); ev=lambda s:pg.evaluate(s); bad=[]
    def ok(n,a,want): print('ok ' if a==want else 'BAD',n,a); a==want or bad.append(n)
    def done():
        for _ in range(300):
            pg.wait_for_timeout(40); ev("()=>{if(dlg.on||ui.gotRes)ui.press()}")
            if ev("ev.busy")==0: return
        bad.append('hang')
    pg.wait_for_timeout(1500); ev(ST); ok('outfit on start',ev("[G.sprite,G.wear]"),['hoodie_f','hoodie'])
    for i,k in enumerate(ev("Object.keys(KIT.CROSS)")):
        m=['town','past','street','room'][i%4]; ev(f"()=>{{run(g=>g.cross('{k}','{m}',null,'down',{{during:g=>g.say(null,'…')}}))}}"); pg.wait_for_timeout(300); done(); pg.wait_for_timeout(400); ok(k,ev("[G.map,G.sprite,!!ev.cross,ev.fade,$('play').classList.contains('dark')]"),[m,{'room':'hoodie_f','past':'uniform'}.get(m,'hoodie'),False,0,False])
    ev("()=>{run(g=>g.cross('light'))}"); done(); ok('without a map it stays',ev("[G.map,!!ev.cross]"),['past',False])
    ev("()=>{loadMap('street',[15,12.6],'down');g.sprite('hero')}"); ev("()=>loadMap('room',[6,6],'down')"); ev("()=>{g.sprite('suit')}"); ev("()=>loadMap('town',S0.maps.town.layout.entry,'down')"); ok('g.sprite in an outfit map stays on',ev("G.sprite"),'suit')
    ok('saved clothes',ev("()=>{loadMap('room',[6,6],'down');const s=JSON.parse(JSON.stringify(SAVE.wrap()));return [s.g.sprite,s.g.wear]}"),['hoodie_f','suit'])
    ev("()=>{run(g=>g.notice('A new world',['Time left: 7 days','Way back: ???']))}"); pg.wait_for_timeout(300); pg.screenshot(path='shot/mo1.png'); ok('notice',ev("[$('got').className,$('gotd').textContent.split('\\n').length]"),['sys',2]); done(); ok('notice closes',ev("[$('got').hidden,$('got').className]"),[True,''])
    ev("()=>{PREF.calm=true;run(g=>g.cross('circle','town'))}"); pg.wait_for_timeout(250); done(); ok('reduced motion',ev("G.map"),'town'); ev("()=>{PREF.calm=false}")
    ok('same places in the past',ev("()=>{const a=KIT.autoMap('room',0,0,5),b=KIT.autoMap('room',0,0,5,{era:'past'});return [a.size.join()===b.size.join(),a.objects.every((o,i)=>o[1]===b.objects[i][1]&&o[2]===b.objects[i][2]),a.objects.some((o,i)=>o[0]!==b.objects[i][0])]}"),[True,True,True])
    ok('everyone can swing',ev("()=>['hoodie','hoodie_f','uniform','uniform_f','suit','suit_f','clerk','office_worker'].every(k=>charSheet(k).n>6)"),True)
    ok('bad names',ev("async()=>{const r=[];for(const f of [()=>g.cross('truck'),async()=>KIT.autoMap('room',0,0,1,{era:'old'})])try{await f();r.push('no error')}catch(e){r.push(e.message.slice(0,18))}return r}"),["g.cross: no 'truck","autoMap: era is 'n"])
    print('문제',len(bad),bad); b.close()
