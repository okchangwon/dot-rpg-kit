/* ───────── 실행 환경 ─────────
   게임이 어디서 돌든(내 기기, 피클 미니앱, claude.ai 아티팩트, 직접 운영하는 서버) 이야기와 엔진은 그대로다.
   환경마다 다른 것만 여기 모은다. game/platform.js 에서 고르거나 일부만 바꾼다:

     window.PLATFORM = 'pickle';
     window.PLATFORM = P => ({ base: 'pickle', storage: P.store.http('api/save'), multi: { friends: P.channel.http('api/room') } });

   환경 = {
     name,
     storage: { load(key), save(key, 글자), remove(key) },   // 저장. Promise도 된다
     cloud:   storage와 같은 모양 | null,                    // 있으면 저장 탭에 "다른 기기에서 이어 하기"가 생긴다
     user():  { id, name } | null,                          // 로그인한 사람. 함께하기의 기본 이름으로 쓴다
     token(key): 글자 | null,                               // 서버 방식에서 보낼 로그인 증표. 없으면 서버가 준 것을 storage에 보관
     multi:   { 이름: 통신 방식 },                           // 함께 탭에 나올 목록. 비우면 탭이 사라진다
     copy(글자), download(파일 이름, Blob),
     ready(KIT), event(이름, 내용)                           // start, map, level, quest, save, down, end 를 알려 준다 (순위표, 통계 등)
   }

   통신 방식은 두 종류다. 자세한 약속은 docs/PLATFORM.md
     서로 나누기  { name, open(받기, 정보) → { id, send(내 상태), close(), every, coop } }
     서버가 판정  { name, kind: 'server', key, open({ receive, closed }) → { send(메시지), close() } } */
const lim = (p, ms, m) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error(m)), ms))]), rid8 = p => p + Math.random().toString(36).slice(2, 10), hasClaude = () => !!(window.claude && claude.use);
async function postJSON(url, body, ms = 9000) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: (body = JSON.stringify(body)), keepalive: body.length < 20000, signal: c.signal }); if (!r.ok) throw new Error('서버가 거절했어요 (' + r.status + ')'); return await r.json(); } catch (e) { throw e.name === 'AbortError' || e instanceof TypeError ? new Error('서버에 닿지 못했어요') : e; } finally { clearTimeout(t); } }
/* 서로에게 그대로 전하기만 하면 되는 통로(탭, 중계 소켓)를 사람 목록으로 바꾼다 */
function mesh(id, post, cb) { const L = new Map(); let my = {}, shut = false; const emit = () => cb([...L].map(([id, v]) => ({ id, st: v.st }))), iv = setInterval(() => { const n = Date.now(); let c = false; for (const [k, v] of L) if (n - v.t > 4000) { L.delete(k); c = true; } if (c) emit(); }, 1000); return { hello() { post({ id, st: my, hello: 1 }); }, hear(m) { if (shut || !m || typeof m.id !== 'string' || m.id === id) return; if (m.bye) L.delete(m.id); else { L.set(m.id, { st: m.st, t: Date.now() }); if (m.hello) post({ id, st: my }); } emit(); }, link: end => ({ id, send(st) { if (shut) return; my = JSON.parse(JSON.stringify(st)); post({ id, st: my }); }, close() { if (shut) return; shut = true; clearInterval(iv); try { post({ id, bye: 1 }); } catch (e) { } end(); } }) }; }

