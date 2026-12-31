# 자동 시험

Python과 Playwright(`pip install playwright pillow`, `playwright install chromium`)가 필요합니다. 서버 시험은 먼저 `examples/server/`에서 `npm install`을 하세요. 임시 저장은 `/tmp`를 씁니다.

| 파일 | 보는 것 |
|---|---|
| `play.py` | 예시 이야기를 끝까지, 맵마다 갈 수 있는지, 편집기, 도감 |
| `save.py` | 저장 칸, 자동 저장, 코드, 직접 만든 저장소, 실시간 방(모의) |
| `coop.py` | 세 탭으로 협동 사냥과 방장 넘기기 |
| `server.py` | 두 사람 접속, 속임수 거부, 서버를 껐다 켠 뒤 이어 하기. `world-sample.json`도 다시 만듭니다 |
| `server_boss.py` | 쓰러짐, 보스, 퀘스트 보상, 부하 |
| `shop.py`, `server_shop.py` | 상점 수량, 비교, 착용, 되팔기, 이상한 개수 거부 |
| `skin.py` | 창 스킨 다섯 가지의 주요 화면과 직접 그린 창틀 |
| `platform.py` | 피클과 비슷한 제약, 백엔드 저장, 느린 통로로 협동, 서버 판정 통로 |
| `savemode.py` | 저장 방식 네 가지, 함께하기 강제, 실패와 다시 시도 |
| `docs.py` | 사용법의 예제 코드가 실제로 도는지 |

화면은 `tools/test/shot/`에 남습니다.
