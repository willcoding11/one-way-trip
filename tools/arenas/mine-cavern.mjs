// The Old Mine: one gigantic hall and six chambers around, above and below it, every one with a light of its own and at least three ways out.
// Hall in the middle with a chasm and a shaft in its floor. North-east crystals, north-west the mill, west a lake, south timber, south-east the pillars, below the shaft the deep.
import { fbm, noise3, clamp, smooth, lerp, smin, smax, sdCap } from '../kit.mjs';
import { rng } from '../levels.mjs';
import { arena } from '../arenakit.mjs';
import { bake } from '../cavebake.mjs';
import { moverBoxes } from '../../src/movers.js';
import { sampleRoute } from '../../src/route.js';

// materials of this map, drawn by src/looks/mine-cavern.js. The tint says which of the colours below
const GLOWS = 35, CRYSTAL = 36, TIMBER = 37, IRON = 38, SHROOM = 39;
export const HUE = [[1, 0.86, 0.6], [0.66, 0.36, 1], [0.12, 0.78, 1], [1, 0.52, 0.12], [1, 0.2, 0.12], [0.3, 1, 0.26], [0.8, 0.92, 1], [1, 0.72, 0.3]]; // hall, crystals, lake, timber, mill, deep, pillars, lamps
// middle, half its size, floor
export const ROOM = [
  { c: [0, 45, 0], r: [250, 190, 235], y: 0 },
  { c: [390, 62, -330], r: [140, 112, 132], y: -5 },
  { c: [-450, -95, 70], r: [172, 108, 182], y: -190 },
  { c: [-60, 58, 430], r: [172, 120, 118], y: -20 },
  { c: [-330, 48, -380], r: [150, 112, 130], y: -20 },
  { c: [170, -300, -20], r: [165, 78, 165], y: -345 },
  { c: [400, 172, 190], r: [148, 108, 162], y: 100 }
];
const SHAFT = [150, -30];
// from, to, radius, points. Loops everywhere: every room has three ways out or more
export const WAY = [
  [0, 1, 21, [[165, 50, -140], [250, 72, -215], [325, 62, -285]]],
  [0, 4, 21, [[-140, 55, -155], [-212, 72, -240], [-275, 50, -320]]],
  [0, 3, 23, [[-28, 36, 185], [-52, 52, 270], [-60, 45, 350]]],
  [0, 6, 21, [[180, 88, 100], [255, 125, 150], [325, 145, 178]]],
  [0, 2, 23, [[-190, -48, -30], [-275, -68, -8], [-345, -92, 35]]],
  [0, 5, 44, [[150, 10, -30], [150, -130, -30], [160, -290, -25]]],
  [1, 6, 18, [[435, 85, -245], [492, 122, -140], [488, 160, -20], [440, 168, 75]]],
  [1, 4, 19, [[320, 66, -385], [190, 108, -458], [30, 92, -478], [-125, 62, -462], [-230, 45, -415]]],
  [4, 2, 19, [[-385, 25, -300], [-455, -8, -205], [-462, -62, -70]]],
  [2, 5, 19, [[-385, -108, 160], [-292, -116, 208], [-190, -178, 208], [-85, -262, 150], [55, -298, 45]]],
  [2, 3, 19, [[-400, -66, 205], [-330, -28, 320], [-200, 22, 405]]],
  [3, 6, 19, [[70, 62, 455], [205, 95, 482], [330, 132, 415], [385, 148, 310]]],
  [3, 5, 19, [[15, 4, 410], [130, -88, 385], [235, -190, 290], [225, -278, 110]]],
  [5, 1, 19, [[255, -290, -110], [370, -225, -170], [468, -120, -235], [478, -45, -315], [440, 22, -345]]],
  [4, 4, 14, [[-425, 18, -405], [-492, 20, -440], [-478, 20, -508], [-405, 18, -524], [-350, 18, -475]]]
];
const SEG = WAY.flatMap(([, , r, p], w) => { const s = sampleRoute(p.map(q => [...q, 0]), 12); return s.slice(1).map((b, i) => ({ a: s[i], b, r, w })); });
const room = (o, p) => {
  const x = Math.abs(p[0] - o.c[0]) / o.r[0], y = Math.abs(p[1] - o.c[1]) / o.r[1], z = Math.abs(p[2] - o.c[2]) / o.r[2], e = 2.5;
  return smax((Math.pow(Math.pow(x, e) + Math.pow(y, e) + Math.pow(z, e), 1 / e) - 1) * Math.min(...o.r), o.y - p[1], 10);
};
const chasm = p => smax(Math.max(Math.abs(p[2] + 30 + Math.sin(p[0] * 0.021) * 12) - 38 - (p[1] + 85) * 0.08, Math.abs(p[0] + 35) - 190), Math.max(-85 - p[1], p[1] - 30), 8);
const flue = p => Math.max(Math.hypot(p[0] - 10, p[2] - 95) - 27, 180 - p[1], p[1] - 282); // daylight falls through here

