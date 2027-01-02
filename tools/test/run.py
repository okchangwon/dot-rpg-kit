"""Runs every test and says which ones failed.
python3 tools/test/run.py                 everything
python3 tools/test/run.py play shop       only these
python3 tools/test/run.py --list          what there is
python3 tools/test/run.py --record shop   writes expect/shop.txt again, after you meant to change what it prints. Read the diff before you commit it
Options: -j 2 runs two at a time, --retry 1 tries a failed test once more"""
import difflib, os, re, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); SKIP = {'t', 'run', 'skill_sheet'}
# These open ports or compare timing, so they never run next to another test
ALONE = {'bundlers', 'coop', 'job', 'save', 'platform', 'server', 'server_boss', 'server_shop', 'skills'}
a = sys.argv[1:]; opt = lambda n, d: int(a[a.index(n) + 1]) if n in a else d
jobs, retry = opt('-j', 1), opt('--retry', 0); num = {a.index(n) + 1 for n in ('-j', '--retry') if n in a}
pick = [x for i, x in enumerate(a) if not x.startswith('-') and i not in num]; every = sorted(f[:-3] for f in os.listdir(H) if f.endswith('.py') and f[:-3] not in SKIP)
if '--list' in a: print('\n'.join(every)); sys.exit()
if x := [n for n in pick if n not in every]: sys.exit('No such test: ' + ', '.join(x))
names = pick or every
def once(n, env=None):
    try: r = subprocess.run([sys.executable, '-u', n + '.py'], cwd=H, capture_output=True, text=True, timeout=420, env={**os.environ, 'PYTHONIOENCODING': 'utf8', **(env or {})}); return r.returncode, r.stdout + r.stderr
    except subprocess.TimeoutExpired as e: return 1, ((e.stdout or b'').decode('utf8', 'replace') if isinstance(e.stdout, bytes) else e.stdout or '') + '\nFAILED: took longer than 7 minutes'
def record(n):
    runs = []
    for _ in range(3):
        f = tempfile.mktemp(); code, out = once(n, {'T_RECORD': f}); runs.append(open(f, encoding='utf8').read().split('\n'))
        if code: sys.exit(f'{n} crashed, so nothing was recorded\n' + out[-2000:])
    def merge(x, y):  # keep what both runs say, * where they differ
        if x == y: return x
        p, q = (re.findall(r'-?\d+(?:\.\d+)?(?:e[+-]?\d+)?|\w+|\s+|.', s) for s in (x, y)); o = ''
        for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, p, q, autojunk=False).get_opcodes(): o += ''.join(p[i1:i2]) if tag == 'equal' else '*'
        return re.sub(r'\*(?:[\d.,\s-]*\*)+', '*', o)
    base = runs[0]
    for r in runs[1:]: base = [merge(x, y) for x, y in zip(base, r)] if len(base) == len(r) else [x for x in base if x in r]
    os.makedirs(H + '/expect', exist_ok=True); open(f'{H}/expect/{n}.txt', 'w', encoding='utf8').write('\n'.join(x for x in base if x.strip() and not re.fullmatch(r'[\s*]*', x)) + '\n'); print('recorded', n, flush=True)
if '--record' in a: [record(n) for n in names]; sys.exit()
bad = []
def go(n):
    t0 = time.time(); k = 0; code, out = once(n)
    while code and k < retry: k += 1; print(f'try {k}: {n}' + (out[out.rindex('\nFAILED'):] if '\nFAILED' in out else '\n' + out[-600:]), flush=True); code, out = once(n)
    print(f"{'FAIL' if code else 'ok  '} {n:12s} {time.time() - t0:4.0f}s{f' (try {k + 1})' if k else ''}", flush=True)
    if code: bad.append((n, out))
T = time.time(); free = [n for n in names if n not in ALONE or jobs == 1]; solo = [n for n in names if n not in free]
with ThreadPoolExecutor(jobs) as ex: list(ex.map(go, free))
for n in solo: go(n)
for n, out in bad: print(f'\n{"=" * 20} {n}\n' + out[-3500:])
print(f"\n{len(names) - len(bad)} of {len(names)} passed in {time.time() - T:.0f}s" + (': ' + ', '.join(n for n, _ in bad) + ' failed' if bad else '')); sys.exit(1 if bad else 0)
