// Levels 11 to 20. Same rules as levels.mjs: forward is -Z, path = [x, y, z, clearance], valley = [x, floorY, z, half width].
import { noise3, ridge, smooth, lerp, sdBox, smin } from './kit.mjs';
import { def, rng, valley, slab, hill } from './levels.mjs';

const box = (L, a, b, dirt = 0.3, k = 1.5) => L.carve(p => sdBox(p, a.map((v, i) => (v + b[i]) / 2), a.map((v, i) => Math.abs(b[i] - v) / 2)), [a.map((v, i) => Math.min(v, b[i]) - 8), a.map((v, i) => Math.max(v, b[i]) + 8)], k, dirt);
// striped boards that lean towards where the way goes on. s: +1 points to the right of `yaw`
const boards = (L, x, y, z, yaw, s, n = 3) => {
  const c = Math.cos(yaw), k = Math.sin(yaw);
  for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 9, P = (u, v) => [x + (o + u) * c, y + v, z - (o + u) * k]; L.beam(P(-2.6 * s, 4.4), P(1.8 * s, 0), 1.4, 2.4, 7); L.beam(P(1.8 * s, 0), P(-2.6 * s, -4.4), 1.4, 2.4, 7); L.beam(P(0, -3), P(0, -14), 0.8, 0.8, 3); }
};
const palm = (L, x, z, h = 14, r = 7) => { const g = L.heightAt(x, z); L.cyl([x, g - 1, z], [x, g + h, z], 1.2, 0.8, 8, 6); L.ball([x, g + h + 1, z], r, 12, r * 0.6, x, 7, 4); };
// route distance of the place nearest to a point
const near = (L, q) => { let b = 0, d = 1e9; for (const r of L.route) { const e = q.reduce((s, v, i) => s + (v == null ? 0 : (r[i] - v) ** 2), 0); if (e < d) { d = e; b = r.s; } } return b; };

// 11 ── no road at all: a wood of giant trees, everybody finds an own line between the trunks
def('tall-timber', {
  name: 'Tall Timber', theme: 'forest', ceil: 32, range: 85, pad: 125, y0: -45, y1: 120,
  path: [[0, 13, 30, 4], [0, 22, -30, 9], [6, 21, -95, 9], [-18, 20, -165, 9], [-10, 19, -240, 9], [20, 18, -305, 9], [14, 18, -375, 9], [-20, 19, -440, 9], [-16, 21, -515, 9], [16, 22, -580, 9], [10, 20, -655, 9], [-12, 19, -720, 9], [0, 18, -780, 9], [0, 11, -850, 4]],
  valley: [[0, 9, 120, 78], [0, 8, -100, 80], [0, 3, -300, 84], [0, 5, -480, 84], [0, 8, -600, 82], [0, 7, -960, 74]], checkpoints: [0, 250, 480, 700]
}, L => {
  const T = valley({ wall: 40, run: 50, rough: 2, hills: 22, seed: 91, bump: 1 }); L.terrain = (p, c) => T(p, c) - noise3(p[0] * 0.03, 2.2, p[2] * 0.03) * 1.2; L.water(4, [-120, -380, 120, -230]);
  L.after = () => {
    const R = rng(77), got = [], far = (x, z) => Math.min(...L.route.map(q => Math.hypot(q[0] - x, q[2] - z)));
    const tree = (x, z, r) => {
      for (const q of L.route) { const d = Math.hypot(x - q[0], z - q[2]), m = r + 8; if (d < m) { x = q[0] + (x - q[0]) * m / d; z = q[2] + (z - q[2]) * m / d; } }
      got.push([x, z]); const g = L.heightAt(x, z) - 4, lean = [(R() - 0.5) * 6, (R() - 0.5) * 6], top = [x + lean[0], 66, z + lean[1]], b = [x + lean[0] * 0.2, g + 13, z + lean[1] * 0.2];
      L.cyl([x, g, z], b, r * 1.5, r, 8, 8, false); L.cyl(b, top, r, r * 0.6, 8, 8, false);
      L.ball([top[0], 66 + R() * 7, top[2]], 11 + R() * 4, 12, 7, x + z, 8, 4); if (R() < 0.6) { const a = R() * 6.28; L.ball([x + Math.cos(a) * 9, 55 + R() * 4, z + Math.sin(a) * 9], 7, 12, 4, z, 7, 4); }
    };
    // on the straight line between two bends there is always a tree
    for (const [x, z, r] of [[-4, -130, 4.4], [6, -205, 4.2], [-22, -272, 4], [0, -338, 4.6], [-3, -408, 4.4], [4, -478, 4.6], [-6, -548, 4.4], [-4, -618, 4.6], [8, -688, 4.2], [-22, -778, 4]]) tree(x, z, r);
    for (let k = 0; k < 4200 && got.length < 165; k++) { const x = (R() - 0.5) * 215, z = 90 - R() * 1010; if (far(x, z) < 13 || got.some(t => Math.hypot(t[0] - x, t[1] - z) < 21) || Math.hypot(x, z + 850) < 38 || Math.hypot(x, z - 30) < 24) continue; tree(x, z, 2.8 + R() * 1.7); }
    for (const [a, b, r] of [[[-60, 30, -212], [58, 26, -196], 3.2], [[-50, 9, -330], [64, 7, -346], 3.6], [[-64, 31, -470], [40, 34, -488], 3.2], [[-30, 10, -598], [66, 8, -612], 3.4], [[-54, 33, -676], [60, 30, -664], 3]]) L.cyl(a, b, r, r * 0.8, 8, 9); // fallen ones
  };
});

// 12 ── one long bend: down the spiral road of an open pit, burning towards the middle all the way
const PIT = (() => {
  const c = [-165, -60], N = 20, T = 3.3 * Math.PI, P = (a, r, y, q) => [c[0] + Math.cos(a) * r, y, c[1] - Math.sin(a) * r, q], up = [], low = [];
  for (let i = 0; i <= N; i++) { const t = i / N; up.push(P(t * T, 165 - 97 * t, 116 - 84 * t, 9)); low.push(P(t * T, 165 - 97 * t, 102 - 84 * t, 20)); }
  for (const [a, r, y] of [[0.5, 50, 28], [1.1, 32, 24], [2, 14, 18]]) { up.push(P(T + a, r, y, 9)); low.push(P(T + a, r, 9, 20)); } return { c, up, low };
})();
def('open-cast', {
  name: 'Open Cast', theme: 'ochre', ceil: 26, range: 40, pad: 110, y0: -20, y1: 200, cell: 4.5,
  path: [[0, 107, 40, 4], [0, 116, -10, 9], ...PIT.up, [PIT.c[0], 12, PIT.c[1], 4]], valley: [[0, 102, 120, 24], [0, 102, -10, 21], ...PIT.low, [PIT.c[0], 8, PIT.c[1], 22]], checkpoints: [0, 300, 600, 900]
}, L => {
  const end = L.line.length_m;
  L.terrain = (p, c) => {
    const n = noise3(p[0] * 0.03, p[1] * 0.02, p[2] * 0.03) * 2.5, d = c.d + n, tail = smooth(end - 150, end - 90, c.s), first = 1 - smooth(560, 720, c.s); let h;
    if (c.side > 0) h = c.y + (smooth(20, 24, d) + smooth(27, 31, d)) * 25 + first * smooth(45, 120, d) * 22; // benches cut into the outer side
    else h = c.y + (1 - tail) * 10 * smooth(18, 21.5, d) * (1 - smooth(25, 29, d) * (c.s < 100 ? 0 : 1)) + (c.s < 100 ? smooth(24, 34, d) * 22 : 0);
    return (p[1] - h) * 0.55 + noise3(p[0] * 0.12, p[1] * 0.14, p[2] * 0.12) * 1.1 * smooth(16, 24, d);
  };
  L.after = () => {
    const at = s => { const R = L.route; let i = 1; while (R[i].s < s) i++; const a = R[i - 1], b = R[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]); return { x: b[0], y: b[1], z: b[2], d: [(b[0] - a[0]) / l, (b[2] - a[2]) / l], yaw: Math.atan2(a[0] - b[0], a[2] - b[2]) }; };
    const side = (q, o, y = 0) => [q.x - q.d[1] * o, q.y - 14 + y, q.z + q.d[0] * o]; // o > 0: right, the outer side
    // excavators in the way, on the outer and the inner side
    for (const [s, o, w] of [[215, 14, 17], [330, -13, 15], [520, 14, 18], [700, -12, 15], [800, 15, 15]]) {
      const q = at(s), c = side(q, o), e = side(at(s + 26), o * 1.25, 26);
      L.box([c[0], c[1] + 1.8, c[2]], [w, 3.6, 13], q.yaw, 3); L.box([c[0], c[1] + 8.5, c[2]], [w * 0.8, 10, 10], q.yaw, 7); L.box([c[0], c[1] + 16, c[2]], [w * 0.4, 6, 6], q.yaw, 10);
      L.beam([c[0], c[1] + 14, c[2]], e, 2.4, 2.4, 10); L.beam(e, side(at(s + 32), o * 1.2, 8), 1.6, 1.6, 3);
    }
    for (const [s, y] of [[270, 25], [445, 24], [640, 24]]) { // conveyor bridges
      const q = at(s), a = side(q, 30, y + 5), b = side(q, -60, y - 1); L.beam(a, b, 5, 2.4, 3); L.beam([a[0], a[1] + 2.4, a[2]], [b[0], b[1] + 2.4, b[2]], 0.6, 2, 7);
      for (const o of [24, -23]) { const f = side(q, o, -3); L.box([f[0], f[1] + y / 2, f[2]], [3, y + 5, 3], q.yaw, 1); }
    }
    for (const s of [150, 590, 860]) { const q = at(s); L.gate([q.x, q.y, q.z], q.yaw, { w: 58, h: 46, d: 5, hole: 12.5, down: 17 }); }
    for (let s = 120; s < 960; s += 40) { const q = at(s), c = side(q, 18.5); L.box([c[0], c[1] + 5, c[2]], [0.8, 12, 0.8], q.yaw, 3); L.box([c[0], c[1] + 11.4, c[2]], [2, 1.2, 1.2], q.yaw, 11); }
  };
});

