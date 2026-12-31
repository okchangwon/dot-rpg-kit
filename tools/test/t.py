import os
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
os.chdir(os.path.dirname(os.path.abspath(__file__)));os.makedirs('shot',exist_ok=True)
import sys
from playwright.sync_api import sync_playwright
def open_(p,dpr=2,w=360,h=760):
    b=p.chromium.launch();c=b.new_context(locale='ko-KR',viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True,is_mobile=True)
    pg=c.new_page();pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500]));pg.on('console',lambda m:m.type in('error',) and print('CON',m.text[:500]))
    pg.goto('file://'+ROOT+'/kit.html');pg.wait_for_timeout(2500);return b,c,pg
def sheet(names,out):
    from PIL import Image
    ims=[Image.open(f'shot/{n}.png').convert('RGB').resize((540,1140)) for n in names];o=Image.new('RGB',(540*len(ims),1140))
    for i,x in enumerate(ims):o.paste(x,(i*540,0))
    o.save('shot/'+out)
if __name__=='__main__':
    with sync_playwright() as p:
        b,c,pg=open_(p);names=[]
        for a in sys.argv[2:]:
            n,js=a.split('=',1);r=pg.evaluate('()=>{'+js+'}')
            if r is not None:print(n,r)
            pg.wait_for_timeout(1000);pg.screenshot(path=f'shot/{n}.png');names.append(n)
        b.close();sheet(names,sys.argv[1])
