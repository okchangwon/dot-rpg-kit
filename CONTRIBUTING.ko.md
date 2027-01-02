# 기여하기

[English](CONTRIBUTING.md) · **한국어**

버그 신고, 새 에셋, 문서 고치기 모두 환영합니다.

## 고치는 순서

1. `src/`를 고칩니다. `kit.html`, `game/dot-rpg-kit.js`, `game/index.html`, `game/story-sample.js`, `docs/GUIDE.md`, `docs/ko/GUIDE.md`는 만들어지는 파일이라 직접 고치지 않습니다
2. `python3 tools/build.py`
3. `kit.html`을 열어 확인하고, 관련된 [자동 시험](tools/test/README.md)을 `python3 tools/test/run.py shop menu`처럼 돌립니다. 이름을 빼면 전부 돌립니다. 푸시하거나 풀 리퀘스트를 열면 GitHub에서도 돌아갑니다
4. 에셋을 더하거나 이름을 바꿨다면 `python3 tools/ids.py`로 `docs/IDS.md`와 `game/dot-rpg-kit.d.ts`를 새로 만듭니다. 사건 명령이나 스토리 항목을 더했다면 먼저 `src/types.d.ts`에 적습니다
5. 게임을 만드는 사람에게 영향이 있으면 `CHANGELOG.md`에 한 줄 적습니다
6. `npm install`을 한 번 해 둡니다. 그다음부터 `build.py`가 완성본을 잘라 내는 작은 키트 `slim/`도 함께 만듭니다. 그전까지 `pack.py`는 아무것도 빼지 않습니다
7. 만들어진 파일까지 함께 커밋합니다

사용법은 `src/shell.html`에 영어(`d-en`)와 한국어(`d-ko`)로 한 벌씩 있습니다. README 그림은 `python3 tools/pack.py local story-sample.js --whole` 뒤에 `python3 tools/shots.py en`과 `python3 tools/shots.py ko`로 다시 만듭니다. 맨 위 전투 장면은 `python3 tools/hero.py`로 따로 만듭니다.

공개 사이트는 `python3 tools/site.py`가 `site/`, `kit.html`(플레이그라운드), 두 데모 브랜치로 만듭니다. `main`이나 데모 브랜치에 푸시하면 GitHub가 올립니다.

## 글과 번역

- 소스의 글은 영어로 쓰고 `tr('…')`로 감쌉니다. 번역은 `src/09-lang-ko.js`, `09-lang-ja.js`, `09-lang-zh.js`에 적고, 세 표에는 같은 글이 들어 있어야 합니다
- `python3 tools/test/lang.py`가 번역이 빠진 글을 찾아 줍니다
- 언어를 더하려면 `src/09-lang-ja.js`를 복사해 오른쪽을 옮기고 `tools/build.py`의 `ENGINE`에 더합니다. 일본어와 중국어를 고쳐 주시면 특히 고맙습니다
- 문서는 두 벌입니다: `README.md`와 `README.ko.md`, `docs/`와 `docs/ko/`. `README.ja.md`와 `README.zh.md`는 조금 짧고, 그 언어로 된 사용법은 없습니다. 한쪽만 쓸 수 있으면 풀 리퀘스트에 그렇게 적어 주세요

## 작은 키트

`tools/slim.mjs`가 몬스터, 아이템, 기술, 음악, 물건, 맵 생성기, 큰 함수를 하나씩 부분으로 표시하고, 각 부분이 어떤 부분을 쓰는지 적어 둡니다. `tools/slim.py`와 `slim/pick.mjs`는 이야기에서 시작해 그 기록을 따라갑니다. 둘의 결과는 같아야 하니 함께 고쳐 주세요.

- 이름으로 찾는 표를 새로 만들면 `tools/slim.mjs`의 `TABLES`와 `REG`에 넣습니다. 넣지 않으면 늘 남습니다
- 이름은 문자열로 온전히 적습니다. `'tree' + n`과 이름 뒤에 숫자가 붙는 모양은 알아봅니다
- 표에 든 개수나 순서에 기대는 코드를 쓰지 않습니다
- `python3 tools/test/slim.py --all`은 하나씩만 남겨 전체 키트와 견줍니다. `bundlers.py`는 같은 게임을 파이썬, Vite, webpack으로 만듭니다

## 지킬 것

- 외부 라이브러리, 웹폰트, 이미지 파일을 넣지 않습니다
- 그림과 이름은 직접 만든 것만 넣습니다. 다른 게임의 캐릭터나 도트를 옮기지 않습니다
- `src/`의 파일은 하나로 이어 붙으므로 전역 이름이 겹치지 않게 합니다
- `53-rules.js`, `54-ai.js`, `54-skill.js`는 서버에서도 쓰므로 화면과 관련된 코드를 넣지 않습니다
- 다른 사람이 보낸 값은 `textContent`로만 화면에 씁니다

## 버그 신고에 적어 주세요

기기와 브라우저, 어디서 돌렸는지(파일, 웹, 피클, 뮤즈 등), 다시 나타나게 하는 방법, 화면 아래에 뜬 붉은 글씨.

## 라이선스

보내 주신 코드는 [MIT](LICENSE), 그림과 소리와 맵은 [CC0 1.0](LICENSE-ASSETS)으로 공개됩니다. 그렇게 공개할 수 있는 것만 보내 주세요.
