// Level construction kit: signed-distance terrain (surface nets) + hand-placed structures, written to one binary.
// Materials: 0 terrain, 1 concrete, 2 track bed, 3 steel, 4 lining, 5 water, 6 pale stone, 7 painted hazard, 8 wood, 9 train car, 10 loco, 11 lamp, 12 leaves. 20 to 24 are painted, L.tone = number of the paint: 20 plain, 21 corrugated, 22 masonry, 23 rusty, 24 glass (PAL in gfx.js)
import fs from 'node:fs'; import zlib from 'node:zlib';
import { MeshoptSimplifier } from 'meshoptimizer';
import { noise3, fbm, ridge, clamp, smooth, lerp } from '../src/noise.js';
import { sampleRoute } from '../src/route.js';
export { noise3, fbm, ridge, clamp, smooth, lerp };

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const len = a => Math.hypot(...a), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return lerp(b, a, h) - k * h * (1 - h); };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const sdCap = (p, a, b, r) => {
  const ax = p[0] - a[0], ay = p[1] - a[1], az = p[2] - a[2], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
  const t = clamp((ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz || 1), 0, 1);
  return Math.hypot(ax - bx * t, ay - by * t, az - bz * t) - (Array.isArray(r) ? lerp(r[0], r[1], t) : r);
};
export const sdBox = (p, c, h, yaw = 0) => {
  let x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2];
  if (yaw) { const co = Math.cos(yaw), s = Math.sin(yaw), X = x * co - z * s; z = x * s + z * co; x = X; }
  const a = Math.abs(x) - h[0], b = Math.abs(y) - h[1], d = Math.abs(z) - h[2];
  return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0);
};

// 100 to 199 a painted surface, 200 a lit one, 300 cloth, 400 polished: the last two digits are the colour in PAINT
export const paint = m => [24 + (m / 100 | 0), m % 100 / 255];

