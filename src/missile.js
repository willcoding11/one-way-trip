// The missile: body, skins, rubber-hose arms and its emotes. Local +Y is the nose, +Z faces the camera when standing.
import * as THREE from 'three';

const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
const R = 0.37;

// ---- skins. paint(ctx, w, h): canvas wraps once around the body, top of the canvas is the nose end
const fill = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const speck = (g, w, h, c, n, s = 2) => { let q = 7; g.fillStyle = c; for (let i = 0; i < n; i++) { q = (q * 16807) % 2147483647; const x = q % w; q = (q * 16807) % 2147483647; g.fillRect(x, q % h, s, s); } };
export const SKINS = [
  { id: 'standard', name: 'Service Grey', price: 0, note: 'As issued.', nose: '#454950', fin: '#a39f98', paint(g, w, h) { fill(g, '#918c85', 0, 0, w, h); speck(g, w, h, '#86817a', 130, 3); fill(g, '#8f3a2c', 0, h * 0.13, w, 5); fill(g, '#5e5a55', 0, h * 0.62, w, 2); fill(g, '#d9d4c6', w * 0.70, h * 0.3, 7, 34); fill(g, '#d9d4c6', w * 0.70 + 11, h * 0.3, 3, 34); } },
  { id: 'cone', name: 'Road Works', price: 120, note: 'Expect delays.', nose: '#ff6a1c', fin: '#ff6a1c', paint(g, w, h) { fill(g, '#f8641a', 0, 0, w, h); fill(g, '#f3efe4', 0, h * 0.16, w, h * 0.17); fill(g, '#f3efe4', 0, h * 0.52, w, h * 0.17); speck(g, w, h, '#d9510f', 70, 3); },
    extra(g) { g.add(mesh(box(1.25, 0.12, 1.25), mat('#e2560f'), 0, -1.38, 0)); } },
  { id: 'pencil', name: 'HB', price: 220, note: 'Makes its point.', nose: '#e2bd86', fin: '#d98a94', noseTip: '#2b2b2e', sides: 6, paint(g, w, h) { for (let i = 0; i < 6; i++) fill(g, i % 2 ? '#f0b71d' : '#d99b12', i * w / 6, 0, w / 6 + 1, h); fill(g, '#2f2a22', w * 0.70, h * 0.14, 6, h * 0.3); fill(g, '#9aa0a3', 0, h * 0.82, w, h * 0.09); for (let i = 0; i < 3; i++) fill(g, '#6f7578', 0, h * (0.835 + i * 0.025), w, 2); fill(g, '#e08d98', 0, h * 0.91, w, h * 0.1); } },
  { id: 'carrot', name: 'Root Vegetable', price: 300, note: 'Good for the eyes.', nose: '#f27a1a', fin: '#4f9a2c', flame: 'green', paint(g, w, h) { fill(g, '#ee7418', 0, 0, w, h); let q = 5; for (let i = 0; i < 26; i++) { q = (q * 16807) % 2147483647; const y = q % h; q = (q * 16807) % 2147483647; fill(g, '#c4560c', q % w, y, 12 + q % 20, 2); } },
    extra(g) { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, l = mesh(new THREE.ConeGeometry(0.1, 0.85, 4), mat(i % 2 ? '#3f8a24' : '#67b53a'), Math.cos(a) * 0.36, -1.35, Math.sin(a) * 0.36); l.rotation.set(Math.sin(a) * 2.3, 0, -Math.cos(a) * 2.3); g.add(l); } } },
  { id: 'soda', name: 'Fizzical Damage', price: 420, note: 'Shaken. Do not open.', nose: '#c9d2d8', fin: '#d4dce1', flame: 'fizz', shine: 1, flat: 1, paint(g, w, h) {
      fill(g, '#7a1fa8', 0, 0, w, h); for (const [x, y, d] of [[0, 0.40, 1], [0, 0.90, 1], [0.5, 0.40, 1], [0.5, 0.90, 1]]) { g.fillStyle = '#ff4fa0'; g.beginPath(); g.moveTo(x * w, y * h + 20); g.bezierCurveTo((x + 0.17) * w, y * h - 26, (x + 0.33) * w, y * h + 30, (x + 0.5) * w, y * h - 8); g.lineTo((x + 0.5) * w, y * h + 6); g.bezierCurveTo((x + 0.33) * w, y * h + 44, (x + 0.17) * w, y * h - 8, x * w, y * h + 38); g.fill(); }
      for (const x of [0.75, 0.25]) { g.save(); g.translate(x * w, h * 0.5); g.rotate(-Math.PI / 2); g.font = '900 38px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#2b0a40'; g.strokeText('BURP!', 0, 2, 122); g.fillStyle = '#ffe54a'; g.fillText('BURP!', 0, 2, 122); g.restore(); }
      let q = 9; for (let i = 0; i < 34; i++) { q = (q * 16807) % 2147483647; const x = q % w; q = (q * 16807) % 2147483647; fill(g, i % 3 ? '#c58be6' : '#f7e9ff', x, h * 0.72 + q % (h * 0.24), 2 + i % 2, 2 + i % 2); }
      for (const [x, k, a] of [[0.60, 0.035, 0.55], [0.645, 0.015, 0.4], [0.10, 0.04, 0.5], [0.88, 0.05, 0.13]]) fill(g, a < 0.2 ? `rgba(20,0,40,${a * 2})` : `rgba(255,255,255,${a})`, w * x, 0, w * k, h); fill(g, '#c9d2d8', 0, 0, w, h * 0.035); fill(g, '#c9d2d8', 0, h * 0.965, w, h * 0.035); },
    extra(g) { const m = new THREE.MeshPhongMaterial({ color: '#c3ccd2', specular: '#ffffff', shininess: 40, emissive: '#30363a' }), d = mat('#7d878e'), f = mat('#fff6e2', { emissive: '#5a5348' });
      g.add(mesh(cyl(0.285, R, 0.2, 12), m, 0, 1.18, 0), mesh(new THREE.TorusGeometry(0.285, 0.035, 5, 14).rotateX(Math.PI / 2), m, 0, 1.29, 0), mesh(cyl(0.27, 0.27, 0.02, 12), d, 0, 1.27, 0), mesh(cyl(R, 0.27, 0.12, 12), m, 0, -1.38, 0));
      const t = new THREE.Group(); t.position.set(0, 1.31, -0.05); t.rotation.x = -0.95; t.add(mesh(new THREE.TorusGeometry(0.105, 0.036, 5, 10).rotateX(Math.PI / 2), m, 0, 0, 0.2), mesh(box(0.17, 0.045, 0.16), m, 0, 0, 0.05), mesh(cyl(0.04, 0.04, 0.07, 6), d, 0, 0, 0.03)); g.add(t); // the pull tab, half open
      for (const [x, y, z, r] of [[0.02, 1.32, 0.17, 0.1], [0.12, 1.33, 0.13, 0.075], [-0.1, 1.33, 0.14, 0.08], [0.05, 1.3, 0.28, 0.085], [-0.05, 1.21, 0.33, 0.07], [0.09, 1.17, 0.345, 0.055], [-0.055, 1.07, 0.375, 0.05]]) g.add(mesh(new THREE.SphereGeometry(r, 6, 5), f, x, y, z)); } },
  { id: 'shark', name: 'Loan Shark', price: 600, note: 'Terms apply.', nose: '#5e7f95', fin: '#4d6b80', flame: 'blue', paint(g, w, h) { fill(g, '#5e7f95', 0, 0, w, h); fill(g, '#dfe5e4', w * 0.60, 0, w * 0.3, h); // belly faces the camera when standing
      fill(g, '#7a1f24', w * 0.64, h * 0.13, w * 0.22, h * 0.1); for (let i = 0; i < 7; i++) { g.fillStyle = '#fff'; for (const [y, d] of [[0.13, 1], [0.23, -1]]) { g.beginPath(); g.moveTo(w * 0.64 + i * w * 0.0315, h * y); g.lineTo(w * 0.64 + (i + 1) * w * 0.0315, h * y); g.lineTo(w * 0.64 + (i + 0.5) * w * 0.0315, h * (y + d * 0.04)); g.fill(); } } for (const x of [0.60, 0.88]) { fill(g, '#fff', w * x, h * 0.04, 8, 9); fill(g, '#101418', w * x + 2, h * 0.055, 5, 6); } for (let i = 0; i < 3; i++) for (const x of [0.52, 0.93]) fill(g, '#3a5264', w * x, h * (0.3 + i * 0.035), 8, 3); },
    extra(g) { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.lineTo(0, 0.45); s.lineTo(-0.62, -0.5); const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), mat('#4d6b80'), 0.04, 0.15, -R + 0.05); m.rotation.y = -Math.PI / 2; g.add(m); } },
  { id: 'cow', name: 'Holstein', price: 800, note: 'Free range.', nose: '#e8a9a0', fin: '#f1eee6', paint(g, w, h) { fill(g, '#f1eee6', 0, 0, w, h); g.fillStyle = '#26221f'; for (const [x, y, a, b] of [[0.1, 0.2, 13, 20], [0.35, 0.45, 16, 26], [0.62, 0.22, 11, 15], [0.80, 0.5, 14, 22], [0.68, 0.78, 15, 14], [0.12, 0.75, 13, 16], [0.95, 0.12, 10, 12]]) { g.beginPath(); g.ellipse(x * w, y * h, a, b, x * 7, 0, 7); g.ellipse(x * w + a * 0.7, y * h + b * 0.5, a * 0.6, b * 0.5, 0, 0, 7); g.fill(); } },
    extra(g) { for (const s of [-1, 1]) { const h = mesh(new THREE.ConeGeometry(0.07, 0.3, 5), mat('#d8c7a0'), s * 0.3, 1.45, 0); h.rotation.z = -s * 0.7; const e = mesh(box(0.34, 0.14, 0.07), mat('#26221f'), s * 0.5, 1.2, 0); e.rotation.z = -s * 0.3; g.add(h, e); } g.add(mesh(cyl(0.1, 0.14, 0.18, 6), mat('#d9a53a'), 0, 0.62, R + 0.1)); } },
  { id: 'gold', name: 'Employee of the Month', price: 1500, note: 'Heavier than it looks.', nose: '#fff0a8', fin: '#e0a92a', flame: 'gold', glow: '#6b4a08', paint(g, w, h) { fill(g, '#e9b431', 0, 0, w, h); for (let i = 0; i < 6; i++) fill(g, i % 2 ? '#ffe07a' : '#c98f1c', (i * 0.17 + 0.03) * w, 0, w * 0.05, h); fill(g, '#8f6410', 0, h * 0.14, w, 3); fill(g, '#8f6410', 0, h * 0.8, w, 3); },
    extra(g) { const m = mat('#e0a92a', { emissive: '#5a3c05' }); g.add(mesh(new THREE.TorusGeometry(0.34, 0.05, 5, 12), m, 0, 1.16, 0).rotateX(Math.PI / 2)); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; g.add(mesh(new THREE.ConeGeometry(0.08, 0.26, 4), m, Math.cos(a) * 0.35, 1.32, Math.sin(a) * 0.35)); } } }
];
// things that were replaced: whoever owned one has the new one now
export const NOW = { bee: 'soda', wave: 'selfie', nap: 'cowboy', party: 'rpg' };
export const skinById = id => SKINS.find(s => s.id === id) || SKINS[0];

