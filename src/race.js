// Racing friends: the room screen, the other missiles, knocks between missiles, places and results.
// Every browser flies its own missile; the others are shown where they should be right now, judged from their last report.
import * as THREE from 'three';
import { Net, WHY, REC, LIMIT, TIMED, RANDOM, roundOf, ROUNDS, POINTS, LIVES, livesOf, checked, delayOf, tubed, ranked, winners, cleanCode, cleanName, letters, tab } from './net.js';
import { LEVELS, ARENAS, isArena, levelOf, styleScrap } from './data.js';
import { Missile, EMOTES, groundSpot } from './missile.js';
import { lane } from './lanes.js';
import { foresee } from './foresee.js';
import { Platform } from './platform.js';
import { Voice } from './voice.js';
import { voiceIcons } from './icons.js';
import { Launcher } from './launcher.js';
import { T as FLIGHT } from './sim.js';
import { tagOf, heldOf } from './tag.js';
import { Bot, BOTS } from './bots.js';
import { TagView } from './tagview.js';

const $ = id => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), ZERO = V();
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + Math.random() * (b - a);
const COLORS = ['#ffe21a', '#57c7ff', '#ff7a5c', '#8be06a', '#e59bff', '#ffb04a', '#6ff0d8', '#ff9ec4'], STATE = { ready: 0, fly: 1, dead: 2, done: 3, watch: 3 };
// knocks: each missile takes 0.65 of the speed they close in with, within these limits (m/s)
const KNOCK = 0.65, KNOCK_MIN = 5, KNOCK_MAX = 22, FASTEST = 260;
const TOUCHING = 1.15, SAFE_START = 2.5, SAFE_BACK = 1.3, RATE = 0.05, SOON = 0.02;
// the shot out of the tube, m/s upwards: high enough to clear it, slow enough to fall back without a crash. Heights of the own and the shared tube
const t1 = V(), t2 = V(), t3 = V(), t4 = V(), t5 = V(), n = V(), a1 = V(), b1 = V(), eye = V();
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

// shortest way between two missiles, each a line of 1 m to both sides of p along d; returns the distance, out points from b to a
function apart(p, d, q, e, out) {
  const r = t3.copy(p).sub(q), b = d.dot(e), c = d.dot(r), f = e.dot(r), den = 1 - b * b; let s = den > 1e-4 ? clamp((b * f - c) / den, -1, 1) : 0; const u = clamp(b * s + f, -1, 1); s = clamp(b * u - c, -1, 1);
  out.copy(r).addScaledVector(d, s).addScaledVector(e, -u); return out.length();
}

// another player's missile
export class Ghost {
  constructor(c, m) {
    this.c = c; this.pid = m.pid; this.slot = m.slot; this.skin = m.skin; this.boom = m.boom; this.p = V(); this.v = V(); this.turn = V(); this.nose = V(0, 1, 0); this.ahead = V(0, 1, 0); this.pos = V(); this.prev = V(); this.dir = V(0, 1, 0); this.err = V(); this.push = V(); this.tail = V(); this.lastTail = V();
    this.t = -1e9; this.seen = -1e9; this.state = 0; this.flags = 0; this.em = 0; this.prog = this.rate = 0; this.hitT = this.passT = this.inside = -9; this.shown = false; this.near = 1e9;
    const far = () => clamp(1 - this.near / 45, 0, 1); this.m = new Missile(c.gfx.scene, { cue: (s, vol) => { const k = far(); if (k > 0.05) c.snd.play(s, vol * (c.GAIN[s] || 1) * k * k, 1, c.pan(this.pos)); }, puff: (p, s) => c.fx.cig(p, s), aim: () => groundSpot(c.level.world, this.pos, this.v, this.v), bang: p => c.far('crash', p, 0.45, () => c.fx.boom(p, false, p.y)) }); this.m.setSkin(m.skin);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.4 + (this.m.skin.fat || 0), 0.4 + (this.m.skin.fat || 0), 0.2, this.m.skin.sides || 12), new THREE.MeshLambertMaterial({ color: COLORS[m.slot], emissive: COLORS[m.slot], emissiveIntensity: 0.35 })); band.position.y = 0.62; this.m.body.add(band);
    this.tag = el('div', 'tag px', m.name); this.tag.style.color = COLORS[m.slot]; $('tags').append(this.tag);
  }
  place(s) { for (const v of [this.p, this.pos, this.prev]) v.set(...s.p); for (const v of [this.nose, this.ahead, this.dir]) v.copy(UP); }
  read(v, T, now) {
    const t = v.getFloat32(4), x = v.getFloat32(8), y = v.getFloat32(12), z = v.getFloat32(16); if (![t, x, y, z].every(Number.isFinite) || Math.abs(x) + Math.abs(y) + Math.abs(z) > 9000 || t <= this.t || t > T + 1) return;
    const dt = t - this.t, f = v.getUint8(1), st = f & 3, was = this.state; t1.set(v.getInt16(20), v.getInt16(22), v.getInt16(24)).multiplyScalar(0.01); t1.clampLength(0, FASTEST);
    const seen = was === 1 && this.shown; if (seen) { t2.copy(t1); t4.copy(this.guess(T, t5)).add(this.err); t1.copy(t2); } // where it would be shown right now
    this.p.set(x, y, z); this.v.copy(t1); t1.set(v.getInt8(26), v.getInt8(27), v.getInt8(28)); if (t1.lengthSq() > 100) this.nose.copy(t1).normalize(); this.turn.set(v.getInt8(32), v.getInt8(33), v.getInt8(34)).multiplyScalar(0.04); this.t = t; this.seen = now; this.flags = f; this.state = st; const pr = v.getUint16(30) / 20, r = (pr - this.prog) / dt; this.rate = dt < 0.5 && st === 1 && was === 1 && Math.abs(r) < FASTEST ? this.rate + (r - this.rate) * 0.4 : 0; this.prog = pr;
    this.guess(T, t5); if (seen) this.err.copy(t4).sub(t5); if (!seen || st !== 1 || this.err.length() > 14 + this.v.length() * 0.1) { this.err.set(0, 0, 0); this.prev.copy(t5); this.jump = true; }
    if (st === 1 && was !== 1) this.shot?.(!was && T < 5); if (was === 1 && st === 2) this.c.far('crash', this.p, 0.75, () => { this.m.stop(); this.c.fx.boom(this.p, false, this.p.y - 6); }); if (was !== 3 && st === 3 && was) if (this.c.sim?.free) this.c.raid(this); else this.c.blast.hit(this.p, t1.copy(this.ahead).multiplyScalar(45), false, this.boom);
    const e = v.getUint8(2); if (e !== this.em) { this.em = e; const q = EMOTES[(e & 15) - 1]; if (q) this.m.play(q.id); else this.m.stop(); }
  }
  get on() { return !!(this.flags & 4) && this.state === 1; }
  get landed() { return !!(this.flags & 16) || this.state !== 1; }
  // never through a wall: past a surface it goes on along it
  guess(T, out) {
    foresee(this, FLIGHT, T - this.t, out, this.ahead); const l = t1.copy(out).sub(this.p).length(); if (l < 0.3) return out; const h = this.c.level.world.ray(this.p, t1.divideScalar(l), l + 0.5);
    if (h) { const d = t1.copy(out).sub(h.point).dot(h.normal); if (d < 0.5) out.addScaledVector(h.normal, 0.5 - d); } return out;
  }
  along(T) { return this.prog + this.rate * clamp(T - this.t, 0, 0.5); }
  get solid() { return this.shown && this.state === 1 && !(this.flags & 32); }
  // calm: no blinking while nobody can bump into it, tag shows that in its own way
  frame(dt, T, now, cam, clock, calm) {
    const known = this.t > -1e8, fresh = now - this.seen < 1; this.shown = this.state < 2 && (known ? fresh : T < 4) && !(this.inTube && !this.state); this.near = this.pos.distanceTo(cam.position);
    this.prev.copy(this.pos); if (known) { this.push.multiplyScalar(Math.exp(-dt * 6)); this.err.multiplyScalar(Math.exp(-dt * 9)).addScaledVector(this.push, dt); this.guess(T, this.pos).add(this.err); } if (this.jump) { this.prev.copy(this.pos); this.lastTail.copy(this.pos); this.jump = false; }
    this.dir.lerp(this.ahead, 1 - Math.exp(-dt * 20)).normalize(); const M = this.m; M.root.visible = this.shown && !(!calm && this.flags & 32 && T > SAFE_START && clock * 9 % 1 < 0.35); if (!this.shown) return this.skim(dt);
    M.update(dt, this.pos, this.dir, t1.setFromMatrixColumn(cam.matrixWorld, 0), clock); M.root.updateMatrixWorld(); M.tail(this.tail); const th = this.on;
    if (th && this.near < 260) this.c.fx.exhaust(this.lastTail, this.tail, this.dir, this.v, M.skin.flame || 'fire', this.near > 90 ? dt * 0.5 : dt); this.lastTail.copy(this.tail); M.finMat.emissiveIntensity += ((th ? 1 : 0) - M.finMat.emissiveIntensity) * (1 - Math.exp(-dt * 20)); this.skim(dt);
  }
  // over water: the same spray, wake and hiss as the own missile
  skim(dt) {
    const w = this.c.water, s = this.c.sim, on = this.shown && !!(this.flags & 64) && this.state === 1 && this.near < 300, u = on && w.under(this.c.level, this.pos, s.time); if (!u && !this.wake) return; this.wake ||= w.wake();
    if (u) { if (!this.wake.on) { w.splash(this.pos, this.v, u.y, 6, u.m); this.c.far('splash', this.pos, 0.25); } w.hiss(this.v.length(), this.near); } this.wake.step(dt, !!u, this.pos, this.v, u ? u.y : 0, u ? u.m : null, s.time, this.near > 90 ? 0.5 : 1);
  }
  name(cam, w, h, behind, up = 0) {
    const s = this.tag.style; if (!this.shown) { s.display = 'none'; return; } t1.copy(this.pos).applyMatrix4(cam.matrixWorldInverse); const d = -t1.z; t1.y += 1.5; t1.applyMatrix4(cam.projectionMatrix);
    if (d < 1.5 || Math.abs(t1.x) > 1.05 || Math.abs(t1.y) > 1.05) { s.display = 'none'; return; } s.display = 'block'; s.opacity = behind ? 0 : d > 140 ? 0.6 : 1; s.transform = `translate(${Math.round((t1.x + 1) / 2 * w)}px,${Math.round((1 - t1.y) / 2 * h)}px) translate(-50%,${-100 - 90 * up}%)`;
  }
  gone() { if (this.wake) this.c.water.drain(this.wake); this.m.stop(); this.tag.remove(); this.c.gfx.scene.remove(this.m.root); this.m.root.traverse(x => { x.geometry?.dispose(); x.material?.map?.dispose(); x.material?.dispose?.(); }); }
}

