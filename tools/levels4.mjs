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
  const tide = (z0, z1, phase) => L.movers.push({ type: 'slide', a: [0, -10, (z0 + z1) / 2], b: [0, 2, (z0 + z1) / 2], size: [2 * W, 20, z0 - z1], period: 12, phase, snap: 4, mat: 5 });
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
  L.solid(p => Math.hypot(p[0], p[2] + 334) - lerp(44, 17, smooth(-60, 84, p[1])) + noise3(p[0] * 0.06, p[1] * 0.05, p[2] * 0.06) * 9 + Math.max(0, p[1] - 77) * 2, [[-70, -70, -404], [70, 92, -264]], 6);
  L.after = () => {
    const navy = P('navy'), gold = M('gold'), R = rng(3);
    // porch and first corridor
    for (const x of [-96.5, -71.5]) bx(L, [x - 1.5, -2, -150], [x + 1.5, H, -74], navy); bx(L, [-98, -2, -150], [-70, 0, -74], P('wood')); bx(L, [-98, H, -150], [-70, H + 3, -74], navy); wall(L, 2, -73, 3, [-101, -67, -2, H + 4], [[-93, -75, 3, 22]], 1, gold, 1.4);
    for (const x of [-102, -66]) column(L, x, -70, 1.8, -2, H, 6, gold); bx(L, [-105, H, -75], [-63, H + 5, -66], 6); for (let i = -2; i < 3; i++) L.box([-84 + i * 6, H + 2.5, -65.8], [1.6, 1.6, 0.5], Math.PI / 4 * 0, G('lamp'));
    curved(L, O, 97, 3, -2, H, 180, 396, [], navy); curved(L, O, 72, 1.6, -2, H, 180, 540, [[377, 26, 3, 22]], navy, G('amber')); across(L, O, 72, 96, 0, H, 394, navy);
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
    // a star chart in every bay, panelling below it, inlay in the floor
    const sign = (at, col) => { const n = 5 + (R() * 3 | 0); let was = null; for (let i = 0; i < n; i++) { const p = at((i + 0.5) / n + (R() - 0.5) * 0.1, 0.2 + R() * 0.7); star(p, 0.8 + R() * 0.6, G(col)); if (was) L.beam(was, p, 0.22, 0.22, gold); was = p; } };
    const bays = (r0, r1, a0, a1, cols, glow, skip) => { let i = 0; for (let a = a0; a < a1; a += 15, i++) for (const [r, sg] of [[r0, 1], [r1, -1]]) { if (skip(r, a + 7.5)) continue; const c = P(cols[(i + (sg > 0 ? 1 : 0)) % cols.length]), e = 1.6 / r * 57.3; curved(L, O, r + sg * 0.15, 0.3, 6.5, H - 3, a + e, a + 15 - e, [], c); curved(L, O, r + sg * 0.4, 0.8, 0, 4.6, a, a + 15, [], P('wood')); curved(L, O, r + sg * 0.5, 1.1, 4.6, 5.3, a, a + 15, [], gold); sign((u, v) => pol(O, r + sg * 0.45, a + 2 + u * 11, 8 + v * 15), glow[i % glow.length]); } };
    bays(72.8, 95.5, 184, 379, ['blue', 'teal', 'navy'], ['white', 'amber', 'sky'], (r, a) => r < 80 && Math.abs(a - 378) < 19); bays(39.8, 71.2, 385, 580, ['violet', 'crimson', 'purple'], ['amber', 'white', 'pink'], (r, a) => r < 50 && Math.abs(a - 578) < 28);
    for (const [r, a, b] of [[77, 182, 394], [91, 182, 394], [47, 365, 592], [65, 365, 592]]) plate(L, O, r - 0.35, r + 0.35, 0, 0.12, a, b, gold); for (let a = 190; a < 392; a += 10) L.box(pol(O, 84, a, 0.02), [2.6, 0.2, 2.6], -a * TAU / 360 + Math.PI / 4, P(a % 20 ? 'cream' : 'blue')); for (let a = 370; a < 590; a += 14) L.box(pol(O, 56, a, 0.02), [2.8, 0.2, 2.8], -a * TAU / 360 + Math.PI / 4, P('cream'));
    for (const s of [-1, 1]) for (let z = -76; z > -146; z -= 16) { const x = -84 + s * 11.2; bx(L, [x - 0.3, 6, z - 14], [x + 0.3, H - 3, z - 2], P(s > 0 ? 'blue' : 'teal')); bx(L, [x - 0.5, 0, z - 16], [x + 0.5, 4.8, z], P('wood')); sign((u, v) => [x - s * 0.4, 8 + v * 14, z - 3 - u * 10], s > 0 ? 'amber' : 'white'); }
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
    for (let i = 0; i < 22; i++) { const y = 9 + (i >> 1) * 7.2, q = i % 2 ? 1 : -1, z = -216 - R() * 26, c = ['forest', 'blue', 'orange', 'purple', 'teal', 'cream', 'red'][i % 7]; L.box([q * 23.6, y, z], [0.6, 6, 8 + R() * 5], 0, P(c)); L.box([q * 23.3, y - 1, z], [0.5, 2.4, 5], 0, P(['lime', 'ice', 'amber', 'pink'][i % 4])); L.box([q * 23.2, y + 1.5, z + 1], [0.5, 2, 2], 0.0, P(['green', 'white', 'gold', 'violet'][i % 4])); }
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
  for (const [y, p, art] of [[29, 0.1, 'moon'], [45.5, 0.6, 'cloud'], [62, 0.1, 'sun']]) L.movers.push({ type: 'slide', a: [-12, y, -229.5], b: [12, y, -229.5], size: [24, 3, 33], period: 7, phase: p, snap: 1.6, mat: P('violet'), skin: [[[24, 3, 33], [0, 0, 0], P(art === 'moon' ? 'cream' : art === 'cloud' ? 'sky' : 'amber')], [[24.4, 1, 33.4], [0, -1.2, 0], P(art === 'moon' ? 'grey' : art === 'cloud' ? 'white' : 'orange')], ...[-11.9, 11.9].map(x => [[0.8, 3.4, 33.4], [x, 0, 0], gold]), ...[-14, 14].flatMap(q => [-8, 8].map(x => [[0.25, 90, 0.25], [x, 46, q], 3]))] });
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

// 36 ── up the great stair while the temple rolls its stones down it: they keep to one side and so do you, and in every flight you have to change over
const FLIGHT = 116, stairY = z => { const u = Math.max(0, -10 - z), i = Math.min(4, Math.floor(u / FLIGHT)), v = u - i * FLIGHT; return i > 3 ? 193.6 : i * 48.4 + Math.min(88, v) * 0.55; };
def('stone-rain', {
  name: 'Stone Rain', theme: 'temple', ceil: 24, range: 60, pad: 90, cell: 7, y0: -70, y1: 300, clearR: 4,
  path: [[0, 3, 44, 4], [3, 10, 12, 6], [9, 10, -14, 6], ...[0, 1, 2, 3].flatMap(i => { const s = i % 2 ? -1 : 1, z = -10 - i * FLIGHT, at = (x, u, h = 6.6) => [x * s, stairY(z - u) + h, z - u, 6]; return [at(9.5, 16), at(8, 32, 7.5), at(0, 50, 7.8), at(-9, 68, 8), at(-11, 84, 9), at(-11, 102, 8)]; }), [8, 201, -462, 6], [0, 203, -476, 6], [0, 203, -494, 6], [0, 196.2, -530, 4]]
}, L => {
  const T = 193.6;
  L.terrain = p => { const a = Math.abs(p[0]), g = stairY(p[2]), n = noise3(p[0] * 0.03, 1, p[2] * 0.03) * 9 + ridge(p[0] * 0.01, 3, p[2] * 0.01, 3) * 26 * smooth(50, 110, a), side = p[2] > -10 ? lerp(-3, g, smooth(10, -30, p[2])) : g; let h = side - 7 + (a > 24 ? smooth(24, 46, a) * 7 - Math.max(0, a - 40) * 0.42 + n * smooth(26, 60, a) : 0); if (p[2] > -30) h -= smooth(-32, -62, p[0]) * smooth(-30, 0, p[2]) * 44; return (p[1] - h) * 0.7; };
  L.after = () => {
    const R = rng(12), dark = P('stone'), warm = P('sand'), moss = P('moss');
    // the plaza and the stair
    bx(L, [-26, -14, -10], [26, 0, 64], 1); bx(L, [-26, -0.4, 63], [26, 8, 67], 1); bx(L, [23, 0, -10], [27, 7, 64], 1); bx(L, [-27, 0, 26], [-23, 7, 64], 1); for (const [x, z] of [[-19, 57], [19, 57], [19, 14], [-19, 30]]) { L.box([x, 3.5, z], [5, 7, 5], 0, 6); L.ball([x, 9.4, z], 2.8, warm, 2.8, 0, 8, 6); }
    for (let i = 0; i < 4; i++) {
      const z0 = -10 - i * FLIGHT, y0 = i * 48.4, s = i % 2 ? 1 : -1;
      for (let k = 0; k < 22; k++) { const y = y0 + (k + 1) * 2.2, z = z0 - k * 4; bx(L, [-19, y - 7, z - 4.2], [19, y, z], k % 2 ? 1 : 6); if (R() < 0.4) bx(L, [-19, y, z - 1.2], [-19 + R() * 9, y + 0.12, z], moss); }
      const y = y0 + 48.4, e = z0 - FLIGHT, a = z0 - 88; bx(L, [-19, y - 9, e], [19, y, a], 1); bx(L, [-17, y - 0.1, e + 2], [17, y + 0.06, a - 2], P('tan'));
      for (const q of [-1, 1]) {
        L.hexa([[q * 19, y0 - 8, z0], [q * 24, y0 - 8, z0], [q * 24, y - 8, a], [q * 19, y - 8, a], [q * 19, y0 + 10, z0], [q * 24, y0 + 10, z0], [q * 24, y + 10, a], [q * 19, y + 10, a]], 1); bx(L, [q * 19, y - 9, e], [q * 24, y + 10, a], 1);
        L.hexa([[q * 18.4, y0 + 10, z0], [q * 24.6, y0 + 10, z0], [q * 24.6, y + 10, a], [q * 18.4, y + 10, a], [q * 18.4, y0 + 11.4, z0], [q * 24.6, y0 + 11.4, z0], [q * 24.6, y + 11.4, a], [q * 18.4, y + 11.4, a]], 6); bx(L, [q * 18.4, y + 10, e], [q * 24.6, y + 11.4, a], 6);
        // painted stones along the wall
        for (let u = 6; u < 88; u += 8) L.box([q * 18.8, stairY(z0 - u) + 6, z0 - u], [0.8, 3, 3], 0, P(['red', 'teal', 'amber'][(u / 8 | 0) % 3]));
      }
      // beams across, with what grows on them
      for (let u = 12; u < 88; u += 19) { const g = stairY(z0 - u), z = z0 - u; for (const q of [-1, 1]) { L.box([q * 21.5, g + 8, z], [3.6, 17, 3.6], 0, 6); L.box([q * 21.5, g + 17, z], [5, 1.6, 5], 0, warm); } L.box([0, g + 18.6, z], [50, 2.6, 3.4], 0, 1); L.box([0, g + 18.6, z + 1.8], [30, 1.2, 0.4], 0, warm); for (let k = 0; k < 5; k++) { const x = (R() - 0.5) * 38, l = 1.5 + R() * 3; L.box([x, g + 17.4 - l / 2, z + 1.4], [0.7, l, 0.5], 0, P('green')); L.box([x + 0.8, g + 17.4 - l * 0.3, z + 1.5], [1.6, l * 0.5, 0.6], 0, P('forest')); } }
      if (i < 3) {
        // the gate at the head of the flight; the bay behind a screen; what guards it
        const g = a - 1.5; for (const q of [-1, 1]) { L.box([q * 21.5, y + 14, g], [7, 34, 6], 0, 1); L.box([q * 21.5, y + 31.6, g], [9, 2, 8], 0, 6); torch(L, q * 17.6, y + 11, g + 3.4, 0, 1, 40); } bx(L, [-18, y + 17, g - 2.5], [18, y + 30, g + 2.5], 1); bx(L, [-25, y + 30, g - 3.4], [25, y + 32, g + 3.4], 6); for (let x = -15; x < 16; x += 6) L.box([x, y + 24, g + 2.7], [4, 4, 0.7], 0, P(['red', 'amber', 'teal'][Math.abs(x / 6 | 0) % 3])); L.box([0, y + 24, g + 3], [7, 8, 1], 0, warm); for (const q of [-1, 1]) L.box([q * 1.8, y + 25, g + 3.6], [1.6, 1.6, 0.5], 0, G('amber'));
        bx(L, [s * -1.6, y, e + 1], [s * -4, y + 8, a - 7], 1); bx(L, [s * -1.2, y + 8, e + 0.6], [s * -4.4, y + 9.2, a - 6.6], 6); torch(L, s * -4.4, y + 7, e + 14, -s * -1, 0, 30); head(L, [s * 11, y + 0.05, e + 6], ON, X, UP, G('amber'), 3.4, 2);
      }
    }
    // the temple: a face, and its mouth is the door
    const z = -474, y = T; bx(L, [-30, y - 9, -548], [30, y, z + 0.1], 1); wall(L, 2, z - 2, 6, [-34, 34, y - 6, y + 46], [[-9.5, 9.5, y, y + 18], [-20, -11, y - 0.1, y + 10]], 1, warm, 1.4);
    for (const q of [-1, 1]) { L.box([q * 12, y + 32, z + 2], [11, 9, 3], 0, 6); L.box([q * 12, y + 31.4, z + 3.4], [7, 5, 1.4], 0, G('amber')); L.box([q * 12, y + 31.4, z + 4.2], [2.6, 5, 0.6], 0, P('black')); L.box([q * 12, y + 38.6, z + 3], [13, 2.6, 5], 0, 1); L.box([q * 29, y + 26, z + 1], [7, 24, 4], 0, P('red')); L.box([q * 29, y + 26, z + 3.2], [4, 20, 1], 0, warm); torch(L, q * 24, y + 10, z + 1.4, 0, 1, 40); } L.box([0, y + 27, z + 3], [6, 10, 6], 0, 6); for (let x = -8; x < 9; x += 3.2) L.box([x, y + 17, z + 1.4], [2, 3.2, 1.6], 0, P('white')); bx(L, [-37, y + 46, z - 6], [37, y + 50, z + 3], 6); for (let x = -32; x < 33; x += 8) L.box([x, y + 53, z - 1], [4, 7, 5], 0, x % 16 ? P('teal') : P('red'));
    for (const q of [-1, 1]) { bx(L, [q * 24, y, -548], [q * 28, y + 30, z - 5], 1); for (let k = 0; k < 5; k++) { column(L, q * 19, -486 - k * 13, 1.8, y, y + 28, P('red'), warm); if (k % 2) torch(L, q * 24, y + 10, -479 - k * 13, -q, 0, 40); } } bx(L, [-28, y, -549], [28, y + 30, -545], 1); bx(L, [-28, y + 28, -549], [28, y + 32, z - 5], 1); L.box([0, y + 14, -544], [16, 22, 3], 0, warm); L.box([0, y + 14, -542], [10, 14, 2], 0, M('gold')); for (const q of [-1, 1]) L.box([q * 2.6, y + 17, -540.8], [2, 2, 0.6], 0, G('teal')); lamp(L, 0, y + 20, -500, 60, 'lamp', 1.8); lamp(L, 0, y + 16, -530, 50, 'amber', 2);
    // the forest on both sides
    for (let i = 0; i < 190; i++) { const q = i % 2 ? 1 : -1, z = 60 - R() * 610, x = q * (33 + R() * R() * 70), g = L.heightAt(x, z), h = 9 + R() * 13; if (g < -60 || (z > -34 && x < 0) || Math.abs(x) < 38 && z < -462) continue; L.cyl([x, g - 2, z], [x + R() * 3, g + h, z], 1.1, 0.6, P('brown'), 5, false); L.ball([x + 1, g + h, z], 5 + R() * 4, P(['green', 'forest', 'moss', 'forest'][i % 4]), 4 + R() * 2, i, 7, 4); }
  };
  // the stones: always down the side you are not on
  const r = 4.2, way = [[-15.5, T + r, -486], [-15.5, T + r, -466]]; for (let i = 3; i >= 0; i--) { const s = i % 2 ? -1 : 1, z = -10 - i * FLIGHT, at = (x, u) => way.push([x * s, stairY(z - u) + r, z - u]); at(8, 116); at(8, 89); at(8, 60); at(-9, 41); at(-9, 1); } way.push([-26, r, 6], [-48, -6, 12], [-66, -44, 16]);
  L.movers.push({ type: 'roll', path: way.map(p => p.map(v => +v.toFixed(2))), r, gap: 62, speed: 22, phase: 0, hop: 1.6, step: 12.4 });
  L.checkpoints = [0, ...[0, 1, 2].map(i => near(L, [null, null, -10 - i * FLIGHT - 100]))];
});

// 37 ── three shafts, two lanes in each, and a lift in every lane: stay under the one that climbs, step over the one below
const H37 = 50, LANE = 6.2, shaftWay = (z, y0, n, s) => { const x = k => LANE * (k % 2 ? -s : s), p = [[x(0), y0, z + 17, 6], [x(0), y0 + 2.5, z + 4, 6], [x(0), y0 + 12, z, 5]]; for (let k = 1; k < n; k++) p.push([x(k - 1), y0 + H37 * k - 16, z, 5], [0, y0 + H37 * k, z, 6], [x(k), y0 + H37 * k + 16, z, 5]); const e = x(n - 1), t = y0 + H37 * n; return [...p, [e, t - 12, z, 5], [e, t - 2.5, z - 4, 6], [e, t, z - 17, 6]]; };
const LIFTS = [[-50, 16, 2, -1], [-110, 16 + 2 * H37, 3, 1], [-170, 16 + 5 * H37, 2, 1]];
def('going-up', {
  name: 'Going Up', theme: 'deco', ceil: 60, range: 80, cell: 10, pad: 330, y0: -40, y1: 480, clearR: 4,
  path: [[0, 3, 44, 4], [-1, 13, 12, 6], [-6, 16, -14, 6], ...shaftWay(...LIFTS[0]), ...shaftWay(...LIFTS[1]), ...shaftWay(...LIFTS[2]), [-3, 18 + 7 * H37, -208, 6], [0, 8.5 + 7 * H37, -240, 4]]
}, L => {
  const gold = M('gold'), teal = P('teal'), cream = P('cream'), blk = P('black'), navy = P('navy'), R = rng(21);
  const lane = (s, k) => (k % 2 ? -s : s);
  L.after = () => {
    // a fan of rays, the mark of the house
    const fan = (x, y, z, r, d = 1) => { for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI, c = Math.cos(a), s = Math.sin(a), n = [-s, c]; const q = [[c * 1.5 - n[0] * 0.2, s * 1.5 - n[1] * 0.2], [c * r - n[0] * 0.7, s * r - n[1] * 0.7], [c * r + n[0] * 0.7, s * r + n[1] * 0.7], [c * 1.5 + n[0] * 0.2, s * 1.5 + n[1] * 0.2]], on = h => q.map(p => [x + p[0], y + p[1], z + h * d]); L.hexa([...on(0), ...on(0.4)], i % 2 ? teal : gold); } };
    // the lobby
    bx(L, [-32, -4, -42], [32, 0, 64], P('dark')); for (let i = 0; i < 9; i++) for (let k = 0; k < 5; k++) if ((i + k) % 2) bx(L, [-28 + k * 11.2, 0, 58 - i * 11], [-16.8 + k * 11.2, 0.06, 47 - i * 11], cream); wall(L, 0, -30, 4, [-4, 42, -42, 64], [], cream); wall(L, 0, 30, 4, [-4, 42, -42, 64], [], cream); wall(L, 2, 62, 4, [-32, 32, -4, 42], [], teal); wall(L, 1, 40, 4, [-32, 32, -42, 64], [], navy);
    for (const s of [-1, 1]) for (let z = 50; z > -40; z -= 17) { bx(L, [s * 24, 0, z - 2], [s * 28, 38, z + 2], blk); bx(L, [s * 23.4, 0, z - 1], [s * 24, 38, z + 1], gold); L.box([s * 26, 1, z], [6, 2, 6], 0, gold); for (let k = 0; k < 4; k++) L.box([s * (23 - k), 37 - k * 1.2, z], [2, 5 - k, 3 - k * 0.5], 0, gold); if (z > -30) { L.box([s * 27.7, 18, z - 8.5], [0.6, 22, 5], 0, G('lamp')); for (const q of [10, 18, 26]) L.box([s * 27.5, q, z - 8.5], [0.9, 0.6, 6], 0, gold); lamp(L, s * 20, 20, z - 8.5, 40, 'lamp', 1.6); } }
    for (const z of [36, 4]) { L.cyl([0, 30, z], [0, 39, z], 0.4, 0.4, gold, 6); for (const [r, y] of [[8, 34], [5.4, 32], [2.8, 30]]) L.cyl([0, y, z], [0, y + 1.6, z], r * 0.8, r, r > 5 && r < 6 ? gold : G('lamp'), 12); }
    for (const [z, y0, n, s] of LIFTS) {
      const lo = y0 - 24, hi = y0 + H37 * n + 26, x0 = LANE * s, xe = LANE * lane(s, n - 1), t = y0 + H37 * n, hole = (x, y) => [x - 5.4, x + 5.4, y - 8, y + 8];
      wall(L, 2, z + 9, 2, [-30, 30, lo, hi], [hole(x0, y0)], navy, gold, 1.2); wall(L, 2, z - 9, 2, [-30, 30, lo, hi], [hole(xe, t)], navy, gold, 1.2); for (const q of [-1, 1]) wall(L, 0, q * 13.2, 3, [lo, hi, z - 9, z + 9], [], P('brown')); bx(L, [-15, lo - 3, z - 9], [15, lo, z + 9], blk); bx(L, [-15, hi, z - 9], [15, hi + 3, z + 9], blk);
      // between the lanes: shut but for the crossings
      wall(L, 0, 0, 1.4, [lo, hi, z - 8, z + 8], Array.from({ length: n - 1 }, (_, i) => [y0 + H37 * (i + 1) - 12, y0 + H37 * (i + 1) + 12, z - 8, z + 8]), teal, gold, 0.8);
      for (let k = 0; k < n; k++) {
        const x = LANE * lane(s, k), a = y0 + H37 * k - 23, b = y0 + H37 * (k + 1) + 23; if (k < 2 && a > lo + 4) bx(L, [x - 5.5, lo, z - 8], [x + 5.5, a, z + 8], blk); if (b < hi - 4) { const top = k + 2 < n ? y0 + H37 * (k + 2) - 24 : hi; bx(L, [x - 5.5, b, z - 8], [x + 5.5, top, z + 8], blk); }
        // rails, floors, numbers of light on the back wall
        for (const q of [-1, 1]) bx(L, [x + q * 4.9, a, z - 8], [x + q * 5.5, b, z - 7.2], gold); for (let y = a + 4; y < b; y += 10) { const door = Math.abs(y - t) < 14 && x === xe; if (!door) { bx(L, [x - 3.4, y - 3, z - 7.9], [x + 3.4, y + 3.4, z - 7.5], P('bronze')); L.box([x, y + 0.2, z - 7.4], [0.4, 6.4, 0.3], 0, gold); L.box([x, y + 4.4, z - 7.4], [3, 0.8, 0.5], 0, G(k % 2 ? 'sky' : 'lamp')); } L.box([x + (x > 0 ? 1 : -1) * 5.2, y, z], [0.4, 1, 9], 0, G(k % 2 ? 'sky' : 'lamp')); }
        const go = y0 + H37 * k + 20; if (k < n - 1) head(L, [x + 3.4 * (x > 0 ? -1 : 1), y0 + H37 * (k + 1) + 0.5, z - 7.3], [x > 0 ? -1 : 1, 0, 0], UP, BACK, G('amber'), 3.2, 1.6); lamp(L, x, go - 8, z + 3, 32, k % 2 ? 'sky' : 'lamp', 1.8); lamp(L, x, go + 12, z + 3, 32, k % 2 ? 'sky' : 'lamp', 1.8);
      }
      fan(x0, y0 + 10.5, z + 10.2, 7);
    }
    // the halls between: a place to breathe, high above the town
    for (const [i, x] of [[0, 7], [1, 7]]) { const [z, y0, n] = LIFTS[i], y = y0 + H37 * n, a = z - 10, b = z - 50; bx(L, [-30, y - 12, b], [30, y - 8, a], blk); bx(L, [-22, y - 8, b], [24, y - 7.9, a], P(i ? 'purple' : 'red')); bx(L, [-30, y + 14, b], [30, y + 18, a], cream); for (const s of [-1, 1]) { wall(L, 0, s * 28, 3, [y - 12, y + 18, b, a], [[y - 4, y + 11, b + 5, b + 16], [y - 4, y + 11, b + 22, b + 34]], cream, gold, 0.8); for (const q of [-9.5, 9.5]) bx(L, [s * 24 - 1, y - 8, (a + b) / 2 + q * 2 - 1], [s * 24 + 1, y + 14, (a + b) / 2 + q * 2 + 1], gold); L.box([s * 22, y - 6, (a + b) / 2], [4, 4, 4], 0, gold); L.ball([s * 22, y - 1, (a + b) / 2], 3.4, P('green'), 4, i, 8, 5); lamp(L, s * 14, y + 6, (a + b) / 2, 42, 'lamp', 1.8); } for (let k = 0; k < 3; k++) L.box([0, y + 13.6, b + 8 + k * 12], [34 - k * 0, 0.8, 3], 0, G('lamp')); }
    // the crown of the tower
    const y = 16 + 7 * H37, z0 = -180; bx(L, [-26, y - 40, -262], [26, y - 10.2, z0], navy); bx(L, [-26, y - 10.2, -262], [26, y - 10, z0], P('dark')); for (const s of [-1, 1]) { bx(L, [s * 24, y - 10, -262], [s * 26, y - 6, z0], cream); bx(L, [s * 23.6, y - 6, -262], [s * 26.4, y - 5.2, z0], gold); for (let z = -190; z > -262; z -= 14) { L.box([s * 25, y - 3, z], [1.6, 4.4, 1.6], 0, gold); L.box([s * 25, y, z], [2.2, 2.2, 2.2], 0, G('lamp')); } lamp(L, s * 20, y, -205, 44, 'lamp', 1.5); lamp(L, s * 20, y, -240, 44, 'lamp', 1.5); } bx(L, [-26, y - 10, -264], [26, y - 6, -262], cream);
    for (let k = 0; k < 6; k++) { const w = 30 - k * 5; bx(L, [-w, y + 24 + k * 9, -170 - w * 0.6], [w, y + 33 + k * 9, -170 + w * 0.6], k % 2 ? gold : cream); } L.cyl([0, y + 78, -170], [0, y + 116, -170], 2, 0.2, gold, 8); fan(0, y + 12, -180.2, 14, -1);
    // the tower below, seen from the terrace and through the windows, and the town
    bx(L, [-30, -40, -262], [30, y - 40, z0], navy); for (let q = 0; q < 31; q++) for (const s of [-1, 1]) L.box([s * 30.2, 10 + q * 10, -221], [0.5, 4, 70], 0, q % 3 ? G('lamp') : gold);
    for (let i = 0; i < 110; i++) { const a = R() * TAU, d = 120 + R() * 190, x = Math.cos(a) * d, z = -130 + Math.sin(a) * d * 0.9, w = 12 + R() * 14, h = 60 + R() * 200 * (1 - d / 420); if (z > 20 && Math.abs(x) < 50) continue; const c = P(['navy', 'purple', 'dark', 'brown'][i % 4]); L.box([x, h / 2 - 40, z], [w * 2, h + 0, w * 2], 0, c); L.box([x, h - 36, z], [w * 1.3, 12, w * 1.3], 0, c); L.box([x, h - 27, z], [w * 0.6, 12, w * 0.6], 0, i % 3 ? c : gold); for (let k = 0; k < 7; k++) { const yy = h - 44 - R() * h * 0.7; L.box([x, yy, z], R() < 0.5 ? [w * 2 + 0.4, 2, w * (0.4 + R())] : [w * (0.4 + R()), 2, w * 2 + 0.4], 0, G('lamp')); } }
  };
  // the lifts
  let j = 0; for (const [z, y0, n, s] of LIFTS) for (let k = 0; k < n; k++) { const x = LANE * lane(s, k), c = ['red', 'teal', 'purple'][j % 3], S = [9.8, 9, 13]; L.movers.push({ type: 'slide', a: [x, y0 + H37 * k - 17.4, z], b: [x, y0 + H37 * (k + 1) + 17.4, z], size: S, period: 14, phase: +((0.3 + j * 0.37) % 1).toFixed(2), snap: 2.6, mat: P(c), skin: [[S, [0, 0, 0], P(c)], [[10.2, 1, 13.4], [0, 4.4, 0], gold], [[10.2, 1, 13.4], [0, -4.4, 0], gold], [[4, 0.6, 5], [0, -4.8, 0], G('lamp')], [[4, 0.6, 5], [0, 4.8, 0], G('amber')], ...[-3, 0, 3].map(q => [[2, 5.6, 0.4], [q, 0, 6.6], G('lamp')]), ...[-1, 1].map(q => [[0.3, 60, 0.3], [q * 4.3, 34, -6.8], 3])] }); j++; }
  L.checkpoints = [0, near(L, [6, 16 + 2 * H37, -80]), near(L, [6, 16 + 5 * H37, -140])];
});