const near = (c, x, z) => c.near ??= SEG.filter(s => Math.min(s.a[0], s.b[0]) - x < s.r + 45 && x - Math.max(s.a[0], s.b[0]) < s.r + 45 && Math.min(s.a[2], s.b[2]) - z < s.r + 45 && z - Math.max(s.a[2], s.b[2]) < s.r + 45);
// the empty space: negative inside
function space(p, c) {
  let d = 1e3, k = 1, fl = 0; for (const o of ROOM) { const s = room(o, p); if (s < d) { d = s; fl = smooth(16, 5, p[1] - o.y); } }
  d = Math.min(d, chasm(p), flue(p)); let t = 1e3; for (const s of near(c, p[0], p[2])) t = Math.min(t, sdCap(p, s.a, s.b, s.r)); if (t < d) { k = 0.3; fl = 0; }
  d = smin(d, t, 12); if (Math.abs(d) > 36) return d;
  const n = fbm(p[0] * 0.019, p[1] * 0.024, p[2] * 0.019, 3) * 24 + noise3(p[0] * 0.07, p[1] * 0.06, p[2] * 0.07) * 3.4 + Math.sin(p[1] * 0.17 + noise3(p[0] * 0.02, 3, p[2] * 0.02) * 3) * 2.4;
  return d + n * k * (1 - 0.88 * fl);
}
// which part of the cave: 0 to 6 the rooms, from 7 the ways
const zone = p => { let b = 1e9, z = 0; ROOM.forEach((o, i) => { const s = room(o, p) - 6; if (s < b) { b = s; z = i; } }); const q = Math.min(chasm(p), flue(p)); if (q < b) { b = q; z = 0; } for (const s of SEG) { const e = sdCap(p, s.a, s.b, s.r); if (e < b) { b = e; z = 7 + s.w; } } return z; };

