/* ───────── 기술 ─────────
   규칙, 몬스터 행동과 마찬가지로 브라우저와 서버가 함께 쓴다.

   모양   shot: 날아가는 것(count 몇 발, fan 벌어짐, pierce 꿰뚫음, speed) / area: 내 둘레 / near: 가까운 몇 마리
          chain: 옆으로 옮겨붙는 횟수 / aim: 앞쪽 적이 있는 곳의 반지름 / line: 앞으로 뻗는 길이(wide 너비) / dash, blink: 움직이는 거리
   힘     pow: 배율(마력, phys면 공격력) / push: 밀기, 음수면 당기기 / delay: 몇 초 뒤에 / zone: { time, every } 그 자리에 남아 되풀이
   덤     freeze, stun, sleep, slow: 몇 초 / drain: 입힌 피해에서 HP로 돌아오는 비율
   도움   heal: 회복 배율 / buff: { time, mul, add, regen, guard } / party: 곁의 동료에게도
   간격   cool: 다시 쓸 수 있을 때까지 몇 초(안 적으면 coolOf가 정하고, 0이면 없음) / chant: 쓰기 전에 외우는 시간. 맞으면 끊긴다
   보임   cast: 발밑 / big: 가운데 한 번 / hit: 맞은 적마다 / link: 잇는 줄기 / sound, shake */
