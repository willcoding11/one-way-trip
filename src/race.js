// Racing friends: the room screen, the other missiles, knocks between missiles, places and results.
// Every browser flies its own missile; the others are shown where they should be right now, judged from their last report.
import * as THREE from 'three';
import { Net, WHY, REC, LIMIT, cleanCode, cleanName, letters, tab } from './net.js';
import { LEVELS } from './data.js';
import { Missile, EMOTES, makeTube } from './missile.js';
import { lane } from './lanes.js';
import { foresee } from './foresee.js';

const $ = id => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), ZERO = V();
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + Math.random() * (b - a);
const COLORS = ['#ffe21a', '#57c7ff', '#ff7a5c', '#8be06a', '#e59bff', '#ffb04a', '#6ff0d8', '#ff9ec4'], STATE = { ready: 0, fly: 1, dead: 2, done: 3, watch: 3 };
// knocks: each missile takes 0.65 of the speed they close in with, within these limits (m/s)
const KNOCK = 0.65, KNOCK_MIN = 5, KNOCK_MAX = 22, FASTEST = 260;
const TOUCHING = 1.15, SAFE_START = 2.5, SAFE_BACK = 1.3, RATE = 0.05, SOON = 0.02;
const t1 = V(), t2 = V(), t3 = V(), t4 = V(), t5 = V(), n = V(), a1 = V(), b1 = V();
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

// shortest way between two missiles, each a line of 1 m to both sides of p along d; returns the distance, out points from b to a
function apart(p, d, q, e, out) {
  const r = t3.copy(p).sub(q), b = d.dot(e), c = d.dot(r), f = e.dot(r), den = 1 - b * b; let s = den > 1e-4 ? clamp((b * f - c) / den, -1, 1) : 0; const u = clamp(b * s + f, -1, 1); s = clamp(b * u - c, -1, 1);
  out.copy(r).addScaledVector(d, s).addScaledVector(e, -u); return out.length();
}

