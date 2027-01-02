"""Draw docs/images/skills.png and docs/images/ko/skills.png, every skill in use: python3 tools/skillpic.py  (needs Playwright and Pillow)"""
import io, os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); W, H, C, GAP = 290, 250, 5, 10
WAIT = {'fire': .24, 'lance': .2, 'ice': .28, 'snow': .7, 'bolt': .14, 'chain': .22, 'meteor': .56, 'quake': .4, 'leaf': .3, 'wind': .3, 'wave': .38, 'mist': .5, 'vortex': .32, 'drain': .3, 'holy': .4, 'edge': .12, 'flurry': .3, 'slam': .52, 'parry': .34, 'jabs': .34, 'rise': .28, 'kick': .28, 'palm': .1, 'focus': .5, 'rain': .95, 'spin': .18, 'dash': .2, 'blink': .22, 'lull': .5, 'heal': .36, 'regen': .5, 'guard': .5, 'might': .36, 'haste': .3}
font = next((f for f in ('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', '/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc', '/System/Library/Fonts/AppleSDGothicNeo.ttc') if os.path.exists(f)), None); F = ImageFont.truetype(font, 21, index=1 if 'Noto' in (font or '') else 0) if font else ImageFont.load_default(21)
with sync_playwright() as p:
    b = p.chromium.launch()
    for lang, out in (('en', 'docs/images'), ('ko', 'docs/images/ko')):
        pg = b.new_page(viewport={'width': 400, 'height': 700}, device_scale_factor=2, locale='ko-KR' if lang == 'ko' else 'en-US'); pg.goto('file://' + R + '/kit.html'); pg.wait_for_timeout(2200)
        pg.evaluate("""()=>{$('cont').hidden=true;const r=i=>{let h=i*2654435761>>>0;return(h>>>16)%100/100};startGame({...S0,onStart:null,onKill:null,maps:{pic:{name:'',layout:{size:[30,30],base:',',grid:Array.from({length:30},(_,y)=>Array.from({length:30},(_,x)=>r(x*31+y*977)>.86?'.':',').join('')),objects:[...Array(26)].map((_,i)=>[['flower_red','flower_white','grass_tuft'][i%3],3+r(i*7+1)*24,3+r(i*13+5)*24]).filter(o=>OBJ[o[0]]),light:'dusk'}}}},{...newState(),map:'pic',x:15,y:15,hour:18.4});ui.abort();ev.busy=0;const q=[240,248];
          window.put=k=>{for(const a of actors.slice())if(a.kind===2||a.kind===1&&a!==hero)delActor(a);clearCool();ART.clear();for(const f of fxs||[])f.on=false;for(const n of nums)n.on=false;hero.x=q[0];hero.y=q[1];hero.z=0;hero.row=2;hero.kb=0;hero.dash=null;hero.anim='idle';hero.inv=0;Object.assign(G,{hp:40,maxhp:60,mp:99,maxmp:99,mat:6,atk:6,buff:{},skills:Object.keys(SKILL),skill:k,equip:{weapon:'sword'}});for(const[t,x,y]of[['mush',42,-1],['mush',22,-46],['slime',-44,-6],['mush',10,38],['slime',58,26]]){const m=mkMon(t,q[0]+x,q[1]+y,{solo:true});m.hp=m.max=400;m.cd=99;m.sight=0;addActor(m)}};
          window.go=s=>{for(let i=0;i<s*60;i++)update(1/60)}}""")
        pg.add_style_tag(content='#play>*:not(canvas){visibility:hidden!important}'); ids = pg.evaluate("Object.keys(SKILL_KIND).flatMap(t=>Object.keys(SKILL).filter(k=>SKILL[k].kind===t))")
        im = Image.new('RGB', (C * (W + GAP) + GAP, -(-len(ids) // C) * (H + GAP) + GAP), '#132a30'); d = ImageDraw.Draw(im)
        for i, k in enumerate(ids):
            pg.evaluate("([k,w])=>{paused=false;put(k);go(1.2);hero.row=2;G.hour=18.4;for(const n of nums)n.on=false;castSkill();go(w);paused=true}", [k, WAIT.get(k, .3)]); pg.wait_for_timeout(90)
            x, y = pg.evaluate("()=>{const c=view.getBoundingClientRect(),s=c.width/W;return [c.left+(hero.x-cam.x)*s,c.top+(hero.y-cam.y-(hero.z||0)*0)*s]}"); w, h = W / 2 * 1.72, H / 2 * 1.72; x0 = min(max(0, x - w * .4), 400 - w); t = Image.open(io.BytesIO(pg.screenshot(clip={'x': x0, 'y': max(0, y - h * .6), 'width': w, 'height': h}))).convert('RGB').resize((W, H), Image.NEAREST)
            X, Y = GAP + i % C * (W + GAP), GAP + i // C * (H + GAP); im.paste(t, (X, Y)); name = pg.evaluate("k=>SKILL[k].name+''", k); tw = d.textlength(name, font=F); d.rectangle((X, Y + H - 42, X + 52 + tw, Y + H), fill='#132a30'); ic = Image.open(io.BytesIO(__import__('base64').b64decode(pg.evaluate("k=>copyCv(drawIcon(...SKILL[k].icon),0,0,16,16,1,'').toDataURL().split(',')[1]", k)))).convert('RGBA').resize((32, 32), Image.NEAREST); im.paste(ic, (X + 4, Y + H - 37), ic); d.text((X + 42, Y + H - 21), name, font=F, fill='#f8f0dc', anchor='lm')
        im.quantize(256).save(os.path.join(R, out, 'skills.png'), optimize=True); print(out, len(ids), im.size); pg.close()
    b.close()
