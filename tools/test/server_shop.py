# 서버 방식의 상점: 여러 개 사고팔기, 이상한 개수, 가게 값
import t,subprocess,time,json,os,hashlib,shutil
from playwright.sync_api import sync_playwright
K=t.ROOT+'/examples/server/';D='/tmp/lkshop';shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
w=json.load(open(K+'world-sample.json'));w['online']['shops'][0]['items'].append({'id':'elixir','price':7});json.dump(w,open(D+'/w.json','w'))
T='c'*48;g=dict(maxhp=30,maxmp=20,atk=3,mat=3,**{'def':0},spd=0,crit=0,hp=30,mp=20,lv=1,exp=0,gold=300,items={'mushroom':5,'key_iron':1},equip={},skills=[],skill=None,name='x',sprite='hero')
json.dump(dict(v=1,g=g,x=6.3*16,y=7*16,map='shop_in',done={},opened={},kills={},story=dict(flags={},quests={},opened={})),open(D+'/'+hashlib.sha256(T.encode()).hexdigest()+'.json','w'))
s=subprocess.Popen(['node',K+'server.js','--sample'],env={**os.environ,'DATA':D,'WORLD':D+'/w.json','PORT':'8093'});time.sleep(1.2)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(locale='ko-KR',viewport={'width':360,'height':640},device_scale_factor=2,has_touch=True);pg=c.new_page();pg.on('pageerror',lambda e:print('ERR',e));pg.goto('http://127.0.0.1:8093/');pg.evaluate("t=>localStorage.setItem('dot-rpg-kit:token:ws://127.0.0.1:8093',t)",T);pg.wait_for_timeout(2500);pg.evaluate("()=>KIT.NET.connect('ws://127.0.0.1:8093','손님')");pg.wait_for_timeout(500)
    raw=lambda o:pg.evaluate("o=>KIT.NET.req(o).then(()=>'허용',e=>'거부: '+e.message)",o)
    for n in (-3,1.5,'2',0,1000,None):print('buy n =',n,raw({'t':'buy','id':'potion','n':n}))
    print('shop price',raw({'t':'buy','id':'elixir','n':2}),pg.evaluate("[KIT.g.state.gold,KIT.g.state.items.elixir]"),'(286, 2)');print('key',raw({'t':'sell','id':'key_iron','n':1}));print('too many',raw({'t':'sell','id':'mushroom','n':6}))
    pg.evaluate("()=>{KIT.g.shop(['potion','sword'],{line:'어서 오세요!'})}");pg.wait_for_timeout(300);pg.locator('#shopl [data-id=sword]').tap();pg.locator('#shopb .do').tap();pg.wait_for_timeout(400);pg.screenshot(path='shot/shs.png');pg.locator('.wear').tap();pg.wait_for_timeout(400);print('ui buy and wear',pg.evaluate("[KIT.g.state.gold,KIT.g.state.equip.weapon]"),'(206, sword)')
    pg.locator('#shopt button').nth(1).tap();pg.locator('#shopl [data-id=mushroom]').tap();pg.locator('.step button').nth(2).tap();pg.locator('#shopb .do').tap();pg.wait_for_timeout(400);print('ui sell 5',pg.evaluate("[KIT.g.state.gold,KIT.g.state.items.mushroom||0]"),'(221, 0)');b.close()
finally:s.terminate()
