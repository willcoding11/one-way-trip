// How each explosion in explosions.js plays. blast.js does the flight, the tank's pieces, the camera and the plain blast; a style adds to that:
// show: seconds of something happening before the tank goes up, with begin(), play(dt, t), cam(camera, dt, t, tall) and arms(missile). far: others in a race see that part too
// missile: the missile is still there in the show. near: it does not have to touch the tank first. cut: the camera jumps afterwards
// burst(own), after(own), run(dt, t): at the blast, right after it, and while it burns. boom: its sound. calm: seconds without the usual flames (a number)
// bare: no blast at all, done() leaves the place as it is afterwards. without cam() the usual camera watches
// view, back, up(t), pull: how long it is watched, from how far, how high, how fast the camera goes there. end(): everything back as it was
import * as THREE from 'three';
import { V, R, clamp, ease, UP, SOOT, Clouds } from './clouds.js';
const a = V(), b = V(), c = V(), m4 = new THREE.Matrix4(), C = s => new THREE.Color(s);
const cyl = (r1, r2, h, k = 8) => new THREE.CylinderGeometry(r1, r2, h, k), box = (w, h, d) => new THREE.BoxGeometry(w, h, d), put = (g, x, y, z, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(m4.makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));

class Plain { constructor(B) { this.B = B; } }

// ---- a very small nuclear weapon
class Nuke extends Plain {
  view = 5; back = 2.05; calm = 7; boom = 'nuke'; pull = 2.1;
  up = t => 1.5 + 7.5 * ease(0, 2.2, t);
  make() {
    const B = this.B, S = B.c.gfx.scene; this.n = B.small ? 96 : 132; this.puffs = new Clouds(S, B.c.gfx.cam, B.c.gfx.u, this.n + 4); this.puffs.u.uLit = B.clouds.u.uLit; this.puffs.u.uAmb = B.clouds.u.uAmb; this.puffs.m.material.uniforms = { ...this.puffs.u };
    this.veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { k: { value: 0 } }, vertexShader: 'void main(){ gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform float k; void main(){ gl_FragColor=vec4(1.,.98,.92,k); }' })); this.veil.frustumCulled = false; this.veil.renderOrder = 60; this.veil.visible = false;
    this.halo = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f6f1e6', transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.halo.visible = false; S.add(this.veil, this.halo);
  }
  burst(own) {
    const B = this.B; if (!this.puffs) this.make(); const P = B.mid, roof = B.clouds.ceil - B.low; this.k = clamp((roof - 1.5) / 21, 0.3, 1); this.own = own; this.t0 = 0;
    // where every puff belongs: rolling ring, top, stem, foot
    const X = this.puffs, n = this.n; X.k = 0; X.at.copy(P); X.ceil = B.clouds.ceil; const ash = this.ash = B.dust.clone().lerp(C('#857a6d'), 0.6), pale = this.pale = C('#cbbda9').lerp(B.pale, 0.35); this.L = [];
    for (let i = 0; i < n; i++) { const u = i / n, o = u < 0.5 ? { k: 0, an: i * 2.4, th: R(Math.PI), r: R(1, 0.72) } : u < 0.68 ? { k: 1, an: i * 2.4, r: Math.sqrt(Math.random()) } : u < 0.93 ? { k: 2, an: i * 2.4, f: Math.random(), r: R(1, 0.4) } : { k: 3, an: i * 1.7, r: R(1, 0.6) }; o.s = R(1.15, 0.85); this.L.push(o); X.add(P.x, B.low, P.z, 0, 0, 0, 0.1, 0.1, 1, 1.3, 0, o.k < 2 ? pale : ash, { drag: 0, grow: 1 }); }
    this.set(0);
  }
  after() {
    const B = this.B, X = B.clouds, P = B.mid, k = this.k; X.add(P.x, B.low + 3, P.z, 0, 0, 0, 15 * k, 17 * k, 0.16, 4, 0, SOOT, { drag: 0, grow: 1 });
    for (let i = 0; i < 26; i++) { const an = i / 26 * 6.283, s = R(30, 24) * (0.4 + k * 0.6); X.add(P.x + Math.cos(an) * 3, B.low + 1, P.z + Math.sin(an) * 3, Math.cos(an) * s, R(2, 0.5), Math.sin(an) * s, 1, R(3.4, 2.4) * (0.5 + k * 0.5), R(2.6, 1.7), 0.7, 1.5, B.pale, { drag: 2, up: 0.6, grow: 0.5, low: B.low + 0.5 }); }
    if (this.own) this.B.c.shake(2);
  }
  set(t) {
    const B = this.B, P = B.mid, k = this.k, X = this.puffs, g = 1 - Math.exp(-t * 0.85), top = B.low + k * (2.2 + 14.5 * g + Math.min(t, 14) * 0.12), Rm = k * (1.2 + 4.9 * (1 - Math.exp(-t * 0.95)) + Math.min(t, 14) * 0.1), rm = k * (1.5 + 2.1 * (1 - Math.exp(-t * 1.3))), roll = 5.2 * (1 - Math.exp(-t * 0.42)), old = clamp((t - 6.5) / 6, 0, 1), born = ease(0, 0.18, t);
    for (let i = 0; i < X.k; i++) {
      const o = this.L[i], p = X.p[i], cs = Math.cos(o.an), sn = Math.sin(o.an); let x, y, s, heat;
      if (o.k === 0) { const th = o.th - roll, q = rm * o.r; x = Rm + Math.cos(th) * q; y = top + Math.sin(th) * q * 0.82; s = rm * 0.92 * o.s; heat = 1.35 * Math.exp(-t * 0.62) * (1.05 - 0.4 * Math.sin(th) - 0.3 * Math.cos(th)); }
      else if (o.k === 1) { x = Rm * o.r * 0.95; y = top + rm * (0.95 - o.r * o.r * 0.5); s = rm * 1.08 * o.s; heat = 1.3 * Math.exp(-t * 0.85); }
      else if (o.k === 2) { const f = (o.f + t * 0.2) % 1, w = k * (0.75 + 1.5 * (1 - f) ** 3 + 1.1 * f ** 4) * (0.8 + 0.2 * g); x = w * o.r; y = B.low + (top - B.low) * f; s = k * (1.25 + 0.65 * f + 0.5 * (1 - f)) * o.s; heat = 1.25 * Math.exp(-t * 0.6) * (0.55 + 0.6 * f); }
      else { x = k * (2 + 5.5 * (1 - Math.exp(-t * 1.4))) * o.r; y = B.low + 0.7; s = k * 1.9 * o.s; heat = 0.8 * Math.exp(-t * 1.6); }
      p.x = P.x + cs * x; p.y = y; p.z = P.z + sn * x; p.s0 = p.s1 = s * born * (1 + old * 0.25); p.heat = heat < 0.55 ? heat * heat / 0.55 : heat; const sh = o.k === 0 ? 0.76 + 0.26 * Math.sin(o.th - roll) : o.k === 1 ? 1.04 : o.k === 2 ? 0.7 + 0.2 * (1 - o.f) : 0.9, q = o.k < 2 ? this.pale : this.ash; p.r = q.r * sh; p.g = q.g * sh; p.b = q.b * sh; p.t = old * 0.97 + Math.min(0.3, t * 0.03) * (1 - old); p.life = 1; p.vx = p.vy = p.vz = 0;
    }
    if (old >= 1) X.k = 0; X.update(0);
  }
  run(dt, t) {
    if (this.puffs.k) this.set(t); const v = this.own ? t < 0.05 ? 1 : 1 - (t - 0.05) / 0.4 : 0; this.veil.visible = v > 0; this.veil.material.uniforms.k.value = Math.ceil(clamp(v, 0, 1) * 6) / 6;
    const h = this.halo, u = (t - 0.35) / 1.5; h.visible = u > 0 && u < 1 && this.k > 0.6; if (h.visible) { h.position.copy(this.B.mid).y = this.B.low + 6.5 * this.k; h.scale.setScalar(this.k * (3 + 15 * (1 - (1 - u) ** 2))); h.material.opacity = Math.round((1 - u) * 5) / 6; }
  }
  lamp(l) { const B = this.B, t = B.t; if (B.state !== 'on') return false; l.distance = 90; l.color.set('#ffb070'); l.intensity = B.stop > 0 ? 6000 : 260 + 7000 * Math.exp(-t * 1.5); l.position.copy(B.mid).y = B.low + 5 + 7 * this.k * (1 - Math.exp(-t)); return true; }
  end() { if (this.puffs) { this.puffs.k = 0; this.puffs.update(0); this.veil.visible = this.halo.visible = false; } }
}

