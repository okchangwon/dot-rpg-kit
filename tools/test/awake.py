"""game/story.js를 처음부터 엔딩까지 봇으로 끝낸다. 지나가는 글을 모두 모아 번역이 빠진 줄과 넘치는 글을 찾는다
python3 tools/test/awake.py [ko|en] [0|1] [swordsman|mage|archer|cleric]   1은 선택지를 다르게 고른다. 싸움은 봇이 이기게 해 두었다(균형은 보지 않는다)"""
import t, sys, re
lang = sys.argv[1] if len(sys.argv) > 1 else 'en'; alt = '1' if '1' in sys.argv[2:] else '0'; job = next((a for a in sys.argv[2:] if a in ('swordsman', 'mage', 'archer', 'cleric')), 'swordsman')
BOT = r"""([alt, job]) => {
  const B = window.AWAKE = { log: [], texts: new Set(), over: [], done: false, stuck: null, ends: 0, shots: [] }, tr0 = tr; let still = 0, last = '', lastDlg = '';
  const P = () => G.flags.ph || 0, q = id => (G.quests[id] || {}).done ? 99 : (G.quests[id] || {}).step || 0, F = k => G.flags[k];
  window.P0 = P; const see = s => { s = (s || '').trim(); if (s) B.texts.add(s); };
  const fits = (e, n) => { if (e && e.offsetParent && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 3) && e.clientWidth) { const k = n + ': ' + e.textContent.trim().slice(0, 90); if (!B.over.includes(k)) B.over.push(k); } };
  const near = (id, map) => { if (G.map !== map) { g.warp(map, layoutOf(map, S0.maps[map]).entry || [3, 11], 'up'); return; } const a = actors.find(a => a.id === id && !a.hidden); if (!a) return 'no ' + id; for (let r = 14; r < 40; r += 4) for (let k = 0; k < 16; k++) { const x = a.x + Math.cos(k * 0.3927 + 1.57) * r, y = a.y + Math.sin(k * 0.3927 + 1.57) * r; if (!pass(hero, x, y)) continue; hero.x = x; hero.y = y; face(hero, a.x - x, a.y - y); const t = target(); if (t && t.a === a) return action(); } return 'cannot reach ' + id; };
  const evt = (id, map) => { if (G.map !== map) { g.warp(map, layoutOf(map, S0.maps[map]).entry, 'up'); return; } const i = S0.maps[map].events.findIndex(e => e.id === id), e = S0.maps[map].events[i]; if (!ok(e.when)) return 'not now ' + id; if (e.rect) { hero.x = (e.rect[0] + e.rect[2] / 2) * 16; hero.y = (e.rect[1] + e.rect[3] / 2) * 16; return; } for (let r = 0; r < (e.r || 1.6) * 16; r += 4) for (let k = 0; k < 16; k++) { const x = e.at[0] * 16 + Math.cos(k * 0.3927 + 1.57) * r, y = e.at[1] * 16 + Math.sin(k * 0.3927 + 1.57) * r; if (!pass(hero, x, y)) continue; hero.x = x; hero.y = y; const t = target(); if (t && t.e && Math.abs(t.e.x - e.at[0] * 16) < 1 && Math.abs(t.e.y - e.at[1] * 16) < 1) return action(); } return 'cannot reach ' + id; };
  const plan = () => { const p = P();
    if (p === 0) return evt('bed', 'flat'); if (p === 1 && !F('met')) return evt('quilt', 'village');
    if (p === 1 && !F('b_dan')) { G.flags.b_dan = 1; return near('danu', 'village'); } if (p === 1 && !F('nm')) return near('v2', 'village'); if (p === 1 && !F('shop')) return near('bori', 'village'); if (p === 1 && !F('miner')) return near('miner', 'oldroad');
    if (p === 1 && !F('yeo1')) return near('yeo', 'inn'); if (p === 1 && !F('kang1')) return near('kang', 'smith');
    if (p === 1 && q('soup') === 1) { if (G.map !== 'wood') return void g.warp('wood', layoutOf('wood', S0.maps.wood).entry, 'up'); const m = actors.find(a => a.kind === 2 && !a.dead && a.id === 'mush'); if (!m) return 'no mushrooms left'; return void hurtMon(m, 99, 1, 0); }
    if (p === 1 && q('soup') < 99) return near('yeo', 'inn'); if (p === 1 && !F('golem')) return evt('meet', 'mine'); if (p === 1 && !F('lever')) return evt('lever', 'mine'); if (p === 1 && !F('ore')) return evt('ore', 'mine'); if (p === 1 && q('sword') < 99) return near('kang', 'smith'); if (p === 1 && !F('kang_fix')) return near('kang', 'smith');
    if (p === 1) return near('mo', 'village'); if (p === 2 && !F('eun1')) return near('eun', 'bridge'); if (p === 2) return near('do', 'bridge'); if (p === 3 && !F('hall1')) return evt('greet', 'hall'); if (p === 3) return evt('boss', 'throne');
    if (p === 4 && !F('b_v2')) { G.flags.b_v2 = 1; return near('v2', 'village'); } if (p === 4) return evt('teatime', 'throne');
    if (p === 5) return !F('p_yeo') ? near('yeo', 'inn') : !F('p_kang') ? near('kang', 'smith') : !F('p_eun') ? near('eun', 'bridge') : near('mo', 'village');
    if (p === 8) return evt('crystal', 'throne');
    if (p === 10 && !B.tour) { B.tour = [['king', 'village'], ['v2', 'village'], ['han', 'village'], ['bori', 'village'], ['yeo', 'inn'], ['kang', 'smith'], ['miner', 'oldroad'], ['do', 'bridge'], ['eun', 'bridge']]; } if (p === 10 && B.tour.length) { const [id, map] = B.tour[0]; if (G.map === map) B.tour.shift(); return near(id, map); }
    if (p === 10) return near('mo', 'village'); if (p === 11) { B.done = true; } };
  const pick = L => { const p = P(), id = B.who; if (p === 5) { const k = L.length === 3 ? { yeo: 1, kang: 0, eun: 1, mo: 2 }[!F('p_yeo') ? 'yeo' : !F('p_kang') ? 'kang' : !F('p_eun') ? 'eun' : 'mo'] : 0; if (!B['w' + k + p + G.map] && L.length === 3) { B['w' + k + p + G.map] = 1; return (k + 1 + +alt) % 3; } return k; } if (p === 8) { if (!F('wait')) return 1; return 0; } return Math.min(+alt, L.length - 1); };
  const tick = () => {
    if (B.done || B.stuck) return; const k = [G.map, P(), ev.busy, dlg.on && dlg.lines[dlg.i], JSON.stringify(G.flags).length, actors.length].join(); if (k !== last) { last = k; still = 0; } if (++still > 2500) { B.stuck = `ph ${P()} @${G.map} ${hero.x / 16 | 0},${hero.y / 16 | 0} busy ${ev.busy} ${B.why || ''} ${JSON.stringify(G.flags)}`; return; }
    for (const id of ['place', 'qnow', 'toast', 'actL', 'extra', 'ttl', 'end', 'goti', 'gotn', 'gotd']) { const e = $(id); if (e && !e.hidden) see(e.innerText); } for (const a of actors) if (a.name) see(a.name); fits($('qnow'), 'quest');
    if (!$('end').hidden) { const b = $('end').querySelector('button'); if (!B.ended) { B.ended = 1; B.ends++; B.log.push('end ' + $('end').innerText.replace(/\n+/g, ' / ')); } if (b) b.click(); else $('end').click(); } else B.ended = 0;
    if (!$('jobp').hidden) { const L = [...$('jobl').querySelectorAll('.job')], k = Object.keys(JOB).indexOf(job); L.forEach((b, i) => { $('jobl').querySelectorAll('.job')[i].click(); see($('jobp').innerText); fits($('jobgo'), 'job'); for (const e of $('jobp').querySelectorAll('.job b,.jsk small')) fits(e, 'job'); }); if (P() >= 10) return $('jobl').querySelectorAll('.job')[(k + 1) % L.length].click(), $('jobgo').click(); $('jobl').querySelectorAll('.job')[k].click(); return $('jobgo').click(); }
    if (!$('choices').hidden) { const c = [...$('choices').children]; c.forEach(x => { see(x.textContent); fits(x, 'choice'); }); see($('dtext').textContent); return c[pick(c)].click(); }
    if (!$('shopp').hidden) { see($('shopp').innerText); return ui.shopClose(); } if (dlg.on) { if (dlg.n < dlg.lines[dlg.i].length) ui.press(); else { see($('dname').textContent); see($('dtext').textContent); fits($('dtext'), 'dialogue'); fits($('dlg'), 'box'); ui.press(); } return; } if (ui.gotRes) { see($('got').innerText); return ui.press(); }
    G.hp = G.maxhp; hero.inv = 1; for (let i = 0; i < 4; i++) update(0.033);
    const m = actors.find(a => a.kind === 2 && !a.dead && !a.src); if (m && G.flags && ev.depth + 1) hurtMon(m, Math.max(12, m.max / 6), 1, 0);
    if (ev.busy || ev.tasks.length || ev.fade > 0) return; if (still % 12 === 0) { const r = plan(); if (typeof r === 'string') B.why = r; if (B.p !== P()) { B.p = P(); B.log.push('ph ' + B.p + ' @' + G.map + ' ' + [G.job, 'lv' + G.lv, G.equip.weapon, G.skills.join('/')].join(' ')); } }
  };
  ui.abort(); ev.busy = 0; $('cont').hidden = true; const s = window.__s; useWords(s); setLang(document.documentElement.dataset.l); startGame(s); B.timer = setInterval(() => { try { tick(); } catch (e) { B.stuck = 'error ' + e.stack; } }, 10);
}"""
with t.sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(locale='en-US' if lang == 'en' else 'ko-KR', viewport={'width': 360, 'height': 700}); pg = c.new_page(); pg.on('pageerror', lambda e: print('ERR', e, (e.stack or '')[:500])); pg.on('console', lambda m: m.type == 'error' and print('CON', m.text[:400]))
    pg.goto('file://' + t.ROOT + '/kit.html'); pg.wait_for_timeout(2500); pg.add_script_tag(path=t.ROOT + '/game/story.js'); pg.evaluate("l=>{document.documentElement.dataset.l=l;window.__s=window.STORY(KIT)}", lang); pg.evaluate('a=>(' + BOT + ')(a)', [alt, job])
    for i in range(2400):
        pg.wait_for_timeout(250)
        if i % 40 == 0 and 'v' in sys.argv: print(pg.evaluate("[P0(),G.map,ev.busy,AWAKE.why,AWAKE.log.at(-1),dlg.on&&dlg.lines[dlg.i],!!ui.titleRes,ev.fade]"), flush=True)
        if pg.evaluate('!!(AWAKE.done||AWAKE.stuck)'): break
    r = pg.evaluate("({done:AWAKE.done,stuck:AWAKE.stuck,log:AWAKE.log,texts:[...AWAKE.texts],over:AWAKE.over})"); print(' > '.join(r['log'])); left = [x for x in r['texts'] if re.search('[가-힣]', x)] if lang == 'en' else []
    print('reached the ending', r['done'], 'texts', len(r['texts'])); print('stuck', r['stuck']) if not r['done'] else None
    print('not translated, problems:', len(left)); [print('  ', x[:200]) for x in left]; print('too long, problems:', len(r['over'])); [print('  ', x) for x in r['over']]; pg.screenshot(path='shot/awake.png'); b.close()
    sys.exit(0 if r['done'] and not left and not r['over'] else 1)
