"""Let every class fight the same enemies many times and print who wins, how fast and how hurt: python3 tools/balance.py [fights] [level …] [jobs.json]  (needs Playwright)
A simple player drives the hero: a fifth of a second to react, keeps away when it can shoot, heals when low, no potions.
Put your STORY.jobs changes in a .json file and give it here, or edit src/53-job.js. Run it again and keep the columns close. Classes should differ in how they win, not in how often"""
import json, os, sys
from playwright.sync_api import sync_playwright
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); A = [a for a in sys.argv[1:] if not a.endswith('.json')]; N = int(A[0]) if A else 12; LV = [int(x) for x in A[1:]] or [1, 3, 5, 8, 12]; J = next((open(a, encoding='utf8').read() for a in sys.argv[1:] if a.endswith('.json')), 'null')
JS = r"""async ({N,LV,J})=>{if(J)setJobs(J);
 const GEAR={swordsman:{1:['sword_wood'],3:['sword','armor'],5:['sword','armor','shield','glove'],8:['sword_gold','armor_iron','shield_iron','helm','glove'],12:['sword_ice','armor_iron','shield_iron','helm','ring']},
  mage:{1:['staff_oak'],3:['staff','armor'],5:['staff','robe','tome'],8:['staff_fire','robe','tome','hat'],12:['staff_fire','robe_star','tome','hat','ring_blue']},
  archer:{1:['bow_short'],3:['bow','armor'],5:['bow','armor','quiver','glove'],8:['bow_long','coat','quiver','hood','glove'],12:['bow_long','coat','quiver','hood','ring']},
  cleric:{1:['staff_oak'],3:['staff','armor'],5:['staff','armor','tome','ring_blue'],8:['scepter','vestment','tome','hat','ring_blue'],12:['scepter_sun','vestment','tome','hat','ring_blue']}};
 const PACK={bite:['wolf','goblin','wolf','skeleton'],shot:['imp','imp_ice','mush']}, DX=[[0,1],[0,-1],[1,0],[-1,0]],out=[];
 const fight=(job,lv,list,long)=>{for(const a of actors.slice())if(a.kind!==1)delActor(a);for(const s of shots)s.on=false;ART.clear();clearCool();ev.busy=0;ev.tasks.length=0;S0.hero={};G=newState();G.sprite='hero';RULE.setJob(G,job,{});G.exp=0;for(let i=1;i<lv;i++)RULE.addExp(G,RULE.need(G.lv)-G.exp);
  const fit=Object.keys(GEAR[job]).map(Number).filter(l=>l<=lv).pop();for(const id of GEAR[job][fit]){RULE.give(G,id,1);if(G.equip[ITEM[id].slot]!==id&&!RULE.equip(G,id))throw new Error(job+' '+id)}
  hero.sheet=charSheet(JOB[job].sprite);G.hp=stat('maxhp');G.mp=stat('maxmp');G.buff={};hero.x=400;hero.y=400;hero.inv=0;hero.kb=0;hero.dash=null;hero.anim='idle';hero.cast=0;const t0=T,A=RULE.attack(G),far=!!A.shot;let hurt=0,hp=G.hp,wait=0,mx=0,my=0;
  for(const pack of list){pack.forEach((k,i)=>{const a=Math.random()*6.28,r=long?90:70+i*14,m=mkMon(k,hero.x+Math.cos(a)*r,hero.y+Math.sin(a)*r*.8,{solo:true,lv,sight:20,range:14});if(long)m.hp=m.max*=3;m.x=Math.max(60,Math.min(740,m.x));m.y=Math.max(60,Math.min(740,m.y));addActor(m)});
   for(let i=0;i<60*90;i++){const L=actors.filter(m=>m.kind===2&&!m.dead);if(!L.length||G.hp<=0)break;wait-=1/60;
    if(wait<=0){wait=.12+Math.random()*.16;let b=null,d=1e9,n=0;for(const m of L){const q=Math.hypot(m.x-hero.x,m.y-hero.y);if(q<58)n++;if(q<d){d=q;b=m}}const dx=b.x-hero.x,dy=b.y-hero.y,can=k=>G.skills.includes(k)&&coolLeft(k)<=0&&G.mp>=SKILL[k].mp,aim=()=>{hero.row=Math.abs(dx)>Math.abs(dy)?dx>0?2:3:dy>0?0:1;mx=my=0},c=k=>{aim();castSkill(k);return true},H=G.hp/stat('maxhp'),sure=Math.random()<.8;
     let did=false;if(H<.5&&can('heal')&&sure)did=c('heal');else if(can('regen')&&H<.7&&!G.buff.regen)did=c('regen');else if(can('guard')&&!G.buff.guard&&d<90&&(G.mp>18||b.boss))did=c('guard');else if(can('haste')&&b.boss&&!G.buff.haste&&G.mp>14)did=c('haste');
     else if(can('parry')&&d<34&&b.st==='atk'&&Math.random()<.45)did=c('parry');else if(can('meteor')&&d<105&&(n>1||b.boss))did=c('meteor');else if(can('rain')&&d<115&&(n>1||b.boss))did=c('rain');else if(can('slam')&&d<62)did=c('slam');else if(can('holy')&&d<62&&(n>1||b.boss)&&G.mp>=17)did=c('holy');else if(can('ice')&&d<50&&(n>1||H<.5))did=c('ice');else if(can('chain')&&d<105&&L.length>1)did=c('chain');else if(can('volley')&&d<60&&(n>1||b.boss))did=c('volley');else if(can('dash')&&d<70&&d>22)did=c('dash');else if(can('spin')&&d<46&&n>1)did=c('spin');else if(can('fire')&&d<115&&(b.boss||!G.skills.includes('chain')))did=c('fire');else if(can('pierce')&&d<120)did=c('pierce');
     if(!did){if(far){if(d<44&&Math.random()<.62){const q=d||1;let ux=-dx/q,uy=-dy/q;if(hero.x<110)ux=.8;if(hero.x>690)ux=-.8;if(hero.y<110)uy=.8;if(hero.y>690)uy=-.8;mx=ux;my=uy;wait=.3+Math.random()*.2}else if(d<A.range*.9){aim();if(hero.anim!=='attack')action()}else{mx=dx/d;my=dy/d}}else if(d<A.reach-4+(b.boss?12:0)){aim();if(hero.anim!=='attack')action()}else{mx=dx/d;my=dy/d}}}
    inp.x=mx;inp.y=my;const h0=G.hp;update(1/60);if(G.hp<h0)hurt+=h0-G.hp}
   if(G.hp<=0)break;const e=T+.8;inp.x=inp.y=0;while(T<e)update(1/60)}
  inp.x=inp.y=0;return {win:G.hp>0,t:T-t0,left:Math.max(0,G.hp)/stat('maxhp'),hurt:hurt/stat('maxhp'),mp:G.mp/stat('maxmp')}};
 S0.onDown=async()=>{};S0.onKill=null;drop=()=>{};const gain=gainExp;gainExp=()=>{};
 const avg=(L,k)=>L.reduce((a,q)=>a+ +q[k],0)/L.length;
 for(const [name,mk,long] of [['packs',lv=>[['wolf','goblin','wolf'],['imp','wolf','goblin','bat_red'],['skeleton','goblin','wolf','wolf','imp']],0],['shooters',lv=>[['imp','imp','imp_ice'],['mush','imp','mush','imp_ice']],0],['boss',lv=>[['golem']],1]])for(const lv of LV){const row=[];for(const j of Object.keys(JOB)){const L=[];for(let i=0;i<N;i++)L.push(fight(j,lv,mk(lv),long));row.push([j,avg(L,'win'),avg(L,'t'),avg(L,'hurt'),avg(L,'left'),avg(L,'mp')]);await new Promise(r=>setTimeout(r,0))}out.push([name,lv,row])}return out}"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 760}); pg.on('pageerror', lambda e: print('ERR', str(e)[:200])); pg.goto('file://' + R + '/kit.html'); pg.wait_for_timeout(1800)
    pg.evaluate("()=>{$('cont').hidden=true;startGame({...S0,onStart:null,start:{map:'f',at:[25,25],hour:12},maps:{f:{name:'',layout:{size:[50,50],base:',',grid:Array.from({length:50},()=>','.repeat(50)),objects:[]}}}});paused=false;loop=()=>{};if(typeof sndOn!=='undefined')sndOn=false}")
    print(f"{'':9} {'lv':>2}  " + ''.join(f"{j:<27}" for j in ('swordsman', 'mage', 'archer', 'cleric')) + '\n' + ' ' * 14 + 'win  time  hurt  left mp    ' * 4)
    for name, lv, row in pg.evaluate(JS, {'N': N, 'LV': LV, 'J': json.loads(J)}): print(f"{name:9} {lv:>2}  " + ''.join(f"{w*100:3.0f}% {t:4.0f}s {h*100:4.0f}% {l*100:4.0f}% {m*100:3.0f}%  " for _, w, t, h, l, m in row), flush=True)
    b.close()
