// Drives every trick once through the inputs a player has, in an open world with one floor, and checks that a plain straight flight gives none. node tools/tricks.mjs
import { Vector3 } from 'three';
import { Sim, DT, T } from '../src/sim.js';
const V = (x, y, z) => new Vector3(x, y, z), UP = V(0, 1, 0);
// a floor at y 0, and boxes [centre, half size]
const world = (boxes = []) => ({
  ray(o, d, far) {
    let b = null; if (d.y < 0 && o.y > 0 && -o.y / d.y <= far) b = { distance: -o.y / d.y, normal: UP, mat: 1 };
    for (const [c, h] of boxes) { let a = 0, z = far, n = null; for (const k of 'xyz') { const i = 1 / (d[k] || 1e-9), p = (c[k] - h[k] - o[k]) * i, q = (c[k] + h[k] - o[k]) * i; if (Math.min(p, q) > a) { a = Math.min(p, q); n = V(0, 0, 0); n[k] = -Math.sign(d[k]); } z = Math.min(z, Math.max(p, q)); } if (n && a <= z && (!b || a < b.distance)) b = { distance: a, normal: n, mat: 1 }; }
    if (b) b.point = o.clone().addScaledVector(d, b.distance); return b;
  },
  closest(p, r) { let b = { distance: p.y, point: V(p.x, 0, p.z), normal: UP, mat: 1 }; for (const [c, h] of boxes) { const q = p.clone().clamp(c.clone().sub(h), c.clone().add(h)), l = q.distanceTo(p); if (l < b.distance) b = { distance: l, point: q, normal: UP, mat: 1 }; } return b.distance <= r ? b : null; }
});
const route = []; for (let i = 0; i <= 400; i++) route.push(Object.assign([0, 40, -i * 5], { s: i * 5 }));
function fly({ p = [0, 60, -50], v = [0, 0, -30], nose = [0, 1, 0], boxes, movers = [], prog = 10 }, script) {
  const meta = { route, start: { p: [0, 2, 0], yaw: 0 }, target: { p: [0, 40, -2000] }, checkpoints: [0], movers, ceil: 900, range: 900 }, s = new Sim(world(boxes), meta), out = [];
  s.launch(); s.shot = -9; s.barrel = false; s.landed = false; s.pos.set(...p); s.vel.set(...v); s.nose.set(...nose).normalize(); s.prog = prog; s.ev.length = 0;
  for (const [t, x, y, go] of script) for (let i = 0; i < t / DT && s.state === 'fly'; i++) { s.step(typeof x === 'function' ? x(s, i * DT) : { x, y, go }); for (const e of s.ev.splice(0)) if (e.type === 'style') out.push(`${e.name} ${e.pts}${e.mult > 1 ? ` x${e.mult}` : ''}`); else if (e.type === 'crash') out.push('CRASH ' + e.reason); }
  return { out, s };
}
const full = Math.PI * 2 / T.turn + 0.02, tests = {
  'plain straight flight': [{}, [[8, s => ({ go: s.vel.y < 0 })]], []],
  'front flip': [{ v: [0, 30, -30] }, [[full, 0, -1], [0.5, 0, 0]], ['FRONT FLIP']],
  'back flip': [{ v: [0, 30, -30] }, [[full, 0, 1], [0.5, 0, 0]], ['BACK FLIP']],
  'side flip': [{ v: [0, 30, -30] }, [[full, 1, 0], [0.5, 0, 0]], ['SIDE FLIP']],
  'side flip, unsteady thumb': [{ v: [0, 40, -30] }, [[full * 1.6, (s, t) => ({ x: -0.75, y: 0.25 * Math.sin(t * 9) })]], ['SIDE FLIP']],
  'triple back flip': [{ v: [0, 55, -30] }, [[full * 3, 0, 1]], ['BACK FLIP', 'DOUBLE BACK FLIP', 'TRIPLE BACK FLIP']],
  'most of a flip, then back': [{ v: [0, 30, -30] }, [[full * 0.8, 0, 1], [full * 0.8, 0, -1]], []],
  corkscrew: [{ v: [0, 25, -30] }, [[0.3, 1, 0], [0.3, 0, 1], [0.3, -1, 0], [0.3, 0, -1], [0.3, 1, 0]], ['CORKSCREW']],
  reversal: [{ v: [0, 15, -32], nose: [0, 0.3, 1] }, [[1.1, 0, 0, true]], ['REVERSAL']],
  backwards: [{ v: [0, 20, -32], nose: [0, 0.2, 1] }, [[1.4, 0, 0], [0.4, 0, -1]], ['BACKWARDS']],
  sideways: [{ v: [0, 20, -32], nose: [1, 0.1, 0] }, [[1.3, 0, 0], [0.4, -1, 0]], ['SIDEWAYS']],
  glide: [{ v: [0, 25, -30] }, [[0.1, 0, 0, true], [2.6, 0, 0], [0.2, 0, 0, true]], ['GLIDE']],
  'saved it': [{ p: [0, 22, -50], v: [0, -26, -5] }, [[0.2, 0, 0], [1.2, 0, 0, true]], ['SAVED IT']],
  'near miss': [{ v: [0, 5, -45], boxes: [[V(3.5, 60, -80), V(1, 30, 1)]] }, [[1.6, 0, 0]], ['NEAR MISS']],
  skim: [{ v: [0, 5, -45], boxes: [[V(6, 60, -130), V(1, 30, 50)]] }, [[4, s => ({ go: s.vel.y < 0 })]], ['SKIM']],
  traffic: [{ v: [0, 5, -40], movers: [{ type: 'train', a: [5.5, 58, -300], b: [5.5, 58, 300], cars: 2, len: 12, speed: 40, w: 4, h: 4, phase: 0.33 }] }, [[3, 0, 0]], ['TRAFFIC']],
  'tail first': [{ p: [0, 40, -1960], v: [0, 16, -30], nose: [0, 0, 1], prog: 390 }, [[2, 0, 0]], ['TAIL FIRST', 'DIRECT HIT', 'CLEAN RUN']],
  'flip and hit': [{ p: [0, 32, -1947], v: [0, 27, -30], prog: 388 }, [[2, (s, t) => ({ y: t < full ? 1 : 0 })]], ['BACK FLIP', 'FLIP AND HIT']],
  'combo of three': [{ p: [0, 160, -50], v: [0, 40, -35] }, [[full, 0, 1], [0.4, 0, 0], [full, 1, 0], [0.4, 0, 0], [full, 0, -1]], ['BACK FLIP', 'SIDE FLIP', 'FRONT FLIP']],
  'the same flip four times': [{ p: [0, 200, -50], v: [0, 60, -30] }, [0, 1, 2, 3].flatMap(() => [[full, 0, 1], [0.4, 0, 0]]), ['BACK FLIP']]
};
let bad = 0;
for (const [n, [o, script, want]] of Object.entries(tests)) { const { out, s } = fly(o, script), names = out.map(x => x.replace(/ \d+( x[\d.]+)?$/, '')), ok = want.length ? want.every(w => names.includes(w)) : !out.length; if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', n.padEnd(27), out.join(', '), s.tricks.bestCombo ? JSON.stringify(s.tricks.bestCombo) : ''); }
{ const { s } = fly({}, [[0.5, 0, 0]]); for (const d of [12, 7, 4, 3.4, 5, 9]) s.tricks.player(1, d, 50); const e = s.ev.find(x => x.name === 'BUZZED'); if (!e) bad++; console.log(e ? 'ok  ' : 'BAD ', 'past another player'.padEnd(27), e?.name, e?.pts); }
process.exitCode = bad ? 1 : 0;
