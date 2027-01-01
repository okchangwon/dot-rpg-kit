"""Write docs/IDS.md, the list of every built-in name a story can use: python3 tools/ids.py  (needs Playwright)"""
import os
from playwright.sync_api import sync_playwright
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
JS = """() => { const n = o => (o.name$ || o.name), T = f => { const o = {}; for (const l of ['en', 'ko']) { KIT.setLang(l); o[l] = f(); } return o; };
 const names = t => T(() => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v.name])));
 return { chars: names(KIT.CHARS), mon: names(KIT.MON), item: names(KIT.ITEM), obj: names(KIT.OBJ), theme: names(KIT.THEME), tw: names(KIT.TOWN), stop: names(KIT.STOP), TW: Object.fromEntries(Object.entries(KIT.TOWN).map(([k, t]) => { const g = Object.keys(KIT.autoTown(k, 0, 0, 1, { flip: false }).gates), two = g.includes('west') && g.includes('east'); return [k, { m: t.marks, g: g.map(s => !two && (s === 'west' || s === 'east') ? 'west or east' : s).join(', ') }]; })), bgm: names(KIT.BGM), skill: names(KIT.SKILL), fx: names(KIT.FXD), emo: Object.keys(KIT.EMO), sfx: Object.keys(KIT.SFX),
 M: Object.fromEntries(Object.entries(KIT.MON).map(([k, m]) => [k, [m.stat, m.ai, (m.drops || []).map(d => d[0]), !!m.boss]])), I: Object.fromEntries(Object.entries(KIT.ITEM).map(([k, i]) => [k, { kind: i.kind, slot: i.slot, price: i.price, use: i.use, s: Object.fromEntries(['atk', 'def', 'mat', 'spd', 'crit', 'maxhp', 'maxmp'].filter(x => i[x]).map(x => [x, i[x]])) }])),
 O: Object.fromEntries(Object.entries(KIT.OBJ).map(([k, o]) => [k, o.cat])), TM: Object.fromEntries(Object.entries(KIT.THEME).map(([k, t]) => [k, t.mons || []])), S: Object.fromEntries(Object.entries(KIT.SKILL).map(([k, s]) => [k, s.mp])), TER: Object.values(KIT.TER).map(t => [t.ch, t.id, t.cat, !!t.solid || !!t.wall]) }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.goto('file://' + R + '/game/index.html'); pg.wait_for_timeout(1500); d = pg.evaluate(JS); b.close()
nm = lambda t, k: f"{d[t]['en'][k]} ({d[t]['ko'][k]})" if d[t]['en'][k] != d[t]['ko'][k] else d[t]['en'][k]
lst = lambda t, ks=None: ', '.join(f"`{k}` {nm(t, k)}" for k in (ks or d[t]['en']))
o = ['# Built-in names', '', '<!-- Made by tools/ids.py. Do not edit -->', '', 'Every id a story can use, with its English and Korean name. To see the pictures, open the **Assets** tab of `kit.html`. Names not on this list do not exist, unless you add them in `STORY.items`, `STORY.chars` or `STORY.music`.', '',
 '## Characters (`sprite`)', '', 'Any of these can be the hero or a person on a map. The name is used when you do not give one.', '', lst('chars'), '',
 '## Monsters (`type`)', '', 'From easy to hard. A level 1 hero has 30 HP and about 4 attack plus a weapon. Damage is roughly attack minus half of the defense.', '', '| id | Name | HP | Attack | Defense | Moves | Drops |', '|---|---|---|---|---|---|---|']
for k in sorted(d['M'], key=lambda k: (d['M'][k][3], d['M'][k][0]['hp'] * d['M'][k][0]['atk'])):
    s, ai, dr, boss = d['M'][k]; o.append(f"| `{k}` | {nm('mon', k)}{' **boss**' if boss else ''} | {s['hp']} | {s['atk']} | {s['def']} | {ai} | {', '.join(dr)} |")
o += ['', '## Items', '']
def eff(i): return ' '.join([f"{k}{v:+d}" for k, v in (i['use'] or {}).items() if v] if i.get('use') else [f"{k}{v:+g}" for k, v in i['s'].items()])
for t, f in (('Used once', lambda i: i['kind'] == 'use'), ('Worn', lambda i: i['kind'] == 'equip'), ('Story items, not for sale', lambda i: i['kind'] == 'key'), ('Materials', lambda i: i['kind'] not in ('use', 'equip', 'key'))):
    o += [f'**{t}**: ' + ', '.join(f"`{k}` {nm('item', k)}" + (f" {i['slot']}" if i.get('slot') else '') + (f" {eff(i)}" if eff(i) else '') + (f" {i['price']}G" if i['price'] else '') for k, i in d['I'].items() if f(i)), '']
o += ['## Map themes for `K.autoMap`', '', '| id | Name | Monsters that fit |', '|---|---|---|'] + [f"| `{k}` | {nm('theme', k)} | {', '.join(d['TM'][k])} |" for k in d['theme']['en']] + ['', '## Town kinds for `K.autoTown`', '', '| id | Name | Gates | Landmarks it picks from |', '|---|---|---|---|'] + [f"| `{k}` | {nm('tw', k)} | {n['g']} | {', '.join(f'`{m}`' for m in n['m'])} |" for k, n in d['TW'].items()] + ['', '## Stops for `K.autoRoad`', '', ', '.join(f"`{k}` {nm('stop', k)}" for k in d['stop']['en']), '', '## Objects for `layout.objects`, events and signs', '']
for c in dict.fromkeys(d['O'].values()): o += [f'**{c}**: ' + lst('obj', [k for k in d['O'] if d['O'][k] == c]), '']
o += ['## Terrain letters for `layout.grid`', '', ', '.join(f"`{ch}` {i}{' (blocks)' if s else ''}" for ch, i, c, s in d['TER'] if ch), '', '## Music', '', lst('bgm'), '', '## Skills', '', ', '.join(f"`{k}` {nm('skill', k)} {d['S'][k]} MP" for k in d['S']), '', '## Effects for `g.fx`', '', lst('fx'), '', '## Sounds for `g.sound`', '', ', '.join(f'`{k}`' for k in d['sfx']), '', '## Emotes for `g.emote`', '', ' '.join(f'`{k}`' for k in d['emo'])]
open(os.path.join(R, 'docs', 'IDS.md'), 'w', encoding='utf8', newline='\n').write('\n'.join(o) + '\n'); print('docs/IDS.md', len('\n'.join(o)))
