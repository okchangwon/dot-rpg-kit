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
