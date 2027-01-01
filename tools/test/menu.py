"""메뉴 시험: 가방 쪽과 ≡ 쪽이 나뉘는지, 바로 가기, 새 소식 점, 길게 누르기, 예전 설정이 그대로 통하는지"""
import t
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b,c,pg=t.open_(p,2,390,780); ev=lambda s:pg.evaluate(s); bad=[]
    def ok(n,a,want):
        print('ok ' if a==want else 'BAD',n,a); a==want or bad.append(n)
    def quiet():
        for _ in range(400):
            pg.wait_for_timeout(40); ev("()=>{if(dlg.on||ui.gotRes)ui.press()}")
            if ev("ev.busy")==0: return
    pg.wait_for_timeout(4000); quiet(); tabs=lambda i:ev("i=>[...$(i).children].map(b=>b.textContent)" if 0 else f"()=>[...$('{i}').children].map(b=>b.textContent)")
    ev("setLang('en',true)")
    pg.locator('#bag').tap(); ok('bag tabs',tabs('bagt'),['Bag','Status','Skills','Quests']); ok('paused',ev("paused"),True); pg.screenshot(path='shot/me1.png')
    pg.locator('#bagx').tap(); ok('closed',ev("[$('bagp').hidden,paused]"),[True,False])
    pg.locator('#gear').tap(); ok('menu tabs',tabs('sett'),['Save','Co-op','Settings']); pg.wait_for_timeout(300); pg.screenshot(path='shot/me2.png'); ok('start over shown',ev("$('over').hidden"),False)
    pg.locator('#sett button').nth(2).tap(); ok('settings drawn',ev("[$('setl').hidden,$('setd').hidden]"),[False,True]); pg.wait_for_timeout(200); pg.screenshot(path='shot/me3.png')
    pg.locator('#bag').tap(); ok('switch to bag',ev("[$('bagp').hidden,$('setp').hidden,paused]"),[False,True,True]); pg.locator('#bag').tap()
    pg.locator('#bars').tap(); ok('HP bar opens status',ev("ui.mt"),'stat'); pg.locator('#bagx').tap()
    ev("()=>{run(async g=>{g.give('ruby',1,true);g.quest('soup',1)})}"); pg.wait_for_timeout(300); ok('dot',ev("$('bag').classList.contains('new')"),True); pg.screenshot(path='shot/me4.png')
    pg.locator('#qnow').tap(); ok('task opens quests',ev("ui.mt"),'quest'); ok('quest dot gone, bag dot stays',ev("Object.keys(ui.news)"),['bag']); pg.wait_for_timeout(200); pg.screenshot(path='shot/me5.png')
    pg.locator('#bagt button').nth(0).tap(); ok('no dot',ev("$('bag').classList.contains('new')"),False); pg.locator('#bagx').tap()
    ev("()=>{G.mp=14}"); bx=pg.locator('#skill').bounding_box(); x,y=bx['x']+20,bx['y']+20; pg.mouse.move(x,y); pg.mouse.down(); pg.wait_for_timeout(600); pg.mouse.up(); ok('hold opens skills',ev("[ui.mt,$('bagp').hidden,G.mp>13]"),['skill',False,True]); pg.screenshot(path='shot/me6.png'); pg.locator('#bagx').tap()
    pg.mouse.move(x,y); pg.mouse.down(); pg.wait_for_timeout(60); pg.mouse.up(); pg.wait_for_timeout(100); ok('tap casts',ev("G.mp<13&&$('bagp').hidden"),True); pg.wait_for_timeout(900)
    pg.keyboard.press('Escape'); ok('Esc opens menu',ev("$('setp').hidden"),False); pg.keyboard.press('Escape'); ok('Esc closes',ev("[$('setp').hidden,paused]"),[True,False]); pg.keyboard.press('i'); ok('i opens bag',ev("$('bagp').hidden"),False); pg.keyboard.press('i')
    ev("()=>{run(g=>g.say(null,'hello'))}"); pg.wait_for_timeout(200); pg.locator('#gear').tap(); ok('only settings in a scene',[tabs('sett'),ev("[$('sett').hidden,$('over').hidden,paused]")],[['Settings'],[True,True,False]]); pg.locator('#setx').tap(); quiet()
    ev("()=>{G.gold=777;ui.system('save')}"); pg.locator('#over').tap(); ok('asks first',ev("G.gold"),777); pg.locator('#over').tap(); pg.wait_for_timeout(300); ok('starts over',ev("G.gold"),30); pg.wait_for_timeout(3000); quiet()
    ev("()=>{setSystem({menu:['bag','stat','quest',{id:'log',name:'Log',draw:b=>b.append('x')},{id:'help',name:'Help',group:'system',draw:b=>b.append('y')}]});ui.menu('stat')}"); ok('old list',tabs('bagt'),['Bag','Status','Quests','Log']); ok('skills stay in status',ev("$('bagl').querySelectorAll('.irow').length"),1); ev("ui.menu('help')"); ok('own tab in menu',[tabs('sett'),ev("$('setd').textContent")],[['Help','Settings'],'y'])
    print('문제',len(bad),bad); b.close()
t.sheet(['me1','me2','me3','me5','me6','me4'],'menu.png')
