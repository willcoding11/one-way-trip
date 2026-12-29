// Levels 21 to 30, the first half of the second campaign. Same rules as levels.mjs: forward is -Z, path = [x, y, z, clearance], valley = [x, floorY, z, half width].
// Materials 20 to 24 are painted: L.tone is the number of the paint (PAL in src/gfx.js).
import { noise3, smooth, lerp, clamp, sdBox } from './kit.mjs';
import { sampleRoute } from '../src/route.js';
import { def, rng, valley, slab } from './levels.mjs';

const PI = Math.PI;
// route distance of the place nearest to a point
const near = (L, q) => { let b = 0, d = 1e9; for (const r of L.route) { const e = q.reduce((s, v, i) => s + (v == null ? 0 : (r[i] - v) ** 2), 0); if (e < d) { d = e; b = r.s; } } return b; };
const far = (L, x, z) => Math.min(...L.route.map(q => Math.hypot(q[0] - x, q[2] - z)));
const paint = (L, k, f) => { const o = L.tone; L.tone = k; f(); L.tone = o; };
// places along a line: p, forward d, right r (always level), up u, and at(right, up, forward), lvl(right, absolute height, forward)
const along = (pts, step) => { const s = sampleRoute(pts, step); return s.map((p, i) => {
  const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), d = [0, 1, 2].map(k => (b[k] - a[k]) / l), h = Math.hypot(d[0], d[2]) || 1, r = [-d[2] / h, 0, d[0] / h], u = [r[1] * d[2] - r[2] * d[1], r[2] * d[0] - r[0] * d[2], r[0] * d[1] - r[1] * d[0]];
  return { p, d, r, u, s: p.s, yaw: Math.atan2(-d[0], -d[2]), at: (x, y, z = 0) => [0, 1, 2].map(k => p[k] + r[k] * x + u[k] * y + d[k] * z), lvl: (x, y, z = 0) => [p[0] + r[0] * x + d[0] / h * z, y, p[2] + r[2] * x + d[2] / h * z] };
}); };
// curved sheet f(u, v), 0..1 each. hole(u, v): leaves that piece out
const shell = (L, f, nu, nv, mat, hole) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i / nu, b = (i + 1) / nu, c = j / nv, d = (j + 1) / nv; if (!hole?.((a + b) / 2, (c + d) / 2)) L.face([f(a, c), f(b, c), f(b, d), f(a, d)], mat); } };
// round limb through points [x, y, z, r], with closed joints
const nrm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const tube = (L, pts, mat, n = 6) => {
  let R = null; const rings = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = nrm([0, 1, 2].map(k => b[k] - a[k])); R ??= Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; const k = R[0] * d[0] + R[1] * d[1] + R[2] * d[2]; R = nrm(R.map((v, q) => v - d[q] * k)); const U = cross(R, d); return Array.from({ length: n }, (_, q) => { const t = q / n * 2 * PI; return [0, 1, 2].map(k => p[k] + (R[k] * Math.cos(t) + U[k] * Math.sin(t)) * p[3]); }); });
  for (let i = 0; i < rings.length - 1; i++) for (let q = 0; q < n; q++) L.face([rings[i][q], rings[i][(q + 1) % n], rings[i + 1][(q + 1) % n], rings[i + 1][q]], mat, 0.92); L.face(rings[0], mat, 0.8); L.face(rings.at(-1), mat, 0.8);
};

// 21 ── inside one enormous serpent: in at the jaws, down the winding cage of its ribs, narrower and narrower, out at the tail
def('boneyard', {
  name: 'Boneyard', theme: 'bone', ceil: 26, range: 55, pad: 120,
  path: [[0, 13, 30, 4], [0, 22, -30, 9], [0, 22, -100, 9], [4, 22, -165, 9], [34, 22, -228, 9], [95, 22, -256, 9], [155, 24, -282, 9], [186, 30, -338, 9], [176, 44, -400, 9], [138, 58, -446, 9], [82, 64, -470, 9], [28, 54, -496, 9], [-12, 34, -534, 9], [-28, 22, -590, 9], [-8, 20, -645, 9], [40, 20, -680, 9], [54, 20, -728, 9], [36, 20, -768, 9], [-4, 20, -792, 9], [-52, 20, -802, 9], [-105, 19, -806, 9], [-165, 11.5, -808, 4]],
  valley: [[0, 9, 120, 40], [0, 12, -30, 34], [0, 12, -100, 34], [4, 13, -165, 25], [34, 13, -228, 25], [95, 13, -256, 25], [155, 15, -282, 25], [186, 21, -338, 24], [176, 35, -400, 24], [138, 49, -446, 24], [82, 55, -470, 23], [28, 45, -496, 23], [-12, 25, -534, 23], [-28, 13, -590, 22], [-8, 11, -645, 21], [40, 11, -680, 21], [54, 11, -728, 20], [36, 11, -768, 20], [-4, 11, -792, 20], [-52, 11, -802, 24], [-105, 10, -806, 36], [-165, 8, -808, 40], [-260, 9, -810, 36]]
}, L => {
  L.terrain = valley({ wall: 46, run: 26, rough: 3.4, hills: 22, seed: 211, bump: 0.7, terrace: 3 });
  L.checkpoints = [0, ...[[34, 22, -228], [186, 30, -338], [82, 64, -470], [-28, 22, -590], [52, 20, -735]].map(p => near(L, p))];
  L.after = () => {
    const from = near(L, [2, 22, -160]), to = near(L, [-60, 20, -802]), F = along(L.path, 11).filter(f => f.s > from && f.s < to), R = rng(5), B = 20;
    paint(L, 0, () => {
      F.forEach((f, i) => { // one vertebra and two ribs each
        const t = i / (F.length - 1), r = lerp(17, 10.5, t), h = r * 0.9, g = L.heightAt(f.p[0], f.p[2]), low = -Math.asin(clamp((f.p[1] - g + 2) / h, 0, 0.97)), T = lerp(1.7, 1, t);
        L.cyl(f.at(0, h + 1, -3.6), f.at(0, h + 1, 3.6), 1.6 * T + 0.6, 1.3 * T + 0.6, B, 7); L.beam(f.at(0, h + 1, -1), f.at(0, h + 4.7 * T + 1.5, 3.5), 1, 2.6, B);
        for (const s of [-1, 1]) { const broken = R() < 0.07 && i > 4, end = broken ? 0.45 : low, N = 7; tube(L, Array.from({ length: N + 1 }, (_, k) => { const a = lerp(PI / 2, end, k / N); return [...f.at(s * Math.cos(a) * r, Math.sin(a) * h, Math.sin(k / N * PI) * -2.4), T * (0.75 + 0.45 * Math.sin(k / N * PI))]; }), B, 6); }
      });
      // splinters standing in the cage, once left, once right
      let side = 1; for (let i = 7; i < F.length - 4; i += 6) { const f = F[i], t = i / F.length, bend = F[i - 2].yaw - F[i + 2].yaw; if (Math.abs(Math.atan2(Math.sin(bend), Math.cos(bend))) > 0.5) continue; const o = lerp(6.6, 5.7, t) * side, g = L.heightAt(f.p[0] + f.r[0] * o, f.p[2] + f.r[2] * o); tube(L, [[...f.lvl(o * 1.35, g - 2, -2), 1.8], [...f.lvl(o, f.p[1] + 1, 0), 1.35], [...f.lvl(o * 1.15, f.p[1] + lerp(12, 8, t), 3), 0.8]], B, 7); side = -side; }
      // the skull: upper half a shell with eyes and nostrils, jaws on the ground
      const w = u => lerp(12, 21, smooth(0, 0.55, u)), base = u => 22 + lerp(10.5, -5, smooth(0.12, 0.8, u)), top = u => lerp(5, 22, smooth(0.12, 0.66, u)) - 5 * smooth(0.75, 1, u), z = u => -90 - u * 66;
      const eye = [[0.5, 0.235], [0.5, 0.765]], P = (u, v) => [Math.cos(v * PI) * w(u), base(u) + Math.max(0, Math.sin(v * PI)) ** 0.75 * top(u), z(u)];
      shell(L, P, 22, 20, B, (u, v) => eye.some(([a, b]) => Math.hypot((u - a) * 66, (v - b) * 58) < 6.6) || Math.hypot((u - 0.1) * 66, (Math.abs(v - 0.5) - 0.1) * 40) < 2.2);
      for (const [a, b] of eye) tube(L, Array.from({ length: 15 }, (_, k) => { const t = k / 14 * 2 * PI; return [...P(a + Math.cos(t) * 0.112, b + Math.sin(t) * 0.128), 1.3]; }), B, 6);
      for (const s of [-1, 1]) {
        tube(L, Array.from({ length: 9 }, (_, k) => { const u = k / 8; return [s * w(u), base(u), z(u), 1.5]; }), B, 6); tube(L, [[s * 22, 24, -158, 3], [s * 21, 14.5, -146, 3.2], [s * 17, 12.8, -118, 2.6], [s * 11, 13.4, -92, 2.2], [0, 13.6, -84, 2]], B, 7);
        for (let k = 0; k < 8; k++) { const u = k * 0.075 + 0.02, l = k === 1 ? 9 : 5 - k * 0.2, q = k / 8, x = lerp(9, 17, q); L.cyl([s * w(u), base(u), z(u)], [s * (w(u) - 0.6), base(u) - l, z(u) - 1], 1.2, 0.12, B, 6); L.cyl([s * x, 14, lerp(-90, -118, q)], [s * (x + 0.4), 14 + (k === 0 ? 7 : 3.6), lerp(-90, -118, q) - 1], 1.1, 0.12, B, 6); }
      }
      tube(L, Array.from({ length: 9 }, (_, k) => [...P(0, k / 8), 1.6]), B, 6); for (const x of [-6, -2, 2, 6]) L.cyl([x, base(0) + 3, -90], [x, base(0) - 2.4, -91], 1.1, 0.12, B, 6);
      // a hand around the tank, open to the side you come from
      const [ex, , ez] = L.path.at(-1), gy = 9; for (const a of [-2.3, -1.15, 0, 1.15, 2.3]) { const c = -Math.cos(a), s = Math.sin(a), q = (r, y, w) => [ex + c * r, gy + y, ez + s * r, w], J = [q(17, -2, 2.4), q(23, 9, 2), q(23, 20, 1.7), q(17, 28, 1.3), q(11, 30, 0.5)]; for (let k = 0; k < 4; k++) L.cyl(J[k].slice(0, 3), J[k + 1].slice(0, 3), J[k][3], J[k + 1][3], B, 7); for (const j of J.slice(0, 4)) L.ball(j.slice(0, 3), j[3] * 1.35, B, j[3] * 1.35, 1, 7, 4); }
      const E = along(L.path, 4).filter(f => f.s > to + 6); E.forEach((f, i) => { if (i % 3 || i > E.length - 9) return; const t = i / E.length, o = 14 - t * 3; for (const s of [-1, 1]) { const g = L.heightAt(...[0, 2].map(k => f.p[k] + f.r[k] * o * s)); tube(L, [[...f.lvl(s * o, g - 2), 1.1], [...f.lvl(s * (o + 1.5), g + 7 - t * 3), 1], [...f.lvl(s * (o - 1.5), g + 14 - t * 6), 0.3]], B, 6); } });
    });
  };
});

