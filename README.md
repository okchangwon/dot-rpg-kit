<div align="center">

# Dot RPG Kit

**Draw a map, write a story, and you have a pixel-art RPG**

Art, sound, combat, shops, quests, saving and co-op are all built in.<br>
No libraries and no image files. It runs straight in the browser.

<img src="docs/images/battle.gif" width="600" alt="A swordsman, a mage, an archer and a cleric fight a dragon by a starlit lake with arrows, a whirlwind, a meteor and pillars of light">

**[▶ Play it now](https://okchangwon.github.io/dot-rpg-kit/?lang=en)** · [Five Heroes (Korean)](https://okchangwon.github.io/dot-rpg-kit/five/?lang=en) · [Woke Up as the Hero](https://okchangwon.github.io/dot-rpg-kit/awake/?lang=en) · [Playground](https://okchangwon.github.io/dot-rpg-kit/kit/?lang=en)

**English** · [한국어](README.ko.md) · [日本語](README.ja.md) · [简体中文](README.zh.md)

[Quick start](#quick-start) · [Guide](docs/GUIDE.md) · [Run it anywhere](docs/PLATFORM.md) · [Assets](docs/ASSETS.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [License](#license)

</div>

## What's inside

- 🎨 **Assets drawn in code**: 31 characters, 34 monsters (6 bosses), 219 objects, 60 terrains, 112 items, 71 effects
- 🗺️ **Map editor**: paint with a finger and edges join by themselves. 14 themes and 8 kinds of town can generate a map for you
- ⚔️ **Ready-made game systems**: real-time combat, 36 skills, four classes, equipment, shops, quests, dialogue, day and night, weather
- 🎵 **Sound**: 17 music tracks and 41 sound effects, all synthesized live. Write new tunes as text
- 🪵 **Pixel window skins**: wood, parchment, stone and spellbook, or your own frame
- 🌏 **Four languages**: English, Korean, Japanese and Simplified Chinese. Make your game in one, or in several and let players choose
- 💾 **Your choice of saving**: by the player, automatic, live, or none
- 👥 **Playing together**: co-op with friends, or grow into an online game where a server decides
- 🤖 **Ready for AI agents**: rules, design notes and a checker, so a one-line request can become a finished game
- 📦 **Runs anywhere**: your device, static hosting, a Pickle mini-app, a Muse space, a claude.ai artifact, your own server

<img src="docs/images/worlds.png" alt="The village by day, at sunset and at night, a snowfield and an autumn forest">

## Quick start

```bash
git clone https://github.com/okchangwon/dot-rpg-kit.git
cd dot-rpg-kit
```

No git? [Download the zip](https://github.com/okchangwon/dot-rpg-kit/archive/refs/heads/main.zip) instead. There is nothing to install. Open a file in your browser.

| File | What it is |
|---|---|
| `kit.html` | Sample game, map editor, look designer, asset browser and guide |
| `game/index.html` | Your game. It runs the story in `game/story.js` |

## Let an AI agent make it

You don't have to write code. Open this folder in a coding agent (Claude Code, Codex, Cursor and so on) and say what you want:

> Make a cozy 15-minute game about a cat who lost its bell.

> A spooky story in a snowy village. The monster should turn out to be kind.

> Add a side quest about the fisher, and make the boss easier.

The agent finds its instructions in [`AGENTS.md`](AGENTS.md): plan first, use only what exists, then check. Two things help it make something good:

- [**Design notes**](docs/DESIGN.md): story shapes, quest twists, level design patterns and fight balance, each with how to use it here. Worth reading for people too
- **A checker**: `python3 tools/check.py` finds places that can't be reached, names that don't exist, quests that can't be finished and unfair fights. It then plays every conversation and event, and saves pictures of each map

Without Python, open `game/index.html#check` in a browser for the first part.

## Your first game

Replace `game/story.js` with this and open `game/index.html`.

```js
window.STORY = K => {
  const field = K.autoMap('meadow', 28, 34, 3);      // theme, width, height, variation
  return {
    id: 'my-game', languages: ['en'], title: 'My First Game',
    start: { map: 'home', at: field.entry, hour: 10 },
    hero: { sprite: 'rogue', name: 'Harin', hp: 30, mp: 12, atk: 4 },
    quests: { first: { name: 'A Small Favor', steps: ['Collect 2 jelly'], need: { jelly: 2 }, reward: { gold: 50 } } },
    maps: {
      home: {
        name: 'First Field', layout: field,
        monsters: [{ type: 'slime', at: field.spots[1], count: 3 }],
        npcs: [{ id: 'isak', sprite: 'farmer', at: [field.entry[0], field.entry[1] - 3], talk: async g => {
          if (!g.quest('first')) { await g.say('isak', 'Could you bring me 2 slime jellies?'); g.quest('first', 1); }
          else if (await g.questDone('first')) await g.say('isak', 'Thank you!');
          else await g.say('isak', 'Any jelly yet?');
        } }]
      }
    }
  };
};
```

The guide walks through each part, with code you can paste:

| I want to… | Read |
|---|---|
| Draw maps and connect them | [Drawing maps](docs/GUIDE.md#drawing-maps) |
| Make weapons, potions and story items | [Making items](docs/GUIDE.md#making-items) |
| Give the player something to do | [Making quests](docs/GUIDE.md#making-quests) |
| Stage scenes, traps and locked doors | [Making events](docs/GUIDE.md#making-events) |
| Look up a command | [Commands for events](docs/GUIDE.md#commands-for-events) |
| Look up a name | [Built-in names](docs/IDS.md) |
| Make the story and maps better | [Design notes](docs/DESIGN.md) |

For a longer example, see [`game/story-sample.js`](game/story-sample.js).

<img src="docs/images/tools.png" alt="Map editor, look designer, and the monster and object browsers">

## Languages

```js
languages: ['en'],          // English only. Write plain text
languages: ['ja'],          // one language: 'en', 'ko', 'ja' or 'zh' (Simplified Chinese)
languages: ['en', 'ko'],    // several. The player can switch in Settings
askLanguage: true,          // ask once, the first time the game starts

title: { en: 'My First Game', ko: '나의 첫 게임' },   // with several, give each
```

Menus, item names and monster names follow along. With several, the game starts in the language of the player's device. The Japanese and Chinese have not been read by a native speaker yet, so corrections are very welcome. More in [Languages](docs/GUIDE.md#languages).

## Make it your own

Equipment slots, stats, menus, formulas, colors and window shapes live in `STORY.system`. You can also change them by eye in the **Look** tab of `kit.html` and copy the code.

```js
system: {
  slots: { weapon: 'Weapon', body: 'Outfit', ring: 'Ring', pet: 'Pet' },
  stats: { luck: { name: 'Luck', base: 5, grow: 1 } },
  theme: { skin: 'parchment' },            // wood, parchment, stone, tome, plain
  save:  { mode: 'live' }                  // manual, auto, live, none
}
```

<img src="docs/images/screens.png" alt="Dialogue, bag, status and shop screens">
<img src="docs/images/skins.png" alt="Wood, parchment, stone and spellbook skins">

Stories that move between our world and another are covered too: modern clothes, a small flat, a night street, and six ways to cross over.

<img src="docs/images/modern.png" alt="A small flat, a night street, a magic circle and the same street years earlier">

36 skills: spells, swordplay, martial arts, archery and support, each with its own picture, effect and sound. You can also put together your own in `STORY.skills`.

Four classes come ready: swordsman, mage, archer and cleric, each with its own stats, gear, skills and way of attacking. They are only defaults. Change any number, add your own, or make a game without classes ([guide](docs/GUIDE.md#classes)).

<img src="docs/images/skills.png" width="620" alt="All 36 skills in use, each with its own effect">

## Publishing

The story stays the same. Pick where it goes, and you get a single HTML file under `dist/`.

```bash
python3 tools/pack.py local     # static hosting, or a web view in an app
python3 tools/pack.py pickle    # Pickle mini-app
python3 tools/pack.py muse      # Muse space
python3 tools/pack.py server    # your own server
```

The file holds only what your game uses, so a small game stays small: the starter game is 453 KB instead of 856. Vite and webpack work too: `npm i github:okchangwon/dot-rpg-kit`. See [Only what the game uses](docs/PLATFORM.md#only-what-the-game-uses).

| Playing together | Good for | Cheating |
|---|---|---|
| Peers share their state | Co-op for 2 to 4 friends | Not prevented. Play with people you trust |
| The server decides | Online games | Movement, combat, gold and items are checked by the server |

[Run it anywhere](docs/PLATFORM.md) explains how to connect saving, login and networking to your own service. You can build the server with anything you like, and there is a working example in [`examples/server`](examples/server/README.md).

## Folders

```
game/       your game (edit story.js and platform.js)
kit.html    the tools
src/        source of the engine and assets
assets/     PNG files and JSON coordinates for use in other engines
docs/       guide, design notes, built-in names, platforms, asset formats (Korean in docs/ko/)
examples/   example online server (Node.js)
tools/      build, packing, game checker, automated tests
```

After changing `src/`, run `python3 tools/build.py` to rebuild `kit.html` and `game/`.

## Current state

- Tests run automatically in desktop Chromium at phone size. Real Android and iOS devices, Pickle and Muse have not been tested enough yet
- The layout is made for portrait screens
- `examples/server` is a starting point. Its README lists what a public service still needs
- Code comments in `src/` are mostly in Korean

## License

- **Code**: [MIT](LICENSE)
- **Art, sound and map data**: [CC0 1.0](LICENSE-ASSETS). No credit needed. This covers the files in `assets/` and the pictures and sounds that the code in `src/` produces

Games made with this kit belong to the people who make them, and commercial use is fine. The copyright notice that MIT asks for sits at the top of the engine file, so it travels along when you pack with `tools/pack.py`. Just don't delete it.

The art and sound were made in code together with an AI (Claude).

## Contact

okchangwon · [punchto@gmail.com](mailto:punchto@gmail.com)

For bugs and suggestions, please open an [issue](../../issues) so others can see it too.
