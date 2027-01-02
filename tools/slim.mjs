/* For people who change the kit: game/dot-rpg-kit.js → slim/kit.min.js and slim/parts.json
   Run: npm install, then npm run slim. People who only make games don't need this. They get the results from the repo.

   1. Every drawing, monster, item, skill, song, map maker and large function is marked as a part
   2. esbuild makes the whole kit small, and the marks tell where each part went
   3. Each part is listed with the names it defines and the names it mentions
   slim/pick.mjs and tools/slim.py start from the story and keep only what it reaches */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url'; import * as acorn from 'acorn'; import { transformSync } from 'esbuild';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), src = fs.readFileSync(path.join(R, 'game/dot-rpg-kit.js'), 'utf8'), opt = { ecmaVersion: 'latest' };
const body0 = acorn.parse(src, opt).body[0].expression.callee.body, top = body0.body;

/* Objects whose entries are looked up by name. The rest of the tables stay whole */
const TABLES = 'SKILL BGM SFX INST DRUM BEAT MPOSE MPOSE_FB BOSS BOSS_FB DW BOLT SHOT PARTS THEME FEAT STOP ROADSIDE ROOM TRADE TOWN SKINS JOB_BASE HEAD BODY PROP ERA MAPS'.split(' ');
/* Things a game can do without, decided by more than names. check: tools only. multi: playing together */
const CHECK = /^(checkStory|checkText|overview|tryScenes)$/, MULTI = /^(NET\.(?!lost|share|sync|ev$)\w+|bakeWorld|CHANNEL\.\w+|LINK\.\w+|askServer|mesh|multiOf|peerSkill|peerShot|playerCard)$/;
const REG = 'CHARS MON OBJ ITEM TER FXD SKILL BGM SFX MAPS THEME TOWN STOP TRADE EMO INST BOLT SHOT ITPL SKI MPARTS MPOSE BOSS DW PARTS PROP WALL RAMP FOOT BODY'.split(' '), HOLD = new Set([...TABLES, ...REG]);
const SMALL = 160, parts = [], edits = [], txt = (n, s = src) => s.slice(n.start, n.end), isFn = n => n && /^(ArrowFunctionExpression|FunctionExpression|FunctionDeclaration)$/.test(n.type);
const add = (node, kind, names = [], feature) => { const p = { i: parts.length, node, kind, names, feature, kids: [] }; parts.push(p); return p; };
/* a function: only its inside is taken out, so whoever holds it still holds a function */
const fn = (f, name) => { const feature = CHECK.test(name) ? 'check' : MULTI.test(name) ? 'multi' : undefined; if (!feature && f.body.end - f.body.start < SMALL || f.generator) return false; const p = add(f.body, 'fn', feature ? [] : [name], feature); p.fname = name; if (f.body.type === 'BlockStatement') edits.push([f.body.start + 1, `__F(${p.i});`]); else edits.push([f.body.start, `(__F(${p.i}),`], [f.body.end, ')']); return true; };
const wrap = (n, p) => edits.push([n.start, `__M(${p.i},`], [n.end, ')']);
const keyOf = p => p.type === 'Property' && !p.computed && !p.method && p.kind === 'init' && !p.shorthand ? p.key.name || String(p.key.value) : null;
function table(name, o) { for (const q of o.properties) { if (q.method && !q.computed) { const k = q.key.name || String(q.key.value), p = add(q, 'prop', [k]); p.made = [name + ' ' + k]; edits.push([q.value.body.start + 1, `__F(${p.i});`]); continue; } const k = keyOf(q); if (!k) continue; if (/^(CHANNEL|LINK)$/.test(name)) { if (isFn(q.value)) fn(q.value, name + '.' + k); continue; } const p = add(q, 'prop', [k]); p.made = [name + ' ' + k]; wrap(q.value, p); } }
const rows = a => a.elements.length > 3 && a.elements.every(e => e && e.type === 'ArrayExpression' && e.elements[0] && e.elements[0].type === 'Literal' && /^\w+$/.test(e.elements[0].value));
function walk(list, deep) {
  for (const n of list) {
    if (n.type === 'FunctionDeclaration') { fn(n, n.id.name); continue; }
    if (n.type === 'VariableDeclaration') { for (const d of n.declarations) { if (!d.init || d.id.type !== 'Identifier') continue; if (isFn(d.init)) fn(d.init, d.id.name); else if (d.init.type === 'ObjectExpression' && (TABLES.includes(d.id.name) || /^(CHANNEL|LINK)$/.test(d.id.name))) table(d.id.name, d.init); else if (/^(Object|Array)Expression$/.test(d.init.type) && d.init.end - d.init.start > 60 && !REG.includes(d.id.name)) { const p = add(d.init, 'data', [d.id.name]); wrap(d.init, p); } } continue; }
    if (n.type === 'BlockStatement') { if (/KIT\.tour\b/.test(txt(n))) { edits.push([n.start, `__M(${add(n, 'stmt', ['tour', 'tourMaps']).i},(()=>`], [n.end, ')())']); continue; } walk(n.body, true); continue; }
    if (n.type === 'ForStatement' || n.type === 'ForOfStatement') { edits.push([n.start, `__M(${add(n, 'stmt').i},(()=>{`], [n.end, '})());']); continue; }
    if (n.type !== 'ExpressionStatement') continue; const e = n.expression;
    if (e.type === 'CallExpression') {
      const c = e.callee; if (c.type === 'MemberExpression' && c.property.name === 'forEach' && c.object.type === 'ArrayExpression' && rows(c.object)) { for (const r of c.object.elements) wrap(r, add(r, 'item', [r.elements[0].value])); continue; }
      if (txt(c) === 'Object.assign' && e.arguments.length === 2 && TABLES.includes(e.arguments[0].name) && e.arguments[1].type === 'ObjectExpression') { table(e.arguments[0].name, e.arguments[1]); continue; }
      if (c.type === 'MemberExpression' && /^(window|Object)$/.test(txt(c.object))) continue; if (c.type === 'Identifier' || c.type === 'MemberExpression' && c.object.type === 'ArrayExpression') wrap(e, add(e, 'stmt')); continue;
    }
    if (e.type === 'AssignmentExpression' && e.left.type === 'MemberExpression' && !e.left.computed) { const nm = txt(e.left), own = /^(MPARTS|P1|SKI|MPOSE|MPOSE_FB|BOSS|BOSS_FB|PARTS|FXD|ITPL|PROP|OBJ|MON|ITEM|SKILL|CHARS|THEME)\.(\w+)/.exec(nm);
      if (own) { const p = add(e, 'stmt', [own[2]]); if (nm === own[0]) p.made = [(own[1] === 'P1' ? 'MPARTS' : own[1]) + ' ' + own[2]]; wrap(e, p); } else if (isFn(e.right) && fn(e.right, nm)) { const p = parts.at(-1); if (!p.feature) p.names = [e.left.property.name]; } }
  }
}
walk(top);
/* translations: one line each, needed while anything that says it is there */
const langs = []; for (const m of src.matchAll(/\/\*<lang-(\w+)>\*\//g)) langs.push([m[1], m.index, src.indexOf(`/*</lang-${m[1]}>*/`, m.index)]);
for (const n of top) for (const [l, a, b] of langs) if (n.start > a && n.end < b) { const find = x => { if (!x || typeof x !== 'object') return; if (x.type === 'ObjectExpression' && x.properties.length > 50) { for (const q of x.properties) if (q.type === 'Property') { const k = q.key.name || String(q.key.value); wrap(q.value, Object.assign(add(q, 'prop', []), { lang: l, says: k })); } return; } for (const k in x) if (x[k] && typeof x[k] === 'object') for (const y of [].concat(x[k])) find(y); }; find(n); }

const code = (() => { const E = edits.map((e, i) => [...e, i]).sort((a, b) => a[0] - b[0] || (a[1].startsWith(')') || a[1].startsWith('}') ? 0 : 1) - (b[1].startsWith(')') || b[1].startsWith('}') ? 0 : 1) || a[2] - b[2]); let o = '', at = 0; for (const [p, s] of E) { o += src.slice(at, p) + s; at = p; } return o + src.slice(at); })();

/* What each statement defines is found by running it: whatever names are new afterwards are its own */
{
  const fake = () => { const t = function () { }; return new Proxy(t, { get: (o, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k === Symbol.iterator ? [][Symbol.iterator].bind([]) : k in extra ? extra[k] : (o[k] = o[k] || fake()), set: (o, k, v) => { o[k] = v; return true; }, apply: () => fake(), construct: () => fake() }); };
  class ImageData { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } } const extra = { getImageData: (x, y, w, h) => new ImageData(w, h), width: 64, height: 64, length: 0, hash: '', search: '', href: '', protocol: 'https:', matches: false };
  const done = new Map(), box = { ImageData, performance, setTimeout: () => 0, setInterval: () => 0, clearTimeout() { }, clearInterval() { }, requestAnimationFrame: () => 0, console, URL, URLSearchParams, TextEncoder, TextDecoder, structuredClone, addEventListener() { }, __done: done };
  for (const k of ['document', 'navigator', 'location', 'localStorage', 'OffscreenCanvas', 'Image', 'Audio', 'AudioContext', 'matchMedia', 'Path2D', 'getComputedStyle']) box[k] = fake(); box.window = box; box.globalThis = box;
  const look = `const __had=new Map();const __R={${REG.map(r => `${r}:()=>${r}`).join(',')}};function __keys(){const s=new Set();for(const k in __R){let o;try{o=__R[k]()}catch(e){continue}for(const x in o)s.add(k+' '+x)}return s}let __was=new Set();`;
  let c = code.replace('"use strict";', `"use strict";function __M(i,_,v){const n=__keys();const L=[];for(const k of n)if(!__was.has(k))L.push(k);__was=n;__done.set(i,(__done.get(i)||[]).concat(L));return v}function __F(){}${look}`);
  /* names made by plain statements between two marks belong to neither, so look right before each mark too */
  c = c.replace(/__M\((\d+),/g, '__M($1,__B(),'); c = c.replace('function __F(){}', 'function __F(){}function __B(){__was=__keys()}');
  c = c.replace(/\}\)\(\);\s*$/, '__done.set("end",[...__keys()])})();'); try { vm.runInNewContext(c, box, { timeout: 120000 }); } catch (e) { if (done.size < 300) throw e; throw e; }
  const end = new Map(); for (const k of done.get('end') || []) { const [t, n] = k.split(' '); end.set(n, (end.get(n) || []).concat(t)); } for (const p of parts) if (p.kind === 'item') p.made = (end.get(p.names[0]) || []).filter(t => /^(MON|ITEM|OBJ)$/.test(t)).map(t => t + ' ' + p.names[0]);
  for (const p of parts) if (p.kind === 'stmt' && (done.get(p.i) || []).some(k => k.startsWith('TER '))) p.stay = true;   // maps name the ground with single letters, which can't be told apart from other text
  for (const p of parts) if (p.kind === 'stmt' && !p.names.length) { p.made = done.get(p.i) || []; p.names = [...new Set(p.made.map(k => k.split(' ')[1]))]; if (!p.names.length) p.stay = true; }
}

/* What a part mentions. Functions are found by their word in the code. Things looked up by name are found in strings that are
   a name or a plain list of names, in TABLE.name, and in the lists of a class. 'tree' + n counts as everything that starts with tree.
   Sentences for the player don't count: a sword in a line of dialogue is not a sword */
const order = [...parts].sort((a, b) => a.node.start - b.node.start || b.node.end - a.node.end), stack = []; for (const p of order) { while (stack.length && stack.at(-1).node.end <= p.node.start) stack.pop(); p.up = stack.at(-1); if (p.up) p.up.kids.push(p); stack.push(p); }
const core = { i: -1, node: { start: 0, end: src.length }, kids: parts.filter(p => !p.up), names: [] }, weak = []; for (const n of top) if (n.type === 'ExpressionStatement' && /^(window\.KIT = |Object\.assign\(window\.KIT|Object\.assign\(KIT)/.test(txt(n))) weak.push([n.start, n.end]);   // lists of everything for people to use are not a reason to keep everything
const own = p => { const S = p.code = new Set(), I = p.ids = new Set(), pre = p.pre = new Set(), suf = p.suf = new Set(), str = p.str = new Set(), holes = p.kids.map(k => [k.node.start, k.node.end]), LIST = /^[a-z0-9_ ,|/:-]+$/, list = v => { if (LIST.test(v)) for (const w of v.split(/[^\w]+/)) I.add(w); else if (/^\w+$/.test(v)) I.add(v); }, all = ns => ns.forEach(n => visit(n));
  const visit = n => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return all(n); if (!n.type || holes.some(([x, y]) => n.start >= x && n.end <= y) || p === core && weak.some(([a, b]) => n.start >= a && n.end <= b)) return;
    if (n.type === 'Identifier') S.add(n.name); else if (n.type === 'Literal' && typeof n.value === 'string') { str.add(n.value); list(n.value); }
    else if (n.type === 'CallExpression' && n.callee.name === 'tr' && n.arguments[0] && n.arguments[0].type === 'Literal') { str.add(n.arguments[0].value); all(n.arguments.slice(1)); S.add('tr'); return; }
    else if (n.type === 'TemplateLiteral') { str.add(n.quasis.map((q, i) => q.value.cooked + (i < n.expressions.length ? `{${i}}` : '')).join('')); n.quasis.forEach((q, i) => { const v = q.value.cooked; if (v.length > 40) return; list(v); const a = /(\w+)$/.exec(v), b = /^(\w+)/.exec(v); if (a && i < n.expressions.length) pre.add(a[1]); if (b && i > 0) suf.add(b[1]); }); }
    else if (n.type === 'BinaryExpression' && n.operator === '+') { const L = n.left.type === 'BinaryExpression' ? n.left.right : n.left, lit = x => x.type === 'Literal' && typeof x.value === 'string' && /^\w+$/.test(x.value); if (lit(L)) pre.add(L.value); if (lit(n.right)) suf.add(n.right.value); }
    else if (n.type === 'MemberExpression' && !n.computed) { const w = n.property.name; S.add(w); if (n.object.type === 'Identifier' && HOLD.has(n.object.name)) I.add(n.object.name + ' ' + w); visit(n.object); return; }
    else if (n.type === 'Property' && !n.computed) { if (n.value.type === 'ObjectExpression' && /^(items|goods|need|stock|drops)$/.test(n.key.name)) for (const q of n.value.properties) if (q.key) I.add(q.key.name || String(q.key.value)); visit(n.value); return; }
    for (const k in n) if (k !== 'type' && !(k === 'id' && /^(FunctionDeclaration|VariableDeclarator)$/.test(n.type) && n.id.type === 'Identifier') && n[k] && typeof n[k] === 'object') visit(n[k]); };
  visit(p === core ? top : p.node); };
for (const p of [core, ...parts]) own(p);
const byName = (L) => { const m = new Map(); for (const p of L) for (const n of p.names.concat(p.made || [])) m.set(n, (m.get(n) || []).concat(p.i)); return m; }, fns = byName(parts.filter(p => /^(fn|data)$/.test(p.kind))), things = byName(parts.filter(p => !/^(fn|data)$/.test(p.kind))), keys = [...things.keys()];
for (const k of keys) { const m = /^([a-z]\w*?)\d+$/.exec(k); if (m) things.set(m[1], [...new Set([...(things.get(m[1]) || []), ...things.get(k)])]); }   // 'tree' also means tree1, tree2 and so on
const needs = p => { const o = new Set(), put = L => L && L.forEach(i => i !== p.i && o.add(i)); for (const w of p.code) put(fns.get(w)); for (const w of p.ids) put(things.get(w)); for (const x of p.pre) if (x.length > 2 || x.endsWith('_')) for (const k of keys) if (!k.includes(' ') && k.startsWith(x)) put(things.get(k)); for (const x of p.suf) if (x.length > 2 || x[0] === '_' && x.length > 1) for (const k of keys) if (!k.includes(' ') && k.endsWith(x)) put(things.get(k)); return [...o].sort((a, b) => a - b); };
for (const p of parts) { if (!p.says) continue; p.any = [core, ...parts].filter(q => q !== p && !q.says && q.str.has(p.says)).map(q => q.i); if (!p.any.length || p.any.includes(-1)) p.stay = true; }

/* ── small ── */
let min = transformSync(code, { minify: true, charset: 'utf8', target: 'es2021', legalComments: 'none' }).code.trim(); min = min.replace(/[\u{10000}-\u{10ffff}]/gu, c => `\\u{${c.codePointAt(0).toString(16)}}`);   // so places mean the same in Python and JavaScript
const spans = [], marks = []; { const seen = new Set(); const go = (n, chain) => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(x => go(x, chain)); return; } if (!n.type) return; const c2 = [n, ...chain.slice(0, 5)];
  if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && (n.callee.name === '__M' || n.callee.name === '__F')) { const i = n.arguments[0].value, p = parts[i]; if (seen.has(i)) throw new Error('twice ' + i); seen.add(i);
    if (n.callee.name === '__M') { const v = n.arguments[1]; marks.push([n.start, v.start], [v.end, n.end]); const q = chain[0]; p.at = p.kind === 'prop' ? [q.start, q.end] : p.kind === 'item' ? [n.start, n.end] : [n.start, n.end]; if (p.kind === 'prop' || p.kind === 'item') p.comma = true; }
    else if (p.kind === 'prop') { const q = chain.find(x => x.type === 'Property'); p.at = [q.start, q.end]; p.comma = true; let e = n.end; if (min[e] === ',' || min[e] === ';' && chain[0].type === 'ExpressionStatement') e++; marks.push([n.start, e]); } else { const f = chain.find(x => isFn(x)); p.at = f.body.type === 'BlockStatement' ? [f.body.start + 1, f.body.end - 1] : [f.body.start, f.body.end]; p.block = f.body.type === 'BlockStatement'; if (min[f.body.end] === ')' && !p.block) { /* (a,b) */ } let e = n.end; if (min[e] === ',' || min[e] === ';' && chain[0].type === 'ExpressionStatement') e++; marks.push([n.start, e]); } }
  for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') go(n[k], c2); }; go(acorn.parse(min, opt).body, []); if (seen.size !== parts.length) throw new Error(`lost ${parts.length - seen.size} marks`); }
marks.sort((a, b) => a[0] - b[0]); let out = '', at = 0; const shift = []; for (const [a, b] of marks) { if (a < at) throw new Error('marks overlap'); out += min.slice(at, a); shift.push([a, b, out.length]); at = b; } out += min.slice(at);
const to = x => { let lo = 0, hi = shift.length; while (lo < hi) { const m = lo + hi >> 1; if (shift[m][0] <= x) lo = m + 1; else hi = m; } if (!lo) return x; const [a, b, o] = shift[lo - 1]; return x <= b ? o : o + x - b; };
const banner = '/*!' + src.slice(2, src.indexOf('*/') + 3), B = banner.length; acorn.parse(out, opt);
const inside = new Map([['multiOf', 'return{}']]);   // what is left in place of a function that the rest still asks for an answer
const list = parts.map(p => { let [a, b] = [to(p.at[0]), to(p.at[1])]; if (p.comma && out[b] === ',') b++; const q = { at: [a + B, b + B] }, put = p.kind === 'fn' ? inside.get(p.fname) || (p.block ? '' : '0') : /^(stmt|data)$/.test(p.kind) ? '0' : ''; if (put) q.put = put; if (p.feature) q.feature = p.feature; if (p.lang) q.lang = p.lang; if (p.stay) q.stay = 1; if (p.up) q.up = p.up.i; if (p.any && !p.stay) q.any = p.any; const w = p.says ? [] : needs(p); if (w.length) q.needs = w; return q; });
const names = {}; for (const m of [fns, things]) for (const [k, v] of m) if (!k.includes(' ')) names[k] = [...new Set([...(Object.hasOwn(names, k) ? names[k] : []), ...v])]; /* what a story calls by another name: K.gate is gateTo */
for (const [a, b] of weak) { const o = top.find(n => n.start === a).expression, lit = o.type === 'CallExpression' ? o.arguments[1] : o.right; for (const q of lit.properties) { const k = q.key.name, L = new Set(Object.hasOwn(names, k) ? names[k] : []), go = n => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(go); if (n.type === 'Identifier') for (const i of fns.get(n.name) || []) L.add(i); for (const x in n) if (x !== 'type' && n[x] && typeof n[x] === 'object') go(n[x]); }; go(q.value); if (L.size) names[k] = [...L]; } }
const tables = {}; for (const p of parts) for (const k of p.made || []) { const [t, n] = k.split(' '); ((tables[t] = tables[t] || {})[n] = tables[t][n] || []).push(p.i); }
fs.writeFileSync(path.join(R, 'slim/kit.min.js'), banner + out + '\n'); fs.writeFileSync(path.join(R, 'slim/parts.json'), JSON.stringify({ from: crypto.createHash('sha256').update(src).digest('hex').slice(0, 16), version: fs.readFileSync(path.join(R, 'VERSION'), 'utf8').trim(), core: needs(core), names, tables, parts: list }).replace(/\},\{"at"/g, '},\n{"at"') + '\n');
const page = fs.readFileSync(path.join(R, 'game/index.html'), 'utf8'), css = [...page.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1].trim()).join('\n'), html = /<main id="stage">[\s\S]*?<\/main>/.exec(page)[0];
fs.writeFileSync(path.join(R, 'slim/page.mjs'), `// Made by tools/slim.mjs from game/index.html\nexport const css = ${JSON.stringify(transformSync(css, { loader: 'css', minify: true }).code.trim())};\nexport const html = ${JSON.stringify(html)};\n`);
console.log(`slim/kit.min.js ${(banner.length + Buffer.byteLength(out)) >> 10}KB, ${parts.length} parts, ${list.filter(p => p.stay).length} always stay`);
if (process.argv.includes('-v')) { const nm = i => parts[i].names[0] || '?', sz = p => p.at[1] - p.at[0]; const w = process.argv.slice(3), line = i => src.slice(Math.max(0, i - 90), i + 50).replace(/\n/g, '⏎'); for (const x of w) { const go = n => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(go); if (!n.type || core.kids.some(k => n.start >= k.node.start && n.end <= k.node.end) || weak.some(([a, b]) => n.start >= a && n.end <= b)) return; if (n.type === 'Identifier' && n.name === x || n.type === 'Literal' && typeof n.value === 'string' && n.value.split(/\W/).includes(x)) console.log(x, '|', line(n.start)); for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') go(n[k]); }; go(top); } console.log('core keeps:', needs(core).filter(i => !/^(fn|data)$/.test(parts[i].kind)).map(nm).join(' ')); console.log('large and always there:', parts.filter(p => p.stay && !p.says).sort((a, b) => sz(b) - sz(a)).slice(0, 25).map(p => sz(p) + ' ' + txt(p.node).slice(0, 50).replace(/\n/g, ' ')).join('\n')); }