// 38 ── the switchyard in a storm: every gate strikes on the beat, and at the right speed the beat is yours
const WIRE = [[0, 11, -246], [0, 5, -285], [14, -3, -325], [48, -8, -352], [92, -8, -366], [128, -6, -390], [146, -2, -428], [148, 2, -474]], WF = frames(WIRE, 5), YARD = [[-7, -34], [7, -84], [-7, -134], [7, -184]], MASTS = [[154, 8, -530], [142, 11, -584], [154, 9, -638], [142, 11, -692]];
def('live-wire', {
  name: 'Live Wire', theme: 'storm', ceil: 22, range: 60, pad: 110, cell: 7, y0: -70, y1: 120, clearR: 5,
  path: [[0, 3, 44, 4], [0, 11, 12, 6], ...YARD.map(([x, z]) => [x, 12, z, 6]), [0, 12, -226, 6], ...WIRE.map(p => [...p, 6]), ...MASTS.map(p => [...p, 6]), [148, 10, -738, 6], [148, 2.6, -786, 4]]
}, L => {
  const conc = P('grey'), dark = P('dark'), amber = P('amber'), steel = P('steel');
  L.terrain = p => { const x = p[0], z = p[2], n = noise3(x * 0.02, 1, z * 0.02) * 14 + ridge(x * 0.009, 3, z * 0.009, 3) * 46; const da = Math.max(Math.abs(x) - 40, z - 90, -236 - z, 0), db = Math.max(Math.abs(x - 148) - 34, z + 730, -850 - z, 0); const d = Math.min(da, db); let h = d <= 0 ? -3 : -3 + smooth(0, 60, d) * (12 + n); const g = Math.min(smooth(-486, -512, z), smooth(-726, -708, z)) * smooth(-20, 30, x); h = lerp(h, -58 + noise3(x * 0.05, 4, z * 0.05) * 6 + Math.max(0, Math.abs(x - 148) - 70) * 0.7, g); return (p[1] - h) * 0.7; };
  // the hill the cable tunnel goes through
  L.solid(p => { const x = p[0], z = p[2]; return Math.max(p[1] - 26 - noise3(x * 0.03, 2, z * 0.03) * 14, sdBox(p, [76, -20, -366], [118, 60, 100]) + noise3(x * 0.04, p[1] * 0.04, z * 0.04) * 8); }, [[-70, -70, -484], [214, 62, -246]], 6); L.bore([...WIRE, [148, 4, -506]], 13.6, 1, 0);
  // a stack of saucers; what hums; a mast
  const stack = (x, y, z, h, r = 1.1, m = P('brown')) => { L.cyl([x, y, z], [x, y + h, z], r * 0.45, r * 0.45, m, 6, false); for (let q = 0.5; q < h; q += 1.1) L.cyl([x, y + q, z], [x, y + q + 0.5, z], r, r * 0.6, m, 8); };
  const trafo = (x, z, s = 1) => { L.box([x, 5, z], [9, 9, 12], 0, P('teal')); for (let k = -5; k <= 5; k++) L.box([x - s * 5.4, 5, z + k * 1.05], [2, 7, 0.5], 0, steel); L.cyl([x, 11, z - 6], [x, 11, z + 6], 1.8, 1.8, P('steel'), 10); L.box([x, 0.4, z], [13, 0.8, 16], 0, 1); for (const k of [-3.6, 0, 3.6]) { stack(x + s * 1.8, 9.5, z + k, 6); L.ball([x + s * 1.8, 16, z + k], 0.8, M('silver' in PAINT ? 'silver' : 'steel'), 0.8, 0, 6, 4); } L.box([x + s * 4.7, 6, z], [0.3, 3, 3], 0, amber); L.box([x + s * 4.9, 6, z], [0.2, 1.8, 0.5], 0.3, P('black')); };
  // a lattice leg
  const leg = (a, b, w0, w1, n = 6) => { const at = (t, i) => { const w = lerp(w0, w1, t) / 2, c = a.map((v, k) => lerp(v, b[k], t)); return [c[0] + (i === 0 || i === 3 ? -w : w), c[1], c[2] + (i < 2 ? -w : w)]; }; for (let i = 0; i < 4; i++) { L.beam(at(0, i), at(1, i), 0.7, 0.7, steel); for (let k = 0; k < n; k++) { L.beam(at(k / n, i), at((k + 1) / n, (i + 1) % 4), 0.4, 0.4, steel); if (k) L.beam(at(k / n, i), at(k / n, (i + 1) % 4), 0.4, 0.4, steel); } } };
  L.after = () => {
    bx(L, [-30, -4, -240], [30, 0, 70], 1); for (let z = 60; z > -238; z -= 12) { L.box([0, 0.05, z], [0.5, 0.1, 6], 0, amber); }
    for (const s of [-1, 1]) { bx(L, [s * 28, -3, -240], [s * 31, 26, 70], conc); bx(L, [s * 27.4, 25.4, -240], [s * 31.6, 27, 70], 1); for (let z = 64; z > -240; z -= 14) bx(L, [s * 27, 0, z - 1], [s * 28, 26, z + 1], 1); for (let z = 60; z > -240; z -= 3.2) L.box([s * 29.6, 28.6, z], [0.3, 3.2, 0.3], 0, steel); for (const h of [28.4, 29.6]) L.box([s * 29.6, h, -85], [0.2, 0.2, 310], 0, steel); }
    bx(L, [-31, -3, 67], [31, 26, 70], conc); for (const s of [-1, 1]) { trafo(s * 20, 40, -s); trafo(s * 20, 8, -s); }
    // the gates of the yard: one hole each, and the sparks go across it
    YARD.forEach(([x, z], i) => {
      wall(L, 2, z, 3, [-28, 28, 0, 30], [[x - 7.5, x + 7.5, 5, 19]], conc, 7, 1.1); bx(L, [-29, 30, z - 2.4], [29, 32, z + 2.4], 1); for (const s of [-1, 1]) for (const y of [7.4, 12, 16.6]) { L.cyl([x + s * 7.4, y, z], [x + s * 6.2, y, z], 0.9, 0.5, M('gold'), 8); } for (const s of [-1, 1]) L.box([x + s * 11, 21.5, z + 1.9], [2, 2, 0.6], 0, G('sky')); L.box([-x * 1.8, 13, z + 1.7], [9, 9, 0.4], 0, amber); head(L, [-x * 1.8 + Math.sign(x) * 3.2, 13, z + 2], [Math.sign(x), 0, 0], UP, BACK, P('black'), 3.6, 2); lamp(L, x, 12, z + 6, 34, 'sky', 1.7); lamp(L, -x, 14, z + 24, 40, 'lamp', 1.4); trafo(-Math.sign(x) * 20, z - 24, Math.sign(x)); if (i < 3) for (const y of [24]) for (const q of [-18, -6, 6, 18]) L.beam([q, y, z], [q, y - 0.01, z - 50], 0.25, 0.25, P('black')); for (const q of [-18, -6, 6, 18]) stack(q, 24, z + 1.9, 4, 0.9);
    });
    // the relay house
    wall(L, 2, -238, 4, [-31, 31, -3, 34], [[-9, 9, 2, 20]], P('brown'), M('gold'), 1.2); for (const s of [-1, 1]) { L.box([s * 16, 14, -235.6], [7, 9, 0.8], 0, G('lamp')); for (const q of [-2.2, 0, 2.2]) L.box([s * 16 + q, 14, -235.1], [0.4, 9, 0.4], 0, dark); }
    // the tunnel: concrete rings, cables along the wall, coils in pairs
    const prof = i => [[-9, -8, dark], [9, -8, P('stone')], [11, -5, conc], [11, 5, P('blue')], [11, 6.4, conc], [7, 9, conc], [-7, 9, conc], [-11, 6.4, P('blue')], [-11, 5, conc], [-11, -5, P('stone')], [-9, -8]]; sweep(L, WF, (q, i) => prof(i));
    for (const y of [-2.4, -0.8, 0.8]) for (const s of [-1, 1]) for (let i = 0; i < WF.length - 1; i++) L.beam(off(WF[i], s * 10.5, y), off(WF[i + 1], s * 10.5, y), 0.7, 0.7, P(['black', 'crimson', 'black'][Math.round(y / 1.6 + 1.5)]));
    WF.forEach((q, i) => { if (i % 5 === 1) for (const s of [-1, 1]) { L.beam(off(q, s * 11, -8), off(q, s * 11, 6.6), 1.4, 1.2, steel); L.beam(off(q, s * 11, 6.4), off(q, s * 7, 9), 1.4, 1.2, steel); if (s > 0) L.beam(off(q, -7, 9), off(q, 7, 9), 1.4, 1, steel); } if (i % 6 === 3) lamp(L, ...off(q, 0, 6), 32, i % 12 === 3 ? 'lamp' : 'sky', 1.6); });
    COILS.forEach(q => { for (const s of [-1, 1]) { const b = off(q, s * 9, -8), t = off(q, s * 9, 4.4); L.cyl(b, off(q, s * 9, -6), 1.7, 1.5, dark, 10); for (let k = 0; k < 9; k++) L.cyl(off(q, s * 9, -6 + k * 1.1), off(q, s * 9, -5.3 + k * 1.1), 1.35, 1.35, M('bronze'), 10); L.ball(t, 1.8, M('gold'), 1.1, 0, 10, 6); } });
    // the way out and the bridge that is not there any more
    const e = [148, 2, -474]; wall(L, 2, -478, 5, [112, 184, -62, 34], [[137, 159, -6, 11]], conc, 7, 1.2); bx(L, [134, -9, -486], [162, -6, -470], 1);
    // masts on their own rocks: the way is between the legs
    MASTS.forEach(([x, y, z], i) => { for (const s of [-1, 1]) { leg([x + s * 13, -62, z], [x + s * 9, 40, z], 7, 3, 11); leg([x + s * 9, 34, z], [x + s * 24, 34, z], 2.6, 1.2, 3); for (const q of [13, 18, 23]) stack(x + s * q, 28, z, 5, 0.9); L.box([x + s * 8.4, y + 6, z], [2, 1, 3], 0, M('gold')); L.box([x + s * 8.4, y - 6, z], [2, 1, 3], 0, M('gold')); L.box([x + s * 13, -56, z], [12, 14, 12], 0.2, 1); L.box([x + s * 9, 41, z], [1.4, 1.4, 1.4], 0, G('red')); } L.beam([x - 10, y + 10, z], [x + 10, y + 10, z], 2.4, 1.6, 7); L.beam([x - 10, y - 9, z], [x + 10, y - 9, z], 2.4, 1.6, 7); leg([x, 40, z], [x, 56, z], 3, 0.8, 3); lamp(L, x, y + 6, z + 8, 40, 'sky', 1.7); const n = MASTS[i + 1] || [148, 10, -742]; for (const s of [-1, 1]) for (const q of [13, 18, 23]) for (let k = 0; k < 6; k++) { const f = t => [lerp(x, n[0], t) + s * q, 28 - Math.sin(t * Math.PI) * 5, lerp(z, n[2], t)]; L.beam(f(k / 6), f((k + 1) / 6), 0.3, 0.3, P('black')); } });
    // the far side
    bx(L, [120, -62, -832], [176, 0, -734], 1); bx(L, [118, -2, -735.5], [178, 0.4, -732], 7); for (const s of [-1, 1]) { bx(L, [148 + s * 26, 0, -832], [148 + s * 28, 16, -738], conc); trafo(148 + s * 19, -756, -s); trafo(148 + s * 19, -806, -s); lamp(L, 148 + s * 12, 16, -770, 50, 'lamp', 1.6); for (let z = -744; z > -830; z -= 14) bx(L, [148 + s * 25, 0, z - 1], [148 + s * 26, 16, z + 1], 1); } bx(L, [120, 0, -834], [176, 18, -830], conc); L.box([148, 10, -829.5], [16, 10, 0.8], 0, amber); L.box([148, 10, -829], [1.6, 8, 0.6], 0.0, P('black'));
  };
  const COILS = [6, 12, 18, 24, 30, 36].map(i => WF[i]).filter(Boolean), arc = (a, b, phase, on = 0.95) => L.movers.push({ type: 'arc', a: a.map(v => +v.toFixed(2)), b: b.map(v => +v.toFixed(2)), period: 2.4, on, phase: +((((phase) % 1) + 1) % 1).toFixed(3), warn: 0.55 });
  YARD.forEach(([x, z], i) => { for (const y of [7.4, 12, 16.6]) arc([x - 6.4, y, z], [x + 6.4, y, z], i * 0.5 + 0.001 * i); });
  COILS.forEach((q, i) => { arc(off(q, -8, 4.4), off(q, 8, -4.4), 0.004 + i * 0.301); arc(off(q, -8, -4.4), off(q, 8, 4.4), 0.004 + i * 0.301); });
  MASTS.forEach(([x, y, z], i) => { arc([x - 7.4, y + 6, z], [x + 7.4, y - 6, z], 0.006 + i * 0.501); arc([x - 7.4, y - 6, z], [x + 7.4, y + 6, z], 0.006 + i * 0.501); });
  L.checkpoints = [0, near(L, [0, 12, -222]), near(L, [148, 2, -474])];
});