export class Race {
  // on: this browser flies or watches a race; watching: without a missile of its own
  constructor(c) {
    this.c = c; this.on = this.watching = false; this.ghosts = new Map(); this.guns = new Map(); this.pics = new Map(); this.race = this.even = 0; this.busy = ''; this.err = ''; this.done = 0; this.buf = new ArrayBuffer(REC + 2);
    c.far = (s, p, gain, f) => { const d = p.distanceTo(c.gfx.cam.position); if (d < 320) f?.(); const k = clamp(1 - d / 150, 0, 1); if (k > 0.05) c.snd.play(s, gain * k * k, rnd(0.94, 1.05), c.pan(p)); };
    // freestyle: another player hit a tank. It is gone for a moment here too, with the whole show unless the own one is still running
    c.raid = g => {
      const s = c.sim, F = s.free; let q = null, d = 14; for (const x of F.targets) { const e = F.place(x, s.time).distanceTo(g.p); if (e < d) { d = e; q = x; } } if (!q) return;
      if (s.state !== 'done') { c.free.arena.put(c.free.tank, q.i, s.time); c.blast.hit(g.p, t1.copy(g.ahead).multiplyScalar(45), false, g.boom); } else c.far('crash', g.p, 0.75, () => c.fx.boom(g.p, false, g.p.y - 2)); q.back = Math.max(q.back, s.time + 4);
    };
    this.net = new Net({ room: R => this.room(R), snap: (s, v) => this.ghost(s)?.read(v, this.T, performance.now() / 1000), hit: m => this.hit(m), emote: m => { const p = this.net.R?.members.find(x => x.slot === m.from), e = EMOTES[m.i]; if (p && e && p.pid !== this.net.pid) this.lobby.emote(p.pid, e.id); }, voice: m => this.voice.on(m), note: s => this.note(s), wait: s => { this.waiting = s; this.note(s, s ? 1e9 : 0.01); }, sees: (a, b) => this.sees(a, b), down: s => { const to = this.free ? 'free' : 'room'; this.stop(); this.err = s; c.menu(to); this.fill(); } });
    this.lobby = new Platform({ gfx: c.gfx, snd: c.snd, GAIN: c.GAIN, colors: COLORS, box: $('oScene') }); this.voice = new Voice({ net: this.net, snd: c.snd, set: c.D.set, save: c.save, note: (s, t) => this.note(s, t) }); this.colors = COLORS; this.view = new TagView(c, this); this.bots = []; this.seen = []; this.report = (slot, r) => this.net.fly(slot, r); this.wire(); setInterval(() => this.marks(), 100); setInterval(() => { this.board(); this.left(); }, 200);
  }
  get T() { return this.net.R?.t0 && this.net.R.phase !== 'load' ? this.net.now() - this.net.R.t0 : -99; }
  ghost(slot) { return this.on ? this.ghosts.get(slot) : null; }
  // seconds between the start of the race and the own launch, and the own clock: it starts at the own launch
  get delay() { return delayOf(this.net.R, this.net.self?.slot); }
  // limited lives: missiles lost in this round, also before a reload of the page, and whether that was the last one
  get lost() { return this.base.lost + (this.c.sim?.crashes || 0); }
  get spent() { const n = this.on && !this.watching && livesOf(this.net.R); return !!n && this.lost >= n; }
  crashed() { const R = this.net.R, n = this.on && livesOf(R); if (n) this.net.tell({ k: 'lost', race: this.race, n: Math.min(n, this.lost), far: Math.round(this.far) }); return this.spent; }
  alive(m) { const g = this.ghosts.get(m.slot); return !!g && g.state < 3 && !(m.out && performance.now() - g.outT > 1200); } // still worth watching
  get arena() { return this.on && isArena(this.net.R?.level); }
  get timed() { return this.arena && (this.net.R.timed || this.tag); }
  get tag() { return this.on && tagOf(this.net.R); }
  // the room was made in the Freestyle screen and stays there
  get free() { return !!(this.net.R || this.net.was)?.free; }
  // nothing between two places
  sees(a, b) { const W = this.loaded && this.c.level?.world, l = a.distanceTo(b); return !W || l < 1 || !W.ray(a, eye.copy(b).sub(a).divideScalar(l), l); }
  // alone against bots: the round waits while a menu is open
  halt(s) { this.held = this.net.local && this.on && ['pause', 'map', 'settings', 'help'].includes(s); if (this.net.local) this.net.hold(this.held); }
  // the clock on screen
  face(t) { const n = this.timed && roundOf(this.net.R); return n ? clamp(n - this.T, 0, n) : this.own(t); }
  own(t) { return Math.max(0, t - this.delay); }
  far(...a) { this.c.far(...a); }
  note(s, t = 2.6) { const e = $('note'); e.textContent = s || this.waiting || ''; clearTimeout(this.noteT); if (t < 1e6) this.noteT = setTimeout(() => { e.textContent = this.waiting || ''; }, t * 1000); }

