import t,sys,io,base64,subprocess
# 기술을 모두 실제 화면에서 써 보고 그림 한 장으로 모은다: python3 tools/test/skill_sheet.py [en|ko] [저장할 곳]
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
lang=sys.argv[1] if len(sys.argv)>1 else 'ko';dest=sys.argv[2] if len(sys.argv)>2 else 'shot/skills.png'
L=[f.strip().rstrip(':') for f in subprocess.run(['fc-list',':lang=ko','file'],capture_output=True,text=True).stdout.split('\n') if f.strip()]
F=ImageFont.truetype(sorted(L,key=lambda f:('Bold' not in f,'Sans' not in f))[0],22)
WAIT={'meteor':650,'bolt':110,'chain':230,'fire':200,'spin':200,'drain':260,'lance':150,'leaf':130,'snow':900,'dash':260,'blink':190,'haste':200,'guard':260,'lull':420}
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_context(locale='ko-KR' if lang=='ko' else 'en-US',viewport={'width':360,'height':640},device_scale_factor=2).new_page();pg.on('pageerror',lambda e:print('ERR',e));pg.goto('file://'+t.ROOT+'/kit.html');pg.wait_for_timeout(2500)
    pg.evaluate("l=>{setLang(l);startGame({id:'sheet',languages:[l],title:'-',start:{map:'a',at:[17,17]},hero:{sprite:'hero',skills:Object.keys(SKILL)},maps:{a:{name:' ',layout:{id:'sheet',size:[34,34],base:'.',grid:[],objects:[['lamp',13,13],['lamp',21,13],['tree1',9,13],['tree2',25,13]]}}}})}",lang);pg.wait_for_timeout(2500)
    pg.evaluate("()=>{ui.abort();ev.busy=0;ev.fade=0;grace=1e9;document.querySelectorAll('#play>*:not(#view)').forEach(e=>e.style.visibility='hidden')}");out=[]
    for k in pg.evaluate("Object.keys(SKILL)"):
        pg.evaluate("""k=>{for(const a of actors.slice())if(a!==hero)delActor(a);ART.clear();for(const f of fxs)f.on=false;for(const f of nums)f.on=false;Object.assign(G,{hp:30,maxhp:60,mp:99,maxmp:99,mat:5,atk:5,hour:20.2,buff:{},skill:k});hero.x=272;hero.y=272;hero.row=2;hero.dash=null;hero.kb=0;hero.anim='idle';hero.inv=0;hero.cast=0;[[46,-2,'mush'],[66,24,'slime'],[14,44,'mush'],[-46,-8,'slime'],[34,-36,'mush']].forEach(([x,y,t])=>{const m=mkMon(t,hero.x+x,hero.y+y,{});m.hp=m.max=400;m.stopT=T+9;m.stopK='x';m.seen=true;m.row=3;addActor(m)})}""",k);pg.wait_for_timeout(400)
        nm=pg.evaluate("k=>{castSkill();return SKILL[k].name+''}",k);pg.wait_for_timeout(WAIT.get(k,330));im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
        ic=pg.evaluate("k=>{const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(drawIcon(...SKILL[k].icon),0,0,48,48);return c.toDataURL()}",k);out.append((nm,im,ic));pg.wait_for_timeout(900)
    b.close()
W,H=360,300;o=Image.new('RGB',(4*(W+12)+12,(len(out)+3)//4*(H+12)+12),'#12292f');d=ImageDraw.Draw(o)
for i,(nm,im,ic) in enumerate(out):
    y0=im.height//2+70;im=im.crop((60,y0-290,660,y0+210)).resize((W,H));x=12+i%4*(W+12);y=12+i//4*(H+12);o.paste(im,(x,y));q=Image.open(io.BytesIO(base64.b64decode(ic.split(',')[1]))).convert('RGBA');w=d.textlength(nm,font=F);d.rectangle((x,y+H-54,x+66+w,y+H),fill='#12292f');o.paste(q,(x+3,y+H-51),q);d.text((x+58,y+H-41),nm,font=F,fill='#fff3d8')
o.save(dest);print(dest,o.size)