// another player's missile
export class Ghost {
  constructor(c, m) {
    this.c = c; this.pid = m.pid; this.slot = m.slot; this.skin = m.skin; this.p = V(); this.v = V(); this.turn = V(); this.nose = V(0, 1, 0); this.ahead = V(0, 1, 0); this.pos = V(); this.prev = V(); this.dir = V(0, 1, 0); this.err = V(); this.push = V(); this.tail = V(); this.lastTail = V();
    this.t = -1e9; this.seen = -1e9; this.state = 0; this.flags = 0; this.em = 0; this.prog = this.rate = 0; this.hitT = this.passT = this.inside = -9; this.shown = false; this.near = 1e9;
    const far = () => clamp(1 - this.near / 45, 0, 1); this.m = new Missile(c.gfx.scene, { cue: (s, vol) => { const k = far(); if (k > 0.05) c.snd.play(s, vol * (c.GAIN[s] || 1) * k * k, 1, c.pan(this.pos)); }, puff: (p, s) => c.fx.cig(p, s), confetti: p => c.fx.confetti(p) }); this.m.setSkin(m.skin);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.2, this.m.skin.sides || 12), new THREE.MeshLambertMaterial({ color: COLORS[m.slot], emissive: COLORS[m.slot], emissiveIntensity: 0.35 })); band.position.y = 0.62; this.m.body.add(band);
    this.tube = makeTube(); c.gfx.scene.add(this.tube); this.tag = el('div', 'tag px', m.name); this.tag.style.color = COLORS[m.slot]; $('tags').append(this.tag);
  }
  place(s) { this.p.set(...s.p); this.pos.copy(this.p); this.prev.copy(this.p); this.nose.set(-Math.sin(s.yaw) * Math.cos(s.pitch || 0), Math.sin(s.pitch || 0), -Math.cos(s.yaw) * Math.cos(s.pitch || 0)); this.dir.copy(this.nose); this.ahead.copy(this.nose); this.tube.position.copy(this.p); this.tube.quaternion.setFromUnitVectors(UP, this.nose); }
  read(v, T, now) {
    const t = v.getFloat32(4), x = v.getFloat32(8), y = v.getFloat32(12), z = v.getFloat32(16); if (![t, x, y, z].every(Number.isFinite) || Math.abs(x) + Math.abs(y) + Math.abs(z) > 9000 || t <= this.t || t > T + 1) return;
    const dt = t - this.t, f = v.getUint8(1), st = f & 3, was = this.state; t1.set(v.getInt16(20), v.getInt16(22), v.getInt16(24)).multiplyScalar(0.01); t1.clampLength(0, FASTEST);
    const seen = was === 1 && this.shown; if (seen) { t2.copy(t1); t4.copy(this.guess(T, t5)).add(this.err); t1.copy(t2); } // where it would be shown right now
    this.p.set(x, y, z); this.v.copy(t1); t1.set(v.getInt8(26), v.getInt8(27), v.getInt8(28)); if (t1.lengthSq() > 100) this.nose.copy(t1).normalize(); this.turn.set(v.getInt8(32), v.getInt8(33), v.getInt8(34)).multiplyScalar(0.04); this.t = t; this.seen = now; this.flags = f; this.state = st; const pr = v.getUint16(30) / 20, r = (pr - this.prog) / dt; this.rate = dt < 0.5 && st === 1 && was === 1 && Math.abs(r) < FASTEST ? this.rate + (r - this.rate) * 0.4 : 0; this.prog = pr;
    this.guess(T, t5); if (seen) this.err.copy(t4).sub(t5); if (!seen || st !== 1 || this.err.length() > 14 + this.v.length() * 0.1) { this.err.set(0, 0, 0); this.prev.copy(t5); this.jump = true; }
    if (was === 1 && st === 2) this.c.far('crash', this.p, 0.75, () => { this.m.stop(); this.c.fx.boom(this.p, false, this.p.y - 6); }); if (was !== 3 && st === 3 && was) this.c.far('boom', this.p, 0.7, () => this.c.fx.boom(this.p, true, this.p.y - 1.2));
    const e = v.getUint8(2); if (e !== this.em) { this.em = e; const q = EMOTES[(e & 15) - 1]; if (q) this.m.play(q.id); else this.m.stop(); }
  }
  get on() { return !!(this.flags & 4) && this.state === 1; }
  get landed() { return !!(this.flags & 16) || this.state !== 1; }
  // never through a wall: past a surface it goes on along it
  guess(T, out) {
    foresee(this, this.c.sim.tune, T - this.t, out, this.ahead); const l = t1.copy(out).sub(this.p).length(); if (l < 0.3) return out; const h = this.c.level.world.ray(this.p, t1.divideScalar(l), l + 0.5);
    if (h) { const d = t1.copy(out).sub(h.point).dot(h.normal); if (d < 0.5) out.addScaledVector(h.normal, 0.5 - d); } return out;
  }
  along(T) { return this.prog + this.rate * clamp(T - this.t, 0, 0.5); }
  get solid() { return this.shown && this.state === 1 && !(this.flags & 32); }
  frame(dt, T, now, cam, clock) {
    const known = this.t > -1e8, fresh = now - this.seen < 1; this.tube.visible = T < 6; this.shown = this.state < 2 && (known ? fresh : T < 1); this.near = this.pos.distanceTo(cam.position);
    this.prev.copy(this.pos); if (known) { this.push.multiplyScalar(Math.exp(-dt * 6)); this.err.multiplyScalar(Math.exp(-dt * 9)).addScaledVector(this.push, dt); this.guess(T, this.pos).add(this.err); } if (this.jump) { this.prev.copy(this.pos); this.lastTail.copy(this.pos); this.jump = false; }
    this.dir.lerp(this.ahead, 1 - Math.exp(-dt * 20)).normalize(); const M = this.m; M.root.visible = this.shown && !(this.flags & 32 && T > SAFE_START && clock * 9 % 1 < 0.35); if (!this.shown) return;
    M.update(dt, this.pos, this.dir, t1.setFromMatrixColumn(cam.matrixWorld, 0), clock); M.root.updateMatrixWorld(); M.tail(this.tail); const th = this.on;
    if (th && this.near < 260) this.c.fx.exhaust(this.lastTail, this.tail, this.dir, this.v, false, M.skin.flame || 'fire', this.near > 90 ? dt * 0.5 : dt); this.lastTail.copy(this.tail); M.finMat.emissiveIntensity += ((th ? 1 : 0) - M.finMat.emissiveIntensity) * (1 - Math.exp(-dt * 20));
  }
  name(cam, w, h, behind) {
    const s = this.tag.style; if (!this.shown) { s.display = 'none'; return; } t1.copy(this.pos).applyMatrix4(cam.matrixWorldInverse); const d = -t1.z; t1.y += 1.5; t1.applyMatrix4(cam.projectionMatrix);
    if (d < 1.5 || Math.abs(t1.x) > 1.05 || Math.abs(t1.y) > 1.05) { s.display = 'none'; return; } s.display = 'block'; s.opacity = behind ? 0 : d > 140 ? 0.6 : 1; s.transform = `translate(${Math.round((t1.x + 1) / 2 * w)}px,${Math.round((1 - t1.y) / 2 * h)}px) translate(-50%,-100%)`;
  }
  gone() { this.tag.remove(); for (const o of [this.m.root, this.tube]) { this.c.gfx.scene.remove(o); o.traverse(x => { x.geometry?.dispose(); x.material?.map?.dispose(); x.material?.dispose?.(); }); } }
}

