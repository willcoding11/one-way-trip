// Pictures for the Android app, taken from the game's own models: icon layers, and the missile and tank of the update screen.
// Bundled and opened by tools/art.mjs, never part of the game.
import * as THREE from 'three';
import { Missile, makeTank } from '../src/missile.js';

const N = 108, INK = '#161514', V = (...a) => new THREE.Vector3(...a), cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const r = new THREE.WebGLRenderer({ alpha: true, antialias: false, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setClearColor(0, 0); r.toneMapping = THREE.NoToneMapping;
function light(s) { const sun = new THREE.DirectionalLight('#fff4dc', 3); sun.position.set(-3, 6, 7); s.add(sun, new THREE.HemisphereLight('#ffffff', '#77604a', 1.7)); return s; }
function stage() { const s = light(new THREE.Scene()), m = new Missile(s); m.stop(); return { s, m }; }
// w x h pixels of the scene, drawn at four times the size and thinned out, with hard edges
function shot(s, cam, w, h = w) {
  const k = 4; r.setSize(w * k, h * k, false); r.render(s, cam); const c = cv(w, h), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(r.domElement, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; g.putImageData(d, 0, 0); return c;
}
const tint = (c, col) => { const o = cv(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return o; };
function outline(c, n) { const o = cv(c.width, c.height), g = o.getContext('2d'), t = tint(c, INK); for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) if (x * x + y * y <= n * n + 1) g.drawImage(t, x, y); g.drawImage(c, 0, 0); return o; }
// flame in hard steps of colour, from the point a along d
function flame(g, a, d, len, wide, cols = ['#ee2e16', '#ff5a12', '#ff8412', '#ffd42a', '#fff6b0']) {
  const l = Math.hypot(...d), ux = d[0] / l, uy = d[1] / l, { width, height } = g.canvas;
  cols.forEach((c, i) => {
    const L = len * (1 - i * 0.18), W = wide * (1 - i * 0.17); g.fillStyle = c;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const px = x + 0.5 - a[0], py = y + 0.5 - a[1], t = (px * ux + py * uy) / L, q = (py * ux - px * uy) / W; if (t < -0.05 || t > 1) continue;
      const tooth = 0.72 + 0.28 * Math.abs((q * 1.5 + 10.25) % 1 * 2 - 1), w = t < 0.22 ? 0.72 + t * 1.27 : Math.pow(1 - (t - 0.22) / 0.78, 0.55); if (Math.abs(q) < w && t < tooth) g.fillRect(x, y, 1, 1);
    }
  });
}
function pose(m, dir, roll) { m.root.quaternion.setFromUnitVectors(V(0, 1, 0), V(...dir).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), roll)); m.root.updateMatrixWorld(true); }

const paintIt = (m, nose, body, fin) => { m.hull.traverse(o => { if (!o.material) return; o.material = o.material.clone(); if (o.material.map) o.material.color.set(body).multiplyScalar(1.75); else if (o.material.color.getHexString() === '454950') o.material.color.set(nose); }); m.finMat.color.set(fin); };
function icon({ dir, roll, cam: [z, fov, lx, ly], len, wide, bg, nose, fin, body, cols }) {
  const { s, m } = stage(), c = new THREE.PerspectiveCamera(fov, 1, 0.05, 100); c.position.set(lx, ly, z); c.updateMatrixWorld();
  paintIt(m, nose, body, fin);
  pose(m, dir, roll); const at = y => { const p = m.root.localToWorld(V(0, y, 0)).project(c); return [(p.x + 1) / 2 * N, (1 - p.y) / 2 * N]; };
  const pic = shot(s, c, N), a = at(-1.5), b = at(1.4), d = [a[0] - b[0], a[1] - b[1]], l = Math.hypot(...d);
  const f = cv(N); flame(f.getContext('2d'), a, d, len, wide, cols); const both = cv(N), g = both.getContext('2d'); g.drawImage(f, 0, 0); g.drawImage(outline(pic, 1), 0, 0);
  const back = cv(N); bg(back.getContext('2d'), [d[0] / l, d[1] / l]);
  const mono = cv(N), mg = mono.getContext('2d'); mg.drawImage(tint(f, '#fff'), 0, 0); mg.globalCompositeOperation = 'destination-out'; mg.drawImage(outline(pic, 2), 0, 0); mg.globalCompositeOperation = 'source-over'; mg.drawImage(tint(pic, '#fff'), 0, 0);
  return { front: outline(both, 2), back, mono };
}
const flat = (g, c) => { g.fillStyle = c; g.fillRect(0, 0, N, N); }, each = f => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) f(x, y); };
const ICONS = {
  a: icon({ dir: [1, 1, 0.55], roll: 0.5, cam: [7.7, 50, -0.14, -0.14], len: 62, wide: 13, nose: '#d8362c', body: '#ffffff', fin: '#d8362c', bg(g, u) { flat(g, '#ffe21a'); g.fillStyle = '#ffc21f'; each((x, y) => { const q = (y - 54) * u[0] - (x - 54) * u[1]; if (q > -43 && q < -31 || q > 24 && q < 30 || q > 36 && q < 52) g.fillRect(x, y, 1, 1); }); } }),
  b: icon({ dir: [0.75, 1, 1.5], roll: 0.3, cam: [5.9, 58, -0.25, -0.45], len: 66, wide: 20, nose: '#d8362c', body: '#fff6e4', fin: '#ffe21a', bg(g) { ['#1c3f8f', '#2557b8', '#2f74dc', '#4c9cf0', '#8fd0f2'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 22, N, 24); }); g.fillStyle = '#ffffff'; for (const q of [[4, 73, 34, 6], [12, 68, 18, 6], [70, 84, 38, 7], [80, 78, 18, 7], [18, 34, 18, 4]]) g.fillRect(...q); } }),
  c: icon({ dir: [1, 0.62, 0.7], roll: 0.8, cam: [6.7, 50, -0.45, -0.25], len: 64, wide: 16, nose: '#ffe21a', body: '#fff6e4', fin: '#ffe21a', cols: ['#ffb01c', '#ffd42a', '#ffe62e', '#fff6b0', '#ffffff'], bg(g) { flat(g, '#d8362c'); g.fillStyle = '#b3261e'; each((x, y) => { const a = Math.atan2(y - 74, x - 30) / Math.PI * 9 + 20; if (a % 1 < 0.5) g.fillRect(x, y, 1, 1); }); } })
};

