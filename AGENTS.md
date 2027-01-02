# Making a game with Dot RPG Kit

Instructions for AI agents. The person asking may not write code, so you do the designing, the writing and the checking. If you were asked to change the kit itself, read [CONTRIBUTING.md](CONTRIBUTING.md) instead.

## Work in this order

1. **Understand the request.** If it is one line, fill the gaps yourself. Ask at most two questions, and only when the answer would change the whole game. Use the person's language for the game and for talking to them.
2. **Plan before writing code.** Read [docs/DESIGN.md](docs/DESIGN.md), then write a short plan: the story in three sentences, the maps, the prologue, the quest steps, the twist, the last scene, the epilogue. For each map add one line: its ground, its landmark, and the sides you enter and leave by. No two lines may match. Then write the route in one line, such as `village → road → forest → cave`, with a road wherever a town would touch a cave or dungeon. Show it in a few plain lines and carry on, unless they asked to approve it first.
3. **Write `game/story.js`.** Look up commands in [docs/GUIDE.md](docs/GUIDE.md) and every id in [docs/IDS.md](docs/IDS.md). `game/story-sample.js` is a longer example. Keep the `@returns {Story}` line above `window.STORY`. `game/dot-rpg-kit.d.ts` says what every command and field takes, and if `tsc` is installed, `tsc -p game/jsconfig.json` points out misspelled ones.
4. **Run `python3 tools/check.py`** and fix everything under FIX. Read LOOK AT and SUGGESTIONS and decide. Run it again until it is clean.
5. **Look at the pictures** in `dist/check/`: is there something to see on the first screen, is the path clear, are things spread out? Put the towns side by side: if two could be swapped without anyone noticing, change the ground of one.
6. **Read all the dialogue once more** as the player, and cut a third of it.
7. **Hand it over**: how to open it (`game/index.html`), what it is about, how long it takes, and one or two ideas for what to add next. Pack it with `python3 tools/pack.py <place>` when they say where it goes ([docs/PLATFORM.md](docs/PLATFORM.md)). Packing leaves out what the game doesn't use and tries every scene, so read what it prints.

If you can't run Python or a browser, open `game/index.html#check` where you can, or go through the checklist below by hand and tell the person it hasn't been run.

## Size, unless they say otherwise

