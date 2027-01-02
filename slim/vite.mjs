/* vite.config.js: import dotRpgKit from 'dot-rpg-kit/vite'; export default { plugins: [dotRpgKit()] }
   Does nothing while developing. In a build, only what the game uses stays. Options: { story, keep, unchecked } */
import { isKit, small } from './bundle.mjs';
export default function dotRpgKit(o = {}) {
  let root = process.cwd(); const from = new Set();
  return {
    name: 'dot-rpg-kit', apply: 'build', enforce: 'pre', configResolved(c) { root = c.root; },
    resolveId(name, importer) { if (name === 'dot-rpg-kit' && importer) from.add(importer); return null; },
    async transform(_, id) { if (!isKit(id)) return null; const r = await small(root, [...from], async (n, f) => { const q = await this.resolve(n, f, { skipSelf: true }); return q && !q.external ? q.id : null; }, o); if (r.say) console.log('\n' + r.say); this.emitFile({ type: 'asset', fileName: 'dot-rpg-kit.LICENSE.txt', source: r.code.slice(4, r.code.indexOf('*/')) });   // Vite drops comments, and the license has to travel with the code
      return { code: r.code, map: null }; }
  };
}
