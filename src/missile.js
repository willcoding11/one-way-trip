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
  { id: 'bee', name: 'Worker Bee', price: 420, note: 'Union member.', nose: '#23201c', fin: '#23201c', paint(g, w, h) { fill(g, '#f5b920', 0, 0, w, h); for (let i = 0; i < 4; i++) fill(g, '#23201c', 0, h * (0.2 + i * 0.2), w, h * 0.1); },
    extra(g) { const m = mat('#dcebf0', { transparent: true, opacity: 0.72, side: THREE.DoubleSide }); g.wings = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.3, 0.45, -0.18); const w = mesh(new THREE.CircleGeometry(0.62, 9), m, s * 0.6, 0.12, 0); w.scale.set(1, 0.55, 1); p.add(w); g.add(p); return p; }); for (const s of [-1, 1]) { const a = mesh(cyl(0.02, 0.02, 0.5, 4), mat('#23201c'), s * 0.17, 1.78, 0); a.rotation.z = -s * 0.5; g.add(a, mesh(new THREE.SphereGeometry(0.06, 6, 5), mat('#23201c'), s * 0.29, 2.0, 0)); } } },
  { id: 'shark', name: 'Loan Shark', price: 600, note: 'Terms apply.', nose: '#5e7f95', fin: '#4d6b80', flame: 'blue', paint(g, w, h) { fill(g, '#5e7f95', 0, 0, w, h); fill(g, '#dfe5e4', w * 0.60, 0, w * 0.3, h); // belly faces the camera when standing
      fill(g, '#7a1f24', w * 0.64, h * 0.13, w * 0.22, h * 0.1); for (let i = 0; i < 7; i++) { g.fillStyle = '#fff'; for (const [y, d] of [[0.13, 1], [0.23, -1]]) { g.beginPath(); g.moveTo(w * 0.64 + i * w * 0.0315, h * y); g.lineTo(w * 0.64 + (i + 1) * w * 0.0315, h * y); g.lineTo(w * 0.64 + (i + 0.5) * w * 0.0315, h * (y + d * 0.04)); g.fill(); } } for (const x of [0.60, 0.88]) { fill(g, '#fff', w * x, h * 0.04, 8, 9); fill(g, '#101418', w * x + 2, h * 0.055, 5, 6); } for (let i = 0; i < 3; i++) for (const x of [0.52, 0.93]) fill(g, '#3a5264', w * x, h * (0.3 + i * 0.035), 8, 3); },
    extra(g) { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.lineTo(0, 0.45); s.lineTo(-0.62, -0.5); const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), mat('#4d6b80'), 0.04, 0.15, -R + 0.05); m.rotation.y = -Math.PI / 2; g.add(m); } },
  { id: 'cow', name: 'Holstein', price: 800, note: 'Free range.', nose: '#e8a9a0', fin: '#f1eee6', paint(g, w, h) { fill(g, '#f1eee6', 0, 0, w, h); g.fillStyle = '#26221f'; for (const [x, y, a, b] of [[0.1, 0.2, 13, 20], [0.35, 0.45, 16, 26], [0.62, 0.22, 11, 15], [0.80, 0.5, 14, 22], [0.68, 0.78, 15, 14], [0.12, 0.75, 13, 16], [0.95, 0.12, 10, 12]]) { g.beginPath(); g.ellipse(x * w, y * h, a, b, x * 7, 0, 7); g.ellipse(x * w + a * 0.7, y * h + b * 0.5, a * 0.6, b * 0.5, 0, 0, 7); g.fill(); } },
    extra(g) { for (const s of [-1, 1]) { const h = mesh(new THREE.ConeGeometry(0.07, 0.3, 5), mat('#d8c7a0'), s * 0.3, 1.45, 0); h.rotation.z = -s * 0.7; const e = mesh(box(0.34, 0.14, 0.07), mat('#26221f'), s * 0.5, 1.2, 0); e.rotation.z = -s * 0.3; g.add(h, e); } g.add(mesh(cyl(0.1, 0.14, 0.18, 6), mat('#d9a53a'), 0, 0.62, R + 0.1)); } },
  { id: 'gold', name: 'Employee of the Month', price: 1500, note: 'Heavier than it looks.', nose: '#fff0a8', fin: '#e0a92a', flame: 'gold', glow: '#6b4a08', paint(g, w, h) { fill(g, '#e9b431', 0, 0, w, h); for (let i = 0; i < 6; i++) fill(g, i % 2 ? '#ffe07a' : '#c98f1c', (i * 0.17 + 0.03) * w, 0, w * 0.05, h); fill(g, '#8f6410', 0, h * 0.14, w, 3); fill(g, '#8f6410', 0, h * 0.8, w, 3); },
    extra(g) { const m = mat('#e0a92a', { emissive: '#5a3c05' }); g.add(mesh(new THREE.TorusGeometry(0.34, 0.05, 5, 12), m, 0, 1.16, 0).rotateX(Math.PI / 2)); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; g.add(mesh(new THREE.ConeGeometry(0.08, 0.26, 4), m, Math.cos(a) * 0.35, 1.32, Math.sin(a) * 0.35)); } } }
];
export const skinById = id => SKINS.find(s => s.id === id) || SKINS[0];

