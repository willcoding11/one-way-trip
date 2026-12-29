// Flight model. Fixed 120 Hz step, no rendering, no DOM: the browser and the Node test bot run exactly this file.
import { Vector3, Ray, Matrix4 } from 'three';
import { moverBoxes } from './movers.js';
import { nearest, at } from './route.js';

export const DT = 1 / 120;
export const T = {
  thrust: 36, boost: 98, boostTime: 1.25, boostRefill: 4.2, drag: 0.0086, gravity: 11,
  finCoast: 0.95, finThrust: 1.9, finBoost: 1.3, yawRate: 2.15, pitchRate: 1.8, radius: 0.5, len: 0.95,
  crash: 19, launch: 42, noseRate: 7.5, landSpeed: 16
};
const V = () => new Vector3();
const _a = V(), _b = V(), _c = V(), _n = V(), _p = V(), _t = V(), _l = V(), _u = V();
const UP = new Vector3(0, 1, 0);
const hit = { point: V(), distance: 0, faceIndex: 0 };
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

export class Sim {
  constructor(world, meta) {
    this.world = world; this.meta = meta; this.route = meta.route;
    this.pos = V(); this.vel = V(); this.nose = V(); this.aim = V(); this.ev = [];
    this.target = new Vector3(...meta.target.p);
    this.reset();
  }
  reset() {
    const s = this.meta.start;
    this.pos.set(...s.p); this.yaw = s.yaw; this.pitch = s.pitch || 0;
    this.setAim(); this.nose.copy(this.aim); this.vel.set(0, 0, 0);
    Object.assign(this, {
      time: 0, tick: 0, state: 'ready', sx: 0, sy: 0, fuel: 1, boosting: false, thrusting: false, braking: false,
      style: 0, crashes: 0, prog: 0, progS: 0, cp: 0, landed: false, warn: 0, near: 99, contact: 0, topSpeed: 0,
      skim: 0, skimT: 0, skimD: 0, skimN: 99, scorch: 0, scorchT: 0, turn: 0, turnT: 0, threadCd: 0, threadIn: 0, fast: 0, emoteT: 0, composed: false, lastTurn: -9, ev: [], log: {}
    });
  }
  setAim() { const c = Math.cos(this.pitch); this.aim.set(-Math.sin(this.yaw) * c, Math.sin(this.pitch), -Math.cos(this.yaw) * c); }
  emit(type, d = {}) { this.ev.push({ type, ...d }); }
  award(name, pts) {
    pts = Math.round(pts); if (pts < 4) return;
    this.style += pts; this.log[name] = (this.log[name] || 0) + pts; this.emit('style', { name, pts });
  }
  launch() {
    if (this.state !== 'ready') return;
    this.state = 'fly'; this.vel.copy(this.aim).multiplyScalar(T.launch); this.emit('launch');
  }
  respawn() { // back to the last checkpoint, clock keeps running
    const q = at(this.route, this.meta.checkpoints[this.cp] || 0);
    if (this.cp === 0) { const s = this.meta.start; this.pos.set(...s.p); this.yaw = s.yaw; this.pitch = s.pitch || 0; }
    else { this.pos.set(...q.p); this.yaw = Math.atan2(-q.d[0], -q.d[2]); this.pitch = Math.asin(clamp(q.d[1], -0.95, 0.95)); }
    this.setAim(); this.nose.copy(this.aim); this.vel.copy(this.aim).multiplyScalar(this.cp ? 34 : T.launch);
    this.state = 'fly'; this.landed = false; this.fuel = 1; this.warn = 0; this.contact = 0; this.skim = this.scorch = this.turn = 0; this.sx = this.sy = 0;
    this.prog = q.i; this.emit('respawn');
  }
  crash(reason) {
    if (this.state !== 'fly') return;
    this.state = 'dead'; this.crashes++; this.emit('crash', { reason, speed: this.vel.length() }); this.vel.set(0, 0, 0);
    this.thrusting = this.boosting = false;
  }
  step(inp) {
    this.tick++;
    if (this.state === 'dead' || this.state === 'done') { if (this.state === 'dead') this.time += DT; return; }
    // aim: the camera direction. Mouse moves it directly, stick and keys turn it at a rate
    const k = 1 - Math.exp(-DT * 13);
    this.sx += (clamp(inp.sx || 0, -1, 1) - this.sx) * k; this.sy += (clamp(inp.sy || 0, -1, 1) - this.sy) * k;
    this.yaw -= this.sx * T.yawRate * DT + (inp.dyaw || 0);
    this.pitch = clamp(this.pitch + this.sy * T.pitchRate * DT + (inp.dpitch || 0), -1.4, 1.4);
    this.setAim();
    if (this.state === 'ready') { this.nose.copy(this.aim); return; }
    this.time += DT;
    const v = this.vel, A = this.aim; let sp = v.length();
    this.thrusting = !!inp.thrust && !inp.brake; this.braking = !!inp.brake;
    const canBoost = this.boosting ? this.fuel > 0 : this.fuel > 0.22;
    const bo = !!inp.boost && canBoost && !inp.brake;
    if (bo && !this.boosting) this.emit('boost'); this.boosting = bo;
    if (bo) { this.fuel = Math.max(0, this.fuel - DT / T.boostTime); this.thrusting = true; } else this.fuel = Math.min(1, this.fuel + DT / T.boostRefill);

    if (this.landed) {
      this.nose.lerp(UP, 1 - Math.exp(-DT * 9)).normalize();
      if (this.thrusting) { this.landed = false; this.emoteT = 0; v.copy(A).multiplyScalar(6); v.y = Math.max(v.y, 0) + 8; this.emit('takeoff'); }
      else { if (!inp.dpitch && Math.abs(this.sy) < 0.05) { this.pitch *= Math.exp(-DT * 1.6); this.setAim(); } return; } // the view levels itself
    }
    // body axes relative to the camera
    _l.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); _u.crossVectors(_l, A);
    // where the nose wants to be: ahead, leaning against sideways drift, plus an immediate swing with the stick
    const vf = v.dot(A);
    _a.copy(v).addScaledVector(A, -vf); // drift
    _t.copy(A);
    if (this.thrusting) _t.addScaledVector(_a, -1 / 26);
    const lean = this.thrusting ? 0.95 : 2.2, idle = !this.thrusting && !this.braking && Math.abs(this.sx) + Math.abs(this.sy) < 0.05;
    _t.addScaledVector(_l, this.sx * lean).addScaledVector(_u, this.sy * lean);
    if (this.braking) _t.copy(UP).multiplyScalar(1.5).addScaledVector(v, -0.02);
    _t.normalize();
    const ang = Math.acos(clamp(this.nose.dot(_t), -1, 1));
    if (ang > 1e-4) {
      const w = Math.min(ang * (idle ? 4.5 : 12), T.noseRate) * DT / ang;
      if (ang > 3.0) this.nose.addScaledVector(_l, 0.05);
      this.nose.lerp(_t, Math.min(1, w)).normalize();
    }
    // forces
    const oldDir = _c.copy(v).normalize();
    if (this.thrusting) v.addScaledVector(this.nose, (bo ? T.boost : T.thrust) * DT);
    v.y -= T.gravity * (this.thrusting ? 0.25 : 1) * DT;
    const g = bo ? T.finBoost : this.thrusting ? T.finThrust : T.finCoast;
    const f = v.dot(A); _a.copy(v).addScaledVector(A, -f);
    const lat = _a.length();
    if (!this.braking && f > -5) {
      const keep = Math.exp(-g * DT), q = Math.min(1, sp / 20);
      const cut = lat * (1 - keep) * q;
      if (lat > 1e-3) v.addScaledVector(_a, -cut / lat);
      v.addScaledVector(A, cut * 0.55);
    }
    sp = v.length();
    let drag = T.drag * sp * sp;
    if (this.braking) { drag = drag * 2.5 + 26 * Math.min(1, sp / 21); if (v.y < -10) v.y += (-10 - v.y) * Math.min(1, DT * 6); }
    if (sp > 0.01) v.multiplyScalar(Math.max(0, 1 - drag * DT / sp));
    sp = v.length(); this.topSpeed = Math.max(this.topSpeed, sp);

