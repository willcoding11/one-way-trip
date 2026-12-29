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
      // others lie about, half in the sand
      const G = along(L.path, 6); for (const [s, o] of [[60, -26], [75, 27], [900, -31]]) { const f = G.find(q => q.s > s), c = f.lvl(o, 0), g = L.heightAt(c[0], c[2]); for (let k = 0; k < 4; k++) tube(L, [0, 0.5, 1].map(t => [c[0] + k * 5 * f.d[0] - t * 4 * f.r[0] * Math.sign(o), g + Math.sin((t * 0.75 + 0.2) * PI) * 9 - 3, c[2] + k * 5 * f.d[2] - t * 4 * f.r[2] * Math.sign(o), 1.1 - t * 0.5]), B, 6); }
    });
  };
});

// 22 ── streets between stacks of containers, while cranes carry bundles straight across. Then down into the hold of a ship and out at the other end
def('quayside', {
  name: 'Quayside', theme: 'harbour', ceil: 16, range: 46, pad: 95, y0: -30, y1: 110, onRoof: false,
  path: [[0, 12, 30, 4], [0, 20, -30, 9], [0, 20, -120, 9], [0, 20, -195, 9], [-14, 20, -230, 9], [-48, 20, -245, 9], [-95, 20, -246, 9], [-140, 20, -247, 9], [-172, 20, -262, 9], [-186, 20, -296, 9], [-186, 20, -360, 9], [-186, 24, -420, 9], [-184, 38, -470, 9], [-170, 47, -510, 9], [-135, 50, -529, 9], [-114, 48, -530, 9], [-92, 36, -530, 9], [-62, 20, -530, 9], [-20, 15, -530, 9], [35, 15, -530, 9], [78, 20, -530, 9], [106, 38, -530, 9], [138, 47, -536, 9], [176, 45, -556, 9], [194, 38, -598, 9], [196, 30, -655, 9], [196, 22, -710, 9], [196, 11.5, -775, 4]]
}, L => {
  L.terrain = p => p[1] - 8; const D = [[-160, -30, -553], [165, 8.5, -507]]; // the dock
  L.carve(p => sdBox(p, [2.5, 5, -530], [162, 30, 23]), [[-172, -40, -565], [178, 50, -495]], 0.5, 0); L.water(2, [-158, -552, 163, -508], 5.5);
  L.checkpoints = [0, ...[[-95, 20, -246], [-186, 20, -360], [0, 15, -530], [194, 38, -598]].map(p => near(L, p))];
  // [x, z, across x?, phase]: the bundle goes from the stack on one side to the stack on the other
  const load = [[0, -105, 1, 0], [0, -165, 1, 0.5], [-100, -246, 0, 0.2], [-186, -330, 1, 0.1], [-186, -388, 1, 0.45]], TONE = [1, 2, 3, 4, 5, 6, 8, 9, 19, 14];
  load.forEach(([x, z, ax, phase], i) => { const o = v => ax ? [x + v, 0, z] : [x, 0, z + v], size = (a, h, b) => ax ? [a, h, b] : [b, h, a]; for (const [y, s, mat, tone] of [[11, size(15, 7.6, 9), 21, TONE[i]], [19, size(15, 7.6, 9), 21, TONE[i + 4]], [27, size(15, 7.6, 9), 21, TONE[(i + 7) % 10]], [32, size(16, 1.6, 10), 7, 0], [46, size(1, 27, 1), 3, 0]]) { const a = o(-24), b = o(24); a[1] = b[1] = y; L.movers.push({ type: 'slide', a, b, size: s, period: 8.4, phase, snap: 1.9, mat, tone }); } });
  L.movers.push({ type: 'swing', c: [196, 82, -668], yaw: 0, amp: 0.42, period: 6.5, phase: 0, parts: [{ y: 24, size: [0.8, 46, 0.8], mat: 3 }, { y: 47.4, size: [19, 1.4, 9], mat: 7 }, { y: 52, size: [18, 8, 8.4], mat: 21, tone: 2 }] });
  L.after = () => {
    const R = rng(22), got = [], hit = (x, z, a, b) => got.some(g => Math.abs(g[0] - x) < g[2] + a - 0.1 && Math.abs(g[1] - z) < g[3] + b - 0.1), route = L.route.filter((_, i) => i % 2 === 0);
    const inDock = (x, z, a, b) => x + a > D[0][0] - 4 && x - a < D[1][0] + 4 && z + b > D[0][2] - 4 && z - b < D[1][2] + 4;
    const stack = (x, z, ax, n, full = true) => { // ax: long side along x
      const a = ax ? 11 : 4.3, b = ax ? 4.3 : 11; if (hit(x, z, a, b) || inDock(x, z, a, b)) return; const d = Math.min(...route.map(q => Math.hypot(Math.max(0, Math.abs(q[0] - x) - a), Math.max(0, Math.abs(q[2] - z) - b)))); if (d < 15.2 || d > 70 || z > 45 && Math.abs(x) < 20) return;
      if (load.some(([lx, lz, lax]) => Math.abs(lx - x) < a + (lax ? 33 : 6) && Math.abs(lz - z) < b + (lax ? 6 : 33))) return;
      got.push([x, z, a, b]); if (d > 32) full = false; const h0 = full ? 0 : n - 2; if (!full) paint(L, 9, () => L.box([x, 8 + h0 * 4.1, z], [a * 2, h0 * 8.2, b * 2], 0, 21));
      for (let k = h0; k < n; k++) paint(L, TONE[R() * 10 | 0], () => L.box([x + (R() - 0.5) * 0.7, 8 + k * 8.2 + 4, z + (R() - 0.5) * 0.7], [a * 2 - 0.4, 8, b * 2 - 0.4], 0, 21));
    };
    const N = () => 6 + (R() * 2.4 | 0);
    for (const o of [-1, 1]) { for (let z = 70; z > -780; z -= 22.6) { if (z > -480) stack(o * 19.8, z, 0, N()); stack(-186 + o * 19.8, z, 0, N()); stack(196 + o * 19.8, z, 0, N()); } for (let x = -230; x < 40; x += 22.6) stack(x, -246 + o * 19.8, 1, N()); }
    for (let x = -260; x < 270; x += 8.9) for (let z = 80; z > -860; z -= 22.6) stack(x, z, 0, N());
    // cranes over the streets
    const crane = (x, z, ax, tone) => paint(L, tone, () => { const P = (u, y, v) => ax ? [x + u, y, z + v] : [x + v, y, z + u], S = (a, h, b) => ax ? [a, h, b] : [b, h, a]; for (const v of [-9.5, 9.5]) { for (const u of [-34, 34]) L.box(P(u, 35, v), S(2.6, 56, 2.6), 0, 20); L.box(P(0, 62, v), S(74, 3.4, 2.4), 0, 20); L.box(P(0, 57.4, v), S(74, 0.8, 0.8), 0, 3); for (let u = -30; u <= 30; u += 10) L.beam(P(u - 5, 57.4, v), P(u, 61, v), 0.6, 0.6, 20); } for (const u of [-34, 34]) L.box(P(u, 62, 0), S(3, 3.4, 22), 0, 20); L.box(P(16, 66, 0), S(12, 5, 14), 0, 6); });
    load.forEach(([x, z, ax], i) => crane(x, z, ax, [1, 3][i % 2])); for (const s of [-1, 1]) paint(L, 1, () => { L.box([196 + s * 16, 45, -668], [2.6, 76, 2.6], 0, 20); L.box([196, 83, -668 + s * 3], [40, 3, 2], 0, 20); });
    // the ship: hull, hold with an open hatch at both ends, containers on deck in between
    const y0 = 3, deck = 32, zc = -530, W = 20;
    paint(L, 7, () => { for (const s of [-1, 1]) { L.box([-5, 14, zc + s * W], [260, 42, 1.6], 0, 23); L.hexa([[125, -7, zc + s * W - 0.8], [125, -7, zc + s * W + 0.8], [158, -7, zc + 0.8], [158, -7, zc - 0.8], [125, 40, zc + s * W - 0.8], [125, 40, zc + s * W + 0.8], [163, 44, zc + 0.8], [163, 44, zc - 0.8]], 23); } L.box([-135, 14, zc], [1.6, 42, 40], 0, 23); });
    paint(L, 1, () => { for (const s of [-1, 1]) { L.box([-5, 0, zc + s * (W + 0.7)], [262, 9, 1], 0, 23); for (let x = -78; x < 118; x += 14) L.box([x, 18, zc + s * (W - 2)], [1.4, 30, 2.6], 0, 23); } });
    L.box([-5, y0 - 1, zc], [262, 2, 38], 0, 3); for (let x = -70; x < 120; x += 20) L.box([x, y0 + 0.2, zc], [0.8, 0.6, 38], 0, 7);
    const plate = (a, b) => L.box([(a + b) / 2, deck - 0.8, zc], [b - a, 1.6, 40], 0, 3, { t: 1 }); plate(-135, -112); plate(-28, 78); plate(122, 134);
    for (const [a, b] of [[-112, -28], [78, 122]]) { for (const s of [-1, 1]) L.box([(a + b) / 2, deck + 1, zc + s * 18], [b - a, 3, 1.4], 0, 7); for (const x of [a, b]) L.box([x, deck + 1, zc], [1.4, 3, 37], 0, 7); }
    for (const x of [-26, 24, 74]) { for (const s of [-1, 1]) L.box([x, 17, zc + s * 16.4], [3, 28, 6], 0, 1); L.box([x, 28.5, zc], [3, 5, 38], 0, 7); } // bulkheads
    for (let x = -10; x < 74; x += 28) for (const s of [-1, 1]) L.box([x, 27.4, zc + s * 8], [4, 0.8, 1.4], 0, 11);
    for (let x = -16; x < 70; x += 22.4) for (let z = -17; z < 18; z += 8.6) for (let k = 0; k < 5; k++) paint(L, TONE[R() * 10 | 0], () => L.box([x, deck + 4 + k * 8.2, zc + z], [22, 8, 8.2], 0, 21));
    L.box([-123, 34, zc], [14, 5, 38], 0, 6); L.box([-123, 37, zc], [16, 1.2, 40], 0, 3); paint(L, 10, () => L.box([-115.8, 34.5, zc], [0.4, 2.6, 34], 0, 20)); // bridge
    for (const [x, z] of [[186, -742], [206, -742], [186, -806], [206, -806]]) { L.box([x, 14, z], [0.8, 14, 0.8], 0, 3); L.box([x, 21, z], [2, 1.2, 2], 0, 11); }
    for (let z = -20; z > -200; z -= 16) L.box([0, 8.15, z], [0.8, 0.3, 8], 0, 6); for (let z = -290; z > -420; z -= 16) L.box([-186, 8.15, z], [0.8, 0.3, 8], 0, 6);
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
    const A = ship(L, { p: [0, -3, -142], yaw: 0, l: 176, w: 17, h: 39, tone: 5, u0: 0.18, u1: 0.93, deck: z => Math.abs(z - 27) > 8 && Math.abs(z + 24) > 9, hole: (x, y, z) => z > 44 + n(x, y, 0) || z < -62 + n(x, y, 9) || Math.hypot(z - 4, y - 24) < 7 + n(x, y, z) && x > 0 });
    for (const [z, o] of [[24, -6], [-24, 6]]) { const at = (x, y, e) => A(x, y, -z + e); paint(L, 22, () => wall(L, at, [-16.6, 16.6, 0, 38], [o - 8, o + 8, 12.5, 29], 1.6, 23)); rim(L, at, [o - 8, o + 8, 12.5, 29], 2.4); }
    for (let z = -50; z < 50; z += 11) for (const s of [-1, 1]) if (Math.abs(Math.abs(z) - 24) > 4) L.box(A(s * 15.4, 27, z), [0.5, 1, 2.6], 0, 11);
    // B: across the channel, torn open right through the middle
    const f = along(L.path, 5).reduce((a, b) => Math.hypot(b.p[0] - 62, b.p[2] + 337) < Math.hypot(a.p[0] - 62, a.p[2] + 337) ? b : a), gap = (x, y, z) => Math.hypot((z - (x > 0 ? -2 : 2)) / 15.5, (y - 22) / 13) + n(x, y, z) * 0.06 < 1;
    const B = ship(L, { p: [62, -3, -337], yaw: f.yaw + PI / 2, l: 170, w: 14, h: 47, tone: 1, low: 10, nu: 38, hole: gap, deck: () => true }); for (const z of [-20, 20]) paint(L, 9, () => wall(L, (x, y, e) => B(x, y, z + e), [-13.6, 13.6, 0, 46], [0, 0, 0, 0], 1, 23)); bridgeHouse(L, B, 47, -38, 20, 1); mast(L, B, 47, 28, 30, 14);
    // C: one ship in two halves, past the open end of the one, then of the other
    const C1 = ship(L, { p: [103, -4, -470], yaw: -PI / 2, l: 170, w: 12, h: 44, tone: 6, low: 22, u0: 0.5, cut: [0.53], deck: () => true, hole: (x, y, z) => z > -2 + n(x, y, z) }), C2 = ship(L, { p: [89, -4, -535], yaw: -PI / 2, l: 170, w: 12, h: 44, tone: 6, low: 22, u1: 0.5, cut: [0.47], deck: () => true, hole: (x, y, z) => z < 2 + n(x, y, z) }); bridgeHouse(L, C1, 44, -27, 17, 6); mast(L, C2, 44, 22, 28, 12); mast(L, A, 39, -46, 24, 16); bridgeHouse(L, A, 39, -58, 24, 1); paint(L, 3, () => rim(L, (x, y, e) => A(x, y, -75 + e), [-14.5, 14.5, 7, 34], 3, 2.6, 20));
    // D: leans over from the right bank, propped up from the left
    const g = along([[56, 17, -640], [-86, 17, -655]], 10), m = g[Math.floor(g.length / 2)], D = ship(L, { p: m.lvl(37, 18), yaw: m.yaw, roll: 0.87, l: 128, w: 14, h: 36, tone: 4, low: 1, ribs: false, deck: () => true });
    for (let i = 5; i < g.length - 1; i += 3) { L.beam(g[i].lvl(-19, 0), g[i].lvl(0.5, 30), 1.6, 1.6, 8); L.beam(g[i].lvl(-26, 14), g[i].lvl(-2, 30.5), 1.3, 1.3, 8); }
    { const c = D(-3, 9, -67); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + 0.5, P = (r, t, e) => D(-3 + Math.cos(a + t) * r, 9 + Math.sin(a + t) * r, -67 + e); paint(L, 18, () => L.face([P(1.5, 0, -1), P(7, -0.35, -1.2), P(10, 0, 0), P(7, 0.4, 1.2), P(1.5, 0.5, 1)], 20)); } paint(L, 18, () => L.cyl(D(-3, 9, -62), D(-3, 9, -70), 2, 1.2, 20, 8)); }
    // E: over the channel on both banks, its two anchors swing
    ship(L, { p: [-146, 60, -775], yaw: PI / 2 - 0.05, l: 150, w: 13, h: 30, tone: 16, low: 22, ribs: false, deck: () => true }); for (const z of [-752, -798]) { L.box([-146, 62, z], [5, 5, 26], 0, 3); }
    // small ones around the tank
    const R = rng(8); for (const [x, z, a, r] of [[-172, -862, 0.4, 0.4], [-120, -868, 2.6, -0.35], [-168, -912, 1.2, 0.3], [-124, -915, -0.7, -0.4], [22, -20, 1.9, 0.35], [-22, -8, 0.3, -0.3], [40, -262, 0.5, 0.4]]) ship(L, { p: [x, L.heightAt(x, z) - 1, z], yaw: a, roll: r, l: 26, w: 4.4, h: 6, tone: [1, 3, 5, 6][R() * 4 | 0], low: 8, nu: 9, ribs: false, deck: () => true });
    for (const f of along(L.path, 28)) for (const s of [-1, 1]) { const o = s * (14 + R() * 6), [x, , z] = f.lvl(o, 0), y = L.heightAt(x, z); if (Math.abs(f.s - near(L, [0, 17, -142])) > 80 && y < 9) { const h = 3 + R() * 4; tube(L, [[x, y - 2, z, 0.8], [x + R() * 2 - 1, y + h, z + R() * 2 - 1, 0.6]], 8, 6); } }
  };
});

