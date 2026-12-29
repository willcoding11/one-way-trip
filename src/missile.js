// The missile: body, skins, rubber-hose arms and its emotes. Local +Y is the nose, +Z faces the camera when standing.
import * as THREE from 'three';

const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
const R = 0.37;

// ---- skins. paint(ctx, w, h): canvas wraps once around the body, top of the canvas is the nose end. The hit box is the same for all.
// shape: outline instead of the tube; fat: how much further out hands and props are; box: brings its own fins; eyes: [y, z] for glasses
const fill = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const speck = (g, w, h, c, n, s = 2) => { let q = 7; g.fillStyle = c; for (let i = 0; i < n; i++) { q = (q * 16807) % 2147483647; const x = q % w; q = (q * 16807) % 2147483647; g.fillRect(x, q % h, s, s); } };
export const SKINS = [
  { id: 'standard', name: 'Service Grey', price: 0, note: 'As issued.', nose: '#454950', fin: '#a39f98', paint(g, w, h) { fill(g, '#918c85', 0, 0, w, h); speck(g, w, h, '#86817a', 130, 3); fill(g, '#8f3a2c', 0, h * 0.13, w, 5); fill(g, '#5e5a55', 0, h * 0.62, w, 2); fill(g, '#d9d4c6', w * 0.70, h * 0.3, 7, 34); fill(g, '#d9d4c6', w * 0.70 + 11, h * 0.3, 3, 34); } },
  { id: 'cone', name: 'Road Works', price: 120, note: 'Expect delays.', nose: '#ff6a1c', fin: '#ff6a1c', paint(g, w, h) { fill(g, '#f8641a', 0, 0, w, h); fill(g, '#f3efe4', 0, h * 0.16, w, h * 0.17); fill(g, '#f3efe4', 0, h * 0.52, w, h * 0.17); speck(g, w, h, '#d9510f', 70, 3); },
    extra(g) { g.add(mesh(box(1.25, 0.12, 1.25), mat('#e2560f'), 0, -1.38, 0)); } },
  { id: 'pencil', name: 'HB', price: 220, note: 'Makes its point.', nose: '#e2bd86', fin: '#d98a94', noseTip: '#2b2b2e', sides: 6, paint(g, w, h) { for (let i = 0; i < 6; i++) fill(g, i % 2 ? '#f0b71d' : '#d99b12', i * w / 6, 0, w / 6 + 1, h); fill(g, '#2f2a22', w * 0.70, h * 0.14, 6, h * 0.3); fill(g, '#9aa0a3', 0, h * 0.82, w, h * 0.09); for (let i = 0; i < 3; i++) fill(g, '#6f7578', 0, h * (0.835 + i * 0.025), w, 2); fill(g, '#e08d98', 0, h * 0.91, w, h * 0.1); } },
  { id: 'carrot', name: 'Root Vegetable', price: 300, note: 'Good for the eyes.', nose: '#f27a1a', fin: '#4f9a2c', flame: 'green', paint(g, w, h) { fill(g, '#ee7418', 0, 0, w, h); let q = 5; for (let i = 0; i < 26; i++) { q = (q * 16807) % 2147483647; const y = q % h; q = (q * 16807) % 2147483647; fill(g, '#c4560c', q % w, y, 12 + q % 20, 2); } },
    extra(g) { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, l = mesh(new THREE.ConeGeometry(0.1, 0.85, 4), mat(i % 2 ? '#3f8a24' : '#67b53a'), Math.cos(a) * 0.36, -1.35, Math.sin(a) * 0.36); l.rotation.set(Math.sin(a) * 2.3, 0, -Math.cos(a) * 2.3); g.add(l); } } },
  { id: 'duck', name: 'Bath Time', price: 360, note: 'Squeaks under pressure.', nose: '#ffd21f', fin: '#ff8a1c', flame: 'blue', flat: 1, eyes: [1.3, 0.13], paint(g, w, h) { fill(g, '#ffd21f', 0, 0, w, h); fill(g, '#ffe05a', w * 0.62, h * 0.12, w * 0.26, h * 0.8); fill(g, '#eeb912', 0, h * 0.9, w, h * 0.1); fill(g, '#eeb912', w * 0.12, 0, w * 0.26, h); },
    extra(g) { const y = mat('#ffd21f', { emissive: '#2a2000' }), o = mat('#ff8a1c', { emissive: '#2e1400' }), k = new THREE.MeshBasicMaterial({ color: '#17130f' }), w = new THREE.MeshBasicMaterial({ color: '#ffffff' }); g.add(mesh(new THREE.SphereGeometry(0.45, 14, 10), y, 0, 1.24, 0));
      const u = mesh(new THREE.SphereGeometry(0.2, 10, 6), o, 0, 1.19, 0.47), l = mesh(new THREE.SphereGeometry(0.17, 10, 6), o, 0, 1.1, 0.44); u.scale.set(1.15, 0.36, 1); u.rotation.x = -0.2; l.scale.set(1, 0.3, 0.9); l.rotation.x = 0.2; g.add(u, l);
      for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.075, 8, 6), k, s * 0.19, 1.37, 0.365), a = mesh(new THREE.SphereGeometry(0.3, 8, 6), y, s * 0.37, -0.42, -0.02); e.scale.z = 0.5; a.scale.set(0.42, 1.25, 0.8); a.rotation.z = s * 0.16; g.add(e, mesh(box(0.035, 0.035, 0.02), w, s * 0.19 + 0.02, 1.4, 0.4), a); }
      const t = mesh(new THREE.ConeGeometry(0.2, 0.5, 6), y, 0, -0.95, -0.48); t.rotation.x = -0.9; g.add(t); for (let i = 0; i < 3; i++) { const f = mesh(new THREE.ConeGeometry(0.05, 0.24, 5), y, (i - 1) * 0.05, 1.72, -0.04); f.rotation.set(-0.5, 0, (1 - i) * 0.5); g.add(f); } } },
  { id: 'soda', name: 'Fizzical Damage', price: 420, note: 'Shaken. Do not open.', nose: '#c9d2d8', fin: '#d4dce1', flame: 'fizz', shine: 1, flat: 1, paint(g, w, h) {
      fill(g, '#7a1fa8', 0, 0, w, h); for (const [x, y, d] of [[0, 0.40, 1], [0, 0.90, 1], [0.5, 0.40, 1], [0.5, 0.90, 1]]) { g.fillStyle = '#ff4fa0'; g.beginPath(); g.moveTo(x * w, y * h + 20); g.bezierCurveTo((x + 0.17) * w, y * h - 26, (x + 0.33) * w, y * h + 30, (x + 0.5) * w, y * h - 8); g.lineTo((x + 0.5) * w, y * h + 6); g.bezierCurveTo((x + 0.33) * w, y * h + 44, (x + 0.17) * w, y * h - 8, x * w, y * h + 38); g.fill(); }
      for (const x of [0.75, 0.25]) { g.save(); g.translate(x * w, h * 0.5); g.rotate(-Math.PI / 2); g.font = '900 38px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#2b0a40'; g.strokeText('BURP!', 0, 2, 122); g.fillStyle = '#ffe54a'; g.fillText('BURP!', 0, 2, 122); g.restore(); }
      let q = 9; for (let i = 0; i < 34; i++) { q = (q * 16807) % 2147483647; const x = q % w; q = (q * 16807) % 2147483647; fill(g, i % 3 ? '#c58be6' : '#f7e9ff', x, h * 0.72 + q % (h * 0.24), 2 + i % 2, 2 + i % 2); }
      for (const [x, k, a] of [[0.60, 0.035, 0.55], [0.645, 0.015, 0.4], [0.10, 0.04, 0.5], [0.88, 0.05, 0.13]]) fill(g, a < 0.2 ? `rgba(20,0,40,${a * 2})` : `rgba(255,255,255,${a})`, w * x, 0, w * k, h); fill(g, '#c9d2d8', 0, 0, w, h * 0.035); fill(g, '#c9d2d8', 0, h * 0.965, w, h * 0.035); },
    extra(g) { const m = new THREE.MeshPhongMaterial({ color: '#c3ccd2', specular: '#ffffff', shininess: 40, emissive: '#30363a' }), d = mat('#7d878e'), f = mat('#fff6e2', { emissive: '#5a5348' });
      g.add(mesh(cyl(0.285, R, 0.2, 12), m, 0, 1.18, 0), mesh(new THREE.TorusGeometry(0.285, 0.035, 5, 14).rotateX(Math.PI / 2), m, 0, 1.29, 0), mesh(cyl(0.27, 0.27, 0.02, 12), d, 0, 1.27, 0), mesh(cyl(R, 0.27, 0.12, 12), m, 0, -1.38, 0));
      const t = new THREE.Group(); t.position.set(0, 1.31, -0.05); t.rotation.x = -0.95; t.add(mesh(new THREE.TorusGeometry(0.105, 0.036, 5, 10).rotateX(Math.PI / 2), m, 0, 0, 0.2), mesh(box(0.17, 0.045, 0.16), m, 0, 0, 0.05), mesh(cyl(0.04, 0.04, 0.07, 6), d, 0, 0, 0.03)); g.add(t); // the pull tab, half open
      for (const [x, y, z, r] of [[0.02, 1.32, 0.17, 0.1], [0.12, 1.33, 0.13, 0.075], [-0.1, 1.33, 0.14, 0.08], [0.05, 1.3, 0.28, 0.085], [-0.05, 1.21, 0.33, 0.07], [0.09, 1.17, 0.345, 0.055], [-0.055, 1.07, 0.375, 0.05]]) g.add(mesh(new THREE.SphereGeometry(r, 6, 5), f, x, y, z)); } },
  { id: 'hotdog', name: 'Extra Mustard', price: 500, note: 'Best before impact.', nose: '#b8492c', fin: '#d99a4e', paint(g, w, h) { fill(g, '#b8492c', 0, 0, w, h); fill(g, '#cf6440', w * 0.66, 0, w * 0.05, h); speck(g, w, h, '#a33d22', 60, 3); for (let i = 0; i < 7; i++) for (const x of [0.62, 0.12]) { g.save(); g.translate(x * w, h * (0.08 + i * 0.13)); g.rotate(-0.3); fill(g, '#7d2b18', 0, 0, w * 0.28, 4); g.restore(); } },
    extra(g) { const c = mat('#d99a4e', { emissive: '#241505' }), i = mat('#f3dcae', { emissive: '#2e2716' }), y = mat('#ffcb1c', { emissive: '#4a3600' }); g.add(mesh(new THREE.SphereGeometry(0.07, 6, 5), mat('#8a321c'), 0, 1.72, 0));
      for (const s of [-1, 1]) { const b = mesh(new THREE.CapsuleGeometry(0.3, 1.75, 5, 12), c, s * 0.31, -0.18, -0.1), n = mesh(new THREE.CapsuleGeometry(0.255, 1.72, 4, 10), i, s * 0.265, -0.18, -0.045); b.scale.x = 0.62; n.scale.x = 0.62; g.add(b, n); }
      const p = []; for (let k = 0; k <= 26; k++) p.push(new THREE.Vector3(Math.sin(k * 1.05) * 0.13, 1.0 - k * 0.084, 0)); for (const v of p) v.z = Math.sqrt(R * R - v.x * v.x) + 0.02; g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 70, 0.045, 5), y)); } },
  { id: 'shark', name: 'Loan Shark', price: 600, note: 'Terms apply.', nose: '#5e7f95', fin: '#4d6b80', flame: 'blue', paint(g, w, h) { fill(g, '#5e7f95', 0, 0, w, h); fill(g, '#dfe5e4', w * 0.60, 0, w * 0.3, h); // belly faces the camera when standing
      fill(g, '#7a1f24', w * 0.64, h * 0.13, w * 0.22, h * 0.1); for (let i = 0; i < 7; i++) { g.fillStyle = '#fff'; for (const [y, d] of [[0.13, 1], [0.23, -1]]) { g.beginPath(); g.moveTo(w * 0.64 + i * w * 0.0315, h * y); g.lineTo(w * 0.64 + (i + 1) * w * 0.0315, h * y); g.lineTo(w * 0.64 + (i + 0.5) * w * 0.0315, h * (y + d * 0.04)); g.fill(); } } for (const x of [0.60, 0.88]) { fill(g, '#fff', w * x, h * 0.04, 8, 9); fill(g, '#101418', w * x + 2, h * 0.055, 5, 6); } for (let i = 0; i < 3; i++) for (const x of [0.52, 0.93]) fill(g, '#3a5264', w * x, h * (0.3 + i * 0.035), 8, 3); },
    extra(g) { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.lineTo(0, 0.45); s.lineTo(-0.62, -0.5); const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), mat('#4d6b80'), 0.04, 0.15, -R + 0.05); m.rotation.y = -Math.PI / 2; g.add(m); } },
  { id: 'cow', name: 'Holstein', price: 800, note: 'Free range.', nose: '#e8a9a0', fin: '#f1eee6', paint(g, w, h) { fill(g, '#f1eee6', 0, 0, w, h); g.fillStyle = '#26221f'; for (const [x, y, a, b] of [[0.1, 0.2, 13, 20], [0.35, 0.45, 16, 26], [0.62, 0.22, 11, 15], [0.80, 0.5, 14, 22], [0.68, 0.78, 15, 14], [0.12, 0.75, 13, 16], [0.95, 0.12, 10, 12]]) { g.beginPath(); g.ellipse(x * w, y * h, a, b, x * 7, 0, 7); g.ellipse(x * w + a * 0.7, y * h + b * 0.5, a * 0.6, b * 0.5, 0, 0, 7); g.fill(); } },
    extra(g) { for (const s of [-1, 1]) { const h = mesh(new THREE.ConeGeometry(0.07, 0.3, 5), mat('#d8c7a0'), s * 0.3, 1.45, 0); h.rotation.z = -s * 0.7; const e = mesh(box(0.34, 0.14, 0.07), mat('#26221f'), s * 0.5, 1.2, 0); e.rotation.z = -s * 0.3; g.add(h, e); } g.add(mesh(cyl(0.1, 0.14, 0.18, 6), mat('#d9a53a'), 0, 0.62, R + 0.1)); } },
  { id: 'baguette', name: 'Le Missile', price: 950, note: 'Fresh this morning.', nose: '#cf8a3a', fin: '#b56f28', paint(g, w, h) { fill(g, '#cf8a3a', 0, 0, w, h); speck(g, w, h, '#b9742b', 110, 3); speck(g, w, h, '#f4e3c0', 50, 2); for (let i = 0; i < 5; i++) for (const x of [0.25, 0.75]) { g.save(); g.translate(x * w, h * (0.36 + i * 0.145)); g.rotate(-0.5); g.fillStyle = '#9c5c1f'; g.beginPath(); g.ellipse(0, 2, w * 0.17, 9, 0, 0, 7); g.fill(); g.fillStyle = '#f3d89c'; g.beginPath(); g.ellipse(0, 0, w * 0.155, 6.5, 0, 0, 7); g.fill(); g.restore(); } },
    extra(g) { const k = mat('#1d1512', { emissive: '#0c0806' }), b = mat('#20305c', { emissive: '#0a1024' }), P = (x, y) => new THREE.Vector3(x, y, Math.sqrt(Math.max(0.02, R * R - x * x * 0.72)) + 0.035);
      for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([P(0, 0.745), P(s * 0.1, 0.7), P(s * 0.22, 0.665), P(s * 0.34, 0.7), P(s * 0.4, 0.79), P(s * 0.35, 0.86), P(s * 0.285, 0.83), P(s * 0.3, 0.78)]), t = new THREE.TubeGeometry(c, 22, 1, 6), p = t.attributes.position, q = new THREE.Vector3(); for (let i = 0; i <= 22; i++) { c.getPointAt(i / 22, q); const r = 0.026 + 0.045 * Math.sin(Math.min(1, i / 9 + 0.35) * Math.PI) ** 1.2; for (let j = 0; j <= 6; j++) { const n = i * 7 + j; p.setXYZ(n, q.x + (p.getX(n) - q.x) * r, q.y + (p.getY(n) - q.y) * r, q.z + (p.getZ(n) - q.z) * r); } } g.add(mesh(t, k)); }
      const h = new THREE.Group(); h.name = 'hat'; h.position.set(0.07, 1.5, 0); h.rotation.set(0.12, 0, -0.3); const top = mesh(new THREE.SphereGeometry(0.53, 14, 8), b, 0.06, 0.14, 0); top.scale.y = 0.34; h.add(top, mesh(cyl(0.335, 0.35, 0.13, 14), mat('#141d3a'), 0, 0.02, 0), mesh(cyl(0.022, 0.03, 0.13, 5), b, 0.06, 0.35, 0)); g.add(h); } },
  { id: 'warhead', name: 'Second Opinion', price: 1200, note: 'Goes well with a mushroom cloud.', nose: '#59602f', fin: '#59602f', flame: 'green', hot: 1, fat: 0.1, box: 1, shape: [[0.26, -1.36], [0.3, -1.0], [0.39, -0.55], [0.46, -0.1], [0.485, 0.3], [0.475, 0.7], [0.42, 1.08], [0.32, 1.38], [0.18, 1.58], [0.001, 1.66]], paint(g, w, h) {
      fill(g, '#6c7339', 0, 0, w, h); speck(g, w, h, '#626933', 90, 3); fill(g, '#ffcb1c', 0, h * 0.15, w, h * 0.055); for (let i = 0; i < 16; i++) { g.fillStyle = '#17130f'; g.beginPath(); g.moveTo(i * w / 16, h * 0.205); g.lineTo((i + 0.5) * w / 16, h * 0.205); g.lineTo((i + 1) * w / 16, h * 0.15); g.lineTo((i + 0.5) * w / 16, h * 0.15); g.fill(); }
      for (const x of [0.75, 0.25]) { const X = x * w, Y = h * 0.37; g.fillStyle = '#17130f'; g.beginPath(); g.ellipse(X, Y, 18.5, 20.5, 0, 0, 7); g.fill(); g.fillStyle = '#ffcb1c'; g.beginPath(); g.ellipse(X, Y, 16.5, 18.5, 0, 0, 7); g.fill(); g.fillStyle = '#17130f'; for (let i = 0; i < 3; i++) { const a = Math.PI / 6 + i * 2.0944 + 0; g.beginPath(); g.moveTo(X, Y); g.ellipse(X, Y, 14, 15.5, 0, a, a + 1.0472); g.fill(); } g.fillStyle = '#ffcb1c'; g.beginPath(); g.ellipse(X, Y, 5, 5.5, 0, 0, 7); g.fill(); g.fillStyle = '#17130f'; g.beginPath(); g.ellipse(X, Y, 3, 3.4, 0, 0, 7); g.fill();
        g.textAlign = 'center'; g.fillStyle = '#e9e3c4'; g.font = '900 15px "Arial Black", Impact, sans-serif'; g.fillText('DO NOT', X, h * 0.565, 46); g.fillText('DROP', X, h * 0.645, 40); } fill(g, '#e9e3c4', 0, h * 0.7, w, 2); for (let i = 0; i < 12; i++) fill(g, '#4d5328', i * w / 12, h * 0.83, 3, 3); },
    extra(g) { const o = mat('#59602f'), d = mat('#474d25'), y = mat('#ffcb1c', { emissive: '#3a2a00' }), s = 0.5; for (let i = 0; i < 4; i++) { const q = new THREE.Group(); q.rotation.y = i * Math.PI / 2; q.add(mesh(box(s * 2 + 0.06, 0.52, 0.06), o, 0, -1.24, s), mesh(box(s * 2 + 0.07, 0.07, 0.065), y, 0, -1.02, s)); const r = new THREE.Group(); r.rotation.y = Math.PI / 4; r.add(mesh(box(0.06, 0.42, 0.52), d, 0, -1.24, 0.42)); q.add(r); g.add(q); }
      const l = mesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff2a1c' }), 0, 1.74, 0); l.name = 'blink'; g.add(l, mesh(cyl(0.09, 0.12, 0.08, 8), mat('#2a2826'), 0, 1.66, 0)); } },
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
  // hand at p, fingers pointing along f, palm towards n; el pushes the upper arm. The forearm runs straight into the wrist, or along fa
  reach(p, f, n, show = 1, el = [0.35, -0.35, 0.15], fa) {
    this.g.visible = show > 0.02; if (!this.g.visible) return;
    const a = this.a, b = this.p.set(a.x + (p[0] - a.x) * show, a.y + (p[1] - a.y) * show, a.z + (p[2] - a.z) * show), y = _e.set(...f).normalize(), z = _d.set(...n).addScaledVector(y, -_d.dot(y)).normalize(), h = this.hand;
    h.quaternion.setFromRotationMatrix(_M.makeBasis(_q.crossVectors(y, z), y, z)); h.position.copy(b); h.scale.setScalar(Math.min(1, show * 1.6));
    if (fa) y.set(...fa).normalize(); const w = _w.copy(b).addScaledVector(y, fa ? -0.08 : -0.15), q = Math.min(0.55, a.distanceTo(w) * 0.5), c = _m.copy(w).addScaledVector(y, -q), u = _u.set(a.x + this.side * el[0], a.y + el[1], a.z + el[2]); _p.copy(a);
    this.seg.forEach((s, i) => { const t = (i + 1) / 10, v = 1 - t, k0 = v * v * v, k1 = 3 * v * v * t, k2 = 3 * v * t * t, k3 = t * t * t; _q.set(a.x * k0 + u.x * k1 + c.x * k2 + w.x * k3, a.y * k0 + u.y * k1 + c.y * k2 + w.y * k3, a.z * k0 + u.z * k1 + c.z * k2 + w.z * k3); const l = _p.distanceTo(_q); s.position.copy(_p).add(_q).multiplyScalar(0.5); s.scale.set(1, l * 1.12, 1); s.quaternion.setFromUnitVectors(UP, _d.copy(_q).sub(_p).normalize()); _p.copy(_q); });
  }
  peace() { this.fist(0); const o = this.fingers[1 + this.side]; o.position.y = 0.08; o.position.z = 0.09; o.scale.y = 0.6; this.fingers[1 - this.side].rotation.z = this.side * 0.4; }
}
const _m = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Vector3(), _d = new THREE.Vector3(), _e = new THREE.Vector3(), _w = new THREE.Vector3(), _u = new THREE.Vector3(), _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _Q2 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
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
      const gl = r.prop.shades, u = Math.min(1, Math.max(0, (t - 2.2) / 1.15)), n = Math.floor(u * 14) / 14; gl.visible = t > 2.2 && t < 6.35; const [ey, ez] = r.skin.eyes || [0.93, 0]; gl.position.set(0, ey + (1 - n) * 1.9 + st(6.1, 6.35, t) * 1.2, R + 0.1 + ez); gl.rotation.set(0, 0, (1 - n) * 0.5);
      const nod = bump(3.35, 3.5, 3.55, 3.8, t); r.lean(-kick * 0.16 - bump(3.6, 4.1, 5.8, 6.2, t) * 0.13 + nod * 0.12, kick * -0.05 + bump(3.8, 4.2, 5.8, 6.2, t) * 0.07); } },
  { id: 'newspaper', name: 'Morning Paper', price: 200, len: 6.6, note: 'Nothing but bad news.', cue: [[0.15, 'paper', 0.6], [2.95, 'paper', 0.45], [4.0, 'crumple', 0.75], [5.28, 'toss', 0.5]],
    play(t, r) {
      const s = inout(t, 6.6), N = r.prop.news, W = 0.62, peek = bump(1.95, 2.2, 2.75, 2.95, t), cr = st(4.0, 4.55, t), a = 1.05 - st(0.2, 0.75, t) * 0.83 + cr * 0.75, z = 1 - cr * 0.72, jolt = bump(2.95, 3.05, 3.35, 3.5, t) * Math.sin(t * 38) * 0.03;
      const c = [0, 0.42 - peek * 0.42 + Math.sin(t * 1.7) * 0.015 + jolt, R + 0.62]; N.visible = t > 0.15 && t < 4.5; N.position.set(...c); N.scale.set(z, z, 1); N.rotation.x = -0.1 - peek * 0.25; r.page.forEach((p, i) => { p.rotation.y = (i ? 1 : -1) * -a; });
      const e = Math.cos(a) * W * z, ez = c[2] - Math.sin(a) * W * z, squeeze = t > 4.4 && t < 5 ? Math.abs(Math.sin((t - 4.4) * 16)) * 0.05 : 0, B = r.prop.ball, k = st(4.3, 4.6, t);
      const thr = path([[0, 0.16, 0.42, R + 0.42], [4.95, 0.16, 0.42, R + 0.42], [5.12, 0.6, 0.6, 0.5], [5.32, 0.8, 1.45, 0.1], [5.6, 0.95, 1.2, 0.35], [6.6, 0.5, 0, 0.3]], t), up = st(4.95, 5.12, t), q = t - 5.32;
      r.R.fist(k > 0.5 && t < 5.32 ? 0.55 : 0.25); r.L.fist(k > 0.5 && t < 5.1 ? 0.55 : 0.25);
      r.R.reach(up > 0 ? thr : mix([e + 0.03, c[1] - 0.04, ez + 0.09], [0.17 + squeeze, 0.42, R + 0.42], k), mix(mix([-0.75, 0.6, -0.05], [-0.15, 0.9, 0.35], k), [0.1, 1, q > 0 ? 0.5 : -0.3], up), mix(mix([0, 0, -1], [-1, -0.1, 0], k), [-0.4, 0.1, -0.9], up), s, [0.45, -0.35, 0.25]);
      r.L.reach(mix(mix([-e - 0.03, c[1] - 0.04, ez + 0.09], [-0.17 - squeeze, 0.42, R + 0.42], k), [-0.47, -0.38, 0.28], up), mix(mix([0.75, 0.6, -0.05], [0.15, 0.9, 0.35], k), [0.8, -0.45, 0.15], up), mix(mix([0, 0, -1], [1, -0.1, 0], k), [0.2, 0, -1], up), s, [0.5, -0.3, 0.2]);
      B.visible = t > 4.36 && q < 0.75; B.scale.setScalar(0.75 + 0.5 * (1 - st(4.4, 4.95, t)) - squeeze * 2); B.rotation.set(t * 3 * (q < 0 ? 0.3 : 4), t * 2, 0); if (q < 0) B.position.set(up > 0 ? thr[0] - 0.12 * (1 - up) : 0, up > 0 ? thr[1] + 0.02 + up * 0.14 : 0.44, up > 0 ? thr[2] - up * 0.04 : R + 0.43); else { B.position.set(0.85 + q * 2.6, 1.6 + q * 3.4 - q * q * 9, 0.05 - q * 2); B.scale.setScalar(Math.max(0.1, 0.8 - q * 0.5)); }
      const no = t > 3.45 && t < 4.05 ? Math.sin((t - 3.45) * 21) * 0.07 : 0; r.lean(-0.03 + peek * 0.13 - bump(5.0, 5.12, 5.2, 5.4, t) * 0.08, no + Math.sin(t * 1.3) * 0.02 - bump(5.1, 5.3, 5.4, 5.8, t) * 0.08); } },
  { id: 'map', name: 'Scenic Route', price: 280, len: 7.2, note: 'We are here. Probably.', cue: [[0.15, 'paper', 0.6], [2.1, 'paper', 0.45], [6.3, 'crumple', 0.4]],
    play(t, r) {
      const s = inout(t, 7.2), M = r.prop.map, b = 1.4 - st(0.15, 0.75, t) * 1.2 + st(6.25, 6.7, t) * 1.15, W = 0.6 * Math.cos(b), H = 0.4, D = Math.PI / 6;
      // hand over hand: three pulls of 60 degrees, with a new grip in between
      let ro = 0, fi = 0, off = 0; const u = t - 2.05; if (u > 0 && u < 1.64) { if (u < 0.14) { const k = u / 0.14; fi = -D * k; off = Math.sin(k * Math.PI); } else { const j = Math.min(2, Math.floor((u - 0.14) / 0.5)), v = u - 0.14 - j * 0.5; ro = j * 2 * D; if (v < 0.36) { const k = st(0, 0.36, v); ro += k * 2 * D; fi = -D + k * 2 * D; } else { const k = Math.min(1, (v - 0.36) / 0.14); ro += 2 * D; fi = D - k * D * (j < 2 ? 2 : 1); off = Math.sin(k * Math.PI); } } } else if (u > 0) ro = Math.PI;
      const lost = bump(4.45, 4.8, 6.0, 6.3, t), c = [0, 0.42 + Math.sin(t * 1.9) * 0.012, R + 0.5], tilt = lost * -0.13; M.visible = t > 0.15 && t < 6.75; M.position.set(...c); M.rotation.set(-0.06, 0, ro + tilt); r.fold.forEach((p, i) => { p.position.x = (i - 1.5) * 0.3 * Math.cos(b); p.rotation.y = (i % 2 ? 1 : -1) * b; });
      const at = f => { const y = f - ro, d = Math.min(W / Math.max(0.01, Math.abs(Math.cos(y))), H / Math.max(0.01, Math.abs(Math.sin(y)))) + off * 0.1; return [Math.cos(f + tilt) * d, c[1] + Math.sin(f + tilt) * d, c[2] + 0.08 + off * 0.1]; }, l = at(fi + Math.PI), g = at(fi);
      r.L.fist(0.25); r.L.reach([l[0] - 0.02, l[1] - 0.03, l[2]], [Math.cos(fi), Math.sin(fi) + 0.5, -0.05], [0, 0, -1], s, [0.5, -0.35, 0.2]);
      r.R.fist(0.25 + lost * 0.2); r.R.reach(mix([g[0] + 0.02, g[1] - 0.03, g[2]], [0.42, 1.3 + Math.sin(t * 17) * 0.035 * lost, 0.2], lost), mix([-Math.cos(fi), -Math.sin(fi) + 0.5, -0.05], [-0.55, 0.85, -0.1], lost), mix([0, 0, -1], [-0.85, -0.5, -0.2], lost), s, [0.5 + lost * 0.35, -0.35 + lost * 0.3, 0.2]);
      const Q = r.prop.what; Q.visible = lost > 0.3 && t < 6.2; Q.position.set(-0.62, 1.5 + Math.abs(Math.sin(t * 5)) * 0.08, 0.15); Q.scale.setScalar(Math.min(1, lost * 1.2)); Q.rotation.y = Math.sin(t * 2.2) * 0.5;
      r.lean(bump(0.9, 1.3, 1.7, 2.0, t) * 0.07 + bump(3.75, 4.0, 4.3, 4.5, t) * 0.12, Math.sin(st(0.8, 2, t) * 6.283) * 0.08 + lost * 0.1); } },
  { id: 'pushups', name: 'Leg Day', price: 450, len: 6.0, note: 'No legs. No floor. No excuses.', cue: [[1.05, 'exhale', 0.35], [1.7, 'exhale', 0.35], [2.35, 'exhale', 0.35], [3.05, 'exhale', 0.4], [3.75, 'exhale', 0.4], [4.75, 'exhale', 0.6]],
    play(t, r) {
      const k = st(0.05, 0.55, t) * (1 - st(5.4, 5.95, t)), one = bump(2.6, 2.8, 3.95, 4.15, t), C = (a, p) => 0.5 - 0.5 * Math.cos((t - a) / p * 6.283), d = t < 0.7 ? 0 : t < 2.65 ? C(0.7, 0.65) : t < 4.05 ? C(2.65, 0.7) : t < 5.3 ? st(4.05, 4.4, t) * (1 - st(4.5, 5.2, t)) : 0, hard = bump(4.4, 4.5, 5.0, 5.2, t) * Math.sin(t * 55) * 0.02;
      // the tail stays where it is, as feet do; the hands stay on a floor that is not there
      const th = (1.06 + d * 0.31) * k + hard, B = r.body, q = _Q.setFromAxisAngle(_e.set(0, 0, 1), -th).multiply(_Q2.setFromAxisAngle(UP, k * 1.32)); B.quaternion.copy(q); B.position.set(0, -1.45, 0).sub(_e.set(0, -1.45, 0).applyQuaternion(q)); B.position.y += 0.3 * k; _Q2.copy(q).invert();
      const at = (x, y, z) => _v3(_e.set(x, y, z).sub(B.position).applyQuaternion(_Q2)), to = (x, y, z) => _v3(_e.set(x, y, z).applyQuaternion(_Q2)), s = st(0.2, 0.55, t) * (1 - st(5.4, 5.7, t));
      r.R.fist(0); r.R.reach(at(1.5, -1.5, -0.42 + one * 0.34), to(1, 0, 0.1), to(0, -1, 0), s, [0.4, 0.1, 0.1], to(0.1, -1, 0));
      r.L.fist(one > 0.5 ? 1 : 0); r.L.reach(mix(at(1.42, -1.5, 0.52), [-0.52, -0.35, 0.1], one), mix(to(1, 0, -0.05), [0.8, -0.45, -0.1], one), mix(to(0, -1, 0), [0.3, 0.1, -1], one), s, mix([0.4, 0.1, 0.1], [0.7, 0.1, 0.05], one), mix(to(0.1, -1, 0), [0.8, -0.45, -0.1], one)); } },
  { id: 'violin', name: 'Tiny Violin', price: 600, len: 7.4, note: 'Just for you.', cue: [[0.7, 'violin', 0.6]],
    play(t, r) {
      const s = inout(t, 7.4), V = r.prop.violin, on = st(0.35, 0.7, t) * (1 - st(6.7, 7.0, t)), n = t - 0.7, T = [0, 0.6, 2.15, 2.9, 3.75, 4.6, 5.4, 6.1]; let i = 0; while (i < 6 && n > T[i + 1]) i++; const k = Math.max(0, Math.min(1, (n - T[i]) / (T[i + 1] - T[i]))), e = k * 0.85 + st(0, 1, k) * 0.15, vib = n > 0 && n < 6 ? Math.sin(t * 34) * 0.012 : 0;
      const sway = Math.sin(t * 1.25) * 0.09 * on, X = r.neck, U = r.top, b = [0.0, 0.66, R + 0.12]; V.visible = s > 0.35 && t < 7.1; V.position.set(...b); V.scale.setScalar(Math.min(1, s * 1.3)); const at = (x, y) => [b[0] + X.x * x + U.x * y, b[1] + X.y * x + U.y * y, b[2] + X.z * x + U.z * y];
      const F = [0.0, 0.05, 0.02, 0.07, 0.03, 0.06, 0.01][i], h = at(0.62 - F + vib, -0.05); r.R.fist(0.45 + 0.2 * (i % 2)); r.R.reach([h[0] + 0.07, h[1] - 0.09, h[2] + 0.05], [-0.25, 1, 0.05], [-0.75, 0.1, -0.65], s, [0.5, -0.55, 0.3]);
      // the bow: down on one note, up on the next
      const g = 0.2 + (i % 2 ? 1 - e : e) * 0.5, m = at(0.24, 0.085), w = r.bow, p = [m[0] - w.x * g, m[1] - w.y * g, m[2] - w.z * g], up = 1 - on, bo = r.prop.bow; bo.visible = V.visible; bo.position.set(p[0] - up * 0.2, p[1] - up * 0.3, p[2] + up * 0.1); bo.scale.copy(V.scale);
      r.L.fist(0.75); r.L.reach([p[0] - up * 0.2 - 0.02, p[1] - up * 0.3 + 0.0, p[2] + up * 0.1 + 0.07], [0.62, 0.5, -0.25], [0.35, -0.2, -0.9], s, [0.55, -0.15, 0.35]);
      const tr = r.prop.tear, z = ((t - 2.2) % 1.9) / 1.9; tr.visible = t > 2.2 && t < 6.6; tr.position.set(-0.17, 0.98 - z * z * 0.95, R - 0.01 + (r.skin.fat ? 0.02 : 0)); tr.scale.set(1, 1.35 + z * 0.4, 0.6).multiplyScalar(Math.min(1, z * 5));
      r.lean(-0.04 + bump(6.75, 7.0, 7.1, 7.38, t) * 0.2, sway - 0.04 * on); } },
];
export const emoteById = id => EMOTES.find(e => e.id === id);

