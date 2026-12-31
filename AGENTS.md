# Making a game with Dot RPG Kit

Instructions for AI agents. The person asking may not write code, so you do the designing, the writing and the checking. If you were asked to change the kit itself, read [CONTRIBUTING.md](CONTRIBUTING.md) instead.

## Work in this order

1. **Understand the request.** If it is one line, fill the gaps yourself. Ask at most two questions, and only when the answer would change the whole game. Use the person's language for the game and for talking to them.
2. **Plan before writing code.** Read [docs/DESIGN.md](docs/DESIGN.md), then write a short plan: the story in three sentences, the maps, the prologue, the quest steps, the twist, the last scene, the epilogue. Show it in a few plain lines and carry on, unless they asked to approve it first.
3. **Write `game/story.js`.** Look up commands in [docs/GUIDE.md](docs/GUIDE.md) and every id in [docs/IDS.md](docs/IDS.md). `game/story-sample.js` is a longer example.
4. **Run `python3 tools/check.py`** and fix everything under FIX. Read LOOK AT and SUGGESTIONS and decide. Run it again until it is clean.
5. **Look at the pictures** in `dist/check/`: is there something to see on the first screen, is the path clear, are things spread out?
6. **Read all the dialogue once more** as the player, and cut a third of it.
7. **Hand it over**: how to open it (`game/index.html`), what it is about, how long it takes, and one or two ideas for what to add next. Pack it with `python3 tools/pack.py <place>` when they say where it goes ([docs/PLATFORM.md](docs/PLATFORM.md)).

If you can't run Python or a browser, open `game/index.html#check` where you can, or go through the checklist below by hand and tell the person it hasn't been run.

## Size, unless they say otherwise

15 to 20 minutes of play. 3 to 5 maps, 5 to 8 people, one main quest of 3 to 5 steps, 1 or 2 side quests, one boss, one ending. Finish a small game before making a big one. For a bigger one, build and check one chapter at a time.

## Files

- Edit: `game/story.js`, and `game/platform*.js` when connecting a service. Music files go in `game/music/`
- Never edit: `game/dot-rpg-kit.js`, `game/index.html`, `kit.html`. They are generated
- Everything the game needs comes from the kit. No outside images, fonts, libraries or requests
- Write original characters, names, places and lines. If someone asks for a well-known game or character, make something new with the same feeling

## Rules that prevent most bugs

- Use only ids from `docs/IDS.md`, or ones you define in `STORY.items`, `STORY.chars` or `STORY.music`. Guessing an id is the most common mistake
- Positions are in tiles from the top left. Use `entry`, `exit` and `spots` from `K.autoMap` instead of guessing. `spots` are open places with room around them, in no particular order: compare their `y` to know what is near the entry
- `entry` is at the bottom of a generated map and `exit` is at the top
- Put `await` before every `g.` command that takes time: `say`, `ask`, `give`, `move`, `battle`, `shop`, `warp`, `wait`, `fade`, `end`
- Give events with `once: true` an `id`. Give the game its own `id`, and don't change it later, or saves are lost
- Each talking person needs a line for before, during and after the quests that touch them
- Start a quest with `g.quest('id', 1)`, finish it with `await g.questDone('id')`. It returns false until `need` and `kill` are met, and it gives the reward itself, so don't give it twice
- Remember things with `g.set('name')`, and read them with `g.flag('name')`
- Use `languages: ['ko']` or `['en']` with plain strings. Only when they want both, write `{ en, ko }` everywhere
- Never leave the player stuck: anything needed to go on must still be obtainable after a mistake or a defeat

## Fights

| When | Hits to defeat it | Hits until the hero falls |
|---|---|---|
| First map | 2 to 3 | 7 or more |
| Middle | 3 to 5 | 5 or more |
| Boss, after the hero has grown | 15 to 30 | 5 or more |

`check.py` prints these for the hero as the game begins. Later maps look harder than they will be, because the hero gains levels and gear. Give a better weapon before the boss, and potions and a save crystal just before its door. Change a single monster with `hp:` where you place it.

## A skeleton that works

Three maps, one quest, a side secret, a boss, an ending. Copy the structure, not the story.