// ---- slow motion through a tank of glass
const COLD = C('#7f9aa3'), HEAT = [C('#ffe14a'), C('#ff8a1c'), C('#e02a12'), C('#3a0f0a')], DEPTH = 1.75, IN = 0.8, BANG = 1.95;
class Xray extends Plain {
  show = 3.55; missile = true; cut = true;
  make() {
    const B = this.B, g = this.g = new THREE.Group(), T = B.c.tank; this.sc = new THREE.Scene(); this.sc.background = C('#0c141a'); this.sc.add(new THREE.HemisphereLight('#dfeef5', '#33424c', 2.2)); const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.position.set(3, 6, 2); this.sc.add(sun); this.grid = new THREE.GridHelper(40, 40, '#27414c', '#182830'); this.sc.add(this.grid);
    // the hull as lines and thin glass
    const L = [], glass = new THREE.MeshBasicMaterial({ color: '#4aa3b8', transparent: true, opacity: 0.1, depthWrite: false, fog: false }); this.line = new THREE.LineBasicMaterial({ color: '#7fd4e6', fog: false });
    for (const o of T.children) { const e = new THREE.EdgesGeometry(o.geometry, 32).applyMatrix4(m4.compose(o.position, o.quaternion, o.scale)); L.push(...e.attributes.position.array); const f = new THREE.Mesh(o.geometry, glass); f.position.copy(o.position); f.quaternion.copy(o.quaternion); f.renderOrder = 3; g.add(f); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); g.add(new THREE.LineSegments(lg, this.line));
    // what is inside: [name, middle, parts]
    this.parts = []; const add = (kind, at, ...gs) => { const mat = new THREE.MeshLambertMaterial({ color: COLD, fog: false }), o = { kind, at: V(...at), mat, hit: 0, cold: kind === 'crew' ? C('#e4e0d2') : kind === 'ammo' ? C('#b9924a') : COLD }; for (const x of gs) g.add(new THREE.Mesh(x, mat)); this.parts.push(o); return o; };
    const E = [put(box(1.1, 0.5, 1.15), 0, -0.3, -1.65)]; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) E.push(put(cyl(0.13, 0.13, 0.34, 7), s * 0.28, 0.06, -2.0 + i * 0.36, 0, 0, -s * 0.4)); E.push(put(cyl(0.32, 0.32, 0.12, 10), 0, -0.25, -1.0, Math.PI / 2)); add('engine', [0, -0.2, -1.65], ...E);
    add('gearbox', [0, -0.35, -2.5], put(box(1.5, 0.36, 0.42), 0, -0.35, -2.5), put(cyl(0.27, 0.27, 0.3, 8), 1.1, -0.45, -2.5, 0, 0, Math.PI / 2), put(cyl(0.27, 0.27, 0.3, 8), -1.1, -0.45, -2.5, 0, 0, Math.PI / 2));
    for (const s of [-1, 1]) add('fuel', [s * 1.2, -0.3, -1.5], put(box(0.5, 0.5, 1.2), s * 1.2, -0.3, -1.5));
    const round = (x, y, z, rx) => [put(cyl(0.085, 0.085, 0.6, 7), x, y, z, rx), put(cyl(0.01, 0.075, 0.26, 7).translate(0, 0.43, 0), x, y, z, rx)];
    for (const [x, z] of [[0.75, 1.1], [1.15, 1.1], [0.75, 0.6], [1.15, 0.6], [0.75, 1.6], [1.15, 1.6]]) add('ammo', [x, -0.35, z], ...round(x, -0.45, z, 0)); for (let i = 0; i < 5; i++) add('ammo', [-0.6 + i * 0.3, 0.85, -0.6], ...round(-0.6 + i * 0.3, 0.8, -0.65, Math.PI / 2));
    add('gun', [0, 1.0, 0.95], put(box(0.34, 0.36, 0.8), 0, 1.0, 0.75), put(cyl(0.12, 0.12, 0.6, 8), 0, 1.05, 1.3, Math.PI / 2)); add('barrel', [0, 1.15, 3], put(cyl(0.065, 0.085, 3.5, 7), 0, 1.15, 3, Math.PI / 2 - 0.12)); add('drive', [0, -0.68, 0.4], put(cyl(0.06, 0.06, 3.4, 6), 0, -0.68, 0.6, Math.PI / 2));
    const man = (x, y, z) => add('crew', [x, y, z], put(new THREE.CapsuleGeometry(0.16, 0.34, 2, 7), x, y, z), put(new THREE.SphereGeometry(0.13, 8, 6), x, y + 0.42, z), put(box(0.3, 0.12, 0.44), x, y - 0.3, z + 0.18), put(box(0.36, 0.06, 0.36), x, y - 0.4, z)); man(-0.62, -0.2, 1.75); man(0.6, 0.6, 0.75); man(0.55, 0.72, -0.05); man(-0.62, 0.6, 0.25);
    // splinters: a line from the bang to the head of each
    const N = this.n = 76, P = (n, k) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); if (k) q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return q; }; this.rays = new THREE.LineSegments(P(N * 2, 1), new THREE.LineBasicMaterial({ vertexColors: true, fog: false })); this.tips = new THREE.Points(P(N), new THREE.PointsMaterial({ color: '#fff3b0', size: 3, sizeAttenuation: false, fog: false })); this.track = new THREE.LineSegments(P(40), new THREE.LineBasicMaterial({ color: '#ff5a3c', fog: false }));
    this.w = new THREE.Group(); for (const o of [this.rays, this.tips, this.track]) { o.frustumCulled = false; this.w.add(o); } this.X = new Clouds(this.sc, B.c.gfx.cam, B.c.gfx.u, 90); this.X.u.uSun.value.set(0.4, 0.8, 0.4).normalize(); this.X.u.uLit.value.set('#9fb4bd'); this.X.u.uAmb.value.set('#6b7d86'); g.visible = this.w.visible = false;
  }
  begin() {
    const B = this.B, T = B.tank; if (!this.g) this.make(); const own = B.own, top = own ? this.sc : B.c.gfx.scene; top.add(this.g, this.w); this.g.position.copy(T.position); this.g.quaternion.copy(T.quaternion); this.g.visible = this.w.visible = true; T.visible = false; T.updateMatrixWorld(); this.fx = own ? this.X : B.clouds; this.grid.position.copy(T.position).y -= 1.29;
    if (own) { B.c.gfx.stage = this.sc; this.sc.add(B.c.missile.root); this.sc.background.set('#0c141a'); B.c.gfx.cam.clearViewOffset(); document.body.classList.add('xray'); }
    // along the real way in, but never past the tank: a grazing hit is turned a little towards the middle
    const D = this.D = B.dir.clone(), H = this.H = B.hp.clone(); a.copy(T.position).setY(T.position.y - 0.1).sub(H).normalize(); D.addScaledVector(a, 0.55).normalize(); this.E = H.clone().addScaledVector(D, DEPTH); B.mn.copy(D); this.side = this.sidev = V().crossVectors(D, UP); if (this.side.lengthSq() < 0.05) this.side.set(1, 0, 0); this.side.normalize(); B.mr.copy(this.side);
    // the camera looks at the longer side of what lies ahead, a little from the front
    if (own && a.copy(V(0, 0, 1).applyQuaternion(T.quaternion)).dot(this.side) < -0.35) this.side.negate();
    const inv = T.matrixWorld.clone().invert(), e = this.E.clone().applyMatrix4(inv), d = D.clone().transformDirection(inv); for (const o of this.parts) { a.copy(o.at).sub(e); const l = a.length(), k = a.dot(d) / (l || 1); o.hit = l < 0.75 || k > 0.74 ? BANG + 0.04 + l / 5.2 : 0; o.mat.color.copy(o.cold); o.mat.emissive.set(0); o.rung = false; }
    this.S = Array.from({ length: this.n }, () => { const s = V(R(), R(), R()).normalize().multiplyScalar(0.62 * Math.sqrt(Math.random())).add(D).normalize(); return { d: s, l: R(4.6, 1.3), v: R(7, 4.4) }; }); this.rays.geometry.setDrawRange(0, 0); this.tips.geometry.setDrawRange(0, 0);
    const q = this.track.geometry.attributes.position; for (let i = 0; i < 20; i++) { a.copy(H).addScaledVector(D, -6 + i * (6 + DEPTH) / 20).toArray(q.array, i * 6); a.addScaledVector(D, 0.2).toArray(q.array, i * 6 + 3); } q.needsUpdate = true; this.step = 0; this.acc = 0; this.play(0, 0); if (own) B.c.missile.X.copy(B.mr);
  }
  play(dt, t) {
    const B = this.B, D = this.D, X = this.fx, H = this.H, say = (n, g, r) => B.say(n, g * (B.own ? 1 : 0.7), r, 0, 'show');
    // the nose: fast, then slower and slower up to the armour, through it, and stop
    const u = clamp(t / IN, 0, 1), z = t < IN ? -6.5 * (1 - u) ** 1.7 - 0.12 * (1 - u) : DEPTH * ease(IN - 0.35, BANG + 0.1, t) - DEPTH * ease(IN - 0.35, BANG + 0.1, IN); B.mp.copy(H).addScaledVector(D, z - 1.65); if (t > IN && t < BANG) B.mp.addScaledVector(UP, Math.sin(t * 90) * 0.012); B.ms = t < BANG ? 1 : 0.001;
    if (this.step === 0 && t >= IN) { this.step = 1; say('turret', 0.8, 0.55); say('clank1', 0.5, 0.4); if (B.own) B.c.shake(0.35); }
    if (t > IN && t < BANG) for (this.acc += dt * 48; this.acc > 1; this.acc--) { b.set(R(), R(), R()).normalize().addScaledVector(D, -0.9); X.add(H.x, H.y, H.z, b.x * R(4, 1.5), b.y * R(4, 1.5) + 0.5, b.z * R(4, 1.5), R(0.12, 0.05), 0.02, R(0.5, 0.2), 1.2, 0.9, SOOT, { drag: 1.5, up: -5, grow: 1 }); }
    if (this.step === 1 && t >= BANG) { this.step = 2; say('blast', 0.42, 0.55); say('clank3', 0.6, 0.5); const e = this.E; X.add(e.x, e.y, e.z, 0, 0, 0, 1.9, 0.4, 0.13, 4, 0, SOOT, { drag: 0, grow: 1 }); for (let i = 0; i < 12; i++) { b.copy(D).multiplyScalar(R(1.6, 0.2)).add(a.set(R(0.9), R(0.9), R(0.9))); X.add(e.x, e.y, e.z, b.x, b.y, b.z, 0.2, R(0.5, 0.3), R(0.8, 0.45), 1.3, 1.5, SOOT, { drag: 1.5 }); } if (B.own) B.c.shake(0.55); }
    const f = t - BANG, r = this.rays.geometry, n = f > 0 ? this.n : 0; r.setDrawRange(0, n * 2); this.tips.geometry.setDrawRange(0, n);
    if (n) { const p = r.attributes.position, q = r.attributes.color, h = this.tips.geometry.attributes.position, e = this.E; this.S.forEach((o, i) => { const l = Math.min(o.l, o.v * (1 - Math.exp(-f * 1.5)) / 1.3), k = clamp(1.15 - f * 0.55, 0.12, 1); e.toArray(p.array, i * 6); a.copy(e).addScaledVector(o.d, l); a.toArray(p.array, i * 6 + 3); a.toArray(h.array, i * 3); q.array.set([k, k * 0.42, k * 0.05, k, k * 0.85, k * 0.4], i * 6); }); p.needsUpdate = q.needsUpdate = h.needsUpdate = true; this.tips.visible = f < 1.1; }
    // parts light up as the splinters reach them; then all the ammunition
    const cook = ease(2.75, 3.4, t); for (const o of this.parts) {
      if (o.hit && t > o.hit && !o.rung) { o.rung = true; if (t - (this.rang || 0) > 0.07 || t < this.rang) { this.rang = t; say('clank4', 0.55, R(0.75, 0.5)); } }
      const k = o.hit && t > o.hit ? clamp((t - o.hit) * 2.6, 0, 2.99) : -1; if (k >= 0) { const i = Math.floor(k); o.mat.color.copy(HEAT[i]).lerp(HEAT[i + 1], k - i); o.mat.emissive.copy(o.mat.color).multiplyScalar(0.75); }
      if (o.kind === 'ammo' && cook > 0) { const w = 0.5 + 0.5 * Math.sin(t * t * 9); o.mat.color.set('#ff7a1c').lerp(C('#fff6c0'), w * cook); o.mat.emissive.copy(o.mat.color).multiplyScalar(cook); }
    }
    if (this.step === 2 && t > 2.8) { this.step = 3; say('ignite', 0.8, 0.7); } if (cook > 0.2) for (this.acc += dt * 70 * cook; this.acc > 1; this.acc--) { const o = this.parts.filter(q => q.kind === 'ammo')[Math.random() * 11 | 0]; a.copy(o.at).applyMatrix4(this.B.tank.matrixWorld); X.add(a.x, a.y, a.z, R(1.5), R(3.5, 1), R(1.5), 0.15, R(0.6, 0.3), R(0.4, 0.2), 1.4, 1.5, SOOT, { drag: 1 }); }
    this.line.color.set('#7fd4e6').lerp(a2.set('#ffb04a'), cook * 0.8); if (B.own) { this.sc.background.set('#0c141a').lerp(a2.set('#ffdf9a'), t > this.show - 0.07 ? 1 : cook * 0.1); this.X.update(dt); }
  }
  cam(q, dt, t, tall) { // first close to the armour, then back to see the whole tank
    const k = ease(BANG - 0.1, BANG + 0.75, t), d = (tall ? 2.15 : 1) * (6.4 + 2.5 * k - 0.7 * ease(0, IN, t)), an = 0.42 - 0.1 * t; c.copy(this.H).addScaledVector(this.D, -0.7 + 0.9 * ease(IN, BANG, t)).lerp(b.copy(this.B.mid).setY(this.B.mid.y + 0.35), k); b.copy(this.D).setY(0).normalize(); q.position.copy(c).addScaledVector(this.side, d * Math.cos(an)).addScaledVector(b, -d * Math.sin(an)); q.position.y += d * 0.17; if (tall) c.y -= d * 0.14; q.lookAt(c); q.fov = this.B.c.gfx.baseFov * 0.85;
  }
  lamp(l) { if (this.B.state !== 'show') return false; l.intensity = 0; return true; }
  burst() { this.end(); }
  end() { if (!this.g) return; const B = this.B; this.g.visible = this.w.visible = false; if (B.c.gfx.stage) { B.c.gfx.stage = null; B.c.gfx.scene.add(B.c.missile.root); document.body.classList.remove('xray'); this.X.k = 0; } B.ms = 1; }
}
const a2 = C();