export class Missile {
  constructor(scene, hooks = {}) {
    this.hooks = hooks; this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body); scene.add(this.root); this.X = new THREE.Vector3(1, 0, 0);
    const p = this.pivot = this.body; this.hull = new THREE.Group(); p.add(this.hull);
    this.nozzle = mesh(cyl(0.2, 0.3, 0.3, 10), mat('#1a1918'), 0, -1.42, 0); p.add(this.nozzle);
    this.finMat = mat('#8b8781', { emissive: '#ffd21a', emissiveIntensity: 0 }); this.fins = new THREE.Group(); p.add(this.fins);
    for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.rotation.y = i * Math.PI / 2 + Math.PI / 4; g.add(mesh(box(0.09, 0.66, 0.44), this.finMat, 0, -1.12, 0.5)); this.fins.add(g); }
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
    // newspaper: two pages hinged at the fold, and the ball it ends as
    const pic = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return new THREE.MeshLambertMaterial({ map: tex(c), side: THREE.DoubleSide, emissive: '#3a3832' }); }, news = pic(96, 60, g => {
      fill(g, '#e9e4d4', 0, 0, 96, 60); fill(g, '#cfc9b8', 47, 0, 2, 60); g.fillStyle = '#1b1916'; g.textAlign = 'center'; g.font = '900 13px Impact, "Arial Black", sans-serif'; g.fillText('TANK SAD', 72, 13, 43); fill(g, '#1b1916', 51, 16, 42, 1); fill(g, '#8f8a7c', 52, 19, 22, 17); fill(g, '#5d6a3c', 56, 28, 14, 5); fill(g, '#5d6a3c', 59, 25, 7, 3); fill(g, '#1b1916', 65, 26, 8, 1); fill(g, '#2a2723', 55, 33, 16, 2);
      for (let i = 0; i < 9; i++) fill(g, '#8b867a', 77, 19 + i * 2, 15 - i % 3 * 2, 1); for (let i = 0; i < 9; i++) { fill(g, '#8b867a', 52, 39 + i * 2, 18 - i % 4, 1); fill(g, '#8b867a', 73, 39 + i * 2, 19 - i % 3 * 2, 1); } fill(g, '#1b1916', 4, 5, 26, 3); for (let i = 0; i < 12; i++) { fill(g, '#8b867a', 4, 11 + i * 2, 17 - i % 3 * 2, 1); fill(g, '#8b867a', 25, 11 + i * 2, 17 - i % 4, 1); } fill(g, '#b3261e', 4, 38, 39, 18); g.fillStyle = '#ffe54a'; g.font = '900 12px Impact, "Arial Black", sans-serif'; g.fillText('SALE', 23, 51, 32); });
    const nw = a('news', new THREE.Group()), part = (w, h, u0, u1, m) => { const p = new THREE.PlaneGeometry(w, h), v = p.attributes.uv; for (let i = 0; i < v.count; i++) v.setX(i, u0 + v.getX(i) * (u1 - u0)); return mesh(p, m); }; this.page = [0, 1].map(i => { const h = new THREE.Group(), p = part(0.62, 0.8, i / 2, i / 2 + 0.5, news); p.position.x = i ? 0.31 : -0.31; h.add(p); nw.add(h); return h; });
    const bg = new THREE.IcosahedronGeometry(0.17, 1), bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), k = 1 + Math.sin(x * 61 + y * 37 + z * 83) * 0.16; bp.setXYZ(i, x * k, y * k, z * k); } bg.computeVertexNormals(); a('ball', mesh(bg, mat('#ddd7c6', { emissive: '#33302a', flatShading: true })));
    // road map in four folds, up side marked
    const mp = pic(96, 64, g => { fill(g, '#cfe0a8', 0, 0, 96, 64); fill(g, '#8fc3e8', 0, 40, 96, 9); fill(g, '#8fc3e8', 60, 44, 36, 12); fill(g, '#9cc47a', 6, 6, 20, 14); fill(g, '#9cc47a', 66, 8, 22, 18); g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 30); g.lineTo(34, 26); g.lineTo(52, 34); g.lineTo(96, 30); g.moveTo(40, 0); g.lineTo(34, 26); g.lineTo(44, 64); g.stroke(); g.strokeStyle = '#e0342a'; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(10, 56); g.lineTo(30, 32); g.lineTo(52, 34); g.lineTo(74, 16); g.stroke(); g.setLineDash([]); g.lineWidth = 3; g.beginPath(); g.moveTo(70, 10); g.lineTo(80, 21); g.moveTo(80, 10); g.lineTo(70, 21); g.stroke(); g.fillStyle = '#1b1916'; g.font = '900 14px Impact, "Arial Black", sans-serif'; g.fillText('N', 5, 17); fill(g, '#1b1916', 17, 8, 2, 9); fill(g, '#1b1916', 15, 9, 6, 2); for (const x of [23, 47, 71]) fill(g, 'rgba(60,60,40,.35)', x, 0, 1, 64); });
    const mg = a('map', new THREE.Group()); this.fold = [0, 1, 2, 3].map(i => { const p = part(0.3, 0.8, i / 4, (i + 1) / 4, mp); mg.add(p); return p; });
    const wq = a('what', new THREE.Group()), wm = new THREE.MeshBasicMaterial({ color: '#ffd23c' }); ['.##.', '#..#', '...#', '..#.', '..#.', '....', '..#.'].forEach((q, y) => [...q].forEach((c, x) => { if (c === '#') wq.add(mesh(box(0.075, 0.075, 0.075), wm, (x - 1.7) * 0.075, (3 - y) * 0.075, 0)); }));
    // tiny violin: neck along +x, strings towards +y; the bow runs along +y from the hand
    const vi = a('violin', new THREE.Group()), va = mat('#9a4a1c', { emissive: '#2a1005' }), v2 = new THREE.Shape(); v2.moveTo(0, 0.09); v2.bezierCurveTo(0, 0.15, 0.13, 0.15, 0.16, 0.085); v2.bezierCurveTo(0.18, 0.06, 0.22, 0.06, 0.235, 0.08); v2.bezierCurveTo(0.27, 0.125, 0.37, 0.11, 0.37, 0.03); v2.lineTo(0.37, -0.03); v2.bezierCurveTo(0.37, -0.11, 0.27, -0.125, 0.235, -0.08); v2.bezierCurveTo(0.22, -0.06, 0.18, -0.06, 0.16, -0.085); v2.bezierCurveTo(0.13, -0.15, 0, -0.15, 0, -0.09);
    vi.add(mesh(new THREE.ExtrudeGeometry(v2, { depth: 0.07, bevelEnabled: false, curveSegments: 4 }).rotateX(-Math.PI / 2).translate(0, -0.035, 0), va), mesh(box(0.42, 0.025, 0.045), dark, 0.42, 0.05, 0), mesh(box(0.3, 0.045, 0.04), va, 0.5, 0.02, 0), mesh(new THREE.TorusGeometry(0.03, 0.022, 5, 8), va, 0.68, 0.01, 0), mesh(box(0.012, 0.05, 0.08), cream, 0.17, 0.055, 0), mesh(box(0.11, 0.02, 0.05), dark, 0.06, 0.05, 0), mesh(box(0.07, 0.01, 0.1), dark, 0.03, 0.042, 0.06)); for (const z of [-0.012, 0.012]) vi.add(mesh(box(0.55, 0.006, 0.006), chrome, 0.38, 0.075, z)); for (const z of [-1, 1]) vi.add(mesh(box(0.08, 0.006, 0.014), dark, 0.19, 0.037, z * 0.055));
    this.neck = new THREE.Vector3(0.87, -0.06, 0.48).normalize(); this.top = new THREE.Vector3(-0.1, 0.72, 0.68).addScaledVector(this.neck, 0); this.top.addScaledVector(this.neck, -this.top.dot(this.neck)).normalize(); this.bow = new THREE.Vector3().crossVectors(this.top, this.neck).normalize(); vi.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(this.neck, this.top, new THREE.Vector3().crossVectors(this.neck, this.top)));
    const bw = a('bow', new THREE.Group()); bw.add(mesh(box(0.018, 0.92, 0.018), va, 0, 0.4, 0.045), mesh(box(0.012, 0.84, 0.012), cream, 0, 0.42, 0), mesh(box(0.025, 0.07, 0.05), dark, 0, 0.0, 0.02), mesh(box(0.02, 0.03, 0.06), va, 0, 0.85, 0.02)); bw.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(this.bow, this.top), this.bow, this.top)); a('tear', mesh(new THREE.SphereGeometry(0.05, 7, 6), new THREE.MeshBasicMaterial({ color: '#6cc4ff' })));
  }
  setSkin(id) {
    const s = skinById(id); this.skin = s; this.hull.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); }); this.hull.clear();
    const c = document.createElement('canvas'); c.width = 128; c.height = 192; s.paint(c.getContext('2d'), 128, 192); const n = s.sides || 12, em = s.glow || '#000000';
    const b = mesh(s.shape ? new THREE.LatheGeometry(s.shape.map(q => new THREE.Vector2(...q)), 16) : new THREE.CylinderGeometry(R, R, 2.42, n, 1, true), s.shine ? new THREE.MeshPhongMaterial({ map: tex(c), specular: '#a8a8b8', shininess: 26, emissive: em }) : new THREE.MeshLambertMaterial({ map: tex(c), emissive: em }), 0, s.shape ? 0 : -0.13, 0); b.rotation.y = Math.PI / 2; this.hull.add(b); // canvas x of about 0.75 faces the camera
    this.hull.add(mesh(new THREE.CircleGeometry(R, n).rotateX(Math.PI / 2), mat('#2a2826'), 0, -1.34, 0));
    if (s.shape) { const v = b.geometry.attributes.uv; for (let i = 0; i < v.count; i++) v.setY(i, (b.geometry.attributes.position.getY(i) + 1.36) / 3.02); this.hull.children[1].scale.setScalar(0.7); }
    else if (s.noseTip) { this.hull.add(mesh(new THREE.ConeGeometry(R, 0.78, n), mat(s.nose), 0, 1.47, 0), mesh(new THREE.ConeGeometry(0.115, 0.24, n), mat(s.noseTip), 0, 1.76, 0)); }
    else if (!s.flat) { const pts = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * R), Math.sin(a) * 0.62)); } this.hull.add(mesh(new THREE.LatheGeometry(pts, n), mat(s.nose, { emissive: em }), 0, 1.08, 0)); }
    s.extra?.(this.hull); this.finMat.color.set(s.fin); this.fins.visible = !s.box; this.arms.position.z = s.fat || 0; this.hat = this.hull.getObjectByName('hat'); this.blink = this.hull.getObjectByName('blink');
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
    this.glowK = 0; if (this.blink) this.blink.material.color.set((time || performance.now() / 1000) % 1.1 < 0.22 ? '#ff5a3c' : '#4a0f0a');
    if (this.emote) { const e = this.emote; this.lt = this.t; this.t += dt; while (this.ci < e.cue.length && this.t >= e.cue[this.ci][0]) { this.hooks.cue?.(e.cue[this.ci][1], e.cue[this.ci][2], e.id); this.ci++; } if (this.t >= e.len) { this.stop(); this.hooks.end?.(e); } else e.play(this.t, this); }
    if (this.hat) this.hat.visible = !this.prop.stetson.visible; // one hat at a time
  }
  tail(out) { return out.set(0, -1.6, 0).applyMatrix4(this.root.matrixWorld); }
  tips() { this.root.updateMatrixWorld(); return [[0.52, -1.4, 0.52], [-0.52, -1.4, -0.52]].map(p => new THREE.Vector3(...p).applyMatrix4(this.root.matrixWorld)); }
}
function tex(c) { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t; }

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
