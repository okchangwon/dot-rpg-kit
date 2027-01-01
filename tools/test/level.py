import t
# 몬스터 레벨: 느낌 유지, 맵과 이벤트 전투, 함께하기 손님, 서버, 점검의 예상 레벨
import json,subprocess,os,time
bad=[]
def ok(n,a,b=True):
    if a!=b:bad.append((n,a,b))
GAME="""(mons,o={})=>({id:'lv',languages:['ko'],title:'-',start:{map:'a',at:[10,12],face:'up'},hero:{sprite:'hero'},quests:{q:{name:'q',steps:['-'],reward:{exp:60}}},
 maps:{a:{name:'a',layout:KIT.autoMap('meadow',24,26,3),monsters:mons,exits:[{rect:[0,0,1,1],to:'b',at:[10,12]}]},b:{name:'b',layout:KIT.autoMap('forest',24,26,3),monsters:[{type:'slime',at:[6,6]}],exits:[{rect:[0,0,1,1],to:'c',at:[10,12]}],...o.b},
 c:{name:'c',layout:KIT.autoMap('cave',24,26,3),events:[{id:'x',at:[8,8],run:async g=>{await g.battle([['golem',[8,6],{lv:6}]]);await g.warp('d',[10,12])}}],...o.c},d:{name:'d',layout:KIT.autoMap('cave',24,26,4),monsters:[{type:'bat',at:[6,6]}]},e:{name:'e',layout:KIT.autoMap('cave',24,26,5),monsters:[{type:'bat',at:[6,6]}]}}})"""
with t.sync_playwright() as p:
    b,c,pg=t.open_(p);ev=pg.evaluate;ev("()=>{$('cont').hidden=true;window.GM="+GAME+"}")
    # 모든 몬스터가 레벨 1~60에서 본래 레벨의 타수를 지킨다
    off=ev("""()=>{const o=[];for(const m of Object.values(MON)){if(m.keep||m.stat.atk<1)continue;const f=x=>{const P=RULE.par(RULE.monLv(x));return [x.stat.hp/Math.max(1,P.atk-x.stat.def/2),P.hp/Math.max(1,x.stat.atk-P.def/2)]},a=f(m);let last=0;for(const l of [1,2,5,8,12,20,35,60]){const x=RULE.atLevel(m,l),z=f(x),s=x.stat;if(RULE.monLv(x)!==l)o.push([m.id,l,'lv']);if(!(s.hp>=last))o.push([m.id,l,'hp down']);last=s.hp;if(l>=5&&(z[0]/a[0]>1.25||z[0]/a[0]<.75||z[1]/a[1]>1.3||z[1]/a[1]<.7))o.push([m.id,l,a,z]);for(const k in s)if(!Number.isFinite(s[k]))o.push([m.id,l,k])}}return o}""");ok('same feel',off,[])
    ok('own level is untouched',ev("Object.values(MON).every(m=>RULE.atLevel(m,RULE.monLv(m))===m&&RULE.atLevel(m,0)===m&&RULE.atLevel(m,NaN)===m&&!m.stat.lv)"));ok('dummies stay',ev("RULE.atLevel(MON.dummy,30)===MON.dummy"))
    ev("()=>{ui.abort();ev.busy=0;startGame(GM([{type:'slime',at:[6,6],count:2,lv:12},{type:'slime',at:[16,6]},{type:'bat',at:[16,16],lv:12,hp:7}]))}");pg.wait_for_timeout(500)
    L=ev("actors.filter(a=>a.kind===2).map(a=>[a.id,a.hp,a.mon.stat.atk,a.mon.stat.exp])");S=ev("RULE.atLevel(MON.slime,12).stat");ok('on the map',L,[['slime',S['hp'],S['atk'],S['exp']]]*2+[['slime',10,4,4],['bat',7,ev("RULE.atLevel(MON.bat,12).stat.atk"),ev("RULE.atLevel(MON.bat,12).stat.exp")]])
    ok('experience',ev("()=>{const m=actors.find(a=>a.kind===2),l=G.lv;G.exp=0;let n=0;const f=RULE.addExp;RULE.addExp=(p,x)=>(n=x,0);hurtMon(m,9999,1,0);RULE.addExp=f;return n}"),S['exp'])
    ev("()=>{run(async g=>{await g.battle([['golem',[10,8],{lv:12}]]);window.won=1})}");pg.wait_for_timeout(300);ok('in a battle',ev("actors.filter(a=>a.boss).map(a=>[a.hp,a.mon.stat.atk])"),[[ev("RULE.atLevel(MON.golem,12).stat.hp"),ev("RULE.atLevel(MON.golem,12).stat.atk")]]);ev("()=>{for(const m of actors)if(m.boss)hurtMon(m,9999,1,0)}");pg.wait_for_timeout(900);ok('battle ends',ev("window.won"),1)
    ok('a guest sees the level',ev("()=>{NET.mons([[77,'slime',90,90,0,0,30,30,0],[78,'slime',90,90,0,0,10,10,1]]);return actors.filter(a=>a.pup).map(a=>a.mon.stat.atk)}"),[S['atk'],4])
    # 점검
    ck="""o=>{const r=(startGame(GM(o.m,o)),checkStory(GM(o.m,o)));return {e:r.errors,w:r.warnings,n:r.notes,b:r.balance.map(b=>[b.map,b.level,b.monster,b.monsterLevel,b.hitsToWin,b.hitsToLose]),l:Object.fromEntries(Object.entries(r.maps).map(([k,m])=>[k,m.level]))}}"""
    r=ev(ck,{'m':[{'type':'wolf','at':[6,6],'count':6}]});l=r['l'];ok('levels rise',l['a']==1 and l['a']<l['b']<=l['c']<l['d'],True);ok('battle measured',[x[3] for x in r['b'] if x[2]=='golem'],[6]);ok('unknown place',any("'e'" in x and 'level: 5' in x for x in r['n']));ok('too easy',any("map 'd'" in x and 'one hit' in x for x in r['n']))
    r=ev(ck,{'m':[{'type':'wolf','at':[6,6],'lv':-2}],'b':{'level':20}});ok('wrong lv',any('lv -2' in x for x in r['e']));ok('level on a map',r['l']['b'],20)
    r=ev(ck,{'m':[{'type':'slime','at':[6,6],'lv':15}]});ok('too strong',any('defeats a new hero' in x for x in r['w']))
    b.close()
# 서버
K=t.ROOT+'/examples/server/';W=json.load(open(K+'world-sample.json'))
js="""const fs=require('fs');const src=fs.readFileSync(process.argv[1]+'../../src/53-rules.js','utf8');const makeRules=new Function(src+';return makeRules')();const W=JSON.parse(fs.readFileSync(process.argv[1]+'world-sample.json'));const R=makeRules({items:W.items,mons:W.mons,sys:W.sys,skills:W.skills});const m=R.atLevel(W.mons.slime,12);console.log(JSON.stringify([m.stat,R.loot(m).length>0,R.hitMon({atk:40,equip:{},crit:0},m).dmg>20]))"""
o=json.loads(subprocess.run(['node','-e',js,K],capture_output=True,text=True,check=True).stdout);ok('rules on a server',[o[0]['hp'],o[0]['atk'],o[0]['exp'],o[1],o[2]],[S['hp'],S['atk'],S['exp'],True,True])
print('problems',len(bad),*bad,sep='\n' if bad else ' ')
