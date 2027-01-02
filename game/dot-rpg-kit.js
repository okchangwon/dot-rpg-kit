/*
Dot RPG Kit 0.1.0 https://github.com/okchangwon/dot-rpg-kit
Art, sound and map data: CC0 1.0 / Code: MIT License below

MIT License

Copyright (c) 2026 okchangwon

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
associated documentation files (the "Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the
following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial
portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
(() => {
"use strict";
/* ───────── 공용 도구: 팔레트, 난수, 도트 도화지 ───────── */
const TILE = 16;
const hexRGB = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function mk(w, h) { const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }); return c; }
function cx(c) { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return g; }

// 어두움 → 밝음. 그늘은 청보라, 빛은 노랑 쪽으로 색상이 움직인다
const RAMP = {
  grass: ['#24504f', '#326a51', '#438050', '#5b9a4f', '#7cb253', '#a9ca61', '#d5e07f'],
  dirt:  ['#523a4a', '#74504f', '#987056', '#b99164', '#d6b67c', '#ecd69c'],
  stone: ['#413f5e', '#5f5f7e', '#80839a', '#a3a5aa', '#c8c2b4', '#e6dec6', '#fbf5de'],
  wood:  ['#33203a', '#533043', '#7a4848', '#a56a4e', '#cc9560', '#eac286'],
  plas:  ['#7d6786', '#ab8d98', '#d3b9a9', '#efdcbd', '#fff3d8'],
  blue:  ['#202850', '#2d4173', '#3f6296', '#5b89b5', '#88b7cf', '#c0e0dd'],
  red:   ['#451d3c', '#702d49', '#a1434c', '#cb654f', '#e89560', '#ffc985'],
  straw: ['#46303f', '#694845', '#936b48', '#bc9450', '#deba67', '#f5df94'],
  teal:  ['#1b3547', '#245257', '#327568', '#4f9a76', '#83c087', '#c4e2a2'],
  leaf:  ['#1c3a48', '#28564f', '#38744c', '#539648', '#83b84d', '#c3da6d'],
  pine:  ['#152f42', '#1c4a50', '#286356', '#3f8059', '#6ba062', '#a5c47a'],
  pink:  ['#5c2f5a', '#8c4472', '#c4668c', '#e693a9', '#f9c3c6', '#fff0e4'],
  water: ['#1f3f6e', '#2a5c8c', '#3a80a6', '#5aa8bd', '#92d2d0', '#dff7ea']
};
for (const k in RAMP) RAMP[k] = RAMP[k].map(hexRGB);
const BLACK = [0, 0, 0];

/* 결정적 난수와 값 노이즈 */
const hash = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vnoise(x, y, s) { const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return (hash(X, Y, s) * (1 - u) + hash(X + 1, Y, s) * u) * (1 - v) + (hash(X, Y + 1, s) * (1 - u) + hash(X + 1, Y + 1, s) * u) * v; }
const clampi = (v, a, b) => v < a ? a : v > b ? b : v;

const FLOOR = -9999;
class Px { // 한 번만 쓰는 도트 도화지 (불러올 때만 사용)
  constructor(w, h, deep) { this.w = w; this.h = h; this.im = new ImageData(w, h); this.d = this.im.data; this.k = NaN; this.z = deep ? new Float32Array(w * h).fill(NaN) : null; }
  at(y) { this.k = y; return this; } // 이펙트: 지금부터 찍는 점이 서 있는 땅의 줄. FLOOR면 바닥에 깔린 것
  set(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const o = (y * this.w + x) * 4; this.d[o] = c[0]; this.d[o + 1] = c[1]; this.d[o + 2] = c[2]; this.d[o + 3] = 255; if (this.z) this.z[o >> 2] = this.k; }
  a(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[(y * this.w + x) * 4 + 3]; }
  clr(x, y) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[(y * this.w + x) * 4 + 3] = 0; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  art(x, y, rows, map) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (map[r[i]]) this.set(x + i, y + j, map[r[i]]); }); }
  outline(c, lit) { const o = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.a(x, y)) { if (this.a(x, y - 1) || this.a(x - 1, y)) o.push(x, y, 0); else if (this.a(x, y + 1) || this.a(x + 1, y)) o.push(x, y, 1); } for (let i = 0; i < o.length; i += 3) this.set(o[i], o[i + 1], o[i + 2] && lit ? lit : c); return this; }
  canvas() { const c = mk(this.w, this.h); cx(c).putImageData(this.im, 0, 0); return c; }
}

const surf = (w, h) => { const c = mk(w, h); return [c, cx(c)]; };
/* ───────── Languages ─────────
   Text in the source is English. Korean, Japanese and Simplified Chinese are tables in DICT (09-lang-*.js); add another with KIT.addLanguage('fr', { … }).
   tools/pack.py leaves out the tables a game doesn't use
   tr('Save')            engine text → the current language
   tr`Slot ${n}`         text with values. The table key is 'Slot {0}'
   tr({ en, ko })        story text written in several languages → the current one
   Anything without a translation is shown as it is, so a story in a single language can just use plain strings */
const LANGS = { en: 'English', ko: '한국어' }, DICT = {}, onLang = []; let LANG = 'en', appLangs = null;
const isL10n = o => !!o && typeof o === 'object' && !Array.isArray(o) && (LANG in o || 'en' in o || Object.keys(LANGS).some(k => k in o));
const lookUp = s => { const D = DICT[LANG]; if (!D) return s; if (Object.prototype.hasOwnProperty.call(D, s)) return D[s]; const m = /^(.*\D) ?(\d+)$/.exec(s); if (!m) return s; const b = m[1].trimEnd(); return Object.prototype.hasOwnProperty.call(D, b + ' ') ? D[b + ' '] + m[2] : Object.prototype.hasOwnProperty.call(D, b) ? D[b] + ' ' + m[2] : s; };
/* STORY.words: a story written in one language, with its translations in a table beside it: { en: { '안녕': 'Hello' } } */
let WORDS = null; const inWords = x => { const W = WORDS && WORDS[LANG]; return W && Object.prototype.hasOwnProperty.call(W, x) ? W[x] : undefined; };
const useWords = s => { WORDS = s && s.words || null; };
/* The hero's name is kept in the save as it was first shown, so find what it was written as and translate that */
function sameName(n, h) { if (isL10n(h) && Object.values(h).includes(n)) return tr(h); for (const l in WORDS || {}) for (const k in WORDS[l]) if (k === n || WORDS[l][k] === n) return tr(k); return n; }
function tr(x, ...v) { if (typeof x === 'string') { const w = inWords(x); return w !== undefined ? w : LANG === 'en' ? x : lookUp(x); } if (x && x.raw) { let k = x[0]; for (let i = 1; i < x.length; i++) k += `{${i - 1}}` + x[i]; const s = LANG === 'en' ? k : lookUp(k); return s.replace(/\{(\d+)\}/g, (_, i) => v[i]); } if (isL10n(x)) { const r = x[LANG] !== undefined ? x[LANG] : x.en !== undefined ? x.en : x[Object.keys(LANGS).find(k => k in x)]; return r; } return x; }
const trAll = x => [].concat(tr(x)).map(s => tr(s));   // one or several lines
/* Make a name follow the language: o.name is translated every time it is read, o.name$ is what was written */
function lz(o, ...ks) { for (const k of ks) { let raw = Object.getOwnPropertyDescriptor(o, k + '$') ? o[k + '$'] : o[k]; if (raw === undefined) continue; Object.defineProperty(o, k + '$', { get: () => raw, enumerable: false, configurable: true }); Object.defineProperty(o, k, { get: () => tr(raw), set: v => { raw = v; }, enumerable: true, configurable: true }); } return o; }
/* Fixed text on the page: remember the English once, then rewrite it on every change */
const domText = []; function trDOM(root, skip) { const has = s => { const t = s.trim(); return t && Object.values(DICT).some(D => t in D); }, w = document.createTreeWalker(root, 5, n => n === skip || /^(SCRIPT|STYLE)$/.test(n.nodeName) ? 2 : 1); for (let n = w.nextNode(); n; n = w.nextNode()) { if (n.nodeType === 3) { if (has(n.data)) { const s = n.data; domText.push(() => { n.data = s.replace(s.trim(), () => tr(s.trim())); }); } } else for (const a of ['aria-label', 'placeholder', 'alt']) { const s = n.getAttribute(a); if (s && has(s)) domText.push(() => n.setAttribute(a, tr(s))); } } }
const guessLang = t => /[가-힣]/.test(t) ? 'ko' : /[ぁ-んァ-ヶ]/.test(t) ? 'ja' : /[一-鿿]/.test(t) ? 'zh' : 'en';
const storyLangs = s => s && s.languages && s.languages.length ? s.languages : [guessLang(JSON.stringify(s && s.title || ''))];
/* ?lang=en at the end of the address picks the language, so a link can choose it */
const urlLang = () => { try { return new URLSearchParams(location.search).get('lang'); } catch (e) { return null; } };
function firstLang(list) { let k = urlLang(); if (list.includes(k)) return k; k = null; try { k = localStorage.getItem('dot-rpg-kit-lang'); } catch (e) { } if (list.includes(k)) return k; for (const n of navigator.languages || [navigator.language || 'en']) { if (list.includes(n)) return n; if (list.includes(n.slice(0, 2))) return n.slice(0, 2); } return list[0]; }
function setLang(l, keep) { LANG = l; document.documentElement.lang = l === 'zh' ? 'zh-Hans' : l; for (const f of domText) f(); for (const f of onLang) f(l); if (keep) { try { localStorage.setItem('dot-rpg-kit-lang', l); } catch (e) { } if (urlLang()) try { const u = new URL(location.href); u.searchParams.set('lang', l); history.replaceState(null, '', u); } catch (e) { } } }
function addLanguage(id, words, name) { DICT[id] = { ...(DICT[id] || {}), ...words }; if (name) LANGS[id] = name; else if (!LANGS[id]) LANGS[id] = id; }
/*<lang-ko>*/
/* Korean. Left: the English text in the source. Right: what the player sees */
DICT.ko = {
  'Raon': '라온',
  'Hero, swordsman': '주인공 검사',
  'Seren': '세렌',
  'Mage': '마법사',
  'Bori': '보리',
  'Shopkeeper': '상점 주인',
  'Tori': '토리',
  'Village child': '마을 아이',
  'Doyun': '도윤',
  'Guard': '경비병',
  'Hanul': '한울',
  'Village elder': '촌장',
  'Daon': '다온',
  'Healer': '치유사',
  'Isak': '이삭',
  'Farmer': '농부',
  'Gangcheol': '강철',
  'Blacksmith': '대장장이',
  'Sua': '수아',
  'Noble lady': '귀족 아가씨',
  'Harin': '하린',
  'Wandering rogue': '떠돌이 도적',
  'Danu': '단우',
  'Rascal': '개구쟁이',
  'Raon (red outfit)': '라온 (붉은 옷)',
  'Hero variant': '주인공 변형',
  'Raon (night outfit)': '라온 (밤 옷)',
  'Seren (ice)': '세렌 (얼음)',
  'Mage variant': '마법사 변형',
  'Forest witch': '숲의 마녀',
  'Haru': '하루',
  'Mulgyeol': '물결',
  'Fisher': '낚시꾼',
  'Eunho': '은호',
  'Royal knight': '왕국 기사',
  'Hyeonja': '현자',
  'Wandering scholar': '떠돌이 학자',
  'Yeoul': '여울',
  'Innkeeper': '여관 주인',
  'Sol': '솔',
  'Ranger': '숲지기',
  'Dawn': '새벽',
  'Priest': '사제',
  'Missing body part: ': '부위 없음: ',
  'Missing color ': '색 없음 ',
  'Green Slime': '풀 슬라임',
  'Water Slime': '물 슬라임',
  'Fire Slime': '불 슬라임',
  'Golden Slime': '황금 슬라임',
  'Cave Bat': '동굴 박쥐',
  'Vampire Bat': '흡혈 박쥐',
  'Cap Shroom': '갓버섯',
  'Blue Cap Shroom': '파란 갓버섯',
  'White Ghost': '흰 유령',
  'Shade Ghost': '그늘 유령',
  'Boar': '멧돼지',
  'Snow Boar': '눈멧돼지',
  'Gray Wolf': '회색 늑대',
  'Shadow Wolf': '그림자 늑대',
  'Skeleton': '해골 병사',
  'Golden Skeleton': '황금 해골',
  'Horned Beetle': '투구벌레',
  'Lava Beetle': '용암벌레',
  'Snapper Plant': '덥석풀',
  'Poison Snapper': '독 덥석풀',
  'Goblin': '고블린',
  'Goblin Chief': '고블린 대장',
  'Forest Spider': '숲거미',
  'Striped Spider': '줄무늬 거미',
  'Imp': '꼬마 악마',
  'Frost Imp': '서리 악마',
  'Moss Golem': '이끼 골렘',
  'Lava Golem': '용암 골렘',
  'Thornwood King': '가시숲 왕',
  'Withered King': '메마른 왕',
  'Sunset Wyvern': '노을 비룡',
  'Frost Wyvern': '서리 비룡',
  'Unknown object: ': '없는 오브젝트: ',
  'Nature': '자연',
  'Leafy tree ': '활엽수 ',
  'Maple tree ': '단풍나무 ',
  'Pine tree ': '침엽수 ',
  'Blossom tree ': '꽃나무 ',
  'Snowy pine ': '눈 덮인 침엽수 ',
  'Dead tree ': '고목 ',
  'Palm tree ': '야자수 ',
  'Cactus': '선인장',
  'Round cactus': '둥근 선인장',
  'Bush ': '덤불 ',
  'Autumn bush': '단풍 덤불',
  'Snowy bush': '눈 덤불',
  'Rock 1': '바위 1',
  'Rock 2': '바위 2',
  'Boulder': '큰 바위',
  'Sandstone': '사암',
  'Ice rock': '얼음 바위',
  'Black rock': '검은 바위',
  'Stump': '그루터기',
  'Log': '통나무',
  'Blue crystal': '푸른 수정',
  'Pink crystal': '분홍 수정',
  'Green crystal': '녹색 수정',
  'Purple crystal': '보라 수정',
  'Giant red mushroom': '큰 붉은 버섯',
  'Giant blue mushroom': '큰 푸른 버섯',
  'Reeds': '갈대',
  'Water lily': '수련',
  'Tall grass': '키 큰 풀',
  'Flower patch': '꽃 무더기',
  'Bone pile': '뼈 무더기',
  'Blue': '파란',
  'Red': '붉은',
  'Green': '초록',
  'Purple': '보라',
  'Buildings': '건물',
  ' tiled house': ' 기와집',
  ' gabled house': ' 박공집',
  'Thatched cottage': '초가집',
  'Shop': '상점',
  'Inn': '여관',
  'Smithy': '대장간',
  'Adventurers\' guild': '모험가 조합',
  'Stone tower': '돌탑',
  'Windmill': '풍차',
  'Sandy': '모래색',
  ' tent': ' 천막',
  'Props': '소품',
  'Street lamp': '가로등',
  'Fence (across) ': '울타리 가로 ',
  'Fence (down)': '울타리 세로',
  'Barrel': '나무통',
  'Apple crate': '사과 상자',
  'Grain crate': '곡식 상자',
  'Bench': '벤치',
  'Signpost': '팻말',
  'Training dummy': '훈련용 허수아비',
  'Post': '말뚝',
  'Cabbage': '양배추',
  'Carrot': '당근',
  'Pumpkin': '호박',
  'Crop: ': '작물 ',
  'Fountain': '분수',
  'Wooden crate': '나무 상자',
  'Treasure chest': '보물상자',
  'Red treasure chest': '붉은 보물상자',
  'Blue treasure chest': '푸른 보물상자',
  ' (open)': ' (열림)',
  'Well': '우물',
  'Goddess statue': '여신상',
  ' market stall': ' 노점',
  'Cart': '짐수레',
  'Haystack': '건초 더미',
  ' banner': ' 깃발',
  'Campfire': '모닥불',
  'Mailbox': '우체통',
  'Notice board': '게시판',
  'Anvil': '모루',
  'Witch\'s cauldron': '마녀의 솥',
  'Dungeon': '던전',
  'Wall torch': '벽 횃불',
  'Brazier': '화로',
  'Stone pillar': '돌기둥',
  'Broken pillar': '부러진 기둥',
  'Gravestone': '비석',
  'Cross gravestone': '십자 묘비',
  'Iron gate': '쇠창살 문',
  'Iron gate (open)': '쇠창살 문 (열림)',
  'Lever': '레버',
  'Lever (pulled)': '레버 (당김)',
  'Pressure plate': '발판',
  'Stairs down': '내려가는 계단',
  'Stairs up': '올라가는 계단',
  'Portal': '차원문',
  'Memory crystal': '기억의 수정',
  'Altar': '제단',
  'Coffin': '관',
  'Pale blue': '푸른',
  'Clay': '황토',
  ' pot': ' 항아리',
  'Spike trap': '가시 함정',
  'Cobweb': '거미줄',
  'Indoors': '실내',
  ' bed': ' 침대',
  'Table': '탁자',
  'Round table': '둥근 탁자',
  'Chair': '의자',
  'Stool': '걸상',
  'Bookshelf': '책장',
  'Potion shelf': '물약 선반',
  'Pantry shelf': '식료품 선반',
  'Dresser': '서랍장',
  'Wood': '나무',
  'Stone': '돌',
  ' counter': ' 계산대',
  'Fireplace': '벽난로',
  'Stove': '화덕',
  'Potted plant': '화분',
  ' rug': ' 깔개',
  'Indoor window': '실내 창문',
  'Landscape painting': '풍경화',
  'Weapon rack': '무기 거치대',
  'Ground': '땅',
  'Grassland': '풀밭',
  'Forest floor': '숲 바닥',
  'Dry grass': '마른 풀밭',
  'Leafy ground': '낙엽 바닥',
  'Starlit grass': '별빛 풀밭',
  'Dirt path': '흙길',
  'Furrows': '밭고랑',
  'Swamp mud': '늪 흙',
  'Sand': '모래',
  'Snowfield': '눈밭',
  'Ice sheet': '얼음판',
  'Volcanic ash': '화산재',
  'Hardened lava': '굳은 용암',
  'Cave floor': '동굴 바닥',
  'Gravel': '자갈밭',
  'Floors': '바닥',
  'Cobblestone path': '돌길',
  'Brick road': '벽돌길',
  'Flagstone plaza': '판석 광장',
  'Dungeon floor': '던전 바닥',
  'Mossy ruins': '이끼 낀 유적',
  'Sandstone floor': '사암 바닥',
  'Marble': '대리석',
  'Hardwood floor': '나무 마루',
  'Dark hardwood floor': '어두운 마루',
  'Kitchen tile': '부엌 타일',
  'Straw mat': '짚자리',
  'Red carpet': '붉은 융단',
  'Blue carpet': '푸른 융단',
  'Water': '물',
  'Wooden bridge (down)': '나무다리 (세로)',
  'Wooden bridge (across)': '나무다리 (가로)',
  'Stone bridge': '돌다리',
  'Shallow water': '얕은 물',
  'Lava': '용암',
  'Swamp': '늪',
  'Wall': '벽',
  'Cave wall': '동굴 벽',
  'Brick wall': '벽돌 벽',
  'Castle wall': '성벽',
  'Dungeon wall': '던전 벽',
  'House wall': '집 안 벽',
  'Green wallpaper': '초록 벽지',
  'Log wall': '통나무 벽',
  'Grassy cliff': '풀 절벽',
  'Sandy cliff': '모래 절벽',
  'Snowy cliff': '눈 절벽',
  'Volcanic cliff': '화산 절벽',
  'Ice wall': '얼음 벽',
  'Hedge': '생울타리',
  'Blank': '빈 공간',
  'Potion': '회복 물약',
  'Restores 20 HP': 'HP를 20 회복한다',
  'Large Potion': '큰 회복 물약',
  'Restores 60 HP': 'HP를 60 회복한다',
  'Ether': '마나 물약',
  'Restores 15 MP': 'MP를 15 회복한다',
  'Large Ether': '큰 마나 물약',
  'Restores 40 MP': 'MP를 40 회복한다',
  'Elixir': '엘릭서',
  'Fully restores HP and MP': 'HP와 MP를 모두 채운다',
  'Antidote': '해독제',
  'Bitter, but it settles the stomach': '쌉쌀하지만 속이 편해진다',
  'Wine': '포도주',
  'For grown-ups only': '어른만 마실 수 있다',
  'Apple': '사과',
  'Crisp. Restores 6 HP': '아삭하다. HP 6 회복',
  'Green Apple': '풋사과',
  'Tart. Restores 5 HP': '새콤하다. HP 5 회복',
  'Golden Apple': '황금 사과',
  'It gleams. Restores 100 HP': '반짝인다. HP 100 회복',
  'Bread': '빵',
  'Restores 12 HP': 'HP 12 회복',
  'Cheese': '치즈',
  'Restores 14 HP': 'HP 14 회복',
  'Meat': '고기',
  'Restores 25 HP': 'HP 25 회복',
  'Fish': '물고기',
  'Restores 15 HP': 'HP 15 회복',
  'Red Fish': '붉은 물고기',
  'Restores 22 HP': 'HP 22 회복',
  'Egg': '달걀',
  'Restores 7 HP': 'HP 7 회복',
  'Strawberry Cake': '딸기 케이크',
  'Tastes like a special day': '특별한 날의 맛',
  'Pumpkin Soup': '호박 수프',
  'Warm. Restores 30 HP': '따뜻하다. HP 30 회복',
  'Used in cooking and medicine': '요리와 약에 쓴다',
  'Blue Mushroom': '파란 버섯',
  'Glows faintly at night': '밤에 살짝 빛난다',
  'Herb': '약초',
  'Restores 8 HP. A medicine ingredient': 'HP 8 회복. 약의 재료',
  'Restores 5 HP': 'HP 5 회복',
  'Wooden Sword': '나무 검',
  'For practice': '연습용 검',
  'Iron Sword': '철검',
  'A trusty sword': '믿음직한 검',
  'Golden Sword': '황금 검',
  'A shiny sword': '번쩍이는 검',
  'Frost Sword': '서리 검',
  'The blade is cold': '칼날이 차갑다',
  'Flame Sword': '불꽃 검',
  'A burning greatsword': '뜨거운 대검',
  'Greatsword': '대검',
  'Heavy': '묵직하다',
  'Dagger': '단검',
  'Light and quick': '가볍고 빠르다',
  'Spear': '창',
  'Long reach': '길다',
  'Axe': '도끼',
  'Cuts trees too': '나무도 벤다',
  'Hammer': '망치',
  'For tough enemies': '단단한 적에게',
  'Bow': '활',
  'A ranger\'s bow': '숲지기의 활',
  'Wooden Staff': '나무 지팡이',
  'Strengthens magic': '마법이 강해진다',
  'Flame Staff': '불꽃 지팡이',
  'Greatly strengthens magic': '마법이 크게 강해진다',
  'Star Wand': '별 지팡이',
  'Small but strong': '작지만 강하다',
  'Wooden Shield': '나무 방패',
  'A basic shield': '기본 방패',
  'Iron Shield': '철 방패',
  'Sturdy': '튼튼하다',
  'Royal Shield': '왕국 방패',
  'Engraved with a crest': '문장이 새겨져 있다',
  'Helmet': '투구',
  'Protects your head': '머리를 지킨다',
  'Crown': '왕관',
  'Heavy and bright': '무겁고 빛난다',
  'Leather Armor': '가죽 갑옷',
  'Easy to move in': '움직이기 편하다',
  'Iron Armor': '철 갑옷',
  'Solid': '단단하다',
  'Mage Robe': '마법사 옷',
  'Woven with magic': '마력이 깃든 옷',
  'Red Cape': '붉은 망토',
  'Flutters in the wind': '바람에 휘날린다',
  'Boots': '장화',
  'Quickens your step': '걸음이 빨라진다',
  'Gloves': '장갑',
  'Firms up your grip': '힘이 들어간다',
  'Ruby Ring': '루비 반지',
  'Strengthens attacks': '공격이 강해진다',
  'Sapphire Ring': '사파이어 반지',
  'Necklace': '목걸이',
  'Keeps you safe': '몸을 지켜 준다',
  'Key': '열쇠',
  'It opens something': '무언가를 여는 열쇠',
  'Iron Key': '철 열쇠',
  'An old key': '낡은 열쇠',
  'Red Key': '붉은 열쇠',
  'Warm to the touch': '따뜻한 열쇠',
  'Letter': '편지',
  'A sealed letter': '봉인된 편지',
  'Area Map': '지도',
  'A map of the area': '이 근처의 지도',
  'Scroll': '두루마리',
  'Covered in old writing': '오래된 글이 적혀 있다',
  'Red Book': '붉은 책',
  'A storybook': '이야기책',
  'Blue Book': '푸른 책',
  'Magic for beginners': '마법 입문서',
  'Lantern': '등불',
  'Lights up the dark': '어둠을 밝힌다',
  'Oil Lamp': '등잔',
  'Warm when rubbed': '문지르면 따뜻하다',
  'Bell': '종',
  'Rings clearly': '맑은 소리가 난다',
  'Flute': '피리',
  'Sounds like the wind': '바람 소리가 난다',
  'Hourglass': '모래시계',
  'Time flows on': '시간이 흐른다',
  'Crystal Ball': '예언 구슬',
  'Something shimmers inside': '무언가 비친다',
  'Life Shard': '생명의 조각',
  'Raises max HP by 10': '최대 HP가 10 늘어난다',
  'Star Shard': '별 조각',
  'Raises max MP by 5': '최대 MP가 5 늘어난다',
  'Bomb': '폭탄',
  'Deals 30 damage to nearby enemies': '주변 적에게 30 피해',
  'Old Coin': '옛 금화',
  'Sells for a lot': '비싸게 팔린다',
  'Pouch': '주머니',
  'Ruby': '루비',
  'A red gem': '붉은 보석',
  'Sapphire': '사파이어',
  'A blue gem': '푸른 보석',
  'Emerald': '에메랄드',
  'A green gem': '초록 보석',
  'Amethyst': '자수정',
  'A purple gem': '보라 보석',
  'Diamond': '다이아몬드',
  'The hardest gem': '가장 단단한 보석',
  'Iron Ore': '철광석',
  'Smelts into iron': '제련하면 철이 된다',
  'Gold Ore': '금광석',
  'Smelts into gold': '제련하면 금이 된다',
  'Iron Ingot': '철괴',
  'For making weapons': '무기의 재료',
  'Gold Ingot': '금괴',
  'Dazzling': '눈부시다',
  'Firewood': '장작',
  'Well dried': '잘 마른 나무',
  'Feather': '깃털',
  'Weighs nothing': '가볍다',
  'Phoenix Feather': '불새 깃털',
  'Pleasantly warm': '따뜻하다',
  'Bone': '뼈',
  'Somebody\'s bone': '누군가의 뼈',
  'Fang': '송곳니',
  'Sharp': '날카롭다',
  'Shell': '등껍질',
  'Jelly': '젤리',
  'Squishy': '말랑하다',
  'Spider Silk': '거미 실타래',
  'Very tough': '아주 질기다',
  'World Tree Leaf': '세계수 잎',
  'Faintly fragrant': '은은한 향이 난다',
  'Dragon Scale': '용의 비늘',
  'Fireproof': '불에 타지 않는다',
  'Pickaxe': '곡괭이',
  'Breaks rocks': '돌을 깬다',
  'Fishing Rod': '낚싯대',
  'For the waterside': '물가에서 쓴다',
  'Sword slash': '칼자국',
  'Flame slash': '불꽃 베기',
  'Shadow slash': '어둠 베기',
  'Claw': '할퀴기',
  'Impact': '타격',
  'Blaze': '화염',
  'Explosion': '폭발',
  'Fire pillar': '불기둥',
  'Ice': '얼음',
  'Blizzard': '눈보라',
  'Lightning': '번개',
  'Heal': '치유',
  'Light pillar': '빛기둥',
  'Darkness': '어둠',
  'Poison': '독',
  'Splash': '물보라',
  'Wind': '바람',
  'Level up': '레벨 업',
  'Power up': '강화',
  'Weaken': '약화',
  'Puff of smoke': '연기 퐁',
  'Dust': '흙먼지',
  'Sparkle': '반짝임',
  'Teleport': '순간이동',
  'Shockwave': '충격파',
  'Leaf whirl': '낙엽 회오리',
  'Music note': '음표',
  'Heart': '하트',
  'Surprised': '놀람',
  'Curious': '궁금',
  'Silent': '침묵',
  'Love': '사랑',
  'Singing': '노래',
  'Sleepy': '졸림',
  'Flustered': '당황',
  'Angry': '화남',
  'Idea': '깨달음',
  'Twinkle': '반짝',
  'Money': '돈',
  'Meadow': '초원',
  'Forest': '숲',
  'Autumn forest': '가을 숲',
  'Towns': '마을',
  'Longhouse': '통나무 긴 집',
  'Red townhouse': '붉은 3층집',
  'Blue townhouse': '파란 3층집',
  'Green townhouse': '초록 3층집',
  'House on stilts': '물 위의 집',
  'Mud brick house': '흙벽돌 집',
  'Domed house': '둥근 지붕 집',
  'Warehouse': '창고',
  'Barn': '헛간',
  'Lighthouse': '등대',
  'Chapel': '예배당',
  'Round hut': '둥근 돌집',
  'Mushroom house': '버섯집',
  'Snow house': '얼음집',
  'Manor': '저택',
  'Ruined house': '무너진 집',
  'Snowy cottage': '눈 덮인 집',
  'Snowy gabled house': '눈 덮인 박공집',
  'River town': '강마을',
  'Harbor': '항구',
  'Hillside town': '언덕 마을',
  'Market street': '장터 거리',
  'Forest hamlet': '숲속 마을',
  'Walled town': '성안 마을',
  'Island village': '섬마을',
  'Camp in the ruins': '폐허의 야영지',
  'Road': '길',
  'River crossing': '강을 건너는 다리',
  'Camp': '야영지',
  'Broken cart': '부서진 수레',
  'Jiho': '지호',
  'Hoodie, short hair': '후드티, 짧은 머리',
  'Yuna': '유나',
  'Hoodie, bob': '후드티, 단발',
  'Siwoo': '시우',
  'School uniform, short hair': '교복, 짧은 머리',
  'Arin': '아린',
  'School uniform, bob': '교복, 단발',
  'Dohyeon': '도현',
  'Suit, short hair': '정장, 짧은 머리',
  'Jimin': '지민',
  'Suit, bob': '정장, 단발',
  'Hyeon': '현',
  'Store clerk': '편의점 직원',
  'Mr. Bae': '배 과장',
  'Office worker': '회사원',
  'Modern': '현대',
  'Asphalt': '아스팔트',
  'Distant city': '먼 도시',
  'Road with a center line': '중앙선이 있는 도로',
  'Crosswalk': '횡단보도',
  'Sidewalk': '보도블록',
  'Curb': '연석',
  'Yellow paving': '점자 블록',
  'Concrete': '콘크리트',
  'Light wood floor': '밝은 마룻바닥',
  'Store tiles': '가게 타일',
  'Puddle': '물웅덩이',
  'Papered wall': '벽지 벽',
  'Blue low bed': '파란 낮은 침대',
  'Pink low bed': '분홍 낮은 침대',
  'Computer desk': '컴퓨터 책상',
  'Desk with an old computer': '옛 컴퓨터 책상',
  'Desk chair': '책상 의자',
  'Fridge': '냉장고',
  'Kitchen sink': '싱크대',
  'Washing machine': '세탁기',
  'Drying rack': '빨래 건조대',
  'Low table with cup noodles': '컵라면이 놓인 낮은 탁자',
  'Clothes rail': '옷걸이',
  'TV': '텔레비전',
  'Old TV': '옛 텔레비전',
  'Game console': '게임기',
  'Backpack': '책가방',
  'Pile of books': '책 더미',
  'Poster': '포스터',
  'Window over the city': '도시가 보이는 창',
  'Apartment door': '현관문',
  'Store shelf': '가게 진열대',
  'Drinks cooler': '음료 냉장고',
  'Modern street light': '현대 가로등',
  'Traffic light': '신호등',
  'Vending machine': '자판기',
  'Phone booth': '공중전화 부스',
  'Delivery truck': '배달 트럭',
  'White car': '흰 자동차',
  'Taxi': '택시',
  'Bus stop': '버스 정류장',
  'Utility pole': '전봇대',
  'Bicycle': '자전거',
  'Trash bags': '쓰레기봉투',
  'Table with a parasol': '파라솔 탁자',
  'Guard rail': '가드레일',
  'All-night store': '24시간 편의점',
  'Apartment block': '아파트',
  'Small flats above a shop': '상가 원룸 건물',
  'Old brick flats': '오래된 빌라',
  'Corner shop': '동네 슈퍼',
  'Small flat': '원룸',
  'Night street': '밤거리',
  'Phone': '휴대폰',
  'No signal. 3% battery left': '신호 없음. 배터리 3%',
  'Cup Noodles': '컵라면',
  'Restores 25 HP. Just add hot water': 'HP 25 회복. 뜨거운 물만 있으면 된다',
  'Rice Triangle': '삼각김밥',
  'Restores 18 HP. Open it in order: 1, 2, 3': 'HP 18 회복. 1, 2, 3 순서로 뜯는다',
  'Energy Drink': '에너지 음료',
  'Restores 20 MP. Sleep can wait': 'MP 20 회복. 잠은 나중에',
  'Earphones': '이어폰',
  'The song in them is still playing': '아직 노래가 흘러나온다',
  'ID Card': '사원증',
  'A photo of someone who looks tired': '피곤해 보이는 사람의 사진',
  'Lighter': '라이터',
  'Fire without a spell': '주문 없이 켜는 불',
  'Flashlight': '손전등',
  'A small moon you can switch on': '켜고 끄는 작은 달',
  'Phone vibration': '휴대폰 진동',
  'Car horn': '경적',
  'Typing': '타자 소리',
  'Notice window': '안내 창',
  'Rewind': '되감기',
  'City after midnight': '자정 넘은 도시',
  'Light': '빛',
  'Into the screen': '화면 속으로',
  'Eyes closing': '감기는 눈',
  'Magic circle': '마법진',
  'Roadside shrine': '길가의 여신상',
  'Old ruins': '옛 폐허',
  'Small field': '작은 밭',
  'Roadside stall': '길가의 노점',
  'Roadside graves': '길가의 무덤',
  'Lone windmill': '외딴 풍차',
  'Watchtower': '망루',
  'Snowlands': '설원',
  'Desert': '사막',
  'Swampland': '늪지',
  'Volcano': '화산',
  'Starlit field': '별빛 들판',
  'Cave': '동굴',
  'Lava cave': '용암 동굴',
  'Ice cave': '얼음 동굴',
  'Castle': '성',
  'House': '집 안',
  'Lantern Village': '등불 마을',
  'Piano': '피아노',
  'Electric piano': '전기 피아노',
  'Harp': '하프',
  'Guitar': '기타',
  'Oud': '우드',
  'Celesta': '첼레스타',
  'Concert flute': '플루트',
  'Ocarina': '오카리나',
  'Violin': '바이올린',
  'Strings': '현악 합주',
  'Cello': '첼로',
  'Brass': '금관',
  'Choir': '합창',
  'Double bass': '콘트라베이스',
  'Night in Lantern Village': '등불 마을의 밤',
  'Country road': '들길',
  'Deep forest': '깊은 숲',
  'Dripping cave': '물방울 동굴',
  'Shade': '그늘',
  'Snowflakes': '눈꽃',
  'Sandstorm': '모래바람',
  'Royal hall': '왕의 홀',
  'Warm home': '따뜻한 집',
  'Clash': '격돌',
  'Giant shadow': '거대한 그림자',
  'Farewell': '이별',
  'Victory': '승리',
  'Festival night': '축제의 밤',
  'Secret of the stars': '별의 비밀',
  'Select': '선택',
  'Confirm': '확인',
  'Cancel': '취소',
  'Swing': '휘두르기',
  'Damage': '피해',
  'Defeat': '처치',
  'Coin': '동전',
  'Obtain': '획득',
  'Recover': '회복',
  'Quest chime': '퀘스트 알림',
  'Door': '문',
  'Chest': '상자',
  'Jump': '뛰기',
  'Alert': '경고',
  'Save': '저장',
  'Move': '이동',
  'Footstep': '발소리',
  'Drink': '마시기',
  'Rumble': '바위',
  'Night': '밤',
  'Day': '낮',
  'Sunset': '노을',
  'Max HP': '최대 HP',
  'Max MP': '최대 MP',
  'Attack': '공격',
  'Magic': '마력',
  'Defense': '방어',
  'Speed': '속도',
  'Critical': '치명타',
  'Weapon': '무기',
  'Shield': '방패',
  'Head': '머리',
  'Body': '몸',
  'Accessory': '장신구',
  'Bag': '가방',
  'Stats': '능력',
  'Status': '상태',
  'Skills': '기술',
  'Menu': '메뉴',
  'New': '새 소식',
  'Quests': '퀘스트',
  'Co-op': '함께',
  'Gold': '골드',
  'Slash': '베기',
  'Talk': '대화',
  'Next': '다음',
  'All': '전체',
  'Consumables': '소모품',
  'Gear': '장비',
  'Materials': '재료',
  'Key items': '중요',
  'Fireball': '화염구',
  '{0}×{1}, {2} frames': '{0}×{1}, {2}프레임',
  'Sparring dummy': '맞서는 허수아비',
  'Counter': '계산대',
  'Weapon shop': '무기점',
  'Apothecary': '약방',
  'General store': '잡화점',
  'Swords on the wall': '벽에 건 칼',
  'Shields on the wall': '벽에 건 방패',
  'Armor stand': '갑옷 걸이',
  'Forge': '화로',
  'Cold forge': '꺼진 화로',
  'Quenching tub': '담금질 통',
  'Grindstone': '숫돌',
  'Tools on the wall': '벽에 건 연장',
  'Coal bin': '석탄 통',
  'Drying herbs': '말리는 약초',
  'Alchemy table': '조제 탁자',
  'Room keys': '방 열쇠판',
  'Stacked kegs': '쌓은 술통',
  'Sacks': '자루 더미',
  'Cloth shelf': '옷감 선반',
  'Table with a candle': '촛불 탁자',
  'Every blade here is sharp. Looking for something?': '여기 날은 다 살아 있어. 찾는 거 있어?',
  'Hold it in your hand before you decide.': '손에 쥐어 보고 골라.',
  'Mind the sparks. What do you need?': '불똥 조심하게. 뭐가 필요한가?',
  'Good metal makes good gear.': '좋은 쇠가 좋은 물건이 되지.',
  'Bring me the metal and I\'ll do the rest.': '쇠만 가져오게. 나머지는 내가 하지.',
  'You look tired. Come in, come in.': '피곤해 보이네요. 어서 들어오세요.',
  'Something warm before bed?': '자기 전에 따뜻한 거 드실래요?',
  'Something hurts? Or just being careful?': '어디 아프세요? 아니면 미리 챙기시는 거예요?',
  'Small sips. It works better that way.': '조금씩 드세요. 그래야 잘 들어요.',
  'Welcome! If I have it, it\'s here somewhere.': '어서 오게! 있는 물건이면 어딘가에는 있을 거야.',
  'Show me your goods': '물건을 볼래요',
  'I\'d like something made': '만들거나 강화할래요',
  'A room, please': '방 하나 주세요',
  'Just looking': '그냥 왔어요',
  'A night is {0} gold. Will you stay?': '하룻밤에 {0}골드예요. 쉬어 가실래요?',
  'I\'ll stay': '쉬어 갈래요',
  'Not tonight': '다음에 올게요',
  'You\'re a little short. Come back any time.': '조금 모자라네요. 언제든 다시 오세요.',
  'Sleep well.': '편히 주무세요.',
  'Good morning! Did you rest well?': '좋은 아침이에요! 잘 쉬셨어요?',
  'Save your journey so far?': '지금까지의 여정을 저장할까요?',
  'Not now': '다음에',
  'Make': '만들기',
  'Strengthen': '강화',
  'What shall I make?': '뭘 만들어 줄까?',
  'There, {0}. Still warm!': '자, {0}. 아직 따끈하네!',
  'You have nothing to strengthen': '강화할 장비가 없어요',
  'At its best': '더 못 올려요',
  '{0} is now +{1}!': '{0}, 이제 +{1}일세!',
  'You don\'t have what it takes': '재료나 골드가 모자라요',
  'That isn\'t made here': '여기서는 만들지 않아요',
  'You can\'t do that here': '여기서는 할 수 없어요',
  'Ice Lance': '얼음 창',
  'Goes through every enemy in its way and slows them': '길목의 적을 모두 꿰뚫고 느리게 만든다',
  'A snowstorm stays for three seconds and slows enemies': '3초 동안 눈보라가 몰아치며 적을 느리게 만든다',
  'Sword Wave': '검기',
  'The swing flies ahead and cuts through enemies': '휘두른 검의 기운이 날아가며 적을 꿰뚫고 벤다',
  'Flurry': '연속 베기',
  'Four quick cuts at the enemy in front': '앞의 적을 네 번 빠르게 벤다',
  'Leaping Slam': '내려찍기',
  'Leaps in and drives the blade into the ground': '뛰어올라 땅에 검을 내리꽂는다',
  'For a moment, blocks one blow and strikes back': '잠깐 동안 공격을 한 번 막고 되받아친다',
  'Rapid Fists': '연타',
  'Six punches in a row, and the last one sends the enemy back': '주먹을 여섯 번 내지르고 마지막에 밀쳐 낸다',
  'Rising Fist': '올려치기',
  'Knocks enemies into the air': '적을 공중으로 쳐올린다',
  'Flying Kick': '날아차기',
  'Flies at an enemy and kicks it far away': '적에게 날아들어 멀리 걷어찬다',
  'Palm Blast': '장풍',
  'Pushes out a ball of force that hits from afar': '손바닥으로 기운을 밀어 내 멀리 있는 적을 친다',
  'Focus': '기합',
  'For 10 seconds, attack rises and blows do not push you back': '10초 동안 공격력이 오르고 맞아도 밀리지 않는다',
  'Arrow Rain': '화살비',
  'Arrows pour down where the enemy stands': '적이 있는 자리에 화살이 쏟아진다',
  'Spells': '마법',
  'Swordplay': '검술',
  'Martial arts': '무투',
  'Archery': '활',
  'Support': '보조',
  'You need a sword for that': '검을 들어야 쓸 수 있어요',
  'You need a bow for that': '활을 들어야 쓸 수 있어요',
  'You need empty hands for that': '빈손이어야 쓸 수 있어요',
  'Magic circle: Force': '마법진: 기',
  'Single cut': '한 줄 베기',
  'Blade slam': '내려찍는 검',
  'Ready to counter': '받아치기 자세',
  'Striking back': '되받아치기',
  'Punch': '주먹',
  'Rising fist': '올려치는 주먹',
  'Kick impact': '발차기 충격',
  'Force burst': '기운 폭발',
  'Gathered force': '모이는 기운',
  'Arrow rain': '쏟아지는 화살',
  'Quick cuts': '빠른 베기',
  'Slam': '내려찍기',
  'Quick punches': '빠른 주먹',
  'Force': '기운',
  'Arrows': '화살',
  'Counterstrike': '받아치기',
  'Chain Lightning': '연쇄 번개',
  'Jumps from enemy to enemy, up to five': '적에서 적으로 다섯까지 옮겨붙는다',
  'Meteor': '운석',
  'A burning rock falls on the enemy ahead': '앞쪽 적에게 불타는 바위가 떨어진다',
  'Earthquake': '지진',
  'Shakes the ground and leaves enemies dizzy': '땅을 흔들어 둘레의 적을 어지럽게 한다',
  'Leaf Blades': '잎새 칼날',
  'Five leaves fly out like a fan': '잎 다섯 장이 부채처럼 날아간다',
  'Tidal Wave': '해일',
  'A wave rolls ahead and sweeps enemies along': '물결이 앞으로 밀려가며 적을 쓸어 간다',
  'Poison Mist': '독 안개',
  'A poison cloud stays where the enemy stands': '적이 있는 자리에 독 구름이 머문다',
  'Dark Vortex': '어둠의 소용돌이',
  'Pulls enemies in toward you': '둘레의 적을 내 쪽으로 끌어당긴다',
  'Life Drain': '생명 흡수',
  'Half of the damage comes back as HP': '입힌 피해의 절반이 HP로 돌아온다',
  'Spinning Slash': '회전 베기',
  'Cuts all around you. Uses attack': '둘레를 한 바퀴 벤다. 공격력으로 세진다',
  'Dash Strike': '돌진 베기',
  'Runs through enemies and cuts them. Uses attack': '적 사이로 달려 나가며 벤다. 공격력으로 세진다',
  'Blink': '순간 이동',
  'Slips ahead in an instant, unharmed': '다치지 않고 앞으로 순식간에 움직인다',
  'Lullaby': '자장가',
  'Nearby enemies sleep until they are hit': '둘레의 적이 맞기 전까지 잠든다',
  'Spring Rain': '봄비',
  'Restores HP little by little for 10 seconds': '10초 동안 HP를 조금씩 회복한다',
  'Barrier': '보호막',
  'Takes damage for you until it breaks': '깨질 때까지 피해를 대신 받는다',
  'Battle Cry': '함성',
  'Raises attack and magic for 12 seconds': '12초 동안 공격력과 마력이 오른다',
  'Tailwind': '순풍',
  'Makes you faster for 12 seconds': '12초 동안 발이 빨라진다',
  'Fire burst': '불꽃 터짐',
  'Ice spikes': '얼음 가시',
  'Ice shatter': '얼음 부서짐',
  'Snowstorm': '눈보라',
  'Thunder strike': '벼락',
  'Electric burst': '전기 튐',
  'Chain lightning': '번개 줄기',
  'Leaf cut': '잎새 베기',
  'Rising wave': '솟는 물결',
  'Poison mist': '독 안개',
  'Dark vortex': '어둠 소용돌이',
  'Life drain': '생명 줄기',
  'Draining bite': '흡수 물기',
  'Falling light': '내리는 빛',
  'Healing light': '치유의 빛',
  'Spring rain': '봄비',
  'Barrier (standing)': '보호막(유지)',
  'Blocked': '막음',
  'Battle cry': '함성',
  'Spinning slash': '회전 베기',
  'Cross cut': '엇갈려 베기',
  'Asleep': '잠듦',
  'Frozen': '얼어붙음',
  'Dizzy': '어지러움',
  'Slowed': '느려짐',
  'Gust': '돌풍',
  'Electric zap': '전기',
  'Dark magic': '어둠 마법',
  'Magic circle: Fire': '마법진: 불',
  'Magic circle: Ice': '마법진: 얼음',
  'Magic circle: Lightning': '마법진: 번개',
  'Magic circle: Life': '마법진: 생명',
  'Magic circle: Light': '마법진: 빛',
  'Magic circle: Dark': '마법진: 어둠',
  'Magic circle: Poison': '마법진: 독',
  'Magic circle: Water': '마법진: 물',
  'Magic circle: Wind': '마법진: 바람',
  'Magic circle: Earth': '마법진: 땅',
  'Magic circle: Dream': '마법진: 꿈',
  'Throws a ball of fire ahead': '앞으로 불덩이를 쏜다',
  'Ice Spikes': '얼음 가시',
  'Freezes nearby enemies': '주변 적을 얼린다',
  'Thunderbolt': '낙뢰',
  'Strikes the three nearest enemies': '가까운 적 셋에게 떨어진다',
  'Restores HP': 'HP를 회복한다',
  'Calls down light over a wide area': '넓은 범위에 빛을 내린다',
  'Whirlwind': '돌개바람',
  'Pushes enemies away': '적을 밀쳐 낸다',
  'Unknown monster: ': '없는 몬스터: ',
  'Can\'t find layout \'{0}\' for map \'{1}\'': '맵 \'{1}\'의 layout \'{0}\'을(를) 찾을 수 없어요',
  'Unknown map: ': '없는 맵: ',
  'Open': '열기',
  'It\'s locked. You need: {0}.': '잠겨 있다. {0}이(가) 필요하다.',
  'Read': '읽기',
  'Inspect': '조사',
  'There is no \'{0}\' on this map': '이 맵에 \'{0}\'이(가) 없어요',
  'On a server, list it in STORY.online and use g.grant instead of {0}': '서버 방식에서는 {0} 대신 STORY.online에 적고 g.grant를 쓰세요',
  'Unknown item: ': '없는 아이템: ',
  '{0} gold': '{0} 골드',
  'Unknown quest: ': '없는 퀘스트: ',
  'New quest: ': '새 퀘스트: ',
  'Quest updated: ': '퀘스트 진행: ',
  'Quest complete: ': '퀘스트 완료: ',
  'Unknown grant: ': '없는 보상: ',
  'New skill: ': '새 기술: ',
  'On a server, list the battle in STORY.online.battles and call g.battle(list, { id })': '서버 방식의 전투는 STORY.online.battles에 적고 g.battle(목록, { id })로 부르세요',
  'You left the battle': '전투에서 물러났다',
  'You reached level {0}': '레벨 {0}이 됐어요',
  'Everything goes dark…': '눈앞이 캄캄해졌다…',
  'You don\'t need that right now': '지금은 필요 없어요',
  '{0}s': '{0}초',
  'Not enough MP': 'MP가 부족해요',
  'Depth of field': '피사계 심도',
  'Bloom': '블룸',
  'Water reflections': '물 반사',
  'The game was running slowly, so graphics are now Medium': '게임이 느려져 그래픽을 보통으로 낮췄어요',
  'The game was running slowly, so graphics are now Low': '게임이 느려져 그래픽을 낮음으로 낮췄어요',
  'Graphics': '그래픽',
  'High': '높음',
  'Medium': '보통',
  'Low': '낮음',
  'If the game feels slow, choose a lower setting.': '게임이 느리면 낮춰 보세요.',
  'Screen movement': '화면 움직임',
  'Reduce shaking and motion': '흔들림과 움직임 줄이기',
  'For makers': '제작용',
  'Players don\'t see anything below.': '이 아래는 플레이어에게 보이지 않습니다.',
  'Cloud saving isn\'t available here': '여기서는 클라우드 저장을 쓸 수 없어요',
  'The cloud isn\'t responding': '클라우드가 응답하지 않아요',
  'Sign in to use cloud saving': '로그인한 화면에서만 클라우드 저장을 쓸 수 있어요',
  'Couldn\'t reach the cloud': '클라우드에 연결되지 않았어요',
  'Live save': '실시간 저장',
  'Co-op save': '함께하기 기록',
  'Autosave': '자동 저장',
  'Slot {0}': '{0}번 칸',
  'Test play isn\'t saved': '시험 플레이는 저장하지 않아요',
  'The server saves for you': '서버가 알아서 저장하고 있어요',
  'Saving as you play': '하는 대로 저장되고 있어요',
  'You can save once this scene ends': '지금 벌어진 일이 끝나면 저장할 수 있어요',
  'You can\'t save here': '여기서는 저장할 수 없어요',
  'Saved to {0}': '{0}에 저장했어요',
  'Couldn\'t save: ': '저장하지 못했어요: ',
  'You can\'t load while playing together': '함께하는 동안에는 불러올 수 없어요',
  'Couldn\'t delete it': '지우지 못했어요',
  'Saving again': '다시 저장되고 있어요',
  'Saving isn\'t working. Check your connection': '저장이 안 되고 있어요. 연결을 확인해 주세요',
  'That isn\'t a save code': '저장 코드가 아니에요',
  'Disconnected': '연결이 끊겼어요',
  'That isn\'t available here': '여기서는 쓸 수 없는 방식이에요',
  'Playing together': '함께하기를 시작했어요',
  'Back to playing alone': '혼자 하기로 돌아왔어요',
  'Someone': '누군가',
  '{0} joined': '{0} 님이 들어왔어요',
  '{0} left': '{0} 님이 나갔어요',
  'Please slow down a little': '조금 천천히 보내 주세요',
  'Not connected to the server': '서버에 연결되어 있지 않아요',
  'The server isn\'t responding': '서버가 응답하지 않아요',
  'Joined the server': '서버에 들어왔어요',
  'The server closed the connection': '서버가 연결을 끊었어요',
  'Lost connection to the server': '서버 연결이 끊겼어요',
  'You can\'t do that': '할 수 없어요',
  'You were defeated. You\'ll wake up somewhere safe': '쓰러졌어요. 안전한 곳에서 다시 일어납니다',
  'Wood and brass': '나무와 놋쇠',
  'Parchment scroll': '양피지 두루마리',
  'Mossy stone': '이끼 낀 석조',
  'Gilded tome': '금박 마법서',
  'Can\'t find the frame image: ': '창틀 그림을 찾을 수 없어요: ',
  'The server refused (': '서버가 거절했어요 (',
  'Couldn\'t reach the server': '서버에 닿지 못했어요',
  'Test with another tab on this device': '같은 기기의 다른 탭과 시험하기',
  'Play with friends': '친구와 함께하기',
  'Check the server address': '서버 주소를 확인해 주세요',
  'Couldn\'t connect to the server': '서버에 연결하지 못했어요',
  'Play with people viewing this artifact': '이 아티팩트를 연 사람들과 함께하기',
  'Only works in an artifact on claude.ai': 'claude.ai에 올린 아티팩트에서만 쓸 수 있어요',
  'The live room isn\'t responding': '실시간 방이 응답하지 않아요',
  'Can\'t join the live room here. Make sure you\'re signed in': '이 화면에서는 실시간 방에 들어갈 수 없어요. 로그인했는지 확인해 주세요',
  'Couldn\'t join the room': '방에 들어가지 못했어요',
  'Game server': '게임 서버',
  '. Artifacts can\'t connect to outside servers': '. 아티팩트 안에서는 외부 서버에 연결할 수 없어요',
  'Can\'t copy here': '복사할 수 없어요',
  'This device': '내 기기',
  'Pickle mini-app': '피클 미니앱',
  'Muse space': '뮤즈 스페이스',
  'claude.ai artifact': 'claude.ai 아티팩트',
  'Unknown platform: ': '없는 실행 환경: ',
  'The End': '끝',
  'You can\'t sell that': '팔 수 없어요',
  'Not enough gold': '골드가 부족해요',
  'Take your time.': '천천히 둘러보세요.',
  'Equipped': '착용 중',
  'Nothing to sell': '팔 물건이 없어요',
  'Pick something': '물건을 골라 보세요',
  'Sell': '팔기',
  'Buy': '사기',
  'One less': '하나 줄이기',
  'One more': '하나 늘리기',
  'Max': '최대',
  'As many as possible': '최대로',
  'It\'s equipped, so you can\'t sell it': '착용 중이라 팔 수 없어요',
  'You need {0} more gold': '{0} 골드가 모자라요',
  'I\'ll take {0} × {1} for {2} gold.': '{1} {0}개, {2} 골드에 살게요.',
  'Here you go: {0} × {1}!': '{1} {0}개, 여기 있어요!',
  'Wear': '착용하기',
  'That suits you!': '잘 어울려요!',
  '{0} owned': '{0}개 있음',
  'What are you selling?': '무엇을 파시겠어요?',
  'This screen is empty': '빈 화면이에요',
  'Use': '사용',
  'Take off': '해제',
  'Equip': '장착',
  'Nothing here': '비어 있어요',
  '{0} to next level': '다음 레벨까지 {0}',
  ' options': ' 고르기',
  'You don\'t own any': '가진 장비가 없어요',
  'Pick a slot, then tap a skill to put it in. Tap it again to take it out.': '칸을 고르고 기술을 누르면 들어가요. 한 번 더 누르면 빠져요.',
  'Slot {0}': '{0}번 칸',
  'Tap a skill to put it on the button.': '누르면 기술 버튼에 올라가요.',
  'Selected': '선택됨',
  'Following': '따라가는 중',
  'Follow': '따라가기',
  'Main': '메인',
  'Side': '서브',
  'Finished': '끝난 퀘스트',
  'New main quest: ': '새 메인 퀘스트: ',
  'EXP {0}': '경험치 {0}',
  'Reward': '보상',
  'No quests yet': '아직 받은 퀘스트가 없어요',
  ' (done)': ' (완료)',
  'Your game is saved all the time while you play together. You can load older saves after you go back to playing alone.': '함께하는 동안에는 하는 대로 계속 저장돼요. 이전 기록은 혼자 하기로 돌아온 뒤에 불러올 수 있어요.',
  'Your game is saved all the time. There\'s no need to save.': '따로 저장하지 않아도 하는 대로 계속 저장돼요.',
  'Looking for saves…': '기록을 살펴보는 중…',
  'Empty': '비어 있음',
  'Load': '불러오기',
  'Overwrite': '덮어쓰기',
  'Are you sure?': '정말요?',
  'Delete': '삭제',
  'Continue on another device': '다른 기기에서 이어 하기',
  'Upload to cloud': '클라우드에 올리기',
  'Download from cloud': '클라우드에서 받기',
  'Uploaded to the cloud': '클라우드에 올렸어요',
  'Couldn\'t upload': '올리지 못했어요',
  'There\'s no save in the cloud': '클라우드에 기록이 없어요',
  'Couldn\'t download': '받지 못했어요',
  'Move with a save code': '저장 코드로 옮기기',
  'Make a code': '코드 만들기',
  'Load from code': '코드로 불러오기',
  'Save code': '저장 코드',
  'Paste a save code here': '여기에 저장 코드를 붙여 넣으세요',
  'Code copied': '코드를 복사했어요',
  'Press and hold the code to copy it': '코드를 길게 눌러 복사하세요',
  'Loaded': '불러왔어요',
  'That save code isn\'t valid': '올바른 저장 코드가 아니에요',
  'Start over': '처음부터 다시',
  'Tap again to start over': '한 번 더 누르면 처음부터 시작해요',
  'Saving isn\'t working. It will continue once you\'re back online.': '저장이 안 되고 있어요. 연결되면 이어서 저장할게요.',
  'The first save is coming up': '곧 첫 저장을 해요',
  'Last saved: ': '마지막 저장: ',
  'just now': '방금',
  ' s ago': '초 전',
  ' min ago': '분 전',
  'Saved': '저장했어요',
  'Save to which slot?': '어느 칸에 기록할까요?',
  'Never mind': '그만두기',
  'Not available in test play': '시험 플레이에서는 쓸 수 없어요',
  'Meet others who have the same story open. Once you start, they can see your name, character, position and messages.': '같은 이야기를 연 사람과 한 세계에서 만납니다. 시작하면 이름, 캐릭터, 위치, 보낸 말이 함께 있는 사람에게 보여요.',
  'Your name': '보일 이름',
  'Character': '모습',
  'Joining…': '들어가는 중…',
  'Couldn\'t join': '들어가지 못했어요',
  'Type the same word as your friends': '친구와 같은 글자를 적으세요',
  'Room name': '방 이름',
  'Server address': '서버 주소',
  'Join server': '서버에 들어가기',
  'Enter a room name': '방 이름을 적어 주세요',
  'Co-op is turned off in this game.': '이 게임에서는 함께하기가 꺼져 있어요.',
  'Connected to server': '서버에 접속 중',
  'Playing together now': '함께하는 중',
  '{0} others': '나 말고 {0}명',
  'Just you so far': '아직 혼자예요',
  'Hide': '안 보기',
  'Go back to playing alone': '혼자 하기로 돌아가기',
  'Time-of-day colors': '시간대 색보정',
  'Lantern and window light': '등불·창문 빛',
  'Slanted shadows': '기울어지는 그림자',
  'Depth of field (DoF)': '피사계 심도(DoF)',
  'Ripples and reflections': '물결과 반사',
  'Weather and particles': '날씨·입자',
  'God rays': '갓레이',
  'Cloud shadows': '구름 그림자',
  'Foreground leaves': '전경 나뭇잎',
  'Vignette': '비네트',
  'Off': '끔',
  'Map default': '맵 기본',
  'Clear': '맑음',
  'Petals': '꽃잎',
  'Falling leaves': '낙엽',
  'Rain': '비',
  'Snow': '눈',
  'Fog': '안개',
  'Ash': '재',
  'Stardust': '별가루',
  'Get a little closer to {0}': '{0}에게 조금 더 가까이 가세요',
  'Go back': '돌아가기',
  'Characters': '인물',
  'Monsters': '몬스터',
  'Objects': '오브젝트',
  'Terrain': '지형',
  'Items': '아이템',
  'Effects': '이펙트',
  'Emotes and shots': '표정·탄',
  'Sounds': '소리',
  'HP {0}  Attack {1}  Defense {2}': 'HP {0} 공격 {1} 방어 {2}',
  ', glows': ', 빛남',
  ', walk-through': ', 통과',
  'character {0}': '글자 {0}',
  '(blank)': '(빈칸)',
  ', solid': ', 막힘',
  'Emote': '표정',
  'Projectile': '투사체',
  '{0} songs and {1} sound effects. Tap to listen': '배경음악 {0}곡, 효과음 {1}개. 누르면 들려요',
  '{0} items. Tap one to see it larger and copy its code': '{0}개. 누르면 크게 보고 코드를 복사할 수 있어요',
  'Idle': '대기',
  'Walk': '걷기',
  'Hurt': '피격',
  'Front': '앞',
  'Back': '뒤',
  'Right': '오른쪽',
  'Left': '왼쪽',
  'Save cancelled': '저장을 취소했어요',
  'Copied': '복사했어요',
  'Please copy it yourself': '직접 복사해 주세요',
  'Paint': '칠하기',
  'Fill': '채우기',
  'Place': '놓기',
  'Erase': '지우기',
  'Markers': '표시',
  'New map': '새 맵',
  'Start position': '시작 위치',
  'Brush {0}': '붓 {0}',
  '(Your dialogue goes here)': '(여기에 대사가 들어갑니다)',
  'Test': '시험',
  'Nothing to erase here. To change the ground, paint over it': '지울 오브젝트가 없어요. 땅은 칠하기로 덮어 주세요',
  'Map code (paste into STORY.maps)': '맵 코드 (STORY.maps에 붙여 넣기)',
  'Wooden floor': '마루',
  'Sea': '바다',
  'My first map': '내 첫 맵',
  'Copy': '복사',
  'Colors and shape': '색과 모양',
  'Equipment slots': '장비 칸',
  'Stat list': '능력치',
  'Layout': '구성',
  'Motion': '움직임',
  'Window style': '창 모양',
  'Plain': '단순하게',
  'Color sets': '색 묶음',
  'Single colors': '색 하나씩',
  'Panel': '창 색',
  'Slots': '칸',
  'Dialogue and HUD': '대화창·HUD',
  'Text': '글자',
  'Faint text': '흐린 글자',
  'Accent': '강조',
  'Text on accent': '강조 위 글자',
  'The window style sets the frame material. These colors fill the inside': '창틀의 재질은 창 모양이, 안쪽 색은 여기서 고른 색이 정해요',
  'Border': '테두리',
  'Single line': '한 줄',
  'Double line': '두 줄',
  'None': '없음',
  'Corner roundness': '모서리 둥글기',
  'Slots your character can equip. Rename, add or remove them': '캐릭터가 착용하는 칸. 이름을 바꾸거나 더하고 뺄 수 있어요',
  'Remove': '빼기',
  'Add a slot': '칸 더하기',
  'New slot': '새 칸',
  'The gray text is the name to use in an item\'s slot. Example: slot: \'acc\'': '회색 글자는 아이템의 slot에 적는 이름이에요. 예: slot: \'acc\'',
  'Starting value and growth per level': '시작 값과 레벨마다 오르는 값',
  'Start': '시작',
  'Growth': '성장',
  'Hidden': '숨김',
  'Shown': '보임',
  'Add a stat': '능력치 더하기',
  'Luck': '행운',
  'You can put a new stat on items, read it in your story with g.stat(\'stat1\') or use it in formulas': '새 능력치는 아이템에 붙일 수 있고, 스토리에서 g.stat(\'stat1\')로 읽거나 계산식에 넣을 수 있어요',
  'New sword': '새 검',
  'Write a description': '설명을 적어 주세요',
  'Restores {0} HP and {1} MP': 'HP {0}, MP {1} 회복',
  'Name': '이름',
  'Price': '가격',
  'Description': '설명',
  'Picture': '그림',
  'Main color': '주색',
  'Second color': '보조색',
  'Type': '종류',
  'Equips to': '착용하는 칸',
  'Stat bonuses': '붙는 능력치',
  'HP restored': 'HP 회복',
  'MP restored': 'MP 회복',
  'Finish and put it in the bag': '완성해서 가방에 넣기',
  'Put {0} in the bag': '{0}을(를) 가방에 넣었어요',
  'Your items': '만든 아이템',
  'Edit': '고치기',
  'Bag layout': '가방 모양',
  'Grid': '칸으로',
  'List': '목록으로',
  'Equipment layout': '장비 모양',
  'Beside the character': '캐릭터 양옆',
  'Grid next to the character': '캐릭터 옆 격자',
  'Shop layout': '상점 모양',
  'Resale value': '되파는 값',
  'To see it, enter a shop in the Play tab': '상점은 플레이 탭에서 가게에 들어가면 볼 수 있어요',
  'Menus to show': '보일 메뉴',
  'On-screen info': '화면 위 정보',
  'Level': '레벨',
  'MP bar': 'MP 막대',
  'Current goal': '지금 할 일',
  'How to save': '저장 방식',
  'Player saves': '플레이어가 저장',
  'Slots + autosave': '저장 칸 + 자동',
  'Live': '실시간',
  'No saving': '저장 안 함',
  'Saved only when the player picks a slot': '플레이어가 칸을 골라 저장할 때만 남아요',
  'The player can save, and it also saves on map changes and finished quests': '플레이어도 저장하고, 맵 이동과 퀘스트 완료 때도 저장해요',
  'Saves constantly as you play, with no slots': '칸 없이 하는 대로 계속 저장해요',
  'Starts over every time': '껐다 켜면 처음부터예요',
  '. While playing together it always saves live': '. 함께하는 동안에는 언제나 실시간으로 저장돼요',
  'Number of slots': '저장 칸 수',
  'Autosave timer': '시간마다 자동 저장',
  'Never': '안 함',
  'Every minute': '1분마다',
  'Every 5 minutes': '5분마다',
  'Save interval while walking': '걸어 다닐 때 저장 간격',
  'Automatic': '알아서',
  '1 s': '1초',
  '5 s': '5초',
  '15 s': '15초',
  'Where to save': '저장되는 곳',
  'Let the platform decide': '실행 환경에 맡기기',
  'On this device': '이 기기',
  'claude.ai cloud': 'claude.ai 클라우드',
  'Moving saves': '기록 옮기기',
  'Export as a save code': '저장 코드로 내보내기',
  'Save conditions, upgrading old saves and custom storage are set in code. See the Guide tab': '저장할 수 있는 조건, 옛 기록 변환, 직접 만든 저장소는 코드로 정합니다. 사용법 탭을 보세요',
  'Animation strength': '움직임 과장 정도',
  'Changes hit pauses, squash and stretch, afterimages and camera kick together. 0 turns them all off. Try it in the Play tab': '타격 멈춤, 찌그러짐과 늘어남, 잔상, 화면 밀림의 세기가 함께 바뀝니다. 0이면 모두 꺼져요. 플레이 탭에서 확인해 보세요',
  'Look and item code': '화면·아이템 설정 코드',
  'Back to the original look': '처음 모양으로 되돌렸어요',
  'Dot RPG Kit': '도트 RPG 키트',
  'Play': '플레이',
  'Maps': '맵',
  'Look': '화면',
  'Assets': '에셋',
  'Guide': '사용법',
  'Map name': '맵 이름',
  'New / settings': '새 맵·설정',
  'Code': '코드',
  'Walk it': '걸어 보기',
  'Map editor': '맵 편집 화면',
  'Zoom+': '확대',
  'Zoom−': '축소',
  'Undo': '취소',
  'Redo': '다시',
  'Lines': '격자',
  'New map and settings': '새 맵과 설정',
  'Close': '닫기',
  'Size (tiles, 8–60)': '크기 (타일, 8~60)',
  'Width': '가로',
  'Height': '세로',
  'Resize this map': '지금 맵 크기 바꾸기',
  'Generate from a theme (different every tap)': '테마로 자동 생성 (누를 때마다 다른 모양)',
  'Start from a blank map': '빈 맵으로 시작',
  'Load a sample': '견본 불러오기',
  'Mood of this map': '이 맵의 분위기',
  'Brightness': '밝기',
  'Outdoors (follows the time of day)': '야외 (시간대 적용)',
  'Pitch dark': '칠흑',
  'Weather': '날씨',
  'No weather': '날씨 없음',
  'Music': '배경음악',
  'See in game': '게임에서 보기',
  'Reset': '되돌리기',
  'Search by name': '이름으로 찾기',
  'Search assets': '에셋 찾기',
  'This category as PNG': '이 분류 모음 PNG',
  'Coordinates JSON': '좌표 JSON',
  'Copy code': '코드 복사',
  'Save PNG (4×)': 'PNG 저장 (4배)',
  'Image to save': '저장할 이미지',
  'Continued from your last save': '저장한 곳에서 이어서 시작했어요',
  'Continue': '이어서 하기',
  'New game': '처음부터',
  'Getting the kit ready…': '키트를 준비하는 중…',
  'Game screen': '게임 화면',
  'Settings': '설정',
  'Original': '원본',
  'Remastered': '리마스터',
  'Chat': '말하기',
  'Back to editing': '편집으로 돌아가기',
  'Movement pad': '이동 패드',
  'Skill': '기술',
  'Keep playing': '계속하기',
  'Leave': '나가기',
  'Conversation': '대화',
  'Your message': '할 말',
  'Type a message': '할 말을 적으세요',
  'Send': '보내기',
  'Compare': '비교',
  'Raw pixels': '원본 도트',
  'Half and half': '반반',
  'Time of day': '시간대',
  'Let time pass': '시간 흐르게 하기',
  'Sound effects': '효과음',
  'Ambience': '환경음',
  'Animation': '움직임 과장',
  'Visual effects': '효과',
  'Show FPS': 'FPS 표시',
  'Press and hold the image to save it.': '이미지를 길게 눌러 저장하세요.',
  'Download PNG': 'PNG 내려받기',
  'You can\'t use that now': '지금은 쓸 수 없어요',
  'You can\'t use that': '쓸 수 없어요',
  'You can\'t equip that': '장비할 수 없어요',
  'That isn\'t sold here': '여기서는 팔지 않아요',
  'That amount isn\'t valid': '개수가 잘못됐어요',
  'You can only sell at a shop': '가게에서만 팔 수 있어요',
  'The chest is too far away': '상자가 너무 멀어요',
  'Already opened': '이미 열었어요',
  'It\'s locked': '잠겨 있어요',
  'No such quest': '없는 퀘스트예요',
  'Already finished': '이미 끝냈어요',
  'You haven\'t met the conditions yet': '아직 조건을 채우지 못했어요',
  'No such reward': '없는 보상이에요',
  'Already received': '이미 받았어요',
  'You can\'t receive that here': '여기서는 받을 수 없어요',
  'You can\'t go there': '갈 수 없는 곳이에요',
  'You can\'t rest here': '여기서는 쉴 수 없어요',
  'No such battle': '없는 전투예요',
  'Try again in a moment': '잠시 뒤에 다시 해 보세요',
  'This server runs a different story': '이 서버는 다른 이야기를 쓰고 있어요',
  'The server is full': '서버가 가득 찼어요',
  'Something went wrong': '처리하지 못했어요',
  'Blue tiled house': '파란 기와집', 'Blue gabled house': '파란 박공집', 'Red tiled house': '붉은 기와집', 'Red gabled house': '붉은 박공집', 'Green tiled house': '초록 기와집', 'Green gabled house': '초록 박공집', 'Purple tiled house': '보라 기와집', 'Purple gabled house': '보라 박공집', 'Red tent': '붉은 천막', 'Blue tent': '파란 천막', 'Sandy tent': '모래색 천막', 'Crop: Cabbage': '작물 양배추', 'Crop: Carrot': '작물 당근', 'Crop: Pumpkin': '작물 호박', 'Treasure chest (open)': '보물상자 (열림)', 'Red treasure chest (open)': '붉은 보물상자 (열림)', 'Blue treasure chest (open)': '푸른 보물상자 (열림)', 'Red market stall': '붉은 노점', 'Blue market stall': '파란 노점', 'Green market stall': '초록 노점', 'Red banner': '붉은 깃발', 'Blue banner': '파란 깃발', 'Red pot': '붉은 항아리', 'Pale blue pot': '푸른 항아리', 'Clay pot': '황토 항아리', 'Red bed': '붉은 침대', 'Blue bed': '파란 침대', 'Green bed': '초록 침대', 'Wood counter': '나무 계산대', 'Stone counter': '돌 계산대', 'Red rug': '붉은 깔개', 'Blue rug': '파란 깔개',
  'Try again': '다시 시도',
  'Start a new game': '새로 시작',
  'Couldn\'t load your save': '저장한 기록을 불러오지 못했어요',
  'Getting ready…': '준비하는 중…',
  'Purple night': '보랏빛 밤', 'Default': '기본', 'Parchment': '양피지', 'Woodland': '숲', 'Ocean': '바다', 'Black and white': '흑백',
  'Swordsman': '검사',
  'Archer': '궁수',
  'Cleric': '성직자',
  'Tough, and strong up close': '튼튼하고 가까이서 강하다',
  'Fragile, with the strongest spells': '약하지만 마법이 가장 강하다',
  'Quick, and hits from far away': '재빠르고 멀리서 맞힌다',
  'Heals, shields and lasts long': '치유하고 지키며 오래 버틴다',
  'Cast': '마법',
  'Shoot': '쏘기',
  'Choose your class': '직업을 골라 주세요',
  'Become a {0}': '{0} 선택하기',
  '{0} can\'t use this': '{0}: 쓸 수 없는 장비예요',
  'Learned later': '나중에 배우는 기술',
  'Unknown class: ': '없는 직업: ',
  'Piercing Arrow': '꿰뚫는 화살',
  'An arrow that goes through every enemy in line. Uses attack': '한 줄로 선 적을 모두 꿰뚫는다. 공격력으로 세진다',
  'Fan Shot': '부채 화살',
  'Five arrows spread out ahead. Uses attack': '화살 다섯 대가 부채처럼 퍼진다. 공격력으로 세진다',
  'Short Bow': '짧은 활',
  'Light enough for anyone to draw': '누구나 당길 수 있을 만큼 가볍다',
  'Longbow': '긴 활',
  'As tall as its owner': '주인 키만 하다',
  'Gale Bow': '질풍의 활',
  'The string hums like the wind': '시위가 바람처럼 운다',
  'Apprentice Staff': '견습 지팡이',
  'For a first lesson': '첫 수업에 쓴다',
  'Moon Staff': '달의 지팡이',
  'It shines brighter at night': '밤이면 더 밝게 빛난다',
  'Silver Scepter': '은빛 홀',
  'Blessed to guard its bearer': '지닌 사람을 지키는 축복이 깃들었다',
  'Sun Scepter': '태양의 홀',
  'Warm as noon': '한낮처럼 따뜻하다',
  'Quiver': '화살통',
  'Arrows within easy reach': '화살이 손 닿는 곳에 있다',
  'Spellbook': '마법서',
  'The margins are full of notes': '여백마다 메모가 가득하다',
  'Wizard Hat': '마법사 모자',
  'The brim is a little too wide': '챙이 조금 지나치게 넓다',
  'Ranger Hood': '사냥꾼 두건',
  'Keeps the sun out of your eyes': '햇빛을 가려 준다',
  'Ranger Coat': '사냥꾼 외투',
  'Quiet and easy to run in': '소리 없이 달리기 좋다',
  'Vestment': '법의',
  'Sewn with a small prayer': '작은 기도문을 수놓았다',
  'Star Robe': '별의 로브',
  'The night sky, hemmed': '밤하늘을 마름질했다'
};
/*</lang-ko>*/
/*<lang-ja>*/
/* Japanese. Left: the English text in the source. Right: what the player sees. Not yet read by a native speaker: corrections are very welcome */
LANGS.ja = '日本語';
DICT.ja = {
  'Raon': 'ラオン',
  'Hero, swordsman': '主人公の剣士',
  'Seren': 'セレン',
  'Mage': '魔法使い',
  'Bori': 'ボリ',
  'Shopkeeper': '店主',
  'Tori': 'トリ',
  'Village child': '村の子ども',
  'Doyun': 'ドユン',
  'Guard': '衛兵',
  'Hanul': 'ハヌル',
  'Village elder': '村長',
  'Daon': 'ダオン',
  'Healer': '癒し手',
  'Isak': 'イサク',
  'Farmer': '農夫',
  'Gangcheol': 'カンチョル',
  'Blacksmith': '鍛冶屋',
  'Sua': 'スア',
  'Noble lady': '貴族のお嬢さま',
  'Harin': 'ハリン',
  'Wandering rogue': 'さすらいの盗賊',
  'Danu': 'ダヌ',
  'Rascal': 'わんぱく小僧',
  'Raon (red outfit)': 'ラオン（赤い服）',
  'Hero variant': '主人公の別衣装',
  'Raon (night outfit)': 'ラオン（夜の服）',
  'Seren (ice)': 'セレン（氷）',
  'Mage variant': '魔法使いの別衣装',
  'Forest witch': '森の魔女',
  'Haru': 'ハル',
  'Mulgyeol': 'ムルギョル',
  'Fisher': '釣り人',
  'Eunho': 'ウノ',
  'Royal knight': '王国騎士',
  'Hyeonja': 'ヒョンジャ',
  'Wandering scholar': '旅の学者',
  'Yeoul': 'ヨウル',
  'Innkeeper': '宿屋の主人',
  'Sol': 'ソル',
  'Ranger': '森番',
  'Dawn': 'アカツキ',
  'Priest': '司祭',
  'Missing body part: ': '体の部品がありません: ',
  'Missing color ': '色がありません ',
  'Green Slime': 'グリーンスライム',
  'Water Slime': 'ウォータースライム',
  'Fire Slime': 'ファイアスライム',
  'Golden Slime': 'ゴールデンスライム',
  'Cave Bat': '洞窟コウモリ',
  'Vampire Bat': '吸血コウモリ',
  'Cap Shroom': 'カサキノコ',
  'Blue Cap Shroom': '青カサキノコ',
  'White Ghost': '白いゴースト',
  'Shade Ghost': '影のゴースト',
  'Boar': 'イノシシ',
  'Snow Boar': '雪イノシシ',
  'Gray Wolf': '灰色オオカミ',
  'Shadow Wolf': '影オオカミ',
  'Skeleton': 'スケルトン',
  'Golden Skeleton': '黄金スケルトン',
  'Horned Beetle': 'カブトムシ',
  'Lava Beetle': '溶岩カブト',
  'Snapper Plant': 'パックン草',
  'Poison Snapper': '毒パックン草',
  'Goblin': 'ゴブリン',
  'Goblin Chief': 'ゴブリン隊長',
  'Forest Spider': '森グモ',
  'Striped Spider': 'しまグモ',
  'Imp': 'インプ',
  'Frost Imp': 'フロストインプ',
  'Moss Golem': '苔ゴーレム',
  'Lava Golem': '溶岩ゴーレム',
  'Thornwood King': 'いばら森の王',
  'Withered King': '枯れた王',
  'Sunset Wyvern': '夕焼けワイバーン',
  'Frost Wyvern': '霜のワイバーン',
  'Unknown object: ': 'オブジェクトがありません: ',
  'Nature': '自然',
  'Leafy tree ': '広葉樹 ',
  'Maple tree ': 'カエデ ',
  'Pine tree ': '針葉樹 ',
  'Blossom tree ': '花の木 ',
  'Snowy pine ': '雪の針葉樹 ',
  'Dead tree ': '枯れ木 ',
  'Palm tree ': 'ヤシの木 ',
  'Cactus': 'サボテン',
  'Round cactus': '丸いサボテン',
  'Bush ': '茂み ',
  'Autumn bush': '紅葉の茂み',
  'Snowy bush': '雪の茂み',
  'Rock 1': '岩 1',
  'Rock 2': '岩 2',
  'Boulder': '大きな岩',
  'Sandstone': '砂岩',
  'Ice rock': '氷の岩',
  'Black rock': '黒い岩',
  'Stump': '切り株',
  'Log': '丸太',
  'Blue crystal': '青い水晶',
  'Pink crystal': 'ピンクの水晶',
  'Green crystal': '緑の水晶',
  'Purple crystal': '紫の水晶',
  'Giant red mushroom': '大きな赤いキノコ',
  'Giant blue mushroom': '大きな青いキノコ',
  'Reeds': 'アシ',
  'Water lily': 'スイレン',
  'Tall grass': '背の高い草',
  'Flower patch': '花畑',
  'Bone pile': '骨の山',
  'Blue': '青い',
  'Red': '赤い',
  'Green': '緑の',
  'Purple': '紫の',
  'Buildings': '建物',
  ' tiled house': '瓦屋根の家',
  ' gabled house': '切妻屋根の家',
  'Thatched cottage': 'わらぶき小屋',
  'Shop': '店',
  'Inn': '宿屋',
  'Smithy': '鍛冶屋',
  'Adventurers\' guild': '冒険者ギルド',
  'Stone tower': '石の塔',
  'Windmill': '風車',
  'Sandy': '砂色の',
  ' tent': 'テント',
  'Props': '小物',
  'Street lamp': '街灯',
  'Fence (across) ': '柵（横） ',
  'Fence (down)': '柵（縦）',
  'Barrel': '樽',
  'Apple crate': 'リンゴの木箱',
  'Grain crate': '穀物の木箱',
  'Bench': 'ベンチ',
  'Signpost': '看板',
  'Training dummy': '訓練用かかし',
  'Post': '杭',
  'Cabbage': 'キャベツ',
  'Carrot': 'ニンジン',
  'Pumpkin': 'カボチャ',
  'Crop: ': '作物: ',
  'Fountain': '噴水',
  'Wooden crate': '木箱',
  'Treasure chest': '宝箱',
  'Red treasure chest': '赤い宝箱',
  'Blue treasure chest': '青い宝箱',
  ' (open)': '（開）',
  'Well': '井戸',
  'Goddess statue': '女神像',
  ' market stall': '屋台',
  'Cart': '荷車',
  'Haystack': '干し草の山',
  ' banner': '旗',
  'Campfire': 'たき火',
  'Mailbox': '郵便受け',
  'Notice board': '掲示板',
  'Anvil': '金床',
  'Witch\'s cauldron': '魔女の大釜',
  'Dungeon': 'ダンジョン',
  'Wall torch': '壁のたいまつ',
  'Brazier': '火鉢',
  'Stone pillar': '石柱',
  'Broken pillar': '折れた柱',
  'Gravestone': '墓石',
  'Cross gravestone': '十字の墓石',
  'Iron gate': '鉄格子',
  'Iron gate (open)': '鉄格子（開）',
  'Lever': 'レバー',
  'Lever (pulled)': 'レバー（引いた）',
  'Pressure plate': '踏み板',
  'Stairs down': '下り階段',
  'Stairs up': '上り階段',
  'Portal': 'ポータル',
  'Memory crystal': '記憶の水晶',
  'Altar': '祭壇',
  'Coffin': '棺',
  'Pale blue': '水色の',
  'Clay': '土色の',
  ' pot': '壺',
  'Spike trap': 'トゲの罠',
  'Cobweb': 'クモの巣',
  'Indoors': '室内',
  ' bed': 'ベッド',
  'Table': 'テーブル',
  'Round table': '丸テーブル',
  'Chair': '椅子',
  'Stool': 'スツール',
  'Bookshelf': '本棚',
  'Potion shelf': '薬の棚',
  'Pantry shelf': '食料棚',
  'Dresser': 'たんす',
  'Wood': '木の',
  'Stone': '石の',
  ' counter': 'カウンター',
  'Fireplace': '暖炉',
  'Stove': 'かまど',
  'Potted plant': '鉢植え',
  ' rug': 'じゅうたん',
  'Indoor window': '室内の窓',
  'Landscape painting': '風景画',
  'Weapon rack': '武器立て',
  'Ground': '地面',
  'Grassland': '草地',
  'Forest floor': '森の地面',
  'Dry grass': '枯れ草',
  'Leafy ground': '落ち葉の地面',
  'Starlit grass': '星明かりの草地',
  'Dirt path': '土の道',
  'Furrows': '畑のうね',
  'Swamp mud': '沼の泥',
  'Sand': '砂',
  'Snowfield': '雪原',
  'Ice sheet': '氷の床',
  'Volcanic ash': '火山灰',
  'Hardened lava': '固まった溶岩',
  'Cave floor': '洞窟の床',
  'Gravel': '砂利',
  'Floors': '床',
  'Cobblestone path': '石畳の道',
  'Brick road': 'れんが道',
  'Flagstone plaza': '敷石の広場',
  'Dungeon floor': 'ダンジョンの床',
  'Mossy ruins': '苔むした遺跡',
  'Sandstone floor': '砂岩の床',
  'Marble': '大理石',
  'Hardwood floor': '木の床',
  'Dark hardwood floor': '暗い木の床',
  'Kitchen tile': '台所のタイル',
  'Straw mat': 'わらの敷物',
  'Red carpet': '赤いカーペット',
  'Blue carpet': '青いカーペット',
  'Water': '水',
  'Wooden bridge (down)': '木の橋（縦）',
  'Wooden bridge (across)': '木の橋（横）',
  'Stone bridge': '石橋',
  'Shallow water': '浅瀬',
  'Lava': '溶岩',
  'Swamp': '沼',
  'Wall': '壁',
  'Cave wall': '洞窟の壁',
  'Brick wall': 'れんがの壁',
  'Castle wall': '城壁',
  'Dungeon wall': 'ダンジョンの壁',
  'House wall': '家の壁',
  'Green wallpaper': '緑の壁紙',
  'Log wall': '丸太の壁',
  'Grassy cliff': '草の崖',
  'Sandy cliff': '砂の崖',
  'Snowy cliff': '雪の崖',
  'Volcanic cliff': '火山の崖',
  'Ice wall': '氷の壁',
  'Hedge': '生け垣',
  'Blank': '空白',
  'Potion': 'ポーション',
  'Restores 20 HP': 'HPを20回復する',
  'Large Potion': '大きなポーション',
  'Restores 60 HP': 'HPを60回復する',
  'Ether': 'エーテル',
  'Restores 15 MP': 'MPを15回復する',
  'Large Ether': '大きなエーテル',
  'Restores 40 MP': 'MPを40回復する',
  'Elixir': 'エリクサー',
  'Fully restores HP and MP': 'HPとMPを全回復する',
  'Antidote': '毒消し',
  'Bitter, but it settles the stomach': '苦いけれど、おなかが落ち着く',
  'Wine': 'ワイン',
  'For grown-ups only': '大人だけの飲み物',
  'Apple': 'リンゴ',
  'Crisp. Restores 6 HP': 'シャキッとしている。HP6回復',
  'Green Apple': '青リンゴ',
  'Tart. Restores 5 HP': 'すっぱい。HP5回復',
  'Golden Apple': '黄金のリンゴ',
  'It gleams. Restores 100 HP': 'きらきら光る。HP100回復',
  'Bread': 'パン',
  'Restores 12 HP': 'HP12回復',
  'Cheese': 'チーズ',
  'Restores 14 HP': 'HP14回復',
  'Meat': '肉',
  'Restores 25 HP': 'HP25回復',
  'Fish': '魚',
  'Restores 15 HP': 'HP15回復',
  'Red Fish': '赤い魚',
  'Restores 22 HP': 'HP22回復',
  'Egg': '卵',
  'Restores 7 HP': 'HP7回復',
  'Strawberry Cake': 'いちごケーキ',
  'Tastes like a special day': '特別な日の味がする',
  'Pumpkin Soup': 'カボチャのスープ',
  'Warm. Restores 30 HP': 'あたたかい。HP30回復',
  'Used in cooking and medicine': '料理や薬に使う',
  'Blue Mushroom': '青いキノコ',
  'Glows faintly at night': '夜になるとほのかに光る',
  'Herb': '薬草',
  'Restores 8 HP. A medicine ingredient': 'HP8回復。薬の材料',
  'Restores 5 HP': 'HP5回復',
  'Wooden Sword': '木の剣',
  'For practice': '練習用の剣',
  'Iron Sword': '鉄の剣',
  'A trusty sword': '頼れる剣',
  'Golden Sword': '黄金の剣',
  'A shiny sword': 'ぴかぴかの剣',
  'Frost Sword': '霜の剣',
  'The blade is cold': '刃がひんやり冷たい',
  'Flame Sword': '炎の剣',
  'A burning greatsword': '燃えさかる大剣',
  'Greatsword': '大剣',
  'Heavy': 'ずっしり重い',
  'Dagger': '短剣',
  'Light and quick': '軽くて速い',
  'Spear': '槍',
  'Long reach': '間合いが長い',
  'Axe': '斧',
  'Cuts trees too': '木も切れる',
  'Hammer': 'ハンマー',
  'For tough enemies': '硬い敵に',
  'Bow': '弓',
  'A ranger\'s bow': '森番の弓',
  'Wooden Staff': '木の杖',
  'Strengthens magic': '魔法が強くなる',
  'Flame Staff': '炎の杖',
  'Greatly strengthens magic': '魔法がとても強くなる',
  'Star Wand': '星の杖',
  'Small but strong': '小さいけれど強い',
  'Wooden Shield': '木の盾',
  'A basic shield': '基本の盾',
  'Iron Shield': '鉄の盾',
  'Sturdy': '頑丈だ',
  'Royal Shield': '王国の盾',
  'Engraved with a crest': '紋章が刻まれている',
  'Helmet': '兜',
  'Protects your head': '頭を守る',
  'Crown': '王冠',
  'Heavy and bright': '重くて輝いている',
  'Leather Armor': '革のよろい',
  'Easy to move in': '動きやすい',
  'Iron Armor': '鉄のよろい',
  'Solid': 'がっしりしている',
  'Mage Robe': '魔法使いのローブ',
  'Woven with magic': '魔力が織り込まれている',
  'Red Cape': '赤いマント',
  'Flutters in the wind': '風にはためく',
  'Boots': 'ブーツ',
  'Quickens your step': '足が速くなる',
  'Gloves': '手袋',
  'Firms up your grip': '手に力が入る',
  'Ruby Ring': 'ルビーの指輪',
  'Strengthens attacks': '攻撃が強くなる',
  'Sapphire Ring': 'サファイアの指輪',
  'Necklace': '首飾り',
  'Keeps you safe': '身を守ってくれる',
  'Key': '鍵',
  'It opens something': '何かを開ける鍵',
  'Iron Key': '鉄の鍵',
  'An old key': '古びた鍵',
  'Red Key': '赤い鍵',
  'Warm to the touch': 'さわると温かい',
  'Letter': '手紙',
  'A sealed letter': '封をした手紙',
  'Area Map': '周辺の地図',
  'A map of the area': 'このあたりの地図',
  'Scroll': '巻物',
  'Covered in old writing': '古い文字がびっしり書かれている',
  'Red Book': '赤い本',
  'A storybook': '物語の本',
  'Blue Book': '青い本',
  'Magic for beginners': '魔法の入門書',
  'Lantern': 'ランタン',
  'Lights up the dark': '暗闇を照らす',
  'Oil Lamp': 'オイルランプ',
  'Warm when rubbed': 'こすると温かい',
  'Bell': 'ベル',
  'Rings clearly': '澄んだ音がする',
  'Flute': '笛',
  'Sounds like the wind': '風のような音がする',
  'Hourglass': '砂時計',
  'Time flows on': '時は流れる',
  'Crystal Ball': '水晶玉',
  'Something shimmers inside': '中で何かが揺らめく',
  'Life Shard': '命のかけら',
  'Raises max HP by 10': '最大HPが10増える',
  'Star Shard': '星のかけら',
  'Raises max MP by 5': '最大MPが5増える',
  'Bomb': '爆弾',
  'Deals 30 damage to nearby enemies': '近くの敵に30ダメージ',
  'Old Coin': '古い金貨',
  'Sells for a lot': '高く売れる',
  'Pouch': '小袋',
  'Ruby': 'ルビー',
  'A red gem': '赤い宝石',
  'Sapphire': 'サファイア',
  'A blue gem': '青い宝石',
  'Emerald': 'エメラルド',
  'A green gem': '緑の宝石',
  'Amethyst': 'アメジスト',
  'A purple gem': '紫の宝石',
  'Diamond': 'ダイヤモンド',
  'The hardest gem': 'いちばん硬い宝石',
  'Iron Ore': '鉄鉱石',
  'Smelts into iron': '製錬すると鉄になる',
  'Gold Ore': '金鉱石',
  'Smelts into gold': '製錬すると金になる',
  'Iron Ingot': '鉄のインゴット',
  'For making weapons': '武器の材料',
  'Gold Ingot': '金のインゴット',
  'Dazzling': 'まぶしい',
  'Firewood': 'まき',
  'Well dried': 'よく乾いている',
  'Feather': '羽根',
  'Weighs nothing': 'とても軽い',
  'Phoenix Feather': '不死鳥の羽根',
  'Pleasantly warm': 'ほんのり温かい',
  'Bone': '骨',
  'Somebody\'s bone': 'だれかの骨',
  'Fang': '牙',
  'Sharp': '鋭い',
  'Shell': '甲羅',
  'Jelly': 'ゼリー',
  'Squishy': 'ぷにぷにする',
  'Spider Silk': 'クモの糸',
  'Very tough': 'とても丈夫',
  'World Tree Leaf': '世界樹の葉',
  'Faintly fragrant': 'ほのかに香る',
  'Dragon Scale': '竜のうろこ',
  'Fireproof': '燃えない',
  'Pickaxe': 'つるはし',
  'Breaks rocks': '岩を砕く',
  'Fishing Rod': '釣りざお',
  'For the waterside': '水辺で使う',
  'Sword slash': '剣の一閃',
  'Flame slash': '炎の一閃',
  'Shadow slash': '影の一閃',
  'Claw': 'ひっかき',
  'Impact': '打撃',
  'Blaze': '火炎',
  'Explosion': '爆発',
  'Fire pillar': '火柱',
  'Ice': '氷',
  'Blizzard': '吹雪',
  'Lightning': '稲妻',
  'Heal': '回復',
  'Light pillar': '光の柱',
  'Darkness': '闇',
  'Poison': '毒',
  'Splash': '水しぶき',
  'Wind': '風',
  'Level up': 'レベルアップ',
  'Power up': '強化',
  'Weaken': '弱体化',
  'Puff of smoke': '煙',
  'Dust': '土ぼこり',
  'Sparkle': 'きらめき',
  'Teleport': 'テレポート',
  'Shockwave': '衝撃波',
  'Leaf whirl': '落ち葉のつむじ風',
  'Music note': '音符',
  'Heart': 'ハート',
  'Surprised': 'びっくり',
  'Curious': 'ふしぎ',
  'Silent': '沈黙',
  'Love': '好き',
  'Singing': '歌',
  'Sleepy': 'ねむい',
  'Flustered': 'あせり',
  'Angry': '怒り',
  'Idea': 'ひらめき',
  'Twinkle': 'きらり',
  'Money': 'お金',
  'Meadow': '草原',
  'Forest': '森',
  'Autumn forest': '秋の森',
  'Towns': '町',
  'Longhouse': '丸太の長屋',
  'Red townhouse': '赤い三階建て',
  'Blue townhouse': '青い三階建て',
  'Green townhouse': '緑の三階建て',
  'House on stilts': '高床の家',
  'Mud brick house': '日干しれんがの家',
  'Domed house': '丸屋根の家',
  'Warehouse': '倉庫',
  'Barn': '納屋',
  'Lighthouse': '灯台',
  'Chapel': '礼拝堂',
  'Round hut': '丸い小屋',
  'Mushroom house': 'キノコの家',
  'Snow house': '氷の家',
  'Manor': '屋敷',
  'Ruined house': '崩れた家',
  'Snowy cottage': '雪の小屋',
  'Snowy gabled house': '雪の切妻屋根の家',
  'River town': '川辺の町',
  'Harbor': '港',
  'Hillside town': '丘の町',
  'Market street': '市場通り',
  'Forest hamlet': '森の集落',
  'Walled town': '城壁の町',
  'Island village': '島の村',
  'Camp in the ruins': '廃墟の野営地',
  'Road': '道',
  'River crossing': '川を渡る橋',
  'Camp': '野営地',
  'Broken cart': '壊れた荷車',
  'Jiho': 'ジホ',
  'Hoodie, short hair': 'パーカー、ショートヘア',
  'Yuna': 'ユナ',
  'Hoodie, bob': 'パーカー、ボブ',
  'Siwoo': 'シウ',
  'School uniform, short hair': '制服、ショートヘア',
  'Arin': 'アリン',
  'School uniform, bob': '制服、ボブ',
  'Dohyeon': 'ドヒョン',
  'Suit, short hair': 'スーツ、ショートヘア',
  'Jimin': 'ジミン',
  'Suit, bob': 'スーツ、ボブ',
  'Hyeon': 'ヒョン',
  'Store clerk': 'コンビニ店員',
  'Mr. Bae': 'ペ課長',
  'Office worker': '会社員',
  'Modern': '現代',
  'Asphalt': 'アスファルト',
  'Distant city': '遠くの街',
  'Road with a center line': 'センターラインのある道路',
  'Crosswalk': '横断歩道',
  'Sidewalk': '歩道',
  'Curb': '縁石',
  'Yellow paving': '点字ブロック',
  'Concrete': 'コンクリート',
  'Light wood floor': '明るい木の床',
  'Store tiles': '店のタイル',
  'Puddle': '水たまり',
  'Papered wall': '壁紙の壁',
  'Blue low bed': '青いローベッド',
  'Pink low bed': 'ピンクのローベッド',
  'Computer desk': 'パソコンデスク',
  'Desk with an old computer': '古いパソコンの机',
  'Desk chair': 'デスクチェア',
  'Fridge': '冷蔵庫',
  'Kitchen sink': '流し台',
  'Washing machine': '洗濯機',
  'Drying rack': '物干し',
  'Low table with cup noodles': 'カップ麺ののったちゃぶ台',
  'Clothes rail': 'ハンガーラック',
  'TV': 'テレビ',
  'Old TV': '古いテレビ',
  'Game console': 'ゲーム機',
  'Backpack': 'リュック',
  'Pile of books': '本の山',
  'Poster': 'ポスター',
  'Window over the city': '街の見える窓',
  'Apartment door': '玄関ドア',
  'Store shelf': '商品棚',
  'Drinks cooler': 'ドリンク冷蔵庫',
  'Modern street light': '現代の街灯',
  'Traffic light': '信号機',
  'Vending machine': '自動販売機',
  'Phone booth': '電話ボックス',
  'Delivery truck': '配達トラック',
  'White car': '白い車',
  'Taxi': 'タクシー',
  'Bus stop': 'バス停',
  'Utility pole': '電柱',
  'Bicycle': '自転車',
  'Trash bags': 'ごみ袋',
  'Table with a parasol': 'パラソルテーブル',
  'Guard rail': 'ガードレール',
  'All-night store': '24時間コンビニ',
  'Apartment block': 'マンション',
  'Small flats above a shop': '店の上のワンルーム',
  'Old brick flats': '古いれんがのアパート',
  'Corner shop': '町の商店',
  'Small flat': 'ワンルーム',
  'Night street': '夜の通り',
  'Phone': 'スマホ',
  'No signal. 3% battery left': '圏外。電池残り3%',
  'Cup Noodles': 'カップ麺',
  'Restores 25 HP. Just add hot water': 'HP25回復。お湯さえあればいい',
  'Rice Triangle': '三角おにぎり',
  'Restores 18 HP. Open it in order: 1, 2, 3': 'HP18回復。1、2、3の順に開ける',
  'Energy Drink': 'エナジードリンク',
  'Restores 20 MP. Sleep can wait': 'MP20回復。眠るのは後で',
  'Earphones': 'イヤホン',
  'The song in them is still playing': 'まだ曲が流れている',
  'ID Card': '社員証',
  'A photo of someone who looks tired': '疲れた顔の人の写真',
  'Lighter': 'ライター',
  'Fire without a spell': '呪文のいらない火',
  'Flashlight': '懐中電灯',
  'A small moon you can switch on': 'つけたり消したりできる小さな月',
  'Phone vibration': 'スマホの振動',
  'Car horn': 'クラクション',
  'Typing': 'タイピング',
  'Notice window': 'お知らせウィンドウ',
  'Rewind': '巻き戻し',
  'City after midnight': '真夜中すぎの街',
  'Light': '光',
  'Into the screen': '画面の中へ',
  'Eyes closing': '閉じるまぶた',
  'Magic circle': '魔法陣',
  'Roadside shrine': '道ばたの女神像',
  'Old ruins': '古い遺跡',
  'Small field': '小さな畑',
  'Roadside stall': '道ばたの屋台',
  'Roadside graves': '道ばたの墓',
  'Lone windmill': 'ぽつんと立つ風車',
  'Watchtower': '見張り塔',
  'Snowlands': '雪国',
  'Desert': '砂漠',
  'Swampland': '湿地',
  'Volcano': '火山',
  'Starlit field': '星明かりの野',
  'Cave': '洞窟',
  'Lava cave': '溶岩洞窟',
  'Ice cave': '氷の洞窟',
  'Castle': '城',
  'House': '家の中',
  'Lantern Village': 'ともしび村',
  'Piano': 'ピアノ',
  'Electric piano': 'エレクトリックピアノ',
  'Harp': 'ハープ',
  'Guitar': 'ギター',
  'Oud': 'ウード',
  'Celesta': 'チェレスタ',
  'Concert flute': 'フルート',
  'Ocarina': 'オカリナ',
  'Violin': 'バイオリン',
  'Strings': 'ストリングス',
  'Cello': 'チェロ',
  'Brass': '金管',
  'Choir': '合唱',
  'Double bass': 'コントラバス',
  'Night in Lantern Village': 'ともしび村の夜',
  'Country road': '田舎道',
  'Deep forest': '深い森',
  'Dripping cave': 'しずくの洞窟',
  'Shade': '日陰',
  'Snowflakes': '雪の花',
  'Sandstorm': '砂嵐',
  'Royal hall': '王の広間',
  'Warm home': 'あたたかい家',
  'Clash': '激突',
  'Giant shadow': '巨大な影',
  'Farewell': '別れ',
  'Victory': '勝利',
  'Festival night': '祭りの夜',
  'Secret of the stars': '星の秘密',
  'Select': '選択',
  'Confirm': '決定',
  'Cancel': 'キャンセル',
  'Swing': '振る',
  'Damage': 'ダメージ',
  'Defeat': '撃破',
  'Coin': 'コイン',
  'Obtain': '入手',
  'Recover': '回復',
  'Quest chime': 'クエスト音',
  'Door': '扉',
  'Chest': '箱',
  'Jump': 'ジャンプ',
  'Alert': '警告',
  'Save': 'セーブ',
  'Move': '移動',
  'Footstep': '足音',
  'Drink': '飲む',
  'Rumble': '地鳴り',
  'Night': '夜',
  'Day': '昼',
  'Sunset': '夕焼け',
  'Max HP': '最大HP',
  'Max MP': '最大MP',
  'Attack': '攻撃',
  'Magic': '魔法',
  'Defense': '防御',
  'Speed': '速さ',
  'Critical': '会心',
  'Weapon': '武器',
  'Shield': '盾',
  'Head': '頭',
  'Body': '体',
  'Accessory': '飾り',
  'Bag': 'かばん',
  'Stats': '能力',
  'Status': 'ステータス',
  'Skills': 'スキル',
  'Menu': 'メニュー',
  'New': '新着',
  'Quests': 'クエスト',
  'Co-op': '協力',
  'Gold': 'ゴールド',
  'Slash': '斬る',
  'Talk': '話す',
  'Next': '次へ',
  'All': 'すべて',
  'Consumables': '消耗品',
  'Gear': '装備',
  'Materials': '素材',
  'Key items': '大事なもの',
  'Fireball': 'ファイアボール',
  '{0}×{1}, {2} frames': '{0}×{1}、{2}フレーム',
  'Sparring dummy': '打ち返すかかし',
  'Counter': 'カウンター',
  'Weapon shop': '武器屋',
  'Apothecary': '薬屋',
  'General store': '雑貨屋',
  'Swords on the wall': '壁にかけた剣',
  'Shields on the wall': '壁にかけた盾',
  'Armor stand': 'よろい掛け',
  'Forge': '炉',
  'Cold forge': '火の消えた炉',
  'Quenching tub': '焼き入れ桶',
  'Grindstone': '砥石',
  'Tools on the wall': '壁にかけた道具',
  'Coal bin': '石炭入れ',
  'Drying herbs': '干した薬草',
  'Alchemy table': '調合台',
  'Room keys': '部屋の鍵',
  'Stacked kegs': '積まれた酒樽',
  'Sacks': '袋の山',
  'Cloth shelf': '布の棚',
  'Table with a candle': 'ろうそくのテーブル',
  'Every blade here is sharp. Looking for something?': 'ここの刃はどれも切れ味抜群だ。何か探してるのか？',
  'Hold it in your hand before you decide.': '手に取ってから決めな。',
  'Mind the sparks. What do you need?': '火花に気をつけな。何が要る？',
  'Good metal makes good gear.': 'いい金属がいい道具になるんだ。',
  'Bring me the metal and I\'ll do the rest.': '金属を持ってきな。あとは任せろ。',
  'You look tired. Come in, come in.': 'お疲れのようですね。さあ、どうぞ中へ。',
  'Something warm before bed?': '寝る前に温かいものでもいかがですか？',
  'Something hurts? Or just being careful?': 'どこか痛みますか？それとも念のため？',
  'Small sips. It works better that way.': '少しずつ飲んでくださいね。そのほうがよく効きます。',
  'Welcome! If I have it, it\'s here somewhere.': 'いらっしゃい！あるものなら、どこかにあるはずだよ。',
  'Show me your goods': '品物を見せて',
  'I\'d like something made': '作ってほしいものがある',
  'A room, please': '一部屋お願いします',
  'Just looking': '見ているだけです',
  'A night is {0} gold. Will you stay?': '一晩{0}ゴールドです。泊まっていきますか？',
  'I\'ll stay': '泊まります',
  'Not tonight': '今夜はやめておきます',
  'You\'re a little short. Come back any time.': '少し足りませんね。またいつでもどうぞ。',
  'Sleep well.': 'おやすみなさい。',
  'Good morning! Did you rest well?': 'おはようございます！よく眠れましたか？',
  'Save your journey so far?': 'ここまでの旅を記録しますか？',
  'Not now': '今はいい',
  'Make': '作る',
  'Strengthen': '強化',
  'What shall I make?': '何を作ろうか？',
  'There, {0}. Still warm!': 'ほら、{0}だ。まだ温かいぞ！',
  'You have nothing to strengthen': '強化できる装備がありません',
  'At its best': 'これ以上は上げられません',
  '{0} is now +{1}!': '{0}、これで+{1}だ！',
  'You don\'t have what it takes': '材料かゴールドが足りません',
  'That isn\'t made here': 'ここでは作れません',
  'You can\'t do that here': 'ここではできません',
  'Ice Lance': 'アイスランス',
  'Goes through every enemy in its way and slows them': '進む先の敵をすべて貫き、動きを遅くする',
  'A snowstorm stays for three seconds and slows enemies': '吹雪が3秒間吹き荒れ、敵の動きを遅くする',
  'Sword Wave': '剣気',
  'The swing flies ahead and cuts through enemies': '振った剣の気が飛び、敵を貫いて斬る',
  'Flurry': '連続斬り',
  'Four quick cuts at the enemy in front': '前の敵を素早く4回斬る',
  'Leaping Slam': '飛びかかり斬り',
  'Leaps in and drives the blade into the ground': '飛びかかって剣を地面に突き立てる',
  'For a moment, blocks one blow and strikes back': '少しの間、攻撃を一度防いで反撃する',
  'Rapid Fists': '連打',
  'Six punches in a row, and the last one sends the enemy back': '6回続けて殴り、最後の一発で吹き飛ばす',
  'Rising Fist': '突き上げ',
  'Knocks enemies into the air': '敵を空中へ打ち上げる',
  'Flying Kick': '飛び蹴り',
  'Flies at an enemy and kicks it far away': '敵に飛びかかり、遠くへ蹴り飛ばす',
  'Palm Blast': '掌風',
  'Pushes out a ball of force that hits from afar': '手のひらから気を放ち、遠くの敵を打つ',
  'Focus': '気合',
  'For 10 seconds, attack rises and blows do not push you back': '10秒間、攻撃力が上がり、攻撃を受けても押されない',
  'Arrow Rain': '矢の雨',
  'Arrows pour down where the enemy stands': '敵のいる場所に矢が降り注ぐ',
  'Spells': '魔法',
  'Swordplay': '剣術',
  'Martial arts': '武術',
  'Archery': '弓術',
  'Support': '補助',
  'You need a sword for that': '剣を装備していないと使えません',
  'You need a bow for that': '弓を装備していないと使えません',
  'You need empty hands for that': '素手でないと使えません',
  'Magic circle: Force': '魔法陣：気',
  'Single cut': '一閃',
  'Blade slam': '剣の叩きつけ',
  'Ready to counter': 'カウンターの構え',
  'Striking back': '反撃',
  'Punch': 'パンチ',
  'Rising fist': '突き上げる拳',
  'Kick impact': '蹴りの衝撃',
  'Force burst': '気の爆発',
  'Gathered force': '集まる気',
  'Arrow rain': '降り注ぐ矢',
  'Quick cuts': '素早い斬り',
  'Slam': '叩きつけ',
  'Quick punches': '素早い拳',
  'Force': '気',
  'Arrows': '矢',
  'Counterstrike': 'カウンター',
  'Chain Lightning': 'チェインライトニング',
  'Jumps from enemy to enemy, up to five': '敵から敵へ、最大5体まで飛び移る',
  'Meteor': 'メテオ',
  'A burning rock falls on the enemy ahead': '前方の敵に燃える岩が落ちる',
  'Earthquake': 'アースクエイク',
  'Shakes the ground and leaves enemies dizzy': '地面を揺らし、敵をふらつかせる',
  'Leaf Blades': 'リーフブレード',
  'Five leaves fly out like a fan': '5枚の葉が扇のように飛ぶ',
  'Tidal Wave': 'タイダルウェーブ',
  'A wave rolls ahead and sweeps enemies along': '波が前へ押し寄せ、敵を押し流す',
  'Poison Mist': 'ポイズンミスト',
  'A poison cloud stays where the enemy stands': '敵のいる場所に毒の雲がとどまる',
  'Dark Vortex': 'ダークボルテックス',
  'Pulls enemies in toward you': '周りの敵を自分のほうへ引き寄せる',
  'Life Drain': 'ライフドレイン',
  'Half of the damage comes back as HP': '与えたダメージの半分がHPになって戻る',
  'Spinning Slash': '回転斬り',
  'Cuts all around you. Uses attack': '周囲をぐるりと斬る。攻撃で強くなる',
  'Dash Strike': '突進斬り',
  'Runs through enemies and cuts them. Uses attack': '敵の間を駆け抜けて斬る。攻撃で強くなる',
  'Blink': 'ブリンク',
  'Slips ahead in an instant, unharmed': '傷つかずに一瞬で前へ移動する',
  'Lullaby': '子守唄',
  'Nearby enemies sleep until they are hit': '周りの敵が攻撃を受けるまで眠る',
  'Spring Rain': '春の雨',
  'Restores HP little by little for 10 seconds': '10秒間、HPを少しずつ回復する',
  'Barrier': 'バリア',
  'Takes damage for you until it breaks': '壊れるまでダメージを代わりに受ける',
  'Battle Cry': '雄たけび',
  'Raises attack and magic for 12 seconds': '12秒間、攻撃と魔法が上がる',
  'Tailwind': '追い風',
  'Makes you faster for 12 seconds': '12秒間、足が速くなる',
  'Fire burst': '炎の破裂',
  'Ice spikes': '氷のトゲ',
  'Ice shatter': '氷の砕け',
  'Snowstorm': '吹雪の嵐',
  'Thunder strike': '落雷',
  'Electric burst': '電気の破裂',
  'Chain lightning': '連なる稲妻',
  'Leaf cut': '葉の斬撃',
  'Rising wave': 'せり上がる波',
  'Poison mist': '毒の霧',
  'Dark vortex': '闇の渦',
  'Life drain': '命の吸収',
  'Draining bite': '吸血の牙',
  'Falling light': '降りそそぐ光',
  'Healing light': '癒しの光',
  'Spring rain': '春の雨',
  'Barrier (standing)': 'バリア（持続）',
  'Blocked': '防いだ',
  'Battle cry': '雄たけび',
  'Spinning slash': '回転斬り',
  'Cross cut': '十字斬り',
  'Asleep': '眠り',
  'Frozen': '凍結',
  'Dizzy': 'ふらつき',
  'Slowed': '鈍足',
  'Gust': '突風',
  'Electric zap': '電撃',
  'Dark magic': '闇の魔法',
  'Magic circle: Fire': '魔法陣: 炎',
  'Magic circle: Ice': '魔法陣: 氷',
  'Magic circle: Lightning': '魔法陣: 雷',
  'Magic circle: Life': '魔法陣: 命',
  'Magic circle: Light': '魔法陣: 光',
  'Magic circle: Dark': '魔法陣: 闇',
  'Magic circle: Poison': '魔法陣: 毒',
  'Magic circle: Water': '魔法陣: 水',
  'Magic circle: Wind': '魔法陣: 風',
  'Magic circle: Earth': '魔法陣: 大地',
  'Magic circle: Dream': '魔法陣: 夢',
  'Throws a ball of fire ahead': '前方に火の玉を放つ',
  'Ice Spikes': 'アイススパイク',
  'Freezes nearby enemies': '近くの敵を凍らせる',
  'Thunderbolt': 'サンダーボルト',
  'Strikes the three nearest enemies': '近くの敵3体に雷を落とす',
  'Restores HP': 'HPを回復する',
  'Calls down light over a wide area': '広い範囲に光を降らせる',
  'Whirlwind': 'つむじ風',
  'Pushes enemies away': '敵を吹き飛ばす',
  'Unknown monster: ': 'モンスターがいません: ',
  'Can\'t find layout \'{0}\' for map \'{1}\'': 'マップ「{1}」のlayout「{0}」が見つかりません',
  'Unknown map: ': 'マップがありません: ',
  'Open': '開ける',
  'It\'s locked. You need: {0}.': '鍵がかかっている。{0}が必要だ。',
  'Read': '読む',
  'Inspect': '調べる',
  'There is no \'{0}\' on this map': 'このマップに「{0}」はありません',
  'On a server, list it in STORY.online and use g.grant instead of {0}': 'サーバー方式では{0}の代わりに、STORY.onlineに書いてg.grantを使ってください',
  'Unknown item: ': 'アイテムがありません: ',
  '{0} gold': '{0}ゴールド',
  'Unknown quest: ': 'クエストがありません: ',
  'New quest: ': '新しいクエスト: ',
  'Quest updated: ': 'クエスト進行: ',
  'Quest complete: ': 'クエスト達成: ',
  'Unknown grant: ': '報酬がありません: ',
  'New skill: ': '新しいスキル: ',
  'On a server, list the battle in STORY.online.battles and call g.battle(list, { id })': 'サーバー方式の戦闘はSTORY.online.battlesに書き、g.battle(list, { id })で呼び出してください',
  'You left the battle': '戦闘から離れた',
  'You reached level {0}': 'レベル{0}になりました',
  'Everything goes dark…': '目の前が真っ暗になった…',
  'You don\'t need that right now': '今は必要ありません',
  '{0}s': '{0}秒',
  'Not enough MP': 'MPが足りません',
  'Depth of field': '被写界深度',
  'Bloom': 'ブルーム',
  'Water reflections': '水面の反射',
  'The game was running slowly, so graphics are now Medium': '動作が重いため、グラフィックを「中」に下げました',
  'The game was running slowly, so graphics are now Low': '動作が重いため、グラフィックを「低」に下げました',
  'Graphics': 'グラフィック',
  'High': '高',
  'Medium': '中',
  'Low': '低',
  'If the game feels slow, choose a lower setting.': 'ゲームが重いときは下げてみてください。',
  'Screen movement': '画面の動き',
  'Reduce shaking and motion': '揺れや動きを減らす',
  'For makers': '制作者向け',
  'Players don\'t see anything below.': 'これより下はプレイヤーには表示されません。',
  'Cloud saving isn\'t available here': 'ここではクラウドセーブを使えません',
  'The cloud isn\'t responding': 'クラウドが応答しません',
  'Sign in to use cloud saving': 'クラウドセーブを使うにはログインしてください',
  'Couldn\'t reach the cloud': 'クラウドに接続できませんでした',
  'Live save': 'リアルタイムセーブ',
  'Co-op save': '協力プレイの記録',
  'Autosave': 'オートセーブ',
  'Slot {0}': 'スロット{0}',
  'Test play isn\'t saved': 'テストプレイはセーブされません',
  'The server saves for you': 'サーバーが自動でセーブしています',
  'Saving as you play': '遊びながらセーブされています',
  'You can save once this scene ends': 'この場面が終わるとセーブできます',
  'You can\'t save here': 'ここではセーブできません',
  'Saved to {0}': '{0}にセーブしました',
  'Couldn\'t save: ': 'セーブできませんでした: ',
  'You can\'t load while playing together': '協力プレイ中はロードできません',
  'Couldn\'t delete it': '削除できませんでした',
  'Saving again': 'セーブが再開しました',
  'Saving isn\'t working. Check your connection': 'セーブできていません。接続を確認してください',
  'That isn\'t a save code': 'セーブコードではありません',
  'Disconnected': '接続が切れました',
  'That isn\'t available here': 'ここでは使えません',
  'Playing together': '協力プレイを始めました',
  'Back to playing alone': 'ひとりプレイに戻りました',
  'Someone': 'だれか',
  '{0} joined': '{0}さんが参加しました',
  '{0} left': '{0}さんが退出しました',
  'Please slow down a little': 'もう少しゆっくり送ってください',
  'Not connected to the server': 'サーバーに接続していません',
  'The server isn\'t responding': 'サーバーが応答しません',
  'Joined the server': 'サーバーに入りました',
  'The server closed the connection': 'サーバーが接続を切りました',
  'Lost connection to the server': 'サーバーとの接続が切れました',
  'You can\'t do that': 'それはできません',
  'You were defeated. You\'ll wake up somewhere safe': '倒れてしまいました。安全な場所で目を覚まします',
  'Wood and brass': '木と真鍮',
  'Parchment scroll': '羊皮紙の巻物',
  'Mossy stone': '苔むした石',
  'Gilded tome': '金縁の魔法書',
  'Can\'t find the frame image: ': '枠の画像が見つかりません: ',
  'The server refused (': 'サーバーに拒否されました（',
  'Couldn\'t reach the server': 'サーバーに届きませんでした',
  'Test with another tab on this device': 'この端末の別のタブで試す',
  'Play with friends': '友だちと遊ぶ',
  'Check the server address': 'サーバーのアドレスを確認してください',
  'Couldn\'t connect to the server': 'サーバーに接続できませんでした',
  'Play with people viewing this artifact': 'このアーティファクトを見ている人と遊ぶ',
  'Only works in an artifact on claude.ai': 'claude.aiのアーティファクトでのみ使えます',
  'The live room isn\'t responding': 'リアルタイムルームが応答しません',
  'Can\'t join the live room here. Make sure you\'re signed in': 'ここではリアルタイムルームに入れません。ログインしているか確認してください',
  'Couldn\'t join the room': 'ルームに入れませんでした',
  'Game server': 'ゲームサーバー',
  '. Artifacts can\'t connect to outside servers': '。アーティファクトからは外部サーバーに接続できません',
  'Can\'t copy here': 'ここではコピーできません',
  'This device': 'この端末',
  'Pickle mini-app': 'ピックルのミニアプリ',
  'Muse space': 'ミューズスペース',
  'claude.ai artifact': 'claude.aiのアーティファクト',
  'Unknown platform: ': '対応していない実行環境です: ',
  'The End': 'おわり',
  'You can\'t sell that': 'それは売れません',
  'Not enough gold': 'ゴールドが足りません',
  'Take your time.': 'ごゆっくりどうぞ。',
  'Equipped': '装備中',
  'Nothing to sell': '売るものがありません',
  'Pick something': '品物を選んでください',
  'Sell': '売る',
  'Buy': '買う',
  'One less': 'ひとつ減らす',
  'One more': 'ひとつ増やす',
  'Max': '最大',
  'As many as possible': 'できるだけ多く',
  'It\'s equipped, so you can\'t sell it': '装備中なので売れません',
  'You need {0} more gold': 'あと{0}ゴールド足りません',
  'I\'ll take {0} × {1} for {2} gold.': '{0}を{1}個、{2}ゴールドで買い取ります。',
  'Here you go: {0} × {1}!': '{0}を{1}個、どうぞ！',
  'Wear': '身につける',
  'That suits you!': 'よくお似合いです！',
  '{0} owned': '所持数 {0}',
  'What are you selling?': '何を売ってくれますか？',
  'This screen is empty': '何もない画面です',
  'Use': '使う',
  'Take off': '外す',
  'Equip': '装備する',
  'Nothing here': '何もありません',
  '{0} to next level': '次のレベルまで {0}',
  ' options': 'を選ぶ',
  'You don\'t own any': '持っていません',
  'Pick a slot, then tap a skill to put it in. Tap it again to take it out.': 'スロットを選んでスキルを押すと入ります。もう一度押すと外れます。',
  'Tap a skill to put it on the button.': '押すとスキルボタンに入ります。',
  'Selected': '選択中',
  'Following': '追跡中',
  'Follow': '追跡する',
  'Main': 'メイン',
  'Side': 'サブ',
  'Finished': '完了したクエスト',
  'New main quest: ': '新しいメインクエスト: ',
  'EXP {0}': '経験値 {0}',
  'Reward': '報酬',
  'No quests yet': 'クエストはまだありません',
  ' (done)': '（達成）',
  'Your game is saved all the time while you play together. You can load older saves after you go back to playing alone.': '協力プレイ中はずっと自動でセーブされます。以前の記録は、ひとりプレイに戻るとロードできます。',
  'Your game is saved all the time. There\'s no need to save.': 'いつも自動でセーブされています。自分でセーブする必要はありません。',
  'Looking for saves…': '記録を探しています…',
  'Empty': '空き',
  'Load': 'ロード',
  'Overwrite': '上書き',
  'Are you sure?': '本当に？',
  'Delete': '削除',
  'Continue on another device': '別の端末で続ける',
  'Upload to cloud': 'クラウドに保存',
  'Download from cloud': 'クラウドから読み込む',
  'Uploaded to the cloud': 'クラウドに保存しました',
  'Couldn\'t upload': 'クラウドに保存できませんでした',
  'There\'s no save in the cloud': 'クラウドに記録がありません',
  'Couldn\'t download': '読み込めませんでした',
  'Move with a save code': 'セーブコードで移す',
  'Make a code': 'コードを作る',
  'Load from code': 'コードから読み込む',
  'Save code': 'セーブコード',
  'Paste a save code here': 'ここにセーブコードを貼り付けてください',
  'Code copied': 'コードをコピーしました',
  'Press and hold the code to copy it': 'コードを長押ししてコピーしてください',
  'Loaded': '読み込みました',
  'That save code isn\'t valid': 'このセーブコードは使えません',
  'Start over': '最初からやり直す',
  'Tap again to start over': 'もう一度押すと最初から始まります',
  'Saving isn\'t working. It will continue once you\'re back online.': 'セーブできていません。接続が戻ると続けてセーブします。',
  'The first save is coming up': 'まもなく最初のセーブをします',
  'Last saved: ': '最後のセーブ: ',
  'just now': 'たった今',
  ' s ago': '秒前',
  ' min ago': '分前',
  'Saved': 'セーブしました',
  'Save to which slot?': 'どのスロットにセーブしますか？',
  'Never mind': 'やめておく',
  'Not available in test play': 'テストプレイでは使えません',
  'Meet others who have the same story open. Once you start, they can see your name, character, position and messages.': '同じ物語を開いている人と出会えます。始めると、名前、キャラクター、位置、メッセージが一緒にいる人に見えます。',
  'Your name': '表示する名前',
  'Character': 'キャラクター',
  'Joining…': '参加しています…',
  'Couldn\'t join': '参加できませんでした',
  'Type the same word as your friends': '友だちと同じ言葉を入力',
  'Room name': 'ルーム名',
  'Server address': 'サーバーのアドレス',
  'Join server': 'サーバーに入る',
  'Enter a room name': 'ルーム名を入力してください',
  'Co-op is turned off in this game.': 'このゲームでは協力プレイがオフになっています。',
  'Connected to server': 'サーバーに接続中',
  'Playing together now': '協力プレイ中',
  '{0} others': 'ほかに{0}人',
  'Just you so far': 'まだひとりです',
  'Hide': '隠す',
  'Go back to playing alone': 'ひとりプレイに戻る',
  'Time-of-day colors': '時間帯の色合い',
  'Lantern and window light': 'ランタンと窓の明かり',
  'Slanted shadows': '傾く影',
  'Depth of field (DoF)': '被写界深度（DoF）',
  'Ripples and reflections': '波紋と反射',
  'Weather and particles': '天気と粒子',
  'God rays': '光の筋',
  'Cloud shadows': '雲の影',
  'Foreground leaves': '手前の葉',
  'Vignette': 'ビネット',
  'Off': 'オフ',
  'Map default': 'マップの設定どおり',
  'Clear': '晴れ',
  'Petals': '花びら',
  'Falling leaves': '落ち葉',
  'Rain': '雨',
  'Snow': '雪',
  'Fog': '霧',
  'Ash': '灰',
  'Stardust': '星くず',
  'Get a little closer to {0}': 'もう少し{0}に近づいてください',
  'Go back': '戻る',
  'Characters': '人物',
  'Monsters': 'モンスター',
  'Objects': 'オブジェクト',
  'Terrain': '地形',
  'Items': 'アイテム',
  'Effects': 'エフェクト',
  'Emotes and shots': '表情と弾',
  'Sounds': 'サウンド',
  'HP {0}  Attack {1}  Defense {2}': 'HP {0}  攻撃 {1}  防御 {2}',
  ', glows': '、光る',
  ', walk-through': '、通り抜け可',
  'character {0}': '文字 {0}',
  '(blank)': '（空白）',
  ', solid': '、通れない',
  'Emote': '表情',
  'Projectile': '飛び道具',
  '{0} songs and {1} sound effects. Tap to listen': 'BGM{0}曲と効果音{1}種。押すと聞けます',
  '{0} items. Tap one to see it larger and copy its code': '{0}個。押すと大きく表示し、コードをコピーできます',
  'Idle': '待機',
  'Walk': '歩く',
  'Hurt': '被弾',
  'Front': '前',
  'Back': '後ろ',
  'Right': '右',
  'Left': '左',
  'Save cancelled': '保存をやめました',
  'Copied': 'コピーしました',
  'Please copy it yourself': '自分でコピーしてください',
  'Paint': '塗る',
  'Fill': '塗りつぶす',
  'Place': '置く',
  'Erase': '消す',
  'Markers': '目印',
  'New map': '新しいマップ',
  'Start position': '開始位置',
  'Brush {0}': 'ブラシ {0}',
  '(Your dialogue goes here)': '（ここにせりふが入ります）',
  'Test': 'テスト',
  'Nothing to erase here. To change the ground, paint over it': 'ここに消すものはありません。地面を変えるには上から塗ってください',
  'Map code (paste into STORY.maps)': 'マップコード（STORY.mapsに貼り付け）',
  'Wooden floor': '板の間',
  'Sea': '海',
  'My first map': 'はじめてのマップ',
  'Copy': 'コピー',
  'Colors and shape': '色と形',
  'Equipment slots': '装備スロット',
  'Stat list': '能力値',
  'Layout': 'レイアウト',
  'Motion': '動き',
  'Window style': 'ウィンドウの形',
  'Plain': 'シンプル',
  'Color sets': '配色セット',
  'Single colors': '色を個別に',
  'Panel': 'パネル',
  'Slots': 'マス',
  'Dialogue and HUD': '会話とHUD',
  'Text': '文字',
  'Faint text': 'うすい文字',
  'Accent': '強調',
  'Text on accent': '強調の上の文字',
  'The window style sets the frame material. These colors fill the inside': '枠の素材はウィンドウの形で決まり、内側はこの色で塗られます',
  'Border': '枠線',
  'Single line': '一重線',
  'Double line': '二重線',
  'None': 'なし',
  'Corner roundness': '角の丸み',
  'Slots your character can equip. Rename, add or remove them': 'キャラクターが装備できるスロット。名前の変更、追加、削除ができます',
  'Remove': '取り除く',
  'Add a slot': 'スロットを追加',
  'New slot': '新しいスロット',
  'The gray text is the name to use in an item\'s slot. Example: slot: \'acc\'': '灰色の文字はアイテムのslotに書く名前です。例: slot: \'acc\'',
  'Starting value and growth per level': '初期値とレベルごとの成長',
  'Start': '開始',
  'Growth': '成長',
  'Hidden': '非表示',
  'Shown': '表示',
  'Add a stat': '能力値を追加',
  'Luck': '運',
  'You can put a new stat on items, read it in your story with g.stat(\'stat1\') or use it in formulas': '新しい能力値はアイテムに付けたり、物語の中でg.stat(\'stat1\')で読んだり、計算式に使ったりできます',
  'New sword': '新しい剣',
  'Write a description': '説明を書いてください',
  'Restores {0} HP and {1} MP': 'HPを{0}、MPを{1}回復',
  'Name': '名前',
  'Price': '価格',
  'Description': '説明',
  'Picture': '絵',
  'Main color': 'メインの色',
  'Second color': 'サブの色',
  'Type': '種類',
  'Equips to': '装備する場所',
  'Stat bonuses': '付く能力値',
  'HP restored': 'HP回復',
  'MP restored': 'MP回復',
  'Finish and put it in the bag': '完成してかばんに入れる',
  'Put {0} in the bag': '{0}をかばんに入れました',
  'Your items': '作ったアイテム',
  'Edit': '編集',
  'Bag layout': 'かばんの並べ方',
  'Grid': 'マス目',
  'List': 'リスト',
  'Equipment layout': '装備画面の並べ方',
  'Beside the character': 'キャラクターの両脇',
  'Grid next to the character': 'キャラクターの横のマス目',
  'Shop layout': '店の並べ方',
  'Resale value': '売値の割合',
  'To see it, enter a shop in the Play tab': 'プレイタブで店に入ると見られます',
  'Menus to show': '表示するメニュー',
  'On-screen info': '画面の情報',
  'Level': 'レベル',
  'MP bar': 'MPバー',
  'Current goal': '今の目標',
  'How to save': 'セーブ方式',
  'Player saves': 'プレイヤーがセーブ',
  'Slots + autosave': 'スロット＋オートセーブ',
  'Live': 'リアルタイム',
  'No saving': 'セーブしない',
  'Saved only when the player picks a slot': 'プレイヤーがスロットを選んだときだけセーブされます',
  'The player can save, and it also saves on map changes and finished quests': 'プレイヤーのセーブに加え、マップ移動とクエスト達成のときにもセーブされます',
  'Saves constantly as you play, with no slots': 'スロットなしで、遊びながらずっとセーブします',
  'Starts over every time': '毎回最初から始まります',
  '. While playing together it always saves live': '。協力プレイ中はいつもリアルタイムでセーブします',
  'Number of slots': 'スロットの数',
  'Autosave timer': 'オートセーブの間隔',
  'Never': 'しない',
  'Every minute': '1分ごと',
  'Every 5 minutes': '5分ごと',
  'Save interval while walking': '歩いているときのセーブ間隔',
  'Automatic': '自動',
  '1 s': '1秒',
  '5 s': '5秒',
  '15 s': '15秒',
  'Where to save': 'セーブする場所',
  'Let the platform decide': '実行環境にまかせる',
  'On this device': 'この端末に',
  'claude.ai cloud': 'claude.aiのクラウド',
  'Moving saves': '記録の移動',
  'Export as a save code': 'セーブコードで書き出す',
  'Save conditions, upgrading old saves and custom storage are set in code. See the Guide tab': 'セーブできる条件、古い記録の変換、独自の保存先はコードで決めます。ガイドタブをご覧ください',
  'Animation strength': 'アニメーションの強さ',
  'Changes hit pauses, squash and stretch, afterimages and camera kick together. 0 turns them all off. Try it in the Play tab': 'ヒットストップ、伸び縮み、残像、画面の揺れの強さがまとめて変わります。0ですべてオフ。プレイタブで試してみてください',
  'Look and item code': '画面とアイテムのコード',
  'Back to the original look': '元の見た目に戻しました',
  'Dot RPG Kit': 'Dot RPG Kit',
  'Play': 'プレイ',
  'Maps': 'マップ',
  'Look': '見た目',
  'Assets': 'アセット',
  'Guide': 'ガイド',
  'Map name': 'マップ名',
  'New / settings': '新規・設定',
  'Code': 'コード',
  'Walk it': '歩いてみる',
  'Map editor': 'マップエディター',
  'Zoom+': '拡大',
  'Zoom−': '縮小',
  'Undo': '戻す',
  'Redo': '進む',
  'Lines': '格子',
  'New map and settings': '新しいマップと設定',
  'Close': '閉じる',
  'Size (tiles, 8–60)': 'サイズ（タイル、8〜60）',
  'Width': '幅',
  'Height': '高さ',
  'Resize this map': 'サイズを変更',
  'Generate from a theme (different every tap)': 'テーマから自動生成（押すたびに変わります）',
  'Start from a blank map': '空のマップから始める',
  'Load a sample': 'サンプルを読み込む',
  'Mood of this map': 'このマップの雰囲気',
  'Brightness': '明るさ',
  'Outdoors (follows the time of day)': '屋外（時間帯に合わせる）',
  'Pitch dark': '真っ暗',
  'Weather': '天気',
  'No weather': '天気なし',
  'Music': '音楽',
  'See in game': 'ゲームで見る',
  'Reset': 'リセット',
  'Search by name': '名前で探す',
  'Search assets': 'アセットを探す',
  'This category as PNG': 'この分類をPNGで',
  'Coordinates JSON': '座標JSON',
  'Copy code': 'コードをコピー',
  'Save PNG (4×)': 'PNGを保存（4倍）',
  'Image to save': '保存する画像',
  'Continued from your last save': '前回のセーブから再開しました',
  'Continue': '続きから',
  'New game': '最初から',
  'Getting the kit ready…': 'キットを準備しています…',
  'Game screen': 'ゲーム画面',
  'Settings': '設定',
  'Original': 'オリジナル',
  'Remastered': 'リマスター',
  'Chat': 'チャット',
  'Back to editing': '編集に戻る',
  'Movement pad': '移動パッド',
  'Skill': 'スキル',
  'Keep playing': '続ける',
  'Leave': '出る',
  'Conversation': '会話',
  'Your message': 'メッセージ',
  'Type a message': 'メッセージを入力',
  'Send': '送信',
  'Compare': '比べる',
  'Raw pixels': '元のドット',
  'Half and half': '半分ずつ',
  'Time of day': '時間帯',
  'Let time pass': '時間を進める',
  'Sound effects': '効果音',
  'Ambience': '環境音',
  'Animation': 'アニメーション',
  'Visual effects': '画面効果',
  'Show FPS': 'FPSを表示',
  'Press and hold the image to save it.': '画像を長押しして保存してください。',
  'Download PNG': 'PNGをダウンロード',
  'You can\'t use that now': '今は使えません',
  'You can\'t use that': 'それは使えません',
  'You can\'t equip that': 'それは装備できません',
  'That isn\'t sold here': 'ここでは売っていません',
  'That amount isn\'t valid': '個数が正しくありません',
  'You can only sell at a shop': '店でしか売れません',
  'The chest is too far away': '宝箱が遠すぎます',
  'Already opened': 'もう開けました',
  'It\'s locked': '鍵がかかっています',
  'No such quest': 'そのクエストはありません',
  'Already finished': 'もう終わっています',
  'You haven\'t met the conditions yet': 'まだ条件を満たしていません',
  'No such reward': 'その報酬はありません',
  'Already received': 'もう受け取りました',
  'You can\'t receive that here': 'ここでは受け取れません',
  'You can\'t go there': 'そこへは行けません',
  'You can\'t rest here': 'ここでは休めません',
  'No such battle': 'その戦闘はありません',
  'Try again in a moment': '少し待ってからもう一度お試しください',
  'This server runs a different story': 'このサーバーは別の物語を使っています',
  'The server is full': 'サーバーが満員です',
  'Something went wrong': 'うまくいきませんでした',
  'Blue tiled house': '青い瓦屋根の家',
  'Blue gabled house': '青い切妻屋根の家',
  'Red tiled house': '赤い瓦屋根の家',
  'Red gabled house': '赤い切妻屋根の家',
  'Green tiled house': '緑の瓦屋根の家',
  'Green gabled house': '緑の切妻屋根の家',
  'Purple tiled house': '紫の瓦屋根の家',
  'Purple gabled house': '紫の切妻屋根の家',
  'Red tent': '赤いテント',
  'Blue tent': '青いテント',
  'Sandy tent': '砂色のテント',
  'Crop: Cabbage': '作物: キャベツ',
  'Crop: Carrot': '作物: ニンジン',
  'Crop: Pumpkin': '作物: カボチャ',
  'Treasure chest (open)': '宝箱（開）',
  'Red treasure chest (open)': '赤い宝箱（開）',
  'Blue treasure chest (open)': '青い宝箱（開）',
  'Red market stall': '赤い屋台',
  'Blue market stall': '青い屋台',
  'Green market stall': '緑の屋台',
  'Red banner': '赤い旗',
  'Blue banner': '青い旗',
  'Red pot': '赤い壺',
  'Pale blue pot': '水色の壺',
  'Clay pot': '土色の壺',
  'Red bed': '赤いベッド',
  'Blue bed': '青いベッド',
  'Green bed': '緑のベッド',
  'Wood counter': '木のカウンター',
  'Stone counter': '石のカウンター',
  'Red rug': '赤いじゅうたん',
  'Blue rug': '青いじゅうたん',
  'Try again': 'もう一度試す',
  'Start a new game': '新しく始める',
  'Couldn\'t load your save': 'セーブした記録を読み込めませんでした',
  'Getting ready…': '準備しています…',
  'Purple night': '紫の夜',
  'Default': '標準',
  'Parchment': '羊皮紙',
  'Woodland': '森の色',
  'Ocean': '海の色',
  'Black and white': '白黒',
  'Swordsman': '剣士',
  'Archer': '弓使い',
  'Cleric': '聖職者',
  'Tough, and strong up close': '頑丈で接近戦に強い',
  'Fragile, with the strongest spells': '打たれ弱いが魔法は最強',
  'Quick, and hits from far away': 'すばやく、遠くから射る',
  'Heals, shields and lasts long': '癒やして守り、長く耐える',
  'Cast': '魔法',
  'Shoot': '射る',
  'Choose your class': '職業を選んでください',
  'Become a {0}': '{0}になる',
  '{0} can\'t use this': '{0}には使えません',
  'Learned later': 'これから覚える技',
  'Unknown class: ': '存在しない職業: ',
  'Piercing Arrow': '貫きの矢',
  'An arrow that goes through every enemy in line. Uses attack': '一列に並んだ敵をすべて貫く。攻撃で強くなる',
  'Fan Shot': '扇の矢',
  'Five arrows spread out ahead. Uses attack': '五本の矢が扇のように広がる。攻撃で強くなる',
  'Short Bow': '短弓',
  'Light enough for anyone to draw': '誰でも引けるほど軽い',
  'Longbow': '長弓',
  'As tall as its owner': '持ち主の背丈ほどある',
  'Gale Bow': '疾風の弓',
  'The string hums like the wind': '弦が風のように鳴る',
  'Apprentice Staff': '見習いの杖',
  'For a first lesson': '最初の授業で使う',
  'Moon Staff': '月の杖',
  'It shines brighter at night': '夜になるほど明るく光る',
  'Silver Scepter': '銀の笏',
  'Blessed to guard its bearer': '持ち主を守る祝福がこもる',
  'Sun Scepter': '太陽の笏',
  'Warm as noon': '真昼のように温かい',
  'Quiver': '矢筒',
  'Arrows within easy reach': 'すぐ手の届くところに矢がある',
  'Spellbook': '魔導書',
  'The margins are full of notes': '余白は書き込みでいっぱい',
  'Wizard Hat': '魔法使いの帽子',
  'The brim is a little too wide': 'つばが少し広すぎる',
  'Ranger Hood': '狩人の頭巾',
  'Keeps the sun out of your eyes': '日差しをさえぎる',
  'Ranger Coat': '狩人の外套',
  'Quiet and easy to run in': '静かで走りやすい',
  'Vestment': '法衣',
  'Sewn with a small prayer': '小さな祈りが縫いこまれている',
  'Star Robe': '星のローブ',
  'The night sky, hemmed': '夜空を仕立てたもの'
};
/*</lang-ja>*/
/*<lang-zh>*/
/* Simplified Chinese. Left: the English text in the source. Right: what the player sees. Not yet read by a native speaker: corrections are very welcome */
LANGS.zh = '简体中文';
DICT.zh = {
  'Raon': '拉昂',
  'Hero, swordsman': '主角剑士',
  'Seren': '瑟琳',
  'Mage': '魔法师',
  'Bori': '波丽',
  'Shopkeeper': '店主',
  'Tori': '托莉',
  'Village child': '村里的孩子',
  'Doyun': '道允',
  'Guard': '卫兵',
  'Hanul': '韩乌尔',
  'Village elder': '村长',
  'Daon': '多温',
  'Healer': '治疗师',
  'Isak': '以撒',
  'Farmer': '农夫',
  'Gangcheol': '江铁',
  'Blacksmith': '铁匠',
  'Sua': '秀雅',
  'Noble lady': '贵族小姐',
  'Harin': '夏琳',
  'Wandering rogue': '流浪盗贼',
  'Danu': '丹宇',
  'Rascal': '淘气鬼',
  'Raon (red outfit)': '拉昂（红衣）',
  'Hero variant': '主角换装',
  'Raon (night outfit)': '拉昂（夜行衣）',
  'Seren (ice)': '瑟琳（冰）',
  'Mage variant': '魔法师换装',
  'Forest witch': '森林女巫',
  'Haru': '小春',
  'Mulgyeol': '水波',
  'Fisher': '渔夫',
  'Eunho': '银浩',
  'Royal knight': '王国骑士',
  'Hyeonja': '贤子',
  'Wandering scholar': '游历学者',
  'Yeoul': '汝乌',
  'Innkeeper': '旅馆老板',
  'Sol': '小松',
  'Ranger': '护林人',
  'Dawn': '黎明',
  'Priest': '祭司',
  'Missing body part: ': '缺少身体部件：',
  'Missing color ': '缺少颜色 ',
  'Green Slime': '绿史莱姆',
  'Water Slime': '水史莱姆',
  'Fire Slime': '火史莱姆',
  'Golden Slime': '黄金史莱姆',
  'Cave Bat': '洞穴蝙蝠',
  'Vampire Bat': '吸血蝙蝠',
  'Cap Shroom': '伞菇怪',
  'Blue Cap Shroom': '蓝伞菇怪',
  'White Ghost': '白幽灵',
  'Shade Ghost': '暗影幽灵',
  'Boar': '野猪',
  'Snow Boar': '雪野猪',
  'Gray Wolf': '灰狼',
  'Shadow Wolf': '暗影狼',
  'Skeleton': '骷髅兵',
  'Golden Skeleton': '黄金骷髅',
  'Horned Beetle': '独角甲虫',
  'Lava Beetle': '熔岩甲虫',
  'Snapper Plant': '咬人花',
  'Poison Snapper': '毒咬人花',
  'Goblin': '哥布林',
  'Goblin Chief': '哥布林队长',
  'Forest Spider': '森林蜘蛛',
  'Striped Spider': '条纹蜘蛛',
  'Imp': '小恶魔',
  'Frost Imp': '冰霜小恶魔',
  'Moss Golem': '苔藓魔像',
  'Lava Golem': '熔岩魔像',
  'Thornwood King': '荆棘森林之王',
  'Withered King': '枯萎之王',
  'Sunset Wyvern': '夕阳飞龙',
  'Frost Wyvern': '霜寒飞龙',
  'Unknown object: ': '没有这个物件：',
  'Nature': '自然',
  'Leafy tree ': '阔叶树 ',
  'Maple tree ': '枫树 ',
  'Pine tree ': '针叶树 ',
  'Blossom tree ': '花树 ',
  'Snowy pine ': '积雪针叶树 ',
  'Dead tree ': '枯树 ',
  'Palm tree ': '棕榈树 ',
  'Cactus': '仙人掌',
  'Round cactus': '圆仙人掌',
  'Bush ': '灌木 ',
  'Autumn bush': '秋色灌木',
  'Snowy bush': '积雪灌木',
  'Rock 1': '岩石 1',
  'Rock 2': '岩石 2',
  'Boulder': '巨石',
  'Sandstone': '砂岩',
  'Ice rock': '冰岩',
  'Black rock': '黑岩',
  'Stump': '树桩',
  'Log': '圆木',
  'Blue crystal': '蓝水晶',
  'Pink crystal': '粉水晶',
  'Green crystal': '绿水晶',
  'Purple crystal': '紫水晶簇',
  'Giant red mushroom': '巨型红蘑菇',
  'Giant blue mushroom': '巨型蓝蘑菇',
  'Reeds': '芦苇',
  'Water lily': '睡莲',
  'Tall grass': '高草',
  'Flower patch': '花丛',
  'Bone pile': '骨堆',
  'Blue': '蓝色',
  'Red': '红色',
  'Green': '绿色',
  'Purple': '紫色',
  'Buildings': '建筑',
  ' tiled house': '瓦房',
  ' gabled house': '山墙屋',
  'Thatched cottage': '茅草屋',
  'Shop': '商店',
  'Inn': '旅馆',
  'Smithy': '铁匠铺',
  'Adventurers\' guild': '冒险者公会',
  'Stone tower': '石塔',
  'Windmill': '风车',
  'Sandy': '沙色',
  ' tent': '帐篷',
  'Props': '摆设',
  'Street lamp': '街灯',
  'Fence (across) ': '栅栏（横） ',
  'Fence (down)': '栅栏（竖）',
  'Barrel': '木桶',
  'Apple crate': '苹果箱',
  'Grain crate': '谷物箱',
  'Bench': '长椅',
  'Signpost': '路牌',
  'Training dummy': '训练假人',
  'Post': '木桩',
  'Cabbage': '卷心菜',
  'Carrot': '胡萝卜',
  'Pumpkin': '南瓜',
  'Crop: ': '作物：',
  'Fountain': '喷泉',
  'Wooden crate': '木箱',
  'Treasure chest': '宝箱',
  'Red treasure chest': '红宝箱',
  'Blue treasure chest': '蓝宝箱',
  ' (open)': '（已打开）',
  'Well': '水井',
  'Goddess statue': '女神像',
  ' market stall': '摊位',
  'Cart': '货车',
  'Haystack': '干草堆',
  ' banner': '旗帜',
  'Campfire': '篝火',
  'Mailbox': '邮筒',
  'Notice board': '告示板',
  'Anvil': '铁砧',
  'Witch\'s cauldron': '女巫大锅',
  'Dungeon': '地下城',
  'Wall torch': '壁挂火把',
  'Brazier': '火盆',
  'Stone pillar': '石柱',
  'Broken pillar': '断柱',
  'Gravestone': '墓碑',
  'Cross gravestone': '十字墓碑',
  'Iron gate': '铁栅门',
  'Iron gate (open)': '铁栅门（已打开）',
  'Lever': '拉杆',
  'Lever (pulled)': '拉杆（已拉下）',
  'Pressure plate': '踏板',
  'Stairs down': '下行楼梯',
  'Stairs up': '上行楼梯',
  'Portal': '传送门',
  'Memory crystal': '记忆水晶',
  'Altar': '祭坛',
  'Coffin': '棺材',
  'Pale blue': '淡蓝色',
  'Clay': '陶土色',
  ' pot': '罐子',
  'Spike trap': '尖刺陷阱',
  'Cobweb': '蜘蛛网',
  'Indoors': '室内',
  ' bed': '床',
  'Table': '桌子',
  'Round table': '圆桌',
  'Chair': '椅子',
  'Stool': '凳子',
  'Bookshelf': '书架',
  'Potion shelf': '药水架',
  'Pantry shelf': '食品架',
  'Dresser': '抽屉柜',
  'Wood': '木制',
  'Stone': '石制',
  ' counter': '柜台',
  'Fireplace': '壁炉',
  'Stove': '炉灶',
  'Potted plant': '盆栽',
  ' rug': '地毯',
  'Indoor window': '室内窗户',
  'Landscape painting': '风景画',
  'Weapon rack': '武器架',
  'Ground': '地面',
  'Grassland': '草地',
  'Forest floor': '林地',
  'Dry grass': '干草地',
  'Leafy ground': '落叶地',
  'Starlit grass': '星光草地',
  'Dirt path': '土路',
  'Furrows': '田垄',
  'Swamp mud': '沼泽泥',
  'Sand': '沙地',
  'Snowfield': '雪地',
  'Ice sheet': '冰面',
  'Volcanic ash': '火山灰',
  'Hardened lava': '凝固熔岩',
  'Cave floor': '洞穴地面',
  'Gravel': '碎石地',
  'Floors': '地板',
  'Cobblestone path': '鹅卵石路',
  'Brick road': '砖路',
  'Flagstone plaza': '石板广场',
  'Dungeon floor': '地下城地板',
  'Mossy ruins': '长苔遗迹',
  'Sandstone floor': '砂岩地板',
  'Marble': '大理石',
  'Hardwood floor': '木地板',
  'Dark hardwood floor': '深色木地板',
  'Kitchen tile': '厨房瓷砖',
  'Straw mat': '草席',
  'Red carpet': '红地毯',
  'Blue carpet': '蓝地毯',
  'Water': '水',
  'Wooden bridge (down)': '木桥（竖）',
  'Wooden bridge (across)': '木桥（横）',
  'Stone bridge': '石桥',
  'Shallow water': '浅水',
  'Lava': '熔岩',
  'Swamp': '沼泽',
  'Wall': '墙',
  'Cave wall': '洞穴墙',
  'Brick wall': '砖墙',
  'Castle wall': '城墙',
  'Dungeon wall': '地下城墙',
  'House wall': '屋内墙',
  'Green wallpaper': '绿色墙纸',
  'Log wall': '圆木墙',
  'Grassy cliff': '草崖',
  'Sandy cliff': '沙崖',
  'Snowy cliff': '雪崖',
  'Volcanic cliff': '火山崖',
  'Ice wall': '冰墙',
  'Hedge': '树篱',
  'Blank': '空白',
  'Potion': '药水',
  'Restores 20 HP': '恢复20点HP',
  'Large Potion': '大瓶药水',
  'Restores 60 HP': '恢复60点HP',
  'Ether': '魔力药水',
  'Restores 15 MP': '恢复15点MP',
  'Large Ether': '大瓶魔力药水',
  'Restores 40 MP': '恢复40点MP',
  'Elixir': '万能灵药',
  'Fully restores HP and MP': '完全恢复HP和MP',
  'Antidote': '解毒剂',
  'Bitter, but it settles the stomach': '有点苦，但胃里舒服多了',
  'Wine': '葡萄酒',
  'For grown-ups only': '只有大人能喝',
  'Apple': '苹果',
  'Crisp. Restores 6 HP': '清脆爽口。恢复6点HP',
  'Green Apple': '青苹果',
  'Tart. Restores 5 HP': '酸酸的。恢复5点HP',
  'Golden Apple': '金苹果',
  'It gleams. Restores 100 HP': '闪闪发光。恢复100点HP',
  'Bread': '面包',
  'Restores 12 HP': '恢复12点HP',
  'Cheese': '奶酪',
  'Restores 14 HP': '恢复14点HP',
  'Meat': '肉',
  'Restores 25 HP': '恢复25点HP',
  'Fish': '鱼',
  'Restores 15 HP': '恢复15点HP',
  'Red Fish': '红鱼',
  'Restores 22 HP': '恢复22点HP',
  'Egg': '鸡蛋',
  'Restores 7 HP': '恢复7点HP',
  'Strawberry Cake': '草莓蛋糕',
  'Tastes like a special day': '特别日子的味道',
  'Pumpkin Soup': '南瓜汤',
  'Warm. Restores 30 HP': '热乎乎的。恢复30点HP',
  'Used in cooking and medicine': '用于烹饪和制药',
  'Blue Mushroom': '蓝蘑菇',
  'Glows faintly at night': '夜里会微微发光',
  'Herb': '药草',
  'Restores 8 HP. A medicine ingredient': '恢复8点HP。制药材料',
  'Restores 5 HP': '恢复5点HP',
  'Wooden Sword': '木剑',
  'For practice': '练习用的剑',
  'Iron Sword': '铁剑',
  'A trusty sword': '可靠的剑',
  'Golden Sword': '黄金剑',
  'A shiny sword': '闪亮的剑',
  'Frost Sword': '霜寒剑',
  'The blade is cold': '剑刃冰冷',
  'Flame Sword': '烈焰剑',
  'A burning greatsword': '燃烧的大剑',
  'Greatsword': '大剑',
  'Heavy': '沉甸甸的',
  'Dagger': '匕首',
  'Light and quick': '轻巧迅速',
  'Spear': '长枪',
  'Long reach': '攻击距离长',
  'Axe': '斧头',
  'Cuts trees too': '也能砍树',
  'Hammer': '战锤',
  'For tough enemies': '适合对付坚硬的敌人',
  'Bow': '弓',
  'A ranger\'s bow': '护林人的弓',
  'Wooden Staff': '木杖',
  'Strengthens magic': '增强魔法',
  'Flame Staff': '烈焰法杖',
  'Greatly strengthens magic': '大幅增强魔法',
  'Star Wand': '星星魔杖',
  'Small but strong': '小巧却强大',
  'Wooden Shield': '木盾',
  'A basic shield': '基础盾牌',
  'Iron Shield': '铁盾',
  'Sturdy': '结实耐用',
  'Royal Shield': '王国之盾',
  'Engraved with a crest': '刻着纹章',
  'Helmet': '头盔',
  'Protects your head': '保护头部',
  'Crown': '王冠',
  'Heavy and bright': '沉重而闪耀',
  'Leather Armor': '皮甲',
  'Easy to move in': '行动方便',
  'Iron Armor': '铁甲',
  'Solid': '坚固',
  'Mage Robe': '魔法师长袍',
  'Woven with magic': '织入了魔力',
  'Red Cape': '红披风',
  'Flutters in the wind': '随风飘扬',
  'Boots': '靴子',
  'Quickens your step': '加快脚步',
  'Gloves': '手套',
  'Firms up your grip': '握得更牢',
  'Ruby Ring': '红宝石戒指',
  'Strengthens attacks': '增强攻击',
  'Sapphire Ring': '蓝宝石戒指',
  'Necklace': '项链',
  'Keeps you safe': '守护你的安全',
  'Key': '钥匙',
  'It opens something': '能打开某样东西',
  'Iron Key': '铁钥匙',
  'An old key': '旧钥匙',
  'Red Key': '红钥匙',
  'Warm to the touch': '摸起来暖暖的',
  'Letter': '信',
  'A sealed letter': '封好的信',
  'Area Map': '区域地图',
  'A map of the area': '附近一带的地图',
  'Scroll': '卷轴',
  'Covered in old writing': '写满了古老的文字',
  'Red Book': '红皮书',
  'A storybook': '故事书',
  'Blue Book': '蓝皮书',
  'Magic for beginners': '魔法入门书',
  'Lantern': '提灯',
  'Lights up the dark': '照亮黑暗',
  'Oil Lamp': '油灯',
  'Warm when rubbed': '擦一擦会变暖',
  'Bell': '铃铛',
  'Rings clearly': '声音清脆',
  'Flute': '笛子',
  'Sounds like the wind': '像风一样的声音',
  'Hourglass': '沙漏',
  'Time flows on': '时间在流逝',
  'Crystal Ball': '水晶球',
  'Something shimmers inside': '里面有东西在闪动',
  'Life Shard': '生命碎片',
  'Raises max HP by 10': '最大HP提高10',
  'Star Shard': '星之碎片',
  'Raises max MP by 5': '最大MP提高5',
  'Bomb': '炸弹',
  'Deals 30 damage to nearby enemies': '对附近的敌人造成30点伤害',
  'Old Coin': '古金币',
  'Sells for a lot': '能卖个好价钱',
  'Pouch': '小袋子',
  'Ruby': '红宝石',
  'A red gem': '红色的宝石',
  'Sapphire': '蓝宝石',
  'A blue gem': '蓝色的宝石',
  'Emerald': '祖母绿',
  'A green gem': '绿色的宝石',
  'Amethyst': '紫水晶',
  'A purple gem': '紫色的宝石',
  'Diamond': '钻石',
  'The hardest gem': '最坚硬的宝石',
  'Iron Ore': '铁矿石',
  'Smelts into iron': '冶炼后变成铁',
  'Gold Ore': '金矿石',
  'Smelts into gold': '冶炼后变成金',
  'Iron Ingot': '铁锭',
  'For making weapons': '武器的材料',
  'Gold Ingot': '金锭',
  'Dazzling': '光彩夺目',
  'Firewood': '柴火',
  'Well dried': '干透的木头',
  'Feather': '羽毛',
  'Weighs nothing': '轻若无物',
  'Phoenix Feather': '凤凰羽毛',
  'Pleasantly warm': '暖洋洋的',
  'Bone': '骨头',
  'Somebody\'s bone': '不知是谁的骨头',
  'Fang': '獠牙',
  'Sharp': '锋利',
  'Shell': '甲壳',
  'Jelly': '果冻',
  'Squishy': '软软弹弹',
  'Spider Silk': '蜘蛛丝',
  'Very tough': '非常坚韧',
  'World Tree Leaf': '世界树之叶',
  'Faintly fragrant': '散发淡淡清香',
  'Dragon Scale': '龙鳞',
  'Fireproof': '不怕火烧',
  'Pickaxe': '镐子',
  'Breaks rocks': '能敲碎岩石',
  'Fishing Rod': '钓竿',
  'For the waterside': '在水边使用',
  'Sword slash': '剑痕',
  'Flame slash': '火焰斩',
  'Shadow slash': '暗影斩',
  'Claw': '爪击',
  'Impact': '打击',
  'Blaze': '烈火',
  'Explosion': '爆炸',
  'Fire pillar': '火柱',
  'Ice': '冰',
  'Blizzard': '暴风雪',
  'Lightning': '闪电',
  'Heal': '治疗',
  'Light pillar': '光之柱',
  'Darkness': '黑暗',
  'Poison': '毒',
  'Splash': '水花',
  'Wind': '风',
  'Level up': '升级',
  'Power up': '强化',
  'Weaken': '弱化',
  'Puff of smoke': '烟雾',
  'Dust': '尘土',
  'Sparkle': '闪光',
  'Teleport': '传送',
  'Shockwave': '冲击波',
  'Leaf whirl': '落叶旋风',
  'Music note': '音符',
  'Heart': '爱心',
  'Surprised': '惊讶',
  'Curious': '好奇',
  'Silent': '沉默',
  'Love': '喜爱',
  'Singing': '唱歌',
  'Sleepy': '困倦',
  'Flustered': '慌张',
  'Angry': '生气',
  'Idea': '灵光一闪',
  'Twinkle': '闪亮',
  'Money': '金钱',
  'Meadow': '草原',
  'Forest': '森林',
  'Autumn forest': '秋日森林',
  'Towns': '城镇',
  'Longhouse': '圆木长屋',
  'Red townhouse': '红色三层楼',
  'Blue townhouse': '蓝色三层楼',
  'Green townhouse': '绿色三层楼',
  'House on stilts': '高脚屋',
  'Mud brick house': '土坯房',
  'Domed house': '圆顶屋',
  'Warehouse': '仓库',
  'Barn': '谷仓',
  'Lighthouse': '灯塔',
  'Chapel': '礼拜堂',
  'Round hut': '圆形小屋',
  'Mushroom house': '蘑菇屋',
  'Snow house': '冰屋',
  'Manor': '宅邸',
  'Ruined house': '废屋',
  'Snowy cottage': '积雪小屋',
  'Snowy gabled house': '积雪山墙屋',
  'River town': '河畔小镇',
  'Harbor': '港口',
  'Hillside town': '山坡小镇',
  'Market street': '集市街',
  'Forest hamlet': '林间村落',
  'Walled town': '城墙之城',
  'Island village': '海岛村庄',
  'Camp in the ruins': '废墟营地',
  'Road': '道路',
  'River crossing': '渡河桥',
  'Camp': '营地',
  'Broken cart': '损坏的货车',
  'Jiho': '智浩',
  'Hoodie, short hair': '连帽衫，短发',
  'Yuna': '允娜',
  'Hoodie, bob': '连帽衫，波波头',
  'Siwoo': '时宇',
  'School uniform, short hair': '校服，短发',
  'Arin': '雅琳',
  'School uniform, bob': '校服，波波头',
  'Dohyeon': '道贤',
  'Suit, short hair': '西装，短发',
  'Jimin': '智敏',
  'Suit, bob': '西装，波波头',
  'Hyeon': '小贤',
  'Store clerk': '便利店店员',
  'Mr. Bae': '裴科长',
  'Office worker': '上班族',
  'Modern': '现代',
  'Asphalt': '柏油路',
  'Distant city': '远处的城市',
  'Road with a center line': '有中线的马路',
  'Crosswalk': '斑马线',
  'Sidewalk': '人行道',
  'Curb': '路缘石',
  'Yellow paving': '盲道',
  'Concrete': '水泥地',
  'Light wood floor': '浅色木地板',
  'Store tiles': '店铺瓷砖',
  'Puddle': '水洼',
  'Papered wall': '贴墙纸的墙',
  'Blue low bed': '蓝色矮床',
  'Pink low bed': '粉色矮床',
  'Computer desk': '电脑桌',
  'Desk with an old computer': '旧电脑桌',
  'Desk chair': '办公椅',
  'Fridge': '冰箱',
  'Kitchen sink': '水槽',
  'Washing machine': '洗衣机',
  'Drying rack': '晾衣架',
  'Low table with cup noodles': '放着泡面的矮桌',
  'Clothes rail': '挂衣架',
  'TV': '电视',
  'Old TV': '旧电视',
  'Game console': '游戏机',
  'Backpack': '书包',
  'Pile of books': '书堆',
  'Poster': '海报',
  'Window over the city': '能看到城市的窗户',
  'Apartment door': '公寓门',
  'Store shelf': '货架',
  'Drinks cooler': '饮料冷柜',
  'Modern street light': '现代路灯',
  'Traffic light': '红绿灯',
  'Vending machine': '自动售货机',
  'Phone booth': '电话亭',
  'Delivery truck': '送货卡车',
  'White car': '白色汽车',
  'Taxi': '出租车',
  'Bus stop': '公交站',
  'Utility pole': '电线杆',
  'Bicycle': '自行车',
  'Trash bags': '垃圾袋',
  'Table with a parasol': '遮阳伞桌',
  'Guard rail': '护栏',
  'All-night store': '24小时便利店',
  'Apartment block': '公寓楼',
  'Small flats above a shop': '商铺楼上的单间',
  'Old brick flats': '老旧砖楼',
  'Corner shop': '街角小店',
  'Small flat': '单间',
  'Night street': '夜晚的街道',
  'Phone': '手机',
  'No signal. 3% battery left': '无信号。电量3%',
  'Cup Noodles': '杯面',
  'Restores 25 HP. Just add hot water': '恢复25点HP。只要有热水就行',
  'Rice Triangle': '三角饭团',
  'Restores 18 HP. Open it in order: 1, 2, 3': '恢复18点HP。按1、2、3的顺序撕开',
  'Energy Drink': '能量饮料',
  'Restores 20 MP. Sleep can wait': '恢复20点MP。觉可以晚点睡',
  'Earphones': '耳机',
  'The song in them is still playing': '里面的歌还在播放',
  'ID Card': '工作证',
  'A photo of someone who looks tired': '照片上的人看起来很疲惫',
  'Lighter': '打火机',
  'Fire without a spell': '不用咒语的火',
  'Flashlight': '手电筒',
  'A small moon you can switch on': '可以开关的小月亮',
  'Phone vibration': '手机震动',
  'Car horn': '汽车喇叭',
  'Typing': '打字声',
  'Notice window': '提示窗口',
  'Rewind': '倒带',
  'City after midnight': '午夜后的城市',
  'Light': '光',
  'Into the screen': '进入屏幕',
  'Eyes closing': '合上双眼',
  'Magic circle': '魔法阵',
  'Roadside shrine': '路边神像',
  'Old ruins': '古老遗迹',
  'Small field': '小块田地',
  'Roadside stall': '路边摊',
  'Roadside graves': '路边坟墓',
  'Lone windmill': '孤独的风车',
  'Watchtower': '瞭望塔',
  'Snowlands': '雪国',
  'Desert': '沙漠',
  'Swampland': '沼泽地',
  'Volcano': '火山',
  'Starlit field': '星光原野',
  'Cave': '洞穴',
  'Lava cave': '熔岩洞穴',
  'Ice cave': '冰洞',
  'Castle': '城堡',
  'House': '屋内',
  'Lantern Village': '灯火村',
  'Piano': '钢琴',
  'Electric piano': '电钢琴',
  'Harp': '竖琴',
  'Guitar': '吉他',
  'Oud': '乌德琴',
  'Celesta': '钢片琴',
  'Concert flute': '长笛',
  'Ocarina': '陶笛',
  'Violin': '小提琴',
  'Strings': '弦乐合奏',
  'Cello': '大提琴',
  'Brass': '铜管',
  'Choir': '合唱',
  'Double bass': '低音提琴',
  'Night in Lantern Village': '灯火村之夜',
  'Country road': '乡间小路',
  'Deep forest': '幽深森林',
  'Dripping cave': '滴水洞穴',
  'Shade': '阴影',
  'Snowflakes': '雪花',
  'Sandstorm': '沙暴',
  'Royal hall': '王家大厅',
  'Warm home': '温暖的家',
  'Clash': '激战',
  'Giant shadow': '巨大的影子',
  'Farewell': '离别',
  'Victory': '胜利',
  'Festival night': '庆典之夜',
  'Secret of the stars': '星星的秘密',
  'Select': '选择',
  'Confirm': '确定',
  'Cancel': '取消',
  'Swing': '挥动',
  'Damage': '受伤',
  'Defeat': '击败',
  'Coin': '金币',
  'Obtain': '获得',
  'Recover': '恢复',
  'Quest chime': '任务提示音',
  'Door': '门',
  'Chest': '箱子',
  'Jump': '跳跃',
  'Alert': '警报',
  'Save': '存档',
  'Move': '移动',
  'Footstep': '脚步声',
  'Drink': '喝',
  'Rumble': '轰鸣',
  'Night': '夜晚',
  'Day': '白天',
  'Sunset': '黄昏',
  'Max HP': '最大HP',
  'Max MP': '最大MP',
  'Attack': '攻击',
  'Magic': '魔法',
  'Defense': '防御',
  'Speed': '速度',
  'Critical': '暴击',
  'Weapon': '武器',
  'Shield': '盾牌',
  'Head': '头部',
  'Body': '身体',
  'Accessory': '饰品',
  'Bag': '背包',
  'Stats': '能力',
  'Status': '状态',
  'Skills': '技能',
  'Menu': '菜单',
  'New': '新消息',
  'Quests': '任务',
  'Co-op': '联机',
  'Gold': '金币',
  'Slash': '挥砍',
  'Talk': '对话',
  'Next': '继续',
  'All': '全部',
  'Consumables': '消耗品',
  'Gear': '装备',
  'Materials': '材料',
  'Key items': '重要物品',
  'Fireball': '火球术',
  '{0}×{1}, {2} frames': '{0}×{1}，{2}帧',
  'Sparring dummy': '会还手的假人',
  'Counter': '柜台',
  'Weapon shop': '武器店',
  'Apothecary': '药铺',
  'General store': '杂货店',
  'Swords on the wall': '墙上的剑',
  'Shields on the wall': '墙上的盾',
  'Armor stand': '盔甲架',
  'Forge': '锻炉',
  'Cold forge': '熄灭的锻炉',
  'Quenching tub': '淬火桶',
  'Grindstone': '磨刀石',
  'Tools on the wall': '墙上的工具',
  'Coal bin': '煤箱',
  'Drying herbs': '晾干的药草',
  'Alchemy table': '炼药台',
  'Room keys': '房间钥匙板',
  'Stacked kegs': '堆放的酒桶',
  'Sacks': '麻袋堆',
  'Cloth shelf': '布料架',
  'Table with a candle': '烛光桌',
  'Every blade here is sharp. Looking for something?': '这里的刀刃都很锋利。在找什么吗？',
  'Hold it in your hand before you decide.': '先拿在手里试试再决定。',
  'Mind the sparks. What do you need?': '小心火星。需要点什么？',
  'Good metal makes good gear.': '好金属才能出好装备。',
  'Bring me the metal and I\'ll do the rest.': '把金属带来，剩下的交给我。',
  'You look tired. Come in, come in.': '您看起来累了。快请进，快请进。',
  'Something warm before bed?': '睡前来点热的吗？',
  'Something hurts? Or just being careful?': '哪里不舒服吗？还是有备无患？',
  'Small sips. It works better that way.': '小口慢慢喝，这样效果更好。',
  'Welcome! If I have it, it\'s here somewhere.': '欢迎！只要有货，就一定在这里的某个角落。',
  'Show me your goods': '让我看看货物',
  'I\'d like something made': '我想打造或强化',
  'A room, please': '请给我一间房',
  'Just looking': '只是看看',
  'A night is {0} gold. Will you stay?': '住一晚{0}金币。要住下吗？',
  'I\'ll stay': '住下',
  'Not tonight': '今晚不了',
  'You\'re a little short. Come back any time.': '钱还差一点。随时欢迎再来。',
  'Sleep well.': '祝您好梦。',
  'Good morning! Did you rest well?': '早上好！睡得好吗？',
  'Save your journey so far?': '要保存到目前为止的旅程吗？',
  'Not now': '以后再说',
  'Make': '打造',
  'Strengthen': '强化',
  'What shall I make?': '要打造什么？',
  'There, {0}. Still warm!': '给，{0}。还热乎着呢！',
  'You have nothing to strengthen': '没有可以强化的装备',
  'At its best': '已经是最高等级',
  '{0} is now +{1}!': '{0}，现在是+{1}了！',
  'You don\'t have what it takes': '材料或金币不足',
  'That isn\'t made here': '这里不能打造这个',
  'You can\'t do that here': '这里做不到',
  'Ice Lance': '冰枪术',
  'Goes through every enemy in its way and slows them': '贯穿前方所有敌人并使其减速',
  'A snowstorm stays for three seconds and slows enemies': '暴风雪持续三秒并使敌人减速',
  'Sword Wave': '剑气',
  'The swing flies ahead and cuts through enemies': '挥出的剑气向前飞去，贯穿并斩伤敌人',
  'Flurry': '连斩',
  'Four quick cuts at the enemy in front': '快速斩击前方敌人四次',
  'Leaping Slam': '跃斩',
  'Leaps in and drives the blade into the ground': '跃起后将剑猛插入地面',
  'For a moment, blocks one blow and strikes back': '短时间内挡下一次攻击并反击',
  'Rapid Fists': '连打',
  'Six punches in a row, and the last one sends the enemy back': '连续打出六拳，最后一拳将敌人击退',
  'Rising Fist': '上勾拳',
  'Knocks enemies into the air': '将敌人打到空中',
  'Flying Kick': '飞踢',
  'Flies at an enemy and kicks it far away': '飞身扑向敌人，将其远远踢开',
  'Palm Blast': '掌风',
  'Pushes out a ball of force that hits from afar': '从掌心推出气劲，击打远处的敌人',
  'Focus': '凝气',
  'For 10 seconds, attack rises and blows do not push you back': '10秒内攻击力提升，受击时不会被击退',
  'Arrow Rain': '箭雨',
  'Arrows pour down where the enemy stands': '箭矢倾泻在敌人所在之处',
  'Spells': '魔法',
  'Swordplay': '剑术',
  'Martial arts': '武术',
  'Archery': '弓术',
  'Support': '辅助',
  'You need a sword for that': '需要装备剑才能使用',
  'You need a bow for that': '需要装备弓才能使用',
  'You need empty hands for that': '需要空手才能使用',
  'Magic circle: Force': '法阵：气',
  'Single cut': '单斩',
  'Blade slam': '剑击地面',
  'Ready to counter': '反击架势',
  'Striking back': '反击一斩',
  'Punch': '拳击',
  'Rising fist': '上冲拳',
  'Kick impact': '踢击冲击',
  'Force burst': '气劲爆发',
  'Gathered force': '凝聚之气',
  'Arrow rain': '倾泻的箭雨',
  'Quick cuts': '快速斩击',
  'Slam': '重击',
  'Quick punches': '快拳',
  'Force': '气劲',
  'Arrows': '箭矢',
  'Counterstrike': '反击',
  'Chain Lightning': '连锁闪电',
  'Jumps from enemy to enemy, up to five': '在敌人之间跳跃，最多五个',
  'Meteor': '陨石术',
  'A burning rock falls on the enemy ahead': '燃烧的巨石砸向前方的敌人',
  'Earthquake': '地震术',
  'Shakes the ground and leaves enemies dizzy': '震动大地，使敌人眩晕',
  'Leaf Blades': '叶刃',
  'Five leaves fly out like a fan': '五片叶子呈扇形飞出',
  'Tidal Wave': '海啸',
  'A wave rolls ahead and sweeps enemies along': '浪潮向前涌去，卷走敌人',
  'Poison Mist': '毒雾',
  'A poison cloud stays where the enemy stands': '毒云停留在敌人所在之处',
  'Dark Vortex': '黑暗漩涡',
  'Pulls enemies in toward you': '把周围的敌人拉向自己',
  'Life Drain': '生命吸取',
  'Half of the damage comes back as HP': '造成伤害的一半转化为HP',
  'Spinning Slash': '回旋斩',
  'Cuts all around you. Uses attack': '斩击四周。威力取决于攻击',
  'Dash Strike': '突进斩',
  'Runs through enemies and cuts them. Uses attack': '冲过敌人并斩击。威力取决于攻击',
  'Blink': '闪现',
  'Slips ahead in an instant, unharmed': '瞬间向前移动，不受伤害',
  'Lullaby': '摇篮曲',
  'Nearby enemies sleep until they are hit': '附近的敌人会沉睡，直到受到攻击',
  'Spring Rain': '春雨',
  'Restores HP little by little for 10 seconds': '10秒内逐渐恢复HP',
  'Barrier': '护盾',
  'Takes damage for you until it breaks': '代替你承受伤害，直到破碎',
  'Battle Cry': '战吼',
  'Raises attack and magic for 12 seconds': '12秒内提高攻击和魔法',
  'Tailwind': '顺风',
  'Makes you faster for 12 seconds': '12秒内移动加快',
  'Fire burst': '火焰爆发',
  'Ice spikes': '冰刺',
  'Ice shatter': '冰碎',
  'Snowstorm': '雪暴',
  'Thunder strike': '雷击',
  'Electric burst': '电流爆发',
  'Chain lightning': '连环电光',
  'Leaf cut': '叶片斩',
  'Rising wave': '涌起的波浪',
  'Poison mist': '毒雾弥漫',
  'Dark vortex': '暗之漩涡',
  'Life drain': '生命流',
  'Draining bite': '吸血之咬',
  'Falling light': '落下的光',
  'Healing light': '治愈之光',
  'Spring rain': '春雨',
  'Barrier (standing)': '护盾（持续）',
  'Blocked': '格挡',
  'Battle cry': '战吼',
  'Spinning slash': '回旋斩',
  'Cross cut': '十字斩',
  'Asleep': '沉睡',
  'Frozen': '冻结',
  'Dizzy': '眩晕',
  'Slowed': '减速',
  'Gust': '狂风',
  'Electric zap': '电击',
  'Dark magic': '黑暗魔法',
  'Magic circle: Fire': '魔法阵：火',
  'Magic circle: Ice': '魔法阵：冰',
  'Magic circle: Lightning': '魔法阵：雷',
  'Magic circle: Life': '魔法阵：生命',
  'Magic circle: Light': '魔法阵：光',
  'Magic circle: Dark': '魔法阵：暗',
  'Magic circle: Poison': '魔法阵：毒',
  'Magic circle: Water': '魔法阵：水',
  'Magic circle: Wind': '魔法阵：风',
  'Magic circle: Earth': '魔法阵：地',
  'Magic circle: Dream': '魔法阵：梦',
  'Throws a ball of fire ahead': '向前方发射火球',
  'Ice Spikes': '冰锥术',
  'Freezes nearby enemies': '冻结附近的敌人',
  'Thunderbolt': '落雷术',
  'Strikes the three nearest enemies': '雷击最近的三个敌人',
  'Restores HP': '恢复HP',
  'Calls down light over a wide area': '在大范围内降下光芒',
  'Whirlwind': '旋风',
  'Pushes enemies away': '推开敌人',
  'Unknown monster: ': '没有这个怪物：',
  'Can\'t find layout \'{0}\' for map \'{1}\'': '找不到地图“{1}”的layout“{0}”',
  'Unknown map: ': '没有这张地图：',
  'Open': '打开',
  'It\'s locked. You need: {0}.': '锁住了。需要{0}。',
  'Read': '阅读',
  'Inspect': '调查',
  'There is no \'{0}\' on this map': '这张地图上没有“{0}”',
  'On a server, list it in STORY.online and use g.grant instead of {0}': '在服务器模式下，请写入STORY.online并用g.grant代替{0}',
  'Unknown item: ': '没有这个物品：',
  '{0} gold': '{0}金币',
  'Unknown quest: ': '没有这个任务：',
  'New quest: ': '新任务：',
  'Quest updated: ': '任务更新：',
  'Quest complete: ': '任务完成：',
  'Unknown grant: ': '没有这个奖励：',
  'New skill: ': '新技能：',
  'On a server, list the battle in STORY.online.battles and call g.battle(list, { id })': '在服务器模式下，请把战斗写入STORY.online.battles并调用g.battle(list, { id })',
  'You left the battle': '你离开了战斗',
  'You reached level {0}': '升到了{0}级',
  'Everything goes dark…': '眼前一片漆黑……',
  'You don\'t need that right now': '现在不需要',
  '{0}s': '{0}秒',
  'Not enough MP': 'MP不足',
  'Depth of field': '景深',
  'Bloom': '泛光',
  'Water reflections': '水面倒影',
  'The game was running slowly, so graphics are now Medium': '游戏运行缓慢，画质已调为中',
  'The game was running slowly, so graphics are now Low': '游戏运行缓慢，画质已调为低',
  'Graphics': '画质',
  'High': '高',
  'Medium': '中',
  'Low': '低',
  'If the game feels slow, choose a lower setting.': '如果游戏卡顿，请调低画质。',
  'Screen movement': '画面晃动',
  'Reduce shaking and motion': '减少晃动和动态效果',
  'For makers': '制作者选项',
  'Players don\'t see anything below.': '以下内容玩家看不到。',
  'Cloud saving isn\'t available here': '这里无法使用云存档',
  'The cloud isn\'t responding': '云端没有响应',
  'Sign in to use cloud saving': '登录后才能使用云存档',
  'Couldn\'t reach the cloud': '无法连接到云端',
  'Live save': '实时存档',
  'Co-op save': '联机存档',
  'Autosave': '自动存档',
  'Slot {0}': '{0}号栏位',
  'Test play isn\'t saved': '试玩不会存档',
  'The server saves for you': '服务器会自动为你存档',
  'Saving as you play': '游玩时会持续存档',
  'You can save once this scene ends': '这段剧情结束后才能存档',
  'You can\'t save here': '这里不能存档',
  'Saved to {0}': '已保存到{0}',
  'Couldn\'t save: ': '无法存档：',
  'You can\'t load while playing together': '联机时不能读取存档',
  'Couldn\'t delete it': '无法删除',
  'Saving again': '已恢复存档',
  'Saving isn\'t working. Check your connection': '存档失败。请检查网络连接',
  'That isn\'t a save code': '这不是存档代码',
  'Disconnected': '连接已断开',
  'That isn\'t available here': '这里无法使用',
  'Playing together': '已开始联机',
  'Back to playing alone': '已返回单人游戏',
  'Someone': '某人',
  '{0} joined': '{0}加入了',
  '{0} left': '{0}离开了',
  'Please slow down a little': '请稍微慢一点',
  'Not connected to the server': '未连接到服务器',
  'The server isn\'t responding': '服务器没有响应',
  'Joined the server': '已进入服务器',
  'The server closed the connection': '服务器关闭了连接',
  'Lost connection to the server': '与服务器的连接已断开',
  'You can\'t do that': '不能这样做',
  'You were defeated. You\'ll wake up somewhere safe': '你被击败了。将在安全的地方醒来',
  'Wood and brass': '木与黄铜',
  'Parchment scroll': '羊皮纸卷轴',
  'Mossy stone': '长苔石材',
  'Gilded tome': '烫金魔法书',
  'Can\'t find the frame image: ': '找不到边框图片：',
  'The server refused (': '服务器拒绝了（',
  'Couldn\'t reach the server': '无法连接服务器',
  'Test with another tab on this device': '用本设备的另一个标签页测试',
  'Play with friends': '和朋友一起玩',
  'Check the server address': '请检查服务器地址',
  'Couldn\'t connect to the server': '无法连接到服务器',
  'Play with people viewing this artifact': '和正在查看此作品的人一起玩',
  'Only works in an artifact on claude.ai': '仅可在claude.ai的作品中使用',
  'The live room isn\'t responding': '实时房间没有响应',
  'Can\'t join the live room here. Make sure you\'re signed in': '无法在此加入实时房间。请确认已登录',
  'Couldn\'t join the room': '无法加入房间',
  'Game server': '游戏服务器',
  '. Artifacts can\'t connect to outside servers': '。作品无法连接外部服务器',
  'Can\'t copy here': '这里无法复制',
  'This device': '本设备',
  'Pickle mini-app': 'Pickle小程序',
  'Muse space': 'Muse空间',
  'claude.ai artifact': 'claude.ai作品',
  'Unknown platform: ': '未知的运行平台：',
  'The End': '剧终',
  'You can\'t sell that': '这个不能卖',
  'Not enough gold': '金币不足',
  'Take your time.': '请慢慢看。',
  'Equipped': '已装备',
  'Nothing to sell': '没有可卖的东西',
  'Pick something': '请选择物品',
  'Sell': '出售',
  'Buy': '购买',
  'One less': '减少一个',
  'One more': '增加一个',
  'Max': '最多',
  'As many as possible': '尽可能多',
  'It\'s equipped, so you can\'t sell it': '已装备，不能出售',
  'You need {0} more gold': '还差{0}金币',
  'I\'ll take {0} × {1} for {2} gold.': '{0}×{1}，我出{2}金币。',
  'Here you go: {0} × {1}!': '{0}×{1}，请收好！',
  'Wear': '穿上',
  'That suits you!': '很适合你！',
  '{0} owned': '持有{0}个',
  'What are you selling?': '您要卖什么？',
  'This screen is empty': '这个画面是空的',
  'Use': '使用',
  'Take off': '卸下',
  'Equip': '装备',
  'Nothing here': '空空如也',
  '{0} to next level': '距下一级还需{0}',
  ' options': '选项',
  'You don\'t own any': '你还没有这类装备',
  'Pick a slot, then tap a skill to put it in. Tap it again to take it out.': '选择栏位后点技能即可放入。再点一次取出。',
  'Tap a skill to put it on the button.': '点技能即可放到按钮上。',
  'Selected': '已选择',
  'Following': '追踪中',
  'Follow': '追踪',
  'Main': '主线',
  'Side': '支线',
  'Finished': '已完成',
  'New main quest: ': '新主线任务：',
  'EXP {0}': '经验 {0}',
  'Reward': '奖励',
  'No quests yet': '还没有任务',
  ' (done)': '（已完成）',
  'Your game is saved all the time while you play together. You can load older saves after you go back to playing alone.': '联机时会一直自动存档。返回单人游戏后可以读取以前的存档。',
  'Your game is saved all the time. There\'s no need to save.': '游戏会一直自动存档，无需手动保存。',
  'Looking for saves…': '正在查找存档……',
  'Empty': '空',
  'Load': '读取',
  'Overwrite': '覆盖',
  'Are you sure?': '确定吗？',
  'Delete': '删除',
  'Continue on another device': '在其他设备上继续',
  'Upload to cloud': '上传到云端',
  'Download from cloud': '从云端下载',
  'Uploaded to the cloud': '已上传到云端',
  'Couldn\'t upload': '无法上传',
  'There\'s no save in the cloud': '云端没有存档',
  'Couldn\'t download': '无法下载',
  'Move with a save code': '用存档代码转移',
  'Make a code': '生成代码',
  'Load from code': '从代码读取',
  'Save code': '存档代码',
  'Paste a save code here': '在此粘贴存档代码',
  'Code copied': '代码已复制',
  'Press and hold the code to copy it': '长按代码进行复制',
  'Loaded': '已读取',
  'That save code isn\'t valid': '存档代码无效',
  'Start over': '重新开始',
  'Tap again to start over': '再点一次即可重新开始',
  'Saving isn\'t working. It will continue once you\'re back online.': '存档失败。恢复联网后会继续保存。',
  'The first save is coming up': '即将进行第一次存档',
  'Last saved: ': '上次存档：',
  'just now': '刚刚',
  ' s ago': '秒前',
  ' min ago': '分钟前',
  'Saved': '已存档',
  'Save to which slot?': '保存到哪个栏位？',
  'Never mind': '算了',
  'Not available in test play': '试玩中无法使用',
  'Meet others who have the same story open. Once you start, they can see your name, character, position and messages.': '与打开同一故事的人相遇。开始后，对方可以看到你的名字、角色、位置和消息。',
  'Your name': '显示的名字',
  'Character': '角色',
  'Joining…': '正在加入……',
  'Couldn\'t join': '无法加入',
  'Type the same word as your friends': '输入和朋友相同的词',
  'Room name': '房间名',
  'Server address': '服务器地址',
  'Join server': '进入服务器',
  'Enter a room name': '请输入房间名',
  'Co-op is turned off in this game.': '此游戏已关闭联机功能。',
  'Connected to server': '已连接服务器',
  'Playing together now': '正在联机',
  '{0} others': '另外{0}人',
  'Just you so far': '目前只有你',
  'Hide': '隐藏',
  'Go back to playing alone': '返回单人游戏',
  'Time-of-day colors': '时段色调',
  'Lantern and window light': '灯笼与窗户的光',
  'Slanted shadows': '倾斜的影子',
  'Depth of field (DoF)': '景深（DoF）',
  'Ripples and reflections': '波纹与倒影',
  'Weather and particles': '天气与粒子',
  'God rays': '光束',
  'Cloud shadows': '云影',
  'Foreground leaves': '前景树叶',
  'Vignette': '暗角',
  'Off': '关',
  'Map default': '地图默认',
  'Clear': '晴',
  'Petals': '花瓣',
  'Falling leaves': '落叶',
  'Rain': '雨',
  'Snow': '雪',
  'Fog': '雾',
  'Ash': '火山灰',
  'Stardust': '星尘',
  'Get a little closer to {0}': '请再靠近{0}一点',
  'Go back': '返回',
  'Characters': '人物',
  'Monsters': '怪物',
  'Objects': '物件',
  'Terrain': '地形',
  'Items': '物品',
  'Effects': '特效',
  'Emotes and shots': '表情与弹幕',
  'Sounds': '声音',
  'HP {0}  Attack {1}  Defense {2}': 'HP {0}  攻击 {1}  防御 {2}',
  ', glows': '，发光',
  ', walk-through': '，可穿过',
  'character {0}': '字符 {0}',
  '(blank)': '（空白）',
  ', solid': '，不可通过',
  'Emote': '表情',
  'Projectile': '投射物',
  '{0} songs and {1} sound effects. Tap to listen': '{0}首音乐和{1}种音效。点击试听',
  '{0} items. Tap one to see it larger and copy its code': '共{0}个。点击可放大查看并复制代码',
  'Idle': '待机',
  'Walk': '行走',
  'Hurt': '受击',
  'Front': '正面',
  'Back': '背面',
  'Right': '右',
  'Left': '左',
  'Save cancelled': '已取消保存',
  'Copied': '已复制',
  'Please copy it yourself': '请手动复制',
  'Paint': '绘制',
  'Fill': '填充',
  'Place': '放置',
  'Erase': '擦除',
  'Markers': '标记',
  'New map': '新地图',
  'Start position': '起始位置',
  'Brush {0}': '画笔 {0}',
  '(Your dialogue goes here)': '（在此填写台词）',
  'Test': '测试',
  'Nothing to erase here. To change the ground, paint over it': '这里没有可擦除的东西。想改地面请直接涂盖',
  'Map code (paste into STORY.maps)': '地图代码（粘贴到STORY.maps）',
  'Wooden floor': '木地板',
  'Sea': '海',
  'My first map': '我的第一张地图',
  'Copy': '复制',
  'Colors and shape': '颜色与形状',
  'Equipment slots': '装备栏位',
  'Stat list': '属性',
  'Layout': '布局',
  'Motion': '动态',
  'Window style': '窗口样式',
  'Plain': '简约',
  'Color sets': '配色方案',
  'Single colors': '单独颜色',
  'Panel': '面板',
  'Slots': '格子',
  'Dialogue and HUD': '对话与HUD',
  'Text': '文字',
  'Faint text': '淡色文字',
  'Accent': '强调色',
  'Text on accent': '强调色上的文字',
  'The window style sets the frame material. These colors fill the inside': '窗口样式决定边框材质，这些颜色用于填充内部',
  'Border': '边框',
  'Single line': '单线',
  'Double line': '双线',
  'None': '无',
  'Corner roundness': '圆角程度',
  'Slots your character can equip. Rename, add or remove them': '角色可装备的栏位。可以改名、添加或删除',
  'Remove': '移除',
  'Add a slot': '添加栏位',
  'New slot': '新栏位',
  'The gray text is the name to use in an item\'s slot. Example: slot: \'acc\'': '灰色文字是物品slot中使用的名称。例：slot: \'acc\'',
  'Starting value and growth per level': '初始值与每级成长',
  'Start': '开始',
  'Growth': '成长',
  'Hidden': '隐藏',
  'Shown': '显示',
  'Add a stat': '添加属性',
  'Luck': '幸运',
  'You can put a new stat on items, read it in your story with g.stat(\'stat1\') or use it in formulas': '新属性可以加到物品上，在故事中用g.stat(\'stat1\')读取，或用于公式',
  'New sword': '新的剑',
  'Write a description': '请写一段说明',
  'Restores {0} HP and {1} MP': '恢复{0}点HP和{1}点MP',
  'Name': '名称',
  'Price': '价格',
  'Description': '说明',
  'Picture': '图片',
  'Main color': '主色',
  'Second color': '副色',
  'Type': '类型',
  'Equips to': '装备位置',
  'Stat bonuses': '附加属性',
  'HP restored': '恢复HP',
  'MP restored': '恢复MP',
  'Finish and put it in the bag': '完成并放入背包',
  'Put {0} in the bag': '已将{0}放入背包',
  'Your items': '你的物品',
  'Edit': '编辑',
  'Bag layout': '背包布局',
  'Grid': '网格',
  'List': '列表',
  'Equipment layout': '装备布局',
  'Beside the character': '角色两侧',
  'Grid next to the character': '角色旁的网格',
  'Shop layout': '商店布局',
  'Resale value': '回收价比例',
  'To see it, enter a shop in the Play tab': '在“游玩”标签页进入商店即可查看',
  'Menus to show': '显示的菜单',
  'On-screen info': '画面信息',
  'Level': '等级',
  'MP bar': 'MP条',
  'Current goal': '当前目标',
  'How to save': '存档方式',
  'Player saves': '玩家手动存档',
  'Slots + autosave': '栏位＋自动存档',
  'Live': '实时',
  'No saving': '不存档',
  'Saved only when the player picks a slot': '仅在玩家选择栏位时存档',
  'The player can save, and it also saves on map changes and finished quests': '玩家可手动存档，切换地图和完成任务时也会自动存档',
  'Saves constantly as you play, with no slots': '没有栏位，游玩时持续存档',
  'Starts over every time': '每次都从头开始',
  '. While playing together it always saves live': '。联机时始终实时存档',
  'Number of slots': '栏位数量',
  'Autosave timer': '自动存档间隔',
  'Never': '从不',
  'Every minute': '每分钟',
  'Every 5 minutes': '每5分钟',
  'Save interval while walking': '行走时的存档间隔',
  'Automatic': '自动',
  '1 s': '1秒',
  '5 s': '5秒',
  '15 s': '15秒',
  'Where to save': '存档位置',
  'Let the platform decide': '由平台决定',
  'On this device': '在本设备上',
  'claude.ai cloud': 'claude.ai云端',
  'Moving saves': '转移存档',
  'Export as a save code': '导出为存档代码',
  'Save conditions, upgrading old saves and custom storage are set in code. See the Guide tab': '存档条件、旧存档升级和自定义存储需在代码中设置。请查看“指南”标签页',
  'Animation strength': '动画强度',
  'Changes hit pauses, squash and stretch, afterimages and camera kick together. 0 turns them all off. Try it in the Play tab': '同时调整命中停顿、挤压拉伸、残影和镜头震动。0为全部关闭。请在“游玩”标签页试试',
  'Look and item code': '外观与物品代码',
  'Back to the original look': '已恢复原始外观',
  'Dot RPG Kit': 'Dot RPG Kit',
  'Play': '游玩',
  'Maps': '地图',
  'Look': '外观',
  'Assets': '素材',
  'Guide': '指南',
  'Map name': '地图名称',
  'New / settings': '新建・设置',
  'Code': '代码',
  'Walk it': '走走看',
  'Map editor': '地图编辑器',
  'Zoom+': '放大',
  'Zoom−': '缩小',
  'Undo': '撤销',
  'Redo': '重做',
  'Lines': '网格线',
  'New map and settings': '新地图与设置',
  'Close': '关闭',
  'Size (tiles, 8–60)': '尺寸（格，8–60）',
  'Width': '宽',
  'Height': '高',
  'Resize this map': '调整此地图尺寸',
  'Generate from a theme (different every tap)': '按主题生成（每次点击都不同）',
  'Start from a blank map': '从空白地图开始',
  'Load a sample': '载入示例',
  'Mood of this map': '此地图的氛围',
  'Brightness': '亮度',
  'Outdoors (follows the time of day)': '室外（随时间变化）',
  'Pitch dark': '漆黑',
  'Weather': '天气',
  'No weather': '无天气',
  'Music': '音乐',
  'See in game': '在游戏中查看',
  'Reset': '重置',
  'Search by name': '按名称搜索',
  'Search assets': '搜索素材',
  'This category as PNG': '将此分类导出为PNG',
  'Coordinates JSON': '坐标JSON',
  'Copy code': '复制代码',
  'Save PNG (4×)': '保存PNG（4倍）',
  'Image to save': '要保存的图片',
  'Continued from your last save': '已从上次存档继续',
  'Continue': '继续',
  'New game': '新游戏',
  'Getting the kit ready…': '正在准备工具包……',
  'Game screen': '游戏画面',
  'Settings': '设置',
  'Original': '原版',
  'Remastered': '重制版',
  'Chat': '聊天',
  'Back to editing': '返回编辑',
  'Movement pad': '移动摇杆',
  'Skill': '技能',
  'Keep playing': '继续游戏',
  'Leave': '离开',
  'Conversation': '对话',
  'Your message': '你的消息',
  'Type a message': '输入消息',
  'Send': '发送',
  'Compare': '对比',
  'Raw pixels': '原始像素',
  'Half and half': '各占一半',
  'Time of day': '时段',
  'Let time pass': '让时间流逝',
  'Sound effects': '音效',
  'Ambience': '环境音',
  'Animation': '动画',
  'Visual effects': '视觉效果',
  'Show FPS': '显示FPS',
  'Press and hold the image to save it.': '长按图片保存。',
  'Download PNG': '下载PNG',
  'You can\'t use that now': '现在不能使用',
  'You can\'t use that': '这个不能使用',
  'You can\'t equip that': '这个不能装备',
  'That isn\'t sold here': '这里不卖这个',
  'That amount isn\'t valid': '数量无效',
  'You can only sell at a shop': '只能在商店出售',
  'The chest is too far away': '宝箱太远了',
  'Already opened': '已经打开过了',
  'It\'s locked': '锁住了',
  'No such quest': '没有这个任务',
  'Already finished': '已经完成了',
  'You haven\'t met the conditions yet': '还没有满足条件',
  'No such reward': '没有这个奖励',
  'Already received': '已经领取过了',
  'You can\'t receive that here': '这里不能领取',
  'You can\'t go there': '不能去那里',
  'You can\'t rest here': '这里不能休息',
  'No such battle': '没有这场战斗',
  'Try again in a moment': '请稍后再试',
  'This server runs a different story': '此服务器运行的是另一个故事',
  'The server is full': '服务器已满',
  'Something went wrong': '出了点问题',
  'Blue tiled house': '蓝色瓦房',
  'Blue gabled house': '蓝色山墙屋',
  'Red tiled house': '红色瓦房',
  'Red gabled house': '红色山墙屋',
  'Green tiled house': '绿色瓦房',
  'Green gabled house': '绿色山墙屋',
  'Purple tiled house': '紫色瓦房',
  'Purple gabled house': '紫色山墙屋',
  'Red tent': '红色帐篷',
  'Blue tent': '蓝色帐篷',
  'Sandy tent': '沙色帐篷',
  'Crop: Cabbage': '作物：卷心菜',
  'Crop: Carrot': '作物：胡萝卜',
  'Crop: Pumpkin': '作物：南瓜',
  'Treasure chest (open)': '宝箱（已打开）',
  'Red treasure chest (open)': '红宝箱（已打开）',
  'Blue treasure chest (open)': '蓝宝箱（已打开）',
  'Red market stall': '红色摊位',
  'Blue market stall': '蓝色摊位',
  'Green market stall': '绿色摊位',
  'Red banner': '红色旗帜',
  'Blue banner': '蓝色旗帜',
  'Red pot': '红色罐子',
  'Pale blue pot': '淡蓝色罐子',
  'Clay pot': '陶土色罐子',
  'Red bed': '红色床',
  'Blue bed': '蓝色床',
  'Green bed': '绿色床',
  'Wood counter': '木制柜台',
  'Stone counter': '石制柜台',
  'Red rug': '红色地毯',
  'Blue rug': '蓝色地毯',
  'Try again': '重试',
  'Start a new game': '开始新游戏',
  'Couldn\'t load your save': '无法读取存档',
  'Getting ready…': '正在准备……',
  'Purple night': '紫色之夜',
  'Default': '默认',
  'Parchment': '羊皮纸',
  'Woodland': '林地',
  'Ocean': '海洋',
  'Black and white': '黑白',
  'Swordsman': '剑士',
  'Archer': '弓手',
  'Cleric': '牧师',
  'Tough, and strong up close': '结实，擅长近战',
  'Fragile, with the strongest spells': '身体脆弱，魔法最强',
  'Quick, and hits from far away': '敏捷，能从远处命中',
  'Heals, shields and lasts long': '会治疗和守护，十分持久',
  'Cast': '施法',
  'Shoot': '射击',
  'Choose your class': '请选择职业',
  'Become a {0}': '成为{0}',
  '{0} can\'t use this': '{0}不能使用',
  'Learned later': '以后学会的技能',
  'Unknown class: ': '没有这个职业：',
  'Piercing Arrow': '贯穿之箭',
  'An arrow that goes through every enemy in line. Uses attack': '贯穿一条线上的所有敌人。随攻击增强',
  'Fan Shot': '扇形箭',
  'Five arrows spread out ahead. Uses attack': '五支箭向前散开。随攻击增强',
  'Short Bow': '短弓',
  'Light enough for anyone to draw': '轻得谁都拉得开',
  'Longbow': '长弓',
  'As tall as its owner': '和主人一样高',
  'Gale Bow': '疾风之弓',
  'The string hums like the wind': '弓弦如风般低鸣',
  'Apprentice Staff': '学徒法杖',
  'For a first lesson': '第一堂课用的',
  'Moon Staff': '月之法杖',
  'It shines brighter at night': '夜里更加明亮',
  'Silver Scepter': '银色权杖',
  'Blessed to guard its bearer': '带着守护持有者的祝福',
  'Sun Scepter': '太阳权杖',
  'Warm as noon': '像正午一样温暖',
  'Quiver': '箭袋',
  'Arrows within easy reach': '伸手就能拿到箭',
  'Spellbook': '魔法书',
  'The margins are full of notes': '页边写满了笔记',
  'Wizard Hat': '巫师帽',
  'The brim is a little too wide': '帽檐有点太宽',
  'Ranger Hood': '猎人兜帽',
  'Keeps the sun out of your eyes': '遮挡阳光',
  'Ranger Coat': '猎人外套',
  'Quiet and easy to run in': '安静，便于奔跑',
  'Vestment': '法衣',
  'Sewn with a small prayer': '缝着一小段祷文',
  'Star Robe': '星辰长袍',
  'The night sky, hemmed': '裁成衣裳的夜空'
};
/*</lang-zh>*/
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
/* ───────── 등장인물 추가: 몸은 기본 네 종류를 빌리고 머리와 색을 새로 그린다 ───────── */
const A = s => s.trim().split(/\s+/);
const OUT_D = { a:'d',b:'d',c:'d',d:'d', s:'c',t:'c',u:'d', k:'n',l:'n',m:'n',n:'n', y:'q',z:'q',p:'q',q:'d', i:'m',j:'m' };
const OUT_L = { a:'c',b:'c',c:'d',d:'d', s:'c',t:'c',u:'c', k:'m',l:'n',m:'n',n:'n', y:'z',z:'q',p:'q',q:'d', i:'m',j:'m' };
const SKIN = { fair: ['#ffe0bd', '#f0ae8c', '#c4776f'], tan: ['#eeb98a', '#c98562', '#8f5552'], deep: ['#b9795a', '#8d5348', '#5f3440'], pale: ['#ffeadc', '#eebcb0', '#b98592'] };
function defChar(id, name, role, body, heads, c, o = {}) {
  const pal = {}; 'abcd'.split('').forEach((k, i) => pal[k] = c.hair[i]); 'stu'.split('').forEach((k, i) => pal[k] = SKIN[c.skin || 'fair'][i]);
  'klmn'.split('').forEach((k, i) => pal[k] = c.cloth[i]); pal.y = c.trim[0]; pal.z = c.trim[1]; pal.p = c.lea ? c.lea[0] : '#a8603a'; pal.q = c.lea ? c.lea[1] : '#66374a'; pal.i = '#f6fbf4'; if (o.j) pal.j = o.j; if (body === 'shop') { pal.j = '#e0cfae'; pal.x = '#a2958f'; }
  CHARS[id] = { name, role, pal, dark: { ...OUT_D, x: 'd', ...o.dark }, lit: { ...OUT_L, x: 'c', ...o.lit }, body };
  PARTS[id] = { ...PARTS[body], ...o.parts, headF: heads[0], headB: heads[1], headS: heads[2] }; if (body === 'hero') PARTS[id].headH = o.headH || heads[0];
  POSE[id] = (dir, anim, f) => { const drop = o.drop || [], L = POSE[body](dir, anim, f).filter(p => !drop.includes(p[0])); if (o.extra) o.extra(L, dir, anim, f); return L; };
}
const NOGEAR = ['hiltF', 'hiltB', 'hiltS', 'sheath', 'sheathB', 'sheathS', 'tail', 'tailS'];
const holdSpear = (L, dir, anim) => { if (anim === 'attack' || anim === 'hit') return; const b = L.find(p => /^head/.test(p[0]))[2] - 2, it = ['spear', dir === 'back' ? 19 : dir === 'side' ? 14 : 1, 1 + b, {}]; if (dir === 'back') L.unshift(it); else L.push(it, ['fist', dir === 'side' ? 14 : 1, 21 + b, {}]); };

defChar('guard', 'Doyun', 'Guard', 'hero', [A(`
.......yz.......
......yyzz......
....aabbbbcc....
...aabbbbbbcc...
..aaabbbbbbbcc..
..aabbbbbbbbcc..
.aabbbbbbbbbbcc.
.zyyyyyyzzzzzzz.
.abcddssssddtcc.
.abcidssssidtcc.
.bbsldssssldtcc.
..bcsssssssttc..
....tssssstu....`), A(`
.......yz.......
......yyzz......
....aabbbbcc....
...aabbbbbbcc...
..aaabbbbbbbcc..
..aabbbbbbbbcc..
.aabbbbbbbbbbcc.
.zyyyyyyzzzzzzz.
.aabbbcbbbcbbcc.
.aabbbcbbbcbbcc.
.babbbcbbbcbccc.
..bbbbcbbbcccc..
...cbbcbbbccc...`), A(`
....yyz.........
...yyzzz........
...zaabbbbc.....
...aabbbbbbc....
..aabbbbbbbbc...
..aabbbbbbbbcc..
.aabbbbbbbbbbcc.
.zyyyyyyzzzzzzz.
.aabbbbcbcsssds.
.aabbbccscsssid.
.babbbcctssssld.
..bbbccussssst..
...cbc..tssstu..`)],
{ hair: ['#eef3f2', '#a9b6c4', '#6b7792', '#363a5c'], cloth: ['#e88a6a', '#b8434e', '#7d2b48', '#451d3c'], trim: ['#ffd766', '#cf8a3b'], skin: 'tan' },
{ drop: NOGEAR, parts: { spear: ['.i..', '.ik.', 'iik.', 'iij.', '.pq.'].map(r => r.replace(/[kj]/g, 'b')).concat(Array(23).fill('.pq.')), fist: ['stt', 'ttu'] }, extra: holdSpear, dark: { i: 'c' }, lit: { i: 'c' } });

defChar('elder', 'Hanul', 'Village elder', 'mage', [A(`
......................
......................
......................
......................
.........ssst.........
.......sssssstt.......
......sssssssstt......
.....sssssssssstt.....
....asssssssssstb.....
....absssssssssbbc....
...aabbbsssstbbtbcc...
...aabcnnssssnntbcc...
...sabssnssssnsstbt...
....abaaastttaabbb....
....aabaaabbaabbbb....
.....abaaabbabbbc.....
......aabaaabbbc......
.......abbabbcc.......
........abbbcc........
.........abbc.........
..........bc..........`), A(`
......................
......................
......................
......................
.........ssst.........
.......sssssstt.......
......sssssssstt......
.....sssssssssstt.....
....asssssssssstb.....
....abssssssssttbc....
...aabbsssssttbbcc....
...aababbttttbbbcc....
...sabbabbbbabbccct...
....abbabbabbabcc.....
....aababbabbbbcc.....
.....abbabbabbcc......
......cbbcbbcc........`), A(`
......................
......................
......................
......................
........ssst..........
......ssssssst........
.....ssssssssst.......
....ssssssssssst......
....aassssssssss......
....abbsssssssss......
....aabbbssstbbb......
....abbabstssnns......
....aabbautsssnst.....
....abbbbbutsaaatt....
.....abbabbaaabbaa....
......cbbbaabaabb.....
.......cc.abaabbb.....
...........aabbb......
...........abbb.......
............bb........`)],
{ hair: ['#fffdf4', '#d8d3dc', '#9a93b4', '#4f4a70'], cloth: ['#9fb06a', '#66803f', '#3f5a42', '#24353f'], trim: ['#ecd69c', '#b98a52'], skin: 'fair' },
{ drop: ['hairBack', 'lockF', 'lockFR', 'lockS'], parts: { staff: ['......', '......', '......', '......', '......', '......', '.ppp..', '.p.pq.', '.q.pq.', '...pq.', '...pq.', '...pq.', '...pq.', '...pq.', '...pq.', '...pq.', '...pq.', '...pq.', '...pq.', '...pq.', '...pq.', '...pq.', '...pq.', '...pq.', '...q..'] }, dark: { c: 'n', b: 'c', a: 'c', s: 'q', t: 'q', u: 'q' }, lit: { a: 'c', b: 'c', c: 'n', s: 'q', t: 'q' } });

defChar('healer', 'Daon', 'Healer', 'mage', [A(`
......................
......................
......................
.........kkkl.........
.......kkkkklll.......
......kkkkkkllll......
.....kkkkkkkkllll.....
....kkkkyyyyyklllm....
....kkyyzzzzzyyllm....
...kkkzaabaabzzllmm...
...kklaabbabbbbllmm...
...kklabbssabsbllmm...
...kklannssssnntlmm...
...kklainssssintlmm...
...kklsjnssssjntlmm...
....kllssssssstllm....
.....kllttsstullm.....`), A(`
......................
......................
......................
.........kkkl.........
.......kkkkklll.......
......kkkkkkllll......
.....kkkkkkkkllll.....
....kkkkkkkkkklllm....
....kkkkkkkkkkkllm....
...kkkkkklkkkkkllmm...
...kkkkkklkkkklllmm...
...kkkkklkkkkkkllmm...
...kkkkklkkkklkllmm...
...kkkklkkkkklkllmm...
...kkkklkkkkklkllmm...
....kkklkkkkklllmm....
.....kklkkkkllmmm.....`), A(`
......................
......................
......................
........kkkl..........
......kkkkklll........
.....kkkkkkklll.......
....kkkkkkkkklll......
....kkkkkkkkyyll......
...kkkkkkkkyzzyl......
...kkkkklkkzabba......
...kkkkklkklabbs......
...kkkkklkklbsssst....
...kkkklkkllssnnst....
...kkkklkkllssinst....
....kkklkkllssjnst....
....kkkklklltsssst....
.....kkkkllm.tsstu....`)],
{ hair: ['#ffcf8a', '#d9874f', '#9a4a4c', '#4a2440'], cloth: ['#ffffff', '#cfe0e4', '#8aa3bd', '#465078'], trim: ['#ffd98a', '#d9874f'], skin: 'pale' },
{ j: '#4fb79a', drop: ['hairBack', 'lockF', 'lockFR', 'lockS'], parts: { staff: ['.yzyz.', 'y....z', 'y.jj.z', 'z.jj.z', '.z..z.', '..zz..'].concat(Array(19).fill('..pq..')) }, dark: { j: 'n' }, lit: { j: 'n' } });

defChar('farmer', 'Isak', 'Farmer', 'hero', [A(`
.....yyyyyz.....
....yyyyyyzz....
....yyyyyyyzz...
....kkklllmm....
.yyyyyyyyyyyzzz.
yyyyyyyyyyyzzzzz
.zzzzzzzzzzzzzz.
..bacbbcbbcabcc.
.scsddssssddtct.
.tssidssssidtsu.
..tsldssssldtu..
..tssssuusssuu..
....tssssstu....`), A(`
.....yyyyyz.....
....yyyyyyzz....
....yyyyyyyzz...
....kkklllmm....
.yyyyyyyyyyyzzz.
yyyyyyyyyyyzzzzz
.zzzzzzzzzzzzzz.
..abbabbbabbcc..
.sabbabbbabbcct.
.tabbabbabbbccu.
..bbbabbabbccc..
..cbbcbbcbbcc...
....ttttttuu....`), A(`
....yyyyyz......
...yyyyyyzz.....
...yyyyyyyzz....
...kkkkllmm.....
.yyyyyyyyyyyzzz.
yyyyyyyyyyyzzzzz
.zzzzzzzzzzzzzz.
..abbbabbcbss...
..abbbacscssds..
..bbbbcctsssid..
..cbbbcusssslds.
...cbccusssssu..
........tssstu..`)],
{ hair: ['#d99b5e', '#9d5f42', '#6a3a3c', '#38202f'], cloth: ['#8fc0d8', '#4f86ae', '#365a86', '#222f58'], trim: ['#f7dc8c', '#c9964e'], skin: 'tan' }, { drop: NOGEAR });

defChar('smith', 'Gangcheol', 'Blacksmith', 'shop', [A(`
................
.....ssssst.....
...sssssssstt...
..isssssssssttt.
..issssssssssttu
.dddjjdddjjddddd
.cbdjjdddjjddbcu
.sbscssssscsstcu
.stssdsssdsstuuu
..tsstttttssstu.
..bbabbbbbabbcc.
..babbbbbabbbcc.
..bbbbbuubbbbcc.
...bbbbbbbbccc..
....cbbbbbcc....`), A(`
................
.....ssssst.....
...sssssssstt...
..sssssssssttt..
..sssssssssstttu
.ddddddddddddddd
.sssssssssssttuu
.sbssssssssttbcu
.sbbbabbbabbbcuu
..bbbabbbabbccc.
..cbbbbbbbbccc..
...cbbbbbbccc...
....tttttuu.....
................
................`), A(`
................
.....sssss......
...ssssssssst...
..sssssssssssst.
..sssssssssssst.
.dddddddddjjddd.
.ssssscbbdjjdst.
.tsbbbcstssccs..
..bbbbbtussssdst
...bbbbbusssstttt
....bbbbabbabbb.
.....cbbbbbbbbbc
......bbbbbuubb.
.......cbbbbbc..
........cccc....`)],
{ hair: ['#8a6a62', '#57404c', '#3b2a3e', '#221a30'], cloth: ['#b9b06a', '#7f7a48', '#54503f', '#302c3a'], trim: ['#ffd766', '#cf8a3b'], skin: 'deep', lea: ['#6f5a5a', '#443848'] },
{ dark: { k: 'm', l: 'd', m: 'd', i: 'c', p: 'd', q: 'd' }, lit: { k: 'm', l: 'm', m: 'd', i: 'c', p: 'q', q: 'd' } });
{ const re = a => a.map(r => r.replace(/i/g, 'p').replace(/j/g, 'q').replace(/x/g, 'd')); for (const k of ['bodyF', 'bodyB', 'bodyS']) PARTS.smith[k] = re(PARTS.shop[k]); } // 가죽 앞치마

defChar('noble', 'Sua', 'Noble lady', 'mage', [A(`
......................
......................
......................
.........y..y.........
........yzyyzy........
.......aayyzzbb.......
......aabbbabbbb......
....aabaabbbabbbbb....
...aabbabbbbbabbbbc...
...abbabbabbabbabbc...
..aabbabbsabbsabbbcc..
..abbabbssbssssbabbc..
..abbcnnssssnnttbbcc..
..bbacinssssintcabbc..
..abbckn.sssknucbbcc..
..aabbcssssssttbabbc..
...bbacttsstucabbcc...`.replace('kn.sss','knssss')), A(`
......................
......................
......................
.........y..y.........
........yzyyzy........
.......aayyzzbb.......
......aabbbabbbb......
....aabaabbbabbbbb....
...aabbabbbbbabbbbc...
...abbabbabbabbabbc...
..aabbabbbabbbabbbcc..
..abbabbbabbbabbabbc..
..abbbabbabbabbbbbcc..
..bbabbabbabbabcabbc..
..abbabbbabbabbcbbcc..
..aabbabbbabbabbabbc..
...bbabbbabbabbabcc...`), A(`
......................
......................
......................
.........y.y..........
........yzyzy.........
......aabyyzbb........
.....aabbbabbbb.......
....aababbbabbbb......
...aabbabbbbabbbb.....
...abbabbbabbbabs.....
..aabbabbbabbbssst....
..abbabbbabbcsssss....
..abbbabbcbcsssnns....
..bbabbabcutsssins....
..abbabbbccussskns....
..aabbabbbc.ussssst...
...bbabbbcc..tssstu...`)],
{ hair: ['#ffe9a8', '#e8b45e', '#b0704a', '#5a3040'], cloth: ['#ffc4d0', '#e0708f', '#a23f6e', '#521f4c'], trim: ['#fff0c0', '#d9a04e'], skin: 'pale' },
{ drop: ['staff', 'grip'] });

defChar('rogue', 'Harin', 'Wandering rogue', 'hero', [A(`
.......kl.......
.....kkkllm.....
...kkkklllllm...
..kkkklllllllm..
..kkklllllllmm..
.kkkllnnnnllmmm.
.kklnnaabannlmm.
.kklnabcbbcnlmm.
.kklcddssssddlmm
.kklsidssssidlmm
.kklzldssssldzmm
..klyyyyyyyzzmm.
...yyyyyyzzzpm..`.replace(/^(.{16}).*$/gm, '$1')), A(`
.......kl.......
.....kkkllm.....
...kkkklllllm...
..kkkklllllllm..
..kkklllllllmm..
.kkklllmllllmmm.
.kkkllmllllllmm.
.kklllmlllmllmm.
.kkllmllllmllmm.
.kkllmllllmllmm.
.kklllllllmlmmm.
..kklllllllmmm..
...mlllllmmmm...`), A(`
......kl........
....kkkllm......
...kkkklllllm...
..kkkkllllllln..
..kkklllllllnn..
.kkklllllllnab..
.kkkllmllllnabb.
.kklllmlllnncbs.
.kkllmllllnsssd.
.kkllmlllmnssid.
.kklllllmmzyylds
..kkllllmmyyyyz.
...mlllmm.zyyzp.`)],
{ hair: ['#c9d2dc', '#8a93aa', '#5b5f80', '#2c2c4a'], cloth: ['#6f8f7a', '#456458', '#2f4550', '#1b2538'], trim: ['#e8705a', '#9c3648'], skin: 'tan' }, { drop: ['hiltF', 'hiltB', 'hiltS', 'sheath', 'sheathB', 'sheathS'] });

defChar('boy', 'Danu', 'Rascal', 'kid', [A(`
................
.....a..ab......
...aab.abbb.b...
..aabbabbbbbb...
.aabbabbbabbbcc.
.abbabbabbbbbcc.
.abbabbbabbcbcc.
.abcsbcsbbcsbcc.
.acsddsssddtbcc.
.tssidsssidttcu.
..tsndsssndttu..
..tusssiisutu...
....tsssstu.....`), A(`
................
.....a..ab......
...aab.abbb.b...
..aabbabbbbbb...
.aabbabbbabbbcc.
.abbabbabbbbbcc.
.abbabbbabbbbcc.
.abbbabbabbbccc.
.abbbabbabbbccc.
.bbbbabbabbcccc.
..cbbcbbcbbcc...
...c.cb.cbcc....
....ttttuu......`), A(`
................
.....ab..a......
...aab.abbbb....
..aabbabbbbbb...
..aabbabbbabbbc.
..abbabbbabbbbc.
..abbabbbbabbcb.
..abbbabbbcsbsc.
..bbbbabbctsdds.
...bbbbccttsids.
...ccbbctussnds.
....c.cccussist.
........tssstu..`)],
{ hair: ['#8f86c8', '#5d549c', '#3d3672', '#231f48'], cloth: ['#ffd27a', '#e8934a', '#b0523f', '#5a2740'], trim: ['#fff3d6', '#dcae86'], skin: 'fair', lea: ['#4f8f8a', '#2c5668'] }, { drop: ['pig', 'pigR'] });

/* 색만 바꾼 변형. 옷과 머리색을 바꿔 같은 도트로 다른 마을 사람을 만든다 */
function recolor(base, id, name, role, c) { const P = { ...CHARS[base].pal }; if (c.hair) 'abcd'.split('').forEach((k, i) => { if (P[k] && c.hair[i]) P[k] = c.hair[i]; }); if (c.cloth) 'klmn'.split('').forEach((k, i) => { if (P[k]) P[k] = c.cloth[i]; }); if (c.skin) 'stu'.split('').forEach((k, i) => P[k] = SKIN[c.skin][i]); if (c.trim) { P.y = c.trim[0]; P.z = c.trim[1]; } if (c.pants) 'efgh'.split('').forEach((k, i) => { if (P[k] && c.pants[i]) P[k] = c.pants[i]; }); if (c.shoes) 'orw'.split('').forEach((k, i) => { if (P[k] && c.shoes[i]) P[k] = c.shoes[i]; }); CHARS[id] = { ...CHARS[base], from: base, name, role, pal: P }; PARTS[id] = PARTS[base]; POSE[id] = POSE[base]; }
const HAIRS = { black: ['#7a7fa8', '#474a72', '#2c2c50', '#1a1832'], blond: ['#fff0a8', '#eec05e', '#b87b44', '#5c3440'], red: ['#ff9a6a', '#d0503f', '#8f2f42', '#451d3c'], white: ['#ffffff', '#d5d6e6', '#9698bc', '#4c4c78'], green: ['#c4e07a', '#74ab5a', '#3f7356', '#1f3f48'] };
const CLOTHS = { red: ['#f0937a', '#bf4550', '#7f2c4b', '#451d3c'], green: ['#a5cf72', '#5a9a55', '#356a55', '#1d3d44'], gold: ['#ffe08a', '#d99b48', '#99603f', '#4f2f3e'], navy: ['#7fa0d6', '#47609f', '#2f3f73', '#1a2148'], black: ['#7d7f98', '#4b4a68', '#312f4c', '#1b1932'], white: ['#ffffff', '#d3dbe2', '#94a2bb', '#4a5078'] };
recolor('hero', 'hero_red', 'Raon (red outfit)', 'Hero variant', { cloth: CLOTHS.red, trim: ['#f6fbf4', '#b9c4d2'] });
recolor('hero', 'hero_black', 'Raon (night outfit)', 'Hero variant', { cloth: CLOTHS.black, hair: HAIRS.white, trim: ['#ff9a7a', '#c4485a'] });
recolor('mage', 'mage_ice', 'Seren (ice)', 'Mage variant', { cloth: ['#a8e0ee', '#4f9fc4', '#33648f', '#1f3560'] });
recolor('mage', 'witch', 'Forest witch', 'Mage variant', { cloth: ['#9fc46a', '#557f45', '#355548', '#1c2c38'], hair: HAIRS.red });
recolor('kid', 'girl', 'Haru', 'Village child', { cloth: ['#ffb0b8', '#e0688a', '#9c3f70', '#4c1f4a'], hair: HAIRS.black });
recolor('farmer', 'fisher', 'Mulgyeol', 'Fisher', { cloth: CLOTHS.red, hair: HAIRS.black });
recolor('guard', 'guard_blue', 'Eunho', 'Royal knight', { cloth: CLOTHS.navy });
recolor('elder', 'sage', 'Hyeonja', 'Wandering scholar', { cloth: CLOTHS.navy });
recolor('noble', 'innkeeper', 'Yeoul', 'Innkeeper', { cloth: CLOTHS.green, hair: HAIRS.red });
recolor('rogue', 'ranger', 'Sol', 'Ranger', { cloth: CLOTHS.green, hair: HAIRS.blond });
recolor('healer', 'priest', 'Dawn', 'Priest', { cloth: CLOTHS.gold });

/* ── 도트 합성기 (크기 자유) ── */
function composeKeys(layers, set, C, W, H, squash) {
  let g = Array(W * H).fill('.');
  for (const [n, x, y, o] of layers) {
    const p = set[n]; if (!p) throw new Error('Missing body part: ' + n); const w = Math.max(...p.map(r => r.length));
    p.forEach((r, j) => { const dx = o.sf !== undefined && j >= o.sf ? o.sd : 0; for (let i = 0; i < r.length; i++) { const c = r[i]; if (c === '.') continue; const X = x + dx + (o.f ? w - 1 - i : i), Y = y + (o.v ? p.length - 1 - j : j); if (X >= 0 && X < W && Y >= 0 && Y < H) g[Y * W + X] = c; } });
  }
  if (squash) { const [sx, sy] = squash, q = Array(W * H).fill('.'), base = H - 2; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = Math.round((x - W / 2 + 0.5) / sx + W / 2 - 0.5), Y = Math.round(base - (base - y) / sy); if (X >= 0 && X < W && Y >= 0 && Y < H) q[y * W + x] = g[Y * W + X]; } g = q; }
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? '.' : g[y * W + x], out = g.slice();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y) === '.') { const d = at(x, y + 1), r = at(x + 1, y), u = at(x, y - 1), l = at(x - 1, y); if (u !== '.') out[y * W + x] = C.dark[u]; else if (l !== '.') out[y * W + x] = C.dark[l]; else if (d !== '.') out[y * W + x] = C.lit[d]; else if (r !== '.') out[y * W + x] = C.lit[r]; }
  return out;
}
function keysToCanvas(frames, rows, W, H, pal, flipRow) {
  const n = frames[0].length, c = mk(n * W, rows * H), s = mk(n * W, rows * H), g = cx(c), sg = cx(s), im = new ImageData(W, H), si = new ImageData(W, H), rgb = {}, used = new Set(); for (const k in pal) rgb[k] = hexRGB(pal[k]);
  for (let r = 0; r < rows; r++) for (let q = 0; q < n; q++) { const keys = frames[Math.min(r, frames.length - 1)][q]; im.data.fill(0); si.data.fill(0); for (let i = 0; i < keys.length; i++) if (keys[i] !== '.') { const x = i % W, y = i / W | 0, o = (y * W + (r === flipRow ? W - 1 - x : x)) * 4, v = rgb[keys[i]]; if (!v) throw new Error('Missing color ' + keys[i]); used.add(keys[i]); im.data[o] = v[0]; im.data[o + 1] = v[1]; im.data[o + 2] = v[2]; im.data[o + 3] = si.data[o + 3] = 255; } g.putImageData(im, q * W, r * H); sg.putImageData(si, q * W, r * H); }
  return { c, sil: s, n, w: W, h: H, colors: [...new Set([...used].map(k => pal[k]))] };
}
const canFight = id => (CHARS[id].body || id) === 'hero' || id.startsWith('hero') || !!CHARS[id].from && canFight(CHARS[id].from);   // 색만 바꾼 인물은 본디 인물의 동작을 그대로 쓴다
const holdsStaff = id => { let b = id; for (let i = 0; i < 6 && b !== 'mage'; i++) b = CHARS[b].from || CHARS[b].body || 'hero'; return b === 'mage'; };   // 지팡이를 든 몸
function buildSheet(id) { const n = canFight(id) || holdsStaff(id) ? 11 : 6, F = DIRS.map(d => COLS.slice(0, n).map(([a, f]) => composeKeys(POSE[id](d, a, f), PARTS[id], CHARS[id], CW, CH))); return Object.assign(keysToCanvas(F, 4, CW, CH, CHARS[id].pal, 3), { id }); }
const sheetCache = {}; const charSheet = id => sheetCache[id] || (sheetCache[id] = buildSheet(id));
/* ───────── 검과 베기 궤적 (48×48, 몸은 (12,10)) ───────── */
const WEAPON = (() => {
  const P = CHARS.hero.pal, c = k => hexRGB(P[k]), I = c('i'), K = c('k'), L = c('l'), N = c('n'), Y = c('y'), Z = c('z'), Q = c('q');
  const POS = [[[19, 13, -70], [19, 24, 40], [12, 24, 140], [19, 25, 105]], [[19, 13, -65], [20, 17, -35], [4, 21, -150], [19, 22, 70]], [[8, 14, -125], [17, 21, -12], [17, 24, 42], [15, 23, 65]]];
  const ARC = [[null, [-65, 45], [35, 150], null], [null, [55, -42], [-60, -158], null], [null, [-125, -5], [-30, 52], null]];
  const out = []; for (let d = 0; d < 3; d++) for (let f = 0; f < 4; f++) {
    const p = new Px(48, 48), [hx, hy, dg] = POS[d][f], a = dg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), X = hx + 12, Y0 = hy + 10;
    for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const dx = x - X, dy = y - Y0, u = dx * ca + dy * sa, v = -dx * sa + dy * ca, av = Math.abs(v); if (u > 1.4 && u < 14.5 && av < (u > 12 ? (14.5 - u) * 0.6 : 1.4)) p.set(x, y, v * (ca > -0.3 ? 1 : -1) < 0.1 ? I : K); else if (u >= 0 && u <= 1.4 && av < 3.2) p.set(x, y, v < 0 ? Y : Z); else if (u < 0 && u > -3 && av < 0.9) p.set(x, y, Q); }
    p.outline(N, L);
    if (ARC[d][f]) { const [s, e] = ARC[d][f], cxx = 24, cyy = 28; for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { if (p.a(x, y)) continue; const dx = x - cxx, dy = (y - cyy) * 1.08, r = Math.hypot(dx, dy); let t = Math.atan2(dy, dx) * 180 / Math.PI, best = -1; for (const o of [-360, 0, 360]) { const q = (t + o - s) / (e - s); if (q >= 0 && q <= 1) best = q; } if (best < 0) continue; const th = (f === 1 ? 7 : 4.5) * Math.sin(Math.min(1, best * 1.05) * Math.PI * 0.62), out2 = 21.5; if (r < out2 && r > out2 - th) p.set(x, y, r > out2 - th * 0.35 ? I : r > out2 - th * 0.72 ? (f === 1 ? I : K) : K); } }
    out.push(p.canvas());
  }
  for (let f = 0; f < 4; f++) { const [c2, g] = surf(48, 48); g.setTransform(-1, 0, 0, 1, 48, 0); g.drawImage(out[8 + f], 0, 0); out.push(c2); }
  return out;
})();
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
/* ───────── 몬스터: 오른쪽을 보는 도트 + 좌우 반전. 열 = 대기2 이동4 공격3 피격1 ───────── */
const MCOL = { idle: [0, 2], walk: [2, 4], attack: [6, 3], hit: [9, 1] };
const MON = {}, MPARTS = {};
const ramp5 = { green: ['#d9f59a', '#7fcf6a', '#3f9a62', '#256a5e', '#173c48'], blue: ['#d2f4f2', '#74c3dd', '#3f86bd', '#2f5690', '#1f2c58'], red: ['#ffe2a0', '#f58f55', '#d24a4a', '#8f2c4c', '#451a3c'], purple: ['#f3c8f0', '#c07cd0', '#824aa6', '#553080', '#2c1a4e'], gray: ['#f6f3e6', '#b9bcc4', '#80839a', '#565676', '#2d2b4a'], brown: ['#f0c890', '#c08a5a', '#8a5a4a', '#5c3a42', '#301f36'], gold: ['#fff6c0', '#f5cc60', '#cf8f42', '#8f5640', '#472a3c'], ice: ['#ffffff', '#c4e8f0', '#82b8d6', '#5078ac', '#283a6a'], dark: ['#a8a2c8', '#6c6594', '#453f6c', '#2c284c', '#171430'], pink: ['#fff0ea', '#f9b8c4', '#dc7294', '#a04274', '#4e2248'] };
/* 색 자리: 1 밝음 2 중간 3 그늘 4 깊은 그늘 5 외곽 / 보조 a b c d / i 흰색 y 노랑 r 붉은 속살 x 검정 */
function defMon(id, name, o) { const R = ramp5[o.ramp], Q = ramp5[o.sub || 'brown'], pal = { 1: R[0], 2: R[1], 3: R[2], 4: R[3], 5: R[4], a: Q[0], b: Q[1], c: Q[2], d: Q[3], e: Q[4], i: '#fffdf0', y: '#ffd95e', r: '#d8495a', x: '#1c1430' };
  const dark = { 1: '5', 2: '5', 3: '5', 4: '5', 5: '5', a: 'e', b: 'e', c: 'e', d: 'e', e: 'e', i: '5', y: '5', r: '5', x: 'x' }, lit = { ...dark, 1: '4', 2: '4', a: 'd', b: 'd' };
  MON[id] = { id, name, w: 32, h: 32, pal, dark, lit, body: o.body, stat: o.stat, ai: o.ai, drops: o.drops || [], fly: o.fly, scale: 1 }; }
MPARTS.slime = { b: A(`
.......222222.......
.....2221122222.....
....211122222223....
...21i1222222233....
...2112222222233....
..2212222x222x233...
..222222xi22xi333...
.2222222xx22xx3334..
.22222222222223334..
.222232222r223333 4.
22223222222223333 44
22222222222233334 44
.333333333333444444.
..3344444444444444..`.replace(/ (4+\.?)/g, '$1')) };
MPARTS.bat = { b: A(`
..2......2..
.232....232.
.2332..2332.
.2222222223.
222122222233
22x22222x233
2rxi222xi233
222222222333
.22rrrrr233.
.22irrri333.
..22222333..
...222333...
....2.33....`), u: A(`
33........
3333......
4333333...
.4333333..
.44333333.
..4433333.
...4.4433.
.......43.`), d: A(`
.......33.
.....3333.
...333333.
..4333333.
.43333333.
43344333..
434..43...
4....4....`), m: A(`
..........
.333......
43333333..
.443333333
..44433333
....44.43.
.......4..`) };
MPARTS.mush = { cap: A(`
.......2222.......
.....2222222......
...22i1222222233..
..2ii112222ii2233.
..2i11222222i22233
.221122222222223334
.22222ii222222333 34
222222i22222ii3333 4
23222222222222333344
.3333333333333333344
..4444444444444444..`.replace(/ (3?4)/g, '$1')), body: A(`
..aabbbbbbbc..
.aaabbbbbbbcc.
.aabxxbbxxbcc.
.aabxibbxibcc.
.arrbbbbbbrrc.
.aabbbccbbbcc.
..abbbbbbbcc..
..aabbbbbccc..`), f1: ['aabb.', 'bbbcc'], f2: ['bbcc', 'bcccc'] };
MPARTS.ghost = { b: A(`
.....1111122.......
...1111111222......
..111i11111222.....
..11i1111111222....
.111111111112222...
.11111xx111xx222...
.11111xi111xi223...
.11111xx111xx223...
.111111111111223...
.1111111xx1112233..
.11111111xx112233..
..11111111112223...
..1111111122233....`), t0: A(`
..111111112223...
...11111112233...
....111111223....
.....1111223.....
.......11223.....
.........223.....
..........33.....`), t1: A(`
..111111112223...
...1111112233....
...111111223.....
...11112223......
...1112233.......
..122.33.........
..23.............`), arm: ['.111', '1122', '223.'] };
MPARTS.boar = { b: A(`
.......4.4.44.............
.....4433343334...........
...223333333333433........
..2222333333333333333.....
.222222223333333333333....
.2222222222233323334233...
2222222222222333333x2233..
2222222222222233333xi22322
2222222222222223333332233r
2322222222222222333322333r
.33222222222222333332ii33.
.3333222222223334333i3344.
..33333333333333443333 44..
...4433333344444.4444.....`.replace(' ', '')), ear: ['.33.', '2333', '.244'], l1: ['333.', '333.', '.344', '.dd.'], l2: ['444.', '444.', '.445', '.dd.'], tail: ['.3', '3.', '.4'] };
MPARTS.wolf = { b: A(`
...................2..2...
...................22.32..
..................2222233.
..............3.222212222.
........2222233221222x223.
.....2222222232221222xi222
...22222222222322122222225
..222222222222233211222ii.
.222222222222233321112rr..
.22222222222223332111i....
.2222222222222333321......
.33222222222233333........
..3331133333334443........
..333..444444.444.........`), jaw: ['2222.', '22225', 'iriri', 'rrrr.', 'i1i..'], l1: ['222.', '223.', '.22.', '.23.', '.222'], l2: ['333.', '334.', '.34.', '.34.', '.333'], tail: A(`
.....3
...333
..2233
.22233
12233.
1133..`), tail2: A(`
12....
11233.
.22333
..2233
....33`) };
MPARTS.skel = { h: A(`
....11111...
..111111112.
.11i11111122
.111111111122
.1111111111 2
.11xxx11xx12.
.11xrx11rx12.
.111xx1xxx2..
..11111x112..
...1i1i1i2..
...2.2.2.2..`.replace(' ', '2')), t: A(`
...1112...
.11.12.12.
..11122...
.1..12..2.
..11122...
....12....
...1122...
..112122..`), arm: ['12.', '.12', '.12', '12.', '11.'], armF: ['12...', '.1122', '...11'], leg: ['12.', '12.', '.12', '.12', '.112'], legB: ['.12', '.12', '12.', '12.', '112'], sw: A(`
.........i
........ib
.......ib.
......ib..
.....ib...
.y..ib....
..yib.....
...yy.....
..d..y....
.d........`), sw2: A(`
......................
y.....................
yiiiiiiiiiiib.........
ybbbbbbbbbbb..........
y.....................`) };
MPARTS.beetle = { b: A(`
.......222222........
.....2221122233......
...22211222323333....
..222112222323333 3..
..221122222323333 33.
.2221222222233333 334
.22222222222233333334
2222222222222333333 44
23322222222333333 3444
.4433333333333344 44..
...444444444444444...`.replace(/ /g, '')), h: A(`
.bb...
bbbbb.
bbxxbb
bbxibc
.bbccc
..ccd.`), horn: A(`
.....a
....ab
...aab
..aab.
aaabb.
abbb..`), leg: ['d..', 'dd.', '.d.', '.dd'], legB: ['..d', '.dd', '.d.', 'dd.'] };
MPARTS.plant = { h: A(`
....333333........
..3322222333......
.332112222233.....
.321122222222 33..
3322222xx222222333.
3222222xi2222223i3
332222222222iii.r..
.33322iirrrr......
.3ii.rrrrrrr......
.33rrrrrrrii......
.3322ii.rr.iii....
..3322222iii22i...
...3332222222233..
.....33333333.....`.replace(/ /g, '')), h2: A(`
.....333333........
...3322222333......
..332112222233.....
..32112222222233...
.332222xx222222233.
.322222xi222222223.
.3322222222222233i.
..3332iririririi...
..33322i2i2i2i33...
...3332222222233...
.....333333333.....`), stem: ['.bb..', '.bbc.', '..bbc', '..bbc', '.bbc.', 'bbc..', 'bbc..'], leaf: A(`
...bb.........bb...
.bbabb..bbc.bbabb..
bbabbbbbbbcbbabbbbc
.bbbbcccbccccbbbcc.
...cc..dddddd..c...`) };
MPARTS.goblin = { h: A(`
.....33333.......
...33222223......
..3221122222.....
33322112222223333
.332222xx22xx233.
..32222yx22yx23..
...222222222223..
...32222222232...
....2iririri2....
.....3333333.....`), t: A(`
..bbbbbbb..
.babbbbbbc.
.bbbbcbbbc.
..ddddddd..
..bbbbbcc..
..bbcbbcc..`), arm: ['22.', '222', '.23', '.22'], armF: ['22...', '22222', '..233'], leg: ['222.', '.33.', '.ddd'], club: A(`
...bbc
..babc
..bbbc
..bbc.
.bbc..
.bc...
.c....`), club2: A(`
..........
.....bbbb.
ccbbbbaabb
.cccccbbcc
......ccc.`) };
MPARTS.spider = { b: A(`
....2222.........
..22222222.......
.2211222223......
22112222r2233....
2212222rr222333..
222222rrr22233bb.
22222rrr222333xbb
.222222r2233bbxib
.3322222333.bxbbc
..33333333..bibc.
.............cicc`), l0: ['..4...4', '.4.4.4.', '4...4..', '4...4..', '4....4.'], l1: ['.4...4.', '4.4.4.4', '4..4...', '.4..4..', '.4...4.'] };
MPARTS.imp = { h: A(`
.a.........a.
.ab.......ab.
..ab22222ab..
...2221223...
..222122223..
..22yx22yx3..
..222222223..
...2iiiii3...
....22233....`), t: ['.2222.', '222233', '2112 33'.replace(' ', ''), '.2233.', '.2.33.', '.3..3.'], wing: ['4....4.', '44..44.', '444444.', '.44444.', '..4.44.'], wing2: ['.......', '...444.', '.44444.', '444444.', '44.444.', '4...4..'], tail: ['r..', '3..', '.33'], arm: ['22', '.2', '2.'], fire: ['..r.', '.ryr', 'ryiy', 'ryyr', '.rr.'] };
const bobs = [0, -1, 0, -1];
const MPOSE = {
  slime(a, f) { const q = a === 'idle' ? [[1, 1], [1.06, .92]][f] : a === 'walk' ? [[1.14, .82], [.9, 1.14], [.96, 1.06], [1.1, .88]][f] : a === 'attack' ? [[1.2, .74], [.84, 1.22], [1.08, .94]][f] : [1.16, .8]; const up = a === 'walk' ? [0, 4, 6, 1][f] : a === 'attack' ? [0, 5, 0][f] : 0; return { L: [['b', 6 + (a === 'attack' ? [-1, 4, 2][f] : 0), 17, {}]], q, up }; },
  bat(a, f) { const w = a === 'hit' ? 'd' : ['u', 'm', 'd', 'm'][a === 'idle' ? f * 2 : a === 'attack' ? [0, 2, 1][f] : f], y = 8 + ({ u: 1, m: 0, d: -1 })[w] + (a === 'attack' ? [-2, 4, 2][f] : 0), x = 10 + (a === 'attack' ? [-1, 3, 1][f] : 0), wy = { u: -3, m: 2, d: 5 }[w]; return { L: [[w, x - 8, y + wy, {}], [w, x + 10, y + wy, { f: 1 }], ['b', x, y, {}]] }; },
  mush(a, f) { const w = a === 'walk', b = w ? bobs[f] : 0, sq = a === 'idle' ? f : 0, t = a === 'attack' ? [2, -2, 0][f] : 0; return { L: [['f1', w && f === 0 ? 7 : 9, 28 - (w && f === 1 ? 1 : 0), {}], ['f2', w && f === 0 ? 18 : 16, 28 - (w && f === 3 ? 1 : 0), {}], ['body', 9, 20 + b, {}], ['cap', 6, 11 + b + sq + t, {}]], q: a === 'attack' && f === 0 ? [1.08, .9] : a === 'hit' ? [1.1, .88] : null }; },
  ghost(a, f) { const y = 4 + (a === 'idle' ? f : a === 'walk' ? [0, 1, 2, 1][f] : 0), x = 7 + (a === 'attack' ? [-2, 3, 2][f] : 0), t = f & 1 ? 't1' : 't0'; return { L: [[t, x - 1, y + 12, {}], ['b', x, y, {}], ['arm', x + 13, y + 8 - (a === 'attack' ? [4, 0, -1][f] : 0), { f: 1 }], ['arm', x + 2, y + 10 - (a === 'attack' ? [4, 0, 0][f] : 0), { f: 1 }]] }; },
  boar(a, f) { const w = a === 'walk' ? f : a === 'attack' ? [0, 1, 3][f] : -1, y = 13 + (w === 1 || w === 3 ? -1 : 0) + (a === 'idle' ? f : 0), x = 3 + (a === 'attack' ? [-2, 3, 2][f] : 0), s = [[3, -2], [0, 0], [-2, 3], [0, 0]][w] || [0, 0]; return { L: [['l2', x + 5 - s[0], 26 - (w === 3 ? 1 : 0), {}], ['l2', x + 14 + s[0], 26 - (w === 1 ? 1 : 0), {}], ['tail', x - 1, y + 4, {}], ['b', x, y, {}], ['l1', x + 3 + s[0], 26 - (w === 1 ? 1 : 0), {}], ['l1', x + 12 - s[0], 26 - (w === 3 ? 1 : 0), {}], ['ear', x + 14, y + 1, {}]] }; },
  wolf(a, f) { const w = a === 'walk' ? f : a === 'attack' ? [0, 1, 3][f] : -1, y = 13 + (w === 1 || w === 3 ? -1 : 0) + (a === 'idle' ? f : 0), x = 4 + (a === 'attack' ? [-2, 1, 0][f] : 0), s = [[4, -3], [1, -1], [-3, 4], [0, 0]][w] || [0, 0], L = [[a === 'idle' && f ? 'tail2' : a === 'walk' ? 'tail2' : 'tail', x - 4, y + 4, {}], ['l2', x + 4 - s[0], 25, {}], ['l2', x + 15 + s[0], 25 - (w === 1 ? 1 : 0), {}], ['b', x, y, {}], ['l1', x + 1 + s[0], 25, {}], ['l1', x + 12 - s[0], 25 - (w === 3 ? 1 : 0), {}]]; if (a === 'attack' && f === 1) L.push(['jaw', x + 22, y + 5, {}]); return { L }; },
  skel(a, f) { const w = a === 'walk' ? f : -1, b = w & 1 && w > 0 ? -1 : 0, br = a === 'idle' ? f : 0, x = a === 'attack' ? [-1, 1, 1][f] : 0, L = [['leg', 11 + (w === 0 ? 2 : w === 2 ? -2 : 0), 26, {}], ['legB', 16 + (w === 0 ? -2 : w === 2 ? 2 : 0), 26, {}], ['arm', 9 + x, 18 + b + br, {}], ['t', 11 + x, 18 + b + br, {}], ['h', 10 + x, 8 + b + br, {}]]; if (a === 'attack') { if (f === 0) L.push(['sw', 17, 6, {}]); else L.push(['armF', 19 + x, 19, {}], ['sw2', f === 1 ? 23 : 22, 18, { sf: 9, sd: 0 }]); } else L.push(['arm', 20 + x, 18 + b + br, {}], ['sw', 20, 14 + b + br, {}]); return { L }; },
  beetle(a, f) { const w = a === 'walk' ? f : 0, y = 17 + (a === 'idle' ? f : a === 'walk' ? (f & 1 ? -1 : 0) : 0), x = 4 + (a === 'attack' ? [-2, 3, 1][f] : 0), k = w & 1; return { L: [['horn', x + 20, y + (a === 'attack' && f === 0 ? 2 : -2), {}], ['h', x + 17, y + 3, {}], [k ? 'leg' : 'legB', x + 3, 26, {}], [k ? 'legB' : 'leg', x + 9, 26, {}], [k ? 'leg' : 'legB', x + 15, 26, {}], ['b', x, y, {}]] }; },
  plant(a, f) { const s = a === 'walk' ? [0, 1, 0, -1][f] : a === 'idle' ? f : a === 'attack' ? [-4, 5, 2][f] : -2, y = 7 + (a === 'idle' ? f : 0) + (a === 'attack' ? [-1, 3, 1][f] : 0); return { L: [['stem', 13 + Math.sign(s), 19, { sf: 0, sd: 0 }], ['leaf', 6, 25, {}], [a === 'attack' && f === 1 || a === 'walk' && f & 1 ? 'h2' : 'h', 6 + s, y, {}]] }; },
  goblin(a, f) { const w = a === 'walk' ? f : -1, b = w === 1 || w === 3 ? -1 : 0, br = a === 'idle' ? f : 0, x = a === 'attack' ? [-1, 2, 1][f] : 0, y = 13 + b + br, L = [['leg', 11 + (w === 0 ? 2 : w === 2 ? -2 : 0), 28 - (w === 1 ? 1 : 0), {}], ['leg', 16 + (w === 0 ? -2 : w === 2 ? 2 : 0), 28 - (w === 3 ? 1 : 0), {}], ['arm', 9 + x, y + 10, {}], ['t', 11 + x, y + 9, {}]]; if (a === 'attack' && f) L.push(['h', 7 + x, y, {}], ['armF', 18 + x, y + 10, {}], ['club2', 21, y + 9, {}]); else L.push(['club', 20, y + (a === 'attack' ? 0 : 5), {}], ['h', 7 + x, y, {}], ['arm', 20 + x, y + (a === 'attack' ? 6 : 10), {}]); return { L }; },
  spider(a, f) { const k = a === 'walk' ? f & 1 : a === 'attack' && f === 1 ? 1 : 0, y = 17 + (a === 'idle' ? f : 0) + (a === 'attack' ? [2, -3, 0][f] : 0), x = 7 + (a === 'attack' ? [-2, 3, 1][f] : 0), l = 'l' + k, m = 'l' + (1 - k); return { L: [[l, x - 5, 24, {}], [m, x + 1, 25, {}], [l, x + 9, 25, { f: 1 }], [m, x + 14, 24, { f: 1 }], ['b', x, y, {}]] }; },
  imp(a, f) { const k = a === 'idle' ? f : f & 1, y = 7 + (a === 'walk' ? [0, 1, 2, 1][f] : k) + (a === 'attack' ? [-2, 1, 0][f] : 0), x = 9 + (a === 'attack' ? [-1, 1, 0][f] : 0), w = k ? 'wing2' : 'wing', L = [[w, x - 4, y + 7, {}], [w, x + 11, y + 7, { f: 1 }], ['tail', x + 1, y + 14, {}], ['t', x + 4, y + 9, {}], ['h', x, y, {}], ['arm', x + 2, y + 10, {}], ['arm', x + 10, y + 10 - (a === 'attack' ? 2 : 0), { f: 1 }]]; if (a === 'attack' && f < 2) L.push(['fire', x + 12, y + 6 - f, {}]); return { L }; }
};
/* 이름, 그림, 색, 능력치, 행동. 스토리 쪽에서 KIT.monster()로 더 늘릴 수 있다 */
const S = (hp, atk, def, spd, exp, gold) => ({ hp, atk, def, spd, exp, gold });
[['slime', 'Green Slime', 'slime', 'green', 'brown', S(10, 4, 0, 22, 4, 3), 'hop', [['jelly', .5]]], ['slime_blue', 'Water Slime', 'slime', 'blue', 'brown', S(14, 5, 1, 24, 6, 4), 'hop', [['jelly', .5], ['potion', .15]]], ['slime_red', 'Fire Slime', 'slime', 'red', 'brown', S(20, 8, 1, 30, 10, 7), 'hop', [['ruby', .08]]], ['slime_gold', 'Golden Slime', 'slime', 'gold', 'brown', S(8, 3, 6, 52, 40, 60), 'flee', [['coin', 1]]],
['bat', 'Cave Bat', 'bat', 'purple', 'brown', S(8, 5, 0, 40, 5, 3), 'fly', [['fang', .3]]], ['bat_red', 'Vampire Bat', 'bat', 'red', 'brown', S(16, 9, 1, 46, 12, 8), 'fly', [['fang', .5]]],
['mush', 'Cap Shroom', 'mush', 'red', 'gold', S(14, 5, 1, 14, 6, 4), 'shoot:spore', [['mushroom', .8]]], ['mush_blue', 'Blue Cap Shroom', 'mush', 'blue', 'ice', S(20, 7, 2, 14, 10, 6), 'shoot:spore', [['mushroom_blue', .7]]],
['ghost', 'White Ghost', 'ghost', 'ice', 'brown', S(16, 7, 0, 26, 9, 5), 'fly', [['ether', .2]]], ['ghost_dark', 'Shade Ghost', 'ghost', 'dark', 'brown', S(26, 11, 1, 30, 18, 12), 'fly', [['ether', .3]]],
['boar', 'Boar', 'boar', 'brown', 'brown', S(26, 8, 2, 26, 12, 6), 'charge', [['meat', .7]]], ['boar_snow', 'Snow Boar', 'boar', 'ice', 'dark', S(34, 10, 3, 28, 18, 10), 'charge', [['meat', .8]]],
['wolf', 'Gray Wolf', 'wolf', 'gray', 'brown', S(20, 9, 1, 44, 12, 5), 'chase', [['fang', .5]]], ['wolf_dark', 'Shadow Wolf', 'wolf', 'dark', 'brown', S(32, 13, 2, 50, 22, 12), 'chase', [['fang', .6]]],
['skeleton', 'Skeleton', 'skel', 'gray', 'brown', S(24, 9, 3, 24, 14, 10), 'chase', [['bone', .8]]], ['skeleton_gold', 'Golden Skeleton', 'skel', 'gold', 'brown', S(44, 14, 5, 28, 30, 40), 'chase', [['bone', .8], ['key', .1]]],
['beetle', 'Horned Beetle', 'beetle', 'blue', 'gray', S(18, 7, 6, 18, 11, 7), 'charge', [['shell', .5]]], ['beetle_red', 'Lava Beetle', 'beetle', 'red', 'dark', S(30, 11, 8, 20, 20, 14), 'charge', [['shell', .6]]],
['plant', 'Snapper Plant', 'plant', 'pink', 'green', S(22, 9, 1, 0, 10, 6), 'root', [['herb', .8]]], ['plant_poison', 'Poison Snapper', 'plant', 'purple', 'green', S(30, 12, 2, 0, 18, 9), 'root:poison', [['herb', .9]]],
['goblin', 'Goblin', 'goblin', 'green', 'brown', S(22, 8, 2, 32, 12, 12), 'chase', [['bread', .3]]], ['goblin_red', 'Goblin Chief', 'goblin', 'red', 'gold', S(48, 13, 4, 36, 32, 40), 'chase', [['bread', .5], ['sapphire', .3]]],
['spider', 'Forest Spider', 'spider', 'dark', 'purple', S(16, 8, 1, 38, 10, 5), 'chase', [['silk', .6]]], ['spider_gold', 'Striped Spider', 'spider', 'gold', 'brown', S(26, 11, 2, 42, 16, 9), 'shoot:web', [['silk', .8]]],
['imp', 'Imp', 'imp', 'red', 'gold', S(22, 10, 1, 30, 16, 12), 'shoot:fire', [['ruby', .15]]], ['imp_ice', 'Frost Imp', 'imp', 'ice', 'blue', S(26, 11, 2, 30, 18, 12), 'shoot:ice', [['sapphire', .15]]]
].forEach(([id, n, body, ramp, sub, stat, ai, drops]) => defMon(id, n, { body, ramp, sub, stat, ai, drops, fly: ai === 'fly' || body === 'imp' }));

/* 큰 몬스터: 코드로 덩어리를 쌓아 그린다 (64×64) */
function rock(p, cx0, cy, rx, ry, R, seed, lim = 1) { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx0 - rx); x <= cx0 + rx; x++) { const u = (x - cx0) / rx, v = (y - cy) / ry, e = Math.pow(Math.abs(u), 2.6) + Math.pow(Math.abs(v), 2.6) + (hash(x >> 1, y >> 1, seed) - 0.5) * 0.12; if (e > lim) continue; const fc = Math.floor((u + 1) * 1.6 + v * 0.7 + hash(seed, 1) * 2) + Math.floor((v + 1) * 1.5 - u * 0.4) * 3, l = -u * 0.6 - v * 0.95 + (hash(fc, seed, 3) - 0.5) * 0.65; p.set(x, y, R[l > 0.75 ? 5 : l > 0.25 ? 4 : l > -0.3 ? 3 : l > -0.85 ? 2 : 1]); } }
const BOSS_POSE = (a, f) => ({ b: a === 'idle' ? f : a === 'walk' ? [0, -1, 0, -1][f] : a === 'attack' ? [-2, 2, 1][f] : 1, s: a === 'walk' ? [2, 0, -2, 0][f] : 0, arm: a === 'attack' ? [-14, 7, 5][f] : 0, x: a === 'attack' ? [-2, 3, 2][f] : a === 'hit' ? -2 : 0 });
const BOSS = {
  golem(p, q, R, G) { const { b, s, arm, x } = q; rock(p, 23 + x, 55 - Math.max(0, s), 7, 7, R, 1); rock(p, 41 + x, 55 - Math.max(0, -s), 7, 7, R, 2); rock(p, 11 + x, 36 + b - s, 7, 8, R, 3); rock(p, 10 + x, 47 + b - s, 7, 6, R, 4); rock(p, 32 + x, 36 + b, 17, 14, R, 5); rock(p, 33 + x, 17 + b, 11, 9, R, 6);
    for (const e of [29, 38]) { p.rect(e + x, 16 + b, 4, 3, BLACK); p.rect(e + 1 + x, 16 + b, 3, 2, G[4]); p.set(e + 2 + x, 16 + b, G[5]); } p.rect(27 + x, 13 + b, 17, 2, R[1]); for (const [i, j] of [[28, 33], [29, 34], [30, 35], [31, 36], [32, 35], [33, 34], [34, 35], [35, 36], [36, 37], [32, 38], [31, 40], [33, 31], [34, 30]]) { p.set(i + x, j + b, G[4]); p.set(i + x, j + 1 + b, G[2]); }
    rock(p, 51 + x, 34 + b + s + arm * 0.6, 7, 8, R, 7); rock(p, 51 + x, 46 + b + s + arm, 8, 7, R, 8); for (let i = 0; i < 26; i++) { const X = 16 + hash(i, 3, 8) * 32 | 0, Y = 9 + b + hash(i, 4, 8) * 18 | 0; if (p.a(X, Y) && !p.a(X, Y - 5)) { p.rect(X, Y, 3, 1, (R === RAMP.stone ? RAMP.leaf : G)[4]); p.rect(X, Y + 1, 2, 1, (R === RAMP.stone ? RAMP.leaf : G)[2]); } } p.outline(R[0], R[0]); },
  ent(p, q, R, G) { const { b, s, arm, x } = q, W = RAMP.wood; const limb = (x0, y0, x1, y1, w0, w1) => { const n = 30; for (let i = 0; i <= n; i++) { const t = i / n, X = x0 + (x1 - x0) * t, Y = y0 + (y1 - y0) * t + Math.sin(t * 3.1) * -3, w = w0 + (w1 - w0) * t; for (let k = -w; k <= w; k += 0.5) p.set(X + k, Y, W[k < -w * 0.4 ? 4 : k < w * 0.3 ? 3 : k < w * 0.7 ? 2 : 1]); } };
    limb(25 + x, 50, 15 + x + s, 60, 5, 3); limb(38 + x, 50, 48 + x + s, 60, 5, 3); limb(32 + x, 50, 32 + x - s, 61, 5, 3); limb(20 + x, 38 + b, 6 + x, 42 + b - s, 4, 2);
    for (let y = 26; y < 54; y++) { const w = 12 + Math.abs(y - 40) * 0.14; for (let k = -w; k <= w; k++) { const g = hash((k + 40) >> 1, 1, 9), n = hash(k + 40 >> 1, y >> 3, 9); p.set(32 + x + k, y + b, W[k < -w * 0.55 ? 4 : n > 0.78 ? 1 : g > 0.6 ? 2 : k > w * 0.6 ? 1 : 3]); } }
    for (const e of [27, 37]) { p.rect(e + x, 35 + b, 5, 5, W[0]); p.rect(e + 1 + x, 36 + b, 3, 3, G[3]); p.rect(e + 2 + x, 36 + b, 2, 2, G[5]); p.rect(e - 1 + x, 33 + b + (e < 30 ? 0 : 1), 6, 2, W[0]); } p.rect(33 + x, 40 + b, 2, 4, W[4]); for (let i = 0; i < 15; i++) { p.rect(26 + x + i, 46 + b + (i % 4 < 2 ? 0 : 1), 1, 3, W[0]); if (i % 4 === 1) p.set(26 + x + i, 46 + b, W[5]); }
    limb(43 + x, 38 + b, 57 + x, 42 + b + s + arm * 0.8, 4, 2); limb(57 + x, 42 + b + s + arm * 0.8, 61, 48 + b + arm, 2, 1); limb(55 + x, 43 + b + s + arm * 0.8, 54, 50 + b + arm, 2, 1);
    crown(p, [[32 + x, 13 + b, 12], [18 + x, 18 + b, 9], [46 + x, 18 + b, 9], [25 + x, 24 + b, 8], [40 + x, 24 + b, 8], [32 + x, 21 + b, 8]], R, 4); p.outline(R[0], R[0]); }
};
function defBoss(id, name, body, R, G, stat, ai, drops) { MON[id] = { id, name, w: 64, h: 64, boss: true, body, R, G, stat, ai, drops, fly: false }; }
defBoss('golem', 'Moss Golem', 'golem', RAMP.stone, RAMP.teal, S(120, 14, 5, 16, 80, 80), 'boss:rock', [['sapphire', 1]]);
defBoss('golem_lava', 'Lava Golem', 'golem', ['#1c1430', '#2f2342', '#4a3450', '#6b4a5c', '#8f6a6a', '#b89080'].map(hexRGB), RAMP.red, S(200, 20, 8, 18, 160, 150), 'boss:fire', [['ruby', 1]]);
defBoss('ent', 'Thornwood King', 'ent', RAMP.leaf, RAMP.straw, S(150, 13, 3, 16, 100, 100), 'boss:leaf', [['emerald', 1]]);
defBoss('ent_dead', 'Withered King', 'ent', RAMP.pink, RAMP.red, S(220, 18, 4, 20, 180, 160), 'boss:leaf', [['ruby', 1]]);
defBoss('dragon', 'Sunset Wyvern', 'dragon', RAMP.red, RAMP.straw, S(280, 22, 7, 24, 300, 300), 'boss:fire', [['dragon_scale', 1]]);
defBoss('dragon_ice', 'Frost Wyvern', 'dragon', RAMP.blue, ['#283a6a', '#5078ac', '#82b8d6', '#a8d4e6', '#c4e8f0', '#ffffff'].map(hexRGB), S(280, 22, 7, 24, 300, 300), 'boss:ice', [['dragon_scale', 1]]);
/* 훈련용 허수아비: 제자리에 서서 맞기만 하고(keep: 쓰러지지 않는다), 붉은 쪽은 다가온 사람을 때린다. 그림은 배경 물건의 허수아비를 쓴다 */
for (const [id, name, ai, atk, tint] of [['dummy', 'Training dummy', 'still', 0, null], ['dummy_red', 'Sparring dummy', 'root', 7, 'rgba(226,74,52,.42)']]) MON[id] = { id, name, w: 32, h: 40, prop: true, keep: true, tint, stat: S(300, atk, 0, 0, 0, 0), ai, drops: [], fly: false, scale: 1 };
const propSheet = M => { const c = mk(320, 160), g = cx(c), D = PROP.dummy; for (let r = 0; r < 4; r++) for (let i = 0; i < 10; i++) { const o = D[i === 9 ? 1 : i > 5 ? [0, 2, 2, 1][i - 5] : 0], dx = i === 9 ? 1 : i > 6 && i < 9 ? [0, 0, 3, -3][r] : 0; g.drawImage(o, i * 32 + 3 + dx, r * 40 + 5); } if (M.tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = M.tint; g.fillRect(0, 0, 320, 160); g.globalCompositeOperation = 'source-over'; } const sil = mk(320, 160), sg = cx(sil); sg.drawImage(c, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillRect(0, 0, 320, 160); return { c, sil, n: 10, w: 32, h: 40, colors: [] }; };
const monCache = {};
let monSheet = function (id) {
  if (monCache[id]) return monCache[id]; const M = MON[id], seq = []; for (const a of ['idle', 'walk', 'attack', 'hit']) for (let f = 0; f < MCOL[a][1]; f++) seq.push([a, f]);
  if (M.boss) { const c = mk(640, 128), s = mk(640, 128), g = cx(c), sg = cx(s); seq.forEach(([a, f], i) => { const p = new Px(64, 64); BOSS[M.body](p, BOSS_POSE(a, f), M.R, M.G); const k = p.canvas(); for (const [h, m] of [[g, 0], [sg, 1]]) { h.setTransform(1, 0, 0, 1, 0, 0); h.drawImage(k, i * 64, 0); h.setTransform(-1, 0, 0, 1, i * 64 + 64, 0); h.drawImage(k, 0, 64); } }); sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillRect(0, 0, 640, 128); return monCache[id] = { c, sil: s, n: 10, w: 64, h: 64, colors: [] }; }
  const F = [seq.map(([a, f]) => { const o = MPOSE[M.body](a, f), L = o.up ? o.L.map(l => [l[0], l[1], l[2] - o.up, l[3]]) : o.L; return composeKeys(L, MPARTS[M.body], M, 32, 32, o.q); })];
  return monCache[id] = keysToCanvas(F, 2, 32, 32, M.pal, 1);
};
/* ───────── 몬스터 앞·뒤 모습 ─────────
   행 순서는 인물과 같다: 앞, 뒤, 오른쪽, 왼쪽(반전). 앞모습은 왼쪽 절반을 그리고 접은 뒤 빛 방향에 맞춰 오른쪽을 한 단계 어둡게 */
const mir = (s, mid, keep) => A(s).map((r, i) => { const m = keep ? {} : { 1: '2', a: 'b' }, L = [...r], Rr = L.slice().reverse().map(c => m[c] || c); const o = L.concat(mid ? [mid[i] || L[L.length - 1]] : [], Rr); let k = 0; for (let j = o.length - 1; j >= 0 && k < 2; j--) if (o[j] !== '.') { o[j] = { 2: '3', b: 'c', 3: '4' }[o[j]] || o[j]; k++; } return o.join(''); });
const wipe = (a, m) => a.map(r => [...r].map(c => m[c] || c).join('')), P1 = MPARTS;
/* 원래 정면에 가까운 몸은 얼굴 자리만 옮긴다 */
P1.slime.none = wipe(P1.slime.b, { x: '2', i: '2', r: '2' }); P1.slime.none[3] = '...21i1222222233....'; P1.slime.ff = ['xx....xx', 'xi....xi', 'xx....xx', '...rr...'];
P1.bat.none = wipe(P1.bat.b, { x: '2', r: '3', i: '3' }); P1.bat.side = A(`
.....2..2..
....23..32.
...232.232.
..222222222
.2222222222
.2222222x22
.222222xi23
.2222222222
..222222rrr
..33222irri
...3322222.
....33333..
.....33....`);
P1.mush.bodyN = wipe(P1.mush.body, { x: 'b', i: 'b', r: 'b' }); P1.mush.bodyS = A(`
..aabbbbbbbc..
.aaabbbbbbbcc.
.aabbbxxbbxxc.
.aabbbxibbxic.
.aabbbrbbbbrc.
.aabbbbbccbcc.
..abbbbbbbcc..
..aabbbbbccc..`);
P1.ghost.none = wipe(P1.ghost.b, { x: '1' }); P1.ghost.none[2] = '..111i11111222.....'; P1.ghost.face = ['xx....xx', 'xi....xi', 'xx....xx', '........', '...xx...', '...xx...'];
P1.imp.hN = wipe(P1.imp.h, { y: '2', x: '2', i: '2' }); P1.imp.hS = A(`
..a......a...
..ab.....ab..
...ab2222ab..
...2221222...
..222122222..
..222222yx2y.
..222222yx2y.
...2222222i..
....222233...`);
P1.plant.hF = mir(`
....3333
..332222
.3322112
.3221222
332xx222
322xi222
32222222
.3iririr
.3rrrrrr
.32rrrrr
.332irir
...33222
.....333`); P1.plant.hC = mir(`
....3333
..332222
.3322112
.3221222
332xx222
322xi222
32222222
.32i2i2i
.33i3i3i
..332222
....3333`); P1.plant.hN = mir(`
....3333
..332222
.3322112
.3221222
33222222
32222222
32222222
.3222222
.3322222
..332222
....3333`);
P1.skel.hF = mir(`
..1111
.11111
.1i111
111111
11xxx1
11xrx1
.11111
..111x
..1i1i
...2.2`, null, 1); P1.skel.hN = mir(`
..1111
.11111
.1i111
111111
111111
111111
.11112
..1112
...222`, null, 1); P1.skel.tN = ['..1112..', '.1.12.2.', '.11122..', '.1.12.2.', '..1122..', '...12...', '..1122..', '.112122.'];
P1.goblin.hF = mir(`
....3333
...33222
3..32211
33332211
.3322222
..32xx22
..32yx22
...22222
...32222
....2iri
.....333`); P1.goblin.hN = mir(`
....3333
...33222
3..32211
33332211
.3322222
..322222
..322222
...22222
...33222
....3333`);
P1.boar.hF = mir(`
.....4.4
....4333
.3.33333
333.3322
.3332222
.4322222
.32xx222
.32xi222
.3222222
.i322333
.ii33rr3
..i34rx3
...43rr3
....4444`); P1.boar.bF = mir(`
...33333
.3332222
33222222
33222222
33222222
.3322222
..444444`); P1.boar.bN = mir(`
....4.4.
...43333
.3333332
33332222
33222222
33222222
33222222
33222222
.3322222
.4332222
..433333
...44444`);
P1.wolf.hF = mir(`
..2.....
.232....
.2332...
.2332222
.2222221
.2222211
22xx2211
22xi2211
.2222111
..221111
...211xx
...2111x
....1rrr
.....111`, null, 1); P1.wolf.hN = mir(`
..2.....
.232....
.2222...
.2222222
.2222222
.2222222
.2222222
..222222
...22222`, null, 1); P1.wolf.bF = mir(`
.222221
2222211
2222211
2222211
.222211
..22221`, null, 1); P1.wolf.bN = mir(`
...2222
..22222
.222221
.222222
2222222
2222222
2222223
.222233`, null, 1); P1.wolf.tN = ['.444.', '42234', '42234', '42234', '42234', '41134', '.414.']; P1.wolf.tN2 = ['.444..', '42234.', '422334', '.42234', '..4234', '..4114', '...44.']; P1.wolf.leg = ['222', '223', '223', '22.', '122'];
P1.beetle.shF = mir(`
....2222
..222112
.2221122
22211222
22222222
22222222
.3333333
..444444`, '33333334'); P1.beetle.shN = mir(`
....2222
..222112
.2221122
22211222
22112222
22122222
22222222
22222222
.2222222
.3333333
..444444`, '33333333334'); P1.beetle.hF = mir(`
..bb
.bbb
bxxb
bxib
bbbb
.ccc`); P1.beetle.hnF = ['a.....a', 'ab...ab', 'aab.abb', '.aabab.', '..abb..', '..abb..', '...b...']; P1.beetle.hnN = ['a.....a', 'ab...ab', '.ab.ab.', '..aab..'];
P1.spider.aF = mir(`
...2222
.222112
2221122
2222222
2222222
.222222
..33333`); P1.spider.hF = mir(`
.bbb
bbxb
bxib
bbbb
.cbb
.i.c`); P1.spider.aN = mir(`
...2222
.222112
2221122
222222r
22222rr
22222rr
222222r
2222222
.222222
..33333`); P1.spider.hN = ['.bbbb.', 'bbbbbc'];
/* 앞(d=1)과 뒤(d=-1) 자세 */
const MPOSE_FB = {
  slime(a, f, d) { const o = MPOSE.slime(a, f), x = 6, L = [['none', x, 17 + (a === 'attack' && f === 1 ? d * 2 : 0), {}]]; if (d > 0) L.push(['ff', 12, 21 + (a === 'attack' && f === 1 ? 2 : 0), {}]); return { L, q: o.q, up: o.up }; },
  bat(a, f, d) { const o = MPOSE.bat(a, f), atk = a === 'attack' ? [-1, 3, 1][f] : 0; return { L: o.L.map(([n, x, y, q]) => [n === 'b' && d < 0 ? 'none' : n, x - atk + (a === 'attack' ? 0 : 0), y + (a === 'attack' ? atk * (d - 1) : 0), q]) }; },
  mush(a, f, d) { const o = MPOSE.mush(a, f); return { L: o.L.map(([n, x, y, q]) => [n === 'body' && d < 0 ? 'bodyN' : n, x, y, q]), q: o.q }; },
  ghost(a, f, d) { const y = 4 + (a === 'idle' ? f : a === 'walk' ? [0, 1, 2, 1][f] : 0) + (a === 'attack' ? [-2, 3, 1][f] * (d > 0 ? 1 : -0.6) | 0 : 0), t = f & 1 ? 't1' : 't0', r = a === 'attack' ? [3, 0, 0][f] : 0, L = [[t, 6, y + 12, {}], ['none', 7, y, {}], ['arm', 5, y + 9 - r, {}], ['arm', 21, y + 9 - r, { f: 1 }]]; if (d > 0) L.push(['face', 12, y + 4, {}]); return { L }; },
  imp(a, f, d) { const o = MPOSE.imp(a, f), L = o.L.filter(l => l[0] !== 'fire').map(([n, x, y, q]) => [n === 'h' && d < 0 ? 'hN' : n, x, y, q]); if (d < 0) { const w = L.filter(l => /wing/.test(l[0])), r = L.filter(l => !/wing/.test(l[0])); return { L: [...r, ...w.map(([n, x, y, q]) => [n, x + (q.f ? -2 : 2), y, q])] }; } if (a === 'attack' && f < 2) L.push(['fire', 14, L.find(l => l[0] === 'h')[2] + 9 + f, {}]); return { L }; },
  plant(a, f, d) { const y = 7 + (a === 'idle' ? f : 0) + (a === 'attack' ? [-2, 4, 1][f] : 0), s = a === 'walk' ? [0, 1, 0, -1][f] : 0; return { L: [['stem', 13, 19, {}], ['leaf', 6, 25, {}], [d < 0 ? 'hN' : a === 'attack' && f === 1 || a === 'walk' && f & 1 ? 'hC' : 'hF', 8 + s, y, {}]] }; },
  skel(a, f, d) { const w = a === 'walk' ? f : -1, b = w === 1 || w === 3 ? -1 : 0, br = a === 'idle' ? f : 0, at = a === 'attack' ? f : -1, y = 18 + b + br + (at === 1 ? d : 0), L = [], sx = d > 0 ? 20 : 2, sw = () => at === 0 ? ['sw', sx - 1, 6, d > 0 ? {} : { f: 1 }] : at > 0 ? ['sw', sx - (d > 0 ? 3 : -1), 21, d > 0 ? { v: 1 } : { v: 1, f: 1 }] : ['sw', sx, 14 + b + br, d > 0 ? {} : { f: 1 }]; if (d < 0) L.push(sw()); L.push(['leg', 11, 26 - (w === 0 ? 1 : 0), {}], ['legB', 17, 26 - (w === 2 ? 1 : 0), {}], ['arm', 8, y, {}], [d > 0 ? 't' : 'tN', 11, y, {}], ['arm', 20, y, { f: 1 }], [d > 0 ? 'hF' : 'hN', 10, y - 10, {}]); if (d > 0) L.push(sw()); return { L }; },
  goblin(a, f, d) { const w = a === 'walk' ? f : -1, b = w === 1 || w === 3 ? -1 : 0, br = a === 'idle' ? f : 0, at = a === 'attack' ? f : -1, y = 13 + b + br + (at === 1 ? d : 0), cx1 = d > 0 ? 21 : 4, cl = () => at > 0 ? ['club', cx1, y + 11, { v: 1 }] : ['club', cx1, y + (at === 0 ? -1 : 4), d > 0 ? {} : { f: 1 }], L = []; if (d < 0) L.push(cl()); L.push(['leg', 11, 28 - (w === 0 ? 1 : 0), {}], ['leg', 17, 28 - (w === 2 ? 1 : 0), {}], ['arm', 8, y + 10 - (at === 0 && d < 0 ? 3 : 0), {}], ['arm', 20, y + 10 - (at === 0 && d > 0 ? 3 : 0), { f: 1 }], ['t', 10, y + 9, {}], [d > 0 ? 'hF' : 'hN', 8, y, {}]); if (d > 0) L.push(cl()); return { L }; },
  boar(a, f, d) { const w = a === 'walk' ? f : a === 'attack' ? [0, 1, 3][f] : -1, y = 12 + (w === 1 || w === 3 ? -1 : 0) + (a === 'idle' ? f : 0), h = a === 'attack' ? [-2, 3, 1][f] : 0, l = w === 0 ? 1 : 0, r = w === 2 ? 1 : 0; return d > 0 ? { L: [['bF', 8, y - 2, {}], ['l1', 10, 26 - l, {}], ['l1', 18, 26 - r, {}], ['hF', 8, y + 1 + h, {}]] } : { L: [['l1', 10, 26 - l, {}], ['l1', 18, 26 - r, {}], ['bN', 8, y + 3 - (h > 0 ? 1 : 0), {}], ['tail', 15 + (f & 1), y + 8, {}]] }; },
  wolf(a, f, d) { const w = a === 'walk' ? f : a === 'attack' ? [0, 1, 3][f] : -1, y = 9 + (w === 1 || w === 3 ? -1 : 0) + (a === 'idle' ? f : 0), h = a === 'attack' ? [-2, 3, 1][f] : 0, l = w === 0 ? 1 : 0, r = w === 2 ? 1 : 0; return d > 0 ? { L: [['tN', 19 + (f & 1), y + 4, { v: 1 }], ['bF', 9, y + 11, {}], ['leg', 10, 25 - l, {}], ['leg', 19, 25 - r, {}], ['hF', 8, y + h, {}]] } : { L: [['hN', 8, y - (h > 0 ? 1 : 0), {}], ['leg', 10, 25 - l, {}], ['leg', 19, 25 - r, {}], ['bN', 9, y + 8, {}], [f & 1 ? 'tN2' : 'tN', 14, y + 9, {}]] }; },
  beetle(a, f, d) { const k = a === 'walk' ? f & 1 : 0, y = 15 + (a === 'idle' ? f : a === 'walk' ? -(f & 1) : 0), h = a === 'attack' ? [-1, 3, 1][f] : 0, legs = [[k ? 'leg' : 'legB', 6, 22 + k, {}], [k ? 'legB' : 'leg', 6, 26, {}], [k ? 'legB' : 'leg', 23, 22 + (1 - k), { f: 1 }], [k ? 'leg' : 'legB', 23, 26, { f: 1 }]]; return d > 0 ? { L: [...legs, ['shF', 7, y, {}], ['hF', 12, y + 7 + h, {}], ['hnF', 12, y + 1 + h, {}]] } : { L: [['hnN', 12, y - 3 - (h > 0 ? 1 : 0), {}], ...legs, ['shN', 7, y, {}]] }; },
  spider(a, f, d) { const k = a === 'walk' ? f & 1 : a === 'attack' && f === 1 ? 1 : 0, y = 13 + (a === 'idle' ? f : 0), h = a === 'attack' ? [-1, 3, 1][f] : 0, l = 'l' + k, m = 'l' + (1 - k), legs = [[l, 3, 22, {}], [m, 6, 25, {}], [l, 19, 25, { f: 1 }], [m, 22, 22, { f: 1 }]]; return d > 0 ? { L: [['aF', 9, y, {}], ...legs, ['hF', 12, y + 7 + h, {}]] } : { L: [['hN', 13, y + 1 - (h > 0 ? 2 : 0), {}], ...legs, ['aN', 9, y + 2, {}]] }; }
};
{ const o = MPOSE.bat; MPOSE.bat = (a, f) => { const r = o(a, f), b = r.L[2], w = r.L[0][0]; return { L: [[w, b[1] + 6, r.L[1][2], { f: 1 }], ['side', b[1] + 1, b[2], {}], [w, b[1] - 6, r.L[0][2], {}]] }; }; const m = MPOSE.mush; MPOSE.mush = (a, f) => { const r = m(a, f); return { ...r, L: r.L.map(l => l[0] === 'body' ? ['bodyS', ...l.slice(1)] : l) }; }; const i = MPOSE.imp; MPOSE.imp = (a, f) => { const r = i(a, f); return { L: r.L.map(l => l[0] === 'h' ? ['hS', ...l.slice(1)] : l).filter((l, k) => k !== 1) }; }; MPOSE_FB.imp = ((fb) => (a, f, d) => { MPOSE.imp = i; const r = fb(a, f, d); MPOSE.imp = side; return r; })(MPOSE_FB.imp); const side = MPOSE.imp; MPOSE_FB.bat = (fb => (a, f, d) => { const s = MPOSE.bat; MPOSE.bat = o; const r = fb(a, f, d); MPOSE.bat = s; return r; })(MPOSE_FB.bat); MPOSE_FB.mush = (fb => (a, f, d) => { const s = MPOSE.mush; MPOSE.mush = m; const r = fb(a, f, d); MPOSE.mush = s; return r; })(MPOSE_FB.mush); }
/* 보스 앞·뒤: v = 1 앞, -1 뒤, 0 옆 */
const BOSS_FB = {
  golem(p, q, R, G, v) { const { b, s, arm } = q, a1 = v > 0 ? arm : -Math.max(0, -arm); const foot = (x, k) => rock(p, x, 55 - Math.max(0, k), 7, 7, R, x); foot(23, s); foot(41, -s); const armL = (x, k, sd) => { rock(p, x, 34 + b + k * 0.6, 7, 8, R, sd); rock(p, x + (x < 32 ? -1 : 1), 46 + b + k, 7, 7, R, sd + 1); }; if (v < 0) { armL(12, a1 + s, 7); armL(52, a1 - s, 9); } rock(p, 32, 36 + b, 17, 14, R, 5); if (v > 0) { armL(12, a1 + s, 7); armL(52, a1 - s, 9); } rock(p, 32, 17 + b, 11, 9, R, 6);
    for (let i = 0; i < (v > 0 ? 26 : 60); i++) { const X = 15 + hash(i, 3, 8) * 34 | 0, Y = 9 + b + hash(i, 4, 8) * (v > 0 ? 18 : 30) | 0; if (p.a(X, Y)) { p.rect(X, Y, 3, 1, (R === RAMP.stone ? RAMP.leaf : G)[4]); p.rect(X, Y + 1, 2, 1, (R === RAMP.stone ? RAMP.leaf : G)[2]); } } 
    if (v > 0) { for (const e of [24, 36]) { p.rect(e, 16 + b, 4, 3, BLACK); p.rect(e + (e < 30 ? 1 : 0), 16 + b, 3, 2, G[4]); p.set(e + 1, 16 + b, G[5]); } p.rect(23, 13 + b, 18, 2, R[1]); for (const [i, j] of [[27, 33], [28, 34], [29, 35], [30, 36], [31, 35], [32, 34], [33, 35], [34, 36], [35, 37], [31, 38], [30, 40], [32, 31], [33, 30]]) { p.set(i, j + b, G[4]); p.set(i, j + 1 + b, G[2]); } } else { for (let i = 0; i < 9; i++) p.rect(31 + (i % 2), 26 + i * 2 + b, 2, 1, R[1]); p.rect(22, 30 + b, 7, 1, R[1]); p.rect(36, 34 + b, 8, 1, R[1]); }
    p.outline(R[0], R[0]); }
};
{ const ent = BOSS.ent; BOSS_FB.ent = (p, q, R, G, v) => { if (v > 0) return ent(p, { ...q, x: 0 }, R, G); const W = RAMP.wood; ent(p, { ...q, x: 0, arm: Math.min(0, q.arm) }, R, G); const b = q.b; for (let y = 31; y < 52; y++) for (let k = -10; k <= 10; k++) { const n = hash(k + 40 >> 1, y >> 3, 19), g1 = hash((k + 40) >> 1, 1, 19); p.set(32 + k, y + b, W[k < -6 ? 4 : n > 0.8 ? 1 : g1 > 0.6 ? 2 : k > 6 ? 1 : 3]); } for (let y = 38; y < 46; y++) for (let x = 28; x < 36; x++) if (Math.hypot(x - 31.5, (y - 41.5) * 0.9) < 3.6) p.set(x, y + b, W[Math.hypot(x - 31.5, (y - 41.5) * 0.9) < 2 ? 0 : 1]); crown(p, [[24, 27 + b, 7], [40, 27 + b, 7], [32, 28 + b, 7]], R, 9); }; BOSS.ent = (p, q, R, G) => { const t = new Px(64, 64); ent(t, q, R, G); const W = RAMP.wood, b = q.b, x0 = q.x; ent(p, q, R, G); for (let y = 32; y < 51; y++) for (let k = -10; k <= 11; k++) { const g1 = hash((k + 40) >> 1, 1, 9), n = hash(k + 40 >> 1, y >> 3, 9); p.set(32 + x0 + k, y + b, W[k < -6 ? 4 : n > 0.78 ? 1 : g1 > 0.6 ? 2 : 3]); } const e = 33 + x0; for (const i of [e, e + 8]) { p.rect(i, 35 + b, 4, 5, W[0]); p.rect(i + 1, 36 + b, 3, 3, G[3]); p.rect(i + 2, 36 + b, 2, 2, G[5]); p.rect(i - 1, 33 + b, 5, 2, W[0]); } p.rect(e + 6, 40 + b, 5, 3, W[4]); p.rect(e + 6, 42 + b, 5, 1, W[1]); for (let i = 0; i < 11; i++) { p.rect(e + i, 46 + b, 1, 3, W[0]); if (i % 4 === 1) p.set(e + i, 46 + b, W[5]); } }; }
monSheet = function (id) {
  if (MON[id].prop) return monCache[id] || (monCache[id] = propSheet(MON[id]));
  if (monCache[id]) return monCache[id]; const M1 = MON[id], seq = []; for (const a of ['idle', 'walk', 'attack', 'hit']) for (let f = 0; f < MCOL[a][1]; f++) seq.push([a, f]);
  if (M1.boss) { const c = mk(640, 256), s = mk(640, 256), g1 = cx(c), sg1 = cx(s); seq.forEach(([a, f], i) => { for (const [row, v] of [[0, 1], [1, -1], [2, 0]]) { const p = new Px(64, 64), q = BOSS_POSE(a, f); if (v) BOSS_FB[M1.body](p, q, M1.R, M1.G, v); else BOSS[M1.body](p, q, M1.R, M1.G); const k = p.canvas(); for (const h of [g1, sg1]) { h.setTransform(1, 0, 0, 1, 0, 0); h.drawImage(k, i * 64, row * 64); if (row === 2) { h.setTransform(-1, 0, 0, 1, i * 64 + 64, 0); h.drawImage(k, 0, 192); } } } }); sg1.setTransform(1, 0, 0, 1, 0, 0); sg1.globalCompositeOperation = 'source-in'; sg1.fillRect(0, 0, 640, 256); return monCache[id] = { c, sil: s, n: 10, w: 64, h: 64, colors: [] }; }
  const mkF = fn => seq.map(([a, f]) => { const o = fn(a, f), L = o.up ? o.L.map(l => [l[0], l[1], l[2] - o.up, l[3]]) : o.L; return composeKeys(L, MPARTS[M1.body], M1, 32, 32, o.q); }), B3 = M1.body; return monCache[id] = keysToCanvas([mkF((a, f) => MPOSE_FB[B3](a, f, 1)), mkF((a, f) => MPOSE_FB[B3](a, f, -1)), mkF(MPOSE[B3])], 4, 32, 32, M1.pal, 3);
};
/* ───────── 비룡 ─────────
   부위마다 뼈대(굵기가 변하는 곡선)를 두고 겹친 차례대로 그린다. 겹치는 곳에는 어두운 선을 먼저 깔아 앞뒤가 갈린다.
   날개는 어깨 → 팔꿈치 → 손목, 손목에서 뻗은 손가락뼈 셋, 그 사이의 막으로 되어 있다 */
{
  const mixP = (L, t) => { const n = L.length - 1, k = Math.min(n - 1, Math.max(0, t * n | 0)), u = t * n - k, a = L[Math.max(0, k - 1)], b = L[k], c = L[k + 1], d = L[Math.min(n, k + 2)]; return [0, 1, 2].map(i => 0.5 * (2 * b[i] + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u * u * u)); };
  /* 한 부위: px = Map(자리 → 색). 이미 그려진 것과 맞닿는 바깥쪽에 선을 긋고 칠한다 */
  const lay = (p, m, line) => { if (line) for (const k of m.keys()) { const x = k % 64, y = k / 64 | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (!m.has(Y * 64 + X) && p.a(X, Y)) p.set(X, Y, line); } } for (const [k, c] of m) p.set(k % 64, k / 64 | 0, c); };
  /* 곡선 L = [x, y, 굵기]. belly: 배 비늘이 있는 쪽 [x, y], R: 밝기 여섯 단계 */
  const tube = (p, L, R, o = {}) => { const S = [], N = 32; for (let i = 0; i <= N; i++) S.push(mixP(L, i / N)); const m = new Map(), far = o.far || 0, lo = k => Math.max(0, Math.floor(Math.min(...S.map(q => q[k] - q[2])))), hi = k => Math.min(63, Math.ceil(Math.max(...S.map(q => q[k] + q[2])))), x0 = lo(0), x1 = hi(0), y1 = hi(1); for (let y = lo(1); y <= y1; y++) for (let x = x0; x <= x1; x++) { let bd = 1, bi = -1; for (let i = 0; i <= N; i++) { const q = S[i], dx = x + .5 - q[0], dy = y + .5 - q[1], d = (dx * dx + dy * dy) / (q[2] * q[2]); if (d < bd) { bd = d; bi = i; } } if (bi < 0) continue; const q = S[bi], nx = (x + .5 - q[0]) / q[2], ny = (y + .5 - q[1]) / q[2], nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); let l = nx * -.5 + ny * -.62 + nz * .6, c;
    if (o.belly && nx * o.belly[0] + ny * o.belly[1] > (o.edge === undefined ? .25 : o.edge)) { const st = (bi / N * (o.plates || 8)) % 1; c = RAMP.straw[Math.max(1, (l > .35 ? 5 : l > -.15 ? 4 : 3) - (st < .3 ? 2 : 0) - far)]; }
    else { const sc = o.scale !== 0 && (x + (y >> 1) * 2) % 4 === 0 && y % 2 === 0 && l > -.1 && l < .8 ? 1 : 0; c = R[Math.max(1, Math.min(5, (l > .93 ? 5 : l > .66 ? 4 : l > .2 ? 3 : l > -.28 ? 2 : 1) - sc - far))]; } m.set(y * 64 + x, c); } lay(p, m, o.line === undefined ? R[0] : o.line); };
  const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); const u = x - a[0] - dx * t, v = y - a[1] - dy * t; return [Math.sqrt(u * u + v * v), t]; };
  const inside = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
  /* 날개. root: 어깨, el: 팔꿈치, wr: 손목, tips: 손가락 끝들(바깥부터), hip: 막이 몸에 닿는 곳 */
  const wing = (p, root, el, wr, tips, hip, R, G, far = 0) => { const E = [...tips, hip], P = [root, el, wr, tips[0]]; for (let i = 0; i < E.length - 1; i++) { const a = E[i], b = E[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, cx0 = mx + (wr[0] - mx) * .26, cy0 = my + (wr[1] - my) * .26; for (let k = 1; k <= 6; k++) { const t = k / 6, u = 1 - t; P.push([u * u * a[0] + 2 * u * t * cx0 + t * t * b[0], u * u * a[1] + 2 * u * t * cy0 + t * t * b[1]]); } }
    const bones = tips.map(t => [wr, t]), m = new Map(), A = [root, el, wr, ...tips, hip], ax = Math.max(0, Math.min(...A.map(q => q[0])) - 3 | 0), bx = Math.min(63, Math.max(...A.map(q => q[0])) + 3), ay = Math.max(0, Math.min(...A.map(q => q[1])) - 3 | 0), by = Math.min(63, Math.max(...A.map(q => q[1])) + 3); for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) { const X = x + .5, Y = y + .5; let c = null; if (inside(P, X, Y)) { let d = 99, side = 0; for (const [a, b] of [...bones, [wr, hip]]) { const q = seg(X, Y, a, b); if (q[0] < d) { d = q[0]; side = (b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0]); } } const e = Math.hypot(X - wr[0], Y - wr[1]); c = G[Math.max(0, (d > 3.6 ? 2 : side > 0 === wr[0] < 32 ? 3 : 2) - (e > 22 ? 1 : 0) - far)]; }
      for (const [a, b] of bones) { const [d, t] = seg(X, Y, a, b); if (d < 1.15 - t * .55) c = G[Math.max(1, 4 - far * 2)]; } const arm = Math.min(seg(X, Y, root, el)[0] - .9, seg(X, Y, el, wr)[0] - .2); if (arm < 1.5) c = R[Math.max(1, (seg(X, Y - 1, el, wr)[0] < 1.3 || seg(X - 1, Y - 1, root, el)[0] < 1.6 ? 3 : 4) - far)]; if (c) m.set(y * 64 + x, c); }
    lay(p, m, R[0]); const cl = RAMP.plas[4]; p.set(wr[0], wr[1] - 2, cl); p.set(wr[0] + (wr[0] < 32 ? 1 : -1), wr[1] - 3, cl); };
  const claws = (p, x, y, n = 3, d = 1) => { for (let i = 0; i < n; i++) { p.set(x + i * 3 * d, y, RAMP.plas[4]); p.set(x + i * 3 * d, y + 1, RAMP.plas[3]); } };
  const spikes = (p, L, R, n, side) => { for (let i = 0; i < n; i++) { const q = mixP(L, i / (n - 1)), r = mixP(L, Math.min(1, i / (n - 1) + .02)), dx = r[0] - q[0], dy = r[1] - q[1], h = Math.hypot(dx, dy) || 1, nx = -dy / h * side, ny = dx / h * side; for (let k = 0; k < 3; k++) p.set(q[0] + nx * (q[2] + k - .5), q[1] + ny * (q[2] + k - .5), RAMP.straw[k ? 5 : 3]); } };
  const horn = (p, L) => { const S = []; for (let i = 0; i <= 16; i++) S.push(mixP(L, i / 16)); const m = new Map(); S.forEach((q, i) => { for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (Math.hypot(x, y) <= q[2]) m.set((q[1] + y | 0) * 64 + (q[0] + x | 0), RAMP.straw[i % 5 === 4 ? 2 : x + y < 0 ? 5 : 3]); }); lay(p, m, RAMP.straw[0]); };

  BOSS.dragon = (p, q, R, G) => { const { b, s, arm } = q, x = Math.round(q.x * .4), up = (q.b & 1) * 5, bite = Math.max(0, arm), X = a => a + x, hx = X(47) + (bite > 0 ? 1 : 0), hy = 15 + b + (bite > 0 ? 4 : 0);
    wing(p, [X(33), 34 + b], [X(33), 22 + b + up * .4], [X(38), 8 + up], [[X(24), 2 + up * 1.6], [X(21), 15 + up], [X(23), 26 + up * .5]], [X(28), 38 + b], R, G, 1);
    tube(p, [[X(20), 48 + b * .5, 7], [X(11), 54, 4.6], [X(5), 53 - s * .4, 3], [X(3), 46 - s * .6, 1.6], [X(5), 41 - s * .6, .8]], R); { const tx = X(5), ty = 40 - s * .6; for (const [i, j] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [0, 1]]) p.set(tx + i, ty + j, G[i < 0 ? 4 : 2]); }
    tube(p, [[X(34) - s, 48 + b * .5, 4.6], [X(36) - s, 54, 3.4], [X(38) - s, 59, 2.8]], R, { far: 1 }); claws(p, X(38) - s, 60);
    const back = [[X(19), 47 + b * .5, 10.5], [X(27), 44 + b * .6, 10.5], [X(34), 40 + b, 9]]; tube(p, back, R, { belly: [.35, .95], edge: .55, plates: 7 });
    const neck = [[X(33), 40 + b, 9], [X(41), 34 + b, 7], [X(41), 25 + b, 5.4], [hx - 3, hy + 2, 5]]; tube(p, neck, R, { belly: [.95, .3], edge: .3, plates: 11, line: R[1] }); spikes(p, [[X(28), 36 + b, 1], ...neck.slice(1)], R, 7, -1);
    tube(p, [[X(20), 47 + b * .5, 8], [X(22) + s * .5, 54, 5], [X(23) + s, 59, 3.4]], R, { line: R[1] }); claws(p, X(22) + s, 60);
    /* 머리 */ horn(p, [[hx - 2, hy - 5, 1.6], [hx - 8, hy - 8, 1.3], [hx - 13, hy - 13, .6]]); if (bite > 0) { tube(p, [[hx - 1, hy + 6, 3.4], [hx + 5, hy + 10.5, 2.4], [hx + 9.5, hy + 12, 1.6]], R, { scale: 0 }); for (let i = 0; i < 9; i++) p.rect(hx + 1 + i, hy + 4, 1, 3 + (i >> 1), RAMP.red[i > 4 ? 3 : 1]); } else tube(p, [[hx - 1, hy + 5, 3.4], [hx + 5, hy + 6.8, 2.3], [hx + 10, hy + 6.8, 1.5]], R, { scale: 0 });
    tube(p, [[hx - 1, hy - .5, 7], [hx + 4, hy + .5, 5.4], [hx + 8, hy + 2, 3.9], [hx + 11, hy + 2.6, 3.2]], R, { scale: 0 }); for (let i = 0; i < 4; i++) { p.set(hx + 3 + i * 3, hy + 6, RAMP.plas[4]); if (i & 1) p.set(hx + 3 + i * 3, hy + 7, RAMP.plas[4]); }
    p.rect(hx, hy - 4, 7, 2, R[1]); p.rect(hx, hy - 2, 6, 3, R[0]); p.rect(hx + 1, hy - 2, 4, 2, RAMP.straw[5]); p.rect(hx + 3, hy - 2, 1, 2, BLACK); p.set(hx + 12, hy + 1, R[0]); p.set(hx + 11, hy + 1, R[0]); horn(p, [[hx - 1, hy - 4, 1.8], [hx - 6, hy - 6, 1.5], [hx - 12, hy - 9, .7]]);
    wing(p, [X(29), 36 + b], [X(23), 24 + b + up * .5], [X(20), 9 + up * 1.2], [[X(3), 5 + up * 2.2], [X(1), 22 + up * 1.4], [X(7), 36 + up * .6]], [X(20), 43 + b], R, G); p.outline(R[0], R[0]); };

  BOSS_FB.dragon = (p, q, R, G, v) => { const { b, s, arm } = q, up = (q.b & 1) * 5, bite = Math.max(0, arm), wings = () => { for (const d of [-1, 1]) { const X = a => 32 + d * a; wing(p, [X(7), 35 + b], [X(14), 25 + b + up * .5], [X(18), 9 + up * 1.2], [[X(31), 5 + up * 2.2], [X(31), 22 + up * 1.4], [X(24), 35 + up * .6]], [X(9), 44 + b], R, G); } };
    const legs = () => { for (const d of [-1, 1]) { const k = d < 0 ? Math.max(0, s) : Math.max(0, -s); tube(p, [[32 + d * 11.5, 48 + b * .5, 5.8], [32 + d * 14, 54 - k * .5, 4.8], [32 + d * 14, 59 - k, 3.6]], R); claws(p, 32 + d * 14 - 3, 60 - k); } };
    if (v > 0) { wings(); tube(p, [[36, 52, 5], [46, 57, 3.6], [53, 55 - s * .4, 2.2], [56, 49 - s * .5, 1]], R); tube(p, [[32, 38 + b, 9.5], [32, 46 + b * .6, 11], [32, 53, 9]], R); legs();
      const hy = 20 + b + (bite > 0 ? 4 : 0); tube(p, [[32, 39 + b, 7.5], [32, 32 + b, 6.6], [32, hy + 4, 6]], R, { line: null }); { const m = new Map(); for (let y = 28 + b; y < 60; y++) { const w = y < 40 ? 3.6 + (y - 28 - b) * .24 : 6.5 - Math.max(0, y - 48) * .2; for (let x = -7; x <= 7; x++) if (Math.abs(x + .5) <= w) m.set((y | 0) * 64 + 32 + x, RAMP.straw[(y - b | 0) % 3 === 0 ? 2 : x < -2 ? 5 : x < 3 ? 4 : 3]); } lay(p, m, R[1]); }
      for (const d of [-1, 1]) horn(p, [[32 + d * 6, hy - 5, 1.9], [32 + d * 11, hy - 10, 1.5], [32 + d * 10, hy - 17, .7]]); for (const d of [-1, 1]) { const m = new Map(); for (let i = 0; i < 6; i++) for (let j = 0; j < 4 - (i >> 1); j++) m.set((hy - 1 + j - (i >> 1)) * 64 + 32 + d * (8 + i) - (d < 0 ? 1 : 0), R[d < 0 ? 4 : 2]); lay(p, m, R[0]); }
      if (bite > 0) { tube(p, [[32, hy + 9, 5], [32, hy + 13, 4.2]], R, { scale: 0 }); p.rect(28, hy + 9, 8, 5, RAMP.red[1]); p.rect(30, hy + 11, 4, 3, RAMP.red[3]); } tube(p, [[32, hy - 1, 8.6], [32, hy + 3, 6.6], [32, hy + 8, 5]], R, { scale: 0 });
      for (const d of [-1, 1]) for (let i = 0; i < 7; i++) p.rect(32 + d * (1.5 + i) - (d < 0 ? 1 : 0), hy - 1 - (i >> 1), 1, 2, R[1]); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const x = 32 + d * (3 + i) - (d < 0 ? 1 : 0), y = hy + 1 - (i >> 1); p.set(x, y, i === 1 ? BLACK : RAMP.straw[5]); p.set(x, y + 1, i === 1 ? BLACK : RAMP.straw[i ? 5 : 4]); p.set(x, y + 2, R[0]); } p.rect(31, hy - 7, 2, 12, R[4]); p.rect(33, hy - 5, 1, 10, R[2]);
      for (const d of [-1, 1]) { p.set(32 + d * 2 - (d < 0 ? 1 : 0), hy + 8, R[0]); p.set(32 + d * 3 - (d < 0 ? 1 : 0), hy + 7, R[0]); } p.rect(27, hy + 11, 10, 1, R[0]); for (const i of [27, 29, 34, 36]) { p.set(i, hy + 11, RAMP.plas[4]); p.set(i, hy + 12, RAMP.plas[4]); } if (bite > 0) for (const i of [29, 34]) p.set(i, hy + 13, RAMP.plas[4]); }
    else { legs(); const hy = 15 + b - (bite > 0 ? 2 : 0); for (const d of [-1, 1]) horn(p, [[32 + d * 5, hy - 4, 1.9], [32 + d * 10, hy - 7, 1.5], [32 + d * 10, hy - 13, .7]]); tube(p, [[32, hy, 7.6], [32, hy + 3, 7]], R); const neck = [[32, hy + 5, 5], [32, 27 + b, 6], [32, 36 + b, 8]]; tube(p, neck, R, { line: R[1] }); tube(p, [[32, 38 + b, 9.5], [32, 46 + b * .6, 11], [32, 52, 8.5]], R, { line: R[1] }); wings(); tube(p, [[32, 44 + b * .6, 5.5], [33, 51, 4.8], [30 - s * .5, 57, 3.4], [22 - s, 60, 2.2], [15 - s, 57, 1]], R); for (let i = 0; i < 11; i++) { const y = hy - 4 + i * 4; if (y > 53) break; p.rect(31, y, 2, 1, RAMP.straw[5]); p.rect(31, y + 1, 2, 2, RAMP.straw[3]); } }
    p.outline(R[0], R[0]); };
}
/* ── 나무 ── */
function crown(p, blobs, R, seed) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const b of blobs) { x0 = Math.min(x0, b[0] - b[2]); x1 = Math.max(x1, b[0] + b[2]); y0 = Math.min(y0, b[1] - b[2]); y1 = Math.max(y1, b[1] + b[2]); }
  blobs.sort((a, b) => a[1] - b[1]);
  blobs.forEach((b, n) => {
    const [bx, by, r] = b;
    for (let y = Math.floor(by - r - 2); y <= by + r + 2; y++) for (let x = Math.floor(bx - r - 2); x <= bx + r + 2; x++) {
      const dx = x - bx, dy = (y - by) * 1.12, dist = Math.sqrt(dx * dx + dy * dy), cy = y >> 1, cx2 = (x + (cy & 1)) >> 1; // 2×2 잎 뭉치
      const j = hash(cx2, cy, seed + n * 7);
      if (dist > r - 0.6 + (j - 0.5) * 3) continue;
      const g = 0.35 - 0.7 * ((x - x0) / (x1 - x0) * 0.45 + (y - y0) / (y1 - y0) * 0.75);
      const l = -(dx * 0.5 + dy * 0.85) / r + g + (j - 0.5) * 0.75;
      p.set(x, y, R[l > 0.98 ? 5 : l > 0.5 ? 4 : l > -0.05 ? 3 : l > -0.62 ? 2 : 1]);
    }
  });
}
function makeTree(kind, seed) {
  const R = RAMP[kind], W = RAMP.wood;
  if (kind === 'pine') {
    const p = new Px(38, 66);
    for (let y = 52; y < 64; y++) for (let x = 16; x < 22; x++) p.set(x, y, W[x < 18 ? 3 : x < 20 ? 2 : 1]);
    for (let t = 3; t >= 0; t--) { // 아래 단부터 겹쳐 올린다
      const top = 3 + t * 11, ht = 21, hw = 8 + t * 2.9;
      for (let j = 0; j < ht; j++) { const w = (j + 1) / ht * hw; for (let x = -Math.ceil(w) - 1; x <= w + 1; x++) {
        const y = top + j, q = hash(x >> 1, (y + (x >> 2)) >> 1, seed + t), sag = Math.abs(x) * 0.18;
        if (Math.abs(x) > w + (q - 0.6) * 2.4) continue;
        const l = -x / hw * 0.75 - (j / ht - 0.45) * 1.25 + (q - 0.5) * 0.7 + (t === 0 ? 0.15 : 0);
        p.set(19 + x, y + sag, R[l > 0.85 ? 5 : l > 0.42 ? 4 : l > -0.05 ? 3 : l > -0.5 ? 2 : 1]);
      } }
    }
    return p.outline(R[0], R[1]).canvas();
  }
  const p = new Px(54, 66), h = n => hash(n, seed, 91), c = 27;
  for (let y = 40; y < 64; y++) { // 줄기와 뿌리
    const f = y > 58 ? (y - 58) * 0.9 : 0, w = 4 + f + (y < 46 ? 1 : 0);
    for (let x = -Math.ceil(w); x <= w; x++) if (Math.abs(x) <= w) { const q = hash(x, y >> 2, seed); p.set(c + x, y, W[y < 47 ? 0 : x < -w * 0.35 ? (q > 0.5 ? 4 : 3) : x < w * 0.4 ? (q > 0.7 ? 1 : 2) : 1]); }
  }
  const B = [[c - 1, 14, 11], [c - 11, 20, 10], [c + 10, 19, 10.5], [c - 15, 30, 9], [c + 15, 30, 9], [c, 25, 12], [c - 8, 35, 9.5], [c + 8, 36, 9.5], [c, 39, 8]];
  crown(p, B.map((b, i) => [b[0] + (h(i) - 0.5) * 5, b[1] + (h(i + 20) - 0.5) * 4, b[2] + (h(i + 40) - 0.5) * 2]), R, seed);
  if (kind === 'leaf' && seed % 3 === 1) for (let i = 0; i < 9; i++) { const x = 10 + h(i + 60) * 34 | 0, y = 14 + h(i + 80) * 26 | 0; if (p.a(x, y)) { p.rect(x, y, 2, 2, RAMP.red[3]); p.set(x, y, RAMP.red[5]); p.set(x + 1, y + 1, RAMP.red[1]); } }
  return p.outline(R[0], R[1]).canvas();
}
function makeBush(seed, R = RAMP.leaf) {
  const p = new Px(26, 20), h = n => hash(n, seed, 33);
  crown(p, [[8, 10, 6], [17, 9, 6.5], [12, 7, 5.5], [13, 13, 5]].map((b, i) => [b[0] + h(i) * 2 - 1, b[1] + h(i + 9), b[2]]), R, seed);
  if (seed % 2) for (let i = 0; i < 6; i++) { const x = 5 + h(i + 30) * 16 | 0, y = 5 + h(i + 50) * 10 | 0; if (p.a(x, y)) { p.set(x, y, RAMP.pink[4]); p.set(x + 1, y, RAMP.pink[3]); } }
  return p.outline(R[0], R[1]).canvas();
}

/* ── 집 부품 ── */
const GLASS = [[43, 66, 104], [74, 112, 146], [150, 196, 204]], LITW = [[244, 150, 74], [255, 196, 104], [255, 228, 150]];
function windowAt(p, g, x, y, w, h, o = {}) { // g: 밤에 켜지는 창문 빛
  const W = RAMP.wood;
  p.rect(x - 1, y - 1, w + 2, h + 2, W[1]); p.rect(x - 1, y - 1, w + 2, 1, W[4]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const round = o.round && (Math.hypot(i - w / 2 + 0.5, j - h / 2 + 0.5) > w / 2); if (round) continue;
    const bar = i === (w >> 1) || j === (h >> 1);
    p.set(x + i, y + j, bar ? W[3] : (i + j) % 7 < 2 && j < h - 2 ? GLASS[2] : j < 2 ? GLASS[0] : GLASS[1]);
    if (!bar) g.set(x + i, y + j, LITW[j < h * 0.35 ? 1 : j < h * 0.75 ? 2 : 0]);
  }
  p.rect(x - 2, y + h, w + 4, 2, W[4]); p.rect(x - 2, y + h + 1, w + 4, 1, W[2]);
  if (o.shutter) for (const s of [x - 6, x + w + 2]) { const S = o.shutter; p.rect(s, y - 1, 4, h + 2, S[2]); for (let j = 1; j < h; j += 3) p.rect(s + 1, y + j, 2, 1, S[3]); p.rect(s, y - 1, 1, h + 2, S[4]); p.rect(s + 3, y - 1, 1, h + 2, S[1]); }
  if (o.box) { p.rect(x - 2, y + h + 2, w + 4, 3, W[2]); p.rect(x - 2, y + h + 2, w + 4, 1, W[3]); for (let i = -2; i < w + 2; i++) { const q = hash(i, x, 5); p.set(x + i, y + h + 1, RAMP.leaf[q > 0.5 ? 4 : 2]); p.set(x + i, y + h, q > 0.72 ? RAMP.pink[4] : q > 0.5 ? RAMP.red[4] : q > 0.25 ? RAMP.leaf[3] : RAMP.leaf[2]); } }
}
function doorAt(p, g, x, y, w, h, R) {
  const W = RAMP.wood, S = RAMP.stone;
  for (let j = -2; j < h; j++) for (let i = -2; i < w + 2; i++) { const arch = j < 4 && Math.hypot(i - w / 2 + 0.5, (j - 5) * 1.1) > w / 2 + 2; if (!arch) p.set(x + i, y + j, S[(i < 0 || j < 0) ? 4 : 2]); }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (j < 4 && Math.hypot(i - w / 2 + 0.5, (j - 5) * 1.1) > w / 2) continue; const pl = i % 4; p.set(x + i, y + j, R[j < 3 ? 1 : pl === 3 ? 1 : pl === 0 ? 4 : hash(i >> 2, j >> 2, x) > 0.7 ? 2 : 3]); }
  p.rect(x, y + 7, w, 1, W[0]); p.rect(x, y + h - 6, w, 1, W[0]);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { p.set(x + w / 2 - 2 + i, y + 9 + j, GLASS[1]); g.set(x + w / 2 - 2 + i, y + 9 + j, LITW[1]); }
  p.set(x + w - 3, y + h - 9, RAMP.straw[5]); p.set(x + w - 3, y + h - 8, RAMP.straw[3]);
  p.rect(x - 3, y + h, w + 6, 2, S[5]); p.rect(x - 3, y + h + 2, w + 6, 1, S[2]);
}
function wall(p, x, y, w, h, seed, R = RAMP.plas) {
  const W = RAMP.wood, S = RAMP.stone;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = hash((i + ((j >> 1) & 1)) >> 1, j >> 1, seed); let t = j < 5 ? 1 : j < 7 ? 2 : i > w - 8 ? 2 : 3; if (q > 0.93) t--; else if (q < 0.05 && t === 3) t = 4; p.set(x + i, y + j, R[clampi(t, 0, 4)]); }
  for (let j = h - 8; j < h; j++) for (let i = 0; i < w; i++) { // 돌 기초
    const row = (j - h + 8) >> 2, u = i + row * 4 + (hash(row, i >> 4, seed) * 2 | 0), c = u % 8, v = (j - h + 8) % 4;
    p.set(x + i, y + j, S[c === 0 || v === 3 ? 0 : v === 0 && c < 6 ? 5 : hash(u >> 3, row, seed) > 0.55 ? 3 : 2]);
  }
  const beam = (bx, by, bw, bh) => { for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) p.set(bx + i, by + j, W[by + j < y + 5 ? 1 : (bw < bh ? i === 0 : j === 0) ? 4 : (bw < bh ? i === bw - 1 : j === bh - 1) ? 1 : hash(bx + i, (by + j) >> 1, seed) > 0.8 ? 2 : 3]); };
  beam(x, y, 4, h - 8); beam(x + w - 4, y, 4, h - 8); beam(x, y + h - 11, w, 3);
  return beam;
}
function shingle(R, u, v, seed, sw = 8, sh = 6) { // 기와 한 장 단위 명암
  const row = Math.floor(v / sh), off = (row & 1) * (sw >> 1) + (hash(row, 3, seed) * 2 | 0), c = Math.floor((u + off) / sw), a = ((u + off) % sw + sw) % sw, b = ((v % sh) + sh) % sh, q = hash(c, row, seed);
  if (b === sh - 1 || (b === sh - 2 && (a === 0 || a === sw - 1))) return 1;
  let t = q > 0.8 ? 4 : q < 0.22 ? 2 : 3;
  if (a === sw - 1) t = Math.max(1, t - 1); else if (b === 0) t--; else if (b === sh - 2) t++;
  if (a === 1 && b === sh - 3 && q > 0.5) t++;
  return clampi(t, 1, 5);
}
function chimney(p, x, y, h) { const S = RAMP.stone; for (let j = 0; j < h; j++) for (let i = 0; i < 10; i++) { const r = (j >> 2), u = (i + r * 3) % 6; p.set(x + i, y + j, S[u === 0 || j % 4 === 3 ? 1 : i > 6 ? 2 : j % 4 === 0 ? 4 : 3]); } p.rect(x - 1, y, 12, 3, S[4]); p.rect(x - 1, y, 12, 1, S[5]); p.rect(x - 1, y + 2, 12, 1, S[1]); p.rect(x + 2, y, 6, 1, S[0]); }

/* 처마집: 가로 용마루 */
function eaveHouse(o) {
  const { w, wh, rh, R, seed } = o, ov = 5, H = rh + wh + 14, p = new Px(w + ov * 2 + 2, H), g = new Px(p.w, H), x0 = ov + 1, y0 = 10, wy = y0 + rh;
  const beam = wall(p, x0, wy, w, wh, seed);
  if (!o.shop) { beam(x0 + (w >> 1) - 14, wy, 3, wh - 8); beam(x0 + (w >> 1) + 12, wy, 3, wh - 8); }
  for (let y = 0; y < rh + 2; y++) { const ins = Math.round((1 - y / rh) * 5); for (let x = ins; x < w + ov * 2 - ins; x++) { let t = shingle(R, x, y, seed); if (x > w + ov * 2 - ins - 12 - (y >> 3)) t--; if (y < 9 && t > 1 && hash(x >> 2, y >> 1, seed) > 0.45) t++; p.set(x + 1, y0 + y, R[clampi(t, 1, 5)]); } }
  for (let x = 4; x < w + ov * 2 - 4; x++) { const s = x % 7; p.rect(x + 1, y0 - 2, 1, 1, R[5]); p.rect(x + 1, y0 - 1, 1, 2, R[s === 0 ? 1 : 4]); p.rect(x + 1, y0 + 1, 1, 1, R[s === 0 ? 0 : 2]); }
  p.rect(1, wy + 1, w + ov * 2, 2, RAMP.wood[3]); p.rect(1, wy + 1, w + ov * 2, 1, RAMP.wood[4]); p.rect(1, wy + 3, w + ov * 2, 1, RAMP.wood[0]);
  if (o.chim) chimney(p, x0 + o.chim, 0, 22);
  o.detail(p, g, x0, wy, beam);
  p.outline(R[0], R[1]);
  return { c: p.canvas(), g: g.canvas(), w: p.w, h: H, smoke: o.chim ? [x0 + o.chim + 5, 0] : null };
}
/* 박공집: 삼각 지붕이 정면을 본다 */
function gableHouse(o) {
  const { w, wh, rd, R, seed } = o, k = 0.72, ov = 6, half = w / 2 + ov, rise = Math.round(half * k), H = 8 + rd + rise + wh + 6, p = new Px(w + ov * 2 + 2, H), g = new Px(p.w, H), cxp = p.w / 2, x0 = ov + 1, eave = 8 + rd + rise;
  for (let y = eave - rise; y < eave + 2; y++) for (let x = 0; x < w; x++) if (Math.abs(x0 + x + 0.5 - cxp) * k < y - (eave - rise)) p.set(x0 + x, y, RAMP.plas[hash(x >> 1, y >> 1, seed) > 0.92 ? 2 : 3]);
  const beam = wall(p, x0, eave - 4, w, wh + 4, seed);
  for (let y = 0; y < 5; y++) p.rect(x0, eave - 4 + y, w, 1, y === 2 ? RAMP.wood[4] : y === 4 ? RAMP.wood[1] : RAMP.wood[3]);
  for (let x = 0; x < p.w - 2; x++) { const dx = x + 1.5 - cxp, ad = Math.abs(dx), top = 8 + ad * k; for (let j = 0; j < rd + 6; j++) {
    const y = Math.floor(top + j); let c;
    if (j >= rd + 5) c = RAMP.wood[0]; else if (j >= rd + 1) c = RAMP.wood[j === rd + 1 ? 5 : dx < 0 ? 4 : 3]; // 박공널
    else { let t = shingle(R, j + 40, ad, seed + (dx < 0 ? 0 : 9), 8, 6); t += dx < 0 ? 0 : -1; if (ad < 3) t = ad < 1 ? 5 : 4; if (j === 0) t = 5; c = R[clampi(t, 1, 5)]; }
    p.set(x + 1, y, c);
  } for (let j = 0; j < 4; j++) { const y = Math.floor(top + rd + 6 + j); if (p.a(x + 1, y) && x + 1 > x0 && x + 1 < x0 + w - 1) p.set(x + 1, y, RAMP.plas[j < 2 ? 0 : 1]); } }
  if (o.chim) chimney(p, cxp + o.chim, 12, 30);
  o.detail(p, g, x0, eave, beam, cxp);
  p.outline(R[0], R[1]);
  return { c: p.canvas(), g: g.canvas(), w: p.w, h: H, smoke: o.chim ? [cxp + o.chim + 5, 12] : null };
}
/* 초가집: 둥근 이엉 */
function thatchHouse(o) {
  const { w, wh, rh, seed } = o, R = RAMP.straw, ov = 7, H = rh + wh + 14, p = new Px(w + ov * 2 + 2, H), g = new Px(p.w, H), x0 = ov + 1, y0 = 9, wy = y0 + rh - 4, W2 = w + ov * 2;
  const beam = wall(p, x0, wy, w, wh + 4, seed);
  const top = x => { const e = Math.min(x, W2 - 1 - x); return e < 22 ? Math.round(22 - Math.sqrt(Math.max(0, 22 * 22 - (22 - e) * (22 - e)))) : 0; };
  const bot = x => rh + Math.round(Math.sin(x * 0.9) * 0.8 + hash(x >> 1, 2, seed) * 3) - (Math.min(x, W2 - 1 - x) < 4 ? 3 : 0) - Math.max(0, Math.round(8 - Math.abs(x - o.brow) * 0.55));
  for (let x = 0; x < W2; x++) { const a = top(x), b = bot(x); for (let y = a; y < b; y++) {
    const st = hash(x, (y + (hash(x, 0, seed) * 9 | 0)) >> 3, seed), lay = (y + (hash(x >> 1, 7, seed) * 4 | 0)) % 13;
    let t = st > 0.72 ? 4 : st < 0.25 ? 2 : 3; if (lay === 0) t = 1; else if (lay === 1) t--; else if (lay > 10) t++;
    if (y - a < 3) t++; if (b - y < 3) t = b - y === 1 ? 1 : 2; if (x > W2 - 16) t--;
    const ms = vnoise(x / 9, y / 6, seed); if (ms > 0.7 && y < rh - 8) { p.set(x + 1, y0 + y, RAMP.leaf[clampi(t, 1, 4)]); continue; } // 이끼
    p.set(x + 1, y0 + y, R[clampi(t, 1, 5)]);
  } for (let j = 0; j < 5; j++) if (x + 1 > x0 + 1 && x + 1 < x0 + w - 1) p.set(x + 1, y0 + b + j, RAMP.plas[j < 3 ? 0 : 1]); }
  for (let x = 14; x < W2 - 14; x++) { const s = (x + 2) % 10; p.set(x + 1, y0 - 2, R[4]); p.set(x + 1, y0 - 1, R[s < 3 ? 1 : 3]); p.set(x + 1, y0, R[s < 3 ? 2 : 4]); p.set(x + 1, y0 + 1, R[1]); }
  if (o.chim) chimney(p, x0 + o.chim, 2, 20);
  o.detail(p, g, x0, wy, beam);
  p.outline(R[0], R[1]);
  return { c: p.canvas(), g: g.canvas(), w: p.w, h: H, smoke: o.chim ? [x0 + o.chim + 5, 2] : null };
}

/* ── 소품 ── */
const KEY = { K: RAMP.wood[0], W: RAMP.wood[1], w: RAMP.wood[2], o: RAMP.wood[3], O: RAMP.wood[4], L: RAMP.wood[5], S: RAMP.stone[0], s: RAMP.stone[1], g: RAMP.stone[2], G: RAMP.stone[3], H: RAMP.stone[5], y: RAMP.straw[5], Y: RAMP.straw[4], z: RAMP.straw[3], r: RAMP.red[2], R: RAMP.red[4], q: RAMP.red[3], b: RAMP.blue[1], B: RAMP.blue[3], c: RAMP.blue[4], v: RAMP.leaf[2], V: RAMP.leaf[4], n: RAMP.leaf[3], P: RAMP.pink[3], p: RAMP.pink[4], i: RAMP.plas[4], I: RAMP.plas[2] };
const art = rows => { const p = new Px(Math.max(...rows.map(r => r.length)), rows.length); p.art(0, 0, rows, KEY); return p.canvas(); };
const PROP = {
  lamp: art([
'....SS....','...SgGS...','..SgGGgS..','.SSSSSSSS.','.SyyyyYYS.','.SyiiyYYS.','.SyiiyYzS.','.SyyyyYzS.','.SyyyYYzS.','..SSSSSS..','...SGgS...','....Gs....','..SSGsSS..','.S..Gs..S.','....Gs....','....Gs....','....Gs....','....Gs....','....Gs....','....Gs....','....Gs....','....Gs....','....Gs....','....Gs....','....Gs....','....Gs....','....Gs....','....Gs....','....Gs....','...SGsS...','...GGss...','..SGgssS..','..GGggss..','.SSSSSSSS.']),
  fenceH: [0, 1, 2].map(v => { const p = new Px(16, 18), W = RAMP.wood; for (const y of [6 + (v === 1 ? 1 : 0), 11]) { p.rect(0, y, 16, 1, W[5]); p.rect(0, y + 1, 16, 1, W[4]); p.rect(0, y + 2, 16, 1, W[1]); } for (const x of [2, 10]) { const t = 2 + (v + x) % 3 % 2; p.rect(x, t, 4, 16 - t, W[3]); p.rect(x, t, 1, 16 - t, W[5]); p.rect(x + 3, t, 1, 16 - t, W[1]); p.rect(x, t, 4, 1, W[5]); p.rect(x, 16, 4, 1, W[0]); if (v === 2 && x === 2) p.rect(x + 1, 7, 2, 1, W[1]); } return p.canvas(); }),
  fenceV: (() => { const p = new Px(6, 24), W = RAMP.wood; p.rect(2, 0, 2, 20, W[3]); p.rect(2, 0, 1, 20, W[4]); p.rect(1, 6, 4, 16, W[3]); p.rect(1, 6, 1, 16, W[5]); p.rect(4, 6, 1, 16, W[1]); p.rect(1, 6, 4, 1, W[5]); p.rect(1, 22, 4, 1, W[0]); return p.canvas(); })(),
  barrel: art(['..KKKKKKKK..','.KLOOOOOowK.','KLOwOOOwoowK','KKwwwwwwwwKK','KGGgggggsssK','KLOoOOoowowK','KLOoOOoowowK','KLOoOOoowowK','KLOoOOoowowK','KGGgggggsssK','KLOoOOoowowK','KOOoOOoowwwK','.KoooooowwK.','..KKKKKKKK..']),
  crate: art(['KKKKKKKKKKKKKK','KRqRrnVRqnVRqK','KqrVnqRqVvqrqK','KLLLLLLLLLLLOK','KOoooooooooowK','KKKKKKKKKKKKKK','KLOOOOOOOOOOoK','KOwoooooooowwK','KKKKKKKKKKKKKK','KLOOOOOOOOOOoK','KOwoooooooowwK','KKKKKKKKKKKKKK']),
  crate2: art(['KKKKKKKKKKKKKK','KyYzyYzyYyYzzK','KYzyYyYzyYzYzK','KLLLLLLLLLLLOK','KOoooooooooowK','KKKKKKKKKKKKKK','KLOOOOOOOOOOoK','KOwoooooooowwK','KKKKKKKKKKKKKK','KLOOOOOOOOOOoK','KOwoooooooowwK','KKKKKKKKKKKKKK']),
  bench: art(['KKKKKKKKKKKKKKKKKKKKKK','KLLLLOLLLLLLOLLLLLLOoK','KOoooowoooooowooooowwK','KKKKKKKKKKKKKKKKKKKKKK','.KoK..............KoK.','KKKKKKKKKKKKKKKKKKKKKK','KLLLLLLOLLLLLLLOLLLOoK','KOooooowooooooowooowwK','KKKKKKKKKKKKKKKKKKKKKK','.KoK..............KwK.','.KoK..............KwK.','.KKK..............KKK.']),
  sign: art(['.KKKKKKKKKKKK.','KLLLLLLLLLLLOK','KOKKoKKKoKKKwK','KOoooooooooowK','KOKKKoKKoKKowK','KKKKKKKKKKKKKK','.....KOwK.....','.....KOwK.....','.....KOwK.....','.....KOwK.....','....KKKKKK....']),
  dummy: [0, 1, 2].map(v => { const p = new Px(26, 34); p.art(v === 1 ? 3 : v === 2 ? 0 : 2, 1, [
'.......KKKKKK.......','......KyYYYzzK......','.....KyYyYYzYzK.....','.....KYKYYKYzzK.....','.....KYKYYKYzzK.....','.....KyYYYYYzzK.....','......KYrrrrzK......','.KKK.KKKqqqKKKK.KKK.','KyYYKRRRRqqqrrrKYzzK','KYyYLOOOOOOOOOOoYYzK','KyYYKyYyYYzYYzzKYzzK','.KKK.KYYyYYYzzzK.KK.','.....KyYYKYYYzzK....','.....KYYKKKYzYzK....','.....KyYYKYYYzzK....','.....KooooooowwK....','.....KYyYYYzYzzK....','.....KyYYzYYzzzK....','......KKKyKYKKK.....','........KOwK........','........KOwK........','........KOwK........','........KOwK........','........KOwK........','.......KKOwKK.......','......KKKKKKKK......'], KEY); return p.canvas(); }),
  post: art(['.KKKK.','KLLOoK','KLOowK','KKKKKK','KLOowK','KLOowK','KLOowK','KLOowK','KLOowK','KLOowK','KKKKKK']),
  crops: ['cabbage', 'carrot', 'pumpkin'].map((_, v) => art([['...KKKK...','..KVVnvK..','.KVyVnnvK.','KVnVVnvnvK','KnVnnvnvvK','.KKKKKKKK.'], ['..V..V.V..','.VnV.nVn..','..nVVnV.V.','.V.nnv.Vn.','..KRqrKn..','...KKK....'], ['....vv....','..KKvKKK..','.KRRqRqrK.','KRRqRqqrrK','KRqqRqqrrK','.KKKKKKKK.']][v]))
};
function makeFountain() {
  const S = RAMP.stone, A = RAMP.water, W = 72, H = 66, C = 36, out = [];
  for (let f = 0; f < 4; f++) {
    const p = new Px(W, H), ell = (x, y, cy, rx, ry) => ((x - C + 0.5) / rx) ** 2 + ((y - cy + 0.5) / ry) ** 2;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const top = ell(x, y, 42, 34, 18), inn = ell(x, y, 42, 29, 14), front = y >= 42 && ell(x, y - 9, 42, 34, 18) <= 1 ;
      const an = Math.atan2((y - 42) * 1.9, x - C), sg = Math.floor((an + Math.PI) * 5 / Math.PI * 2 + 0.5), seam = Math.abs(((an + Math.PI) * 10 / Math.PI + 0.5) % 1) < 0.09;
      if (inn <= 1) { const back = ell(x, y - 6, 42, 29, 14) > 1; if (back) { p.set(x, y, S[seam ? 0 : x < C ? 1 : 2]); continue; } // 안쪽 벽
        const d = Math.sqrt(inn), rip = (Math.sqrt(((x - C) / 2) ** 2 + (y - 46) ** 2) * 1.0 - f * 0.9 * 1 + 40) % 3.6; let t = d > 0.88 ? 1 : 2; if (rip < 0.9 && hash(x >> 2, y, f) > 0.35) t = d < 0.5 ? 4 : 3; p.set(x, y, A[t]); }
      else if (top <= 1) p.set(x, y, S[seam ? 2 : top > 0.93 ? (y < 42 ? 4 : 6) : sg & 1 ? 5 : 4]);
      else if (front) { const v = y - 42 - Math.sqrt(Math.max(0, 1 - ((x - C + 0.5) / 34) ** 2)) * 18; p.set(x, y, S[seam ? 0 : v < 1 ? 3 : v > 7 ? 1 : x < C - 12 ? 4 : x > C + 14 ? 2 : 3]); }
    }
    // 기둥과 윗 대접
    for (let y = 18; y < 45; y++) for (let x = -4; x < 4; x++) p.set(C + x, y, S[x < -2 ? 5 : x < 1 ? 4 : x < 3 ? 2 : 1]);
    p.rect(C - 6, 42, 12, 3, S[4]); p.rect(C - 6, 44, 12, 1, S[1]);
    for (let y = 12; y < 27; y++) for (let x = C - 16; x < C + 16; x++) { const t = ell(x, y, 17, 15, 5), b = y >= 17 && ell(x, y, 17, 15, 9) <= 1; if (ell(x, y, 17, 12, 3.4) <= 1) p.set(x, y, A[(x + y * 3 + f * 2) % 5 === 0 ? 4 : 3]); else if (t <= 1) p.set(x, y, S[y < 17 ? 4 : 6]); else if (b) p.set(x, y, S[x < C - 5 ? 4 : x < C + 6 ? 3 : 1]); }
    for (let y = 3; y < 16; y++) { const w = y < 6 ? 1 : 2; for (let x = -w; x < w; x++) p.set(C + x, y, A[(y + f + x) % 4 === 0 ? 5 : 4]); } // 물기둥
    for (const [sx, dir] of [[-13, -1], [-5, -0.35], [5, 0.35], [13, 1]]) for (let j = 0; j < 25; j++) { const y = 20 + j, x = C + sx + dir * Math.sqrt(j) * 1.6; if (sx * sx < 40 && j < 2) continue; for (let w = 0; w < 2; w++) if ((j + f * 2 + w * 3) % 8 !== 0) p.set(x + w, y, A[(j + f * 2 + w) % 5 < 2 ? 5 : 4]); if (j === 24) for (let q = -3; q < 5; q++) if (hash(q, f, sx) > 0.35) p.set(x + q, y + (q & 1), A[5]); }
    p.outline(S[0], S[1]); out.push(p.canvas());
  }
  return out;
}

/* ───────── 오브젝트 목록 OBJ ─────────
   OBJ[이름] = { cat, name, make(): {c, frames?, g?}, solid:[가로, 세로], light:{y, r, k}, sh:그림자, tall } */
const OBJ = {}, objCache = {};
const obj = (id, cat, name, make, o = {}) => { OBJ[id] = lz({ id, cat, name, make, sh: 1, solid: null, ...o }, 'name'); };
function getObj(id) { if (objCache[id]) return objCache[id]; const d = OBJ[id]; if (!d) throw new Error('Unknown object: ' + id); let r = d.make(); if (r.getContext) r = { c: r }; if (r.frames) r.c = r.frames[0]; r.w = r.c.width; r.h = r.c.height; return objCache[id] = r; }
const px2 = (w, h, fn, line = RAMP.wood[0], lit) => { const p = new Px(w, h); fn(p); if (line) p.outline(line, lit); return p.canvas(); };
const anim = (n, w, h, fn, line, lit) => ({ frames: Array.from({ length: n }, (_, f) => px2(w, h, p => fn(p, f), line, lit)) });
/* 재질 도우미 */
function boxy(p, x, y, w, top, front, R, seed = 1, grain = 1) { for (let j = 0; j < top; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, R[j === 0 || i === 0 ? 5 : hash(i >> 2, j, seed) > 0.8 ? 3 : 4]); for (let j = 0; j < front; j++) for (let i = 0; i < w; i++) p.set(x + i, y + top + j, R[j === 0 ? 1 : i === 0 ? 4 : i === w - 1 ? 1 : grain && hash(i >> 2, j >> 1, seed) > 0.75 ? 2 : i > w * 0.72 ? 2 : 3]); }
function cyl(p, c, y, r, h, R, hole) { const ry = Math.max(2, r * 0.42); for (let j = -ry; j < h + ry; j++) for (let i = -r; i <= r; i++) { const e = Math.sqrt(Math.max(0, 1 - (i / (r + 0.4)) ** 2)) * ry; if (j < -e || j > h + e) continue; const top = j <= e, u = i / r; p.set(c + i, y + j, top ? (hole && (i / (r - 2)) ** 2 + (j / (ry - 1)) ** 2 < 1 ? R[0] : R[5]) : R[u < -0.75 ? 3 : u < -0.2 ? 5 : u < 0.35 ? 3 : u < 0.75 ? 2 : 1]); } }
const boulder = (w, h, R, seed, more) => px2(w, h, p => { rock(p, w / 2, h / 2 + 1, w / 2 - 2, h / 2 - 2, R, seed); if (w > 22) rock(p, w * 0.76, h * 0.72, w * 0.2, h * 0.22, R, seed + 5); if (more) more(p); }, R[0]);
const flameRows = [['..r...', '.rR...', '.rRr..', 'rRyRr.', 'rRyyRr', 'RyiyyR', '.RyyR.'], ['...r..', '..Rr..', '.rRRr.', '.RyRr.', 'rRyyRr', 'RyyiyR', '.RyyR.'], ['...r..', '...Rr.', '..rRr.', '.rRyR.', 'rRyyRr', 'RyiyRr', '.RyyR.'], ['..r...', '.rR.r.', '.rRRr.', 'rRyRr.', 'rRyyR.', 'RyyiyR', '.RyyR.']];
const FK = { r: RAMP.red[2], R: RAMP.red[4], y: RAMP.straw[5], i: RAMP.plas[4] };
const flame = (p, g, x, y, f) => { p.art(x, y, flameRows[f % 4], FK); g.art(x, y, flameRows[f % 4], FK); };
const litAnim = (w, h, fn, line = RAMP.wood[0]) => { const fr = [], gl = []; for (let f = 0; f < 4; f++) { const p = new Px(w, h), g = new Px(w, h); fn(p, g, f); if (line) p.outline(line); fr.push(p.canvas()); gl.push(g.canvas()); } return { frames: fr, glow: gl }; };

/* 자연 */
RAMP.autumn = ['#4a2038', '#7a3240', '#b4503f', '#dc7f45', '#f2b254', '#ffe07e'].map(hexRGB); RAMP.snow = ['#4a5a8c', '#7f98c4', '#a9c2dc', '#d0e2ee', '#eef7f8', '#ffffff', '#ffffff'].map(hexRGB); RAMP.sand = ['#7a5650', '#a87c5c', '#cda06a', '#e4c081', '#f2d99c', '#fdeebb', '#fff8d6'].map(hexRGB); RAMP.palm = ['#1d4048', '#2b6350', '#3f8a50', '#66ad50', '#9ccb58', '#dbe67e'].map(hexRGB); RAMP.violet = ['#2a1b50', '#4a3085', '#7450b4', '#a47bd6', '#d0aef0', '#f5e6ff'].map(hexRGB); RAMP.iron = ['#23233f', '#41435f', '#666b85', '#939aac', '#c3cad2', '#f2f6f4'].map(hexRGB);
for (let i = 1; i <= 4; i++) { obj('tree' + i, 'Nature', 'Leafy tree ' + i, () => makeTree('leaf', i), { solid: [12, 8], tall: 1 }); obj('tree_autumn' + i, 'Nature', 'Maple tree ' + i, () => makeTree('autumn', i + 20), { solid: [12, 8], tall: 1 }); }
for (let i = 1; i <= 3; i++) { obj('pine' + i, 'Nature', 'Pine tree ' + i, () => makeTree('pine', i + 4), { solid: [12, 8], tall: 1 }); obj('blossom' + i, 'Nature', 'Blossom tree ' + i, () => makeTree('pink', i + 7), { solid: [12, 8], tall: 1 }); obj('pine_snow' + i, 'Nature', 'Snowy pine ' + i, () => { const c = makeTree('pine', i + 4), g = cx(c), im = g.getImageData(0, 0, c.width, c.height), d = im.data; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const o = (y * c.width + x) * 4; if (d[o + 3] && d[o + 1] > d[o] + 12) { const l = d[o + 1], k = l > 145 ? 5 : l > 115 ? 4 : l > 90 && hash(x >> 1, y >> 1, i) > 0.45 ? 3 : -1; if (k > 0) { const v = RAMP.snow[k]; d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; } } } g.putImageData(im, 0, 0); return c; }, { solid: [12, 8], tall: 1 }); }
const bough = (p, x0, y0, a, len, w, d, R, seed) => { let x = x0, y = y0; for (let i = 0; i < len; i++) { x += Math.cos(a); y += Math.sin(a); a += (hash(i, seed, d) - 0.5) * 0.22; const q = w * (1 - i / len * 0.6); for (let k = -q; k <= q; k++) p.set(x + k, y, R[k < -q * 0.3 ? 4 : k < q * 0.4 ? 3 : 1]); if (d < 3 && (i === (len * 0.5 | 0) || i === len - 1)) for (const s of [-1, 1]) bough(p, x, y, a + s * (0.5 + hash(i, seed, s + 9) * 0.4), len * 0.62, q * 0.7, d + 1, R, seed + s + i); } };
for (let i = 1; i <= 2; i++) obj('dead_tree' + i, 'Nature', 'Dead tree ' + i, () => px2(54, 60, p => { for (let k = 0; k < 9; k++) p.rect(27 - 4 - k * 0.5, 50 + k, 8 + k, 1, RAMP.wood[k % 3 ? 2 : 3]); bough(p, 27, 52, -1.57 + (i - 1.5) * 0.12, 26, 4, 0, RAMP.wood, i * 7); }), { solid: [12, 7], tall: 1 });
for (let i = 1; i <= 2; i++) obj('palm' + i, 'Nature', 'Palm tree ' + i, () => px2(60, 66, p => { const d = i === 1 ? 1 : -1; let X = 30 - d * 4; for (let y = 63; y > 20; y--) { X += d * 0.16; const w = y > 58 ? 4 : 3; for (let k = -w; k <= w; k++) p.set(X + k, y, RAMP.dirt[y % 5 === 0 ? 1 : k < -1 ? 5 : k < 2 ? 3 : 2]); } const ty = 20; for (const [a, l] of [[-2.9, 24], [-2.2, 20], [-0.9, 20], [-0.25, 24], [2.6, 20], [0.55, 20], [-1.57, 13]]) for (let t = 0; t < l; t++) { const x = X + Math.cos(a) * t, y = ty + Math.sin(a) * t * 0.7 + t * t * 0.022; for (let k = 0; k < 6 * Math.sin(Math.min(1, t / l * 1.15 + 0.12) * 2.9); k++) if (k < 2 || (t + k) % 3) p.set(x - k * 0.25 * Math.sign(Math.cos(a)), y + k, RAMP.palm[k === 0 ? 5 : k < 2 ? 4 : k < 4 ? 3 : 2]); } for (const [a, b] of [[-3, 1], [2, 2], [0, 4]]) { p.rect(X + a, ty + b, 4, 4, RAMP.dirt[2]); p.set(X + a + 1, ty + b + 1, RAMP.dirt[5]); } }, RAMP.palm[0]), { solid: [9, 6], tall: 1 });
const cactus = (v) => px2(28, 38, p => { const col = (x, y0, y1, w) => { for (let y = y0; y < y1; y++) for (let k = 0; k < w; k++) { if (y === y0 && (k === 0 || k === w - 1)) continue; p.set(x + k, y, RAMP.leaf[k % 3 === 2 ? 1 : k < w * 0.4 ? 4 : k < w * 0.75 ? 3 : 2]); if (hash(k, y, 5) > 0.93) p.set(x + k, y, RAMP.plas[4]); } }; if (v) { rock(p, 14, 24, 10, 11, RAMP.leaf, 3); for (let i = 0; i < 22; i++) { const X = 6 + hash(i, 1, 4) * 16 | 0, Y = 15 + hash(i, 2, 4) * 18 | 0; if (p.a(X, Y)) p.set(X, Y, RAMP.plas[4]); } p.art(11, 9, ['.p.p.', 'pPyPp', '.PPP.'], KEY); } else { col(10, 4, 36, 8); col(2, 13, 22, 5); p.rect(5, 20, 6, 4, RAMP.leaf[2]); col(21, 8, 18, 5); p.rect(17, 16, 6, 4, RAMP.leaf[2]); p.art(12, 1, ['.p.', 'pyp', '.p.'], KEY); } }, RAMP.leaf[0]);
obj('cactus1', 'Nature', 'Cactus', () => cactus(0), { solid: [9, 6], tall: 1 }); obj('cactus2', 'Nature', 'Round cactus', () => cactus(1), { solid: [16, 7] });
for (let i = 1; i <= 4; i++) obj('bush' + i, 'Nature', 'Bush ' + i, () => makeBush(i), { solid: [18, 7] }); obj('bush_autumn', 'Nature', 'Autumn bush', () => makeBush(6, RAMP.autumn), { solid: [18, 7] }); obj('bush_snow', 'Nature', 'Snowy bush', () => makeBush(8, RAMP.snow), { solid: [18, 7] });
[['rock1', 'Rock 1', 18, 15, 'stone', 1], ['rock2', 'Rock 2', 26, 20, 'stone', 2], ['rock3', 'Boulder', 40, 32, 'stone', 3], ['rock_sand', 'Sandstone', 34, 26, 'sand', 4], ['rock_ice', 'Ice rock', 30, 24, 'snow', 5], ['rock_dark', 'Black rock', 30, 24, 'iron', 6]].forEach(([id, n, w, h, r, s]) => obj(id, 'Nature', n, () => boulder(w, h, RAMP[r], s, r === 'stone' ? p => { for (let i = 0; i < w / 4; i++) { const X = 3 + hash(i, 1, s) * (w - 8) | 0, Y = 2 + hash(i, 2, s) * h * 0.35 | 0; if (p.a(X, Y)) { p.rect(X, Y, 3, 1, RAMP.leaf[4]); p.rect(X, Y + 1, 2, 1, RAMP.leaf[2]); } } } : null), { solid: [w - 6, 8] }));
obj('stump', 'Nature', 'Stump', () => px2(24, 18, p => { cyl(p, 12, 6, 7, 7, RAMP.wood); p.rect(3, 14, 4, 2, RAMP.wood[2]); p.rect(17, 14, 4, 2, RAMP.wood[1]); p.rect(9, 5, 6, 1, RAMP.wood[3]); p.rect(10, 7, 5, 1, RAMP.wood[3]); p.set(12, 6, RAMP.wood[2]); }), { solid: [14, 7] });
obj('log', 'Nature', 'Log', () => px2(34, 14, p => { for (let y = 2; y < 12; y++) for (let x = 6; x < 32; x++) p.set(x, y, RAMP.wood[y < 4 ? 4 : hash(x >> 2, y, 4) > 0.7 ? 1 : y < 8 ? 3 : 2]); for (let y = 2; y < 12; y++) for (let x = 2; x < 10; x++) { const e = Math.hypot((x - 6) / 4, (y - 6.5) / 5); if (e < 1.05) p.set(x, y, RAMP.wood[e > 0.8 ? 2 : e > 0.5 ? 5 : e > 0.25 ? 4 : 5]); } p.rect(18, 1, 6, 2, RAMP.leaf[4]); p.rect(19, 3, 3, 1, RAMP.leaf[2]); }), { solid: [28, 7] });
for (const [id, n, r] of [['crystal_blue', 'Blue crystal', 'blue'], ['crystal_pink', 'Pink crystal', 'pink'], ['crystal_green', 'Green crystal', 'teal'], ['crystal_violet', 'Purple crystal', 'violet']]) obj(id, 'Nature', n, () => { const g = new Px(28, 30), c = px2(28, 30, p => { for (const [x, h, w, l] of [[7, 13, 5, -2], [21, 15, 5, 2], [14, 24, 8, 0]]) for (let y = 0; y < h; y++) { const t = Math.min(1, y / (w * 0.8)), hw = w / 2 * t; for (let k = -Math.ceil(hw); k <= hw; k++) { const X = x + k + l * (1 - y / h), Y = 28 - h + y, c2 = RAMP[r][k < -hw * 0.3 ? 5 : k < hw * 0.35 ? 4 : 2]; p.set(X, Y, c2); if (k < hw * 0.35) g.set(X, Y, RAMP[r][k < -hw * 0.3 ? 5 : 4]); } } }, RAMP[r][0]); return { c, g: g.canvas() }; }, { solid: [18, 7], light: { y: 14, r: 38, k: 0.6, hue: r } });
for (const [id, n, r] of [['shroom_red', 'Giant red mushroom', 'red'], ['shroom_blue', 'Giant blue mushroom', 'blue']]) obj(id, 'Nature', n, () => px2(30, 32, p => { p.rect(11, 16, 8, 14, RAMP.plas[3]); p.rect(11, 16, 2, 14, RAMP.plas[4]); p.rect(17, 16, 2, 14, RAMP.plas[1]); p.rect(11, 16, 8, 2, RAMP.plas[1]); for (let y = 0; y < 16; y++) for (let x = -13; x <= 13; x++) { const e = (x / 13) ** 2 + ((y - 14) / 13) ** 2; if (e < 1) p.set(15 + x, y + 2, RAMP[r][-x * 0.05 - (y - 8) * 0.09 > 0.5 ? 5 : -x * 0.05 - (y - 8) * 0.09 > 0.05 ? 4 : y > 12 ? 1 : 3]); } for (const [x, y] of [[8, 7], [16, 4], [20, 10], [12, 12]]) { p.rect(x, y, 3, 2, RAMP.plas[4]); } }, RAMP[r][0]), { solid: [10, 6] });
obj('reeds', 'Nature', 'Reeds', () => px2(20, 24, p => { for (let i = 0; i < 9; i++) { const x = 3 + i * 1.7, h = 12 + hash(i, 1, 2) * 9; for (let y = 0; y < h; y++) p.set(x + (y / h) ** 2 * (i - 4) * 0.7, 23 - y, RAMP.leaf[i & 1 ? 3 : 4]); if (i % 3 === 1) p.rect(x + (i - 4) * 0.6, 22 - h, 2, 5, RAMP.wood[2]); } }, null), { sh: 0 });
obj('lily', 'Nature', 'Water lily', () => px2(18, 10, p => { for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) if (((x - 8) / 8) ** 2 + ((y - 4) / 4) ** 2 < 1 && !(x > 8 && Math.abs(y - 4) < (x - 8) * 0.3)) p.set(x + 1, y + 1, RAMP.leaf[y < 3 ? 4 : 3]); p.art(4, 1, ['.p.', 'pip', '.P.'], KEY); }, RAMP.leaf[1]), { sh: 0, flat: 1 });
obj('tall_grass', 'Nature', 'Tall grass', () => px2(18, 14, p => { for (let i = 0; i < 12; i++) { const x = 2 + i * 1.25, h = 6 + hash(i, 1, 6) * 7; for (let y = 0; y < h; y++) p.set(x + (y / h) ** 2 * (hash(i, 2, 6) - 0.5) * 5, 13 - y, RAMP.grass[y > h * 0.6 ? 5 : y > h * 0.3 ? 4 : 2]); } }, null), { sh: 0 });
obj('flowers', 'Nature', 'Flower patch', () => px2(20, 12, p => { for (let i = 0; i < 7; i++) { const x = 1 + hash(i, 1, 3) * 15 | 0, y = 1 + hash(i, 2, 3) * 6 | 0; p.rect(x + 1, y + 3, 1, 3, RAMP.leaf[2]); p.art(x, y, ['.a.', 'aya', '.a.'], { a: [RAMP.pink[4], RAMP.plas[4], RAMP.blue[4], RAMP.red[4]][i % 4], y: RAMP.straw[5] }); } }, null), { sh: 0, flat: 1 });
obj('bones', 'Nature', 'Bone pile', () => px2(26, 16, p => { p.art(3, 2, ['...HHHH....', '..HHHHHG...', '..HKHHKG.HH', '..HHKHGG.GH', '...HGHG.HG.', 'HH.......HH', 'GHHHHHHHHHG', 'HG.......GG'], KEY); }, RAMP.stone[1]), { sh: 0, solid: [16, 5] });

/* 건물 */
const doors = ['red', 'teal', 'blue', 'straw'];
const eaveCottage = (roof, seed, dr = 'red', sh = 'teal') => () => eaveHouse({ w: 92, wh: 40, rh: 50, R: RAMP[roof], seed, chim: 14, detail(p, g, x, y) { doorAt(p, g, x + 39, y + 14, 14, 26, RAMP[dr]); windowAt(p, g, x + 13, y + 14, 12, 11, { shutter: RAMP[sh], box: 1 }); windowAt(p, g, x + 67, y + 14, 12, 11, { shutter: RAMP[sh], box: 1 }); p.rect(x + 38, y + 5, 16, 1, RAMP.wood[1]); } });
const gableCottage = (roof, seed, dr = 'teal') => () => gableHouse({ w: 78, wh: 40, rd: 34, R: RAMP[roof], seed, chim: 20, detail(p, g, x, y, beam, c) { doorAt(p, g, c - 7, y + 14, 14, 26, RAMP[dr]); windowAt(p, g, x + 9, y + 13, 11, 12, { box: 1 }); windowAt(p, g, x + 58, y + 13, 11, 12, { box: 1 }); windowAt(p, g, c - 5, y - 20, 11, 11, {}); for (let i = 0; i < 26; i++) { const lx = x + 3 + hash(i, 1, 7) * 7 | 0, ly = y + 34 - i; p.set(lx, ly, RAMP.leaf[3]); p.set(lx + 1, ly, RAMP.leaf[i & 1 ? 2 : 4]); } } });
const SIGNS = { shop: ['WWWHggHWWW', 'WWWWGgWWWW', 'WWWWGgWWWW', 'WWWGPPgWWW', 'WWGppPPgWW', 'WWGpPPPgWW', 'WWGPPPqgWW', 'WWWgggsWWW'], inn: ['WWWWWWWWWW', 'WyyWWWyWWW', 'WyWWWyyWWW', 'WiiWWWWWWW', 'WiiBBBBBBW', 'WLLBBBBBBW', 'WLLLLLLLLW', 'WLWWWWWWLW'], smith: ['WWWWWWWWWW', 'WGGGGGWWWW', 'WGGGGGHWWW', 'WWgggWWWWW', 'WWWOoWWWWW', 'WWWWOoWWWW', 'WWWWWOoWWW', 'WWWWWWWWWW'], guild: ['WHWWWWWWHW', 'WGHWWWWHGW', 'WWGHWWHGWW', 'WWWGHHGWWW', 'WWWWGGWWWW', 'WWyGWWGyWW', 'WWWyWWyWWW', 'WWyWWWWyWW'] };
const bigShop = (roof, sign, seed, stripe) => () => eaveHouse({ w: 112, wh: 42, rh: 46, R: RAMP[roof], seed, shop: true, chim: sign === 'smith' ? 90 : 0, detail(p, g, x, y) { doorAt(p, g, x + 49, y + 16, 14, 26, RAMP.straw); windowAt(p, g, x + 10, y + 19, 27, 12); windowAt(p, g, x + 75, y + 19, 27, 12); for (const s of [x + 5, x + 70]) for (let j = 0; j < 13; j++) for (let i = 0; i < 37; i++) { const st = Math.floor(i / 5) & 1; if (j > 9 && Math.abs(i % 5 - 2) > 12 - j) continue; const Rr = st ? RAMP.plas : RAMP[stripe]; p.set(s + i, y + 5 + j, Rr[j === 0 ? (st ? 4 : 5) : j > 8 ? 2 : j > 5 ? 3 : 4]); } const S = SIGNS[sign]; p.art(x + 47, y - 13, ['KKKKKKKKKKKKKKKKKK', 'KLLLLLLLLLLLLLLLOK', ...S.map(r => 'KLWW' + r + 'WWoK'), 'KOoooooooooooooowK', 'KKKKKKKKKKKKKKKKKK'], KEY); } });
const BLD = { solid: [92, 40], sh: 2, tall: 1 }, wl = (a, y) => a.map(x => [x, y]);
for (const [r, n, d, s] of [['blue', 'Blue', 'red', 'teal'], ['red', 'Red', 'blue', 'straw'], ['teal', 'Green', 'straw', 'red'], ['violet', 'Purple', 'teal', 'blue']]) { obj('cottage_' + r, 'Buildings', n + ' tiled house', eaveCottage(r, 11, d, s), { ...BLD, solid: [94, 40], win: wl([-23, 22, 0], -26) }); obj('gable_' + r, 'Buildings', n + ' gabled house', gableCottage(r, 23, d), { ...BLD, solid: [80, 42], win: [[-24, -26], [25, -26], [0, -54]] }); }
obj('cottage_thatch', 'Buildings', 'Thatched cottage', () => thatchHouse({ w: 82, wh: 36, rh: 50, seed: 37, chim: 58, brow: 30, detail(p, g, x, y) { doorAt(p, g, x + 15, y + 14, 14, 26, RAMP.blue); windowAt(p, g, x + 48, y + 13, 16, 12, { shutter: RAMP.red, box: 1 }); } }), { ...BLD, solid: [84, 38], win: [[-32, -26], [23, -28]] });
obj('shop', 'Buildings', 'Shop', bigShop('teal', 'shop', 53, 'red'), { ...BLD, solid: [114, 40], win: wl([-42, 43, 0], -20) }); obj('inn', 'Buildings', 'Inn', bigShop('red', 'inn', 54, 'blue'), { ...BLD, solid: [114, 40], win: wl([-42, 43, 0], -20) }); obj('smithy', 'Buildings', 'Smithy', bigShop('blue', 'smith', 55, 'straw'), { ...BLD, solid: [114, 40], win: wl([-42, 43, 0], -20) }); obj('guild', 'Buildings', 'Adventurers\' guild', bigShop('violet', 'guild', 56, 'teal'), { ...BLD, solid: [114, 40], win: wl([-42, 43, 0], -20) });
const towerBase = (p, g, c, y0, y1, r0, r1) => { const S = RAMP.stone; for (let y = y0; y < y1; y++) { const r = r0 + (r1 - r0) * (y - y0) / (y1 - y0); for (let x = -r; x <= r; x++) { const u = x / r, row = y >> 2, c2 = (Math.asin(u) * r + (row & 1) * 4 + 40) % 8, dip = Math.round(Math.sqrt(1 - u * u) * 3); p.set(c + x, y + dip - 3, S[c2 < 1 || y % 4 === 3 ? 1 : u < -0.55 ? 4 : u < 0 ? 5 : u < 0.5 ? 3 : 2]); } } };
obj('tower', 'Buildings', 'Stone tower', () => { const p = new Px(60, 122), g = new Px(60, 122); towerBase(p, g, 30, 44, 121, 18, 21); for (let y = 0; y < 42; y++) { const w = y * 0.6 + 1; for (let x = -w; x <= w; x++) { const u = x / w; p.set(30 + x, 4 + y + Math.sqrt(1 - Math.min(1, u * u)) * 3, RAMP.blue[clampi(shingle(RAMP.blue, x + 60 + y * u, y, 5, 7, 6) + (u < -0.3 ? 1 : u > 0.45 ? -1 : 0), 1, 5)]); } } p.rect(29, 0, 2, 6, RAMP.straw[4]); windowAt(p, g, 25, 60, 9, 12, {}); windowAt(p, g, 33, 82, 7, 9, {}); doorAt(p, g, 23, 95, 14, 24, RAMP.red); p.outline(RAMP.stone[0]); return { c: p.canvas(), g: g.canvas() }; }, { solid: [42, 22], sh: 1, tall: 1, win: [[0, -56], [0, -16]] });
obj('windmill', 'Buildings', 'Windmill', () => { const fr = []; let gl; for (let f = 0; f < 4; f++) { const p = new Px(92, 124), g = new Px(92, 124); towerBase(p, g, 46, 52, 122, 16, 22); for (let y = 0; y < 26; y++) { const w = Math.sqrt(1 - ((25 - y) / 26) ** 2) * 19; for (let x = -w; x <= w; x++) p.set(46 + x, 30 + y, RAMP.red[clampi(shingle(RAMP.red, x + 40, y, 7, 7, 6) + (x < -w * 0.3 ? 1 : x > w * 0.5 ? -1 : 0), 1, 5)]); } windowAt(p, g, 42, 66, 9, 10, {}); doorAt(p, g, 39, 97, 14, 24, RAMP.teal); p.outline(RAMP.stone[0]); const a0 = f * Math.PI / 8; for (let k = 0; k < 4; k++) { const a = a0 + k * Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a); for (let t = 3; t < 41; t += 0.5) for (let u = -1; u < 9; u += 0.5) { const X = 46 + ca * t - sa * u, Y = 46 + sa * t + ca * u; if (u < 1) p.set(X, Y, RAMP.wood[u < 0 ? 4 : 2]); else if (t > 9 && t < 40) p.set(X, Y, (t | 0) % 8 === 0 || u >= 8 ? RAMP.wood[2] : RAMP.plas[u < 4 ? 4 : 3]); } } p.rect(44, 44, 5, 5, RAMP.wood[1]); p.rect(45, 45, 2, 2, RAMP.straw[5]); fr.push(p.canvas()); gl = g.canvas(); } return { frames: fr, g: gl, rate: 5 }; }, { solid: [44, 22], sh: 0, tall: 1, win: [[0, -20]] });
for (const [r, n] of [['red', 'Red'], ['blue', 'Blue'], ['straw', 'Sandy']]) obj('tent_' + r, 'Buildings', n + ' tent', () => px2(58, 46, p => { for (let y = 0; y < 40; y++) { const w = 3 + y * 0.6; for (let x = -w; x <= w; x++) { const st = Math.floor((x / w + 1) * 3.5) & 1, R = st ? RAMP.plas : RAMP[r]; p.set(29 + x, 4 + y, R[clampi((x < -w * 0.35 ? 4 : x < w * 0.35 ? 3 : 2) + (y % 11 === 10 ? -1 : 0), 0, R.length - 1)]); } } for (let y = 14; y < 40; y++) { const w = (y - 13) * 0.3; for (let x = -w; x <= w; x++) p.set(29 + x, 4 + y, x < -w + 1.5 ? RAMP[r][4] : RAMP.wood[0]); } p.rect(28, 0, 2, 7, RAMP.wood[4]); p.art(30, 0, ['Rr.', 'RRr', 'Rr.'], KEY); }), { solid: [50, 20], sh: 2, tall: 1 });

/* 마을 소품 (첫 샘플의 도트를 그대로 등록) */
const lampG = () => { const g = new Px(10, 34); for (let y = 4; y < 9; y++) for (let x = 2; x < 8; x++) g.set(x, y, LITW[x > 2 && x < 6 && y > 4 && y < 8 ? 2 : 1]); return g.canvas(); };
obj('lamp', 'Props', 'Street lamp', () => ({ c: PROP.lamp, g: lampG() }), { solid: [8, 5], light: { y: 27, r: 72, k: 1 } });
for (let i = 0; i < 3; i++) obj('fence' + (i + 1), 'Props', 'Fence (across) ' + (i + 1), () => PROP.fenceH[i], { solid: [16, 4], sh: 0 }); obj('fence_v', 'Props', 'Fence (down)', () => PROP.fenceV, { solid: [6, 16], sh: 0 });
obj('barrel', 'Props', 'Barrel', () => PROP.barrel, { solid: [12, 8] }); obj('crate_apple', 'Props', 'Apple crate', () => PROP.crate, { solid: [14, 8] }); obj('crate_grain', 'Props', 'Grain crate', () => PROP.crate2, { solid: [14, 8] }); obj('bench', 'Props', 'Bench', () => PROP.bench, { solid: [22, 7] }); obj('sign', 'Props', 'Signpost', () => PROP.sign, { solid: [12, 6] }); obj('dummy', 'Props', 'Training dummy', () => PROP.dummy[0], { solid: [12, 7] }); obj('post', 'Props', 'Post', () => PROP.post, { sh: 0 });
['Cabbage', 'Carrot', 'Pumpkin'].forEach((n, i) => obj('crop' + (i + 1), 'Props', 'Crop: ' + n, () => PROP.crops[i], { sh: 0 }));
obj('fountain', 'Props', 'Fountain', () => ({ frames: makeFountain(), rate: 7 }), { solid: [70, 34], ell: 1, sh: 0 });
obj('crate', 'Props', 'Wooden crate', () => px2(18, 20, p => { boxy(p, 1, 1, 16, 6, 12, RAMP.wood, 3); p.rect(1, 7, 16, 2, RAMP.wood[4]); p.rect(1, 16, 16, 2, RAMP.wood[4]); for (let i = 0; i < 8; i++) p.rect(4 + i, 9 + i * 0.9, 2, 1, RAMP.wood[4]); }), { solid: [16, 9] });
const chest = open => (R, T) => px2(22, open ? 24 : 20, p => { const y = open ? 9 : 5; if (open) { p.rect(2, 1, 18, 8, R[1]); p.rect(3, 2, 16, 6, R[0]); p.rect(2, 1, 18, 1, T[4]); p.rect(3, 9, 16, 3, RAMP.wood[0]); p.rect(5, 9, 11, 2, T[4]); p.rect(7, 8, 4, 2, T[5]); } else for (let j = 0; j < 7; j++) p.rect(2 + (j === 0 ? 1 : 0), 1 + j, 18 - (j === 0 ? 2 : 0), 1, R[j < 2 ? 5 : j < 5 ? 4 : 3]); p.rect(2, y + 3, 18, 10, R[3]); p.rect(2, y + 3, 18, 1, R[1]); p.rect(16, y + 4, 4, 9, R[2]); for (const x of [2, 18]) p.rect(x, open ? y + 3 : 1, 2, open ? 10 : 17, T[x < 9 ? 4 : 2]); p.rect(2, y + 11, 18, 2, T[3]); p.rect(9, y + 1, 4, 6, T[4]); p.rect(10, y + 3, 2, 2, RAMP.wood[0]); });
for (const [k, n, R, T] of [['chest', 'Treasure chest', 'wood', 'straw'], ['chest_red', 'Red treasure chest', 'red', 'straw'], ['chest_blue', 'Blue treasure chest', 'blue', 'iron']]) { obj(k, 'Props', n, () => chest(0)(RAMP[R], RAMP[T]), { solid: [18, 9] }); obj(k + '_open', 'Props', n + ' (open)', () => chest(1)(RAMP[R], RAMP[T]), { solid: [18, 9] }); }
obj('well', 'Props', 'Well', () => px2(38, 48, p => { cyl(p, 19, 30, 13, 11, RAMP.stone, 1); for (let i = 0; i < 40; i++) { const x = 7 + hash(i, 1, 5) * 24 | 0, y = 36 + hash(i, 2, 5) * 8 | 0; if (p.a(x, y)) p.rect(x, y, 3, 1, RAMP.stone[1]); } p.rect(5, 12, 3, 22, RAMP.wood[3]); p.rect(30, 12, 3, 22, RAMP.wood[2]); p.rect(7, 17, 24, 2, RAMP.wood[4]); p.rect(18, 19, 1, 9, RAMP.plas[3]); p.rect(16, 26, 6, 5, RAMP.wood[3]); for (let y = 0; y < 13; y++) for (let x = 2 + (12 - y) * 0.5; x < 36 - (12 - y) * 0.5; x++) p.set(x, 1 + y, RAMP.red[shingle(RAMP.red, x, y, 6, 7, 5)]); }), { solid: [28, 14] });
obj('statue', 'Props', 'Goddess statue', () => px2(30, 56, p => { boxy(p, 4, 44, 22, 5, 7, RAMP.stone, 2); const S = RAMP.stone; for (let y = 16; y < 45; y++) { const w = 4 + (y - 16) * 0.2; for (let x = -w; x <= w; x++) p.set(15 + x, y, S[(x + (y >> 3)) % 4 === 0 && y > 24 ? 2 : x < -w * 0.4 ? 6 : x < w * 0.4 ? 4 : 2]); } for (let y = 4; y < 16; y++) for (let x = -5; x <= 5; x++) if (Math.hypot(x, (y - 10) * 0.9) < 5.3) p.set(15 + x, y, S[x < -2 ? 5 : x < 2 ? 4 : 3]); p.rect(13, 10, 1, 1, S[1]); p.rect(17, 10, 1, 1, S[1]); for (let i = 0; i < 14; i++) for (const s of [-1, 1]) p.rect(15 + s * (6 + i * 0.6) - 1, 26 - i, 2, 8 - i * 0.45, S[s < 0 ? 5 : 3]); }, RAMP.stone[0]), { solid: [22, 10], tall: 1 });
for (const [r, n] of [['red', 'Red'], ['blue', 'Blue'], ['teal', 'Green']]) obj('stall_' + r, 'Props', n + ' market stall', () => px2(52, 46, p => { p.rect(4, 14, 3, 30, RAMP.wood[3]); p.rect(45, 14, 3, 30, RAMP.wood[2]); boxy(p, 3, 26, 46, 6, 12, RAMP.wood, 8); for (let i = 0; i < 9; i++) p.art(6 + i * 4.6, 25, [['.R.', 'RRr', '.r.'], ['.y.', 'yYz', '.z.'], ['.V.', 'VVv', '.v.']][i % 3], KEY); for (let y = 0; y < 17; y++) for (let x = 0; x < 50; x++) { const st = (x / 7 | 0) & 1; if (y > 12 && Math.abs(x % 7 - 3) > 16 - y) continue; const R = st ? RAMP.plas : RAMP[r]; p.set(1 + x, 1 + y, R[y < 1 ? (st ? 4 : 5) : y > 11 ? 2 : y > 7 ? 3 : 4]); } }), { solid: [46, 14], sh: 2, tall: 1 });
obj('cart', 'Props', 'Cart', () => px2(46, 32, p => { boxy(p, 6, 8, 32, 7, 9, RAMP.wood, 6); for (let i = 0; i < 18; i++) p.rect(8 + hash(i, 1, 2) * 25, 4 + hash(i, 2, 2) * 7, 4, 2, RAMP.straw[3 + (i % 3)]); p.rect(37, 18, 8, 2, RAMP.wood[4]); for (const c of [14, 30]) for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const d = Math.hypot(x, y); if (d < 7.3 && (d > 5 || Math.abs(x) < 1 || Math.abs(y) < 1)) p.set(c + x, 23 + y, RAMP.wood[d > 5 ? (x + y < 0 ? 4 : 2) : 3]); } }), { solid: [36, 10] });
obj('haystack', 'Props', 'Haystack', () => px2(34, 28, p => { for (let y = 0; y < 25; y++) for (let x = -15; x <= 15; x++) { const w = 15 * Math.sqrt(Math.min(1, (y + 2) / 13)); if (Math.abs(x) > w + hash(x, y >> 1, 4) * 1.6 - 1) continue; const q = hash((x + y) >> 1, y >> 2, 9); p.set(17 + x, 1 + y, RAMP.straw[clampi((q > 0.7 ? 5 : q < 0.25 ? 3 : 4) - (x > 5 ? 1 : 0) - (y > 19 ? 1 : 0), 1, 5)]); } }), { solid: [28, 10] });
for (const [r, n] of [['red', 'Red'], ['blue', 'Blue']]) obj('flag_' + r, 'Props', n + ' banner', () => anim(4, 26, 46, (p, f) => { p.rect(4, 2, 2, 42, RAMP.wood[4]); p.rect(6, 2, 1, 42, RAMP.wood[2]); p.rect(3, 0, 4, 3, RAMP.straw[5]); for (let x = 0; x < 17; x++) { const w = Math.round(Math.sin(x * 0.45 - f * 1.57) * 1.4 * (x / 10)); for (let y = 0; y < 13 - (x > 12 ? (x - 12) : 0) * 0; y++) p.set(7 + x, 5 + y + w, RAMP[r][Math.cos(x * 0.45 - f * 1.57) > 0.3 ? 4 : Math.cos(x * 0.45 - f * 1.57) < -0.4 ? 2 : 3]); } p.rect(12, 10, 4, 4, RAMP.straw[5]); }), { solid: [6, 4] });
obj('campfire', 'Props', 'Campfire', () => litAnim(26, 26, (p, g, f) => { for (const [x, y, w] of [[3, 20, 7], [16, 20, 7], [7, 22, 12]]) { p.rect(x, y, w, 3, RAMP.stone[4]); p.rect(x, y + 2, w, 1, RAMP.stone[1]); } p.rect(7, 18, 12, 3, RAMP.wood[2]); p.rect(9, 16, 8, 2, RAMP.wood[3]); flame(p, g, 8, 10, f); flame(p, g, 12, 9, f + 2); flame(p, g, 10, 5, f + 1); }), { solid: [18, 8], light: { y: 12, r: 84, k: 1 } });
obj('mailbox', 'Props', 'Mailbox', () => px2(16, 26, p => { p.rect(6, 12, 3, 13, RAMP.wood[3]); boxy(p, 2, 3, 12, 3, 8, RAMP.red, 2, 0); p.rect(5, 8, 5, 1, RAMP.red[0]); p.rect(13, 2, 2, 5, RAMP.straw[5]); }), { solid: [8, 5] });
obj('noticeboard', 'Props', 'Notice board', () => px2(38, 34, p => { p.rect(5, 6, 3, 27, RAMP.wood[3]); p.rect(30, 6, 3, 27, RAMP.wood[2]); p.rect(2, 6, 34, 18, RAMP.wood[2]); p.rect(4, 8, 30, 14, RAMP.wood[4]); p.rect(1, 2, 36, 4, RAMP.wood[4]); p.rect(1, 5, 36, 1, RAMP.wood[1]); for (const [x, y, w, h] of [[6, 9, 8, 9], [16, 10, 7, 7], [25, 9, 7, 10]]) { p.rect(x, y, w, h, RAMP.plas[4]); p.rect(x + w / 2, y, 1, 1, RAMP.red[3]); for (let j = 2; j < h - 1; j += 2) p.rect(x + 1, y + j, w - 2 - (j % 3), 1, RAMP.plas[1]); } }), { solid: [32, 7] });
obj('anvil', 'Props', 'Anvil', () => px2(24, 18, p => { p.rect(3, 3, 18, 4, RAMP.iron[4]); p.rect(3, 3, 18, 1, RAMP.iron[5]); p.rect(1, 3, 3, 2, RAMP.iron[3]); p.rect(3, 6, 18, 2, RAMP.iron[2]); p.rect(8, 8, 8, 4, RAMP.iron[2]); p.rect(5, 12, 14, 4, RAMP.iron[3]); p.rect(5, 15, 14, 1, RAMP.iron[1]); }, RAMP.iron[0]), { solid: [18, 7] });
obj('cauldron', 'Props', 'Witch\'s cauldron', () => litAnim(28, 28, (p, g, f) => { p.rect(6, 23, 16, 3, RAMP.wood[2]); for (let y = 0; y < 16; y++) for (let x = -11; x <= 11; x++) if ((x / 11.5) ** 2 + ((y - 6) / 10) ** 2 < 1 && y > 2) p.set(14 + x, 8 + y, RAMP.iron[x < -6 ? 3 : x < -2 ? 4 : x < 5 ? 2 : 1]); for (let y = -3; y <= 3; y++) for (let x = -10; x <= 10; x++) { const e = (x / 10.5) ** 2 + (y / 3.5) ** 2; if (e < 1) { const c = e > 0.7 ? RAMP.iron[3] : RAMP.teal[(x + y * 3 + f * 3 + 30) % 7 < 2 ? 5 : 4]; p.set(14 + x, 10 + y, c); if (e <= 0.7) g.set(14 + x, 10 + y, c); } } for (let i = 0; i < 3; i++) { const h = (f * 2 + i * 3) % 8; p.rect(9 + i * 4, 7 - h * 0.7, 2, 2, RAMP.teal[5]); } }, RAMP.iron[0]), { solid: [22, 9], light: { y: 18, r: 34, k: 0.5, hue: 'teal' } });

/* 던전 */
const torch = (w, h, base) => litAnim(w, h, (p, g, f) => { base(p); flame(p, g, w / 2 - 3, 1, f); });
obj('torch', 'Dungeon', 'Wall torch', () => torch(12, 22, p => { p.rect(5, 8, 3, 9, RAMP.wood[3]); p.rect(4, 7, 5, 2, RAMP.iron[3]); p.rect(4, 14, 5, 3, RAMP.iron[2]); }), { sh: 0, light: { y: 18, r: 76, k: 1 } });
obj('brazier', 'Dungeon', 'Brazier', () => torch(20, 28, p => { p.rect(3, 8, 14, 3, RAMP.iron[4]); p.rect(4, 11, 12, 3, RAMP.iron[2]); p.rect(7, 14, 6, 9, RAMP.iron[3]); p.rect(4, 23, 12, 3, RAMP.iron[3]); }), { solid: [14, 7], light: { y: 22, r: 84, k: 1 } });
const pillar = h => px2(26, h, p => { towerBase(p, p, 13, h > 40 ? 9 : 8, h - 5, 8, 8); boxy(p, 2, h - 9, 22, 4, 4, RAMP.stone, 1); if (h > 40) boxy(p, 2, 1, 22, 5, 5, RAMP.stone, 2); else for (let i = 0; i < 9; i++) p.rect(5 + i * 2, 5 + hash(i, 1, 3) * 5, 2, 4, RAMP.stone[i < 4 ? 5 : 3]); }, RAMP.stone[0]);
obj('pillar', 'Dungeon', 'Stone pillar', () => pillar(56), { solid: [20, 9], tall: 1 }); obj('pillar_broken', 'Dungeon', 'Broken pillar', () => pillar(28), { solid: [20, 9] });
obj('grave1', 'Dungeon', 'Gravestone', () => px2(20, 24, p => { const S = RAMP.stone; for (let y = 0; y < 20; y++) for (let x = 0; x < 14; x++) if (y > 5 || Math.hypot(x - 6.5, y - 6) < 7) p.set(3 + x, 2 + y, S[x < 2 ? 5 : x > 10 ? 2 : hash(x >> 1, y >> 1, 4) > 0.85 ? 3 : 4]); p.rect(9, 6, 2, 8, S[1]); p.rect(6, 8, 8, 2, S[1]); p.rect(3, 19, 5, 3, RAMP.leaf[3]); }, RAMP.stone[0]), { solid: [14, 6] });
obj('grave2', 'Dungeon', 'Cross gravestone', () => px2(20, 26, p => { const S = RAMP.stone; p.rect(8, 1, 5, 19, S[4]); p.rect(8, 1, 1, 19, S[5]); p.rect(3, 6, 14, 5, S[4]); p.rect(3, 6, 14, 1, S[6]); p.rect(12, 1, 1, 19, S[2]); boxy(p, 3, 19, 14, 2, 4, S, 1); }, RAMP.stone[0]), { solid: [14, 6] });
const gate = open => px2(36, 46, p => { const S = RAMP.stone; for (let y = 0; y < 44; y++) for (let x = 0; x < 34; x++) { const inn = Math.abs(x - 16.5) < 11 && (y > 14 || Math.hypot(x - 16.5, y - 15) < 11); if (!inn) p.set(1 + x, 1 + y, S[(x + (y >> 3 & 1) * 4) % 8 === 0 || y % 8 === 7 ? 1 : x < 6 ? 5 : x > 28 ? 2 : 4]); else if (open) p.set(1 + x, 1 + y, y < 9 && x % 5 < 2 ? RAMP.iron[3] : BLACK); else p.set(1 + x, 1 + y, x % 5 < 2 ? RAMP.iron[x % 5 ? 2 : 4] : y % 11 < 2 ? RAMP.iron[3] : RAMP.wood[0]); } }, RAMP.stone[0]);
obj('gate', 'Dungeon', 'Iron gate', () => gate(0), { solid: [34, 10], tall: 1 }); obj('gate_open', 'Dungeon', 'Iron gate (open)', () => gate(1), { tall: 1, sh: 0 });
const lever = d => px2(18, 18, p => { boxy(p, 2, 10, 14, 3, 5, RAMP.stone, 1); for (let i = 0; i < 9; i++) p.rect(9 + d * i * 0.7 - 1, 11 - i, 2, 1, RAMP.iron[4]); p.rect(8 + d * 6, 1, 4, 3, RAMP.red[d < 0 ? 3 : 4]); }, RAMP.stone[0]);
obj('lever', 'Dungeon', 'Lever', () => lever(-1), { solid: [12, 6] }); obj('lever_on', 'Dungeon', 'Lever (pulled)', () => lever(1), { solid: [12, 6] });
obj('plate', 'Dungeon', 'Pressure plate', () => px2(18, 12, p => boxy(p, 1, 1, 16, 7, 3, RAMP.stone, 2), RAMP.stone[0]), { sh: 0, flat: 1 });
const stairs = d => px2(34, 34, p => { for (let i = 0; i < 6; i++) { const k = d > 0 ? i : 5 - i, y = 2 + i * 5; p.rect(2, y, 30, 2, RAMP.stone[clampi(6 - k, 1, 6)]); p.rect(2, y + 2, 30, 3, RAMP.stone[clampi(4 - k, 0, 4)]); } p.rect(1, 1, 3, 31, RAMP.stone[4]); p.rect(30, 1, 3, 31, RAMP.stone[2]); }, RAMP.stone[0]);
obj('stairs_down', 'Dungeon', 'Stairs down', () => stairs(1), { sh: 0, flat: 1 }); obj('stairs_up', 'Dungeon', 'Stairs up', () => stairs(-1), { sh: 0, flat: 1 });
obj('portal', 'Dungeon', 'Portal', () => litAnim(40, 50, (p, g, f) => { for (let y = 0; y < 46; y++) for (let x = 0; x < 36; x++) { const dx = (x - 17.5) / 17, dy = (y - 23) / 22.5, d = Math.hypot(dx, dy); if (d > 1) continue; const a = Math.atan2(dy, dx), s = Math.sin(a * 3 + d * 9 - f * 1.57); const c = d > 0.8 ? RAMP.stone[dx + dy < -0.3 ? 5 : dx + dy < 0.5 ? 3 : 2] : RAMP.violet[s > 0.6 ? 5 : s > 0 ? 3 : 2]; p.set(2 + x, 2 + y, c); if (d <= 0.8) g.set(2 + x, 2 + y, c); } }, RAMP.stone[0]), { solid: null, sh: 0, tall: 1, light: { y: 24, r: 64, k: 0.8, hue: 'violet' } });
obj('save_crystal', 'Dungeon', 'Memory crystal', () => litAnim(26, 44, (p, g, f) => { boxy(p, 4, 34, 18, 4, 5, RAMP.stone, 2); const o = [0, -1, -2, -1][f]; for (let y = 0; y < 26; y++) { const w = y < 10 ? y * 0.75 : (26 - y) * 0.47; for (let x = -w; x <= w; x++) { const c = RAMP.blue[x < -w * 0.3 ? 5 : x < w * 0.3 ? 4 : 3]; p.set(13 + x, 6 + y + o, c); g.set(13 + x, 6 + y + o, c); } } }, RAMP.blue[0]), { solid: [18, 7], light: { y: 24, r: 56, k: 0.8, hue: 'blue' } });
obj('altar', 'Dungeon', 'Altar', () => px2(44, 30, p => { boxy(p, 2, 6, 40, 8, 14, RAMP.stone, 3); p.rect(12, 6, 20, 8, RAMP.red[3]); p.rect(12, 14, 20, 9, RAMP.red[2]); p.rect(12, 22, 20, 1, RAMP.straw[5]); p.rect(19, 3, 6, 6, RAMP.straw[4]); p.rect(20, 2, 4, 2, RAMP.straw[5]); }, RAMP.stone[0]), { solid: [40, 12] });
obj('coffin', 'Dungeon', 'Coffin', () => px2(24, 40, p => { for (let y = 0; y < 34; y++) { const w = y < 10 ? 7 + y * 0.35 : 10.5 - (y - 10) * 0.17; for (let x = -w; x <= w; x++) p.set(12 + x, 2 + y, RAMP.wood[Math.abs(x) > w - 2 ? (x < 0 ? 5 : 2) : 3]); } p.rect(11, 8, 2, 14, RAMP.straw[4]); p.rect(8, 12, 8, 2, RAMP.straw[4]); p.rect(6, 36, 12, 2, RAMP.wood[1]); }), { solid: [20, 24] });
for (const [r, n, s] of [['red', 'Red', 1], ['blue', 'Pale blue', 2], ['straw', 'Clay', 3]]) obj('pot_' + r, 'Dungeon', n + ' pot', () => px2(18, 20, p => { for (let y = 0; y < 15; y++) { const w = y < 3 ? 4 : 7.5 * Math.sin(0.55 + (y - 3) / 12 * 2.1); for (let x = -w; x <= w; x++) p.set(9 + x, 3 + y, RAMP[r][x < -w * 0.45 ? 5 : x < w * 0.3 ? 4 - (y === 8 || y === 9 ? 2 : 0) : 2]); } p.rect(5, 1, 8, 2, RAMP[r][5]); p.rect(6, 2, 6, 1, RAMP[r][0]); }, RAMP[r][0]), { solid: [12, 6] });
obj('spikes', 'Dungeon', 'Spike trap', () => anim(4, 18, 16, (p, f) => { p.rect(1, 8, 16, 7, RAMP.iron[1]); const h = [1, 4, 9, 9][f]; for (let i = 0; i < 3; i++) for (let r = 0; r < 2; r++) for (let y = 0; y < h; y++) p.rect(3 + i * 5 + (r ? 0 : 1) - (y > h * 0.5 ? 1 : 0), 10 + r * 3 - h + y, y > h * 0.5 ? 3 : 1, 1, RAMP.iron[y < h * 0.5 ? 5 : 4]); }, RAMP.iron[0]), { sh: 0, flat: 1 });
obj('cobweb', 'Dungeon', 'Cobweb', () => px2(24, 22, p => { for (let r = 5; r < 23; r += 5) for (let a = 0; a <= 1.57; a += 0.03) { const s = Math.abs(((a * 3.8) % 1) - 0.5) * 2; p.set(Math.cos(a) * (r - s * 1.4), Math.sin(a) * (r - s * 1.4), RAMP.stone[5]); } for (const a of [0.02, 0.4, 0.8, 1.2, 1.55]) for (let r = 0; r < 22; r++) p.set(Math.cos(a) * r, Math.sin(a) * r, RAMP.stone[4]); }, null), { sh: 0 });

/* 실내 */
for (const [r, n] of [['red', 'Red'], ['blue', 'Blue'], ['teal', 'Green']]) obj('bed_' + r, 'Indoors', n + ' bed', () => px2(28, 42, p => { p.rect(2, 1, 24, 11, RAMP.wood[3]); p.rect(2, 1, 24, 2, RAMP.wood[5]); p.rect(3, 9, 22, 27, RAMP.plas[4]); p.rect(6, 10, 16, 6, RAMP.plas[3]); p.rect(6, 10, 16, 1, RAMP.stone[6]); p.rect(3, 18, 22, 17, RAMP[r][3]); p.rect(3, 18, 22, 3, RAMP[r][5]); p.rect(20, 21, 5, 14, RAMP[r][2]); for (let i = 0; i < 6; i++) p.rect(6 + i * 3, 24 + (i % 2) * 5, 2, 2, RAMP[r][4]); p.rect(2, 35, 24, 5, RAMP.wood[3]); p.rect(2, 35, 24, 1, RAMP.wood[5]); p.rect(2, 39, 24, 1, RAMP.wood[1]); }), { solid: [24, 32], sh: 0 });
obj('table', 'Indoors', 'Table', () => px2(38, 28, p => { boxy(p, 2, 3, 34, 14, 4, RAMP.wood, 5); p.rect(4, 21, 3, 6, RAMP.wood[3]); p.rect(31, 21, 3, 6, RAMP.wood[1]); p.art(8, 6, ['.iii.', 'iIIIi', '.iii.'], KEY); p.art(22, 4, ['.rR.', 'rRRr', 'gGGg', '.gg.'], KEY); }), { solid: [34, 16], sh: 0 });
obj('table_round', 'Indoors', 'Round table', () => px2(30, 26, p => { p.rect(13, 12, 5, 12, RAMP.wood[2]); p.rect(9, 22, 13, 2, RAMP.wood[1]); cyl(p, 15, 8, 13, 2, RAMP.wood); p.rect(12, 4, 6, 4, RAMP.straw[4]); p.rect(12, 4, 6, 1, RAMP.straw[5]); }), { solid: [24, 12], sh: 0 });
obj('chair', 'Indoors', 'Chair', () => px2(16, 24, p => { p.rect(2, 1, 12, 11, RAMP.wood[3]); p.rect(4, 3, 8, 6, RAMP.wood[1]); p.rect(2, 1, 12, 2, RAMP.wood[5]); boxy(p, 2, 11, 12, 5, 2, RAMP.wood, 2); p.rect(2, 18, 2, 5, RAMP.wood[3]); p.rect(12, 18, 2, 5, RAMP.wood[1]); }), { solid: [12, 7], sh: 0 }); obj('stool', 'Indoors', 'Stool', () => px2(16, 14, p => { p.rect(4, 6, 2, 7, RAMP.wood[3]); p.rect(10, 6, 2, 7, RAMP.wood[1]); cyl(p, 8, 4, 6, 1, RAMP.wood); }), { solid: [10, 5], sh: 0 });
const shelf = (fill, w = 34) => px2(w, 42, p => { p.rect(1, 1, w - 2, 40, RAMP.wood[3]); p.rect(1, 1, w - 2, 3, RAMP.wood[5]); p.rect(w - 3, 4, 2, 37, RAMP.wood[1]); for (let r = 0; r < 3; r++) { const y = 5 + r * 12; p.rect(3, y, w - 6, 10, RAMP.wood[0]); p.rect(3, y + 10, w - 6, 1, RAMP.wood[5]); fill(p, 3, y, w - 6, r); } });
obj('bookshelf', 'Indoors', 'Bookshelf', () => shelf((p, x, y, w, r) => { let i = 0, k = 0; while (i < w - 2) { const b = 2 + (hash(k, r, 7) * 2 | 0), h = 7 + (hash(k, r, 8) * 3 | 0), R = RAMP[['red', 'blue', 'teal', 'straw', 'violet'][hash(k, r, 9) * 5 | 0]]; p.rect(x + i, y + 10 - h, b, h, R[3]); p.rect(x + i, y + 10 - h, 1, h, R[4]); p.rect(x + i, y + 12 - h, b, 1, R[5]); i += b + (hash(k, r, 6) > 0.85 ? 2 : 0); k++; } }), { solid: [32, 10], tall: 1, sh: 0 });
obj('shelf_potion', 'Indoors', 'Potion shelf', () => shelf((p, x, y, w, r) => { for (let i = 0; i < 4; i++) { const R = RAMP[['red', 'blue', 'teal', 'violet', 'straw'][(i + r * 2) % 5]], X = x + 2 + i * 7; p.rect(X + 1, y + 2, 2, 3, RAMP.plas[3]); p.rect(X, y + 5, 4, 5, R[3]); p.rect(X, y + 5, 1, 4, R[5]); } }), { solid: [32, 10], tall: 1, sh: 0 });
obj('shelf_food', 'Indoors', 'Pantry shelf', () => shelf((p, x, y, w, r) => { for (let i = 0; i < 4; i++) p.art(x + 1 + i * 7, y + 5, [['.RR..', 'RRRr.', 'RRrr.', '.rr..'], ['.LOO.', 'LOOoo', 'OoOow', '.www.'], ['.yyy.', 'yYYzz', 'yYYzz', '.zzz.']][(i + r) % 3], KEY); }), { solid: [32, 10], tall: 1, sh: 0 });
obj('dresser', 'Indoors', 'Dresser', () => px2(28, 30, p => { boxy(p, 1, 2, 26, 7, 19, RAMP.wood, 4); for (let r = 0; r < 3; r++) { p.rect(3, 11 + r * 6, 22, 1, RAMP.wood[1]); p.rect(12, 13 + r * 6, 4, 2, RAMP.straw[4]); } p.art(5, 0, ['.p.', 'pPp', '.v.', 'BBb', 'BBb'], KEY); }), { solid: [26, 11], sh: 0 });
for (const [r, n] of [['wood', 'Wood'], ['stone', 'Stone']]) obj('counter_' + r, 'Indoors', n + ' counter', () => px2(34, 26, p => { boxy(p, 1, 2, 32, 9, 14, RAMP[r], 4); p.rect(4, 13, 26, 8, RAMP[r][2]); p.rect(4, 13, 26, 1, RAMP[r][1]); }), { solid: [32, 14], sh: 0 });
obj('fireplace', 'Indoors', 'Fireplace', () => litAnim(44, 50, (p, g, f) => { const S = RAMP.stone; for (let y = 0; y < 48; y++) for (let x = 0; x < 42; x++) p.set(1 + x, 1 + y, S[(x + (y >> 2 & 1) * 5) % 10 === 0 || y % 4 === 3 ? 1 : x > 33 ? 2 : y < 12 ? 4 : 3]); p.rect(0, 14, 44, 5, RAMP.wood[4]); p.rect(0, 18, 44, 1, RAMP.wood[1]); p.rect(9, 24, 26, 24, RAMP.wood[0]); p.rect(12, 43, 20, 4, RAMP.wood[2]); for (const [x, y, k] of [[13, 37, 0], [19, 34, 1], [25, 37, 2], [16, 32, 3], [22, 38, 1]]) flame(p, g, x, y, f + k); p.art(8, 8, ['.y.', 'yYy', '.z.'], KEY); p.art(30, 9, ['BBb', 'BBb', 'bbb'], KEY); }, RAMP.stone[0]), { solid: [42, 12], tall: 1, sh: 0, light: { y: 12, r: 86, k: 1 } });
obj('stove', 'Indoors', 'Stove', () => litAnim(30, 32, (p, g, f) => { boxy(p, 1, 3, 28, 9, 18, RAMP.stone, 2); p.rect(8, 17, 14, 12, RAMP.wood[0]); flame(p, g, 9, 21, f); flame(p, g, 14, 21, f + 2); cyl(p, 15, 5, 7, 3, RAMP.iron, 1); }, RAMP.stone[0]), { solid: [28, 14], sh: 0, light: { y: 8, r: 52, k: 0.7 } });
obj('plant_pot', 'Indoors', 'Potted plant', () => px2(20, 30, p => { p.rect(5, 19, 10, 9, RAMP.red[3]); p.rect(4, 18, 12, 3, RAMP.red[4]); p.rect(13, 21, 2, 7, RAMP.red[2]); crown(p, [[10, 9, 6], [6, 13, 4], [14, 13, 4]], RAMP.leaf, 3); }), { solid: [12, 6], sh: 0 });
for (const [r, n] of [['red', 'Red'], ['blue', 'Blue']]) obj('rug_' + r, 'Indoors', n + ' rug', () => px2(52, 36, p => { for (let y = 0; y < 34; y++) for (let x = 0; x < 48; x++) { const d = Math.min(x, y, 47 - x, 33 - y), m = Math.abs(x - 23.5) / 23.5 + Math.abs(y - 16.5) / 16.5; p.set(2 + x, 1 + y, d === 2 || d === 3 ? RAMP.straw[4] : m < 0.35 ? RAMP.straw[4] : m < 0.5 ? RAMP[r][5] : RAMP[r][(x >> 1) + (y >> 1) & 1 ? 3 : 2]); } for (let y = 0; y < 34; y += 2) { p.set(1, 1 + y, RAMP.plas[4]); p.set(50, 1 + y, RAMP.plas[4]); } }, null), { sh: 0, flat: 1 });
obj('window_in', 'Indoors', 'Indoor window', () => { const p = new Px(28, 26), g = new Px(28, 26); windowAt(p, g, 7, 4, 14, 15, {}); p.rect(2, 2, 24, 2, RAMP.wood[4]); for (const x of [3, 20]) for (let y = 0; y < 17; y++) p.rect(x, 4 + y, 5, 1, RAMP.red[(y >> 2) % 2 ? 3 : 4]); return p.canvas(); }, { sh: 0 });
obj('painting', 'Indoors', 'Landscape painting', () => px2(26, 20, p => { p.rect(1, 1, 24, 18, RAMP.straw[4]); p.rect(3, 3, 20, 14, RAMP.blue[4]); p.rect(3, 11, 20, 6, RAMP.leaf[3]); p.rect(3, 10, 9, 3, RAMP.leaf[2]); p.rect(17, 5, 3, 3, RAMP.straw[5]); p.rect(12, 9, 5, 4, RAMP.red[3]); }), { sh: 0 });
obj('weapon_rack', 'Indoors', 'Weapon rack', () => px2(36, 32, p => { p.rect(1, 8, 34, 3, RAMP.wood[4]); p.rect(1, 22, 34, 3, RAMP.wood[4]); p.rect(2, 4, 3, 26, RAMP.wood[3]); p.rect(31, 4, 3, 26, RAMP.wood[2]); for (const [x, l] of [[9, 0], [16, 1], [23, 2]]) { p.rect(x, 2, 3, 20, RAMP.iron[4]); p.rect(x, 2, 1, 20, RAMP.iron[5]); if (l === 1) p.rect(x - 2, 3, 7, 7, RAMP.iron[3]); p.rect(x - 2, 20, 7, 2, RAMP.straw[4]); p.rect(x, 22, 3, 7, RAMP.wood[2]); } }), { solid: [34, 8], sh: 0 });
/* ───────── 윤곽이 다른 건물 ─────────
   색이 아니라 모양으로 알아보게 한다: 낮고 긴 것, 좁고 높은 것, 둥근 것, 물 위에 선 것 …
   OBJ[이름].door = 문이 가운데에서 옆으로 얼마나 떨어져 있나(도트). water: true면 물 위에 세운다 */
RAMP.turf = ['#2b3540', '#3f5245', '#5b7048', '#7d8f4e', '#a5b05e', '#cfd188'].map(hexRGB); RAMP.adobe = ['#6d4442', '#9a6650', '#c48d62', '#dfb07c', '#f2cf9c', '#fde9c2'].map(hexRGB); RAMP.white = ['#57658c', '#8b9cbc', '#bccadb', '#dde6ea', '#f5f7f2', '#ffffff'].map(hexRGB); RAMP.brick = ['#3f2338', '#6b3644', '#96504c', '#b76b55', '#d18e68', '#e8b589'].map(hexRGB);
const clampf0 = v => v < -1 ? -1 : v > 1 ? 1 : v;
const plankWall = (p, x, y, w, h, R, seed) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const b = i % 6, k = hash(i / 6 | 0, j >> 3, seed); p.set(x + i, y + j, R[j < 3 ? 1 : b === 5 ? 1 : b === 0 ? 4 : k > 0.8 ? 2 : i > w - 9 ? 2 : 3]); } for (let j = h - 5; j < h; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, RAMP.stone[(i + (j >> 2) * 3) % 7 === 0 || j === h - 1 ? 1 : j === h - 5 ? 5 : 3]); };
const logWall = (p, x, y, w, h, seed) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const b = j % 6; p.set(x + i, y + j, RAMP.wood[j < 3 ? 0 : b === 5 ? 0 : b === 0 ? 5 : b < 3 ? 4 : hash(i >> 3, j / 6 | 0, seed) > 0.7 ? 2 : 3]); } for (const e of [x - 2, x + w - 3]) for (let j = 3; j < h; j += 6) { p.rect(e, y + j - 3, 5, 5, RAMP.wood[4]); p.rect(e + 1, y + j - 2, 3, 3, RAMP.wood[5]); p.set(e + 2, y + j - 1, RAMP.wood[2]); } };
const brickWall = (p, x, y, w, h, R, seed) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const r = j >> 2, u = i + (r & 1) * 4, q = hash(u >> 3, r, seed); p.set(x + i, y + j, R[j < 4 ? 1 : j % 4 === 3 || u % 8 === 7 ? 1 : q > 0.75 ? 4 : q < 0.25 ? 2 : i > w - 9 ? 2 : 3]); } };
const plaster = (p, x, y, w, h, R, seed) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = vnoise(i / 7, j / 5, seed); p.set(x + i, y + j, R[clampi((i < 3 ? 4 : i > w - 10 ? 2 : 3) + (q > 0.72 ? 1 : q < 0.25 ? -1 : 0), 1, R.length - 1)]); } };
/* 가로 지붕 한 장. in: 위가 얼마나 좁은가 */
const roofEave = (p, x, y, w, h, R, seed, o = {}) => { const ins0 = o.in === undefined ? 5 : o.in; for (let j = 0; j < h; j++) { const ins = Math.round((1 - j / h) * ins0); for (let i = ins; i < w - ins; i++) { let t = o.turf ? (hash(i, (j + (hash(i, 0, seed) * 5 | 0)) >> 2, seed) > 0.7 ? 4 : vnoise(i / 8, j / 5, seed) > 0.6 ? 2 : 3) : shingle(R, i, j, seed); if (i > w - ins - 11) t--; if (j > h - 3) t--; p.set(x + i, y + j, R[clampi(t, 1, 5)]); } } for (let i = ins0; i < w - ins0; i++) { p.set(x + i, y - 1, R[5]); p.set(x + i, y, R[i % 7 ? 4 : 1]); } p.rect(x, y + h, w, 2, RAMP.wood[3]); p.rect(x, y + h, w, 1, RAMP.wood[5]); p.rect(x, y + h + 2, w, 1, RAMP.wood[0]); };
/* 정면을 보는 세모 지붕 */
const roofGable = (p, c, y, half, k, rd, R, seed, face) => { const rise = Math.round(half * k); for (let j = 0; j < rise; j++) { const hw = (j / k) | 0; for (let i = -hw; i <= hw; i++) p.set(c + i, y + rd + j, face[hash(i >> 1, j >> 1, seed) > 0.9 ? 2 : 3]); } for (let i = -half; i <= half; i++) { const ad = Math.abs(i), top = y + ad * k; for (let j = 0; j < rd + 5; j++) { let q; if (j > rd + 3) q = RAMP.wood[0]; else if (j >= rd) q = RAMP.wood[j === rd ? 5 : i < 0 ? 4 : 3]; else q = R[clampi(j === 0 ? 5 : shingle(R, j + 40, ad, seed + (i < 0 ? 0 : 9)) + (i < 0 ? 0 : -1), 1, 5)]; p.set(c + i, Math.floor(top + j), q); } } return y + rd + rise; };
const wide = (p, g, x, y, w, h, R) => { p.rect(x - 2, y - 2, w + 4, h + 2, RAMP.wood[1]); p.rect(x - 2, y - 2, w + 4, 1, RAMP.wood[4]); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = i % (w / 2), b = a % 5; p.set(x + i, y + j, R[a < 1 ? 0 : b > 3.9 ? 1 : j < 2 ? 1 : Math.abs(a / (w / 2) - j / h) < 0.07 ? 5 : b < 1 ? 4 : 3]); } p.rect(x + w / 2 - 3, y + h / 2, 2, 4, RAMP.iron[4]); p.rect(x + w / 2 + 1, y + h / 2, 2, 4, RAMP.iron[4]); };
const bld = (id, name, w, h, solid, draw, o = {}) => obj(id, 'Buildings', name, () => { const p = new Px(w, h), g = new Px(w, h), r = draw(p, g, w >> 1, h - 3) || {}; p.outline(o.line || RAMP.wood[0]); return { c: p.canvas(), g: g.canvas(), smoke: r.smoke || null }; }, { solid, sh: 2, tall: 1, ...o });

/* 낮고 긴 집: 흙과 풀을 얹은 지붕 */
bld('longhouse', 'Longhouse', 154, 84, [140, 36], (p, g, c, b) => { const x = 8, w = 138; logWall(p, x, b - 32, w, 32, 4); roofEave(p, 2, 14, 150, 36, RAMP.turf, 6, { turf: 1, in: 9 }); for (const X of [5, 146]) for (let i = 0; i < 12; i++) { p.rect(X - 1 + (X < 70 ? i * 0.55 : -i * 0.55), 16 - i, 3, 2, RAMP.wood[i > 9 ? 5 : 4]); } for (let i = 0; i < 16; i++) p.art(12 + i * 8.4 | 0, 18 + (hash(i, 1, 9) * 24 | 0), ['.a.', 'aya'], { a: RAMP[i % 3 ? 'plas' : 'pink'][4], y: RAMP.straw[5] }); doorAt(p, g, c - 8, b - 27, 16, 26, RAMP.red); for (const X of [20, 42, 100, 122]) windowAt(p, g, X, b - 23, 11, 9, { shutter: X === 42 || X === 100 ? RAMP.red : null }); chimney(p, 108, 4, 20); return { smoke: [113, 4] }; }, { win: [[-52, -18], [-30, -18], [28, -18], [50, -18]] });
/* 좁고 높은 3층집 */
for (const [r, n, d] of [['red', 'Red', 'teal'], ['blue', 'Blue', 'red'], ['teal', 'Green', 'straw']]) bld('townhouse_' + r, n + ' townhouse', 68, 138, [56, 36], (p, g, c, b) => { const W0 = [RAMP.plas, RAMP.adobe, RAMP.white.slice(0)][['red', 'blue', 'teal'].indexOf(r)]; const beam = wall(p, 7, b - 40, 54, 40, 5, W0), e = roofGable(p, c, 3, 32, 1.15, 16, RAMP[r], 7, W0); plaster(p, 5, e - 2, 58, b - 38 - e, W0, 8); for (const y of [e - 2, e + 15, b - 42]) { p.rect(3, y, 62, 4, RAMP.wood[3]); p.rect(3, y, 62, 1, RAMP.wood[5]); p.rect(3, y + 4, 62, 1, RAMP.wood[0]); } for (const X of [5, 31, 60]) p.rect(X, e, 3, b - 42 - e, RAMP.wood[X === 60 ? 2 : 3]); for (let i = 0; i < 12; i++) { p.rect(9 + i, b - 45 - i, 2, 2, RAMP.wood[3]); p.rect(57 - i, b - 45 - i, 2, 2, RAMP.wood[3]); } windowAt(p, g, c - 5, 34, 10, 10, { round: 1 }); for (const X of [14, 43]) { windowAt(p, g, X, e + 4, 11, 9, {}); windowAt(p, g, X, b - 62, 11, 12, { box: 1 }); } doorAt(p, g, 15, b - 26, 14, 25, RAMP[d]); windowAt(p, g, 41, b - 25, 13, 11, { shutter: RAMP[d] }); chimney(p, 50, 22, 26); return { smoke: [55, 22] }; }, { door: -12, win: [[-14, -56], [15, -56], [14, -18]] });
/* 물 위의 집: 기둥과 마루가 함께 있다 */
bld('stilt_house', 'House on stilts', 104, 104, [88, 46], (p, g, c, b) => { for (const X of [10, 32, 66, 88]) { p.rect(X, b - 22, 5, 22, RAMP.wood[2]); p.rect(X, b - 22, 1, 22, RAMP.wood[4]); p.rect(X + 4, b - 22, 1, 22, RAMP.wood[0]); } for (let j = 0; j < 20; j++) for (let i = 0; i < 96; i++) p.set(4 + i, b - 34 + j, RAMP.wood[j % 5 === 4 ? 1 : j === 0 ? 5 : hash(i >> 4, j / 5 | 0, 3) > 0.6 ? 3 : 4]); p.rect(4, b - 14, 96, 4, RAMP.wood[1]); plankWall(p, 15, b - 62, 74, 34, RAMP.wood, 6); for (let j = b - 33; j < b - 28; j++) p.rect(15, j, 74, 1, RAMP.wood[j === b - 33 ? 4 : 2]); const R = RAMP.straw; for (let y = 0; y < 40; y++) { const hw = 20 + y * 0.72; for (let i = -hw; i <= hw; i++) { const t = hash(i | 0, (y + (hash(i | 0, 1, 2) * 7 | 0)) >> 3, 5), l = (y + (hash(i >> 1, 3, 5) * 3 | 0)) % 11; p.set(c + i, 4 + y, R[clampi((t > 0.7 ? 4 : t < 0.25 ? 2 : 3) + (l === 0 ? -2 : 0) + (y < 3 ? 1 : 0) + (i > hw - 10 ? -1 : 0), 1, 5)]); } } for (let i = -48; i < 49; i += 2) p.rect(c + i, 43 + (hash(i, 2, 7) * 3 | 0), 1, 4, R[3]); doorAt(p, g, c - 7, b - 56, 14, 26, RAMP.blue); windowAt(p, g, 22, b - 54, 12, 11, { shutter: null, box: 1 }); windowAt(p, g, 70, b - 54, 12, 11, { box: 1 }); for (const X of [6, 95]) { p.rect(X, b - 46, 3, 13, RAMP.wood[3]); p.rect(X, b - 46, 1, 13, RAMP.wood[5]); } for (let i = 0; i < 4; i++) { p.rect(c - 8, b - 12 + i * 4, 17, 2, RAMP.wood[4]); p.rect(c - 8, b - 10 + i * 4, 17, 1, RAMP.wood[0]); } p.rect(c - 9, b - 14, 2, 15, RAMP.wood[3]); p.rect(c + 8, b - 14, 2, 15, RAMP.wood[3]); }, { water: true, sh: 0, win: [[-24, -48], [24, -48]] });
/* 흙벽돌 집: 평평한 지붕 */
bld('adobe_house', 'Mud brick house', 98, 84, [84, 38], (p, g, c, b) => { const R = RAMP.adobe; for (let j = 0; j < 30; j++) for (let i = 0; i < 84; i++) p.set(7 + i, 8 + j, R[j < 4 || i < 4 || i > 79 || j > 25 ? 5 : vnoise(i / 6, j / 4, 3) > 0.6 ? 3 : 4]); for (let i = 0; i < 84; i++) { p.set(7 + i, 12, R[i > 3 && i < 80 ? 2 : 5]); } plaster(p, 7, 38, 84, b - 38, R, 4); p.rect(7, 37, 84, 2, R[5]); p.rect(7, 39, 84, 2, R[2]); for (let i = 0; i < 8; i++) { const X = 12 + i * 10; p.rect(X, 43, 4, 4, RAMP.wood[4]); p.rect(X + 1, 44, 2, 2, RAMP.wood[2]); p.rect(X, 47, 5, 3, R[1]); } p.rect(14, 16, 16, 12, RAMP.red[3]); p.rect(14, 16, 16, 2, RAMP.red[5]); for (let i = 0; i < 16; i += 4) p.rect(14 + i, 20, 2, 8, RAMP.straw[4]); cyl(p, 74, 18, 5, 7, RAMP.brick, 1); doorAt(p, g, c - 7, b - 27, 14, 26, RAMP.blue); for (const X of [19, 68]) { p.rect(X - 1, b - 24, 12, 12, R[1]); windowAt(p, g, X, b - 23, 10, 10, {}); } for (let i = 0; i < 24; i++) for (let j = 0; j < 9; j++) p.set(c - 12 + i, b - 36 + j + (j > 6 ? (i % 4 < 2 ? 0 : 1) : 0), (i >> 2 & 1 ? RAMP.plas : RAMP.teal)[j < 2 ? 4 : j > 6 ? 2 : 3]); }, { line: RAMP.adobe[0], win: [[-25, -18], [24, -18]] });
bld('dome_house', 'Domed house', 92, 112, [78, 38], (p, g, c, b) => { const R = RAMP.white, B = RAMP.blue; plaster(p, 7, b - 50, 78, 50, R, 5); p.rect(5, b - 53, 82, 4, R[5]); p.rect(5, b - 49, 82, 2, R[1]); for (let y = 0; y < 46; y++) for (let i = -30; i <= 30; i++) { const e = (i / 30) ** 2 + ((y - 46) / 42) ** 2; if (e < 1) { const u = i / 30, t = u < -0.55 ? 3 : u < -0.1 ? 5 : u < 0.35 ? 4 : u < 0.7 ? 3 : 2; p.set(c + i, 9 + y, B[Math.abs((Math.asin(clampf0(i / Math.max(6, 30 * Math.sqrt(1 - ((y - 46) / 42) ** 2)))) * 6) % 2) < 0.18 ? 1 : t]); } } p.rect(c - 1, 2, 3, 10, RAMP.straw[4]); p.rect(c - 2, 5, 5, 3, RAMP.straw[5]); for (const X of [14, 64]) { for (let j = 0; j < 20; j++) for (let i = 0; i < 14; i++) if (j > 6 || Math.hypot(i - 6.5, j - 7) < 7.2) { p.set(X + i, b - 38 + j, B[j < 2 ? 1 : i % 7 === 6 ? 1 : 2]); if (i % 7 !== 6) { p.set(X + i, b - 38 + j, GLASS[j < 9 ? 1 : 0]); g.set(X + i, b - 38 + j, LITW[j < 12 ? 1 : 2]); } } p.rect(X - 2, b - 18, 18, 2, R[5]); } doorAt(p, g, c - 8, b - 30, 16, 29, B); for (let i = 0; i < 78; i += 6) { p.rect(7 + i, b - 46, 3, 3, B[3]); p.rect(10 + i, b - 43, 3, 2, B[4]); } p.rect(7, b - 4, 78, 4, R[2]); }, { line: RAMP.white[0], win: [[-25, -28], [25, -28]] });
/* 큰 창고와 헛간 */
bld('warehouse', 'Warehouse', 132, 122, [116, 42], (p, g, c, b) => { const R = RAMP.brick; brickWall(p, 9, 56, 114, b - 56, R, 6); const e = roofGable(p, c, 4, 64, 0.5, 22, RAMP.iron, 9, R); p.rect(7, e - 1, 118, 4, RAMP.wood[3]); p.rect(7, e - 1, 118, 1, RAMP.wood[5]); wide(p, g, c - 17, b - 34, 34, 33, RAMP.wood); for (const X of [20, 96]) { windowAt(p, g, X, b - 38, 16, 12, {}); p.rect(X - 2, b - 20, 20, 2, R[5]); } p.rect(c - 2, e - 26, 4, 16, RAMP.wood[1]); windowAt(p, g, c - 7, e - 20, 14, 13, {}); p.rect(c + 2, e - 30, 3, 8, RAMP.wood[4]); p.rect(c - 1, e - 30, 18, 3, RAMP.wood[3]); p.rect(c + 15, e - 27, 1, 20, RAMP.straw[3]); p.rect(c + 12, e - 8, 8, 7, RAMP.wood[4]); p.rect(c + 12, e - 8, 8, 1, RAMP.wood[5]); p.rect(c + 12, e - 5, 8, 1, RAMP.wood[1]); }, { win: [[-37, -32], [38, -32]] });
bld('barn', 'Barn', 118, 116, [102, 42], (p, g, c, b) => { const R = RAMP.red, T = RAMP.wood; plankWall(p, 9, b - 52, 100, 52, R, 4); const half = 55; for (let i = -half; i <= half; i++) { const a = Math.abs(i), top = 8 + (a < 30 ? a * 0.42 : 12.6 + (a - 30) * 1.25); for (let y = Math.ceil(top + 20); y < b - 48; y++) if (a < 50) p.set(c + i, y, R[i % 6 === 0 ? 1 : 3]); for (let j = 0; j < 24; j++) p.set(c + i, top + j, j > 20 ? RAMP.plas[j === 21 ? 4 : j === 23 ? 1 : 3] : T[clampi(shingle(T, j + 30, a, 4) + (i < 0 ? 0 : -1) + (j < 1 ? 2 : 0), 1, 5)]); } wide(p, g, c - 18, b - 38, 36, 37, R); for (let j = 0; j < 37; j++) for (const s of [0, 18]) { const i = j * 17 / 37; p.rect(c - 18 + s + i, b - 38 + j, 2, 1, RAMP.plas[4]); p.rect(c - 2 + s - i, b - 38 + j, 2, 1, RAMP.plas[4]); } p.rect(c - 20, b - 40, 40, 2, RAMP.plas[4]); p.rect(c - 20, b - 40, 2, 39, RAMP.plas[4]); p.rect(c + 18, b - 40, 2, 39, RAMP.plas[3]); p.rect(c - 9, 40, 18, 15, RAMP.plas[4]); p.rect(c - 7, 42, 14, 12, T[0]); for (let i = 0; i < 26; i++) p.rect(c - 7 + hash(i, 1, 2) * 13, 48 + hash(i, 2, 2) * 7, 2, 1, RAMP.straw[3 + (i & 1)]); });
/* 높이 솟는 것 */
bld('lighthouse', 'Lighthouse', 64, 168, [46, 24], (p, g, c, b) => { for (let y = 46; y < b; y++) { const r = 14 + (y - 46) * 0.075, band = ((y - 46) / 20 | 0) & 1, R = band ? RAMP.red : RAMP.white; for (let x = -r; x <= r; x++) { const u = x / r, dip = Math.round(Math.sqrt(1 - u * u) * 3); p.set(c + x, y + dip - 3, R[u < -0.6 ? 3 : u < -0.05 ? 4 : u < 0.5 ? 3 : 2]); } } for (let i = -20; i <= 20; i++) { const d = Math.sqrt(1 - (i / 21) ** 2) * 4; p.rect(c + i, 42 + d, 1, 5, RAMP.iron[i < 0 ? 4 : 2]); if (i % 4 === 0) p.rect(c + i, 34 + d, 1, 8, RAMP.iron[3]); p.set(c + i, 33 + d, RAMP.iron[5]); } for (let y = 20; y < 40; y++) for (let x = -11; x <= 11; x++) { const k = x % 6 === 0; p.set(c + x, y, k ? RAMP.iron[2] : Math.abs(x) < 6 ? RAMP.plas[4] : RAMP.straw[5]); if (!k) g.set(c + x, y, LITW[2]); } for (let y = 0; y < 15; y++) { const w = 2 + y; for (let x = -w; x <= w; x++) p.set(c + x, 6 + y, RAMP.red[x < -w * 0.3 ? 5 : x < w * 0.4 ? 3 : 2]); } p.rect(c, 1, 1, 7, RAMP.iron[4]); doorAt(p, g, c - 7, b - 26, 14, 25, RAMP.blue); windowAt(p, g, c - 4, 74, 8, 10, {}); windowAt(p, g, c - 4, 108, 8, 10, {}); }, { sh: 1, light: { y: 136, r: 120, k: 1 }, win: [[0, -86]] });
bld('chapel', 'Chapel', 104, 152, [88, 42], (p, g, c, b) => { const S = RAMP.white; brickWall(p, 12, 97, 80, b - 97, S, 5); const e = roofGable(p, c, 46, 48, 0.72, 20, RAMP.blue, 6, S); for (let y = 30; y < 74; y++) for (let x = -13; x <= 13; x++) p.set(c + x, y, S[x < -10 ? 5 : x > 8 ? 2 : (y % 6 === 5) ? 2 : 3]); p.rect(c - 15, 28, 31, 3, S[5]); p.rect(c - 15, 31, 31, 1, S[1]); for (let y = 0; y < 28; y++) { const w = y * 0.52 + 0.5; for (let x = -w; x <= w; x++) p.set(c + x, 2 + y, RAMP.blue[clampi(shingle(RAMP.blue, x + 40, y, 4, 5, 5) + (x < -w * 0.2 ? 1 : x > w * 0.5 ? -1 : 0), 1, 5)]); } for (let j = 0; j < 20; j++) for (let i = -7; i <= 7; i++) if (j > 7 || Math.hypot(i, j - 7) < 7.4) p.set(c + i, 38 + j, RAMP.wood[0]); p.art(c - 5, 43, ['....YY....', '...YyyY...', '..YyyYYz..', '..YyyYYz..', '..YyYYzz..', '.YyyYYYzz.', 'YYYYYYYYzz', '....zz....'], KEY); const cy0 = e - 22; for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const d = Math.hypot(i, j); if (d < 9.5) { const a = Math.atan2(j, i); const q = d > 7.6 ? S[5] : d < 2.2 ? RAMP.straw[5] : [RAMP.pink[3], RAMP.blue[4], RAMP.teal[4], RAMP.straw[4]][((a + 3.15) / 0.785 | 0) % 4]; p.set(c + i, cy0 + j, q); if (d < 7.6) g.set(c + i, cy0 + j, q); } } doorAt(p, g, c - 9, b - 31, 18, 30, RAMP.red); for (const X of [22, 72]) for (let j = 0; j < 22; j++) for (let i = 0; i < 9; i++) if (j > 4 || Math.hypot(i - 4, j - 5) < 5) { const q = [RAMP.blue[4], RAMP.pink[4], RAMP.straw[5]][(j / 5 | 0) % 3]; p.set(X + i, b - 33 + j, i === 4 || j % 5 === 4 ? S[0] : q); if (i !== 4 && j % 5 !== 4) g.set(X + i, b - 33 + j, q); } }, { line: RAMP.white[0], win: [[-26, -22], [26, -22]] });
/* 둥근 집 */
bld('round_hut', 'Round hut', 82, 92, [62, 32], (p, g, c, b) => { const r = 31; for (let y = b - 38; y < b; y++) for (let x = -r; x <= r; x++) { const u = x / r, d = Math.round(Math.sqrt(1 - u * u) * 5) - 5, a = Math.asin(u) * r, row = y >> 2; p.set(c + x, y + d, RAMP.stone[(a + (row & 1) * 4 + 80) % 8 < 1 || y % 4 === 3 ? 1 : hash((a + 80) >> 3, row, 4) > 0.7 ? 4 : u < -0.5 ? 3 : u < 0.2 ? 5 : u < 0.6 ? 3 : 2]); } for (let y = 0; y < 48; y++) { const w = y * 0.78 + 1; for (let x = -w; x <= w; x++) { const u = x / w, d = Math.round(Math.sqrt(1 - Math.min(1, u * u)) * 5), l = (y + (hash(x | 0, 1, 2) * 3 | 0)) % 12; p.set(c + x, 4 + y + d - 2, RAMP.straw[clampi((hash(x | 0, y >> 3, 8) > 0.65 ? 4 : 3) + (u < -0.3 ? 1 : u > 0.45 ? -1 : 0) + (l === 0 ? -2 : 0), 1, 5)]); } } p.rect(c - 2, 1, 5, 6, RAMP.wood[3]); doorAt(p, g, c - 7, b - 27, 14, 26, RAMP.red); windowAt(p, g, c - 24, b - 27, 8, 9, {}); windowAt(p, g, c + 16, b - 27, 8, 9, {}); }, { win: [[-20, -24], [20, -24]] });
bld('mushroom_house', 'Mushroom house', 96, 98, [54, 30], (p, g, c, b) => { for (let y = b - 44; y < b; y++) { const r = 21 + ((y - b + 44) / 44) ** 2 * 7; for (let x = -r; x <= r; x++) { const u = x / r, d = Math.round(Math.sqrt(1 - u * u) * 4) - 4; p.set(c + x, y + d, RAMP.plas[u < -0.7 ? 2 : u < -0.1 ? 4 : u < 0.5 ? 3 : u < 0.8 ? 2 : 1]); } } for (let i = -34; i < 35; i++) { const e = Math.sqrt(1 - (i / 36) ** 2); p.rect(c + i, 48, 1, 6 * e + 2, RAMP.plas[(i + 60) % 4 ? 1 : 0]); } for (let y = 0; y < 50; y++) for (let x = -45; x <= 45; x++) { const e = (x / 45) ** 2 + ((y - 47) / 44) ** 2; if (e < 1 && y < 47 + Math.sqrt(1 - (x / 46) ** 2) * 3) { const l = -x * 0.018 - (y - 24) * 0.035; p.set(c + x, 2 + y, RAMP.red[l > 0.75 ? 5 : l > 0.2 ? 4 : l > -0.5 ? 3 : 2]); } } for (const [x, y, r] of [[-24, 26, 6], [2, 14, 7], [25, 27, 5], [-6, 36, 5], [-37, 40, 4], [38, 42, 3], [17, 41, 3]]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j * 1.25) < r) p.set(c + x + i, 2 + y + j, RAMP.plas[j > r * 0.35 ? 3 : 4]); doorAt(p, g, c - 7, b - 28, 14, 27, RAMP.teal); windowAt(p, g, c + 11, b - 28, 8, 8, { round: 1 }); chimney(p, c + 22, 4, 16); return { smoke: [c + 27, 4] }; }, { win: [[15, -24]] });
bld('igloo', 'Snow house', 92, 64, [76, 34], (p, g, c, b) => { const R = RAMP.snow; for (let y = 0; y < 50; y++) for (let x = -38; x <= 38; x++) { const e = (x / 38) ** 2 + ((y - 50) / 46) ** 2; if (e < 1) { const row = y / 8 | 0, hw = 38 * Math.sqrt(1 - ((y - 50) / 46) ** 2) || 1, a = Math.asin(clampf0(x / hw)) * 26, seam = y % 8 === 7 || (a + (row & 1) * 7 + 84) % 14 < 1; p.set(c + x, b - 50 + y, R[seam ? 2 : x / hw < -0.35 ? 5 : x / hw < 0.3 ? 4 : x / hw < 0.7 ? 3 : 2]); } } for (let y = 0; y < 30; y++) for (let x = -16; x <= 16; x++) { const e = (x / 16) ** 2 + ((y - 30) / 29) ** 2; if (e < 1) p.set(c + x, b - 28 + y, R[e > 0.72 ? (x < 0 ? 5 : 3) : 2]); if ((x / 10) ** 2 + ((y - 30) / 21) ** 2 < 1) { p.set(c + x, b - 28 + y, y < 18 ? RAMP.blue[0] : RAMP.wood[1]); if (y > 15) { p.set(c + x, b - 28 + y, LITW[1]); g.set(c + x, b - 28 + y, LITW[1]); } } } }, { line: RAMP.snow[0], win: [[0, -12]] });
/* 큰 저택: 날개 둘 */
bld('manor', 'Manor', 184, 132, [168, 44], (p, g, c, b) => { const R = RAMP.violet.slice(0), W0 = RAMP.plas; wall(p, 30, b - 54, 124, 54, 4, W0); roofEave(p, 26, 30, 132, 44, RAMP.blue, 5, { in: 4 }); for (const s of [0, 1]) { const C = s ? 156 : 27; wall(p, C - 20, b - 60, 40, 60, 7 + s, W0); roofGable(p, C, 18, 26, 0.95, 20, RAMP.blue, 8 + s, W0); p.rect(C - 21, b - 62, 42, 4, RAMP.wood[3]); p.rect(C - 21, b - 62, 42, 1, RAMP.wood[5]); windowAt(p, g, C - 5, b - 78, 10, 10, {}); windowAt(p, g, C - 13, b - 52, 10, 13, { box: 1 }); windowAt(p, g, C + 4, b - 52, 10, 13, { box: 1 }); windowAt(p, g, C - 6, b - 27, 12, 12, {}); } for (const X of [54, 70, 104, 120]) { windowAt(p, g, X, b - 48, 9, 11, {}); windowAt(p, g, X, b - 27, 9, 12, {}); } for (const X of [66, 92, 116]) { for (let j = 0; j < 14; j++) { const w = j * 0.8; for (let i = -w; i <= w; i++) p.set(X + i, 38 + j, i < 0 ? RAMP.blue[4] : RAMP.blue[2]); } p.rect(X - 7, 52, 15, 11, W0[3]); windowAt(p, g, X - 3, 53, 7, 8, {}); } for (const X of [c - 17, c + 13]) { p.rect(X, b - 36, 5, 35, RAMP.white[3]); p.rect(X, b - 36, 2, 35, RAMP.white[5]); p.rect(X + 4, b - 36, 1, 35, RAMP.white[1]); } p.rect(c - 20, b - 41, 41, 6, RAMP.white[4]); p.rect(c - 20, b - 41, 41, 1, RAMP.white[5]); p.rect(c - 20, b - 35, 41, 1, RAMP.white[1]); doorAt(p, g, c - 9, b - 31, 18, 29, RAMP.red); p.rect(c - 14, b - 2, 29, 3, RAMP.stone[5]); chimney(p, 46, 18, 22); chimney(p, 128, 18, 22); return { smoke: [133, 18] }; }, { win: [[-64, -44], [64, -44], [-26, -44], [26, -44]] });
/* 무너진 집 */
bld('ruined_house', 'Ruined house', 100, 82, [84, 36], (p, g, c, b) => { const top = x => b - 30 - 24 * vnoise(x / 9, 3, 4) + (Math.abs(x - 50) < 9 ? 6 : 0); for (let x = 8; x < 92; x++) for (let y = Math.round(top(x)); y < b; y++) { const r = y >> 2, u = x + (r & 1) * 4, q = hash(u >> 3, r, 6); p.set(x, y, RAMP.stone[y % 4 === 3 || u % 8 === 7 ? 1 : q > 0.72 ? 4 : q < 0.2 ? 2 : 3]); } for (const [X, h, a] of [[20, 40, 0.5], [44, 50, -0.35], [72, 44, -0.6]]) for (let i = 0; i < h; i++) { p.rect(X + i * a, b - 26 - i, 4, 1, RAMP.wood[2]); p.set(X + i * a, b - 26 - i, RAMP.wood[4]); p.set(X + 3 + i * a, b - 26 - i, RAMP.wood[0]); } for (let j = 0; j < 27; j++) p.rect(c - 7, b - 27 + j, 14, 1, j < 2 ? RAMP.wood[3] : RAMP.stone[0]); for (const X of [18, 70]) { p.rect(X - 1, b - 24, 13, 13, RAMP.stone[5]); p.rect(X, b - 23, 11, 11, RAMP.stone[0]); } for (let i = 0; i < 60; i++) { const X = 9 + hash(i, 1, 3) * 82 | 0, Y = Math.round(top(X)) + (hash(i, 2, 3) * 12 | 0); p.rect(X, Y, 2, 2, RAMP.leaf[2 + (i % 3)]); } for (let i = 0; i < 9; i++) rock(p, 8 + i * 10.5, b - 3, 4 + hash(i, 1, 8) * 3, 3.5, RAMP.stone, i); }, { line: RAMP.stone[0] });
/* 눈 덮인 지붕 */
obj('cottage_snow', 'Buildings', 'Snowy cottage', eaveCottage('snow', 12, 'red', 'red'), { ...BLD, solid: [94, 40], win: wl([-23, 22, 0], -26) }); obj('gable_snow', 'Buildings', 'Snowy gabled house', gableCottage('snow', 24, 'blue'), { ...BLD, solid: [80, 42], win: [[-24, -26], [25, -26], [0, -54]] });
/* 먼저 있던 집 가운데 문이 옆에 있는 것 */
OBJ.cottage_thatch.door = -19;
/* ───────── 지형 목록 TER: 글자 하나 = 타일 하나. 경계는 픽셀 단위로 자동 연결된다 ─────────
   soft: 경계가 자연스럽게 흐트러짐 / wall: 벽(앞면 24px) / liquid: 물결 / pr: 높을수록 위에 덮인다 */
const TER = {}, TID = []; const ter = (ch, id, cat, name, px, o = {}) => { const t = { ch, id, cat, name, px, pr: 5, soft: false, n: TID.length, ...o }; TER[id] = t; TID.push(t); };
const byChar = c => TID.find(t => t.ch === c);
const GRASS_TILES = []; { const tufts = [['..5..', '.4.4.', '4.3.2'], ['.5.', '4.2'], ['5...5', '.4.4.', '.2.2.'], ['.4', '32']]; for (let v = 0; v < 6; v++) { const t = new Int8Array(256), n = [2, 3, 1, 4, 2, 0][v]; for (let i = 0; i < n; i++) { const tf = tufts[hash(i, v, 11) * 4 | 0], ox = 1 + hash(i, v, 12) * 10 | 0, oy = 1 + hash(i, v, 13) * 11 | 0; tf.forEach((r, j) => { for (let k = 0; k < r.length; k++) if (r[k] !== '.') t[(oy + j) * 16 + ox + k] = +r[k]; }); } for (let i = 0; i < 5; i++) t[(hash(i, v, 14) * 256) | 0] = hash(i, v, 15) > 0.5 ? 2 : 4; GRASS_TILES.push(t); } }
const E2 = (x, y, s) => hash((x + ((y >> 1) & 1)) >> 1, y >> 1, s);
const grassy = (R, off = 0) => (x, y) => { const v = GRASS_TILES[hash(x >> 4, y >> 4, 3) * 6 | 0][(y & 15) * 16 + (x & 15)], n = vnoise(x / 34, y / 26, 21) * 0.7 + vnoise(x / 11, y / 9, 22) * 0.3 + (E2(x, y, 8) - 0.5) * 0.1; let t = (v || 3) + off; if (n > 0.62) t++; else if (n < 0.34) t--; return R[clampi(t, 1, R.length - 1)]; };
const speck = (R, base, seed, k = 0.93) => (x, y) => { const e = E2(x, y, seed), n = vnoise(x / 26, y / 18, seed) + (e - 0.5) * 0.12; let t = base; if (n > 0.66) t++; else if (n < 0.3) t--; const q = hash(x, y, seed + 1); if (q > k + 0.04) t = Math.max(0, t - 2); else if (q > k) t++; return R[clampi(t, 0, R.length - 1)]; };
const slabs = (R, w, h, seed, o = {}) => (x, y) => { const j = Math.floor(y / h), ox = (o.stag !== 0 && j & 1 ? w >> 1 : 0), i = Math.floor((x + ox) / w), u = (x + ox) - i * w, v = y - j * h, q = hash(i, j, seed); if (u === w - 1 || v === h - 1) return o.moss && E2(x, y, seed) > 0.72 ? RAMP.leaf[2] : R[0]; let t = (o.base || 3) + (q > 0.78 ? 1 : q < 0.24 ? -1 : 0); if (v === 0 || u === 0) t++; else if (v === h - 2 || u === w - 2) t--; if (o.crack && q > 0.86 && Math.abs(u - w / 2 + (v >> 1) - 2 + (hash(v >> 1, i, 4) * 3 | 0)) < 1) t = 1; if (hash(x, y, seed + 2) > 0.965) t--; if (o.moss && vnoise(x / 9, y / 7, seed) > 0.72 && E2(x, y, 5) > 0.35) return RAMP.leaf[E2(x, y, 6) > 0.6 ? 3 : 2]; return R[clampi(t, 1, R.length - 1)]; };
const planks = (R, seed) => (x, y) => { const j = Math.floor(y / 6), q = hash(j, 1, seed), off = q * 40 | 0, i = Math.floor((x + off) / 38), u = x + off - i * 38, v = y - j * 6, k = hash(i, j, seed + 1); if (v === 5) return R[1]; if (u === 0) return R[1]; let t = k > 0.7 ? 4 : k < 0.25 ? 2 : 3; if (v === 0) t++; if (hash((x + off) >> 3, y, seed + 2) > 0.82) t--; if ((u === 2 || u === 36) && v === 2) t = 1; return R[clampi(t, 1, R.length - 1)]; };
const checker = (A1, B1, s = 8) => (x, y) => { const u = x % s, v = y % s, a = ((x / s | 0) + (y / s | 0)) & 1, R = a ? A1 : B1; return R[u === 0 || v === 0 ? 5 : u === s - 1 || v === s - 1 ? 2 : u === 1 && v === 1 ? 5 : 4]; };
const plush = R => (x, y) => { const m = (Math.abs((x % 16) - 8) + Math.abs((y % 16) - 8)); return R[m < 2 ? 5 : m === 5 ? 4 : (x + y) & 1 ? 3 : (hash(x, y, 3) > 0.9 ? 2 : 3)]; };
/* 돌 하나하나의 가운데를 정하고, 가장 가까운 돌과 그다음 돌까지의 거리 차이를 잰다.
   돌의 자리는 늘 같으므로 크기마다 한 번만 계산해 둔다. 같은 점을 이어서 물으면 바로 답한다 */
const STONE_AT = {}; const stoneGrid = (w, h) => STONE_AT[w * 100 + h] || (STONE_AT[w * 100 + h] = { i: new Int32Array(65536).fill(1 << 30), j: new Int32Array(65536), x: new Float64Array(65536), y: new Float64Array(65536) });
const worley = (x, y, CW0, CH0) => {
  const o = worley; if (o.qx === x && o.qy === y && o.qw === CW0) return; o.qx = x; o.qy = y; o.qw = CW0;
  const S = stoneGrid(CW0, CH0), cj = Math.floor(y / CH0), ci = Math.floor(x / CW0 - (cj & 1) * 0.5); let b1 = 1e9, b2 = 1e9, at = 0;
  for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) {
    const k = (j & 255) << 8 | i & 255; if (S.i[k] !== i || S.j[k] !== j) { S.i[k] = i; S.j[k] = j; S.x[k] = (i + (j & 1) * 0.5 + 0.22 + hash(i, j, 31) * 0.56) * CW0; S.y[k] = (j + 0.22 + hash(i, j, 32) * 0.56) * CH0; }
    const dx = (x - S.x[k]) * 0.85, dy = (y - S.y[k]) * 1.1, q = dx * dx + dy * dy; if (q < b1) { b2 = b1; b1 = q; at = k; } else if (q < b2) b2 = q;
  }
  o.i = S.i[at]; o.j = S.j[at]; o.x = S.x[at]; o.y = S.y[at]; o.d = Math.sqrt(b2) - Math.sqrt(b1);
};
const cobbleTone = (R, x, y) => { const q = hash(worley.i, worley.j, 33), ux = x - worley.x, uy = y - worley.y; let t = q * 7 % 1 > 0.6 ? 4 : 3; if (-ux - uy * 1.3 > 3) t++; else if (ux + uy * 1.3 > 3) t--; if (hash(x, y, 34) > 0.97) t--; const S = Array.isArray(R[0][0]) ? R[q * R.length | 0] : R; return S[clampi(t, 1, S.length - 1)]; };
const STONES = [RAMP.stone, RAMP.stone, RAMP.stone, RAMP.dirt, RAMP.stone];
RAMP.ash = ['#1a1630', '#2a2440', '#3c3350', '#51445c', '#6b5a68', '#8c7a7c'].map(hexRGB); RAMP.cave = ['#1e1a34', '#302a48', '#463d5c', '#5f5470', '#7d7086', '#a397a2'].map(hexRGB); RAMP.dry = ['#5a4a48', '#7d6a4c', '#9c8850', '#b9a65c', '#d2c070', '#e8da92', '#f6eeb8'].map(hexRGB); RAMP.swampg = ['#1f3540', '#2c4a46', '#3e5f4a', '#557550', '#6f8c56', '#90a562', '#b3bf78'].map(hexRGB); RAMP.magic = ['#241c48', '#38306a', '#4c4a8c', '#5f6cae', '#7c98cc', '#a8cce4', '#d8f2f4'].map(hexRGB);

/* 풀과 흙 */
ter('.', 'grass', 'Ground', 'Grassland', grassy(RAMP.grass), { soft: true, pr: 9 }); ter(',', 'grass_dark', 'Ground', 'Forest floor', grassy(RAMP.grass, -1), { soft: true, pr: 8 }); ter('"', 'grass_dry', 'Ground', 'Dry grass', grassy(RAMP.dry), { soft: true, pr: 8 }); ter('u', 'grass_autumn', 'Ground', 'Leafy ground', (x, y) => { const q = hash(x >> 1, y >> 1, 77); return q > 0.86 ? RAMP.autumn[2 + (q * 100 % 3 | 0)] : grassy(RAMP.dry, -1)(x, y); }, { soft: true, pr: 8 }); ter('m', 'grass_magic', 'Ground', 'Starlit grass', grassy(RAMP.magic), { soft: true, pr: 8 });
ter('d', 'dirt', 'Ground', 'Dirt path', speck(RAMP.dirt, 3, 41), { soft: true, pr: 4 }); ter('f', 'farm', 'Ground', 'Furrows', (x, y) => { const r = y % 16, e = E2(x, y, 51), D = RAMP.dirt; return D[r < 2 ? 1 : r < 4 ? 0 : r < 6 ? 3 : e > 0.85 ? 3 : e < 0.2 ? 1 : 2]; }, { soft: true, pr: 3 }); ter('g', 'mud', 'Ground', 'Swamp mud', grassy(RAMP.swampg, -1), { soft: true, pr: 7 });
ter('s', 'sand', 'Ground', 'Sand', (x, y) => { const w = Math.sin(y * 0.55 + Math.sin(x * 0.06 + y * 0.02) * 3 + vnoise(x / 20, y / 20, 5) * 5), n = vnoise(x / 40, y / 30, 6); const t = w > 0.93 ? 5 : w < -0.95 ? 3 : 4; return RAMP.sand[clampi(t + (n > 0.68 ? 1 : n < 0.3 ? -1 : 0) - (hash(x, y, 7) > 0.985 ? 2 : 0), 1, 6)]; }, { soft: true, pr: 6 });
ter('n', 'snow', 'Ground', 'Snowfield', (x, y) => { const n = vnoise(x / 30, y / 20, 61) + (E2(x, y, 62) - 0.5) * 0.1, q = hash(x, y, 63); return RAMP.snow[q > 0.985 ? 3 : n > 0.6 ? 5 : n < 0.3 ? 3 : 4]; }, { soft: true, pr: 10 }); ter('i', 'ice', 'Ground', 'Ice sheet', (x, y) => { const k = (x + y * 2) % 46, n = vnoise(x / 12, y / 9, 71); worley(x, y, 34, 26); if (worley.d < 0.7) return RAMP.snow[1]; return RAMP.water[k < 3 || k === 6 ? 5 : n > 0.62 ? 5 : 4]; }, { soft: true, pr: 2, slip: true }); ter('a', 'ash', 'Ground', 'Volcanic ash', speck(RAMP.ash, 3, 81, 0.95), { soft: true, pr: 6 }); ter('v', 'lava_rock', 'Ground', 'Hardened lava', (x, y) => { worley(x, y, 15, 11); return worley.d < 1 ? RAMP.red[vnoise(x / 14, y / 12, 3) > 0.5 ? 4 : 2] : cobbleTone(RAMP.ash, x, y); }, { soft: true, pr: 5 }); ter('e', 'cave', 'Ground', 'Cave floor', speck(RAMP.cave, 3, 91, 0.94), { soft: true, pr: 5 }); ter('k', 'gravel', 'Ground', 'Gravel', (x, y) => { worley(x, y, 5, 4); return worley.d < 0.8 ? RAMP.dirt[1] : cobbleTone(STONES, x, y); }, { soft: true, pr: 4 });
/* 길과 바닥 */
ter('p', 'cobble', 'Floors', 'Cobblestone path', (x, y) => { worley(x, y, 9, 7); const e = E2(x, y, 9); return worley.d < 1.25 ? (e > 0.8 ? RAMP.grass[2] : RAMP.dirt[1]) : cobbleTone(STONES, x, y); }, { soft: true, pr: 4, scatter: true });
ter('q', 'brick', 'Floors', 'Brick road', slabs(RAMP.red, 12, 6, 101, { base: 3 })); ter('t', 'plaza', 'Floors', 'Flagstone plaza', slabs(RAMP.stone, 16, 16, 102, { base: 4, stag: 0 })); ter('o', 'dungeon', 'Floors', 'Dungeon floor', slabs(RAMP.cave, 16, 16, 103, { base: 3, stag: 0, crack: 1 })); ter('O', 'ruins', 'Floors', 'Mossy ruins', slabs(RAMP.stone, 16, 16, 104, { base: 3, crack: 1, moss: 1 })); ter('S', 'sandstone', 'Floors', 'Sandstone floor', slabs(RAMP.sand, 16, 8, 105, { base: 3, crack: 1 })); ter('M', 'marble', 'Floors', 'Marble', checker(RAMP.stone, RAMP.snow, 16)); ter('w', 'wood', 'Floors', 'Hardwood floor', planks(RAMP.wood, 111)); ter('W', 'wood_dark', 'Floors', 'Dark hardwood floor', planks([RAMP.wood[0], RAMP.wood[0], RAMP.wood[1], RAMP.wood[2], RAMP.wood[3], RAMP.wood[3]], 112)); ter('c', 'tile', 'Floors', 'Kitchen tile', checker(RAMP.plas.concat([RAMP.plas[4]]), RAMP.teal)); ter('l', 'tatami', 'Floors', 'Straw mat', (x, y) => { const j = y >> 4, i = (x + (j & 1) * 16) >> 5, u = (x + (j & 1) * 16) & 31, v = y & 15; return v === 0 || v === 15 ? RAMP.teal[1] : u === 0 ? RAMP.straw[1] : RAMP.straw[(v & 1 ? 4 : 5) - (hash(x >> 2, y, i) > 0.85 ? 1 : 0)]; }); ter('r', 'carpet_red', 'Floors', 'Red carpet', plush(RAMP.red), { trim: RAMP.straw[4] }); ter('b', 'carpet_blue', 'Floors', 'Blue carpet', plush(RAMP.blue), { trim: RAMP.straw[4] });
/* 다리 */
const plank = (u, v, seed) => { const r = v % 6, pl = v / 6 | 0, q = hash(pl, 1, seed); let t = r === 5 ? 0 : r === 0 ? 5 : q > 0.7 ? 4 : q < 0.25 ? 2 : 3; if (r > 0 && r < 5 && hash(u >> 2, v, 82) > 0.86) t--; return RAMP.wood[Math.max(0, t)]; };
ter('H', 'bridge', 'Water', 'Wooden bridge (down)', (x, y) => plank(x, y, 81), { bridge: 'v' }); ter('=', 'bridge_h', 'Water', 'Wooden bridge (across)', (x, y) => plank(y, x, 83), { bridge: 'h' }); ter('x', 'stone_bridge', 'Water', 'Stone bridge', slabs(RAMP.stone, 10, 8, 84, { base: 4 }), { bridge: 's' });
/* 물 */
ter('~', 'water', 'Water', 'Water', null, { soft: true, pr: 0, liquid: 1, ramp: 'water', solid: true, bank: 'dirt' }); ter('-', 'shallow', 'Water', 'Shallow water', null, { soft: true, pr: 1, liquid: 1, ramp: 'water', shallow: true, bank: 'dirt' }); RAMP.lava = ['#6b1f33', '#a8323a', '#dd5a37', '#f98b3a', '#ffc75a', '#fff3b0'].map(hexRGB); RAMP.swamp = ['#1c3038', '#27443f', '#365a43', '#4c7048', '#6d8c4e', '#a2b565'].map(hexRGB);
ter('^', 'lava', 'Water', 'Lava', null, { soft: true, pr: 0, liquid: 2, ramp: 'lava', solid: true, bank: 'ash' }); ter('%', 'swamp', 'Water', 'Swamp', null, { soft: true, pr: 0, liquid: 3, ramp: 'swamp', solid: true, bank: 'mud' });
/* 벽: front(x, d) d=바닥에서의 높이, top(x, y) */
const brickF = (R, w, h, seed, moss) => (x, d) => { const c = slabs(R, w, h, seed, { base: 3, moss })(x, 480 - d); return d < 3 ? R[1] : c; };
const wal = (ch, id, name, front, top, o = {}) => ter(ch, id, 'Wall', name, null, { wall: { front, top, h: 24 }, solid: true, pr: 20, ...o });
const crag = (R, G) => (x, d) => { const c = vnoise(x / 6, d / 13, 131), k = Math.abs(((x + (hash(x >> 3, 2, 5) * 5 | 0) + (d >> 3)) % 11) - 5); let t = c > 0.62 ? 4 : c < 0.35 ? 2 : 3; if (k === 0) t = 1; else if (k === 1) t++; if (d < 4) t--; if (d > 20 && G) return G[d > 22 || hash(x >> 1, 1, 9) > 0.5 ? 4 : 2]; return R[clampi(t, 1, R.length - 1)]; };
const flat = (R, t) => (x, y) => R[t + (E2(x, y, 141) > 0.9 ? 1 : 0)];
wal('#', 'wall_cave', 'Cave wall', crag(RAMP.cave.slice(1)), flat(RAMP.cave, 0), { soft: true }); wal('B', 'wall_brick', 'Brick wall', brickF(RAMP.red, 10, 5, 121), flat(RAMP.wood, 0)); wal('C', 'wall_castle', 'Castle wall', brickF(RAMP.stone, 14, 8, 122), (x, y) => RAMP.stone[(x >> 3) + (y >> 3) & 1 ? 1 : 0]); wal('D', 'wall_dungeon', 'Dungeon wall', brickF(RAMP.cave.map((c, i) => RAMP.stone[Math.max(0, i - 1)]), 12, 6, 123, 1), flat(RAMP.cave, 0)); wal('P', 'wall_house', 'House wall', (x, d) => d < 5 ? RAMP.wood[d === 4 ? 5 : 3] : d > 21 ? RAMP.wood[d === 22 ? 1 : 4] : RAMP.plas[d > 18 ? 1 : E2(x, d, 5) > 0.94 ? 2 : 3], flat(RAMP.wood, 0)); wal('G', 'wall_green', 'Green wallpaper', (x, d) => d < 7 ? RAMP.wood[d === 6 ? 5 : x % 8 === 0 ? 1 : 3] : d > 21 ? RAMP.wood[d === 22 ? 1 : 4] : d > 19 ? RAMP.teal[1] : (x % 12 === 6 && d % 6 === 2) ? RAMP.straw[5] : RAMP.teal[(x / 6 | 0) & 1 ? 3 : 2], flat(RAMP.wood, 0)); wal('L', 'wall_log', 'Log wall', (x, d) => { const v = d % 6; return RAMP.wood[v === 0 ? 1 : v === 5 ? 5 : v > 3 ? 4 : hash(x >> 3, d / 6 | 0, 6) > 0.8 ? 2 : 3]; }, flat(RAMP.wood, 1));
wal('A', 'cliff', 'Grassy cliff', crag(RAMP.dirt, RAMP.grass), grassy(RAMP.grass, 1), { soft: true }); wal('Y', 'cliff_sand', 'Sandy cliff', crag(RAMP.sand), speck(RAMP.sand, 5, 6), { soft: true }); wal('N', 'cliff_snow', 'Snowy cliff', crag(RAMP.magic, RAMP.snow), (x, y) => TER.snow.px(x, y), { soft: true }); wal('V', 'cliff_ash', 'Volcanic cliff', crag(RAMP.ash), flat(RAMP.ash, 1), { soft: true }); wal('I', 'wall_ice', 'Ice wall', crag(RAMP.snow), flat(RAMP.snow, 2), { soft: true });
wal('J', 'hedge', 'Hedge', (x, d) => { const q = hash(x >> 1, d >> 1, 151); return RAMP.leaf[clampi((q > 0.7 ? 4 : q < 0.3 ? 2 : 3) - (d < 5 ? 1 : 0) + (d > 20 ? 1 : 0), 1, 5)]; }, (x, y) => { const q = hash(x >> 1, y >> 1, 152); return RAMP.leaf[q > 0.7 ? 5 : q < 0.3 ? 3 : 4]; }, { soft: true });
ter(' ', 'void', 'Wall', 'Blank', () => [14, 12, 28], { solid: true, pr: 21 });
/* ───────── 아이템 아이콘 16×16 ───────── 1~5 주색(어두움→밝음), a~e 보조색, w 흰색, K 외곽 */
const ITPL = {}; const T1 = (k, s) => { ITPL[k] = s.trim().split('/'); };
T1('potion', '......cde...../......bcd...../.......ee...../......1235..../.....12345..../....1233445.../...12w3334455../...1w33334445../...1233333445../...1223333345../....12233344.../.....112223....');
T1('flask', '.....bcde...../.....abcd...../......23....../......24....../.....1234...../.....1244...../....122345..../....1w3345..../...12w33345.../...12333345.../..1123333445../..1112222334..'); T1('bottle', '......bc....../......cd....../......34....../......34....../.....2344...../....2w3445..../....2w3345..../....1eeeed..../....1edded..../....1eeeed..../....123345..../....112233....');
T1('shield_r', '....223344..../..2234444455../..23bbbbbb45../.23bdddddcb45./.23bd3344cb45./.2bbd4545dbb4./.2bbd5454dbb4./.23bd4433cb44./.12bcccccbb34./..12bbbbbb33../..1123333333../....112222....'); T1('shield_k', '.ee44444444ee./.e3344554444e./.d3344554443d./.d3bbbeebbb3d./.d3bbbeebbb3d./.d3344554443d./.c2334554432c./..23344544 2../..c233443 2c../...c2333 c.../....c233c..../.....cc.....'.replace(/ /g, '2'));
T1('helm', '......ee....../.....deed...../...22344455.../..2334444455../..2344w44445../.23344444445../.23cccccccc4../.23c1111 114../.223111 1113../..23c..1.c3../..12c....c2../...1......1...'.replace(/ /g, '1')); T1('armor', '..344....445../.23445..55444./.234445554443./.123444444432./..12c3443c21../...bcc44ccb.../...2344w443.../...23444443.../...2cdddddc.../...23344443.../...12333433.../...1122322....'); T1('robe', '....34..45..../...3345.4544../..233444444 4./..2344ee4444./.23344dd44443./.2.344cc443.3./...2344443..../...2cddddc..../..23344w443.../..23344444 3../.122334443 32./.11222233322.'.replace(/ /g, '3'));
T1('boots', '..234...234.../..2345..2345../..cdde..cdde../..2344..2344../..2344..2344../..2344..2344../..23444.23444./.1233444.23444/.1223344.12334/.aaaaaaa.aaaaa'); T1('glove', '....2.3.4...../...23.34.45.../...23.34.45.../...23.34.45.4./...2333444544./...23344w4444./...1233444443./....12334443../....cddddde.../....bcddddd.../.....bbccc....'); T1('ring', '......ee....../.....deee...../.....cddd...../.....2cc3...../...2344445..../..234....45.../..23......4.../..23......4.../..23......4.../..123....34.../...1233344..../.....1223.....'); T1('amulet', '...4......5.../..3........4../..3........4../..23......34../...2.....3..../...22...33..../....2333 3..../......cd....../.....bcde...../....bbcdee..../.....abcd...../......ab......'.replace(/ /g, '.')); T1('cape', '...3eddde4..../..34443344..../..344434445.../..344434445.../.3444434445.../.3444334445.../.34443344455../.34443344455../344433444455../344433444455../233323334444../.22..2223333..');
T1('apple', '.......a.c..../......abcd..../.....a.cd...../...3334.445.../..33444444 5../..34w4444445../..34w44444 4../..2344444444../..2334444443../...23344433.../...12233322.../....11.221....'.replace(/ /g, '4')); T1('bread', '....333444..../...34555544.../..3455c5c554../.34555c5c5544./.3455c5c55544./.34555555 544./.2345555554 3./.1233444443 2./..1222333332../...11111222..'.replace(/ /g, '4')); T1('cheese', '........4445../......445553../....4455553 ../..445555b532../.4444444444 3./.33333b33333 ./.3bb333333b3 ./.3bb3333b333 ./.23333333333 ./.12222222222 .'.replace(/ /g, '2')); T1('meat', '...33344....../..3444554...../.344555554..../.344w55554..../3444w555543.../34444555443.../34444444433.../.3344444333.../..23333333de../...2222222.de./..........dde./...........deee/...........eedd'); T1('fish', '........3...../......3344..3./....33444 5.34/..34w45555434 /.3K44555554 4./.33445555434 4/..334455 43.34/....22333...2./......22......'.replace(/ /g, '4')); T1('shroom', '.....3344...../...33444445.../..34ww444445../..34ww44w44 5./.334444444 44./.2333334444 3./..222cddd222../....ccdde...../....bcdde...../....bccdd...../.....bbcc.....'.replace(/ /g, '4')); T1('herb', '.....45...4.../....445.445.../...3445445..../..34445445.4../...3 4445445../.....34454..../..3.3444...../..3443 45..../...3444 4..../.....2cc...../......b.....'.replace(/ /g, '4')); T1('carrot', '....b..c.d..../.....bccd...../..b.bccd.d..../...bbcddd...../.....2345...../.....23445..../....12344...../....1234 5..../.....2344...../.....1234...../......123...../......12....../.......1......'.replace(/ /g, '4')); T1('egg', '.....455....../....45555...../...4555554..../...45w55544.../..45ww555443../..45w5555443../..4555555443../..4555554433../..3455544432../...34444332.../....333322....'); T1('cake', '.......r....../......rrr...../....wwwww wwe./..wwwwwwwwww../.eeeeeeeeeeee./.344444444444./.3cccccccccc4./.344444444444./.233333333333./.122222222222.'.replace(/r/g, '3').replace(/ /g, 'w')); T1('soup', '....w...w...../.....w...w..../....w...w...../..eeeeeeeeee../.e4454445444e./.d3344544433d./.deeeeeeeeeed./..cddddddddd../..bccddddddc../...bbccccc.../....abbbb.....');
T1('key', '....3445....../...34..45...../...34..45...../...3445 4...../....334......./.....34......./.....34......./.....34.5....../.....3445....../.....34......./.....34455...../.....23.2......'.replace(/ /g, '4')); T1('coin', '....334455..../...34555554.../..3455555545../..345533555 5./..345535555 5./..345533555 4./..345535554 4./..234555544 3./...2344444 .../....122233....'.replace(/ /g, '4')); T1('bag', '.....2..3...../....23.34...../.....234....../....cdddd...../.....2334...../...22334445.../..2334444 445./..233444dd445./..23344cddc44./..1233344444 ./..11223333 3./....111222....'.replace(/ /g, '4')); T1('gem', '...3344455..../..334445555.../.33344455w55../.222334 44333./..22233444 33./...2223344 3../....22334 3.../.....2234...../......22......'.replace(/ /g, '4')); T1('orb', '....223344..../...23344455.../..23w44444 5../..2w44445544../..23444455 4../..12344445 4../..12334444 3../...1223333 .../....cdddd..../...bccddde...'.replace(/ /g, '4')); T1('ore', '.....bbccd..../...bbcccddd.../..bcc34ccdde../..bc3455cddd../.bbcc33cc34dd./.bbccccc3455d./.abbbcccc33cc./.aabb34bbcccc./..ab334bbbcb../...aabbabb....'); T1('ingot', '....3444445.../...345555544../..3455w5554 3./.33444444433 ./.23333333332 ./.2333333333 2./..222222222...'.replace(/ /g, '2')); T1('logs', '.....cddc...../....d3443d..../....c4554c..../....c4354c..../.....c33c...../..cddc..cddc../.d3443dd3443d./.c4554cc4554c./.c4354cc4354c./..c33c..c33c..'); T1('feather', '..........55../........5554../......5545 4../.....5544543../....55445443../....5445443.../...544544 3.../...54 5443..../...4544 3...../...454322....../..3c........../..c.........../.c............'.replace(/ /g, '4')); T1('bone', '..55......4.../.5555....454../.45555..4544../..445555 44..../....45554....../....455 5...../...4455555..../.454..44555.../.4444...4454../..34.....44...'.replace(/ /g, '5')); T1('shell', '.....3444...../...34155143.../..3441551443../.344155551443./.341444444144./34111444411144/34441555514444/34441555514443/23344111143332/.222333333222./.ccdccddccdcc./..bb......bb..'); T1('fang', '.bcccccccb..../.bddddddcb..../..3444555...../..34455555..../...34455555.../...34455555.../....3445555.../.....344555.../......34455.../.......3445.../.......3344.../........334.../........33....'); T1('leaf', '.........445../......344 55../....3344554.../...33445544.../..334455 43.../..33455443..../..2344 432..../..23c4322...../..2c222......./..c.........../.c............'.replace(/ /g, '4')); T1('silk', '...2344443..../..cccccccccc../...34w44443.../...2333 3332../...3444w444.../...233333 3.../...34w44443.../...2333 332.../..bcccccccc b./...bbbbbbb....'.replace(/ /g, '3')); T1('jelly', '.....3344...../...33444455.../..34w4444445../..3w44444445../.334444444444./.234444444443./.223444444332./..12233 33322./....1112222...'.replace(/ /g, '3'));
T1('scroll', '..cdee....de../.cdeeeeeeede../.bcdeeeeeee.../..beeccccee.../...eeeeeee..../...ebbbbee..../...eeeeeee..../..eebbbbeee.../..eeeeeeedee../.cdeeeeeeeed../.bccdddddddc../...bbbbbbb....'); T1('book', '...2333333444./..2334444444 4./..2344dd4444 4./..234deed444 4./..234deed444 4./..2344dd4444 4./..2344444444 4./..2333333333 3./..1eeeeeeeee ./..2wwwwwwwww ./...111111111..'.replace(/ /g, '3')); T1('letter', '............../.eeeeeeeeeeee./.edeeeeeeeede./.eedeeeeeedee./.eeedeeeedeee./.eeeed33deeee./.eeee3443eeee./.eeeee33eeeee./.deeeeeeeeeee./.cddddddddddd.'); T1('map', '..eed..eee..../.eeeed.eeeed../.e3eeddeeeed../.e33edde.4ed../.ee3eddee4ed../.eec.ddec4 d../.eeecddeceed../.eeeddceeeed../.eeedd2eeeed../..ddcc.ddddd../......cc......'.replace(/ 4/g, 'e4').replace(/ /g, 'e')); T1('lantern', '......44....../.....4..4...../....334445..../...33344445.../....c.ee.d..../...ceewweed.../...cewwwwed.../...cewwwwed.../...cdewwed d../....ccddd...../...23344445.../...12223334...'.replace(/ /g, '.')); T1('bomb', '.........de.../........c.wd../.......c..de../.....2233...../....223344..../...22w34444.../...2w344445.../...22344445.../...12333444.../....122333..../.....1122.....'); T1('hourglass', '..cdddddde..../...2.eee4...../...2dddd4...../...22ddd4...../....2dd4....../.....24......./....2.d4....../...2..d.4...../...2.ddd4...../...2dddd4...../..cdddddde..../..bccccccd....'); T1('bell', '......cd....../.....3445...../....334455..../....34w445..../...334w4445.../...33444445.../...33444445.../..2334444445../..2223333334../......bc....../......ab......'); T1('heart', '..334...445.../.34w44.44455../.3w4444444445./.34444444444 ./.23444444444 ./..234444444 ../...2344444 .../....23444 ..../.....234 ...../......2......'.replace(/ /g, '3')); T1('star', '......45....../......45....../.....3445...../.4444445555 5./..3344w4455../...33444 5..../...33444 5..../...334.3455.../..23......34../..2........3..'.replace(/ /g, '5')); T1('flute', '..........44../.........4555./........45c5../.......4555.../......45c5..../.....4555...../....45c5....../...4555......./..dcc........./..cb..........'); T1('lamp_oil', '......33....../..4..3443...../.4.4334454..../.4.33444455 4./..4344w44443../...3344443..../....23 32...../.....33......./....2334......'.replace(/ /g, '3')); T1('crown', '..5...55...5../..54.5445.45../..3444dd4445../..344ddcd444../..3444dc4444../..3334444444../..2222333333../..2c222c222c../..1111222222..'); T1('scale', '.....3455...../...33445544.../..33445w5444../..3344555443../..2334454433../..2233444332../...22334332.../....223332..../.....2232...../......22......');
T1('cone', '.....bccd...../.....abbc...../......34....../......34....../.....2445...../.....2445...../....234445..../....2w4445..../...23w44445.../..2334444445../.233334444445./.122233333334./..1112222223..'); T1('cone_big', '....bccccd..../....abbbbc..../.....3ee4...../....2eeee5..../....2eeee5..../...23eeee45.../..23w4444445../..2ww44444445./.23w444554445./.234445w54445./.234444554445./.123344444444./..1222333333..');
/* 현대 물건 */
T1('phone', '....111111..../...12222221.../...1eeeeee1.../...1edddde1.../...1eddcce1.../...1edcccd1.../...1ecccdd1.../...1eddddd1.../...1eeeeee1.../...1eewwee1.../...1222w221.../....111111....'); T1('cup_food', '.........cc.cc/........cc.cc./..eeeee.cccc../.edddddeecc.../.55e55e5e55e../.e55e55e55ee../.wwwwwwwwwww../.33333333333../..3wwwwwww3.../..344444443.../..3444e4443.../...3444443..../...3333333..../....22222.....'); T1('rice', '......ww....../.....wwww...../....wwwwww..../....wwwwwd..../...wwwwwwwd.../...wwwwwwwd.../..wwww11wwwd../..www1221wwd../.wwww1221wwwd./.wwww1221wwdd./.dwww1111wddd./..dddddddddd..'); T1('buds', '.3444....4443./344544..444544/345544..445544/.3444....4443./..3dd....dd3../...dd....dd.../...dd....dd.../...dd....dd.../....dd..dd..../.....dddd...../......dd....../......dd....../.....3443...../.....3443.....'); T1('idcard', '......33....../.....3..3...../....3....3..../...33....33.../..wwwwwwwwww../..w44444444w../..wwwwwwwwww../..wdcdwbbbbw../..wcccwbbbww../..wdcdwbbbbw../..wbbbwbbwww../..wwwwwwwwww..'); T1('lighter', '.....wd......./....wddd....../....ddcd....../.....cb......./....eeeee...../....eddde...../....34445...../....34445...../....344w5...../....34445...../....34445...../....23334...../....11111.....'); T1('can', '....eeeeee..../...edddddeee.../...bcddddcb.../...34444445.../...3444w445.../...344ww445.../...34wwww45.../...344ww445.../...344w4445.../...34444445.../...bcddddcb.../....bbbbbb....'); T1('flashlight', '.........55.../........5w55../.......55w55../......3555455../.....333555.../....1234335..../...123443...../..123443....../.123w43......./.12343......../..123........./...1..........');
T1('hat', '.......34...../......345...../.....3445...../....23445...../....2344455..../...2344445..../...23444455.../..bcccddddd.../.2344444444455./2344444444444455/.1223333333332.'); T1('hood', '......34....../.....3445...../....344445..../...34444445.../..3444444445../..344cccc445../.344caaaac445./.344aaaaaa445./.344aaaaaa445./.2344aaaa4445./.23344cc44444./..2334dd44443../...233..4443...'); T1('quiver', '...e..e..e..../..eee.ee.eee../...d..d..dee../...d..d..d..../...cddddddc.../...34444455.../...33444455.../...2cdddddc.../...23344445.../...23344445.../...22334444.../....2cdddc..../.....2233.....');
/* 무기는 대각선으로 그린다: u=길이 방향, v=두께 */
const DW = { sword: (u, v, R, Q) => u > 5.4 && u < 19 && Math.abs(v) < (u > 17 ? (19 - u) * 0.9 : 1.6) ? R[v < 0 ? 5 : 3] : u > 4 && u <= 5.4 && Math.abs(v) < 3.6 ? Q[v < 0 ? 5 : 3] : u > 0.5 && u <= 4 && Math.abs(v) < 1 ? Q[2] : null, great: (u, v, R, Q) => u > 5.4 && u < 20 && Math.abs(v) < (u > 17 ? (20 - u) * 0.9 : 2.5) ? (Math.abs(v) < 0.6 ? R[2] : R[v < 0 ? 5 : 4]) : u > 4 && u <= 5.4 && Math.abs(v) < 4.2 ? Q[v < 0 ? 5 : 3] : u > 0 && u <= 4 && Math.abs(v) < 1 ? Q[2] : null, dagger: (u, v, R, Q) => u > 7 && u < 15 && Math.abs(v) < (u > 12.5 ? (15 - u) * 0.8 : 1.6) ? R[v < 0 ? 5 : 3] : u > 5.6 && u <= 7 && Math.abs(v) < 2.8 ? Q[4] : u > 2 && u <= 5.6 && Math.abs(v) < 1 ? Q[2] : null, spear: (u, v, R, Q) => u > 14.5 && u < 20 && Math.abs(v) < (20 - u) * 0.55 ? R[v < 0 ? 5 : 3] : u > 0 && u <= 14.5 && Math.abs(v) < 0.95 ? Q[v < 0 ? 4 : 2] : null, axe: (u, v, R, Q) => v < -0.8 && v > -6.4 && u > 10.5 + Math.abs(v + 6) * 0.35 && u < 18.6 - Math.abs(v + 6) * 0.3 ? R[v < -5 ? 5 : v < -3 ? 4 : 3] : v > 0.8 && v < 2.8 && u > 13 && u < 16.4 ? R[3] : u > 0 && u < 18 && Math.abs(v) < 0.95 ? Q[v < 0 ? 4 : 2] : null, hammer: (u, v, R, Q) => u > 12.5 && u < 18 && Math.abs(v) < 5 ? R[u > 16.6 ? 5 : v < -3 ? 5 : v < 1 ? 4 : v < 3 ? 3 : 2] : u > 0 && u <= 12.5 && Math.abs(v) < 0.95 ? Q[v < 0 ? 4 : 2] : null, pick: (u, v, R, Q) => Math.abs(Math.hypot(u - 5, v) - 11.5) < 1.5 && u > 8 && Math.abs(v) < 8 ? R[v < -3 ? 5 : v < 3 ? 4 : 3] : u > 0 && u < 16 && Math.abs(v) < 0.95 ? Q[v < 0 ? 4 : 2] : null, staff: (u, v, R, Q) => { const d = Math.hypot(u - 14.6, v); return d < 3.7 ? R[d < 1.2 && v < 0.4 ? 5 : v < 0.6 ? 5 : 3] : d < 4.9 && u < 14.4 ? Q[v < 0 ? 5 : 3] : u > 0 && u < 13 && Math.abs(v) < 1.15 ? Q[v < 0 ? 4 : 2] : null; },
  staff_flame: (u, v, R, Q) => { const q = (u - 9.5) / 10.5, w = 4.3 * Math.sin(Math.min(1, Math.max(0, q)) * 2.9) * (1 - q * 0.35), c = v + Math.sin(u * 0.9) * 0.8; return q > 0 && q < 1 && Math.abs(c) < w ? R[Math.abs(c) < w * 0.38 && q < 0.6 ? 5 : Math.abs(c) < w * 0.72 ? 4 : 2] : u > 8 && u < 10.5 && Math.abs(v) < 2.4 ? RAMP.straw[v < 0 ? 5 : 3] : u > 0 && u < 10 && Math.abs(v) < 1.15 ? Q[v < 0 ? 4 : 2] : null; },
  scepter: (u, v, R, Q) => { const x = u - 14.2, a = Math.abs(x), b = Math.abs(v); return b < 1.3 && x > -4.4 && x < 5 || a < 1.3 && b < 4.2 ? (Math.hypot(x, v) < 1.6 ? R[5] : R[v < 0.4 ? 4 : 2]) : Math.abs(Math.hypot(x, v) - 3.4) < 0.75 ? R[v < 0 ? 5 : 3] : u > 0 && u < 10 && b < 1.15 ? Q[v < 0 ? 5 : 3] : null; },
  staff_moon: (u, v, R, Q) => { const x = u - 14, d = Math.hypot(x, v), e = Math.hypot(x - 1.6, v + 1.6); return d < 4.8 ? e > 3.3 ? RAMP.straw[v < 1 ? 5 : 4] : e < 1.1 ? R[5] : R[2] : d < 5.7 ? R[v < 0 ? 4 : 3] : u > 0 && u < 9 && Math.abs(v) < 1.15 ? Q[v < 0 ? 5 : 2] : null; },
  wand: (u, v, R, Q) => { const x = u - 14.4, d = Math.hypot(x, v), a = Math.atan2(v, x); return d < 3.3 + 1.7 * Math.cos(a * 5) ? R[v < 0.3 ? 5 : 3] : u > 1 && u < 12 && Math.abs(v) < 1.15 ? Q[v < 0 ? 5 : 3] : null; }, bow_long: (u, v, R, Q) => Math.abs(Math.hypot(u - 10, v - 6.4) - 10.4) < 1.35 && v < 3.4 ? (u > 8.6 && u < 11.4 ? Q[4] : R[v < -2.6 ? 5 : u > 10 ? 4 : 3]) : Math.abs(v - 2.7) < 0.5 && u > 0.5 && u < 19.5 ? RAMP.stone[6] : null, bow: (u, v, R, Q) => Math.abs(Math.hypot(u - 10, v - 5) - 8.6) < 1.15 && v < 3 ? R[v < -2 ? 5 : u > 10 ? 4 : 3] : Math.abs(v - 2.4) < 0.5 && u > 2 && u < 18 ? Q[5] : null, rod: (u, v, R, Q) => u > 0 && u < 5 && Math.abs(v) < 1.2 ? Q[2] : u >= 5 && u < 20 && Math.abs(v) < 0.75 ? R[4] : u > 3 && u < 5.5 && v > 0 && v < 3.4 ? Q[4] : null };
const IRAMP = { ...RAMP, steel: RAMP.iron, gold: RAMP.straw, bronze: RAMP.wood, white: RAMP.snow.slice(1), black: RAMP.ash.map((c, i) => RAMP.iron[Math.max(0, i - 1)]), emerald: RAMP.teal, purple: RAMP.violet, meat: RAMP.red };
function drawIcon(t, A1, B1) { if (SKI[t] && ELEM[A1]) return drawSkill(t, A1); const p = new Px(16, 16), R = IRAMP[A1] || RAMP[A1], Q = IRAMP[B1 || 'wood'] || RAMP[B1]; if (DW[t]) { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const u = (x + (15 - y)) * 0.7071, v = (x - (15 - y)) * 0.7071, c = DW[t](u, v, R, Q); if (c) p.set(x, y, c); } } else { const r = ITPL[t], h = r.length, w = Math.max(...r.map(s => s.length)), ox = (16 - w) >> 1, oy = (16 - h) >> 1; r.forEach((s, j) => { for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '.') continue; const n = '12345'.indexOf(c), m = 'abcde'.indexOf(c); p.set(i + ox, j + oy, n >= 0 ? R[n + 1] || R[R.length - 1] : m >= 0 ? Q[m + 1] || Q[Q.length - 1] : c === 'w' ? RAMP.stone[6] : BLACK); } }); } p.outline(R[0], R[0]); return p.canvas(); }
const ITEM = {}, icoCache = {}; const itemIcon = id => icoCache[id] || (icoCache[id] = drawIcon(...ITEM[id].icon)); const itm = (id, name, icon, o) => { ITEM[id] = { id, name, icon, price: 10, kind: 'etc', desc: '', ...o }; lz(ITEM[id], 'name', 'desc'); };
/* use: 쓰면 생기는 일 / slot: 장비 칸 / 나머지는 재료와 중요한 물건 */
const U = (hp, mp) => ({ kind: 'use', use: { hp, mp } });
[['potion', 'Potion', 'potion', 'red', 'wood', { ...U(20), price: 12, desc: 'Restores 20 HP' }], ['potion_big', 'Large Potion', 'flask', 'red', 'wood', { ...U(60), price: 40, desc: 'Restores 60 HP' }], ['ether', 'Ether', 'cone', 'blue', 'wood', { ...U(0, 15), price: 18, desc: 'Restores 15 MP' }], ['ether_big', 'Large Ether', 'cone_big', 'blue', 'wood', { ...U(0, 40), price: 55, desc: 'Restores 40 MP' }], ['elixir', 'Elixir', 'flask', 'gold', 'wood', { ...U(999, 999), price: 300, desc: 'Fully restores HP and MP' }], ['antidote', 'Antidote', 'bottle', 'teal', 'wood', { ...U(8), price: 10, desc: 'Bitter, but it settles the stomach' }], ['wine', 'Wine', 'bottle', 'purple', 'wood', { ...U(5, 5), price: 20, desc: 'For grown-ups only' }], ['apple', 'Apple', 'apple', 'red', 'leaf', { ...U(6), price: 3, desc: 'Crisp. Restores 6 HP' }], ['apple_green', 'Green Apple', 'apple', 'leaf', 'teal', { ...U(5), price: 3, desc: 'Tart. Restores 5 HP' }], ['apple_gold', 'Golden Apple', 'apple', 'gold', 'leaf', { ...U(100), price: 200, desc: 'It gleams. Restores 100 HP' }], ['bread', 'Bread', 'bread', 'straw', 'wood', { ...U(12), price: 6, desc: 'Restores 12 HP' }], ['cheese', 'Cheese', 'cheese', 'straw', 'red', { ...U(14), price: 9, desc: 'Restores 14 HP' }], ['meat', 'Meat', 'meat', 'red', 'stone', { ...U(25), price: 14, desc: 'Restores 25 HP' }], ['fish', 'Fish', 'fish', 'blue', 'wood', { ...U(15), price: 8, desc: 'Restores 15 HP' }], ['fish_red', 'Red Fish', 'fish', 'red', 'wood', { ...U(22), price: 16, desc: 'Restores 22 HP' }], ['egg', 'Egg', 'egg', 'plas', 'straw', { ...U(7), price: 4, desc: 'Restores 7 HP' }], ['cake', 'Strawberry Cake', 'cake', 'red', 'plas', { ...U(40, 10), price: 45, desc: 'Tastes like a special day' }], ['soup', 'Pumpkin Soup', 'soup', 'straw', 'wood', { ...U(30), price: 18, desc: 'Warm. Restores 30 HP' }],
['mushroom', 'Cap Shroom', 'shroom', 'red', 'plas', { price: 5, desc: 'Used in cooking and medicine' }], ['mushroom_blue', 'Blue Mushroom', 'shroom', 'blue', 'plas', { price: 9, desc: 'Glows faintly at night' }], ['herb', 'Herb', 'herb', 'leaf', 'wood', { ...U(8), price: 5, desc: 'Restores 8 HP. A medicine ingredient' }], ['carrot', 'Carrot', 'carrot', 'red', 'leaf', { ...U(5), price: 3, desc: 'Restores 5 HP' }],
['sword_wood', 'Wooden Sword', 'sword', 'wood', 'wood', { kind: 'equip', slot: 'weapon', atk: 2, price: 15, desc: 'For practice' }], ['sword', 'Iron Sword', 'sword', 'steel', 'gold', { kind: 'equip', slot: 'weapon', atk: 5, price: 80, desc: 'A trusty sword' }], ['sword_gold', 'Golden Sword', 'sword', 'gold', 'red', { kind: 'equip', slot: 'weapon', atk: 9, price: 260, desc: 'A shiny sword' }], ['sword_ice', 'Frost Sword', 'sword', 'blue', 'white', { kind: 'equip', slot: 'weapon', atk: 13, price: 520, desc: 'The blade is cold' }], ['sword_fire', 'Flame Sword', 'great', 'red', 'gold', { kind: 'equip', slot: 'weapon', atk: 17, price: 800, desc: 'A burning greatsword' }], ['greatsword', 'Greatsword', 'great', 'steel', 'red', { kind: 'equip', slot: 'weapon', atk: 11, price: 380, desc: 'Heavy' }], ['dagger', 'Dagger', 'dagger', 'steel', 'wood', { kind: 'equip', slot: 'weapon', atk: 3, price: 35, desc: 'Light and quick' }], ['spear', 'Spear', 'spear', 'steel', 'wood', { kind: 'equip', slot: 'weapon', atk: 7, price: 140, desc: 'Long reach' }], ['axe', 'Axe', 'axe', 'steel', 'wood', { kind: 'equip', slot: 'weapon', atk: 8, price: 170, desc: 'Cuts trees too' }], ['hammer', 'Hammer', 'hammer', 'stone', 'wood', { kind: 'equip', slot: 'weapon', atk: 9, price: 210, desc: 'For tough enemies' }], ['bow', 'Bow', 'bow', 'wood', 'white', { kind: 'equip', slot: 'weapon', atk: 6, arms: 'bow', price: 120, desc: 'A ranger\'s bow' }], ['bow_short', 'Short Bow', 'bow', 'straw', 'white', { kind: 'equip', slot: 'weapon', atk: 2, arms: 'bow', price: 15, desc: 'Light enough for anyone to draw' }], ['bow_long', 'Longbow', 'bow_long', 'wood', 'gold', { kind: 'equip', slot: 'weapon', atk: 10, arms: 'bow', price: 320, desc: 'As tall as its owner' }], ['bow_wind', 'Gale Bow', 'bow_long', 'emerald', 'gold', { kind: 'equip', slot: 'weapon', atk: 15, spd: 4, arms: 'bow', price: 780, desc: 'The string hums like the wind' }], ['staff_oak', 'Apprentice Staff', 'staff', 'blue', 'wood', { kind: 'equip', slot: 'weapon', atk: 1, mat: 2, arms: 'staff', price: 15, desc: 'For a first lesson' }], ['staff_moon', 'Moon Staff', 'staff_moon', 'blue', 'purple', { kind: 'equip', slot: 'weapon', atk: 4, mat: 14, arms: 'staff', price: 820, desc: 'It shines brighter at night' }], ['scepter', 'Silver Scepter', 'scepter', 'steel', 'wood', { kind: 'equip', slot: 'weapon', atk: 3, mat: 6, def: 2, arms: 'staff', price: 270, desc: 'Blessed to guard its bearer' }], ['scepter_sun', 'Sun Scepter', 'scepter', 'gold', 'red', { kind: 'equip', slot: 'weapon', atk: 4, mat: 11, def: 4, arms: 'staff', price: 790, desc: 'Warm as noon' }], ['staff', 'Wooden Staff', 'staff', 'teal', 'wood', { kind: 'equip', slot: 'weapon', atk: 3, mat: 4, price: 110, desc: 'Strengthens magic' }], ['staff_fire', 'Flame Staff', 'staff_flame', 'fire', 'wood', { kind: 'equip', slot: 'weapon', atk: 4, mat: 9, price: 380, desc: 'Greatly strengthens magic' }], ['wand', 'Star Wand', 'wand', 'gold', 'purple', { kind: 'equip', slot: 'weapon', atk: 2, mat: 7, price: 260, desc: 'Small but strong' }],
['quiver', 'Quiver', 'quiver', 'wood', 'white', { kind: 'equip', slot: 'shield', atk: 2, crit: 3, arms: 'bow', price: 150, desc: 'Arrows within easy reach' }], ['tome', 'Spellbook', 'book', 'purple', 'gold', { kind: 'equip', slot: 'shield', mat: 1, maxmp: 8, arms: 'staff', price: 150, desc: 'The margins are full of notes' }], ['hat', 'Wizard Hat', 'hat', 'purple', 'gold', { kind: 'equip', slot: 'head', def: 1, mat: 1, arms: 'staff', price: 130, desc: 'The brim is a little too wide' }], ['hood', 'Ranger Hood', 'hood', 'emerald', 'wood', { kind: 'equip', slot: 'head', def: 1, crit: 4, price: 130, desc: 'Keeps the sun out of your eyes' }], ['coat', 'Ranger Coat', 'armor', 'emerald', 'wood', { kind: 'equip', slot: 'body', def: 4, spd: 5, price: 260, desc: 'Quiet and easy to run in' }], ['vestment', 'Vestment', 'robe', 'white', 'gold', { kind: 'equip', slot: 'body', def: 5, mat: 1, arms: 'staff', price: 300, desc: 'Sewn with a small prayer' }], ['robe_star', 'Star Robe', 'robe', 'blue', 'gold', { kind: 'equip', slot: 'body', def: 5, mat: 5, arms: 'staff', price: 660, desc: 'The night sky, hemmed' }], ['shield', 'Wooden Shield', 'shield_r', 'wood', 'steel', { kind: 'equip', slot: 'shield', def: 1, price: 40, desc: 'A basic shield' }], ['shield_iron', 'Iron Shield', 'shield_k', 'blue', 'steel', { kind: 'equip', slot: 'shield', def: 3, heavy: true, price: 160, desc: 'Sturdy' }], ['shield_gold', 'Royal Shield', 'shield_k', 'red', 'gold', { kind: 'equip', slot: 'shield', def: 6, heavy: true, price: 480, desc: 'Engraved with a crest' }], ['helm', 'Helmet', 'helm', 'steel', 'gold', { kind: 'equip', slot: 'head', def: 2, heavy: true, price: 110, desc: 'Protects your head' }], ['crown', 'Crown', 'crown', 'gold', 'red', { kind: 'equip', slot: 'head', def: 5, price: 900, desc: 'Heavy and bright' }], ['armor', 'Leather Armor', 'armor', 'wood', 'steel', { kind: 'equip', slot: 'body', def: 2, price: 90, desc: 'Easy to move in' }], ['armor_iron', 'Iron Armor', 'armor', 'steel', 'gold', { kind: 'equip', slot: 'body', def: 5, heavy: true, price: 320, desc: 'Solid' }], ['robe', 'Mage Robe', 'robe', 'purple', 'gold', { kind: 'equip', slot: 'body', def: 2, mat: 3, price: 220, desc: 'Woven with magic' }], ['cape', 'Red Cape', 'cape', 'red', 'gold', { kind: 'equip', slot: 'acc', def: 1, price: 120, desc: 'Flutters in the wind' }], ['boots', 'Boots', 'boots', 'wood', 'steel', { kind: 'equip', slot: 'acc', spd: 10, price: 130, desc: 'Quickens your step' }], ['glove', 'Gloves', 'glove', 'wood', 'steel', { kind: 'equip', slot: 'acc', atk: 2, price: 100, desc: 'Firms up your grip' }], ['ring', 'Ruby Ring', 'ring', 'gold', 'red', { kind: 'equip', slot: 'acc', atk: 3, price: 300, desc: 'Strengthens attacks' }], ['ring_blue', 'Sapphire Ring', 'ring', 'steel', 'blue', { kind: 'equip', slot: 'acc', mat: 4, price: 300, desc: 'Strengthens magic' }], ['amulet', 'Necklace', 'amulet', 'gold', 'teal', { kind: 'equip', slot: 'acc', def: 2, price: 200, desc: 'Keeps you safe' }],
['key', 'Key', 'key', 'gold', null, { kind: 'key', price: 0, desc: 'It opens something' }], ['key_iron', 'Iron Key', 'key', 'steel', null, { kind: 'key', price: 0, desc: 'An old key' }], ['key_red', 'Red Key', 'key', 'red', null, { kind: 'key', price: 0, desc: 'Warm to the touch' }], ['letter', 'Letter', 'letter', 'red', 'plas', { kind: 'key', price: 0, desc: 'A sealed letter' }], ['map', 'Area Map', 'map', 'red', 'straw', { kind: 'key', price: 0, desc: 'A map of the area' }], ['scroll', 'Scroll', 'scroll', 'red', 'straw', { kind: 'key', price: 30, desc: 'Covered in old writing' }], ['book_red', 'Red Book', 'book', 'red', 'plas', { kind: 'key', price: 40, desc: 'A storybook' }], ['book_blue', 'Blue Book', 'book', 'blue', 'plas', { kind: 'key', price: 40, desc: 'Magic for beginners' }], ['lantern', 'Lantern', 'lantern', 'steel', 'gold', { kind: 'key', price: 60, desc: 'Lights up the dark' }], ['oil', 'Oil Lamp', 'lamp_oil', 'gold', null, { kind: 'key', price: 80, desc: 'Warm when rubbed' }], ['bell', 'Bell', 'bell', 'gold', 'wood', { kind: 'key', price: 50, desc: 'Rings clearly' }], ['flute', 'Flute', 'flute', 'wood', 'steel', { kind: 'key', price: 50, desc: 'Sounds like the wind' }], ['hourglass', 'Hourglass', 'hourglass', 'white', 'straw', { kind: 'key', price: 90, desc: 'Time flows on' }], ['orb', 'Crystal Ball', 'orb', 'purple', 'wood', { kind: 'key', price: 150, desc: 'Something shimmers inside' }], ['heart', 'Life Shard', 'heart', 'red', null, { kind: 'use', use: { maxhp: 10, hp: 999 }, price: 500, desc: 'Raises max HP by 10' }], ['star', 'Star Shard', 'star', 'gold', null, { kind: 'use', use: { maxmp: 5, mp: 999 }, price: 500, desc: 'Raises max MP by 5' }], ['bomb', 'Bomb', 'bomb', 'black', 'gold', { kind: 'use', use: { bomb: 30 }, price: 25, desc: 'Deals 30 damage to nearby enemies' }],
['coin', 'Old Coin', 'coin', 'gold', null, { price: 50, desc: 'Sells for a lot' }], ['bag', 'Pouch', 'bag', 'wood', 'gold', { price: 20, desc: 'Heavy' }], ['ruby', 'Ruby', 'gem', 'red', null, { price: 120, desc: 'A red gem' }], ['sapphire', 'Sapphire', 'gem', 'blue', null, { price: 120, desc: 'A blue gem' }], ['emerald', 'Emerald', 'gem', 'emerald', null, { price: 140, desc: 'A green gem' }], ['amethyst', 'Amethyst', 'gem', 'purple', null, { price: 100, desc: 'A purple gem' }], ['diamond', 'Diamond', 'gem', 'white', null, { price: 300, desc: 'The hardest gem' }], ['ore', 'Iron Ore', 'ore', 'steel', 'wood', { price: 12, desc: 'Smelts into iron' }], ['ore_gold', 'Gold Ore', 'ore', 'gold', 'stone', { price: 40, desc: 'Smelts into gold' }], ['ingot', 'Iron Ingot', 'ingot', 'steel', null, { price: 30, desc: 'For making weapons' }], ['ingot_gold', 'Gold Ingot', 'ingot', 'gold', null, { price: 120, desc: 'Dazzling' }], ['wood', 'Firewood', 'logs', 'straw', 'wood', { price: 4, desc: 'Well dried' }], ['feather', 'Feather', 'feather', 'white', 'wood', { price: 6, desc: 'Weighs nothing' }], ['feather_red', 'Phoenix Feather', 'feather', 'red', 'gold', { price: 90, desc: 'Pleasantly warm' }], ['bone', 'Bone', 'bone', 'plas', null, { price: 4, desc: 'Somebody\'s bone' }], ['fang', 'Fang', 'fang', 'stone', null, { price: 8, desc: 'Sharp' }], ['shell', 'Shell', 'shell', 'blue', 'steel', { price: 12, desc: 'Solid' }], ['jelly', 'Jelly', 'jelly', 'teal', null, { price: 3, desc: 'Squishy' }], ['silk', 'Spider Silk', 'silk', 'white', 'wood', { price: 14, desc: 'Very tough' }], ['leaf', 'World Tree Leaf', 'leaf', 'leaf', 'wood', { price: 60, desc: 'Faintly fragrant' }], ['dragon_scale', 'Dragon Scale', 'scale', 'red', null, { price: 400, desc: 'Fireproof' }], ['pickaxe', 'Pickaxe', 'pick', 'steel', 'wood', { kind: 'key', price: 60, desc: 'Breaks rocks' }], ['rod', 'Fishing Rod', 'rod', 'wood', 'red', { kind: 'key', price: 50, desc: 'For the waterside' }]
, ['phone', 'Phone', 'phone', 'black', 'blue', { kind: 'key', price: 0, desc: 'No signal. 3% battery left' }], ['cup_noodle', 'Cup Noodles', 'cup_food', 'red', 'plas', { ...U(25), price: 12, desc: 'Restores 25 HP. Just add hot water' }], ['rice_ball', 'Rice Triangle', 'rice', 'black', 'plas', { ...U(18), price: 9, desc: 'Restores 18 HP. Open it in order: 1, 2, 3' }], ['energy_drink', 'Energy Drink', 'can', 'blue', 'steel', { ...U(0, 20), price: 20, desc: 'Restores 20 MP. Sleep can wait' }], ['earphones', 'Earphones', 'buds', 'white', 'steel', { price: 60, desc: 'The song in them is still playing' }], ['id_card', 'ID Card', 'idcard', 'blue', 'wood', { kind: 'key', price: 0, desc: 'A photo of someone who looks tired' }], ['lighter', 'Lighter', 'lighter', 'emerald', 'gold', { price: 30, desc: 'Fire without a spell' }], ['flashlight', 'Flashlight', 'flashlight', 'steel', 'gold', { price: 70, desc: 'A small moon you can switch on' }]
].forEach(([id, n, t, a, b, o]) => itm(id, n, [t, a, b], o));

/* ───────── 이펙트: 따로 정하지 않으면 48×48, 8프레임. 큰 것은 26-skill-art.js ───────── */
const FXD = {}, fxCache = {}, FN = 8; const fxd = (id, name, fn, o = {}) => { FXD[id] = { id, name, fn, w: 48, h: 48, n: FN, gy: 40, fps: 16, light: true, ...o }; }, fxTime = id => FXD[id].n / FXD[id].fps;
const disc = (p, x, y, r, f) => { for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) { const d = Math.hypot(i, j); if (d <= r) { const c = f(d / r, i, j); if (c) p.set(Math.round(x) + i, Math.round(y) + j, c); } } };
const arcFx = (R, a0, a1) => (p, t) => { const e = a0 + (a1 - a0) * Math.min(1, t * 1.7), s = a0 + (a1 - a0) * Math.max(0, t * 1.6 - 0.6); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const dx = x - 24, dy = (y - 24) * 1.15, r = Math.hypot(dx, dy); let a = Math.atan2(dy, dx); while (a < s) a += 6.2832; if (a > e || r > 22) continue; const k = (a - s) / (e - s + 0.01), th = 8 * Math.sin(k * 2.6) * (1 - t * 0.5); if (r > 22 - th) p.set(x, y, R[r > 21 - th * 0.35 ? 5 : r > 22 - th * 0.75 ? 4 : 3]); } };
const boom = (R, seed) => (p, t) => { const r = 6 + 13.5 * Math.pow(t, 0.55); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x - 24, y - 26) / r + (vnoise(x / 5, y / 5 + t * 6, seed) - 0.5) * 0.65 + Math.max(0, Math.abs(x - 23.5) - 17, y - 38, 8 - y) * 0.11; if (d > 1 || d < t * 1.35 - 0.45) continue; p.set(x, y, R[clampi(Math.round(5.4 - d * 3 - t * 3.4), 0, 5)]); } };
/* 하늘에서 내려오는 것의 꼭대기: 그림 끝에서 일자로 잘리지 않게 결을 따라 흩어진다 */
const skyFade = (x, y, h) => y < h && hash(Math.round(x), y >> 1, 12) * 0.5 + hash(Math.round(x) >> 1, y >> 3, 13) * 0.5 > (y + 1) / h;
const pillarFx = R => (p, t) => { const w = 11 * Math.sin(Math.min(1, t * 1.15 + 0.1) * 3.1); for (let y = 0; y < 44; y++) for (let x = -w; x <= w; x++) { const n = vnoise((x + 24) / 3, y / 7 + t * 9, 7); if (Math.abs(x) > w * (0.55 + n * 0.5) * Math.min(1, 0.25 + y / 18) || skyFade(x + 24, y, 16)) continue; p.at(Math.abs(x) < w * 0.6 ? 36 : 42); p.set(24 + x, y, R[Math.abs(x) < w * 0.3 ? 5 : Math.abs(x) < w * 0.6 ? 4 : 3]); } for (let i = 0; i < 10; i++) p.at(i & 1 ? 34 : 46).rect(8 + hash(i, 1, 5) * 32, 42 - ((t * 30 + i * 9) % 40), 1, 3, R[5]); };
const spark = (R, n, up) => (p, t) => { for (let i = 0; i < n; i++) { const a = hash(i, 1, 9) * 6.28, r = (6 + hash(i, 2, 9) * 15) * (0.3 + t * 0.8), x = 24 + Math.cos(a) * r, y = 26 + Math.sin(a) * r * 0.7 - up * t, s = Math.sin(Math.min(1, t * 1.2 + hash(i, 3, 9) * 0.4) * 3.14); if (s < 0.1) continue; p.at(41 + Math.sin(a) * 10); const L = s > 0.7 ? 2 : s > 0.35 ? 1 : 0; for (let k = -L; k <= L; k++) { p.set(x + k, y, R[Math.abs(k) === L && L ? 3 : 4]); p.set(x, y + k, R[Math.abs(k) === L && L ? 3 : 4]); } p.set(x, y, R[5]); } };
RAMP.fire = ['#4a1c34', '#a02c3c', '#e0503a', '#ff8f3e', '#ffd25e', '#fff7c4'].map(hexRGB); RAMP.icy = ['#2a3f80', '#3f74b8', '#62aade', '#9ad8f2', '#d2f4fa', '#ffffff'].map(hexRGB); RAMP.volt = ['#4a3a90', '#7a5ad0', '#b48af0', '#f0e06a', '#fff6a8', '#ffffff'].map(hexRGB); RAMP.holy = ['#a8743a', '#dca548', '#f7d46a', '#ffeea0', '#fffbdc', '#ffffff'].map(hexRGB); RAMP.venom = ['#2a1a48', '#523080', '#8a4ab0', '#b07ad0', '#a8dc60', '#e4ffa0'].map(hexRGB); RAMP.smoke = ['#5a5470', '#7f7890', '#a49cb0', '#c8c0cc', '#e6e0e4', '#ffffff'].map(hexRGB); RAMP.shade = ['#120c28', '#241a48', '#3e2a70', '#6440a0', '#9a68d0', '#d8b0ff'].map(hexRGB); RAMP.life = ['#1f5a50', '#2f8a5a', '#58bc62', '#96e070', '#d4f898', '#ffffff'].map(hexRGB);
fxd('slash', 'Sword slash', arcFx(RAMP.icy, -2.4, 0.9)); fxd('slash_fire', 'Flame slash', arcFx(RAMP.fire, -2.4, 0.9)); fxd('slash_dark', 'Shadow slash', arcFx(RAMP.shade, 0.6, 3.9)); fxd('claw', 'Claw', (p, t) => { for (let k = 0; k < 3; k++) for (let i = 0; i < 26; i++) { const u = i / 26; if (u > t * 2 || u < t * 1.7 - 0.8) continue; const x = 33 - i * 0.75 + k * 7 - 8, y = 10 + i * 1.1, w = 2.4 * Math.sin(u * 3.14); for (let q = -w; q <= w; q++) p.set(x + q, y, RAMP.fire[Math.abs(q) < 0.8 ? 5 : 2]); } }); fxd('hit', 'Impact', (p, t) => { const r = 5 + t * 16; for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.2, l = (i & 1 ? 1 : 0.65); for (let q = r * 0.35 + t * 9; q < r * l * 1.25; q++) { const w = (1 - t) * 2.2 * (1 - q / (r * 1.4)); for (let k = -w; k <= w; k++) p.set(24 + Math.cos(a) * q - Math.sin(a) * k, 24 + Math.sin(a) * q + Math.cos(a) * k, RAMP.holy[Math.abs(k) < 0.7 ? 5 : 3]); } } if (t < 0.4) disc(p, 24, 24, 6 - t * 9, d => RAMP.holy[d < 0.6 ? 5 : 4]); });
fxd('fire', 'Blaze', boom(RAMP.fire, 1)); fxd('explosion', 'Explosion', (p, t) => { boom(RAMP.fire, 3)(p, t); if (t > 0.3) for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 9 + t * 15; disc(p, 24 + Math.cos(a) * r, 25 + Math.sin(a) * r - t * 5, 5 * (1.1 - t), d => RAMP.smoke[d > 0.6 ? 1 : 3]); } }); fxd('fire_pillar', 'Fire pillar', pillarFx(RAMP.fire)); fxd('ice', 'Ice', (p, t) => { for (let i = 0; i < 7; i++) { const x = 9 + i * 5, h = (10 + hash(i, 1, 4) * 20) * Math.min(1, t * 3.2 - i * 0.12), s = t > 0.7 ? (t - 0.7) * 3.3 : 0; if (h < 2) continue; for (let y = 0; y < h; y++) { const w = 3.2 * (1 - y / h); for (let k = -w; k <= w; k++) if (hash(x + k | 0, y, 3) > s) p.set(x + k, 40 - y - (i % 3), RAMP.icy[k < -w * 0.2 ? 5 : k < w * 0.4 ? 3 : 1]); } } }); fxd('blizzard', 'Blizzard', (p, t) => { for (let i = 0; i < 46; i++) { const a = hash(i, 1, 3) * 6.28 + t * 5, r = 4 + hash(i, 2, 3) * 19, x = 24 + Math.cos(a) * r, y = 24 + Math.sin(a) * r * 0.75; if (Math.sin((t + 0.05) * 3) < hash(i, 3, 3) * 0.8) continue; p.rect(x, y, 2, 1, RAMP.icy[3 + i % 3]); p.set(x, y + 1, RAMP.icy[3]); } });
fxd('lightning', 'Lightning', (p, t) => { const f = t * 8 | 0; if (f > 5) return; for (let b = 0; b < 2; b++) { let x = 24 + (b ? 5 : 0); for (let y = 0; y < 42; y++) { if (y % 5 === 0) x += (hash(y, f + b * 9, 8) - 0.5) * 11; x = clampi(x, 8, 40); const w = b ? 0 : f < 3 ? 2 : 1; p.rect(x - w, y, w * 2 + 1, 1, RAMP.volt[b ? 2 : 3]); p.set(x, y, RAMP.volt[5]); } if (!b) disc(p, x, 41, 7 - f, d => RAMP.volt[d < 0.5 ? 5 : 3]); } }); fxd('heal', 'Heal', (p, t) => { spark(RAMP.life, 12, 14)(p, t); for (let i = 0; i < 5; i++) { const y = 40 - ((t * 26 + i * 11) % 34), x = 9 + i * 7; p.rect(x, y - 2, 2, 6, RAMP.life[4]); p.rect(x - 2, y, 6, 2, RAMP.life[4]); p.rect(x, y, 2, 2, RAMP.life[5]); } }); fxd('holy', 'Light pillar', pillarFx(RAMP.holy)); fxd('dark', 'Darkness', (p, t) => { const r = 19 * Math.sin(Math.min(1, t + 0.12) * 3); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const dx = x - 24, dy = y - 24, d = Math.hypot(dx, dy) / r, s = Math.sin(Math.atan2(dy, dx) * 3 + d * 6 - t * 14); if (d < 1 && s > d - 0.7) p.set(x, y, RAMP.shade[clampi(Math.round((1 - d) * 1.4 + s * 1.6 + 1), 0, 5)]); } }); fxd('poison', 'Poison', (p, t) => { for (let i = 0; i < 9; i++) { const l = (t + hash(i, 1, 6)) % 1, x = 9 + hash(i, 2, 6) * 30, y = 40 - l * 30, r = 2 + 3.5 * Math.sin(l * 3.1); disc(p, x, y, r, (d, a, b) => d > 0.72 ? RAMP.venom[3] : a < 0 && b < 0 && d > 0.3 ? RAMP.venom[5] : RAMP.venom[2]); } }); fxd('water', 'Splash', (p, t) => { for (let i = 0; i < 22; i++) { const a = -0.4 - hash(i, 1, 7) * 2.35, v = 16 + hash(i, 2, 7) * 18, x = 24 + Math.cos(a) * v * t * 1.1, y = 38 + Math.sin(a) * v * t * 1.9 + 34 * t * t; if (y > 42) continue; disc(p, x, y, 2.6 * (1.1 - t), d => RAMP.icy[d < 0.5 ? 5 : 3]); } for (let x = -20; x <= 20; x++) { const e = Math.abs(Math.abs(x) - t * 19); if (e < 3) p.set(24 + x, 41 - (e < 1 ? 1 : 0), RAMP.icy[4]); } }); fxd('wind', 'Wind', (p, t) => { for (let k = 0; k < 4; k++) for (let i = 0; i < 40; i++) { const a = i * 0.13 + t * 9 + k * 1.57, r = 5 + k * 4, x = 24 + Math.cos(a) * r, y = 38 - k * 8 - i * 0.12 + Math.sin(a) * r * 0.35; if (i / 40 < Math.sin(t * 3.1)) p.set(x, y, RAMP.life[i > 26 ? 5 : 4]); } });
fxd('levelup', 'Level up', (p, t) => { pillarFx(RAMP.holy)(p, t); spark(RAMP.holy, 14, 18)(p, t); }, { fps: 11 }); fxd('buff', 'Power up', (p, t) => { for (let k = 0; k < 3; k++) { const y = 40 - ((t + k / 3) % 1) * 32; for (let i = -7; i <= 7; i++) { p.rect(24 + i, y + Math.abs(i) * 0.7, 1, 3, RAMP.fire[3 + (k + i & 1)]); } } }); fxd('debuff', 'Weaken', (p, t) => { for (let k = 0; k < 3; k++) { const y = 8 + ((t + k / 3) % 1) * 30; for (let i = -7; i <= 7; i++) p.rect(24 + i, y - Math.abs(i) * 0.7 + 5, 1, 3, RAMP.shade[3 + (k & 1)]); } }); fxd('poof', 'Puff of smoke', (p, t) => { for (let i = 0; i < 8; i++) { const a = i * 0.785, r = 5 + 13 * Math.sqrt(t); disc(p, 24 + Math.cos(a) * r, 26 + Math.sin(a) * r * 0.75 - t * 4, 7.5 * (1 - t * 0.9), (d, x, y) => RAMP.smoke[x + y < -d * 2 ? 5 : d > 0.7 ? 2 : 4]); } }, { light: false }); fxd('dust', 'Dust', (p, t) => { for (let i = 0; i < 5; i++) disc(p, 13 + i * 5.5 + (i - 2) * t * 4, 40 - t * 5 - (i % 2) * 2, 4 * (1 - t), d => RAMP.dirt[d > 0.6 ? 4 : 5]); }, { light: false }); fxd('sparkle', 'Sparkle', spark(RAMP.holy, 9, 4)); fxd('teleport', 'Teleport', (p, t) => { for (let y = 0; y < 44; y++) { const w = 9 * Math.sin(3.14 * t) * (0.6 + 0.4 * Math.sin(y * 0.8 + t * 20)) * Math.min(1, 0.2 + y / 16); for (let x = -w; x <= w; x++) if (hash(x + 30 | 0, y >> 1, t * 8 | 0) > 0.35 && !skyFade(x + 24, y, 14)) p.set(24 + x, y, RAMP.shade[Math.abs(x) < 2 ? 5 : 4]); } }); fxd('ring', 'Shockwave', (p, t) => { const r = 4 + t * 20; for (let a = 0; a < 6.28; a += 0.02) for (let w = 0; w < 3 * (1 - t) + 1; w++) p.set(24 + Math.cos(a) * (r - w), 30 + Math.sin(a) * (r - w) * 0.55, RAMP.holy[w < 1 ? 5 : 3]); }); fxd('leaves', 'Leaf whirl', (p, t) => { for (let i = 0; i < 16; i++) { const a = i * 0.9 + t * 7, r = 5 + (i % 5) * 4, x = 24 + Math.cos(a) * r, y = 25 + Math.sin(a) * r * 0.8; if (Math.sin(t * 3.1) < 0.12) continue; p.rect(x, y, 3, 2, RAMP.leaf[3 + i % 3]); p.set(x + 3, y + 1, RAMP.leaf[2]); } }, { light: false }); fxd('music', 'Music note', (p, t) => { for (let i = 0; i < 4; i++) { const l = (t + i * 0.25) % 1, x = 10 + i * 8 + Math.sin(l * 6 + i) * 3, y = 38 - l * 30, R = RAMP[['red', 'blue', 'teal', 'violet'][i]]; p.rect(x, y + 5, 4, 3, R[4]); p.rect(x + 3, y - 2, 1, 8, R[4]); p.rect(x + 4, y - 2, 2, 3, R[5]); } }); fxd('hearts', 'Heart', (p, t) => { for (let i = 0; i < 4; i++) { const l = (t + i * 0.25) % 1; p.art(8 + i * 8 + Math.sin(l * 5) * 2, 36 - l * 30, ['.a.a.', 'abaaa', 'aaaaa', '.aaa.', '..a..'], { a: RAMP.pink[2], b: RAMP.pink[5] }); } });
/* 깊이 나누기: 이펙트의 점을 서 있는 줄(p.at)에 따라 바닥, 뒤, 앞의 여러 겹으로 잘라 둔다. 인물과 나무 사이사이에 끼워 그린다.
   겹의 d는 기준점(발 놓인 줄)에서 얼마나 앞(+)인지. 줄을 안 정한 점은 기준점에 선 사람 바로 앞이다 */
const fxBand = {}, BANDS = [-30, -20, -10, -0.5, 10, 20, 1e9], bandD = i => i < 4 ? BANDS[i] : BANDS[i - 1] + 1;
function fxSheet(id) { if (fxCache[id]) return fxCache[id]; const { w, h, n, fn, gy, under } = FXD[id], c = mk(w * n, h), g = cx(c), P = [], B = {};
  for (let f = 0; f < n; f++) { const p = new Px(w, h, true); fn(p, (f + 0.5) / n); P.push(p); g.drawImage(p.canvas(), f * w, 0); for (let i = 0; i < w * h; i++) if (p.d[i * 4 + 3]) { const z = p.z[i], b = under || z === FLOOR ? 'F' : z !== z ? 4 : BANDS.findIndex(q => z - gy <= q), x = i % w, y = i / w | 0, q = B[b] || (B[b] = { x0: w, y0: h, x1: 0, y1: 0 }); p.z[i] = b === 'F' ? -1 : b; if (x < q.x0) q.x0 = x; if (x > q.x1) q.x1 = x; if (y < q.y0) q.y0 = y; if (y > q.y1) q.y1 = y; } }
  fxBand[id] = Object.keys(B).map(b => { const q = B[b], k = b === 'F' ? -1 : +b, W = q.x1 - q.x0 + 1, H = q.y1 - q.y0 + 1, s = mk(W * n, H), sg = cx(s); P.forEach((p, f) => { const im = new ImageData(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y + q.y0) * w + x + q.x0; if (p.d[i * 4 + 3] && p.z[i] === k) im.data.set(p.d.subarray(i * 4, i * 4 + 4), (y * W + x) * 4); } sg.putImageData(im, f * W, 0); }); return { c: s, x: q.x0, y: q.y0, w: W, h: H, d: k < 0 ? FLOOR : bandD(k) }; });
  return fxCache[id] = c; }
/* 투사체 12×12 두 프레임 */
const SHOT = {}, shotCache = {}; for (const [k, r] of [['fire', 'fire'], ['ice', 'icy'], ['spore', 'venom'], ['web', 'smoke'], ['rock', 'stone'], ['leaf', 'life'], ['bolt', 'volt'], ['poison', 'venom']]) SHOT[k] = r;
function shotCanvas(k) { if (shotCache[k]) return shotCache[k]; const R = RAMP[SHOT[k]], c = mk(24, 12), g = cx(c); for (let f = 0; f < 2; f++) { const p = new Px(12, 12); disc(p, 6, 6, 4.4, (d, x, y) => d > 0.85 && (x + y + f) & 1 ? null : R[d < 0.35 ? 5 : d < 0.65 ? 4 : 3]); p.set(f ? 1 : 10, f ? 9 : 2, R[4]); g.drawImage(p.canvas(), f * 12, 0); } return shotCache[k] = c; }
/* 감정 표현 */
const EMO = {}; { const base = ['..iiiiiiiiii..', '.iiiiiiiiiiii.', 'iiiiiiiiiiiiii', 'iiiiiiiiiiiiii', 'iiiiiiiiiiiiii', 'iiiiiiiiiiiiii', 'iiiiiiiiiiiiii', 'iiiiiiiiiiiiii', '.iiiiiiiiiiii.', '..iiiiiiiiii..', '....iii.......', '.....i........'], G = { '!': ['Surprised', ['rr', 'rr', 'rr', '..', 'rr'], 6, 2], '?': ['Curious', ['.bb.', 'b..b', '..b.', '..b.', '....', '..b.'], 5, 2], '...': ['Silent', ['ss.ss.ss', 'ss.ss.ss'], 3, 5], '♥': ['Love', ['.r.r.', 'rRrrr', 'rrrrr', '.rrr.', '..r..'], 5, 3], '♪': ['Singing', ['..bbb', '..b.b', '..b.b', 'bbb.b', 'bb.bb'], 4, 2], 'zzz': ['Sleepy', ['bbb....', '..b....', '.b.bbb.', 'bbb..b.', '....b..', '...bbb.'], 4, 2], '💧': ['Flustered', ['..B..', '..B..', '.BcB.', 'BcBBB', '.BBB.'], 5, 2], '💢': ['Angry', ['r...r', '.r.r.', '.....', '.r.r.', 'r...r'], 5, 3], '💡': ['Idea', ['.yyy.', 'yiyyy', 'yyyyz', '.yyz.', '.ggg.', '..g..'], 5, 2], '★': ['Twinkle', ['..y..', '.yyy.', 'yyyyy', '.yyy.', '.y.y.'], 5, 3], '$': ['Money', ['.YYY.', 'Y.Y..', '.YYY.', '..Y.Y', '.YYY.'], 5, 2] }; for (const k in G) EMO[k] = { name: G[k][0], make: () => { const p = new Px(16, 14); p.art(1, 1, base, KEY); p.art(1 + G[k][2], 1 + G[k][3], G[k][1], KEY); return p.outline(RAMP.wood[0]).canvas(); } }; }
const emoCache = {}, emoCanvas = k => emoCache[k] || (emoCache[k] = EMO[k].make());
/* 피해 숫자 */
const DIG = ['aaa a.a a.a a.a aaa', '.a. aa. .a. .a. aaa', 'aaa ..a aaa a.. aaa', 'aaa ..a .aa ..a aaa', 'a.a a.a aaa ..a ..a', 'aaa a.. aaa ..a aaa', 'aaa a.. aaa a.a aaa', 'aaa ..a ..a .a. .a.', 'aaa a.a aaa a.a aaa', 'aaa a.a aaa ..a aaa', '... .a. aaa .a. ...'].map(s => s.split(' ')); const digCache = {};
function digits(col) { if (digCache[col]) return digCache[col]; const c = mk(11 * 6, 8), g = cx(c); DIG.forEach((r, i) => { const p = new Px(5, 7); p.art(1, 1, r, { a: hexRGB(col) }); p.outline(RAMP.wood[0]); g.drawImage(p.canvas(), i * 6, 0); }); return digCache[col] = c; }
/* ───────── 기술 그림: 큰 이펙트와 아이콘 ─────────
   깊이: p.at(줄)로 지금 그리는 것이 땅의 어느 줄에 서 있는지 정한다. 그 줄보다 앞에 선 사람은 이펙트를 가리고, 뒤에 선 사람은 가려진다.
   납작한 타원은 저절로 바닥에 깔리고, p.up을 정하면 그 줄에 떠 있는 고리가 되어 반은 뒤로 반은 앞으로 돈다
   fxd의 w, h, n으로 크기와 프레임 수를 정한다. gy는 땅에 닿는 줄, under면 사람 발밑에 그린다.
   link는 시트 대신 두 점 사이에 바로 그리는 이펙트(번개 줄기처럼) */
RAMP.sea = ['#173a6e', '#23609a', '#3590c4', '#62bfe0', '#a8e6f0', '#ffffff'].map(hexRGB); RAMP.gale = ['#2a5a5c', '#468a80', '#7cbfa4', '#b0e2c0', '#dcf8de', '#ffffff'].map(hexRGB); RAMP.quake = ['#3a2620', '#64402c', '#94643c', '#c49258', '#e8c888', '#fff2c8'].map(hexRGB); RAMP.blood = ['#3c0e2c', '#7a1838', '#b82848', '#ec5060', '#ff9a94', '#ffe2d8'].map(hexRGB); RAMP.blade = ['#34405e', '#5c6c92', '#90a2c0', '#c2d0e0', '#e8f0f6', '#ffffff'].map(hexRGB); RAMP.dream = ['#3a2a6c', '#6a4aa4', '#a470d0', '#e09adc', '#ffc8e4', '#fff4fa'].map(hexRGB);
RAMP.ki = ['#5a1e10', '#a8401c', '#e8782c', '#ffb44c', '#ffe48c', '#ffffff'].map(hexRGB); RAMP.shaft = ['#33241c', '#6b4a2c', '#a87c48', '#d8b878', '#f4e4b4', '#ffffff'].map(hexRGB);
const ELEM = { ki: 'ki', bow: 'shaft', fire: 'fire', ice: 'icy', volt: 'volt', life: 'life', holy: 'holy', dark: 'shade', venom: 'venom', sea: 'sea', wind: 'gale', earth: 'quake', blood: 'blood', blade: 'blade', dream: 'dream' };
{
  const P2 = 6.2832, big = (id, name, w, h, gy, n, fps, fn, o) => fxd(id, name, fn, { w, h, gy, n, fps, ...o }), sm = (a, b, t) => { t = clamp01((t - a) / (b - a)); return t * t * (3 - 2 * t); }, clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const oval = (p, x, y, rx, ry, c, keep = 1, sd = 1) => { const n = Math.ceil(rx * 7), k = p.k, flat = ry <= rx * 0.6 && !p.up; if (flat) p.at(FLOOR); for (let i = 0; i < n; i++) if (keep >= 1 || hash(i >> 1, sd, 5) < keep) { const a = i / n * P2; if (p.up) p.at(p.up + Math.sin(a) * ry); p.set(Math.round(x + Math.cos(a) * rx), Math.round(y + Math.sin(a) * ry), c); } p.at(k); };
  const fall = (p, x0, y0, x1, y1, c, w = 1) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) p.rect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w, 1, c); };
  const glint = (p, x, y, s, R) => { const L = s > 0.75 ? 3 : s > 0.45 ? 2 : s > 0.2 ? 1 : 0; for (let k = -L; k <= L; k++) { const c = R[Math.abs(k) === L && L ? 3 : 5]; p.set(x + k, y, c); p.set(x, y + k, c); } };
  /* 시전: 발밑에 도는 마법진 */
  for (const [k, n] of [['fire', 'Fire'], ['ice', 'Ice'], ['volt', 'Lightning'], ['life', 'Life'], ['holy', 'Light'], ['dark', 'Dark'], ['venom', 'Poison'], ['sea', 'Water'], ['wind', 'Wind'], ['earth', 'Earth'], ['dream', 'Dream'], ['ki', 'Force']]) { const R = RAMP[ELEM[k]]; big('cast_' + k, 'Magic circle: ' + n, 72, 44, 22, 10, 18, (p, t) => { const g = sm(0, 0.25, t), keep = t > 0.6 ? 1 - (t - 0.6) * 2.5 : 1, r = 8 + 24 * g, q = r * 0.52, a0 = t * 2.2; oval(p, 36, 22, r, q, R[4], keep, 1); oval(p, 36, 22, r - 1, q - 0.6, R[3], keep, 2); oval(p, 36, 22, r * 0.72, q * 0.72, R[3], keep, 3); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const a = a0 + i * P2 / 3 + j * P2 / 6, b = a + P2 / 3; if (keep > 0.35) fall(p, 36 + Math.cos(a) * r * 0.7, 22 + Math.sin(a) * q * 0.7, 36 + Math.cos(b) * r * 0.7, 22 + Math.sin(b) * q * 0.7, R[2 + j]); } for (let i = 0; i < 8; i++) { const a = -a0 + i * P2 / 8, x = 36 + Math.cos(a) * r * 0.86, y = 22 + Math.sin(a) * q * 0.86; if (hash(i, 4, 4) < keep) { p.rect(Math.round(x), Math.round(y), 2, 1, R[5]); } } }, { under: true }); }
  /* 불 */
  big('fire_burst', 'Fire burst', 72, 72, 54, 11, 20, (p, t) => { const r = 7 + 20 * Math.pow(t, 0.5); for (let y = 0; y < 72; y++) for (let x = 0; x < 72; x++) { const d = Math.hypot(x - 36, (y - 40) * 1.05) / r + (vnoise(x / 6, y / 6 + t * 7, 11) - 0.5) * 0.7 + Math.max(0, Math.abs(x - 35.5) - 29, y - 62) * 0.11; if (d > 1 || d < t * 1.5 - 0.5) continue; p.set(x, y, t > 0.55 && d > 0.72 ? RAMP.smoke[1] : RAMP.fire[clampi(Math.round(5.6 - d * 2.8 - t * 3.4), 0, 5)]); } for (let i = 0; i < 12; i++) { const a = hash(i, 1, 21) * P2, v = 16 + hash(i, 2, 21) * 20, x = 36 + Math.cos(a) * v * Math.sqrt(t), y = 40 + Math.sin(a) * v * Math.sqrt(t) - 6 * t + 16 * t * t; if (t < 0.85) p.rect(Math.round(x), Math.round(y), t < 0.5 ? 2 : 1, t < 0.5 ? 2 : 1, RAMP.fire[t < 0.4 ? 5 : 4]); } });
  big('meteor', 'Meteor', 128, 152, 112, 18, 22, (p, t) => { const hit = 0.5; if (t < hit) { const u = t / hit, k = u * u, x = 100 - 36 * k, y = 11 + 95 * k; oval(p, 64, 112, 6 + 20 * u, 3 + 10 * u, RAMP.fire[2 + (u > 0.6 ? 1 : 0)]); oval(p, 64, 112, 3 + 14 * u, 1.5 + 7 * u, RAMP.fire[1]); for (let i = 26; i >= 0; i--) { const q = i / 26, X = x + q * 22, Y = y - q * 68, w = 11 * (1 - q) * (0.75 + 0.5 * vnoise(i / 3, t * 30, 5)); disc(p, X + Math.sin(i + t * 40) * 2 * q, Y, w, (d, a, b) => skyFade(X + a, Math.round(Y + b), 26) ? null : RAMP.fire[clampi(Math.round(5 - q * 3.4 - d * 1.6), 1, 5)]); } disc(p, x, y, 10, (d, a, b) => d > 0.86 ? RAMP.fire[4] : hash(a >> 1, b >> 1, 8) > 0.8 ? RAMP.fire[3] : RAMP.quake[a + b < -6 ? 2 : a + b < 3 ? 1 : 0]); } else { const u = (t - hit) / (1 - hit), r = 14 + 34 * Math.pow(u, 0.45); for (let i = 0; i < 3; i++) oval(p, 64, 112, r + 8 - i * 1.5, (r + 8 - i * 1.5) * 0.48, RAMP.fire[4 - i], 1.2 - u, i); for (let y = 20; y < 134; y++) for (let x = 8; x < 120; x++) { const d = Math.hypot(x - 64, (y - 102 + u * 8) * 1.05) / r + (vnoise(x / 8, y / 8 + u * 5, 3) - 0.5) * 0.75; if (d > 1 || d < u * 1.45 - 0.45) continue; p.at(y < 92 ? 104 : 114).set(x, y, u > 0.45 && d > 0.66 ? RAMP.smoke[d > 0.85 ? 0 : 1] : RAMP.fire[clampi(Math.round(5.8 - d * 2.6 - u * 3.6), 0, 5)]); } for (let i = 0; i < 16; i++) { const a = -0.3 - hash(i, 1, 31) * 2.5, v = 36 + hash(i, 2, 31) * 44, x = 64 + Math.cos(a) * v * u, y = 108 + Math.sin(a) * v * 1.5 * u + 90 * u * u, s = 2 + hash(i, 3, 31) * 2; if (y < 128) { p.rect(Math.round(x), Math.round(y), s, s, RAMP.quake[1 + i % 3]); p.set(Math.round(x), Math.round(y), RAMP.quake[4]); } } } });
  /* 얼음 */
  const shard = (p, x, y, h, w, lean, R = RAMP.icy) => { for (let j = 0; j < h; j++) { const q = 1 - j / h, e = w * q, X = x + lean * j; for (let k = Math.ceil(-e); k <= e; k++) p.set(Math.round(X + k), y - j, R[k < -e * 0.35 ? 5 : k < e * 0.15 ? 4 : k < e * 0.6 ? 3 : 2]); } };
  big('ice_ring', 'Ice spikes', 136, 104, 72, 13, 20, (p, t) => { const L = []; for (let i = 0; i < 20; i++) { const r = i < 12 ? 1 : 0.55, a = i * P2 / (i < 12 ? 12 : 8) + (i < 12 ? 0 : 0.4); L.push([68 + Math.cos(a) * 52 * r, 72 + Math.sin(a) * 27 * r, 15 + hash(i, 1, 41) * 15, Math.cos(a) * 0.34, i < 12 ? 0.12 : 0, i]); } L.sort((a, b) => a[1] - b[1]); const fade = sm(0.72, 1, t); for (const [x, y, h, l, dl, i] of L) { const g = Math.min(1, Math.max(0, (t - dl) * 6)), up = g * (1 + 0.15 * Math.sin(g * 3.1)); if (!g || hash(i, 7, 7) < fade * 1.1) continue; oval(p, x, y, 5 * g, 2, RAMP.icy[3]); p.at(y); shard(p, x, Math.round(y), h * up, 4.2, l); } if (fade) for (let i = 0; i < 26; i++) { const a = hash(i, 1, 43) * P2, r = 20 + hash(i, 2, 43) * 36; p.at(72 + Math.sin(a) * r * 0.5).rect(Math.round(68 + Math.cos(a) * r), Math.round(64 + Math.sin(a) * r * 0.5 - fade * 14), 2, 1, RAMP.icy[3 + i % 3]); } });
  big('shatter', 'Ice shatter', 56, 56, 42, 9, 20, (p, t) => { if (t < 0.3) disc(p, 28, 28, 5 + t * 26, d => d > 0.7 ? RAMP.icy[4] : RAMP.icy[5]); for (let i = 0; i < 14; i++) { const a = i * 0.449 + hash(i, 1, 45) * 0.3, v = 10 + hash(i, 2, 45) * 15, r = v * Math.sqrt(t), x = 28 + Math.cos(a) * r, y = 28 + Math.sin(a) * r + 14 * t * t, l = 4.5 * (1 - t); for (let k = 0; k < l; k++) { p.set(Math.round(x + Math.cos(a) * k), Math.round(y + Math.sin(a) * k), RAMP.icy[5]); p.set(Math.round(x + Math.cos(a) * k) + 1, Math.round(y + Math.sin(a) * k), RAMP.icy[3]); } } });
  big('snowstorm', 'Snowstorm', 152, 120, 80, 12, 18, (p, t) => { const f = Math.sin(Math.min(1, t + 0.08) * 3.14); oval(p, 76, 80, 64, 33, RAMP.icy[3], f * 0.8, 1); oval(p, 76, 80, 62, 32, RAMP.icy[4], f * 0.5, 2); for (let y = 22; y < 112; y++) for (let x = 10; x < 142; x++) { const dx = (x - 76) / 64, dy = (y - 70) / 42, d = Math.hypot(dx, dy); if (d > 1 || (x + y & 1)) continue; const a = Math.atan2(dy, dx), n = vnoise(a * 3 - t * 9 + d * 5 + 20, d * 7, 48); if (n * f > 0.5 + d * 0.12) p.at(81 + (y - 68) * 0.8).set(x, y, RAMP.icy[n > 0.78 ? 5 : n > 0.66 ? 4 : 3]); } for (let k = 0; k < 5; k++) for (let i = 0; i < 52; i++) { const u = i / 52, a = u * 2.6 + t * 6 + k * 1.257, r = 18 + k * 10 + u * 6, x = 76 + Math.cos(a) * r, y = 76 - k * 5 + Math.sin(a) * r * 0.5; if (u < f && hash(i, k, 47) > 0.28) p.at(80 + Math.sin(a) * r * 0.5).rect(Math.round(x), Math.round(y), 2, u > 0.5 ? 2 : 1, RAMP.icy[u > 0.7 ? 5 : 4]); } for (let i = 0; i < 90; i++) { const l = (t * 1.6 + hash(i, 1, 49)) % 1, x = 76 + (hash(i, 2, 49) - 0.5) * 130 - l * 22 + 11, y = 8 + l * 84 + hash(i, 3, 49) * 16, d = Math.hypot((x - 76) / 66, (y - 62) / 52); if (d > 1 || hash(i, 4, 49) > f + 0.15) continue; p.at(80 + (hash(i, 5, 49) - 0.5) * 60); if (i % 5 === 0) { p.rect(Math.round(x) - 1, Math.round(y), 3, 1, RAMP.icy[5]); p.rect(Math.round(x), Math.round(y) - 1, 1, 3, RAMP.icy[5]); } else p.rect(Math.round(x), Math.round(y), 2, i % 2 + 1, RAMP.icy[4 + i % 2]); } }, { alpha: 0.85 });
  /* 번개 */
  big('thunder', 'Thunder strike', 64, 168, 152, 11, 22, (p, t) => { const f = t * 11 | 0, R = RAMP.volt; if (f < 7) { const th = f < 4 ? 3 : f < 6 ? 1.4 : 0.5; for (let b = 0; b < 3; b++) { let x = 32, tx = 32, y0 = b ? 26 + b * 30 : 0, y1 = b ? y0 + 34 : 152; if (b) x = 32 + (hash(y0 / 8 | 0, f >> 1, 51) - 0.5) * 22; for (let y = y0; y < y1; y++) { if (y % 9 === 0) tx = b ? x + (b & 1 ? 9 : -9) : 32 + (hash(y / 9 | 0, f >> 1, 51) - 0.5) * 24 * (1 - sm(120, 152, y)); x += (tx - x) * 0.34; const w = b ? 0 : th; for (let k = -w - 1; k <= w + 1; k++) if (!skyFade(x + k, y, 30)) p.set(Math.round(x + k), y, R[Math.abs(k) > w ? 2 : Math.abs(k) > w * 0.5 ? 4 : 5]); } } } const r = 6 + t * 22; if (t < 0.6) disc(p, 32, 150, (1 - t) * 9, d => R[d < 0.55 ? 5 : 4]); for (let w = 0; w < 2; w++) oval(p, 32, 152, r - w, (r - w) * 0.45, R[4 - w], 1.3 - t, w); for (let i = 0; i < 8; i++) { const a = -hash(i, 1, 53) * 3.1, v = (10 + hash(i, 2, 53) * 16) * Math.sqrt(t); if (t < 0.8) p.rect(Math.round(32 + Math.cos(a) * v), Math.round(150 + Math.sin(a) * v * 0.8), 2, 1, R[4 + (i & 1)]); } });
  big('spark', 'Electric burst', 56, 56, 42, 8, 20, (p, t) => { const f = t * 8 | 0, R = RAMP.volt; for (let b = 0; b < 7; b++) { let a = b * P2 / 7 + hash(b, f, 55), x = 28, y = 28; for (let i = 0; i < 4 + 3 * Math.sin(t * 3); i++) { a += (hash(i, b + f * 7, 56) - 0.5) * 1.6; const X = x + Math.cos(a) * 4, Y = y + Math.sin(a) * 4; fall(p, x, y, X, Y, R[i < 2 ? 5 : 4]); x = X; y = Y; } } if (t < 0.5) disc(p, 28, 28, 6 - t * 8, d => R[d < 0.6 ? 5 : 3]); });
  fxd('arc', 'Chain lightning', p => { let x = 4, y = 30; for (let i = 0; i < 8; i++) { const X = x + 5, Y = 24 + (hash(i, 2, 57) - 0.5) * 20; fall(p, x, y, X, Y, RAMP.volt[3], 2); fall(p, x, y, X, Y, RAMP.volt[5]); x = X; y = Y; } }, { link(g, x0, y0, x1, y1, t) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(3, d / 9 | 0), f = t * 24 | 0; if (t > 0.34) return; for (let s = 0; s < 2; s++) { let X = x0, Y = y0; for (let i = 1; i <= n; i++) { const q = i / n, o = i === n ? 0 : (hash(i, f + s * 31, 57) - 0.5) * (s ? 16 : 11), nx = x0 + (x1 - x0) * q - (y1 - y0) / d * o, ny = y0 + (y1 - y0) * q + (x1 - x0) / d * o, L = Math.ceil(Math.max(Math.abs(nx - X), Math.abs(ny - Y))) || 1; for (const [w, c] of s ? [[1, '#b48af0']] : [[3, '#b48af0'], [2, '#fff6a8'], [1, '#ffffff']]) { g.fillStyle = c; for (let k = 0; k <= L; k++) g.fillRect(Math.round(X + (nx - X) * k / L) - (w >> 1), Math.round(Y + (ny - Y) * k / L) - (w >> 1), w, w); } X = nx; Y = ny; } } } });
  /* 땅 */
  big('quake', 'Earthquake', 168, 120, 72, 14, 18, (p, t) => { const g = sm(0, 0.35, t), fade = sm(0.7, 1, t), R = RAMP.quake; for (let i = 0; i < 9; i++) { let a = i * P2 / 9 + hash(i, 1, 61) * 0.4, x = 84, y = 72; const n = 9 * g; for (let j = 0; j < n; j++) { a += (hash(j, i, 62) - 0.5) * 0.9; const X = x + Math.cos(a) * 8, Y = y + Math.sin(a) * 4.3; if (hash(j, i, 63) > fade) { p.at(FLOOR); fall(p, x, y, X, Y, R[0], j < 5 ? 3 : 2); fall(p, x, y - 1, X, Y - 1, R[4]); } x = X; y = Y; } } const r = 14 + t * 66; for (let w = 0; w < 3; w++) oval(p, 84, 72, r - w * 2, (r - w * 2) * 0.52, R[4 - w], 1.1 - t, w); for (let i = 0; i < 18; i++) { const a = i * P2 / 18 + hash(i, 2, 64), q = 18 + hash(i, 3, 64) * 50, d = q / 220, u = (t - d) * 1.9; if (u < 0 || u > 1) continue; const x = 84 + Math.cos(a) * q, y = 72 + Math.sin(a) * q * 0.52 - Math.sin(u * 3.14) * (14 + hash(i, 4, 64) * 20), s = 2 + hash(i, 5, 64) * 4; p.at(72 + Math.sin(a) * q * 0.52); disc(p, x, y, s, (e, j, k) => R[j + k < -s * 0.4 ? 4 : j + k < s * 0.6 ? 2 : 1]); } }, { under: false, light: false });
  /* 바람 */
  big('tornado', 'Whirlwind', 136, 120, 92, 14, 20, (p, t) => { const f = sm(0, 0.15, t) * (1 - sm(0.75, 1, t)), R = RAMP.gale; const wide = q => (5 + q * q * 38) * (0.6 + 0.4 * f), mid = q => 68 + Math.sin(q * 6 - t * 12) * 7 * q, H = 74, rw = wide(1), ry = rw * 0.3, rx = mid(1);
    /* 입구: 위에서 내려다본 타원. 안쪽 벽이 들여다보이고 소용돌이가 가운데로 감긴다 */
    for (let y = -ry; y <= ry; y++) for (let x = -rw; x <= rw; x++) { const r = Math.hypot(x / rw, y / ry), a = Math.atan2(y / ry, x / rw), k = Math.sin(a * 2 + r * 9 - t * 25) + vnoise(x / 6, y / 3 + t * 6, 68) * 0.8 - 0.4; if (r > 1 || hash(Math.round(x), Math.round(y) + 90, 66) > f * 1.5 || k < 0 && (Math.round(x) + Math.round(y) & 1) || r > 0.86 && k < -0.2) continue; p.at(86).set(Math.round(rx + x), Math.round(92 - H + y), R[r > 0.9 ? 5 : k > 0.75 ? 4 : k > 0.1 ? 2 : 1]); }
    for (let y = 0; y < H + ry; y++) { const q = Math.min(1, y / H), w = wide(q), X = mid(q); for (let x = -w; x <= w; x++) { const e = x / w, c = Math.sqrt(1 - e * e); if (y > H - c * ry) continue; const k = Math.sin((y + c * w * 0.34) * (0.62 - q * 0.26) + e * 1.5 - t * 25 + vnoise(x / 7, y / 9, 65)) - Math.abs(e) * 0.3; if (hash(Math.round(x), y, 66) > f * 1.5 || k < -0.35 && (Math.round(x) + y & 1)) continue; p.at(k > 0.1 ? 95 : 86).set(Math.round(X + x), 92 - y, R[k > 0.72 ? 5 : k > 0.35 ? 4 : k > -0.1 ? 3 : k > -0.35 ? 2 : 1]); } }
    /* 입구에서 풀려 나가는 바람결 */
    for (let s = 0; s < 4; s++) for (let i = 0; i < 26; i++) { const u = i / 26, a = s * 1.571 - t * 11 - u * 1.5, r = 1.02 + u * 0.3; if (hash(i, s, 69) > f * 1.2 - u * 0.6) continue; p.at(92 + Math.sin(a) * 8).rect(Math.round(rx + Math.cos(a) * rw * r), Math.round(92 - H - u * 5 + Math.sin(a) * ry * r), 2, 1, R[u < 0.4 ? 5 : u < 0.7 ? 4 : 3]); }
    for (let w = 0; w < 2; w++) oval(p, 68, 92, (20 + t * 44) - w * 2, ((20 + t * 44) - w * 2) * 0.41, R[4 - w], 1.1 - t, w); for (let i = 0; i < 20; i++) { const a = i * 0.9 + t * 9, q = (hash(i, 1, 67) + t * 0.5) % 1, r = 10 + q * 46, x = 68 + Math.cos(a) * r, y = 90 - q * 74 + Math.sin(a) * r * 0.25; if (f > 0.15) { p.at(92 + Math.sin(a) * r * 0.4).rect(Math.round(x), Math.round(y), 3, 2, RAMP.leaf[3 + i % 3]); p.set(Math.round(x) + 3, Math.round(y) + 1, RAMP.leaf[2]); } } }, { light: false, alpha: 0.82 });
  big('leaf_cut', 'Leaf cut', 56, 56, 42, 8, 22, (p, t) => { for (let k = 0; k < 2; k++) { const s = k ? -1 : 1, u = clamp01(t * 2.2 - k * 0.35); for (let i = 0; i < 40; i++) { const q = i / 40; if (q > u || q < t * 1.9 - 0.9) continue; const w = 2.6 * Math.sin(q * 3.14), x = 28 + (q - 0.5) * 42 * s, y = 12 + q * 32 + Math.sin(q * 3.1) * -5; for (let j = -w; j <= w; j++) p.set(Math.round(x), Math.round(y + j), RAMP.life[Math.abs(j) < 1 ? 5 : 3]); } } for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 5 + 20 * t; if (t < 0.85) p.rect(Math.round(28 + Math.cos(a) * r), Math.round(28 + Math.sin(a) * r + t * 6), 2, 1, RAMP.leaf[3 + i % 3]); } });
  /* 물 */
  big('wave', 'Rising wave', 72, 72, 58, 11, 20, (p, t) => { const R = RAMP.sea, h = 42 * Math.sin(Math.min(1, t * 1.25 + 0.08) * 3.1); for (let x = -28; x <= 28; x++) { const e = 1 - (x / 29) ** 2, top = h * Math.sqrt(e) * (0.82 + 0.18 * Math.sin(x * 0.45 + t * 9)); for (let y = 0; y < top; y++) { const q = y / top, n = Math.sin(x * 0.5 + y * 0.28 + t * 10); p.set(36 + x, 58 - y + Math.round((1 - e) * -2), R[q > 0.86 ? 5 : q > 0.72 ? 4 : n > 0.72 ? 4 : n > 0 ? 3 : q < 0.3 ? 1 : 2]); } } for (let i = 0; i < 16; i++) { const a = -0.3 - hash(i, 1, 71) * 2.5, v = 14 + hash(i, 2, 71) * 26, x = 36 + Math.cos(a) * v * (0.4 + t), y = 50 - h * 0.7 + Math.sin(a) * v * t * 0.8 + 34 * t * t; if (y < 60) disc(p, x, y, 1.8 * (1.2 - t), d => R[d < 0.5 ? 5 : 4]); } for (let w = 0; w < 2; w++) oval(p, 36, 59, 12 + t * 22 - w, 4 + t * 7 - w * 0.5, R[5 - w], 1.1 - t * 0.9, w); }, { alpha: 0.88 });
  /* 독 */
  big('mist', 'Poison mist', 128, 96, 62, 12, 15, (p, t) => { const f = Math.sin(Math.min(1, t + 0.06) * 3.14), R = RAMP.venom; for (let y = 14; y < 88; y++) for (let x = 6; x < 122; x++) { const d = Math.hypot((x - 64) / 56, (y - 54) / 32), n = vnoise(x / 11 + t * 1.6, y / 8 - t * 1.2, 73) * 0.65 + vnoise(x / 5 - t, y / 4 + t, 74) * 0.35, v = n * 1.3 + (1 - d) * 0.75 + f * 0.3 - 0.95; if (d > 1 || v < 0) continue; if (v < 0.34 && (x + y & 1)) continue; p.at(63 + (y - 52) * 0.9).set(x, y, R[v > 0.62 ? 3 : v > 0.36 ? 2 : 1]); } for (let i = 0; i < 12; i++) { const l = (t + hash(i, 1, 75)) % 1, x = 22 + hash(i, 2, 75) * 84, y = 74 - l * 44, r = (1.5 + 3 * hash(i, 3, 75)) * Math.sin(l * 3.1); if (r < 0.8) continue; p.at(i & 1 ? 52 : 72); disc(p, x, y, r, (d, a, b) => d > 0.68 ? R[4] : a < 0 && b < 0 ? R[5] : R[3]); } }, { light: false, alpha: 0.8 });
  /* 어둠 */
  big('vortex', 'Dark vortex', 176, 112, 60, 14, 19, (p, t) => { const f = Math.sin(Math.min(1, t + 0.06) * 3.14), R = RAMP.shade, mx = 80 * (1 - t * 0.35); for (let y = 0; y < 112; y++) for (let x = 0; x < 176; x++) { const dx = x - 88, dy = (y - 60) * 1.9, d = Math.hypot(dx, dy), q = d / mx; if (q > 1) continue; p.at(FLOOR); const s = Math.sin(Math.atan2(dy, dx) * 4 + 26 / (q + 0.22) * 0.5 + t * 13); if (q < 0.2 * f) p.set(x, y, R[q < 0.13 * f ? 0 : 1]); else if (s > 0.3 + q * 0.5 + (1 - f) * 0.7) p.set(x, y, R[s > 0.86 ? 4 : q < 0.5 ? 3 : 2]); } oval(p, 88, 60, 15 * f, 8 * f, R[5]); for (let i = 0; i < 22; i++) { const l = (t * 1.3 + hash(i, 1, 77)) % 1, a = hash(i, 2, 77) * P2 + l * 3, r = 78 * (1 - l); p.at(60 + Math.sin(a) * r * 0.52).rect(Math.round(88 + Math.cos(a) * r), Math.round(60 + Math.sin(a) * r * 0.52), 2, 1, R[5]); } });
  fxd('soul', 'Life drain', p => { for (let i = 0; i < 7; i++) disc(p, 6 + i * 6, 24 + Math.sin(i) * 6, 1.5 + i * 0.35, d => RAMP.blood[d < 0.5 ? 5 : 3]); }, { link(g, x0, y0, x1, y1, t) { for (let i = 0; i < 16; i++) { const q = t * 2.1 - i * 0.055; if (q < 0 || q > 1) continue; const e = q * q * (3 - 2 * q), o = Math.sin(q * 3.14) * ((i % 3) - 1) * 15 + Math.sin(q * 9 + i) * 2, d = Math.hypot(x1 - x0, y1 - y0) || 1, x = Math.round(x0 + (x1 - x0) * e - (y1 - y0) / d * o), y = Math.round(y0 + (y1 - y0) * e + (x1 - x0) / d * o), s = i % 4 === 0 ? 4 : 3; g.fillStyle = '#b82848'; g.fillRect(x - (s >> 1), y - (s >> 1), s, s); g.fillStyle = i & 1 ? '#ff9a94' : '#ffe2d8'; g.fillRect(x - (s >> 1), y - (s >> 1), s - 1, s - 2); } } });
  big('bite', 'Draining bite', 56, 56, 42, 9, 20, (p, t) => { const R = RAMP.blood, c = sm(0, 0.35, t), o = 15 * (1 - c); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = 12 + i * 8, h = i & 1 ? 7 : 11; if (t < 0.65) for (let j = 0; j < h; j++) { const w = 3 * (1 - j / h); for (let k = -w; k <= w; k++) p.set(Math.round(x + k), Math.round(28 + s * (o + h - j)) - s * 3, R[k < 0 ? 5 : 4]); } } if (t > 0.3) for (let i = 0; i < 12; i++) { const a = i * 0.524, r = (t - 0.3) * 32; disc(p, 28 + Math.cos(a) * r, 28 + Math.sin(a) * r, 2.4 * (1.05 - t), d => R[d < 0.5 ? 4 : 3]); } });
  /* 빛 */
  big('judgement', 'Falling light', 176, 168, 124, 15, 19, (p, t) => { const R = RAMP.holy, f = sm(0, 0.12, t) * (1 - sm(0.72, 1, t)); for (let w = 0; w < 3; w++) { const r = (w === 2 ? 48 : 70 - w * 2) * sm(0, 0.2, t); oval(p, 88, 124, r, r * 0.5, R[4 - w], f * 1.3, w); } for (let i = 0; i < 7; i++) { const a = i * P2 / 6, x = i === 6 ? 88 : 88 + Math.cos(a) * 46, y = i === 6 ? 124 : 124 + Math.sin(a) * 23, d = i === 6 ? 0.12 : i * 0.06, u = clamp01((t - d) * 1.7), w = (i === 6 ? 13 : 6) * Math.sin(u * 3.14); if (w < 0.6) continue; p.at(i === 6 ? 120 : y); for (let Y = 0; Y < y; Y++) for (let k = -w; k <= w; k++) { const e = Math.abs(k) / w; if (e > Math.min(1, 0.3 + Y / 30) || skyFade(x + k, Y, 44)) continue; if (e > 0.72 && vnoise((x + k) / 3, Y / 9 + t * 11, 79) < 0.45) continue; p.set(Math.round(x + k), Y, R[e < 0.35 ? 5 : e < 0.7 ? 4 : 3]); } oval(p, x, y, w * 1.7, w * 0.8, R[5]); oval(p, x, y, w * 2.1, w, R[4]); } for (let i = 0; i < 22; i++) { const l = (t + hash(i, 1, 81)) % 1; p.at(124 + (hash(i, 5, 81) - 0.5) * 50); if (hash(i, 4, 81) < f) glint(p, Math.round(20 + hash(i, 2, 81) * 136), Math.round(140 - l * 90 + hash(i, 3, 81) * 10), Math.sin(l * 3.1) * (i % 3 ? 0.5 : 0.9), R); } }, { alpha: 0.74 });
  /* 생명 */
  big('bloom', 'Healing light', 96, 104, 76, 14, 18, (p, t) => { const R = RAMP.life, f = sm(0, 0.15, t) * (1 - sm(0.7, 1, t)); for (let s = 0; s < 2; s++) for (let i = 0; i < 46; i++) { const u = i / 46, a = u * 7 + t * 8 + s * 3.14, r = 25 * (1 - u * 0.35), y = 76 - u * 66 * sm(0, 0.5, t); if (u > t * 2.2 || u < t * 1.5 - 0.6) continue; p.at(77 + Math.sin(a) * r * 0.4).rect(Math.round(48 + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.4), 2, 2, R[Math.sin(a) > 0 ? 5 : 3]); } for (let i = 0; i < 7; i++) { const l = (t * 1.1 + i * 0.37) % 1, x = Math.round(18 + i * 10), y = Math.round(78 - l * 58), q = hash(i, 1, 83) > 0.5 ? 1 : 0; if (f < 0.2) continue; p.at(i & 1 ? 68 : 84).rect(x, y - 2 - q, 2, 6 + q * 2, R[4]); p.rect(x - 2 - q, y, 6 + q * 2, 2, R[4]); p.rect(x, y, 2, 2, R[5]); } oval(p, 48, 76, 30 * sm(0, 0.3, t), 14 * sm(0, 0.3, t), R[4], f, 1); });
  big('spring_rain', 'Spring rain', 120, 112, 78, 14, 16, (p, t) => { const R = RAMP.life, f = sm(0, 0.12, t) * (1 - sm(0.8, 1, t)); for (let y = 52; y < 104; y++) for (let x = 8; x < 112; x++) { const d = Math.hypot((x - 60) / 51, (y - 78) / 25); if (d < 1 && (x + y & 1) && vnoise(x / 6, y / 4 + t * 2, 86) * f > 0.42 + d * 0.22) p.at(FLOOR).set(x, y, R[d < 0.6 ? 4 : 3]); } for (let i = 0; i < 52; i++) { const l = (t * 1.8 + hash(i, 1, 85)) % 1, a = hash(i, 2, 85) * P2, r = Math.sqrt(hash(i, 3, 85)) * 50, x = Math.round(60 + Math.cos(a) * r), gy = 78 + Math.sin(a) * r * 0.5; if (hash(i, 4, 85) > f) continue; p.at(gy); if (l < 0.7) { const y = Math.round(gy - (0.7 - l) * 100); p.rect(x, y, 2, 6, R[4]); p.rect(x, y + 4, 2, 3, R[5]); } else oval(p, x, gy, (l - 0.7) * 16, (l - 0.7) * 7, R[4]); } for (let i = 0; i < 9; i++) { const a = i * P2 / 9 + 0.3, x = Math.round(60 + Math.cos(a) * 38), y = Math.round(78 + Math.sin(a) * 19), h = 8 * sm(0.15 + i * 0.03, 0.5 + i * 0.03, t) * (1 - sm(0.85, 1, t)); if (h < 1) continue; p.at(y).rect(x, y - h, 1, h, R[1]); p.rect(x - 2, y - h, 2, 2, R[3]); p.rect(x + 1, y - h - 1, 3, 2, R[3]); p.set(x + 2, y - h - 1, R[4]); } }, { alpha: 0.85 });
  /* 지키기, 힘, 속도 */
  const dome = (p, x, y, r, t, R, a) => { for (let j = -r; j <= 6; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j > 0 ? j * (r / 7) : j) / r; if (d > 1) continue; const edge = d > 0.93, hx = Math.abs(((i + 40 + (Math.round(j / 5) & 1) * 5) % 10) - 5) < 1 || ((j + 60) % 5 === 0 && d > 0.45), shine = Math.abs(i * 0.8 + j + r * 1.1 - t * r * 3.4) < 3; p.at(edge || shine || j > -r * 0.5 ? y + 4 : y - 4); if (edge) p.set(x + i, y + j, R[5]); else if (d > 0.84) p.set(x + i, y + j, R[3]); else if (shine && (i + j & 1)) p.set(x + i, y + j, R[5]); else if (hx && d > 0.5 && (i + j & 1)) p.set(x + i, y + j, R[a]); } };
  big('barrier', 'Barrier', 64, 64, 50, 12, 18, (p, t) => { dome(p, 32, 48, Math.round(23 * Math.min(1, sm(0, 0.3, t) * 1.1)) || 1, t, RAMP.icy, 3); if (t < 0.5) for (let i = 0; i < 8; i++) { const a = i * P2 / 8, r = 20 + t * 16; glint(p, Math.round(32 + Math.cos(a) * r), Math.round(34 + Math.sin(a) * r * 0.8), 0.6 - t, RAMP.icy); } });
  big('barrier_loop', 'Barrier (standing)', 64, 64, 50, 12, 9, (p, t) => dome(p, 32, 48, 23, t * 1.3, RAMP.icy, 3)); big('guard', 'Blocked', 64, 64, 50, 7, 22, (p, t) => { const r = 23 + t * 5; for (let w = 0; w < 3 * (1 - t) + 1; w++) oval(p, 32, 30, r - w, r - w, RAMP.icy[5 - w], 1.1 - t, w); for (let i = 0; i < 10; i++) { const a = i * 0.628, q = 18 + t * 12; p.rect(Math.round(32 + Math.cos(a) * q), Math.round(30 + Math.sin(a) * q), 2, 2, RAMP.icy[5]); } });
  big('roar', 'Battle cry', 112, 104, 74, 13, 20, (p, t) => { const R = RAMP.fire; for (let k = 0; k < 3; k++) { const u = clamp01(t * 1.5 - k * 0.2); if (u <= 0 || u >= 1) continue; const r = 12 + u * 40; for (let w = 0; w < 2; w++) oval(p, 56, 74, r - w, (r - w) * 0.5, R[4 - w], 1.15 - u, k + w); } for (let y = 0; y < 62; y++) { const q = y / 62, f = sm(0, 0.2, t) * (1 - sm(0.6, 1, t)), w = 21 * (1 - q * 0.6) * f; for (let x = -w; x <= w; x++) { const n = vnoise((x + 60) / 4, y / 8 - t * -9, 87), e = Math.abs(x) / (w || 1); if (e < 0.52 || n < 0.42 + q * 0.25) continue; p.at(q < 0.2 ? 77 : 70).set(Math.round(56 + x), 74 - y, R[n > 0.7 ? 5 : n > 0.56 ? 4 : 3]); } } for (let k = 0; k < 2; k++) { const y = Math.round(40 - ((t * 1.3 + k * 0.5) % 1) * 30); p.at(78); if (t < 0.85) for (let i = -8; i <= 8; i++) p.rect(56 + i, y + Math.round(Math.abs(i) * 0.75), 1, 3, R[4 + k]); } });
  big('haste', 'Tailwind', 88, 72, 54, 11, 20, (p, t) => { const R = RAMP.gale; for (let i = 0; i < 9; i++) { const u = (t * 1.6 + hash(i, 1, 89)) % 1, y = 12 + i * 5, l = 12 + hash(i, 2, 89) * 16, x = 88 - u * 104; p.at(i % 3 ? 46 : 62); if (Math.sin(t * 3.1) > 0.1) for (let k = 0; k < l; k++) p.set(Math.round(x + k), Math.round(y + Math.sin((x + k) / 9) * 1.5), R[k < 4 ? 5 : k < l * 0.5 ? 4 : 2]); } for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const f = sm(0, 0.3, t) * (1 - sm(0.7, 1, t)), L = (15 - j * 3) * f; p.at(50); for (let k = 0; k < L; k++) p.rect(Math.round(44 + s * (7 + k)), Math.round(50 - j * 3 - k * 0.55), 1, 2, R[k > L - 4 ? 5 : 4]); } }, { light: false });
  /* 칼 */
  big('spin', 'Spinning slash', 112, 76, 46, 9, 24, (p, t) => { const R = RAMP.blade, e = t * 9.5, s = Math.max(0, t * 12 - 4.2); for (let y = 0; y < 76; y++) for (let x = 0; x < 112; x++) { const dx = x - 56, dy = (y - 40) * 1.75, r = Math.hypot(dx, dy); if (r > 50 || r < 20) continue; let a = Math.atan2(dy, dx) + 1.2; while (a < s) a += P2; if (a > e) continue; const k = (a - s) / (e - s + 0.01), th = 20 * Math.pow(k, 0.7); if (r > 50 - th) p.at(47 + (y - 41) * 0.8).set(x, y, R[r > 47 ? 5 : r > 50 - th * 0.45 ? 4 : r > 50 - th * 0.75 ? 3 : 2]); } });
  big('cross', 'Cross cut', 64, 64, 46, 9, 22, (p, t) => { const R = RAMP.blade; for (let k = 0; k < 2; k++) { const s = k ? -1 : 1, u = clamp01(t * 3 - k * 0.5); for (let i = 0; i < 60; i++) { const q = i / 60; if (q > u || q < t * 1.7 - 0.8) continue; const w = 3.4 * Math.sin(q * 3.14) * (1.2 - t), x = 32 + (q - 0.5) * 54 * s, y = 32 + (q - 0.5) * 46; for (let j = -w; j <= w; j++) p.set(Math.round(x), Math.round(y + j), R[Math.abs(j) < 1.3 ? 5 : 3]); } } if (t < 0.55) glint(p, 32, 32, 1, R); });
  /* 검술: 한 줄 베기, 내려찍기, 받아치기 */
  big('cut', 'Single cut', 56, 56, 42, 7, 24, (p, t) => { const R = RAMP.blade, u = clamp01(t * 3.2), b = t * 1.7 - 0.7; for (let i = 0; i < 64; i++) { const q = i / 63; if (q > u || q < b) continue; const w = 3.8 * Math.sin(q * 3.14) * (1.15 - t * 0.8), x = 50 - q * 44, y = 8 + q * 36 - Math.sin(q * 3.14) * 7; for (let j = -w; j <= w; j += 0.5) p.rect(Math.round(x + j * 0.5), Math.round(y + j), 2, 1, R[j < w * 0.25 ? 5 : j < w * 0.65 ? 4 : 2]); } if (t > 0.1 && t < 0.7) for (let i = 0; i < 6; i++) { const a = 2.2 + hash(i, 1, 101) * 1.2, r = 8 + t * 30 * hash(i, 2, 101); p.rect(Math.round(24 + Math.cos(a) * r), Math.round(30 + Math.sin(a) * r), 2, 1, R[5]); } });
  big('slam', 'Blade slam', 136, 120, 84, 12, 21, (p, t) => { const R = RAMP.blade, Q = RAMP.quake, h = 0.16; if (t < 0.34) { const w = 9 * (1 - t * 2.6); for (let y = 4; y < 84; y++) { const q = y / 84, e = w * q; for (let k = -e; k <= e; k++) p.set(Math.round(68 + k), y, R[Math.abs(k) < e * 0.45 ? 5 : 4]); } } if (t < h) return; const u = (t - h) / (1 - h), r = 10 + 46 * Math.pow(u, 0.5); for (let w = 0; w < 4; w++) oval(p, 68, 84, r - w * 1.5, (r - w * 1.5) * 0.5, w < 2 ? R[5 - w] : Q[4 - (w - 2)], 1.25 - u, w); for (let i = 0; i < 8; i++) { let a = i * P2 / 8 + 0.3, x = 68, y = 84; const n = 5 * Math.min(1, u * 4); for (let j = 0; j < n; j++) { a += (hash(j, i, 103) - 0.5) * 0.7; const X = x + Math.cos(a) * 7, Y = y + Math.sin(a) * 3.6; if (hash(j, i, 104) > u * 1.3 - 0.4) { p.at(FLOOR); fall(p, x, y, X, Y, Q[0], 2); fall(p, x, y - 1, X, Y - 1, Q[4]); } x = X; y = Y; } } for (let i = 0; i < 14; i++) { const a = -0.25 - hash(i, 1, 105) * 2.64, v = 26 + hash(i, 2, 105) * 34, x = 68 + Math.cos(a) * v * u * 1.1, y = 82 + Math.sin(a) * v * 1.9 * u + 74 * u * u, s = 1.4 + hash(i, 3, 105) * 2.2; p.at(84 + (hash(i, 4, 105) - 0.5) * 36); if (y < 92) disc(p, x, y, s, (d, j, k) => Q[j + k < 0 ? 4 : 2]); } p.at(86); if (u < 0.3) disc(p, 68, 82, 13 * (1 - u * 3), d => R[d < 0.6 ? 5 : 4]); });
  big('parry', 'Ready to counter', 72, 72, 54, 14, 12, (p, t) => { const R = RAMP.blade, f = sm(0, 0.12, t) * (1 - sm(0.85, 1, t)), r = 25; oval(p, 36, 54, 22 * f, 9 * f, R[4], 0.7, 1); for (let s = 0; s < 2; s++) { const a0 = t * 9 + s * 3.14; for (let i = 0; i < 40; i++) { const q = i / 40, a = a0 - q * 1.9, w = 3.2 * (1 - q) * f; for (let k = 0; k < w; k++) p.at(55 + Math.sin(a) * 9).set(Math.round(36 + Math.cos(a) * (r - k)), Math.round(38 + Math.sin(a) * (r - k) * 0.8), R[k < 1 ? 5 : q < 0.4 ? 4 : 3]); } } p.at(58); glint(p, 48, 24, Math.sin(t * 12) * f, R); });
  big('riposte', 'Striking back', 128, 104, 68, 9, 22, (p, t) => { const R = RAMP.blade, H = RAMP.holy; const r0 = 12 + t * 46; p.up = 69; for (let w = 0; w < 3; w++) oval(p, 64, 56, r0 - w, (r0 - w) * 0.62, H[5 - w], 1.15 - t, w); p.up = 0; for (let k = 0; k < 2; k++) { const s = k ? -1 : 1, u = clamp01(t * 3.4 - k * 0.4), b = t * 1.8 - 0.8; for (let i = 0; i < 130; i++) { const q = i / 129; if (q > u || q < b) continue; const w = 6 * Math.sin(q * 3.14) * (1.15 - t), x = 64 + (q - 0.5) * 108 * s, y = 52 + (q - 0.5) * 62 - Math.sin(q * 3.14) * 8; for (let j = -w; j <= w; j++) p.set(Math.round(x), Math.round(y + j), R[Math.abs(j) < w * 0.45 ? 5 : j < 0 ? 4 : 2]); } } if (t < 0.45) glint(p, 64, 50, 1, H); });
  /* 무투: 주먹, 올려치기, 발차기, 장풍, 기합. 주먹과 발은 도트로 찍는다 */
  const FIST = ['..aaaaaa..', '.abbabbab.', 'abbbabbabb', 'abbbabbabb', 'accbaccacb', '.aaaaaaacc', 'abbbbbbacc', 'abccccccc.', '.aaaaaaa..'], UPF = ['..aaaa..', '.abbbba.', 'abababba', 'abababbc', 'aaaaaabc', 'abbbbacc', '.abcccc.', '..bccc..', '..bccc..', '..bccc..', '..accc..'], BOOT = ['......aaaaa', '.....abbbba', 'ddd..abbcca', 'deed.abbcca', 'deeddabbcca', 'deeeeabbcca', 'deeeebbccca', 'dfeeebcccca', 'dfeeecccaa.', 'dffffeaa...', '.ddddd.....'], SKIN = R => ({ a: hexRGB('#7a3420'), b: hexRGB('#ffe0b4'), c: hexRGB('#e8a670'), d: hexRGB('#3a1c14'), e: hexRGB('#a85830'), f: hexRGB('#6e3420') });
  const star = (p, x, y, r, n, t, R, sd) => { for (let i = 0; i < n; i++) { const a = i * P2 / n + sd, L = r * (i & 1 ? 0.62 : 1); for (let k = L * t * 0.8; k < L; k++) { const w = 2.6 * (1 - k / L) * (1.2 - t); for (let j = -w; j <= w; j++) p.set(Math.round(x + Math.cos(a) * k - Math.sin(a) * j), Math.round(y + Math.sin(a) * k + Math.cos(a) * j), R[Math.abs(j) < w * 0.5 ? 5 : k < L * 0.6 ? 4 : 3]); } } };
  big('punch', 'Punch', 56, 56, 42, 6, 24, (p, t) => { star(p, 28, 28, 13 + t * 12, 10, t, RAMP.ki, 0.3); if (t < 0.55) p.art(23, 24 - Math.round(t * 2), FIST, SKIN()); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.5, r = 12 + t * 16; p.rect(Math.round(28 + Math.cos(a) * r), Math.round(28 + Math.sin(a) * r), 2, 2, RAMP.ki[t < 0.5 ? 5 : 3]); } });
  big('uppercut', 'Rising fist', 80, 128, 104, 11, 21, (p, t) => { const R = RAMP.ki, u = sm(0, 0.45, t), y0 = 102 - 74 * u, f = 1 - sm(0.55, 1, t); for (let y = y0; y < 104; y++) { const q = (y - y0) / (104 - y0 + 1), w = (4 + 10 * Math.sin(q * 2.6)) * f; for (let x = -w; x <= w; x++) { const e = Math.abs(x) / (w || 1), n = vnoise((x + 40) / 3, y / 9 + t * 12, 107); if (e > 0.5 && n < 0.3 + q * 0.35) continue; if (q > 0.45 && n < q * 0.75) continue; p.at(e < 0.6 ? 98 : 107).set(Math.round(40 + x), Math.round(y), R[e < 0.3 && q < 0.6 ? 5 : e < 0.65 ? 4 : q < 0.5 ? 3 : 2]); } } for (let s = 0; s < 2; s++) for (let i = 0; i < 44; i++) { const q = i / 44, a = q * 7 + s * 3.14 + t * 6, Y = 100 - q * 70 * u, r = 19 - q * 7; if (hash(i, s, 108) < f ) p.at(105 + Math.sin(a) * 9).rect(Math.round(40 + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r * 0.3), 2, 2, R[Math.sin(a) > 0.3 ? 5 : 3]); } const r = 8 + t * 26; for (let w = 0; w < 2; w++) oval(p, 40, 104, r - w, (r - w) * 0.45, R[4 - w], 1.1 - t, w); p.at(108); if (t < 0.72) { star(p, 40, y0 + 2, 15 * (1 - t), 8, t, R, 0.2); p.art(36, Math.round(y0 - 4), UPF, SKIN()); } });
  big('kick', 'Kick impact', 112, 88, 60, 9, 22, (p, t) => { const R = RAMP.ki, c = [56, 46]; for (let w = 0; w < 3; w++) { const r = 10 + t * 38 - w * 1.5; oval(p, c[0], c[1], r, r * 0.74, R[5 - w], 1.2 - t, w); } star(p, c[0], c[1], 22 + t * 24, 14, t, R, 0.12); for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, r = 14 + t * 34; disc(p, c[0] + Math.cos(a) * r, c[1] + 10 + Math.sin(a) * r * 0.5, 3.6 * (1 - t), d => RAMP.smoke[d < 0.6 ? 4 : 3]); } if (t < 0.5) p.art(51, 40, BOOT, SKIN()); });
  big('palm_hit', 'Force burst', 88, 88, 58, 10, 21, (p, t) => { const R = RAMP.ki; for (let k = 0; k < 3; k++) { const u = clamp01(t * 1.5 - k * 0.2); if (u <= 0 || u >= 1) continue; const r = 6 + u * 32; for (let w = 0; w < 2; w++) oval(p, 44, 44, r - w, r - w, R[5 - w - (k ? 1 : 0)], 1.2 - u, k + w); } if (t < 0.45) disc(p, 44, 44, 13 * (1 - t * 1.9), d => R[d < 0.5 ? 5 : d < 0.8 ? 4 : 3]); for (let i = 0; i < 14; i++) { const a = i * 0.449, r = 12 + 28 * Math.sqrt(t), L = 7 * (1 - t); fall(p, 44 + Math.cos(a) * r, 44 + Math.sin(a) * r, 44 + Math.cos(a) * (r + L), 44 + Math.sin(a) * (r + L), R[4]); } });
  big('focus', 'Gathered force', 104, 120, 90, 15, 19, (p, t) => { const R = RAMP.ki, f = sm(0.12, 0.4, t) * (1 - sm(0.75, 1, t)); if (t < 0.5) for (let i = 0; i < 18; i++) { const a = i * P2 / 18 + hash(i, 1, 109), q = (t * 2.4 + hash(i, 2, 109) * 0.5) % 1, r = 46 * (1 - q); p.at(91 + Math.sin(a) * r * 0.5); fall(p, 52 + Math.cos(a) * r, 74 + Math.sin(a) * r * 0.8, 52 + Math.cos(a) * (r + 7), 74 + Math.sin(a) * (r + 7) * 0.8, R[q > 0.5 ? 5 : 4]); } for (let y = 0; y < 78; y++) { const q = y / 78, w = (17 + 6 * Math.sin(q * 4 + t * 9)) * Math.sqrt(1 - q) * f; for (let x = -w; x <= w; x++) { const e = Math.abs(x) / (w || 1), n = vnoise((x + 50) / 4, y / 7 - t * 11, 110); if (e < 0.62 && ((Math.round(x) + y) & 1 || n < 0.4) || n < 0.26 + q * 0.3 - e * 0.1) continue; p.at(q < 0.25 && e > 0.5 ? 94 : 84).set(Math.round(52 + x), 92 - y, R[n > 0.72 ? 5 : n > 0.55 ? 4 : e > 0.8 ? 2 : 3]); } } const u = clamp01((t - 0.35) * 2); if (u > 0 && u < 1) for (let w = 0; w < 3; w++) oval(p, 52, 90, 12 + u * 38 - w, (12 + u * 38 - w) * 0.45, R[5 - w], 1.15 - u, w); for (let i = 0; i < 8; i++) { const l = (t * 1.5 + hash(i, 3, 111)) % 1; p.at(i & 1 ? 82 : 98); if (f > 0.3) p.rect(Math.round(32 + hash(i, 4, 111) * 40), Math.round(92 - l * 70), 2, 2, RAMP.quake[4]); } }, { alpha: 0.9 });
  /* 활: 화살비 */
  big('arrowrain', 'Arrow rain', 136, 168, 120, 11, 18, (p, t) => { const R = RAMP.shaft, B = RAMP.blade; for (let w = 0; w < 2; w++) oval(p, 68, 120, 50 - w, 25 - w * 0.6, R[3 - w], 0.55 * (1 - t), w); for (let i = 0; i < 11; i++) { const a = hash(i, 1, 113) * P2, r = Math.sqrt(hash(i, 2, 113)) * 46, gx = 68 + Math.cos(a) * r, gy = 120 + Math.sin(a) * r * 0.5, d = hash(i, 3, 113) * 0.4, u = (t - d) / 0.32; if (u < 0) continue; const k = Math.min(1, u), x = gx + (1 - k) * 34, y = gy - (1 - k) * 118, fade = clamp01((t - d - 0.45) * 3.5); if (hash(i, 9, 113) < fade) continue; p.at(gy); const L = k < 1 ? 19 : 13; for (let j = 0; j < L; j++) { const X = Math.round(x + j * 0.28), Y = Math.round(y - j); if (k < 1 && j < 4) p.rect(X - (j > 1 ? 1 : 0), Y, j > 1 ? 3 : 1, 1, B[5 - (j & 1)]); else p.rect(X, Y, 2, 1, j > L - 6 ? (j & 1 ? R[5] : RAMP.blood[3]) : R[2]); if (j > L - 6) { p.set(X - 1, Y, R[5]); p.set(X + 2, Y, R[4]); } } if (k < 1) fall(p, x + L * 0.28, y - L, x + L * 0.28 + 6, y - L - 20, R[4]); else if (u < 2) { const e = u - 1; for (let j = 0; j < 5; j++) { const b = -0.4 - j * 0.58; p.rect(Math.round(gx + Math.cos(b) * (3 + e * 10)), Math.round(gy + Math.sin(b) * (2 + e * 7)), 2, 2, RAMP.quake[4]); } oval(p, gx, gy, 3 + e * 7, 1.5 + e * 3, R[4], 1 - e * 0.6, i); } } }, { light: false });
  /* 이동, 잠 */
  big('blink', 'Blink', 56, 72, 58, 9, 22, (p, t) => { const R = RAMP.shade, f = Math.sin(t * 3.14), w = 12 * (1 - t); for (let y = 0; y < 52; y++) for (let x = -w; x <= w; x++) if (hash(x + 40 | 0, y >> 2, t * 9 | 0) > 0.25 + t * 0.5) p.set(Math.round(28 + x), 58 - y, R[Math.abs(x) < w * 0.3 ? 5 : Math.abs(x) < w * 0.7 ? 4 : 3]); for (let i = 0; i < 14; i++) { const a = hash(i, 1, 91) * P2, r = 8 + t * 18; p.rect(Math.round(28 + Math.cos(a) * r), Math.round(34 + Math.sin(a) * r * 1.1), 2, 2, R[4 + (i & 1)]); } oval(p, 28, 58, 6 + t * 16, 3 + t * 7, R[4], f + 0.2); });
  const NOTE = ['..aaa', '..a.a', '..a..', '..a..', 'aaa..', 'aaa..'], NOTE2 = ['.aaaaa', '.a...a', '.a...a', '.a...a', 'aa..aa', 'aa..aa'];
  big('lullaby', 'Lullaby', 176, 120, 72, 15, 16, (p, t) => { const R = RAMP.dream; for (let k = 0; k < 3; k++) { const u = clamp01(t * 1.5 - k * 0.22); if (u <= 0 || u >= 1) continue; const r = 12 + u * 68; oval(p, 88, 72, r, r * 0.5, R[4 - k % 2], 1.1 - u, k); oval(p, 88, 72, r - 1, r * 0.5 - 0.6, R[3], 0.9 - u, k + 5); } for (let i = 0; i < 11; i++) { const a = i * P2 / 11 + t * 1.6, r = 16 + t * 54 * (0.7 + 0.3 * hash(i, 1, 93)), x = Math.round(88 + Math.cos(a) * r), y = Math.round(58 + Math.sin(a) * r * 0.5 - Math.sin(t * 6 + i) * 4); if (t > 0.04 && t < 0.92) { p.at(72 + Math.sin(a) * r * 0.5).art(x + 1, y + 1, i & 1 ? NOTE : NOTE2, { a: R[0] }); p.art(x, y, i & 1 ? NOTE : NOTE2, { a: R[3 + i % 3] }); } } });
  /* 몬스터가 걸린 상태 */
  const Z = ['aaaa', '..a.', '.a..', 'aaaa']; big('st_sleep', 'Asleep', 32, 48, 46, 10, 11, (p, t) => { for (let i = 0; i < 2; i++) { const l = (t + i * 0.5) % 1, x = 12 + Math.round(l * 10), y = 24 - Math.round(l * 18); p.art(x + 1, y + 1, Z, { a: RAMP.dream[0] }); p.art(x, y, Z, { a: RAMP.dream[5] }); } }, { light: false }); big('st_freeze', 'Frozen', 40, 48, 40, 10, 11, (p, t) => { for (let i = 0; i < 5; i++) shard(p.at(i & 1 ? 36 : 42), 8 + i * 6, 41 - (i & 1) * 2, 8 + hash(i, 1, 95) * 7, 2.6, (i - 2) * 0.1); glint(p, 10 + (t * 20 | 0), 30 - (t * 12 | 0), Math.sin(t * 3.1), RAMP.icy); }); big('st_stun', 'Dizzy', 40, 48, 46, 10, 14, (p, t) => { for (let i = 0; i < 3; i++) { const a = t * P2 + i * 2.094; glint(p.at(47 + Math.sin(a) * 6), Math.round(20 + Math.cos(a) * 12), Math.round(13 + Math.sin(a) * 4), Math.sin(a) > -0.3 ? 0.5 : 0.25, RAMP.holy); } }, { light: false }); big('st_slow', 'Slowed', 40, 32, 24, 10, 11, (p, t) => { for (let i = 0; i < 7; i++) { const l = (t + hash(i, 1, 97)) % 1; p.rect(8 + Math.round(hash(i, 2, 97) * 24), 24 - Math.round(l * 12), l < 0.5 ? 2 : 1, 1, RAMP.icy[3 + i % 3]); } oval(p, 20, 25, 13, 5, RAMP.icy[4], 0.6, 1); }, { under: true, light: false });
}
/* 날아가는 기술: 32×32, 날아가는 쪽으로 돌려 그린다 */
const BOLT = {
  swordwave: ['blade', (u, v, f) => { const r = Math.hypot(u + 7, v), e = Math.hypot(u + 12, v * 0.92); if (Math.abs(v) > 14.5) return -1; if (r < 17.5 && e > 16.2 && u > -6) return r > 16 ? 5 : e > 18 ? 4 : 3; return u < 2 && u > -14 && Math.abs(v) < 11 && Math.abs(Math.round(v)) % 5 === 2 && (Math.round(u) + f * 3) % 7 < 4 ? 3 : -1; }],
  arrow: ['shaft', (u, v, f) => { const a = Math.abs(v); return u > 7 && u < 12.5 && a < (12.5 - u) * 0.55 ? (v < 0 ? 5 : 4) : u > -10 && u <= 7 && a < 0.75 ? 3 : u > -12.5 && u < -6.5 && a < 3 && Math.abs(a - (-6.5 - u) * 0.5) < 1 ? (f ? 5 : 4) : -1; }],
  spark: ['dream', (u, v, f) => { const d = Math.hypot(u - 2, v), a = Math.atan2(v, u - 2), s = 4.2 + 1.6 * Math.cos(a * 4 + f * 0.8); return d < 2.3 ? 5 : d < s ? 4 : d < s + 1.4 ? 3 : u < -2 && u > -13 && Math.abs(v - Math.sin(u * 0.9 + f * 3) * 1.6) < 0.9 ? (u > -7 ? 4 : 3) : -1; }],
  halo: ['holy', (u, v, f) => { const d = Math.hypot(u, v), x = Math.abs(u), y = Math.abs(v); return Math.abs(d - 5.6 - f * 0.6) < 0.8 ? 3 : x < 1.1 && y < 4 || y < 1.1 && x < 4 ? 5 : d < 2.4 ? 4 : u < -6 && u > -12 && y < 1.2 && (Math.round(u) + f) & 1 ? 2 : -1; }],
  palm: ['ki', (u, v, f) => { const d = Math.hypot(u - 3, v), a = Math.atan2(v, u - 3); if (d < 8.6) return d < 3.4 ? 5 : d < 5.6 ? 4 : d < 7.4 + Math.sin(a * 5 + f * 3) * 0.8 ? 3 : 2; if (d < 12 && d > 10.6 && u > 3) return 4; return u < -3 && u > -15 && Math.abs(v) < 6.5 * (1 + (u + 3) / 13) && (Math.round(u) + Math.round(v) + f) & 1 ? (Math.abs(v) < 2.4 ? 4 : 3) : -1; }],
  fireball: ['fire', (u, v, f) => { if (u > -2) { const d = Math.hypot(u - 2, v); if (d < 5.6) return d < 2.4 ? 5 : d < 4.2 ? 4 : 3; } const q = (-u) / 14, w = 5 * (1 - q) + Math.sin(u * 1.1 + f * 3) * 1.3; return u <= 0 && q < 1 && Math.abs(v) < w ? Math.abs(v) < w * 0.35 && q < 0.5 ? 5 : Math.abs(v) < w * 0.7 ? q < 0.6 ? 4 : 3 : 2 : -1; }],
  icelance: ['icy', (u, v, f) => { const q = (u + 13) / 26; if (q < 0 || q > 1) return -1; const w = q > 0.6 ? 4.2 * (1 - q) / 0.4 : 1.4 + 2.8 * Math.max(0, q - 0.15) / 0.45; return Math.abs(v) > w ? (Math.abs(v) < w + 2 && (Math.round(u) + f * 2) % 5 === 0 ? 4 : -1) : v < -w * 0.25 ? 5 : v < w * 0.3 ? 4 : 2; }],
  leafblade: ['life', (u, v, f) => { const q = (u + 8) / 16; if (q < 0 || q > 1) return u < 0 && u > -14 && Math.abs(v) < 0.7 && (Math.round(u) + f) & 1 ? 4 : -1; const w = 3.6 * Math.sin(q * 3.14); return Math.abs(v) > w ? -1 : Math.abs(v) < 0.6 ? 5 : v < 0 ? 4 : 2; }]
};
const boltCache = {}; function boltCanvas(k, a) { const n = ((Math.round(a / 6.2832 * 16) % 16) + 16) % 16, id = k + n; if (boltCache[id]) return boltCache[id]; const [r, fn] = BOLT[k], R = RAMP[r], c = mk(64, 32), g = cx(c), A = n * 6.2832 / 16, C = Math.cos(A), S = Math.sin(A); for (let f = 0; f < 2; f++) { const p = new Px(32, 32); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const X = x - 15.5, Y = y - 15.5, i = fn(X * C + Y * S, Y * C - X * S, f); if (i >= 0) p.set(x, y, R[i]); } g.drawImage(p.canvas(), f * 32, 0); } return boltCache[id] = c; }
/* 이펙트가 처음 나올 때 멈칫하지 않도록 미리 만들어 둔다 */
const warmQ = []; let warmT = 0; function warmFx(ids) { for (const i of ids) if (FXD[i] && !fxCache[i] && !warmQ.includes(i)) warmQ.push(i); const go = () => { warmT = 0; const i = warmQ.shift(); if (i) fxSheet(i); if (warmQ.length) warmT = setTimeout(go, 90); }; if (!warmT && warmQ.length) warmT = setTimeout(go, 400); }

/* ── 기술 아이콘: 속성 색 바탕 위에 그린다. icon: ['그림', '속성'] ── */
const SKBG = { ki: ['#34120c', '#7a2c18', '#b04e20'], bow: ['#14281c', '#285038', '#447850'], fire: ['#3a1020', '#7c1f30', '#a8382e'], ice: ['#14285a', '#22488c', '#3470b4'], volt: ['#241650', '#452c8c', '#6a48b8'], life: ['#0e3a34', '#1c6048', '#2e8452'], holy: ['#4c2a18', '#94602a', '#c48c38'], dark: ['#0c0820', '#221444', '#3c2468'], venom: ['#1c1038', '#3e2468', '#5c3a88'], sea: ['#0e2450', '#183f7c', '#2468a4'], wind: ['#123a40', '#22605e', '#3c8a7c'], earth: ['#2a1814', '#553420', '#7c5030'], blood: ['#26061c', '#54102c', '#80203c'], blade: ['#1c2438', '#36445e', '#56688a'], dream: ['#22164a', '#46307c', '#7048a0'] };
const SKI = {}; {
  const rows = s => (p, R) => { const L = s.trim().split('/'), h = L.length, w = Math.max(...L.map(q => q.length)), ox = (16 - w) >> 1, oy = (16 - h) >> 1, W2 = RAMP.wood, S2 = RAMP.blade; L.forEach((q, j) => { for (let i = 0; i < q.length; i++) { const c = q[i], n = '012345'.indexOf(c), m = 'abcde'.indexOf(c), e = 'ABCDE'.indexOf(c); if (n >= 0) p.set(i + ox, j + oy, R[n]); else if (m >= 0) p.set(i + ox, j + oy, W2[m + 1]); else if (e >= 0) p.set(i + ox, j + oy, S2[e + 1]); } }); };
  const tri = (p, R, x, y, h, w, l) => { for (let j = 0; j < h; j++) { const e = w * (1 - j / h), X = x + l * j; for (let k = Math.ceil(-e); k <= e; k++) p.set(Math.round(X + k), y - j, R[k < -e * 0.3 ? 5 : k < e * 0.3 ? 4 : 2]); } };
  const spiral = (p, R, x, y, r, n, sq, hi) => { for (let i = 0; i < 260; i++) { const q = i / 260, a = q * n * 6.2832, e = r * q; p.set(Math.round(x + Math.cos(a) * e), Math.round(y + Math.sin(a) * e * sq), R[q > 0.75 ? hi : q > 0.35 ? hi - 1 : 5]); } };
  SKI.fireball = (p, R) => { for (let i = 0; i <= 20; i++) { const q = i / 20; disc(p, 10 - q * 9, 10 - q * 9 + Math.sin(q * 7) * 0.9, 4.4 * (1 - q * 0.85), d => R[q > 0.6 ? 2 : q > 0.3 ? 3 : 3]); } disc(p, 10, 10, 4.3, d => R[d < 0.45 ? 5 : d < 0.8 ? 4 : 3]); p.set(3, 9, R[4]); p.set(8, 2, R[4]); };
  SKI.lance = (p, R) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const u = (x + 15 - y) * 0.7071, v = (x - 15 + y) * 0.7071, q = (u - 2.5) / 17; if (q < 0 || q > 1) continue; const w = q > 0.55 ? 3.3 * (1 - q) / 0.45 : 0.9 + 2.4 * q / 0.55; if (Math.abs(v) < w) p.set(x, y, R[v < -w * 0.2 ? 5 : v < w * 0.35 ? 4 : 2]); } for (const [x, y] of [[3, 5], [12, 12], [5, 3]]) p.set(x, y, R[4]); };
  SKI.spikes = (p, R) => { tri(p, R, 3, 13, 8, 2.4, -0.12); tri(p, R, 12, 13, 9, 2.4, 0.12); tri(p, R, 7.5, 14, 13, 3, 0); };
  SKI.snow = rows('......5......./..4..5..4..../...4.5.4...../....454....../.4...5...4.../..4..5..4..../55545w54555../..4..5..4..../.4...5...4.../....454....../...4.5.4...../..4..5..4..../......5.......'.replace(/w/g, '5').replace(/^/, ''));
  SKI.bolt = rows('.....34555/....34555./...34555../..34555.../.34555555./.3455555../....3455../....355.../...345..../...35...../..34....../..3.......');
  SKI.chain = rows('.44........../4554.....44../4554.5..4554./.44.55.54554./....5.55.44../....5......../.....5......./.....55....../...5..5....../..55.44...44./.5.54554.4554/....4554554554/.....44.5.44.');
  SKI.meteor = (p, R) => { const Q = RAMP.quake; for (let i = 0; i <= 18; i++) { const q = i / 18; disc(p, 6 + q * 6.5, 9.5 - q * 6.5, 4.6 * (1 - q * 0.6), d => R[d > 0.7 ? 2 : q < 0.5 ? 4 : 3]); } disc(p, 6, 9, 4.6, (d, a, b) => d > 0.84 ? R[5] : Q[a + b < -2 ? 3 : a + b < 2 ? 2 : 1]); p.set(5, 9, Q[0]); p.set(7, 11, Q[0]); p.set(8, 8, Q[0]); };
  SKI.quake = rows('....33......../...3443...33../...3442..3443./....22...3442./..33......22../.3442........./..22....0...../555540.055555/44440..0544444/3333300.033333/33330..0333333/2222200.022222/22220..0222222');
  SKI.leaves = (p, R) => { for (const a of [-1.42, -0.1, -0.76]) { const C = Math.cos(a), S = Math.sin(a), L = a === -0.76 ? 15.5 : 11.5; for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) { const X = x - 2.4, Y = y - 13, u = X * C + Y * S, v = Y * C - X * S, q = u / L; if (q < 0 || q > 1) continue; const w = 2.3 * Math.sin(Math.pow(q, 0.8) * 3.14); if (Math.abs(v) <= w) p.set(x, y, R[Math.abs(v) < 0.5 ? 5 : v < 0 ? 4 : 2]); } } };
  SKI.tornado = rows('..344444444../.34555555544./..3344444433../...444555443../....34444.34./...34555544../.....34443.../....45554..../.....344...../.....454...../......44...../.....45....../......4......');
  SKI.wave = rows('.....3444..../...34555544../..345555554 5./.3455444.454./.344433...45./3444332.45.5./344332..4..../344332......./2444332....../22444332...44/3224444333444./43322444444433/33443322222332/.333344433333.'.replace(/ /g, '5'));
  SKI.mist = rows('.....2333...../...23333332.../..23355553332./.2335555553332/2335515515332./2335515515333./.335555555332./..2335555332../..23353535332./.233333333332./..22.233.22.../.4...22....4../....4....4....');
  SKI.vortex = (p, R) => { for (const s of [0, 2.094, 4.189]) for (let i = 0; i < 120; i++) { const q = i / 120, a = q * 4.4 + s, r = 1 + 6.8 * q; p.rect(Math.round(7.5 + Math.cos(a) * r), Math.round(7.5 + Math.sin(a) * r), q > 0.3 && q < 0.85 ? 2 : 1, 1, R[q < 0.25 ? 5 : q < 0.65 ? 4 : 3]); } disc(p, 7.5, 7.5, 1.6, () => R[0]); };
  SKI.drain = rows('......4......./......4......./.....344....../.....344....../....34444...../...3444444..../...34444444.../..3444444443../..3454444443../..3554444443../..3455444433../...34544433.../....333333....');
  SKI.light = rows('....34543..../....34543..../....34543..../....34543..../....34543..../....34543..../....34543..../...3455543.../.4.3455543.4./4..3455543..4/4...34543...4/.44..444..44./...4444444...');
  SKI.cross = rows('.....4444...../.....4554...5./.5...4554..5../.....4554...../.44444554444../.45555555554../.45555555554../.44444554444../.....4554...../..5..4554...../.....4554..5../.....4444.....');
  SKI.sprout = rows('..4....5....../..5...454...../......444..4../..444....4.5../.455544..45.../.3445554.4554./..344455455 43/...3344545443./.....3343333../......33....../......23....../....222322..../..1122222211..'.replace(/ /g, '4'));
  SKI.dome = (p, R) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 7.5, y - 7.5) / 7; if (d <= 1 && d > 0.86) p.set(x, y, R[x + y < 13 ? 5 : 4]); else if (d <= 0.86 && d > 0.74 && x + y < 11) p.set(x, y, R[3]); } SKI_(p, 4, 4, ['44455333', '45555333', '45555332', '44553332', '.445332.', '..4532..', '...43...'], R); };
  const SKI_ = (p, x, y, L, R) => L.forEach((q, j) => { for (let i = 0; i < q.length; i++) if (q[i] !== '.') p.set(x + i, y + j, R[+q[i]]); });
  SKI.power = rows('......55....../.....5445...../....544445..../...54433445.../..5443..3445../..443....344../..33..55..33../.....5445...../....544445..../...54433445.../..5443..3445../..443....344../..33......33..');
  SKI.wings = rows('........dddd../.5.55...cddd../..54455.cddd../...544455ccdd./.55.5444ccdd../...54454ccddd./.....55ccddde./....5.cccddde./....bbccccddee/....bbbccccdde/....aabbbbbbbb/.......aaa.aaa');
  SKI.spin = (p, R) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const dx = x - 7.5, dy = y - 7.5, r = Math.hypot(dx, dy); let a = (Math.atan2(dy, dx) + 6.2832 + 0.9) % 6.2832; const q = a / 5.4; if (q > 1 || r > 7.3) continue; const th = 4.2 * Math.sqrt(q) * (q > 0.94 ? (1 - q) * 16 : 1); if (r > 7.3 - th) p.set(x, y, R[r > 6.3 ? 5 : r > 7.3 - th * 0.6 ? 4 : 3]); } p.rect(7, 7, 2, 2, R[5]); };
  SKI.dash = rows('............../.......5....../.......55...../33.44..555..../.......4555.../.44455555555../55555555555555/33444444444444/.33444444444../.......3444.../22.33..444..../.......44...../.......4......');
  SKI.blink = rows('..4.4....55.../.4...4..5555../.......5555 5./.4...4..5555../..4.4....55.../.4.4.4.455554./4.....4.5555 4/.......45555 4/4.....4.5555.4/..4.4...4555../..4.4...55 5../..4.4...5..5../..4.4..55..55.'.replace(/ /g, '5'));
  /* 검술, 무투, 활 */
  const dart = (p, R, x, y, a, L) => { const C = Math.cos(a), S = Math.sin(a); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const X = i - x, Y = j - y, u = X * C + Y * S, v = Math.abs(Y * C - X * S), s = Y * C - X * S; if (u > L - 4.5 && u < L && v < (L - u) * 0.62) p.set(i, j, R[s < 0 ? 5 : 4]); else if (u >= 0 && u <= L - 4.5 && v < 0.62) p.set(i, j, R[3]); else if (u > -0.5 && u < 3.6 && v < 2.2 && v > 0.5 && Math.abs(v - (3.6 - u) * 0.55) < 0.8) p.set(i, j, R[5]); } };
  SKI.arrow1 = (p, R) => { dart(p, R, 2, 13.5, -0.785, 16.5); for (const [x, y] of [[2, 6], [3, 5], [4, 4], [9, 13], [10, 12], [11, 11]]) p.set(x, y, R[2]); };
  SKI.arrow5 = (p, R) => { for (const a of [-1.45, -0.12, -0.785]) dart(p, R, 2.4, 13, a, a === -0.785 ? 16 : 12.5); };
  SKI.crescent = (p, R) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const a = Math.hypot(x - 5, y - 10), b = Math.hypot(x - 2.2, y - 12.8); if (a < 8.4 && b > 7.6 && x + (15 - y) > 9) p.set(x, y, R[a > 7.2 ? 5 : b > 9 ? 4 : 3]); } for (const [x, y] of [[3, 10], [4, 9], [5, 12], [6, 11], [2, 6], [9, 13]]) p.set(x, y, R[4]); };
  SKI.cuts = (p, R) => { [[1, 8, 9, 1], [1, 14, 14, 2], [6, 14, 14, 7]].forEach(([a, b, c, d], i) => { const n = 24; for (let k = 0; k <= n; k++) { const q = k / n, w = Math.sin(q * 3.14) * (i === 1 ? 1.3 : 0.8); for (let j = -w; j <= w; j += 0.5) p.set(Math.round(a + (c - a) * q + j * 0.6), Math.round(b + (d - b) * q + j * 0.8), R[j < 0.3 ? 5 : 3]); } }); };
  SKI.plunge = rows('......aa....../.....abba...../......bb....../...cddddddc.../...accccdda.../.....3454...../.....3454...../.....3454...../.....3454...../4....3454....4/.4...3454...4./..4...45...4../.5.44.45.44.5./..554455445 5./....5555555...'.replace(/ /g, '4'));
  SKI.parry = (p, R) => { for (let k = 0; k < 14; k++) { for (const s of [0, 1]) { const x = s ? 14 - k : 1 + k, y = 1 + k; if (k < 10) { p.rect(x, y, 2, 1, R[s ? 4 : 5]); p.set(x, y + 1, R[3]); } else p.rect(x, y, 2, 1, RAMP.wood[3]); } } p.rect(3, 9, 3, 1, RAMP.holy[3]); p.rect(10, 9, 3, 1, RAMP.holy[3]); p.rect(7, 4, 2, 7, RAMP.holy[5]); p.rect(5, 6, 6, 2, RAMP.holy[5]); p.rect(7, 2, 2, 1, RAMP.holy[4]); };
  const HAND = { a: hexRGB('#7a3420'), b: hexRGB('#ffe0b4'), c: hexRGB('#e8a670'), d: hexRGB('#3a1c14'), e: hexRGB('#b8643a'), f: hexRGB('#7c3c24'), w: hexRGB('#f4ecd8'), v: hexRGB('#c8b8a0') };
  SKI.fist = (p, R) => { for (const y of [3, 7, 11]) p.rect(0, y, 4, 1, R[4]); for (const y of [5, 9]) p.rect(1, y, 2, 1, R[3]); p.art(4, 3, ['..aaaaaaa.', '.abbbaabba', 'abbbbabbba', 'wvbbbaaaaa', 'wvbbbabbba', 'wvcbbaaaaa', 'wvccbabbba', 'wvccaacca.', '.aacccaa..', '...aaaa...'], HAND); };
  SKI.upper = (p, R) => { for (const [x, y, h] of [[2, 8, 6], [13, 7, 7], [4, 11, 4], [11, 11, 4]]) p.rect(x, y, 1, h, R[4]); p.art(4, 1, ['..aaaaa.', '.abababa', 'abababba', 'abababba', 'aaaaaabc', 'abbbbacc', 'abbbbbcc', '.abbccc.', '..wwwv..', '..vwwv..', '..bbcc..', '..bbcc..', '..bbcc..'], HAND); p.set(2, 3, R[5]); p.set(13, 2, R[5]); };
  SKI.boot = (p, R) => { for (const [x, y, w] of [[1, 3, 5], [0, 5, 6], [2, 14, 11]]) p.rect(x, y, w, 1, R[4]); p.art(2, 2, ['.....ddddd..', '.....deeefd.', '.....deeefd.', '.....dvwwvd.', '.....deeefd.', '.dddddeeefd.', 'deeeeeeeefd.', 'dewweeeeffd.', 'deeeeeefffd.', 'dffffffffd..', '.ddddddddd..'], HAND); for (const [x, y] of [[0, 9], [1, 13], [0, 11]]) p.set(x, y, R[5]); };
  SKI.palm = (p, R) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 7.5, y - 8); if (d < 7.6 && d > 6.5) p.set(x, y, R[x + y < 15 ? 5 : 3]); } p.art(4, 2, ['..ab.ab..', '.abbabba.', '.abbabbab', 'aabbabbab', 'babbbbbab', 'bbbbbbbbb', 'bbbcbbbbc', '.bbbcccbc', '..bbbbcc.', '..wwwwv..', '..vwwvv..'], HAND); };
  SKI.aura = (p, R) => { for (let y = 1; y < 15; y++) for (let x = 1; x < 15; x++) { const q = (15 - y) / 14, w = 6.6 * Math.sqrt(1 - q * 0.96) * (0.86 + 0.2 * Math.sin(y * 1.7 + (x > 7 ? 1.6 : 0))); const e = Math.abs(x - 7.5) / w; if (e <= 1) p.set(x, y, R[e > 0.72 ? 2 : e > 0.45 ? 3 : 4]); } p.art(5, 4, ['..dd..', '.dddd.', '..dd..', '.dddd.', 'dddddd', 'd.dd.d', '..dd..', '.dddd.', '.d..d.', 'dd..dd'], HAND); };
  SKI.arrows = (p, R) => { for (const [x, y, n] of [[4, 11, 9], [9, 14, 11], [13, 10, 8]]) { for (let j = 0; j < n; j++) { const X = Math.round(x - 1 + j * 0.25), Y = y - j; if (j < 3) p.rect(X - (j === 1 ? 1 : 0) - (j === 2 ? 1 : 0), Y, j ? 3 : 1, 1, RAMP.blade[5 - (j >> 1)]); else if (j > n - 4) { p.rect(X - 1, Y, 3, 1, j & 1 ? RAMP.blood[4] : R[5]); } else p.set(X, Y, R[3]); } } };
  SKI.song = rows('.....33444555./.....34445555./.....3......5./.....4......5./.....4......5./.....4......5./.....4...4455./..344455.34455/.3444455.3444./.3444454..33../..33444......./....33........');
}
function drawSkill(k, el) { const R = RAMP[ELEM[el]] || RAMP.fire, B = (SKBG[el] || SKBG.fire).map(hexRGB), c = mk(16, 16), g = cx(c), b = new Px(16, 16), a = new Px(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const e = x === 0 || y === 0 || x === 15 || y === 15; if (e && (x === 0 || x === 15) && (y === 0 || y === 15)) continue; b.set(x, y, B[e ? 0 : x + y < 11 + (x & 1) ? 2 : 1]); } SKI[k](a, R); a.outline(B[0], B[0]); g.drawImage(b.canvas(), 0, 0); g.drawImage(a.canvas(), 0, 0); return c; }
/* ───────── 활과 지팡이를 쓰는 모습 (48×48, 몸은 (12,10)) ───────── */
/* 활과 지팡이. 12장: 앞 4, 뒤 4, 옆 4, 이어서 왼쪽 4. 1번 프레임에서 쏜다 */
const ARMS = (() => {
  const DIR4 = [[24, 32, Math.PI / 2], [24, 22, -Math.PI / 2], [34, 29, 0]], side = L => { for (let f = 0; f < 4; f++) { const [c2, g] = surf(48, 48); g.setTransform(-1, 0, 0, 1, 48, 0); g.drawImage(L[8 + f], 0, 0); L.push(c2); } return L; };
  const line = (p, x0, y0, x1, y1, c) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let i = 0; i <= n; i++) p.set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); };
  const bow = [], staff = [], glow = [], W = RAMP.wood, S = RAMP.stone;
  for (let d = 0; d < 3; d++) for (let f = 0; f < 4; f++) {
    const [X, Y, a] = DIR4[d], C = Math.cos(a), N = Math.sin(a), sq = d < 2 ? 0.55 : 1, pull = [6, 0, 0, 0][f], out = [0, 1, 0, -2][f]; let p = new Px(48, 48);
    /* u: 쏘는 쪽, v: 활이 뻗은 쪽. 앞뒤로 쏠 때는 비스듬히 보여서 덜 휜다 */
    const at = (u, v) => [X + C * (u + out) * sq - N * v, Y + N * (u + out) * sq + C * v];
    for (let i = -40; i <= 40; i++) { const t = i / 40 * 1.15, [x, y] = at(Math.cos(t) * (9 - pull * 0.3) - 4.5, Math.sin(t) * 10.5); p.rect(Math.round(x), Math.round(y), Math.abs(i) < 9 ? 2 : 1, 2, W[Math.abs(i) < 9 ? 5 : i < 0 ? 4 : 3]); }
    p.outline(W[0], W[1]); const e = 1.15, A = at(Math.cos(e) * 9 - 4.5, Math.sin(e) * 10.5), B = at(Math.cos(e) * 9 - 4.5, -Math.sin(e) * 10.5), M = at(-1 - pull, 0); line(p, ...A, ...M, S[6]); line(p, ...B, ...M, S[6]);
    if (pull) { const h = at(8, 0); line(p, ...M, ...h, RAMP.straw[4]); p.rect(Math.round(h[0]), Math.round(h[1]), 2, 2, S[6]); } bow.push(p.canvas());
    /* 지팡이 몸이 아닌 주인공이 드는 지팡이 */
    p = new Px(48, 48); const [hx, hy] = [[30, 27], [30, 25], [33, 28]][d], tilt = d === 2 ? [-0.25, 0.5, 0.45, 0.1][f] : [0, 0, 0, 0][f], lift = [2, -4, -4, -1][f], ox = Math.sin(tilt), oy = -Math.cos(tilt); for (let u = -11; u < 11; u += 0.5) p.rect(Math.round(hx + ox * u), Math.round(hy + lift + oy * u), 2, 1, u % 2 ? W[4] : W[3]); const tx = hx + ox * 14, ty = hy + lift + oy * 14; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const r = Math.hypot(i, j); if (r < 3) p.set(tx + i, ty + j, RAMP.teal[i + j < -1 ? 5 : r < 1.5 ? 4 : 3]); else if (r < 4.2 && j > -2) p.set(tx + i, ty + j, RAMP.straw[i < 0 ? 5 : 3]); } p.outline(W[0], W[1]); staff.push(p.canvas());
    /* 지팡이 끝의 빛: 쏘는 순간에 번쩍인다 */
    p = new Px(48, 48); const [gx, gy] = [[15, 17], [33, 17], [33, 17]][d], up = [2, -3, -3, -1][f], k = [1, 5, 3, 0][f], qx = gx + (d === 2 ? [-2, 1, 1, 0][f] : 0); for (let i = -k; i <= k; i++) { const c = RAMP.snow[Math.abs(i) > k * 0.6 ? 4 : 6] || [255, 255, 255]; p.set(qx + i, gy + up, c); p.set(qx, gy + up + i, c); if (Math.abs(i) < k * 0.5) { p.set(qx + i, gy + up + i, c); p.set(qx + i, gy + up - i, c); } } glow.push(p.canvas());
  }
  return { bow: side(bow), staff: side(staff), glow: side(glow) };
})();
/* ───────── 맵 만들기 ─────────
   def = { size:[가로, 세로], base:'.', grid:['글자줄', …], features:[…], objects:[[오브젝트, x, y, {옵션}], …], light, weather, music }
   좌표는 모두 타일 단위(소수 가능). 오브젝트 좌표는 발밑 가운데 */
const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const FEAT = {
  path(f) { const s = f.pts, w = f.w * 8; return (x, y) => { let m = 1e9; for (let i = 0; i + 1 < s.length; i++) { const ax = s[i][0] * 16, ay = s[i][1] * 16, dx = s[i + 1][0] * 16 - ax, dy = s[i + 1][1] * 16 - ay, t = clampf(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)), q = 3 * Math.sin((x + y) * 0.03); m = Math.min(m, Math.hypot(x - ax - dx * t + q, y - ay - dy * t)); } return m < w + (E2(x, y, 9) - 0.5) * 5; }; },
  disc(f) { return (x, y) => Math.hypot((x - f.x * 16) / (f.rx * 16), (y - f.y * 16) / (f.ry * 16)) < 1; },
  rect(f) { return (x, y) => x >= f.x * 16 && y >= f.y * 16 && x < (f.x + f.w) * 16 && y < (f.y + f.h) * 16; },
  stream(f) { const top = x => f.y * 16 + 9 * Math.sin(x * 0.017 + (f.ph || 1)) + 3 * Math.sin(x * 0.061) + hash(x >> 2, 1, 5) * 2; return (x, y) => { const a = Math.round(top(x)); return y >= a && y < Math.round(a + f.h * 16 + 5 * Math.sin(x * 0.028 + 2) + hash(x >> 2, 2, 5) * 2); }; }
};
function clampf(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function ringPx(f) { return (x, y) => { const X = f.x * 16, Y = f.y * 16, a = f.rx * 16, b = f.ry * 16, S = RAMP[f.ramp || 'stone'], R = Math.hypot((x - X) / a, (y - Y) / b) * a / 8.4, ring = Math.floor(R), fr = R - ring, segs = Math.max(6, Math.round(ring * 5.2)), an = (Math.atan2((y - Y) / b, (x - X) / a) / 6.2832 + 0.5) * segs + ring * 0.37, s = Math.floor(an), q = hash(s % segs, ring, 41); if (fr * 7.6 < 1 || (an - s) * (ring * 7.6 * 6.28 / segs) < 1) return E2(x, y, 9) > 0.86 ? RAMP.grass[2] : S[1]; let t = q > 0.75 ? 4 : q < 0.3 ? 2 : 3; if (ring === 9 || ring === 4) t = q > 0.5 ? 5 : 4; if (fr * 7.6 < 2 && y < Y) t++; else if (fr * 7.6 > 6.4 && y > Y) t--; else if (hash(x, y, 42) > 0.965) t--; return S[clampi(t, 1, 6)]; }; }
const DECO = { grass: [['.a.', 'aya', '.a.', '.n.'], ['aa', 'ab', 'n.'], ['.a.', 'aba', 'n.n']], sand: [['aa.', 'abb'], ['.a', 'bb']], snow: [['a.', '.a', 'b.']], cave: [['aab', 'bbb'], ['ab']], ash: [['ab', 'bb']], dirt: [['ab']] };
const FLC = [[4, 'pink', 2], [4, 'plas', 2], [5, 'straw', 3], [4, 'blue', 3], [4, 'red', 2]];
/* 한 칸이 통째로 같은 땅일 때의 무늬. 땅과 칸 자리가 같으면 어느 맵에서나 같은 그림이라 한 번만 만든다 */
const TILE_PX = new Map(); function tilePx(T, tx, ty) { const key = T.n * 1e6 + ty * 1000 + tx; let a = TILE_PX.get(key); if (a) return a; if (TILE_PX.size > 12000) TILE_PX.clear(); a = new Uint8ClampedArray(1024); for (let y = 0, q = 0; y < 16; y++) for (let x = 0; x < 16; x++, q += 4) { const c = T.px ? T.px(tx * 16 + x, ty * 16 + y) : RAMP.dirt[3]; a[q] = Math.min(255, c[0]); a[q + 1] = Math.min(255, c[1]); a[q + 2] = Math.min(255, c[2]); a[q + 3] = 255; } TILE_PX.set(key, a); return a; }
class GameMap {
  /* slow: 바로 그리지 않고 step()을 부를 때마다 조금씩 만든다. 다음에 갈 맵을 미리 준비할 때 쓴다 */
  constructor(def, slow) {
    this.def = def; [this.tw, this.th] = def.size; this.W = this.tw * 16; this.H = this.th * 16; const n = this.W * this.H; this.t = new Uint8Array(this.tw * this.th); this.over = new Uint8Array(this.tw * this.th); this.ids = new Uint8Array(n); this.solidG = new Uint8Array(n); this.solidO = new Uint8Array(n);
    const base = byChar(def.base || '.') || TID[0]; this.base = base.n; this.t.fill(base.n); (def.grid || []).forEach((r, y) => { if (y < this.th) [...r].forEach((c, x) => { if (x < this.tw) { const k = byChar(c); if (k) { this.t[y * this.tw + x] = k.n; if (k.n !== base.n) this.over[y * this.tw + x] = 1; } } }); });
    this.feats = (def.features || []).map(f => { const T = TER[f.ter], R = f.type === 'disc' ? [f.x - f.rx, f.y - f.ry, f.x + f.rx, f.y + f.ry] : f.type === 'rect' ? [f.x, f.y, f.x + f.w, f.y + f.h] : f.type === 'stream' ? [0, f.y - 2, this.tw, f.y + f.h + 2] : [Math.min(...f.pts.map(p => p[0])) - f.w, Math.min(...f.pts.map(p => p[1])) - f.w, Math.max(...f.pts.map(p => p[0])) + f.w, Math.max(...f.pts.map(p => p[1])) + f.w]; return { n: T.n, in: FEAT[f.type](f), px: f.type === 'disc' && f.ter === 'plaza' ? ringPx(f) : null, b: R.map(v => v * 16) }; });
    this.ground = mk(this.W, this.H); this.gg = cx(this.ground); this.statics = []; this.lamps = []; this.windows = []; this.smokes = []; this.ao = [];
    if (slow) { this.todo = { obj: 0, row: 0 }; return; }
    for (const o of def.objects || []) this.add(...o); this.paint(0, 0, this.tw, this.th); this.finish();
  }
  /* 한 걸음 만든다: 오브젝트 몇 개, 땅의 경계 한 줄, 칠 한 줄. 다 되면 true */
  step() {
    const q = this.todo, L = this.def.objects || []; if (!q) return true;
    if (q.obj < L.length) { for (const end = Math.min(L.length, q.obj + 8); q.obj < end; q.obj++) this.add(...L[q.obj]); return false; }
    if (q.row < this.th) { this.calcIds(0, q.row * 16, this.W, q.row * 16 + 16); q.row++; return false; }
    if (!q.paint) { q.paint = 1; if (this.ids.some(n => TID[n].liquid)) { this.liq = mk(this.W + 32, this.H); this.lg = cx(this.liq); } return false; }
    if (q.paint <= this.th) { this.paint(0, q.paint - 1, this.tw, q.paint, true); q.paint++; return false; }
    this.finish(); this.todo = null; return true;
  }
  tile(x, y) { x = clampi(x, 0, this.tw - 1); y = clampi(y, 0, this.th - 1); return this.t[y * this.tw + x]; }
  calcIds(x0, y0, x1, y1) { const { W, ids, t, tw, th } = this;
    /* 둘레 여덟 칸이 모두 같은 땅이면 경계를 흐트러뜨릴 일이 없다(흔들림은 7도트를 넘지 않는다) */
    const same = this.same || (this.same = new Uint8Array(tw * th)); for (let y = y0 >> 4; y <= (y1 - 1) >> 4; y++) for (let x = x0 >> 4; x <= (x1 - 1) >> 4; x++) { const n = t[y * tw + x]; let ok = 1; for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1; i++) if (this.tile(x + i, y + j) !== n) { ok = 0; break; } same[y * tw + x] = ok; }
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const at = (y >> 4) * tw + (x >> 4); let n = t[at]; const T = TID[n]; if (T.soft && !same[at]) { const e = hash(x >> 1, y >> 1, 17), jx = (vnoise(x / 7, y / 7, 18) - 0.5) * 11 + (e - 0.5) * 2.4, jy = (vnoise(x / 7, y / 7, 19) - 0.5) * 11 + (e - 0.5) * 2.4, m = this.tile(Math.round(x + jx) >> 4, Math.round(y + jy) >> 4); if (TID[m].soft) n = m; } if (this.feats.length && !this.over[at]) for (const f of this.feats) if (x >= f.b[0] - 9 && x < f.b[2] + 9 && y >= f.b[1] - 20 && y < f.b[3] + 20 && f.in(x, y)) n = f.n; ids[y * W + x] = n; } }
  /* 바뀐 타일 둘레만 다시 칠한다 (타일 좌표). tight: 땅의 경계가 이미 계산되어 있으니 그 칸만 칠한다 */
  paint(tx0, ty0, tx1, ty1, tight) {
    const { W, H, ids, solidG } = this, mx = tight ? 0 : 16, X0 = Math.max(0, tx0 * 16 - mx), Y0 = Math.max(0, ty0 * 16 - mx * 2), X1 = Math.min(W, tx1 * 16 + mx), Y1 = Math.min(H, ty1 * 16 + mx * 2), w = X1 - X0, h = Y1 - Y0, im = new ImageData(w, h), d = im.data; if (!tight) this.calcIds(Math.max(0, X0 - 12), Math.max(0, Y0 - 12), Math.min(W, X1 + 12), Math.min(H, Y1 + 44));
    const scat = TER.cobble.n, hasScat = this.feats.some(f => f.n === scat) || this.t.includes(scat), hasL = new Uint8Array(1);
    /* 흩어진 돌은 돌길 둘레 한 칸 안에만 나온다 */
    const stony = new Uint8Array(this.tw * this.th); if (hasScat) { const near = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (x + i >= 0 && y + j >= 0 && x + i < this.tw && y + j < this.th) stony[(y + j) * this.tw + x + i] = 1; }; for (let ty = Math.max(0, (Y0 >> 4) - 1); ty < Math.min(this.th, (Y1 >> 4) + 3); ty++) for (let tx = 0; tx < this.tw; tx++) { let hit = 0; for (let y = ty * 16; y < ty * 16 + 16 && !hit; y++) for (let x = tx * 16; x < tx * 16 + 16; x++) if (ids[y * W + x] === scat) { hit = 1; break; } if (hit) near(tx, ty); } }
    /* 둘레까지 같은 땅인 칸은 만들어 둔 무늬를 그대로 옮긴다 */
    const plain = new Uint8Array(this.tw * this.th); if (!this.feats.length) for (let ty = Y0 >> 4; ty * 16 + 16 <= Y1; ty++) for (let tx = X0 >> 4; tx * 16 + 16 <= X1; tx++) { const at = ty * this.tw + tx, T = TID[this.t[at]]; if (!this.same[at] || T.wall || T.liquid || T.bridge) continue; plain[at] = 1; const a = tilePx(T, tx, ty); for (let j = 0; j < 16; j++) { d.set(a.subarray(j * 64, j * 64 + 64), ((ty * 16 + j - Y0) * w + tx * 16 - X0) * 4); solidG.fill(T.solid ? 1 : 0, (ty * 16 + j) * W + tx * 16, (ty * 16 + j) * W + tx * 16 + 16); } }
    for (let x = X0; x < X1; x++) {
      let wd = -1, wn = -1; const col = this.wcol || (this.wcol = new Int16Array(4000)); // 벽 높이를 아래에서 위로 센다
      for (let y = Math.min(H, Y1 + 44) - 1; y >= Y0; y--) { const n = ids[y * W + x]; if (TID[n].wall) { if (wn !== n) { wd = y === H - 1 ? 99 : 0; wn = n; } else wd++; } else { wn = -1; wd = -1; } col[y] = wd; }
      let since = 99, liqU = 99, under = 0; for (let y = Math.max(0, Y0 - 12); y < Y0; y++) { const T = TID[ids[y * W + x]]; since = T.wall ? 0 : since + 1; if (T.liquid) liqU = y === 0 ? 50 : liqU + 1; else { liqU = -1; under = T.bridge ? 1 : 0; } } if (Y0 === 0) liqU = 50;
      for (let y = Y0; y < Y1; y++) {
        if (!(y & 15) && plain[(y >> 4) * this.tw + (x >> 4)]) { y += 15; since += 16; liqU = -1; under = 0; continue; }
        const o = y * W + x, n = ids[o], T = TID[n], L = x > 0 ? ids[o - 1] : n, Rr = x < W - 1 ? ids[o + 1] : n, U1 = y > 0 ? ids[o - W] : n, D1 = y < H - 1 ? ids[o + W] : n; let c = null, sol = T.solid ? 1 : 0;
        if (T.wall) { since = 0; liqU = -1; under = 0; const wd2 = col[y], hh = T.wall.h; if (wd2 < hh) { c = T.wall.front(x, wd2); if (!TID[L].wall) c = shade(c, 1.12); else if (!TID[Rr].wall) c = shade(c, 0.72); if (wd2 === hh - 1) c = shade(c, 0.8); } else { c = T.wall.top(x, y); if (wd2 < hh + 2) c = shade(TID[n].soft ? c : T.wall.front(x, 12), wd2 === hh ? 1.25 : 1.05); else if (!TID[L].wall || !TID[U1].wall && y > 0) c = shade(T.wall.front(x, 14), 1.15); else if (!TID[Rr].wall) c = shade(c, 0.7); } }
        else if (T.liquid) { since++; hasL[0] = 1; liqU++; if (liqU < 7 && !T.shallow) { if (under) c = liqU < 4 ? RAMP[T.ramp][0] : null; else { const B2 = TER[T.bank], q = hash((x + (liqU >> 1) * 3) >> 2, y >> 1, 62); c = liqU < 1 ? [54, 40, 66] : q > 0.72 ? RAMP.stone[3] : q > 0.6 ? RAMP.stone[2] : shade(B2.px(x, y), liqU > 4 ? 0.62 : 0.85); } } if (T.shallow && liqU < 2 && !under) c = shade(TER[T.edge || 'sand'].px(x, y), 0.8); }
        else {
          const fromL = liqU >= 0; if (fromL) this.lip = y; liqU = -1; under = T.bridge ? 1 : 0; since++;
          if (T.bridge && T.bridge !== 's') { const k = T.bridge === 'v' ? 1 : W, p = T.bridge === 'v' ? x : y, lim = T.bridge === 'v' ? W : H; let a = 0, b = 0; for (let i = 1; i <= 4; i++) { if (!a && p - i >= 0 && ids[o - k * i] !== n) a = i; if (!b && p + i < lim && ids[o + k * i] !== n) b = i; } c = T.px(x, y); const q = T.bridge === 'v' ? y : x, kn = q % 20 < 5; if (a && a < 5 || b && b < 5) { const i = a || b; c = i > 3 ? RAMP.wood[0] : RAMP.wood[kn ? (a ? [0, 5, 4, 3] : [0, 1, 2, 3])[i] : (a ? [0, 5, 3, 1] : [0, 1, 3, 5])[i]]; if (kn && q % 20 === 4) c = RAMP.wood[0]; sol = 1; } }
          else {
            c = T.px ? T.px(x, y) : RAMP.dirt[3]; for (const f of this.feats) if (f.px && f.n === n && f.in(x, y)) c = f.px(x, y);
            if (T.soft && stony[(y >> 4) * this.tw + (x >> 4)]) { worley(x, y, 9, 7); const ax = clampi(Math.round(worley.x), 0, W - 1), ay = clampi(Math.round(worley.y), 0, H - 1), isS = ids[ay * W + ax] === scat; if (T.scatter && !isS) c = E2(x, y, 9) > 0.7 ? RAMP.grass[2] : RAMP.dirt[2]; else if (!T.scatter && isS && worley.d >= 1.25 && hash(worley.i, worley.j, 33) > 0.3) c = cobbleTone(STONES, x, y); }
            if (T.trim) { let e = 9; for (let i = 1; i <= 3 && e === 9; i++) if (x - i >= 0 && ids[o - i] !== n || x + i < W && ids[o + i] !== n || y - i >= 0 && ids[o - W * i] !== n || y + i < H && ids[o + W * i] !== n) e = i; if (e === 2) c = T.trim; else if (e === 1) c = shade(T.trim, 0.6); else if (e === 3) c = shade(c, 0.8); }
            const tu = TID[U1], td = TID[D1], tl = TID[L], tr = TID[Rr]; if (tu.pr > T.pr && !tu.liquid && !tu.wall && !tu.bridge) c = shade(c, 0.78); else if (y > 1 && TID[ids[o - 2 * W]].pr > T.pr && !TID[ids[o - 2 * W]].liquid && !TID[ids[o - 2 * W]].wall) c = shade(c, 0.88); else if (tl.pr > T.pr && !tl.liquid && !tl.wall) c = shade(c, 0.86);
            if (T.pr > td.pr && !td.wall && !td.liquid && !td.bridge) c = shade(c, 0.85); if (td.liquid && td.pr < T.pr) c = shade(c, 1.12); if (tu.liquid) c = shade(c, 0.62); else if (y > 0 && y > 1 && TID[ids[o - 2 * W]].liquid) c = shade(c, 1.2); if (!T.soft && (tl.n !== n && !tl.wall && !T.trim || tr.n !== n && !tr.wall && !T.trim)) c = shade(c, 0.8);
          }
          if (since <= 6) c = shade(c, since <= 3 ? 0.6 : 0.78);
        }
        solidG[o] = sol; const q = ((y - Y0) * w + x - X0) * 4; if (c) { d[q] = Math.min(255, c[0]); d[q + 1] = Math.min(255, c[1]); d[q + 2] = Math.min(255, c[2]); d[q + 3] = 255; }
      }
    }
    // 작은 장식: 타일마다 정해진 자리
    const p = { set: (x, y, c) => { x |= 0; y |= 0; if (x < X0 || y < Y0 || x >= X1 || y >= Y1) return; const q = ((y - Y0) * w + x - X0) * 4; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; } }, dens = this.def.flowers === undefined ? 1 : this.def.flowers;
    for (let ty = Math.max(0, (Y0 >> 4) - (tight ? 1 : 0)); ty * 16 < Y1; ty++) for (let tx = Math.max(0, X0 >> 4); tx * 16 < X1; tx++) { const id = TID[this.t[ty * this.tw + tx]].id, k = id.startsWith('grass') ? 'grass' : DECO[id] ? id : null, zone = vnoise(tx / 3, ty / 3, 201); if (!k || dens * (k === 'grass' ? (zone > 0.6 ? 0.75 : 0.06) : 0.14) < hash(tx, ty, 202)) continue; const c = FLC[vnoise(tx / 4, ty / 4, 203) * 5 | 0], cnt = k === 'grass' ? 3 : 1; for (let i = 0; i < cnt; i++) { const x = tx * 16 + 1 + hash(tx * 9 + i, ty, 204) * 12 | 0, y = ty * 16 + 1 + hash(tx * 9 + i, ty, 205) * 11 | 0; let ok = true; for (let j = -3; j < 7; j += 3) for (let q = -3; q < 7; q += 3) { const X = clampi(x + q, 0, W - 1), Y = clampi(y + j, 0, H - 1); if (TID[ids[Y * W + X]].id !== id) ok = false; } if (!ok) continue; const rows = DECO[k][hash(tx, ty * 5 + i, 206) * DECO[k].length | 0], pal = k === 'grass' ? { a: RAMP[c[1]][c[0]], b: RAMP[c[1]][c[2]], y: c[1] === 'straw' ? RAMP.red[3] : RAMP.straw[5], n: RAMP.grass[1] } : k === 'sand' ? { a: RAMP.plas[4], b: RAMP.sand[2] } : k === 'snow' ? { a: RAMP.wood[2], b: RAMP.wood[1] } : { a: RAMP.cave[4], b: RAMP.cave[1] }; rows.forEach((r, j) => { for (let q = 0; q < r.length; q++) if (pal[r[q]]) p.set(x + q, y + j, pal[r[q]]); }); } }
    this.gg.putImageData(im, X0, Y0); this.drawAO(X0, Y0, w, h); if (hasL[0] || this.liq) this.paintLiquid(X0, Y0, X1, Y1);
  }
  drawAO(x, y, w, h) { const g = this.gg; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(24,34,74,.26)'; for (const [ax, ay, a, b] of this.ao) { if (ax + a < x || ax - a > x + w || ay + b < y || ay - b > y + h) continue; for (let j = -b; j <= b; j++) { const q = Math.round(Math.sqrt(1 - (j / (b + 0.5)) ** 2) * a); g.fillRect(ax - q, ay + j, q * 2, 1); } } g.restore(); }
  paintLiquid(X0, Y0, X1, Y1) { const { W, H, ids } = this; if (!this.liq) { this.liq = mk(W + 32, H); this.lg = cx(this.liq); X0 = Y0 = 0; X1 = W; Y1 = H; } const x0 = X0 === 0 ? 0 : X0 + 16, x1 = X1 === W ? W + 32 : X1 + 16, im = new ImageData(x1 - x0, Y1 - Y0), d = im.data;
    for (let x = x0; x < x1; x++) { const mx = clampi(x - 16, 0, W - 1); let u = 60; /* 중간부터 칠할 때는 위쪽 물가까지의 거리를 먼저 센다 */ for (let k = 1; k <= 60 && Y0 - k >= 0; k++) if (!TID[ids[(Y0 - k) * W + mx]].liquid) { u = k - 1; break; } for (let y = Y0; y < Y1; y++) { const T = TID[ids[y * W + mx]]; if (!T.liquid) { u = 0; let near = null; for (const k of [-3, 3, -W * 3, W * 3, -W * 8]) { const q = ids[y * W + mx + k]; if (q !== undefined && TID[q].liquid) near = TID[q]; } if (!near) continue; const c = RAMP[near.ramp][1], q = ((y - Y0) * (x1 - x0) + x - x0) * 4; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255; continue; } u++; const n = vnoise(x / 13, y / 3.2, 101) * 0.7 + vnoise(x / 5, y / 1.6, 102) * 0.3, dn = y + 5 < H && !TID[ids[(y + 5) * W + mx]].liquid; let t = T.liquid === 2 ? (n > 0.66 ? 4 : n > 0.5 ? 3 : n < 0.34 ? 1 : 2) : T.shallow ? (n > 0.62 ? 4 : 3) : u < 12 ? 0 : dn ? 3 : n > 0.72 ? 3 : n < 0.3 ? 1 : u < 18 ? 1 : 2; const c = RAMP[T.ramp][t], q = ((y - Y0) * (x1 - x0) + x - x0) * 4; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255; } } this.lg.putImageData(im, x0, Y0); }
  add(id, tx, ty, o = {}) { const D = OBJ[id], r = getObj(id), x = Math.round(tx * 16), y = Math.round(ty * 16), e = { kind: 0, id, o: r, tx, ty, name: o.id || null, x: Math.round(x - r.w / 2), y: y - r.h + 1, w: r.w, h: r.h, bx: x, by: y, sy: D.flat ? -1 : y, sh: D.sh, tall: !!D.tall, foot: D.solid ? D.solid[0] : r.w * 0.5, a: 1, rate: r.rate || 7 }; this.statics.push(e);
    if (D.solid) { this.blockO(e, 1); this.ao.push([x, y - (D.sh === 2 ? 0 : 1), Math.round(D.solid[0] / 2 + (D.sh === 2 ? 6 : 3)), D.sh === 2 ? 7 : Math.max(3, D.solid[1] >> 1)]); }
    if (D.light) this.lamps.push({ x, y, ly: y - D.light.y, r: D.light.r, k: D.light.k, hue: D.light.hue, ph: hash(x, y) * 9, e, wr: true }); if (D.win) for (const [a, b] of D.win) this.windows.push([x + a, y + b, e]); if (r.smoke) this.smokes.push([e.x + r.smoke[0], e.y + r.smoke[1], e]); return e; }
  blockO(e, v) { const D = OBJ[e.id]; if (!D.solid) return; const [w, h] = D.solid; for (let j = 0; j < h; j++) { const hw = D.ell ? Math.sqrt(Math.max(0, 1 - ((j - h / 2) / (h / 2)) ** 2)) * w / 2 : w / 2, y = e.by - h + 1 + j; if (y >= 0 && y < this.H) for (let x = Math.max(0, Math.round(e.bx - hw)); x < Math.min(this.W, e.bx + hw); x++) this.solidO[y * this.W + x] = v; } }
  remove(e) { this.statics.splice(this.statics.indexOf(e), 1); this.lamps = this.lamps.filter(l => l.e !== e); this.windows = this.windows.filter(l => l[2] !== e); this.smokes = this.smokes.filter(l => l[2] !== e); this.solidO.fill(0); this.ao = []; const S2 = this.statics; this.statics = []; const keepL = this.lamps, keepW = this.windows, keepS = this.smokes; this.lamps = []; this.windows = []; this.smokes = []; for (const s of S2) this.add(s.id, s.tx, s.ty, { id: s.name }); }
  finish() { const { W, H, ids } = this; this.statics.sort((a, b) => a.sy - b.sy); this.hasWater = false; this.row = new Uint8Array(H); this.lava = []; if (!this.liq) return; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const l = TID[ids[y * W + x]].liquid; if (l) { this.row[y] = 1; if (l === 1) this.hasWater = true; } } for (let y = 0; y < this.th; y++) for (let x = 0; x < this.tw; x++) if (TID[this.t[y * this.tw + x]].liquid === 2 && (x + y * 2) % 4 === 0) this.lava.push([x * 16 + 8, y * 16 + 8]);
    if (this.hasWater) { const all = mk(W, H), g = cx(all); for (const e of this.statics) if (e.sy >= 0) g.drawImage(e.o.c, e.x, e.y); this.refl = mk(W, H); const r = cx(this.refl); for (let x = 0; x < W; x++) { let run = 0, st = 0; for (let y = 1; y <= H; y++) { const l = y < H && TID[ids[y * W + x]].liquid === 1; if (l && !run) st = y; if (l) run++; else if (run) { const a = st + 3, L = Math.min(55, run, a); r.setTransform(1, 0, 0, -1, 0, 0); r.drawImage(all, x, a - L, 1, L, x, -(a + L), 1, L); run = 0; } } } r.setTransform(1, 0, 0, 1, 0, 0); } }
  axis(x, y) { const X = clampi(x | 0, 0, this.W - 1); for (let j = Math.max(0, y | 0); j < Math.min(this.H, y + 46); j++) if (TID[this.ids[j * this.W + X]].liquid === 1) return j + 3; return -1; }
  free(x, y, r = 4) { x = Math.round(x); y = Math.round(y); for (let i = -r; i <= r; i += r) for (let j = -4; j <= 0; j += 4) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= this.W || Y >= this.H || this.solidG[Y * this.W + X] || this.solidO[Y * this.W + X]) return false; } return true; }
  terrainAt(x, y) { return TID[this.ids[clampi(y | 0, 0, this.H - 1) * this.W + clampi(x | 0, 0, this.W - 1)]]; }
}
const silOf = o => { if (o.sil) return o.sil; const c = mk(o.w, o.h), g = cx(c); g.drawImage(o.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, o.w, o.h); return o.sil = c; };

/* ───────── 자동 맵 생성기 ───────── */
const many = (k, a, b) => Array.from({ length: b - a + 1 }, (_, i) => k + (a + i));
const THEME = {
  meadow: { name: 'Meadow', base: '.', alt: 'd', path: 'p', liq: '~', trees: ['tree1', 'tree2', 'tree3', 'tree4', 'blossom1'], small: ['bush1', 'bush2', 'bush3', 'rock1', 'flowers', 'tall_grass', 'log'], dens: 0.1, weather: 'petal', music: 'field', mons: ['slime', 'mush'] },
  forest: { name: 'Forest', base: ',', alt: '.', path: 'd', liq: '~', trees: ['tree1', 'tree3', 'pine1', 'pine2', 'pine3', 'tree2'], small: ['bush1', 'bush4', 'stump', 'log', 'shroom_red', 'tall_grass', 'rock2', 'reeds'], dens: 0.2, music: 'forest', mons: ['mush', 'boar', 'spider'] },
  autumn: { name: 'Autumn forest', base: 'u', alt: '"', path: 'd', liq: '~', trees: many('tree_autumn', 1, 4), small: ['bush_autumn', 'stump', 'log', 'rock1', 'rock2', 'haystack'], dens: 0.16, weather: 'leaf', music: 'field', mons: ['boar', 'wolf'] },
  snow: { name: 'Snowlands', base: 'n', alt: 'i', path: 'k', liq: '~', trees: many('pine_snow', 1, 3), small: ['bush_snow', 'rock_ice', 'rock2', 'crystal_blue', 'stump'], dens: 0.13, weather: 'snow', music: 'snow', mons: ['boar_snow', 'imp_ice', 'wolf'] },
  desert: { name: 'Desert', base: 's', alt: 'k', path: 'S', liq: '~', trees: ['palm1', 'palm2', 'cactus1', 'cactus2'], small: ['rock_sand', 'bones', 'cactus2', 'pot_straw', 'rock_sand'], dens: 0.08, music: 'desert', mons: ['beetle', 'skeleton', 'spider_gold'] },
  swamp: { name: 'Swampland', base: 'g', alt: ',', path: 'd', liq: '%', trees: ['dead_tree1', 'dead_tree2', 'tree3'], small: ['reeds', 'shroom_blue', 'stump', 'bones', 'tall_grass'], dens: 0.15, liqAmt: 0.6, weather: 'fog', music: 'dark', mons: ['plant_poison', 'slime_blue', 'ghost'] },
  volcano: { name: 'Volcano', base: 'a', alt: 'v', path: 'k', liq: '^', trees: ['dead_tree1', 'rock_dark', 'rock_dark'], small: ['rock_dark', 'bones', 'crystal_pink'], dens: 0.09, liqAmt: 0.6, weather: 'ash', music: 'dark', mons: ['slime_red', 'beetle_red', 'imp'] },
  magic: { name: 'Starlit field', base: 'm', alt: '.', path: 't', liq: '~', trees: ['blossom1', 'blossom2', 'blossom3'], small: ['crystal_violet', 'crystal_blue', 'shroom_blue', 'flowers'], dens: 0.1, weather: 'spark', music: 'forest', mons: ['ghost', 'slime_gold'] },
  cave: { name: 'Cave', kind: 'cave', floor: 'e', wall: '#', alt: 'k', liq: '~', small: ['rock1', 'rock2', 'crystal_blue', 'crystal_violet', 'bones', 'shroom_blue'], lightObj: 'torch', light: 'cave', music: 'cave', mons: ['bat', 'skeleton', 'slime_blue'] },
  lava_cave: { name: 'Lava cave', kind: 'cave', floor: 'a', wall: 'V', alt: 'v', liq: '^', small: ['rock_dark', 'bones', 'crystal_pink'], lightObj: 'brazier', light: 'cave', music: 'dark', mons: ['bat_red', 'imp', 'beetle_red'] },
  ice_cave: { name: 'Ice cave', kind: 'cave', floor: 'n', wall: 'I', alt: 'i', liq: '~', small: ['rock_ice', 'crystal_blue', 'bones'], lightObj: 'brazier', light: 'cave', music: 'snow', mons: ['imp_ice', 'ghost', 'bat'] },
  dungeon: { name: 'Dungeon', kind: 'rooms', floor: 'o', wall: 'D', alt: 'O', small: ['pot_red', 'pot_blue', 'barrel', 'bones', 'pillar_broken', 'coffin', 'crate'], lightObj: 'torch', light: 'cave', music: 'cave', mons: ['skeleton', 'ghost_dark', 'bat'] },
  castle: { name: 'Castle', kind: 'rooms', floor: 'M', wall: 'C', alt: 'r', small: ['pillar', 'pot_blue', 'bookshelf', 'flag_red', 'plant_pot', 'dresser'], lightObj: 'torch', light: 'indoor', music: 'castle', mons: ['goblin', 'skeleton_gold'] },
  house: { name: 'House', kind: 'house', floor: 'w', wall: 'P', light: 'indoor', music: 'home' }
};
/* o: { from: 'south', to: 'north', path: 'winding' | 'fork' | 'loop' | 'lake' | 'switchback' }
   from, to는 들어오는 쪽과 나가는 쪽(south north west east). path는 길의 모양. 둘 다 없으면 예전과 똑같은 맵이 나온다 */
const SIDES = ['south', 'north', 'west', 'east'], PATHS = ['winding', 'fork', 'loop', 'lake', 'switchback'];
function autoMap(theme, w = 28, h = 34, seed = 1, o = null) { const o0 = o;
  const T = THEME[theme]; if (!T) throw new Error(`autoMap: no theme '${theme}'. Use one of ${Object.keys(THEME).join(', ')}`); if (o) { for (const s of [o.from, o.to]) if (s && !SIDES.includes(s)) throw new Error(`autoMap: '${s}' is not a side. Use ${SIDES.join(', ')}`); if (o.path && !PATHS.includes(o.path)) throw new Error(`autoMap: no path '${o.path}'. Use ${PATHS.join(', ')}`); if (T.kind === 'rooms' || T.kind === 'house' || T.make) o = null; } if (T.make) return T.make(arguments[1], arguments[2], seed, o0); const fromS = o && o.from || 'south', toS = o && o.to || (fromS === 'north' ? 'south' : 'north'); let extra = null;
  let k = 0; const R = () => hash(k++, seed, 777), pick = a => a[R() * a.length | 0], G = Array.from({ length: h }, () => Array(w).fill(T.base || T.wall)), O = [], used = []; const far = (x, y, d) => used.every(u => Math.hypot(u[0] - x, u[1] - y) >= Math.max(d, u[2])), put1 = (id, x, y, d) => { O.push([id, +x.toFixed(2), +y.toFixed(2)]); used.push([x, y, d]); }; let entry, exit;
  if (T.kind === 'house') { w = Math.min(w, 14); h = Math.min(h, 13); G.length = 0; for (let y = 0; y < h; y++) G.push(Array.from({ length: w }, (_, x) => x === 0 || x === w - 1 || y < 2 || y === h - 1 ? (y === h - 1 && Math.abs(x - (w >> 1)) < 1 ? T.floor : T.wall) : T.floor)); for (let x = 1; x < w - 1; x++) G[2][x] = T.floor; const c = w / 2; entry = [(w >> 1) + 0.5, h - 1.2]; exit = [(w >> 1) + 0.5, h - 0.2]; O.push(['rug_red', c, h * 0.62], ['fireplace', 3.4, 2.4], ['bookshelf', w - 2.4, 2.5], ['window_in', c, 1.5], ['painting', c + 2.4, 1.35], ['bed_blue', 2.1, h - 2], ['table', c, h * 0.55], ['chair', c - 2, h * 0.55], ['plant_pot', w - 1.6, h - 1.4], ['dresser', w - 2.2, h * 0.55]); return { size: [w, h], base: T.wall, grid: G.map(r => r.join('')), objects: O, light: T.light, music: T.music, entry, exit, spots: [[c, h - 3]], theme }; }
  const open = (x, y) => y >= 0 && y < h && x >= 0 && x < w && G[y][x] !== T.wall && G[y][x] !== T.liq;
  const walk = (r, ch, from, to) => { let x = from[0], y = from[1], g = 0; while (g++ < 900) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) <= r + 0.3) { const X = Math.round(x) + i, Y = Math.round(y) + j; if (X >= 0 && Y >= 0 && X < w && Y < h) { G[Y][X] = ch; } } if (Math.hypot(to[0] - x, to[1] - y) < 1) break; const a = Math.atan2(to[1] - y, to[0] - x) + (R() - 0.5) * 2.2; x = o ? clampi(x + Math.cos(a), 0, w - 1) : clampi(x + Math.cos(a), 1 + r, w - 2 - r); y = clampi(y + Math.sin(a), 0, h - 1); } };
  const edgeAt = (s, t) => s === 'south' ? [Math.round(w * t), h - 1] : s === 'north' ? [Math.round(w * t), 0] : s === 'west' ? [0, Math.round(h * t)] : [w - 1, Math.round(h * t)], a0 = o ? edgeAt(fromS, 0.25 + R() * 0.5) : [w >> 1, h - 1], b0 = o ? edgeAt(toS, 0.25 + R() * 0.5) : [Math.round(w * (0.3 + R() * 0.4)), 0]; if (o && fromS === toS) { const i = fromS === 'south' || fromS === 'north' ? 0 : 1, L = i ? h : w; a0[i] = Math.round(L * 0.25); b0[i] = Math.round(L * 0.75); } entry = [a0[0] + 0.5, h - 1.3]; exit = [b0[0] + 0.5, 0.6];
  if (T.kind === 'cave') { let C = G.map((r, y) => r.map((_, x) => x < 2 || y < 3 || x > w - 3 || y > h - 3 ? 1 : R() < 0.44 ? 1 : 0)); for (let n = 0; n < 5; n++) C = C.map((r, y) => r.map((_, x) => { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += (C[y + j] || [])[x + i] === undefined ? 1 : C[y + j][x + i]; return s >= 5 ? 1 : 0; })); C.forEach((r, y) => r.forEach((v, x) => { if (!v) G[y][x] = vnoise(x / 4, y / 4, seed) > 0.68 ? T.alt : T.floor; })); walk(1, T.floor, a0, [w * (0.2 + R() * 0.6) | 0, h * 0.6 | 0]); walk(1, T.floor, [w >> 1, h * 0.6 | 0], b0); walk(1, T.floor, a0, [w >> 1, h * 0.6 | 0]); // 떨어진 방은 메운다
    const seen = new Set(), q = [a0]; while (q.length) { const [x, y] = q.pop(), K = y * w + x; if (seen.has(K) || !open(x, y)) continue; seen.add(K); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } G.forEach((r, y) => r.forEach((c, x) => { if (c !== T.wall && !seen.has(y * w + x)) G[y][x] = T.wall; })); for (let y = 1; y < h - 1; y++) for (let x = 0; x < w; x++) if (G[y][x] === T.wall && open(x, y - 1) && open(x, y + 1)) G[y][x] = T.floor; }
  else if (T.kind === 'rooms') { const rooms = [[(w >> 1) - 3, h - 8, 7, 7]]; for (let n = 0; n < 400 && rooms.length < 8; n++) { const rw = 5 + (R() * 5 | 0), rh = 4 + (R() * 4 | 0), x = 1 + (R() * (w - rw - 2) | 0), y = 3 + (R() * (h - rh - 5) | 0); if (rooms.every(q => x > q[0] + q[2] + 1 || x + rw + 1 < q[0] || y > q[1] + q[3] + 3 || y + rh + 3 < q[1])) rooms.push([x, y, rw, rh]); } rooms.sort((a, b) => b[1] - a[1]); const mid = r => [r[0] + (r[2] >> 1), r[1] + (r[3] >> 1)]; rooms.forEach((r, i) => { if (i) { const [x0, y0] = mid(rooms[i - 1]), [x1, y1] = mid(r); for (let x = Math.min(x0, x1); x <= Math.max(x0, x1) + 1; x++) for (let j = 0; j < 2; j++) G[y0 + j][x] = T.floor; for (let y = Math.min(y0, y1); y <= Math.max(y0, y1) + 1; y++) for (let j = 0; j < 2; j++) G[y][x1 + j] = T.floor; } }); rooms.forEach((r, i) => { for (let y = 0; y < r[3]; y++) for (let x = 0; x < r[2]; x++) G[r[1] + y][r[0] + x] = i % 2 && x > 0 && y > 0 && x < r[2] - 1 && y < r[3] - 1 ? T.alt : T.floor; }); const top = rooms[rooms.length - 1]; for (let y = h - 2; y < h; y++) for (let x = -1; x < 2; x++) G[y][(w >> 1) + x] = T.floor; exit = [top[0] + top[2] / 2, top[1] + 1.2]; O.push(['stairs_up', exit[0], exit[1] + 0.7]); used.push([exit[0], exit[1], 2.5]); }
  else { const lim = T.liqAmt || 0.7; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = vnoise(x / 6, y / 6, seed), q = vnoise(x / 5, y / 4, seed + 9); if (n > 0.66) G[y][x] = T.alt; if (q > lim + 0.05 && x > 1 && x < w - 2 && y > 2 && y < h - 3) G[y][x] = T.liq; } const m = [Math.round(w * (0.25 + R() * 0.5)), h * 0.5 | 0]; const P = o && o.path, inC = ([x, y]) => [clampi(Math.round(x), 3, w - 4), clampi(Math.round(y), 4, h - 4)];
    if (o && fromS === toS && P !== 'lake') { const v = fromS === 'south' || fromS === 'north', far = fromS === 'south' || fromS === 'east' ? 0.22 : 0.78, half = (far + (far < 0.5 ? 1 : 0)) / 2, q = (t, d) => inC(v ? [w * t, h * d] : [w * d, h * t]), A = q(0.2, half), B = q(0.5, far), C = q(0.8, half); walk(1, T.path, a0, A); walk(1, T.path, A, B); walk(1, T.path, B, C); walk(1, T.path, C, b0); if (P === 'loop') walk(1, T.path, A, C); extra = { nook: B }; } // 들어온 쪽으로 돌아 나간다
    else if (!P || P === 'winding') { walk(1, T.path, a0, m); walk(1, T.path, m, b0); }
    else if (P === 'fork') { const f = inC([a0[0] + (b0[0] - a0[0]) * 0.45 + (w / 2 - a0[0]) * 0.3, a0[1] + (b0[1] - a0[1]) * 0.45 + (h / 2 - a0[1]) * 0.3]), dx = b0[0] - a0[0], dy = b0[1] - a0[1], L = Math.hypot(dx, dy) || 1, sd = R() < 0.5 ? 1 : -1; let c = inC([f[0] - dy / L * w * 0.42 * sd, f[1] + dx / L * h * 0.36 * sd]); if (Math.hypot(c[0] - f[0], c[1] - f[1]) < 7) c = inC([f[0] + dy / L * w * 0.42 * sd, f[1] - dx / L * h * 0.36 * sd]); walk(1, T.path, a0, f); walk(1, T.path, f, b0); walk(1, T.path, f, c); extra = { nook: c }; }
    else if (P === 'loop') { const dx = b0[0] - a0[0], dy = b0[1] - a0[1], L = Math.hypot(dx, dy) || 1, at = (t, s) => inC([a0[0] + dx * t - dy / L * w * s, a0[1] + dy * t + dx / L * h * s]), s1 = at(0.2, 0), s2 = at(0.8, 0); walk(1, T.path, a0, s1); walk(1, T.path, s2, b0); for (const s of [0.3, -0.3]) { walk(1, T.path, s1, at(0.35, s)); walk(1, T.path, at(0.35, s), at(0.65, s)); walk(1, T.path, at(0.65, s), s2); } }
    else if (P === 'switchback') { const v = Math.abs(b0[1] - a0[1]) >= Math.abs(b0[0] - a0[0]), n = 4; let p = a0; for (let i = 1; i <= n; i++) { const t = i / (n + 1), q = inC(v ? [i % 2 ? w * 0.18 : w * 0.82, a0[1] + (b0[1] - a0[1]) * t] : [a0[0] + (b0[0] - a0[0]) * t, i % 2 ? h * 0.2 : h * 0.8]); walk(1, T.path, p, q); p = q; } walk(1, T.path, p, b0); }
    else { const cx0 = w * (0.45 + R() * 0.1), cy0 = h * (0.46 + R() * 0.08), rx = w * 0.24, ry = h * 0.2; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (G[y][x] === T.liq) G[y][x] = T.base; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.hypot((x + 0.5 - cx0) / rx, (y + 0.5 - cy0) / ry) < 0.9 + (vnoise(x / 4, y / 4, seed + 2) - 0.5) * 0.35) G[y][x] = T.liq; const ring = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; ring.push(inC([cx0 + Math.cos(a) * (rx + 3), cy0 + Math.sin(a) * (ry + 3)])); } ring.forEach((p, i) => walk(1, T.path, p, ring[(i + 1) % 12])); const nearR = p => ring.reduce((a, b) => Math.hypot(b[0] - p[0], b[1] - p[1]) < Math.hypot(a[0] - p[0], a[1] - p[1]) ? b : a); walk(1, T.path, a0, nearR(a0)); walk(1, T.path, nearR(b0), b0); }
    const done = new Set(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (G[y][x] !== T.liq || done.has(y * w + x)) continue; const q = [[x, y]], blob = []; while (q.length) { const [a, b] = q.pop(), K = b * w + a; if (a < 0 || b < 0 || a >= w || b >= h || done.has(K) || G[b][a] !== T.liq) continue; done.add(K); blob.push([a, b]); q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } if (blob.length < 6) for (const [a, b] of blob) G[b][a] = T.base; } } // 너무 작은 물웅덩이는 메운다
  if (o) for (const [s, p] of [[fromS, a0], [toS, b0]]) for (let d = 0; d < 4; d++) for (let i = -1; i < 2; i++) { const v = s === 'south' || s === 'north', X = v ? p[0] + i : s === 'west' ? d : w - 1 - d, Y = v ? (s === 'north' ? d : h - 1 - d) : p[1] + i; if (Y >= 0 && Y < h && X >= 0 && X < w) G[Y][X] = T.floor || T.path; } // 문 안쪽은 늘 비운다
  const pathN = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const c = (G[y + j] || [])[x + i]; if (c === T.path) return true; } return false; };
  if (!T.kind) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = G[y][x], edge = x < 2 || x > w - 3 || y < 1 || y > h - 2; if (c === T.liq || pathN(x, y, 1)) continue; let wet = false; for (const [i, j] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) if ((G[y + j] || [])[x + i] === T.liq) wet = true; if (wet) continue; const px0 = x + 0.5 + (R() - 0.5) * 0.7, py = y + 0.8 + (R() - 0.5) * 0.4, q = R(); if (q < (edge ? 0.75 : T.dens * (0.5 + vnoise(x / 5, y / 5, seed + 4))) && far(px0, py, edge ? 1.6 : 2.2)) put1(pick(T.trees), px0, py, 1.5); else if (q > 0.93 && far(px0, py, 1.4)) put1(pick(T.small), px0, py, 1.1); }
  else { for (let y = 2; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { if (!open(x, y)) continue; const wallUp = G[y - 1][x] === T.wall && G[y - 2] && G[y - 2][x] === T.wall; if (wallUp && R() < 0.24 && far(x + 0.5, y - 0.35, 3.2)) { if (T.lightObj === 'torch') put1('torch', x + 0.5, y - 0.3, 2); else if (open(x, y + 1) && open(x + 1, y) && open(x - 1, y)) put1(T.lightObj, x + 0.5, y + 0.8, 2.4); continue; } let op = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) op += open(x + i, y + j) ? 1 : 0; if (R() < 0.08 && op === 9 && far(x + 0.5, y + 0.7, 2.2) && Math.hypot(x - entry[0], y - entry[1]) > 3) put1(pick(T.small), x + 0.5, y + 0.8, 1.8); } }
  const spots = []; for (let n = 0; n < 700 && spots.length < 16; n++) { const x = 2 + R() * (w - 4), y = 3 + R() * (h - 8); let ok = far(x, y, 1.7) && spots.every(s => Math.hypot(s[0] - x, s[1] - y) > 3); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!open((x | 0) + i, (y | 0) + j)) ok = false; if (ok) spots.push([+x.toFixed(1), +y.toFixed(1)]); }
  const gates = {}; if (T.kind !== 'rooms') { const c = (s, p) => s === 'south' || s === 'north' ? p[0] + 0.5 : p[1] + 0.5; gates[toS] = gateOf(toS, c(toS, b0), w, h); if (fromS !== toS) gates[fromS] = gateOf(fromS, c(fromS, a0), w, h); else gates.back = gateOf(fromS, c(fromS, a0), w, h); if (o) { entry = gates[fromS === toS ? 'back' : fromS].at.slice(); exit = gates[toS].at.slice(); } } else { gates.south = gateOf('south', (w >> 1) + 0.5, w, h); gates.inside = { rect: [exit[0] - 1.5, exit[1] - 0.6, 3, 1], at: [exit[0], exit[1] + 2], face: 'down' }; }
  return { size: [w, h], base: T.base || T.wall, grid: G.map(r => r.join('')), objects: O, light: T.light || 'outdoor', weather: T.weather, music: T.music, entry, exit, spots, gates, ...extra, theme };
}
/* ───────── 손으로 만든 맵: 등불 마을 ───────── */
const U16 = l => l.map(([k, x, y]) => [k, x / 16, y / 16]);
const MAPS = {
  village: {
    name: 'Lantern Village', size: [30, 40], base: '.', weather: 'petal', music: 'town',
    features: [{ type: 'path', ter: 'cobble', w: 2.1, pts: [[15, 11.3], [15, 28]] }, { type: 'path', ter: 'cobble', w: 1.8, pts: [[15, 31.7], [15, 40]] }, { type: 'path', ter: 'cobble', w: 1.4, pts: [[4.1, 10.8], [4.5, 16.4], [11.9, 18]] }, { type: 'path', ter: 'cobble', w: 1.4, pts: [[24.5, 10], [23.7, 12.4], [19.4, 16.6]] }, { type: 'path', ter: 'cobble', w: 1.4, pts: [[24.1, 20.5], [18.7, 19.5]] }, { type: 'path', ter: 'cobble', w: 1.2, pts: [[15, 35], [20.6, 35.4]] }, { type: 'disc', ter: 'plaza', x: 15, y: 18.5, rx: 5.75, ry: 4.75 }, { type: 'rect', ter: 'farm', x: 2.6, y: 19.2, w: 5.2, h: 4 }, { type: 'stream', ter: 'water', y: 28.2, h: 2.9 }, { type: 'rect', ter: 'bridge', x: 13.9, y: 27.6, w: 2.25, h: 4.6 }],
    objects: [...U16([['cottage_blue', 66, 170], ['gable_red', 392, 158], ['cottage_thatch', 398, 326], ['shop', 240, 176], ['fountain', 240, 311],
      ...[[176, 246], [304, 246], [168, 350], [312, 350], [212, 440], [268, 524], [106, 196], [346, 194], [352, 372], [206, 584]].map(p => ['lamp', ...p]),
      ...[['pine1', 14, 40], ['tree2', 50, 30], ['pine2', 92, 42], ['tree3', 130, 28], ['tree4', 170, 44], ['pine3', 206, 30], ['pine1', 250, 40], ['tree1', 290, 28], ['pine2', 330, 44], ['tree2', 368, 30], ['pine3', 410, 42], ['tree3', 452, 34], ['tree4', 128, 92], ['pine1', 150, 126], ['tree1', 318, 104], ['pine2', 334, 140], ['pine3', 460, 96], ['tree2', 14, 94], ['tree3', 16, 230], ['blossom1', 138, 226], ['blossom2', 440, 214], ['pine1', 14, 296], ['blossom3', 154, 398], ['tree1', 330, 420], ['tree2', 20, 412], ['pine3', 58, 432], ['pine1', 462, 402], ['tree4', 420, 428], ['tree3', 462, 262], ['blossom2', 180, 552], ['tree2', 24, 552], ['pine2', 70, 584], ['tree1', 116, 548], ['pine3', 20, 622], ['tree4', 78, 632], ['pine1', 130, 626], ['tree3', 178, 634], ['pine2', 306, 632], ['tree2', 344, 636], ['pine3', 392, 628], ['tree1', 436, 636], ['pine1', 466, 584], ['tree4', 422, 568], ['blossom1', 372, 540], ['tree3', 460, 536]],
      ...[[118, 172], [14, 172], [338, 160], [444, 162], [176, 182], [306, 182], [446, 330], [36, 440], [100, 434], [366, 440], [290, 412], [190, 424], [140, 526], [320, 528], [60, 536], [410, 532], [280, 600], [26, 356]].map((p, i) => ['bush' + (i % 4 + 1), ...p]),
      ...[40, 56, 104, 120].map(x => ['fence1', x, 300]), ...[40, 56, 72, 88, 104, 120].map(x => ['fence2', x, 380]), ...[316, 332, 348, 364, 380].flatMap(y => [['fence_v', 33, y], ['fence_v', 130, y]]), ...[280, 296, 312, 328].map(x => ['fence3', x, 540]),
      ...Array.from({ length: 24 }, (_, i) => ['crop' + ((i / 6 | 0) % 3 + 1), 50 + (i % 6) * 13, 319 + (i / 6 | 0) * 16]),
      ['crate_apple', 194, 190], ['crate_grain', 211, 191], ['barrel', 296, 187], ['crate_apple', 280, 191], ['barrel', 350, 300], ['barrel', 120, 164], ['bench', 158, 300], ['bench', 322, 300], ['well', 196, 100], ['mailbox', 118, 190], ['noticeboard', 196, 218]])]
  }
};
/* ───────── 마을 자동 생성 ─────────
   K.autoTown(뼈대, 가로, 세로, 모양 번호, { look: 'meadow', houses: 5, flip, landmark: 'windmill' })
   길과 집이 아니라 지형을 먼저 정한다. 뼈대마다 흐름, 문의 방향, 집이 서는 까닭이 다르다.
   돌려주는 것: autoMap과 같은 것 + doors [{ id, at }](집 문 앞), landmark { id, at }, gates { south: { rect, at, face }, … } */
const TOWN = {
  river: { name: 'River town', size: [42, 32], music: 'town', marks: ['windmill', 'well', 'statue'] },
  harbor: { name: 'Harbor', size: [40, 34], music: 'town', marks: ['lighthouse'] },
  hill: { name: 'Hillside town', size: [32, 46], music: 'town', marks: ['chapel', 'tower', 'windmill'] },
  market: { name: 'Market street', size: [52, 26], music: 'festival', marks: ['statue', 'well', 'cauldron'] },
  grove: { name: 'Forest hamlet', size: [40, 42], music: 'forest', marks: ['shroom_red', 'campfire', 'well'] },
  walled: { name: 'Walled town', size: [44, 42], music: 'castle', marks: ['statue', 'fountain', 'chapel'] },
  island: { name: 'Island village', size: [40, 36], music: 'field', marks: ['lighthouse', 'windmill', 'campfire'] },
  ruins: { name: 'Camp in the ruins', size: [38, 36], music: 'mystery', marks: ['altar', 'statue', 'portal'] }
};
const gateOf = (side, c, w, h) => side === 'south' ? { rect: [c - 1.5, h - 0.8, 3, 0.8], at: [c, h - 2.3], face: 'up' } : side === 'north' ? { rect: [c - 1.5, 0, 3, 1], at: [c, 2.6], face: 'down' } : side === 'west' ? { rect: [0, c - 1.5, 0.9, 3], at: [2.4, c + 0.3], face: 'right' } : { rect: [w - 0.9, c - 1.5, 0.9, 3], at: [w - 2.4, c + 0.3], face: 'left' };
/* 문 두 개를 잇는 출구 하나: exits: [K.gate(home.gates.north, 'wood', wood.gates.south)] */
const gateTo = (from, to, arrive) => { if (!from || !arrive) throw new Error(`K.gate('${to}'): no such gate on that side. Look at Object.keys(layout.gates)`); return { rect: from.rect, to, at: arrive.at, face: arrive.face }; };
function autoTown(kind = 'river', w, h, seed = 1, o = {}) {
  const K0 = TOWN[kind]; if (!K0) throw new Error(`autoTown: no '${kind}'. Use one of ${Object.keys(TOWN).join(', ')}`); const T = THEME[o.look || 'meadow']; if (!T || T.kind) throw new Error(`autoTown: look '${o.look}' must be an outdoor theme`);
  w = Math.max(w || K0.size[0], K0.size[0] - 6); h = Math.max(h || K0.size[1], K0.size[1] - 4); let k = 0; const R = () => hash(k++, seed, 1543), rr = (a, b) => a + R() * (b - a), pick = a => a[R() * a.length | 0];
  const look = o.look || 'meadow', road0 = { meadow: 'p', snow: 'k', desert: 'S', volcano: 'k', magic: 't' }[look] || 'd', cliff = { desert: 'Y', snow: 'N', volcano: 'V' }[look] || 'A', shore = look === 'snow' ? 'n' : look === 'volcano' ? 'a' : 's', liq = T.liq;
  const G = Array.from({ length: h }, () => Array(w).fill(T.base)), O = [], boxes = [], dots = [], doors = [], gates = {}, keep = Array.from({ length: h }, () => new Uint8Array(w)); let landmark = null;
  const inn = (x, y) => x >= 0 && y >= 0 && x < w && y < h, get = (x, y) => inn(x | 0, y | 0) ? G[y | 0][x | 0] : ' ', set = (x, y, c) => { x |= 0; y |= 0; if (inn(x, y)) G[y][x] = c; }, rect = (x, y, a, b, c) => { for (let j = Math.round(y); j < Math.round(y + b); j++) for (let i = Math.round(x); i < Math.round(x + a); i++) set(i, j, c); };
  const hard = c => { const t = byChar(c); return !t || t.solid || t.wall || t.liquid && !t.shallow; }, blob = (cx0, cy0, a, b, c, rough = 0.28) => { const ph = R() * 90; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.hypot((x + 0.5 - cx0) / a, (y + 0.5 - cy0) / b) < 1 + (vnoise(x / 4 + ph, y / 4, seed) - 0.5) * 2 * rough) G[y][x] = c; };
  const path = (pts, r = 1, c = road0, bend = 0.9) => { const ph = R() * 50; for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2) || 1; for (let s = 0; s <= n; s++) { const t = s / n, e = Math.sin(t * Math.PI), q = (vnoise(s / 7 + ph, i * 5, seed + 3) - 0.5) * 2 * bend * e, vert = Math.abs(by - ay) > Math.abs(bx - ax), x = ax + (bx - ax) * t + (vert ? q : 0), y = ay + (by - ay) * t + (vert ? 0 : q); for (let j = -r; j <= r; j++) for (let a = -r; a <= r; a++) { const X = Math.floor(x) + a, Y = Math.floor(y) + j; if (inn(X, Y) && Math.hypot(a, j) <= r + 0.3 && !hard(G[Y][X])) { if (!'HxO='.includes(G[Y][X])) G[Y][X] = c; keep[Y][X] = 1; } } } } };
  const gate = (side, c) => { gates[side] = gateOf(side, c + 0.5, w, h); return side === 'south' ? [c, h - 1] : side === 'north' ? [c, 0] : side === 'west' ? [0, c] : [w - 1, c]; };
  const sizeOf = id => { const s = OBJ[id].solid || [0, 0], r = getObj(id); return { sw: s[0] / 32, sd: s[1] / 16, vw: r.w / 32, vh: r.h / 16 }; };
  const clash = (x, y, S, m = 0.4) => boxes.some(b => x - S.sw - m < b[2] && x + S.sw + m > b[0] && y - S.sd - 1.6 < b[3] && y + 1.6 > b[1]);
  const fits = (x, y, S) => { if (x - S.sw < 1 || x + S.sw > w - 1 || y - S.vh * 0.55 < 0 || y > h - 2) return false; for (let j = Math.floor(y - S.sd); j <= Math.floor(y + 1); j++) for (let i = Math.floor(x - S.sw); i <= Math.floor(x + S.sw); i++) if (!inn(i, j) || hard(G[j][i]) || keep[j][i] && j <= y - 0.2 || 'H='.includes(G[j][i])) return false; if (landmark && Math.abs(landmark.at[0] - x) < 2.2 && landmark.at[1] > y - 0.6 && landmark.at[1] < y + 2.4) return false; if (doors.some(d => Math.abs(d.at[0] - x) < S.vw + 0.3 && d.at[1] > y - S.vh + 0.2 && d.at[1] < y) || boxes.some(b => Math.abs((b[0] + b[2]) / 2 - x) < b[5] + 0.3 && y + 1 > b[4] + 0.2 && y + 1 < b[3])) return false; /* 높은 집이 남의 문을 가리지 않게 */ return !clash(x, y, S); };
  const put = (id, x, y) => { O.push([id, +x.toFixed(2), +y.toFixed(2)]); }, build = (id, x, y, door) => { const S = sizeOf(id); for (const [dx, dy] of [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [2, 0], [-2, 0], [0, 2], [0, -2]]) if (fits(x + dx, y + dy, S)) { x += dx; y += dy; put(id, x, y); boxes.push([x - S.sw, y - S.sd, x + S.sw, y, y - S.vh, S.vw]); if (door) { doors.push({ id, at: [+(x + (OBJ[id].door || 0) / 16).toFixed(1), +(y + 1).toFixed(1)] }); } return [x, y]; } return null; };
  const near = (x, y, d) => dots.some(q => Math.hypot(q[0] - x, q[1] - y) < d) || boxes.some(b => x > b[0] - 0.5 && x < b[2] + 0.5 && y > b[1] - 0.6 && y < b[3] + 1.4), prop = (id, x, y, d = 1.3) => { if (!inn(x | 0, y | 0) || hard(get(x, y)) || near(x, y, d)) return false; put(id, x, y); dots.push([x, y]); return true; };
  /* 한 마을은 집 모양 두세 가지와 특별한 건물 하나로 기억된다. 사는 땅이 먼저, 마을의 쓰임이 그다음 */
  const tint = pick(['red', 'blue', 'teal', 'violet']), tall3 = pick(['red', 'blue', 'teal']), roofs = o.roofs || ({ desert: [['adobe_house', 'dome_house', 'adobe_house'], ['adobe_house', 'adobe_house', 'tent_straw']], snow: [['cottage_snow', 'gable_snow'], ['gable_snow', 'longhouse', 'igloo']], volcano: [['round_hut', 'longhouse'], ['round_hut', 'cottage_thatch']], swamp: [['stilt_house', 'round_hut'], ['stilt_house', 'cottage_thatch']], magic: [['mushroom_house', 'round_hut'], ['mushroom_house', 'gable_violet']] }[look] || { river: [['longhouse', 'cottage_thatch'], ['cottage_' + tint, 'gable_' + tint]], harbor: [['townhouse_' + tall3, 'townhouse_' + tall3, 'gable_' + tint], ['townhouse_red', 'townhouse_blue', 'townhouse_teal']], hill: [['gable_' + tint, 'cottage_' + tint], ['round_hut', 'gable_' + tint]], market: [['townhouse_red', 'townhouse_blue', 'townhouse_teal'], ['townhouse_' + tall3, 'gable_' + tint]], grove: [['mushroom_house', 'cottage_thatch'], ['round_hut', 'cottage_thatch'], ['longhouse', 'round_hut']], walled: [['townhouse_' + tall3, 'gable_' + tint], ['townhouse_' + tall3, 'cottage_' + tint]], island: [['round_hut', 'cottage_thatch'], ['stilt_house', 'round_hut']], ruins: [['ruined_house', 'cottage_thatch']] }[kind]).reduce((a, b, i, A) => A[R() * A.length | 0]), special = pick({ river: ['barn', 'inn'], harbor: ['warehouse', 'inn'], market: ['shop', 'guild'], walled: ['manor', 'guild', 'smithy'], hill: ['inn', 'smithy'], island: ['shop', 'inn'] }[kind] || ['shop', 'inn', 'smithy']), max = o.houses || 99;
  let nth = 0; const spec = 1 + (R() * 2 | 0), nextId = () => nth === spec ? special : roofs[nth % roofs.length], half = id => OBJ[id].solid[0] / 32, house = (x, y, id) => { if (doors.length >= max) return null; const b = build(id || nextId(), x, y, true); nth++; return b; }, mark = (x, y, id) => { id = o.landmark || id || pick(K0.marks); const b = OBJ[id].solid && OBJ[id].solid[0] > 40 ? build(id, x, y) : prop(id, x, y, 1.6) && [x, y]; if (b) landmark = { id, at: [+b[0].toFixed(1), +b[1].toFixed(1)] }; return b; };
  const home = (x, y, to, id) => { const b = house(x, y, id); if (b) path([[doors[doors.length - 1].at[0], b[1] + 0.9], to || [doors[doors.length - 1].at[0], b[1] + 2]], 0, road0, 0.3); return b; };
  let wild = 0.05, edge = 0.8, yard = [];

  if (kind === 'river') { // 강이 마을을 둘로 나누고, 다리 둘이 고리를 만든다
    const amp = rr(2.5, 4), ph = R() * 6, mid = w * rr(0.45, 0.55), rx = y => mid + Math.sin(y / h * 5 + ph) * amp, rw = rr(2, 2.7), y1 = h * rr(0.3, 0.4) | 0, y2 = h * rr(0.74, 0.82) | 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.abs(x + 0.5 - rx(y)); if (d < rw) G[y][x] = liq; else if (d < rw + 1) G[y][x] = shore; }
    for (const y of [y1, y2]) { const a = Math.min(rx(y - 1), rx(y), rx(y + 2)) - rw - 1, b = Math.max(rx(y - 1), rx(y), rx(y + 2)) + rw + 1; rect(a, y - 1, b - a + 1, 3, '='); for (let i = Math.round(a); i <= b; i++) for (let j = -1; j < 2; j++) if (inn(i, y + j)) keep[y + j][i] = 1; }
    const L = y => rx(y) - rw - 2.6, Q = y => rx(y) + rw + 2.6, gw = gate('west', h * rr(0.5, 0.62) | 0), ge = gate('east', h * rr(0.2, 0.3) | 0); path([gw, [L(y2) - 3, gw[1]], [L(y2), y2]], 1); path([[L(y1), y1], [L((y1 + y2) / 2), (y1 + y2) / 2], [L(y2), y2]], 1); path([[L(y1), y1], [rx(y1) - rw - 1, y1]], 1); path([[L(y2), y2], [rx(y2) - rw - 1, y2]], 1); path([[rx(y1) + rw + 1, y1], [Q(y1), y1], [Q((y1 + y2) / 2), (y1 + y2) / 2], [Q(y2), y2], [rx(y2) + rw + 1, y2]], 1); path([[Q(y1), y1], [w - 5, ge[1] + 1], ge], 1);
    mark(Q(h * 0.55) + 2.6, h * 0.6); for (const [x, y] of [[L(y1) - 5, y1 + 1], [L(h * 0.5) - 6, gw[1] - 3], [L(y2) - 6, h - 4], [Q(y1) + 5, h * 0.52], [Q(y2) + 6.5, h - 4], [6, h * 0.3], [w - 5, h * 0.72]]) home(x, y); prop('bench', L(h * 0.55), h * 0.55); prop('reeds', rx(4) + rw + 0.6, 4); yard.push('barrel', 'crate_apple', 'mailbox'); }
  else if (kind === 'harbor') { // 부두와 창고가 한 줄, 등대는 바다 쪽 끝에
    const sea = h * 0.62 | 0, q0 = sea - 4, capX = w - 7; rect(0, sea, w, h - sea, liq); rect(0, q0, w, 4, 't'); for (let y = q0; y < sea; y++) for (let x = 0; x < w; x++) keep[y][x] = y > q0 ? 1 : 0; blob(capX, sea + 3.5, 5.6, 5.4, shore, 0.12); path([[capX - 3, sea - 2], [capX - 3, sea + 3.5]], 1, 'k', 0.1); const gn = gate('north', w * rr(0.5, 0.62) | 0), gw = gate('west', q0 + 2), p1 = w * rr(0.16, 0.22) | 0, p2 = w * rr(0.46, 0.54) | 0, l1 = h - sea - rr(2, 3) | 0, l2 = (h - sea) * 0.6 | 0; for (const [x, l] of [[p1, l1], [p2, l2]]) { rect(x, sea - 1, 4, l + 1, 'H'); for (let y = sea - 1; y < sea + l; y++) for (let i = 0; i < 4; i++) keep[y][x + i] = 1; prop('post', x + 0.5, sea + l - 0.4, 0.5); prop('barrel', x + 3.3, sea + l - 1.4, 0.5); }
    gates.pier = { rect: [p1 + 0.5, sea + l1 - 1.6, 3, 1], at: [p1 + 2, sea + l1 - 3], face: 'up' }; path([gn, [gn[0] + 1, q0 * 0.5], [gn[0] - 1, q0]], 1); mark(capX + 0.8, sea + 3.4); let x = 1.4; for (let i = 0; i < 9 && x < w - 3; i++) { const id = nextId(), H2 = half(id), b = house(x + H2, q0 - 0.6 - (i % 2 ? 0.7 : 0), id); x = b ? b[0] + H2 + 0.6 : x + 1.6; } for (const X of [p1 + 7.4, p2 + 7]) if (X + 4 < capX - 5 && hash(X | 0, 5, seed) > 0.3) { put('stilt_house', X, sea + 3.6); boxes.push([X - 2.8, sea + 0.7, X + 2.8, sea + 3.6, sea - 3, 3.2]); } for (const [x1, y1] of [[gn[0] - 7, 6.4], [gn[0] + 7, 6.6], [5, 6.8]]) if (q0 > 15 || R() < 2) home(x1, y1); for (const [id, x1] of [['crate', 0.3], ['crate_grain', 0.34], ['stall_blue', 0.68], ['cart', 0.76], ['barrel', 0.4]]) prop(id, w * x1, q0 + 1.4); wild = 0.04; yard.push('crate', 'barrel'); }
  else if (kind === 'hill') { // 절벽 층을 지그재그로 오른다. 꼭대기에 상징물
    const n = Math.max(3, Math.round(h / 12)), step = h / n, side0 = R() < 0.5; let x0 = w * (side0 ? 0.3 : 0.7) | 0, prev = gate('south', x0), low = h - 1; const jobs = [];
    for (let i = 1; i <= n; i++) { const last = i === n, y = last ? 0 : Math.round(h - i * step), right = (i % 2 === 1) === side0, x = last ? w * rr(0.4, 0.6) | 0 : Math.round(right ? w - rr(4, 6) : rr(4, 6)), ly = low - (i === 1 ? 3 : 2); if (!last) for (let a = 0; a < w; a++) { const d = Math.round((vnoise(a / 5, i * 9, seed) - 0.5) * 2); if (Math.abs(a - x) > 2) { set(a, y + d, cliff); set(a, y + d + 1, cliff); } else for (let j = -2; j < 4; j++) { set(a, y + j, 'S'); if (Math.abs(a - x) < 2) keep[y + j][a] = 1; } } path([prev, [prev[0], ly], [x, ly], last ? gate('north', x) : [x, y + 3]], 1, road0, 0.6); jobs.push([x, ly, right, last, prev[0]]); prev = [x, y - 1]; low = y - 1; }
    jobs.forEach(([x, ly, right, last, px], i) => { const far0 = last ? px < w / 2 : right, a = far0 ? 5 : w - 5, d = far0 ? 1 : -1; if (last) { mark(px < w / 2 ? w * 0.84 : w * 0.16, ly - 2); home(px < w / 2 ? w * 0.22 : w * 0.78, ly - 2.4); return; } home(a + d * rr(0, 1.5), ly - 2.2); home(a + d * rr(9, 10.5), ly - 2.4); home(a + d * 17.5, ly - 2.2); }); yard.push('pot_red', 'bench', 'crate_apple'); edge = 0.6; }
  else if (kind === 'market') { // 옆으로 긴 길 하나. 북쪽은 가게, 남쪽은 노점
    const slope = rr(-3, 3), bend = rr(0.6, 2), wave = rr(3, 7), cv = x => Math.sin(x / w * wave + seed) * bend + (x / w - 0.5) * slope, y0 = h * 0.62, pts = []; for (let i = 0; i <= 10; i++) pts.push([i * (w - 1) / 10, y0 + cv(i * w / 10)]); const a = gate('west', Math.round(pts[0][1])), b = gate('east', Math.round(pts[10][1])); pts[0] = a; pts[10] = b; path(pts, 2, 't', 0.2); let x = 1.6; for (let i = 0; i < 13 && x < w - 2; i++) { const id = nextId(), H2 = half(id), q = house(x + H2, y0 + cv(x + H2) - 2.7, id); x = q ? q[0] + H2 + (i % 4 === 3 ? 2.2 : 0.6) : x + 1.5; } const st = ['stall_red', 'stall_blue', 'stall_teal']; for (let i = 0; i < 9; i++) { const sx = 6 + i * (w - 12) / 8 + rr(-0.5, 0.5); prop(i === 2 + seed % 5 ? 'cart' : st[(i + seed) % 3], sx, y0 + cv(sx) + 3.9, 2.4); if (i % 2) prop(pick(['barrel', 'crate_apple', 'crate_grain']), sx + 2.2, y0 + cv(sx) + 4.1, 0.8); } mark(w * rr(0.4, 0.6), y0 + cv(w / 2) + 0.4); for (let i = 1; i < 8; i++) prop(i % 2 ? 'lamp' : 'flag_red', i * w / 8, y0 + cv(i * w / 8) - 1.9, 1); yard.push('barrel', 'crate_apple'); }
  else if (kind === 'grove') { // 빈터마다 집 하나. 빈터를 잇는 오솔길
    const s0 = R() < 0.5, X = v => w * (s0 ? v : 1 - v), C = pick([[[0.27, 0.78, 6.4], [0.72, 0.66, 6], [0.3, 0.44, 5.8], [0.72, 0.28, 6.4]], [[0.5, 0.79, 6.4], [0.24, 0.54, 6], [0.72, 0.5, 6.4], [0.5, 0.24, 6.2]], [[0.76, 0.78, 6.2], [0.4, 0.7, 5.8], [0.24, 0.34, 6.4], [0.72, 0.3, 6.6]]]).map(c => [X(c[0]), h * c[1], c[2]]).map(c => [c[0] + rr(-1.5, 1.5), c[1] + rr(-1, 1), c[2]]); const dark = T.base === '.' ? ',' : T.base, light = T.base === ',' ? '.' : T.alt === 'd' ? '.' : T.base; for (const r of G) r.fill(dark); for (const c of C) { blob(c[0], c[1], c[2], c[2] * 0.78, light, 0.14); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.hypot(x + 0.5 - c[0], (y + 0.5 - c[1]) / 0.78) < c[2] - 0.5) keep[y][x] = 2; }
    for (const r of keep) r.forEach((v, i) => { if (v === 2) r[i] = 0; }); const g1 = gate('south', Math.round(C[0][0])), g2 = gate(s0 ? 'east' : 'west', Math.round(C[3][1])), low = c => [c[0], c[1] + 2.6]; path([g1, low(C[0])], 1, 'd'); path([low(C[0]), low(C[1]), low(C[2]), low(C[3]), g2], 1, 'd', 2); path([[low(C[0])[0] + (s0 ? 3.5 : -3.5), low(C[0])[1]], [low(C[0])[0] + (s0 ? 3.5 : -3.5), low(C[2])[1] + 3], low(C[2])], 0, 'd', 1.2); C.forEach((c, i) => { if (i === 1) { mark(c[0], c[1] + 0.3); house(c[0] + (s0 ? 1 : -1) * 2, c[1] - 1.8); prop('log', c[0] - 2.4, c[1] + 1.4); } else [0, 3, -3, 5, -5].some(d => house(c[0] + d + (i ? 0 : (s0 ? -1 : 1) * 3), c[1] + 0.2)); yard.push(pick(['stump', 'log', 'haystack', 'shroom_blue'])); }); wild = 0.55; edge = 0.95; }
  else if (kind === 'walled') { // 성벽 안, 가운데를 도는 길. 문은 남쪽과 옆
    const m = 2; for (let y = m; y < h - m; y++) for (let x = m; x < w - m; x++) if (y < m + 2 || y > h - m - 3 || x < m + 1 || x > w - m - 2) G[y][x] = 'C'; const s0 = R() < 0.5, gx = Math.round(w * (s0 ? 0.3 : 0.7)), gy = Math.round(h * rr(0.45, 0.58)), cut = (x, y, a, b) => { rect(x, y, a, b, 't'); for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) if (inn(i, j)) keep[j][i] = 1; }; cut(gx - 1, h - 5, 3, 5); const es = s0 ? 'east' : 'west'; cut(s0 ? w - 4 : 0, gy - 1, 4, 3); const a = gate('south', gx), b = gate(es, gy), solo = R() < 0.5, x0 = solo ? 11.5 : s0 ? 11.5 : 5.5, x1 = w - (solo ? 11.5 : s0 ? 5.5 : 11.5), y0 = 13, y1 = h - (R() < 0.5 ? 11 : 7); path([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], 1, 't', 0.15); path([a, [gx, y1]], 1, 't', 0.1); path([b, [s0 ? x1 : x0, gy]], 1, 't', 0.1);
    for (let y = y0 + 3; y < y1 - 1; y++) for (let x = Math.ceil(x0 + 3); x < x1 - 2; x++) if ((y === y0 + 3 || y === (y1 - 2 | 0) || x === Math.ceil(x0 + 3) || x === Math.ceil(x1 - 3)) && Math.abs(x - (x0 + x1) / 2) > 1.6) G[y][x] = 'J'; const mx = (x0 + x1) / 2; path([[mx, y1], [mx, (y0 + y1) / 2 + 2]], 1, 't', 0.1); mark(mx, (y0 + y1) / 2 + 1); if (!solo) house(mx + (s0 ? 5.4 : -5.4), y1 - 3.6); for (let x = 4, i = 0; x < w - 5 && i < 9; i++) { const id = nextId(), H2 = half(id), q = house(x + H2, y0 - 2, id); x = q ? q[0] + H2 + 0.9 : x + 1.5; } for (const y of [h * 0.52, h * 0.74]) for (const x of [7.1, w - 7.1]) house(x, y); house(s0 ? w * 0.56 : w * 0.44, h - 5.2); for (const x of [gx - 2.4, gx + 2.6]) prop('torch', x, h - 3.4, 0.6); yard.push('barrel', 'weapon_rack', 'crate'); wild = 0.05; edge = 0.7; }
  else if (kind === 'island') { // 둥근 섬을 한 바퀴. 배 대는 곳 하나
    const cx0 = w / 2, cy0 = h * 0.47, s0 = R() < 0.5; for (const r of G) r.fill(liq); blob(cx0, cy0, w * 0.43, h * 0.41, shore, 0.14); blob(cx0, cy0, w * 0.36, h * 0.335, T.base, 0.12); const ring = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * 6.283; ring.push([cx0 + Math.cos(a) * w * 0.2, cy0 + 1.5 + Math.sin(a) * h * 0.18]); } path(ring, 1, 'd', 0.3); const px = Math.round(w * (s0 ? 0.36 : 0.64)), py = Math.round(cy0 + h * 0.3); path([[px, cy0 + h * 0.19], [px, py]], 1, 'd', 0.3); rect(px - 1, py, 4, h - py, 'H'); for (let y = py - 2; y < h; y++) for (let i = -1; i < 3; i++) if (inn(px + i, y)) { if (hard(G[y][px + i])) G[y][px + i] = 'H'; keep[y][px + i] = 1; } gates.south = gateOf('south', px + 1, w, h); mark(cx0 + 0.4, cy0 + 3); for (const [x, y] of [[cx0 - w * 0.06, cy0 - h * 0.17], [cx0 + w * 0.15, cy0 - h * 0.12], [cx0 - w * 0.29, cy0 + 1], [cx0 + w * 0.3, cy0 + 3], [cx0 + (s0 ? 1 : -1) * w * 0.14, cy0 + h * 0.33]]) house(x, y); for (let i = 0; i < 9; i++) { const a = R() * 6.28; prop(look === 'snow' ? 'rock_ice' : look === 'volcano' ? 'rock_dark' : pick(['palm1', 'palm2', 'rock_sand']), cx0 + Math.cos(a) * w * 0.39, cy0 + Math.sin(a) * h * 0.37, 2); } yard.push('barrel', 'post', 'log'); wild = 0.06; edge = 0; }
  else { // 무너진 옛 건물 자리에 천막을 쳤다
    const s0 = R() < 0.5, g1 = gate('south', Math.round(w * (s0 ? 0.68 : 0.32))), g2 = gate(s0 ? 'west' : 'east', Math.round(h * rr(0.3, 0.4))), rooms = [[w * 0.1, h * 0.5, 12, 9], [w * 0.5, h * 0.1, 15, 10], [w * 0.56, h * 0.55, 11, 8], [w * 0.1, h * 0.08, 10, 8]].map(r => s0 ? r : [w - r[0] - r[2], r[1], r[2], r[3]]), hub = [w * 0.5, h * 0.5]; rooms.forEach((r, i) => { const [x, y, a, b] = r.map(Math.round); for (let j = 0; j < b; j++) for (let q = 0; q < a; q++) if (hash(x + q, y + j, seed) > 0.14) set(x + q, y + j, 'O'); for (let q = 0; q < a; q++) { if (vnoise(q / 2.6, i * 7, seed + 5) > 0.42) { set(x + q, y, 'D'); set(x + q, y + 1, 'D'); } } for (let j = 2; j < b; j++) for (const q of [0, a - 1]) if (vnoise(j / 2, i * 5 + q, seed + 6) > 0.58) set(x + q, y + j, 'D'); });
    const mid = r => [r[0] + r[2] / 2, r[1] + r[3] / 2 + 1], foot = r => [r[0] + r[2] / 2, r[1] + r[3] + 1]; path([g1, hub, foot(rooms[1])], 1, 'd', 1.6); path([hub, foot(rooms[3]), g2], 1, 'd', 1.6); path([hub, [foot(rooms[0])[0], rooms[0][1] - 1]], 0, 'd', 1); path([hub, foot(rooms[2])], 0, 'd', 1); const m1 = mid(rooms[1]); mark(m1[0], m1[1] - 0.6); house(mid(rooms[2])[0], mid(rooms[2])[1] + 1.4, roofs[0]); const tents = ['tent_red', 'tent_blue', 'tent_straw']; [[-4, 1], [4.4, 1.6], [0.5, 4]].forEach(([x, y], i) => house(mid(rooms[0])[0] + x, mid(rooms[0])[1] + y - 1, tents[(i + seed) % 3])); house(mid(rooms[3])[0], mid(rooms[3])[1] + 0.6, tents[seed % 3]); house(w * 0.5 + (s0 ? 3 : -3), h * 0.66, 'ruined_house'); prop('campfire', mid(rooms[0])[0], mid(rooms[0])[1] + 0.2, 1); for (const r of rooms) for (let i = 0; i < 4; i++) prop(pick(['pillar_broken', 'pillar', 'pot_straw', 'bones']), r[0] + rr(1, r[2] - 1), r[1] + rr(2.6, r[3]), 1.8); yard.push('crate', 'pot_straw', 'barrel'); wild = 0.06; edge = 0.55; }

  /* 집마다 살림 하나, 길가에 등불 */
  for (const d of doors) { const side = R() < 0.5 ? -1 : 1, x = d.at[0] + side * rr(2.4, 3), y = d.at[1] - 0.2; if (!(keep[y | 0] || [])[x | 0] && !boxes.some(b => x > b[0] - 0.4 && x < b[2] + 0.4 && y > b[1] && y < b[3] + 0.4) && inn(x | 0, y | 0) && !hard(get(x, y))) { put(pick(yard), x, y); dots.push([x, y]); } }
  const roadAt = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if ((keep[y + j] || [])[x + i]) return true; return false; }; let lamps = 0; for (let y = 3; y < h - 2; y++) for (let x = 2; x < w - 2; x++) if (lamps < 9 && !keep[y][x] && roadAt(x, y, 1) && hash(x, y, seed + 8) > 0.9 && !hard(G[y][x]) && dots.every(q => Math.hypot(q[0] - x, q[1] - y) > 6) && prop('lamp', x + 0.5, y + 0.8, 1.6)) lamps++;
  for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) { if (hard(G[y][x]) || roadAt(x, y, 1) || 'tHSO='.includes(G[y][x]) || G[y][x] === road0) continue; const e = x < 2 || x > w - 3 || y < 3 || y > h - 2, X = x + 0.5 + (R() - 0.5) * 0.6, Y = y + 0.8 + (R() - 0.5) * 0.3, q = R(), hides = boxes.some(b => X > b[0] - 1.2 && X < b[2] + 1.2 && Y > b[1] - 0.4 && Y < b[3] + 3.6) || doors.some(d => Math.abs(d.at[0] - X) < 2 && Y > d.at[1] - 1 && Y < d.at[1] + 4.5), inY = (kind === 'grove' && G[y][x] !== G[1][1]) || hides; if (!hides && q < (e ? edge : inY ? 0 : wild * (0.5 + vnoise(x / 5, y / 5, seed + 4)) * 2 * (kind === 'grove' ? 0.9 : 1)) && dots.every(d => Math.hypot(d[0] - X, d[1] - Y) > (e || kind === 'grove' ? 1.5 : 2.2))) { put(pick(T.trees), X, Y); dots.push([X, Y]); } else if (q > 0.95 && !near(X, Y, 1.4)) { put(pick(T.small), X, Y); dots.push([X, Y]); } }
  /* 걸어서 닿는지 확인하고, 길을 막은 나무와 소품은 치운다 */
  const C4 = 4, W4 = w * C4, H4 = h * C4, flood = () => { const B = new Uint8Array(W4 * H4); for (let y = 0; y < H4; y++) for (let x = 0; x < W4; x++) { const c = G[y / C4 | 0][x / C4 | 0]; if (hard(c)) B[y * W4 + x] = 1; } for (const ob of O) { const s = OBJ[ob[0]].solid; if (!s) continue; const x0 = (ob[1] * 16 - s[0] / 2 - 5) / 4, x1 = (ob[1] * 16 + s[0] / 2 + 5) / 4, y0 = (ob[2] * 16 - s[1]) / 4, y1 = (ob[2] * 16 + 4) / 4; for (let y = Math.max(0, Math.floor(y0)); y < Math.min(H4, y1); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W4, x1); x++) B[y * W4 + x] = 1; } const g0 = Object.values(gates)[0].at, q = [(g0[1] * C4 | 0) * W4 + (g0[0] * C4 | 0)], S = new Uint8Array(W4 * H4); S[q[0]] = 1; while (q.length) { const c = q.pop(), x = c % W4; for (const n of [c + 1, c - 1, c + W4, c - W4]) if (n >= 0 && n < W4 * H4 && Math.abs(n % W4 - x) < 2 && !S[n] && !B[n]) { S[n] = 1; q.push(n); } } return (x, y) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (S[((y * C4 | 0) + j) * W4 + (x * C4 | 0) + i]) return true; return false; }; };
  let see = flood(); const lost = () => [...doors.map(d => d.at), ...Object.values(gates).map(g => g.at)].filter(a => !see(...a)); for (let n = 0; n < 4; n++) { const L = lost(); if (!L.length) break; for (const a of L) for (let i = O.length - 1; i >= 0; i--) if (!boxes.some(b => Math.abs((b[0] + b[2]) / 2 - O[i][1]) < 0.02 && Math.abs(b[3] - O[i][2]) < 0.02) && Math.hypot(O[i][1] - a[0], O[i][2] - a[1]) < 3 + n * 2) O.splice(i, 1); see = flood(); }
  for (let i = doors.length - 1; i >= 0; i--) if (!see(...doors[i].at)) doors.splice(i, 1);
  const spots = []; for (let n = 0; n < 1500 && spots.length < 18; n++) { const x = rr(2, w - 2), y = rr(3, h - 2); if (!see(x, y) || spots.some(s => Math.hypot(s[0] - x, s[1] - y) < 3) || O.some(q => OBJ[q[0]].solid && Math.abs(q[1] - x) < OBJ[q[0]].solid[0] / 32 + 1 && y > q[2] - OBJ[q[0]].solid[1] / 16 - 0.8 && y < q[2] + 1.2)) continue; let all = true; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (hard(get(x + i, y + j))) all = false; if (all) spots.push([+x.toFixed(1), +y.toFixed(1)]); }
  /* 좌우를 뒤집어 같은 뼈대도 달라 보이게 한다 */
  if (o.flip === undefined ? R() < 0.5 : o.flip) { G.forEach(r => r.reverse()); const fx = a => { a[0] = +(w - a[0]).toFixed(2); }; for (const q of O) q[1] = +(w - q[1]).toFixed(2); spots.forEach(fx); doors.forEach(d => fx(d.at)); if (landmark) fx(landmark.at); for (const g of Object.values(gates)) { g.rect = [+(w - g.rect[0] - g.rect[2]).toFixed(2), ...g.rect.slice(1)]; fx(g.at); g.face = { left: 'right', right: 'left' }[g.face] || g.face; } const e = gates.east, v = gates.west; delete gates.east; delete gates.west; if (e) gates.west = e; if (v) gates.east = v; }
  const g = Object.values(gates).filter(Boolean), ord = gates.south || g[0], out = g.find(q => q !== ord) || ord;
  return { size: [w, h], base: T.base, grid: G.map(r => r.join('')), objects: O, light: 'outdoor', weather: T.weather, music: K0.music, entry: ord.at.slice(), exit: out.at.slice(), spots, doors, landmark, gates, theme: o.look || 'meadow', town: kind };
}
/* ───────── 길 맵 자동 생성 ─────────
   K.autoRoad('meadow', 가로, 세로, 모양 번호, { from: 'north', to: 'south', stops: ['bridge', 'camp', 'cart'] })
   마을과 던전 사이를 잇는 짧은 길. 화면 두 개쯤 되는 길이에, 지나가다 멈출 만한 곳이 두세 군데 있다.
   돌려주는 것: autoMap과 같은 것 + stops [{ id, at }](들어온 쪽부터 차례로. at은 그 앞의 설 자리), sign(들머리의 팻말 자리), nook(샛길 끝). spots도 들어온 쪽부터 차례로 */
const STOP = {
  bridge: { name: 'River crossing' },
  camp: { name: 'Camp', size: [3.2, 2.6], ground: 'alt', o: [['tent_straw', -1.1, -0.6], ['campfire', 1.5, 0.5], ['log', 1.5, 2], ['crate', -2.6, 0.4]], at: [0, 1.5] },
  cart: { name: 'Broken cart', size: [2.8, 1.9], o: [['cart', 0, 0], ['crate_grain', 1.9, 0.5], ['barrel', -1.9, 0.2], ['crate_apple', -1.2, 1.4]], at: [0.5, 1.5] },
  shrine: { name: 'Roadside shrine', size: [2.6, 2.2], ground: 't', o: [['statue', 0, 0], ['lamp', -1.8, 0.5], ['lamp', 1.8, 0.5], ['flowers', -1, 0.9], ['flowers', 1, 0.9]], at: [0, 1.7] },
  ruins: { name: 'Old ruins', size: [3.2, 2.6], ground: 'O', o: [['pillar', -2.2, -1], ['pillar_broken', 0, -1.3], ['pillar', 2.2, -1], ['pillar_broken', -2.4, 1.5], ['rock2', 2.3, 1.4]], at: [0, 0.9] },
  farm: { name: 'Small field', size: [3.6, 2.6], ground: 'f', o: [['haystack', 2.4, -0.9], ...[-2.6, -1.5, -0.4, 0.7].flatMap(x => [['crop1', x, -0.8], ['crop3', x, 0.5]]), ['barrel', 3, 0.6]], at: [0, 1.8] },
  market: { name: 'Roadside stall', size: [3, 2], o: [['stall_red', 0, 0], ['crate_apple', 2.2, 0.3], ['barrel', -2.2, 0.2]], at: [0, 1.5] },
  graves: { name: 'Roadside graves', size: [2.8, 2.2], o: [['grave1', -1.6, 0], ['grave2', 0, -0.4], ['grave1', 1.6, 0.1], ['flowers', 0, 0.5], ['flowers', -1.6, 0.8]], at: [0, 1.6] },
  mill: { name: 'Lone windmill', size: [3, 2.6], o: [['windmill', 0, 0], ['haystack', 2.4, 1], ['crate_grain', -2, 0.8]], at: [0, 1.5] },
  watch: { name: 'Watchtower', size: [2.8, 2.4], o: [['tower', 0, 0], ['flag_red', 2, 0.5], ['campfire', -2.1, 1]], at: [0, 1.5] }
};
const ROADSIDE = { meadow: ['cart', 'farm', 'mill', 'shrine', 'market', 'camp'], forest: ['camp', 'shrine', 'ruins', 'cart', 'graves'], autumn: ['farm', 'cart', 'graves', 'mill', 'camp'], snow: ['watch', 'camp', 'graves', 'cart', 'shrine'], desert: ['ruins', 'camp', 'market', 'cart', 'shrine'], swamp: ['graves', 'ruins', 'cart', 'watch'], volcano: ['watch', 'ruins', 'graves', 'cart'], magic: ['shrine', 'ruins', 'camp', 'market'] };
function autoRoad(theme = 'meadow', w, h, seed = 1, o = {}) {
  const T = THEME[theme]; if (!T || T.kind) throw new Error(`autoRoad: '${theme}' is not an outdoor theme. Use ${Object.keys(ROADSIDE).join(', ')}`);
  const from = o.from || 'south', to = o.to || { south: 'north', north: 'south', west: 'east', east: 'west' }[from]; for (const s of [from, to]) if (!SIDES.includes(s)) throw new Error(`autoRoad: '${s}' is not a side. Use ${SIDES.join(', ')}`); if (from === to) throw new Error('autoRoad: a road goes somewhere, so from and to must be different sides');
  for (const s of o.stops || []) if (!STOP[s]) throw new Error(`autoRoad: no stop '${s}'. Use ${Object.keys(STOP).join(', ')}`);
  const V = s => s === 'south' || s === 'north', size = V(from) && V(to) ? [24, 46] : !V(from) && !V(to) ? [46, 26] : [36, 38]; w = Math.max(w || size[0], size[0] - 2); h = Math.max(h || size[1], size[1] - 2);
  let k = 0; const R = () => hash(k++, seed, 2311), pick = a => a[R() * a.length | 0], rr = (a, b) => a + R() * (b - a), G = Array.from({ length: h }, () => Array(w).fill(T.base)), O = [], dots = [], boxes = [], get = (x, y) => (G[y | 0] || [])[x | 0], set = (x, y, c) => { if (get(x, y) !== undefined) G[y | 0][x | 0] = c; };
  const pool = ROADSIDE[theme].slice(), want = o.stops ? o.stops.slice() : []; if (!o.stops) { if (R() < 0.55) want.push('bridge'); while (want.length < 3) want.push(pool.splice(R() * pool.length | 0, 1)[0]); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (vnoise(x / 6, y / 6, seed) > 0.68) G[y][x] = T.alt;
  /* 길: 문에서 문까지 크게 두 번 흔들린다. 강을 건너는 곳은 곧게 지난다 */
  const end = s => { const c = V(s) ? w * rr(0.38, 0.62) | 0 : h * rr(0.4, 0.62) | 0; return s === 'south' ? [c, h - 1] : s === 'north' ? [c, 0] : s === 'west' ? [0, c] : [w - 1, c]; }, A = end(from), B = end(to), inC = (x, y) => [clampf((x - 5) / (w - 11)) * (w - 11) + 5, clampf((y - 5) / (h - 11)) * (h - 11) + 5], river = want.includes('bridge'), up = V(from) && V(to) || V(from) !== V(to), sway = (R() < 0.5 ? 1 : -1);
  let P, cross = null; if (V(from) === V(to)) { const v = V(from), at = (t, s) => inC(...(v ? [w / 2 + s * w, A[1] + (B[1] - A[1]) * t] : [A[0] + (B[0] - A[0]) * t, h / 2 + s * h])), m = at(0.5, 0), d = v ? [0, Math.sign(B[1] - A[1]) * 3] : [Math.sign(B[0] - A[0]) * 3, 0]; if (river) { cross = m.map(Math.round); P = [A, at(0.2, 0.17 * sway), at(0.35, 0.04 * sway), [cross[0] - d[0], cross[1] - d[1]], [cross[0] + d[0], cross[1] + d[1]], at(0.65, -0.04 * sway), at(0.8, -0.17 * sway), B]; } else P = [A, at(0.24, 0.19 * sway), at(0.5, -0.04 * sway), at(0.74, -0.19 * sway), B]; }
  else { const a = V(from) ? A : B, b = V(from) ? B : A, s = a[1] ? -1 : 1, e = b[0] ? 1 : -1; b[1] = Math.round(s > 0 ? h * 0.68 : h * 0.34); a[0] = Math.round(e > 0 ? w * 0.34 : w * 0.64); cross = river ? [a[0], Math.round(a[1] + s * 10)] : null; P = [a, ...(river ? [[a[0], a[1] + s * 7], [a[0], a[1] + s * 13]] : [[a[0] - e * 3, a[1] + s * 9]]), [a[0] + e * 2, b[1] - s * 5], [(a[0] + b[0]) / 2 + e * 2, b[1] + s * 2], b]; if (!V(from)) P.reverse(); }
  const road = []; for (let i = 0; i + 1 < P.length; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)], n = Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 3); for (let s = 0; s < n; s++) { const t = s / n, f = q => 0.5 * (2 * p1[q] + (p2[q] - p0[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t * t + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * t * t * t); road.push([f(0) + 0.5, f(1) + 0.5]); } } road.push([B[0] + 0.5, B[1] + 0.5]);
  const stamp = (x, y, r, c) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) <= r + 0.3) set(x + i, y + j, c); }, onRoad = (x, y) => { let m = 99, at = 0; road.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < m) { m = d; at = i; } }); return [m, at]; };
  for (const p of road) stamp(p[0], p[1], 1, T.path);
  const wet = (x, y, m = 0) => cross && (up ? Math.abs(y - cross[1] - 0.5 - Math.sin(x / 4 + seed) * 1.1 * Math.min(1, Math.abs(x - cross[0]) / 5)) < 2 + m : Math.abs(x - cross[0] - 0.5 - Math.sin(y / 4 + seed) * 1.1 * Math.min(1, Math.abs(y - cross[1]) / 5)) < 2 + m);
  if (cross) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (wet(x + 0.5, y + 0.5)) G[y][x] = T.liq; for (let a = -3; a <= 3; a++) for (let b = -1; b <= 1; b++) set(cross[0] + (up ? b : a), cross[1] + (up ? a : b), up ? 'H' : '='); }
  /* 멈출 곳: 길을 따라 고르게, 좌우를 번갈아. 자리가 좁으면 앞뒤로 조금씩 옮겨 본다 */
  const stops = [], spur = (x, y) => { const q = road[onRoad(x, y)[1]], n = Math.ceil(Math.hypot(q[0] - x, q[1] - y) * 2); for (let s = 0; s <= n; s++) { const X = x + (q[0] - x) * s / n, Y = y + (q[1] - y) * s / n; if (get(X, Y) !== T.path) set(X, Y, T.path); if (get(X + 1, Y) !== T.path && get(X + 1, Y) !== undefined) set(X + 1, Y, T.path); } };
  const room = (x, y, a, b) => x - a > 1.4 && x + a < w - 1.4 && y - b > 2.6 && y + b < h - 2 && boxes.every(q => Math.abs(q[0] - x) > q[2] + a + 0.8 || Math.abs(q[1] - y) > q[3] + b + 1.2) && !road.some(p => Math.abs(p[0] - x) < a + 1.3 && Math.abs(p[1] - y) < b + 1.3) && ![[-a, -b], [a, -b], [-a, b], [a, b], [0, 0], [0, -b], [0, b]].some(q => wet(x + q[0], y + q[1], 1));
  const place = (t0, sd, a, b, far = 0) => { let best = null, bs = 1e9; for (let i = 4; i < road.length - 4; i++) { const t = i / road.length; if (Math.abs(t - t0) > 0.3) continue; const [x, y] = road[i], [X, Y] = road[i + 3], L = Math.hypot(X - x, Y - y) || 1, nx = -(Y - y) / L, ny = (X - x) / L; for (const s of [sd, -sd]) for (let d = 2.4; d < 11; d += 0.6) { const cx0 = x + nx * d * s, cy0 = y + ny * d * s, c = Math.abs(t - t0) * 40 + (s === sd ? 0 : 3) + Math.abs(d - far) * (far ? 0.9 : 0.5); if (c < bs && room(cx0, cy0, a, b)) { best = [cx0, cy0]; bs = c; } } } return best; };
  const list = want.filter(s => s !== 'bridge'), slots = list.map((_, i) => list.length === 1 ? 0.3 : 0.24 + i * 0.54 / (list.length - 1)); if (cross) { stops.push({ id: 'bridge', at: road[Math.max(0, onRoad(cross[0] + 0.5, cross[1] + 0.5)[1] - 15)].map(v => +v.toFixed(1)) }); }
  list.forEach((id, i) => { const S = STOP[id], q = place(slots[i], i % 2 ? -sway : sway, ...S.size); if (!q) return; const [x, y] = q; boxes.push([x, y, ...S.size]); for (let j = -S.size[1]; j <= S.size[1]; j += 0.5) for (let n = -S.size[0]; n <= S.size[0]; n += 0.5) if (Math.hypot(n / S.size[0], j / S.size[1]) < 1.12 + (vnoise((x + n) / 2, (y + j) / 2, seed) - 0.5) * 0.3) set(x + n, y + j, S.ground === 'alt' ? T.path : S.ground || T.base); const at = [+(x + S.at[0]).toFixed(1), +(y + S.at[1]).toFixed(1)]; spur(...at); for (const [n, a, b] of S.o) O.push([n, +(x + a).toFixed(2), +(y + b).toFixed(2)]); stops.push({ id, at }); });
  let nook = null; for (const t of [0.55, 0.4, 0.7]) if (!nook && (nook = place(t, sway, 1.5, 1.5, 7))) { nook = nook.map(v => +v.toFixed(1)); boxes.push([...nook, 1.8, 1.8]); stamp(nook[0], nook[1], 1, T.path); spur(...nook); }
  if (cross) for (let a = -3; a <= 3; a++) for (let b = -1; b <= 1; b++) set(cross[0] + (up ? b : a), cross[1] + (up ? a : b), up ? 'H' : '=');
  const gates = { [from]: gateOf(from, (V(from) ? A[0] : A[1]) + 0.5, w, h), [to]: gateOf(to, (V(to) ? B[0] : B[1]) + 0.5, w, h) }, entry = gates[from].at.slice(), exit = gates[to].at.slice(), si = Math.min(road.length - 1, 15); let sign = null; for (const i of [si, si + 3, si + 6, si - 3, si + 9]) for (const d of [2.1, -2.1]) { if (sign) break; const [x, y] = road[i], [X, Y] = road[i + 3], L = Math.hypot(X - x, Y - y) || 1, q = [x - (Y - y) / L * d, y + (X - x) / L * d]; if (onRoad(...q)[0] > 1.7 && get(...q) !== T.path && q[0] > 1.5 && q[0] < w - 1.5 && boxes.every(b => Math.abs(b[0] - q[0]) > b[2] + 0.5 || Math.abs(b[1] - q[1]) > b[3] + 0.5)) { sign = q.map(v => +v.toFixed(1)); dots.push([...sign, 1.6]); } } if (!sign) { sign = road[si].map(v => +v.toFixed(1)); }
  /* 나무: 가장자리는 숲처럼 빽빽하고 길가는 트여 있다 */
  const soft = (x, y) => { const c = byChar(get(x, y)); return c && !c.liquid && !c.wall; }, clear = (x, y, d) => dots.every(q => Math.hypot(q[0] - x, q[1] - y) >= Math.max(d, q[2])) && boxes.every(b => Math.abs(b[0] - x) > b[2] + 0.9 || (y > b[1] ? y - b[1] > b[3] + (d > 1.45 ? 2.6 : 1.1) : b[1] - y > b[3] + 1.1)), dry = (x, y) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => get(x + i, y + j) === undefined || soft(x + i, y + j)) && ![[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0, -2]].some(([i, j]) => get(x + i, y + j) === T.path || 'H='.includes(get(x + i, y + j) || ' '));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x + 0.5 + (R() - 0.5) * 0.7, Y = y + 0.8 + (R() - 0.5) * 0.4, q = R(), e = Math.min(x, w - 1 - x, y, h - 1 - y), d = e < 2 ? 0.8 : e < 4 ? T.dens * 1.8 : T.dens * (0.4 + vnoise(x / 5, y / 5, seed + 4)) * 0.8; if (!dry(X, Y)) continue; if (q < d && clear(X, Y, e < 2 ? 1.5 : 2.1)) { O.push([pick(T.trees), +X.toFixed(2), +Y.toFixed(2)]); dots.push([X, Y, 1.5]); } else if (q > 0.93 && clear(X, Y, 1.4)) { O.push([pick(T.small), +X.toFixed(2), +Y.toFixed(2)]); dots.push([X, Y, 1.1]); } }
  const spots = []; for (let n = 0; n < 1200 && spots.length < 14; n++) { const x = rr(2.5, w - 2.5), y = rr(3.5, h - 2.5); if (spots.some(s => Math.hypot(s[0] - x, s[1] - y) < 3.2) || !clear(x, y, 1.8) || Math.hypot(entry[0] - x, entry[1] - y) < 6 || Math.hypot(exit[0] - x, exit[1] - y) < 4) continue; let good = true; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (!soft(x + i, y + j)) good = false; if (good && onRoad(x, y)[0] < 9) spots.push([+x.toFixed(1), +y.toFixed(1)]); }
  const along = p => onRoad(...p)[1]; spots.sort((a, b) => along(a) - along(b)); stops.sort((a, b) => along(a.at) - along(b.at));
  return { size: [w, h], base: T.base, grid: G.map(r => r.join('')), objects: O, light: 'outdoor', weather: T.weather, music: 'field', entry, exit, spots, gates, stops, sign, nook, theme, road: true };
}
/* ───────── 현대 ─────────
   바닥, 물건, 건물, 그리고 K.autoMap('room' | 'street', 가로, 세로, 번호, { era: 'now' | 'past', hour: 'night' })
   부탁받은 이야기에 현대 장면이 있을 때만 쓴다. 밤에 가장 예쁘다: 모니터, 간판, 자판기, 가로등, 젖은 길에 비친 불빛 */
RAMP.conc = ['#3a3c58', '#565a76', '#757b92', '#979dac', '#babfc6', '#dde0de', '#f4f4ec'].map(hexRGB); RAMP.asph = ['#20223c', '#2c2f4a', '#383c58', '#454a66', '#555b76', '#6c738c'].map(hexRGB); RAMP.oak = ['#6a4a48', '#9a7058', '#c0936c', '#d9b185', '#ecca9e', '#f8e2bd'].map(hexRGB); RAMP.wallp = ['#6a6c88', '#9b9fb2', '#c3c6ce', '#dcddda', '#eeece2', '#fbf8ec'].map(hexRGB); RAMP.night = ['#141836', '#1b2145', '#232c56', '#2f3c6c', '#4a5f94', '#86a6d0'].map(hexRGB); RAMP.neon = ['#5a2050', '#a8347c', '#e8569c', '#ff8cc0', '#ffc2de', '#ffffff'].map(hexRGB); RAMP.mint = ['#174a52', '#22807c', '#36b49c', '#74dcb8', '#b8f4d6', '#ffffff'].map(hexRGB); RAMP.screen = ['#22386e', '#3568ac', '#5aa0dc', '#8ccdf2', '#c8ecfb', '#ffffff'].map(hexRGB);
{
  const asph = (x, y) => { const q = hash(x, y, 301), n = vnoise(x / 18, y / 12, 302); return RAMP.asph[q > 0.95 ? 4 : q < 0.05 ? 1 : n > 0.66 ? 3 : 2]; }, worn = (x, y, s) => hash(x >> 1, y >> 1, s) > 0.965;
  ter('R', 'asphalt', 'Modern', 'Asphalt', asph, { pr: 3, soft: true });
  /* 건물 뒤로 보이는 먼 도시. 걸어 들어갈 수 없다 */
  ter('$', 'skyline', 'Modern', 'Distant city', (x, y) => { const layer = (w, base, amp, s) => { const i = Math.floor(x / w), h = base + hash(i, s, 341) * amp; return y > h ? [i, x - i * w, y - h] : null; }, a = layer(34, 62, 62, 2), b = layer(26, 34, 58, 1); if (a) { const [i, u, v] = a, on = u > 3 && u < 31 && u % 6 > 2 && v > 5 && v % 8 > 4; return on && hash(i * 9 + (u / 6 | 0), v >> 3, 342) > 0.52 ? RAMP.straw[hash(i, v >> 3, 343) > 0.3 ? 4 : 5] : RAMP.night[on ? 1 : u < 2 ? 3 : 2]; } if (b) { const [i, u, v] = b, on = u > 2 && u < 24 && u % 5 > 2 && v > 4 && v % 6 > 3; return on && hash(i * 7 + (u / 5 | 0), v / 6 | 0, 344) > 0.7 ? RAMP.straw[3] : RAMP.night[u < 1 ? 4 : 3]; } if (hash(x, y, 345) > 0.9975) return RAMP.screen[5]; const t = y / 90 + (E2(x, y, 346) - 0.5) * 0.12; return t < 0.35 ? [62, 74, 128] : t < 0.7 ? [84, 92, 148] : [122, 112, 160]; }, { pr: 2, solid: true });
  ter('F', 'road_line', 'Modern', 'Road with a center line', (x, y) => { const v = y % 16; return (v === 7 || v === 8) && x % 24 < 15 && !worn(x, y, 303) ? RAMP.straw[v === 7 ? 4 : 3] : asph(x, y); }, { pr: 3, soft: true });
  ter('E', 'crosswalk', 'Modern', 'Crosswalk', (x, y) => x % 12 < 7 && !worn(x, y, 304) ? RAMP.conc[x % 12 === 0 ? 6 : 5] : asph(x, y), { pr: 3 });
  ter('K', 'sidewalk', 'Modern', 'Sidewalk', slabs(RAMP.conc, 12, 8, 305, { base: 4 }), { pr: 5 });
  ter('Z', 'curb', 'Modern', 'Curb', (x, y) => { const v = y % 16; return v < 9 ? slabs(RAMP.conc, 12, 8, 305, { base: 4 })(x, y) : RAMP.conc[v === 9 ? 6 : v < 12 ? (x % 20 === 0 ? 2 : 5) : x % 20 === 0 ? 1 : 2]; }, { pr: 5 });
  ter('T', 'tactile', 'Modern', 'Yellow paving', (x, y) => { const u = x % 16, v = y % 16; return u === 15 || v === 15 ? RAMP.straw[2] : u % 4 === 1 && v % 4 === 1 ? RAMP.straw[5] : RAMP.straw[u % 4 === 2 && v % 4 === 2 ? 2 : 4]; }, { pr: 5 });
  ter('U', 'concrete', 'Modern', 'Concrete', (x, y) => { const q = hash(x, y, 306), n = vnoise(x / 22, y / 16, 307); return RAMP.conc[q > 0.97 ? 1 : n > 0.68 ? 3 : 2]; }, { pr: 4 });
  ter('j', 'laminate', 'Modern', 'Light wood floor', planks(RAMP.oak, 308), { pr: 5 });
  ter('h', 'store_tile', 'Modern', 'Store tiles', (x, y) => { const u = x % 16, v = y % 16; return RAMP.wallp[u === 0 || v === 0 ? 2 : (u + v) % 16 === 9 ? 5 : 4]; }, { pr: 5 });
  ter('@', 'puddle', 'Modern', 'Puddle', null, { soft: true, pr: 1, liquid: 1, ramp: 'night', shallow: true, bank: 'asphalt', edge: 'asphalt' });
  wal('Q', 'wall_paper', 'Papered wall', (x, d) => d < 3 ? RAMP.wallp[1] : d < 5 ? RAMP.wallp[5] : RAMP.wallp[x % 12 === 0 ? 3 : 4], (x, y) => RAMP.night[1]);
}
{
  const B0 = '#1f2140', LINE = hexRGB(B0), m2 = (id, name, w, h, fn, o = {}) => obj(id, 'Modern', name, () => { const p = new Px(w, h), g = new Px(w, h), lg = (x, y, a, b, c) => { p.rect(x, y, a, b, c); g.rect(x, y, a, b, c); }; fn(p, g, lg); p.outline(LINE); return { c: p.canvas(), g: g.canvas() }; }, o);
  const box = (p, x, y, w, h, R, t = 3) => { p.rect(x, y, w, h, R[t]); p.rect(x, y, w, 1, R[Math.min(R.length - 1, t + 2)]); p.rect(x, y, 1, h, R[Math.min(R.length - 1, t + 1)]); p.rect(x + w - 2, y, 2, h, R[t - 1]); p.rect(x, y + h - 1, w, 1, R[t - 2] || R[0]); };
  const W0 = RAMP.conc, OK = RAMP.oak, SC = RAMP.screen, DIGIT = { 2: ['aaa', '..a', 'aaa', 'a..', 'aaa'], 4: ['a.a', 'a.a', 'aaa', '..a', '..a'], M: ['a...a', 'aa.aa', 'a.a.a', 'a...a', 'a...a'], A: ['.a.', 'a.a', 'aaa', 'a.a', 'a.a'], R: ['aa.', 'a.a', 'aa.', 'a.a', 'a.a'], T: ['aaa', '.a.', '.a.', '.a.', '.a.'], P: ['aaa', 'a.a', 'aaa', 'a..', 'a..'], C: ['aaa', 'a..', 'a..', 'a..', 'aaa'], H: ['a.a', 'a.a', 'aaa', 'a.a', 'a.a'], O: ['aaa', 'a.a', 'a.a', 'a.a', 'aaa'], E: ['aaa', 'a..', 'aa.', 'a..', 'aaa'], N: ['a..a', 'aa.a', 'a.aa', 'a..a', 'a..a'], L: ['a..', 'a..', 'a..', 'a..', 'aaa'], ' ': ['.', '.', '.', '.', '.'] };
  const word = (p, g, x, y, s, c) => { for (const ch of s) { const r = DIGIT[ch]; p.art(x, y, r, { a: c }); if (g) g.art(x, y, r, { a: c }); x += r[0].length + 1; } };

  /* 방 안 */
  for (const [r, n] of [['blue', 'Blue'], ['pink', 'Pink']]) m2('bed_low_' + r, n + ' low bed', 32, 46, p => { const R = RAMP[r]; p.rect(2, 2, 28, 7, OK[3]); p.rect(2, 2, 28, 1, OK[5]); p.rect(2, 8, 28, 1, OK[1]); p.rect(3, 9, 26, 31, RAMP.wallp[5]); p.rect(7, 11, 18, 8, RAMP.wallp[4]); p.rect(7, 11, 18, 1, RAMP.wallp[5]); p.rect(7, 18, 18, 1, RAMP.wallp[2]); p.rect(3, 21, 26, 19, R[3]); p.rect(3, 21, 26, 4, R[4]); p.rect(3, 24, 26, 1, R[2]); for (let i = 0; i < 5; i++) { p.rect(5 + i * 5, 27, 1, 12, R[2]); p.rect(6 + i * 5, 27, 1, 12, R[4]); } p.rect(26, 25, 3, 15, R[2]); p.rect(2, 40, 28, 3, OK[2]); p.rect(2, 40, 28, 1, OK[4]); }, { solid: [28, 34], sh: 0 });
  m2('desk_pc', 'Computer desk', 54, 46, (p, g, lg) => { box(p, 2, 21, 50, 6, OK, 4); p.rect(2, 27, 50, 2, OK[1]); p.rect(3, 29, 3, 15, OK[3]); p.rect(48, 29, 3, 15, OK[2]); box(p, 36, 29, 12, 14, W0, 4); p.rect(38, 33, 8, 1, W0[2]); p.rect(38, 38, 8, 1, W0[2]); p.rect(12, 3, 28, 17, LINE); lg(14, 5, 24, 12, SC[2]); for (const [x, y, w, c] of [[15, 6, 9, 4], [15, 9, 14, 3], [15, 11, 7, 3], [26, 6, 11, 5], [26, 13, 11, 4], [15, 14, 9, 4]]) lg(x, y, w, 1, SC[c]); p.rect(24, 20, 5, 2, W0[2]); p.rect(15, 23, 18, 3, W0[5]); for (let i = 0; i < 8; i++) p.rect(16 + i * 2, 24, 1, 1, W0[2]); p.rect(36, 23, 3, 3, W0[6]); p.rect(44, 16, 4, 6, RAMP.red[4]); p.rect(44, 16, 1, 6, RAMP.red[5] || RAMP.red[4]); lg(6, 14, 2, 1, RAMP.mint[3]); p.rect(4, 12, 6, 10, W0[1]); lg(5, 14, 2, 2, RAMP.mint[3]); }, { solid: [50, 18], sh: 0, light: { y: 32, r: 70, k: 0.95, hue: 'cool' } });
  m2('desk_old', 'Desk with an old computer', 54, 50, (p, g, lg) => { const C = RAMP.plas; box(p, 2, 25, 50, 6, RAMP.wood, 4); p.rect(2, 31, 50, 2, RAMP.wood[1]); p.rect(3, 33, 3, 15, RAMP.wood[3]); p.rect(48, 33, 3, 15, RAMP.wood[2]); box(p, 34, 33, 14, 14, RAMP.wood, 3); p.rect(39, 37, 4, 1, RAMP.straw[4]); p.rect(39, 43, 4, 1, RAMP.straw[4]); box(p, 11, 2, 26, 21, C, 3); p.rect(13, 4, 20, 15, LINE); lg(15, 6, 16, 11, SC[1]); lg(16, 8, 8, 1, RAMP.mint[4]); lg(16, 10, 12, 1, RAMP.mint[3]); lg(16, 12, 5, 1, RAMP.mint[3]); box(p, 8, 22, 32, 5, C, 2); p.rect(28, 24, 8, 1, C[0]); box(p, 41, 10, 7, 14, C, 3); p.rect(42, 13, 5, 1, C[0]); p.rect(12, 27, 20, 3, C[4]); }, { solid: [50, 18], sh: 0, light: { y: 36, r: 62, k: 0.8, hue: 'teal' } });
  m2('chair_office', 'Desk chair', 22, 30, p => { p.rect(4, 2, 14, 12, W0[2]); p.rect(4, 2, 14, 2, W0[4]); p.rect(6, 5, 10, 7, W0[1]); p.rect(3, 15, 16, 5, W0[3]); p.rect(3, 15, 16, 1, W0[5]); p.rect(3, 19, 16, 1, W0[1]); p.rect(10, 20, 2, 4, W0[1]); p.rect(4, 24, 14, 2, W0[1]); for (const x of [3, 10, 17]) p.rect(x, 26, 2, 2, W0[0]); }, { solid: [14, 7], sh: 0 });
  m2('fridge', 'Fridge', 26, 50, p => { box(p, 2, 2, 22, 46, W0, 5); p.rect(2, 18, 22, 1, W0[2]); p.rect(2, 19, 22, 1, W0[6]); p.rect(4, 8, 2, 8, W0[2]); p.rect(4, 22, 2, 12, W0[2]); p.rect(11, 6, 5, 4, RAMP.straw[5]); p.rect(16, 11, 4, 3, RAMP.pink[4]); p.rect(12, 24, 7, 8, RAMP.wallp[5]); for (let i = 0; i < 3; i++) p.rect(13, 26 + i * 2, 5, 1, W0[3]); p.rect(3, 45, 20, 2, W0[1]); }, { solid: [22, 12], sh: 0, tall: 1 });
  m2('sink', 'Kitchen sink', 50, 48, (p, g, lg) => { box(p, 2, 2, 46, 12, RAMP.wallp, 4); p.rect(24, 3, 1, 10, RAMP.wallp[2]); p.rect(20, 10, 2, 2, W0[2]); p.rect(27, 10, 2, 2, W0[2]); lg(8, 14, 34, 1, RAMP.straw[5]); box(p, 2, 24, 46, 6, W0, 5); p.rect(6, 25, 18, 4, W0[2]); p.rect(6, 25, 18, 1, W0[1]); p.rect(14, 18, 2, 7, W0[4]); p.rect(14, 18, 6, 2, W0[5]); p.rect(30, 22, 12, 6, RAMP.iron[3]); p.rect(30, 22, 12, 1, RAMP.iron[5]); p.rect(41, 23, 5, 2, RAMP.iron[1]); box(p, 2, 30, 46, 16, RAMP.wallp, 3); for (const x of [17, 33]) p.rect(x, 31, 1, 14, RAMP.wallp[1]); for (const x of [13, 20, 36]) p.rect(x, 33, 1, 4, W0[2]); }, { solid: [46, 14], sh: 0, light: { y: 30, r: 44, k: 0.55 } });
  m2('washer', 'Washing machine', 28, 36, (p, g, lg) => { box(p, 2, 3, 24, 31, W0, 5); p.rect(3, 4, 22, 5, W0[3]); p.rect(5, 5, 8, 3, W0[1]); lg(20, 6, 2, 1, RAMP.mint[3]); for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const d = Math.hypot(x, y); if (d < 8.3) p.set(14 + x, 20 + y, d > 6.4 ? W0[x + y < 0 ? 6 : 2] : SC[d > 5 ? 0 : x + y < -4 ? 3 : 1]); } }, { solid: [24, 12], sh: 0 });
  m2('laundry_rack', 'Drying rack', 46, 36, p => { p.rect(3, 4, 40, 1, W0[5]); p.rect(3, 9, 40, 1, W0[4]); for (const x of [4, 40]) for (let y = 4; y < 34; y++) p.rect(x + (y % 30) * 0.08, y, 2, 1, W0[y & 1 ? 4 : 3]); for (const [x, w, h, R] of [[7, 9, 17, RAMP.wallp], [18, 8, 12, RAMP.blue], [28, 10, 15, RAMP.pink]]) { p.rect(x, 5, w, h, R[3]); p.rect(x, 5, w, 1, R[4]); p.rect(x + w - 2, 6, 2, h - 1, R[2]); p.rect(x + 2, 7, 1, h - 4, R[4]); } }, { solid: [40, 8], sh: 0 });
  m2('table_low', 'Low table with cup noodles', 36, 24, p => { box(p, 2, 6, 32, 9, OK, 4); p.rect(2, 15, 32, 3, OK[2]); p.rect(4, 18, 3, 4, OK[2]); p.rect(29, 18, 3, 4, OK[1]); p.rect(9, 3, 8, 7, RAMP.red[3]); p.rect(9, 3, 8, 2, RAMP.wallp[5]); p.rect(9, 6, 8, 1, RAMP.straw[5]); p.rect(10, 10, 6, 1, RAMP.red[2]); p.rect(15, 1, 1, 3, OK[1]); p.rect(20, 9, 9, 4, LINE); p.rect(21, 10, 7, 2, SC[2]); p.rect(24, 4, 4, 4, RAMP.mint[2]); p.rect(24, 4, 4, 1, W0[5]); }, { solid: [32, 12], sh: 0 });
  m2('hanger', 'Clothes rail', 40, 46, p => { p.rect(3, 4, 34, 2, W0[4]); p.rect(3, 4, 2, 40, W0[4]); p.rect(35, 4, 2, 40, W0[2]); p.rect(2, 43, 6, 2, W0[2]); p.rect(33, 43, 6, 2, W0[1]); for (const [x, h, R] of [[7, 24, RAMP.blue], [14, 27, W0], [21, 22, RAMP.red], [27, 25, RAMP.mint]]) { p.rect(x, 8, 7, h, R[2]); p.rect(x, 8, 2, h, R[3]); p.rect(x + 6, 8, 1, h, R[1]); p.rect(x + 3, 5, 1, 3, W0[5]); } p.rect(8, 40, 10, 4, OK[2]); p.rect(8, 40, 10, 1, OK[4]); }, { solid: [34, 8], sh: 0 });
  m2('tv', 'TV', 46, 38, (p, g, lg) => { p.rect(3, 2, 40, 22, LINE); lg(5, 4, 36, 18, SC[1]); lg(5, 14, 36, 8, RAMP.leaf[3]); lg(5, 10, 14, 5, RAMP.leaf[2]); lg(28, 6, 5, 5, RAMP.straw[5]); lg(18, 12, 6, 7, RAMP.red[3]); p.rect(20, 24, 6, 2, W0[1]); box(p, 2, 26, 42, 10, OK, 3); p.rect(16, 28, 1, 7, OK[1]); p.rect(30, 28, 1, 7, OK[1]); }, { solid: [42, 10], sh: 0, light: { y: 24, r: 60, k: 0.7, hue: 'cool' } });
  m2('tv_old', 'Old TV', 36, 38, (p, g, lg) => { p.rect(11, 1, 1, 7, W0[3]); p.rect(22, 0, 1, 8, W0[3]); box(p, 3, 7, 30, 20, RAMP.wood, 3); p.rect(6, 9, 19, 15, LINE); lg(8, 11, 15, 11, SC[1]); lg(8, 17, 15, 5, RAMP.leaf[2]); lg(13, 13, 4, 6, RAMP.red[3]); p.rect(27, 11, 3, 3, RAMP.straw[4]); p.rect(27, 16, 3, 3, RAMP.straw[3]); box(p, 5, 27, 26, 9, RAMP.wood, 2); }, { solid: [30, 10], sh: 0, light: { y: 20, r: 50, k: 0.6, hue: 'teal' } });
  m2('game_console', 'Game console', 26, 14, p => { p.rect(3, 3, 13, 7, W0[4]); p.rect(3, 3, 13, 2, W0[6]); p.rect(6, 1, 7, 3, W0[2]); p.rect(3, 9, 13, 1, W0[2]); p.rect(18, 7, 6, 4, W0[3]); p.rect(19, 8, 1, 1, W0[0]); p.rect(22, 8, 1, 1, RAMP.red[3]); p.rect(15, 11, 4, 1, W0[0]); }, { sh: 0 });
  m2('backpack', 'Backpack', 22, 24, p => { p.rect(4, 5, 14, 16, RAMP.blue[2]); p.rect(4, 5, 14, 2, RAMP.blue[4]); p.rect(4, 5, 2, 16, RAMP.blue[3]); p.rect(6, 13, 10, 7, RAMP.blue[1]); p.rect(6, 13, 10, 1, RAMP.blue[4]); p.rect(8, 2, 6, 3, RAMP.blue[1]); p.rect(15, 9, 2, 3, RAMP.straw[5]); }, { solid: [12, 6], sh: 0 });
  m2('books_pile', 'Pile of books', 24, 24, p => { for (const [x, y, w, R] of [[3, 17, 18, RAMP.red], [4, 13, 16, RAMP.blue], [3, 9, 17, RAMP.straw], [5, 5, 14, RAMP.teal]]) { p.rect(x, y, w, 4, R[3]); p.rect(x, y, w, 1, R[4]); p.rect(x + w - 2, y + 1, 2, 2, RAMP.wallp[5]); p.rect(x + 3, y + 1, 1, 2, R[1]); } }, { solid: [16, 6], sh: 0 });
  m2('poster', 'Poster', 20, 24, p => { p.rect(2, 1, 16, 21, RAMP.violet[1]); p.rect(3, 2, 14, 19, RAMP.violet[2]); p.rect(3, 13, 14, 8, RAMP.night[1]); p.rect(7, 5, 6, 6, RAMP.straw[5]); p.rect(9, 8, 3, 9, RAMP.red[3]); p.rect(8, 11, 5, 2, RAMP.red[4]); p.rect(5, 18, 10, 1, RAMP.wallp[5]); }, { sh: 0 });
  m2('window_city', 'Window over the city', 50, 30, (p, g, lg) => { p.rect(2, 2, 46, 26, RAMP.wallp[5]); p.rect(2, 26, 46, 2, RAMP.wallp[2]); for (let y = 0; y < 20; y++) for (let x = 0; x < 42; x++) { const c = RAMP.night[y < 6 ? 1 : y < 13 ? 2 : 3]; p.set(4 + x, 4 + y, c); } for (const [x, h] of [[4, 11], [10, 7], [15, 14], [24, 9], [30, 13], [37, 8], [41, 11]]) { const w = Math.min(7, 46 - x); p.rect(x, 24 - h, w, h, RAMP.night[0]); for (let y = 25 - h; y < 23; y += 2) for (let i = 1; i < w - 1; i += 2) if (hash(x + i, y, 311) > 0.45) lg(x + i, y, 1, 1, RAMP.straw[hash(i, y, 312) > 0.3 ? 5 : 4]); } for (const [x, y] of [[9, 6], [21, 5], [34, 7], [43, 5]]) lg(x, y, 1, 1, SC[5]); p.rect(24, 4, 2, 20, RAMP.wallp[5]); for (const x of [2, 43]) for (let y = 0; y < 24; y++) p.rect(x, 2 + y, 5, 1, RAMP.mint[(x + y) % 3 ? 2 : 1]); }, { sh: 0 });
  m2('door_flat', 'Apartment door', 26, 42, (p, g, lg) => { p.rect(2, 2, 22, 39, W0[2]); box(p, 4, 4, 18, 37, RAMP.teal, 2); p.rect(18, 20, 2, 6, W0[5]); p.rect(12, 11, 2, 2, W0[5]); lg(18, 17, 2, 2, RAMP.mint[3]); }, { sh: 0 });
  m2('shelf_store', 'Store shelf', 50, 40, p => { box(p, 2, 2, 46, 36, W0, 4); for (let r = 0; r < 3; r++) { const y = 5 + r * 11; p.rect(4, y, 42, 9, W0[1]); p.rect(4, y + 8, 42, 2, W0[6]); for (let i = 0; i < 10; i++) { const R = RAMP[['red', 'straw', 'blue', 'mint', 'pink', 'leaf'][hash(i >> 1, r, 313) * 6 | 0]], h = 4 + (hash(i >> 1, r, 314) * 4 | 0); p.rect(5 + i * 4, y + 8 - h, 3, h, R[3]); p.rect(5 + i * 4, y + 8 - h, 3, 1, R[4]); } } }, { solid: [46, 12], sh: 0 });
  m2('fridge_drinks', 'Drinks cooler', 50, 54, (p, g, lg) => { box(p, 2, 2, 46, 50, W0, 4); lg(3, 3, 44, 6, RAMP.mint[3]); p.rect(3, 8, 44, 1, RAMP.mint[1]); lg(5, 11, 40, 36, SC[4]); for (let r = 0; r < 4; r++) { for (let i = 0; i < 10; i++) { const R = RAMP[['red', 'leaf', 'blue', 'straw', 'mint', 'violet'][hash(i >> 1, r, 315) * 6 | 0]]; lg(6 + i * 4, 13 + r * 9, 2, 5, R[3]); lg(6 + i * 4, 13 + r * 9, 1, 5, R[4]); } p.rect(5, 18 + r * 9, 40, 1, W0[3]); } p.rect(24, 10, 2, 38, W0[3]); }, { solid: [46, 12], sh: 0, tall: 1, light: { y: 30, r: 66, k: 0.85, hue: 'cool' } });

  /* 거리 */
  m2('street_light', 'Modern street light', 34, 84, (p, g, lg) => { p.rect(6, 8, 3, 73, W0[2]); p.rect(6, 8, 1, 73, W0[4]); p.rect(4, 76, 7, 6, W0[1]); p.rect(4, 76, 7, 1, W0[3]); p.rect(7, 6, 18, 2, W0[3]); p.rect(20, 5, 11, 3, W0[2]); lg(21, 8, 9, 2, RAMP.straw[5]); }, { solid: [8, 5], tall: 1, light: { y: 72, r: 92, k: 1 } });
  m2('traffic_light', 'Traffic light', 24, 76, (p, g, lg) => { p.rect(5, 6, 3, 68, W0[2]); p.rect(5, 6, 1, 68, W0[4]); p.rect(3, 70, 7, 5, W0[1]); p.rect(9, 5, 12, 27, W0[0]); p.rect(9, 5, 12, 1, W0[3]); p.rect(12, 8, 6, 6, RAMP.red[1]); p.rect(12, 16, 6, 6, RAMP.straw[1]); lg(12, 24, 6, 6, RAMP.mint[3]); lg(13, 25, 3, 2, RAMP.mint[5]); }, { solid: [8, 5], tall: 1, light: { y: 48, r: 34, k: 0.6, hue: 'teal' } });
  m2('vending', 'Vending machine', 30, 50, (p, g, lg) => { box(p, 2, 2, 26, 46, RAMP.red, 3); lg(4, 4, 22, 4, RAMP.wallp[5]); word(p, g, 7, 4, 'COOL', RAMP.red[2]); lg(4, 10, 16, 23, SC[4]); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const R = RAMP[['blue', 'straw', 'leaf', 'violet', 'red'][(i + r * 2) % 5]]; lg(5 + i * 4, 12 + r * 7, 2, 5, R[3]); lg(5 + i * 4, 12 + r * 7, 1, 2, R[4]); } p.rect(22, 12, 4, 7, W0[1]); lg(23, 13, 2, 2, RAMP.mint[3]); p.rect(6, 37, 16, 7, LINE); p.rect(6, 37, 16, 1, RAMP.red[1]); }, { solid: [26, 10], tall: 1, light: { y: 24, r: 62, k: 0.95, hue: 'cool' } });
  m2('phone_booth', 'Phone booth', 32, 58, (p, g, lg) => { box(p, 2, 2, 28, 54, RAMP.red, 2); lg(4, 4, 24, 4, RAMP.wallp[5]); word(p, null, 9, 4, 'TEL', RAMP.red[2]); lg(5, 11, 22, 32, SC[3]); p.rect(15, 11, 2, 42, RAMP.red[3]); p.rect(5, 26, 22, 1, RAMP.red[3]); p.rect(19, 18, 6, 12, W0[1]); p.rect(20, 20, 4, 3, W0[4]); p.rect(5, 43, 22, 10, RAMP.red[1]); }, { solid: [28, 12], tall: 1, light: { y: 30, r: 54, k: 0.8, hue: 'cool' } });
  m2('truck', 'Delivery truck', 104, 62, (p, g, lg) => { box(p, 30, 3, 70, 43, RAMP.wallp, 4); p.rect(31, 24, 68, 6, RAMP.mint[2]); p.rect(31, 24, 68, 1, RAMP.mint[3]); p.rect(30, 46, 70, 4, W0[1]); box(p, 5, 15, 24, 33, RAMP.mint, 2); p.rect(7, 18, 15, 12, SC[1]); p.rect(7, 18, 15, 2, SC[3]); p.rect(9, 20, 2, 9, SC[2]); p.rect(21, 34, 5, 2, W0[5]); lg(3, 37, 4, 5, RAMP.straw[5]); lg(97, 38, 3, 5, RAMP.red[3]); p.rect(3, 45, 27, 4, W0[2]); for (const c of [18, 76, 88]) for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const d = Math.hypot(x, y); if (d < 8.4) p.set(c + x, 51 + y, d > 4.4 ? W0[0] : W0[d > 3 ? 2 : 5]); } }, { solid: [98, 20], sh: 2, tall: 1, light: { y: 20, r: 46, k: 0.6 } });
  for (const [id, n, r] of [['car_white', 'White car', 'wallp'], ['taxi', 'Taxi', 'straw']]) m2(id, n, 74, 42, (p, g, lg) => { const R = RAMP[r]; for (let y = 0; y < 13; y++) { const s = Math.round(y * 0.7); p.rect(23 - s, 5 + y, 28 + s * 1.5, 1, R[y < 2 ? 5 : 3]); } p.rect(18, 8, 14, 9, SC[1]); p.rect(34, 8, 16, 9, SC[1]); p.rect(18, 8, 14, 2, SC[3]); p.rect(34, 8, 16, 2, SC[3]); box(p, 3, 17, 68, 15, R, 3); p.rect(3, 26, 68, 2, R[2]); p.rect(33, 18, 1, 12, R[1]); p.rect(36, 21, 5, 1, W0[2]); lg(3, 19, 4, 4, RAMP.straw[5]); lg(68, 19, 3, 4, RAMP.red[3]); if (id === 'taxi') { lg(31, 1, 12, 4, RAMP.wallp[5]); p.rect(35, 2, 4, 2, RAMP.straw[2]); } for (const c of [18, 56]) for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const d = Math.hypot(x, y); if (d < 7.3) p.set(c + x, 32 + y, d > 4 ? W0[0] : W0[d > 2.6 ? 2 : 5]); } }, { solid: [68, 16], sh: 1, light: { y: 14, r: 40, k: 0.5 } });
  m2('bus_stop', 'Bus stop', 72, 58, (p, g, lg) => { p.rect(3, 4, 66, 5, W0[3]); p.rect(3, 4, 66, 1, W0[5]); lg(6, 9, 60, 1, RAMP.straw[5]); for (const x of [5, 64]) p.rect(x, 9, 3, 47, W0[2]); p.rect(9, 12, 36, 26, RAMP.night[3]); for (let i = 0; i < 26; i++) p.rect(14 + i * 0.6, 12 + i, 3, 1, RAMP.night[4]); lg(47, 12, 15, 30, RAMP.wallp[5]); lg(49, 14, 11, 9, RAMP.pink[3]); lg(49, 25, 11, 1, W0[3]); lg(49, 28, 8, 1, W0[3]); p.rect(11, 42, 32, 3, OK[4]); p.rect(11, 45, 32, 1, OK[1]); p.rect(14, 46, 2, 9, W0[2]); p.rect(38, 46, 2, 9, W0[2]); }, { solid: [66, 10], tall: 1, light: { y: 30, r: 70, k: 0.8 } });
  m2('utility_pole', 'Utility pole', 44, 128, (p, g, lg) => { p.rect(19, 4, 5, 121, W0[3]); p.rect(19, 4, 1, 121, W0[5]); p.rect(23, 4, 1, 121, W0[1]); for (const y of [10, 20]) { p.rect(4, y, 36, 2, W0[2]); for (const x of [6, 14, 28, 36]) p.rect(x, y - 3, 2, 3, RAMP.wallp[5]); } box(p, 26, 28, 10, 15, W0, 3); for (let y = 96; y < 118; y++) p.rect(19, y, 5, 1, (y >> 2) & 1 ? RAMP.straw[4] : W0[0]); }, { solid: [9, 6], tall: 1 });
  m2('bicycle', 'Bicycle', 40, 30, p => { for (const c of [10, 30]) for (let a = 0; a < 6.28; a += 0.09) { p.set(c + Math.cos(a) * 7, 20 + Math.sin(a) * 7, W0[a > 3.1 ? 4 : 1]); } const ln = (x, y, X, Y, c) => { const n = Math.ceil(Math.hypot(X - x, Y - y) * 1.5); for (let i = 0; i <= n; i++) p.rect(x + (X - x) * i / n, y + (Y - y) * i / n, 2, 1, c); }; ln(10, 20, 16, 11, RAMP.mint[2]); ln(16, 11, 26, 11, RAMP.mint[3]); ln(18, 20, 26, 11, RAMP.mint[2]); ln(10, 20, 18, 20, RAMP.mint[2]); ln(26, 7, 30, 20, RAMP.mint[3]); p.rect(13, 8, 6, 2, W0[0]); p.rect(24, 6, 5, 1, W0[4]); p.rect(28, 9, 7, 5, OK[3]); }, { solid: [30, 6] });
  m2('trash_bags', 'Trash bags', 34, 22, p => { for (const [x, y, r, t] of [[10, 13, 7, 2], [22, 14, 7, 1], [16, 9, 6, 3]]) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j * 1.1) < r) p.set(x + i, y + j, W0[i + j < -r * 0.6 ? t + 2 : i + j > r * 0.5 ? Math.max(0, t - 1) : t]); p.rect(x - 1, y - r - 1, 3, 2, W0[t + 2]); } }, { solid: [26, 7] });
  m2('parasol_table', 'Table with a parasol', 52, 56, p => { p.rect(25, 10, 2, 40, W0[4]); for (let y = 0; y < 13; y++) { const w = Math.sqrt(1 - ((12 - y) / 13) ** 2) * 24; for (let x = -w; x <= w; x++) p.set(26 + x, 3 + y, ((x + 60) / 8 | 0) & 1 ? RAMP.wallp[x > 8 ? 3 : 5] : RAMP.mint[x > 8 ? 1 : 2]); } box(p, 12, 33, 28, 6, RAMP.wallp, 4); p.rect(12, 39, 28, 2, RAMP.wallp[1]); p.rect(17, 29, 4, 5, RAMP.red[3]); p.rect(30, 28, 3, 6, RAMP.mint[2]); for (const x of [3, 41]) { box(p, x, 36, 8, 5, RAMP.blue, 3); p.rect(x + 1, 41, 1, 9, RAMP.blue[2]); p.rect(x + 6, 41, 1, 9, RAMP.blue[1]); } p.rect(20, 49, 12, 3, W0[2]); }, { solid: [44, 14], tall: 1 });
  m2('guard_rail', 'Guard rail', 36, 18, p => { p.rect(1, 4, 34, 4, W0[5]); p.rect(1, 4, 34, 1, W0[6]); p.rect(1, 7, 34, 1, W0[2]); p.rect(1, 10, 34, 2, W0[4]); for (const x of [4, 29]) p.rect(x, 3, 3, 14, W0[3]); }, { solid: [34, 5] });

  /* 건물. 불이 켜진 창은 밤에 빛난다 */
  const pane = (p, g, x, y, w, h, on, cool) => { p.rect(x - 1, y - 1, w + 2, h + 2, W0[5]); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const bar = i === w >> 1; p.set(x + i, y + j, bar ? W0[3] : on ? (cool ? SC[3] : RAMP.straw[j < h * 0.4 ? 4 : 5]) : RAMP.night[(i + j) % 9 < 2 ? 4 : 2]); if (on && !bar) g.set(x + i, y + j, cool ? SC[j < h / 2 ? 4 : 3] : LITW[j < h * 0.4 ? 1 : 2]); } if (on && hash(x, y, 316) > 0.5) { p.rect(x + 1, y, (w >> 1) - 2, h, RAMP.oak[3]); g.rect(x + 1, y, (w >> 1) - 2, h, RAMP.oak[3]); } };
  const big = (id, name, w, h, solid, draw, o = {}) => obj(id, 'Buildings', name, () => { const p = new Px(w, h), g = new Px(w, h); draw(p, g, w >> 1, h - 3); p.outline(LINE); return { c: p.canvas(), g: g.canvas() }; }, { solid, sh: 2, tall: 1, modern: 1, ...o }), slab = (p, x, y, w, h, R, seed) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, R[Math.min(R.length - 1, i < 3 ? 5 : i > w - 9 ? 3 : vnoise(i / 9, j / 7, seed) > 0.74 ? 5 : 4)]); };
  big('store_24', 'All-night store', 148, 92, [136, 38], (p, g, c, b) => {
    slab(p, 6, 12, 136, 24, W0, 5); p.rect(4, 8, 140, 5, W0[5]); p.rect(4, 12, 140, 1, W0[2]); const lg = (x, y, w, h, k) => { p.rect(x, y, w, h, k); g.rect(x, y, w, h, k); }; lg(6, 18, 136, 16, RAMP.wallp[5]); lg(6, 18, 136, 4, RAMP.mint[2]); lg(6, 30, 136, 4, RAMP.straw[4]); for (let i = 0; i < 2; i++) word(p, g, 22 + i * 72, 23, 'MART 24', RAMP.mint[1]); p.rect(6, 34, 136, 3, W0[1]);
    p.rect(6, 37, 136, b - 37, W0[2]); for (const [x, w] of [[9, 52], [87, 52]]) { lg(x, 40, w, b - 47, hexRGB('#e6bd72')); lg(x, 40, w, 3, RAMP.straw[5]); for (let r = 0; r < 2; r++) { lg(x + 2, 53 + r * 14, w - 4, 1, W0[4]); for (let i = 0; i < (w - 6) / 4; i++) { const R = RAMP[['red', 'blue', 'mint', 'leaf', 'pink', 'violet'][hash(i >> 1, r + x, 317) * 6 | 0]], h = 4 + (hash(i >> 1, r, 318) * 5 | 0); lg(x + 3 + i * 4, 53 + r * 14 - h, 3, h, R[3]); } } p.rect(x, b - 7, w, 7, W0[3]); p.rect(x, b - 7, w, 1, W0[5]); p.rect(x + (w >> 1), 40, 1, b - 47, W0[5]); }
    lg(63, 40, 22, b - 40, SC[2]); lg(63, 40, 22, 9, SC[3]); p.rect(73, 40, 2, b - 40, W0[3]); for (const x of [70, 77]) p.rect(x, 62, 1, 9, W0[2]); lg(66, 45, 6, 4, RAMP.red[3]); lg(76, 45, 6, 4, RAMP.mint[2]); p.rect(61, 40, 2, b - 40, W0[5]); p.rect(85, 40, 2, b - 40, W0[5]);
  }, { win: [[-42, -14], [0, -10], [42, -14], [0, -60]], light: { y: 14, r: 96, k: 0.75 } });
  big('apartment', 'Apartment block', 132, 176, [120, 42], (p, g, c, b) => { const R = RAMP.wallp; slab(p, 6, 12, 120, b - 12, R, 6); p.rect(4, 8, 124, 5, W0[5]); p.rect(4, 12, 124, 1, W0[1]); box(p, 50, 0, 26, 9, W0, 4); p.rect(6, 12, 9, b - 12, RAMP.teal[3]); p.rect(6, 12, 2, b - 12, RAMP.teal[4]); for (let f = 0; f < 6; f++) { const y = 20 + f * 21; for (let k = 0; k < 3; k++) { const x = 22 + k * 34; pane(p, g, x, y, 24, 11, hash(f, k, 319) > 0.42, hash(f, k, 320) > 0.75); p.rect(x - 3, y + 12, 30, 3, W0[4]); p.rect(x - 3, y + 12, 30, 1, W0[6]); p.rect(x - 3, y + 15, 30, 1, W0[2]); if (hash(f, k, 321) > 0.6) { p.rect(x + 19, y + 7, 7, 5, W0[5]); p.rect(x + 20, y + 8, 5, 3, W0[2]); } } } p.rect(6, b - 24, 120, 24, W0[3]); p.rect(6, b - 24, 120, 2, W0[5]); p.rect(48, b - 27, 36, 3, W0[2]); pane(p, g, 54, b - 21, 24, 21, 1); p.rect(65, b - 21, 2, 21, W0[4]); for (const x of [16, 30, 92, 106]) { p.rect(x, b - 15, 9, 9, W0[2]); p.rect(x, b - 15, 9, 1, W0[1]); } }, { win: [[-30, -60], [6, -90], [34, -40], [0, -8]] });
  big('flats_shop', 'Small flats above a shop', 98, 164, [88, 40], (p, g, c, b) => { const lg = (x, y, w, h, k) => { p.rect(x, y, w, h, k); g.rect(x, y, w, h, k); }; brickWall(p, 5, 12, 88, b - 46, RAMP.brick, 7); p.rect(3, 8, 92, 5, W0[4]); p.rect(3, 8, 92, 1, W0[6]); p.rect(3, 12, 92, 1, W0[1]); for (let f = 0; f < 4; f++) for (let k = 0; k < 3; k++) pane(p, g, 13 + k * 27, 21 + f * 24, 17, 13, hash(f, k, 322) > 0.45, hash(f, k, 323) > 0.8); p.rect(5, b - 46, 88, 46, W0[2]); lg(5, b - 46, 88, 13, RAMP.night[1]); p.rect(5, b - 46, 88, 1, W0[4]); word(p, g, 16, b - 42, 'PC', RAMP.neon[3]); word(p, g, 30, b - 42, 'ROOM', RAMP.screen[3]); for (let i = 0; i < 88; i += 4) lg(5 + i, b - 34, 2, 1, RAMP.neon[3]); pane(p, g, 11, b - 28, 42, 21, 1, 1); p.rect(11, b - 7, 42, 7, W0[3]); p.rect(61, b - 29, 24, 29, W0[1]); lg(63, b - 27, 20, 2, RAMP.neon[2]); for (let i = 0; i < 6; i++) { p.rect(63, b - 21 + i * 4, 20, 2, W0[3]); p.rect(63, b - 19 + i * 4, 20, 2, W0[1]); } lg(87, b - 74, 8, 26, RAMP.neon[2]); for (const [i, s] of ['P', 'C'].entries()) word(p, g, 89, b - 70 + i * 9, s, RAMP.neon[5]); }, { door: 24, win: [[-18, -14], [-20, -60], [14, -84]], light: { y: 40, r: 86, k: 0.7, hue: 'pink' } });
  big('villa', 'Old brick flats', 112, 124, [100, 40], (p, g, c, b) => { brickWall(p, 6, 14, 100, b - 14, RAMP.brick, 9); p.rect(4, 9, 104, 6, W0[3]); p.rect(4, 9, 104, 1, W0[5]); for (let f = 0; f < 3; f++) for (let k = 0; k < 2; k++) { const x = 14 + k * 58; if (f === 2 && k) continue; pane(p, g, x, 24 + f * 32, 26, 14, hash(f, k, 324) > 0.3); p.rect(x - 2, 39 + f * 32, 30, 2, W0[4]); for (let i = 0; i < 28; i += 4) p.rect(x - 1 + i, 34 + f * 32, 1, 6, W0[2]); } p.rect(46, 18, 18, b - 46, W0[3]); for (let f = 0; f < 2; f++) pane(p, g, 49, 24 + f * 32, 12, 10, f); p.rect(44, b - 30, 24, 3, W0[4]); p.rect(47, b - 27, 18, 27, RAMP.teal[1]); p.rect(48, b - 26, 16, 26, RAMP.teal[2]); p.rect(55, b - 26, 1, 26, RAMP.teal[1]); p.rect(74, b - 20, 22, 14, W0[2]); for (let i = 0; i < 6; i++) p.rect(75 + (i % 3) * 7, b - 19 + (i / 3 | 0) * 7, 6, 5, W0[4]); }, { win: [[-28, -70], [28, -40], [0, -50]] });
  big('corner_shop', 'Corner shop', 120, 84, [108, 38], (p, g, c, b) => { const lg = (x, y, w, h, k) => { p.rect(x, y, w, h, k); g.rect(x, y, w, h, k); }; slab(p, 6, 10, 108, b - 10, RAMP.plas, 8); roofEave(p, 2, 2, 116, 14, RAMP.teal, 5, { in: 4 }); p.rect(10, 18, 100, 13, RAMP.red[3]); p.rect(10, 18, 100, 1, RAMP.red[4]); word(p, null, 38, 22, 'CORNER', RAMP.plas[4]); for (let j = 0; j < 11; j++) for (let i = 0; i < 104; i++) p.set(8 + i, 32 + j, ((i / 8 | 0) & 1 ? RAMP.plas : RAMP.blue)[j > 8 ? 2 : 3]); lg(12, 44, 54, 24, RAMP.straw[5]); for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { const R = RAMP[['red', 'leaf', 'straw', 'pink', 'blue'][hash(i, r, 325) * 5 | 0]]; lg(14 + i * 4, 49 + r * 10, 3, 6, R[3]); lg(14 + i * 4, 49 + r * 10, 3, 1, R[4]); } p.rect(12, 68, 54, b - 68, RAMP.wood[3]); p.rect(12, 68, 54, 1, RAMP.wood[5]); pane(p, g, 74, 44, 30, b - 44, 1); }, { door: 29, win: [[-20, -14], [28, -12]] });
}

/* 물건을 옛것으로 바꾸는 짝. era: 'past'면 자리는 그대로 두고 이것만 바뀐다 */
const ERA = { desk_pc: 'desk_old', tv: 'tv_old', bed_low_blue: 'bed_low_pink', chair_office: 'chair', hanger: 'bookshelf', table_low: 'books_pile', store_24: 'corner_shop', apartment: 'villa', vending: 'phone_booth', car_white: 'taxi', parasol_table: 'bench' };
Object.assign(THEME, {
  room: { name: 'Small flat', kind: 'house', modern: 1, base: 'j', floor: 'j', wall: 'Q', light: 'night', music: 'city', mons: [], make: modernRoom },
  street: { name: 'Night street', kind: 'street', modern: 1, base: 'U', floor: 'K', wall: ' ', music: 'city', mons: [], make: modernStreet }
});
const eraOf = o => { const e = o && o.era || 'now'; if (e !== 'now' && e !== 'past') throw new Error(`autoMap: era is 'now' or 'past', not '${e}'`); return e === 'past' ? L => L.map(q => [ERA[q[0]] || q[0], ...q.slice(1)]) : L => L; };
function modernRoom(w, h, seed, o) {
  w = clampi(w || 13, 12, 16); h = clampi(h || 12, 11, 14); const old = eraOf(o), G = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => x === 0 || x === w - 1 || y < 2 || y === h - 1 ? 'Q' : 'j')), dx = w - 3; G[h - 1][dx - 1] = G[h - 1][dx] = 'j';
  const f = hash(seed, 1, 331) < 0.5, X = x => f ? w - x : x, door = [dx, h - 0.7], O = [['bed_low_blue', X(2.1), 6], ['window_city', X(3.6), 1.75], ['desk_pc', X(6.4), 3.6], ['chair_office', X(6.2), 5], ['poster', X(8.6), 1.6], ['hanger', X(9.5), 3.6], ['rug_blue', X(6.2), h * 0.7], ['table_low', X(6.2), h * 0.66], ['tv', X(w - 2.1), h * 0.52], ['laundry_rack', X(2.4), h - 1.5]];
  if (f) O.push(['fridge', 1.9, h - 1.3]); else O.push(['plant_pot', w - 1.7, 3]); const day = o && o.hour === 'day', objects = old(O).map(q => day && q[0] === 'window_city' ? ['window_in', ...q.slice(1)] : q).filter(q => !(Math.abs(q[1] - dx) < 1.6 && q[2] > h - 2.6));
  const rect = [dx - 1, h - 0.7, 2, 0.7], at = [dx, h - 2]; return { size: [w, h], base: 'Q', grid: G.map(r => r.join('')), objects, light: o && o.hour === 'day' ? 'indoor' : 'night', music: 'city', entry: at.slice(), exit: door, spots: [[X(4.4), h * 0.5], [X(6.2), h * 0.83]], gates: { south: { rect, at, face: 'up' } }, places: { bed: [X(4), 5.2], desk: [X(6.2), 5.6], window: [X(4), 2.9], table: [X(6.2), h * 0.66 + 1.1] }, theme: 'room', era: o && o.era || 'now' };
}
function modernStreet(w, h, seed, o) {
  w = Math.max(w || 44, 40); h = Math.max(h || 34, 30); const old = eraOf(o), past = o && o.era === 'past', G = Array.from({ length: h }, () => Array(w).fill('U')), rect = (x, y, a, b, c) => { for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) if (G[j] && G[j][i] !== undefined) G[j][i] = c; }, R = i => hash(i, seed, 333);
  rect(0, 11, w, 2, 'K'); rect(0, 13, w, 1, 'Z'); rect(0, 14, w, 5, 'R'); rect(0, 16, w, 1, 'F'); rect(0, 19, w, 3, 'K'); rect(0, 22, w, h - 22, '.'); const cw = Math.round(w * (0.44 + R(1) * 0.1)); rect(cw, 14, 4, 5, 'E'); rect(cw, 13, 4, 1, 'T'); rect(cw, 19, 4, 1, 'T'); rect(cw, 22, 3, h - 22, 'K');
  for (const [x, y, a, b] of [[cw - 7, 14, 5, 2], [cw - 6, 17, 2, 1], [cw + 6, 17, 5, 2], [cw + 8, 14, 3, 1], [4 + (R(2) * 4 | 0), 14, 4, 1], [3 + (R(3) * 3 | 0), 17, 5, 2], [w - 10, 17, 4, 2], [w - 7, 14, 4, 1]]) rect(x, y, a, b, '@');
  rect(0, 0, w, 10, '$'); const a = 5.2, O = [['apartment', a, 11], ['store_24', a + 9.6, 11], ['flats_shop', a + 18.4, 11], ['villa', a + 25.6, 11], ['flats_shop', a + 33, 11], ['vending', a + 15.3, 11.3], ['parasol_table', a + 4.9, 12.7], ['trash_bags', a + 22.2, 11.4], ['bicycle', a + 21.9, 12.4], ['traffic_light', cw - 0.7, 13.7], ['traffic_light', cw + 4.7, 20.2], ['utility_pole', a + 28.9, 12.9], ['bus_stop', cw + 12, 20.6], ['car_white', w - 8, 15.7], ['bench', 7, 23.4], ['bench', cw - 5, 23.4]];
  for (let x = 3.5; x < w; x += 9.5) O.push(['street_light', x, 13.6], ['street_light', x + 4.6, 19.9]); for (const [i, x] of [6, 15, cw - 2, cw + 5, w - 12, w - 5].entries()) O.push(['lamp', x, 24.4 + (i % 2) * 4]); O.push(['bench', cw - 7, 29], ['flowers', cw + 5.6, 25.4], ['flowers', cw - 3.6, 27.4], ['tall_grass', 9.5, 27], ['flowers', w - 9, 27.6]); for (let i = 0; i < 7; i++) { const x = 2 + i * w / 7 + R(i + 70) * 2; if (Math.abs(x - cw - 1.5) > 3.4) O.push(['tree' + (1 + (R(i + 80) * 4 | 0)), x, 29.6 + R(i + 90) * 2]); } for (let i = 0; i < 9; i++) { const x = 1.6 + i * w / 9 + R(i + 20) * 2; if (Math.abs(x - cw - 1.5) > 3.4) O.push([R(i + 40) > 0.4 ? 'tree' + (1 + (R(i + 50) * 4 | 0)) : 'blossom' + (1 + (R(i + 60) * 3 | 0)), x, 25.2 + R(i + 30)], ['bush' + (1 + i % 4), x + 1.8, 23.6]); }
  const c = y => y + 0.5, gates = { west: { rect: [0, 10.8, 0.9, 11.2], at: [2.4, 12.6], face: 'right' }, east: { rect: [w - 0.9, 10.8, 0.9, 11.2], at: [w - 2.4, 12.6], face: 'left' }, south: gateOf('south', c(cw + 1), w, h) };
  const doors = [{ id: 'home', at: [a, 11.8] }, { id: 'store', at: [a + 9.6, 11.8] }, { id: 'pc_room', at: [a + 19.9, 11.8] }]; return { size: [w, h], base: 'U', grid: G.map(r => r.join('')), objects: old(O), light: 'outdoor', weather: null, music: 'city', flies: [22, 40], entry: gates.west.at.slice(), exit: gates.east.at.slice(), spots: [[a + 13, 12.4], [cw + 1.5, 20.6], [cw - 6, 20.8], [8, 20.8], [w - 6, 20.8], [a + 24, 12.4]], gates, doors, crossing: [cw + 2, 16.5], landmark: { id: past ? 'corner_shop' : 'store_24', at: [a + 9.6, 11.8] }, theme: 'street', era: o && o.era || 'now' };
}
/* ───────── 가게 안 ─────────
   K.autoMap('smithy')는 방의 배치만, K.indoor('smithy', {…})는 주인과 거래까지 갖춘 맵 하나를 만든다.
   둘 다 출발점이다. 배치, 주인, 모든 말, 물건과 값을 따로 바꿀 수 있다 */
{
  const W = RAMP.wood, I = RAMP.iron, S = RAMP.stone, st = RAMP.straw, oI = (id, name, make, o) => obj(id, 'Indoors', name, make, { sh: 0, ...o });
  const blade = (p, x, y, l, dx, dy) => { for (let i = 0; i < l; i++) { p.rect(Math.round(x + dx * i), Math.round(y + dy * i), 2, 2, I[4]); p.set(Math.round(x + dx * i), Math.round(y + dy * i), I[5]); } };
  const round = (p, x, y, r, f) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) / (r + 0.3); if (d <= 1) p.set(x + i, y + j, f(d, i, j)); } };
  const board = (p, w, h) => { p.rect(1, 1, w - 2, h - 2, W[2]); p.rect(1, 1, w - 2, 2, W[4]); p.rect(1, h - 4, w - 2, 2, W[3]); for (let x = 9; x < w - 2; x += 10) p.rect(x, 3, 1, h - 7, W[1]); };
  oI('sword_wall', 'Swords on the wall', () => px2(46, 27, p => { board(p, 46, 27); blade(p, 7, 4, 18, 0.9, 0.9); blade(p, 37, 4, 18, -0.9, 0.9); p.rect(20, 18, 7, 2, st[4]); for (const [x, y] of [[23, 21], [19, 21]]) p.rect(x, y, 3, 2, st[3]); round(p, 23, 12, 6, (d, i, j) => RAMP.red[d > 0.8 ? 2 : i + j < -2 ? 4 : 3]); p.rect(22, 8, 2, 9, st[4]); p.rect(19, 11, 8, 2, st[4]); }));
  oI('shield_wall', 'Shields on the wall', () => px2(46, 25, p => { board(p, 46, 25); for (const [x, R] of [[10, RAMP.blue], [23, RAMP.straw], [36, RAMP.teal]]) round(p, x, 12, 8, (d, i, j) => d > 0.84 ? I[4] : d < 0.25 ? I[5] : Math.abs(i) < 1.2 || Math.abs(j) < 1.2 ? R[4] : R[i + j < 0 ? 3 : 2]); }));
  oI('armor_stand', 'Armor stand', () => px2(28, 42, p => { p.rect(12, 30, 4, 9, W[3]); p.rect(6, 38, 16, 2, W[4]); p.rect(6, 40, 16, 1, W[1]); round(p, 14, 8, 6, (d, i, j) => j > 1 && Math.abs(i) < 4 ? j > 3 ? W[1] : I[1] : I[i + j < -3 ? 5 : i > 2 ? 2 : 4]); p.rect(13, 0, 2, 4, RAMP.red[3]); for (let y = 0; y < 17; y++) { const e = y < 5 ? 11 - y * 0.3 : y < 11 ? 7 : 7 + (y - 11) * 0.5; for (let x = -e; x <= e; x++) p.set(14 + x, 15 + y, I[x < -e * 0.4 ? 5 : x < e * 0.45 ? 4 : 2]); } p.rect(13, 16, 1, 13, I[2]); p.rect(7, 26, 14, 2, W[3]); p.rect(13, 26, 3, 2, st[4]); }), { solid: [18, 8] });
  const hearth = lit => (p, g, f) => { for (let y = 0; y < 58; y++) { const e = y < 20 ? 12 + y * 0.9 : 29; for (let x = -e; x <= e; x++) { const X = 31 + x | 0; p.set(X, 1 + y, S[(X + (y >> 2 & 1) * 6) % 12 === 0 || y % 5 === 4 ? 1 : x > e * 0.6 ? 2 : y < 22 ? 4 : 3]); } } p.rect(1, 21, 60, 4, S[5]); p.rect(1, 25, 60, 1, S[1]); p.rect(10, 28, 42, 18, W[0]); p.rect(6, 46, 50, 4, S[5]); p.rect(6, 50, 50, 1, S[1]); if (!lit) { for (let i = 0; i < 26; i++) { const x = 13 + hash(i, 1, 405) * 34, y = 42 + hash(i, 2, 405) * 3; p.rect(x, y, 3, 3, RAMP.ash[1 + i % 3]); p.set(x, y, RAMP.ash[4]); } return; } for (let i = 0; i < 40; i++) { const h = 3 + (hash(i, f >> 1, 401) * 3 | 0), c = RAMP.fire[1 + (hash(i, f, 402) * 4 | 0)]; p.rect(11 + i, 46 - h, 1, h, c); g.rect(11 + i, 46 - h, 1, h, c); } for (const [x, k] of [[13, 0], [20, 2], [27, 1], [34, 3], [41, 0]]) { flame(p, g, x, 36 - (k & 1) * 3, f + k); } blade(p, 41, 44, 12, 0.9, -0.25); };
  obj('forge', 'Indoors', 'Forge', () => litAnim(62, 60, hearth(true), S[0]), { solid: [58, 20], sh: 0, tall: 1, light: { y: 18, r: 92, k: 1 } }); oI('forge_cold', 'Cold forge', () => px2(62, 60, p => hearth(false)(p), S[0]), { solid: [58, 20], tall: 1 });
  oI('quench_tub', 'Quenching tub', () => px2(30, 24, p => { for (let y = 0; y < 15; y++) { const e = 13 - y * 0.15; for (let x = -e; x <= e; x++) p.set(15 + x, 7 + y, W[((x + 40) % 6 | 0) === 0 ? 1 : x < -4 ? 4 : x < 7 ? 3 : 2]); } p.rect(2, 10, 26, 2, I[3]); p.rect(3, 18, 24, 2, I[3]); for (let y = -4; y <= 4; y++) for (let x = -12; x <= 12; x++) { const d = Math.hypot(x / 12.5, y / 4.5); if (d <= 1) p.set(15 + x, 6 + y, d > 0.86 ? W[5] : RAMP.water[x + y * 3 < -4 ? 5 : 3]); } blade(p, 20, 7, 8, 0.3, -0.9); }), { solid: [26, 12] });
  oI('grindstone', 'Grindstone', () => px2(30, 28, p => { round(p, 15, 11, 10, (d, i, j) => S[d > 0.9 ? 1 : d < 0.18 ? 0 : i + j < -4 ? 6 : i + j < 5 ? 4 : 3]); p.rect(3, 14, 3, 12, W[3]); p.rect(24, 14, 3, 12, W[2]); p.rect(2, 13, 26, 3, W[4]); p.rect(5, 23, 20, 2, W[2]); p.rect(26, 8, 2, 7, I[3]); }), { solid: [24, 9] });
  oI('tool_wall', 'Tools on the wall', () => px2(44, 26, p => { board(p, 44, 26); p.rect(7, 5, 9, 5, I[3]); p.rect(7, 5, 9, 1, I[5]); p.rect(10, 10, 2, 11, W[4]); for (let i = 0; i < 14; i++) { p.rect(20 + Math.abs(7 - i) * 0.5, 5 + i, 2, 1, I[4]); p.rect(27 - Math.abs(7 - i) * 0.5, 5 + i, 2, 1, I[2]); } p.rect(33, 5, 6, 3, W[4]); for (let i = 0; i < 12; i++) { p.rect(34, 8 + i, 5 - (i >> 2), 1, I[4]); if (i & 1) p.set(39 - (i >> 2), 8 + i, I[5]); } }));
  oI('coal_bin', 'Coal bin', () => px2(32, 22, p => { for (let i = 0; i < 34; i++) { const x = 4 + hash(i, 1, 403) * 22, y = 3 + hash(i, 2, 403) * 7 + Math.abs(x - 15) * 0.2; p.rect(x, y, 3, 3, RAMP.ash[1 + i % 2]); p.set(x, y, RAMP.ash[4]); } p.rect(2, 11, 28, 9, W[3]); p.rect(2, 11, 28, 1, W[5]); p.rect(2, 15, 28, 1, W[1]); for (const x of [2, 27]) p.rect(x, 9, 3, 11, W[2]); }), { solid: [28, 10] });
  oI('herb_rack', 'Drying herbs', () => px2(48, 28, p => { p.rect(1, 2, 46, 3, W[4]); p.rect(1, 4, 46, 1, W[2]); for (const [i, [R, h]] of [[RAMP.leaf, 15], [RAMP.violet, 12], [RAMP.teal, 17], [RAMP.straw, 13], [RAMP.leaf, 14]].entries()) { const x = 6 + i * 9; p.rect(x, 5, 1, 4, st[3]); for (let y = 0; y < h; y++) { const e = 0.8 + 3.2 * Math.sin(Math.min(1, (y + 2) / h) * 2.6); for (let k = -e; k <= e; k++) if (hash(x + k | 0, y, 404) > 0.2) p.set(x + k, 8 + y, (y < 4 ? RAMP.leaf : R)[k < 0 ? 4 : 3]); } p.rect(x - 1, 8, 3, 1, RAMP.red[3]); } }));
  obj('alchemy_table', 'Indoors', 'Alchemy table', () => litAnim(44, 38, (p, g, f) => { p.rect(2, 17, 40, 5, W[4]); p.rect(2, 17, 40, 1, W[5]); p.rect(2, 22, 40, 2, W[2]); for (const x of [4, 37]) p.rect(x, 24, 3, 12, W[3]); p.rect(6, 29, 32, 2, W[2]); round(p, 11, 12, 5, (d, i, j) => j > -1 ? RAMP.teal[i < 0 ? 4 : 3] : RAMP.water[5]); p.rect(10, 4, 3, 4, RAMP.water[5]); p.rect(20, 11, 9, 6, S[3]); p.rect(19, 10, 11, 2, S[5]); p.rect(26, 4, 2, 8, W[5]); p.rect(34, 9, 3, 8, RAMP.plas[3]); const k = [RAMP.straw[5], RAMP.fire[3]]; for (const q of [p, g]) { q.rect(34, 5 + (f & 1), 3, 4 - (f & 1), k[0]); q.set(35, 4, k[1]); q.set(35, 8, k[1]); } p.rect(12, 32, 8, 4, RAMP.red[3]); p.rect(22, 32, 7, 4, RAMP.blue[3]); }), { solid: [40, 12], sh: 0, light: { y: 30, r: 46, k: 0.6 } });
  oI('key_board', 'Room keys', () => px2(34, 24, p => { board(p, 34, 24); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = 5 + i * 7, y = 5 + r * 8; p.set(x + 1, y - 1, W[0]); if (i === 2 && r) continue; p.rect(x, y, 3, 3, st[4]); p.set(x + 1, y + 1, W[1]); p.rect(x + 1, y + 3, 1, 3, st[3]); p.set(x + 2, y + 5, st[3]); } }));
  oI('kegs', 'Stacked kegs', () => px2(44, 38, p => { for (const [x, y] of [[11, 27], [32, 27], [21, 10]]) round(p, x, y, 9, (d, i, j) => d > 0.86 ? I[3] : d > 0.74 ? W[2] : (i + 20) % 5 === 0 ? W[2] : W[i + j < 0 ? 4 : 3]); for (const [x, y] of [[11, 27], [32, 27], [21, 10]]) { p.rect(x - 1, y + 2, 3, 3, st[3]); p.rect(x, y + 5, 1, 2, st[4]); } p.rect(2, 35, 40, 2, W[1]); }), { solid: [40, 10], tall: 1 });
  oI('sacks', 'Sacks', () => px2(36, 27, p => { for (const [x, y, r] of [[10, 17, 8], [25, 18, 8], [17, 11, 7]]) { round(p, x, y, r, (d, i, j) => st[i + j < -r * 0.5 ? 5 : i + j < r * 0.5 ? 4 : 2]); p.rect(x - 2, y - r - 2, 5, 3, st[4]); p.rect(x - 2, y - r, 5, 1, RAMP.red[3]); } }), { solid: [30, 9] });
  oI('cloth_shelf', 'Cloth shelf', () => shelf((p, x, y, w, r) => { for (let i = 0; i < 4; i++) { const R = RAMP[['red', 'blue', 'leaf', 'violet', 'straw', 'pink'][(i * 2 + r) % 6]]; round(p, x + 4 + i * 7, y + 6, 3, d => R[d < 0.4 ? 5 : d < 0.75 ? 3 : 2]); } }), { solid: [32, 10], tall: 1 });
  obj('candle_table', 'Indoors', 'Table with a candle', () => litAnim(34, 34, (p, g, f) => { for (let y = -6; y <= 6; y++) for (let x = -15; x <= 15; x++) { const d = Math.hypot(x / 15.4, y / 6.4); if (d <= 1) p.set(17 + x, 17 + y, d > 0.9 ? W[5] : W[x + y * 2 < 0 ? 4 : 3]); } p.rect(4, 23, 26, 2, W[1]); p.rect(15, 24, 4, 7, W[3]); p.rect(10, 30, 14, 2, W[2]); p.rect(15, 9, 4, 8, RAMP.plas[4]); p.rect(18, 9, 1, 8, RAMP.plas[2]); p.rect(13, 16, 8, 2, st[3]); for (const q of [p, g]) { q.rect(16, 4 + (f & 1), 2, 5 - (f & 1), st[5]); q.set(16 + (f >> 1 & 1), 3, RAMP.fire[3]); q.rect(16, 8, 2, 1, RAMP.fire[2]); } p.rect(7, 15, 4, 3, RAMP.teal[4]); p.rect(24, 15, 4, 3, RAMP.red[4]); }), { solid: [26, 9], sh: 0, light: { y: 26, r: 62, k: 0.85 } });
}
/* 방의 배치. 짝수 번호는 좌우가 뒤집힌다 */
const ROOM = {
  weaponshop: { name: 'Weapon shop', size: [13, 11], floor: 'w', wall: 'P', objects: [['sword_wall', 3.4, 1.8], ['window_in', 6.5, 1.5], ['shield_wall', 9.6, 1.8], ['weapon_rack', 2.5, 3.6], ['armor_stand', 10.1, 3.6], ['armor_stand', 11.7, 3.6], ['counter_wood', 5.45, 5.4], ['counter_wood', 7.55, 5.4], ['weapon_rack', 2.3, 7.4], ['armor_stand', 11.5, 7.2], ['rug_red', 6.5, 9], ['barrel', 1.7, 9.6], ['crate', 11.3, 9.6]], keeper: [6.5, 4.2], counter: [6.5, 5.4] },
  smithy: { name: 'Smithy', size: [14, 12], floor: 'k', wall: 'B', objects: [['forge', 3.4, 4.3], ['tool_wall', 7.2, 1.8], ['window_in', 10.4, 1.5], ['grindstone', 12.2, 3.5], ['anvil', 6.9, 5.3], ['quench_tub', 5.2, 6.7], ['coal_bin', 1.9, 6.2], ['counter_stone', 9.4, 6.2], ['counter_stone', 11.5, 6.2], ['weapon_rack', 2.4, 8.8], ['armor_stand', 12.4, 8.6], ['barrel', 1.7, 10.6], ['crate', 12.2, 10.6]], keeper: [10.4, 5], counter: [10.4, 6.2], forge: [3.4, 5.6], anvil: [6.9, 6.2] },
  inn: { name: 'Inn', size: [17, 13], floor: 'w', wall: 'P', part: [9, [7, 8]], door: 5, objects: [['key_board', 3.4, 1.7], ['window_in', 6.2, 1.5], ['kegs', 7.3, 4], ['counter_wood', 2.9, 5.2], ['counter_wood', 5, 5.2], ['candle_table', 2.8, 8.4], ['stool', 1.5, 8.6], ['stool', 4.2, 8.8], ['candle_table', 7.4, 10.6], ['plant_pot', 1.6, 11.4], ['rug_red', 5, 11], ['window_in', 13, 1.5], ['bed_blue', 11.2, 5.2], ['bed_red', 15, 5.2], ['candle_table', 13.1, 4.2], ['bed_teal', 11.2, 11], ['dresser', 14.9, 9.4], ['plant_pot', 15.3, 11.5]], keeper: [3.9, 4], counter: [3.9, 5.2], beds: [[13, 5.6], [13, 10.8]] },
  apothecary: { name: 'Apothecary', size: [12, 11], floor: 'w', wall: 'P', objects: [['shelf_potion', 2.3, 3.1], ['herb_rack', 6, 1.8], ['shelf_potion', 9.7, 3.1], ['counter_wood', 4.95, 5.4], ['counter_wood', 7.05, 5.4], ['cauldron', 10.2, 7.4], ['alchemy_table', 2.3, 7.4], ['rug_blue', 6, 8.8], ['plant_pot', 1.6, 9.7], ['sacks', 10.3, 9.7]], keeper: [6, 4.2], counter: [6, 5.4] },
  store: { name: 'General store', size: [13, 11], floor: 'w', wall: 'P', objects: [['shelf_food', 2.4, 3.1], ['cloth_shelf', 4.7, 3.1], ['window_in', 7.4, 1.5], ['shelf_food', 10.6, 3.1], ['counter_wood', 5.45, 5.4], ['counter_wood', 7.55, 5.4], ['sacks', 2.2, 7.2], ['crate_apple', 11.6, 5.4], ['crate_grain', 11.6, 6.5], ['rug_blue', 6.5, 9], ['barrel', 1.7, 9.6], ['kegs', 10.9, 9.8]], keeper: [6.5, 4.2], counter: [6.5, 5.4] }
};
/* o: { without: ['barrel'], add: [['lamp', 3, 8]], objects: 목록 또는 목록을 고쳐 돌려주는 함수, floor, wall, music, light } */
const roomMaker = kind => (w, h, seed, o = {}) => {
  o = o || {}; const D = ROOM[kind], f = seed % 2 === 0; w = w || D.size[0]; h = h || D.size[1]; const [dw, dh] = D.size; if (w < dw || h < dh) { w = Math.max(w, dw); h = Math.max(h, dh); } const X = x => +(f ? w - x : x).toFixed(2), P = a => a && [X(a[0]), a[1]], floor = o.floor || D.floor, wall = o.wall || D.wall;
  const dx = f ? w - (D.door || (dw >> 1) + 0) - 1 : D.door || dw >> 1, G = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => x === 0 || x === w - 1 || y < 2 || y === h - 1 ? wall : floor)); G[h - 1][dx] = floor; if (D.part) { const px = f ? w - 1 - D.part[0] : D.part[0]; for (let y = 2; y < h - 1; y++) if (!D.part[1].includes(y)) G[y][px] = wall; }
  for (const i of o.without || []) if (!D.objects.some(q => q[0] === i)) throw new Error(`${kind}: there is no '${i}' to leave out. It has ${[...new Set(D.objects.map(q => q[0]))].join(', ')}`);
  let L = D.objects.map(([i, x, y]) => [i, X(x), y]).filter(q => !(o.without || []).includes(q[0])).concat(o.add || []); if (o.objects) L = typeof o.objects === 'function' ? o.objects(L) : o.objects; for (const q of L) if (!OBJ[q[0]]) throw new Error(tr('Unknown object: ') + q[0]);
  const at = [dx + 0.5, h - 1.5], rect = [dx - 0.5, h - 0.8, 2, 0.8]; return { size: [w, h], base: wall, grid: G.map(r => r.join('')), objects: L, light: o.light || 'indoor', music: o.music || 'home', entry: at.slice(), exit: [dx + 0.5, h - 0.2], gates: { south: { rect, at, face: 'up' } }, spots: [[X(dw / 2), h - 3]], places: { keeper: P(D.keeper), counter: P(D.counter), guest: [X(D.counter[0]), D.counter[1] + 1.1], beds: (D.beds || []).map(P), forge: P(D.forge), anvil: P(D.anvil) }, theme: kind };
};
for (const k in ROOM) THEME[k] = { name: ROOM[k].name, kind: 'house', floor: ROOM[k].floor, wall: ROOM[k].wall, light: 'indoor', music: 'home', mons: [], make: roomMaker(k) };

/* 가게마다의 기본값. K.indoor에서 적은 것만 바뀐다 */
const FORGE = { make: [{ id: 'sword', need: { ingot: 2 }, gold: 20 }, { id: 'helm', need: { ingot: 2 }, gold: 30 }, { id: 'shield_iron', need: { ingot: 3 }, gold: 40 }, { id: 'armor_iron', need: { ingot: 5 }, gold: 80 }, { id: 'greatsword', need: { ingot: 4, wood: 1 }, gold: 90 }], upgrade: { max: 3, need: [{ ore: 2 }, { ingot: 2 }, { ingot: 3, ruby: 1 }], gold: [30, 80, 160] } };
const TRADE = {
  weaponshop: { sprite: 'rogue', goods: ['dagger', 'sword', 'spear', 'axe', 'bow', 'greatsword', 'shield', 'shield_iron', 'armor', 'helm'], say: { hello: 'Every blade here is sharp. Looking for something?', goods: 'Hold it in your hand before you decide.' } },
  smithy: { sprite: 'smith', goods: ['ore', 'ingot', 'pickaxe'], forge: FORGE, say: { hello: 'Mind the sparks. What do you need?', goods: 'Good metal makes good gear.', forge: 'Bring me the metal and I\'ll do the rest.' } },
  inn: { sprite: 'innkeeper', goods: ['bread', 'soup', 'cheese'], inn: { price: 10 }, say: { hello: 'You look tired. Come in, come in.', goods: 'Something warm before bed?' } },
  apothecary: { sprite: 'healer', goods: ['potion', 'potion_big', 'ether', 'ether_big', 'antidote', 'herb'], say: { hello: 'Something hurts? Or just being careful?', goods: 'Small sips. It works better that way.' } },
  store: { sprite: 'shop', goods: ['bread', 'cheese', 'oil', 'bomb', 'rod', 'bell'], say: { hello: 'Welcome! If I have it, it\'s here somewhere.', goods: 'Take your time.' } }
};
/* 거래까지 갖춘 맵 하나.
   { out: ['village', [x, y], 'down'], name, number, size, without, add, objects, floor, wall, music, light, layout: 직접 만든 배치,
     keeper: { id, sprite, name, at, face, wander } | null, goods: [...] | null, forge: {…} | null, inn: { price } | null,
     say: { hello, goods, forge, … }, label: { goods, forge, inn, bye }, more: [{ label, when, run }], talk: async g => {…}, npcs, events, chests, signs } */
function indoor(kind, o = {}) {
  const T = TRADE[kind]; if (!T) throw new Error(`K.indoor: no room '${kind}'. Use ${Object.keys(TRADE).join(', ')}`); const L = o.layout || THEME[kind].make(...(o.size || [0, 0]), o.number || 1, o), P = { ...(L.places || {}) }, pick = k => o[k] === undefined ? T[k] : o[k], goods = pick('goods'), merge = (k, d) => pick(k) ? { ...d, ...pick(k) } : null, forge = merge('forge', FORGE), inn = merge('inn', { price: 10 });
  const K = o.keeper === null ? null : { id: kind + '_keeper', sprite: T.sprite, at: P.keeper, face: 'down', ...(o.keeper || {}) }, say = { ...T.say, ...(o.say || {}) }, lab = { goods: 'Show me your goods', forge: 'I\'d like something made', inn: 'A room, please', bye: 'Just looking', ...(o.label || {}) }, who = K && K.id, line = s => tr(s);
  const trade = { goods: () => g.shop(goods, { who, name: o.name, line: line(say.goods) }), forge: () => g.forge({ ...forge, who, name: o.name, line: line(say.forge) }), inn: () => g.inn({ ...inn, who, bed: inn.bed || P.beds && P.beds[0], say }) };
  const serve = async () => { const A = []; if (inn) A.push([lab.inn, trade.inn]); if (forge) A.push([lab.forge, trade.forge]); if (goods && goods.length) A.push([lab.goods, trade.goods]); for (const m of o.more || []) if (!m.when || m.when(g)) A.push([m.label, () => m.run(g)]); if (!A.length) return g.say(who, line(say.hello)); const i = await g.ask(line(say.hello), [...A.map(a => line(a[0])), line(lab.bye)], who); if (A[i]) await A[i][1](); else if (say.bye) await g.say(who, line(say.bye)); };
  const talk = o.talk ? g => o.talk(g, { ...trade, serve }) : serve, out = o.out, ev1 = P.counter && K ? [{ rect: [P.counter[0] - 2.2, P.counter[1] + 0.05, 4.4, 1.5], on: 'action', at: [P.counter[0], P.counter[1] + 0.6], r: 1.2, label: 'Counter', run: talk }] : [];
  return { name: o.name || ROOM[kind].name, layout: L, npcs: [...(K ? [{ ...K, talk }] : []), ...(o.npcs || [])], events: [...ev1, ...(o.events || [])], chests: o.chests || [], signs: o.signs || [], monsters: o.monsters || [], exits: [...(out ? [{ rect: L.gates.south.rect, to: out[0], at: out[1], face: out[2] || 'down' }] : []), ...(o.exits || [])], trade: { at: P.counter || K && K.at, goods, forge: forge && { make: forge.make, upgrade: forge.upgrade }, inn: inn && { price: inn.price } } };
}
/* ───────── 소리 엔진 ─────────
   악기 소리를 미리 계산해 샘플로 만들고(피아노·하프·현악·플루트·금관·합창·첼레스타…),
   멜로디와 코드 진행만 적으면 화음·반주·베이스·타악기를 붙여 연주한다. 모두 울림(리버브)을 거친다 */
let ac = null, sndOn = true, musOn = true; 
/* 플레이어가 설정에서 고른 것. 이 기기에 남는다 */
const PREF = (() => { try { return JSON.parse(localStorage.getItem('dot-rpg-kit-prefs')) || {}; } catch (e) { return {}; } })(), setPref = (k, v) => { PREF[k] = v; try { localStorage.setItem('dot-rpg-kit-prefs', JSON.stringify(PREF)); } catch (e) { } };
const VOL = { music: 0.8, sfx: 0.9, amb: 0.7, ...PREF.vol }, AU = {};
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function audioGraph(c) { // 마스터 → 압축기, 공용 리버브
  const o = { c }, comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3.5; comp.attack.value = 0.008; comp.release.value = 0.22; o.master = c.createGain(); o.master.gain.value = 0.8; const lim = c.createWaveShaper(), cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = (i / 512 - 1) * 1.5, a = Math.abs(x); cv[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.27 * Math.tanh((a - 0.7) / 0.27)); } lim.curve = cv; const pre = c.createGain(); pre.gain.value = 1 / 1.5; o.master.connect(comp).connect(pre).connect(lim).connect(c.destination);
  const L = Math.floor(c.sampleRate * 2.6), ir = c.createBuffer(2, L, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0, sd = 9871 + ch * 777; for (let i = 0; i < L; i++) { sd = (sd * 16807) % 2147483647; const t = i / L, n = sd / 1073741823.5 - 1, k = 0.75 - t * 0.62; lp += (n - lp) * k; d[i] = lp * Math.pow(1 - t, 2.4) * Math.exp(-t * 3.2) * (i < c.sampleRate * 0.012 ? 0 : 1); } for (const [ms, g] of [[17, .5], [29, .38], [43, .3], [61, .22]]) d[Math.floor((ms + ch * 5) * c.sampleRate / 1000)] += g; }
  o.rev = c.createConvolver(); o.rev.buffer = ir; o.wet = c.createGain(); o.wet.gain.value = 0.5; o.rev.connect(o.wet).connect(o.master); for (const k of ['music', 'sfx', 'amb']) { o[k] = c.createGain(); o[k].gain.value = VOL[k]; o[k].connect(o.master); const s = o[k + 'Rev'] = c.createGain(); s.gain.value = VOL[k]; s.connect(o.rev); } return o;
}
function wake() { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); Object.assign(AU, audioGraph(ac)); } catch (e) { ac = null; return; } if (ac.state !== 'running') ac.resume().catch(() => { }); }
const live = () => ac && ac.state === 'running';
function setVol(k, v) { VOL[k] = v; if (ac) { AU[k].gain.setTargetAtTime(v, ac.currentTime, 0.05); AU[k + 'Rev'].gain.setTargetAtTime(v, ac.currentTime, 0.05); } }

/* ── 악기: 한 음을 배열로 계산한다 ── */
const SR = 32000; let rs = 1; const rnd = () => (rs = (rs * 16807) % 2147483647) / 1073741823.5 - 1;
function table(harm) { const N = 2048, t = new Float32Array(N + 1); harm.forEach((a, h) => { if (!a) return; const w = 6.283185307 * (h + 1) / N, p = h * h * 0.7; for (let i = 0; i <= N; i++) t[i] += a * Math.sin(w * i + p); }); let m = 0; for (const v of t) m = Math.max(m, Math.abs(v)); for (let i = 0; i <= N; i++) t[i] /= m; return t; }
function ensemble(f, sec, tb, voices, det, vib, atk, seed, bright) { // 여러 명이 함께 내는 소리(스테레오)
  const n = SR * sec | 0, out = [new Float32Array(n), new Float32Array(n)]; rs = seed; for (let v = 0; v < voices; v++) { const c = (v / (voices - 1 || 1) - 0.5) * 2 * det + rnd() * det * 0.3; let ph = Math.abs(rnd()) * 2048; const vr = vib[0] * (1 + rnd() * 0.12), vp = rnd() * 3, base = f * Math.pow(2, c / 1200) * 2048 / SR, l = 0.5 + (v % 2 ? 0.34 : -0.34) * (0.4 + v / voices), r = 1 - l; for (let i = 0; i < n; i++) { const t = i / SR, k = vib[1] * Math.min(1, Math.max(0, (t - 0.25) * 2)); ph += base * (1 + k * Math.sin(6.2832 * vr * t + vp)); if (ph >= 2048) ph -= 2048; const j = ph | 0, q = ph - j; let s = tb[j] + (tb[j + 1] - tb[j]) * q; if (bright) { const b = Math.min(1, t / bright[1]) * (1 - Math.min(0.45, t * 0.16)); s = s * (1 - b) + (bright[0][j] + (bright[0][j + 1] - bright[0][j]) * q) * b; } out[0][i] += s * l; out[1][i] += s * r; } }
  const g = 1 / Math.sqrt(voices), a = atk * SR; for (let i = 0; i < n; i++) { const e = g * (i < a ? Math.sin(i / a * 1.5708) : 1) * Math.min(1, (n - i) / (SR * 0.3)); out[0][i] *= e; out[1][i] *= e; } return out;
}
function partials(f, sec, P, noise = 0) { const n = SR * sec | 0, o = new Float32Array(n); for (const [r, a, d, det = 0] of P) { const fr = f * r + det; if (fr > SR * 0.45) continue; const w = 6.283185307 * fr / SR, k = 2 * Math.cos(w), dc = Math.exp(-1 / (d * SR)); let y1 = -Math.sin(w), y2 = -Math.sin(2 * w), e = a; for (let i = 0; i < n; i++) { const y = k * y1 - y2; y2 = y1; y1 = y; o[i] += y * e; e *= dc; } } if (noise) { let lp = 0; rs = 77; for (let i = 0; i < SR * 0.03; i++) { lp += (rnd() - lp) * 0.35; o[i] += lp * noise * (1 - i / (SR * 0.03)); } } for (let i = 0; i < 90; i++) o[i] *= i / 90; for (let i = 0; i < 1500; i++) o[n - 1 - i] *= i / 1500; return [o]; }
function string(f, sec, damp, bright, body) { // 뜯는 현 (카플러스-스트롱)
  const n = SR * sec | 0, o = new Float32Array(n), P = SR / f - 0.5, N = Math.floor(P), fr = 1 - (P - N), b = new Float32Array(N + 2); rs = 4242 + N; let lp = 0; for (let i = 0; i <= N; i++) { lp += (rnd() - lp) * bright; b[i] = lp; } const pk = Math.floor(N * 0.18), c = b.slice(); for (let i = 0; i <= N; i++) b[i] = c[i] - 0.75 * c[(i + N + 1 - pk) % (N + 1)]; let i0 = 0, last = 0, b1 = 0, b2 = 0; const L = N + 1; for (let i = 0; i < n; i++) { const j = (i0 + 1) % L, v = b[i0] * (1 - fr) + b[j] * fr, y = damp * (0.5 * v + 0.5 * last); last = v; b[i0] = y; i0 = j; b1 += (v - b1) * 0.09; b2 += (b1 - b2) * 0.05; o[i] = v + (b1 - b2) * body; } let m = 0; for (let i = 0; i < 6000; i++) m = Math.max(m, Math.abs(o[i])); for (let i = 0; i < n; i++) o[i] *= 0.8 / m * Math.min(1, (n - i) / 2000); return [o];
}
const HM = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1)); const cap = (f, n) => Math.max(2, Math.min(n, Math.floor(14000 / f)));
const formant = (f, F) => HM(cap(f, 40), h => { let a = 0; for (const [c, w, g] of F) a += g * Math.exp(-(((h * f - c) / w) ** 2)); return a / Math.pow(h, 0.35) + (h === 1 ? 0.25 : 0); });
/* 이름: [만드는 법, 음 간격(반음), 음량, 울림, 지속 악기 여부, 놓을 때 길이] */
const INST = {
  piano: { n: 'Piano', step: 4, vol: 0.55, rev: 0.28, rel: 0.35, make: f => { const P = [], B = 0.00035, k = Math.pow(220 / f, 0.45); for (let h = 1; h < cap(f, 13); h++) { const r = h * Math.sqrt(1 + B * h * h), a = Math.pow(h, -1.15) * (h % 7 === 0 ? 0.3 : 1), d = 2.1 * k / (1 + h * 0.34); P.push([r, a * 0.6, d, 0.12 * h], [r, a * 0.4, d * 1.8, -0.17 * h]); } return partials(f, Math.min(3.4, 2.6 * k + 0.8), P, 0.35).map(o => { for (let i = 0; i < o.length; i++) o[i] *= 0.5; return o; }); } },
  epiano: { n: 'Electric piano', step: 4, vol: 0.5, rev: 0.3, rel: 0.3, make: f => { const n = SR * 2.6 | 0, o = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR, e = Math.exp(-t * 1.5); o[i] = Math.sin(6.2832 * f * t + 1.5 * Math.exp(-t * 3) * Math.sin(6.2832 * f * t)) * e * 0.7 + Math.sin(6.2832 * f * 14 * t) * Math.exp(-t * 22) * (f < 900 ? 0.05 : 0); if (i < 80) o[i] *= i / 80; } return [o]; } },
  harp: { n: 'Harp', step: 3, vol: 0.62, rev: 0.45, rel: 0.9, make: f => string(f, 2.8, f > 500 ? 0.9985 : 0.997, 0.42, 1.2) },
  guitar: { n: 'Guitar', step: 3, vol: 0.6, rev: 0.25, rel: 0.25, make: f => string(f, 2.4, 0.9955, 0.62, 2.6) },
  oud: { n: 'Oud', step: 3, vol: 0.62, rev: 0.28, rel: 0.2, make: f => string(f, 1.5, 0.988, 0.8, 3.2) },
  celesta: { n: 'Celesta', step: 4, vol: 0.36, rev: 0.5, rel: 0.8, make: f => partials(f, 2.6, [[1, .8, .75], [2.003, .16, .5], [3.98, .22, .28], [6.7, .06, .1]], 0.08) },
  bell: { n: 'Bell', step: 5, vol: 0.3, rev: 0.65, rel: 1.4, make: f => partials(f, 3.8, [[0.5, .25, 1.6], [1, .6, 1.3], [1.19, .28, .9], [1.51, .2, .8], [2.01, .35, .7], [2.74, .16, .4], [4.1, .1, .2]], 0.05) },
  flute: { n: 'Concert flute', step: 4, vol: 0.42, rev: 0.42, rel: 0.14, hold: 1, make: f => { const o = ensemble(f, 4, table([1, .42, .16, .07, .03, .015]), 1, 0, [5.1, 0.0052], 0.06, 91); let a = 0, b = 0; rs = 313; const w = Math.min(0.6, f / SR * 5); for (let i = 0; i < o[0].length; i++) { const x = rnd(); a += (x - a) * w; b += (a - b) * w; const n = (a - b) * (0.16 + 0.5 * Math.exp(-i / 1400)); o[0][i] = o[0][i] * 1.3 + n; o[1][i] = o[1][i] * 1.3 + n; } return o; } },
  ocarina: { n: 'Ocarina', step: 4, vol: 0.44, rev: 0.45, rel: 0.12, hold: 1, make: f => ensemble(f, 4, table([1, .08, .12, .02, .03]), 1, 0, [4.7, 0.006], 0.045, 17) },
  violin: { n: 'Violin', step: 4, vol: 0.34, rev: 0.42, rel: 0.2, hold: 1, make: f => ensemble(f, 4, table(HM(cap(f, 26), h => Math.pow(h, -1.05) * (1 + 0.9 * Math.exp(-(((h * f - 1100) / 500) ** 2)) + 0.8 * Math.exp(-(((h * f - 2800) / 700) ** 2))))), 2, 5, [5.6, 0.0062], 0.09, 29) },
  strings: { n: 'Strings', step: 5, vol: 0.34, rev: 0.5, rel: 0.5, hold: 1, make: f => ensemble(f, 4.6, table(HM(cap(f, 18), h => Math.pow(h, -1.35) * (1 + 0.5 * Math.exp(-(((h * f - 900) / 600) ** 2))))), 6, 11, [5.1, 0.0035], 0.22, 53) },
  cello: { n: 'Cello', step: 5, vol: 0.42, rev: 0.4, rel: 0.25, hold: 1, make: f => ensemble(f, 4.4, table(HM(cap(f, 24), h => Math.pow(h, -1.15) * (1 + 1.1 * Math.exp(-(((h * f - 420) / 230) ** 2)) + 0.6 * Math.exp(-(((h * f - 1500) / 500) ** 2))))), 2, 4, [5.0, 0.0055], 0.11, 61) },
  brass: { n: 'Brass', step: 4, vol: 0.34, rev: 0.45, rel: 0.16, hold: 1, make: f => ensemble(f, 3.6, table(HM(cap(f, 7), h => Math.pow(h, -1.7))), 3, 7, [5, 0.0028], 0.045, 71, [table(HM(cap(f, 20), h => Math.pow(h, -0.85) * (1 + Math.exp(-(((h * f - 1200) / 700) ** 2))))), 0.09]) },
  choir: { n: 'Choir', step: 5, vol: 0.34, rev: 0.65, rel: 0.6, hold: 1, make: f => ensemble(f, 4.6, table(formant(f, [[620, 190, 1], [1080, 230, .55], [2650, 420, .2]])), 6, 14, [5.0, 0.005], 0.3, 83) },
  bass: { n: 'Double bass', step: 4, vol: 0.8, rev: 0.12, rel: 0.12, make: f => { const o = string(f, 2.2, 0.9945, 0.3, 2.2)[0], w = 6.2832 * f / SR; for (let i = 0; i < o.length; i++) o[i] = o[i] * 0.45 + Math.sin(w * i) * Math.exp(-i / SR * 1.7) * 0.6 * Math.min(1, i / 160); return [o]; } }
};
/* 타악기 */
const burst = (sec, fn) => { const n = SR * sec | 0, o = new Float32Array(n); rs = 1234; for (let i = 0; i < n; i++) o[i] = fn(i / SR, i); for (let i = 0; i < 400; i++) o[n - 1 - i] *= i / 400; return [o]; }; const hp = c => { let l = 0; return x => { l += (x - l) * c; return x - l; }; }, lpf = c => { let l = 0; return x => l += (x - l) * c; }; const boomv = (f0, f1, d, s) => t => Math.sin(6.2832 * (f1 * t + (f0 - f1) * s * (1 - Math.exp(-t / s)))) * Math.exp(-t / d);
const DRUM = { kick: [.5, 0.75, () => { const b = boomv(130, 46, .16, .03); return burst(.5, t => b(t) + rnd() * Math.exp(-t * 400) * .25); }], snare: [.3, .4, () => { const h = hp(.25), b = boomv(260, 180, .06, .02); return burst(.32, t => h(rnd()) * Math.exp(-t * 15) * .6 + b(t) * .5); }], hat: [.12, .2, () => { const h = hp(.75); return burst(.09, t => h(rnd()) * Math.exp(-t * 60)); }], shaker: [.1, .2, () => { const h = hp(.6); return burst(.11, t => h(rnd()) * Math.sin(Math.min(1, t * 22) * 3.14) * .8); }], timpani: [.5, .8, () => { const a = boomv(82, 73.4, .8, .05), b = boomv(120, 110, .4, .05), l = lpf(.08); return burst(1.7, t => a(t) * .8 + b(t) * .35 + l(rnd()) * Math.exp(-t * 40)); }], dum: [.3, .6, () => { const a = boomv(150, 88, .2, .025), l = lpf(.2); return burst(.6, t => a(t) + l(rnd()) * Math.exp(-t * 90) * .7); }], tak: [.3, .4, () => { const a = boomv(520, 400, .035, .01), h = hp(.3); return burst(.16, t => a(t) * .6 + h(rnd()) * Math.exp(-t * 70) * .5); }], tamb: [.3, .2, () => { const h = hp(.8); return burst(.28, t => h(rnd()) * (Math.exp(-t * 14) * .5 + Math.exp(-t * 90)) * (.7 + .3 * Math.sin(t * 900))); }], cymbal: [.6, .35, () => { const h = hp(.55); return burst(2.2, t => h(rnd()) * Math.exp(-t * 2.2) * Math.min(1, t * 60) * .7); }], tom: [.4, .6, () => { const a = boomv(190, 105, .19, .04); return burst(.6, t => a(t)); }], block: [.35, .35, () => { const a = boomv(1250, 1080, .03, .01), b = boomv(1900, 1800, .015, .01); return burst(.12, t => a(t) + b(t) * .4); }] };
const smp = {}; // 만들어 둔 샘플
const toBuf = (c, A2) => { const b = c.createBuffer(A2.length, A2[0].length, SR); A2.forEach((d, i) => b.copyToChannel(d, i)); return b; };
function zoneOf(inst, m) { const s = INST[inst].step; return Math.round(m / s) * s; }
function getSmp(c, key) { if (smp[key]) return smp[key]; const [i, z] = key.split(':'); return smp[key] = toBuf(c, z === undefined ? DRUM[i][2]() : INST[i].make(mtof(+z))); }
/* 한 음 연주: bus = {dry, wet} */
function playNote(o, bus, inst, m, at, dur, vel, pan = 0) { const I = INST[inst], z = zoneOf(inst, m), key = inst + ':' + z, buf = smp[key] || (o.sync ? getSmp(o.c, key) : null); if (!buf) return; const c = o.c, s = c.createBufferSource(), g = c.createGain(), t = Math.max(at, c.currentTime); s.buffer = buf; s.playbackRate.value = Math.pow(2, (m - z) / 12); const v = I.vol * vel, end = t + dur; g.gain.setValueAtTime(v, t); if (I.hold) { g.gain.setValueAtTime(v, Math.max(t, end - 0.03)); g.gain.linearRampToValueAtTime(0, end + I.rel); } else { g.gain.setValueAtTime(v, end + I.rel * 0.4); g.gain.linearRampToValueAtTime(0, end + I.rel * 0.4 + I.rel); } let out = g; s.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; } out.connect(bus.dry); const w = c.createGain(); w.gain.value = I.rev; out.connect(w).connect(bus.wet); s.start(t); s.stop(end + I.rel * 1.5 + 0.05); }
function playDrum(o, bus, k, at, vel, rate = 1, pan = 0) { const buf = smp[k] || (o.sync ? getSmp(o.c, k) : null); if (!buf) return; const c = o.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = DRUM[k][1] * vel; let out = g; s.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; } out.connect(bus.dry); const w = c.createGain(); w.gain.value = DRUM[k][0]; out.connect(w).connect(bus.wet); s.start(Math.max(at, c.currentTime)); }

/* ── 악보 ──
   멜로디: 한 글자 = 8분음표, 띄어쓰기 = 마디. 1~7 음계, ' 위 옥타브, , 아래 옥타브, # 반음 올림, - 이어짐, . 쉼표
   코드: 마디마다 음계 번호. M을 붙이면 장화음 */
const SC = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], hij: [0, 1, 4, 5, 7, 8, 10] };
const BGM = {
  town: { name: 'Lantern Village', bpm: 98, root: 62, sc: 'maj', A: ['1 5 6 3 4 1 2 5', "5-3-1-35 5---4-32 3-1-6,-13 5---3--- 6-6-1'-65 5-3---12 4-4-6-54 2-----5,-"], B: ['4 5 3 6 2 5 1 1', "1'---7-6- 7---5-5- 5-4-3-5- 1'---6--- 6-6-5-4- 5-4-3-2- 1---3-2- 1-------"], lead: ['flute', 'violin'], arp: ['guitar', 'pick'], pad: 'strings', bass: 'half', drum: 'soft' },
  town_night: { from: 'town', name: 'Night in Lantern Village', bpm: 76, lead: ['celesta', 'ocarina'], arp: ['harp', 'slow'], pad: 'choir', bass: 'long', drum: null },
  field: { name: 'Country road', bpm: 126, root: 60, sc: 'maj', A: ['1 1 4 1 6 4 2 5', "1--35--- 3--23--- 4--56-5- 5---3--- 6--71'--- 6-5-4--- 4--32-4- 5-------"], B: ['6 4 1 5 6 4 5 1', "1'---7-6- 6---5-4- 5-3-5-1'- 7-----5- 1'---2'-1'- 6-4-6-1'- 7-5-6-7- 1'-------"], lead: ['ocarina', 'brass'], arp: ['guitar', 'strum'], pad: 'strings', bass: 'walk', drum: 'march' },
  forest: { name: 'Deep forest', bpm: 80, root: 57, sc: 'dor', A: ['1 4 1 4 3 7 4 1', "5---3-4- 4---6--- 5-4-3-1- 1---4--- 3---5-7- 2'---7--- 6-5-4-6- 5-------"], B: ['3 4 1 7 3 4 5 1', "7---5-3- 6---4--- 5---3-1- 2-4-7--- 5-7-3'--- 1'---6--- 5-4-2--- 1-------"], lead: ['flute', 'cello'], arp: ['harp', 'roll'], pad: 'strings', bass: 'long', drum: 'shake' },
  cave: { name: 'Dripping cave', bpm: 64, root: 52, sc: 'min', A: ['1 6 1 6 4 6 5 5', "5-----3- 3-----1- 5-----7- 6------- 4-----1'- 3'---1'--- 2'------- 7-------"], B: ['4 1 6 5 4 3 5 1', "1'---6--- 5---3--- 1---3-6- 5------- 6---4--- 3---5-7- 7---2'--- 1'-------"], lead: ['bell', 'celesta'], oct: 1, arp: ['harp', 'drip'], pad: 'choir', bass: 'long', drum: null },
  dark: { name: 'Shade', bpm: 74, root: 50, sc: 'min', A: ['1 1 6 6 4 4 5M 5M', "1---3--- 2-3-1--- 6---5-3- 1------- 4---6--- 5-4-1--- 5---4-2- 7#,-------"], B: ['6 7 1 1 4 1 5M 1', "3-6-1'--- 2'---7--- 3'---2'-1'- 5------- 4-6-1'--- 5---3--- 7#---2'--- 1'-------"], lead: ['cello', 'violin'], arp: ['strings', 'pulse'], pad: 'choir', bass: 'low', drum: 'timp' },
  snow: { name: 'Snowflakes', bpm: 104, root: 65, sc: 'maj', bar: 6, A: ['1 3 4 1 2 5 1 5', "5---3- 7---5- 6---1'- 5----- 4-5-6- 7---5- 3---2- 2-----"], B: ['6 3 4 1 4 3 2 1', "1'---3'- 7---5- 6-7-1'- 5----- 6---4- 5---3- 4---2- 1-----"], lead: ['celesta', 'violin'], arp: ['harp', 'waltz'], pad: 'strings', bass: 'waltz', drum: 'sleigh' },
  desert: { name: 'Sandstorm', bpm: 104, root: 57, sc: 'hij', A: ['1 1 2 1 1 7 2 1', "1-2-3-43 2-3-1--- 4-5-6-54 3-4-5--- 5-6-5-43 2-4-7-6- 6-5-4-2- 1-------"], B: ['4 1 4 1 2 2 7 1', "1'---6-4- 5---3--- 6-5-4-6- 5------- 2'-1'-6--- 4-6-5-4- 2---4-2- 1-------"], lead: ['oud', 'flute'], arp: ['oud', 'drone'], pad: 'strings', bass: 'half', drum: 'hand' },
  castle: { name: 'Royal hall', bpm: 90, root: 60, sc: 'maj', A: ['1 4 5 1 6 2 5 1', "1-.15--- 6---4-6- 5-.52'--- 3'-2'-1'--- 1'-.1'6--- 4-5-6-4- 5---7--- 1'-------"], B: ['4 5 3 6 4 5 1 5', "6-.61'--- 7-.75--- 5---3-5- 6---1'--- 6-5-4-6- 5-6-7-2'- 1'------- 5-------"], lead: ['brass', 'violin'], arp: ['strings', 'pulse'], pad: 'strings', bass: 'half', drum: 'royal' },
  home: { name: 'Warm home', bpm: 92, root: 64, sc: 'maj', bar: 6, A: ['1 6 4 5 1 6 2 5', "3---5- 3---1- 4-5-6- 5----- 3-4-5- 1'---6- 4---2- 5-----"], B: ['4 1 2 5 4 1 5 1', "6---1'- 5---3- 4---6- 5---2- 6-7-1'- 5---3- 2---7,- 1-----"], lead: ['piano', 'flute'], arp: ['guitar', 'waltz'], pad: 'strings', bass: 'waltz', drum: null },
  battle: { name: 'Clash', bpm: 152, root: 50, sc: 'min', A: ['1 1 6 7 1 1 4 5M', "1-1-3-5- 5-4-3-1- 6-6-1'-6- 7---2'--- 3'-2'-1'-5- 5-3-4-5- 6-4-6-1'- 7#---5---"], B: ['6 7 1 3 6 7 5M 5M', "1'---3'--- 2'---7--- 1'-5-1'-3'- 5---7--- 6-1'-3'--- 4'---2'--- 7#-5-7#-2'- 5-------"], lead: ['brass', 'violin'], arp: ['strings', 'drive'], pad: 'strings', bass: 'drive', drum: 'battle' },
  boss: { name: 'Giant shadow', bpm: 144, root: 48, sc: 'min', A: ['1 1 7 7 6 6 5M 5M', "1-5-1'-5- 3'---2'-1'- 2'-7-4-7- 7---2'--- 1'-6-3-6- 3'---1'--- 7#-5-2-5- 7#---2'---"], B: ['4 1 4 1 6 7 5M 1', "4'---1'-6- 5-3'-1'-5- 6-1'-4'--- 3'-2'-1'--- 3'---1'--- 4'---2'--- 5'-4'-2'-7#- 1'-------"], lead: ['brass', 'choir'], arp: ['strings', 'drive'], pad: 'choir', bass: 'drive', drum: 'boss' },
  city: { name: 'City after midnight', bpm: 74, root: 65, sc: 'maj', A: ['6 2 5 1 6 2 5 1', "3---5-3- 2---1--- 7,---2-5- 3------- 3---5-6- 1'---6--- 5---3-2- 1-------"], B: ['4 5 3 6 2 5 1 1', "6---5-4- 5---7--- 5---3-1- 6,---1--- 4---6-1'- 7---5--- 3------- --------"], lead: ['epiano', 'flute'], arp: ['piano', 'slow'], pad: 'strings', bass: 'half', drum: 'soft' },
  sad: { name: 'Farewell', bpm: 66, root: 57, sc: 'min', A: ['1 5 6 3 4 1 4 5M', "5---3-2- 2---7,--- 1-2-3-6- 5------- 4-5-6-4- 5---3--- 6-5-4-3- 2-------"], B: ['6 3 4 1 6 3 5M 1', "1'---7-6- 7---5--- 6-5-4-6- 5------- 3'---2'-1'- 7---5--- 5-4-2-7#,- 1-------"], lead: ['piano', 'cello'], arp: ['piano', 'slow'], pad: 'strings', bass: 'long', drum: null },
  victory: { name: 'Victory', bpm: 124, root: 60, sc: 'maj', A: ['1 4 5 1 6 4 5 1', "1-1-3-5- 6---1'--- 7-6-5-7- 1'---5--- 6-1'-3'--- 1'-6-4-6- 5-6-7-2'- 1'-------"], B: ['4 5 1 6 2 5 1 1', "6-6-1'--- 7-5-2'--- 3'---1'-5- 6---1'--- 4-6-2'--- 7---5--- 1'------- 1'-------"], lead: ['brass', 'violin'], arp: ['strings', 'pulse'], pad: 'strings', bass: 'walk', drum: 'royal' },
  festival: { name: 'Festival night', bpm: 134, root: 62, sc: 'maj', A: ['1 5 1 4 1 5 5 1', "5-5-3-5- 2-5-7--- 1'-1'-5-3- 4-6-1'--- 5-6-5-3- 2-3-4-2- 5-4-2-7,- 1-------"], B: ['4 1 5 1 4 1 2 5', "6-1'-6-4- 5---3--- 7-6-5-2- 3---5--- 1'-1'-6-4- 5-3-1--- 4-4-6-2- 5-------"], lead: ['violin', 'flute'], arp: ['guitar', 'strum'], pad: 'strings', bass: 'walk', drum: 'dance' },
  mystery: { name: 'Secret of the stars', bpm: 72, root: 59, sc: 'dor', A: ['1 4 3 7 1 4 5 1', "1---5--- 4-6-1'--- 7---5-3- 2-------  3---1'--- 6---4--- 2---5-7- 1'-------"], B: ['3 7 4 1 3 4 7 1', "5---7-3'- 2'------- 1'---6-4- 5------- 7---3'--- 1'---6--- 7---2'--- 1'-------"], lead: ['epiano', 'choir'], arp: ['celesta', 'roll'], pad: 'choir', bass: 'long', drum: null }
};
/* 반주 모양: [8분음표 자리, 화음에서 몇 번째 음, 세기] */
const ARP = { pick: [[0, 0, 1], [1, 2, .6], [2, 3, .75], [3, 2, .55], [4, 1, .85], [5, 2, .55], [6, 4, .75], [7, 2, .55]], roll: [[0, 0, 1], [1, 1, .7], [2, 2, .75], [3, 3, .8], [4, 4, .9], [5, 5, .7], [6, 4, .6], [7, 2, .55]], slow: [[0, 0, .9], [2, 2, .7], [4, 3, .8], [6, 4, .6]], strum: [[0, 'c', 1], [2, 'c', .55], [3, 'u', .5], [5, 'u', .55], [6, 'c', .75], [7, 'u', .4]], waltz: [[0, 0, .9], [2, 'c', .6], [4, 'c', .5]], pulse: [[0, 'c', .8], [2, 'c', .55], [4, 'c', .7], [6, 'c', .55]], drive: [[0, 0, 1], [1, 0, .6], [2, 2, .75], [3, 0, .6], [4, 3, .9], [5, 0, .6], [6, 2, .75], [7, 1, .7]], drip: [[1, 4, .7], [4, 5, .5], [6, 3, .55]], drone: [[0, 0, .9], [3, 2, .5], [4, 0, .7], [6, 2, .55], [7, 3, .45]] };
const BASS = { half: [[0, 0, 3.4, 1], [4, 2, 3.4, .8]], long: [[0, 0, 7.6, .8]], low: [[0, 0, 5, 1], [6, 0, 1.6, .7]], walk: [[0, 0, 1.8, 1], [2, 1, 1.8, .7], [4, 2, 1.8, .85], [6, 1, 1.8, .7]], waltz: [[0, 0, 4, 1]], drive: [[0, 0, .9, 1], [1, 0, .8, .7], [2, 0, .8, .8], [3, 0, .8, .7], [4, 0, .9, .95], [5, 0, .8, .7], [6, 2, .8, .8], [7, 2, .8, .75]] };
const BEAT = { soft: [[0, 'dum', .45], [2, 'shaker', .6], [3, 'shaker', .35], [4, 'dum', .3], [6, 'shaker', .6], [7, 'shaker', .35]], march: [[0, 'kick', .55], [2, 'snare', .28], [3, 'snare', .16], [4, 'kick', .5], [6, 'snare', .34], [7, 'snare', .18], [0, 'tamb', .3], [4, 'tamb', .3]], shake: [[0, 'dum', .3], [3, 'shaker', .4], [5, 'block', .25], [7, 'shaker', .4]], timp: [[0, 'timpani', .8], [3, 'timpani', .3], [6, 'timpani', .45]], sleigh: [[0, 'tamb', .4], [2, 'tamb', .22], [4, 'tamb', .22]], hand: [[0, 'dum', .8], [1, 'tak', .35], [3, 'tak', .6], [4, 'dum', .65], [6, 'tak', .6], [7, 'tak', .35], [2, 'shaker', .4], [5, 'shaker', .4]], royal: [[0, 'timpani', .55], [2, 'snare', .22], [4, 'timpani', .4], [6, 'snare', .25], [7, 'snare', .18]], battle: [[0, 'kick', .8], [1, 'hat', .4], [2, 'snare', .55], [3, 'hat', .4], [4, 'kick', .75], [5, 'kick', .5], [6, 'snare', .6], [7, 'hat', .5]], boss: [[0, 'timpani', .9], [0, 'kick', .8], [2, 'tom', .5], [3, 'tom', .6], [4, 'snare', .65], [5, 'kick', .6], [6, 'tom', .6], [7, 'tom', .7]], dance: [[0, 'kick', .6], [1, 'tamb', .4], [2, 'snare', .35], [3, 'tamb', .4], [4, 'kick', .55], [5, 'tamb', .4], [6, 'snare', .4], [7, 'block', .4]] };
function parseTune(s, bar) { const o = [], notes = []; for (const m of s.matchAll(/([1-7])(#?)([',]?)|([-.])/g)) { if (m[1]) { const n = { d: +m[1] - 1, s: m[2] ? 1 : 0, o: m[3] === "'" ? 1 : m[3] === ',' ? -1 : 0, l: 1 }; o.push(n); notes.push(n); } else { if (m[4] === '-' && notes.length && o.length) { let i = o.length - 1; while (i >= 0 && o[i] === 0) i--; if (i >= 0 && o[i]) o[i].l++; } o.push(m[4] === '-' ? 0 : null); } } return o; }
const GAIN = { town_night: 1.15, field: .82, forest: 1.1, cave: 1.3, dark: .85, battle: .78, boss: .62, sad: 1.25, victory: .8, festival: .82, mystery: 1.25 }; for (const k in GAIN) if (BGM[k]) BGM[k].gain = GAIN[k];
function prepSong(id) { let b = BGM[id]; if (b.ok) return b; if (b.from) { const f = prepSong(b.from), n = { ...b }; Object.assign(b, { ...f, ...n }); } b.bar = b.bar || 8; b.oct = b.oct || 0; b.sec = ['A', 'B'].map(k => { const [c, m] = b[k]; return { ch: c.trim().split(/\s+/).map(x => ({ d: parseInt(x) - 1, M: x.includes('M') })), m: parseTune(m, b.bar) }; }); b.form = b.form || [0, 0, 1, 0]; b.ok = true; return b; }
const deg = (b, d, o = 0) => { const n = Math.floor(d / 7); return b.root + SC[b.sc][d - n * 7] + 12 * (n + o); };
function chordOf(b, c) { const r = deg(b, c.d) - (c.d > 3 ? 12 : 0), T1 = [0, 2, 4].map(i => deg(b, c.d + i) - (c.d > 3 ? 12 : 0)); if (c.M) T1[1] = r + 4, T1[2] = r + 7; return [...T1, T1[0] + 12, T1[1] + 12, T1[2] + 12]; }
/* 8분음표 한 칸을 예약한다. o = 그래프, bus = 이 곡의 통로 */
function playStep(o, bus, b, i, at) {
  const st = 30 / b.bpm, len = b.bar * 8, tot = len * b.form.length, k = i % tot, si = k / len | 0, sec = b.sec[b.form[si]], p = k % len, bi = p / b.bar | 0, q = p % b.bar, ch = chordOf(b, sec.ch[bi]), rep = si, B2 = b.form[si] === 1, hum = () => (Math.random() - 0.5) * 0.014, sw = q % 2 ? (b.swing || 0) * st : 0, t = at + sw, dyn = [0.88, 1, 1.06, 1][si % 4] * (0.94 + 0.12 * Math.sin((bi + q / b.bar) / 8 * 3.14));
  const n = sec.m[p]; if (n) { const m = deg(b, n.d, n.o + 1 + b.oct) + n.s, I = b.lead[B2 ? 1 : 0], d = st * n.l; playNote(o, bus, I, m, t + hum(), d * 0.96, (q === 0 ? 1 : q % 4 === 0 ? 0.92 : 0.84) * dyn, -0.08); if (rep > 0 && n.l > 1) { let h = null; for (const c of ch) for (const oc of [0, 12, 24]) { const v = c + oc; if (v < m - 2 && v > m - 10 && (h === null || v > h)) h = v; } if (h !== null) playNote(o, bus, rep === 1 ? 'strings' : b.lead[B2 ? 0 : 1], h, t + hum(), d * 0.94, 0.42 * dyn, 0.28); } }
  if (q === 0 && b.pad) { const v = ch.slice(1, 4); v.forEach((m, j) => playNote(o, bus, b.pad, m, t, st * b.bar * 0.98, (rep === 0 ? 0.42 : 0.56) * dyn, (j - 1) * 0.45)); if (rep === 3 || B2) playNote(o, bus, 'cello', ch[0] - (ch[0] > 55 ? 12 : 0), t, st * b.bar * 0.96, 0.35 * dyn, 0.2); }
  if (b.arp) for (const [a, x, v] of ARP[b.arp[1]]) if (a === q) { const I = b.arp[0], pn = 0.3, vv = v * 0.62 * dyn, short = b.arp[1] === 'drive' || b.arp[1] === 'pulse' ? st * 0.55 : st * 2; if (x === 'c' || x === 'u') { const L = (x === 'u' ? ch.slice(2, 5).reverse() : ch.slice(0, 4)); L.forEach((m, j) => playNote(o, bus, I, m, t + j * 0.014, short, vv * 0.62, pn)); } else playNote(o, bus, I, ch[x], t + hum(), short, vv, pn); }
  for (const [a, x, l, v] of BASS[b.bass] || []) if (a === q) { let m = [ch[0], ch[1], ch[2]][x] - 12; while (m > 50) m -= 12; while (m < 33) m += 12; playNote(o, bus, 'bass', m, t, st * l * 0.92, v * 0.8 * dyn); }
  if (b.drum && !(rep === 0 && bi < 2 && i < len)) { for (const [a, k2, v] of BEAT[b.drum]) if (a === q) playDrum(o, bus, k2, t + hum() * 0.5, v * dyn * (0.9 + Math.random() * 0.2), 1, k2 === 'hat' || k2 === 'shaker' ? 0.35 : k2 === 'tak' || k2 === 'tamb' ? -0.3 : 0); if (bi === 7 && q >= b.bar - 3 && b.drum !== 'timp' && b.drum !== 'sleigh') playDrum(o, bus, { hand: 'tak', battle: 'tom', boss: 'tom', royal: 'snare', march: 'snare' }[b.drum] || 'shaker', t, 0.3 + (q - b.bar + 3) * 0.1); if (p === 0 && i > 0 && /battle|boss|royal|march|dance/.test(b.drum)) playDrum(o, bus, 'cymbal', t, 0.5); }
}
function songKeys(id) { const b = prepSong(id), K2 = new Set(), add = (I, m) => K2.add(I + ':' + zoneOf(I, m)); for (const [si, s] of b.sec.entries()) { for (const n of s.m) if (n) { const m = deg(b, n.d, n.o + 1 + b.oct) + n.s; add(b.lead[si], m); for (let k = 3; k < 10; k += 3) { add('strings', m - k); add(b.lead[1 - si], m - k); } } for (const c of s.ch) { const ch = chordOf(b, c); if (b.pad) ch.slice(1, 4).forEach(m => add(b.pad, m)); add('cello', ch[0] - (ch[0] > 55 ? 12 : 0)); if (b.arp) ch.forEach(m => add(b.arp[0], m)); for (const x of ch.slice(0, 3)) { let m = x - 12; while (m > 50) m -= 12; while (m < 33) m += 12; add('bass', m); } } } if (b.drum) { for (const d of BEAT[b.drum]) K2.add(d[1]); for (const d of ['cymbal', 'tom', 'snare', 'shaker', 'tak']) K2.add(d); } return [...K2]; }
/* ── 곡 바꾸기: 샘플을 틈틈이 만들고, 준비되면 부드럽게 이어 준다 ── */
const mus = { id: null, cur: null }, songVol = {}; const jobs = []; let jobT = 0;
function pump() { jobT = 0; if (!ac || !jobs.length) return; const t0 = performance.now(); while (jobs.length && performance.now() - t0 < 5) getSmp(ac, jobs.shift()); if (jobs.length) jobT = setTimeout(pump, 14); }
const want = (keys, first) => { const n = keys.filter(k => !smp[k] && !jobs.includes(k)); first ? jobs.unshift(...n) : jobs.push(...n); if (!jobT) jobT = setTimeout(pump, 10); };
function playMusic(id) { if (id && !BGM[id]) id = null; if (mus.id === id) return; mus.id = id; const c = mus.cur; mus.cur = null; if (c) { if (c.el) { let v = c.el.volume; const t = setInterval(() => { v -= 0.08; if (v <= 0) { c.el.pause(); clearInterval(t); } else c.el.volume = v; }, 60); } else if (ac) { for (const g of [c.bus.dry, c.bus.wet]) { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, 0.28); } setTimeout(() => { c.bus.dry.disconnect(); c.bus.wet.disconnect(); }, 2600); } } if (id && BGM[id].file) return; if (id) { prepSong(id); if (ac) { jobs.length = 0; want(songKeys(id), true); } } }
function startSong() { const b = BGM[mus.id]; if (b.file) { const e = new Audio(b.file); e.loop = true; e.volume = VOL.music * 0.8; e.play().catch(() => { }); mus.cur = { el: e, b }; return; } const bus = { dry: ac.createGain(), wet: ac.createGain() }; for (const g of [bus.dry, bus.wet]) { g.gain.value = 0.0001; g.gain.setTargetAtTime(b.gain || 1, ac.currentTime, 0.35); } bus.dry.connect(AU.music); bus.wet.connect(AU.musicRev); mus.cur = { b, bus, i: 0, t: ac.currentTime + 0.12 }; }
function tickMusic() { if (!live() || !mus.id) return; if (!musOn) { if (mus.cur && mus.cur.el) mus.cur.el.pause(); return; } const b = BGM[mus.id]; if (!mus.cur) { if (!b.file) { const K2 = songKeys(mus.id), miss = K2.filter(k => !smp[k]); if (miss.length) { want(miss, true); if (miss.length > K2.length * 0.3) return; } } startSong(); } const c = mus.cur; if (c.el) { if (c.el.paused) c.el.play().catch(() => { }); c.el.volume = VOL.music * 0.8; return; } if (c.t < ac.currentTime - 0.4) c.t = ac.currentTime + 0.06; while (c.t < ac.currentTime + 0.35) { playStep(AU, c.bus, c.b, c.i, c.t); c.i++; c.t += 30 / c.b.bpm; } }
setInterval(tickMusic, 90);

/* ── 효과음: 여러 층을 겹치고 울림을 준다 ── */
const sbus = () => ({ dry: AU.sfx, wet: AU.sfxRev });
function tone(f, d, type, v, to, at = 0, wet = 0.2) { if (!live()) return; const o = ac.createOscillator(), g = ac.createGain(), q = ac.createBiquadFilter(), t = ac.currentTime + at; q.type = 'lowpass'; q.frequency.value = Math.min(9000, f * 6 + 600); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(q).connect(g).connect(AU.sfx); if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w).connect(AU.sfxRev); } o.start(t); o.stop(t + d + 0.02); }
let nbuf = null; const noiseBuf = () => { if (!nbuf) { nbuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const a = nbuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } return nbuf; };
function noise(d, v, f, at = 0, o = {}) { if (!live()) return; const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(), t = ac.currentTime + at; s.buffer = noiseBuf(); s.loop = true; q.type = o.type || 'bandpass'; q.Q.value = o.q || 0.8; q.frequency.setValueAtTime(f, t); if (o.to) q.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.atk || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(q).connect(g).connect(AU.sfx); const w = ac.createGain(); w.gain.value = o.wet === undefined ? 0.22 : o.wet; g.connect(w).connect(AU.sfxRev); s.start(t, Math.random()); s.stop(t + d + 0.02); }
const N1 = (I, m, at, d, v, p) => { if (live()) { getSmp(ac, I + ':' + zoneOf(I, m)); playNote(AU, sbus(), I, m, ac.currentTime + at, d, v, p); } }, D1x = (k, v, r = 1, at = 0) => { if (live()) { getSmp(ac, k); playDrum(AU, sbus(), k, ac.currentTime + at, v, r); } }, run1 = (I, ms, gap, d, v) => ms.forEach((m, i) => N1(I, m, i * gap, d, v * (0.8 + 0.2 * i / ms.length), (i / ms.length - 0.5) * 0.5));
const R2 = (a = 0.06) => 1 + (Math.random() - 0.5) * a * 2;
const SFX = {
  select: ['Select', () => { D1x('block', .7, 1.25); }], ok: ['Confirm', () => { D1x('block', .3, 1.1); N1('celesta', 84, 0, .1, .45); N1('celesta', 88, .06, .2, .5); }], cancel: ['Cancel', () => { D1x('block', .3, .7); N1('epiano', 60, 0, .1, .3); }],
  swing: ['Swing', () => { noise(.2, 1, 700 * R2(), 0, { to: 3200, q: 1.4, atk: .05, wet: .12 }); noise(.12, .16, 5200, .05, { type: 'highpass' }); }], flurry: ['Quick cuts', () => { for (let i = 0; i < 4; i++) { noise(.1, .9, (900 + i * 160) * R2(), i * .1, { to: 3600, q: 1.5, atk: .03, wet: .1 }); noise(.06, .14, 5600, i * .1 + .03, { type: 'highpass' }); } }], slam: ['Slam', () => { D1x('kick', .9, .7); D1x('tom', .8, .6, .01); noise(.35, .8, 320, 0, { to: 90, type: 'lowpass', wet: .25 }); noise(.16, .5, 2600, 0, { to: 900, q: .7 }); tone(1800, .25, 'triangle', .04, 900, .01, .3); }], punch: ['Punch', () => { D1x('tom', .8, 1.05 * R2()); D1x('kick', .5, 1.3); noise(.07, .8, 1300, 0, { q: .5 }); }], jabs: ['Quick punches', () => { for (let i = 0; i < 6; i++) { D1x('tom', i === 5 ? .9 : .45, (i === 5 ? .9 : 1.3 + (i & 1) * .15) * R2(), i * .075); noise(.05, .55, 1500 + i * 80, i * .075, { q: .6 }); } }], palm: ['Force', () => { noise(.5, .7, 300, 0, { to: 1500, q: 1, atk: .08, wet: .3 }); tone(150, .4, 'sine', .16, 320, 0, .3); D1x('kick', .6, .8, .06); }], arrows: ['Arrows', () => { for (let i = 0; i < 9; i++) { const t = i * .12 + Math.random() * .05; noise(.16, .32, 3800 * R2(), t, { to: 1400, q: 2, atk: .02 }); D1x('block', .2, .8 + Math.random() * .5, t + .14); } }],
  hit: ['Impact', () => { D1x('tom', .75, 1.25 * R2()); noise(.09, .9, 1900, 0, { q: .6 }); noise(.2, .3, 420, .01, { type: 'lowpass' }); tone(2300 * R2(), .09, 'triangle', .035); }], hurt: ['Damage', () => { D1x('dum', .9, .8); noise(.16, .5, 900, 0, { to: 260 }); N1('cello', 45, 0, .16, .7); }], kill: ['Defeat', () => { D1x('kick', .8, 1.1); noise(.5, .55, 1500, 0, { to: 180, q: .5, wet: .5 }); N1('harp', 72, .05, .3, .5); N1('harp', 65, .11, .4, .5); }],
  coin: ['Coin', () => { tone(2489, .3, 'sine', .13, 0, 0, .5); tone(3322, .45, 'sine', .15, 0, .07, .5); tone(6640, .12, 'sine', .015, 0, .07); }], item: ['Obtain', () => { run1('harp', [67, 71, 74, 79, 83, 86], .06, .5, .75); N1('celesta', 91, .36, .8, .6); N1('strings', 67, .02, .9, .5); }], heal: ['Recover', () => { run1('harp', [62, 66, 69, 74, 78, 81], .07, .7, .6); N1('choir', 74, .05, .9, .55); noise(.8, .05, 6000, 0, { atk: .3, wet: .6 }); }], level: ['Level up', () => { for (const [m, t, d] of [[60, 0, .14], [64, .14, .14], [67, .28, .14], [72, .42, .9]]) { N1('brass', m, t, d, .75); N1('brass', m - 5, t, d, .45); } run1('harp', [72, 76, 79, 84, 88, 91], .05, .6, .5); N1('strings', 64, .42, 1, .6); D1x('timpani', .7, 1.2, .42); D1x('cymbal', .5, 1, .42); }], quest: ['Quest chime', () => { N1('strings', 60, 0, 1.3, .6); N1('strings', 67, 0, 1.3, .5); for (const [m, t] of [[67, 0], [72, .16], [76, .32], [79, .48]]) N1('piano', m, t, .8, .7); N1('bell', 84, .5, 1, .5); }],
  door: ['Door', () => { noise(.35, .28, 260, 0, { q: 7, to: 420, atk: .1 }); D1x('dum', .7, .7, .3); D1x('block', .3, .5, .3); }], chest: ['Chest', () => { noise(.25, .2, 320, 0, { q: 6, to: 620, atk: .06 }); D1x('dum', .6, .9, .2); run1('celesta', [79, 83, 86, 91], .08, .6, .5); noise(.7, .05, 7000, .2, { atk: .2, wet: .6 }); }], fire: ['Blaze', () => { noise(.75, .75, 380, 0, { to: 1500, q: .4, atk: .06, wet: .35 }); noise(.5, .16, 3600, .05, { atk: .12 }); D1x('kick', .5, .8); for (let i = 0; i < 5; i++) noise(.02, .25, 2500 + i * 500, .12 + Math.random() * .4); }], ice: ['Ice', () => { run1('celesta', [96, 91, 98, 88, 95], .035, .5, .55); noise(.35, .28, 6500, 0, { type: 'highpass', wet: .5 }); for (let i = 0; i < 4; i++) tone(2600 + Math.random() * 2600, .14, 'sine', .035, 0, i * .04, .6); }], thunder: ['Lightning', () => { noise(.06, 1, 4200, 0, { q: .3 }); noise(1.6, .9, 190, .03, { to: 60, type: 'lowpass', wet: .7 }); D1x('timpani', .9, .7, .03); noise(.25, .4, 2200, .08, { q: .4 }); }], boom: ['Explosion', () => { D1x('kick', .75, .6); D1x('timpani', .6, .6); noise(1.1, .8, 900, 0, { to: 70, type: 'lowpass', wet: .5 }); noise(.3, .3, 3000); }],
  jump: ['Jump', () => { tone(240, .16, 'triangle', .1, 520, 0, .1); noise(.1, .12, 900); }], alert: ['Alert', () => { N1('violin', 81, 0, .09, .7); N1('violin', 88, .1, .22, .8); D1x('tak', .5); }], save: ['Save', () => { run1('bell', [72, 79, 84], .16, .9, .6); N1('choir', 67, 0, 1.2, .5); }], warp: ['Move', () => { noise(1, .3, 400, 0, { to: 5000, q: 3, atk: .4, wet: .7 }); run1('harp', [60, 64, 67, 71, 74, 78, 81, 86], .055, .5, .55); N1('choir', 72, .1, .9, .6); }], step: ['Footstep', () => footstep('grass')], page: ['Bookshelf', () => noise(.16, .6, 2800, 0, { to: 1200, atk: .04, wet: .1 })], drink: ['Drink', () => { for (let i = 0; i < 3; i++) tone(300 + i * 40, .08, 'sine', .3, 520, i * .13, .1); }], rock: ['Rumble', () => { D1x('tom', .9, .6); noise(.4, .7, 300, 0, { type: 'lowpass', to: 90 }); }], buzz: ['Phone vibration', () => { for (const t of [0, .32]) { tone(148, .22, 'square', .09, 142, t, .05); noise(.2, .18, 300, t, { q: 3 }); } }], horn: ['Car horn', () => { for (const f of [392, 494]) tone(f, .55, 'sawtooth', .07, f * .985, 0, .5); }], type: ['Typing', () => { for (let i = 0; i < 7; i++) noise(.025, .32, 2400 + Math.random() * 1400, i * .085 + Math.random() * .04, { q: 2 }); }], notice: ['Notice window', () => { N1('celesta', 79, 0, .3, .6); N1('celesta', 86, .09, .5, .7); tone(1760, .25, 'sine', .03, 0, .09, .5); }], rewind: ['Rewind', () => { noise(1.6, .25, 2600, 0, { to: 300, q: 4, atk: .5, wet: .5 }); for (let i = 0; i < 14; i++) D1x('block', .35, 1.5 - i * .05, i * .11); run1('celesta', [91, 88, 84, 79, 76, 72, 67, 64], .17, .35, .5); }], splash: ['Water', () => { noise(.4, .45, 1400, 0, { to: 500, atk: .02, wet: .4 }); for (let i = 0; i < 4; i++) tone(500 + Math.random() * 700, .07, 'sine', .05, 1300, .08 + i * .05); }],
  gust: ['Gust', () => { noise(.9, .7, 500 * R2(), 0, { to: 2600, q: 1.1, atk: .18, wet: .35 }); noise(.7, .35, 1800, .15, { to: 500, q: 1.6, atk: .1 }); }], quake: ['Earthquake', () => { D1x('timpani', .9, .5); noise(1.3, 1, 140, 0, { to: 50, type: 'lowpass', atk: .05, wet: .4 }); for (let i = 0; i < 6; i++) { D1x('tom', .5, .5 + Math.random() * .3, i * .11); noise(.12, .3, 500 + Math.random() * 500, .05 + i * .1); } }], meteor: ['Meteor', () => { noise(.45, .6, 2400, 0, { to: 300, q: 1.2, atk: .2, wet: .4 }); tone(900, .42, 'sawtooth', .04, 160, 0, .3); D1x('kick', .9, .5, .41); D1x('timpani', .8, .5, .42); noise(1.3, 1, 700, .41, { to: 60, type: 'lowpass', wet: .55 }); }], zap: ['Electric zap', () => { for (let i = 0; i < 5; i++) { noise(.05, .7, 3200 + Math.random() * 2500, i * .085, { q: .5 }); tone(1400 + Math.random() * 1400, .06, 'square', .05, 300, i * .085); } noise(.5, .25, 900, .1, { to: 200 }); }], dark: ['Dark magic', () => { noise(1, .4, 1200, 0, { to: 150, q: 3, atk: .25, wet: .6 }); N1('cello', 38, 0, .9, .6); N1('choir', 51, .05, .9, .5); tone(220, .8, 'sine', .07, 70, .1, .5); }], blink: ['Blink', () => { noise(.22, .5, 900, 0, { to: 6000, q: 2.5, atk: .08, wet: .5 }); tone(500, .18, 'sine', .09, 1900, 0, .5); N1('celesta', 91, .12, .3, .4); }], guard: ['Barrier', () => { run1('celesta', [72, 79, 84, 91], .05, .6, .5); tone(1320, .6, 'sine', .05, 0, .1, .7); N1('bell', 79, 0, .7, .45); }], power: ['Battle cry', () => { N1('brass', 55, 0, .2, .8); N1('brass', 62, .14, .6, .85); N1('brass', 58, .14, .6, .6); D1x('timpani', .8, .9, .14); noise(.5, .35, 400, .1, { to: 1600, atk: .1 }); }], lull: ['Lullaby', () => { for (const [m, t] of [[79, 0], [76, .2], [72, .4], [74, .6], [67, .85]]) N1('celesta', m, t, .7, .55); N1('choir', 60, 0, 1.3, .35); }]
};
const sfx = k => { if (sndOn && live() && SFX[k]) SFX[k][1](); };
const FOOT = { grass: [1500, .09, .11], stone: [900, .05, .16], wood: [340, .07, .3], sand: [2600, .1, .08], snow: [3300, .12, .1], water: [1100, .16, .16] };
function footstep(k) { const [f, d, v] = FOOT[k] || FOOT.grass; noise(d, v * 0.8, f * R2(.15), 0, { q: .7, wet: AU.cave ? .5 : .06, atk: k === 'snow' ? .02 : .004 }); if (k === 'stone' || k === 'wood') D1x('dum', k === 'wood' ? .16 : .09, (k === 'wood' ? 1.3 : 1.9) * R2()); }
const footKind = id => /snow|ice/.test(id) ? 'snow' : /sand|ash/.test(id) ? 'sand' : /wood|bridge|tatami|carpet/.test(id) ? 'wood' : /shallow/.test(id) ? 'water' : /grass|dirt|farm|mud/.test(id) ? 'grass' : 'stone';
/* 말소리: 인물마다 높이가 다른 부드러운 소리 */
function blip(p) { if (!live()) return; const o = ac.createOscillator(), g = ac.createGain(), a = ac.createBiquadFilter(), t = ac.currentTime; o.type = 'sawtooth'; o.frequency.setValueAtTime(p * R2(.05), t); o.frequency.linearRampToValueAtTime(p * R2(.08), t + .05); a.type = 'bandpass'; a.frequency.value = 500 + Math.random() * 900; a.Q.value = 2.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.13, t + .012); g.gain.linearRampToValueAtTime(0, t + .06); o.connect(a).connect(g).connect(AU.sfx); o.start(t); o.stop(t + .07); }
/* ── 환경음: 물소리, 바람, 비, 새, 풀벌레, 불, 물방울 ── */
const amb = { L: null, t: 0, ev: 0 }; function ambLoop(f, type, q) { const s = ac.createBufferSource(), a = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf(); s.loop = true; a.type = type; a.frequency.value = f; a.Q.value = q || 0.7; g.gain.value = 0; s.connect(a).connect(g).connect(AU.amb); s.start(0, Math.random()); return { g: g.gain, f: a.frequency }; }
function ambTone(f, d, v, to, at, type = 'sine') { const o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(), t = ac.currentTime + at; if (p.pan) p.pan.value = amb.pan; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * 0.3); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g).connect(p).connect(AU.amb); const w = ac.createGain(); w.gain.value = 0.6; p.connect(w).connect(AU.ambRev); o.start(t); o.stop(t + d + 0.02); }
/* s = {water, wind, rain, fire: 0~1, birds, bugs, drips: 참/거짓} */
function tickAmb(dt, s) { if (!live()) return; if (!amb.L) amb.L = { water: ambLoop(620, 'bandpass', .5), water2: ambLoop(2100, 'bandpass', .8), wind: ambLoop(320, 'lowpass', 1), rain: ambLoop(3800, 'highpass', .3), fire: ambLoop(420, 'lowpass', .6) }; amb.t += dt; const T0 = ac.currentTime, k = 0.4, W0 = Math.sin(amb.t * 0.37) * 0.5 + Math.sin(amb.t * 0.83) * 0.3 + 1, on = sndOn ? 1 : 0, A2 = amb.L; A2.water.g.setTargetAtTime(on * s.water * 0.16 * (0.9 + 0.1 * W0), T0, k); A2.water2.g.setTargetAtTime(on * s.water * 0.045 * W0, T0, k); A2.wind.g.setTargetAtTime(on * s.wind * 0.13 * W0, T0, k); A2.wind.f.setTargetAtTime(240 + 170 * W0, T0, k); A2.rain.g.setTargetAtTime(on * s.rain * 0.1, T0, k); A2.fire.g.setTargetAtTime(on * s.fire * 0.16, T0, k); if (!on) return; if (s.fire > 0.1 && Math.random() < dt * 9 * s.fire) noise(.015, .12 * s.fire, 1800 + Math.random() * 2600, 0, { wet: .05 }); amb.ev -= dt; if (amb.ev > 0) return; amb.pan = Math.random() * 1.6 - 0.8; if (s.birds) { const f = 2300 + Math.random() * 1700, n = 2 + (Math.random() * 4 | 0), up = Math.random() > 0.5 ? 1.25 : 0.8; for (let i = 0; i < n; i++) ambTone(f * R2(.05), .07 + Math.random() * .06, .035, f * up, i * (.1 + Math.random() * .05)); amb.ev = 1.5 + Math.random() * 4.5; } else if (s.bugs) { const f = 4100 + Math.random() * 500; for (let i = 0; i < 4; i++) ambTone(f, .035, .014, f * 1.01, i * .06, 'triangle'); amb.ev = 0.5 + Math.random() * 1.1; } else if (s.drips) { const f = 700 + Math.random() * 900; ambTone(f, .09, .07, f * 2.1, 0); amb.ev = 1.2 + Math.random() * 3.5; } else amb.ev = 1; }
/* ───────── 광원과 후처리 캐시 ───────── */
let B, bg, RAW, rg, SH, sg, LM, lg, EM, eg, D1, d1g, D2, d2g, B1, b1g, B2, b2g, RB, rbg, dofMask, vig, rays;
function radial(r, stops) { const [c, g] = surf(r * 2, r * 2), q = g.createRadialGradient(r, r, 0, r, r, r); for (const [o, k] of stops) q.addColorStop(o, k); g.fillStyle = q; g.fillRect(0, 0, r * 2, r * 2); return c; }
const LIGHT = radial(72, [[0, 'rgba(255,226,164,1)'], [0.25, 'rgba(255,204,136,.78)'], [0.6, 'rgba(255,168,104,.28)'], [1, 'rgba(255,140,90,0)']]);
const GLOW = radial(20, [[0, 'rgba(255,196,110,.6)'], [0.3, 'rgba(255,146,56,.26)'], [1, 'rgba(255,130,70,0)']]);
const FLY = radial(7, [[0, 'rgba(210,255,140,.8)'], [0.35, 'rgba(150,230,110,.25)'], [1, 'rgba(110,200,110,0)']]), FLYB = radial(15, [[0, 'rgba(236,255,170,.95)'], [0.16, 'rgba(200,250,130,.5)'], [0.5, 'rgba(140,220,110,.16)'], [1, 'rgba(110,200,110,0)']]);
const HOLE = radial(30, [[0, 'rgba(0,0,0,1)'], [0.65, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
const PUFF = [3, 4, 5, 6].map((r, i) => { const p = new Px(r * 2 + 2, r * 2 + 2); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const dx = x - r, dy = y - r, d = Math.hypot(dx, dy); if (d < r - 0.2) p.set(x, y, dx + dy < -r * 0.35 ? [250, 244, 236] : dx + dy > r * 0.6 ? [176, 168, 190] : [218, 210, 216]); } return p.canvas(); });
const CLOUD = (() => { // 이어 붙는 구름 그림자
  const n = 256, [c, g] = surf(n, n), im = g.createImageData(n, n), P = 4, val = (x, y, f, s) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), m = q => ((q % f) + f) % f; return (hash(m(X), m(Y), s) * (1 - a) + hash(m(X + 1), m(Y), s) * a) * (1 - b) + (hash(m(X), m(Y + 1), s) * (1 - a) + hash(m(X + 1), m(Y + 1), s) * a) * b; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = val(x / n * P, y / n * P, P, 1) * 0.62 + val(x / n * P * 2, y / n * P * 2, P * 2, 2) * 0.26 + val(x / n * P * 5, y / n * P * 5, P * 5, 3) * 0.12, o = (y * n + x) * 4; im.data[o] = 30; im.data[o + 1] = 40; im.data[o + 2] = 90; im.data[o + 3] = clampf((v - 0.52) / 0.1) * 255; }
  g.putImageData(im, 0, 0); return c;
})();
/* ───────── 엔진: 화면 ───────── */
const $ = id => document.getElementById(id);
const FX = { grade: 1, lights: 1, shadow: 1, bloom: 1, dof: 1, water: 1, particles: 1, rays: 1, clouds: 1, vignette: 1, leaves: 1 }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* 플레이어용 그래픽 단계: 2 높음, 1 보통, 0 낮음. 등불·날씨·색은 이야기에 쓰이므로 어느 단계에서도 남긴다 */
const GFX_OFF = [['dof', 'bloom', 'leaves', 'rays', 'clouds', 'water', 'shadow'], ['dof', 'bloom', 'leaves'], []]; let gfx = 2; function setGfx(n) { gfx = n; for (const k of GFX_OFF[0]) FX[k] = GFX_OFF[n].includes(k) ? 0 : 1; } setGfx([0, 1, 2].includes(PREF.gfx) ? PREF.gfx : 2);
let topPad = 0, view, vg, W = 180, H = 380, SCL = 6, M = null, STO = null, T = 0, mode = 0, flow = !calm, FORE = []; const cam = { x: 0, y: 0, ox: 0, oy: 0, tgt: null, shake: 0 };
const hueCache = {}; function lightOf(h) { if (!h) return LIGHT; if (hueCache[h]) return hueCache[h]; const c = { lava: '255,120,50', blue: '120,200,255', pink: '255,150,200', teal: '130,255,190', violet: '190,130,255', cool: '190,225,255', green: '150,255,170' }[h] || '255,214,150'; return hueCache[h] = radial(72, [[0, `rgba(${c},1)`], [0.25, `rgba(${c},.7)`], [0.6, `rgba(${c},.22)`], [1, `rgba(${c},0)`]]); }
function buildFore() { FORE = [1, 2].map(s => { const p = new Px(96, 70), h = n => hash(n, s, 77), R = [[16, 38, 48], [24, 58, 60], [34, 80, 66], [48, 104, 68], [78, 134, 70], [118, 164, 78]], bl = []; for (let i = 0; i < 17; i++) { const a = i * 2.4, d = Math.sqrt(i / 17); bl.push([48 + Math.cos(a) * d * 33, 34 + Math.sin(a) * d * 21, 10 + h(i + 40) * 4]); } crown(p, bl, R, s); const src = p.canvas(), [half, hg] = surf(64, 47), [o, og] = surf(96, 70); hg.imageSmoothingEnabled = og.imageSmoothingEnabled = true; hg.drawImage(src, 0, 0, 64, 47); og.drawImage(half, 0, 0, 96, 70); return o; }); }
function resize() {
  const dpr = devicePixelRatio || 1, vh = innerHeight, sw = Math.min(innerWidth, Math.round(vh * 0.64)); SCL = Math.max(1, Math.round(sw * dpr / 180)); W = Math.ceil(sw * dpr / SCL); H = Math.min(640, Math.ceil(vh * dpr / SCL)); $('stage').style.width = sw + 'px'; view.width = W; view.height = H; view.style.width = W * SCL / dpr + 'px'; view.style.height = H * SCL / dpr + 'px';
  [B, bg] = surf(W, H); [RAW, rg] = surf(W, H); [SH, sg] = surf(W, H); [LM, lg] = surf(W, H); [EM, eg] = surf(W, H); [D2, d2g] = surf(W, H); [RB, rbg] = surf(W + 16, H); [D1, d1g] = surf(W >> 1, H >> 1); [B1, b1g] = surf(W >> 2, H >> 2); [B2, b2g] = surf(W >> 3, H >> 3); for (const g of [d1g, d2g, b1g, b2g]) g.imageSmoothingEnabled = true;
  topPad = Math.round(($('tabs') ? 54 : 0) * dpr / SCL); let g, q; [dofMask, g] = surf(W, H); q = g.createLinearGradient(0, 0, 0, H); for (const [o, a] of [[0, .8], [.1, .6], [.25, 0], [.77, 0], [.92, .6], [1, .8]]) q.addColorStop(o, `rgba(0,0,0,${a})`); g.fillStyle = q; g.fillRect(0, 0, W, H);
  [vig, g] = surf(W, H); q = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.hypot(W, H) * 0.56); q.addColorStop(0, 'rgba(16,14,44,0)'); q.addColorStop(1, 'rgba(16,14,44,.5)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  [rays, g] = surf(W * 2, H); g.transform(1, 0, -0.55, 1, 0, 0); for (let i = 0; i < 9; i++) { const x = i * W * 0.36 + hash(i, 5, 5) * 30, w = 10 + hash(i, 6, 5) * 26, l = H * (0.45 + hash(i, 7, 5) * 0.35); for (let k = 0; k < 4; k++) { q = g.createLinearGradient(0, 0, 0, l); q.addColorStop(0, 'rgba(255,226,170,.16)'); q.addColorStop(1, 'rgba(255,200,140,0)'); g.fillStyle = q; g.fillRect(x + k * 1.5, 0, w - k * 3, l); } }
}
/* 시간대: 시각, 곱하기 rgb, 소프트라이트 rgb·a, 등불, 그림자 kx ky a, 블룸, 갓레이, 구름 */
const KF = [[0, 76, 86, 150, 70, 90, 210, .10, 1, .5, .3, .16, .5, 0, 0], [4.6, 74, 86, 160, 70, 90, 210, .10, 1, .5, .3, .16, .5, 0, 0], [6.2, 220, 180, 196, 255, 150, 130, .22, .35, -1.1, .22, .2, .3, .5, .3], [8, 252, 242, 228, 255, 236, 200, .12, 0, -.7, .26, .3, .16, .55, .8], [12, 255, 254, 250, 255, 244, 214, .10, 0, .3, .24, .34, .14, .3, 1], [15.5, 255, 246, 226, 255, 226, 170, .14, 0, .75, .28, .34, .16, .5, .9], [17.4, 255, 218, 184, 255, 160, 90, .22, .25, 1.15, .28, .34, .26, 1, .5], [18.6, 240, 168, 168, 255, 120, 100, .20, .75, 1.35, .24, .28, .36, .7, .2], [19.8, 142, 116, 176, 170, 90, 170, .20, 1, .9, .28, .2, .46, .12, 0], [21, 82, 92, 154, 70, 90, 210, .10, 1, .5, .3, .16, .5, 0, 0], [24, 76, 86, 150, 70, 90, 210, .10, 1, .5, .3, .16, .5, 0, 0]];
const FIXED = { indoor: [0, 232, 208, 190, 255, 190, 130, .14, .5, .25, .22, .2, .3, 0, 0], cave: [0, 78, 80, 128, 90, 80, 200, .10, 1, .3, .2, .3, .5, 0, 0], night: [0, 112, 112, 168, 110, 120, 214, .12, .86, .25, .22, .24, .5, 0, 0], dark: [0, 44, 46, 84, 90, 80, 200, .08, 1, .3, .2, .3, .55, 0, 0] };
const env = new Float32Array(15); let mulCol = '', softCol = '', envKey = '';
function setEnv() { const lt = M.def.light || 'outdoor', F0 = FIXED[lt], w = G.weather || M.def.weather, key = F0 ? lt : (hourQ() + '|' + w); if (key === envKey) return; envKey = key; if (F0) for (let i = 0; i < 15; i++) env[i] = F0[i]; else { let i = 0; while (KF[i + 1][0] < G.hour) i++; const a = KF[i], b = KF[i + 1], t = (G.hour - a[0]) / (b[0] - a[0]); for (let k = 0; k < 15; k++) env[k] = a[k] + (b[k] - a[k]) * t; if (w === 'rain' || w === 'fog' || w === 'ash') { env[1] *= w === 'fog' ? .88 : .74; env[2] *= w === 'ash' ? .7 : .82; env[3] *= w === 'ash' ? .72 : .92; env[13] = 0; env[14] = 0; env[11] *= .4; env[8] = Math.max(env[8], .35); } } mulCol = `rgb(${env[1] | 0},${env[2] | 0},${env[3] | 0})`; softCol = `rgb(${env[4] | 0},${env[5] | 0},${env[6] | 0})`; }
const hourQ = () => Math.round(G.hour * 40), hourName = h => h < 4.8 || h >= 19.6 ? tr('Night') : h < 7 ? tr('Dawn') : h < 16.6 ? tr('Day') : tr('Sunset');
const wrap = (v, m) => ((v % m) + m) % m;
/* 입자 */
const NP = 60, px = new Float32Array(NP), py = new Float32Array(NP), pv = new Float32Array(NP), pp = new Float32Array(NP); for (let i = 0; i < NP; i++) { px[i] = hash(i, 1, 5) * 260; py[i] = hash(i, 2, 5) * 460; pv[i] = 0.6 + hash(i, 3, 5) * 0.8; pp[i] = hash(i, 4, 5) * 7; }
const PCOL = { petal: ['#fff0e4', '#f9c3c6', '#e693a9'], leaf: ['#f2b254', '#dc7f45', '#b4503f'], snow: ['#ffffff', '#eef7f8', '#d0e2ee'], ash: ['#8c7a7c', '#ff9a5a', '#6b5a68'], spark: ['#d8f2f4', '#f5e6ff', '#fff7c4'] };
/* 풀: 이펙트, 투사체, 숫자 */
const fxs = Array.from({ length: 64 }, () => ({ on: false, id: '', x: 0, y: 0, t: 0, s: null, fo: null, to: null })), shots = Array.from({ length: 48 }, () => ({ on: false, x: 0, y: 0, vx: 0, vy: 0, k: '', dmg: 0, mine: false, t: 0, c: null })), nums = Array.from({ length: 24 }, () => ({ on: false, x: 0, y: 0, t: 0, s: '', c: null }));
/* fo: 따라다닐 대상, late: 조금 뒤에 시작, to: 이어 줄 끝점(link 이펙트) */
function playFx(id, x, y, fo, late = 0, to = null) { if (!FXD[id]) return; if (id === 'dust') y -= 13; let f = fxs[0]; for (const q of fxs) if (!q.on) { f = q; break; } f.on = true; f.id = id; f.x = x; f.y = y; f.t = -late; f.s = to ? null : fxSheet(id); f.fo = fo || null; f.to = to; }
function popNum(v, x, y, col, big) { let f = nums[0]; for (const q of nums) if (!q.on) { f = q; break; } f.on = true; f.s = String(v); f.x = x; f.y = y; f.t = 0; f.c = digits(col); f.big = !!big; }
/* 그리기 */
let drawList = []; const actors = []; let hero = null;
function sortList() { const a = drawList; for (let i = 1; i < a.length; i++) { const e = a[i], k = e.sy; let j = i - 1; while (j >= 0 && a[j].sy > k) { a[j + 1] = a[j]; j--; } a[j + 1] = e; } }
const colOf = a => a.sheet.n > 6 || a.anim !== 'attack' && a.anim !== 'hit' ? COL0[a.anim] + a.fr : COL0.idle;
function sprPos(a) { if (a.kind === 2) { a.sx = (MCOL[a.anim][0] + a.fr) * a.sheet.w; a.syy = a.row * a.sheet.h; } else { a.sx = colOf(a) * CW; a.syy = a.row * CH; } }
/* 공격할 때 손에 든 것. 직업이 없으면 늘 검이고, 지팡이 몸은 지팡이를 이미 들고 있어 끝의 빛만 그린다 */
const NOARM = []; function armArt(a) { const own = a.sheet.id && CHARS[a.sheet.id] && holdsStaff(a.sheet.id), A = a === hero ? RULE.attack(G) : {}, k = a === hero ? A.look || (G.job || A.shot ? RULE.armsOf(ITEM[G.equip.weapon]) || ((RULE.job(G) || {}).arms || [])[0] : null) : a.arm; return k === 'fist' || k === 'none' ? NOARM : k === 'bow' ? ARMS.bow : k === 'staff' ? own ? ARMS.glow : ARMS.staff : own ? k ? WEAPON : NOARM : WEAPON; }
function drawActor(g, a) {
  if (a.hidden || a.dash && a.dash.hide || a.inv > 0 && !a.dash && (T * 16 | 0) & 1 && a.hp > 0) return; const w = a.sheet.w, h = a.sheet.h, x = Math.round(a.x) - (w >> 1) - cam.x, y = Math.round(a.y) - h + 1 - cam.y - (a.z | 0); sprPos(a); const wp = a.kind === 1 && a.anim === 'attack' && !a.bare && a.sheet.n > 6 ? armArt(a)[a.row * 4 + a.fr] : null;
  const q = a.q || 0, dw = q ? Math.round(w * (1 + q * 0.75)) : w, dh = q ? Math.round(h * (1 - q)) : h; a.dw = dw; a.dh = dh; const X = x + ((w - dw) >> 1), Y = y + h - dh;
  if (wp && a.row === 1) g.drawImage(wp, x - 12, y - 10); g.drawImage(a.sheet.c, a.sx, a.syy, w, h, X, Y, dw, dh); if (wp && a.row !== 1) g.drawImage(wp, x - 12, y - 10);
  if (a.flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a.flash * 5); g.drawImage(a.sheet.c, a.sx, a.syy, w, h, X, Y, dw, dh); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
}
function drawWater(g, full) {
  if (!M.liq) return; if (!full || !FX.water) { g.drawImage(M.liq, -16 - cam.x, -cam.y); return; }
  const rf = M.hasWater; if (rf) { rbg.setTransform(1, 0, 0, 1, 0, 0); rbg.globalCompositeOperation = 'copy'; rbg.drawImage(M.refl, 8 - cam.x, -cam.y); rbg.globalCompositeOperation = 'source-over'; for (const a of actors) { if (a.hidden || a.kind === 3) continue; const ax = M.axis(a.x, a.y); if (ax < 0) continue; sprPos(a); const w = a.sheet.w, h = a.sheet.h, fy = 2 * ax - Math.round(a.y) - 4 - cam.y; if (fy > H + 40 || fy < -40) continue; rbg.setTransform(1, 0, 0, -1, 0, 0); rbg.drawImage(a.sheet.c, a.sx, a.syy, w, h, Math.round(a.x) - (w >> 1) - cam.x + 8, -(fy + h - 1), w, h); } rbg.setTransform(1, 0, 0, 1, 0, 0); }
  for (let r = Math.max(0, -cam.y); r < H; r++) { const y = r + cam.y; if (y >= M.H) break; if (!M.row[y]) continue; const dx = Math.round(Math.sin(y * 0.55 + T * 1.9) * 1.1 + Math.sin(y * 0.21 - T * 1.1) * 1.2); g.drawImage(M.liq, 0, y, M.W + 32, 1, -16 - cam.x - dx, r, M.W + 32, 1); if (rf) { g.globalAlpha = 0.4; g.drawImage(RB, 8 + Math.round(Math.sin(y * 0.8 + T * 2.6) * 1.1), r, W, 1, 0, r, W, 1); g.globalAlpha = 1; } }
  const dusk = FX.grade && !FIXED[M.def.light] ? clampf(1 - Math.abs(G.hour - 18.3) / 1.6) : 0; if (dusk > 0 && rf) { g.globalAlpha = dusk * 0.32; g.fillStyle = '#ffacb4'; g.globalCompositeOperation = 'source-atop'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  g.fillStyle = dusk > 0.3 ? '#ffe3b0' : '#dff7ea'; for (let i = 0; i < 90; i++) { const s = Math.sin(T * (0.7 + (i % 5) * 0.16) + i * 2.4); if (s < 0.35) continue; const wx = wrap(hash(i, 1, 201) * M.W + T * 3, M.W), wy = hash(i, 2, 201) * M.H | 0, l = TID[M.ids[wy * M.W + (wx | 0)]].liquid; if (l !== 1) continue; const w = 1 + s * (2 + i % 4) | 0; g.globalAlpha = (s - 0.35) * 0.8; g.fillRect(wx - (w >> 1) - cam.x | 0, wy - cam.y, w, 1); } g.globalAlpha = 1;
}
function shadowVec(a) { let kx = env[9], ky = env[10], ka = env[11]; const n = FX.lights ? env[8] : 0; if (n > 0.2) { let b = 1e9, l = null; for (const q of M.lamps) { const d = Math.hypot(q.x - a.x, (q.y - a.y) * 1.3) * 72 / q.r; if (d < b) { b = d; l = q; } } if (b < 88) { const f = (1 - b / 88) * n, m = Math.min(1, f * 2.2), dx = (a.x - l.x) / (b + 8), dy = (a.y - l.y) / (b + 8), len = 0.45 + b / 80; kx += (dx * len - kx) * m; ky += (dy * len * 0.75 - ky) * m; ka += (0.42 * f + 0.12 - ka) * m; } } a.kx += (kx - a.kx) * 0.18; a.ky += (ky - a.ky) * 0.18; a.ka = ka; if (Math.abs(a.ky) < 0.08) a.ky = a.ky < 0 ? -0.08 : 0.08; }
function drawShadows(g) {
  sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, W, H); sg.fillStyle = '#000'; const kx = env[9], ky = env[10], sun = env[11] > 0.05;
  if (sun) for (const e of drawList) { if (e.kind || !e.sh || e.x > cam.x + W + 70 || e.x + e.w < cam.x - 70 || e.by < cam.y - 40 || e.by - 30 > cam.y + H) continue; if (e.sh === 1) { const s = 0.8; sg.setTransform(1, 0, -kx * s, -ky * s, e.x - cam.x + e.h * kx * s, e.by - 1 - cam.y + e.h * ky * s); sg.drawImage(silOf(e.o), 0, 0); } else { sg.setTransform(1, 0, 0, 1, 0, 0); const h = 44, sd = kx > 0 ? 1 : -1, x = e.bx - cam.x, y = e.by - cam.y, r = x + sd * e.foot / 2, l = x - sd * e.foot / 2, ox = h * kx, oy = h * ky; sg.beginPath(); sg.moveTo(l, y); sg.lineTo(l + ox, y + oy); sg.lineTo(r + ox, y + oy); sg.lineTo(r + ox, y - 36 + oy); sg.lineTo(r, y - 36); sg.lineTo(r, y); sg.fill(); } }
  for (const a of actors) { if (a.hidden) continue; const w = a.sheet.w, h = a.sheet.h; if (a.x < cam.x - 60 || a.x > cam.x + W + 60 || a.y < cam.y - 40 || a.y > cam.y + H + 60) continue; if (a.kind === 3 || a.z > 6 || a.fly) { sg.setTransform(1, 0, 0, 1, 0, 0); const x = Math.round(a.x) - cam.x, y = Math.round(a.y) - cam.y, r = a.kind === 3 ? 4 : w >> 2; sg.fillRect(x - r + 2, y - 2, r * 2 - 4, 4); sg.fillRect(x - r, y - 1, r * 2, 2); continue; } shadowVec(a); sprPos(a); const s = 0.9, hh = h - 2; sg.setTransform(1, 0, -a.kx * s, -a.ky * s, Math.round(a.x) - (w >> 1) - cam.x + hh * a.kx * s, Math.round(a.y) - 1 - cam.y + hh * a.ky * s); sg.globalAlpha = Math.min(1, a.ka / Math.max(0.1, env[11])); sg.drawImage(a.sheet.sil, a.sx, a.syy, w, hh, 0, 0, w, hh); sg.globalAlpha = 1; }
  sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#1b1c52'; sg.fillRect(0, 0, W, H); g.globalAlpha = Math.min(0.6, Math.max(0.2, env[11]) * 1.15); g.drawImage(SH, 0, 0); g.globalAlpha = 1;
}
function drawScene(g, full) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#0e0c1c'; g.clearRect(0, 0, W, H); drawWater(g, full); g.drawImage(M.ground, -cam.x, -cam.y); g.globalCompositeOperation = 'destination-over'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  let i0 = 0; for (; i0 < drawList.length && drawList[i0].sy < 0; i0++) { const e = drawList[i0]; if (!e.hidden) g.drawImage(e.o.frames ? e.o.frames[(T * e.rate | 0) % e.o.frames.length] : e.o.c, e.x - cam.x, e.y - cam.y); }
  if (full && FX.shadow) drawShadows(g); else { g.fillStyle = 'rgba(27,28,82,.32)'; for (const a of actors) { if (a.hidden) continue; const r = a.sheet.w >> 2, x = Math.round(a.x) - cam.x, y = Math.round(a.y) - cam.y; g.fillRect(x - r, y - 3, r * 2, 4); g.fillRect(x - r - 2, y - 2, r * 2 + 4, 2); } }
  const em = full && FX.lights && env[8] > 0.02; if (em) { eg.globalCompositeOperation = 'source-over'; eg.clearRect(0, 0, W, H); }
  layFx(); flushFx(g, FLOOR); drawTrails(g);
  for (let i = i0; i < drawList.length; i++) { const e = drawList[i]; if (fxK < fxLay.length) flushFx(g, e.sy); if (e.hidden) continue;
    if (e.kind) { const x = Math.round(e.x) - cam.x, y = Math.round(e.y) - cam.y; if (x < -40 || x > W + 40 || y < -20 || y > H + 70) continue; drawActor(g, e); if (fxDrew) { xg.globalCompositeOperation = 'destination-out'; xg.drawImage(e.sheet.sil, e.sx, e.syy, e.sheet.w, e.sheet.h, x - (e.sheet.w >> 1), y - e.sheet.h + 1 - (e.z | 0), e.sheet.w, e.sheet.h); } if (em) { eg.globalCompositeOperation = 'destination-out'; eg.drawImage(e.sheet.sil, e.sx, e.syy, e.sheet.w, e.sheet.h, x - (e.sheet.w >> 1), y - e.sheet.h + 1 - (e.z | 0), e.sheet.w, e.sheet.h); } continue; }
    const x = e.x - cam.x + (e.jig > 0 ? ((T * 30 | 0) & 1) * 2 - 1 : 0), y = e.y - cam.y; if (x > W || y > H || x + e.w < 0 || y + e.h < 0) continue; const o = e.o, f = o.frames ? (T * e.rate | 0) % o.frames.length : 0; if (e.a < 1) g.globalAlpha = e.a; g.drawImage(o.frames ? o.frames[f] : o.c, x, y); g.globalAlpha = 1; if (fxDrew && x < fxBox[2] && y < fxBox[3] && x + e.w > fxBox[0] && y + e.h > fxBox[1]) { xg.globalCompositeOperation = 'destination-out'; xg.globalAlpha = e.a < 1 ? e.a : 1; xg.drawImage(silOf(o), x, y); xg.globalAlpha = 1; }
    if (em) { eg.globalCompositeOperation = 'destination-out'; eg.drawImage(silOf(o), x, y); const gl = o.glow ? o.glow[f] : o.g; if (gl) { eg.globalCompositeOperation = 'source-over'; eg.drawImage(gl, x, y); } } }
  flushFx(g, Infinity); if (!full) drawFx(g);
}
/* 이펙트는 밝기 조절을 안 받게 따로 한 장(XL)에 모았다가 마지막에 덮는다. 대신 깊이 순서대로 쌓는다:
   뒤에 있는 겹을 먼저 찍고, 그보다 앞에 선 인물과 물건은 자기 모양만큼 파낸 다음, 앞의 겹을 찍는다 */
let XL = null, xg = null, fxDrew = false, fxK = 0; const fxLay = [], fxBox = [0, 0, 0, 0];
function layFx() {
  if (!XL || XL.width !== W || XL.height !== H) { XL = mk(W, H); xg = cx(XL); } else if (fxDrew) { xg.globalCompositeOperation = 'source-over'; xg.globalAlpha = 1; xg.clearRect(0, 0, W, H); }
  fxLay.length = 0; fxK = 0; fxDrew = false; fxBox[0] = W; fxBox[1] = H; fxBox[2] = fxBox[3] = 0;
  const put = (id, x, foot, f, a) => { for (const b of fxBand[id]) fxLay.push({ d: b.d === FLOOR ? FLOOR : foot + b.d, b, f, x: Math.round(x - FXD[id].w / 2) + b.x - cam.x, y: Math.round(foot - FXD[id].gy) + b.y - cam.y, a }); };
  for (const f of fxs) if (f.on && f.t >= 0) { const D = FXD[f.id], x = f.fo ? f.fo.x : f.x, y = f.fo ? f.fo.y : f.y + 14; if (f.to) { const ty = f.to.sheet ? f.to.y : f.to.y + 14; fxLay.push({ d: Math.min(y, ty) + 1, to: f, x: x - cam.x, y: y - 14 - cam.y, X: f.to.x - cam.x, Y: ty - 14 - cam.y }); continue; } fxSheet(f.id); put(f.id, x, y, Math.min(D.n - 1, f.t * D.fps | 0), D.alpha || 1); }
  if (G && G.buff && G.hp > 0 && hero) for (const k in G.buff) if (G.buff[k].guard > 0 && G.buff[k].age > 0.6) { const D = FXD.barrier_loop; fxSheet('barrier_loop'); put('barrier_loop', hero.x, hero.y, (T * D.fps | 0) % D.n, G.buff[k].t < 2 && (T * 6 | 0) & 1 ? 0.25 : 0.6); }
  for (const s of shots) if (s.on) fxLay.push({ d: s.y + 12, s });
  if (fxLay.length > 1) fxLay.sort((a, b) => a.d - b.d);
}
function flushFx(g, sy) { for (; fxK < fxLay.length && fxLay[fxK].d <= sy; fxK++) { const q = fxLay[fxK], b = q.b;
  if (q.s) { const s = q.s, z = s.c.height; g.drawImage(s.c, ((T * 10 | 0) & 1) * z, 0, z, z, Math.round(s.x) - z / 2 - cam.x, Math.round(s.y) - z / 2 - cam.y, z, z); continue; }
  if (b && (q.x > W || q.y > H || q.x + b.w < 0 || q.y + b.h < 0)) continue; xg.globalCompositeOperation = 'source-over'; fxDrew = true;
  if (q.to) { FXD[q.to.id].link(xg, q.x, q.y, q.X, q.Y, q.to.t); fxBox[0] = fxBox[1] = 0; fxBox[2] = W; fxBox[3] = H; continue; }
  xg.globalAlpha = q.a; xg.drawImage(b.c, q.f * b.w, 0, b.w, b.h, q.x, q.y, b.w, b.h); xg.globalAlpha = 1; fxBox[0] = Math.min(fxBox[0], q.x); fxBox[1] = Math.min(fxBox[1], q.y); fxBox[2] = Math.max(fxBox[2], q.x + b.w); fxBox[3] = Math.max(fxBox[3], q.y + b.h); } }
function drawFx(g) { if (fxDrew) g.drawImage(XL, 0, 0); }
function lit(i, s) { return calm ? 1 : 0.95 + 0.05 * Math.sin(T * 9 + s * 3.1 + i) * Math.sin(T * 5.3 + i * 1.7); }
const vis = (x, y, r) => x > -r && x < W + r && y > -r && y < H + r;
function post(g) {
  const n = env[8], out = !FIXED[M.def.light], w = G.weather || M.def.weather;
  if (FX.particles) for (let i = 0; i < M.smokes.length * 9; i++) { const c = M.smokes[i % M.smokes.length], l = (T * 0.17 + i / (M.smokes.length * 9)) % 1, s = Math.min(3, l * 4.4 | 0), x = c[0] + Math.sin(l * 5 + i) * 3 + l * 22 - cam.x, y = c[1] - l * 46 - cam.y; g.globalAlpha = 0.42 * Math.min(1, l * 6) * (1 - l); g.drawImage(PUFF[s], Math.round(x) - s - 3, Math.round(y) - s - 3); } g.globalAlpha = 1;
  if (FX.clouds && env[14] > 0.02) { g.globalAlpha = env[14] * 0.2; for (let y = Math.round(-wrap(cam.y + T * 2.2, 256)); y < H; y += 256) for (let x = Math.round(-wrap(cam.x + T * 5, 256)); x < W; x += 256) g.drawImage(CLOUD, x, y); g.globalAlpha = 1; }
  if (FX.leaves && out && M.def.fore !== false && M.leafy) { g.globalAlpha = 0.9; for (let i = 0; i < 10; i++) { const left = i & 1, x = (left ? -72 : W - 30) + Math.round((left ? 0 : M.W * 0.55) - cam.x * (left ? 0.5 : 0.55) + (left ? 24 : 6)), y = Math.round(i * 104 - 60 - cam.y * 1.45 + Math.sin(T * 0.8 + i) * 1.5); if (y <= H && y > -70 && x <= W && x > -96) g.drawImage(FORE[i % 2], x, y); } g.globalAlpha = 1; }
  if (FX.grade) {
    if (FX.lights && n > 0.02) { lg.globalCompositeOperation = 'source-over'; lg.globalAlpha = 1; lg.fillStyle = mulCol; lg.fillRect(0, 0, W, H);
      const L = M.lamps; for (let i = 0; i < L.length; i++) { const q = L[i], x = q.x - cam.x, y = q.y - cam.y, r = q.r; if (!vis(x, y, r + 10)) continue; lg.globalAlpha = Math.min(1, n * 0.88 * q.k * lit(i, 1)); lg.drawImage(lightOf(q.hue), x - r, y - r * 0.86, r * 2, r * 1.64); } for (let i = 0; i < M.windows.length; i++) { const q = M.windows[i], x = q[0] - cam.x, y = q[1] - cam.y; if (!vis(x, y, 50)) continue; lg.globalAlpha = n * 0.5 * lit(i, 2); lg.drawImage(LIGHT, x - 38, y - 26, 76, 72); }
      const lv = lightOf('lava'); for (let i = 0; i < M.lava.length; i++) { const x = M.lava[i][0] - cam.x, y = M.lava[i][1] - cam.y; if (!vis(x, y, 50)) continue; lg.globalAlpha = n * 0.6; lg.drawImage(lv, x - 46, y - 40, 92, 80); }
      const hx = Math.round(hero.x) - cam.x, hy = Math.round(hero.y) - cam.y, big = G.items.lantern ? 72 : out ? 44 : 58; lg.globalAlpha = n * (G.items.lantern ? 0.62 : out ? 0.36 : 0.5); lg.drawImage(LIGHT, hx - big, hy - 14 - big * 0.88, big * 2, big * 1.76);
      for (const s of shots) if (s.on && s.k !== 'rock' && s.k !== 'web') { lg.globalAlpha = n * 0.6; lg.drawImage(LIGHT, s.x - cam.x - 26, s.y - cam.y - 26, 52, 52); } for (const f of fxs) if (f.on && f.t >= 0 && FXD[f.id].light) { const k = 1 - f.t / fxTime(f.id), r = 56 * Math.max(1, FXD[f.id].w / 70), at = f.to || f.fo || f; lg.globalAlpha = Math.max(0, n * 0.8 * k); lg.drawImage(LIGHT, at.x - cam.x - r, (at === f.fo ? at.y - 14 : at.y) - cam.y - r * 0.93, r * 2, r * 1.86); }
      g.globalCompositeOperation = 'multiply'; g.drawImage(LM, 0, 0);
    } else { g.globalCompositeOperation = 'multiply'; g.fillStyle = mulCol; g.fillRect(0, 0, W, H); }
    g.globalCompositeOperation = 'soft-light'; g.globalAlpha = env[7]; g.fillStyle = softCol; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  if (FX.lights && n > 0.02) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = n * 0.86; g.drawImage(EM, 0, 0); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; drawFx(g); g.globalCompositeOperation = 'lighter';
  if (FX.lights && n > 0.02) { g.globalAlpha = n * 0.12; g.drawImage(EM, 0, 0); for (let i = 0; i < M.lamps.length; i++) { const q = M.lamps[i], x = q.x - cam.x, y = q.ly - cam.y; if (q.hue || !vis(x, y, 60)) continue; g.globalAlpha = n * 0.75 * q.k * lit(i, 1); g.drawImage(GLOW, x - 20, y - 20); if (M.hasWater && FX.water) { if (q.ax === undefined) q.ax = M.axis(q.x, q.y); if (q.ax >= 0) { g.fillStyle = '#ffb868'; for (let r = 0; r < 26; r++) { const yy = q.ax + 6 + r - cam.y; if (yy > H) break; if (yy + cam.y >= M.H || TID[M.ids[(yy + cam.y) * M.W + q.x]].liquid !== 1) break; const w2 = 3 + Math.sin(r * 1.3 + T * 4) * 2.4; g.globalAlpha = n * 0.42 * (1 - r / 26); g.fillRect(Math.round(x + Math.sin(r * 0.9 + T * 3) * 1.6 - w2 / 2), yy, Math.round(w2), 1); } } } } }
  const fl = M.def.flies === undefined ? M.leafy : M.def.flies; /* 반딧불: 풀밭이면 해가 기울 때부터. flies: [위, 아래]면 그 줄 사이에서만, false면 없음 */
  if (FX.particles && out && n > 0.3 && w !== 'rain' && w !== 'snow' && w !== 'ash' && fl) for (let i = 0, fn = gfx === 2 ? 14 : gfx === 1 ? 8 : 0; i < fn; i++) { const b = Math.sin(T * 1.6 * pv[i] + pp[i] * 3); if (b < 0) continue; const x = wrap(px[i] + Math.sin(T * 0.5 * pv[i] + pp[i]) * 16 - cam.x, W + 40) - 20 | 0, y = wrap(py[i] + Math.cos(T * 0.4 + pp[i] * 2) * 10 - cam.y, H + 40) - 20 | 0; if (fl.length && (y + cam.y < fl[0] * 16 || y + cam.y > fl[1] * 16)) continue; g.globalAlpha = Math.min(1, b * (n - 0.3) * 1.7); if (i % 3) g.drawImage(FLY, x - 7, y - 7); else g.drawImage(FLYB, x - 15, y - 15); g.fillStyle = '#f4ffcc'; g.fillRect(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
  if (FX.rays && env[13] > 0.02) { g.globalCompositeOperation = 'screen'; g.globalAlpha = env[13] * (0.62 + 0.12 * Math.sin(T * 0.6)); g.drawImage(rays, wrap(cam.x * 0.4 + T * 1.5, W * 0.72) | 0, 0, W, H, 0, 0, W, H); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (FX.bloom) { const a = B1.width, b = B1.height; b1g.globalCompositeOperation = 'copy'; b1g.drawImage(B, 0, 0, a, b); b1g.globalCompositeOperation = 'multiply'; b1g.drawImage(B1, 0, 0); b1g.drawImage(B1, 0, 0); b2g.globalCompositeOperation = 'copy'; b2g.drawImage(B1, 0, 0, B2.width, B2.height); b1g.globalCompositeOperation = 'lighter'; b1g.drawImage(B2, 0, 0, a, b); b2g.drawImage(B1, 0, 0, B2.width, B2.height); b1g.globalCompositeOperation = 'copy'; b1g.drawImage(B2, 0, 0, a, b); g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'lighter'; g.globalAlpha = env[12] * (M.bright ? 0.3 : 0.55); g.drawImage(B1, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; }
  if (FX.dof) { d1g.globalCompositeOperation = 'copy'; d1g.drawImage(B, 0, 0, D1.width, D1.height); d2g.globalCompositeOperation = 'copy'; d2g.drawImage(D1, 0, 0, W, H); d2g.globalCompositeOperation = 'destination-in'; d2g.drawImage(dofMask, 0, 0); d2g.globalCompositeOperation = 'destination-out'; d2g.drawImage(HOLE, Math.round(hero.x) - cam.x - 30, Math.round(hero.y) - cam.y - 46); g.drawImage(D2, 0, 0); }
  if (FX.particles && out) weatherFx(g, w, n); if (FX.vignette) g.drawImage(vig, 0, 0);
}
function weatherFx(g, w, n) {
  if (w === 'rain') { g.fillStyle = '#bfe0ee'; for (let i = 0; i < NP; i++) { const x = wrap(px[i] * 1.3 - T * 40 - cam.x, W + 20) - 10 | 0, y = wrap(py[i] + T * 330 * pv[i] - cam.y, H + 20) - 10 | 0; g.globalAlpha = 0.45; g.fillRect(x, y, 1, 4); g.fillRect(x - 1, y + 4, 1, 3); if (i % 3 === 0) { g.globalAlpha = 0.4; const k = (T * 6 + i) % 3 | 0, X = wrap(px[i] * 7 - cam.x, W) | 0, Y = wrap(py[i] * 5 - cam.y, H) | 0; g.fillRect(X - k, Y, 1 + k * 2, 1); } } }
  else if (w === 'fog') { g.fillStyle = '#c8d8cc'; for (let i = 0; i < 9; i++) { const y = wrap(i * 61 - cam.y * 1.05, H + 60) - 30 | 0; for (let k = 0; k < 7; k++) { g.globalAlpha = 0.028 * (1 + Math.sin(T * 0.4 + i)); g.fillRect(0, y + k * 3, W, 26 - k * 3); } } }
  else if (PCOL[w] && (w !== 'petal' && w !== 'leaf' || n < 0.7)) { const c = PCOL[w], fall = { petal: 13, leaf: 17, snow: 20, ash: 9, spark: -7 }[w], side = { petal: 11, leaf: 15, snow: 5, ash: 8, spark: 2 }[w], N = w === 'snow' ? 60 : 30; for (let i = 0; i < N; i++) { const x = wrap(px[i] + T * side * pv[i] + Math.sin(T * pv[i] + pp[i]) * 9 - cam.x, W + 20) - 10 | 0, y = wrap(py[i] + T * fall * pv[i] - cam.y, H + 20) - 10 | 0, f = (T * 5 * pv[i] + pp[i]) % 3 | 0; g.globalAlpha = w === 'spark' ? 0.5 + 0.5 * Math.sin(T * 3 + i) : 0.9 * (w === 'petal' || w === 'leaf' ? 1 - n : 1); g.fillStyle = c[i % 3]; if (w === 'snow' || w === 'ash' || w === 'spark') g.fillRect(x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2); else if (f === 0) g.fillRect(x, y, 2, 1); else if (f === 1) { g.fillRect(x, y, 1, 1); g.fillRect(x + 1, y + 1, 1, 1); } else g.fillRect(x, y, 1, 2); } }
  g.globalAlpha = 1;
}
function overlay(g) { // 숫자, 감정 표시, 체력 막대: 언제나 선명하게
  if (chantOn && hero && !hero.hidden) { const x = Math.round(hero.x) - cam.x, y = Math.round(hero.y) - cam.y - hero.sheet.h - 2; g.fillStyle = '#1c1430'; g.fillRect(x - 11, y, 22, 4); g.fillStyle = '#9fd8ff'; g.fillRect(x - 10, y + 1, Math.round(20 * (1 - Math.max(0, chantOn.t) / chantOn.len)), 2); }
  for (const a of actors) { if (a.hidden) continue; const x = Math.round(a.x) - cam.x, y = Math.round(a.y) - cam.y - a.sheet.h; if (a.emoT > 0) g.drawImage(emoCanvas(a.emo), x - 8, y - 13 + (a.id === 'kid' ? 8 : 0) - Math.max(0, Math.round((a.emoT - a.emoD + 0.15) * 20))); if (a.kind === 2 && a.hp < a.max && !a.boss) { g.fillStyle = '#1c1430'; g.fillRect(x - 9, y + 4, 18, 4); g.fillStyle = '#e0503a'; g.fillRect(x - 8, y + 5, Math.max(1, Math.round(16 * a.hp / a.max)), 2); } }
  QG.draw(g); for (const f of nums) if (f.on) { const y = Math.round(f.y - cam.y - Math.sin(Math.min(1, f.t * 2.4) * 1.57) * 13), k = f.big ? (f.t < 0.05 ? 3 : 2) : f.t < 0.06 ? 2 : 1, x0 = Math.round(f.x - cam.x - f.s.length * 2 * k); for (let i = 0; i < f.s.length; i++) { const d = f.s[i] === '+' ? 10 : +f.s[i]; g.drawImage(f.c, d * 6, 0, 6, 8, x0 + i * 4 * k, y - 4 * (k - 1), 6 * k, 8 * k); } }
  if (ev.fade > 0) { g.globalAlpha = ev.fade; g.fillStyle = ev.fadeCol; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } if (ev.cross) ev.cross(g);
}
function aimCam(dt) { const t = cam.tgt || hero, ax = Math.round(t.x), ay = Math.round(t.y); let gx = ax - (W >> 1), gy = ay - Math.round(H * 0.55); if (M.W <= W) gx = -((W - M.W) >> 1); else gx = clampi(gx, 0, M.W - W); if (M.H <= H) gy = -Math.round((H - M.H) * 0.42); else gy = clampi(gy, -topPad, M.H - H); if (cam.ease > 0 && cam.fx === cam.fx && cam.fx !== undefined) { cam.fx += (gx - cam.fx) * Math.min(1, dt * 5); cam.fy += (gy - cam.fy) * Math.min(1, dt * 5); if (Math.abs(gx - cam.fx) + Math.abs(gy - cam.fy) < 1 && !cam.tgt) cam.ease = 0; cam.x = Math.round(cam.fx); cam.y = Math.round(cam.fy); } else { cam.x = cam.fx = gx; cam.y = cam.fy = gy; } if (cam.shake > 0 && PREF.calm) cam.shake = 0; if (cam.shake > 0) { cam.shake -= dt; cam.x += Math.round((Math.random() - 0.5) * cam.amp * 2); cam.y += Math.round((Math.random() - 0.5) * cam.amp * 2); } if (cam.kick > 0) { cam.kick -= dt; const k = Math.round(cam.kick * 26 * calmK()); cam.x += Math.round(cam.kx * k); cam.y += Math.round(cam.ky * k); } }
function render(dt) {
  setEnv(); aimCam(dt); for (const e of drawList) if (e.tall && !e.kind) { const hx = hero.x - e.x, hy = hero.y - 12 - e.y, m = e.w * 0.1, hid = hero.y < e.sy && hx > m && hx < e.w - m && hy > 4 && hy < e.h - 8; e.a += ((hid ? 0.62 : 1) - e.a) * 0.15; if (e.a > 0.98) e.a = 1; }
  sortList(); if (mode < 2) { drawScene(bg, true); post(bg); overlay(bg); } if (mode > 0) { drawScene(rg, false); overlay(rg); } vg.drawImage(mode === 2 ? RAW : B, 0, 0); if (mode === 1) { const h = W >> 1; vg.drawImage(RAW, 0, 0, h, H, 0, 0, h, H); vg.fillStyle = '#fff3d8'; vg.fillRect(h, 0, 1, H); }
}
/* ───────── 개발자 설정 SYS ─────────
   STORY.system 으로 덮어쓴다. 장비 칸, 능력치, 메뉴, HUD, 색, 계산식, 움직임 세기를 모두 바꿀 수 있다 */
const sysBase = () => ({
  stats: { maxhp: { name: 'Max HP', base: 30, grow: 6, hide: true }, maxmp: { name: 'Max MP', base: 12, grow: 2, hide: true }, atk: { name: 'Attack', base: 3, grow: 1.5 }, mat: { name: 'Magic', base: 3, grow: 1.5 }, def: { name: 'Defense', base: 0, grow: 0.5 }, spd: { name: 'Speed', base: 0, grow: 0 }, crit: { name: 'Critical', base: 8, grow: 0, unit: '%' } },
  slots: { weapon: 'Weapon', shield: 'Shield', head: 'Head', body: 'Body', acc: 'Accessory' },
  menu: ['bag', 'stat', 'skill', 'quest', 'save', 'net'],       // { id, name, draw(box, g) } 를 넣으면 새 탭. save, net, settings와 group: 'system'은 ≡ 메뉴로, 나머지는 가방 버튼으로 들어간다
  text: { bag: 'Bag', stat: 'Status', skill: 'Skills', quest: 'Quests', save: 'Save', net: 'Co-op', settings: 'Settings', hp: 'HP', mp: 'MP', gold: 'Gold', level: 'Lv', attack: 'Slash', talk: 'Talk', next: 'Next' },
  attack: null,                                                  // 직업 없이 기본 공격 바꾸기: { shot: 'arrow', … } 53-job.js 참고
  jobs: { wear: true, forget: true },                            // wear: 직업마다 장비를 가리는지, forget: 전직하면 앞 직업의 기술을 잊는지
  needWeapon: false,                                             // true면 검술은 검, 활은 활, 무투는 빈손이어야 쓸 수 있다
  skillSlots: 4,                                                 // 공격 버튼 둘레의 기술 칸 1~4. 배우는 개수에는 제한이 없다
  bag: { view: 'grid', filter: true }, equip: { view: 'doll' }, shop: { view: 'list', sellRate: 0.5 }, // 상점: list|grid, 되파는 값의 비율
  hud: { face: true, level: true, mp: true, gold: true, short: true, quest: true, extra: null }, // extra: g => ['글자', …]
  quest: { guide: 'always', lost: 45, marks: true, count: true, rewards: true },  // 55-quest.js. guide: 'always' | 'lost'(lost초 동안 그대로일 때만) | 'off'
  theme: { panel: '#1b3b41', deep: '#0f262c', bg: '#12292f', ink: '#fff3d8', dim: '#b5cdc6', hot: '#ff8f66', on: '#2b1a26', hp: '#e0503a', mp: '#4fa3d8', radius: 14, frame: 'line', skin: 'wood', image: null },
  formula: { damage: null, exp: null, levelUp: null },          // damage(atk, def, {crit, skill}) / exp(lv) / levelUp(G, g)
  settings: ['lang', 'sound', 'graphics', 'motion'],              // 플레이어 설정에 보일 것. { id, name, draw(box, g) } 를 넣으면 새 항목
  screens: {},                                                   // { bag(box, g), stat(box, g), … } 화면을 통째로 다시 그리기
  save: { mode: 'auto', liveSec: 0, pack: null, slots: 3, auto: true, every: 0, allow: null, export: false, store: 'auto', version: 1, migrate: null }, // 56-save.js 참고
  net: { modes: null, url: '' },                                 // 함께하기: null이면 실행 환경이 주는 방식 모두, []면 끔
  motion: 1                                                      // 애니메이션 과장 정도 0~1.5
});
let SYS = sysBase(); const KIND = { all: 'All', use: 'Consumables', equip: 'Gear', etc: 'Materials', key: 'Key items' };
function setSystem(o = {}) { const b = sysBase(); for (const k in o) { if (k === 'slots' || k === 'menu' || k === 'settings') b[k] = o[k]; else if (k === 'stats') for (const s in o.stats) { if (o.stats[s] === null) delete b.stats[s]; else b.stats[s] = { ...(b.stats[s] || { name: s, base: 0, grow: 0 }), ...o.stats[s] }; } else if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) b[k] = { ...b[k], ...o[k] }; else b[k] = o[k]; } const sk = SKINS[b.theme.skin]; if (sk) b.theme = { ...b.theme, ...sk.theme, ...(o.theme || {}) }; b.text = lz({ ...b.text }, ...Object.keys(b.text)); b.slots = lz({ ...b.slots }, ...Object.keys(b.slots)); for (const k in b.stats) lz(b.stats[k], 'name', 'unit'); SYS = b; applyTheme(); }
function applyTheme() { const s = $('play').style, t = SYS.theme; for (const k of ['panel', 'deep', 'bg', 'ink', 'dim', 'hot', 'on', 'hp', 'mp']) s.setProperty('--' + k, t[k]); s.setProperty('--r', t.radius + 'px'); s.setProperty('--fr', { line: '2px solid var(--ink)', plain: '0 solid transparent', bold: '4px double var(--hot)' }[t.frame] || '0 solid transparent'); if (t.font) s.fontFamily = t.font; applySkin(); }
const statKeys = () => Object.keys(SYS.stats), bonusText = it => statKeys().filter(k => it[k]).map(k => `${SYS.stats[k].name} ${it[k] > 0 ? '+' : ''}${it[k]}${SYS.stats[k].unit || ''}`).join(', ');
/* 강화가 반영된 아이템: 이름 뒤에 +n, 오른 능력치 */
const itemOf = (id, lv) => { const it = ITEM[id], n = lv === undefined ? G && G.plus && G.plus[id] || 0 : lv; if (!it || !n) return it; const o = { ...it, name: tr(it.name) + ' +' + n }, p = { plus: { [id]: n } }; for (const k of ['atk', 'mat', 'def']) { const v = RULE.plus(p, id, k); if (v) o[k] = it[k] + v; } return o; };
const calcDamage = (atk, def, o = {}) => RULE.damage(atk, def, o);

/* ───────── 움직임 연출 (애니메이션 12원칙) ─────────
   찌그러짐·늘어남(스프링), 예비 동작, 타격 멈춤, 느린 화면, 잔상, 먼지, 가감속 */
const calmK = () => (calm || PREF.calm ? 0.35 : 1) * SYS.motion; const FEEL = { stop: 0, slow: 0 };
function squash(a, q) { a.q = (a.q || 0) + q * 0.55 * calmK(); a.qv = (a.qv || 0) + q * 6 * calmK(); a.q = Math.max(-0.26, Math.min(0.3, a.q)); }           // + 납작, − 길쭉
function tickSpring(a, dt) { if (!a.q && !a.qv) return; a.qv += (-a.q * 520 - a.qv * 21) * dt; a.q += a.qv * dt; if (a.q > 0.3) a.q = 0.3; if (a.q < -0.26) a.q = -0.26; if (Math.abs(a.q) < 0.004 && Math.abs(a.qv) < 0.05) a.q = a.qv = 0; }
function hitStop(s) { FEEL.stop = Math.max(FEEL.stop, s * Math.min(1.2, calmK())); } function slowMo(s) { if (calmK() > 0.5) FEEL.slow = s; }
const trails = Array.from({ length: 14 }, () => ({ t: 0, s: null, sx: 0, sy: 0, x: 0, y: 0 })); function ghost(a) { if (calmK() < 0.4) return; let g0 = trails[0]; for (const q of trails) { if (q.t <= 0) { g0 = q; break; } if (q.t < g0.t) g0 = q; } g0.t = 0.2; g0.s = a.sheet; g0.sx = a.sx || 0; g0.sy = a.syy || 0; g0.x = a.x; g0.y = a.y - (a.z || 0); }
function drawTrails(g) { for (const q of trails) if (q.t > 0) { g.globalAlpha = q.t * 1.9; g.drawImage(q.s.c, q.sx, q.sy, q.s.w, q.s.h, Math.round(q.x) - (q.s.w >> 1) - cam.x, Math.round(q.y) - q.s.h + 1 - cam.y, q.s.w, q.s.h); } g.globalAlpha = 1; }
const HOLD = [1.7, 0.5, 0.75, 1.35]; // 공격 네 장의 머무는 시간: 힘 모으기 길게, 휘두르기 짧게, 마무리 여운
/* ───────── 직업 ─────────
   아래 넷은 기본값이다. STORY.jobs에 같은 이름을 적으면 적은 것만 바뀌고, 새 이름을 적으면 새 직업이 되고, null이면 빠진다.
   직업을 안 쓰는 이야기(hero.job도 g.job도 없음)는 이 파일의 영향을 받지 않는다.
   base, grow: 1레벨 능력치와 레벨마다 오르는 값. 안 적은 능력치는 system.stats를 따른다
   learn: { 레벨: ['기술', …] } / items, equip: 처음 그 직업이 될 때 한 번 받는 것 / sprite: 옷
   arms: 들 수 있는 것의 종류(아이템의 arms). null이면 무엇이든 / heavy: 무거운 것(아이템의 heavy)도 입는지
   attack: 기본 공격. 아래 참고 */
const JOB_BASE = {
  swordsman: { name: 'Swordsman', desc: 'Tough, and strong up close', sprite: 'hero', arms: ['sword'], heavy: true,
    base: { maxhp: 40, maxmp: 10, atk: 4, mat: 1, def: 2, spd: 0, crit: 8 }, grow: { maxhp: 8, maxmp: 1.5, atk: 1.6, mat: 0.5, def: 0.8 },
    learn: { 1: ['spin'], 2: ['dash'], 4: ['parry'], 6: ['slam'] }, items: { potion: 2 }, equip: { weapon: 'sword_wood' }, attack: { mp: 1.5 } },
  mage: { name: 'Mage', desc: 'Fragile, with the strongest spells', sprite: 'mage', arms: ['staff'], heavy: false,
    base: { maxhp: 27, maxmp: 18, atk: 1, mat: 5, def: 0, spd: 0, crit: 5 }, grow: { maxhp: 4.5, maxmp: 2.5, atk: 0.5, mat: 1.1, def: 0.3 },
    learn: { 1: ['fire'], 2: ['ice'], 4: ['chain'], 6: ['meteor'] }, items: { potion: 1, ether: 2 }, equip: { weapon: 'staff_oak' }, attack: { label: 'Cast', shot: 'spark', stat: 'mat', pow: 0.9, range: 100, hit: 'sparkle', mp: 1.2 } },
  archer: { name: 'Archer', desc: 'Quick, and hits from far away', sprite: 'ranger', arms: ['bow'], heavy: false,
    base: { maxhp: 28, maxmp: 12, atk: 4, mat: 2, def: 0, spd: 6, crit: 14 }, grow: { maxhp: 5.5, maxmp: 2, atk: 1.5, mat: 0.8, def: 0.4, crit: 0.5 },
    learn: { 1: ['pierce'], 2: ['haste'], 4: ['volley'], 6: ['rain'] }, items: { potion: 2 }, equip: { weapon: 'bow_short' }, attack: { label: 'Shoot', shot: 'arrow', pow: 0.9, range: 130, speed: 260, mp: 1.5 } },
  cleric: { name: 'Cleric', desc: 'Heals, shields and lasts long', sprite: 'priest', arms: ['staff'], heavy: false,
    base: { maxhp: 32, maxmp: 14, atk: 2, mat: 3, def: 1, spd: 0, crit: 5 }, grow: { maxhp: 5.5, maxmp: 1.5, atk: 0.8, mat: 0.45, def: 0.4 },
    learn: { 1: ['heal'], 2: ['guard'], 4: ['regen'], 6: ['holy'] }, items: { potion: 1, ether: 1 }, equip: { weapon: 'staff_oak' }, attack: { label: 'Cast', shot: 'halo', stat: 'mat', pow: 1.3, range: 85, hit: 'sparkle', mp: 0.7 } }
};
/* 기본 공격. 들고 있는 무기(아이템의 attack) → 직업의 attack → system.attack → 이 값 차례로, 먼저 적힌 것을 쓴다
   기본값은 53-rules.js의 ATK. shot: 날아가는 것(없으면 앞을 벤다), stat: 위력이 되는 능력치, pow: 배율, range: 날아가는 거리, speed: 날아가는 빠르기,
   reach: 베는 거리, push: 밀어내는 세기, rate: 휘두르는 빠르기, mp: 맞혔을 때 차는 MP, pierce: 꿰뚫는지, label: 공격 버튼의 글자, hit, sound */
const JOB = {};
function setJobs(list) { const all = { ...JOB_BASE, ...(list || {}) }; for (const k in JOB) delete JOB[k]; for (const k in all) { const q = all[k]; if (!q) continue; const a = JOB_BASE[k] || JOB_BASE[q.from] || {}; JOB[k] = { name: k, desc: '', ...a, ...(q === a ? {} : q) }; for (const p of ['base', 'grow', 'attack']) JOB[k][p] = { ...(a[p] || {}), ...(q[p] || {}) }; lz(JOB[k], 'name', 'desc'); } }
setJobs();
/* ───────── 게임 규칙 ─────────
   화면도 소리도 없는 순수한 계산. 브라우저와 서버(server/server.js)가 이 파일을 똑같이 쓴다.
   D = { items, mons, sys, skills, jobs }, p = 플레이어 상태(G) */
function makeRules(D, rnd = Math.random) {
  const sys = () => D.sys, F = () => D.sys.formula || {};
  const own = (o, k) => o && k && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null, ATK = { stat: 'atk', pow: 1, range: 120, speed: 210, reach: 31, rate: 1, mp: 0 };
  const R = {
    job: p => own(D.jobs, p.job),
    armsOf: it => !it ? null : it.arms || (it.slot === 'weapon' ? (it.mat || 0) > (it.atk || 0) ? 'staff' : 'sword' : null),
    /* 직업이 없으면 무엇이든 입는다. system.jobs.wear가 false면 직업이 있어도 그렇다 */
    canWear(p, it) { const j = R.job(p); if (!it || !j || (sys().jobs || {}).wear === false) return true; if (it.jobs) return it.jobs.includes(p.job); const a = R.armsOf(it); return !(a && j.arms && !j.arms.includes(a)) && !(it.heavy && j.heavy === false); },
    attack(p) { const it = D.items[p.equip && p.equip.weapon], j = R.job(p); const a = { ...ATK, ...(sys().attack || {}), ...(j && j.attack || {}), ...(it && it.attack || {}) }; if (a.push === undefined) a.push = a.shot ? 60 : 130; return a; },
    /* 기본 공격의 세기. 방어력을 빼기 전 */
    swing(p) { const a = R.attack(p); return (R.stat(p, a.stat) + 1) * a.pow; },
    /* 날아가는 기본 공격을 기술처럼 쓴다. 가까이서 베는 공격이면 null */
    basic(p) { const a = R.attack(p); return a.shot ? { basic: true, pow: 1, shot: a.shot, speed: a.speed, range: a.range, push: a.push, pierce: a.pierce, hit: a.hit || 'hit', count: a.count, fan: a.fan } : null; },
    gainMp(p) { const n = R.attack(p).mp; if (!(n > 0) || p.mp >= R.stat(p, 'maxmp')) return 0; p.mp = Math.min(R.stat(p, 'maxmp'), p.mp + n); return n; },
    grow(p, k) { const j = R.job(p), s = sys().stats[k] || {}; return j && j.grow && j.grow[k] !== undefined ? j.grow[k] : s.grow || 0; },
    /* 그 직업의 그 레벨 능력치. 직업이 없으면 hero에 적힌 값 */
    natural(p, k, hero = {}) { const j = R.job(p), s = sys().stats[k] || {}, h = { maxhp: hero.hp, maxmp: hero.mp }[k] || (hero[k] !== undefined ? hero[k] : hero.stats && hero.stats[k]), b = j ? j.base && j.base[k] : h; return (b === undefined ? s.base || 0 : b) + R.grow(p, k) * (p.lv - 1); },
    lessons(p, lv) { const j = R.job(p), L = j && j.learn && j.learn[lv]; return L ? [].concat(L).filter(k => D.skills[k]) : []; },
    learnUpTo(p) { for (let i = 1; i <= p.lv; i++) for (const k of R.lessons(p, i)) if (!p.skills.includes(k)) p.skills.push(k); if (!p.skill || !p.skills.includes(p.skill)) p.skill = p.skills[0] || null; },
    /* 직업을 바꾼다. 레벨과 물건으로 따로 올린 능력치는 그대로, 앞 직업의 기술은 잊는다(keep이면 간직한다) */
    setJob(p, id, hero, o = {}) { if (!own(D.jobs, id) || p.job === id) return false; const was = {}, ks = Object.keys(sys().stats); for (const k of ks) was[k] = (p[k] || 0) - R.natural(p, k, hero); const old = R.job(p); if (old && !o.keep) { const L = Object.values(old.learn || {}).flat(); p.skills = p.skills.filter(k => !L.includes(k)); }
      p.job = id; const j = R.job(p); for (const k of ks) p[k] = R.natural(p, k, hero) + was[k]; R.learnUpTo(p); const had = p.jobs || (p.jobs = []); if (!had.includes(id)) { had.push(id); for (const i in j.items || {}) R.give(p, i, j.items[i]); for (const s in j.equip || {}) R.give(p, j.equip[s], 1); }
      for (const s in p.equip) if (!R.canWear(p, D.items[p.equip[s]])) delete p.equip[s]; for (const s in j.equip || {}) if (!p.equip[s] && R.has(p, j.equip[s])) p.equip[s] = j.equip[s]; p.hp = R.stat(p, 'maxhp'); p.mp = R.stat(p, 'maxmp'); return true; },
    stat(p, k) { let v = p[k] || 0; for (const s in p.equip) { if (!sys().slots[s]) continue; const it = D.items[p.equip[s]]; if (it && it[k]) v += it[k] + R.plus(p, p.equip[s], k); } for (const b in p.buff || {}) { const q = D.skills[b] && D.skills[b].buff; if (!q) continue; if (q.add && q.add[k]) v += q.add[k]; if (q.mul && q.mul[k]) v = Math.round(v * (1 + q.mul[k])); } return k === 'maxhp' || k === 'maxmp' ? Math.floor(v) : v; },
    /* 강화. 같은 아이템은 강화 단계를 함께 쓴다. 가장 큰 공격력, 마력, 방어력이 한 단계에 15%(적어도 1)씩 오른다 */
    plus(p, id, k) { const n = p.plus && p.plus[id] || 0, it = D.items[id]; if (!n || !it) return 0; const m = ['atk', 'mat', 'def'].reduce((a, q) => (it[q] || 0) > (it[a] || 0) ? q : a, 'atk'); return k === m && it[m] > 0 ? n * Math.max(1, Math.round(it[m] * 0.15)) : 0; },
    pay(p, need = {}, gold = 0) { if (p.gold < gold) return false; for (const i in need) if (!R.has(p, i, need[i])) return false; p.gold -= gold; for (const i in need) R.take(p, i, need[i]); return true; },
    make: (p, r) => !!D.items[r.id] && R.pay(p, r.need, r.gold || 0) && R.give(p, r.id, r.count || 1),
    /* 다음 단계에 드는 것. 더 올릴 수 없으면 null. 표가 짧으면 마지막 줄을 되풀이한다 */
    plusCost(p, id, u = {}) { const it = D.items[id], n = p.plus && p.plus[id] || 0, at = L => Array.isArray(L) ? L[Math.min(n, L.length - 1)] : L; if (!it || !it.slot || !R.has(p, id) || !((it.atk || 0) > 0 || (it.mat || 0) > 0 || (it.def || 0) > 0) || u.only && !u.only.includes(it.slot) || n >= (u.max === undefined ? 3 : u.max)) return null; return { need: at(u.need) || {}, gold: at(u.gold) || 0, to: n + 1 }; },
    upgrade(p, id, u) { const c = R.plusCost(p, id, u); if (!c || (c.need[id] || 0) >= (p.items[id] || 0) || !R.pay(p, c.need, c.gold)) return false; (p.plus || (p.plus = {}))[id] = c.to; return true; },
    need: lv => F().exp ? F().exp(lv) : 10 + lv * lv * 6,
    damage: (atk, def, o = {}) => Math.max(1, Math.round(F().damage ? F().damage(atk, def, o) : atk - def / 2 + (rnd() - 0.5) * 2)),
    /* 그 레벨의 주인공이 대략 갖춘 힘. 능력치의 성장에 그 무렵 살 수 있는 장비를 더한 값 */
    par(lv) { const S = sys().stats, v = (k, b, g) => { const s = S[k] || {}; return (s.base === undefined ? b : s.base) + (s.grow === undefined ? g : s.grow) * (lv - 1); }, arm = 1 + lv * 1.1, mail = (lv - 1) * 0.8; return { hp: Math.max(1, v('maxhp', 30, 6)), atk: v('atk', 3, 1.5) + 1 + arm, def: v('def', 0, 0.5) + mail, arm, mail }; },
    /* 몬스터의 본래 레벨: 공격력과 HP가 어울리는 레벨의 가운데. stat.lv를 적으면 그 값 */
    monLv(mon) { const s = mon.stat; if (s.lv) return s.lv; if (mon.keep) return 1; let a = 1, h = 1; while (a < 99 && R.par(a).hp / Math.max(1, s.atk - R.par(a).def / 2) < (mon.boss ? 5 : 6)) a++; while (h < 99 && s.hp / Math.max(1, R.par(h).atk - s.def / 2) > (mon.boss ? 15 : 2.5)) h++; return Math.max(1, Math.round((a + h) / 2)); },
    /* lv를 적은 몬스터. 본래 레벨에서 싸우던 느낌(때리는 횟수, 맞는 횟수)을 그 레벨에서도 지킨다. 빠르기와 떨어뜨리는 물건은 그대로 */
    atLevel(mon, lv) { lv = Math.min(999, Math.round(lv)); const n = lv > 0 ? R.monLv(mon) : 0; if (!(lv > 0) || lv === n || mon.keep) return mon; const s = mon.stat, A = R.par(n), B = R.par(lv), k = B.atk / A.atk, up = (v, m, q = 1) => v > 0 ? Math.max(q, Math.round(v * m)) : v || 0; return { ...mon, stat: { ...s, lv, hp: up(s.hp, k), def: up(s.def, k, 0), atk: s.atk > 0 ? Math.max(1, Math.round(Math.max(1, s.atk - A.def / 2) * B.hp / A.hp + B.def / 2)) : 0, exp: up(s.exp, Math.pow(R.need(lv) / R.need(n), 0.8)), gold: up(s.gold, k) } }; },
    /* 플레이어 → 몬스터(이름 또는 레벨을 맞춘 몬스터). power는 기술 배율(없으면 기본 공격) */
    hitMon(p, type, power, phys) { const def = (D.mons[type] || type).stat.def; if (power) return { dmg: R.damage((phys ? R.stat(p, 'atk') + 1 : R.stat(p, 'mat') + 2) * power, def, { skill: true }), crit: false }; const crit = rnd() * 100 < R.stat(p, 'crit'); return { dmg: R.damage(R.swing(p) * (crit ? 1.8 : 1), def, { crit }), crit }; },
    /* 보호막이 있으면 먼저 깎인다. 다 막으면 0 */
    hitPlayer(p, atk) { let d = R.damage(atk, R.stat(p, 'def'), { enemy: true }); for (const k in p.buff || {}) { const b = p.buff[k]; if (!(b.guard > 0)) continue; const c = Math.min(b.guard, d); b.guard -= c; d -= c; if (b.guard <= 0) delete p.buff[k]; } return d; },
    addExp(p, n) { let up = 0; p.exp += n; while (p.exp >= R.need(p.lv)) { p.exp -= R.need(p.lv); p.lv++; up++; for (const k in sys().stats) p[k] = (p[k] || 0) + R.grow(p, k); for (const k of R.lessons(p, p.lv)) if (!p.skills.includes(k)) { p.skills.push(k); if (!p.skill) p.skill = k; } p.hp = R.stat(p, 'maxhp'); p.mp = R.stat(p, 'maxmp'); } return up; },
    loot(type) { const m = D.mons[type] || type, o = []; if (m.stat.gold) o.push(['gold', m.stat.gold]); for (const [id, c] of m.drops || []) if (rnd() < c) o.push([id, 1]); return o; },
    has: (p, id, n = 1) => (p.items[id] || 0) >= n,
    give(p, id, n = 1) { if (!D.items[id] || !(n > 0)) return false; p.items[id] = (p.items[id] || 0) + n; return true; },
    take(p, id, n = 1) { if (!R.has(p, id, n)) return false; p.items[id] -= n; if (!p.items[id]) { delete p.items[id]; if (p.plus) delete p.plus[id]; for (const s in p.equip) if (p.equip[s] === id) delete p.equip[s]; } return true; },
    use(p, id) { const it = D.items[id], u = it && it.use; if (!u || !R.has(p, id)) return null; const H = R.stat(p, 'maxhp'), Mx = R.stat(p, 'maxmp'); if (!u.bomb && !u.maxhp && !u.maxmp && (!u.hp || p.hp >= H) && (!u.mp || p.mp >= Mx)) return { full: true }; if (u.maxhp) p.maxhp += u.maxhp; if (u.maxmp) p.maxmp += u.maxmp; p.hp = Math.min(R.stat(p, 'maxhp'), p.hp + (u.hp || 0)); p.mp = Math.min(R.stat(p, 'maxmp'), p.mp + (u.mp || 0)); R.take(p, id); return { hp: Math.min(u.hp || 0, H), mp: u.mp || 0, bomb: u.bomb || 0 }; },
    equip(p, id) { const it = D.items[id]; if (!it || !it.slot || !sys().slots[it.slot] || !R.has(p, id)) return false; if (p.equip[it.slot] !== id && !R.canWear(p, it)) return false; if (p.equip[it.slot] === id) delete p.equip[it.slot]; else p.equip[it.slot] = id; p.hp = Math.min(p.hp, R.stat(p, 'maxhp')); p.mp = Math.min(p.mp, R.stat(p, 'maxmp')); return true; },
    qty: n => Number.isInteger(n) && n > 0 && n < 100,
    sellPrice(id) { const it = D.items[id], r = (sys().shop || {}).sellRate; return !it || !(it.price > 0) || it.kind === 'key' ? 0 : Math.max(1, Math.ceil(it.price * (r === undefined ? 0.5 : r))); },
    /* price: 그 가게만의 값. 없으면 아이템의 원래 값 */
    buy(p, id, n = 1, price) { const it = D.items[id], c = price > 0 ? price : it && it.price; if (!it || !(c > 0) || !R.qty(n) || p.gold < c * n) return false; p.gold -= c * n; return R.give(p, id, n); },
    sell(p, id, n = 1) { const c = R.sellPrice(id); if (!c || !R.qty(n) || !R.take(p, id, n)) return false; p.gold += c * n; return true; },
    /* system.needWeapon이면 검술은 검, 활은 활을 들어야 하고 무투는 빈손이어야 한다. 아이템의 arms: 'sword' 'bow' 'fist' 'staff' */
    lacks(p, s) { const k = s.kind; if (!sys().needWeapon || !['sword', 'fist', 'bow'].includes(k)) return null; const it = D.items[p.equip && p.equip.weapon], a = R.armsOf(it) || 'fist'; return a === k ? null : k; },
    cast(p, k) { const s = D.skills[k]; if (!s || !p.skills.includes(k) || p.mp < s.mp || !p.practice && R.lacks(p, s)) return null; p.mp -= s.mp; const mat = R.stat(p, 'mat') + 4; return { s, mat, heal: R.bless(p, k, mat) }; },
    /* 회복과 강화. mat은 쓴 사람의 마력이라 동료에게도 같은 힘으로 걸린다 */
    bless(p, k, mat) { const s = D.skills[k], q = s.buff; let heal = 0; if (s.heal) { heal = Math.round(mat * s.heal); p.hp = Math.min(R.stat(p, 'maxhp'), p.hp + heal); } if (q) { const b = { t: q.time, age: 0 }; if (q.regen) { b.regen = Math.max(1, Math.round(mat * q.regen)); b.a = 0; } if (q.guard) b.guard = Math.round(mat * q.guard); (p.buff || (p.buff = {}))[k] = b; } return heal; },
    /* 받아치기를 준비하고 있었으면 그 기술의 이름. 한 번 쓰면 끝난다 */
    counter(p) { for (const k in p.buff || {}) { const q = D.skills[k] && D.skills[k].buff; if (q && q.counter) { delete p.buff[k]; return k; } } return null; },
    firm(p) { return Object.keys(p.buff || {}).some(k => D.skills[k] && D.skills[k].buff && D.skills[k].buff.firm); },
    /* 시간이 지나면 돌아오는 HP와 끝난 강화. look이면 세기만 한다 */
    buffs(p, dt, look) { let heal = 0; const end = []; for (const k in p.buff || {}) { const b = p.buff[k]; b.t -= dt; b.age += dt; if (b.regen && (b.a += dt) >= 1) { b.a -= 1; heal += b.regen; } if (b.t <= 0) { delete p.buff[k]; end.push(k); } } if (heal && !look) p.hp = Math.min(R.stat(p, 'maxhp'), p.hp + heal); return { heal, end }; },
    reward(p, r) { const got = { items: {}, gold: 0, exp: 0, up: 0 }; if (!r) return got; if (r.gold) { p.gold += r.gold; got.gold = r.gold; } for (const i in r.items || {}) if (R.give(p, i, r.items[i])) got.items[i] = r.items[i]; if (r.skill && !p.skills.includes(r.skill)) { p.skills.push(r.skill); if (!p.skill) p.skill = r.skill; got.skill = r.skill; } if (r.exp) { got.exp = r.exp; got.up = R.addExp(p, r.exp); } return got; }
  };
  return R;
}
if (typeof module !== 'undefined') module.exports.makeRules = makeRules;
/* ───────── 몬스터 행동 ─────────
   규칙과 마찬가지로 브라우저와 서버가 함께 쓴다. 세상과의 접점은 모두 E를 거친다:
   E = { time(), targets(m) → [{x, y}], move(m, dx, dy) → 움직였나, pass(m, x, y), hurt(대상, 피해, x, y), shoot(종류, x, y, vx, vy, 피해), cue(m, 신호, 값) } */
function makeAI(E, rnd = Math.random) {
  const anim = (m, n) => { if (m.anim !== n) { m.anim = n; m.at = 0; } };
  const face = (m, dx, dy) => { const ax = Math.abs(dx), ay = Math.abs(dy); if (ax + ay < 0.5) return; const side = m.row > 1 ? ax * 1.35 > ay : ax > ay * 1.35; m.row = side ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; };
  return function step(m, dt) {
    const s = m.mon.stat, [ai, sub] = m.mon.ai.split(':'), sp = s.spd * dt * (m.slowT > E.time() ? 0.45 : 1), all = E.targets(m); let t = null, d = 1e9; for (const q of all) { const k = Math.hypot(q.x - m.x, q.y - m.y); if (k < d) { d = k; t = q; } } const dx = t ? t.x - m.x : 1, dy = t ? t.y - m.y : 0; d = Math.max(1, Math.min(d, 9999)); m.cd -= dt;
    if (m.vx || m.vy) { E.move(m, m.vx * dt, m.vy * dt); const f = Math.max(0, 1 - dt * 9); m.vx *= f; m.vy *= f; if (Math.abs(m.vx) + Math.abs(m.vy) < 4) m.vx = m.vy = 0; }
    /* 허수아비: 밀려난 자리에서 잠시 뒤 제자리로 */
    if (ai === 'still') { anim(m, m.cd > 0 && m.st === 'hurt' ? 'hit' : 'idle'); if (m.cd < -1.1) { m.st = 'roam'; const hx = m.home[0] - m.x, hy = m.home[1] - m.y, h = Math.hypot(hx, hy); if (h > 1) { const v = Math.min(h, 60 * dt); m.x += hx / h * v; m.y += hy / h * v; } } return; }
    if (m.stopT > E.time()) { if (m.st !== 'hurt') { m.st = 'rest'; m.cd = 0.25; } anim(m, 'idle'); return; }
    if (m.st === 'hurt') { if (m.cd <= 0) { m.st = 'roam'; m.cd = 0.2; } return; }
    const see = !!t && d < m.sight, reach = m.boss ? 34 : 17;
    if (m.st === 'wind') { face(m, dx, dy); E.move(m, -dx / d * 16 * dt, -dy / d * 16 * dt); if (m.cd <= 0) { m.st = 'dash'; m.cd = 0.55; m.dx = dx / d; m.dy = dy / d; anim(m, 'attack'); E.cue(m, 'dash'); } return; }
    if (m.st === 'dash') { E.cue(m, 'trail', dt); if (!E.move(m, m.dx * 135 * dt, m.dy * 135 * dt) || m.cd <= 0) { m.st = 'rest'; m.cd = 0.9; } anim(m, 'walk'); for (const q of all) if (Math.hypot(q.x - m.x, q.y - m.y) < 18) E.hurt(q, s.atk * 1.3, m.x, m.y); return; }
    if (m.st === 'atk') { if (!m.done && m.cd < m.half) { m.done = true; E.cue(m, 'strike', m.act); if (m.act === 'bite') E.move(m, dx / d * 6, dy / d * 6); if (m.act === 'slam') { for (const q of all) if (Math.hypot(q.x - m.x, q.y - m.y) < 52) E.hurt(q, s.atk, m.x, m.y); } else if (m.act === 'shot') { const n = m.boss ? 5 : 1, a0 = Math.atan2(dy - 6, dx), v = m.boss ? 95 : 80; for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.32; E.shoot(sub, m.x + Math.sign(dx) * m.w * 0.2, m.y - m.h * 0.35, Math.cos(a) * v, Math.sin(a) * v, s.atk * 0.85); } } else if (t && d < reach + 10) E.hurt(t, s.atk, m.x, m.y); } if (m.cd <= 0) { m.st = 'rest'; m.cd = m.boss ? 0.7 : 0.5; } return; }
    if (m.st === 'rest') { anim(m, 'idle'); if (m.cd <= 0) { m.st = 'roam'; m.cd = 0.4; } return; }
    const start = (act, time) => { m.st = 'atk'; m.act = act; m.cd = time; m.half = time * 0.5; m.done = false; m.at = 0; m.anim = 'attack'; E.cue(m, 'ready'); face(m, dx, dy); };
    if (see) {
      if (!m.seen) { m.seen = true; E.cue(m, 'spot'); }
      if (m.boss) { if (d < 40 && m.cd <= 0) return start('slam', 0.9); if (m.cd <= -1.6) { m.cd = 0; return start('shot', 0.8); } }
      else if (ai === 'charge' && d < 74 && d > 20 && m.cd <= 0) { m.st = 'wind'; m.cd = 0.5; anim(m, 'idle'); E.cue(m, 'wind'); return; } else if ((ai === 'shoot' || sub === 'poison') && d < 90 && d > 22 && m.cd <= -0.8) return start('shot', 0.6);
      if (!m.boss && d < reach && m.cd <= 0) return start('bite', 0.5);
      if (ai === 'root') { anim(m, 'idle'); face(m, dx, dy); return; } let k = 1; if (ai === 'flee') k = -1; if (ai === 'shoot' && d < 46) k = -0.8; if (ai === 'hop') { const ph = (E.time() * 1.6 + m.home[0]) % 1; if (ph > 0.62) { anim(m, 'idle'); return; } k *= 1.6; }
      if (d > reach * 0.7 || k < 0) { const wv = ai === 'fly' ? Math.sin(E.time() * 3 + m.home[0]) * 0.9 : 0; E.move(m, (dx / d - dy / d * wv) * sp * k, (dy / d + dx / d * wv) * sp * k); face(m, dx * k, dy * k); anim(m, 'walk'); } else anim(m, 'idle');
    } else { m.seen = false; if (ai === 'root') return anim(m, 'idle'); const ex = m.tx - m.x, ey = m.ty - m.y, e = Math.hypot(ex, ey); if (e < 3) { anim(m, 'idle'); if (m.cd <= 0) { m.cd = 1.2 + rnd() * 2; const a = rnd() * 6.28, r = rnd() * m.range; m.tx = m.home[0] + Math.cos(a) * r; m.ty = m.home[1] + Math.sin(a) * r * 0.7; if (!E.pass(m, m.tx, m.ty)) { m.tx = m.x; m.ty = m.y; } } } else { anim(m, 'walk'); face(m, ex, ey); if (!E.move(m, ex / e * sp * 0.6, ey / e * sp * 0.6)) { m.tx = m.x; m.ty = m.y; } } }
  };
}
if (typeof module !== 'undefined') module.exports.makeAI = makeAI;
/* ───────── 기술 ─────────
   규칙, 몬스터 행동과 마찬가지로 브라우저와 서버가 함께 쓴다.

   모양   shot: 날아가는 것(count 몇 발, fan 벌어짐, pierce 꿰뚫음, speed) / area: 내 둘레 / near: 가까운 몇 마리
          chain: 옆으로 옮겨붙는 횟수 / aim: 앞쪽 적이 있는 곳의 반지름 / line: 앞으로 뻗는 길이(wide 너비) / dash, blink: 움직이는 거리
          combo: 코앞의 적을 몇 번(every 간격, reach 닿는 거리, wide 곁의 적까지, last 마지막 밀기) / leap: 적에게 뛰어드는 거리(high 높이, area 내려선 둘레)
          reach: aim과 combo가 앞쪽 적을 찾는 거리
   힘     pow: 배율(마력, phys면 공격력) / push: 밀기, 음수면 당기기 / delay: 몇 초 뒤에 / zone: { time, every } 그 자리에 남아 되풀이
   덤     freeze, stun, sleep, slow: 몇 초 / air: 띄우는 시간 / drain: 입힌 피해에서 HP로 돌아오는 비율
   도움   heal: 회복 배율 / buff: { time, mul, add, regen, guard, firm: 안 밀림, counter: 막고 되돌려 주는 기술 } / party: 곁의 동료에게도
   계열   kind: magic, sword, fist, bow, aid. 안 적으면 kindOfSkill이 정한다
   간격   cool: 다시 쓸 수 있을 때까지 몇 초(안 적으면 coolOf가 정하고, 0이면 없음) / chant: 쓰기 전에 외우는 시간. 맞으면 끊긴다
   보임   cast: 발밑 / big: 가운데 한 번 / hit: 맞은 적마다 / link: 잇는 줄기 / sound, shake */
const SKILL = {
  fire: { name: 'Fireball', mp: 4, pow: 1.5, shot: 'fireball', hit: 'fire_burst', cast: 'cast_fire', sound: 'fire', icon: ['fireball', 'fire'], desc: 'Throws a ball of fire ahead' },
  lance: { name: 'Ice Lance', mp: 6, pow: 1.5, shot: 'icelance', pierce: true, speed: 240, slow: 2, hit: 'shatter', cast: 'cast_ice', sound: 'ice', icon: ['lance', 'ice'], desc: 'Goes through every enemy in its way and slows them' },
  ice: { name: 'Ice Spikes', mp: 5, pow: 1.3, area: 54, freeze: 1.2, big: 'ice_ring', hit: 'shatter', sound: 'ice', icon: ['spikes', 'ice'], desc: 'Freezes nearby enemies' },
  snow: { name: 'Blizzard', mp: 14, pow: 0.6, area: 66, zone: { time: 3, every: 0.6 }, slow: 1.2, push: 8, big: 'snowstorm', cast: 'cast_ice', sound: 'gust', icon: ['snow', 'ice'], desc: 'A snowstorm stays for three seconds and slows enemies' },
  bolt: { name: 'Thunderbolt', mp: 8, pow: 2.4, near: 3, hit: 'thunder', cast: 'cast_volt', sound: 'thunder', icon: ['bolt', 'volt'], desc: 'Strikes the three nearest enemies' },
  chain: { name: 'Chain Lightning', mp: 7, cool: 1.6, pow: 1.5, chain: 5, link: 'arc', hit: 'spark', cast: 'cast_volt', sound: 'zap', icon: ['chain', 'volt'], desc: 'Jumps from enemy to enemy, up to five' },
  meteor: { name: 'Meteor', mp: 16, pow: 3.6, aim: 50, delay: 0.41, push: 190, big: 'meteor', cast: 'cast_fire', sound: 'meteor', shake: 4, icon: ['meteor', 'fire'], desc: 'A burning rock falls on the enemy ahead' },
  quake: { name: 'Earthquake', mp: 9, pow: 1.5, area: 76, stun: 1.5, big: 'quake', sound: 'quake', shake: 3, icon: ['quake', 'earth'], desc: 'Shakes the ground and leaves enemies dizzy' },
  leaf: { name: 'Leaf Blades', mp: 5, pow: 0.8, shot: 'leafblade', count: 5, fan: 1, speed: 190, hit: 'leaf_cut', cast: 'cast_life', sound: 'swing', icon: ['leaves', 'life'], desc: 'Five leaves fly out like a fan' },
  wind: { name: 'Whirlwind', mp: 6, pow: 1.4, area: 62, push: 260, big: 'tornado', sound: 'gust', icon: ['tornado', 'wind'], desc: 'Pushes enemies away' },
  wave: { name: 'Tidal Wave', mp: 8, pow: 1.7, line: 120, wide: 34, push: 220, step: 'wave', cast: 'cast_sea', sound: 'splash', icon: ['wave', 'sea'], desc: 'A wave rolls ahead and sweeps enemies along' },
  mist: { name: 'Poison Mist', mp: 8, pow: 0.45, aim: 52, zone: { time: 4, every: 0.7 }, push: 0, big: 'mist', cast: 'cast_venom', sound: 'dark', icon: ['mist', 'venom'], desc: 'A poison cloud stays where the enemy stands' },
  vortex: { name: 'Dark Vortex', mp: 9, pow: 1.2, area: 86, push: -230, slow: 1.5, big: 'vortex', sound: 'dark', icon: ['vortex', 'dark'], desc: 'Pulls enemies in toward you' },
  drain: { name: 'Life Drain', mp: 7, pow: 1.9, near: 1, drain: 0.5, link: 'soul', hit: 'bite', cast: 'cast_dark', sound: 'dark', icon: ['drain', 'blood'], desc: 'Half of the damage comes back as HP' },
  holy: { name: 'Light pillar', mp: 12, pow: 2.3, area: 70, big: 'judgement', hit: 'sparkle', sound: 'warp', icon: ['light', 'holy'], desc: 'Calls down light over a wide area' },
  spin: { name: 'Spinning Slash', mp: 4, pow: 1.4, phys: true, area: 52, push: 150, big: 'spin', hit: 'hit', sound: 'swing', icon: ['spin', 'blade'], desc: 'Cuts all around you. Uses attack' },
  dash: { name: 'Dash Strike', mp: 5, pow: 1.9, phys: true, dash: 84, hit: 'cross', sound: 'swing', icon: ['dash', 'blade'], desc: 'Runs through enemies and cuts them. Uses attack' },
  edge: { name: 'Sword Wave', kind: 'sword', mp: 5, pow: 1.6, phys: true, shot: 'swordwave', pierce: true, speed: 250, push: 90, hit: 'cut', sound: 'swing', icon: ['crescent', 'blade'], desc: 'The swing flies ahead and cuts through enemies' },
  flurry: { name: 'Flurry', kind: 'sword', mp: 6, pow: 0.75, phys: true, combo: 4, every: 0.1, reach: 54, wide: 24, last: 170, hit: 'cut', sound: 'flurry', icon: ['cuts', 'blade'], desc: 'Four quick cuts at the enemy in front' },
  slam: { name: 'Leaping Slam', kind: 'sword', mp: 8, pow: 2.5, phys: true, leap: 66, high: 30, area: 54, push: 170, stun: 0.8, big: 'slam', sound: 'swing', thud: 'slam', shake: 3, icon: ['plunge', 'blade'], desc: 'Leaps in and drives the blade into the ground' },
  parry: { name: 'Counterstrike', kind: 'sword', mp: 3, cool: 4, buff: { time: 1.2, counter: { pow: 2.6, phys: true, area: 54, push: 230, stun: 1, big: 'riposte', hit: 'cut' } }, big: 'parry', sound: 'guard', icon: ['parry', 'blade'], desc: 'For a moment, blocks one blow and strikes back' },
  jabs: { name: 'Rapid Fists', kind: 'fist', mp: 4, pow: 0.45, phys: true, combo: 6, every: 0.075, reach: 44, last: 190, hit: 'punch', sound: 'jabs', icon: ['fist', 'ki'], desc: 'Six punches in a row, and the last one sends the enemy back' },
  rise: { name: 'Rising Fist', kind: 'fist', mp: 5, pow: 1.9, phys: true, aim: 30, reach: 46, air: 0.9, push: 30, big: 'uppercut', hit: 'punch', sound: 'punch', icon: ['upper', 'ki'], desc: 'Knocks enemies into the air' },
  kick: { name: 'Flying Kick', kind: 'fist', mp: 5, pow: 1.7, phys: true, leap: 100, high: 10, area: 32, push: 310, stun: 0.5, big: 'kick', sound: 'swing', thud: 'punch', icon: ['boot', 'ki'], desc: 'Flies at an enemy and kicks it far away' },
  palm: { name: 'Palm Blast', kind: 'fist', mp: 6, pow: 2, phys: true, shot: 'palm', speed: 200, push: 290, hit: 'palm_hit', cast: 'cast_ki', sound: 'palm', icon: ['palm', 'ki'], desc: 'Pushes out a ball of force that hits from afar' },
  focus: { name: 'Focus', kind: 'fist', mp: 6, buff: { time: 10, mul: { atk: 0.5 }, firm: true }, big: 'focus', sound: 'power', icon: ['aura', 'ki'], desc: 'For 10 seconds, attack rises and blows do not push you back' },
  rain: { name: 'Arrow Rain', kind: 'bow', mp: 9, pow: 0.55, phys: true, aim: 50, zone: { time: 1.2, every: 0.2 }, push: 12, big: 'arrowrain', sound: 'arrows', icon: ['arrows', 'bow'], desc: 'Arrows pour down where the enemy stands' },
  pierce: { name: 'Piercing Arrow', kind: 'bow', mp: 5, pow: 1.9, phys: true, shot: 'arrow', pierce: true, speed: 320, push: 110, hit: 'cut', sound: 'swing', icon: ['arrow1', 'bow'], desc: 'An arrow that goes through every enemy in line. Uses attack' },
  volley: { name: 'Fan Shot', kind: 'bow', mp: 6, pow: 0.95, phys: true, shot: 'arrow', count: 5, fan: 0.95, speed: 240, push: 70, hit: 'hit', sound: 'arrows', icon: ['arrow5', 'bow'], desc: 'Five arrows spread out ahead. Uses attack' },
  blink: { name: 'Blink', mp: 3, blink: 84, big: 'blink', sound: 'blink', icon: ['blink', 'dark'], desc: 'Slips ahead in an instant, unharmed' },
  lull: { name: 'Lullaby', kind: 'aid', mp: 7, area: 84, sleep: 5, big: 'lullaby', sound: 'lull', icon: ['song', 'dream'], desc: 'Nearby enemies sleep until they are hit' },
  heal: { name: 'Heal', mp: 5, heal: 1.8, party: true, big: 'bloom', cast: 'cast_life', sound: 'heal', icon: ['cross', 'life'], desc: 'Restores HP' },
  regen: { name: 'Spring Rain', mp: 7, buff: { time: 10, regen: 0.35 }, party: true, big: 'spring_rain', cast: 'cast_life', sound: 'heal', icon: ['sprout', 'life'], desc: 'Restores HP little by little for 10 seconds' },
  guard: { name: 'Barrier', mp: 8, cool: 24, buff: { time: 14, guard: 1.7 }, big: 'barrier', cast: 'cast_ice', sound: 'guard', icon: ['dome', 'ice'], desc: 'Takes damage for you until it breaks' },
  might: { name: 'Battle Cry', mp: 6, buff: { time: 12, mul: { atk: 0.4, mat: 0.4 } }, party: true, big: 'roar', sound: 'power', icon: ['power', 'fire'], desc: 'Raises attack and magic for 12 seconds' },
  haste: { name: 'Tailwind', mp: 4, buff: { time: 12, add: { spd: 34 } }, big: 'haste', cast: 'cast_wind', sound: 'gust', icon: ['wings', 'wind'], desc: 'Makes you faster for 12 seconds' }
};
/* E = { mons() → 살아 있는 몬스터, hit(u, m, s, kx, ky, push) → 입힌 피해, status(u, m, 종류, 초), heal(u, n), free(x, y) → 걸을 수 있나, wall(x, y) → 막혔나(물 위는 아니다),
         shoot(u, s, x, y, vx, vy), fx(이름, x, y, { on, late, to }), go(u, s, dx, dy, 거리, 초) }
   u = { x, y, r: 바라보는 쪽 } */
/* 쿨타임을 안 적은 기술의 값. look: 화면에 보이는 길이. 그보다 오래 남는 효과가 있으면 그게 끝날 때까지,
   적을 멈추는 기술은 멈추는 시간의 두 배(적도 움직일 틈이 있게), 센 기술과 무적이 되는 기술은 더 길게 */
function coolOf(s, look = 0.5) {
  if (s.cool !== undefined) return Math.max(0, +s.cool || 0);
  const t = Math.max(0.3, look, s.zone ? s.zone.time : 0, s.buff ? s.buff.time || 0 : 0, s.combo ? s.combo * (s.every || 0.1) + 0.3 : 0, 2 * Math.max(s.freeze || 0, s.stun || 0, s.sleep || 0, s.air || 0), s.pow >= 2 ? s.pow : 0, s.heal || s.blink ? 2 : 0, s.dash || s.leap ? 1 : 0); return Math.ceil(t * 10 - 1e-6) / 10;
}
/* 계열. 검술, 무투, 활은 공격력으로, 마법은 마력으로 세진다 */
const SKILL_KIND = { magic: 'Spells', sword: 'Swordplay', fist: 'Martial arts', bow: 'Archery', aid: 'Support' };
const leapTime = s => s.high > 16 ? 0.34 : 0.22;
const kindOfSkill = s => s.kind || (s.heal || s.buff || s.blink ? 'aid' : s.phys ? 'sword' : 'magic'); for (const k in SKILL) SKILL[k].kind = kindOfSkill(SKILL[k]);
function makeSkills(D, E) {
  const Q = [], DIR = [[0, 1], [0, -1], [1, 0], [-1, 0]], later = (t, f) => t > 0 ? Q.push({ t, f }) : f();
  const near = (x, y, r) => E.mons().map(m => [Math.hypot(m.x - x, m.y - y), m]).filter(q => q[0] < r).sort((a, b) => a[0] - b[0]);
  const ahead = (u, d, r) => { for (const [k, m] of near(u.x, u.y, r)) if (k < 16 || ((m.x - u.x) * d[0] + (m.y - u.y) * d[1]) / k > 0.5) return m; return null; };
  const KIND = ['freeze', 'stun', 'air', 'sleep', 'slow'];
  function strike(u, s, m, x, y) {
    const dx = m.x - x, dy = m.y - y, pull = s.push < 0; if (s.hit) E.fx(s.hit, m.x, m.y - 14);
    if (s.pow) { const n = E.hit(u, m, s, pull ? -dx : dx, pull ? -dy : dy, s.push === undefined ? 80 : pull ? Math.min(-s.push, Math.hypot(dx, dy) * 8) : s.push); if (s.drain && n) E.heal(u, Math.max(1, Math.round(n * s.drain))); }
    for (const k of KIND) if (s[k]) E.status(u, m, k, m.boss ? k === 'sleep' ? 0 : s[k] * 0.3 : s[k]);
  }
  return {
    clear() { Q.length = 0; },
    tick(dt) { for (const q of Q.splice(0)) { q.t -= dt; if (q.t > 0) Q.push(q); else q.f(); } },
    /* 투사체가 맞았을 때 */
    land: (u, s, m, vx, vy) => strike(u, s, m, m.x - vx, m.y - vy),
    use(u, s) {
      const d = DIR[u.r] || DIR[0], X = u.x, Y = u.y; if (s.cast) E.fx(s.cast, X, Y - 14); if (s.heal || s.buff) { E.fx(s.big || s.fx || 'heal', X, Y - 14, { on: u }); return; }
      if (s.shot) { let a = Math.atan2(d[1], d[0]), b = 130; for (const m of E.mons()) { const dx = m.x - X, dy = m.y - (m.h || 24) * 0.3 - (Y - 12), q = Math.hypot(dx, dy) || 1; if (q < b && (dx * d[0] + dy * d[1]) / q > 0.6) { b = q; a = Math.atan2(dy, dx); } } const n = s.count || 1, v = s.speed || 170; for (let i = 0; i < n; i++) { const e = a + (n > 1 ? (i / (n - 1) - 0.5) * (s.fan || 0.8) : 0); E.shoot(u, s, X + d[0] * 3, Y - 12 + d[1] * 3, Math.cos(e) * v, Math.sin(e) * v); } return; }
      /* 코앞의 적을 잇달아 때린다 */
      if (s.combo) { const R = s.reach || 50, m = ahead(u, d, R) || (near(X, Y, 30)[0] || [])[1]; for (let i = 0; i < s.combo; i++) later(i * (s.every || 0.1), () => { const on = m && E.mons().includes(m), x = on ? m.x : X + d[0] * 26, y = on ? m.y : Y + d[1] * 22, q = { ...s, hit: null, push: i === s.combo - 1 ? s.last || 150 : 6 }; E.fx(s.hit, x + (i * 5 % 13) - 6, y - 14 + (i * 7 % 11) - 5); if (on) for (const [, e] of near(x, y, s.wide || 1)) strike(u, q, e, X, Y); }); return; }
      /* 적에게 뛰어들어 내려선 둘레를 친다 */
      if (s.leap) { const m = ahead(u, d, s.leap + 24) || (near(X, Y, 36)[0] || [])[1]; let vx = d[0], vy = d[1], L = s.leap * 0.7, n = 0; if (m) { const q = Math.hypot(m.x - X, m.y - Y) || 1; vx = (m.x - X) / q; vy = (m.y - Y) / q; L = Math.min(s.leap, Math.max(0, q - 14)); } while (n < L && E.free(X + vx * (n + 4), Y + vy * (n + 4))) n += 4; const T = leapTime(s), x = X + vx * n, y = Y + vy * n; E.go(u, s, vx, vy, n, T); later(T, () => { if (s.big) E.fx(s.big, x + vx * 8, y + vy * 8 - 14); for (const [, e] of near(x + vx * 8, y + vy * 8, s.area || 30)) strike(u, s, e, x - vx * 20, y - vy * 20); }); return; }
      if (s.dash || s.blink) { const L = s.dash || s.blink; let n = 0; while (n < L && E.free(X + d[0] * (n + 4), Y + d[1] * (n + 4))) n += 4; const T = s.dash ? 0.2 : 0.12; if (s.big) { E.fx(s.big, X, Y - 14); E.fx(s.big, X + d[0] * n, Y + d[1] * n - 14, { late: T }); } E.go(u, s, d[0], d[1], n, T); if (s.pow) { const seen = new Set(); for (let i = 0; i <= 6; i++) later(T * i / 6, () => { const x = X + d[0] * n * i / 6, y = Y + d[1] * n * i / 6; for (const [, m] of near(x, y, 26)) if (!seen.has(m)) { seen.add(m); strike(u, s, m, X - d[0] * 20, Y - d[1] * 20); } }); } return; }
      if (s.line) { const seen = new Set(), st = 20; /* 0은 내 자리: 벽에 붙어 있어도 맞닿은 적에게는 닿는다 */ for (let i = 0; i * st <= s.line; i++) { const x = X + d[0] * i * st, y = Y + d[1] * i * st; if (i && E.wall(x, y)) break; later(Math.max(0, i - 1) * 0.07, () => { if (i) E.fx(s.step || s.fx, x, y - 14); for (const [, m] of near(x, y, s.wide || 22)) if (!seen.has(m)) { seen.add(m); strike(u, s, m, x - d[0] * 30, y - d[1] * 30); } }); } return; }
      if (s.chain) { let x = X, y = Y - 14, r = 120, m = ahead(u, d, r) || (near(X, Y, r)[0] || [])[1]; if (!m) { E.fx(s.hit, X + d[0] * 26, Y - 14 + d[1] * 22); return; } const seen = new Set(); for (let i = 0; m && i < s.chain; i++) { seen.add(m); const q = m, x0 = x, y0 = y; later(i * 0.09, () => { if (s.link) E.fx(s.link, x0, y0, { to: q }); strike(u, s, q, x0, y0); }); x = m.x; y = m.y - 14; m = (near(m.x, m.y, 78).find(e => !seen.has(e[1])) || [])[1]; } return; }
      let cx = X, cy = Y, r = s.area || 110; if (s.aim) { const R = s.reach || 130, m = ahead(u, d, R); r = s.aim; cx = m ? m.x : X + d[0] * Math.min(58, R * 0.6); cy = m ? m.y : Y + d[1] * Math.min(52, R * 0.55); }
      const once = () => { let L = near(cx, cy, r); if (s.near) { L = L.slice(0, s.near); if (!L.length && s.hit) E.fx(s.hit, X + d[0] * 30, Y - 14 + d[1] * 26); } if (s.fx && !s.big) { if (!L.length) E.fx(s.fx, X + d[0] * 26, Y - 12 + d[1] * 20); for (const [, m] of L) E.fx(s.fx, m.x, m.y - 14); } for (const [, m] of L) { if (s.link) E.fx(s.link, m.x, m.y - 14, { to: u }); strike(u, s, m, cx, cy); } };
      if (s.zone) { const n = Math.round(s.zone.time / s.zone.every); for (let i = 0; i < n; i++) later(i * s.zone.every, () => { if (s.big) E.fx(s.big, cx, cy - 14); once(); }); } else { if (s.big) E.fx(s.big, cx, cy - 14); later(s.delay || 0, once); }
    }
  };
}
if (typeof module !== 'undefined') Object.assign(module.exports, { makeSkills, coolOf, kindOfSkill });
/* ───────── 엔진: 규칙 ───────── */
let G = null; const ev = { depth: 0, busy: 0, fade: 0, fadeCol: '#0e0c1c', tasks: [] }, inp = { x: 0, y: 0 }, keys = new Set(); let S0 = null, playing = false, paused = false, testMode = false;
const newState = () => { const h = S0.hero || {}; const st = {}; for (const k in SYS.stats) st[k] = h[k] !== undefined ? h[k] : (h.stats && h.stats[k] !== undefined) ? h.stats[k] : SYS.stats[k].base || 0; if (h.hp) st.maxhp = h.hp; if (h.mp) st.maxmp = h.mp; const J = h.job && JOB[h.job]; const q = { ...st, hp: st.maxhp, mp: st.maxmp, lv: 1, exp: 0, gold: h.gold || 0, items: { ...(h.items || {}) }, equip: { ...(h.equip || {}) }, skills: [...(h.skills || [])], skill: (h.skills || [])[0] || null, flags: {}, quests: {}, opened: {}, sprite: h.sprite || J && J.sprite || 'hero', name: tr(h.name) || CHARS[h.sprite || J && J.sprite || 'hero'].name, hour: S0.start.hour === undefined ? 19 : S0.start.hour, weather: null, map: S0.start.map, x: S0.start.at[0], y: S0.start.at[1], face: S0.start.face || 'down' }; if (J) RULE.setJob(q, h.job, h); return q; };
const RULE = makeRules({ get items() { return ITEM; }, get mons() { return MON; }, get sys() { return SYS; }, get skills() { return SKILL; }, get jobs() { return JOB; } }), stat = k => RULE.stat(G, k), need = lv => RULE.need(lv), quiet = m => Object.assign(new Error(m), { quiet: true });
const FACE = { down: 0, up: 1, right: 2, left: 3 }, FACEN = ['down', 'up', 'right', 'left'];
const face = (a, dx, dy) => { const ax = Math.abs(dx), ay = Math.abs(dy); if (a.kind === 2) { if (ax + ay < 0.5) return; const side = a.row > 1 ? ax * 1.35 > ay : ax > ay * 1.35; a.row = side ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; } else a.row = ax > ay ? (dx > 0 ? 2 : 3) : dy > 0 ? 0 : 1; };
const baseActor = o => ({ kind: 1, x: 0, y: 0, sy: 0, row: 0, anim: 'idle', fr: 0, at: Math.random() * 2, vx: 0, vy: 0, z: 0, wait: 1, kx: 0, ky: 0.3, ka: 0.3, hp: 1, inv: 0, flash: 0, emoT: 0, emoD: 1, hidden: false, sheet: null, ...o });
const mkNpc = n => { const a = baseActor({ id: n.id || n.sprite, def: n, name: tr(n.name) || CHARS[n.sprite].name, sheet: charSheet(n.sprite), x: n.at[0] * 16, y: n.at[1] * 16, row: FACE[n.face || 'down'] }); a.home = [a.x, a.y]; a.tx = a.x; a.ty = a.y; a.wait = 1 + Math.random() * 3; return a; };
const mkMon = (type, x, y, o = {}) => { if (!MON[type]) throw new Error(tr('Unknown monster: ') + type); const D = o.lv ? RULE.atLevel(MON[type], o.lv) : MON[type]; const sh = monSheet(type); return baseActor({ kind: 2, w: sh.w, h: sh.h, mid: Math.random() * 1e9 | 0, solo: !!o.solo, si: o.si, id: type, mon: D, boss: !!D.boss, name: D.name, sheet: sh, x, y, hp: o.hp || D.stat.hp, max: o.hp || D.stat.hp, st: 'roam', cd: 1 + Math.random(), home: [x, y], range: (o.range || 5) * 16, tx: x, ty: y, src: o.src || null, fly: D.fly, tag: o.id || null, sight: (o.sight || (D.boss ? 9 : 5)) * 16 }); };
function setAnim(a, n) { if (a.anim !== n) { a.anim = n; a.at = 0; } }
function pass(a, x, y) { if (a.fly) return x > 8 && y > 20 && x < M.W - 8 && y < M.H && !TID[M.ids[(y | 0) * M.W + (x | 0)]].wall; if (!M.free(x, y, a.boss ? 8 : 4)) return false; for (const s of dynSolid) if (Math.abs(x - s[0]) < s[2] / 2 + 4 && y > s[1] - s[3] - 1 && y - 4 < s[1]) return false; return true; }
let dynSolid = []; const crowd = (a, x, y) => { for (const o of actors) if (o !== a && o.kind === 1 && !o.peer && !o.hidden && Math.abs(o.x - x) < 11 && Math.abs(o.y - y) < 8 && Math.hypot(o.x - x, o.y - y) < Math.hypot(o.x - a.x, o.y - a.y)) return true; return false; };
function move(a, dx, dy) { let m = false; const nb = a.kind === 1 && !a.ghost; if (dx && pass(a, a.x + dx, a.y) && !(nb && crowd(a, a.x + dx, a.y))) { a.x += dx; m = true; } if (dy && pass(a, a.x, a.y + dy) && !(nb && crowd(a, a.x, a.y + dy))) { a.y += dy; m = true; } if (!m && a === hero) { const s = Math.abs(dx) + Math.abs(dy); if (dx && !dy) { if (pass(a, a.x + dx, a.y - 4)) a.y -= s; else if (pass(a, a.x + dx, a.y + 4)) a.y += s; } else if (dy && !dx) { if (pass(a, a.x - 5, a.y + dy)) a.x -= s; else if (pass(a, a.x + 5, a.y + dy)) a.x += s; } } return m; }
const RATE = { idle: 1.7, walk: 7, attack: 11, hit: 3 };
function tickAnim(a, dt) { const cnt = a.kind === 2 ? MCOL[a.anim][1] : ANIMS[a.anim]; a.at += dt * (a.kind === 2 ? (a.anim === 'attack' ? a.boss ? 4 : 6 : a.anim === 'walk' ? 6 : a.fly ? 6 : 2) : a.anim === 'attack' ? RATE.attack * (a === hero ? RULE.attack(G).rate : 1) / (1 + (HOLD[a.at | 0] - 1) * Math.min(1, SYS.motion)) : a === hero && a.anim === 'walk' ? RATE.walk * (0.55 + 0.45 * (a.pace || 1)) : RATE[a.anim]); tickSpring(a, dt); if ((a.anim === 'attack' || a.anim === 'hit') && a.at >= cnt) { setAnim(a, 'idle'); a.at = 0; } a.fr = Math.floor(a.at) % (a.kind === 2 ? MCOL[a.anim][1] : ANIMS[a.anim]); a.sy = Math.round(a.y); if (a.inv > 0) a.inv -= dt; if (a.flash > 0) a.flash -= dt; if (a.emoT > 0) a.emoT -= dt; }

/* ── 맵 들어가기 ── */
const built = {}; let mapDef = null;
const mapName = id => { const d = S0.maps[id] || {}, l = d.layout && typeof d.layout === 'object' ? d.layout : MAPS[d.layout || id] || {}; return tr(d.name || l.name || id); };
const layoutOf = (id, d) => { const l = d.layout || id; if (typeof l !== 'string') return l; if (MAPS[l]) return MAPS[l]; throw new Error(tr`Can't find layout '${l}' for map '${id}'`); };
function dynObj(id, x, y, o = {}) { const D = OBJ[id], r = getObj(id), e = { kind: 0, id, o: r, name: o.id || null, x: Math.round(x - r.w / 2), y: Math.round(y) - r.h + 1, w: r.w, h: r.h, bx: Math.round(x), by: Math.round(y), sy: D.flat ? -1 : Math.round(y), sh: D.sh, tall: !!D.tall, foot: D.solid ? D.solid[0] : 10, a: 1, rate: r.rate || 7, dyn: true }; if (D.solid) dynSolid.push([x, y, D.solid[0], D.solid[1], e]); if (D.light) dynLamps.push({ x: e.bx, y: e.by, ly: e.by - D.light.y, r: D.light.r, k: D.light.k, hue: D.light.hue }); return e; }
let dynLamps = [], evs = [];
function swapObj(e, id) { const D = OBJ[id], r = getObj(id); e.id = id; e.o = r; e.w = r.w; e.h = r.h; e.x = Math.round(e.bx - r.w / 2); e.y = e.by - r.h + 1; dynSolid = dynSolid.filter(s => s[4] !== e); if (D.solid) dynSolid.push([e.bx, e.by, D.solid[0], D.solid[1], e]); }
const ok = c => { try { return !c || c(g); } catch (e) { report(e); return false; } };
function spawnMons() { (mapDef.monsters || []).forEach((m, si) => { if (ok(m.when) && !(m.once && G.flags['kill:' + G.map + ':' + (m.id || m.type)])) for (let i = 0; i < (m.count || 1); i++) { let x = m.at[0] * 16, y = m.at[1] * 16; const c = mkMon(m.type, x, y, { ...m, src: m, si }); for (let k = 0; k < 30 && (i || !pass(c, x, y)); k++) { const a = Math.random() * 6.28, r = Math.random() * (m.range || 4) * 16; const X = m.at[0] * 16 + Math.cos(a) * r, Y = m.at[1] * 16 + Math.sin(a) * r * 0.8; if (pass(c, X, Y)) { x = X; y = Y; break; } } c.x = c.tx = x; c.y = c.ty = y; c.home = [m.at[0] * 16, m.at[1] * 16]; addActor(c); } }); }
/* ── 맵 준비 ──
   맵 하나를 그리는 데 느린 기기에서는 0.3초 넘게 걸린다. 그래서 걷는 동안 이어진 맵을 프레임마다 조금씩 그려 둔다.
   준비가 덜 된 채로 들어가면 남은 만큼만 그 자리에서 마저 그린다. 그린 맵은 최근 것만 남긴다 */
const KEEP_MAPS = 8, mapUse = [], ahead = { maps: [], jobs: [], now: null, id: null, rest: 0 };
function finishMap(id, m, L) { m.baseLamps = m.lamps; m.leafy = /^(grass|mud)/.test(TID[m.base].id); m.bright = /snow|sand|ice/.test(TID[m.base].id); m.defW = L; built[id] = m; useMap(id); return m; }
function useMap(id) { const i = mapUse.indexOf(id); if (i >= 0) mapUse.splice(i, 1); mapUse.push(id); while (mapUse.length > KEEP_MAPS) { const k = mapUse.find(k => !built[k] || built[k] !== M && k !== id); if (k === undefined) break; mapUse.splice(mapUse.indexOf(k), 1); delete built[k]; } }
function readyMap(id, L) { if (built[id] && built[id].def === L) { useMap(id); return built[id]; } let m; if (ahead.id === id && ahead.now && ahead.now.def === L) { m = ahead.now; while (!m.step()); } else m = new GameMap(L); ahead.now = null; return finishMap(id, m, L); }
const sceneSrc = new WeakMap(), sourceOf = D => { if (!sceneSrc.has(D)) sceneSrc.set(D, [D.onEnter, ...(D.npcs || []).map(n => n.talk), ...(D.events || []).map(e => e.run)].filter(f => typeof f === 'function').join('\n')); return sceneSrc.get(D); };
/* 여기서 갈 수 있는 맵과 곧 나올 수 있는 몬스터를 적어 둔다 */
function planAhead(id) { const D = S0.maps[id], src = sourceOf(D), next = [...(D.exits || []).map(e => e.to), ...[...src.matchAll(/\.(?:warp|cross)\((?:\s*['"]\w+['"]\s*,)?\s*['"]([\w-]+)['"]/g)].map(m => m[1])]; ahead.now = null; ahead.id = null; ahead.rest = 0.6; ahead.maps = [...new Set(next)].filter(k => k !== id && S0.maps[k]).slice(0, 4);
  const fights = [...src.matchAll(/['"]([a-z]\w*)['"]/g)].map(m => m[1]).filter(k => Object.prototype.hasOwnProperty.call(MON, k)); for (const k of new Set(fights)) if (MON[k].boss) monSheet(k); /* 보스 그림은 크다. 화면이 어두울 때 그려 둔다 */
  ahead.jobs = [...new Set([...fights, ...ahead.maps.flatMap(k => (S0.maps[k].monsters || []).map(m => m.type))])].filter(k => MON[k] && !MON[k].boss).map(k => () => monSheet(k)); }
/* 프레임마다 한 걸음. 화면이 이미 느리면 드물게 한다 */
function workAhead(dt, ms) { if ((ahead.rest -= dt) > 0) return; ahead.rest = ms > 50 ? 0.05 : 0; try { const j = ahead.jobs.shift(); if (j) return j(); if (ahead.now) { if (ahead.now.step()) { finishMap(ahead.id, ahead.now, ahead.now.def); ahead.now = null; } return; } if (!ahead.maps.length) return; /* 지금 가장 가까운 출구 쪽부터 */ const far = k => Math.min(1e9, ...(mapDef.exits || []).filter(e => e.to === k && e.rect).map(e => Math.hypot(e.rect[0] * 16 - hero.x, e.rect[1] * 16 - hero.y))); ahead.maps.sort((a, b) => far(a) - far(b)); const id = ahead.maps.shift(); const L = layoutOf(id, S0.maps[id]); if (built[id] && built[id].def === L) return; ahead.id = id; ahead.now = new GameMap(L, true); } catch (e) { ahead.now = null; /* 잘못된 맵은 들어갈 때 알린다 */ } }
function loadMap(id, at, fc) { if (G.practice && G.practice.map !== id) endPractice(); ART.clear(); if (hero) hero.dash = null; warmFx(G.skills.flatMap(k => SKILL[k] ? [SKILL[k].cast, SKILL[k].big, SKILL[k].hit, SKILL[k].step] : []).concat('barrier_loop').filter(Boolean));
  mapDef = S0.maps[id]; if (!mapDef) throw new Error(tr('Unknown map: ') + id); const L = layoutOf(id, mapDef); M = readyMap(id, L); planAhead(id);
  G.map = id; if (mapDef.outfit) { if (!G.wear) G.wear = G.sprite; G.sprite = mapDef.outfit; } else if (G.wear) { G.sprite = G.wear; G.wear = null; } /* 맵에 적힌 옷으로 갈아입고, 나가면 되돌린다 */ if (at) { G.x = at[0]; G.y = at[1]; } if (fc) G.face = fc; G.weather = mapDef.weather || null; envKey = ''; dynSolid = []; dynLamps = []; evs = []; actors.length = 0; for (const s of shots) s.on = false; for (const s of fxs) s.on = false; for (const s of nums) s.on = false;
  hero = baseActor({ id: 'hero', name: G.name, sheet: charSheet(G.sprite), x: G.x * 16, y: G.y * 16, row: FACE[G.face], hp: 1 }); actors.push(hero); const dyn = [];
  for (const n of mapDef.npcs || []) if (ok(n.when)) actors.push(mkNpc(n));
  spawnMons();
  (mapDef.chests || []).forEach((c, i) => { if (!ok(c.when)) return; const key = 'chest:' + id + ':' + (c.id || i), base = c.obj || 'chest', o = dynObj(base + (G.opened[key] ? '_open' : ''), c.at[0] * 16, c.at[1] * 16); dyn.push(o); evs.push({ x: o.bx, y: o.by, r: 24, on: 'action', label: tr('Open'), skip: () => G.opened[key], run: async g => { if (c.need && !G.items[c.need]) { sfx('cancel'); await g.say(null, tr`It's locked. You need: ${ITEM[c.need].name}.`); return; } const srv = NET.mode === 'server'; if (srv) await NET.req({ t: 'chest', key }); G.opened[key] = 1; swapObj(o, base + '_open'); sfx('chest'); playFx('sparkle', o.bx, o.by - 8); if (srv) { if (c.item) { sfx('item'); await ui.got(c.item, c.count || 1); } } else { if (c.gold) g.gold(c.gold); if (c.item) await g.give(c.item, c.count || 1); } if (c.run) await c.run(g); } }); });
  for (const s of mapDef.signs || []) if (ok(s.when)) { if (s.obj) dyn.push(dynObj(s.obj, s.at[0] * 16, s.at[1] * 16)); evs.push({ x: s.at[0] * 16, y: s.at[1] * 16, r: 26, on: 'action', label: tr('Read'), run: g => g.say(null, s.text) }); }
  for (const e of mapDef.exits || []) evs.push({ rect: e.rect.map(v => v * 16), on: 'touch', exit: true, skip: () => !ok(e.when), run: g => g.warp(e.to, e.at, e.face) });
  (mapDef.events || []).forEach((e, i) => { const key = 'once:' + id + ':' + (e.id || i); let o = null; if (e.obj) { o = dynObj(e.obj, e.at[0] * 16, e.at[1] * 16, e); if (ok(e.when)) dyn.push(o); else { dynSolid = dynSolid.filter(s => s[4] !== o); } } evs.push({ x: e.at ? e.at[0] * 16 : 0, y: e.at ? e.at[1] * 16 : 0, r: (e.r || 1.6) * 16, rect: e.rect ? e.rect.map(v => v * 16) : null, on: e.on || (e.rect ? 'touch' : 'action'), label: e.label || tr('Inspect'), o, skip: () => e.once && G.opened[key] || !ok(e.when), run: async g => { if (e.once) G.opened[key] = 1; try { await e.run(g, o); } catch (x) { if (x.quiet) delete G.opened[key]; throw x; } } }); });
  for (const a of actors) if (a.kind === 1 && !(a.def && a.def.fixed) && !pass(a, a.x, a.y)) snap: for (let r = 4; r < 120; r += 4) for (let k = 0; k < 16; k++) { const X = a.x + Math.cos(k * 0.3927) * r, Y = a.y + Math.sin(k * 0.3927) * r; if (pass(a, X, Y)) { a.x = a.tx = X; a.y = a.ty = Y; a.home = [X, Y]; break snap; } } // 막힌 곳이면 가까운 빈 땅으로
  M.lamps = M.baseLamps.concat(dynLamps); drawList = M.statics.concat(dyn, actors); drawList.sort((a, b) => a.sy - b.sy); for (const e of drawList) if (!e.kind) e.a = 1; cam.tgt = null; cam.ease = 0; for (const e of evs) e.inside = hits(e); playMusic(mapDef.music || L.music || null); NET.remap(); tell('map', { id }); ui.place(mapName(id)); if (W) aimCam(0); /* 첫 프레임 전에 onEnter가 끝나도 카메라가 제자리에서 시작한다 */ if (mapDef.onEnter) run(mapDef.onEnter);
}
const hits = e => e.rect ? hero.x > e.rect[0] && hero.x < e.rect[0] + e.rect[2] && hero.y > e.rect[1] && hero.y <= e.rect[1] + e.rect[3] : Math.hypot(hero.x - e.x, hero.y - e.y) < e.r;
const addActor = a => { actors.push(a); drawList.push(a); }; const delActor = a => { const i = actors.indexOf(a), j = drawList.indexOf(a); if (i >= 0) actors.splice(i, 1); if (j >= 0) drawList.splice(j, 1); };

/* 퀘스트와 보상의 조건: 가져올 아이템(need)과 쓰러뜨릴 몬스터(kill). 서버와 같은 규칙 */
const met = D => Object.entries(D.need || {}).every(([i, n]) => g.has(i, n)) && Object.entries(D.kill || {}).every(([k, n]) => g.kills(k) >= n);
const questStep = (D, n) => trAll(D.steps)[n - 1] || tr(D.name);
/* 언어가 바뀌면 이미 나와 있는 이름도 바꾼다 */
function relabel() { if (!G || !S0) return; G.name = sameName(G.name, (S0.hero || {}).name); for (const a of actors) { if (a === hero) a.name = G.name; else if (a.kind === 2) a.name = a.mon.name; else if (a.def && a.def.sprite) a.name = tr(a.def.name) || CHARS[a.def.sprite].name; } }
/* ── 이벤트 실행: 스토리의 async 함수에 g를 넘긴다 ── */
function report(e) { if (trial) { trial.push(String(e && e.message || e)); return; } console.error(e); ui.error(String(e && e.message || e)); }
async function run(fn, ...a) { const gen = ui.gen; ev.depth++; ev.busy++; inp.x = inp.y = 0; try { await fn(g, ...a); } catch (e) { if (!e.quiet) report(e); ui.closeAll(); } finally { if (gen === ui.gen) ev.depth = Math.max(0, ev.depth - 1); NET.story(); ev.busy = Math.max(0, ev.busy - 1); ev.fade = ev.busy ? ev.fade : 0; if (!ev.busy) ev.cross = null; if (!ev.busy) { cam.tgt = null; if (cam.ease === 0) cam.ease = 1; for (const x of actors) x.scripted = false; } } }
const task = f => new Promise(res => ev.tasks.push({ f, res })); function tickTasks(dt) { for (let i = ev.tasks.length - 1; i >= 0; i--) { const t = ev.tasks[i]; if (t.f(dt)) { ev.tasks.splice(i, 1); t.res(); } } }
const who = w => { if (!w || w === 'hero') return hero; if (typeof w === 'object') return w; const a = actors.find(a => a.id === w || a.tag === w); if (!a) throw new Error(tr`There is no '${w}' on this map`); return a; };
/* 서버 방식에서는 보상과 소지품을 서버만 바꿀 수 있다 */
const srvNo = n => { if (NET.mode === 'server') throw new Error(tr`On a server, list it in STORY.online and use g.grant instead of ${n}`); };
const g = {
  ask: (text, opts, w) => ui.askWith(w, text, opts),
  get state() { return G; }, get hero() { return hero; }, get map() { return G.map; }, stat: k => stat(k), squash: (w, q = 0.5) => squash(who(w), q), slow: s => slowMo(s),
  say(w, text) { const a = typeof w === 'string' ? actors.find(a => a.id === w && a.kind === 1) : w; const spr = w === 'hero' ? G.sprite : a && a.def ? a.def.sprite : typeof w === 'string' && CHARS[w] ? w : null, name = w === 'hero' ? G.name : a ? a.name : typeof w === 'string' ? (CHARS[w] ? CHARS[w].name : tr(w)) : ''; return ui.say(name, spr, trAll(text)); },
  async give(id, n = 1, quiet) { if (!ITEM[id]) throw new Error(tr('Unknown item: ') + id); srvNo('g.give'); G.items[id] = (G.items[id] || 0) + n; ui.hud(); if (quiet) { ui.toast(`${ITEM[id].name}${n > 1 ? ' ×' + n : ''}`, itemIcon(id)); sfx('coin'); } else { sfx('item'); await ui.got(id, n); } },
  take(id, n = 1) { srvNo('g.take'); const r = RULE.take(G, id, n); ui.hud(); return r; }, has: (id, n = 1) => (G.items[id] || 0) >= n, count: id => G.items[id] || 0,
  gold(n) { srvNo('g.gold'); if (n < 0 && G.gold + n < 0) return false; G.gold += n; if (n > 0) { sfx('coin'); ui.toast(tr`${n} gold`, itemIcon('coin')); } ui.hud(); return true; },
  flag: k => G.flags[k], set(k, v = true) { G.flags[k] = v; }, add(k, n = 1) { return G.flags[k] = (G.flags[k] || 0) + n; },
  /* 퀘스트: quest(id) 단계 확인(0=없음) / quest(id, 단계) 진행 / questDone(id) 완료와 보상 */
  quest(id, step) { const D = (S0.quests || {})[id]; if (!D) throw new Error(tr('Unknown quest: ') + id); const q = G.quests[id]; if (step === undefined) return q ? (q.done ? 99 : q.step) : 0; if (!q) { G.quests[id] = { step, done: false }; sfx('quest'); ui.toast(tr(D.main ? 'New main quest: ' : 'New quest: ') + tr(D.name)); } else if (q.step !== step) { q.step = step; sfx('quest'); ui.toast(tr('Quest updated: ') + questStep(D, step)); } SAVE.want = true; ui.hud(); return step; },
  kills: k => G.flags['count:' + k] || 0,
  async questDone(id) { const D = S0.quests[id], q = G.quests[id] || (G.quests[id] = { step: 1 }); if (q.done) return true; const r = D.reward || {}; if (NET.mode === 'server') { NET.story(); await NET.req({ t: 'quest', id }); } else if (!met(D)) return false; q.done = true; if (G.track === id) G.track = null; sfx('quest'); ui.toast(tr('Quest complete: ') + tr(D.name)); if (NET.mode === 'server') { for (const i in r.items || {}) { sfx('item'); await ui.got(i, r.items[i]); } } else { for (const i in D.need || {}) g.take(i, D.need[i]); if (r.gold) g.gold(r.gold); if (r.exp) gainExp(r.exp); for (const i in r.items || {}) await g.give(i, r.items[i]); } ui.hud(); SAVE.want = true; tell('quest', { id }); return true; },
  /* 보상: STORY.online.grants에 적어 둔 것을 준다. 혼자, 협동, 서버 방식에서 모두 똑같이 동작한다 */
  async grant(id) { const D = ((S0.online || {}).grants || {})[id]; if (!D) throw new Error(tr('Unknown grant: ') + id); if (NET.mode === 'server') { await NET.req({ t: 'grant', id }); if (D.skill) ui.toast(tr('New skill: ') + SKILL[D.skill].name, drawIcon(...SKILL[D.skill].icon)); for (const i in D.items || {}) { sfx('item'); await ui.got(i, D.items[i]); } return true; } if (D.once !== false && G.opened['grant:' + id] || !met(D)) return false; G.opened['grant:' + id] = 1; for (const i in D.need || {}) g.take(i, D.need[i]); if (D.gold) g.gold(D.gold); if (D.exp) gainExp(D.exp); if (D.skill) g.learn(D.skill); for (const i in D.items || {}) await g.give(i, D.items[i]); return true; },
  wait: s => { let t = 0; return task(dt => (t += dt) >= s); },
  move(w, to, o = {}) { const a = who(w), tx = o.by ? a.x + to[0] * 16 : to[0] * 16, ty = o.by ? a.y + to[1] * 16 : to[1] * 16, sp = (o.speed || 4) * 16; a.scripted = true; let lim = 12; return task(dt => { const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy); lim -= dt; if (d < sp * dt + 0.5 || lim < 0) { a.x = tx; a.y = ty; setAnim(a, 'idle'); a.scripted = false; if (o.face) a.row = FACE[o.face]; return true; } a.x += dx / d * sp * dt; a.y += dy / d * sp * dt; face(a, dx, dy); setAnim(a, 'walk'); return false; }); },
  face(w, d) { const a = who(w); if (FACE[d] !== undefined) a.row = FACE[d]; else { const b = who(d); face(a, b.x - a.x, b.y - a.y); } }, place(w, at, f) { const a = who(w); a.x = at[0] * 16; a.y = at[1] * 16; a.home = [a.x, a.y]; a.tx = a.x; a.ty = a.y; if (f) g.face(a, f); }, hide(w) { who(w).hidden = true; }, show(w) { who(w).hidden = false; },
  spawn(n) { const a = mkNpc(n); addActor(a); return a; }, remove(w) { delActor(who(w)); },
  emote(w, e, s = 1.1) { const a = who(w); a.emo = EMO[e] ? e : '!'; a.emoT = a.emoD = s; if (e === '!') sfx('alert'); return g.wait(s); }, jump(w, h = 14) { const a = who(w); let t = 0; sfx('jump'); squash(a, -0.5); return task(dt => { t += dt * 2.6; a.z = Math.max(0, Math.sin(Math.min(1, t) * 3.1416) * h); if (t >= 1) { a.z = 0; squash(a, 0.6); playFx('dust', a.x, a.y - 2); return true; } return false; }); }, act(w, an) { const a = who(w); setAnim(a, an); },
  fx(id, at) { if (Array.isArray(at)) playFx(id, at[0] * 16, at[1] * 16); else { const a = who(at); playFx(id, a.x, a.y - 14, a); } return g.wait(fxTime(id) * 0.8); }, sound: k => sfx(k), music: k => playMusic(k), shake(p = 3, s = 0.5) { cam.amp = p; cam.shake = s; return g.wait(s); },
  fade(on, s = 0.4, col = '#0e0c1c') { ev.fadeCol = col; const a = ev.fade, b = on ? 1 : 0; let t = 0; return task(dt => { t += dt / s; ev.fade = a + (b - a) * Math.min(1, t); return t >= 1; }); }, camera(at, s = 1) { cam.ease = 1; cam.tgt = at === null ? null : Array.isArray(at) ? { x: at[0] * 16, y: at[1] * 16 } : who(at); return g.wait(s); },
  async warp(map, at, f) { if (NET.mode === 'server') { const r = await NET.req({ t: 'warp', map }); at = [r.x / 16, r.y / 16]; } sfx('door'); await g.fade(true, 0.25); { let n = 0; await task(() => ++n > 1); } loadMap(map, at, f); ev.fade = 1; SAVE.want = true; await g.fade(false, 0.3); },
  /* 수련장: 그 맵에 있는 동안만 모든 기술을 마음껏 쓴다. 나가면 배운 기술과 칸, HP와 MP가 원래대로 돌아온다 */
  async practice(map, at, face, list) { srvNo('g.practice'); if (!S0.maps[map]) throw new Error(tr('Unknown map: ') + map); if (!G.practice) { const keep = {}; for (const k of ['skills', 'skill', 'bar', 'hp', 'mp']) keep[k] = G[k] === undefined ? null : JSON.parse(JSON.stringify(G[k])); G.practice = { map, keep }; } G.practice.map = map; G.skills = (list || Object.keys(SKILL)).filter(k => SKILL[k]); ui.known = null; await g.warp(map, at, face); ui.hud(); },
  /* 기술 칸을 한꺼번에 끼운다 */
  skillSlots(list) { const L = skillBar(); list.slice(0, L.length).forEach((k, i) => { if (G.skills.includes(k) && L[i] !== k) setSlot(i, k); }); ui.hud(); },
  hour(h) { if (h === undefined) return G.hour; G.hour = h; envKey = ''; ui.time(); }, flow(v) { flow = v; ui.time(); }, weather(w) { G.weather = w || 'none'; envKey = ''; }, heal(hp = 9999, mp = 9999) { if (NET.mode === 'server') NET.req({ t: 'rest' }).catch(e => ui.toast(e.message)); else G.hp = Math.min(stat('maxhp'), G.hp + hp); if (NET.mode !== 'server') G.mp = Math.min(stat('maxmp'), G.mp + mp); sfx('heal'); playFx('heal', hero.x, hero.y - 14, hero); ui.hud(); }, hurt(n) { hurtHero(n, hero.x, hero.y + 8, true); }, exp: n => { srvNo('g.exp'); gainExp(n); }, learn(id) { srvNo('g.learn'); if (!G.skills.includes(id)) { G.skills.push(id); if (!G.skill) G.skill = id; sfx('level'); ui.toast(tr('New skill: ') + SKILL[id].name, drawIcon(...SKILL[id].icon)); ui.hud(); } }, /* 직업. job('mage')는 바로 그 직업이 되고, job()이나 job(['mage', 'archer'])는 고르는 화면을 연다. 고른 이름을 돌려준다
     { sprite: false | 'id', keep: true, title, ok: '버튼 글자', cancel: true } */
  async job(a, o = {}) { srvNo('g.job'); let id = a; if (typeof a !== 'string') { const L = (a || Object.keys(JOB)).filter(k => JOB[k]); id = await ui.jobs(L, o); if (!id) return null; } if (!JOB[id]) throw new Error(tr('Unknown class: ') + id); if (G.practice) endPractice(); const was = G.job, keep = o.keep === undefined ? SYS.jobs.forget === false : o.keep; if (RULE.setJob(G, id, S0.hero || {}, { keep })) { const sp = o.sprite === undefined ? JOB[id].sprite : o.sprite; if (sp) g.sprite(sp); G.buff = {}; clearCool(); G.bar = null; skillBar(); ui.known = null; if (was || !o.quiet) { sfx('level'); playFx('levelup', hero.x, hero.y - 14, hero); } warmFx(G.skills.flatMap(k => SKILL[k] ? [SKILL[k].cast, SKILL[k].big, SKILL[k].hit] : []).filter(Boolean)); ui.hud(); tell('job', { job: id }); } return id; },
  isJob: id => id === undefined ? !!G.job : G.job === id,
  sprite(id) { G.sprite = id; if (G.wear) G.wear = id; hero.sheet = charSheet(id); },
  shop: (list, o) => ui.shop(list, o), forge: o => ui.forge(o),
  /* 여관. 값을 치르고 자면 아침이 되고 HP와 MP가 찬다. 잤으면 true.
     { price, who, bed: [x, y], hour: 7 | null, save: true, say: { ask, yes, no, poor, night, morning }, onNight: async g => {…} } */
  async inn(o = {}) { const s = { ask: tr`A night is ${o.price || 0} gold. Will you stay?`, yes: 'I\'ll stay', no: 'Not tonight', poor: 'You\'re a little short. Come back any time.', night: 'Sleep well.', morning: 'Good morning! Did you rest well?', ...(o.say || {}) }, c = o.price || 0, who = o.who || null, T = x => tr(typeof x === 'function' ? x(c) : x); if (await g.ask(T(s.ask), [T(s.yes), T(s.no)], who) !== 0) return false; if (G.gold < c) { sfx('cancel'); if (s.poor) await g.say(who, T(s.poor)); return false; } if (NET.mode === 'server') await NET.req({ t: 'inn' }); else { G.gold -= c; if (c) sfx('coin'); } ui.hud(); if (s.night) await g.say(who, T(s.night)); await g.fade(true, 0.9); sfx('lull'); if (o.bed) { hero.x = o.bed[0] * 16; hero.y = o.bed[1] * 16; hero.row = 0; } if (o.onNight) await o.onNight(g); await g.wait(1.1); if (o.hour !== null) g.hour(o.hour === undefined ? 7 : o.hour); G.hp = stat('maxhp'); G.mp = stat('maxmp'); await g.fade(false, 0.9); playFx('bloom', hero.x, hero.y - 14, hero); sfx('heal'); ui.hud(); await g.wait(0.7); if (s.morning) await g.say(who, T(s.morning)); if (o.save !== false && SAVE.mode() !== 'none' && NET.mode !== 'server' && await g.ask(tr('Save your journey so far?'), [tr('Save'), tr('Not now')]) === 0) await g.save(); return true; }, save: slot => ui.save(slot), get online() { return NET.mode; }, get friends() { return [...NET.peers.values()].map(p => ({ name: p.n, lv: p.lv, map: p.m })); }, chat: s => NET.say(s), get lang() { return LANG; }, t: x => tr(x), toast: x => ui.toast(tr(x)),
  /* 전투: battle([['slime',[x,y]],…]) 모두 쓰러뜨릴 때까지 기다린다. 이 동안 조작이 풀린다 */
  async battle(list, o = {}) { const m0 = M, prev = mus.id, b = ev.busy; if (NET.mode === 'server') { if (!o.id) throw new Error(tr('On a server, list the battle in STORY.online.battles and call g.battle(list, { id })')); const won = new Promise((res, rej) => NET.reqs.set('b:' + o.id, { res, rej })); won.catch(() => { }); try { await NET.req({ t: 'battle', id: o.id }); } catch (e) { NET.reqs.delete('b:' + o.id); throw e; } if (o.music !== false) playMusic(o.music || 'battle'); ev.busy = 0; try { await won; } finally { ev.busy += b; ui.boss(null); } playMusic(prev); return true; }
    const L = list.map(([t, at, q]) => { const m = mkMon(t, at[0] * 16, at[1] * 16, { range: 12, sight: 14, ...(q || {}), solo: true }); addActor(m); playFx('poof', m.x, m.y - 12); return m; }); if (o.music !== false) playMusic(o.music || 'battle'); ev.busy = 0; ui.boss(L.find(m => m.boss) || null); let lost = false; await task(() => { if (M !== m0 || !actors.includes(hero)) { lost = true; return true; } return L.every(m => m.dead); }); ev.busy += b; ui.boss(null); if (lost) throw quiet(tr('You left the battle')); playMusic(prev); return true; },
  objSwap(o, id) { swapObj(o, id); }, objRemove(o) { dynSolid = dynSolid.filter(s => s[4] !== o); const j = drawList.indexOf(o); if (j >= 0) drawList.splice(j, 1); }, title: t => ui.title(t), end: t => { tell('end', { lv: G.lv, sec: Math.round(G.sec || 0) }); return ui.ending(t); }, event: (n, d) => tell(n, d)
};

/* ── 전투 ── */
const tellNew = was => { G.skills.filter(k => !was.includes(k) && SKILL[k]).forEach((k, i) => setTimeout(() => { if (G) ui.toast(tr('New skill: ') + SKILL[k].name, drawIcon(...SKILL[k].icon)); }, 1300 + i * 1500)); };
function gainExp(n) { const was = G.skills.slice(), up = RULE.addExp(G, n); if (up) { if (SYS.formula.levelUp) SYS.formula.levelUp(G, g); sfx('level'); playFx('levelup', hero.x, hero.y - 14, hero); squash(hero, -0.7); ui.toast(tr`You reached level ${G.lv}`); tellNew(was); tell('level', { lv: G.lv }); } ui.hud(); }
/* 맞은 모습 → 실제로 깎기 → 쓰러지는 모습 → 전리품. 함께할 때는 이 넷이 서로 다른 기기에서 일어난다 */
function showHit(m, dmg, kx, ky, crit, mine = true) { m.flash = 0.16; popNum(dmg, m.x, m.y - m.sheet.h * 0.7, crit ? '#ffd766' : '#fff3d8', crit); squash(m, m.boss ? 0.16 : crit ? 0.75 : 0.5); if (!m.boss) setAnim(m, 'hit'); if (mine) { hitStop(m.hp <= 0 ? 0.1 : crit ? 0.12 : 0.055); const q = Math.hypot(kx, ky) || 1; cam.kick = crit ? 0.16 : 0.09; cam.kx = kx / q; cam.ky = ky / q; if (m.boss) { cam.amp = 1; cam.shake = 0.08; } sfx('hit'); } }
function applyHit(m, dmg, kx, ky, push, crit, mine) { m.hp -= dmg; if (m.mon.keep) { m.kt = T; if (m.hp < 1) m.hp = m.max; } if (m.stopK === 'sleep') m.stopT = 0; showHit(m, dmg, kx, ky, crit, mine); if (crit) push *= 1.4; const d = Math.hypot(kx, ky) || 1; if (!m.boss) { m.vx = kx / d * push; m.vy = ky / d * push; m.st = 'hurt'; m.cd = 0.25; } if (m.hp <= 0) killMon(m); }
function hurtMon(m, dmg, kx, ky, push = 130, crit = false) { if (m.dead) return; if (NET.mode === 'server') return; dmg = calcDamage(dmg, m.mon.stat.def, { crit }); if (!m.pup) { applyHit(m, dmg, kx, ky, push, crit, true); return dmg; } const h = [...NET.peers.values()].find(p => p.h && p.m === G.map); if (!h) return; m.hp = Math.max(1, m.hp - dmg); m.predT = performance.now() + 450 + NET.lag * 3000; showHit(m, dmg, kx, ky, crit, true); NET.ev('h', h.id, m.mid, dmg, Math.round(kx), Math.round(ky), crit ? 1 : 0, Math.round(push)); return dmg; }
function fallMon(m) { m.dead = true; m.dying = m.boss ? 0.9 : 0.24; sfx(m.boss ? 'boom' : 'kill'); squash(m, 0.6); if (m.boss) { if (ui.bossOf() === m) ui.boss(null); slowMo(0.8); playFx('explosion', m.x, m.y - m.sheet.h * 0.35); cam.amp = 4; cam.shake = 0.6; for (let i = 0; i < 4; i++) setTimeout(() => playFx('explosion', m.x + (Math.random() - 0.5) * 40, m.y - Math.random() * 40), i * 160); } }
function lootMon(m) { for (const [id, n] of RULE.loot(m.mon)) drop(id, n, m.x, m.y); gainExp(m.mon.stat.exp); G.flags['count:' + m.id] = (G.flags['count:' + m.id] || 0) + 1; const s = m.src || mapDef.monsters && mapDef.monsters[m.si]; if (s) { if (s.once) G.flags['kill:' + G.map + ':' + (s.id || s.type)] = true; if (s.onKill) run(s.onKill); } if (S0.onKill) S0.onKill(g, m.id); }
function killMon(m) { fallMon(m); if (NET.share(m)) NET.ev('d', m.mid); if (m.src && !m.src.once && m.src.respawn !== 0) respawn.push({ t: m.src.respawn || 25, m: m.src, si: m.si, map: G.map }); lootMon(m); }
const respawn = [], dropSheets = {}; function dropSheet(id) { if (dropSheets[id]) return dropSheets[id]; const o = id === 'gold' ? itemIcon('coin') : itemIcon(id), c = mk(12, 12), h = cx(c); h.imageSmoothingEnabled = false; h.drawImage(o, 0, 0, 16, 16, 0, 0, 12, 12); const s = { c: o, w: 16, h: 16, n: 1 }; s.sil = silOf(s); return dropSheets[id] = s; }
function drop(id, n, x, y) { if (NET.mode === 'server') return; const a = baseActor({ kind: 3, id, n, sheet: dropSheet(id), x, y, vx: (Math.random() - 0.5) * 70, vy: (Math.random() - 0.5) * 50, z: 1, vz: 90, life: 25 }); a.sx = a.syy = 0; addActor(a); }
function heroHit(dmg, fx0, fy) { popNum(dmg, hero.x, hero.y - 26, '#ff7a66'); squash(hero, 0.55); hitStop(0.07); sfx('hurt'); hero.inv = 0.9; hero.flash = 0.12; const dx = hero.x - fx0, dy = hero.y - fy, d = Math.hypot(dx, dy) || 1; hero.vx = dx / d * 90; hero.vy = dy / d * 90; hero.at = 0; if (!RULE.firm(G)) { if (fights()) hero.anim = 'hit'; hero.kb = 0.22; } cam.amp = 2; cam.shake = 0.15; }
function blocked() { hero.inv = 0.5; playFx('guard', hero.x, hero.y - 14, hero); sfx('guard'); ui.hud(); }
function strikeBack(k) { blocked(); const s = SKILL[k].buff.counter; sfx('slam'); ART.use({ x: hero.x, y: hero.y, r: hero.row, me: true, look: NET.mode === 'server', pw: [stat('mat') + 2, stat('atk') + 1] }, s); if (s.big) NET.ev('f', s.big, Math.round(hero.x), Math.round(hero.y - 14)); }
function hurtHero(dmg, fx0, fy, force) { if (NET.mode === 'server' || NET.on && document.hidden || hero.inv > 0 && !force || G.hp <= 0 || ev.busy && !force) return; const ct = RULE.counter(G); if (ct) return strikeBack(ct); dmg = RULE.hitPlayer(G, dmg); if (!dmg) return blocked(); G.hp = Math.max(G.practice ? 1 : 0, G.hp - dmg); heroHit(dmg, fx0, fy); ui.hud(); if (G.hp <= 0) tell('down', { map: G.map }); if (G.hp <= 0) run(S0.onDown || (async g => { playMusic('sad'); await g.fade(true, 0.9, '#2a0f1c'); await g.say(null, tr('Everything goes dark…')); G.hp = stat('maxhp'); G.mp = stat('maxmp'); G.gold = Math.floor(G.gold * 0.8); const s = S0.start; loadMap(G.flags.home ? G.flags.home[0] : s.map, G.flags.home ? G.flags.home[1] : s.at, 'down'); ev.fade = 1; await g.fade(false, 0.6); })); }
function shoot(k, x, y, vx, vy, dmg, mine, look) { let s = shots[0]; for (const q of shots) if (!q.on) { s = q; break; } s.on = true; s.k = k; s.x = x; s.y = y; s.vx = vx; s.vy = vy; s.dmg = dmg; s.mine = !!mine; s.t = 0; s.look = !!look; s.s = s.u = null; s.seen = null; s.c = BOLT[k] ? boltCanvas(k, Math.atan2(vy, vx)) : shotCanvas(k); return s; }
const HITFX = { fire: 'fire', ice: 'ice', spore: 'poison', poison: 'poison', web: 'poof', rock: 'dust', leaf: 'leaves', bolt: 'lightning' };
async function useItem(id) { const it = ITEM[id]; if (!it.use || !G.items[id]) return false; let r; if (NET.mode === 'server') { try { r = (await NET.req({ t: 'use', id })).r; } catch (e) { ui.toast(e.message); return false; } } else r = RULE.use(G, id); if (!r) return false; if (r.full) { sfx('cancel'); ui.toast(tr('You don\'t need that right now')); return false; } if (r.bomb) { playFx('explosion', hero.x, hero.y - 12); NET.ev('f', 'explosion', Math.round(hero.x), Math.round(hero.y - 12)); sfx('boom'); cam.amp = 3; cam.shake = 0.3; for (const m of actors.slice()) if (m.kind === 2 && Math.hypot(m.x - hero.x, m.y - hero.y) < 64) hurtMon(m, r.bomb, m.x - hero.x, m.y - hero.y); } else { playFx('heal', hero.x, hero.y - 14, hero); sfx('heal'); sfx('drink'); squash(hero, -0.3); if (r.hp) popNum('+' + r.hp, hero.x, hero.y - 26, '#a8f07a'); } if (it.onUse) run(it.onUse); ui.hud(); return true; }
/* 기술: 계산과 순서는 54-skill.js가 정하고, 여기서는 화면에 보이고 실제로 깎는다. u.look이면 보이기만 한다(서버에 있을 때, 다른 사람이 쓴 것) */
const ART = makeSkills({ get skills() { return SKILL; } }, {
  mons: () => actors.filter(m => m.kind === 2 && !m.dead), free: (x, y) => pass(hero, x, y), wall: (x, y) => { x |= 0; y |= 0; return x < 0 || y < 0 || x >= M.W || y >= M.H || !!M.solidO[y * M.W + x] || !!TID[M.ids[y * M.W + x]].wall; },
  hit(u, m, s, kx, ky, push) { if (u.look) return 0; if (s.basic) { const cr = Math.random() * 100 < stat('crit'); if (RULE.gainMp(G)) ui.hud(); return hurtMon(m, RULE.swing(G) * (cr ? 1.8 : 1), kx, ky, push, cr) || 0; } return hurtMon(m, u.pw[s.phys ? 1 : 0] * s.pow, kx, ky, push) || 0; },
  status(u, m, k, sec) { if (u.look) return; if (setStatus(m, k, sec) && NET.share(m)) NET.ev('z', m.mid, k, Math.round(sec * 100)); },
  heal(u, n) { if (u.look || G.hp <= 0) return; G.hp = Math.min(stat('maxhp'), G.hp + n); popNum('+' + n, hero.x, hero.y - 26, '#a8f07a'); ui.hud(); },
  shoot(u, s, x, y, vx, vy) { const o = shoot(s.shot, x, y, vx, vy, 0, true, u.look); o.s = s; o.u = u; },
  fx(id, x, y, o = {}) { const on = o.on && (o.on.act || (o.on.me ? hero : null)); playFx(id, x, y, on || undefined, o.late || 0, o.to ? o.to.me ? hero : o.to.act || o.to : null); },
  go(u, s, dx, dy, n, t) { if (!u.me) return; hero.dash = { t, vx: dx * n / t, vy: dy * n / t, hide: !!s.blink, g: 0, len: t, high: s.high || 0 }; hero.inv = Math.max(hero.inv || 0, t + 0.15); if ((s.dash || s.leap) && fights()) { hero.anim = 'attack'; hero.at = 0; hero.struck = true; } }
});
function setStatus(m, k, sec) { if (m.dead || !(sec > 0)) return false; if (k === 'slow') m.slowT = Math.max(m.slowT || 0, T + sec); else { if (k === 'air') { m.airT = T + sec; m.airL = sec; k = 'stun'; } const on = m.stopT > T; m.stopT = Math.max(m.stopT || 0, T + sec); if (!(on && (k === 'sleep' || m.airT > T))) m.stopK = k; } return true; } // 얼거나 어지러운 적은 재워도 그대로다. 잠든 것으로 바뀌면 맞을 때 풀려 버린다
/* 기술 칸. G.bar = { on: [칸마다 기술 또는 null], seen: [한 번 넣어 본 기술] }
   새로 배운 기술은 빈칸에 저절로 들어가고, 플레이어가 뺀 기술은 다시 넣지 않는다. G.skill은 마지막에 쓴 기술 */
function skillBar() { const n = clampi(SYS.skillSlots | 0, 1, 4), ok = k => G.skills.includes(k) && SKILL[k]; let B = G.bar; if (!B || !Array.isArray(B.on) || !Array.isArray(B.seen)) B = G.bar = { on: [], seen: [] }; B.on = Array.from({ length: n }, (_, i) => ok(B.on[i]) && B.on.indexOf(B.on[i]) === i ? B.on[i] : null); B.seen = B.seen.filter(ok); for (const k of [G.skill, ...G.skills]) if (ok(k) && !B.seen.includes(k)) { B.seen.push(k); const i = B.on.indexOf(null); if (i >= 0 && !B.on.includes(k)) B.on[i] = k; } if (n === 1 && ok(G.skill)) B.on[0] = G.skill; return B.on; }
/* i번 칸에 k를 끼운다. 다른 칸에 있었으면 서로 바꾸고, 그 칸에 이미 있으면 뺀다 */
function setSlot(i, k) { const L = skillBar(); if (!(i in L) || !G.skills.includes(k)) return; const j = L.indexOf(k); if (L.length === 1) { L[0] = G.skill = k; } else if (j === i) L[i] = null; else { if (j >= 0) L[j] = L[i]; L[i] = k; } NET.story(); ui.hud(); }
/* 쿨타임은 기술마다 따로 돈다. 다른 기술은 GAP초 뒤부터 이어서 쓸 수 있고, 조금 일찍 누른 것은 기억했다가 쓴다 */
const CD = {}, GAP = 0.25; let gapT = 0, skNext = null, chantOn = null;
const clearCool = () => { for (const k in CD) delete CD[k]; gapT = 0; skNext = chantOn = null; };
const lookOf = s => Math.max(0, ...['cast', 'big', 'step', 'hit', 'fx'].map(p => FXD[s[p]]).filter(Boolean).map(f => f.n / (f.fps || 12)));
const skillCool = k => coolOf(SKILL[k], lookOf(SKILL[k])), coolLeft = k => Math.max(0, (CD[k] || 0) - T);
function castSkill(k = G.skill, said = false) { wake(); const s = SKILL[k]; if (!s || chantOn || ev.busy || paused || G.hp <= 0) return; const busy = hero.dash || hero.anim === 'attack' || hero.anim === 'hit', left = Math.max(coolLeft(k), gapT - T); if (busy || left > 0) { if (left < 0.3) skNext = { k, t: T + 0.35 }; return; } skNext = null; if (G.practice) G.mp = Math.max(G.mp, s.mp); if (G.mp < s.mp) { sfx('cancel'); return ui.toast(tr('Not enough MP')); } const no = !G.practice && RULE.lacks(G, s); if (no) { sfx('cancel'); return ui.toast(tr({ sword: 'You need a sword for that', bow: 'You need a bow for that', fist: 'You need empty hands for that' }[no])); } G.skill = k;
  if (s.chant > 0 && !said) { chantOn = { k, t: s.chant, len: s.chant, map: G.map }; setAnim(hero, 'idle'); playFx(s.cast || 'cast_dark', hero.x, hero.y - 14, hero); sfx('select'); return; }
  CD[k] = T + skillCool(k); gapT = T + GAP;
  const srv = NET.mode === 'server', u = { x: hero.x, y: hero.y, r: hero.row, me: true, look: srv, pw: [stat('mat') + 2, stat('atk') + 1] }; let c = null; if (srv) { NET.cmd({ t: 'skill', k, r: hero.row }); G.mp -= s.mp; } else c = RULE.cast(G, k);
  hero.cast = 0.25; squash(hero, -0.35); sfx(s.sound || { fire: 'fire', ice: 'ice', lightning: 'thunder', heal: 'heal', holy: 'warp', leaves: 'swing' }[s.fx] || 'fire'); const late = (s.leap ? leapTime(s) : s.delay || 0) * 1000; if (s.shake) setTimeout(() => { cam.amp = s.shake; cam.shake = 0.35; }, late); if (s.thud) setTimeout(() => sfx(s.thud), late); ART.use(u, s); if ((s.phys || G.job) && !hero.dash && fights()) { setAnim(hero, 'attack'); hero.at = 0; hero.struck = true; } hero.bare = s.kind === 'fist'; // 몸은 공격 동작을 함께 쓴다. 무투면 무기를 안 그린다
  if (c) { if (c.heal) popNum('+' + c.heal, hero.x, hero.y - 26, '#a8f07a'); NET.ev('x', k, Math.round(hero.x), Math.round(hero.y), hero.row, Math.round(c.mat)); } ui.hud(); }
/* 다른 사람이 쓴 기술 */
function peerSkill(a, k, x, y, r, mat) { const s = own1(SKILL, k); if (!s) return; ART.use({ x, y, r, look: true, act: a || null }, s); if (s.party && mat && NET.mode !== 'server' && G.hp > 0 && Math.hypot(hero.x - x, hero.y - y) < 96) { const n = RULE.bless(G, k, mat); playFx(s.big || 'heal', hero.x, hero.y - 14, hero); if (n) popNum('+' + n, hero.x, hero.y - 26, '#a8f07a'); ui.hud(); } }
const own1 = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
/* 강화가 끝나는 때, 몬스터가 걸린 상태, 지나간 자취 */
function endPractice() { const P = G.practice; delete G.practice; for (const k in P.keep) G[k] = P.keep[k] === null && k === 'bar' ? undefined : P.keep[k]; G.buff = {}; ui.known = null; }
function tickCast(dt) {
  if (chantOn) { const c = chantOn; c.t -= dt; if (hero.anim === 'hit' || hero.anim === 'attack' || hero.dash || ev.busy || G.hp <= 0 || G.map !== c.map) { chantOn = null; if (G.hp > 0 && hero.anim === 'hit') sfx('cancel'); } else if (c.t <= 0) { chantOn = null; castSkill(c.k, true); } else hero.cast = Math.max(hero.cast || 0, 0.05); }
  else if (skNext) { if (T > skNext.t || ev.busy) skNext = null; else if (!coolLeft(skNext.k) && gapT <= T && !hero.dash && hero.anim !== 'attack' && hero.anim !== 'hit') castSkill(skNext.k); } ui.cools(); }
let stT = 0; function tickSkills(dt) { tickCast(dt); for (const m of actors) if (m.airL) { const q = (m.airT - T) / m.airL; if (q <= 0 || m.dead) { m.airL = 0; m.z = 0; } else if (!m.boss) m.z = Math.sin(q * 3.1416) * 30; } if (G.practice) { if (G.mp < stat('maxmp')) { G.mp = stat('maxmp'); ui.hud(); } if (G.hp > 0 && G.hp < stat('maxhp') * 0.3) { G.hp = stat('maxhp'); playFx('heal', hero.x, hero.y - 14, hero); ui.hud(); } for (const m of actors) if (m.kind === 2 && m.mon.keep && m.hp < m.max && T - (m.kt || 0) > 2.5) m.hp = m.max; } if (!ev.busy) ART.tick(dt); if (G.hp > 0) { const q = RULE.buffs(G, dt, NET.mode === 'server'); if (q.heal) { popNum('+' + q.heal, hero.x, hero.y - 26, '#a8f07a'); playFx('sparkle', hero.x, hero.y - 14, hero); ui.hud(); } if (q.end.length) ui.hud(); } else if (G.buff) delete G.buff;
  if (G.buff && G.buff.haste && hero.anim === 'walk') { hero.ht = (hero.ht || 0) - dt; if (hero.ht <= 0) { ghost(hero); hero.ht = 0.09; } } ui.buffs(); stT -= dt; if (stT > 0) return; stT = 0.75; for (const m of actors) if (m.kind === 2 && !m.dead) { if (m.stopT > T + 0.1) playFx('st_' + m.stopK, m.x, m.y - 14 - (m.stopK === 'freeze' ? 0 : Math.max(0, m.sheet.h - 30)), undefined); else if (m.slowT > T + 0.1) playFx('st_slow', m.x, m.y - 14, m); } }
/* 다가가서 누를 수 있는 것 찾기 */
function target() { let b = 30, r = null; for (const a of actors) if (a.kind === 1 && a !== hero && !a.hidden && a.def && a.def.talk) { const d = Math.hypot(a.x - hero.x, a.y - hero.y); if (d < b) { b = d; r = { a, label: tr('Talk') }; } } if (r) return r; for (const e of evs) if (e.on === 'action' && hits(e) && !e.skip?.()) { const d = Math.hypot(e.x - hero.x, e.y - hero.y); if (!r || d < b) { b = d; r = { e, label: e.label }; } } return r; }
function talkTo(a) { face(a, hero.x - a.x, hero.y - a.y); face(hero, a.x - hero.x, a.y - hero.y); setAnim(a, 'idle'); setAnim(hero, 'idle'); a.scripted = true; sfx('select'); run(a.def.talk, a).then(() => { a.scripted = false; a.wait = 1.5; }); }
function action() { wake(); if (ui.press()) return; if (ev.busy || paused || G.hp <= 0) return; const t = target(); if (t) return t.a ? talkTo(t.a) : (setAnim(hero, 'idle'), run(t.e.run)); if (hero.anim !== 'attack' && hero.anim !== 'hit' && !(!fights() && hero.cast > 0)) { if (fights()) setAnim(hero, 'attack'); else { hero.cast = 0.3; playFx('slash', hero.x + [0, 0, 16, -16][hero.row], hero.y - 12 + [12, -14, 0, 0][hero.row]); } hero.struck = false; hero.bare = false; hero.at = 0; squash(hero, 0.35); sfx(RULE.attack(G).sound || 'swing'); if (!fights()) strike(); } }
/* 마법사처럼 지팡이를 든 몸은 직업이 있을 때만 공격 동작을 한다. 직업 없는 이야기는 예전처럼 베는 이펙트만 낸다 */
const fights = () => hero.sheet.n > 6 && (canFight(G.sprite) || !!G.job);
/* 날아가는 기본 공격. 남이 쏜 것은 보이기만 한다 */
function shootBasic(s) { const look = NET.mode === 'server'; ART.use({ x: hero.x, y: hero.y, r: hero.row, me: true, look }, s); squash(hero, 0.25); NET.ev('b', s.shot, Math.round(hero.x), Math.round(hero.y), hero.row, Math.round(s.range), Math.round(s.speed)); }
function peerShot(shot, x, y, r, range, speed, a) { if (a) a.arm = shot === 'arrow' ? 'bow' : 'staff'; if (BOLT[shot] || SHOT[shot]) ART.use({ x, y, r, look: true }, { basic: true, shot, range, speed }); }
function strike() { hero.struck = true; const d = [[0, 1], [0, -1], [1, 0], [-1, 0]][hero.row], A = RULE.attack(G), B = RULE.basic(G); let got = false; if (B) shootBasic(B); else { squash(hero, -0.5); ghost(hero); move(hero, d[0] * 3, d[1] * 3); playFx('dust', hero.x - d[0] * 6, hero.y - 2); } if (NET.mode === 'server') NET.cmd({ t: 'atk', r: hero.row }); else if (!B) for (const m of actors.slice()) if (m.kind === 2 && !m.dead) { const dx = m.x - hero.x, dy = m.y - hero.y, q = Math.hypot(dx, dy), R = A.reach + (m.boss ? 15 : 0); if (q < R && (q < 13 || (dx * d[0] + dy * d[1]) / q > 0.25)) { const cr = Math.random() * 100 < stat('crit'); playFx(A.hit || 'hit', m.x, m.y - m.sheet.h * 0.4); hurtMon(m, RULE.swing(G) * (cr ? 1.8 : 1), dx, dy, A.push, cr); got = true; } } if (got && RULE.gainMp(G)) ui.hud(); for (const e of drawList) if (!e.kind && (e.id === 'dummy' || /^(pot_|barrel|crate$)/.test(e.id)) && Math.hypot(e.bx - hero.x - d[0] * 12, e.by - hero.y - d[1] * 10) < 18) { sfx('hit'); e.jig = 0.25; playFx('hit', e.bx, e.by - 14); if (e.dyn !== undefined && /^pot_/.test(e.id)) { playFx('poof', e.bx, e.by - 8); drop('gold', 1 + (Math.random() * 4 | 0), e.bx, e.by); g.objRemove(e); } } }

/* ── 몬스터 행동 ── */
let aiM = null; const CUE = { dash: m => { squash(m, -0.6); playFx('dust', m.x, m.y - 2); }, trail: (m, dt) => { m.gt = (m.gt || 0) - dt; if (m.gt <= 0) { ghost(m); m.gt = 0.055; } }, strike: (m, act) => { squash(m, -0.45); if (act === 'slam') { playFx('ring', m.x, m.y - 4); if (NET.share(m)) NET.ev('f', 'ring', Math.round(m.x), Math.round(m.y - 4)); sfx('boom'); cam.amp = 3; cam.shake = 0.25; } else if (act === 'shot') sfx('fire'); }, ready: m => squash(m, m.boss ? 0.2 : 0.45), spot: m => { m.emo = '!'; m.emoT = m.emoD = 0.6; }, wind: m => { squash(m, 0.55); m.emo = '💢'; m.emoT = m.emoD = 0.45; } };
const think = makeAI({ time: () => T, targets: m => { const L = G.hp > 0 && !ev.busy ? [hero] : []; if (NET.share(m)) for (const a of actors) if (a.peer && a.php > 0 && !a.away) L.push(a); return L; }, move, pass, cue: (m, n, v) => CUE[n](m, v), hurt: (t, d, x, y) => t === hero ? hurtHero(d, x, y) : NET.hit(t.pid, d, x, y), shoot: (k, x, y, vx, vy, d) => { shoot(k, x, y, vx, vy, d); if (NET.share(aiM)) NET.ev('s', k, Math.round(x), Math.round(y), Math.round(vx), Math.round(vy), +d.toFixed(1)); } });
function tickMon(m, dt) { if (m.boss && ui.bossOf() === m) ui.bossHp(m); if (m.pup) return; aiM = m; think(m, dt); }
function tickNpc(a, dt) { if (a.peer) return; const w = a.def.wander; if (a.scripted || !w || ev.busy) { if (!a.scripted && a.anim === 'walk') setAnim(a, 'idle'); return; } const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy); if (a.wait > 0) { a.wait -= dt; setAnim(a, 'idle'); if (a.wait <= 0) for (let k = 0; k < 12; k++) { const t = Math.random() * 6.283, r = Math.random() * w * 16, x = a.home[0] + Math.cos(t) * r, y = a.home[1] + Math.sin(t) * r * 0.7; if (pass(a, x, y)) { a.tx = x; a.ty = y; break; } } } else if (d < 2) a.wait = 1 + Math.random() * 3; else { const sp = (a.def.speed || 1.4) * 16 * dt; if (Math.abs(Math.abs(dx) - Math.abs(dy)) > 3) face(a, dx, dy); setAnim(a, 'walk'); if (!move(a, dx / d * sp, dy / d * sp)) a.wait = 0.6 + Math.random(); } }
let curT = null, ambT = 0; const ambS = { water: 0, wind: 0, rain: 0, fire: 0, birds: false, bugs: false, drips: false };
function ambience(dt) { ambT -= dt; if (ambT <= 0) { ambT = 0.4; const lt = M.def.light || 'outdoor', out = lt === 'outdoor', w = G.weather || M.def.weather, night = G.hour > 19.4 || G.hour < 5; let b = 200; if (M.hasWater) for (let j = -96; j <= 96; j += 12) for (let i = -96; i <= 96; i += 12) if (M.terrainAt(hero.x + i, hero.y + j).liquid === 1) b = Math.min(b, Math.hypot(i, j)); for (const e of drawList) if (e.id === 'fountain') b = Math.min(b, Math.hypot(e.bx - hero.x, e.by - 14 - hero.y) * 0.9); let f = 200; for (const l of M.lamps) if (l.e && /fire|torch|brazier|stove/.test(l.e.id)) f = Math.min(f, Math.hypot(l.x - hero.x, l.y - hero.y)); ambS.water = Math.max(0, 1 - b / 120) ** 1.5; ambS.fire = Math.max(0, 1 - f / 100); ambS.rain = w === 'rain' && out ? 1 : 0; ambS.wind = out ? (w === 'snow' || w === 'ash' ? 0.9 : /sand/.test(TID[M.base].id) ? 0.7 : 0.3) : lt === 'indoor' ? 0 : 0.22; ambS.birds = out && !night && M.leafy && w !== 'rain'; ambS.bugs = out && night && M.leafy && w !== 'rain'; ambS.drips = !out && lt !== 'indoor'; AU.cave = ambS.drips; const base = S0.maps[G.map] ? S0.maps[G.map].music || M.def.music : null; if (!ev.busy && base && !ui.bossM && BGM[base + '_night'] && (mus.id === base || mus.id === base + '_night')) playMusic(out && night ? base + '_night' : base); } tickAmb(dt, ambS); }
function update(dt) {
  NET.tick(dt); SAVE.tick(dt);
  if (FEEL.stop > 0) { FEEL.stop -= dt; for (const f of nums) if (f.on) f.t += dt; ui.tick(dt, curT); return; } if (FEEL.slow > 0) { FEEL.slow -= dt; dt *= 0.3; } for (const q of trails) if (q.t > 0) q.t -= dt;
  T += dt; ambience(dt); tickTasks(dt); if (flow && !FIXED[M.def.light] && !ev.busy) { G.hour += dt * 0.05; if (G.hour >= 24) G.hour -= 24; }
  let ix = inp.x, iy = inp.y; if (keys.size) { ix = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0); iy = (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') ? 1 : 0); } const L = Math.hypot(ix, iy); if (hero.cast > 0) hero.cast -= dt;
  tickSkills(dt); if (hero.dash) { const q = hero.dash, n = Math.min(dt, q.t), k = Math.ceil(Math.hypot(q.vx, q.vy) * n / 4) || 1; for (let i = 0; i < k; i++) move(hero, q.vx * n / k, q.vy * n / k); q.t -= dt; q.g -= dt; if (!q.hide && q.g <= 0) { ghost(hero); q.g = 0.03; } hero.z = q.high ? Math.sin(Math.max(0, Math.min(1, 1 - q.t / q.len)) * 3.1416) * q.high : 0; if (q.t <= 0.001 || ev.busy) { hero.dash = null; hero.z = 0; } } else if (hero.kb > 0) { hero.kb -= dt; move(hero, hero.vx * dt, hero.vy * dt); } else if (!ev.busy && !paused && G.hp > 0 && !hero.scripted) { if (hero.anim !== 'attack' && hero.anim !== 'hit') { if (L > 0.25 && !(hero.cast > 0)) { const here = M.terrainAt(hero.x, hero.y), pk = Math.min(1, L); if ((hero.pace || 0) < 0.12) squash(hero, -0.16); hero.pace = Math.min(pk, (hero.pace || 0) + dt * (SYS.motion ? 9 : 99)); const v = (62 + stat('spd') * 1) * (0.3 + 0.7 * hero.pace) * pk * dt / L * (here.shallow ? 0.6 : 1); hero.lx = ix / L; hero.ly = iy / L; hero.slide = here.slip ? 0.5 : 0.09; if (!M.terrainAt(hero.x, hero.y).slip || !hero.sl) face(hero, ix, iy * 0.95); move(hero, ix * v, iy * v); setAnim(hero, 'walk'); { const st = Math.floor(hero.at) % 4; if (st !== hero.fs) { hero.fs = st; if (!(st & 1) && sndOn) footstep(footKind(here.id)); } } } else { if (hero.pace > 0) { hero.pace -= dt / hero.slide; const v = 62 * Math.max(0, hero.pace) * dt * (SYS.motion ? 0.8 : 0); if (v > 0) move(hero, hero.lx * v, hero.ly * v); if (hero.pace <= 0) { hero.pace = 0; squash(hero, 0.14); } } setAnim(hero, 'idle'); } } } else if (!hero.scripted && hero.anim === 'walk') setAnim(hero, 'idle');
  if (hero.anim === 'attack' && hero.at >= 1 && !hero.struck) strike();
  for (let i = actors.length - 1; i >= 0; i--) { const a = actors[i]; if (!a) continue; if (a.dying > 0) { a.dying -= dt; a.anim = 'hit'; a.fr = 0; a.flash = 0.1; a.q = Math.min(0.42, (a.q || 0) + dt * 1.6); if (a.dying <= 0) { playFx(a.boss ? 'explosion' : 'poof', a.x, a.y - a.sheet.h * 0.3); delActor(a); } continue; } if (a.kind === 3) { if (a.z > 0 || a.vz > 0) { a.z += a.vz * dt; a.vz -= 380 * dt; if (a.z <= 0) { a.z = 0; if (a.vz < -60) { a.vz *= -0.45; a.vx *= 0.5; a.vy *= 0.5; } else { a.vz = 0; a.vx = a.vy = 0; } } if (M.free(a.x + a.vx * dt, a.y + a.vy * dt, 2)) { a.x += a.vx * dt; a.y += a.vy * dt; } } a.sy = Math.round(a.y); a.life -= dt; if (a.z <= 0 && Math.hypot(a.x - hero.x, a.y - hero.y) < 15) { delActor(a); if (a.id === 'gold') { G.gold += a.n; sfx('coin'); popNum('+' + a.n, a.x, a.y - 14, '#ffd766'); ui.hud(); } else g.give(a.id, a.n, true); } else if (a.life < 0) delActor(a); continue; } if (a.kind === 2 && (!ev.busy || a.pup || NET.share(a) && NET.near())) tickMon(a, dt); else if (a.kind === 2) setAnim(a, 'idle'); else if (a !== hero) tickNpc(a, dt); if (!a.dead) tickAnim(a, dt); }
  for (const s of shots) if (s.on) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; const X = s.x | 0, Y = (s.y + 8) | 0; if (s.s && s.s.range && s.t * s.s.speed > s.s.range) { s.on = false; continue; } let boomed = s.t > 2.4 || X < 0 || Y < 0 || X >= M.W || Y >= M.H || M.solidO[Y * M.W + X] || TID[M.ids[Y * M.W + X]].wall; if (!boomed && s.s) { for (const m of actors) if (m.kind === 2 && !m.dead && !(s.seen && s.seen.has(m)) && Math.abs(m.x - s.x) < m.sheet.w * 0.36 + 2 && Math.abs(m.y - m.sheet.h * 0.35 - s.y) < m.sheet.h * 0.42 + 2) { ART.land(s.u, s.s, m, s.vx, s.vy); if (!s.s.pierce) { s.on = false; break; } (s.seen || (s.seen = new Set())).add(m); } if (!s.on) continue; } else if (!boomed && !s.look) { if (s.mine) { for (const m of actors) if (m.kind === 2 && !m.dead && Math.abs(m.x - s.x) < m.sheet.w * 0.36 && Math.abs(m.y - m.sheet.h * 0.35 - s.y) < m.sheet.h * 0.42) { hurtMon(m, s.dmg, s.vx, s.vy); boomed = true; break; } } else if (Math.hypot(hero.x - s.x, hero.y - 12 - s.y) < 11 && hero.inv <= 0 && !ev.busy) { hurtHero(s.dmg, s.x - s.vx, s.y - s.vy + 12); boomed = true; } } if (boomed) { s.on = false; if (s.t < 2.4) playFx(s.s && s.s.hit || HITFX[s.k] || 'hit', s.x, s.y); } }
  for (const f of fxs) if (f.on) { f.t += dt; if (f.t >= fxTime(f.id)) f.on = false; } for (const f of nums) if (f.on) { f.t += dt; if (f.t > 0.9) f.on = false; } for (const e of drawList) if (e.jig > 0) e.jig -= dt;
  if (NET.sync() && !NET.host) respawn.length = 0; for (let i = respawn.length - 1; i >= 0; i--) { const r = respawn[i]; r.t -= dt; if (r.t <= 0) { respawn.splice(i, 1); if (r.map === G.map) { const m = mkMon(r.m.type, r.m.at[0] * 16, r.m.at[1] * 16, { ...r.m, src: r.m, si: r.si }); if (Math.hypot(m.x - hero.x, m.y - hero.y) > 90) { addActor(m); } else respawn.push({ ...r, t: 5 }); } } }
  if (!ev.busy && !paused) for (const e of evs) if (e.on === 'touch') { const h = hits(e); if (h && !e.inside && !e.skip?.()) { e.inside = true; run(e.run); break; } e.inside = h; }
  curT = ev.busy ? null : target(); QG.tick(dt); ui.tick(dt, curT);
}
/* ── 프레임 감시 ── */
let last = 0, fAcc = 0, fN = 0, fps = 60, low = 0, grace = 3;
function watch(ms) { if (ms > 1000) { fAcc = fN = 0; low = 0; return; } fAcc += ms; fN++; if (fAcc < 500) return; fps = fN * 1000 / fAcc; ui.fps(fps); const s = fAcc / 1000; fAcc = fN = 0; if (grace > 0) { grace -= s; return; } low = fps < 29.5 && mode < 2 ? low + s : 0; if (low >= 2) { low = 0; if (gfx > 0) { setGfx(gfx - 1); ui.syncFx(); ui.gfx(); ui.toast(gfx ? tr('The game was running slowly, so graphics are now Medium') : tr('The game was running slowly, so graphics are now Low')); grace = 2; } } }
function loop(t) { requestAnimationFrame(loop); const ms = Math.max(0, t - last); last = t; const dt = Math.min(ms, 60) / 1000; if (window.onKitFrame) window.onKitFrame(Math.min(ms, 100) / 1000); if (!playing) return; watch(ms); if (!paused || NET.on) update(dt); render(paused && !NET.on ? 0 : dt); ui.tags(dt); workAhead(dt, ms); }
function startGame(story, saved) { if (NET.on && (NET.mode === 'server' || story !== S0)) { NET.back = null; NET.leave(true); } S0 = story; useWords(story); setSystem(story.system); for (const k in story.music || {}) BGM[k] = { name: k, ...story.music[k] }; for (const id in story.items || {}) itm(id, story.items[id].name, story.items[id].icon, story.items[id]); for (const id in story.skills || {}) { SKILL[id] = { name: id, desc: '', mp: 5, icon: ['fireball', 'fire'], ...story.skills[id] }; SKILL[id].kind = kindOfSkill(SKILL[id]); lz(SKILL[id], 'name', 'desc'); } for (const id in story.chars || {}) { const c = story.chars[id]; recolor(c.base, id, c.name || id, c.role || '', c); } setJobs(story.jobs); G = saved ? { ...newState(), ...saved } : newState(); G.name = sameName(G.name, (story.hero || {}).name); langData(); ui.abort(); clearCool(); ui.sk = null; ev.busy = 0; ev.depth = 0; ev.fade = 0; ev.tasks.length = 0; respawn.length = 0; loadMap(G.map, [G.x, G.y], G.face); playing = true; paused = false; SAVE.want = false; SAVE.last = performance.now(); SAVE.reset(); last = performance.now(); grace = 2; ui.hud(); tell('start', { id: story.id || story.title, fresh: !saved }); if (!saved && story.onStart) run(story.onStart); }
const packState = () => { const s = { ...G, x: hero.x / 16, y: hero.y / 16, face: FACEN[hero.row] }; delete s.buff; return JSON.parse(JSON.stringify(s, (k, v) => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1000) / 1000 : v)); };
/* ───────── 퀘스트 길잡이 ─────────
   상단의 진행 개수, 갈 곳을 가리키는 화살표, 부탁할 사람과 알릴 사람 머리 위의 ! ? 를 맡는다. 모두 STORY.system.quest에서 끌 수 있다.
   퀘스트에 적는 것(모두 없어도 된다):
     from: 'bori'                 부탁하는 사람. 받기 전까지 !가 뜬다. when: g => … 으로 때를 정한다
     to: ['forest', 'elder']      단계마다 갈 곳. 하나만 적으면 모든 단계에 쓴다. null이면 그 단계는 안내하지 않는다
     back: 'bori'                 다 모으고 알릴 사람. 그때부터 ?가 뜬다. need나 kill이 있고 비워 두면 from과 같다
   갈 곳은 인물 id, 이벤트나 상자 id, 맵 id, '맵:인물이나 이벤트', { map, at: [x, y] } 가운데 하나. g => … 로 적으면 그때그때 정한다. 다른 맵이면 그리로 가는 출구를 가리킨다.
   이벤트로 넘어가는 맵은 이벤트에 to: '맵'을 적으면 그 길도 안다 */
const questOn = k => G.quests[k] && !G.quests[k].done && !!(S0.quests || {})[k];
/* 메인과 서브: 본줄거리에 main: true를 적은 게임에서만 나눈다. 서브는 하늘색이고 표시가 조금 작다 */
const questSplit = () => Object.values(S0.quests || {}).some(D => D.main), questSide = k => questSplit() && !S0.quests[k].main;
/* 따라가는 퀘스트: 고른 것 → main: true인 것 → 가장 나중에 받은 것 */
const questNow = () => { if (G.track && questOn(G.track)) return G.track; const L = Object.keys(G.quests).filter(questOn); return L.filter(k => S0.quests[k].main).pop() || L.pop() || null; };
const questAsks = D => Object.keys(D.need || {}).length + Object.keys(D.kill || {}).length > 0;
/* 세어 보일 것. 하나뿐인 열쇠 같은 것은 0/1이라고 적지 않는다 */
const questCounts = D => { const L = [...Object.entries(D.need || {}).map(([id, n]) => ({ id, n, have: Math.min(n, G.items[id] || 0) })), ...Object.entries(D.kill || {}).map(([id, n]) => ({ id, n, kill: true, have: Math.min(n, g.kills(id)) }))]; return L.length > 1 || L.some(c => c.n > 1) ? L : []; };
const questSteps = D => Math.max(1, trAll(D.steps || []).length);
/* 끝났다고 알릴 때가 됐는가 */
const questReady = k => { const D = S0.quests[k]; return questAsks(D) ? met(D) : !!D.back && G.quests[k].step >= questSteps(D); };
const questBack = D => D.back || (questAsks(D) ? D.from : null);
/* 적은 곳을 실제 자리로: { map, x, y, who } */
function questPlace(t) {
  if (typeof t === 'function') t = t(g); if (!t) return null; if (typeof t === 'object') return S0.maps[t.map] ? t.at ? { map: t.map, x: t.at[0] * 16, y: t.at[1] * 16 } : t.npc || t.event ? questPlace(`${t.map}:${t.npc || t.event}`) : { map: t.map } : null;
  const [m, one] = t.includes(':') ? t.split(':') : [null, t], ids = m ? [m] : [G.map, ...Object.keys(S0.maps).filter(k => k !== G.map)];
  for (const sure of [true, false]) for (const id of ids) { const D = S0.maps[id]; if (!D) continue; if (id === G.map) { const a = actors.find(a => a.kind === 1 && a.id === one && !a.hidden); if (a) return { map: id, x: a.x, y: a.y, who: a }; }
    const n = (D.npcs || []).find(n => n.id === one && (!sure || ok(n.when))); if (n && !(id === G.map && sure)) return { map: id, x: n.at[0] * 16, y: n.at[1] * 16 }; const e = [...(D.events || []), ...(D.chests || [])].find(e => e.id === one && (!sure || ok(e.when))); if (e) return e.at ? { map: id, x: e.at[0] * 16, y: e.at[1] * 16 } : { map: id, x: (e.rect[0] + e.rect[2] / 2) * 16, y: (e.rect[1] + e.rect[3] / 2) * 16 }; }
  return S0.maps[one] ? { map: one } : null;
}
/* 다른 맵이면 그쪽으로 이어지는 첫 출구 */
const mapWays = id => { const D = S0.maps[id] || {}; return [...(D.exits || []), ...(D.events || []).filter(e => e.to)].filter(e => S0.maps[e.to] && ok(e.when)); };
function questWay(to) { const seen = new Set([G.map]), todo = mapWays(G.map).map(e => [e.to, e]); while (todo.length) { const [id, e] = todo.shift(); if (id === to) return e.rect ? { x: (e.rect[0] + e.rect[2] / 2) * 16, y: (e.rect[1] + e.rect[3] / 2) * 16 } : { x: e.at[0] * 16, y: e.at[1] * 16 }; if (seen.has(id)) continue; seen.add(id); for (const n of mapWays(id)) if (!seen.has(n.to)) todo.push([n.to, e]); } return null; }
const QG = { key: '', acc: 0, idle: 0, counts: {}, at: null, side: false, marks: [], top: 40, low: 60,
  /* 상단 글. 바뀐 것이 있을 때만 다시 그린다 */
  show() {
    const o = SYS.quest, k = SYS.hud.quest ? questNow() : null, box = $('qnow'); if (!k) { if (QG.key) { QG.key = ''; QG.counts = {}; } box.hidden = true; return; }
    const D = S0.quests[k], q = G.quests[k], C = o.count ? questCounts(D) : [], done = questAsks(D) && met(D), text = questStep(D, q.step), key = [k, q.step, text, done, ...C.map(c => c.have)].join('|'); box.hidden = false; if (key === QG.key) return; const side = questSide(k);
    const was = QG.key.split('|')[0] === k ? QG.counts : null; QG.key = key; QG.idle = 0; QG.counts = Object.fromEntries(C.map(c => [c.id, c.have])); box.classList.toggle('ready', done && C.length > 0); box.classList.toggle('side', side);
    box.replaceChildren(...(side ? [el('i', 'qs', tr('Side')), ' '] : []), el('span', '', text + (C.length ? ' ' : '')), ...C.map(c => { const s = el('b', 'cnt' + (c.have >= c.n ? ' full' : '')); if (C.length > 1) s.append(c.kill ? el('small', '', MON[c.id] ? MON[c.id].name : c.id) : ITEM[c.id] ? icoEl(c.id, 1) : ''); s.append(`${c.have}/${c.n}`); if (was && c.have > (was[c.id] || 0)) s.classList.add('bump'); return s; }));
    if (was && done && C.length && C.some(c => c.have > (was[c.id] || 0))) sfx('quest'); ui.under();
  },
  /* 1초에 네 번: 개수, 머리 위 표시, 가리킬 곳 */
  tick(dt) {
    QG.idle += dt; if ((QG.acc -= dt) > 0) return; QG.acc = 0.25; QG.show(); const o = SYS.quest, Q = S0.quests || {}; QG.marks = [];
    if (o.marks) for (const k in Q) { const D = Q[k], on = questOn(k), t = !G.quests[k] && D.from && ok(D.when) ? [D.from, '!'] : on && questReady(k) && questBack(D) ? [questBack(D), '?'] : null, p = t && questPlace(t[0]); if (p && p.who) { const m = [p.who, t[1], questSide(k)], i = QG.marks.findIndex(m => m[0] === p.who), old = QG.marks[i], w = m => (m[1] === '?' ? 2 : 0) + (m[2] ? 0 : 1); if (!old) QG.marks.push(m); else if (w(m) > w(old)) QG.marks[i] = m; } }
    const px = (devicePixelRatio || 1) / SCL, a = $('qnow'), b = $('pad'); QG.top = ((a.hidden ? $('bars').offsetHeight + $('hud').offsetTop : a.offsetTop + a.offsetHeight) + 14) * px; QG.low = b.offsetTop ? (b.offsetTop - 12) * px : H - 20;
    QG.at = null; const k = questNow(); if (!k || !o.guide || o.guide === 'off' || o.guide === 'lost' && QG.idle < o.lost) return; const D = Q[k], s = Array.isArray(D.to) ? D.to[G.quests[k].step - 1] : D.to, p = questPlace(questReady(k) && questBack(D) || s); if (!p) return;
    QG.at = p.map === G.map ? p.x === undefined ? null : p : questWay(p.map); QG.side = questSide(k);
  },
  /* 게임 화면 위에 도트로 그린다 */
  draw(c) {
    if (ev.busy || ev.fade > 0 || ui.dark || !G) return; const bob = calm ? 0 : Math.round(Math.sin(T * 4) * 1.4);
    for (const [a, m, z] of QG.marks) if (!a.hidden && !(a.emoT > 0) && actors.includes(a)) c.drawImage(questArt(m, z), Math.round(a.x) - cam.x - 7, Math.round(a.y) - cam.y - a.sheet.h - 13 + (a.id === 'kid' ? 8 : 0) + bob);
    const p = QG.at; if (!p || ui.bossOf()) return; const w = p.who, tx = (w ? w.x : p.x) - cam.x, ty = (w ? w.y : p.y) - cam.y - 8, hx = hero.x - cam.x, hy = hero.y - cam.y - 10, l = 14, r = W - 14, t = QG.top, b = Math.max(t + 30, QG.low), dx = tx - hx, dy = ty - hy, d = Math.hypot(dx, dy);
    if (tx > l && tx < r && ty > t && ty < b) { if (d > 44 && !(w && QG.marks.some(m => m[0] === w))) c.drawImage(questArt(4, QG.side), Math.round(tx) - 8, Math.round(ty) - (w ? 34 : 22) + bob); return; }
    if (d < 30) return; let k = 1; if (dx > 0) k = Math.min(k, (r - hx) / dx); if (dx < 0) k = Math.min(k, (l - hx) / dx); if (dy > 0) k = Math.min(k, (b - hy) / dy); if (dy < 0) k = Math.min(k, (t - hy) / dy); k = Math.max(0, k); const i = Math.round(Math.atan2(dy, dx) / Math.PI * 8 + 16) % 16;
    c.drawImage(questArt(i, QG.side), Math.round(hx + dx * k + dx / d * bob) - 8, Math.round(hy + dy * k + dy / d * bob) - 8);
  } };
/* 금빛 느낌표와 물음표, 열여섯 방향 화살표(0 오른쪽, 4 아래) */
const questPix = {}, questArt = (k, side = false) => questPix[k + (side ? 's' : '')] || (questPix[k + (side ? 's' : '')] = (() => {
  const R = (side ? ['#1c4a7a', '#2a6fae', '#3f9ae0', '#62bdf5', '#9adcff', '#e4f7ff'] : ['#8a4a1c', '#c77a1e', '#f0a82c', '#ffc93f', '#ffdf6e', '#fff4b8']).map(hexRGB); if (typeof k === 'string') { const S = k === '!' ? ['.####', '.####', '.####', '.####', '.####', '..##.', '..##.', '.....', '..##.', '..##.'] : ['.#####..', '#######.', '###.####', '.....###', '...####.', '..####..', '..###...', '........', '..###...', '..###...'], p = new Px(14, 14); if (side) { S.splice(1, 1); S.splice(4, 1); } S.forEach((s, y) => [...s].forEach((h, x) => { if (h === '#' && !(side && k === '!' && x === 1)) p.set(x + (k === '!' ? 4 : 3), y + (side ? 4 : 2), R[s[x - 1] !== '#' && y < 7 ? 5 : y < 3 ? 4 : y < 8 ? 3 : 2]); })); return p.outline(INKC, INKC).canvas(); }
  const p = new Px(17, 17), a = k * Math.PI / 8, c = Math.cos(a), s = Math.sin(a); for (let y = 0; y < 17; y++) for (let x = 0; x < 17; x++) { const u = (x - 8) * c + (y - 8) * s, v = Math.abs(-(x - 8) * s + (y - 8) * c); if (u > -5 && u < 6.2 && v < (6 - u) * 0.62 && u > -5 + Math.max(0, 3.4 - v) * 0.9) p.set(x, y, R[-(x - 8) * 0.4 - (y - 8) > 2.4 ? 5 : y > 10 ? 3 : 4]); } return p.outline(INKC, INKC).canvas(); })());
/* ───────── 장면 넘어가기 ─────────
   await g.cross('light', 'village', [15, 20], 'down', { during: async g => … })
   왜 넘어가는지는 이야기가 정하고, 여기서는 보이는 모습만 고른다. 맵을 적지 않으면 그 자리에서 가렸다가 걷힌다
   in은 0에서 1로 화면을 완전히 덮고, out은 덮인 화면을 0에서 1로 걷어 낸다. 밝기는 천천히 바뀌고 깜빡이지 않는다 */
const CROSS = (() => {
  const ez = t => t * t * (3 - 2 * t), fill = (q, c, a = 1) => { q.globalAlpha = clampf(a); q.fillStyle = c; q.fillRect(0, 0, W, H); q.globalAlpha = 1; }, ring = (q, x, y, r, n, c, ph = 0) => { q.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + ph; q.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.62), 1, 1); } };
  const glow = (q, x, y, r, c) => { if (r < 1) return; const g = q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(0.55, `rgba(${c},.85)`); g.addColorStop(1, `rgba(${c},0)`); q.fillStyle = g; q.fillRect(0, 0, W, H); };
  return {
    /* 하얀 빛에 휩싸인다 */
    light: { name: 'Light', sec: [1.9, 1.5], col: '#fff8e4', snd: ['warp', null], in(q, t, c) { glow(q, c.x, c.y, (t * t * 0.9 + t * 0.12) * Math.hypot(W, H) * 1.3, '255,246,222'); for (let i = 0; i < 46; i++) { const a = i * 2.4, k = (t * 1.5 + (i * 0.37) % 1) % 1, r = (1 - k) * (60 + i * 3); q.globalAlpha = k * (1 - t * 0.5); q.fillStyle = i % 3 ? '#fff6cf' : '#ffffff'; q.fillRect(c.x + Math.cos(a) * r | 0, c.y + Math.sin(a) * r * 0.8 | 0, i % 4 ? 1 : 2, i % 4 ? 1 : 2); } q.globalAlpha = 1; fill(q, this.col, (t - 0.72) / 0.26); }, out(q, t, c) { fill(q, this.col, 1 - ez(t)); for (let i = 0; i < 40; i++) { const x = (hash(i, 1, 351) * W + Math.sin(t * 4 + i) * 6) | 0, y = H - ((hash(i, 2, 351) + t * 0.5) % 1) * H | 0; q.globalAlpha = (1 - t) * 0.9; q.fillStyle = '#fff2b8'; q.fillRect(x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2); } q.globalAlpha = 1; } },
    /* 화면 속으로 빨려 들어간다 */
    screen: { name: 'Into the screen', sec: [1.9, 1.3], col: '#0c1638', snd: ['warp', null], snap: 1, in(q, t, c) { const k = ez(t), P = 1 + Math.floor(k * 11); q.imageSmoothingEnabled = false; for (let i = 0; i < 7; i++) { const z = Math.pow(1.55, i * (0.2 + k) - k * 5), w = W / z * 1, h = H / z; if (i && w > W) continue; q.globalAlpha = i ? 0.9 : 1; const sw = Math.max(1, W / P | 0), sh = Math.max(1, H / P | 0); if (i === 0) { c.tg.drawImage(c.snap, 0, 0, W, H, 0, 0, sw, sh); } q.drawImage(c.tmp, 0, 0, sw, sh, W / 2 - w / 2, H / 2 - h / 2, w, h); q.strokeStyle = '#8ccdf2'; q.globalAlpha = k * 0.8; q.strokeRect(Math.round(W / 2 - w / 2) + 0.5, Math.round(H / 2 - h / 2) + 0.5, Math.round(w) - 1, Math.round(h) - 1); } fill(q, '#3568ac', k * 0.35); q.fillStyle = '#06102c'; q.globalAlpha = k * 0.35; for (let y = 0; y < H; y += 2) q.fillRect(0, y, W, 1); q.globalAlpha = 1; fill(q, this.col, (t - 0.74) / 0.24); }, out(q, t) { const n = 12, k = ez(t); q.fillStyle = this.col; for (let y = 0; y * n < H; y++) for (let x = 0; x * n < W; x++) if (hash(x, y, 352) * 0.75 + (1 - y * n / H) * 0.25 > k * 1.02) q.fillRect(x * n, y * n, n, n); q.fillStyle = '#8ccdf2'; q.globalAlpha = (1 - t) * 0.8; q.fillRect(0, t * H | 0, W, 1); q.globalAlpha = 1; } },
    /* 눈이 감겼다가 뜨인다 */
    sleep: { name: 'Eyes closing', sec: [2.3, 2.4], col: '#0b0918', snd: [null, null], lid(q, o) { q.fillStyle = this.col; for (let x = 0; x < W; x += 2) { const u = (x / W - 0.5) * 2, e = Math.max(0, o * H * 0.62 * Math.sqrt(Math.max(0, 1 - u * u * 0.55)) - (1 - o) * 10), a = Math.round(H * 0.5 - e), b = Math.round(H * 0.5 + e); q.fillRect(x, 0, 2, Math.max(0, a)); q.fillRect(x, b, 2, H); } }, in(q, t) { const o = t < 0.3 ? 1.25 - ez(t / 0.3) * 0.85 : t < 0.5 ? 0.4 + ez((t - 0.3) / 0.2) * 0.35 : 0.75 * (1 - ez((t - 0.5) / 0.46)); fill(q, this.col, t * 0.35); this.lid(q, Math.max(0, o)); if (t > 0.95) fill(q, this.col); }, out(q, t) { const o = t < 0.3 ? ez(t / 0.3) * 0.3 : t < 0.45 ? 0.3 * (1 - ez((t - 0.3) / 0.15)) : ez((t - 0.45) / 0.55) * 1.3; fill(q, '#fff2d8', (1 - t) * 0.25); this.lid(q, o); } },
    /* 시계가 거꾸로 돌며 되감긴다 */
    rewind: { name: 'Rewind', sec: [2.3, 1.4], col: '#171028', snd: ['rewind', null], snap: 1, in(q, t, c) { const k = ez(t); q.imageSmoothingEnabled = false; for (let y = 0; y < H; y += 3) { const s = Math.round(Math.sin(y * 0.13 - t * 30) * k * 7 + (hash(y, t * 24 | 0, 353) > 0.93 ? (hash(y, 1, 353) - 0.5) * 50 * k : 0)); q.drawImage(c.snap, 0, y, W, 3, s, y, W, 3); } q.globalCompositeOperation = 'color'; fill(q, '#a98a5c', k * 0.85); q.globalCompositeOperation = 'source-over'; fill(q, this.col, k * 0.4); const x = W / 2, y = H * 0.42, r = 46; q.globalAlpha = Math.min(1, t * 3); q.fillStyle = '#f4deac'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; q.fillRect(Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * r) - 1, i % 3 ? 2 : 3, i % 3 ? 2 : 3); } for (const [l, sp, w] of [[24, 3.5, 2], [38, 26, 1]]) { const a = -1.57 - t * t * sp; for (let i = 0; i < l; i++) q.fillRect(Math.round(x + Math.cos(a) * i), Math.round(y + Math.sin(a) * i), w, w); } q.globalAlpha = 1; fill(q, this.col, (t - 0.8) / 0.18); }, out(q, t) { fill(q, this.col, 1 - ez(t)); } },
    /* 발밑에 마법진이 그려진다 */
    circle: { name: 'Magic circle', sec: [2.4, 1.5], col: '#efe6ff', snd: ['warp', null], draw(q, x, y, k, t) { const C = '#d9c2ff'; for (const [r, n, s] of [[34, 120, 1], [30, 100, -1], [18, 64, 1.6]]) ring(q, x, y, r * k, Math.ceil(n * Math.min(1, k * 1.4)), C, t * 2 * s); q.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832 + t * 1.5, b = a + 2.0944; for (let j = 0; j < 30; j++) { const u = j / 30, X = Math.cos(a) * (1 - u) + Math.cos(b) * u, Y = Math.sin(a) * (1 - u) + Math.sin(b) * u; if (u < k) q.fillRect(Math.round(x + X * 30 * k), Math.round(y + Y * 30 * k * 0.62), 1, 1); } } }, in(q, t, c) { const k = ez(Math.min(1, t * 2)), y = c.y + 12; q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.5 * k; const gr = q.createRadialGradient(c.x, y, 0, c.x, y, 60); gr.addColorStop(0, 'rgba(170,120,255,.9)'); gr.addColorStop(1, 'rgba(120,80,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; this.draw(q, c.x, y, k, t); const b = ez(clampf((t - 0.4) / 0.5)); if (b > 0) { const w = 34 * b + b * b * b * W; q.globalAlpha = Math.min(1, b * 1.4) * 0.85; const g2 = q.createLinearGradient(c.x - w, 0, c.x + w, 0); g2.addColorStop(0, 'rgba(239,230,255,0)'); g2.addColorStop(0.35, 'rgba(239,230,255,.9)'); g2.addColorStop(0.65, 'rgba(239,230,255,.9)'); g2.addColorStop(1, 'rgba(239,230,255,0)'); q.fillStyle = g2; q.fillRect(c.x - w, 0, w * 2, b > 0.7 ? H : y + 8); q.globalAlpha = 1; } fill(q, this.col, (t - 0.78) / 0.2); }, out(q, t, c) { fill(q, this.col, 1 - ez(t)); q.globalAlpha = 1 - t; this.draw(q, c.x, c.y + 12, 1 + t * 0.5, t + 1); q.globalAlpha = 1; } },
    /* 문틈으로 빛이 새어 나온다 */
    door: { name: 'Door', sec: [1.7, 1.4], col: '#fff1cf', snd: ['door', null], in(q, t) { const k = ez(t), w = Math.max(1, k * k * W * 0.62), x = W / 2; fill(q, '#0b0918', Math.min(0.92, t * 2.4) * (1 - clampf((t - 0.7) / 0.3))); const g = q.createLinearGradient(x - w * 2.2, 0, x + w * 2.2, 0); g.addColorStop(0, 'rgba(255,225,160,0)'); g.addColorStop(0.5, 'rgba(255,232,180,.75)'); g.addColorStop(1, 'rgba(255,225,160,0)'); q.fillStyle = g; q.fillRect(0, 0, W, H); q.fillStyle = this.col; q.fillRect(Math.round(x - w / 2), 0, Math.ceil(w), H); fill(q, this.col, (t - 0.8) / 0.18); }, out(q, t) { fill(q, this.col, 1 - ez(t)); } }
  };
})();
g.cross = async (kind = 'light', map, at, f, o = {}) => {
  const C = CROSS[kind]; if (!C) throw new Error(`g.cross: no '${kind}'. Use ${Object.keys(CROSS).join(', ')}`); const calmly = calm || PREF.calm, c = { x: 0, y: 0 }, aim = () => { c.x = Math.round(hero.x) - cam.x; c.y = Math.round(hero.y) - 14 - cam.y; }, sec = o.sec ? [o.sec, o.sec] : C.sec;
  const go = (w, s) => { let t = 0; ev.cross = q => { aim(); q.save(); if (calmly) { q.globalAlpha = w ? 1 - t : t; q.fillStyle = C.col; q.fillRect(0, 0, W, H); } else C[w ? 'out' : 'in'](q, t, c); q.restore(); }; return task(dt => (t = Math.min(1, t + dt / (calmly ? 0.5 : s))) >= 1); };
  if (C.snap && !calmly) { c.snap = mk(W, H); c.tmp = mk(W, H); c.tg = cx(c.tmp); cx(c.snap).drawImage(B, 0, 0); } if (C.snd[0]) sfx(C.snd[0]); await go(0, sec[0]); ev.cross = q => { q.globalAlpha = 1; q.fillStyle = C.col; q.fillRect(0, 0, W, H); }; 
  try { if (map) { if (NET.mode === 'server') { const r = await NET.req({ t: 'warp', map }); at = [r.x / 16, r.y / 16]; } if (!S0.maps[map]) throw new Error(tr('Unknown map: ') + map); loadMap(map, at || layoutOf(map, S0.maps[map]).entry, f); SAVE.want = true; } if (o.during) await o.during(g); } finally { ev.fade = 0; }
  if (C.snd[1]) sfx(C.snd[1]); await go(1, sec[1]); ev.cross = null;
};
/* 게임 속 안내 창: await g.notice('새로운 세계', ['남은 시간 7일', '돌아가려면 …']) */
g.notice = (title, lines = []) => { sfx('notice'); return ui.note(tr(title), trAll(lines)); };
/* ───────── 저장 ─────────
   STORY.system.save = {
     mode: 'manual' 플레이어가 칸에 저장 | 'auto' 칸 + 맵 이동·퀘스트 완료 때 자동 | 'live' 하는 대로 계속 저장, 칸 없음 | 'none' 저장 안 함
     slots: 3, every: 0(분, auto에서), liveSec: 0(초, 0이면 저장소에 맞춰), export: false(true면 저장 코드), version: 1,
     allow: g => true|'안내 문구'      // 메뉴에서 칸에 저장할 수 있는 조건
     pack: 상태 => 상태                // 저장하기 직전에 빼거나 더하기
     migrate: (옛 상태, 옛 버전) => 새 상태,
     store: 'auto'(실행 환경이 정한 곳) | 'browser' | 'cloud' | { load(key), save(key, 글자), remove(key) }
   }
   함께하는 동안에는 무엇을 골랐든 실시간 저장이 강제되고 옛 기록을 불러올 수 없다 (되돌려서 물건을 늘리지 못하게).
   서버 방식에서는 서버가 저장한다. 이벤트나 이벤트 전투 도중의 어중간한 상태는 저장하지 않는다 */
const STORES = {
  /* 'lantern-kit'은 이 키트의 옛 이름. 그때 저장한 기록도 읽고, 새로 저장할 때 옮긴다 */
  browser: { load: k => localStorage.getItem('dot-rpg-kit:' + k) || localStorage.getItem('lantern-kit:' + k), save(k, v) { localStorage.setItem('dot-rpg-kit:' + k, v); localStorage.removeItem('lantern-kit:' + k); }, remove(k) { for (const p of ['dot-rpg-kit:', 'lantern-kit:']) localStorage.removeItem(p + k); } },
  cloud: { // 아티팩트의 개인 저장 공간: 같은 계정이면 다른 기기에서도 이어진다
    async at() { if (!this.p) this.p = (async () => { if (!window.claude || !claude.use) throw new Error(tr('Cloud saving isn\'t available here')); const lim = p => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error(tr('The cloud isn\'t responding'))), 10000))]), db = await lim(claude.use('db')), user = await lim(claude.use('user')), id = user && await user.id(); if (!db || !id) throw new Error(tr('Sign in to use cloud saving')); return { db, id }; })().catch(e => { this.p = null; throw e; }); return this.p; },
    path: (id, k) => `data/users/${id}/${k.replace(/[^a-zA-Z0-9_-]/g, '_')}`,
    async load(k) { const { db, id } = await this.at(), s = await db.doc(this.path(id, k)).get(); if (!s.exists && s.metadata && s.metadata.fromCache) throw new Error(tr('Couldn\'t reach the cloud')); return s.exists ? s.data().v : null; }, async save(k, v) { const { db, id } = await this.at(); await db.doc(this.path(id, k)).set({ v }); }, async remove(k) { const { db, id } = await this.at(); await db.doc(this.path(id, k)).delete(); }
  }
};
const b64 = { enc: s => { const u = new TextEncoder().encode(s); let o = ''; for (const c of u) o += String.fromCharCode(c); return btoa(o); }, dec: s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s+/g, '')), c => c.charCodeAt(0))) };
const SAVE = {
  cfg: () => SYS.save, store: () => typeof SYS.save.store === 'object' ? SYS.save.store : SYS.save.store === 'auto' ? PF.storage : STORES[SYS.save.store] || PF.storage, key: s => `${S0.id || S0.title || 'game'}:${s}`, last: 0, slot: 1,
  mode() { const c = SYS.save; return c.mode === 'auto' && c.auto === false && !c.every ? 'manual' : c.mode; }, live: () => !testMode && NET.mode !== 'server' && (SAVE.mode() === 'live' || NET.mode === 'peer'),
  slots() { const m = SAVE.mode(); return m === 'none' ? (NET.mode === 'peer' ? ['live'] : []) : m === 'live' ? ['live'] : ['live', ...(m === 'auto' ? ['auto'] : []), ...Array.from({ length: SYS.save.slots }, (_, i) => i + 1)]; }, label: s => s === 'live' ? (SAVE.mode() === 'live' ? tr('Live save') : tr('Co-op save')) : s === 'auto' ? tr('Autosave') : tr`Slot ${s}`,
  wrap: () => ({ v: SYS.save.version || 1, t: new Date().toISOString(), name: G.name, lv: G.lv, map: G.map, sec: Math.round(G.sec || 0), g: SYS.save.pack ? SYS.save.pack(packState()) : packState() }),
  open(text) { if (!text) return null; let o = JSON.parse(text); if (!o.g) o = { v: 0, t: 0, name: o.name, lv: o.lv, map: o.map, sec: 0, g: o }; if (typeof o.t === 'string') o.t = Date.parse(o.t) || 0; const v = SYS.save.version || 1; if (o.v !== v && SYS.save.migrate) o.g = SYS.save.migrate(o.g, o.v); if (!S0.maps[o.g.map]) { o.g.map = S0.start.map; [o.g.x, o.g.y] = S0.start.at; } return o; },
  async read(s) { try { let t = await SAVE.store().load(SAVE.key(s)); if (!t && s === 1 && SAVE.store() === STORES.browser) t = localStorage.getItem('lantern-kit:' + (S0.id || S0.title || 'game')); return SAVE.open(t); } catch (e) { console.warn(e); SAVE.failed = String(e.message || e); return null; } },
  async list() { return Promise.all(SAVE.slots().map(async s => ({ slot: s, d: await SAVE.read(s) }))); }, failed: '', async newest() { SAVE.failed = ''; let b = null; for (const { d, slot } of await SAVE.list()) if (d && (!b || d.t > b.t)) { b = d; b.slot = slot; } return b; },
  allowed() { if (testMode) return tr('Test play isn\'t saved'); if (NET.mode === 'server') return tr('The server saves for you'); if (SAVE.live()) return tr('Saving as you play'); if (ev.depth) return tr('You can save once this scene ends'); const r = SYS.save.allow ? SYS.save.allow(g) : true; return r === true ? true : tr(r) || tr('You can\'t save here'); },
  async write(s, quiet, force) { const a = testMode || NET.mode === 'server' || !force && s !== 'auto' ? SAVE.allowed() : true; if (a !== true) { if (!quiet) ui.toast(a); return false; } try { await SAVE.store().save(SAVE.key(s), JSON.stringify(SAVE.wrap())); tell('save', { slot: s }); if (!quiet) { sfx('save'); ui.toast(tr`Saved to ${SAVE.label(s)}`); } return true; } catch (e) { if (!quiet) ui.toast(tr('Couldn\'t save: ') + (e.message || e)); return false; } },
  async load(s) { if (NET.on) { ui.toast(tr('You can\'t load while playing together')); return false; } const d = await SAVE.read(s); if (!d) return false; SAVE.slot = s === 'auto' ? SAVE.slot : s; startGame(S0, d.g); return true; }, async remove(s) { try { await SAVE.store().remove(SAVE.key(s)); if (s === 1 && SAVE.store() === STORES.browser) localStorage.removeItem('lantern-kit:' + (S0.id || S0.title || 'game')); } catch (e) { ui.toast(tr('Couldn\'t delete it')); } },
  auto(why) { if (SAVE.mode() !== 'auto' || SAVE.live() || !SYS.save.auto && why !== 'time' || testMode || !G || NET.mode === 'server') return; const n = performance.now(); if (n - SAVE.last < 1500) return; SAVE.last = n; SAVE.write('auto', true); },
  /* 실시간 저장: 물건·골드·퀘스트가 바뀌면 바로, 걸어 다니기만 하면 liveSec마다. 한 번에 하나씩 보내고 실패하면 간격을 늘려 다시 */
  lv: { key: '', all: '', t: 0, chk: 0, busy: false, err: 0, at: 0 }, reset() { Object.assign(SAVE.lv, { key: '', all: '', t: performance.now(), chk: 0, err: 0 }); }, sig() { const s = packState(); delete s.sec; delete s.hour; const all = JSON.stringify(s); for (const k of ['x', 'y', 'face', 'hp', 'mp']) delete s[k]; return [JSON.stringify(s), all]; },
  async flush(force) { const L = SAVE.lv; if (!G || !hero || !SAVE.live() || ev.depth || G.hp <= 0) return false; const [key, all] = SAVE.sig(); if (all === L.all && !L.err) return true; if (L.busy) { L.again = true; return false; } L.busy = true; L.t = performance.now(); try { await SAVE.store().save(SAVE.key('live'), JSON.stringify(SAVE.wrap())); if (L.err) ui.toast(tr('Saving again')); L.key = key; L.all = all; L.err = 0; L.at = Date.now(); } catch (e) { if (!L.err++) ui.toast(tr('Saving isn\'t working. Check your connection')); } L.busy = false; if (L.again) { L.again = false; if (force) return SAVE.flush(); L.chk = 9; } return !L.err; },
  want: false, tick(dt) { G.sec = (G.sec || 0) + dt; if (SAVE.live()) { SAVE.want = false; const L = SAVE.lv; L.chk += dt; if (L.chk < 0.5 || ev.depth || L.busy) return; L.chk = 0; const n = performance.now() - L.t; if (L.err) { if (n > Math.min(30000, 1000 * 2 ** L.err)) SAVE.flush(); return; } if (SAVE.sig()[0] !== L.key || n > 1000 * (SYS.save.liveSec || (SAVE.store() === STORES.browser ? 2 : 5))) SAVE.flush(); return; } if (SAVE.want && !ev.depth && performance.now() - SAVE.last >= 1500) { /* 막 저장했으면 조금 뒤에. 잊지는 않는다 */ SAVE.want = false; SAVE.auto('move'); } if (SYS.save.every && performance.now() - SAVE.last > SYS.save.every * 60000 && !ev.depth) SAVE.auto('time'); },
  code: () => 'LK1.' + b64.enc(JSON.stringify(SAVE.wrap())), fromCode(t) { t = t.trim(); if (!t.startsWith('LK1.')) throw new Error(tr('That isn\'t a save code')); return SAVE.open(b64.dec(t.slice(4))); }
};
const saveNow = () => { if (!playing) return; if (SAVE.want && !ev.depth) { SAVE.want = false; SAVE.last = -1e9; SAVE.auto('move'); } SAVE.flush(); }; addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); }); addEventListener('pagehide', saveNow);
/* ───────── 함께하기 ─────────
   · peer  : 서로의 상태를 나눈다. 맵마다 방장 한 명의 기기가 몬스터를 움직인다 (친구끼리 협동용)
   · server: 서버가 이동·전투·골드·아이템을 판정한다. 기기는 하고 싶은 일만 보낸다
   실제로 무엇으로 주고받을지는 실행 환경(59-platform.js)이 정한다. 느린 통로에서는 NET.lag에 맞춰 여유를 둔다 */
const NET = { lag: 0.09, coop: true, mode: null, kind: '', on: false, id: null, tr: null, host: false, peers: new Map(), ring: [], seq: 0, acc: 0, el: 0, noClaim: 0, name: '', mute: new Set(), log: [], mid: 1, back: null, reqs: new Map(), rid: 1, sayT: 0, hurtT: new Map() };
const nstr = (s, n) => String(s === undefined || s === null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').slice(0, n), nnum = (v, a, b) => Math.max(a, Math.min(b, +v || 0)), ANIMN = ['idle', 'walk', 'attack', 'hit'];
NET.lost = () => { if (NET.on) { ui.toast(tr('Disconnected')); NET.leave(true); } };
/* join(방식 이름, 보일 이름, { room, url }). 방식은 실행 환경의 multi에서 온다 */
NET.join = async (kind, name, o = {}) => { const D = multiOf()[kind]; if (!D) throw new Error(tr('That isn\'t available here')); if (D.kind === 'server') return NET.connect(D.ask ? D.link(o.url) : D, name); if (NET.on) NET.leave(true); NET.name = nstr(name, 12) || G.name; let early = null; const ch = await D.open(L => { if (NET.tr) NET.onPeers(L); else early = L; }, { game: String(S0.id || S0.title || 'game'), room: nstr(o.room, 24), name: NET.name, lost: NET.lost }), every = Math.max(60, ch.every || 90); Object.assign(NET, { tr: ch, id: ch.id, kind, mode: 'peer', on: true, host: false, noClaim: 0, lag: every / 1000, coop: ch.coop !== false, seq: Date.now() % 1e9, ring: [] }); NET.send(); if (early) NET.onPeers(early); NET.remap(); ui.toast(tr('Playing together')); ui.netBar(); };
NET.leave = quiet => { const m = NET.mode; if (m === 'peer') SAVE.flush(true); if (NET.tr) try { NET.tr.close(); } catch (e) { } for (const a of actors.slice()) if (a.peer) delActor(a); NET.tr = null; NET.on = false; NET.mode = null; NET.host = false; NET.peers.clear(); for (const r of NET.reqs.values()) r.rej(quiet(tr('Disconnected'))); NET.reqs.clear(); NET.lag = 0.09; NET.coop = true; if (m === 'server' && NET.back) { const b = NET.back; NET.back = null; startGame(S0, b); } else if (m === 'peer') { let had = false; for (const a of actors) if (a.pup) { had = true; NET.adopt(a); } if (!had && !actors.some(a => a.kind === 2 && !a.solo)) spawnMons(); } ui.netBar(); if (!quiet) ui.toast(tr('Back to playing alone')); };
/* ── 상태 나누기 ── */
NET.ev = (...a) => { if (!NET.on || NET.mode !== 'peer') return; NET.ring.push({ t: performance.now(), e: [++NET.seq, ...a] }); if (NET.ring.length > 16 + NET.lag * 30) NET.ring.shift(); };
NET.share = m => NET.mode === 'peer' && NET.coop && !m.solo; NET.sync = () => NET.mode === 'server' || NET.mode === 'peer' && NET.coop;
NET.send = () => { const n = performance.now(); NET.ring = NET.ring.filter(r => n - r.t < 1600 + NET.lag * 5000); const st = { n: NET.name, s: G.sprite, m: G.map, x: Math.round(hero.x), y: Math.round(hero.y), r: hero.row, a: ANIMN.indexOf(hero.anim), hp: Math.ceil(G.hp), mx: stat('maxhp'), lv: G.lv, h: NET.host ? 1 : 0, z: ev.busy || document.hidden ? 1 : 0, e: NET.ring.map(r => r.e) }; if (NET.host) st.M = actors.filter(a => a.kind === 2 && !a.solo && !a.dead && !a.pup).slice(0, 24).map(a => [a.mid, a.id, Math.round(a.x), Math.round(a.y), a.row, ANIMN.indexOf(a.anim), Math.ceil(a.hp), a.max, a.si]); NET.tr.send(st); };
NET.onPeers = L => { const seen = new Set(); for (const { id, st } of L) { if (!st || !st.m || NET.mute.has(id)) continue; seen.add(id); let p = NET.peers.get(id); const fresh = !p; if (!p) NET.peers.set(id, p = { id, seq: 0 }); p.n = nstr(st.n, 12) || tr('Someone'); p.s = Object.prototype.hasOwnProperty.call(CHARS, st.s) ? st.s : 'hero'; p.m = nstr(st.m, 40); p.x = nnum(st.x, 0, 4000); p.y = nnum(st.y, 0, 4000); p.r = nnum(st.r, 0, 3) | 0; p.a = ANIMN[nnum(st.a, 0, 3) | 0]; p.hp = nnum(st.hp, 0, 1e6); p.mx = nnum(st.mx, 1, 1e6); p.lv = nnum(st.lv, 1, 999) | 0; p.h = !!st.h; p.z = !!st.z; const ev1 = Array.isArray(st.e) ? st.e.slice(-48) : []; if (fresh) { p.seq = ev1.reduce((a, e) => Math.max(a, +e[0] || 0), 0); if (NET.on) NET.note(tr`${p.n} joined`); } else for (const e of ev1) if (Array.isArray(e) && +e[0] > p.seq) { p.seq = +e[0]; if (p.m === G.map) try { NET.handle(p, e); } catch (x) { console.warn(x); } else if (e[1] === 'c') NET.hear(p, e[2]); } if (NET.coop && p.h && p.m === G.map && !NET.host && Array.isArray(st.M)) NET.mons(st.M.slice(0, 32), p.id); } for (const [id, p] of NET.peers) if (!seen.has(id)) { NET.peers.delete(id); NET.note(tr`${p.n} left`); } ui.netBar(); };
/* 몬스터 목록 맞추기 (방장이나 서버가 보낸 것) */
NET.mons = (L, from) => { const have = new Map(); for (const a of actors) if (a.pup) have.set(a.mid, a); for (const a of actors.slice()) if (a.kind === 2 && !a.pup && !a.solo && !a.dead) delActor(a); for (const q of L) { const [mid, type, x, y, r, an, hp, max, si] = q; if (!Object.prototype.hasOwnProperty.call(MON, type)) continue; let a = have.get(mid); if (!a) { const s = (mapDef.monsters || [])[si]; a = mkMon(type, nnum(x, 0, 4000), nnum(y, 0, 4000), { lv: s && s.type === type ? s.lv : 0 }); a.pup = true; a.mid = mid; a.px = a.x; a.py = a.y; addActor(a); if (NET.kind !== 'server' || NET.el > 1) playFx('poof', a.x, a.y - 12); if (a.boss && NET.mode === 'server') ui.boss(a); } have.delete(mid); if (a.dead) continue; a.px = nnum(x, 0, 4000); a.py = nnum(y, 0, 4000); a.row = nnum(r, 0, 3) | 0; a.pan = ANIMN[nnum(an, 0, 3) | 0]; a.max = nnum(max, 1, 1e6); if (!(a.predT > performance.now())) a.hp = nnum(hp, 0, 1e6); a.si = si; if (a.pan === 'hit' && a.anim !== 'hit') { setAnim(a, 'hit'); a.flash = 0.12; } } for (const a of have.values()) if (!a.dead) { delActor(a); if (ui.bossOf() === a) ui.boss(null); } }; 
NET.adopt = a => { a.pup = false; a.home = [a.x, a.y]; a.tx = a.x; a.ty = a.y; a.st = 'roam'; a.cd = 0.5; const s = mapDef.monsters && mapDef.monsters[a.si]; if (s) { a.src = s; a.home = [s.at[0] * 16, s.at[1] * 16]; a.range = (s.range || 5) * 16; } };
/* ── 다른 사람이 한 일 ── */
NET.handle = (p, e) => { const [, t, a, b, c, d, f, h, i] = e; if (t === 'c') return NET.hear(p, a); if (t === 'e') { const q = actors.find(x => x.pid === p.id); if (q && EMO[a]) { q.emo = a; q.emoT = q.emoD = 1.4; } return; }
  if (t === 'h' && a === NET.id && NET.host) { const m = actors.find(x => x.mid === b && x.kind === 2 && !x.dead && !x.solo); if (m) { const cap = m.max; applyHit(m, Math.round(nnum(c, 1, Math.max(60, cap))), nnum(d, -400, 400), nnum(f, -400, 400), i === undefined ? 130 : nnum(i, 0, 300), !!h); } return; }
  if (t === 'z') { const m = actors.find(x => x.mid === a && x.kind === 2 && !x.solo); if (m && ['freeze', 'stun', 'sleep', 'slow'].includes(b)) setStatus(m, b, nnum(c, 0, m.boss ? 180 : 600) / 100); return; }
  if (t === 'b') return peerShot(a, nnum(b, 0, 4000), nnum(c, 0, 4000), nnum(d, 0, 3) | 0, nnum(f, 10, 400), nnum(h, 40, 500), actors.find(x => x.pid === p.id));
  if (t === 'x') return peerSkill(actors.find(x => x.pid === p.id), a, nnum(b, 0, 4000), nnum(c, 0, 4000), nnum(d, 0, 3) | 0, nnum(f, 1, 300));
  if (t === 'd') { const m = actors.find(x => x.mid === a && x.pup); if (m && !m.dead) { fallMon(m); if (Math.hypot(m.x - hero.x, m.y - hero.y) < 260) lootMon(m); } return; }
  if (t === 'u' && a === NET.id && p.h) return hurtHero(nnum(b, 1, 400), nnum(c, 0, 4000), nnum(d, 0, 4000)); if (t === 'k' && SHOT[a]) return shoot(a, nnum(b, 0, 4000), nnum(c, 0, 4000), nnum(d, -300, 300), nnum(f, -300, 300), 0, false, true); if (t === 's' && p.h && SHOT[a]) shoot(a, nnum(b, 0, 4000), nnum(c, 0, 4000), nnum(d, -300, 300), nnum(f, -300, 300), nnum(h, 0, 400)); if (t === 'f' && FXD[a]) playFx(a, nnum(b, 0, 4000), nnum(c, 0, 4000)); };
NET.hear = (p, text) => { const s = nstr(text, 60); if (!s) return; NET.log.push({ n: p.n, id: p.id, s }); if (NET.log.length > 40) NET.log.shift(); const q = actors.find(x => x.pid === p.id); if (q) { q.say = s; q.sayT = 4.5; } ui.chatLog(); sfx('select'); };
NET.note = s => { NET.log.push({ n: '', s }); if (NET.log.length > 40) NET.log.shift(); ui.chatLog(); };
NET.say = text => { const s = nstr(text, 60).trim(), n = performance.now(); if (!s || !NET.on) return; if (n - NET.sayT < 700) return ui.toast(tr('Please slow down a little')); NET.sayT = n; if (NET.mode === 'server') NET.cmd({ t: 'chat', s }); else NET.ev('c', s); hero.say = s; hero.sayT = 4.5; NET.log.push({ n: NET.name, s, me: 1 }); ui.chatLog(); }; NET.emo = k => { hero.emo = k; hero.emoT = hero.emoD = 1.4; if (NET.mode === 'server') NET.cmd({ t: 'emo', k }); else NET.ev('e', k); };
/* ── 매 프레임 ── */
NET.tick = dt => { if (!NET.on) return; NET.acc += dt; NET.el += dt; if (NET.acc > (NET.mode === 'peer' ? NET.lag : 0.09)) { NET.acc = 0; if (NET.mode === 'peer') NET.send(); else if (NET.tr.live) NET.cmd({ t: 'mv', m: G.map, x: Math.round(hero.x), y: Math.round(hero.y), r: hero.row, a: ANIMN.indexOf(hero.anim) }); }
  if (NET.mode === 'peer' && NET.coop && NET.el > 0.3) { NET.noClaim += NET.el; NET.el = 0; const others = [...NET.peers.values()].filter(p => p.m === G.map), claim = others.filter(p => p.h); if (claim.length) { NET.noClaim = 0; if (NET.host && claim.some(p => p.id < NET.id)) NET.setHost(false); } else if (!NET.host && (!others.length ? NET.noClaim > 0.5 + NET.lag * 2 : NET.noClaim > 0.9 + NET.lag * 4 && others.every(p => p.id > NET.id))) NET.setHost(true); }
  const live = new Set(); for (const p of NET.peers.values()) { if (p.m !== G.map) continue; live.add(p.id); let a = p.act; if (!a || !actors.includes(a)) { a = p.act = baseActor({ id: 'peer:' + p.id, pid: p.id, peer: true, ghost: true, name: p.n, sheet: charSheet(p.s), x: p.x, y: p.y, spr: p.s }); addActor(a); playFx('teleport', a.x, a.y - 14); } if (a.spr !== p.s) { a.spr = p.s; a.sheet = charSheet(p.s); } a.name = p.n; const dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy); if (d > 72 + NET.lag * 80) { a.x = p.x; a.y = p.y; } else if (d > 0.5) { const k = Math.min(1, dt * Math.min(9, 2.4 / NET.lag)); a.x += dx * k; a.y += dy * k; } a.row = p.r; const an = a.sheet.n > 6 || p.a === 'walk' ? p.a : 'idle'; if (an === 'attack' && a.last !== 'attack') { a.anim = 'attack'; a.at = 0; } else if (an !== 'attack' && a.anim !== 'attack') setAnim(a, an === 'hit' ? 'hit' : d > 1.2 ? 'walk' : an); a.last = an; a.php = p.hp; a.pmx = p.mx; a.away = p.z; a.lv = p.lv; } for (const a of actors.slice()) if (a.peer && !live.has(a.pid)) delActor(a);
  for (const a of actors) if (a.pup && !a.dead) { const dx = a.px - a.x, dy = a.py - a.y, d = Math.hypot(dx, dy); if (d > 90) { a.x = a.px; a.y = a.py; } else { const k = Math.min(1, dt * Math.min(9, 2.4 / NET.lag)); a.x += dx * k; a.y += dy * k; } if (a.pan === 'attack' ? a.lpan !== 'attack' : a.anim !== 'attack' && a.anim !== 'hit') { if (a.pan === 'attack') squash(a, 0.4); setAnim(a, a.pan); } a.lpan = a.pan; } };
NET.setHost = v => { if (NET.host === v) return; NET.host = v; if (v) { let had = false; for (const a of actors) if (a.pup) { had = true; NET.adopt(a); } if (!had && !actors.some(a => a.kind === 2 && !a.solo)) spawnMons(); else (mapDef.monsters || []).forEach((s, i) => { if (s.once || !ok(s.when)) return; const n = actors.filter(a => a.kind === 2 && a.si === i && !a.dead).length; for (let k = n; k < (s.count || 1); k++) respawn.push({ t: 12, m: s, map: G.map }); }); } };
NET.remap = () => { NET.host = false; NET.noClaim = 0; NET.el = 0; if (NET.on) for (const p of NET.peers.values()) p.act = null; if (NET.mode === 'server' || NET.mode === 'peer' && NET.coop && [...NET.peers.values()].some(p => p.m === G.map)) for (const a of actors.slice()) if (a.kind === 2 && !a.solo) delActor(a); };
NET.hit = (pid, d, x, y) => { const n = performance.now(); if (n - (NET.hurtT.get(pid) || 0) < 800) return; NET.hurtT.set(pid, n); NET.ev('u', pid, +d.toFixed(1), Math.round(x), Math.round(y)); };
addEventListener('visibilitychange', () => { if (NET.mode === 'peer' && document.hidden) { NET.setHost(false); NET.send(); } }); addEventListener('pagehide', () => { if (NET.on && NET.tr) try { NET.tr.close(); } catch (e) { } });
NET.near = () => [...NET.peers.values()].filter(p => p.m === G.map).length;

/* ── 서버 방식 ── */
NET.cmd = o => { if (NET.tr && NET.tr.live) NET.tr.send(o); };
NET.req = o => new Promise((res, rej) => { if (!NET.tr || !NET.tr.live) return rej(new Error(tr('Not connected to the server'))); const id = NET.rid++; NET.reqs.set(id, { res, rej }); NET.cmd({ ...o, rid: id }); setTimeout(() => { if (NET.reqs.delete(id)) rej(new Error(tr('The server isn\'t responding'))); }, 6000); });
/* 서버 방식. 주소(글자)나 LINK를 받는다 */
NET.connect = async (link, name) => {
  if (typeof link === 'string') link = LINK.socket(link); if (NET.on) NET.leave(true); const slot = 'token:' + link.key, back = packState(); let tk = null, done = false; try { tk = PF.token ? await PF.token(link.key) : await PF.storage.load(slot); } catch (e) { }
  let ok1, no1, L = null, ch = null; const got = new Promise((a, b) => { ok1 = a; no1 = b; }); got.catch(() => { });
  const receive = m => { if (!done) { if (m.t === 'no') { done = true; return no1(new Error(tr(m.m))); } if (m.t !== 'hi') return; done = true; if (!PF.token && m.token) Promise.resolve(PF.storage.save(slot, m.token)).catch(() => { }); ch = { live: true, send: x => L.send(x), close() { ch.live = false; L.close(); } }; Object.assign(NET, { tr: ch, id: m.id, mode: 'server', kind: 'server', on: true, host: false, coop: true, name: m.me.name, back }); ui.abort(); ev.busy = 0; ev.depth = 0; ev.tasks.length = 0; G = { ...newState(), ...m.me, hour: G.hour }; loadMap(G.map, [m.me.x, m.me.y], G.face); ui.hud(); ui.netBar(); ui.toast(tr('Joined the server')); return ok1(); } if (ch && NET.tr === ch) NET.onServer(m); };
  const closed = () => { if (!done) { done = true; no1(new Error(tr('The server closed the connection'))); } else if (ch && NET.tr === ch) { ch.live = false; ui.toast(tr('Lost connection to the server')); NET.leave(true); } };
  L = await lim(link.open({ receive, closed }), 12000, tr('The server isn\'t responding')); L.send({ t: 'join', token: tk, name: nstr(name, 12) || G.name, sprite: G.sprite, job: G.job, game: S0.id || S0.title }); try { await lim(got, 9000, tr('The server isn\'t responding')); } catch (e) { done = true; L.close(); throw e; }
};
NET.onServer = m => { if (m.t === 'snap') { if (m.map !== G.map) return; NET.onPeers(m.p.filter(q => q[0] !== NET.id).map(([id, n, s, x, y, r, a, hp, mx, lv]) => ({ id, st: { n, s, m: G.map, x, y, r, a, hp, mx, lv, h: 0, e: [] } }))); NET.mons(m.m); for (const e of m.e || []) NET.sev(e); } else if (m.t === 'me') { const q = { ...m.g }, was = G.skills; for (const k in q) G[k] = q[k]; if (was && G.skills.length > was.length) tellNew(was); if (G.hp > 0 && hero.downed) hero.downed = false; ui.hud(); } else if (m.t === 'pos') { hero.x = m.x; hero.y = m.y; } else if (m.t === 're') { const r = NET.reqs.get(m.rid); if (r) { NET.reqs.delete(m.rid); m.ok ? r.res(m) : r.rej(new Error(tr(m.m) || tr('You can\'t do that'))); } } else if (m.t === 'map') { for (const [k, r] of NET.reqs) if (String(k).startsWith('b:')) { NET.reqs.delete(k); r.rej(quiet(tr('You left the battle'))); } loadMap(m.map, [m.x, m.y], m.face); } else if (m.t === 'chat') { const p = NET.peers.get(m.id) || { id: m.id, n: nstr(m.n, 12) }; if (!NET.mute.has(m.id)) NET.hear(p, m.s); } else if (m.t === 'note') ui.toast(nstr(tr(m.m), 80)); };
/* 서버가 알려 준 일을 화면에 보여 준다 */
NET.sev = e => { const [t, a, b, c, d, f, h] = e, mon = id => actors.find(x => x.mid === id && x.pup); if (t === 'hit') { const m = mon(a); if (m) showHit(m, b, c, d, !!f, h === NET.id); } else if (t === 'die') { const m = mon(a); if (m) fallMon(m); } else if (t === 'shot' && SHOT[a]) { shoot(a, b, c, d, f, 0, false, h !== undefined); } else if (t === 'fx' && FXD[a]) playFx(a, b, c); else if (t === 'sk') { if (a !== NET.id) peerSkill(actors.find(x => x.pid === a), b, c, d, f); } else if (t === 'bs') { if (a !== NET.id) peerShot(b, c, d, f, h, 210, actors.find(x => x.pid === a)); } else if (t === 'ct') { const s = SKILL[b] && SKILL[b].buff && SKILL[b].buff.counter; if (s) { if (a === NET.id) { if (G.buff) delete G.buff[b]; blocked(); sfx('slam'); } ART.use({ x: c, y: d, r: f, look: true }, s); } } else if (t === 'st') { const m = mon(a); if (m) setStatus(m, b, c); } else if (t === 'heal') { const q = a === NET.id ? hero : actors.find(x => x.pid === a); if (q) { popNum('+' + b, q.x, q.y - 26, '#a8f07a'); if (c && FXD[c]) playFx(c, q.x, q.y - 14, q); } } else if (t === 'emo') { const q = actors.find(x => x.pid === a); if (q && EMO[b]) { q.emo = b; q.emoT = q.emoD = 1.4; } } else if (t === 'hurt') { if (!b) { if (a === NET.id) blocked(); } else if (a === NET.id) heroHit(b, c, d); else { const q = actors.find(x => x.pid === a); if (q) { popNum(b, q.x, q.y - 26, '#ff7a66'); squash(q, 0.4); } } } else if (t === 'got' && a === NET.id) { for (const [id, n] of b) { if (id === 'gold') { popNum('+' + n, hero.x, hero.y - 26, '#ffd766'); sfx('coin'); } else if (ITEM[id]) ui.toast(`${ITEM[id].name}${n > 1 ? ' ×' + n : ''}`, itemIcon(id)); } if (d) { g.add('count:' + d); if (S0.onKill) S0.onKill(g, d); } } else if (t === 'lv' ) { const q = a === NET.id ? hero : actors.find(x => x.pid === a); if (q) { playFx('levelup', q.x, q.y - 14, q); squash(q, -0.7); } if (a === NET.id) { sfx('level'); ui.toast(tr`You reached level ${b}`); } } else if (t === 'down' && a === NET.id) { ui.toast(tr('You were defeated. You\'ll wake up somewhere safe')); } else if (t === 'bdone') { const r = NET.reqs.get('b:' + a); if (r) { NET.reqs.delete('b:' + a); r.res(); } } };
NET.storyT = 0; NET.story = () => { if (NET.mode !== 'server') return; clearTimeout(NET.storyT); NET.storyT = setTimeout(() => NET.cmd({ t: 'story', flags: G.flags, quests: G.quests, opened: G.opened, skill: G.skill, bar: G.bar && G.bar.on, sprite: G.sprite }), 500); };
/* 서버가 쓸 월드 파일: 벽, 몬스터, 상자, 출구, 보상을 이야기에서 뽑는다 */
function bakeWorld(story = S0) { const maps = {}, js = o => JSON.parse(JSON.stringify(o)); for (const id in story.maps) { const D = story.maps[id], L = layoutOf(id, D), m = built[id] && built[id].def === L ? built[id] : new GameMap(L), w = m.W >> 2, h = m.H >> 2, bits = new Uint8Array(Math.ceil(w * h / 8)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m.free(x * 4 + 2, y * 4 + 3)) { const i = y * w + x; bits[i >> 3] |= 1 << (i & 7); } const wall = new Uint8Array(bits.length); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = Math.min(m.H - 1, y * 4 + 2) * m.W + x * 4 + 2, i = y * w + x; if (m.solidO[k] || TID[m.ids[k]].wall) wall[i >> 3] |= 1 << (i & 7); } const enc = u => { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s); }; maps[id] = { name: D.name || L.name || id, w, h, free: enc(bits), wall: enc(wall), mons: (D.monsters || []).filter(q => !q.when).map(({ type, at, count, range, respawn, once, hp, lv, sight, id }) => js({ type, at, count, range, respawn, once, hp, lv, sight, id })), exits: (D.exits || []).map(({ rect, to, at }) => js({ rect, to, at })), chests: (D.chests || []).map((c, i) => js({ key: 'chest:' + id + ':' + (c.id || i), at: c.at, item: c.item, count: c.count, gold: c.gold, need: c.need })), rest: (D.events || []).filter(e => e.obj === 'save_crystal').map(e => e.at) }; } const q = {}; for (const k in story.quests || {}) q[k] = js({ name: story.quests[k].name, reward: story.quests[k].reward, need: story.quests[k].need, kill: story.quests[k].kill }); const sys = js({ stats: SYS.stats, slots: SYS.slots, needWeapon: !!SYS.needWeapon, attack: SYS.attack, jobs: SYS.jobs, shop: { sellRate: SYS.shop.sellRate } }); for (const k of ['damage', 'exp', 'levelUp']) if (SYS.formula[k]) sys.custom = [...(sys.custom || []), k]; const mons = {}; for (const k in MON) mons[k] = js({ stat: MON[k].stat, ai: MON[k].ai, drops: MON[k].drops, boss: !!MON[k].boss, keep: MON[k].keep, fly: !!MON[k].fly, w: monSheet(k).w, h: monSheet(k).h }); const skills = {}; for (const k in SKILL) { const { name, desc, icon, cast, big, hit, link, step, sound, shake, ...rest } = SKILL[k]; rest.cool = skillCool(k); skills[k] = js({ ...rest, big }); } return { id: story.id || story.title, title: story.title, start: js(story.start), hero: js(story.hero || {}), maps, items: js(ITEM), jobs: js(JOB), mons, skills, sys, quests: q, online: js(onlineOf(story)) }; }
/* K.indoor로 만든 가게는 서버 목록에 저절로 들어간다 */
function onlineOf(story) { const o = { ...(story.online || {}) }; for (const k of ['shops', 'forges', 'inns']) o[k] = [...(o[k] || [])]; for (const id in story.maps) { const t = story.maps[id].trade; if (!t || !t.at) continue; if (t.goods) o.shops.push({ map: id, at: t.at, items: t.goods }); if (t.forge) o.forges.push({ map: id, at: t.at, ...t.forge }); if (t.inn) o.inns.push({ map: id, at: t.at, ...t.inn }); } return o; }
function saveWorld() { const s = JSON.stringify(bakeWorld()); PF.download('world.json', new Blob([s], { type: 'application/json' })); return s.length; }
/* ───────── 창 스킨: 창틀, 버튼, 칸, 막대를 도트로 그린다 ─────────
   창틀은 9분할 그림이다. 모서리는 그대로 두고 변만 이어 붙여 어떤 크기의 창에도 맞는다.
   재질(테두리)은 스킨이, 안쪽 색은 STORY.system.theme의 panel·deep·hot이 정한다.
   새 스킨: SKINS.내이름 = { name, theme: {색}, edge(d, 길이 위치, 변, 난수) → 색, corner(x, y) → 색|0|null, tile(p, 색) }
   직접 그린 그림: theme.image = { src: 'ui/frame.png', slice: 9, edge: 5 }  (9분할, 도트 1배 크기) */
const skMix = (c, k) => c.map((v, i) => Math.round(k < 0 ? v * (1 + k) : v + ([255, 244, 214][i] - v) * k)), INKC = [36, 20, 34], FR = { c: 9, e: 5, n: 34 };
const GOLDR = ['#3a2030', '#7a4a34', '#b57c3a', '#e0b04c', '#ffe08a', '#fff6c8'].map(hexRGB);
/* 위에서 빛이 온다: 변마다 밝은 줄의 자리가 다르다. 0 위, 1 아래, 2 왼쪽, 3 오른쪽 */
const bevel = (R, d, side, g = 0) => { const L = side === 0 ? [4, 3, 2] : side === 1 ? [1, 2, 3] : side === 2 ? [3, 3, 1] : [2, 2, 1]; return R[Math.max(0, Math.min(R.length - 1, L[d - 1] - g + (R.length > 5 ? 1 : 0)))]; };
const plate = (R, x, y) => { // 모서리 쇠붙이: ㄱ자 판과 못
  if (x + y < 2) return 0; const inn = x < 8 && y < 8 && (x < 6 || y < 6) && !(x === 7 && y > 4 || y === 7 && x > 4) && !(x > 5 && y > 5); if (!inn) return null; const o = x === 0 || y === 0 || x + y === 2 || x === 7 || y === 7 || (x === 5 && y > 5) || (y === 5 && x > 5) || (x === 5 && y === 5); if (o) return R[0]; if (x === 3 && y === 3) return R[5]; if (x === 4 && y === 3 || x === 3 && y === 4 || x === 4 && y === 4) return R[1]; return y === 1 || x === 1 ? R[4] : x + y > 7 ? R[2] : R[3]; };
const SKINS = {
  wood: { name: 'Wood and brass', theme: {},
    edge(d, t, side) { if (d === 0 || d === 4) return INKC; const g = hash(t >> 2, d, side) < 0.22 ? 1 : 0, knot = t % 16 > 9 && t % 16 < 12 && d === 2; return bevel(RAMP.wood, d, side, knot ? 2 : g); }, corner: (x, y) => plate(GOLDR, x, y),
    tile(p, C) { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) p.set(x, y, skMix(C, ((x + y) % 4 === 0 ? 0.045 : (x - y + 64) % 4 === 0 ? -0.07 : 0) + (hash(x >> 2, y, 5) < 0.06 ? 0.03 : 0))); } },
  parchment: { name: 'Parchment scroll', theme: { panel: '#ecdcb4', deep: '#d6bf8c', bg: '#f1e4c2', ink: '#3b2630', dim: '#73564c', hot: '#b8434e', on: '#fff6e0' },
    edge(d, t, side) { const cut = hash(t >> 1, side, 9); if (d === 0) return cut < 0.3 ? 0 : [92, 58, 44]; if (d === 1) return cut < 0.3 ? [92, 58, 44] : [176, 132, 84]; if (d === 2) return [206, 168, 112]; if (d === 3) return [226, 198, 146]; return [150, 98, 66]; },
    corner(x, y) { if (x + y < 3) return 0; if (x + y === 3) return [92, 58, 44]; const q = Math.hypot(x - 5, y - 5); if (q < 1) return [184, 67, 78]; if (q < 2.3) return [122, 42, 52]; return null; },
    tile(p, C) { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const n = hash(x >> 3, y >> 3, 3) * 0.5 + hash(x >> 2, y >> 1, 4) * 0.5; p.set(x, y, skMix(C, n < 0.2 ? -0.045 : n > 0.84 ? 0.2 : hash(x, y, 8) < 0.03 ? -0.08 : 0)); } } },
  stone: { name: 'Mossy stone', theme: { panel: '#33344a', deep: '#212236', bg: '#2a2b40', ink: '#fbf5de', dim: '#b9bac6', hot: '#8fc25a', on: '#1b2a24' },
    edge(d, t, side) { if (d === 0 || d === 4) return INKC; const j = t % 8 === (side > 1 ? 3 : 0); if (j) return RAMP.stone[0]; if (side === 0 && d === 1 && hash(t, 3, 3) < 0.45) return RAMP.leaf[hash(t, 4, 3) < 0.5 ? 4 : 3]; return bevel(RAMP.stone.slice(0, 6), d, side, hash(t, d, side) < 0.15 ? 1 : 0); },
    corner(x, y) { if (x + y < 1) return 0; if (x > 7 || y > 7) return null; if (x === 0 || y === 0 || x === 7 || y === 7) return INKC; const h = hash(x, y, 21); if (y < 3 && h < 0.55) return RAMP.leaf[3 + (h < 0.25)]; return RAMP.stone[y === 1 || x === 1 ? 5 : y === 6 || x === 6 ? 2 : h < 0.15 ? 3 : 4]; },
    tile(p, C) { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const h = hash(x, y, 6); p.set(x, y, skMix(C, h < 0.05 ? -0.12 : h > 0.96 ? 0.06 : 0)); } for (const [x, y] of [[5, 7], [6, 8], [6, 9], [7, 10], [22, 24], [21, 25], [21, 26]]) p.set(x, y, skMix(C, -0.22)); } },
  tome: { name: 'Gilded tome', theme: { panel: '#35265a', deep: '#211640', bg: '#2a1d4a', ink: '#fff6e0', dim: '#c6b6e6', hot: '#f2c14e', on: '#2b1a26' },
    edge(d, t, side) { const V = ['#1a1030', '#3a2264', '#54328a', '#7448ac'].map(hexRGB); if (d === 0 || d === 4) return V[0]; if (d === 2) return GOLDR[t % 8 === 4 ? 5 : side === 1 ? 2 : 3]; return V[d === 1 ? (side === 0 ? 3 : 2) : 1]; },
    corner(x, y) { if (x + y < 2) return 0; const q = Math.abs(x - 4) + Math.abs(y - 4); if (q === 0) return [150, 240, 255]; if (q === 1) return [70, 150, 220]; if (q === 2) return GOLDR[y < 4 ? 5 : 3]; if (q === 3) return GOLDR[0]; if (x === 8 && y > 5 && y < 8 || y === 8 && x > 5 && x < 8) return GOLDR[3]; return null; },
    tile(p, C) { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) p.set(x, y, C); for (const [X, Y] of [[8, 8], [24, 24]]) { p.set(X, Y, skMix(C, 0.22)); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.set(X + i, Y + j, skMix(C, 0.09)); } for (const [X, Y] of [[24, 8], [8, 24]]) p.set(X, Y, skMix(C, 0.1)); } }
};
function skFrame(S) { const n = FR.n, p = new Px(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = Math.min(x, n - 1 - x), Y = Math.min(y, n - 1 - y); if (X < FR.c && Y < FR.c) { const c = S.corner(X, Y); if (c === 0) continue; if (c) { p.set(x, y, c); continue; } } const d = Math.min(X, Y); if (d >= FR.e) continue; const side = Y <= X ? (y < n / 2 ? 0 : 1) : (x < n / 2 ? 2 : 3), c = S.edge(d, side < 2 ? x - FR.c + 16 : y - FR.c + 16, side); if (c) p.set(x, y, c); } return p; }
/* 작은 부품. 모두 12×12, 모서리 4 */
const skNine = f => { const p = new Px(12, 12); for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const c = f(x, y, Math.min(x, 11 - x), Math.min(y, 11 - y)); if (c) p.set(x, y, c); } return p; };
const skButton = (C, down) => skNine((x, y, X, Y) => { if (X + Y < 2) return 0; if (X === 0 || Y === 0 || X + Y === 2) return down && y === 0 ? 0 : INKC; if (down) return y === 1 ? INKC : y === 2 ? skMix(C, -0.3) : skMix(C, -0.08); if (y === 1) return skMix(C, 0.45); if (y === 10) return skMix(C, -0.45); if (y === 9) return skMix(C, -0.28); return X === 1 ? skMix(C, y < 6 ? 0.2 : -0.12) : C; });
const skSlot = (C, ring) => skNine((x, y, X, Y) => { if (X + Y < 1) return 0; if (X === 0 || Y === 0) return ring || (y === 11 || x === 11 ? skMix(C, 0.16) : skMix(C, -0.55)); if (ring && (X === 1 || Y === 1)) return X + Y === 2 ? skMix(ring, 0.5) : ring; if (y === 1 || x === 1) return skMix(C, -0.32); return C; });
const skPlate = (C, R) => skNine((x, y, X, Y) => { if (X + Y < 2) return 0; if (X === 0 || Y === 0 || X + Y === 2) return INKC; if (X === 1 || Y === 1) return y === 1 ? R[4] || R[3] : y === 10 ? R[1] : R[2]; if (y === 2) return skMix(C, -0.3); return C; });
const skTab = (C, onn) => skNine((x, y, X) => { if (X + y < 2 || !onn && y === 0) return 0; const t = onn ? 0 : 1; if (X === 0 || y === t || X + y === 2 + t) return INKC; if (y === t + 1) return skMix(C, 0.4); return y > 9 && !onn ? skMix(C, -0.35) : C; });
const skTube = R => skNine((x, y, X, Y) => { if (X + Y < 1) return 0; if (X === 0 || Y === 0) return y === 0 ? (R[3]) : y === 11 ? R[1] : R[2]; return null; });
const skDisc = (n, C, R, rim, down) => { const p = new Px(n, n), r = n / 2; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x + 0.5 - r, dy = y + 0.5 - r, d = Math.hypot(dx, dy), l = (-dy - dx * 0.4) / (d || 1); if (d > r) continue; if (d > r - 1) p.set(x, y, INKC); else if (d > r - 1 - rim) p.set(x, y, R[l > 0.55 ? 4 : l > -0.2 ? 3 : l > -0.7 ? 2 : 1] || R[3]); else if (d > r - 2 - rim) p.set(x, y, INKC); else p.set(x, y, skMix(C, d > r - 4 - rim ? (l > 0.3 ? (down ? -0.3 : 0.22) : -0.2) : hash(x, y, 2) < 0.05 ? -0.06 : 0)); } return p; };
/* 이동 패드: 뒤가 비치는 판에 화살표 넷 */
const skPad = (C, ink, R) => { const n = 58, p = skDisc(n, C, R, 1); for (let i = 0; i < 6; i++) for (let k = -i; k <= i; k++) for (const [x, y] of [[28.5 + k, 7 + i], [28.5 + k, 50 - i], [7 + i, 28.5 + k], [50 - i, 28.5 + k]]) p.set(x, y, ink); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = (y * n + x) * 4, d = Math.hypot(x + 0.5 - 29, y + 0.5 - 29); if (p.d[o + 3] && d < 26) p.d[o + 3] = p.d[o] === ink[0] && p.d[o + 1] === ink[1] ? 170 : 105; } return p; };
/* 막대 끝의 둥근 쇠마개: 밝은 테와 징 하나 */
const skTip = (h, R) => { const p = new Px(6, h), m = h >> 1; for (let y = 0; y < h; y++) { const e = Math.min(y, h - 1 - y), w = e === 0 ? 3 : e === 1 ? 4 : 5; for (let x = 0; x <= w; x++) p.set(x, y, e === 0 || x === w ? INKC : x === 0 ? R[y < m ? 4 : 2] || R[3] : x === 1 ? R[1] : e === 1 ? (y < m ? R[4] || R[3] : R[1]) : R[y < m ? 3 : 2]); } if (h > 8) for (const y of [m - 1, m]) p.set(3, y, y < m ? skMix(R[R.length - 1], 0.4) : R[1]); return p; };
/* 퀘스트 표시: 금빛 마름모 안의 느낌표. 다 모으면 초록 동그라미 안의 체크 */
const skMark = (ok, side) => { const p = new Px(11, 11), G = ['#2c6b3c', '#3f9a4c', '#63c25a', '#a4e67c'].map(hexRGB); for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) { const d = ok ? Math.hypot(x - 5, y - 5) : Math.abs(x - 5) + Math.abs(y - 5); if (d < (ok ? 5.6 : 6)) p.set(x, y, d >= (ok ? 4.6 : 5) ? INKC : ok ? G[y < 3 ? 3 : y < 6 ? 2 : 1] : (side ? ['#1c4a7a', '#1c4a7a', '#2a6fae', '#3f9ae0', '#7accff', '#e4f7ff'].map(hexRGB) : GOLDR)[d === 4 ? (y < 5 ? 5 : 2) : y < 5 ? 4 : 3]); } for (const [x, y] of ok ? [[2, 5], [3, 6], [4, 7], [5, 6], [6, 5], [7, 4], [8, 3], [3, 5], [4, 6], [5, 5], [6, 4], [7, 3]] : [[5, 3], [5, 4], [5, 5], [5, 7]]) p.set(x, y, ok ? [255, 255, 240] : INKC); return p; };
const skMat = k => k === 'stone' ? RAMP.stone.slice(0, 6) : k === 'parchment' ? ['#5c3a2c', '#96623f', '#b08454', '#cea870', '#e2c692', '#fff3d0'].map(hexRGB) : k === 'wood' ? RAMP.wood : GOLDR;
let skKey = '', skU = 0; const skImg = {};
function skURL(p, u) { const c = document.createElement('canvas'); c.width = p.w * u; c.height = p.h * u; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(p.canvas ? p.canvas() : p, 0, 0, c.width, c.height); return `url(${c.toDataURL()})`; }
function applySkin() {
  if (!$('play')) return; const t = SYS.theme, S = SKINS[t.skin], on = !!S; for (const id of ['play', 'dprev']) if ($(id)) $(id).classList.toggle('skin', on); /* 창의 도트 한 칸을 게임 화면의 도트 한 칸과 같게 맞춘다 */
  { const d = devicePixelRatio || 1, s = $('play').style; s.setProperty('--u', Math.max(1, SCL) / d + 'px'); s.setProperty('--hu', Math.max(1, Math.min(SCL, Math.round(2.6 * d))) / d + 'px'); } if (!on) { skKey = ''; return; }
  const dpr = devicePixelRatio || 1, u = Math.max(1, SCL), key = [t.skin, u, dpr, t.panel, t.deep, t.bg, t.hot, t.image && t.image.src].join(); const s = $('play').style; s.setProperty('--r', '0px'); if (key === skKey) return; skKey = key; const px = u / dpr, c = k => hexRGB(t[k]), R = skMat(t.skin), set = (k, v) => s.setProperty('--' + k, v), put = (k, p) => set('i-' + k, skURL(p, u));
  let f = { ...FR, p: skFrame(S) }; if (t.image) { const I = skImg[t.image.src]; if (I && I.naturalWidth) f = { c: t.image.slice || 9, e: t.image.edge || 5, p: Object.assign(I, { w: I.naturalWidth, h: I.naturalHeight }) }; else if (!I) { const q = skImg[t.image.src] = new Image(); q.onload = () => { skKey = ''; applySkin(); }; q.onerror = () => report(new Error(tr('Can\'t find the frame image: ') + t.image.src)); q.src = t.image.src; } }
  put('tip', skTip(10, R)); put('tips', skTip(7, R)); put('mark', skMark()); put('check', skMark(true)); put('marks', skMark(false, true)); set('m3', `rgb(${R[3]})`); set('m1', `rgb(${R[1]})`);
  set('fs', f.c * u); set('fc', f.c * px + 'px'); set('fw', f.e * px + 'px'); set('bs', 4 * u); set('bc', 4 * px + 'px'); set('ts', 32 * px + 'px'); put('frame', f.p); const tile = k => { const p = new Px(32, 32); S.tile(p, c(k)); return p; }; put('panel', tile('panel')); put('bg', tile('bg'));
  const calm1 = skMix(c('panel'), c('panel')[0] + c('panel')[1] + c('panel')[2] > 420 ? -0.12 : 0.13); put('btn', skButton(calm1)); put('btnp', skButton(calm1, true)); put('hot', skButton(c('hot'))); put('hotp', skButton(c('hot'), true)); put('slot', skSlot(c('deep'))); put('pick', skSlot(c('deep'), c('hot'))); put('plate', skPlate(c('bg'), R)); put('tab', skTab(c('deep'))); put('tabh', skTab(c('hot'), true)); put('tube', skTube(R));
  put('act', skDisc(38, c('bg'), R, 2)); put('acth', skDisc(38, c('hot'), R, 2)); put('actp', skDisc(38, skMix(c('bg'), -0.2), R, 2, true)); put('skill', skDisc(26, c('bg'), R, 1)); put('nub', skDisc(24, R[3], R, 1)); put('pad', skPad(c('bg'), hexRGB(t.ink), R)); for (const [k, v] of [['btn', calm1], ['hot', c('hot')], ['slot', c('deep')], ['plate', c('bg')]]) set('c-' + k, `rgb(${v})`);
}
/* ───────── 실행 환경 ─────────
   게임이 어디서 돌든(내 기기, 피클 미니앱, claude.ai 아티팩트, 직접 운영하는 서버) 이야기와 엔진은 그대로다.
   환경마다 다른 것만 여기 모은다. game/platform.js 에서 고르거나 일부만 바꾼다:

     window.PLATFORM = 'pickle';
     window.PLATFORM = P => ({ base: 'pickle', storage: P.store.http('api/save'), multi: { friends: P.channel.http('api/room') } });

   환경 = {
     name,
     storage: { load(key), save(key, 글자), remove(key) },   // 저장. Promise도 된다
     cloud:   storage와 같은 모양 | null,                    // 있으면 저장 탭에 "다른 기기에서 이어 하기"가 생긴다
     user():  { id, name } | null,                          // 로그인한 사람. 함께하기의 기본 이름으로 쓴다
     token(key): 글자 | null,                               // 서버 방식에서 보낼 로그인 증표. 없으면 서버가 준 것을 storage에 보관
     multi:   { 이름: 통신 방식 },                           // 함께 탭에 나올 목록. 비우면 탭이 사라진다
     copy(글자), download(파일 이름, Blob),
     ready(KIT), event(이름, 내용)                           // start, map, level, quest, save, down, end 를 알려 준다 (순위표, 통계 등)
   }

   통신 방식은 두 종류다. 자세한 약속은 docs/PLATFORM.md
     서로 나누기  { name, open(받기, 정보) → { id, send(내 상태), close(), every, coop } }
     서버가 판정  { name, kind: 'server', key, open({ receive, closed }) → { send(메시지), close() } } */
const lim = (p, ms, m) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error(m)), ms))]), rid8 = p => p + Math.random().toString(36).slice(2, 10), hasClaude = () => !!(window.claude && claude.use);
async function postJSON(url, body, ms = 9000) { if (typeof url === 'function') return (await lim(url(body), ms, tr('The server isn\'t responding'))) || {}; const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: (body = JSON.stringify(body)), keepalive: body.length < 20000, signal: c.signal }); if (!r.ok) throw new Error(tr('The server refused (') + r.status + ')'); return await r.json(); } catch (e) { throw e.name === 'AbortError' || e instanceof TypeError ? new Error(tr('Couldn\'t reach the server')) : e; } finally { clearTimeout(t); } }
/* 서로에게 그대로 전하기만 하면 되는 통로(탭, 중계 소켓)를 사람 목록으로 바꾼다 */
function mesh(id, post, cb) { const L = new Map(); let my = {}, shut = false; const emit = () => cb([...L].map(([id, v]) => ({ id, st: v.st }))), iv = setInterval(() => { const n = Date.now(); let c = false; for (const [k, v] of L) if (n - v.t > 4000) { L.delete(k); c = true; } if (c) emit(); }, 1000); return { hello() { post({ id, st: my, hello: 1 }); }, hear(m) { if (shut || !m || typeof m.id !== 'string' || m.id === id) return; if (m.bye) L.delete(m.id); else { L.set(m.id, { st: m.st, t: Date.now() }); if (m.hello) post({ id, st: my }); } emit(); }, link: end => ({ id, send(st) { if (shut) return; my = JSON.parse(JSON.stringify(st)); post({ id, st: my }); }, close() { if (shut) return; shut = true; clearInterval(iv); try { post({ id, bye: 1 }); } catch (e) { } end(); } }) }; }

/* ── 서로 나누기 ── */
const CHANNEL = {
  /* 같은 기기의 다른 탭. 시험용 */
  tab: (o = {}) => ({ name: 'Test with another tab on this device', off: () => typeof BroadcastChannel === 'undefined', async open(cb, info) { const ch = new BroadcastChannel('dot-rpg-kit:' + info.game + ':' + (info.room || '')), m = mesh(rid8('t'), x => ch.postMessage(x), cb); ch.onmessage = e => m.hear(e.data); m.hello(); return m.link(() => ch.close()); }, ...o }),
  /* 자기 백엔드에 주기적으로 묻기. 화면에서 WebSocket을 못 쓰는 곳(피클 미니앱 등)에 맞다 */
  http: (url, o = {}) => ({ name: 'Play with friends', async open(cb, info) { let id = rid8('h'), st = {}, shut = false, bad = 0; const every = o.every || 500, turn = async () => { const r = await postJSON(url, { game: info.game, room: info.room || '', id, st }); bad = 0; if (typeof r.id === 'string') id = me1.id = r.id; if (!shut) cb((r.peers || []).filter(p => p && p.id !== id)); }, loop = async () => { if (shut) return; try { await turn(); } catch (e) { if (++bad > 5) { shut = true; return info.lost(); } } if (!shut) setTimeout(loop, every); }, me1 = { id, every, coop: o.coop, send(s) { st = s; }, close() { shut = true; postJSON(url, { game: info.game, room: info.room || '', id, bye: true }).catch(() => { }); } }; await turn(); setTimeout(loop, every); return me1; }, ...o }),
  /* 받은 것을 같은 방 사람에게 그대로 돌려주는 중계 소켓 */
  socket: (url, o = {}) => ({ name: 'Play with friends', open(cb, info) { return new Promise((res, rej) => { let ws, up = false; try { ws = new WebSocket(url); } catch (e) { return rej(new Error(tr('Check the server address'))); } const m = mesh(rid8('s'), x => { if (ws.readyState === 1) ws.send(JSON.stringify({ ...x, game: info.game, room: info.room || '' })); }, cb), L = m.link(() => ws.close()); ws.onopen = () => { up = true; m.hello(); res({ ...L, every: o.every, coop: o.coop }); }; ws.onmessage = e => { try { m.hear(JSON.parse(e.data)); } catch (x) { } }; ws.onerror = () => { if (!up) rej(new Error(tr('Couldn\'t connect to the server'))); }; ws.onclose = () => { if (up) info.lost(); }; }); }, ...o }),
  /* claude.ai 아티팩트의 실시간 방 */
  room: (o = {}) => ({ name: 'Play with people viewing this artifact', off: () => !hasClaude(), async open(cb, info) { if (!hasClaude()) throw new Error(tr('Only works in an artifact on claude.ai')); const r = await lim(claude.use('room'), 12000, tr('The live room isn\'t responding')); if (!r) throw new Error(tr('Can\'t join the live room here. Make sure you\'re signed in')); let id = null, okId; const ready = new Promise(s => { okId = s; }), sent = new Set(), off = r.onPeers(c => { const me = c.peers.find(p => p.sameTab); if (me && !id) { id = me.peer; okId(); } cb(c.peers.filter(p => !p.sameTab && p.kind === 'viewer').map(p => ({ id: p.peer, st: p.presence }))); }, () => info.lost()); await lim(ready, 12000, tr('Couldn\'t join the room')); return { id, send(st) { const p = { ...st }; for (const k of sent) if (!(k in p)) p[k] = null; for (const k in st) sent.add(k); for (const k in p) if (p[k] === null) sent.delete(k); r.presence(p).catch(() => { }); }, close() { off(); const p = {}; for (const k of sent) p[k] = null; r.presence(p).catch(() => { }); } }; }, ...o })
};
/* ── 서버가 판정 ── */
const LINK = {
  socket: (url, o = {}) => ({ name: 'Game server', kind: 'server', key: url, open: h => new Promise((res, rej) => { let ws, up = false; try { ws = new WebSocket(url); } catch (e) { return rej(new Error(tr('Check the server address'))); } ws.onopen = () => { up = true; res({ send: m => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); }, close: () => ws.close() }); }; ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } h.receive(m); }; ws.onerror = () => { if (!up) rej(new Error(tr('Couldn\'t connect to the server') + (hasClaude() ? tr('. Artifacts can\'t connect to outside servers') : ''))); }; ws.onclose = () => { if (up) h.closed(); }; }), ...o }),
  http: (url, o = {}) => ({ name: 'Game server', kind: 'server', key: url, async open(h) { const sid = rid8('l'); let out = [], shut = false, bad = 0, wake1 = null; const loop = async () => { while (!shut) { const msgs = out; out = []; try { const r = await postJSON(url, { sid, msgs }); bad = 0; if (!shut) for (const m of r.msgs || []) h.receive(m); } catch (e) { out = msgs.concat(out).slice(-60); if (++bad > 5) { shut = true; h.closed(); } } await new Promise(s => { wake1 = s; setTimeout(s, o.every || 250); }); } }; loop(); return { send(m) { if (m.t === 'mv') out = out.filter(x => x.t !== 'mv'); out.push(m); if (m.t !== 'mv' && wake1) wake1(); }, close() { shut = true; postJSON(url, { sid, bye: true }).catch(() => { }); } }; }, ...o })
};
/* 주소를 화면에서 적는 게임 서버. 웹소켓 주소를 바꿀 수 있게 열어 둔다 */
const askServer = () => ({ name: 'Game server', kind: 'server', ask: true, off: () => hasClaude(), link: url => LINK.socket(url) });
STORES.http = (url = 'api/save') => ({ async load(key) { const r = await postJSON(url, { op: 'load', key }); return typeof r.v === 'string' ? r.v : null; }, async save(key, v) { await postJSON(url, { op: 'save', key, v }); }, async remove(key) { await postJSON(url, { op: 'remove', key }); } });
const copyBrowser = async s => { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(s); throw new Error(tr('Can\'t copy here')); }, dlBrowser = async (name, blob) => { const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 8000); };
const none = () => null, HOSTS = {
  local: () => ({ name: 'This device', storage: STORES.browser, cloud: null, user: none, token: null, multi: { tab: CHANNEL.tab(), server: askServer() }, copy: copyBrowser, download: dlBrowser, ready: none, event: none }),
  /* 화면만으로 돌아간다. 백엔드를 붙이면 storage와 multi만 더하면 된다 */
  pickle: () => ({ name: 'Pickle mini-app', multi: {} }),
  /* Meta Muse의 스페이스. 화면만으로 돌아가고 저장은 그 스페이스의 브라우저 저장 공간에 남는다 */
  muse: () => ({ name: 'Muse space', multi: {} }),
  artifact: () => ({ name: 'claude.ai artifact', cloud: STORES.cloud, multi: { room: CHANNEL.room(), tab: CHANNEL.tab() }, async download(name, blob) { const d = await claude.use('downloads'); return d ? d.save({ filename: name, data: blob }) : dlBrowser(name, blob); } })
};
let PF = null;
/* call: 주소 대신 함수를 받는 이름. 뮤즈의 액션처럼 fetch가 아닌 길로 백엔드를 부를 때 쓴다. 주고받는 모양은 http와 같다 */
const HELP = { store: { ...STORES, call: STORES.http }, channel: { ...CHANNEL, call: CHANNEL.http }, link: { ...LINK, call: (fn, o = {}) => LINK.http(fn, { key: 'game', ...o }) }, hosts: HOSTS };
function setPlatform(p) { if (typeof p === 'function') p = p(HELP); let o = {}; if (p && typeof p === 'object') { o = p; p = p.base; } if (!p || p === 'auto') p = hasClaude() ? 'artifact' : 'local'; if (!HOSTS[p]) throw new Error(tr('Unknown platform: ') + p); PF = { ...HOSTS.local(), ...HOSTS[p](), ...o, id: p }; if (typeof PF.storage === 'string') PF.storage = STORES[PF.storage]; return PF; }
/* 쓸 수 있는 통신 방식. STORY.system.net.modes로 더 줄일 수 있다 */
const multiOf = () => { const m = SYS.net.modes, r = {}; for (const [k, d] of Object.entries(PF.multi || {})) if (d && (!m || m.includes(k)) && !(d.off && d.off())) r[k] = d; return r; };
const tell = (name, data) => { try { const r = PF.event(name, data || {}); if (r && r.catch) r.catch(() => { }); } catch (e) { console.warn(e); } };
/* ───────── 엔진: 대화창, 가방, 상점, 설정 ───────── */
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const copyCv = (src, sx, sy, w, h, k = 1, cls) => { const c = el('canvas', cls); c.width = w; c.height = h; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(src, sx, sy, w, h, 0, 0, w, h); c.style.width = w * k + 'px'; c.style.height = h * k + 'px'; return c; };
const icoEl = (id, k = 2) => copyCv(itemIcon(id), 0, 0, 16, 16, k, 'px');
const dlg = { on: false, lines: [], i: 0, n: 0, t: 0, res: null, pitch: 500, choices: null };
const tagEl = new Map();
const ui = {
  /* 대화 */
  say(name, spr, lines, choices) { return new Promise(res => { Object.assign(dlg, { on: true, lines, i: 0, n: 0, t: 0, res, choices: choices || null }); $('dname').textContent = name || ''; $('dname').hidden = !name; $('dtext').textContent = ''; $('dnext').hidden = true; $('choices').hidden = true; dlg.pitch = spr ? 300 + hash(spr.length, spr.charCodeAt(0), spr.charCodeAt(1) || 0) * 560 : 460; $('dface').hidden = !spr; if (spr) { const s = charSheet(spr), q = $('dface').getContext('2d'); let top = 0; { const c = mk(24, 32), h = cx(c); h.drawImage(s.c, 0, 0, 24, 32, 0, 0, 24, 32); const d = h.getImageData(0, 0, 24, 32).data; while (top < 9 && !d.slice(top * 96, top * 96 + 96).some((v, i) => i % 4 === 3 && v)) top++; } q.imageSmoothingEnabled = false; q.clearRect(0, 0, 24, 24); q.drawImage(s.c, 0, top, 24, 24, 0, 0, 24, 24); } $('dlg').hidden = false; $('pad').classList.add('off'); }); },
  askWith(w, text, opts) { const a = typeof w === 'string' ? actors.find(a => a.id === w && a.kind === 1) : w; const spr = w === 'hero' ? G.sprite : a && a.def ? a.def.sprite : typeof w === 'string' && CHARS[w] ? w : null; return ui.say(w === 'hero' ? G.name : a ? a.name : typeof w === 'string' ? (CHARS[w] ? CHARS[w].name : tr(w)) : '', spr, trAll(text), opts); },
  step() { const s = dlg.lines[dlg.i]; if (dlg.n < s.length) { dlg.n = s.length; $('dtext').textContent = s; ui.lineEnd(); return; } if (dlg.i + 1 < dlg.lines.length) { dlg.i++; dlg.n = 0; dlg.t = 0; $('dtext').textContent = ''; $('dnext').hidden = true; sfx('select'); } else if (!dlg.choices) ui.closeDlg(); },
  lineEnd() { if (dlg.choices && dlg.i === dlg.lines.length - 1) { const c = $('choices'); c.replaceChildren(...dlg.choices.map((t, i) => { const b = el('button', '', tr(t)); b.onclick = e => { e.stopPropagation(); sfx('ok'); ui.closeDlg(i); }; return b; })); c.hidden = false; } else $('dnext').hidden = false; },
  closeDlg(v) { const r = dlg.res; dlg.on = false; dlg.res = null; $('dlg').hidden = true; $('choices').hidden = true; $('pad').classList.remove('off'); if (r) r(v); },
  tickDlg(dt) { const s = dlg.lines[dlg.i]; if (!dlg.on || dlg.n >= s.length) return; dlg.t += dt; const n = Math.min(s.length, dlg.t * 30 | 0); if (n !== dlg.n) { dlg.n = n; $('dtext').textContent = s.slice(0, n); if (sndOn && n % 2 && !/[\s.…,?!]/.test(s[n - 1])) blip(dlg.pitch * 0.42 * (1 + (s.charCodeAt(n - 1) % 5) * 0.05)); if (n >= s.length) ui.lineEnd(); } },
  press() { if (dlg.on) { ui.step(); return true; } if (ui.gotRes) { ui.closeGot(); return true; } if (ui.titleRes) return true; return false; },
  got(id, n) { return new Promise(res => { ui.gotRes = res; $('goti').replaceChildren(icoEl(id, 4)); $('gotn').textContent = ITEM[id].name + (n > 1 ? ' ×' + n : ''); $('gotd').textContent = ITEM[id].desc || ''; $('got').hidden = false; }); }, note(title, lines) { return new Promise(res => { ui.gotRes = res; $('goti').replaceChildren(); $('gotn').textContent = title; $('gotd').textContent = lines.join('\n'); $('got').classList.add('sys'); $('got').hidden = false; }); }, closeGot() { const r = ui.gotRes; ui.gotRes = null; $('got').hidden = true; $('got').classList.remove('sys'); if (r) r(); },
  title(t) { return new Promise(res => { ui.titleRes = true; const gen = ui.gen; $('ttl').textContent = tr(t); $('ttl').hidden = false; $('ttl').classList.add('on'); setTimeout(() => { if (gen !== ui.gen) return; $('ttl').classList.remove('on'); setTimeout(() => { if (gen !== ui.gen) return; $('ttl').hidden = true; ui.titleRes = null; res(); }, 500); }, 2200); }); },
  ending(t) { return new Promise(res => { $('endt').textContent = tr(t) || tr('The End'); $('end').hidden = false; $('endb').onclick = () => { $('end').hidden = true; res(); }; }); },
  toastT: 0, toast(s, ico) { const e = $('toast'); e.replaceChildren(...(ico ? [copyCv(ico, 0, 0, 16, 16, 1.5, 'px')] : []), document.createTextNode(s)); e.classList.add('on'); clearTimeout(ui.toastT); ui.toastT = setTimeout(() => e.classList.remove('on'), 2400); }, error(s) { ui.toast('⚠ ' + s); $('err').textContent = s; $('err').hidden = false; },
  /* 지원하는 언어가 둘 이상일 때만 설정에 나온다 */
  langs() { const L = appLangs || storyLangs(S0), box = $('langs'); box.replaceChildren(); if (L.length < 2) return; const s = el('div', 'seg'); for (const k of L) { const b = el('button', '', LANGS[k] || k); b.lang = k === 'zh' ? 'zh-Hans' : k; b.setAttribute('aria-pressed', k === LANG); b.onclick = () => { sfx('ok'); setLang(k, true); ui.langs(); }; s.append(b); } box.append(el('h3', '', '언어 · Language'), s); },
  gen: 0, abort() { ui.gen++; if (ui.jobEnd) { const f = ui.jobEnd; ui.jobEnd = null; f(null); } dlg.on = false; dlg.res = null; ui.gotRes = null; ui.titleRes = null; ui.boss(null); for (const k of ['dlg', 'choices', 'got', 'ttl', 'end', 'shopp', 'bagp', 'setp', 'chatp']) $(k).hidden = true; $('pad').classList.remove('off'); },
  closeAll() { if (dlg.on) ui.closeDlg(); if (ui.gotRes) ui.closeGot(); $('shopp').hidden = true; paused = false; },
  place(n) { const e = $('place'); if (!n) return; e.textContent = n; e.classList.add('on'); clearTimeout(ui.pt); ui.pt = setTimeout(() => e.classList.remove('on'), 2200); },
  /* 걸린 강화: 그림과 남은 시간. 끝나 갈 때 깜빡인다 */
  /* 얼굴 메달: 아래의 둥근 버튼과 같은 판에 주인공 얼굴을 담는다 */
  faceKey: '', face() { const on = SYS.hud.face, t = SYS.theme, key = [on, G.sprite, t.skin, t.bg, t.deep].join(); if (key === ui.faceKey) return; ui.faceKey = key; $('hface').hidden = !on; $('bars').classList.toggle('noface', !on); if (!on) return;
    const c = $('hface'), q = c.getContext('2d'), s = charSheet(G.sprite), m = mk(28, 28), p = cx(m); let top = 2; { const d = cx(s.c).getImageData(0, 0, 24, 32).data; while (top < 9 && !d.slice(top * 96, top * 96 + 96).some((v, i) => i % 4 === 3 && v)) top++; }
    p.fillStyle = '#000'; for (let y = 0; y < 28; y++) { const r = Math.sqrt(Math.max(0, 11 * 11 - (y - 13.5) ** 2)); if (r) p.fillRect(Math.round(14 - r), y, Math.round(r) * 2, 1); } p.globalCompositeOperation = 'source-in'; p.drawImage(s.c, 0, top, 24, 24, 2, 4, 24, 24);
    q.clearRect(0, 0, 28, 28); q.drawImage(skDisc(28, skMix(hexRGB(t.deep), 0.16), skMat(t.skin), 2).canvas(), 0, 0); q.drawImage(m, 0, 0); },
  /* 퀘스트 글은 막대와 강화 그림 바로 아래에 온다 */
  under() { const b = $('bars'); if (b.offsetHeight) $('qnow').style.top = $('hud').offsetTop + b.offsetTop + b.offsetHeight + 7 + 'px'; const q = $('qnow'), s = $('stage'); if (s) s.style.setProperty('--tb', q.hidden ? '0px' : Math.round(q.getBoundingClientRect().bottom - s.getBoundingClientRect().top + 10) + 'px'); },   // 알림이 퀘스트 글을 가리지 않게
  buffKey: '', buffs() { const B = G && G.buff || {}, L = Object.keys(B).filter(k => SKILL[k]), key = L.map(k => k + Math.ceil(B[k].t) + (B[k].guard || '')).join(); if (key === ui.buffKey) return; ui.buffKey = key; $('buffs').replaceChildren(...L.map(k => { const q = el('span', B[k].t < 3 ? 'low' : ''); q.title = SKILL[k].name; q.append(copyCv(drawIcon(...SKILL[k].icon), 0, 0, 16, 16, 1, 'px'), el('small', '', B[k].guard ? B[k].guard : Math.ceil(B[k].t))); return q; })); ui.under(); },
  /* 쿨타임: 어두워졌다가 시계처럼 밝아진다 */
  cools() { if (ui.bars) ui.bars.forEach((b, i) => { const k = b.hidden ? null : ui.onBar[i], len = k ? skillCool(k) : 0, left = k ? coolLeft(k) : 0, p = left > 0 && len ? Math.min(100, Math.round((1 - left / len) * 100)) : 100; if (b.cd === p) return; const was = b.cd; b.cd = p; b.style.setProperty('--cd', p + '%'); b.classList.toggle('cool', p < 100); b.classList.toggle('ready', p === 100 && was < 100 && len >= 1); }); }, onBar: [],
  /* 공격 버튼 둘레의 기술 버튼. 보이는 칸 수에 맞춰 부채꼴로 펼친다 */
  bar() { const L = ui.onBar = skillBar(), n = L.reduce((a, k, i) => k ? i + 1 : a, 0), A = [[], [32], [8, 54], [-10, 32, 74], [-18, 24, 66, 108]][n]; ui.bars.forEach((b, i) => { const k = L[i]; b.hidden = !k; if (!k) return; const s = SKILL[k], a = A[i] * Math.PI / 180, z = n > 1 ? 27 : 29, r = n > 1 ? 90 : 84; b.style.width = b.style.height = z * 2 + 'px'; b.style.right = Math.round(62 + Math.cos(a) * r - z) + 'px'; b.style.setProperty('--b', Math.round(78 + Math.sin(a) * r - z) + 'px'); if (b.sk !== s.icon) { b.sk = s.icon; b.children[0].replaceChildren(copyCv(drawIcon(...s.icon), 0, 0, 16, 16, 2, 'px')); } b.children[1].textContent = s.mp; b.classList.toggle('low', G.mp < s.mp && !G.practice); b.setAttribute('aria-label', s.name + ''); }); },
  hud() { if (!G) return; ui.face(); ui.buffs(); const a = stat('maxhp'), b = stat('maxmp'); $('hpb').style.width = 100 * G.hp / a + '%'; $('mpb').style.width = 100 * G.mp / b + '%'; $('hpt').textContent = `${Math.ceil(G.hp)}/${a}`; const hd = SYS.hud; $('lvt').textContent = SYS.text.level + ' ' + G.lv; $('lvt').hidden = !hd.level; $('mpbar').hidden = !hd.mp; $('gold').hidden = !hd.gold; ui.roll(G.gold); $('gold').classList.toggle('long', G.gold > 99999); $('hextra').replaceChildren(...(hd.extra ? [].concat(hd.extra(g)).map(t => el('span', '', tr(t))) : [])); ui.bar(); $('bag').hidden = !ui.tabsOf(false).length; ui.scan(); QG.show(); },
  /* 골드가 굴러가며 바뀐다 */
  /* 100만부터는 123.4만, 1.2M처럼 줄여 쓴다. 가진 것보다 많아 보이지 않게 버림한다. hud.short: false면 그대로 쓴다 */
  coins(v) { if (!SYS.hud.short || v < 1e6) return String(v); const p = 10 ** (Math.floor(Math.log10(v)) - 3); try { return new Intl.NumberFormat(LANG, { notation: 'compact', maximumFractionDigits: 1, roundingMode: 'trunc' }).format(Math.floor(v / p) * p); } catch (e) { return String(v); } },
  goldN: null, goldT: 0, roll(v) { const e = $('gdt'), a = ui.goldN; $('gold').title = v.toLocaleString(); clearInterval(ui.goldT); ui.goldN = v; if (a === null || a === v || calm) { e.textContent = ui.coins(v); return; } let i = 0; ui.goldT = setInterval(() => { i++; e.textContent = ui.coins(i >= 12 ? v : Math.round(a + (v - a) * (1 - (1 - i / 12) ** 2))); if (i >= 12) clearInterval(ui.goldT); }, 30); },
  bossM: null, bossOf: () => ui.bossM, boss(m) { ui.bossM = m; $('boss').hidden = !m; if (m) { $('bossn').textContent = m.mon ? m.mon.name : m.name; ui.bossHp(m); } }, bossHp(m) { const v = Math.max(0, Math.round(100 * m.hp / m.max)); if (ui.bv !== v) { ui.bv = v; $('bossb').style.width = v + '%'; } },
  lab: '', tick(dt, t) { ui.tickDlg(dt); const dk = ev.fade > 0.95 || !!ev.cross; if (dk !== ui.dark) { ui.dark = dk; $('play').classList.toggle('dark', dk); } const l = dlg.on || ui.gotRes ? SYS.text.next : t ? (t.a ? SYS.text.talk : tr(t.label)) : RULE.attack(G).label ? tr(RULE.attack(G).label) : SYS.text.attack; if (l !== ui.lab) { ui.lab = l; $('actL').textContent = l; $('act').classList.toggle('talk', l !== SYS.text.attack); } if (!$('setp').hidden) ui.time(); }, fps(v) { if (!$('fps').hidden) $('fps').textContent = Math.round(v) + ' fps'; },
  /* 상점 */
  /* shop(['potion', { id: 'sword', price: 60 }], { who: 'yeoul', name, line }) */
  shop(list, o = {}) {
    const goods = list.map(x => typeof x === 'string' ? { id: x } : x), priceOf = {}; for (const x of goods) { if (!ITEM[x.id]) throw new Error(tr('Unknown item: ') + x.id); priceOf[x.id] = x.price > 0 ? x.price : ITEM[x.id].price; }
    let npc = null, nd = 80; for (const a of actors) if (a.kind === 1 && a.def && a.def.sprite && !a.hidden) { if (o.who === a.id) { npc = a; break; } const d = Math.hypot(a.x - hero.x, a.y - hero.y); if (!o.who && d < nd) { nd = d; npc = a; } }
    let sell = false, kind = 'all', sel = null, n = 1, wait = false; const $q = id => $('shop' + id), on = id => Object.values(G.equip).includes(id), have = id => G.items[id] || 0, cost = id => sell ? RULE.sellPrice(id) : priceOf[id], most = id => sell ? Math.min(99, have(id) - (on(id) ? 1 : 0)) : Math.min(99, Math.floor(G.gold / priceOf[id]));
    const trade = async (id, k, selling) => { if (NET.mode === 'server') await NET.req({ t: selling ? 'sell' : 'buy', id, n: k }); else if (!(selling ? RULE.sell(G, id, k) : RULE.buy(G, id, k, priceOf[id]))) throw new Error(selling ? tr('You can\'t sell that') : tr('Not enough gold')); ui.hud(); };
    return new Promise(res => {
      const close = () => { $('shopp').hidden = true; paused = false; last = performance.now(); sfx('cancel'); res(); }; ui.shopClose = close; paused = true; sfx('page'); $q('x').onclick = close;
      if (SYS.screens.shop) { $('shopp').classList.add('own'); $q('l').replaceChildren(); $('shopp').hidden = false; try { SYS.screens.shop($q('l'), g, { list: goods.map(x => ({ id: x.id, price: priceOf[x.id] })), buy: (id, k = 1) => trade(id, k, false), sell: (id, k = 1) => trade(id, k, true), sellPrice: RULE.sellPrice, close }); } catch (e) { report(e); } return; }
      $('shopp').classList.remove('own'); const face = $q('f'); face.hidden = !npc; if (npc) { const c = face.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, 24, 24); c.drawImage(npc.sheet.c, 0, 5, 24, 24, 0, 0, 24, 24); } $q('n').textContent = tr(o.name) || (npc ? npc.name : tr('Shop'));
      const say = s => { $q('s').textContent = s; }; say(tr(o.line) || tr('Take your time.'));
      /* 지금 낀 장비와 비교 */
      const diff = id => { const it = itemOf(id); if (!it.slot || !SYS.slots[it.slot]) return []; const cur = itemOf(G.equip[it.slot]) || {}; return statKeys().map(k => [k, cur[k] || 0, it[k] || 0]).filter(x => x[1] || x[2]); };
      const mark = id => { const s = el('small', 'diff'); if (ui.cant(id)) { s.append(el('span', 'dn', ui.cant(id))); return s; } if (on(id)) { s.append(el('span', '', tr('Equipped'))); return s; } for (const [k, a, b] of diff(id)) if (a !== b) s.append(el('span', b > a ? 'up' : 'dn', `${SYS.stats[k].name} ${a} → ${b}${SYS.stats[k].unit || ''}`)); return s; };
      const coin = v => { const s = el('i', 'coin'); s.append(icoEl('coin', 1), el('span', '', v.toLocaleString(LANG))); return s; };
      const ids = () => (sell ? Object.keys(G.items).filter(i => have(i) && ITEM[i] && RULE.sellPrice(i)) : goods.map(x => x.id));
      const gold = () => { $q('g').textContent = G.gold.toLocaleString(LANG); };
      const bar = () => { const B = $q('b'); B.replaceChildren(); if (!sel) { B.append(el('p', 'empty', sell ? tr('Nothing to sell') : tr('Pick something'))); return; } const it = ITEM[sel], m = most(sel), c = cost(sel); n = Math.max(1, Math.min(n, m || 1));
        if (SYS.shop.view === 'grid') { const top = el('div', 'stop'), s = mark(sel); if (it.desc) s.append(document.createTextNode(it.desc)); top.append(el('b', '', it.name), s); B.append(top); } // 칸 모양은 목록에 글자가 없어서 여기에만 적는다
        const row = el('div', 'sbuy'), st = el('div', 'step'), num = el('output', '', n), go = el('button', 'do'), mk1 = (s, lab, f) => { const b = el('button', '', s); b.setAttribute('aria-label', lab); let tm = 0; const stop = () => { clearTimeout(tm); tm = 0; }; b.onpointerdown = e => { e.preventDefault(); f(); let w = 380; const rep = () => { f(); w = Math.max(45, w * 0.72); tm = setTimeout(rep, w); }; tm = setTimeout(rep, w); }; b.onpointerup = b.onpointerleave = b.onpointercancel = stop; b.onclick = e => { if (e.detail === 0) f(); }; return b; };
        const set = v => { const w = Math.max(1, Math.min(v, most(sel) || 1)); if (w !== n) sfx('select'); n = w; num.textContent = n; go.replaceChildren(document.createTextNode(sell ? tr('Sell') : tr('Buy')), coin(c * n)); }; st.append(mk1('−', tr('One less'), () => set(n - 1)), num, mk1('+', tr('One more'), () => set(n + 1))); if (!it.slot || sell) st.append(mk1(tr('Max'), tr('As many as possible'), () => set(99))); set(n);
        const why = m > 0 ? '' : sell ? tr('It\'s equipped, so you can\'t sell it') : tr`You need ${(c - G.gold).toLocaleString(LANG)} more gold`; go.disabled = !m || wait; go.onclick = async () => { if (wait || !m) return; const id = sel, k = n; wait = true; go.disabled = true; try { await trade(id, k, sell); sfx('coin'); say(sell ? tr`I'll take ${k} × ${ITEM[id].name} for ${(c * k).toLocaleString(LANG)} gold.` : tr`Here you go: ${k} × ${ITEM[id].name}!`); n = 1; } catch (e) { sfx('cancel'); say(e.message); } wait = false; if (!$('shopp').hidden) { draw(true); $q('gp').classList.remove('bump'); void $q('gp').offsetWidth; $q('gp').classList.add('bump'); } };
        if (m > 0) row.append(st); else row.append(el('p', 'why', why)); if (!sell && it.slot && SYS.slots[it.slot] && have(sel) && !on(sel)) { const w = el('button', 'wear', tr('Wear')); w.onclick = async () => { const id = sel; if (await ui.wear(id)) { say(tr('That suits you!')); draw(true); } }; row.append(w); } row.append(go); B.append(row); };
      const draw = keep => { gold(); for (const b of $q('t').children) b.setAttribute('aria-pressed', (b.dataset.v === 's') === sell); let L = ids(); const ks = Object.keys(KIND).filter(k => k !== 'all' && L.some(i => (ITEM[i].kind || 'etc') === k)); if (kind !== 'all' && !ks.includes(kind)) kind = 'all'; $q('k').hidden = ks.length < 2; $q('k').replaceChildren(...['all', ...ks].map(k => { const b = el('button', '', tr(KIND[k])); b.setAttribute('aria-pressed', k === kind); b.onclick = () => { sfx('select'); kind = k; sel = null; draw(); }; return b; })); if (kind !== 'all') L = L.filter(i => (ITEM[i].kind || 'etc') === kind); if (!L.includes(sel)) { sel = L[0] || null; n = 1; }
        const box = $q('l'), y = box.scrollTop, grid = SYS.shop.view === 'grid', out = grid ? el('div', 'grid') : box, pick = (b, id) => { b.setAttribute('aria-pressed', id === sel); b.onclick = () => { sfx('select'); if (sel !== id) n = 1; sel = id; for (const x of out.children) if (x.dataset.id) x.setAttribute('aria-pressed', x.dataset.id === id); bar(); }; b.dataset.id = id; }; box.replaceChildren(); if (grid) box.append(out);
        for (const id of L) { const it = itemOf(id), poor = !sell && G.gold < priceOf[id]; if (grid) { const b = el('button', 'cell sc' + (poor ? ' poor' : '')); b.setAttribute('aria-label', it.name); b.append(icoEl(id, 2), coin(cost(id))); if (have(id)) b.append(el('small', '', have(id))); if (on(id)) b.append(el('em', '', 'E')); pick(b, id); out.append(b); continue; } const b = el('button', 'irow srow1' + (poor ? ' poor' : '')), m = el('span', 'grow'), t1 = el('b', '', it.name); if (have(id)) t1.append(el('u', '', sell ? `×${have(id)}` : tr`${have(id)} owned`)); const mk = mark(id); if (it.desc) mk.append(document.createTextNode(it.desc)); m.append(t1, mk); b.append(icoEl(id), m, coin(cost(id))); pick(b, id); out.append(b); } if (keep) box.scrollTop = y; else box.scrollTop = 0; bar(); };
      for (const b of $q('t').children) b.onclick = () => { sell = b.dataset.v === 's'; kind = 'all'; sel = null; sfx('page'); draw(); say(sell ? tr('What are you selling?') : tr(o.line) || tr('Take your time.')); }; $('shopp').hidden = false; draw();
    });
  }, shopClose: null,
  /* 대장간. { make: [{ id, need: { ingot: 2 }, gold, count }], upgrade: { max, need: [단계마다], gold: [단계마다], only: ['weapon'] } | null, who, name, line } */
  forge(o = {}) {
    const make = o.make || [], up = o.upgrade || null; for (const r of make) for (const i of [r.id, ...Object.keys(r.need || {})]) if (!ITEM[i]) throw new Error(tr('Unknown item: ') + i);
    let npc = null, nd = 80; for (const a of actors) if (a.kind === 1 && a.def && a.def.sprite && !a.hidden) { if (o.who === a.id) { npc = a; break; } const d = Math.hypot(a.x - hero.x, a.y - hero.y); if (!o.who && d < nd) { nd = d; npc = a; } }
    return new Promise(res => {
      const $q = id => $('shop' + id), face = $q('f'); let tab = make.length ? 'make' : 'up', wait = false; const close = () => { $('shopp').hidden = true; $('shopp').classList.remove('own'); paused = false; last = performance.now(); sfx('cancel'); res(); }; ui.shopClose = close; $q('x').onclick = close; paused = true; sfx('page'); $('shopp').classList.add('own');
      face.hidden = !npc; if (npc) { const c = face.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, 24, 24); c.drawImage(npc.sheet.c, 0, 5, 24, 24, 0, 0, 24, 24); } $q('n').textContent = tr(o.name) || (npc ? npc.name : tr('Smithy')); const say = s => { $q('s').textContent = s; }; say(tr(o.line) || tr('What shall I make?'));
      const pay = (need, gold) => { const d = el('div', 'cost'); for (const i in need || {}) { const h = G.items[i] || 0, c = el('span', h >= need[i] ? '' : 'dn'); c.append(icoEl(i, 1), el('small', '', `${tr(ITEM[i].name)} ${h}/${need[i]}`)); d.append(c); } if (gold) { const c = el('span', G.gold >= gold ? '' : 'dn'); c.append(icoEl('coin', 1), el('small', '', gold.toLocaleString(LANG))); d.append(c); } return d; }, can = (need, gold) => G.gold >= (gold || 0) && Object.entries(need || {}).every(([i, n]) => (G.items[i] || 0) >= n);
      const row = (id, sub, need, gold, word, act) => { const r = el('div', 'irow'), m = el('span', 'grow'), b = el('button', 'do', word); r.append(icoEl(id)); m.append(...sub, pay(need, gold)); b.disabled = !can(need, gold); b.onclick = async () => { if (wait) return; wait = true; b.disabled = true; try { await act(); sfx('hit'); setTimeout(() => sfx('hit'), 160); setTimeout(() => sfx('item'), 340); } catch (e) { sfx('cancel'); say(tr(e.message)); } wait = false; ui.hud(); draw(true); }; r.append(m, b); return r; };
      const draw = keep => { const L = $q('l'), y = L.scrollTop; L.replaceChildren(); $q('g').textContent = G.gold.toLocaleString(LANG); if (make.length && up) { const f = el('div', 'hs filt'); for (const [k, n] of [['make', tr('Make')], ['up', tr('Strengthen')]]) { const b = el('button', '', n); b.setAttribute('aria-pressed', tab === k); b.onclick = () => { tab = k; sfx('select'); draw(); }; f.append(b); } L.append(f); }
        if (tab === 'make') for (const r of make) { const it = ITEM[r.id]; L.append(row(r.id, [el('b', '', tr(it.name) + (r.count > 1 ? ' ×' + r.count : '')), el('small', '', bonusText(it) || tr(it.desc))], r.need, r.gold, tr('Make'), async () => { if (NET.mode === 'server') await NET.req({ t: 'make', id: r.id }); else if (!RULE.make(G, r)) throw new Error('You don\'t have what it takes'); say(tr`There, ${ITEM[r.id].name}. Still warm!`); if (o.onMake) o.onMake(g, r.id); })); }
        else { const ids = Object.keys(G.items).filter(i => ITEM[i] && ITEM[i].slot && (RULE.plusCost(G, i, up) || G.plus && G.plus[i])); if (!ids.length) L.append(el('p', 'empty', tr('You have nothing to strengthen'))); for (const id of ids) { const c = RULE.plusCost(G, id, up), it = itemOf(id); if (!c) { const r = el('div', 'irow'), m = el('span', 'grow'); m.append(el('b', '', it.name), el('small', '', bonusText(it))); r.append(icoEl(id), m, el('i', '', tr('At its best'))); L.append(r); continue; } const nx = itemOf(id, c.to), d = el('small', 'diff'); for (const k of statKeys()) if (nx[k] !== it[k]) d.append(el('span', 'up', `${SYS.stats[k].name} ${it[k] || 0} → ${nx[k]}`)); L.append(row(id, [el('b', '', `${it.name} → +${c.to}`), d], c.need, c.gold, tr('Strengthen'), async () => { if (NET.mode === 'server') await NET.req({ t: 'plus', id }); else if (!RULE.upgrade(G, id, up)) throw new Error('You don\'t have what it takes'); say(tr`${ITEM[id].name} is now +${c.to}!`); if (o.onUpgrade) o.onUpgrade(g, id, c.to); })); } }
        L.scrollTop = keep ? y : 0; }; $('shopp').hidden = false; draw();
    });
  },
  /* 직업에 안 맞는 장비 */
  cant(id) { const it = ITEM[id]; return it && it.slot && G.equip[it.slot] !== id && !RULE.canWear(G, it) ? tr`${(RULE.job(G) || {}).name} can't use this` : ''; },
  async wear(id) { const no = ui.cant(id); if (no) { sfx('cancel'); ui.toast(no); return false; } if (NET.mode === 'server') try { await NET.req({ t: 'equip', id }); } catch (e) { ui.toast(e.message); return false; } else RULE.equip(G, id); squash(hero, -0.3); sfx('ok'); ui.hud(); return true; },
  /* 가방 메뉴: SYS.menu 순서대로 탭을 만들고, SYS.screens에 같은 이름이 있으면 그 화면을 대신 그린다 */
  /* 탭은 두 묶음이다. 가방 버튼: 놀면서 여는 것(가방, 상태, 기술, 퀘스트, 새로 더한 탭). ≡ 버튼: 저장, 함께하기, 설정, 처음부터 다시 */
  isSys: t => t.group ? t.group === 'system' : ['save', 'net', 'settings'].includes(t.id),
  has: id => ui.tabsOf(false).some(t => t.id === id),
  menu(tab) { if (tab && ui.tabsOf(true).some(t => t.id === tab)) return ui.system(tab); if (ev.busy || !playing || !ui.tabsOf(false).length) return; $('setp').hidden = true; paused = true; if ($('bagp').hidden) sfx('page'); ui.mt = tab || ui.mt; if (!ui.has(ui.mt)) ui.mt = ui.tabsOf(false)[0].id; ui.seen(ui.mt); ui.drawTabs($('bagt'), t => { sfx('page'); ui.sel = null; ui.menu(t); }); ui.drawMenu($('bagl'), ui.mt); $('bagp').hidden = false; ui.toTab($('bagt')); },
  toTab(t) { const c = t.querySelector('[aria-pressed=true]'), d = c ? c.getBoundingClientRect().right - t.getBoundingClientRect().right : 0; if (d > 0) t.scrollLeft += d; },
  /* 대화나 전투 연출 중에는 설정만 열린다. 그때는 게임을 멈추지 않는다 */
  system(tab) { const busy = ev.busy || !playing, L = ui.tabsOf(true).filter(t => !busy || t.id === 'settings'); if (!L.length) return; if ($('setp').hidden) { sfx('page'); ui.sysP = !busy && !$('bagp').hidden; } $('bagp').hidden = true; if (!busy && !ui.dev) { ui.sysP = true; paused = true; } ui.st = tab || ui.st; const id = ui.drawTabs($('sett'), t => { sfx('page'); ui.system(t); }, L, ui.st); ui.st = id; $('sett').hidden = L.length < 2; $('setn').hidden = L.length > 1; $('setn').textContent = L[0].name; $('setl').hidden = id !== 'settings'; $('setd').hidden = id === 'settings'; if (id === 'settings') { $('setd').replaceChildren(); ui.settings(); } else ui.drawMenu($('setd'), id); const o = $('over'); o.hidden = busy || testMode || NET.mode === 'server' || NET.mode === 'peer'; o.textContent = tr('Start over'); ui.sure = false; $('setp').hidden = false; ui.toTab($('sett')); }, st: 'save', sysP: false, sure: false,
  over() { if (!ui.sure) { ui.sure = true; $('over').textContent = tr('Tap again to start over'); return; } ui.closeMenu(); startGame(S0); },
  /* 새 소식 점: 처음 얻은 아이템, 새 퀘스트, 새 기술. 그 탭을 열면 지워진다 */
  news: {}, known: null, scan() { const now = { bag: Object.keys(G.items).filter(i => G.items[i] > 0 && ITEM[i]), quest: Object.keys(G.quests), skill: G.skills }, K = ui.known; if (!K || K.G !== G) { ui.known = { G, bag: new Set(now.bag), quest: new Set(now.quest), skill: new Set(now.skill) }; ui.news = {}; } else for (const k in now) for (const i of now[k]) if (!K[k].has(i)) { K[k].add(i); ui.news[k === 'skill' && !ui.has('skill') ? 'stat' : k] = 1; } ui.dot(); },
  seen(id) { delete ui.news[id]; ui.dot(); }, dot() { const on = Object.keys(ui.news).some(ui.has); $('bag').classList.toggle('new', on); $('bag').setAttribute('aria-label', SYS.text.bag + (on ? ', ' + tr('New') : '')); },
  /* tabsOf(true)는 ≡ 메뉴의 탭, tabsOf(false)는 가방 쪽 탭, tabsOf()는 설정만 뺀 전부 */
  tabsOf: sys => [...SYS.menu, ...(sys && !SYS.menu.some(t => t === 'settings' || t.id === 'settings') ? ['settings'] : [])].filter(t => t !== 'skill' || !G || G.skills.length).filter(t => t !== 'save' || SAVE.mode() !== 'none').filter(t => t !== 'net' || NET.on || Object.keys(multiOf()).length).map(t => typeof t === 'string' ? { id: t, name: SYS.text[t] || t } : { ...t, name: tr(t.name) }).filter(t => sys === undefined ? t.id !== 'settings' : ui.isSys(t) === sys), mt: 'bag', sel: null, bf: 'all',
  drawTabs(box, on, L = ui.preview ? ui.tabsOf() : ui.tabsOf(false), cur = ui.mt) { if (!L.some(t => t.id === cur)) { cur = L[0].id; if (box !== $('sett')) ui.mt = cur; } box.replaceChildren(...L.map(t => { const b = el('button', ui.news[t.id] && !ui.preview ? 'new' : '', t.name); b.setAttribute('aria-pressed', t.id === cur); b.onclick = () => on(t.id); return b; })); return cur; },
  drawMenu(box, id) { box.replaceChildren(); const t = SYS.menu.find(t => t.id === id), f = SYS.screens[id] || t && t.draw || ui['m_' + id]; try { if (f) f(box, g); else box.append(el('p', 'empty', tr('This screen is empty'))); } catch (e) { report(e); } }, redraw() { if (ui.preview) ui.preview(); else if (!$('setp').hidden) ui.system(); else ui.menu(); },
  async act(id) { const it = ITEM[id]; if (it.kind === 'use') await useItem(id); else if (it.slot && !await ui.wear(id)) return; ui.hud(); ui.redraw(); },
  verb(it) { return it.kind === 'use' ? tr('Use') : it.slot && SYS.slots[it.slot] ? (G.equip[it.slot] === it.id ? tr('Take off') : tr('Equip')) : ''; },
  row(id, right, on) { const it = itemOf(id), b = el('button', 'irow'), m = el('span', 'grow'); b.append(icoEl(id)); m.append(el('b', '', it.name + (G.items[id] > 1 ? ' ×' + G.items[id] : '')), el('small', '', bonusText(it) || it.desc)); b.append(m, el('i', '', right)); b.onclick = on; return b; },
  m_bag(L) { let ids = Object.keys(G.items).filter(i => G.items[i] > 0 && itemOf(i)); if (SYS.bag.filter) { const f = el('div', 'hs filt'); for (const k in KIND) { const b = el('button', '', tr(KIND[k])); b.setAttribute('aria-pressed', ui.bf === k); b.onclick = () => { ui.bf = k; ui.sel = null; ui.redraw(); }; f.append(b); } L.append(f); if (ui.bf !== 'all') ids = ids.filter(i => (itemOf(i).kind || 'etc') === ui.bf); } if (!ids.length) return L.append(el('p', 'empty', tr('Nothing here'))); if (SYS.bag.view === 'list') return ids.forEach(id => L.append(ui.row(id, ui.verb(itemOf(id)), () => ui.act(id)))); if (!ids.includes(ui.sel)) ui.sel = ids[0]; const gr = el('div', 'grid'); for (const id of ids) { const b = el('button', 'cell'); b.append(icoEl(id, 2.5)); if (G.items[id] > 1) b.append(el('small', '', G.items[id])); if (Object.values(G.equip).includes(id)) b.append(el('em', '', 'E')); b.setAttribute('aria-pressed', ui.sel === id); b.setAttribute('aria-label', itemOf(id).name); b.onclick = () => { sfx('select'); ui.sel = id; ui.redraw(); }; gr.append(b); } while (gr.children.length < 20 || gr.children.length % 5) gr.append(el('span', 'cell off')); const it = itemOf(ui.sel), d = el('div', 'detail'), m = el('span', 'grow'), v = ui.verb(it); m.append(el('b', '', it.name), el('small', '', it.desc), el('small', 'bonus', bonusText(it))); if (ui.cant(ui.sel)) m.append(el('small', 'cant', ui.cant(ui.sel))); d.append(icoEl(ui.sel, 3), m); if (v) { const b = el('button', 'do', v); b.disabled = !!ui.cant(ui.sel); b.onclick = () => ui.act(ui.sel); d.append(b); } L.append(d, gr); },
  statRows(box) { for (const [n, v] of [[SYS.text.hp, `${Math.ceil(G.hp)} / ${stat('maxhp')}`], [SYS.text.mp, `${Math.floor(G.mp)} / ${stat('maxmp')}`], ...(SYS.hud.gold ? [[SYS.text.gold, G.gold.toLocaleString()]] : []), ...statKeys().filter(k => !SYS.stats[k].hide).map(k => [SYS.stats[k].name, Math.floor(stat(k)) + (SYS.stats[k].unit || ''), stat(k) - (G[k] || 0)])].map(x => x)) { const r = el('p', 'kv'); r.append(el('span', '', n), el('b', '', v)); box.append(r); } for (const r of box.querySelectorAll('.kv')) { const k = statKeys().find(k => SYS.stats[k].name === r.firstChild.textContent && !SYS.stats[k].hide), d = k ? stat(k) - (G[k] || 0) : 0; if (d) r.append(el('u', '', (d > 0 ? '+' : '') + d)); } },
  m_stat(L) { const head = el('div', 'who'); head.append(el('b', 'big', G.name), el('span', '', `${RULE.job(G) ? RULE.job(G).name + ' · ' : ''}${SYS.text.level} ${G.lv}`), el('small', '', tr`${need(G.lv) - G.exp} to next level`)); L.append(head); const body = copyCv(charSheet(G.sprite).c, 0, 0, 24, 32, 4, 'px'), slotB = k => { const id = G.equip[k], b = el('button', 'slot'); b.append(id && itemOf(id) ? icoEl(id, 2.25) : el('span', 'noico'), el('small', '', SYS.slots[k] + (id && G.plus && G.plus[id] ? ' +' + G.plus[id] : ''))); b.setAttribute('aria-pressed', ui.pick === k); b.onclick = () => { sfx('select'); ui.pick = ui.pick === k ? null : k; ui.redraw(); }; return b; }, ks = Object.keys(SYS.slots);
    if (SYS.equip.view === 'doll') { const d = el('div', 'doll'), a = el('div', 'col'), c = el('div', 'col'); ks.forEach((k, i) => (i % 2 ? c : a).append(slotB(k))); d.append(a, body, c); L.append(d); } else { const d = el('div', 'stats'); d.append(body); const q = el('div', 'grid4'); ks.forEach(k => q.append(slotB(k))); d.append(q); L.append(d); }
    if (ui.pick && SYS.slots[ui.pick]) { const ids = Object.keys(G.items).filter(i => itemOf(i) && itemOf(i).slot === ui.pick && !ui.cant(i)), p = el('div', 'pick'); p.append(el('h3', '', SYS.slots[ui.pick] + tr(' options'))); if (!ids.length) p.append(el('p', 'empty', tr('You don\'t own any'))); const cur = itemOf(G.equip[ui.pick]) || {}; for (const id of ids) { const r = ui.row(id, G.equip[ui.pick] === id ? tr('Take off') : tr('Equip'), () => ui.act(id)); if (cur.id !== id) { const df = statKeys().map(k => [k, (itemOf(id)[k] || 0) - (cur[k] || 0)]).filter(x => x[1]); const s2 = el('small', 'diff'); df.forEach(([k, v]) => s2.append(el('span', v > 0 ? 'up' : 'dn', `${SYS.stats[k].name} ${v > 0 ? '▲' : '▼'}${Math.abs(v)} `))); r.children[1].append(s2); } p.append(r); } L.append(p); }
    const st = el('div', 'kvs'); ui.statRows(st); L.append(st); if (G.skills.length && !SYS.menu.includes('skill')) { L.append(el('h3', '', tr('Skills'))); ui.skillRows(L); } }, pick: null,
  m_skill(L) { if (!G.skills.length) return L.append(el('p', 'empty', tr('Nothing here'))); ui.skillRows(L); },
  /* 칸을 고르고 기술을 누르면 들어간다 */
  slot: -1, skillRows(L) { const on = skillBar(), many = on.length > 1; if (!(ui.slot in on)) ui.slot = Math.max(0, on.indexOf(null)); L.append(el('p', 'note', many ? tr('Pick a slot, then tap a skill to put it in. Tap it again to take it out.') : tr('Tap a skill to put it on the button.')));
    if (many) { const R = el('div', 'skbar'); on.forEach((k, i) => { const b = el('button', 'slot'); b.setAttribute('aria-pressed', ui.slot === i); b.setAttribute('aria-label', tr`Slot ${i + 1}` + (k ? ': ' + SKILL[k].name : '')); b.append(k ? copyCv(drawIcon(...SKILL[k].icon), 0, 0, 16, 16, 2, 'px') : el('span', 'noico'), el('small', '', i + 1)); b.onclick = () => { ui.slot = i; sfx('select'); ui.redraw(); }; R.append(b); }); L.append(R); }
    const ks = G.skills.filter(k => SKILL[k]), kinds = Object.keys(SKILL_KIND).filter(t => ks.some(k => SKILL[k].kind === t)); let hd = null; if (kinds.length > 1) ks.sort((a, b) => kinds.indexOf(SKILL[a].kind) - kinds.indexOf(SKILL[b].kind));
    for (const k of ks) { if (kinds.length > 1 && hd !== SKILL[k].kind) { hd = SKILL[k].kind; L.append(el('h3', 'skh', tr(SKILL_KIND[hd] || hd))); } const s = SKILL[k], j = on.indexOf(k), b = el('button', 'irow'), m = el('span', 'grow'), c = el('span', 'skic'); c.append(copyCv(drawIcon(...s.icon), 0, 0, 16, 16, 2, 'px')); if (many && j >= 0) c.append(el('em', '', j + 1)); m.append(el('b', '', s.name), el('small', '', s.desc)); b.append(c, m, el('i', '', !many && j === 0 ? tr('Selected') : SYS.text.mp + ' ' + s.mp + (skillCool(k) >= 1 ? ' · ' + tr`${skillCool(k)}s` : ''))); b.onclick = () => { const was = on.indexOf(null) >= 0 && j < 0; setSlot(ui.slot, k); sfx('ok'); if (was) { const e = skillBar().indexOf(null); if (e >= 0) ui.slot = e; } ui.redraw(); }; L.append(b); }
    /* 이 직업이 앞으로 배울 것 */
    const J = RULE.job(G); if (J && J.learn && !G.practice) { const nx = Object.keys(J.learn).map(Number).filter(l => l > G.lv).sort((a, b) => a - b).flatMap(l => [].concat(J.learn[l]).filter(k => SKILL[k] && !G.skills.includes(k)).map(k => [l, k])); if (nx.length) L.append(el('h3', 'skh', tr('Learned later'))); for (const [l, k] of nx) { const r = el('div', 'irow later'), m = el('span', 'grow'); m.append(el('b', '', SKILL[k].name), el('small', '', SKILL[k].desc)); r.append(copyCv(drawIcon(...SKILL[k].icon), 0, 0, 16, 16, 2, 'px'), m, el('i', '', SYS.text.level + ' ' + l)); L.append(r); } } },
  /* 직업 고르기. 고른 이름으로 끝난다. system.screens.job = (box, g, { list, pick, close })로 통째로 바꿀 수 있다 */
  jobs(ids, o = {}) { return new Promise(res => { const P = $('jobp'), L = $('jobl'); let sel = ids.includes(G.job) ? G.job : ids[0], tm = 0; if (!sel) return res(null); const end = v => { clearInterval(tm); P.hidden = true; ui.jobEnd = null; $('pad').classList.remove('off'); if (v) sfx('ok'); res(v); }; ui.jobEnd = end; $('pad').classList.add('off'); $('jobn').textContent = tr(o.title) || tr('Choose your class'); $('jobx').hidden = !o.cancel; $('jobx').onclick = () => { sfx('cancel'); end(null); };
    if (SYS.screens.job) { $('jobgo').hidden = true; L.replaceChildren(); P.hidden = false; try { SYS.screens.job(L, g, { list: ids.map(id => ({ id, ...JOB[id] })), pick: end, close: () => end(null) }); } catch (e) { report(e); end(ids[0]); } return; }
    /* 막대는 여기 나온 직업끼리 견준 값. 6레벨의 맨몸 */
    const ks = statKeys().filter(k => ['maxhp', 'maxmp', 'atk', 'mat', 'def', 'spd'].includes(k) || !SYS.stats[k].hide && k !== 'crit'), val = (id, k) => RULE.natural({ job: id, lv: 6 }, k), top = {}; for (const k of ks) top[k] = Math.max(1, ...ids.map(id => val(id, k)));
    const look = id => o.sprite === false ? G.sprite : typeof o.sprite === 'string' ? o.sprite : JOB[id].sprite || G.sprite, cvs = []; clearInterval(tm); let n = 0; tm = setInterval(() => { n++; for (const [id, c] of cvs) { const q = c.getContext('2d'); q.clearRect(0, 0, 24, 32); q.drawImage(charSheet(look(id)).c, (sel === id ? 2 + n % 4 : n >> 2 & 1) * 24, 0, 24, 32, 0, 0, 24, 32); } }, 140);
    const draw = () => { cvs.length = 0; L.replaceChildren(); const R = el('div', 'jobs'); for (const id of ids) { const b = el('button', 'job'), c = el('canvas', 'px'); c.width = 24; c.height = 32; c.getContext('2d').drawImage(charSheet(look(id)).c, 0, 0, 24, 32, 0, 0, 24, 32); cvs.push([id, c]); b.setAttribute('aria-pressed', sel === id); b.append(c, el('b', '', JOB[id].name)); b.onclick = () => { sel = id; sfx('select'); draw(); }; R.append(b); } L.append(R); const J = JOB[sel], D = el('div', 'jobd'); D.append(el('p', '', J.desc)); const B = el('div', 'jbars'); for (const k of ks) { const r = el('p', ''), u = el('i', ''), w = el('u', ''); w.style.width = Math.round(val(sel, k) / top[k] * 100) + '%'; u.append(w); r.append(el('span', '', SYS.stats[k].name), u); B.append(r); } D.append(B);
      const S = el('div', 'jsk'); for (const l of Object.keys(J.learn || {}).map(Number).sort((a, b) => a - b)) for (const k of [].concat(J.learn[l])) if (SKILL[k]) { const s = el('span', ''); s.append(copyCv(drawIcon(...SKILL[k].icon), 0, 0, 16, 16, 2, 'px'), el('small', '', SKILL[k].name), el('small', 'lv', SYS.text.level + ' ' + l)); S.append(s); } D.append(S); L.append(D); $('jobgo').textContent = o.ok ? tr(o.ok) : tr`Become a ${J.name}`; }; $('jobgo').hidden = false; $('jobgo').onclick = () => end(sel); draw(); P.hidden = false; }); }, jobEnd: null,
  m_quest(L) {
    const ks = Object.keys(G.quests).filter(k => S0.quests && S0.quests[k]).reverse(), now = questNow(), live = ks.filter(questOn); if (!ks.length) L.append(el('p', 'empty', tr('No quests yet')));
    const split = questSplit() && live.length > 0, main = live.filter(k => !questSide(k)), side = live.filter(questSide), done = ks.filter(k => !questOn(k)), head = { [main[0]]: tr('Main'), [side[0]]: tr('Side'), [done[0]]: tr('Finished') };
    for (const k of split ? [...main, ...side, ...done] : [...live, ...done]) { if (split && head[k]) L.append(el('h3', 'qg' + (k === side[0] ? ' side' : ''), head[k])); const D = S0.quests[k], q = G.quests[k], on = k === now, r = el(q.done || live.length < 2 ? 'div' : 'button', 'quest' + (q.done ? ' done' : on ? ' on' : '')), h = el('b', 'qh', tr(D.name) + (q.done ? tr(' (done)') : '')); r.append(h); if (q.done) { L.append(r); continue; }
      if (live.length > 1) { h.append(el('i', 'qf', on ? tr('Following') : tr('Follow'))); r.setAttribute('aria-pressed', on); r.onclick = () => { G.track = k; QG.idle = 0; sfx('select'); SAVE.want = true; QG.show(); ui.menu('quest'); }; }
      trAll(D.steps).forEach((s, i) => { if (i < q.step) r.append(el('small', i + 1 < q.step ? 'ok' : 'now', s)); });
      const C = SYS.quest.count ? questCounts(D) : []; if (C.length) { const w = el('div', 'qc'); for (const c of C) { const s = el('span', c.have >= c.n ? 'full' : ''); if (!c.kill && ITEM[c.id]) s.append(icoEl(c.id, 1)); s.append(`${c.kill ? MON[c.id] ? MON[c.id].name : c.id : ITEM[c.id] ? ITEM[c.id].name : c.id} ${c.have}/${c.n}`); w.append(s); } r.append(w); }
      const R = D.reward; if (R && SYS.quest.rewards && !D.secret) { const w = el('div', 'qc qr'), put = (ic, t) => { const s = el('span'); if (ic) s.append(ic); s.append(t); w.append(s); }; w.append(el('em', '', tr('Reward'))); if (R.gold) put(icoEl('coin', 1), String(R.gold)); if (R.exp) put(null, tr`EXP ${R.exp}`); for (const i in R.items || {}) if (ITEM[i]) put(icoEl(i, 1), ITEM[i].name + (R.items[i] > 1 ? ' ×' + R.items[i] : '')); if (R.skill && SKILL[R.skill]) put(copyCv(drawIcon(...SKILL[R.skill].icon), 0, 0, 16, 16, 1, 'px'), SKILL[R.skill].name); if (w.children.length > 1) r.append(w); } L.append(r); } },
  m_save(L) {
    const note = s => L.append(el('p', 'empty', s)), a = SAVE.allowed(), box = el('div'); if (NET.mode === 'server') return note(tr('The server saves for you')); if (NET.mode === 'peer') { note(tr('Your game is saved all the time while you play together. You can load older saves after you go back to playing alone.')); return note(ui.liveText()); } if (SAVE.live()) { note(tr('Your game is saved all the time. There\'s no need to save.')); note(ui.liveText()); } else if (a !== true) note(a); L.append(box); box.append(el('p', 'empty', tr('Looking for saves…')));
    SAVE.list().then(list => { box.replaceChildren(); for (const { slot, d } of list) { if (slot === 'live' && (!d || SAVE.live())) continue; const r = el('div', 'srow'), m = el('span', 'grow'); m.append(el('b', '', SAVE.label(slot)), el('small', '', d ? ui.saveText(d) : tr('Empty'))); r.append(m); const mk1 = (s, f, c) => { const b = el('button', c || 'mini', s); b.onclick = f; r.append(b); return b; }; if (d) { mk1(tr('Load'), async () => { ui.closeMenu(); await SAVE.load(slot); }); } if (typeof slot === 'number' && a === true) { let sure = !d; const b = mk1(d ? tr('Overwrite') : tr('Save'), async () => { if (!sure) { sure = true; b.textContent = tr('Are you sure?'); return; } await SAVE.write(slot); ui.redraw(); }, 'mini hot'); } if (d) { let sure = false; const b = mk1(tr('Delete'), async () => { if (!sure) { sure = true; b.textContent = tr('Are you sure?'); return; } await SAVE.remove(slot); ui.redraw(); }); } box.append(r); }
      if (PF.cloud && SAVE.store() !== PF.cloud && !testMode) { box.append(el('h3', '', tr('Continue on another device'))); const c = el('div', 'seg'); const b1 = el('button', '', tr('Upload to cloud')), b2 = el('button', '', tr('Download from cloud')); b1.onclick = async () => { b1.disabled = true; try { await PF.cloud.save(SAVE.key('cloud'), JSON.stringify(SAVE.wrap())); sfx('save'); ui.toast(tr('Uploaded to the cloud')); } catch (e) { ui.toast(e.message || tr('Couldn\'t upload')); } b1.disabled = false; }; b2.onclick = async () => { b2.disabled = true; try { const d = SAVE.open(await PF.cloud.load(SAVE.key('cloud'))); if (!d) ui.toast(tr('There\'s no save in the cloud')); else { ui.closeMenu(); startGame(S0, d.g); } } catch (e) { ui.toast(e.message || tr('Couldn\'t download')); } b2.disabled = false; }; c.append(b1, b2); box.append(c); }
      if (SYS.save.export && !testMode) { box.append(el('h3', '', tr('Move with a save code'))); const c = el('div', 'seg'), out = el('button', '', tr('Make a code')), inn = el('button', '', tr('Load from code')), ta = el('textarea', 'codebox'); ta.setAttribute('aria-label', tr('Save code')); ta.placeholder = tr('Paste a save code here'); ta.rows = 3; out.onclick = async () => { ta.value = SAVE.code(); ta.select(); try { await PF.copy(ta.value); ui.toast(tr('Code copied')); } catch (e) { ui.toast(tr('Press and hold the code to copy it')); } }; inn.onclick = () => { try { const d = SAVE.fromCode(ta.value); ui.closeMenu(); startGame(S0, d.g); ui.toast(tr('Loaded')); } catch (e) { ui.toast(tr('That save code isn\'t valid')); } }; c.append(out, inn); box.append(ta, c); } });
  },
  liveText() { const L = SAVE.lv; if (L.err) return tr('Saving isn\'t working. It will continue once you\'re back online.'); if (!L.at) return tr('The first save is coming up'); const s = Math.round((Date.now() - L.at) / 1000); return tr('Last saved: ') + (s < 5 ? tr('just now') : s < 60 ? s + tr(' s ago') : Math.round(s / 60) + tr(' min ago')); },
  saveText: d => `${SYS.text.level} ${d.lv}, ${mapName(d.g.map)}${d.t ? ', ' + new Date(d.t).toLocaleString(LANG, { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) : ''}`,
  /* g.save(): 칸이 하나면 바로, 여러 개면 고르게 한다 */
  async save(slot) { if (testMode) return ui.toast(tr('Test play isn\'t saved')), false; if (NET.mode === 'server') return ui.toast(tr('The server saves for you')), true; if (SAVE.live()) { const d = ev.depth; ev.depth = 0; const ok1 = await SAVE.flush(); ev.depth = d; if (ok1) { sfx('save'); ui.toast(tr('Saved')); } return ok1; } if (SAVE.mode() === 'none') return false; const n = SYS.save.slots; if (!slot) { if (n < 2) slot = 1; else { const L = (await SAVE.list()).filter(x => typeof x.slot === 'number').slice(0, 5), i = await ui.say('', null, [tr('Save to which slot?')], [...L.map(x => `${SAVE.label(x.slot)}: ${x.d ? ui.saveText(x.d) : tr('Empty')}`), tr('Never mind')]); if (i === undefined || i >= L.length) return false; slot = L[i].slot; } } return SAVE.write(slot, false, true); },
  /* 함께하기 */
  m_net(L) {
    const note = s => L.append(el('p', 'note', s)); if (testMode) return note(tr('Not available in test play'));
    if (!NET.on) { note(tr('Meet others who have the same story open. Once you start, they can see your name, character, position and messages.')); const nm = el('input', 'field'); nm.maxLength = 12; nm.value = NET.name || PF.me && nstr(PF.me.name, 12) || G.name; nm.setAttribute('aria-label', tr('Your name')); L.append(el('h3', '', tr('Your name')), nm); { const fs = el('div', 'hs faces'); for (const id in CHARS) { const s = charSheet(id); if (s.n <= 6) continue; const b = el('button'); b.append(copyCv(s.c, 0, 0, 24, 32, 1.75, 'px')); b.setAttribute('aria-label', CHARS[id].name); b.setAttribute('aria-pressed', id === G.sprite); b.onclick = () => { g.sprite(id); for (const x of fs.children) x.setAttribute('aria-pressed', x === b); sfx('select'); }; fs.append(b); } L.append(el('h3', '', tr('Character')), fs); } const go = async (b, f) => { const s = b.textContent; b.disabled = true; b.textContent = tr('Joining…'); try { await f(); ui.closeMenu(); } catch (e) { ui.toast(e.message || tr('Couldn\'t join')); b.disabled = false; b.textContent = s; } }, M1 = Object.entries(multiOf()); let any = M1.length > 0; let rm = null; if (M1.some(([, d]) => d.rooms)) { rm = el('input', 'field'); rm.maxLength = 24; rm.value = NET.room || ''; rm.placeholder = tr('Type the same word as your friends'); rm.setAttribute('aria-label', tr('Room name')); L.append(el('h3', '', tr('Room name')), rm); } for (const [k, d] of M1) { let u = null; if (d.ask) { L.append(el('h3', '', tr(d.name))); u = el('input', 'field'); u.value = SYS.net.url || (location.protocol === 'http:' ? `ws://${location.host}` : location.protocol === 'https:' ? `wss://${location.host}` : 'ws://localhost:8080'); u.setAttribute('aria-label', tr('Server address')); u.inputMode = 'url'; L.append(u); } const b = el('button', 'wide', d.ask ? tr('Join server') : tr(d.name)); b.onclick = () => { if (d.rooms && !rm.value.trim()) return ui.toast(tr('Enter a room name')); NET.room = rm ? rm.value.trim() : ''; go(b, () => NET.join(k, nm.value, { room: NET.room, url: u && u.value.trim() })); }; L.append(b); if (d.hint) note(tr(d.hint)); } if (!any) note(tr('Co-op is turned off in this game.')); return; }
    const P = [...NET.peers.values()], head = el('div', 'who'); head.append(el('b', 'big', NET.mode === 'server' ? tr('Connected to server') : tr('Playing together now')), el('small', '', P.length ? tr`${P.length} others` : tr('Just you so far'))); L.append(head); for (const p of P) { const r = el('div', 'srow'), m = el('span', 'grow'), b = el('button', 'mini', tr('Hide')); m.append(el('b', '', p.n), el('small', '', `${SYS.text.level} ${p.lv}, ${mapName(p.m)}`)); b.onclick = () => { NET.mute.add(p.id); if (p.act) delActor(p.act); NET.peers.delete(p.id); ui.netBar(); ui.redraw(); }; r.append(copyCv(charSheet(p.s).c, 0, 0, 24, 32, 1.5, 'px'), m, b); L.append(r); } const b = el('button', 'wide', tr('Go back to playing alone')); b.onclick = () => { ui.closeMenu(); NET.leave(); }; L.append(b);
  },
  netBar() { const b = $('chatb'); if (!b) return; b.hidden = !NET.on; if (!NET.on) $('chatp').hidden = true; const n = NET.near(); $('chatn').textContent = n; $('chatn').hidden = !n; if (!NET.on) { for (const t of tagEl.values()) t.remove(); tagEl.clear(); } },
  chatLog() { const L = $('chatl'); if ($('chatp').hidden) return; L.replaceChildren(...NET.log.slice(-30).map(m => { const p = el('p', m.n ? '' : 'sys'); if (m.n) p.append(el('b', m.me ? 'me' : '', m.n)); p.append(document.createTextNode(m.s)); return p; })); L.scrollTop = 1e6; },
  /* 이름표와 말풍선: 글자는 도트로 줄이지 않고 화면 글자로 얹는다 */
  tags(dt) { if (!NET.on) return; const k = view.clientWidth / W, seen = new Set(); for (const a of actors) { if (a.sayT > 0) a.sayT -= dt; if (!a.peer && !(a === hero && a.sayT > 0)) continue; const x = (a.x - cam.x) * k, y = (a.y - (a.z || 0) - 33 - (a.emoT > 0 ? 15 : 0) - cam.y) * k; if (x < -40 || y < -20 || x > view.clientWidth + 40 || y > view.clientHeight + 40) continue; seen.add(a); let t = tagEl.get(a); if (!t) { t = el('div', 'tag'); t.append(el('p'), el('b'), el('i')); t.lastChild.append(el('u')); $('tags').append(t); tagEl.set(a, t); } const say = a.sayT > 0 ? a.say : '', n = a.peer ? a.name : ''; if (t.s !== say) { t.s = say; t.children[0].textContent = say; t.children[0].hidden = !say; } if (t.n !== n) { t.n = n; t.children[1].textContent = n; t.children[1].hidden = !n; } const h = a.peer ? Math.round(100 * a.php / a.pmx) : 100; if (t.h !== h) { t.h = h; t.children[2].hidden = h >= 100; t.children[2].firstChild.style.width = h + '%'; } t.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; } for (const [a, t] of tagEl) if (!seen.has(a)) { t.remove(); tagEl.delete(a); } },
  closeMenu() { const only = $('bagp').hidden && !$('setp').hidden && !ui.sysP; $('bagp').hidden = $('setp').hidden = true; if (only) return; paused = false; last = performance.now(); },
  dev: /[#&]dev\b/.test(location.hash), /* 제작용 설정: kit.html과 주소 끝 #dev에서만 */
  gfx() { document.querySelectorAll('[data-g]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.g === gfx)); },
  settings() { ui.time(); ui.mo(); ui.langs(); ui.gfx(); $('pcalm').checked = !!PREF.calm; const L = SYS.settings; document.querySelectorAll('[data-set]').forEach(d => { d.hidden = !L.includes(d.dataset.set); }); $('setc').replaceChildren(...L.filter(x => x && x.draw).map(x => { const d = el('div'), c = el('div'); d.append(el('h3', '', tr(x.name)), c); x.draw(c, g); return d; })); $('devs').hidden = !ui.dev; },
  syncFx() { for (const k in FX) if ($('fx-' + k)) $('fx-' + k).checked = !!FX[k]; }, time() { if (!G || !$('tlabel')) return; const m = Math.floor(G.hour * 60), s = `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')} ${hourName(G.hour)}`; if ($('tlabel').textContent !== s) { $('tlabel').textContent = s; $('time').value = G.hour; } $('flow').checked = flow; }
};
const FXN = [['grade', 'Time-of-day colors'], ['lights', 'Lantern and window light'], ['shadow', 'Slanted shadows'], ['bloom', 'Bloom'], ['dof', 'Depth of field (DoF)'], ['water', 'Ripples and reflections'], ['particles', 'Weather and particles'], ['rays', 'God rays'], ['clouds', 'Cloud shadows'], ['leaves', 'Foreground leaves'], ['vignette', 'Vignette']];
const PLAY_HTML = `<canvas id="view" aria-label="Game screen"></canvas><div id="tags" aria-hidden="true"></div><div id="hud"><div class="bars" id="bars" role="button" tabindex="0"><canvas id="hface" width="28" height="28" aria-hidden="true"></canvas><b id="lvt"></b><div id="gauge"><div class="bar hp"><i id="hpb"></i><span id="hpt"></span></div><div class="bar mp" id="mpbar"><i id="mpb"></i></div><div id="hextra"></div><div id="buffs"></div></div></div><span class="gold" id="gold"><span id="gdt"></span></span><button id="bag" aria-label="Bag"></button><button id="gear" aria-label="Menu"><svg width="22" height="22" viewBox="0 0 11 11" fill="currentColor" shape-rendering="crispEdges"><path d="M1 2h9v1H1zM1 5h9v1H1zM1 8h9v1H1z"/></svg></button></div><p id="qnow" role="button" tabindex="0" hidden></p><div id="boss" hidden><b id="bossn"></b><div class="bar hp"><i id="bossb"></i></div></div><div id="fps" hidden></div><div id="split" hidden><span>Original</span><span>Remastered</span></div><div id="place"></div><button id="chatb" hidden>Chat<span id="chatn" hidden></span></button><button id="back" hidden>Back to editing</button>
<div id="pad" aria-label="Movement pad"><div id="nub"></div></div><button id="skill" class="skbtn" hidden aria-label="Skill"><span></span><small></small></button><button id="skill2" class="skbtn" hidden aria-label="Skill"><span></span><small></small></button><button id="skill3" class="skbtn" hidden aria-label="Skill"><span></span><small></small></button><button id="skill4" class="skbtn" hidden aria-label="Skill"><span></span><small></small></button><button id="act"><span id="actL">Slash</span></button>
<div id="dlg" hidden><canvas id="dface" class="px" width="24" height="24"></canvas><div class="grow"><b id="dname"></b><p id="dtext"></p><div id="choices" hidden></div></div><i id="dnext" hidden></i></div><button id="got" hidden><span id="goti"></span><b id="gotn"></b><small id="gotd"></small></button><div id="ttl" hidden></div><div id="end" hidden><p id="endt"></p><button id="endb">Keep playing</button></div>
<div class="sheet" id="bagp" hidden><header><div class="seg" id="bagt"></div><button id="bagx" class="x" aria-label="Close">XX</button></header><div id="bagl" class="list"></div></div>
<div class="sheet" id="jobp" hidden><header><b id="jobn" class="grow"></b><button id="jobx" aria-label="Close">✕</button></header><div id="jobl" class="grow"></div><button id="jobgo" class="do"></button></div>
<div class="sheet" id="shopp" hidden><header><canvas id="shopf" class="px" width="24" height="24"></canvas><span class="grow"><b id="shopn"></b><small id="shops" aria-live="polite"></small></span><span class="gold" id="shopgp"><span id="shopg"></span></span><button id="shopx" class="x">Leave</button></header><div class="sbar"><div id="shopt"><button data-v="b">Buy</button><button data-v="s">Sell</button></div><div class="hs" id="shopk"></div></div><div id="shopl" class="list"></div><div id="shopb"></div></div>
<div class="sheet" id="chatp" hidden><header><b class="big">Conversation</b><button id="chatx" class="x" aria-label="Close">XX</button></header><div id="chatl" class="list" role="log"></div><div class="hs" id="chate"></div><form id="chatf"><input id="chati" class="field" maxlength="60" autocomplete="off" enterkeyhint="send" aria-label="Your message" placeholder="Type a message"><button class="do">Send</button></form></div>
<div class="sheet" id="setp" hidden><header><div class="seg" id="sett"></div><b class="big" id="setn">Settings</b><button id="setx" class="x" aria-label="Close">XX</button></header><div id="setd" class="list" hidden></div><div id="setl" class="list"><div id="langs" data-set="lang"></div><div data-set="sound"><h3>Sounds</h3><label class="vol"><span>Music</span><input type="range" id="v-music" min="0" max="1.2" step="0.05"></label><label class="vol"><span>Sound effects</span><input type="range" id="v-sfx" min="0" max="1.2" step="0.05"></label><label class="vol"><span>Ambience</span><input type="range" id="v-amb" min="0" max="1.2" step="0.05"></label></div><div data-set="graphics"><h3>Graphics</h3><div class="seg"><button data-g="2">High</button><button data-g="1">Medium</button><button data-g="0">Low</button></div><p class="hint">If the game feels slow, choose a lower setting.</p></div><div data-set="motion"><h3>Screen movement</h3><label class="sw"><span>Reduce shaking and motion</span><input type="checkbox" id="pcalm"></label></div><div id="setc"></div><div id="devs" hidden><h3 class="big">For makers</h3><p class="hint">Players don't see anything below.</p><h3>Compare</h3><div class="seg"><button data-m="2">Raw pixels</button><button data-m="1">Half and half</button><button data-m="0">Remastered</button></div><h3>Time of day <span id="tlabel"></span></h3><input type="range" id="time" min="0" max="23.95" step="0.05" aria-label="Time of day"><div class="seg"><button data-h="12">Day</button><button data-h="18.2">Sunset</button><button data-h="21.5">Night</button></div><label class="sw"><span>Let time pass</span><input type="checkbox" id="flow"></label><h3>Weather</h3><div class="seg" id="wth"></div><h3>Animation <span id="motl"></span></h3><input type="range" id="mot" min="0" max="1.5" step="0.1" aria-label="Animation strength"><h3>Visual effects</h3><div id="fxl"></div><label class="sw"><span>Show FPS</span><input type="checkbox" id="sfps"></label></div></div><button id="over" hidden></button></div>`.replace(/XX/g, '<svg width="16" height="16" viewBox="0 0 8 8" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0h2v1h1v1h2V1h1V0h2v2H7v1H6v2h1v1h1v2H6V7H5V6H3v1H2v1H0V6h1V5h1V3H1V2H0z"/></svg>');
function mountGame(root) {
  root.innerHTML = PLAY_HTML; view = $('view'); vg = view.getContext('2d'); $('bag').append(icoEl('bag', 1.75)); $('gold').prepend(icoEl('coin', 1.5)); $('shopgp').prepend(icoEl('coin', 1)); buildFore(); resize(); applyTheme(); const typing = () => document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && document.activeElement.type !== 'range' && root.contains(document.activeElement); addEventListener('resize', () => { if (!typing()) { resize(); applySkin(); } }); root.addEventListener('focusout', () => setTimeout(() => { if (!typing()) resize(); }, 350)); addEventListener('pointerdown', wake, true); addEventListener('touchend', wake, true);
  $('fxl').innerHTML = FXN.map(([k, n]) => `<label class="sw"><span>${n}</span><input type="checkbox" id="fx-${k}" checked></label>`).join(''); for (const [k] of FXN) $('fx-' + k).onchange = e => { FX[k] = e.target.checked ? 1 : 0; grace = 2; };
  $('bag').onclick = () => { wake(); $('bagp').hidden ? ui.menu() : ui.closeMenu(); }; $('bagx').onclick = () => ui.closeMenu(); $('gear').onclick = () => { wake(); $('setp').hidden ? ui.system() : ui.closeMenu(); }; $('setx').onclick = () => ui.closeMenu(); $('over').onclick = () => ui.over(); for (const [b, t] of [['bars', 'stat'], ['qnow', 'quest']]) { const go = () => { wake(); if (ui.has(t)) ui.menu(t); }; $(b).onclick = go; $(b).onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } }; } $('chatb').onclick = () => { $('chatp').hidden = !$('chatp').hidden; ui.chatLog(); }; $('chatx').onclick = () => { $('chatp').hidden = true; }; $('chatf').onsubmit = e => { e.preventDefault(); const i = $('chati'); if (i.value.trim()) NET.say(i.value); i.value = ''; }; $('chate').append(...Object.keys(EMO).map(k => { const b = el('button'); b.setAttribute('aria-label', EMO[k].name); b.append(copyCv(emoCanvas(k), 0, 0, 16, 14, 2, 'px')); b.onclick = () => { NET.emo(k); $('chatp').hidden = true; }; return b; })); $('got').onclick = () => ui.closeGot(); $('dlg').onclick = () => { wake(); ui.step(); };
  const setMode = m => { mode = m; root.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === m)); $('split').hidden = m !== 1; grace = 1; }; root.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(+b.dataset.m)); setMode(0);
  $('time').oninput = e => { G.hour = +e.target.value; flow = false; envKey = ''; ui.time(); }; $('flow').onchange = e => { flow = e.target.checked; }; root.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { G.hour = +b.dataset.h; flow = false; envKey = ''; ui.time(); }); for (const k of ['music', 'sfx', 'amb']) { $('v-' + k).value = VOL[k]; $('v-' + k).oninput = e => { wake(); setVol(k, +e.target.value); setPref('vol', { ...VOL }); if (k === 'sfx') sfx('ok'); }; } const mo = () => { $('mot').value = SYS.motion; $('motl').textContent = SYS.motion === 0 ? tr('Off') : Math.round(SYS.motion * 100) + '%'; }; ui.mo = mo; $('mot').oninput = e => { SYS.motion = +e.target.value; mo(); squash(hero, 0.7); }; $('sfps').onchange = e => { $('fps').hidden = !e.target.checked; };
  root.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { setGfx(+b.dataset.g); setPref('gfx', gfx); ui.gfx(); ui.syncFx(); grace = 2; sfx('ok'); }); $('pcalm').onchange = e => setPref('calm', e.target.checked); ui.syncFx();
  for (const [k, n] of [[null, tr('Map default')], ['none', tr('Clear')], ['petal', tr('Petals')], ['leaf', tr('Falling leaves')], ['rain', tr('Rain')], ['snow', tr('Snow')], ['fog', tr('Fog')], ['ash', tr('Ash')], ['spark', tr('Stardust')]]) { const b = el('button', '', n); b.onclick = () => { G.weather = k; envKey = ''; }; $('wth').append(b); }
  const pad = $('pad'), nub = $('nub'); let id = null; const set = e => { const r = pad.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / (R * 0.62), y = (e.clientY - r.top - R) / (R * 0.62); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } nub.style.transform = `translate(${x * R * 0.5}px,${y * R * 0.5}px)`; if (Math.abs(y) < 0.3 * Math.abs(x)) y = 0; if (Math.abs(x) < 0.3 * Math.abs(y)) x = 0; inp.x = x; inp.y = y; }, end = e => { if (e.pointerId !== id) return; id = null; inp.x = inp.y = 0; nub.style.transform = ''; };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); wake(); id = e.pointerId; try { pad.setPointerCapture(id); } catch (_) { } set(e); }); pad.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, end); addEventListener('blur', () => { id = null; inp.x = inp.y = 0; nub.style.transform = ''; keys.clear(); });
  $('act').addEventListener('pointerdown', e => { e.preventDefault(); action(); }); $('act').addEventListener('click', e => { if (e.detail === 0) action(); }); { /* 기술 버튼을 길게 누르면 기술을 고르는 탭. 몬스터가 가까우면 기다리지 않고 바로 쓴다 */
    ui.bars = ['skill', 'skill2', 'skill3', 'skill4'].map($); ui.bars.forEach((s, i) => { let tm = 0; const cast = () => { const k = skillBar()[i]; if (k) castSkill(k); }, up = go => () => { if (!tm) return; clearTimeout(tm); tm = 0; if (go) cast(); }; s.addEventListener('pointerdown', e => { e.preventDefault(); wake(); if (ev.busy || actors.some(a => a.kind === 2 && !a.dead && Math.hypot(a.x - hero.x, a.y - hero.y) < 130)) return cast(); clearTimeout(tm); tm = setTimeout(() => { tm = 0; ui.slot = i; ui.menu(ui.has('skill') ? 'skill' : 'stat'); }, 420); }); s.addEventListener('pointerup', up(true)); for (const n of ['pointercancel', 'pointerleave']) s.addEventListener(n, up(false)); s.addEventListener('click', e => { if (e.detail === 0) cast(); }); }); }
  view.addEventListener('pointerdown', e => { wake(); if (!$('setp').hidden) return ui.closeMenu(); if (!$('chatp').hidden) { $('chati').blur(); $('chatp').hidden = true; return; } if (!$('bagp').hidden) return ui.closeMenu(); if (ui.press() || ev.busy) return; const r = view.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W + cam.x, y = (e.clientY - r.top) / r.height * H + cam.y; for (const a of actors) if (a.kind === 1 && a !== hero && !a.hidden && a.def && a.def.talk && Math.abs(x - a.x) < 15 && y > a.y - 38 && y < a.y + 7) { if (Math.hypot(a.x - hero.x, a.y - hero.y) < 40) talkTo(a); else ui.toast(tr`Get a little closer to ${a.name}`); return; } });
  addEventListener('keydown', e => { if (!playing || /^(TEXTAREA|SELECT|INPUT)$/.test(e.target.tagName)) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (/^Arrow|^[wasd]$/.test(k)) { keys.add(k); e.preventDefault(); } else if (e.repeat) return; else if ((k === ' ' || k === 'Enter' || k === 'z') && e.target.tagName !== 'BUTTON') { e.preventDefault(); action(); } else if (k === 'x') castSkill(skillBar()[0] || G.skill); else if (/^[1-4]$/.test(k)) { const q = skillBar()[k - 1]; if (q) castSkill(q); } else if (k === 'Escape' && !$('shopp').hidden) ui.shopClose(); else if (k === 'i' || k === 'Escape') !$('bagp').hidden || !$('setp').hidden ? ui.closeMenu() : k === 'i' ? ui.menu() : ui.system(); }); addEventListener('keyup', e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key)); root.addEventListener('contextmenu', e => e.preventDefault());
  requestAnimationFrame(t => { last = t; loop(t); });
}
/* 묶음 그림(아틀라스)과 정보표 */
function atlas(cat) { const list = []; const S1 = (id, c, w, h, o) => list.push({ id, c, w, h, o }); if (cat === 'chars') for (const id in CHARS) { const s = charSheet(id); S1(id, s.c, s.c.width, 128, { name: CHARS[id].name, frame: [24, 32], rows: ['down', 'up', 'right', 'left'], cols: s.n > 6 ? 'idle2 walk4 attack4 hit1' : 'idle2 walk4' }); } if (cat === 'monsters') for (const id in MON) { const s = monSheet(id); S1(id, s.c, s.c.width, s.c.height, { name: MON[id].name, frame: [s.w, s.h], rows: ['down', 'up', 'right', 'left'], cols: 'idle2 walk4 attack3 hit1', stat: MON[id].stat }); } if (cat === 'items') for (const id in ITEM) S1(id, itemIcon(id), 16, 16, { name: ITEM[id].name }); if (cat === 'effects') for (const id in FXD) S1(id, fxSheet(id), FXD[id].w * FXD[id].n, FXD[id].h, { name: FXD[id].name, frame: [FXD[id].w, FXD[id].h], frames: FXD[id].n, fps: FXD[id].fps, ground: FXD[id].gy }); if (cat === 'objects') for (const id in OBJ) { const o = getObj(id), n = o.frames ? o.frames.length : 1, c = mk(o.w * n, o.h), q = cx(c); for (let i = 0; i < n; i++) q.drawImage(o.frames ? o.frames[i] : o.c, i * o.w, 0); S1(id, c, o.w * n, o.h, { name: OBJ[id].name, frame: [o.w, o.h], frames: n, solid: OBJ[id].solid }); } if (cat === 'terrain') { for (const t of TID) { if (t.id === 'void') continue; const m = new GameMap({ size: [6, 6], base: t.liquid || t.id === 'grass' || t.wall ? (t.wall ? 'd' : t.liquid ? '.' : 'd') : '.', grid: t.wall ? ['', '.' + t.ch.repeat(4), ' '.replace(' ', '.') + t.ch.repeat(4), '.' + t.ch.repeat(4)] : ['', '.' + t.ch.repeat(4), '.' + t.ch.repeat(4), '.' + t.ch.repeat(4), '.' + t.ch.repeat(4)], flowers: 0 }), c = mk(96, 96), q = cx(c); if (m.liq) q.drawImage(m.liq, -16, 0); q.drawImage(m.ground, 0, 0); S1(t.id, c, 96, 96, { name: t.name, char: t.ch, tile: 16, solid: !!t.solid }); } } if (cat === 'extra') { for (const k in EMO) S1('emote ' + k, emoCanvas(k), 16, 14, { name: EMO[k].name }); for (const k in SHOT) S1('shot_' + k, shotCanvas(k), 24, 12, { frames: 2 }); }
  const maxW = Math.max(512, ...list.map(l => l.w)); let x = 0, y = 0, rh = 0; const pos = list.map(l => { if (x + l.w > maxW) { x = 0; y += rh; rh = 0; } const p = [x, y]; x += l.w; rh = Math.max(rh, l.h); return p; }), c = document.createElement('canvas'); c.width = maxW; c.height = y + rh; const q = c.getContext('2d'), J = {}; list.forEach((l, i) => { q.drawImage(l.c, pos[i][0], pos[i][1]); J[l.id] = { x: pos[i][0], y: pos[i][1], w: l.w, h: l.h, ...l.o }; }); return { canvas: c, json: { image: cat + '.png', sprites: J } }; }
/* 이름이 언어를 따라가게 한다. 이야기가 더한 것도 시작할 때 다시 훑는다 */
function langData() { for (const [o, ...k] of [[ITEM, 'name', 'desc'], [CHARS, 'name', 'role'], [MON, 'name'], [OBJ, 'name'], [TER, 'name'], [FXD, 'name'], [EMO, 'name'], [BGM, 'name'], [SKILL, 'name', 'desc'], [THEME, 'name'], [TOWN, 'name'], [INST, 'name'], [CROSS, 'name']]) for (const id in o) if (o[id] && typeof o[id] === 'object' && !Array.isArray(o[id])) lz(o[id], ...k); }
langData(); onLang.push(() => { relabel(); if (S0 && !appLangs) document.title = tr(S0.title) || document.title; if (!G || !playing && !ui.preview) return; ui.lab = ''; ui.hud(); ui.time(); if (!$('bagp').hidden) ui.menu(); if (!$('setp').hidden) ui.system(); });
window.KIT = { version: '0.1.0', who, el, icon: icoEl, get SYS() { return SYS; }, setSystem, INST, squash, CHARS, MON, OBJ, ITEM, TER, FXD, EMO, SKILL, JOB, FEEL, BGM, SFX, MAPS, THEME, RAMP, SKINS, GameMap, autoMap, autoTown, TOWN, autoRoad, indoor, TRADE, STOP, CROSS, gate: gateTo, start: startGame, mount: mountGame, addLanguage, setLang: l => setLang(l, true), get lang() { return LANG; }, t: tr, atlas, g, defMon: (id, name, o) => defMon(id, name, o), defItem: itm, defObj: obj, ui, NET, SAVE, STORES, CHANNEL, LINK, HOSTS, setPlatform, get platform() { return PF; }, RULE, bakeWorld, saveWorld, actors: () => actors };
/* 모든 테마를 한 번씩 걸어 볼 수 있는 구경용 맵 */
{ const tour = {}, maps = {}; Object.keys(THEME).forEach((t, i) => { if (t === 'house' || THEME[t].make) return; let L = null; const get = () => L || (L = autoMap(t, 28, 32, 21 + i)); Object.defineProperty(tour, t, { get, enumerable: true }); maps['tour_' + t] = { name: THEME[t].name, get layout() { return get(); }, get monsters() { return THEME[t].mons.map((m, k) => ({ type: m, at: get().spots[k * 2 + 1] || get().entry, count: 2 })); }, get chests() { return [{ at: get().spots[0], item: ['potion', 'ether', 'apple_gold', 'ruby', 'elixir'][i % 5] }]; }, get events() { return [{ obj: 'portal', at: [get().entry[0] + (get().entry[0] > 15 ? -1.5 : 1.5), get().entry[1] - 1.2], label: tr('Go back'), run: async g => { await g.fx('teleport', 'hero'); await g.warp('village', [18, 23], 'down'); } }]; } }; }); KIT.tour = tour; KIT.tourMaps = maps; }
/* ───────── Story checker ─────────
   KIT.check()      reads the story and lists what would break or feel wrong, without playing it
   KIT.tryScenes()  runs every conversation and event for real. It replaces the running game, so only tools/check.py calls it
   KIT.overview(id) the whole map as one picture, with markers
   Written for agents and people who don't read code: every message says where it is and what to do */
function checkStory(S = S0) {
  const E = [], W = [], N = [], src = String(window.STORY || ''), fns = [], maps = S.maps || {}, T = 16;
  const L2 = storyLangs(S), items = id => ITEM[id] || (S.items || {})[id];
  const lack = new Set(), langs = (v, at) => { if (!v || typeof v !== 'object' || v === S.words) return; if (isL10n(v)) { for (const l of L2) if (L2.length > 1 && v[l] === undefined) lack.add(`${at}: no '${l}' text`); } };
  { const seen = new Set(), walk = (v, at, d) => { if (typeof v === 'function') { fns.push(String(v)); return; } if (!v || typeof v !== 'object' || seen.has(v) || d > 7) return; seen.add(v); langs(v, at); if (isL10n(v)) return; for (const k of Object.keys(v)) if (k !== 'layout' && k !== 'image') walk(v[k], at ? at + '.' + k : k, d + 1); }; walk(S, '', 0); }
  const code = src + '\n' + fns.join('\n'), all = re => [...code.matchAll(re)].map(m => m[1]), uniq = a => [...new Set(a)], bad = (list, ok, say) => { for (const x of uniq(list)) if (!ok(x)) E.push(say(x)); };
  /* 1. names that don't exist */
  bad(all(/\bg\.(?:give|take|has|count)\(\s*['"]([\w-]+)['"]/g), items, x => `Unknown item '${x}' in an event. See docs/IDS.md, or add it to STORY.items`);
  bad(all(/\bg\.(?:quest|questDone)\(\s*['"]([\w-]+)['"]\s*[,)]/g), x => (S.quests || {})[x], x => `Unknown quest '${x}'. Add it to STORY.quests`);
  const heads = all(/\bg\.warp\(\s*['"`]([\w-]+)(?:['"]\s*\+|\$\{)/g); bad(all(/\bg\.(?:warp|practice)\(\s*['"]([\w-]+)['"]\s*[,)]/g), x => maps[x], x => `g.warp goes to '${x}', but there is no such map`);
  bad(all(/\bg\.learn\(\s*['"]([\w-]+)['"]/g), x => SKILL[x] || (S.skills || {})[x], x => `Unknown skill '${x}'`); for (const k of [...(S.hero && S.hero.skills || []), ...Object.values(S.quests || {}).map(q => q.reward && q.reward.skill).filter(Boolean)]) if (!SKILL[k] && !(S.skills || {})[k]) E.push(`Unknown skill '${k}'`); for (const k in S.skills || {}) { const s = SKILL[k] || S.skills[k]; for (const p of ['cast', 'big', 'hit', 'link', 'step', 'fx']) if (s[p] && !FXD[s[p]]) E.push(`Skill '${k}': unknown effect '${s[p]}'`); if (s.shot && !BOLT[s.shot] && !SHOT[s.shot]) E.push(`Skill '${k}': unknown shot '${s.shot}'`); }
  /* classes */
  { const own = { ...JOB_BASE, ...(S.jobs || {}) }, real = k => own[k]; bad([...(S.hero && S.hero.job ? [S.hero.job] : []), ...all(/\bg\.(?:job|isJob)\(\s*['"]([\w-]+)['"]/g)], real, x => `Unknown class '${x}'. Use ${Object.keys(own).filter(real).join(', ')}, or add it to STORY.jobs`);
    for (const k in S.jobs || {}) { const j = S.jobs[k]; if (!j) continue; if (j.from && !JOB_BASE[j.from]) E.push(`class '${k}': from '${j.from}' is not one of ${Object.keys(JOB_BASE).join(', ')}`); for (const l in j.learn || {}) for (const x of [].concat(j.learn[l])) if (!SKILL[x] && !(S.skills || {})[x]) E.push(`class '${k}': unknown skill '${x}'`); for (const x of [...Object.keys(j.items || {}), ...Object.values(j.equip || {})]) if (!items(x)) E.push(`class '${k}': unknown item '${x}'`); if (j.sprite && !CHARS[j.sprite] && !(S.chars || {})[j.sprite]) E.push(`class '${k}': unknown sprite '${j.sprite}'`); const A = j.attack || {}; if (A.shot && !BOLT[A.shot] && !SHOT[A.shot]) E.push(`class '${k}': unknown shot '${A.shot}'`); for (const s in j.equip || {}) { const it = items(j.equip[s]), a = it && RULE.armsOf({ slot: s, ...it }), m = j.arms === undefined ? (JOB_BASE[k] || JOB_BASE[j.from] || {}).arms : j.arms; if (a && m && !m.includes(a)) E.push(`class '${k}' starts with '${j.equip[s]}', but it can't hold a ${a}. Add '${a}' to arms`); } } }
  bad(all(/\bg\.fx\(\s*['"]([\w-]+)['"]/g), x => FXD[x], x => `Unknown effect '${x}'`);
  bad(all(/\bg\.sound\(\s*['"]([\w-]+)['"]/g), x => SFX[x], x => `Unknown sound '${x}'`);
  bad(all(/\bg\.music\(\s*['"]([\w-]+)['"]/g), x => BGM[x] || (S.music || {})[x], x => `Unknown music '${x}'`);
  bad(all(/\bg\.emote\([^,()]+,\s*['"]([^'"]+)['"]/g), x => EMO[x], x => `Unknown emote '${x}'`);
  for (const m of code.matchAll(/\bg\.battle\(\s*(\[[\s\S]{0,600}?\])\s*[,)]/g)) bad([...m[1].matchAll(/\[\s*['"]([\w-]+)['"]/g)].map(x => x[1]), x => MON[x], x => `Unknown monster '${x}' in g.battle`);
  bad(all(/\bg\.cross\(\s*['"]([\w-]+)['"]/g), x => CROSS[x], x => `Unknown crossing '${x}' in g.cross. Use ${Object.keys(CROSS).join(', ')}`); bad(all(/\bg\.cross\(\s*['"][\w-]+['"]\s*,\s*['"]([\w-]+)['"]/g), x => maps[x], x => `g.cross goes to '${x}', but there is no such map`); for (const id in maps) if (maps[id].outfit && !CHARS[maps[id].outfit]) E.push(`map '${id}': unknown outfit '${maps[id].outfit}'. Use a character id from docs/IDS.md`);
  const people = new Set(['hero', ...Object.keys(CHARS), ...Object.keys(S.chars || {}), ...all(/\bg\.spawn\(\s*\{[^}]*?\bid:\s*['"]([\w-]+)['"]/g)]); for (const id in maps) for (const n of maps[id].npcs || []) people.add(n.id || n.sprite);
  bad(all(/\bg\.say\(\s*['"]([\w-]+)['"]\s*,/g), x => people.has(x), x => `g.say('${x}', …): nobody has this id`);
  /* 2. maps: what is on them and whether the hero can get there */
  if (!maps[(S.start || {}).map]) { E.push(`start.map is '${(S.start || {}).map}', but there is no such map`); return { errors: E, warnings: W, notes: N, maps: {}, balance: [] }; }
  const into = {}, add = (id, at, from) => { if (maps[id] && at) (into[id] = into[id] || []).push({ at, from }); }; add(S.start.map, S.start.at, 'start'); for (const id in maps) for (const e of maps[id].exits || []) add(e.to, e.at, id);
  for (const m of code.matchAll(/\bg\.warp\(\s*['"]([\w-]+)['"]\s*,\s*\[\s*([\d.]+)\s*,\s*([\d.]+)\s*\]/g)) add(m[1], [+m[2], +m[3]], 'event');
  const info = {}, dist = { [S.start.map]: 0 }; { const q = [S.start.map]; while (q.length) { const id = q.shift(); for (const e of maps[id].exits || []) if (maps[e.to] && dist[e.to] === undefined) { dist[e.to] = dist[id] + 1; q.push(e.to); } } }
  for (const id in maps) {
    const D = maps[id], w = `map '${id}'`; let M1; try { const lay = layoutOf(id, D); for (const o of lay.objects || []) if (!OBJ[o[0]]) throw new Error(`unknown object '${o[0]}'`); M1 = built[id] && built[id].def === lay ? built[id] : new GameMap(lay); } catch (e) { E.push(`${w}: ${e.message}`); continue; }
    const pt = a => `[${a.map(v => +(+v).toFixed(1))}]`, G4 = 4, gw = M1.W / G4 | 0, gh = M1.H / G4 | 0, free = (x, y) => M1.free(x * G4 + 2, y * G4 + 3), seen = new Uint8Array(gw * gh);
    const snap = a => { const X = a[0] * T / G4 | 0, Y = a[1] * T / G4 | 0; for (let r = 0; r < 5; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (X + i >= 0 && Y + j >= 0 && X + i < gw && Y + j < gh && free(X + i, Y + j)) return [X + i, Y + j]; return null; };
    let from = (into[id] || []).slice(); const lay = M1.def; if (!from.length) { if (all(/\bg\.(?:warp\(|practice\(|cross\(\s*['"][\w-]+['"]\s*,)\s*['"]([\w-]+)['"]\s*[,)]/g).includes(id) || heads.some(h => id.startsWith(h)) || /\bg\.warp\(\s*[A-Za-z_]/.test(code)) { if (lay.entry) from = [{ at: lay.entry, from: 'event' }]; } else W.push(`${w}: no exit or g.warp leads here`); }
    const q = []; for (const f of from) { const s = f.at.every(v => typeof v === 'number') && snap(f.at); if (!s) { E.push(`${w}: arriving from ${f.from} at ${pt(f.at)} puts the hero inside a wall, water or off the map. Move the 'at' to open ground`); continue; } if (!seen[s[1] * gw + s[0]]) { seen[s[1] * gw + s[0]] = 1; q.push(s); } }
    let cells = q.length; while (q.length) { const [x, y] = q.pop(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + i, b = y + j; if (a < 0 || b < 0 || a >= gw || b >= gh || seen[b * gw + a] || !free(a, b)) continue; seen[b * gw + a] = 1; cells++; q.push([a, b]); } }
    const near = (at, r) => { const X = at[0] * T, Y = at[1] * T, k = Math.ceil(r / G4); for (let b = Math.max(0, (Y / G4 | 0) - k); b <= Math.min(gh - 1, (Y / G4 | 0) + k); b++) for (let a = Math.max(0, (X / G4 | 0) - k); a <= Math.min(gw - 1, (X / G4 | 0) + k); a++) if (seen[b * gw + a] && Math.hypot(a * G4 + 2 - X, b * G4 + 3 - Y) <= r) return true; return false; };
    const inside = R => { for (let b = Math.max(0, R[1] * T / G4 | 0); b <= Math.min(gh - 1, (R[1] + R[3]) * T / G4 | 0); b++) for (let a = Math.max(0, R[0] * T / G4 | 0); a <= Math.min(gw - 1, (R[0] + R[2]) * T / G4 | 0); a++) if (seen[b * gw + a]) return true; return false; };
    const get = (what, at, r) => { if (!from.length || !cells) return; if (!at || !at.every(v => typeof v === 'number' && isFinite(v))) return E.push(`${w}: ${what} has no valid position (at: [x, y])`); if (!near(at, r)) E.push(`${w}: ${what} at ${pt(at)} can't be reached on foot. Something is in the way, or it stands off the path`); };
    const ids = new Set(); for (const n of D.npcs || []) { const nm = n.id || n.sprite; if (!CHARS[n.sprite]) E.push(`${w}: character '${nm}' uses unknown sprite '${n.sprite}'`); if (ids.has(nm) && !n.when) W.push(`${w}: two characters share the id '${nm}'`); ids.add(nm); get(`character '${nm}'`, n.at, 26); }
    for (const c of D.chests || []) { if (c.item && !items(c.item)) E.push(`${w}: chest holds unknown item '${c.item}'`); if (c.need && !items(c.need)) E.push(`${w}: chest needs unknown item '${c.need}'`); if (!c.item && !c.gold) W.push(`${w}: chest at ${pt(c.at)} is empty`); get('chest', c.at, 24); }
    for (const s of D.signs || []) { if (s.obj && !OBJ[s.obj]) E.push(`${w}: unknown object '${s.obj}' for a sign`); get('sign', s.at, 26); }
    for (const [i, e] of (D.events || []).entries()) { const nm = `event '${e.id || i + 1}'`; if (typeof e.run !== 'function') E.push(`${w}: ${nm} has no run function`); if (e.obj && !OBJ[e.obj]) E.push(`${w}: ${nm} uses unknown object '${e.obj}'`); if (e.once && !e.id) N.push(`${w}: ${nm} happens once but has no id. Saved games may mix it up if you reorder events`); if (e.rect) { if (from.length && cells && !inside(e.rect)) E.push(`${w}: ${nm} at ${pt(e.rect)} can't be stepped into`); } else get(nm, e.at, (e.r || 1.6) * T); }
    for (const e of D.exits || []) { if (!maps[e.to]) E.push(`${w}: exit goes to '${e.to}', but there is no such map`); if (from.length && cells && !inside(e.rect)) E.push(`${w}: the exit to '${e.to}' at ${pt(e.rect)} can't be reached`); const back = maps[e.to] && (maps[e.to].exits || []).find(b => e.at && e.at[0] > b.rect[0] && e.at[0] < b.rect[0] + b.rect[2] && e.at[1] > b.rect[1] && e.at[1] <= b.rect[1] + b.rect[3]); if (back) W.push(`${w}: the exit to '${e.to}' drops the hero on top of that map's own exit. Move 'at' a tile or two away`); if (maps[e.to] && !(maps[e.to].exits || []).some(b => b.to === id) && !/\bg\.warp\(/.test(code)) N.push(`${w}: there is no way back from '${e.to}'`); }
    let mons = 0; for (const m of D.monsters || []) { if (!MON[m.type]) { E.push(`${w}: unknown monster '${m.type}'`); continue; } mons += m.count || 1; if (from.length && cells && !near(m.at, (m.range || 4) * T + 16)) W.push(`${w}: ${m.type} at ${pt(m.at)} lives where the hero can't go`); for (const f of from) if (Math.hypot(m.at[0] - f.at[0], m.at[1] - f.at[1]) < 5 && !m.when) { W.push(`${w}: ${m.type} waits within 5 tiles of where the hero arrives. Give the player a moment before the first fight`); break; } }
    const tiles = Math.round(cells / 16), things = (D.npcs || []).length + (D.chests || []).length + (D.signs || []).length + (D.events || []).length + (D.monsters || []).length, sights = things ? lay.town ? (lay.doors || []).length + 1 : (lay.stops || []).length + (lay.road ? 1 : 0) : 0; info[id] = { name: tr(D.name) || id, size: [M1.tw, M1.th], walkable: tiles, people: (D.npcs || []).length, chests: (D.chests || []).length, events: (D.events || []).length, monsters: mons, exits: (D.exits || []).length, steps: dist[id] };
    if (cells && things && tiles / (things + sights) > 160) N.push(`${w}: about ${Math.round(tiles / (things + sights))} open tiles for each thing to do. It may feel empty: make it smaller, or add a chest, a sign, a person or a small scene`); if (cells && !things) W.push(`${w}: there is nothing to do here`);
  }
  /* 2-1. maps that look alike. Each map becomes a 14 x 14 picture of roads, buildings, water and walls, and every pair is compared */
  const pic = {}; for (const id in maps) { const m = info[id] && built[id] && built[id].def === layoutOf(id, maps[id]) ? built[id] : info[id] ? new GameMap(layoutOf(id, maps[id])) : null; if (!m || m.def.light === 'indoor' || m.tw < 18 || m.th < 16) continue; const N0 = 14, c = Array(N0 * N0).fill('.'), homes = m.statics.filter(s => OBJ[s.id].cat === 'Buildings' && OBJ[s.id].solid && OBJ[s.id].solid[0] > 40), at = (x, y) => TID[m.t[Math.min(m.th - 1, y) * m.tw + Math.min(m.tw - 1, x)]], road = new Set('dkptqSxMHO='); for (let j = 0; j < N0; j++) for (let i = 0; i < N0; i++) { const n = { '.': 0, r: 0, w: 0, c: 0 }; for (let b = Math.floor(j * m.th / N0); b < (j + 1) * m.th / N0; b++) for (let a = Math.floor(i * m.tw / N0); a < (i + 1) * m.tw / N0; a++) { const q = at(a, b); n[q.wall ? 'c' : q.liquid && !q.shallow ? 'w' : road.has(q.ch) && q.ch !== m.def.base ? 'r' : '.']++; } const all = n['.'] + n.r + n.w + n.c; c[j * N0 + i] = n.w > all * 0.45 ? 'w' : n.c > all * 0.45 ? 'c' : n.r > all * 0.4 ? 'r' : '.'; } for (const s of homes) { const a = s.bx / m.W * N0 | 0, b = (s.by - 20) / m.H * N0 | 0; for (let j = -1; j <= 0; j++) for (let i = -1; i <= 1; i++) if (b + j >= 0 && a + i >= 0 && a + i < N0) c[(b + j) * N0 + a + i] = 'h'; } pic[id] = { c, homes: homes.length, lay: m.def }; }
  const alike = (A, B2) => { let best = 0; for (const flip of [0, 1]) { let hit = 0, tot = 0; for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) { const a = A[j * 14 + i], X = flip ? 13 - i : i, b = B2[j * 14 + X]; if (a !== '.') { tot++; let ok2 = false; for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (B2[(j + y) * 14 + X + x] === a && X + x >= 0 && X + x < 14) ok2 = true; if (ok2) hit++; } if (b !== '.') { tot++; let ok2 = false; for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (A[(j + y) * 14 + i + x] === b && i + x >= 0 && i + x < 14) ok2 = true; if (ok2) hit++; } } best = Math.max(best, tot ? hit / tot : 0); } return best; };
  const twins = []; { const K2 = Object.keys(pic).filter(k => pic[k].homes >= 3); K2.forEach((a, i) => K2.slice(i + 1).forEach(b => { if (pic[a].lay !== pic[b].lay) twins.push([alike(pic[a].c, pic[b].c), a, b]); })); twins.sort((a, b) => b[0] - a[0]); }
  { const same = twins.filter(t => t[0] >= 0.8); for (const [v, a, b] of same.slice(0, 6)) W.push(`maps '${a}' and '${b}' have nearly the same layout (${Math.round(v * 100)}%), so they will feel like one place. Start one of them from different ground, such as K.autoTown('harbor'). Fine if it is meant to be the same place`); if (same.length > 6) W.push(`${same.length - 6} more pairs of towns look alike`);
    for (const id in pic) { if (pic[id].homes < 3 || pic[id].lay.town) continue; const c = pic[id].c, r = (x, y) => 'r' === c[y * 14 + x], col = [5, 6, 7, 8].some(x => [...Array(14).keys()].filter(y => r(x, y) || r(x + 1 > 13 ? 13 : x + 1, y)).length >= 11), row = [4, 5, 6, 7, 8, 9].some(y => [...Array(14).keys()].filter(x => r(x, y)).length >= 10); if (col && row) N.push(`map '${id}': roads cross in the middle with houses in the corners. It is the most common village shape, so players won't remember it. See "Maps that don't look the same" in AGENTS.md`); } }
  /* 2-2. the journey: a town whose edge opens straight into a cave, or whose every road is a dead end, feels like a menu */
  const LY = id => layoutOf(id, maps[id]), isTown = id => pic[id] && !LY(id).road && (LY(id).town || pic[id].homes >= 3), isLair = id => { const l = LY(id), t = THEME[l.theme]; return !!(t && (t.kind === 'cave' || t.kind === 'rooms')) || l.light === 'cave'; }, edge = (id, r) => { const [a, b] = LY(id).size; return r[0] < 1 || r[1] < 1 || r[0] + r[2] > a - 1 || r[1] + r[3] > b - 1; };
  for (const id in info) { if (!isTown(id)) continue; const out = (maps[id].exits || []).filter(e => info[e.to] && e.rect && edge(id, e.rect) && (LY(e.to).light !== 'indoor' || isLair(e.to))), to = uniq(out.map(e => e.to)); for (const x of to) if (isLair(x)) W.push(`map '${id}': the edge of town leads straight into '${x}', so there is no journey. Put a short road between them: K.autoRoad('meadow', 0, 0, 1, { from: 'west', to: 'east' }). Fine if the story wants it on the doorstep`);
    const deadEnd = x => { const m = maps[x], t = (m.exits || []).map(e => e.to).filter(y => y !== id && maps[y] && (LY(y).light !== 'indoor' || isLair(y))), run = [...(m.events || []).map(e => e.run), ...(m.npcs || []).map(n => n.talk)].map(String).join('\n'); return !t.length && ![...run.matchAll(/\bwarp\(\s*['"]([\w-]+)['"]/g)].some(q => q[1] !== id && maps[q[1]]); }; if (to.length > 1 && to.every(deadEnd)) N.push(`map '${id}': every way out (${to.join(', ')}) ends one map later, so the game feels like a menu of places around a town. Let one place lead on to the next, with a road between. See "A journey, not a menu" in AGENTS.md`); }
  /* 3. quests that can't start, can't finish or ask for things that don't exist */
  const plain = code.replace(/\bneed:\s*['"][\w-]+['"]/g, '').replace(/\bg\.(?:has|take|count)\(\s*['"][\w-]+['"]/g, ''), says = id => new RegExp(`['"]${id}['"]`).test(plain), got = new Set(Object.keys((S.hero || {}).items || {})), live = new Set();
  for (const id in maps) { for (const c of maps[id].chests || []) if (c.item) got.add(c.item); for (const m of maps[id].monsters || []) live.add(m.type); } for (const k in MON) if (says(k)) live.add(k); for (const m of live) for (const [i] of (MON[m] || {}).drops || []) got.add(i); for (const q of Object.values(S.quests || {})) for (const i in (q.reward || {}).items || {}) got.add(i); for (const q of Object.values((S.online || {}).grants || {})) for (const i in q.items || {}) got.add(i);
  for (const id in S.quests || {}) { const q = S.quests[id], w = `quest '${id}'`; if (!q.steps || !trAll(q.steps).length) W.push(`${w}: no steps, so the player sees only its name`);
    if (src) { if (!new RegExp(`\\.quest\\(\\s*['"]${id}['"]\\s*,`).test(code)) W.push(`${w}: nothing starts it. Call g.quest('${id}', 1)`); if (!new RegExp(`\\.questDone\\(\\s*['"]${id}['"]`).test(code)) W.push(`${w}: nothing finishes it. Call g.questDone('${id}')`); }
    for (const i in q.need || {}) { if (!items(i)) E.push(`${w}: needs unknown item '${i}'`); else if (!got.has(i) && !says(i)) E.push(`${w}: needs '${i}', but nothing in the game gives it`); } for (const k in q.kill || {}) { if (!MON[k]) E.push(`${w}: unknown monster '${k}'`); else if (!live.has(k)) E.push(`${w}: asks to defeat '${k}', but none appear`); } for (const i in (q.reward || {}).items || {}) if (!items(i)) E.push(`${w}: rewards unknown item '${i}'`); if (!q.reward) N.push(`${w}: no reward`);
    const spot = (g, f) => { if (!g || typeof g === 'function') return; const o = typeof g === 'object' ? g : g.includes(':') ? { map: g.split(':')[0], one: g.split(':')[1] } : { one: g }, one = o.one || o.npc || o.event, has = (id, x) => [...(maps[id].npcs || []), ...(maps[id].events || []), ...(maps[id].chests || [])].some(e => e.id === x); if (o.map && !maps[o.map]) E.push(`${w}: ${f} points to '${o.map}', but there is no such map`); else if (one && !(o.map ? has(o.map, one) : maps[one] || Object.keys(maps).some(id => has(id, one)))) E.push(`${w}: ${f} points to '${one}', but no person, event, chest or map${o.map ? ` in '${o.map}'` : ''} has that id`); };
    spot(q.from, 'from'); spot(q.back, 'back'); const go = Array.isArray(q.to) ? q.to : [q.to]; go.forEach(g => spot(g, 'to')); const n = trAll(q.steps || []).length; if (Array.isArray(q.to) && n && q.to.length !== n) W.push(`${w}: to has ${q.to.length} places for ${n} steps. Write one for each, null where there is nothing to point at`); if (!q.from && !q.to) N.push(`${w}: nothing shows who asks for it or where to go. Add from: 'person' and to: ['place for each step']`); }
  /* 4. fights: how many hits each side takes, at the level the hero arrives with.
     The level is a guess: every monster on the maps nearer to the start beaten once, plus a share of the quest rewards, small at first because early quests give little. maps.x.level says it outright */
  const balance = [], keep = G; try {
    const avg = f => { let s = 0; for (let i = 0; i < 30; i++) s += f(); return s / 30; }, gift = Object.values(S.quests || {}).reduce((a, q) => a + ((q.reward || {}).exp || 0), 0), mon = m => m.lv ? RULE.atLevel(MON[m.type], m.lv) : MON[m.type];
    const acts = D => [D.onEnter, ...(D.npcs || []).map(n => n.talk), ...(D.events || []).map(e => e.run)].filter(f => typeof f === 'function').map(String), lost = [];
    const go = { [S.start.map]: 0 }, shut = {}; { const q = [S.start.map]; while (q.length) { const id = q.shift(), D = maps[id]; for (const [to, late] of [...(D.exits || []).map(e => [e.to, !!(e.when || e.need)]), ...acts(D).flatMap(f => [...f.matchAll(/\.(?:warp|cross)\((?:\s*['"]\w+['"]\s*,)?\s*['"]([\w-]+)['"]\s*,\s*[\[\w]/g)].map(m => [m[1], true]))]) if (maps[to]) { if (go[to] === undefined) { go[to] = go[id] + 1; shut[to] = true; q.push(to); } if (!late && !shut[id]) shut[to] = false; } } } const far = Math.max(0, ...Object.values(go));      // through doors, or carried by a scene
    const scene = D => { const o = []; for (const f of acts(D)) for (const b of f.matchAll(/\.battle\(\s*\[/g)) { let i = b.index + b[0].length, n = 1; while (n && i < f.length) { n += f[i] === '[' ? 1 : f[i] === ']' ? -1 : 0; i++; } for (const m of f.slice(b.index + b[0].length, i - 1).matchAll(/\[\s*['"]([\w-]+)['"]((?:[^\[\]{}]|\[[^\]]*\])*)(\{[^}]*\})?/g)) { const n = k => +((m[3] || '').match(new RegExp('\\b' + k + ':\\s*(\\d+)')) || [])[1] || 0; if (MON[m[1]]) o.push({ type: m[1], hp: n('hp'), lv: n('lv'), scene: true }); } } return o; };
    const hero = xp => { const p = newState(); RULE.addExp(p, Math.round(xp)); return p; }, lvTo = lv => { const p = newState(); while (p.lv < lv && p.lv < 999) RULE.addExp(p, RULE.need(p.lv) - p.exp); return p; };
    const gear = p => { if (p.lv < 2) return p; const P = RULE.par(p.lv), worn = k => RULE.stat(p, k) - (p[k] || 0); p.atk = (p.atk || 0) + Math.max(0, P.arm - worn('atk')); p.def = (p.def || 0) + Math.max(0, P.mail - worn('def')); return p; };          // whatever they can buy by then
    const xpOf = L => L.reduce((a, m) => a + (mon(m).stat.exp || 0) * (m.count || 1), 0), of = id => (maps[id].monsters || []).filter(m => MON[m.type]), xpAt = {}; { let xp = 0; for (let n = 0; n <= far; n++) { const L = Object.keys(maps).filter(k => go[k] === n), q = gift * Math.pow(n / (far + 1), 3), lv = hero(xp + q).lv; for (const k of L) xpAt[k] = xp + q; for (const k of L) xp += xpOf([...of(k), ...scene(maps[k])].filter(m => RULE.monLv(mon(m)) <= lv + 4)); } }          // far too strong means they come back later;
    for (const id in maps) { const D = maps[id], w = `map '${id}'`, seen = new Set(), here = of(id), fights = scene(D); for (const m of D.monsters || []) if (m.lv !== undefined && !(m.lv > 0)) E.push(`${w}: ${m.type} has lv ${m.lv}. Use a number from 1`);
      if (D.level !== undefined && !(D.level > 0)) E.push(`${w}: level is ${D.level}. Use a number from 1`); if (go[id] === undefined && !(D.level > 0)) { if ([...here, ...fights].some(m => !MON[m.type].keep)) lost.push(id); continue; }
      const xp = D.level > 0 ? 0 : xpAt[id], p0 = D.level > 0 ? lvTo(D.level) : hero(xp), lv = p0.lv, easy = []; if (!(D.level > 0) && shut[id] && [...here, ...fights].some(m => RULE.monLv(mon(m)) > lv + 4)) { lost.push(id); continue; } info[id].level = lv; if (!(here.length + fights.length)) continue; gear(p0); const p1 = fights.length ? gear(D.level > 0 ? lvTo(D.level) : hero(xp + xpOf(here))) : p0;
      for (const m of [...here, ...fights]) { const key = m.type + (m.lv || '') + (m.hp || ''); if (seen.has(key)) continue; seen.add(key); const K = mon(m), p = m.scene ? p1 : p0, hit = Math.ceil((m.hp || K.stat.hp) / avg(() => RULE.damage(RULE.stat(p, 'atk') + 1, K.stat.def, {}))), die = K.stat.atk > 0 ? Math.ceil(RULE.stat(p, 'maxhp') / Math.max(0.01, avg(() => RULE.hitPlayer(p, K.stat.atk)))) : Infinity;
        balance.push({ map: id, monster: m.type, steps: go[id], level: p.lv, monsterLevel: RULE.monLv(K), hitsToWin: hit, hitsToLose: die === Infinity ? null : die }); const who = p.lv < 2 ? 'a new hero' : `a level ${p.lv} hero`;
        if (K.keep) continue; if (die < 4) W.push(`${w}: ${m.type} defeats ${who} in ${die} hits. ${K.boss ? `Write a lower lv, such as lv: ${Math.max(1, Math.min(p.lv, RULE.monLv(K)) - 1)}` : p.lv < 2 ? 'Use a weaker monster' : `Write lv: ${p.lv} on it, or use a weaker monster`}, or give more hp, def or potions first`);
        if (!K.boss && hit > 7) W.push(`${w}: ${m.type} takes ${who} ${hit} hits. That is slow. Use a weaker monster, a lower lv, or a better weapon`); if (!K.boss && !m.scene) easy.push(hit < 2); }
      if (!(go[id] < 2) && lv > 2 && easy.length && easy.every(Boolean)) N.push(`${w}: every monster falls in one hit to a level ${lv} hero. Write lv: ${lv} on them`); }
    if (lost.length) N.push(`fights on ${lost.slice(0, 4).map(x => `'${x}'`).join(', ')}${lost.length > 4 ? ` and ${lost.length - 4} more maps` : ''} aren't measured, because the checker can't tell when the hero gets there. Write level: 5 on a map to say how strong the hero is by then`);
  } finally { G = keep; }
  /* 5. text */
  if (src && !/\.end\(/.test(code)) W.push('The story never ends. Call g.end(\'…\') after the last scene so that finishing feels like finishing');
  if (typeof S.onStart !== 'function') N.push('There is no opening. A prologue of 2 to 4 short lines in onStart sets the mood and gives a reason to go. See Making events in the guide');
  { const s = maps[S.start.map], l = s && layoutOf(S.start.map, s), h = S.start.hour; if (l && (!l.light || l.light === 'outdoor') && h !== undefined && h > 7 && h < 17) N.push(`The game opens in plain daylight (hour: ${h}). Lamps, lit windows, water reflections and fireflies only show from about 18 on, and they are the best first impression. Try hour: 19, unless the story needs the sun`); }
  const long = uniq([...code.matchAll(/\bg\.say\([^,]+,\s*(?:_\()?\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1/g)].map(m => m[2]).filter(t => t.length > (guessLang(t) === 'en' ? 130 : 70))); if (long.length) N.push(`${long.length} lines of dialogue are long. Split them into pages with an array. First one: "${long[0].slice(0, 50)}…"`);
  for (const x of [...lack].slice(0, 20)) W.push(x); if (L2.length > 1) for (const [k, v] of [['title', S.title], ...Object.entries(maps).map(([i, m]) => [`maps.${i}.name`, m.name]), ...Object.entries(S.quests || {}).map(([i, q]) => [`quests.${i}.name`, q.name])]) if (typeof v === 'string' && !Object.values(S.words || {}).some(W => v in W) && !Object.getOwnPropertyDescriptor(maps, k)) { if (!/^maps\.tour_/.test(k)) N.push(`${k} is the same in every language. Write { ${L2.map(l => l + ": '…'").join(', ')} }`); }
  return { errors: uniq(E), warnings: uniq(W), notes: uniq(N), maps: info, balance, twins };
}
function checkText(r = checkStory()) { const o = [`Story check: ${r.errors.length} to fix, ${r.warnings.length} to look at, ${r.notes.length} suggestions`]; for (const [t, k] of [['FIX (the game breaks or gets stuck)', 'errors'], ['LOOK AT (it works, but probably not as meant)', 'warnings'], ['SUGGESTIONS', 'notes']]) if (r[k].length) o.push('', t, ...r[k].map(x => '- ' + x)); o.push('', 'MAPS'); for (const [k, m] of Object.entries(r.maps)) o.push(`- ${k} (${m.name}): ${m.size.join('x')}, ${m.walkable} open tiles, ${m.people} people, ${m.monsters} monsters, ${m.chests} chests, ${m.events} events, ${m.exits} exits${m.steps == null ? '' : `, ${m.steps} maps from the start`}`); if (r.balance.length) { o.push('', 'FIGHTS (at the level the hero probably has by then, with gear to match)'); for (const b of r.balance) o.push(`- ${b.map}, hero lv ${b.level}: ${b.monster} lv ${b.monsterLevel} falls in ${b.hitsToWin} hits, hero falls in ${b.hitsToLose === null ? 'none' : b.hitsToLose}`); } return o.join('\n'); }
function showCheck() { const b = el('div'), x = el('button', '', tr('Close')), p = el('pre', '', checkText()); b.style.cssText = 'position:fixed;inset:0;z-index:99;background:#0f262c;color:#fff3d8;overflow:auto;padding:16px;user-select:text;-webkit-user-select:text'; p.style.cssText = 'white-space:pre-wrap;font:14px/1.6 ui-monospace,monospace;margin:12px 0'; x.style.cssText = 'min-height:44px;padding:0 18px;background:#1b3f45;border-radius:10px;font-weight:700'; x.onclick = () => b.remove(); b.append(x, p); document.body.append(b); }
function overview(id) { const D = S0.maps[id], lay = layoutOf(id, D), m = built[id] && built[id].def === lay ? built[id] : new GameMap(lay), c = mk(m.W, m.H), q = cx(c); q.fillStyle = '#1c1430'; q.fillRect(0, 0, m.W, m.H); if (m.liq) q.drawImage(m.liq, -16, 0); q.drawImage(m.ground, 0, 0); const L = m.statics.map(e => ({ y: e.sy, f: () => q.drawImage(e.o.c, e.x, e.y) })), mark = (at, col, t) => { const x = Math.round(at[0] * 16), y = Math.round(at[1] * 16); q.fillStyle = '#12292f'; q.fillRect(x - 6, y - 5, 13, 13); q.fillStyle = col; q.fillRect(x - 5, y - 4, 11, 11); q.fillStyle = '#12292f'; q.font = 'bold 9px sans-serif'; q.textAlign = 'center'; q.fillText(t, x + 0.5, y + 5); }; for (const n of D.npcs || []) if (CHARS[n.sprite]) L.push({ y: n.at[1] * 16, f: () => q.drawImage(charSheet(n.sprite).c, 0, FACE[n.face || 'down'] * 32, 24, 32, Math.round(n.at[0] * 16) - 12, Math.round(n.at[1] * 16) - 31, 24, 32) }); L.sort((a, b) => a.y - b.y).forEach(e => e.f());
  for (const e of D.exits || []) { q.strokeStyle = '#7ce0ff'; q.lineWidth = 2; q.strokeRect(...e.rect.map(v => v * 16)); mark([e.rect[0] + e.rect[2] / 2, e.rect[1] + e.rect[3] / 2], '#7ce0ff', 'X'); } for (const e of D.events || []) if (e.rect) { q.strokeStyle = '#ffd766'; q.lineWidth = 2; q.strokeRect(...e.rect.map(v => v * 16)); mark([e.rect[0] + e.rect[2] / 2, e.rect[1] + e.rect[3] / 2], '#ffd766', 'E'); } else mark(e.at, '#ffd766', 'E'); for (const e of D.chests || []) mark(e.at, '#9be27a', 'C'); for (const e of D.signs || []) mark(e.at, '#e6dec6', 'S'); for (const e of D.monsters || []) mark(e.at, '#ff8f66', 'M'); if (S0.start.map === id) mark(S0.start.at, '#ffffff', '★'); const o = document.createElement('canvas'); o.width = m.W; o.height = m.H; o.getContext('2d').drawImage(c, 0, 0); return o.toDataURL('image/png'); }
/* 모든 대화와 이벤트를 네 상황에서 직접 돌려 본다: 처음, 퀘스트 첫 단계, 마지막 단계(조건을 다 채운 채), 모두 끝난 뒤 */
let trial = null;
async function tryScenes(o = {}) {
  const res = { played: 0, ended: false, problems: [], skipped: [] }, S = S0, ids = Object.keys(S.maps).filter(k => !o.maps || o.maps.includes(k)), wait = ms => new Promise(r => setTimeout(r, ms)), limit = o.limit || 25000, ran = new Set(), list = [];
  if (typeof S.onStart === 'function' && (!o.maps || o.open)) list.push([S.start.map, 'open', 0, 'the opening (onStart)']);
  for (const id of ids) { (S.maps[id].npcs || []).forEach((n, i) => n.talk && list.push([id, 'npc', i, `character '${n.id || n.sprite}'`])); (S.maps[id].events || []).forEach((e, i) => list.push([id, 'event', i, `event '${e.id || i + 1}'`])); }
  const states = [['at the start', 0, 0], ['on the first step of every quest, last choice', 1, 9], ['on the last step of every quest', 98, 0], ['after every quest', 99, 0]];
  for (const [when, step, pick] of states) for (const [id, kind, i, nm] of list) {
    if (kind === 'open' && step) continue; const D = kind === 'open' ? { at: S.start.at, run: S.onStart } : S.maps[id][kind === 'npc' ? 'npcs' : 'events'][i]; ui.abort(); ui.closeAll(); ev.busy = 0; ev.depth = 0; ev.tasks.length = 0; paused = false; playing = true; G = newState(); Object.assign(G, { maxhp: 9999, hp: 9999, maxmp: 999, mp: 999, gold: 999 });
    if (step) for (const k in S.quests || {}) { const q = S.quests[k]; G.quests[k] = { step: step === 98 ? Math.max(1, trAll(q.steps || []).length) : 1, done: step === 99 }; if (step < 99) { for (const x in q.need || {}) G.items[x] = Math.max(G.items[x] || 0, q.need[x]); for (const x in q.kill || {}) G.flags['count:' + x] = q.kill[x]; } }
    const at = D.at || [D.rect[0] + D.rect[2] / 2, D.rect[1] + D.rect[3] + 1]; trial = [];
    try { loadMap(id, at, 'down'); for (const e of evs) e.inside = true; if (!ok(D.when)) { trial = null; continue; } const key = `${id} ${nm}`; ran.add(key); let over = false; const obj = kind === 'event' && D.obj ? (evs.find(e => e.o && Math.abs(e.x - D.at[0] * 16) < 1 && Math.abs(e.y - D.at[1] * 16) < 1) || {}).o : undefined;
      run(kind === 'npc' ? D.talk : D.run, obj).then(() => { over = true; }, e => { trial.push(String(e.message || e)); over = true; }); const t0 = performance.now(); while (!over && performance.now() - t0 < limit) { await wait(40); if (!$('end').hidden) { res.ended = true; break; } if (!$('choices').hidden) { const c = $('choices').children; if (c.length) c[Math.min(pick, c.length - 1)].click(); } else if (ui.jobEnd) { const c = $('jobl').querySelectorAll('.job'); if (c.length) { c[Math.min(pick, c.length - 1)].click(); $('jobgo').click(); } else ui.jobEnd(Object.keys(JOB)[0]); } else if (!$('shopp').hidden) ui.shopClose(); else ui.press(); for (const m of actors.slice()) if (m.kind === 2 && !m.src && !m.dead) hurtMon(m, 99999, 1, 0); }
      res.played++; if (!over && $('end').hidden) trial.push(`did not finish within ${limit / 1000} seconds`); } catch (e) { trial.push(String(e.message || e)); }
    for (const x of trial || []) res.problems.push(`map '${id}', ${nm}, ${when}: ${x}`); trial = null;
  }
  for (const [id, , , nm] of list) if (!ran.has(`${id} ${nm}`)) res.skipped.push(`map '${id}', ${nm}`); ui.abort(); return res;
}
Object.assign(window.KIT, { check: checkStory, checkText, overview, tryScenes, story: () => S0 });
/* 언어 고르기: 전에 고른 것 → 기기 언어 → 첫 번째. askLanguage면 처음 한 번 물어본다 */
const pickLang = async (s, l) => { const L = storyLangs(s), k = firstLang(L); let kept = null; try { kept = localStorage.getItem('dot-rpg-kit-lang'); } catch (e) { } if (!s.askLanguage || L.length < 2 || L.includes(kept) || L.includes(urlLang()) || !l) return k; const c = await new Promise(res => { const box = el('div', 'retry'); for (const x of L) { const b = el('button', '', LANGS[x] || x); b.lang = x; b.onclick = () => res(x); box.append(b); } l.replaceChildren(box); }); try { localStorage.setItem('dot-rpg-kit-lang', c); } catch (e) { } return c; };
KIT.boot = async root => { const l = $('load'); try { setPlatform(window.PLATFORM); mountGame(root); try { PF.me = await PF.user(); } catch (e) { PF.me = null; } const s = window.STORY(KIT); S0 = s; useWords(s); trDOM($('stage')); setLang(await pickLang(s, l)); document.title = tr(s.title) || document.title; setSystem(s.system); let n; for (;;) { n = await SAVE.newest(); if (!SAVE.failed || n || SAVE.mode() === 'none') break; const again = await new Promise(res => { const b1 = el('button', '', tr('Try again')), b2 = el('button', '', tr('Start a new game')), box = el('div', 'retry'); b1.onclick = () => res(true); b2.onclick = () => res(false); box.append(el('p', '', tr("Couldn't load your save")), el('small', '', SAVE.failed), b1, b2); l.replaceChildren(box); }); l.textContent = tr('Getting ready…'); if (!again) break; } startGame(s, n ? n.g : null); if (l) l.remove(); if (location.hash === '#world') saveWorld(); if (location.hash === '#check') showCheck(); await PF.ready(KIT); } catch (e) { if (l) l.remove(); report(e); } };
})();
