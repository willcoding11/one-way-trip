// The two pictures of Departures, staged with the game's own models: a preview of each, and the scene as GLB.
// tools/campaigns.blend.py lights and renders the GLB. Bundled and opened by tools/campaigns.mjs, never part of the game.
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { Missile, makeTank } from '../src/missile.js';
import { Gfx } from '../src/gfx.js';
import { fbm } from '../src/noise.js';

const V = (...a) => new THREE.Vector3(...a), W = 1000, H = 800;
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H, false); r.shadowMap.enabled = true; document.body.append(r.domElement);
let seed = 1; const rnd = (a = 0, b = 1) => { seed = seed * 16807 % 2147483647; return a + (b - a) * seed / 2147483647; };
// materials by name: the Blender script looks for glow and smoke
const M = {}; const mat = (c, glow = 0, name = '') => M[c + glow + name] ||= Object.assign(new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, flatShading: true, emissive: glow ? c : '#000000', emissiveIntensity: glow ? 1 : 0 }), { name: `${glow ? 'glow' + glow + '_' : ''}${name || c.slice(1)}` });
const ground = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true, name: 'ground' });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z), cyl = (a, b, h, n, m, x, y, z) => mesh(new THREE.CylinderGeometry(a, b, h, n), m, x, y, z);

// land: height(x, z), colour(height, steepness, x, z)
function land(x0, x1, z0, z1, step, height, colour) {
  const nx = Math.round((x1 - x0) / step), nz = Math.round((z1 - z0) / step), P = [];
  const q = (i, j) => { const e = i > 0 && j > 0 && i < nx && j < nz, a = Math.sin(i * 127.1 + j * 311.7) * 43758.5, b = Math.sin(i * 269.5 + j * 183.3) * 43758.5, x = x0 + (i + (e ? (a - Math.floor(a) - 0.5) * 0.6 : 0)) * step, z = z0 + (j + (e ? (b - Math.floor(b) - 0.5) * 0.6 : 0)) * step; return [x, height(x, z), z]; };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = q(i, j), b = q(i + 1, j), c = q(i, j + 1), d = q(i + 1, j + 1); P.push(...a, ...c, ...b, ...b, ...c, ...d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const N = g.attributes.normal, C = [], c = new THREE.Color();
  for (let i = 0; i < P.length; i += 9) { c.set(colour((P[i + 1] + P[i + 4] + P[i + 7]) / 3, N.getY(i / 3), P[i], P[i + 2])).multiplyScalar(rnd(0.88, 1.12)); for (let k = 0; k < 3; k++) C.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return mesh(g, ground);
}
const rock = (s, m, x, y, z) => { const g = new THREE.IcosahedronGeometry(s, 1), P = g.attributes.position, v = V(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); v.multiplyScalar(0.78 + fbm(v.x / s * 1.1 + x, v.y / s * 1.1 + 5, v.z / s * 1.1 + z, 2) * 0.5); P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return mesh(g, m, x, y, z); };

function missile(s, p, nose, k, roll) {
  const g = new THREE.Group(), m = new Missile(g); m.stop();
  m.hull.traverse(o => { if (!o.material) return; o.material = o.material.clone(); if (o.material.map) o.material.name = 'skin'; else if (o.material.color.getHexString() === '454950') o.material.color.set('#d8362c'); }); m.finMat.color.set('#d8362c');
  const d = V(...nose).normalize(); m.root.quaternion.setFromUnitVectors(V(0, 1, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), roll)); m.root.position.set(0, 0, 0);
  // the flame in the game's hard steps of colour, one ring after the other
  let y = -1.6; [['#fff6b0', 0.34, 0.42, 0.5], ['#ffd42a', 0.42, 0.5, 0.7], ['#ff8412', 0.5, 0.42, 0.9], ['#ff5a12', 0.42, 0.24, 1], ['#ee2e16', 0.24, 0.01, 1.3]].forEach(([c, a, b, h], i) => { m.root.add(cyl(a, b, h, 9, mat(c, 9 - i, 'flame' + i), 0, y - h / 2, 0)); y -= h; });
  g.scale.setScalar(k); g.position.set(...p); s.add(g); g.updateMatrixWorld(true);
  const l = new THREE.PointLight('#ff8a30', 300 * k, 60); l.position.copy(d).multiplyScalar(-3.4 * k).add(V(...p)); s.add(l); return { d, tail: V(...p).addScaledVector(d, -5.6 * k) };
}
// puffs along a curve, growing as they get older
function trail(s, pts, n, a, b, c) {
  const C = new THREE.CatmullRomCurve3(pts); for (let i = 0; i < n; i++) {
    const t = i / (n - 1), p = C.getPointAt(t), z = a + (b - a) * Math.pow(t, 0.8);
    for (let k = 0; k < 2; k++) { const q = rock(z * rnd(0.75, 1.1), mat(c, 0, 'smoke'), p.x + rnd(-0.5, 0.5) * z, p.y + rnd(-0.5, 0.5) * z, p.z + rnd(-0.5, 0.5) * z); q.rotation.set(rnd(0, 6), rnd(0, 6), 0); s.add(q); }
  }
}
function cloud(s, x, y, z, k, c) { for (let i = -3; i <= 3; i++) { const q = rock(k * (1.1 - Math.abs(i) * 0.2) * rnd(0.85, 1.1), mat(c, 0, 'cloud'), x + i * k * 0.95, y + rnd(-0.1, 0.2) * k, z + rnd(-0.3, 0.3) * k); q.scale.y = 0.62; s.add(q); } }
function tank(s, p, yaw, k) { const t = makeTank(); t.position.set(...p); t.rotation.y = yaw; t.scale.setScalar(k); s.add(t); return t; }
// a car of the game's trains; its shader numbers become plain colours
const CAR = { 3: '#23211f', 6: '#d9d2c2', 7: '#eb850f', 9: '#c8281e', 10: '#e8a01c', 11: '#ffd98a' };
function car(front, last) {
  const P0 = Gfx.prototype, o = P0.car.call({ boxGeo: P0.boxGeo, tag: P0.tag, tail() {} }, { len: 15, w: 5, h: 6 }, front, last), G = o.geometry.toNonIndexed(), A = G.attributes.aMat, P = G.attributes.position, by = {}, g = new THREE.Group();
  for (let i = 0; i < A.count; i += 3) (by[A.getX(i)] ||= []).push(...[0, 1, 2].flatMap(k => [P.getX(i + k), P.getY(i + k), P.getZ(i + k)]));
  for (const [id, p] of Object.entries(by)) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.computeVertexNormals(); g.add(mesh(q, mat(CAR[id] || '#888888', id === '11' ? 2 : 0))); } return g;
}
const cam = (s, p, l, fov) => { const c = new THREE.PerspectiveCamera(fov, W / H, 0.5, 900); c.position.set(...p); c.lookAt(...l); c.updateMatrixWorld(); s.add(c); return c; };
function sun(s, c, k, p, sky, low, a) { const l = new THREE.DirectionalLight(c, k); l.position.set(...p); l.castShadow = true; Object.assign(l.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, far: 400 }); l.shadow.mapSize.set(4096, 4096); s.add(l, new THREE.HemisphereLight(sky, low, a)); }

