# Contributing

**English** · [한국어](CONTRIBUTING.ko.md)

Bug reports, new assets and documentation fixes are all welcome.

## Making a change

1. Edit `src/`. `kit.html`, `game/dot-rpg-kit.js`, `game/index.html`, `game/story-sample.js`, `docs/GUIDE.md` and `docs/ko/GUIDE.md` are generated, so don't edit them by hand
2. Run `python3 tools/build.py`
3. Open `kit.html` to check, and run the related [tests](tools/test/README.md), such as `python3 tools/test/run.py shop menu`. Without names it runs all of them. GitHub runs them too when you push or open a pull request
4. If you added or renamed an asset, run `python3 tools/ids.py` to update `docs/IDS.md` and `game/dot-rpg-kit.d.ts`. If you added a command for events or a field for stories, describe it in `src/types.d.ts` first
5. If the change affects people making games, add a line to `CHANGELOG.md`
6. Commit the generated files too

After changing the art, run `python3 tools/assets.py` to refresh `assets/`. The guide lives in `src/shell.html`, once in English (`d-en`) and once in Korean (`d-ko`). To remake the README pictures, run `python3 tools/pack.py local story-sample.js` and then `python3 tools/shots.py en` and `python3 tools/shots.py ko`. The battle clip at the top is made by `python3 tools/hero.py` on its own.

The public site is made by `python3 tools/site.py` from `site/`, `kit.html` (the playground) and the two demo branches. GitHub puts it up when `main` or a demo branch is pushed.

## Text and translation

- Text in the source is English and is wrapped in `tr('…')`. Its translations go in `src/09-lang-ko.js`, `09-lang-ja.js` and `09-lang-zh.js`, which must hold the same phrases
- `python3 tools/test/lang.py` finds text that is missing a translation
- To add a language, copy `src/09-lang-ja.js`, translate the right side, and add the file to `ENGINE` in `tools/build.py`. Corrections to the Japanese and Chinese are especially welcome
- Documents come in pairs: `README.md` and `README.ko.md`, `docs/` and `docs/ko/`. `README.ja.md` and `README.zh.md` are shorter, and there is no guide in those languages. If you can only write one of the two, say so in the pull request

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