// 22 ── streets between tall stacks of containers, while cranes carry orange bundles straight across; at the end a ship at the quay
def('quayside', {
  name: 'Quayside', theme: 'harbour', ceil: 16, range: 46, pad: 95, y0: -30, y1: 110, onRoof: true, skirt: false,
  path: [[0, 12, 30, 4], [0, 20, -30, 9], [0, 20, -120, 9], [0, 20, -195, 9], [-14, 20, -230, 9], [-48, 20, -245, 9], [-95, 20, -246, 9], [-140, 20, -247, 9], [-172, 20, -262, 9], [-186, 20, -296, 9], [-186, 20, -360, 9], [-186, 21, -420, 9], [-186, 31, -468, 9], [-186, 35, -500, 8], [-186, 28.75, -540, 4]]
}, L => {
  L.terrain = p => p[1] - 8; const D = [[-370, -30, -592], [-2, 8.5, -502]]; // the dock
  L.carve(p => sdBox(p, [-186, 5, -547], [184, 30, 45]), [[-384, -40, -606], [12, 50, -488]], 0.5, 0); L.water(2, [-370, -592, -2, -502], 5.5);
  L.checkpoints = [0, ...[[-95, 20, -246], [-186, 20, -360]].map(p => near(L, p))];
  // [x, z, across x?, phase]: the bundle goes from the stack on one side to the stack on the other
  const load = [[0, -105, 1, 0], [0, -165, 1, 0.5], [-100, -246, 0, 0.2], [-186, -330, 1, 0.1], [-186, -388, 1, 0.45]];
  load.forEach(([x, z, ax, phase]) => { const o = v => ax ? [x + v, 0, z] : [x, 0, z + v], size = (a, h, b) => ax ? [a, h, b] : [b, h, a]; for (const [y, s, mat, tone] of [[19, size(15, 23.6, 9), 21, 2], [46, size(1, 30, 1), 3, 0]]) { const a = o(-24), b = o(24); a[1] = b[1] = y; L.movers.push({ type: 'slide', a, b, size: s, period: 8.4, phase, snap: 1.9, mat, tone }); } });
  L.after = () => {
    const R = rng(22), got = [], hit = (x, z, a, b) => got.some(g => Math.abs(g[0] - x) < g[2] + a - 0.1 && Math.abs(g[1] - z) < g[3] + b - 0.1), route = L.route.filter((_, i) => i % 2 === 0);
    const stack = (x, z, ax) => { // ax: long side along x
      const a = ax ? 11 : 8.8, b = ax ? 8.8 : 11; if (hit(x, z, a, b) || z - b < D[1][2] + 6) return; const d = Math.min(...route.map(q => Math.hypot(Math.max(0, Math.abs(q[0] - x) - a), Math.max(0, Math.abs(q[2] - z) - b)))); if (d < 15.2 || d > 60 || z > 45 && Math.abs(x) < 24) return;
      if (load.some(([lx, lz, lax]) => Math.abs(lx - x) < a + (lax ? 33 : 6) && Math.abs(lz - z) < b + (lax ? 6 : 33))) return;
      got.push([x, z, a, b]); const n = 4 + (R() * 1.6 | 0), k = R() < 0.6 ? 9 : 6; for (let i = 0; i < n; i++) paint(L, k, () => L.box([x, 8 + i * 12.6 + 6.2, z], [a * 2 - 0.4, 12.2, b * 2 - 0.4], 0, 21));
    };
    for (const o of [-1, 1]) { for (let z = 70; z > -490; z -= 22.6) { stack(o * 24.4, z, 0); stack(-186 + o * 24.4, z, 0); } for (let x = -230; x < 40; x += 22.6) stack(x, -246 + o * 24.4, 1); }
    for (let x = -260; x < 90; x += 17.8) for (let z = 80; z > -490; z -= 22.6) stack(x, z, 0);
    // cranes over the streets
    const crane = (x, z, ax) => { const P = (u, y, v) => ax ? [x + u, y, z + v] : [x + v, y, z + u], S = (a, h, b) => ax ? [a, h, b] : [b, h, a]; for (const v of [-9.5, 9.5]) { for (const u of [-34, 34]) L.box(P(u, 35, v), S(2.6, 56, 2.6), 0, 3); L.box(P(0, 62, v), S(74, 3.4, 2.4), 0, 3); } for (const u of [-34, 34]) L.box(P(u, 62, 0), S(3, 3.4, 22), 0, 3); };
    load.forEach(([x, z, ax]) => crane(x, z, ax));
    // the ship: red hull, flat deck to end on, white bridge, a block of cargo
    const zc = -540, W = 24, dk = 26; paint(L, 1, () => { L.box([-180, 11, zc], [240, 28, W * 2], 0, 20); L.hexa([[-300, -3, zc - W], [-300, -3, zc + W], [-326, -3, zc + 1], [-326, -3, zc - 1], [-300, dk, zc - W], [-300, dk, zc + W], [-346, dk + 5, zc + 1], [-346, dk + 5, zc - 1]], 20); });
    paint(L, 8, () => { for (const s of [-1, 1]) for (const [x, l] of [[-261, 78], [-108, 96]]) L.box([x, dk + 0.6, zc + s * (W - 0.6)], [l, 2.4, 1.4], 0, 20); L.box([-94, dk + 17, zc], [22, 34, 40], 0, 20); }); paint(L, 10, () => L.box([-105.3, dk + 27, zc], [0.6, 4, 36], 0, 20)); paint(L, 1, () => L.cyl([-78, dk - 1, zc], [-78, dk + 36, zc], 6, 6, 20, 14));
    L.box([-180, dk - 0.4, zc], [239, 1.2, W * 2 - 2], 0, 1); for (let i = 0; i < 2; i++) paint(L, 9, () => L.box([-262, dk + 6.4 + i * 12.6, zc], [44, 12.2, 34], 0, 21));
    for (let z = -20; z > -200; z -= 16) L.box([0, 8.15, z], [0.8, 0.3, 8], 0, 6); for (let z = -290; z > -480; z -= 16) L.box([-186, 8.15, z], [0.8, 0.3, 8], 0, 6);
  };
});

// wall across a frame `at` with one right-angled opening [x0, x1, y0, y1]
const wall = (L, at, [X0, X1, Y0, Y1], [a, b, c, e], d, mat, mats) => { for (const [x0, x1, y0, y1] of [[X0, a, Y0, Y1], [b, X1, Y0, Y1], [a, b, Y0, c], [a, b, e, Y1]]) if (x1 - x0 > 0.05 && y1 - y0 > 0.05) L.hexa([at(x0, y0, -d / 2), at(x1, y0, -d / 2), at(x1, y0, d / 2), at(x0, y0, d / 2), at(x0, y1, -d / 2), at(x1, y1, -d / 2), at(x1, y1, d / 2), at(x0, y1, d / 2)], mat, mats); };
const rim = (L, at, [a, b, c, e], d, w = 1, mat = 7) => { wall(L, at, [a - w, b + w, c - w, e + w], [a, b, c, e], d, mat); };
// hull of a ship. Its own directions: x to the right, y up from the keel, z to the front; u runs 0 at the bow to 1 at the stern
const ship = (L, { p, yaw, roll = 0, pitch = 0, l, w, h, tone = 7, low = 22, u0 = 0, u1 = 1, nu = 26, hole, deck, ribs = true, cut = [] }) => {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const at = (x, y, z = 0) => { const X = x * cr - y * sr, Y0 = x * sr + y * cr, Y = Y0 * cp + z * sp, Z = z * cp - Y0 * sp; return [p[0] + X * cy - Z * sy, p[1] + Y, p[2] - X * sy - Z * cy]; };
  const q = (u, v, k = 1) => { const c = Math.cos(v * PI), s = Math.max(0, Math.sin(v * PI)), y = 1 - s ** 0.4, W = w * smooth(-0.06, 0.36, u) ** 0.8 * (1 - 0.22 * smooth(0.8, 1, u)), b = 1 - smooth(0, 0.4, u); return [-W * k * Math.sign(c) * Math.abs(c) ** 0.4 * lerp(1, lerp(0.35, 1, y), b), h * (y * k + (1 - k) * 0.5) + 4 * b * b * y, l / 2 - u * l - (1 - y) * 12 * b]; };
  const N = l < 40 ? 10 : 22, f = (u, v, k) => at(...q(u, v, k));
  for (let i = 0; i < nu; i++) for (let j = 0; j < N; j++) { const a = lerp(u0, u1, i / nu), b = lerp(u0, u1, (i + 1) / nu), V = v => 0.5 - 0.5 * Math.sign(0.5 - v) * Math.abs(1 - 2 * v) ** 0.8, c = V(j / N), d = V((j + 1) / N);
    for (const t of [[[a, c], [b, c], [b, d]], [[a, c], [b, d], [a, d]]]) { const m = [0, 1].map(k => (t[0][k] + t[1][k] + t[2][k]) / 3), o = q(...m); if (!hole?.(...o)) paint(L, o[1] < h * 0.36 ? low : o[1] > h * 0.93 ? 8 : tone, () => L.face(t.map(e => f(...e)), 23)); } }
  if (ribs) paint(L, low, () => { for (let z = l / 2 - u0 * l - 8; z > l / 2 - u1 * l; z -= 11) { const u = (l / 2 - z) / l; for (let j = 0; j < 14; j++) { const A = q(u, j / 14, 0.965), B = q(u, (j + 1) / 14, 0.965); if (!hole?.(...A) && !hole?.(...B)) L.beam(at(...A), at(...B), 1, 1.5, 20); } } });
  if (deck) { const n = nu; for (let i = 0; i < n; i++) { const a = lerp(u0, u1, i / n), b = lerp(u0, u1, (i + 1) / n), A = q(a, 0), B = q(b, 0), z = (A[2] + B[2]) / 2; if (deck(z)) L.hexa([at(-A[0], h - 1.2, A[2]), at(A[0], h - 1.2, A[2]), at(B[0], h - 1.2, B[2]), at(-B[0], h - 1.2, B[2]), at(-A[0], h, A[2]), at(A[0], h, A[2]), at(B[0], h, B[2]), at(-B[0], h, B[2])], 8); } }
  if (u1 === 1) { const A = Array.from({ length: 13 }, (_, k) => f(1, k / 12)); paint(L, tone, () => L.face(A, 23)); }
  for (const u of cut) { const z = l / 2 - u * l, W = Math.abs(q(u, 0)[0]) * 0.985; paint(L, low, () => { wall(L, (x, y, e) => at(x, y, z + e), [-W, W, 0.5, h - 0.5], [0, 0, 0, 0], 1, 23); }); for (const y of [h * 0.33, h * 0.66]) L.hexa([at(-W, y, z - 6), at(W, y, z - 6), at(W, y, z + 6), at(-W, y, z + 6), at(-W, y + 1, z - 6), at(W, y + 1, z - 6), at(W, y + 1, z + 6), at(-W, y + 1, z + 6)], 8); }
  if (l > 40) for (let z = l / 2 - Math.max(u0, 0.1) * l - 4; z > l / 2 - u1 * l + 3; z -= 7) { const W = Math.abs(q((l / 2 - z) / l, 0)[0]); for (const s of [-1, 1]) if (!hole?.(s * W, h * 0.8, z)) { const c = (r, o) => Array.from({ length: 8 }, (_, k) => at(s * (W + o), h * 0.8 + Math.sin(k * PI / 4) * r, z + Math.cos(k * PI / 4) * r)); L.face(c(1.5, 0.2), 6); paint(L, 10, () => L.face(c(1.05, 0.35), 20)); } }
  return at;
};
// what stands on a deck: z along the ship, y = height of the deck
const bridgeHouse = (L, at, y, z, w, tone) => { const B = (x, a, e, s, m, t = 0) => paint(L, t, () => { const [i, j, k] = s.map(v => v / 2); L.hexa([at(x - i, a - j, e - k), at(x + i, a - j, e - k), at(x + i, a - j, e + k), at(x - i, a - j, e + k), at(x - i, a + j, e - k), at(x + i, a + j, e - k), at(x + i, a + j, e + k), at(x - i, a + j, e + k)], m); }); B(0, y + 4, z, [w, 8, 20], 23, 8); B(0, y + 11, z + 2, [w * 0.8, 6, 12], 23, 8); for (const [a, b, c] of [[y + 5, 20.3, w + 0.3], [y + 12, 14.4, w * 0.8 + 0.3]]) B(0, a, z + (a > y + 9 ? 1 : 0), [c, 1.6, b], 20, 10); L.cyl(at(0, y + 8, z - 5), at(0, y + 22, z - 7), 3, 2.7, 7, 10); paint(L, tone, () => L.cyl(at(0, y + 17, z - 6.3), at(0, y + 20, z - 6.8), 3.1, 3, 20, 10)); };
const mast = (L, at, y, z, h, w) => { L.cyl(at(0, y, z), at(0, y + h, z - 1), 0.8, 0.4, 8, 6); L.beam(at(-w * 0.6, y + h * 0.62, z - 0.7), at(w * 0.6, y + h * 0.62, z - 0.7), 0.6, 0.6, 8); for (const s of [-1, 1]) for (const e of [-8, 8]) L.beam(at(s * w * 0.9, y, z + e), at(0, y + h * 0.9, z - 1), 0.25, 0.25, 3); };