// ---- arms
class Arm {
  constructor(side, root) {
    this.side = side; this.g = new THREE.Group(); root.add(this.g); this.seg = []; const m = new THREE.MeshLambertMaterial({ color: '#131214' });
    for (let i = 0; i < 10; i++) { const s = mesh(cyl(0.045, 0.045, 1, 5), m); this.seg.push(s); this.g.add(s); }
    const w = mat('#f4f1e8', { emissive: '#3b3a36' }), h = this.hand = new THREE.Group(); h.add(mesh(new THREE.SphereGeometry(0.135, 8, 6), w)); h.children[0].scale.set(1, 1.1, 0.75);
    this.fingers = [-1, 0, 1].map(i => { const f = mesh(new THREE.CapsuleGeometry(0.043, 0.12, 2, 5), w, i * 0.075, 0.17, 0); f.i = i; f.rotation.z = -i * 0.22; h.add(f); return f; });
    const t = mesh(new THREE.CapsuleGeometry(0.043, 0.09, 2, 5), w, -side * 0.15, 0.05, 0.03); t.rotation.z = side * 0.95; h.add(t); h.add(mesh(cyl(0.12, 0.1, 0.07, 8), w, 0, -0.13, 0));
    this.g.add(h); this.p = new THREE.Vector3(); this.a = new THREE.Vector3(side * R * 0.95, 0.05, 0.06); this.g.visible = false; this.k = 0;
  }
  fist(v) { this.fingers.forEach(f => { f.position.y = 0.17 - v * 0.09; f.position.z = v * 0.08; f.scale.y = 1 - v * 0.35; f.rotation.z = -f.i * 0.22; }); }
  // hand at p, bend = how far the elbow sags, rot = hand rotation [x,y,z]
  pose(p, rot = [0, 0, 0], bend = 0.35, show = 1) {
    this.g.visible = show > 0.02; if (!this.g.visible) return;
    const a = this.a, b = this.p.set(a.x + (p[0] - a.x) * show, a.y + (p[1] - a.y) * show, a.z + (p[2] - a.z) * show); this.hand.position.copy(b); this.hand.rotation.set(...rot); this.hand.scale.setScalar(Math.min(1, show * 1.6));
    const m = _m.set((a.x + b.x) / 2 + this.side * bend * 0.8, (a.y + b.y) / 2 - bend, (a.z + b.z) / 2 + bend * 0.35); _p.copy(a);
    const e = _e.set(0, -0.15, 0).applyEuler(this.hand.rotation).add(b);
    this.seg.forEach((s, i) => { const t = (i + 1) / 10, u = 1 - t; _q.set(u * u * a.x + 2 * u * t * m.x + t * t * e.x, u * u * a.y + 2 * u * t * m.y + t * t * e.y, u * u * a.z + 2 * u * t * m.z + t * t * e.z); const l = _p.distanceTo(_q); s.position.copy(_p).add(_q).multiplyScalar(0.5); s.scale.set(1, l * 1.12, 1); s.quaternion.setFromUnitVectors(UP, _d.copy(_q).sub(_p).normalize()); _p.copy(_q); });
  }
  // hand at p, fingers pointing along f, palm towards n; el pushes the upper arm. The forearm always runs straight into the wrist
  reach(p, f, n, show = 1, el = [0.35, -0.35, 0.15]) {
    this.g.visible = show > 0.02; if (!this.g.visible) return;
    const a = this.a, b = this.p.set(a.x + (p[0] - a.x) * show, a.y + (p[1] - a.y) * show, a.z + (p[2] - a.z) * show), y = _e.set(...f).normalize(), z = _d.set(...n).addScaledVector(y, -_d.dot(y)).normalize(), h = this.hand;
    h.quaternion.setFromRotationMatrix(_M.makeBasis(_q.crossVectors(y, z), y, z)); h.position.copy(b); h.scale.setScalar(Math.min(1, show * 1.6));
    const w = _w.copy(b).addScaledVector(y, -0.15), q = Math.min(0.55, a.distanceTo(w) * 0.5), c = _m.copy(w).addScaledVector(y, -q), u = _u.set(a.x + this.side * el[0], a.y + el[1], a.z + el[2]); _p.copy(a);
    this.seg.forEach((s, i) => { const t = (i + 1) / 10, v = 1 - t, k0 = v * v * v, k1 = 3 * v * v * t, k2 = 3 * v * t * t, k3 = t * t * t; _q.set(a.x * k0 + u.x * k1 + c.x * k2 + w.x * k3, a.y * k0 + u.y * k1 + c.y * k2 + w.y * k3, a.z * k0 + u.z * k1 + c.z * k2 + w.z * k3); const l = _p.distanceTo(_q); s.position.copy(_p).add(_q).multiplyScalar(0.5); s.scale.set(1, l * 1.12, 1); s.quaternion.setFromUnitVectors(UP, _d.copy(_q).sub(_p).normalize()); _p.copy(_q); });
  }
  peace() { this.fist(0); const o = this.fingers[1 + this.side]; o.position.y = 0.08; o.position.z = 0.09; o.scale.y = 0.6; this.fingers[1 - this.side].rotation.z = this.side * 0.4; }
}
const _m = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3(), _w = new THREE.Vector3(), _u = new THREE.Vector3(), _M = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);
const st = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const _v3 = v => [v.x, v.y, v.z], mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// hand path from keys [time, x, y, z]
const path = (keys, t) => { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; return a === b ? a.slice(1) : mix(a.slice(1), b.slice(1), st(a[0], b[0], t)); };
const inout = (t, len, d = 0.28) => Math.min(st(0, d, t), 1 - st(len - d, len, t));

