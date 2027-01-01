# game/dot-rpg-kit.d.ts has every command, the stories in the kit fit it, and mistakes are caught. Needs TypeScript: npm install -g typescript
import t,re,os,shutil,subprocess,tempfile,json
tsc=shutil.which('tsc') or t.sys.exit('Install TypeScript first: npm install -g typescript')
T=open(t.ROOT+'/game/dot-rpg-kit.d.ts',encoding='utf8').read()
def block(n):i=T.index('interface '+n+' {');return T[i:T.index('\n}\n',i)]
with t.sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();pg.goto('file://'+t.ROOT+'/game/index.html');pg.wait_for_timeout(2000)
    for n,e in(('Game','KIT.g'),('Kit','KIT')):
        k=pg.evaluate(f'Object.keys({e})');no=[x for x in k if not re.search(r'(?:^|[\s;{])(?:readonly )?'+re.escape(x)+r'\??[:(]',block(n))];print(n,len(k)>40,'not in types.d.ts:',no,'problems',len(no))
    b.close()
D=tempfile.mkdtemp();A=re.search(r'```js\n(/\*\* @returns.*?)```',open(t.ROOT+'/AGENTS.md',encoding='utf8').read(),re.S)[1]
for f in('jsconfig.json','dot-rpg-kit.d.ts','story.js','story-sample.js'):shutil.copy(t.ROOT+'/game/'+f,D)
def check(n,js=None):
    if js:open(f'{D}/{n}','w',encoding='utf8').write(js)
    json.dump({'extends':'./jsconfig.json','include':[],'files':[n,'dot-rpg-kit.d.ts']},open(D+'/ts.json','w'));r=subprocess.run([tsc,'-p',D+'/ts.json','--allowJs'],capture_output=True,text=True,cwd=D);return[x for x in r.stdout.split('\n') if 'error' in x]
for n,js in(('story.js',None),('story-sample.js',None),('story-agents.js',A)):e=check(n,js);print(n,'problems',len(e),e[:4])
for name,a,z in(('command','g.quest(','g.qest('),('field','talk: async','tlak: async'),('generator','K.autoTown(','K.autoTwon('),('type',"g.quest('well', 2)","g.quest('well', '2')")):
    assert a in A;print('misspelled',name,'caught',bool(check('story-bad.js',A.replace(a,z,1))))
shutil.rmtree(D)
