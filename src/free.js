// Freestyle: what is different on an open map. No route and no finish: tanks that come back, hoops, and edges that push back softly.
// Everything about a map comes from meta.arena in its level file. No rendering, no DOM, so the Node tests run it too.
import { Vector3 } from 'three';
import { moverBoxes } from './movers.js';

export const BACK = 8; // seconds until a tank stands there again
const REACH = 5.2, SHOT = ['', 'EASY SHOT', 'HARD SHOT', 'INSANE SHOT'], _a = new Vector3(), _b = new Vector3(), dot = (v, q) => v[0] * q[0] + v[1] * q[1] + v[2] * q[2];

export class Free {
  constructor(sim) {
    this.s = sim; const A = sim.meta.arena; this.box = A.box; this.kill = A.kill ?? -1e9; this.starts = A.starts; this.was = new Vector3(); this.prev = null;
    this.rings = A.rings.map(r => ({ name: r.name, r: r.r, c: new Vector3(...r.c), n: new Vector3(...r.n) }));
    this.targets = A.targets.map((t, i) => {
      const q = { ...t, i, back: 0, at: new Vector3(...t.p), axes: null };
      if (t.mover !== undefined) { const b = moverBoxes(sim.meta.movers[t.mover], 0)[0], d = t.p.map((v, k) => v - b.c[k]); q.off = b.q.map(x => dot(d, x)); } return q;
    });
  }
  // where a tank is at time t: some stand on things that move
  place(q, t) {
    if (q.off) { const b = moverBoxes(this.s.meta.movers[q.mover], t)[0]; if (!b) return q.at.set(0, -1e4, 0); q.at.set(...b.c); b.q.forEach((x, k) => { q.at.x += x[0] * q.off[k]; q.at.y += x[1] * q.off[k]; q.at.z += x[2] * q.off[k]; }); q.axes = b.q; } return q.at;
  }
  alive(q) { return q.back <= this.s.time; }
  mark() { this.was.copy(this.s.pos); }
  // after every step of the flight, mark() is called before it
  step(dt) {
    const s = this.s, p = s.pos, v = s.vel; let out = 0; if (p.y < this.kill) return s.crash('kill');
    for (const [k, i] of [['x', 0], ['y', 1], ['z', 2]]) for (const g of [1, -1]) {
      const d = g > 0 ? p[k] - this.box[1][i] : this.box[0][i] - p[k]; if (d <= 0) continue; // like flying into ever denser wind
      out = Math.max(out, d); v[k] -= g * (Math.min(110, 30 + d * 2.2) + Math.max(0, v[k] * g) * 1.6) * dt;
    }
    this.out = out > 6;
    if (!s.landed) for (const r of this.rings) {
      const a = _b.copy(this.was).sub(r.c).dot(r.n), b = _b.copy(p).sub(r.c).dot(r.n); if (a * b > 0 || a === b || Math.abs(a) > 4) continue;
      if (_b.copy(this.was).addScaledVector(_a.copy(p).sub(this.was), a / (a - b)).distanceTo(r.c) < r.r) { s.tricks.pay(r.name || (r.r < 8 ? 'NEEDLE' : r.r < 10 ? 'TIGHT RING' : 'RING'), r.r < 8 ? 130 : r.r < 10 ? 80 : 45); s.emit('ring'); }
    }
    for (const q of this.targets) if (this.alive(q)) { const t = this.place(q, s.time); if (Math.abs(p.x - t.x) < REACH && p.distanceTo(t) < REACH && p.y > t.y - 1.9) return this.hit(q); }
  }
  // a tank finishes the combo and pays it out
  hit(q) {
    const s = this.s, T = s.tricks; s.flush(); const c0 = T.combo && s.time - T.combo.t <= T.window ? T.combo.pts : 0;
    T.pay(SHOT[q.level], q.pts); T.tank(); if (s.vel.length() > 55) T.pay('FULL SEND', 120); if (s.time - s.lastTurn < 0.6) T.pay('LAST SECOND', 100);
    const shot = Math.round(T.combo.pts - c0); q.back = s.time + BACK; s.state = 'done'; s.thrusting = false; T.bank(); s.emit('target', { i: q.i, shot });
  }
  // landed somewhere else: that is where it goes on from, but the place before is kept for another try
  landed(spot, yaw, barrel) { if (spot.distanceTo(this.s.pos) > 12) this.prev = { spot: spot.clone(), yaw, barrel }; }
  // once more from where this flight began
  again() {
    const s = this.s, q = s.landed && this.prev; if (q) { s.spot.copy(q.spot); s.spotYaw = q.yaw; s.barrel = q.barrel; this.prev = null; } s.tricks.lost(); s.respawn();
  }
  // from another start place
  from(start) { const s = this.s; s.meta = { ...s.meta, start }; this.prev = null; s.tricks.lost(); s.home(_a.set(...start.p), start.yaw); s.barrel = true; s.respawn(); }
}
