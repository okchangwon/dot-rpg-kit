# 기여하기

버그 신고, 새 에셋, 문서 고치기 모두 환영합니다.

## 고치는 순서

1. `src/`를 고칩니다. `kit.html`, `game/dot-rpg-kit.js`, `game/index.html`, `docs/GUIDE.md`는 만들어지는 파일이라 직접 고치지 않습니다
2. `python3 tools/build.py`
3. `kit.html`을 열어 확인하고, 관련된 [자동 시험](tools/test/README.md)을 돌립니다
4. 만들어진 파일까지 함께 커밋합니다

사용법 문서는 `src/shell.html`의 사용법 부분을 고치면 `docs/GUIDE.md`에도 반영됩니다. README 그림은 `python3 tools/pack.py local story-sample.js` 뒤에 `python3 tools/shots.py`로 다시 만듭니다.

## 지킬 것

- 외부 라이브러리, 웹폰트, 이미지 파일을 넣지 않습니다
- 그림과 이름은 직접 만든 것만 넣습니다. 다른 게임의 캐릭터나 도트를 옮기지 않습니다
- `src/`의 파일은 하나로 이어 붙으므로 전역 이름이 겹치지 않게 합니다
- `53-rules.js`와 `54-ai.js`는 서버에서도 쓰므로 화면과 관련된 코드를 넣지 않습니다
- 다른 사람이 보낸 값은 `textContent`로만 화면에 씁니다

## 버그 신고에 적어 주세요

기기와 브라우저, 어디서 돌렸는지(파일, 웹, 피클 등), 다시 나타나게 하는 방법, 화면 아래에 뜬 붉은 글씨.

## 라이선스

보내 주신 코드는 [MIT](LICENSE), 그림과 소리와 맵은 [CC0 1.0](LICENSE-ASSETS)으로 공개됩니다. 그렇게 공개할 수 있는 것만 보내 주세요.
