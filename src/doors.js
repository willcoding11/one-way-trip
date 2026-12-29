// Doors that shut behind the missile for good, so there is only the way on. Each player has their own: they follow their own progress.
// meta.doors, in the order of the way: { s: where on the route, c, size, grow: [axis, end it rolls out from], past: [[min, max], ...], from: shut until so many others are }
import { Vector3 } from 'three';
const inBox = (p, [a, b]) => p.x > a[0] && p.x < b[0] && p.y > a[1] && p.y < b[1] && p.z > a[2] && p.z < b[2];
export class Doors {
  constructor(meta, world) {
    this.list = meta.doors || []; this.world = world; this.n = 0; const R = meta.route, i = s => { const k = R.findIndex(r => r.s >= s); return k < 0 ? R.length : k; };
    this.first = this.list.map(d => i(d.s)); this.ahead = this.list.map(d => i(d.s + 40)); this.len = R.length; this.h = { point: new Vector3(), normal: new Vector3(), distance: 0, mat: 3 };
  }
  shut(i) { return i < this.n || this.n < (this.list[i].from || 0); }
  // well past a door, never in or near it: that one and the one before it shut. No further ahead: the way is one door after the other
  step(p) { for (let i = Math.min(this.list.length - 1, this.n + 1); i >= this.n; i--) if (this.list[i].past.some(b => inBox(p, b))) { this.n = i + 1; return true; } return false; }
  // starting again at s: what lies behind is shut, what lies ahead is open
  from(s) { this.n = this.list.filter(d => d.s < s - 12).length; }
  // the part of the route it can be on
  get lo() { return this.n ? this.first[this.n - 1] : 0; }
  get hi() { return this.ahead[this.n + 1] ?? this.len; }
  // walls and a lid all round: here nobody is off the map
  get indoors() { return this.n > 0 && this.n < this.list.length - 1; }
  // the first thing in the way, a wall or a shut door. From inside a door there is none
  ray(p, d, max) {
    let h = this.world.ray(p, d, max), best = h ? h.distance : max;
    for (let i = 0; i < this.list.length; i++) if (this.shut(i)) {
      const { c, size } = this.list[i]; let a = -1e9, b = 1e9, ax = 0;
      for (let k = 0; k < 3; k++) { const o = p.getComponent(k) - c[k], v = d.getComponent(k), e = size[k] / 2; if (Math.abs(v) < 1e-9) { if (Math.abs(o) > e) b = -1e9; continue; } const t = (-Math.sign(v) * e - o) / v; if (t > a) { a = t; ax = k; } b = Math.min(b, (Math.sign(v) * e - o) / v); }
      if (a < 0 || a > b || a >= best) continue; best = a; h = this.h; h.distance = a; h.point.copy(p).addScaledVector(d, a); h.normal.set(0, 0, 0).setComponent(ax, -Math.sign(d.getComponent(ax)));
    }
    return h;
  }
  // keeps something of radius r out of the shut doors: moves p, n gets the side it touched
  push(p, r, n) {
    for (let i = 0; i < this.list.length; i++) if (this.shut(i)) {
      const { c, size } = this.list[i]; n.set(0, 0, 0); for (let k = 0; k < 3; k++) { const o = p.getComponent(k) - c[k], e = Math.abs(o) - size[k] / 2; if (e > 0) n.setComponent(k, Math.sign(o) * e); }
      const l = n.length(); if (l > 0 && l < r) { n.divideScalar(l); p.addScaledVector(n, r - l + 0.01); return true; }
    }
    return false;
  }
}
