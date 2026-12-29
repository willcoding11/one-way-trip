// Levels 31 to 40. Same rules as levels.mjs: forward is -Z, path = [x, y, z, clearance], valley = [x, floorY, z, half width].
import { noise3, fbm, ridge, smooth, lerp, clamp, sdBox } from './kit.mjs';
import fs from 'node:fs';
import { def as define, rng, valley } from './levels.mjs';
import { sampleRoute } from '../src/route.js';
import { PAINT } from '../src/themes4.js';

const names = Object.keys(PAINT), dye = n => c => { const i = names.indexOf(c); if (i < 0) throw Error(`no colour ${c}`); return n + i; }, P = dye(100), G = dye(200), CLOTH = dye(300), M = dye(400), TAU = Math.PI * 2;
// when each mover starts, so that a clean fast run meets most of them open: found by flying, tools/timing.mjs
const TIMES = new URL('./timing4.json', import.meta.url), TIMING = fs.existsSync(TIMES) ? JSON.parse(fs.readFileSync(TIMES, 'utf8')) : {};
const def = (id, o, make) => define(id, o, L => { make(L); const t = TIMING[id]; if (t?.length === L.movers.length) L.movers.forEach((m, i) => { m.phase = t[i]; }); });
const near = (L, q) => { let b = 0, d = 1e9; for (const r of L.route) { const e = q.reduce((s, v, i) => s + (v == null ? 0 : (r[i] - v) ** 2), 0); if (e < d) { d = e; b = r.s; } } return Math.round(b); };
// a block from one corner to the other
const bx = (L, a, b, mat = 1, mats) => L.box(a.map((v, i) => (v + b[i]) / 2), a.map((v, i) => Math.abs(b[i] - v)), 0, mat, mats);
const lamp = (L, x, y, z, r = 30, c = 'lamp', power = 2) => (L.lamps ??= []).push([x, y, z, r, names.indexOf(c), power].map(v => +v.toFixed(1)));
// a wall with holes. ax: the axis it stands across (0 x, 1 y, 2 z), at: where, d: how thick. rect and holes: [u0, u1, v0, v1], u and v being the other two axes in the order x, y, z. trim: a frame round every hole
const wall = (L, ax, at, d, rect, holes = [], mat = 1, trim = 0, tw = 1) => {
  const [p, q] = [0, 1, 2].filter(k => k !== ax), put = (u0, u1, v0, v1, m, e = 0) => { const a = [], b = []; a[ax] = at - d / 2 - e; b[ax] = at + d / 2 + e; a[p] = u0; b[p] = u1; a[q] = v0; b[q] = v1; bx(L, a, b, m); };
  const U = [...new Set([rect[0], rect[1], ...holes.flatMap(h => [h[0], h[1]])])].filter(v => v >= rect[0] && v <= rect[1]).sort((a, b) => a - b);
  for (let i = 0; i < U.length - 1; i++) { const m = (U[i] + U[i + 1]) / 2; let v = rect[2]; for (const h of holes.filter(h => h[0] < m && h[1] > m).sort((a, b) => a[2] - b[2])) { if (h[2] > v) put(U[i], U[i + 1], v, h[2], mat); v = Math.max(v, h[3]); } if (v < rect[3]) put(U[i], U[i + 1], v, rect[3], mat); }
  if (trim) for (const [a, b, c, e] of holes) { put(a - tw, a, c - tw, e + tw, trim, 0.4); put(b, b + tw, c - tw, e + tw, trim, 0.4); put(a, b, c - tw, c, trim, 0.4); put(a, b, e, e + tw, trim, 0.4); }
};
// arrow head on a surface: c its tip, d where it points, r its side, both as vectors; n out of the surface
const head = (L, c, d, r, n, mat, w = 4, t = 2) => { for (const s of [-1, 1]) { const q = [[0, 0], [-t, 0], [-w * 0.9 - t, s * w], [-w * 0.9, s * w]], on = h => q.map(([a, b]) => [0, 1, 2].map(k => c[k] + d[k] * a + r[k] * b + n[k] * h)); L.hexa([...on(-0.1), ...on(0.16)], mat); } };
const X = [1, 0, 0], UP = [0, 1, 0], ON = [0, 0, -1], BACK = [0, 0, 1];
// frames along a line of points: right, up and forward at every step
const frames = (pts, step = 6) => { const s = sampleRoute(pts, step); return s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], v = [0, 1, 2].map(k => b[k] - a[k]), l = Math.hypot(...v), d = v.map(q => q / l), h = Math.hypot(d[0], d[2]) || 1, R = [-d[2] / h, 0, d[0] / h], U = [R[1] * d[2] - R[2] * d[1], R[2] * d[0] - R[0] * d[2], R[0] * d[1] - R[1] * d[0]]; return { p: p.slice(0, 3), s: p.s, d, R, U, len: s.length_m }; }); };
const off = (f, x, y, z = 0) => [0, 1, 2].map(k => f.p[k] + f.R[k] * x + f.U[k] * y + f.d[k] * z);

// 31 ── a crack in the rock: no width, no floor in sight, and half way along it falls over on its side
const CRACK = [ // x, y, z, half width, how far it leans in degrees
  [0, 52, 20, 9, 0], [0, 52, -30, 7.5, 0], [6, 52, -78, 6.2, 0], [34, 52, -116, 6, 0], [74, 52, -132, 6, 0], [106, 53, -160, 6, 0], [106, 54, -202, 6, 0], [76, 55, -232, 6, 0], [34, 56, -244, 6, 0], [-2, 55, -266, 6, 20], [-26, 52, -302, 6, 62], [-58, 47, -332, 6, 84], [-98, 43, -350, 6, 84],
  [-126, 42, -384, 6, 62], [-130, 46, -428, 5.8, 20], [-108, 54, -464, 5.6, 0], [-72, 60, -484, 5.6, 0], [-50, 58, -518, 5.6, 0], [-62, 52, -556, 5.6, 0], [-98, 48, -574, 5.6, 0], [-134, 50, -596, 5.6, 0], [-140, 54, -636, 6, 0], [-138, 54, -676, 8, 0]
];
def('hairline', {
  name: 'Hairline', theme: 'slot', ceil: 44, range: 60, pad: 60, y0: -14, y1: 128, cell: 2.6, clearR: 5, simplify: 0.28,
  path: [[0, 41, 66, 4], ...CRACK.map(p => p.slice(0, 3).concat(5)), [-138, 46, -712, 6], [-138, 32.5, -738, 4]]
}, L => {
  const top = (x, z) => 102 + noise3(x * 0.012, 5, z * 0.012) * 22 + noise3(x * 0.05, 2, z * 0.05) * 5;
  L.terrain = p => (p[1] - top(p[0], p[2])) * 0.8;
  const f = frames(CRACK.map(p => p.slice(0, 3)), 7), S = sampleRoute(CRACK.map(p => [p[0], p[1], p[2], p[3]]), 7), T = sampleRoute(CRACK.map(p => [p[0], p[1], p[2], p[4]]), 7);
  f.forEach((q, i) => {
    const w = S[i][3], a = T[i][3] * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), h = lerp(62, 25, smooth(15, 70, T[i][3])), low = lerp(27, 22, smooth(15, 70, T[i][3])), R = 70, d = [q.d[0], 0, q.d[2]].map((v, _, l) => v / Math.hypot(l[0], l[2]));
    L.carve(p => {
      const x = p[0] - q.p[0], y = p[1] - q.p[1], z = p[2] - q.p[2], o = x * q.R[0] + z * q.R[2], e = Math.abs(x * d[0] + z * d[2]) - 6, n = o * c + y * s, u = y * c - o * s;
      const wob = noise3(p[0] * 0.045, p[1] * 0.07, p[2] * 0.045) * 2.6 + noise3(p[0] * 0.13, p[1] * 0.2, p[2] * 0.13) * 0.8, W = Math.min(16, w + Math.max(0, u - 16) * 0.08 + Math.max(0, Math.abs(wob) - 0.6) * Math.min(1, Math.abs(u) / 14));
      return Math.max(Math.abs(n + wob * Math.min(1, Math.abs(u) / 22) * 1.6) - W, e, u - h, -u - low - noise3(p[0] * 0.09, 1, p[2] * 0.09));
    }, [[q.p[0] - R, -14, q.p[2] - R], [q.p[0] + R, 130, q.p[2] + R]], 1.2, 0.15);
  });
  // both ends: a pothole under open sky
  const pot = (x, y, z, r, h) => L.carve(p => Math.max(Math.hypot(p[0] - x, p[2] - z) - r - noise3(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05) * 5 - Math.max(0, p[1] - y) * 0.12, y - p[1], p[1] - y - h), [[x - r - 22, y - 8, z - r - 22], [x + r + 22, y + h + 8, z + r + 22]], 2, 0.1);
  pot(0, 38, 60, 30, 100); pot(-138, 30, -730, 30, 110);
  // stones jammed between the walls: over one, under the next
  for (const [x, y, z, r] of [[52, 41, -125, 9], [108, 65, -182, 9], [56, 44, -239, 9], [-90, 71.5, -475, 9], [-52, 45, -536, 9], [-116, 61, -585, 9]]) L.solid(p => { const n = noise3(p[0] * 0.1, p[1] * 0.1, p[2] * 0.1) * 2; return Math.hypot(p[0] - x, (p[1] - y) * 1.25, p[2] - z) - r + n; }, [[x - 16, y - 14, z - 16], [x + 16, y + 14, z + 16]], 2);
  L.checkpoints = [0, near(L, [90, null, -218]), near(L, [-105, null, -467]), near(L, [-140, null, -625])];
  L.after = () => { const R = rng(5); for (let i = 0; i < 16; i++) { const a = R() * TAU, x = i % 2 ? Math.cos(a) * 22 : -138 + Math.cos(a) * 22, z = i % 2 ? 60 + Math.sin(a) * 22 : -730 + Math.sin(a) * 22; if (Math.abs(x + (i % 2 ? 0 : 138)) < 9) continue; const g = L.heightAt(x, z); if (g < 50) L.ball([x, g + 0.6, z], 1.4 + R() * 1.6, 12, 1.2, i, 7, 4); } };
});

