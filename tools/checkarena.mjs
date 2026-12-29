// node tools/checkarena.mjs [id…]: is every start place, tank and hoop of a freestyle map where it should be, and can each be reached through the air?
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Vector3 } from 'three';
import { parseLevel, World } from '../src/world.js';
import { Sim } from '../src/sim.js';
import { ARENAS } from '../src/data.js';

const V = (x, y, z) => new Vector3(x, y, z), DOWN = V(0, -1, 0), UP = V(0, 1, 0); let bad = 0;
const load = id => { let b = fs.readFileSync(new URL(`../assets/levels/${id}.bin`, import.meta.url)); if (b[0] === 31 && b[1] === 139) b = gunzipSync(b); return parseLevel(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : ARENAS.map(a => a.id)) {
  const { meta, geos } = load(id), W = new World(Object.values(geos)[0]), A = meta.arena, sim = new Sim(W, meta), no = (...a) => { bad++; console.log('  !!', ...a); };
  console.log(id, `${W.ix.length / 3} tris, ${A.starts.length} starts, ${A.targets.length} tanks, ${A.rings.length} hoops`);
  const free = p => !W.closest(p, 1.3), dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], S = 4;
  // best first through a grid of S metres
  const reach = (a, b, most = 400000) => {
    const key = p => p.map(Math.round).join(), seen = new Set(), Q = [], h = p => Math.hypot(p[0] - b.x, p[1] - b.y, p[2] - b.z), push = p => { let i = Q.push({ p, h: h(p) }) - 1; while (i) { const j = (i - 1) >> 1; if (Q[j].h <= Q[i].h) break; [Q[i], Q[j]] = [Q[j], Q[i]]; i = j; } };
    const pop = () => { const r = Q[0], l = Q.pop(); if (Q.length) { Q[0] = l; let i = 0; for (;;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < Q.length && Q[c].h < Q[m].h) m = c; if (m === i) break; [Q[i], Q[m]] = [Q[m], Q[i]]; i = m; } } return r; };
    push([a.x, a.y, a.z]); seen.add(key([a.x, a.y, a.z])); let n = 0;
    while (Q.length && n++ < most) { const { p, h: d } = pop(); if (d < 5) return n; for (const e of dirs) { const q = p.map((v, i) => v + e[i] * S), k = key(q); if (seen.has(k)) continue; seen.add(k); if (q.some((v, i) => v < A.box[0][i] || v > A.box[1][i]) || q[1] < (A.kill ?? -1e9)) continue; const w = V(...q), f = V(...p), hit = W.ray(f, V(...e), S + 1); if (!hit && free(w)) push(q); } }
    return 0;
  };
  const from = V(...A.starts[0].p); from.y += 12;
  for (const s of A.starts) {
    const c = Math.cos(s.yaw), k = Math.sin(s.yaw), p = V(...s.p); let low = 1e9, high = -1e9; for (const x of [-9, 0, 9]) for (const z of [-7, 0, 7]) { const h = W.ray(V(p.x + c * x + k * z, p.y + 3, p.z - k * x + c * z), DOWN, 60), y = h ? h.point.y : -1e9; low = Math.min(low, y); high = Math.max(high, y); }
    if (high - low > 0.5 || Math.abs(p.y - 1.45 - high) > 0.6) no('start', s.name, 'not flat or not on the ground', (p.y - high).toFixed(1), (high - low).toFixed(1)); const u = V(-k * 0.89, 0.45, -c * 0.89).normalize(), h = W.ray(p.clone().addScaledVector(UP, 2), u, 200); if (h && h.distance < 70) no('start', s.name, `shot hits something after ${h.distance.toFixed(0)} m`);
    if (s !== A.starts[0] && !reach(from, p.clone().addScaledVector(UP, 6))) no('start', s.name, 'cannot be reached');
  }
  for (const q of sim.free.targets) {
    const p = sim.free.place(q, 0).clone(), c = W.closest(p, 3), g = W.ray(p, DOWN, 8); if (q.mover === undefined && (!g || Math.abs(g.distance - 1.28) > 0.5)) no('tank', q.name, 'stands', g ? g.distance.toFixed(2) : 'nowhere', 'above the ground, should be 1.28'); if (c && c.distance < 0.8) no('tank', q.name, 'in the scenery', c.distance.toFixed(2));
    const up = p.clone().addScaledVector(UP, 3), n = reach(from, up); if (!n) no('tank', q.name, 'cannot be reached'); else console.log(`  tank ${q.name} L${q.level}${q.secret ? ' hidden' : ''} ok, ${n}`);
  }
  A.rings.forEach((r, i) => { const c = V(...r.c), d = W.closest(c, r.r), n = V(...r.n), a = W.ray(c, n, 8), b = W.ray(c, n.clone().negate(), 8); if (d && d.distance < Math.min(3, r.r * 0.5) || a || b) no('hoop', i, r.c.join(), 'blocked', d?.distance.toFixed(1), a?.distance.toFixed(1), b?.distance.toFixed(1)); });
}
if (bad) { console.log(bad, 'problems'); process.exitCode = 1; } else console.log('all fine');
