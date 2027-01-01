# Example server

**English** · [한국어](README.ko.md)

The kit works without this folder. It is here as a reference for building your own server. To use another language or service, follow the contract in [docs/PLATFORM.md](../../docs/PLATFORM.md).

This is a small online RPG server where many people share one world. It uses the same rules (`src/53-rules.js`), monster behavior (`src/54-ai.js`) and skills (`src/54-skill.js`) as the game.

## Try it

```
cd examples/server
npm install
node server.js --sample
```

Open `http://localhost:8080`, then choose bag → **Co-op** → **Join server**. Phones on the same Wi-Fi can use `http://<your computer>:8080`.

## Run your own game

1. Write your story in `game/story.js`, and list rewards, shops, event battles and warps in `STORY.online`
2. Open `../../game/index.html#world` to download `world.json`, and put it in this folder
3. If you changed `STORY.system.formula`, copy `custom.example.js` to `custom.js` and write the same formulas there
4. Run `node server.js`

Make `world.json` again whenever you change the story, maps or items.

## Who decides what

| The server | The player's device |
|---|---|
| Movement speed and walls | Dialogue, quest steps, anything set with `g.set` |
| Attack range, cooldowns, damage, defeat | Weather, time of day, staging |
| Experience, gold, items, equipment, skills | Character look and name |
| Chests, shops, quest rewards, `g.grant` | |

Quest steps are decided by the device, so give every quest with a meaningful reward a `need` (items to bring) or a `kill` (monsters to defeat). The server checks only those.

Monsters in event battles are visible to everyone on the same map. Monsters with a `when` are not part of the server's world.

## Settings (environment variables)

| Name | Meaning | Default |
|---|---|---|
| `PORT` | Port | 8080 |
| `MAX_PLAYERS` | Most players at once | 200 |
| `ORIGIN` | Sites allowed to connect, separated by commas | Any |
| `DATA` | Folder for saves | `examples/server/data` |
| `WORLD`, `GAME_DIR`, `CUSTOM` | File locations | |

`/status` shows the number of players and the time each tick takes.

## Load test

`node bots.js 50 20` sends in 50 bots for 20 seconds. In our development environment, with 150 players on one map, a tick took about 1.4 ms and each player received about 73 KB per second. When a map gets crowded, bandwidth becomes the problem before computation does.

## What a public service still needs

This server is a starting point. It is not enough for a public service as it is.

- Accounts and login: people are recognized only by a secret stored on their device. If they clear their browser data, they lose the character
- Encrypted connections (`wss://`): put an HTTPS proxy in front
- A database: replace `store` in `custom.js`. Now there is one file per person, saved every 15 seconds, so a crash loses the last few seconds
- Reporting and blocking in chat, moderator tools, a profanity filter
- Sending only what is nearby, if hundreds of people gather on one map
- Running on several machines. One server runs every map now
- Trading, parties and guilds don't exist