// a skin along frames. prof(frame, i) gives a line of points [x, y, material of the piece up to the next one]; seen from the inside, with `out` also from the outside, that much further away
const quad = (L, q, mat, to, ao = 0.9) => { const u = [0, 1, 2].map(k => q[1][k] - q[0][k]), v = [0, 1, 2].map(k => q[2][k] - q[0][k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; L.face(n[0] * (to[0] - q[0][0]) + n[1] * (to[1] - q[0][1]) + n[2] * (to[2] - q[0][2]) < 0 ? [q[0], ...q.slice(1).reverse()] : q, mat, ao); };
const sweep = (L, f, prof, out = 0, skin = 3) => {
  for (let i = 0; i < f.length - 1; i++) {
    const A = prof(f[i], i), B = prof(f[i + 1], i + 1);
    for (let k = 0; k < A.length - 1; k++) {
      const m = A[k][2]; if (m == null) continue; const c = off(f[i], 0, 0, 1), at = (g = p => p) => [off(f[i], ...g(A[k])), off(f[i], ...g(A[k + 1])), off(f[i + 1], ...g(B[k + 1])), off(f[i + 1], ...g(B[k]))]; quad(L, at(p => [p[0], p[1]]), m, c);
      if (out) { const w = at(p => { const l = Math.hypot(p[0], p[1]) || 1; return [p[0] * (1 + out / l), p[1] * (1 + out / l)]; }); quad(L, w, skin, c.map((v, j) => 2 * w[0][j] - v)); }
    }
  }
};
const circle = (r, n, mat) => Array.from({ length: n + 1 }, (_, k) => [Math.cos(k / n * TAU) * r, Math.sin(k / n * TAU) * r, typeof mat === 'function' ? mat(k % n) : mat]);
// a round disc with a round hole anywhere in it, across a frame
const disc = (L, f, R, hx, hy, hr, t, mat, rim, n = 20) => {
  const pt = (a, z) => { const x = Math.cos(a), y = Math.sin(a), b = hx * x + hy * y, l = -b + Math.sqrt(b * b + R * R - hx * hx - hy * hy); return [off(f, hx + x * hr, hy + y * hr, z), off(f, hx + x * l, hy + y * l, z)]; };
  for (let k = 0; k < n; k++) {
    const a = k / n * TAU, b = (k + 1) / n * TAU, [i0, o0] = pt(a, -t / 2), [i1, o1] = pt(b, -t / 2), [i2, o2] = pt(b, t / 2), [i3, o3] = pt(a, t / 2);
    quad(L, [i0, o0, o1, i1], mat, off(f, 0, 0, -30)); quad(L, [i3, o3, o2, i2], mat, off(f, 0, 0, 30)); quad(L, [i0, i1, i2, i3], rim ?? mat, off(f, hx, hy, 0));
    if (rim != null) { const g = (a, r) => off(f, hx + Math.cos(a) * r, hy + Math.sin(a) * r, -t / 2 - 0.12); quad(L, [g(a, hr), g(a, hr + 0.8), g(b, hr + 0.8), g(b, hr)], rim, off(f, 0, 0, -30), 1); }
  }
};
// a round arch between two columns, in the plane through both. y: where it springs, h: how high it goes
const arch = (L, [x0, z0], [x1, z1], y, h, w, t, mat = 6, n = 7) => { const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, P = (a, r, s) => { const c = l / 2 - Math.cos(a) * (l / 2 + r); return [x0 + ux * c - uz * s, y + Math.sin(a) * (h + r), z0 + uz * c + ux * s]; }; for (let i = 0; i < n; i++) { const a = i / n * Math.PI, b = (i + 1) / n * Math.PI, S = w / 2; L.hexa([P(a, 0, -S), P(b, 0, -S), P(b, 0, S), P(a, 0, S), P(a, t, -S), P(b, t, -S), P(b, t, S), P(a, t, S)], mat); } };
const column = (L, x, z, r, y0, y1, mat = 1, cap = 6) => { L.cyl([x, y0, z], [x, y1, z], r, r * 0.88, mat, 10, false); L.box([x, y0 + 1, z], [r * 2.7, 2, r * 2.7], 0, cap); L.cyl([x, y1 - 2.4, z], [x, y1 - 0.6, z], r, r * 1.6, cap, 10, false); L.box([x, y1 - 0.2, z], [r * 3.3, 1.2, r * 3.3], 0, cap); };
const torch = (L, x, y, z, nx = 0, nz = 0, r = 34, c = 'lamp', p = 1.7) => { L.box([x + nx * 0.5, y - 1, z + nz * 0.5], [0.5 + Math.abs(nx) * 0.8, 0.5, 0.5 + Math.abs(nz) * 0.8], 0, 3); L.cyl([x + nx, y - 1.4, z + nz], [x + nx, y, z + nz], 0.3, 0.7, 3, 6); L.cyl([x + nx, y, z + nz], [x + nx, y + 1.7, z + nz], 0.5, 0.08, G('flame'), 6); lamp(L, x + nx * 3, y + 1, z + nz * 3, r, c, p); };

// 32 ── the water breathes: low ways are only there at ebb, and two halls take turns
def('undercroft', {
  name: 'Undercroft', theme: 'cistern', ceil: 40, range: 90, cell: 6, pad: 40, y0: -40, y1: 110, clearR: 5,
  path: [[0, 17, 30, 4], [0, 23, -8, 6], [-9, 12.5, -31, 6], [-14, 7, -50, 6], [-14, 9, -68, 6], [-4, 18, -86, 6], [14, 22, -104, 6], [14, 20, -120, 6], [14, 13, -136, 6], [14, 7, -153, 6], [14, 7, -196, 6], [14, 10, -212, 6], [0, 20, -232, 6], [-14, 22, -248, 6], [-14, 20, -264, 6], [-13, 13, -280, 5], [-12, 7, -296, 6], [-5, 7, -318, 6], [0, 7, -350, 6], [0, 7, -384, 6], [5, 11, -401, 6], [8, 22, -404, 6], [6, 32, -404, 6], [-6, 41, -404, 6], [-8, 51, -404, 6], [-5, 62, -406, 6], [0, 72, -416, 6], [0, 71, -440, 7], [0, 60, -485, 4]]
}, L => {
  const F = -8, H = 42, W = 36;
  L.after = () => {
    const hall = (z0, z1, skip) => {
      bx(L, [-W - 3, F - 2, z1], [W + 3, F, z0], 1); for (const s of [-1, 1]) bx(L, [s * W, F, z1], [s * (W + 3), H, z0], 1);
      const xs = [-35, -21, -7, 7, 21, 35]; for (const x of xs) bx(L, [x - 0.8, 34, z1], [x + 0.8, 36, z0], 6);
      for (let z = z0 - 8; z > z1 + 5; z -= 16) { for (const x of xs) if (!skip(x, z)) { column(L, x, z, 1.4, F, 24); bx(L, [x - 1.2, 24.4, z - 1.2], [x + 1.2, H, z + 1.2], 1); } for (let i = 0; i < 5; i++) if (!skip(xs[i], z) && !skip(xs[i + 1], z)) arch(L, [xs[i] + 1.6, z], [xs[i + 1] - 1.6, z], 24.4, 5.6, 2.2, 1.6); bx(L, [-W, 32, z - 1.1], [W, 34, z + 1.1], 1); }
    };
    // light wells: holes in the roof under a grating
    const roof = (z0, z1, wells) => { wall(L, 1, H + 1, 2, [-W - 3, W + 3, z1, z0], wells.map(([x, z]) => [x - 5, x + 5, z - 5, z + 5]), 1, 6); for (const [x, z] of wells) for (let i = -4; i <= 4; i += 2) { L.beam([x + i, H + 1, z - 5], [x + i, H + 1, z + 5], 0.3, 0.5, 3); L.beam([x - 5, H + 1.4, z + i], [x + 5, H + 1.4, z + i], 0.3, 0.4, 3); } };
    const free = (x, z) => L.route.some(p => Math.hypot(p[0] - x, p[2] - z) < 6.4 && p[1] < 26); hall(50, -146, (x, z) => z > 4 && Math.abs(x) < 12 || free(x, z)); hall(-172, -290, free);
    roof(50, -146, [[0, 6], [-14, -66], [14, -116]]); roof(-172, -290, [[14, -196], [-14, -260]]);
    wall(L, 2, 51, 3, [-W - 3, W + 3, F, H + 2]); bx(L, [-12.4, F, 17.5], [12.4, 12.4, 50], 1); for (const s of [-1, 1]) bx(L, [s * 12.4, F, 17.5], [s * 13.4, 13.4, 50], 6); bx(L, [-12.4, F, 16.5], [12.4, 13.2, 17.5], 6);
    // the walls between: low hole, high hole
    wall(L, 2, -44, 3, [-W, W, F, H], [[-20.5, -7.5, 0.5, 14]], 1, 6, 1.4); wall(L, 2, -110, 3, [-W, W, F, H], [[7.5, 20.5, 15, 30]], 1, 6, 1.4); wall(L, 2, -147.5, 3, [-W - 3, W + 3, F, H + 2], [[7, 21, -1, 14]], 1, 6, 1.4);
    wall(L, 2, -170.5, 3, [-W - 3, W + 3, F, H + 2], [[7, 21, -1, 14]], 1, 6, 1.4); wall(L, 2, -254, 3, [-W, W, F, H], [[-20.5, -7.5, 15, 30]], 1, 6, 1.4); wall(L, 2, -291.5, 3, [-W - 3, W + 3, F, H + 2], [[-19, -5, -1, 14]], 1, 6, 1.4);
    for (const [x, z] of [[14, -119], [-14, -263]]) { bx(L, [x - 12, F, z - 5.5], [x + 12, 13.4, z + 6], 1); bx(L, [x - 12.4, 12.8, z - 5.9], [x + 12.4, 13.6, z + 6], 6); }
    // passages: vaulted, wet to the roof at flood
    const pass = f => { sweep(L, f, () => [[-7, -9, 1], [7, -9, 1], [7, 3, 6], [5.6, 6, 6], [3, 7.6, 6], [0, 8, 6], [-3, 7.6, 6], [-5.6, 6, 6], [-7, 3, 1], [-7, -9]]); for (let i = 1; i < f.length - 1; i += 2) for (const s of [-1, 1]) { const a = off(f[i], s * 6.4, -9), b = off(f[i], s * 6.4, 4); L.beam(a, b, 1.2, 1.2, 6); } };
    pass(frames([[14, 6, -146], [14, 6, -172]], 8)); pass(frames([[-12, 6, -290], [-5, 6, -318], [0, 6, -350], [0, 6, -391]], 8));
    // the well: half landings, turn about
    const z0 = -391, z1 = -417; bx(L, [-17, F - 2, z1], [17, F, z0], 1); wall(L, 2, z0 + 1.5, 3, [-20, 20, F, 66], [[-7, 7, -2.6, 14]], 1, 6, 1.4); wall(L, 2, z1 - 1.5, 3, [-20, 20, F, 64], [], 1); for (const s of [-1, 1]) bx(L, [s * 17, F, z1], [s * 20, 66, z0], 1);
    bx(L, [-17, 23, z1], [0.5, 25, z0], 1); bx(L, [0.5, 22.6, z1], [1.3, 25.4, z0], G('amber')); bx(L, [-0.5, 44, z1], [17, 46, z0], 1); bx(L, [-1.3, 43.6, z1], [-0.5, 46.4, z0], G('amber'));
    for (const y of [12, 34, 55]) for (const s of [-1, 1]) torch(L, s * 17, y, z1 + 8, -s, 0, 30); for (const y of [18, 40, 60]) bx(L, [-17.2, y, z1 - 0.2], [17.2, y + 1, z1 + 0.5], 6);
    // the yard above
    const Y0 = 57, Y1 = 92; wall(L, 1, 63, 3, [-46, 46, -392, -360], [], 1); for (const s of [-1, 1]) bx(L, [s * 20, 60, -388], [s * 46, 66, -420], 1); bx(L, [-46, 40, -420], [46, Y0 - 2, -530], 1); wall(L, 2, -361, 3, [-48, 48, 60, Y1], [], 1); wall(L, 2, -531, 3, [-48, 48, 50, Y1], [], 1);
    for (const s of [-1, 1]) { bx(L, [s * 46, 50, -530], [s * 49, Y1, -360], 1); for (let z = -432; z > -526; z -= 14) { column(L, s * 36, z, 1.3, Y0 - 2, 70); if (z > -510) arch(L, [s * 36, z - 1.5], [s * 36, z - 12.5], 70.4, 5, 2.2, 1.5); } bx(L, [s * 34.6, 76.6, -524], [s * 46, 78, -424], 6); }
    for (const [x, y, z, nx, nz] of [[-W, 18, 30, 1, 0], [W, 18, 30, -1, 0], [-W, 18, 2, 1, 0], [W, 18, 2, -1, 0], [-23, 17, -42.5, 0, 1], [-5, 17, -42.5, 0, 1], [-W, 18, -75, 1, 0], [W, 18, -90, -1, 0], [5, 33, -108.5, 0, 1], [23, 33, -108.5, 0, 1], [5, 17, -146, 0, 1], [23, 17, -146, 0, 1], [W, 18, -200, -1, 0], [-W, 18, -210, 1, 0], [-W, 18, -235, 1, 0], [-23, 33, -252.5, 0, 1], [-5, 33, -252.5, 0, 1], [-22, 17, -290, 0, 1], [-2, 17, -290, 0, 1]]) torch(L, x, y, z, nx, nz, 40);
    for (const [x, z] of [[14, -159], [-10, -299], [-4, -322], [0, -347], [0, -372]]) { L.box([x, 13.4, z], [1.4, 0.5, 3], 0, G('amber')); lamp(L, x, 11, z, 26, 'lamp', 2); }
  };
  const tide = (z0, z1, phase) => L.movers.push({ type: 'slide', a: [0, -10, (z0 + z1) / 2], b: [0, 2, (z0 + z1) / 2], size: [2 * W, 20, z0 - z1], period: 16, phase, snap: 4, mat: 5 });
  tide(50, -171, 0.75); tide(-171, -417, 0.375);
  L.checkpoints = [0, near(L, [14, 20, -119]), near(L, [-14, 20, -264]), near(L, [-8, 50, -404])];
});

// round rooms: things on a circle about o. Angles in degrees, 0 to the right, 90 to the back, growing the way the clock runs when seen from above
const pol = (o, r, a, y) => [o[0] + Math.cos(a * TAU / 360) * r, y, o[2] + Math.sin(a * TAU / 360) * r];
// a round wall. holes: [middle, width in metres, y0, y1]
const curved = (L, o, r, th, y0, y1, a0, a1, holes, mat, trim, step = 7.5) => {
  const h = holes.map(([a, w, v0, v1]) => [a - w / 2 / r * 57.3, a + w / 2 / r * 57.3, v0, v1]), E = [a0, a1, ...h.flatMap(q => [q[0], q[1]])].filter(a => a >= a0 && a <= a1).sort((a, b) => a - b);
  const put = (a, b, u, v, m, t = th) => { const n = Math.max(1, Math.ceil((b - a) / step)); for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; L.hexa([pol(o, r - t / 2, p, u), pol(o, r + t / 2, p, u), pol(o, r + t / 2, q, u), pol(o, r - t / 2, q, u), pol(o, r - t / 2, p, v), pol(o, r + t / 2, p, v), pol(o, r + t / 2, q, v), pol(o, r - t / 2, q, v)], m); } };
  for (let i = 0; i < E.length - 1; i++) { if (E[i + 1] - E[i] < 0.01) continue; const m = (E[i] + E[i + 1]) / 2, k = h.find(q => q[0] < m && q[1] > m); if (!k) put(E[i], E[i + 1], y0, y1, mat); else { put(E[i], E[i + 1], y0, k[2], mat); put(E[i], E[i + 1], k[3], y1, mat); } }
  if (trim) for (const [a, b, u, v] of h) { const e = 1.2 / r * 57.3; put(a, a + e, u, v, trim, th + 1); put(b - e, b, u, v, trim, th + 1); put(a, b, u, u + 1.2, trim, th + 1); put(a, b, v - 1.2, v, trim, th + 1); }
};
// a flat ring, a floor or a ceiling
const plate = (L, o, r0, r1, y0, y1, a0, a1, mat, mats, step = 7.5) => { const n = Math.ceil((a1 - a0) / step); for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n; L.hexa([pol(o, r0, p, y0), pol(o, r1, p, y0), pol(o, r1, q, y0), pol(o, r0, q, y0), pol(o, r0, p, y1), pol(o, r1, p, y1), pol(o, r1, q, y1), pol(o, r0, q, y1)], mat, mats); } };
// a wall across a round corridor
const across = (L, o, r0, r1, y0, y1, a, mat) => { const d = 1.2 / ((r0 + r1) / 2) * 57.3; plate(L, o, r0, r1, y0, y1, a - d, a + d, mat); };

