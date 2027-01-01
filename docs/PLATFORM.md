# Run it anywhere

**English** · [한국어](ko/PLATFORM.md)

Leave the story (`game/story.js`) and the engine alone, and change one **platform** file.

| Where | Value | Saves | Playing together |
|---|---|---|---|
| Your device, static hosting, a web view | `'local'` | On that device | Tabs on one device (for testing), or a server address |
| [Pickle mini-app](#pickle-mini-app) | `'pickle'` | On that device. Per person with a backend | With people you invite, with a backend |
| [Muse space](#muse-space) | `'muse'` | On that device. In the space's database with actions | With people in the same space, with actions |
| claude.ai artifact | `'artifact'` | On that device and in the cloud | With people you invite |
| Your own server | Write your own | Anything | Anything |

```
python3 tools/pack.py local      # dist/local/index.html
python3 tools/pack.py pickle     # dist/pickle/index.html
python3 tools/pack.py muse       # dist/muse/index.html
python3 tools/pack.py server     # uses game/platform.server.js
```

To add your own, create `game/platform.<name>.js` and run `python3 tools/pack.py <name>`.

## The platform file

```js
window.PLATFORM = P => ({
  base: 'local',                    // start from this one and change only what you list
  storage: P.store.http('api/save'),
  user:  async () => ({ id: 'u1', name: 'Harin' }),
  multi: { friends: P.channel.http('api/room', { name: 'Play with friends', rooms: true }) },
  event: (name, data) => { if (name === 'end') sendScore(data); }
});
```

| Key | Shape | Meaning |
|---|---|---|
| `storage` | `{ load(key), save(key, text), remove(key) }` | Where saves go. Promises are fine |
| `cloud` | Same as `storage` | If present, the Save tab offers to continue on another device |
| `user()` | `{ id, name }` or `null` | The signed-in person. Used as the default name in co-op |
| `token(key)` | Text | Proof of login sent with `join` when a server decides |
| `multi` | `{ name: connection }` | What the Co-op tab lists. Leave it empty and the tab disappears |
| `copy`, `download` | Functions | Replace these where copying or saving files is blocked |
| `ready(KIT)` | Function | Called once when the game is ready |
| `event(name, data)` | Function | `start` `map` `level` `quest` `save` `down` `end`. A story can send its own with `g.event('name', data)` |

Ready-made parts: `P.store.http`, `P.channel.http / socket / tab / room`, `P.link.http / socket`.

If your backend isn't reached by a URL, use `P.store.call(fn)`, `P.channel.call(fn)` and `P.link.call(fn)`. They send and receive the same data as `http`, through a function that you provide.

The platform's `storage` is used only while the story's `STORY.system.save.store` is `'auto'` (the default).

## Playing together: two contracts

### 1. Peers share their state (co-op with friends)

You only need to pass each person's state to the others. The server doesn't have to understand it. This can't stop cheating.

```js
{ name: 'Play with friends', rooms: true,      // rooms: let players type a room name
  async open(receive, { game, room, name, lost }) {
    // receive([{ id, st }, …]) : the latest state of everyone but me, all at once
    // lost() : call when the connection drops
    return { id: 'my id', send(st) { }, close() { }, every: 90, coop: true };
  } }
```

- `every`: milliseconds between sends. A larger number on slow channels gives movement and hits more tolerance
- `coop: false`: people see and talk to each other but hunt their own monsters. Good for very slow channels

**What `P.channel.http(url)` calls** (POST, JSON)

| Sends | Gets back |
|---|---|
| `{ game, room, id, st }` | `{ id?, peers: [{ id, st }] }` |
| `{ game, room, id, bye: true }` | Anything |

The backend keeps the last `st` of each person per `game + room`, drops people it hasn't heard from for 5 seconds, and returns the rest. If it returns an `id`, that value is used from then on. Build it from the signed-in person plus something that tells tabs apart, and nobody can pose as someone else.

**`P.channel.socket(url)`** needs a relay that takes `{ id, st, game, room }` and passes it unchanged to the others in the same `game + room`.

### 2. The server decides (online games)

```js
{ name: 'Online world', kind: 'server', key: 'a name for storing the token',
  async open({ receive, closed }) { return { send(msg) { }, close() { } }; } }
```

These messages go through `send` and `receive`. Use `P.link.socket(url)` for WebSocket, or `P.link.http(url)` where WebSocket isn't available. `http` sends `{ sid, msgs: [] }` and gets `{ msgs: [] }`, and ends with `{ sid, bye: true }`.

| Device → server | |
|---|---|
| `join` | `{ token, name, sprite, game }` |
| `mv` | `{ m: map, x, y, r: direction, a: action }` |
| `atk`, `skill` | `{ r }`, `{ k: skill, r }` |
| `use` `equip` `buy` `sell` `chest` `quest` `grant` `warp` `rest` `battle` | `{ rid, … }`. The server answers `{ t: 're', rid, ok, m? }` |
| `chat` `emo` `story` | Talk, emotes, story memory (which never affects rewards) |

| Server → device | |
|---|---|
| `hi` / `no` | `{ id, token?, me: my state }` / `{ m: why it was refused }` |
| `snap` | `{ map, p: people, m: monsters, e: what happened }`, about 10 times a second |
| `me` `map` `pos` `chat` `note` | My changed state, map change, position correction, talk, notice |

The rules (`src/53-rules.js`), monster behavior (`src/54-ai.js`) and skills (`src/54-skill.js`) are plain code with no screen, so they run as they are in Node.js, Deno, Workers and similar places. Maps and items are in the `world.json` you get from `game/index.html#world`. For the exact shape of each message, see the working example in `examples/server/server.js`. The kit doesn't depend on it.

## Saving on a backend

**What `P.store.http(url)` calls** (POST, JSON): `{ op: 'load', key }` → `{ v: text | null }`, `{ op: 'save', key, v }`, `{ op: 'remove', key }`.

With `live` saving, or while playing together, `save` is called whenever items, gold or quests change, and about every 5 seconds while walking (`STORY.system.save.liveSec`). Saves go one at a time and back off after a failure. If `load` fails, the game asks whether to try again so that it never overwrites a save with a new game. So return `{ v: null }` when there **is no** save, and an error status when you **couldn't read** it. If one account plays on two devices at once, the last save wins.

## Pickle mini-app

This is based on public mini-app repositories, not official documentation. Check it once before you publish.

- The page (`index.html`) can't call outside addresses. The kit makes no outside requests, so it works as it is
- A backend (`app.py`) is optional. The page calls it with relative `api/…` addresses. A request is said to be limited to 10 seconds and 192 KB
- The backend receives an `X-User` header that differs per person. Use it, not the `id` sent by the page, to tell people apart in saves and co-op
- Co-op works when invited people share the same backend
- To use a separate server, the backend has to call it for the page. Versions published to the store are said to have no internet in the backend either, so make store versions work with the page alone
- Saving files (`download`) may be blocked. Saves can be moved with a save code if you turn it on with `system.save.export: true`
- The store is said to refuse sample data with 13 digits in a row, because it can look like a resident number. Saves made by this kit don't contain any
- The store picture is said to be taken about two seconds after opening, which may still be a dark prologue. Put an early save in the sample data so that the game itself is in the picture

You can ask Pickle: "Make a mini-app from dist/pickle/index.html. Use it exactly as it is, without changes."

## Muse space

For the mini-apps ("spaces") in Meta's Muse app. This is based on a description of the runtime, not on official developer documentation, and it hasn't been tried in the real app yet. Check it once before you share it.

**What the environment is like**

- The page runs in the web view of the phone app or in a desktop browser, with the standard web platform. The kit uses only Canvas 2D and Web Audio, so it fits
- Calls to outside servers while running may be limited. The packed game is one file with nothing to load, so this doesn't matter. An outside game server may not be reachable
- It needs to be online to open. Don't expect service workers or an installable app
- Muse does the building. There is no screen for editing the source, so change the game in this kit, pack it again and ask Muse to replace the file

**As a static page (the default)**

Give Muse `dist/muse/index.html` and ask: "Make a space from this file. Serve it exactly as it is as a static page. Don't rewrite it or split it up."

Saves stay in the browser storage of that device. There is no Co-op tab.

**With the space's database**

A space that stores data can only reach it through **actions** it declares. Ask Muse to declare these two:

| Action | Input | Result |
|---|---|---|
| `save` | `{ op: 'load' \| 'save' \| 'remove', key, v }` | For `load`, `{ v: text \| null }`. Keep saves separate for each signed-in person |
| `room` | `{ game, room, id, st }` or `{ game, room, id, bye: true }` | `{ peers: [{ id, st }] }`: the last state of everyone else in the same `game + room` heard from within 5 seconds |

Then connect them in `game/platform.muse.js`. Replace `callAction` with the way of calling actions that Muse generated.

```js
window.PLATFORM = P => ({
  base: 'muse',
  storage: P.store.call(input => callAction('save', input)),
  multi: { friends: P.channel.call(input => callAction('room', input), { every: 1000 }) }
});
```

- If actions can't tell people apart, keep saves on the device and use only `room`. Otherwise players overwrite each other's saves
- If actions turn out to be slow, raise `every` or add `coop: false`
- A public share link is a separate copy with its own data. Saves and players in the original don't appear in the copy, and new versions of the code have to be synced to it by hand
