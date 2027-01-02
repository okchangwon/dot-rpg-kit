import t
# 쓰는 것만 담은 키트가 전체 키트와 똑같이 그리고 움직이는지 확인한다
import json,re,shutil,subprocess,sys,os
sys.path.insert(0,t.ROOT+'/tools');import slim
from playwright.sync_api import sync_playwright
KIT,PARTS=slim.load();FULL=open(t.ROOT+'/game/dot-rpg-kit.js',encoding='utf8').read();HTML=open(t.ROOT+'/game/index.html',encoding='utf8').read()
STORY="""window.STORY=K=>{const m=LAYOUT;return{id:'t',keep:[KEEP],languages:['en'],title:'t',start:{map:'a',at:m.entry||[8,8],hour:12},maps:{a:{name:'a',layout:m}}}}"""
FIELD="{size:[18,18],base:'.',flowers:0}"
# 파이썬과 자바스크립트가 같은 파일을 만드나
S={f:open(t.ROOT+'/game/'+f,encoding='utf8').read() for f in('story.js','story-sample.js')};S['odd.js']="// 'slime'\nconst a='can\\'t',n=2;window.STORY=K=>({languages:['ko','en'],x:`tree_${n}`,y:'cot'+'x',z:n+'_stone',w:K.MON,q:\"potion ether\",s:`줄\n${K.autoTown('ice')}`,t:'검 sword'})"
P=["window.PLATFORM='auto'","window.PLATFORM=P=>({base:'pickle', // multi: {a:1}\n})","window.PLATFORM=P=>({base:'pickle',multi:{f:P.channel.http('a')}})"]
if shutil.which('node'):
    jobs=[[S[f],p,lv,k] for f in S for p in P for lv in(0,1,2) for k in([],['golem'])];js="""import fs from 'node:fs';import crypto from 'node:crypto';const {pick}=await import(process.argv[1]+'/slim/pick.mjs'),k=fs.readFileSync(process.argv[1]+'/slim/kit.min.js','utf8'),p=JSON.parse(fs.readFileSync(process.argv[1]+'/slim/parts.json','utf8'));console.log(JSON.stringify(JSON.parse(fs.readFileSync(0,'utf8')).map(([story,platform,level,keep])=>crypto.createHash('md5').update(pick(k,p,{story,platform,level,keep,check:level===2})).digest('hex'))))"""
    import hashlib
    r=json.loads(subprocess.run(['node','--input-type=module','-e',js,t.ROOT],input=json.dumps(jobs),capture_output=True,text=True,check=True).stdout)
    mine=[hashlib.md5(slim.pick(KIT,PARTS,s,p,slim.languages(s),k,lv,lv==2).encode()).hexdigest() for s,p,lv,k in jobs];print('Python and JavaScript agree, problems:',sum(a!=b for a,b in zip(r,mine)))
