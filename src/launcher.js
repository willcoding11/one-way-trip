// The friendly tank that fires the missile. Its place and barrel follow src/launch.js, so the missile in the simulation sits exactly in the barrel.
import * as THREE from 'three';
import { launchOf, BARREL as B } from './launch.js';
const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 12, open = false) => new THREE.CylinderGeometry(a, b, h, n, 1, open);
const DOWN = new THREE.Vector3(0, -1, 0), ROLL = 2.2, LOW = 0.05, smooth = x => x * x * (3 - 2 * x);
export class Launcher {
  // color: paint. scale: width of the hull, 1 is 3 m, the barrel always fits the missile
  constructor(scene, { color = '#4f6f86', scale = 1 } = {}) {
    this.scene = scene; this.root = new THREE.Group(); this.hull = new THREE.Group(); this.gun = new THREE.Group(); this.slide = new THREE.Group(); this.wheels = []; this.k = 1; this.kick = 9; this.pitch = 0.46;
    const c = new THREE.Color(color), a = mat(c), b = mat(c.clone().multiplyScalar(0.72)), k = mat('#23262a'), s = mat('#8d9499'), y = mat('#f2c81e'), dark = mat('#0c0d0f', { side: THREE.BackSide }), h = this.hull; this.c1 = a; this.c2 = b;
    const add = (g, geo, m, x = 0, y0 = 0, z = 0, r = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y0, z); o.rotation.x = r; o.castShadow = o.receiveShadow = m !== dark; g.add(o); return o; };
    // -z is forwards, y 0 the ground, the hinge of the barrel is right above the origin
    h.scale.x = scale; add(h, box(2.1, 0.8, 4.7), a, 0, 0.95, 0.35); add(h, box(2.1, 0.5, 1.1), a, 0, 0.92, -2.15, 0.55); add(h, box(2.9, 0.14, 4.9), b, 0, 1.3, 0.35); add(h, box(2.9, 0.1, 0.5), y, 0, 1.33, 2.5);
    for (const q of [-1, 1]) {
      add(h, box(0.62, 0.72, 4.3), k, q * 1.18, 0.55, 0.35); for (const z of [-1.8, 2.5]) add(h, cyl(0.36, 0.36, 0.62, 10).rotateZ(Math.PI / 2), k, q * 1.18, 0.55, z);
      for (let i = 0; i < 4; i++) this.wheels.push(add(h, cyl(0.34, 0.34, 0.68, 8).rotateZ(Math.PI / 2), s, q * 1.18, 0.42, i * 1.15 - 1.38));
      add(h, box(0.24, 1.15, 1.25), b, q * 1.12, 1.85, 0.1); add(h, cyl(0.26, 0.26, 0.34, 10).rotateZ(Math.PI / 2), y, q * 1.2, B.up, 0); // the cheeks that hold the barrel
      add(h, box(0.3, 0.22, 0.16), new THREE.MeshBasicMaterial({ color: '#fff3b8' }), q * 0.72, 1.08, -2.62);
    }
    add(h, cyl(0.025, 0.025, 2.1, 4), k, 1.1, 2.4, 2.2); add(h, box(0.04, 0.42, 0.72), new THREE.MeshBasicMaterial({ color: '#f2c81e' }), 1.1, 3.2, 2.56);
    // the barrel: +y is the way it shoots
    const g = this.slide; add(g, cyl(0.9, 0.9, 4.3, 14, true), a, 0, 1.15, 0); add(g, cyl(0.8, 0.8, 4.3, 14, true), dark, 0, 1.15, 0); add(g, cyl(0.98, 1.08, 0.8, 14), b, 0, -1.2, 0); add(g, new THREE.RingGeometry(0.78, 1.04, 14).rotateX(-Math.PI / 2), k, 0, 3.31, 0);
    add(g, cyl(1.04, 1.04, 0.5, 14, true), k, 0, 3.06, 0); add(g, cyl(0.94, 0.94, 0.22, 14, true), y, 0, 2.3, 0); add(g, cyl(0.98, 0.98, 0.3, 14, true), b, 0, 0.2, 0);
    this.gun.position.y = B.up; this.gun.add(g); this.body = new THREE.Group(); this.body.add(h, this.gun); this.root.add(this.body); scene.add(this.root); this.set();
  }
  paint(color) { this.c1.color.set(color); this.c2.color.set(color).multiplyScalar(0.72); }
  place(world, start, id) { // on the ground behind the start place, pointing along it, ready to fire
    const f = this.f = new THREE.Vector3(-Math.sin(start.yaw), 0, -Math.cos(start.yaw)), p = this.root.position.set(...start.p), h = world.ray(p.clone().setY(p.y + 1), DOWN, 200); if (h) p.y = h.point.y;
    this.home = p.addScaledVector(f, -B.back).clone(); this.root.rotation.y = start.yaw; this.pitch = launchOf(id).pitch; this.root.visible = true; this.kick = 9; this.aim(1);
  }
  aim(k) { this.k = Math.min(1, Math.max(0, k)); this.set(); } // 0: further back with the barrel low, 1: ready to fire
  fire() { this.k = 1; this.kick = 0; this.set(); }
  update(dt) { if (this.kick < 9) { this.kick += dt; this.set(); } }
  set() {
    const k = smooth(this.k), t = this.kick, r = t < 0.05 ? t / 0.05 : Math.max(0, 1 - (t - 0.05) / 0.6) ** 2, back = (1 - k) * ROLL + r * 0.35; if (this.home) this.root.position.copy(this.home).addScaledVector(this.f, -back);
    for (const w of this.wheels) w.rotation.x = back / 0.34; this.slide.position.y = -r * 0.95; this.gun.rotation.x = LOW + (this.pitch - LOW) * k - Math.PI / 2; this.body.rotation.x = r * 0.09 * Math.cos(t * 9); this.root.updateMatrixWorld(true);
  }
  pose(p, n) { this.slide.localToWorld(p.set(0, B.sit, 0)); n.set(0, 1, 0).transformDirection(this.slide.matrixWorld); } // where the missile sits
  muzzle(p) { return this.gun.localToWorld(p.set(0, 3.5, 0)); }
  gone() { this.scene.remove(this.root); this.root.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
}