export class Race {
  // on: this browser flies or watches a race; watching: without a missile of its own
  constructor(c) {
    this.c = c; this.on = this.watching = false; this.ghosts = new Map(); this.race = this.even = 0; this.busy = ''; this.err = ''; this.done = 0; this.buf = new ArrayBuffer(REC + 2);
    c.far = (s, p, gain, f) => { const d = p.distanceTo(c.gfx.cam.position); if (d < 320) f?.(); const k = clamp(1 - d / 150, 0, 1); if (k > 0.05) c.snd.play(s, gain * k * k, rnd(0.94, 1.05), c.pan(p)); };
    this.net = new Net({ room: R => this.room(R), snap: (s, v) => this.ghost(s)?.read(v, this.T, performance.now() / 1000), hit: m => this.hit(m), note: s => this.note(s), wait: s => { this.waiting = s; this.note(s, s ? 1e9 : 0.01); }, down: s => { this.stop(); this.err = s; c.menu('room'); this.fill(); } });
    this.wire(); setInterval(() => this.board(), 200);
  }
  get T() { return this.net.R?.t0 && this.net.R.phase !== 'load' ? this.net.now() - this.net.R.t0 : -99; }
  ghost(slot) { return this.on ? this.ghosts.get(slot) : null; }
  far(...a) { this.c.far(...a); }
  note(s, t = 2.6) { const e = $('note'); e.textContent = s || this.waiting || ''; clearTimeout(this.noteT); if (t < 1e6) this.noteT = setTimeout(() => { e.textContent = this.waiting || ''; }, t * 1000); }

  // ---- the room changed
  room(R) {
    const me = this.net.self; if (!me) return; const phase = R.phase; document.body.classList.toggle('host', this.net.isHost);
    if ((phase === 'load' || phase === 'race') && me.racing && this.race !== R.race) this.enter(false);
    else if (this.on && this.race === R.race) {
      if (phase === 'load' && this.loaded && !me.ready) this.net.tell({ k: 'ready', race: R.race });
      if (phase === 'race' && this.fin && me.racing && !R.fins.some(f => f.pid === me.pid)) this.net.tell({ k: 'fin', race: R.race, ...this.fin });
      if (phase === 'race' && !me.racing && !this.watching && this.loaded) this.watch();
    }
    if (this.on && this.race !== R.race) { this.stop(); this.show(); }
    if (this.on && (phase === 'done' || phase === 'lobby') && !this.closing) { this.closing = true; const race = this.race; setTimeout(() => { if (this.on && this.race === race) { this.stop(); this.show(); } }, this.c.sim?.state === 'done' ? 2300 : 1300); }
    if (this.on) this.cast(); if (phase === 'lobby' || phase === 'done') this.c.prefetch(R.level); this.fill();
  }
  async enter(watch) {
    const R = this.net.R, race = this.race = R.race, me = this.net.self; this.on = true; this.watching = watch; this.loaded = this.closing = false; this.fin = null; this.safe = SAFE_START; this.last = 'ready'; this.waits = true; this.sentT = 0; this.shotT = -9; this.count = 9; this.follow1 = this.yaw = null; this.tilt = 0; this.look = V(); this.emo = null; this.seq = 0; this.places = []; this.landT = 0; this.dismiss(); this.label('Checkpoint');
    document.body.classList.toggle('race', true); document.body.classList.toggle('watch', watch);
    try { await this.c.load(R.level, l => ({ ...l.meta, start: lane(l.world, l.meta, me.slot) })); } catch (e) { if (e.message !== 'stale' && this.on && this.race === race) { this.leave(); this.err = 'Could not load that route.'; this.c.menu('room'); this.fill(); } return; }
    if (!this.on || this.race !== race) return; this.loaded = true; this.safe = Math.max(SAFE_START, this.T + SAFE_START); this.cast(); if (watch || this.net.R.fins.some(f => f.pid === this.net.pid)) this.watch(); else this.net.tell({ k: 'ready', race });
  }
  // one missile for every other racer
  cast() {
    if (!this.loaded || !this.net.R) return; const want = this.net.R.members.filter(m => m.racing && m.pid !== this.net.pid), L = this.c.level;
    for (const [s, g] of this.ghosts) if (!want.some(m => m.slot === s && m.pid === g.pid)) { if (g.shown) this.c.fx.puff(g.pos, 14, 6, 1.6); g.gone(); this.ghosts.delete(s); }
    for (const m of want) if (!this.ghosts.has(m.slot)) { const g = new Ghost(this.c, m); g.place(lane(L.world, L.meta, m.slot)); this.ghosts.set(m.slot, g); }
  }
  dismiss() { for (const g of this.ghosts.values()) g.gone(); this.ghosts.clear(); }
  label(s) { for (const e of [$('cRestart'), document.querySelector('#pause [data-go=restart]')]) { e.textContent = s; e.setAttribute('aria-label', s); } }
  stop() { this.on = this.watching = false; this.dismiss(); this.label('Restart'); document.body.classList.remove('race', 'watch'); if (this.c.sim) { this.c.sim.state = 'watch'; this.c.missile.stop(); } }
  show() { this.c.input.clear(); this.opened = performance.now(); this.fill(); this.c.show('room'); document.activeElement?.blur?.(); }
  leave() { this.stop(); this.net.leave(); this.busy = this.err = ''; this.waiting = ''; this.note('', 0.01); this.url(''); }

