// The room while it waits: a station platform with everybody on it as their own missile. Who is not ready sits on the bench
// and gets bored, who is ready stands at the edge with the suitcase, the host wears the cap. Drawn into a window of the room screen.
import * as THREE from 'three';
import { Missile, emoteById } from './missile.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), RIGHT = V(1, 0, 0), t1 = V(), rnd = (a, b) => a + Math.random() * (b - a), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o }), box = (w, h, d) => new THREE.BoxGeometry(w, h, d), mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
const st = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, hump = (t, len, d = 0.35) => Math.min(st(0, d, t), 1 - st(len - d, len, t));
const STAND = 1.56, SEAT = 0.62, BENCH = -0.95, EDGE = 1.25, FALL = 26, HOOK = 0.42, TOP = 6.35;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t; };

// what they do out of boredom: [length, only on the bench, pose]. p: passenger, t: seconds, k: 0 to 1 and back
const BORED = {
  watch: [3.4, 0, (p, t, k) => { const m = p.m; m.L.fist(1); m.L.pose([-0.18, 0.3, 0.78], [0, 0, -1.2], 0.3, k); p.x += 0.13 * k * (1 - st(1.9, 2.3, t)) - 0.16 * st(2, 2.4, t) * k; p.hop = t > 0.7 && t < 1.8 ? Math.abs(Math.sin(t * 11)) * 0.05 : 0; }],
  tap: [2.8, 0, (p, t, k) => { p.m.L.fist(0.6); p.m.R.fist(0.6); p.m.L.pose([-0.62, -0.12, 0.2], [0, 0, 0.9], 0.18, k); p.m.R.pose([0.62, -0.12, 0.2], [0, 0, -0.9], 0.18, k); p.hop = Math.max(0, Math.sin(t * 13)) * 0.09 * k; p.x -= 0.05 * k; }],
  peek: [3, 0, (p, t, k) => { const a = p.side > 0 ? p.m.L : p.m.R; p.z -= p.side * 0.2 * k; p.x += 0.16 * k; a.fist(0); a.pose([p.side * -0.3, 0.85, 0.5], [0, 0, p.side * -1.2], 0.3, k); }],
  // sinks onto the neighbour, who puts up with it for a while
  nap: [9, 1, (p, t, k, all) => {
    const a = st(0.4, 4.4, t), n = all.find(q => q !== p && q.on === 'bench' && Math.abs(q.at.x - p.at.x - p.side * p.o.gap) < 0.2);
    if (t < 8.1) { p.z -= p.side * (a * (n ? 0.17 * p.o.gap : 0.5) + Math.sin(t * 2) * 0.02 * a); p.x += 0.05 * a; if (t > 2 && p.every(1)) p.o.snore(t1.set(p.at.x + p.side * a * 0.8, p.at.y + 1.35, p.at.z + 0.4)); }
    if (t > 7.75 && n && !p.shoved) { p.shoved = true; n.push(p.side * 0.5); n.arm = 0.6; n.armS = -p.side; }
    if (t >= 8.1 && p.lt < 8.1) { p.push(-p.side * 1.5); p.vy = 3.4; p.air = true; p.sound('bump1', 0.25); }
  }],
};