// 33 ── inside a clock of the heavens: two round corridors, a turning ring behind each window, planets coming the other way
def('orrery', {
  name: 'Orrery', theme: 'orrery', ceil: 45, range: 70, cell: 6, pad: 90, y0: -70, y1: 130, clearR: 6,
  path: [[-84, 11, 40, 4], [-84, 17, 0, 7], [-84, 14, -60, 7], [-84, 13, -110, 7], ...[180, 205, 230, 255, 280, 305, 330, 350].map(a => [...pol([0, 0, -150], 84, a, 13), 7]), [...pol([0, 0, -150], 80, 364, 13), 6], [...pol([0, 0, -150], 71, 378, 13), 6], [...pol([0, 0, -150], 60, 393, 13), 6], ...[410, 435, 460, 485, 510, 535, 552].map(a => [...pol([0, 0, -150], 56, a, 13), 7]), [...pol([0, 0, -150], 50, 565, 13), 6], [...pol([0, 0, -150], 41, 580, 13), 6], [...pol([0, 0, -150], 30, 600, 14), 6], ...[630, 670, 710, 750, 790, 830, 870].map((a, i) => [...pol([0, 0, -150], 25, a, 17 + i * 4.4), 6]), [-23, 47, -158, 6], [-19, 54, -172, 6], [-14, 64, -194, 6], [-4, 86, -240, 6], [0, 97, -266, 6], [0, 98, -296, 6], [0, 88, -334, 4]]
}, L => {
  const O = [0, 0, -150], H = 27, tube = [[-19.6, 52.8, -169], [-14, 64, -194], [-4, 86, -240], [-1, 93, -256]];
  L.terrain = p => { const d = Math.hypot(p[0], (p[2] + 130) * 0.85), a = Math.max(0, d - 116), n = noise3(p[0] * 0.03, 2, p[2] * 0.03) * 8 + ridge(p[0] * 0.012, 4, p[2] * 0.012, 3) * 18 * smooth(0, 60, a); return (p[1] - (-1.5 + (a > 0 ? n * smooth(0, 30, a) - a * 0.75 : 0))) * 0.7; };
  L.solid(p => Math.hypot(p[0], p[2] + 334) - lerp(44, 17, smooth(-60, 84, p[1])) + noise3(p[0] * 0.06, p[1] * 0.05, p[2] * 0.06) * 9 + Math.max(0, p[1] - 82) * 2, [[-70, -70, -404], [70, 92, -264]], 6);
  L.after = () => {
    const navy = P('navy'), gold = M('gold'), R = rng(3);
    // porch and first corridor
    for (const x of [-96.5, -71.5]) bx(L, [x - 1.5, -2, -150], [x + 1.5, H, -74], navy); bx(L, [-98, -2, -150], [-70, 0, -74], P('wood')); bx(L, [-98, H, -150], [-70, H + 3, -74], navy); wall(L, 2, -73, 3, [-101, -67, -2, H + 4], [[-93, -75, 3, 22]], 1, gold, 1.4);
    for (const x of [-102, -66]) column(L, x, -70, 1.8, -2, H, 6, gold); bx(L, [-105, H, -75], [-63, H + 5, -66], 6); for (let i = -2; i < 3; i++) L.box([-84 + i * 6, H + 2.5, -65.8], [1.6, 1.6, 0.5], Math.PI / 4 * 0, G('lamp'));
    curved(L, O, 97, 3, -2, H, 180, 396, [], navy); curved(L, O, 72, 1.6, -2, H, 180, 540, [[378, 24, 3, 22]], navy, G('amber')); across(L, O, 72, 96, 0, H, 394, navy);
    plate(L, O, 72, 97, -2, 0, 180, 396, P('wood')); plate(L, O, 72, 97, H, H + 2, 180, 396, navy);
    // second corridor, inner room
    plate(L, O, 0.5, 72, -2, 0, 0, 360, P('brown')); plate(L, O, 38, 72, H, H + 2, 0, 360, P('purple')); across(L, O, 40, 71, 0, H, 363, P('purple')); across(L, O, 40, 71, 0, H, 594, P('purple'));
    curved(L, O, 39, 1.6, -2, H + 1, 180, 540, [[578 - 360, 23, 3, 22]], P('purple'), G('amber'));
    const dome = (r, h, y, rows, n, mat, inn, skip, a0 = 0) => { for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const Q = (u, v) => pol(O, Math.cos(v / rows * Math.PI / 2) * r, a0 + u / n * 360, y + Math.sin(v / rows * Math.PI / 2) * h), q = [Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1)], c = [0, 1, 2].map(k => (q[0][k] + q[2][k]) / 2); if (skip(c)) continue; quad(L, j === rows - 1 ? q.slice(0, 3) : q, typeof mat === 'function' ? mat(i, j) : mat, inn ? [O[0], y, O[2]] : [0, 1, 2].map(k => 2 * c[k] - [O[0], y, O[2]][k])); } };
    const T = sampleRoute(tube, 4), nearT = (c, r) => T.some(t => Math.hypot(t[0] - c[0], t[1] - c[1], t[2] - c[2]) < r);
    dome(39, 44, H + 1, 14, 48, P('black'), true, c => nearT(c, 8.6)); dome(98.5, 66, H + 2, 9, 36, (i, j) => i % 3 ? P('teal') : M('bronze'), false, c => nearT(c, 11)); curved(L, O, 98, 5, H, H + 3, 0, 360, [], 6);
    curved(L, O, 97, 3, -4, H, 36, 137, [], 1); for (let a = 40; a < 400; a += 20) if (a > 200 || a < 130) L.box(pol(O, 99.6, a, H / 2 - 2), [2.4, H + 4, 3.4], -a * TAU / 360, 6);
    // stars and lines on the ceilings, ribs on the walls
    const star = (p, s, m = G('white')) => L.box(p, [s, s, s], R() * 3, m);
    for (let a = 184; a < 392; a += 15) { for (const r of [73.2, 95.2]) if (r > 80 || Math.abs(a - 378) > 12) L.box(pol(O, r, a, H / 2), [1, H, 1.6], -a * TAU / 360, gold); L.box(pol(O, 84, a, H - 0.5), [23, 1, 1.2], -a * TAU / 360, gold); }
    for (let z = -84; z > -150; z -= 16) { for (const x of [-94.5, -73.5]) bx(L, [x - 0.5, 0, z - 0.8], [x + 0.5, H, z + 0.8], gold); bx(L, [-95, H - 1, z - 0.6], [-73, H, z + 0.6], gold); }
    for (let a = 370; a < 592; a += 15) { for (const r of [41, 70.6]) if ((r > 60 || Math.abs(a - 578) > 20) && (r < 60 || Math.abs(a - 378) > 16)) L.box(pol(O, r, a, H / 2), [1, H, 1.4], -a * TAU / 360, M('bronze')); L.box(pol(O, 56, a, H - 0.5), [31, 1, 1.1], -a * TAU / 360, M('bronze')); }
    for (let i = 0; i < 90; i++) { const a = 182 + R() * 205; star(pol(O, 75 + R() * 18, a, H - 0.2), 0.3 + R() * 0.5); } for (let i = 0; i < 70; i++) star(pol(O, 43 + R() * 26, 368 + R() * 220, H - 0.2), 0.3 + R() * 0.5, G(R() < 0.3 ? 'pink' : 'white'));
    for (let i = 0; i < 170; i++) { const v = R() * 1.45 + 0.05, a = R() * 360, p = pol(O, Math.cos(v) * 38.4, a, H + 1 + Math.sin(v) * 43.2); if (!nearT(p, 9.5)) star(p, 0.25 + R() * 0.55, G(R() < 0.2 ? 'sky' : R() < 0.2 ? 'amber' : 'white')); }
    // the sun on its stand, and the frame of the great clock
    L.ball([0, 29, -150], 8.5, G('amber'), 8.5, 0, 20, 14); L.cyl([0, 0, -150], [0, 21, -150], 3, 1, gold, 12); L.cyl([0, 0, -150], [0, 2, -150], 9, 7, 3, 20); lamp(L, 0, 34, -150, 62, 'lamp', 3); lamp(L, 0, 22, -150, 55, 'orange', 2);
    for (const [r, y] of [[13, 23], [14, 34]]) curved(L, O, r, 0.5, y, y + 0.8, 0, 360, [], gold, 0, 12);
    // the telescope: in at the eyepiece, out at the lens
    const f = frames(tube, 6), n = f.length - 1; sweep(L, f, (_, i) => circle(7.5, 20, i % 4 ? P('steel') : gold), 1, M('bronze')); for (const i of [0, n]) { const q = f[i]; for (let k = 0; k < 20; k++) { const g = (a, r, z) => off(q, Math.cos(a) * r, Math.sin(a) * r, z), a = k / 20 * TAU, b = (k + 1) / 20 * TAU; L.hexa([g(a, 7.5, -1), g(b, 7.5, -1), g(b, 7.5, 1), g(a, 7.5, 1), g(a, 10, -1), g(b, 10, -1), g(b, 10, 1), g(a, 10, 1)], i ? gold : G('amber')); } }
    for (const i of [2, 5, 8]) if (f[i]) lamp(L, ...f[i].p, 26, 'sky', 1.4); L.beam([-9, 24, -231], [-5, 74, -232], 3, 3, 3); for (const s of [-1, 1]) L.beam([-4 + s * 14, 20, -246], [-3, 84, -246], 1.6, 1.6, 3);
    for (const [r, a] of [[84, 195], [84, 220], [84, 250], [84, 280], [84, 310], [84, 340], [84, 366], [84, 386]]) lamp(L, ...pol(O, r, a, 21), 40, a > 360 ? 'amber' : 'lamp', 2); for (const a of [385, 410, 440, 470, 500, 530, 560, 585]) lamp(L, ...pol(O, 56, a, 21), 40, a > 555 ? 'amber' : 'pink', 1.9); for (const z of [-86, -120]) lamp(L, -84, 21, z, 36, 'lamp', 2); for (const x of [-98, -70]) lamp(L, x, 12, -62, 30, 'lamp', 2);
  };
  // the rings: a wall that turns, with gaps
  const ring = (r, h, gaps, open, speed, phase, mat) => { const at = [], n = 6, w = (TAU / gaps - open / r) / n; for (let g = 0; g < gaps; g++) for (let i = 0; i < n; i++) at.push([g * TAU / gaps + open / 2 / r + (i + 0.5) * w, r - 0.6, 1.2, w * r + 0.35].map(v => +v.toFixed(3))); L.movers.push({ type: 'spin', flat: 1, c: [O[0], h / 2 + 0.1, O[2]], size: [0, 0, h - 0.5], at, speed, phase, mat }); };
  ring(69, H, 6, 30, 0.13, 0.05, M('gold')); ring(42.4, H, 4, 30, 0.19, 0.3, M('bronze'));
  // the planets: y, orbit, where it is at the start, speed, size, colour
  for (const [r, y, a, v, s, c, moon] of [[80, 9, 250, -0.1, 4.2, 'red'], [88, 16, 292, -0.1, 4.4, 'teal', 1], [80, 17, 334, -0.1, 4, 'violet'], [61, 9, 430, -0.13, 4.2, 'green', 1], [51, 17, 474, -0.13, 4.2, 'orange'], [61, 16, 520, -0.13, 4.4, 'blue', 1], [25, 24, 40, -0.3, 3.4, 'ice'], [25, 40, 220, -0.3, 3.4, 'crimson', 1]]) {
    const h = y < 24 ? H - y : 0, q = s * 1.55; L.movers.push({ type: 'spin', flat: 1, bare: 1, c: [O[0], y, O[2]], size: [0, 0, q], at: [[a * TAU / 360, r - q / 2, q, q]], speed: v, phase: 0, mat: P(c), skin: [[s, [r, 0, 0], P(c)], ...(moon ? [[['ring', s * 1.5], [r, 0, 0], M('gold')]] : []), ...(h ? [[[0.5, 0.5, h - s], [r, 0, (h + s) / 2], M('gold')]] : [[[r - 14, 0.4, 0.4], [14 + (r - 14) / 2, 0, 0], M('gold')]])] });
  }
  L.checkpoints = [0, near(L, [...pol(O, 84, 215, 13)]), near(L, [...pol(O, 57, 405, 13)]), near(L, [...pol(O, 28, 606, 14)])];
});

