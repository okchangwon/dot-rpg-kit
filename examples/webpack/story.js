/* The same story as game/story.js, except that it starts with export default instead of window.STORY =. This is the smallest complete game; story-sample.js is a longer one.
   Any text can be a plain string, or { en: '…', ko: '…' } when languages lists more than one:
   players then pick a language in Settings. Making the game in one language? Write languages: ['en'] and plain strings */
/** @returns {Story} */
export default K => {
  const field = K.autoMap('meadow', 24, 26, 3); // theme, width, height, shape number
  const [x, y] = field.entry, meadow = { ...field, objects: [...field.objects, ['campfire', x + 2.4, y - 2.2], ['lamp', x - 2.6, y - 3.4], ['lamp', x + 2.2, y - 6]] }; // lights look best in the evening
  return {
    id: 'my-game', languages: ['en', 'ko'],
    title: { en: 'My First Game', ko: '나의 첫 게임' },
    start: { map: 'home', at: field.entry, face: 'up', hour: 19 },
    hero: { sprite: 'rogue', name: { en: 'Harin', ko: '하린' }, hp: 30, mp: 12, atk: 4, items: { sword: 1, potion: 3 }, equip: { weapon: 'sword' }, skills: ['wind'] },
    onStart: async g => { // the prologue: runs once, when a new game begins
      await g.fade(true);
      await g.say(null, {
        en: ['This is the prologue.', 'Tell the player where they are and why they have to go. Two to four short lines are enough.', 'Last night, slimes came down from the hill…'],
        ko: ['이것은 프롤로그입니다.', '이곳이 어디이고 왜 떠나야 하는지 들려주세요. 짧은 문장 두세 줄이면 충분합니다.', '간밤에 슬라임들이 언덕에서 내려왔는데……']
      });
      await g.fade(false);
      await g.title({ en: 'My First Game', ko: '나의 첫 게임' });
    },
    quests: {
      first: { name: { en: 'A first favor', ko: '첫 부탁' }, steps: { en: ['Collect 2 slime jellies, then go back to Isak'], ko: ['슬라임 젤리 2개를 모아 이삭에게 돌아가기'] }, need: { jelly: 2 }, reward: { gold: 50, exp: 15 } }
    },
    maps: {
      home: {
        name: { en: 'Starting Meadow', ko: '시작의 들판' }, layout: meadow,
        monsters: [{ type: 'slime', at: field.spots[1], count: 3, range: 5 }],
        chests: [{ at: field.spots[0], item: 'potion' }],
        signs: [{ at: [field.entry[0] - 2, field.entry[1] - 1], obj: 'sign', text: { en: 'Slimes ahead. Swing first!', ko: '앞쪽에 슬라임 있음. 먼저 휘두를 것!' } }],
        npcs: [{ id: 'isak', sprite: 'farmer', at: [field.entry[0], field.entry[1] - 3], talk: async g => {
          if (!g.quest('first')) {
            const a = await g.ask({ en: 'Could you chase off some slimes?', ko: '슬라임 좀 쫓아 줄래?' }, [{ en: 'Sure', ko: '그래' }, { en: 'No', ko: '싫어' }], 'isak');
            if (a === 0) g.quest('first', 1);
          } else if (g.quest('first') < 99 && await g.questDone('first')) {
            await g.say('isak', { en: 'Thank you!', ko: '고마워!' });
            await g.end({ en: 'The End', ko: '끝' }); // the player can keep walking around afterwards
          }
          else await g.say('isak', { en: 'How are the jellies coming along?', ko: '젤리는 모았어?' });
        } }]
      }
    }
  };
};
