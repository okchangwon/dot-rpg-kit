# 등불 게임 키트

그림, 소리, 전투, 가방, 상점, 퀘스트, 저장, 함께하기가 들어 있는 세로 화면 도트 RPG 키트입니다. 이야기는 `STORY` 한 곳에만 씁니다.

- `game/index.html` : 게임만 실행되는 화면. 더블 클릭하면 열립니다
- `game/story.js` : **직접 고치는 파일.** 지금은 가장 작은 게임이 들어 있습니다
- `game/story-sample.js` : 키트에 들어 있는 예시 이야기 (story.js 자리에 넣으면 그대로 실행됩니다)
- `game/lantern-kit.js` : 엔진과 에셋. 외부 라이브러리가 없습니다
- `kit.html` : 맵 편집기, 에셋 도감, 사용법이 함께 있는 화면
- `assets/` : 다른 엔진에서 쓸 수 있는 모음 그림(PNG)과 좌표(JSON)
- `src/` : 나눠 놓은 원본 코드. 고친 뒤 `python3 tools/build.py`를 실행하면 `kit.html`과 `game/`이 새로 만들어집니다
- `game/platform.js` : 어디서 돌릴지 고르는 파일
- `docs/PLATFORM.md` : 피클 미니앱, 내 서버 등에 붙이는 방법
- `examples/server/` : 온라인 게임 서버 예시 (Node.js). 없어도 키트는 돌아갑니다
- `tools/` : 빌드, 묶기, 자동 시험

## 만드는 순서
1. `kit.html`의 맵 편집에서 맵을 그리고 [코드]를 복사합니다
2. `game/story.js`의 `maps` 안에 붙여 넣습니다
3. `npcs`의 `talk`, `events`의 `run`, `quests`를 채웁니다

명령 목록은 `kit.html`의 [사용법] 탭에 있습니다.

## 화면과 소리
- 장비 칸, 능력치, 가방 모양, 색, 계산식, 움직임 세기는 `STORY.system`에서 바꿉니다. `kit.html`의 [화면] 탭에서 보며 고치고 코드를 복사할 수 있습니다
- 창 모양은 `theme.skin`으로 고릅니다: `wood`(기본), `parchment`, `stone`, `tome`, `plain`. 직접 그린 9분할 PNG는 `theme.image`, 새 스킨은 `src/58-skin.js` 맨 위 설명을 보세요
- 새 메뉴 탭은 `system.menu`에 `{ id, name, draw(box, g) }`, 기본 화면 교체는 `system.screens`
- 새 곡은 `STORY.music`에 멜로디와 코드로 적거나 `{ name, file: 'music/내곡.mp3' }`로 넣습니다. 파일은 `game/music/`에 두세요
- 맵 음악 이름 뒤에 `_night`를 붙인 곡이 있으면 밤에 자동으로 바뀝니다

## 저장
`STORY.system.save.mode`로 고릅니다: `manual`(플레이어가 저장), `auto`(칸 + 자동, 기본), `live`(하는 대로 실시간), `none`(저장 안 함). 함께하는 동안에는 언제나 실시간 저장이 강제되고, 서버 방식에서는 서버가 저장합니다. 칸 수, 저장 조건, 옛 기록 변환도 정할 수 있고, 저장되는 곳은 실행 환경이 정합니다.

## 어디서 돌릴까
같은 게임을 내 기기, 정적 웹, 피클 미니앱, claude.ai 아티팩트, 직접 운영하는 서버에 올릴 수 있습니다. 이야기는 그대로 두고 `game/platform.js`만 바꿉니다.

```
python3 tools/pack.py local     # 파일 하나로 묶기
python3 tools/pack.py pickle    # 피클 미니앱용
```

저장, 로그인, 함께하기를 내 서비스에 맞게 바꾸는 방법은 [docs/PLATFORM.md](docs/PLATFORM.md)에 있습니다.

## 함께하기
| 방식 | 쓰임 | 필요한 것 |
|---|---|---|
| 서로 나누기 | 친구 2~4명과 협동 | 상태를 전해 주는 통로. 속임수는 막지 못합니다 |
| 서버가 판정 | 온라인 게임 | 이동, 전투, 골드, 아이템을 판정하는 서버 |

키트에는 화면 쪽과 주고받는 약속까지 들어 있고, 서버는 원하는 것으로 만들면 됩니다. 실행되는 예시는 [examples/server](examples/server/README.md)에 있습니다.

## 에셋 규격
| 분류 | 칸 크기 | 배열 |
|---|---|---|
| 인물 | 24×32 | 열: 대기 2, 걷기 4, (전투 가능 인물) 공격 4, 피격 1 / 행: 앞, 뒤, 오른쪽, 왼쪽 |
| 몬스터 | 32×32, 보스 64×64 | 열: 대기 2, 이동 4, 공격 3, 피격 1 / 행: 앞, 뒤, 오른쪽, 왼쪽 |
| 아이템 | 16×16 | 한 장 |
| 이펙트 | 48×48 | 가로 8프레임 |
| 지형 | 16×16 타일 | 견본 6×6타일. 자동 연결은 엔진이 합니다 |

## 직접 추가하기
- 몬스터 색·능력치 변형: `KIT.defMon('slime_night', '밤 슬라임', { body: 'slime', ramp: 'dark', sub: 'brown', stat: { hp: 30, atk: 9, def: 1, spd: 26, exp: 14, gold: 9 }, ai: 'hop', drops: [['jelly', 0.5]] })`
- 아이템: `STORY.items`, 인물 색 변형: `STORY.chars`
- `ai` 종류: hop, chase, fly, charge, flee, root, shoot:탄이름, boss:탄이름