// 34 ── the play is on: through the curtain, between six painted sets that never stand still, up among the scenery and out of the round window
def('curtain-up', {
  name: 'Curtain Up', theme: 'opera', ceil: 60, range: 80, cell: 8, pad: 250, y0: -20, y1: 120, clearR: 5,
  path: [[0, 17, 40, 4], [0, 24, 2, 7], [0, 20, -36, 7], [0, 18, -60, 6], [0, 17, -84, 6], [0, 17, -108, 6], [0, 17, -132, 6], [0, 17, -156, 6], [0, 17, -180, 6], [0, 16, -204, 6], [-3, 17, -221, 6], [-10, 25, -229, 6], [-11, 32, -229, 6], [10, 42, -229, 6], [11, 49, -229, 6], [-9, 59, -229, 6], [-9, 66, -229, 6], [0, 75, -236, 6], [0, 75, -250, 6], [0, 72, -276, 7], [0, 61, -318, 4]]
}, L => {
  const red = CLOTH('crimson'), gold = M('gold'), W = 40, R = rng(8);
  L.after = () => {
    // the house
    for (const s of [-1, 1]) bx(L, [s * W, -4, 58], [s * (W + 3), 58, -62], P('crimson')); wall(L, 2, 59, 3, [-W - 3, W + 3, -4, 58], [], P('crimson')); wall(L, 1, 58, 3, [-W - 3, W + 3, -62, 60], [], P('cream')); bx(L, [-W, -6, -62], [W, -2, 60], P('brown'));
    bx(L, [-W, 11, 24], [W, 13.6, 58], P('wood')); bx(L, [-W, 9.6, 23], [W, 15.4, 24.4], P('cream')); bx(L, [-W, 14.6, 22.7], [W, 15.5, 24.6], gold); for (let x = -36; x <= 36; x += 8) { L.box([x, 12.2, 22.8], [4.6, 2.6, 0.5], 0, gold); L.box([x, 12.2, 22.5], [3.4, 1.5, 0.4], 0, P('red')); }
    for (let z = 14; z > -44; z -= 6) for (const s of [-1, 1]) { const y = -2 + (z + 44) * 0.07; bx(L, [s * 4, -2, z - 3], [s * 38, y, z + 3], P('brown')); for (let x = 7; x < 37; x += 5) { L.box([s * x, y + 1, z], [4.2, 1.2, 2], 0, P('red')); L.box([s * x, y + 2.4, z + 1.1], [4.2, 3.2, 0.7], 0, P('crimson')); } }
    for (const y of [10, 23, 36]) for (const s of [-1, 1]) { bx(L, [s * 33.5, y, 22], [s * W, y + 1.2, -54], P('cream')); bx(L, [s * 33, y - 0.6, 22], [s * 34, y + 3.4, -54], P('cream')); bx(L, [s * 32.7, y + 3, 22], [s * 34.2, y + 3.7, -54], gold); for (let z = 16; z > -54; z -= 11) { L.cyl([s * 34.6, y, z], [s * 34.6, y + 13, z], 0.6, 0.5, gold, 8, false); L.box([s * 32.8, y + 1.2, z - 5.5], [0.5, 1.8, 6], 0, gold); L.box([s * 39.2, y + 6, z - 5.5], [1, 8.6, 8], 0, CLOTH('red')); L.box([s * 33.2, y + 4.8, z], [0.7, 1.4, 0.7], 0, G('lamp')); } }
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, b = (i + 1) / 24 * TAU; for (const [r, y, m] of [[24, 55.6, gold], [15, 55.2, P('sky')]]) L.hexa([[Math.cos(a) * r, y, -18 + Math.sin(a) * r], [Math.cos(b) * r, y, -18 + Math.sin(b) * r], [Math.cos(b) * (r - 1.6), y, -18 + Math.sin(b) * (r - 1.6)], [Math.cos(a) * (r - 1.6), y, -18 + Math.sin(a) * (r - 1.6)], [Math.cos(a) * r, 56.6, -18 + Math.sin(a) * r], [Math.cos(b) * r, 56.6, -18 + Math.sin(b) * r], [Math.cos(b) * (r - 1.6), 56.6, -18 + Math.sin(b) * (r - 1.6)], [Math.cos(a) * (r - 1.6), 56.6, -18 + Math.sin(a) * (r - 1.6)]], m); }
    L.cyl([0, 47, -18], [0, 57, -18], 0.3, 0.3, gold, 6); for (const [r, y, n] of [[8, 44, 20], [5.4, 46.4, 14], [2.8, 48.6, 8]]) { curved(L, [0, 0, -18], r, 0.7, y, y + 0.7, 0, 360, [], gold, 0, 18); for (let i = 0; i < n; i++) { const p = pol([0, 0, -18], r, i / n * 360, y + 1.7); L.cyl([p[0], y + 0.7, p[2]], p, 0.3, 0.2, P('white'), 6); L.box([p[0], y + 2, p[2]], [0.7, 0.9, 0.7], 0.6, G('lamp')); } }
    // the frame of the stage
    wall(L, 2, -62, 4, [-W - 24, W + 24, -4, 62], [[-23, 23, 4, 37]], P('cream'), gold, 2); for (const s of [-1, 1]) { column(L, s * 28.6, -58, 1.8, -2, 42, P('white'), gold); for (let y = 8; y < 40; y += 8) L.box([s * 34.5, y, -59.8], [4, 5, 0.6], 0, gold); } bx(L, [-33, 42, -60], [33, 45, -55.5], gold); L.ball([0, 47, -57.5], 4, gold, 4, 0, 14, 8); for (const s of [-1, 1]) for (let i = 1; i < 6; i++) L.box([s * (4 + i * 4.4), 47 - i * 0.5, -57.5], [3.4, 3 - i * 0.3, 1.6], s * 0, gold);
    for (let x = -22; x <= 22; x += 4) L.box([x, 4.5, -57], [2.4, 1.2, 1.2], 0, G('lamp')); bx(L, [-W, -4, -64], [W, 4, -55], P('wood')); for (let x = -22; x < 23; x += 5.5) L.box([x, 36, -59.9], [5.2, 5 - Math.abs(Math.sin(x)) * 0.6, 0.6], 0, red);
    // the stage
    const S = 64, B = -212, Z = -248; bx(L, [-S, 0, Z], [S, 4, -60], P('wood')); for (const s of [-1, 1]) bx(L, [s * S, 0, Z], [s * (S + 3), 46, -60], P('black')); bx(L, [-S, 40, B], [S, 44, -60], P('black'));
    for (let i = 0; i < 6; i++) { const z = -84 - i * 24; for (const s of [-1, 1]) bx(L, [s * 27, 4, z - 3], [s * S, 40, z - 2], CLOTH('navy')); bx(L, [-S, 29, z - 3], [S, 40, z - 2], CLOTH('navy')); bx(L, [-S, 4, z - 1.4], [S, 4.2, z + 1.4], P('dark')); L.beam([-40, 38, z + 9], [40, 38, z + 9], 0.7, 0.7, 3); for (const x of [-20, -7, 7, 20]) L.box([x, 37, z + 9], [2, 1.8, 2.6], 0, G(['lamp', 'sky', 'pink'][i % 3])); lamp(L, 0, 32, z + 13, 46, ['lamp', 'ice', 'lamp', 'violet', 'amber', 'sky'][i], 2.2); lamp(L, i % 2 ? 22 : -22, 14, z + 12, 34, 'lamp', 1.6); }
    // behind it: up the tower where the scenery hangs
    wall(L, 2, Z - 1.5, 3, [-S, S, 4, 92], [[-8, 8, 67, 83]], P('brown'), gold, 1.2); for (const s of [-1, 1]) bx(L, [s * 24, 4, Z], [s * 27, 88, B], P('brown')); wall(L, 2, B + 1, 2, [-S, S, 40, 88], [], P('brown')); wall(L, 1, 88, 3, [-27, 27, Z - 3, B + 3], [], P('dark'));
    for (let y = 8; y < 88; y += 8) { for (const s of [-1, 1]) bx(L, [s * 23.4, y, Z], [s * 24, y + 0.8, B], P('wood')); if (y < 66 || y > 84) bx(L, [-24, y, Z], [24, y + 0.8, Z + 0.5], P('wood')); } for (const [y, c] of [[14, 'lamp'], [30, 'amber'], [48, 'sky'], [66, 'lamp'], [80, 'lamp']]) for (const s of [-1, 1]) { L.box([s * 23, y, -229], [1, 2, 3], 0, G(c)); lamp(L, s * 19, y, -229, 34, c, 1.8); }
    head(L, [-11, 26, Z + 0.6], UP, X, BACK, G('amber'), 4, 2); head(L, [11, 42, Z + 0.6], UP, X, BACK, G('amber'), 4, 2); head(L, [-11, 58, Z + 0.6], UP, X, BACK, G('amber'), 4, 2);
    // the roof, and the town by night
    bx(L, [-36, 30, -346], [36, 57.4, Z - 3], P('stone')); for (const s of [-1, 1]) { bx(L, [s * 36, 30, -347], [s * 38, 61, Z], 6); for (let z = -262; z > -345; z -= 12) { L.box([s * 37, 62, z], [2.6, 3, 2.6], 0, 6); L.box([s * 37, 64, z], [1.2, 1.4, 1.2], 0, G('lamp')); } lamp(L, s * 32, 66, -290, 44, 'lamp', 1.5); lamp(L, s * 32, 66, -325, 44, 'lamp', 1.5); } bx(L, [-38, 30, -349], [38, 61, -346], 6); bx(L, [-S - 3, 44, Z], [-27, 60, B], P('teal')); bx(L, [27, 44, Z], [S + 3, 60, B], P('teal'));
    for (let i = 0; i < 46; i++) { const x = (R() - 0.5) * 420, z = -390 - R() * 150, w = 14 + R() * 20, h = 26 + R() * 44; if (Math.abs(x) < 60 && z > -372) continue; bx(L, [x - w / 2, -20, z - w / 2], [x + w / 2, h, z + w / 2], P(['navy', 'dark', 'purple'][i % 3])); for (let k = 0; k < 5; k++) L.box([x + (R() - 0.5) * w * 0.8, h - 4 - R() * 24, z + w / 2 + 0.1], [1.6, 2.4, 0.3], 0, G('lamp')); }
  };
  // the curtain: open for a moment, then shut again
  const z = -61; for (const s of [-1, 1]) L.movers.push({ type: 'slide', a: [s * 13, 20.5, z], b: [s * 35, 20.5, z], size: [26, 33, 1.6], period: 9, phase: 0.2, snap: 1.7, mat: red, skin: [[[26, 33, 1.6], [0, 0, 0], red], [[26, 1.6, 2], [0, -15.4, 0], gold], [[1.2, 33, 2], [-s * 12.6, 0, 0], gold]] });
  // the sets: each a pair of painted flats with a gap that wanders. Painted shapes stand out a little on the near side
  const P2 = P, sets = [
    s => ['forest', [0, 1, 2, 3, 4, 5].flatMap(i => { const x = s * (-17 + i * 7), h = 15 + (i * 7) % 9; return [[[1.6, h, 0.5], [x, h / 2 - 13, 1], P2('brown')], ...[0, 1, 2].map(k => [[7.4 - k * 2, 5, 0.6], [x, h - 15 + k * 3.8, 1.3 + k * 0.1], P2(['green', 'forest', 'lime'][(i + k) % 3])])]; })],
    s => ['navy', [0, 1, 2, 3].flatMap(j => [[[44, 5, 0.6], [0, -10.5 + j * 5, 1.6 - j * 0.3], P2(['blue', 'teal', 'sky', 'blue'][j])], ...[0, 1, 2, 3, 4, 5, 6].map(i => [[4, 4, 0.5], [-19 + i * 6.3 + j * 2 % 4, -8 + j * 5, 1.7 - j * 0.3], P2(j === 2 ? 'white' : 'ice'), 0.785])])],
    s => ['grey', [...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [[3.2, 3.4, 1.2], [-19.5 + i * 5.6, 11, 0.6], P2('stone')]), ...[0, 1, 2, 3].flatMap(i => [[[3.4, 6.4, 0.5], [-15 + i * 10, 2, 1], P2('dark')], [[2.4, 5.2, 0.5], [-15 + i * 10, 2, 1.2], G('amber')]]), ...[-8, -3.6, 7].map(y => [[44, 0.7, 0.5], [0, y, 1], P2('dark')])]],
    s => ['purple', [0, 1, 2, 3, 4, 5, 6].flatMap(i => { const x = -18 + i * 6, y = Math.sin(i * 2.3) * 8; return [[[10, 4, 0.6], [x, y, 1], P2('violet')], [[6, 4, 0.6], [x + 1, y + 2.4, 1.2], P2('pink')], [[7, 1.4, 0.6], [x, y - 2.4, 1.3], P2('white')]]; })],
    s => ['orange', [...[0, 1, 2, 3, 4].map(i => [[60 - i * 2, 1.8, 0.4], [0, 0, 0.9 + i * 0.02], P2(i % 2 ? 'amber' : 'red'), i * 0.628]), [[13, 13, 0.6], [0, 0, 1.2], P2('gold')], [[13, 13, 0.6], [0, 0, 1.3], P2('gold'), 0.785], [[8, 8, 0.6], [0, 0, 1.5], P2('cream'), 0.4]]],
    s => ['black', [...Array.from({ length: 16 }, (_, i) => [[0.8, 0.8, 0.5], [-20 + (i * 13.7) % 41, -12 + (i * 8.3) % 25, 1], G('white'), i]), [[9, 9, 0.5], [s * -10, 4, 1], P2('cream')], [[9, 9, 0.5], [s * -10, 4, 1.1], P2('cream'), 0.785], [[7, 7, 0.5], [s * -7.6, 5.4, 1.4], P2('black'), 0.4], [[44, 5, 0.6], [0, -12, 1.2], P2('navy')]]]
  ];
  sets.forEach((f, i) => { const zz = -84 - i * 24, T = 7.6, at = 3.1 + i * 0.62, phase = (((i % 2 ? 0.75 : 0.25) - at / T) % 1 + 1) % 1; for (const s of [-1, 1]) { const [c, art] = f(s), x = s * 30.6, fit = art.filter(q => q[0][0] < 44.1 && Math.abs(q[1][0]) + q[0][0] / 2 < 22.6 || q[0][0] === 44).concat(i === 4 ? art.filter(q => q[0][0] > 44).map(q => [[Math.min(q[0][0], q[3] > 0.3 && q[3] < 2.8 ? 27 : 43.6), q[0][1], q[0][2]], ...q.slice(1)]) : []); L.movers.push({ type: 'slide', a: [x - 9.5, 17, zz], b: [x + 9.5, 17, zz], size: [44, 26, 1.4], period: T, phase: +phase.toFixed(3), mat: P(c), skin: [[[44, 26, 1.4], [0, 0, 0], P(c)], [[0.7, 26, 2], [-s * 21.9, 0, 0], G('lamp')], ...fit] }); } });
  // the scenery that hangs: from side to side
  for (const [y, p, art] of [[29, 0.1, 'moon'], [45.5, 0.6, 'cloud'], [62, 0.1, 'sun']]) L.movers.push({ type: 'slide', a: [-12, y, -229.5], b: [12, y, -229.5], size: [24, 3, 33], period: 7, phase: p, snap: 1.6, mat: P('violet'), skin: [[[24, 3, 33], [0, 0, 0], P(art === 'moon' ? 'cream' : art === 'cloud' ? 'sky' : 'amber')], [[24.4, 1, 33.4], [0, -1.2, 0], P(art === 'moon' ? 'grey' : art === 'cloud' ? 'white' : 'orange')], ...[-11.9, 11.9].map(x => [[0.8, 3.4, 33.4], [x, 0, 0], G('lamp')]), ...[-14, 14].flatMap(q => [-8, 8].map(x => [[0.25, 90, 0.25], [x, 46, q], 3]))] });
  L.checkpoints = [0, near(L, [0, 17, -72]), near(L, [0, 17, -144]), near(L, [-2, 17, -219])];
});

