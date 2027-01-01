# Changelog

Versions follow `major.minor.patch`. Until 1.0, a new minor version may change how stories are written. If it does, the change is listed here.

To move a game to a newer version, replace `game/dot-rpg-kit.js` and `game/index.html`, and keep your `story.js` and platform files.

## Unreleased (pickle-demo)

- Party members who follow and fight (`g.party`), human-shaped enemies (`K.defMon`), objective marks and an off-screen arrow (`mark`), `mapDef.tick`, `g.run`
- `g.battle` options `spare`, `until`, `start`, `tick`, and `guard` on a monster. Battles always start on ground the hero can reach
- Quests with `main: true` stay in the tracker. Interior light `dim`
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