export class Level {
  constructor(o) {
    Object.assign(this, { cell: 3, pad: 120, movers: [], ops: [], waters: [], clear: true, simplify: 0.35 }, o);
    this.route = sampleRoute(this.path); this.v = []; this.n = []; this.m = []; this.i = [];
    this.line = this.valley ? sampleRoute(this.valley, 5) : this.route;
    const all = [...this.route, ...(this.extra || [])]; const r = this.pad;
    const f = (k, s) => s * Math.max(...all.map(p => s * p[k]));
    this.min = [f(0, -1) - r, this.y0 ?? f(1, -1) - 45, f(2, -1) - r]; this.max = [f(0, 1) + r, this.y1 ?? f(1, 1) + 90, f(2, 1) + r];
  }
  // ---- terrain ops (signed distance, negative inside the shape)
  solid(f, box, k = 3) { this.ops.push({ f, box, k, t: 1 }); return this; }
  carve(f, box, k = 1.5, dirt = 1) { this.ops.push({ f, box, k, t: -1, dirt }); return this; }
  cap(a, b, r, k = 3) { const R = Math.max(...[r].flat()) + 8; return this.solid(p => sdCap(p, a, b, r), [a.map((v, i) => Math.min(v, b[i]) - R), a.map((v, i) => Math.max(v, b[i]) + R)], k); }
  // organic column / root: chain of tapered capsules with a wobble
  root(pts, r = 4, k = 4, wob = 0.9) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], ra = a[3] ?? r, rb = b[3] ?? r, R = Math.max(ra, rb) + 9;
      this.solid(p => sdCap(p, a, b, [ra, rb]) + noise3(p[0] * 0.22, p[1] * 0.16, p[2] * 0.22) * wob, [a.slice(0, 3).map((v, j) => Math.min(v, b[j]) - R), a.slice(0, 3).map((v, j) => Math.max(v, b[j]) + R)], k);
    }
    return this;
  }
  bore(pts, r, k = 1.5, dirt = 1, wob = 0) {
    const s = sampleRoute(pts, 6);
    for (let i = 0; i < s.length - 1; i++) {
      const a = s[i], b = s[i + 1], R = r + 8;
      this.carve(p => sdCap(p, a, b, r) + (wob ? noise3(p[0] * 0.12, p[1] * 0.12, p[2] * 0.12) * wob : 0), [a.slice(0, 3).map((v, j) => Math.min(v, b[j]) - R), a.slice(0, 3).map((v, j) => Math.max(v, b[j]) + R)], k, dirt);
    }
    return this;
  }
  // nearest point on the valley line, cached per column
  col(x, z) {
    let best = 1e18, bi = 0, bt = 0; const L = this.line;
    for (let i = 0; i < L.length - 1; i++) {
      const a = L[i], b = L[i + 1], bx = b[0] - a[0], bz = b[2] - a[2], q = bx * bx + bz * bz || 1e-6;
      const t = clamp(((x - a[0]) * bx + (z - a[2]) * bz) / q, 0, 1), dx = x - a[0] - bx * t, dz = z - a[2] - bz * t, d = dx * dx + dz * dz;
      if (d < best) { best = d; bi = i; bt = t; }
    }
    const a = L[bi], b = L[bi + 1], side = Math.sign((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) || 1;
    return { d: Math.sqrt(best), side, y: lerp(a[1], b[1], bt), w: lerp(a[3] ?? 12, b[3] ?? 12, bt), s: lerp(a.s, b.s, bt), x, z };
  }
  field(p, c) {
    let f = this.terrain ? this.terrain(p, c, this) : 1e3; let dirt = 0, cave = 0; const land = f;
    for (const o of this.near) {
      const B = o.box; if (p[0] < B[0][0] || p[1] < B[0][1] || p[2] < B[0][2] || p[0] > B[1][0] || p[1] > B[1][1] || p[2] > B[1][2]) continue;
      const s = o.f(p);
      if (o.t > 0) f = smin(f, s, o.k);
      else { if (o.dirt) { if (s < 6) dirt = Math.max(dirt, 1 - Math.max(0, s) / 6); if (-s > f - 2) cave = Math.max(cave, smooth(3, -4, s - 1 + 0) * o.dirt); } f = smax(f, -s, o.k); }
    }
    if (c?.dirt && land - f < 1.5) dirt = Math.max(dirt, c.dirt); this.q = { dirt, cave }; return f; // c.dirt: bare earth the terrain asks for, not on rocks standing in it
  }
  buildTerrain() {
    const c = this.cell, mn = this.min, N = [0, 1, 2].map(k => Math.ceil((this.max[k] - mn[k]) / c) + 1), [X, Y, Z] = N;
    const F = new Float32Array(X * Y * Z), id = (x, y, z) => x + X * (y + Y * z);
    // guarantee an open corridor along the route
    const R = this.route;
    for (let z = 0; z < Z; z++) for (let x = 0; x < X; x++) {
      const wx = mn[0] + x * c, wz = mn[2] + z * c, col = this.col(wx, wz);
      this.near = this.ops.filter(o => wx > o.box[0][0] && wx < o.box[1][0] && wz > o.box[0][2] && wz < o.box[1][2]);
      const rn = this.clear ? R.filter(r => Math.abs(r[0] - wx) < 26 && Math.abs(r[2] - wz) < 26) : [];
      for (let y = 0; y < Y; y++) {
        const p = [wx, mn[1] + y * c, wz]; let f = this.field(p, col);
        if (rn.length) { let d = 1e9; for (const r of rn) { const q = Math.hypot(r[0] - p[0], r[1] - p[1], r[2] - p[2]) - Math.min(this.clearR ?? 7, r[3] ?? 7); if (q < d) d = q; } f = smax(f, -d, 2); }
        F[id(x, y, z)] = f;
      }
    }
    const vi = new Int32Array(X * Y * Z).fill(-1), pos = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    const off = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i & 1, (i >> 1) & 1, (i >> 2) & 1]);
    for (let z = 0; z < Z - 1; z++) for (let y = 0; y < Y - 1; y++) for (let x = 0; x < X - 1; x++) {
      const g = off.map(o => F[id(x + o[0], y + o[1], z + o[2])]); let mask = 0; g.forEach((v, i) => { if (v < 0) mask |= 1 << i; });
      if (mask === 0 || mask === 255) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [a, b] of E) if ((g[a] < 0) !== (g[b] < 0)) { const t = g[a] / (g[a] - g[b]); sx += lerp(off[a][0], off[b][0], t); sy += lerp(off[a][1], off[b][1], t); sz += lerp(off[a][2], off[b][2], t); n++; }
      vi[id(x, y, z)] = pos.length / 3; pos.push(mn[0] + (x + sx / n) * c, mn[1] + (y + sy / n) * c, mn[2] + (z + sz / n) * c);
    }
    const tri = [], quad = (a, b, d, e, flip) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; flip ? tri.push(a, d, b, b, d, e) : tri.push(a, b, d, b, e, d); };
    for (let z = 1; z < Z - 1; z++) for (let y = 1; y < Y - 1; y++) for (let x = 1; x < X - 1; x++) {
      const s = F[id(x, y, z)] < 0, V = (a, b, d) => vi[id(x - a, y - b, z - d)];
      if (s !== F[id(x + 1, y, z)] < 0) quad(V(0, 1, 1), V(0, 0, 1), V(0, 1, 0), V(0, 0, 0), !s);
      if (s !== F[id(x, y + 1, z)] < 0) quad(V(1, 0, 1), V(1, 0, 0), V(0, 0, 1), V(0, 0, 0), !s);
      if (s !== F[id(x, y, z + 1)] < 0) quad(V(1, 1, 0), V(0, 1, 0), V(1, 0, 0), V(0, 0, 0), !s);
    }
    const P = new Float32Array(pos), I = new Uint32Array(tri);
    const [S] = MeshoptSimplifier.simplify(I, P, 3, 0, this.simplify, ['LockBorder', 'ErrorAbsolute']);
    const map = new Int32Array(P.length / 3).fill(-1), base = this.v.length / 3; let k = 0;
    const f = (p, cc) => this.field(p, cc);
    for (const o of S) if (map[o] < 0) {
      map[o] = k++; const p = [P[o * 3], P[o * 3 + 1], P[o * 3 + 2]], e = c * 0.6;
      this.near = this.ops.filter(q => p[0] > q.box[0][0] - e && p[0] < q.box[1][0] + e && p[2] > q.box[0][2] - e && p[2] < q.box[1][2] + e);
      const co = this.col(p[0], p[2]); f(p, co); const q = this.q;
      const g = nrm([f([p[0] + e, p[1], p[2]], this.col(p[0] + e, p[2])) - f([p[0] - e, p[1], p[2]], this.col(p[0] - e, p[2])), f([p[0], p[1] + e, p[2]], co) - f([p[0], p[1] - e, p[2]], co), f([p[0], p[1], p[2] + e], this.col(p[0], p[2] + e)) - f([p[0], p[1], p[2] - e], this.col(p[0], p[2] - e))]);
      let ao = 1; for (const h of [4, 9, 18]) { const pp = add(p, g, h); ao -= clamp(1 - f(pp, this.col(pp[0], pp[2])) / h, 0, 1) * 0.24; }
      this.v.push(...p); this.n.push(...g); this.m.push(0, clamp(q.dirt, 0, 1) * 255, clamp(q.cave, 0, 1) * 255, clamp(ao, 0.15, 1) * 255);
    }
    for (const o of S) this.i.push(map[o] + base);
    this.F = F; this.N = N;
  }
  inside(p) { this.near = this.ops; return this.field(p, this.col(p[0], p[2])); }
  heightAt(x, z) { this.near = this.ops; const c = this.col(x, z); for (let y = this.max[1]; y > this.min[1]; y -= 1) if (this.field([x, y, z], c) < 0) return y; return this.min[1]; }
  // ---- structures
  face(pts, mat, ao = 1, tint = 0) { if (mat > 99) [mat, tint] = paint(mat); const b = this.v.length / 3, n = nrm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))); for (const p of pts) { this.v.push(...p.slice(0, 3)); this.n.push(...n); this.m.push(mat, tint * 255 || this.tone || 0, 0, ao * 255); } for (let i = 1; i < pts.length - 1; i++) this.i.push(b, b + i, b + i + 1); }
  hexa(a, mat, mats = {}) { // a: 8 corners, bottom ring then top ring
    const [b0, b1, b2, b3, t0, t1, t2, t3] = a, g = k => mats[k] ?? mat;
    const F = [['b', [b0, b1, b2, b3], 0.6], ['t', [t0, t3, t2, t1], 1], ['s', [b0, t0, t1, b1], 0.95], ['s', [b1, t1, t2, b2], 0.95], ['s', [b2, t2, t3, b3], 0.95], ['s', [b3, t3, t0, b0], 0.95]];
    const c = a.reduce((s, p) => add(s, p, 1 / 8), [0, 0, 0]);
    for (const [k, q, ao] of F) { const n = cross(sub(q[1], q[0]), sub(q[2], q[0])); const mid = add(add(q[0], q[2]), [0, 0, 0]).map(v => v / 2); const out = (n[0] * (mid[0] - c[0]) + n[1] * (mid[1] - c[1]) + n[2] * (mid[2] - c[2])) >= 0; this.face(out ? q : [q[0], q[3], q[2], q[1]], g(k), ao); }
  }
  box(c, s, yaw = 0, mat = 1, mats) { const co = Math.cos(yaw), si = Math.sin(yaw), P = (x, y, z) => [c[0] + x * s[0] / 2 * co + z * s[2] / 2 * si, c[1] + y * s[1] / 2, c[2] - x * s[0] / 2 * si + z * s[2] / 2 * co]; this.hexa([P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), P(-1, 1, -1), P(1, 1, -1), P(1, 1, 1), P(-1, 1, 1)], mat, mats); return this; }
  beam(a, b, w, h, mat = 3, mats) { const d = nrm(sub(b, a)), r = nrm(cross(d, Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])), u = cross(r, d); const P = (o, x, y) => add(add(o, r, x * w / 2), u, y * h / 2); this.hexa([P(a, -1, -1), P(a, 1, -1), P(b, 1, -1), P(b, -1, -1), P(a, -1, 1), P(a, 1, 1), P(b, 1, 1), P(b, -1, 1)], mat, mats); return this; }
  // railway deck along points: track bed, pale kerbs, posts and rails
  deck(pts, { w = 9, th = 1.6, rail = true, kerb = true, step = 6, side = 1, bed = 2, ballast = true } = {}) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], ra = this.sideAt(pts, i), rb = this.sideAt(pts, i + 1);
      const Q = (o, r, x, y) => [o[0] + r[0] * x, o[1] + y, o[2] + r[2] * x];
      const slab = (x0, x1, y0, y1, m, ms) => this.hexa([Q(a, ra, x0, y0), Q(a, ra, x1, y0), Q(b, rb, x1, y0), Q(b, rb, x0, y0), Q(a, ra, x0, y1), Q(a, ra, x1, y1), Q(b, rb, x1, y1), Q(b, rb, x0, y1)], m, ms);
      slab(-w / 2, w / 2, -th, 0, side, { t: bed });
      if (kerb) { slab(-w / 2 - 0.35, -w / 2 + 0.45, -0.7, 0.45, 6); slab(w / 2 - 0.45, w / 2 + 0.35, -0.7, 0.45, 6); }
      if (rail) for (const s of [-1, 1]) {
        slab(s * (w / 2) - 0.14, s * (w / 2) + 0.14, 1.55, 1.95, 3);
        const L = len(sub(b, a)), n = Math.max(1, Math.round(L / step));
        for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, p = add(a, sub(b, a), t), r = nrm(add(ra, rb)); this.box([p[0] + r[0] * s * w / 2, p[1] + 1, p[2] + r[2] * s * w / 2], [0.34, 1.3, 0.34], Math.atan2(b[0] - a[0], b[2] - a[2]), 3); }
      }
    }
    return this;
  }
  sideAt(p, i) { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], d = nrm([b[0] - a[0], 0, b[2] - a[2]]); const q = p[Math.min(i, p.length - 2)], q2 = p[Math.min(i, p.length - 2) + 1], e = nrm([q2[0] - q[0], 0, q2[2] - q[2]]); const c = Math.max(0.6, d[0] * e[0] + d[2] * e[2]); return [-d[2] / c, 0, d[0] / c]; }
  // viaduct: deck on arches. base = y the piers run down to
  viaduct(pts, o = {}) {
    const { w = 9, span = 30, pier = 4.5, base = this.min[1], th = 1.6, rise = 0, ties = 0, skip = [] } = o; if (o.deck !== false) this.deck(pts, o);
    let L = 0; const seg = []; for (let i = 0; i < pts.length - 1; i++) { const l = len(sub(pts[i + 1], pts[i])); seg.push([L, l]); L += l; }
    const at = s => { let i = seg.length - 1; while (i > 0 && s < seg[i][0]) i--; const t = (s - seg[i][0]) / seg[i][1], a = pts[i], b = pts[i + 1]; return { p: add(a, sub(b, a), t), d: nrm([b[0] - a[0], 0, b[2] - a[2]]) }; };
    const n = Math.max(1, Math.round(L / span)), S = L / n, r = (S - pier) / 2, H = rise || Math.min(r, 14);
    for (let k = 0; k <= n; k++) {
      if (skip.includes(k)) continue; const { p, d } = at(Math.min(L, k * S)), y1 = p[1] - th, y0 = Math.min(base, y1 - 1);
      this.box([p[0], (y0 + y1) / 2, p[2]], [w - 0.6, y1 - y0, pier], Math.atan2(d[0], d[2]), 1);
      this.box([p[0], y1 - H - 1.5, p[2]], [w + 0.4, 1, pier + 1], Math.atan2(d[0], d[2]), 6);
    }
    for (let k = 0; k < n; k++) {
      const N = 10;
      for (let j = 0; j < N; j++) {
        const X = t => k * S + pier / 2 + t * 2 * r, a0 = Math.PI * (1 - j / N), a1 = Math.PI * (1 - (j + 1) / N), h0 = Math.sin(a0) * H, h1 = Math.sin(a1) * H;
        const A = at(X((Math.cos(a0) + 1) / 2)), B = at(X((Math.cos(a1) + 1) / 2)), W = w / 2 - 0.3;
        const Q = (q, x, y) => [q.p[0] - q.d[2] * x, y, q.p[2] + q.d[0] * x], ya = A.p[1] - th, yb = B.p[1] - th;
        const la = Math.min(ya, ya - H - 1 + h0), lb = Math.min(yb, yb - H - 1 + h1);
        this.hexa([Q(A, -W, la), Q(A, W, la), Q(B, W, lb), Q(B, -W, lb), Q(A, -W, ya), Q(A, W, ya), Q(B, W, yb), Q(B, -W, yb)], 1);
      }
      for (let q = 1; q <= ties; q++) { const A = at(k * S), B = at((k + 1) * S), y = -th - H - q * (o.tieGap || 18); this.beam(add(A.p, [0, y, 0]), add(B.p, [0, y, 0]), 2.2, 0.8, 3); this.beam(add(A.p, [0, y + 1.6, 0]), add(B.p, [0, y + 1.6, 0]), 0.3, 0.3, 3); }
    }
    return this;
  }
  // lined round tunnel: carves the hill and puts an arched lining with a stone portal
  tunnel(pts, r = 8, { lining = true, floor = -4.2, sides = 18, deck = true, portal = true, w } = {}) {
    const s = sampleRoute(pts, 9); this.bore(pts, r + 1.4, 1.5, 1);
    const fr = s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], d = nrm(sub(b, a)), R = nrm(cross(d, Math.abs(d[1]) > 0.98 ? [1, 0, 0] : [0, 1, 0])); return { p, d, R, U: cross(R, d) }; });
    const P = (f, a, q) => add(add(f.p, f.R, Math.cos(a) * q), f.U, Math.sin(a) * q);
    if (lining) for (let i = 0; i < fr.length - 1; i++) for (let k = 0; k < sides; k++) { const a = k / sides * 6.28319, b = (k + 1) / sides * 6.28319, dark = 1 - 0.45 * smooth(0, 30, Math.min(s[i].s, s.at(-1).s - s[i].s)); this.face([P(fr[i], a, r), P(fr[i], b, r), P(fr[i + 1], b, r), P(fr[i + 1], a, r)], 4, dark); }
    if (portal) for (const f of [fr[0], fr.at(-1)]) { const g = f === fr[0] ? -1 : 1; for (let k = 0; k < sides; k++) { const a = k / sides * 6.28319, b = (k + 1) / sides * 6.28319, o = add(f.p, f.d, g * 2), A = { ...f, p: o }, B = { ...f, p: add(f.p, f.d, -g * 1) }; this.hexa([P(A, a, r), P(A, b, r), P(B, b, r), P(B, a, r), P(A, a, r + 1.9), P(A, b, r + 1.9), P(B, b, r + 1.9), P(B, a, r + 1.9)], 6); } }
    if (deck) this.deck(s.map(p => [p[0], p[1] + floor, p[2]]), { rail: false, kerb: true, w: w || 2 * Math.sqrt(r * r - floor * floor) - 0.6, th: 1 });
    return this;
  }
  pillar(x, z, w, y0, y1, yaw = 0, mat = 1) { this.box([x, (y0 + y1) / 2, z], [w, y1 - y0, w], yaw, mat); this.box([x, y1 - 0.8, z], [w + 1.2, 1.6, w + 1.2], yaw, 6); return this; }
  // wall with a rectangular or round opening. c = centre of the opening, yaw = facing
  gate(c, yaw, { w = 60, h = 40, d = 4, hole = 9, round = true, mat = 1, down = h / 2 } = {}) {
    const co = Math.cos(yaw), si = Math.sin(yaw), P = (x, y, z) => [c[0] + x * co + z * si, c[1] + y, c[2] - x * si + z * co], N = round ? 20 : 4;
    const R = a => { if (round) return [Math.cos(a) * hole, Math.sin(a) * hole]; const q = [[1, 1], [-1, 1], [-1, -1], [1, -1]][Math.round((a - Math.PI / 4) / (Math.PI / 2)) & 3]; return [q[0] * hole, q[1] * hole]; };
    const out = a => { const x = Math.cos(a), y = Math.sin(a), t = Math.min(w / 2 / Math.abs(x || 1e-6), (y > 0 ? h - down : down) / Math.abs(y || 1e-6)); return [x * t, y * t]; };
    const an = []; for (let i = 0; i < N; i++) an.push(Math.PI / 4 + i / N * Math.PI * 2);
    if (round) for (const q of [Math.atan2(h - down, w / 2), Math.atan2(h - down, -w / 2), Math.atan2(-down, -w / 2), Math.atan2(-down, w / 2)]) an.push((q + 6.28318) % 6.28318); else { an.length = 0; for (let i = 0; i < 4; i++) an.push(Math.PI / 4 + i * Math.PI / 2); }
    if (!round) { const H = hole, t = h - down; for (const [x0, x1, y0, y1] of [[-w / 2, -H, -down, t], [H, w / 2, -down, t], [-H, H, H, t], [-H, H, -down, -H]]) if (y1 > y0) this.hexa([P(x0, y0, -d / 2), P(x1, y0, -d / 2), P(x1, y0, d / 2), P(x0, y0, d / 2), P(x0, y1, -d / 2), P(x1, y1, -d / 2), P(x1, y1, d / 2), P(x0, y1, d / 2)], mat); }
    else { an.sort((a, b) => a - b); for (let i = 0; i < an.length; i++) { const a = an[i], b = an[(i + 1) % an.length] + (i === an.length - 1 ? 6.28319 : 0); if (b - a < 1e-3) continue; const A = R(a), B = R(b), C = out(b), D = out(a); this.hexa([P(...A, -d / 2), P(...A, d / 2), P(...B, d / 2), P(...B, -d / 2), P(...D, -d / 2), P(...D, d / 2), P(...C, d / 2), P(...C, -d / 2)], mat); } }
    const K = 16; if (round) for (let i = 0; i < K; i++) { const a = i / K * 6.28319, b = (i + 1) / K * 6.28319, z = d / 2 + 0.4, q = (r, t, s) => P(Math.cos(t) * r, Math.sin(t) * r, s); this.hexa([q(hole - 0.2, a, -z), q(hole - 0.2, a, z), q(hole - 0.2, b, z), q(hole - 0.2, b, -z), q(hole + 1.2, a, -z), q(hole + 1.2, a, z), q(hole + 1.2, b, z), q(hole + 1.2, b, -z)], this.gateMat ?? 6); }
    return this;
  }
  pipe(pts, r, mat = 3, { sides = 14, step = 8, ribs = true } = {}) { // hollow, both ends open, solid wall
    const s = sampleRoute(pts, step), fr = s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], d = nrm(sub(b, a)); return { p, d }; });
    let R0 = nrm(cross(fr[0].d, Math.abs(fr[0].d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])); for (const f of fr) { const k = R0[0] * f.d[0] + R0[1] * f.d[1] + R0[2] * f.d[2]; R0 = nrm(add(R0, f.d, -k)); f.R = R0; f.U = cross(R0, f.d); }
    const P = (f, a, q) => add(add(f.p, f.R, Math.cos(a) * q), f.U, Math.sin(a) * q);
    for (let i = 0; i < fr.length - 1; i++) for (let k = 0; k < sides; k++) { const a = k / sides * 6.28319, b = (k + 1) / sides * 6.28319; this.face([P(fr[i], a, r), P(fr[i], b, r), P(fr[i + 1], b, r), P(fr[i + 1], a, r)], 4, 0.7); this.face([P(fr[i], a, r + 0.6), P(fr[i + 1], a, r + 0.6), P(fr[i + 1], b, r + 0.6), P(fr[i], b, r + 0.6)], mat); }
    fr.forEach((f, i) => { if (i === 0 || i === fr.length - 1 || (ribs && i % 3 === 0)) for (let k = 0; k < sides; k++) { const a = k / sides * 6.28319, b = (k + 1) / sides * 6.28319, A = { ...f, p: add(f.p, f.d, -0.5) }, B = { ...f, p: add(f.p, f.d, 0.5) }; this.hexa([P(A, a, r - 0.05), P(A, b, r - 0.05), P(B, b, r - 0.05), P(B, a, r - 0.05), P(A, a, r + 1.3), P(A, b, r + 1.3), P(B, b, r + 1.3), P(B, a, r + 1.3)], i === 0 || i === fr.length - 1 ? 7 : mat); } });
    return this;
  }
  // tapered round column between two points, and a rough ball
  cyl(a, b, ra, rb, mat, n = 8, caps = true) {
    const d = nrm(sub(b, a)), R = nrm(cross(d, Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0])), U = cross(R, d), P = (o, t, r) => add(add(o, R, Math.cos(t) * r), U, Math.sin(t) * r), A = i => i / n * 6.28319;
    for (let i = 0; i < n; i++) this.face([P(a, A(i), ra), P(a, A(i + 1), ra), P(b, A(i + 1), rb), P(b, A(i), rb)], mat, 0.9);
    if (caps) for (const [o, r] of [[a, ra], [b, rb]]) this.face(Array.from({ length: n }, (_, i) => P(o, A(i), r)), mat, 0.9); return this;
  }
  ball(c, r, mat, h = r, seed = 0, n = 8, m = 5) {
    const P = (i, j) => { const u = i % n / n * 6.28319, v = j / m * Math.PI, k = 1 + (j % m ? noise3(Math.cos(u) * 2 + seed, v * 2, Math.sin(u) * 2) * 0.35 : 0); return [c[0] + Math.cos(u) * Math.sin(v) * r * k, c[1] + Math.cos(v) * h * k, c[2] + Math.sin(u) * Math.sin(v) * r * k]; };
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)]; this.face(j === 0 ? q.slice(0, 3) : j === m - 1 ? [q[0], q[1], q[3]] : q, mat, 0.6 + 0.4 * (1 - j / m)); } return this;
  }
  water(y, box = null, c = 5) { this.waters.push({ y, box, c }); return this; }
  buildWater() {
    for (const w of this.waters) {
      const [x0, z0, x1, z1] = w.box || [this.min[0], this.min[2], this.max[0], this.max[2]], c = w.c, X = Math.ceil((x1 - x0) / c), Z = Math.ceil((z1 - z0) / c), D = new Float32Array((X + 1) * (Z + 1));
      for (let z = 0; z <= Z; z++) for (let x = 0; x <= X; x++) { const p = [x0 + x * c, w.y, z0 + z * c]; this.near = this.ops.filter(o => p[0] > o.box[0][0] && p[0] < o.box[1][0] && p[2] > o.box[0][2] && p[2] < o.box[1][2]); D[x + z * (X + 1)] = this.field(p, this.col(p[0], p[2])); }
      const map = new Map(), vtx = (x, z) => { const k = x + z * (X + 1); if (!map.has(k)) { map.set(k, this.v.length / 3); this.v.push(x0 + x * c, w.y, z0 + z * c); this.n.push(0, 1, 0); this.m.push(5, clamp(128 + D[k] * 8, 0, 255), 0, 255); } return map.get(k); };
      for (let z = 0; z < Z; z++) for (let x = 0; x < X; x++) { const q = [D[x + z * (X + 1)], D[x + 1 + z * (X + 1)], D[x + (z + 1) * (X + 1)], D[x + 1 + (z + 1) * (X + 1)]]; if (Math.max(...q) < -0.3) continue; const a = vtx(x, z), b = vtx(x + 1, z), d = vtx(x, z + 1), e = vtx(x + 1, z + 1); this.i.push(a, d, b, b, d, e); }
    }
  }
  write(file) {
    const origin = this.min.map((v, k) => (v + this.max[k]) / 2), room = Math.max(...this.max.map((v, k) => v - this.min[k])) / 2 + 60, ext = this.v.reduce((m, v, i) => Math.max(m, Math.abs(v - origin[i % 3])), room), scale = ext / 32000; if (ext > room) console.log(this.id, `reaches ${Math.round(ext - room)} m past its box`); // corners are 16 bit numbers: one outside would come back on the far side of the level
    const V = this.v.length / 3, big = V > 65535, bufs = []; let off = 0; const put = b => { bufs.push(b); off += b.length; const p = (4 - off % 4) % 4; if (p) { bufs.push(Buffer.alloc(p)); off += p; } };
    const groups = [{ name: 'solid', v: V, i: this.i.length, scale, origin }];
    const S = this.start || {}, a = this.route[0], b = this.route[3], sp = S.p || a.slice(0, 3), yaw = S.yaw ?? Math.atan2(-(b[0] - a[0]), -(b[2] - a[2]));
    const Lr = this.route.length_m, nCp = Math.max(1, Math.round(Lr / 330)), cps = this.checkpoints || Array.from({ length: nCp }, (_, i) => i / nCp * Lr);
    const e = this.route.at(-1);
    const meta = { id: this.id, name: this.name, theme: this.theme, path: this.path, start: { p: sp, yaw, pitch: S.pitch ?? Math.asin(clamp((b[1] - a[1]) / Math.max(1, len(sub(b, a))), -0.9, 0.9)) }, target: { p: e.slice(0, 3), r: 8, yaw: this.targetYaw || 0, kind: this.target || 'tank' }, checkpoints: cps, ceil: this.ceil, range: this.range, movers: this.movers, arena: this.arena, doors: this.doors, lamps: this.lamps, groups, length: Math.round(Lr), box: [this.min, this.max] };
    const j = Buffer.from(JSON.stringify(meta)), h = Buffer.alloc(4); h.writeUInt32LE(j.length); put(Buffer.concat([h, j]));
    const P = new Int16Array(this.v.length); for (let i = 0; i < P.length; i++) P[i] = Math.round((this.v[i] - origin[i % 3]) / scale); put(Buffer.from(P.buffer));
    const N = new Int8Array(V * 4); for (let i = 0; i < V; i++) for (let k = 0; k < 3; k++) N[i * 4 + k] = clamp(Math.round(this.n[i * 3 + k] * 127), -127, 127); put(Buffer.from(N.buffer));
    put(Buffer.from(Uint8Array.from(this.m.map(v => clamp(Math.round(v), 0, 255)))));
    const I = big ? Uint32Array.from(this.i) : Uint16Array.from(this.i); put(Buffer.from(I.buffer));
    const raw = Buffer.concat(bufs), gz = zlib.gzipSync(raw, { level: 9 }); fs.writeFileSync(file, gz);
    return { verts: V, tris: this.i.length / 3, kb: Math.round(gz.length / 1024), len: Math.round(Lr) };
  }
}
export const ready = MeshoptSimplifier.ready;
