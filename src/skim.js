// Skimming over water: spray, the wake that stays behind and rings on the surface, for the own missile and for everybody else's.
import * as THREE from 'three';
import { moverBoxes } from './movers.js';
const R = (a = 1, b = -a) => b + Math.random() * (a - b), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const ROWS = 44, ACROSS = [-1, -0.62, 0, 0.62, 1], EDGE = [0, 0.75, 0.16, 0.75, 0], LIFE = 1.5, RINGS = 12, DOWN = new THREE.Vector3(0, -1, 0), P = new THREE.Vector3(), WHITE = new THREE.Color('#f2f7f5');
const topOf = (m, t) => { const b = moverBoxes(m, t)[0]; return b.c[1] + b.h[1]; };

class Wake {
  constructor(w) {
    this.w = w; this.rows = []; this.on = false; this.acc = this.ringT = 0; this.tide = null; const g = new THREE.BufferGeometry(), ix = [];
    for (let i = 0; i < ROWS - 1; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; ix.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); }
    g.setIndex(ix); for (const [n, k] of [['position', 3], ['color', 4]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(ROWS * 5 * k), k).setUsage(THREE.DynamicDrawUsage));
    this.m = new THREE.Mesh(g, w.mat); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 1; w.scene.add(this.m);
  }
  row(p, v, y, a) { const l = Math.hypot(v.x, v.z) || 1; this.rows.unshift({ x: p.x, y, z: p.z, sx: -v.z / l, sz: v.x / l, t: 0, a: a * R(1, 0.62) }); if (this.rows.length > ROWS) this.rows.length = ROWS; }
  // p, v: the missile. y: the surface under it. tide: the water that moves, if it is on such. few: less of it, far away
  step(dt, on, p, v, y, tide, time, few = 1) {
    const w = this.w, sp = Math.hypot(v.x, v.z); if (tide) this.tide = tide; else if (on) this.tide = null;
    for (const r of this.rows) r.t += dt; while (this.rows.length && this.rows.at(-1).t > LIFE) this.rows.pop();
    if (on) {
      if (!this.on) { this.row(p, v, y, 0); this.row(p, v, y, 1); this.acc = 0; } const h = this.rows[0]; if (h) { h.x = p.x; h.y = y; h.z = p.z; h.t = 0; } if ((this.acc += dt) > LIFE / (ROWS - 6)) { this.acc = 0; this.row(p, v, y, 1); }
      const n = dt * 110 * few, l = sp || 1, fx = v.x / l, fz = v.z / l; for (let i = Math.floor(n + Math.random()); i > 0; i--) { const s = Math.random() < 0.5 ? -1 : 1, o = R(9, 3) * s, b = Math.random() * sp * dt; w.drop(p.x - fx * (0.4 + b) - fz * 0.25 * s, y + 0.1, p.z - fz * (0.4 + b) + fx * 0.25 * s, v.x * R(0.62, 0.35) - fz * o, R(8.5, 2.5) * (0.6 + sp / 120), v.z * R(0.62, 0.35) + fx * o, y); }
      if ((this.ringT -= dt) < 0) { this.ringT = 0.22; w.ring(p.x, y, p.z, 2.6, 0.45, this.tide); }
    } else if (this.on) this.row(p, v, this.rows[0]?.y ?? y, 0);
    this.on = on; this.draw(time);
  }
  draw(time) {
    const n = this.rows.length; this.m.visible = n > 1; if (n < 2) return; const g = this.m.geometry, a = g.attributes.position, c = g.attributes.color, C = this.w.foam, lift = this.tide ? topOf(this.tide, time) : null;
    this.rows.forEach((r, i) => { const u = r.t / LIFE, h = 0.3 + 2.1 * r.t, y = (lift ?? r.y) + 0.06; for (let j = 0; j < 5; j++) { const k = i * 5 + j, s = ACROSS[j] * h; a.setXYZ(k, r.x + r.sx * s, y, r.z + r.sz * s); c.setXYZW(k, C.r, C.g, C.b, EDGE[j] * r.a * (1 - u) * (1 - u) * (j === 2 ? 1 + 3 * Math.max(0, 1 - r.t * 4) : 1)); } });
    g.setDrawRange(0, (n - 1) * 24); a.needsUpdate = c.needsUpdate = true;
  }
  clear() { this.rows.length = 0; this.on = false; this.tide = null; this.m.visible = false; }
}