PROBE="""async ([cat,id])=>{const md=s=>{let h=5381,g=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h=h*33^c;g=g*31^c}return (h>>>0).toString(36)+(g>>>0).toString(36)};
 if(['chars','monsters','items','effects','objects','terrain'].includes(cat)){const o={},{canvas,json}=KIT.atlas(cat);for(const i in json.sprites)if(!id||i===id){const r=json.sprites[i],q=document.createElement('canvas');q.width=r.w;q.height=r.h;q.getContext('2d').drawImage(canvas,-r.x,-r.y);o[i]=md(q.toDataURL())}return id?o[id]:o}
 if(cat==='map'){return md(KIT.overview('a'))+' '+md(JSON.stringify(window.STORY(KIT).maps.a.layout))}
 if(cat==='skill'){const s=KIT.SKILL[id],m=[];for(const q of['cast','big','hit','link','step'])if(s[q]&&!KIT.FXD[s[q]])m.push(s[q]);if(!KIT.SFX[s.sound])m.push(s.sound);const g=KIT.g.state;if(!g.skills.includes(id))g.skills.push(id);g.skill=id;g.mp=g.maxmp=99;g.bar={on:[id],seen:[...g.skills]};const h=KIT.g.hero;KIT.ui.closeAll&&KIT.ui.closeAll();h.anim='idle';KIT.ui.hud();await new Promise(r=>setTimeout(r,60));const b=document.getElementById('skill');b.hidden=false;b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await new Promise(r=>setTimeout(r,ID_WAIT));return (99-g.mp>0?'used ':'not used ')+m.join(',')+' '+md(KIT.icon?s.icon.join():'' )}
 if(cat==='music'){const miss=[],b=KIT.BGM[id];for(const k of[b.lead,b.arp,b.pad,b.bass].flat())if(typeof k==='string'&&INSTS.includes(k)&&!KIT.INST[k])miss.push(k);KIT.g.music(id);await new Promise(r=>setTimeout(r,900));return 'ok '+miss.join()}
 if(cat==='sound'){KIT.SFX[id][1]();return 'ok'}
}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);c=b.new_context(viewport={'width':390,'height':760});pg=c.new_page();now={};err=[]
    pg.on('pageerror',lambda e:err.append((e.stack or str(e))[:260]));pg.on('console',lambda m:m.type in('error','warning') and err.append(m.text[:260]))
    def serve(r):
        f=r.request.url.split('/')[-1];r.fulfill(body=now.get(f,HTML),content_type='text/javascript; charset=utf-8' if f in now else 'text/html; charset=utf-8')
    c.route('http://kit.test/**',serve)
    def load(kit,story,platform="window.PLATFORM='pickle'"):
        err.clear();now.update({'dot-rpg-kit.js':kit,'story.js':story,'platform.js':platform});pg.goto('http://kit.test/')
        try:pg.wait_for_function('window.KIT&&KIT.g.state||!document.getElementById("err").hidden',timeout=8000)
        except Exception:err.append('did not start')
    full=STORY.replace('LAYOUT',FIELD).replace('KEEP','');load(FULL,full);CATS=['chars','monsters','items','effects','objects','terrain'];want={k:pg.evaluate(PROBE,[k,None]) for k in CATS};have=pg.evaluate("({skill:Object.keys(KIT.SKILL),music:Object.keys(KIT.BGM),sound:Object.keys(KIT.SFX),theme:Object.keys(KIT.THEME).filter(k=>k!=='house'&&!KIT.TRADE[k]),town:Object.keys(KIT.TOWN),trade:Object.keys(KIT.TRADE),inst:Object.keys(KIT.INST)})");roads=pg.evaluate("Object.keys(KIT.THEME).filter(k=>{try{return !!KIT.autoRoad(k,0,0,1)}catch(e){return false}})");PROBE=PROBE.replace('INSTS',json.dumps(have['inst']))
    load(KIT,full);same={k:pg.evaluate(PROBE,[k,None]) for k in CATS};print('small kit, everything in it',sum(len(v) for v in same.values()),'pictures, problems:',sum(same[k].get(i)!=v for k in CATS for i,v in want[k].items())+len(err),[(k,i) for k in CATS for i,v in want[k].items() if same[k].get(i)!=v] or '',err)
    bad=0
    def one(cat,id,layout=FIELD,ref=None,wait=350):
        global bad
        s=STORY.replace('LAYOUT',layout).replace('KEEP','' if layout!=FIELD else f"'{id}'");a=[cat,None if cat=='map' else id];q=PROBE.replace('ID_WAIT',str(wait))
        if ref is None:load(FULL,s);ref=pg.evaluate(q,a)
        load(slim.pick(KIT,PARTS,s,"window.PLATFORM='pickle'",['en'],['atlas'],check=True),s)
        try:got=pg.evaluate(q,a)
        except Exception as e:got=str(e)[:200]
        if got!=ref or err:bad+=1;print('BAD',cat,id,layout if layout!=FIELD else '',ref,got,list(dict.fromkeys(err))[:2],flush=True)
    # 이야기가 K.무엇으로 부르는 것은 그것만 적어도 몸통이 그대로 남아야 한다
    fn="Object.fromEntries(Object.entries(Object.getOwnPropertyDescriptors(KIT)).filter(([k,d])=>typeof d.value==='function'&&!/^(check|checkText|overview|tryScenes|boot|bakeWorld)$/.test(k)).map(([k,d])=>[k,d.value.toString()]))"
    load(slim.pick(KIT,PARTS,full,level=0),full);body=pg.evaluate(fn);bad=0
    for k,v in body.items():
        s=STORY.replace('LAYOUT',FIELD).replace('KEEP','').replace("return{","const u=()=>K.%s;return{"%k);load(slim.pick(KIT,PARTS,s,"window.PLATFORM='pickle'",['en']),s)
        if pg.evaluate(fn).get(k)!=v or err:bad+=1;print('BAD K.'+k,err[:1])
    print('functions of K',len(body),'problems:',bad)
    step=1 if '--all' in sys.argv else 9
    for k in CATS:
        ids=list(want[k])[::step];bad=0
        for i in ids:one(k,i,ref=want[k][i])
        print(k,'one at a time',len(ids),'problems:',bad,flush=True)
    bad=0;L=[(k,f"K.autoMap('{k}',undefined,undefined,3)") for k in have['theme']]+[(k,f"K.autoTown('{k}',0,0,{n})") for k in have['town'] for n in((1,2,3) if step==1 else(1,))]+[(k,f"K.autoRoad('{k}',0,0,2)") for k in roads]+[(k,f"K.indoor('{k}',{{out:{{to:'a',at:[3,3]}}}}).layout") for k in have['trade']]
    for k,l in L:one('map',k,l)
    print('maps one at a time',len(L),'problems:',bad,flush=True)
    for cat in('skill','music','sound'):
        bad=0;ids=have[cat][::1 if step==1 else 4]
        for i in ids:one(cat,i,wait=1500 if cat=='skill' else 0)
        print(cat,'one at a time',len(ids),'problems:',bad,flush=True)
    b.close()