class Passenger {
  constructor(o, m, x, wait, falls) {
    this.o = o; this.pid = m.pid; this.color = o.colors[m.slot]; this.skin = ''; this.at = V(x, falls ? 9 : STAND, 0); this.vy = this.vz = this.tz = this.sv = 0; this.sq = 1; this.on = ''; this.air = falls; this.wait = wait; this.idle = null; this.next = rnd(1.5, 6); this.arm = this.hi = this.hop = this.x = this.z = this.tm = 0; this.armS = this.side = 1;
    this.m = new Missile(o.scene, {
      cue: (s, v) => this.sound(s, v * 0.7), puff: (p, s) => o.puff(p, s * 0.05), aim: () => V(this.at.x + (this.at.x > 0 ? -3 : 3), 0, 2.2),
      bang: p => { for (let i = 0; i < 12; i++) o.puff(t1.set(p.x + rnd(-0.6, 0.6), 0.2, p.z), 0.3, rnd(1, 4)); this.sound('crash', 0.2); o.shake(p.x); },
    });
    const c = this.case = new THREE.Group(), dark = mat('#2a2521'); c.add(mesh(box(0.62, 0.46, 0.2), mat(this.color, { emissive: this.color, emissiveIntensity: 0.12 })), mesh(box(0.64, 0.07, 0.22), dark, 0, 0.05, 0), mesh(box(0.2, 0.05, 0.06), dark, 0, 0.29, 0)); o.scene.add(c); c.position.set(x + 0.45, falls ? 13 : 0.24, 0.1); c.v = 0;
    const h = this.cap = new THREE.Group(), blk = mat('#1c1b1a'), cy = (a, b, d) => new THREE.CylinderGeometry(a, b, d, 12); h.add(mesh(cy(0.44, 0.35, 0.2), mat('#c62a22'), 0, 0.16, 0), mesh(cy(0.36, 0.36, 0.13), blk, 0, 0.02, 0), mesh(box(0.42, 0.05, 0.24), blk, 0, -0.02, 0.38), mesh(box(0.11, 0.1, 0.04), mat('#ffe21a', { emissive: '#5a4d00' }), 0, 0.14, 0.41)); h.rotation.z = 0.09; this.m.arms.add(h);
    this.tag = document.createElement('div'); o.box.append(this.tag);
  }
  sound(s, v) { this.o.sound(s, v, this.at.x); }
  every(d) { if (this.o.clock - this.tm < d) return false; this.tm = this.o.clock; return true; }
  push(v) { this.vz += v * 3; }
  set(m, i, R, me) {
    if (this.skin !== m.skin) { if (this.skin) { this.sv = 5; for (let k = 0; k < 8; k++) this.o.puff(t1.set(this.at.x + rnd(-0.5, 0.5), this.at.y + rnd(-1, 1), this.at.z + 0.5), 0.2); } this.skin = m.skin; this.m.setSkin(m.skin); }
    const host = this.host = m.pid === R.host, on = host || m.up ? 'edge' : 'bench'; if (!this.on) this.on = on;
    if (on !== this.on) { this.on = on; this.idle = null; if (!this.air) { this.vy = on === 'edge' ? 5 : 6.5; this.air = true; } if (on === 'edge') { this.hi = 1.7; this.sound('cloth', 0.35); } }
    this.cap.position.y = this.m.skin.flat ? 1.16 : this.m.skin.noseTip ? 1.5 : 1.52;
    const g = this.tag, a = document.createElement('span'), s = m.away ? 'away' : m.wins ? `${m.wins} won` : ''; g.className = 'pt' + (m.pid === me ? ' me' : '') + (m.away ? ' off' : '') + (i % 2 ? ' low' : ''); g.textContent = ''; a.textContent = m.name; a.style.color = this.color; g.append(a);
    if (s) { const b = document.createElement('small'); b.textContent = s; g.append(b); }
  }
  // the hook from above: down, a tug, and away
  yank() {
    this.leave = 0; this.idle = null; this.m.stop(); this.tag.remove(); const w = mat('#e8c23a', { emissive: '#3a2e05' }), h = this.hook = new THREE.Group();
    h.add(mesh(new THREE.TorusGeometry(0.52, 0.09, 6, 14, Math.PI * 1.5).rotateX(Math.PI / 2), w), mesh(box(0.12, 12, 0.12), w, 0, 6, -0.52)); this.o.scene.add(h);
  }
  gone() { this.tag.remove(); for (const g of [this.m.root, this.case, this.hook, this.m.shell]) { if (!g) continue; g.removeFromParent(); g.traverse(x => { x.geometry?.dispose(); x.material?.map?.dispose(); x.material?.dispose?.(); }); } }
  update(dt) {
    const o = this.o, m = this.m; if (this.wait > 0) this.wait -= dt; m.root.visible = this.case.visible = this.wait <= 0; if (this.wait > 0) { this.at.x = this.tx; return true; }
    if (this.leave !== undefined) return this.lift(dt);
    // along the platform in little hops, up from the bench or back onto it
    const floor = STAND + (this.on === 'bench' ? SEAT : 0), dx = this.tx - this.at.x, dz = (this.on === 'bench' ? BENCH : EDGE) - this.at.z, k = 1 - Math.exp(-dt * 7); this.at.x += dx * k; this.at.z += dz * k; if (!this.air && Math.abs(dx) > 0.2) { this.vy = 2.6; this.air = true; }
    if (this.air || this.at.y > floor) {
      this.vy -= FALL * dt; this.at.y += this.vy * dt;
      if (this.at.y <= floor && this.vy < 0) {
        const v = -this.vy; this.at.y = floor; this.vy = 0; this.air = false; this.sv = -Math.min(7, v * 0.42);
        if (v > 12) { this.sound('thud', 0.55); o.shake(this.at.x, 1, this); for (let i = 0; i < 10; i++) o.puff(t1.set(this.at.x + rnd(-0.7, 0.7), floor - STAND + 0.1, this.at.z + rnd(-0.2, 0.7)), 0.24, 0.8, (i - 4.5) * 0.5); } else if (v > 4) this.sound('land', 0.12);
      }
    } else this.at.y = floor;
    this.sv += ((1 - this.sq) * 260 - this.sv * 13) * dt; this.sq = clamp(this.sq + this.sv * dt, 0.6, 1.3); this.vz += (-this.tz * 90 - this.vz * 8) * dt; this.tz += this.vz * dt; this.hop = 0; this.x = this.on === 'bench' ? -0.07 : 0; this.z = -this.tz;
    if (!m.emote) {
      m.L.g.visible = m.R.g.visible = false; if (this.on === 'edge' && !this.air) { m.R.fist(1); m.R.pose([0.62, -0.42, 0.22], [Math.PI, 0, 0], 0.05); }
      if (this.hi > 0) { this.hi -= dt; m.L.peace(); m.L.pose([-0.75, 0.95 + Math.sin(this.hi * 14) * 0.05, 0.35], [0, 0, 0.15], 0.3, hump(1.7 - this.hi, 1.7, 0.2)); }
      else if (this.arm > 0) { this.arm -= dt; const a = this.armS < 0 ? m.L : m.R; a.fist(0); a.pose([this.armS * 1.05, 0.55, 0.15], [0, 0, -this.armS * 1.5], 0.05, hump(0.6 - this.arm, 0.6, 0.12)); }
      else if (this.idle) { const i = this.idle; this.lt = i.t; i.t += dt; if (i.t >= i.len) this.idle = null; else i.f(this, i.t, hump(i.t, i.len), o.list); }
      else if (!this.air && (this.next -= dt) < 0) this.bored();
      m.lean(this.x, this.z); m.hop(this.hop); m.squash(this.sq);
    }
    this.cap.visible = this.host && m.emote?.id !== 'cowboy'; m.update(dt, this.at, UP, RIGHT, o.clock);
    // the suitcase falls after its owner, waits beside the bench and is picked up when it gets serious
    const c = this.case, held = this.on === 'edge', X = this.at.x + (held ? 0.62 : 0.72), Z = held ? this.at.z + 0.2 : 0.05, Y = held ? this.at.y - 0.92 : 0.24, q = Math.min(1, k * 1.8); c.position.x += (X - c.position.x) * q; c.position.z += (Z - c.position.z) * q;
    if (held && c.position.y < 4) { c.position.y += (Y - c.position.y) * q; c.v = 0; } else { c.v -= FALL * dt; c.position.y += c.v * dt; if (c.position.y < Y) { if (c.v < -9) this.sound('bump2', 0.25); c.position.y = Y; c.v = c.v < -5 ? -c.v * 0.3 : 0; } } return true;
  }
  bored() {
    const l = this.o.list, side = [-1, 1].filter(s => l.some(q => q.on === 'bench' && Math.abs(q.at.x - this.at.x - s * this.o.gap) < 0.2)), can = this.on === 'bench' && !l.some(q => q.idle?.id === 'nap'), id = can && Math.random() < 0.45 ? 'nap' : ['watch', 'tap', 'peek'][Math.random() * 3 | 0];
    this.next = rnd(1.2, 5); this.shoved = false; this.side = id === 'nap' && side.length ? side[Math.random() * side.length | 0] : Math.random() < 0.5 ? -1 : 1; this.idle = { id, t: 0, len: BORED[id][0], f: BORED[id][2] };
  }
  lift(dt) {
    const m = this.m, was = this.leave, t = this.leave += dt, f = t > HOOK ? 1 : 0; if (f && was <= HOOK) { this.sound('clank1', 0.35); this.o.shake(this.at.x, 0.6); this.vy = 3; } if (f) { this.vy += 34 * dt; this.at.y += this.vy * dt; if (was < 0.6 && t >= 0.6) this.sound('whoosh', 0.45); }
    this.hook.position.set(this.at.x, this.at.y + 0.5 + (1 - st(0, HOOK * 0.8, t)) * 7, this.at.z); m.L.fist(0); m.R.fist(0); m.L.pose([-0.95, 0.5 + Math.sin(t * 38) * 0.45, 0.2], [0, 0, 1], 0.1, f); m.R.pose([0.95, 0.5 + Math.cos(t * 38) * 0.45, 0.2], [0, 0, -1], 0.1, f);
    m.lean(0, f * Math.sin(t * 26) * 0.14); m.squash(1 + f * 0.08); m.update(dt, this.at, UP, RIGHT, this.o.clock); return this.at.y < 12;
  }
}

