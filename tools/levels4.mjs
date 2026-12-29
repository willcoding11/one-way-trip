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

// 32 ── the water breathes: the low doors are only there at ebb. One long hall, a door low, a door high, a door low
def('undercroft', {
  name: 'Undercroft', theme: 'cistern', ceil: 40, range: 90, cell: 6, pad: 40, y0: -40, y1: 110, clearR: 5,
  path: [[0, 17, 30, 4], [0, 23, -4, 6], [-9, 13, -26, 6], [-14, 7, -44, 6], [-14, 9, -62, 6], [-2, 18, -84, 6], [14, 22, -104, 6], [14, 22, -118, 6], [8, 18, -136, 6], [-8, 9, -160, 6], [-14, 7, -176, 6], [-14, 6.5, -212, 6], [-8, 6.5, -244, 6], [0, 7, -282, 6], [0, 12, -302, 6], [0, 23, -324, 6], [0, 25, -346, 6], [0, 17.5, -384, 4]]
}, L => {
  const F = -8, H = 42, W = 36, way = G('amber');
  L.after = () => {
    bx(L, [-W - 3, F - 2, -210], [W + 3, F, 50], 1); for (const s of [-1, 1]) bx(L, [s * W, F, -210], [s * (W + 3), H, 50], 1);
    wall(L, 2, 51, 3, [-W - 3, W + 3, F, H + 2]); bx(L, [-12.4, F, 16.5], [12.4, 13, 50], 6);
    // a few great columns along the sides, and an arch from one to the other
    for (const z of [12, -77, -143]) { for (const s of [-1, 1]) column(L, s * 28, z, 3.6, F, 26); arch(L, [-28, z], [28, z], 26, 10, 5, 3, 6, 11); }
    // daylight falls in over every door
    const wells = [[0, 0], [-14, -58], [14, -124], [-14, -192]]; wall(L, 1, H + 1, 2, [-W - 3, W + 3, -210, 50], wells.map(([x, z]) => [x - 8, x + 8, z - 8, z + 8]), 1); for (const [x, z] of wells) { lamp(L, x, 30, z, 46, 'white', 2.4); lamp(L, x, 12, z, 36, 'white', 2); }
    for (const z of [-30, -96, -162]) lamp(L, z === -96 ? 14 : -14, 16, z, 40, 'white', 2.2);
    wall(L, 2, -44, 4, [-W, W, F, H], [[-21, -7, 0.5, 14]], 1, way, 1.4); wall(L, 2, -110, 4, [-W, W, F, H], [[7, 21, 15, 30]], 1, way, 1.4); wall(L, 2, -176, 4, [-W, W, F, H], [[-21, -7, 0.5, 14]], 1, way, 1.4); wall(L, 2, -210.5, 3, [-W - 3, W + 3, F, H + 2], [[-21, -7, -1, 14]], 1, way, 1.4);
    bx(L, [2, F, -126], [26, 13.6, -114], 6);
    // the drain, wet to the roof at flood, and the light at the end of it
    sweep(L, frames([[-14, 6, -209], [-14, 6, -216], [-8, 6, -244], [0, 6, -278], [0, 6, -291]], 8), () => [[-7, -9, 1], [7, -9, 1], [7, 3, 6], [5.6, 6, 6], [3, 7.6, 6], [0, 8, 6], [-3, 7.6, 6], [-5.6, 6, 6], [-7, 3, 1], [-7, -9]]); for (const [x, z] of [[-13, -224], [-7, -250], [-1, -276]]) lamp(L, x, 10, z, 28, 'white', 2);
    // the open basin, and the tank on its island
    wall(L, 2, -291.5, 3, [-W - 3, W + 3, F, 44], [[-7, 7, -2.6, 14]], 1, way, 1.4); bx(L, [-W, F - 2, -410], [W, F, -290], 1); for (const s of [-1, 1]) bx(L, [s * W, F, -410], [s * (W + 3), 44, -290], 1); wall(L, 2, -411.5, 3, [-W - 3, W + 3, F, 44], [], 1); bx(L, [-18, F, -406], [18, 14.8, -362], 6);
  };
  const tide = (z0, z1, phase) => L.movers.push({ type: 'slide', a: [0, -10, (z0 + z1) / 2], b: [0, 2, (z0 + z1) / 2], size: [2 * W, 20, z0 - z1], period: 16, phase, snap: 4, mat: 5 });
  tide(50, -110, 0.75); tide(-110, -410, 0.375);
  L.checkpoints = [0, near(L, [14, 22, -119])];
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

// 33 ── half way round the sun, in the dark, between five planets that come the other way
def('orrery', {
  name: 'Orrery', theme: 'orrery', ceil: 45, range: 70, cell: 8, pad: 80, y0: -40, y1: 130, clearR: 6,
  path: [[-84, 11, 30, 4], [-84, 18, -6, 7], [-84, 21, -50, 7], [-84, 21, -100, 7], ...[[180, 86], [195, 99], [220, 84], [245, 68], [270, 84], [295, 99], [320, 84], [345, 69]].map(([a, r]) => [...pol([0, 0, -150], r, a, 21), 7]), [82, 21, -128, 7], [84, 21, -92, 7], [84, 21, -50, 7], [84, 18, -4, 6], [84, 10.5, 34, 4]]
}, L => {
  const O = [0, 0, -150], H = 46, RO = 125, navy = P('navy');
  L.terrain = p => { const d = Math.hypot(p[0], p[2] + 110), a = Math.max(0, d - 150), n = noise3(p[0] * 0.03, 2, p[2] * 0.03) * 8 + ridge(p[0] * 0.012, 4, p[2] * 0.012, 3) * 20; return (p[1] - (-1.5 + (a > 0 ? n * smooth(0, 40, a) : 0))) * 0.7; };
  L.after = () => {
    // the hall: one round room, a door in and a door out; what stands between them is solid
    const door = s => [90 - s * 42.2, 27, 9, 33];
    curved(L, O, RO + 1.5, 3, -2, H, 0, 360, [door(1), door(-1)], navy, G('amber'), 5); plate(L, O, 0.5, RO, -2, 0, 0, 360, P('dark'), undefined, 5); plate(L, O, 0.5, RO + 3, H, H + 3, 0, 360, navy, undefined, 5);
    L.hexa([[-22, 0, -112], [22, 0, -112], [44, 0, 44], [-44, 0, 44], [-22, H, -112], [22, H, -112], [44, H, 44], [-44, H, 44]], navy);
    // a plain dome on top, for the first look
    for (let k = 0; k < 24; k++) { const g = (a, v) => pol(O, Math.cos(v) * (RO + 2), a, H + 3 + Math.sin(v) * 50); for (let j = 0; j < 4; j++) { const u = j / 4 * Math.PI / 2, w = (j + 1) / 4 * Math.PI / 2, a = k * 15, q = [g(a, u), g(a + 15, u), g(a + 15, w), g(a, w)], c = [0, 1, 2].map(i => (q[0][i] + q[2][i]) / 2); quad(L, j === 3 ? q.slice(0, 3) : q, P('steel'), c.map((v, i) => 2 * v - [O[0], H, O[2]][i])); } }
    // the sun
    for (let j = 0; j < 14; j++) for (let i = 0; i < 28; i++) { const g = (u, v) => [Math.cos(u / 28 * TAU) * Math.sin(v / 14 * Math.PI) * 36, 23 + Math.cos(v / 14 * Math.PI) * 36, -150 + Math.sin(u / 28 * TAU) * Math.sin(v / 14 * Math.PI) * 36], q = [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)], c = q[0].map((v, k) => (v + q[2][k]) / 2); if (c[1] < -4 || c[1] > H + 4) continue; quad(L, q, G('amber'), c.map((v, k) => 2 * v - [0, 23, -150][k]), 1); }
    for (let a = 150; a <= 390; a += 30) lamp(L, ...pol(O, 60, a, 23), 75, 'lamp', 2.2); for (const s of [-1, 1]) { lamp(L, s * 84, 24, -40, 40, 'lamp', 2); lamp(L, s * 84, 24, -75, 40, 'lamp', 1.6); }
    // a few stars, far apart
    const R = rng(3); for (let i = 0; i < 60; i++) L.box(pol(O, 48 + R() * 74, 130 + R() * 280, H - 0.3), [0.7, 0.5, 0.7], 0, G('white'));
  };
  // the planets. Three on the inner round, two on the outer one, turn about
  for (const [r, a, s, c] of [[69, 224, 16, 'orange'], [69, 344, 16, 'orange'], [69, 104, 16, 'orange'], [100, 284, 18, 'ice'], [100, 44, 18, 'ice']]) L.movers.push({ type: 'spin', flat: 1, bare: 1, c: [O[0], 22, O[2]], size: [0, 0, s * 1.3], at: [[a * TAU / 360, r - s * 0.84, s * 1.68, s * 0.7], [a * TAU / 360, r - s * 0.35, s * 0.7, s * 1.68], [a * TAU / 360, r - s * 0.6, s * 1.2, s * 1.2]], speed: -0.1, phase: 0, mat: P(c), skin: [[s, [r, 0, 0], P(c)]] });
  L.checkpoints = [0, near(L, [-84, 20, -26])];
});

// 34 ── the play is on: through the curtain, between five plain flats that never stand still, and out at the stage door
def('curtain-up', {
  name: 'Curtain Up', theme: 'opera', ceil: 40, range: 80, cell: 8, pad: 200, y0: -20, y1: 90, clearR: 5,
  path: [[0, 17, 40, 4], [0, 24, 2, 7], [0, 20, -36, 7], [0, 18, -61, 6], ...[0, 1, 2, 3, 4].map(i => [0, 17, -96 - i * 34, 6]), [0, 17, -258, 6], [0, 21, -284, 7], [0, 13.5, -326, 4]]
}, L => {
  const red = CLOTH('crimson'), W = 40, S = 64, black = P('black'), wood = P('wood');
  L.after = () => {
    // the house: red walls, two plain galleries, one lamp
    for (const s of [-1, 1]) { bx(L, [s * W, -4, 58], [s * (W + 3), 58, -62], P('crimson')); for (const y of [12, 32]) bx(L, [s * 33, y, 22], [s * W, y + 4, -58], P('cream')); }
    wall(L, 2, 59, 3, [-W - 3, W + 3, -4, 58], [], P('crimson')); wall(L, 1, 58, 3, [-W - 3, W + 3, -62, 60], [], P('crimson')); bx(L, [-W, -6, -62], [W, -2, 60], P('dark')); bx(L, [-W, 9.6, 23], [W, 13.6, 58], wood);
    curved(L, [0, 0, -18], 9, 1.6, 47, 49, 0, 360, [], G('lamp'), 0, 18); L.cyl([0, 47, -18], [0, 57, -18], 0.4, 0.4, 3, 6); lamp(L, 0, 40, -18, 70, 'lamp', 2.4); lamp(L, 0, 26, 30, 50, 'lamp', 1.8);
    // the frame of the stage
    wall(L, 2, -62, 4, [-W - 24, W + 24, -4, 62], [[-23, 23, 4, 37]], P('cream'), M('gold'), 2); bx(L, [-W, -4, -64], [W, 4, -56], wood);
    // the stage: a floor, black drapes, light on every flat
    bx(L, [-S, 0, -262], [S, 4, -60], wood); for (const s of [-1, 1]) bx(L, [s * S, 0, -262], [s * (S + 3), 46, -60], black); bx(L, [-S, 40, -262], [S, 44, -60], black);
    for (let i = 0; i < 5; i++) { const z = -96 - i * 34; for (const s of [-1, 1]) { bx(L, [s * 30, 4, z - 3], [s * S, 40, z - 2], black); lamp(L, s * 13, 24, z + 14, 38, 'lamp', 2); } bx(L, [-S, 29, z - 3], [S, 40, z - 2], black); }
    wall(L, 2, -263.5, 3, [-S - 3, S + 3, 0, 44], [[-9, 9, 8, 27]], black, G('amber'), 1.4);
    // the terrace, and the town by night
    bx(L, [-30, -20, -356], [30, 10.8, -265], P('stone')); for (const s of [-1, 1]) { bx(L, [s * 30, -20, -358], [s * 32, 14, -265], 6); lamp(L, s * 22, 20, -300, 46, 'lamp', 1.6); lamp(L, s * 22, 20, -335, 46, 'lamp', 1.6); } bx(L, [-32, -20, -358], [32, 14, -356], 6);
    const R = rng(8); for (let i = 0; i < 18; i++) { const x = -190 + i * 22, z = -430 - R() * 60, h = 14 + R() * 34; bx(L, [x - 12, -20, z - 14], [x + 12, h, z + 14], P('navy')); if (i % 3 === 0) L.box([x, h - 7, z + 14.1], [3, 4, 0.3], 0, G('lamp')); }
  };
  // the curtain: open for a moment, then shut again
  for (const s of [-1, 1]) L.movers.push({ type: 'slide', a: [s * 13, 20.5, -61], b: [s * 35, 20.5, -61], size: [26, 33, 1.6], period: 9, phase: 0.2, snap: 1.7, mat: red, skin: [[[26, 33, 1.6], [0, 0, 0], red], [[1.2, 33, 2], [-s * 12.6, 0, 0], M('gold')]] });
  // the flats: pairs with a gap that wanders, light on its edges
  for (let i = 0; i < 5; i++) { const zz = -96 - i * 34, T = 7.6, at = 0.36 + i * 0.86, phase = (((i % 2 ? 0.75 : 0.25) - at / T) % 1 + 1) % 1; for (const s of [-1, 1]) { const x = s * 30; L.movers.push({ type: 'slide', a: [x - 11, 17, zz], b: [x + 11, 17, zz], size: [44, 26, 1.6], period: T, phase: +phase.toFixed(3), mat: P('cream'), skin: [[[44, 26, 1.6], [0, 0, 0], P('cream')], [[1.4, 26, 2.2], [-s * 21.5, 0, 0], G('amber')]] }); } }
  L.checkpoints = [0, near(L, [0, 17, -78])];
});

// 35 ── one tube, as fast as it goes, and eight blades that turn in it
const TUBE = [[0, 20, 0], [0, 20, -40], ...[0, 15, 30, 45, 60, 75, 90].map(a => [120 - 120 * Math.cos(a * TAU / 360), 20, -70 - 120 * Math.sin(a * TAU / 360)]), [150, 20, -190], [186, 20, -190], [216, 20, -190], ...[15, 30, 45, 60, 75, 90].map(a => [216 + 115 * Math.sin(a * TAU / 360), 20, -190 - 115 * (1 - Math.cos(a * TAU / 360))]), [331, 20, -330], [331, 20, -356]];
const TF = frames(TUBE, 4), BLADES = [0, 1, 2, 3, 4, 5, 6, 7].map(i => TF[15 + i * 14]);
def('collider', {
  name: 'Collider', theme: 'collider', ceil: 60, range: 80, cell: 10, pad: 60, y0: -40, y1: 90, clearR: 5,
  path: [[0, 14, 40, 4], [0, 21, 4, 7], [0, 20, -14, 7], ...BLADES.map((f, i) => [...off(f, Math.cos(i * 1.57 + 1.57) * 5.5, Math.sin(i * 1.57 + 1.57) * 5.5), 6]), ...[119, 125, 131].filter(i => i < TF.length - 2).map(i => [...TF[i].p, 6]), [331, 20, -358, 6], [331, 17, -384, 6], [331, 7.5, -424, 4]]
}, L => {
  const white = P('white'), grey = P('grey'), line = G('sky');
  L.after = () => {
    const box = (a, b, holes = {}) => { for (const ax of [0, 1, 2]) { const [p, q] = [0, 1, 2].filter(k => k !== ax); for (const s of [0, 1]) { const c = s ? b : a, d = s ? 1 : -1; wall(L, ax, c[ax] + d * 1.5, 3, [a[p] - 3, b[p] + 3, a[q] - 3, b[q] + 3], holes[`${ax}${s}`] || [], ax === 1 ? grey : white); } } };
    // a square hole with a ring in it: the mouth of the tube
    const mouth = (f, z) => disc(L, { ...f, p: off(f, 0, 0, z) }, 18.6, 0, 0, 13, 4, white, line, 24);
    box([-30, 0, -10], [30, 48, 62], { 20: [[-13, 13, 7, 33]] }); mouth(TF[0], -11.5); bx(L, [-14, 0, 22], [14, 7, 58], grey); for (const s of [-1, 1]) { lamp(L, s * 22, 30, 36, 50, 'white', 1.6); lamp(L, s * 20, 26, 4, 46, 'white', 1.6); }
    // the tube: pale, a thin rib now and then, a ring of light before every blade
    const f = TF.slice(3), hoop = (q, r, w, mat) => { for (let k = 0; k < 24; k++) { const g = (a, r, z) => off(q, Math.cos(a) * r, Math.sin(a) * r, z), a = k / 24 * TAU, b = (k + 1) / 24 * TAU; quad(L, [g(a, r, -w), g(b, r, -w), g(b, r, w), g(a, r, w)], mat, q.p, 1); for (const z of [-w, w]) quad(L, [g(a, r, z), g(b, r, z), g(b, 13, z), g(a, 13, z)], mat, off(q, 0, 0, z * 20), 1); } };
    sweep(L, f, () => circle(13, 24, white)); f.forEach((q, i) => { if (i % 7 === 0) lamp(L, ...off(q, 0, 4), 36, 'white', 1.5); });
    for (let i = 5; i < TF.length - 1; i++) { if (BLADES.includes(TF[i + 3])) hoop(TF[i], 12.3, 0.8, line); else if (i % 7 === 5) hoop(TF[i], 12.6, 0.4, grey); }
    // where the tube ends
    box([295, 0, -470], [367, 48, -357], { 21: [[318, 344, 7, 33]] }); mouth(TF.at(-1), 0); for (const s of [-1, 1]) { lamp(L, 331 + s * 24, 30, -385, 50, 'white', 1.6); lamp(L, 331 + s * 24, 30, -430, 50, 'white', 1.6); }
  };
  // the blades cover half the tube
  BLADES.forEach((f, i) => L.movers.push({ type: 'spin', c: f.p.map(v => +v.toFixed(2)), yaw: +Math.atan2(-f.d[0], -f.d[2]).toFixed(4), size: [0, 0, 1.6], at: [[0, 0.4, 12.6, 19]], speed: i % 2 ? -1.1 : 1.1, phase: +(i * 1.1).toFixed(2), mat: 7 }));
  L.checkpoints = [0, near(L, TF[15 + 3 * 14 + 7].p)];
});

// 36 ── up the great stair while the temple rolls its stones down it: they keep to one side and so do you, and in every flight you have to change over
const FLIGHT = 116, NF = 3, ZT = -10 - NF * FLIGHT, TOP = NF * 48.4, stairY = z => { const u = Math.max(0, -10 - z), i = Math.min(NF, Math.floor(u / FLIGHT)), v = u - i * FLIGHT; return i >= NF ? TOP : i * 48.4 + Math.min(88, v) * 0.55; };
def('stone-rain', {
  name: 'Stone Rain', theme: 'temple', ceil: 24, range: 60, pad: 90, cell: 7, y0: -70, y1: 250, clearR: 4,
  path: [[0, 3, 44, 4], [3, 10, 12, 6], [9, 10, -14, 6], ...[0, 1, 2].flatMap(i => { const s = i % 2 ? -1 : 1, z = -10 - i * FLIGHT, at = (x, u, h = 6.6) => [x * s, stairY(z - u) + h, z - u, 6]; return [at(9.5, 16), at(8, 32, 7.5), at(0, 50, 7.8), at(-9, 68, 8), at(-11, 84, 9), at(-11, 102, 8)]; }), [-8, TOP + 7.4, ZT + 12, 6], [0, TOP + 9.4, ZT - 2, 6], [0, TOP + 9.4, ZT - 20, 6], [0, TOP + 2.6, ZT - 56, 4]]
}, L => {
  L.terrain = p => { const a = Math.abs(p[0]), g = stairY(p[2]), n = noise3(p[0] * 0.03, 1, p[2] * 0.03) * 9 + ridge(p[0] * 0.01, 3, p[2] * 0.01, 3) * 26 * smooth(50, 110, a), side = p[2] > -10 ? lerp(-3, g, smooth(10, -30, p[2])) : g; let h = side - 7 + (a > 24 ? smooth(24, 46, a) * 7 - Math.max(0, a - 40) * 0.42 + n * smooth(26, 60, a) : 0); if (p[2] > -30) h -= smooth(-32, -62, p[0]) * smooth(-30, 0, p[2]) * 44; return (p[1] - h) * 0.7; };
  L.after = () => {
    const R = rng(12);
    // the plaza and the stair
    bx(L, [-26, -14, -10], [26, 0, 64], 1); bx(L, [-26, -0.4, 63], [26, 8, 67], 1); bx(L, [23, 0, -10], [27, 7, 64], 1); bx(L, [-27, 0, 26], [-23, 7, 64], 1);
    for (let i = 0; i < NF; i++) {
      const z0 = -10 - i * FLIGHT, y0 = i * 48.4, y = y0 + 48.4, e = z0 - FLIGHT, a = z0 - 88;
      for (let k = 0; k < 22; k++) { const t = y0 + (k + 1) * 2.2, z = z0 - k * 4; bx(L, [-19, t - 7, z - 4.2], [19, t, z], 6); }
      bx(L, [-19, y - 9, e], [19, y, a], 1);
      for (const q of [-1, 1]) { L.hexa([[q * 19, y0 - 8, z0], [q * 24, y0 - 8, z0], [q * 24, y - 8, a], [q * 19, y - 8, a], [q * 19, y0 + 10, z0], [q * 24, y0 + 10, z0], [q * 24, y + 10, a], [q * 19, y + 10, a]], 1); bx(L, [q * 19, y - 9, e], [q * 24, y + 10, a], 1); }
      // a plain gate at the head of the flight
      if (i < NF - 1) { const g = a - 1.5; for (const q of [-1, 1]) L.box([q * 21.5, y + 14, g], [7, 34, 6], 0, 1); bx(L, [-25, y + 22, g - 3], [25, y + 31, g + 3], 1); lamp(L, 0, y + 14, g + 6, 40, 'lamp', 1.6); }
    }
    // the temple: a face, and its mouth is the door
    const z = ZT, y = TOP; bx(L, [-30, y - 9, z - 74], [30, y, z + 0.1], 1); wall(L, 2, z - 2, 6, [-34, 34, y - 6, y + 46], [[-9.5, 9.5, y, y + 18], [11, 20, y - 0.1, y + 10]], 1); bx(L, [-37, y + 46, z - 6], [37, y + 50, z + 3], 6);
    for (const q of [-1, 1]) { L.box([q * 13, y + 32, z + 1.6], [11, 8, 3], 0, G('amber')); L.box([q * 13, y + 37.6, z + 3], [14, 3.4, 6], 0, 6); bx(L, [q * 24, y, z - 74], [q * 28, y + 30, z - 5], 1); lamp(L, q * 16, y + 14, z + 10, 44, 'lamp', 1.8); } L.box([0, y + 26, z + 3], [6, 12, 6], 0, 6);
    bx(L, [-28, y, z - 75], [28, y + 30, z - 71], 1); bx(L, [-28, y + 28, z - 75], [28, y + 32, z - 5], 1); lamp(L, 0, y + 20, z - 26, 60, 'lamp', 1.8); lamp(L, 0, y + 16, z - 56, 50, 'amber', 2);
    // the forest on both sides
    for (let i = 0; i < 90; i++) { const q = i % 2 ? 1 : -1, z = 60 - R() * 490, x = q * (38 + R() * R() * 65), g = L.heightAt(x, z), h = 9 + R() * 12; if (g < -60 || (z > -34 && x < 0) || Math.abs(x) < 42 && z < ZT + 12) continue; L.cyl([x, g - 2, z], [x, g + h, z], 1.1, 0.6, P('brown'), 5, false); L.ball([x, g + h, z], 5.5 + R() * 4, P('forest'), 4 + R() * 2, i, 7, 4); }
  };
  // the stones: always down the side you are not on
  const r = 4.2, way = [[15.5, TOP + r, ZT - 12], [15.5, TOP + r, ZT + 8]]; for (let i = NF - 1; i >= 0; i--) { const s = i % 2 ? -1 : 1, z = -10 - i * FLIGHT, at = (x, u) => way.push([x * s, stairY(z - u) + r, z - u]); at(8, 116); at(8, 89); at(8, 60); at(-9, 41); at(-9, 1); } way.push([-26, r, 6], [-48, -6, 12], [-66, -44, 16]);
  L.movers.push({ type: 'roll', path: way.map(p => p.map(v => +v.toFixed(2))), r, gap: 62, speed: 22, phase: 0, hop: 1.6, step: 12.4 });
  L.checkpoints = [0, ...[0, 1].map(i => near(L, [null, null, -10 - i * FLIGHT - 100]))];
});

// 37 ── two shafts, two lanes in each, and a lift in every lane: stay under the one that climbs, step over the one below
const H37 = 50, LANE = 7.6, shaftWay = (z, y0, n, s) => { const x = k => LANE * (k % 2 ? -s : s), p = [[x(0), y0, z + 17, 6], [x(0), y0 + 2.5, z + 4, 6], [x(0), y0 + 12, z, 5]]; for (let k = 1; k < n; k++) p.push([x(k - 1), y0 + H37 * k - 18, z, 5], [0, y0 + H37 * k, z, 6], [x(k), y0 + H37 * k + 18, z, 5]); const e = x(n - 1), t = y0 + H37 * n; return [...p, [e, t - 12, z, 5], [e, t - 2.5, z - 4, 6], [e, t, z - 17, 6]]; };
const LIFTS = [[-50, 16, 2, -1], [-110, 16 + 2 * H37, 3, 1]];
def('going-up', {
  name: 'Going Up', theme: 'deco', ceil: 60, range: 80, cell: 10, pad: 250, y0: -40, y1: 380, clearR: 4,
  path: [[0, 3, 44, 4], [-1, 13, 12, 6], [-6, 16, -14, 6], ...shaftWay(...LIFTS[0]), ...shaftWay(...LIFTS[1]), [3, 18 + 5 * H37, -148, 6], [0, 8.5 + 5 * H37, -180, 4]]
}, L => {
  const cream = P('cream'), gold = M('gold'), dark = P('dark'), navy = P('navy'), way = G('amber'), lane = (s, k) => (k % 2 ? -s : s);
  L.after = () => {
    // the lobby
    bx(L, [-32, -4, -42], [32, 0, 64], dark); for (const s of [-1, 1]) wall(L, 0, s * 30, 4, [-4, 42, -42, 64], [], cream); wall(L, 2, 62, 4, [-32, 32, -4, 42], [], cream); wall(L, 1, 40, 4, [-32, 32, -42, 64], [], cream); for (const z of [36, 0]) lamp(L, 0, 30, z, 56, 'lamp', 2);
    for (const [z, y0, n, s] of LIFTS) {
      const lo = y0 - 24, hi = y0 + H37 * n + 26, x0 = LANE * s, xe = LANE * lane(s, n - 1), t = y0 + H37 * n, hole = (x, y) => [x - 6.6, x + 6.6, y - 8, y + 8];
      // the shaft: one colour from top to bottom
      wall(L, 2, z + 9, 2, [-30, 30, lo, hi], [hole(x0, y0)], cream, way, 1.2); wall(L, 2, z - 9, 2, [-30, 30, lo, hi], [hole(xe, t)], cream, way, 1.2); for (const q of [-1, 1]) wall(L, 0, q * 16, 3, [lo, hi, z - 9, z + 9], [], cream); bx(L, [-17.5, lo - 3, z - 9], [17.5, lo, z + 9], dark); bx(L, [-17.5, hi, z - 9], [17.5, hi + 3, z + 9], cream);
      // between the lanes: shut but for the crossings
      wall(L, 0, 0, 1.4, [lo, hi, z - 8, z + 8], Array.from({ length: n - 1 }, (_, i) => [y0 + H37 * (i + 1) - 15, y0 + H37 * (i + 1) + 15, z - 8, z + 8]), cream, way, 0.8);
      for (let k = 0; k < n; k++) {
        const x = LANE * lane(s, k), a = y0 + H37 * k - 23, b = y0 + H37 * (k + 1) + 23; if (k < 2 && a > lo + 4) bx(L, [x - 6.9, lo, z - 8], [x + 6.9, a, z + 8], cream); if (b < hi - 4) { const top = k + 2 < n ? y0 + H37 * (k + 2) - 24 : hi; bx(L, [x - 6.9, b, z - 8], [x + 6.9, top, z + 8], cream); }
        // two dark rails on the back wall say which way is up; an arrow where you change over
        for (const q of [-1, 1]) { const door = x === xe && k === n - 1; bx(L, [x + q * 5.9, a, z - 8], [x + q * 6.7, door ? t - 10 : b, z - 7.3], dark); }
        const go = y0 + H37 * k + 20; if (k < n - 1) head(L, [x + 4.4 * (x > 0 ? -1 : 1), y0 + H37 * (k + 1) + 0.5, z - 7.3], [x > 0 ? -1 : 1, 0, 0], UP, BACK, way, 3.2, 1.6); for (const d of [-14, 6, 26]) lamp(L, x, go + d, z + 3, 34, 'lamp', 1.8);
      }
    }
    // the hall between: a place to breathe
    { const [z, y0, n] = LIFTS[0], y = y0 + H37 * n, a = z - 10, b = z - 50; bx(L, [-30, y - 12, b], [30, y - 8, a], dark); bx(L, [-30, y + 14, b], [30, y + 18, a], cream); for (const s of [-1, 1]) wall(L, 0, s * 28, 3, [y - 12, y + 18, b, a], [[y - 4, y + 11, b + 8, b + 32]], cream); lamp(L, 0, y + 9, (a + b) / 2, 50, 'lamp', 2); }
    // the terrace at the top and the crown of the tower
    const y = 16 + 5 * H37, z0 = -120; bx(L, [-26, y - 40, -202], [26, y - 10, z0], dark); for (const s of [-1, 1]) { bx(L, [s * 24, y - 10, -202], [s * 26, y - 5, z0], cream); lamp(L, s * 20, y, -145, 44, 'lamp', 1.5); lamp(L, s * 20, y, -180, 44, 'lamp', 1.5); } bx(L, [-26, y - 10, -204], [26, y - 5, -202], cream);
    for (let k = 0; k < 4; k++) { const w = 30 - k * 7; bx(L, [-w, y + 24 + k * 12, -110 - w * 0.6], [w, y + 36 + k * 12, -110 + w * 0.6], cream); } L.cyl([0, y + 72, -110], [0, y + 100, -110], 2, 0.2, gold, 8);
    bx(L, [-30, -40, -202], [30, y - 40, z0], cream);
    // the town: plain blocks, far below
    const R = rng(21); for (let i = 0; i < 44; i++) { const a = R() * TAU, d = 130 + R() * 120, x = Math.cos(a) * d, z = -80 + Math.sin(a) * d * 0.9, w = 26 + R() * 24, h = 50 + R() * 130 * (1 - d / 380); if (z > 20 && Math.abs(x) < 60) continue; L.box([x, h / 2 - 40, z], [w, h, w], 0, navy); if (i % 3 === 0) L.box([x, h - 46, z], [w + 0.4, 3, w * 0.5], 0, G('lamp')); }
  };
  // the lifts: the only red there is
  let j = 0; for (const [z, y0, n, s] of LIFTS) for (let k = 0; k < n; k++) { const x = LANE * lane(s, k), S = [12.4, 9, 13]; L.movers.push({ type: 'slide', a: [x, y0 + H37 * k - 18.4, z], b: [x, y0 + H37 * (k + 1) + 18.4, z], size: S, period: 24, phase: +((0.3 + j * 0.37) % 1).toFixed(2), snap: 2.4, mat: P('red'), skin: [[S, [0, 0, 0], P('red')], ...[-1, 1].map(q => [[0.3, 60, 0.3], [q * 5.4, 34, -6.8], 3])] }); j++; }
  L.checkpoints = [0, near(L, [7.6, 16 + 2 * H37, -80])];
});

// 38 ── a power line in a storm: every gate strikes on the beat, and at the right speed the beat is yours
const YARD = [[-7, -34], [7, -84], [-7, -134], [7, -184]], MASTS = [[6, 14, -296], [-6, 17, -350], [6, 15, -404], [-6, 17, -458]];
def('live-wire', {
  name: 'Live Wire', theme: 'storm', ceil: 26, range: 60, pad: 110, cell: 7, y0: -70, y1: 120, clearR: 5,
  path: [[0, 3, 44, 4], [0, 11, 12, 6], ...YARD.map(([x, z]) => [x, 12, z, 6]), [0, 12, -236, 6], ...MASTS.map(p => [...p, 6]), [0, 15, -506, 6], [0, 6.6, -552, 4]]
}, L => {
  const conc = P('grey'), steel = P('steel');
  L.terrain = p => { const x = Math.abs(p[0]), z = p[2], n = noise3(p[0] * 0.02, 1, z * 0.02) * 14 + ridge(p[0] * 0.009, 3, z * 0.009, 3) * 46, d = Math.max(x - 36, z - 78, -604 - z, 0), g = smooth(-242, -266, z) * smooth(-500, -480, z); const h = lerp(-3 + smooth(0, 60, d) * (12 + n), -58 + noise3(p[0] * 0.05, 4, z * 0.05) * 6 + Math.max(0, x - 60) * 0.8, g); return (p[1] - h) * 0.7; };
  L.after = () => {
    // the yard: a floor and two walls
    bx(L, [-30, -4, -240], [30, 0, 70], 1); for (const s of [-1, 1]) bx(L, [s * 28, -3, -240], [s * 31, 30, 70], conc); bx(L, [-31, -3, 67], [31, 30, 70], conc); lamp(L, 0, 20, 34, 50, 'sky', 1.6);
    const knob = (x, y, z, s) => L.cyl([x + s * 1.2, y, z], [x, y, z], 1.1, 0.6, M('bronze'), 8);
    // the gates: one hole each, and the sparks go across it
    for (const [x, z] of YARD) { wall(L, 2, z, 3, [-28, 28, 0, 30], [[x - 7.5, x + 7.5, 5, 19]], conc, steel, 1.1); for (const s of [-1, 1]) for (const y of [7.4, 12, 16.6]) knob(x + s * 6.2, y, z, s); lamp(L, x, 12, z + 8, 36, 'sky', 1.8); }
    wall(L, 2, -238, 4, [-31, 31, -3, 30], [[-10, 10, 3, 22]], conc, steel, 1.2);
    // the pylons over the gorge: the way is between the legs
    MASTS.forEach(([x, y, z], i) => { for (const s of [-1, 1]) { L.beam([x + s * 16, -62, z], [x + s * 9, 46, z], 3, 3, steel); knob(x + s * 7.4, y + 6, z, s); knob(x + s * 7.4, y - 6, z, s); } L.beam([x - 30, 38, z], [x + 30, 38, z], 2.6, 2.6, steel); for (const q of [-10, 11]) L.beam([x - 11, y + q, z], [x + 11, y + q, z], 2, 2, steel); lamp(L, x, y + 6, z + 8, 40, 'sky', 1.7); const n = MASTS[i + 1]; if (n) for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const f = t => [lerp(x, n[0], t) + s * 27, 37 - Math.sin(t * Math.PI) * 5, lerp(z, n[2], t)]; L.beam(f(k / 6), f((k + 1) / 6), 0.4, 0.4, P('black')); } });
    // the far side
    bx(L, [-30, -62, -600], [30, 3.9, -492], 1); for (const s of [-1, 1]) { bx(L, [s * 28, 0, -600], [s * 31, 18, -492], conc); lamp(L, s * 14, 18, -530, 50, 'lamp', 1.6); } bx(L, [-31, 0, -603], [31, 18, -600], conc);
  };
  const arc = (a, b, phase, on = 0.95) => L.movers.push({ type: 'arc', a, b, period: 2.4, on, phase: +((((phase) % 1) + 1) % 1).toFixed(3), warn: 0.55 });
  YARD.forEach(([x, z], i) => { for (const y of [7.4, 12, 16.6]) arc([x - 6.4, y, z], [x + 6.4, y, z], i * 0.5 + 0.001 * i); });
  MASTS.forEach(([x, y, z], i) => { arc([x - 7.4, y + 6, z], [x + 7.4, y - 6, z], 0.006 + i * 0.501); arc([x - 7.4, y - 6, z], [x + 7.4, y + 6, z], 0.006 + i * 0.501); });
  L.checkpoints = [0, near(L, [0, 12, -226])];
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
  const W = 8.6, ice = P('ice'), white = P('white'), red = P('red'), wood = P('wood');
  const mid = [...T1, ...T2].filter((_, i) => i % 2 === 0);
  L.terrain = p => { let d = 1e9, y = 0; for (const q of mid) { const e = Math.hypot(p[0] - q.p[0], p[2] - q.p[2]); if (e < d - 1 || (Math.abs(e - d) < 8 && q.p[1] < y)) { d = Math.min(d, e); y = q.p[1]; } } const helix = Math.hypot(p[0] - 78, p[2] + 420) < 80 ? smooth(80, 58, Math.hypot(p[0] - 78, p[2] + 420)) : 0, gap = smooth(-502, -514, p[2]) * smooth(-558, -546, p[2]); const h = y - 5 - helix * 26 - gap * 44 + smooth(14, 80, d) * (noise3(p[0] * 0.02, 1, p[2] * 0.02) * 30 + ridge(p[0] * 0.01, 2, p[2] * 0.01, 3) * 46 + 4) + noise3(p[0] * 0.05, 5, p[2] * 0.05) * 2.5 * smooth(8, 20, d); return (p[1] - h) * 0.6; };
  L.after = () => {
    const R = rng(4), free = p => ![...T1, ...T2].some(m => m.p[1] < p[1] - 9 && Math.hypot(m.p[0] - p[0], m.p[2] - p[2]) < 15), turn = (f, i) => { const a = f[Math.max(0, i - 2)].d, b = f[Math.min(f.length - 1, i + 2)].d; return a[2] * b[0] - a[0] * b[2]; };
    // the channel: lower wall outside a straight, a lip that hangs over in a bend
    const prof = (f, i) => { const t = clamp(turn(f, i) * 3, -1, 1), l = 5 + Math.max(0, t) * 6, r = 5 + Math.max(0, -t) * 6; return [[-W - 1.6, l, null], [-W - (l > 7 ? -1.4 : 0.6), l, white], [-W, l * 0.55, ice], [-W + 2.4, 0.5, ice], [0, 0, ice], [W - 2.4, 0.5, ice], [W, r * 0.55, white], [W + (r > 7 ? -1.4 : 0.6), r, null], [W + 1.6, r, null]]; };
    for (const f of [T1.slice(T1.findIndex(q => q.p[2] < 13)), T2]) { sweep(L, f, (q, i) => prof(f, i).slice(1, -1)); sweep(L, f, (q, i) => prof(f, i).slice(1, -1).map(([x, y, m]) => [x * 1.09, y + (Math.abs(x) < W ? -1.2 : 0), m == null ? null : white])); f.forEach((q, i) => { const p = prof(f, i); for (const k of [1, 7]) { const [x, y] = p[k]; if (i < f.length - 1) { const [x2, y2] = prof(f, i + 1)[k]; L.beam(off(q, x * 1.04, y + 0.2), off(f[i + 1], x2 * 1.04, y2 + 0.2), 1.3, 0.8, red); } if (i % 16 === 4) { L.beam(off(q, x * 1.06, y), off(q, x * 1.06, y + 4.6), 0.4, 0.4, 3); L.box(off(q, x * 0.98, y + 4.8), [1.6, 0.8, 1.6], 0, G('lamp')); } } if (i % 16 === 4) lamp(L, ...off(q, 0, 9), 40, 'lamp', 1.35); if (i % 9 === 0) { const g = L.heightAt(q.p[0], q.p[2]); for (const s of [-1, 1]) if (g < q.p[1] - 3 && free(off(q, s * 7, 0))) L.beam(off(q, s * 7, -1), [off(q, s * 7, 0)[0], g - 6, off(q, s * 7, 0)[2]], 1.4, 1.4, wood); } }); }
    // half the channel shut: a red wall, and an arrow to the open half
    for (const [f, i, s] of SLATS) { const q = f[i]; if (!q) continue; const g = (x, y, z) => off(q, x, y, z), b = (x0, x1, y0, y1, z0, z1, m) => L.hexa([g(x0, y0, z0), g(x1, y0, z0), g(x1, y0, z1), g(x0, y0, z1), g(x0, y1, z0), g(x1, y1, z0), g(x1, y1, z1), g(x0, y1, z1)], m), x0 = s > 0 ? 1.4 : -W - 1, x1 = s > 0 ? W + 1 : -1.4; b(x0, x1, -0.5, 13.9, -1, 1, red); b(-W - 2, W + 2, 13.9, 15.6, -1.4, 1.4, wood); for (const k of [-1, 1]) b(k * (W + 1), k * (W + 2.4), -2, 15.6, -1.4, 1.4, wood); head(L, g(s * W * 0.5 - s * 2.4, 6.7, -1), q.R.map(v => -v * s), q.U, q.d.map(v => -v), G('amber'), 3.6, 1.8); }
    // roofs of boards over the bends
    for (const [f, a, b] of [[T1, 40, 58], [T1, 98, 136], [T2, 27, 38]]) for (let i = a; i < Math.min(b, f.length - 1); i++) { const q = f[i], n = f[i + 1]; const g = (h, x, y) => off(h, x, y); L.hexa([g(q, -W - 1.4, 14.6), g(q, W + 1.4, 14.6), g(n, W + 1.4, 14.6), g(n, -W - 1.4, 14.6), g(q, -W - 1.4, 15.6), g(q, W + 1.4, 15.6), g(n, W + 1.4, 15.6), g(n, -W - 1.4, 15.6)], wood); if (i % 3 === 0) { for (const s of [-1, 1]) L.beam(g(q, s * (W + 1.3), 0), g(q, s * (W + 1.3), 15), 0.9, 0.9, wood); L.beam(g(q, -W, 13.9), g(q, W, 13.9), 0.9, 0.9, i % 12 ? wood : G('lamp')); } }
    // the start: a house on the ridge
    bx(L, [-20, 280, 12], [20, 300, 84], 1); bx(L, [-20, 299.5, 13], [20, 300.05, 84], ice); for (const s of [-1, 1]) { bx(L, [s * 13, 300, 14], [s * 16, 311, 84], wood); lamp(L, s * 9, 312, 40, 46, 'lamp', 1.6); L.beam([s * 15, 300, 22], [s * 15, 326, 22], 1.6, 1.6, wood); } bx(L, [-16, 300, 82], [16, 316, 85], wood); bx(L, [-15.8, 324, 21], [15.8, 327, 23], red);
    for (const s of [-1, 1]) L.hexa([[s * 9, 290, 14], [s * 16, 290, 14], [s * 12, 282, -30], [s * 9, 282, -30], [s * 9, 311, 14], [s * 16, 311, 14], [s * 12, 296, -30], [s * 9.4, 296, -30]].map(p => p), wood);
    // the ring in the middle stands on a tower; posts at the jump; the stadium
    const c = [78, 0, -420]; L.cyl([78, 60, -420], [78, 176, -420], 7, 5, wood, 12); L.cyl([78, 176, -420], [78, 190, -420], 11, 2, wood, 12); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, y = 163 - ((k + 0) % 8) * 5.2; L.beam([78 - 6 * Math.cos(a), y - 14, -420 - 6 * Math.sin(a)], [78 - 40 * Math.cos(a), y - 2, -420 - 40 * Math.sin(a)], 1.4, 1.4, 3); const x = 78 - 60 * Math.cos(a), z = -420 - 60 * Math.sin(a); if (k && free([x, y, z])) L.beam([x, 60, z], [x, y - 1, z], 1.8, 1.8, wood); if (k) L.beam([x, y - 2, z], [78 - 48 * Math.cos(a), y - 2, -420 - 48 * Math.sin(a)], 1.4, 1.4, 3); }
    for (const q of [T1.at(-1), T2[0]]) for (const s of [-1, 1]) L.beam(off(q, s * 11, -20), off(q, s * 11, 14), 1.4, 1.4, red);
    bx(L, [-86, -10, -924], [-26, 7, -846], 1); bx(L, [-86, 6.5, -924], [-26, 7.06, -847], ice); for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) bx(L, [-56 + s * (17 + k * 4), 7, -920], [-56 + s * (21 + k * 4), 10 + k * 3, -850], white); lamp(L, -56 + s * 12, 26, -880, 60, 'lamp', 1.7); } bx(L, [-88, 7, -927], [-24, 20, -923], wood);
    // firs
    for (let i = 0; i < 130; i++) { const q = mid[R() * mid.length | 0], s = R() < 0.5 ? -1 : 1, o = 20 + R() * 50, x = q.p[0] + q.R[0] * s * o, z = q.p[2] + q.R[2] * s * o; if (mid.some(m => Math.hypot(m.p[0] - x, m.p[2] - z) < 17) || Math.hypot(x - 78, z + 420) < 70 || (z < -838) || (z > 0 && Math.abs(x) < 26)) continue; const g = L.heightAt(x, z), h = 9 + R() * 9; if (g < -50) continue; L.cyl([x, g - 1, z], [x, g + 3, z], 0.8, 0.7, P('brown'), 5, false); for (let k = 0; k < 3; k++) L.cyl([x, g + 1.6 + k * h * 0.27, z], [x, g + 1.6 + h * (0.42 + k * 0.27), z], h * (0.32 - k * 0.075), 0.1, k === 2 ? ice : P('forest'), 6); }
  };
  L.checkpoints = [0, near(L, [-102, 245, -186]), near(L, [30, 169, -420]), near(L, [30, 114, -468]), near(L, [-50, 49, -656])];
});

