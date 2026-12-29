// Flight by thrust alone: speed changes through the motor along the nose, gravity, a trace of air drag and hitting things. Nothing helps.
// Fixed 120 Hz step, no rendering, no DOM: the browser and the Node test bot run exactly this file.
import { Vector3 } from 'three';
import { moverBoxes } from './movers.js';
import { Doors } from './doors.js';
import { nearest, at } from './route.js';
import { Tricks } from './tricks.js';
import { VIEWS, THEMES } from './data.js';
import { launchOf, BARREL } from './launch.js';
import { Free } from './free.js';

export const DT = 1 / 120;
// Water carries whoever comes in fast and flat, everybody else sinks. speed: m/s along the surface it takes, all the way. slope: down for each metre along, about 30 degrees. down: the most it takes straight down
// hop: how much of the fall comes back up, for a fall of more than soft, up to top m/s. grip: speed lost along the surface for each m/s pressed into it
export const WET = { speed: 32, slope: 0.577, down: 24, soft: 3, hop: 0.35, top: 6, grip: 0.12 };
// Every number of the flight model. thrust, gravity: m/s2. turn: how fast the nose swings, rad/s. drag: per metre, top speed is about sqrt(thrust / drag).
// crash: m/s straight into a surface. land, slide: the most it can touch down with, down and along the ground. stand: height of its middle on its fins. outside: seconds allowed out of the airspace
export const T = { thrust: 64, gravity: 25, turn: 4.4, drag: 0.0017, crash: 21, land: 15, slide: 16, stand: 1.45, outside: 1.6, radius: 0.5, len: 0.95 };
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), UP = V(0, 1, 0), DOWN = V(0, -1, 0);
const _a = V(), _b = V(), _c = V(), _n = V(), _p = V(), _t = V(), _l = V(), _u = V(), _h = V();
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ramp = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

