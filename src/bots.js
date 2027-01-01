// Flying opponents for tag without friends. Same forces as in the flight, but only a point with a nose: a few rays a second instead of a whole simulation.
// Numbers only, so Node can run them too. What a bot reports looks like the report of any other player.
import { Vector3 } from 'three';
import { T as FLIGHT } from './sim.js';
import { launchOf } from './launch.js';
import { lane } from './lanes.js';
const REC = 36; // bytes of a report, as in net.js

// fast: m/s it goes for when it hunts and when it runs. think: seconds between two looks around. see: it runs from somebody closer than that
export const BOT = { hunt: 46, run: 38, think: 0.12, see: 130, home: 260 };
export const BOTS = [{ name: 'Rusty', skin: 'cone' }, { name: 'Fuse', skin: 'hotdog' }, { name: 'Biscuit', skin: 'baguette' }];

const V = (...a) => new Vector3(...a), UP = V(0, 1, 0), STEP = 1 / 60, HULL = 0.9, rnd = (a, b) => a + Math.random() * (b - a);
const d = V(), c = V(), w = V(), ax = V(), best = V(), was = V();

export class Bot {
  constructor(world, meta, slot) { this.w = world; this.meta = meta; this.slot = slot; this.p = V(); this.v = V(); this.nose = V(0, 1, 0); this.turn = V(); this.goal = V(); this.want = V(); this.on = false; this.t = null; this.buf = new ArrayBuffer(REC); this.home(meta.start); this.state = 'ready'; this.sentT = -9; }
  home(s) { const l = lane(this.w, { ...this.meta, start: s }, this.slot); this.s = l; this.p.set(...l.p); this.v.set(0, 0, 0); this.nose.copy(UP); this.goalT = this.thinkT = 0; }
  // out of the launcher
  fire() { const q = launchOf(this.meta.id), k = Math.cos(q.pitch); this.nose.set(-Math.sin(this.s.yaw) * k, Math.sin(q.pitch), -Math.cos(this.s.yaw) * k); this.v.copy(this.nose).multiplyScalar(q.speed); this.p.y += 1; this.state = 'fly'; this.shotT = 0.35; }
  // others: { slot, p, v, fly, safe } of everybody, it: who is it. send: takes the report
  tick(T, others, it, send) {
    if (this.t === null || T - this.t > 1 || T < this.t) this.t = T; if (this.state === 'ready' && T >= 0) { this.t = T; this.fire(); }
    while (this.t < T) { this.t += STEP; if (this.state === 'fly') { if (this.t > this.thinkT) { this.thinkT = this.t + BOT.think; this.look(others, it); } this.step(STEP); } else if (this.state === 'dead' && this.t > this.deadT) this.again(others, it); }
    if (T - this.sentT >= 0.048) { this.sentT = T; send(this.slot, this.report(T)); }
  }
  // the start place furthest from it, or one of those near the others when it is it itself
  again(others, it) { const q = others.find(o => o.slot === it), S = this.meta.arena.starts.filter(s => Math.hypot(s.p[0], s.p[2]) < BOT.home * 1.5), l = S.length ? S : [this.meta.start]; this.home(q && it !== this.slot ? [...l].sort((a, b) => d.set(...b.p).distanceTo(q.p) - c.set(...a.p).distanceTo(q.p))[Math.random() * Math.min(3, l.length) | 0] : l[Math.random() * l.length | 0]); this.fire(); }
  crash() { this.state = 'dead'; this.deadT = this.t + 1.1; this.v.set(0, 0, 0); this.on = false; }
  // where to go next: after somebody, away from it, or from place to place
  look(others, it) {
    let speed = BOT.run; const me = it === this.slot; d.set(0, 0, 0); let q = null, l = 1e9;
    if (me) { for (const o of others) if (o.slot !== this.slot && o.fly) { const k = o.p.distanceTo(this.p) * (o.safe ? 3 : 1) * (o.slot === this.prey ? 0.8 : 1); if (k < l) { l = k; q = o; } } if (q) { this.prey = q.slot; l = q.p.distanceTo(this.p); speed = BOT.hunt; d.copy(q.p).addScaledVector(q.v, Math.min(1.2, l / 60)).sub(this.p).normalize(); } }
    else if ((q = others.find(o => o.slot === it && o.fly))) { l = q.p.distanceTo(this.p); if (l < BOT.see) { d.copy(this.p).sub(q.p).normalize().multiplyScalar(1.5 - l / BOT.see); speed = BOT.run + (1 - l / BOT.see) * 6; } }
    if (!me || !q) { // a place to fly to, a new one from time to time
      if (this.t > this.goalT || this.goal.distanceTo(this.p) < 30) { this.goalT = this.t + rnd(5, 9); const A = this.meta.arena, all = [...A.starts, ...A.targets].filter(s => Math.hypot(s.p[0], s.p[2]) < BOT.home * 1.4), s = all[Math.random() * all.length | 0] || this.meta.start; this.goal.set(...s.p).add(c.set(rnd(-25, 25), rnd(18, 55), rnd(-25, 25))); }
      d.addScaledVector(c.copy(this.goal).sub(this.p).normalize(), 0.7);
    }
    const B = this.meta.arena.box; for (const [i, k] of ['x', 'y', 'z'].entries()) { const lo = (i === 1 ? Math.max(B[0][1], this.meta.arena.kill ?? -1e9) : B[0][i]) + 70, hi = B[1][i] - 70; if (this.p[k] < lo) d[k] += 1.5; else if (this.p[k] > hi) d[k] -= 1.5; }
    if (d.lengthSq() < 0.01) d.copy(UP); d.normalize();
    // the free way that leads there best: straight on, as it flies, or round to one side
    const reach = Math.max(22, this.v.length() * 1.5), yaw = Math.atan2(d.x, d.z), flat = Math.hypot(d.x, d.z); let top = -9;
    for (const [a, e] of [[0, 0], [0.6, 0.1], [-0.6, 0.1], [1.4, 0.2], [-1.4, 0.2], [0, 0.8], [0, -0.7], [0, 1.5]]) {
      const el = Math.max(-1.4, Math.min(1.5, Math.atan2(d.y, flat) + e)); c.set(Math.sin(yaw + a) * Math.cos(el), Math.sin(el), Math.cos(yaw + a) * Math.cos(el)); const h = this.w.ray(this.p, c, reach), free = h ? h.distance / reach : 1, k = c.dot(d) + free * 2.2; if (k > top) { top = k; best.copy(c); this.free = free; } if (!a && !e && free === 1) break;
    }
    this.want.copy(best).multiplyScalar(speed * Math.max(0.35, this.free));
    const sp = this.v.length(); if (sp > 6) { const h = this.w.ray(this.p, c.copy(this.v).divideScalar(sp), sp * 0.9 + 6); if (h) this.want.addScaledVector(h.normal, (1 - h.distance / (sp * 0.9 + 6)) * 55); } // straight at a wall: off it
    const g = this.w.ray(this.p, c.set(0, -1, 0), 14); if (g) this.want.y += (14 - g.distance) * 1.8;
  }
  step(h) {
    if (this.shotT > 0) { this.shotT -= h; this.on = false; } else {
      w.copy(this.want).sub(this.v).multiplyScalar(2.6); w.y += FLIGHT.gravity; const need = w.length(); w.divideScalar(need || 1); was.copy(this.nose); const a = this.nose.angleTo(w);
      if (a > 1e-3) { ax.crossVectors(this.nose, w); if (ax.lengthSq() < 1e-8) ax.set(1, 0, 0); this.nose.applyAxisAngle(ax.normalize(), Math.min(a, FLIGHT.turn * h)).normalize(); this.turn.copy(ax).multiplyScalar(Math.min(a / h, FLIGHT.turn)); } else this.turn.set(0, 0, 0);
      const f = this.nose.dot(w); this.on = f > 0.75 && need * f > FLIGHT.thrust * (this.on ? 0.25 : 0.55);
    }
    if (this.on) this.v.addScaledVector(this.nose, FLIGHT.thrust * h); this.v.y -= FLIGHT.gravity * h; this.v.multiplyScalar(1 - FLIGHT.drag * this.v.length() * h);
    const l = this.v.length() * h; if (l > 1e-4) { const q = this.w.ray(this.p, c.copy(this.v).normalize(), l + HULL); if (q) { const into = -this.v.dot(q.normal); if (into > 20 || q.mat === 5) return this.crash(); if (into > 0) this.v.addScaledVector(q.normal, into * 1.4); } }
    this.p.addScaledVector(this.v, h); if (this.p.y < (this.meta.arena.kill ?? -1e9)) this.crash();
  }
  report(T) {
    const v = new DataView(this.buf), i16 = x => Math.max(-32000, Math.min(32000, Math.round(x * 100))); v.setUint8(0, this.slot); v.setUint8(1, { ready: 0, fly: 1, dead: 2 }[this.state] | (this.on ? 4 : 0)); v.setFloat32(4, T);
    this.p.toArray().forEach((x, i) => v.setFloat32(8 + i * 4, x)); this.v.toArray().forEach((x, i) => v.setInt16(20 + i * 2, i16(x))); this.nose.toArray().forEach((x, i) => v.setInt8(26 + i, Math.round(x * 127))); this.turn.toArray().forEach((x, i) => v.setInt8(32 + i, Math.round(x * 25))); return this.buf.slice(0);
  }
}