// 13 ── windmills: go through the turning sails, by flying a little slower or faster
def('windrow', {
  name: 'Windrow', theme: 'coast', ceil: 24, range: 48, pad: 150, y0: -50, y1: 110,
  path: [[0, 13, 30, 4], [0, 21, -30, 9], [0, 20, -100, 9], [6, 20, -170, 9], [18, 20, -260, 9], [30, 20, -350, 9], [30, 20, -440, 9], [18, 20, -530, 9], [2, 20, -610, 9], [-6, 20, -690, 9], [-6, 18, -760, 9], [-6, 11.5, -830, 4]],
  valley: [[0, 9, 110, 60], [0, 8, -100, 60], [18, 8, -260, 60], [30, 7, -400, 60], [18, 7, -530, 60], [-6, 8, -690, 60], [-6, 8, -930, 60]], checkpoints: [0, 200, 452, 660]
}, L => {
  // level green on the right, a white cliff and the sea on the left
  L.terrain = (p, c) => {
    const e = c.d * c.side + noise3(p[0] * 0.02, 2, p[2] * 0.02) * 14, sea = smooth(-68, -84, e), h = c.y + noise3(p[0] * 0.03, 4, p[2] * 0.03) * 1.6 + smooth(52, 130, e) * (26 + ridge(p[0] * 0.008, 3, p[2] * 0.008, 3) * 26);
    return (p[1] - lerp(h, -44, sea)) * 0.6 + noise3(p[0] * 0.1, p[1] * 0.05, p[2] * 0.1) * 3 * smooth(-60, -76, e);
  };
  L.water(-22, [-280, -980, -40, 180], 7);
  // turning mills: [middle x, z, yaw, speed]; the still ones beside them close the row
  const rows = [[18, -145, -0.09, 0.4], [7, -285, -0.13, -0.46], [45, -400, 0, 0.52], [0, -545, 0.18, -0.58], [8, -668, 0, 0.55], [-20, -704, 0, -0.55]];
  for (const [x, z, yaw, w] of rows) for (const k of [-1, 0, 1]) L.movers.push({ type: 'spin', c: [x + k * 40 * Math.cos(yaw), 29, z - k * 40 * Math.sin(yaw) - Math.abs(k) * 2], arms: 4, speed: w * (k ? -1 : 1), phase: 0.13 * k + z * 0.01, r0: 3, size: [20, 4.6, 1], yaw, mat: k ? 6 : 7 });
  L.after = () => {
    const mill = (x, z, hub, r, yaw, still) => {
      const g = L.heightAt(x, z) - 3, d = [Math.sin(yaw), Math.cos(yaw)], X = x - d[0] * 5.5, Z = z - d[1] * 5.5;
      L.cyl([X, g, Z], [X, hub + 3, Z], 3.6, 2.2, 6, 10); L.cyl([X, hub + 3, Z], [X, hub + 7, Z], 3.2, 0.3, 7, 10); L.beam([X, hub, Z], [x, hub, z], 2, 2, 3);
      if (still != null) for (let i = 0; i < 4; i++) { const a = still + i * Math.PI / 2, u = [Math.cos(a) * d[1], Math.sin(a), -Math.cos(a) * d[0]]; L.beam([x + u[0] * 4, hub + u[1] * 4, z + u[2] * 4], [x + u[0] * r, hub + u[1] * r, z + u[2] * r], 0.8, 5, 6); }
    };
    for (const [x, z, yaw] of rows) {
      const c = Math.cos(yaw), s = Math.sin(yaw); for (const k of [-1, 0, 1]) mill(x + k * 40 * c, z - k * 40 * s, 29, 23, yaw); for (const k of [-2, 2]) mill(x + k * 40 * c, z - k * 40 * s, 29, 23, yaw, 0.785);
      for (const k of [-1, 1]) L.pillar(x + k * 60 * c, z - k * 60 * s, 3, 0, 56, yaw, 1); L.beam([x - 74 * c, 56, z + 74 * s], [x + 74 * c, 56, z - 74 * s], 3, 5, 1);
    }
    // a lighthouse, a wall of field stones, sheds
    L.cyl([-62, -2, -205], [-62, 36, -205], 6, 4, 6, 12); L.cyl([-62, 12, -205], [-62, 20, -205], 5.6, 5.1, 7, 12); L.cyl([-62, 36, -205], [-62, 41, -205], 3, 3, 11, 10); L.cyl([-62, 41, -205], [-62, 45, -205], 5, 0.4, 7, 12);
    const FIELDS = [[34, -86, 28, 11], [-32, -330, 24, 11], [34, -470, 28, 12], [-33, -600, 24, 10], [32, -215, 24, 10]];
    const R = rng(4); for (let i = 0; i < 26; i++) {
      const q = L.route[Math.round((i + 0.5) / 26 * (L.route.length - 1))], s = R() < 0.5 ? -1 : 1, x = q[0] + s * (24 + R() * 22), z = q[2] + 10; if (rows.some(r => Math.abs(r[1] - z) < 16) || FIELDS.some(f => f[0] * s > 0 && z < f[1] + 12 && z > f[1] - f[3] * 3.8 - 12)) continue; const g = L.heightAt(x, z);
      if (R() < 0.45) { L.box([x, g + 2.6, z], [9, 6, 7], 0.3, 8); L.box([x, g + 6.2, z], [10.4, 1.6, 8.4], 0.3, 7); } else L.box([x, g + 0.6, z], [1.6, 2.4, 14], R() * 0.4 - 0.2, 6);
    }
    // the farm below: fences along the way, round bales, strips of corn across it, a house and a barn. All of it low
    const free = (z, m = 9) => rows.every(r => Math.abs(r[1] - z) > m), at = (z, o) => { const c = L.route.reduce((a, q) => Math.abs(q[2] - z) < Math.abs(a[2] - z) ? q : a); return [c[0] + o, z]; };
    for (const [o, z0, z1] of [[-17, -40, -128], [16, -60, -268], [-18, -162, -384], [-17, -416, -530], [17, -420, -650], [-19, -562, -650]]) { let q = null; for (let z = z0; z >= z1; z -= 7) { const [x] = at(z, o), g = L.heightAt(x, z), n = [x, g, z]; L.box([x, g + 1, z], [0.6, 3.6, 0.6], 0, 8); if (q) for (const h of [1.1, 2.3]) L.beam([q[0], q[1] + h, q[2]], [n[0], n[1] + h, n[2]], 0.3, 0.45, 6); q = n; } }
    for (const [o, z] of [[-9, -58], [8, -74], [-11, -112], [9, -196], [-8, -214], [12, -232], [-10, -322], [7, -344], [-12, -362], [9, -446], [-7, -462], [11, -498], [-10, -586], [8, -604], [-9, -632], [28, -120], [30, -330], [27, -500], [-27, -470], [-26, -240], [26, -622]]) { const [x] = at(z, o), g = L.heightAt(x, z), a = o * 0.7, c = Math.cos(a) * 1.5, s = Math.sin(a) * 1.5; L.cyl([x - c, g + 1.5, z - s], [x + c, g + 1.5, z + s], 1.8, 1.8, 15, 10); }
    const ground = (x, z) => { let y = L.heightAt(x, z), h = 0.5; const c = L.col(x, z); for (let i = 0; i < 5; i++, h /= 2) if (L.field([x, y + h, z], c) < 0) y += h; return y; };
    for (const [o, z, w, n] of FIELDS) for (let i = 0; i < n; i++) { // rows of corn that follow the ground
      const Z = z - i * 3.8, [x] = at(Z, o); if (!free(Z, 5)) continue; let q = null;
      for (let k = 0; k <= 8; k++) { const X = x + (k / 8 - 0.5) * w, h = 1.5 + noise3(X * 0.5, i, Z) * 0.6, p = [[1.3, -0.4], [0.6, h], [-0.6, h], [-1.3, -0.4]].map(([d, u]) => [X, ground(X, Z + d) + u, Z + d]); if (q) for (let j = 0; j < 3; j++) L.face([q[j], p[j], p[j + 1], q[j + 1]], 15); q = p; }
    }
    const house = (o, z, w, d, h, wall, roof, yaw, home) => { const [x] = at(z, o), g = L.heightAt(x, z) - 1, c = Math.cos(yaw), s = Math.sin(yaw), P = (u, y, v) => [x + u * c + v * s, g + y, z - u * s + v * c]; L.box(P(0, h / 2, 0), [w, h, d], yaw, wall); L.hexa([P(-w / 2 - 1, h, -d / 2 - 1), P(w / 2 + 1, h, -d / 2 - 1), P(w / 2 + 1, h, d / 2 + 1), P(-w / 2 - 1, h, d / 2 + 1), P(-w / 2 - 0.4, h + 5, -0.2), P(w / 2 + 0.4, h + 5, -0.2), P(w / 2 + 0.4, h + 5, 0.2), P(-w / 2 - 0.4, h + 5, 0.2)], roof);
      if (home) { L.box(P(w * 0.3, h + 4, 1), [1.8, 5, 1.8], yaw, 1); for (const k of [-1, 1]) { L.box(P(0, 2.4, k * d / 2), [2, 4.4, 0.5], yaw, 8); for (const u of [-0.32, 0.32]) L.box(P(u * w, 4, k * d / 2), [2.4, 2.2, 0.5], yaw, 3); } } else for (const k of [-1, 1]) { L.box(P(0, 3, k * d / 2), [5, 6, 0.5], yaw, 6); L.beam(P(-2.4, 0.4, k * (d / 2 + 0.3)), P(2.4, 5.6, k * (d / 2 + 0.3)), 0.5, 0.5, 8); } };
    house(33, -178, 15, 10, 7, 6, 9, 0.5, true); house(38, -306, 20, 13, 8, 9, 3, -0.25); house(-34, -508, 14, 10, 7, 6, 9, 0.2, true); house(33, -585, 20, 13, 8, 9, 3, 0.15);
  };
});

