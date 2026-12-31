/* ───────── 저장 ─────────
   STORY.system.save = {
     slots: 3, auto: true, every: 0(분), export: true, version: 1,
     allow: g => true|'안내 문구', migrate: (옛 상태, 옛 버전) => 새 상태,
     store: 'browser' | 'cloud' | { load(key), save(key, 글자), remove(key) }   // 직접 만든 저장소. Promise도 된다
   } */
const STORES = {
  browser: { load: k => localStorage.getItem('lantern-kit:' + k), save: (k, v) => localStorage.setItem('lantern-kit:' + k, v), remove: k => localStorage.removeItem('lantern-kit:' + k) },
  cloud: { // 아티팩트의 개인 저장 공간: 같은 계정이면 다른 기기에서도 이어진다
    async at() { if (!this.p) this.p = (async () => { if (!window.claude || !claude.use) throw new Error('여기서는 클라우드 저장을 쓸 수 없어요'); const lim = p => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('클라우드가 응답하지 않아요')), 10000))]), db = await lim(claude.use('db')), user = await lim(claude.use('user')), id = user && await user.id(); if (!db || !id) throw new Error('로그인한 화면에서만 클라우드 저장을 쓸 수 있어요'); return { db, id }; })().catch(e => { this.p = null; throw e; }); return this.p; },
    path: (id, k) => `data/users/${id}/${k.replace(/[^a-zA-Z0-9_-]/g, '_')}`,
    async load(k) { const { db, id } = await this.at(), s = await db.doc(this.path(id, k)).get(); if (!s.exists && s.metadata && s.metadata.fromCache) throw new Error('클라우드에 연결되지 않았어요'); return s.exists ? s.data().v : null; }, async save(k, v) { const { db, id } = await this.at(); await db.doc(this.path(id, k)).set({ v }); }, async remove(k) { const { db, id } = await this.at(); await db.doc(this.path(id, k)).delete(); }
  }
};
const b64 = { enc: s => { const u = new TextEncoder().encode(s); let o = ''; for (const c of u) o += String.fromCharCode(c); return btoa(o); }, dec: s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s+/g, '')), c => c.charCodeAt(0))) };
const SAVE = {
  cfg: () => SYS.save, store: () => typeof SYS.save.store === 'object' ? SYS.save.store : STORES[SYS.save.store] || STORES.browser, key: s => `${S0.id || S0.title || 'game'}:${s}`, last: 0, slot: 1,
  slots: () => [...(SYS.save.auto || SYS.save.every ? ['auto'] : []), ...Array.from({ length: SYS.save.slots }, (_, i) => i + 1)], label: s => s === 'auto' ? '자동 저장' : `${s}번 칸`,
  wrap: () => ({ v: SYS.save.version || 1, t: Date.now(), name: G.name, lv: G.lv, map: (S0.maps[G.map] || {}).name || (MAPS[G.map] || {}).name || G.map, sec: Math.round(G.sec || 0), g: packState() }),
  open(text) { if (!text) return null; let o = JSON.parse(text); if (!o.g) o = { v: 0, t: 0, name: o.name, lv: o.lv, map: (S0.maps[o.map] || {}).name || (MAPS[o.map] || {}).name || o.map, sec: 0, g: o }; const v = SYS.save.version || 1; if (o.v !== v && SYS.save.migrate) o.g = SYS.save.migrate(o.g, o.v); if (!S0.maps[o.g.map]) { o.g.map = S0.start.map; [o.g.x, o.g.y] = S0.start.at; } return o; },
  async read(s) { try { let t = await SAVE.store().load(SAVE.key(s)); if (!t && s === 1 && SAVE.store() === STORES.browser) t = localStorage.getItem('lantern-kit:' + (S0.id || S0.title || 'game')); return SAVE.open(t); } catch (e) { if (!/browser/.test(SYS.save.store)) ui.toast(String(e.message || e)); return null; } },
  async list() { return Promise.all(SAVE.slots().map(async s => ({ slot: s, d: await SAVE.read(s) }))); }, async newest() { let b = null; for (const { d, slot } of await SAVE.list()) if (d && (!b || d.t > b.t)) { b = d; b.slot = slot; } return b; },
  allowed() { if (testMode) return '시험 플레이는 저장하지 않아요'; if (NET.mode === 'server') return '서버가 알아서 저장하고 있어요'; const r = SYS.save.allow ? SYS.save.allow(g) : true; return r === true ? true : r || '여기서는 저장할 수 없어요'; },
  async write(s, quiet, force) { const a = testMode || NET.mode === 'server' || !force && s !== 'auto' ? SAVE.allowed() : true; if (a !== true) { if (!quiet) ui.toast(a); return false; } try { await SAVE.store().save(SAVE.key(s), JSON.stringify(SAVE.wrap())); if (!quiet) { sfx('save'); ui.toast(`${SAVE.label(s)}에 저장했어요`); } return true; } catch (e) { if (!quiet) ui.toast('저장하지 못했어요: ' + (e.message || e)); return false; } },
  async load(s) { const d = await SAVE.read(s); if (!d) return false; SAVE.slot = s === 'auto' ? SAVE.slot : s; startGame(S0, d.g); return true; }, async remove(s) { try { await SAVE.store().remove(SAVE.key(s)); if (s === 1 && SAVE.store() === STORES.browser) localStorage.removeItem('lantern-kit:' + (S0.id || S0.title || 'game')); } catch (e) { ui.toast('지우지 못했어요'); } },
  auto(why) { if (!SYS.save.auto && why !== 'time' || testMode || !G || NET.mode === 'server') return; const n = performance.now(); if (n - SAVE.last < 4000) return; SAVE.last = n; SAVE.write('auto', true); }, want: false, tick(dt) { G.sec = (G.sec || 0) + dt; if (SAVE.want && !ev.busy) { SAVE.want = false; SAVE.auto('move'); } if (SYS.save.every && performance.now() - SAVE.last > SYS.save.every * 60000 && !ev.busy) SAVE.auto('time'); },
  code: () => 'LK1.' + b64.enc(JSON.stringify(SAVE.wrap())), fromCode(t) { t = t.trim(); if (!t.startsWith('LK1.')) throw new Error('저장 코드가 아니에요'); return SAVE.open(b64.dec(t.slice(4))); }
};
