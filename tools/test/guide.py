# The Drawing maps / items / quests / events chapters: puts the guide's own code into a story and plays it, in both languages
import t,re,html
from playwright.sync_api import sync_playwright
s=open(t.ROOT+'/src/shell.html').read();C=[html.unescape(x) for x in re.findall(r'<pre><code>(.*?)</code></pre>',s,re.S)]
pick=lambda key,ko:[c for c in C if re.match(key,c)][1 if ko else 0]
with sync_playwright() as p:
    for ko in(0,1):
        q,i,n,k,e=[pick(x,ko) for x in(r'quests: \{\n  wolves',r'items: \{\n  //',r"npcs: \[\{ id: 'isak'",r'onKill',r"events: \[\n  \{ id: 'ambush'")]
        page="window.STORY=K=>({id:'guide%d',languages:['%s'],title:'t',hero:{sprite:'rogue',name:'h',hp:60,mp:9,atk:9},start:{map:'home',at:[14,20]},%s,%s,%s,maps:{home:{name:'home',layout:{size:[28,34],base:'.',objects:[]},%s,%s},hill:{name:'hill',layout:{size:[28,34],base:'.',objects:[]}}}});"%(ko,'ko' if ko else 'en',q,i,k,n,e)
        b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':760});pg=c.new_page();errs=[];pg.on('pageerror',lambda x:errs.append(str(x)));pg.route('**/story.js',lambda r:r.fulfill(body=page,content_type='text/javascript; charset=utf-8'));pg.goto('file://'+t.ROOT+'/game/index.html');pg.wait_for_timeout(1500);ev=pg.evaluate;print('ko' if ko else 'en')
        print('  items',ev("()=>{const g=KIT.g;g.give('honey_tea',1,true);g.give('moon_sword',1,true);g.state.hp=5;return ['honey_tea','moon_sword','old_map','star_dust'].map(k=>[KIT.ITEM[k].name,KIT.ITEM[k].kind,(KIT.ui.menu('bag'),KIT.ui.closeMenu(),KIT.ITEM[k].icon.length)].join())}"))
        ev("()=>{const $=i=>document.getElementById(i);window.said=[];setInterval(()=>{if(!$('choices').hidden)$('choices').children[0].click();else if(!$('dlg').hidden){const x=$('dlg').innerText.replace(/\\n/g,' ');if(said.at(-1)!==x)said.push(x);$('dlg').click()}else if($('got')&&!$('got').hidden)$('got').click()},120)}")
        act=lambda x,y,f='up':(ev("([x,y])=>{KIT.g.hero.x=x*16;KIT.g.hero.y=y*16;KIT.g.hero.row=1}",[x,y]),pg.wait_for_timeout(250),pg.keyboard.press(' '),pg.wait_for_timeout(2600))
        act(12,10.2);print('  accept',ev("[KIT.g.quest('wolves'),said.at(-1)]"));act(12,10.2);print('  too early',ev("[KIT.g.quest('wolves'),said.at(-1)]"))
        ev("()=>{KIT.g.state.maxhp=KIT.g.state.hp=9999;KIT.g.hero.x=13*16;KIT.g.hero.y=13*16}");pg.wait_for_timeout(3500);print('  ambush wolves',ev("KIT.actors().filter(a=>a.kind===2&&!a.dead).length"));
        for z in range(40):
            if not ev("()=>{const m=KIT.actors().find(a=>a.kind===2&&!a.dead);if(!m)return 0;const h=KIT.g.hero;KIT.g.state.maxhp=KIT.g.state.hp=9999;h.x=m.x-14;h.y=m.y;h.row=2;return 1}"):break
            pg.keyboard.press(' ');pg.wait_for_timeout(420)
        pg.wait_for_timeout(2500);print('  after battle',ev("[KIT.g.kills('wolf'),said.at(-1),KIT.g.quest('wolves')]"));ev("()=>{KIT.g.battle([['wolf',[20,20]]])}");pg.wait_for_timeout(800)
        for z in range(20):
            if not ev("()=>{const m=KIT.actors().find(a=>a.kind===2&&!a.dead);if(!m)return 0;const h=KIT.g.hero;h.x=m.x-14;h.y=m.y;h.row=2;return 1}"):break
            pg.keyboard.press(' ');pg.wait_for_timeout(420)
        pg.wait_for_timeout(1200);print('  third wolf',ev("[KIT.g.kills('wolf'),KIT.g.quest('wolves')]"));g0=ev("KIT.g.state.gold");act(12,10.2);print('  done',ev("[KIT.g.quest('wolves'),said.at(-1),KIT.g.count('potion')]"),'gold +',ev("KIT.g.state.gold")-g0)
        act(6,9);act(6,9);print('  gift once',ev("KIT.g.count('potion')"));act(5,6);print('  lever',ev("[KIT.g.flag('gate'),said.at(-1)]"),'errors',errs);b.close()