const send = (name, c) => fetch('/save?name=' + name, { method: 'POST', body: c.toDataURL('image/png') });
const up = (c, k) => { const o = cv(c.width * k, c.height * k), g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, o.width, o.height); return o; };
function mask(I, px, round) { const o = cv(px), g = o.getContext('2d'); g.beginPath(); if (round) g.arc(px / 2, px / 2, px / 2, 0, 7); else g.roundRect(0, 0, px, px, px * 0.3); g.clip(); const S = px * 1.5, q = -(S - px) / 2; for (const l of [I.back, I.front]) g.drawImage(up(l, 4), q, q, S, S); return o; }
const sheet = cv(1180, 700), sg = sheet.getContext('2d'); sg.fillStyle = '#3b4a5c'; sg.fillRect(0, 0, 1180, 350); sg.fillStyle = '#e9e6df'; sg.fillRect(0, 350, 1180, 350);
let x = 20;
for (const [k, I] of Object.entries(ICONS)) {
  for (const [n, c] of Object.entries(I)) await send(`icon-${k}-${n}`, up(c, 4)); await send(`icon-${k}`, mask(I, 432, false));
  for (const y of [15, 365]) { sg.drawImage(mask(I, 192, false), x, y); sg.drawImage(mask(I, 144, true), x + 205, y); sg.drawImage(mask(I, 72, false), x + 205, y + 160); sg.drawImage(mask(I, 48, true), x + 290, y + 160); sg.save(); sg.beginPath(); sg.arc(x + 60, y + 262, 56, 0, 7); sg.fillStyle = '#26324a'; sg.fill(); sg.clip(); sg.drawImage(tint(up(I.mono, 4), '#b8ccff'), x - 24, y + 178, 168, 168); sg.restore(); }
  x += 385;
}
await send('sheet', sheet);
// side views for the update screen
{ const { s, m } = stage(), c = new THREE.OrthographicCamera(-2.2, 2.2, 0.85, -0.85, 0.1, 50); c.position.set(0, 0, 10); pose(m, [1, 0, 0], 0.9); paintIt(m, '#d8362c', '#ffffff', '#d8362c'); await send('missile', outline(shot(s, c, 88, 34), 1)); }
{ const s = light(new THREE.Scene()), t = makeTank(); s.add(t, new THREE.AmbientLight('#ffffff', 3)); const b = new THREE.Box3().setFromObject(t), z = b.getSize(V()), q = b.getCenter(V()), side = z.z > z.x, L = Math.max(z.x, z.z) * 1.06, H = Math.round(100 * z.y * 1.12 / L), c = new THREE.OrthographicCamera(-L / 2, L / 2, z.y * 0.56, -z.y * 0.56, 0.1, 100); c.position.copy(q).add(side ? V(40, 0, 0) : V(0, 0, 40)); c.lookAt(q); await send('tank', outline(shot(s, c, 100, H), 1)); }
document.body.append(sheet, 'done');
