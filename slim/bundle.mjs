/* Shared by the Vite plugin and the webpack loader: collects the story from the project's own files and makes the kit small */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url'; import { pick } from './pick.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), STATE = 'dot-rpg-kit.json', clean = f => f.split('?')[0];
export const isKit = id => { try { return path.basename(clean(id)) === 'kit.min.js' && fs.realpathSync(clean(id)) === fs.realpathSync(path.join(HERE, 'kit.min.js')); } catch { return false; } };

/* Everything the starting files import, except packages. resolve(name, from) → file or nothing */
async function gather(start, resolve) {
  const seen = new Map(), todo = [...start]; while (todo.length) {
    const f = clean(todo.pop() || ''); if (!f || seen.has(f) || /[\\/]node_modules[\\/]/.test(f) || f.startsWith(HERE + path.sep) || !/\.(m?[jt]sx?|cjs|json|vue|svelte|html)$/.test(f) || !fs.existsSync(f)) continue;
    const t = fs.readFileSync(f, 'utf8'); seen.set(f, t); for (const m of t.matchAll(/\b(?:from|import|require|src)\s*[(=]?\s*['"]([^'"\n]+)['"]/g)) { let r = null; try { r = await resolve(m[1], f); } catch { } todo.push(r || (/^[./]/.test(m[1]) ? path.resolve(path.dirname(f), m[1]) : '')); }
  } return seen;
}
/* o: { story: files to read instead of following imports, keep: names, unchecked: true }. Returns { code, files, say } */
export async function small(root, start, resolve, o = {}) {
  const own = o.story ? [].concat(o.story).map(f => path.resolve(root, f)) : start, files = await gather(own, resolve), text = [...files.keys()].sort().map(f => files.get(f).replace(/\r\n/g, '\n')).join('\n'), parts = JSON.parse(fs.readFileSync(path.join(HERE, 'parts.json'), 'utf8')), kit = fs.readFileSync(path.join(HERE, 'kit.min.js'), 'utf8').replace(/\r\n/g, '\n');
  const mark = crypto.createHash('sha256').update(parts.from + text).digest('hex').slice(0, 16), state = path.join(root, STATE), mode = process.env.DOT_RPG_KIT; let was = {}; try { was = JSON.parse(fs.readFileSync(state, 'utf8')); } catch { }
  const go = (level, keep, check) => pick(kit, parts, { story: text, platform: text, keep: [...(o.keep || []), ...keep], level, check });
  if (mode) { fs.writeFileSync(process.env.DOT_RPG_KIT_OUT, JSON.stringify({ root, mark })); return { code: go(mode === 'whole' ? 0 : 2, (process.env.DOT_RPG_KIT_KEEP || '').split(',').filter(Boolean), true), files: [...files.keys()], say: '' }; }
  const sure = o.unchecked || was.story === mark, code = go(sure ? 2 : 1, was.story === mark ? was.keep : []);
  return { code, files: [...files.keys(), state], say: `dot-rpg-kit: ${Math.round(Buffer.byteLength(kit) / 1024)}KB → ${Math.round(Buffer.byteLength(code) / 1024)}KB` + (sure ? '' : `. All art and sounds are in it until the story is tried: npx dot-rpg-kit check "<build command>" <output folder>`) };
}
