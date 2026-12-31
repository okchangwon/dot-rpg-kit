# Assets

**English** · [한국어](ko/ASSETS.md)

All art is drawn by the code in `src/`. `assets/` holds PNG files and JSON coordinates for use in other engines. In the **Assets** tab of `kit.html` you can look at each one and copy its code.

Art and sound are [CC0 1.0](../LICENSE-ASSETS), so you can use them in other games without credit.

## Formats

| Kind | Cell | Layout |
|---|---|---|
| Characters | 24×32 | Columns: 2 idle, 4 walk, and for fighters 4 attack, 1 hurt / Rows: front, back, right, left |
| Monsters | 32×32, bosses 64×64 | Columns: 2 idle, 4 move, 3 attack, 1 hurt / Rows: front, back, right, left |
| Items | 16×16 | One picture |
| Effects | 48×48 | 8 frames in a row |
| Terrain | 16×16 tiles | A 6×6 tile sample. The engine joins edges by itself |

## Adding more

**Characters and items** are added inside a story. See [New characters by recoloring](GUIDE.md#new-characters-by-recoloring) and [Making items](GUIDE.md#making-items).

**Monsters** reuse an existing shape with new colors and stats.

```js
K.defMon('slime_night', 'Night Slime', {
  body: 'slime', ramp: 'dark', sub: 'brown',
  stat: { hp: 30, atk: 9, def: 1, spd: 26, exp: 14, gold: 9 },
  ai: 'hop', drops: [['jelly', 0.5]]
});
```

`ai`: `hop` `chase` `fly` `charge` `flee` `root` `shoot:<shot>` `boss:<shot>`

**Window skins**: give `theme.image` a 9-slice PNG, or add a skin to `src/58-skin.js`.

**Music**: write melody and chords in `STORY.music`, or use a file with `{ name, file: 'music/my-song.mp3' }`. Files go in `game/music/`. If there is a track with the map's music name plus `_night`, it takes over at night.

**Menu tabs**: add `{ id, name, draw(box, g) }` to `system.menu`. To replace a built-in screen, use `system.screens`.