const bump = (a, b, c, d, t) => st(a, b, t) * (1 - st(c, d, t));

// ---- emotes. play(t, rig): poses for time t. cue: [time, sound, volume]. The place in this list is what races send: replace, never reorder
export const EMOTES = [
  { id: 'smoke', name: 'Last Smoke', price: 0, len: 8.6, note: 'One for the road.',
    cue: [[0.75, 'lighter', 0.8], [2.05, 'exhale', 0.5], [5.5, 'exhale', 0.55], [7.7, 'toss', 0.35]],
    play(t, r) {
      const face = [-0.02, 0.62, R + 0.16], out = [-1.02, 0.16, 0.1];
      r.L.fist(0.8); r.R.fist(1);
      const l = path([[0, -0.5, 0, 0.3], [0.45, ...face], [1.75, ...face], [2.25, ...out], [4.2, ...out], [4.7, ...face], [5.25, ...face], [5.75, ...out], [7.35, ...out], [7.55, -0.85, 0.75, 0.5], [7.78, -1.35, 0.35, 0.1], [8.6, -0.7, -0.25, 0.1]], t);
      const near = t < 1.95 || (t > 4.45 && t < 5.5) ? 1 : 0;
      r.L.pose(l, [0, 0, near ? -1.1 : 0.5], 0.22, inout(t, 8.6));
      r.R.pose(path([[0, 0.5, 0, 0.3], [0.55, 0.2, 0.42, R + 0.26], [1.6, 0.2, 0.42, R + 0.26], [2.0, 0.55, -0.1, 0.2]], t), [0, 0, 0.9], 0.3, inout(t, 2.1, 0.25));
      const c = r.prop.cig; c.visible = t > 0.15 && t < 7.74; c.position.set(l[0] + (near ? 0.1 : -0.12), l[1] + 0.14, l[2] + 0.05); c.rotation.set(0, 0, near ? -0.75 : 0.95);
      r.prop.lighter.visible = t > 0.25 && t < 1.8; r.prop.lighter.position.copy(r.R.p).add(_d.set(-0.05, 0.12, 0.06));
      const drag = Math.max(st(0.7, 0.85, t) * (1 - st(1.5, 1.8, t)) * 1.0, st(4.7, 4.95, t) * (1 - st(5.2, 5.5, t)) * 0.5); r.glow(drag, [0.0, 0.62, R + 0.12]); r.prop.fire.visible = t > 0.75 && t < 1.55; r.prop.fire.position.copy(r.prop.lighter.position).add(_d.set(0, 0.17 + Math.sin(t * 60) * 0.015, 0));
      if ((t > 2.1 && t < 3.1) || (t > 5.55 && t < 6.6)) { if (r.every(0.09)) r.puff([0.08, 0.7, R + 0.1], 1.5); }
      if (c.visible && t > 1.2 && r.every(0.2, 1)) r.puff([c.position.x - (near ? -0.1 : 0.12), c.position.y + 0.1, c.position.z], 0.55);
      if (t > 7.74 && t < 8.5) { const q = t - 7.74; c.visible = true; c.position.set(-1.4 - q * 3.4, 0.6 + q * 2 - q * q * 9, 0.1 + q * 1.2); c.rotation.z = q * 22; }
      r.lean(st(4.7, 5.1, t) * (1 - st(5.3, 5.9, t)) * -0.05, 0);
    } },
  { id: 'selfie', name: 'Holiday Snap', price: 0, len: 6.4, note: 'My good side is the pointy one.', cue: [[0.15, 'cloth', 0.35], [1.5, 'shutter', 0.75], [2.15, 'shutter', 0.75], [4.0, 'exhale', 0.4]],
    play(t, r) {
      const s = inout(t, 6.4), look = bump(2.4, 2.8, 3.55, 3.85, t), show = bump(3.55, 3.85, 4.75, 5.05, t), shrug = st(4.75, 5.05, t), two = st(1.65, 1.85, t), up = 1 - st(2.4, 2.8, t), f = r.prop.phone;
      let p = path([[0, 0.55, -0.1, -0.25], [0.55, 0.92, 1.12, 0.95], [1.65, 0.92, 1.12, 0.95], [1.9, 0.8, 1.45, 0.85], [2.4, 0.8, 1.45, 0.85], [2.8, 0.2, 0.5, 0.95], [3.55, 0.2, 0.5, 0.95], [3.85, 0.62, 0.72, 0.85], [4.75, 0.62, 0.72, 0.85], [5.05, 0.92, 0.3, 0.55]], t);
      // the phone looks at the face, later down at the bad news, then the screen turns to whoever is watching
      const a = Math.atan2(-p[0], -(p[2] - 0.2)), yaw = a * up + (Math.PI + 0.1) * look + (-0.25) * (1 - st(3.55, 3.85, t) < 1 ? 1 : 0) * show + (-0.6) * shrug, pit = up * 0.35 - look * 0.75;
      f.visible = t > 0.2 && s > 0.3; f.position.set(p[0], p[1] + 0.2, p[2]); f.rotation.set(pit, yaw, show * -0.08 + shrug * -0.35, 'YXZ'); r.R.fist(0.75);
      r.R.reach([p[0] + 0.02, p[1] - 0.06, p[2] - 0.02], [0.05 + shrug * 0.5, 1, 0.25 * up], [-0.9 * up - 0.2, 0.1, shrug ? 0.6 : -0.5 * up + 0.5], s, [0.4, -0.45, 0.2]);
      const lh = path([[0, -0.6, -0.1, 0.2], [0.8, -0.72, 0.95, 0.5], [1.65, -0.72, 0.95, 0.5], [1.85, -0.3, 1.35, 0.55], [2.4, -0.3, 1.35, 0.55], [2.8, -0.52, -0.3, 0.3], [4.75, -0.52, -0.3, 0.3], [5.05, -0.95, 0.3, 0.55]], t);
      if (t < 2.55) { r.L.peace(); r.L.reach(lh, [-0.25 + two * 0.5, 1, 0.1], [0.1, 0, 1], s, [0.4, -0.3, 0.2]); } else if (shrug < 0.05) { r.L.fist(1); r.L.reach(lh, [0.85, -0.35, 0.1], [0.2, 0, -1], s, [0.6, 0, 0]); } else { r.L.fist(0); r.L.reach(lh, [-0.85, 0.45, 0.35], [0.1, 1, 0.35], s, [0.25, -0.5, 0.25]); }
      if (shrug > 0.5) { r.R.fist(0.4); }
      if (r.once(0.5, t)) r.snap(); const fl = Math.max(1 - Math.abs(t - 1.56) / 0.09, 1 - Math.abs(t - 2.21) / 0.09); r.prop.flash.visible = fl > 0; r.prop.flash.position.set(p[0] - 0.1, p[1] + 0.34, p[2] - 0.06); r.prop.flash.scale.setScalar(0.25 + 0.6 * Math.max(0, fl)); r.prop.flash.rotation.z = t * 9;
      const no = t > 2.95 && t < 3.6 ? Math.sin((t - 2.95) * 19) * 0.09 : 0, sag = bump(5.0, 5.15, 5.7, 5.95, t);
      r.lean(-0.05 * up * s + look * 0.1, (0.12 - two * 0.26) * st(0.5, 0.9, t) * up + no); r.hop(sag * 0.09); } },
  { id: 'coffee', name: 'Tea Break', price: 160, len: 6.2, note: 'Contractually obliged.', cue: [[1.25, 'sip', 0.7], [3.35, 'sip', 0.6], [4.35, 'exhale', 0.4]],
    play(t, r) {
      const low = [0.34, 0.05, R + 0.3], hi = [0.06, 0.56, R + 0.3], k = st(0.8, 1.2, t) * (1 - st(2.0, 2.4, t)) + st(2.9, 3.3, t) * (1 - st(3.95, 4.3, t)), p = mix(low, hi, k), s = inout(t, 6.2);
      r.R.fist(0.9); r.L.fist(0.6); r.R.pose([p[0] + 0.2, p[1], p[2]], [0, 0, 0.6 + k * 0.4], 0.32, s); r.L.pose([p[0] - 0.2, p[1] - 0.14, p[2]], [0, 0, -1.2], 0.28, s);
      const m = r.prop.mug; m.visible = s > 0.5; m.position.set(...p); m.rotation.set(0, 0, k * 0.55); r.lean(-k * 0.1, 0); if (r.every(0.17)) r.puff([p[0], p[1] + 0.22, p[2]], 0.8); } },
  { id: 'clap', name: 'Slow Clap', price: 240, len: 4.6, note: 'Well. Done.', cue: [[0.7, 'clap', 0.8], [1.4, 'clap', 0.8], [2.1, 'clap', 0.8], [2.8, 'clap', 0.85], [3.5, 'clap', 0.9]],
    play(t, r) { const s = inout(t, 4.6), c = (t % 0.7) / 0.7, o = t > 0.35 && t < 3.75 ? Math.pow(Math.abs(Math.sin(c * Math.PI)), 0.7) * 0.62 : 0.62 * Math.min(1, Math.abs(t - 0.7) * 2); for (const [a, d] of [[r.L, -1], [r.R, 1]]) { a.fist(0); a.pose([d * (0.075 + o), 0.42, R + 0.34], [0, d * 1.35, -d * 0.25], 0.3, s); } r.lean(-0.03, 0); r.hop(c < 0.12 && t > 0.6 && t < 3.6 ? 0.03 : 0); } },
  { id: 'guitar', name: 'Air Guitar Hero', price: 380, len: 5.0, note: 'Not actually air.', cue: [[0.45, 'guitar', 0.85]],
    play(t, r) {
      const s = inout(t, 5), on = st(0.4, 0.5, t), b = Math.max(0, Math.min(t, 3.6) - 0.45) * 11.74, end = bump(3.55, 3.75, 4.6, 4.9, t), a = 0.3 + Math.sin(t * 2.9) * 0.07 + end * 0.3, c = Math.cos(a), q = Math.sin(a), g = r.prop.guitar, gx = 0.0, gy = -0.12, gz = R + 0.17;
      g.visible = s > 0.4; g.position.set(gx, gy, gz); g.rotation.set(0, 0, a); g.scale.setScalar(Math.min(1, s * 1.4));
      const at = (x, y, z) => [gx + x * c - y * q, gy + x * q + y * c, gz + z];
      // strumming hand: forearm over the edge of the body, fingers across the strings, down hard and up light
      const k = Math.cos(b) * (1 - end) * on, w = 0.17 * k + (1 - on) * 0.2 - end * 0.02; r.L.fist(0.55 - 0.2 * k); const d = 0.35 - k * 0.45; r.L.reach(end > 0.5 ? [-0.62, 1.25, 0.45] : at(-0.23, 0.02 + w, 0.2), end > 0.5 ? [-0.3, 1, 0.1] : [Math.cos(a - 0.45 - d * 0.6), Math.sin(a - 0.45 - d * 0.6), -0.12], end > 0.5 ? [0, 0, 1] : [0, -0.15, -1], s, [0.55, 0.05, 0.3]); if (end > 0.5) { r.L.fist(1); r.L.fingers[0].position.set(-0.075, 0.17, 0); r.L.fingers[2].position.set(0.075, 0.17, 0); r.L.fingers[0].scale.y = r.L.fingers[2].scale.y = 1; } else for (const f of r.L.fingers) f.position.x = f.i * 0.075;
      // fretting hand: from below around the neck, a new chord every other beat, with a shake on the last one
      const F = [0.98, 0.74, 0.86, 0.62], n = Math.floor(b / Math.PI / 2), u = st(0, 0.35, b / Math.PI / 2 - n), x = F[(n + 3) % 4] + (F[n % 4] - F[(n + 3) % 4]) * u + end * Math.sin(t * 32) * 0.02; r.R.fist(0.3 + 0.35 * Math.abs(Math.sin(b * 0.5)) * (1 - end)); r.R.reach(at(x, -0.13, 0.06), [-q - 0.12, c, 0.12], [-0.1, 0.1, -1], s, [0.5, -0.55, 0.25]);
      const v = Math.sin(b * 0.5); r.lean(-0.06 - end * 0.14 + Math.abs(v) * 0.07, Math.sin(b * 0.25) * 0.11 * (1 - end)); r.hop(Math.abs(v) * 0.09 * (1 - end) * on); } },
  { id: 'cowboy', name: 'High Noon', price: 520, len: 6.4, note: 'This airspace ain\'t big enough.', cue: [[0.42, 'thud', 0.22], [0.95, 'lasso', 0.75], [2.75, 'whoosh', 0.3], [4.75, 'cloth', 0.3]],
    play(t, r) {
      const s = inout(t, 6.4), h = r.prop.stetson, drop = Math.min(1, t / 0.42), sq = bump(0.42, 0.47, 0.5, 0.62, t), tip = bump(4.55, 4.85, 5.35, 5.7, t), off = st(6.1, 6.4, t);
      h.visible = true; h.position.set(0, 1.4 + (1 - drop * drop) * 2.6 + off * 0.9, 0); h.rotation.set(tip * 0.42, 0, 0.07 + (1 - drop) * 0.6); h.scale.set(1 + sq * 0.12, 1 - sq * 0.3, 1 + sq * 0.12).multiplyScalar(1 - off * 0.98);
      // the loop turns over the hand, then flies off to one side and is pulled back in
      const w = t * 11.5, go = st(2.75, 3.2, t), back = st(3.35, 3.8, t), sp = st(0.7, 1.05, t), out = go * (1 - back), x = 0.72 + Math.cos(w) * 0.09 * (1 - go), hand = path([[0, 0.5, 0, 0.3], [0.8, 0.74, 1.42, 0.25], [2.55, 0.74, 1.42, 0.25], [2.75, 0.55, 1.5, 0], [3.0, 1.05, 0.95, 0.4], [3.35, 1.05, 0.95, 0.4], [3.8, 0.65, 0.35, 0.45], [4.2, 0.62, 0.25, 0.45], [4.75, 0.6, 1.5, 0.34], [5.35, 0.62, 1.36, 0.42], [5.75, 0.9, 1.15, 0.4], [6.4, 0.55, 0.1, 0.3]], t);
      if (t < 2.55 && t > 0.7) { hand[0] = x; hand[2] += Math.sin(w) * 0.09; } const L = r.loop, vis = sp > 0.02 && back < 0.97; r.prop.rope.visible = vis;
      r.R.fist(t < 4.2 ? 0.9 : 0.15); r.R.reach(hand, t < 2.9 ? [0.05, 1, 0] : t < 4.2 ? [0.75, 0.65, 0.2] : [-0.8, 0.55, 0.05], t < 4.2 ? [-0.3, 0, 1] : [-0.2, -0.75, -0.45], s, [0.45, -0.3, 0.2]);
      r.L.fist(1); r.L.reach([-0.47, -0.38, 0.28], [0.8, -0.45, 0.15], [0.2, 0, -1], s, [0.75, 0.05, 0.05]);
      if (vis) { const cx = hand[0] + Math.cos(w) * 0.12 * (1 - go) + out * 2.0, cy = hand[1] + 0.62 * (1 - go) + out * 0.35, cz = hand[2] + Math.sin(w) * 0.12 * (1 - go) - out * 0.3, z = (0.25 + sp * 0.75) * (1 - back * 0.85); L.position.set(cx, cy, cz); L.rotation.set(Math.sin(w) * 0.22 + 0.25 * (1 - go), w, Math.cos(w) * 0.22 - go * 0.5); L.scale.set(z, 1, z * (1 - out * 0.2)); _p.set(0.62, 0, 0).multiply(L.scale).applyEuler(L.rotation).add(L.position); r.line(r.R.p, _p); }
      r.lean(tip * 0.14 - bump(0.8, 1.1, 2.6, 2.8, t) * 0.04, Math.cos(w) * 0.03 * sp * (1 - go) - out * 0.1); r.squash(1 - sq * 0.05); } },
  { id: 'rpg', name: 'Mic Drop', price: 700, len: 6.6, note: 'Never look back at it.', cue: [[0.28, 'load', 0.8], [1.3, 'boostgo', 0.55], [2.3, 'ohh', 0.62]],
    play(t, r) {
      const s = inout(t, 6.6, 0.24), g = r.prop.tube, cool = st(2.55, 2.95, t), kick = bump(1.3, 1.34, 1.38, 1.65, t), hold = st(0.2, 0.62, t), tos = Math.max(0, t - 2.35), G = [0.62, 0.5, 0.42];
      if (t < 1.3 || !r.goal) r.goal = r.target();
      const d = r.arms.worldToLocal(_u.copy(r.goal)).sub(_w.set(...G)).normalize(); if (d.x < 0.12) { d.x = 0.12; d.normalize(); } const D = r.dir; if (t < 0.1) D.set(0.1, 1, -0.4); D.lerp(d, 1 - Math.exp(-r.dt * (t < 1.35 ? 9 : 3))).normalize();
      g.visible = t > 0.2 && tos < 0.75; const away = (1 - hold) * 0.7; g.position.set(G[0] + away * 0.3, G[1] - away * 0.5, G[2] - away * 1.4).addScaledVector(D, -kick * 0.28); g.quaternion.setFromRotationMatrix(_M.makeBasis(_q.crossVectors(_p.copy(D), _e.set(0, 0, 1).addScaledVector(D, -D.z).normalize()), _p, _e)); g.scale.setScalar(Math.min(1, 0.2 + hold));
      if (tos > 0) { g.position.x += tos * 2.6; g.position.y += tos * 2.4 - tos * tos * 9; g.position.z -= tos * 1.2; g.rotateX(tos * 9); g.scale.setScalar(Math.max(0.05, 1 - tos)); }
      r.head.visible = t < 1.3; if (r.once(0.22, t)) for (let i = 0; i < 6; i++) r.puff([0.6 + Math.sin(i * 2) * 0.3, 0.3 + Math.cos(i * 2) * 0.4, -0.2], 2.4); if (r.once(1.3, t)) r.launch(g); if (t > 1.3 && t < 1.42) r.puff(_v3(_p.copy(g.position).addScaledVector(D, -1)), 3); r.rocketAt((t - 1.32) / 0.62);
      // both hands on the launcher, then folded arms
      const N = _e.toArray(), Q = (y, z) => [g.position.x + D.x * y + N[0] * z, g.position.y + D.y * y + N[1] * z, g.position.z + D.z * y + N[2] * z];
      if (t < 2.45) { const m = st(2.2, 2.42, t); r.R.fist(0.9); r.R.reach(Q(-0.06, 0.2), [D.x * 0.5 - N[0] * 0.75, D.y * 0.5 - N[1] * 0.75, D.z * 0.5 - N[2] * 0.75], [-1, 0, 0.1], s * hold, [0.5, -0.3, 0.45]); r.L.fist(0.8); r.L.reach(mix(Q(0.42, 0.17), [-0.4, 0.1, 0.6], m), [0.85, 0.2 + D.y * 0.3, -0.25], [0.1, 0.2, -1], s * hold, [0.05, -0.25, 0.75]); }
      else { const k = s * (0.4 + cool * 0.6), br = Math.sin(t * 3) * 0.012; r.L.fist(0.6); r.R.fist(0.6); r.L.reach([0.26, 0.2 + br, R + 0.24], [1, 0.22, -0.3], [0, -0.1, -1], k, [0.42, -0.3, 0.55]); r.R.reach([-0.26, 0.06 + br, R + 0.13], [-1, 0.28, -0.25], [0, -0.1, -1], k, [0.42, -0.35, 0.45]); }
      // the glasses come down in steps, as they must
      const gl = r.prop.shades, u = Math.min(1, Math.max(0, (t - 2.2) / 1.15)), n = Math.floor(u * 14) / 14; gl.visible = t > 2.2 && t < 6.35; gl.position.set(0, 0.93 + (1 - n) * 1.9 + st(6.1, 6.35, t) * 1.2, R + 0.1); gl.rotation.set(0, 0, (1 - n) * 0.5);
      const nod = bump(3.35, 3.5, 3.55, 3.8, t); r.lean(-kick * 0.16 - bump(3.6, 4.1, 5.8, 6.2, t) * 0.13 + nod * 0.12, kick * -0.05 + bump(3.8, 4.2, 5.8, 6.2, t) * 0.07); } }
];
export const emoteById = id => EMOTES.find(e => e.id === id);

