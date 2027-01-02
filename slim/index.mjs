/* The kit for Vite, webpack and other bundlers.
   import { boot } from 'dot-rpg-kit';
   import story from './story.js';                      // export default K => ({ … }), the same story as window.STORY
   boot(document.getElementById('game'), story);        // third: where it runs, the same value as window.PLATFORM */
import { css, html } from './page.mjs';
export async function boot(root, story, platform = 'auto') {
  if (document.getElementById('play')) throw new Error('dot-rpg-kit: a page can hold one game');
  const s = document.createElement('style'); s.textContent = css; document.head.append(s); if (!root.style.height && root !== document.body) root.style.height = '100%'; root.innerHTML = html;
  window.STORY = typeof story === 'function' ? story : () => story; window.PLATFORM = platform; await import('./kit.min.js'); await window.KIT.boot(document.getElementById('play')); return window.KIT;
}