const SKILL = {
  fire: { name: 'Fireball', mp: 4, pow: 1.5, shot: 'fireball', hit: 'fire_burst', cast: 'cast_fire', sound: 'fire', icon: ['fireball', 'fire'], desc: 'Throws a ball of fire ahead' },
  lance: { name: 'Ice Lance', mp: 6, pow: 1.5, shot: 'icelance', pierce: true, speed: 240, slow: 2, hit: 'shatter', cast: 'cast_ice', sound: 'ice', icon: ['lance', 'ice'], desc: 'Goes through every enemy in its way and slows them' },
  ice: { name: 'Ice Spikes', mp: 5, pow: 1.3, area: 54, freeze: 1.2, big: 'ice_ring', hit: 'shatter', sound: 'ice', icon: ['spikes', 'ice'], desc: 'Freezes nearby enemies' },
  snow: { name: 'Blizzard', mp: 14, pow: 0.6, area: 66, zone: { time: 3, every: 0.6 }, slow: 1.2, push: 8, big: 'snowstorm', cast: 'cast_ice', sound: 'gust', icon: ['snow', 'ice'], desc: 'A snowstorm stays for three seconds and slows enemies' },
  bolt: { name: 'Thunderbolt', mp: 8, pow: 2.4, near: 3, hit: 'thunder', cast: 'cast_volt', sound: 'thunder', icon: ['bolt', 'volt'], desc: 'Strikes the three nearest enemies' },
  chain: { name: 'Chain Lightning', mp: 7, pow: 1.5, chain: 5, link: 'arc', hit: 'spark', cast: 'cast_volt', sound: 'zap', icon: ['chain', 'volt'], desc: 'Jumps from enemy to enemy, up to five' },
  meteor: { name: 'Meteor', mp: 16, pow: 3.6, aim: 50, delay: 0.41, push: 190, big: 'meteor', cast: 'cast_fire', sound: 'meteor', shake: 4, icon: ['meteor', 'fire'], desc: 'A burning rock falls on the enemy ahead' },
  quake: { name: 'Earthquake', mp: 9, pow: 1.5, area: 76, stun: 1.5, big: 'quake', sound: 'quake', shake: 3, icon: ['quake', 'earth'], desc: 'Shakes the ground and leaves enemies dizzy' },
  leaf: { name: 'Leaf Blades', mp: 5, pow: 0.8, shot: 'leafblade', count: 5, fan: 1, speed: 190, hit: 'leaf_cut', cast: 'cast_life', sound: 'swing', icon: ['leaves', 'life'], desc: 'Five leaves fly out like a fan' },
  wind: { name: 'Whirlwind', mp: 6, pow: 1.4, area: 62, push: 260, big: 'tornado', sound: 'gust', icon: ['tornado', 'wind'], desc: 'Pushes enemies away' },
  wave: { name: 'Tidal Wave', mp: 8, pow: 1.7, line: 120, wide: 34, push: 220, step: 'wave', cast: 'cast_sea', sound: 'splash', icon: ['wave', 'sea'], desc: 'A wave rolls ahead and sweeps enemies along' },
  mist: { name: 'Poison Mist', mp: 8, pow: 0.45, aim: 52, zone: { time: 4, every: 0.7 }, push: 0, big: 'mist', cast: 'cast_venom', sound: 'dark', icon: ['mist', 'venom'], desc: 'A poison cloud stays where the enemy stands' },
  vortex: { name: 'Dark Vortex', mp: 9, pow: 1.2, area: 86, push: -230, slow: 1.5, big: 'vortex', sound: 'dark', icon: ['vortex', 'dark'], desc: 'Pulls enemies in toward you' },
  drain: { name: 'Life Drain', mp: 7, pow: 1.9, near: 1, drain: 0.5, link: 'soul', hit: 'bite', cast: 'cast_dark', sound: 'dark', icon: ['drain', 'blood'], desc: 'Half of the damage comes back as HP' },
  holy: { name: 'Light pillar', mp: 12, pow: 3, area: 70, big: 'judgement', hit: 'sparkle', sound: 'warp', icon: ['light', 'holy'], desc: 'Calls down light over a wide area' },
  spin: { name: 'Spinning Slash', mp: 4, pow: 1.4, phys: true, area: 52, push: 150, big: 'spin', hit: 'hit', sound: 'swing', icon: ['spin', 'blade'], desc: 'Cuts all around you. Uses attack' },
  dash: { name: 'Dash Strike', mp: 5, pow: 1.9, phys: true, dash: 84, hit: 'cross', sound: 'swing', icon: ['dash', 'blade'], desc: 'Runs through enemies and cuts them. Uses attack' },
  blink: { name: 'Blink', mp: 3, blink: 84, big: 'blink', sound: 'blink', icon: ['blink', 'dark'], desc: 'Slips ahead in an instant, unharmed' },
  lull: { name: 'Lullaby', mp: 7, area: 84, sleep: 5, big: 'lullaby', sound: 'lull', icon: ['song', 'dream'], desc: 'Nearby enemies sleep until they are hit' },
  heal: { name: 'Heal', mp: 5, heal: 1.8, party: true, big: 'bloom', cast: 'cast_life', sound: 'heal', icon: ['cross', 'life'], desc: 'Restores HP' },
  regen: { name: 'Spring Rain', mp: 7, buff: { time: 10, regen: 0.35 }, party: true, big: 'spring_rain', cast: 'cast_life', sound: 'heal', icon: ['sprout', 'life'], desc: 'Restores HP little by little for 10 seconds' },
  guard: { name: 'Barrier', mp: 8, buff: { time: 14, guard: 2.5 }, big: 'barrier', cast: 'cast_ice', sound: 'guard', icon: ['dome', 'ice'], desc: 'Takes damage for you until it breaks' },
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
  const t = Math.max(0.3, look, s.zone ? s.zone.time : 0, s.buff ? s.buff.time || 0 : 0, 2 * Math.max(s.freeze || 0, s.stun || 0, s.sleep || 0), s.pow >= 2 ? s.pow : 0, s.heal || s.blink ? 2 : 0, s.dash ? 1 : 0); return Math.ceil(t * 10 - 1e-6) / 10;
}
function makeSkills(D, E) {
  const Q = [], DIR = [[0, 1], [0, -1], [1, 0], [-1, 0]], later = (t, f) => t > 0 ? Q.push({ t, f }) : f();
  const near = (x, y, r) => E.mons().map(m => [Math.hypot(m.x - x, m.y - y), m]).filter(q => q[0] < r).sort((a, b) => a[0] - b[0]);
  const ahead = (u, d, r) => { for (const [k, m] of near(u.x, u.y, r)) if (k < 16 || ((m.x - u.x) * d[0] + (m.y - u.y) * d[1]) / k > 0.5) return m; return null; };
  const KIND = ['freeze', 'stun', 'sleep', 'slow'];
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
      if (s.dash || s.blink) { const L = s.dash || s.blink; let n = 0; while (n < L && E.free(X + d[0] * (n + 4), Y + d[1] * (n + 4))) n += 4; const T = s.dash ? 0.2 : 0.12; if (s.big) { E.fx(s.big, X, Y - 14); E.fx(s.big, X + d[0] * n, Y + d[1] * n - 14, { late: T }); } E.go(u, s, d[0], d[1], n, T); if (s.pow) { const seen = new Set(); for (let i = 0; i <= 6; i++) later(T * i / 6, () => { const x = X + d[0] * n * i / 6, y = Y + d[1] * n * i / 6; for (const [, m] of near(x, y, 26)) if (!seen.has(m)) { seen.add(m); strike(u, s, m, X - d[0] * 20, Y - d[1] * 20); } }); } return; }
      if (s.line) { const seen = new Set(), st = 20; /* 0은 내 자리: 벽에 붙어 있어도 맞닿은 적에게는 닿는다 */ for (let i = 0; i * st <= s.line; i++) { const x = X + d[0] * i * st, y = Y + d[1] * i * st; if (i && E.wall(x, y)) break; later(Math.max(0, i - 1) * 0.07, () => { if (i) E.fx(s.step || s.fx, x, y - 14); for (const [, m] of near(x, y, s.wide || 22)) if (!seen.has(m)) { seen.add(m); strike(u, s, m, x - d[0] * 30, y - d[1] * 30); } }); } return; }
      if (s.chain) { let x = X, y = Y - 14, r = 120, m = ahead(u, d, r) || (near(X, Y, r)[0] || [])[1]; if (!m) { E.fx(s.hit, X + d[0] * 26, Y - 14 + d[1] * 22); return; } const seen = new Set(); for (let i = 0; m && i < s.chain; i++) { seen.add(m); const q = m, x0 = x, y0 = y; later(i * 0.09, () => { if (s.link) E.fx(s.link, x0, y0, { to: q }); strike(u, s, q, x0, y0); }); x = m.x; y = m.y - 14; m = (near(m.x, m.y, 78).find(e => !seen.has(e[1])) || [])[1]; } return; }
      let cx = X, cy = Y, r = s.area || 110; if (s.aim) { const m = ahead(u, d, 130); r = s.aim; cx = m ? m.x : X + d[0] * 58; cy = m ? m.y : Y + d[1] * 52; }
      const once = () => { let L = near(cx, cy, r); if (s.near) { L = L.slice(0, s.near); if (!L.length && s.hit) E.fx(s.hit, X + d[0] * 30, Y - 14 + d[1] * 26); } if (s.fx && !s.big) { if (!L.length) E.fx(s.fx, X + d[0] * 26, Y - 12 + d[1] * 20); for (const [, m] of L) E.fx(s.fx, m.x, m.y - 14); } for (const [, m] of L) { if (s.link) E.fx(s.link, m.x, m.y - 14, { to: u }); strike(u, s, m, cx, cy); } };
      if (s.zone) { const n = Math.round(s.zone.time / s.zone.every); for (let i = 0; i < n; i++) later(i * s.zone.every, () => { if (s.big) E.fx(s.big, cx, cy - 14); once(); }); } else { if (s.big) E.fx(s.big, cx, cy - 14); later(s.delay || 0, once); }
    }
  };
}
if (typeof module !== 'undefined') Object.assign(module.exports, { makeSkills, coolOf });
