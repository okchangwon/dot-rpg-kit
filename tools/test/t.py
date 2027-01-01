"""Shared by every test. Importing it makes a test fail properly:
- a line that starts with ERR, CON, HANG or BAD, or a count of problems above zero, is a failure
- what the test prints is compared with expect/<name>.txt. In that file * stands for anything that changes from run to run
- the exit code is 1 when something failed, so run.py and GitHub can tell"""
import atexit, builtins, fnmatch, os, re, sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
HERE=os.path.dirname(os.path.abspath(__file__));os.chdir(HERE);os.makedirs('shot',exist_ok=True)
NAME=os.path.splitext(os.path.basename(sys.argv[0]))[0];LINES=[];_print=builtins.print;_crash=[]
def _say(*a,sep=' ',end='\n',file=None,**k):
    _print(*a,sep=sep,end=end,file=file,**k)
    if file in(None,sys.stdout):LINES.extend((str(sep if sep is not None else ' ').join(map(str,a))).split('\n'))
builtins.print=_say
_hook=sys.excepthook
def _oops(*a):_crash.append(1);_hook(*a)
sys.excepthook=_oops
def missing(want,got):
    """Expected lines that never came, in order"""
    out=[];i=0
    for w in want:
        pat=re.compile(re.escape(w).replace(r'\*','.*')+r'\Z')
        for j in range(i,len(got)):
            if pat.match(got[j].rstrip()):i=j+1;break
        else:out.append(w)
    return out
def _end():
    sys.stdout.flush();rec=os.environ.get('T_RECORD')
    if rec:open(rec,'w',encoding='utf8').write('\n'.join(x.rstrip() for x in LINES))
    bad=[x for x in LINES if re.match(r'\s*(ERR|CON|HANG|BAD)\b',x) or re.search(r'(?:^|[\s,])(?:problems|문제):? +([1-9]\d*)\b',x)]
    f=os.path.join(HERE,'expect',NAME+'.txt');plain=len(sys.argv)==1
    if not rec and plain and not _crash and os.path.exists(f):
        want=[x for x in open(f,encoding='utf8').read().split('\n') if x.strip()];bad+=['expected but missing: '+x for x in missing(want,LINES)]
    if bad and not rec:
        _print('\nFAILED '+NAME);[_print('  '+x[:400]) for x in bad[:20]];sys.stdout.flush();os._exit(1)
atexit.register(_end)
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
