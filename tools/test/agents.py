# The game inside AGENTS.md passes tools/check.py, a broken one does not, and docs/IDS.md matches the engine
import t,re,subprocess,os
run=lambda *a:subprocess.run(['python3',t.ROOT+'/tools/check.py',*a],capture_output=True,text=True)
c=[x for x in re.findall(r'```js\n(.*?)```',open(t.ROOT+'/AGENTS.md').read(),re.S) if 'window.STORY = K' in x][0];f=t.ROOT+'/game/zz-test.js'
try:
    open(f,'w').write(c);r=run('zz-test.js');print('AGENTS.md game',r.returncode,r.stdout.split('\n')[0],'|',re.search('SCENES.*',r.stdout)[0])
    open(f,'w').write(c.replace("'well_stone': 1","x: 1").replace("sprite: 'farmer'","sprite: 'farmr'").replace("item: 'shield'","item: 'sheild'"));r=run('zz-test.js','--quick');print('broken game',r.returncode,[x for x in r.stdout.split('\n') if x.startswith('- ')][:3],r.stdout[:200] if r.returncode==0 else '',r.stderr[-300:])
    near=c.replace("K.gate(home.gates.south, 'road', road.gates.north)","K.gate(home.gates.south, 'cave', cave.gates.east)").replace("K.gate(road.gates.north, 'home', home.gates.south), ","");assert near!=c;open(f,'w').write(near);r=run('zz-test.js','--quick');print('town next to a cave',[x[:90] for x in r.stdout.split('\n') if 'no journey' in x])
finally:os.remove(f)
r=run();print('starter game',r.returncode,r.stdout.split('\n')[0]);made=lambda:[open(t.ROOT+f,encoding='utf8').read() for f in('/docs/IDS.md','/game/dot-rpg-kit.d.ts')];a=made();subprocess.run(['python3',t.ROOT+'/tools/ids.py'],check=True,capture_output=True);print('IDS.md and types up to date',a==made())
