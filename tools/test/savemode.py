# 저장 방식: 플레이어 저장 / 자동 / 실시간 / 안 함, 함께하기 강제, 실패와 다시 시도
import t
from playwright.sync_api import sync_playwright
NEW="m=>{ui.abort();$('cont').hidden=true;localStorage.clear();window.mem={};window.fail=0;window.cnt=0;startGame({...S0,onStart:null,system:{save:{mode:m,store:{load:async k=>{if(fail)throw new Error('끊김');return mem[k]||null},save:async(k,v)=>{cnt++;if(fail)throw new Error('끊김');mem[k]=v},remove:async k=>{delete mem[k]}}}}})}"
KEYS="()=>Object.keys(mem).map(k=>k.split(':')[1]).sort().join()"
with sync_playwright() as p:
    b,c,pg=t.open_(p,2,412,860);ev=pg.evaluate;w=pg.wait_for_timeout
    warp="()=>{SAVE.last=-1e9;return run(g=>g.warp('forest',[14,4],'down'))}"
    for m in ('manual','auto','live','none'):
        ev(NEW,m);w(200);ev(warp);w(1200);ev("()=>{G.gold=500}");w(1300);ev("()=>{ui.mt='save';ui.menu('save')}");w(300);pg.screenshot(path=f'shot/sm_{m}.png')
        print(m,'| saved:',ev(KEYS),'| gold in live:',ev("()=>{const k=Object.keys(mem).find(k=>k.endsWith(':live'));return k&&JSON.parse(mem[k]).g.gold}"),'| tabs',ev("ui.tabsOf().map(t=>t.id).join()"),'| slot buttons',ev("document.querySelectorAll('#setd .srow').length"));ev("ui.closeMenu()")
    # 실시간: 가만히 있으면 안 보낸다, 실패 뒤 다시
    ev(NEW,'live');w(1500);ev("()=>{actors.filter(a=>a.kind!==1).forEach(delActor);cnt=0}");w(3000);print('idle writes',ev('cnt'));ev("()=>{fail=1;G.gold=900}");w(1500);print('failing',ev("[SAVE.lv.err>0,ui.liveText()]"));ev("()=>{fail=0}");w(5500);print('recovered',ev("[SAVE.lv.err,JSON.parse(mem[SAVE.key('live')]).g.gold]"))
    ev("()=>{window.hold=run(async g=>{G.gold=1;await g.wait(1.6);G.gold=901})}");w(1000);print('mid-event not saved',ev("JSON.parse(mem[SAVE.key('live')]).g.gold"));w(1800);print('after event',ev("JSON.parse(mem[SAVE.key('live')]).g.gold"))
    ev("()=>{run(g=>g.battle([['slime',[15,20]]]))}");w(700);ev("()=>{G.gold=777}");w(1200);print('mid-battle not saved',ev("[ev.busy,JSON.parse(mem[SAVE.key('live')]).g.gold]"));ev("()=>{actors.filter(a=>a.solo).forEach(m=>hurtMon(m,999,1,0))}");w(1800);print('after battle',ev("JSON.parse(mem[SAVE.key('live')]).g.gold"))
    # 함께하기는 강제
    ev(NEW,'manual');w(200);ev("async()=>{await SAVE.write(1,true);await NET.join('tab','가')}");ev("()=>{G.gold=333}");w(1500);print('co-op forces live',ev("[SAVE.live(),JSON.parse(mem[SAVE.key('live')]).g.gold]"),'load blocked',ev("SAVE.load(1)"));ev("()=>{ui.mt='save';ui.menu('save')}");w(300);pg.screenshot(path='shot/sm_coop.png');print('buttons',ev("document.querySelectorAll('#bagl button').length"));ev("()=>{ui.closeMenu();NET.leave()}");w(300);print('after leaving, newest',ev("SAVE.newest().then(n=>[n.slot,n.g.gold])"),'live off',ev("!SAVE.live()"));b.close()
    # 기록을 못 읽으면 새 게임으로 덮지 않는다
    b=p.chromium.launch();c=b.new_context(locale='ko-KR',viewport={'width':390,'height':760},has_touch=True);pg=c.new_page();pg.on('pageerror',lambda e:print('ERR',e));pg.add_init_script("Object.defineProperty(window,'PLATFORM',{set(){},get(){return ()=>({storage:{load:async k=>{if(window.okNow){return k.endsWith(':live')?JSON.stringify({v:1,t:5,g:{gold:4242,map:'home',x:14,y:20}}):null}throw new Error('서버에 닿지 못했어요')},save:async(k,v)=>{window.wrote=(window.wrote||0)+1},remove(){}}})}})")
    pg.goto('file://'+t.ROOT+'/game/index.html');pg.wait_for_timeout(2000);pg.screenshot(path='shot/sm_retry.png');print('boot blocked, writes',pg.evaluate("window.wrote||0"),pg.locator('.retry').inner_text().replace('\n',' / '));pg.evaluate("window.okNow=1");pg.locator('.retry button').first.tap();pg.wait_for_timeout(1500);print('retry loads',pg.evaluate("KIT.g.state.gold"));b.close()
t.sheet(['sm_manual','sm_live','sm_coop','sm_retry'],'sm.png')
