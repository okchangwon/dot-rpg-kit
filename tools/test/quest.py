import t
# 퀘스트 길잡이: 개수, ! ?, 다른 맵으로 가는 화살표, 따라갈 퀘스트, 보상, 끄기
bad=[]
def ok(n,a,b=True):
    print(n,a)
    if a!=b:bad.append((n,a,b))
STORY="""K=>({id:'q',languages:['en'],title:'q',start:{map:'a',at:[10,10]},
 quests:{cap:{from:'bo',to:'c',name:'Caps',steps:['Bring 3 caps'],need:{mushroom:3},reward:{gold:5,items:{potion:2}}},
  hunt:{from:'ann',back:'bo',when:g=>g.flag('go'),to:['b',null,g=>'c:lever'],name:'Hunt',steps:['One','Two','Three'],kill:{slime:2,bat:1},secret:true,reward:{gold:9}},
  key:{to:{map:'a',at:[3,3]},back:'ann',name:'Keys',steps:['Go','Tell Ann'],main:true}},
 maps:{a:{name:'A',layout:{size:[20,20],base:'.',flowers:0},npcs:[{id:'bo',sprite:'shop',at:[5,10],talk:g=>0},{id:'ann',sprite:'elder',at:[15,10],talk:g=>0}],exits:[{rect:[9,19,2,1],to:'b',at:[10,2]}]},
  b:{name:'B',layout:{size:[20,20],base:'.',flowers:0},exits:[{rect:[9,0,2,1],to:'a',at:[10,18]}],events:[{id:'gate',to:'c',at:[4,16],run:g=>g.warp('c',[10,10])}]},
  c:{name:'C',layout:{size:[20,20],base:'.',flowers:0},events:[{id:'lever',at:[6,6],run:g=>0}]}}})"""
with t.sync_playwright() as p:
    b,c,pg=t.open_(p);ev=pg.evaluate;marks="()=>{QG.acc=0;QG.tick(0);return QG.marks.map(m=>m[0].id+m[1]).sort()}";at="()=>{QG.acc=0;QG.tick(0);return QG.at&&[Math.round(QG.at.x/16),Math.round(QG.at.y/16)]}"
    hud="()=>{ui.hud();return $('qnow').hidden?null:$('qnow').innerText.replace(/\\s+/g,' ').trim()}"
    ev("s=>{$('cont').hidden=true;ui.abort();ev.busy=0;window.Q=eval('('+s+')')(KIT);startGame(Q)}",STORY);pg.wait_for_timeout(700)
    ok('before',[ev(marks),ev(at),ev(hud)],[['bo!'],None,None]);ev("()=>{G.flags.go=1}");ok('when',ev(marks),['ann!','bo!'])
    ev("()=>{g.quest('cap',1)}");ok('taken',[ev(marks),ev(hud),ev(at)],[['ann!'],'서브 Bring 3 caps 0/3',[10,20]])
    ev("()=>{G.items.mushroom=2}");ok('two',[ev(hud),ev("$('qnow').classList.contains('ready')")],['서브 Bring 3 caps 2/3',False])
    ev("()=>{loadMap('b',[10,3])}");ok('through an event',ev(at),[4,16]);ev("()=>{loadMap('c',[10,10])}");ok('there',ev(at),None)
    ev("()=>{G.items.mushroom=5}");ok('ready',[ev(hud),ev("$('qnow').classList.contains('ready')"),ev(at)],['서브 Bring 3 caps 3/3',True,None]);ev("()=>{loadMap('b',[10,3])}");ok('back',ev(at),[10,1]);ev("()=>{loadMap('a',[10,10])}");ok('tell',[ev(marks),ev(at)],[['ann!','bo?'],[5,10]])
    ev("()=>{g.quest('hunt',1)}");ok('newest',ev(hud),'서브 One 풀 슬라임 0/2 동굴 박쥐 0/1');ev("()=>{G.flags['count:slime']=1;g.quest('hunt',2)}");ok('no pointing',[ev(hud),ev(at)],['서브 Two 풀 슬라임 1/2 동굴 박쥐 0/1',None]);ev("()=>{g.quest('hunt',3)}");ok('map:id',ev(at),[10,20])
    ev("()=>{g.quest('key',1)}");ok('main first',[ev(hud),ev(at)],['Go',[3,3]]);ev("()=>{g.quest('key',2)}");ok('last step',[ev(marks),ev(at)],[['ann?','bo?'],[15,10]])
    ev("()=>{ui.menu('quest')}");ok('tab',ev("[...document.querySelectorAll('.quest')].map(e=>[e.querySelector('.qh').firstChild.textContent,e.classList.contains('on'),(e.querySelector('.qr')||{}).innerText||''].join('|').replace(/\\s+/g,' '))"),['Keys|true|','Hunt|false|','Caps|false|보상 5 회복 물약 ×2'])
    pg.locator('.quest',has_text='Caps').tap();pg.wait_for_timeout(200);ok('follow',[ev("G.track"),ev(hud),ev("document.querySelector('.quest.on .qh').firstChild.textContent"),ev("packState().track")],['cap','서브 Bring 3 caps 3/3','Caps','cap']);ev("()=>{ui.closeMenu()}")
    ok('main and side',[ev("[questSide('cap'),questSide('key'),QG.marks.map(m=>m[0].id+m[2])]"),ev("$('qnow').classList.contains('side')")],[[True,False,['botrue','annfalse']],True])
    ev("()=>{g.questDone('cap')}");pg.wait_for_timeout(600);ev("()=>{ui.press()}");pg.wait_for_timeout(600);ok('done',[ev("[G.track,G.quests.cap.done]"),ev(hud),ev(marks)],[[None,True],'Tell Ann',['ann?']])
    ev("()=>{setSystem({quest:{guide:'lost',lost:5,marks:false,count:false,rewards:false}});QG.idle=0}");ok('not lost yet',[ev(marks),ev(at)],[[],None]);ev("()=>{QG.idle=6}");ok('lost',ev(at),[15,10]);ev("()=>{G.track='hunt'}");ok('no count',ev(hud),'서브 Three')
    ev("()=>{setSystem({quest:{guide:'off'}});QG.idle=99}");ok('off',ev(at),None)
    r=ev("s=>KIT.check({...Q,quests:{...Q.quests,bad:{name:'x',steps:['a','b'],from:'nobody',to:['c:nope'],back:'zzz:bo'}}})",'');ok('checker',[x for x in r['errors']+r['warnings'] if "'bad'" in x and('points' in x or 'places' in x)].__len__(),4)
    ev("()=>{setSystem({});startGame({...Q,quests:undefined})}");pg.wait_for_timeout(300);ok('no quests',[ev(marks),ev(at),ev(hud)],[[],None,None]);b.close()
print('problems:',bad or 0)