// 23 ── the sea is out and the ships lie in the mud: in at a stern and out at the bow, through the side of the next, between the halves of a broken one, under one that leans
def('low-water', {
  name: 'Low Water', theme: 'silt', ceil: 15, range: 50, pad: 110, clearR: 8,
  path: [[0, 13, 30, 4], [0, 19, -30, 8], [0, 18, -75, 8], [-6, 17, -118, 8], [6, 17, -166, 8], [0, 18, -212, 8], [10, 19, -256, 8], [36, 19, -297, 8], [62, 19, -337, 8], [90, 19, -380, 8], [114, 20, -425, 8], [120, 20, -470, 8], [97, 20, -503, 8], [73, 20, -535, 8], [73, 20, -580, 8], [62, 19, -618, 8], [32, 18, -641, 8], [-8, 17, -649, 8], [-60, 17, -650, 8], [-115, 19, -665, 8], [-142, 20, -710, 8], [-146, 20, -765, 8], [-146, 20, -815, 8], [-146, 12, -885, 4]],
  valley: [[0, 7, 120, 30], [0, 3, -40, 26], [0, 0, -75, 13], [0, 0, -212, 13], [10, 1, -256, 32], [62, 1, -337, 36], [96, 2, -425, 40], [96, 2, -535, 40], [78, 2, -590, 36], [60, 2, -624, 32], [30, 2, -640, 29], [-8, 2, -648, 27], [-60, 2, -650, 27], [-115, 2, -665, 27], [-142, 2, -710, 24], [-146, 3, -765, 24], [-146, 5, -815, 28], [-146, 7, -990, 34]]
}, L => {
  L.terrain = valley({ wall: 50, run: 20, rough: 3, hills: 20, seed: 77, bump: 2.6 }); L.water(1.4, null, 6);
  L.checkpoints = [0, ...[[10, 19, -256], [114, 20, -425], [73, 20, -580], [-128, 20, -685]].map(p => near(L, p))]; for (const [x, z] of [[10, -256], [114, -425], [73, -580], [-128, -685]]) slab(L, x, 5, z, 14);
  for (const [z, phase] of [[-752, 0], [-798, 0.5]]) L.movers.push({ type: 'swing', c: [-146, 62, z], yaw: 0, amp: 0.36, period: 6.2, phase, parts: [{ y: 17, size: [1.1, 34, 1.1], mat: 3 }, { y: 40, size: [2.4, 16, 2.4], mat: 23, tone: 10 }, { y: 47, size: [15, 2.8, 2.8], mat: 23, tone: 10 }, { y: 44, x: -7, size: [2.4, 6, 2.4], mat: 23, tone: 10 }, { y: 44, x: 7, size: [2.4, 6, 2.4], mat: 23, tone: 10 }] });
  L.after = () => {
    const n = (x, y, z) => noise3(x * 0.23, y * 0.23, z * 0.23) * 3.2;
    // A: in at the open stern, out where the bow was
    const A = ship(L, { p: [0, -3, -142], yaw: 0, l: 176, w: 17, h: 39, tone: 6, u0: 0.18, u1: 0.93, deck: z => Math.abs(z - 27) > 8 && Math.abs(z + 24) > 9, hole: (x, y, z) => z > 44 + n(x, y, 0) || z < -62 + n(x, y, 9) || Math.hypot(z - 4, y - 24) < 7 + n(x, y, z) && x > 0 });
    for (const [z, o] of [[24, -6], [-24, 6]]) { const at = (x, y, e) => A(x, y, -z + e); paint(L, 22, () => wall(L, at, [-16.6, 16.6, 0, 38], [o - 8, o + 8, 12.5, 29], 1.6, 23)); rim(L, at, [o - 8, o + 8, 12.5, 29], 2.4); }
    // B: across the channel, torn open right through the middle
    const f = along(L.path, 5).reduce((a, b) => Math.hypot(b.p[0] - 62, b.p[2] + 337) < Math.hypot(a.p[0] - 62, a.p[2] + 337) ? b : a), gap = (x, y, z) => Math.hypot((z - (x > 0 ? -2 : 2)) / 15.5, (y - 22) / 13) + n(x, y, z) * 0.06 < 1;
    const B = ship(L, { p: [62, -3, -337], yaw: f.yaw + PI / 2, l: 170, w: 14, h: 47, tone: 1, low: 10, nu: 38, hole: gap, deck: () => true }); for (const z of [-20, 20]) paint(L, 9, () => wall(L, (x, y, e) => B(x, y, z + e), [-13.6, 13.6, 0, 46], [0, 0, 0, 0], 1, 23)); bridgeHouse(L, B, 47, -38, 20, 1);
    // C: one ship in two halves, past the open end of the one, then of the other
    const C1 = ship(L, { p: [103, -4, -470], yaw: -PI / 2, l: 170, w: 12, h: 44, tone: 6, low: 22, u0: 0.5, cut: [0.53], deck: () => true, hole: (x, y, z) => z > -2 + n(x, y, z) }), C2 = ship(L, { p: [89, -4, -535], yaw: -PI / 2, l: 170, w: 12, h: 44, tone: 6, low: 22, u1: 0.5, cut: [0.47], deck: () => true, hole: (x, y, z) => z < 2 + n(x, y, z) }); paint(L, 3, () => rim(L, (x, y, e) => A(x, y, -75 + e), [-14.5, 14.5, 7, 34], 3, 2.6, 20));
    // D: leans over from the right bank, propped up from the left
    const g = along([[56, 17, -640], [-86, 17, -655]], 10), m = g[Math.floor(g.length / 2)], D = ship(L, { p: m.lvl(37, 18), yaw: m.yaw, roll: 0.87, l: 128, w: 14, h: 36, tone: 1, low: 1, ribs: false, deck: () => true });
    for (let i = 5; i < g.length - 1; i += 3) { L.beam(g[i].lvl(-19, 0), g[i].lvl(0.5, 30), 1.6, 1.6, 8); L.beam(g[i].lvl(-26, 14), g[i].lvl(-2, 30.5), 1.3, 1.3, 8); }
    // E: over the channel on both banks, its two anchors swing
    ship(L, { p: [-146, 60, -775], yaw: PI / 2 - 0.05, l: 150, w: 13, h: 30, tone: 1, low: 22, ribs: false, deck: () => true }); for (const z of [-752, -798]) { L.box([-146, 62, z], [5, 5, 26], 0, 3); }
  };
});

// straight corridors with corners: the two sides of a line of [x, z], w away from it
const sides = (pts, w) => [-1, 1].map(s => pts.map((p, i) => { const n = k => { const a = pts[k], b = pts[k + 1]; if (!a || !b) return null; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, a = n(i - 1), b = n(i), m = a && b ? 1 + a[0] * b[0] + a[1] * b[1] : 1, q = a && b ? [(a[0] + b[0]) / m, (a[1] + b[1]) / m] : a || b; return [p[0] + q[0] * s * w, p[1] + q[1] * s * w]; }));

// 24 ── a hand's breadth tall in the bare hall of the lost property office: over a suitcase, through a boot, a birdcage and a clock, all of them giants
def('lost-property', {
  name: 'Lost Property', theme: 'parlour', ceil: 14, range: 40, pad: 70, y0: -20, y1: 90, cell: 6, onRoof: true, skirt: false,
  path: [[0, 12, -80, 4], [0, 25, -135, 8], [0, 32, -192, 7], [0, 28, -235, 8], [0, 23, -290, 8], [6, 21, -326, 8], [34, 22, -348, 8], [75, 22, -350, 9], [114, 22, -351, 9], [146, 22, -365, 9], [166, 22, -395, 9], [170, 22, -430, 8], [170, 22, -478, 8], [170, 25, -526, 8], [170, 27, -560, 8], [170, 27, -590, 8], [170, 25, -632, 8], [170, 21.5, -700, 4]]
}, L => {
  L.terrain = p => p[1] + 0.5; const axis = [[0, -40], [0, -350], [170, -350], [170, -745]], H = 33;
  L.checkpoints = [0, ...[[0, 28, -235], [34, 22, -348], [170, 22, -432], [170, 26, -545]].map(p => near(L, p))];
  L.movers.push({ type: 'swing', c: [170, 74, -604], yaw: 0, amp: 0.27, period: 4.6, phase: 0, parts: [{ y: 22, size: [1.4, 44, 0.8], mat: 20, tone: 3 }, ...[[13.4, 5.4, 2.2], [10.6, 10.6, 2.3], [5.4, 13.4, 2.4]].map(size => ({ y: 48, size, mat: 20, tone: 3 }))] });
  L.after = () => {
    const T = (k, f) => paint(L, k, f);
    for (let i = 0; i < axis.length - 1; i++) { const [a, b] = [axis[i], axis[i + 1]], ax = Math.abs(b[0] - a[0]) > 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.abs(ax ? b[0] - a[0] : b[1] - a[1]) + 2 * H; for (let o = -H + 5.5; o < H; o += 11) L.box(ax ? [m[0], 0.1 + i * 0.02, m[1] + o] : [m[0] + o, 0.1 + i * 0.02, m[1]], ax ? [l, 0.9, 10.7] : [10.7, 0.9, l], 0, 8); }
    // plain walls with a skirting board
    const wall = (a, b) => { const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ax = Math.abs(b[0] - a[0]) > 1; T(14, () => L.box([x, 44, z], ax ? [l + 1.5, 88, 2] : [2, 88, l + 1.5], 0, 20)); for (const [y, h] of [[3, 6], [87, 4]]) L.box([x, y, z], ax ? [l + 3, h, 3.4] : [3.4, h, l + 3], 0, 8); };
    for (const line of sides(axis, H)) for (let i = 0; i < line.length - 1; i++) wall(line[i], line[i + 1]); wall([-H, -40], [H, -40]); wall([170 - H, -745], [170 + H, -745]);
    // 1: the suitcase: under its handle
    const Z = -192; T(1, () => { L.box([0, 11.5, Z], [66, 23, 24], 0, 20); for (const s of [-1, 1]) L.box([s * 26.5, 40, Z], [13, 34, 16], 0, 20); }); T(12, () => { for (const x of [-26, 26]) L.box([x, 28.6, Z], [3, 57.6, 24.8], 0, 20); });
    T(11, () => tube(L, [[-17, 22, 1.8], [-17, 35, 2], [-13, 42, 2.2], [0, 44, 2.4], [13, 42, 2.2], [17, 35, 2], [17, 22, 1.8]].map(([x, y, r]) => [x, y, Z, r]), 20, 9));
    // 2: the boot, in at the top and out where the toes were
    { const F = along(L.path, 5).filter(f => f.s > near(L, [82, 22, -350]) && f.s < near(L, [169, 22, -408])), n = F.length - 1, r = i => 13.6 + 2.4 * (1 - smooth(0, 5, i)); T(11, () => { for (let i = 0; i < n; i++) for (let k = 0; k < 18; k++) { const a = k / 18 * 2 * PI, b = (k + 1) / 18 * 2 * PI, P = (i, a) => F[i].at(Math.cos(a) * r(i), Math.sin(a) * r(i)); L.face([P(i, a), P(i, b), P(i + 1, b), P(i + 1, a)], 20, 0.95); } });
      for (const [f, q] of [[F[0], 16], [F[n], 13.8]]) T(12, () => tube(L, Array.from({ length: 19 }, (_, k) => { const a = k / 18 * 2 * PI; return [...f.at(Math.cos(a) * q, Math.sin(a) * q), 1.6]; }), 20, 7)); T(3, () => { for (let i = 2; i < n - 3; i += 3) for (const s of [-1, 1]) L.beam(F[i].at(13.2, s * 5.5), F[i + 3].at(13.2, -s * 5.5), 1, 1, 20); }); T(12, () => L.box(F[0].lvl(0, 3), [18, 6, 40], 0, 20)); }
    // 3: the birdcage, both doors open
    { const [cx, cz, r] = [170, -478, 29], n = 32, bar = (a, r0, y0, r1, y1, w = 0.6) => L.beam([cx + Math.sin(a) * r0, y0, cz + Math.cos(a) * r0], [cx + Math.sin(a) * r1, y1, cz + Math.cos(a) * r1], w, w, 20); T(18, () => { L.cyl([cx, 0, cz], [cx, 3, cz], r + 1.5, r + 1.5, 20, 28); for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * 2 * PI, door = Math.abs(Math.sin(a)) * r < 11; bar(a, r, door ? 34 : 3, r, 46); let p = [r, 46]; for (let j = 1; j <= 4; j++) { const t = j / 4 * PI / 2, q = [Math.cos(t) * r, 46 + Math.sin(t) * 24]; bar(a, p[0], p[1], q[0], q[1]); p = q; } }
      for (const y of [34, 46]) for (let k = 0; k < 36; k++) { const a = k / 36 * 2 * PI, b = (k + 1) / 36 * 2 * PI; L.beam([cx + Math.sin(a) * r, y, cz + Math.cos(a) * r], [cx + Math.sin(b) * r, y, cz + Math.cos(b) * r], 1.1, 1.1, 20); } for (const s of [-1, 1]) for (const o of [-1, 1]) L.box([cx + o * 11.6, 18, cz + s * 26.6], [1.6, 32, 1.6], 0, 20); L.cyl([cx, 70, cz], [cx, 76, cz], 2, 2, 20, 8); }); }
    // 4: through the long-case clock, past its pendulum
    { const z = -604, o = 13.5; T(1, () => { for (const s of [-1, 1]) L.box([170 + s * (o + 9.7), 44, z], [19.4, 88, 17], 0, 20); L.box([170, 3.4, z], [2 * o, 6.8, 17], 0, 20); L.box([170, 74, z], [2 * o, 28, 13], 0, 20); }); T(18, () => rim(L, (x, y, e) => [170 + x, y, z + e], [-o + 0.5, o - 0.5, 7.3, 59.5], 18.4, 1, 20)); T(14, () => { L.cyl([170, 74, z + 6], [170, 74, z + 7.6], 12, 12, 20, 24); }); T(10, () => { L.beam([170, 74, z + 8], [170, 83, z + 8], 1, 0.6, 20); L.beam([170, 74, z + 8], [176, 71, z + 8], 1, 0.6, 20); }); }
    // the end: a hat box. The start: a pile of books
    T(1, () => L.cyl([170, 0, -700], [170, 14, -700], 21, 21, 20, 28)); T(14, () => L.cyl([170, 14, -700], [170, 17.4, -700], 22, 22, 20, 28));
    for (let i = 0; i < 4; i++) T(i % 2 ? 14 : 1, () => L.box([0, 0.7 + i * 1.5, -80], [30 - i * 2, 1.4, 26 - i], 0, 20));
  };
});

