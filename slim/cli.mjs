#!/usr/bin/env node
/* npx dot-rpg-kit check "npm run build" dist
   Builds the game twice, whole and small, plays every scene and draws every map in both, and writes what it learned to dot-rpg-kit.json.
   Builds after that leave out what the game doesn't use, until the story changes. Keep the file with the project.
   Needs Playwright: npm i -D playwright && npx playwright install chromium */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const [cmd, build = 'npm run build', out = 'dist'] = process.argv.slice(2), stop = m => { console.error(m); process.exit(1); }; if (cmd !== 'check') stop('npx dot-rpg-kit check "npm run build" dist');
let chromium; try { const m = await import(pathToFileURL(createRequire(path.join(process.cwd(), 'x.js')).resolve('playwright'))); chromium = m.chromium || m.default.chromium; } catch { stop('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium'); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dot-rpg-kit-')), note = path.join(tmp, 'note.json'), HERE = path.dirname(fileURLToPath(import.meta.url)); let run = fs.readFileSync(path.join(HERE, 'prove.js'), 'utf8'); run = run.slice(run.indexOf('async (scenes'));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wasm': 'application/wasm' };
const make = (mode, keep = []) => { execSync(build, { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, DOT_RPG_KIT: mode, DOT_RPG_KIT_KEEP: keep.join(), DOT_RPG_KIT_OUT: note } }); if (!fs.existsSync(note)) stop('The build did not use the dot-rpg-kit plugin. See docs/PLATFORM.md'); const d = path.join(tmp, mode + keep.length); fs.cpSync(out, d, { recursive: true }); return d; };
const b = await chromium.launch(), once = L => [...new Set(L)];
const start = async dir => {
  const pg = await (await b.newContext({ viewport: { width: 390, height: 760 } })).newPage(), errors = []; pg.on('pageerror', e => errors.push(String(e).split('\n')[0])); pg.on('console', m => { if (m.type() === 'error' && !/ERR_|status of 404/.test(m.text())) errors.push(m.text().split('\n')[0]); });
  await pg.route('**/*', r => { const u = decodeURIComponent(new URL(r.request().url()).pathname), f = path.join(dir, u.endsWith('/') ? u + 'index.html' : u); return f.startsWith(dir) && fs.existsSync(f) ? r.fulfill({ path: f, contentType: TYPES[path.extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); });
  await pg.goto('http://game.test/'); await pg.waitForFunction(() => window.KIT && (KIT.g.state || !(document.getElementById('err') || {}).hidden), null, { timeout: 15000 }).catch(() => { }); return { pg, errors };
};
const play = async (dir, scenes) => {   // a few windows at once, each with some of the maps
  const first = await start(dir), ids = await first.pg.evaluate(() => window.KIT && KIT.g.state ? Object.keys(KIT.story().maps) : []), r = { maps: {}, errors: [], problems: [], skipped: [], missing: [], played: 0 }; if (!ids.length) { r.problems = ['the game does not start: ' + once(first.errors).join('; ').slice(0, 300)]; return r; }
  const n = scenes ? Math.min(4, ids.length) : 1, W = [first]; while (W.length < n) W.push(await start(dir));
  await Promise.all(W.map(async ({ pg, errors }, i) => { const q = await pg.evaluate(`(${run})(${JSON.stringify(scenes ? ids.filter((_, k) => k % n === i) : null)}, ${!i})`); Object.assign(r.maps, q.maps); r.played += q.played; for (const k of ['errors', 'problems', 'skipped', 'missing']) r[k] = once([...r[k], ...q[k]]); r.problems = once([...r.problems, ...errors]); await pg.context().close(); })); return r;
};
const wholeDir = make('whole'), whole = await play(wholeDir, false); if (!Object.keys(whole.maps).length) { await b.close(); stop(whole.problems[0]); }
let keep = [], r; for (let i = 0; i < 4; i++) { r = await play(make('check', keep), true); const more = r.missing.filter(x => !keep.includes(x)); if (!more.length) break; keep = [...keep, ...more]; }
let bad = [...Object.keys(whole.maps).filter(m => r.maps[m] !== whole.maps[m]).map(m => `map '${m}' looks different`), ...r.errors.filter(x => !whole.errors.includes(x))]; if (r.problems.length) { const old = (await play(wholeDir, true)).problems; bad = [...bad, ...r.problems.filter(x => !old.includes(x))]; }
await b.close(); const { root, mark } = JSON.parse(fs.readFileSync(note, 'utf8')), file = path.join(root, 'dot-rpg-kit.json'); fs.rmSync(tmp, { recursive: true, force: true });
if (bad.length) { fs.rmSync(file, { force: true }); stop('The smaller game was not the same, so builds keep all art and sounds:\n- ' + bad.slice(0, 8).join('\n- ')); }
fs.writeFileSync(file, JSON.stringify({ story: mark, keep }, null, 2) + '\n'); console.log(`Tried ${r.played} scenes and every map: the same as the whole game. Wrote ${path.basename(file)}. Now build as usual: ${build}`);
if (keep.length) console.log('Kept because a scene asked for them: ' + keep.join(', ')); if (r.skipped.length) console.log(`${r.skipped.length} scenes couldn't be tried, because of their when condition. What they name is kept. If one uses something the story never writes out, add keep: ['name'] to the story:\n- ` + r.skipped.slice(0, 8).join('\n- ') + (r.skipped.length > 8 ? `\n  and ${r.skipped.length - 8} more` : ''));
