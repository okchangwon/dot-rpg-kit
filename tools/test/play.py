import t
from playwright.sync_api import sync_playwright
import t,json
with sync_playwright() as p:
    b,c,pg=t.open_(p,2.625,412,880)
    ev=lambda s:pg.evaluate(s)
    ev("()=>{window.pick=0;window.auto=setInterval(()=>{if(!$('choices').hidden){const b=$('choices').children[Math.min(window.pick,$('choices').children.length-1)];b.click()}else if(dlg.on||ui.gotRes)ui.press();if(!$('end').hidden)$('endb').click()},60)}")
    pg.wait_for_timeout(10500)
    print('start',ev("[ev.busy,G.map]"))
    # 도달 가능성
    print('reach',json.dumps(ev("""()=>{const res={};const keep=[G.map,hero.x/16,hero.y/16];for(const id in S0.maps){let at=null;for(const m in S0.maps)for(const e of S0.maps[m].exits||[])if(e.to===id&&!at)at=e.at;if(id==='cave')at=S0.maps.cave.layout.entry;if(id.startsWith('tour_'))at=KIT.tour[id.slice(5)].entry;if(id==='village')at=[15,23];if(!at){res[id]='no entry';continue}loadMap(id,at,'up');
      const seen=new Set(),q=[[Math.round(hero.x/3),Math.round(hero.y/3)]];const h={fly:false};while(q.length){const [x,y]=q.pop(),k=x+','+y;if(seen.has(k))continue;if(!(x===q0x&&0)&&!pass(h,x*3,y*3)&&seen.size)continue;seen.add(k);q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1])}
      const near=(X,Y,r)=>{for(const k of seen){const [a,b]=k.split(',');if(Math.hypot(a*3-X,b*3-Y)<r)return true}return false};const bad=[];if(seen.size<200)bad.push('stuck '+seen.size);for(const e of evs){const X=e.rect?e.rect[0]+e.rect[2]/2:e.x,Y=e.rect?Math.min(M.H-3,e.rect[1]+e.rect[3]/2):e.y;let okk;if(e.rect){okk=false;for(const k of seen){const [a,b]=k.split(',').map(v=>v*3);if(a>e.rect[0]&&a<e.rect[0]+e.rect[2]&&b>e.rect[1]&&b<=e.rect[1]+e.rect[3]){okk=true;break}}}else okk=near(X,Y,e.r-2);if(!okk)bad.push([(X/16).toFixed(1),(Y/16).toFixed(1),e.label||'exit'])}for(const a of actors)if(a!==hero&&!near(a.x,a.y,28))bad.push(['actor',a.id,(a.x/16).toFixed(1),(a.y/16).toFixed(1)]);res[id]=bad.length?bad:'ok'}loadMap(keep[0],[keep[1],keep[2]]);return res}""".replace("!(x===q0x&&0)&&","")),ensure_ascii=False))
    def near(a,off=1): ev(f"()=>{{const a=who('{a}');hero.x=a.x;hero.y=a.y+14;hero.row=1}}")
    def done():
        for i in range(400):
            pg.wait_for_timeout(50)
            if ev("ev.busy")==0: return
        print('HANG',ev("[G.map,dlg.on,ev.tasks.length]"))
    near('elder');ev("action()");done();near('bori');ev("action()");done();print('quests',ev("JSON.stringify(G.quests)"))
    near('tori');ev("action()");done();print('skills',ev("G.skills"))
    # 실제로 걸어서 숲으로
    ev("()=>{hero.x=240;hero.y=610;keys.add('ArrowDown')}");pg.wait_for_timeout(1800);ev("keys.clear()");done();print('walk to',ev("[G.map,hero.x/16,hero.y/16]"));ev("()=>{const a=S0.maps.road.layout.gates.south.at;hero.x=a[0]*16;hero.y=a[1]*16;keys.add('ArrowDown')}");pg.wait_for_timeout(1800);ev("keys.clear()");done();print('walk on to',ev("[G.map,hero.x/16,hero.y/16]"))
    # 버섯 사냥: 실제 베기
    r=ev("""async()=>{const log=[];G.hp=999;G.maxhp=999;for(const m of actors.filter(a=>a.kind===2&&a.id==='mush')){let n=0;while(!m.dead&&n++<40){hero.x=m.x-16;hero.y=m.y;hero.row=2;hero.kb=0;if(hero.anim==='hit'){hero.anim='idle'}action();await new Promise(r=>setTimeout(r,260))}log.push([m.dead,n])}return log}""");print('kill',r)
    ev("()=>{G.items.mushroom=Math.max(3,G.items.mushroom||0);S0.onKill(g,'mush')}");print('after',ev("[G.lv,G.exp,G.gold,JSON.stringify(G.items),G.quests.soup.step]"))
    ev("()=>{const e=evs.find(e=>tr(e.label)==='열기');hero.x=e.x;hero.y=e.y+14}");ev("action()");done();print('key',ev("G.items.key_iron"))
    ev("()=>{const e=evs.find(e=>tr(e.label)==='문');hero.x=e.x;hero.y=e.y+12}");pg.wait_for_timeout(80);ev("action()");done();print('cave',ev("[G.map,G.quests.bell.step]"))
    ev("()=>{const e=evs.find(e=>e.rect&&!e.exit);hero.x=e.rect[0]+e.rect[2]/2;hero.y=e.rect[1]+e.rect[3]-4;let k=0;while(!pass(hero,hero.x,hero.y)&&k++<80)hero.x+=(k%2?1:-1)*k*3}")
    for i in range(200):
        pg.wait_for_timeout(100)
        if ev("!!ui.bossM"):break
    print('boss',ev("[ui.bossM&&ui.bossM.name,ev.busy]"));ev("()=>{G.skill='fire';G.mp=99;hero.row=1}");pg.wait_for_timeout(400);ev("castSkill()");pg.wait_for_timeout(900);pg.screenshot(path='shot/boss.png');print('hp',ev("[ui.bossM.hp,G.hp]"))
    pg.wait_for_timeout(4000);print('boss fights, hero hp',ev("G.hp"));ev("()=>{hurtMon(ui.bossM,9999,1,0)}");pg.wait_for_timeout(1500);done();print('back',ev("[G.map,G.items.bell,G.quests.bell.step]"))
    near('elder');ev("action()");pg.wait_for_timeout(300);done();print('end',ev("JSON.stringify(G.quests)"))
    near('bori');ev("action()");pg.wait_for_timeout(200);done();print('soup',ev("[JSON.stringify(G.quests.soup),JSON.stringify(G.items)]"))
    # 저장·불러오기, 쓰러짐
    ev("()=>{hero.x=240;hero.y=400;SAVE.write(1);G.gold=0}");ev("SAVE.load(1)");print('load',ev("[G.gold,hero.x,G.quests.bell.done,G.skills]"))
    ev("()=>{G.hp=1;hero.inv=0;hurtHero(50,0,0)}");pg.wait_for_timeout(500);done();print('down',ev("[G.hp,G.map]"))
    # 성능
    print('ms/frame',ev("()=>{const o=[];for(const [m,a] of [['village',[15,28]],['tour_volcano',KIT.tour.volcano.spots[2]],['cave',S0.maps.cave.layout.entry]]){loadMap(m,a);for(let i=0;i<10;i++){update(.016);render(.016)}const t=performance.now();for(let i=0;i<100;i++){update(.016);render(.016)}vg.getImageData(0,0,1,1);o.push(((performance.now()-t)/100).toFixed(2))}return o}"))
    # 편집기
    ev("()=>{clearInterval(auto);loadMap('village',[15,23]);setTab('edit')}");pg.wait_for_timeout(300)
    bx=pg.locator('#ecv').bounding_box();before=ev("edSnap()");pg.evaluate("()=>{ed.pick={k:'ter',id:'water'};edTools()}")
    pg.mouse.move(bx['x']+80,bx['y']+100);pg.mouse.down();pg.mouse.move(bx['x']+200,bx['y']+220,steps=6);pg.mouse.up();print('painted',ev("ed.d.grid.join('').split('~').length-1"),before!=ev("edSnap()"))
    ev("()=>{ed.tool='place';ed.pick={k:'obj',id:'windmill'}}");pg.mouse.click(bx['x']+150,bx['y']+320);ev("()=>{ed.pick={k:'mon',id:'golem'}}");pg.mouse.click(bx['x']+260,bx['y']+260);ev("()=>{ed.pick={k:'chr',id:'witch'}}");pg.mouse.click(bx['x']+60,bx['y']+300);pg.wait_for_timeout(200);pg.screenshot(path='shot/edit.png')
    print('objs',ev("[ed.d.objects.at(-1),ed.d.monsters.length,ed.d.npcs.length]"));code=ev("edCode()");print('code ok',ev("c=>{const m=new Function('return {'+c+'}')();new GameMap(m.my_map.layout);return Object.keys(m.my_map)}") if False else pg.evaluate("c=>{const m=new Function('return {'+c+'}')();const q=new GameMap(m.my_map.layout);return [q.tw,Object.keys(m.my_map).join()]}",code))
    ev("()=>{ed.tool='erase'}");pg.mouse.click(bx['x']+150,bx['y']+300);print('erase',ev("ed.d.objects.at(-1)[0]"));ev("edUndo()");print('undo',ev("ed.d.objects.at(-1)[0]"))
    pg.locator('#eplay').click();pg.wait_for_timeout(1200);pg.screenshot(path='shot/test.png');print('test',ev("[testMode,G.map,playing]"));pg.locator('#back').click();pg.wait_for_timeout(400);print('back',ev("[testMode,G.map,tabNow]"))
    pg.locator('#emore').click();pg.wait_for_timeout(100);pg.locator('#ethemes button').nth(5).click();pg.wait_for_timeout(400);pg.screenshot(path='shot/swamp.png')
    # 도감 전부 렌더
    ev("setTab('lib')")
    for k in ['objects','terrain','items','effects','extra','sounds']:
        ev(f"()=>{{lib.cat='{k}';drawLib()}}");pg.wait_for_timeout(500);pg.screenshot(path=f'shot/l_{k}.png')
    print('atlas',ev("['chars','monsters','objects','terrain','items','effects','extra'].map(c=>{const a=atlas(c);return c+' '+a.canvas.width+'x'+a.canvas.height+' '+Object.keys(a.json.sprites).length})"))
    print('all cards',ev("()=>{let n=0;for(const [c] of CAT)for(const i of idsOf(c)){cardOf(c,i);openCard(c,i);n++}$('cardp').hidden=true;lib.cur=null;return n}"))
    ev("setTab('doc')");pg.wait_for_timeout(200);pg.screenshot(path='shot/doc.png');print('overflow',ev("document.querySelector('#doc').scrollWidth<=document.querySelector('#doc').clientWidth"))
    b.close()
t.sheet(['boss','edit','test','swamp'],'g1.png');t.sheet(['l_objects','l_terrain','l_items','l_effects'],'g2.png');t.sheet(['l_sounds','doc'],'g3.png')