// ---- campaign 1: a green valley by day, the viaduct, the red train, windmills (Green Halt, Slow Freight, Windrow)
function local() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#86c3ea'); s.fog = new THREE.Fog('#c3dcea', 60, 330); sun(s, '#fff1d8', 3.2, [60, 90, 70], '#b9cfe0', '#5c6b45', 1.6);
  const hill = (x, z) => { const a = Math.max(0, Math.abs(x + Math.sin(z * 0.03) * 6) - 19); return Math.min(46, a * a * 0.034) * (0.75 + 0.5 * fbm(x * 0.03, 3, z * 0.03, 3)) + (fbm(x * 0.07, 1, z * 0.07, 3) - 0.5) * 4 + Math.max(0, -z - 70) * 0.05; };
  s.add(land(-150, 150, -230, 34, 4.4, hill, (h, n, x, z) => n < 0.72 ? (fbm(x * 0.1, h * 0.1, z * 0.1, 2) > 0.5 ? '#8d8272' : '#766c5f') : fbm(x * 0.05, 9, z * 0.05, 2) > 0.52 ? '#6fa52c' : '#4a8a22'));
  const st = mat('#b9b3a4'), dk = mat('#8f897c'), Z = -40, Y = 21, S = 17; // the viaduct
  for (let i = -5; i <= 5; i++) { // one arch and its pier
    const x = i * S, q = new THREE.Shape(); q.moveTo(-S / 2, Y); q.lineTo(-S / 2, -8); q.lineTo(-S / 2 + 2, -8); q.lineTo(-S / 2 + 2, Y - 10.5); q.absarc(0, Y - 10.5, S / 2 - 2, Math.PI, 0, true); q.lineTo(S / 2 - 2, -8); q.lineTo(S / 2, -8); q.lineTo(S / 2, Y); q.closePath();
    s.add(mesh(new THREE.ExtrudeGeometry(q, { depth: 7, bevelEnabled: false, curveSegments: 7 }), st, x, 0, Z - 3.5), box(4.8, 1, 8, dk, x + S / 2, Y - 10.4, Z), box(5, 4, 8.6, dk, x + S / 2, 0, Z));
    for (let k = 0; k < 9; k++) { const a = Math.PI * (k + 0.5) / 9, R = S / 2 - 1.4, b = box(1.2, 2.2, 7.5, dk, x + Math.cos(a) * R, Y - 10.5 + Math.sin(a) * R, Z); b.rotation.z = a; s.add(b); }
  }
  s.add(box(S * 11, 1, 8.6, dk, 0, Y + 0.3, Z)); for (const k of [-1, 1]) { s.add(box(S * 11, 1.5, 0.7, st, 0, Y + 1.4, Z + k * 3.9)); for (let i = -44; i <= 44; i++) s.add(box(0.9, 1.9, 1, dk, i * 2.1, Y + 1.5, Z + k * 3.9)); }
  for (let i = 0; i < 4; i++) { const c = car(i === 3, i === 0); c.rotation.y = Math.PI / 2; c.position.set(14.5 + i * 15, Y + 4.4, Z); s.add(c); }
  const G = ['#2f6f26', '#3f8a2a', '#58982e']; for (let i = 0; i < 230; i++) { // trees, none in the clear way
    const x = rnd(-120, 120), z = rnd(-200, 14), k = rnd(0.8, 1.5); if (Math.abs(x) < 23 + (z > -20 ? 3 : 0) || Math.abs(z - Z) < 9 || z > -10 && Math.abs(x) < 30) continue; const y = hill(x, z), g = new THREE.Group();
    g.add(cyl(0.35, 0.55, 3, 6, mat('#5b3a22'), 0, 1, 0)); if (i % 3) for (let j = 0; j < 3; j++) g.add(mesh(new THREE.ConeGeometry(2.7 - j * 0.65, 3.4, 7), mat(G[i % 2]), 0, 3.4 + j * 1.9, 0)); else g.add(rock(2.7, mat(G[2]), 0, 4.6, 0)); g.position.set(x, y - 0.4, z); g.scale.setScalar(k); g.rotation.y = rnd(0, 6); s.add(g);
  }
  for (let i = 0; i < 34; i++) { const x = rnd(-34, 34), z = rnd(-30, 16); if (Math.abs(x) < 12 || Math.hypot(x - 11.5, z + 14) < 9) continue; s.add(rock(rnd(0.4, 1.7), mat('#8d8b86'), x, hill(x, z), z)); }
  for (let i = 0; i < 700; i++) { const x = rnd(-26, 26), z = rnd(-24, 22), t = mesh(new THREE.ConeGeometry(0.16, rnd(0.5, 1.1), 3), mat(i % 11 ? G[1 + i % 2] : i % 2 ? '#ffe21a' : '#f6f3ea'), x, hill(x, z) + 0.25, z); t.rotation.set(rnd(-0.3, 0.3), rnd(0, 6), rnd(-0.3, 0.3)); s.add(t); }
  for (const [x, y, z, k] of [[-50, 70, -190, 9], [8, 98, -210, 8], [92, 74, -200, 10], [-120, 62, -210, 11], [44, 60, -215, 6]]) cloud(s, x, y, z, k, '#ffffff');
  const m = missile(s, [-3, 15, 9], [0.74, -0.36, 0.6], 2.25, 0.5); trail(s, [m.tail, V(-14.6, 20.5, 0), V(-18, 15.5, -16), V(-11, 10.6, -34)], 19, 0.55, 2.7, '#f4efe4');
  tank(s, [11.5, hill(11.5, -17) + 2.1, -17], -0.75, 1.65);
  return { s, c: cam(s, [2, 8.6, 32], [0.5, 8.7, -20], 47) };
}
// ---- campaign 2: a stormy night, the fortress, lightning, rolling stones, the tank on the wall (Stormhold, Live Wire, Portcullis, Stone Rain)
function express() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#2b1a38'); s.fog = new THREE.Fog('#5a2c44', 70, 340); sun(s, '#b9a6ff', 2.2, [-70, 80, 50], '#8a78c8', '#6c3034', 1.7);
  const st = mat('#6d5f78'), dk = mat('#4c4258'), lt = mat('#8a7a92'), red = mat('#b3191f'), gold = mat('#d8a13a'), iron = mat('#1c1a22'), fire = mat('#ffb12e', 6, 'fire'), hot = mat('#ff7a24', 5, 'hot');
  const road = z => Math.max(0, -z - 4) * 0.13, hill = (x, z) => { const c = Math.abs(x - 3), a = Math.max(0, c - 8); return road(z) - Math.min(30, a * 1.6) * (z > -42 ? 1 : 0.3) - (c > 7 ? 0.6 : 0.15) + (c > 8 ? (fbm(x * 0.09, 2, z * 0.09, 3) - 0.5) * 9 : 0); };
  s.add(land(-130, 130, -190, 34, 3.6, hill, (h, n, x, z) => Math.abs(x - 3) < 8 && z > -48 ? '#63566c' : n > 0.8 ? '#3d3a4a' : '#4a3a50'));
  for (let z = 26; z > -46; z -= 3) for (let i = -2; i <= 2; i++) if (rnd() > 0.12) { const b = box(rnd(2.5, 2.9), 0.5, rnd(2.4, 2.75), rnd() > 0.5 ? st : dk, 3 + i * 3 + (z % 2 ? 0.7 : -0.7), road(z) + rnd(-0.08, 0.1), z); b.rotation.x = z < -4 ? 0.13 : 0; s.add(b); } // the causeway
  for (const k of [-1, 1]) for (let z = k < 0 ? 0 : 20; z > -44; z -= 10) {
    const x = 3 + k * 8.6, y = road(z); s.add(box(1.4, 1.7, 9.6, dk, x, y + 0.5, z), box(2, 4.6, 2, st, x, y + 1.8, z + 5), box(2.5, 0.6, 2.5, lt, x, y + 4.3, z + 5), mesh(new THREE.ConeGeometry(0.75, 2.2, 6), fire, x, y + 5.8, z + 5), mesh(new THREE.ConeGeometry(1, 1.3, 6), hot, x, y + 5.2, z + 5));
    if (z > -30) { const l = new THREE.PointLight('#ff8a30', 120, 26); l.position.set(x, y + 6.6, z + 5); s.add(l); }
  }
  const F = new THREE.Group(); F.position.set(3, road(-48), -52); s.add(F); // the fortress
  const wall = (w, h, d, x, z, m = st) => { F.add(box(w, h, d, m, x, h / 2 - 6, z), box(w + 1.4, 1.2, d + 1.4, lt, x, h - 6.2, z)); const n = Math.round(w / 3.4); for (let i = 0; i <= n; i++) F.add(box(1.8, 2.3, 1.5, m, x - w / 2 + i * w / n, h - 4.6, z + d / 2)); };
  const tower = (R, h, x, z, roof) => {
    F.add(cyl(R, R * 1.12, h, 10, st, x, h / 2 - 6, z), cyl(R * 1.22, R, 2.4, 10, dk, x, h - 6, z)); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = box(2, 2.4, 1.3, st, x + Math.sin(a) * R * 1.13, h - 3.7, z + Math.cos(a) * R * 1.13); b.rotation.y = a; F.add(b); }
    if (roof) F.add(mesh(new THREE.ConeGeometry(R * 1.12, roof, 10), mat('#7d1022'), x, h - 4.4 + roof / 2, z), cyl(0.18, 0.18, 6, 5, iron, x, h - 3 + roof, z), box(3.4, 1.7, 0.15, red, x + 1.8, h - 1 + roof, z));
    for (const [q, y] of [[0, 0.62], [0.5, 0.78], [-0.55, 0.44]]) { const b = box(1.1, 2.6, 0.5, fire, x + Math.sin(q) * R * 1.05, h * y - 6, z + Math.cos(q) * R * 1.05); b.rotation.y = q; F.add(b); }
  };
  wall(20, 26, 9, 0, 0); wall(42, 19, 6, -29, -6); wall(42, 19, 6, 29, -6); wall(30, 40, 16, 2, -30, dk); tower(5.4, 33, -13.2, 1); tower(5.4, 33, 13.2, 1); tower(6.5, 38, -41, -8, 13); tower(6.5, 34, 42, -10, 12); tower(6, 58, -11, -34, 17); tower(5, 50, 17, -36, 14);
  const arch = (w, h, d, m, z) => { const q = new THREE.Shape(); q.moveTo(-w / 2, -6); q.lineTo(-w / 2, h - w / 2 - 6); q.absarc(0, h - w / 2 - 6, w / 2, Math.PI, 0, true); q.lineTo(w / 2, -6); q.closePath(); F.add(mesh(new THREE.ExtrudeGeometry(q, { depth: d, bevelEnabled: false, curveSegments: 8 }), m, 0, 0, z)); };
  arch(14.6, 20.4, 0.8, lt, 4.4); arch(11.6, 18.6, 0.5, hot, 4.9); for (let i = -2; i <= 2; i++) F.add(box(0.55, 15 - Math.abs(i) * 1.4, 0.6, iron, i * 2.1, 5 - Math.abs(i) * 0.6, 5.8), mesh(new THREE.ConeGeometry(0.5, 1.4, 4).rotateX(Math.PI), iron, i * 2.1, -3, 5.8)); for (let j = 0; j < 4; j++) F.add(box(10.8, 0.5, 0.5, iron, 0, j * 3 - 0.8, 5.8)); // the gate, half up
  for (const k of [-1, 1]) F.add(box(3, 9.4, 0.3, red, k * 13.2, 12, 6.9), box(3.6, 0.5, 0.6, gold, k * 13.2, 16.8, 7), box(1.3, 1.3, 0.4, gold, k * 13.2, 13, 7.1));
  tank(s, [3, road(-48) + 20.4 + 2.2, -50], -0.35, 1.7);
  const bolt = (a, b, n, w, sd) => {
    let p = V(...a); const e = V(...b); for (let i = 1; i <= n; i++) {
      const q = V(...a).lerp(e, i / n); if (i < n) q.add(V(Math.sin(i * 7.3 + sd) * 4.6, Math.cos(i * 4.7 + sd) * 1.5, 0)); const d = q.clone().sub(p), o = box(w * (1.2 - i / n * 0.6), d.length() + w * 0.4, w * 0.5, mat('#dfe6ff', 8, 'bolt')); o.position.copy(p).add(q).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); s.add(o);
      if (i % 3 === 1 && w > 1) bolt(q.toArray(), [q.x + Math.sin(sd + i * 3) * 24, q.y - 17, q.z], 4, w * 0.4, sd + i); p = q;
    }
  };
  bolt([-52, 104, -120], [-37, 18, -120], 9, 1.5, 1); bolt([64, 100, -140], [52, 26, -140], 8, 1.3, 4);
  for (const [R, x, z] of [[2.6, 9.4, -9], [1.9, -0.6, -24], [1.5, 6.4, -31]]) s.add(rock(R, lt, x, road(z) + R * 0.86, z)); // stones on their way down
  for (let i = 0; i < 60; i++) { const k = rnd() > 0.5 ? 1 : -1, x = 3 + k * rnd(14, 60), z = rnd(-40, 10); s.add(rock(rnd(1.5, 6), rnd() > 0.5 ? mat('#4a3a50') : mat('#5a4660'), x, hill(x, z), z)); }
  for (let i = 0; i < 15; i++) cloud(s, (i - 7) * 21 + rnd(-6, 6), 92 + rnd(-7, 12) - Math.abs(i - 7) * 1.5, -165 + rnd(-10, 10), rnd(9, 13), '#4a3560');
  missile(s, [-4.6, 12.4, 5], [0.52, 0.44, -0.6], 1.85, 0.9);
  return { s, c: cam(s, [-1, 7.6, 32], [1, 14.2, -20], 47) };
}

const send = (name, body) => fetch('/save?name=' + name, { method: 'POST', body });
for (const [n, f] of [['local', local], ['express', express]]) {
  seed = 7; const { s, c } = f(); s.updateMatrixWorld(true); r.render(s, c); await send(n + '.png', await new Promise(k => r.domElement.toBlob(k)));
  const L = []; s.traverse(o => { if (o.isLight) L.push(o); if (o.isMesh && !o.material.isMeshStandardMaterial) o.material = Object.assign(new THREE.MeshStandardMaterial({ color: o.material.color, map: o.material.map, roughness: 0.6, metalness: 0 }), { name: o.material.name || 'model' }); }); L.forEach(o => o.removeFromParent()); // Blender has its own light
  await send(n + '.glb', await new GLTFExporter().parseAsync(s, { binary: true, onlyVisible: true }));
}
await send('done', 'ok');