export class Platform {
  // box: the element it is seen through, it also holds the names
  constructor({ gfx, snd, GAIN, colors, box }) { Object.assign(this, { gfx, snd, GAIN, colors, box }); this.list = []; this.out = []; this.clock = 0; this.told = ''; this.lines = []; this.half = 4; this.gap = 1.6; this.asp = 2; this.flap = 9; }
  build() {
    const S = this.scene = new THREE.Scene(); S.background = new THREE.Color('#1d3a38'); this.cam = new THREE.PerspectiveCamera(24, 2, 1, 120); S.add(new THREE.HemisphereLight('#fff4dc', '#6a5a48', 2.1)); const sun = new THREE.DirectionalLight('#ffe9bd', 1.9); sun.position.set(-4, 7, 9); S.add(sun);
    const w = canvas(32, 32), g = w.getContext('2d'); g.fillStyle = '#e4d9ba'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#d3c6a4'; for (let y = 0; y < 32; y += 8) { g.fillRect(0, y, 32, 1); for (let x = y / 8 % 2 * 8; x < 32; x += 16) g.fillRect(x, y, 1, 8); } const wall = tex(w); wall.wrapS = wall.wrapT = THREE.RepeatWrapping; wall.repeat.set(30, 5);
    const L = 60, iron = mat('#24473f'), wood = mat('#a8602a'); S.add(mesh(new THREE.PlaneGeometry(L, 10), new THREE.MeshLambertMaterial({ map: wall }), 0, 5, -2.6), mesh(box(L, 1.7, 0.1), mat('#2f7468'), 0, 0.85, -2.55), mesh(box(L, 0.12, 0.16), mat('#e8c23a'), 0, 1.74, -2.52));
    S.add(mesh(box(L, 3, 5), mat('#b9b2a4'), 0, -1.5, -0.2), mesh(box(L, 0.02, 0.34), mat('#ffe21a', { emissive: '#4a4000' }), 0, 0.012, 1.95), mesh(box(L, 0.5, 0.12), mat('#8d877b'), 0, -0.25, 2.32), mesh(box(L, 3, 0.1), mat('#3a3733'), 0, -2, 2.34));
    const b = this.seat = new THREE.Group(); b.add(mesh(box(1, 0.1, 0.5), wood, 0, SEAT - 0.05, BENCH + 0.3), mesh(box(1, 0.1, 0.5), wood, 0, SEAT - 0.05, BENCH - 0.28), mesh(box(1, 0.3, 0.1), wood, 0, SEAT + 0.95, BENCH - 0.62), mesh(box(1, 0.3, 0.1), wood, 0, SEAT + 0.5, BENCH - 0.6)); S.add(b);
    this.legs = [-1, 0, 1].map(() => { const q = new THREE.Group(); q.add(mesh(box(0.14, SEAT, 0.9), iron, 0, SEAT / 2, BENCH), mesh(box(0.14, 1.3, 0.12), iron, 0, SEAT + 0.55, BENCH - 0.7)); S.add(q); return q; });
    this.pic = canvas(248, 62); this.face = tex(this.pic); const d = new THREE.Group(), dk = mat('#171614'); d.add(mesh(box(6.6, 1.75, 0.3), dk), mesh(new THREE.PlaneGeometry(6.4, 1.6), new THREE.MeshBasicMaterial({ map: this.face }), 0, 0, 0.16)); for (const s of [-1, 1]) d.add(mesh(box(0.1, 4, 0.1), dk, s * 2.4, 2.8, 0)); d.position.set(0, 5.35, -1.6); S.add(d);
    const G = new THREE.SphereGeometry(1, 6, 4), dust = mat('#efe7d3', { emissive: '#4a463c' }); this.dust = Array.from({ length: 40 }, () => { const p = mesh(G, dust); p.visible = false; p.v = V(); p.t = 9; S.add(p); return p; });
    const z = canvas(9, 9), q = z.getContext('2d'); q.fillStyle = '#1b1a18'; for (const [x, y, a, h] of [[0, 0, 9, 3], [0, 6, 9, 3], [4, 2, 4, 3], [2, 4, 4, 3]]) q.fillRect(x, y, a, h); q.fillStyle = '#ffffff'; for (const [x, y, a] of [[1, 1, 7], [6, 2, 1], [5, 3, 1], [4, 4, 1], [3, 5, 1], [2, 6, 1], [1, 7, 7]]) q.fillRect(x, y, a, 1);
    const zt = tex(z); this.zs = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zt, depthTest: false })); s.visible = false; S.add(s); return s; });
  }
  sound(s, v, x) { if (this.seen) this.snd.play(s, v * (this.GAIN[s] || 1), rnd(0.95, 1.05), clamp(x / 9, -0.6, 0.6)); }
  puff(p, r, vy = 0.7, vx = rnd(-0.6, 0.6)) { const d = this.dust.reduce((a, b) => b.t > a.t ? b : a); d.position.copy(p); d.r = r; d.t = 0; d.v.set(vx * 2, vy, 0.6); d.visible = true; }
  snore(p) { const s = this.zs.find(q => !q.visible); if (s) { s.position.copy(p); s.t = 0; s.visible = true; } }
  // something heavy came down at x: everybody near it is lifted a little
  shake(x, k = 0.8, not) { for (const p of this.list) if (p !== not && !p.air) { const q = k * 4.2 / (1 + Math.abs(p.at.x - x) * 0.45); if (q > 0.8) { p.vy = q; p.air = true; p.push(Math.sign(p.at.x - x) * q * 0.12); if (p.idle?.id === 'nap') p.idle = null; } } }
  // lines: what the departures board says, [[left, right], ...]
  sync(R, me, lines) {
    if (!this.scene) this.build(); if (this.code !== R.code) { this.clear(); this.code = R.code; } const first = !this.list.length, M = [...R.members].sort((a, b) => a.n - b.n);
    this.list = this.list.filter(p => { if (M.some(m => m.pid === p.pid)) return true; if (this.seen) { p.yank(); this.out.push(p); } else p.gone(); return false; });
    M.forEach((m, i) => { let p = this.list.find(q => q.pid === m.pid); if (!p) this.list.push(p = new Passenger(this, m, (i - (M.length - 1) / 2) * this.gap, first ? 0.25 + i * 0.22 : 0, true)); p.set(m, i, R, me); });
    this.spread(); if (this.told !== lines.join()) { this.told = lines.join(); this.lines = lines; this.flap = 0; }
  }
  // the wider the window, the more room between them
  spread() {
    const n = this.list.length, g = this.gap = clamp((this.asp * 7.4 - 0.8) / Math.max(3, n), 1.5, 2.1), w = Math.max(3, n) * g + 0.2; this.seat.scale.x = w; this.legs.forEach((q, i) => { q.position.x = (i - 1) * (w / 2 - 0.35); }); this.half = Math.max(3.4, n * g / 2 + 0.3);
    this.list.forEach((p, i) => { const x = (i - (n - 1) / 2) * g; if (p.tx !== undefined && Math.abs(x - p.tx) > 0.1) p.idle = null; p.tx = x; });
  }
  clear() { for (const p of [...this.list, ...this.out]) p.gone(); this.list = []; this.out = []; this.code = ''; }
  emote(pid, id) { const p = this.list.find(q => q.pid === pid); if (!p || !emoteById(id)) return; p.idle = null; p.hi = p.arm = 0; p.m.lean(0, 0); p.m.play(id); }
  // the split-flap board: letters turn until they are right
  letters(dt) {
    if (this.flap > 1.3) return; this.flap += dt; const g = this.pic.getContext('2d'), A = 'ABCDEFGHIKLMNOPRSTUW'; g.fillStyle = '#171614'; g.fillRect(0, 0, 248, 62); g.textBaseline = 'middle'; g.font = '26px Jersey, monospace';
    this.lines.forEach(([a, b], i) => { const y = 17 + i * 29, k = this.flap / 1.1 * (b.length + 3) - 3; g.fillStyle = '#2b2925'; g.fillRect(4, y - 12, 240, 25); g.fillStyle = '#ffe21a'; g.fillText(a, 10, y + 1); g.fillStyle = '#ffffff'; g.fillText([...b].map((c, n) => n < k || c === ' ' ? c : A[Math.random() * 20 | 0]).join(''), 92, y + 1, 148); }); this.face.needsUpdate = true;
  }
  draw(dt) {
    const b = this.box.getBoundingClientRect(); this.seen = b.width > 40 && b.height > 40; if (!this.seen || !this.scene) return; const a = b.width / b.height; if (this.asp !== a) { this.asp = a; this.far = 0; this.spread(); } this.clock += dt; this.letters(dt); this.list.forEach(p => p.update(dt)); this.out = this.out.filter(p => p.update(dt) || p.gone());
    for (const d of this.dust) if (d.visible) { d.t += dt; if (d.t > 0.7) d.visible = false; else { d.position.addScaledVector(d.v, dt); d.v.multiplyScalar(Math.exp(-dt * 3)); d.scale.setScalar(d.r * (1 + d.t * 1.6) * (1 - d.t / 0.7) + 0.01); } }
    for (const s of this.zs) if (s.visible) { s.t += dt; if (s.t > 1.2) s.visible = false; else { s.position.y += dt * 0.7; s.position.x += Math.sin(s.t * 5) * dt * 0.5; s.scale.setScalar(0.3 + s.t * 0.22); } }
    // everybody and the board fit in, the strip below the edge is for the names
    const C = this.cam, T = Math.tan(C.fov * Math.PI / 360), low = Math.min(2.6, (this.two ? 46 : 30) / b.height * 7.6), want = Math.max((TOP + low) / 2 / T, this.half / (a * T)); this.far = this.far ? this.far + (want - this.far) * (1 - Math.exp(-dt * 4)) : want;
    const y = Math.max((TOP - low) / 2, this.far * T - low); C.aspect = a; C.position.set(0, y + 0.9, this.far + 1); C.lookAt(0, y, 0); C.updateProjectionMatrix(); C.updateMatrixWorld();
    const r = this.gfx.r, s = r.getSize(this.size ||= new THREE.Vector2()), kx = s.x / innerWidth, ky = s.y / innerHeight, X = Math.floor(b.left * kx), Y = Math.floor((innerHeight - b.bottom) * ky), W = Math.ceil(b.width * kx) + 1, H = Math.ceil(b.height * ky) + 1;
    const v = this.box.closest('.panel').getBoundingClientRect(), lo = Math.max(Y, Math.floor((innerHeight - v.bottom) * ky)), hi = Math.min(Y + H, Math.ceil((innerHeight - v.top) * ky)); if (hi <= lo) return; r.setScissorTest(true); r.setScissor(X, lo, W, hi - lo); r.setViewport(X, Y, W, H); r.render(this.scene, C); r.setScissorTest(false); r.setViewport(0, 0, s.x, s.y);
    // names in two rows when the places are narrow
    const px = this.gap * b.width / (2 * a * T * (this.far - 0.6)), two = this.list.length > 2 && px < 150; if (this.two !== two) { this.two = two; this.box.classList.toggle('two', two); } const mw = `${Math.floor(Math.min(b.width * 0.96, px * (two ? 2 : 1) - 8))}px`; if (this.mw !== mw) this.box.style.setProperty('--w', this.mw = mw);
    for (const p of this.list) { t1.set(p.at.x, 0, 1.6).project(C); p.tag.style.left = `${(t1.x + 1) * 50}%`; p.tag.style.opacity = p.wait > 0 ? 0 : ''; }
  }
}
