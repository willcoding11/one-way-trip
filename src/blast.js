// The hit: the missile's last metres, a short freeze, the fireball, the tank coming apart, its burning wreck, and the camera that watches it.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, R, clamp, UP, DOWN, SOOT, Clouds } from './clouds.js';
import { STYLES } from './shows.js';
import { Missile, makeTank } from './missile.js';
const FREEZE = 0.085, G = 24, LOW = 1.28; // the tank's middle stands this high
const a = V(), b = V(), c = V(), n = V(), r = V(), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), WHITE = new THREE.Color('#fff'), DUST = new THREE.Color();

// ---- pieces of the tank
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d).toNonIndexed(), cyl = (r1, r2, h, k = 8) => new THREE.CylinderGeometry(r1, r2, h, k).toNonIndexed(), OLIVE = new THREE.Color('#59613c'), DARK = new THREE.Color('#3f452c'), BLACK = new THREE.Color('#1d1c1a'), STEEL = new THREE.Color('#6d6a62'), RUST = new THREE.Color('#5a3a26'), CHAR = new THREE.Color('#141211');
// parts [geometry, colour, x, y, z, rx, ry, rz] become one mesh around the middle o; every side is burnt a little differently
function fuse(parts, o, mat, burn = 0.6) {
  let seed = parts.length * 7 + 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, E = new THREE.Euler();
  const g = mergeGeometries(parts.map(([g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0]) => {
    g.applyMatrix4(m4.makeRotationFromEuler(E.set(rx, ry, rz)).setPosition(x - o[0], y - o[1], z - o[2])); g.deleteAttribute('uv'); const k = g.attributes.position.count, C = new Float32Array(k * 3), t = new THREE.Color();
    for (let i = 0; i < k; i += 3) { if (i % 6 === 0) { t.copy(col).lerp(rnd() < 0.2 ? RUST : CHAR, clamp(burn + (rnd() - 0.5) * 0.55, 0, 1)); } for (let j = 0; j < 3; j++) t.toArray(C, (i + j) * 3); } g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
  })); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
}
const corners = (x, y, z, cx = 0, cy = 0, cz = 0) => { const l = []; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) l.push(V(cx + i * x, cy + j * y, cz + k * z)); return l; };
const wheelPts = (rad, h) => { const l = []; for (let i = 0; i < 10; i++) for (const s of [-h, h]) l.push(V(s, Math.cos(i * 0.6283) * rad, Math.sin(i * 0.6283) * rad)); return l; };
class Body {
  constructor(mesh, at, pts, kind) { this.mesh = mesh; this.at = V(...at); this.pts = pts; this.kind = kind; this.p = V(); this.v = V(); this.w = V(); this.q = mesh.quaternion; this.rad = Math.max(...pts.map(p => p.length())); let k = 0; for (const p of pts) k += p.lengthSq(); this.ii = 1 / Math.max(0.06, k / pts.length * 0.62); this.drag = kind === 'flag' ? 2.6 : 0.06; this.pl = [{ p: V(), n: V() }, { p: V(), n: V() }]; }
}

