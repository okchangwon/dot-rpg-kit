# Automated tests

You need Python and Playwright (`pip install playwright pillow`, `playwright install chromium`). For the server tests, run `npm install` in `examples/server/` first. Temporary files go to `/tmp`. Most tests run the Korean interface, and `lang.py` and `guide.py` cover both languages.

| File | What it checks |
|---|---|
| `play.py` | The sample story from start to end, whether every map can be crossed, the editor, the asset browser |
| `slim.py` | The small kit draws and plays the same as the whole one, one thing at a time (`--all` for everything), and Python and JavaScript cut it the same way |

| `maps.py` | Generated towns and wild maps in many shapes: every gate, door and open spot can be reached |
| `lang.py` | Starting language, switching, asking the first time, missing translations |
| `guide.py` | Plays the guide's own code for maps, items, quests and events, in both languages |
| `agents.py` | The game inside `AGENTS.md`, the starter game and the game checker itself, and whether `docs/IDS.md` is up to date |
| `docs.py` | Whether the other code in the guide runs |
| `save.py` | Slots, autosave, save codes, custom storage, the live room (simulated) |
| `savemode.py` | The four ways of saving, forced live saving in co-op, failures and retries |
| `coop.py` | Three tabs hunting together and handing over the host |
| `platform.py` | Pickle-like limits, saving on a backend, co-op over a slow channel, server rules over HTTP, a Muse page and Muse actions (simulated) |
| `menu.py` | The two menus, shortcuts, new-item dots, holding the skill button, older `system.menu` lists |
| `modern.py` | Six ways to cross between worlds, outfits on maps, the notice window, the past version of a place |
| `indoor.py` | Shop interiors: paths, changing the room and the lines, making and strengthening, a night at the inn |
| `yard.py` | The practice yard: every skill ready, dummies that don't fall, everything back to normal on the way out |
| `slots.py` | Skill slots: filling, picking, swapping, taking out, holding, keys, older saves |
| `skills.py` | Every skill alone, in co-op and on the server: damage, states, movement, help, and that a barrier breaks |
| `skill_sheet.py` | Not a test: one picture of every skill in use, as in the README |
| `server.py` | Two players, refused cheats, continuing after a restart. Also rebuilds `world-sample.json` |
| `server_boss.py` | Defeat, a boss, quest rewards, load |
| `shop.py`, `server_shop.py` | Shop quantities, comparison, wearing, selling, refusing odd amounts |
| `skin.py` | The main screens in all five skins, and a custom frame |

Screenshots are left in `tools/test/shot/`.
