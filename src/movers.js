// Moving obstacles are pure functions of run time, so every run and every frame rate sees the same thing.
// Each mover yields oriented boxes: { c:[x,y,z], q:[axisX, axisY, axisZ], h:[hx,hy,hz], m: material }
const tri = t => { t = ((t % 1) + 1) % 1; return t < 0.5 ? t * 2 : 2 - t * 2; };
const ease = t => t * t * (3 - 2 * t);
const yawAxes = a => { const c = Math.cos(a), s = Math.sin(a); return [[c, 0, -s], [0, 1, 0], [s, 0, c]]; };
const LENS = new WeakMap(); // lengths along a track
// an electric arc: 2 it strikes, 1 it is about to, 0 nothing
export const arcState = (m, t) => { const u = (((t / m.period + (m.phase || 0)) % 1) + 1) % 1 * m.period; return u < m.on ? 2 : u > m.period - (m.warn ?? 0.6) ? 1 : 0; };
export function moverBoxes(m, t) {
  if (m.type === 'arc') { // a, b: its ends. Only there while it strikes
    if (arcState(m, t) < 2) return []; const d = m.a.map((v, i) => m.b[i] - v), l = Math.hypot(...d), Z = d.map(v => v / l), X = Math.abs(Z[1]) > 0.9 ? [1, 0, 0] : [Z[2] / Math.hypot(Z[0], Z[2]), 0, -Z[0] / Math.hypot(Z[0], Z[2])], Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]];
    return [{ c: m.a.map((v, i) => v + d[i] / 2), q: [X, Y, Z], h: [0.5, 0.5, l / 2], m: 29, kill: 1 }];
  }
  if (m.type === 'roll') { // boulders of radius r down a line of points, one every `gap` metres
    if (!m.L) Object.defineProperty(m, 'L', { value: m.path.slice(1).map((p, i) => Math.hypot(...p.map((v, k) => v - m.path[i][k]))) });
    const all = m.L.reduce((a, b) => a + b, 0), n = Math.ceil(all / m.gap), out = [];
    for (let i = 0; i < n; i++) {
      const s = (((t * m.speed / m.gap + i + (m.phase || 0)) % n) + n) % n * m.gap; if (s >= all) continue; let k = 0, u = s; while (k < m.L.length - 1 && u > m.L[k]) u -= m.L[k++]; u /= m.L[k];
      const a = m.path[k], b = m.path[k + 1], yaw = Math.atan2(b[0] - a[0], b[2] - a[2]), Q = yawAxes(yaw), w = s / m.r, c = Math.cos(w), z = Math.sin(w), hop = (m.hop || 0) * Math.abs(Math.sin(s * Math.PI / (m.step || 20)));
      out.push({ c: a.map((v, j) => v + (b[j] - v) * u + (j === 1 ? hop : 0)), q: [Q[0], [Q[2][0] * z, c, Q[2][2] * z], [Q[2][0] * c, -z, Q[2][2] * c]], h: [m.r * 0.74, m.r * 0.74, m.r * 0.74], m: 6, i });
    }
    return out;
  }
  if (m.type === 'slide') {
    const k = ease(Math.min(1, Math.max(0, (tri(t / m.period + (m.phase || 0)) - 0.5) * (m.snap || 1) + 0.5)));
    return [{ c: m.a.map((v, i) => v + (m.b[i] - v) * k), q: yawAxes(m.yaw || 0), h: m.size.map(v => v / 2), m: m.mat }];
  }
  if (m.type === 'spin') { // propeller: arms rotate in the plane facing `yaw`. at: arms of their own instead of equal ones, each [angle, inner radius, length, width]
    const Y = yawAxes(m.yaw || 0), out = [];
    if (m.at) {
      for (const [o, r0, l, w] of m.at) {
        const a = t * m.speed + (m.phase || 0) + o, c = Math.cos(a), s = Math.sin(a), X = m.flat ? [c, 0, s] : [Y[0][0] * c, s, Y[0][2] * c], Z = m.flat ? [0, 1, 0] : Y[2], U = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]];
        out.push({ c: m.c.map((v, k) => v + X[k] * (r0 + l / 2)), q: [X, U, Z], h: [l / 2, w / 2, m.size[2] / 2], m: m.mat });
      }
      return out;
    }
    for (let i = 0; i < m.arms; i++) {
      const a = t * m.speed + (m.phase || 0) + i * Math.PI * 2 / m.arms, c = Math.cos(a), s = Math.sin(a);
      const X = m.flat ? [c, 0, s] : [Y[0][0] * c, s, Y[0][2] * c];
      const Z = m.flat ? [0, 1, 0] : Y[2];
      const U = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]];
      const r = (m.r0 || 0) + m.size[0] / 2;
      out.push({ c: m.c.map((v, k) => v + X[k] * r), q: [X, U, Z], h: m.size.map(v => v / 2), m: m.mat });
    }
    return out;
  }
  if (m.type === 'swing' && m.parts) { // pendulum: hangs from c and swings across the way it faces. parts: [{ y: metres below c, x, z, size, mat }]
    const Y = yawAxes(m.yaw || 0), a = m.amp * Math.sin((t / m.period + (m.phase || 0)) * Math.PI * 2), c = Math.cos(a), s = Math.sin(a), X = [Y[0][0] * c, s, Y[0][2] * c], U = [-Y[0][0] * s, c, -Y[0][2] * s];
    return m.parts.map(p => ({ c: m.c.map((v, i) => v - U[i] * p.y + X[i] * (p.x || 0) + Y[2][i] * (p.z || 0)), q: [X, U, Y[2]], h: p.size.map(v => v / 2), m: p.mat }));
  }
  if (m.type === 'swing') { // without parts: a platform that hangs from c on two ropes and swings along its own x axis
    const Y = yawAxes(m.yaw || 0), a = m.amp * Math.sin((t / m.period + (m.phase || 0)) * Math.PI * 2), c = Math.cos(a), s = Math.sin(a), U = [-Y[0][0] * s, c, -Y[0][2] * s], X = [Y[0][0] * c, s, Y[0][2] * c], q = [X, U, Y[2]];
    const at = (d, z) => m.c.map((v, k) => v - U[k] * d + Y[2][k] * z), r = m.size[2] / 2 - 0.4; return [{ c: at(m.len, 0), q, h: m.size.map(v => v / 2), m: m.mat }, ...[-r, r].map(z => ({ c: at(m.len / 2, z), q, h: [0.25, m.len / 2, 0.25], m: 3 }))];
  }
  if (m.type === 'train') {
    const dx = m.b[0] - m.a[0], dy = m.b[1] - m.a[1], dz = m.b[2] - m.a[2], L = Math.hypot(dx, dy, dz);
    const f = [dx / L, dy / L, dz / L], yaw = Math.atan2(f[0], f[2]), out = [];
    const cyc = L + m.cars * m.len + (m.wait || 0);
    const head = ((t * m.speed + (m.phase || 0) * cyc) % cyc);
    for (let i = 0; i < m.cars; i++) {
      const s = head - i * m.len - m.len / 2;
      if (s < 0 || s > L) continue;
      out.push({ c: [m.a[0] + f[0] * s, m.a[1] + f[1] * s + m.h / 2, m.a[2] + f[2] * s], q: yawAxes(yaw), h: [m.w / 2, m.h / 2, m.len / 2 - 0.35], m: i ? 9 : 10 });
    }
    return out;
  }
  if (m.type === 'rail') { // carts on a closed track through the points pts, arms of them behind each other
    let C = LENS.get(m.pts); if (!C) { C = [0]; for (let i = 1; i < m.pts.length; i++) C.push(C[i - 1] + Math.hypot(...m.pts[i].map((v, k) => v - m.pts[i - 1][k]))); LENS.set(m.pts, C); }
    const len = C[C.length - 1], out = [], at = s => { s = ((s % len) + len) % len; let a = 0, b = C.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (C[c] <= s) a = c; else b = c; } const k = (s - C[a]) / (C[b] - C[a]); return m.pts[a].map((v, i) => v + (m.pts[b][i] - v) * k); };
    for (let i = 0; i < m.arms; i++) {
      const s = t * m.speed + (m.phase || 0) * len - i * m.len, a = at(s - m.size[2] * 0.4), b = at(s + m.size[2] * 0.4), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), Z = b.map((v, k) => (v - a[k]) / l), h = Math.hypot(Z[0], Z[2]), X = [Z[2] / h, 0, -Z[0] / h], Y = [Z[1] * X[2], Z[2] * X[0] - Z[0] * X[2], -Z[1] * X[0]];
      out.push({ c: a.map((v, k) => (v + b[k]) / 2 + Y[k] * m.up), q: [X, Y, Z], h: m.size.map(v => v / 2), m: m.mat });
    }
    return out;
  }
  return [];
}