const s2 = x => x < 0 ? -1 : 1;

// 25 ── a town on the water: flying low through the canals between plain house fronts, under stone arches and under the lift bridges
def('low-bridge', {
  name: 'Low Bridge', theme: 'canal', ceil: 13, range: 34, pad: 75, y0: -16, y1: 70, cell: 5, clearR: 6, onRoof: true, skirt: false,
  path: [[0, 9, 30, 4], [0, 14, -20, 7], [0, 10, -70, 7], [0, 9, -130, 7], [0, 9, -205, 7], [3, 9, -236, 7], [18, 9, -257, 7], [48, 9, -265, 7], [90, 9, -265, 7], [160, 9, -265, 7], [200, 9, -266, 7], [225, 9, -281, 7], [235, 9, -308, 7], [235, 9, -334, 7], [228, 9, -365, 6], [242, 9, -405, 6], [228, 9, -445, 6], [233, 9, -480, 7], [221, 9, -505, 7], [192, 9, -519, 7], [170, 9, -520, 7], [120, 9, -520, 7], [55, 9, -520, 7], [-20, 8.5, -520, 4]]
}, L => {
  const axis = [[0, 66], [0, -235], [30, -265], [205, -265], [235, -295], [235, -490], [205, -520], [-60, -520]], H = 18; L.terrain = (p, c) => p[1] - lerp(-5, 2, smooth(17, 25, c.d)); L.water(0, null, 6);
  const cps = [[0, -196], [160, -265], [235, -328], [186, -520]]; L.checkpoints = [0, ...cps.map(([x, z]) => near(L, [x, 9, z]))];
  // lift bridges [x, z, across x?, phase]
  const lift = [[0, -90, 1, 0], [128, -520, 0, 0], [72, -520, 0, 0.42]];
  for (const [x, z, ax, phase] of lift) { const S = (a, h, b) => ax ? [a, h, b] : [b, h, a]; for (const [y, h, a, b, mat] of [[10, 2, 33, 8, 7], [14.4, 6.8, 33, 7, 20]]) L.movers.push({ type: 'slide', a: [x, y - 7.6, z], b: [x, y + 9.6, z], size: S(a, h, b), period: 7.6, phase, snap: 2, mat, tone: 2 }); }
  L.after = () => {
    const R = rng(25), T = (k, f) => paint(L, k, f), K = [14, 12, 0]; let n = 0;
    // one house: x along the front, y up, z out over the water. Two dark windows, that is all
    const house = (P, w, h) => { const d = 15, t = h + w * 0.45, B = (x0, x1, y0, y1, z0, z1, m, ms) => L.hexa([P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], m, ms);
      T(K[n++ % 3], () => { B(0, w, -4, h, -d, 0, 20); L.face([P(0, h, 0), P(w, h, 0), P(w / 2, t, 0)], 20); }); T(15, () => { for (const [x0, x1] of [[-0.3, w / 2], [w + 0.3, w / 2]]) L.face([P(x0, h - 0.3, 0.6), P(x1, t, 0.6), P(x1, t, -d), P(x0, h - 0.3, -d)], 20); });
      B(-0.05, w + 0.05, -4, 3, -1, 0.7, 6); T(11, () => { for (const u of [0.3, 0.7]) L.face([P(w * u - 1.3, 15, 0.12), P(w * u + 1.3, 15, 0.12), P(w * u + 1.3, 20, 0.12), P(w * u - 1.3, 20, 0.12)], 20); }); };
    for (const line of sides(axis, H)) for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], mid = [(axis[i][0] + axis[i + 1][0]) / 2, (axis[i][1] + axis[i + 1][1]) / 2], s = Math.sign((mid[0] - a[0]) * -t[1] + (mid[1] - a[1]) * t[0]), o = [-t[1] * s, t[0] * s], m = Math.max(1, Math.round(l / 18)), w = l / m; for (let k = 0; k < m; k++) house((u, y, z) => [a[0] + t[0] * (k * w + u) + o[0] * z, y, a[1] + t[1] * (k * w + u) + o[1] * z], w, 27 + R() * 8); }
    for (const [x, z, q] of [[0, 66, [0, -1]], [-60, -520, [1, 0]]]) for (const u of [-H, 0]) house((v, y, e) => [x + (q[0] ? q[0] * e : u + v), y, z + (q[0] ? u + v : q[1] * e)], H, 32);
    // stone bridges: a wall with an arch, `o` = middle of the arch, w half its width, th thickness
    for (const [x, z, ax, o, w, top, th] of [[0, -158, 1, 0, 12, 18, 16], [108, -265, 0, 0, 11.5, 17.5, 16], [235, -365, 1, -7, 9.5, 18, 9], [235, -405, 1, 7, 9.5, 18, 9], [235, -445, 1, -7, 9.5, 18, 9], [16, -520, 0, 0, 11, 17.5, 16]]) T(9, () => { archWall(L, (u, y, e) => ax ? [x + u, y, z + e] : [x + e, y, z + u], [-H, H, -4, 25], [o, w, 7, top], th, 20, { point: 0 }); L.box([x, 25.6, z], ax ? [2 * H, 1.4, th + 1.6] : [th + 1.6, 1.4, 2 * H], 0, 6); });
    // towers of the lift bridges
    for (const [x, z, ax] of lift) { const P = (u, y, v) => ax ? [x + u, y, z + v] : [x + v, y, z + u], S = (a, h, b) => ax ? [a, h, b] : [b, h, a]; T(9, () => { for (const s of [-1, 1]) L.box(P(s * 17, 17, 0), S(2, 44, 11), 0, 20); L.box(P(0, 39, 0), S(36, 2, 11), 0, 20); }); }
    // landing stages: the start, where you start again, the end
    const stage = (x, z, w, l, y = 2) => { L.box([x, y - 1.6, z], [w, 3, l], 0, 8); L.box([x, y - 0.4, z], [w + 0.7, 0.6, l + 0.7], 0, 7); };
    for (const [x, z] of cps) { const ax = z > -300 && x > 20 || z < -500; stage(x, z, ax ? 20 : 12, ax ? 12 : 20); } stage(0, -6, 13, 46, 3.1); stage(-20, -520, 26, 26, 4.7);
  };
});

// arch through a wall: P(u, y, e) = across, up, along. The wall runs X0..X1 and y0..y1, the opening is 2 w wide around o, upright up to `spring` and closed at `top`
const archWall = (L, P, [X0, X1, y0, y1], [o, w, spring, top], th, mat, { point = 1, trim = 6, back = true } = {}) => {
  const e = th / 2, N = 12, B = (u0, u1, a0, a1, b0, b1) => L.hexa([P(u0, a0, -e), P(u1, b0, -e), P(u1, b0, e), P(u0, a0, e), P(u0, a1, -e), P(u1, b1, -e), P(u1, b1, e), P(u0, a1, e)], mat);
  const h = u => { const k = Math.min(1, Math.abs(u - o) / w); return spring + (top - spring) * (point ? (1 - k ** 1.5) ** 0.8 : Math.sqrt(1 - k * k)); };
  if (o - w > X0) B(X0, o - w, y0, y1, y0, y1); if (o + w < X1) B(o + w, X1, y0, y1, y0, y1);
  const line = [[o - w, y0]]; for (let i = 0; i < N; i++) { const a = o - w + 2 * w * i / N, b = a + 2 * w / N; B(a, b, h(a), y1, h(b), y1); line.push([a, h(a)]); } line.push([o + w, spring], [o + w, y0]);
  if (trim != null) for (const s of back ? [-1, 1] : [1]) for (let i = 0; i < line.length - 1; i++) L.beam(P(line[i][0], line[i][1], s * e), P(line[i + 1][0], line[i + 1][1], s * e), 1.5, 1.5, trim);
};
// a small house for the view
const cot = (L, x, y, z, yaw, w, l, h, wallTone, roofTone, lit = 0.5, R = Math.random) => {
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b, d) => [x + a * c + d * s, y + b, z - a * s + d * c], t = h + w * 0.55; paint(L, wallTone, () => { L.box([x, y + h / 2 - 2, z], [w, h + 4, l], yaw, 20); for (const d of [-l / 2, l / 2]) L.face([P(-w / 2, h, d), P(w / 2, h, d), P(0, t, d)], 20); });
  paint(L, roofTone, () => { for (const q of [-1, 1]) L.face([P(q * (w / 2 + 0.8), h - 0.8, -l / 2 - 0.8), P(q * (w / 2 + 0.8), h - 0.8, l / 2 + 0.8), P(0, t + 0.3, l / 2 + 0.8), P(0, t + 0.3, -l / 2 - 0.8)], 21); });
  for (const q of [-1, 1]) for (let d = -l / 2 + 3; d < l / 2 - 1; d += 5) paint(L, R() < lit ? 3 : 10, () => L.face([P(q * (w / 2 + 0.12), h * 0.35, d - 0.9), P(q * (w / 2 + 0.12), h * 0.35, d + 0.9), P(q * (w / 2 + 0.12), h * 0.75, d + 0.9), P(q * (w / 2 + 0.12), h * 0.75, d - 0.9)], R() < lit ? 24 : 20));
};

// 26 ── a beehive from the inside: a plain round tunnel, and across it seven walls of comb with one wide open cell each, always in another place
const COMB = { ax: [[0, 30, -92], [0, 30, -200], [0, 30, -330], [18, 30, -400], [70, 30, -448], [140, 30, -462], [220, 30, -464], [380, 30, -464]], R: 21.5, c: 9.6,
  walls: [[62, null], [132, 30], [202, 150], [272, 270], [452, 90], [522, 330], [592, 210]] }; // [distance, which way the open cell lies, in degrees]