15 to 20 minutes of play. 3 to 5 places plus the short roads between them (roads don't count toward the 3 to 5), 5 to 8 people, one main quest of 3 to 5 steps, 1 or 2 side quests, one boss, one ending. Finish a small game before making a big one. For a bigger one, build and check one chapter at a time.

## Files

- Edit: `game/story.js`, and `game/platform*.js` when connecting a service. Music files go in `game/music/`
- Never edit: `game/dot-rpg-kit.js`, `game/dot-rpg-kit.d.ts`, `game/index.html`, `kit.html`. They are generated
- Everything the game needs comes from the kit. No outside images, fonts, libraries or requests
- Write original characters, names, places and lines. If someone asks for a well-known game or character, make something new with the same feeling

## Rules that prevent most bugs

- Use only ids from `docs/IDS.md`, or ones you define in `STORY.items`, `STORY.chars`, `STORY.skills` or `STORY.music`. Guessing an id is the most common mistake. Write ids out whole: one put together while the game runs, like `'go' + 'lem'`, can't be found when the game is packed, so list it in `keep: ['golem']`
- Positions are in tiles from the top left. Use `gates`, `entry`, `exit`, `spots`, and `doors` and `landmark` in towns, instead of guessing. `spots` are open places with room around them, in no particular order: measure from `entry` to know what is near
- Join maps with `K.gate(home.gates.south, 'wood', wood.gates.north)`. Leave by the south and you arrive from the north. `Object.keys(layout.gates)` tells you which sides a map has
- Put `await` before every `g.` command that takes time: `say`, `ask`, `give`, `move`, `battle`, `shop`, `warp`, `wait`, `fade`, `end`
- Give events with `once: true` an `id`. Give the game its own `id`, and don't change it later, or saves are lost
- Each talking person needs a line for before, during and after the quests that touch them
- Start a quest with `g.quest('id', 1)`, finish it with `await g.questDone('id')`. It returns false until `need` and `kill` are met, and it gives the reward itself, so don't give it twice
- Write `main: true` on the quest that carries the story. It turns gold and the player follows it, and the others become side quests in blue
- Show the way: `from: 'isak'` on a quest puts a ! over who asks and a ? when it is time to tell them, and `to: ['forest', 'isak']` points an arrow at each step. Write `null` for a step worth working out alone, and `to: 'cave'` on an event that leads to another map
- Remember things with `g.set('name')`, and read them with `g.flag('name')`
- Use one language with plain strings: `languages: ['en']`, `['ko']`, `['ja']` or `['zh']` (Simplified Chinese). Menus, items and monsters follow. Only when they want several, write `{ en, ja }` everywhere
- Never leave the player stuck: anything needed to go on must still be obtainable after a mistake or a defeat

## A journey, not a menu

The easy habit is a town with a mine to the east and a dungeon to the west. Every place is one step from home, so nothing feels far and nobody has traveled. So:

- **Never open a town's edge straight into a cave, mine, dungeon or castle.** Put a road between: `K.autoRoad('meadow', 0, 0, 1, { from: 'north', to: 'south' })`. It is about two screens long and has two or three stops on it
- **Places lead on to each other.** Town, road, forest, cave is a journey. Town with four doors is a menu. One side branch is enough
- **Every road has one thing to see, one person to meet and one choice to make.** `layout.stops` says where they fit, in order from where you enter. Name what you want: `stops: ['bridge', 'camp', 'cart']`. If a road has nothing to say, leave it out: an empty walk is worse than none
- **The road belongs to the story.** Someone coming back from where the hero is going, a cart that didn't make it, a sign with the destination on it. It is where the player learns what is ahead
- **One or two weak fights, off the path,** and none near either end
- **The land changes on the way.** Fields near home, darker and wilder near the goal. Two roads in one game need different themes or sides
- **Walk it once, maybe twice.** After the goal is reached, open a way back: `g.warp`, a cart driver who offers a ride, or a shortcut that unlocks

## Maps that don't look the same

The easy habit is a cross of roads, a fountain in the middle and four houses in the corners. Every game then opens in the same village. So:

- **Ground first, then roads, then houses.** Ask why people live here: a river, a harbor, a cliff, a market road, a forest, a wall, an island, a ruin. `K.autoTown(kind, 0, 0, number, { look })` starts from that. Use each kind once in a game, and pick the one the story asks for, not the first in the list
- **One landmark per town**, and it isn't always a fountain: `landmark: 'windmill'`
- **Two or three building shapes per town**, and choose by shape before color: a `townhouse_red` and a `longhouse` say different things about a place. Towns pick their own by kind and climate. `roofs: ['longhouse', 'round_hut']` overrides it
- **Wild maps** take `{ from, to, path }`. Change both the sides and the path (`winding`, `fork`, `loop`, `lake`, `switchback`) from map to map. A fork has a `nook`: put something there
- When you draw a town by hand, don't make it symmetrical, and leave the middle for something that belongs to this story
- `check.py` says so when two towns have nearly the same layout

## Show the light first

Lamps, lit windows, water that reflects them, fireflies, a campfire. This is what people remember from the first screen, so let them see it before anything else.

- **Open at dusk or night** unless the story needs the sun: `hour: 19` has a warm sky, lit lamps and the first fireflies. 20 to 22 is full night. Fireflies appear by themselves over grass from about 18
- **Put light where the hero starts**: two lamps, a campfire or a lit window within six tiles, and water close by if the place has any
- **Let it be seen for two seconds.** Fade in on the prettiest spot, then `await g.camera('hero', 2)`, and show the title over the scene, not over black
- **Then use it with care.** Day after a long night, or one small light in a dark cave, says more than lamps everywhere

## Modern scenes

Only when the story asks for them: someone carried into another world, someone who wakes up years earlier, someone inside a game they used to play, someone who goes back and forth. Leave modern things out of an ordinary fantasy.

- `K.autoMap('room')` is a small flat at night, `K.autoMap('street')` a street with a store, flats and a small park. `layout.places.desk`, `layout.doors` and `layout.crossing` say where things happen
- **The same place at another time**: the same number with `{ era: 'past' }`. Everything stands where it stood, but the computer, the TV and the shops are old ones. Let the player notice before anyone explains
- **`await g.cross('light', 'village', [15, 20], 'down')`** moves between worlds. Choose by how it should look, not by what happened: `light` `screen` `sleep` `rewind` `circle` `door`. Never show an accident or an injury. Light and sound are enough. Words said while the screen is covered go in `{ during: async g => { await g.say(null, '…'); } }`
- **Clothes**: start in `hoodie`, `uniform`, `suit` (each with `_f`), and change with `g.sprite('hero')` when the story earns it. All of them can fight. If the hero goes back and forth, write `outfit: 'hoodie'` on the modern maps and the clothes change at the door
- **`await g.notice('Title', ['line', 'line'])`** is a window only the hero can see, for stories about games and rules
- If modern life is only the opening, keep it to one map and two minutes. If the hero returns, treat it as a real place with its own people and quests
- **One thing from the modern side must matter on the other side**: a phone at 3%, a song, a habit, a name

## Shops and inns

- `K.indoor('smithy', { out, … })` makes a room with a keeper and a counter: `weaponshop` `smithy` `inn` `apothecary` `store`. Add a door for it in the town's `exits`, in front of the matching building
- **Make each one belong to this story.** Always write your own `keeper` and `say.hello`, and change the room a little with `without` and `add`. Two or three shops are plenty
- A smithy needs metal to be found: put `ore` and `ingot` in chests, drops or its own `goods`. An inn's `onNight` is a good place for a dream, a noise outside or a visitor

## Fights

| When | Hits to defeat it | Hits until the hero falls |
|---|---|---|
| First map | 2 to 3 | 7 or more |
| Middle | 3 to 5 | 5 or more |
| Boss, after the hero has grown | 15 to 30 | 5 or more |

`check.py` guesses the hero's level on each map and prints these for it. When a monster is too weak or too strong for that place, write `lv:` on it, near the hero's level there: `{ type: 'bat', at, count: 2, lv: 6 }`, or `['golem', at, { lv: 6 }]` in `g.battle`. HP, attack, defense, experience and gold all follow. `hp:` changes only its HP. If a scene carries the hero to a map, or the guess is off, write `level: 6` on the map. Levels should rise along the route, with no map where everything falls in one hit. Give a better weapon before the boss, and potions and a save crystal just before its door.

Give two or three skills over the game, not all at the start, and pick ones that feel different: one that hits, one that moves or protects. Put enemies right after a new skill where it shines, such as a crowd after `chain` or a charging enemy after `blink`. Skills, and how to make your own, are in the guide.

## Classes

Only when the story wants them, such as a player who should choose who to be. `hero: { job: 'mage' }` starts as one, `await g.job()` lets the player choose, and `STORY.jobs` changes the four built-in ones or adds new ones.

- **Choose early and say why it matters.** Put it after the first scene, and let at least two people say something different with `g.isJob('mage')`
- Stats, growth, skills by level, gear limits and the basic attack are all yours to set. Start from a built-in class with `from` and change a few numbers
- Put gear for every class in shops and chests, or only one class finds something to wear: a sword, a staff and a bow at each step. `check.py` guesses the balance from a hero without a class, so after changing numbers run `python3 tools/balance.py 40 jobs.json`

## A skeleton that works

Four maps, one quest, a side secret, a boss, an ending. Copy the structure, not the story.

```js
/** @returns {Story} */
window.STORY = K => {
  const home = K.autoTown('grove', 0, 0, 2, { landmark: 'well' });                                          // the story is about a well in the woods, so the town is too
  const road = K.autoRoad('meadow', 0, 0, 2, { from: 'north', to: 'south', stops: ['cart', 'camp'] });                     // the way there. road.stops: where to put people, in order
  const wood = K.autoMap('forest', 32, 34, 5, { from: 'north', to: 'west', path: 'fork' }), cave = K.autoMap('cave', 30, 28, 4, { from: 'east', to: 'north' });
  const order = m => [...m.spots].sort((a, b) => Math.hypot(a[0] - m.entry[0], a[1] - m.entry[1]) - Math.hypot(b[0] - m.entry[0], b[1] - m.entry[1])); // spots from near the entry to far
  const wn = order(wood), cn = order(cave), deep = cn[cn.length - 1], well = home.landmark.at, door = home.doors[0].at;
  return {
    id: 'quiet-well', languages: ['en'], title: 'The Quiet Well',
    start: { map: 'home', at: [well[0], well[1] + 2.4], face: 'up', hour: 19 },
    hero: { sprite: 'ranger', name: 'Mira', hp: 36, mp: 12, atk: 4, items: { sword_wood: 1, potion: 2 }, equip: { weapon: 'sword_wood' }, skills: ['wind'] },
    items: { well_stone: { name: 'Humming Stone', icon: ['gem', 'blue'], kind: 'key', price: 0, desc: 'It hums the tune the well used to sing' } },
    quests: {
      well: { main: true, from: 'priest', to: ['priest', 'cave', 'priest'], name: 'The Quiet Well', steps: ['Ask Dawn why the well went quiet', 'Follow the humming through the forest', 'Bring the stone back to Dawn'], need: { well_stone: 1 }, reward: { gold: 100, exp: 40 } },
      cap: { from: 'isak', to: 'wood', name: 'Soup for One', steps: ['Bring Isak 2 cap shrooms'], need: { mushroom: 2 }, reward: { items: { sword: 1 } } }
    },
    onStart: async g => {                                                       // the hook, under 20 seconds
      await g.fade(true);                                                       // prologue on a black screen
      await g.say(null, ['The well in this village used to sing at dusk.', 'Until three days ago.']);
      await g.fade(false); await g.title('The Quiet Well');                     // the title over lamps and fireflies
      await g.say('hero', "It's dusk. Still nothing."); g.quest('well', 1);
    },
    maps: {
      home: {                                                                   // 1. a safe place, someone who cares, a reason to go
        name: 'Hollow Village', layout: home,
        exits: [K.gate(home.gates.south, 'road', road.gates.north)],
        chests: [{ at: home.spots[0], item: 'potion' }], signs: [{ at: home.spots[3], obj: 'sign', text: 'Four clearings, four chimneys, one well. Please sing to it.' }],
        npcs: [
          { id: 'priest', sprite: 'priest', at: [well[0] - 1.8, well[1] + 1], talk: async g => {
            const s = g.quest('well');
            if (s === 1) { await g.say('priest', ['Someone took the stone from its heart.', 'I heard it humming, down in the forest.']); g.quest('well', 2); }
            else if (s === 99) await g.say('priest', 'Listen. It sings again.');
            else if (g.has('well_stone') && await g.questDone('well')) {        // the change, then the ending
              await g.say('priest', g.flag('kind') ? 'You left it a song of its own? Then nobody is lonely tonight.' : 'You brought it home.');
              g.hour(21); await g.fx('sparkle', 'priest'); await g.say(null, 'The well began to sing.');
              await g.fade(true); g.hour(9); g.weather('petal');                // epilogue: later, what changed
              await g.say(null, 'The next spring.'); await g.warp('home', [well[0], well[1] + 2.4], 'up'); await g.fade(false);
              await g.say('isak', g.flag('kind') ? 'Some nights the cave answers. They take turns.' : 'The children sing back to it now.');
              await g.end('The Quiet Well');
            } else await g.say('priest', 'South, past the trees. Follow the humming.');
          } },
          { id: 'isak', sprite: 'farmer', at: door, wander: 1, talk: async g => {
            const s = g.quest('cap');
            if (s === 0) { if (await g.ask('My soup needs 2 cap shrooms. My old sword for them?', ['Deal', 'Not now'], 'isak') === 0) g.quest('cap', 1); }
            else if (s === 99) await g.say('isak', 'Best soup in years.');
            else if (await g.questDone('cap')) await g.say('isak', 'Smells right! Swing it well.');
            else await g.say('isak', 'The ones that hop around are the freshest.');
          } }
        ]
      },
      road: {                                                                   // 2. one thing to see, one person, one choice. No fight near either end
        name: 'The Old Road', layout: road,
        exits: [K.gate(road.gates.north, 'home', home.gates.south), K.gate(road.gates.south, 'wood', wood.gates.north)],
        signs: [{ at: road.sign, obj: 'sign', text: 'Humming Forest, half a day south. Someone added: too quiet.' }],
        npcs: [{ id: 'carter', sprite: 'shop', at: road.stops[0].at, talk: async g => {
          if (g.flag('carter')) return g.say('carter', g.quest('well') === 99 ? 'I hear it from the road now.' : g.flag('helped') ? 'Going round by the hills. Thank you.' : 'Still here. Still stuck.');
          await g.say('carter', ['My horse heard something down there and ran.', 'It sounded like a child singing.']); g.set('carter');
          if (await g.ask('Could you spare a potion for my leg?', ['Here', 'I need them'], 'carter') === 0 && g.has('potion')) { g.take('potion'); g.set('helped'); await g.say('carter', 'Then take this. Light is better than a sword in there.'); await g.give('lantern'); }
        } }],
        monsters: [{ type: 'slime', at: road.nook, count: 1, range: 2 }],
        events: [{ id: 'camp', at: road.stops[1].at, obj: null, label: 'Rest', run: async g => { g.heal(); await g.say(null, 'The embers are still warm. Small footprints lead south.'); } }]
      },
      wood: {                                                                   // 3. learn one enemy alone, then in a group, then with a twist
        name: 'Humming Forest', layout: wood,
        exits: [K.gate(wood.gates.north, 'road', road.gates.south), K.gate(wood.gates.west, 'cave', cave.gates.east)],
        signs: [{ at: wn[0], obj: 'sign', text: 'Something scratched out the arrow. The scratches are small.' }],
        monsters: [{ type: 'mush', at: wn[3], count: 1 }, { type: 'mush', at: wn[6], count: 2 }, { type: 'spider', at: wn[9], count: 2 }],
        chests: [{ at: wood.nook, item: 'shield' }, { at: wn[wn.length - 1], item: 'potion', count: 2 }]
      },
      cave: {                                                                   // 4. rest, then the truth, then the choice
        name: 'Echo Cave', layout: cave,
        exits: [K.gate(cave.gates.east, 'wood', wood.gates.west)],
        monsters: [{ type: 'bat', at: cn[Math.floor(cn.length / 2)], count: 2, lv: 3 }],
        events: [
          { id: 'rest', at: cn[0], obj: 'save_crystal', label: 'Rest', run: async g => { g.heal(); await g.save(); } },
          { id: 'golem', at: deep, obj: 'crystal_blue', label: 'Touch', when: g => !g.flag('met'), run: async g => {
            await g.shake(); await g.say(null, 'The cave wall opens one eye.');
            await g.battle([['golem', [deep[0], deep[1] + 1.5], { hp: 90 }]]);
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
- [ ] The first screen shows light: dusk or night, lamps or a fire near the hero, unless the story needs the sun
- [ ] Every fight, chest and person has a reason to be there
- [ ] The first enemy appears alone. Nothing dangerous waits at an entrance
- [ ] No town opens straight into a cave or dungeon, and every road has something to see, someone to meet and a choice
- [ ] No two maps share the same ground, landmark and way through
- [ ] There is at least one choice that someone remembers later
- [ ] People say different things after the story moves on
- [ ] There is a surprise in the middle that changes what the goal means
- [ ] Potions and a save point before the boss
- [ ] A prologue of 2 to 4 short lines sets the mood and one question, then the player moves
- [ ] An epilogue shows what changed, and one choice the player made
- [ ] The ending answers the question from the opening, and `g.end` comes after the epilogue
- [ ] `python3 tools/check.py` ends with nothing to fix
