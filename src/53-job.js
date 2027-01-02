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