COMB.f = along(COMB.ax, 2); COMB.at = s => { let i = COMB.f.findIndex(q => q.s > s); i = i < 0 ? COMB.f.length - 1 : Math.max(0, i - 1); const f = COMB.f[i], e = s - f.s; return { ...f, at: (x, y, z = 0) => f.at(x, y, z + e) }; };
COMB.o = a => a == null ? [0, 0] : [Math.cos(a * PI / 180) * 11.6, Math.sin(a * PI / 180) * 11.6];
// the way from open cell to open cell, straight for a moment in each of them
COMB.way = () => { const K = [[0, null], ...COMB.walls.slice(0, 4), [340, null], [400, null], ...COMB.walls.slice(4), [COMB.f.at(-1).s, null]], out = []; for (let i = 0; i < K.length - 1; i++) { const [a, p] = K[i], [b, q] = K[i + 1], n = Math.max(2, Math.round((b - a) / 12)), A = COMB.o(p), B = COMB.o(q); for (let k = 0; k < n; k++) { const t = smooth(0.06, 0.94, k / n); out.push([...COMB.at(a + (b - a) * k / n).at(lerp(A[0], B[0], t), lerp(A[1], B[1], t)), 6]); } } out.push([...COMB.f.at(-1).p, 7]); return out; };
def('the-comb', {
  name: 'The Comb', theme: 'honey', ceil: 60, range: 48, pad: 90, y0: -30, y1: 60, cell: 5, clearR: 7,
  path: [[0, 5, 60, 4], [0, 12, 15, 8], [0, 23, -45, 8], ...COMB.way(), [416, 27, -464, 8], [468, 16, -464, 8], [524, 4.5, -464, 4]],
  valley: [[0, 1, 160, 50], [0, 1, -464, 50], [700, 1, -464, 50]]
}, L => {
  const { at, R: C, c, walls, o } = COMB, end = COMB.f.at(-1).s;
  const ground = valley({ wall: 26, run: 60, rough: 1.5, hills: 26, seed: 61, bump: 1 }); L.terrain = (p, c) => ground(p, c) + smooth(-150, -200, p[2]) * smooth(330, 300, p[0]) * 50;
  const again = [97, 306, 487]; L.checkpoints = [0, ...again.map(s => near(L, at(s).at(0, 0)))];
  L.after = () => {
    const T = (k, f) => paint(L, k, f), N = 32, HEX = Array.from({ length: 6 }, (_, k) => [Math.cos(k * PI / 3), Math.sin(k * PI / 3)]);
    const hoop = (f, r, t, e, mat, tone) => T(tone, () => tube(L, Array.from({ length: N + 1 }, (_, k) => [...f.at(Math.cos(k * 2 * PI / N) * r, Math.sin(k * 2 * PI / N) * r, e), t]), mat, 6));
    const collar = (f, a, b, e, tone) => T(tone, () => { for (let i = 0; i < N; i++) { const q = (k, r) => f.at(Math.cos(k * 2 * PI / N) * r, Math.sin(k * 2 * PI / N) * r, e); L.face([q(i, a), q(i + 1, a), q(i + 1, b), q(i, b)], 20); } });
    // the tunnel: smooth wax, a rib now and then
    const m = Math.round(end / 10); T(14, () => { for (let j = 0; j < m; j++) { const a = at(end * j / m), b = at(end * (j + 1) / m), P = (f, i) => f.at(Math.cos(i * 2 * PI / N) * C, Math.sin(i * 2 * PI / N) * C); for (let i = 0; i < N; i++) L.face([P(a, i), P(a, i + 1), P(b, i + 1), P(b, i)], 20, 0.8 + 0.2 * Math.max(0, -Math.sin((i + 0.5) * 2 * PI / N))); } });
    for (let s = 27; s < end - 10; s += 35) if (!walls.some(w => Math.abs(w[0] - s) < 8)) hoop(at(s), C, 0.7, 0, 20, 12);
    // a wall of closed cells around the open one
    const D = 2.2, r = c * 0.96; for (const [s, a] of walls) { const f = at(s), O = o(a); for (let q = -3; q <= 3; q++) for (let w = -3; w <= 3; w++) { const M = [O[0] + q * 1.5 * c, O[1] + (w + q / 2) * 1.732 * c], open = !q && !w, G = (i, d, e) => f.at(M[0] + HEX[i % 6][0] * d, M[1] + HEX[i % 6][1] * d, e); if (Math.hypot(...M) > C + c * 0.9) continue;
      for (let i = 0; i < 6; i++) { if (open) { for (const e of [-D - 0.8, D + 0.8]) L.face([G(i, c * 1.04, e), G(i + 1, c * 1.04, e), G(i + 1, c * 0.9, e), G(i, c * 0.9, e)], 11); for (const d of [0.9, 1.04]) L.face([G(i, c * d, -D - 0.8), G(i + 1, c * d, -D - 0.8), G(i + 1, c * d, D + 0.8), G(i, c * d, D + 0.8)], 11); continue; }
        for (const e of [-D, D]) { T(16, () => { L.face([G(i, c, e), G(i + 1, c, e), G(i + 1, c * 0.84, e), G(i, c * 0.84, e)], 20); }); T(19, () => { L.face([G(i, c * 0.84, e), G(i + 1, c * 0.84, e), G(i + 1, c * 0.78, e * 0.4), G(i, c * 0.78, e * 0.4)], 20, 0.7); L.face([G(i, c * 0.78, e * 0.4), G(i + 1, c * 0.78, e * 0.4), f.at(M[0], M[1], e * 0.4)], 20, 0.85); }); } } } }
    // places to start again: wax floors
    for (const s of again) { const f = at(s); T(12, () => L.cyl(f.at(0, -21.4, 0), f.at(0, -15, 0), 6, 9, 20, 6)); }
    // straw hives over both ends of the tunnel, the door towards (dx, dz)
    const skep = (x, z, dx, dz) => { const S = 72, W = (u, y, v, r) => [x + dz * u + dx * v, y, z - dx * u + dz * v, r]; T(18, () => { for (let k = 0; k < 14; k++) { const t = k / 13, y = t * 76, rr = 50 * Math.sqrt(Math.max(0.02, 1 - t ** 2.6)); let run = []; const flush = () => { if (run.length > 1) tube(L, run, 20, 6); run = []; }; for (let i = 0; i <= S; i++) { const a = i / S * 2 * PI + PI / 2, u = Math.cos(a) * rr, v = Math.sin(a) * rr; if (Math.hypot(u, y - (v > 0 ? 23 : 30)) < (v > 0 ? 19.5 : 25)) flush(); else run.push(W(u, y, v, 3.7)); } flush(); } });
      T(3, () => tube(L, Array.from({ length: 25 }, (_, k) => { const u = Math.cos(k * PI / 12) * 18.6, h = Math.sin(k * PI / 12); return W(u, 23 + h * 18.6, Math.sqrt(Math.max(0, 2500 - u * u)) * (1 - 0.1 * Math.max(0, h)), 2.6); }), 20, 6)); };
    skep(0, -92, 0, 1); skep(380, -464, 1, 0); for (const s of [0, end]) { collar(at(s), C - 0.5, 52, 0, 12); hoop(at(s), C, 1.6, s ? 0 : 0.5, 20, 3); }
  };
});

// 27 ── a cathedral at dusk: along the nave, straight up through the tower between three great bells, then off the tower and down to the lawn
def('evensong', {
  name: 'Evensong', theme: 'vesper', ceil: 22, range: 46, pad: 120, y0: -24, y1: 60, cell: 5, clearR: 5,
  path: [[0, 3, 11, 4], [0, 11, -31, 8], [0, 18, -71, 8], [0, 20, -120, 7], [0, 20, -165, 7], [0, 20, -205, 7], [0, 24, -237, 8], [5, 46, -251, 8], [11, 76, -252, 7], [11.5, 106, -252, 7], [12, 134, -251.5, 7], [22, 146, -251, 7], [38, 144, -251, 8], [54, 126, -247, 8], [58, 96, -238, 8], [56, 62, -222, 8], [52, 34, -194, 8], [50, 20, -156, 8], [50, 12, -112, 7], [50, 3, -66, 4]]
}, L => {
  L.terrain = (p, c) => p[1] - (-0.6 + smooth(45, 150, c.d) * 16 + smooth(70, 190, c.d) * noise3(p[0] * 0.012, 2, p[2] * 0.012) * 14);
  L.checkpoints = [0, ...[[0, 20, -205], [21, 146, -251], [50, 20, -156]].map(p => near(L, p))];
  // the bells
  for (const [y, phase] of [[76, 0], [106, 0.84], [130, 0.7]]) L.movers.push({ type: 'swing', c: [0, y + 15, -252], yaw: 0, amp: 0.75, period: 6.4, phase, parts: [{ y: 3, size: [2, 6, 2], mat: 8 }, { y: 7, size: [6, 3, 6], mat: 20, tone: 18 }, { y: 10, size: [9, 4, 9], mat: 20, tone: 18 }, { y: 13.6, size: [11, 4, 11], mat: 20, tone: 18 }, { y: 16.4, size: [14, 2, 14], mat: 20, tone: 3 }, { y: 18.4, size: [2.6, 3, 2.6], mat: 20, tone: 10 }] });
  L.after = () => {
    const T = (k, f) => paint(L, k, f), B = (x0, x1, y0, y1, z0, z1, mat = 20, ms) => L.box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)], 0, mat, ms), W = 22, Z0 = -51, Z1 = -230, Z2 = -274;
    // tall window with a pointed top, one plain pane. P(u, y): place on the wall
    const win = (P, w, y0, sp, top) => T(21, () => { const p = [[-w, y0], [w, y0]]; for (let i = 0; i <= 8; i++) { const u = 1 - i / 4; p.push([u * w, sp + (top - sp) * (1 - Math.abs(u) ** 1.5) ** 0.8]); } L.face(p.map(v => P(...v)), 20, 0.9); });
    // floor, red carpet, walls and vault
    T(9, () => B(-W, W, -1, 0.02, Z0 + 4, Z2)); T(1, () => B(-4, 4, 0, 0.2, Z0 + 2, -243));
    const spring = 27, peak = 48, V = t => { const k = Math.abs(t); return [t * (W - 1), spring + (peak - spring) * (1 - k ** 1.9) ** 0.72]; }, M = 16;
    T(14, () => { for (const s of [-1, 1]) B(s * W, s * (W + 5), -1, 62, Z0 + 3, Z1); }); T(17, () => { for (let i = 0; i < M; i++) { const a = V(-1 + 2 * i / M), b = V(-1 + 2 * (i + 1) / M); L.face([[a[0], a[1], Z0], [b[0], b[1], Z0], [b[0], b[1], Z1], [a[0], a[1], Z1]], 20); } });
    T(9, () => { for (const s of [-1, 1]) L.face([[s * (W + 6), 60, Z0 + 6], [0, 84, Z0 + 6], [0, 84, Z1], [s * (W + 6), 60, Z1]], 20); });
    const bays = 5, bl = (Z0 - Z1) / bays; for (let i = 0; i <= bays; i++) { const z = Z0 - i * bl; for (const s of [-1, 1]) { const x = s * (W - 1.6); L.cyl([x, 0, z], [x, spring, z], 2, 2, 6, 10); if (i < bays) for (const q of [W - 0.1, W + 5.5]) win((u, y) => [s * q, y, z - bl / 2 + u], 5, 11, 24, 34); } tube(L, Array.from({ length: 17 }, (_, k) => { const v = V(-1 + k / 8); return [v[0] * 0.95, v[1] - 0.6, z, 1.3]; }), 6, 6); }
    // the front: door and two towers
    T(14, () => { archWall(L, (u, y, e) => [u, y, Z0 + 4 + e], [-30, 30, -1, 64], [0, 13, 20, 33], 6, 20, {}); L.face([[-30, 64, Z0 + 7], [30, 64, Z0 + 7], [0, 88, Z0 + 7]], 20); });
    const spire = (x, z, w, y, h) => T(9, () => { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * w, y, z + b * w]); c.forEach((p, i) => L.face([p, c[(i + 1) % 4], [x, y + h, z]], 20)); });
    for (const s of [-1, 1]) { T(14, () => B(s * 27, s * 45, -1, 84, Z0 - 14, Z0 + 12)); win((u, h) => [s * 36 + u, h, Z0 + 12.5], 4.4, 34, 46, 54); spire(s * 36, Z0 - 1, 10.6, 84, 40); }
    // the tower: lamps lead up
    const X = 21, zc = -252; T(14, () => { B(-W - 5, -X, -1, 160, Z1, Z2 - 4); B(X, W + 5, -1, 130, Z1, Z2 - 4); B(-W - 5, W + 5, -1, 160, Z2, Z2 - 5); B(-W, W, peak - 1, 160, Z1 + 1.5, Z1 - 1.5); archWall(L, (u, y, e) => [24.5 + e, y, zc + u], [-24, 26, 130, 160], [0, 14, 146, 157], 7, 20, {}); B(-W - 5, W + 5, 160, 163, Z1 + 1.5, Z2 - 5); }); spire(0, zc - 1, 28, 163, 70);
    for (let y = 54; y < 150; y += 24) { for (const s of [-1, 1]) B(s * X, s * (X - 1.2), y - 5, y - 3.8, Z1, Z2, 6); B(-X, X, y - 5, y - 3.8, Z1 - 1.5, Z1 - 2.7, 6); B(-X, X, y - 5, y - 3.8, Z2, Z2 + 1.2, 6); for (const s of [-1, 1]) for (const z of [Z1 - 3, Z2 + 1.6]) B(s * (X - 1.6), s * (X - 0.2), y, y + 2.4, z - 0.8, z + 0.8, 11); }
    for (const y of [91, 121, 145]) B(-1.1, 1.1, y - 1.2, y + 1.2, Z1, Z2, 8);
    // sill to stand on outside the tower
    T(14, () => { B(27, 39, 133, 135.4, zc - 14, zc + 14, 6); for (const z of [-9, 9]) L.beam([28, 122, zc + z], [38, 133, zc + z], 2, 2, 6); });
    // the lawn: a path with lamps to the end
    B(45, 55, -0.8, -0.1, -190, -54, 6); for (let z = -180; z < -80; z += 24) for (const s of [-1, 1]) { L.box([50 + s * 8, 1.6, z], [0.5, 5, 0.5], 0, 3); L.box([50 + s * 8, 4.6, z], [1.5, 1.8, 1.5], 0, 11); }
    // a few houses below
    const R = rng(27); for (let i = 0, n = 0; i < 200 && n < 22; i++) { const a = R() * 2 * PI, d = 120 + R() * 120, x = 20 + Math.cos(a) * d, z = -150 + Math.sin(a) * d; if (far(L, x, z) < 70) continue; n++; cot(L, x, L.heightAt(x, z), z, (R() * 4 | 0) * PI / 2, 12 + R() * 4, 15 + R() * 8, 9 + R() * 5, 14, 9, 0.7, R); }
  };
});

