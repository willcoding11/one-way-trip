// Flight by thrust only. Velocity changes through three things: the motor along the nose, gravity, and hitting something.
import { Vector3 } from 'three';
import { Sim, DT } from '../sim.js';
import { nearest, at } from '../route.js';
export { DT };

// thrust and gravity in m/s2, turn in rad/s, drag per metre (top speed is roughly sqrt(thrust / drag))
export const TUNES = [
  { name: 'Like the video', thrust: 84, gravity: 30, turn: 5.2, drag: 0.0017 },
  { name: 'Harder', thrust: 130, gravity: 40, turn: 6.4, drag: 0.0017 },
  { name: 'Tamer', thrust: 64, gravity: 25, turn: 4.4, drag: 0.0017 }
];
export const LIMIT = { crash: 21, land: 15, slide: 16, stand: 1.45 };
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), UP = V(0, 1, 0), DOWN = V(0, -1, 0);
const _a = V(), _r = V(), _h = V();
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export class FeelSim extends Sim {
  reset() {
    this.tune ??= TUNES[0]; this.side ??= V(); this.spot ??= V(); super.reset();
    const s = this.meta.start; this.home(V(...s.p), s.yaw); this.state = 'ready'; this.burns = 0; this.air = 0;
  }
  // stand upright on the ground below p
  home(p, yaw) {
    const h = this.world.ray(_a.copy(p).setY(p.y + 1), DOWN, 200); this.pos.copy(p); if (h) this.pos.y = h.point.y + LIMIT.stand;
    this.vel.set(0, 0, 0); this.nose.copy(UP); this.view = yaw; this.side.set(Math.cos(yaw), 0, -Math.sin(yaw)); this.landed = true; this.thrusting = false; this.warn = 0; this.burn = null; this.spot.copy(this.pos); this.spotYaw = yaw;
  }
  respawn() { this.home(this.spot.clone(), this.spotYaw); this.state = 'fly'; this.emit('respawn'); }
  // turn the nose. x: towards the right of the picture, y: back towards the camera
  turnNose(x, y) {
    const n = this.nose, s = this.side, w = this.tune.turn * DT;
    if (!x) { // roll about the nose does nothing to the flight, so the sides are kept square to the picture
      _r.set(Math.cos(this.view), 0, -Math.sin(this.view)); _r.addScaledVector(n, -_r.dot(n)); const l = _r.length(); if (l > 0.35) s.copy(_r).divideScalar(l);
    }
    if (y) { _a.crossVectors(s, n); n.multiplyScalar(Math.cos(w * y)).addScaledVector(_a, Math.sin(w * y)); }
    if (x) { _a.copy(n); const c = Math.cos(w * x), k = Math.sin(w * x); n.multiplyScalar(c).addScaledVector(s, k); s.multiplyScalar(c).addScaledVector(_a, -k); }
    n.normalize(); s.addScaledVector(n, -s.dot(n)).normalize();
  }
  // the picture turns to where the flight goes, at low speed to where the nose leans
  turnView() {
    const v = this.vel, n = this.nose, fx = -Math.sin(this.view), fz = -Math.cos(this.view), sp = Math.hypot(v.x, v.z), k = Math.min(1.6, sp * 0.05) / (sp || 1);
    let x = v.x * k, z = v.z * k; if (n.x * fx + n.z * fz > -0.25) { const q = this.landed ? 0.8 : 0.55; x += n.x * q; z += n.z * q; }
    const m = Math.hypot(x, z); if (m < 0.12) return; const e = wrap(Math.atan2(-x, -z) - this.view);
    this.view = wrap(this.view + clamp(e * 2.6 * Math.min(1, m), -2.4, 2.4) * DT);
  }
  step(inp) {
    this.tick++; if (this.state === 'dead' || this.state === 'done') { if (this.state === 'dead') this.time += DT; return; }
    const T = this.tune, x = clamp(inp.x || 0, -1, 1), y = clamp(inp.y || 0, -1, 1), on = !!inp.go, v = this.vel;
    if (this.state === 'ready') { if (!on) { this.stand(x, y); return; } this.state = 'fly'; this.emit('launch'); }
    this.time += DT; if (on && !this.thrusting) { this.burns++; this.emit('burn'); } this.thrusting = on;
    if (this.landed) { if (!on) { this.stand(x, y); return; } this.landed = false; this.air = 0; this.emit('takeoff'); }
    this.air += DT; this.turnNose(x, y);
    if (on) v.addScaledVector(this.nose, T.thrust * DT);
    v.y -= T.gravity * DT;
    const sp = v.length(); v.multiplyScalar(1 - T.drag * sp * DT);
    this.topSpeed = Math.max(this.topSpeed, sp); this.contact = Math.max(0, this.contact - DT);
    this.move(); this.turnView(); if (this.state !== 'fly') return;
    if (this.tick % 4 === 0) this.score(DT * 4); if (this.state !== 'fly') return;
    if (this.pos.distanceTo(this.target) < (this.meta.target.r || 5)) { this.state = 'done'; this.thrusting = false; this.emit('win'); }
  }
  stand(x, y) { // on its fins: leans while a key is held, otherwise rights itself
    if (x || y) { _h.copy(this.nose); this.turnNose(x, y); if (this.nose.y < 0.5) this.nose.copy(_h); } else this.nose.lerp(UP, 1 - Math.exp(-DT * 7)).normalize();
    this.turnView();
  }
  touch(n, mat, moving) {
    const v = this.vel, vn = -v.dot(n); if (vn <= 0) return;
    _h.copy(v).addScaledVector(n, vn); const slide = _h.length(), upright = this.nose.y > 0.55 || v.length() < 6;
    if (!moving && n.y > 0.7 && mat !== 5 && !this.thrusting && upright && vn < LIMIT.land && slide < LIMIT.slide) {
      const h = this.world.ray(_a.copy(this.pos).addScaledVector(UP, 0.5), DOWN, 6);
      if (h) { v.set(0, 0, 0); this.landed = true; this.pos.y = h.point.y + LIMIT.stand; this.spot.copy(this.pos); this.spotYaw = this.view; this.emit('land', { hard: vn, mat }); return; }
    }
    if (mat === 5 || vn > LIMIT.crash) { this.crash(mat === 5 ? 'water' : 'wall'); return; }
    v.addScaledVector(n, vn * 1.2); // barely bounces
    if (slide > 0.1) v.addScaledVector(_h, -Math.min(0.5, 0.25 * vn / slide)); // friction
    if (this.contact <= 0) this.emit('bump', { vn, mat, n: n.clone() }); this.contact = 0.12;
  }
  score(dt) { // place on the route, distance to the walls, edge of the map
    const p = this.pos, q = nearest(this.route, p.x, p.y, p.z, this.prog, 45); if (q.d < 60) this.prog = q.i; this.progS = this.route[this.prog].s;
    const c = this.world.closest(p, 9); this.near = c ? c.distance : 99; this.nearPoint = c ? c.point.clone() : null;
    const h = this.thrusting && this.world.ray(p, _a.copy(this.nose).negate(), 7); this.burn = h ? h.point.clone() : null;
    const [a, b] = this.meta.box, e = 45; if (p.x < a[0] + e || p.x > b[0] - e || p.z < a[2] + e || p.z > b[2] - e || p.y > b[1] + 60) { if ((this.warn += dt) > 3) this.crash('airspace'); } else this.warn = 0;
    const cps = this.meta.checkpoints; if (q.d < 40 && this.progS > (cps[this.cp + 1] ?? 1e9)) {
      this.cp++; const s = at(this.route, cps[this.cp]), g = this.world.ray(_a.set(...s.p), DOWN, 120);
      if (g && g.mat !== 5) { this.spot.copy(g.point).y += LIMIT.stand; this.spotYaw = Math.atan2(-s.d[0], -s.d[2]); } this.emit('checkpoint', { i: this.cp });
    }
  }
}
