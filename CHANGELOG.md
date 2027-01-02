# Changelog

Versions follow `major.minor.patch`. Until 1.0, a new minor version may change how stories are written. If it does, the change is listed here.

To move a game to a newer version, replace `game/dot-rpg-kit.js`, `game/dot-rpg-kit.d.ts` and `game/index.html`, and keep your `story.js` and platform files.

## Unreleased

- Quests show the way. Progress such as 2/3 appears at the top by itself. Write `from` and `to` on a quest and a ! marks who asks, a ? marks who to tell, and an arrow points to the next place, through exits to other maps. `main: true` sets the story quest apart from side quests by color, size and place. Players pick which quest to follow and see the reward in the Quests tab. `system.quest` turns each part off, or shows the arrow only to players who are lost
- The top of the game screen is out of its boxes: the hero's face in a round medal, HP and MP as gauges that run out of it, round buttons that match the ones below, and outlined text for gold and the quest. It follows the window skin. `system.hud.face: false` takes the face away. A million gold or more is shown as 1.2M (`system.hud.short: false` for every digit), and the status screen has the exact amount
- Packed games hold only what they use. `tools/pack.py` leaves out the art, monsters, items, skills, music, maps and features a story doesn't need, after playing every scene and drawing every map to make sure nothing changed. The starter game goes from 856 KB to 453 KB. `keep: ['name']` in the story keeps something, `--whole` turns it off. When you move a game to this version, bring `slim/` and `tools/` along
- The kit works with Vite and webpack: `import { boot } from 'dot-rpg-kit'`, one line of configuration, and `npx dot-rpg-kit check` to try the small game. Examples are in `examples/vite` and `examples/webpack`
- Classes: Swordsman, Mage, Archer and Cleric, each with its own stats, growth, skills by level, gear and basic attack. `hero: { job: 'mage' }` starts as one and `await g.job()` lets the player choose. They are defaults: change any part in `STORY.jobs`, add your own or leave them out. Games without classes play as before
- `tools/check.py` answers the class screen, so a story that opens it can be checked to the end
- The basic attack can be changed in a class, on a weapon or in `system.attack`: shooting arrows or magic, reach, speed, which stat it uses, MP back on each hit
- 14 new items for bows and staffs, two bow skills (`pierce`, `volley`), and drawing a bow and raising a staff. `tools/balance.py` lets every class fight the same enemies and compares them
- Chain Lightning now takes 1.6 seconds to come back, Barrier takes 24 and absorbs about a third less, and Light Pillar is a quarter weaker. They were far ahead of the others
- Skill effects have depth. Magic circles lie on the ground, and spikes, pillars and wind go behind or in front of the hero, monsters, trees and houses, depending on where they stand. They used to be drawn on top of everything
- The whirlwind opens into a round mouth, and light pillars, lightning, meteors and fire fade out at the top. They used to end in a straight line
- Ten new skills for fighters, 34 in all. Swordplay: Sword Wave, Flurry, Leaping Slam, Counterstrike. Martial arts: Rapid Fists, Rising Fist, Flying Kick, Palm Blast, Focus. Archery: Arrow Rain. They grow with attack
- Skills have a `kind`, and the Skills tab groups them by it. `system: { needWeapon: true }` asks for the right weapon
- New parts for your own skills: `combo`, `leap`, `air`, and `firm` and `counter` in `buff`
- Skills cool down, each on its own, and the button fills up like a clock. Another skill can follow after a quarter of a second, so freezing and then striking works. Left out, the time fits the effect. Set it with `cool: 5`, or turn it off with `cool: 0`. `chant: 0.8` adds a chant that a hit breaks
- A frozen or dizzy enemy that also falls asleep no longer wakes at the first hit
- `?lang=en` at the end of the address picks the language, so a link can choose it. Switching in Settings still works and updates the address
- `STORY.words` keeps translations in a table, for stories already written in one language: `words: { en: { '고마워!': 'Thank you!' } }`
- Walking into another map no longer stops for a moment on slower phones. The maps next door are prepared a little at a time while you play, and drawing a map takes about 30% less time. Maps look exactly the same
- Editors such as VS Code suggest commands, fields and built-in names in `story.js` and underline misspelled ones. New files: `game/dot-rpg-kit.d.ts` and `game/jsconfig.json`. An older story needs the line `/** @returns {Story} */` above `window.STORY`
- `python3 tools/test/run.py` runs every test and says which ones failed. GitHub runs them on every push and pull request
- The two wyverns are redrawn from every side: real wings with an arm, fingers and skin between them, a belly that runs from neck to tail, and a head that looks the part
- Japanese and Simplified Chinese: menus, items, monsters, skills, the map editor and the other tools, with `languages: ['ja']` or `['zh']`. `README.ja.md` and `README.zh.md` are new. Not yet read by native speakers, so corrections are welcome
- Japanese and Chinese lines break between characters and use fonts with the right shapes
- `tools/pack.py` leaves out menu translations the story doesn't list, so packed games are smaller
- Monster levels: write `lv: 12` on a monster, or in `g.battle`, and its HP, attack, defense, experience and gold fit a hero of that level. Alone, in co-op and on a server. A server of your own needs the new `server.js` and a new world file
- The story checker guesses the hero's level on every map and measures each fight there, battles inside events too, instead of with the hero as the game begins. `level: 12` on a map corrects the guess
- 24 skills instead of 6: ice lance, blizzard, chain lightning, meteor, earthquake, leaf blades, tidal wave, poison mist, dark vortex, life drain, spinning slash, dash strike, blink, lullaby, spring rain, barrier, battle cry and tailwind are new. Enemies can be frozen, dizzy, asleep or slowed, and active help shows under the HP bar
- Up to four skill buttons around the attack button. Pick a slot and tap a skill in the Skills tab, or press 1 to 4. New skills fill empty slots by themselves, and `system.skillSlots` sets the number
- Shops you can walk into: `K.indoor('weaponshop' | 'smithy' | 'inn' | 'apothecary' | 'store', { … })`. The layout, keeper, every line, goods and prices can each be changed, or left as they are. 16 new indoor objects
- `g.forge` makes gear from materials and strengthens it to +1, +2, +3. `g.inn` is a night's sleep with a morning after. Both work on a server, which lists such shops by itself
- The lantern village has an inn and a smithy to go into
- A practice yard in the lantern village sample: talk to Master Sol to try all 24 skills on dummies that never fall. `g.practice(map, at, face)` and `g.skillSlots(list)` make one in your own game, with the monsters `dummy` and `dummy_red`
- The MP cost on a skill button has a small drop next to it
- Every skill has its own picture on an element color, its own sound, and effects much larger than before: magic circles, a falling rock, a wave that rolls ahead. Effects can now be any size (`w`, `h`, `n`)
- `STORY.skills` makes new skills from parts. They run from one file, `54-skill.js`, alone, in co-op and on servers. A server of your own needs that file and the new `skill` command from the example
- Ice Spikes now freeze, and Heal reaches friends nearby
- Redrew the staffs, wand, ethers, meat, egg, cup noodles, earphones, cape, firewood, fang and shell
- Modern scenes: eight people in hoodies, uniforms and suits, all able to fight, `K.autoMap('room')` and `K.autoMap('street')` with `era: 'past'`, about 40 new objects, 5 buildings, 12 kinds of ground, 8 items, a tune and 5 sounds
- `g.cross(look, map, at, face)` moves between worlds in six ways, `outfit` on a map changes the hero's clothes there, and `g.notice(title, lines)` opens a window like a message from a game
- Fireflies appear earlier in the evening and glow brighter. `flies` on a layout turns them off or keeps them to some rows
- Fewer fireflies, so evenings run smoothly: 14 on High, 8 on Medium, none on Low. It was 44 on every setting
- The samples open at dusk, and so does a game that doesn't set `hour`. The checker suggests it when a game opens in plain daylight
- Two menus instead of one. The bag button opens the bag, status, skills and quests. The menu button (≡) opens saves, co-op, settings and Start over. `system.menu` still decides the tabs and their order: `skill` is new, and your own tab goes to the ≡ side with `group: 'system'`. Without `skill` in the list, skills stay in the status tab as before
- Shortcuts: tap the HP bar for status, tap the current task for quests, hold the skill button for skills. A red dot marks new items, quests and skills
- The bag always shows at least 20 slots, so it no longer looks like it holds only five. It has never had a limit
- `K.autoRoad(theme, 0, 0, number, { from, to, stops })` makes a short road between two places, with two or three stops such as a bridge, a camp or a broken cart
- The story checker says so when a town's edge opens straight into a cave or dungeon, or when every way out of town is a dead end
- The lantern village sample has a road between the village and the forest, and `AGENTS.md` explains how to make a journey
- The starter story opens with a prologue that explains what to write there, and the lantern village sample has a short one of its own
- Settings now show only what players need: language, sound, graphics quality and reduced motion, kept on the device. Time, weather and effect switches moved to a makers' section, shown in `kit.html` or with `#dev` at the end of a game's address. `system.settings` chooses the items
- `tools/pack.py` writes the game's title and language into the page, so stores and link previews don't show "My game"
- Saves keep their time as text such as `2027-01-01T00:00:00.000Z`. Positions and hours are rounded to three decimals. Older saves still load
- Save codes are off by default. Turn them on with `system.save.export: true`
- `K.autoTown`: eight kinds of town that start from the ground, such as a harbor, a hillside or an island, with `doors` and a `landmark`
- 18 more buildings told apart by shape, not color: longhouse, three-story townhouses, house on stilts, mud brick and domed houses, warehouse, barn, lighthouse, chapel, round hut, mushroom house, snow house, manor, ruin and snowy roofs. Each kind of town and climate has its own
- `K.autoMap` takes `{ from, to, path }` for the sides you enter and leave by and the shape of the road. Without it, maps come out exactly as before. Every generated map has `gates`, joined with `K.gate`
- The checker points out towns that look alike, and agents have rules for making each map its own place
- Fixed: recoloured heroes had no sword motion and could attack without a pause, autosave could be skipped, the camera could start off the map after loading, exits did not open until the map was reloaded

## 0.1.0 (2026-12-31)

First version.

- Assets drawn in code: 23 characters, 32 monsters, 146 objects, 48 terrains, 90 items, 28 effects, 16 music tracks, 27 sound effects
- Map editor with 14 themes, look designer, asset browser
- Real-time combat, skills, equipment, shops, quests, events, day and night, weather
- Games in English, Korean or both
- Four ways of saving: by the player, automatic, live, none
- Playing together, by sharing state or with a server that decides
- Platforms: device, static hosting, Pickle, Muse, claude.ai artifact, your own server
- For AI agents: `AGENTS.md`, design notes, a list of every built-in name, and a game checker (`tools/check.py`)
- Guide in English and Korean

Not tested enough yet: real Android and iOS devices, and the Pickle and Muse apps.
