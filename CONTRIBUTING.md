# Contributing

**English** · [한국어](CONTRIBUTING.ko.md)

Bug reports, new assets and documentation fixes are all welcome.

## Making a change

1. Edit `src/`. `kit.html`, `game/dot-rpg-kit.js`, `game/index.html`, `game/story-sample.js`, `docs/GUIDE.md` and `docs/ko/GUIDE.md` are generated, so don't edit them by hand
2. Run `python3 tools/build.py`
3. Open `kit.html` to check, and run the related [tests](tools/test/README.md)
4. If you added or renamed an asset, run `python3 tools/ids.py` to update `docs/IDS.md`
5. If the change affects people making games, add a line to `CHANGELOG.md`
6. Run `npm install` once. From then on `build.py` also makes `slim/`, the small kit that packed games are cut from. Without it, `pack.py` leaves everything in
7. Commit the generated files too

After changing the art, run `python3 tools/assets.py` to refresh `assets/`. The guide lives in `src/shell.html`, once in English (`d-en`) and once in Korean (`d-ko`). To remake the README pictures, run `python3 tools/pack.py local story-sample.js` and then `python3 tools/shots.py en` and `python3 tools/shots.py ko`.

## Text and translation

- Text in the source is English and is wrapped in `tr('…')`. Its Korean goes in `src/09-lang-ko.js`
- `python3 tools/test/lang.py` finds text that is missing a translation
- To add a language, make a table like `src/09-lang-ko.js` and register it with `addLanguage('ja', {…}, '日本語')`
- Documents come in pairs: `README.md` and `README.ko.md`, `docs/` and `docs/ko/`. If you can only write one of the two, say so in the pull request

## The small kit

`tools/slim.mjs` marks every monster, item, skill, song, object, map maker and large function as a part, and writes down which others it mentions. `tools/slim.py` and `slim/pick.mjs` start from the story and follow those notes. They must give the same file, so change both together.

- A new table looked up by name goes in `TABLES` and `REG` in `tools/slim.mjs`. Otherwise it simply always stays
- Write names out whole, as strings. `'tree' + n` is understood, and so is a name followed by a number
- Code must not depend on how many entries a table has or in which order
- `python3 tools/test/slim.py --all` takes each thing alone and compares it with the whole kit. `bundlers.py` builds the same game with Python, Vite and webpack

## Rules

- No external libraries, web fonts or image files
- Only add art and names you made yourself. Don't copy characters or pixels from other games
- Files in `src/` are joined into one, so global names must not collide
- `53-rules.js`, `54-ai.js` and `54-skill.js` also run on servers, so keep anything about the screen out of them
- Show text that came from other people only through `textContent`

## What to put in a bug report

Your device and browser, where you ran it (file, web, Pickle, Muse and so on), how to make it happen again, and any red text at the bottom of the screen.

## License

Code you send is released under [MIT](LICENSE), and art, sound and maps under [CC0 1.0](LICENSE-ASSETS). Please send only what you are able to release that way.