  // ---- the room changed
  room(R) {
    const me = this.net.self; if (!me) return; const phase = R.phase; document.body.classList.toggle('host', this.net.isHost); tab.set('free', this.net.isHost && R.free && !this.net.local ? JSON.stringify({ tag: R.tag, map: R.queue[0] }) : '');
    if ((phase === 'load' || phase === 'race') && me.racing && this.race !== R.race) this.enter(false);
    else if (this.on && this.race === R.race) {
      if (phase === 'load' && this.loaded && !me.ready) this.net.tell({ k: 'ready', race: R.race });
      if (phase === 'race' && this.fin && me.racing && !R.fins.some(f => f.pid === me.pid)) this.net.tell({ k: 'fin', race: R.race, ...this.fin });
      if (phase === 'race' && this.loaded && !this.fin && me.racing && !this.watching && livesOf(R) && Math.min(R.lives, this.lost) > me.lost) this.crashed();
      if (phase === 'race' && !me.racing && !this.watching && this.loaded) this.watch();
    }
    if (this.on && this.race !== R.race) { this.stop(); this.show(); }
    if (this.on && (phase === 'done' || phase === 'lobby') && !this.closing) { this.closing = true; const race = this.race; setTimeout(() => { if (this.on && this.race === race) { this.stop(); this.show(); } }, this.c.sim?.state === 'done' ? Math.max(3500, this.c.blast.left * 1000 + 200) : this.spent ? 1900 : 1300); }
    if (this.on) this.cast(); else if (['room', 'free', 'tally'].includes(this.c.screen) && this.c.screen !== this.page) return this.show();
    if (R.then && this.wanted !== R.then) { this.wanted = R.then; clearTimeout(this.fetchT); this.fetchT = setTimeout(() => this.c.prefetch(R.then), phase === 'done' ? 0 : 1500); } this.fill();
  }
  async enter(watch) {
    const R = this.net.R, race = this.race = R.race, me = this.net.self; this.on = true; this.watching = watch; this.loaded = this.closing = false; this.fin = null; this.safe = SAFE_START; this.last = 'ready'; this.waits = true; this.sentT = 0; this.shotT = -9; this.count = 9; this.follow1 = this.yaw = null; this.tilt = 0; this.gaze = V(); this.emo = null; this.seq = 0; this.places = []; this.landT = 0; this.dismiss(); this.label(isArena(R.level) ? 'Restart' : checked(R) ? 'Checkpoint' : 'Start'); this.base = { combo: me.combo, total: me.total, lost: me.lost }; this.far = me.far; this.top = 0; this.buzz = false;
    document.body.classList.toggle('race', true); document.body.classList.toggle('timed', this.timed); document.body.classList.toggle('catch', this.tag); document.body.classList.toggle('solo', this.net.local); document.body.classList.toggle('watch', watch);
    try { await this.c.load(R.level, l => ({ ...l.meta, start: lane(l.world, l.meta, this.place(me.slot)) })); } catch (e) { if (e.message !== 'stale' && this.on && this.race === race) { const to = this.free ? 'free' : 'room'; this.leave(); this.err = 'Could not load that route.'; this.c.menu(to); this.fill(); } return; }
    if (!this.on || this.race !== race) return; this.loaded = true; if (this.tag) this.chase(); this.c.sim.checks = checked(R); this.safe = Math.max(SAFE_START + this.delay, this.T + SAFE_START); this.cast(); if (watch || this.net.self.out || this.net.R.fins.some(f => f.pid === this.net.pid)) this.watch(); else this.net.tell({ k: 'ready', race });
  }
  // tag: no tanks, so the chase goes on without a break, and the bots
  chase() { for (const q of this.c.sim.free.targets) q.back = 1e9; this.view.begin(); this.bots = this.net.R.members.filter(m => m.bot).map(m => new Bot(this.c.level.world, this.c.level.meta, m.slot)); }
  // one missile for every other racer
  cast() {
    if (!this.loaded || !this.net.R) return; const want = this.net.R.members.filter(m => m.racing && m.pid !== this.net.pid), L = this.c.level;
    for (const [s, g] of this.ghosts) if (!want.some(m => m.slot === s && m.pid === g.pid)) { if (g.shown) this.c.fx.puff(g.pos, 14, 6, 1.6); g.gone(); this.ghosts.delete(s); }
    for (const m of want) if (m.out && this.ghosts.has(m.slot)) this.ghosts.get(m.slot).outT ??= performance.now();
    for (const m of want) if (!this.ghosts.has(m.slot)) { const g = new Ghost(this.c, m); g.place(lane(L.world, L.meta, this.place(m.slot))); g.inTube = tubed(this.net.R); g.shot = first => { if (first || this.guns.get(this.place(m.slot))?.home.distanceTo(g.p) < 8) { this.fire(m.slot); this.c.far('launch', g.pos, g.inTube ? 0.4 : 0.22); } }; this.ghosts.set(m.slot, g); this.arm(); this.guns.get(this.place(m.slot))?.pose(g.pos, g.dir); g.p.copy(g.pos); g.prev.copy(g.pos); g.nose.copy(g.dir); g.ahead.copy(g.dir); }
    for (const m of want) if (m.out) this.ghosts.get(m.slot).outT ??= -1e9; // was out before this browser came in
    this.arm();
  }
  // where a player starts: everybody at an own place, or all in the first one
  place(slot) { return tubed(this.net.R) ? 0 : slot; }
  get hull() { return tubed(this.net.R) ? '#d9a514' : COLORS[this.net.self.slot]; }
  // the launchers. They are only there to look at, nothing bumps into them. The own one belongs to the game
  arm() {
    const R = this.net.R, L = this.c.level; for (const m of R.members) { const k = this.place(m.slot); if (!m.racing || this.guns.has(k)) continue; if (k === this.place(this.net.self.slot)) { this.guns.set(k, this.c.launcher); continue; } const g = new Launcher(this.c.gfx.scene, { color: COLORS[m.slot], scale: 0.75 }); g.place(L.world, lane(L.world, L.meta, k), L.meta.id); this.guns.set(k, g); }
    this.c.launcher.root.visible = tubed(R) || this.net.self.racing;
  }
  fire(slot) { const g = this.guns.get(this.place(slot)); if (!g) return; g.fire(); g.pose(t1, t2); this.c.fx.muzzle(g.muzzle(t1), t2); }
  dismiss() { this.view.stop(); this.bots = []; for (const g of this.ghosts.values()) g.gone(); this.ghosts.clear(); for (const g of this.guns.values()) if (g !== this.c.launcher) g.gone(); this.guns.clear(); }
  label(s) { for (const e of [$('cRestart'), document.querySelector('#pause [data-go=restart]')]) { e.textContent = s; e.setAttribute('aria-label', s); } }
  stop() { this.on = this.watching = false; this.dismiss(); this.label('Restart'); this.c.msg(''); document.body.classList.remove('race', 'watch', 'timed', 'catch', 'solo'); if (this.c.sim) { this.c.sim.checks = true; this.c.sim.state = 'watch'; this.c.missile.stop(); } }
  // the scoreboard after a round, otherwise the room
  get page() { return this.net.R?.phase === 'done' ? 'tally' : this.free ? 'free' : 'room'; }
  show() { this.c.input.clear(); if (this.page !== 'tally') this.c.blast.quiet(); /* the wreck behind the lobby burns on unheard */ this.opened = performance.now(); this.fill(); this.c.show(this.page); if (this.page === 'tally') this.tally(); document.activeElement?.blur?.(); }
  leave() { this.stop(); this.net.leave(); this.busy = this.err = ''; this.waiting = ''; this.note('', 0.01); this.url(''); }

  // the shop changed what this player wears
  get wear() { return { skin: this.c.D.skin, boom: this.c.D.explosion }; }
  look() { this.net.tell({ k: 'skin', ...this.wear }); }
  // an emote on the platform: from the own ring by number, or the next one
  cheer(i) {
    const l = this.c.D.emotes4.filter(Boolean), id = i === undefined ? l[this.cheers = ((this.cheers ?? -1) + 1) % l.length] : this.c.D.emotes4[i], k = EMOTES.findIndex(e => e.id === id), now = performance.now(); if (k < 0 || this.net.R?.phase !== 'lobby' || now - (this.cheerT || 0) < 450) return;
    this.cheerT = now; this.lobby.emote(this.net.pid, id); this.net.tell({ k: 'em', i: k });
  }
  // the platform in the room screen, drawn over the finished picture
  draw(dt) { if (this.c.screen === 'room' && this.net.R) this.lobby.draw(dt); else this.lobby.seen = false; }

