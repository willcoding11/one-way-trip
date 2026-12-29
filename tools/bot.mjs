// Flies levels with the real simulation through the same inputs a player has. node tools/bot.mjs [id] [-v]
import fs from 'node:fs'; import zlib from 'node:zlib';
import { parseLevel, World } from '../src/world.js';
import { Sim, DT } from '../src/sim.js';
import { at, nearest } from '../src/route.js';
import { moverBoxes } from '../src/movers.js';
import { Vector3 } from 'three';
export const load = id => { const b = zlib.gunzipSync(fs.readFileSync(new URL(`../assets/levels/${id}.bin`, import.meta.url))); const { meta, geos } = parseLevel(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); return { meta, world: new World(geos.solid) }; };
const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
// skill: 0 cruises, 1 boosts wherever it safely can
export function makePilot(sim, skill = 1) {
  const R = sim.route, end = R.at(-1).s;
  let off = [0, 0], pick = 0; const V = new Vector3(), OFF = [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4], [5, 4], [-5, 4], [5, -4], [-5, -4], [0, 9]];
  const cost = (o, s, sp) => {
    let c = Math.hypot(...o) * 0.1 + Math.hypot(o[0] - off[0], o[1] - off[1]) * 0.12;
    for (let t = 0.12; t < 1.5; t += 0.03) {
      const q = at(R, Math.min(end, s + sp * t)), l = Math.hypot(q.d[0], q.d[2]) || 1, k = Math.min(1, t / 0.45);
      V.set(q.p[0] - q.d[2] / l * o[0] * k, q.p[1] + o[1] * k, q.p[2] + q.d[0] / l * o[0] * k);
      for (const m of sim.meta.movers) for (const b of moverBoxes(m, sim.time + t)) { const d = V.toArray().map((x, i) => x - b.c[i]); if (Math.abs(d[0]) + Math.abs(d[2]) > 40) continue; let g = -9; for (let i = 0; i < 3; i++) g = Math.max(g, Math.abs(d[0] * b.q[i][0] + d[1] * b.q[i][1] + d[2] * b.q[i][2]) - b.h[i]); if (g < 2.2) c += (2.2 - g) * 0.6; }
      if (o[0] || o[1]) { const w = sim.world.closest(V, 2.2); if (w) c += (2.2 - w.distance) * 0.6; }
    }
    return c;
  };
  return () => {
    if (sim.state === 'ready') sim.launch();
    const p = sim.pos, v = sim.vel, sp = v.length(), n = nearest(R, p.x, p.y, p.z, sim.prog, 40), s = R[n.i].s;
    if (sim.meta.movers.length && pick++ % 8 === 0) off = OFF.map(o => [cost(o, s, sp), o]).sort((a, b) => a[0] - b[0])[0][1]; if (end - s < 70) off = [0, 0];
    const Q = at(R, Math.min(end, s + 9 + sp * 0.3)), hl = Math.hypot(Q.d[0], Q.d[2]) || 1, q = [Q.p[0] - Q.d[2] / hl * off[0], Q.p[1] + off[1], Q.p[2] + Q.d[0] / hl * off[0]], D = [q[0] - p.x, q[1] - p.y, q[2] - p.z], L = Math.hypot(...D) || 1;
    // sharpest bend coming up decides the speed
    let vmax = 200; const w0 = at(R, Math.min(end, s + 2)).d;
    for (let d = 8; d < 30 + sp * 1.25; d += 8) {
      const a = at(R, Math.min(end, s + d)).d, b = at(R, Math.min(end, s + d + 16)).d, ang = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), k = ang / 16;
      const vb = Math.sqrt((skill ? 62 : 44) / Math.max(k, 1e-4)); vmax = Math.min(vmax, Math.sqrt(vb * vb + 2 * 24 * d));
    }
    vmax = Math.max(26, vmax);
    const a = D.map((x, i) => x / L + (x / L - [v.x, v.y, v.z][i] / Math.max(sp, 12)) * 0.9); const al = Math.hypot(...a);
    const yaw = Math.atan2(-a[0], -a[2]), pit = Math.asin(Math.max(-0.98, Math.min(0.98, a[1] / al)));
    const lim = 5 * DT, dy = Math.max(-lim, Math.min(lim, wrap(yaw - sim.yaw) * 0.12)), dp = Math.max(-lim, Math.min(lim, (pit - sim.pitch) * 0.12));
    return { sx: 0, sy: 0, dyaw: -dy, dpitch: dp, thrust: sp < vmax || n.d > 6, boost: skill > 0 && sp < vmax * 0.8 && sim.fuel > 0.05 && (sim.boosting || sim.fuel > 0.6), brake: sp > vmax * 1.25 };
  };
}
export function run(id, skill = 1, verbose = false) {
  const { meta, world } = load(id), sim = new Sim(world, meta), pilot = makePilot(sim, skill); let dead = 0; const crashes = [], trace = [];
  while (sim.time < 120 && sim.state !== 'done') {
    sim.step(pilot());
    if (sim.tick % 6 === 0) trace.push([sim.pos.x, sim.pos.y, sim.pos.z, sim.vel.length()]);
    for (const e of sim.ev.splice(0)) { if (e.type === 'crash') crashes.push(`${e.reason}@${sim.pos.toArray().map(Math.round)} t${sim.time.toFixed(1)} v${Math.round(e.speed)}`); if (verbose && !['bump', 'style'].includes(e.type)) console.log(sim.time.toFixed(2), e.type, e.reason || ''); }
    if (sim.state === 'dead' && ++dead > 0.7 / DT) { dead = 0; if (crashes.length > 8) break; sim.respawn(); }
  }
  return { id, done: sim.state === 'done', time: +sim.time.toFixed(2), crashes, style: sim.style, top: Math.round(sim.topSpeed), avg: Math.round(meta.length / sim.time), log: sim.log, trace, len: meta.length };
}
if (process.argv[1]?.endsWith('bot.mjs')) {
  const only = process.argv.slice(2).filter(a => a[0] !== '-'), ids = only.length ? only : fs.readdirSync(new URL('../assets/levels/', import.meta.url)).filter(f => f.endsWith('.bin')).map(f => f.slice(0, -4));
  for (const id of ids) for (const k of [0, 1]) { const r = run(id, k, process.argv.includes('-v')); console.log(id.padEnd(16), 'skill', k, r.done ? 'OK  ' : 'FAIL', r.time, 's  len', r.len, 'avg', r.avg, 'top', r.top, 'style', r.style, 'crashes', r.crashes.length, r.crashes.slice(0, 4).join(' | ')); }
}
