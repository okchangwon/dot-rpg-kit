/* ───────── Languages ─────────
   Text in the source is English. Korean, Japanese and Simplified Chinese are tables in DICT (09-lang-*.js); add another with KIT.addLanguage('fr', { … }).
   tools/pack.py leaves out the tables a game doesn't use
   tr('Save')            engine text → the current language
   tr`Slot ${n}`         text with values. The table key is 'Slot {0}'
   tr({ en, ko })        story text written in several languages → the current one
   Anything without a translation is shown as it is, so a story in a single language can just use plain strings */
const LANGS = { en: 'English', ko: '한국어' }, DICT = {}, onLang = []; let LANG = 'en', appLangs = null;
const isL10n = o => !!o && typeof o === 'object' && !Array.isArray(o) && (LANG in o || 'en' in o || Object.keys(LANGS).some(k => k in o));
const lookUp = s => { const D = DICT[LANG]; if (!D) return s; if (Object.prototype.hasOwnProperty.call(D, s)) return D[s]; const m = /^(.*\D) ?(\d+)$/.exec(s); if (!m) return s; const b = m[1].trimEnd(); return Object.prototype.hasOwnProperty.call(D, b + ' ') ? D[b + ' '] + m[2] : Object.prototype.hasOwnProperty.call(D, b) ? D[b] + ' ' + m[2] : s; };
function tr(x, ...v) { if (typeof x === 'string') return LANG === 'en' ? x : lookUp(x); if (x && x.raw) { let k = x[0]; for (let i = 1; i < x.length; i++) k += `{${i - 1}}` + x[i]; const s = LANG === 'en' ? k : lookUp(k); return s.replace(/\{(\d+)\}/g, (_, i) => v[i]); } if (isL10n(x)) { const r = x[LANG] !== undefined ? x[LANG] : x.en !== undefined ? x.en : x[Object.keys(LANGS).find(k => k in x)]; return r; } return x; }
const trAll = x => [].concat(tr(x)).map(s => tr(s));   // one or several lines
/* Make a name follow the language: o.name is translated every time it is read, o.name$ is what was written */
function lz(o, ...ks) { for (const k of ks) { let raw = Object.getOwnPropertyDescriptor(o, k + '$') ? o[k + '$'] : o[k]; if (raw === undefined) continue; Object.defineProperty(o, k + '$', { get: () => raw, enumerable: false, configurable: true }); Object.defineProperty(o, k, { get: () => tr(raw), set: v => { raw = v; }, enumerable: true, configurable: true }); } return o; }
/* Fixed text on the page: remember the English once, then rewrite it on every change */
const domText = []; function trDOM(root, skip) { const has = s => { const t = s.trim(); return t && Object.values(DICT).some(D => t in D); }, w = document.createTreeWalker(root, 5, n => n === skip || /^(SCRIPT|STYLE)$/.test(n.nodeName) ? 2 : 1); for (let n = w.nextNode(); n; n = w.nextNode()) { if (n.nodeType === 3) { if (has(n.data)) { const s = n.data; domText.push(() => { n.data = s.replace(s.trim(), () => tr(s.trim())); }); } } else for (const a of ['aria-label', 'placeholder', 'alt']) { const s = n.getAttribute(a); if (s && has(s)) domText.push(() => n.setAttribute(a, tr(s))); } } }
const guessLang = t => /[가-힣]/.test(t) ? 'ko' : /[ぁ-んァ-ヶ]/.test(t) ? 'ja' : /[一-鿿]/.test(t) ? 'zh' : 'en';
const storyLangs = s => s && s.languages && s.languages.length ? s.languages : [guessLang(JSON.stringify(s && s.title || ''))];
function firstLang(list) { let k = null; try { k = localStorage.getItem('dot-rpg-kit-lang'); } catch (e) { } if (list.includes(k)) return k; for (const n of navigator.languages || [navigator.language || 'en']) { if (list.includes(n)) return n; if (list.includes(n.slice(0, 2))) return n.slice(0, 2); } return list[0]; }
function setLang(l, keep) { LANG = l; document.documentElement.lang = l === 'zh' ? 'zh-Hans' : l; for (const f of domText) f(); for (const f of onLang) f(l); if (keep) try { localStorage.setItem('dot-rpg-kit-lang', l); } catch (e) { } }
function addLanguage(id, words, name) { DICT[id] = { ...(DICT[id] || {}), ...words }; if (name) LANGS[id] = name; else if (!LANGS[id]) LANGS[id] = id; }
