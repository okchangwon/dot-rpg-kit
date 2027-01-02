/* ───────── 캐릭터 도트 (24×32) ─────────
   글자 하나가 픽셀 하나. 부위별 도트를 프레임마다 겹친 뒤 셀아웃 외곽선을 입힌다. */
const CW = 24, CH = 32;
const CHARS = {
  hero: {
    name: 'Raon', role: 'Hero, swordsman',
    pal: { a:'#f0a35e', b:'#c4623f', c:'#8a3a3f', d:'#3f1f33',      // 머리: 빛은 노랑, 그늘은 자주로
           s:'#ffe0bd', t:'#f0ae8c', u:'#c4776f',                    // 피부
           k:'#5fb8b0', l:'#2f7f8c', m:'#24566f', n:'#1b2f4a',       // 외투
           y:'#ffd766', z:'#e39a3b', p:'#a8603a', q:'#66374a',       // 목도리·가죽
           i:'#f6fbf4' },
    dark: { a:'d',b:'d',c:'d',d:'d', s:'c',t:'c',u:'d', k:'n',l:'n',m:'n',n:'n', y:'p',z:'q',p:'q',q:'d', i:'m' },
    lit:  { a:'c',b:'c',c:'d',d:'d', s:'c',t:'c',u:'c', k:'m',l:'n',m:'n',n:'n', y:'p',z:'q',p:'q',q:'d', i:'m' }
  },
  mage: {
    name: 'Seren', role: 'Mage',
    pal: { a:'#f4f1ff', b:'#bdb4e6', c:'#7f74b8',
           s:'#ffe6d2', t:'#eeb3a4', u:'#b9778a',
           k:'#c86fb0', l:'#8b4397', m:'#5a2f7c', n:'#2f1c4c',
           y:'#ffdf80', z:'#c98a45', p:'#9a6248', q:'#5b3546',
           i:'#e8fff4', j:'#4fc7c0' },
    dark: { a:'c',b:'c',c:'n', s:'q',t:'q',u:'q', k:'n',l:'n',m:'n',n:'n', y:'q',z:'q',p:'q',q:'n', i:'m',j:'m' },
    lit:  { a:'c',b:'c',c:'n', s:'q',t:'q',u:'q', k:'m',l:'m',m:'n',n:'n', y:'z',z:'q',p:'q',q:'n', i:'j',j:'m' }
  },
  shop: {
    name: 'Bori', role: 'Shopkeeper',
    pal: { a:'#c9b7a4', b:'#927a78', c:'#5f4a5c', d:'#33253c',
           s:'#ffd2a6', t:'#e39a78', u:'#b0635f',
           k:'#ef7f5a', l:'#bf4550', m:'#7f2c4b',
           i:'#fff6dc', j:'#e0cfae', x:'#a2958f',
           p:'#6f7a4e', q:'#3f4a45' },
    dark: { a:'d',b:'d',c:'d',d:'d', s:'c',t:'c',u:'d', k:'m',l:'d',m:'d', i:'c',j:'c',x:'d', p:'d',q:'d' },
    lit:  { a:'c',b:'c',c:'d',d:'d', s:'c',t:'c',u:'c', k:'m',l:'m',m:'d', i:'x',j:'c',x:'c', p:'q',q:'d' }
  },
  kid: {
    name: 'Tori', role: 'Village child',
    pal: { a:'#ffcf6e', b:'#ec8f43', c:'#ae5243', d:'#4f2538',
           s:'#ffe3c4', t:'#f3ae92', u:'#c07472',
           k:'#a9d66a', l:'#58a257', m:'#2f6b57', n:'#1d3d44',
           y:'#fff3d6', z:'#e2b58f', p:'#8e6fb0', q:'#4e3f78' },
    dark: { a:'d',b:'d',c:'d',d:'d', s:'c',t:'c',u:'d', k:'n',l:'n',m:'n',n:'n', y:'c',z:'c',p:'q',q:'n' },
    lit:  { a:'c',b:'c',c:'d',d:'d', s:'c',t:'c',u:'c', k:'m',l:'m',m:'n',n:'n', y:'c',z:'c',p:'q',q:'n' }
  }
};