// 40 ── the last castle: up the wall against the stones, on through the sparks, and then straight down through the middle of it
const walkY = z => 14 + clamp(-10 - z, 0, 361) * 0.16, KEEP = [0, 0, -430];
def('stormhold', {
  name: 'Stormhold', theme: 'fortress', ceil: 25, range: 70, pad: 130, cell: 6, y0: -110, y1: 150, clearR: 5,
  path: [[0, 17, 52, 4], [0, 23, 20, 6], [6, walkY(-12) + 8, -12, 6], ...[[8, -34], [8, -62], [-8, -98], [-8, -122], [8, -158], [0, -186], [0, -200], [0, -240], [0, -290], [0, -340]].map(([x, z]) => [x, walkY(z) + 8, z, 6]), [0, 80, -370, 6], [0, 81, -394, 6], [0, 80, -412, 6], [5, 70, -425, 6], [9, 52, -430, 6], [8, 36, -430, 6], [-8, 10, -430, 6], [-8, -8, -430, 6], [8, -34, -430, 6], [8, -52, -430, 6], [1, -76, -430, 6], [0, -87.4, -430, 4]]
}, L => {
  const dark = P('stone'), slate = P('steel'), red = P('crimson'), way = G('amber'), K = KEEP;
  L.terrain = p => { const x = Math.abs(p[0]), z = p[2], n = noise3(p[0] * 0.03, 1, z * 0.03) * 12 + ridge(p[0] * 0.012, 3, z * 0.012, 3) * 22; const h = Math.max(-28 + n * 0.3, lerp(-28, walkY(z) - 26 + n * 0.5, smooth(78, 24, x) * smooth(-520, -470, z) * smooth(12, -20, z))); return (p[1] - h) * 0.6; };
  L.carve(p => Math.max(Math.hypot(p[0], p[2] - K[2]) - 23, -94 - p[1], p[1] - 90), [[-30, -98, -460], [30, 94, -400]], 3);
  for (const b of [[-140, -560, -40, 180], [40, -560, 140, 180], [-40, -372, 40, 180]]) L.water(-14, b);
  const turret = (x, z, r, y0, y1, h) => { L.cyl([x, y0, z], [x, y1, z], r * 1.08, r, 1, 14, false); L.cyl([x, y1, z], [x, y1 + 5, z], r * 1.25, r * 1.25, 6, 14); L.cyl([x, y1 + 5, z], [x, y1 + 5 + h, z], r * 1.4, 0.2, slate, 14); };
  L.after = () => {
    bx(L, [-20, -30, 0], [20, 14, 70], 1);
    // the wall: a road between two parapets
    const zs = [0, -10, -50, -90, -130, -170, -210, -250, -290, -330, -371, -402]; for (let i = 0; i < zs.length - 1; i++) { const a = zs[i], b = zs[i + 1], ya = walkY(a), yb = walkY(b), slope = (x0, x1, d0, d1, m) => L.hexa([[x0, ya + d0, a], [x1, ya + d0, a], [x1, yb + d0, b], [x0, yb + d0, b], [x0, ya + d1, a], [x1, ya + d1, a], [x1, yb + d1, b], [x0, yb + d1, b]], m); slope(-17, 17, -8, 0, 6); for (const s of [-1, 1]) { const gap = s < 0 && i === 0; slope(s > 0 ? 16 : -20, s > 0 ? 20 : -16, -34, gap ? -0.5 : 9, 1); if (!gap) torch(L, s * 16, (ya + yb) / 2 + 6, (a + b) / 2, -s, 0, 40, 'flame', 1.8); } }
    // the hatch the stones come from
    { const y = walkY(-180); L.box([-15.7, y + 5, -180], [0.8, 11, 12], 0, P('black')); L.box([-15.4, y + 11, -180], [1.6, 1.6, 14], 0, way); }
    // the gatehouse half way
    { const y = walkY(-200); wall(L, 2, -202, 6, [-22, 22, y - 30, y + 34], [[-9, 9, y, y + 18]], 1, way, 1.4); for (const s of [-1, 1]) turret(s * 24, -202, 7, y - 50, y + 36, 14); }
    // spark gates
    for (const z of [-240, -290, -340]) { const y = walkY(z); for (const s of [-1, 1]) { L.box([s * 15.2, y + 9, z], [2.6, 22, 3], 0, slate); for (const q of [3.4, 7.6, 11.8, 16]) L.cyl([s * 14.4, y + q, z], [s * 13.2, y + q, z], 0.9, 0.5, M('bronze'), 8); } L.box([0, y + 21, z], [33, 2, 3], 0, slate); lamp(L, 0, y + 10, z + 6, 36, 'sky', 1.6); }
    // the keep
    const y = walkY(-388); wall(L, 2, -400, 5, [-34, 34, 30, 118], [[-8, 8, y + 1, y + 18]], 1, way, 1.4); for (const s of [-1, 1]) { turret(s * 36, -402, 9, 0, 122, 22); L.box([s * 18, y + 24, -396.8], [7, 28, 0.6], 0, red); bx(L, [s * 31, 0, -462], [s * 35, 116, -402], 1); } bx(L, [-34, 0, -465], [34, 116, -461], 1); L.hexa([[-37, 116, -398], [37, 116, -398], [37, 116, -466], [-37, 116, -466], [-6, 146, -426], [6, 146, -426], [6, 146, -438], [-6, 146, -438]], slate); lamp(L, 0, y + 16, -388, 44, 'lamp', 2);
    // straight down: half floors by turns, lit on the edge
    curved(L, K, 22, 2, -94, 108, 0, 360, [[90, 16.4, y + 1, y + 18]], dark, 0, 10); plate(L, K, 0.3, 23, 106, 108, 0, 360, dark, undefined, 15); bx(L, [-9, y - 6, -410], [9, y + 1, -402], 1); plate(L, K, 0.3, 23, -94, -90, 0, 360, 1, undefined, 15);
    for (const [h, s] of [[46, -1], [2, 1], [-42, -1]]) { for (let k = 0; k < 12; k++) { const a = (s > 0 ? -90 : 90) + k * 15, p = pol(K, 22, a, 0), q = pol(K, 22, a + 15, 0); L.hexa([[-s * 0.5, h - 3, p[2]], [p[0], h - 3, p[2]], [q[0], h - 3, q[2]], [-s * 0.5, h - 3, q[2]], [-s * 0.5, h, p[2]], [p[0], h, p[2]], [q[0], h, q[2]], [-s * 0.5, h, q[2]]], 6); } bx(L, [-s * 1, h - 3.2, K[2] - 21], [s * 0.1, h + 0.2, K[2] + 21], way); lamp(L, -s * 9, h + 4, K[2], 38, 'amber', 1.8); }
    for (const h of [80, 24, -20, -64]) lamp(L, 0, h, K[2], 42, 'flame', 1.8); lamp(L, 0, -78, K[2] + 8, 36, 'lamp', 2);
  };
  const r = 4, at = (x, z) => [x, +(walkY(z) + r).toFixed(2), z];
  L.movers.push({ type: 'roll', path: [[-24, +(walkY(-180) + r).toFixed(2), -180], at(-9, -179), at(-8, -160), at(8, -126), at(8, -98), at(-8, -62), at(-8, -34), at(-9, -14), [-26, 17, -5], [-46, -30, -2]], r, gap: 62, speed: 19, phase: 0.2, mat: 12 });
  for (const [i, z] of [-240, -290, -340].entries()) for (const q of [3.4, 7.6, 11.8, 16]) L.movers.push({ type: 'arc', a: [-13.4, +(walkY(z) + q).toFixed(2), z], b: [13.4, +(walkY(z) + q).toFixed(2), z], period: 2.6, on: 0.95, phase: +(0.1 + i * 0.48).toFixed(2), warn: 0.55 });
  L.checkpoints = [0, near(L, [0, walkY(-212) + 8, -212]), near(L, [0, 80.5, -382])];
});