// 14 ── falling slalom: down a shaft, from the gap in one shelf to the gap in the next, never faster than you can stop
const SHELF = [[0, 252], [2.7, 196], [5.0, 140], [1.6, 84], [4.4, 30]], HX = -4, HZ = -96, GAP = a => [HX + Math.cos(a) * 19, HZ + Math.sin(a) * 19];
def('sinkhole', {
  name: 'Sinkhole', theme: 'cenote', ceil: 34, range: 44, pad: 105, y0: -75, y1: 345, cell: 4.4,
  path: [[0, 307, 40, 4], [0, 317, -10, 9], [2, 316, -52, 9], [8, 298, -84, 9], ...SHELF.flatMap(([a, y], i) => { const g = GAP(a), n = SHELF[i + 1] && GAP(SHELF[i + 1][0]); return [[g[0], y + 6, g[1], 9], [g[0], y - 12, g[1], 9], ...(n ? [[(g[0] + n[0]) / 2, (y + SHELF[i + 1][1]) / 2, (g[1] + n[1]) / 2, 9]] : [])]; }), [HX - 3, -8, HZ + 4, 9], [HX, -39.5, HZ, 4]],
  valley: [[0, 302, 150, 44], [0, 302, -60, 60], [0, 302, -260, 44]], checkpoints: [0]
}, L => {
  L.terrain = valley({ wall: 30, run: 60, rough: 2, hills: 22, seed: 131 });
  L.carve(p => { const w = noise3(p[0] * 0.03, p[1] * 0.02, p[2] * 0.03) * 5 + noise3(p[0] * 0.09, p[1] * 0.12, p[2] * 0.09) * 2, r = Math.hypot(p[0] - HX, p[2] - HZ), R = 37 + smooth(276, 306, p[1]) * 13 + smooth(20, -30, p[1]) * 26; return Math.max(r - R + w, -52 - p[1]); }, [[HX - 84, -62, HZ - 84], [HX + 84, 345, HZ + 84]], 5, 0.25);
  for (const [a, y] of SHELF) { const c = Math.cos(a), s = Math.sin(a); L.solid(p => { const t = (p[0] - HX) * c + (p[2] - HZ) * s, w = noise3(p[0] * 0.08, y, p[2] * 0.08) * 2.2; return Math.max(t - 3 + w, Math.abs(p[1] - y + (t < -8 ? (t + 8) * 0.12 : 0)) - 4.5) * 0.8; }, [[HX - 56, y - 14, HZ - 56], [HX + 56, y + 14, HZ + 56]], 4); }
  slab(L, HX, -42, HZ, 18); L.water(-44.5, [HX - 78, HZ - 78, HX + 78, HZ + 78], 4.4);
  L.checkpoints = [0, ...[0, 2].map(i => near(L, [GAP(SHELF[i][0])[0], SHELF[i][1] - 11, GAP(SHELF[i][0])[1]]))];
  L.after = () => {
    for (const [a, y] of SHELF) { // a lit rail along every edge
      const c = Math.cos(a), s = Math.sin(a), yaw = Math.atan2(c, s), e = [HX + c * 2, HZ + s * 2]; for (const k of [-24, -12, 0, 12, 24]) { const x = e[0] - s * k - c * 3.5, z = e[1] + c * k - s * 3.5; L.box([x, y + 6.5, z], [1, 6, 1], yaw, 3); L.box([x, y + 9.8, z], [1.8, 1.2, 1.8], yaw, 11); }
      L.box([e[0] - c * 1.5, y + 4.6, e[1] - s * 1.5], [52, 1.2, 3], yaw, 7);
    }
    const R = rng(8), wall = (a, y) => { const n = Math.cos(a), k = Math.sin(a); let r = 20; while (r < 80 && L.inside([HX + n * r, y, HZ + k * r]) > 0) r += 0.5; return r; };
    for (const y of [274, 224, 168, 112, 57]) for (let i = 0; i < 26; i++) { const a = (i + 0.5) / 26 * 6.28319, r = wall(a, y); if (r > 60) continue; L.box([HX + Math.cos(a) * (r + 0.6), y, HZ + Math.sin(a) * (r + 0.6)], [r * 0.25, 2.2, 4], Math.PI / 2 - a, 6); if (i % 3 === 0) L.box([HX + Math.cos(a) * (r - 1.6), y + 2.2, HZ + Math.sin(a) * (r - 1.6)], [2.2, 1.6, 1.2], Math.PI / 2 - a, 11); }
    for (let i = 0; i < 60; i++) { const a = R() * 6.28, y = 296 - R() * 300, r = wall(a, y) - 0.4, l = 9 + R() * 16, x = HX + Math.cos(a) * r, z = HZ + Math.sin(a) * r; L.ball([x, y, z], 2.2 + R() * 1.6, 12, 1.8, i, 7, 4); for (const o of [-1.6, 0, 1.6]) L.cyl([x - Math.sin(a) * o, y, z + Math.cos(a) * o], [x - Math.sin(a) * o, y - l * (1 - Math.abs(o) * 0.2), z + Math.cos(a) * o], 0.7, 0.25, 12, 5); }
    for (let i = 0; i < 26; i++) { const a = R() * 6.28, x = HX + Math.cos(a) * (56 + R() * 34), z = HZ + Math.sin(a) * (56 + R() * 34); if (Math.abs(x) < 24 && z > -50) continue; palm(L, x, z, 14, 9); }
  };
});