// straight corridors with corners: the two sides of a line of [x, z], w away from it
const sides = (pts, w) => [-1, 1].map(s => pts.map((p, i) => { const n = k => { const a = pts[k], b = pts[k + 1]; if (!a || !b) return null; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, a = n(i - 1), b = n(i), m = a && b ? 1 + a[0] * b[0] + a[1] * b[1] : 1, q = a && b ? [(a[0] + b[0]) / m, (a[1] + b[1]) / m] : a || b; return [p[0] + q[0] * s * w, p[1] + q[1] * s * w]; }));

// 24 ── a hand's breadth tall between the shelves of the lost property office: through everything people leave on trains
def('lost-property', {
  name: 'Lost Property', theme: 'parlour', ceil: 14, range: 40, pad: 70, y0: -20, y1: 90, cell: 6, onRoof: true, skirt: false,
  path: [[0, 12, 30, 4], [0, 25, -25, 8], [0, 32, -82, 8], [3, 27, -118, 8], [10, 23, -150, 8], [-10, 23, -188, 8], [10, 23, -226, 8], [3, 15, -262, 8], [0, 14, -290, 8], [6, 20, -326, 8], [34, 22, -348, 8], [75, 22, -350, 9], [112, 22, -352, 9], [142, 22, -370, 9], [163, 22, -398, 9], [170, 22, -430, 8], [170, 22, -478, 8], [170, 24, -526, 8], [170, 28, -560, 6], [170, 27, -590, 8], [170, 24, -632, 8], [152, 22, -655, 8], [115, 22, -660, 8], [70, 22, -660, 8], [12, 21.5, -660, 4]]
}, L => {
  L.terrain = p => p[1] + 0.5; const axis = [[0, 70], [0, -350], [170, -350], [170, -660], [-20, -660]], H = 33;
  L.checkpoints = [0, ...[[3, 27, -118], [34, 22, -348], [170, 22, -432], [170, 24, -632]].map(p => near(L, p))];
  L.movers.push({ type: 'swing', c: [170, 74, -604], yaw: 0, amp: 0.27, period: 4.6, phase: 0, parts: [{ y: 22, size: [1.4, 44, 0.8], mat: 20, tone: 18 }, ...[[13.4, 5.4, 2.2], [10.6, 10.6, 2.3], [5.4, 13.4, 2.4]].map(size => ({ y: 48, size, mat: 20, tone: 18 })), ...[[9, 3.6, 2.8], [7, 7, 2.9], [3.6, 9, 3]].map(size => ({ y: 48, size, mat: 20, tone: 8 }))] });
  L.after = () => {
    const R = rng(24), T = (k, f) => paint(L, k, f), pick = a => a[R() * a.length | 0], C = [1, 2, 3, 4, 5, 6, 7, 11, 12, 15, 17, 18, 22, 14];
    for (let i = 0; i < axis.length - 1; i++) { const [a, b] = [axis[i], axis[i + 1]], ax = Math.abs(b[0] - a[0]) > 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.abs(ax ? b[0] - a[0] : b[1] - a[1]) + 2 * H; for (let o = -H + 5.5; o < H; o += 11) if (i % 2 === 0 || Math.abs(o) < H) L.box(ax ? [m[0], 0.1 + i * 0.02, m[1] + o] : [m[0] + o, 0.1 + i * 0.02, m[1]], ax ? [l, 0.9, 10.7] : [10.7, 0.9, l], 0, 8); }
    // things on the shelves: x along the shelf, y up, z out towards the aisle
    const case_ = (at, w, h, d, k) => { const B = (x0, x1, y0, y1, z0, z1, m) => L.hexa([at(x0, y0, z0), at(x1, y0, z0), at(x1, y0, z1), at(x0, y0, z1), at(x0, y1, z0), at(x1, y1, z0), at(x1, y1, z1), at(x0, y1, z1)], m); T(k, () => B(-w / 2, w / 2, 0, h, -d / 2, d / 2, 20)); T(k === 11 ? 12 : 11, () => { for (const x of [-w * 0.3, w * 0.3]) B(x - 0.7, x + 0.7, -0.05, h + 0.35, -d / 2 - 0.3, d / 2 + 0.35, 20); B(-w / 2 - 0.2, w / 2 + 0.2, h * 0.62, h * 0.62 + 0.5, -d / 2 - 0.2, d / 2 + 0.2, 20); }); T(18, () => { for (const x of [-w * 0.18, w * 0.18]) B(x - 0.7, x + 0.7, h * 0.52, h * 0.72, d / 2, d / 2 + 0.6, 20); }); };
    const thing = (at, w, h) => { const q = R(); if (q < 0.42) { const a = Math.min(w, 13 + R() * 10), b = Math.min(h - 3, 8 + R() * 8); case_(at, a, b, 11, pick(C)); if (b < 12 && R() < 0.7) case_((x, y, z) => at(x, y + b + 0.4, z), a * 0.75, Math.min(h - b - 3, 7), 9, pick(C)); }
      else if (q < 0.62) { let x = -w / 2 + 1; while (x < w / 2 - 3) { const t = 1.8 + R() * 2.4, b = 11 + R() * 8, k = pick(C); T(k, () => L.hexa([at(x, 0, -5), at(x + t, 0, -5), at(x + t, 0, 4 + R()), at(x, 0, 4), at(x, b, -5), at(x + t, b, -5), at(x + t, b, 4), at(x, b, 4)], 20)); x += t + 0.15; } }
      else if (q < 0.78) { const r = Math.min(w / 2 - 1, 6.5), k = pick(C); T(k, () => L.cyl(at(0, 0, 0), at(0, 7, 0), r, r, 20, 14)); T(14, () => L.cyl(at(0, 7, 0), at(0, 9, 0), r + 0.5, r + 0.5, 20, 14)); if (R() < 0.6) T(pick([10, 11, 7]), () => { L.cyl(at(0, 9, 0), at(0, 9.8, 0), 7.4, 7.4, 20, 14); L.cyl(at(0, 9.8, 0), at(0, 15, 0), 4.3, 4.8, 20, 12); }); }
      else if (q < 0.9) { const r = 5.5 + R() * 1.5; T(pick([1, 5, 6, 18]), () => L.ball(at(0, r + 1.5, 0), r, 20, r, R() * 9, 12, 8)); T(11, () => L.cyl(at(0, 0, 0), at(0, 2, 0), 3.4, 2.4, 20, 8)); }
      else T(pick([5, 6, 8, 19]), () => tube(L, [[...at(0, 0, 0), 3], [...at(0, 4, 0), 5.5], [...at(0, 9, 0), 5], [...at(0, 13, 0), 2], [...at(0, 16, 0), 3]], 20, 12)); };
    // the shelves
    for (const line of sides(axis, H)) { const c = line.length; for (let i = 0; i < c - 1; i++) { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], mid = [(axis[i][0] + axis[i + 1][0]) / 2, (axis[i][1] + axis[i + 1][1]) / 2], s = Math.sign((mid[0] - a[0]) * -t[1] + (mid[1] - a[1]) * t[0]), n = [-t[1] * s, t[0] * s], P = (x, y, z) => [a[0] + t[0] * x + n[0] * z, y, a[1] + t[1] * x + n[1] * z];
      const B = (x0, x1, y0, y1, z0, z1, m) => L.hexa([P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], m), N = Math.max(1, Math.round(l / 27)), w = l / N;
      T(11, () => B(-15, l + 15, 0, 88, -15.6, -14.6, 20)); for (const y of [2.5, 29, 56, 83]) B(-2, l + 2, y - 1.6, y, -15, 0.6, 8); for (let k = 0; k <= N; k++) B(k * w - 0.9, k * w + 0.9, 0, 88, -14.8, 0.2, 8);
      for (let k = 0; k < N; k++) for (const y of [2.5, 29, 56]) if (R() < 0.94) { const x = (k + 0.5) * w, W = w - 5; if (R() < 0.5) thing((u, v, z) => P(x + u, y + v, z - 7.5), W, 24); else for (const o of [-W / 4, W / 4]) thing((u, v, z) => P(x + o + u, y + v, z - 7.5), W / 2 - 0.6, 24); } } }
    for (const [x, z, a] of [[0, 70, 0], [-20, -660, 1]]) L.box([x, 44, z], a ? [1, 88, 2 * H] : [2 * H, 88, 1], 0, 8);
    for (let z = 50; z > -700; z -= 52) L.box([75, 92, z], [360, 5, 5], 0, 8);
    // 1: the suitcase and its handle
    const S = (x, y, z) => [x, y, -82 - z]; T(1, () => { L.box([0, 11.5, -82], [66, 23, 24], 0, 20); }); T(12, () => { for (const x of [-22, 22]) L.box([x, 11.7, -82], [3, 23.6, 24.8], 0, 20); L.box([0, 14, -82], [66.4, 0.8, 24.5], 0, 20); }); T(18, () => { for (const x of [-17, 17]) { L.box([x, 23.6, -82], [6, 1.6, 8], 0, 20); L.box([x, 14, -69.6], [5, 6, 1], 0, 20); } });
    T(11, () => tube(L, [[-17, 22, 1.5], [-17, 34, 1.8], [-13, 41, 2], [0, 43, 2.3], [13, 41, 2], [17, 34, 1.8], [17, 22, 1.5]].map(([x, y, r]) => [x, y, -82, r]), 20, 9)); for (const s of [-1, 1]) { case_((x, y, z) => [s * 26 + x * 0.8, 23.4 + y, -82 + z], 15, 25, 14, s < 0 ? 6 : 4); }
    // 2: umbrellas on hooks, left and right in turn
    [[-6, -150, 7], [6, -188, 1], [-6, -226, 5]].forEach(([x, z, k]) => { L.cyl([x, 60, z], [x, 92, z], 0.35, 0.35, 3, 6); T(k, () => { for (let q = 0; q < 8; q++) { const a = q / 8 * 2 * PI, b = (q + 1) / 8 * 2 * PI, c = (a + b) / 2, p = (r, y, t) => [x + Math.cos(t) * r, y, z + Math.sin(t) * r]; for (const [y0, y1, r0, r1] of [[9, 20, 0.6, 4.6], [20, 48, 4.6, 5.4], [48, 52, 5.4, 2.2]]) { L.face([p(r0, y0, a), p(r0 * 0.7, y0, c), p(r1 * 0.7, y1, c), p(r1, y1, a)], 20); L.face([p(r0 * 0.7, y0, c), p(r0, y0, b), p(r1, y1, b), p(r1 * 0.7, y1, c)], 20, 0.75); } } }); T(18, () => L.cyl([x, 5, z], [x, 10, z], 0.3, 0.6, 20, 6)); T(11, () => tube(L, [[x, 51, z, 0.9], [x, 58, z, 1], [x + s2(x) * 2, 61, z, 1.1], [x + s2(x) * 5, 61, z, 1.1], [x + s2(x) * 6, 57, z, 1]], 20, 8)); });
    // 3: the open case: over its edge, under its lid
    T(4, () => { L.box([0, 3, -278], [66, 6, 40], 0, 20); L.hexa([[-33, 27, -300], [33, 27, -300], [33, 42, -258], [-33, 42, -258], [-33, 33, -300], [33, 33, -300], [33, 50, -258], [-33, 50, -258]], 20); for (const s of [-1, 1]) L.box([s * 31, 17, -297], [4, 24, 6], 0, 20); }); T(18, () => { for (const s of [-1, 1]) { L.beam([s * 20, 6, -262], [s * 20, 40, -262], 1, 1, 20); L.box([s * 12, 6.5, -258], [6, 1.4, 2], 0, 20); } }); T(14, () => L.hexa([[-31, 26.6, -299.5], [31, 26.6, -299.5], [31, 41, -259], [-31, 41, -259], [-31, 27.2, -299.5], [31, 27.2, -299.5], [31, 41.6, -259], [-31, 41.6, -259]], 20)); T(8, () => { for (const x of [-24, -10, 12, 25]) L.box([x, 7, -285 + x * 0.3], [11, 2.4, 14], x, 20); });
    // 4: the boot, in at the top and out where the toes were
    { const F = along(L.path, 5).filter(f => f.s > near(L, [82, 22, -350]) && f.s < near(L, [166, 22, -408])), n = F.length - 1, r = i => 13.6 + 2.4 * (1 - smooth(0, 5, i)) - 1.6 * smooth(n - 3, n, i); T(11, () => { for (let i = 0; i < n; i++) for (let k = 0; k < 18; k++) { const a = k / 18 * 2 * PI, b = (k + 1) / 18 * 2 * PI, P = (i, a) => F[i].at(Math.cos(a) * r(i), Math.sin(a) * r(i)); if (i >= n - 1 && k % 3 === 0) continue; L.face([P(i, a), P(i, b), P(i + 1, b), P(i + 1, a)], 20, i % 4 ? 0.95 : 0.8); } });
      T(12, () => tube(L, Array.from({ length: 19 }, (_, k) => { const a = k / 18 * 2 * PI; return [...F[0].at(Math.cos(a) * 16, Math.sin(a) * 16), 1.6]; }), 20, 7)); const h = Math.floor(n * 0.42); T(10, () => { for (let i = h; i < n; i++) { const a = F[i], b = F[i + 1], k = i < h + 4 ? 6.5 : 3.5; L.hexa([a.at(-14 - k, -11), a.at(-12.6, -11), b.at(-12.6, -11), b.at(-14 - k, -11), a.at(-14 - k, 11), a.at(-12.6, 11), b.at(-12.6, 11), b.at(-14 - k, 11)], 20); } }); T(3, () => { for (let i = 2; i < n - 3; i += 2) for (const s of [-1, 1]) L.beam(F[i].at(13.2, s * 5.5), F[i + 2].at(13.2, -s * 5.5), 1, 1, 20); });
      for (const [i, w] of [[0, 1]]) { const f = F[i]; T(12, () => { L.box(f.lvl(w * 0, 3), [18, 6, 40], 0, 20); }); } }
    // 5: the birdcage, both doors open
    { const [cx, cz, r] = [170, -478, 29], n = 44, bar = (a, r0, y0, r1, y1, w = 0.45) => L.beam([cx + Math.sin(a) * r0, y0, cz + Math.cos(a) * r0], [cx + Math.sin(a) * r1, y1, cz + Math.cos(a) * r1], w, w, 20); T(18, () => { L.cyl([cx, 0, cz], [cx, 3, cz], r + 1.5, r + 1.5, 20, 28); for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * 2 * PI, door = Math.abs(Math.sin(a)) * r < 11; bar(a, r, door ? 34 : 3, r, 46); let p = [r, 46]; for (let j = 1; j <= 4; j++) { const t = j / 4 * PI / 2, q = [Math.cos(t) * r, 46 + Math.sin(t) * 24]; bar(a, p[0], p[1], q[0], q[1]); p = q; } }
      for (const y of [3.4, 34, 46]) for (let k = 0; k < 36; k++) { const a = k / 36 * 2 * PI, b = (k + 1) / 36 * 2 * PI; if (y > 4) L.beam([cx + Math.sin(a) * r, y, cz + Math.cos(a) * r], [cx + Math.sin(b) * r, y, cz + Math.cos(b) * r], 1.1, 1.1, 20); } for (const s of [-1, 1]) for (const o of [-1, 1]) L.box([cx + o * 11.6, 18, cz + s * 26.6], [1.6, 32, 1.6], 0, 20); L.cyl([cx, 70, cz], [cx, 76, cz], 2, 2, 20, 8); tube(L, Array.from({ length: 13 }, (_, k) => { const a = k / 12 * 2 * PI; return [cx + Math.sin(a) * 6, 82 + Math.cos(a) * 6, cz, 1]; }), 20, 6); });
      L.cyl([cx - 11, 40, cz], [cx + 11, 40, cz], 1, 1, 8, 8); for (const s of [-1, 1]) L.cyl([cx + s * 11, 40, cz], [cx + s * 9, 62, cz], 0.3, 0.3, 3, 5); }
    // 6: the lifebuoy, in a wall of nets and boxes
    { const c = [170, 28, -552], r = 14; for (let k = 0; k < 24; k++) { const a = k / 24 * 2 * PI, b = (k + 1) / 24 * 2 * PI, q = (t, w) => [c[0] + Math.cos(t) * (r + Math.cos(w) * 4.2), c[1] + Math.sin(t) * (r + Math.cos(w) * 4.2), c[2] + Math.sin(w) * 4.2]; T(k % 6 < 2 ? 1 : 8, () => { for (let j = 0; j < 9; j++) { const u = j / 9 * 2 * PI, v = (j + 1) / 9 * 2 * PI; L.face([q(a, u), q(b, u), q(b, v), q(a, v)], 20); } }); } L.cyl([170, 46, -552], [170, 92, -552], 0.8, 0.8, 8, 6);
      case_((x, y, z) => [147 + x, y, -552 + z], 17, 27, 18, 15); case_((x, y, z) => [193 + x, y, -552 + z], 17, 30, 18, 6); case_((x, y, z) => [146 + x, 27.4 + y, -552 + z], 13, 20, 14, 3); case_((x, y, z) => [194.5 + x, 30.4 + y, -552 + z], 12.5, 17, 14, 22); case_((x, y, z) => [170 + x, y, -552 + z], 27, 9.5, 16, 11); }
    // 7: through the long-case clock, past its pendulum
    { const z = -604, o = 13.5; T(22, () => { for (const s of [-1, 1]) L.box([170 + s * (o + 9.7), 44, z], [19.4, 88, 17], 0, 20); L.box([170, 3.4, z], [2 * o, 6.8, 17], 0, 20); L.box([170, 74, z], [2 * o, 28, 13], 0, 20); }); T(18, () => rim(L, (x, y, e) => [170 + x, y, z + e], [-o + 0.5, o - 0.5, 7.3, 59.5], 18.4, 1, 20)); T(14, () => { L.cyl([170, 74, z + 6], [170, 74, z + 7.6], 12, 12, 20, 24); }); T(10, () => { L.beam([170, 74, z + 8], [170, 83, z + 8], 1, 0.6, 20); L.beam([170, 74, z + 8], [176, 71, z + 8], 1, 0.6, 20); }); }
    // the last aisle: under the strap of a bag, then the hat box
    T(17, () => { L.box([92, 5.5, -660], [22, 11, 64], 0, 20); tube(L, [[-19, 8, 2], [-19, 26, 2], [-14, 37, 2], [0, 41, 2.2], [14, 37, 2], [19, 26, 2], [19, 8, 2]].map(([z, y, r]) => [92, y, -660 + z, r]), 20, 8); }); for (const s of [-1, 1]) case_((x, y, z) => [92 + z, 11 + y, -660 + s * 27 + x], 11, 30, 14, s < 0 ? 2 : 5);
    T(13, () => L.cyl([12, 0, -660], [12, 14, -660], 21, 21, 20, 28)); T(8, () => L.cyl([12, 14, -660], [12, 17.4, -660], 22, 22, 20, 28)); T(1, () => { L.box([12, 8, -660], [43, 13, 3], 0, 20); L.box([12, 8, -660], [3, 13, 43], 0, 20); });
    // under the start: a pile of books and a flat case in front
    case_((x, y, z) => [z, y, -16 + x], 62, 7, 30, 5);
    [6, 15, 4, 1].forEach((k, i) => T(k, () => L.box([i - 1, 0.7 + i * 1.5, 30], [30 - i * 2, 1.4, 26 - i], i * 0.1, 20)));
  };
});
const s2 = x => x < 0 ? -1 : 1;

