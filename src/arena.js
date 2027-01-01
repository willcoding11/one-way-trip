// What a freestyle map shows beyond its scenery: the tanks, their marks in the colour of the difficulty, and the map with the start places.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeTank } from './missile.js';
import { LOOKS } from './looks/index.js';

export const TINT = ['', '#7dff5a', '#ffd21a', '#ff4a2e']; // easy, hard, insane
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), QY = new THREE.Quaternion(), S = V(), P = V(), R = V(), B = new THREE.Matrix4(), NONE = new THREE.Matrix4().makeScale(0, 0, 0), SEEN = 620;
const $ = id => document.getElementById(id);

const RI = V(), UPW = V();
export class Arena {
  constructor(gfx) { this.gfx = gfx; this.g = new THREE.Group(); this.g.visible = false; gfx.scene.add(this.g); this.on = false; }
  // one mesh for the whole tank, the colours in its corners
  tankGeo() {
    if (this.tg) return this.tg; const t = makeTank(), G = []; t.updateMatrixWorld(true);
    t.traverse(o => { if (!o.isMesh) return; const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld), n = g.attributes.position.count, c = o.material.color, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); G.push(g); });
    return this.tg = mergeGeometries(G);
  }
  clear() { this.look?.dispose?.(); this.look = null; this.g.traverse(o => { if (o.isInstancedMesh) { if (o.geometry !== this.tg) o.geometry.dispose(); o.material.dispose(); o.dispose(); } }); this.g.clear(); this.on = this.g.visible = false; }
  // a new flight on this map. found: names of the hidden tanks this player has seen from close
  set(level, sim, found) {
    this.clear(); if (!sim?.free) return; this.on = this.g.visible = true; this.sim = sim; this.found = found; const T = this.T = sim.free.targets, n = T.length, add = (g, m, k) => { const o = new THREE.InstancedMesh(g, m, k); o.frustumCulled = false; this.g.add(o); return o; };
    this.tanks = add(this.tankGeo(), new THREE.MeshLambertMaterial({ vertexColors: true }), n);
    this.marks = add(new THREE.PlaneGeometry(1, 1).rotateZ(Math.PI / 4), new THREE.MeshBasicMaterial({ fog: false, depthTest: false, transparent: true, opacity: 0.9 }), T.reduce((s, q) => s + q.level, 0) * 2); this.marks.renderOrder = 19;
    this.beams = add(new THREE.CylinderGeometry(0.7, 0.7, 1, 6, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, fog: false }), n);
    const C = T.map(q => new THREE.Color(TINT[q.level])), black = new THREE.Color('#000'); let k = 0; T.forEach((q, i) => { this.beams.setColorAt(i, C[i]); q.k = k; for (let j = 0; j < q.level; j++) { this.marks.setColorAt(k++, black); this.marks.setColorAt(k++, C[i]); } const h = level.world.ray(P.copy(sim.free.place(q, 0)).setY(q.at.y + 3), UP, 60); q.high = h ? h.distance + 1 : 60; });
    this.look = LOOKS[level.id]?.({ group: this.g, meta: level.meta, gfx: this.gfx, chunks: this.gfx.level.children }) || null;
  }
  warm(level) { return LOOKS[level.id]?.warm?.(this.gfx, level.meta); }
  known(q) { return !q.secret || this.found.includes(q.name); }
  // the tank i as a place for the explosion
  put(tank, i, time) { const q = this.T[i]; this.sim.free.place(q, time); tank.position.copy(q.at); this.turn(q); tank.quaternion.copy(Q); }
  turn(q) { QY.setFromAxisAngle(UP, q.yaw || 0); if (q.axes) { const [x, y, z] = q.axes; Q.setFromRotationMatrix(B.makeBasis(S.set(...x), P.set(...y), R.set(...z))); const r = this.sim.meta.movers[q.mover].yaw || 0; Q.multiply(QY.setFromAxisAngle(UP, (q.yaw || 0) - r)); } else Q.copy(QY); }
  // hide: a tank that is blowing up right now, for whoever sees it
  update(clock) {
    if (!this.on) return; const { free, time } = this.sim, cam = this.gfx.cam, eye = cam.position, right = RI.setFromMatrixColumn(cam.matrixWorld, 0), up = UPW.setFromMatrixColumn(cam.matrixWorld, 1), blink = 1 + Math.sin(clock * 5) * 0.06;
    this.T.forEach((q, i) => {
      const live = free.alive(q), at = free.place(q, time), d = at.distanceTo(eye), show = live && this.known(q); this.turn(q); this.tanks.setMatrixAt(i, live ? M.compose(at, Q, S.setScalar(1)) : NONE);
      this.beams.setMatrixAt(i, show && d > 25 ? M.compose(P.copy(at).setY(at.y + 2), QY.identity(), S.set(1 + d / 300, q.high, 1 + d / 300)) : NONE);
      const s = d * 0.017 * blink, on = show && d < SEEN && d > 14; for (let j = 0; j < q.level; j++) { P.copy(at).addScaledVector(UP, 4.5).addScaledVector(up, s * 1.2).addScaledVector(right, (j - (q.level - 1) / 2) * s * 1.7); for (const e of [0, 1]) this.marks.setMatrixAt(q.k + j * 2 + e, on ? M.compose(P, cam.quaternion, S.setScalar(s * (e ? 0.72 : 1.12) * (1 - 0.35 * d / SEEN))) : NONE); }
    });
    for (const m of [this.tanks, this.marks, this.beams]) m.instanceMatrix.needsUpdate = true; this.look?.update?.(clock, cam);
  }
}

// ---- the map: from above, tap a place to start there
export function drawMap({ id, meta, sim, best, found, pick }) {
  const A = meta.arena, [a, b] = A.box, box = $('mPic'), at = p => [(p[0] - a[0]) / (b[0] - a[0]) * 100, (p[2] - a[2]) / (b[2] - a[2]) * 100], add = (tag, cls, p) => { const e = document.createElement(tag), [x, y] = at(p); e.className = cls; e.style.left = x + '%'; e.style.top = y + '%'; box.append(e); return e; };
  box.textContent = ''; box.style.aspectRatio = `${b[0] - a[0]}/${b[2] - a[2]}`; box.style.backgroundImage = `url(assets/maps/${id}-top.jpg)`;
  for (const t of A.targets) if (!t.secret || found.includes(t.name)) add('i', 'mt l' + t.level, t.p);
  if (sim) { const e = add('i', 'mhere', sim.pos.toArray()); e.style.transform = `rotate(${-sim.view}rad)`; }
  A.starts.forEach((s, i) => { const e = add('button', 'ms' + (best.start === s.name ? ' cur' : ''), s.p); e.textContent = s.name; e.dataset.x = at(s.p)[0] > 78 ? 'r' : at(s.p)[0] < 22 ? 'l' : ''; e.onclick = () => pick(s, i); });
}
