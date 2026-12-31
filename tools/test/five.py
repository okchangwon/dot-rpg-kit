"""game/story.js를 처음부터 엔딩까지 봇으로 끝낸다.  python3 tools/test/five.py [고르기 0|1] [side]"""
import t, sys
from playwright.sync_api import sync_playwright
FAIR="fair:true,fair0:true,gear:(id,ch)=>({eq:{1:['sword','shield'],2:['wet_bow','shield','armor_iron'],3:['vesper_blade','shield_iron','armor_iron','saint_glove'],4:['saber','shield_iron','vesper_mail','saint_glove'],5:['saber','shield_gold','royal_mail','weight'],6:['royal_sword','shield_gold','royal_mail','weight','crown']}[ch],pot:[0,30,70,80,110,150,180][ch]}),"
if 'weak' in sys.argv: FAIR=FAIR.replace("1:['sword','shield'],2:['wet_bow','shield','armor_iron'],3:['vesper_blade','shield_iron','armor_iron','saint_glove'],4:['saber','shield_iron','vesper_mail','saint_glove'],5:['saber','shield_gold','royal_mail','weight'],6:['royal_sword','shield_gold','royal_mail','weight','crown']","1:['sword_wood'],2:['osric_knife','shield'],3:['wet_bow','shield','armor_iron'],4:['wet_bow','shield','armor_iron'],5:['vesper_blade','shield_iron','vesper_mail'],6:['saber','shield_iron','royal_mail']")
pick=sys.argv[1] if len(sys.argv)>1 else '0'; side='true' if 'side' in sys.argv else 'false'
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(locale='ko-KR',viewport={'width':390,'height':780} if 'shots' in sys.argv else {'width':220,'height':420}); pg=c.new_page(); req=[]
    pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:700])); pg.on('console',lambda m:print(m.text[:900]) if m.type=='error' or m.text.startswith('BOT') else None); pg.on('request',lambda r:req.append(r.url) if not r.url.startswith(('file:','data:','blob:')) else None)
    import shutil,tempfile; d=tempfile.mkdtemp(); shutil.copytree(t.ROOT+'/game',d+'/g'); k=open(d+'/g/dot-rpg-kit.js').read(); i=k.rindex('})();'); open(d+'/g/dot-rpg-kit.js','w').write(k[:i]+open(t.ROOT+'/tools/test/bot.js').read()+'\nwindow.DBG=x=>eval(x);\n'+k[i:])
    pg.goto('file://'+d+'/g/index.html'); pg.wait_for_timeout(3000)
    pg.evaluate("()=>{const st=[];window.B=BOT({echo:true,%sshots:%s,trace:%s,side:%s,pick:(t,s)=>%s})}"%((FAIR+''.join('dbg:"'+a[4:]+'",' for a in sys.argv if a.startswith('dbg='))) if 'fair' in sys.argv else '','true' if 'shots' in sys.argv else 'false','true' if 'trace' in sys.argv else 'false',side,pick))
    for i in range(9000):
        pg.wait_for_timeout(60 if 'shots' in sys.argv else 200); r=pg.evaluate("[B.done,B.stuck,B.hold]")
        if r[2]: pg.wait_for_timeout(1100); pg.screenshot(path='shot/five/'+r[2]+'.png'); pg.evaluate('()=>{B.hold=null}')
        if r[0] or r[1]: break
    print('끝' if r[0] else '막힘', r[1]); pg.screenshot(path='shot/five.png'); print(pg.evaluate("DBG('JSON.stringify([G.map,G.lv,G.hp,G.gold,G.flags.m,G.items,G.quests])')")); 
    if len(sys.argv)>1 and [a for a in sys.argv if a.startswith('js=')]: print(pg.evaluate('x=>DBG(x)',[a for a in sys.argv if a.startswith('js=')][0][3:]))
    
    if 'fair' in sys.argv:
        for k,v in pg.evaluate('B.fights').items(): print(f"{k:18s} {v['t']:5.0f}초  약 {v['pot']:2d}  최저 {v['min']*100:3.0f}%  쓰러짐 {v['lost']}{'  포기' if v.get('gave') else ''}")
    print('외부 요청',req); b.close()
