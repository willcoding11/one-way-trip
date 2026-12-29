// Style: what counts as a trick, what it pays, and the combo. Only watches the flight, never changes it. No DOM, so the Node tests run it too.
import { Vector3 } from 'three';
import { moverBoxes } from './movers.js';

const _a = new Vector3(), DOWN = new Vector3(0, -1, 0), clamp = (x, a, b) => x < a ? a : x > b ? b : x, FULL = Math.PI * 2;
// Flips, by how hard they are here. Back starts through straight up, where a burn still holds it up. Front dips at the ground first. Side throws every burn sideways, at the walls
export const FLIP = { back: 60, front: 70, side: 80 };
const grow = n => Math.pow(n, 1.6);
export const flipPts = (kind, n) => FLIP[kind] * (grow(Math.min(n, 5)) + (grow(5) - grow(4)) * 1.5 * (1 - Math.pow(0.6, Math.max(0, n - 5)))); // each turn in one go pays more than the one before, from the sixth on less and less: spinning on the spot is no income
const TIMES = ['', '', 'DOUBLE ', 'TRIPLE ', 'QUADRUPLE '], flipName = (kind, n) => `${TIMES[n] ?? n + 'X '}${kind.toUpperCase()} FLIP`;
// what the same trick pays the next time in one run, as a share of the time before
const AGAIN = 0.6, SOFTER = { SKIM: 0.85, SCORCH: 0.85, 'HARD TURN': 0.85, 'FLAT OUT': 0.85, THREADED: 0.8, 'NEAR MISS': 0.8, 'WALL HUGGER': 0.8, 'WATER SKIM': 0.7, 'LATE BURN': 0.8 };
const LOOSE = new Set(['SKIM', 'SCORCH', 'HARD TURN', 'FLAT OUT']); // come by themselves in any fast flight: they pay, but are no part of a combo
const WINDOW = 3, MULT = [1, 1, 1.5, 2, 2.5, 3]; // seconds between two tricks of a combo, and what 1, 2, 3... different tricks multiply by
const FREE = 4, MOST = 6; // the same in freestyle, where a combo goes on multiplying up to MOST but only counts once it ended well

