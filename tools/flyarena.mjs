// node tools/flyarena.mjs <id> [-v] [--hoop=n] [--tank=name [--from=x,y,z,yaw] [--via=x,y,z/x,y,z...]]: flies a freestyle map with the game's physics and a player's inputs: from the nearest start to every tank, and through every hoop
import { Vector3 } from 'three';
import { load } from './bot.mjs';
import { makePilot } from './pilot.mjs';
import { Sim, DT } from '../src/sim.js';
import { sampleRoute, nearest } from '../src/route.js';

const V = p => new Vector3(...p), arg = process.argv.slice(2), id = arg.find(a => a[0] !== '-'), { meta, world } = load(id), A = meta.arena, S = 6, KILL = A.kill ?? -1e9, memo = new Map();
const room = p => { const k = p.join(); let d = memo.get(k); if (d === undefined) { const c = world.closest(V(p), 16); memo.set(k, d = Math.min(p[1] - KILL - 6, c ? c.distance : 16)); } return d; };
const DIR = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) DIR.push([x, y, z, Math.hypot(x, y, z) * S]);
const free = (a, b, r) => { const n = Math.ceil(Math.hypot(...a.map((v, i) => b[i] - v)) / 3); for (let i = 0; i <= n; i++) { const p = V(a).lerp(V(b), i / n), c = world.closest(p, r); if (c || p.y < KILL + 8) return false; } return !world.ray(V(a), V(b).sub(V(a)).normalize(), V(a).distanceTo(V(b))); };
// shortest way through a grid, keeping away from walls
function way(a, b) {
  const g0 = a.map(v => Math.round(v / S) * S), G = new Map([[g0.join(), 0]]), from = new Map(), Q = [], h = p => Math.hypot(...p.map((v, i) => v - b[i]));
  const push = (f, p) => { let i = Q.push([f, p]) - 1; while (i) { const j = (i - 1) >> 1; if (Q[j][0] <= Q[i][0]) break; [Q[i], Q[j]] = [Q[j], Q[i]]; i = j; } };
  const pop = () => { const r = Q[0], l = Q.pop(); if (Q.length) { Q[0] = l; for (let i = 0; ;) { let m = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < Q.length && Q[c][0] < Q[m][0]) m = c; if (m === i) break; [Q[i], Q[m]] = [Q[m], Q[i]]; i = m; } } return r[1]; };
  push(0, g0); let n = 0; const shut = new Set();
  while (Q.length && n++ < 900000) {
    const p = pop(), k = p.join(); if (shut.has(k)) continue; shut.add(k);
    if (h(p) < S * 1.2) { let out = [b], q = k; while (q) { out.unshift(q.split(',').map(Number)); q = from.get(q); } out[0] = a; for (let i = 0; i < out.length - 2;) { let j = Math.min(out.length - 1, i + 14); while (j > i + 1 && !free(out[i], out[j], 6)) j--; out.splice(i + 1, j - i - 1); i++; } return out; }
    for (const [x, y, z, l] of DIR) { const q = [p[0] + x * S, p[1] + y * S, p[2] + z * S], e = q.join(); if (shut.has(e)) continue; const r = room(q), end = Math.min(h(q), Math.hypot(...q.map((v, i) => v - a[i]))); if (r < (end < 16 ? 2.5 : 5)) continue; const g = G.get(k) + l * (1 + Math.max(0, 11 - r) * 0.35); if (g < (G.get(e) ?? 1e9)) { G.set(e, g); from.set(e, k); push(g + h(q), q); } }
  }
}
function fly(start, legs, done, cruise) {
  const sim = new Sim(world, { ...meta, start }); sim.home(V(start.p), start.yaw); sim.barrel = true; const up = sim.pos.clone().addScaledVector(sim.nose, 34).toArray(); let pts = [start.p, up], at = up;
  for (const l of legs) { if (l.straight) { pts.push(l.p); at = l.p; continue; } const w = way(at, l.p); if (!w) return { no: 'no way' }; pts.push(...w.slice(1)); at = l.p; }
  sim.route = sampleRoute(pts); sim.target.set(...at); const pilot = makePilot(sim, 1, { cruise, push: 0.4, min: 6 }), out = { crash: '' };
  while (sim.tick < 100 / DT) { const u = done.move?.(sim); if (u) sim.target.copy(u); sim.step(pilot()); const q = nearest(sim.route, ...sim.pos.toArray(), sim.prog, 12); sim.prog = q.i; sim.progS = sim.route[q.i].s; for (const e of sim.ev.splice(0)) { if (e.type === 'crash') { out.crash = `${e.reason} at ${sim.pos.toArray().map(Math.round)}`; return out; } if (done(e, sim)) return { ok: 1, t: sim.time, top: sim.topSpeed, len: sim.route.length_m }; } }
  out.crash = `time over at ${sim.pos.toArray().map(Math.round)}`; return out;
}
let bad = 0; const log = (n, r) => { if (!r.ok) bad++; if (!r.ok || arg.includes('-v')) console.log(r.ok ? 'ok  ' : 'FAIL', n, r.ok ? `${r.t.toFixed(1)} s, ${Math.round(r.len)} m, top ${Math.round(r.top)} m/s` : r.no || r.crash); };
const best = (p, go) => { let r; for (const s of [...A.starts].sort((a, b) => V(a.p).distanceTo(V(p)) - V(b.p).distanceTo(V(p))).slice(0, 6)) for (const c of [38, 28, 20]) { r = go(s, c); if (r.ok) return r; if (r.no) break; } return r; };
const text = k => (arg.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3), tank = text('tank'), from = text('from').split(',').map(Number); if (from.length === 4) A.starts = [{ p: from.slice(0, 3), yaw: from[3] }];
const via = text('via') ? text('via').split('/').map(q => ({ p: q.split(',').map(Number), straight: 1 })) : [];
const only = +(arg.find(a => /^--hoop=/.test(a)) || '').slice(7) || 0;
if (!only) A.targets.forEach((t, i) => { if (tank && t.name !== tank) return; const done = e => e.type === 'target' && e.i === i; if (t.mover !== undefined) done.move = s => s.free.place(s.free.targets[i], s.time); log(`tank ${t.name}`, best(t.p, (s, c) => fly(s, [...via, { p: [t.p[0], t.p[1] + 4, t.p[2]], straight: via.length }], done, c))); });
A.rings.forEach((r, i) => { if (tank || only && i !== only) return; let off = [0, 0, 0]; const P = k => r.c.map((v, j) => v + r.n[j] * k + off[j]), g = r.n[1] > 0.5 ? -1 : 1, one = g => best(r.c, (s, c) => fly(s, [...via, { p: P(-14 * g), straight: via.length }, { p: P(14 * g), straight: 1 }], (e, sim) => e.type === 'ring' && sim.pos.distanceTo(V(r.c)) < r.r + 4, c)); let q = one(g); if (!q.ok) q = one(-g);
  // something turns in the middle: pass beside it
  for (const o of [[-r.n[2], 0, r.n[0]], [r.n[2], 0, -r.n[0]], [0, 1, 0], [0, -1, 0]]) if (!q.ok) { off = o.map(v => v * r.r * 0.6); q = one(g); if (!q.ok) q = one(-g); }
  log(`hoop ${i} ${r.c}`, q); });
console.log(id, A.targets.length, 'tanks', A.rings.length, 'hoops,', bad ? `${bad} not reached` : 'all flown'); process.exitCode = bad ? 1 : 0;
