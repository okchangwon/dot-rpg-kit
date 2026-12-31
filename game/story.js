/* 여기에 이야기를 씁니다. 아래는 그대로 실행되는 가장 작은 게임입니다.
   더 긴 예시는 story-sample.js를 보세요 */
window.STORY = K => {
 const field = K.autoMap('meadow', 28, 34, 3); // 테마, 가로, 세로, 번호(바꾸면 새 모양)
 return {
  id: 'my-game', title: '나의 첫 게임',
  start: { map: 'home', at: field.entry, face: 'up', hour: 10 },
  hero: { sprite: 'rogue', name: '하린', hp: 30, mp: 12, atk: 4,
          items: { sword: 1, potion: 3 }, equip: { weapon: 'sword' }, skills: ['wind'] },
  quests: {
    first: { name: '첫 부탁', steps: ['슬라임 젤리 2개 모으기', '이삭에게 돌아가기'],
             reward: { gold: 50, exp: 15 } }
  },
  maps: {
    home: {
      name: '시작의 들판',
      layout: field,
      npcs: [
        { id: 'isak', sprite: 'farmer', at: [field.entry[0], field.entry[1] - 3], talk: async g => {
          if (g.quest('first') === 0) {
            const a = await g.ask('슬라임 좀 쫓아 줄래?', ['그래', '싫어'], 'isak');
            if (a === 0) g.quest('first', 1);
          } else if (g.has('jelly', 2) && g.quest('first') < 99) {
            g.take('jelly', 2);
            await g.say('isak', '고마워!');
            await g.questDone('first');
          } else await g.say('isak', '젤리는 모았어?');
        } }
      ],
      monsters: [{ type: 'slime', at: field.spots[1], count: 3, range: 5 }]
    }
  }
 };
};