// 39 ── three hundred metres down in one go: an ice channel that never lets you brake for long
const TRACK = [[0, 300, 70], [0, 300, 14], [0, 294, -26], [0, 278, -76], [-16, 264, -124], [-58, 251, -156], [-102, 239, -186], [-120, 226, -232], [-96, 212, -278], [-48, 200, -304], [2, 188, -330], [28, 175, -372], [30, 163, -420], ...[1, 2, 3, 4, 5, 6, 7].map(k => [78 - 48 * Math.cos(k * Math.PI / 4), 163 - k * 5.2, -420 - 48 * Math.sin(k * Math.PI / 4)]), [30, 121, -420], [30, 107, -468], [30, 96, -506]], LOWER = [[30, 80, -556], [24, 67, -596], [-6, 54, -634], [-50, 43, -656], [-88, 32, -684], [-96, 21, -730], [-78, 12, -772], [-60, 8, -812], [-56, 7, -846], [-56, 7, -900]];
const T1 = frames(TRACK, 5), T2 = frames(LOWER, 5), SLATS = [[T1, 27, 1], [T1, 91, 1], [T2, 19, 1], [T2, 28, -1], [T2, 56, 1]];
// the line: middle of the channel, and the open half at every shut one
const LINE = [[T1, 26, T1.length - 1], [T2, 0, T2.length - 14]].flatMap(([f, a, b]) => { const sl = SLATS.filter(q => q[0] === f), at = new Set(sl.map(q => q[1])); for (let i = a; i <= b; i += 5) if (!sl.some(q => Math.abs(q[1] - i) < 4)) at.add(i); return [...at].sort((x, y) => x - y).map(i => { const h = sl.find(q => q[1] === i); return [...off(f[i], h ? -h[2] * 3.6 : 0, 6.2), 5]; }); });
def('ice-run', {
  name: 'Ice Run', theme: 'luge', ceil: 15, range: 30, pad: 110, cell: 8, y0: -60, y1: 380, clearR: 4,
  path: [[0, 303, 58, 4], [0, 309, 28, 6], [0, 304, -14, 5], ...LINE, [-56, 12.6, -842, 6], [-56, 9.5, -884, 4]]
}, L => {
  const W = 8.6, ice = P('ice'), white = P('white'), red = P('red'), blue = P('blue'), wood = P('wood');
  const mid = [...T1, ...T2].filter((_, i) => i % 2 === 0);
  L.terrain = p => { let d = 1e9, y = 0; for (const q of mid) { const e = Math.hypot(p[0] - q.p[0], p[2] - q.p[2]); if (e < d - 1 || (Math.abs(e - d) < 8 && q.p[1] < y)) { d = Math.min(d, e); y = q.p[1]; } } const helix = Math.hypot(p[0] - 78, p[2] + 420) < 80 ? smooth(80, 58, Math.hypot(p[0] - 78, p[2] + 420)) : 0, gap = smooth(-502, -514, p[2]) * smooth(-558, -546, p[2]); const h = y - 5 - helix * 26 - gap * 44 + smooth(14, 80, d) * (noise3(p[0] * 0.02, 1, p[2] * 0.02) * 30 + ridge(p[0] * 0.01, 2, p[2] * 0.01, 3) * 46 + 4) + noise3(p[0] * 0.05, 5, p[2] * 0.05) * 2.5 * smooth(8, 20, d); return (p[1] - h) * 0.6; };
  L.after = () => {
    const R = rng(4), free = p => ![...T1, ...T2].some(m => m.p[1] < p[1] - 9 && Math.hypot(m.p[0] - p[0], m.p[2] - p[2]) < 15), turn = (f, i) => { const a = f[Math.max(0, i - 2)].d, b = f[Math.min(f.length - 1, i + 2)].d; return a[2] * b[0] - a[0] * b[2]; };
    // the channel: lower wall outside a straight, a lip that hangs over in a bend
    const prof = (f, i) => { const t = clamp(turn(f, i) * 3, -1, 1), l = 5 + Math.max(0, t) * 6, r = 5 + Math.max(0, -t) * 6; return [[-W - 1.6, l, null], [-W - (l > 7 ? -1.4 : 0.6), l, white], [-W, l * 0.55, ice], [-W + 2.4, 0.5, ice], [0, 0, ice], [W - 2.4, 0.5, ice], [W, r * 0.55, white], [W + (r > 7 ? -1.4 : 0.6), r, null], [W + 1.6, r, null]]; };
    for (const f of [T1.slice(T1.findIndex(q => q.p[2] < 13)), T2]) { sweep(L, f, (q, i) => prof(f, i).slice(1, -1)); sweep(L, f, (q, i) => prof(f, i).slice(1, -1).map(([x, y, m]) => [x * 1.09, y + (Math.abs(x) < W ? -1.2 : 0), m == null ? null : (i >> 1) % 6 < 1 ? red : blue])); f.forEach((q, i) => { const p = prof(f, i); for (const k of [1, 7]) { const [x, y] = p[k]; if (i < f.length - 1) { const [x2, y2] = prof(f, i + 1)[k]; L.beam(off(q, x * 1.04, y + 0.2), off(f[i + 1], x2 * 1.04, y2 + 0.2), 1.3, 0.8, i % 4 < 2 ? red : white); } if (i % 8 === 4) { L.beam(off(q, x * 1.06, y), off(q, x * 1.06, y + 4.6), 0.4, 0.4, 3); L.box(off(q, x * 0.98, y + 4.8), [1.6, 0.8, 1.6], 0, G('lamp')); } } if (i % 8 === 4) lamp(L, ...off(q, 0, 9), 34, i % 16 === 4 ? 'lamp' : 'ice', 1.35); if (i % 9 === 0) { const g = L.heightAt(q.p[0], q.p[2]); for (const s of [-1, 1]) if (g < q.p[1] - 3 && free(off(q, s * 7, 0))) L.beam(off(q, s * 7, -1), [off(q, s * 7, 0)[0], g - 6, off(q, s * 7, 0)[2]], 1.4, 1.4, wood); } }); }
    // half the channel shut: a padded wall, and an arrow to the open half
    for (const [f, i, s] of SLATS) { const q = f[i]; if (!q) continue; const g = (x, y, z) => off(q, x, y, z), b = (x0, x1, y0, y1, z0, z1, m) => L.hexa([g(x0, y0, z0), g(x1, y0, z0), g(x1, y0, z1), g(x0, y0, z1), g(x0, y1, z0), g(x1, y1, z0), g(x1, y1, z1), g(x0, y1, z1)], m), x0 = s > 0 ? 1.4 : -W - 1, x1 = s > 0 ? W + 1 : -1.4; for (let k = 0; k < 6; k++) b(x0, x1, -0.5 + k * 2.4, 1.9 + k * 2.4, -1, 1, k % 2 ? white : red); b(-W - 2, W + 2, 13.9, 15.6, -1.4, 1.4, blue); for (const k of [-1, 1]) b(k * (W + 1), k * (W + 2.4), -2, 15.6, -1.4, 1.4, blue); head(L, g(s * W * 0.5 - s * 2.4, 6.7, -1), q.R.map(v => -v * s), q.U, q.d.map(v => -v), G('amber'), 3.6, 1.8); }
    // roofs of boards over the bends
    for (const [f, a, b] of [[T1, 40, 58], [T1, 98, 136], [T2, 27, 38]]) for (let i = a; i < Math.min(b, f.length - 1); i++) { const q = f[i], n = f[i + 1]; const g = (h, x, y) => off(h, x, y); L.hexa([g(q, -W - 1.4, 14.6), g(q, W + 1.4, 14.6), g(n, W + 1.4, 14.6), g(n, -W - 1.4, 14.6), g(q, -W - 1.4, 15.6), g(q, W + 1.4, 15.6), g(n, W + 1.4, 15.6), g(n, -W - 1.4, 15.6)], i % 2 ? wood : P('tan')); if (i % 3 === 0) { for (const s of [-1, 1]) L.beam(g(q, s * (W + 1.3), 0), g(q, s * (W + 1.3), 15), 0.9, 0.9, wood); L.beam(g(q, -W, 13.9), g(q, W, 13.9), 0.9, 0.9, i % 6 ? wood : G('lamp')); } }
    // the start: a house on the ridge
    bx(L, [-20, 280, 12], [20, 300, 84], 1); bx(L, [-20, 299.5, 13], [20, 300.05, 84], ice); for (const s of [-1, 1]) { bx(L, [s * 13, 300, 14], [s * 16, 311, 84], wood); for (let z = 80; z > 16; z -= 10) L.box([s * 12.9, 306, z], [0.6, 6, 3], 0, P(['red', 'white', 'blue'][(z / 10 | 0) % 3])); lamp(L, s * 9, 312, 40, 46, 'lamp', 1.6); for (const z of [22, 56]) { L.beam([s * 15, 300, z], [s * 15, 326, z], 1.2, 1.2, 3); L.box([s * 14, 327, z], [5, 2.4, 1.6], 0, G('lamp')); } } bx(L, [-16, 300, 82], [16, 316, 85], wood); bx(L, [-15.4, 324, 21], [15.4, 330, 23], red); for (let k = -5; k < 6; k += 2) L.box([k * 2.4, 327, 23.2], [3, 3, 0.4], 0, k % 4 ? white : G('amber'));
    for (const s of [-1, 1]) L.hexa([[s * 9, 290, 14], [s * 16, 290, 14], [s * 12, 282, -30], [s * 9, 282, -30], [s * 9, 311, 14], [s * 16, 311, 14], [s * 12, 296, -30], [s * 9.4, 296, -30]].map(p => p), wood);
    // the ring in the middle stands on a tower; flags on the jump; the stadium
    const c = [78, 0, -420]; L.cyl([78, 60, -420], [78, 176, -420], 7, 5, wood, 12); L.cyl([78, 176, -420], [78, 190, -420], 11, 2, red, 12); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, y = 163 - ((k + 0) % 8) * 5.2; L.beam([78 - 6 * Math.cos(a), y - 14, -420 - 6 * Math.sin(a)], [78 - 40 * Math.cos(a), y - 2, -420 - 40 * Math.sin(a)], 1.4, 1.4, 3); const x = 78 - 60 * Math.cos(a), z = -420 - 60 * Math.sin(a); if (k && free([x, y, z])) L.beam([x, 60, z], [x, y - 1, z], 1.8, 1.8, wood); if (k) L.beam([x, y - 2, z], [78 - 48 * Math.cos(a), y - 2, -420 - 48 * Math.sin(a)], 1.4, 1.4, 3); }
    for (const [q, d] of [[T1.at(-1), 1], [T2[0], -1]]) for (const s of [-1, 1]) { L.beam(off(q, s * 11, -20), off(q, s * 11, 16), 1, 1, 3); L.box(off(q, s * 11, 13), [0.4, 5, 6], 0, d > 0 ? red : P('green')); L.box(off(q, s * 11, 17), [2, 2, 2], 0, G('amber')); }
    bx(L, [-86, -10, -924], [-26, 7, -846], 1); bx(L, [-86, 6.5, -924], [-26, 7.06, -847], ice); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { bx(L, [-56 + s * (17 + k * 3), 7, -920], [-56 + s * (20 + k * 3), 10 + k * 2, -850], k % 2 ? blue : white); for (let i = 0; i < 12; i++) if (R() < 0.8) { const z = -853 - i * 5.6; L.box([-56 + s * (18.6 + k * 3), 11.4 + k * 2, z], [1.4, 2.6, 1.6], 0, P(['red', 'amber', 'teal', 'purple', 'white', 'green'][R() * 6 | 0])); L.ball([-56 + s * (18.6 + k * 3), 13.3 + k * 2, z], 0.75, P('tan'), 0.75, 0, 6, 4); } } bx(L, [-88, 7, -927], [-24, 26, -923], blue); L.box([-56, 18, -922.6], [34, 9, 0.6], 0, red); for (const s of [-1, 1]) { L.beam([-56 + s * 15, 7, -915], [-56 + s * 15, 34, -915], 1.4, 1.4, 3); L.box([-56 + s * 14, 35, -914], [8, 4, 2], 0, G('lamp')); lamp(L, -56 + s * 12, 26, -880, 60, 'lamp', 1.7); }
    // firs
    for (let i = 0; i < 260; i++) { const q = mid[R() * mid.length | 0], s = R() < 0.5 ? -1 : 1, o = 20 + R() * 50, x = q.p[0] + q.R[0] * s * o, z = q.p[2] + q.R[2] * s * o; if (mid.some(m => Math.hypot(m.p[0] - x, m.p[2] - z) < 17) || Math.hypot(x - 78, z + 420) < 70 || (z < -838) || (z > 0 && Math.abs(x) < 26)) continue; const g = L.heightAt(x, z), h = 9 + R() * 9; if (g < -50) continue; L.cyl([x, g - 1, z], [x, g + 3, z], 0.8, 0.7, P('brown'), 5, false); for (let k = 0; k < 3; k++) L.cyl([x, g + 1.6 + k * h * 0.27, z], [x, g + 1.6 + h * (0.42 + k * 0.27), z], h * (0.32 - k * 0.075), 0.1, k === 2 ? ice : P('forest'), 6); }
  };
  L.checkpoints = [0, near(L, [-102, 245, -186]), near(L, [30, 169, -420]), near(L, [30, 114, -468]), near(L, [-50, 49, -656])];
});