```js
window.STORY = K => {
  const home = K.autoMap('meadow', 24, 24, 3), wood = K.autoMap('forest', 26, 34, 5), cave = K.autoMap('cave', 26, 28, 4);
  const top = m => [m.exit[0] - 1.5, 0, 3, 1], bottom = m => [m.entry[0] - 1.5, m.size[1] - 0.8, 3, 0.8];   // strips to walk onto
  const down = m => [m.exit[0], 2.6], up = m => [m.entry[0], m.size[1] - 2.2];                             // where to arrive
  const far = m => [...m.spots].sort((a, b) => a[1] - b[1]);                                               // spots from top to bottom
  const wf = far(wood), cf = far(cave), last = a => a[a.length - 1];
  return {
    id: 'quiet-well', languages: ['en'], title: 'The Quiet Well',
    start: { map: 'home', at: home.entry, face: 'up', hour: 16 },
    hero: { sprite: 'ranger', name: 'Mira', hp: 36, mp: 12, atk: 4, items: { sword_wood: 1, potion: 2 }, equip: { weapon: 'sword_wood' }, skills: ['wind'] },
    items: { well_stone: { name: 'Humming Stone', icon: ['gem', 'blue'], kind: 'key', price: 0, desc: 'It hums the tune the well used to sing' } },
    quests: {
      well: { name: 'The Quiet Well', steps: ['Ask Dawn why the well went quiet', 'Follow the humming through the forest', 'Bring the stone back to Dawn'], need: { well_stone: 1 }, reward: { gold: 100, exp: 40 } },
      cap: { name: 'Soup for One', steps: ['Bring Isak 2 cap shrooms'], need: { mushroom: 2 }, reward: { items: { sword: 1 } } }
    },
    onStart: async g => {                                                       // the hook, under 20 seconds
      await g.fade(true);                                                       // prologue on a black screen
      await g.say(null, ['The well in this village used to sing at dusk.', 'Until three days ago.']);
      await g.title('The Quiet Well'); await g.fade(false);
      await g.say('hero', "It's dusk. Still nothing."); g.quest('well', 1);
    },
    maps: {
      home: {                                                                   // 1. a safe place, someone who cares, a reason to go
        name: 'Hollow Village', layout: home,
        exits: [{ rect: top(home), to: 'wood', at: up(wood), face: 'up' }],
        chests: [{ at: home.spots[0], item: 'potion' }],
        npcs: [
          { id: 'priest', sprite: 'priest', at: [home.entry[0], home.entry[1] - 4], talk: async g => {
            const s = g.quest('well');
            if (s === 1) { await g.say('priest', ['Someone took the stone from its heart.', 'I heard it humming, up in the forest.']); g.quest('well', 2); }
            else if (s === 99) await g.say('priest', 'Listen. It sings again.');
            else if (g.has('well_stone') && await g.questDone('well')) {        // the change, then the ending
              await g.say('priest', g.flag('kind') ? 'You left it a song of its own? Then nobody is lonely tonight.' : 'You brought it home.');
              g.hour(19); await g.fx('sparkle', 'priest'); await g.say(null, 'The well began to sing.');
              await g.fade(true); g.hour(9); g.weather('petal');                // epilogue: later, what changed
              await g.say(null, 'The next spring.'); await g.warp('home', home.entry, 'up'); await g.fade(false);
              await g.say('isak', g.flag('kind') ? 'Some nights the cave answers. They take turns.' : 'The children sing back to it now.');
              await g.end('The Quiet Well');
            } else await g.say('priest', 'Past the trees. Follow the humming.');
          } },
          { id: 'isak', sprite: 'farmer', at: [home.entry[0] + 3, home.entry[1] - 7], wander: 1, talk: async g => {
            const s = g.quest('cap');
            if (s === 0) { if (await g.ask('My soup needs 2 cap shrooms. My old sword for them?', ['Deal', 'Not now'], 'isak') === 0) g.quest('cap', 1); }
            else if (s === 99) await g.say('isak', 'Best soup in years.');
            else if (await g.questDone('cap')) await g.say('isak', 'Smells right! Swing it well.');
            else await g.say('isak', 'The ones that hop around are the freshest.');
          } }
        ]
      },
      wood: {                                                                   // 2. learn one enemy alone, then in a group, then with a twist
        name: 'Humming Forest', layout: wood,
        exits: [{ rect: bottom(wood), to: 'home', at: down(home), face: 'down' }, { rect: top(wood), to: 'cave', at: up(cave), face: 'up' }],
        signs: [{ at: [wood.entry[0] - 2, wood.entry[1] - 2], obj: 'sign', text: 'Something scratched out the arrow. The scratches are small.' }],
        monsters: [{ type: 'mush', at: wf[wf.length - 4], count: 1 }, { type: 'mush', at: wf[7], count: 2 }, { type: 'spider', at: wf[4], count: 2 }],
        chests: [{ at: wf[9], item: 'shield' }, { at: wf[2], item: 'potion', count: 2 }]
      },
      cave: {                                                                   // 3. rest, then the truth, then the choice
        name: 'Echo Cave', layout: cave,
        exits: [{ rect: bottom(cave), to: 'wood', at: down(wood), face: 'down' }],
        monsters: [{ type: 'bat', at: cf[Math.floor(cf.length / 2)], count: 2 }],
        events: [
          { id: 'rest', at: last(cf), obj: 'save_crystal', label: 'Rest', run: async g => { g.heal(); await g.save(); } },
          { id: 'golem', at: cf[0], obj: 'crystal_blue', label: 'Touch', when: g => !g.flag('met'), run: async g => {
            await g.shake(); await g.say(null, 'The cave wall opens one eye.');
            await g.battle([['golem', [cf[0][0], cf[0][1] + 1.5], { hp: 90 }]]);
            const a = await g.ask('It only wanted to hear a song.', ['Hum it a tune first', 'Take the stone']);
            if (a === 0) { g.set('kind'); await g.fx('music', 'hero'); await g.say(null, 'It hums back, badly. Then it lets go.'); }
            g.set('met'); await g.give('well_stone'); g.quest('well', 3);
          } }
        ]
      }
    }
  };
};
```

## Checklist before you hand it over

- [ ] Something happens in the first 30 seconds, and the player knows what to do next
- [ ] Every fight, chest and person has a reason to be there
- [ ] The first enemy appears alone. Nothing dangerous waits at an entrance
- [ ] There is at least one choice that someone remembers later
- [ ] People say different things after the story moves on
- [ ] There is a surprise in the middle that changes what the goal means
- [ ] Potions and a save point before the boss
- [ ] A prologue of 2 to 4 short lines sets the mood and one question, then the player moves
- [ ] An epilogue shows what changed, and one choice the player made
- [ ] The ending answers the question from the opening, and `g.end` comes after the epilogue
- [ ] `python3 tools/check.py` ends with nothing to fix
