# 다섯 영웅의 거짓

`pickle-demo` 브랜치의 데모 게임입니다. 이야기 전체가 `game/story.js` 한 파일에 있습니다.

- **해 보기**: `game/index.html`을 브라우저로 엽니다
- **피클용 한 파일**: `python3 tools/pack.py pickle` → `dist/pickle/index.html`. 외부 요청이 없고, 저장은 기기에 자동으로 됩니다
- **분량**: 다섯 장과 종장, 장면 96개, 맵 61개, 곁 퀘스트 18개, 되돌릴 수 없는 선택 5개, 엔딩 1개

## 고칠 때

장면은 `S(장, 이름, 목표, 맵, 자리, 설정, 진행)`으로 순서대로 이어집니다. 대사는 `이름: 말`, 지문은 `- 지문`으로 씁니다.

## 시험

| 명령 | 보는 것 |
|---|---|
| `python3 tools/check.py --quick` | 없는 이름, 닿을 수 없는 자리 |
| `python3 tools/test/five.py 0` | 처음부터 엔딩까지 완주. `1 side`를 붙이면 다른 선택과 곁 퀘스트, `0 fair`는 정해진 장비로 싸움 균형 |
| `python3 tools/test/five_side.py` | 곁 퀘스트 18개 |
| `python3 tools/test/five_resume.py` | 중간에 닫았다 이어 하기, 보스에게 진 뒤 다시 하기 |

`lang.py`와 `agents.py`는 키트의 시작용 이야기를 기준으로 하므로 `main`에서 돌립니다.