// 28 ── a castle with gates that rise and fall: five in a row open one after the other, just ahead of a missile that keeps its pace
const GATES = { wave: [112, 74, 36, -2, -40], T: 8.4, v: 34 };
def('portcullis', {
  name: 'Portcullis', theme: 'keep', ceil: 24, range: 44, pad: 125, y0: -70, y1: 70, cell: 5, clearR: 6, onRoof: true, skirt: false,
  path: [[0, 3, 78, 4], [0, 12, 30, 8], [0, 14, -10, 7], [0, 14, -46, 7], [0, 14, -100, 8], [6, 15, -138, 8], [32, 16, -158, 8], [70, 16, -160, 7], [118, 18, -160, 8], [146, 22, -172, 8], [160, 26, -202, 8], [160, 30, -240, 7], [160, 32, -290, 8], [150, 32, -322, 8], [124, 32, -338, 8], [94, 32, -340, 7], [30, 32, -340, 7], [-40, 32, -340, 7], [-84, 32, -340, 8], [-116, 28, -340, 8], [-146, 6, -338, 8], [-160, -22, -322, 8], [-166, -38, -290, 8], [-168, -44, -250, 8], [-168, -53, -196, 4]]
}, L => {
  const axis = [[0, 14], [0, -160], [160, -160], [160, -340], [-72, -340]], H = 21, fl = (x, z) => x > 138.9 ? 4 + 14 * clamp((-181 - z) / 95, 0, 1) : z < -310 ? 18 : x > 21 ? 4 * smooth(60, 139, x) : 0;
  L.terrain = (p, c) => { const x = p[0], z = p[2], n = noise3(x * 0.03, p[1] * 0.02, z * 0.03) * 8, west = smooth(-86, -104, x + n * 0.6), hill = smooth(40, 170, c.d) * (18 + noise3(x * 0.011, 5, z * 0.011) * 26), inMoat = smooth(34, 27, Math.abs(z + 0 - 8)) * (x > -90 ? 1 : 0); return (p[1] - (-0.6 + hill * (1 - west) - west * (62 + n * 0.4) - inMoat * 13)) * (west > 0 && west < 1 ? 0.5 : 0.8) + noise3(x * 0.1, p[1] * 0.12, z * 0.1) * 1.5 * west; };
  L.water(-57, [-420, -520, -92, 40], 7); L.water(-8, [-90, -30, 330, 44], 6);
  const cps = [[0, 14, -100], [118, 18, -160], [160, 32, -296], [-84, 32, -340]]; L.checkpoints = [0, ...cps.map(p => near(L, p))];
  // one gate = seven bars. ax: the way through it runs along x
  const gate = (x, z, ax, y, phase, period = GATES.T) => { const S = (a, h, b) => ax ? [b, h, a] : [a, h, b], up = 23; const one = (u, dy, w, h, d, mat = 3) => { const q = ax ? [x, y + dy, z + u] : [x + u, y + dy, z]; L.movers.push({ type: 'slide', a: q, b: [q[0], q[1] + up, q[2]], size: S(w, h, d), period, phase, snap: 2.1, mat }); }; for (const u of [-7.4, -3.7, 0, 3.7, 7.4]) one(u, 11, 1.2, 22, 1.2); for (const h of [6, 13]) one(0, h, 19, 1.3, 1.7); one(0, 0.9, 19, 1.4, 2, 7); };
  const G = [[0, -46, 0, 0, 0.3, 7.6], [70, -160, 1, 0.4, 0, 7.6], [160, -240, 0, 13.5, 0.5, 7.6]]; for (const g of G) gate(...g); GATES.wave.forEach((x, i) => gate(x, -340, 1, 18, 0.12 - (112 - x) / GATES.v / GATES.T));
  L.after = () => {
    const R = rng(28), T = (k, f) => paint(L, k, f), top = 27;
    // a few rocks in the lake below the west wall
    for (let i = 0, n = 0; i < 200 && n < 7; i++) { const x = -280 + R() * 160, z = -455 + R() * 455, r = 8 + R() * 9; if (far(L, x, z) < 34 + r || L.heightAt(x, z) > -56) continue; n++; L.ball([x, -58, z], r, 6, r * (0.7 + R() * 0.8), n, 9, 5); }
    // floors
    const pave = (x0, x1, z0, z1, nx, nz) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = lerp(x0, x1, i / nx), b = lerp(x0, x1, (i + 1) / nx), c = lerp(z0, z1, j / nz), d = lerp(z0, z1, (j + 1) / nz), P = (x, z) => [x, fl(x, (z + (z1 < z0 ? -0.01 : 0.01))), z]; T(9, () => L.face([P(a, c), P(b, c), P(b, d), P(a, d)], 20)); } };
    pave(-H, H, -10, -181, 4, 16); pave(H, 181, -139, -181, 15, 4); pave(139, 181, -181, -319, 4, 14); pave(181, -84, -319, -361, 25, 4); L.hexa([[-60, 6, -319], [-60, 6, -361], [-98, 6, -361], [-98, 6, -319], [-60, 17.9, -319], [-60, 17.9, -361], [-98, 17.9, -361], [-98, 17.9, -319]], 22);
    // plain curtain walls with battlements
    sides(axis, H).forEach((line, q) => { for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 9), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], o = q ? 1 : -1, nr = [-t[1] * o, t[0] * o], P = (u, y, d) => [a[0] + t[0] * u + nr[0] * d, y, a[1] + t[1] * u + nr[1] * d], mx = (axis[i][0] + axis[i + 1][0]) / 2;
      for (let k = 0; k < n; k++) { const u0 = l * k / n, u1 = l * (k + 1) / n, uc = (u0 + u1) / 2, at0 = axis[i], d0 = [(axis[i + 1][0] - at0[0]), (axis[i + 1][1] - at0[1])], ln = Math.hypot(...d0), pr = c => { const w = P(c, 0, 0), e = clamp(((w[0] - at0[0]) * d0[0] + (w[2] - at0[1]) * d0[1]) / ln, 0, ln); return [at0[0] + d0[0] / ln * e, at0[1] + d0[1] / ln * e]; }, yc = c => { const [x, z] = pr(c); return i === 1 ? lerp(0, 4, smooth(60, 150, x)) : i === 2 ? lerp(4, 18, clamp((-176 - z) / 100, 0, 1)) : i === 3 ? 18 : 0; }, h = Math.max(yc(u0), yc(u1)) + top;
        T(14, () => { L.hexa([P(u0, -16, 0), P(u1, -16, 0), P(u1, -16, 5), P(u0, -16, 5), P(u0, h, 0), P(u1, h, 0), P(u1, h, 5), P(u0, h, 5)], 20, { t: 20 }); for (const v of [0.25, 0.75]) { const m = lerp(u0, u1, v); L.hexa([P(m - 1.4, h, 0), P(m + 1.4, h, 0), P(m + 1.4, h, 1.6), P(m - 1.4, h, 1.6), P(m - 1.4, h + 2.8, 0), P(m + 1.4, h + 2.8, 0), P(m + 1.4, h + 2.8, 1.6), P(m - 1.4, h + 2.8, 1.6)], 20); } });
        L.hexa([P(u0, h - 2, -0.7), P(u1, h - 2, -0.7), P(u1, h - 2, 0), P(u0, h - 2, 0), P(u0, h - 0.9, -0.7), P(u1, h - 0.9, -0.7), P(u1, h - 0.9, 0), P(u0, h - 0.9, 0)], 6);
      } } });
    // round towers
    const tower = (x, z, r, y0, y1, k, cap = true) => { T(14, () => { L.cyl([x, y0, z], [x, y1, z], r * 1.06, r, 20, 14); L.cyl([x, y1 - 1.5, z], [x, y1 + 1.5, z], r, r + 1.6, 6, 14); for (let i = 0; i < 10; i++) { const a = i * PI / 5; L.box([x + Math.cos(a) * (r + 0.7), y1 + 2.9, z + Math.sin(a) * (r + 0.7)], [1.6, 2.8, 2.6], -a, 22); } }); if (cap) { T(k, () => L.cyl([x, y1 + 1.6, z], [x, y1 + 2 + r * 2, z], r * 0.96, 0.2, 21, 12)); L.cyl([x, y1 + r * 2, z], [x, y1 + r * 2 + 8, z], 0.3, 0.2, 3, 5); T(1, () => L.face([[x, y1 + r * 2 + 8, z], [x + 6, y1 + r * 2 + 6.4, z + 1], [x, y1 + r * 2 + 4.8, z]], 20)); } };
    tower(-26, -186, 13, -16, 44, 6); tower(26, -134, 9, -16, 38, 1, false); tower(186, -134, 13, -16, 50, 6); tower(134, -186, 9, -16, 48, 6, false); tower(186, -366, 14, -16, 66, 6); tower(134, -314, 9, -4, 58, 1, false); tower(-76, -314, 10, -58, 56, 6); tower(-76, -366, 10, -58, 56, 6);
    // gate houses: two leaves, the gate runs between them
    const house = (x, z, ax, y, w = 9.4, big = false) => { const P = (u, h, e) => ax ? [x + e, y + h, z + u] : [x + u, y + h, z + e]; T(12, () => { for (const e of [-3, 3]) archWall(L, (u, h, d) => P(u, h, d + e), [-H - 0.5, H + 0.5, -8, 46], [0, w, 14, 22], 3.2, 22, { point: 0, trim: 6 }); }); L.box(P(0, 46.5, 0), ax ? [11, 1.2, 2 * H + 3] : [2 * H + 3, 1.2, 11], 0, 6); T(14, () => { for (let u = -H + 1; u <= H; u += 5) for (const e of [-4.6, 4.6]) L.box(P(u, 48.5, e), [2.4, 3, 2.4], 0, 22); }); for (const e of [-5.2, 5.2]) { T(1, () => L.face([P(-3.4, 41, e), P(3.4, 41, e), P(3.4, 31, e), P(0, 27, e), P(-3.4, 31, e)], 20)); for (const s of [-1, 1]) { L.box(P(s * 12.2, 10, e * 1.1), [1.3, 2, 1.3], 0, 11); L.box(P(s * 12.2, 8.6, e * 1.1), [0.8, 1, 0.8], 0, 8); } } };
    for (const [x, z, ax, y] of G) house(x, z, ax, y); GATES.wave.forEach(x => house(x, -340, 1, 18, 9.4, true));
    // the front: two strong towers, the bridge over the moat
    T(12, () => archWall(L, (u, y, e) => [u, y, -12 + e], [-24, 24, -14, 40], [0, 9.4, 14, 23], 6, 22, { point: 0 })); for (const s of [-1, 1]) { tower(s * 27, -8, 13, -16, 46, 6); tower(s * 100, -20, 10, -16, 34, 6); L.beam([s * 9, 26, -8], [s * 9, 0.6, 32], 0.6, 0.6, 3); } T(14, () => { for (const s of [-1, 1]) { L.box([s * 64, 6, -20], [58, 44, 5], 0, 22, { t: 6 }); for (let u = 0; u < 9; u++) L.box([s * (40 + u * 6), 29.4, -18.4], [2.8, 2.8, 1.6], 0, 22); } });
    for (let z = 47; z > -9; z -= 3) L.box([0, 0, z], [19, 1, 2.8], 0, 8); for (const s of [-1, 1]) { L.box([s * 9, 0.4, 19], [1.2, 1.4, 58], 0, 3); for (const z of [12, 26]) L.cyl([s * 7, -16, z], [s * 7, -0.4, z], 1.1, 1.1, 8, 7); }
    // keep behind the walls
    T(14, () => { L.box([68, 30, -250], [70, 92, 62], 0, 20); L.box([68, 77, -250], [73, 2.4, 65], 0, 6); for (let i = 0; i < 12; i++) for (const s of [-1, 1]) L.box([35 + i * 6, 80, -250 + s * 31], [3, 4, 2], 0, 22); }); for (const [x, z] of [[33, -219], [103, -219], [33, -281], [103, -281]]) tower(x, z, 9, -16, 92, 6);
    // the last arch looks out over the lake; a tower in the water carries the tank
    house(-76, -340, 1, 18, 11, true);
    { const [x, y, z] = L.path.at(-1); T(14, () => { L.cyl([x, -72, z], [x, y - 2.6, z], 20, 18, 22, 16); L.cyl([x, y - 4.4, z], [x, y - 2.55, z], 18, 20, 6, 16); for (let i = 0; i < 18; i++) { const a = i * PI / 9; if (Math.sin(a) < -0.75) continue; L.box([x + Math.cos(a) * 19, y - 1.2, z + Math.sin(a) * 19], [2, 3, 3], -a, 22); } }); for (const s of [-1, 1]) { L.box([x + s * 14, y + 1, z + 12], [1, 6, 1], 0, 8); L.box([x + s * 14, y + 4.8, z + 12], [2, 2.4, 2], 0, 11); } }
    for (let i = 0; i < 14; i++) { const x = -60 + R() * 330, z = 44 + R() * 90; if (Math.abs(x) < 26 || far(L, x, z) < 20) continue; const y = L.heightAt(x, z), h = 9 + R() * 8; if (y < -4) continue; L.cyl([x, y - 1, z], [x, y + h * 0.4, z], 0.8, 0.6, 8, 5); T(4, () => L.ball([x, y + h * 0.75, z], h * 0.36, 20, h * 0.44, i, 7, 5)); }
  };
});

