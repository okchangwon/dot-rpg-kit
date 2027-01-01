/* ───────── 현대 옷을 입은 인물 ─────────
   몸과 동작은 주인공(hero)의 것을 빌려서 칼도 휘두른다. 새 글자: e f g h 바지·치마(밝음→어두움), o r w 신발, v 안경, x 눈동자
   머리 네 가지와 윗옷 네 가지를 짝지어 만든다 */
{
  const H = PARTS.hero, map = (a, m) => a.map(r => [...r].map(c => m[c] || c).join('')), SLEEVE = { p: 'l', q: 'm' };
  /* 다리: 위는 바지, 아래 두세 줄만 신발. bare면 맨다리와 양말 */
  const legs = (a, bare, tall) => a.map((r, j) => [...r].map(c => c === '.' ? c : j < (tall || 5) ? (bare ? (j > 2 ? { l: 'i', m: 'i', n: 'j', p: 'i', q: 'j', y: 'i' } : { l: 's', m: 's', n: 't', p: 's', q: 't', y: 's' }) : { l: 'e', m: 'f', n: 'g', p: 'f', q: 'g', y: 'e' })[c] || c : { l: 'o', m: 'r', n: 'w', p: 'r', q: 'w', y: 'o' }[c] || c).join(''));
  const limb = (bare, cuff) => { const s = cuff ? { p: 'i', q: 'j' } : SLEEVE, o = {}; for (const k of ['armF', 'armFR', 'armS', 'armFwd', 'armBack', 'armUp', 'armFd', 'armX']) o[k] = map(H[k], s); for (const k of ['legF', 'legsSA', 'legsSB', 'legsSP', 'legsSI']) o[k] = legs(H[k], bare); o.legUp = legs(H.legUp, bare, 4); return o; };
  const HEAD = {
    /* 짧은 머리 */
    short: [A(`
................
.....abbbc......
...aabbbbbbc....
..aabbabbbbbcc..
.aabbabbbbbbbcc.
.abbabbbbabbbcc.
.abbabbabbbabcc.
.bbcbbscbbscbcc.
.bcsdcssscddtcc.
.ccsidssssidtcc.
.ttsxdssssxdtuc.
..tssssssssttu..
....tssssstu....`), A(`
................
.....abbbc......
...aabbbbbbc....
..aabbabbbbbcc..
.aabbabbbbbbbcc.
.abbabbbbabbbcc.
.abbabbbbabbbcc.
.abbbabbbabbbcc.
.bbbbabbbbbbbcc.
.cbbbbbbbbbbccc.
.tcbbbbbbbbccct.
..ccbcbbcbccc...
....tttttuu.....`), A(`
................
.....abbbbc.....
...aabbbbbbbc...
..aabbabbbbbbc..
.aabbabbbbbbbbc.
.abbabbbbabbbbb.
.abbbabbbbabbcb.
.bbbbabbbcbbsbs.
.bbbbbbccbsssds.
.cbbbcstcssssid.
..cbbcuttsssxds.
...cccuusssssst.
.......utssstu..`)],
    /* 단발 */
    bob: [A(`
................
.....abbbbc.....
...aabbbbbbcc...
..aabbabbbbbcc..
.aabbabbbbbbbcc.
.abbbabbbbabbcc.
aabbabbabbbabbcc
abbbcbbsbbbcbbcc
abbsdcssscddsbcc
abbsidssssidtbcc
abbtxdssssxdtbcc
.bbbssssssttbcc.
.bcb.tssstu.bcc.`), A(`
................
.....abbbbc.....
...aabbbbbbcc...
..aabbabbbbbcc..
.aabbabbbbbbbcc.
.abbbabbbbabbcc.
aabbbabbbbabbbcc
abbbabbbbbabbbcc
abbbabbbbbabbbcc
abbbbabbbabbbbcc
abbbbabbbabbbccc
.bbbbbbbbbbbccc.
.bcbbcbbcbbcbc..`), A(`
................
.....abbbbc.....
...aabbbbbbbc...
..aabbabbbbbbc..
.aabbabbbbbbbbc.
.abbabbbbabbbbb.
aabbbabbbbabbcb.
abbbbabbbcbbsbs.
abbbabbbcbsssds.
abbbabbbcssssid.
abbbbabbcsssxds.
.bbbbbbbcssssst.
.bcbbcbcctsstu..`)]
  };
  const BODY = {
    /* 후드티: 어깨 위로 접힌 후드, 끈 둘, 앞주머니 */
    hoodie: [[
'..lkkllllmmm..',
'.kllmmmmmmlmn.',
'.mkllimilmmmn.',
'...klilillmm..',
'...klilillmm..',
'...klllllmmm..',
'...kmmmmmmnm..',
'...klmlllmnm..',
'...kmlllllmn..',
'...mmmmmmnnn..'], [
'..kkllllllmm..',
'..klllllllmm..',
'..kmlllllmmn..',
'...mmlllmmnm..',
'...kmmmmmnmm..',
'...kllllllmm..',
'...klllllmmm..',
'...kllllllmm..',
'...klllllmmm..',
'...mmmmmmnnn..'], [
'.kkllllmm...',
'.klllmmlmm..',
'.mmmmmlilm..',
'...klllilm..',
'...kllllmm..',
'...kllllmm..',
'...klmmmmm..',
'...klmllmm..',
'...klmllmm..',
'...mmmmnnn..']],
    /* 교복: 흰 셔츠, 넥타이, 단추 두 개 재킷 */
    blazer: [[
'..kiiiijjmmm..',
'..kliiyjjlmm..',
'..kkliyijlmm..',
'...klizjllm...',
'...kllyllmm...',
'...kllzlmmmm..',
'...klllylmmm..',
'...kyllllymm..',
'...klllylmmm..',
'...mmmmmmnnn..'], [
'..kiijjjjmmm..',
'..kkllllllmm..',
'..klllllllmm..',
'...kllllllmm..',
'...klllmllmm..',
'...klllmllmm..',
'...klllmllmm..',
'...klllmllmm..',
'...klllmllmm..',
'...mmmmmmnnn..'], [
'..kkiijjm...',
'..klliyjm...',
'...klliym...',
'...klllzm...',
'...kllllm...',
'...klllmm...',
'...kllyym...',
'...klllmm...',
'...kllllmm..',
'...mmmmnnn..']],
    /* 편의점 조끼: 셔츠 위에 두 색 조끼와 이름표 */
    vest: [[
'..kiiiijjmmm..',
'.iklliijllmj..',
'.iklllmllmmj..',
'...yyyyzzzz...',
'...klllmlmm...',
'...kliimlmmm..',
'...klllmlmmm..',
'...kmmlmmmnm..',
'...klllmlmmm..',
'...mmmmmmnnn..'], [
'..kiijjjjmmm..',
'.ikllllllmmj..',
'.ikllllllmmj..',
'...yyyyzzzz...',
'...kllllllmm..',
'...kllllllmm..',
'...kllllllmm..',
'...kllllllmm..',
'...kllllllmm..',
'...mmmmmmnnn..'], [
'..kkiijjm...',
'..klliijm...',
'...klllmm...',
'...yyyzzz...',
'...klllmm...',
'...klllim...',
'...klllmm...',
'...kmmmmm...',
'...kllllmm..',
'...mmmmnnn..']]
  };
  /* 치마: 윗옷의 아래 세 줄을 체크무늬 치마로 바꾼다 */
  const skirt = b => b.map((t, i) => t.slice(0, 7).concat(i < 2 ? ['...efeffgfg...', '..eefeffgfgg..', '..ffgfggfggh..'] : ['...eefffg...', '..eefeffgg..', '..ffgffggh..']));
  const DK = { e: 'h', f: 'h', g: 'h', h: 'h', o: 'w', r: 'w', w: 'w', v: 'v', x: 'd', i: 'j', j: 'h', y: 'z', z: 'h' }, LT = { ...DK, e: 'g', f: 'g', o: 'r' };
  const wear = (id, name, role, head, body, c, o = {}) => {
    const b = o.skirt ? skirt(BODY[body]) : BODY[body], hd = o.glass ? HEAD[head].map((h, i) => i === 1 ? h : h.map((r, j) => i === 0 ? j === 9 ? '.cvidvssvidvcc.' : j === 10 ? '.ttvvsssvvttuc.' : r : j === 9 ? '.cbbbcvvvsvidv.' : j === 10 ? '..cbbcuttssvv..' : r)) : HEAD[head];
    defChar(id, name, role, 'hero', hd, { ...c, lea: ['#000', '#000'] }, { drop: NOGEAR, parts: { ...limb(o.skirt, body !== 'hoodie'), torsoF: b[0], torsoB: b[1], torsoS: b[2] }, dark: DK, lit: LT, j: c.shirt ? c.shirt[1] : '#b9c4d6' });
    const P = CHARS[id].pal; P.i = c.shirt ? c.shirt[0] : '#fbfbf6'; 'efgh'.split('').forEach((k, i) => { P[k] = c.pants[i]; }); 'orw'.split('').forEach((k, i) => { P[k] = (c.shoes || ['#ffffff', '#c9d0de', '#565a7c'])[i]; }); P.v = '#22264a'; P.x = c.eye || '#4a5f8c';
  };
  const INK = ['#6c7196', '#43466b', '#2b2c4b', '#191a30'], BROWN = ['#b98a66', '#80553f', '#573640', '#33202f'], DENIM = ['#8fb0d8', '#5b7cb0', '#3d5688', '#26325c'], NAVY = ['#7288bd', '#465a92', '#2f3e6d', '#1b2446'], GRAY = ['#c6cad6', '#9196aa', '#646a84', '#3b3f5a'], BLACK2 = ['#747891', '#484b64', '#2f3149', '#1b1c30'], PLAID = ['#e39a8c', '#a8485a', '#5f2f4c', '#2f1c36'], LEA = ['#a5745a', '#6d463f', '#3c2533'];
  wear('hoodie', 'Jiho', 'Hoodie, short hair', 'short', 'hoodie', { hair: INK, cloth: ['#f6c56a', '#dd9440', '#a8623f', '#5f3440'], trim: ['#fff', '#ccc'], pants: DENIM });
  wear('hoodie_f', 'Yuna', 'Hoodie, bob', 'bob', 'hoodie', { hair: BROWN, cloth: ['#c9e4e0', '#8fc0c4', '#5f8ea4', '#37527a'], trim: ['#fff', '#ccc'], skin: 'pale', pants: BLACK2, eye: '#7a4f4c' });
  wear('uniform', 'Siwoo', 'School uniform, short hair', 'short', 'blazer', { hair: BROWN, cloth: NAVY, trim: ['#e0616a', '#a23a52'], pants: GRAY, shoes: LEA, eye: '#6a4a3c' });
  wear('uniform_f', 'Arin', 'School uniform, bob', 'bob', 'blazer', { hair: INK, cloth: NAVY, trim: ['#e0616a', '#a23a52'], skin: 'pale', pants: PLAID, shoes: LEA }, { skirt: 1 });
  wear('suit', 'Dohyeon', 'Suit, short hair', 'short', 'blazer', { hair: INK, cloth: BLACK2, trim: ['#6aa0d8', '#3d68a8'], pants: BLACK2, shoes: LEA });
  wear('suit_f', 'Jimin', 'Suit, bob', 'bob', 'blazer', { hair: INK, cloth: ['#a9adc4', '#767b98', '#505576', '#2e3152'], trim: ['#fbfbf6', '#b9c4d6'], skin: 'pale', pants: ['#a9adc4', '#767b98', '#505576', '#2e3152'], shoes: ['#6a6480', '#3b3a58', '#22203a'], eye: '#6a4a5c' });
  wear('clerk', 'Hyeon', 'Store clerk', 'short', 'vest', { hair: BROWN, cloth: ['#7fd0a4', '#3fa07c', '#2a6f66', '#1d4450'], trim: ['#fff3d6', '#f0a860'], pants: BLACK2, eye: '#6a4a3c' });
  wear('office_worker', 'Mr. Bae', 'Office worker', 'short', 'blazer', { hair: ['#b9bccb', '#868aa0', '#5d6079', '#363850'], cloth: ['#b79a84', '#86695c', '#5c4650', '#34283a'], trim: ['#d9b45a', '#a07a40'], skin: 'tan', pants: ['#8a8598', '#5f5a72', '#403c56', '#262338'], shoes: LEA }, { glass: 1 });
}
