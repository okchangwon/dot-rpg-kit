# 상점: 수량, 비교, 착용, 팔기, 값 규칙, 직접 만든 화면, 여러 화면 크기
import t
from playwright.sync_api import sync_playwright
OPEN="()=>{ui.abort();ev.busy=0;$('cont').hidden=true;startGame({...S0,onStart:null});loadMap('shop_in',[6.3,7],'up');G.gold=300;G.items.mushroom=5;window.done=0;g.shop(['potion','ether','bread','bomb','sword',{id:'dagger',price:20},'staff','shield','armor','helm','boots'],{line:'좋은 물건 많아요. 천천히 보세요!'}).then(()=>window.done=1)}"
with sync_playwright() as p:
    b,c,pg=t.open_(p,2,412,860);ev=pg.evaluate;btn=lambda s:pg.locator('#shopp button',has_text=s)
    ev(OPEN);pg.wait_for_timeout(500)
    row=lambda i:pg.locator(f'#shopl [data-id={i}]')
    row('potion').tap();pg.wait_for_timeout(100);print('select does not buy',ev("[G.gold,G.items.potion]"))
    pg.locator('.step button').nth(1).tap();pg.locator('.step button').nth(1).tap();pg.screenshot(path='shot/sh1.png');pg.locator('#shopb .do').tap();pg.wait_for_timeout(200);print('buy 3 potions (264, 5)',ev("[G.gold,G.items.potion]"))
    pg.locator('.step button').nth(2).tap();print('max (22)',pg.locator('.step output').inner_text())
    row('sword').tap();pg.wait_for_timeout(100);pg.screenshot(path='shot/sh2.png');print('compare',row('sword').locator('.diff').inner_text(),'| below:',pg.locator('#shopb').inner_text().replace('\n',' '));pg.locator('#shopb .do').tap();pg.wait_for_timeout(200);pg.locator('.wear').tap();pg.wait_for_timeout(200);print('worn',ev("[G.gold,G.equip.weapon]"))
    row('dagger').tap();pg.locator('#shopb .do').tap();pg.wait_for_timeout(200);print('shop price 20',ev("G.gold"))
    row('staff').tap();ev("G.gold=5");row('armor').tap();pg.wait_for_timeout(100);print('poor',pg.locator('.why').inner_text(),pg.locator('#shopb .do').is_disabled());ev("G.gold=164")
    btn('팔기').first.tap();pg.wait_for_timeout(200);row('sword').tap();print('worn cannot be sold',pg.locator('.why').inner_text());row('mushroom').tap();pg.locator('.step button').nth(2).tap();pg.wait_for_timeout(100);pg.screenshot(path='shot/sh3.png');pg.locator('#shopb .do').tap();pg.wait_for_timeout(200);print('sold 5 at 3 (179)',ev("[G.gold,G.items.mushroom]"))
    # 길게 누르기
    btn('사기').first.tap();row('bread').tap();bx=pg.locator('.step button').nth(1).bounding_box();pg.mouse.move(bx['x']+20,bx['y']+20);pg.mouse.down();pg.wait_for_timeout(1500);pg.mouse.up();v=pg.locator('.step output').inner_text();pg.wait_for_timeout(400);print('hold',v,v==pg.locator('.step output').inner_text())
    btn('나가기').tap();pg.wait_for_timeout(100);print('closed',ev("[done,paused,$('shopp').hidden]"))
    print('rules',ev("()=>{const p={gold:100,items:{sword:1,key_iron:1},equip:{}};return [RULE.buy(p,'potion',-5),RULE.buy(p,'potion',1.5),RULE.buy(p,'potion',9),RULE.sell(p,'sword',2),RULE.sell(p,'key_iron'),p.gold]}"))
    ev("()=>{SYS.shop.view='grid'}");ev(OPEN.replace("startGame({...S0,onStart:null})","startGame({...S0,onStart:null,system:{shop:{view:'grid'},theme:{panel:'#ecdcb4',deep:'#d6bf8c',bg:'#f5ead0',ink:'#3b2630',dim:'#7a5c50',hot:'#b8434e',on:'#fff6e0'}}})"));pg.wait_for_timeout(300);row('sword').tap();pg.wait_for_timeout(150);pg.screenshot(path='shot/sh4.png')
    ev("()=>{ui.shopClose();SYS.screens.shop=(box,g,s)=>{const b=document.createElement('button');b.id='mine';b.textContent=s.list[0].price;b.onclick=()=>s.buy(s.list[0].id,2).then(s.close);box.append(b)};window.done=0;g.shop(['potion']).then(()=>window.done=1)}");x=ev("G.items.potion");pg.locator('#mine').tap();pg.wait_for_timeout(200);print('custom screen',ev("G.items.potion")-x,ev("done"));b.close()
    b,c,pg=t.open_(p,2,360,640);pg.evaluate(OPEN);pg.wait_for_timeout(400);pg.locator('#shopl [data-id=sword]').tap();pg.locator('#shopb .do').tap();pg.wait_for_timeout(300);pg.screenshot(path='shot/sh5.png');print('fits 360x640',pg.evaluate("[$('shopp').scrollWidth<=$('shopp').clientWidth,$('shopl').clientHeight,$('shopb').getBoundingClientRect().bottom<=innerHeight]"));b.close()
t.sheet(['sh1','sh3','sh4','sh5'],'gsh.png')
