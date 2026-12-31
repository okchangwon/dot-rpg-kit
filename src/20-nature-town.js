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

