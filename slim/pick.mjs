/* Keep only what a game uses. kit.min.js is the whole kit made small, parts.json says where each part is and what it needs.
   For Vite and webpack. tools/slim.py does the same thing for tools/pack.py. Change both together */
const TOKEN = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`/g, LIST = /^[a-z0-9_ ,|/:-]+$/;
const bare = js => js.replace(TOKEN, m => /^\/[*/]/.test(m) ? ' ' : m);

const WATCH = "(c=>{for(const t in c)if(KIT[t]){const s=new Set(c[t]),w=k=>{if(s.has(k))(window.__missing=window.__missing||new Set()).add(k)};Object.setPrototypeOf(KIT[t],new Proxy({},{get(o,k){w(k);return o[k]},has(o,k){w(k);return k in o}}))}})(%s);\n";

/* Every name the story could mean: words in the code, strings that are a name or a list of names, and the two ends of names put together from pieces */
export function read(js) {
  js = bare(js); const code = [], words = new Set(), heads = new Set(), tails = new Set(); let at = 0; const add = L => (L || []).forEach(w => words.add(w)), text = v => { if (LIST.test(v)) add(v.match(/\w+/g)); else if (/^\w+$/.test(v)) words.add(v); };
  for (const m of js.matchAll(TOKEN)) {
    code.push(js.slice(at, m.index)); at = m.index + m[0].length; const v = m[0].slice(1, -1);
    if (m[0][0] === '`' && v.includes('${')) { const bits = v.split(/\$\{([^{}]*)\}/); bits.forEach((b, i) => { if (i % 2) { code.push(b); return; } text(b); const h = /(\w+)$/.exec(b), t = /^\w+/.exec(b); if (h && i < bits.length - 1) heads.add(h[1]); if (t && i) tails.add(t[0]); }); continue; }
    text(v); if (/^\w+$/.test(v)) { if (/^\s*\+/.test(js.slice(at, at + 9))) heads.add(v); if (/\+\s*$/.test(js.slice(Math.max(0, m.index - 9), m.index))) tails.add(v); }
  }
  const all = [...code, js.slice(at)].join(' '); add(all.match(/\w+/g)); return { code: all, words, heads, tails };
}
/* Is playing together possible in this game? If not, the code for it can go */
export function together(story, platform) {
  if (/\bmodes:\s*\[\s*\]/.test(bare(story))) return false; const p = bare(platform), m = /\bmulti\s*:\s*(\{\s*\})?/.exec(p); if (m) return !m[1];
  const b = /\b(?:base\s*:|PLATFORM\s*=)\s*['"](\w+)/.exec(p); return !(b && ['pickle', 'muse'].includes(b[1]));
}
/* The languages a story lists, or null when it can't be read */
export const languages = story => { const L = [...bare(story).matchAll(/\blanguages:\s*\[([^\]]*)\]/g)].map(m => m[1]); return L.length ? [...L.join(' ').matchAll(/['"]([\w-]+)['"]/g)].map(m => m[1]) : null; };
/* level 0: only what can't matter. 1: also features the game never turns on. 2: also art, monsters, items, skills and sounds it never uses */
export function pick(kit, parts, { story, platform = '', langs = languages(story), keep = [], level = 2, check = false }) {
  const P = parts.parts, { code, words, heads, tails } = read(story + '\n' + platform), multi = together(story, platform), alive = P.map(() => false), todo = [...parts.core], put = L => { for (const i of L) todo.push(i); };
  const off = p => p.lang && langs && !langs.includes(p.lang) || p.feature === 'check' && !check || p.feature === 'multi' && !multi && level > 0;
  for (const k of keep) words.add(k); P.forEach((p, i) => { if (p.feature || p.stay || level < 2 && !p.any) todo.push(i); }); for (const w of words) if (Object.hasOwn(parts.names, w)) put(parts.names[w]);
  for (const n in parts.names) if ([...heads].some(h => h.length > 1 && n.startsWith(h)) || [...tails].some(t => t.length > 1 && n.endsWith(t))) put(parts.names[n]);
  for (const t in parts.tables) if (new RegExp('\\b' + t + '\\b(?!\\s*\\.\\s*\\w|\\s*\\[\\s*[\'"])').test(code)) put(Object.values(parts.tables[t]).flat());
  while (todo.length) { const i = todo.pop(), p = P[i]; if (alive[i] || off(p)) continue; alive[i] = true; put(p.needs || []); if (p.up !== undefined) todo.push(p.up); }
  P.forEach((p, i) => { if (p.any && !off(p) && p.any.some(j => alive[j])) alive[i] = true; });
  if (check) {   // a game being checked tells which of the things taken out it asked for
    const cut = {}; for (const t of Object.keys(parts.tables).sort()) { const L = Object.keys(parts.tables[t]).filter(n => !parts.tables[t][n].some(i => alive[i])).sort(); if (L.length) cut[t] = L; }
    kit += WATCH.replace('%s', () => JSON.stringify(cut));
  }
  let out = '', at = 0; for (const p of P.filter((p, i) => !alive[i]).sort((a, b) => a.at[0] - b.at[0] || b.at[1] - a.at[1])) { const [a, b] = p.at; if (a < at) continue; out += kit.slice(at, a) + (p.put || ''); at = b; } return out + kit.slice(at);
}