/* ── 서로 나누기 ── */
const CHANNEL = {
  /* 같은 기기의 다른 탭. 시험용 */
  tab: (o = {}) => ({ name: '같은 기기의 다른 탭과 시험하기', off: () => typeof BroadcastChannel === 'undefined', async open(cb, info) { const ch = new BroadcastChannel('dot-rpg-kit:' + info.game + ':' + (info.room || '')), m = mesh(rid8('t'), x => ch.postMessage(x), cb); ch.onmessage = e => m.hear(e.data); m.hello(); return m.link(() => ch.close()); }, ...o }),
  /* 자기 백엔드에 주기적으로 묻기. 화면에서 WebSocket을 못 쓰는 곳(피클 미니앱 등)에 맞다 */
  http: (url, o = {}) => ({ name: '친구와 함께하기', async open(cb, info) { let id = rid8('h'), st = {}, shut = false, bad = 0; const every = o.every || 500, turn = async () => { const r = await postJSON(url, { game: info.game, room: info.room || '', id, st }); bad = 0; if (typeof r.id === 'string') id = tr.id = r.id; if (!shut) cb((r.peers || []).filter(p => p && p.id !== id)); }, loop = async () => { if (shut) return; try { await turn(); } catch (e) { if (++bad > 5) { shut = true; return info.lost(); } } if (!shut) setTimeout(loop, every); }, tr = { id, every, coop: o.coop, send(s) { st = s; }, close() { shut = true; postJSON(url, { game: info.game, room: info.room || '', id, bye: true }).catch(() => { }); } }; await turn(); setTimeout(loop, every); return tr; }, ...o }),
  /* 받은 것을 같은 방 사람에게 그대로 돌려주는 중계 소켓 */
  socket: (url, o = {}) => ({ name: '친구와 함께하기', open(cb, info) { return new Promise((res, rej) => { let ws, up = false; try { ws = new WebSocket(url); } catch (e) { return rej(new Error('서버 주소를 확인해 주세요')); } const m = mesh(rid8('s'), x => { if (ws.readyState === 1) ws.send(JSON.stringify({ ...x, game: info.game, room: info.room || '' })); }, cb), L = m.link(() => ws.close()); ws.onopen = () => { up = true; m.hello(); res({ ...L, every: o.every, coop: o.coop }); }; ws.onmessage = e => { try { m.hear(JSON.parse(e.data)); } catch (x) { } }; ws.onerror = () => { if (!up) rej(new Error('서버에 연결하지 못했어요')); }; ws.onclose = () => { if (up) info.lost(); }; }); }, ...o }),
  /* claude.ai 아티팩트의 실시간 방 */
  room: (o = {}) => ({ name: '이 아티팩트를 연 사람들과 함께하기', off: () => !hasClaude(), async open(cb, info) { if (!hasClaude()) throw new Error('claude.ai에 올린 아티팩트에서만 쓸 수 있어요'); const r = await lim(claude.use('room'), 12000, '실시간 방이 응답하지 않아요'); if (!r) throw new Error('이 화면에서는 실시간 방에 들어갈 수 없어요. 로그인했는지 확인해 주세요'); let id = null, okId; const ready = new Promise(s => { okId = s; }), sent = new Set(), off = r.onPeers(c => { const me = c.peers.find(p => p.sameTab); if (me && !id) { id = me.peer; okId(); } cb(c.peers.filter(p => !p.sameTab && p.kind === 'viewer').map(p => ({ id: p.peer, st: p.presence }))); }, () => info.lost()); await lim(ready, 12000, '방에 들어가지 못했어요'); return { id, send(st) { const p = { ...st }; for (const k of sent) if (!(k in p)) p[k] = null; for (const k in st) sent.add(k); for (const k in p) if (p[k] === null) sent.delete(k); r.presence(p).catch(() => { }); }, close() { off(); const p = {}; for (const k of sent) p[k] = null; r.presence(p).catch(() => { }); } }; }, ...o })
};
/* ── 서버가 판정 ── */
const LINK = {
  socket: (url, o = {}) => ({ name: '게임 서버', kind: 'server', key: url, open: h => new Promise((res, rej) => { let ws, up = false; try { ws = new WebSocket(url); } catch (e) { return rej(new Error('서버 주소를 확인해 주세요')); } ws.onopen = () => { up = true; res({ send: m => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); }, close: () => ws.close() }); }; ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } h.receive(m); }; ws.onerror = () => { if (!up) rej(new Error('서버에 연결하지 못했어요' + (hasClaude() ? '. 아티팩트 안에서는 외부 서버에 연결할 수 없어요' : ''))); }; ws.onclose = () => { if (up) h.closed(); }; }), ...o }),
  http: (url, o = {}) => ({ name: '게임 서버', kind: 'server', key: url, async open(h) { const sid = rid8('l'); let out = [], shut = false, bad = 0, wake1 = null; const loop = async () => { while (!shut) { const msgs = out; out = []; try { const r = await postJSON(url, { sid, msgs }); bad = 0; if (!shut) for (const m of r.msgs || []) h.receive(m); } catch (e) { out = msgs.concat(out).slice(-60); if (++bad > 5) { shut = true; h.closed(); } } await new Promise(s => { wake1 = s; setTimeout(s, o.every || 250); }); } }; loop(); return { send(m) { if (m.t === 'mv') out = out.filter(x => x.t !== 'mv'); out.push(m); if (m.t !== 'mv' && wake1) wake1(); }, close() { shut = true; postJSON(url, { sid, bye: true }).catch(() => { }); } }; }, ...o })
};
/* 주소를 화면에서 적는 게임 서버. 웹소켓 주소를 바꿀 수 있게 열어 둔다 */
const askServer = () => ({ name: '게임 서버', kind: 'server', ask: true, off: () => hasClaude(), link: url => LINK.socket(url) });
STORES.http = (url = 'api/save') => ({ async load(key) { const r = await postJSON(url, { op: 'load', key }); return typeof r.v === 'string' ? r.v : null; }, async save(key, v) { await postJSON(url, { op: 'save', key, v }); }, async remove(key) { await postJSON(url, { op: 'remove', key }); } });
const copyBrowser = async s => { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(s); throw new Error('복사할 수 없어요'); }, dlBrowser = async (name, blob) => { const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 8000); };
const none = () => null, HOSTS = {
  local: () => ({ name: '내 기기', storage: STORES.browser, cloud: null, user: none, token: null, multi: { tab: CHANNEL.tab(), server: askServer() }, copy: copyBrowser, download: dlBrowser, ready: none, event: none }),
  /* 화면만으로 돌아간다. 백엔드를 붙이면 storage와 multi만 더하면 된다 */
  pickle: () => ({ name: '피클 미니앱', multi: {} }),
  artifact: () => ({ name: 'claude.ai 아티팩트', cloud: STORES.cloud, multi: { room: CHANNEL.room(), tab: CHANNEL.tab() }, async download(name, blob) { const d = await claude.use('downloads'); return d ? d.save({ filename: name, data: blob }) : dlBrowser(name, blob); } })
};
let PF = null;
const HELP = { store: STORES, channel: CHANNEL, link: LINK, hosts: HOSTS };
function setPlatform(p) { if (typeof p === 'function') p = p(HELP); let o = {}; if (p && typeof p === 'object') { o = p; p = p.base; } if (!p || p === 'auto') p = hasClaude() ? 'artifact' : 'local'; if (!HOSTS[p]) throw new Error('없는 실행 환경: ' + p); PF = { ...HOSTS.local(), ...HOSTS[p](), ...o, id: p }; if (typeof PF.storage === 'string') PF.storage = STORES[PF.storage]; return PF; }
/* 쓸 수 있는 통신 방식. STORY.system.net.modes로 더 줄일 수 있다 */
const multiOf = () => { const m = SYS.net.modes, r = {}; for (const [k, d] of Object.entries(PF.multi || {})) if (d && (!m || m.includes(k)) && !(d.off && d.off())) r[k] = d; return r; };
const tell = (name, data) => { try { const r = PF.event(name, data || {}); if (r && r.catch) r.catch(() => { }); } catch (e) { console.warn(e); } };
