/* 눈떠보니 중세 RPG 주인공
   Dot RPG Kit으로 만든 한 편짜리 게임. 위에서부터: 도우미 → 새로 그린 그림 → 맵 → 장면 → 이야기
   진행은 깃발 ph 하나로 본다: 1 밀린 퀘스트, 2 다리로, 3 성문 열림, 4 되감긴 뒤, 5 수정 옮기기, 6 옥좌에 모임, 7 저장 지키기, 8 마지막 물음, 9 첫 번째 밤, 10 아침, 11 끝난 뒤 */
window.STORY = K => {
  const TITLE = '눈떠보니 중세 RPG 주인공', AGAIN = '눈떠보니 또 중세 RPG 주인공';

  /* ───── 도우미 ───── */
  const ph = g => g.flag('ph') || 0, go = (g, n) => g.set('ph', n), at = (...n) => g => n.includes(ph(g)), from = (a, b = 99) => g => ph(g) >= a && ph(g) <= b;
  const WHO = { 임시: 'hero', 모래: 'mo', 마왕: 'king', 여울: 'yeo', 강철: 'kang', 은호: 'eun', 도윤: 'do', 한울: 'han', 보리: 'bori', 단우: 'danu', 이웃: 'v2', 손님: '손님', 골렘: '골렘', 해골: '해골 병사', 해골2: '해골 병사', 광부: 'miner', 다들: '마을 사람들', 비룡: '하얀 비룡' };
  /* 대본을 그대로 읽는다. "이름: 대사"는 그 사람의 말, 나머지는 해설. 같은 사람이 이어 말하면 한 창에서 넘긴다 */
  const play = async (g, text) => {
    let who, page = []; const flush = async () => { if (page.length) await g.say(who, page); page = []; };
    for (const raw of text.split('\n')) {
      const s = raw.trim(); if (!s) continue; const m = /^([^\s:「"]+): (.+)$/.exec(s), w = m && WHO[m[1]] ? WHO[m[1]] : null;
      if (w !== who) { await flush(); who = w; } page.push(w ? m[2] : s);
    }
    await flush();
  };
  const ask = (g, who, text, list) => g.ask(text, list, WHO[who]);
  const HOUR = g => ph(g) >= 10 ? 8.2 : ph(g) === 9 ? 22 : 18;                          // 이 마을의 해는 이야기만 움직일 수 있다
  const looks = g => { const p = ph(g), f = g.flag('fallen'); LIVE.stand(p === 5 || (p < 2 || p === 4) && f ? 'roof' : p < 2 || p === 4 ? 'full' : 'line'); LIVE.quilt(p < 2 && f && !g.flag('met') ? 'on' : 'none'); LIVE.golem_up('on'); LIVE.player('on'); };
  let here = null;
  const enter = more => async g => { here = g.hero; looks(g); g.flow(false); g.hour(HOUR(g)); if (ph(g) >= 10) g.weather('petal'); if (more) await more(g); };
  /* 쓰러지면 돌아올 곳: 그 맵에 들어온 자리에서 시작하고, 수정에서 쉬면 거기로 바뀐다 */
  const camp = (map, spot) => g => { if ((g.flag('home') || [])[0] !== map) g.set('home', [map, spot]); };
  const keep = g => K.SAVE.write('auto', true);                                         // 긴 장면 사이의 자동 저장
  /* 화면 위의 할 일은 마지막에 바뀐 퀘스트가 나온다. 큰 줄기를 늘 맨 뒤로 보낸다 */
  const goal = (g, step) => { const Q = g.state.quests, q = Q.main; delete Q.main; if (q) Q.main = q; g.quest('main', step); };
  const nameOf = g => ph(g) >= 4 ? g.flag('nm2') || (ph(g) >= 9 ? g.flag('nm') || '아침' : '마을 사람 2') : g.flag('nm') || '마을 사람 2';
  const back = async (g, dx, dy, text) => { await play(g, text); await g.move('hero', [dx, dy], { by: 1, speed: 3 }); };
  /* 싸움 동안에는 조작이 풀린다. 그사이 같은 장면이 또 시작되지 않게 표시해 둔다 */
  let fighting = false; const fight = async (g, list, o) => { fighting = true; try { await g.battle(list, o); } finally { fighting = false; } }, calm = f => g => !fighting && f(g);
  const refresh = g => g.warp(g.map, [g.hero.x / 16, g.hero.y / 16], ['down', 'up', 'right', 'left'][g.hero.row]);      // 바뀐 이야기에 맞춰 사람과 물건을 다시 세운다
  const door = (rect, to, spot, face) => ({ rect, to, at: spot, face });

  /* ───── 키트에 없어서 새로 그린 그림 ───── */
  const blank = (w, h) => { if (window.OffscreenCanvas) return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const brush = x => (col, a, b, m = 1, n = 1) => { x.fillStyle = col; x.fillRect(a, b, m, n); };
  const paint = (w, h, fn) => () => { const c = blank(w, h); fn(brush(c.getContext('2d'))); return c; };
  const sheet = (r, x, y, w, h, a, b, d) => { r(d, x - 1, y - 1, w + 2, h + 2); r(a, x, y, w, h); for (let i = 3; i < w - 1; i += 6) r(b, x + i, y + 2, 1, h - 3); r(b, x, y + h - 2, w, 1); r('#fffdf0', x, y, w, 1); };
  const line = (r, full) => {
    for (const x of [6, 82]) { r('#33203a', x - 1, 15, 5, 49); r('#7a4848', x, 16, 3, 47); r('#cc9560', x, 16, 1, 47); r('#533043', x - 2, 61, 7, 3); }
    for (let i = 0; i <= 74; i++) r('#6b4a55', 9 + i, 25 + Math.round(5 * Math.sin(i / 74 * Math.PI)), 1, 1);
    if (full) { sheet(r, 12, 28, 15, 17, '#f0dfc4', '#d3b9a9', '#533043'); sheet(r, 65, 28, 14, 15, '#9cc3d0', '#6b9ab4', '#2d4173'); for (const x of [14, 24, 67, 76]) r('#cb654f', x, 26, 1, 4); }
  };
  const roof = r => { for (let i = 0; i < 12; i++) { const w = 26 + i * 2; r(i === 11 ? '#33203a' : i % 4 === 3 ? '#7a4848' : i < 2 ? '#eac286' : '#cc9560', 46 - w / 2, 2 + i, w, 1); if (i < 11) { r('#33203a', 45 - w / 2, 2 + i, 1, 1); r('#33203a', 46 + w / 2, 2 + i, 1, 1); } } r('#33203a', 33, 1, 26, 1); for (const x of [25, 65]) { r('#33203a', x, 14, 4, 50); r('#a56a4e', x + 1, 14, 2, 49); } };
  const quilt = r => { sheet(r, 32, 46, 28, 12, '#f4a08a', '#cb654f', '#702d49'); r('#fff3d8', 34, 49, 3, 3); r('#fff3d8', 42, 52, 3, 3); r('#fff3d8', 50, 49, 3, 3); r('#fff3d8', 55, 53, 3, 3); };
  const O = (id, name, w, h, fn, o = {}) => K.defObj(id, 'Story', name, paint(w, h, fn), o);
  /* 이야기 도중에 모습이 바뀌는 것들: 같은 종이에 다시 그린다. LIVE.stand('roof')처럼 부른다 */
  const LIVE = {}, L = (id, name, w, h, looks, o) => {
    let c = null, now = Object.keys(looks)[0]; const draw = () => { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); if (looks[now]) looks[now](brush(x), x); };
    LIVE[id] = look => { now = look; if (c) draw(); }; K.defObj(id, 'Story', name, () => { c = blank(w, h); draw(); return c; }, { sh: 0, ...o });
  };
  L('stand', '빨래와 지붕', 92, 66, { full: r => { roof(r); line(r, 1); quilt(r); }, roof: r => { roof(r); line(r, 1); }, line: r => line(r, 1) });
  L('quilt', '이불', 26, 14, { none: null, on: r => { r('#702d49', 1, 3, 24, 11); r('#f4a08a', 2, 4, 22, 8); r('#ffc2a8', 3, 4, 12, 2); r('#cb654f', 2, 10, 22, 2); r('#cb654f', 13, 4, 1, 7); r('#fff3d8', 5, 7, 3, 3); r('#fff3d8', 17, 6, 3, 3); } });
  const pole = r => { r('#33203a', 2, 1, 9, 35); r('#a56a4e', 3, 2, 7, 33); r('#cc9560', 3, 2, 2, 33); r('#7a4848', 8, 2, 2, 33); r('#533043', 1, 34, 11, 3); r('#33203a', 3, 23, 7, 3); r('#1a1428', 3, 24, 7, 1); };
  O('marks', '키 눈금', 13, 38, pole, { solid: [8, 5] }); O('marks2', '키 눈금', 13, 38, r => { pole(r); r('#fff3d8', 3, 19, 7, 1); }, { solid: [8, 5] });
  O('mushbed', '버섯밭', 34, 20, r => { [[4, 9], [13, 6], [23, 10], [9, 14], [19, 15], [28, 5]].forEach(([x, y], i) => { r('#451d3c', x - 4, y - 4, 9, 6); r(i % 2 ? '#cb654f' : '#e89560', x - 3, y - 3, 7, 4); r('#ffc985', x - 2, y - 3, 2, 1); r('#fff3d8', x + 1, y - 2, 1, 1); r('#7d6786', x - 2, y + 1, 5, 4); r('#efdcbd', x - 1, y + 1, 3, 3); }); }, { sh: 0 });
  O('basket', '바구니', 20, 18, r => { for (let i = 0; i < 9; i++) r('#33203a', 5 + i, 1 + Math.abs(4 - i) / 2, 1, 2); r('#33203a', 1, 6, 18, 12); r('#cc9560', 2, 7, 16, 10); for (let y = 8; y < 17; y += 3) for (let x = 2 + (y % 2); x < 17; x += 4) r('#7a4848', x, y, 2, 1); r('#eac286', 2, 7, 16, 1); }, { solid: [14, 7] });
  O('cards', '카드놀이 탁자', 40, 28, r => { r('#33203a', 2, 6, 36, 14); r('#33203a', 6, 3, 28, 20); r('#7a4848', 3, 8, 34, 10); r('#cc9560', 7, 4, 26, 14); r('#a56a4e', 4, 8, 32, 8); r('#33203a', 17, 22, 6, 6); [[9, 7], [15, 5], [22, 9], [28, 6], [18, 12]].forEach(([x, y], i) => { r('#33203a', x - 1, y - 1, 6, 7); r('#fff3d8', x, y, 4, 5); r(i % 2 ? '#a1434c' : '#2f3f73', x + 1, y + 1, 2, 2); }); }, { solid: [30, 10] });
  O('teatable', '찻상', 40, 30, (r, x) => { r('#33203a', 3, 9, 34, 11); r('#33203a', 7, 6, 26, 17); r('#cc9560', 8, 7, 24, 12); r('#a56a4e', 4, 10, 32, 8); r('#33203a', 17, 22, 6, 7); for (const a of [11, 24]) { r('#4a5078', a - 1, 8, 7, 6); r('#ffffff', a, 9, 5, 4); r('#b87b44', a + 1, 9, 3, 1); r('#ffffff', a + 1, 4, 1, 2); r('#d3dbe2', a + 3, 2, 1, 3); } }, { solid: [28, 10] });
  O('cushion', '방석', 24, 12, r => { r('#451d3c', 1, 2, 22, 9); r('#a1434c', 2, 3, 20, 7); r('#e89560', 3, 3, 15, 2); r('#ffe08a', 1, 2, 2, 2); r('#ffe08a', 21, 2, 2, 2); r('#ffe08a', 1, 9, 2, 2); r('#ffe08a', 21, 9, 2, 2); }, { flat: 1, sh: 0 });
  O('throne', '옥좌', 34, 48, r => { r('#1b1932', 4, 2, 26, 45); r('#7f2c4b', 7, 7, 20, 26); r('#bf4550', 9, 9, 16, 22); r('#ffe08a', 4, 2, 26, 3); r('#d99b48', 4, 2, 3, 40); r('#d99b48', 27, 2, 3, 40); r('#ffe08a', 15, 0, 4, 5); r('#4b4a68', 2, 32, 30, 6); r('#7d7f98', 2, 32, 30, 2); r('#312f4c', 4, 38, 26, 9); }, { solid: [26, 10] });
  [1, 2, 3].forEach(n => O('portrait' + n, '마왕의 초상화', 22, 26, r => {
    r('#33203a', 0, 0, 22, 26); r('#d99b48', 1, 1, 20, 24); r('#ffe08a', 1, 1, 20, 1); r('#2d2548', 3, 3, 16, 20); r('#d3dbe2', 6, 5, 10, 6); r('#94a2bb', 5, 7, 2, 7); r('#94a2bb', 15, 7, 2, 7); r('#ffd9b8', 7, 9, 8, 7); r('#ffffff', 8, 6, 5, 2);
    r('#33203a', 8, 11, 2, n === 2 ? 1 : 2); r('#33203a', 12, 11, 2, n === 2 ? 1 : 2); r('#a1434c', 9 - (n > 1), 14, 4 + (n > 1) * 2); if (n > 1) { r('#a1434c', 8, 13); r('#a1434c', 13, 13); } if (n === 3) r('#ffffff', 9, 14, 4); r('#1b1932', 5, 17, 12, 6); r('#a1434c', 10, 17, 2, 6);
  }, { sh: 0 }));
  O('meal', '아침상', 40, 28, r => { r('#33203a', 2, 6, 36, 14); r('#33203a', 6, 3, 28, 20); r('#cc9560', 7, 4, 26, 14); r('#eac286', 4, 8, 32, 7); r('#33203a', 17, 22, 6, 6); for (const a of [9, 23]) { r('#94a2bb', a - 1, 7, 9, 6); r('#ffffff', a, 7, 7, 5); r('#ffe08a', a + 2, 8, 3, 3); } }, { solid: [22, 8] });
  { const c = K.OBJ.save_crystal; K.defObj('crystal', 'Story', '기억의 수정', c.make, { sh: c.sh, light: c.light }); }      // 옥좌의 방에 옮겨 둔 수정: 싸움에 걸리지 않게 부딪히지 않는다
  /* 골렘과 해골 병사를 물건처럼 세워 두기: 몬스터 그림에서 가만히 선 한 장을 빌린다 */
  const still = {}; const mon = id => { if (still[id]) return still[id]; const all = { ...K.MON }; for (const k in K.MON) if (k !== id) delete K.MON[k]; let s; try { s = { c: K.atlas('monsters').canvas }; } finally { delete K.MON[id]; Object.assign(K.MON, all); } return still[id] = s; };
  const statue = (id, name, type, w, h, o, cut = 0, flip) => K.defObj(id, 'Story', name, () => { const s = mon(type), c = blank(w, h - cut), x = c.getContext('2d'); x.imageSmoothingEnabled = false; if (flip) { x.translate(w, 0); x.scale(-1, 1); } x.drawImage(s.c, 0, 0, w, h, 0, 0, w, h - cut); return c; }, o);
  const pose = (type, w, h) => (r, x) => { x.imageSmoothingEnabled = false; x.drawImage(mon(type).c, 0, 0, w, h, 0, 0, w, h); };
  L('golem_up', '골렘', 64, 64, { on: pose('golem', 64, 64), none: null }, { sh: 1 }); L('player', '카드놀이 하는 해골', 32, 32, { on: pose('skeleton', 32, 32), none: null }, { sh: 1 });
  statue('golem_sit', '앉은 골렘', 'golem', 64, 64, { solid: [36, 12] }, 14);
  statue('bones_a', '해골 병사', 'skeleton', 32, 32, { solid: [10, 6] }); statue('bones_b', '해골 병사', 'skeleton', 32, 32, { solid: [10, 6] }, 0, 1);

  /* ───── 맵 ───── */
  const grid = L => L.grid.map(r => [...r]), text = G => G.map(r => r.join('')), fill = (G, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (G[j] && G[j][i] !== undefined) G[j][i] = c; };
  const near = (o, x, y, d) => Math.hypot(o[1] - x, o[2] - y) < d;

  /* 끝마을: 직접 그림. 길은 마왕성 쪽으로 굽어 오르고, 남쪽은 냇물이 막는다. 마을은 길이 끝나는 마당 둘레에 모여 있다 */
  const village = (() => {
    const W = 32, H = 30, wild = K.autoMap('meadow', W, H, 6), G = grid(wild).map(r => r.map(c => c === '~' || c === 'w' || c === 'p' ? '.' : c));
    fill(G, 3, 3, W - 6, H - 6, '.'); for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) if ((x * 7 + y * 13 + (x * y) % 5) % 11 === 0) G[y][x] = ',';
    const bow = (c, pts, r) => { for (let i = 0; i + 1 < pts.length; i++) { const P = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]]; for (let n = 0; n <= 40; n++) { const t = n / 40, f = k => 0.5 * (2 * P[1][k] + (P[2][k] - P[0][k]) * t + (2 * P[0][k] - 5 * P[1][k] + 4 * P[2][k] - P[3][k]) * t * t + (3 * P[1][k] - P[0][k] - 3 * P[2][k] + P[3][k]) * t * t * t), x = Math.floor(f(0)), y = Math.floor(f(1)); for (let b = -Math.ceil(r); b <= r; b++) for (let a = -Math.ceil(r); a <= r; a++) if (Math.hypot(a, b) <= r + 0.3) fill(G, x + a, y + b, 1, 1, c); } } };
    bow('p', [[16, 0], [16, 3], [20, 6], [18, 9], [16, 12]], 1); bow('p', [[0, 15], [4, 15], [8, 14], [12, 16]], 1); bow('p', [[31, 15], [27, 15], [23, 16], [20, 16]], 1); bow('p', [[14, 19], [12, 21], [9, 22]], 1); bow('d', [[19, 19], [22, 21], [25, 22]], 1);
    for (let y = 10; y < 22; y++) for (let x = 9; x < 25; x++) { const an = Math.atan2(y + 0.5 - 16, x + 0.5 - 16.5); if (Math.hypot((x + 0.5 - 16.5) / 6.6, (y + 0.5 - 16) / 5) < 1 + Math.sin(an * 3 + 1) * 0.09) G[y][x] = 'p'; if (Math.hypot((x + 0.5 - 16.5) / 3.6, (y + 0.5 - 15.6) / 2.5) < 1) G[y][x] = 't'; }
    fill(G, 0, 13, 3, 5, 'p'); fill(G, W - 3, 13, 3, 5, 'p'); fill(G, 15, 0, 3, 3, 'p'); fill(G, 5, 11, 4, 3, 'p'); fill(G, 26, 23, 4, 4, 'f'); bow('~', [[0, 25], [4, 26], [9, 25], [12, 27], [13, 30]], 1.2);
    const edge = wild.objects.filter(o => (o[1] < 2.6 || o[1] > W - 2.6 || o[2] < 3.4 || o[2] > H - 1.6) && Math.abs(o[1] - 16.5) > 3 && Math.abs(o[2] - 15.5) > 3.4 && /tree|bush|blossom|pine/.test(o[0]) && G[Math.min(H - 1, o[2] | 0)][Math.min(W - 1, o[1] | 0)] !== '~');
    return { size: [W, H], base: '.', grid: text(G), music: 'town', entry: [16.5, 27], exit: [16.5, 1], objects: [...edge,
      ['inn', 6.8, 11.4], ['smithy', 25.8, 11.4], ['townhouse_red', 6.4, 21.4], ['longhouse', 25.8, 21.2], ['chapel', 10.6, 8.2], ['fountain', 14.8, 9.6],
      ['lamp', 11, 11.8], ['lamp', 22.4, 12.4], ['lamp', 11, 20.2], ['lamp', 22, 19.6], ['lamp', 13.9, 4.6], ['lamp', 22.6, 6.6], ['noticeboard', 20.6, 11.9], ['bench', 12.2, 19.6], ['bench', 20.8, 19.6],
      ['anvil', 23.2, 13], ['barrel', 28.6, 12], ['crate', 22.4, 11], ['stall_red', 10.8, 21.4], ['crate_apple', 12.8, 21.6], ['mailbox', 20.4, 22.2], ['well', 4.6, 17.9], ['haystack', 28.4, 17.8],
      ['flowers', 13.6, 12.2], ['flowers', 20, 13], ['flowers', 14, 22.4], ['flowers', 22.6, 24.6], ['reeds', 3, 24.6], ['reeds', 10.6, 24.6], ['lily', 7, 25.8], ['bush_autumn', 17.4, 24], ['tree_autumn3', 28.4, 7.2], ['tree_autumn4', 20.6, 27.4], ['tree_autumn1', 23.6, 27.8], ['blossom1', 15.4, 27.8], ['blossom2', 23.6, 5.4],
      ...[26.6, 27.6, 28.6, 29.4].flatMap((x, i) => [['crop' + (i % 3 + 1), x, 24.4], ['crop' + ((i + 1) % 3 + 1), x, 26]])] };
  })();

  /* 여관: 집 테마를 바탕으로 솥과 식탁을 놓은 식당 */
  const inn = (() => { const m = K.autoMap('house', 14, 13, 1), G = grid(m); return { ...m, grid: text(G), objects: [['window_in', 3.2, 1.5], ['window_in', 10.8, 1.5], ['painting', 8.9, 1.4], ['fireplace', 7, 2.4], ['cauldron', 7, 4.2], ['shelf_food', 4.6, 2.6], ['shelf_potion', 9.6, 2.6], ['counter_wood', 11.6, 4.8], ['barrel', 12.6, 3.2], ['barrel', 1.6, 3.2], ['rug_red', 7, 8.6], ['table_round', 3.6, 7.2], ['table_round', 10.6, 7.6], ['table_round', 3.6, 10.6], ['stool', 5, 7.4], ['stool', 9.2, 7.8], ['stool', 5, 10.8], ['plant_pot', 12.6, 11.6], ['plant_pot', 1.5, 11.6]] }; })();

  /* 버섯숲: 가을 숲을 바탕으로 왼쪽에 버섯밭 빈터를 열고, 길 끝은 멧돼지의 자리로 */
  const wood = (() => {
    const m = K.autoMap('autumn', 26, 32, 7), G = grid(m); fill(G, 3, 11, 7, 7, 'u'); fill(G, 7, 16, 8, 3, 'u'); fill(G, 4, 12, 5, 4, '"'); fill(G, 9, 17, 5, 1, 'd');
    const out = m.objects.filter(o => !(o[1] > 2.6 && o[1] < 10.6 && o[2] > 10.6 && o[2] < 18.8) && !near(o, 11.4, 16.6, 2) && !near(o, 14, 2.8, 2.6) && !near(o, m.entry[0], 30, 3));
    return { ...m, grid: text(G), objects: [...out, ['shroom_red', 3.8, 12.4], ['shroom_red', 8.8, 11.9], ['shroom_blue', 3.6, 16.4], ['mushbed', 5.4, 13.6], ['mushbed', 7.6, 14.6], ['mushbed', 5.4, 15.6], ['stump', 13, 19.4], ['lamp', 15.8, 29]] };
  })();

  /* 폐광: 동굴을 바탕으로 수레 길, 발판, 쇠창살 문, 지름길을 만든 곳 */
  const mine = (() => {
    const m = K.autoMap('cave', 26, 28, 4), G = grid(m); fill(G, 13, 5, 7, 4, 'e'); for (let y = 8; y < 27; y++) G[y][14] = 'k'; for (let x = 14; x < 18; x++) G[8][x] = 'k'; for (const y of [2, 3]) { G[y][15] = '#'; G[y][16] = '#'; G[y][19] = '#'; } fill(G, 17, 0, 2, 9, 'k');
    const out = m.objects.filter(o => !near(o, 17.5, 5, 3.4) && !near(o, 14.5, 12, 1.8) && !near(o, 14.5, 20.6, 2.6) && !near(o, 20, 6.8, 1.8) && !near(o, 12, 19.4, 1.8) && !near(o, 14, 25, 2.6) && !near(o, 8, 7, 1.5));
    return { ...m, grid: text(G), entry: [14.5, 26.4], objects: [...out, ['cart', 11.8, 21.4], ['post', 13, 23.6], ['post', 16.2, 23.6], ['torch', 7.4, 4.5], ['crate', 17.6, 19], ['crate', 18.6, 19.5], ['barrel', 6, 15.4], ['cart', 11.6, 15.8], ['rock1', 15.9, 11.4], ['brazier', 14.2, 7], ['brazier', 20.4, 7.4], ['bones', 8, 7.2], ['plate', 17.6, 6.2]] };
  })();

  /* 현대: 정우의 원룸과, 본가에 남아 있던 고3 때 방. 게임기는 본가의 옛 텔레비전 앞에 있다 */
  const flat = K.autoMap('room', 0, 0, 3), oldroom = (() => { const m = K.autoMap('room', 0, 0, 5, { era: 'past', hour: 'day' }), tv = m.objects.find(o => o[0] === 'tv_old'), d = tv[1] < m.size[0] / 2 ? 1 : -1, con = [tv[1] + d * 2.3, tv[2] + 0.2]; return { ...m, objects: [...m.objects, ['game_console', con[0], con[1]]], console: con }; })();

  /* 옛 광산길: 마을과 폐광 사이. 서쪽에서 들어와 북쪽의 폐광으로 올라간다 */
  const oldroad = K.autoRoad('autumn', 0, 0, 5, { from: 'west', to: 'north', stops: ['cart', 'camp'] });

  /* 노을 다리: 직접 그림. 마흔 걸음짜리 다리와 나란한 정문, 옆문 */
  const bridge = (() => {
    const W = 24, H = 28, G = []; for (let y = 0; y < H; y++) { let r = ''; for (let x = 0; x < W; x++) r += y < 6 ? (x > 5 && x < 18 && y > 2 ? 'k' : 'C') : y < 19 ? (x > 10 && x < 14 ? 'x' : '~') : x > 10 && x < 14 ? 'd' : (x * 5 + y * 3) % 7 ? '"' : 'u'; G.push(r); }
    return { size: [W, H], base: '"', grid: G, music: 'field', entry: [12.5, 26], exit: [12.5, 5], objects: [['flag_red', 10.3, 3.9], ['flag_red', 14.7, 3.9], ['brazier', 7.6, 5.4], ['brazier', 13.9, 5.7], ['pot_blue', 8.8, 4.2], ['barrel', 6.8, 4], ['lamp', 10.2, 20.2], ['lamp', 14.8, 20.2], ['tree_autumn1', 4.4, 22], ['tree_autumn3', 19.4, 22.6], ['tree_autumn2', 4, 26.6], ['tree_autumn4', 20, 26.8], ['bench', 7.8, 22.6], ['reeds', 9.4, 19.8], ['reeds', 16.2, 19.9], ['bush_autumn', 16.8, 25], ['tree_autumn3', 1.2, 24.4], ['tree_autumn1', 22.8, 24.6], ['pine1', 1.4, 20.8], ['pine2', 22.6, 21], ['flowers', 8, 25.4]] };
  })();

  /* 마왕성 회랑: 성을 바탕으로 방마다 쓰임을 정했다. 들머리는 카드놀이, 왼쪽은 숙소, 오른쪽은 식당, 위는 큰 홀 */
  const hall = (() => {
    const m = K.autoMap('castle', 26, 30, 3), G = grid(m); fill(G, 6, 9, 9, 6, 'M'); fill(G, 9, 8, 3, 7, 'r'); fill(G, 13, 26, 1, 3, 'r');
    return { ...m, grid: text(G), objects: [['pillar', 7.4, 11], ['pillar', 13.6, 11], ['pillar', 7.4, 14.6], ['pillar', 13.6, 14.6], ['portrait1', 8.6, 7.6], ['portrait3', 12.4, 7.6], ['flag_red', 7, 7.9], ['flag_red', 13.6, 7.9], ['torch', 15.6, 21.8], ['bed_red', 4.1, 21.4], ['bed_blue', 6, 21.4], ['weapon_rack', 4.4, 24.6], ['pot_red', 7.4, 20.3],
      ['shelf_food', 20.3, 22.2], ['stove', 22.8, 22.4], ['table', 21.4, 24.4], ['chair', 19.8, 24.6], ['chair', 23.1, 24.6], ['torch', 18.2, 5.9], ['stairs_up', 19.5, 6.6], ['pot_blue', 17.6, 9.6], ['pot_blue', 21.4, 9.6]] };
  })();

  /* 옥좌의 방: 직접 그림 */
  const throne = (() => {
    const W = 20, H = 22, G = []; for (let y = 0; y < H; y++) { let r = ''; for (let x = 0; x < W; x++) r += y < 1 || x < 1 || x > W - 2 ? ' ' : y < 4 || x < 2 || x > W - 3 ? 'C' : y > H - 2 && (x < 9 || x > 10) ? 'C' : x > 8 && x < 11 ? 'r' : y < 7 && x > 5 && x < 14 ? 'r' : 'M'; G.push(r); }
    return { size: [W, H], base: 'M', grid: G, light: 'indoor', music: 'castle', entry: [10, 20.4], exit: [10, 5], objects: [['throne', 10, 5.4], ['pillar', 4.6, 8], ['pillar', 15.4, 8], ['pillar', 4.6, 14.6], ['pillar', 15.4, 14.6], ['flag_red', 7.4, 4.3], ['flag_red', 12.6, 4.3], ['brazier', 5.4, 5.4], ['brazier', 14.6, 5.4], ['window_in', 4, 2.6], ['window_in', 16, 2.6], ['bookshelf', 3.4, 4.9]] };
  })();

  /* ───── 장면 ───── */
  const flash = async (g, col = '#fff8e8') => { g.sound('warp'); await g.fade(true, 0.12, col); await g.fade(false, 0.3, col); };
  const SPOT = { hero: [16.5, 16], stand: [16.5, 16.15] };

  const opening = async g => {                                                          // 0-1, 1-1
    g.state.name = '정우'; g.flow(false); g.hour(23); await g.fade(true, 0.01); await g.camera(flat.places.window, 0.05); await g.fade(false, 1.2);
    await g.camera('hero', 1.8); await g.say(null, '밤 열한 시. 이제야 집이다.'); g.sound('buzz'); await g.emote('hero', '!'); g.sound('buzz');
    await g.say('엄마', '네 방 치우다가 고3 때 하던 게임기 나왔다. 버린다?'); await g.say('hero', '어, 잠깐만. 이따 전화할게.');
    await g.camera(null, 0.1); g.fx('sparkle', flat.places.bed); g.toast('씻는 건 내일. 침대로 가자');
  };

  /* 침대에 눕는 순간 마을로 넘어간다 */
  const asleep = async g => {
    await play(g, '씻지도 않고 누웠다. 전화는 이따가. 잠깐만 눈 붙이고.');
    go(g, 1); g.state.name = '임시'; g.state.skills = ['wind']; g.state.skill = 'wind';
    await g.cross('sleep', 'village', SPOT.hero, 'down', { during: async g => { g.music(null); await g.say(null, '이따는 오지 않았다.'); await g.title(TITLE); g.music('town'); } }); await g.wait(0.5);
    await play(g, `
      임시: 눈이 부시다. 창문을 열어 놓고 잤나.
      임시: …왜 서 있지.
      임시: 왜 내 팔에 이불 빨래가 걸려 있지.
      발밑에 팻말이 있다. 「용사. 작동 안 함. 만지지 마시오. (빨래는 됨)」`);
    await g.move('mo', [17.4, 16.2], { speed: 2.4, face: 'left' }); g.sound('splash'); g.fx('water', 'hero');
    await play(g, `
      모래: 오늘도 먼지가 많네요. 고개 좀요. 아, 못 하시지.
      임시: 저기.
      모래: 네, 저기도 닦을 거예요.
      임시: 아니, 저기요.`);
    g.sound('rock'); g.jump('mo'); await g.emote('mo', '!');
    await play(g, '모래: 작동한다.\n모래: 촌장님! 용사가 작동해요!');
    await g.move('mo', [16.6, 20.6], { speed: 6 }); g.remove('mo');
    g.set('fallen'); LIVE.stand('roof'); LIVE.quilt('on'); g.sound('step'); g.squash('hero');
    await play(g, `
      이불이 바닥으로 흘러내렸다.
      임시: 저 집, 저 우물, 저 분수. 여기 안다.
      임시: 고3 때 하던 게임이다. 마왕 바로 앞에 있는 마지막 마을.
      임시: 그럼 내 이름이….
      머리 위에 이름표가 떠 있다. 「임시」
      임시: 대충 지어 놓고 나중에 바꾸려던 거.`);
    goal(g, 1);
  };

  const crowd = async g => {                                                            // 1-2
    g.set('met'); LIVE.quilt('none'); await play(g, '이불을 개다가 빨랫줄 받침대를 뽑아 들었다. 아쉬운 대로 무기다.'); await g.give('pole'); g.state.equip.weapon = 'pole';
    const who = [['yeo', 'yeo', [13.6, 17.2]], ['kang', 'kang', [19.6, 17]], ['eun', 'eun', [18.6, 18.8]], ['mo', 'mo', [15, 18.6]]]; for (const [id, sprite, p] of who) g.spawn({ id, sprite, at: [p[0], p[1] + 3], face: 'up' });
    await Promise.all([...who.map(([id, , p]) => g.move(id, p, { speed: 3, face: 'up' })), g.move('han', [16.6, 18.4], { speed: 2.4, face: 'up' })]); g.face('hero', 'down');
    await play(g, `
      마을 사람들이 모여들었다. 만세를 부르는 사람은 없다. 다들 팔짱을 끼고 있다.
      한울: 촌장 한울입니다. 기억하십니까.
      임시: 아, 예. 그, 마왕 잡으러 가라고 하신 분.
      한울: 예. 제가 여쭈었지요. "마지막 싸움이다. 준비됐나?"
      한울: 용사님께서 뭐라고 하셨는지 아십니까.
      다들: "잠깐만."
      임시: …제가요.
      한울: 그러고 12년입니다.`);
    await g.camera([16.5, 6], 1.4); await play(g, '한울: 그날부터 해가 안 집니다. 12년째 저녁 여섯 시예요.'); await g.camera(null, 0.7);
    await play(g, `
      여울: 저는 12년째 저녁 장사 준비 중이고요.
      강철: 난 12년째 퇴근을 못 했어.
      모래: 저는 열 살이에요. 12년째.
      임시: (수능 끝나고 깨려고 했다. 진짜로.)`);
    const a = await ask(g, '임시', '뭐라고 하지.', ['죄송합니다. 제가 늦었습니다.', '저 용사 아닌데요. 사람 잘못 보셨어요.']); g.set('c1', a);
    if (a === 0) await play(g, '한울: …사과를 하시니 준비한 말이 없어지는군요.\n강철: 난 있는데.');
    else { await g.emote('mo', '...'); await play(g, '모래가 말없이 팻말을 가리킨다. 「용사」라고 적혀 있다.\n임시: 네. 용사 맞습니다.'); }
    await play(g, `
      한울: 성으로 가 주십시오. 마왕만 쓰러뜨리면 해가 질 겁니다.
      임시: 그러면 저도 집에 가겠네요. 좋습니다. 갑시다.
      여울: 그 전에, 맡으신 일부터요.
      임시: 맡은 일이요?`);
    g.quest('soup', 1); await g.wait(0.7); g.quest('sword', 1); await g.wait(0.7); g.quest('letter', 1); await g.wait(0.7);
    await play(g, `
      「버섯 세 개만」 12년 지남. 「맡긴 검 찾아가기」 12년 지남. 「해 지기 전에 전할 편지」 12년 지남.
      임시: …다 "네"라고 했구나, 내가.
      은호: 해 지기 전에 전해 주신다고 하셨습니다.
      임시: 해 지기 전이잖아요. 아직 안 졌네.`);
    await g.emote('eun', '...', 1.6); await play(g, '임시: 죄송합니다.'); await g.give('letter');
    await Promise.all([g.move('yeo', [8, 14.4], { speed: 4 }), g.move('kang', [25.6, 13], { speed: 4 }), g.move('eun', [16.6, 24], { speed: 4 }), g.move('han', [13.2, 18.8], { speed: 3, face: 'right' })]);
    await refresh(g); goal(g, 2);
    await play(g, '임시: 분명 레벨 47이었는데.\n임시: 12년 서 있으면 근육도 빠지는구나.\n임시: 기술은… 돌개바람 하나 남았네.');
  };

  const bothDone = async g => { if (g.quest('soup') === 99 && g.quest('sword') === 99) goal(g, 4); else goal(g, 3); };

  const roofTalk = async g => {                                                         // 1-9
    g.sound('rock'); LIVE.stand('line'); await g.wait(0.4);
    await play(g, `
      모래가 광장의 작은 지붕을 떼고 있다.
      모래: 이제 필요 없잖아요. 용사님 작동하니까.
      임시: 이거 네가 만든 거야?
      모래: 세 번째 지붕이에요. 처음 두 개는 못생겨서 부쉈어요.
      임시: 비도 안 온다면서.
      모래: 해가 있잖아요. 12년 동안 얼굴에 해 받으면 큰일 나요.
      모래의 허리에 커다란 모래시계가 있다.
      모래: 이걸로 하루를 세요. 한 번 뒤집으면 하루. 4,380번 뒤집었어요.
      임시: 하루도 안 빼고?`);
    await g.emote('mo', '...');
    await play(g, `
      모래: …한 번요. 한 번 안 뒤집었어요. 그날은 그냥 있어 봤어요.
      모래: 아무도 안 세면 하루가 어떻게 되나 보려고.
      임시: 어떻게 됐는데?
      모래: 아무 일도 없었어요.
      모래: 그게 제일 무서웠어요. 그러니까 사실은 4,381일이에요.
      모래: 아무한테도 말하지 마세요. 저 이거 하나 하거든요, 이 마을에서.
      임시: (열 살이 저런 얼굴을 하면 안 되는데.)
      임시: 금방 끝내고 올게.
      모래: 금방이요.
      임시: …진짜 금방.`);
    go(g, 2); goal(g, 5);
  };

  const boss1 = async g => {                                                            // 1-7
    await g.camera([17.6, 6], 0.8); await play(g, `
      커다란 골렘이 발판 위에 두 발을 모으고 서 있다. 뒤쪽 문 너머로 광석이 보인다.
      골렘: 밟고 있으라고 했다.
      임시: …제가요?
      골렘: 잠깐만 밟고 있으라고 했다.
      임시: 정말 죄송합니다. 이제 내려오셔도….
      골렘: 내려가서 할 말이 있다.`);
    await g.camera(null, 0.3); g.set('shut'); await refresh(g); LIVE.golem_up('none'); g.sound('door'); await g.shake(3, 0.6); await play(g, '골렘이 발판에서 내려오자, 뒤에서 문이 쾅 닫혔다.');
    await fight(g, [['golem', [17.4, 6.4], { hp: 100 }]], { music: 'boss' });
    g.set('golem'); await g.wait(0.8); await g.warp('mine', [15.4, 8.6], 'up'); g.sound('rock'); await g.shake(2, 0.4);
    await play(g, `
      골렘이 털썩 앉았다. 12년 만에 앉은 것이다.
      골렘: 앉으니까 좋다.
      임시: 네. 푹 앉아 계세요.
      골렘: 다음엔 돌을 올려 놔라. 돌은 안 힘들다.
      임시: 골렘도 돌이잖아요.
      골렘: 나는 힘들다.`);
    await g.give('heart'); goal(g, 3);
  };

  const letter = async g => {                                                           // 2-1
    await play(g, `
      도윤: 용사다! 멈춰라! 마왕님께 가려면 나를….
      임시: 편지요.
      도윤: 아, 감사합니다.
      도윤이 편지를 읽는다. 한 줄이다.
      도윤: 뭐라고 썼는지 보실래요?
      「저녁 먹고 가.」`);
    g.face('do', 'down'); g.face('eun', 'left'); await g.emote('do', '...');
    await play(g, `
      도윤이 다리 건너편을 본다. 은호가 딴 데를 본다.
      도윤: 싸우고 나왔거든요. 마왕군이 어때서, 하고요. 그러고 나니까 먼저 말 걸기가 그래서.
      도윤: 매일 손은 흔들었는데. 저는 그게 인사인 줄 알았어요. 오라는 건 줄은 몰랐네.
      편지를 접어 투구 안에 넣는다.
      도윤: 근무 끝나면 갈게요. 해가 져야 끝나지만.`);
    await g.questDone('letter');
    await play(g, `
      도윤: 좋은 거 하나 알려 드릴까요. 옆문 있어요. 정문 바로 오른쪽.
      임시: 그런 걸 알려 줘도 돼요?
      도윤: 12년째 열려 있어요. 다들 정문으로만 와서 말할 기회가 없었어요.`);
    go(g, 3); await refresh(g); g.sound('door'); await g.shake(2, 0.5);
    await play(g, `
      그때 정문이 저절로 열렸다. 웅장한 음악이 흐른다.
      도윤: 아, 오늘은 정문이네요. 다음에 쓰세요.
      임시: 다음은 없어요. 오늘 끝낼 거예요.`);
    goal(g, 7);
  };

  const greet = async g => {                                                            // 2-2
    g.set('greet'); await play(g, '해골 병사들이 카드놀이를 하고 있다. 한 명이 고개를 든다.'); g.sound('page'); await g.emote('hero', '!');
    await play(g, '해골: 왔다! 진짜 왔다! 야, 투구! 내 투구 어디 갔어!\n해골: 침입자님, 죄송한데 문 한 번만 다시 열고 들어와 주시면 안 될까요?');
    const a = await ask(g, '임시', '어떻게 할까.', ['나갔다가 다시 들어온다', '그냥 싸운다']);
    if (a === 0) { await g.move('hero', [13.5, 28.4], { speed: 5 }); await g.fade(true, 0.3); g.sound('door'); await g.wait(0.5); await g.fade(false, 0.3); await g.move('hero', [13.5, 26.4], { speed: 3 }); await play(g, '해골: 누구냐! 여기가 어딘 줄 알고!\n해골: (감사합니다. 이거 꼭 해 보고 싶었어요.)'); }
    else await play(g, '해골: 아, 이러기예요?');
    LIVE.player('none');
    await fight(g, [['skeleton', [10.8, 25]], ['skeleton', [16.2, 26.6]], ['skeleton', [12.4, 24]]]);
    g.set('hall1'); await play(g, '쓰러진 뼈들이 흩어졌다가 금세 다시 맞춰진다.\n해골: 수고하셨습니다!'); await g.warp('hall', [13.5, 25.8], 'up');
  };

  const boss2 = async g => {                                                            // 2-3, 2-4
    await play(g, '마왕이 거울을 보며 입술을 움직이고 있다.\n마왕: 잘 왔다, 용사여. …아니다. 왔는가, 용사여. 이게 낫나.\n임시: 저기요.'); await g.emote('king', '!'); g.face('king', 'down');
    await play(g, '마왕: 왔는가, 용사여! 이 저녁이 너의…. 잠깐만.\n임시: 네?\n마왕: 잠깐만. 시작하기 전에 할 말이 있다.');
    const a = await ask(g, '임시', '뭐라고 하지.', ['…뭔데요?', '저도 그 말 12년 들었거든요. 갑시다.']); g.set('c5', a);
    await play(g, a === 0 ? '마왕: 이 책의 마지막 장을 보면….' : '마왕: 아니, 정말 중요한….'); g.music('boss'); await g.wait(0.9);
    await play(g, a === 0 ? '마왕: …음악이 먼저 나와 버렸군.\n임시: 이거 나오면 못 멈추죠?\n마왕: 못 멈춘다.' : '보스 음악이 흐르기 시작했다.\n마왕: 아.');
    await play(g, '임시: 그리고 두 번째 모습 있죠?\n마왕: …어떻게 알았나.\n임시: 다들 있어요.');
    await g.fx('fire_pillar', 'king'); await flash(g, '#ffb070'); g.hide('king');
    await fight(g, [['dragon', [10, 8.6], { hp: 220 }]], { music: 'boss' });
    await g.wait(1); g.music('sad'); g.place('king', [10, 8], 'down'); g.show('king'); await g.fx('poof', 'king'); g.squash('king', 0.7);
    await play(g, '마왕이 무릎을 꿇은 채 웃는다.\n마왕: 잘 싸웠다.\n마왕: 그러니 다음에는, 차부터 한잔하지.\n임시: 다음이요?');
    g.music('victory'); await play(g, '창밖의 해가 기울기 시작했다. 12년 만이다. 멀리 마을에서 환호가 들린다.'); await g.fade(true, 1.6);
    await g.say(null, ['용사는 마왕을 쓰러뜨렸습니다.', '세상에는 평화가 찾아왔습니다.', '그리고 모두 행복하게 살았습니다.']);
    await g.end('끝'); await g.wait(1.2); await g.say(null, '처음으로 돌아갑니다.'); await rewind(g);
  };

  const rewind = async g => {                                                           // 3-1: 이야기만 되감는다. 레벨, 장비, 물건은 그대로
    const s = g.state, f = s.flags, was = { c1: f.c1, c5: f.c5, nm: f.nm }; for (const k in f) if (!k.startsWith('count:')) delete f[k]; Object.assign(f, was); s.quests = {}; s.opened = {}; for (const i of ['letter', 'ore']) if (g.has(i)) g.take(i, g.count(i));
    go(g, 4); g.heal(); await g.warp('village', SPOT.hero, 'down'); await g.fade(true, 0.01); g.music('town'); await g.title(AGAIN); await g.fade(false, 1.2);
    await play(g, '임시: 눈이 부시다.\n임시: …이불이 걸려 있다.'); await g.move('mo', [17.4, 16.2], { speed: 2.4, face: 'left' }); g.sound('splash'); g.fx('water', 'hero');
    await play(g, '모래: 오늘도 먼지가 많네요. 고개 좀요. 아, 못 하시지.\n임시: 모래야.'); g.sound('rock'); g.jump('mo'); await g.emote('mo', '!');
    await play(g, '모래: 작동한다.\n모래: …제 이름은 어떻게 아세요?'); await g.emote('hero', '...', 1.4);
    g.set('fallen'); LIVE.stand('roof');
    await play(g, `
      처음 보는 사람을 보는 얼굴이다.
      임시: (옛날 게임은 엔딩을 봐도 저장이 안 됐다.)
      임시: (다시 켜면 늘 마왕 앞이었다. 마지막으로 저장한 데.)
      임시: (그게 이런 거였구나. 여기 사람들한테는.)`);
    await g.move('han', [15.2, 17.4], { speed: 3, face: 'up' });
    await play(g, g.flag('c1') === 1 ? '임시: 네. 제가 용사 맞습니다.\n한울: 아직 안 여쭤봤습니다만.' : '임시: 죄송합니다. 12년 늦었습니다.\n한울: …준비한 말이 있었는데요.');
    await play(g, '임시: 근데 장비랑 레벨은 왜 남았지.\n임시: …2회차 특전인가. 게임은 이런 거 설명 안 해 준다.'); g.quest('main', 7); await g.wait(1.2); goal(g, 8);
  };

  const tea = async g => {                                                              // 3-3
    await play(g, `
      작은 탁자에 찻잔이 둘. 김이 난다.
      마왕: 이번엔 책에 적힌 대로 차부터 냈다.
      임시: 기억하세요?
      마왕: 아니. 나도 다 잊는다. 그런데 이건 안 잊더군.
      낡은 책이다. 표지에 「마지막 장」이라고 적혀 있다.
      마왕: 원래는 세 줄이었다. 용사가 이긴다, 평화가 온다, 모두 행복하게 산다.
      마왕: 그런데 그 밑에, 내 글씨가 있다. 나는 쓴 기억이 없는데.
      「용사가 내 말을 끊었다. 엔딩이 나오고, 처음으로 돌아왔다. 다음에는 차부터 낼 것.」`);
    if (g.flag('c5') === 0) await play(g, '한 줄이 더 있다. 「들으려고는 했음. 나쁜 녀석은 아닌 듯.」');
    await play(g, `
      임시: 그럼 제가 이겨도….
      마왕: 이기면 돌아간다. 져도 돌아간다. 가만히 있으면 저녁이고.
      마왕: 자네가 광장에 서 있던 12년 동안 내가 왜 안 갔는지 아나.
      임시: 그러게요. 걸어서 5분인데.
      마왕: 가만히 서 있는 사람을 어떻게 때리나.`);
    g.sound('drink'); await g.wait(0.6); g.music('sad');
    await play(g, `
      마왕: 그리고 끝을 내 봤자 처음이면, 차라리 저녁이 나아. 저녁에는 다들 살아 있으니까.
      마왕: 행복하게 살았다는데, 정작 산 사람이 없어. 한 줄이 끝이야. 다음 날 아침이 없다고.
      임시: …저장을 안 해서 그래요.
      마왕: 뭐?
      임시: 끝나고 나서 저장을 안 하니까, 전에 저장한 데로 돌아가는 거예요.
      임시: 끝난 다음에 저장하면 돼요. 저장하고, 퇴근하면 돼요.
      그런데 저장하는 수정은 마을 광장에 있고, 끝나는 곳은 여기다. 끝나면 숨 몇 번 쉴 사이에 되감긴다.
      임시: 수정을 여기로 들고 오면 안 돼요?`);
    await g.emote('king', '...', 2);
    await play(g, `
      마왕: …그거 들리나?
      임시: 안 들어 보셨어요?
      마왕: 붙박이인 줄 알았지. 12년 동안.
      마왕: 저장하고 나면, 그다음엔 뭐가 오나?
      임시: 다음 날이요. 출근하고, 밀린 거 하고, 또 저녁 되고.
      마왕: 끔찍하군.
      임시: 네. 근데 다들 해요.
      마왕: 가져가라. 내 불이다. 자네한테 한 번은 졌을 테니, 줄 만한가 보지.`);
    await g.fx('fire', 'hero'); g.learn('fire'); g.state.skill = 'fire'; await g.wait(1);
    await play(g, `
      임시: 하나만요. 오늘 안에 해야 돼요. 엄마가 이거 버린대요.
      마왕: …버린다?
      임시: 네. 통째로.
      마왕: 자네 어머니가 진짜 마왕이군.`);
    go(g, 5); goal(g, 9); await g.warp('bridge', [15.4, 6.2], 'down');
  };

  /* 3-4 설득: 1부에서 들은 비밀이 열쇠다 */
  const joined = g => ['yeo', 'kang', 'eun'].filter(k => g.flag('p_' + k)).length, joinedNote = async g => { const n = joined(g); g.toast(n < 3 ? `수정을 들 사람 ${n}명. ${3 - n}명 더` : '셋이 모였다. 광장으로'); if (n === 3) goal(g, 10); };
  const persuade = {
    yeo: async g => {
      const a = await ask(g, '여울', '마을 보물을 마왕한테 가져가자고요? 손님, 농담이시죠?', ['버섯이 없어서 못 끓이는 거죠?', '수프, 일부러 안 끝내시는 거죠.', '방패 돌려주세요.']);
      if (a === 0) return play(g, '여울: 네, 버섯이 없네요. 12년째요. 나가는 문은 저쪽이에요.');
      if (a === 2) return play(g, '여울: 그건 솥뚜껑인데요.\n그런데 용사의 등에도 똑같은 것이 있다. 둘 다 잠시 말이 없다.');
      await play(g, `
        임시: 다들 일어날까 봐.
        여울이 국자를 내려놓는다. 손님들은 못 들은 척한다.
        여울: …그걸 누가.
        임시: 여울 씨가요.
        임시: 해가 지면요, 손님들이 자고 가요. 여관이잖아요.`); await g.emote('yeo', '...', 1.6);
      await play(g, `
        여울: 맞아. 여기 여관이었지. 저녁밖에 없어서 잊고 있었네.
        여울: 방 치워야 하잖아! 이불! 이불 다 어디 갔어!
        임시: 저한테 걸려 있었어요.`);
      g.set('p_yeo'); await g.move('yeo', [7.5, 11.6], { speed: 5 }); g.remove('yeo'); await joinedNote(g);
    },
    kang: async g => {
      const a = await ask(g, '강철', '마왕성에 돌을 들고 가자고? 보관료 받으러 갈 참이었는데 잘 왔다.', ['검 다 고치셨잖아요. 칼집 안쪽에 날짜 있죠.', '광석 구해 왔어요.', '할부 되나요?']);
      if (a === 1) return play(g, '강철: 광석이 왜 필요해. 아, 아니다. 필요하지. 놓고 가.\n당황한 얼굴이다.');
      if (a === 2) { await installment(g); g.set('inst'); return play(g, '만족한 얼굴로 돌아섰다. 돌 얘기는 못 했다.'); }
      await play(g, `
        용사가 검을 뽑았다. 대장간 벽에도 똑같은 검이 걸려 있다. 강철이 두 자루를 번갈아 본다.
        강철: …내 솜씨가 맞는데. 둘 다.
        임시: 저 한 번 갔다 왔어요. 돌아왔고요.
        강철: 돌아온 녀석이 있다고?
        임시: 처음으로요.`); await g.emote('kang', '💧', 1.4);
      await play(g, '강철이 코를 훌쩍인다. 연기 때문이라고 한다. 화덕은 꺼져 있다.\n강철: 돌이 어디 있는데. 들어 준다.');
      g.set('p_kang'); await g.move('kang', [7.5, 6.6], { speed: 4 }); await g.move('kang', [7.5, 10.6], { speed: 4 }); g.remove('kang'); await joinedNote(g);
    },
    eun: async g => {
      const a = await ask(g, '은호', '용사님. 편지는 전하셨습니까.', ['네, 전했어요.', '제가 전하면 안 될 것 같아요. 직접 가세요.', '동생분 연봉이 얼마예요?']);
      if (a === 0) return play(g, '은호: 거짓말이십니다. 방금 거기 계셨습니다.');
      if (a === 2) { await play(g, '은호: 저보다 많습니다.'); await g.emote('eun', '...', 1.2); return play(g, '은호: 저보다 많습니다.'); }
      await play(g, '은호: 배달은 용사님이….\n임시: 마흔 걸음이에요. 그리고 손 흔드는 거, 동생은 인사인 줄 알아요. 오라는 건 줄 몰라요.');
      await g.camera('eun', 0.4); await g.move('eun', [12.5, 18.4], { speed: 1.2, face: 'up' }); await g.wait(0.5); await Promise.all([g.move('eun', [12.5, 12.6], { speed: 5, face: 'up' }), g.move('do', [12.5, 11.4], { speed: 5, face: 'down' })]);
      await play(g, '은호: 저녁 먹고 가.\n도윤: …근무 중인데.\n은호: 그럼 이것 좀 같이 들고, 먹고 가.'); g.set('p_eun'); await g.fx('hearts', 'do'); await g.fade(true, 0.4); g.remove('eun'); g.remove('do'); await g.fade(false, 0.4); await joinedNote(g);
    },
    mo: async g => {
      const a = await ask(g, '모래', '안 돼요. 이건 마을 거예요. 아저씨가 누군지도 모르는데.', ['나 용사야. 저기 팻말에 적혀 있잖아.', '4,380번이지? 모래시계.', '4,381일이지. 한 번은 안 뒤집었잖아.']);
      if (a === 0) return play(g, '모래: 작동 안 한다고도 적혀 있어요.');
      if (a === 1) return play(g, '모래: 그건 다들 알아요. 게시판에 적혀 있어요.');
      g.music('sad'); await g.emote('mo', '!');
      await play(g, `
        모래가 모래시계를 두 손으로 감싼다.
        모래: 그거 아무도 모르는데.
        임시: 네가 말해 줬어. 무서웠다고.
        모래: …제가 그런 말을 할 사람이면, 저랑 많이 친했네요.
        임시: 응. 네가 내 지붕을 세 번 지었어.`); await g.move('mo', [14.2, 15.6], { speed: 2, face: 'right' }); await g.wait(0.5);
      await play(g, '모래: 이번에도 끝나면, 저 또 까먹어요?\n임시: 안 까먹게 하려고 드는 거야.');
      await g.move('mo', [15.6, 16.8], { speed: 3, face: 'right' }); g.sound('rock'); LIVE.stand('line'); await play(g, '모래가 고개를 끄덕이더니, 광장의 작은 지붕을 떼기 시작한다.\n모래: 이제 필요 없잖아요. 용사님 작동하니까.\n임시: …응. 그 말도 두 번째네.');
      await procession(g);
    }
  };
  const installment = g => play(g, `
      강철: 할부가 뭐냐.
      임시: 나눠서 내는 거요.
      강철: 몇 번에.
      임시: 4,380번이요.
      강철: 그럼 하루에 1골드잖아.
      임시: 네.
      강철: …그건 괜찮네.`);

  const procession = async g => {                                                       // 3-5
    g.music('field'); await play(g, `
      여울, 강철, 은호, 도윤이 수정을 들었다. 모래가 모래시계를 안고 앞장선다.
      보리는 가게 문에 "잠깐 외출"이라고 적어 걸었다. 마을 사람들이 하나둘 따라온다.`); await g.fade(true, 0.8);
    await g.say(null, ['마을 사람들이 다리를 건넜다.', '12년 동안 아무도 건너지 않은 다리였다.', '막는 사람은 없었다. 건너도 되느냐고 물어본 사람이 없었을 뿐이다.', '걸어서 5분이었다.']);
    if (!g.flag('stone')) await g.say(null, '가는 길에 용사는 폐광에 들러, 발판 위에 돌을 올려 두고 골렘을 내려 주었다.'); g.set('stone');
    await play(g, '성문 앞에서 골렘이 뒤따라왔다. 네 사람은 땀투성이다.\n골렘: 그거, 내가 들면 되는데.\n강철: …다 왔는데.');
    go(g, 6); g.set('home', ['hall', [19.5, 8.8]]); goal(g, 11); await g.warp('throne', [10, 12.4], 'up'); await finale(g);
  };

  /* 4부. 어디서 끊겨도 wave 숫자부터 다시 한다 */
  const finale = async g => {
    if (ph(g) === 6) {
      g.music('castle'); await play(g, `
        마을 사람들과 해골 병사들이 어색하게 섞여 섰다.
        보리: 저, 오늘만 반값인데요.
        해골: 진짜요?`); g.sound('page');
      await play(g, `
        마왕: 끝이 나려면 내가 쓰러져야 한다. 책에 그렇게 적혀 있다.
        임시: 또 싸워요?
        마왕: 여기 잘 봐라. "마왕을 쓰러뜨렸습니다." 죽였다고는 안 적혀 있어.
        임시: …그럼.
        마왕: 밀어라.
        강철이 방석을 가져다 놓는다.
        마왕: 그 전에, 부탁이 하나 있다.
        임시: 뭔데요?
        마왕: 대사를 끝까지 해 본 적이 없다.`);
      g.set('c6', await ask(g, '임시', '뭐라고 하지.', ['하세요. 안 끊을게요.', '짧게요.'])); await g.camera('king', 0.6); g.music('mystery'); await g.wait(0.6);
      await play(g, '마왕: 왔는가, 용사여!\n마왕: 이 저녁이 너의 마지막 저녁이 되리라!\n마왕: 그러니 각오하고, 옷은 따뜻하게 입고, 밤은 추우니….'); await g.wait(1);
      await play(g, '마왕: 밤은, 추울 테니까.'); await g.wait(1); for (const w of ['danu', 'yeo', 'mo', 'v2', 'han', 'bori']) { g.jump(w, 5); g.sound('ok'); await g.wait(0.16); }
      await play(g, '단우가 먼저 손뼉을 쳤다. 모두 따라 친다. 해골들은 손뼉 소리가 유난히 크다.\n마왕: 됐다. 밀어라.'); await g.camera(null, 0.4);
      await g.move('hero', [10, 9.3], { speed: 3, face: 'up' }); g.sound('swing'); await g.move('king', [10, 7.2], { speed: 2, face: 'down' }); g.squash('king', 0.9); g.sound('rock'); await play(g, '손가락으로 살짝 밀었다. 마왕이 방석 위로 천천히 쓰러졌다.');
      await g.fade(true, 0.8); await g.say(null, '용사는 마왕을 쓰러뜨렸습니다.'); await g.fade(false, 0.3); g.sound('save'); await g.fx('holy', [10, 10.6]);
      await play(g, '글자가 나타나자마자 모래가 수정에 손을 댔다. 빛이 솟는다.\n「저장 중입니다. 전원을 끄지 마십시오.」\n임시: 이 말이 이렇게 무서운 말이었나.');
      go(g, 7); g.set('wave', 0); g.set('pct', 3); keep(g);
    }
    const tear = async (p, spots) => { g.set('pct', p); await flash(g, '#d8e8ff'); g.shake(3, 0.7); for (const s of spots) g.fx('dark', s); await g.wait(0.5); }, next = async n => { g.set('wave', n); g.heal(); keep(g); await g.wait(0.6); };
    if (g.flag('wave') === 0) {
      await play(g, '방 가장자리부터 색이 빠지며 뒤로 감기기 시작한다. 그 틈에서, 지금까지 만난 것들이 거꾸로 걸어 나온다.'); await tear(12, [[7, 9], [13, 9], [10, 7.6]]);
      await fight(g, [['slime', [7, 9]], ['slime', [13, 9]], ['slime', [10, 8]], ['mush', [6.4, 12.6]], ['mush', [13.6, 12.6]]]);
      await play(g, '여울: 솥뚜껑 하나 더 있어요!\n여울이 물약을 던져 줬다.'); await g.give('potion', 2); await next(1);
    }
    if (g.flag('wave') === 1) {
      await tear(47, [[7, 9], [13, 9]]); await play(g, '해골: 저건 우리 아니에요! 우리는 여기 있어요!'); await fight(g, [['bat', [7, 8]], ['bat', [13, 8]], ['skeleton', [7.4, 12]], ['skeleton', [12.6, 12]]]);
      await play(g, '강철: 검 끝이 처졌다! 들어!'); await g.fx('buff', 'hero'); if (!g.flag('sharp')) { g.set('sharp'); g.state.atk += 2; g.toast('공격 +2'); } await next(2);
    }
    if (g.flag('wave') === 2) {
      await tear(81, [[7, 9], [13, 9], [10, 7.6]]); await fight(g, [['imp', [7, 9], { hp: 16 }], ['imp', [13, 9], { hp: 16 }], ['ghost_dark', [10, 8], { hp: 20 }]]); await next(3);
      g.set('pct', 99); g.sound('cancel'); await g.say(null, '저장 중… 99%'); await g.wait(1.4); await play(g, '임시: 아.\n모래: 왜요? 왜 멈춰요?\n임시: 원래 여기서 멈춰. 원래 다 여기서 멈춰.');
    }
    if (g.flag('wave') === 3) {
      g.music('dark'); await tear(99, [[10, 8], [9, 8.6], [11, 8.6]]); await play(g, `
        가장 깊은 틈이 열렸다. 얼음처럼 색이 빠진 비룡이 내려온다.
        비룡: 왔는가, 용사여. 이 저녁이 너의 마지막 저녁이 되리라.
        한 글자도 떨리지 않는, 책에 적힌 그대로의 목소리다.
        마왕: 저건 나다. 책에 적힌 나.
        마왕: 끝나면 처음으로 가라고, 거기까지만 쓰여 있는 나.`);
      await fight(g, [['dragon_ice', [10, 8.4], { hp: 190 }]], { music: 'boss' });
      g.music('sad'); await play(g, `
        하얀 비룡이 다시 일어선다. 용사가 무릎을 꿇었다. 그때 뒤에서 한 사람씩 말한다.
        여울: 오늘 방 다 찼어요. 쓰러질 거면 방에서 쓰러지세요.
        강철: ${g.flag('inst') ? '할부 아직 4,380번 남았다.' : '보관료 안 내고 어딜 가.'}
        은호: 저녁 드시고 가셔야죠.
        이웃: 저는 할 말은 없는데, 여기 있어요.`);
      await g.move('king', [9, 10.6], { speed: 4, face: 'up' }); await play(g, `
        마왕이 용사 옆에 섰다. 망토를 벗어 어깨에 걸쳐 준다.
        마왕: 거기, 책에 적힌 나.
        마왕: 그 대사, 내가 4년 전에 버린 거다. 새 걸 들려주지.
        마왕: 오늘은 여기까지다. 내일 보자.`); await g.shake(4, 0.8);
      await play(g, '하얀 비룡이 멈칫한다. 책에는 "내일"이라는 말이 없다.'); if (!g.has('cape')) await g.give('cape'); if (!g.state.equip.acc) g.state.equip.acc = 'cape'; await next(4);
    }
    if (g.flag('wave') === 4) {
      await fight(g, [['dragon_ice', [10, 8.4], { hp: 110 }]], { music: 'boss' }); await g.wait(1); g.music('mystery'); await play(g, '하얀 비룡이 책장처럼 낱낱이 흩어졌다.'); await g.move('king', [7.2, 9.4], { speed: 3, face: 'right' });
      go(g, 8); goal(g, 12); g.set('home', null); keep(g); await question(g);
    }
  };

  const question = async g => {                                                         // 4-4
    if (!g.flag('q1')) { g.set('q1'); await play(g, '조용해졌다. 수정은 아직 99%에서 깜빡인다. 그 위로 글자가 하나 떠올랐다.\n12년 전, 용사가 마지막으로 봤던 그 물음이다.'); }
    const a = await g.ask('마지막 싸움이 끝났습니다. 준비됐습니까?', ['예', '잠깐만']);
    if (a !== 0) { if (!g.flag('wait')) { g.set('wait'); await play(g, '아무도 한숨을 쉬지 않는다.\n한울: 다녀오십시오. 이번엔 여기 계시는 걸 아니까요.\n임시: (잠깐만은 나쁜 말이 아니었다.)\n임시: (돌아오기만 했으면.)'); g.toast('모두에게 말을 걸 수 있어요'); } return; }
    await play(g, '모래가 모래시계를 수정 옆에 내려놓는다. 뒤집지 않는다.'); g.set('pct', 100); g.sound('save'); await g.fx('holy', [10, 10.6]); await flash(g); await g.say(null, '저장되었습니다.'); g.set('pct', 0); await night(g);
  };

  const night = async g => {                                                            // 4-5, 5-1
    go(g, 9); await g.questDone('main'); await g.fade(true, 1); await g.warp('village', [16.5, 18.6], 'up'); await g.wait(1); /* 여기서 저장하지 않는다: 이 밤은 한 번에 이어지고, 중간에 끄면 마지막 물음부터 다시 */ await g.camera([16.5, 10], 2.4);
    await play(g, `
      12년 만의 밤이다. 불이 하나씩 켜진다. 아무도 말이 없다. 모두 하늘을 보고 있다.
      보리: 저 점들은 뭐예요? 하늘에 구멍 났어요?
      한울: 별이다. 나도 잊고 있었구나.
      이웃: 깜깜하니까 조금 무섭네요. …좋다.`); await g.camera(null, 1);
    await play(g, '여관 창문에서 코 고는 소리가 난다. 여울이 입에 손가락을 댄다.\n은호와 도윤은 한 접시를 놓고 다투고 있다.'); await g.move('hero', [15.6, 17], { speed: 2.4, face: 'right' }); g.face('mo', 'left');
    await play(g, `
      모래: 이상해요. 눈이 자꾸 감겨요.
      임시: 졸린 거야.
      모래: 아, 이거 졸린 거였지. 까먹고 있었다.
      모래: …용사님은 이제 가요?
      임시: 자고 일어나면 집일 것 같아.
      모래: 그럼 말하고 가요. 저번처럼 말고.`);
    const a = await ask(g, '임시', '뭐라고 하지.', ['잘 있어.', '금방 올게.']); g.set('c7', a);
    await play(g, a === 0 ? '모래: 네. 잘 가요. …이런 말이었구나. 12년 동안 듣고 싶었던 게.' : '모래: 금방이요?\n임시: 응. 이번엔 얼마나 걸리는지도 말해 줄게. 설날.\n모래: 그게 언젠데요?\n임시: 두 달.\n모래: …셀 수 있어요. 그 정도는.');
    await g.emote('mo', 'zzz', 1.6); await g.move('hero', SPOT.hero, { speed: 2, face: 'down' }); g.squash('hero', 0.9);
    await play(g, '12년 동안 서 있던 자리에 누웠다.\n임시: 지붕 없으니까 별 보인다.\n모래: 거봐요. 떼길 잘했죠.');
    g.state.name = '정우'; await g.cross('sleep', 'flat', flat.places.bed, 'down', { during: g => g.wait(1) }); g.sound('buzz'); await g.emote('hero', '!'); await g.say('엄마', '잠깐만이라더니 한 시간이 지났다. 버려, 말아?'); await g.say('hero', ['버리지 마.', '설에 가지러 갈게. 이번엔 진짜로.']); await g.wait(0.8);
    await g.cross('door', 'oldroom', oldroom.entry, 'up', { during: g => g.say(null, '설날.') }); await g.say(null, '엄마는 방을 그대로 두었다. 충전기를 찾는 데 40분이 걸렸다.');
    await g.move('hero', [oldroom.console[0], oldroom.console[1] + 1.2], { speed: 3, face: 'up' }); g.sound('ok'); await g.fx('sparkle', oldroom.console); await g.say(null, '전원을 켰다. 「이어하기」를 눌렀다.');
    go(g, 10); g.state.name = '임시'; await g.cross('screen', 'village', [16.5, 25.4], 'up'); g.sound('save'); keep(g);
  };

  const last = async g => {                                                             // 5-2
    await play(g, '모래: 오늘은 밖에서 왔네요.\n임시: 티 나?\n모래: 걷는 게 어색해요. 아까 벽에도 부딪혔고.');
    await play(g, g.flag('c7') === 1 ? '모래: 두 달 걸렸어요. 정확히 예순한 번.\n임시: 센 거야?\n모래: 해가 졌다 뜨는 걸 셌어요. 이제 이거 안 뒤집어도 돼서.' : '모래: 잘 있으라고 해 놓고 왔네요.\n임시: 잘 있나 보러.');
    await play(g, '모래시계는 창가에 놓여 있고, 안에 꽃이 꽂혀 있다.'); await g.wait(0.6);
    await play(g, '모래: 오늘은 뭐 할 거예요?\n임시: 글쎄. 밀린 것도 없고.\n모래: 그럼 가 봐요. 바쁠 텐데.'); g.jump('mo', 6); await g.wait(0.4); await play(g, '모래가 손을 흔든다. 오라는 손짓인지 인사인지, 이제는 헷갈리지 않는다.\n모래: 내일 봐요.');
    go(g, 11); keep(g); await g.wait(0.8); await g.end('끝\n\n저장되었습니다.');
  };

  /* ───── 사람들 ───── */
  const inOrder = (g, key, list) => { const n = g.flag(key) || 0; g.set(key, n + 1); return play(g, list[Math.min(n, list.length - 1)]); };
  const T = {
    han: g => play(g, ph(g) >= 10 ? '한울: 오늘 회의가 있습니다. 안건이 "내일"이에요. 12년 만에 써 보는 말입니다.' : ph(g) === 9 ? '한울: 별이 저렇게 많았군요.' : ph(g) >= 6 ? '한울: 다녀오십시오. 이번엔 여기 계시는 걸 아니까요.' : ph(g) >= 4 ? '한울: 촌장 한울입니다. 기억하십니까.\n임시: 네. 아주 잘요.' : ph(g) >= 2 ? '한울: 성은 위쪽 다리 건너입니다. 걸어서 5분이에요. 정말로요.' : '한울: 밀린 일부터 부탁드립니다. 여관은 왼쪽 위, 대장간은 오른쪽 위입니다.'),
    bori: async g => {
      const p = ph(g); if (p === 6 || p === 7 || p === 8) return play(g, '보리: 내일부터 정가예요. 정가!'); if (p === 9) return play(g, '보리: 문 닫는 거 어떻게 하는 거였죠?');
      if (p < 10 && !g.flag('shop')) { g.set('shop'); await play(g, '보리: 어서 오세요! 오늘만 반값이에요!\n임시: 잘됐네요.\n보리: 안 됐어요. 오늘이 12년째예요.\n보리: 제발 해 좀 지게 해 주세요. 저 망해요.'); }
      if (p >= 10) await play(g, '보리: 정가입니다! 손님이 줄었어요. 너무 행복해요.');
      const k = p >= 10 ? 1 : 0.5, goods = [['potion', 12], ['potion_big', 40], ['ether', 18], ['bread', 6], ['bomb', 24], ['helm', 110], ['boots', 130]]; await g.shop(goods.map(([id, n]) => ({ id, price: Math.ceil(n * k) })), { name: '보리의 상점', line: p >= 10 ? '정가입니다!' : '오늘만 반값이에요! 12년째요.' });
    },
    danu: g => ph(g) >= 10 ? play(g, '단우: 나 이제 열한 살 돼. 진짜로 돼.') : ph(g) >= 6 && ph(g) <= 8 ? play(g, '단우: 아저씨 수염 지워 줄까? …싫음 말고.') : ph(g) === 9 ? play(g, '단우: 나 안 졸려. 진짜야. 하암.') : inOrder(g, 'dn', ['단우: 아저씨 코에 수염 그린 거 나 아니야.\n임시: 아무 말도 안 했는데.\n단우: …지금도 있어.', '단우: 물로는 안 지워져. 해 봤어.']),
    v2: async g => {
      const p = ph(g), nm = nameOf(g);
      if (p >= 10) return play(g, `이웃: 안녕하세요. ${nm}입니다. 이름 불러 주는 사람이 늘었어요.`); if (p === 9) return play(g, '이웃: 깜깜하니까 조금 무섭네요. …좋다.'); if (p >= 6) return play(g, '이웃: 저는 할 말은 없는데, 여기 있어요.');
      if (p >= 4) { if (g.flag('nm2')) return play(g, '이웃: 좋네요, 그 이름. 원래 제 이름 같아요.'); await play(g, '이웃: 안녕하세요. 마을 사람 2입니다.'); if (!g.flag('nm')) return; if (await ask(g, '임시', '저 이름은….', [`${g.flag('nm')} 씨.`, '아무것도 아니에요.']) !== 0) return; await play(g, '이웃: 네! …어? 왜 대답했지.'); g.set('nm2', g.flag('nm')); who2(g); return play(g, '이웃: 좋네요, 그 이름. 원래 제 이름 같아요.'); }
      if (g.flag('nm')) return play(g, `이웃: ${nm}입니다. 이거 되게 좋네요, 이름.`);
      await play(g, '이웃: 안녕하세요. 마을 사람 2입니다.\n임시: 이름이 그거예요?\n이웃: 네. 형이 1이었는데, 촌장이 되면서 이름을 받았어요.');
      const a = await ask(g, '이웃', '저도 하나 있으면 좋겠어서요. 용사님이 지어 주시면 안 될까요?', ['두리 어때요?', '만복이요. 복 많이 받으시라고.', '본인이 정하세요. 본인 거잖아요.']);
      if (a === 2) await play(g, '이웃: 제가요? 그런 건 생각 안 해 봤는데.\n이웃: …그럼 "아침"으로 할래요. 한 번 보고 싶어서요.'); else await play(g, `이웃: 와. 저 불러 봐 주세요. 한 번만요.\n임시: ${['두리', '만복'][a]} 씨.\n이웃: 네!`);
      g.set('nm', ['두리', '만복', '아침'][a]); who2(g); await g.give('potion', 2); await play(g, '이웃: 이건 보답이에요. 12년 동안 아무도 말을 안 걸어서 못 드렸어요.');
    },
    mo: async g => {
      const p = ph(g);
      if (p === 1) return !g.flag('met') ? 0 : g.quest('main') === 4 ? roofTalk(g) : play(g, '모래: 천천히 하세요. 12년 기다렸는데요, 뭐.\n모래: 해 지기 전에만 하시면 돼요.');
      if (p < 4) return play(g, '모래: 금방이라면서요. 다리는 위쪽이에요.'); if (p === 4) return play(g, '모래: 저, 우리 만난 적 있어요?\n임시: …응. 조금 있다가 다시 얘기하자.');
      if (p === 5) return joined(g) < 3 ? play(g, '모래: 수정은 만지지 마세요. 마을 거예요.') : persuade.mo(g); if (p <= 8) return play(g, '모래: 다 하고 오세요. 셀 테니까.'); if (p === 9) return; if (p === 10) return last(g); return play(g, '모래: 내일 봐요.');
    },
    yeo: async g => {
      const p = ph(g), q = g.quest('soup'); if (p >= 10) { await play(g, '여울: 어제 손님은 어제 가셨고, 오늘 손님은 오늘 오세요. 이게 되네요.');
        return void await g.inn({ who: 'yeo', price: 5, hour: HOUR(g), save: false, say: { ask: '2층에 방 하나 남았어요. 5골드, 조식 포함. 주무실래요?', yes: '잘래요', no: '괜찮아요', poor: '외상은 안 돼요. 내일이 있으니까요.', night: '불 꺼 드릴게요. 이런 말도 처음 해 보네요.', morning: '일어나셨어요? 진짜 아침이에요.' }, onNight: async () => { await play(g, '깜깜하다. 아래층에서 누가 코를 곤다.\n임시: …잔다는 게 이런 거였지.'); } }); } if (p >= 6) return play(g, '여울: 마왕님 방은 2층이에요. 혼자, 조식 포함.'); if (p === 5) return g.flag('p_yeo') ? play(g, '여울: 소매 걷었어요. 솥도 드는데 돌을 못 들겠어요.') : persuade.yeo(g);
      if (p === 4) return play(g, '여울: 버섯 세 개만 있으면 수프가 완성돼요. 그 말씀만 12년째 드리네요.\n임시: (처음부터 다시다.)');
      if (q === 99) return play(g, '여울: 이제 빈 그릇이 좀 나오네요. 설거지를 12년 만에 해요.');
      if (g.has('mushroom', 3)) {
        await play(g, `
          여울이 버섯을 받아 들고 솥 앞에 섰다. 넣지 않는다.
          임시: 안 넣으세요?
          여울: 숲에 가 보셨으면 보셨겠네요. 제 바구니.
          임시: 네.
          여울: 버섯은 저도 캘 줄 알아요. 매일 갔어요. 숲 앞까지는 들고 왔어요.`); await g.emote('yeo', '...');
        await play(g, `
          손님들 쪽을 보더니 목소리를 낮춘다.
          여울: 수프가 다 되면 드시겠죠. 다 드시면 일어나시겠죠.
          여울: 그러면 저는 빈 여관에 있겠죠.`); await g.wait(0.8);
        await play(g, '여울: 이건 비밀이에요. 저만 기다리게 한 것도 아니에요, 용사님이.'); g.sound('splash'); await g.fx('sparkle', 'yeo');
        await play(g, '버섯을 넣었다. 손님들이 12년 만에 숟가락을 든다.\n손님: …짜네요.\n여울: 12년을 졸였으니까요.'); await g.questDone('soup'); if (!g.state.equip.shield) g.state.equip.shield = 'lid'; return bothDone(g);
      }
      if (!g.flag('yeo1')) { g.set('yeo1'); await play(g, `
          여울: 버섯 세 개만 있으면 수프가 완성돼요. 그 말씀만 12년째 드리네요.
          임시: 저분들은….
          여울: 기다리고 계세요. 점잖은 분들이라 재촉은 안 하십니다.
          손님: 냄새는 좋습니다. 12년째요.
          임시: 근데 저 솥뚜껑, 어디서 많이 봤는데.
          솥뚜껑에 왕국의 문장이 있다. 용사의 방패다.
          여울: 용사님이 땅바닥에 두고 멈추셨길래요. 비가 오면 녹슬잖아요.
          임시: 비가 왔어요?
          여울: 아뇨. 12년째 맑아요. 그래도요.
          여울: 버섯이랑 바꿔 드릴게요. 뚜껑은 하나 새로 맞추죠, 뭐.`); return bothDone(g); }
      return play(g, '여울: 버섯은 마을 왼쪽 숲에 있어요. 세 개면 됩니다.');
    },
    kang: async g => {
      const p = ph(g), q = g.quest('sword'); if (p >= 10) return play(g, `강철: ${g.flag('inst') ? '할부 두 달 치 밀렸다.' : '보관료 두 달 치 더 붙었다.'}`); if (p >= 6) return play(g, '강철: 일 끝나면 뭐 하냐고? 자야지. 12년 치를.'); if (p === 5) return g.flag('p_kang') ? play(g, '강철: 돌 들러 가자며. 허리 조심해라.') : persuade.kang(g);
      if (p === 4) return play(g, '강철: 검 찾으러 왔냐. 보관료부터 내라.\n임시: (검은 이미 등에 있다.)'); if (q === 99) {
        if (!g.flag('kang_fix')) { g.set('kang_fix'); await play(g, '강철: 부러뜨리지 마라. 또 12년 걸린다.\n임시: 좀 더 날카롭게는 안 될까요.\n강철: 놓고 가. 오래 걸린다.'); } else await play(g, '강철: 부러뜨리지 마라. 또 12년 걸린다.');
        if (!g.flag('lit')) { g.set('lit'); await refresh(g); g.sound('fire'); await play(g, '강철이 화로에 불을 붙인다. 12년 만이라면서 한 번에 붙는다.\n임시: 꺼진 지 오래된 거 맞아요?\n강철: 불은 원래 잘 붙어.'); }
        return g.forge({ who: 'kang', name: '강철의 대장간', line: '손만 좀 볼 거다. 기대하지 마라.', upgrade: { max: 2, only: ['weapon'], gold: [30, 70] }, onUpgrade: async () => { g.toast('벌써요?'); } });
      }
      if (g.has('ore')) {
        await play(g, '강철이 광석을 받아 주머니에 넣더니, 바로 벽에서 검을 내렸다.\n임시: 벌써요?\n강철: 벌써는 무슨.\n칼집을 열어 보인다. 안쪽에 날짜가 새겨져 있다. 12년 전 그날이다.\n임시: 그날 다 고치셨잖아요.'); await g.emote('kang', '...');
        await play(g, `
          강철: 내가 고친 검 들고 저 성 간 녀석이 일곱이다. 돌아온 녀석은 없고.
          강철: 그날 보니까 너도 애더라.
          임시: …지금은 서른하나예요.
          강철: 그럼 이제 안 말린다. 가져가.
          강철: 딴 데 가서 말하지 마라. 내가 일 느린 놈인 줄 아는 게 편해.`); await g.questDone('sword'); g.state.equip.weapon = 'blade'; g.fx('sparkle', 'hero'); return bothDone(g);
      }
      if (!g.flag('kang1')) { g.set('kang1'); await play(g, '강철: 검 찾으러 왔냐. 보관료부터 내라.\n임시: 보관료요.\n강철: 하루 1골드. 4,380일이니까 4,380골드.');
        const a = await ask(g, '임시', '뭐라고 하지.', ['너무하신 거 아니에요?', '할부 되나요?']); if (a === 0) await play(g, '강철: 너무한 건 12년이고.\n임시: 할 말이 없네요.'); else await installment(g);
        await play(g, '강철: 어차피 아직 못 고쳤다. 광석이 모자라. 마을 오른쪽 폐광 안쪽에 하나 남았을 거다.\n임시: 12년 동안 광석 하나를 못 구하셨어요?\n강철: 바빴어.\n대장간은 거미줄 하나 없이 깨끗하고, 망치는 식어 있다.'); return bothDone(g); }
      return play(g, '강철: 광석은 폐광 맨 안쪽이다. 급하면 관두고.');
    },
    eun: g => { const p = ph(g); if (p >= 10) return play(g, '은호: 스무 걸음씩입니다. 공평하게.'); if (p >= 6) return play(g, '은호: 저녁 드시고 가셔야죠.'); if (p === 5) return g.flag('p_eun') ? play(g, '은호: 동생이 왼쪽을 들겠답니다.') : persuade.eun(g); if (p === 4) return play(g, '은호: 용사님. 편지는 전하셨습니까.\n임시: 한 번은요.'); if (p >= 3) return play(g, '은호: …읽었습니까.\n임시: 투구 안에 넣던데요.');
      if (g.flag('eun1')) return play(g, '은호: 다리 건너 저 사람입니다. 지금 또 손 흔드는 사람이요.'); g.set('eun1'); return play(g, `
        은호: 편지는 가지고 계십니까.
        임시: 네. 주머니에 12년째 있더라고요. 받는 분이 어디 계신데요?
        은호: 저기입니다.
        은호가 건너편 병사를 가리킨다. 병사가 손을 흔든다. 은호도 손을 흔든다.
        임시: 저 사람이요? 지금 손 흔든 저 사람?
        은호: 동생 도윤입니다. 마왕군에 취직했습니다.
        임시: 그냥 가서 주시면 되잖아요. 마흔 걸음인데.
        은호: 편지 배달은 용사님이 하시는 일입니다.
        임시: 누가 그래요?
        은호: …그러게요. 누가 그랬을까요.`); },
    do: async g => { const p = ph(g); if (p >= 10) return play(g, '도윤: 야간 근무요? 어젯밤에 처음 해 봤어요. 진짜 밤이더라고요.'); if (p >= 6) return play(g, '도윤: 저 오늘 저녁 먹고 가요.'); if (p === 5) return play(g, g.flag('p_eun') ? '도윤: 저 지금 근무지 이탈이에요. 처음이에요.' : '도윤: 형이 또 손 흔드네요. 인사성이 참 밝아요.'); if (p === 4) return play(g, '도윤: 용사다! 멈춰라! 마왕님께 가려면 나를….\n임시: 옆문으로 갈게요.\n도윤: …그걸 어떻게 아세요?\n임시: 다음에 쓰라면서요.'); if (p === 3) return play(g, '도윤: 정문 열렸습니다. 신발 털고 들어가세요.'); if (p === 2) return letter(g); },
    king: g => { const p = ph(g); if (p >= 10) return play(g, `마왕: 아침에는 이걸 먹더군. 자네, 이거 알고 있었나?\n달걀을 들여다보고 있다.\n마왕: ${g.flag('c6') === 0 ? '그때 끝까지 들어 줘서 고마웠네.' : '짧게 하라던 건 안 잊었네.'}`); if (p === 8) return play(g, '마왕: 내일 아침에는 뭘 먹나? 저녁 말고 다른 걸 먹어 본 적이 없어서.'); if (p === 5) return play(g, '마왕: 수정을 들고 오게. 나는 대사를 연습하고 있겠네.'); }
  };
  /* 옛 광산길의 광부: 용사가 "잠깐만" 맡긴 또 한 사람. 안쪽에 골렘이 있다는 것을 미리 들려준다 */
  const miner = async g => {
    const p = ph(g), sent = g.flag('miner_off');
    if (p >= 10) return play(g, '광부: 오늘 첫 퇴근이에요. 하고 보니 어디로 가야 할지 모르겠네요.\n광부: 그래서 일단 여관에 가 보려고요. 아침을 준다면서요.');
    if (p >= 4) { if (g.flag('miner2')) return play(g, '광부: 처음 뵙는데 왜 자꾸 미안하다고 하세요?'); g.set('miner2'); return play(g, '광부: 어, 혹시 용사님 못 보셨어요? 수레 좀 잠깐만 봐 달라고 하셨는데.\n임시: …그 사람이 미안하대요. 이제 안 봐도 된대요.\n광부: 그래요? 그분 참. 직접 와서 말하지.'); }
    if (g.flag('miner')) return play(g, sent ? '광부: 안 봐도 된다는데 자꾸 보게 되네요. 12년 봤더니 정들었어요.' : g.quest('sword') === 99 ? '광부: 잠깐 지났나요?\n임시: …조금만 더요.' : '광부: 수레 잘 있어요. 걱정 마세요.');
    g.set('miner'); await play(g, `
      광부: 오셨네요. 수레 여기 있어요. 없어진 거 없어요.
      임시: 저… 무슨 수레요?
      광부: 용사님이 그러셨잖아요. "이것 좀 잠깐만 봐 주세요."
      임시: 그게 언제쯤이었죠.
      광부: 저녁때요. 지금도 저녁이니까 얼마 안 됐죠.
      임시: (잠깐만을 여기서도 했구나, 내가.)`);
    const a = await ask(g, '광부', '이제 가 봐도 될까요?', ['네. 정말 고맙습니다. 들어가세요.', '잠깐만 더 봐 주실래요?']);
    if (a === 0) { g.set('miner_off'); await play(g, '광부: 와. 그 말을 들으니까 갑자기 다리가 아프네요.\n광부: 수레에 있던 건데 가져가세요. 원래 용사님 거예요.'); await g.give('potion', 2); }
    else { await g.emote('miner', '...'); await play(g, '광부: 잠깐이요? 네. 잠깐이면 뭐.\n임시: (방금 내가 뭐라고 한 거지.)'); }
    await play(g, '광부: 참, 안쪽에도 한 분 계세요. 저보다 먼저 부탁받으신 분.\n광부: 그분은 계속 서 계시던데.');
  };
  const who2 = g => { const a = K.actors().find(a => a.id === 'v2'); if (a) a.name = nameOf(g); };
  const guest = (sprite, spot, face, line) => ({ id: 'guest_' + sprite, sprite, at: spot, face, name: '손님', fixed: 1, talk: g => play(g, '손님: ' + (typeof line === 'function' ? line(g) : line)) });
  const man = (id, spot, o = {}) => { const n = { id, sprite: id, at: spot, talk: T[id], ...o }; if (id === 'v2') Object.defineProperty(n, 'name', { enumerable: true, get: () => K.g && K.g.state ? nameOf(K.g) : '마을 사람 2' }); return n; };
  /* 몬스터가 코앞에 있으면 물건도 잠시 접어 둔다. 맵을 막 불러올 때(here가 아직 옛 용사일 때)는 따지지 않는다: 그때의 when은 그림을 세울지 정한다 */
  const danger = g => K.actors().some(a => a.kind === 2 && !a.dead && Math.hypot(a.x - g.hero.x, a.y - g.hero.y) < 60);
  /* 싸우는 동안에는 가까이 있는 사람과 물건이 말을 걸지 않는다. 베기 버튼이 대화로 바뀌지 않게 */
  const hush = maps => { for (const m of Object.values(maps)) { for (const n of m.npcs || []) if (n.talk) { const t = n.talk; Object.defineProperty(n, 'talk', { enumerable: true, get: () => fighting ? null : t }); } for (const e of m.events || []) if (!e.rect) { const w = e.when; e.when = g => !fighting && (!w || w(g)) && !(g.hero === here && danger(g)); } } return maps; };
  const say = t => async g => { await play(g, typeof t === 'function' ? t(g) : t); };
  const thing = (obj, spot, t, o = {}) => ({ obj, at: spot, label: '보기', run: say(t), ...o });
  const rest = (map, spot, o = {}) => ({ id: 'rest', obj: 'save_crystal', at: spot, label: '쉬기', run: async g => { g.heal(); if (map !== 'village') g.set('home', [map, [spot[0], spot[1] + 1.2]]); await g.fx('heal', 'hero'); g.toast(map === 'village' ? '몸이 가벼워졌다' : '몸이 가벼워졌다. 쓰러지면 여기서 다시'); keep(g); }, ...o });

  return {
    id: 'woke-up-hero', languages: ['ko'], title: TITLE,
    start: { map: 'flat', at: [flat.entry[0], flat.entry[1] - 0.2], face: 'up', hour: 23 },
    hero: { sprite: 'hero', name: '임시', hp: 34, mp: 14, atk: 4, gold: 20 },
    chars: Object.fromEntries([['mo', 'girl', '모래'], ['king', 'hero_black', '마왕'], ['yeo', 'innkeeper', '여울'], ['kang', 'smith', '강철'], ['eun', 'guard_blue', '은호'], ['do', 'guard', '도윤'], ['han', 'elder', '한울'], ['bori', 'shop', '보리'], ['danu', 'boy', '단우'], ['v2', 'farmer', '마을 사람 2']].map(([id, base, name]) => [id, { base, name }])),
    items: {
      pole: { name: '빨랫줄 받침대', icon: ['spear', 'wood'], kind: 'equip', slot: 'weapon', atk: 2, price: 0, desc: '햇볕 냄새가 난다' },
      lid: { name: '솥뚜껑 방패', icon: ['shield_r', 'steel'], kind: 'equip', slot: 'shield', def: 3, price: 0, desc: '가끔 버섯 냄새가 난다' },
      blade: { name: '용사의 검', icon: ['sword', 'white', 'blue'], kind: 'equip', slot: 'weapon', atk: 9, price: 0, desc: '칼집 안쪽에 12년 전 날짜가 있다' }
    },
    quests: {
      soup: { name: '버섯 세 개만 (12년 지남)', steps: ['버섯 3개 모으기: 마을 왼쪽 숲', '여관의 여울에게 버섯 가져다주기'], need: { mushroom: 3 }, reward: { exp: 25, items: { lid: 1 } } },
      sword: { name: '맡긴 검 찾아가기 (12년 지남)', steps: ['강철광석 구하기: 마을 오른쪽 폐광', '대장간의 강철에게 광석 가져다주기'], need: { ore: 1 }, reward: { exp: 25, items: { blade: 1 } } },
      letter: { name: '해 지기 전에 전할 편지 (12년 지남)', steps: ['다리 건너 도윤에게 편지 전하기'], need: { letter: 1 }, reward: { exp: 30, gold: 60 } },
      main: { name: '마왕을 쓰러뜨리고 집에 가기', steps: ['발밑의 이불 줍기', '여울(왼쪽 위 여관)과 강철(오른쪽 위 대장간 안) 만나기', '버섯 3개(왼쪽 숲)와 광석(오른쪽 폐광) 구해 주기', '광장의 모래에게 가기', '위쪽 다리로: 은호 만나고 편지 전하기', '다리 건너 도윤에게', '마왕을 쓰러뜨리기: 회랑 끝 계단', '마왕이 하려던 말 듣기: 다리 건너 옆문', '수정을 들 사람 모으기: 여울, 강철, 다리의 은호', '광장의 수정 앞 모래에게 말 걸기', '저장이 끝날 때까지 버티기', '수정에 손 대기'], reward: { exp: 50 } }
    },
    system: {
      text: { quest: '할 일', attack: '베기' }, net: { modes: [] }, menu: ['bag', 'stat', 'skill', 'quest', 'save'],
      hud: { extra: g => { const p = g.state && g.flag('pct'); return p ? ['저장 ' + p + '%'] : []; } },
      save: { mode: 'auto', slots: 3 },
      formula: { damage: (a, d, o) => (a - d / 2) * (o.enemy ? 0.75 : 1) + (Math.random() - 0.5) * 2 }   // 받는 피해는 키트 기본값의 3/4
    },
    onStart: opening,
    onKill: (g, id) => { if (id === 'mush' && g.quest('soup') === 1) { if (!g.has('mushroom', 3)) g.give('mushroom', 1, true); if (g.has('mushroom', 3)) { g.quest('soup', 2); goal(g, 3); g.toast('버섯 3개를 모았다'); } } },
    /* 쓰러지면 돈을 잃지 않고, 마지막으로 쉰 곳에서 다시 */
    onDown: async g => {
      fighting = false; g.set('shut', !!g.flag('golem')); const A = K.actors(), h = g.hero, i = A.indexOf(h); if (i >= 0) { A.splice(i, 1); await g.wait(0.05); A.push(h); }      // 하던 싸움을 접는다
      g.music('sad'); await g.fade(true, 0.9, '#2a0f1c'); await play(g, ph(g) === 7 ? '모래: 일어나요. 아직 99%예요. …아니, 그 전인가.\n임시: 저장은 되고 있어. 괜찮아.' : '임시: …눈떠보니 또 여기네.');
      const home = g.flag('home') || ['village', [16.5, 18.4]]; g.state.hp = 1; g.heal(); await g.warp(home[0], home[1], 'down');
    },

    maps: hush({
      flat: {
        name: '원룸', layout: flat, outfit: 'suit', onEnter: g => { here = g.hero; g.flow(false); },
        events: [
          { id: 'bed', at: flat.places.bed, label: '눕기', r: 1.7, when: g => ph(g) === 0, run: asleep },
          { at: flat.places.desk, label: '보기', r: 1.3, run: say('안 읽은 메일이 세 통. 제목이 전부 「잠깐 시간 되세요?」다.') },
          { at: flat.places.table, label: '보기', r: 1.3, run: say('컵라면이 불어 있다. 잠깐만 불린다는 게 어제였다.') },
          { at: flat.places.window, label: '보기', r: 1.2, run: say('건너편에도 불 켜진 집이 많다. 다들 아직 하루가 안 끝났다.') },
          { at: flat.exit, label: '보기', r: 1.2, run: say('방금 들어왔다. 다시 나갈 기운은 없다.') }
        ]
      },
      oldroom: { name: '고3 때 방', layout: oldroom, outfit: 'hoodie', onEnter: g => { here = g.hero; g.flow(false); g.hour(10); }, events: [{ at: oldroom.console, label: '보기', run: say('고3 때 하던 게임기다.') }] },
      village: {
        name: '끝마을', layout: village, onEnter: enter(g => g.set('home', null)),
        exits: [door([0, 14, 0.8, 3], 'wood', [wood.entry[0], 29.4], 'up'), door([31.2, 14, 0.8, 3], 'oldroad', oldroad.gates.west.at, 'right'), door([15, 0, 3, 0.8], 'bridge', [12.5, 25.8], 'up'), door([6.2, 11.3, 1.2, 0.8], 'inn', [7.5, 11], 'up'), { ...door([25.2, 11.3, 1.2, 0.8], 'smith', [7.5, 10.4], 'up'), when: g => ph(g) >= 1 && !!g.flag('met') }],
        npcs: [
          man('mo', [19.4, 17.6], { when: g => ph(g) <= 1 && !g.flag('met') || ph(g) === 4 && !g.flag('fallen'), face: 'left' }), man('mo', [14.4, 17.4], { when: g => ph(g) === 1 && !!g.flag('met') || ph(g) === 2 || ph(g) === 3 || ph(g) === 4 && !!g.flag('fallen'), face: 'right' }), man('mo', [13, 15.6], { when: at(5), face: 'down' }), man('mo', [17.6, 17], { when: at(9), face: 'up' }), man('mo', [17.9, 17.2], { when: from(10), face: 'down' }),
          man('han', [13.2, 18.8], { when: from(0, 5), face: 'right' }), man('han', [14, 18.4], { when: at(9), face: 'up' }), man('han', [14.6, 19], { when: from(10), wander: 1.5 }),
          man('kang', [16.4, 12.8], { when: g => ph(g) === 5 && !!g.flag('p_kang') }), man('yeo', [9.8, 15.2], { when: g => ph(g) === 5 && !!g.flag('p_yeo') }), man('eun', [10.2, 13.2], { when: g => ph(g) === 5 && !!g.flag('p_eun') }), man('do', [11.6, 11.8], { when: g => ph(g) === 5 && !!g.flag('p_eun') }),
          man('yeo', [8.4, 13], { when: at(9), face: 'up' }), man('kang', [22.6, 14.6], { when: at(9), face: 'up' }), man('eun', [19.4, 19], { when: at(9), face: 'right' }), man('do', [20.8, 19], { when: at(9), face: 'left' }), man('king', [11, 14.4], { when: at(9), face: 'up' }),
          man('king', [10.9, 13.7], { when: from(10), face: 'down' }), man('bori', [9, 22.6], { when: g => ph(g) !== 6 && ph(g) !== 7 && ph(g) !== 8 && ph(g) !== 9 }), man('bori', [18.6, 20.2], { when: at(9), face: 'up' }),
          man('v2', [11.6, 17.6], { when: g => ph(g) !== 9, wander: 1.2 }), man('v2', [12.4, 17], { when: at(9), face: 'up' }), man('danu', [20.6, 21.4], { when: g => ph(g) !== 9, wander: 2, speed: 2 }), man('danu', [20.2, 16.6], { when: at(9), face: 'up' })
        ],
        events: [
          { id: 'stand', obj: 'stand', at: SPOT.stand, r: 1.5, label: '보기', when: g => ph(g) <= 5, run: g => ph(g) < 2 && !g.flag('met') ? crowd(g) : play(g, ph(g) === 2 || ph(g) === 3 ? '지붕이 있던 자리다. 빨랫줄만 남았다.' : '용사가 12년 동안 서 있던 자리다. 작은 지붕이 얼굴에 그늘을 만든다.') },
          { id: 'quilt', obj: 'quilt', at: [16.5, 17], label: '줍기', r: 1.8, when: g => ph(g) < 2 && !g.flag('met'), run: crowd },
          rest('village', [13, 14.2], { when: g => ph(g) <= 4 || ph(g) >= 9, run: async g => { g.heal(); await g.fx('heal', 'hero'); if (ph(g) >= 10) { await play(g, '몸이 가벼워졌다. 수정은 네 사람이 다시 들고 왔다. 이번엔 골렘이 들었다.'); await g.save(); } else await play(g, '몸이 가벼워졌다.\n「저장할 수 없습니다. 마지막 싸움이 끝나지 않았습니다.」'); } }),
          { id: 'stone5', obj: 'save_crystal', at: [13, 14.2], label: '들기', when: at(5), run: async g => joined(g) < 3 ? play(g, `어른 넷은 있어야 들 수 있겠다. 지금은 나까지 ${joined(g) + 1}명.`) : persuade.mo(g) },
          { id: 'golem', obj: 'golem_sit', at: [27.8, 12.5], label: '말 걸기', r: 2.4, when: from(10), run: say('머리 위에 새가 앉아 있다.\n골렘: 앉아 있다.') },
          thing('marks', [20.6, 14], '같은 자리에 줄을 하도 여러 번 그어서 나무가 깊이 파였다. 맨 아래에 "모래"라고 적혀 있다.', { when: g => ph(g) < 10 }), thing('marks2', [20.6, 14], '깊이 파인 자국 위에, 새 줄이 하나 있다. 손가락 한 마디만큼 위다.', { when: from(10) }),
          { id: 'block', rect: [0.8, 13.4, 1.6, 4], when: g => ph(g) === 1 && !g.flag('met'), run: g => back(g, 1.6, 0, '임시: 일단 이 이불부터 어떻게 하자.') }, { id: 'block2', rect: [29.6, 13.4, 1.6, 4], when: g => ph(g) === 1 && !g.flag('met'), run: g => back(g, -1.6, 0, '임시: 일단 이 이불부터 어떻게 하자.') },
          { id: 'block3', rect: [15, 0.8, 3, 1.6], when: at(1), run: g => back(g, 0, 1.6, g.flag('met') ? '임시: 맨손으로 마왕성에 갈 수는 없지. 밀린 일부터 하자.' : '임시: 일단 이 이불부터 어떻게 하자.') }
        ],
        signs: [
          { at: [16.5, 17.9], obj: 'sign', when: g => ph(g) < 10, text: '「용사. 작동 안 함. 만지지 마시오. (빨래는 됨)」' }, { at: [16.5, 16.6], obj: 'sign', when: from(10), text: '「용사. 퇴근함.」' },
          { at: [20.6, 11.9], when: g => ph(g) < 10, text: ['「오늘은 4,380일째 저녁입니다. (모래가 셈)」', '「용사에게 낙서하지 말 것. 특히 단우.」'] }, { at: [20.6, 11.9], when: from(10), text: ['「오늘 할 일」 아래에 줄이 하나 더 있다. 「내일 할 일」', '「여관 2층, 마왕 1인. 조식 포함.」'] },
          { at: [18.8, 4], obj: 'sign', text: '「마왕성. 걸어서 5분.」' }, { at: [11.2, 23], obj: 'sign', when: g => ph(g) < 10, text: '「오늘만 반값!」 글씨 위에 글씨를 하도 덧써서 두께가 있다.' }, { at: [11.2, 23], obj: 'sign', when: from(10), text: '「정가!」' },
          { at: [22.4, 14], obj: 'sign', when: from(10), text: '「맡긴 검은 제때 찾아갈 것.」' }, { at: [2.6, 13.2], obj: 'sign', text: '「← 버섯숲」' }, { at: [29.4, 13.2], obj: 'sign', text: '「폐광 →」' }
        ]
      },
      inn: {
        name: '여관', layout: inn, onEnter: enter(), exits: [door([6.5, 12.1, 2, 0.9], 'village', [6.8, 12.9], 'down')],
        npcs: [man('yeo', [8.6, 4.8], { when: g => ph(g) !== 9 && !(ph(g) === 5 && g.flag('p_yeo')) && (ph(g) < 6 || ph(g) > 8), face: 'down' }), guest('fisher', [2.4, 7.4], 'right', g => ph(g) >= 10 ? '아침 메뉴가 따로 있대요.' : g.quest('soup') === 99 ? '짜지만 맛있습니다.' : '냄새는 좋습니다. 12년째요.'), guest('healer', [12, 7.8], 'left', g => ph(g) >= 10 ? '푹 잤어요. 이게 자는 거였죠.' : g.quest('soup') === 99 ? '한 그릇 더 될까요. 물이랑요.' : '숟가락은 들고만 있어요. 팔이 좀 굵어졌네요.'), guest('ranger', [2.4, 10.8], 'right', g => ph(g) >= 10 ? '오늘은 어디로 갈까요.' : g.quest('soup') === 99 ? '다 먹고도 앉아 있을 겁니다. 여기가 좋아서요.' : '바쁜 건 아닙니다.')],
        events: [thing('stool', [7, 5.6], g => ph(g) >= 10 ? '솥이 비어 있다. 깨끗이 닦여 있다.' : g.quest('soup') === 99 ? '버섯 냄새가 난다. 조금 짜다.' : '수프가 12년째 끓고 있다. 버섯만 없다.', { label: '솥 보기' })]
      },
      /* 대장간: 일 느린 척하는 집이라 화로가 꺼져 있다. 검을 찾은 뒤 손을 봐 줄 때만 불이 붙는다 */
      smith: {
        ...K.indoor('smithy', { out: ['village', [25.8, 12.9], 'down'], name: '강철의 대장간', without: ['forge', 'barrel'], add: [['stool', 9.2, 9.4], ['rug_blue', 7, 9.4]], keeper: null, goods: null, forge: null }),
        onEnter: enter(),
        npcs: [man('kang', [10.4, 5], { when: g => ph(g) >= 1 && ph(g) <= 5 && !g.flag('p_kang') || ph(g) >= 10, face: 'down' })],
        events: [
          { id: 'counter', rect: [8.2, 6.25, 4.4, 1.5], on: 'action', label: '대화', when: g => ph(g) >= 1 && ph(g) <= 5 && !g.flag('p_kang') || ph(g) >= 10, run: g => T.kang(g) },
          thing('forge_cold', [3.4, 4.3], '꺼진 화로다. 재까지 깨끗이 쓸어 담아 두었다. 12년째 바쁜 집치고는.', { id: 'cold', r: 2.4, when: g => !(g.flag('lit') && ph(g) < 4 || ph(g) >= 10) }),
          thing('forge', [3.4, 4.3], g => ph(g) >= 10 ? '아침부터 불이 붙어 있다. 오늘은 퇴근 시간이 있다.' : '불이 잘도 탄다.', { id: 'hot', r: 2.4, when: g => g.flag('lit') && ph(g) < 4 || ph(g) >= 10 }),
          { id: 'wall', at: [7.2, 2.6], r: 1.3, label: '보기', run: say(g => g.quest('sword') === 99 ? '검이 걸려 있던 자리에 못만 남아 있다.' : '연장이 크기대로 걸려 있다. 손잡이가 하나같이 반들반들하다.') }
        ]
      },
      wood: {
        name: '버섯숲', layout: wood, onEnter: enter(camp('wood', [wood.entry[0], 28.6])), exits: [door([wood.entry[0] - 1.5, 31.2, 3, 0.8], 'village', [2.6, 15.5], 'right')],
        monsters: [{ type: 'slime', at: [15.6, 24], range: 2 }, { type: 'slime', at: [16, 18.6], count: 3, range: 3 }, { type: 'mush', at: [11.6, 17.4], range: 2 }, { type: 'mush', at: [7, 14], count: 2, range: 3 }, { type: 'mush', at: [15.6, 9.6], count: 2, range: 3 }, { type: 'boar', at: [14.4, 4.4], range: 2, respawn: 0 }],
        chests: [{ id: 'armor', at: [12.8, 2.6], item: 'armor' }, { id: 'pot', at: [22.6, 14.8], item: 'potion', count: 2 }],
        signs: [{ at: [15.4, 28.2], obj: 'sign', text: '「걸어 다니는 버섯은 버섯이 아닙니다. 쓰러뜨리면 버섯입니다.」' }],
        events: [
          { id: 'first', rect: [11, 25.4, 9, 1.2], once: true, run: say('임시: 이건 알지. 처음 나오는 애. 제일 약한 애.\n임시: …근데 맞으면 진짜로 아프겠지, 이거.') },
          { id: 'ouch', rect: [11, 19.6, 9, 1.4], once: true, when: g => ph(g) < 4 && g.state.hp < g.stat('maxhp'), run: say('임시: …아파. 진짜로 아파.') },
          { id: 'field', obj: 'basket', at: [9.4, 13.2], label: '살펴보기', run: say('다 자란 버섯이 가득하다. 여관에서 쓰는 바구니와 작은 발자국이 있다. 새것이다.\n임시: 버섯이 이렇게 많은데.\n임시: 바구니도 있고, 발자국도 새것이고.\n임시: 여울 씨는 왜 직접 안 캤지?') }
        ]
      },
      oldroad: {
        name: '옛 광산길', layout: oldroad, onEnter: enter(camp('oldroad', oldroad.gates.west.at)), exits: [{ ...K.gate(oldroad.gates.west, 'village', { at: [29.2, 15.5], face: 'left' }) }, { ...K.gate(oldroad.gates.north, 'mine', { at: [14.5, 25.6], face: 'up' }) }],
        npcs: [{ id: 'miner', sprite: 'rogue', name: '광부', at: oldroad.stops.find(s => s.id === 'cart').at, face: 'down', when: g => ph(g) !== 9, talk: miner }],
        monsters: [{ type: 'slime', at: oldroad.spots[Math.floor(oldroad.spots.length * 0.55)], range: 2 }],
        chests: [{ id: 'nook', at: oldroad.nook, gold: 40 }],
        signs: [{ at: oldroad.sign, obj: 'sign', text: '「폐광. 걸어서 5분. 수레 끌고 가면 12년.」 뒷줄은 나중에 누가 덧썼다.' }],
        events: [{ id: 'fire', at: oldroad.stops.find(s => s.id === 'camp').at, label: '쉬기', run: async g => { g.heal(); await g.fx('heal', 'hero'); await play(g, ph(g) >= 10 ? '몸이 가벼워졌다.\n모닥불이 드디어 밤을 한 번 지냈다. 할 일을 다 해서 불씨가 작다.' : '몸이 가벼워졌다.\n밤이 되면 쓰려고 피운 모닥불이다. 12년째 밤이 안 와서 아무도 못 끄고 있다.'); } }]
      },
      mine: {
        name: '폐광', layout: mine, onEnter: enter(camp('mine', [14.5, 24.6])), exits: [door([13, 27.2, 3, 0.8], 'oldroad', oldroad.gates.north.at, 'down'), door([17, 0, 2, 0.7], 'village', [28, 13.8], 'down')],
        monsters: [{ type: 'bat', at: [12, 18.6], count: 2, range: 3, respawn: 0 }, { type: 'skeleton', at: [10.4, 10.6], range: 3, hp: 16, respawn: 0 }, { type: 'bat', at: [20, 14.6], range: 2, respawn: 0 }],
        chests: [{ id: 'pot', at: [6, 13.2], item: 'potion', count: 2 }, { id: 'gold', at: [21.4, 9], gold: 60 }],
        signs: [{ at: [12.6, 13.4], obj: 'sign', text: ['「여기 골렘으로 발판 누르고 안쪽 문 열면 됨.」 용사의 글씨다.', '「골렘은 나중에 풀어 줄 것. ← 까먹지 말기」', '…아. 아, 안 돼.'] }],
        events: [
          rest('mine', [16.4, 13.4]),
          { id: 'golem', obj: 'golem_up', at: [17.6, 6.3], label: '말 걸기', r: 2.4, when: g => !fighting && (ph(g) >= 4 ? !g.flag('stone') : !g.flag('golem')), run: async (g, o) => { if (ph(g) < 4) return boss1(g); await play(g, '골렘: 밟고 있으라고 했다.\n임시: 네. 제가요. 잠깐만요.\n옆에 있던 바위를 밀어 발판 위에 올렸다.'); if (o) g.objSwap(o, 'rock3'); g.sound('rock'); await g.shake(2, 0.4); g.set('stone'); await play(g, '골렘: 너는 처음 보는데 좋은 녀석이다.\n임시: …처음이 좋았어야 했는데.\n골렘은 산책을 하러 나갔다.'); } },
          { id: 'golem2', obj: 'golem_sit', at: [20.2, 6.4], label: '말 걸기', r: 2.4, when: g => ph(g) < 4 && !!g.flag('golem'), run: say('골렘: 앉아 있다.') },
          { id: 'meet', rect: [13, 7.6, 7.6, 1.2], when: calm(g => ph(g) < 4 && !g.flag('golem')), run: boss1 },
          thing('gate_open', [18, 3.8], '문이 열려 있다. 발판과 이어진 문이다.', { id: 'gate', r: 0.5, when: g => !g.flag('shut') || !!g.flag('lever') }), { id: 'gate2', obj: 'gate', at: [18, 3.8], label: '살펴보기', when: g => !!g.flag('shut') && !g.flag('lever'), run: say('굳게 닫혀 있다. 옆에 레버가 있다.') },
          { id: 'lever', obj: 'lever', at: [15.2, 5.6], label: '당기기', when: g => !!g.flag('golem') && !g.flag('lever'), run: async (g, o) => { g.objSwap(o, 'lever_on'); g.set('lever'); g.sound('door'); await g.shake(); await play(g, '철컥. 안쪽 문이 열렸다.\n임시: …처음부터 레버가 있었네.\n임시: 골렘한테는 말하지 말자.'); await g.warp('mine', [15.4, 6.8], 'right'); } },
          { id: 'ore', obj: 'rock1', at: [17.5, 1.9], label: '캐기', r: 1.7, when: g => ph(g) < 4 && !g.flag('ore'), run: async (g, o) => { g.set('ore'); g.objRemove(o); g.sound('rock'); await g.give('ore'); if (g.quest('sword') === 1) g.quest('sword', 2); goal(g, 3); await play(g, '바로 앞에 바깥으로 나가는 길이 있다. 마을까지 지름길이다.'); } }
        ]
      },
      bridge: {
        name: '노을 다리', layout: bridge, onEnter: enter(), exits: [door([11, 27.2, 3, 0.8], 'village', [16.5, 2.4], 'down'), { ...door([11.9, 3.6, 1.2, 0.9], 'hall', [13.5, 27.4], 'up'), when: at(3) }],
        npcs: [man('eun', [11.4, 21], { when: g => ph(g) < 6 && !g.flag('p_eun'), face: 'up' }), man('do', [13.6, 6.6], { when: g => ph(g) < 6 && !g.flag('p_eun'), face: 'down' }), man('eun', [11.9, 14.3], { when: from(10), face: 'up' }), man('do', [11.9, 11.7], { when: from(10), face: 'down' })],
        signs: [{ at: [11.9, 13], obj: 'meal', when: from(10), text: '다리 한가운데에 아침상이 차려져 있다. 접시가 둘, 달걀이 둘.' }, { at: [16.6, 21.4], obj: 'sign', text: '「마왕성 방문객께: 다리에서 뛰지 마세요.」' }, { at: [10.6, 5.6], obj: 'sign', when: from(10), text: '「휴가 중입니다. 해골 일동」' }],
        events: [
          { id: 'front', obj: 'gate', at: [12.5, 4], label: '정문', r: 1.5, when: g => ph(g) !== 3, run: say(g => ph(g) >= 10 ? '정문이 닫혀 있다. 다들 휴가를 갔다.' : ph(g) >= 4 ? '정문은 닫혀 있다. 하지만 옆문이 열려 있다는 걸 안다.' : '정문이 닫혀 있다.') },
          thing('gate_open', [12.5, 4], '정문이 활짝 열려 있다.', { id: 'front3', r: 0.6, when: at(3) }),
          { id: 'side', obj: 'gate_open', at: [16, 4], label: '옆문', r: 1.6, run: async g => { const p = ph(g); if (p >= 10) return play(g, '옆문은 오늘도 열려 있다. 안에는 아무도 없다.'); if (p < 4) return play(g, '옆문이다. 열려 있다.\n임시: 마지막 싸움에 옆문으로 가는 용사가 어디 있어.'); if (p === 4) await play(g, '임시: 여기 있네, 그 용사.'); await g.warp('throne', [10, 19.4], 'up'); } }
        ]
      },
      hall: {
        name: '마왕성 회랑', layout: hall, onEnter: enter(camp('hall', [13.5, 27.6])), exits: [{ ...door([12, 29.2, 3, 0.8], 'bridge', [12.5, 6.6], 'down'), when: g => ph(g) < 7 }, door([18.3, 5.6, 2.4, 1.3], 'throne', [10, 19.4], 'up')],
        npcs: [man('mo', [20.8, 8.8], { when: at(7), face: 'left', talk: say('모래: 얼굴에 먼지 묻었어요. 됐다. 다녀오세요.') })],
        monsters: [{ type: 'imp', at: [8.4, 12], range: 2, hp: 16, respawn: 0, when: g => ph(g) === 3 }, { type: 'imp', at: [12.8, 12], range: 2, hp: 16, respawn: 0, when: g => ph(g) === 3 }, { type: 'bat', at: [18.6, 11.6], range: 2, respawn: 0, when: g => ph(g) === 3 }],
        chests: [{ id: 'pot', at: [7.2, 23.2], item: 'potion_big', count: 2 }, { id: 'boots', at: [22.8, 26], item: 'boots', obj: 'chest_red' }],
        signs: [
          { at: [13, 22.4], obj: 'noticeboard', text: ['「근무표. 12년째 같은 조.」', '맨 밑에 작게 적혀 있다. 「휴가 신청: 해 지면」'] }, { at: [10.4, 27.4], obj: 'sign', text: '「침입자 여러분께. 신발은 털고 들어와 주세요. 회랑 담당 백.」' },
          { at: [10.5, 7.6], obj: 'portrait2', text: ['마왕의 초상화가 셋 걸려 있다. 「연습 1」, 「연습 2」, 「연습 3」.', '셋 다 어색하게 웃고 있다.'] }
        ],
        events: [
          { id: 'menu', obj: 'sign', at: [20, 26], label: '읽기', run: say('「마왕의 식단표」\n월 저녁. 화 저녁. 수 저녁. 목 저녁. 금 저녁. 토 저녁. 일 저녁.') },
          { id: 'cards', obj: 'cards', at: [14.9, 24.4], label: '보기', r: 1.9, run: say('카드가 엎어져 있다. 한 판이 12년째 안 끝난 모양이다.') },
          { id: 'b1', obj: 'player', at: [13.4, 24.4], label: '말 걸기', when: calm(g => ph(g) === 3 && !g.flag('hall1')), run: greet }, { id: 'b2', obj: 'player', at: [16.4, 24.4], label: '말 걸기', when: calm(g => ph(g) === 3 && !g.flag('hall1')), run: greet }, { id: 'b3', obj: 'player', at: [14.9, 23.5], label: '말 걸기', when: calm(g => ph(g) === 3 && !g.flag('hall1')), run: greet },
          { id: 'greet', rect: [10, 25.6, 7, 1.2], when: calm(g => ph(g) === 3 && !g.flag('hall1')), run: greet },
          rest('hall', [21.2, 7.4]), { id: 'big', rect: [17, 8.6, 5, 1], once: true, when: at(3), run: say('임시: 회복하는 곳이 있고, 계단이 크다. 이 뒤가 보스다. 이건 안 변하는구나.') }
        ]
      },
      throne: {
        name: '옥좌의 방', layout: throne, onEnter: enter(async g => { if (ph(g) !== 7) return; await g.wait(0.9); g.heal(); await finale(g); }), exits: [{ ...door([9, 21.2, 2, 0.8], 'hall', [19.5, 8.4], 'down'), when: g => ph(g) <= 3 }, { ...door([9, 21.2, 2, 0.8], 'bridge', [15.4, 6.2], 'down'), when: at(4, 5) }],
        npcs: [
          man('king', [10, 6.4], { when: g => ph(g) <= 3, face: 'up' }), man('king', [11.6, 11.2], { when: at(4, 5), face: 'left' }), man('king', [10, 8], { when: at(6), face: 'down' }), man('king', [8, 6.6], { when: at(7), face: 'down' }), man('king', [7.2, 9.4], { when: at(8), face: 'right' }),
          ...[['yeo', [6, 10], 'right'], ['kang', [5.6, 12], 'right'], ['eun', [6.2, 16.2], 'right'], ['do', [5.4, 17.4], 'right'], ['han', [14.4, 9.6], 'left'], ['bori', [14.6, 12], 'left'], ['v2', [14, 16.2], 'left'], ['danu', [13.4, 17.8], 'left'], ['mo', [12.3, 12.8], 'left']].map(([id, p, face]) => man(id, p, { when: at(6, 7, 8), face }))
        ],
        events: [
          { id: 'boss', rect: [7, 9.4, 6, 1.4], when: calm(at(3)), run: boss2 }, { id: 'teatime', rect: [6.4, 12.4, 8, 1.2], when: at(4), run: tea },
          { id: 'teaset', obj: 'teatable', at: [10, 11.4], label: '보기', when: at(4, 5), run: g => ph(g) === 4 ? tea(g) : play(g, '차가 식어 있다. 마왕이 다시 끓이겠다고 한다.') },
          thing('cushion', [10, 7.4], '방석이다. 마왕이 쓰러지기 좋은 폭신함이다.', { id: 'pad', when: at(6, 7, 8) }),
          { id: 'crystal', obj: 'crystal', at: [10, 10.8], label: '손 대기', when: at(6, 7, 8), run: async g => { if (ph(g) === 8) await question(g); } },
          { id: 's1', obj: 'bones_a', at: [6.4, 14], label: '말 걸기', when: at(6, 7, 8), run: say('해골: 저희 휴가 신청서 낼 데가 이제 생겼어요.') }, { id: 's2', obj: 'bones_b', at: [13.6, 14], label: '말 걸기', when: at(6, 7, 8), run: say('해골: 감동이라 뼈가 다 떨리네요.') }
        ]
      }
    })
  };
};
