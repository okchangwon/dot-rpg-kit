<div align="center">

# Dot RPG Kit · 도트 RPG 키트

**쯔꾸르처럼 맵을 그리고, 이야기만 쓰면 게임이 되는 도트 RPG 제작 키트**

그림, 소리, 전투, 상점, 퀘스트, 저장, 함께하기가 모두 들어 있습니다.<br>
외부 라이브러리도, 이미지 파일도 없이 브라우저에서 바로 돌아갑니다.

<img src="docs/images/battle.gif" width="420" alt="광장에서 슬라임과 버섯, 이끼 골렘과 싸우는 게임 화면">

[빠른 시작](#빠른-시작) · [사용법](docs/GUIDE.md) · [어디서든 돌리기](docs/PLATFORM.md) · [에셋](docs/ASSETS.md) · [기여하기](CONTRIBUTING.md) · [라이선스](#라이선스)

</div>

> *Dot RPG Kit is a zero-dependency pixel-art RPG maker kit for the browser. Write a story in one JavaScript file; art, sound, combat, shops, saving and co-op are built in. Docs are in Korean.*

## 무엇이 들어 있나

- 🎨 **코드로 그린 에셋**: 인물 23명, 몬스터 32종(보스 6), 오브젝트 146개, 지형 48종, 아이템 90개, 이펙트 28종
- 🗺️ **맵 편집기**: 손가락으로 칠하면 경계가 알아서 이어지고, 테마 14가지로 자동 생성도 됩니다
- ⚔️ **바로 쓰는 게임 기능**: 실시간 전투, 기술, 장비, 상점, 퀘스트, 대화, 낮과 밤, 날씨
- 🎵 **소리**: 실시간으로 연주되는 배경음악 16곡과 효과음 27종. 멜로디를 글자로 적어 새 곡을 만듭니다
- 🪵 **도트 창 스킨**: 나무, 양피지, 석조, 마법서. 직접 그린 창틀도 쓸 수 있습니다
- 💾 **저장 방식 선택**: 플레이어가 저장, 자동, 실시간, 저장 안 함
- 👥 **함께하기**: 친구와 협동하거나, 서버가 판정하는 온라인 게임으로 확장
- 📦 **어디서든 실행**: 내 기기, 정적 웹, 피클 미니앱, claude.ai 아티팩트, 내 서버

<img src="docs/images/worlds.png" alt="낮, 노을, 밤의 마을과 설원, 가을 숲">

## 빠른 시작

```bash
git clone https://github.com/okchangwon/lantern-kit.git dot-rpg-kit
cd dot-rpg-kit
```

설치할 것은 없습니다. 파일을 브라우저로 여세요.

| 파일 | 무엇인가 |
|---|---|
| `kit.html` | 예시 게임, 맵 편집기, 화면 꾸미기, 에셋 도감, 사용법 |
| `game/index.html` | 내 게임. `game/story.js`에 쓴 이야기가 실행됩니다 |

## 첫 게임 만들기

`game/story.js`를 이렇게 바꾸고 `game/index.html`을 열면 게임이 됩니다.

```js
window.STORY = K => {
  const field = K.autoMap('meadow', 28, 34, 3);      // 테마, 가로, 세로, 모양 번호
  return {
    id: 'my-game', title: '나의 첫 게임',
    start: { map: 'home', at: field.entry, hour: 10 },
    hero: { sprite: 'rogue', name: '하린', hp: 30, mp: 12, atk: 4 },
    quests: { first: { name: '첫 부탁', steps: ['젤리 2개 모으기'], need: { jelly: 2 }, reward: { gold: 50 } } },
    maps: {
      home: {
        name: '시작의 들판', layout: field,
        monsters: [{ type: 'slime', at: field.spots[1], count: 3 }],
        npcs: [{ id: 'isak', sprite: 'farmer', at: [field.entry[0], field.entry[1] - 3], talk: async g => {
          if (!g.quest('first')) { await g.say('isak', '슬라임 젤리 2개만 모아 줄래?'); g.quest('first', 1); }
          else if (await g.questDone('first')) await g.say('isak', '고마워!');
          else await g.say('isak', '젤리는 아직이야?');
        } }]
      }
    }
  };
};
```

맵은 `kit.html`의 **맵** 탭에서 그린 뒤 **코드**를 눌러 가져오면 됩니다. 더 긴 예시는 [`game/story-sample.js`](game/story-sample.js), 모든 명령은 [사용법](docs/GUIDE.md)에 있습니다.

<img src="docs/images/tools.png" alt="맵 편집기, 화면 꾸미기, 몬스터와 오브젝트 도감">

## 내 게임답게 바꾸기

장비 칸, 능력치, 메뉴, 계산식, 색과 창 모양을 `STORY.system`에서 바꿉니다. `kit.html`의 **화면** 탭에서 보면서 고치고 코드를 복사할 수도 있습니다.

```js
system: {
  slots: { weapon: '무기', body: '옷', ring: '반지', pet: '펫' },
  stats: { luck: { name: '행운', base: 5, grow: 1 } },
  theme: { skin: 'parchment' },            // wood, parchment, stone, tome, plain
  save:  { mode: 'live' }                  // manual, auto, live, none
}
```

<img src="docs/images/screens.png" alt="대화, 가방, 능력, 상점 화면">
<img src="docs/images/skins.png" alt="나무, 양피지, 석조, 마법서 스킨">

## 올리기

이야기는 그대로 두고 올릴 곳만 고릅니다. 결과는 `dist/` 아래 HTML 파일 하나입니다.

```bash
python3 tools/pack.py local     # 정적 웹, 앱의 웹뷰
python3 tools/pack.py pickle    # 피클 미니앱
python3 tools/pack.py server    # 직접 운영하는 서버
```

| 함께하기 방식 | 쓰임 | 속임수 방지 |
|---|---|---|
| 서로 나누기 | 친구 2~4명 협동 | 없음. 믿는 사람끼리 |
| 서버가 판정 | 온라인 게임 | 이동, 전투, 골드, 아이템을 서버가 판정 |

저장, 로그인, 통신을 내 서비스에 붙이는 방법은 [어디서든 돌리기](docs/PLATFORM.md)에 있습니다. 서버는 원하는 것으로 만들면 되고, 실행되는 예시는 [`examples/server`](examples/server/README.md)에 있습니다.

## 폴더

```
game/       내 게임 (story.js, platform.js 를 고칩니다)
kit.html    제작 도구
src/        엔진과 에셋 원본
assets/     다른 엔진에서도 쓸 수 있는 PNG와 좌표 JSON
docs/       사용법, 실행 환경, 에셋 규격
examples/   온라인 서버 예시 (Node.js)
tools/      빌드, 묶기, 자동 시험
```

`src/`를 고쳤다면 `python3 tools/build.py`로 `kit.html`과 `game/`을 다시 만듭니다.

## 지금 상태

- 데스크톱 Chromium에서 휴대폰 화면 크기로 자동 시험합니다. 실제 안드로이드와 iOS 기기, 피클 앱에서는 아직 충분히 확인하지 못했습니다
- 화면은 세로 방향에 맞춰져 있습니다
- `examples/server`는 출발점입니다. 정식 서비스에 더 필요한 것은 그 폴더의 README에 적어 두었습니다

## 라이선스

- **코드**: [MIT](LICENSE)
- **그림, 소리, 맵 데이터**: [CC0 1.0](LICENSE-ASSETS). 출처를 적지 않아도 됩니다. `assets/`의 파일과, `src/`의 코드가 만들어 내는 그림과 소리가 모두 해당합니다

이 키트로 만든 게임은 만든 사람의 것이고, 상업적으로 써도 됩니다. MIT가 요구하는 저작권 문구는 엔진 파일 맨 위에 들어 있어서 `tools/pack.py`로 묶으면 자동으로 따라갑니다. 지우지만 말아 주세요.

그림과 소리는 AI(Claude)와 함께 코드로 만들었습니다.

## 연락처

okchangwon · [punchto@gmail.com](mailto:punchto@gmail.com)

버그와 제안은 [이슈](../../issues)에 남겨 주시면 다른 분들도 함께 볼 수 있습니다.
