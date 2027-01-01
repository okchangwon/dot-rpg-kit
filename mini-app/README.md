# 눈떠보니 중세 RPG 주인공

피클 미니앱으로 올릴 게임입니다. 필요한 파일은 이 폴더의 `index.html` 하나예요.

- 그림, 소리, 이야기가 모두 `index.html` 안에 들어 있습니다. 바깥 주소를 부르지 않고 백엔드(`app.py`)도 필요 없습니다
- 저장은 하던 기기에 남습니다. 맵을 옮기거나 퀘스트를 끝낼 때 자동으로 저장하고, 다시 열면 이어집니다
- 한국어와 영어(설정에서 고르기), 혼자 하는 게임, 처음부터 엔딩까지 25분쯤입니다

## 피클에게 부탁할 때

> `mini-app/index.html`로 미니앱을 만들어 줘. 파일은 고치지 말고 그대로 써 줘. 이름은 "눈떠보니 중세 RPG 주인공".

## 고칠 때

이야기, 맵, 싸움은 모두 `game/story.js`에 있습니다. `mini-app/index.html`은 묶어서 나온 파일이라 직접 고치지 말고, `game/story.js`를 고친 뒤 다시 묶으세요.

```bash
python3 tools/check.py                          # 점검 (Playwright 필요)
python3 tools/test/awake.py en                  # 영어로 처음부터 엔딩까지, 번역이 빠진 줄 찾기 (ko도 됨)
python3 tools/pack.py pickle                    # dist/pickle/index.html
cp dist/pickle/index.html mini-app/index.html
```