export class Missile {
  constructor(scene, hooks = {}) {
    this.hooks = hooks; this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body); scene.add(this.root); this.X = new THREE.Vector3(1, 0, 0);
    const p = this.pivot = this.body; this.hull = new THREE.Group(); p.add(this.hull);
    this.nozzle = mesh(cyl(0.2, 0.3, 0.3, 10), mat('#1a1918'), 0, -1.42, 0); p.add(this.nozzle);
    this.finMat = mat('#8b8781', { emissive: '#ffd21a', emissiveIntensity: 0 }); const F = box(0.07, 0.62, 0.42);
    for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.rotation.y = i * Math.PI / 2 + Math.PI / 4; g.add(mesh(box(0.09, 0.66, 0.44), this.finMat, 0, -1.12, 0.5)); g.children[0].rotation.x = 0; p.add(g); }
    this.arms = new THREE.Group(); p.add(this.arms); this.L = new Arm(-1, this.arms); this.R = new Arm(1, this.arms);
    // soft warm glow for the lighter
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); [['#ff8a1e', 15], ['#ffb52a', 12], ['#ffe04a', 8], ['#fffbe0', 4]].forEach(([q, r]) => { g.fillStyle = q; g.beginPath(); g.ellipse(16, 16, r * 0.62, r, 0, 0, 7); g.fill(); });
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.35), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false })); this.halo.visible = false; p.add(this.halo);
    this.props(); this.setSkin('standard'); this.emote = null; this.t = 0; this.tm = [0, 0];
  }
  props() {
    const P = this.prop = {}, a = (n, g) => { g.visible = false; this.arms.add(g); P[n] = g; return g; };
    const c = a('cig', new THREE.Group()); c.add(mesh(cyl(0.032, 0.032, 0.24, 6), mat('#f4efe2', { emissive: '#55524a' })), mesh(cyl(0.034, 0.034, 0.08, 6), mat('#c97a34'), 0, -0.15, 0), mesh(cyl(0.034, 0.034, 0.045, 6), new THREE.MeshBasicMaterial({ color: '#ff4a1c' }), 0, 0.135, 0));
    a('lighter', mesh(box(0.11, 0.19, 0.07), mat('#b3261e', { emissive: '#3a0906' }))); a('fire', mesh(box(0.06, 0.13, 0.06), new THREE.MeshBasicMaterial({ color: '#fff3a0' })));
    const m = a('mug', new THREE.Group()); m.add(mesh(cyl(0.16, 0.14, 0.29, 10), mat('#efe9dc', { emissive: '#33312c' })), mesh(cyl(0.135, 0.135, 0.02, 10), mat('#3b2212'), 0, 0.14, 0), mesh(cyl(0.163, 0.158, 0.06, 10), mat('#b3261e'), 0, 0.03, 0), mesh(new THREE.TorusGeometry(0.085, 0.024, 5, 8), mat('#efe9dc'), 0.19, 0, 0));
    // guitar: neck along +x, strings towards +z
    const g = a('guitar', new THREE.Group()), red = mat('#d3261c', { emissive: '#3a0805' }), cream = mat('#f3ecd8', { emissive: '#3b382f' }), dark = mat('#17130f'), chrome = mat('#cfd6da', { emissive: '#3a3e40' }), B = new THREE.Shape(); B.moveTo(0.2, 0.09);
    B.bezierCurveTo(0.12, 0.13, 0.12, 0.2, 0.24, 0.29); B.bezierCurveTo(0.28, 0.36, 0.14, 0.38, 0.02, 0.32); B.bezierCurveTo(-0.12, 0.24, -0.2, 0.24, -0.33, 0.33); B.bezierCurveTo(-0.56, 0.42, -0.72, 0.24, -0.7, 0); B.bezierCurveTo(-0.7, -0.27, -0.52, -0.42, -0.31, -0.34); B.bezierCurveTo(-0.2, -0.26, -0.12, -0.25, 0, -0.3); B.bezierCurveTo(0.1, -0.35, 0.22, -0.3, 0.17, -0.22); B.bezierCurveTo(0.1, -0.16, 0.12, -0.11, 0.2, -0.09);
    const pg = new THREE.Shape(); pg.moveTo(0.14, 0.09); pg.lineTo(0.06, 0.24); pg.lineTo(-0.12, 0.17); pg.lineTo(-0.36, 0.2); pg.lineTo(-0.42, -0.18); pg.lineTo(-0.2, -0.21); pg.lineTo(0.05, -0.23); pg.lineTo(0.12, -0.09);
    g.add(mesh(new THREE.ExtrudeGeometry(B, { depth: 0.1, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 1, curveSegments: 4 }), red, 0, 0, -0.06), mesh(new THREE.ExtrudeGeometry(pg, { depth: 0.014, bevelEnabled: false }), cream, 0, 0, 0.066));
    g.add(mesh(box(0.98, 0.095, 0.07), mat('#c99a5c', { emissive: '#2a1d0e' }), 0.62, 0, 0.055), mesh(box(0.98, 0.085, 0.02), mat('#4a2c18'), 0.6, 0, 0.095)); for (let i = 0; i < 8; i++) g.add(mesh(box(0.014, 0.088, 0.008), chrome, 0.24 + i * 0.115 - i * i * 0.002, 0, 0.108));
    const hd = new THREE.Shape(); hd.moveTo(0, -0.05); hd.lineTo(0.1, -0.09); hd.lineTo(0.3, -0.02); hd.lineTo(0.34, 0.1); hd.lineTo(0.22, 0.13); hd.lineTo(0.06, 0.09); hd.lineTo(0, 0.05); g.add(mesh(new THREE.ExtrudeGeometry(hd, { depth: 0.055, bevelEnabled: false }), red, 1.1, 0, 0.02)); for (let i = 0; i < 4; i++) g.add(mesh(box(0.035, 0.06, 0.035), chrome, 1.16 + i * 0.055, 0.135 + i * 0.005, 0.045));
    for (const x of [-0.04, -0.21]) g.add(mesh(box(0.065, 0.21, 0.03), dark, x, 0, 0.09)); g.add(mesh(box(0.05, 0.22, 0.045), chrome, -0.4, 0, 0.085)); for (const [x, y] of [[-0.42, -0.25], [-0.55, -0.18]]) g.add(mesh(cyl(0.035, 0.035, 0.05, 7).rotateX(Math.PI / 2), cream, x, y, 0.09)); for (let i = 0; i < 4; i++) g.add(mesh(box(1.56, 0.007, 0.007), chrome, 0.37, -0.03 + i * 0.02, 0.118));
    // phone: screen towards +z, lenses on the back
    const f = a('phone', new THREE.Group()), sc = document.createElement('canvas'); sc.width = 18; sc.height = 32; this.shot = sc; f.add(mesh(box(0.31, 0.56, 0.045), mat('#23262c', { emissive: '#101216' }))); this.pic = mesh(new THREE.PlaneGeometry(0.27, 0.5), new THREE.MeshBasicMaterial({ map: tex(sc) }), 0, 0, 0.025); f.add(this.pic, mesh(box(0.27, 0.52, 0.012), mat('#4f86e0', { emissive: '#12264a' }), 0, 0, -0.024), mesh(box(0.12, 0.15, 0.03), dark, 0.06, 0.16, -0.035)); for (const y of [0.125, 0.195]) f.add(mesh(cyl(0.028, 0.028, 0.02, 7).rotateX(Math.PI / 2), chrome, 0.06, y, -0.055));
    const fl = a('flash', new THREE.Group()), fm = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }); for (let i = 0; i < 4; i++) { const p = mesh(box(1.5, 0.07, 0.07), fm); p.rotation.set(0, 0, i * Math.PI / 4); p.scale.x = i % 2 ? 0.6 : 1; fl.add(p); } fl.add(mesh(new THREE.OctahedronGeometry(0.24), fm));
    // cowboy hat and rope
    const h = a('stetson', new THREE.Group()), tan = mat('#a8692f', { emissive: '#24140a' }), br = new THREE.CylinderGeometry(0.7, 0.6, 0.05, 16, 1); { const p = br.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, p.getY(i) + Math.pow(Math.abs(x) / 0.7, 2) * 0.26 - Math.pow(Math.abs(z) / 0.7, 2) * 0.06); p.setZ(i, z * 1.05); } br.computeVertexNormals(); }
    const cr = new THREE.CylinderGeometry(0.27, 0.37, 0.48, 12, 1); { const p = cr.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + Math.abs(p.getX(i)) * 0.42 - 0.03 - Math.max(0, p.getZ(i)) * 0.25); cr.computeVertexNormals(); } h.add(mesh(br, tan, 0, 0, 0), mesh(cr, tan, 0, 0.23, 0), mesh(cyl(0.365, 0.385, 0.09, 12), mat('#3a1d10'), 0, 0.07, 0), mesh(box(0.1, 0.09, 0.03), mat('#ffd23c', { emissive: '#5a4408' }), 0, 0.07, 0.385));
    const ro = a('rope', new THREE.Group()), hemp = mat('#e2c27c', { emissive: '#4a3a1c' }); this.loop = mesh(new THREE.TorusGeometry(0.62, 0.032, 5, 22).rotateX(Math.PI / 2), hemp); this.cord = [0, 1, 2, 3, 4].map(() => { const s = mesh(cyl(0.028, 0.028, 1, 5), hemp); ro.add(s); return s; }); ro.add(this.loop);
    // launcher: muzzle along +y, sights towards -z, grips towards +z
    const T = a('tube', new THREE.Group()), ol = mat('#66733c', { emissive: '#171b0c' }), wd = mat('#a8602a', { emissive: '#26140a' }); T.add(mesh(cyl(0.075, 0.075, 1.5, 9), mat('#4a4d48', { emissive: '#151614' })), mesh(cyl(0.12, 0.12, 0.5, 9), wd, 0, -0.12, 0), mesh(cyl(0.08, 0.17, 0.26, 9), mat('#33352f'), 0, -0.82, 0), mesh(box(0.05, 0.13, 0.05), dark, 0, 0.45, -0.12), mesh(box(0.07, 0.1, 0.22), dark, 0, -0.04, 0.17), mesh(box(0.07, 0.1, 0.2), wd, 0, 0.42, 0.16));
    const war = () => { const w = new THREE.Group(); w.add(mesh(cyl(0.055, 0.055, 0.24, 7), dark, 0, 0, 0), mesh(cyl(0.17, 0.07, 0.2, 9), ol, 0, 0.2, 0), mesh(new THREE.ConeGeometry(0.17, 0.42, 9), ol, 0, 0.51, 0), mesh(cyl(0.175, 0.175, 0.05, 9), mat('#ffcf2a', { emissive: '#5a4408' }), 0, 0.29, 0)); return w; }; this.head = war(); this.head.position.y = 0.82; T.add(this.head);
    this.shell = war(); for (let i = 0; i < 4; i++) { const q = mesh(box(0.02, 0.22, 0.3), dark, 0, -0.1, 0); q.rotation.y = i * Math.PI / 4; this.shell.add(q); } this.shell.scale.setScalar(1.5); this.dir = new THREE.Vector3(0, 1, 0); this.goal = null; this.from = new THREE.Vector3();
    // the pixel sunglasses, one box per run of pixels
    const S = a('shades', new THREE.Group()), px = 0.062, blk = new THREE.MeshBasicMaterial({ color: '#0b0b0d' }), wh = new THREE.MeshBasicMaterial({ color: '#ffffff' }); ['kkkkkkkkkkkkkkkkkk', 'kkkwkwkkkkkwkwkkkk', '..kkwkwkk.kkwkwkk.', '..kkkwkkk.kkkwkkk.', '...kkkkk...kkkkk..'].forEach((q, y) => { for (const m of q.matchAll(/k+|w/g)) S.add(mesh(box(px * m[0].length, px, 0.05), m[0] === 'w' ? wh : blk, (m.index + m[0].length / 2 - 9) * px, (2 - y) * px, 0)); }); for (const q of [-1, 1]) S.add(mesh(box(0.03, px, 0.42), blk, q * 0.54, 2 * px, -0.2));
  }
  setSkin(id) {
    const s = skinById(id); this.skin = s; this.hull.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); }); this.hull.clear();
    const c = document.createElement('canvas'); c.width = 128; c.height = 192; s.paint(c.getContext('2d'), 128, 192); const n = s.sides || 12, em = s.glow || '#000000';
    const b = mesh(new THREE.CylinderGeometry(R, R, 2.42, n, 1, true), s.shine ? new THREE.MeshPhongMaterial({ map: tex(c), specular: '#a8a8b8', shininess: 26, emissive: em }) : new THREE.MeshLambertMaterial({ map: tex(c), emissive: em }), 0, -0.13, 0); b.rotation.y = Math.PI / 2; this.hull.add(b); // canvas x of about 0.75 faces the camera
    this.hull.add(mesh(new THREE.CircleGeometry(R, n).rotateX(Math.PI / 2), mat('#2a2826'), 0, -1.34, 0));
    if (s.noseTip) { this.hull.add(mesh(new THREE.ConeGeometry(R, 0.78, n), mat(s.nose), 0, 1.47, 0), mesh(new THREE.ConeGeometry(0.115, 0.24, n), mat(s.noseTip), 0, 1.76, 0)); }
    else if (!s.flat) { const pts = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * R), Math.sin(a) * 0.62)); } this.hull.add(mesh(new THREE.LatheGeometry(pts, n), mat(s.nose, { emissive: em }), 0, 1.08, 0)); }
    s.extra?.(this.hull); this.finMat.color.set(s.fin);
  }
  play(id) { const e = emoteById(id); if (!e) return; this.stop(); this.emote = e; this.t = 0; this.ci = 0; this.lt = 0; this.fired = false; }
  stop() { if (this.emote) this.hooks.stop?.(this.emote); this.emote = null; for (const k in this.prop) this.prop[k].visible = false; this.L.g.visible = this.R.g.visible = false; this.halo.visible = false; this.goal = null; this.shell.removeFromParent(); this.hull.scale.set(1, 1, 1); this.body.position.set(0, 0, 0); this.body.rotation.set(0, 0, 0); }
  // helpers used by emotes
  every(dt, i = 0) { this.tm[i] += this.dt; if (this.tm[i] > dt) { this.tm[i] = 0; return true; } return false; }
  once(at, t) { return this.lt < at && t >= at; }
  world(p) { return this.body.localToWorld(new THREE.Vector3(...p)); }
  puff(p, s) { this.hooks.puff?.(this.world(p), s); }
  lean(x, z) { this.body.rotation.x = x; this.body.rotation.z = z; const h = -1.45; this.body.position.x = Math.sin(z) * h; this.body.position.z = -Math.sin(x) * h; this.body.position.y = h * (1 - 1) + (1 - Math.cos(z)) * -0; }
  hop(y) { this.body.position.y = y; }
  squash(s) { this.hull.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); }
  glow(k, p) { this.halo.visible = k > 0.05; this.halo.position.set(...p); this.halo.position.z = R + 0.02; this.halo.scale.setScalar((0.55 + k * 0.5) * (1 + Math.sin(this.t * 47) * 0.05)); this.glowK = k; }
  // rope from a to b, sagging a little
  line(a, b) { b = _w.copy(b); _p.copy(a); this.cord.forEach((s, i) => { const t = (i + 1) / 5; _q.lerpVectors(a, b, t); _q.y -= Math.sin(t * Math.PI) * 0.12; const l = _p.distanceTo(_q); s.position.copy(_p).add(_q).multiplyScalar(0.5); s.scale.set(1, l * 1.05, 1); s.quaternion.setFromUnitVectors(UP, _d.copy(_q).sub(_p).normalize()); _p.copy(_q); }); }
  // the photo: mostly sky, and the tip of a nose
  snap() { const g = this.shot.getContext('2d'); fill(g, '#8fd0f2', 0, 0, 18, 32); fill(g, '#ffffff', 2, 6, 8, 2); fill(g, '#ffffff', 4, 5, 4, 1); fill(g, '#6fa04a', 0, 27, 18, 5); fill(g, this.skin.nose, 11, 17, 7, 15); fill(g, this.skin.nose, 13, 15, 5, 2); fill(g, '#f4c9a8', 0, 22, 6, 10); fill(g, '#f4c9a8', 1, 20, 4, 2); fill(g, '#ff3b2e', 14, 1, 2, 2); this.pic.material.map.needsUpdate = true; }
  // the rocket of the show: a spot on the ground nearby, and a shell that flies there. It touches nobody
  target() { return this.hooks.aim?.() || this.world([3, -1.4, -5]); }
  launch(g) { this.body.updateWorldMatrix(true, true); this.head.getWorldPosition(this.from); this.fired = true; (this.root.parent || this.root).add(this.shell); }
  rocketAt(k) { const s = this.shell; if (!this.fired || k < 0) return; if (k >= 1) { this.fired = false; s.removeFromParent(); this.hooks.bang?.(this.goal); return; } s.position.lerpVectors(this.from, this.goal, k * (0.6 + 0.4 * k)); s.quaternion.setFromUnitVectors(UP, _d.copy(this.goal).sub(this.from).normalize()); if (k > 0.1 && this.every(0.028, 1)) this.hooks.puff?.(s.position, 4.5); }
  update(dt, pos, nose, right, time) {
    this.dt = dt; this.root.position.copy(pos);
    const X = this.X; X.addScaledVector(nose, -X.dot(nose)); if (X.lengthSq() < 1e-4) X.copy(right); X.normalize();
    _d.copy(right).addScaledVector(nose, -right.dot(nose)); const l = _d.length(); if (l > 0.25) X.lerp(_d.divideScalar(l), 1 - Math.exp(-dt * 7)).addScaledVector(nose, -X.dot(nose)).normalize();
    _q.crossVectors(X, nose); _M.makeBasis(X, nose, _q); this.root.quaternion.setFromRotationMatrix(_M);
    this.glowK = 0;
    if (this.emote) { const e = this.emote; this.lt = this.t; this.t += dt; while (this.ci < e.cue.length && this.t >= e.cue[this.ci][0]) { this.hooks.cue?.(e.cue[this.ci][1], e.cue[this.ci][2], e.id); this.ci++; } if (this.t >= e.len) { this.stop(); this.hooks.end?.(e); } else e.play(this.t, this); }
  }
  tail(out) { return out.set(0, -1.6, 0).applyMatrix4(this.root.matrixWorld); }
  tips() { this.root.updateMatrixWorld(); return [[0.52, -1.4, 0.52], [-0.52, -1.4, -0.52]].map(p => new THREE.Vector3(...p).applyMatrix4(this.root.matrixWorld)); }
}
function tex(c) { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t; }