const PARTS = {
hero: {
  headF: [
'......ab........',
'...aabbbbab.....',
'..aabbaabbbbc...',
'.aabaabbbabbbcc.',
'.abbabbbaabbbbcc',
'aabbabbbabbbcbcc',
'abbcabbcbbbcbbcc',
'bbcsbbcsbbcsbbcc',
'.bcsdcssscddtcc.',
'.ccsidssssidtcc.',
'.ttsldssssldtuc.',
'..tssssssssttu..',
'....tssssstu....'],
  headB: [
'......ab........',
'...aabbbbab.....',
'..aabbaabbbbc...',
'.aabaabbbabbbcc.',
'.abbabbbabbbbbcc',
'aabbabbaabbbbbcc',
'abbabbbabbbcbbcc',
'abbabbbabbbcbbcc',
'.bbbbcbbbbcbbcc.',
'.cbbbcbbbccbccc.',
'.cbbcbbbcbbccc..',
'..ccbbcbbcbcc...',
'...cbc.cbc.c....'],
  headS: [
'......abb.......',
'....aabbbbab....',
'...aabbaabbbb...',
'..aabbaabbbbbb..',
'.aabbabbbaabbbb.',
'aabbbabbbabbbbbc',
'abbbabbbbabbcbbc',
'.bbbabbbcbbsbsc.',
'bbbbbbcccbsssds.',
'.cbbbcstcssssid.',
'ccbbccuttsssslds',
'..cbccuusssssst.',
'...cc...tssstu..'],
  headH: [
'......ab........',
'...aabbbbab.....',
'..aabbaabbbbc...',
'.aabaabbbabbbcc.',
'.abbabbbaabbbbcc',
'aabbabbbabbbcbcc',
'abbcabbcbbbcbbcc',
'bbcsbbcsbbcsbbcc',
'.bcdssssssdstcc.',
'.ccsddsssdsstcc.',
'.ttdsssssssdtuc.',
'..tsssddssttuu..',
'....tssuustu....'],
  torsoF: [
'..yyyyyyzzzp..',
'.yyzzyyyzzppp.',
'..pzyyzzzppp..',
'...kllzpllmm..',
'...kllyzllmm..',
'...kllzpllmm..',
'...ppppyypqq..',
'...kllllllmm..',
'..kkllkllmmmm.',
'..kllllmllmmm.'],
  torsoB: [
'..yyyyyyzzzp..',
'.yyyzzzzzzppp.',
'..zzyyzzpppp..',
'...kllllllmm..',
'...klllllmmm..',
'...kllllllmm..',
'...pppppppqq..',
'...kllllllmm..',
'..kkllllmmmmm.',
'..klllkllmmmm.'],
  torsoS: [
'..yyyyyzzp..',
'.yyzzyyzzpp.',
'..zzyyzzpp..',
'...klllmm...',
'...kllllm...',
'...klllmm...',
'...ppppyq...',
'...klllmm...',
'..kkllllmm..',
'..kllkllmmm.'],
  tail: [ // 목도리 끝
'.yz.',
'yyzp',
'yzzp',
'.yzp',
'.yzp',
'..zp'],
  tailS: [
'....yyz',
'..yyzzp',
'yyzzpp.',
'yzp....'],
  armF: ['.kl','kll','klm','klm','kll','ppq','stu','.t.'],
  armS: ['kll','klm','klm','klm','ppq','stu'],
  armFwd:['kll...','.kllm.','..kllpp','....pst','......t'],
  armBack:['..kll','.kllm','kllm.','ppq..','st...'],
  legF: ['mmnn','lmmn','lmn.','ppqq','yppq','ppqq','ppqq'],
  legUp:['mmnn','lmmn','ppqq','yppq','ppqq'],
  legsSA:[ // 가까운 다리가 앞
'..mmmmnnn...',
'..nnmmmmn...',
'.nnn.llmmm..',
'.qqq..lmmm..',
'qqq....ppqq.',
'qq.....yppqq',
'q......ppppp'],
  legsSB:[
'..mmmmnnn...',
'..lmmmnnn...',
'.lmmm.nnnn..',
'.lmm...nnn..',
'ppq.....qqq.',
'yp......qqqq',
'p.......qqqq'],
  legsSP:[
'...mmmmnn...',
'...llmmnn...',
'...llmnnq...',
'...ppqqqqq..',
'...yppqqq...',
'...ppqq.....',
'...ppppq....'],
  legsSI:[
'...mmmmnn...',
'...llmmnn...',
'...lmmnnn...',
'...ppqqqq...',
'...yppqqq...',
'...ppqqqq...',
'...ppppqqq..'],
  hiltF: ['..zi','.pz.','zpp.','.q..'],
  sheath: ['.....pp','....ppq','...ppq.','..ppq..','.ppq...','ppq....','zq.....'],
  hiltB: ['yz.....','.pz....','.zpz...','..z....'],
  sheathB:['pp.......','ppq......','.ppq.....','..ppq....','...ppq...','....ppq..','.....ppq.','......ppz','.......zz'],
  hiltS: ['zi..','.pz.','zppz','..q.'],
  sheathS:['pp....','ppq...','.pq...','.ppq..','..pq..','..ppq.','...pq.','...zz.']
},
mage: {
  headF: [
'............kkl.......',
'..........kkllmmm.....',
'.........kkllm.nnm....',
'........kklllm........',
'.......kkllllmm.......',
'.......klllllmmm......',
'......yyzyyyzzzzz.....',
'....kkkklllllllmmmm...',
'..kkkllllllllllllmmmm.',
'.kllmmmmmmmmmmmmmmmnnn',
'...nnabbacsabcsbbcnn..',
'....abbcsssbsssccbc...',
'....abcnnssssnntcbc...',
'....abcinssssintbbc...',
'....abcjnssssjnubcc...',
'....abbcssssstcabc....',
'.....abbctsstucbbc....'],
  headB: [
'............kkl.......',
'..........kkllmmm.....',
'.........kkllm.nnm....',
'........kklllm........',
'.......kkllllmm.......',
'.......klllllmmm......',
'......yyyyzzzzzzz.....',
'....kkkkllllllmmmmm...',
'..kkkllllllllllllmmmm.',
'.klllllllllmmmmmmmmnnn',
'...nnabbbabbbbbbbcnn..',
'....aabbabbbabbbcbc...',
'....abbbabbbabbbcbc...',
'....abbabbbbabbcbbc...',
'....abbabbbabbbcbbc...',
'....abbabbbabbbcbcc...',
'....abbbabbabbcbbcc...'],
  headS: [
'....kkkl..............',
'...kllllkl............',
'...mm.kkllm...........',
'.......kklllm.........',
'.......kklllmm........',
'......kkllllmmm.......',
'......yyzyyyzzzz......',
'....kkkkllllllmmmm....',
'..kkkllllllllllllmmmm.',
'.kllmmmmmmmmmmmmmmmnn.',
'...nabbbbabbcbbcsnn...',
'....abbbabbbcbcssst...',
'....abbabbbcbcssnns...',
'....abbabbcctcssins...',
'....abbabbcutcssjns...',
'....abbbabbcussssst...',
'....abbabbbc.tssstu...'],
  bodyF: [
'....kllzzlmm....',
'...kkllyzllmm...',
'...kllllllmmm...',
'...yyyzyyzzzz...',
'...klllllllmm...',
'..kkllmlllmmmm..',
'..klllmlllmlmm..',
'.kkllmllllmlmmm.',
'.kkllmlllllmlmm.',
'.kllllllllllmmmm',
'.yyzyyyyyyzzzzzz'],
  bodyB: [
'....klllllmm....',
'...kkllllllmm...',
'...kllllllmmm...',
'...yyyyyyzzzz...',
'...klllllllmm...',
'..kkllmlllmmmm..',
'..klllmlllmlmm..',
'.kkllmllllmlmmm.',
'.kkllmlllllmlmm.',
'.kllllllllllmmmm',
'.yyzyyyyyyzzzzzz'],
  bodyS: [
'....kllllm....',
'....klllzm....',
'...kklllyzm...',
'...yyyzzzzz...',
'...kllllmmm...',
'...kllmllmm...',
'..kklmlllmmm..',
'..kllmllllmm..',
'..kllmlllmlmm.',
'.kkllllllllmm.',
'.yyzyyyyzzzzz.'],
  hairBack:[ // 등 뒤로 내려오는 긴 머리
'aabbabbabbbccc',
'abbbabbabbcbcc',
'.abbabbbabcbc.',
'.abbbabbabcbc.',
'..bbbabbcbcc..',
'...cbbcbcc....',
'....cb.cc.....'],
  lockF:['ab.','abc','abc','abb','.bc','.c.'],
  lockS:['aabbbb','aabbbc','abbabc','abbabc','.abbbc','.abbc.','..bc..'],
  sleeve:['..kl','.kll','kkll','klll','klmm','yyzz','.st.'],
  sleeveS:['.kll..','.klll.','.kllll','..klmm','..yyzz','...st.'],
  sleeveSF:['.kll...','.kllll.','..kllll','...klmm','...yyzz','....st.'],
  grip:['stt','ttu'],
  staff:['..yz..','.y..z.','.yij.z','.zijz.','..zz..','..pq..','..pq..','..pq..','..yz..','..pq..','..pq..','..pq..','..pq..','..pq..','..pq..','..pq..','..pq..','..pq..','..pq..','..pq..','..pq..','..pq..','..pq..','..pq..','..pq..','..q...'],
  foot:['ppq','ppqq'],
  footS:['ppq.','pppq']
},
shop: {
  headF: [
'....kkkkkll.....',
'..kkkkkllllll...',
'.kkkllkllllllm..',
'.kkllkllllllmm..',
'kkiijiiijijxjmm.',
'.mmmmmmmmmmmmmm.',
'.cbsccssssccsbc.',
'.sbsssssssssttcu',
'.stssdsssssdttuu',
'..tsssttttssstu.',
'..bbaaattaabbcc.',
'..baabaaabbabbc.',
'..bbbbbuubbbbcc.',
'...babbbbbbbcc..',
'.....cbbbcc.....'],
  headB: [
'....kkkkkll.....',
'..kkkkkllllll...',
'.kkkllkllllllm..',
'.kkllkllllllmm..',
'kkllllllllllmmm.',
'.kiijiiijijxjm..',
'.klllllllllmmm..',
'.sbkklllllmmbctu',
'.sbbkkllmmbccctu',
'..bbbbklmbbbcc..',
'..bbabbbbabccc..',
'...cbbcbbccc....',
'....tttttuu.....',
'................',
'................'],
  headS: [
'.....kkkkkl.....',
'...kkkkkllllm...',
'..kkkllklllllm..',
'k.kkllkllllllm..',
'lkkiijiiijijxjm.',
'.mlmmmmmmmmmmmm.',
'lm.bbbbcssssst..',
'm..bbbcstssccs..',
'...bbbbtussssdst',
'...cbbbbussssttt',
'....cbbbbaaaatt.',
'.....cbbaabaaab.',
'......cbbbbuubc.',
'.......cbbbbbc..',
'........cccc....'],
  bodyF: [
'....kkllllllm.....',
'..kkklijjjjilmm...',
'.kkkllijjjjillmm..',
'.kkkllijjjjilllmm.',
'kkklliiijjjjjllmm.',
'kkllliiiijjjjjlmmm',
'kkllxxxjjxxxxxlmmm',
'kklliiiiijjjjjxlmm',
'.klliijxjjxjjjxmm.',
'.klliijjxxjjjjxmm.',
'..lliiijjjjjjxxm..',
'...qiiijjjjjxxq...'],
  bodyB: [
'....kkllllllm.....',
'..kkkllllllllmm...',
'.kkkllllllllllmm..',
'.kkklllllllllllmm.',
'kkkllllllllllllmm.',
'kkllllllllllllmmmm',
'xxxxxxxiijxxxxxxxx',
'kklllijkkjxllllmm.',
'.klllxxijxxllllmm.',
'.klllliilxjllllmm.',
'..llllllllllllmm..',
'...qpppppppppqq...'],
  bodyS: [
'....kkllllm.....',
'...kkkllllij....',
'..kkkllllliij...',
'..kkkllllliijj..',
'..kkllllliiijjj.',
'..kkllllliiijjj.',
'..xxxxxxxxxxxxjx',
'..kklllllliiijjx',
'..kkllllliijjjjx',
'...kllllliijjjx.',
'...klllllliijjx.',
'....qpppppiijx..'],
  armF:['.kk.','kkll','kkll','klmm','.st.','sstu','sttu','.uu.'],
  armS:['kkll.','kklll','kklll','klmmm','.sst.','.stu.','.ttu.'],
  armFwd:['kkll...','.kklll.','..klmst','...msttu','.....tu.'],
  armBack:['...kkll','..kklll','.ssmll.','stt....','tu.....'],
  leg:['ppqq','ppqq','cbbc','cccc'],
  legUp:['ppqq','cbbc','cccc'],
  legsSA:['..ppppqqq...','.qqq..ppqq..','.ccc...cbbc.','ccc....ccccc'],
  legsSB:['..ppppqqq...','.ppq..qqqq..','.cbc...ccccd','cbb....ccccd'],
  legsSP:['...ppppqq...','...ppqqq....','...cbbccc...','...ccccc....'],
  legsSI:['...ppppqq...','...ppqqqq...','...cbbcccc..','...cccccccd.']
},
kid: {
  headF: [
'......ab........',
'.....ab.........',
'...aaabbbbb.....',
'..aababbbbbbc...',
'.aabbabbabbbbc..',
'.abbabbabbbbbcc.',
'.abbabbbabbcbcc.',
'.abcsbcsbbcsbcc.',
'.acsddsssddtbcc.',
'.tssydsssydttcu.',
'..tsdmsssmdttu..',
'..tussssssutu...',
'....tsssstu.....'],
  headB: [
'......ab........',
'.....ab.........',
'...aaabbbbb.....',
'..aababbbbbbc...',
'.aabbabbabbbbc..',
'.abbabbbabbbbcc.',
'.abbabbbabbbbcc.',
'.abbbabbabbbccc.',
'.abbbabbabbbccc.',
'.bbbbabbabbcccc.',
'..bbbbabbbcccc..',
'..cbbbbbbcccc...',
'....ttttuu......'],
  headS: [
'.....ab.........',
'......ab........',
'....aabbbbbb....',
'...aabbabbbbbc..',
'..aabbabbbabbbc.',
'..abbabbbabbbbc.',
'..abbabbbabbcbc.',
'..abbbabbbcsbsc.',
'..bbbbabbctsdds.',
'...bbbbccttsyds.',
'....cbbctussdds.',
'.....cccussssst.',
'........tssstu..'],
  pig:['.yy...','aabb..','aabbbc','abbbcc','.abbc.','.bcc..','.c....'],   // 양갈래(왼쪽)
  pigR:['..yz..','..abbb','.abbbbc','.abbbcc','..bbcc.','...ccc.','.....c.'],
  bodyF:[
'....yyyyzz....',
'..kkklyzllm...',
'.kkkllllllmm..',
'.kklllkllllmm.',
'kkllklllllllmm',
'kylyylyylyzlzm',
'.kllllllllmmm.'],
  bodyB:[
'....yyyyzz....',
'..kkkllllmm...',
'.kkkllllllmm..',
'.kklllllllmmm.',
'kkllllkllllmmm',
'kylyylyylyzlzm',
'.kllllllllmmm.'],
  bodyS:[
'....yyyzz...',
'...kkllym...',
'..kkkllllm..',
'..kkllkllm..',
'.kkllllllmm.',
'.ylyylyylzm.',
'..klllllmm..'],
  hand:['st','tu'],
  leg:['stu.','stu.','ppqq','pppq'],
  legUp:['stu.','ppqq','ppqq'],
  legsSA:['...ttsstu..','..uu...st..','.qq....ppq.','qqq....pppq'],
  legsSB:['...ssttuu..','..st...uu..','.ppq...qqq.','ppp....qqqq'],
  legsSP:['....stuu...','....stuqq..','....ppqqq..','....pppq...'],
  legsSI:['....stuu...','....stuu...','....ppqq...','....pppqq..']
}};

