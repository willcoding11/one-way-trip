// The light in a cave, worked out once while the map is built: a coarse grid of colours, which part of the cave every spot belongs to, and which parts can be seen from where.
// The look of the map (src/looks/mine-cavern.js) reads it. Runs after buildTerrain(), the rock is taken from its grid.
import { clamp } from './kit.mjs';
const b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');

// lights: [[x, y, z], [r, g, b], power, reach]. zone(p): number below 32. ambient(p, z): [r, g, b] that is there anyway
export function bake(L, { lights, zone, ambient, cell = 14, view = 28, rays = 500 }) {
  const { F, N, min, max, cell: c } = L, id = p => { let i = 0; for (let k = 2; k >= 0; k--) { const v = Math.round((p[k] - min[k]) / c); if (v < 0 || v >= N[k]) return -1; i = i * N[k] + v; } return i; };
  const at = p => { const i = id(p); return i < 0 ? -9 : F[i]; };
  const size = [0, 1, 2].map(k => Math.ceil((max[k] - min[k]) / cell) + 1), [X, Y, Z] = size, T = X * Y * Z, col = new Float32Array(T * 3), open = new Uint8Array(T), zn = new Uint8Array(T), pos = (x, y, z) => [min[0] + x * cell, min[1] + y * cell, min[2] + z * cell];
  const free = (p, d, l) => { for (let s = c; s < l - c; s += c * 1.3) if (at([p[0] + d[0] * s, p[1] + d[1] * s, p[2] + d[2] * s]) < 0) return false; return true; };
  for (let z = 0, i = 0; z < Z; z++) for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++, i++) {
    const p = pos(x, y, z); zn[i] = zone(p); if (at(p) < 1) continue; open[i] = 1; const a = ambient(p, zn[i]); for (let k = 0; k < 3; k++) col[i * 3 + k] = a[k];
    for (const [q, h, pw, r] of lights) {
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d); if (l > r * 3) continue; if (l > 8 && !free(p, d.map(v => v / l), l)) continue;
      const e = l / r, s = pw / (1 + 3 * e * e) * (1 - e / 3); for (let k = 0; k < 3; k++) col[i * 3 + k] += h[k] * s;
    }
  }
  // a little of it goes round corners, and into the rock, so that the surface never reads dark from behind
  const step = [1, -1, X, -X, X * Y, -X * Y], A = new Float32Array(col);
  for (let n = 0; n < 2; n++) { A.set(col); for (let i = 0; i < T; i++) if (open[i]) for (let k = 0; k < 3; k++) { let s = 0, m = 0; for (const d of step) if (open[i + d]) { s += A[(i + d) * 3 + k]; m++; } if (m) col[i * 3 + k] = A[i * 3 + k] * 0.6 + s / m * 0.4; } }
  let o = open; for (let n = 0; n < 3; n++) { const p = new Uint8Array(o); A.set(col); for (let i = 0; i < T; i++) if (!o[i]) { let m = 0; const s = [0, 0, 0]; for (const d of step) if (o[i + d]) { m++; for (let k = 0; k < 3; k++) s[k] += A[(i + d) * 3 + k]; } if (m) { p[i] = 1; for (let k = 0; k < 3; k++) col[i * 3 + k] = s[k] / m; } } o = p; }
  const tex = new Uint8Array(T * 4); for (let i = 0; i < T; i++) { for (let k = 0; k < 3; k++) tex[i * 4 + k] = clamp(Math.round(Math.sqrt(col[i * 3 + k] / 2.5) * 255), 0, 255); tex[i * 4 + 3] = zn[i]; } // the square of it times 2.5 is the light
  const near = q => { let i = 0; for (let k = 2; k >= 0; k--) i = i * size[k] + clamp(Math.round((q[k] - min[k]) / cell), 0, size[k] - 1); return i; };
  // what can be seen: rays in all directions from every open spot of a coarser grid
  const vs = [0, 1, 2].map(k => Math.ceil((max[k] - min[k]) / view) + 1), [A1, B1, C1] = vs, see = new Uint32Array(A1 * B1 * C1), D = Array.from({ length: rays }, (_, i) => { const y = 1 - 2 * (i + 0.5) / rays, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  for (let z = 0, i = 0; z < C1; z++) for (let y = 0; y < B1; y++) for (let x = 0; x < A1; x++, i++) {
    const p = [min[0] + x * view, min[1] + y * view, min[2] + z * view]; if (at(p) < 0) continue; let m = 1 << zone(p);
    for (const d of D) { let q = p; /* everything on the way counts, bridges in the air too */ for (let s = 0; s < 1400; s += Math.max(c, Math.min(12, at(q)))) { q = [p[0] + d[0] * s, p[1] + d[1] * s, p[2] + d[2] * s]; m |= 1 << zn[near(q)]; if (at(q) < 0) break; } }
    see[i] = m >>> 0;
  }
  const wide = new Uint32Array(see); for (let z = 0, i = 0; z < C1; z++) for (let y = 0; y < B1; y++) for (let x = 0; x < A1; x++, i++) { let m = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let e = -1; e < 2; e++) if (x + a >= 0 && x + a < A1 && y + b >= 0 && y + b < B1 && z + e >= 0 && z + e < C1) m |= see[i + a + A1 * (b + B1 * e)]; wide[i] = m; }
  return { min: [...min], cell, size, tex: b64(tex), view, vs, see: b64(wide) };
}
