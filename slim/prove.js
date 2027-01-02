/* scenes: the maps to play, or nothing to only draw. open: play the opening too.
   Runs inside the page of a finished game: plays every conversation and event, and draws every map.
   tools/slim.py and slim/cli.mjs run it in the small game and in the whole one and compare */
async (scenes, open) => {
  const mark = s => { let h = 5381, g = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h = h * 33 ^ c; g = g * 31 ^ c; } return (h >>> 0).toString(36) + (g >>> 0).toString(36); }, r = { maps: {}, errors: KIT.check().errors.map(String), problems: [], skipped: [], played: 0 };
  if (!scenes || open) for (const id in KIT.story().maps) try { r.maps[id] = mark(KIT.overview(id)); } catch (e) { r.maps[id] = String(e.message || e); }   // before the scenes, which can change a map
  if (scenes) { const t = await KIT.tryScenes({ maps: scenes, open }); Object.assign(r, { problems: t.problems, skipped: t.skipped, played: t.played }); }
  r.missing = [...window.__missing || []]; return r;
}