// 29 ── inside one plain pipe of a refinery: round red valves turn in it without a pause, and twice the pipe is broken and it is a leap to the next piece
const PIPES = [ // line, valves [distance along the pipe, side to pass, phase]
  { p: [[0, 34, -40], [0, 34, -110], [0, 34, -210]], v: [[58, 1, 0.35], [122, -1, 0.083]] },
  { p: [[16, 40, -262], [18, 42, -300], [40, 46, -352], [92, 50, -378], [150, 50, -384], [206, 50, -384]], v: [[140, 1, 0.25], [206, -1, 0.05]] },
  { p: [[256, 46, -372], [294, 42, -342], [312, 38, -296], [312, 34, -240], [312, 30, -186]], v: [[146, -1, 0.2]] }
];
PIPES.forEach(q => { q.f = along(q.p, 4); q.len = q.f.at(-1).s; q.at = s => { const f = q.f.reduce((a, b) => Math.abs(b.s - s) < Math.abs(a.s - s) ? b : a), e = s - f.s; return { ...f, at: (x, y, z = 0) => f.at(x, y, z + e) }; }; });
PIPES.way = q => { const K = [[0, 0], ...q.v.map(([s, o]) => [s, o * 7.2]), [q.len, 0]], out = []; for (let i = 0; i < K.length - 1; i++) { const [a, x] = K[i], [b, y] = K[i + 1], n = Math.max(1, Math.round((b - a) / 16)); for (let k = 0; k < n; k++) out.push([...q.at(a + (b - a) * k / n).at(lerp(x, y, smooth(0.15, 0.85, k / n)), 0), 7]); } out.push([...q.f.at(-1).p, 7]); return out; };
def('pipeworks', {
  name: 'Pipeworks', theme: 'works', ceil: 30, range: 44, pad: 110, y0: -46, y1: 60, cell: 5, clearR: 6, onRoof: true, skirt: false,
  path: [[0, 3, 62, 4], [0, 18, 16, 8], ...PIPES.flatMap(PIPES.way), [312, 20, -146, 8], [312, 7, -104, 8], [312, -2.5, -68, 4]]
}, L => {
  const C = [312, -94], tank = [312, -5, -68];
  L.terrain = (p, c) => { const d = Math.hypot(p[0] - C[0], p[2] - C[1]); return p[1] - (-0.8 + smooth(50, 170, c.d) * 22 + noise3(p[0] * 0.02, 4, p[2] * 0.02) * 8 * smooth(50, 130, c.d) - smooth(74, 52, d) * 20); };
  L.water(-9, [C[0] - 68, C[1] - 68, C[0] + 68, C[1] + 68], 6);
  const R0 = 14; L.checkpoints = [0, ...PIPES.slice(1).map(q => near(L, q.at(16).p))];
  // a valve: a round plate of five strips on an upright shaft, always turning
  for (const q of PIPES) for (const [s, , phase] of q.v) { const c = q.at(s).p; for (const [y, h, w] of [[0, 7.6, 10.6], [6, 4.4, 8.8], [-6, 4.4, 8.8], [9.4, 2.4, 5.4], [-9.4, 2.4, 5.4]]) L.movers.push({ type: 'spin', flat: true, c: [c[0], c[1] + y, c[2]], arms: 2, speed: 0.62, phase: phase * PI * 2, r0: 0, size: [w, 1.3, h], yaw: 0, mat: 20, tone: 2 }); }
  L.after = () => {
    const R = rng(29), T = (k, f) => paint(L, k, f), N = 24, P = (f, r, a, e = 0) => f.at(Math.cos(a) * r, Math.sin(a) * r, e);
    const ring = (f, r, t, w, mat, tone = 0) => T(tone, () => { for (let i = 0; i < N; i++) { const a = i * 2 * PI / N, b = a + 2 * PI / N, q = (rr, x, e) => P(f, rr, x, e), h = w / 2; L.face([q(r, a, -h), q(r, b, -h), q(r, b, h), q(r, a, h)], mat); for (const e of [-h, h]) L.face([q(r, a, e), q(r, b, e), q(r + t, b, e), q(r + t, a, e)], mat); L.face([q(r + t, a, -h), q(r + t, b, -h), q(r + t, b, h), q(r + t, a, h)], mat); } });
    PIPES.forEach((q, n) => {
      const F = [], m = Math.round(q.len / 11); for (let i = 0; i <= m; i++) F.push(q.at(q.len * i / m));
      T(5, () => { for (let i = 0; i < m; i++) for (let k = 0; k < N; k++) { const a = k * 2 * PI / N, b = a + 2 * PI / N; for (const r of [R0, R0 + 1.2]) L.face([P(F[i], r, a), P(F[i], r, b), P(F[i + 1], r, b), P(F[i + 1], r, a)], 20); } });
      for (let i = 4; i < m - 1; i += 4) if (!q.v.some(v => Math.abs(v[0] - q.len * i / m) < 16)) ring(F[i], R0 - 0.5, 0.6, 1, 20, 23);
      ring(F[0], R0 - 0.2, 2, 2, 11); ring(F[m], R0 - 0.2, 2, 2, 11);
      // seats of the valves
      for (const [s] of q.v) { const f = q.at(s), c = f.p; ring(f, 11.4, 2.7, 3, 20, 3); T(10, () => L.cyl([c[0], c[1] - R0, c[2]], [c[0], c[1] + R0 + 5, c[2]], 1, 1, 20, 8)); }
      // legs under the pipe
      for (let i = 1; i < F.length; i += 6) { const f = F[i], g = L.heightAt(f.p[0], f.p[2]) - 2, y = f.p[1] - R0; if (y - g > 6) T(9, () => { for (const s of [-1, 1]) L.beam(f.lvl(s * 13, g), f.lvl(s * 10, y + 3), 2.4, 2.4, 20); }); }
      // a floor to start again on, at the mouth
      if (n) { const f = q.at(16), w = 8, y = -R0 + 2.4; T(9, () => L.hexa([[-w, y - 0.6, -7], [w, y - 0.6, -7], [w, y - 0.6, 7], [-w, y - 0.6, 7], [-w, y, -7], [w, y, -7], [w, y, 7], [-w, y, 7]].map(v => f.at(...v)), 20, { t: 20 })); }
    });
    // around: a few big plain tanks
    const got = []; for (let i = 0; i < 300 && got.length < 12; i++) { const x = -110 + R() * 540, z = -480 + R() * 480, r = 17 + R() * 8, h = 18 + R() * 26, y = L.heightAt(x, z) - 3; if (far(L, x, z) < 34 + r || Math.hypot(x - C[0], z - C[1]) < 84 + r || got.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + r + 24)) continue; got.push([x, z, r]); T(14, () => { L.cyl([x, y, z], [x, y + h, z], r, r, 20, 24); L.cyl([x, y + h, z], [x, y + h + 3, z], r + 0.6, r * 0.2, 20, 24); }); }
    // start: a plain deck; end: an island in the sludge basin
    L.box([0, -0.7, 34], [30, 0.6, 90], 0, 1);
    T(9, () => L.cyl([tank[0], -26, tank[2]], [tank[0], -5.05, tank[2]], 17, 17, 20, 24)); T(2, () => L.cyl([tank[0], -7, tank[2]], [tank[0], -5.3, tank[2]], 17.8, 17.8, 20, 24));
    const K = 28; for (let i = 0; i < K; i++) { const a = i * 2 * PI / K, b = (i + 1) * 2 * PI / K, q = (t, r, y) => [C[0] + Math.cos(t) * r, y, C[1] + Math.sin(t) * r]; T(14, () => L.hexa([q(a, 66, -30), q(b, 66, -30), q(b, 71, -30), q(a, 71, -30), q(a, 66, 1.6), q(b, 66, 1.6), q(b, 71, 1.6), q(a, 71, 1.6)], 20, { t: 20 })); }
  };
});

