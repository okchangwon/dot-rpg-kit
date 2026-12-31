/* ───────── 게임 규칙 ─────────
   화면도 소리도 없는 순수한 계산. 브라우저와 서버(server/server.js)가 이 파일을 똑같이 쓴다.
   D = { items, mons, sys, skills }, p = 플레이어 상태(G) */
function makeRules(D, rnd = Math.random) {
  const sys = () => D.sys, F = () => D.sys.formula || {};
  const R = {
    stat(p, k) { let v = p[k] || 0; for (const s in p.equip) { if (!sys().slots[s]) continue; const it = D.items[p.equip[s]]; if (it && it[k]) v += it[k]; } return v; },
    need: lv => F().exp ? F().exp(lv) : 10 + lv * lv * 6,
    damage: (atk, def, o = {}) => Math.max(1, Math.round(F().damage ? F().damage(atk, def, o) : atk - def / 2 + (rnd() - 0.5) * 2)),
    /* 플레이어 → 몬스터. power는 기술 배율(없으면 기본 공격) */
    hitMon(p, type, power) { const def = D.mons[type].stat.def; if (power) return { dmg: R.damage((R.stat(p, 'mat') + 2) * power, def, { skill: true }), crit: false }; const crit = rnd() * 100 < R.stat(p, 'crit'); return { dmg: R.damage((R.stat(p, 'atk') + 1) * (crit ? 1.8 : 1), def, { crit }), crit }; },
    hitPlayer: (p, atk) => R.damage(atk, R.stat(p, 'def'), { enemy: true }),
    addExp(p, n) { let up = 0; p.exp += n; while (p.exp >= R.need(p.lv)) { p.exp -= R.need(p.lv); p.lv++; up++; for (const k in sys().stats) p[k] = (p[k] || 0) + (sys().stats[k].grow || 0); p.hp = R.stat(p, 'maxhp'); p.mp = R.stat(p, 'maxmp'); } return up; },
    loot(type) { const m = D.mons[type], o = []; if (m.stat.gold) o.push(['gold', m.stat.gold]); for (const [id, c] of m.drops || []) if (rnd() < c) o.push([id, 1]); return o; },
    has: (p, id, n = 1) => (p.items[id] || 0) >= n,
    give(p, id, n = 1) { if (!D.items[id] || !(n > 0)) return false; p.items[id] = (p.items[id] || 0) + n; return true; },
    take(p, id, n = 1) { if (!R.has(p, id, n)) return false; p.items[id] -= n; if (!p.items[id]) { delete p.items[id]; for (const s in p.equip) if (p.equip[s] === id) delete p.equip[s]; } return true; },
    use(p, id) { const it = D.items[id], u = it && it.use; if (!u || !R.has(p, id)) return null; const H = R.stat(p, 'maxhp'), Mx = R.stat(p, 'maxmp'); if (!u.bomb && !u.maxhp && !u.maxmp && (!u.hp || p.hp >= H) && (!u.mp || p.mp >= Mx)) return { full: true }; if (u.maxhp) p.maxhp += u.maxhp; if (u.maxmp) p.maxmp += u.maxmp; p.hp = Math.min(R.stat(p, 'maxhp'), p.hp + (u.hp || 0)); p.mp = Math.min(R.stat(p, 'maxmp'), p.mp + (u.mp || 0)); R.take(p, id); return { hp: Math.min(u.hp || 0, H), mp: u.mp || 0, bomb: u.bomb || 0 }; },
    equip(p, id) { const it = D.items[id]; if (!it || !it.slot || !sys().slots[it.slot] || !R.has(p, id)) return false; if (p.equip[it.slot] === id) delete p.equip[it.slot]; else p.equip[it.slot] = id; p.hp = Math.min(p.hp, R.stat(p, 'maxhp')); p.mp = Math.min(p.mp, R.stat(p, 'maxmp')); return true; },
    qty: n => Number.isInteger(n) && n > 0 && n < 100,
    sellPrice(id) { const it = D.items[id], r = (sys().shop || {}).sellRate; return !it || !(it.price > 0) || it.kind === 'key' ? 0 : Math.max(1, Math.ceil(it.price * (r === undefined ? 0.5 : r))); },
    /* price: 그 가게만의 값. 없으면 아이템의 원래 값 */
    buy(p, id, n = 1, price) { const it = D.items[id], c = price > 0 ? price : it && it.price; if (!it || !(c > 0) || !R.qty(n) || p.gold < c * n) return false; p.gold -= c * n; return R.give(p, id, n); },
    sell(p, id, n = 1) { const c = R.sellPrice(id); if (!c || !R.qty(n) || !R.take(p, id, n)) return false; p.gold += c * n; return true; },
    cast(p, k) { const s = D.skills[k]; if (!s || !p.skills.includes(k) || p.mp < s.mp) return null; p.mp -= s.mp; let heal = 0; if (s.heal) { heal = Math.round((R.stat(p, 'mat') + 4) * s.heal); p.hp = Math.min(R.stat(p, 'maxhp'), p.hp + heal); } return { s, heal }; },
    reward(p, r) { const got = { items: {}, gold: 0, exp: 0, up: 0 }; if (!r) return got; if (r.gold) { p.gold += r.gold; got.gold = r.gold; } for (const i in r.items || {}) if (R.give(p, i, r.items[i])) got.items[i] = r.items[i]; if (r.skill && !p.skills.includes(r.skill)) { p.skills.push(r.skill); if (!p.skill) p.skill = r.skill; got.skill = r.skill; } if (r.exp) { got.exp = r.exp; got.up = R.addExp(p, r.exp); } return got; }
  };
  return R;
}
if (typeof module !== 'undefined') module.exports.makeRules = makeRules;
