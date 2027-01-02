/* ───────── 게임 규칙 ─────────
   화면도 소리도 없는 순수한 계산. 브라우저와 서버(server/server.js)가 이 파일을 똑같이 쓴다.
   D = { items, mons, sys, skills, jobs }, p = 플레이어 상태(G) */
function makeRules(D, rnd = Math.random) {
  const sys = () => D.sys, F = () => D.sys.formula || {};
  const own = (o, k) => o && k && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null, ATK = { stat: 'atk', pow: 1, range: 120, speed: 210, reach: 31, rate: 1, mp: 0 };
  const R = {
    job: p => own(D.jobs, p.job),
    armsOf: it => !it ? null : it.arms || (it.slot === 'weapon' ? (it.mat || 0) > (it.atk || 0) ? 'staff' : 'sword' : null),
    /* 직업이 없으면 무엇이든 입는다. system.jobs.wear가 false면 직업이 있어도 그렇다 */
    canWear(p, it) { const j = R.job(p); if (!it || !j || (sys().jobs || {}).wear === false) return true; if (it.jobs) return it.jobs.includes(p.job); const a = R.armsOf(it); return !(a && j.arms && !j.arms.includes(a)) && !(it.heavy && j.heavy === false); },
    attack(p) { const it = D.items[p.equip && p.equip.weapon], j = R.job(p); const a = { ...ATK, ...(sys().attack || {}), ...(j && j.attack || {}), ...(it && it.attack || {}) }; if (a.push === undefined) a.push = a.shot ? 60 : 130; return a; },
    /* 기본 공격의 세기. 방어력을 빼기 전 */
    swing(p) { const a = R.attack(p); return (R.stat(p, a.stat) + 1) * a.pow; },
    /* 날아가는 기본 공격을 기술처럼 쓴다. 가까이서 베는 공격이면 null */
    basic(p) { const a = R.attack(p); return a.shot ? { basic: true, pow: 1, shot: a.shot, speed: a.speed, range: a.range, push: a.push, pierce: a.pierce, hit: a.hit || 'hit', count: a.count, fan: a.fan } : null; },
    gainMp(p) { const n = R.attack(p).mp; if (!(n > 0) || p.mp >= R.stat(p, 'maxmp')) return 0; p.mp = Math.min(R.stat(p, 'maxmp'), p.mp + n); return n; },
    grow(p, k) { const j = R.job(p), s = sys().stats[k] || {}; return j && j.grow && j.grow[k] !== undefined ? j.grow[k] : s.grow || 0; },
    /* 그 직업의 그 레벨 능력치. 직업이 없으면 hero에 적힌 값 */
    natural(p, k, hero = {}) { const j = R.job(p), s = sys().stats[k] || {}, h = { maxhp: hero.hp, maxmp: hero.mp }[k] || (hero[k] !== undefined ? hero[k] : hero.stats && hero.stats[k]), b = j ? j.base && j.base[k] : h; return (b === undefined ? s.base || 0 : b) + R.grow(p, k) * (p.lv - 1); },
    lessons(p, lv) { const j = R.job(p), L = j && j.learn && j.learn[lv]; return L ? [].concat(L).filter(k => D.skills[k]) : []; },
    learnUpTo(p) { for (let i = 1; i <= p.lv; i++) for (const k of R.lessons(p, i)) if (!p.skills.includes(k)) p.skills.push(k); if (!p.skill || !p.skills.includes(p.skill)) p.skill = p.skills[0] || null; },
    /* 직업을 바꾼다. 레벨과 물건으로 따로 올린 능력치는 그대로, 앞 직업의 기술은 잊는다(keep이면 간직한다) */
    setJob(p, id, hero, o = {}) { if (!own(D.jobs, id) || p.job === id) return false; const was = {}, ks = Object.keys(sys().stats); for (const k of ks) was[k] = (p[k] || 0) - R.natural(p, k, hero); const old = R.job(p); if (old && !o.keep) { const L = Object.values(old.learn || {}).flat(); p.skills = p.skills.filter(k => !L.includes(k)); }
      p.job = id; const j = R.job(p); for (const k of ks) p[k] = R.natural(p, k, hero) + was[k]; R.learnUpTo(p); const had = p.jobs || (p.jobs = []); if (!had.includes(id)) { had.push(id); for (const i in j.items || {}) R.give(p, i, j.items[i]); for (const s in j.equip || {}) R.give(p, j.equip[s], 1); }
      for (const s in p.equip) if (!R.canWear(p, D.items[p.equip[s]])) delete p.equip[s]; for (const s in j.equip || {}) if (!p.equip[s] && R.has(p, j.equip[s])) p.equip[s] = j.equip[s]; p.hp = R.stat(p, 'maxhp'); p.mp = R.stat(p, 'maxmp'); return true; },
    stat(p, k) { let v = p[k] || 0; for (const s in p.equip) { if (!sys().slots[s]) continue; const it = D.items[p.equip[s]]; if (it && it[k]) v += it[k] + R.plus(p, p.equip[s], k); } for (const b in p.buff || {}) { const q = D.skills[b] && D.skills[b].buff; if (!q) continue; if (q.add && q.add[k]) v += q.add[k]; if (q.mul && q.mul[k]) v = Math.round(v * (1 + q.mul[k])); } return k === 'maxhp' || k === 'maxmp' ? Math.floor(v) : v; },
    /* 강화. 같은 아이템은 강화 단계를 함께 쓴다. 가장 큰 공격력, 마력, 방어력이 한 단계에 15%(적어도 1)씩 오른다 */
    plus(p, id, k) { const n = p.plus && p.plus[id] || 0, it = D.items[id]; if (!n || !it) return 0; const m = ['atk', 'mat', 'def'].reduce((a, q) => (it[q] || 0) > (it[a] || 0) ? q : a, 'atk'); return k === m && it[m] > 0 ? n * Math.max(1, Math.round(it[m] * 0.15)) : 0; },
    pay(p, need = {}, gold = 0) { if (p.gold < gold) return false; for (const i in need) if (!R.has(p, i, need[i])) return false; p.gold -= gold; for (const i in need) R.take(p, i, need[i]); return true; },
    make: (p, r) => !!D.items[r.id] && R.pay(p, r.need, r.gold || 0) && R.give(p, r.id, r.count || 1),
    /* 다음 단계에 드는 것. 더 올릴 수 없으면 null. 표가 짧으면 마지막 줄을 되풀이한다 */
    plusCost(p, id, u = {}) { const it = D.items[id], n = p.plus && p.plus[id] || 0, at = L => Array.isArray(L) ? L[Math.min(n, L.length - 1)] : L; if (!it || !it.slot || !R.has(p, id) || !((it.atk || 0) > 0 || (it.mat || 0) > 0 || (it.def || 0) > 0) || u.only && !u.only.includes(it.slot) || n >= (u.max === undefined ? 3 : u.max)) return null; return { need: at(u.need) || {}, gold: at(u.gold) || 0, to: n + 1 }; },
    upgrade(p, id, u) { const c = R.plusCost(p, id, u); if (!c || (c.need[id] || 0) >= (p.items[id] || 0) || !R.pay(p, c.need, c.gold)) return false; (p.plus || (p.plus = {}))[id] = c.to; return true; },
    need: lv => F().exp ? F().exp(lv) : 10 + lv * lv * 6,
    damage: (atk, def, o = {}) => Math.max(1, Math.round(F().damage ? F().damage(atk, def, o) : atk - def / 2 + (rnd() - 0.5) * 2)),
    /* 그 레벨의 주인공이 대략 갖춘 힘. 능력치의 성장에 그 무렵 살 수 있는 장비를 더한 값 */
    par(lv) { const S = sys().stats, v = (k, b, g) => { const s = S[k] || {}; return (s.base === undefined ? b : s.base) + (s.grow === undefined ? g : s.grow) * (lv - 1); }, arm = 1 + lv * 1.1, mail = (lv - 1) * 0.8; return { hp: Math.max(1, v('maxhp', 30, 6)), atk: v('atk', 3, 1.5) + 1 + arm, def: v('def', 0, 0.5) + mail, arm, mail }; },
    /* 몬스터의 본래 레벨: 공격력과 HP가 어울리는 레벨의 가운데. stat.lv를 적으면 그 값 */
    monLv(mon) { const s = mon.stat; if (s.lv) return s.lv; if (mon.keep) return 1; let a = 1, h = 1; while (a < 99 && R.par(a).hp / Math.max(1, s.atk - R.par(a).def / 2) < (mon.boss ? 5 : 6)) a++; while (h < 99 && s.hp / Math.max(1, R.par(h).atk - s.def / 2) > (mon.boss ? 15 : 2.5)) h++; return Math.max(1, Math.round((a + h) / 2)); },
    /* lv를 적은 몬스터. 본래 레벨에서 싸우던 느낌(때리는 횟수, 맞는 횟수)을 그 레벨에서도 지킨다. 빠르기와 떨어뜨리는 물건은 그대로 */
    atLevel(mon, lv) { lv = Math.min(999, Math.round(lv)); const n = lv > 0 ? R.monLv(mon) : 0; if (!(lv > 0) || lv === n || mon.keep) return mon; const s = mon.stat, A = R.par(n), B = R.par(lv), k = B.atk / A.atk, up = (v, m, q = 1) => v > 0 ? Math.max(q, Math.round(v * m)) : v || 0; return { ...mon, stat: { ...s, lv, hp: up(s.hp, k), def: up(s.def, k, 0), atk: s.atk > 0 ? Math.max(1, Math.round(Math.max(1, s.atk - A.def / 2) * B.hp / A.hp + B.def / 2)) : 0, exp: up(s.exp, Math.pow(R.need(lv) / R.need(n), 0.8)), gold: up(s.gold, k) } }; },
    /* 플레이어 → 몬스터(이름 또는 레벨을 맞춘 몬스터). power는 기술 배율(없으면 기본 공격) */
    hitMon(p, type, power, phys) { const def = (D.mons[type] || type).stat.def; if (power) return { dmg: R.damage((phys ? R.stat(p, 'atk') + 1 : R.stat(p, 'mat') + 2) * power, def, { skill: true }), crit: false }; const crit = rnd() * 100 < R.stat(p, 'crit'); return { dmg: R.damage(R.swing(p) * (crit ? 1.8 : 1), def, { crit }), crit }; },
    /* 보호막이 있으면 먼저 깎인다. 다 막으면 0 */
    hitPlayer(p, atk) { let d = R.damage(atk, R.stat(p, 'def'), { enemy: true }); for (const k in p.buff || {}) { const b = p.buff[k]; if (!(b.guard > 0)) continue; const c = Math.min(b.guard, d); b.guard -= c; d -= c; if (b.guard <= 0) delete p.buff[k]; } return d; },
    addExp(p, n) { let up = 0; p.exp += n; while (p.exp >= R.need(p.lv)) { p.exp -= R.need(p.lv); p.lv++; up++; for (const k in sys().stats) p[k] = (p[k] || 0) + R.grow(p, k); for (const k of R.lessons(p, p.lv)) if (!p.skills.includes(k)) { p.skills.push(k); if (!p.skill) p.skill = k; } p.hp = R.stat(p, 'maxhp'); p.mp = R.stat(p, 'maxmp'); } return up; },
    loot(type) { const m = D.mons[type] || type, o = []; if (m.stat.gold) o.push(['gold', m.stat.gold]); for (const [id, c] of m.drops || []) if (rnd() < c) o.push([id, 1]); return o; },
    has: (p, id, n = 1) => (p.items[id] || 0) >= n,
    give(p, id, n = 1) { if (!D.items[id] || !(n > 0)) return false; p.items[id] = (p.items[id] || 0) + n; return true; },
    take(p, id, n = 1) { if (!R.has(p, id, n)) return false; p.items[id] -= n; if (!p.items[id]) { delete p.items[id]; if (p.plus) delete p.plus[id]; for (const s in p.equip) if (p.equip[s] === id) delete p.equip[s]; } return true; },
    use(p, id) { const it = D.items[id], u = it && it.use; if (!u || !R.has(p, id)) return null; const H = R.stat(p, 'maxhp'), Mx = R.stat(p, 'maxmp'); if (!u.bomb && !u.maxhp && !u.maxmp && (!u.hp || p.hp >= H) && (!u.mp || p.mp >= Mx)) return { full: true }; if (u.maxhp) p.maxhp += u.maxhp; if (u.maxmp) p.maxmp += u.maxmp; p.hp = Math.min(R.stat(p, 'maxhp'), p.hp + (u.hp || 0)); p.mp = Math.min(R.stat(p, 'maxmp'), p.mp + (u.mp || 0)); R.take(p, id); return { hp: Math.min(u.hp || 0, H), mp: u.mp || 0, bomb: u.bomb || 0 }; },
    equip(p, id) { const it = D.items[id]; if (!it || !it.slot || !sys().slots[it.slot] || !R.has(p, id)) return false; if (p.equip[it.slot] !== id && !R.canWear(p, it)) return false; if (p.equip[it.slot] === id) delete p.equip[it.slot]; else p.equip[it.slot] = id; p.hp = Math.min(p.hp, R.stat(p, 'maxhp')); p.mp = Math.min(p.mp, R.stat(p, 'maxmp')); return true; },
    qty: n => Number.isInteger(n) && n > 0 && n < 100,
    sellPrice(id) { const it = D.items[id], r = (sys().shop || {}).sellRate; return !it || !(it.price > 0) || it.kind === 'key' ? 0 : Math.max(1, Math.ceil(it.price * (r === undefined ? 0.5 : r))); },
    /* price: 그 가게만의 값. 없으면 아이템의 원래 값 */
    buy(p, id, n = 1, price) { const it = D.items[id], c = price > 0 ? price : it && it.price; if (!it || !(c > 0) || !R.qty(n) || p.gold < c * n) return false; p.gold -= c * n; return R.give(p, id, n); },
    sell(p, id, n = 1) { const c = R.sellPrice(id); if (!c || !R.qty(n) || !R.take(p, id, n)) return false; p.gold += c * n; return true; },
    /* system.needWeapon이면 검술은 검, 활은 활을 들어야 하고 무투는 빈손이어야 한다. 아이템의 arms: 'sword' 'bow' 'fist' 'staff' */
    lacks(p, s) { const k = s.kind; if (!sys().needWeapon || !['sword', 'fist', 'bow'].includes(k)) return null; const it = D.items[p.equip && p.equip.weapon], a = R.armsOf(it) || 'fist'; return a === k ? null : k; },
    cast(p, k) { const s = D.skills[k]; if (!s || !p.skills.includes(k) || p.mp < s.mp || !p.practice && R.lacks(p, s)) return null; p.mp -= s.mp; const mat = R.stat(p, 'mat') + 4; return { s, mat, heal: R.bless(p, k, mat) }; },
    /* 회복과 강화. mat은 쓴 사람의 마력이라 동료에게도 같은 힘으로 걸린다 */
    bless(p, k, mat) { const s = D.skills[k], q = s.buff; let heal = 0; if (s.heal) { heal = Math.round(mat * s.heal); p.hp = Math.min(R.stat(p, 'maxhp'), p.hp + heal); } if (q) { const b = { t: q.time, age: 0 }; if (q.regen) { b.regen = Math.max(1, Math.round(mat * q.regen)); b.a = 0; } if (q.guard) b.guard = Math.round(mat * q.guard); (p.buff || (p.buff = {}))[k] = b; } return heal; },
    /* 받아치기를 준비하고 있었으면 그 기술의 이름. 한 번 쓰면 끝난다 */
    counter(p) { for (const k in p.buff || {}) { const q = D.skills[k] && D.skills[k].buff; if (q && q.counter) { delete p.buff[k]; return k; } } return null; },
    firm(p) { return Object.keys(p.buff || {}).some(k => D.skills[k] && D.skills[k].buff && D.skills[k].buff.firm); },
    /* 시간이 지나면 돌아오는 HP와 끝난 강화. look이면 세기만 한다 */
    buffs(p, dt, look) { let heal = 0; const end = []; for (const k in p.buff || {}) { const b = p.buff[k]; b.t -= dt; b.age += dt; if (b.regen && (b.a += dt) >= 1) { b.a -= 1; heal += b.regen; } if (b.t <= 0) { delete p.buff[k]; end.push(k); } } if (heal && !look) p.hp = Math.min(R.stat(p, 'maxhp'), p.hp + heal); return { heal, end }; },
    reward(p, r) { const got = { items: {}, gold: 0, exp: 0, up: 0 }; if (!r) return got; if (r.gold) { p.gold += r.gold; got.gold = r.gold; } for (const i in r.items || {}) if (R.give(p, i, r.items[i])) got.items[i] = r.items[i]; if (r.skill && !p.skills.includes(r.skill)) { p.skills.push(r.skill); if (!p.skill) p.skill = r.skill; got.skill = r.skill; } if (r.exp) { got.exp = r.exp; got.up = R.addExp(p, r.exp); } return got; }
  };
  return R;
}
if (typeof module !== 'undefined') module.exports.makeRules = makeRules;