// 30 ── a power station from the inside: up through one cooling tower, down the next past its fan, along the turbine hall, up the chimney and down the last tower
const TOWERS = [[0, 0, 1], [0, -110, 1], [250, 12, 1]], TH = 150, towerR = y => 25 * Math.sqrt(1 + ((y - 110) / 81.5) ** 2), STACK = [250, -110, 13.5, 56, 186];
const DECKS = [[48, 1], [88, -1], [124, 1]], FANS = [[1, 104, 0.62, 0], [2, 114, 0.62, 0.3], [2, 62, -0.62, 0.1]];
def('cold-stack', {
  name: 'Cold Stack', theme: 'cold', ceil: 22, range: 34, pad: 190, y0: -30, y1: 60, cell: 5, clearR: 6, onRoof: true, skirt: false,
  path: [[0, 3, 150, 4], [0, 15, 112, 8], [0, 12, 76, 8], [0, 10, 44, 7], [0, 13, 22, 8], [2, 27, 6, 8], [6, 46, 1, 7], [2, 67, 0, 8], [-6, 88, 0, 7], [0, 106, 0, 8], [6, 124, 0, 7], [4, 146, -2, 8], [0, 164, -10, 8], [0, 176, -30, 8], [0, 179, -56, 8], [0, 173, -82, 8], [3, 157, -103, 8], [8, 136, -110, 8], [11, 110, -110, 7], [9, 88, -110, 7], [4, 64, -110, 8], [4, 45, -110, 8], [10, 28, -110, 8], [24, 16, -110, 8], [43, 11, -110, 7], [63, 11, -110, 8], [82, 12, -108, 8], [104, 13, -103, 7], [126, 13, -110, 8], [148, 13, -117, 7], [170, 13, -110, 8], [192, 13, -103, 7], [212, 13, -107, 8], [232, 17, -110, 8], [246, 32, -110, 8], [250, 52, -110, 7], [250, 76, -110, 7], [250, 102, -110, 7], [250, 128, -110, 7], [250, 154, -110, 7], [250, 180, -109, 7], [250, 200, -99, 8], [250, 208, -76, 8], [250, 208, -50, 8], [250, 199, -25, 8], [252, 178, -5, 8], [258, 152, 8, 8], [261, 120, 12, 7], [260, 98, 12, 8], [250, 82, 12, 8], [240, 66, 12, 7], [240, 44, 12, 7], [247, 24, 12, 7], [250, 4, 12, 4]]
}, L => {
  L.terrain = (p, c) => p[1] - (-0.6 + smooth(60, 190, c.d) * (20 + noise3(p[0] * 0.012, 2, p[2] * 0.012) * 26) * smooth(-90, -60, p[0] + noise3(1, 2, p[2] * 0.02) * 10) - smooth(-78, -92, p[0]) * 12 + smooth(-170, -240, p[0]) * 40);
  L.water(-4, [-300, -420, -70, 330], 6);
  const cps = [[0, 179, -56], [62, 11, -110], [212, 13, -107], [250, 208, -76]]; L.checkpoints = [0, ...cps.map(p => near(L, p))];
  for (const [i, y, speed, phase] of FANS) { const [x, z] = TOWERS[i], r = towerR(y), F = { type: 'spin', flat: true, c: [x, y, z], arms: 3, speed, phase: phase * PI * 2, yaw: 0, mat: 20 }; L.movers.push({ ...F, r0: 3, size: [r - 11, 7, 1.4], tone: 8 }, { ...F, r0: r - 8, size: [5.4, 7.6, 1.6], tone: 1 }); }
  L.after = () => {
    const R = rng(30), T = (k, f) => paint(L, k, f), N = 32, at = (x, z, r, a, y) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
    const disc = (x, z, r0, r1, y, h, mat, tone, rr1 = r1) => T(tone, () => { for (let i = 0; i < N; i++) { const a = i * 2 * PI / N, b = a + 2 * PI / N; L.hexa([at(x, z, r0, a, y), at(x, z, r0, b, y), at(x, z, r1, b, y), at(x, z, r1, a, y), at(x, z, r0, a, y + h), at(x, z, r0, b, y + h), at(x, z, rr1, b, y + h), at(x, z, rr1, a, y + h)], mat); } });
    // the shell of a tower stands on crossed legs; the ways in are gates between them
    const tower = (x, z, tone, gates, low = 21, seg = N) => {
      const band = v => v > 0.88 ? tone : -1, nv = 20;
      for (let j = 0; j < nv; j++) { const v = j / nv, y0 = lerp(low, TH, v), y1 = lerp(low, TH, (j + 1) / nv), k = band(v + 0.01); T(Math.max(k, 0), () => { for (let i = 0; i < seg; i++) { const a = i * 2 * PI / seg, b = a + 2 * PI / seg; L.face([at(x, z, towerR(y0), a, y0), at(x, z, towerR(y0), b, y0), at(x, z, towerR(y1), b, y1), at(x, z, towerR(y1), a, y1)], k < 0 ? 1 : 20); } }); }
      disc(x, z, towerR(TH) - 0.4, towerR(TH) + 1.6, TH - 1, 2.4, 20, 8); disc(x, z, towerR(low) - 1, towerR(low) + 1.4, low - 1.4, 2.8, 20, tone);
      const open = a => gates.some(g => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < 0.3), r0 = towerR(low) + 5, r1 = towerR(low);
      for (let i = 0; i < 24; i++) { const a = i * 2 * PI / 24, d = 2 * PI / 24; for (const s of [-1, 1]) if (!open(a) && !open(a + s * d)) L.beam(at(x, z, r0, a, -2), at(x, z, r1, a + s * d, low), 1.8, 1.8, 1); }
      for (const g of gates) for (const s of [-1, 1]) { const p = at(x, z, r0 - 1, g + s * 0.29, 0); L.beam([p[0], -2, p[2]], at(x, z, r1, g + s * 0.29, low), 2.6, 2.6, 7); L.box([p[0], 12, p[2]], [3.4, 2.2, 3.4], 0, 11); }
      // ribs outside, rings of lamps inside
      for (let i = 0; i < 16; i++) { const a = (i + 0.5) * PI / 8; for (let j = 0; j < 6; j++) { const y = lerp(low, TH, j / 6), e = lerp(low, TH, (j + 1) / 6); L.beam(at(x, z, towerR(y) + 0.5, a, y), at(x, z, towerR(e) + 0.5, a, e), 0.8, 0.8, 1); } }
      for (const y of [70, 128]) for (let i = 0; i < 6; i++) { const a = (i + 0.5) * PI / 3; L.box(at(x, z, towerR(y) - 1.2, a, y), [1.8, 1, 1.8], -a, 11); }
      // basin
      disc(x, z, r0 + 3, r0 + 5, -2, 3.4, 1, 0);
    };
    tower(...TOWERS[0], [PI / 2]); tower(...TOWERS[1], [0], 26); tower(...TOWERS[2], [], 0);
    // round galleries outside: nobody passes the towers along their walls
    for (const [x, z, t] of TOWERS.slice(0, 2)) { disc(x, z, towerR(58) - 0.3, 60, 57, 1.6, 3, 0); disc(x, z, 59, 60.6, 56.4, 3, 7, 0); for (let i = 0; i < 16; i++) { const a = (i + 0.5) * PI / 8; T(9, () => L.beam(at(x, z, towerR(34) + 0.4, a, 34), at(x, z, 54, a, 57), 1.4, 1.4, 20)); } }
    // half decks in the first tower
    for (const [y, s] of DECKS) { const [x, z] = TOWERS[0], r = towerR(y) + 0.3, K = 14; T(11, () => { for (let i = 0; i < K; i++) { const u = -r + 2 * r * i / K, v = -r + 2 * r * (i + 1) / K, q = w => Math.sqrt(Math.max(0.04, r * r - w * w)), P = (e, w, h) => [x - s * e, h, z + w]; L.hexa([P(0, u, y - 1.2), P(0, v, y - 1.2), P(q(v), v, y - 1.2), P(q(u), u, y - 1.2), P(0, u, y + 1), P(0, v, y + 1), P(q(v), v, y + 1), P(q(u), u, y + 1)], 3); } }); L.box([x, y, z], [1.2, 3.4, r * 2 - 1], 0, 7); }
    // the fans hang on a beam across the tower
    for (const [i, y] of FANS) { const [x, z] = TOWERS[i], r = towerR(y - 4); L.box([x, y - 4.4, z], [2.6, 2.6, r * 2 + 0.6], 0, 7); L.cyl([x, y - 4, z], [x, y + 1.4, z], 3.2, 3.2, 3, 12); T(1, () => L.ball([x, y + 1.4, z], 3.4, 20, 3, 0, 10, 5)); }
    // bridge from rim to rim, and the gallery at the mouth of the chimney
    const lane = (x, z0, z1, y, w) => { L.box([x, y - 0.8, (z0 + z1) / 2], [w, 1.6, Math.abs(z1 - z0)], 0, 3); for (const s of [-1, 1]) { L.box([x + s * w / 2, y + 0.4, (z0 + z1) / 2], [0.8, 1.4, Math.abs(z1 - z0)], 0, 7); } };
    lane(0, -26, -84, TH, 18); lane(250, -96, -15, 183, 18); for (const s of [-1, 1]) T(9, () => { L.beam([250 + s * 24, 0, -58], [250 + s * 8, 176, -58], 2.6, 2.6, 20); });
    // turbine hall
    const Z = -110, x0 = 74, x1 = 208, W = 23, H = 34, face = (x, w, h, o) => { for (const [a, b, c, d] of [[-w, -o, 0, h], [o, w, 0, h], [-o, o, 26, h]]) L.box([x, (c + d) / 2, Z + (a + b) / 2], [2.4, d - c, b - a], 0, 20); };
    T(15, () => { face(x0, 50, 54, 13); }); for (const s of [-1, 1]) L.box([x0, 13, Z + s * 13.6], [3.6, 26, 1.4], 0, 7); L.box([x0, 26.6, Z], [3.6, 1.4, 28.6], 0, 7); for (const s of [-1, 1]) L.box([x0 - 2, 20, Z + s * 16], [1.6, 2.4, 1.6], 0, 11);
    L.box([(x0 + x1) / 2, -0.3, Z], [x1 - x0, 1, W * 2], 0, 1);
    for (const s of [-1, 1]) { const z = Z + s * W; for (let x = x0; x < x1 - 1; x += 13.4) { const c = x + 6.7; T(15, () => { L.box([c, 9, z], [13.4, 18, 1.6], 0, 20); L.box([c, 30.5, z], [13.4, 7, 1.6], 0, 20); }); T(9, () => L.box([x, H / 2, z - s * 0.6], [2, H, 3], 0, 20)); T(21, () => L.box([c, 22.5, z], [13.4, 9, 0.5], 0, 20)); } }
    L.box([(x0 + x1) / 2, H + 0.6, Z], [x1 - x0, 1.4, W * 2 + 2], 0, 1); for (let x = x0 + 13; x < x1; x += 13.4) L.box([x, H - 0.6, Z], [3, 0.9, 5], 0, 11);
    // turbines, one left, one right
    [[104, -1], [148, 1], [192, -1]].forEach(([x, s], i) => { const z = Z + s * 12, k = 5; T(k, () => { L.cyl([x - 12, 7, z], [x - 3, 7, z], 6, 9, 20, 16); L.cyl([x - 3, 7, z], [x + 6, 7, z], 9, 9, 20, 16); L.cyl([x + 6, 7, z], [x + 13, 7, z], 9, 5, 20, 16); }); T(9, () => L.box([x, 1, z], [28, 2.4, 15], 0, 20)); });
    // boiler house: its curved back turns the way up into the chimney
    const [cx, cz, cr, c0, c1] = STACK, B = 30, X = 280; T(15, () => { for (const s of [-1, 1]) L.box([(x1 + X) / 2, c0 / 2, Z + s * B], [X - x1, c0, 2], 0, 20); L.box([X, c0 / 2, Z], [2, c0, B * 2], 0, 20); face(x1, 50, c0 + 2, 13); }); L.box([(x1 + X) / 2, -0.3, Z], [X - x1, 1, B * 2], 0, 1); for (const s of [-1, 1]) L.box([x1 - 1.4, 13, Z + s * 13.4], [1.2, 26, 1], 0, 7); L.box([x1 - 1.4, 26.4, Z], [1.2, 1, 27.8], 0, 7);
    for (let i = 0; i < N; i++) { const a = i * 2 * PI / N, b = a + 2 * PI / N, q = t => { const c = Math.cos(t), s = Math.sin(t), k = Math.min((c > 0 ? X - cx : cx - x1) / Math.max(1e-6, Math.abs(c)), B / Math.max(1e-6, Math.abs(s))); return [cx + c * k, c0 + 0.6, cz + s * k]; }; const A = at(cx, cz, cr, a, c0 + 0.6), D = at(cx, cz, cr, b, c0 + 0.6); L.face([A, D, q(b), q(a)], 1); L.face([A, D, at(cx, cz, cr + 3, b, c0 + 0.1), at(cx, cz, cr + 3, a, c0 + 0.1)], 7); }
    const bend = (u, z, o = 0) => { const a = u * PI / 2, r = 40 - o; return [226 + Math.sin(a) * r, 40.4 - Math.cos(a) * r, z]; }; for (let i = 0; i < 12; i++) { T(9, () => L.face([bend(i / 12, Z - B), bend(i / 12, Z + B), bend((i + 1) / 12, Z + B), bend((i + 1) / 12, Z - B)], 20)); } L.face([bend(1, Z - B), bend(1, Z + B), [266, c0 + 0.5, Z + B], [266, c0 + 0.5, Z - B]], 1);
    // the chimney
    const ch = 13; for (let j = 0; j < ch; j++) { const y = lerp(c0, c1, j / ch), e = lerp(c0, c1, (j + 1) / ch); T(j > 10 ? 1 : 8, () => { for (const r of [cr, cr + 1.6]) for (let i = 0; i < 24; i++) { const a = i * PI / 12, b = a + PI / 12; L.face([at(cx, cz, r, a, y), at(cx, cz, r, b, y), at(cx, cz, r, b, e), at(cx, cz, r, a, e)], 20); } }); if (j % 2) disc(cx, cz, cr - 1, cr + 0.2, y - 0.6, 1.2, 20, 9); if (j === 6 || j === 11) { disc(cx, cz, cr + 1.6, cr + 5, y, 1, 3, 0); } } disc(cx, cz, cr - 0.2, cr + 2.6, c1 - 1.5, 2.4, 7, 0);
    // yard: start, tank at the bottom of the last tower
    L.box([0, -0.4, 104], [26, 0.9, 118], 0, 1); for (const s of [-1, 1]) { L.box([s * 13, 0.3, 104], [0.9, 1.2, 118], 0, 7); }
    { const [x, z] = TOWERS[2]; disc(x, z, 0.01, 46, -1.4, 1.2, 1, 0); for (const [r, k] of [[24, 1], [17, 8], [10, 1]]) disc(x, z, r - 6.6, r, -0.2, 0.4 + (24 - r) * 0.02, 20, k); disc(x, z, 0.01, 3.4, -0.2, 0.7, 20, 8); }
    // two more towers far off
    const hill = (x, z) => L.heightAt(x, z) - 1; const col = (x, z, s) => { const y = hill(x, z); for (let j = 0; j < 9; j++) { const a0 = TH * j / 9, a1 = TH * (j + 1) / 9; T(j > 7 ? 1 : 8, () => L.cyl([x, y + a0 * s, z], [x, y + a1 * s, z], towerR(a0) * s, towerR(a1) * s, j > 7 ? 20 : 1, 24, false)); } }; for (const [x, z, s] of [[130, -262, 1], [376, -214, 0.9]]) if (far(L, x, z) > 80) col(x, z, s);
  };
});
