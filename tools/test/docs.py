import t
import re,html
from playwright.sync_api import sync_playwright
import t
s=open(t.ROOT+'/src/shell.html').read();C=[html.unescape(x) for x in re.findall(r'<pre><code>(.*?)</code></pre>',s,re.S)]
sysc=[c for c in C if c.startswith('system:')][0];mus=[c for c in C if c.startswith('music:')][0]
with sync_playwright() as p:
    b,c,pg=t.open_(p)
    print(pg.evaluate("""([a,m])=>{const x=new Function('return {'+a+','+m+'}')();ui.abort();ev.busy=0;const st=window.__story;st.system=x.system;st.music=x.music;startGame({...st,onStart:null});G.items.ingot=2;ui.menu('craft');const b=songKeys('hill');const P=BGM.hill;const bad=[];P.sec.forEach((s,k)=>{if(s.m.length!==64)bad.push(k+':'+s.m.length)});return [Object.keys(SYS.slots),statKeys(),calcDamage(10,2,{crit:true}),need(3),b.length,bad]}""",[sysc,mus]))
    pg.wait_for_timeout(400);pg.locator('#bagl .wide').tap();pg.wait_for_timeout(300);print(pg.evaluate("[G.items.sword,G.items.ingot]"));pg.screenshot(path='shot/x1.png')
    pg.evaluate("ui.closeMenu();ui.system('settings')");pg.wait_for_timeout(300);pg.evaluate("$('v-music').scrollIntoView({block:'center'})");pg.screenshot(path='shot/x2.png')
    # 설정 저장 후 다시 열기
    pg.evaluate("()=>{setTab('design');des.sys={theme:{hot:'#00ff00'},slots:{weapon:'무기'}};des.items={my_item1:{name:'시험 검',icon:['sword','red','gold'],kind:'equip',slot:'weapon',atk:9,price:1,desc:''}};desApply()}");code=pg.evaluate("desCode()");print('code ok',pg.evaluate("c=>Object.keys(new Function('return {'+c+'}')())",code))
    pg.reload();pg.wait_for_timeout(2000);print('kept',pg.evaluate("[SYS.theme.hot,Object.keys(SYS.slots),ITEM.my_item1.name]"));b.close()
t.sheet(['x1','x2'],'g1.png')
