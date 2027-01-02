<div align="center">

# 도트 RPG 키트 · Dot RPG Kit

**쯔꾸르처럼 맵을 그리고, 이야기만 쓰면 게임이 되는 도트 RPG 제작 키트**

그림, 소리, 전투, 상점, 퀘스트, 저장, 함께하기가 모두 들어 있습니다.<br>
외부 라이브러리도, 이미지 파일도 없이 브라우저에서 바로 돌아갑니다.

<img src="docs/images/battle.gif" width="600" alt="별빛 호숫가에서 검사, 마법사, 궁수, 성직자가 화살과 돌개바람, 운석, 빛기둥으로 드래곤과 싸우는 장면">

**[▶ 바로 해 보기](https://okchangwon.github.io/dot-rpg-kit/?lang=ko)** · [다섯 영웅의 거짓](https://okchangwon.github.io/dot-rpg-kit/five/?lang=ko) · [눈떠보니 중세 RPG 주인공](https://okchangwon.github.io/dot-rpg-kit/awake/?lang=ko) · [플레이그라운드](https://okchangwon.github.io/dot-rpg-kit/kit/?lang=ko)

[English](README.md) · **한국어** · [日本語](README.ja.md) · [简体中文](README.zh.md)

[빠른 시작](#빠른-시작) · [사용법](docs/ko/GUIDE.md) · [어디서든 돌리기](docs/ko/PLATFORM.md) · [에셋](docs/ko/ASSETS.md) · [기여하기](CONTRIBUTING.ko.md) · [변경 기록](CHANGELOG.md) · [라이선스](#라이선스)

</div>

## 무엇이 들어 있나

- 🎨 **코드로 그린 에셋**: 인물 31명, 몬스터 34종(보스 6), 오브젝트 219개, 지형 60종, 아이템 98개, 이펙트 71종
- 🗺️ **맵 편집기**: 손가락으로 칠하면 경계가 알아서 이어지고, 테마 14가지와 마을 뼈대 8가지로 자동 생성도 됩니다
- ⚔️ **바로 쓰는 게임 기능**: 실시간 전투, 기술 34가지, 장비, 상점, 퀘스트, 대화, 낮과 밤, 날씨
- 🎵 **소리**: 실시간으로 연주되는 배경음악 17곡과 효과음 41종. 멜로디를 글자로 적어 새 곡을 만듭니다
- 🪵 **도트 창 스킨**: 나무, 양피지, 석조, 마법서. 직접 그린 창틀도 쓸 수 있습니다
- 🌏 **네 가지 언어**: 한국어, 영어, 일본어, 중국어 간체. 한 가지로 만들거나, 여러 개를 지원해 플레이어가 고르게 할 수 있습니다
- 💾 **저장 방식 선택**: 플레이어가 저장, 자동, 실시간, 저장 안 함
- 👥 **함께하기**: 친구와 협동하거나, 서버가 판정하는 온라인 게임으로 확장
- 🤖 **AI 에이전트와 함께**: 규칙, 기획 노트, 점검 도구가 들어 있어 한 줄 부탁으로도 완성된 게임을 만들 수 있습니다
- 📦 **어디서든 실행**: 내 기기, 정적 웹, 피클 미니앱, 뮤즈 스페이스, claude.ai 아티팩트, 내 서버

<img src="docs/images/worlds.png" alt="낮, 노을, 밤의 마을과 설원, 가을 숲">

## 빠른 시작

```bash
git clone https://github.com/okchangwon/dot-rpg-kit.git
cd dot-rpg-kit
```

git을 쓰지 않는다면 [zip으로 받으세요](https://github.com/okchangwon/dot-rpg-kit/archive/refs/heads/main.zip). 설치할 것은 없습니다. 파일을 브라우저로 여세요.

| 파일 | 무엇인가 |
|---|---|
| `kit.html` | 예시 게임, 맵 편집기, 화면 꾸미기, 에셋 도감, 사용법 |
| `game/index.html` | 내 게임. `game/story.js`에 쓴 이야기가 실행됩니다 |

## AI 에이전트에게 맡기기

코드를 몰라도 됩니다. 이 폴더를 코딩 에이전트(Claude Code, Codex, Cursor 등)에서 열고 원하는 것을 말하세요.

> 방울을 잃어버린 고양이 이야기로 포근한 15분짜리 게임을 만들어 줘.

> 눈 덮인 마을의 으스스한 이야기. 괴물이 알고 보니 착했으면 좋겠어.

> 어부가 나오는 곁가지 퀘스트를 더하고 보스를 조금 쉽게 해 줘.

에이전트는 [`AGENTS.md`](AGENTS.md)에서 할 일을 찾습니다. 먼저 기획하고, 있는 재료만 쓰고, 다 만들면 점검합니다. 좋은 게임이 되도록 돕는 것이 두 가지 있습니다.

- [**기획 노트**](docs/ko/DESIGN.md): 이야기 구조, 퀘스트 비틀기, 레벨 디자인, 싸움의 균형을 이 키트에서 쓰는 방법과 함께 소개합니다. 사람이 읽어도 좋습니다
- **점검 도구**: `python3 tools/check.py`가 갈 수 없는 곳, 없는 이름, 끝낼 수 없는 퀘스트, 불공평한 싸움을 찾습니다. 그다음 모든 대화와 이벤트를 직접 실행해 보고 맵마다 그림을 남깁니다

파이썬이 없으면 브라우저에서 `game/index.html#check`를 열어 앞부분만 점검할 수 있습니다. 점검 결과는 영어로 나옵니다.

## 첫 게임 만들기

`game/story.js`를 이렇게 바꾸고 `game/index.html`을 열면 게임이 됩니다.

```js
window.STORY = K => {
  const field = K.autoMap('meadow', 28, 34, 3);      // 테마, 가로, 세로, 모양 번호
  return {
    id: 'my-game', languages: ['ko'], title: '나의 첫 게임',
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

사용법에 부분마다 붙여 넣어 쓸 수 있는 코드가 있습니다.

| 하고 싶은 일 | 읽을 곳 |
|---|---|
| 맵을 그리고 잇기 | [맵 그리기](docs/ko/GUIDE.md#맵-그리기) |
| 무기, 물약, 이야기에 쓰는 물건 만들기 | [아이템 만들기](docs/ko/GUIDE.md#아이템-만들기) |
| 할 일을 주고 보상하기 | [퀘스트 만들기](docs/ko/GUIDE.md#퀘스트-만들기) |
| 장면, 함정, 잠긴 문 만들기 | [이벤트 만들기](docs/ko/GUIDE.md#이벤트-만들기) |
| 명령 찾아보기 | [이벤트에서 쓰는 명령](docs/ko/GUIDE.md#이벤트에서-쓰는-명령) |
| 재료 이름 찾아보기 | [재료 이름 목록](docs/IDS.md) |
| 이야기와 맵을 더 좋게 | [기획 노트](docs/ko/DESIGN.md) |

더 긴 예시는 [`game/story-sample.js`](game/story-sample.js)에 있습니다.

<img src="docs/images/ko/tools.png" alt="맵 편집기, 화면 꾸미기, 몬스터와 오브젝트 도감">

## 언어

```js
languages: ['ko'],          // 한국어만: 그냥 글자로 적기
languages: ['ja'],          // 한 가지: 'ko', 'en', 'ja'(일본어), 'zh'(중국어 간체)
languages: ['en', 'ko'],    // 여러 개: 플레이어가 설정에서 고르기
askLanguage: true,          // 맨 처음 시작할 때 한 번 물어보기

title: { en: 'My First Game', ko: '나의 첫 게임' },   // 여러 개면 언어마다 적기
```

메뉴, 아이템, 몬스터 이름도 따라갑니다. 여러 언어를 지원하면 플레이어의 기기 언어로 시작합니다. 일본어와 중국어는 아직 원어민이 확인하지 않았으니 어색한 표현을 알려 주시면 고맙겠습니다. 자세한 것은 [언어](docs/ko/GUIDE.md#언어)에 있습니다.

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

<img src="docs/images/ko/screens.png" alt="대화, 가방, 상태, 상점 화면">
<img src="docs/images/ko/skins.png" alt="나무, 양피지, 석조, 마법서 스킨">

현대와 다른 세계를 오가는 이야기도 만들 수 있습니다. 현대 옷, 원룸, 밤거리, 그리고 넘어가는 연출 여섯 가지가 들어 있습니다.

<img src="docs/images/modern.png" alt="원룸, 밤거리, 마법진, 같은 거리의 예전 모습">

마법, 검술, 무투, 활, 보조까지 기술 36가지. 저마다 그림, 이펙트, 소리가 다르고, `STORY.skills`에서 새로 조립할 수도 있습니다.

검사, 마법사, 궁수, 성직자 네 직업이 능력치, 장비, 기술, 공격 방식까지 갖춰 들어 있습니다. 어디까지나 기본값이라 숫자 하나까지 바꾸거나, 새 직업을 더하거나, 직업 없는 게임을 만들 수 있습니다([안내](docs/ko/GUIDE.md#직업)).

<img src="docs/images/ko/skills.png" width="620" alt="기술 36가지를 쓰는 장면">

## 올리기

이야기는 그대로 두고 올릴 곳만 고릅니다. 결과는 `dist/` 아래 HTML 파일 하나입니다.

```bash
python3 tools/pack.py local     # 정적 웹, 앱의 웹뷰
python3 tools/pack.py pickle    # 피클 미니앱
python3 tools/pack.py muse      # 뮤즈 스페이스
python3 tools/pack.py server    # 직접 운영하는 서버
```

게임이 쓰는 것만 담기 때문에 가벼운 게임은 파일도 가볍습니다. 시작용 게임은 856KB가 아니라 453KB입니다. Vite와 webpack에서도 `npm i github:okchangwon/dot-rpg-kit`으로 쓸 수 있습니다. [쓰는 것만 담기](docs/ko/PLATFORM.md#쓰는-것만-담기)를 보세요.

| 함께하기 방식 | 쓰임 | 속임수 방지 |
|---|---|---|
| 서로 나누기 | 친구 2~4명 협동 | 없음. 믿는 사람끼리 |
| 서버가 판정 | 온라인 게임 | 이동, 전투, 골드, 아이템을 서버가 판정 |

저장, 로그인, 통신을 내 서비스에 붙이는 방법은 [어디서든 돌리기](docs/ko/PLATFORM.md)에 있습니다. 서버는 원하는 것으로 만들면 되고, 실행되는 예시는 [`examples/server`](examples/server/README.ko.md)에 있습니다.

## 폴더

```
game/       내 게임 (story.js, platform.js 를 고칩니다)
kit.html    제작 도구
src/        엔진과 에셋 원본
assets/     다른 엔진에서도 쓸 수 있는 PNG와 좌표 JSON
docs/       사용법, 기획 노트, 재료 이름, 실행 환경, 에셋 규격 (한국어는 docs/ko/)
examples/   온라인 서버 예시 (Node.js)
tools/      빌드, 묶기, 게임 점검, 자동 시험
```

`src/`를 고쳤다면 `python3 tools/build.py`로 `kit.html`과 `game/`을 다시 만듭니다.

## 지금 상태

- 데스크톱 Chromium에서 휴대폰 화면 크기로 자동 시험합니다. 실제 안드로이드와 iOS 기기, 피클과 뮤즈 앱에서는 아직 충분히 확인하지 못했습니다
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
