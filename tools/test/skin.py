# 스킨: 네 가지 창 모양과 단순한 모양을 주요 화면마다 찍고, 넘침과 스킨 바꾸기를 본다
import t,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b,c,pg=t.open_(p,2.625,412,860);ev=pg.evaluate;ev("()=>{$('cont').hidden=true}")
    for sk in ['wood','parchment','stone','tome','plain']:
        ev("sk=>{ui.abort();ev.busy=0;S0={...S0};startGame({...S0,onStart:null,system:{theme:{skin:sk}}});G.quests.bell={step:1};Object.assign(G.items,{sword:1,ether:3,bomb:2,ring:1});G.hp=18;ui.hud()}",sk);pg.wait_for_timeout(500);names=[]
        def shot(n):pg.wait_for_timeout(350);pg.screenshot(path=f'shot/k_{sk}_{n}.png');names.append(f'k_{sk}_{n}')
        ev("()=>{run(g=>g.ask('네가 찾아봐 주겠니?',['맡겨 주세요','조금 무서운데요'],'elder'));dlg.n=99;$('dtext').textContent=dlg.lines[0];ui.lineEnd()}");shot('talk');ev("ui.closeDlg(0)");pg.wait_for_timeout(100)
        for m in ['bag','stat','save']:ev("m=>ui.menu(m)",m);shot(m)
        print(sk,'overflow',ev("[...document.querySelectorAll('#bagp,#bagl')].map(e=>e.scrollWidth-e.clientWidth)"));ev("ui.closeMenu()")
        ev("()=>{loadMap('shop_in',[6.3,7],'up');g.shop(['potion','ether','sword','staff','shield','armor'],{line:'어서 와요!'})}");shot('shop');ev("ui.shopClose()")
        ev("loadMap('village',[15,23])");shot('play');t.sheet(names[-1:]+names[:1]+names[2:3]+names[4:5],f'skin_{sk}.png')
    ev("()=>{setTab('design');des.sec='look';desDraw()}");pg.locator('#dbody .seg button',has_text='양피지 두루마리').tap();pg.wait_for_timeout(300);print('custom image',ev("async()=>{const c=document.createElement('canvas');c.width=c.height=30;const x=c.getContext('2d');x.fillStyle='#f0f';x.fillRect(0,0,30,30);x.clearRect(5,5,20,20);const a=$('play').style.getPropertyValue('--i-frame');setSystem({theme:{skin:'wood',image:{src:c.toDataURL(),slice:9,edge:5}}});await new Promise(r=>setTimeout(r,200));return a!==$('play').style.getPropertyValue('--i-frame')}"));print('designer',ev("[SYS.theme.skin,SYS.theme.ink,$('dprev').className]"),ev("desCode().includes('parchment')"));pg.screenshot(path='shot/k_des.png');b.close()