// the tube a racer is shot out of, standing on the ground. h: how high it is
export function makeCannon(h, color) {
  const g = new THREE.Group(), dark = mat('#2b2d2f', { side: THREE.DoubleSide }), steel = mat('#565957'), paint = mat(color, { emissive: color, emissiveIntensity: 0.25 }), ring = (r, t, y, m) => mesh(new THREE.TorusGeometry(r, t, 6, 14).rotateX(Math.PI / 2), m, 0, y, 0), b = g.barrel = new THREE.Group();
  b.add(mesh(new THREE.CylinderGeometry(0.86, 0.94, h, 14, 1, true), dark, 0, h / 2, 0), ring(0.88, 0.12, h, steel), mesh(new THREE.CylinderGeometry(0.93, 0.95, 0.34, 14, 1, true), paint, 0, h - 0.5, 0), ring(0.96, 0.1, h * 0.38, steel));
  g.add(b, mesh(cyl(1.08, 1.16, 0.22, 12), steel, 0, 0.05, 0)); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, f = mesh(box(0.14, 0.75, 0.3), steel, Math.sin(a) * 1.0, 0.42, Math.cos(a) * 1.0); f.rotation.y = a; g.add(f); } return g;
}

// where the show rocket goes: ground or wall ahead and to one side, where the camera sees it. v: velocity, f: which way is ahead
export function groundSpot(world, p, v, f) {
  const l = Math.hypot(f.x, f.z) || 1, x = f.x / l, z = f.z / l, o = new THREE.Vector3().copy(p).addScaledVector(v, 0.55), d = new THREE.Vector3(); let any = null;
  for (const [a, s, y] of [[1, 0.6, -0.5], [1, 0.4, -0.9], [1, 0.8, -0.2], [1, -0.6, -0.5], [0.6, 0.5, -1.4], [1, 0.3, 0.1]]) { const h = world.ray(o, d.set(x * a - z * s, y, z * a + x * s).normalize(), 60); if (h && h.distance > 7) { if (h.normal.y > 0.6) return new THREE.Vector3().copy(h.point); any ||= new THREE.Vector3().copy(h.point); } }
  return any || o.add(d.set(x - z * 0.6, -0.5, z + x * 0.6).normalize().multiplyScalar(24));
}

