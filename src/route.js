// Catmull-Rom route sampled every ~4 m. Used by the builder, the sim (range, checkpoints) and the bot.
export function sampleRoute(pts, step = 4) {
  const P = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    const len = Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]);
    const n = Math.max(1, Math.round(len / step));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const q = [];
      for (let j = 0; j < 4; j++) {
        const A = a[j] ?? 12, B = b[j] ?? 12, C = c[j] ?? 12, D = d[j] ?? 12;
        q.push(j === 3 ? B + (C - B) * t : 0.5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t2 + (3 * B - A - 3 * C + D) * t3));
      }
      out.push(q);
    }
  }
  const e = P(pts.length - 1); out.push([e[0], e[1], e[2], e[3] ?? 12]);
  let s = 0;
  out[0].s = 0;
  for (let i = 1; i < out.length; i++) { s += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1], out[i][2] - out[i - 1][2]); out[i].s = s; }
  out.length_m = s;
  return out;
}
// lo, hi: only this part of the route counts
export function nearest(route, x, y, z, hint = -1, win = 30, lo = 0, hi = route.length) {
  let best = 1e18, bi = 0;
  const a = hint < 0 ? lo : Math.max(lo, hint - win), b = hint < 0 ? hi : Math.min(hi, hint + win);
  for (let i = a; i < b; i++) {
    const r = route[i], d = (r[0] - x) ** 2 + (r[1] - y) ** 2 + (r[2] - z) ** 2;
    if (d < best) { best = d; bi = i; }
  }
  return { i: bi, d: Math.sqrt(best) };
}
export function at(route, s) {
  let i = 1; while (i < route.length - 1 && route[i].s < s) i++;
  const a = route[i - 1], b = route[i], t = Math.max(0, Math.min(1, (s - a.s) / ((b.s - a.s) || 1)));
  const p = [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1;
  return { p, d: [0, 1, 2].map(k => (b[k] - a[k]) / L), i };
}
