// Autopilot used by the tests: flies through the same three inputs a player has, one step of the simulation at a time.
import { Vector3 } from 'three';
import { DT, T } from '../src/sim.js';
import { at } from '../src/route.js';
import { moverBoxes } from '../src/movers.js';
// speed limit along the route: what the motor can bend there, and what it can still brake off before the next bend
function plan(route, cruise, push, min = 0) {
  const A = Math.sqrt(T.thrust ** 2 - T.gravity ** 2) * push, n = route.length, v = new Float64Array(n).fill(cruise), K = 4;
  for (let i = 0; i < n; i++) {
    const a = route[Math.max(0, i - K)], b = route[i], c = route[Math.min(n - 1, i + K)], u = [0, 1, 2].map(k => b[k] - a[k]), w = [0, 1, 2].map(k => c[k] - b[k]), lu = Math.hypot(...u), lw = Math.hypot(...w); if (lu < 1 || lw < 1) continue;
    const ang = Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / lu / lw))), k = ang / ((lu + lw) / 2); v[i] = Math.min(cruise, Math.sqrt(A / Math.max(k, 1e-4))); if (w[1] / lw < -0.5) v[i] = Math.min(v[i], cruise * 0.8);
  }
  for (let i = n - 2; i >= 0; i--) { const d = route[i + 1].s - route[i].s, down = Math.max(0, (route[i][1] - route[i + 1][1]) / (d || 1)); v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * d * A * (0.55 - 0.3 * down))); }
  return min ? v.map(x => Math.max(min, x)) : v;
}
// skill 0 is careful, 1 is quick. o: cruise speed and how much of the motor the bends may use, min: never slower than this, so it cannot stop for good where the way turns back
export function makePilot(sim, skill = 1, o = {}) {
  const R = sim.route, v = plan(R, o.cruise ?? (skill ? 46 : 28), o.push ?? (skill ? 0.5 : 0.35), o.min), want = new Vector3(), u = new Vector3(), q = new Vector3(), dead = T.turn * DT * 0.8, end = R.at(-1).s; let go = false, hold = 0, side = 0;
  // something moves through the next stretch at the moment we would be there
  const blocked = (s, sp) => {
    if (!sim.meta.movers.length) return false; const step = 3, reach = Math.min(end - s, Math.max(14, sp * sp / 60 + sp * 0.5 + 8));
    for (let d = 0; d < reach + 34; d += step) { const p = at(R, s + d).p, t = sim.time + d / Math.max(sp, 14); for (const m of sim.meta.movers) for (const dt of [-0.15, 0.1, 0.35]) for (const b of moverBoxes(m, t + dt)) { let g = -9; q.set(p[0] - b.c[0], p[1] - b.c[1], p[2] - b.c[2]); for (let i = 0; i < 3; i++) g = Math.max(g, Math.abs(q.x * b.q[i][0] + q.y * b.q[i][1] + q.z * b.q[i][2]) - b.h[i]); if (g < 2.6) return d; } }
    return false;
  };
  // a stretch under the high water mark: not into it unless it stays dry all the way through
  const flood = (s, sp) => {
    for (const m of sim.meta.movers) if (m.mat === 5) {
      const top = Math.max(m.a[1], m.b[1]) + m.size[1] / 2 + 2.4, wet = p => p[1] < top && [0, 2].every(k => Math.abs(p[k] - m.a[k]) < m.size[k] / 2); let from = -1;
      for (let d = 0; d < 60 || from >= 0; d += 4) { if (s + d > end) break; const p = at(R, s + d).p; if (!wet(p)) { if (from >= 0) break; continue; } if (from < 0) { if (d < 6) break; from = d; } if (moverBoxes(m, sim.time + d / Math.max(sp, (o.cruise ?? (skill ? 46 : 28)) * 0.8) + 0.2)[0].c[1] + m.size[1] / 2 > p[1] - 2.6) return from; }
    }
    return false;
  };
  let bt = 0, bl = false;
  return () => {
    if (sim.state === 'ready') sim.launch(); if (sim.state !== 'fly') return { x: 0, y: 0, go: false };
    const sp = sim.vel.length(), s = sim.progS, far = sim.pos.distanceTo(sim.target), a = at(R, s + 6 + sp * 0.32), c = at(R, s); if (bt-- <= 0) { bt = 6; bl = blocked(s, sp); const f = flood(s, sp); if (f !== false) bl = bl === false ? f : Math.min(bl, f); }
    let lim = v[Math.min(v.length - 1, a.i)]; if (bl !== false) lim = Math.min(lim, Math.sqrt(Math.max(0, bl - 9) * 2 * 22)); // stop short of it
    if (far < 45 && s > end - 90) { want.copy(sim.target).sub(sim.pos).setLength(Math.min(lim, 26)); }
    else { want.set(...a.d).multiplyScalar(lim); q.set(...c.p).sub(sim.pos); u.set(...c.d); q.addScaledVector(u, -q.dot(u)); want.addScaledVector(q, 1.1); if (bl !== false && lim < 4) want.set(...at(R, s).p).sub(sim.pos).multiplyScalar(0.8); }
    want.sub(sim.vel).multiplyScalar(3); want.y += T.gravity;
    const need = want.length(); want.divideScalar(need || 1); u.crossVectors(sim.side, sim.nose);
    const r = want.dot(sim.side), b = want.dot(u), f = want.dot(sim.nose), k = e => f < 0 && Math.abs(e) < dead ? 1 : Math.abs(e) < dead ? 0 : Math.sign(e);
    if (sim.landed) { go = bl === false; return { x: 0, y: 0, go }; }
    go = f > 0.8 && need * f > T.thrust * (go ? 0.25 : 0.55); return { x: Math.abs(r) > Math.abs(b) * 0.15 ? k(r) : 0, y: k(b), go };
  };
}