export function makeTank() {
  const g = new THREE.Group(), o = mat('#59613c'), d = mat('#3f452c'), k = mat('#1d1c1a');
  g.add(mesh(box(3.4, 0.9, 5.6), o, 0, -0.35, 0), mesh(box(3.0, 0.5, 4.2), o, 0, 0.25, -0.3), mesh(box(2.1, 0.85, 2.4), d, 0, 0.85, 0.3)); for (const s of [-1, 1]) { g.add(mesh(box(0.8, 1.05, 6), k, s * 1.75, -0.75, 0), mesh(box(0.95, 0.12, 6.1), o, s * 1.75, -0.15, 0)); for (let i = 0; i < 5; i++) g.add(mesh(cyl(0.38, 0.38, 0.86, 8).rotateZ(Math.PI / 2), d, s * 1.77, -0.85, (i - 2) * 1.15)); }
  const b = mesh(cyl(0.13, 0.16, 3.6, 8).rotateX(Math.PI / 2 - 0.12), d, 0, 1.15, 3.0); g.add(b, mesh(cyl(0.22, 0.22, 0.4, 8).rotateX(Math.PI / 2 - 0.12), k, 0, 1.36, 4.7), mesh(cyl(0.4, 0.45, 0.25, 8), o, 0.4, 1.38, 0)); const a = mesh(cyl(0.02, 0.02, 2.2, 4), k, -0.8, 2.3, -0.6); g.add(a);
  g.add(mesh(box(0.05, 0.5, 0.8), new THREE.MeshBasicMaterial({ color: '#e0382a' }), -0.8, 3.1, -0.2), mesh(box(0.34, 0.26, 0.34), new THREE.MeshBasicMaterial({ color: '#ff5a3c' }), 0.55, 1.62, -0.55));
  return g;
}
