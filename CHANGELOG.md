# Changelog

Versions follow `major.minor.patch`. Until 1.0, a new minor version may change how stories are written. If it does, the change is listed here.

To move a game to a newer version, replace `game/dot-rpg-kit.js` and `game/index.html`, and keep your `story.js` and platform files.

## 0.1.0 (2026-12-31)

First release.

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
