# 사용법

[English](../GUIDE.md)

<!-- Made by tools/build.py from src/shell.html. Do not edit -->

`kit.html`의 [사용법] 탭과 같은 내용입니다.

- [만드는 순서](#만드는-순서)
- [가장 작은 게임](#가장-작은-게임)
- [맵 그리기](#맵-그리기)
- [현대 장면](#현대-장면)
- [아이템 만들기](#아이템-만들기)
- [기술](#기술)
- [직업](#직업)
- [상점, 대장간, 여관](#상점-대장간-여관)
- [퀘스트 만들기](#퀘스트-만들기)
- [이벤트 만들기](#이벤트-만들기)
- [언어](#언어)
- [이벤트에서 쓰는 명령](#이벤트에서-쓰는-명령)
- [맵에 넣는 것](#맵에-넣는-것)
- [몬스터 레벨](#몬스터-레벨)
- [장비 칸, 능력치, 메뉴 바꾸기](#장비-칸-능력치-메뉴-바꾸기)
- [창 모양(스킨) 바꾸기](#창-모양스킨-바꾸기)
- [배경음악 만들기](#배경음악-만들기)
- [움직임 연출](#움직임-연출)
- [색을 바꿔 새 인물 만들기](#색을-바꿔-새-인물-만들기)
- [저장 방식 바꾸기](#저장-방식-바꾸기)
- [어디서 돌릴지 정하기](#어디서-돌릴지-정하기)
- [함께하기](#함께하기)
- [서버에서 돌리는 게임](#서버에서-돌리는-게임)
- [알아 둘 점](#알아-둘-점)

## 만드는 순서

1. **맵** 탭에서 땅을 칠하고 나무와 집, 인물, 몬스터를 놓습니다.
2. **걸어 보기**로 바로 돌아다니며 확인합니다.
3. **코드**를 눌러 나온 글을 `STORY.maps` 안에 붙여 넣습니다.
4. 인물의 `talk`에 대사를, `events`에 사건을 적습니다.
5. `game/index.html#check`를 열어 갈 수 없거나 끝낼 수 없는 곳이 있는지 확인합니다.

코드를 직접 쓰지 않는다면 키트 폴더를 AI 코딩 에이전트에서 열고 만들고 싶은 게임을 말하세요. `AGENTS.md`의 규칙대로 만들어 줍니다.

**쓰면서 이름 찾기.** VS Code 같은 편집기에서 `game/story.js`를 열면 명령, 항목, 몬스터와 아이템 이름이 쓰는 도중에 뜨고, 잘못 쓴 명령에는 밑줄이 그어집니다. 설치할 것은 없고, `window.STORY` 위의 `/** @returns {Story} */` 한 줄만 그대로 두면 됩니다. 밑줄이 거슬리면 `game/jsconfig.json`에서 `checkJs`를 `false`로 바꾸세요. 이름 추천은 그대로 나옵니다.

## 가장 작은 게임

```js
window.STORY = K => {
  const field = K.autoMap('meadow', 28, 34, 3); // 테마, 가로, 세로, 모양 번호
  return {
    id: 'my-game', languages: ['ko'],
    title: '나의 첫 게임',
    start: { map: 'home', at: field.entry, face: 'up', hour: 10 },
    hero: { sprite: 'rogue', name: '하린', hp: 30, mp: 12, atk: 4, items: { sword: 1, potion: 3 }, equip: { weapon: 'sword' }, skills: ['wind'] },
    quests: {
      first: { name: '첫 부탁', steps: ['슬라임 젤리 2개를 모아 이삭에게 돌아가기'], need: { jelly: 2 }, reward: { gold: 50, exp: 15 } }
    },
    maps: {
      home: {
        name: '시작의 들판', layout: field,
        monsters: [{ type: 'slime', at: field.spots[1], count: 3, range: 5 }],
        npcs: [{ id: 'isak', sprite: 'farmer', at: [field.entry[0], field.entry[1] - 3], talk: async g => {
          if (!g.quest('first')) {
            const a = await g.ask('슬라임 좀 쫓아 줄래?', ['그래', '싫어'], 'isak');
            if (a === 0) g.quest('first', 1);
          } else if (g.quest('first') < 99 && await g.questDone('first')) await g.say('isak', '고마워!');
          else await g.say('isak', '젤리는 모았어?');
        } }]
      }
    }
  };
}
```

## 맵 그리기

**맵** 탭에서 모두 합니다. 그리던 맵은 이 기기에 남아 있습니다.

1. **새 맵·설정**: 테마를 골라 자동으로 만들거나 빈 땅에서 시작합니다. 크기, 밝기, 날씨, 음악도 여기서 정합니다.
2. **칠하기**: 아래에서 땅, 바닥, 물, 벽을 고르고 손가락으로 그립니다. 경계는 알아서 이어집니다. **붓**으로 굵기를 바꾸고 **채우기**로 한 구역을 채웁니다.
3. **놓기**: 눌러서 나무, 건물, 소품, 인물, 몬스터를 놓습니다. **표시**에 시작 위치와 보물상자가 있습니다.
4. **지우기**는 누른 것을 없앱니다. **취소**로 40번까지 되돌릴 수 있습니다.
5. **이동**은 화면을 옮깁니다. 어떤 도구에서든 두 손가락으로 옮기고 벌려서 확대할 수 있습니다.
6. **걸어 보기**로 주인공을 세워 길과 벽을 확인합니다.
7. **코드**를 복사해 `STORY.maps` 안에 붙여 넣고 `my_map`을 원하는 이름으로 바꿉니다.

위치는 왼쪽 위에서부터 센 칸 수입니다. `[8, 5]`는 오른쪽으로 8칸, 아래로 5칸이에요. 붙여 넣은 코드에서 세 가지는 직접 적습니다: `talk`의 대사, `exits`의 출입구, `events`의 사건. 상자에는 회복 물약이 들어 있으니 `item`을 원하는 것으로 바꾸세요.

두 맵을 이으려면 서로를 가리키는 출입구를 하나씩 둡니다. 도착 위치는 출입구에서 한두 칸 떨어뜨리세요. 붙어 있으면 바로 되돌아갑니다.

```js
// 마을: 위쪽 가장자리로 나가면 언덕
exits: [{ rect: [13, 0, 3, 1], to: 'hill', at: [14, 30], face: 'up' }]
// 언덕: 아래쪽 가장자리로 나가면 마을
exits: [{ rect: [13, 32, 3, 2], to: 'village', at: [14, 3], face: 'down' }]
```

코드로도 맵을 만들 수 있습니다. **마을**은 지형에서 시작하기 때문에 뼈대마다 다니는 방법이 다릅니다. 한 게임에서 같은 뼈대는 한 번만 쓰세요.

```js
const home = K.autoTown('harbor', 0, 0, 3, { look: 'snow' });   // 뼈대, 가로, 세로(0이면 알맞은 크기), 모양 번호
// 뼈대: river 강마을, harbor 항구, hill 언덕, market 장터, grove 숲속, walled 성안, island 섬, ruins 폐허
// 옵션: look(야외 테마), landmark: 'windmill', roofs: ['longhouse', 'round_hut'], houses: 4, flip: true
home.doors[0].at;      // 첫 번째 집 문 앞. home.landmark.at, home.spots도 있다

const wood = K.autoMap('forest', 30, 34, 5, { from: 'south', to: 'east', path: 'fork' });
// from, to: south north west east. path: winding 굽은 길, fork 갈림길, loop 고리길, lake 호수 둘레, switchback 지그재그
wood.nook;             // 갈림길 끝. 상자를 두기 좋은 자리

// 마을과 동굴 사이에 놓는 짧은 길. 화면 두 개쯤 되는 길이
const road = K.autoRoad('meadow', 0, 0, 1, { from: 'south', to: 'north', stops: ['bridge', 'cart', 'camp'] });
// stops: bridge 다리, camp 야영지, cart 부서진 수레, shrine 여신상, ruins 폐허, farm 밭, market 노점, graves 무덤, mill 풍차, watch 망루. 안 적으면 셋을 고른다
road.stops[0].at;      // 가장 먼저 만나는 곳의 앞. 사람을 세우기 좋은 자리. road.sign은 팻말을 세울 자리

exits: [K.gate(home.gates.north, 'road', road.gates.south)]     // 북쪽으로 나가면 남쪽에서 들어온다
// 길에서는: exits: [K.gate(road.gates.south, 'home', home.gates.north), K.gate(road.gates.north, 'wood', wood.gates.south)]
```

던전, 성, 집은 `from`, `to`, `path`를 쓰지 않습니다. 맵 탭의 **새 맵·설정**에서 뼈대를 눌러 볼 수 있습니다.

## 현대 장면

우리가 사는 세계에서 시작하거나 그곳으로 돌아오는 이야기에 씁니다. 옷, 방, 거리, 물건은 모두 **에셋** 탭에 있습니다. 밤에 가장 예쁩니다.

```js
const room = K.autoMap('room', 0, 0, 3), past = K.autoMap('room', 0, 0, 3, { era: 'past' });   // 같은 방의 몇 해 전 모습
const street = K.autoMap('street', 0, 0, 1);

start: { map: 'room', at: room.places.desk, hour: 22 }, hero: { sprite: 'hoodie' },
maps: {
  room: { name: '원룸', layout: room, outfit: 'hoodie',                       // 여기서만 입고, 나가면 되돌린다
    exits: [K.gate(room.gates.south, 'street', street.gates.west)],
    events: [{ at: room.places.desk, label: '켜기', run: async g => {
      g.sound('buzz'); await g.say('hero', '한 판만 더 하고 자야지.');
      await g.cross('screen', 'village', [15, 20], 'down', { during: async g => { await g.say(null, '불러오는 중…'); } });
      await g.notice('새로운 세계', ['남은 시간: 7일', '돌아가는 길: ???']);
    } }] }
}
```

| 쓰는 법 | 하는 일 |
|---|---|
| `K.autoMap` | `room` 원룸, `street` 밤거리. `era: 'past'`를 적으면 같은 곳의 예전 모습. `places`(침대, 책상, 창, 탁자 앞), `doors`, `crossing`도 돌려줍니다 |
| `g.cross` | `light` 빛, `screen` 화면 속으로, `sleep` 감기는 눈, `rewind` 되감기, `circle` 마법진, `door` 문. 맵을 안 적으면 화면을 가렸다가 걷습니다. 밝기는 천천히 바뀌고, 움직임 줄이기를 켠 사람에게는 단순하게 나옵니다 |
| `outfit` | 맵에 적는 인물 id. 그 맵에서만 입고 나가면 되돌립니다. 이름, 레벨, 장비는 그대로입니다 |
| `g.notice` | 게임 안내처럼 빛나는 창에 제목과 글을 보여 줍니다 |

## 아이템 만들기

들어 있는 아이템 98개는 **에셋** 탭에서 보고 id를 그대로 쓰면 됩니다. 새 아이템은 `STORY.items`에 적거나 **화면** 탭에서 보면서 만듭니다. 그림은 모양 하나와 색 두 개로 정합니다.

```js
items: {
  // 가방에서 쓰는 것
  honey_tea:  { name: '꿀차', icon: ['potion', 'gold', 'wood'], kind: 'use', use: { hp: 40, mp: 10 }, price: 25, desc: 'HP 40, MP 10을 회복한다' },
  // 착용하는 것. 적은 숫자만큼 능력치에 더해진다
  moon_sword: { name: '달빛 검', icon: ['sword', 'white', 'purple'], kind: 'equip', slot: 'weapon', atk: 20, crit: 5, price: 900, desc: '밤에 빛난다' },
  // 이야기에 쓰는 것. 팔 수 없다
  old_map:    { name: '낡은 지도', icon: ['map', 'wood', 'red'], kind: 'key', price: 0, desc: '한쪽 귀퉁이가 찢어졌다' },
  // 나머지는 재료
  star_dust:  { name: '별 가루', icon: ['gem', 'gold'], price: 40, desc: '만지면 따뜻하다' }
}
```

| 쓰는 법 | 하는 일 |
|---|---|
| `kind` | `use` 한 번 쓰는 것, `equip` 착용, `key` 이야기에 쓰는 것. 재료는 생략 |
| `use` | 쓰면 생기는 일: `hp` `mp` 회복, `maxhp` `maxmp` 최대치를 영구히 올림, `bomb` 주변 몬스터에게 피해 |
| `slot` | `weapon` `shield` `head` `body` `acc` 또는 `system.slots`에 더한 칸 |
| `atk` `def` `mat` `spd` `crit` `maxhp` `maxmp` | 착용하는 동안의 공격, 방어, 마력, 속도, 치명타, 최대 HP와 MP. `system.stats`에 더한 능력치도 됩니다 |
| 그림 모양 | `sword` `great` `dagger` `spear` `axe` `hammer` `staff` `wand` `bow` `shield_r` `helm` `armor` `robe` `boots` `ring` `amulet` `cape` `potion` `bottle` `bread` `fish` `herb` `key` `gem` `orb` `scroll` `book` `letter` `map` `bomb` `bell` `crown` 등. 나머지는 에셋 탭에서 |
| 그림 색 | `red` `blue` `gold` `steel` `bronze` `white` `black` `purple` `emerald` `leaf` `pink` `wood` `stone` |

아이템을 주는 방법입니다.

```js
chests: [{ at: [8, 9], item: 'old_map' }]                       // 맵의 상자
await g.give('honey_tea', 2);                                    // 이벤트에서
await g.shop(['honey_tea', { id: 'moon_sword', price: 700 }]);   // 상점에서
reward: { items: { star_dust: 3 } }                              // 퀘스트 보상으로
hero: { items: { honey_tea: 1 } }                                // 처음부터 가지고 시작
```

## 기술

기술은 다섯 계열에 36개이고 저마다 그림, 움직임, 이펙트, 소리가 다릅니다. `g.learn('meteor')`, `hero.skills`, 퀘스트 보상으로 줍니다. 전체 목록은 `docs/IDS.md`에 있습니다.

| 쓰는 법 | 하는 일 |
|---|---|
| `fire` `lance` `leaf` | 앞으로 날아가는 기술: 불덩이 하나, 꿰뚫는 창, 부채처럼 퍼지는 잎 다섯 장 |
| `ice` `quake` `wind` `vortex` `holy` `spin` | 내 둘레에 쓰는 기술: 얼리기, 어지럽게 하기, 밀어내기, 끌어당기기, 강한 빛, 회전 베기 |
| `bolt` `chain` `drain` | 적을 알아서 찾는 기술: 가까운 셋, 차례로 옮겨붙기, 하나의 HP 빼앗기 |
| `meteor` `wave` `snow` `mist` | 넓게 덮는 기술: 떨어지는 운석, 앞으로 밀려가는 물결, 그 자리에 남는 눈보라와 독 안개 |
| `spin` `dash` `edge` `flurry` `slam` `parry` | 검술: 둘레 베기, 뚫고 지나가며 베기, 날아가며 꿰뚫는 검기, 네 번 빠르게 베기, 뛰어들어 내려찍기, 한 번 막고 받아치기 |
| `jabs` `rise` `kick` `palm` `focus` | 무투: 주먹 여섯 번, 공중으로 올려치기, 날아들어 걷어차기, 기운 쏘기, 안 밀리면서 공격력 올리기 |
| `pierce` `volley` `rain` | 활: 꿰뚫는 화살, 부채처럼 퍼지는 화살 다섯, 적이 있는 자리에 화살 쏟기 |
| `heal` `regen` `guard` `might` `haste` `lull` | 돕는 기술: 바로 회복, 조금씩 회복, 보호막, 힘, 속도, 적 재우기. 치유, 봄비, 함성은 곁의 동료에게도 걸립니다 |

기술은 몇 개든 배울 수 있고, 들고 다니는 것은 네 칸까지입니다. 새로 배우면 빈칸에 저절로 들어갑니다. 기술 탭에서 칸을 고르고 기술을 누르면 끼워지고, 기술 버튼을 길게 누르면 그 탭이 열립니다. 키보드는 숫자 `1`~`4`입니다. 칸 수는 `system.skillSlots`로 정합니다.

짧은 게임에는 두세 개면 넉넉합니다. 힘든 고비 뒤에 새 기술을 주고, 그 기술이 빛날 만한 적을 바로 다음에 두세요.

마법은 마력으로, 검술과 무투와 활은 공격력으로 세집니다. 기본은 누구나 모든 기술을 쓸 수 있습니다. 무기를 가리게 하려면 `system: { needWeapon: true }`를 적습니다. 검술은 검, 활 기술은 활을 들어야 하고 무투는 빈손이어야 합니다. 직접 만든 무기에는 아이템에 `arms: 'sword'`, `'bow'`, `'fist'`, `'staff'` 중 하나를 적습니다.

쿨타임은 기술마다 따로 돕니다. 그래서 적을 얼려 놓고 바로 다른 기술로 때릴 수 있습니다. `cool`을 안 적으면 키트가 정합니다. 이펙트가 보이는 동안, 눈보라나 강화는 끝날 때까지, 적을 멈추는 기술은 멈추는 시간의 두 배, 센 기술은 더 길게 잡습니다. `cool: 0`이면 쿨타임이 없습니다.

새 기술은 `STORY.skills`에서 부품을 모아 만듭니다. 혼자 할 때도, 협동에서도, 서버에서도 똑같이 움직입니다.

```js
skills: {
  nova: {
    name: '물결 폭발', desc: '물이 터져 나가며 적을 느리게 한다', mp: 9,
    pow: 2.2, area: 70, slow: 2, push: 180,       // 세기, 닿는 거리, 초, 밀기
    icon: ['light', 'sea'],                       // 그림, 속성 색
    cast: 'cast_sea', big: 'judgement', hit: 'wave', sound: 'splash'
  }
}
```

| 쓰는 법 | 하는 일 |
|---|---|
| `shot` `count` `fan` `pierce` | 날아가는 것: `fireball` `icelance` `leafblade` `swordwave` `palm` `arrow` 또는 몬스터의 투사체. 몇 발, 벌어짐, 꿰뚫기 |
| `area` `near` `chain` `aim` `line` | 내 둘레, 가까운 몇 마리, 몇 번 옮겨붙나, 앞쪽 적이 있는 곳의 원, 앞으로 뻗는 길이 |
| `zone: { time, every }` `delay` | 그 자리에 남아 되풀이하기, 조금 뒤에 떨어지기 |
| `freeze` `stun` `sleep` `slow` `drain` | 걸리는 시간(초). 보스는 짧게 걸리고 잠들지 않습니다. `drain: 0.5`면 피해의 절반이 HP로 돌아옵니다 |
| `combo` `every` `reach` `wide` `last` | 앞의 적을 잇달아 때리는 횟수, 간격(초), 닿는 거리, 곁의 적까지 맞는 범위, 마지막에 미는 세기 |
| `leap` `high` `air` | 적에게 뛰어드는 거리와 높이. 내려서면서 `area` 안을 칩니다. `air`는 적이 공중에 떠 있는 시간(초) |
| `kind` | 계열: `magic` `sword` `fist` `bow` `aid`. 기술 탭에서 이 계열대로 모입니다 |
| `dash` `blink` `phys` | 움직이는 거리. `phys: true`면 마력 대신 공격력을 씁니다 |
| `cool` `chant` | 다시 쓸 수 있을 때까지의 시간(초)과, 나가기 전에 외우는 시간(초). 외우다 맞으면 끊기고 MP는 줄지 않습니다 |
| `heal` `buff: { time, mul, add, regen, guard, firm, counter }` `party` | 돕는 힘, 그리고 곁의 동료에게도 걸리는지 |
| `cast` `big` `hit` `link` `step` `sound` `shake` | 발밑, 가운데, 맞은 적, 두 점 사이, 뻗는 길의 이펙트와 소리, 흔들림 |

## 직업

직업은 주인공이 어떻게 시작하고, 자라고, 공격하고, 기술을 배우는지를 정합니다. 네 직업이 들어 있습니다: `swordsman` 검사, `mage` 마법사, `archer` 궁수, `cleric` 성직자. 어디까지나 기본값이라 전부 바꿀 수 있고, 직업을 안 쓰는 게임은 예전과 똑같이 돌아갑니다.

```js
hero: { job: 'mage' }                        // 이 직업으로 시작
onStart: async g => { await g.job(); }        // 플레이어가 고르게
await g.job(['archer', 'cleric'])            // 몇 가지 중에서 고르게
await g.job('swordsman')                     // 이야기 중에 전직
if (g.isJob('mage')) { … }                   // 직업에 따라 다른 대사
```

| 쓰는 법 | 하는 일 |
|---|---|
| 검사 | 가장 튼튼하고 가까이서 세게 때립니다. 회전 베기, 돌진 베기, 받아치기, 내려찍기 |
| 마법사 | 약하지만 무리를 가장 빨리 정리합니다. 화염구, 얼음 가시, 연쇄 번개, 운석 |
| 궁수 | 큰 적 하나를 멀리서 잡는 데 강합니다. 꿰뚫는 화살, 순풍, 부채 화살, 화살비 |
| 성직자 | 느리게 이기지만 잘 쓰러지지 않습니다. 치유, 보호막, 봄비, 빛기둥 |

`STORY.jobs`에서 바꿉니다. 안 적은 것은 기본값 그대로이고, 새 이름을 적으면 새 직업이 되고, `null`이면 빠집니다.

```js
jobs: {
  mage: { sprite: 'witch', grow: { mat: 1.6 }, learn: { 1: ['fire', 'leaf'], 3: ['mist'], 7: ['vortex'] } },
  cleric: null,
  monk: {
    name: '권사', desc: '두 주먹이면 충분하다', sprite: 'farmer',
    base: { maxhp: 38, maxmp: 12, atk: 6, def: 1 }, grow: { maxhp: 7, atk: 2.4, def: 0.6 },
    learn: { 1: ['jabs'], 3: ['kick'], 5: ['rise', 'focus'] },
    arms: ['fist'],                           // 들 수 있는 것: 'sword' 'staff' 'bow' 'fist' 또는 직접 정한 이름. null이면 무엇이든
    heavy: false,                             // heavy: true인 아이템은 못 입는다
    items: { potion: 3 }, equip: {},          // 처음 그 직업이 될 때 한 번 받는다
    attack: { rate: 1.4, reach: 26, hit: 'punch', mp: 1 }   // 기본 공격
  },
  ranger: { from: 'archer', name: '사냥꾼', attack: { range: 170, rate: 0.8, pow: 1.2 } }   // 다른 직업에서 시작하기
}
```

기본 공격도 재료를 조립해서 만듭니다. 직업이나 무기에 적고, 직업이 없는 게임은 `system.attack`에 적습니다. 무기에 적은 것이 가장 먼저이고, 그다음이 직업, 그다음이 `system.attack`입니다.

| 쓰는 법 | 하는 일 |
|---|---|
| `shot` `range` `speed` `pierce` `count` `fan` | 날아가는 것. `arrow` `spark` `halo`와 기술에서 쓰는 것 모두. 없으면 앞을 벱니다 |
| `stat` `pow` | 어떤 능력치로 얼마나 세지는지: `{ stat: 'mat', pow: 0.9 }` |
| `rate` `reach` `push` | 되풀이하는 빠르기, 베는 거리, 밀어내는 세기 |
| `mp` | 맞힐 때마다 돌아오는 MP |
| `label` `sound` `hit` `look` | 버튼의 글자, 소리, 적에게 나오는 이펙트, 공격할 때 손에 든 것: `sword` `bow` `staff` `none` |

```js
items: { bow_twin: { name: '쌍둥이 활', icon: ['bow', 'red'], kind: 'equip', slot: 'weapon', atk: 7, arms: 'bow', attack: { count: 2, fan: 0.2 } } },
system: { attack: { shot: 'arrow', mp: 1 },            // 직업 없이도 주인공이 활을 쏜다
          jobs: { wear: false, forget: false } }       // 누구나 무엇이든 입고, 전직해도 앞 기술을 잊지 않는다
```

아이템에는 `arms`로 종류를 적고, `heavy: true`면 가벼운 직업이 못 입고, `jobs: ['mage']`면 그 직업만 입습니다. `g.job(id, { sprite: false })`는 모습을 그대로 두고, `{ keep: true }`는 앞 기술을 간직합니다. 고르는 화면에는 `{ title, ok, cancel: true }`를 줄 수 있고, `system.screens.job = (box, g, { list, pick }) => …`로 통째로 새로 그릴 수 있습니다.

직업끼리 공평한지 보려면 `python3 tools/balance.py 40 jobs.json`을 돌려 보세요. 직업마다 같은 적과 여러 번 싸우고, 누가 이기는지, 얼마나 빠른지, 얼마나 다치는지 알려 줍니다.

## 상점, 대장간, 여관

`K.indoor(종류, { … })`는 들어갈 수 있는 가게 하나를 통째로 만듭니다. 내부 배치, 주인, 계산대, 하는 일까지 들어 있습니다. 종류는 `weaponshop`(무기점) `smithy`(대장간) `inn`(여관) `apothecary`(약방) `store`(잡화점)입니다. 모두 출발점일 뿐이고, 적은 것만 바뀌고 나머지는 기본값을 씁니다.

```js
maps: {
  forge_in: K.indoor('smithy', {
    out: ['town', [12, 9], 'down'],                   // 문을 나가면 갈 곳
    name: '불씨 대장간', number: 2,                     // 짝수면 방의 좌우가 뒤집힌다
    without: ['barrel'], add: [['lamp', 7, 9]],       // 빼기와 더하기
    // objects: list => …  또는 직접 적은 목록. layout: 직접 그린 맵
    keeper: { sprite: 'fisher', name: '물결' },
    say: { hello: '또 왔구먼!', forge: '쇠부터 보여 주게.', bye: '잘 가게.' },
    label: { forge: '하나 만들어 주세요', bye: '아니에요' },
    goods: ['ore', { id: 'ingot', price: 25 }],       // 안 팔면 null
    forge: {
      make: [{ id: 'sword', need: { ingot: 2 }, gold: 20 }],
      upgrade: { max: 5, need: [{ ore: 2 }, { ingot: 2 }], gold: [30, 80] }   // 단계마다. 마지막 줄은 되풀이
    },
    more: [{ label: '종 이야기', when: g => g.quest('bell') > 0, run: g => g.say('smithy_keeper', '그 종, 내가 만들었지.') }]
  }),
  inn_in: K.indoor('inn', { out: ['town', [20, 9], 'down'], inn: { price: 15 }, say: { morning: '벌써 일어났어?' } })
}
// 마을 맵에는 문을 단다
exits: [{ rect: [11.5, 8, 1, 0.45], to: 'forge_in', at: [6.5, 10.5], face: 'up' }]
```

| 쓰는 법 | 하는 일 |
|---|---|
| `say` | `hello` 인사, `goods` 물건을 볼 때, `forge` 맡길 때, `bye` 그냥 갈 때. 여관은 `ask` `yes` `no` `poor`(돈이 모자랄 때) `night` `morning`도 |
| `talk: async (g, t) => { … }` | 대화를 통째로 직접 쓰기. `t.goods()` `t.forge()` `t.inn()`이 각 화면을 열고, `t.serve()`는 원래 대화 |
| `K.autoMap('inn', 0, 0, 1, { without, add, objects, floor, wall })` | 방만 만들기. `layout.places`에 주인, 계산대, 침대, 화로, 모루 자리가 있음 |
| `await g.forge({ make, upgrade, who, line })` | 어디서든 대장간 창 열기. 강화한 장비는 +1로 보이고 주된 능력치가 한 단계에 15%씩 오름 |
| `await g.inn({ price: 10, who, bed, hour: 7, save: true, say, onNight })` | 하룻밤 자기. 값을 치르면 아침이 되고 HP와 MP가 차며 저장할지 물어봄. 잤으면 true. `onNight`에는 꿈이나 밤손님 장면을 넣기 좋음 |

게임 서버를 쓰면 이 가게의 물건, 제작법, 숙박비가 `world.json`에 저절로 들어갑니다.

## 퀘스트 만들기

퀘스트는 `STORY.quests`에 적은 단계 목록과, 단계마다 다르게 말하는 인물로 이루어집니다. 지금 단계가 화면 위에 표시됩니다.

```js
quests: {
  wolves: {
    name: '밤의 울음소리',
    steps: ['숲의 늑대 3마리 쓰러뜨리기', '이삭에게 알려 주기'],
    from: 'isak',               // 부탁하는 사람. 머리 위에 !가, 알리러 갈 때가 되면 ?가 뜬다
    to: ['forest', 'isak'],     // 단계마다 갈 곳. 화살표가 그쪽을 가리킨다
    kill: { wolf: 3 },          // 쓰러뜨릴 몬스터. 게임을 시작한 때부터 센다
    // need: { jelly: 2 },      // 가져올 아이템. 완료할 때 가져간다
    reward: { gold: 120, exp: 40, items: { potion: 2 } }
  }
}
```

그다음 인물을 씁니다. `g.quest()`는 지금 단계를 알려 줍니다. 받기 전 0, 진행 중 1부터, 끝나면 99입니다.

```js
npcs: [{ id: 'isak', sprite: 'farmer', at: [12, 9], talk: async g => {
  const step = g.quest('wolves');
  if (step === 0) {                                               // 받기 전
    const a = await g.ask('늑대 때문에 잠을 못 자. 도와줄래?', ['맡겨 줘', '나중에'], 'isak');
    if (a === 0) g.quest('wolves', 1);
  } else if (step === 99) await g.say('isak', '덕분에 푹 잤어.');    // 끝난 뒤
  else if (await g.questDone('wolves'))                           // 조건을 채웠으면 보상을 준다
    await g.say('isak', '해냈구나! 이거 받아.');
  else await g.say('isak', `아직 ${3 - g.kills('wolf')}마리 남았어.`); // 아직
} }]
```

세 번째 늑대를 쓰러뜨리는 순간 다음 단계로 넘기려면 `STORY`에 이것을 더합니다.

```js
onKill: (g, type) => {
  if (type === 'wolf' && g.quest('wolves') === 1 && g.kills('wolf') >= 3) g.quest('wolves', 2);
}
```

**길 안내.** `2/3` 같은 진행 개수는 `need`와 `kill`을 보고 저절로 나옵니다. 나머지는 적었을 때만 나타납니다.

- `from`: 부탁하는 사람. 나중에야 부탁한다면 `when: g => g.quest('first') === 99`처럼 때를 적습니다

- `to`: 인물, 이벤트, 상자, 맵의 id. 여러 맵에 같은 id가 있으면 `'cave:lever'`, 자리를 바로 적으려면 `{ map: 'cave', at: [9, 4] }`. 그때그때 다르면 `g => g.flag('key') ? 'gate' : 'forest'`처럼 함수로 적습니다. 스스로 찾게 할 단계는 `null`로 둡니다. 다른 맵이면 화살표가 출구를 가리킵니다. 출구가 아니라 이벤트로 넘어가는 곳이면 그 이벤트에 `to: 'cave'`를 적으세요

- `back`: 부탁한 사람과 알릴 사람이 다를 때, 알릴 사람

- `main: true`: 이야기가 나아가려면 꼭 해야 하는 퀘스트. 금색이고, 탭에서 맨 위에 오고, 저절로 따라갑니다. 나머지는 하늘색 서브 퀘스트가 되고, 받아도 화살표가 바뀌지 않습니다. `main`이 하나도 없으면 구분 없이 가장 나중에 받은 것을 따라갑니다

- `secret: true`는 보상을 숨깁니다

퀘스트가 둘 이상이면 플레이어가 퀘스트 탭에서 따라갈 것을 고릅니다. 덜 친절하게 하려면 `system.quest`를 바꾸세요. `{ guide: 'lost', lost: 45 }`는 45초 동안 진전이 없을 때만 화살표를 보여 주고, `guide: 'off'`는 아예 끕니다. `marks`, `count`, `rewards`도 `false`로 끌 수 있습니다.

## 이벤트 만들기

이벤트는 장소, 조건, 일어날 일로 이루어집니다. 시작하는 방법은 두 가지입니다.

| 쓰는 법 | 하는 일 |
|---|---|
| `rect: [x, y, w, h]` | 그 구역에 들어서면 시작 |
| `at: [x, y]`와 `obj: 'lever'` | 물건이 보이고, 옆에서 버튼을 누르면 시작. `label`은 버튼에 나올 말 |
| `once: true` | 한 번만 일어남. `id`를 적어 두면 나중에 순서를 바꿔도 저장 기록과 맞습니다 |
| `when: g => …` | 참일 때만 있음. 인물, 몬스터, 상자, 표지판, 출입구에도 쓸 수 있습니다 |

짧은 장면, 한 번만 받는 선물, 레버로 여는 길입니다.

```js
events: [
  { id: 'ambush', rect: [10, 12, 6, 2], once: true, run: async g => {
      await g.emote('hero', '!');
      await g.say(null, '풀숲에서 무언가 움직인다.');
      await g.battle([['wolf', [12, 10]], ['wolf', [15, 10]]]);   // 모두 쓰러뜨릴 때까지 기다린다
      await g.say('hero', '큰일 날 뻔했네.');
  } },
  { id: 'gift', at: [6, 8], obj: 'barrel', label: '들여다보기', once: true, run: async g => {
      await g.give('potion', 2);
  } },
  { id: 'lever', at: [5, 5], obj: 'lever', label: '당기기', when: g => !g.flag('gate'), run: async (g, obj) => {
      g.objSwap(obj, 'lever_on');
      g.shake(); g.sound('door'); g.set('gate');                  // 저장에도 남는다
      await g.say(null, '어디선가 문이 열렸다.');
  } }
],
exits: [{ rect: [13, 0, 3, 1], to: 'hill', at: [14, 30], when: g => g.flag('gate') }]
```

프롤로그와 에필로그입니다. `onStart`는 `STORY`에 바로 적고, 새 게임을 시작할 때 한 번 실행됩니다. 에필로그는 마지막 장면 끝, `g.end` 앞에 적습니다. 화면이 까만 동안에는 체력 바와 버튼이 비켜납니다.

```js
onStart: async g => {
  await g.fade(true);                                             // 까만 화면
  await g.say(null, ['해 질 녘이면 우물은 노래를 했다.', '사흘 전까지는.']);
  await g.title('조용한 우물');
  await g.fade(false);                                            // 이다음부터 움직일 수 있다
}
```

```js
// 마지막 장면 끝에
await g.fade(true); g.hour(9); g.weather('petal');
await g.say(null, '이듬해 봄.');
await g.warp('home', [12, 20], 'up'); await g.fade(false);        // 처음의 장소로
await g.say('isak', g.flag('kind') ? '이제 동굴도 따라 불러.' : '밤마다 노래해.');
await g.end('조용한 우물');
```

`when`은 맵에 들어올 때 확인하고, 이벤트는 시작하려는 순간에도 다시 확인합니다. 그 자리에서 바로 나타나거나 사라지게 하려면 `g.spawn`, `g.remove`, `g.warp`를 쓰세요.

## 언어

게임을 만들 언어를 `languages`로 정합니다. 메뉴, 아이템, 몬스터 이름도 따라갑니다.

```js
languages: ['ko'],          // 한국어만: 그냥 글자로 적기
languages: ['ja'],          // 한 가지: 'ko', 'en', 'ja'(일본어), 'zh'(중국어 간체)
languages: ['en', 'ko'],    // 여러 개: 플레이어가 설정에서 고르기
askLanguage: true,          // 맨 처음 시작할 때 한 번 물어보기

// 여러 개를 지원하면 글자 자리에 언어마다 적습니다
title: { en: 'My First Game', ko: '나의 첫 게임' },
await g.say('isak', { en: 'Thank you!', ko: '고마워!' });
await g.ask({ en: 'Will you help?', ko: '도와줄래?' }, [{ en: 'Yes', ko: '응' }, { en: 'No', ko: '아니' }]);

// 짧은 도우미를 만들어 두면 읽기 편합니다
const _ = (en, ko) => ({ en, ko });
await g.say('isak', _('Thank you!', '고마워!'));
```

여러 언어를 지원하면 플레이어의 기기 언어로 시작하고, 목록에 없는 언어면 맨 앞의 언어로 시작합니다. 번역을 빠뜨리면 영어가 나옵니다. 메뉴, 아이템, 몬스터 이름은 한국어, 영어, 일본어, 중국어 간체로 준비되어 있고, `tools/pack.py`는 목록에 적은 언어만 넣습니다. 다른 언어는 `K.addLanguage('fr', { Bag: 'Sac' }, 'Français')`로 더합니다. 왼쪽 글자는 `src/09-lang-ko.js`에 있는 영어 원문입니다.

이미 한 언어로 다 쓴 이야기라면 번역을 표로 따로 두어도 됩니다. 대사, 이름, 팻말, 선택지를 한 장씩 표에서 찾고, 없는 것은 원래 글이 그대로 나옵니다.

```js
languages: ['ko', 'en'],
words: { en: { '고마워!': 'Thank you!', '이삭': 'Isak' } },
```

언어를 정해서 링크를 주려면 주소 끝에 `?lang=en`을 붙입니다. 없으면 플레이어가 전에 고른 언어, 그다음은 기기 언어를 따릅니다.

## 이벤트에서 쓰는 명령

`g`로 시작합니다. 끝날 때까지 기다리려면 앞에 `await`를 붙이세요. 대상은 인물의 `id`이고, 주인공은 `'hero'`입니다.

| 쓰는 법 | 하는 일 |
|---|---|
| `g.say('id', '대사')` | 대화창. 배열이면 여러 장, `null`이면 내레이션 |
| `g.ask('질문', ['예','아니요'], 'id')` | 선택지. 고른 번호(0부터)를 돌려줌 |
| `g.give('potion', 2)` `g.take` `g.has` `g.count` | 아이템 주기, 빼기, 확인, 개수 |
| `g.gold(50)` `g.exp(20)` `g.learn('ice')` | 골드, 경험치, 기술 배우기 |
| `await g.practice('yard', [10, 14], 'up')` `g.skillSlots(['fire', 'dash'])` | 수련장. 그 맵에 있는 동안 모든 기술을 쓰고 MP가 줄지 않으며, 나가면 배운 기술과 칸, HP와 MP가 원래대로 돌아옴. 몬스터 자리에 `dummy`와 `dummy_red`를 둠. 둘째 명령은 기술 칸을 한 번에 채움 |
| `g.quest('id')` `g.quest('id', 2)` `g.questDone('id')` `g.kills('wolf')` | 단계 확인(없음 0, 완료 99), 단계 바꾸기, 완료와 보상, 쓰러뜨린 수 |
| `g.set('이름', 값)` `g.flag('이름')` `g.add('이름')` | 이야기 기억. 저장에 포함됨 |
| `g.move('id', [x, y])` `g.face` `g.jump` `g.emote('id', '!')` | 걷기, 바라보기, 뛰기, 말풍선 |
| `g.camera([x, y])` `g.shake()` `g.fade(true)` `g.wait(1)` | 화면 연출. `g.camera(null)`이면 주인공으로 |
| `g.fx('fire', 'id')` `g.sound('ok')` `g.music('battle')` | 이펙트, 효과음, 배경음악 |
| `g.battle([['golem', [14, 6]]])` | 이벤트 전투. 모두 쓰러뜨리면 다음 줄로 |
| `g.shop(['potion', { id: 'sword', price: 60 }], { line: '어서 와요!' })` | 상점 열기. 이 가게만의 값, 가게 이름(`name`), 인사말(`line`)을 정할 수 있음 |
| `g.warp('맵', [x, y], 'down')` | 다른 맵으로 이동 |
| `g.spawn({ id, sprite, at })` `g.remove('id')` | 인물 등장, 퇴장 |
| `g.hour(20)` `g.weather('rain')` | 시간과 날씨 |
| `g.title('제목')` `g.end('끝')` `g.save()` `g.heal()` `g.grant('id')` | 제목 화면, 엔딩, 저장, 회복, 정해 둔 보상 |

## 맵에 넣는 것

```js
chests: [{ at: [8, 9], item: 'key' }, { at: [9, 4], gold: 80, need: 'key' }],
signs:  [{ at: [12, 14], obj: 'sign', text: '북쪽: 설원' }],
exits:  [{ rect: [13, 0, 3, 1], to: 'snow', at: [14, 30], face: 'up' }],
events: [
  // 밟으면 한 번만 일어나는 사건
  { id: 'meet', rect: [10, 12, 6, 2], once: true, run: async g => {
      await g.emote('hero', '?');
      await g.say(null, '수풀이 흔들린다.');
      await g.battle([['wolf', [12, 10]], ['wolf', [15, 10]]]);
  } },
  // 물건을 놓고 버튼으로 조사하는 사건 (when이 참일 때만 보임)
  { obj: 'lever', at: [5, 5], label: '당기기', when: g => g.quest('first') > 0,
    run: async (g, obj) => { g.objSwap(obj, 'lever_on'); g.set('open'); } }
]
```

## 몬스터 레벨

몬스터마다 본래 레벨이 있고 `docs/IDS.md`에 적혀 있습니다. 놓을 때 `lv`를 적으면 같은 몬스터가 그 레벨의 주인공에게 맞는 상대가 됩니다. HP, 공격력, 방어력, 경험치, 골드가 바뀌고 빠르기와 움직임, 떨어뜨리는 물건은 그대로입니다. 레벨 1에서 두 번 때려 잡던 슬라임은 레벨 12에서도 두 번쯤 때려야 합니다.

```js
monsters: [
  { type: 'wolf', at: [10, 12], count: 2, lv: 12 },          // 레벨 12 주인공에게 맞는 늑대
  { type: 'bat', at: [18, 8], lv: 12, hp: 90 }               // hp를 적으면 HP는 그 값으로
]
await g.battle([['golem', [14, 6], { lv: 10 }]]);            // 이벤트 전투에서도
```

주인공보다 조금 높으면 어렵고, 조금 낮으면 쉽습니다. `python3 tools/check.py`는 앞선 맵의 몬스터와 퀘스트 보상으로 맵마다 주인공의 레벨을 짐작해서, 서로 몇 번 때려야 쓰러지는지 보여 줍니다. 이벤트로 건너가는 맵처럼 짐작이 어긋나면 그 맵에 `level: 12`를 적으세요. 이 숫자는 점검에만 쓰입니다.

레벨은 주인공의 능력치와 성장(`system.stats`), 그 무렵의 장비를 기준으로 계산합니다. 직접 만든 몬스터는 `stat: { …, lv: 5 }`로 본래 레벨을 정할 수 있습니다.

## 장비 칸, 능력치, 메뉴 바꾸기

**화면** 탭에서 눈으로 보며 고치고 코드를 가져올 수 있습니다. 직접 쓰면 이렇게 됩니다. 적은 것만 바뀌고 나머지는 기본값을 씁니다.

```js
system: {
  slots: { weapon: '무기', body: '옷', ring1: '왼손 반지', ring2: '오른손 반지', pet: '펫' },
  stats: { luck: { name: '행운', base: 5, grow: 1 }, spd: { hide: true } },
  bag:   { view: 'list', filter: false },        // grid 또는 list
  equip: { view: 'doll' },                       // doll 또는 list
  shop:  { view: 'grid', sellRate: 0.4 },        // list 또는 grid, 원래 값의 40%에 되팔기
  theme: { skin: 'tome', hot: '#ffd766' },       // wood, parchment, stone, tome, plain
  text:  { bag: '소지품', attack: '공격', gold: '코인' },
  hud:   { face: false, quest: false, extra: g => ['행운 ' + g.stat('luck')] },
  quest: { guide: 'lost', marks: false },        // 화살표: always, lost, off. count와 rewards도 있다
  formula: {
    damage: (atk, def, o) => Math.max(1, atk * 2 - def) * (o.crit ? 2 : 1),
    exp: lv => 20 * lv,
    levelUp: (G, g) => { if (G.lv === 5) g.learn('holy'); }
  },
  motion: 1.2,                                   // 움직임 과장 0~1.5
  settings: ['lang', 'sound', 'graphics', 'motion'], // 플레이어가 바꿀 수 있는 것. { id, name, draw(box, g) }도 가능
  skillSlots: 4,               // 공격 버튼 둘레의 기술 칸, 1~4. 배우는 개수에는 제한이 없다
  // 탭의 순서. 가방 버튼에는 bag, stat, skill, quest와 직접 더한 탭이 들어가고,
  // ≡ 버튼에는 save, net, settings가 들어간다. 더한 탭에 group: 'system'을 적으면 ≡ 쪽으로 간다.
  // 기본 화면을 통째로 바꾸려면 screens
  menu: ['bag', 'stat', 'skill', 'quest', 'save', 'net',
    { id: 'craft', name: '제작', draw: (box, g) => {
        const b = document.createElement('button');
        b.className = 'wide'; b.textContent = '철괴 2개로 검 만들기';
        b.onclick = () => { if (g.take('ingot', 2)) g.give('sword', 1, true); };
        box.append(b);
    } }]
}
```

## 창 모양(스킨) 바꾸기

**화면** 탭의 색과 모양에서 고릅니다. 창틀의 재질은 스킨이, 안쪽 색은 `theme`의 색이 정하므로 둘을 섞어 쓸 수 있어요. 창의 도트 한 칸은 게임 그림의 도트 한 칸과 크기가 같습니다.

직접 그린 창틀을 쓰려면 9분할 PNG를 넣으세요. `slice`는 모서리 크기, `edge`는 테두리 두께이고 단위는 도트입니다. `plain`일 때만 `radius`와 `frame`이 쓰입니다.

```js
theme: { skin: 'stone', panel: '#33344a', image: { src: 'ui/frame.png', slice: 9, edge: 5 } }
```

## 배경음악 만들기

멜로디와 코드만 적으면 화음, 반주, 베이스, 타악기가 자동으로 붙습니다. 가진 음악 파일이 있으면 `file`로 쓸 수 있어요 (내려받은 게임 폴더에서만).

```js
music: {
  hill: { name: '언덕', bpm: 100, root: 62, sc: 'maj',   // maj, min, dor, hij
    A: ['1 5 6 4 1 5 4 1', "3-5-1'--- 7---5--- 6-5-3--- 4---6--- 5-3-1--- 2---5--- 4-3-2--- 1-------"],
    B: ['4 5 3 6 4 5 1 1', "6---1'--- 7---2'--- 5---3--- 6------- 4-5-6--- 5-6-7--- 1'------- 1'-------"],
    lead: ['flute', 'violin'], arp: ['harp', 'roll'], pad: 'strings', bass: 'half', drum: 'soft' },
  title: { name: '내 음악', file: 'music/title.mp3' }
}
```

악기: piano, epiano, harp, guitar, oud, celesta, bell, flute, ocarina, violin, strings, cello, brass, choir. 반주: pick, roll, slow, strum, waltz, pulse, drive, drip, drone. 타악기: soft, march, shake, timp, sleigh, hand, royal, battle, boss, dance.

## 움직임 연출

타격 멈춤, 찌그러짐과 늘어남, 예비 동작, 잔상, 먼지, 가속과 감속은 전투와 이동에 자동으로 들어갑니다. 이벤트에서도 쓸 수 있어요: `g.squash('id', 0.6)`은 납작하게, 음수는 길쭉하게, `g.slow(1)`은 1초 느린 화면입니다.

## 색을 바꿔 새 인물 만들기

```js
chars: { // 있는 그림의 색만 바꿔 새 인물 만들기
  queen: { base: 'noble', name: '여왕',
           cloth: ['#d8c8ff', '#8f6fd0', '#5a3f98', '#2c1f58'] }
}
```

## 저장 방식 바꾸기

| 쓰는 법 | 하는 일 |
|---|---|
| `manual` | 플레이어가 칸을 골라 저장할 때만 남습니다 |
| `auto` | 칸에 저장하고, 맵 이동과 퀘스트 완료 때 자동으로도 저장합니다 (기본) |
| `live` | 칸 없이 하는 대로 계속 저장합니다. 물건, 골드, 퀘스트가 바뀌면 바로 남습니다 |
| `none` | 저장하지 않습니다. 짧은 게임에 맞아요 |

**함께하는 동안에는 무엇을 골랐든 실시간 저장이 강제됩니다.** 되돌려서 물건을 늘리지 못하게 옛 기록 불러오기도 막힙니다. 서버 방식에서는 서버가 저장합니다.

**화면** 탭의 저장에서도 고를 수 있습니다. 이벤트에서 `g.save()`를 부르면 칸을 고르게 하고, `live`에서는 바로 저장합니다. 이벤트나 이벤트 전투 도중의 어중간한 상태는 저장되지 않아요.

```js
system: {
  save: {
    mode: 'live',             // manual, auto, live, none
    liveSec: 5,               // live: 걸어 다니기만 할 때 저장 간격(초)
    slots: 5, every: 3,       // manual·auto: 칸 수, auto: 3분마다도 저장
    allow: g => g.map === 'inn' || '여관에서만 기록할 수 있어요', // 칸에 저장할 조건
    pack: s => { delete s.weather; return s; },                 // 저장 직전에 빼거나 더하기
    version: 2, migrate: (old, v) => { if (v < 2) old.luck = 5; return old; },
    export: false,            // true면 저장 코드를 복사해 다른 기기에서 불러올 수 있음
    store: 'auto'             // 실행 환경에 맡기기. 직접 만든 저장소도 가능
    // store: { load: async key => 글자, save: async (key, 글자) => {}, remove: async key => {} }
  }
}
```

## 어디서 돌릴지 정하기

같은 이야기를 내 기기, 피클 미니앱, 뮤즈 스페이스, 아티팩트, 직접 운영하는 서버에 올릴 수 있습니다. 내려받은 묶음의 `platform.js`만 바꾸고 `python3 tools/pack.py pickle`처럼 묶으세요. 묶은 파일에는 게임이 쓰는 것만 들어갑니다. 실행 중에 이름을 이어 붙여 만들고 어디에도 그대로 적지 않은 것이 있다면 이야기에 `keep: ['golem']`을 더하세요. Vite와 webpack은 `docs/ko/PLATFORM.md`에 있습니다.

```js
// game/platform.js
window.PLATFORM = 'pickle';   // auto, local, pickle, muse, artifact

// 일부만 바꾸기
window.PLATFORM = P => ({
  base: 'pickle',
  storage: P.store.http('api/save'),                 // 저장을 내 백엔드로
  multi: { friends: P.channel.http('api/room') },    // 함께하기도 내 백엔드로
  event: (name, data) => { /* 순위표, 통계 */ }
});
```

저장, 로그인, 통신을 바꾸는 약속은 묶음의 `docs/PLATFORM.md`에 있습니다.

## 함께하기

≡ 메뉴의 **함께** 탭에서 시작합니다. 실행 환경이 주는 방식만 나오고, 하나도 없으면 탭이 사라집니다.

| 쓰는 법 | 하는 일 |
|---|---|
| **서로 나누기** | 친구 2~4명이 말하고 함께 사냥합니다. 맵마다 한 사람의 기기가 몬스터를 움직이고, 그 사람이 나가면 다른 사람이 이어받습니다. 이야기 진행과 전리품은 각자 따로입니다. 각자의 기기가 자기 상태를 정하므로 속임수는 막지 못합니다. |
| **서버가 판정** | 이동, 전투, 골드, 아이템을 서버가 판정합니다. 서버는 직접 준비합니다. |

이 아티팩트에서는 공유 메뉴로 직접 초대했거나 같은 조직에 있는, 로그인한 사람과 만날 수 있어요. 공개 링크로만 들어온 사람은 함께할 수 없습니다.

## 서버에서 돌리는 게임

서버는 기기가 보낸 보상을 믿지 않습니다. 그래서 이야기에서 주는 것은 `online`에 적고 `g.grant`로 줍니다. `g.give`, `g.gold`, `g.take`는 서버 방식에서 쓸 수 없어요. `g.grant`는 혼자 할 때도 똑같이 동작합니다.

```js
online: {
  grants: { // await g.grant('lamp')
    lamp: { items: { lantern: 1 }, map: 'inn', once: true },
    prize: { gold: 300, kill: { golem: 1 }, need: { bell: 1 } } // 골렘을 잡았고 종이 있어야 함
  },
  shops:   [{ map: 'inn', at: [6, 5], items: ['potion', 'bread'] }],
  battles: { golem: { map: 'cave', list: [['golem', [14, 6]]] } }, // g.battle(목록, { id: 'golem' })
  warps:   [{ from: 'cave', to: 'town', at: [15, 24], kill: { golem: 1 } }] // 출구(exits)는 안 적어도 됨
},
quests: { lost: { name: '…', steps: ['…'], need: { bell: 1 }, reward: { gold: 100 } } }
```

월드 파일을 받아 서버에 넣어 쓰세요. 실행되는 서버 예시는 묶음의 `examples/server`에 있습니다.

## 알아 둘 점

- 자동 생성 테마: meadow, forest, autumn, snow, desert, swamp, volcano, magic, cave, lava_cave, ice_cave, dungeon, castle, house
- 몬스터 그림의 숫자는 기본 능력치입니다. 놓는 곳마다 `lv`나 `hp`를 따로 적을 수 있습니다.
- 기본 저장은 이 기기의 브라우저에만 남습니다. 다른 기기로 옮기려면 `export: true`로 저장 코드를 켜거나 클라우드를 쓰세요.
- 인물이나 주인공을 막힌 곳에 놓으면 가장 가까운 빈 땅으로 옮겨집니다.
- 오타가 있으면 화면 아래에 붉은 글씨로 알려 줍니다.
- 코드는 MIT, 그림과 소리와 맵은 CC0입니다. 만든 게임은 만든 사람의 것이고 상업적으로 써도 됩니다.
