# 어디서든 돌아가게 하기

[English](../PLATFORM.md) · **한국어**

이야기(`game/story.js`)와 엔진은 그대로 두고, **실행 환경** 파일 하나만 바꿉니다.

| 올릴 곳 | 고르는 값 | 저장 | 함께하기 |
|---|---|---|---|
| 내 기기, 정적 웹, 앱의 웹뷰 | `'local'` | 그 기기 | 같은 기기의 탭(시험용), 서버 주소 입력 |
| [피클 미니앱](#피클-미니앱) | `'pickle'` | 그 기기. 백엔드를 붙이면 사람마다 | 백엔드를 붙이면 초대한 사람과 |
| [뮤즈 스페이스](#뮤즈-스페이스) | `'muse'` | 그 기기. 액션을 붙이면 스페이스의 DB | 액션을 붙이면 같은 스페이스를 쓰는 사람과 |
| claude.ai 아티팩트 | `'artifact'` | 그 기기 + 클라우드 | 초대한 사람과 |
| 직접 운영하는 서버 | 직접 작성 | 무엇이든 | 무엇이든 |

```
python3 tools/pack.py local      # dist/local/index.html
python3 tools/pack.py pickle     # dist/pickle/index.html
python3 tools/pack.py muse       # dist/muse/index.html
python3 tools/pack.py server     # game/platform.server.js 를 쓴다
```

내 환경을 더하려면 `game/platform.내이름.js`를 만들고 `python3 tools/pack.py 내이름`을 실행하세요.

## 쓰는 것만 담기

만드는 동안에는 키트의 모든 것이 들어 있습니다. 완성본에서는 게임이 쓰지 않는 몬스터, 아이템, 기술, 음악, 맵, 기능이 빠집니다. 시작용 게임은 856KB에서 453KB로(gzip 279 → 174KB), 샘플 이야기는 876KB에서 538KB로 줄어듭니다. 이야기는 고칠 것이 없습니다.

| 가진 것 | 하는 일 |
|---|---|
| 브라우저만 | `game/index.html`을 열거나 `game` 폴더를 그대로 올립니다. 빠지는 것 없이 똑같이 돌아갑니다 |
| 파이썬 | `python3 tools/pack.py local`. [Playwright](https://playwright.dev/python/)가 있으면 가장 작아집니다. 없으면 안 쓰는 기능만 빠지고 그림과 소리는 모두 남습니다 |
| Vite | `npm i github:okchangwon/dot-rpg-kit` 뒤에 아래 플러그인 |
| webpack | 설치는 같고, 아래 로더 |

**빠지면 안 될 것이 빠지지 않게.** 쓰는 것은 이야기에 적힌 이름을 읽어서 찾는데, `g.give(목록[n])`처럼 이름이 드러나지 않을 수도 있습니다. 그래서 줄인 게임을 쓰기 전에 먼저 시험합니다. 모든 대화와 이벤트를 돌리고 모든 맵을 그려서 줄이지 않은 게임과 견줍니다. 장면이 찾았는데 없던 것은 다시 넣습니다. 그래도 다른 곳이 있으면 그림과 소리를 모두 남기고 이유를 알려 줍니다.

시험하지 못한 장면은 목록으로 나옵니다. 그 장면이 이야기에 이름이 없는 것을 쓴다면 이야기 아무 곳에나 적어 두세요.

```js
keep: ['golem', 'crown', 'boss'],
```

묶은 파일을 직접 고치지 말고 `platform.<이름>.js`를 고친 뒤 다시 묶으세요. 그 환경에 함께하기가 없으면 관련 코드도 빠져 있습니다.

`pack.py`에 붙이는 말: `--keep golem,crown`은 위와 같고, `--unchecked`는 시험을 건너뛰고, `--whole`은 아무것도 빼지 않습니다.

### Vite와 webpack

이야기는 그대로이고, 첫 줄만 `window.STORY = K => ({ … })` 대신 `export default K => ({ … })`로 시작합니다.

```js
// main.js
import { boot } from 'dot-rpg-kit';
import story from './story.js';
boot(document.getElementById('game'), story);          // 필요하면 셋째 자리에 window.PLATFORM에 적을 값
```

```js
// vite.config.js
import dotRpgKit from 'dot-rpg-kit/vite';
export default { plugins: [dotRpgKit()] };
```

```js
// webpack.config.js
module: { rules: [{ test: /slim[\\/]kit\.min\.js$/, use: 'dot-rpg-kit/webpack' }] }
```

개발 중에는 전부 들어 있습니다. 배포용 빌드에서는 안 쓰는 기능이 빠지고, 아래 명령을 한 번 돌린 뒤부터는 그림과 소리도 빠집니다.

```
npm i -D playwright && npx playwright install chromium
npx dot-rpg-kit check "npm run build" dist     # 빌드 명령과 결과 폴더
npm run build
```

결과는 `dot-rpg-kit.json`에 적힙니다. 프로젝트와 함께 보관하세요. 이야기를 고치면 이 명령을 다시 돌릴 때까지 빌드가 그림과 소리를 모두 남깁니다.

- 둘 다 쓰는 설정: `{ keep: ['golem'], story: 'src/story', unchecked: true }`. `story`는 `import.meta.glob`처럼 보통의 import로 이어지지 않는 파일이 있을 때 적습니다
- 게임이 화면 전체를 씁니다. 다른 페이지 안에 넣으려면 iframe을 쓰세요
- npm에는 올라가 있지 않아 GitHub에서 설치합니다. 완성된 예시는 [examples/vite](https://github.com/okchangwon/dot-rpg-kit/tree/main/examples/vite)와 [examples/webpack](https://github.com/okchangwon/dot-rpg-kit/tree/main/examples/webpack)에 있습니다

## 환경 파일

```js
window.PLATFORM = P => ({
  base: 'local',                    // 이 환경에서 시작해 아래에 적은 것만 바꾼다
  storage: P.store.http('api/save'),
  user:  async () => ({ id: 'u1', name: '하린' }),
  multi: { friends: P.channel.http('api/room', { name: '친구와 함께하기', rooms: true }) },
  event: (name, data) => { if (name === 'end') sendScore(data); }
});
```

| 항목 | 모양 | 뜻 |
|---|---|---|
| `storage` | `{ load(key), save(key, 글자), remove(key) }` | 저장하는 곳. Promise도 됩니다 |
| `cloud` | `storage`와 같음 | 있으면 저장 탭에 "다른 기기에서 이어 하기"가 생깁니다 |
| `user()` | `{ id, name }` 또는 `null` | 로그인한 사람. 함께하기의 기본 이름이 됩니다 |
| `token(key)` | 글자 | 서버 방식에서 `join`에 실어 보낼 로그인 증표 |
| `multi` | `{ 이름: 통신 방식 }` | 함께 탭에 나올 목록. 비우면 탭이 사라집니다 |
| `copy`, `download` | 함수 | 복사와 파일 저장이 막힌 곳에서 바꿉니다 |
| `ready(KIT)` | 함수 | 게임이 준비된 뒤 한 번 |
| `event(이름, 내용)` | 함수 | `start` `map` `level` `quest` `save` `down` `end`. 이야기에서 `g.event('이름', 내용)`으로 직접 보낼 수도 있습니다 |

미리 만들어 둔 부품: `P.store.http`, `P.channel.http / socket / tab / room`, `P.link.http / socket`.

백엔드를 주소로 부르지 않는 곳에서는 `P.store.call(함수)`, `P.channel.call(함수)`, `P.link.call(함수)`를 쓰세요. 주고받는 모양은 `http`와 같고, 직접 적은 함수를 거칩니다.

이야기에서 정한 `STORY.system.save.store`가 `'auto'`(기본)일 때만 환경의 `storage`를 씁니다.

## 함께하기: 두 가지 약속

### 1. 서로 나누기 (친구끼리 협동)

각자의 상태를 다른 사람에게 전하기만 하면 됩니다. 서버는 내용을 몰라도 됩니다. 속임수를 막지는 못합니다.

```js
{ name: '친구와 함께하기', rooms: true,        // rooms: 방 이름을 적게 한다
  async open(receive, { game, room, name, lost }) {
    // receive([{ id, st }, …]) : 나를 뺀 사람들의 최신 상태를 통째로
    // lost() : 연결이 끊겼을 때
    return { id: '내 id', send(st) { }, close() { }, every: 90, coop: true };
  } }
```

- `every`: 내 상태를 보내는 간격(밀리초). 느린 통로일수록 크게 잡으면 움직임과 판정에 여유를 둡니다
- `coop: false`: 서로 보이고 말만 하고, 몬스터는 각자 잡습니다. 아주 느린 통로에 알맞습니다

**`P.channel.http(주소)`가 부르는 것** (POST, JSON)

| 보냄 | 돌려받음 |
|---|---|
| `{ game, room, id, st }` | `{ id?, peers: [{ id, st }] }` |
| `{ game, room, id, bye: true }` | 아무거나 |

백엔드가 할 일은 `game + room`별로 사람마다 마지막 `st` 하나를 기억했다가, 5초 넘게 소식이 없는 사람을 빼고 돌려주는 것입니다. `id`를 돌려주면 그 값으로 바뀝니다. 로그인한 사람의 값에 탭 구분을 붙여 쓰면 남을 흉내 낼 수 없습니다.

**`P.channel.socket(주소)`**: `{ id, st, game, room }`을 받으면 같은 `game + room`의 다른 사람에게 그대로 돌려주는 중계 서버면 됩니다.

### 2. 서버가 판정 (온라인 게임)

```js
{ name: '온라인 세계', kind: 'server', key: '증표를 구분할 이름',
  async open({ receive, closed }) { return { send(msg) { }, close() { } }; } }
```

`send`와 `receive`로 오가는 메시지는 아래와 같습니다. 웹소켓이면 `P.link.socket(주소)`, 웹소켓을 못 쓰면 `P.link.http(주소)`를 쓰세요. `http`는 `{ sid, msgs: [] }`를 보내고 `{ msgs: [] }`를 받습니다. 끝낼 때는 `{ sid, bye: true }`를 보냅니다.

| 기기 → 서버 | |
|---|---|
| `join` | `{ token, name, sprite, game }` |
| `mv` | `{ m: 맵, x, y, r: 방향, a: 동작 }` |
| `atk`, `skill` | `{ r }`, `{ k: 기술, r }` |
| `use` `equip` `buy` `sell` `chest` `quest` `grant` `warp` `rest` `battle` | `{ rid, … }`. 서버는 `{ t: 're', rid, ok, m? }`로 답합니다 |
| `chat` `emo` `story` | 말, 감정 표현, 이야기 기억(보상과 무관) |

| 서버 → 기기 | |
|---|---|
| `hi` / `no` | `{ id, token?, me: 내 상태 }` / `{ m: 거절한 까닭 }` |
| `snap` | `{ map, p: 사람들, m: 몬스터들, e: 일어난 일 }`, 초당 10번쯤 |
| `me` `map` `pos` `chat` `note` | 바뀐 내 상태, 맵 이동, 위치 바로잡기, 말, 알림 |

규칙(`src/53-rules.js`), 몬스터 행동(`src/54-ai.js`), 기술(`src/54-skill.js`)은 화면이 없는 순수 코드라 Node.js, Deno, Workers 같은 곳에서 그대로 쓸 수 있습니다. 맵과 아이템은 `game/index.html#world`에서 받는 `world.json`에 들어 있습니다. 메시지의 자세한 모양은 실행되는 예시 `examples/server/server.js`를 보세요. 키트는 이 예시 없이도 돌아갑니다.

## 백엔드에 저장하기

**`P.store.http(주소)`가 부르는 것** (POST, JSON): `{ op: 'load', key }` → `{ v: 글자 | null }`, `{ op: 'save', key, v }`, `{ op: 'remove', key }`.

저장 방식이 `live`이거나 함께하는 동안에는 물건·골드·퀘스트가 바뀔 때마다, 그리고 움직이는 동안 5초쯤마다 `save`를 부릅니다(`STORY.system.save.liveSec`). 한 번에 하나씩 보내고, 실패하면 간격을 늘려 다시 보냅니다. `load`가 실패하면 새 게임으로 덮어쓰지 않도록 다시 시도할지 묻습니다. 그러니 기록이 **없을 때는** `{ v: null }`을, **읽지 못했을 때는** 오류 상태 코드를 돌려주세요. 같은 계정으로 두 기기에서 동시에 하면 나중에 저장한 쪽이 남습니다.

## 피클 미니앱

공식 문서가 아니라 공개된 미니앱 저장소들을 보고 맞춘 내용입니다. 올리기 전에 한 번 확인하세요.

- 화면(`index.html`)에서 외부 주소를 직접 부를 수 없습니다. 이 키트는 외부 요청을 하지 않으니 그대로 올릴 수 있습니다
- 백엔드(`app.py`)는 선택입니다. 화면은 `api/…` 상대 주소로 부릅니다. 요청 하나는 10초, 192KB까지라고 알려져 있습니다
- 백엔드에는 사용자마다 다른 `X-User` 헤더가 붙습니다. 저장과 함께하기에서 사람을 구분할 때 화면이 보낸 `id` 대신 이 값을 쓰세요
- 함께하기는 "함께 쓰기"로 초대한 사람들이 같은 백엔드를 볼 때 됩니다
- 별도 서버를 붙이려면 화면이 아니라 백엔드가 그 서버를 대신 불러야 합니다. 스토어에 공개한 버전은 백엔드의 인터넷도 막힌다고 하니, 스토어용은 화면만으로 돌아가게 만드세요
- 파일 저장(`download`)이 막힐 수 있습니다. `system.save.export: true`로 켜면 저장 코드로 옮길 수 있습니다
- 스토어는 예시 데이터에 13자리 숫자가 이어지면 주민등록번호로 보고 막는다고 합니다. 이 키트의 저장 기록에는 그런 숫자가 없습니다
- 스토어 홍보 화면은 연 지 2초쯤에 찍힌다고 합니다. 어두운 프롤로그가 찍힐 수 있으니, 예시 데이터에 초반 저장 기록을 넣어 게임 화면이 나오게 하세요

피클에 이렇게 부탁하면 됩니다: "dist/pickle/index.html로 미니앱을 만들어 줘. 고치지 말고 그대로 써 줘."

## 뮤즈 스페이스

Meta의 뮤즈 앱 안에서 도는 미니앱("스페이스")입니다. 공식 개발 문서가 아니라 실행 환경에 대한 설명을 받아 맞춘 내용이고, 실제 앱에서는 아직 시험하지 못했습니다. 공유하기 전에 한 번 확인하세요.

**환경의 특징**

- 화면은 휴대폰 앱의 웹뷰나 데스크톱 브라우저에서 표준 웹 그대로 돕니다. 이 키트는 Canvas 2D와 Web Audio만 쓰므로 잘 맞습니다
- 실행 중에 외부 서버를 부르는 일은 제한될 수 있습니다. 묶은 게임은 불러올 것이 없는 파일 하나라 상관없습니다. 따로 운영하는 게임 서버에는 닿지 않을 수 있습니다
- 열려면 인터넷이 필요합니다. 서비스 워커나 설치형 앱은 기대하기 어렵습니다
- 빌드는 뮤즈가 합니다. 소스를 직접 고치는 화면이 없으니, 이 키트에서 고쳐 다시 묶은 뒤 파일을 바꿔 달라고 하세요

**정적 페이지로 (기본)**

뮤즈에 `dist/muse/index.html`을 주고 이렇게 부탁합니다: "이 파일로 스페이스를 만들어 줘. 정적 페이지로 그대로 올리고, 다시 쓰거나 나누지 말아 줘."

저장은 그 기기의 브라우저 저장 공간에 남고, 함께 탭은 나오지 않습니다.

**스페이스의 DB를 쓰려면**

저장형 스페이스는 미리 선언한 **액션**으로만 데이터에 닿을 수 있습니다. 뮤즈에 이 두 가지를 선언해 달라고 하세요.

| 액션 | 입력 | 결과 |
|---|---|---|
| `save` | `{ op: 'load' \| 'save' \| 'remove', key, v }` | `load`는 `{ v: 글자 \| null }`. 로그인한 사람마다 따로 보관 |
| `room` | `{ game, room, id, st }` 또는 `{ game, room, id, bye: true }` | `{ peers: [{ id, st }] }`: 같은 `game + room`에서 5초 안에 소식이 있던 다른 사람들의 마지막 상태 |

그다음 `game/platform.muse.js`에서 연결합니다. `callAction`은 뮤즈가 만들어 준 액션 호출 방법으로 바꾸세요.

```js
window.PLATFORM = P => ({
  base: 'muse',
  storage: P.store.call(input => callAction('save', input)),
  multi: { friends: P.channel.call(input => callAction('room', input), { every: 1000 }) }
});
```

- 액션이 사람을 구분하지 못하면 저장은 기기에 두고 `room`만 쓰세요. 그러지 않으면 서로의 기록을 덮어씁니다
- 액션이 느리면 `every`를 늘리거나 `coop: false`를 더하세요
- 공개 공유 링크는 데이터가 분리된 복사본입니다. 원본의 저장 기록과 사람은 복사본에 나오지 않고, 새 버전의 코드는 직접 동기화해야 합니다
