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
    pg=page('en-US');story(pg,"languages: ['en','fr'],");pg.add_init_script("addEventListener('DOMContentLoaded',()=>KIT.addLanguage('fr',{Bag:'Sac',Slash:'Frapper'},'Français'))");pg.goto(R+'/game/index.html');pg.wait_for_timeout(1500);pg.evaluate("KIT.ui.system('settings')");print('added language',pg.locator('#langs button').all_inner_texts());pg.locator('#langs button').nth(1).click();print('  ',pg.evaluate("document.getElementById('actL').textContent"));pg.close()
    # 주소의 ?lang= 과 번역 표(words)
    pg=page('en-US');pg.goto(R+'/game/index.html?lang=ko');pg.wait_for_timeout(1500);print('address says ko',pg.evaluate(st));pg.evaluate("KIT.ui.system('settings')");pg.wait_for_timeout(200);pg.locator('#langs button').nth(0).click();print('  switched, address',pg.evaluate("[KIT.lang,location.search]"));pg.reload();pg.wait_for_timeout(1200);print('  kept',pg.evaluate('KIT.lang'));pg.close()
    pg=page('en-US');pg.route('**/story.js',lambda r:r.fulfill(content_type='text/javascript',body="""window.STORY=K=>({id:'w',languages:['ko','en'],title:'우물',words:{en:{'우물':'The Well','하린':'Harin','안녕.':'Hello.','엄마':'Mom','마을':'Village'}},start:{map:'a',at:[10,10]},hero:{name:'하린'},maps:{a:{name:'마을',layout:K.autoMap('meadow',20,20,1)}}})"""));pg.goto(R+'/game/index.html');pg.wait_for_timeout(1500);pg.evaluate("()=>{KIT.g.say('엄마',['안녕.','표에 없는 줄'])}");pg.wait_for_timeout(1200);w="[document.title,KIT.g.state.name,document.getElementById('dname').textContent,document.getElementById('dtext').textContent]";print('words',pg.evaluate(w));pg.evaluate("KIT.ui.step()");pg.wait_for_timeout(900);print('  missing line stays',pg.evaluate(w)[3]);pg.evaluate("KIT.setLang('ko')");print('  back to ko',pg.evaluate(w)[:2]);pg.close()
    # 일본어·중국어 한 가지로만 만든 게임: 기기 언어, 메뉴, 줄바꿈, 글꼴에 쓰일 lang
    for loc,l,line in(('ja-JP','ja','この井戸は、夕暮れになると歌っていました。三日前までは。だれかがその心臓から石を持ち去ったのです。森の奥から、かすかな歌声が聞こえます。'),('zh-CN','zh','这口井在黄昏时总会歌唱。直到三天前。有人从它的心脏取走了石头。我听见森林深处传来微弱的歌声，请跟着那歌声走下去。')):
        pg=page(loc);story(pg,f"languages: ['en','ko','ja','zh'],");pg.goto(R+'/game/index.html');pg.wait_for_timeout(1500);print(loc,pg.evaluate(st),pg.evaluate("document.documentElement.lang"));pg.evaluate("KIT.ui.system('settings')");print('  choices',pg.locator('#langs button').all_inner_texts());pg.evaluate("document.getElementById('setx').click()")
        pg.evaluate("async x=>{KIT.ui.abort();document.getElementById('cont')&&(document.getElementById('cont').hidden=true);KIT.g.say('isak',x)}",line);pg.wait_for_timeout(4200);print('  dialogue fits',pg.evaluate("(()=>{const e=document.getElementById('dtext'),d=document.getElementById('dlg');return [e.scrollWidth<=e.clientWidth+1,d.getBoundingClientRect().bottom<innerHeight,e.getClientRects().length,Math.round(e.getBoundingClientRect().height)]})()"));pg.screenshot(path=f'shot/l_{l}_say.png');pg.close()
    # 표는 모두 같은 글을 담는다
    pg=page('en-US');pg.goto(R+'/kit.html');pg.wait_for_timeout(2000);print('same phrases',pg.evaluate("()=>{const k=Object.keys(DICT.ko),o={};for(const l of ['ja','zh']){const d=Object.keys(DICT[l]);o[l]=[k.filter(x=>!(x in DICT[l])).slice(0,9),d.filter(x=>!(x in DICT.ko)).slice(0,9),d.filter(x=>(x.match(/\\{\\d\\}/g)||[]).sort().join()!==(DICT[l][x].match(/\\{\\d\\}/g)||[]).sort().join())]}return o}"));pg.close()
    # 도구 전체를 언어마다 훑으며 섞인 글자 찾기
    for loc in('en-US','ko-KR','ja-JP','zh-CN'):
        pg=page(loc);pg.goto(R+'/kit.html');pg.wait_for_timeout(2500);bad=set();wide=set();own={'k':'[가-힣]','j':'[ぁ-んァ-ヶ一-鿿]','z':'[一-鿿]'}.get(loc[0])
        def scan(where):
            for s in pg.evaluate("""()=>{const o=[];const w=document.createTreeWalker(document.getElementById('stage'),4);for(let n=w.nextNode();n;n=w.nextNode()){const e=n.parentElement;if(!e||!e.offsetParent||e.closest('script,style,code,textarea,#t-lang,#langs'))continue;const s=n.data.trim();if(s)o.push(s)}document.querySelectorAll('[aria-label],[placeholder]').forEach(e=>{if(e.offsetParent&&e.id!=='t-lang')for(const a of ['aria-label','placeholder']){const v=e.getAttribute(a);if(v)o.push(v)}});return o}"""):
                h=bool(own and re.search(own,s));lat=bool(re.search('[A-Za-z]{3}',s));alien=re.search('[가-힣]',s) if loc[0]!='k' else None;alien=alien or loc[0] in 'ekz' and re.search('[ぁ-んァ-ヶ]',s)
                if alien or own and lat and not h:bad.add((where,s))
            for s in pg.evaluate("""()=>[...document.querySelectorAll('#stage button,#stage b,#stage small,#stage h3,#stage p')].filter(e=>e.offsetParent&&!e.closest('#doc,#t-lang')&&e.scrollWidth>e.clientWidth+2&&e.clientWidth>0&&getComputedStyle(e).overflow!=='hidden'&&getComputedStyle(e).display!=='inline').map(e=>e.textContent.trim().slice(0,40))"""):wide.add((where,s))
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
        told=pg.evaluate("JSON.stringify(window.__story)")  # the guide and the sample story stay in English and Korean
        if loc[0] in 'jz':bad={x for x in bad if x[0]!='guide' and x[1] not in told}
        wide={x for x in wide if x[1] not in ids};bad={x for x in bad if x[1] not in ids and not re.match(r"g\.|music:|\{ |'",x[1])};print(loc,'leftovers',len(bad));[print('   ',*x) for x in sorted(bad)[:70]];print('  too wide',sorted(wide)[:20])
        print('  tables',pg.evaluate("()=>{const o={};for(const[n,T]of Object.entries({ITEM,MON,OBJ,CHARS,FXD,EMO,BGM,TER,SKILL,THEME}))o[n]=Object.values(T).filter(x=>x.name&&/[가-힣ぁ-んァ-ヶ一-鿿]/.test(x.name+(x.desc||''))).length+'/'+Object.keys(T).length;return JSON.stringify(o)}"));pg.close()
    b.close()
t.sheet(['l_en_bag','l_en_stat','l_en_save','l_en_net','l_en_set'],'len1.png');t.sheet(['l_ja_say','l_ja_bag','l_ja_stat','l_ja_shop','l_ja_edit','l_ja_des'],'len3.png');t.sheet(['l_zh_say','l_zh_skill','l_zh_save','l_zh_shop','l_zh_edit','l_zh_set'],'len4.png');t.sheet(['l_en_shop','l_en_edit','l_en_des','l_ko_set','l_ko_shop'],'len2.png')
