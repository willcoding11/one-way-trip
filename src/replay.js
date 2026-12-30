// The last run as data: one row for every step of the flight, what happened in it, and where the camera was in the drawn frames. Only in memory.
// Times are counted in rows, 120 a second. What is drawn at t lies between the rows floor(t) and floor(t) + 1.
import { Vector3, Quaternion } from 'three';
import { Sim } from './sim.js';

const W = 30, F = 9, STATES = ['fly', 'dead', 'done', 'ready'], q1 = new Quaternion(), _p = new Vector3();
// a long list of rows in blocks. When there are too many the oldest block is used again
class Blocks {
  constructor(width, size, most, make) { Object.assign(this, { w: width, size, most, make, pool: [], b: [] }); this.reset(); }
  reset() { this.pool.push(...this.b.filter(Boolean)); this.b = []; this.n = this.from = this.o = 0; }
  next() { const i = this.n++, k = Math.floor(i / this.size), o = k - this.most; if (!this.b[k]) { if (this.b[o]) { this.pool.push(this.b[o]); this.b[o] = null; this.from = (o + 1) * this.size; } this.b[k] = this.pool.pop() || this.make(this.w * this.size); } this.o = i % this.size * this.w; return this.b[k]; }
  at(i) { this.o = i % this.size * this.w; return this.b[Math.floor(i / this.size)]; }
}

export class Recorder {
  constructor() { this.rows = new Blocks(W, 4096, 15, n => new Float32Array(n)); this.cams = new Blocks(F, 2048, 20, n => new Float64Array(n)); this.on = false; this.reset(); } // about eight minutes
  reset(start) { this.rows.reset(); this.cams.reset(); this.ev = []; this.starts = []; this.seg = 0; this.over = false; this.start = start; this.last = -9; }
  get n() { return this.rows.n; }
  get from() { return this.rows.from; }
  // cut: it is somewhere else now and did not fly there
  tick(s, cut) {
    if (!this.on || this.over) return; if (cut) this.seg++; if (cut || !this.n) this.starts.push(this.n); const from = this.from, a = this.rows.next(), o = this.rows.o, c = s.tricks.combo;
    s.pos.toArray(a, o); s.vel.toArray(a, o + 3); s.nose.toArray(a, o + 6); a[o + 9] = s.view; a[o + 10] = s.time;
    a[o + 11] = STATES.indexOf(s.state) | (s.thrusting ? 4 : 0) | (s.landed ? 8 : 0) | (s.burn ? 16 : 0) | (s.nearPoint ? 32 : 0);
    a[o + 12] = s.progS; a[o + 13] = s.near; if (s.nearPoint) s.nearPoint.toArray(a, o + 14); a[o + 17] = s.wet; a[o + 18] = s.wetY || 0; a[o + 19] = s.tide ? s.meta.movers.indexOf(s.tide) : -1; if (s.burn) s.burn.toArray(a, o + 20);
    a[o + 23] = s.shot; a[o + 24] = s.style; a[o + 25] = s.doors.n; a[o + 26] = this.seg; a[o + 27] = c?.pts || 0; a[o + 28] = c?.mult || 1; a[o + 29] = s.contact;
    if (this.from !== from) { this.ev = this.ev.filter(e => { if (e.n >= this.from) return true; if (e.e.type === 'place') this.start = e.e.start; return false; }); this.starts = this.starts.filter(n => n >= this.from); }
  }
  add(e) { if (!this.on || this.over || !this.n && e.type !== 'place') return; this.ev.push({ n: Math.max(0, this.n - 1), e }); if (e.type === 'win') this.over = true; }
  // k: how far the picture is between the last two rows, at: where the missile was drawn, the camera is kept from there. More than 80 a second are not needed
  frame(k, cam, base, at) { const t = this.n - 2 + k; if (!this.on || this.over || this.n < 2 || t - this.last < 1.5 && this.was === this.seg) return; this.last = t; this.was = this.seg; const a = this.cams.next(), o = this.cams.o; a[o] = t; _p.copy(cam.position).sub(at).toArray(a, o + 1); cam.quaternion.toArray(a, o + 4); a[o + 8] = cam.fov - base + this.seg * 1000; }

  get(i, k) { const a = this.rows.at(i); return a[this.rows.o + k]; }
  pos(i, out, k = 0) { const a = this.rows.at(i); return out.fromArray(a, this.rows.o + k); }
  // where the camera c was at t, in the flight number seg, with the missile drawn at. Returns how much wider than usual it saw
  look(t, seg, c, at) {
    const C = this.cams; let a = C.from, b = C.n - 1; if (b < a) return 0; while (b - a > 1) { const m = (a + b) >> 1, M = C.at(m); if (M[C.o] <= t) a = m; else b = m; }
    const A = C.at(a), i = C.o, B = C.at(b), j = C.o, num = x => Math.round(x / 1000), sa = num(A[i + 8]), sb = num(B[j + 8]); let k = Math.min(1, Math.max(0, (t - A[i]) / (B[j] - A[i] || 1))); if (sa !== sb) k = sb === seg ? 1 : 0;
    c.position.fromArray(A, i + 1).lerp(_p.fromArray(B, j + 1), k).add(at); c.quaternion.fromArray(A, i + 4).slerp(q1.fromArray(B, j + 4), k); const f = A[i + 8] - sa * 1000; return f + (B[j + 8] - sb * 1000 - f) * k;
  }
}

// a flight that is not flown: it takes its place and state from the rows
export class Ghost extends Sim {
  constructor(world, meta, rec) { super(world, meta); this.rec = rec; this.p0 = new Vector3(); this.n0 = new Vector3(); this.b = new Vector3(); this.nearP = new Vector3(); this.ev.length = 0; }
  load(i) {
    if (!this.rec) return super.load(); const R = this.rec.rows, a = R.at(i), o = R.o, f = a[o + 11]; this.pos.fromArray(a, o); this.vel.fromArray(a, o + 3); this.nose.fromArray(a, o + 6); this.view = a[o + 9]; this.time = this.t1 = a[o + 10];
    this.state = STATES[f & 3]; this.thrusting = !!(f & 4); this.landed = !!(f & 8); this.burn = f & 16 ? this.b.fromArray(a, o + 20) : null; this.nearPoint = f & 32 ? this.nearP.fromArray(a, o + 14) : null; this.progS = a[o + 12]; this.near = a[o + 13];
    this.wet = a[o + 17]; this.wetY = a[o + 18]; this.tide = a[o + 19] < 0 ? null : this.meta.movers[a[o + 19]]; this.shot = a[o + 23]; this.style = a[o + 24]; this.doors.n = a[o + 25]; this.seg = a[o + 26]; this.pts = a[o + 27]; this.mult = a[o + 28]; this.contact = a[o + 29];
    const b = R.at(Math.max(this.rec.from, i - 1)), p = R.o; this.cut = b[p + 26] !== this.seg; if (this.cut) { this.p0.copy(this.pos); this.n0.copy(this.nose); this.t0 = this.t1; } else { this.p0.fromArray(b, p); this.n0.fromArray(b, p + 6); this.t0 = b[p + 10]; }
  }
  // k: 0 the row before, 1 this one
  between(k, p, n) { p.lerpVectors(this.p0, this.pos, k); n.lerpVectors(this.n0, this.nose, k).normalize(); this.time = this.t0 + (this.t1 - this.t0) * k; }
}