  // ---- called by the game loop
  // how much time to simulate: the flight clock follows the race clock, moving things depend on it
  clock(dt) {
    const s = this.c.sim, T = this.T; if (s.state === 'watch') { s.time = Math.max(0, T); return 0; } if (s.state === 'done') return s.free ? dt : 0;
    if (s.state === 'ready') { if (T < this.delay || !this.loaded) return dt; s.launch(); }
    const e = T - s.time - this.c.acc; if (Math.abs(e) > 0.3) { s.time = Math.max(0, s.time + e); return dt; } return Math.max(0, dt + clamp(e, -dt, dt) * 0.15);
  }
  frame(dt, clock) {
    const s = this.c.sim, T = this.T, now = performance.now() / 1000, cam = this.c.gfx.cam;
    if (s.state === 'ready') { const c = Math.ceil(-T), R = this.net.R, k = tubed(R) && R.order.length > 1 ? R.order.indexOf(this.net.self?.slot) + 1 : 0; this.c.msg(c > 20 ? 'WAITING FOR THE OTHERS' : c > 3 ? k ? `YOU GO ${k}${['TH', 'ST', 'ND', 'RD'][k] || 'TH'}` : 'GET READY' : c > 0 ? String(c) : '', 0.2); if (c < this.count) { if (c <= 3) this.c.snd.play('click', 0.35, c === 1 ? 0.8 : 0.7); this.count = c; } }
    if (s.state === 'fly' && (this.last === 'dead' || this.last === 'done')) { this.waits = true; this.safe = Math.max(this.safe, T + SAFE_BACK); } this.last = s.state; for (const g of this.guns.values()) if (g !== this.c.launcher) g.update(dt);
    if (s.state === 'fly') this.far = Math.max(this.far, s.progS);
    if (s.state === 'fly' && this.waits) { if (s.landed) this.safe = Math.max(this.safe, T + SAFE_BACK); else this.waits = false; } // nobody is knocked off its start or respawn place before it took off
    if (this.timed && !this.buzz && T >= roundOf(this.net.R)) { this.buzz = true; if (s.state === 'fly') { s.flush(); s.tricks.bank(); } this.note('Time is up'); } // what is under way still counts
    const lt = this.landT; this.landT = s.state === 'fly' && s.landed && T > 4 ? lt + dt : 0; if (lt < 1.2 && this.landT >= 1.2) this.note(this.c.input.touch ? 'Thrust to take off again' : 'Space to take off again');
    const off = T - this.even - dt; this.even = Math.abs(off) > 0.25 ? T : this.even + dt + off * (1 - Math.exp(-dt * 4)); // frames do not come at even times, positions should
    const tag = this.tag; if (this.bots.length) this.drive(T); for (const g of this.ghosts.values()) g.frame(dt, this.even, now, cam, clock, tag); if (tag) this.view.frame(dt, T, clock); if (s.state === 'fly') this.knock(dt, now); this.mine ||= V(); this.mine.copy(this.c.rp);
    // how fast the nose turns, and a report at once when the thrust or the turning changes: that is what the others cannot foresee
    this.nose0 ||= V(0, 1, 0); this.turn ||= V(); this.turn0 ||= V(); const h = s.time - this.time0; if (h > 0.004) { this.turn.crossVectors(this.nose0, s.nose).multiplyScalar(h < 0.2 ? 1 / h : 0).clampLength(0, 5); this.nose0.copy(s.nose); this.time0 = s.time; } else if (!(h >= 0)) this.time0 = s.time;
    const news = s.state === 'fly' && (s.thrusting !== this.thrust0 || this.turn.distanceTo(this.turn0) > 1.5);
    if (now - this.sentT >= (news ? SOON : s.state === 'fly' || s.state === 'ready' ? RATE : 0.25) - 0.004 && T > -20 && !this.net.self?.away && (!this.watching || this.fin)) { this.sentT = now; this.thrust0 = s.thrusting; this.turn0.copy(this.turn); this.send(T); }
  }
  // the bots fly here and report like any other player
  drive(T) {
    const s = this.c.sim, R = this.net.R, l = this.seen; l.length = 0; if (R.phase !== 'race') return; const put = (slot, p, v, fly) => l.push({ slot, p, v, fly, safe: R.members.find(m => m.slot === slot)?.safe > T }); put(this.net.self.slot, s.pos, s.vel, s.state === 'fly'); for (const g of this.ghosts.values()) put(g.slot, g.pos, g.v, g.state === 1);
    for (const b of this.bots) b.tick(T, l, R.it, this.report);
  }
  send(T) {
    const s = this.c.sim, v = new DataView(this.buf), o = 2, m = this.c.missile, i16 = x => clamp(Math.round(x * 100), -32000, 32000); if (m.emote && (m.emote !== this.emo || m.t < this.emoT)) this.seq = (this.seq + 1) & 15; this.emo = m.emote; this.emoT = m.t;
    v.setUint8(0, 1); v.setUint8(1, this.net.R.race & 255); v.setUint8(o, this.net.self.slot); v.setUint8(o + 1, STATE[s.state] | (s.thrusting ? 4 : 0) | (s.landed ? 16 : 0) | (T < this.safe ? 32 : 0) | (s.wet > 0 ? 64 : 0)); v.setUint8(o + 2, m.emote ? EMOTES.indexOf(m.emote) + 1 | this.seq << 4 : 0);
    v.setFloat32(o + 4, s.state === 'fly' ? s.time : T); s.pos.toArray().forEach((x, i) => v.setFloat32(o + 8 + i * 4, x)); s.vel.toArray().forEach((x, i) => v.setInt16(o + 20 + i * 2, s.state === 'fly' ? i16(x) : 0)); s.nose.toArray().forEach((x, i) => v.setInt8(o + 26 + i, Math.round(x * 127))); v.setUint16(o + 30, clamp(s.progS * 20, 0, 65535)); this.turn.toArray().forEach((x, i) => v.setInt8(o + 32 + i, Math.round(x * 25))); this.net.snap(this.buf);
  }
  // ---- knocks. Each browser moves only its own missile and tells the other one
  knock(dt, now) {
    const s = this.c.sim, T = this.T, me = this.c.rp, was = this.mine || me;
    for (const g of this.ghosts.values()) {
      const d0 = g.pos.distanceTo(me); if (!g.solid || T < this.safe) { g.inside = d0 < 2.5 ? now : -9; continue; }
      if (now - g.inside < 1.5) { if (d0 < 2.2) continue; g.inside = -9; } // flying through each other when the grace ends: first apart, then knocks
      const rel = t1.copy(s.vel).sub(g.v).length(), way = t1.copy(me).sub(was).sub(t2.copy(g.pos).sub(g.prev)).length(), steps = clamp(Math.ceil(way / 0.7), 2, 14); s.tricks.player(g.slot, d0, rel); if (d0 < 9 && now - g.passT > 1.4 && rel > 24) { g.passT = now; this.c.snd.play('whoosh', 0.4, rnd(0.95, 1.2), this.c.pan(g.pos)); }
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
  finish() { this.note(''); const s = this.c.sim; this.fin = { t: Math.floor(this.own(s.time) * 100) / 100, style: s.style }; this.c.D.scrap += 40 + styleScrap(s.style); this.c.D.runs++; this.c.save.write(); this.net.tell({ k: 'fin', race: this.race, ...this.fin }); }
  // freestyle: the own best combo and all points so far, for the list
  freeEvent(e) { if (!this.arena || this.tag || this.watching || e.type === 'lost' || this.T > TIMED + 1 && this.timed) return; if (e.type === 'bank') this.top = Math.max(this.top, e.pts); this.net.tell({ k: 'fs', race: this.race, combo: Math.max(this.base.combo, this.top), total: this.base.total + this.c.sim.style }); }
  // a start place of the freestyle map, everybody beside the others
  at(s) { const L = this.c.level; this.grace(); return { ...lane(L.world, { ...L.meta, start: s }, this.place(this.net.self.slot)), name: s.name }; }
  grace() { this.waits = true; this.safe = Math.max(this.safe, this.T + SAFE_BACK); }
  // back to the last checkpoint or the start, the clock keeps running. Costs a missile like any crash
  reset() { if (this.c.screen === 'pause') this.c.resume(); if (this.arena && !this.tag) { if (this.c.sim && !['ready', 'watch'].includes(this.c.sim.state)) { this.grace(); this.c.free.again(); } return; } if (this.c.sim?.state === 'fly') this.c.sim.crash('reset'); }

  // ---- watching
  // out of missiles. When that ended the round the wreck stays in view
  retire() { if (!this.closing) { this.c.msg(''); this.watch(); } }
  watch() { const s = this.c.sim; if (!this.on || !s) return; s.state = 'watch'; s.vel.set(0, 0, 0); this.watching = true; this.c.missile.stop(); this.c.input.clear(); this.c.input.ahead(); this.c.input.active = false; document.body.classList.add('watch'); }
  next(d) { const l = this.order().filter(m => this.alive(m)).map(m => m.slot); this.yaw = null; this.c.input.ahead(); if (l.length) this.follow1 = l[(l.indexOf(this.follow1) + d + l.length) % l.length]; }
  key(c) { if (!this.watching || !this.on) return false; if (['ArrowRight', 'ArrowDown', 'Space', 'KeyD'].includes(c)) this.next(1); else if (['ArrowLeft', 'ArrowUp', 'KeyA'].includes(c)) this.next(-1); else return false; return true; }
  // camera behind another missile, or around the tank when nobody is left
  follow(dt) {
    const c = this.c.gfx.cam, s = this.c.sim, W = this.c.level.world; if (!this.on) s.time += dt; let g = this.ghosts.get(this.follow1); const f = this.net.R?.members.find(m => m.slot === this.follow1); if (!g || !f || !this.alive(f)) { this.follow1 = this.order().find(m => this.alive(m))?.slot ?? null; g = this.ghosts.get(this.follow1); }
    if (g && this.on) { s.doors.from(g.prog); // the doors as that player sees them
      // turns with the flight, but slowly enough to follow when it reverses
      const v = g.v, sp = v.length(), hs = Math.hypot(v.x, v.z); this.yaw ??= hs > 3 ? Math.atan2(-v.x, -v.z) : Math.hypot(g.dir.x, g.dir.z) > 0.1 ? Math.atan2(-g.dir.x, -g.dir.z) : this.c.level.meta.start.yaw; if (hs > 4 && !g.landed) { const e = Math.atan2(-v.x, -v.z) - this.yaw; this.yaw += clamp(Math.atan2(Math.sin(e), Math.cos(e)) * 2.6 * Math.min(1, hs / 20), -2.4, 2.4) * dt; }
      const el = clamp(Math.atan2(g.landed ? 0 : v.y, Math.max(hs, 9)) * Math.min(1, sp / 18) * 0.6, -0.95, 0.65), I = this.c.input, [yaw, tilt] = I.orbit(this.yaw, this.tilt += (el - this.tilt) * (1 - Math.exp(-dt * 3.2)), dt), own = I.turn.on, q = Math.cos(tilt); this.gaze.set(-Math.sin(yaw) * q, Math.sin(tilt), -Math.cos(yaw) * q); let far = 0; // straight behind if there is room, otherwise higher or to the side
      for (const [up, side] of own ? [[0.32, 0]] : [[0.32, 0], [0.9, 0], [0.7, 1.2], [0.7, -1.2], [2.5, 0]]) { t2.set(-this.gaze.x - this.gaze.z * side, -this.gaze.y + up, -this.gaze.z + this.gaze.x * side).normalize(); const h = W.ray(g.pos, t2, 12), d = h ? h.distance - 0.6 : 11; if (d > far) { far = d; t3.copy(g.pos).addScaledVector(t2, d); } if (far > 5) break; }
      if (far < 3 && !own) t3.copy(g.pos).addScaledVector(UP, 7); c.position.lerp(t3, c.position.distanceTo(t3) > 60 ? 1 : 1 - Math.exp(-dt * 16)); t4.copy(g.pos).addScaledVector(this.gaze, 6); }
    else { const a = performance.now() / 1000 * 0.12, R = 22; this.yaw = null; t3.copy(s.target).add(t1.set(Math.sin(a) * R, 8, Math.cos(a) * R)); t4.copy(s.target).setY(s.target.y + 2.5); t2.copy(t3).sub(t4).normalize(); const h = W.ray(t4, t2, R); if (h) t3.copy(h.point).addScaledVector(t2, -1); c.position.lerp(t3, c.position.distanceTo(t3) > 60 ? 1 : 1 - Math.exp(-dt * 3)); }
    if (c.view) c.clearViewOffset(); c.up.copy(UP); c.lookAt(t4); c.fov = this.c.gfx.baseFov; c.updateProjectionMatrix(); this.c.rp.copy(c.position);
  }

  // ---- display
  // racers, first to last
  order() { const R = this.net.R; if (!R) return []; if (this.tag) { const T = this.T, k = m => Math.floor(heldOf(R, m, T)); return R.members.filter(m => m.racing).sort((a, b) => k(a) - k(b) || a.n - b.n); } if (this.arena) { const k = R.timed ? 'total' : 'combo'; return R.members.filter(m => m.racing).sort((a, b) => b[k] - a[k] || a.n - b.n); } const T = this.c.sim?.state === 'fly' ? this.c.sim.time : this.T, pr = m => m.out ? m.far : m.pid === this.net.pid ? this.c.sim?.progS || 0 : this.ghosts.get(m.slot)?.along(T) || 0, fin = m => { const i = R.fins.findIndex(f => f.pid === m.pid); return i < 0 ? 99 : i; }; const old = m => { const i = this.places?.indexOf(m.pid) ?? -1; return i < 0 ? 99 : i; };
    // from the places before: a pass counts from 2.5 m on, or two missiles side by side would swap all the time
    const l = R.members.filter(m => m.racing).sort((a, b) => fin(a) - fin(b) || old(a) - old(b)); for (let k = 1; k < l.length; k++) for (let i = 1; i < l.length; i++) if (fin(l[i - 1]) === 99 && pr(l[i]) > pr(l[i - 1]) + 2.5) [l[i - 1], l[i]] = [l[i], l[i - 1]];
    this.places = l.map(m => m.pid); return l;
  }
  tags() { const c = this.c.gfx.cam; c.updateMatrixWorld(); for (const g of this.ghosts.values()) g.name(c, innerWidth, innerHeight, this.watching && g.slot === this.follow1, this.T < 1.5 ? g.slot % 3 : 0); if (this.tag) this.view.hud(c); } // side by side at the start: the names on different lines
  board() {
    if (!this.on || !this.loaded || !this.net.R) return; const R = this.net.R, o = this.order(), i = o.findIndex(m => m.pid === this.net.pid), box = $('rank'), A = this.arena, small = innerWidth < 700 || innerHeight < 500, rows = small && o.length > 4 ? o.slice(clamp(i - 1, 0, o.length - 4), clamp(i - 1, 0, o.length - 4) + 4) : o, sound = m => { const s = this.mark(m); return s && s !== 'quiet' ? [el('u', s)] : []; }; if (R.phase === 'load') { box.textContent = this.view.list = ''; return; } if (this.watching) $('specName').textContent = this.ghosts.has(this.follow1) ? `Watching ${R.members.find(m => m.slot === this.follow1)?.name || ''}` : 'Waiting for the results'; if (this.tag) return this.view.board(box, rows);
    box.textContent = ''; if (i >= 0 && !A) { const p = el('div', 'place', String(i + 1)); p.append(el('small', '', `/${o.length}`)); if (livesOf(R) && !this.watching) p.append(this.stock(R.lives - this.lost)); box.append(p); }
    for (const m of rows) { const f = R.fins.find(x => x.pid === m.pid), g = this.ghosts.get(m.slot), r = el('div', m.out ? 'off' : m.pid === this.net.pid ? 'me' : m.away || g && this.T > 1 && !g.shown && g.state < 2 ? 'off' : ''), c = el('i'); c.style.background = COLORS[m.slot]; r.append(el('b', '', String(o.indexOf(m) + 1)), c, el('span', '', m.name), ...sound(m)); if (f) r.append(el('em', '', this.c.fmt(f.t))); else if (m.out) r.append(el('em', '', 'out')); if (A && m[R.timed ? 'total' : 'combo']) r.append(el('em', '', this.c.num(m[R.timed ? 'total' : 'combo']))); box.append(r); }
    for (const m of R.members.filter(m => !rows.includes(m) && this.voice.talks(m.pid)).slice(0, 3)) { const r = el('div'), c = el('i'); c.style.background = COLORS[m.slot]; r.append(el('b'), c, el('span', '', m.name), ...sound(m)); box.append(r); } // talks, but has no row: watching, or cut off on a small screen
    const end = (R.over || R.t0 + LIMIT) - this.net.now(); if (R.phase === 'race' && end < 41 && !A) box.append(el('div', 'left', `Ends in ${Math.max(0, Math.ceil(end))}`));
  }
  // ---- voice: buttons and marks. talk, quiet (mic on), mute, or nothing while the mic is off
  mark(m) { const v = this.voice; return v.mutes.has(m.pid) ? 'mute' : v.talks(m.pid) ? 'talk' : m.mic && m.pid !== this.net.pid ? 'quiet' : ''; }
  marks() {
    const R = this.net.R, v = this.voice, put = (e, k, x) => { if (e[k] !== x) e[k] = x; }; document.body.classList.toggle('inroom', !!R); document.body.classList.toggle('live', v.live); if (!R) return;
    for (const b of [$('oMic'), $('cMic'), $('fMic')]) { put(b, 'className', `mic${v.live ? ' on' : ''}${v.busy ? ' busy' : ''}${v.self ? ' talk' : ''}`); const s = v.live ? 'Your mic is on. Turn it off' : 'Your mic is off. Turn it on'; if (b.title !== s) { b.title = s; b.setAttribute('aria-label', s); } } put($('onAir'), 'className', v.self ? 'talk' : '');
    for (const m of R.members) {
      const g = this.ghosts.get(m.slot), p = this.lobby.list.find(x => x.pid === m.pid), s = this.mark(m); if (g?.pid === m.pid) put(g.tag, 'className', `tag px ${s === 'quiet' ? '' : s}${this.tag ? this.view.look(m) : ''}`);
      if (p) { put(p.tag.dataset, 'v', s); if (m.pid !== this.net.pid) p.tag.onclick ||= e => { e.stopPropagation(); this.hush(m.pid); }; }
    }
    if (this.c.screen === 'pause') this.voices();
  }
  hush(pid) { const m = this.net.R?.members.find(x => x.pid === pid); if (!m) return; this.c.snd.play('click', 0.28); this.voice.mute(pid); this.note(this.voice.mutes.has(pid) ? `${m.name} is muted for you` : `You hear ${m.name} again`); }
  // the list in the pause menu
  voices() {
    const R = this.net.R, v = this.voice, box = $('pVoice'), rows = [{ name: 'Your mic', s: v.live ? 'On' : 'Off', c: v.live ? 'live' : '', f: () => v.toggle() }, ...R.members.filter(m => m.pid !== this.net.pid).map(m => ({ name: m.name, slot: m.slot, c: this.mark(m), s: v.mutes.has(m.pid) ? 'Muted' : v.blocked(m.pid) ? 'No voice link' : m.mic ? 'Mute' : 'Mic off', f: () => this.hush(m.pid) }))];
    while (box.children.length > rows.length) box.lastChild.remove(); while (box.children.length < rows.length) { const b = el('button'); b.append(el('span'), el('u'), el('b')); box.append(b); }
    rows.forEach((r, i) => { const b = box.children[i], [n, , s] = b.children; b.onclick = r.f; b.className = r.c; n.style.color = r.slot === undefined ? '' : COLORS[r.slot]; if (n.textContent !== r.name) n.textContent = r.name; if (s.textContent !== r.s) s.textContent = r.s; });
  }
  // one small missile for each that is left, the one in flight included
  stock(n) { const e = this.lives ||= el('p', 'lives'), id = this.c.D.skin; if (e.dataset.of !== id + n) { e.dataset.of = id + n; e.textContent = ''; for (let i = 0; i < n; i++) e.append(this.c.icon(id)); } return e; }
  hint(touch) { return this.watching ? '' : '<span>The tube fires by itself</span><br>' + (touch ? '<span>Left thumb turns the nose</span><span><b>Go</b> burns: tap it</span>' : '<span><b>Space</b> burns: tap it</span><span><b>Arrows</b> turn the nose</span><span><b>R</b> ' + (this.arena ? 'the same again' : checked(this.net.R) ? 'back to the last checkpoint' : 'back to the start') + '</span>'); }

  // ---- room screen
  wire() {
    const go = f => () => { this.c.snd.play('click', 0.28); f(); }; for (const [k, u] of Object.entries(voiceIcons())) document.documentElement.style.setProperty('--' + k, u);
    for (const i of ['oMic', 'cMic', 'fMic', 'onAir']) $(i).onclick = () => { this.c.snd.play('click', 0.28); this.voice.toggle(); $(i).blur(); }; $('oName').value = this.c.D.name || ''; for (const e of [$('oIn'), $('oName')]) e.onkeydown = x => { if (x.key === 'Enter') { x.preventDefault(); if (cleanCode($('oIn').value).length === 6) this.join(); else e === $('oName') ? this.create() : this.join(); } else if (x.key === 'Escape') this.c.go('home'); };
    $('oName').oninput = e => { const v = $('oName').value, c = letters(v); if (!e.isComposing && c !== v) $('oName').value = c; };
    $('oIn').oninput = () => { const v = $('oIn').value; $('oIn').value = cleanCode(/room=/i.test(v) ? v.split(/room=/i)[1] : v); }; $('oNew').onclick = go(() => this.create()); $('oJoin').onclick = go(() => this.join()); $('oShare').onclick = go(() => this.share($('oShare')));
    const edit = f => go(() => this.net.edit(f)), turn = d => edit(R => { const l = [RANDOM, ...LEVELS.map(x => x.id), ...ARENAS.map(x => x.id)]; R.queue[R.look] = l[(l.indexOf(R.queue[R.look]) + d + l.length) % l.length]; }); $('oPrev').onclick = turn(-1); $('oFwd').onclick = turn(1);
    const S = $('oPick'); for (const [v, n] of [[RANDOM, 'Random'], ...LEVELS.map((l, i) => [l.id, `${i + 1}. ${l.name}`]), ...ARENAS.map(l => [l.id, `Freestyle: ${l.name}`])]) { const o = el('option', '', n); o.value = v; S.append(o); } S.onchange = () => { const v = S.value; edit(R => { R.queue[R.look] = v; })(); S.blur(); };
    $('oLess').onclick = edit(R => { if (R.queue.length > 1) R.queue.pop(); }); $('oMore').onclick = edit(R => { if (R.queue.length < ROUNDS) { R.queue.push(RANDOM); R.look = R.queue.length - 1; } });
    $('oMix').onclick = edit(R => { R.queue.fill(RANDOM); }); $('oSame').onclick = edit(R => { R.queue.fill(R.queue[0]); }); $('oTube').onclick = edit(R => { if (isArena(R.queue[R.look])) { const k = R.tag ? 0 : R.timed ? 2 : 1; R.timed = k === 1; R.tag = k === 2; } else R.tube = !R.tube; });
    $('oChecks').onclick = edit(R => { R.checks = !R.checks; });
    const H = $('oLives'); for (let i = 1; i <= LIVES + 1; i++) { const o = el('option', '', i > LIVES ? 'Infinite lives' : i > 1 ? `${i} lives` : '1 life'); o.value = i % (LIVES + 1); H.append(o); } H.onchange = () => { const v = +H.value; edit(R => { R.lives = v; })(); H.blur(); };
    $('oShop').onclick = go(() => this.c.openShop(() => this.show())); $('oReady').onclick = go(() => this.net.tell({ k: 'up', up: !this.net.self?.up })); $('oScene').onclick = () => this.cheer();
    addEventListener('keydown', e => { if (this.c.screen === 'room' && this.net.R && !e.repeat && !e.ctrlKey && !e.metaKey && /^(Digit[1-4]|KeyE)$/.test(e.code)) this.cheer(e.code === 'KeyE' ? undefined : +e.code[5] - 1); });
    $('oStart').onclick = go(() => { if (performance.now() - this.opened < 700) return; this.c.full(); this.net.start(); }); const next = quit => go(() => { if (performance.now() - this.opened > 700) this.net.skip(quit); }); $('tNext').onclick = go(() => { if (performance.now() - this.opened < 700) return; if (this.single) this.net.again(); else this.net.skip(false); }); $('tQuit').onclick = next(true); $('tLeave').onclick = () => { if (!this.net.local) return this.c.go('home'); this.c.snd.play('click', 0.28); this.leave(); this.c.menu('free'); this.fill(); };
    $('oWatch').onclick = go(() => { const R = this.net.R; if (R && !this.on && (R.phase === 'race' || R.phase === 'load')) this.enter(true); }); $('specPrev').onclick = () => this.next(-1); $('specNext').onclick = () => this.next(1); $('specMenu').onclick = () => this.c.pause();
  }
  url(code) { const u = new URL(location.href); if (code) u.searchParams.set('room', code); else u.searchParams.delete('room'); tab.set('room', code); history.replaceState(null, '', u); }
  link() { return `${location.origin}${location.pathname}?room=${this.net.R.code}`; }
  async connect(f, text) {
    if (this.busy) return; if (this.c.screen === 'free') $('oName').value = $('fName').value; const D = this.c.D; D.name = $('oName').value.trim() ? cleanName($('oName').value) : ''; this.c.save.write(); this.c.full(); this.err = ''; this.busy = text; this.fill(); await this.c.app?.fresh(this.asked);
    try { await f(D.name || 'Pilot'); this.busy = ''; this.url(this.net.R.code); this.fill(); } catch (e) { if (e.message === 'stopped') return; this.busy = ''; this.err = WHY[e.message] || WHY.service; this.url(''); if (!WHY[e.message]) console.error(e); this.fill(); }
  }
  create(set) { this.asked = ''; return this.connect(x => this.net.create(x, this.wear, undefined, set), 'Opening a room'); }
  // tag alone, against n bots
  solo(map, n) { this.err = ''; this.race = this.told = null; this.c.full(); this.net.solo(this.c.D.name || 'You', this.wear, BOTS.slice(0, n), { queue: [map] }); }
  join(x = $('oIn').value) { const code = cleanCode(x); if (code.length !== 6) { this.err = WHY.code; return this.fill(); } this.asked = code; return this.connect(x => this.net.join(code, x, this.wear), 'Looking for the room'); }
  // from a link, or back after a reload of this tab
  open(code) {
    code = cleanCode(code); const back = tab.get('room') === code; $('oIn').value = code; $('room').classList.add('asked'); this.fill(); this.c.show('room'); this.asked = code;
    if (back) this.connect(async x => { const s = this.wear; for (let i = 0; i < 3; i++) try { return await this.net.join(code, x, s); } catch (e) { if (!(e.message === 'nobody' && i < 2) && !(e.message === 'service' && i < 2)) { if (e.message === 'nobody') break; throw e; } await new Promise(r => setTimeout(r, 1500)); } let set; try { const o = JSON.parse(tab.get('free')); if (isArena(o.map)) set = { free: true, tag: !!o.tag, queue: [o.map] }; } catch { /* it was a room for races */ } return this.net.create(x, s, code, set); }, 'Back to the room'); // it was the only one in there: open it again
    else if (this.c.D.name) this.join(); else { this.err = ''; $('oName').focus(); }
  }
  async share(b) {
    const url = this.link(), R = this.net.R, say = s => { b.textContent = s; setTimeout(() => { b.textContent = 'Share link'; }, 1800); }; if (this.c.input.touch && navigator.share) { try { await navigator.share({ title: 'One Way Trip', text: `${R.tag ? 'Play tag with' : R.free ? 'Fly with' : 'Race'} me in One Way Trip`, url }); } catch { /* closed again */ } return; }
    try { await navigator.clipboard.writeText(url); say('Link copied'); } catch { prompt('Copy this link', url); }
  }
  // true: handled here
  go(to) { if (to === 'end') { this.net.end(); return true; } if (to === 'home' && (this.net.R || this.busy)) this.leave(); if (to === 'home') { this.err = ''; this.url(''); $('room').classList.remove('asked'); $('oIn').value = ''; } if (to === 'room') this.fill(); return false; }
  fill() {
    this.c.play?.fill(); const R = this.net.R, box = $('room'), host = this.net.isHost, open = !!R; box.dataset.v = open ? 'in' : 'enter'; const news = $('oMsg'); news.textContent = this.busy ? this.busy + '...' : this.err; news.className = this.err && !this.busy ? 'bad' : ''; for (const i of ['oNew', 'oJoin', 'oName', 'oIn']) $(i).disabled = !!this.busy;
    $('oBack').textContent = open ? 'Leave' : 'Back'; $('oTitle').textContent = open ? 'Room' : 'Race friends'; $('oCount').textContent = open ? `${R.members.length} of 8` : ''; if (!open) return; $('oCode').textContent = R.code;
    const me = this.net.self, running = R.phase !== 'lobby', others = R.members.filter(m => m.pid !== R.host), up = others.filter(m => m.up).length; if (!me) return;
    // the match: what the host does here, everybody sees
    const slot = R.queue[R.look], lv = levelOf(slot), Q = $('oQueue'), can = host && !running; this.paint($('oView'), slot); $('oRound').textContent = `Round ${R.look + 1}`; $('oLevel').textContent = lv?.name || 'Random'; $('oVia').textContent = lv?.via || 'Drawn when the round begins'; const S = $('oPick'); S.value = slot; S.hidden = !can; $('oPrev').hidden = $('oFwd').hidden = !can;
    while (Q.children.length > R.queue.length) Q.lastChild.remove(); while (Q.children.length < R.queue.length) { const b = el('button'), i = Q.children.length; b.append(el('b', '', String(i + 1))); b.onclick = () => { if (!this.net.isHost || this.net.R.phase !== 'lobby') return; this.c.snd.play('click', 0.28); this.net.edit(x => { x.look = i; }); }; Q.append(b); }
    R.queue.forEach((x, i) => { const b = Q.children[i]; b.className = i === R.look ? 'on' : ''; b.disabled = !can; b.setAttribute('aria-label', `Round ${i + 1}: ${levelOf(x)?.name || 'Random'}`); this.paint(b, x); });
    $('oRounds').textContent = `${R.queue.length} ${R.queue.length > 1 ? 'rounds' : 'round'}`; $('oTube').textContent = isArena(slot) ? R.tag ? 'Tag' : R.timed ? '3 minutes' : 'Free play' : R.tube ? 'Same tube' : 'Own cannons'; $('oLives').value = R.lives; $('oLivesT').textContent = $('oLives').selectedOptions[0].textContent; $('oChecks').textContent = `Checkpoints ${R.checks ? 'on' : 'off'}`; for (const i of ['oLess', 'oMore', 'oMix', 'oSame', 'oTube', 'oLives', 'oChecks']) $(i).disabled = !can; if (isArena(slot)) $('oLives').disabled = $('oChecks').disabled = true; $('oLess').disabled ||= R.queue.length < 2; $('oMore').disabled ||= R.queue.length >= ROUNDS;
    $('oStart').hidden = !can; $('oReady').hidden = host || running; $('oReady').textContent = me.up ? 'Not ready' : 'Ready'; $('oReady').classList.toggle('solid', !me.up); this.lobby.sync(R, me.pid, [[`ROUND ${R.look + 1}`, (lv?.name || 'Random').toUpperCase()], ['RETURN', 'NEVER']]); $('oWatch').hidden = R.phase !== 'race' && R.phase !== 'load';
    const h = R.members.find(m => m.pid === R.host)?.name || ''; $('oWait').textContent = running ? `Round ${R.round} of ${R.queue.length} is on. You are in the next one.` : host ? (R.members.length < 2 ? 'Send friends the link or the code.' : !this.net.enough ? 'Tag needs a second player.' : up < others.length ? `${up} of ${others.length} ready` : 'All aboard') : me.up ? 'Tap the platform for an emote.' : `${h} sets up the match.`; if (this.c.screen === 'tally') { this.tally(); this.foot(); }
  }
  // a level's picture: three views side by side in one file, shown one after the other. A level without one gets a plan of its route
  paint(e, id) {
    if (e.dataset.pic === id) return; e.dataset.pic = id; e.style.backgroundImage = ''; if (id === RANDOM) return;
    if (!this.pics.has(id)) this.pics.set(id, new Promise(ok => { const i = new Image(), u = `assets/maps/${id}.jpg`; i.onload = () => ok(u); i.onerror = () => this.c.fetchLevel(id).then(l => ok(plan(l.meta.route)), () => { this.pics.delete(id); ok(''); }); i.src = u; }));
    this.pics.get(id).then(u => { if (u && e.dataset.pic === id) e.style.backgroundImage = `url("${u}")`; });
  }

  // a match of one round of tag: nothing to add up, only who was it for how long
  get single() { const R = this.net.R; return tagOf(R) && R.queue.length === 1; }

  // ---- the scoreboard after a round: points come in from the last to the first, then the rows move to their new order
  tally() {
    const R = this.net.R; if (this.told === `${R.code}${R.race}`) return; this.told = `${R.code}${R.race}`; clearTimeout(this.tallyT); const last = R.round >= R.queue.length, one = this.single, tag = tagOf(R), all = POINTS[0] * R.queue.length, box = $('tRows'), M = R.members.map(m => ({ ...m, was: m.pts - m.gain, f: R.fins.find(f => f.pid === m.pid) })), N = M.length;
    box.textContent = ''; box.style.setProperty('--n', N); $('tally').classList.remove('final'); $('tally').classList.toggle('one', one); $('tTitle').textContent = one ? 'Time is up' : last ? 'Last round' : `Round ${R.round} of ${R.queue.length}`; $('tMap').textContent = levelOf(R.level).name; this.foot();
    const put = l => l.forEach((m, i) => { m.row.style.setProperty('--y', i); m.no.textContent = i + 1; }), snd = this.c.snd, mine = this.told, steps = [], L = this.c.level, len = livesOf(R) && L?.id === R.level && L.meta.route.at(-1).s, got = m => len ? `${Math.min(99, Math.floor(m.far / len * 100))}%` : '';
    for (const m of M) {
      m.row = el('div', 'tr' + (m.pid === this.net.pid ? ' me' : '') + (m.out ? ' out' : '')); m.row.style.setProperty('--c', COLORS[m.slot]); m.no = el('b'); const k = el('i', 'rk'); k.append(this.c.icon(m.skin)); m.bar = el('i', 'bar'); m.bar.append(el('u')); m.sum = el('strong', '', String(m.was)); m.plus = el('em', 'plus', m.gain ? `+${m.gain}` : '');
      const late = !m.ran; m.row.append(m.no, k, el('span', '', m.name), m.bar, el('small', '', m.f ? this.c.fmt(m.f.t) : m.ran && tag ? `it for ${this.c.fmt(m.held).slice(0, -1)}` : m.ran && isArena(R.level) ? R.timed ? `${this.c.num(m.total)} points` : `best combo ${this.c.num(m.combo)}` : late ? 'joins next round' : m.out ? `out ${got(m)}` : got(m) || 'not home'), m.plus, m.sum); m.bar.style.setProperty('--w', m.was / all); box.append(m.row);
    }
    if (one) put([...M].sort((a, b) => !!b.ran - !!a.ran || a.held - b.held || a.slot - b.slot)); else put([...M].sort((a, b) => b.was - a.was || a.slot - b.slot)); const at = (t, f) => steps.push([t, f]); let t = 0.7, k = 0;
    if (!one) for (const m of [...M].filter(x => x.gain).sort((a, b) => a.gain - b.gain)) { const rate = 0.7 + k++ * 0.07; at(t, () => { m.row.classList.add('hop'); m.bar.style.setProperty('--w', m.pts / all); snd.play('click', 0.4, rate); count(m.sum, m.was, m.pts); }); t += 0.34; }
    if (!one) at(t += 0.45, () => { const l = ranked(M); if (l.some((m, i) => m.no.textContent !== String(i + 1))) snd.play('whoosh', 0.3, 0.9); put(l); });
    if (last) at(t += 0.9, () => {
      const W = winners(M), solo = N < 2; $('tally').classList.add('final'); $('tTitle').textContent = solo || !W.length ? 'The end' : W.length > 1 ? `${W.map(m => m.name).join(' and ')} share the win` : `${W[0].name} wins`; if (!one) $('tMap').textContent = `${R.queue.length} ${R.queue.length > 1 ? 'rounds' : 'round'}`; if (!W.length) return;
      for (const m of W) m.row.classList.add('win'); snd.play('clap', 0.5 * (this.c.GAIN.clap || 1)); snd.play('party', 0.6); const b = $('tBits'); b.textContent = ''; for (let i = 0; i < 46; i++) { const e = el('i'); e.style.cssText = `left:${rnd(0, 100)}%;background:${COLORS[i % 8]};animation-delay:${rnd(0, 0.9)}s;animation-duration:${rnd(1.6, 3)}s`; b.append(e); } setTimeout(() => { b.textContent = ''; }, 4200);
    });
    const go = i => { const [when, f] = steps[i]; this.tallyT = setTimeout(() => { if (this.told !== mine || this.c.screen !== 'tally') return; f(); if (steps[i + 1]) go(i + 1); }, (when - (steps[i - 1]?.[0] || 0)) * 1000); }; go(0);
  }
  foot() {
    const R = this.net.R; if (!R) return; const last = R.round >= R.queue.length, host = this.net.isHost, lv = levelOf(R.then); $('tNext').hidden = !host; $('tNext').textContent = this.single ? 'Play again' : last ? 'Lobby' : 'Next round'; $('tQuit').hidden = !host || this.net.local || last && !this.single; $('tQuit').textContent = this.single ? 'Lobby' : 'End match'; $('tLeave').textContent = this.net.local ? 'Menu' : 'Leave'; $('tPic').hidden = last || !lv; if (!last && lv) this.paint($('tPic'), lv.id); this.left();
    [...$('tRows').children].forEach(r => { const n = r.children[2].textContent; r.classList.toggle('off', !R.members.some(m => m.name === n && !m.away)); }); // names are unique in a room
  }
  left() { const R = this.net.R; if (this.c.screen !== 'tally' || !R || R.phase !== 'done') return; const s = Math.max(0, Math.ceil(R.next - this.net.now())), lv = levelOf(R.then); $('tWhen').textContent = this.net.local ? '' : R.round >= R.queue.length ? `Lobby in ${s}` : `${lv ? lv.name : 'Next round'} in ${s}`; }
}
const count = (e, a, b) => { const t0 = performance.now(), f = () => { const k = clamp((performance.now() - t0) / 420, 0, 1); e.textContent = String(Math.round(a + (b - a) * k)); if (k < 1 && e.isConnected) setTimeout(f, 33); }; f(); };
function plan(route) { // three times the same picture, like the files
  const c = document.createElement('canvas'), W = 320, H = 180, g = c.getContext('2d'); c.width = W * 3; c.height = H; g.fillStyle = '#2a3338'; g.fillRect(0, 0, W * 3, H); let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (const p of route) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); d = Math.min(d, p[2]); e = Math.max(e, p[2]); }
  const k = Math.min((W - 60) / (b - a || 1), (H - 50) / (e - d || 1)); g.strokeStyle = '#ffe21a'; g.lineWidth = 5; g.lineJoin = 'round'; for (let i = 0; i < 3; i++) { g.beginPath(); for (const p of route) g.lineTo(W * (i + 0.5) + (p[0] - (a + b) / 2) * k, H / 2 + (p[2] - (d + e) / 2) * k); g.stroke(); const p = route.at(-1); g.fillStyle = '#ff4a2e'; g.fillRect(W * (i + 0.5) + (p[0] - (a + b) / 2) * k - 6, H / 2 + (p[2] - (d + e) / 2) * k - 6, 12, 12); } return c.toDataURL();
}