  // ---- called by the game loop
  // how much time to simulate: the flight clock follows the race clock, moving things depend on it
  clock(dt) {
    const s = this.c.sim, T = this.T; if (s.state === 'watch') { s.time = Math.max(0, T); return 0; } if (s.state === 'done') return 0;
    if (s.state === 'ready') { if (T >= 0 && this.loaded) s.launch(); else return dt; }
    const e = T - s.time - this.c.acc; if (Math.abs(e) > 0.3) { s.time = Math.max(0, s.time + e); return dt; } return Math.max(0, dt + clamp(e, -dt, dt) * 0.15);
  }
  frame(dt, clock) {
    const s = this.c.sim, T = this.T, now = performance.now() / 1000, cam = this.c.gfx.cam;
    if (s.state === 'ready') { const c = Math.ceil(-T); this.c.msg(c > 20 ? 'WAITING FOR THE OTHERS' : c > 3 ? 'GET READY' : String(c), 0.2); if (c < this.count) { if (c <= 3) this.c.snd.play('click', 0.35, c === 1 ? 0.8 : 0.7); this.count = c; } }
    if (s.state === 'fly' && this.last === 'dead') this.waits = true; this.last = s.state;
    if (s.state === 'fly' && this.waits) { if (s.landed) this.safe = Math.max(this.safe, T + SAFE_BACK); else this.waits = false; } // nobody is knocked off its start or respawn place before it took off
    const lt = this.landT; this.landT = s.state === 'fly' && s.landed && T > 4 ? lt + dt : 0; if (lt < 1.2 && this.landT >= 1.2) this.note(this.c.input.touch ? 'Thrust to take off again' : 'Space to take off again');
    const off = T - this.even - dt; this.even = Math.abs(off) > 0.25 ? T : this.even + dt + off * (1 - Math.exp(-dt * 4)); // frames do not come at even times, positions should
    for (const g of this.ghosts.values()) g.frame(dt, this.even, now, cam, clock); if (s.state === 'fly') this.knock(dt, now); this.mine ||= V(); this.mine.copy(this.c.rp);
    // how fast the nose turns, and a report at once when the thrust or the turning changes: that is what the others cannot foresee
    this.nose0 ||= V(0, 1, 0); this.turn ||= V(); this.turn0 ||= V(); const h = s.time - this.time0; if (h > 0.004) { this.turn.crossVectors(this.nose0, s.nose).multiplyScalar(h < 0.2 ? 1 / h : 0).clampLength(0, 5); this.nose0.copy(s.nose); this.time0 = s.time; } else if (!(h >= 0)) this.time0 = s.time;
    const news = s.state === 'fly' && (s.thrusting !== this.thrust0 || this.turn.distanceTo(this.turn0) > 1.5);
    if (now - this.sentT >= (news ? SOON : s.state === 'fly' || s.state === 'ready' ? RATE : 0.25) - 0.004 && T > -20 && !this.net.self?.away && (!this.watching || this.fin)) { this.sentT = now; this.thrust0 = s.thrusting; this.turn0.copy(this.turn); this.send(T); }
  }
  send(T) {
    const s = this.c.sim, v = new DataView(this.buf), o = 2, m = this.c.missile, i16 = x => clamp(Math.round(x * 100), -32000, 32000); if (m.emote && (m.emote !== this.emo || m.t < this.emoT)) this.seq = (this.seq + 1) & 15; this.emo = m.emote; this.emoT = m.t;
    v.setUint8(0, 1); v.setUint8(1, this.net.R.race & 255); v.setUint8(o, this.net.self.slot); v.setUint8(o + 1, STATE[s.state] | (s.thrusting ? 4 : 0) | (s.landed ? 16 : 0) | (T < this.safe ? 32 : 0)); v.setUint8(o + 2, m.emote ? EMOTES.indexOf(m.emote) + 1 | this.seq << 4 : 0);
    v.setFloat32(o + 4, s.state === 'fly' ? s.time : T); s.pos.toArray().forEach((x, i) => v.setFloat32(o + 8 + i * 4, x)); s.vel.toArray().forEach((x, i) => v.setInt16(o + 20 + i * 2, s.state === 'fly' ? i16(x) : 0)); s.nose.toArray().forEach((x, i) => v.setInt8(o + 26 + i, Math.round(x * 127))); v.setUint16(o + 30, clamp(s.progS * 20, 0, 65535)); this.turn.toArray().forEach((x, i) => v.setInt8(o + 32 + i, Math.round(x * 25))); this.net.snap(this.buf);
  }
  // ---- knocks. Each browser moves only its own missile and tells the other one
  knock(dt, now) {
    const s = this.c.sim, T = this.T, me = this.c.rp, was = this.mine || me;
    for (const g of this.ghosts.values()) {
      const d0 = g.pos.distanceTo(me); if (!g.solid || T < this.safe) { g.inside = d0 < 2.5 ? now : -9; continue; }
      if (now - g.inside < 1.5) { if (d0 < 2.2) continue; g.inside = -9; } // flying through each other when the grace ends: first apart, then knocks
      const rel = t1.copy(s.vel).sub(g.v).length(), way = t1.copy(me).sub(was).sub(t2.copy(g.pos).sub(g.prev)).length(), steps = clamp(Math.ceil(way / 0.7), 2, 14); if (d0 < 9 && now - g.passT > 1.4 && rel > 24) { g.passT = now; this.c.snd.play('whoosh', 0.4, rnd(0.95, 1.2), this.c.pan(g.pos)); }
      if (d0 > 4 + way || now - g.hitT < 0.4) continue; let hit = false; for (let k = 1; k <= steps && !hit; k++) hit = apart(a1.lerpVectors(was, me, k / steps), s.nose, b1.lerpVectors(g.prev, g.pos, k / steps), g.dir, n) < TOUCHING; if (!hit) continue;
      if (n.lengthSq() < 0.01) n.set(1, 0, 0).multiplyScalar(this.net.self.slot > g.slot ? 1 : -1); n.normalize(); const j = clamp(-t1.copy(s.vel).sub(g.v).dot(n) * KNOCK, KNOCK_MIN, KNOCK_MAX);
      g.hitT = now; this.shove(n, j, g); this.net.tell({ k: 'hit', to: g.slot, n: n.toArray().map(x => Math.round(x * 100) / 100), j: Math.round(j * 10) / 10 });
    }
  }
  shove(dir, j, g) {
    const s = this.c.sim; s.vel.addScaledVector(dir, j); if (s.landed) { s.landed = false; s.vel.y = Math.max(s.vel.y, 5); this.c.missile.stop(); } s.nose.addScaledVector(dir, j / 90).normalize(); s.shieldT = s.time + 0.9; g.push.addScaledVector(dir, -j);
    t4.copy(this.c.rp).add(g.pos).multiplyScalar(0.5); this.c.fx.bump(t4, dir); this.c.snd.play('bump' + (1 + Math.random() * 3 | 0), clamp(j / 18, 0.35, 0.9), rnd(0.88, 1.1)); this.c.shake(j / 30); if (this.c.input.touch) navigator.vibrate?.(25); this.knocks = (this.knocks || 0) + 1;
  }
  hit(m) {
    const g = this.ghost(m.from), me = this.net.self; if (!g || !me || !Array.isArray(m.n) || !m.n.every(Number.isFinite) || m.n.length !== 3 || !Number.isFinite(m.j)) return; const now = performance.now() / 1000, s = this.c.sim;
    if (m.to !== me.slot) { if (g.shown && g.near < 90) this.c.far('bump1', g.pos, 0.5, () => this.c.fx.bump(g.pos, UP)); return; }
    if (!s || s.state !== 'fly' || this.T < this.safe || now - g.inside < 1.5 || now - g.hitT < 0.5 || g.pos.distanceTo(s.pos) > 12 + t1.copy(s.vel).sub(g.v).length() * 0.3) return; t2.set(...m.n); if (t2.lengthSq() < 0.1) return; g.hitT = now; this.shove(t2.normalize().negate(), clamp(m.j, 0, KNOCK_MAX), g);
  }
  finish() { const s = this.c.sim; this.fin = { t: Math.floor(s.time * 100) / 100, style: s.style }; this.c.D.scrap += 40 + Math.round(s.style / 20); this.c.D.runs++; this.c.save.write(); this.net.tell({ k: 'fin', race: this.race, ...this.fin }); }
  // back to the last checkpoint, the clock keeps running
  reset() { if (this.c.screen === 'pause') this.c.resume(); if (this.c.sim?.state === 'fly') this.c.sim.crash('reset'); }

