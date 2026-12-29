// how far off the prediction of other missiles is on a bad line, with wild flying: node tools/foresee.mjs
import { Vector3 } from 'three';
import { foresee } from '../src/foresee.js';
const F = { thrust: 64, gravity: 25, turn: 4.4, drag: 0.0017 }, DT = 1 / 120, V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
function run(delay, loss, events, guess) {
  const p = V(), v = V(0, 0, -40), nose = V(0, 1, 0), side = V(1, 0, 0), turn = V(), q = []; let on = true, x = 0, next = 0, sent = -1, was = on, last = null, shown = V(), err = V(), old = null; const off = [], jump = [], prev = V(), pv = V();
  for (let t = 0, i = 0; t < 120; t += DT, i++) {
    if (t > next) { next = t + 0.08 + R() * 0.45; on = R() < 0.6; x = [-1, 0, 0, 1][R() * 4 | 0]; if (R() < 0.3) side.set(R() - 0.5, R() - 0.5, R() - 0.5).cross(nose).normalize(); }
    turn.copy(side).multiplyScalar(x * F.turn); if (x) nose.applyAxisAngle(side, x * F.turn * DT).normalize();
    if (on) v.addScaledVector(nose, F.thrust * DT); v.y -= F.gravity * DT; v.multiplyScalar(1 - F.drag * v.length() * DT); p.addScaledVector(v, DT);
    if (t - sent >= 0.05 || events && on !== was && t - sent > 0.015) { sent = t; was = on; if (R() >= loss) q.push({ at: t + delay * (1 + R() * 0.3), t, p: p.clone(), v: v.clone(), nose: nose.clone(), turn: turn.clone(), on, landed: false, a: V() }); }
    for (let k = 0; k < q.length; k++) if (q[k].at <= t) { const m = q.splice(k--, 1)[0]; if (last && m.t <= last.t) continue; if (last) m.a.copy(last.a).lerp(m.v.clone().sub(last.v).divideScalar(m.t - last.t).clampLength(0, 110), 0.6); const s = guess(m, t - m.t, V()); if (last) err.add(guess(last, t - last.t, V())).sub(s); last = m; }
    if (i % 2 || !last) continue; err.multiplyScalar(Math.exp(-2 * DT * 9)); shown.copy(guess(last, t - last.t, V())).add(err); if (t > 1) { off.push(shown.distanceTo(p)); jump.push(shown.clone().sub(prev).sub(p.clone().sub(pv)).length()); } prev.copy(shown); pv.copy(p);
  }
  const pc = a => { a.sort((x, y) => x - y); return [0.5, 0.95, 0.99].map(k => a[a.length * k | 0].toFixed(2)).join(' / '); }; return `off ${pc(off)} m, uneven per frame ${pc(jump)} m`;
}
const before = (m, k, o) => { k = Math.min(k, 0.35); const q = Math.min(k, 0.2); return o.copy(m.p).addScaledVector(m.v, k).addScaledVector(m.a, q * q / 2 + q * (k - q)); }, now = (m, k, o) => foresee(m, F, k, o);
for (const [d, l] of [[0.03, 0], [0.09, 0.02], [0.16, 0.05]]) { console.log(`${d * 1000} ms, ${l * 100}% lost (median / 95% / 99%)`); console.log('  before ', run(d, l, false, before)); console.log('  physics', run(d, l, false, now)); console.log('  physics + report at once on thrust', run(d, l, true, now)); }