// 25 ── a town on the water: flying low through the canals, under the bridges and under the houses, with the lift bridges going up and down
def('low-bridge', {
  name: 'Low Bridge', theme: 'canal', ceil: 13, range: 34, pad: 75, y0: -16, y1: 70, cell: 5, clearR: 6, onRoof: true, skirt: false,
  path: [[0, 9, 30, 4], [0, 14, -20, 7], [0, 10, -70, 7], [0, 9, -130, 7], [0, 9, -205, 7], [3, 9, -236, 7], [18, 9, -257, 7], [48, 9, -265, 7], [90, 9, -265, 7], [160, 9, -265, 7], [200, 9, -266, 7], [225, 9, -281, 7], [235, 9, -308, 7], [235, 9, -334, 7], [228, 9, -365, 6], [242, 9, -405, 6], [228, 9, -445, 6], [233, 9, -480, 7], [221, 9, -505, 7], [192, 9, -519, 7], [170, 9, -520, 7], [120, 9, -520, 7], [55, 9, -520, 7], [-20, 8.5, -520, 4]]
}, L => {
  const axis = [[0, 66], [0, -235], [30, -265], [205, -265], [235, -295], [235, -490], [205, -520], [-60, -520]], H = 18; L.terrain = (p, c) => p[1] - lerp(-5, 2, smooth(17, 25, c.d)); L.water(0, null, 6);
  const cps = [[0, -196], [122, -265], [235, -328], [186, -520]]; L.checkpoints = [0, ...cps.map(([x, z]) => near(L, [x, 9, z]))];
  // lift bridges [x, z, across x?, phase]
  const lift = [[0, -100, 1, 0], [172, -265, 0, 0.3], [140, -520, 0, 0], [84, -520, 0, 0.42]];
  for (const [x, z, ax, phase] of lift) { const S = (a, h, b) => ax ? [a, h, b] : [b, h, a]; for (const [y, h, a, b, mat, tone] of [[10, 1.6, 33, 8, 7, 0], [13.5, 5.6, 33, 7, 20, 4], [17.2, 1.8, 33, 7.8, 8, 0]]) L.movers.push({ type: 'slide', a: [x, y - 7.6, z], b: [x, y + 9.6, z], size: S(a, h, b), period: 7.6, phase, snap: 2, mat, tone }); }
  L.movers.push(...[[62, 0], [80, 0.5]].flatMap(([x, phase]) => [[1.4, 3.4, 7, 14, 20, 1], [3.6, 1, 7.6, 14.6, 20, 8], [10, 12, 6, 9, 20, 3]].map(([y, h, w, l, mat, tone]) => ({ type: 'slide', a: [x, y, -288], b: [x, y, -242], size: [w, h, l], period: 9, phase, snap: 1.5, mat, tone }))));
  L.after = () => {
    const R = rng(25), T = (k, f) => paint(L, k, f), pick = a => a[R() * a.length | 0], K = [15, 16, 3, 14, 5, 8, 19, 12, 22, 13, 17, 20, 21];
    // one house: x along the front, y up, z out over the water
    const house = (P, w, h, k, d = 15) => { const B = (x0, x1, y0, y1, z0, z1, m, ms) => L.hexa([P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], m, ms), Q = (x0, x1, y0, y1, z, m) => L.face([P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], m), kind = R() * 3 | 0, t = h + w * 0.55;
      T(k, () => { B(0, w, -4, h, -d, 0, 22); const g = kind === 0 ? [[0, h], [w, h], [w / 2, t]] : kind === 1 ? [[0, h], [w, h], [w, h + 2], [w * 0.82, h + 2], [w * 0.82, h + 4], [w * 0.64, h + 4], [w * 0.64, t], [w * 0.36, t], [w * 0.36, h + 4], [w * 0.18, h + 4], [w * 0.18, h + 2], [0, h + 2]] : [[0, h], [w, h], [w * 0.9, h + 2.4], [w * 0.7, h + 3.4], [w * 0.62, t - 1], [w / 2, t], [w * 0.38, t - 1], [w * 0.3, h + 3.4], [w * 0.1, h + 2.4]];
        const c = [w / 2, h + 1]; g.forEach((a, i) => { const b = g[(i + 1) % g.length]; if (i) { L.face([P(...a, 0), P(...b, 0), P(...c, 0)], 22); L.face([P(a[0], a[1] - 0.2, 0.35), P(b[0], b[1] - 0.2, 0.35), P(b[0], b[1] + 0.5, 0.35), P(a[0], a[1] + 0.5, 0.35)], 6); L.face([P(a[0], a[1] + 0.5, -0.7), P(b[0], b[1] + 0.5, -0.7), P(b[0], b[1] + 0.5, 0.35), P(a[0], a[1] + 0.5, 0.35)], 6); } }); });
      T(pick([19, 15, 10]), () => { for (const [x0, x1] of [[0, w / 2], [w, w / 2]]) L.face([P(x0, h, -0.4), P(x1, t - 0.6, -0.4), P(x1, t - 0.6, -d), P(x0, h, -d)], 21); });
      B(-0.05, w + 0.05, -4, 3, -1, 0.7, 1, { t: 6 }); const n = Math.max(2, Math.round(w / 3.6)), p = w / n; for (let y = 6; y < h - 4; y += 6.2) for (let i = 0; i < n; i++) { const x = (i + 0.5) * p, lit = R() < 0.16; T(8, () => Q(x - 1.15, x + 1.15, y - 0.3, y + 3.9, 0.12, 20)); T(lit ? 3 : 10, () => { for (const o of [-0.5, 0.5]) for (const [a, b] of y < 13 ? [[0.05, 1.65], [1.95, 3.55]] : [[0.05, 3.55]]) Q(x + o - 0.41, x + o + 0.41, y + a, y + b, 0.24, lit ? 24 : 20); }); if (R() < 0.3) { T(pick([4, 6, 1]), () => { for (const o of [-1.75, 1.75]) Q(x + o - 0.5, x + o + 0.5, y - 0.2, y + 3.8, 0.2, 20); }); } if (R() < 0.18) { B(x - 1.3, x + 1.3, y - 1.1, y - 0.3, 0, 0.9, 8); for (const o of [-0.8, 0, 0.8]) T(pick([1, 13, 3]), () => L.ball(P(x + o, y - 0.1, 0.5), 0.5, 20, 0.4, 1, 5, 3)); } }
      T(18, () => Q(w / 2 - 0.9, w / 2 + 0.9, h - 0.4, h + 2.2, 0.14, 24)); if (kind !== 1) { L.beam(P(w / 2, t - 1.2, 0), P(w / 2, t - 1.2, 2.4), 0.5, 0.5, 8); } };
    for (const line of sides(axis, H)) for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], mid = [(axis[i][0] + axis[i + 1][0]) / 2, (axis[i][1] + axis[i + 1][1]) / 2], s = Math.sign((mid[0] - a[0]) * -t[1] + (mid[1] - a[1]) * t[0]), n = [-t[1] * s, t[0] * s]; let x = 0; while (x < l - 0.1) { let w = 9 + R() * 5; if (l - x - w < 8) w = l - x > 15 ? (l - x) / 2 : l - x; const x0 = x, o = -R() * 0.5; house((u, y, z) => [a[0] + t[0] * (x0 + u) + n[0] * (z + o), y, a[1] + t[1] * (x0 + u) + n[1] * (z + o)], w, 26 + R() * 11, pick(K)); x += w; } }
    for (const [x, z, n] of [[0, 66, [0, -1]], [-60, -520, [1, 0]]]) for (let u = -H; u < H - 1; u += 12) house((v, y, q) => [x + (n[0] ? n[0] * q : u + v), y, z + (n[0] ? u + v : n[1] * q)], 12, 32, pick(K));
    // houses over the water: a wall with an arch, `o` = middle of the arch, w half its width, th thickness
    const over = (x, z, ax, o, w, top, th, k, both = 0) => { const P = (u, y, e) => ax ? [x + u, y, z + e] : [x + e, y, z + u], N = 12, arch = u => 7 + Math.sqrt(Math.max(0, 1 - ((u - o) / w) ** 2)) * (top - 7), B = (u0, u1, y0, y1, e0, e1, m, y2 = y0) => L.hexa([P(u0, y0, e0), P(u1, y2, e0), P(u1, y2, e1), P(u0, y0, e1), P(u0, y1, e0), P(u1, y1, e0), P(u1, y1, e1), P(u0, y1, e1)], m), e = th / 2, y1 = top + 2.4; T(9, () => { if (o - w > -H) B(-H, o - w, -4, y1, -e, e, 22); if (o + w < H) B(o + w, H, -4, y1, -e, e, 22); for (let i = 0; i < N; i++) { const a = o - w + i / N * 2 * w, b = a + 2 * w / N; B(a, b, arch(a), y1, -e, e, 22, arch(b)); for (const s of [-1, 1]) L.hexa([P(a, arch(a) - 0.1, s * e), P(b, arch(b) - 0.1, s * e), P(b, arch(b) - 0.1, s * (e + 0.5)), P(a, arch(a) - 0.1, s * (e + 0.5)), P(a, arch(a) + 1.2, s * e), P(b, arch(b) + 1.2, s * e), P(b, arch(b) + 1.2, s * (e + 0.5)), P(a, arch(a) + 1.2, s * (e + 0.5))], 6); } });
      for (const s of [-1, 1]) for (let q = 0; q < 3; q++) { const f = s > 0 ? 1 : -1; house((u, y, d) => P(f * (-H + q * 12 + u), y1 + y + 4, s * (e + d - 0.6)), 12, 16 + R() * 5, pick(K), th / 2); } for (const s of [-1, 1]) { L.box(P(0, y1 + 0.4, s * (e + 0.3)), ax ? [2 * H, 0.8, 1.6] : [1.6, 0.8, 2 * H], 0, 6); for (const q of [-1, 1]) L.box(P(o + q * (w + 2), top - 2, s * (e + 1)), [1, 1.6, 1], 0, 11); } };
    over(0, -158, 1, 0, 12, 18, 20, 0); over(108, -265, 0, 0, 11.5, 17.5, 26, 0); over(235, -365, 1, -7, 9.5, 18, 9, 0); over(235, -405, 1, 7, 9.5, 18, 9, 0); over(235, -445, 1, -7, 9.5, 18, 9, 0); over(30, -520, 0, 0, 11, 17.5, 22, 0);
    // towers of the lift bridges
    for (const [x, z, ax] of lift) { const P = (u, y, v) => ax ? [x + u, y, z + v] : [x + v, y, z + u], S = (a, h, b) => ax ? [a, h, b] : [b, h, a]; T(4, () => { for (const s of [-1, 1]) { for (const v of [-5, 5]) L.box(P(s * 17.2, 17, v), S(1.6, 44, 1.6), 0, 20); L.box(P(s * 17.2, 39, 0), S(2.4, 2, 13), 0, 20); } for (const v of [-5, 5]) L.box(P(0, 38.4, v), S(36, 1.6, 1.4), 0, 20); }); T(8, () => { for (const v of [-5, 5]) L.box(P(0, 40, v), S(37, 1.2, 1), 0, 20); }); for (const s of [-1, 1]) L.box(P(s * 15.6, 30, 0), S(1.4, 6, 5), 0, 3); }
    // floats under the places where you start again, boats, posts
    for (const [x, z] of cps) { const ax = z > -300 && x > 20 || z < -500; L.box([x, 1.2, z], ax ? [20, 1.6, 12] : [12, 1.6, 20], 0, 8); L.box([x, 1.5, z], ax ? [20.8, 0.5, 12.8] : [12.8, 0.5, 20.8], 0, 7); for (const s of [-1, 1]) for (const u of [-1, 1]) L.cyl([x + s * (ax ? 10 : 6), -4, z + u * (ax ? 6 : 10)], [x + s * (ax ? 10 : 6), 3.6, z + u * (ax ? 6 : 10)], 0.6, 0.6, 8, 6); }
    for (const f of along(L.path, 21)) { if (f.s < 60 || f.s > L.route.length_m - 60) continue; const s = R() < 0.5 ? -1 : 1, c = f.lvl(s * 13.4, 0); if (cps.some(q => Math.hypot(q[0] - c[0], q[1] - c[2]) < 18) || [...lift, [62, -265], [80, -265], [235, -365], [235, -405], [235, -445], [0, -158], [108, -265], [30, -520]].some(q => Math.hypot(q[0] - c[0], q[1] - c[2]) < 24)) continue; ship(L, { p: [c[0], -0.7, c[2]], yaw: f.yaw + (R() < 0.5 ? PI : 0), l: 15, w: 2.4, h: 2.6, tone: pick([1, 4, 6, 3, 10]), low: 8, nu: 6, ribs: false, deck: () => true }); }
    L.box([0, 1.6, -6], [13, 3, 46], 0, 8); L.box([0, 2.6, -6], [13.7, 0.6, 46.7], 0, 7); // landing stage at the start
    // the last basin
    T(1, () => { for (const [x, z] of [[-34, -508], [-34, -532]]) { L.cyl([x, -4, z], [x, 9, z], 1.2, 1.2, 20, 8); L.ball([x, 10, z], 1.7, 20, 1.7, 1, 8, 6); } }); L.box([-20, 2, -520], [26, 5, 26], 0, 8); L.box([-20, 4.4, -520], [27, 0.6, 27], 0, 7);
  };
});
