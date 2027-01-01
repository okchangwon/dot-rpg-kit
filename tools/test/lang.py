# Languages: device language, player's choice, single-language stories, first-time question, untranslated leftovers
import t,re,json
from playwright.sync_api import sync_playwright
R='file://'+t.ROOT
def story(pg,extra,strip=False):
    s=open(t.ROOT+'/game/story.js').read().replace("languages: ['en', 'ko'],",extra)
    pg.route('**/story.js',lambda r:r.fulfill(body=s,content_type='text/javascript'))
with sync_playwright() as p:
    b=p.chromium.launch()
    def page(loc):
        c=b.new_context(locale=loc,viewport={'width':390,'height':760},device_scale_factor=2);pg=c.new_page();pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:300]));return pg
    st="[KIT.lang,KIT.g.state.name,document.getElementById('actL').textContent,document.querySelector('#setp header b').textContent,KIT.who('isak').name,document.title]"
    for loc,other in(('en-US',1),('ko-KR',0),('fr-FR',1)):
        pg=page(loc);pg.goto(R+'/game/index.html');pg.wait_for_timeout(1500);print(loc,pg.evaluate(st));pg.evaluate("KIT.ui.system('settings')");pg.wait_for_timeout(200);pg.locator('#langs button').nth(other).click();print('  switched',pg.evaluate(st));pg.reload();pg.wait_for_timeout(1200);print('  kept',pg.evaluate('KIT.lang'));pg.close()
    pg=page('en-US');story(pg,"languages: ['ko'],");pg.goto(R+'/game/index.html');pg.wait_for_timeout(1500);pg.evaluate("KIT.ui.system('settings')");print('only ko',pg.evaluate('KIT.lang'),'choices',pg.locator('#langs button').count());pg.close()
    pg=page('en-US');story(pg,"languages: ['en','ko'], askLanguage: true,");pg.goto(R+'/game/index.html');pg.wait_for_timeout(1200);print('asks',pg.locator('.retry button').all_inner_texts());pg.locator('.retry button').nth(1).click();pg.wait_for_timeout(1000);print('  picked',pg.evaluate('KIT.lang'));pg.reload();pg.wait_for_timeout(1200);print('  asks again',pg.locator('.retry').count());pg.close()
    pg=page('en-US');story(pg,"languages: ['en','ja'],");pg.add_init_script("addEventListener('DOMContentLoaded',()=>KIT.addLanguage('ja',{Bag:'かばん',Slash:'斬る'},'日本語'))");pg.goto(R+'/game/index.html');pg.wait_for_timeout(1500);pg.evaluate("KIT.ui.system('settings')");print('added language',pg.locator('#langs button').all_inner_texts());pg.locator('#langs button').nth(1).click();print('  ',pg.evaluate("document.getElementById('actL').textContent"));pg.close()
    # 도구 전체를 두 언어로 훑으며 섞인 글자 찾기
    for loc in('en-US','ko-KR'):
        pg=page(loc);pg.goto(R+'/kit.html');pg.wait_for_timeout(2500);bad=set();ko=loc[0]=='k'
        def scan(where):
            for s in pg.evaluate("""()=>{const o=[];const w=document.createTreeWalker(document.getElementById('stage'),4);for(let n=w.nextNode();n;n=w.nextNode()){const e=n.parentElement;if(!e||!e.offsetParent||e.closest('script,style,code,textarea,#t-lang,#langs'))continue;const s=n.data.trim();if(s)o.push(s)}document.querySelectorAll('[aria-label],[placeholder]').forEach(e=>{if(e.offsetParent&&e.id!=='t-lang')for(const a of ['aria-label','placeholder']){const v=e.getAttribute(a);if(v)o.push(v)}});return o}"""):
                h=bool(re.search('[가-힣]',s));lat=bool(re.search('[A-Za-z]{3}',s))
                if not ko and h or ko and lat and not h:bad.add((where,s))
        pg.evaluate("()=>{ui.abort();ev.busy=0;$('cont').hidden=true;startGame({...S0,onStart:null});G.quests.bell={step:1};Object.assign(G.items,Object.fromEntries(Object.keys(ITEM).map(k=>[k,1])));ui.hud()}")
        for m in('bag','stat','skill','quest','save','net'):pg.evaluate("m=>ui.menu(m)",m);pg.wait_for_timeout(250);scan('menu '+m);pg.screenshot(path=f'shot/l_{loc[:2]}_{m}.png')
        pg.evaluate("()=>{ui.closeMenu();ui.system('settings')}");pg.wait_for_timeout(200);scan('settings');pg.screenshot(path=f'shot/l_{loc[:2]}_set.png');pg.evaluate("$('setx').click()")
        pg.evaluate("()=>{loadMap('shop_in',[6.3,7],'up');g.shop(Object.keys(ITEM).filter(i=>ITEM[i].price>0),{who:'yeoul'})}");pg.wait_for_timeout(300);scan('shop');pg.screenshot(path=f'shot/l_{loc[:2]}_shop.png');pg.evaluate("ui.shopClose()")
        pg.evaluate("setTab('edit')");
        for i in range(12):pg.evaluate("i=>document.querySelectorAll('#ecats button')[i].click()",i);scan('edit')
        pg.evaluate("$('emore').click()");scan('edit options');pg.screenshot(path=f'shot/l_{loc[:2]}_edit.png');pg.evaluate("$('eox').click()")
        pg.evaluate("setTab('design')")
        for s in('look','slots','stats','items','layout','feel','save'):pg.evaluate("s=>{des.sec=s;desDraw()}",s);scan('design '+s)
        pg.screenshot(path=f'shot/l_{loc[:2]}_des.png');pg.evaluate("setTab('lib')")
        for k in('chars','monsters','objects','terrain','items','effects','extra','sounds'):pg.evaluate("k=>{lib.cat=k;drawLib()}",k);pg.wait_for_timeout(200);scan('assets '+k)
        pg.evaluate("()=>{lib.cat='monsters';drawLib();openCard('monsters','slime')}");pg.wait_for_timeout(200);scan('card');pg.evaluate("$('cx').click();setTab('doc')");pg.wait_for_timeout(200);scan('guide');pg.screenshot(path=f'shot/l_{loc[:2]}_doc.png')
        ids=pg.evaluate("[...['black','blue','great','logs','bottle'],...Object.keys(IRAMP),...Object.keys(RAMP),...Object.keys(ITPL),...Object.keys(DW),...Object.keys(SHOT),...Object.keys(CHARS),...Object.keys(ITEM),...Object.keys(OBJ),...Object.keys(MON),...Object.keys(TER),...Object.keys(FXD),...Object.keys(EMO),...Object.keys(SFX),...Object.keys(BGM)]")
        bad={x for x in bad if x[1] not in ids and not re.match(r"g\.|music:|\{ |'",x[1])};print(loc,'leftovers',len(bad));[print('   ',*x) for x in sorted(bad)[:70]]
        print('  tables',pg.evaluate("()=>{const o={};for(const[n,T]of Object.entries({ITEM,MON,OBJ,CHARS,FXD,EMO,BGM,TER,SKILL,THEME}))o[n]=Object.values(T).filter(x=>x.name&&/[가-힣]/.test(x.name+(x.desc||''))).length+'/'+Object.keys(T).length;return JSON.stringify(o)}"));pg.close()
    b.close()
t.sheet(['l_en_bag','l_en_stat','l_en_save','l_en_net','l_en_set'],'len1.png');t.sheet(['l_en_shop','l_en_edit','l_en_des','l_ko_set','l_ko_shop'],'len2.png')
