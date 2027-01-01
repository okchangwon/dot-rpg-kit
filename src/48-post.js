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
