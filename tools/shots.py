"""Makes the pictures in README: docs/images/*, except battle.gif, which tools/hero.py makes. First run python3 tools/pack.py local story-sample.js --whole
Usage: python3 tools/shots.py [en|ko]. Korean pictures go to docs/images/ko, without the ones that have no text"""
import os, io, sys
from PIL import Image
from playwright.sync_api import sync_playwright
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); KO = sys.argv[1:] == ['ko']; O = R + '/docs/images/' + ('ko/' if KO else ''); LOC = 'ko-KR' if KO else 'en-US'; os.makedirs(O, exist_ok=True)
W, H = 390, 760
def png(pg, clip=None): return Image.open(io.BytesIO(pg.screenshot(clip=clip))).convert('RGB')
def row(ims, f, h=900, gap=24):
    ims = [i.resize((round(i.width * h / i.height), h), Image.LANCZOS) for i in ims]; o = Image.new('RGBA', (sum(i.width for i in ims) + gap * (len(ims) - 1), h), (0, 0, 0, 0)); x = 0
    for i in ims: o.paste(i, (x, 0)); x += i.width + gap
    o.quantize(256, method=Image.Quantize.FASTOCTREE).save(O + f, optimize=True); print(f, os.path.getsize(O + f) // 1024, 'KB')
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_context(locale=LOC, viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True).new_page(); pg.goto('file://' + R + '/dist/local/index.html'); ev = pg.evaluate; w = pg.wait_for_timeout
    w(2500); ev("()=>{const f=()=>{const $=i=>document.getElementById(i);if(!$('dlg').hidden)$('dlg').click()};window.sk=setInterval(f,40)}"); w(8000); ev("clearInterval(sk)")
    look = lambda m, x, y, hour, weather=None: ev("([m,x,y,h,w])=>KIT.g.warp(m,[x,y],'down').then(()=>{KIT.g.hour(h);KIT.g.weather(w)})", [m, x, y, hour, weather])
    # scenery
    sc = []
    for m, x, y, hr in (('village', 15, 24, 10.5), ('village', 15, 24, 18.2), ('village', 15, 24, 21.5)): look(m, x, y, hr); w(2800); sc.append(png(pg))
    look('tour_snow', *ev("KIT.tour.snow.entry"), 17.5); w(2800); sc.append(png(pg)); look('tour_autumn', *ev("KIT.tour.autumn.entry"), 16.5); w(2800); sc.append(png(pg)); KO or row(sc, 'worlds.png', 760, 16)
    # screens
    look('village', 14, 20.6, 16.8); w(2500); ui = []; ev("()=>{const G=KIT.g.state;Object.assign(G.items,{potion:5,ether:3,bomb:2,sword:1,shield:1,ring:1,mushroom:4,key_iron:1});G.equip.weapon='sword';G.gold=320;G.maxhp=48;G.hp=36;G.maxmp=20;G.mp=14;G.lv=4;KIT.ui.hud();KIT.g.ask({en:'Will you look for it?',ko:'네가 찾아봐 주겠니?'},[{en:'Leave it to me',ko:'맡겨 주세요'},{en:'That sounds scary',ko:'조금 무서운데요'}],'elder')}"); w(1800); ui.append(png(pg)); pg.locator('#choices button').first.click(); w(300)
    for m in ('bag', 'stat'): ev("m=>KIT.ui.menu(m)", m); w(400); ui.append(png(pg))
    ev("()=>{KIT.ui.closeMenu();KIT.g.shop(['potion','ether','bread','bomb','dagger','staff','armor','helm'],{name:KIT.t({en:'Village Shop',ko:'보리네 상점'}),line:KIT.t({en:'Take your time!',ko:'천천히 보세요!'})})}"); w(500); pg.locator('#shopl [data-id=armor]').click(); w(200); ui.append(png(pg)); ev("KIT.ui.shopClose()"); row(ui, 'screens.png', 760, 16)
    sk = []
    for s in ('wood', 'parchment', 'stone', 'tome'): ev("s=>{KIT.setSystem({theme:{skin:s}});KIT.ui.menu('bag')}", s); w(400); sk.append(png(pg, {'x': 0, 'y': 240, 'width': W, 'height': 520}))
    row(sk, 'skins.png', 520, 16); b.close()
    # modern scenes
    b = p.chromium.launch(); pg = b.new_context(locale=LOC, viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True).new_page(); pg.goto('file://' + R + '/dist/local/index.html'); w = pg.wait_for_timeout; w(2500); md = []
    pg.evaluate("()=>{const K=KIT,r=K.autoMap('room',0,0,1),a=K.autoMap('street',0,0,1),z=K.autoMap('street',0,0,2,{era:'past'}),t=f=>({talk:f});K.start({id:'shot',title:'t',languages:['en','ko'],start:{map:'room',at:[7.4,6.6],hour:21.5},hero:{sprite:'hoodie',name:{en:'Jiho',ko:'지호'},hp:30},maps:{room:{name:' ',layout:r},now:{name:' ',layout:a,npcs:[{id:'a',sprite:'clerk',at:[17.4,12.5],...t(g=>0)},{id:'b',sprite:'uniform_f',at:[12.6,12.8],...t(g=>0)},{id:'c',sprite:'office_worker',at:[19,20.8],...t(g=>0)}]},past:{name:' ',layout:z}}})}"); w(2500); md.append(png(pg))
    pg.evaluate("()=>KIT.g.warp('now',[15,12.7],'down')"); w(3200); md.append(png(pg)); pg.evaluate("()=>{KIT.g.cross('circle')}"); w(1150); md.append(png(pg)); w(3500); pg.evaluate("()=>KIT.g.warp('past',[15,12.7],'down')"); w(3200); md.append(png(pg)); KO or row(md, 'modern.png', 760, 16); b.close()
    # tools
    b = p.chromium.launch(); pg = b.new_context(locale=LOC, viewport={'width': W, 'height': H}, device_scale_factor=2, has_touch=True).new_page(); pg.goto('file://' + R + '/kit.html'); w = pg.wait_for_timeout; w(2500); pg.evaluate("()=>{ui.abort();ev.busy=0;setTab('edit')}"); w(600); tl = [png(pg)]
    pg.evaluate("setTab('design')"); w(600); tl.append(png(pg)); pg.evaluate("()=>{setTab('lib');lib.cat='monsters';drawLib()}"); w(900); tl.append(png(pg)); pg.evaluate("()=>{lib.cat='objects';drawLib()}"); w(900); tl.append(png(pg)); row(tl, 'tools.png', 760, 16); b.close()