  // ---- watching
  watch() { const s = this.c.sim; if (!this.on || !s) return; s.state = 'watch'; s.vel.set(0, 0, 0); this.watching = true; this.c.missile.stop(); this.c.input.clear(); this.c.input.active = false; document.body.classList.add('watch'); }
  next(d) { const l = this.order().filter(m => this.ghosts.get(m.slot)?.state < 3).map(m => m.slot); this.yaw = null; if (l.length) this.follow1 = l[(l.indexOf(this.follow1) + d + l.length) % l.length]; }
  key(c) { if (!this.watching || !this.on) return false; if (['ArrowRight', 'ArrowDown', 'Space', 'KeyD'].includes(c)) this.next(1); else if (['ArrowLeft', 'ArrowUp', 'KeyA'].includes(c)) this.next(-1); else return false; return true; }
  // camera behind another missile, or around the tank when nobody is left
  follow(dt) {
    const c = this.c.gfx.cam, s = this.c.sim, W = this.c.level.world; if (!this.on) s.time += dt; let g = this.ghosts.get(this.follow1); if (!g || g.state === 3) { this.follow1 = this.order().map(m => m.slot).find(x => this.ghosts.get(x)?.state < 3) ?? null; g = this.ghosts.get(this.follow1); }
    if (g && this.on) { // turns with the flight, but slowly enough to follow when it reverses
      const v = g.v, sp = v.length(), hs = Math.hypot(v.x, v.z); this.yaw ??= hs > 3 ? Math.atan2(-v.x, -v.z) : Math.hypot(g.dir.x, g.dir.z) > 0.1 ? Math.atan2(-g.dir.x, -g.dir.z) : this.c.level.meta.start.yaw; if (hs > 4 && !g.landed) { const e = Math.atan2(-v.x, -v.z) - this.yaw; this.yaw += clamp(Math.atan2(Math.sin(e), Math.cos(e)) * 2.6 * Math.min(1, hs / 20), -2.4, 2.4) * dt; }
      const el = clamp(Math.atan2(g.landed ? 0 : v.y, Math.max(hs, 9)) * Math.min(1, sp / 18) * 0.6, -0.95, 0.65), q = Math.cos(this.tilt += (el - this.tilt) * (1 - Math.exp(-dt * 3.2))); this.look.set(-Math.sin(this.yaw) * q, Math.sin(this.tilt), -Math.cos(this.yaw) * q); let far = 0; // straight behind if there is room, otherwise higher or to the side
      for (const [up, side] of [[0.32, 0], [0.9, 0], [0.7, 1.2], [0.7, -1.2], [2.5, 0]]) { t2.set(-this.look.x - this.look.z * side, -this.look.y + up, -this.look.z + this.look.x * side).normalize(); const h = W.ray(g.pos, t2, 12), d = h ? h.distance - 0.6 : 11; if (d > far) { far = d; t3.copy(g.pos).addScaledVector(t2, d); } if (far > 5) break; }
      if (far < 3) t3.copy(g.pos).addScaledVector(UP, 7); c.position.lerp(t3, c.position.distanceTo(t3) > 60 ? 1 : 1 - Math.exp(-dt * 16)); t4.copy(g.pos).addScaledVector(this.look, 6); }
    else { const a = performance.now() / 1000 * 0.12, R = 22; this.yaw = null; t3.copy(s.target).add(t1.set(Math.sin(a) * R, 8, Math.cos(a) * R)); t4.copy(s.target).setY(s.target.y + 2.5); t2.copy(t3).sub(t4).normalize(); const h = W.ray(t4, t2, R); if (h) t3.copy(h.point).addScaledVector(t2, -1); c.position.lerp(t3, c.position.distanceTo(t3) > 60 ? 1 : 1 - Math.exp(-dt * 3)); }
    if (c.view) c.clearViewOffset(); c.up.copy(UP); c.lookAt(t4); c.fov = this.c.gfx.baseFov; c.updateProjectionMatrix(); this.c.rp.copy(c.position);
  }

