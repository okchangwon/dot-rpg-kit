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