// ---- it is polite about it
class Knock extends Plain {
  show = 2.5; missile = true; near = true; cut = true; TAPS = [1.5, 1.82];
  begin() {
    // beside the tank, on the side it came from, where there is room: [tank's own x and z of the place, of the spot it taps]
    const B = this.B, T = B.tank, W = B.c.world(); T.updateMatrixWorld(); a.copy(B.dir).setY(0).applyQuaternion(T.quaternion.clone().invert()); const s = a.x > 0 ? -1 : 1, f = a.z > 0 ? -1 : 1, z = clamp(B.tank.worldToLocal(b.copy(B.hp)).z, -1.4, 0.8), L = [[s * 3.35, z, s * 1.5, 0.38, z], [s * 1.1, f * 4.45, s * 0.95, 0.06, f * 2.8], [-s * 3.35, z, -s * 1.5, 0.38, z], [s * 1.1, -f * 4.45, s * 0.95, 0.06, -f * 2.8]]; if (Math.abs(a.z) > Math.abs(a.x)) [L[0], L[1]] = [L[1], L[0]];
    const free = q => { const h = W.ray(b.copy(T.position).setY(T.position.y + 1), c.set(q[0], 0, q[1]).applyQuaternion(T.quaternion).normalize(), 9); return h ? h.distance : 9; }, q = L.find(q => free(q) > Math.hypot(q[0], q[1]) + 1.2) || L.reduce((x, y) => free(y) > free(x) ? y : x);
    this.P = V(q[0], 1.0, q[1]).applyMatrix4(T.matrixWorld); this.K = V(q[2], q[3], q[4]).applyMatrix4(T.matrixWorld); const n = this.N = V(q[0], 0, q[1]).applyQuaternion(T.quaternion); if (Math.abs(q[1]) > 3) n.set(0, 0, q[1]).applyQuaternion(T.quaternion); n.normalize(); this.in = Math.min(9, free(q) - 1.5 - Math.hypot(q[0], q[1])) + 2;
    // the arm towards the tank does it; the camera stands where it sees the missile's front and has room
    let best = -1; for (const h of [1, -1]) { c.copy(n).multiplyScalar(-h); a.crossVectors(c, UP); const w = W.ray(this.P, b.copy(a).setY(0.14).normalize(), 12), d = w ? w.distance : 12; if (d > best + 0.5) { best = d; this.h = h; this.Z = a.clone(); this.room = d; B.mr.copy(c); } }
    this.v = V(); this.step = 0; this.acc = 0; this.old = this.P.clone(); if (B.own) { B.c.missile.X.copy(B.mr); B.c.gfx.cam.clearViewOffset(); } else B.m2?.X.copy(B.mr); this.play(0, 0);
  }
  play(dt, t) {
    const B = this.B, n = this.N, P = this.P; let e = clamp(t / 0.5, 0, 1); e = 1 - (1 - e) ** 3; const over = Math.sin(clamp((t - 0.3) / 0.75, 0, 1) * Math.PI) * 0.35 * Math.exp(-t * 0.8), w = 0.65 + 0.35 * Math.sin(t * 2.2), tap = this.TAPS.reduce((k, x) => k + Math.max(0, 1 - Math.abs(t - x - 0.05) / 0.09), 0);
    B.mp.copy(P).addScaledVector(n, this.in * (1 - e) * 1.1 - over + tap * 0.07 + Math.sin(t * 5.1) * 0.09 * w * e).addScaledVector(this.Z, Math.sin(t * 6.7 + 1) * 0.1 * w * e); B.mp.y += (Math.sin(t * 8.3) * 0.1 + Math.sin(t * 3.1) * 0.08) * e + 0.25 * (1 - e);
    // comes in nose first, leans back to brake, stands on its own flame
    const back = t < 0.5 ? 1 - ease(0, 0.42, t) * 1.32 : -0.32 * Math.exp(-(t - 0.5) * 4) * Math.cos((t - 0.5) * 9); B.mn.copy(UP).addScaledVector(n, -Math.max(-0.5, back) * 1.5 + Math.sin(t * 7.3) * 0.13 * e).addScaledVector(this.Z, Math.sin(t * 5.7 + 2) * 0.12 * e).normalize();
    for (this.acc += dt * 95; this.acc > 1; this.acc--) { a.copy(B.mp).addScaledVector(B.mn, -1.6); const f = R(1.15, 0.6); B.c.fx.fire.add({ x: a.x + R(0.08), y: a.y, z: a.z + R(0.08), vx: -B.mn.x * 7 * f + R(0.5), vy: -B.mn.y * 7 * f, vz: -B.mn.z * 7 * f + R(0.5), s0: R(0.34, 0.2), s1: 0.06, life: R(0.17, 0.09), cols: B.c.flames(B.c.missile.skin.flame), drag: 1, floor: B.low + 0.1 }); if (Math.random() < 0.05) B.clouds.add(P.x, B.low + 0.2, P.z, R(5), R(0.8, 0.2), R(5), 0.25, R(0.8, 0.5), R(0.8, 0.5), 0, 0, B.pale, { drag: 3, up: 0.6 }); }
    if (this.step < 2 && t >= this.TAPS[this.step] + 0.05) { this.step++; B.say('knock', B.own ? 0.95 : 0.6, this.step === 1 ? 1 : 1.05, 0, 'show'); for (let i = 0; i < 4; i++) B.clouds.add(this.K.x, this.K.y, this.K.z, n.x * 1.5 + R(1.4), R(1.4), n.z * 1.5 + R(1.4), 0.08, R(0.24, 0.14), 0.35, 0, 0, B.pale, { drag: 3 }); }
    // the tank feels it
    const j = tap * 0.022; B.tank.rotation.z = n.x * -j; B.tank.rotation.x = n.z * j;
  }
  arms(m) {
    const t = this.B.t, h = this.h, A = h > 0 ? m.R : m.L, O = h > 0 ? m.L : m.R; m.root.updateMatrixWorld(); const p = m.body.worldToLocal(a.copy(this.K)), up = ease(0.75, 1.15, t), hit = this.TAPS.reduce((k, x) => k + Math.max(0, 1 - Math.abs(t - x - 0.05) / (t < x + 0.05 ? 0.12 : 0.16)), 0), w = ease(1.15, 1.45, t) * (1 - ease(2.0, 2.2, t)), r = 0.17, x = p.x - h * r;
    // pulled back beside it, then the knuckles against the armour, twice; afterwards the hand waits, open
    const far = 0.5 + 0.35 * (1 - w); A.fist(t < 2.05 ? 1 : 0); A.pose([x - h * far * (1 - hit), p.y + (0.32 - 0.1 * w) * (1 - hit), p.z + 0.12 * (1 - hit)], [0, 0, -h * (1.45 - 0.75 * (1 - hit) * w - (1 - w) * 0.7)], 0.3, up); O.fist(0); O.pose([-h * (0.78 + 0.06 * Math.sin(t * 9)), 0.12 + 0.12 * Math.sin(t * 7.7), 0.1], [0, 0, h * (1.1 + 0.25 * Math.sin(t * 9))], 0.12, up);
  }
  cam(q, dt, t, tall) { const k = ease(0.2, 1.4, t), d = Math.min(this.room - 0.6, (tall ? 1.7 : 1) * (7.6 - 2.5 * k)); c.copy(this.P).lerp(this.K, 0.5).y += 0.1; q.position.copy(c).addScaledVector(this.Z, d).addScaledVector(this.N, 0.4); q.position.y += d * 0.13; const w = this.B.c.world().ray(c, a.copy(q.position).sub(c).normalize(), d + 0.5); if (w) q.position.copy(c).addScaledVector(a, Math.max(2, w.distance - 0.5)); if (tall) c.y -= d * 0.14; q.lookAt(c); q.fov = this.B.c.gfx.baseFov * 0.8; }
  sound() { const B = this.B; if (B.state !== 'show') return false; B.c.snd.loop('engine', B.own ? 0.13 : 0.07, 0.8 + 0.08 * Math.sin(B.t * 8), 2600, 0.05); return true; }
  lamp(l) { const B = this.B; if (B.state !== 'show') return false; l.distance = 26; l.intensity = 34 * R(1.15, 0.8); l.position.copy(B.mp).addScaledVector(B.mn, -1.9); return true; }
  burst() { this.end(); }
  end() { const B = this.B; if (this.N) { B.tank.rotation.x = B.tank.rotation.z = 0; B.c.snd.loop('engine', 0); for (const m of [B.c.missile, B.m2]) if (m && !m.emote) m.L.g.visible = m.R.g.visible = false; } }
}

