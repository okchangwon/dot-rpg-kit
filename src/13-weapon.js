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