const near = (p, a, b) => { const d = b.map((v, i) => v - a[i]), q = [p.x - a[0], p.y - a[1], p.z - a[2]], t = clamp((q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1), 0, 1); return Math.hypot(...q.map((v, i) => v - d[i] * t)); }; // from a point to a line
export class Sim {
  constructor(world, meta) {
    this.world = world; this.meta = meta; this.route = meta.route; this.tune = T; this.views = VIEWS[meta.id] || []; this.doors = new Doors(meta, world);
    this.pos = V(); this.vel = V(); this.nose = V(); this.side = V(); this.spot = V(); this.ev = []; // side: the axis up/down turns about
    this.target = new Vector3(...meta.target.p); this.tricks = new Tricks(this); this.free = meta.arena ? new Free(this) : null; this.checks = true; /* false: no checkpoints, every crash goes back to the start */ // free: an open map without a route
    this.lava = !!(meta.theme?.lava || THEMES[meta.theme]?.lava); // looks like water in the level file, carries nobody
    this.reset();
  }
  reset() {
    const s = this.meta.start; this.home(V(...s.p), s.yaw);
    Object.assign(this, {
      time: 0, tick: 0, state: 'ready', style: 0, crashes: 0, prog: 0, progS: 0, cp: 0, near: 99, contact: 0, topSpeed: 0, burns: 0, shieldT: 0, spotProg: 0,
      skim: 0, skimT: 0, skimD: 0, skimN: 99, skimV: 0, scorch: 0, scorchT: 0, turn: 0, turnT: 0, threadCd: 0, threadIn: 0, fast: 0, fall: 0, lateS: -99, composed: false, lastTurn: -9, wet: 0, tide: null, ride: 0, rideT: 0, rideGo: null, ev: [], log: {}
    }); this.doors.n = 0; this.tricks.reset(); if (this.free) { this.free.prev = null; for (const q of this.free.targets) q.back = 0; } this.load();
  }
  // stand upright on the ground below p
  home(p, yaw) {
    const h = this.world.ray(_a.copy(p).setY(p.y + 1), DOWN, 200); this.pos.copy(p); if (h) this.pos.y = h.point.y + T.stand;
    this.vel.set(0, 0, 0); this.nose.copy(UP); this.view = yaw; this.side.set(Math.cos(yaw), 0, -Math.sin(yaw)); this.landed = true; this.thrusting = false; this.warn = 0; this.burn = null; this.spot.copy(this.pos); this.spotYaw = yaw;
  }
  // into the barrel. It starts from there again until it stood somewhere else or passed a checkpoint
  load() {
    const s = this.meta.start, { pitch } = launchOf(this.meta.id), c = Math.cos(pitch); this.nose.set(-Math.sin(s.yaw) * c, Math.sin(pitch), -Math.cos(s.yaw) * c);
    this.pos.y += BARREL.up - T.stand; this.pos.x += Math.sin(s.yaw) * BARREL.back; this.pos.z += Math.cos(s.yaw) * BARREL.back; this.pos.addScaledVector(this.nose, BARREL.sit); this.landed = false; this.barrel = true; this.shot = 0;
  }
  // shot: when it last left the barrel, on the clock of the flight, -9 if it started again from the ground
  fire() { this.vel.copy(this.nose).multiplyScalar(launchOf(this.meta.id).speed); this.shot = this.time; this.emit('launch'); }
  emit(type, d = {}) { this.ev.push({ type, ...d }); }
  award(name, pts) {
    pts = Math.round(pts); if (pts < 4) return;
    this.style += pts; this.log[name] = (this.log[name] || 0) + pts; this.emit('style', { name, pts });
  }
  launch() { if (this.state !== 'ready') return; this.state = 'fly'; this.fire(); }
  respawn() { // back to the last pad or checkpoint, the clock keeps running
    const q = this.spotProg; this.home(this.spot.clone(), this.spotYaw); this.prog = q; this.progS = this.route[q].s; this.doors.from(this.progS); this.state = 'fly'; this.contact = this.fall = 0; this.skim = this.scorch = this.turn = this.wet = this.rideT = 0; this.emit('respawn'); this.shot = -9; if (this.barrel) { this.load(); this.fire(); }
  }
  crash(reason) {
    if (this.state !== 'fly') return;
    this.state = 'dead'; this.crashes++; this.tricks.lost(); this.emit('crash', { reason, speed: this.vel.length() }); this.vel.set(0, 0, 0); this.thrusting = false;
  }
  // x: towards the right of the picture, y: back towards the camera
  turnNose(x, y) {
    const n = this.nose, s = this.side, w = T.turn * DT;
    if (!x) { // roll about the nose does nothing to the flight, so the sides are kept square to the picture
      _h.set(Math.cos(this.view), 0, -Math.sin(this.view)); _h.addScaledVector(n, -_h.dot(n)); const l = _h.length(); if (l > 0.35) s.copy(_h).divideScalar(l);
    }
    if (y) { _a.crossVectors(s, n); n.multiplyScalar(Math.cos(w * y)).addScaledVector(_a, Math.sin(w * y)); }
    if (x) { _a.copy(n); const c = Math.cos(w * x), k = Math.sin(w * x); n.multiplyScalar(c).addScaledVector(s, k); s.multiplyScalar(c).addScaledVector(_a, -k); }
    n.normalize(); s.addScaledVector(n, -s.dot(n)).normalize();
  }
  // how much of a steady picture there is here, 0..1: comes in over the 20 m before the stretch, goes out over z.out metres after it
  steady(list = this.views) {
    const s = this.progS; for (const z of list) { const k = ramp(z.s[0] - 20, z.s[0], s) * (1 - ramp(z.s[1], z.s[1] + z.out, s)); if (k > 0) return { z, k }; } return { z: null, k: 0 };
  }
  // the picture turns to where the flight goes, at low speed to where the nose leans; in a steady stretch it keeps looking one way and only leans a little to where it drifts
  turnView() {
    const { z: hold, k: held } = this.steady(); if (hold) {
      const lean = Math.atan2(this.vel.x * Math.cos(hold.yaw) - this.vel.z * Math.sin(hold.yaw), 10) * hold.follow; this.view = wrap(this.view + clamp(wrap(hold.yaw - lean - this.view) * 2.2, -2.4, 2.4) * held * DT); if (held > 0.999) return;
    }
    const v = this.vel, n = this.nose, fx = -Math.sin(this.view), fz = -Math.cos(this.view), sp = Math.hypot(v.x, v.z), k = Math.min(1.6, sp * 0.05) / (sp || 1);
    let x = v.x * k, z = v.z * k; if (n.x * fx + n.z * fz > -0.25) { const q = this.landed ? 0.8 : 0.55; x += n.x * q; z += n.z * q; }
    const m = Math.hypot(x, z); if (m < 0.12) return; const e = wrap(Math.atan2(-x, -z) - this.view);
    this.view = wrap(this.view + clamp(e * 2.6 * Math.min(1, m), -2.4, 2.4) * (1 - held) * DT);
  }
  stand(x, y) { // on its fins: leans while a key is held, otherwise rights itself
    if (x || y) { _t.copy(this.nose); this.turnNose(x, y); if (this.nose.y < 0.5) this.nose.copy(_t); } else this.nose.lerp(UP, 1 - Math.exp(-DT * 7)).normalize();
    this.turnView();
  }
  // inp: x -1..1 to the right, y -1..1 where + raises the nose, go burns
  step(inp) {
    this.tick++; if (this.state === 'dead' || this.state === 'done' || this.state === 'watch') { if (this.state === 'dead' || this.free && this.state === 'done') this.time += DT; return; }
    const x = clamp(inp.x || 0, -1, 1), y = clamp(inp.y || 0, -1, 1), on = !!inp.go && this.time - this.shot >= BARREL.wait, v = this.vel;
    if (this.state === 'ready') return;
    this.time += DT; if (on && !this.thrusting) { this.burns++; this.emit('burn'); } this.thrusting = on;
    if (this.landed) { if (!on) { this.stand(x, y); this.movers(); return; } this.landed = false; this.emit('takeoff'); }
    if (this.free) this.free.mark();
    this.turnNose(x, y); const old = _c.copy(v).normalize();
    if (on) v.addScaledVector(this.nose, T.thrust * DT);
    v.y -= T.gravity * DT;
    const sp = v.length(); v.multiplyScalar(1 - T.drag * sp * DT);
    this.topSpeed = Math.max(this.topSpeed, sp); this.fall = Math.max(-v.y, this.fall - 30 * DT);
    if (sp > 28) {
      const w = Math.acos(clamp(old.dot(_b.copy(v).normalize()), -1, 1)) / DT;
      if (w > 1.05) { this.turn += (w - 0.8) * sp * DT * 1.5; this.turnT = 0.25; this.lastTurn = this.time; }
    }
    this.contact = Math.max(0, this.contact - DT); this.wet = Math.max(0, this.wet - DT);
    this.move(); this.turnView(); if (this.state !== 'fly') return;
    this.tricks.step(x, y, T.turn * DT, DT); if (this.tick % 4 === 0) this.score(DT * 4); if (this.state !== 'fly') return;
    if (this.free) return this.free.step(DT);
    if (this.pos.distanceTo(this.target) < (this.meta.target.r || 5) && this.progS > this.route.at(-1).s - 90) this.win();
  }
  move() {
    const v = this.vel, p = this.pos, d = v.length() * DT;
    if (d > 0.02) {
      _n.copy(v).normalize();
      const h = this.doors.ray(p, _n, d + T.radius * 0.8);
      if (h) { this.touch(_n.copy(h.normal), h.mat); if (this.state !== 'fly') { p.copy(h.point); return; } _n.copy(v).normalize(); const d2 = v.length() * DT; if (!this.doors.ray(p, _n, d2 + 0.1)) p.addScaledVector(v, DT); }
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
    this.movers();
  }
  movers() {
    const p = this.pos; if (this.doors.push(p, T.radius + 0.25, _n)) { this.touch(_n, 3); if (this.state !== 'fly') return; }
    for (const m of this.meta.movers || []) for (const b of moverBoxes(m, this.time)) {
      const r = T.radius + (b.kill ? 0 : 0.25); _a.set(p.x - b.c[0], p.y - b.c[1], p.z - b.c[2]);
      if (Math.abs(_a.x) + Math.abs(_a.y) + Math.abs(_a.z) > b.h[0] + b.h[1] + b.h[2] + 4) continue;
      let D = 0, inside = true, best = 1e9, bi = 0, sg = 1; const q = [0, 0, 0];
      for (let i = 0; i < 3; i++) {
        const x = _a.x * b.q[i][0] + _a.y * b.q[i][1] + _a.z * b.q[i][2], e = Math.abs(x) - b.h[i];
        if (e > 0) { inside = false; D += e * e; q[i] = Math.sign(x) * e; }
        if (-e < best) { best = -e; bi = i; sg = Math.sign(x) || 1; }
      }
      if (b.m === 5 && !b.kill && this.float(m, b)) { if (this.state !== 'fly') return; continue; }
      if (inside || D < r * r) {
        if (b.m === 5 || b.kill) { this.crash(b.kill ? 'arc' : 'water'); return; }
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
  // would water with its surface facing n carry it at the speed v
  carries(v, n) { const vn = -v.dot(n), along = Math.sqrt(Math.max(0, v.lengthSq() - vn * vn)); return !this.lava && n.y > 0.7 && along >= WET.speed && vn <= Math.min(WET.down, along * WET.slope); }
  // along the surface, or off it again in a flat hop
  plane(n, vn) {
    const v = this.vel; v.addScaledVector(n, vn); const l = v.length(); v.multiplyScalar(Math.max(0, 1 - WET.grip * vn / l)); if (vn > WET.soft) { v.addScaledVector(n, Math.min(WET.top, vn * WET.hop)); this.emit('skip', { vn }); }
    this.wet = 0.2; this.wetY = this.pos.y - T.radius - Math.abs(this.nose.y) * T.len;
  }
  // water that rises and falls, b: where it is now. Carries like any other, and lifts, but not into a ceiling
  float(m, b) {
    const p = this.pos, top = b.c[1] + b.h[1], r = T.radius + 0.25 + Math.abs(this.nose.y) * T.len, up = top + r - p.y; if (up <= 0 || up > r + 0.6 || Math.abs(p.x - b.c[0]) > b.h[0] || Math.abs(p.z - b.c[2]) > b.h[2]) return false;
    const n = moverBoxes(m, this.time + DT)[0], rise = (n.c[1] - b.c[1]) / DT; this.vel.y -= rise; const vn = -this.vel.y, ok = this.carries(this.vel, UP);
    if (ok && this.world.ray(p, UP, up + T.radius)) { this.vel.y += rise; this.crash('water'); return true; }
    if (ok) { p.y += up + 0.002; if (vn > 0) this.plane(UP, vn); this.tide = m; this.wetY = top; } this.vel.y += rise; return ok;
  }
  // the way on from here: with one floor over the other, a start facing back is a start facing lost
  wayYaw() { const { d } = at(this.route, this.progS + 14); return Math.hypot(d[0], d[2]) > 0.3 ? Math.atan2(-d[0], -d[2]) : this.view; }
  // in the way of something that moves is no place to start again from
  inWay(p) {
    return (this.meta.movers || []).some(m => { if (m.type === 'roll') return m.path.slice(1).some((e, i) => near(p, m.path[i], e) < m.r + 3); if (!m.a) return false; if (m.mat === 5) return p.y < Math.max(m.a[1], m.b[1]) + m.size[1] / 2 + 1; if (m.type === 'arc') return near(p, m.a, m.b) < 4; _b.set(...m.b).sub(_l.set(...m.a)); const t = clamp(_u.copy(p).sub(_l).dot(_b) / (_b.lengthSq() || 1), 0, 1); return _u.addScaledVector(_b, -t).length() < (m.w || Math.max(...m.size)) / 2 + 3; });
  }
  touch(n, mat, moving) { // until shieldT a wall has to be hit harder: a race opponent just knocked it
    const v = this.vel, vn = -v.dot(n); if (vn <= 0) return;
    _h.copy(v).addScaledVector(n, vn); const slide = _h.length(), upright = this.nose.y > 0.55 || v.length() < 6, shield = this.time < this.shieldT;
    if (!moving && n.y > 0.7 && mat !== 5 && !this.thrusting && upright && vn < T.land && slide < T.slide) {
      const h = this.world.ray(_a.copy(this.pos).addScaledVector(UP, 0.5), DOWN, 6);
      if (h) {
        v.set(0, 0, 0); this.landed = true; this.pos.y = h.point.y + T.stand; if (this.checks && !this.inWay(this.pos)) { if (this.free) this.free.landed(this.spot, this.spotYaw, this.barrel); this.spot.copy(this.pos); this.spotYaw = this.doors.list.length ? this.wayYaw() : this.view; this.spotProg = this.prog; this.barrel = false; } this.emit('land', { hard: vn, mat });
        if (this.fall > 26 && (this.free ? this.time > this.lateS + 2 : this.progS > this.lateS + 40)) { this.tricks.pay('LATE BURN', 60 + (this.fall - 26) * 6); this.lateS = this.free ? this.time : this.progS; } this.fall = 0; if (this.free) this.tricks.bank(); return;
      }
    }
    if (mat === 5) { if (this.carries(v, n)) { this.plane(n, vn); this.tide = null; } else this.crash('water'); return; }
    if (vn > T.crash + (shield && !moving ? 22 : 0)) { this.crash(moving ? 'mover' : 'wall'); return; }
    this.landed = false; v.addScaledVector(n, vn * 1.2); // barely bounces
    if (slide > 0.1) v.addScaledVector(_h, -Math.min(0.5, 0.25 * vn / slide)); // friction
    if (this.contact <= 0) this.emit('bump', { vn, mat, n: n.clone() }); this.contact = 0.12;
  }
  // progress, checkpoints, range
  along(dt) {
    const p = this.pos;
    // it only looks a little ahead: whoever leaves the route behind is out of the airspace, not further along
    // behind a door that shut the way is done: progress can neither fall back there nor run ahead through a slab
    if (this.doors.step(p)) this.emit('door'); const D = this.doors, near = nearest(this.route, p.x, p.y, p.z, clamp(this.prog, D.lo, D.hi - 1), 45, D.lo, D.hi); this.prog = near.i;
    this.progS = this.route[this.prog].s;
    const cps = this.meta.checkpoints;
    while (this.checks && near.d < 45 && this.cp < cps.length - 1 && this.progS > cps[this.cp + 1]) {
      this.cp++; const s = at(this.route, cps[this.cp]), g = this.world.ray(_a.set(...s.p), DOWN, 120);
      if (g && g.mat !== 5) { this.spot.copy(g.point).y += T.stand; this.spotYaw = Math.atan2(-s.d[0], -s.d[2]); this.spotProg = s.i; this.barrel = false; } this.emit('checkpoint', { i: this.cp });
    }
    const r = this.route[near.i], over = p.y - r[1] > (this.meta.ceil || 60) || Math.hypot(p.x - r[0], p.z - r[2]) > (this.meta.range || 130);
    if (over && !D.indoors) { this.warn += dt; if (this.warn > T.outside) this.crash('airspace'); } else this.warn = Math.max(0, this.warn - dt * 0.5);
  }
  score(dt) {
    if (!this.free) this.along(dt); const sp = this.vel.length(), p = this.pos;
    const c = this.world.closest(p, 9); this.near = c ? c.distance : 99;
    this.nearPoint = c ? c.point : null;
    if (this.landed || this.time - this.shot < 0.6) return; // the shot itself is no style
    if (this.wet > 0) this.surf(sp * dt); else if ((this.rideT -= dt) <= 0) { this.ride = 0; this.rideGo = null; }
    if (sp > 26 && c && c.distance < 7.5 && !(this.wet > 0 && c.mat === 5)) { this.skim += Math.pow(1.12 - c.distance / 7.5, 1.4) * sp * dt * 3.2; this.skimT = 0.28; this.skimD += dt; }
    if (sp > 32 && c && c.distance < this.skimN) { this.skimN = c.distance; this.skimV = sp; }
    if ((this.skimT -= dt) <= 0 && this.skim) { if (this.skimD * this.skimV < 22 && this.skimN < 5) this.tricks.pay('NEAR MISS', (20 + (5 - this.skimN) * 22) * clamp(this.skimV / 45, 0.6, 1.6)); /* past something, not along it */ else this.tricks.pay(this.skim > 180 ? 'WALL HUGGER' : 'SKIM', Math.min(this.skim, 450)); this.skim = this.skimD = 0; this.skimN = 99; }
    if (this.thrusting && sp > 15) {
      _b.copy(this.nose).negate(); const h = this.world.ray(p, _b, 7);
      if (h) { this.scorch += dt * 240; this.scorchT = 0.3; }
      this.burn = h ? h.point.clone() : null;
    } else this.burn = null;
    if ((this.scorchT -= dt) <= 0 && this.scorch) { this.tricks.pay('SCORCH', Math.min(this.scorch, 360)); this.scorch = 0; }
    if ((this.turnT -= dt) <= 0 && this.turn) { if (this.turn > 22) this.tricks.pay('HARD TURN', Math.min(this.turn * 1.3, 320)); this.turn = 0; }
    if (sp > 62) { if ((this.fast += dt) > 1.2) { this.tricks.pay('FLAT OUT', 75); this.fast = -1.2; } } else this.fast = 0;
    this.threadCd -= dt;
    if (sp > 28 && this.threadCd <= 0) {
      _n.copy(this.vel).normalize(); _l.crossVectors(_n, UP).normalize(); _u.crossVectors(_l, _n);
      const w = x => { const a = this.world.ray(p, x, 13); if (!a) return 0; const b = this.world.ray(p, _b.copy(x).negate(), 13); return b ? a.distance + b.distance : 0; };
      const h1 = w(_l), h2 = w(_u), m = Math.min(h1 || 99, h2 || 99);
      if (m < 21) { if ((this.threadIn = (this.threadIn || 0) + dt) > 0.03) { this.tricks.pay('THREADED', 40 + (21 - m) * 12); this.threadCd = 1.4; this.threadIn = 0; } } else this.threadIn = 0;
    }
  }
  // skimming water pays by the metre, short hops belong to the same ride
  surf(d) { if (this.skimD < 0.5) { this.skim = this.skimD = 0; this.skimN = 99; } /* no near miss with what it lands on */ this.rideT = 0.7; const n = Math.floor(this.ride / 25); if (Math.floor((this.ride += d) / 25) > n) this.rideGo = this.tricks.pay('WATER SKIM', Math.min(500, this.ride * 1.6), this.rideGo) || this.rideGo; }
  flush() { // bank whatever style is still building up
    if (this.skim) this.tricks.pay('SKIM', Math.min(this.skim, 450)); if (this.scorch) this.tricks.pay('SCORCH', Math.min(this.scorch, 360));
    if (this.turn > 22) this.tricks.pay('HARD TURN', Math.min(this.turn * 1.3, 320)); this.skim = this.scorch = this.turn = 0;
  }
  win() {
    this.state = 'done'; this.flush(); this.tricks.tank(); this.award('DIRECT HIT', 200);
    if (this.vel.length() > 55) this.award('FULL SEND', 120);
    if (this.time - this.lastTurn < 0.6) this.award('LAST SECOND', 100);
    if (!this.crashes) this.award('CLEAN RUN', 250);
    this.emit('win');
  }
}