// the tank's parts can be moved about and are put back afterwards
const hold = T => T.children.map(o => ({ o, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() })), free = L => { for (const k of L || []) { k.o.position.copy(k.p); k.o.quaternion.copy(k.q); k.o.scale.copy(k.s); k.o.visible = true; } };
const star = (B, p, s, l = 0.1) => B.clouds.add(p.x, p.y, p.z, 0, 0, 0, s, s * 1.1, l, 4, 0, SOOT, { drag: 0, grow: 1 });

// ---- a small hole in everything. It shows the picture behind it, bent around its middle
const SNAP = 2.75, WIDE = 6;
class Hole extends Plain {
  show = 2.85; view = 1.9; far = true; missile = true; bare = true; back = 0.85; up = () => 1.6;
  make() {
    const S = this.B.c.gfx.scene, cv = this.B.c.gfx.r, z = new THREE.Vector2(); this.size = z;
    const U = this.u = { tex: { value: null }, res: { value: z }, rad: { value: 0 }, t: { value: 0 }, hot: { value: 0 } };
    const m = this.m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `uniform float rad; varying vec2 vP,vK;
      void main(){ vP=position.xy*${WIDE}.; vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.), q=p; q.xyz*=1.-min(.6,rad*3.5/length(p.xyz)); vK=vec2(projectionMatrix[0][0],projectionMatrix[1][1])*.5*rad/-p.z; p.xy+=vP*rad; gl_Position=projectionMatrix*p; q=projectionMatrix*q; gl_Position.z=q.z/q.w*gl_Position.w; }`,
    fragmentShader: `uniform sampler2D tex; uniform vec2 res; uniform float t,hot; varying vec2 vP,vK;
      float h(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x*7.); }
      float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      vec3 fire(float k){ return k>.8?vec3(1.,.98,.86):k>.58?vec3(1.,.85,.36):k>.38?vec3(1.,.55,.1):k>.22?vec3(.86,.22,.05):vec3(.36,.07,.03); }
      void main(){
        float r=length(vP); vec2 p=vP; if(r>${WIDE}.) discard; float bend=2.6/max(r*r,.3)*smoothstep(${WIDE}.,${WIDE}.*.45,r); float tw=.9*exp(-(r-1.)*.9)*smoothstep(${WIDE}.,3.,r); vec2 w=mat2(cos(tw),-sin(tw),sin(tw),cos(tw))*(vP*(1.-bend));
        vec2 uv=clamp(gl_FragCoord.xy/res+(w-vP)*vK,.002,.998); vec3 c=texture2D(tex,uv).rgb; c*=mix(.35,1.,smoothstep(1.,2.6,r)); if(r<1.) c=vec3(.004,.002,.008);
        // glowing dust on its way in: a tilted disc, in front below and behind above, and its light bent over the top
        vec2 d=mat2(.966,.259,-.259,.966)*vP; vec2 q=vec2(d.x,d.y*3.7); float rd=length(q), an=atan(q.y,q.x); float n=ns(vec2(an*2.6+t*5./max(rd,.8)*2.,rd*4.))*.65+ns(vec2(an*6.+t*9.,rd*9.))*.35;
        float k=smoothstep(3.3,1.5,rd)*step(1.35,rd)*(.45+n*.8)*(1.+.25*sign(-d.x)); if(k>.14&&hot>.05&&(d.y<0.||r>1.)) c=fire(k*hot);
        float a=smoothstep(1.62,1.05,r)*step(1.,r)*(.4+n*.75)*(.55+.45*smoothstep(-.7,.6,d.y)); if(a>.24&&hot>.05&&!(d.y<0.&&k>.14)) c=fire(a*hot*1.15);
        gl_FragColor=vec4(c,1.);
      }` })); m.renderOrder = 90; m.frustumCulled = false; m.visible = false; S.add(m);
    m.onBeforeRender = r => { r.getDrawingBufferSize(z); if (!this.tex || this.tex.image.width !== z.x || this.tex.image.height !== z.y) { this.tex?.dispose(); this.tex = new THREE.FramebufferTexture(z.x, z.y); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; U.tex.value = this.tex; } r.copyFramebufferToTexture(this.tex); };
  }
  begin() {
    const B = this.B, T = B.tank; if (!this.m) this.make(); this.L = hold(T); const P = this.P = B.hp.clone().addScaledVector(B.dir, -0.9); P.x += (B.mid.x - P.x) * 0.25; P.z += (B.mid.z - P.z) * 0.25; P.y = Math.max(Math.min(Math.max(P.y + 0.8, B.low + 3.9), B.clouds.ceil - 1.6), B.low + 1.6);
    T.updateMatrixWorld(); const l = this.l = T.worldToLocal(P.clone()); let far = 0; for (const k of this.L) { k.o.geometry.computeBoundingBox(); k.c = k.o.geometry.boundingBox.getCenter(V()).add(k.p); k.vol = k.o.geometry.boundingBox.getSize(V()); k.vol = k.vol.x * k.vol.y * k.vol.z; k.d = k.c.distanceTo(l) + Math.min(9, k.vol * 0.55); far = Math.max(far, k.d); }
    const near = Math.min(...this.L.map(k => k.d)); for (const k of this.L) { k.at = 0.5 + 1.35 * ((k.d - near) / (far - near)) ** 0.8; k.for = k.vol > 8 ? 0.72 : 0.5; k.gone = false; k.ax = V(R(), R(), R()).normalize(); }
    this.acc = 0; this.m.position.copy(P); this.m.visible = true; this.mk = B.mp.copy(B.hp).addScaledVector(B.dir, -1.6).clone(); B.mn.copy(B.dir); B.mr.crossVectors(B.dir, UP); if (B.mr.lengthSq() < 0.05) B.mr.set(1, 0, 0); B.mr.normalize(); B.say('hole', B.own ? 1 : 0.6, 1, B.own ? 0 : B.c.pan(P), 'show'); if (B.own) B.c.shake(0.5); star(B, P, 2.6); this.play(0, 0);
  }
  play(dt, t) {
    const B = this.B, P = this.P, l = this.l, rad = 1.3 * (1 - (1 - clamp(t / 0.4, 0, 1)) ** 3) * (1 + 0.05 * Math.sin(t * 13)) * (1 + 0.35 * ease(1.9, 2.45, t)) * (1 - ease(SNAP - 0.2, SNAP, t)); this.rad = rad; this.u.rad.value = Math.max(0.001, rad); this.u.t.value = t; this.u.hot.value = 0.75 + 0.35 * ease(0.5, 1.8, t); this.m.scale.setScalar(1); this.m.quaternion.copy(B.c.gfx.cam.quaternion); this.m.visible = rad > 0.02;
    // the missile goes first, tail last
    const u = clamp((t - 0.08) / 0.5, 0, 1); B.mp.copy(this.mk).lerp(P, u * u); B.mn.copy(B.dir).applyAxisAngle(B.mr, u * u * 2.5); B.ms = Math.max(0.001, 1 - u ** 1.6);
    // then the tank, loose parts first; each is drawn long before it is gone
    for (const k of this.L) {
      const o = k.o, v = clamp((t - k.at) / k.for, 0, 1), sh = v > 0 ? 0 : 0.05 * ease(0.15, k.at, t); if (v >= 1) { if (!k.gone) { k.gone = true; o.visible = false; if (k.vol > 0.4) { B.say(k.vol > 4 ? 'turret' : ['clank1', 'clank2', 'clank4'][Math.random() * 3 | 0], (k.vol > 4 ? 0.5 : 0.3) * (B.own ? 1 : 0.5), R(0.7, 0.5), 0, 'show'); if (B.own) B.c.shake(k.vol > 4 ? 0.7 : 0.3); } } continue; }
      const e = v * v * v, s = 1 - v ** 2.2; a.copy(l).sub(k.c); const D = a.length() || 1; a.divideScalar(D); b.set(-a.z, 0, a.x).multiplyScalar(Math.sin(v * Math.PI) * D * 0.28);
      qa.setFromAxisAngle(k.ax, e * 5); o.quaternion.copy(k.q).premultiply(qa); // around its own middle, which is not where its geometry starts
      const w = V().copy(k.c).sub(k.p), st = 1 + 1.1 * Math.sin(Math.min(1, v * 1.25) * Math.PI); o.scale.copy(k.s).multiplyScalar(s); if (k.vol > 0.4) { o.scale.z *= st; o.scale.x /= Math.sqrt(st); o.scale.y /= Math.sqrt(st); }
      o.position.copy(k.c).addScaledVector(a, e * D).add(b).sub(w.multiply(o.scale).applyQuaternion(o.quaternion)); if (sh) { o.position.x += R(sh); o.position.y += R(sh) + sh * 0.6; o.position.z += R(sh); }
    }
    // dust and small stones from all around, faster the closer they get
    if (t > 0.25 && t < SNAP - 0.35) for (this.acc += dt * (B.small ? 55 : 85); this.acc > 1; this.acc--) { const an = R(Math.PI), d = R(9, 3), y = Math.random() < 0.7 ? B.low + 0.3 : B.low + R(5, 1), f = R(0.75, 0.45); a.set(P.x + Math.cos(an) * d, y, P.z + Math.sin(an) * d); b.copy(P).sub(a); const x = -b.z * 0.5 / f, z = b.x * 0.5 / f; if (Math.random() < 0.62) B.clouds.add(a.x, a.y, a.z, b.x / f * 0.75 + x * 0.3, b.y / f, b.z / f * 0.75 + z * 0.3, R(0.9, 0.45), 0.08, f, 0, 0, Math.random() < 0.5 ? B.pale : B.dust, { drag: 0, grow: 1 }); else B.c.fx.solid.add({ x: a.x, y: a.y, z: a.z, vx: b.x / f, vy: b.y / f, vz: b.z / f, s0: R(0.35, 0.12), s1: 0.04, life: f, cols: this.grit ||= [B.dust.clone().multiplyScalar(0.7), B.dust.clone().multiplyScalar(0.45)] }); }
    if (B.own && t < SNAP) B.c.shake(0.08 + 0.12 * ease(0.6, 2.4, t));
  }
  done() {
    const B = this.B, P = this.P || B.hp.clone().setY(Math.max(B.hp.y, B.low + 2)); if (this.m) this.m.visible = false; B.state = 'on'; B.t = B.stop = 0; B.ms = 0.001; B.tank.visible = false; free(this.L); this.L = null;
    // a clean round spot, and the one thing it did not like
    B.mark.position.copy(B.mid).setY(B.low + 0.05); B.mark.quaternion.setFromUnitVectors(a.set(0, 0, 1), B.gn); B.mark.scale.setScalar(3.6); B.mark.visible = true;
    B.place(); B.g.visible = this.left = true; let one = null; for (const o of B.b) if (!one && o.kind === 'wheel') one = o; else { o.gone = true; o.mesh.visible = false; }
    b.set(-B.dir.z, 0, B.dir.x).normalize(); one.p.copy(P); one.q.setFromUnitVectors(a.set(1, 0, 0), c.copy(B.dir).setY(0).normalize()); one.v.copy(b).multiplyScalar(3.4).setY(6.5); one.w.copy(c).multiplyScalar(7.5); one.rest = one.trail = one.clank = 0;
    star(B, P, 3.4, 0.09); for (let i = 0; i < 22; i++) { a.set(R(), R(), R()).normalize(); const s = R(17, 11); B.clouds.add(P.x, P.y, P.z, a.x * s, a.y * s, a.z * s, 0.3, R(0.9, 0.5), R(0.55, 0.35), 0, 0, B.pale, { drag: 4.5 }); }
    B.c.hit(B.own, P, 0.65, false, 'pop');
  }
  run() { this.m && (this.m.visible = false); }
  lamp(l) { const B = this.B; l.distance = 24; l.color.set('#ff9a40'); l.intensity = B.state === 'show' ? 130 * this.rad : 900 * Math.exp(-B.t * 14); if (this.P) l.position.copy(this.P).y += 0.4; return true; }
  sound() { return true; }
  end() { if (this.m) this.m.visible = false; free(this.L); this.L = null; this.P = null; this.grit = null; if (this.left) { this.left = false; this.B.g.visible = false; } }
}
const qa = new THREE.Quaternion();