// 40 ── the last castle. The crack, the breathing sea, the turning drum, the stones and the sparks, and then straight down through the middle of it
const SO = [0, 0, -320], rampY = a => 10 + (a - 60) / 360 * 26, FINS = [[205, 1], [312, -1], [420, 1], [528, -1]], walkY = z => 51 + clamp(-372 - z, 0, 160) * 0.13, crackX = z => 9 * Math.sin((z + 5) / 22) * smooth(6, -20, z) * smooth(-152, -128, z), KEEP = [0, 0, -602];
def('stormhold', {
  name: 'Stormhold', theme: 'fortress', ceil: 25, range: 70, pad: 130, cell: 6, y0: -110, y1: 150, clearR: 5,
  path: [[0, 17, 52, 4], [0, 23, 22, 6], ...[0, -20, -40, -60, -80, -100, -120, -140].map(z => [crackX(z), 21, z, 5]), [0, 11, -160, 6], [0, 6.5, -178, 6], [0, 7, -212, 6], [0, 13, -240, 6], [0, 21, -262, 6], [0, 21.5, -284, 6], [6, 21.5, -294, 6].map((v, i) => i ? v : 0), ...[118, 145].map(a => [...pol(SO, 27, a, rampY(a) + 10), 6]), ...FINS.flatMap(([a, s], i) => [-20, 0, 14].map(d => [...pol(SO, s > 0 ? 19 : 30, a + d, rampY(a + d) + 10.5), 5])), [...pol(SO, 27, 600, 59.5), 6], [-1, 60.5, -350, 6], [0, 60.5, -364, 6], [0, 61, -384, 6], [8, walkY(-412) + 8, -412, 6], [0, walkY(-438) + 8, -438, 6], [-8, walkY(-464) + 8, -464, 6], [0, walkY(-490) + 8, -490, 6], [8, walkY(-514) + 8, -514, 6], [2, 80, -542, 6], [0, 81, -566, 6], [0, 80, -584, 6], [5, 70, -597, 6], [9, 52, -602, 6], [8, 36, -602, 6], [-8, 10, -602, 6], [-8, -8, -602, 6], [8, -34, -602, 6], [8, -52, -602, 6], [1, -76, -602, 6], [0, -87.4, -602, 4]]
}, L => {
  const dark = P('stone'), slate = P('navy'), red = P('crimson'), gold = M('gold'), wood = P('brown'), R = rng(40);
  L.terrain = p => { const x = Math.abs(p[0]), z = p[2], n = noise3(p[0] * 0.03, 1, z * 0.03) * 12 + ridge(p[0] * 0.012, 3, z * 0.012, 3) * 22, cliff = smooth(16, 4, z) * smooth(-156, -146, z) * smooth(150, 80, x), rock = smooth(-374, -396, z) * smooth(78, 26, x) * smooth(-700, -650, z), side = smooth(48, 80, x) * smooth(-160, -190, z); const h = Math.max(-26 + n * 0.4, lerp(-26, 50 + n, cliff), lerp(-26, 34 + n * 0.4, rock), lerp(-26, 16 + n, side)); return (p[1] - h) * 0.6; };
  L.carve(p => { const w = noise3(p[0] * 0.05, p[1] * 0.08, p[2] * 0.05) * 1.6; return Math.max(Math.abs(p[0] - crackX(p[2])) - 6.6 - w - Math.max(0, p[1] - 30) * 0.12, p[2] - 24, -158 - p[2], -8 - p[1]); }, [[-40, -12, -160], [40, 110, 26]], 1.6, 0.15);
  L.carve(p => Math.max(Math.hypot(p[0] - KEEP[0], p[2] - KEEP[2]) - 23, -94 - p[1], p[1] - 90), [[-30, -98, -632], [30, 94, -572]], 3);
  const crown = (x0, z0, x1, z1, y, w = 3) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(l / 5)); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; L.box([lerp(x0, x1, t), y + 1.4, lerp(z0, z1, t)], Math.abs(x1 - x0) > Math.abs(z1 - z0) ? [2.8, 2.8, w] : [w, 2.8, 2.8], 0, 1); } };
  const flag = (x, y, z, w, h, nz = 1) => { L.box([x, y, z], [w, h, 0.4], 0, red); L.box([x, y, z + nz * 0.25], [w * 0.5, w * 0.5, 0.3], 0, gold); L.box([x, y + h / 2 + 0.3, z], [w + 1.4, 0.6, 0.8], 0, gold); };
  const turret = (x, z, r, y0, y1, h = 16) => { L.cyl([x, y0, z], [x, y1, z], r * 1.08, r, 1, 14, false); L.cyl([x, y1 - 3, z], [x, y1, z], r, r * 1.25, 6, 14, false); L.cyl([x, y1, z], [x, y1 + 5, z], r * 1.25, r * 1.25, 1, 14); L.cyl([x, y1 + 5, z], [x, y1 + 5 + h, z], r * 1.5, 0.2, slate, 14); L.beam([x, y1 + 4 + h, z], [x, y1 + 11 + h, z], 0.4, 0.4, 3); L.box([x + 2, y1 + 9.4 + h, z], [4, 2.2, 0.3], 0, red); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.5, y = lerp(y0, y1, 0.55 + (k % 3) * 0.15); L.box([x + Math.sin(a) * r * 1.02, y, z + Math.cos(a) * r * 1.02], [1.4, 3, 0.8], a, G('lamp')); } };
  L.after = () => {
    // the rock with the cannon
    bx(L, [-13, -26, 18], [13, 14, 70], 1); bx(L, [-13.6, 13, 17.4], [13.6, 14.05, 70.6], 6); for (const s of [-1, 1]) { crown(s * 12, 20, s * 12, 70, 14, 2); torch(L, s * 11.4, 19, 24, 0, 1, 40); L.cyl([s * 11.4, 14, 24], [s * 11.4, 18, 24], 0.5, 0.5, 3, 6); }
    for (let z = 6; z > -150; z -= 24) { const x = crackX(z), s = (z / 24 | 0) % 2 ? 1 : -1; lamp(L, x, 24, z, 44, z % 48 ? 'flame' : 'lamp', 2.6); for (const q of [-1, 1]) { let w = 4; while (w < 14 && L.inside([x + q * w, 27, z]) > 0) w += 0.4; torch(L, x + q * w, 27, z, -q, 0, 26, 'flame', 1.6); } }
    // the sea wall and its gate
    wall(L, 2, -174, 8, [-78, 78, -26, 42], [[-8, 8, -3, 15]], 1, 6, 1.6); crown(-78, -174, 78, -174, 42, 8); bx(L, [-79, 38, -178.6], [79, 40, -169.4], 6); for (const s of [-1, 1]) { turret(s * 19, -172, 8, -26, 52); turret(s * 62, -174, 9, -26, 46); flag(s * 19, 32, -163.4, 6, 16); torch(L, s * 11, 18, -169.6, 0, 1, 40); L.box([s * 40, 26, -169.6], [2, 5, 0.6], 0, G('lamp')); } for (let x = -6; x < 7; x += 2.4) L.box([x, 16.5, -169.4], [0.7, 6, 0.7], 0, 3); L.box([0, 24, -169.4], [14, 6, 1], 0, wood); L.box([0, 24, -168.7], [5, 5, 0.6], 0, gold);
    const pass = [[-8, -6, 1], [8, -6, 1], [8, 9, 6], [6, 13, 6], [0, 15, 6], [-6, 13, 6], [-8, 9, 1], [-8, -6]]; sweep(L, frames([[0, 0, -177], [0, 0, -216]], 8), () => pass, 1.5, 1); for (const z of [-184, -198, -212]) { for (const s of [-1, 1]) L.box([s * 7.6, 2, z], [1.6, 16, 2], 0, 6); L.box([0, 14, z], [3, 0.6, 1], 0, G('amber')); lamp(L, 0, 11, z, 28, 'lamp', 1.8); }
    // the harbour behind it
    for (const s of [-1, 1]) { bx(L, [s * 50, -26, -300], [s * 56, 30, -176], 1); crown(s * 53, -300, s * 53, -178, 30, 6); for (const z of [-200, -230, -260]) { torch(L, s * 50, 20, z, -s, 0, 44); L.box([s * 49.8, 14, z + 14], [0.6, 14, 6], 0, red); L.box([s * 49.4, 15, z + 14], [0.5, 3, 3], 0, gold); } L.box([s * 34, 4, -226], [5, 30, 5], 0, 1); L.box([s * 34, 20, -226], [7, 2, 7], 0, 6); torch(L, s * 34, 24, -226, 0, 1, 40); }
    // the drum: outer wall, lining, and a ramp going round one and a half times
    const O = SO, win = [90, 19, 14, 30], out = [270, 19, 52.5, 69]; curved(L, O, 44, 3, -26, 82, 0, 360, [win, out], 1, 6); curved(L, O, 38, 1, 0, 80, 0, 360, [win, out], dark, gold); curved(L, O, 8.5, 2, 0, 80, 0, 360, [], dark, 0, 15);
    curved(L, O, 46, 3, 78, 82, 0, 360, [], 6); plate(L, O, 0.5, 45, 80, 82, 0, 360, wood); for (let a = 0; a < 360; a += 15) { L.box(pol(O, 46, a, 84), [3, 4, 4], -a * TAU / 360, 1); if (Math.abs(a - 90) > 20 && Math.abs(a - 270) > 20 || true) L.box(pol(O, 45.8, a + 7.5, 60), [0.8, 5, 2], -(a + 7.5) * TAU / 360, G('lamp')); } for (let k = 0; k < 24; k++) { const a = k * 15; L.hexa([pol(O, 41, a, 82), pol(O, 41, a + 15, 82), pol(O, 1, a + 15, 118), pol(O, 1, a, 118), pol(O, 41, a, 83), pol(O, 41, a + 15, 83), pol(O, 1, a + 15, 119.5), pol(O, 1, a, 119.5)], k % 2 ? slate : P('steel')); }
    const slab2 = (a, b, r0, r1, y, t, m) => L.hexa([pol(O, r0, a, y(a) - t), pol(O, r1, a, y(a) - t), pol(O, r1, b, y(b) - t), pol(O, r0, b, y(b) - t), pol(O, r0, a, y(a)), pol(O, r1, a, y(a)), pol(O, r1, b, y(b)), pol(O, r0, b, y(b))], m);
    for (let a = 45; a < 670; a += 6.25) { slab2(a, a + 6.25, 8.5, 38, rampY, 1.6, (a / 6.25 | 0) % 2 ? 1 : 6); slab2(a, a + 6.25, 24, 27, q => rampY(q) + 0.08, 0.2, red); for (const r of [23.6, 27.4]) slab2(a, a + 6.25, r - 0.25, r + 0.25, q => rampY(q) + 0.12, 0.2, gold); }
    const block = (a, r0, r1, y0, y1, m, w = 1.1) => { const d = w / ((r0 + r1) / 2) * 57.3; plate(L, O, r0, r1, y0, y1, a - d, a + d, m); }; block(52, 9, 38, 8, rampY(412) - 1, dark); block(664, 9, 38, 52, 80, dark);
    plate(L, O, 0.5, 38, 0, 9, 0, 360, 1);
    // half of the ramp shut, by turns: the light and the arrow are on the open side
    for (const [a, s] of FINS) { const y = rampY(a), r0 = s > 0 ? 27 : 9, r1 = s > 0 ? 38 : 20; block(a, r0, r1, y - 1, Math.min(80, y + 25), 1); const e = s > 0 ? 27 : 20; block(a, e - 0.3, e + 0.3, y - 1, Math.min(80, y + 25), G('orange'), 1.3); const c = pol(O, (r0 + r1) / 2, a - 3, y + 11), t = a * TAU / 360, fwd = [-Math.sin(t), 0, Math.cos(t)], rad = [Math.cos(t), 0, Math.sin(t)]; L.box(c, [8, 10, 0.4], -t, red); head(L, pol(O, (r0 + r1) / 2 - s * 2.4, a - 4, y + 11), rad.map(v => -v * s), UP, fwd.map(v => -v), gold, 5, 3); }
    for (let a = 110; a < 650; a += 30) { const y = rampY(a); if (y + 14 > 78) continue; for (const [r, sg] of [[9.8, 1], [37.4, -1]]) { if (FINS.some(q => Math.abs(q[0] - a) < 8) || (r > 30 && (Math.abs(a - 90) < 24 || Math.abs(a - 630) < 24))) continue; L.box(pol(O, r, a, y + 11), [1, 22, 1.8], -a * TAU / 360, 6); L.box(pol(O, r + sg * 0.8, a, y + 9), [1, 2, 0.8], -a * TAU / 360, G('flame')); } lamp(L, ...pol(O, 26, a + 8, y + 15), 34, a % 60 === 50 ? 'flame' : 'lamp', 1.7); }
    // the wall walk
    const zs = [-363, -372, -392, -412, -432, -452, -472, -492, -512, -532, -574]; for (let i = 0; i < zs.length - 1; i++) { const a = zs[i], b = zs[i + 1], ya = walkY(a), yb = walkY(b), slope = (x0, x1, d0, d1, m) => L.hexa([[x0, ya + d0, a], [x1, ya + d0, a], [x1, yb + d0, b], [x0, yb + d0, b], [x0, ya + d1, a], [x1, ya + d1, a], [x1, yb + d1, b], [x0, yb + d1, b]], m); slope(-17, 17, -8, 0, 1); slope(-0.3, 0.3, -0.1, 0.08, gold); for (const s of [-1, 1]) { const skip = s < 0 && i === 1; slope(s > 0 ? 16 : -20, s > 0 ? 20 : -16, -40, skip ? -0.5 : 9, 1); if (!skip) { slope(s > 0 ? 15.6 : -20.4, s > 0 ? 20.4 : -15.6, 9, 10, 6); for (let k = 0; k < 3; k++) L.box([s * 18, lerp(ya, yb, (k + 0.5) / 3) + 11.4, lerp(a, b, (k + 0.5) / 3)], [4, 2.8, 3], 0, 1); torch(L, s * 16, (ya + yb) / 2 + 6, (a + b) / 2, -s, 0, 34); } } }
    // spark gates across it
    for (const z of [-402, -452, -502]) { const y = walkY(z); for (const s of [-1, 1]) { L.box([s * 15.4, y + 9, z], [2.2, 22, 3], 0, P('steel')); for (const q of [3.4, 7.6, 11.8, 16]) L.cyl([s * 14.6, y + q, z], [s * 13.2, y + q, z], 0.9, 0.5, gold, 8); L.box([s * 15.4, y + 21, z], [3, 1.4, 4], 0, 3); L.ball([s * 15.4, y + 23, z], 1.6, G('sky'), 1.6, 0, 8, 6); } L.box([0, y + 21, z], [30, 1.4, 1.4], 0, 3); lamp(L, 0, y + 10, z, 34, 'sky', 1.5); }
    // the hatch the stones come from and the gap they leave by
    { const y = walkY(-528); L.box([15.7, y + 5, -528], [0.6, 11, 11], 0, P('black')); for (const s of [-1, 1]) L.box([15.2, y + 5, -528 + s * 6], [2, 12, 1.6], 0, 7); L.box([15.2, y + 11.4, -528], [2, 1.6, 13.6], 0, 7); }
    // the keep
    const y = walkY(-560); wall(L, 2, -572, 5, [-34, 34, 30, 118], [[-8, 8, y + 1, y + 18]], 1, gold, 1.4); crown(-34, -572, 34, -572, 118, 5); for (const s of [-1, 1]) { turret(s * 36, -574, 9, 20, 122, 22); flag(s * 17, y + 24, -569.2, 7, 26); torch(L, s * 11, y + 9, -569.4, 0, 1, 44); bx(L, [s * 31, 30, -634], [s * 35, 116, -574], 1); for (const q of [-590, -606, -622]) L.box([s * 35.2, 90, q], [0.5, 5, 2], 0, G('lamp')); L.box([s * 9, y + 31, -569.2], [5, 6, 0.8], 0, G('orange')); } L.box([0, y + 27, -569], [9, 9, 0.8], 0, red); L.box([0, y + 27, -568.4], [5, 5, 0.6], 0, gold); bx(L, [-34, 30, -637], [34, 116, -633], 1); L.hexa([[-37, 116, -570], [37, 116, -570], [37, 116, -638], [-37, 116, -638], [-6, 146, -598], [6, 146, -598], [6, 146, -610], [-6, 146, -610]], slate);
    // straight down: half floors by turns, lit on the edge
    const K = KEEP; curved(L, K, 22, 2, -94, 108, 0, 360, [[90, 16.4, y + 1, y + 18]], dark, 0, 10); plate(L, K, 0.3, 23, 106, 108, 0, 360, wood, undefined, 15); bx(L, [-9, y - 6, -582], [9, y + 1, -574], 1); plate(L, K, 0.3, 23, -94, -90, 0, 360, 1, undefined, 15);
    for (const [h, s] of [[46, -1], [2, 1], [-42, -1]]) { for (let k = 0; k < 12; k++) { const a = (s > 0 ? -90 : 90) + k * 15, p = pol(K, 22, a, 0), q = pol(K, 22, a + 15, 0); L.hexa([[-s * 0.5, h - 3, p[2]], [p[0], h - 3, p[2]], [q[0], h - 3, q[2]], [-s * 0.5, h - 3, q[2]], [-s * 0.5, h, p[2]], [p[0], h, p[2]], [q[0], h, q[2]], [-s * 0.5, h, q[2]]], k % 2 ? 1 : 6); } bx(L, [-s * 1, h - 3.2, K[2] - 21], [s * 0.1, h + 0.2, K[2] + 21], G('orange')); head(L, [-s * 0.5 + s * 5, h + 0.1, K[2] + 3], [-s, 0, 0], UP, UP, gold, 6, 4); lamp(L, -s * 9, h + 4, K[2], 38, 'amber', 1.8); }
    for (const h of [88, 66, 24, -20, -64]) { curved(L, K, 20.8, 0.8, h - 0.8, h + 0.8, 0, 360, [], 6, 0, 15); for (let a = 15; a < 360; a += 60) { L.box(pol(K, 20.4, a, h + 3), [0.8, 2.4, 1.2], -a * TAU / 360, G('flame')); if (a % 120 === 15) L.box(pol(K, 20.9, a + 30, h - 8), [0.4, 13, 5], -(a + 30) * TAU / 360, red); } lamp(L, 0, h, K[2], 40, 'flame', 1.6); } plate(L, K, 9, 10, -90, -89.8, 0, 360, gold, undefined, 15); lamp(L, 0, -78, K[2] + 8, 36, 'lamp', 2);
    for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, x = s * (14 + R() * 30), z = -222 - R() * 40; L.ball([x, -8, z], 5 + R() * 3, 12, 5 + R() * 9, i, 7, 5); }
  };
  // the sea: all of it, up and down
  L.movers.push({ type: 'slide', a: [0, -23, -150], b: [0, -10.5, -150], size: [320, 40, 420], period: 12, phase: 0.6, snap: 2, mat: 5 });
  const ring = (h0, h1, speed, phase) => { const at = [], n = 6, gaps = 4, open = 21, r = 40.6, w = (TAU / gaps - open / r) / n; for (let g = 0; g < gaps; g++) for (let i = 0; i < n; i++) at.push([g * TAU / gaps + open / 2 / r + (i + 0.5) * w, r - 0.6, 1.2, w * r + 0.35].map(v => +v.toFixed(3))); L.movers.push({ type: 'spin', flat: 1, c: [0, (h0 + h1) / 2, SO[2]], size: [0, 0, h1 - h0], at, speed, phase, mat: M('bronze') }); };
  ring(9, 33, 0.24, 0.1); ring(47, 74, -0.24, 0.4);
  const r = 4, at = (x, z) => [x, walkY(z) + r, z], way = [[24, walkY(-528) + r, -528], at(9, -527), at(-8, -512), at(-8, -500), at(8, -472), at(8, -456), at(-8, -424), at(-8, -402), at(-12, -386), [-26, 53, -382], [-46, 14, -380]];
  L.movers.push({ type: 'roll', path: way, r, gap: 58, speed: 19, phase: 0.2, mat: 12 });
  for (const [i, z] of [-402, -452, -502].entries()) for (const q of [3.4, 7.6, 11.8, 16]) L.movers.push({ type: 'arc', a: [-13.4, +(walkY(z) + q).toFixed(2), z], b: [13.4, +(walkY(z) + q).toFixed(2), z], period: 2.6, on: 0.95, phase: +(0.1 + i * 0.48).toFixed(2), warn: 0.55 });
  L.checkpoints = [0, near(L, [...pol(SO, 27, 150, rampY(150) + 10)]), near(L, [0, 61, -380]), near(L, [0, 80.5, -554])];
});