    // hard turn bookkeeping
    if (sp > 28) {
      const w = Math.acos(clamp(oldDir.dot(_b.copy(v).normalize()), -1, 1)) / DT;
      if (w > 1.05) { this.turn += (w - 0.8) * sp * DT * 1.5; this.turnT = 0.25; this.lastTurn = this.time; }
    }
    // move and collide
    this.contact = Math.max(0, this.contact - DT);
    this.move();
    if (this.state !== 'fly') return;
    if (this.tick % 4 === 0) this.score(DT * 4);
    if (this.pos.distanceTo(this.target) < (this.meta.target.r || 5)) this.win();
  }
  move() {
    const v = this.vel, p = this.pos, d = v.length() * DT;
    if (d > 0.02) {
      _n.copy(v).normalize();
      const h = this.world.ray(p, _n, d + T.radius * 0.8);
      if (h) { this.touch(_n.copy(h.normal), h.mat); if (this.state !== 'fly') { p.copy(h.point); return; } _n.copy(v).normalize(); const d2 = v.length() * DT; if (!this.world.ray(p, _n, d2 + 0.1)) p.addScaledVector(v, DT); }
      else p.addScaledVector(v, DT);
    } else p.addScaledVector(v, DT);
    const L = this.landed ? 0 : T.len;
    for (let i = -1; i <= 1; i += 2) {
      _p.copy(p).addScaledVector(this.nose, i * L);
      const c = this.world.closest(_p, T.radius);
      if (c && c.distance < T.radius) {
        _n.copy(_p).sub(c.point); const len = _n.length();
        if (len < 1e-4) _n.copy(c.normal); else _n.divideScalar(len);
        if (_n.dot(_b.copy(p).sub(c.point)) < 0) _n.negate();
        p.addScaledVector(_n, T.radius - c.distance + 0.002);
        this.touch(_n, c.mat); if (this.state !== 'fly' || this.landed) return;
      }
    }
    for (const m of this.meta.movers || []) for (const b of moverBoxes(m, this.time)) {
      const r = T.radius + 0.25; _a.set(p.x - b.c[0], p.y - b.c[1], p.z - b.c[2]);
      if (Math.abs(_a.x) + Math.abs(_a.y) + Math.abs(_a.z) > b.h[0] + b.h[1] + b.h[2] + 4) continue;
      let D = 0, inside = true, best = 1e9, bi = 0, sg = 1; const q = [0, 0, 0];
      for (let i = 0; i < 3; i++) {
        const x = _a.x * b.q[i][0] + _a.y * b.q[i][1] + _a.z * b.q[i][2], e = Math.abs(x) - b.h[i];
        if (e > 0) { inside = false; D += e * e; q[i] = Math.sign(x) * e; }
        if (-e < best) { best = -e; bi = i; sg = Math.sign(x) || 1; }
      }
      if (inside || D < r * r) {
        if (inside) { _n.set(...b.q[bi]).multiplyScalar(sg); p.addScaledVector(_n, best + r); }
        else {
          const l = Math.sqrt(D); _n.set(0, 0, 0); for (let i = 0; i < 3; i++) _n.addScaledVector(_b.set(...b.q[i]), q[i] / l);
          p.addScaledVector(_n, r - l + 0.01);
        }
        // relative speed counts: being hit by a train is still being hit by a train
        const b2 = moverBoxes(m, this.time + DT).find(o => Math.hypot(o.c[0] - b.c[0], o.c[1] - b.c[1], o.c[2] - b.c[2]) < 2);
        if (b2) { _t.set(b2.c[0] - b.c[0], b2.c[1] - b.c[1], b2.c[2] - b.c[2]).divideScalar(DT); this.vel.sub(_t); this.touch(_n, 3, true); this.vel.add(_t); }
        else this.touch(_n, 3, true);
        if (this.state !== 'fly') return;
      }
    }
  }
  touch(n, mat, moving) { // shieldT: a race opponent just knocked it, walls do not wreck it for a moment
    const v = this.vel, vn = -v.dot(n), sp = v.length();
    if (vn <= 0) return;
    if (!moving && n.y > 0.6 && mat !== 5 && !this.thrusting && vn < T.landSpeed && sp < T.landSpeed + 6 && this.time > 0.5) {
      this.landed = true; v.set(0, 0, 0); this.pos.addScaledVector(n, 0);
      const h = this.world.ray(_b.copy(this.pos).addScaledVector(UP, 0.5), _u.set(0, -1, 0), 6);
      if (h) this.pos.y = h.point.y + 1.45;
      this.emit('land', { hard: vn, mat }); return;
    }
    if (mat === 5 && !this.thrusting && sp < T.landSpeed) { this.crash('water'); return; } // it does not float
    if (vn > (mat === 5 ? T.crash + 5 : T.crash) && (moving || !(this.time < this.shieldT))) { this.crash(mat === 5 ? 'water' : moving ? 'mover' : 'wall'); return; }
    v.addScaledVector(n, vn + Math.min(3.5, vn * 0.3));
    v.multiplyScalar(1 - DT * 0.5);
    if (this.contact <= 0 || vn > 5) this.emit('bump', { vn, mat, n: n.clone() });
    this.contact = 0.12;
  }
  score(dt) {
    const sp = this.vel.length(), p = this.pos;
    // progress, checkpoints, range
    const q = nearest(this.route, p.x, p.y, p.z, this.prog, 45); let near = q;
    if (q.d > 40) near = nearest(this.route, p.x, p.y, p.z);
    if (near.d < 60) this.prog = near.i;
    this.progS = this.route[this.prog].s;
    const cps = this.meta.checkpoints;
    while (near.d < 45 && this.cp < cps.length - 1 && this.progS > cps[this.cp + 1]) { this.cp++; this.emit('checkpoint', { i: this.cp }); }
    const r = this.route[near.i], over = p.y - r[1] > (this.meta.ceil || 60) || Math.hypot(p.x - r[0], p.z - r[2]) > (this.meta.range || 130);
    if (over && p.distanceTo(this.target) > 90) { this.warn += dt; if (this.warn > 3) this.crash('airspace'); } else this.warn = Math.max(0, this.warn - dt * 3);

    const c = this.world.closest(p, 9); this.near = c ? c.distance : 99;
    this.nearPoint = c ? c.point : null;
    if (this.landed) return;
    if (sp > 26 && c && c.distance < 7.5) { this.skim += Math.pow(1.12 - c.distance / 7.5, 1.4) * sp * dt * 3.2; this.skimT = 0.28; this.skimD += dt; }
    if (sp > 40 && c) this.skimN = Math.min(this.skimN, c.distance);
    if ((this.skimT -= dt) <= 0 && this.skim) { if (this.skimD < 0.3 && this.skimN < 7.5) this.award('NEAR MISS', 30 + (7.5 - this.skimN) * 18); else this.award(this.skim > 180 ? 'WALL HUGGER' : 'SKIM', Math.min(this.skim, 450)); this.skim = this.skimD = 0; this.skimN = 99; }
    if (this.thrusting && sp > 15) {
      _b.copy(this.nose).negate(); const h = this.world.ray(p, _b, 7);
      if (h) { this.scorch += dt * (this.boosting ? 420 : 170); this.scorchT = 0.3; }
      this.burn = h ? h.point.clone() : null;
    } else this.burn = null;
    if ((this.scorchT -= dt) <= 0 && this.scorch) { this.award('SCORCH', Math.min(this.scorch, 360)); this.scorch = 0; }
    if ((this.turnT -= dt) <= 0 && this.turn) { if (this.turn > 22) this.award('HARD TURN', Math.min(this.turn * 1.3, 320)); this.turn = 0; }
    if (sp > 76) { if ((this.fast += dt) > 1.2) { this.award('FLAT OUT', 75); this.fast = -1.2; } } else this.fast = 0;
    this.threadCd -= dt;
    if (sp > 34 && this.threadCd <= 0) {
      _n.copy(this.vel).normalize(); _l.crossVectors(_n, UP).normalize(); _u.crossVectors(_l, _n);
      const w = x => { const a = this.world.ray(p, x, 13); if (!a) return 0; const b = this.world.ray(p, _b.copy(x).negate(), 13); return b ? a.distance + b.distance : 0; };
      const h1 = w(_l), h2 = w(_u), m = Math.min(h1 || 99, h2 || 99);
      if (m < 21) { if ((this.threadIn = (this.threadIn || 0) + dt) > 0.03) { this.award('THREADED', 40 + (21 - m) * 12); this.threadCd = 1.4; this.threadIn = 0; } } else this.threadIn = 0;
    }
  }
  flush() { // bank whatever style is still building up
    if (this.skim) this.award('SKIM', Math.min(this.skim, 450)); if (this.scorch) this.award('SCORCH', Math.min(this.scorch, 360));
    if (this.turn > 22) this.award('HARD TURN', Math.min(this.turn * 1.3, 320)); this.skim = this.scorch = this.turn = 0;
  }
  win() {
    this.state = 'done'; this.flush(); this.award('DIRECT HIT', 200);
    if (this.vel.length() > 72) this.award('FULL SEND', 120);
    if (this.time - this.lastTurn < 0.6) this.award('LAST SECOND', 100);
    if (!this.crashes) this.award('CLEAN RUN', 250);
    this.emit('win');
  }
}
