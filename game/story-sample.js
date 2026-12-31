/* ╔══════════════════════════════════════════════════════════════╗
   ║  여기만 고치면 됩니다: 맵 배치, 대사, 이벤트, 퀘스트         ║
   ╚══════════════════════════════════════════════════════════════╝
   · 좌표는 타일 단위 [가로, 세로] (소수 가능, 발밑 기준)
   · 이름(id)은 [에셋] 탭에서 눌러 보면 나옵니다
   · 아래 이야기는 구조를 보여 주는 짧은 예시입니다. 통째로 지우고 새로 써도 됩니다 */
window.STORY = K => {
  const forest = K.autoMap('forest', 28, 38, 12), cave = K.autoMap('cave', 28, 36, 5), room = K.autoMap('house', 13, 12, 1), room2 = K.autoMap('house', 11, 11, 2);
  const goods = ['potion', 'ether', 'bread', 'bomb', 'sword', 'dagger', 'staff', 'shield', 'armor', 'helm', 'boots'], lands = Object.keys(K.THEME).filter(t => t !== 'house');

  return {
    id: 'sample-1', title: '등불 마을 이야기',
    start: { map: 'village', at: [15, 23], face: 'down', hour: 16.8 },
    hero: { sprite: 'hero', name: '라온', hp: 30, mp: 14, atk: 3, gold: 30, items: { potion: 2, sword_wood: 1 }, equip: { weapon: 'sword_wood' }, skills: ['fire'] },

    /* 퀘스트: steps는 단계별 안내 문장, reward는 끝냈을 때 보상 */
    quests: {
      soup: { name: '보리의 버섯 수프', steps: ['다리 건너 숲에서 갓버섯 3개를 모으자', '보리에게 버섯을 가져다주자'], need: { mushroom: 3 }, reward: { gold: 60, exp: 20, items: { sword: 1, soup: 2 } } },
      bell: { name: '사라진 종소리', steps: ['숲 끝의 쇠창살 문을 열 열쇠를 찾자', '동굴 깊은 곳을 살펴보자', '촌장 한울에게 종을 돌려주자'], need: { bell: 1 }, reward: { gold: 150, exp: 60, items: { ring: 1 } } }
    },

    /* 이야기 중에 주는 보상(g.grant)과, 게임 서버가 확인할 목록. 혼자 하는 게임이면 grants만 있어도 됩니다 */
    online: {
      grants: { bolt: { skill: 'bolt', map: 'village' }, cake: { items: { cake: 1 }, map: 'house_in' }, bell: { items: { bell: 1 }, kill: { golem: 1 }, map: 'cave' } },
      shops: [{ map: 'shop_in', at: [6.3, 5.5], items: goods }],
      battles: { golem: { map: 'cave', list: [['golem', [cave.exit[0], 6.6]]] } },
      warps: [{ from: 'forest', to: 'cave', at: cave.entry, near: [forest.entry[0], 35], need: 'key_iron' }, { from: 'cave', to: 'village', at: [15, 24], kill: { golem: 1 } }, ...lands.flatMap(t => [{ from: 'village', to: 'tour_' + t, at: K.tour[t].entry }, { from: 'tour_' + t, to: 'village', at: [18, 23] }])]
    },
    /* 게임을 처음 시작할 때 한 번 */
    onStart: async g => { await g.title('등불 마을 이야기'); await g.say('hero', ['오늘따라 저녁 종이 울리지 않네.', '촌장님께 여쭤보자. 분수 왼쪽에 계실 거야.']); },
    /* 몬스터를 쓰러뜨릴 때마다 */
    onKill: (g, id) => { if (g.quest('soup') === 1 && g.has('mushroom', 3)) g.quest('soup', 2); },

    maps: {
      village: { // layout을 안 쓰면 같은 이름의 기본 맵(K.MAPS)을 씁니다
        npcs: [
          { id: 'elder', sprite: 'elder', at: [11.6, 20], face: 'right', talk: async g => {
            const q = g.quest('bell');
            if (q === 0) { await g.say('elder', ['라온이구나. 마을의 종이 사라졌단다.', '밤이면 숲 너머 동굴에서 희미하게 울리는 것 같아.']);
              if (await g.ask('네가 찾아봐 주겠니?', ['맡겨 주세요', '조금 무서운데요'], 'elder') === 0) { await g.emote('hero', '!'); g.quest('bell', 1); await g.say('elder', '숲 끝에 쇠창살 문이 있다. 열쇠는 숲 어딘가의 상자에 있을 게야.'); } else await g.say('elder', '천천히 생각해 보렴.'); }
            else if (g.has('bell')) { await g.say('elder', '오오, 이 소리는…!'); await g.fade(true); g.hour(20.5); await g.fade(false); g.sound('quest'); await g.fx('sparkle', 'elder'); await g.say('elder', ['고맙다. 오늘 밤은 등불을 모두 켜자꾸나.', '이 반지는 마을의 답례란다.']); await g.questDone('bell'); await g.end('마을에 다시 종소리가 울렸다.\n예시 이야기는 여기까지예요.'); }
            else await g.say('elder', q === 99 ? '종소리가 참 곱구나.' : '조심히 다녀오렴. 밤길엔 등불이 도움이 된단다.'); } },
          { id: 'bori', sprite: 'shop', at: [17.4, 13.2], wander: 1.2, talk: async g => {
            const q = g.quest('soup');
            if (q === 0) { await g.say('bori', '버섯 수프를 끓이려는데 버섯이 똑 떨어졌지 뭔가.'); if (await g.ask('갓버섯 세 개만 구해 주겠나?', ['좋아요', '다음에요'], 'bori') === 0) g.quest('soup', g.has('mushroom', 3) ? 2 : 1); }
            else if (q < 99 && g.has('mushroom', 3)) { await g.emote('bori', '♥'); await g.say('bori', '이 향기! 자네 몫도 남겨 두지. 이 검도 받아 가게.'); await g.questDone('soup'); }
            else await g.say('bori', q === 99 ? '수프는 언제든 한 그릇 더 있네.' : `갓버섯은 숲에서 자라네. 지금 ${g.count('mushroom')}개 모았구먼.`); } },
          { id: 'seren', sprite: 'mage', at: [18.6, 21.6], wander: 2, talk: async g => {
            await g.say('seren', '제 차원문은 여러 땅으로 이어져요.'); const list = lands; let p = 0;
            for (;;) { const page = list.slice(p, p + 4), i = await g.ask('어디로 보내 드릴까요?', [...page.map(t => K.THEME[t].name), '다른 곳', '그만둘래요'], 'seren'); if (i === page.length) { p = p + 4 >= list.length ? 0 : p + 4; continue; } if (i > page.length) return; await g.fx('teleport', 'hero'); return g.warp('tour_' + page[i], K.tour[page[i]].entry, 'up'); } } },
          { id: 'tori', sprite: 'kid', at: [10.8, 23.6], wander: 2.6, speed: 2.1, talk: async g => { if (!g.flag('tori')) { g.set('tori'); await g.say('tori', ['라온! 이거 비밀인데 너한테만 줄게.', '빛나는 기술이래! 나는 못 쓰겠더라.']); await g.grant('bolt'); } else await g.say('tori', g.hour() > 19 ? '안 졸려. 진짜야. …하암.' : '항아리는 때리면 깨져! 안에 동전도 있어.'); } },
          { id: 'doyun', sprite: 'guard', at: [16.6, 33.4], face: 'up', talk: g => g.say('doyun', ['다리 건너 남쪽은 숲이다.', '빨간 문양이 보이면 공격이 오니까 옆으로 피해라.']) },
          { id: 'girl', sprite: 'girl', at: [6.4, 13.2], wander: 2, talk: g => g.say('girl', '파란 지붕 집에 들어가 봐도 돼요. 문 앞에 서면 돼요!') }
        ],
        signs: [{ at: [12.4, 13.6], text: ['게시판에 쪽지가 붙어 있다.', '「숲의 버섯은 독이 없지만, 걸어 다니는 버섯은 조심할 것」'] }],
        chests: [{ id: 'back', at: [18.6, 6.6], item: 'lantern' }],
        monsters: [],
        exits: [{ rect: [13, 39.2, 4, 1], to: 'forest', at: [forest.exit[0], 2.4], face: 'down' }, { rect: [14.5, 11, 1, 0.45], to: 'shop_in', at: room.entry, face: 'up' }, { rect: [3.7, 10.6, 0.9, 0.5], to: 'house_in', at: room2.entry, face: 'up' }],
        events: [{ obj: 'save_crystal', at: [21.4, 23.4], label: '기도', run: async g => { g.heal(); g.set('home', ['village', [21.4, 24.2]]); await g.say(null, '몸이 가벼워졌다. 지금까지의 여정을 기록할까?'); await g.save(); } }]
      },
      shop_in: { name: '보리네 상점', layout: { ...room, objects: [['counter_wood', 5.2, 5.2], ['counter_wood', 7.3, 5.2], ['shelf_potion', 3.2, 2.6], ['shelf_food', 9.4, 2.6], ['window_in', 6.3, 1.5], ['barrel', 1.8, 9.6], ['crate_apple', 11, 9.4], ['weapon_rack', 10.4, 6.4], ['rug_blue', 6.3, 9]] }, npcs: [{ id: 'yeoul', sprite: 'innkeeper', at: [6.3, 4], face: 'down', talk: async g => { const i = await g.ask('어서 오세요! 무엇을 도와드릴까요?', ['물건을 볼래요', '그냥 왔어요'], 'yeoul'); if (i === 0) await g.shop(goods, { who: 'yeoul', line: '좋은 물건 많아요. 천천히 보세요!' }); } }], events: [{ rect: [4, 5.3, 4.6, 0.9], on: 'action', at: [6.3, 6], r: 1.2, label: '계산대', run: async g => g.shop(goods, { who: 'yeoul', line: '좋은 물건 많아요. 천천히 보세요!' }) }], exits: [{ rect: [room.exit[0] - 1, 11.1, 2, 1], to: 'village', at: [15, 12.2], face: 'down' }] },
      house_in: { name: '파란 지붕 집', layout: room2, npcs: [{ id: 'sua', sprite: 'noble', at: [6.5, 7.6], talk: async g => { if (!g.flag('cake')) { g.set('cake'); await g.say('sua', '마침 케이크를 구웠어. 하나 가져가.'); await g.grant('cake'); } else await g.say('sua', '이 집은 밤에 창문 불빛이 예뻐.'); } }], exits: [{ rect: [room2.exit[0] - 1, 10.1, 2, 1], to: 'village', at: [4.1, 11.8], face: 'down' }] },
      forest: {
        name: '속삭이는 숲', layout: { ...forest, objects: forest.objects.filter(o => Math.hypot(o[1] - forest.entry[0], o[2] - 35) > 3) },
        monsters: [{ type: 'mush', at: forest.spots[0], count: 2, range: 4 }, { type: 'mush', at: forest.spots[3], count: 2, range: 4 }, { type: 'slime', at: forest.spots[1], count: 2, range: 5 }, { type: 'slime', at: forest.spots[5], count: 2 }, { type: 'bat', at: forest.spots[6] }, { type: 'boar', at: forest.spots[7] }],
        chests: [{ id: 'key', at: forest.spots[2], item: 'key_iron', obj: 'chest_blue' }, { id: 'pot', at: forest.spots[4], item: 'potion', count: 2 }],
        exits: [{ rect: [forest.exit[0] - 2.5, 0, 5, 1], to: 'village', at: [15, 38], face: 'up' }],
        events: [{ obj: 'gate', at: [forest.entry[0], 35], label: '문', run: async (g, obj) => { if (!g.has('key_iron')) return g.say(null, '굳게 잠겨 있다. 철 열쇠가 있어야 한다.'); if (!g.flag('gate')) { g.set('gate'); g.objSwap(obj, 'gate_open'); g.sound('door'); await g.say(null, '철컥, 문이 열렸다.'); if (g.quest('bell') === 1) g.quest('bell', 2); } await g.warp('cave', cave.entry, 'up'); } }]
      },
      cave: {
        name: '메아리 동굴', layout: cave,
        monsters: [{ type: 'bat', at: cave.spots[0], count: 2 }, { type: 'skeleton', at: cave.spots[2] }, { type: 'slime_blue', at: cave.spots[4], count: 2 }, { type: 'skeleton', at: cave.spots[6] }],
        chests: [{ at: cave.spots[1], item: 'potion_big' }, { at: cave.spots[5], gold: 80 }],
        exits: [{ rect: [cave.entry[0] - 2, cave.size[1] - 0.8, 4, 1], to: 'forest', at: [forest.entry[0], 36], face: 'up' }],
        events: [{ id: 'boss', rect: [cave.exit[0] - 6, 0, 12, 7], once: true, run: async g => {
          const x = cave.exit[0], y = 6.6; await g.say('hero', '종소리다! 저 바위 쪽에서…'); g.camera([x, y - 1], 0.8); await g.shake(3, 0.7); await g.say(null, '바위가 천천히 몸을 일으킨다.');
          await g.battle([['golem', [x, y]]], { id: 'golem' }); await g.wait(0.6); await g.say('hero', '…조용해졌다. 여기 종이 있어!'); await g.grant('bell'); g.quest('bell', 3); await g.say('seren', '들려요? 제가 마을로 보내 드릴게요.'); await g.fx('teleport', 'hero'); await g.warp('village', [15, 24], 'up'); } }]
      },
      ...K.tourMaps
    }
  };
};