// 15 ── a wave: over a dune, under a hanging wall, over the next. Falling is half of the way
const DUNES = [[-112, 24], [-212, 27], [-312, 30], [-412, 33], [-512, 35], [-616, 43]], SILLS = [-162, -262, -362, -462, -564], WAVE = z => Math.sin(z * 0.012) * 14;
def('rollers', {
  name: 'Rollers', theme: 'dunes', ceil: 27, range: 60, pad: 120, y0: -40, y1: 130, cell: 4.2,
  path: [[0, 11, 30, 4], [0, 19, -30, 9], [0, 19, -58, 9], ...DUNES.flatMap(([z, h], i) => [[WAVE(z), h + 9, z, 8], ...(SILLS[i] ? [[WAVE(SILLS[i]), 10, SILLS[i], 7]] : [])]), [0, 40, -660, 9], [0, 24, -704, 9], [0, 13, -752, 9], [0, 7.5, -812, 4]],
  valley: [[0, 7, 120, 44], [0, 7, -40, 44], [0, 7, -62, 44], ...DUNES.flatMap(([z, h], i) => [[0, h, z, 46], ...(SILLS[i] ? [[0, 0, SILLS[i], 46]] : [])]), [0, 2, -680, 46], [0, 1, -735, 52], [0, 2, -930, 40]], checkpoints: [0]
}, L => {
  L.terrain = valley({ wall: 58, run: 26, rough: 2.6, hills: 14, seed: 83, bump: 0.8, terrace: 2 }); const T = L.terrain; const POOLS = [[-37, -737, 17, 27], [38, -748, 16, 23]], shore = (x, z) => Math.min(...POOLS.map(([a, b, u, v]) => (Math.hypot((x - a) / u, (z - b) / v) - 1) * 19)) + noise3(x * 0.07, 3, z * 0.07) * 5;
  L.terrain = (p, c) => T(p, c) - 3.6 * smooth(-7, 4, shore(p[0], p[2])) * smooth(-680, -704, p[2]); for (const [a, b, u, v] of POOLS) L.water(1.9, [a - u - 14, b - v - 12, a + u + 14, b + v + 12], 3.4);
  L.checkpoints = [0, ...[-170, -370].map(z => near(L, [null, null, z]))];
  L.after = () => {
    SILLS.forEach((z, i) => { // old water gates, hung between two towers each
      const x = WAVE(z), t = 21 - i * 0.4; L.box([0, t + 26, z], [150, 52, 2.6], 0, 1); L.box([0, t + 0.6, z], [150, 1.8, 3.4], 0, 7); L.box([0, t + 20, z], [150, 2.5, 3.8], 0, 6); L.box([0, t + 40, z], [150, 2.5, 3.8], 0, 6);
      for (const s of [-1, 1]) { L.box([x + s * 34, 30, z], [13, 84, 11], 0, 6); L.box([x + s * 34, 74, z], [16, 5, 14], 0, 1); }
    });
    for (const [z] of DUNES) for (const s of [-1, 1]) { const x = s * 38, g = L.heightAt(x, z); L.box([x, g + 4, z], [4, 12, 4], 0, 6); L.box([x, g + 10.5, z], [5.4, 1.4, 5.4], 0, 7); }
    for (const [x, z] of [[-34, -726], [30, -736], [-38, -774], [36, -790], [30, -838], [-28, -846]]) palm(L, x, z);
    const R = rng(21); for (let i = 0, n = 0; i < 900 && n < 34; i++) { const x = (R() < 0.5 ? -1 : 1) * (16 + R() * 42), z = -700 - R() * 82, d = shore(x, z); if (d < -1 || d > 3.5) continue; n++; const g = L.heightAt(x, z); if (n % 3) for (let k = 0; k < 4; k++) L.beam([x + k - 1.5, g - 0.5, z + (k % 2)], [x + (k - 1.5) * 1.5, g + 2.6 + R() * 2, z + (k % 2) * 1.6], 0.35, 0.35, 12); else L.ball([x, g + 0.2, z], 2 + R(), 6, 1.2, i, 6, 4); }
  };
});

// 16 ── hardly any height: under a sheet of ice, with a sheet of ice below. Short burns, or it is the roof
def('thin-ice', {
  name: 'Thin Ice', theme: 'ice', ceil: 15, range: 78, cell: 3.6, pad: 105, y0: -45, y1: 75, clearR: 5.6, simplify: 0.25,
  path: [[0, 9, 40, 4], [0, 15, -10, 7], [0, 9, -70, 5.6], [22, 7.5, -140, 5.6], [34, 7.5, -205, 5.6], [8, 7.5, -270, 5.6], [-28, 7.5, -330, 5.6], [-34, 7, -395, 5.6], [-10, 0, -455, 5.6], [22, -6, -515, 5.6], [34, -7, -580, 5.6], [6, -7, -640, 5.6], [-24, -7, -700, 5.6], [-14, -4, -765, 5.6], [0, 0, -825, 7], [0, -5.5, -900, 4]],
  valley: [[0, 5, 130, 58], [0, 2, -60, 60], [0, 0, -380, 64], [0, -14, -520, 64], [0, -14, -760, 62], [0, -9, -1010, 54]], checkpoints: [0, 262, 520, 760]
}, L => {
  const T = valley({ wall: 60, run: 26, rough: 2.4, hills: 16, seed: 101, bump: 0.5 });
  L.terrain = (p, c) => {
    const z = p[2], in_ = Math.min(smooth(-34, -44, z), smooth(-806, -796, z)), f = T(p, c); if (in_ < 0.02) return f;
    const lo = c.y + 14.6 + noise3(p[0] * 0.05, 7, z * 0.05) * 1.1, hi = c.y + 34 + noise3(p[0] * 0.02, 9, z * 0.02) * 5; return smin(f, Math.max(lo - p[1], p[1] - hi, (0.5 - in_) * 30) * 0.8, 3);
  };
  // holes in the roof let the light in
  const R = rng(12), H = []; for (let z = -75; z > -790; z -= 46) for (const x of [-46, -8, 32]) { const X = x + (R() - 0.5) * 24, Z = z + (R() - 0.5) * 20, r = 7 + R() * 5; H.push([X, Z, r]); L.carve(p => Math.hypot(p[0] - X, p[2] - Z) - r + noise3(p[0] * 0.15, p[1] * 0.1, p[2] * 0.15) * 1.5, [[X - r - 8, 3, Z - r - 8], [X + r + 8, 60, Z + r + 8]], 2.5, 0); }
  // pillars of ice from floor to roof
  const far = (x, z) => Math.min(...L.route.map(q => Math.hypot(q[0] - x, q[2] - z))), P = [[2, -165, 6], [8, -218, 6], [-2, -330, 6], [-8, -385, 7], [6, -440, 6], [-10, -510, 7], [8, -580, 7], [10, -690, 6], [-46, -640, 6]];
  for (let k = 0; k < 900 && P.length < 44; k++) { const x = (R() - 0.5) * 130, z = -65 - R() * 720; if (far(x, z) < 15 || P.some(t => Math.hypot(t[0] - x, t[1] - z) < 24) || H.some(h => Math.hypot(h[0] - x, h[1] - z) < h[2] + 4)) continue; P.push([x, z, 3.5 + R() * 3]); }
  for (const [x, z, r] of P) L.root([[x, -26, z, r * 1.6], [x, z > -450 ? 6 : -7, z, r * 0.8], [x, 26, z, r * 1.7]], r, 5, 0.6);
  L.water(-0.8, [-90, -386, 90, -80], 4.5); L.water(-15.2, [-90, -790, 90, -524], 4.5);
  for (const s of L.checkpoints.slice(1)) { const q = L.route.find(r => r.s >= s); slab(L, q[0], L.col(q[0], q[2]).y + 0.8, q[2], 13); }
  L.after = () => { // a research camp left behind: masts with lamps, crates
    for (const [x, z, s] of [[-16, -60, 1], [44, -172, -1], [-46, -352, 1], [56, -548, -1], [-42, -716, 1], [18, -806, -1]]) { const y = z > -450 ? 1.5 : -13; L.box([x, y + 2, z], [7, 4, 5], s * 0.4, 7); L.box([x + 7 * s, y + 1.4, z + 3], [4, 3, 4], 0.7, 10); L.box([x, y + 6.4, z], [0.5, 9, 0.5], 0, 3); L.box([x, y + 10.4, z], [1.6, 1, 1.6], 0, 11); }
    for (const s of [-1, 1]) { L.box([s * 26, 9, -38], [1.6, 20, 1.6], 0, 7); L.box([s * 26, -2, -800], [1.6, 20, 1.6], 0, 7); }
  };
});