// ---- somebody packed the ammunition racks for new year
const PAINT = ['#ff2440', '#2fff5a', '#3d8bff', '#ff45d0', '#ffd21f', '#2ff3ff', '#ff7a1c', '#b46bff'].map(C), WHITE = C('#ffffff'), GOLD = ['#ffffff', '#fff0a0', '#ffd040', '#ffa51f', '#c8661a'].map(C);
class Fireworks extends Plain {
  view = 4.9; back = 1.45; calm = 5.5; pull = 2.3; up = t => 1.5 + 7 * ease(0.1, 1, t);
  burst() { this.R = null; }
  after(own) {
    const B = this.B, n = B.small ? 8 : 11; this.roof = Math.min(22, B.clouds.ceil - B.low - 1.5); this.own = own; this.flash = 0; this.hue = WHITE; this.acc = this.gold = 0; this.big = false; const k = Math.random() * 8 | 0;
    this.R = Array.from({ length: n }, (_, i) => { const an = i * 2.4 + R(0.4), h = Math.max(2.5, Math.min(R(17, 8), this.roof * R(0.95, 0.7))), w = Math.min(h * 0.75, R(9, 3)); return { at: 0.12 + i * (1.75 / n) + R(0.05), for: R(0.62, 0.46), h, x: Math.cos(an) * w, z: Math.sin(an) * w, col: PAINT[(k + i) % 8], two: PAINT[(k + i + 3) % 8], kind: i % 4, s: 0 }; });
    for (const p of B.clouds.p) if (p.heat > 0) p.life *= 0.5; // not much smoke in front of it
    for (let i = 0; i < 40; i++) { a.set(R(), R(1, 0.1), R()).normalize(); const s = R(22, 9); this.spark(B.mid, a.x * s, a.y * s, a.z * s, PAINT[i % 8], R(1, 0.5), 0.5); }
  }
  spark(p, x, y, z, col, life, s, g = 7, drag = 1.9) { this.B.c.fx.fire.add({ x: p.x, y: p.y, z: p.z, vx: x, vy: y, vz: z, s0: s, s1: s * 0.35, life, cols: Array.isArray(col) ? col : [WHITE, col, col, col, col, col], g, drag, fade: 0.7, floor: this.B.low + 0.08 }); }
  open(p, o, k = 1) {
    const B = this.B, n = (B.small ? 34 : 50) * k, v = Math.min(12.5, 5 + this.roof * 0.5) * (k > 1 ? 1.25 : 1); a.set(R(), R(2, 1), R()).normalize(); b.crossVectors(a, UP).normalize(); c.crossVectors(a, b); const A = b.clone(), D = c.clone();
    for (let i = 0; i < n; i++) {
      const an = i / n * 6.283; if (o.kind === 1) { a.copy(A).multiplyScalar(Math.cos(an)).addScaledVector(D, Math.sin(an)); if (i % 3 === 0) a.multiplyScalar(0.45); } else { const y = 1 - 2 * (i + 0.5) / n, q = Math.sqrt(1 - y * y); a.set(Math.cos(i * 2.4) * q, y, Math.sin(i * 2.4) * q); if (o.kind === 2 && i % 2) a.multiplyScalar(0.5); }
      const w = o.kind === 3; a.multiplyScalar(v * R(1.06, 0.94)); this.spark(p, a.x, a.y + 1.5, a.z, w ? GOLD : o.kind === 2 && i % 2 || o.kind === 1 && i % 3 === 0 ? o.two : o.col, w ? R(1.9, 1.3) : R(1.35, 1), 0.6, w ? 6 : 4, w ? 1.6 : 1.9);
      if (!B.small && !w) this.spark(p, a.x * 0.8, a.y * 0.8 + 1.5, a.z * 0.8, o.kind === 2 ? o.two : o.col, R(1, 0.7), 0.36, 4); // a second, smaller one behind it
    }
    star(B, p, 1.7 * k, 0.08); for (let i = 0; i < 2 * k; i++) B.clouds.add(p.x, p.y, p.z, R(3), R(3), R(3), 0.5, R(1.2, 0.8), R(0.8, 0.5), 0, 0, B.pale, { drag: 2, up: 0.3 });
    this.flash = 1; this.hue = o.kind === 3 ? GOLD[2] : o.col; this.fp = p.clone(); const d = this.own ? 1 : clamp(1 - p.distanceTo(B.c.gfx.cam.position) / 130, 0, 1) ** 2; B.say('burst', 0.75 * d * Math.min(1.3, k), R(1.12, 0.88), B.c.pan(p)); if (o.kind > 1) B.say('sparkle', 0.5 * d, R(1.1, 0.95), B.c.pan(p)); if (this.own) B.c.shake(0.18 * k);
  }
  run(dt, t) {
    const B = this.B, H = B.hull.p, X = B.clouds; if (!this.R) return; this.flash *= Math.exp(-dt * 6); const d = this.own ? 1 : 0.4;
    for (const o of this.R) {
      if (o.s === 2 || t < o.at) continue; if (!o.s) { o.s = 1; B.say('rocket', 0.32 * d, R(1.35, 0.95), 0); } const u = clamp((t - o.at) / o.for, 0, 1), e = 1 - (1 - u) ** 1.8; a.set(H.x + o.x * e, B.low + 1.4 + o.h * e, H.z + o.z * e); if (o.p) for (let i = 0; i < 3; i++) { b.copy(o.p).lerp(a, i / 3); this.spark(b, R(0.8), -2, R(0.8), GOLD, R(0.4, 0.2), 0.3, 2); } (o.p ||= V()).copy(a); this.spark(a, 0, 0, 0, WHITE, 0.05, 0.5, 0);
      if (u >= 1) { o.s = 2; this.open(o.p, o); }
    }
    // a fountain out of the turret ring
    if (t < 4.6) for (this.gold += dt * (B.small ? 42 : 70) * ease(0.15, 0.4, t) * (1 - ease(3.6, 4.6, t)); this.gold > 1; this.gold--) { const s = R(13, 8) * Math.min(1, this.roof / 8); this.spark(a.copy(H).setY(H.y + 0.9), R(2.4), s, R(2.4), GOLD, R(1.2, 0.7), 0.3, 15, 0.3); }
    // the turret is the last one: it rides up on sparks and goes with a bang
    const T = B.turret; if (!this.big && !T.gone) {
      const top = Math.min(B.low + 13, B.clouds.ceil - 2); if (t > 0.35) { T.v.y += (clamp((top - T.p.y) * 2, 0, 14) - T.v.y) * Math.min(1, dt * 8) + 24 * dt; T.v.x *= Math.exp(-dt * 2); T.v.z *= Math.exp(-dt * 2); T.w.y += dt * 14; T.trail = 0; for (let i = 0; i < 2; i++) this.spark(T.p, R(3), R(-3, -9), R(3), GOLD, R(0.6, 0.3), 0.34, 6); }
      if (t > 2.25) { this.big = true; T.gone = true; T.mesh.visible = false; const p = T.p.clone(); this.open(p, { kind: 3, col: PAINT[0], two: PAINT[4] }, 1.7); this.open(p, { kind: 2, col: PAINT[k3(t)], two: PAINT[4] }, 1); }
    }
  }
  lamp(l) { const B = this.B; if (B.state !== 'on' || !(this.flash > 0.04) || B.t < 0.25) return false; l.distance = 60; l.color.copy(this.hue); l.intensity = 1500 * this.flash; l.position.copy(this.fp); return true; }
  end() { this.R = null; }
}
const k3 = t => t * 997 % 8 | 0;