// ---- arms
class Arm {
  constructor(side, root) {
    this.side = side; this.g = new THREE.Group(); root.add(this.g); this.seg = []; const m = new THREE.MeshLambertMaterial({ color: '#131214' });
    for (let i = 0; i < 10; i++) { const s = mesh(cyl(0.045, 0.045, 1, 5), m); this.seg.push(s); this.g.add(s); }
    const w = mat('#f4f1e8', { emissive: '#3b3a36' }), h = this.hand = new THREE.Group(); h.add(mesh(new THREE.SphereGeometry(0.135, 8, 6), w)); h.children[0].scale.set(1, 1.1, 0.75);
    this.fingers = [-1, 0, 1].map(i => { const f = mesh(new THREE.CapsuleGeometry(0.043, 0.12, 2, 5), w, i * 0.075, 0.17, 0); f.rotation.z = -i * 0.22; h.add(f); return f; });
    const t = mesh(new THREE.CapsuleGeometry(0.043, 0.09, 2, 5), w, -side * 0.15, 0.05, 0.03); t.rotation.z = side * 0.95; h.add(t); h.add(mesh(cyl(0.12, 0.1, 0.07, 8), w, 0, -0.13, 0));
    this.g.add(h); this.p = new THREE.Vector3(); this.a = new THREE.Vector3(side * R * 0.95, 0.05, 0.06); this.g.visible = false; this.k = 0;
  }
  fist(v) { this.fingers.forEach(f => { f.position.y = 0.17 - v * 0.09; f.position.z = v * 0.08; f.scale.y = 1 - v * 0.35; }); }
  // hand at p, bend = how far the elbow sags, rot = hand rotation [x,y,z]
  pose(p, rot = [0, 0, 0], bend = 0.35, show = 1) {
    this.g.visible = show > 0.02; if (!this.g.visible) return;
    const a = this.a, b = this.p.set(a.x + (p[0] - a.x) * show, a.y + (p[1] - a.y) * show, a.z + (p[2] - a.z) * show); this.hand.position.copy(b); this.hand.rotation.set(...rot); this.hand.scale.setScalar(Math.min(1, show * 1.6));
    const m = _m.set((a.x + b.x) / 2 + this.side * bend * 0.8, (a.y + b.y) / 2 - bend, (a.z + b.z) / 2 + bend * 0.35); _p.copy(a);
    const e = _e.set(0, -0.15, 0).applyEuler(this.hand.rotation).add(b);
    this.seg.forEach((s, i) => { const t = (i + 1) / 10, u = 1 - t; _q.set(u * u * a.x + 2 * u * t * m.x + t * t * e.x, u * u * a.y + 2 * u * t * m.y + t * t * e.y, u * u * a.z + 2 * u * t * m.z + t * t * e.z); const l = _p.distanceTo(_q); s.position.copy(_p).add(_q).multiplyScalar(0.5); s.scale.set(1, l * 1.12, 1); s.quaternion.setFromUnitVectors(UP, _d.copy(_q).sub(_p).normalize()); _p.copy(_q); });
  }
}
const _m = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
const st = (a, b, t) => { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// hand path from keys [time, x, y, z]
const path = (keys, t) => { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; return a === b ? a.slice(1) : mix(a.slice(1), b.slice(1), st(a[0], b[0], t)); };
const inout = (t, len, d = 0.28) => Math.min(st(0, d, t), 1 - st(len - d, len, t));

// ---- emotes. play(t, rig): poses for time t. cue: [time, sound, volume]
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
  { id: 'wave', name: 'Cheerio', price: 0, len: 2.6, note: 'Manners cost nothing.', cue: [[0.12, 'cloth', 0.35]],
    play(t, r) { const s = inout(t, 2.6), w = Math.sin(t * 13); r.L.fist(0); r.R.fist(1); r.L.pose([-0.92 + w * 0.13, 1.08, 0.12], [0, 0, 0.1 - w * 0.5], -0.12, s); r.R.pose([0.5, -0.32, 0.12], [0, 0, 2.2], 0.12, s); r.lean(0, w * 0.045 * s); } },
  { id: 'coffee', name: 'Tea Break', price: 160, len: 6.2, note: 'Contractually obliged.', cue: [[1.25, 'sip', 0.7], [3.35, 'sip', 0.6], [4.35, 'exhale', 0.4]],
    play(t, r) {
      const low = [0.34, 0.05, R + 0.3], hi = [0.06, 0.56, R + 0.3], k = st(0.8, 1.2, t) * (1 - st(2.0, 2.4, t)) + st(2.9, 3.3, t) * (1 - st(3.95, 4.3, t)), p = mix(low, hi, k), s = inout(t, 6.2);
      r.R.fist(0.9); r.L.fist(0.6); r.R.pose([p[0] + 0.2, p[1], p[2]], [0, 0, 0.6 + k * 0.4], 0.32, s); r.L.pose([p[0] - 0.2, p[1] - 0.14, p[2]], [0, 0, -1.2], 0.28, s);
      const m = r.prop.mug; m.visible = s > 0.5; m.position.set(...p); m.rotation.set(0, 0, k * 0.55); r.lean(-k * 0.1, 0); if (r.every(0.17)) r.puff([p[0], p[1] + 0.22, p[2]], 0.8); } },
  { id: 'clap', name: 'Slow Clap', price: 240, len: 4.6, note: 'Well. Done.', cue: [[0.7, 'clap', 0.8], [1.4, 'clap', 0.8], [2.1, 'clap', 0.8], [2.8, 'clap', 0.85], [3.5, 'clap', 0.9]],
    play(t, r) { const s = inout(t, 4.6), c = (t % 0.7) / 0.7, o = t > 0.35 && t < 3.75 ? Math.pow(Math.abs(Math.sin(c * Math.PI)), 0.7) * 0.62 : 0.62 * Math.min(1, Math.abs(t - 0.7) * 2); for (const [a, d] of [[r.L, -1], [r.R, 1]]) { a.fist(0); a.pose([d * (0.075 + o), 0.42, R + 0.34], [0, d * 1.35, -d * 0.25], 0.3, s); } r.lean(-0.03, 0); r.hop(c < 0.12 && t > 0.6 && t < 3.6 ? 0.03 : 0); } },
  { id: 'guitar', name: 'Air Guitar Hero', price: 380, len: 5.0, note: 'Not actually air.', cue: [[0.45, 'guitar', 0.85]],
    play(t, r) { const s = inout(t, 5), b = Math.min(t, 3.6) * 11.74, k = Math.sin(b); const g = r.prop.guitar; g.visible = s > 0.4; g.position.set(0.02, 0.02, R + 0.2); g.rotation.set(0, 0, 0.42 + Math.sin(t * 3) * 0.1); g.scale.setScalar(Math.min(1, s * 1.5)); r.L.fist(0.7); r.R.fist(0.7); const a = g.rotation.z; r.R.pose([0.3 * Math.cos(a) * -1 + 0.05, -0.12 + k * 0.17, R + 0.42], [0, 0, 1.4 + k * 0.3], 0.35, s); r.L.pose([Math.cos(a) * (0.72 + Math.sin(t * 4) * 0.12), Math.sin(a) * 0.85 + 0.08, R + 0.34], [0, 0, -0.4], 0.25, s); r.lean(-0.1 + Math.sin(b * 0.5) * 0.16, Math.sin(t * 5.7) * 0.12); r.hop(Math.abs(Math.sin(b * 0.5)) * 0.1 * s); } },
  { id: 'nap', name: 'Quiet Carriage', price: 520, len: 6.6, note: 'Wake me at the terminus.', cue: [[0.9, 'snore', 0.75], [5.75, 'thud', 0.3]],
    play(t, r) { const s = inout(t, 6.6), d = st(0.2, 1.2, t) * (1 - st(5.55, 5.8, t)), br = Math.sin(t * 2.4); r.prop.cap.visible = s > 0.4; r.prop.cap.position.y = 1.32; r.L.fist(0.5); r.R.fist(0.5); r.L.pose([-0.12, 0.14 + br * 0.03, R + 0.12], [0, 0, -1.3], 0.32, s); r.R.pose([0.13, 0.06 + br * 0.03, R + 0.18], [0, 0, 1.3], 0.32, s); r.lean(br * 0.03 * d, 0.3 * d + br * 0.035 * d); r.squash(1 + br * 0.025 * d); if (t > 5.75 && t < 6.1) r.hop(Math.sin((t - 5.75) / 0.35 * Math.PI) * 0.3); r.zed(d > 0.7 ? t : -1); } },
  { id: 'party', name: 'Leaving Do', price: 700, len: 4.4, note: 'There was cake.', cue: [[0.75, 'party', 0.7], [2.25, 'party', 0.8]],
    play(t, r) { const s = inout(t, 4.4), b1 = st(0.7, 0.82, t) * (1 - st(1.5, 1.75, t)), b2 = st(2.2, 2.32, t) * (1 - st(3.0, 3.25, t)), b = Math.max(b1, b2), w = t * 9; r.prop.hat.visible = s > 0.35; r.prop.hat.position.y = 1.72; const h = r.prop.horn; h.visible = s > 0.5; h.position.set(0.02, 0.56, R + 0.06); r.roll.scale.set(1, 1, 0.15 + b * 1.15 + Math.sin(t * 70) * 0.03 * b); r.R.fist(0.9); r.L.fist(0); r.R.pose([0.12, 0.5, R + 0.18], [0, 0, 0.9], 0.34, s); r.L.pose([-0.9, 0.95 + Math.sin(w) * 0.2, 0.1], [0, 0, 0.2 + Math.sin(w) * 0.3], -0.1, s); r.hop(Math.abs(Math.sin(w * 0.5)) * 0.16 * s); r.lean(0, Math.sin(w * 0.5) * 0.12); if (r.once(0.76, t) || r.once(2.26, t)) r.confetti([0, 1.4, 0.6]); } }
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
    const g = a('guitar', new THREE.Group()), red = mat('#c22a1f', { emissive: '#2a0604' }); g.add(mesh(box(0.5, 0.42, 0.09), red, -0.25, 0, 0), mesh(box(0.2, 0.62, 0.085), red, -0.38, 0, 0), mesh(box(0.18, 0.16, 0.088), red, 0.06, 0.18, 0), mesh(box(0.18, 0.13, 0.088), red, 0.03, -0.19, 0), mesh(box(0.95, 0.075, 0.07), mat('#3a2416'), 0.5, 0, 0.03), mesh(box(0.22, 0.15, 0.06), mat('#17130f'), 1.05, 0.02, 0.02), mesh(box(0.05, 0.24, 0.03), mat('#e8e2d2'), -0.2, 0, 0.06), mesh(box(0.05, 0.24, 0.03), mat('#e8e2d2'), -0.05, 0, 0.06));
    const n = a('cap', new THREE.Group()), blue = mat('#3a59a8'); n.add(mesh(cyl(0.3, 0.38, 0.14, 10), mat('#f1ede2')), mesh(cyl(0.16, 0.31, 0.4, 10), blue, 0, 0.26, 0)); const q = mesh(cyl(0.05, 0.16, 0.42, 8), blue, 0.18, 0.5, 0); q.rotation.z = -1.1; n.add(q, mesh(new THREE.SphereGeometry(0.1, 7, 5), mat('#f1ede2'), 0.42, 0.58, 0));
    const h = a('hat', new THREE.Group()); h.add(mesh(new THREE.ConeGeometry(0.27, 0.62, 10), mat('#d8362c')), mesh(new THREE.SphereGeometry(0.085, 6, 5), mat('#ffd23c'), 0, 0.33, 0)); for (let i = 0; i < 2; i++) h.add(mesh(cyl(0.12 + i * 0.09, 0.15 + i * 0.09, 0.06, 10), mat('#ffd23c'), 0, 0.02 - i * 0.2, 0)); h.rotation.z = -0.12;
    const b = a('horn', new THREE.Group()); b.add(mesh(cyl(0.03, 0.05, 0.16, 6).rotateX(Math.PI / 2), mat('#ffd23c'), 0, 0, 0.06)); this.roll = new THREE.Group(); this.roll.position.z = 0.14; for (let i = 0; i < 6; i++) this.roll.add(mesh(box(0.13, 0.05, 0.13), mat(i % 2 ? '#f4f1e8' : '#d8362c'), 0, 0, 0.07 + i * 0.13)); b.add(this.roll); b.rotation.set(0.1, -0.75, 0);
    this.zs = [0, 1, 2].map(() => { const z = new THREE.Group(), w = new THREE.MeshBasicMaterial({ color: '#f4f1e8' }); z.add(mesh(box(0.26, 0.055, 0.03), w, 0, 0.13, 0), mesh(box(0.26, 0.055, 0.03), w, 0, -0.13, 0)); const d = mesh(box(0.31, 0.055, 0.03), w); d.rotation.z = 0.78; z.add(d); z.visible = false; this.arms.add(z); return z; });
  }
  setSkin(id) {
    const s = skinById(id); this.skin = s; this.hull.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); }); this.hull.clear(); this.hull.wings = null;
    const c = document.createElement('canvas'); c.width = 128; c.height = 192; s.paint(c.getContext('2d'), 128, 192); const n = s.sides || 12, em = s.glow || '#000000';
    const b = mesh(new THREE.CylinderGeometry(R, R, 2.42, n, 1, true), new THREE.MeshLambertMaterial({ map: tex(c), emissive: em }), 0, -0.13, 0); b.rotation.y = Math.PI / 2; this.hull.add(b); // canvas x of about 0.75 faces the camera
    this.hull.add(mesh(new THREE.CircleGeometry(R, n).rotateX(Math.PI / 2), mat('#2a2826'), 0, -1.34, 0));
    if (s.noseTip) { this.hull.add(mesh(new THREE.ConeGeometry(R, 0.78, n), mat(s.nose), 0, 1.47, 0), mesh(new THREE.ConeGeometry(0.115, 0.24, n), mat(s.noseTip), 0, 1.76, 0)); }
    else { const pts = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * R), Math.sin(a) * 0.62)); } this.hull.add(mesh(new THREE.LatheGeometry(pts, n), mat(s.nose, { emissive: em }), 0, 1.08, 0)); }
    s.extra?.(this.hull); this.finMat.color.set(s.fin);
  }
  play(id) { const e = emoteById(id); if (!e) return; this.stop(); this.emote = e; this.t = 0; this.ci = 0; this.lt = 0; }
  stop() { if (this.emote) this.hooks.stop?.(this.emote); this.emote = null; for (const k in this.prop) this.prop[k].visible = false; this.L.g.visible = this.R.g.visible = false; this.halo.visible = false; this.zed(-1); this.hull.scale.set(1, 1, 1); this.body.position.set(0, 0, 0); this.body.rotation.set(0, 0, 0); }
  // helpers used by emotes
  every(dt, i = 0) { this.tm[i] += this.dt; if (this.tm[i] > dt) { this.tm[i] = 0; return true; } return false; }
  once(at, t) { return this.lt < at && t >= at; }
  world(p) { return this.body.localToWorld(new THREE.Vector3(...p)); }
  puff(p, s) { this.hooks.puff?.(this.world(p), s); }
  confetti(p) { this.hooks.confetti?.(this.world(p)); }
  lean(x, z) { this.body.rotation.x = x; this.body.rotation.z = z; const h = -1.45; this.body.position.x = Math.sin(z) * h; this.body.position.z = -Math.sin(x) * h; this.body.position.y = h * (1 - 1) + (1 - Math.cos(z)) * -0; }
  hop(y) { this.body.position.y = y; }
  squash(s) { this.hull.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s)); }
  glow(k, p) { this.halo.visible = k > 0.05; this.halo.position.set(...p); this.halo.position.z = R + 0.02; this.halo.scale.setScalar((0.55 + k * 0.5) * (1 + Math.sin(this.t * 47) * 0.05)); this.glowK = k; }
  zed(t) { this.zs.forEach((z, i) => { const u = ((t * 0.55 + i / 3) % 1); z.visible = t > 0 && t * 0.55 > (2 - i) / 3; z.position.set(0.55 + u * 0.7 + Math.sin(u * 7) * 0.08, 1.5 + u * 1.3, 0.2); z.scale.setScalar(0.35 + u * 0.95); z.rotation.z = Math.sin(u * 6) * 0.2 - this.body.rotation.z; }); }
  update(dt, pos, nose, right, time) {
    this.dt = dt; this.root.position.copy(pos);
    const X = this.X; X.addScaledVector(nose, -X.dot(nose)); if (X.lengthSq() < 1e-4) X.copy(right); X.normalize();
    _d.copy(right).addScaledVector(nose, -right.dot(nose)); const l = _d.length(); if (l > 0.25) X.lerp(_d.divideScalar(l), 1 - Math.exp(-dt * 7)).addScaledVector(nose, -X.dot(nose)).normalize();
    _q.crossVectors(X, nose); _M.makeBasis(X, nose, _q); this.root.quaternion.setFromRotationMatrix(_M);
    if (this.hull.wings) this.hull.wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * (0.2 + Math.sin(time * 70) * 0.5); });
    this.glowK = 0;
    if (this.emote) { const e = this.emote; this.lt = this.t; this.t += dt; while (this.ci < e.cue.length && this.t >= e.cue[this.ci][0]) { this.hooks.cue?.(e.cue[this.ci][1], e.cue[this.ci][2], e.id); this.ci++; } if (this.t >= e.len) { this.stop(); this.hooks.end?.(e); } else e.play(this.t, this); }
  }
  tail(out) { return out.set(0, -1.6, 0).applyMatrix4(this.root.matrixWorld); }
  tips() { this.root.updateMatrixWorld(); return [[0.52, -1.4, 0.52], [-0.52, -1.4, -0.52]].map(p => new THREE.Vector3(...p).applyMatrix4(this.root.matrixWorld)); }
}
const _M = new THREE.Matrix4();
function tex(c) { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t; }

