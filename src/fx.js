// Particles: flat, unlit squares and cubes, like the flames in old arcade games.
import * as THREE from 'three';
const R = (a = 1, b = -a) => b + Math.random() * (a - b);
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), E = new THREE.Euler(), CQ = new THREE.Quaternion(), ZA = new THREE.Vector3(0, 0, 1);
class Pool {
  constructor(scene, n, mat, cam) { this.n = n; this.cam = cam; this.m = new THREE.InstancedMesh(cam ? new THREE.PlaneGeometry(1.2, 1.2) : new THREE.BoxGeometry(1, 1, 1), mat, n); this.m.frustumCulled = false; this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.m.setColorAt(0, new THREE.Color()); this.p = []; scene.add(this.m); this.c = new THREE.Color(); }
  add(o) { if (this.p.length >= this.n) this.p.shift(); this.p.push({ t: 0, vx: 0, vy: 0, vz: 0, drag: 0, g: 0, r: [R(3), R(3), R(3)], w: [R(4), R(4), R(4)], s1: 0, k: 1, ...o }); }
  update(dt) {
    const a = this.p, eye = Fx.eye; let j = 0; if (this.cam) CQ.copy(this.cam.quaternion);
    for (const p of a) {
      p.t += dt; if (p.t >= p.life) continue; a[j++] = p; if (p.t < 0) continue;
      const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d - p.g * dt; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.floor !== undefined && p.y < p.floor) { p.y = p.floor; p.vy *= -0.35; p.vx *= 0.7; p.vz *= 0.7; }
      for (let i = 0; i < 3; i++) p.r[i] += p.w[i] * dt;
    }
    a.length = j;
    for (let i = 0; i < j; i++) {
      const p = a[i], u = Math.max(0, p.t / p.life); let s = p.t < 0 ? 0 : p.s0 + (p.s1 - p.s0) * Math.pow(u, p.k); if (p.pop) s *= Math.min(1, p.t / p.pop); if (p.fade && u > p.fade) s *= 1 - (u - p.fade) / (1 - p.fade);
      const near = Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z) - s * 0.5; if (near < 4.5) s *= Math.max(0, (near - 1.6) / 2.9); // never blocks the view
      this.m.setMatrixAt(i, M.compose(P.set(p.x, p.y, p.z), this.cam ? Q.setFromAxisAngle(ZA, p.r[2] * 0.12).premultiply(CQ) : Q.setFromEuler(E.set(...p.r)), S.setScalar(Math.max(0.001, s))));
      const c = p.cols, x = u * (c.length - 1), k = Math.min(c.length - 1, Math.floor(x * 1.35 + 0.2)); this.m.setColorAt(i, c[k]);
    }
    this.m.count = j; if (j) for (const [b, k] of [[this.m.instanceMatrix, 16], [this.m.instanceColor, 3]]) { b.clearUpdateRanges(); b.addUpdateRange(0, j * k); b.needsUpdate = true; } // only what is used goes to the graphics card
  }
}
const cols = a => a.map(x => new THREE.Color(x));
export const FLAMES = {
  fire: cols(['#ffe62e', '#ffd42a', '#ffb01c', '#ff8412', '#ff5a12', '#ee2e16']), blue: cols(['#ffffff', '#a8f0ff', '#4cc4ff', '#2f7dff', '#2a3fd0']),
  gold: cols(['#ffffff', '#fff6b0', '#ffe066', '#ffc21f', '#b8791a']), green: cols(['#f4ff9c', '#c8f03c', '#8bd81f', '#4fae1f', '#2c7a2a']),
  fizz: cols(['#ffffff', '#ffffff', '#fff3da', '#f6d9ff', '#d99be8'])
};
const SMOKE = cols(['#f4f4f0', '#dcdcd8', '#b9bab6']), GREY = cols(['#8f8c86', '#77746e', '#5b5853']), SPARK = cols(['#fff7a0', '#ffe23c', '#ffb21a']);
export class Fx {
  static eye = new THREE.Vector3();
  constructor(scene, cam) {
    this.cam = cam; this.fire = new Pool(scene, 900, new THREE.MeshBasicMaterial({ fog: false }), cam);
    this.smoke = new Pool(scene, 420, new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.78, emissive: '#5a5a58' }));
    this.solid = new Pool(scene, 160, new THREE.MeshLambertMaterial({ emissive: '#2a2826' })); this.stream = [];
    // fin tip trails
    this.trails = [0, 1].map(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(26 * 3), 3).setUsage(THREE.DynamicDrawUsage)); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#e8eeee', transparent: true, opacity: 0.55 })); l.frustumCulled = false; l.visible = false; g.setDrawRange(0, 5); scene.add(l); return l; });
    this.acc = 0; this.share = 1; // fewer and larger flames on slow devices
  }
  clear() { this.fire.p.length = this.smoke.p.length = this.solid.p.length = this.stream.length = 0; for (const t of this.trails) t.on = false; }
  // exhaust between last and current tail position, so fast flight leaves an unbroken tail
  // braking: the motor coughs instead of pushing
  exhaust(prev, tail, dir, vel, pal, dt) {
    this.acc += dt * 150 * this.share; const fat = this.share ** -0.5; const n = Math.floor(this.acc); this.acc -= n; const c = FLAMES[pal] || FLAMES.fire;
    for (let i = 0; i < n; i++) { const k = (i + Math.random()) / n; this.fire.add({ x: prev.x + (tail.x - prev.x) * k, y: prev.y + (tail.y - prev.y) * k, z: prev.z + (tail.z - prev.z) * k, vx: vel.x * 0.74 - dir.x * 10 + R(1.6), vy: vel.y * 0.74 - dir.y * 10 + R(1.6), vz: vel.z * 0.74 - dir.z * 10 + R(1.6), s0: 0.52 * fat * R(1.15, 0.8), s1: 0.12 * fat, k: 1.6, life: R(0.33, 0.2), cols: c, drag: 1.5 }); }
    if (pal === 'fizz') for (let i = 0; i < n / 5; i++) this.fire.add({ x: tail.x, y: tail.y, z: tail.z, vx: vel.x * 0.8 - dir.x * 13 + R(5), vy: vel.y * 0.8 - dir.y * 13 + R(5), vz: vel.z * 0.8 - dir.z * 13 + R(5), s0: R(0.26, 0.12), s1: 0.1, life: R(0.9, 0.5), cols: c, drag: 0.8, g: 16 }); // drops
  }
  scorch(p, n) { for (let i = 0; i < 2; i++) this.fire.add({ ...xyz(p), vx: R(9), vy: R(9, 1), vz: R(9), s0: 0.22, s1: 0.05, life: R(0.4, 0.2), cols: SPARK, g: 18 }); if (Math.random() < 0.4) this.smoke.add({ ...xyz(p), vx: R(3), vy: R(4, 1), vz: R(3), s0: 0.3, s1: 1.3, life: 0.7, fade: 0.5, cols: SMOKE, drag: 2 }); }
  puff(p, n = 14, sp = 6, size = 1.4, up = 2) { for (let i = 0; i < n; i++) this.smoke.add({ x: p.x + R(0.6), y: p.y + R(0.4), z: p.z + R(0.6), vx: R(sp), vy: R(up + 1, 0), vz: R(sp), s0: size * 0.4, s1: size * R(1.3, 0.7), k: 0.4, life: R(1.4, 0.7), fade: 0.55, cols: SMOKE, drag: 2.6 }); }
  // the shot out of a barrel that points along d: flash, sparks forwards and a ring of smoke rolling out from the muzzle
  muzzle(p, d) {
    for (let i = 0; i < 20; i++) { const v = R(34, 6); this.fire.add({ ...xyz(p), vx: d.x * v + R(5), vy: d.y * v + R(5), vz: d.z * v + R(5), s0: R(2.6, 1.2), s1: 0.2, k: 1.4, life: R(0.3, 0.12), cols: FLAMES.fire, drag: 5, pop: 0.02 }); }
    for (let i = 0; i < 26; i++) { const v = R(48, 16); this.fire.add({ ...xyz(p), vx: d.x * v + R(13), vy: d.y * v + R(13), vz: d.z * v + R(13), s0: R(0.3, 0.14), s1: 0.05, life: R(0.6, 0.25), cols: SPARK, g: 16, drag: 1.6 }); }
    const u = V1.set(-d.z, 0, d.x).normalize(), w = V2.crossVectors(u, d);
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2 + R(0.2), q = R(11, 7), c = Math.cos(a) * q, s = Math.sin(a) * q, v = R(9, 2); this.smoke.add({ ...xyz(p), vx: u.x * c + w.x * s + d.x * v, vy: u.y * c + w.y * s + d.y * v, vz: u.z * c + w.z * s + d.z * v, s0: 0.5, s1: R(1.7, 0.9), k: 0.45, life: R(1.2, 0.6), fade: 0.4, cols: SMOKE, drag: 3 }); }
  }
  launch(p) { // dust thrown out flat over the pad
    for (let i = 0; i < 26; i++) { const a = R(Math.PI), v = R(17, 7); this.smoke.add({ x: p.x + Math.cos(a), y: p.y + R(0.2), z: p.z + Math.sin(a), vx: Math.cos(a) * v, vy: R(1.6, 0.2), vz: Math.sin(a) * v, s0: 0.4, s1: R(1.3, 0.7), k: 0.4, life: R(1.1, 0.5), fade: 0.5, cols: SMOKE, drag: 2.6 }); }
    for (let i = 0; i < 26; i++) { const a = R(Math.PI), v = R(24, 9); this.fire.add({ ...xyz(p), vx: Math.cos(a) * v, vy: R(7, 1), vz: Math.sin(a) * v, s0: R(0.3, 0.14), s1: 0.05, life: R(0.6, 0.25), cols: SPARK, g: 16, drag: 1.4 }); }
  }
  bump(p, n) { for (let i = 0; i < 9; i++) this.fire.add({ ...xyz(p), vx: n.x * 7 + R(9), vy: n.y * 7 + R(9), vz: n.z * 7 + R(9), s0: 0.2, s1: 0.05, life: R(0.45, 0.2), cols: SPARK, g: 20 }); }
  boom(p, big, floor) {
    const k = big ? 1 : 0.55;
    for (let i = 0; i < 26 * k + 8; i++) this.fire.add({ x: p.x + R(1.6), y: p.y + R(1.6, -0.5), z: p.z + R(1.6), vx: R(22) * k, vy: R(24, -3) * k, vz: R(22) * k, s0: R(5.4, 2) * k, s1: 0.4, k: 1.7, life: R(0.95, 0.4), cols: FLAMES.fire, drag: 3.4, pop: 0.05 });
    for (let i = 0; i < 34 * k; i++) this.solid.add({ ...xyz(p), vx: R(26), vy: R(30, 6), vz: R(26), s0: R(0.75, 0.2), s1: 0.3, life: R(2.4, 1.1), fade: 0.8, cols: GREY, g: 30, floor });
    for (let i = 0; i < 22 * k; i++) this.smoke.add({ x: p.x + R(2), y: p.y + R(2, 0), z: p.z + R(2), vx: R(12), vy: R(13, 1), vz: R(12), t: R(-0.12, -0.42), s0: 0.6, s1: R(4, 1.8) * k, k: 0.45, life: R(2.2, 1), fade: 0.5, cols: SMOKE, drag: 1.9 });
    for (let i = 0; i < (big ? 9 : 4); i++) this.stream.push({ x: p.x, y: p.y, z: p.z, vx: R(30), vy: R(38, 14), vz: R(30), t: 0, life: R(1.1, 0.6), a: 0 });
  }
  // clods of earth and glowing bits from the tank, thrown on in the direction d of the hit
  debris(p, d, k, floor, col, few) {
    const c = [col, col.clone().multiplyScalar(0.7)]; for (let i = 0; i < 60 * few; i++) { const a = R(Math.PI), v = R(17, 4) * k; this.solid.add({ x: p.x + Math.cos(a) * 2, y: floor + 0.3, z: p.z + Math.sin(a) * 2, vx: Math.cos(a) * v + d.x * 5, vy: R(25, 9) * k, vz: Math.sin(a) * v + d.z * 5, s0: R(0.62, 0.16), s1: 0.14, life: R(3, 1.5), fade: 0.85, cols: c, g: 26, floor }); }
    for (let i = 0; i < 64 * few; i++) this.fire.add({ x: p.x, y: p.y + 0.6, z: p.z, vx: R(26) * k + d.x * 14, vy: R(30, 2) * k, vz: R(26) * k + d.z * 14, s0: R(0.3, 0.14), s1: 0.05, life: R(1.6, 0.5), cols: SPARK, g: 20, drag: 0.9, floor });
  }
  cig(p, s = 1) { this.smoke.add({ ...xyz(p), vx: R(0.12), vy: R(0.7, 0.4), vz: R(0.12), s0: 0.05 * s, s1: R(0.3, 0.16) * s, k: 0.6, life: R(1.5, 0.9), fade: 0.4, cols: SMOKE }); }
  tips(pts, on) {
    this.trails.forEach((l, i) => {
      const a = l.geometry.attributes.position, q = a.array, p = pts[i]; if (!on) l.k = (l.k || 0) - 0.06; else l.k = 1; l.visible = l.k > 0; l.material.opacity = 0.55 * Math.max(0, l.k);
      if (!l.on) for (let j = 0; j < 26; j++) q.set([p.x, p.y, p.z], j * 3); else q.copyWithin(3, 0, 75); q.set([p.x, p.y, p.z], 0); l.on = l.visible; a.needsUpdate = true;
    });
  }
  update(dt) {
    Fx.eye.copy(this.cam.position); for (const s of this.stream) { s.t += dt; s.vy -= 26 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.a += dt * 45; while (s.a > 1) { s.a--; this.smoke.add({ ...xyz(s), vx: R(0.6), vy: R(0.6), vz: R(0.6), s0: 0.75, s1: 0.2, life: 1.0, cols: SMOKE }); } }
    this.stream = this.stream.filter(s => s.t < s.life); this.fire.update(dt); this.smoke.update(dt); this.solid.update(dt);
  }
}
const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), xyz = p => ({ x: p.x, y: p.y, z: p.z });
