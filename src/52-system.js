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