// the tube a racer is shot out of, standing on the ground. h: how high it is
export function makeCannon(h, color) {
  const g = new THREE.Group(), dark = mat('#2b2d2f', { side: THREE.DoubleSide }), steel = mat('#565957'), paint = mat(color, { emissive: color, emissiveIntensity: 0.25 }), ring = (r, t, y, m) => mesh(new THREE.TorusGeometry(r, t, 6, 14).rotateX(Math.PI / 2), m, 0, y, 0), b = g.barrel = new THREE.Group();
  b.add(mesh(new THREE.CylinderGeometry(0.86, 0.94, h, 14, 1, true), dark, 0, h / 2, 0), ring(0.88, 0.12, h, steel), mesh(new THREE.CylinderGeometry(0.93, 0.95, 0.34, 14, 1, true), paint, 0, h - 0.5, 0), ring(0.96, 0.1, h * 0.38, steel));
  g.add(b, mesh(cyl(1.08, 1.16, 0.22, 12), steel, 0, 0.05, 0)); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, f = mesh(box(0.14, 0.75, 0.3), steel, Math.sin(a) * 1.0, 0.42, Math.cos(a) * 1.0); f.rotation.y = a; g.add(f); } return g;
}

export function makeTank() {
  const g = new THREE.Group(), o = mat('#59613c'), d = mat('#3f452c'), k = mat('#1d1c1a');
  g.add(mesh(box(3.4, 0.9, 5.6), o, 0, -0.35, 0), mesh(box(3.0, 0.5, 4.2), o, 0, 0.25, -0.3), mesh(box(2.1, 0.85, 2.4), d, 0, 0.85, 0.3)); for (const s of [-1, 1]) { g.add(mesh(box(0.8, 1.05, 6), k, s * 1.75, -0.75, 0), mesh(box(0.95, 0.12, 6.1), o, s * 1.75, -0.15, 0)); for (let i = 0; i < 5; i++) g.add(mesh(cyl(0.38, 0.38, 0.86, 8).rotateZ(Math.PI / 2), d, s * 1.77, -0.85, (i - 2) * 1.15)); }
  const b = mesh(cyl(0.13, 0.16, 3.6, 8).rotateX(Math.PI / 2 - 0.12), d, 0, 1.15, 3.0); g.add(b, mesh(cyl(0.22, 0.22, 0.4, 8).rotateX(Math.PI / 2 - 0.12), k, 0, 1.36, 4.7), mesh(cyl(0.4, 0.45, 0.25, 8), o, 0.4, 1.38, 0)); const a = mesh(cyl(0.02, 0.02, 2.2, 4), k, -0.8, 2.3, -0.6); g.add(a);
  g.add(mesh(box(0.05, 0.5, 0.8), new THREE.MeshBasicMaterial({ color: '#e0382a' }), -0.8, 3.1, -0.2), mesh(box(0.34, 0.26, 0.34), new THREE.MeshBasicMaterial({ color: '#ff5a3c' }), 0.55, 1.62, -0.55));
  const parts = [...g.children], own = parts.map(p => [p.material, p.position.clone(), p.rotation.clone()]), burnt = mat('#1b1a19'), top = new Set([parts[2], b, parts[parts.indexOf(b) + 1], parts[parts.indexOf(b) + 2]]);
  g.wreck = on => parts.forEach((p, i) => { const [m, q, r] = own[i]; p.material = on ? burnt : m; p.position.copy(q); p.rotation.copy(r); p.visible = !on || i < parts.length - 3; if (on && top.has(p)) { p.position.x += 1.5; p.position.y -= 0.25; p.rotation.z += 0.35; } g.t = 0; });
  // the turret goes up and comes back down beside the hull
  g.toss = dt => { if (g.t > 1.5) return; g.t += dt; const h = Math.max(0, 13 * g.t - 9 * g.t * g.t), k = Math.min(1, g.t / 1.44); for (const p of top) { const [, q, r] = own[parts.indexOf(p)]; p.position.set(q.x + 1.5 * k, q.y - 0.25 * k + h, q.z); p.rotation.set(r.x, r.y, r.z + 0.35 * k + (1 - k) * k * 5); } }; return g;
}
