/* ───────── 저장 ─────────
   STORY.system.save = {
     mode: 'manual' 플레이어가 칸에 저장 | 'auto' 칸 + 맵 이동·퀘스트 완료 때 자동 | 'live' 하는 대로 계속 저장, 칸 없음 | 'none' 저장 안 함
     slots: 3, every: 0(분, auto에서), liveSec: 0(초, 0이면 저장소에 맞춰), export: true, version: 1,
     allow: g => true|'안내 문구'      // 메뉴에서 칸에 저장할 수 있는 조건
     pack: 상태 => 상태                // 저장하기 직전에 빼거나 더하기
     migrate: (옛 상태, 옛 버전) => 새 상태,
     store: 'auto'(실행 환경이 정한 곳) | 'browser' | 'cloud' | { load(key), save(key, 글자), remove(key) }
   }
   함께하는 동안에는 무엇을 골랐든 실시간 저장이 강제되고 옛 기록을 불러올 수 없다 (되돌려서 물건을 늘리지 못하게).
   서버 방식에서는 서버가 저장한다. 이벤트나 이벤트 전투 도중의 어중간한 상태는 저장하지 않는다 */
const STORES = {
  /* 'lantern-kit'은 이 키트의 옛 이름. 그때 저장한 기록도 읽고, 새로 저장할 때 옮긴다 */
  browser: { load: k => localStorage.getItem('dot-rpg-kit:' + k) || localStorage.getItem('lantern-kit:' + k), save(k, v) { localStorage.setItem('dot-rpg-kit:' + k, v); localStorage.removeItem('lantern-kit:' + k); }, remove(k) { for (const p of ['dot-rpg-kit:', 'lantern-kit:']) localStorage.removeItem(p + k); } },
  cloud: { // 아티팩트의 개인 저장 공간: 같은 계정이면 다른 기기에서도 이어진다
    async at() { if (!this.p) this.p = (async () => { if (!window.claude || !claude.use) throw new Error(tr('Cloud saving isn\'t available here')); const lim = p => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error(tr('The cloud isn\'t responding'))), 10000))]), db = await lim(claude.use('db')), user = await lim(claude.use('user')), id = user && await user.id(); if (!db || !id) throw new Error(tr('Sign in to use cloud saving')); return { db, id }; })().catch(e => { this.p = null; throw e; }); return this.p; },
    path: (id, k) => `data/users/${id}/${k.replace(/[^a-zA-Z0-9_-]/g, '_')}`,
    async load(k) { const { db, id } = await this.at(), s = await db.doc(this.path(id, k)).get(); if (!s.exists && s.metadata && s.metadata.fromCache) throw new Error(tr('Couldn\'t reach the cloud')); return s.exists ? s.data().v : null; }, async save(k, v) { const { db, id } = await this.at(); await db.doc(this.path(id, k)).set({ v }); }, async remove(k) { const { db, id } = await this.at(); await db.doc(this.path(id, k)).delete(); }
  }
};
const b64 = { enc: s => { const u = new TextEncoder().encode(s); let o = ''; for (const c of u) o += String.fromCharCode(c); return btoa(o); }, dec: s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s+/g, '')), c => c.charCodeAt(0))) };
const SAVE = {
  cfg: () => SYS.save, store: () => typeof SYS.save.store === 'object' ? SYS.save.store : SYS.save.store === 'auto' ? PF.storage : STORES[SYS.save.store] || PF.storage, key: s => `${S0.id || S0.title || 'game'}:${s}`, last: 0, slot: 1,
  mode() { const c = SYS.save; return c.mode === 'auto' && c.auto === false && !c.every ? 'manual' : c.mode; }, live: () => !testMode && NET.mode !== 'server' && (SAVE.mode() === 'live' || NET.mode === 'peer'),
  slots() { const m = SAVE.mode(); return m === 'none' ? (NET.mode === 'peer' ? ['live'] : []) : m === 'live' ? ['live'] : ['live', ...(m === 'auto' ? ['auto'] : []), ...Array.from({ length: SYS.save.slots }, (_, i) => i + 1)]; }, label: s => s === 'live' ? (SAVE.mode() === 'live' ? tr('Live save') : tr('Co-op save')) : s === 'auto' ? tr('Autosave') : tr`Slot ${s}`,
  wrap: () => ({ v: SYS.save.version || 1, t: Date.now(), name: G.name, lv: G.lv, map: G.map, sec: Math.round(G.sec || 0), g: SYS.save.pack ? SYS.save.pack(packState()) : packState() }),
  open(text) { if (!text) return null; let o = JSON.parse(text); if (!o.g) o = { v: 0, t: 0, name: o.name, lv: o.lv, map: o.map, sec: 0, g: o }; const v = SYS.save.version || 1; if (o.v !== v && SYS.save.migrate) o.g = SYS.save.migrate(o.g, o.v); if (!S0.maps[o.g.map]) { o.g.map = S0.start.map; [o.g.x, o.g.y] = S0.start.at; } return o; },
  async read(s) { try { let t = await SAVE.store().load(SAVE.key(s)); if (!t && s === 1 && SAVE.store() === STORES.browser) t = localStorage.getItem('lantern-kit:' + (S0.id || S0.title || 'game')); return SAVE.open(t); } catch (e) { console.warn(e); SAVE.failed = String(e.message || e); return null; } },
  async list() { return Promise.all(SAVE.slots().map(async s => ({ slot: s, d: await SAVE.read(s) }))); }, failed: '', async newest() { SAVE.failed = ''; let b = null; for (const { d, slot } of await SAVE.list()) if (d && (!b || d.t > b.t)) { b = d; b.slot = slot; } return b; },
  allowed() { if (testMode) return tr('Test play isn\'t saved'); if (NET.mode === 'server') return tr('The server saves for you'); if (SAVE.live()) return tr('Saving as you play'); if (ev.depth) return tr('You can save once this scene ends'); const r = SYS.save.allow ? SYS.save.allow(g) : true; return r === true ? true : tr(r) || tr('You can\'t save here'); },
  async write(s, quiet, force) { const a = testMode || NET.mode === 'server' || !force && s !== 'auto' ? SAVE.allowed() : true; if (a !== true) { if (!quiet) ui.toast(a); return false; } try { await SAVE.store().save(SAVE.key(s), JSON.stringify(SAVE.wrap())); tell('save', { slot: s }); if (!quiet) { sfx('save'); ui.toast(tr`Saved to ${SAVE.label(s)}`); } return true; } catch (e) { if (!quiet) ui.toast(tr('Couldn\'t save: ') + (e.message || e)); return false; } },
  async load(s) { if (NET.on) { ui.toast(tr('You can\'t load while playing together')); return false; } const d = await SAVE.read(s); if (!d) return false; SAVE.slot = s === 'auto' ? SAVE.slot : s; startGame(S0, d.g); return true; }, async remove(s) { try { await SAVE.store().remove(SAVE.key(s)); if (s === 1 && SAVE.store() === STORES.browser) localStorage.removeItem('lantern-kit:' + (S0.id || S0.title || 'game')); } catch (e) { ui.toast(tr('Couldn\'t delete it')); } },
  auto(why) { if (SAVE.mode() !== 'auto' || SAVE.live() || !SYS.save.auto && why !== 'time' || testMode || !G || NET.mode === 'server') return; const n = performance.now(); if (n - SAVE.last < 4000) return; SAVE.last = n; SAVE.write('auto', true); },
  /* 실시간 저장: 물건·골드·퀘스트가 바뀌면 바로, 걸어 다니기만 하면 liveSec마다. 한 번에 하나씩 보내고 실패하면 간격을 늘려 다시 */
  lv: { key: '', all: '', t: 0, chk: 0, busy: false, err: 0, at: 0 }, reset() { Object.assign(SAVE.lv, { key: '', all: '', t: performance.now(), chk: 0, err: 0 }); }, sig() { const s = packState(); delete s.sec; delete s.hour; const all = JSON.stringify(s); for (const k of ['x', 'y', 'face', 'hp', 'mp']) delete s[k]; return [JSON.stringify(s), all]; },
  async flush(force) { const L = SAVE.lv; if (!G || !hero || !SAVE.live() || ev.depth || G.hp <= 0) return false; const [key, all] = SAVE.sig(); if (all === L.all && !L.err) return true; if (L.busy) { L.again = true; return false; } L.busy = true; L.t = performance.now(); try { await SAVE.store().save(SAVE.key('live'), JSON.stringify(SAVE.wrap())); if (L.err) ui.toast(tr('Saving again')); L.key = key; L.all = all; L.err = 0; L.at = Date.now(); } catch (e) { if (!L.err++) ui.toast(tr('Saving isn\'t working. Check your connection')); } L.busy = false; if (L.again) { L.again = false; if (force) return SAVE.flush(); L.chk = 9; } return !L.err; },
  want: false, tick(dt) { G.sec = (G.sec || 0) + dt; if (SAVE.live()) { SAVE.want = false; const L = SAVE.lv; L.chk += dt; if (L.chk < 0.5 || ev.depth || L.busy) return; L.chk = 0; const n = performance.now() - L.t; if (L.err) { if (n > Math.min(30000, 1000 * 2 ** L.err)) SAVE.flush(); return; } if (SAVE.sig()[0] !== L.key || n > 1000 * (SYS.save.liveSec || (SAVE.store() === STORES.browser ? 2 : 5))) SAVE.flush(); return; } if (SAVE.want && !ev.depth) { SAVE.want = false; SAVE.auto('move'); } if (SYS.save.every && performance.now() - SAVE.last > SYS.save.every * 60000 && !ev.depth) SAVE.auto('time'); },
  code: () => 'LK1.' + b64.enc(JSON.stringify(SAVE.wrap())), fromCode(t) { t = t.trim(); if (!t.startsWith('LK1.')) throw new Error(tr('That isn\'t a save code')); return SAVE.open(b64.dec(t.slice(4))); }
};
addEventListener('visibilitychange', () => { if (document.hidden && playing) SAVE.flush(); }); addEventListener('pagehide', () => { if (playing) SAVE.flush(); });