export class Blast {
  // c: gfx, fx, snd, tank, missile, world(), pan(p), shake(k), hit(own, p, power, again, sound): called when the tank goes up
  constructor(c) {
    this.c = c; this.tank = c.tank; this.S = {}; this.x = []; const S = c.gfx.scene; this.small = matchMedia('(pointer: coarse)').matches; this.clouds = new Clouds(S, c.gfx.cam, c.gfx.u, this.small ? 260 : 360);
    this.g = new THREE.Group(); this.g.visible = false; S.add(this.g); this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ff5a14', emissiveIntensity: 0, side: THREE.DoubleSide }); this.glow = new THREE.MeshBasicMaterial({ color: '#ff7a1c', fog: false });
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 56), new THREE.MeshBasicMaterial({ color: '#efe6d2', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); this.mark = this.scorch(); this.ring.visible = this.mark.visible = false; S.add(this.ring, this.mark);
    this.b = []; this.hp = V(); this.dir = V(); this.mp = V(); this.mn = V(); this.mid = V(); this.look = V(); this.pos = V(); this.eye = V(); this.mr = V(); this.ms = 1; this.build(); this.reset();
  }
  scorch() { // burnt ground, a few big pixels
    const k = 28, d = new Uint8Array(k * k * 4); for (let i = 0; i < k * k; i++) { const x = (i % k - k / 2 + 0.5) / (k / 2), y = (Math.floor(i / k) - k / 2 + 0.5) / (k / 2), an = Math.atan2(y, x), e = Math.hypot(x, y) + Math.sin(an * 5) * 0.07 + Math.sin(an * 11 + 2) * 0.07 + R(0.1); d.set([16, 13, 11, e < 0.5 ? 225 : e < 0.72 ? 165 : e < 0.9 ? 80 : 0], i * 4); }
    const t = new THREE.DataTexture(d, k, k); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  }
  build() {
    const M = this.mat, add = (parts, at, pts, kind, burn) => { const m = fuse(parts, at, M, burn), B = new Body(m, at, pts, kind); this.g.add(m); this.b.push(B); return B; };
    // the hull, open at the top and with the tracks gone on the side that was hit; one for each side
    this.hulls = [-1, 1].map(s => {
      const P = [[box(3.4, 0.9, 5.6), OLIVE, 0, -0.35, 0], [box(3, 0.42, 1.35), OLIVE, 0, 0.27, -1.72, 0.05], [box(3, 0.3, 0.7), OLIVE, 0, 0.2, 1.5, -0.08], [box(0.42, 0.4, 2.3), OLIVE, 1.3, 0.24, 0.1, 0, 0, -0.1], [box(0.42, 0.4, 2.3), OLIVE, -1.3, 0.24, 0.1, 0, 0, 0.1],
        [box(0.9, 0.07, 0.8), DARK, 0.5, 0.62, -1.15, -0.9, 0.2], [box(0.7, 0.07, 0.9), DARK, -1.25, 0.62, 0.3, 0, 0.1, -1], [box(0.8, 0.07, 0.6), DARK, 0.5, 0.5, 1.35, 1.1, -0.2],
        [box(0.8, 1.05, 6), BLACK, -s * 1.75, -0.75, 0], [box(0.95, 0.1, 3.3), OLIVE, -s * 1.75, -0.15, -1.3], [box(0.95, 0.08, 1.5), OLIVE, -s * 1.8, 0.1, 1.2, -0.35, 0, s * 0.1], [box(0.7, 0.14, 3.2), BLACK, s * 1.75, -1.2, -1.1], [box(0.7, 0.14, 1.3), BLACK, s * 1.8, -1.12, 1.2, 0.12, s * 0.25]];
      for (let i = 0; i < 5; i++) P.push([cyl(0.38, 0.38, 0.86).rotateZ(Math.PI / 2), DARK, -s * 1.77, -0.85, (i - 2) * 1.15]); for (const i of [0, 1, 3]) P.push([cyl(0.38, 0.38, 0.4).rotateZ(Math.PI / 2), DARK, s * 1.8, -0.85, (i - 2) * 1.15]); for (const i of [2, 4]) P.push([cyl(0.12, 0.12, 0.5).rotateZ(Math.PI / 2), STEEL, s * 1.85, -0.85, (i - 2) * 1.15]);
      const h = fuse(P, [0, -0.4, 0], M, 0.62), l = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.2).rotateX(-Math.PI / 2), this.glow); l.position.set(0, 0.52, 0.05); h.add(l); this.g.add(h); return h;
    });
    this.hull = new Body(this.hulls[0], [0, -0.4, 0], [...corners(2.1, 0.86, 2.95), ...corners(2.1, 0.86, 0.9)], 'hull'); this.hull.ii *= 0.8; this.b.push(this.hull);
    this.turret = add([[box(2.1, 0.85, 2.4), DARK, 0, 0.85, 0.3], [cyl(0.95, 0.95, 0.2), BLACK, 0, 0.36, 0.3], [cyl(0.13, 0.16, 3.6).rotateX(Math.PI / 2 - 0.12), DARK, 0, 1.15, 3], [cyl(0.22, 0.22, 0.4).rotateX(Math.PI / 2 - 0.12), BLACK, 0, 1.36, 4.7], [box(0.7, 0.5, 0.35), DARK, 0, 0.92, 1.6], [cyl(0.42, 0.45, 0.2), BLACK, 0.4, 1.32, 0], [box(0.34, 0.26, 0.34), BLACK, 0.55, 1.4, -0.55]], [0, 0.85, 0.5], [...corners(1.05, 0.45, 1.2, 0, 0, -0.2), V(0, 0.5, 4.4), V(0, 0.2, 2.6)], 'turret', 0.45);
    const plate = (w, h, d, x, y, z, col = OLIVE) => add([[box(w, h, d), col, x, y, z], [box(w * 0.4, h * 1.6, d * 0.3), DARK, x + w * 0.15, y, z - d * 0.2]], [x, y, z], corners(w / 2, h / 2, d / 2), 'plate', 0.45);
    plate(0.95, 0.09, 2.9, 1.75, -0.12, 1.4); plate(0.95, 0.09, 2.4, 1.75, -0.12, -1.5); plate(1.4, 0.1, 1.4, -0.6, 0.5, -1.2); plate(1.5, 0.1, 1.1, 0.5, 0.5, 1.2); plate(0.1, 0.7, 2.1, 1.6, 0.1, -0.4, DARK); plate(0.1, 0.55, 1.4, -1.6, 0.2, 0.8, DARK); plate(0.9, 0.1, 0.9, 0, 0.55, -1.9);
    add([[cyl(0.44, 0.44, 0.12), DARK, 0.4, 1.45, 0]], [0.4, 1.45, 0], wheelPts(0.44, 0.06).map(p => V(p.y, p.x, p.z)), 'plate', 0.4);
    for (const z of [0, 2.3, -1.15, -2.3]) add([[cyl(0.44, 0.44, 0.34, 10).rotateZ(Math.PI / 2), BLACK, 1.85, -0.85, z], [cyl(0.24, 0.24, 0.42, 6).rotateZ(Math.PI / 2), STEEL, 1.85, -0.85, z]], [1.85, -0.85, z], wheelPts(0.44, 0.18), 'wheel', 0.35);
    for (let i = 0; i < 7; i++) { const y = i < 4 ? -0.3 : -1.1, z = i < 4 ? -2.2 + i * 1.4 : -1.6 + (i - 4) * 1.6, k = 2 + i % 3, P = []; for (let j = 0; j < k; j++) { const h = (j - (k - 1) / 2); P.push([box(0.8, 0.13, 0.42), BLACK, 1.75, y + Math.abs(h) * 0.14, z + h * 0.45, -h * 0.45], [box(0.14, 0.16, 0.2), STEEL, 1.75, y + 0.12 + Math.abs(h) * 0.14, z + h * 0.45, -h * 0.45]); } add(P, [1.75, y, z], corners(0.4, 0.11, k * 0.22), 'track', 0.25); }
    const f = add([[cyl(0.025, 0.025, 1.7, 4), BLACK, -0.8, 2.6, -0.6], [box(0.05, 0.5, 0.8), new THREE.Color('#e0382a'), -0.8, 3.1, -0.2]], [-0.8, 2.7, -0.4], corners(0.05, 0.6, 0.35), 'flag', 0.12); f.flag = true;
  }
  get on() { return this.state !== 'off'; }
  // the missile is still flying its last metres, or everything stands still for a moment
  get still() { return this.own && (this.state === 'reach' || this.stop > 0); }
  get held() { return this.still || this.own && this.state === 'show' && this.S1.missile; }
  // seconds from the hit until the result may come
  get view() { return (this.S1?.show || 0) + (this.S1?.view || 3.3); }
  get left() { return this.on ? Math.max(0, this.view - this.real) : 0; }
  body(m, pts, kind) { return new Body(m, [0, 0, 0], pts, kind); }
  style(id) { return this.S[id] ||= new (STYLES[id] || STYLES.default)(this); }
  // no sound of this explosion from now on, also none that would still come; the next hit is heard again. Everything an explosion plays has the tag 'blast' or 'show', or is the 'fire' loop
  quiet() { this.mute = true; this.c.snd.wreck(); }
  say(n, gain, rate, pan, tag = 'blast') { if (!this.mute) this.c.snd.play(n, gain, rate, pan, tag); }
  reset() {
    this.end(); this.state = 'off'; this.own = false; this.t = this.age = this.real = this.stop = 0; this.clouds.k = 0; this.clouds.update(0); this.clouds.ceil = 1e9; this.g.visible = this.ring.visible = this.mark.visible = false; this.c.gfx.flame.distance = 26; this.quiet();
    if (this.pre) { this.pre = null; this.tank.visible = this.m2.root.visible = false; this.tank = this.c.tank; } this.tank.visible = true;
  }
  end() { this.S1?.end?.(); this.S1 = null; for (const o of this.x) o.mesh.removeFromParent(); this.x.length = 0; this.ms = 1; this.c.missile.root.scale.setScalar(1); this.c.gfx.flame.color.set('#ff8a30'); this.c.snd.cut('show'); }
  // the tank stands there whole again, for a show that needs one
  whole() { this.g.visible = this.ring.visible = this.mark.visible = false; this.tank.visible = true; this.clouds.k = 0; }

  // p, v: where the missile is and how it moves; own: this player's hit, with freeze and camera; id: which explosion. A second hit throws the wreck about again
  hit(p, v, own, id) {
    this.mute = false;
    if (!own && this.own && (this.state !== 'on' || this.S1.bare)) return this.c.hit(false, p, 1, true); // his own show goes on
    const T = this.tank, sp = v.length(); this.speed = sp; this.dir.copy(sp > 1 ? v : a.copy(T.position).sub(p)).normalize(); T.updateMatrixWorld();
    // where it touches: along its way if that meets the tank, otherwise the nearest place on it
    const M = m4.copy(T.matrixWorld).invert(), l = a.copy(p).applyMatrix4(M), d = b.copy(this.dir).transformDirection(M), B = new THREE.Box3(V(-2, -1.1, -2.9), V(2, 1.2, 2.9)); if (!new THREE.Ray(l, d).intersectBox(B, this.hp)) B.clampPoint(l, this.hp); this.hp.applyMatrix4(T.matrixWorld);
    if (!own && this.own) return this.burst(false); this.end(); const S = this.S1 = this.style(id); this.seat = null; this.cutTo = false; this.t = this.age = this.real = 0; if (S.show && (own || S.far) || S.bare) this.whole(); this.ground();
    if (!own) return S.show && (S.far || this.pre) ? this.begin() : this.burst(false);
    this.own = true; this.state = 'reach'; this.from = p.clone(); this.reach = S.near ? 0 : clamp(p.distanceTo(this.hp) / Math.max(sp, 1), 0.016, 0.12); this.mn.copy(this.hp).sub(p).normalize(); this.hp0 = this.hp.clone().addScaledVector(this.mn, -1.5); this.mp.copy(p); const C = this.c.gfx.cam; this.eye.copy(C.position); this.look.copy(C.position).addScaledVector(C.getWorldDirection(a), C.position.distanceTo(T.position)); this.fov = C.fov;
  }
  // something happens before the tank goes up
  begin() { this.state = 'show'; this.t = this.age = 0; this.S1.begin(); }
  // a key ends it: straight to the wreck
  cut() { if (this.state === 'reach' || this.state === 'show') { if (this.S1.bare) this.S1.done(); else this.burst(this.own); this.stop = 0; } }

  // ---- for the shop: a tank of its own with its ground at pos; the missile comes from the left of the picture. Again and again on request
  preview(id, pos, yaw = 0) {
    this.reset(); if (!this.t2) { this.t2 = makeTank(); this.m2 = new Missile(this.c.gfx.scene); this.c.gfx.scene.add(this.t2); } const T = this.tank = this.t2, k = this.c.missile.skin.id; if (this.m2.skin.id !== k) this.m2.setSkin(k);
    T.position.copy(pos).y += LOW; T.rotation.set(0, yaw, 0); T.visible = true; this.pre = { id, wait: 0.7 }; this.dir.set(1, 0, 0).applyQuaternion(this.c.gfx.cam.quaternion).setY(-0.12).normalize(); this.mr.crossVectors(this.dir, UP).negate();
  }
  // true while it is worth looking at
  previewUpdate(dt) {
    const P = this.pre, m = this.m2, L = this.c.gfx.flame; if (!P) return false;
    if (P.wait > 0) { P.wait -= dt; this.mp.copy(this.tank.position).addScaledVector(this.dir, -2.4 - 42 * Math.max(0, P.wait)); this.mn.copy(this.dir); m.root.visible = P.wait < 0.6; m.update(dt, this.mp, this.mn, this.mr, 0); if (P.wait <= 0) { m.root.visible = false; this.hit(this.mp, V().copy(this.dir).multiplyScalar(45), false, P.id); } return true; }
    this.update(dt); const on = this.state === 'show' && this.S1.missile; m.root.visible = !!on; if (on) this.pose(m, dt, 0); L.intensity = 0; this.lamp(L); this.sound(); return this.real < this.view + 0.6;
  }
  // the missile in a show
  pose(m, dt, clock) { m.update(dt, this.mp, this.mn, this.mr, clock); m.root.scale.setScalar(this.ms); if (this.state === 'show') this.S1.arms?.(m); }

  // ground, roof and light here
  ground() {
    const W = this.c.world(), P = this.mid.copy(this.tank.position), u = this.c.gfx.u, X = this.clouds, g = W.ray(b.copy(P).setY(P.y + 0.5), DOWN, 12); this.low = g ? g.point.y : P.y - LOW; this.gn = g ? g.normal.clone() : UP.clone(); this.soil = !g || g.mat < 0.5; DUST.copy(this.soil ? u.uDirt.value : u.uStone.value).lerp(WHITE, this.soil ? 0.12 : 0.05); this.dust = DUST.clone(); this.pale = DUST.clone().lerp(u.uHaze.value, 0.45);
    const roof = W.ray(b.copy(P).setY(P.y + 1.4), UP, 45); X.ceil = roof ? roof.point.y : 1e9; X.at.copy(P); this.light(W); this.dh = this.dir.clone().setY(0);
  }
  burst(own) {
    const c = this.c, S = this.S1, W = c.world(), again = this.g.visible, H = this.hp, D = this.dir, X = this.clouds, k = this.small ? 0.7 : 1, pw = this.pw = clamp(0.62 + this.speed / 110, 0.65, 1.45), P = this.mid, first = this.state !== 'on' || !this.own; this.ground(); const { low, soil, pale } = this;
    if (first) S.burst?.(own); this.state = 'on'; this.own ||= own; this.t = 0; this.age = 0; this.stop = own ? FREEZE : 0; this.shots = 0; this.jetT = 0; this.puffT = this.flameT = 0; this.again = again;
    this.tank.visible = false; this.g.visible = true; if (!again) this.place();
    // tank pieces
    for (const o of this.b) this.kick(o, pw, again);
    // flash and fireball: thrown on in the direction of the flight
    const Y = Math.max(H.y, P.y), add = X.add.bind(X); add(H.x, Y, H.z, 0, 0, 0, 7.6 * pw, 8.4 * pw, 0.09, 4, 0, SOOT, { drag: 0, grow: 1 });
    for (let i = 0; i < 26 * k; i++) { b.set(R(), R(1, -0.25), R()).normalize(); const s = R(19, 5) * pw; add(H.x + b.x, Y + b.y, H.z + b.z, b.x * s + D.x * this.speed * 0.16, b.y * s + 4 + Math.max(-2, D.y * 6), b.z * s + D.z * this.speed * 0.16, 1.1, R(3.7, 2.1) * pw, R(1.7, 0.9), R(1.5, 1.05), R(1.9, 1.1), SOOT, { drag: 3.4, up: 5, grow: 0.36, low: low + 0.6 }); }
    // dust rushing out over the ground, following it, up to the walls
    for (let i = 0; i < 40 * k; i++) { const an = (i + Math.random()) / (40 * k) * 6.283; b.set(Math.cos(an), 0, Math.sin(an)); const w = i % 2 ? null : W.ray(c0.copy(P).setY(low + 1), b, 16), far = w ? w.distance : 16, h = W.ray(c0.copy(P).setY(low + 3).addScaledVector(b, Math.min(far - 0.5, 9)), DOWN, 12), y = h ? h.point.y : low - 3, s = R(34, 20) * pw * Math.min(1, far / 14); add(P.x + b.x * 2.5, low + 0.7, P.z + b.z * 2.5, b.x * s, (y - low) * 1.6 + R(2.4, 0.4), b.z * s, 0.7, R(2.3, 1.3), R(1.7, 0.9), 0, 0, i % 3 ? pale : this.dust, { drag: 2.7, up: 0.8, grow: 0.4 }); }
    // earth in spikes, steeper on the far side of the hit
    for (let i = 0; i < (soil ? 11 : 6) * k; i++) { const an = R(Math.PI), t = R(0.62, 0.18); b.set(Math.cos(an) * t + this.dh.x * 0.3, 1, Math.sin(an) * t + this.dh.z * 0.3).normalize(); const s = R(27, 15) * pw; for (let j = 1; j <= 6; j++) { const f = s * (0.25 + j * 0.13); add(P.x + b.x * 3 * j / 3, low + 0.4, P.z + b.z * 3 * j / 3, b.x * f, b.y * f, b.z * f, 1.25 - j * 0.12, 0.5, R(1.5, 0.95), 0, 0, this.dust, { drag: 0.5, up: -G * 0.95, grow: 1.4, low: low + 0.1 }); } }
    c.fx.debris(P, D, pw, low + 0.1, this.dust.clone().multiplyScalar(0.62), k);
    // ring over the ground, burnt earth
    this.ring.position.copy(P).setY(low + 0.12); this.ring.quaternion.setFromUnitVectors(a.set(0, 0, 1), this.gn); this.mark.position.copy(this.ring.position).setY(low + 0.03); this.mark.quaternion.copy(this.ring.quaternion); this.mark.rotateZ(R(3)); let e = 7.5; for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const s of [6, 4.5]) { const h = W.ray(c0.copy(P).setY(low + 2).add(b.set(x * s, 0, z * s)), DOWN, 5); if (!h || Math.abs(h.point.y - low) > 0.6) e = Math.min(e, s); } this.mark.scale.setScalar(e * 2); this.mark.visible = true;
    c.hit(own, H, pw, again, first && S.boom); if (first) S.after?.(own);
  }
  light(W) { const g = this.c.gfx, U = this.clouds.u, s = g.u.uSun.value, dark = W.ray(b.copy(this.mid).setY(this.mid.y + 3), s, 200); U.uLit.value.copy(g.sun.color).multiplyScalar(g.sun.intensity * (dark ? 0.12 : 0.62)); U.uAmb.value.copy(g.hemi.color).multiplyScalar(g.hemi.intensity * 0.27); }
  // the pieces where they belong on the whole tank, the torn side towards the hit
  place() {
    const T = this.tank, l = a.copy(this.hp); T.worldToLocal(l); const s = this.side = (Math.abs(l.x) > 0.4 ? l.x : Math.random() - 0.5) > 0 ? 1 : -1; this.hulls.forEach((h, i) => { h.visible = i === (s > 0 ? 1 : 0); }); this.hull.mesh = this.hulls[s > 0 ? 1 : 0]; this.hull.q = this.hull.mesh.quaternion;
    for (const o of this.b) { a.copy(o.at); if (o.kind !== 'turret' && o.kind !== 'hull' && o.kind !== 'flag') a.x *= s; o.p.copy(a).applyMatrix4(T.matrixWorld); o.q.copy(T.quaternion); o.v.set(0, 0, 0); o.w.set(0, 0, 0); o.gone = false; o.mesh.visible = true; if (o.kind === 'hull') for (const h of this.hulls) h.quaternion.copy(o.q); }
  }
  kick(o, pw, again) {
    const D = this.dh, sp = this.speed; o.rest = 0; o.trail = 0; o.clank = 0;
    if (o.kind === 'hull') { const f = again ? 0.7 : 1; o.v.set(D.x * (1.5 + sp * 0.05), (2.6 + 2.2 * pw) * f, D.z * (1.5 + sp * 0.05)); a.crossVectors(UP, D).multiplyScalar(0.7 + sp * 0.007); o.w.copy(a).add(b.set(R(0.35), R(0.5), R(0.35))); o.p.y += 0.05; return; }
    if (o.kind === 'turret') { o.v.set(D.x * (2 + sp * 0.03) + R(1.5), (15.5 + 3.8 * pw) * (again ? 0.8 : 1), D.z * (2 + sp * 0.03) + R(1.5)); a.crossVectors(UP, D); if (a.lengthSq() < 0.05) a.set(R(), 0, R()); a.normalize().multiplyScalar(R(5.2, 3.4)); o.w.copy(a).add(b.set(R(1.3), R(2.6), R(1.3))); o.p.y += 0.3; o.trail = 1.6; return; }
    // away from the hit and up; what is close to it flies furthest
    a.copy(o.p).sub(this.hp); const d = a.length(); a.divideScalar(d || 1); a.y = Math.abs(a.y) * 0.6 + R(0.9, 0.35); b.copy(o.p).sub(this.mid).setY(0).normalize(); a.addScaledVector(b, 0.55).add(b.set(R(0.35), R(0.2), R(0.35))).normalize(); const s = R(18, 9) * pw * clamp(1.35 - d * 0.09, 0.55, 1.3) * (o.kind === 'flag' ? 1.4 : 1);
    o.v.copy(a).multiplyScalar(s).addScaledVector(this.dir, sp * R(0.1, 0.02)); if (o.v.y < 3) o.v.y = R(9, 4); const w = o.kind === 'wheel' ? 9 : 11; o.w.set(R(w), R(w), R(w)); o.trail = Math.random() < 0.55 ? R(1.3, 0.6) : 0; o.p.y += 0.1;
  }

  // ---- movement
  move(dt, list = this.x.length ? [...this.b, ...this.x] : this.b) {
    const W = this.c.world(), N = Math.min(6, Math.ceil(dt / 0.011)), h = dt / N;
    for (const o of list) {
      if (o.gone || o.rest > 0.35) continue; let k = 0, water = null; const sp = o.v.length(), reach = o.rad + sp * dt + 0.3;
      const g = W.ray(o.p, DOWN, reach + 1); if (g) { if (g.mat === 5) water = g.point.y; else { o.pl[k].p.copy(g.point); o.pl[k++].n.copy(g.normal); } }
      if (sp > 1) { const f = W.ray(o.p, b.copy(o.v).divideScalar(sp), reach); if (f && f.mat !== 5 && (!k || f.normal.dot(o.pl[0].n) < 0.95)) { o.pl[k].p.copy(f.point); o.pl[k++].n.copy(f.normal); } }
      if (water !== null && o.p.y < water + 0.3 && o.kind !== 'hull') { o.gone = true; o.mesh.visible = false; this.c.fx.puff(o.p, 6, 3, 1, 4); continue; }
      let touch = false; for (let i = 0; i < N; i++) touch = this.step(o, h, k) || touch;
      if (touch && o.v.lengthSq() < 0.5 && o.w.lengthSq() < 0.6) o.rest += dt; else o.rest = 0; if (o.p.y < this.low - 60) { o.gone = true; o.mesh.visible = false; }
      if (o.trail > 0 && this.t > 0.05) { o.trail -= dt; if ((o.acc = (o.acc || 0) + dt * (o.kind === 'turret' ? 34 : 20)) > 1) { o.acc = 0; const f = o.kind === 'turret' ? 1.5 : 0.7; this.clouds.add(o.p.x, o.p.y, o.p.z, o.v.x * 0.1, o.v.y * 0.1, o.v.z * 0.1, 0.5 * f, R(0.95, 0.6) * f, R(1, 0.6), 0.95, 2.8, SOOT, { drag: 1, up: 1.5 }); } }
    }
    for (const o of list) o.mesh.position.copy(o.p);
  }
  step(o, h, k) {
    o.v.y -= G * h; const d = Math.exp(-o.drag * h); o.v.multiplyScalar(d); if (o.flag) { o.w.multiplyScalar(d); o.v.x += Math.sin(this.t * 7) * h * 5; } o.p.addScaledVector(o.v, h); q.set(o.w.x * h / 2, o.w.y * h / 2, o.w.z * h / 2, 0).multiply(o.q); o.q.set(o.q.x + q.x, o.q.y + q.y, o.q.z + q.z, o.q.w + q.w).normalize(); let touch = false;
    for (let i = 0; i < k; i++) {
      const L = o.pl[i]; let deep = 0, hard = 0; n.copy(L.n); if (a.copy(o.p).sub(L.p).dot(n) > o.rad) continue;
      for (const x of o.pts) {
        r.copy(x).applyQuaternion(o.q); const s = a.copy(o.p).add(r).sub(L.p).dot(n); if (s >= 0) continue; deep = Math.max(deep, -s); touch = true;
        a.crossVectors(o.w, r).add(o.v); const vn = a.dot(n); if (vn >= 0) continue; b.crossVectors(r, n); const im = 1 + o.ii * b.lengthSq(), j = -(1 + (vn < -2.5 ? o.kind === 'hull' ? 0.12 : 0.34 : 0)) * vn / im; hard = Math.max(hard, -vn);
        a.addScaledVector(n, -vn); const vt = a.length(); o.v.addScaledVector(n, j); o.w.addScaledVector(b, j * o.ii); if (vt > 1e-3) { a.divideScalar(vt); b.crossVectors(r, a); const f = Math.min(j * (o.kind === 'wheel' ? 0.35 : 0.55), vt / (1 + o.ii * b.lengthSq())); o.v.addScaledVector(a, -f); o.w.addScaledVector(b, -f * o.ii); }
      }
      if (deep > 0) { o.p.addScaledVector(n, Math.min(deep * 0.7, 0.4)); const e = Math.exp(-h * (o.kind === 'wheel' ? 0.6 : 2.2)); o.w.multiplyScalar(e); if (o.kind !== 'wheel') o.v.multiplyScalar(e); } if (hard > 3.2) this.land(o, hard);
    }
    const w = o.w.length(); if (w > 16) o.w.multiplyScalar(16 / w); return touch;
  }
  land(o, hard) { // a piece comes down
    if (this.t - (o.clank || 0) < 0.22 || o.flag) return; o.clank = this.t; const c = this.c, big = o.kind === 'turret', d = o.p.distanceTo(c.gfx.cam.position), k = clamp(1 - d / 130, 0, 1) ** 2;
    if (big && hard > 5) { this.say('turret', clamp(hard / 15, 0.4, 1) * k, R(1.04, 0.95), c.pan(o.p)); if (this.own) c.shake(clamp(hard / 24, 0.2, 0.75)); for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283; this.clouds.add(o.p.x + Math.cos(an), o.p.y - 0.4, o.p.z + Math.sin(an), Math.cos(an) * R(9, 5), R(2.5, 0.5), Math.sin(an) * R(9, 5), 0.5, R(1.7, 1), R(1.2, 0.7), 0, 0, this.dust, { drag: 3, up: 0.5 }); } return; }
    if (o.kind !== 'hull' && o.kind !== 'wood' && this.t - (this.lastClank || -1) > 0.08 || this.t < this.lastClank) { this.lastClank = this.t; this.say(o.kind === 'track' ? 'clank3' : o.kind === 'wheel' ? 'clank4' : Math.random() < 0.5 ? 'clank1' : 'clank2', clamp(hard / 17, 0.1, 0.75) * k, R(1.18, 0.82), c.pan(o.p), 'blast'); }
    if (hard > 6) this.clouds.add(o.p.x, o.p.y, o.p.z, R(2), R(2, 0.5), R(2), 0.35, R(1.1, 0.7), 0.8, 0, 0, this.dust, { drag: 3 });
  }

  // returns how much time passes for everything that flies about
  update(dt) {
    if (this.state === 'off') return dt; this.real += dt; const S = this.S1;
    if (this.state === 'reach') { this.t += dt; const k = Math.min(1, this.t / this.reach); this.mp.lerpVectors(this.from, this.hp0, k); if (k < 1) return dt; if (S.show) this.begin(); else this.burst(true); this.clouds.update(0); return 0; }
    if (this.state === 'show') { this.t += dt; this.age += dt; S.play(dt, this.t); this.clouds.update(dt); if (this.t >= S.show) { if (S.bare) S.done(); else this.burst(this.own); } return dt; }
    this.age += dt; if (this.stop > 0) { this.stop -= dt; this.t = 0; this.shine(0); return 0; } if (this.own) dt *= clamp(0.3 + (this.age - FREEZE) * 1.9, 0.3, 1); const t = this.t += dt, X = this.clouds, h = this.hull; this.move(dt); S.run?.(dt, t); if (S.bare) { X.update(dt); return dt; } const o = a.set(0, 0.75, 0).applyQuaternion(h.q).add(h.p).clone(), near = !(t < S.calm) && this.c.gfx.cam.position.distanceTo(o) < 330;
    // the ammunition goes: fire out of the turret ring, then flames and a column of smoke
    if (t < 1.15 && !S.calm) for (this.jetT += dt * (this.small ? 42 : 62) * (1.2 - t); this.jetT > 1; this.jetT--) { b.copy(UP).applyQuaternion(h.q); const s = R(21, 12) * (1.1 - t * 0.6); X.add(o.x + R(0.5), o.y, o.z + R(0.5), b.x * s + R(1.6), b.y * s, b.z * s + R(1.6), 0.7, R(1.7, 1), R(0.75, 0.45), 1.35, 1.7, SOOT, { drag: 2.2, up: 2 }); }
    for (const [i, w] of [[0, 0.2], [1, 0.46]]) if (this.shots === i && t > w && !S.calm) { this.shots++; for (let j = 0; j < 7; j++) X.add(o.x + R(1.4), o.y + R(1), o.z + R(1.8), R(8), R(11, 3), R(8), 0.8, R(2.7, 1.6), R(1.3, 0.8), 1.3, 1.6, SOOT, { drag: 3, up: 4, grow: 0.4 }); if (this.own) this.c.shake(0.7); }
    if (near) {
      for (this.flameT += dt * (t < 6 ? 22 : 15); this.flameT > 1; this.flameT--) X.add(o.x + R(1.1), o.y - R(0.3, 0), o.z + R(1.4), R(0.5), R(5, 2.4), R(0.5), R(0.75, 0.45), 0.35, R(0.75, 0.4), 1.25, 1.5, SOOT, { drag: 0.6, grow: 1 });
      if (t > 0.25) for (this.puffT += dt * (t < 3 ? 15 : t < 12 ? 9 : 5) * (this.small ? 0.75 : 1); this.puffT > 1; this.puffT--) X.add(o.x + R(0.7), o.y + 0.6, o.z + R(0.8), R(0.9, -0.3), R(8.5, 6), R(0.7), 0.8, R(3.6, 2.3), R(3.9, 2.7), 0.62, 1.5, SOOT, { drag: 0.22, grow: 0.75 });
    }
    X.update(dt); this.shine(t); return dt;
  }
  shine(t) {
    const m = this.ring, u = t / 0.55; m.visible = u < 1; if (m.visible) { m.scale.setScalar(2.5 + 25 * this.pw * (1 - (1 - u) ** 2.2)); m.material.opacity = Math.round((1 - u) * 0.85 * 6) / 6; }
    this.mat.emissiveIntensity = clamp(0.42 - t * 0.2, 0.02, 1) * (0.85 + 0.15 * Math.sin(t * 31)); const f = 0.75 + 0.25 * Math.sin(t * 17) * Math.sin(t * 29 + 1); this.glow.color.setRGB(1, 0.3 * f + 0.12, 0.02 * f);
  }
  // light of the fire; the game's one lamp, so only for somebody who is not flying himself
  lamp(l) { if (this.on && this.S1.lamp?.(l) || this.state !== 'on') return; const t = this.t; l.distance = 60; l.intensity = this.stop > 0 ? 2600 : Math.max(210 + Math.sin(t * 23) * 34 + Math.sin(t * 37) * 28, 2600 * Math.exp(-t * 3.2)); l.position.copy(this.hull.p); l.position.y += 2.6 + 2 * Math.exp(-t * 3); }
  sound() { if (this.mute) return; if (this.on && this.S1.sound?.() || this.state !== 'on') return; const d = this.hull.p.distanceTo(this.c.gfx.cam.position); this.c.snd.loop('fire', clamp(this.t - 0.4, 0, 1) * clamp(1 - d / 90, 0, 1) ** 2 * 0.55, 1, 14000, 0.1); }

  // ---- camera: back and to the side of the hit, wherever there is room and a clear view
  camera(dt, view, result) {
    const C = this.c.gfx.cam, W = this.c.world(), P = this.tank.position, tall = innerHeight > innerWidth, S = this.S1; if (this.state === 'reach' || !this.on) { C.position.copy(this.eye); return; }
    if (this.state === 'show' && S.cam) { C.up.copy(UP); S.cam(C, dt, this.t, tall); C.updateProjectionMatrix(); this.eye.copy(C.position); this.look.copy(C.position).addScaledVector(C.getWorldDirection(a), C.position.distanceTo(P)); this.fov = C.fov; return; }
    const from = b.copy(P).setY(P.y + 2.2).clone(), D = (tall ? 22 : 15.5) * (S.back || 1);
    if (!this.seat) {
      const back = this.dh.length() > 0.3 ? Math.atan2(-this.dh.x, -this.dh.z) : view; let best = -9; for (const s of [0.65, -0.65, 0.95, -0.95, 0.3, -0.3, 1.4, -1.4, 0, 2, -2, 2.7, -2.7]) for (const e of [0.24, 0.42, 0.7]) { const an = back + s; c0.set(Math.sin(an) * Math.cos(e), Math.sin(e), Math.cos(an) * Math.cos(e)); const h = W.ray(from, c0, D + 1.2), d = h ? Math.max(2.5, h.distance - 1.2) : D; a.copy(from).addScaledVector(c0, d); const w = a.distanceTo(this.eye), way = w > 0.5 && W.ray(this.eye, c0.copy(a).sub(this.eye).divideScalar(w), w) ? 0.5 : 0, k = d / D * 3 - Math.abs(Math.abs(s) - 0.65) * 0.42 - Math.abs(e - 0.24) * 0.8 - way; if (k > best) { best = k; this.seat = { an, e, d, s: Math.sign(s) || 1 }; } }
    }
    const q = this.seat, cut = !this.cutTo && S.cut; this.cutTo = true; const t = Math.max(0, this.age - FREEZE), an = q.an + q.s * 0.05 * Math.min(t, 30), e = q.e; c0.set(Math.sin(an) * Math.cos(e), Math.sin(e), Math.cos(an) * Math.cos(e)); let d = q.d; const h = W.ray(from, c0, D + 1.2); d = Math.min(D, h ? Math.max(2.5, h.distance - 1.2) : D);
    if (cut) { this.eye.copy(from).addScaledVector(c0, d); this.look.copy(P).y += 1.7; }
    if (!(this.stop > 0)) { const k = 1 - Math.exp(-dt * (S.pull || 3.4)); this.eye.lerp(a.copy(from).addScaledVector(c0, d), k); const y = Math.max(0, Math.min(12, this.turret.p.y - P.y)), up = result ? (tall ? -5 : -3.6) : (tall ? 1.2 : 1.7) + (S.up ? S.up(t) * d / D : y * 0.24); this.look.lerp(a.copy(P).setY(P.y + up), 1 - Math.exp(-dt * 5.5)); }
    C.position.copy(this.eye); a.copy(this.eye).sub(from); const l = a.length(), w = W.ray(from, a.divideScalar(l), l + 0.5); if (w) C.position.copy(from).addScaledVector(a, Math.max(1.5, w.distance - 0.6)); C.up.copy(UP); C.lookAt(this.look);
    this.fov += (this.c.gfx.baseFov - this.fov) * (1 - Math.exp(-dt * 4)); C.fov = this.fov + (this.stop > 0 ? 0 : 7 * Math.exp(-t * 7)); C.updateProjectionMatrix();
  }
}
const c0 = V();