// 17 ── back the way you came, one floor lower: fall off the end of each floor, turn round in the air. A closed house: one way through, doors shut behind you
def('storeys', {
  name: 'Storeys', theme: 'garden', ceil: 27, range: 48, pad: 150, y0: -40, y1: 190, onRoof: true, clearR: 6,
  path: [[0, 84, 62, 4], [0, 94, 10, 9], [0, 92, -50, 9], [-10, 91, -120, 9], [8, 91, -190, 9], [0, 88, -238, 9], [0, 75, -268, 9], [0, 59, -244, 9], [8, 57, -190, 9], [-10, 57, -120, 9], [0, 55, -52, 9], [0, 40, -24, 9], [0, 25, -48, 9], [-10, 22, -110, 9], [8, 22, -180, 9], [0, 23, -240, 9], [0, 25, -300, 9], [0, 46, -332, 9], [0, 90, -336, 9], [0, 124, -332, 9], [0, 137, -304, 9], [0, 133, -250, 9], [0, 124.5, -190, 4]],
  valley: [[0, 78, 170, 60], [0, 78, 54, 60], [0, 5, 36, 60], [0, 5, -120, 74], [0, 5, -300, 74], [0, 5, -480, 60]]
}, L => {
  L.terrain = valley({ wall: 70, run: 60, rough: 2.6, hills: 30, seed: 121, bump: 1.6 }); L.water(3.4, [-140, -430, 140, -372]);
  const Z0 = -50, Z1 = -236, ZD = -310, ZE = -358, ZT = -150, ZS = 102, TOP = 160, W = 34, AMBER = 16, BLUE = 17, PINK = 18, GREEN = 19;
  const S = [[92, -50], [88, -238], [58, -238], [55, -50], [25, -50], [26, -311], [131, -318]].map(([y, z]) => near(L, [0, y, z]));
  // c, size: the shutter. grow: the axis it rolls out along and from which end. past: well beyond it, there it shuts for good. from: shut before so many others are
  const wall = (y0, y1, z) => ({ c: [0, (y0 + y1) / 2, z], size: [W * 2, y1 - y0, 1.6], grow: [1, 1] });
  L.doors = [
    { ...wall(78.6, 112.4, Z0 - 1.8), past: [[[-40, 77, -235], [40, 114, -72]]] }, { ...wall(76, 112.4, Z1 - 1.8), past: [[[-40, 42, -309], [40, 62, -237]], [[-40, 42, -309], [40, 114, -257]]] },
    { ...wall(44.6, 76, Z1 - 1.8), past: [[[-40, 43, -216], [40, 78, -52]]] }, { ...wall(42, 76, Z0 + 1.8), past: [[[-40, 8, -49], [40, 28, 30]], [[-40, 8, -30], [40, 78, 30]]] },
    { ...wall(10.6, 42, Z0 + 1.8), past: [[[-40, 8, -308], [40, 43, -70]]] }, { ...wall(10.6, 42, ZD - 2.4), past: [[[-40, 8, -357], [40, 112, -331]], [[-40, 58, -357], [40, 112, -311]]] },
    { c: [0, 117.2, (ZD + ZE) / 2], size: [W * 2, 1.6, 46], grow: [2, -1], past: [[[-40, 118, -291], [40, 220, -60]]], from: 5 }
  ].map((d, i) => ({ s: Math.round(S[i]), ...d }));
  L.checkpoints = [0, 180, near(L, [null, 57, -204]), near(L, [null, 22, -86]), near(L, [0, 42, -331])].map(Math.round);
  L.after = () => {
    // painted light: arrow heads and stripes on a surface. d: where it points, r: its side, n: out of the surface
    const on = (c, d, r, n, a, b, h) => [0, 1, 2].map(k => c[k] + d[k] * a + r[k] * b + n[k] * h);
    const flat = (q, mat, c, d, r, n) => L.hexa([...q.map(([a, b]) => on(c, d, r, n, a, b, -0.1)), ...q.map(([a, b]) => on(c, d, r, n, a, b, 0.14))], mat);
    const head = (c, d, r, n, mat, w = 7, t = 3.4, l = w * 0.9) => { for (const s of [-1, 1]) flat([[0, 0], [-t, 0], [-l - t, s * w], [-l, s * w]], mat, c, d, r, n); };
    const X = [1, 0, 0], up = [0, 1, 0], down = [0, -1, 0], out = [0, 0, -1], back = [0, 0, 1];
    const line = (c, d, r, n, l, mat, w = 1.2) => flat([[0, -w], [0, w], [l, w], [l, -w]], mat, c, d, r, n);
    // a lit frame round the way on
    const frame = (y0, y1, z, mat) => { for (const s of [-1, 1]) L.box([s * (W - 1), (y0 + y1) / 2, z], [2, y1 - y0, 1], 0, mat); L.box([0, y1 - 1, z], [W * 2 - 4, 2, 1], 0, mat); };
    // each floor runs on under the drop that leads to it
    const floor = (y, a, b, th = 3) => { const n = Math.ceil((a - b) / 31), l = (a - b) / n; for (let i = 0; i < n; i++) L.box([0, y - th / 2, a - l * (i + 0.5)], [W * 2, th, l], 0, 1); };
    floor(79, 42, Z1); floor(45, Z0, ZD); floor(11, 29, ZE + 1); L.box([0, 114.5, (ZS + ZD) / 2], [W * 2 + 8, 5, ZS - ZD], 0, 1); L.box([0, 77.6, Z1], [W * 2, 3.4, 1.6], 0, 7); L.box([0, 43.6, Z0], [W * 2, 3.4, 1.6], 0, 7);
    // side walls: slits with bars along the floors, shut tight round the ends
    for (const s of [-1, 1]) for (let z = 30; z > ZE; z -= 14.5) {
      const end = z > Z0 + 6 || z < Z1 + 6, y1 = z - 14.5 > ZT ? 115 : TOP + 2, a = Math.max(z - 11, ZE - 2), m = (y1 - 8) / 2, h = y1 + 8; L.box([s * (W + 2), m, (z + a) / 2], [4, h, z - a], 0, 1); if (a < ZE) continue;
      if (end) L.box([s * (W + 2.4), m, z - 12.75], [2.6, h, 3.7], 0, 1); else for (const o of [-12.15, -13.35]) L.box([s * (W + 2), m, z + o], [0.8, h, 0.5], 0, 3);
    }
    L.box([0, 76, ZE], [76, 172, 5], 0, 1); L.box([0, 38, 31], [76, 80, 5], 0, 1); L.box([0, 79.5, ZD], [W * 2, 75, 3], 0, 1); // far end, near end, and the wall between the drop and the shaft
    // the hall it starts in: no sky ahead, daylight from the barred window at the back
    for (const s of [-1, 1]) L.box([s * (W + 2), 53.5, (30 + ZS) / 2], [4, 123, ZS - 30], 0, 1);
    for (const [y0, y1] of [[65, 88], [106, 115]]) L.box([0, (y0 + y1) / 2, ZS - 1.5], [W * 2, y1 - y0, 3], 0, 1); for (const s of [-1, 1]) L.box([s * 29, 97, ZS - 1.5], [10, 18, 3], 0, 1); for (let y = 89; y < 106; y += 1.2) L.box([0, y, ZS - 1.5], [48, 0.5, 0.8], 0, 3);
    // the roof over the shaft and the last stretch: solid over the shaft, sloping over from the end wall, further on two long barred skylights
    const ZL = -300, zc = (ZL + ZT) / 2, lz = ZT - ZL; L.box([0, 129.5 + (TOP - 142) / 2, ZT], [W * 2, 25 + TOP - 142, 4], 0, 1); L.box([0, TOP + 2, (ZE + ZL) / 2 - 1], [76, 4, ZL - ZE + 2], 0, 1); L.box([0, TOP + 2, zc + 1], [32, 4, lz + 2], 0, 1);
    for (const s of [-1, 1]) { L.box([s * 30, TOP + 2, zc + 1], [16, 4, lz + 2], 0, 1); for (let x = 16.9; x < 22; x += 1.3) L.box([s * x, TOP + 1, zc + 1], [0.5, 1, lz + 2], 0, 3); }
    L.hexa([[-W, 140, ZE], [W, 140, ZE], [W, 140, ZE + 2.5], [-W, 140, ZE + 2.5], [-W, TOP + 1, ZE], [W, TOP + 1, ZE], [W, TOP + 1, ZE + 23.5], [-W, TOP + 1, ZE + 23.5]], 1);
    // rows of columns and a few half walls
    for (const [y, m, zz] of [[79, AMBER, Z1], [45, BLUE, Z1], [11, PINK, ZD + 14]]) for (const x of [-23, 23]) for (let z = Z0 - 6; z > zz; z -= 29) { L.box([x, y + 15.5, z], [3, 31, 3], 0, 6); L.box([x, y + 28.5, z], [5, 2, 5], 0, 1); L.box([x, y + 24, z], [3.5, 2.4, 3.5], 0, m); }
    for (const [x, y, z, w] of [[21, 79, -122, 26], [-20, 79, -190, 28], [-19, 45, -188, 30], [21, 45, -122, 26], [22, 11, -112, 26], [-19, 11, -180, 30]]) { L.box([x, y + 15, z], [w, 31, 3], 0, 1); L.box([x - Math.sign(x) * w / 2, y + 15, z], [1.4, 31, 4.4], 0, 7); }
    // one colour a floor: arrows along the ground, a lit edge on both sides
    const run = (y, a, b, mat) => { const d = a > b ? out : back, k = Math.sign(b - a), l = Math.abs(b - a); for (const s of [-1, 1]) L.box([s * (W - 0.4), y + 1.2, (a + b) / 2], [0.8, 1, l], 0, mat); for (let o = 12; o < l; o += 24) head([0, y, a + k * o], d, X, up, mat); };
    run(79, 20, Z1, AMBER); run(45, Z1, Z0, BLUE); run(11, Z0, ZD, PINK);
    frame(79, 112, Z0 + 0.6, AMBER);
    // the ends: down the wall, along the ground, in at the lit door
    const turn = (z, top, y, zo, k, mat) => { const N = k > 0 ? back : out; for (let h = top - 13; h > y + 4; h -= 14) head([0, h, z], down, X, N, mat, 14, 7, 9); for (let o = 24; o < Math.abs(zo - z); o += 20) head([0, y, z + k * o], N, X, up, mat, 9, 4.4); };
    turn(ZD + 1.5, 108, 45, Z1, 1, BLUE); frame(45, 75.8, Z1 - 0.5, BLUE); turn(28.5, 73, 11, Z0, -1, PINK); frame(11, 41.8, Z0 + 0.5, PINK);
    // the shaft: up the wall and over the edge, back along the roof to the tank
    frame(11, 41.8, ZD + 2, GREEN); head([0, 11, ZD - 14], out, X, up, GREEN, 9, 4.4); line([0, 11, ZD - 2], out, X, up, 43, GREEN); line([0, 11, ZE + 2.5], up, X, back, 129, GREEN); for (let y = 34; y < 104; y += 16) head([0, y, ZE + 2.5], up, X, back, GREEN, 13, 5.5);
    const h = Math.SQRT1_2, over = [0, h, h], in_ = [0, -h, h]; line([0, 140, ZE + 2.5], over, X, in_, 28.3, GREEN); for (const k of [11, 27]) head([0, 140 + k * h, ZE + 2.5 + k * h], over, X, in_, GREEN, 13, 5.5); // and over, along the ceiling
    line([0, TOP, ZE + 22.5], back, X, down, 130, GREEN); for (let z = -318; z < -204; z += 18) head([0, TOP, z], back, X, down, GREEN, 13, 5.5);
    for (const s of [-1, 1]) for (const [y, z, d] of [[86, -339, up], [106, -337, [0, 0.924, 0.383]], [123, -328, over]]) head([s * W, y, z], d, [0, -d[2], d[1]], [-s, 0, 0], GREEN, 6, 3.4);
    for (const s of [-1, 1]) { L.box([s * (W - 0.4), 116.4, (ZD + ZE) / 2], [0.8, 1.2, 45], 0, GREEN); for (let z = -308; z < -180; z += 22) head([s * W, 131, z], back, up, [-s, 0, 0], GREEN, 6, 3.4); }
    L.box([0, 116, ZD - 1.7], [W * 2, 1.6, 0.6], 0, GREEN); for (let z = -296; z < -212; z += 20) head([0, 117, z], back, X, up, GREEN, 9, 4.4);
    for (const z of [ZD + 2, -246]) frame(117, TOP - 0.2, z, GREEN);
    // it has been left to the plants
    const R = rng(33); for (let i = 0; i < 60; i++) { const y = [79, 45, 11, 117][i % 4], x = (R() < 0.5 ? -1 : 1) * (25 + R() * 6), z = y > 100 ? -200 - R() * 90 : Z0 - 5 - R() * 176; L.ball([x, y + 1.5, z], 2.5 + R() * 3, 12, 2.5 + R() * 2, i, 7, 4); if (R() < 0.35) { L.cyl([x, y, z], [x, y + 8, z], 0.6, 0.4, 8, 6); L.ball([x, y + 9, z], 4, 12, 3, i, 7, 4); } }
    for (let i = 0; i < 34; i++) palm(L, (i % 2 ? 1 : -1) * (46 + R() * 48), 10 - R() * 400, 12, 7 + R() * 3);
  };
});