export class Skim {
  constructor(scene, fx) {
    this.scene = scene; this.fx = fx; this.foam = new THREE.Color('#dfeae8'); this.cols = [this.foam]; this.hear = 0; this.wakes = new Set();
    this.mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const g = new THREE.RingGeometry(0.88, 1, 28).rotateX(-Math.PI / 2); this.rings = Array.from({ length: RINGS }, () => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.visible = false; m.renderOrder = 1; scene.add(m); return { m, t: 9 }; }); this.next = 0;
  }
  // the colours of the water in this level: foam is not white in the dark
  look(u) { const deep = u.uWater2.value, h = u.uHaze.value, white = WHITE.clone().multiplyScalar(clamp((h.r * 0.3 + h.g * 0.5 + h.b * 0.2) * 4, 0.3, 1)); this.foam.copy(deep).lerp(white, 0.8); this.cols = [this.foam.clone().lerp(white, 0.7), this.foam.clone(), deep.clone().lerp(this.foam, 0.6)]; for (const r of this.rings) r.m.material.color.copy(this.foam); this.clear(); }
  wake() { const w = new Wake(this); this.wakes.add(w); return w; }
  drop(x, y, z, vx, vy, vz, floor) { this.fx.fire.add({ x, y, z, vx, vy, vz, s0: R(0.34, 0.14), s1: 0.06, life: R(0.6, 0.28), cols: this.cols, g: 24, drag: 1.1, floor: floor - 0.2 }); }
  ring(x, y, z, size, a, tide) { const r = this.rings[this.next = (this.next + 1) % RINGS]; Object.assign(r, { t: 0, size, a, tide, y }); r.m.position.set(x, y + 0.07, z); }
  // it came down on the water with vn m/s
  splash(p, v, y, vn, tide) { const k = clamp(vn / 14, 0.25, 1.3); for (let i = 0; i < 12 + 26 * k; i++) { const a = R(Math.PI), s = R(9, 3) * k; this.drop(p.x, y + 0.1, p.z, v.x * R(0.6, 0.2) + Math.cos(a) * s, R(13, 4) * k, v.z * R(0.6, 0.2) + Math.sin(a) * s, y); } this.ring(p.x, y, p.z, 4 + 3 * k, 0.8, tide); }
  // the surface under p, for missiles of which only the way is known
  under(level, p, time) {
    for (const m of level.meta.movers || []) if (m.mat === 5 && Math.abs(p.x - m.a[0]) < m.size[0] / 2 && Math.abs(p.z - m.a[2]) < m.size[2] / 2) { const y = topOf(m, time); if (Math.abs(p.y - y) < 4) return { y, m }; }
    const h = level.world.ray(P.copy(p).setY(p.y + 0.6), DOWN, 5); return h && h.mat === 5 ? { y: h.point.y, m: null } : null;
  }
  // how loud it is, from d metres away at sp m/s
  hiss(sp, d = 0) { const k = clamp(1 - d / 90, 0, 1); this.hear = Math.max(this.hear, clamp((sp - 18) / 60, 0.25, 1) * k * k); }
  update(dt, time) { for (const r of this.rings) { r.t += dt; const u = r.t / 0.9; r.m.visible = u < 1; if (u >= 1) continue; const s = 0.4 + r.size * Math.sqrt(u); r.m.scale.set(s, 1, s); r.m.material.opacity = r.a * (1 - u); if (r.tide) r.m.position.y = topOf(r.tide, time) + 0.07; } }
  drain(w) { this.wakes.delete(w); this.scene.remove(w.m); w.m.geometry.dispose(); }
  clear() { for (const w of this.wakes) w.clear(); for (const r of this.rings) { r.t = 9; r.m.visible = false; } this.hear = 0; }
}