  // ---- display
  // racers, first to last
  order() { const R = this.net.R; if (!R) return []; const T = this.c.sim?.state === 'fly' ? this.c.sim.time : this.T, pr = m => m.pid === this.net.pid ? this.c.sim?.progS || 0 : this.ghosts.get(m.slot)?.along(T) || 0, fin = m => { const i = R.fins.findIndex(f => f.pid === m.pid); return i < 0 ? 99 : i; }; const old = m => { const i = this.places?.indexOf(m.pid) ?? -1; return i < 0 ? 99 : i; };
    // from the places before: a pass counts from 2.5 m on, or two missiles side by side would swap all the time
    const l = R.members.filter(m => m.racing).sort((a, b) => fin(a) - fin(b) || old(a) - old(b)); for (let k = 1; k < l.length; k++) for (let i = 1; i < l.length; i++) if (fin(l[i - 1]) === 99 && pr(l[i]) > pr(l[i - 1]) + 2.5) [l[i - 1], l[i]] = [l[i], l[i - 1]];
    this.places = l.map(m => m.pid); return l;
  }
  tags() { const c = this.c.gfx.cam; c.updateMatrixWorld(); for (const g of this.ghosts.values()) g.name(c, innerWidth, innerHeight, this.watching && g.slot === this.follow1); }
  board() {
    if (!this.on || !this.loaded || !this.net.R) return; const R = this.net.R, o = this.order(), i = o.findIndex(m => m.pid === this.net.pid), box = $('rank'), small = innerWidth < 700 || innerHeight < 500, rows = small && o.length > 4 ? o.slice(clamp(i - 1, 0, o.length - 4), clamp(i - 1, 0, o.length - 4) + 4) : o; if (R.phase === 'load') { box.textContent = ''; return; }
    box.textContent = ''; if (i >= 0) { const p = el('div', 'place', String(i + 1)); p.append(el('small', '', `/${o.length}`)); box.append(p); }
    for (const m of rows) { const f = R.fins.find(x => x.pid === m.pid), g = this.ghosts.get(m.slot), r = el('div', m.pid === this.net.pid ? 'me' : m.away || g && this.T > 1 && !g.shown && g.state < 2 ? 'off' : ''), c = el('i'); c.style.background = COLORS[m.slot]; r.append(el('b', '', String(o.indexOf(m) + 1)), c, el('span', '', m.name)); if (f) r.append(el('em', '', this.c.fmt(f.t))); box.append(r); }
    const end = (R.over || R.t0 + LIMIT) - this.net.now(); if (R.phase === 'race' && end < 41) box.append(el('div', 'left', `Ends in ${Math.max(0, Math.ceil(end))}`));
    if (this.watching) $('specName').textContent = this.ghosts.has(this.follow1) ? `Watching ${R.members.find(m => m.slot === this.follow1)?.name || ''}` : 'Waiting for the results';
  }
  hint(touch) { return this.watching ? '' : '<span>The clock starts by itself</span><br>' + (touch ? '<span>Left thumb turns the nose</span><span><b>Go</b> burns: tap it</span>' : '<span><b>Space</b> burns: tap it</span><span><b>Arrows</b> turn the nose</span><span><b>R</b> back to the last checkpoint</span>'); }