// 18 ── at somebody else's speed: slip in behind a goods train that fills the whole tunnel, and stay there
def('slow-freight', {
  name: 'Slow Freight', theme: 'chalk', ceil: 27, range: 62, pad: 125, y0: -30, y1: 130,
  path: [[-10, 12, 40, 4], [-10, 21, -20, 9], [-6, 21, -70, 9], [30, 20, -122, 9], [46, 19, -165, 9], [46, 19, -230, 8], [46, 19, -330, 8], [46, 19, -400, 8], [38, 21, -452, 9], [0, 21, -492, 9], [-60, 20, -500, 9], [-118, 20, -508, 9], [-160, 19, -540, 9], [-205, 19, -548, 8], [-300, 19, -548, 8], [-390, 19, -548, 8], [-440, 21, -556, 9], [-474, 21, -598, 9], [-480, 19, -670, 9], [-480, 11.5, -740, 4]],
  valley: [[-10, 8, 130, 32], [-8, 8, -60, 34], [30, 8, -122, 36], [46, 8, -200, 34], [46, 8, -440, 38], [0, 8, -496, 38], [-60, 8, -505, 36], [-160, 8, -540, 34], [-300, 8, -548, 30], [-440, 8, -562, 36], [-480, 8, -620, 38], [-480, 8, -840, 34]], checkpoints: [0, 536, 1012]
}, L => {
  L.terrain = valley({ wall: 54, run: 24, rough: 2.8, hills: 16, seed: 111, terrace: 3 }); hill(L, [-60, 10, -285], [150, 10, -285], 58, 14, 3); hill(L, [-300, 10, -660], [-300, 10, -440], 52, 14, 3);
  box(L, [33, 8.6, 60], [59, 60, -140]); box(L, [33, 8.6, -390], [59, 32, -590]); box(L, [80, 8.6, -561], [-170, 60, -535]); box(L, [-385, 8.6, -561], [-590, 32, -535]);
  hill(L, [40, 30, 40], [72, 30, 40], 30, 8, 2); box(L, [34.5, 8.6, 90], [57.5, 29.5, -4]); hill(L, [20, 30, -545], [72, 30, -545], 30, 8, 2); box(L, [34.5, 8.6, -500], [57.5, 29.5, -590]);
  hill(L, [70, 30, -575], [70, 30, -515], 30, 8, 2); box(L, [110, 8.6, -559.5], [30, 29.5, -536.5]); hill(L, [-530, 30, -575], [-530, 30, -515], 30, 8, 2); box(L, [-480, 8.6, -559.5], [-590, 29.5, -536.5]);
  box(L, [34, 8.6, -170], [58, 30, -400]); box(L, [-190, 8.6, -560], [-405, 30, -536]);
  L.after = () => {
    const tube = (a, b) => { // straight box tunnel between two points on the track, lamps along both walls
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 22), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]), c = Math.cos(yaw), k = Math.sin(yaw), P = (o, s) => [a[0] + (b[0] - a[0]) * s + o * c, a[1] + (b[1] - a[1]) * s - o * k];
      for (let i = 0; i < n; i++) {
        const s = (i + 0.5) / n; for (const q of [-1, 1]) { let [x, z] = P(q * 13.2, s); L.box([x, 19, z], [2.4, 24, l / n], yaw, 4); [x, z] = P(q * 11.8, s); L.box([x, 27.4, z], [0.5, 1.2, l / n * 0.6], yaw, 11); [x, z] = P(q * 12, i / n); L.box([x, 19, z], [1, 22, 1.6], yaw, 6); }
        let [x, z] = P(0, s); L.box([x, 31, z], [28, 2.6, l / n], yaw, 4); [x, z] = P(0, i / n); L.box([x, 29.7, z], [23, 0.8, 1.6], yaw, 6);
      }
      for (const s of [0, 1]) { const [x, z] = P(0, s); L.gate([x, 19, z], yaw, { w: 120, h: 62, d: 4, hole: 11.8, down: 24, round: false }); for (const q of [-1, 1]) { const [X, Z] = P(q * 12.4, s); L.box([X, 19, Z], [1.6, 25, 5.4], yaw, 7); } L.box([x, 31.4, z], [26, 1.6, 5.6], yaw, 7); }
    };
    tube([46, -178], [46, -392]); tube([-198, -548], [-398, -548]);
    // where the trains come from and go to: holes for trains only
    for (const [x, z, yaw] of [[46, -6, 0], [46, -512, 0], [42, -548, Math.PI / 2], [-486, -548, Math.PI / 2]]) { L.gate([x, 19, z], yaw, { w: 66, h: 62, d: 3, hole: 10.6, down: 22, round: false }); const c = Math.cos(yaw), k = Math.sin(yaw); L.box([x, 31.5, z], [24, 3, 5], yaw, 7); for (const s of [-1, 1]) L.box([x + s * 12 * c, 19, z - s * 12 * k], [2.4, 24, 5], yaw, 7); }
    L.deck([[46, 9.3, 60], [46, 9.3, -240], [46, 9.3, -575]], { rail: false, w: 20, th: 2 }); L.deck([[95, 9.35, -548], [-200, 9.35, -548], [-570, 9.35, -548]], { rail: false, w: 20, th: 2 });
    boards(L, 74, 26, -470, 0, -1); boards(L, -466, 27, -520, Math.PI / 2, -1, 2); boards(L, -500, 26, -570, Math.PI / 2, -1);
    for (const [x, z] of [[-34, -40], [-36, -90], [8, -150], [-30, -470], [-60, -475], [-120, -480], [-450, -640], [-508, -650], [-452, -700], [-508, -712]]) { L.box([x, 20, z], [1, 26, 1], 0, 3); L.box([x, 33, z], [4, 1.4, 1.4], 0, 11); }
  };
  const line = (a, b, speed, n, cars, gap, ph = 0) => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]); for (let i = 0; i < n; i++) L.movers.push({ type: 'train', a, b, speed, cars, len: 13, w: 18.6, h: 13.8, tail: true, wait: Math.max(0, n * (cars * 13 + gap) - l - cars * 13), phase: i / n + ph }); };
  line([46, 9.4, 80], [46, 9.4, -580], 25, 5, 4, 90); line([100, 9.4, -548], [-580, 9.4, -548], 31, 5, 4, 96, 0.06);
});