// ---- delivery
const DROP = 1.32, FELL = 0.74;
class Piano extends Plain {
  show = 2.0; far = true; missile = true; back = 1.05; view = 3.6;
  up = t => 1.7 + (this.B.state === 'show' ? 2.6 * ease(0.35, 0.85, t) * (1 - ease(1.25, 1.6, t)) : 0.24 * clamp(this.B.turret.p.y - this.B.mid.y, 0, 12));
  make() {
    // the case is drawn from above: straight on the bass side, the curve on the other. Keys at +z
    const M = (s, e = 0.16) => new THREE.MeshLambertMaterial({ color: s, emissive: s, emissiveIntensity: e, side: THREE.DoubleSide }), black = M('#2b272e', 0.3), gold = M('#d9a441'), felt = M('#7c2320'), white = M('#f4f1e8'), wood = M('#8a5a34');
    const plan = k => { const s = new THREE.Shape(); s.moveTo(-1.15 * k, 1.35 * k); s.lineTo(1.15 * k, 1.35 * k); s.lineTo(1.15 * k, 0.45 * k); s.bezierCurveTo(1.12 * k, -0.35 * k, 0.2 * k, -0.35 * k, 0.12 * k, -1.15 * k); s.bezierCurveTo(0.05 * k, -1.95 * k, -1.15 * k, -1.95 * k, -1.15 * k, -1.2 * k); s.closePath(); return s; }, slab = (k, h) => new THREE.ExtrudeGeometry(plan(k), { depth: h, bevelEnabled: false, curveSegments: 5 }).rotateX(Math.PI / 2);
    const P = this.parts = [], add = (g, m, x, y, z, rx = 0, rz = 0, kind = 'wood') => { g.computeBoundingBox(); const q = g.boundingBox.getCenter(V()), s = g.boundingBox.getSize(V()).multiplyScalar(0.5); g.translate(-q.x, -q.y, -q.z); const e = new THREE.Mesh(g, m); e.frustumCulled = false; const pts = []; for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) pts.push(V(i * s.x, j * s.y, k * s.z)); const o = this.B.body(e, pts, kind), r = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)); o.at = q.applyQuaternion(r).add(V(x, y, z)); o.r = r; P.push(o); return o; };
    const S = 1.5; this.case = add(slab(S, 0.62), black, 0, 0.3, 0); add(slab(S * 0.93, 0.05), gold, 0, 0.36, 0); add(slab(S, 0.07), black, 0.62, 1.55, 0, 0, 0.85); add(box(3.1, 0.13, 0.62), black, 0, -0.12, 2.3); add(box(2.9, 0.1, 0.4), white, 0, 0.0, 2.36); add(box(3.1, 0.42, 0.09), black, 0, 0.14, 2.02); add(box(2.0, 0.85, 0.06), wood, 0, 0.75, 1.75, -0.3); add(box(2.9, 0.05, 0.1), felt, 0, 0.02, 2.13);
    for (const [x, z] of [[-1.45, 1.75], [1.45, 1.75], [-0.75, -1.9]]) add(cyl(0.17, 0.1, 1.25, 6), black, x, -0.9, z); add(box(0.5, 0.9, 0.12), gold, 0, -0.75, 1.5); for (let i = 0; i < 13; i++) { const o = add(box(0.1, 0.11, 0.27), M('#1b191d', 0.2), -1.35 + i * 0.222 + (i % 7 > 2 ? 0.05 : 0), 0.08, 2.27); if (i % 7 === 2) o.at.y -= 0.1; }
    // more of it once it has come apart
    this.bits = []; for (let i = 0; i < (this.B.small ? 8 : 16); i++) { const key = i < (this.B.small ? 5 : 10), g = key ? box(0.17, 0.12, 0.85) : box(R(1.1, 0.5), 0.09, R(0.5, 0.25)), s = V(...['width', 'height', 'depth'].map(k => g.parameters[k] / 2)), pts = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) pts.push(V(x * s.x, y * s.y, z * s.z)); this.bits.push(this.B.body(new THREE.Mesh(g, key ? white : i % 2 ? black : wood), pts, 'wood')); }
    // its shadow, as coarse as everything else: on the ground, on the deck and on the turret
    const k = 26, d = new Uint8Array(k * k * 4); for (let i = 0; i < k * k; i++) { const x = (i % k - k / 2 + 0.5) / (k / 2) * 1.25, z = -(Math.floor(i / k) - k / 2 + 0.5) / (k / 2) * 1.75, edge = z > 0.45 ? 1.15 : z > -1.7 ? 0.12 + 1.03 * clamp((z + 0.7) / 1.15, 0, 1) ** 1.5 : -9; d[i * 4 + 3] = x > -1.15 && x < edge && z < 1.35 && z > -1.65 ? 255 : 0; } const t = new THREE.DataTexture(d, k, k); t.needsUpdate = true;
    this.dark = new THREE.MeshBasicMaterial({ map: t, color: '#07060a', transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }); this.shade = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.5).rotateX(-Math.PI / 2), this.dark); this.cover = new THREE.MeshBasicMaterial({ color: '#07060a', transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); this.lids = [[3.02, 4.22, 0, 0.51, -0.3], [2.12, 2.42, 0, 1.285, 0.3], [0.95, 6.1, 1.75, -0.08, 0], [0.95, 6.1, -1.75, -0.08, 0]].map(([w, l, x, y, z]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2), this.cover); m.at = V(x, y, z); return m; }); this.g = new THREE.Group(); this.g.add(this.shade, ...this.lids); this.B.c.gfx.scene.add(this.g); this.g.visible = false;
  }
  begin() {
    const B = this.B, T = B.tank; if (!this.g) this.make(); this.L = hold(T); T.updateMatrixWorld(); this.g.visible = true; this.shade.position.copy(B.mid).setY(B.low + 0.09); this.yaw = new THREE.Quaternion().setFromAxisAngle(UP, T.rotation.y + 1.15); this.shade.quaternion.copy(this.yaw).premultiply(qa.setFromUnitVectors(UP, B.gn)); for (const m of this.lids) { m.position.copy(m.at).applyMatrix4(T.matrixWorld); m.quaternion.copy(T.quaternion); m.visible = true; }
    this.at = B.mp.copy(B.hp).addScaledVector(B.dir, -1.35).clone(); B.mn.copy(B.dir); B.mr.crossVectors(B.dir, UP); if (B.mr.lengthSq() < 0.05) B.mr.set(1, 0, 0); B.mr.normalize(); this.step = 0; const d = B.own ? 1 : 0.5; B.say('thud', 0.8 * d, 0.95, 0, 'show'); B.say('clank2', 0.35 * d, 0.8, 0, 'show'); for (let i = 0; i < 7; i++) B.clouds.add(B.hp.x, B.hp.y, B.hp.z, R(5) - B.dir.x * 4, R(4, 0), R(5) - B.dir.z * 4, 0.3, R(0.8, 0.4), 0.5, 0, 0, B.pale, { drag: 3 }); if (B.own) B.c.shake(0.45);
    for (const o of this.parts) { o.gone = false; o.mesh.visible = false; o.rest = 0; o.v.set(0, 0, 0); o.w.set(0, 0, 0); this.B.c.gfx.scene.add(o.mesh); } this.top = clamp(B.clouds.ceil - B.low, 14, 30); this.play(0, 0);
  }
  // the whole piano with its middle at p
  set(p, q) { for (const o of this.parts) { o.p.copy(o.at).applyQuaternion(q).add(p); o.q.copy(q).multiply(o.r); o.mesh.position.copy(o.p); } }
  play(dt, t) {
    const B = this.B, k = ease(0.12, DROP, t), n = Math.round(k * 6) / 6; this.dark.opacity = this.step < 2 ? 0.8 * n : 0; this.cover.opacity = 0.62 * n; this.shade.scale.setScalar(4.4 - 1.5 * k); B.ms = t < DROP ? 1 : 0.001; B.mp.copy(this.at); const j = 0.1 * Math.exp(-t * 7) * Math.sin(t * 60); B.mn.copy(B.dir).addScaledVector(UP, j).normalize();
    const u = (t - DROP + FELL) / FELL; if (u > 0 && this.step < 1) { this.step = 1; for (const o of this.parts) o.mesh.visible = true; }
    if (this.step === 1) { const f = Math.min(1, u); a.copy(B.mid).setY(B.low + 2.35 + this.top * (1 - f * f)); this.set(a, qa.setFromEuler(new THREE.Euler(0.16 * (1 - f) - 0.05, 0, 0.2 * (1 - f) + 0.06)).premultiply(this.yaw)); if (u >= 1) this.crash(); }
    if (this.step === 2) { this.flat(1 - 0.55 * (1 - Math.exp(-(t - DROP) * 16) * Math.cos((t - DROP) * 24))); B.t = t; B.move(dt); }
  }
  // pressed down to a part of its height
  flat(k) { for (const { o, p, s } of this.L) { o.position.y = (p.y + 1.28) * k - 1.28; o.scale.y = s.y * k; } }
  crash() {
    const B = this.B, P = this.case.p, d = B.own ? 1 : 0.6; this.step = 2; B.say('piano', 0.75 * d, 1, 0, 'blast'); B.say('thud', 0.8 * d, 0.7, 0, 'show'); B.say('clank1', 0.6 * d, 0.7, 0, 'show'); if (B.own) B.c.shake(1.3); for (const m of this.lids) m.visible = false; this.dark.opacity = 0;
    for (const o of this.parts) { a.copy(o.p).sub(P).setY(0).normalize(); if (o === this.case) { o.v.set(R(0.6), 1.6, R(0.6)); o.w.set(R(0.5), R(0.4), R(0.5)); continue; } const s = R(8, 3); o.v.set(a.x * s + R(2), R(8, 3), a.z * s + R(2)); o.w.set(R(9), R(5), R(9)); }
    b.set(0, 0, 1).applyQuaternion(this.yaw); for (const o of this.bits) { B.c.gfx.scene.add(o.mesh); o.mesh.visible = true; o.gone = false; o.rest = 0; o.p.copy(P).addScaledVector(b, 2.2).add(a.set(R(1.4), R(0.5, 0), R(1.4))); o.q.set(R(), R(), R(), R()).normalize(); o.v.copy(b).multiplyScalar(R(7, 1)).add(a.set(R(7), R(12, 5), R(7))); o.w.set(R(12), R(12), R(12)); } B.x.push(...this.parts, ...this.bits);
    for (let i = 0; i < 26; i++) B.c.fx.solid.add({ x: P.x + R(1.8), y: P.y, z: P.z + R(1.8), vx: R(11), vy: R(14, 5), vz: R(11), s0: R(0.26, 0.14), s1: 0.12, life: R(1.7, 1), fade: 0.85, cols: i % 3 ? IVORY : EBONY, g: 26, floor: B.low + 0.1 });
    for (let i = 0; i < 20; i++) { const an = i / 20 * 6.283, s = R(17, 9); B.clouds.add(P.x + Math.cos(an) * 2, B.low + 0.6, P.z + Math.sin(an) * 2, Math.cos(an) * s, R(2, 0.4), Math.sin(an) * s, 0.6, R(1.7, 1), R(1.1, 0.7), 0, 0, i % 2 ? B.pale : B.dust, { drag: 3, up: 0.6, grow: 0.4 }); }
  }
  // cut short while it is still falling: the piano goes too
  burst() { this.end(); }
  after() { const B = this.B; for (const o of B.x) { B.kick(o, B.pw * 0.9, false); if (o === this.case) o.v.y += 5; } }
  end() { if (!this.g) return; this.g.visible = false; free(this.L); this.L = null; if (this.step < 2) for (const o of this.parts) o.mesh.removeFromParent(); }
}
const IVORY = [C('#f4f1e8'), C('#dcd7c8')], EBONY = [C('#1b191d')];

export const STYLES = { default: Plain, nuke: Nuke, xray: Xray, knock: Knock, hole: Hole, fireworks: Fireworks, piano: Piano };