  // ---- room screen
  wire() {
    const go = f => () => { this.c.snd.play('click', 0.28); f(); }; $('oName').value = this.c.D.name || ''; for (const e of [$('oIn'), $('oName')]) e.onkeydown = x => { if (x.key === 'Enter') { x.preventDefault(); if (cleanCode($('oIn').value).length === 6) this.join(); else e === $('oName') ? this.create() : this.join(); } else if (x.key === 'Escape') this.c.go('home'); };
    $('oName').oninput = e => { const v = $('oName').value, c = letters(v); if (!e.isComposing && c !== v) $('oName').value = c; };
    $('oIn').oninput = () => { const v = $('oIn').value; $('oIn').value = cleanCode(/room=/i.test(v) ? v.split(/room=/i)[1] : v); }; $('oNew').onclick = go(() => this.create()); $('oJoin').onclick = go(() => this.join()); $('oShare').onclick = go(() => this.share());
    const pick = d => go(() => { const i = LEVELS.findIndex(l => l.id === this.net.R.level); this.net.pick(LEVELS[(i + d + LEVELS.length) % LEVELS.length].id); }); $('oPrev').onclick = pick(-1); $('oFwd').onclick = pick(1);
    const start = d => go(() => { if (performance.now() - this.opened < 700) return; this.c.full(); const i = LEVELS.findIndex(l => l.id === this.net.R.level); this.net.start(LEVELS[(i + d) % LEVELS.length].id); }); $('oStart').onclick = start(0); $('oNext').onclick = start(1);
    $('oWatch').onclick = go(() => { const R = this.net.R; if (R && !this.on && (R.phase === 'race' || R.phase === 'load')) this.enter(true); }); $('specPrev').onclick = () => this.next(-1); $('specNext').onclick = () => this.next(1); $('specMenu').onclick = () => this.c.pause();
  }
  url(code) { const u = new URL(location.href); if (code) u.searchParams.set('room', code); else u.searchParams.delete('room'); tab.set('room', code); history.replaceState(null, '', u); }
  link() { return `${location.origin}${location.pathname}?room=${this.net.R.code}`; }
  async connect(f, text) {
    if (this.busy) return; const D = this.c.D; D.name = $('oName').value.trim() ? cleanName($('oName').value) : ''; this.c.save.write(); this.c.full(); this.err = ''; this.busy = text; this.fill();
    try { await f(D.name || 'Pilot'); this.busy = ''; this.url(this.net.R.code); this.fill(); } catch (e) { if (e.message === 'stopped') return; this.busy = ''; this.err = WHY[e.message] || WHY.service; this.url(''); if (!WHY[e.message]) console.error(e); this.fill(); }
  }
  create() { return this.connect(x => this.net.create(x, this.c.D.skin, 'green-halt'), 'Opening a room'); }
  join() { const code = cleanCode($('oIn').value); if (code.length !== 6) { this.err = WHY.code; return this.fill(); } return this.connect(x => this.net.join(code, x, this.c.D.skin), 'Looking for the room'); }
  // from a link, or back after a reload of this tab
  open(code) {
    code = cleanCode(code); const back = tab.get('room') === code; $('oIn').value = code; $('room').classList.add('asked'); this.fill(); this.c.show('room');
    if (back) this.connect(async x => { const s = this.c.D.skin; for (let i = 0; i < 3; i++) try { return await this.net.join(code, x, s); } catch (e) { if (!(e.message === 'nobody' && i < 2) && !(e.message === 'service' && i < 2)) { if (e.message === 'nobody') break; throw e; } await new Promise(r => setTimeout(r, 1500)); } return this.net.create(x, s, 'green-halt', code); }, 'Back to the room'); // it was the only one in there: open it again
    else if (this.c.D.name) this.join(); else { this.err = ''; $('oName').focus(); }
  }
  async share() {
    const url = this.link(), b = $('oShare'), say = s => { b.textContent = s; setTimeout(() => { b.textContent = 'Share link'; }, 1800); }; if (this.c.input.touch && navigator.share) { try { await navigator.share({ title: 'One Way Trip', text: 'Race me in One Way Trip', url }); } catch { /* closed again */ } return; }
    try { await navigator.clipboard.writeText(url); say('Link copied'); } catch { prompt('Copy this link', url); }
  }
  // true: handled here
  go(to) { if (to === 'end') { this.net.end(); return true; } if (to === 'leave') { this.leave(); this.c.go('home'); return true; } if (to === 'home' && (this.net.R || this.busy)) this.leave(); if (to === 'home') { this.err = ''; this.url(''); $('room').classList.remove('asked'); $('oIn').value = ''; } if (to === 'room') this.fill(); return false; }
  fill() {
    const R = this.net.R, box = $('room'), host = this.net.isHost, open = !!R; box.dataset.v = open ? 'in' : 'enter'; const news = $('oMsg'); news.textContent = this.busy ? this.busy + '...' : this.err; news.className = this.err && !this.busy ? 'bad' : ''; for (const i of ['oNew', 'oJoin', 'oName', 'oIn']) $(i).disabled = !!this.busy;
    $('oBack').textContent = open ? 'Leave room' : 'Back'; $('oTitle').textContent = !open ? 'Race friends' : R.phase === 'done' ? 'Results' : 'Room'; $('oCount').textContent = open ? `${R.members.length} of 8` : ''; if (!open) return; $('oCode').textContent = R.code;
    const L = $('oList'), me = this.net.pid, done = R.phase === 'done', lv = LEVELS.find(l => l.id === R.level), running = R.phase === 'race' || R.phase === 'load', left = R.members.filter(m => !done || !R.fins.some(f => f.pid === m.pid)); L.textContent = '';
    const row = (m, place, f) => { const r = el('div', 'pl' + (m.pid === me ? ' me' : '') + (m.away ? ' off' : '')), c = el('i'); c.style.background = COLORS[m.slot]; r.append(el('b', '', place), c, el('span', '', m.name), el('small', '', m.away ? 'reconnecting' : m.pid === R.host ? 'host' : ''), el('em', 'n', f ? this.c.fmt(f.t) : ''), el('em', 'n sty', f ? `${this.c.num(f.style)} style` : ''), el('em', 'dnf', !f && done ? m.ran ? 'did not finish' : 'next race' : ''), el('em', 'w', m.wins ? `${m.wins} won` : '')); L.append(r); };
    if (done) R.fins.forEach((f, i) => { const m = R.members.find(x => x.pid === f.pid); row(m || { ...f, wins: 0 }, String(i + 1), f); }); for (const m of left) row(m, done ? '-' : '');
    $('oLevel').textContent = lv.name; $('oVia').textContent = lv.via; $('oPrev').hidden = $('oFwd').hidden = !host || running; $('oStart').hidden = !host || running; $('oStart').textContent = done ? 'Again' : 'Start'; $('oNext').hidden = !host || !done; $('oWatch').hidden = !running;
    const h = R.members.find(m => m.pid === R.host)?.name || ''; $('oWait').textContent = running ? 'A race is on. You are in the next one.' : host ? (R.members.length < 2 ? 'Send your friends the link, or tell them the code.' : '') : `${h} picks the route and starts.`;
  }
}