// 19 ── revolving doors: step in behind an arm, go round with it, step out at the opening
const WHEELS = [[0, -118, 34, 1.5708, -1.5708, -0.42, 3], [0, -262, 34, 1.5708, 6.2832, 0.5, 3], [152, -262, 34, 3.1416, 6.2832, 0.6, 3]]; // x, z, radius, way in, way out, speed, arms
def('clockwork', {
  name: 'Clockwork', theme: 'brass', ceil: 24, range: 60, pad: 120, y0: -30, y1: 120,
  path: [[0, 11, 30, 4], [0, 18, -20, 9], [0, 17, -60, 9], [0, 17, -80, 8], ...WHEELS.flatMap(([x, z, , a, b]) => {
    const n = Math.round(Math.abs(b - a) / 0.52), o = []; for (let k = 0; k <= n; k++) { const t = a + (b - a) * k / n, q = k === 0 || k === n ? 25 : 21; o.push([x + Math.cos(t) * q, 17, z + Math.sin(t) * q, 8]); }
    const e = [Math.cos(b), Math.sin(b)]; o.push([x + e[0] * 38, 17, z + e[1] * 38, 9], [x + e[0] * 60, 17, z + e[1] * 60, 9]); return o;
  }), [240, 17, -262, 9], [282, 11, -262, 4]],
  valley: [[0, 7, 130, 40], [0, 7, -262, 44], [152, 7, -262, 44], [390, 7, -262, 40]], checkpoints: [0, 195, 400]
}, L => {
  L.terrain = valley({ wall: 46, run: 30, rough: 2.4, hills: 20, seed: 141 }); for (const [x, z, r] of WHEELS) L.carve(p => Math.max(Math.hypot(p[0] - x, p[2] - z) - r - 5, 8 - p[1]), [[x - r - 14, 0, z - r - 14], [x + r + 14, 140, z + r + 14]], 2, 0);
  for (const [a, b] of [[[-14, 8, -20], [14, 90, -90]], [[-14, 8, -145], [14, 90, -240]], [[-24, 8, -145], [24, 90, -178]], [[30, 8, -276], [125, 90, -248]], [[28, 8, -287], [62, 90, -237]], [[180, 8, -287], [262, 90, -237]]]) box(L, a, b, 0);
  for (const [x, z, r, , , w, n] of WHEELS) L.movers.push({ type: 'spin', flat: true, c: [x, 26, z], arms: n, speed: w, phase: 0.4, r0: 7, size: [r - 8.4, 1.8, 35], yaw: 0, look: 'clock' });
  L.after = () => {
    const gear = (x, y, z, yaw, r, teeth = 10, mat = 1) => {
      const c = Math.cos(yaw), s = Math.sin(yaw), P = (u, v, w) => [x + u * c + w * s, y + v, z - u * s + w * c]; L.cyl(P(0, 0, -0.9), P(0, 0, 0.9), r, r, mat, 16); L.cyl(P(0, 0, -1.4), P(0, 0, 1.4), r * 0.3, r * 0.3, 7, 10);
      for (let i = 0; i < teeth; i++) { const a = i / teeth * 6.28319; L.beam(P(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, 0), P(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2, 0), 1.6, r * 0.32, mat); }
    };
    for (const [x, z, r, a, b, w] of WHEELS) { // drum of plates with two openings, hub in the middle
      const N = 32, off = (t, q) => Math.abs(Math.atan2(Math.sin(t - q), Math.cos(t - q)));
      for (let i = 0; i < N; i++) { const t = (i + 0.5) / N * 6.28319; if (off(t, a) < 0.33 || off(t, b) < 0.6) continue; const X = x + Math.cos(t) * (r + 1.6), Z = z + Math.sin(t) * (r + 1.6), yaw = Math.atan2(Math.cos(t), Math.sin(t)); L.box([X, 27, Z], [7.2, 42, 3], yaw, 1); L.box([X, 46.5, Z], [7.6, 2.4, 4], yaw, 3); L.box([X - Math.cos(t) * 1.7, 34, Z - Math.sin(t) * 1.7], [1, 5, 0.5], yaw, 11); }
      for (const q of [a, b]) for (const s of [-1, 1]) { const t = q + s * (q === b ? 0.62 : 0.335); L.box([x + Math.cos(t) * (r + 1.4), 27, z + Math.sin(t) * (r + 1.4)], [2.2, 43, 5.4], Math.atan2(Math.cos(q), Math.sin(q)), q === b ? 3 : 7); }
      // the way out: green lamps up both sides, over it and on the floor, green arrows along the wall towards it
      const g = Math.sign(w), P = (t, q, y) => [x + Math.cos(t) * q, y, z + Math.sin(t) * q], out = Math.atan2(Math.cos(b), Math.sin(b));
      for (const s of [-1, 1]) L.box(P(b + s * 0.6, r - 1.9, 25.5), [1.1, 35, 0.8], out, 13); L.box(P(b, r - 1.2, 46.8), [44, 5, 1.6], out, 3); for (const k of [-12, 0, 12]) for (const s of [-1, 1]) { const c = P(b, r - 2.2, 46.8), u = [-Math.sin(b), Math.cos(b)], Q = (o, y) => [c[0] + u[0] * (k + o), c[1] + y, c[2] + u[1] * (k + o)]; L.beam(Q(s * 3, 1.6), Q(0, -1.6), 0.6, 1, 13); }
      for (const q of [20, 25, 30]) for (const s of [-1, 1]) L.beam(P(b + s * 3.4 / (q - 3), q - 3, 8.15), P(b, q, 8.15), 1.1, 0.4, 13);
      for (const k of [0.95, 1.2, 1.45]) for (const s of [-1, 1]) L.beam(P(b - g * (k + 0.05), r - 0.7, 24 + s * 3.4), P(b - g * (k - 0.05), r - 0.7, 24), 0.7, 1.3, 13);
      // wheels of the works on the wall
      for (let i = 0; i < 12; i++) { const t = i / 12 * 6.28319 + 0.2, k = [7.5, 5, 6.2][i % 3], h = [35, 20, 28][i % 3]; if (off(t, a) < 0.62 || off(t, b) < 0.9 || off(t, b - g * 1.2) < 0.5 && h < 32) continue; const p = P(t, r - 0.9, h); gear(p[0], h, p[2], Math.atan2(Math.cos(t), Math.sin(t)), k, [12, 8, 10][i % 3], [10, 3, 6][i % 3]); }
      L.cyl([x, 4, z], [x, 50, z], 6.5, 6.5, 3, 16); L.cyl([x, 50, z], [x, 53, z], 9, 9, 6, 16); L.cyl([x, 8, z], [x, 12, z], 8, 6.6, 7, 16); L.cyl([x, 6.6, z], [x, 7.9, z], r + 1.4, r + 1.4, 1, 32);
      for (let i = 0; i < 12; i++) { const t = i / 12 * 6.28319; L.box([x + Math.cos(t) * 30, 8, z + Math.sin(t) * 30], [i % 3 ? 1 : 2, 0.4, 5], Math.atan2(Math.cos(t), Math.sin(t)), 6); } // the face of a clock
    }
    // the dial over the way in
    L.box([0, 49, -60], [134, 6, 5], 0, 3); L.cyl([0, 66, -61.5], [0, 66, -58], 19, 19, 10, 28); L.cyl([0, 66, -58], [0, 66, -57.4], 17, 17, 6, 28); L.cyl([0, 66, -57.4], [0, 66, -55.6], 1.8, 1.8, 10, 10);
    for (let i = 0; i < 12; i++) { const t = i / 12 * 6.28319, c = Math.cos(t), s = Math.sin(t), q = i % 3 ? 13.4 : 12; L.beam([c * q, 66 + s * q, -57.1], [c * 15.6, 66 + s * 15.6, -57.1], i % 3 ? 0.8 : 1.6, i % 3 ? 0.8 : 1.6, 3); }
    L.beam([0, 66, -56.6], [6.5, 73.5, -56.6], 1.5, 1.5, 3); L.beam([0, 66, -56.2], [-7, 77.5, -56.2], 1, 1, 3); for (const s of [-1, 1]) L.box([s * 24, 57, -60], [4, 12, 4], 0, 1);
    // ways between the wheels
    const wall = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0), n = Math.round(l / 12); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; L.box([lerp(x0, x1, t), 26, lerp(z0, z1, t)], [2.6, 40, l / n], yaw, 1); } L.beam([x0, 46.6, z0], [x1, 46.6, z1], 3.4, 1.6, 3); };
    wall(-13, -60, -13, -84); wall(13, -60, 13, -84); wall(-22.5, -149, -13, -176); wall(22.5, -149, 13, -176); wall(-13, -176, -13, -228); wall(13, -176, 13, -228); wall(31, -284.5, 60, -275); wall(31, -239.5, 60, -249); wall(60, -275, 118, -275); wall(60, -249, 118, -249); wall(183, -284.5, 212, -275); wall(183, -239.5, 212, -249);
    for (const s of [-1, 1]) { L.box([s * 40, 26, -60], [54, 40, 4], 0, 1); L.box([212, 26, -262 + s * 40], [4, 40, 54], 0, 1); gear(s * 32, 27, -57, 0, 11, 12, 6); gear(s * 48, 40, -57.4, 0, 7, 10, 3); gear(214.6, 27, -262 + s * 32, Math.PI / 2, 11, 12, 6); }
    gear(-11, 30, -190, Math.PI / 2, 7, 10, 6); gear(11, 24, -172, Math.PI / 2, 5.5, 9, 3); gear(11, 32, -206, Math.PI / 2, 7, 10, 6); gear(60, 30, -251, 0, 6.6, 10, 6); gear(94, 28, -273, 0, 7.5, 11, 6); gear(74, 24, -273, 0, 5, 9, 3);
    for (const [x, z] of [[-26, 0], [26, 0], [-26, -36], [26, -36], [244, -240], [244, -284], [290, -238], [290, -286]]) { L.box([x, 14, z], [1.4, 18, 1.4], 0, 3); L.ball([x, 24, z], 2, 11); }
  };
});