/* 프레임 조립표: P(부위, x, y, {f:반전, sf:이 줄부터, sd:가로로 밀기}) */
const POSE = (() => {
  const P = (n, x, y, o) => [n, x, y, o || {}];
  // walk: 0 왼발 딛기 · 1 교차 · 2 오른발 딛기 · 3 교차
  function phase(anim, f) {
    if (anim === 'walk') return { bob: f & 1 ? -1 : 0, sw: [1, 0, -1, 0][f], st: f, lag: [0, 1, 0, 1][f], flow: [1, 0, -1, 0][f] };
    return { bob: 0, sw: 0, st: -1, lag: 0, flow: 0, br: f }; // br: 숨쉬기
  }
  const hero = (dir, anim, f) => {
    const g = phase(anim, f), b = g.bob, br = g.br || 0, L = [], atk = anim === 'attack', hit = anim === 'hit';
    const lean = atk ? [-1, 1, 2, 1][f] : hit ? -2 : 0, drop = atk ? [0, 1, 1, 0][f] : 0;
    if (dir === 'front') {
      const wx = g.flow + (br ? 1 : 0), ld = atk ? [-1, 1, 1, 0][f] : 0;
      if (!atk) L.push(P('hiltF', 18, 13 + b + br));
      L.push(P('sheath', 2, 19 + b));
      L.push(P('tail', 17, 17 + b + g.lag, { sf: 2, sd: wx }));
      if (atk || hit) { L.push(P('legF', 6, 24), P('legF', 14, 24, { f: 0 })); }
      else if (g.st === 0) L.push(P('legUp', 13, 24), P('legF', 7, 24));
      else if (g.st === 2) L.push(P('legUp', 7, 24), P('legF', 13, 24));
      else L.push(P('legF', 7, 24 + 0), P('legF', 13, 24));
      if (atk) {
        L.push(P('torsoF', 5 + ld, 15 + drop));
        L.push(P('armF', [3, 3, 4, 3][f], 17 + drop + [0, 0, 0, 0][f]));
        L.push(P(['armUp', 'armFd', 'armX', 'armF'][f], [18, 17, 11, 17][f], [12, 18, 19, 18][f] + drop, {}));
        L.push(P('headF', 4 + ld, 2 + drop));
      } else {
        L.push(P('torsoF', 5 + (hit ? 0 : 0), 15 + b + br, { sf: 8, sd: g.flow }));
        if (hit) L.push(P('armBack', 1, 17), P('armBack', 18, 17, { f: 1 }));
        else L.push(P('armF', 4, 17 + b + br - (g.sw > 0 ? 1 : 0) + (g.sw < 0 ? 1 : 0)), P('armFR', 17, 17 + b + br + (g.sw > 0 ? 1 : 0) - (g.sw < 0 ? 1 : 0)));
        L.push(P(hit ? 'headH' : 'headF', 4 + (hit ? 1 : 0), 2 + b + br + (hit ? 1 : 0), { sf: 99, sd: 0 }));
      }
    } else if (dir === 'back') {
      const ld = atk ? [1, -1, -1, 0][f] : 0;
      if (atk || hit) L.push(P('legF', 6, 24), P('legF', 14, 24));
      else if (g.st === 0) L.push(P('legUp', 7, 24), P('legF', 13, 24));
      else if (g.st === 2) L.push(P('legUp', 13, 24), P('legF', 7, 24));
      else L.push(P('legF', 7, 24), P('legF', 13, 24));
      if (atk) L.push(P(['armUp', 'armFd', 'armF', 'armF'][f], [18, 18, 3, 17][f], [12, 14, 15, 17][f] + drop), P('armF', 3, 17 + drop));
      else if (hit) L.push(P('armBack', 1, 17), P('armBack', 18, 17, { f: 1 }));
      else L.push(P('armF', 4, 17 + b + br + (g.sw > 0 ? 1 : 0) - (g.sw < 0 ? 1 : 0)), P('armFR', 17, 17 + b + br - (g.sw > 0 ? 1 : 0) + (g.sw < 0 ? 1 : 0)));
      L.push(P('torsoB', 5 + ld, 15 + b + br + drop, { sf: 8, sd: g.flow }));
      L.push(P('sheathB', 8 + ld, 16 + b + br + drop));
      if (!atk) L.push(P('hiltB', 4, 12 + b + br));
      L.push(P('tail', 13 + ld, 16 + b + g.lag + drop, { sf: 2, sd: g.flow + br }));
      L.push(P('headB', 4 + ld, 2 + b + br + drop, { sf: 11, sd: g.flow }));
    } else {
      const flow = anim === 'walk' ? 1 : 0;
      L.push(P('sheathS', 4 + lean, 18 + b + br + drop));
      if (!atk) L.push(P('hiltS', 2 + lean, 14 + b + br));
      if (flow || atk) L.push(P('tailS', 1 + (atk ? [2, 0, 0, 1][f] : 0), 16 + b + (g.st === 0 || g.st === 3 ? 1 : 0) + drop));
      else L.push(P('tail', 5 + lean, 17 + b + br, { sf: 3, sd: -br, f: 1 }));
      if (!atk && !hit) {
        if (g.st === 0) L.push(P('armFwd', 12, 18 + b)); else if (g.st === 2) L.push(P('armBack', 5, 18 + b));
      }
      if (atk) L.push(P(['legsSI', 'legsSA', 'legsSA', 'legsSI'][f], 6, 24));
      else L.push(P(g.st < 0 ? (hit ? 'legsSB' : 'legsSI') : ['legsSB', 'legsSP', 'legsSA', 'legsSP'][g.st], 6, 24));
      L.push(P('torsoS', 6 + lean, 15 + b + br + drop, { sf: 8, sd: -flow }));
      const hd = P('headS', 4 + lean, 2 + b + br + drop, { sf: 99, sd: 0 });
      if (atk) { if (f === 0) L.push(P('armUp', 6, 13), hd); else L.push(hd, P('armFwd', [0, 12, 12, 11][f], [0, 17, 19, 18][f] + drop)); }
      else if (hit) L.push(P('armFwd', 9, 17), hd);
      else if (g.st === 0) L.push(P('armBack', 6, 18 + b), hd);
      else if (g.st === 2) L.push(P('armFwd', 10, 18 + b), hd);
      else L.push(P('armS', 10, 18 + b + br), hd);
    }
    return L;
  };
  /* 공격: 지팡이를 낮췄다가 번쩍 들어 겨눈다. 맞음: 뒤로 젖힌다 */
  const mage = (dir, anim, f) => {
    if (anim === 'attack' || anim === 'hit') { const hit = anim === 'hit', up = hit ? 0 : [2, -3, -3, -1][f], bob = hit ? 1 : [1, -1, -1, 0][f], sx = (dir === 'side' ? hit ? -1 : [-1, 1, 1, 0][f] : 0), L = mage(dir, 'idle', 0);
      for (const q of L) { const n = q[0]; if (/^foot/.test(n)) continue; q[1] += /^(staff|grip)/.test(n) ? (dir === 'side' ? (hit ? -1 : [-2, 1, 1, 0][f]) : 0) : sx; q[2] += /^(staff|grip)/.test(n) ? up + (hit ? 1 : 0) : bob; if (dir !== 'side' && n === (dir === 'front' ? 'sleeve' : 'sleeveR') || n === 'sleeveSF') q[2] += hit ? 0 : Math.round(up / 2); }
      return L; }
    const g = phase(anim, f), b = g.bob, br = g.br || 0, L = [], fl = g.flow;
    if (dir === 'front') {
      L.push(P('foot', g.st === 0 ? 7 : 8, 28 + (g.st === 2 ? 0 : 1)), P('foot', g.st === 2 ? 13 : 12, 28 + (g.st === 0 ? 0 : 1)));
      L.push(P('hairBack', 5, 18 + b + br, { sf: 3, sd: fl }));
      L.push(P('bodyF', 4, 18 + b + br, { sf: 6, sd: fl }));
      L.push(P('sleeve', 2, 18 + b + br));
      L.push(P('sleeveR', 17, 18 + b + br - (g.sw > 0 ? 1 : 0)));
      L.push(P('lockF', 6, 18 + b + br, { sf: 3, sd: fl }), P('lockFR', 15, 18 + b + br, { sf: 3, sd: fl }));
      L.push(P('headF', 1, 2 + b + br));
      L.push(P('staff', 0, 4 + b + (g.sw > 0 ? 1 : 0)), P('grip', 2, 23 + b + br));
    } else if (dir === 'back') {
      L.push(P('staff', 18, 4 + b + (g.sw > 0 ? 1 : 0)));
      L.push(P('foot', 8, 28 + (g.st === 0 ? 0 : 1)), P('foot', 12, 28 + (g.st === 2 ? 0 : 1)));
      L.push(P('bodyB', 4, 18 + b + br, { sf: 6, sd: fl }));
      L.push(P('sleeve', 2, 18 + b + br), P('sleeveR', 17, 18 + b + br));
      L.push(P('hairBack', 5, 18 + b + br, { sf: 2, sd: fl }));
      L.push(P('headB', 1, 2 + b + br));
    } else {
      const w = anim === 'walk' ? 1 : 0;
      L.push(P('footS', w ? [6, 9, 13, 10][g.st] : 8, 28 + (g.st === 1 ? 0 : 1)), P('footS', w ? [13, 10, 6, 9][g.st] : 11, 28 + (g.st === 3 ? 0 : 1)));
      L.push(P('staff', 17, 4 + b + (g.sw > 0 ? 1 : 0)));
      L.push(P('bodyS', 5, 18 + b + br, { sf: 6, sd: -w + (fl > 0 ? 1 : 0) }));
      L.push(P('lockS', 5, 18 + b + br, { sf: 3, sd: -w - (fl > 0 ? 1 : 0) }));
      L.push(P(g.sw < 0 ? 'sleeveS' : 'sleeveSF', 11, 19 + b + br));
      L.push(P('headS', 1, 2 + b + br));
    }
    return L;
  };
  const shop = (dir, anim, f) => {
    const g = phase(anim, f), b = g.bob, br = g.br || 0, L = [], up = v => v > 0 ? 1 : 0;
    if (dir !== 'side') {
      const F = dir === 'front', l = F ? 0 : 2;
      L.push(P(g.st === l ? 'legUp' : 'leg', 13, 27), P(g.st === 2 - l ? 'legUp' : 'leg', 7, 27));
      if (!F) L.push(P('armF', 1, 18 + b + br + up(g.sw)), P('armFR', 19, 18 + b + br + up(-g.sw)));
      L.push(P(F ? 'bodyF' : 'bodyB', 3, 16 + b + br, { sf: 9, sd: g.flow }));
      if (F) L.push(P('armF', 1, 18 + b + br + up(-g.sw)), P('armFR', 19, 18 + b + br + up(g.sw)));
      L.push(P(F ? 'headF' : 'headB', 4 + g.sw * 0, 3 + b + br));
    } else {
      if (g.st === 0) L.push(P('armFwd', 14, 19 + b)); else if (g.st === 2) L.push(P('armBack', 1, 19 + b));
      L.push(P(g.st < 0 ? 'legsSI' : ['legsSB', 'legsSP', 'legsSA', 'legsSP'][g.st], 6, 27));
      L.push(P('bodyS', 4, 16 + b + br, { sf: 9, sd: g.flow }));
      if (g.st === 0) L.push(P('armBack', 2, 19 + b)); else if (g.st === 2) L.push(P('armFwd', 9, 19 + b)); else L.push(P('armS', 8, 19 + b + br));
      L.push(P('headS', 4, 3 + b + br, { sf: 99, sd: 0 }));
    }
    return L;
  };
  const kid = (dir, anim, f) => {
    const g = phase(anim, f), b = g.bob * (anim === 'walk' ? 2 : 1), br = g.br || 0, L = [], up = v => v > 0 ? 1 : 0;
    const pigY = 13 + b + br + (g.st & 1 && g.st > 0 ? 2 : 0) + (br ? 1 : 0); // 깡충 뛰면 양갈래가 늦게 따라온다
    if (dir !== 'side') {
      const F = dir === 'front', l = F ? 0 : 2;
      if (F) L.push(P('pig', 1, pigY), P('pigR', 16, pigY));
      const air = g.st === 1 || g.st === 3 ? -1 : 0;
      L.push(P(g.st === l ? 'legUp' : 'leg', 13, 27 + air), P(g.st === 2 - l ? 'legUp' : 'leg', 8, 27 + air));
      L.push(P('hand', 4, 24 + b + br - up(g.sw)), P('hand', 18, 24 + b + br - up(-g.sw)));
      L.push(P(F ? 'bodyF' : 'bodyB', 5, 21 + b + br, { sf: 4, sd: g.flow }));
      if (!F) L.push(P('pig', 1, pigY), P('pigR', 16, pigY));
      L.push(P(F ? 'headF' : 'headB', 4, 9 + b + br));
    } else {
      const air = g.st === 1 || g.st === 3 ? -1 : 0, w = anim === 'walk';
      L.push(P(g.st < 0 ? 'legsSI' : ['legsSB', 'legsSP', 'legsSA', 'legsSP'][g.st], 6, 27 + air));
      if (w) L.push(P('hand', g.st === 0 ? 7 : 16, 25 + b));
      L.push(P('bodyS', 6, 21 + b + br, { sf: 4, sd: w ? -up(g.flow) : 0 }));
      L.push(P('hand', w ? (g.st === 0 ? 16 : g.st === 2 ? 6 : 12) : 12, (w && !(g.st & 1) ? 24 : 25) + b + br));
      L.push(P('headS', 4, 9 + b + br));
      L.push(P('pig', w ? 1 : 2, 13 + b + br + (w && (g.st & 1) ? 1 : 0), { sf: 4, sd: w ? -1 : 0 }));
    }
    return L;
  };
  return { hero, mage, shop, kid };
})();
// 파생 부위: 반대쪽 팔은 도트를 뒤집되 명암 방향은 유지한다
{
  const flip = a => { const w = Math.max(...a.map(r => r.length)); return a.map(r => [...r.padEnd(w, '.')].reverse().join('')); };
  const shade = (a, m) => a.map(r => [...r].map(c => m[c] || c).join(''));
  const H = PARTS.hero, M = PARTS.mage, S = PARTS.shop;
  H.armFR = ['lm.', 'llm', 'lmm', 'lmn', 'lmm', 'pqq', 'ttu', '.u.'];
  H.armUp = ['.st', 'ppq', 'klm', 'klm', 'kll', 'lm.'];
  H.armFd = ['klm', 'klm', 'llm', 'ppq', 'stt', '.tu'];
  H.armX = ['..kllmm', '.kllmm.', 'ppqm...', 'stu....'];
  M.sleeveR = ['lm..', 'llm.', 'llmm', 'llmm', 'mmmn', 'yzzz', '.tu.'];
  M.lockFR = ['bc.', 'abc', 'bbc', 'bcc', 'bc.', '.c.'];
  S.armFR = ['.ll.', 'llmm', 'llmm', 'mmmm', '.tu.', 'sttu', 'ttuu', '.uu.'];
}

const DIRS = ['front', 'back', 'side'];
const ANIMS = { idle: 2, walk: 4, attack: 4, hit: 1 };
const COLS = [['idle', 0], ['idle', 1], ['walk', 0], ['walk', 1], ['walk', 2], ['walk', 3], ['attack', 0], ['attack', 1], ['attack', 2], ['attack', 3], ['hit', 0]];
const COL0 = { idle: 0, walk: 2, attack: 6, hit: 10 };