// 35 ── as fast as it goes, round the ring: every hole is a quarter turn further on, so the way is a corkscrew
const RING1 = [[0, 20, 0], [0, 20, -40], ...[0, 15, 30, 45, 60, 75, 90].map(a => [120 - 120 * Math.cos(a * TAU / 360), 20, -70 - 120 * Math.sin(a * TAU / 360)]), [150, 20, -190], [182, 20, -190]], RING2 = [[282, 20, -190], [306, 20, -190], ...[15, 30, 45, 60, 75, 90].map(a => [306 + 115 * Math.sin(a * TAU / 360), 20, -190 - 115 * (1 - Math.cos(a * TAU / 360))]), [421, 20, -330], [421, 20, -356]];
const RF1 = frames(RING1, 4), RF2 = frames(RING2, 4), HOLES = [[11, 90], [22, 0], [33, -90], [44, 180], [55, 90], [65, 0]].map(([i, a]) => [RF1[i], Math.cos(a * TAU / 360) * 5.4, Math.sin(a * TAU / 360) * 5.4]), FANS = [[9, 0], [20, 1], [31, 0], [42, 1], [52, 0]].map(([i, a]) => [RF2[i], a]);
def('collider', {
  name: 'Collider', theme: 'collider', ceil: 60, range: 80, cell: 10, pad: 60, y0: -40, y1: 90, clearR: 5,
  path: [[0, 14, 40, 4], [0, 21, 4, 7], [0, 20, -14, 7], ...HOLES.map(([f, x, y]) => [...off(f, x, y), 6]), [183, 20, -190, 6], [232, 20, -190, 6], [280, 20, -190, 6], ...FANS.map(([f], i) => [...off(f, Math.cos(i * 1.57 + 1.57) * 6.5, Math.sin(i * 1.57 + 1.57) * 6.5), 6]), [421, 20, -358, 6], [421, 17, -384, 6], [421, 7.5, -424, 4]]
}, L => {
  L.after = () => {
    const box = (a, b, m, holes = {}) => { for (const ax of [0, 1, 2]) { const [p, q] = [0, 1, 2].filter(k => k !== ax); for (const s of [0, 1]) { const c = s ? b : a, d = s ? 1 : -1; wall(L, ax, c[ax] + d * 1.5, 3, [a[p] - 3, b[p] + 3, a[q] - 3, b[q] + 3], holes[`${ax}${s}`] || [], Array.isArray(m) ? m[ax] : m); } } };
    // a square hole with a ring in it: the mouth of a tube
    const mouth = (f, z) => disc(L, { ...f, p: off(f, 0, 0, z) }, 18.6, 0, 0, 13, 4, P('steel'), M('gold'), 24);
    const white = P('white'), steel = P('steel');
    // the shaft where it starts
    box([-30, 0, -10], [30, 48, 62], [P('grey'), P('steel'), P('grey')], { 20: [[-13, 13, 7, 33]] }); mouth(RF1[0], -11.5 + 0); bx(L, [-14, 0, 22], [14, 7, 58], P('steel')); for (const s of [-1, 1]) { for (let z = -2; z < 60; z += 12) { bx(L, [s * 29, 0, z], [s * 30, 48, z + 1.6], P('amber')); L.box([s * 29.4, 26, z + 6.4], [0.6, 1.2, 7], 0, G('ice')); } lamp(L, s * 22, 30, 36, 50, 'white', 1.6); lamp(L, s * 20, 26, 4, 46, 'white', 1.6); } bx(L, [-30, 40, 8], [30, 43, 11], P('amber')); bx(L, [-30, 40, 44], [30, 43, 47], P('amber')); for (const s of [-1, 1]) bx(L, [s * 17, 0, 6], [s * 27, 9, 20], P(s > 0 ? 'blue' : 'red'));
    // the tubes: magnets in two colours, a line of light, a ring of light before every plate
    const tube = (f, c1, c2, from) => { sweep(L, f, (q, i) => circle(13, 24, k => k === 5 || k === 6 ? G('ice') : k === 17 || k === 18 ? P('dark') : k % 6 < 1 ? P(c2) : (i % 8) < 4 ? white : P(c1))); f.forEach((q, i) => { if (i % 4 === 0) for (let k = 0; k < 24; k++) { const g = (a, r, z) => off(q, Math.cos(a) * r, Math.sin(a) * r, z), a = k / 24 * TAU, b = (k + 1) / 24 * TAU; quad(L, [g(a, 12.5, -0.5), g(b, 12.5, -0.5), g(b, 12.5, 0.5), g(a, 12.5, 0.5)], steel, q.p); for (const z of [-0.5, 0.5]) quad(L, [g(a, 12.5, z), g(b, 12.5, z), g(b, 13, z), g(a, 13, z)], steel, off(q, 0, 0, z * 20)); } if (i % 7 === 3) lamp(L, ...off(q, 0, 6), 34, 'ice', 1.5); }); };
    tube(RF1.slice(3), 'blue', 'navy'); tube(RF2, 'crimson', 'dark');
    HOLES.forEach(([f, x, y], i) => { disc(L, f, 13.1, x, y, 6.6, 2.4, P(i % 2 ? 'blue' : 'red'), G('lime'), 24); const l = Math.hypot(x, y), d = [-x / l, -y / l]; for (const k of [1, 5]) { const c = off(f, d[0] * k, d[1] * k, -1.25), D = off({ ...f, p: [0, 0, 0] }, -d[0], -d[1]), R = off({ ...f, p: [0, 0, 0] }, d[1], -d[0]); head(L, c, D, R, f.d.map(v => -v), G('amber'), 3, 1.4); } });
    // the detector: a wheel as high as a church
    const C = [232, 20, -190], ringX = (r0, r1, x0, x1, mat, n = 16) => { for (let k = 0; k < n; k++) { const a = k / n * TAU, b = (k + 0.94) / n * TAU, g = (r, t, x) => [x, C[1] + Math.sin(t) * r, C[2] + Math.cos(t) * r]; L.hexa([g(r0, a, x0), g(r0, b, x0), g(r0, b, x1), g(r0, a, x1), g(r1, a, x0), g(r1, b, x0), g(r1, b, x1), g(r1, a, x1)], typeof mat === 'function' ? mat(k) : mat); } };
    box([184, -32, -238], [280, 72, -142], [P('grey'), P('steel'), P('steel')], { '00': [[7, 33, -203, -177]], '01': [[7, 33, -203, -177]] }); mouth(RF1.at(-1), 0.5); mouth(RF2[0], -0.5);
    ringX(8, 11, 206, 258, M('gold'), 20); ringX(11.4, 18, 212, 252, k => P(k % 2 ? 'green' : 'forest')); ringX(18.6, 27, 214, 250, k => P(k % 2 ? 'blue' : 'sky')); ringX(27.6, 38, 210, 254, k => P(k % 2 ? 'red' : 'orange'), 24); ringX(38.6, 45, 218, 246, P('steel'), 12); for (const x of [211, 253]) ringX(12, 13, x - 1, x + 1, G('lime'), 24);
    for (let k = 0; k < 12; k++) { const a = (k + 0.5) / 12 * TAU; for (const x of [208.6, 255.4]) { const g = r => [x, C[1] + Math.sin(a) * r, C[2] + Math.cos(a) * r]; L.beam(g(11), g(44), 1.6, 1.8, M('steel')); L.box(g(33), [2.6, 3, 3], 0, G(k % 3 ? 'cyan' : 'pink')); } }
    for (const s of [-1, 1]) for (const y of [-12, 14, 40]) { bx(L, [184, y, -190 + s * 47.8], [280, y + 0.6, -190 + s * 43], P('amber')); for (let x = 188; x < 280; x += 10) L.box([x, y + 2, -190 + s * 43.2], [0.4, 3.4, 0.4], 0, P('amber')); bx(L, [184, y + 3.4, -190 + s * 43], [280, y + 3.8, -190 + s * 43.4], P('amber')); } bx(L, [205, -32, -230], [259, -25, -150], P('dark'));
    for (const x of [190, 274]) for (const z of [-225, -155]) for (const y of [-8, 46]) { L.box([x, y, z], [4, 1.4, 4], 0, G('white')); lamp(L, x, y, z, 62, 'white', 1.7); } lamp(L, 220, 20, -190, 20, 'lamp', 1.5); lamp(L, 244, 20, -190, 20, 'lamp', 1.5);
    // where the beam ends
    box([385, 0, -470], [457, 48, -357], [P('grey'), P('steel'), P('grey')], { 21: [[408, 434, 7, 33]] }); mouth(RF2.at(-1), 0); bx(L, [398, 0, -466], [444, 34, -452], P('dark')); for (let r = 14; r > 2; r -= 4) L.box([421, 15, -452 + (14 - r) * 0.06], [r * 2, r * 2, 0.5], 0, r % 8 === 6 ? P('amber') : P('black')); for (const s of [-1, 1]) { for (let z = -366; z > -466; z -= 12) { bx(L, [421 + s * 35, 0, z - 1.6], [421 + s * 36, 48, z], P('amber')); L.box([421 + s * 35.4, 26, z - 6.8], [0.6, 1.2, 7], 0, G('ice')); } lamp(L, 421 + s * 24, 30, -385, 50, 'white', 1.6); lamp(L, 421 + s * 24, 30, -430, 50, 'white', 1.6); }
  };
  // shutters that cover half the tube and turn
  FANS.forEach(([f, k], i) => L.movers.push({ type: 'spin', c: f.p.map(v => +v.toFixed(2)), yaw: +Math.atan2(-f.d[0], -f.d[2]).toFixed(4), size: [0, 0, 1.6], at: [[0, 0.4, 12.6, 19]], speed: (k ? -1 : 1) * 1.25, phase: +(i * 1.1).toFixed(2), mat: 7 }));
  L.checkpoints = [0, near(L, off(RF1[32], 0, 0)), near(L, [196, 20, -190]), near(L, off(RF2[25], 0, 0))];
});
