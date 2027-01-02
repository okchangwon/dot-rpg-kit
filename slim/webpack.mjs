/* webpack.config.js: module: { rules: [{ test: /slim[\\/]kit\.min\.js$/, use: 'dot-rpg-kit/webpack' }] }
   Does nothing in development mode. In production, only what the game uses stays. Options: { story, keep, unchecked } */
import { isKit, small } from './bundle.mjs';
export default function (code) {
  const done = this.async(); if (this.mode === 'development' || !isKit(this.resourcePath)) return done(null, code); this.cacheable(false);
  (async () => {
    const get = this.getResolve(), root = this.rootContext, e = this._compiler.options.entry, L = typeof e === 'function' ? await e() : e, start = []; for (const k in L) for (const n of L[k].import || []) start.push(await get(root, n));
    const r = await small(root, start, (n, f) => get(f.slice(0, Math.max(f.lastIndexOf('/'), f.lastIndexOf('\\'))), n), this.getOptions()); r.files.forEach(f => this.addDependency(f)); if (r.say) console.log(r.say); return r.code;
  })().then(c => done(null, c), done);
}
