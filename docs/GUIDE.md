# Guide

[한국어](ko/GUIDE.md)

<!-- Made by tools/build.py from src/shell.html. Do not edit -->

The same text as the Guide tab in `kit.html`.

- [How to make one](#how-to-make-one)
- [The smallest game](#the-smallest-game)
- [Drawing maps](#drawing-maps)
- [Modern scenes](#modern-scenes)
- [Making items](#making-items)
- [Skills](#skills)
- [Classes](#classes)
- [Shops, smithies and inns](#shops-smithies-and-inns)
- [Making quests](#making-quests)
- [Making events](#making-events)
- [Languages](#languages)
- [Commands for events](#commands-for-events)
- [What goes on a map](#what-goes-on-a-map)
- [Monster levels](#monster-levels)
- [Equipment slots, stats and menus](#equipment-slots-stats-and-menus)
- [Window skins](#window-skins)
- [Making music](#making-music)
- [Animation](#animation)
- [New characters by recoloring](#new-characters-by-recoloring)
- [How saving works](#how-saving-works)
- [Where the game runs](#where-the-game-runs)
- [Playing together](#playing-together)
- [Games that run on a server](#games-that-run-on-a-server)
- [Good to know](#good-to-know)

## How to make one

1. In the **Maps** tab, paint the ground and place trees, houses, characters and monsters.
2. Tap **Walk it** to walk around right away.
3. Tap **Code** and paste the result inside `STORY.maps`.
4. Write dialogue in each character's `talk` and scenes in `events`.
5. Open `game/index.html#check` to find anything that can't be reached or finished.

Not writing code yourself? Open the kit's folder in an AI coding agent and describe the game you want. It follows `AGENTS.md`.

**Names as you type.** Open `game/story.js` in an editor such as VS Code and it offers the commands, fields, monsters and items while you write, and underlines a command it doesn't know. There is nothing to install. Just keep the line `/** @returns {Story} */` above `window.STORY`. If the underlines bother you, set `checkJs` to `false` in `game/jsconfig.json`. The suggestions stay.

## The smallest game

```js
window.STORY = K => {
  const field = K.autoMap('meadow', 28, 34, 3); // theme, width, height, shape number
  return {
    id: 'my-game', languages: ['en'],
    title: 'My First Game',
    start: { map: 'home', at: field.entry, face: 'up', hour: 10 },
    hero: { sprite: 'rogue', name: 'Harin', hp: 30, mp: 12, atk: 4, items: { sword: 1, potion: 3 }, equip: { weapon: 'sword' }, skills: ['wind'] },
    quests: {
      first: { name: 'A first favor', steps: ['Collect 2 slime jellies, then go back to Isak'], need: { jelly: 2 }, reward: { gold: 50, exp: 15 } }
    },
    maps: {
      home: {
        name: 'Starting Meadow', layout: field,
        monsters: [{ type: 'slime', at: field.spots[1], count: 3, range: 5 }],
        npcs: [{ id: 'isak', sprite: 'farmer', at: [field.entry[0], field.entry[1] - 3], talk: async g => {
          if (!g.quest('first')) {
            const a = await g.ask('Could you chase off some slimes?', ['Sure', 'No'], 'isak');
            if (a === 0) g.quest('first', 1);
          } else if (g.quest('first') < 99 && await g.questDone('first')) await g.say('isak', 'Thank you!');
          else await g.say('isak', 'How are the jellies coming along?');
        } }]
      }
    }
  };
}
```

## Drawing maps

Everything happens in the **Maps** tab. Your map is kept on this device while you work.

1. **New / settings**: pick a theme to generate a starting map, or start from blank ground. Size, brightness, weather and music are here too.
2. **Paint**: choose ground, floors, water or walls below and draw with a finger. Edges join by themselves. **Brush** changes the size, and **Fill** fills a whole area.
3. **Place**: tap to put down trees, buildings, props, characters and monsters. **Markers** holds the start position and treasure chests.
4. **Erase** removes the thing you tap. **Undo** goes back up to 40 steps.
5. **Move** scrolls the map. With any tool, two fingers scroll and pinch to zoom.
6. **Walk it** puts the hero on the map so you can check paths and walls.
7. **Code**: copy it, paste it inside `STORY.maps` and rename `my_map`.

Positions are in tiles, counted from the top left: `[8, 5]` is 8 to the right and 5 down. The pasted code still needs three things that you write by hand: dialogue in `talk`, doors in `exits` and scenes in `events`. Chests start with a potion, so change `item` to what you want.

Maps can also be made in code. **Towns** start from the ground, so each kind is walked differently. Use each kind once in a game:

```js
const home = K.autoTown('harbor', 0, 0, 3, { look: 'snow' });   // kind, width, height (0 = its own size), shape number
// kinds: river harbor hill market grove walled island ruins
// options: look (an outdoor theme), landmark: 'windmill', roofs: ['longhouse', 'round_hut'], houses: 4, flip: true
home.doors[0].at;      // in front of the first house. home.landmark.at and home.spots too

const wood = K.autoMap('forest', 30, 34, 5, { from: 'south', to: 'east', path: 'fork' });
// from, to: south north west east. path: winding fork loop lake switchback
wood.nook;             // the end of the side path, a good place for a chest

// a short road to put between a town and a cave, about two screens long
const road = K.autoRoad('meadow', 0, 0, 1, { from: 'south', to: 'north', stops: ['bridge', 'cart', 'camp'] });
// stops: bridge camp cart shrine ruins farm market graves mill watch. Leave them out and it picks three
road.stops[0].at;      // in front of the first stop you reach, a good place for a person. road.sign is a spot for a signpost

exits: [K.gate(home.gates.north, 'road', road.gates.south)]     // leave by the north, arrive from the south
// on the road: exits: [K.gate(road.gates.south, 'home', home.gates.north), K.gate(road.gates.north, 'wood', wood.gates.south)]
```

Dungeons, castles and houses ignore `from`, `to` and `path`. Try the kinds under **New / settings** in the Maps tab.

To join two maps, give each one an exit that points at the other. Put the arrival spot a tile or two away from the exit, or the hero walks straight back.

```js
// in the village: a strip along the top edge leads to the hill
exits: [{ rect: [13, 0, 3, 1], to: 'hill', at: [14, 30], face: 'up' }]
// on the hill: a strip along the bottom edge leads back
exits: [{ rect: [13, 32, 3, 2], to: 'village', at: [14, 3], face: 'down' }]
```

## Modern scenes

For stories that begin in, or return to, our own world. Everything modern is in the **Assets** tab: clothes, rooms, streets, a few items. It looks best at night.

```js
const room = K.autoMap('room', 0, 0, 3), past = K.autoMap('room', 0, 0, 3, { era: 'past' });   // the same room, years earlier
const street = K.autoMap('street', 0, 0, 1);

start: { map: 'room', at: room.places.desk, hour: 22 }, hero: { sprite: 'hoodie' },
maps: {
  room: { name: 'My flat', layout: room, outfit: 'hoodie',                       // worn here, taken off on leaving
    exits: [K.gate(room.gates.south, 'street', street.gates.west)],
    events: [{ at: room.places.desk, label: 'Play', run: async g => {
      g.sound('buzz'); await g.say('hero', 'Just one more stage.');
      await g.cross('screen', 'village', [15, 20], 'down', { during: async g => { await g.say(null, 'Loading…'); } });
      await g.notice('A new world', ['Time left: 7 days', 'Way back: ???']);
    } }] }
}
```

| Code | What it does |
|---|---|
| `K.autoMap` | `room` `street`, with `era: 'past'` for the same place in an older time. They give `places` (bed, desk, window, table), `doors` and `crossing` |
| `g.cross` | `light` `screen` `sleep` `rewind` `circle` `door`. Without a map it covers the screen and clears again. Brightness changes slowly, and a player who turned on reduced motion gets a plain fade |
| `outfit` | A character id on a map. The hero wears it there and changes back on leaving. Name, level and gear stay the same |
| `g.notice` | A title and lines in a glowing window, like a message from a game |

## Making items

Browse the 98 built-in items in the **Assets** tab and use their ids as they are. Add your own in `STORY.items`, or make them by eye in the **Look** tab. An icon is a shape and two colors.

```js
items: {
  // used from the bag
  honey_tea:  { name: 'Honey Tea', icon: ['potion', 'gold', 'wood'], kind: 'use', use: { hp: 40, mp: 10 }, price: 25, desc: 'Restores 40 HP and 10 MP' },
  // worn. The numbers are added to your stats
  moon_sword: { name: 'Moonlight Sword', icon: ['sword', 'white', 'purple'], kind: 'equip', slot: 'weapon', atk: 20, crit: 5, price: 900, desc: 'Glows at night' },
  // a story item. It can't be sold
  old_map:    { name: 'Old Map', icon: ['map', 'wood', 'red'], kind: 'key', price: 0, desc: 'One corner is torn' },
  // anything else is a material
  star_dust:  { name: 'Stardust', icon: ['gem', 'gold'], price: 40, desc: 'Warm to the touch' }
}
```

| Code | What it does |
|---|---|
| `kind` | `use` used once, `equip` worn, `key` story item. Leave it out for materials |
| `use` | What it does: `hp` `mp` restore, `maxhp` `maxmp` raise the maximum for good, `bomb` damages nearby monsters |
| `slot` | `weapon` `shield` `head` `body` `acc`, or a slot you added in `system.slots` |
| `atk` `def` `mat` `spd` `crit` `maxhp` `maxmp` | Attack, defense, magic, speed, critical, and maximum HP and MP while worn. Stats you added in `system.stats` work too |
| Icon shapes | `sword` `great` `dagger` `spear` `axe` `hammer` `staff` `wand` `bow` `shield_r` `helm` `armor` `robe` `boots` `ring` `amulet` `cape` `potion` `bottle` `bread` `fish` `herb` `key` `gem` `orb` `scroll` `book` `letter` `map` `bomb` `bell` `crown` and more in the Assets tab |
| Icon colors | `red` `blue` `gold` `steel` `bronze` `white` `black` `purple` `emerald` `leaf` `pink` `wood` `stone` |

Ways to hand items out:

```js
chests: [{ at: [8, 9], item: 'old_map' }]                       // on a map
await g.give('honey_tea', 2);                                    // in an event
await g.shop(['honey_tea', { id: 'moon_sword', price: 700 }]);   // in a shop
reward: { items: { star_dust: 3 } }                              // as a quest reward
hero: { items: { honey_tea: 1 } }                                // from the beginning
```

## Skills

There are 36 skills in five kinds, each with its own picture, motion, effect and sound. Give them with `g.learn('meteor')`, `hero.skills` or a quest reward. The list is in `docs/IDS.md`.

| Code | What it does |
|---|---|
| `fire` `lance` `leaf` | Fly ahead: one ball, a lance that goes through, five leaves in a fan |
| `ice` `quake` `wind` `vortex` `holy` | All around the hero: freeze, dizzy, push away, pull in, strong light |
| `bolt` `chain` `drain` | Find enemies by themselves: the three nearest, one after another, one whose HP you take |
| `meteor` `wave` `snow` `mist` | Cover ground: a falling rock, a wave ahead, a snowstorm and a poison cloud that stay |
| `spin` `dash` `edge` `flurry` `slam` `parry` | Swordplay: cut all around, run through, a wave that flies and goes through, four quick cuts, leap in and slam, block a blow and strike back |
| `jabs` `rise` `kick` `palm` `focus` | Martial arts: six punches, knock into the air, fly in and kick away, a ball of force, more attack without being pushed back |
| `pierce` `volley` `rain` | Archery: one that goes through, five in a fan, arrows pour down where the enemy stands |
| `heal` `regen` `guard` `might` `haste` `lull` `blink` | Support: HP now, HP over time, a barrier, more power, speed, putting enemies to sleep, slipping ahead unharmed. Heal, Spring Rain and Battle Cry also reach friends nearby |

A hero can learn any number of skills and carry up to four. A new one goes into an empty slot by itself. In the Skills tab the player picks a slot and taps a skill, and holding a skill button opens that tab. Keys `1` to `4` work too. Set the number with `system.skillSlots`.

Two or three are enough for a short game. Give a new one after a hard moment, and put enemies right after it where it shines.

Spells grow with magic. Swordplay, martial arts and archery grow with attack. Any hero can use any skill. To ask for the right weapon, set `system: { needWeapon: true }`: swordplay needs a sword, archery a bow, and martial arts empty hands. For a weapon of your own, write `arms: 'sword'`, `'bow'`, `'fist'` or `'staff'` on the item.

Every skill cools down on its own, so you can freeze a crowd and then hit it with something else. Without `cool` the kit picks a time: as long as the effect is on screen, until a storm or a boost ends, twice as long as it stops an enemy, and longer for strong ones. `cool: 0` turns it off.

Make your own in `STORY.skills` by putting parts together. It works alone, in co-op and on a server.

```js
skills: {
  nova: {
    name: 'Tide Nova', desc: 'Water bursts out and slows enemies', mp: 9,
    pow: 2.2, area: 70, slow: 2, push: 180,       // strength, reach, seconds, push
    icon: ['light', 'sea'],                       // picture, element color
    cast: 'cast_sea', big: 'judgement', hit: 'wave', sound: 'splash'
  }
}
```

| Code | What it does |
|---|---|
| `shot` `count` `fan` `pierce` | Something that flies: `fireball` `icelance` `leafblade` `swordwave` `palm` `arrow` or a monster's shot |
| `area` `near` `chain` `aim` `line` | Around you, how many of the nearest, how many jumps, a circle on the enemy ahead, a line ahead |
| `zone: { time, every }` `delay` | Stays and repeats, or lands a moment later |
| `freeze` `stun` `sleep` `slow` `drain` | Seconds of each state. Shorter on bosses, and they don't sleep. `drain: 0.5` gives back half the damage |
| `combo` `every` `reach` `wide` `last` | How many hits in a row on the enemy in front, seconds between them, how far it reaches, enemies beside it, the push of the last hit |
| `leap` `high` `air` | Distance to jump at an enemy and how high, hitting everything within `area` on landing. `air`: seconds an enemy stays in the air |
| `kind` | `magic` `sword` `fist` `bow` `aid`. Groups the Skills tab |
| `dash` `blink` `phys` | Distance to move. `phys: true` uses attack instead of magic |
| `cool` `chant` | Seconds until it can be used again, and seconds of chanting before it goes off. A hit breaks the chant, and no MP is spent |
| `heal` `buff: { time, mul, add, regen, guard, firm, counter }` `party` | Help, and whether friends nearby get it too |
| `cast` `big` `hit` `link` `step` `sound` `shake` | Effects at the feet, in the middle, on each enemy, between two points, along a line, then sound and shaking |

## Classes

A class sets how the hero starts, grows, attacks and learns. Four are ready: `swordsman` `mage` `archer` `cleric`. They are only defaults. Everything in them can be changed, and a game without classes works as it always did.

```js
hero: { job: 'mage' }                        // start as one
onStart: async g => { await g.job(); }        // or let the player choose
await g.job(['archer', 'cleric'])            // choose between some
await g.job('swordsman')                     // change in the middle of the story
if (g.isJob('mage')) { … }                   // people can react to it
```

| Code | What it does |
|---|---|
| Swordsman | The toughest, and hits hard up close. Spinning Slash, Dash Strike, Counterstrike, Leaping Slam |
| Mage | Fragile, and the quickest against a crowd. Fireball, Ice Spikes, Chain Lightning, Meteor |
| Archer | Strong against one big enemy, from far away. Piercing Arrow, Tailwind, Fan Shot, Arrow Rain |
| Cleric | Slow to win but hard to beat. Heal, Barrier, Spring Rain, Light Pillar |

Change them in `STORY.jobs`. What you don't write keeps its default, a new name makes a new class, and `null` takes one out.

```js
jobs: {
  mage: { sprite: 'witch', grow: { mat: 1.6 }, learn: { 1: ['fire', 'leaf'], 3: ['mist'], 7: ['vortex'] } },
  cleric: null,
  monk: {
    name: 'Monk', desc: 'Two fists are enough', sprite: 'farmer',
    base: { maxhp: 38, maxmp: 12, atk: 6, def: 1 }, grow: { maxhp: 7, atk: 2.4, def: 0.6 },
    learn: { 1: ['jabs'], 3: ['kick'], 5: ['rise', 'focus'] },
    arms: ['fist'],                           // kinds of gear it can hold: 'sword' 'staff' 'bow' 'fist' or your own. null for anything
    heavy: false,                             // can't wear items marked heavy: true
    items: { potion: 3 }, equip: {},          // given once, the first time
    attack: { rate: 1.4, reach: 26, hit: 'punch', mp: 1 }   // the basic attack
  },
  ranger: { from: 'archer', name: 'Hunter', attack: { range: 170, rate: 0.8, pow: 1.2 } }   // start from another class
}
```

The basic attack is made of parts too. Write it in a class, on a weapon, or in `system.attack` for a game without classes. The weapon wins over the class, and the class over `system.attack`.

| Code | What it does |
|---|---|
| `shot` `range` `speed` `pierce` `count` `fan` | Something that flies, such as `arrow` `spark` `halo` or any shot from the skills. Without it the hero swings |
| `stat` `pow` | Which stat it grows with, and how strongly: `{ stat: 'mat', pow: 0.9 }` |
| `rate` `reach` `push` | How quickly it repeats, how far a swing reaches, how hard it pushes |
| `mp` | MP that comes back each time it hits |
| `label` `sound` `hit` `look` | The word on the button, the sound, the effect on the enemy, and what the hero is seen holding: `sword` `bow` `staff` `none` |

```js
items: { bow_twin: { name: 'Twin Bow', icon: ['bow', 'red'], kind: 'equip', slot: 'weapon', atk: 7, arms: 'bow', attack: { count: 2, fan: 0.2 } } },
system: { attack: { shot: 'arrow', mp: 1 },            // without classes: the hero shoots
          jobs: { wear: false, forget: false } }       // anyone can wear anything, and a new class keeps the old skills
```

On an item, `arms` says what kind it is, `heavy: true` keeps light classes from wearing it, and `jobs: ['mage']` keeps it for some. `g.job(id, { sprite: false })` keeps the hero's looks, `{ keep: true }` the old skills. The choosing screen takes `{ title, ok, cancel: true }`, and `system.screens.job = (box, g, { list, pick }) => …` draws your own.

To see whether your classes are fair, run `python3 tools/balance.py 40 jobs.json`. Each class fights the same enemies many times, and it prints who wins, how fast and how hurt.

## Shops, smithies and inns

`K.indoor(kind, { … })` makes a whole room you can walk into: the layout, a keeper, a counter and what they do. Kinds: `weaponshop` `smithy` `inn` `apothecary` `store`. Everything is a starting point, and what you don't write keeps its default.

```js
maps: {
  forge_in: K.indoor('smithy', {
    out: ['town', [12, 9], 'down'],                   // where the door leads
    name: 'Ember Forge', number: 2,                   // an even number mirrors the room
    without: ['barrel'], add: [['lamp', 7, 9]],       // take things out, put things in
    // objects: list => …  or a whole list of your own. layout: a map you drew yourself
    keeper: { sprite: 'fisher', name: 'Mulgyeol' },
    say: { hello: 'You again!', forge: 'Show me the metal.', bye: 'Off you go.' },
    label: { forge: 'Make me something', bye: 'Never mind' },
    goods: ['ore', { id: 'ingot', price: 25 }],       // null for none
    forge: {
      make: [{ id: 'sword', need: { ingot: 2 }, gold: 20 }],
      upgrade: { max: 5, need: [{ ore: 2 }, { ingot: 2 }], gold: [30, 80] }   // step by step. The last one repeats
    },
    more: [{ label: 'About the bell', when: g => g.quest('bell') > 0, run: g => g.say('smithy_keeper', 'I cast it.') }]
  }),
  inn_in: K.indoor('inn', { out: ['town', [20, 9], 'down'], inn: { price: 15 }, say: { morning: 'Up already?' } })
}
// and a door on the town map
exits: [{ rect: [11.5, 8, 1, 0.45], to: 'forge_in', at: [6.5, 10.5], face: 'up' }]
```

| Code | What it does |
|---|---|
| `say` | `hello` `goods` `forge` `bye`. At an inn also `ask` `yes` `no` `poor` `night` `morning` |
| `talk: async (g, t) => { … }` | Write the whole conversation yourself. `t.goods()` `t.forge()` `t.inn()` open each part, and `t.serve()` is the usual talk |
| `K.autoMap('inn', 0, 0, 1, { without, add, objects, floor, wall })` | Only the room. `layout.places` tells where the keeper, counter, beds, forge and anvil are |
| `await g.forge({ make, upgrade, who, line })` | The smithy window anywhere. A strengthened item shows +1, and its main stat rises by 15% a step |
| `await g.inn({ price: 10, who, bed, hour: 7, save: true, say, onNight })` | A night's sleep: pay, morning, full HP and MP, and a question about saving. True if they stayed. `onNight` is a good place for a dream or a visitor |

On a game server these shops, recipes and rooms go into `world.json` by themselves.

## Making quests

A quest is a list of steps in `STORY.quests` plus a character who talks differently at each step. The current step shows at the top of the screen.

```js
quests: {
  wolves: {
    name: 'Howls at Night',
    steps: ['Defeat 3 wolves in the forest', 'Tell Isak the good news'],
    from: 'isak',               // who asks: a ! over their head, and a ? when it is time to tell them
    to: ['forest', 'isak'],     // where to go, one for each step: an arrow points there
    kill: { wolf: 3 },          // monsters to defeat, counted from the start of the game
    // need: { jelly: 2 },      // items to bring. They are taken when the quest is finished
    reward: { gold: 120, exp: 40, items: { potion: 2 } }
  }
}
```

Then write the character. `g.quest()` gives the step: 0 before it starts, 1 and up while it runs, 99 when it is done.

```js
npcs: [{ id: 'isak', sprite: 'farmer', at: [12, 9], talk: async g => {
  const step = g.quest('wolves');
  if (step === 0) {                                               // not started
    const a = await g.ask("Wolves keep me up at night. Can you help?", ['Leave it to me', 'Not now'], 'isak');
    if (a === 0) g.quest('wolves', 1);
  } else if (step === 99) await g.say('isak', 'I slept so well.');  // finished
  else if (await g.questDone('wolves'))                           // conditions met: gives the reward
    await g.say('isak', 'You did it! Take this.');
  else await g.say('isak', `Still ${3 - g.kills('wolf')} to go.`);  // not yet
} }]
```

To move to the next step the moment the third wolf falls, add this to `STORY`:

```js
onKill: (g, type) => {
  if (type === 'wolf' && g.quest('wolves') === 1 && g.kills('wolf') >= 3) g.quest('wolves', 2);
}
```

**Showing the way.** Progress such as `2/3` comes from `need` and `kill` by itself. The rest appears only when you write it:

- `from`: who asks. Add `when: g => g.quest('first') === 99` if they only ask later

- `to`: a person, an event, a chest or a map by its id, `'cave:lever'` when two maps use the same id, or `{ map: 'cave', at: [9, 4] }`. When it depends, write a function: `g => g.flag('key') ? 'gate' : 'forest'`. Write `null` for a step the player should work out alone. On another map the arrow points to the exit. If the way there is an event and not an exit, write `to: 'cave'` on that event

- `back`: who to tell at the end, if it isn't the one who asked

- `main: true`: the quest the story can't go on without. It is gold, comes first in the tab and is followed by itself. Every other quest becomes a side quest in blue, and taking one doesn't move the arrow. Without any `main`, quests look alike and the newest is followed

- `secret: true` keeps the reward hidden

With two or more quests, the player picks the one to follow in the Quests tab. To show less, change `system.quest`: `{ guide: 'lost', lost: 45 }` brings the arrow out only after 45 seconds without progress, `guide: 'off'` never, and `marks`, `count` and `rewards` can be `false`.

## Making events

An event is a place, a condition and what happens. There are two kinds:

| Code | What it does |
|---|---|
| `rect: [x, y, w, h]` | Starts when the hero steps into the area |
| `at: [x, y]` with `obj: 'lever'` | Shows an object and starts when the player presses the button next to it. `label` is the word on the button |
| `once: true` | Happens only once. Give it an `id` so saved games still match after you reorder events |
| `when: g => …` | Exists only while this is true. Also works on characters, monsters, chests, signs and exits |

A short scene, a one-time gift and a gate that opens with a lever:

```js
events: [
  { id: 'ambush', rect: [10, 12, 6, 2], once: true, run: async g => {
      await g.emote('hero', '!');
      await g.say(null, 'Something moves in the grass.');
      await g.battle([['wolf', [12, 10]], ['wolf', [15, 10]]]);   // waits until they are defeated
      await g.say('hero', 'That was close.');
  } },
  { id: 'gift', at: [6, 8], obj: 'barrel', label: 'Look inside', once: true, run: async g => {
      await g.give('potion', 2);
  } },
  { id: 'lever', at: [5, 5], obj: 'lever', label: 'Pull', when: g => !g.flag('gate'), run: async (g, obj) => {
      g.objSwap(obj, 'lever_on');
      g.shake(); g.sound('door'); g.set('gate');                  // remembered in saves
      await g.say(null, 'A gate opens somewhere.');
  } }
],
exits: [{ rect: [13, 0, 3, 1], to: 'hill', at: [14, 30], when: g => g.flag('gate') }]
```

A prologue and an epilogue. `onStart` goes directly in `STORY` and runs once, when a new game begins. The epilogue goes at the end of the last scene, before `g.end`. The health bar and buttons step aside while the screen stays black.

```js
onStart: async g => {
  await g.fade(true);                                             // black screen
  await g.say(null, ['The well used to sing at dusk.', 'Until three days ago.']);
  await g.title('The Quiet Well');
  await g.fade(false);                                            // the player can move after this
}
```

```js
// at the end of the last scene
await g.fade(true); g.hour(9); g.weather('petal');
await g.say(null, 'The next spring.');
await g.warp('home', [12, 20], 'up'); await g.fade(false);        // back where it all began
await g.say('isak', g.flag('kind') ? 'The cave sings back now.' : 'It sings every night.');
await g.end('The Quiet Well');
```

`when` is checked when the hero enters the map, and for events also at the moment they would start. If something should appear or vanish right away, use `g.spawn`, `g.remove` or `g.warp`.

## Languages

Pick the language your game is made in with `languages`. The menus, items and monsters follow along.

```js
languages: ['en'],          // English only: write plain strings
languages: ['ja'],          // one language: 'en', 'ko', 'ja' or 'zh' (Simplified Chinese)
languages: ['en', 'ko'],    // several: players choose in Settings
askLanguage: true,          // ask once on the very first start

// With several, write any text once for each
title: { en: 'My First Game', ko: '나의 첫 게임' },
await g.say('isak', { en: 'Thank you!', ko: '고마워!' });
await g.ask({ en: 'Will you help?', ko: '도와줄래?' }, [{ en: 'Yes', ko: '응' }, { en: 'No', ko: '아니' }]);

// A short helper keeps it readable
const _ = (en, ko) => ({ en, ko });
await g.say('isak', _('Thank you!', '고마워!'));
```

With several languages, the game starts in the player's device language if it is on your list, or else in the first one. If you forget a translation, the English text is shown. Menus, items and monsters are ready in English, Korean, Japanese and Simplified Chinese. `tools/pack.py` keeps only the ones on your list. Add another language with `K.addLanguage('fr', { Bag: 'Sac' }, 'Français')`. The left side is the English text in `src/09-lang-ja.js`.

A story already written in one language can keep its translations in a table instead. Every line, name, sign and choice is looked up there, one page of dialogue at a time, and anything missing stays as written.

```js
languages: ['ko', 'en'],
words: { en: { '고마워!': 'Thank you!', '이삭': 'Isak' } },
```

To send someone a link in a certain language, add `?lang=en` to the address. Without it the game remembers the player's choice, then follows the device.

## Commands for events

They all start with `g`. Put `await` in front to wait until one finishes. Targets are character `id`s, and the hero is `'hero'`.

| Code | What it does |
|---|---|
| `g.say('id', 'line')` | Dialogue. Use an array for several pages, or `null` for narration |
| `g.ask('question', ['Yes','No'], 'id')` | Choices. Returns the number picked, starting at 0 |
| `g.give('potion', 2)` `g.take` `g.has` `g.count` | Give, remove, check and count items |
| `g.gold(50)` `g.exp(20)` `g.learn('ice')` | Gold, experience, learning a skill |
| `await g.practice('yard', [10, 14], 'up')` `g.skillSlots(['fire', 'dash'])` | A practice yard: while the hero is on that map, every skill is ready and MP never runs out. Leaving puts back their own skills, slots, HP and MP. Place `dummy` and `dummy_red` as monsters. The second fills the skill buttons at once |
| `g.quest('id')` `g.quest('id', 2)` `g.questDone('id')` `g.kills('wolf')` | Check the step (0 for none, 99 when done), change it, finish and give the reward, count defeated monsters |
| `g.set('name', value)` `g.flag('name')` `g.add('name')` | What the story remembers. Included in saves |
| `g.move('id', [x, y])` `g.face` `g.jump` `g.emote('id', '!')` | Walk, turn, jump, emotes |
| `g.camera([x, y])` `g.shake()` `g.fade(true)` `g.wait(1)` | Staging. `g.camera(null)` returns to the hero |
| `g.fx('fire', 'id')` `g.sound('ok')` `g.music('battle')` | Effects, sounds, music |
| `g.battle([['golem', [14, 6]]])` | A battle inside an event. The next line runs once everything is defeated |
| `g.shop(['potion', { id: 'sword', price: 60 }], { line: 'Welcome!' })` | Open a shop. You can set a price for this shop only, a shop name (`name`) and a greeting (`line`) |
| `g.warp('map', [x, y], 'down')` | Go to another map |
| `g.spawn({ id, sprite, at })` `g.remove('id')` | Bring in or remove a character |
| `g.hour(20)` `g.weather('rain')` | Time and weather |
| `g.title('Title')` `g.end('The End')` `g.save()` `g.heal()` `g.grant('id')` | Title screen, ending, save, heal, a prepared reward |

## What goes on a map

```js
chests: [{ at: [8, 9], item: 'key' }, { at: [9, 4], gold: 80, need: 'key' }],
signs:  [{ at: [12, 14], obj: 'sign', text: 'North: Snowlands' }],
exits:  [{ rect: [13, 0, 3, 1], to: 'snow', at: [14, 30], face: 'up' }],
events: [
  // happens once, when stepped on
  { id: 'meet', rect: [10, 12, 6, 2], once: true, run: async g => {
      await g.emote('hero', '?');
      await g.say(null, 'The bushes rustle.');
      await g.battle([['wolf', [12, 10]], ['wolf', [15, 10]]]);
  } },
  // an object you inspect with the button (visible only while when is true)
  { obj: 'lever', at: [5, 5], label: 'Pull', when: g => g.quest('first') > 0,
    run: async (g, obj) => { g.objSwap(obj, 'lever_on'); g.set('open'); } }
]
```

## Monster levels

Every monster has a level of its own, listed in `docs/IDS.md`. Write `lv` where you place it, and the same monster fits a hero of that level: HP, attack, defense, experience and gold change, while speed, moves and drops stay. A slime that takes two hits at level 1 still takes about two at level 12.

```js
monsters: [
  { type: 'wolf', at: [10, 12], count: 2, lv: 12 },          // a wolf for a level 12 hero
  { type: 'bat', at: [18, 8], lv: 12, hp: 90 }               // hp, if you write it, wins over lv
]
await g.battle([['golem', [14, 6], { lv: 10 }]]);            // works in a battle too
```

A little above the hero feels hard, a little below feels easy. `python3 tools/check.py` guesses the hero's level on each map, from the monsters on the maps before it and the quest rewards, and prints how many hits each side takes. If the guess is off, such as when a scene carries the hero there, write `level: 12` on the map itself. That number is only for the checker.

The level is worked out from the hero's stats and how they grow (`system.stats`) and the usual gear for that level. In a monster of your own, `stat: { …, lv: 5 }` sets its level yourself.

## Equipment slots, stats and menus

You can edit these visually in the **Look** tab and copy the code. Written by hand, it looks like this. Only what you write changes, and the rest keeps its default.

```js
system: {
  slots: { weapon: 'Weapon', body: 'Clothes', ring1: 'Left ring', ring2: 'Right ring', pet: 'Pet' },
  stats: { luck: { name: 'Luck', base: 5, grow: 1 }, spd: { hide: true } },
  bag:   { view: 'list', filter: false },        // grid or list
  equip: { view: 'doll' },                       // doll or list
  shop:  { view: 'grid', sellRate: 0.4 },        // list or grid, sells back at 40% of the price
  theme: { skin: 'tome', hot: '#ffd766' },       // wood, parchment, stone, tome, plain
  text:  { bag: 'Pack', attack: 'Attack', gold: 'Coins' },
  hud:   { face: false, quest: false, extra: g => ['Luck ' + g.stat('luck')] },
  quest: { guide: 'lost', marks: false },        // arrow: always, lost or off. Also count and rewards
  formula: {
    damage: (atk, def, o) => Math.max(1, atk * 2 - def) * (o.crit ? 2 : 1),
    exp: lv => 20 * lv,
    levelUp: (G, g) => { if (G.lv === 5) g.learn('holy'); }
  },
  motion: 1.2,                                   // animation strength, 0 to 1.5
  settings: ['lang', 'sound', 'graphics', 'motion'], // what players can change. Also { id, name, draw(box, g) }
  skillSlots: 4,               // skill buttons around the attack button, 1 to 4. There is no limit on how many the hero learns
  // tabs, in order. The bag button opens bag, stat, skill, quest and your own tabs.
  // The menu button opens save, net and settings. Your tab goes there too with group: 'system'.
  // To replace a whole screen, use screens
  menu: ['bag', 'stat', 'skill', 'quest', 'save', 'net',
    { id: 'craft', name: 'Craft', draw: (box, g) => {
        const b = document.createElement('button');
        b.className = 'wide'; b.textContent = 'Forge a sword from 2 iron ingots';
        b.onclick = () => { if (g.take('ingot', 2)) g.give('sword', 1, true); };
        box.append(b);
    } }]
}
```

## Window skins

Pick one in the **Look** tab under Colors and shape. The skin sets the frame material and the `theme` colors fill the inside, so you can mix them. One pixel of a window is the same size as one pixel of the game art.

To use your own frame, provide a 9-slice PNG. `slice` is the corner size and `edge` is the border thickness, both in art pixels. `radius` and `frame` only apply to `plain`.

```js
theme: { skin: 'stone', panel: '#33344a', image: { src: 'ui/frame.png', slice: 9, edge: 5 } }
```

## Making music

Write a melody and chords, and the harmony, accompaniment, bass and percussion are added for you. If you have a music file, use `file` (only in the downloaded game folder).

```js
music: {
  hill: { name: 'Hill', bpm: 100, root: 62, sc: 'maj',   // maj, min, dor, hij
    A: ['1 5 6 4 1 5 4 1', "3-5-1'--- 7---5--- 6-5-3--- 4---6--- 5-3-1--- 2---5--- 4-3-2--- 1-------"],
    B: ['4 5 3 6 4 5 1 1', "6---1'--- 7---2'--- 5---3--- 6------- 4-5-6--- 5-6-7--- 1'------- 1'-------"],
    lead: ['flute', 'violin'], arp: ['harp', 'roll'], pad: 'strings', bass: 'half', drum: 'soft' },
  title: { name: 'My song', file: 'music/title.mp3' }
}
```

Instruments: piano, epiano, harp, guitar, oud, celesta, bell, flute, ocarina, violin, strings, cello, brass, choir. Accompaniment: pick, roll, slow, strum, waltz, pulse, drive, drip, drone. Percussion: soft, march, shake, timp, sleigh, hand, royal, battle, boss, dance.

## Animation

Hit pauses, squash and stretch, wind-up, afterimages, dust and easing are built into combat and movement. You can use them in events too: `g.squash('id', 0.6)` flattens, a negative number stretches, and `g.slow(1)` gives one second of slow motion.

## New characters by recoloring

```js
chars: { // a new character from existing art with new colors
  queen: { base: 'noble', name: 'Queen',
           cloth: ['#d8c8ff', '#8f6fd0', '#5a3f98', '#2c1f58'] }
}
```

## How saving works

| Code | What it does |
|---|---|
| `manual` | Saved only when the player picks a slot |
| `auto` | Slots, plus an automatic save on map changes and finished quests (default) |
| `live` | Saves constantly as you play, with no slots. Changes to items, gold and quests are saved right away |
| `none` | No saving. Good for short games |

**While playing together, live saving is always on, whatever you chose.** Loading older saves is blocked too, so nobody can duplicate items by going back. On a game server, the server saves.

You can also choose in the **Look** tab under Where to save. Calling `g.save()` in an event lets the player pick a slot, or saves right away in `live`. Half-finished states in the middle of an event or event battle are never saved.

```js
system: {
  save: {
    mode: 'live',             // manual, auto, live, none
    liveSec: 5,               // live: seconds between saves while only walking
    slots: 5, every: 3,       // manual and auto: number of slots; auto: also save every 3 minutes
    allow: g => g.map === 'inn' || 'You can only save at the inn', // when slots can be used
    pack: s => { delete s.weather; return s; },                    // add or drop things before saving
    version: 2, migrate: (old, v) => { if (v < 2) old.luck = 5; return old; },
    export: false,            // true: players can copy a save code and load it elsewhere
    store: 'auto'             // let the platform decide, or use your own
    // store: { load: async key => text, save: async (key, text) => {}, remove: async key => {} }
  }
}
```

## Where the game runs

The same story can run on a device, as a Pickle mini-app, as a Muse space, as an artifact or on your own server. Change only `platform.js` in the download, then pack it, for example with `python3 tools/pack.py pickle`. The packed file holds only what the game uses. If a name is put together while the game runs and never written out, add `keep: ['golem']` to the story. Vite and webpack are covered in `docs/PLATFORM.md`.

```js
// game/platform.js
window.PLATFORM = 'pickle';   // auto, local, pickle, muse, artifact

// change only some parts
window.PLATFORM = P => ({
  base: 'pickle',
  storage: P.store.http('api/save'),                 // saves go to your backend
  multi: { friends: P.channel.http('api/room') },    // so does playing together
  event: (name, data) => { /* leaderboards, stats */ }
});
```

The contract for replacing storage, login and networking is in `docs/PLATFORM.md` of the download.

## Playing together

Players start from the **Co-op** tab in the menu (≡). Only what the platform offers is shown, and the tab disappears if there is nothing.

| Code | What it does |
|---|---|
| **Sharing state** | 2 to 4 friends chat and hunt together. One person's device moves the monsters on each map, and someone else takes over if they leave. Story progress and loot are separate for each player. Each device decides its own state, so this can't stop cheating. |
| **Server decides** | A server decides movement, combat, gold and items. You provide the server. |

In this artifact you can meet signed-in people you invited from the share menu or who are in your organization. People who only have a public link can't join.

## Games that run on a server

The server doesn't trust rewards sent by a device. So list what the story gives in `online` and hand it out with `g.grant`. `g.give`, `g.gold` and `g.take` can't be used on a server. `g.grant` works the same way in single player.

```js
online: {
  grants: { // await g.grant('lamp')
    lamp: { items: { lantern: 1 }, map: 'inn', once: true },
    prize: { gold: 300, kill: { golem: 1 }, need: { bell: 1 } } // needs a defeated golem and the bell
  },
  shops:   [{ map: 'inn', at: [6, 5], items: ['potion', 'bread'] }],
  battles: { golem: { map: 'cave', list: [['golem', [14, 6]]] } }, // g.battle(list, { id: 'golem' })
  warps:   [{ from: 'cave', to: 'town', at: [15, 24], kill: { golem: 1 } }] // no need to list exits
},
quests: { lost: { name: '…', steps: ['…'], need: { bell: 1 }, reward: { gold: 100 } } }
```

Get the world file and use it on your server. A working server is in `examples/server` of the download.

## Good to know

- Themes for generated maps: meadow, forest, autumn, snow, desert, swamp, volcano, magic, cave, lava_cave, ice_cave, dungeon, castle, house
- The numbers shown with monsters are their base stats. Set `lv` or `hp` where you place them.
- By default saves stay in this device's browser. To move them, turn on save codes with `export: true`, or use the cloud.
- If you place a character or the hero somewhere blocked, they are moved to the nearest free spot.
- Mistakes in your story show up in red at the bottom of the screen.
- The code is MIT. The art, sound and maps are CC0. Games you make are yours, and you can sell them.