arena('mine-cavern', {
  name: 'The Old Mine', mid: 40, cell: 5, simplify: 0.6, y0: -372, y1: 306, cut: 95, chunk: 160,
  box: [[-668, -420, -580], [596, 340, 592]],
  sky: { top: '#2b3440', mid: '#3a4550', low: '#4b5560', haze: '#5a5f66', fog: 620, sun: [0.35, 1, 0.45], light: '#fff4e0', power: 0.7, amb: '#ffffff', ground: '#8a8078', ambP: 1.6, grass: '#9a8a70', grass2: '#a8977a', rock: '#8d8378', drip: '#b0a698', dirt: '#8a7050', stone: '#a39c92', water: '#0a4a5c', water2: '#2a93a4', grid: 0.16, snow: 900, green: 0, calm: 1 },
  terrain: (p, c) => -space(p, c)
}, (L, { ring, gap, start, target, floor }) => {
  const R = rng(7), LIGHT = [], tint = (hue, f) => { const a = L.m.length; f(); for (let i = a; i < L.m.length; i += 4) L.m[i + 1] = hue; }, mul = (a, k) => a.map(v => v * k);
  const light = (p, hue, pw = 1, r = 45) => LIGHT.push([p, HUE[hue], pw, r]), add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), fl = (x, y, z) => floor(x, y, z);
  const nrm = a => mul(a, 1 / (Math.hypot(...a) || 1)), roof = (x, y, z) => { while (L.inside([x, y, z]) > 0 && y < L.max[1]) y += 0.5; return y; };

  // ---- rock: columns from floor to roof, stalactites, islands
  const column = (x, z, y0, y1, r, k = 7) => L.root([[x, y0, z, r * 1.7], [x + 3, lerp(y0, y1, 0.3), z - 2, r], [x - 2, lerp(y0, y1, 0.65), z + 3, r * 0.85], [x, y1, z, r * 1.9]], r, k, 3);
  const drop = (x, z, y1, l, r) => L.root([[x, y1 + 8, z, r * 1.5], [x, y1 - l * 0.35, z, r * 0.75], [x + 1, y1 - l, z, 0.8]], r, 6, 1.4), rise = (x, z, y, l, r) => L.root([[x, y - 6, z, r * 1.4], [x, y + l * 0.4, z, r * 0.7], [x, y + l, z, 1]], r, 6, 1.4);
  for (const [x, z, r] of [[-165, 95, 17], [-45, -150, 16], [70, -165, 11], [-150, -100, 12], [165, 95, 12], [95, 60, 9]]) column(x, z, -6, 225, r); // hall
  for (const [x, z, l, r] of [[-70, 20, 78, 13], [-105, -20, 52, 9], [60, -60, 95, 14], [100, -10, 48, 8], [20, -110, 66, 10], [-30, -50, 58, 9], [-95, 60, 40, 7], [-10, 150, 44, 8], [70, 130, 52, 8], [115, -95, 60, 9], [-125, -70, 70, 10]]) drop(x, z, 200 - Math.hypot(x, z) * 0.16, l, r);
  for (const [x, z, h, r] of [[-120, 140, 34, 10], [60, -125, 26, 8], [-95, -120, 22, 7], [110, 140, 24, 8]]) rise(x, z, 0, h, r);
  L.cap([-215, 40, 40], [-130, 78, 125], 7, 6); L.cap([40, 120, -190], [130, 105, -140], 7, 6); // natural arches
  for (const [x, z, l, r] of [[-450, 10, 70, 13], [-520, 60, 58, 10], [-390, 90, 62, 10], [-470, 140, 48, 8], [-410, 20, 40, 7], [-540, 130, 44, 8], [-500, -20, 50, 9]]) drop(x, z, 8, l, r); // lake
  L.root([[-505, -195, 55, 26], [-505, -148, 55, 20], [-502, -138, 54, 12]], 20, 6, 3); L.root([[-385, -195, 150, 24], [-385, -146, 150, 19]], 19, 6, 3); L.root([[-560, -195, 20, 15], [-548, -110, 30, 9], [-505, -84, 60, 8], [-470, -112, 98, 9], [-462, -195, 104, 15]], 10, 6, 3);
  for (const [x, z, r] of [[95, -90, 13], [255, -70, 14], [235, 60, 15], [90, 65, 13], [170, 95, 10], [285, -100, 11]]) column(x, z, -350, -225, r); // deep
  for (const [x, z, l, r] of [[130, 30, 34, 7], [205, 10, 30, 7], [200, -60, 36, 7]]) drop(x, z, -232, l, r);
  [[345, 95], [380, 130], [425, 110], [465, 135], [330, 165], [372, 185], [418, 172], [462, 195], [500, 175], [345, 225], [392, 240], [440, 238], [482, 250], [365, 280], [415, 295], [455, 300], [300, 200], [515, 225]].forEach(([x, z], i) => i % 5 === 3 ? rise(x, z, 100, 62 + i * 2, 9) : column(x, z, 94, 282, 5.5 + (i * 7 % 5)));
  for (const [x, z, r] of [[-250, -310, 13], [-400, -440, 12]]) column(x, z, -25, 160, r); // mill
  for (const [x, z, l, r] of [[-60, 380, 44, 8], [20, 430, 52, 9], [-130, 450, 56, 9], [-160, 400, 40, 7]]) drop(x, z, 172, l, r); // timber
  for (const [x, z, l, r] of [[380, -300, 40, 8], [430, -350, 46, 9], [340, -350, 38, 7]]) drop(x, z, 165, l, r);
  // hidden pockets: behind the waterfall, halfway down the shaft, over the hall
  L.bore([[-470, -118, 225], [-470, -120, 262], [-466, -120, 288]], 15, 4, 0, 1.5); L.bore([[120, -150, -30], [84, -152, -34], [62, -150, -52]], 14, 4, 0, 1.5); L.bore([[195, -205, -30], [232, -208, -28]], 13, 4, 0, 1.5);
  L.bore([[-120, 170, -110], [-165, 186, -140], [-196, 180, -120], [-215, 150, -80], [-190, 120, -40]], 13, 4, 0, 1.5);
  L.water(-146, [-650, -130, -274, 275], 7);
  L.buildTerrain();

  // ---- building blocks
  const beam = (a, b, w, h = w, m = TIMBER) => L.beam(a, b, w, h, m), glow = (hue, f) => tint(hue, f);
  const lamp = (p, hue = 7, pw = 0.9, r = 34) => { glow(hue, () => L.box(p, [1.6, 2.2, 1.6], 0, GLOWS)); L.box([p[0], p[1] + 1.5, p[2]], [2.4, 0.6, 2.4], 0, IRON); light(p, hue, pw, r); };
  const hoop = (c, n, r, hue, t = 1.6, k = 16) => glow(hue, () => ring(c, n, r, GLOWS, { pay: false, t, k }));
  // two legs down to the rock with crosses between, and a cap
  const trestle = (x, y, z, yaw, w = 8) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), g = Math.max(fl(x, y - 3, z), -147), h = y - g; if (h < 3) return; const P = (o, q) => [x + c * o, q, z - s * o], foot = w / 2 + h * 0.09;
    for (const e of [-1, 1]) beam(P(e * w / 2, y), P(e * foot, g - 2), 1.5); const n = Math.max(1, Math.round(h / 22)), W = q => lerp(foot, w / 2, (q - g) / h);
    for (let i = 0; i < n; i++) { const a = g + h * i / n, b = g + h * (i + 1) / n; beam(P(-W(b), b - 1), P(W(b), b - 1), 1.1); beam(P(-W(a), a), P(W(b), b), 0.7); if (i % 2 === 0) beam(P(W(a), a), P(-W(b), b), 0.7); }
  };
  // rails on planks. posts: legs every so many metres where it runs free
  const track = (pts, { posts = 34, w = 8, rails = true } = {}) => {
    const s = sampleRoute(pts.map(p => [p[0], p[1], p[2], 0]), 9); L.deck(s.map(p => p.slice(0, 3)), { w, th: 1, rail: false, kerb: false, side: TIMBER, bed: TIMBER }); let l = posts / 2;
    for (let i = 0; i < s.length - 1; i++) {
      const a = s[i].slice(0, 3), b = s[i + 1].slice(0, 3), d = nrm([b[0] - a[0], 0, b[2] - a[2]]), r = [-d[2], 0, d[0]], yaw = Math.atan2(d[0], d[2]); if (rails) for (const e of [-1, 1]) beam(add(add(a, r, e * 2), [0, 0.35, 0]), add(add(b, r, e * 2), [0, 0.35, 0]), 0.45, 0.6, IRON);
      for (const k of [0.25, 0.75]) { const p = add(a, [b[0] - a[0], b[1] - a[1], b[2] - a[2]], k); L.box([p[0], p[1] - 0.1, p[2]], [w + 1.4, 0.7, 1.2], yaw, 8); }
      if (posts && (l += s[i + 1].s - s[i].s) > posts) { l = 0; trestle(a[0], a[1] - 1, a[2], yaw); }
    } return s;
  };
  // a pit frame in a way, with a lamp on its cap
  const frame = (p, d, r, hue) => { const n = nrm([d[0], 0, d[2]]), q = [-n[2], 0, n[0]], w = r * 0.74, h = r * 0.62, A = add(add(p, q, -w), [0, h, 0]), B = add(add(p, q, w), [0, h, 0]); beam(add(A, [0, 2, 0]), add(add(p, q, -w * 1.08), [0, -r * 0.8, 0]), 2); beam(add(B, [0, 2, 0]), add(add(p, q, w * 1.08), [0, -r * 0.8, 0]), 2); beam(add(A, q, -3), add(B, q, 3), 2.2); lamp(add(p, [0, h - 2.6, 0]), hue, 1, r * 1.9); };
  // a tank's place: planks with an edge in the colour of how hard it is
  const PAL = [0, 5, 7, 4], stage = (c, lv, s = 13, h = 2, yaw = 0) => { L.box([c[0], c[1] - h / 2, c[2]], [s, h, s], yaw, TIMBER); glow(PAL[lv], () => L.box([c[0], c[1] - Math.min(h / 2, 1), c[2]], [s + 1, 0.8, s + 1], yaw, GLOWS)); light([c[0], c[1] + 9, c[2]], PAL[lv], 0.5, 22); };
  const tank = (name, x, y, z, yaw, lv, o = {}, up = 1.5, s = 13) => { const g = fl(x, y, z) + up; stage([x, g, z], lv, s, up + 5, yaw); target(name, [x, g + 1.28, z], yaw, lv, o); return g; };

  // ---- ways: a glowing gate at both ends in the colour of the room behind, frames with lamps in between
  WAY.forEach(([from, to, r, pts], w) => {
    if (w === 5) return; const s = sampleRoute(pts.map(p => [...p, 0]), 6), T = s.at(-1).s, D = i => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)]; return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; }, P = i => s[i].slice(0, 3);
    if (from !== to) for (const [i, hue] of [[0, to], [s.length - 1, from]]) { let j = i; const q = i ? -1 : 1; while (L.inside(add(P(j), [0, r + 7, 0])) > 0 && j + q > 0 && j + q < s.length - 1 && Math.abs(j - i) < 11) j += q; hoop(P(j), D(j), r - 1.5, hue, 2); light(P(j), hue, 1.4, 34); if (r < 22) gap(P(j), D(j), r - 1.5); }
    for (let q = 44, i = 0; q < T - 38; q += 46) { while (s[i].s < q) i++; frame(P(i), D(i), r, from === to ? 4 : 7); }
  });

  const face = (x, z, tx, tz) => Math.atan2(x - tx, z - tz); // the yaw that looks from here to there

  // ---- hall
  start('Hall', 0, 128, 0, { y: Math.max(fl(0, 30, 128), 0) + 1.5, s: 46 });
  glow(0, () => L.box([10, 279, 95], [80, 3, 80], 0, GLOWS)); light([10, 262, 95], 0, 2.6, 80); light([10, 185, 95], 0, 1.7, 95); light([0, 90, 0], 0, 1.05, 130); light([-140, 60, 30], 0, 0.7, 70); light([120, 60, -120], 0, 0.7, 70); light([-60, 50, -140], 0, 0.7, 70);
  tank('Rim', 48, 25, 32, 0.2, 1); tank('Far side', -80, 25, -112, 0.6, 1, {}, 5);
  { // the railway over the chasm, and the broken bridge beside it
    track([[-122, 7, 60], [-122, 7, 20], [-122, 7, -90], [-122, 7, -130]], { posts: 26 }); L.movers.push({ type: 'slide', a: [-122, 10.4, 52], b: [-122, 10.4, -124], size: [6, 5, 9], period: 13, mat: IRON, look: 'cart' });
    const y = 5; for (const [a, b] of [[[28, y, 18], [28, y, -14]], [[28, y - 2, -52], [28, y, -88]]]) track([a, b], { posts: 0, rails: false }); trestle(28, y - 1, 12, 0); trestle(28, y - 1, -80, 0); beam([24, y, -14], [22, y - 9, -24], 1); beam([32, y, -14], [33, y - 6, -27], 1); beam([25, y - 2, -52], [26, y - 14, -42], 1); beam([31.5, y - 2, -52], [30, y - 8, -40], 1);
    target('Broken bridge', [28, y - 2 + 0.33 + 1.28, -58], 0, 2); glow(7, () => { L.box([23.6, y - 1.2, -58], [0.8, 1, 13], 0, GLOWS); L.box([32.4, y - 1.2, -58], [0.8, 1, 13], 0, GLOWS); }); gap([28, y - 4, -33], [1, 0, 0], 15);
    for (const x of [-180, -70, -20, 80]) { const z = -30 - Math.sin(x * 0.021) * 12, g = fl(x, -40, z); lamp([x, g + 9, z], 2, 1.1, 48); L.box([x, g + 3.5, z], [1.2, 9, 1.2], 0, TIMBER); }
    tank('Chasm floor', -48, -50, -24, 1.5, 2, { secret: 1 }, 2, 11);
  }
  { const [x, z] = SHAFT; // winding tower over the shaft, a cage that runs all the way
    const g = Math.max(...[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => fl(x + a * 46, 40, z + b * 46))); for (const a of [-1, 1]) for (const b of [-1, 1]) { beam([x + a * 48, fl(x + a * 48, 40, z + b * 48) - 3, z + b * 48], [x + a * 13, 92, z + b * 13], 3.2); beam([x + a * 36, g + 24, z + b * 36], [x - a * 36, g + 24, z + b * 36], 1.8); beam([x + a * 36, g + 24, z + b * 36], [x + a * 36, g + 24, z - b * 36], 1.8); beam([x + a * 24, 58, z + b * 24], [x - a * 24, 58, z + b * 24], 1.6); beam([x + a * 24, 58, z + b * 24], [x + a * 24, 58, z - b * 24], 1.6); }
    for (const b of [-1, 1]) L.box([x, 93, z + b * 13], [32, 3, 4], 0, TIMBER); for (const a of [-1, 1]) lamp([x + a * 13, 89, z], 7, 1.2, 45);
    L.movers.push({ type: 'spin', c: [x, 106, z], arms: 6, size: [13, 2, 3], r0: 0, speed: 1.2, yaw: 0, mat: IRON, look: 'wheel' }); for (const b of [-1, 1]) for (const a of [-1, 1]) beam([x + a * 9, 94, z + b * 6], [x, 106, z + b * 4], 1.4);
    for (let i = 0; i < 7; i++) { const y = -8 - i * 40, o = y < -130 ? (-130 - y) / 16 : 0; hoop([x + o, y, z + o / 2], [0, 1, 0], 38, i < 4 ? 0 : 5, 1.6, 20); light([x, y, z], i < 4 ? 0 : 5, 1.1, 52); }
    gap([x, -48, z], [0, 1, 0], 38); gap([x + 5, -208, z + 2], [0, 1, 0], 38);
    for (const [y, a] of [[-70, 0.4], [-110, 1.7], [-175, 0.9], [-232, 2.4]]) { const c = Math.cos(a), s = Math.sin(a); for (const o of [-13, 13]) beam([x + c * 50 - s * o, y, z + s * 50 + c * o], [x - c * 50 - s * o, y + 4, z - s * 50 + c * o], 2.4); gap([x, y + 2, z], [0, 1, 0], 12.5); }
    L.movers.push({ type: 'slide', a: [x + 24, 6, z + 14], b: [x + 24, -292, z + 14], size: [11, 13, 11], period: 26, mat: IRON, look: 'cage' });
    beam([x + 24, 60, z + 14], [x + 24, -318, z + 14], 0.4, 0.4, IRON); light([72, -146, -44], 7, 1, 30); light([228, -204, -28], 7, 1, 30);
    target('Side pocket', [66, fl(66, -150, -48) + 1.28, -48], -1.4, 3, { secret: 1 }); target('Lower ledge', [230, fl(230, -208, -28) + 1.28, -28], 1.5, 2, { secret: 1 });
  }
  target('Attic', [-196, fl(-196, 180, -120) + 1.28, -120], 0.8, 3, { secret: 1 }); lamp([-180, 190, -138], 6, 1, 34); hoop([-128, 172, -114], [-1, 0.3, -0.7], 11.5, 6, 1.2); hoop([-192, 124, -46], [0.5, -0.6, 0.7], 11.5, 6, 1.2);
  for (const [c, n, r, h] of [[[-60, 70, 70], [1, 0.2, -0.6], 11, 7], [[0, 105, -20], [1, 0, 0.3], 12, 0], [[95, 70, -150], [1, 0, 0.1], 9, 1], [[-150, -40, -36], [1, 0, 0], 12, 2], [[60, -45, -44], [1, 0, 0], 12, 2]]) { hoop(c, n, r, h); gap(c, n, r); }

  // ---- the long way round for the carts: hall, timber, pillars and back
  const under = (w, a = 0, b = 1) => { const [, , r, p] = WAY[w], s = sampleRoute(p.map(q => [...q, 0]), 20); return s.slice(Math.round(a * (s.length - 1)), Math.round(b * (s.length - 1)) + 1).map(q => [q[0], q[1] - r * 0.8, q[2]]); };
  const circuit = [...under(2, 0.15), [-55, 24, 385], [-20, 28, 425], [30, 38, 450], ...under(11, 0.1, 0.92), [372, 136, 270], [340, 134, 225], ...under(3, 0, 0.9).reverse(), [140, 66, 62], [70, 60, 6], [-20, 54, -14], [-88, 46, 30], [-92, 36, 96], [-60, 26, 150]];
  let ride; {
    const s = track([...circuit, circuit[0]], { posts: 36 }), P = s.map(p => p.slice(0, 3).map(v => +v.toFixed(1))); P[P.length - 1] = P[0];
    for (let i = 0; i < 4; i++) { if (i === 1) ride = L.movers.length; L.movers.push({ type: 'rail', pts: P, speed: 26, phase: i / 4, up: 3.4, arms: i === 1 ? 1 : 3, len: 11, size: [6.4, 5, 9], mat: IRON, look: 'cart' }); }
  }

  // ---- crystals
  const crystal = (b, d, l, r, hue) => { d = nrm(d); const m = add(b, d, l * 0.78), t = add(b, d, l); tint(hue, () => { L.cyl(add(b, d, -r * 1.5), m, r * 0.82, r, CRYSTAL, 6, false); L.cyl(m, t, r, 0.1, CRYSTAL, 6, false); }); light(add(b, d, l * 0.6), hue, 0.55, 24 + l * 0.3); };
  {
    const [cx, , cz] = ROOM[1].c; start('Crystals', 345, -262, face(345, -262, 392, -345), { y: fl(345, 30, -262) + 1.5, s: 26 });
    for (let i = 0; i < 30; i++) { const a = i * 2.399, q = 45 + (i * 37 % 76), x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q * 0.92; if (Math.hypot(x - 345, z + 262) < 40 || Math.hypot(x - 440, z + 345) < 34 || Math.hypot(x - 385, z + 330) < 22) continue; if (i % 3) crystal([x, fl(x, 40, z), z], [(R() - 0.5) * 0.9 - Math.cos(a) * 0.35, 1, (R() - 0.5) * 0.9 - Math.sin(a) * 0.35], 26 + R() * 44, 4 + R() * 4.5, i % 6 === 1 ? 2 : 1); else crystal([x, roof(x, 70, z), z], [(R() - 0.5) * 0.7, -1, (R() - 0.5) * 0.7], 24 + R() * 30, 3.5 + R() * 3.5, 1); }
    crystal([300, 8, -395], [0.75, 0.62, 0.25], 118, 9, 1); crystal([500, 10, -300], [-0.8, 0.6, -0.1], 108, 9, 2); // the two giants
    light([390, 95, -330], 1, 1.3, 90); light([390, 40, -300], 1, 0.8, 70); light([470, 40, -370], 2, 0.6, 45);
    tank('Crystal floor', 385, 30, -330, 0.5, 1); { const y = fl(452, 40, -400); L.cyl([452, y - 4, -400], [452, y + 46, -400], 7, 6, CRYSTAL, 6); stage([452, y + 48, -400], 2, 11, 2); target('Pedestal', [452, y + 49.28, -400], 0.6, 2); }
    for (const [c, n, r] of [[[398, 102, -378], [1, 0, -0.3], 9], [[425, 70, -290], [-0.6, 0.2, -1], 8], [[330, 80, -330], [0.2, 0.1, 1], 7]]) { hoop(c, n, r, 2, 1.2); gap(c, n, r); }
  }
  // ---- lake
  {
    start('Lake', -385, 150, face(-385, 150, -470, 40), { y: fl(-385, -115, 150) + 1.2, s: 22 }); light([-450, -60, 70], 2, 1.35, 105); light([-530, -90, 110], 2, 0.8, 60); light([-440, -100, -40], 2, 0.8, 60); light([-470, -112, 268], 7, 1, 32);
    tank('Island', -503, -115, 55, 1.2, 1, {}, 2); target('Behind the falls', [-469, fl(-469, -120, 268) + 1.28, 268], 0, 2, { secret: 1 });
    const m = L.movers.length; L.movers.push({ type: 'slide', a: [-420, -145.4, -45], b: [-560, -145.4, -30], size: [14, 2.4, 14], period: 17, mat: 8, look: 'raft' }); target('Raft', [-420, -142.92, -45], 0.5, 2, { mover: m });
    gap([-515, -112, 48], [0.8, 0, 0.6], 11); for (const [c, n, r] of [[[-450, -132, 20], [1, 0, 0.3], 8], [[-430, -100, 110], [1, 0.1, -0.8], 9]]) { hoop(c, n, r, 2, 1.2); gap(c, n, r); }
    for (let i = 0; i < 12; i++) { const a = i * 0.52, x = -450 + Math.cos(a) * 158, z = 70 + Math.sin(a) * 166, y = fl(x, -120, z); if (y > -146 && y < -60) crystal([x, y, z], [-Math.cos(a) * 0.5, 1, -Math.sin(a) * 0.5], 12 + (i * 7 % 13), 2.6, 2); }
    track([[-330, -128, 60], [-352, -138, 62], [-420, -139, 66]], { posts: 20 }); lamp([-420, -128, 61], 7, 1, 36); beam([-420, -139, 61], [-420, -127, 61], 1); // a jetty
  }
  // ---- timber: a scaffold as high as the room, with lanes through it
  {
    start('Timber', -150, 392, face(-150, 392, -20, 425), { y: fl(-150, 20, 392) + 1.5, s: 24 }); light([-60, 100, 430], 3, 1.35, 100); light([-130, 40, 420], 3, 0.9, 60); light([20, 40, 430], 3, 0.9, 60); const g = fl(-75, 10, 470), W = 26, H = 26, X = -150, Z = 442;
    for (let i = 0; i < 7; i++) for (let k = 0; k < 3; k++) { const x = X + i * W, z = Z + k * W, b = fl(x, 20, z); if (b > 40) continue; beam([x, b - 3, z], [x, Math.min(roof(x, Math.max(b, -10) + 20, z) + 3, 128), z], 2.4); }
    for (let j = 1; j < 6; j++) { const y = g + j * H; for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) if ((i + j * 2 + k) % 4) beam([X + i * W, y, Z + k * W], [X + (i + 1) * W, y, Z + k * W], 1.7); for (let i = 0; i < 7; i++) for (let k = 0; k < 2; k++) if ((i * 3 + j + k) % 5) beam([X + i * W, y, Z + k * W], [X + i * W, y, Z + (k + 1) * W], 1.7); }
    for (const [i, j, k] of [[0, 0, 0], [2, 1, 2], [4, 0, 0], [5, 2, 2], [1, 3, 0], [3, 3, 2], [5, 4, 0]]) beam([X + i * W, g + j * H, Z + k * W], [X + (i + 1) * W, g + (j + 1) * H, Z + k * W], 1.1);
    for (const [i, j, k] of [[1, 1, 0], [3, 2, 0], [5, 1, 1], [2, 4, 1], [4, 4, 0], [0, 2, 1]]) lamp([X + i * W + 2, g + j * H - 3, Z + k * W], 3, 0.9, 36);
    for (const [i, j, k] of [[2, 2, 0], [2, 2, 1], [4, 1, 0], [1, 4, 0]]) L.box([X + (i + 0.5) * W, g + j * H + 1.1, Z + (k + 0.5) * W], [W, 0.9, W], 0, TIMBER);
    for (const [i, j, k] of [[0, 1, 0], [1, 1, 0], [3, 1, 0], [4, 1, 0], [3, 3, 0], [5, 2, 0]]) gap([X + i * W, g + (j + 0.5) * H, Z + (k + 0.5) * W], [1, 0, 0], 11);
    for (const [name, i, j, hue, lv] of [['Scaffold', 4.5, 1, 7, 2], ['Top planks', 1.5, 4, 4, 3]]) { const c = [X + i * W, g + j * H + 1.6, Z + 0.5 * W]; glow(hue, () => L.box([c[0], c[1] - 0.6, c[2]], [14, 0.8, 14], 0, GLOWS)); target(name, [c[0], c[1] + 1.08, c[2]], 1.57, lv); }
    tank('Timber floor', -40, 20, 385, 0.3, 1);
    { const y = fl(56, 20, 365); for (let i = 0; i < 9; i++) L.box([45 + (i % 3) * 5, y + 2 + (i / 3 | 0) * 4.2, 366], [4.2, 4, 24], 0, 8); } // a stack of logs
  }
  // ---- mill: the great wheel, the crusher
  {
    start('Mill', -268, -385, face(-268, -385, -335, -325), { y: fl(-268, 20, -385) + 1.5, s: 24 }); light([-330, 95, -380], 4, 1.5, 95); light([-400, 30, -350], 4, 0.9, 60); light([-280, 30, -430], 4, 0.9, 60); const wx = -345, wz = -395, wy = 48;
    L.movers.push({ type: 'spin', c: [wx, wy, wz], arms: 6, size: [46, 3, 12], r0: 2, speed: 0.42, yaw: 0.35, mat: IRON, look: 'mill' }, { type: 'spin', c: [wx, wy, wz], arms: 12, size: [6, 13, 16], r0: 46, speed: 0.42, yaw: 0.35, mat: TIMBER, look: 'paddle' });
    const n = [Math.sin(0.35), 0, Math.cos(0.35)]; for (const e of [-1, 1]) { const q = add([wx, wy, wz], n, e * 14), b = fl(q[0], wy - 6, q[2]); for (const o of [-1, 1]) beam([q[0], wy + 2, q[2]], [q[0] + o * 22 * n[2], b - 3, q[2] - o * 22 * n[0]], 3.4); beam(q, add([wx, wy, wz], n, e * 7), 5, 5, IRON); }
    for (const a of [0.5, 1.55, 2.6]) gap([wx + Math.cos(a) * 26 * n[2], wy + Math.sin(a) * 26, wz - Math.cos(a) * 26 * n[0]], n, 13);
    tank('Behind the wheel', -372, 20, -452, 0.4, 3, {}, 2, 12); tank('Mill floor', -300, 20, -330, 0.4, 1);
    // crusher: two jaws in the side passage
    const y = 20, c = [-490, y, -474]; for (const e of [-1, 1]) L.movers.push({ type: 'slide', a: [c[0] + e * 17, y, c[2]], b: [c[0] + e * 5.2, y, c[2]], size: [10, 25, 12], period: 3.4, snap: 2.6, mat: IRON, look: 'jaw' });
    hoop([-491, y, -462], [0.1, 0, 1], 12.5, 4, 1.2); hoop([-486, y, -486], [-0.1, 0, 1], 12.5, 4, 1.2); gap(c, [0, 0, 1], 12.5); target('Crusher', [-442, fl(-442, 18, -520) + 1.28, -520], 1.4, 3); lamp([-440, 27, -518], 7, 1, 36); lamp([-476, 28, -506], 4, 1, 34);
    for (const [x, z] of [[-420, -330], [-240, -440], [-390, -485]]) { const b = fl(x, 20, z); L.cyl([x, b - 3, z], [x, b + 22, z], 9, 6, IRON, 10); glow(4, () => L.cyl([x, b + 22, z], [x, b + 24, z], 5.4, 5.4, GLOWS, 10)); light([x, b + 32, z], 4, 1.1, 42); } // furnaces
  }
  // ---- the deep: mushrooms that glow
  const shroom = (x, y, z, h, r) => { const b = fl(x, y, z); L.cyl([x, b - 2, z], [x + 1, b + h, z], r * 0.2, r * 0.13, SHROOM, 7, false); tint(5, () => { L.cyl([x + 1, b + h - r * 0.12, z], [x + 1, b + h + r * 0.2, z], r, r * 0.72, SHROOM, 10); L.cyl([x + 1, b + h + r * 0.2, z], [x + 1, b + h + r * 0.38, z], r * 0.72, r * 0.2, SHROOM, 10); }); light([x, b + h - 4, z], 5, 0.75, 20 + r * 1.6); };
  {
    start('Deep', 215, -112, face(215, -112, 165, -10), { y: fl(215, -310, -112) + 1.5, s: 24 }); light([170, -270, -20], 5, 1.3, 95); light([90, -300, 40], 5, 0.7, 60); light([250, -300, 30], 5, 0.7, 60);
    for (const [x, z, h, r] of [[120, -35, 30, 15], [140, 70, 38, 19], [215, 105, 24, 13], [262, -20, 42, 20], [55, 10, 30, 16], [75, -45, 20, 10], [120, -135, 34, 17], [200, 45, 18, 10], [285, 45, 22, 11], [140, -118, 20, 10]]) shroom(x, -320, z, h, r);
    tank('Bottom of the shaft', 172, -310, -18, 0.6, 2); tank('Deep corner', 70, -315, -85, 0.8, 2, { secret: 1 }, 1.5, 11);
    for (const [c, n, r] of [[[175, -318, 55], [1, 0, 0.2], 9], [[235, -300, -35], [0.4, 0, 1], 9]]) { hoop(c, n, r, 5, 1.2); gap(c, n, r); }
  }
  // ---- pillars
  {
    start('Pillars', 345, 128, face(345, 128, 420, 215), { y: fl(345, 125, 128) + 1.5, s: 22 }); light([400, 235, 190], 6, 1.5, 100); light([350, 150, 230], 6, 0.8, 60); light([470, 150, 150], 6, 0.8, 60); light([420, 150, 270], 6, 0.8, 60);
    tank('Between the pillars', 402, 130, 205, 0.4, 2); tank('Pillar corner', 485, 130, 215, 1.8, 1);
    const m = L.movers.length; L.movers.push({ type: 'slide', a: [440, 196, 140], b: [440, 196, 270], size: [12, 1.6, 12], period: 12, mat: TIMBER, look: 'hang' }); target('Hanging lift', [440, 198.08, 140], 1.57, 3, { mover: m }); beam([440, 214, 128], [440, 214, 282], 1.2, 1.2, IRON);
    for (const [c, n, r] of [[[398, 150, 150], [1, 0, 0.4], 9], [[360, 205, 205], [0.1, 0, 1], 9], [[418, 180, 260], [1, 0, 0.2], 8]]) { hoop(c, n, r, 6, 1.2); gap(c, n, r); }
  }
  { const b = moverBoxes(L.movers[ride], 0)[0]; target('Runaway cart', b.c.map((v, k) => v + b.q[1][k] * 3.78), Math.atan2(b.q[2][0], b.q[2][2]), 3, { mover: ride }); }
  L.buildWater();

  const AMB = [0.3, 0.3, 0.3, 0.27, 0.3, 0.28, 0.3], hueOf = z => z < 7 ? HUE[z] : HUE[7];
  L.arena.cave = bake(L, { lights: LIGHT, zone, ambient: (p, z) => mul(hueOf(z).map(v => lerp(v, 0.75, 0.25)), z < 7 ? AMB[z] : 0.26) });
  L.arena.cave.hue = HUE; L.arena.cave.falls = [[-470, 2, 236, 46, -146]]; L.arena.cave.beam = [10, 278, 95, 24, 0];
  console.log('lights', LIGHT.length, 'movers', L.movers.length, 'targets', L.arena.targets.length, 'rings', L.arena.rings.length);
});