export class Tricks {
  constructor(sim) { this.s = sim; this.ring = Array.from({ length: 60 }, () => ({ x: 0, z: 0, b: 0 })); this.box = new Map(); this.near = new Map(); this.reset(); }
  get window() { return this.s.free ? FREE : WINDOW; }
  reset() { this.done = {}; this.key = 0; this.best = this.combo = this.bestCombo = null; this.flipT = -9; this.clear(); }
  // forgets what was under way, after a crash or on the ground
  clear() {
    this.idle = true; this.flip = this.dir = null; this.sweep = this.sweepT = this.sweepIdle = this.back = this.drift = this.dive = this.burnt = this.n = 0; this.glide = -1; this.low = 99; this.box.clear(); this.near.clear();
  }
  lost() { const c = this.combo; this.combo = null; this.clear(); if (!this.s.free) return; this.done = {}; if (c) { c.over = true; this.s.emit('lost', { pts: Math.round(c.pts * c.mult) }); } }
  // freestyle: the combo ended without a crash, now it counts
  bank() {
    const c = this.combo, s = this.s; this.combo = null; this.done = {}; if (!c) return; c.over = true; const pts = Math.round(c.pts * c.mult), n = c.names.size, best = pts > (this.bestCombo?.pts || 0);
    s.style += pts; if (best) this.bestCombo = { n, mult: c.mult, pts }; s.emit('bank', { pts, n, mult: c.mult, best });
  }
  // pays a trick with the repeat and combo rules. go: an earlier result that grows, a flip that keeps turning
  pay(name, base, go) {
    const s = this.s, free = !!s.free; if (free && go?.combo?.over) go = null; let t = go; if (!t) {
      const n = this.done[name] || 0, loose = LOOSE.has(name); t = { fam: name, name, share: Math.pow(SOFTER[name] ?? AGAIN, n), mult: 1, pts: 0, key: ++this.key, loose };
      if (base * t.share < 4) return null; this.done[name] = n + 1;
      if (!loose) { let c = this.combo; if (!c || s.time - c.t > this.window) c = this.combo = { t: 0, names: new Set(), pts: 0, mult: 1 }; c.names.add(name); if (free) c.mult = Math.min(MOST, 0.5 + c.names.size / 2); else c.mult = t.mult = MULT[Math.min(c.names.size, MULT.length - 1)]; t.combo = c; }
      else if (free && this.combo) t.combo = this.combo;
    }
    const pts = Math.round(base * t.share * t.mult), add = pts - t.pts; t.pts = pts; if (!free || !t.combo) s.style += add; else if (t.loose) t.combo.pts += add; s.log[t.fam] = (s.log[t.fam] || 0) + add;
    if (!t.loose) {
      const c = t.combo; c.t = s.time; c.pts += add; if (!free && c.names.size > 1 && (!this.bestCombo || c.pts >= this.bestCombo.pts)) this.bestCombo = { n: c.names.size, mult: c.mult, pts: c.pts };
      if (!this.best || pts >= this.best.pts) this.best = { name: t.name, pts };
    }
    s.emit('style', { name: t.name, pts, key: t.key, mult: t.mult, loose: t.loose }); return t;
  }
  // after every step of the flight. x, y: how the nose was turned, w: how far that goes in one step at full stick
  step(x, y, w, dt) {
    const s = this.s; if (s.free && this.combo && s.time - this.combo.t > FREE) this.bank(); if (s.landed) { if (!this.idle) this.clear(); return; } if (s.time - (s.shot ?? -9) < 0.3) return; // still in the barrel
    this.idle = false; this.turns(x, y, w, dt); this.circle(x, y, dt);
    if (s.thrusting) { this.burnt += dt; if (this.glide > 2) this.pay('GLIDE', 45 + Math.min(this.glide - 2, 2) * 55); this.glide = 0; } else if (this.glide >= 0) this.glide = Math.hypot(s.vel.x, s.vel.z) > 18 ? this.glide + dt : 0;
    if (s.contact > 0 || s.wet > 0) { this.glide = Math.min(this.glide, 0); this.dive = this.n = 0; }
    if (s.tick % 4 === 0) { this.attitude(dt * 4); this.save(); this.turnBack(); this.traffic(); }
  }
  // full turns of the nose one way round. A short rest is allowed, turning another way ends it
  turns(x, y, w, dt) {
    const l = Math.hypot(x, y); let f = this.flip;
    if (l < 0.3) { if (f && (f.rest += dt) > 0.35) this.flip = null; return; }
    if (f && (x * f.x + y * f.y) / l < 0.7) f = null;
    f ||= this.flip = { x: x / l, y: y / l, a: 0, sx: 0, sy: 0, n: 0, rest: 0, from: this.s.nose.clone(), far: false, kind: '', go: null };
    const k = dt * 1.5; f.x += (x / l - f.x) * k; f.y += (y / l - f.y) * k; f.rest = 0; f.a += Math.min(1, l) * w; f.sx += x; f.sy += y; if (f.from.dot(this.s.nose) < -0.6) f.far = true;
    if (f.a < FULL * (f.n + 1) || !f.far) return;
    f.n++; f.far = false; f.kind ||= Math.abs(f.sx) > Math.abs(f.sy) ? 'side' : f.sy > 0 ? 'back' : 'front'; if (f.go) f.go.name = flipName(f.kind, f.n);
    f.go = this.pay(flipName(f.kind, 1), flipPts(f.kind, f.n), f.go); this.flipT = this.s.time;
  }
  // corkscrew: the stick goes once round, so the nose draws a circle around the way it flies
  circle(x, y, dt) {
    this.sweepT += dt; if (Math.hypot(x, y) < 0.5 || this.s.vel.length() < 15) { if ((this.sweepIdle += dt) > 0.25) { this.sweep = this.sweepT = 0; this.dir = null; } return; }
    const a = Math.atan2(y, x), d = this.dir === null ? 0 : Math.atan2(Math.sin(a - this.dir), Math.cos(a - this.dir)); this.dir = a; this.sweepIdle = 0;
    if (Math.abs(d) > 1.8 || d * this.sweep < -0.02 || this.sweepT > 3) { this.sweep = this.sweepT = 0; return; }
    if (Math.abs(this.sweep += d) > 5.3) { if (this.sweepT > 0.9) this.pay('CORKSCREW', 80); this.sweep = this.sweepT = 0; }
  }
  // tail first or flat across the way it flies, with the motor off: burning against the flight is only braking
  attitude(dt) {
    const s = this.s, v = s.vel, h = Math.hypot(v.x, v.z), d = h > 22 && !s.thrusting ? (s.nose.x * v.x + s.nose.z * v.z) / h : null;
    const on = (k, ok, need, name) => { if (ok) { this[k] += dt; return; } if (this[k] > need) this.pay(name, 50 + Math.min(this[k] - need, 1.5) * 50); this[k] = 0; };
    on('back', d !== null && d < -0.75, 0.8, 'BACKWARDS'); on('drift', d !== null && Math.abs(d) < 0.45 && Math.abs(s.nose.y) < 0.5, 0.7, 'SIDEWAYS');
  }
  // a fast fall caught just above the ground, without touching it
  save() {
    const s = this.s, v = s.vel.y; if (v < 0) { this.dive = Math.max(this.dive, -v); if (this.dive > 22) { const g = s.world.ray(s.pos, DOWN, 8); if (g) this.low = Math.min(this.low, g.distance); } return; }
    if (this.dive > 22 && this.low < 5.5) this.pay('SAVED IT', 50 + (5.5 - this.low) * 14 + Math.min(this.dive - 22, 25) * 2); this.dive = 0; this.low = 99;
  }
  // from fast one way to fast the other way within two seconds, by burning against the drift
  turnBack() {
    const s = this.s, R = this.ring, L = R.length, x = s.vel.x, z = s.vel.z, h = Math.hypot(x, z);
    if (h > 18 && s.time > s.shieldT) for (let i = 1; i <= Math.min(this.n, L); i++) { const o = R[(this.n - i) % L], q = Math.hypot(o.x, o.z); if (q > 22 && (o.x * x + o.z * z) / (q * h) < -0.8 && this.burnt - o.b > 0.35) { this.pay('REVERSAL', 70 + Math.min(q + h - 40, 50)); this.n = 0; break; } }
    const o = R[this.n++ % L]; o.x = x; o.z = z; o.b = this.burnt;
  }
  // moving traffic: the closest point of the pass, paid once it is behind
  traffic() {
    const s = this.s, p = s.pos; (s.meta.movers || []).forEach((m, id) => {
      let best = 99, at = null, k = 0, rel = 0; const B = moverBoxes(m, s.time);
      B.forEach((b, j) => {
        _a.set(p.x - b.c[0], p.y - b.c[1], p.z - b.c[2]); if (_a.length() > Math.hypot(...b.h) + 8) return; let D = 0;
        for (let e = 0; e < 3; e++) { const q = Math.max(0, Math.abs(_a.x * b.q[e][0] + _a.y * b.q[e][1] + _a.z * b.q[e][2]) - b.h[e]); D += q * q; } D = Math.sqrt(D); if (D < best) { best = D; at = b; k = j; }
      });
      if (best < 6) { const n = moverBoxes(m, s.time + 0.02), c = n.length === B.length && n[k].c; _a.copy(s.vel); if (c) { _a.x -= (c[0] - at.c[0]) / 0.02; _a.y -= (c[1] - at.c[1]) / 0.02; _a.z -= (c[2] - at.c[2]) / 0.02; } rel = _a.length(); }
      this.pass(this.box, id, best, rel, 4, 'TRAFFIC', 40, 25, 0.8);
    });
  }
  // another player: the race tells the distance and the speed between the two every frame
  player(id, d, rel) { if (this.s.state === 'fly' && !this.s.landed) this.pass(this.near, id, d, rel, 6, 'BUZZED', 60, 20, 2.2); }
  pass(M, id, d, rel, reach, name, a, b, touch) {
    let q = M.get(id); if (d < reach + 2) { if (!q) M.set(id, q = { d: 99, rel: 0, hit: false }); if (d < q.d) { q.d = d; q.rel = rel; } if (d < touch) q.hit = true; return; }
    if (!q) return; M.delete(id); if (!q.hit && q.d < reach && q.rel > 22) this.pay(name, (a + (reach - q.d) * b) * clamp(q.rel / 45, 0.6, 1.6));
  }
  // at the tank, before the fixed awards
  tank() {
    const s = this.s, l = s.vel.length(); if (l > 12 && s.nose.dot(s.vel) / l < -0.5) this.pay('TAIL FIRST', 120); if (s.time - this.flipT < 1.6) this.pay('FLIP AND HIT', 100);
  }
}
