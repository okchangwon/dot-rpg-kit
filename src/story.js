/* The sample story. Change this file and you have your own game: maps, lines, events, quests.
   - Positions are in tiles, [across, down], measured at the feet. Decimals are fine
   - Find ids by tapping things in the Assets tab of kit.html
   - It only shows how things fit together. Feel free to delete all of it and write your own */
/** @returns {Story} */
window.STORY = K => {
  const _ = (en, ko) => ({ en, ko }); // write both languages side by side. For a single language, just use plain strings
  const forest = K.autoMap('forest', 28, 38, 12), cave = K.autoMap('cave', 28, 36, 5), road = K.autoRoad('meadow', 0, 0, 9, { from: 'north', to: 'south', stops: ['farm', 'cart', 'camp'] }), room = K.autoMap('house', 13, 12, 1), room2 = K.autoMap('house', 11, 11, 2);
  const goods = ['potion', 'ether', 'bread', 'bomb', 'sword', 'dagger', 'staff', 'shield', 'armor', 'helm', 'boots'], lands = Object.keys(K.THEME).filter(t => K.tour[t]);

  /* A yard with lamps and a pond, drawn by hand: grid rows start from the top left */
  const rows = Array.from({ length: 28 }, (_, y) => Array.from({ length: 28 }, (_, x) => y > 16 && x > 11 && x < 16 ? 'p' : Math.hypot((x - 13.5) / 10.5, (y - 11) / 6.4) < 1 ? 'k' : Math.hypot((x - 3) / 3.4, (y - 15) / 3) < 1 ? '~' : '.').join(''));
  const yard = { size: [28, 28], base: '.', grid: rows, objects: [...[2, 5.4, 8.6, 19, 22, 25.4].map((x, i) => ['tree' + (i % 3 + 1), x, 3]), ['tree2', 26, 9], ['tree1', 26.4, 15], ['tree3', 2, 9.4], ['lamp', 4.6, 7.4], ['lamp', 23.4, 7.4], ['lamp', 11, 19], ['lamp', 17, 19], ['weapon_rack', 24.4, 12], ['bench', 7, 17.6], ['fence1', 20, 19], ['fence2', 22, 19], ['fence1', 24, 19], ['tree2', 5, 24], ['tree3', 9, 26.6], ['tree1', 19.4, 25], ['blossom1', 23.6, 23.6], ['bush1', 7.4, 21.6], ['flowers', 18.6, 22], ['lamp', 11, 24.4], ['lamp', 17, 24.4]], light: 'outdoor' };
  /** @type {any[][]} */
  const marks = [['brazier', 6.4, _('Fire and lightning', '불과 번개'), ['fire', 'meteor', 'bolt', 'chain']], ['crystal_blue', 9.4, _('Ice and water', '얼음과 물'), ['ice', 'lance', 'snow', 'wave']], ['crystal_green', 12.4, _('Wind and earth', '바람과 땅'), ['wind', 'leaf', 'quake', 'mist']], ['crystal_violet', 15.4, _('Dark and light', '어둠과 빛'), ['vortex', 'drain', 'holy', 'lull']], ['post', 18.4, _('Blade and feet', '칼과 발'), ['spin', 'dash', 'blink', 'haste']], ['crystal_pink', 21.4, _('Guarding', '지키기'), ['heal', 'regen', 'guard', 'might']]];

  return {
    id: 'sample-1', languages: ['en', 'ko'], title: _('A Tale of Lantern Village', '등불 마을 이야기'),
    start: { map: 'village', at: [15, 23], face: 'down', hour: 19 },
    hero: { sprite: 'hero', name: _('Raon', '라온'), hp: 30, mp: 14, atk: 3, gold: 30, items: { potion: 2, sword_wood: 1 }, equip: { weapon: 'sword_wood' }, skills: ['fire'] },

    /* Quests: steps are the hints shown at each stage, need is handed over at the end, reward is what you get */
    quests: {
      soup: { from: 'bori', to: 'forest', name: _('Bori\'s mushroom soup', '보리의 버섯 수프'), steps: [_('Gather 3 cap shrooms in the forest down the road', '남쪽 길 끝의 숲에서 갓버섯 3개를 모으자'), _('Bring the mushrooms to Bori', '보리에게 버섯을 가져다주자')], need: { mushroom: 3 }, reward: { gold: 60, exp: 20, items: { sword: 1, soup: 2 } } },
      bell: { main: true, from: 'elder', to: ['forest', 'cave', 'elder'], name: _('The missing bell', '사라진 종소리'), steps: [_('Find the key to the iron gate at the end of the forest', '숲 끝의 쇠창살 문을 열 열쇠를 찾자'), _('Search the depths of the cave', '동굴 깊은 곳을 살펴보자'), _('Return the bell to Elder Hanul', '촌장 한울에게 종을 돌려주자')], need: { bell: 1 }, reward: { gold: 150, exp: 60, items: { ring: 1 } } }
    },

    /* Rewards given during the story (g.grant), and what a game server checks. A single-player game only needs grants */
    online: {
      grants: { bolt: { skill: 'bolt', map: 'village' }, cake: { items: { cake: 1 }, map: 'house_in' }, bell: { items: { bell: 1 }, kill: { golem: 1 }, map: 'cave' } },
      shops: [{ map: 'shop_in', at: [6.3, 5.5], items: goods }],
      battles: { golem: { map: 'cave', list: [['golem', [cave.exit[0], 6.6]]] } },
      warps: [{ from: 'forest', to: 'cave', at: cave.entry, near: [forest.entry[0], 35], need: 'key_iron' }, { from: 'cave', to: 'village', at: [15, 24], kill: { golem: 1 } }, ...lands.flatMap(t => [{ from: 'village', to: 'tour_' + t, at: K.tour[t].entry }, { from: 'tour_' + t, to: 'village', at: [18, 23] }])]
    },
    /* Once, when a new game starts */
    onStart: async g => { await g.fade(true); await g.say(null, [_('In Lantern Village, a bell rings every evening.', '등불 마을에는 저녁마다 종이 울린다.'), _('When it rings, the lanterns are lit, and nobody goes out after that.', '종이 울리면 등불을 켜고, 그 뒤로는 아무도 밖에 나가지 않는다.')]); await g.camera([15, 31], 0.05); await g.fade(false, 1); await g.camera('hero', 2.2); /* 물에 비친 등불과 반딧불을 먼저 보여 준다 */ await g.title(_('A Tale of Lantern Village', '등불 마을 이야기')); await g.say('hero', [_('The evening bell didn\'t ring today.', '오늘따라 저녁 종이 울리지 않네.'), _('I\'ll ask the elder. He should be to the left of the fountain.', '촌장님께 여쭤보자. 분수 왼쪽에 계실 거야.')]); },
    /* Every time a monster is defeated */
    onKill: (g, id) => { if (g.quest('soup') === 1 && g.has('mushroom', 3)) g.quest('soup', 2); },

    maps: {
      village: { // without a layout, the built-in map with the same name (K.MAPS) is used. Here two houses become an inn and a smithy
        layout: { ...K.MAPS.village, objects: K.MAPS.village.objects.filter(o => !(o[0].startsWith('bush') && o[1] > 26.5 && o[2] > 20 && o[2] < 21)).map(o => o[0] === 'gable_red' ? ['inn', o[1], o[2]] : o[0] === 'cottage_thatch' ? ['smithy', o[1], o[2]] : o) },
        npcs: [
          { id: 'elder', sprite: 'elder', at: [11.6, 20], face: 'right', talk: async g => {
            const q = g.quest('bell');
            if (q === 0) { await g.say('elder', [_('Ah, Raon. The village bell has gone missing.', '라온이구나. 마을의 종이 사라졌단다.'), _('At night I think I hear it, faint, from the cave beyond the forest.', '밤이면 숲 너머 동굴에서 희미하게 울리는 것 같아.')]);
              if (await g.ask(_('Would you look for it?', '네가 찾아봐 주겠니?'), [_('Leave it to me', '맡겨 주세요'), _('I\'m a little scared', '조금 무서운데요')], 'elder') === 0) { await g.emote('hero', '!'); g.quest('bell', 1); await g.say('elder', _('There is an iron gate at the end of the forest. The key should be in a chest somewhere among the trees.', '숲 끝에 쇠창살 문이 있다. 열쇠는 숲 어딘가의 상자에 있을 게야.')); } else await g.say('elder', _('Take your time and think it over.', '천천히 생각해 보렴.')); }
            else if (g.has('bell')) { await g.say('elder', _('Oh! That sound…!', '오오, 이 소리는…!')); await g.fade(true); g.hour(20.5); await g.fade(false); g.sound('quest'); await g.fx('sparkle', 'elder'); await g.say('elder', [_('Thank you. Tonight, let\'s light every lantern.', '고맙다. 오늘 밤은 등불을 모두 켜자꾸나.'), _('Take this ring, with thanks from the whole village.', '이 반지는 마을의 답례란다.')]); await g.questDone('bell'); await g.end(_('The bell rang over the village once more.\nThat\'s the end of the sample story.', '마을에 다시 종소리가 울렸다.\n예시 이야기는 여기까지예요.')); }
            else await g.say('elder', q === 99 ? _('What a lovely sound that bell has.', '종소리가 참 곱구나.') : _('Travel safely. A lantern helps on dark roads.', '조심히 다녀오렴. 밤길엔 등불이 도움이 된단다.')); } },
          { id: 'bori', sprite: 'shop', at: [17.4, 13.2], wander: 1.2, talk: async g => {
            const q = g.quest('soup');
            if (q === 0) { await g.say('bori', _('I was about to make mushroom soup, and I\'m clean out of mushrooms.', '버섯 수프를 끓이려는데 버섯이 똑 떨어졌지 뭔가.')); if (await g.ask(_('Could you find me three cap shrooms?', '갓버섯 세 개만 구해 주겠나?'), [_('Sure', '좋아요'), _('Maybe later', '다음에요')], 'bori') === 0) g.quest('soup', g.has('mushroom', 3) ? 2 : 1); }
            else if (q < 99 && g.has('mushroom', 3)) { await g.emote('bori', '♥'); await g.say('bori', _('What a smell! I\'ll save you some. Take this sword, too.', '이 향기! 자네 몫도 남겨 두지. 이 검도 받아 가게.')); await g.questDone('soup'); }
            else await g.say('bori', q === 99 ? _('There\'s always another bowl for you.', '수프는 언제든 한 그릇 더 있네.') : _(`Cap shrooms grow in the forest. You have ${g.count('mushroom')} so far.`, `갓버섯은 숲에서 자라네. 지금 ${g.count('mushroom')}개 모았구먼.`)); } },
          { id: 'seren', sprite: 'mage', at: [18.6, 21.6], wander: 2, talk: async g => {
            await g.say('seren', _('My portals lead to many lands.', '제 차원문은 여러 땅으로 이어져요.')); const list = lands; let p = 0;
            for (;;) { const page = list.slice(p, p + 4), i = await g.ask(_('Where shall I send you?', '어디로 보내 드릴까요?'), [...page.map(t => K.THEME[t].name), _('Somewhere else', '다른 곳'), _('Never mind', '그만둘래요')], 'seren'); if (i === page.length) { p = p + 4 >= list.length ? 0 : p + 4; continue; } if (i > page.length) return; await g.fx('teleport', 'hero'); return g.warp('tour_' + page[i], K.tour[page[i]].entry, 'up'); } } },
          { id: 'tori', sprite: 'kid', at: [10.8, 23.6], wander: 2.6, speed: 2.1, talk: async g => { if (!g.flag('tori')) { g.set('tori'); await g.say('tori', [_('Raon! This is a secret, so I\'m only giving it to you.', '라온! 이거 비밀인데 너한테만 줄게.'), _('It\'s a flashy spell! I can\'t get it to work, though.', '빛나는 기술이래! 나는 못 쓰겠더라.')]); await g.grant('bolt'); } else await g.say('tori', g.hour() > 19 ? _('I\'m not sleepy. Really. …Yaaawn.', '안 졸려. 진짜야. …하암.') : _('Pots break if you hit them! There are coins inside.', '항아리는 때리면 깨져! 안에 동전도 있어.')); } },
          { id: 'doyun', sprite: 'guard', at: [16.6, 33.4], face: 'up', talk: g => g.say('doyun', [_('The road runs south past the fields. The forest is at the end of it.', '길은 밭을 지나 남쪽으로 이어진다. 그 끝이 숲이다.'), _('If you see a red mark, an attack is coming. Step aside.', '빨간 문양이 보이면 공격이 오니까 옆으로 피해라.')]) },
          /* The practice yard: every skill is ready there, and nothing carries over when you leave */
          { id: 'master', sprite: 'ranger', name: _('Master Sol', '수련 사범 솔'), at: [22.6, 27.4], face: 'left', talk: async g => {
            if (g.online === 'server') return g.say('master', _('The yard is closed while so many people are around.', '사람이 많은 날에는 수련장을 닫아 둔단다.'));
            await g.say('master', _('Want to try every skill there is? In my yard your MP never runs dry.', '세상의 기술을 모두 써 보고 싶나? 내 수련장에서는 MP가 마르지 않지.'));
            let pick; if ((pick = await g.ask(_('Go to the practice yard?', '수련장으로 갈까?'), [_('Let\'s go', '갈래요'), _('I want to change my class', '직업을 바꿔 볼래요'), _('Not now', '다음에요')], 'master')) === 1) { const id = await g.job(null, { cancel: true }); if (id) await g.say('master', _('That suits you. Come back whenever you want another.', '잘 어울리는군. 다른 직업이 궁금하면 또 오게.')); } else if (pick === 0) { await g.practice('yard', [14, 17.4], 'up'); await g.say('master', [_('Six marks stand along the back. Each one puts four skills on your buttons.', '안쪽에 표식이 여섯 있다. 손을 대면 기술 네 개가 버튼에 끼워진다.'), _('To pick your own, hold a skill button. The red dummy hits back!', '직접 고르려면 기술 버튼을 길게 눌러라. 붉은 허수아비는 때리니 조심하고!')]); } } },
          { id: 'girl', sprite: 'girl', at: [6.4, 13.2], wander: 2, talk: g => g.say('girl', _('You can go into the house with the blue roof. Just stand at the door!', '파란 지붕 집에 들어가 봐도 돼요. 문 앞에 서면 돼요!')) }
        ],
        signs: [{ at: [12.4, 13.6], text: [_('A note is pinned to the board.', '게시판에 쪽지가 붙어 있다.'), _('"Forest mushrooms are not poisonous, but beware of the ones that walk."', '「숲의 버섯은 독이 없지만, 걸어 다니는 버섯은 조심할 것」')] }],
        chests: [{ id: 'back', at: [18.6, 6.6], item: 'lantern' }],
        monsters: [],
        exits: [{ rect: [13, 39.2, 4, 1], to: 'road', at: road.gates.north.at, face: 'down' }, { rect: [14.5, 11, 1, 0.45], to: 'shop_in', at: room.entry, face: 'up' }, { rect: [3.7, 10.6, 0.9, 0.5], to: 'house_in', at: room2.entry, face: 'up' }, { rect: [24, 9.9, 1, 0.45], to: 'inn_in', at: [5.5, 11.5], face: 'up' }, { rect: [24.4, 20.4, 1, 0.45], to: 'smithy_in', at: [7.5, 10.5], face: 'up' }],
        events: [{ obj: 'save_crystal', at: [21.4, 23.4], label: _('Pray', '기도'), run: async g => { g.heal(); g.set('home', ['village', [21.4, 24.2]]); await g.say(null, _('You feel lighter. Record your journey so far?', '몸이 가벼워졌다. 지금까지의 여정을 기록할까?')); await g.save(); } }]
      },
      yard: {
        name: _('Practice yard', '수련장'), layout: yard,
        npcs: [{ id: 'master', sprite: 'ranger', name: _('Master Sol', '수련 사범 솔'), at: [17.4, 17], face: 'left', talk: async g => { if (await g.ask(_('Had enough? You leave with the skills you came with.', '그만할까? 나가면 원래 배운 기술로 돌아간단다.'), [_('Back to the village', '마을로 갈래요'), _('A little longer', '조금 더 할래요')], 'master') === 0) await g.warp('village', [21.4, 28], 'left'); } }],
        monsters: [...[[14, 9.6], [12.3, 10.6], [15.7, 10.6], [8.6, 12.6], [20.4, 9.8]].map((at, i) => ({ id: 'd' + i, type: 'dummy', at })), { id: 'red', type: 'dummy_red', at: [20.6, 14], sight: 2 }],
        events: marks.map(([obj, x, name, set]) => ({ obj, at: [x, 5.6], label: _('Take', '끼우기'), run: async g => { g.skillSlots(set); g.sound('power'); await g.fx('sparkle', 'hero'); g.toast(name); } })),
        signs: [{ at: [10.6, 17], obj: 'sign', text: [_('From the left: fire and lightning, ice and water, wind and earth, dark and light, blade and feet, guarding.', '왼쪽부터 불과 번개, 얼음과 물, 바람과 땅, 어둠과 빛, 칼과 발, 지키기.'), _('Dummies never fall. They only count.', '허수아비는 쓰러지지 않는다. 세어 줄 뿐.')] }],
        exits: [{ rect: [12, 27.2, 4, 0.8], to: 'village', at: [21.4, 28], face: 'left' }]
      },
      shop_in: { name: _('Bori\'s shop', '보리네 상점'), layout: { ...room, objects: [['counter_wood', 5.2, 5.2], ['counter_wood', 7.3, 5.2], ['shelf_potion', 3.2, 2.6], ['shelf_food', 9.4, 2.6], ['window_in', 6.3, 1.5], ['barrel', 1.8, 9.6], ['crate_apple', 11, 9.4], ['weapon_rack', 10.4, 6.4], ['rug_blue', 6.3, 9]] }, npcs: [{ id: 'yeoul', sprite: 'innkeeper', at: [6.3, 4], face: 'down', talk: async g => { const i = await g.ask(_('Welcome! What can I do for you?', '어서 오세요! 무엇을 도와드릴까요?'), [_('Show me your goods', '물건을 볼래요'), _('Just looking', '그냥 왔어요')], 'yeoul'); if (i === 0) await g.shop(goods, { who: 'yeoul', line: _('Plenty of good things here. Take your time!', '좋은 물건 많아요. 천천히 보세요!') }); } }], events: [{ rect: [4, 5.3, 4.6, 0.9], on: 'action', at: [6.3, 6], r: 1.2, label: _('Counter', '계산대'), run: async g => g.shop(goods, { who: 'yeoul', line: _('Plenty of good things here. Take your time!', '좋은 물건 많아요. 천천히 보세요!') }) }], exits: [{ rect: [room.exit[0] - 1, 11.1, 2, 1], to: 'village', at: [15, 12.2], face: 'down' }] },
      /* Ready-made shops. Change anything: the room, the keeper, what they say, goods, prices, what it takes to forge */
      inn_in: K.indoor('inn', { out: ['village', [24.5, 11.1], 'down'], name: _('The Lamplight Inn', '등불 여관'), keeper: { sprite: 'noble', name: _('Dalhee', '달희') }, inn: { price: 8 }, say: { hello: _('Supper\'s warm and the beds are clean.', '저녁은 따뜻하고 이불은 깨끗해요.'), morning: _('You slept like a log. The sun\'s already on the fountain.', '푹 주무시던데요. 분수에 벌써 해가 들었어요.') } }),
      smithy_in: K.indoor('smithy', { out: ['village', [24.9, 21.6], 'down'], name: _('Gangcheol\'s Smithy', '강철네 대장간'), say: { hello: _('Mind the sparks. What do you need?', '불똥 조심하게. 뭐가 필요한가?') }, more: [{ label: _('About the bell', '종 이야기'), when: g => g.quest('bell') > 0, run: g => g.say('smithy_keeper', g.quest('bell') === 99 ? _('I cast that bell myself. Good to hear it again.', '그 종, 내가 만들었지. 다시 들으니 좋구먼.') : _('I cast that bell myself. It won\'t break, wherever it fell.', '그 종, 내가 만들었지. 어디에 떨어졌든 깨지진 않았을 걸세.')) }] }),
      house_in: { name: _('The blue-roofed house', '파란 지붕 집'), layout: room2, npcs: [{ id: 'sua', sprite: 'noble', at: [6.5, 7.6], talk: async g => { if (!g.flag('cake')) { g.set('cake'); await g.say('sua', _('I just baked a cake. Take one.', '마침 케이크를 구웠어. 하나 가져가.')); await g.grant('cake'); } else await g.say('sua', _('The windows of this house look pretty at night.', '이 집은 밤에 창문 불빛이 예뻐.')); } }], exits: [{ rect: [room2.exit[0] - 1, 10.1, 2, 1], to: 'village', at: [4.1, 11.8], face: 'down' }] },
      /* The way there. A road has one thing to see, one person to meet and one choice to make */
      road: {
        name: _('South Road', '남쪽 길'), layout: road,
        exits: [{ rect: road.gates.north.rect, to: 'village', at: [15, 38], face: 'up' }, { rect: road.gates.south.rect, to: 'forest', at: [forest.exit[0], 2.4], face: 'down' }],
        signs: [{ at: road.sign, obj: 'sign', text: [_('South: Whispering Forest. North: Lantern Village.', '남쪽 속삭이는 숲, 북쪽 등불 마을.'), _('Under it, in small letters: "If you hear a bell, don\'t follow it."', '그 아래 작은 글씨로: 「종소리가 들려도 따라가지 말 것」')] }],
        chests: [{ id: 'nook', at: road.nook, item: 'ether' }],
        monsters: [{ type: 'slime', at: road.spots[Math.floor(road.spots.length * 0.6)], range: 3 }],
        npcs: [{ id: 'carter', sprite: 'fisher', at: road.stops[1].at, talk: async g => {
          if (g.quest('bell') === 99) return g.say('carter', _('I can hear the bell all the way out here.', '여기까지 종소리가 들리는구먼.'));
          if (g.flag('carter')) return g.say('carter', g.flag('helped') ? _('I\'ll mend the wheel and be on my way. Thank you.', '바퀴만 고치면 떠날 수 있겠어. 고맙네.') : _('Don\'t mind me. Be careful in there.', '나는 괜찮네. 숲에서는 조심하게.'));
          g.set('carter'); await g.say('carter', [_('The bell rang in the forest last night, and my horse bolted.', '간밤에 숲에서 종이 울리는 바람에 말이 놀라 달아났네.'), _('A bell, in a forest! I\'ve been sitting here since.', '숲에서 종이라니! 그때부터 여기 앉아 있지.')]);
          if (await g.ask(_('You wouldn\'t have a potion to spare?', '물약 하나만 나눠 줄 수 있겠나?'), [_('Here you are', '여기요'), _('I need it myself', '저도 필요해서요')], 'carter') === 0 && g.has('potion')) { g.take('potion'); g.set('helped'); await g.emote('carter', '♥'); await g.say('carter', _('Bless you. Listen: the chest you want in there is the blue one.', '살았네. 들어 보게, 숲에서 찾을 상자는 파란 상자라네.')); }
          else await g.say('carter', _('Fair enough. It\'s a long way in.', '그렇겠지. 갈 길이 머니까.'));
        } }],
        events: [{ id: 'camp', at: road.stops[2].at, label: _('Rest', '쉬기'), run: async g => { g.heal(); await g.say(null, _('The embers are still warm. Someone passed this way not long ago.', '재가 아직 따뜻하다. 얼마 전에 누가 지나갔다.')); } }]
      },
      forest: {
        name: _('Whispering Forest', '속삭이는 숲'), layout: { ...forest, objects: forest.objects.filter(o => Math.hypot(o[1] - forest.entry[0], o[2] - 35) > 3) },
        monsters: [{ type: 'mush', at: forest.spots[0], count: 2, range: 4 }, { type: 'mush', at: forest.spots[3], count: 2, range: 4 }, { type: 'slime', at: forest.spots[1], count: 2, range: 5 }, { type: 'slime', at: forest.spots[5], count: 2 }, { type: 'bat', at: forest.spots[6] }, { type: 'boar', at: forest.spots[4] }],
        chests: [{ id: 'key', at: forest.spots[2], item: 'key_iron', obj: 'chest_blue' }, { id: 'pot', at: forest.spots[4], item: 'potion', count: 2 }],
        exits: [{ rect: [forest.exit[0] - 2.5, 0, 5, 1], to: 'road', at: road.gates.south.at, face: 'up' }],
        events: [{ id: 'gate', to: 'cave', obj: 'gate', at: [forest.entry[0], 35], label: _('Gate', '문'), run: async (g, obj) => { if (!g.has('key_iron')) return g.say(null, _('It\'s locked tight. You need an iron key.', '굳게 잠겨 있다. 철 열쇠가 있어야 한다.')); if (!g.flag('gate')) { g.set('gate'); g.objSwap(obj, 'gate_open'); g.sound('door'); await g.say(null, _('Click. The gate opened.', '철컥, 문이 열렸다.')); if (g.quest('bell') === 1) g.quest('bell', 2); } await g.warp('cave', cave.entry, 'up'); } }]
      },
      cave: {
        name: _('Echo Cave', '메아리 동굴'), layout: cave,
        monsters: [{ type: 'bat', at: cave.spots[0], count: 2 }, { type: 'skeleton', at: cave.spots[2] }, { type: 'slime_blue', at: cave.spots[4], count: 2 }, { type: 'skeleton', at: cave.spots[6] }],
        chests: [{ at: cave.spots[1], item: 'potion_big' }, { at: cave.spots[5], gold: 80 }],
        exits: [{ rect: [cave.entry[0] - 2, cave.size[1] - 0.8, 4, 1], to: 'forest', at: [forest.entry[0], 36], face: 'up' }],
        events: [{ id: 'boss', rect: [cave.exit[0] - 6, 0, 12, 7], once: true, run: async g => {
          const x = cave.exit[0], y = 6.6; await g.say('hero', _('The bell! It\'s coming from that rock…', '종소리다! 저 바위 쪽에서…')); g.camera([x, y - 1], 0.8); await g.shake(3, 0.7); await g.say(null, _('The rock slowly rises to its feet.', '바위가 천천히 몸을 일으킨다.'));
          await g.battle([['golem', [x, y]]], { id: 'golem' }); await g.wait(0.6); await g.say('hero', _('…It\'s quiet now. Here\'s the bell!', '…조용해졌다. 여기 종이 있어!')); await g.grant('bell'); g.quest('bell', 3); await g.say('seren', _('Can you hear me? I\'ll send you back to the village.', '들려요? 제가 마을로 보내 드릴게요.')); await g.fx('teleport', 'hero'); await g.warp('village', [15, 24], 'up'); } }]
      },
      ...K.tourMaps
    }
  };
};