// 20 ── uphill all the way: every turn is flown against gravity, then over the edge into the mountain
const CLIMB = [[26, 58, -92], [-26, 104, -160], [26, 150, -228], [-28, 198, -298], [26, 246, -368], [-22, 294, -438], [0, 330, -492]];
def('cinder', {
  name: 'Cinder', theme: 'lava', ceil: 30, range: 62, pad: 110, y0: -40, y1: 470, cell: 4.8,
  path: [[0, 13, 40, 4], [0, 24, -14, 9], ...CLIMB.map(p => [...p, 9]), [0, 352, -530, 9], [0, 348, -566, 9], [0, 318, -596, 9], [0, 270, -616, 9], [0, 236, -646, 9], [0, 227, -700, 9], [0, 219.5, -752, 4]],
  valley: [[0, 9, 130, 40], [0, 9, 0, 40], [0, 26, -60, 44], [0, 84, -160, 44], [0, 180, -298, 44], [0, 280, -438, 42], [0, 326, -506, 34], [0, 330, -548, 44], [0, 214, -580, 58], [0, 205, -640, 66], [0, 205, -730, 72], [0, 205, -790, 66]], checkpoints: [0]
}, L => {
  L.terrain = valley({ wall: 46, run: 22, rough: 3.6, hills: 10, seed: 151, bump: 1.4 });
  for (const [x, y, z] of [[24, 138, -230], [24, 234, -370]]) slab(L, x, y, z, 16); // rest places on the way up
  L.water(209.6, [-120, -830, 120, -576], 5); L.checkpoints = [0, near(L, [CLIMB[2][0], null, CLIMB[2][2]]), near(L, [CLIMB[4][0], null, CLIMB[4][2]])];
  L.after = () => {
    // walls of basalt from alternate sides
    const col = (x, z, h, w, m = 1) => { const g = L.heightAt(x, z) - 8; L.cyl([x, g, z], [x, g + h, z], w, w * 0.9, m, 6); };
    for (const [x, , z] of CLIMB.slice(0, 6)) for (let i = 0; i < 9; i++) col(Math.sign(x) * (10 - i * 6.2), z + (i % 2) * 5, 62 + (i * 37 % 17), 4.3, i === 0 ? 7 : 1);
    // rivers of fire down the slope
    const flow = (x0, z0, z1, w) => { let q = null; for (let z = z0; z > z1; z -= 5) { const x = x0 + Math.sin(z * 0.04) * 5, y = Math.max(L.heightAt(x - w / 2, z), L.heightAt(x + w / 2, z), L.heightAt(x, z)) + 0.35, n = [[x - w / 2, y, z], [x + w / 2, y, z]]; if (q) L.face([q[0], q[1], n[1], n[0]], 5, 1, 0.75); q = n; } };
    flow(-34, -60, -500, 8); flow(36, -110, -215, 7); flow(38, -250, -350, 7); flow(4, -400, -500, 7);
    for (const s of [-1, 1]) { L.box([s * 30, 352, -545], [4, 44, 4], 0, 7); L.box([s * 30, 375, -545], [6, 2, 6], 0, 11); }
  };
});
