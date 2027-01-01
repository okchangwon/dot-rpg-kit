"""곁 퀘스트 18개를 하나씩: 알맞은 장면으로 건너뛰고, 사람과 물건을 차례로 찾아가 끝나는지 본다"""
import t, shutil, tempfile, json
from playwright.sync_api import sync_playwright
Q=[('dice','c1_wood',[('ashwall','노름판의 하겐')]),('ring','c1_knife',[('greyvale','대장장이 도른')]),('roster','c1_sheep',[('greyvale','동생 리아'),('willow','산파')]),
('script','c2_viola',[('riberna','극단 단장'),('glass','대본 쓴 노인')]),('niko','c2_eve',[('riberna|wharf','니코')]),('cook','c2_end',[('riberna','여관 주인'),('glass','유리장이'),('glass','등대지기'),('wharf','#spice'),('riberna','여관 주인')]),
('sausage','c3_part',[('stairs','식당 주인'),('stairs','고아원 원장'),('stairs','고아원 원장')]),('sons','c3_part',[('stairs|vespera','늙은 순례자')]),('candle','c3_part',[('vespera|stairs','초 파는 수녀'),('vineyard','#graves')]),
('fake','c4_sundial',[('zahar','양탄자 상인')]),('song','c4_kasim',[('blacktent','천막 할멈'),('saltwell','#sg1'),('ruins','#sg3'),('ruingate','유수프'),('blacktent','천막 할멈')]),('well','c4_names',[('saltwell','우물지기 노파'),('saltwell','#wellin')]),
('map','c5_bastien_dead',[('roen','학생'),('roen','지도 가게 주인'),('roen','학교 선생'),('roen','학생')]),('bread','c5_grain',[('roen','빵 배급원')]),('doors','c5_grain',[('ferry','나루 여관 주인'),('millneck','감시 병사'),('millneck','늙은 사공'),('ferry','나루 여관 주인')]),
('holes','f_eve',[('camp','벤')]),('play6','f_eve',[('camp','극단 단장')]),('frost','f_knot',[('frostvale','#dragon')])]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':300,'height':500}); pg.on('pageerror',lambda e:print('ERR',e,(e.stack or '')[:500]))
    d=tempfile.mkdtemp(); shutil.copytree(t.ROOT+'/game',d+'/g'); k=open(d+'/g/dot-rpg-kit.js').read(); i=k.rindex('})();'); open(d+'/g/dot-rpg-kit.js','w').write(k[:i]+'''
window.SQ = async (q, at, list) => { const wait = ms => new Promise(r => setTimeout(r, ms)), out = [], S = S0.steps; ui.abort(); ui.closeAll(); ev.busy = 0; ev.depth = 0; ev.tasks.length = 0; ev.fade = 0; playing = true; G = newState(); Object.assign(G, { maxhp: 9999, hp: 9999, maxmp: 999, mp: 999, gold: 999, lv: 20 }); G.flags.m = S.findIndex(s => s.id === at); G.items.old_ring = 1; G.items.meat = 3; if (q === 'play6') G.flags.q_script = 2;
  for (const [maps, who] of list) { const cand = maps.split('|').flatMap(m => [m, ...S0.maps[m].exits.map(e => e.to).filter(x => /_in$/.test(x))]).filter(m => who[0] === '#' ? (S0.maps[m].events || []).some(e => e.id === who.slice(1)) : (S0.maps[m].npcs || []).some(n => n.name === who && ok(n.when))); if (!cand.length) { out.push('없음 ' + who + ' @' + maps); continue; } const m = cand[0], D = who[0] === '#' ? S0.maps[m].events.find(e => e.id === who.slice(1)) : S0.maps[m].npcs.find(n => n.name === who && ok(n.when)); loadMap(m, D.at || [5, 5], 'down'); await wait(60);
    const marked = !D.mark ? 'x' : (D.mark === true || D.mark(g)) ? '!' : '-'; for (const e of evs) e.inside = true; let over = false; run(who[0] === '#' ? D.run : D.talk).then(() => over = true); const t0 = performance.now(); let n = 0; while (!over && performance.now() - t0 < 25000) { await wait(25); for (let i = 0; i < 3; i++) update(0.033); G.hp = 9999; if (!$('choices').hidden) $('choices').children[0].click(); else if (!$('shopp').hidden) ui.shopClose(); else ui.press(); if (++n % 4 === 0) for (const x of actors.slice()) if (x.kind === 2 && !x.dead && !x.src) hurtMon(x, 99999, 1, 0); } out.push(who + marked + (over ? '' : ' 멈춤')); }
  return [q, !!(G.quests[q] || {}).done, out.join(' > ')]; };
'''+k[i:]); pg.goto('file://'+d+'/g/index.html'); pg.wait_for_timeout(3000); bad=0
    for q,at,l in Q:
        r=pg.evaluate("([a,b,c])=>SQ(a,b,c)",[q,at,l]); bad+=not r[1]; print('OK ' if r[1] else 'NO ',r[0],r[2])
    print('곁 퀘스트',len(Q)-bad,'/',len(Q)); b.close()
