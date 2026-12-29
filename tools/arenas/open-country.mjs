// Open Country: the hills of Green Halt without end. A flat pad in a meadow in the middle, and the land builds up around it.
// North a canyon, then clockwise a mountain with a gallery through it, rock spires, a building site, a valley with a viaduct, a hill with a shaft, a lake and a bowl.
// Gullies lead from each of them into the next and most of them back to the pad, so the way out of one is the way into another.
import { fbm, noise3, ridge, clamp, smooth, lerp, sdBox } from '../kit.mjs';
import { rng } from '../levels.mjs';
import { arena, flat } from '../arenakit.mjs';
import { THEMES } from '../../src/data.js';

const SIZE = 700, PEAK = [405, -410], BOWL = [-375, -350], LAKE = [-480, 40], SHAFT = [-405, 405], SITE = [425, 400], SPIRES = [480, 0];
const CANYON = [[2, -142], [-4, -205], [-22, -265], [48, -330], [62, -405], [-15, -455], [-85, -505], [-170, -515], [-235, -475], [-300, -418]], BRANCH = [[62, -405], [130, -440], [205, -455], [262, -452]], FLOOR = 7;
const VALLEY = [[0, 95], [0, 150], [-10, 260], [25, 400], [0, 520], [-10, 590]];
// gullies like half pipes. p: middle of the floor [x, y, z], w: half as wide as that, s: how far the sides go up to the land around
const WAYS = [
  { w: 24, s: 62, p: [[-58, 9, 4], [-130, 5, 18], [-230, 3, 42], [-330, 2, 30], [-420, 0, 40]] }, // the creek to the lake
  { w: 20, s: 46, p: [[66, 11, -4], [150, 17, -10], [236, 22, 24], [330, 20, 2], [400, 12, -10]] }, // pad to the spires
  { w: 15, s: 34, p: [[368, 150, -362], [338, 104, -300], [285, 66, -232], [205, 38, -168], [128, 21, -108], [70, 12, -56]] }, // down the mountain to the pad
  { w: 15, s: 34, p: [[-258, 52, -232], [-196, 34, -160], [-126, 19, -92], [-66, 12, -44]] }, // bowl to pad
  { w: 17, s: 40, p: [[-404, 42, -196], [-432, 24, -140], [-458, 4, -86]] }, // bowl to lake
  { w: 18, s: 36, p: [[410, 33, -196], [418, 24, -150], [440, 12, -98]] }, // out of the gallery to the spires
  { w: 18, s: 44, p: [[474, 12, 92], [452, 18, 165], [404, 24, 232], [402, 22, 300]] }, // spires to the building site
  { w: 16, s: 34, p: [[328, 22, 372], [246, 30, 340], [140, 24, 316], [40, 13, 300]] }, // building site to the valley
  { w: 16, s: 34, p: [[-40, 13, 288], [-130, 34, 312], [-230, 54, 336], [-330, 70, 372]] }, // valley to the shaft
  { w: 16, s: 36, p: [[-426, 66, 330], [-456, 38, 268], [-466, 4, 205]] } // shaft to the lake
];
const way = (p, x, z) => { let m = 1e9, y = 0; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], dx = b[0] - a[0], dz = b[2] - a[2], t = clamp(((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz), 0, 1), d = Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t); if (d < m) { m = d; y = lerp(a[1], b[1], t); } } return [m, y]; };
const FLAT = [[2, -122, 12, 18, 40], [-66, 80, 12, 18, 36], [...PEAK, 216, 34, 92], [330, -20, 21, 18, 46], [BOWL[0] + 118, BOWL[1] + 142, 57, 17, 40], [LAKE[0] + 205, LAKE[1] - 40, 16, 18, 44]]; // level ground for start places
const mix = (h, to, d, a, b) => lerp(to, h, smooth(a, b, d)), far = (c, x, z) => Math.hypot(x - c[0], z - c[1]); // to inside a, h outside b

function height(x, z) {
  const r = Math.hypot(x, z), n = fbm(x * 0.007 + 3, 1.5, z * 0.007 + 7, 3), out = smooth(70, 300, r);
  let h = 10 + n * lerp(3, 24, out) + smooth(62, 210, r) * 34 + out * 14 + smooth(150, 380, r) * Math.max(-6, ridge(x * 0.0075 + 2, 1.3, z * 0.0075, 3)) * 30; // the meadow is the lowest place, from there it goes up
  h = mix(h, 74 + n * 14, Math.max(Math.abs(x + 5) - 215, Math.abs(z + 397) - 192), 0, 66); // the high ground the canyon is cut into
  const p = far(PEAK, x, z); h += 158 * Math.pow(smooth(225, 4, p), 1.05) * (1 + fbm(x * 0.013, 4, z * 0.013, 3) * 0.5);
  h = mix(h, 12 + n * 10, far(SPIRES, x, z), 90, 175);
  h = mix(h, 12 + n * 5, flat(VALLEY, x, z), 52, 118);
  h = mix(h, 72 + n * 8, far(SHAFT, x, z), 60, 150);
  h = mix(h, 22 + n * 3, Math.max(Math.abs(x - SITE[0]), Math.abs(z - SITE[1])), 100, 128);
  const b = far(BOWL, x, z); if (b < 235) h = b < 152 ? -34 + 92 * Math.pow(b / 152, 2.3) : lerp(58, h, smooth(166, 232, b)); // round inside, with an edge that throws you up
  const rim = h; for (const g of WAYS) { const [d, y] = way(g.p, x, z); if (d < g.w + g.s) h = d < g.w ? y + 5 * Math.pow(d / g.w, 2.4) : lerp(y + 5, Math.max(h, y + 9), smooth(g.w, g.w + g.s, d)); }
  if (b < 168) h = Math.min(h, rim); // a gully cuts into the rim of the bowl, it does not stand out into it
  h = mix(h, 11 + n * 2, r, 40, 74); for (const [x0, z0, y, a, b] of FLAT) h = mix(h, y, Math.hypot(x - x0, z - z0), a, b);
  const l = Math.hypot(x - LAKE[0], (z - LAKE[1]) * 0.85); if (l < 180) h = Math.min(h, lerp(-26, h + 4, smooth(80, 176, l)));
  const q = Math.pow(Math.pow(Math.abs(x), 5) + Math.pow(Math.abs(z), 5), 1 / 5);
  return h + smooth(572, 690, q) * (165 + 90 * fbm(x * 0.009, 8, z * 0.009, 3)); // mountains all round
}

arena('open-country', {
  name: 'Open Country', sky: { ...THEMES.day, fog: 3000, snow: 300, ease: 1, haze: '#a9c0c8', ambP: 1.4, rock: '#77705f', drip: '#a9a392' }, mid: 40,
  box: [[-672, -300, -672], [672, 420, 672]], edge: 28, cell: 6, y0: -190, y1: 272,
  terrain(p, c) {
    if (c.h === undefined) { let m = 9; for (const g of WAYS) m = Math.min(m, way(g.p, p[0], p[2])[0] / g.w); c.dirt = 0.85 * smooth(0.62, 0.3, m) * smooth(56, 80, Math.hypot(p[0], p[2])); } // worn tracks in the gullies show the way from one place to the next
    const h = c.h ??= height(p[0], p[2]), d = p[1] - h; if (Math.abs(d) > 40) return d * 0.6;
    const k = c.k ??= smooth(0.25, 1, Math.hypot(height(p[0] + 5, p[2]) - h, height(p[0], p[2] + 5) - h) / 5); return d * 0.62 + noise3(p[0] * 0.06, p[1] * 0.08, p[2] * 0.06) * 4.5 * k + noise3(p[0] * 0.05, 3, p[2] * 0.05) * 0.8 * smooth(70, 140, Math.hypot(p[0], p[2]));
  }
}, (L, { ring, gap, start, target, stage, stand, floor }) => {
  // ---- the ground
  const cut = (line, w, y) => { const X = line.map(q => q[0]), Z = line.map(q => q[1]); L.carve(p => Math.max(flat(line, p[0], p[2]) - w - (p[1] - y) * 0.1 - noise3(p[0] * 0.05, p[1] * 0.06, p[2] * 0.05) * 2.5, y - p[1]), [[Math.min(...X) - 40, y - 12, Math.min(...Z) - 40], [Math.max(...X) + 40, 150, Math.max(...Z) + 40]], 4, 0.35); };
  cut(CANYON, 13, FLOOR); cut(BRANCH, 8.5, 20);
  for (const [a, b, r] of [[[-40, 44, -292], [36, 47, -282], 6], [[28, 58, -372], [96, 54, -366], 7], [[-30, 40, -425], [2, 42, -490], 5.5], [[-140, 50, -545], [-120, 46, -482], 6.5], [[128, 62, -470], [140, 60, -408], 6]]) L.cap(a, b, r, 4); // natural bridges
  // canyon: a cave behind a bend, out of sight from both sides
  L.bore([[-15, 18, -455], [-48, 20, -430], [-76, 24, -400]], 8.5, 3, 0.5, 1); L.carve(p => Math.hypot(p[0] + 84, (p[1] - 26) * 1.3, p[2] + 392) - 17, [[-110, 5, -418], [-58, 48, -366]], 4, 0.5);
  // mountain: a gallery right through it with a hall in the middle, the mouth towards the south has the fan
  L.bore([[250, 34, -452], [310, 40, -440], [380, 48, -420], [410, 50, -375], [410, 48, -330], [410, 46, -190]], 14, 3, 0.4, 1); L.carve(p => Math.hypot(p[0] - 402, (p[1] - 54) * 1.25, p[2] + 408) - 36, [[355, 15, -455], [450, 92, -360]], 5, 0.4);
  L.root([[292, 10, -300, 24], [300, 70, -312, 14], [297, 128, -318, 8]], 12, 7, 3); // the needle beside it
  // shaft hill: a knoll with the way in, once round while it goes down, a hall, and straight up through the hill
  const [sx, sz] = SHAFT; L.solid(p => Math.hypot(p[0] + 208, (p[1] - 6) * 1.25, p[2] - 216) - 52 + noise3(p[0] * 0.05, p[1] * 0.06, p[2] * 0.05) * 5, [[-275, -40, 150], [-140, 70, 285]], 12);
  L.bore([[-74, 27, 88], [-98, 24, 112], [-128, 20, 142], [-165, 14, 178], [-208, -2, 218], [-232, -26, 290], [-282, -50, 345], [-350, -70, 318], [-356, -90, 252], [-296, -108, 222], [-243, -124, 276], [-292, -136, 345], [sx, -140, sz]], 13.5, 3, 0.4, 2.5);
  L.carve(p => Math.hypot(p[0] - sx, (p[1] + 136) * 1.3, p[2] - sz) - 44, [[sx - 58, -184, sz - 58], [sx + 58, -90, sz + 58]], 6, 0.4);
  L.carve(p => Math.hypot(p[0] - sx, p[2] - sz) - 23 - Math.max(0, p[1] - 52) * 0.55 - noise3(p[0] * 0.05, p[1] * 0.04, p[2] * 0.05) * 3, [[sx - 52, -140, sz - 52], [sx + 52, 110, sz + 52]], 5, 0.4);
  // round the pad: a gate before the canyon, two pillars and an arch on the way to the spires, a rock with a hole under the mountain
  L.root([[-56, -6, -84, 15], [-46, 26, -88, 8.5], [-14, 45, -93, 6.5], [22, 44, -94, 6.5], [50, 24, -90, 8.5], [58, -6, -86, 14]], 9, 6, 2.2);
  L.root([[116, 4, -46, 15], [118, 34, -45, 8], [116, 54, -44, 8.5]], 9, 6, 2.4); L.root([[122, 4, 32, 14], [122, 28, 31, 8], [124, 42, 30, 8]], 9, 6, 2.4); L.root([[116, 44, -42, 6], [120, 55, -8, 5], [123, 38, 28, 6]], 6, 5, 1.6);
  L.root([[-92, 2, -118, 17], [-94, 30, -120, 11], [-92, 52, -120, 7]], 9, 6, 2.6); L.root([[84, 0, -112, 13], [86, 24, -114, 7], [84, 38, -114, 8]], 9, 6, 2.2);
  // a natural bridge from hill to hill, to fly loops around
  L.root([[232, 30, -92, 18], [235, 66, -56, 9], [236, 78, -16, 6.5], [236, 78, 58, 6.5], [235, 64, 104, 9], [232, 34, 140, 17]], 8, 7, 1.8);
  // lake: a grotto in the far wall, islands, an arch
  L.bore([[-570, 16, 95], [-612, 18, 112], [-640, 20, 150]], 10, 3, 0.3, 1.5); L.carve(p => Math.hypot(p[0] + 644, (p[1] - 21) * 1.3, p[2] - 160) - 20, [[-672, 0, 132], [-616, 48, 188]], 4, 0.3);
  L.root([[-540, -20, -40, 17], [-538, 10, -38, 12], [-540, 30, -40, 9]], 12, 6, 2); L.root([[-452, -20, 112, 14], [-450, 22, 110, 8], [-420, 46, 98, 7], [-388, 24, 88, 8], [-384, -16, 86, 14]], 9, 6, 2);
  // a hollow in a hill near the pad: open on the side that looks away from it
  L.solid(p => Math.hypot(p[0] - 128, (p[1] - 2) * 1.2, p[2] - 118) - 38 + noise3(p[0] * 0.05, p[1] * 0.06, p[2] * 0.05) * 4, [[70, -40, 62], [186, 52, 176]], 14); L.bore([[133, 19, 124], [160, 20, 148], [186, 34, 172], [212, 66, 196]], 9, 3, 0.4, 1);
  // spires and arches
  const COL = [[400, -72, 13, 74], [452, -88, 10, 108], [512, -92, 14, 92], [562, -56, 11, 70], [392, -12, 9, 56], [446, -28, 15, 126], [505, -34, 9, 84], [556, 4, 13, 112], [420, 48, 11, 90], [476, 32, 9, 62], [522, 52, 14, 104], [574, 66, 10, 80], [462, 96, 12, 76], [398, 102, 8, 60]];
  for (const [x, z, r, y] of COL) L.root([[x, -8, z, r * 1.5], [x + 2, y * 0.45, z, r * 0.85], [x - 1, y, z + 1, r]], r, 6, 2.6);
  L.root([[446, 80, -28, 7], [478, 92, -4, 6], [476, 62, 32, 7]], 6, 5, 1.6); L.root([[420, 70, 48, 7], [440, 84, 74, 5.5], [462, 66, 96, 7]], 6, 5, 1.6); L.root([[512, 74, -92, 7], [540, 88, -76, 5.5], [562, 62, -56, 7]], 6, 5, 1.6);
  // building site: dug out in steps, bare earth
  const [ex, ez] = SITE; for (const [r, y] of [[96, 24], [74, 14], [50, 5]]) L.carve(p => Math.max(sdBox([p[0], 0, p[2]], [ex + 8, 0, ez + 4], [r - 18, 1, r - 18]) - 18 - (p[1] - y) * 0.12, y - p[1]), [[ex - 125, y - 12, ez - 125], [ex + 135, y + 60, ez + 130]], 2);
  // the railway goes into the rock on both sides, with a niche beside the track in the east
  L.bore([[225, 66, 420], [150, 66, 420]], 11, 2, 0.3); L.solid(p => sdBox(p, [205, 38, 432], [34, 44, 34]) - 14 + noise3(p[0] * 0.05, p[1] * 0.06, p[2] * 0.05) * 6, [[140, -40, 370], [270, 115, 494]], 10); L.solid(p => sdBox(p, [-205, 38, 420], [34, 46, 30]) - 14 + noise3(p[0] * 0.05, p[1] * 0.06, p[2] * 0.05) * 6, [[-270, -40, 362], [-140, 115, 478]], 10);
  L.bore([[140, 66, 420], [225, 66, 420]], 11, 2, 0.3); L.bore([[-240, 66, 420], [-140, 66, 420]], 11, 2, 0.3); L.bore([[192, 68, 424], [198, 68, 452], [212, 70, 500]], 9.5, 2, 0.4, 1);
  L.water(6.5, [-318, 0, -94, 70], 8); L.water(1, [LAKE[0] - 175, LAKE[1] - 200, LAKE[0] + 175, LAKE[1] + 200], 8);
  L.buildTerrain();

  const cave = (name, x, y, z, yaw, level, s = 11) => { const f = floor(x, y, z) + 1.6; stage([x, f, z], level, s, 6); target(name, [x, f + 1.28, z], yaw, level, { secret: 1 }); }; // out of sight
  // ---- the pad in the middle, and a first tank everybody can hit
  start('Pad', 0, 0, 0, { y: 12.4, s: 46 }); stand('Meadow', 84, -114, 0.5, 1, 1, 12);
  cave('Hollow', 146, 20, 136, 0.8, 1, 9);
  // canyon
  start('Canyon', 2, -122, 0.05); gap([0, 27, -91], [0, 0, 1], 24, 'ROCK GATE');
  ring([0, 27, -287], [0.25, 0, -1], 9.5); ring([57, 39, -369], [0.1, 0, -1], 9); ring([-14, 24, -457], [-0.84, 0, -0.54], 8.5); ring([-130, 28, -513], [-1, 0, -0.1], 9.5); ring([134, 46, -439], [1, 0, -0.35], 7, 18, { t: 1.2 }); ring([-268, 26, -447], [-1, 0, 0.8], 10);
  { const y = floor(62, 20, -404); stage([62, y + 2, -404], 2, 11, 5); target('Canyon', [62, y + 3.28, -404], 2.4, 2); }
  cave('Side cave', -86, 24, -392, 2.2, 2);
  // mountain
  start('Summit', ...PEAK, 2.5, {});
  for (const z of [-226, -300]) ring([410, z < -250 ? 48 : 46.6, z], [0, 0, 1], 12.4, 11, { t: 1, k: 16, pay: false }); L.movers.push({ type: 'spin', c: [410, 47, -262], arms: 3, size: [12, 4.6, 2], r0: 1, speed: 1.15, yaw: 0, mat: 7 }); gap([410, 47, -274], [0, 0, 1], 13.5); L.box([410, 47, -262], [3, 3, 5], 0, 10);
  for (const [c, n] of [[[300, 39, -441], [1, 0.1, 0.1]], [[368, 47, -424], [1, 0.1, 0.4]]]) ring(c, n, 12.2, 11, { t: 1, k: 14, pay: false });
  { const y = floor(405, 50, -408); stage([405, y + 2, -408], 3, 13, 4); target('Fan', [405, y + 3.28, -408], 0.3, 3); }
  stand('Needle', 297, -318, -0.8, 2, 2, 11);
  // spires
  start('Spires', 330, -20, -1.5); stand('Spires', 522, 52, 0.8, 1, 2, 12); stand('Hidden spire', 505, -34, 1.2, 2, 1.5, 9);
  gap([462, 72, 4], [1, 0, -0.8], 14, 'ROCK GATE'); ring([478, 76, -4], [0.89, 0, -0.45], 8); ring([440, 69, 74], [0.75, 0, -0.66], 7, 18, { t: 1.2 }); ring([540, 73, -76], [0.58, 0, -0.81], 8); gap([120, 28, -8], [1, 0, 0], 20, 'ROCK GATE');
  // round the natural bridge: under it, up, over it, down
  for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + i / 4 * 6.28319, q = i % 2 ? 24 : 22; ring([236 + Math.cos(a) * q, 78 + Math.sin(a) * q, 20], [-Math.sin(a), Math.cos(a), 0], 11, i % 2 ? 18 : 17); if (i % 2) L.beam([236 + Math.cos(a) * 5, 78, 20], [236 + Math.cos(a) * (q - 11), 78, 20], 1.6, 1.6, 3); }
  // building site: the crane, a skeleton of a house, pipes, piles
  start('Site', 318, 306, -2.35);
  {
    const C = [ex + 62, ez + 62], top = 150, g = 14, J = [ex - 52, ez - 52]; // mast in the far corner, the jib reaches over the pit
    L.box([C[0], g + 1, C[1]], [18, 8, 18], 0, 1); for (const x of [-3, 3]) for (const z of [-3, 3]) L.box([C[0] + x, (g + top) / 2, C[1] + z], [1.5, top - g, 1.5], 0, 10); for (let y = g + 10, i = 0; y < top; y += 9, i++) { for (const s of [-3, 3]) { L.beam([C[0] - 3, y, C[1] + s], [C[0] + 3, y + 9 * (i % 2 ? 1 : -1) * 0.5, C[1] + s], 0.8, 0.8, 10); L.beam([C[0] + s, y, C[1] - 3], [C[0] + s, y + 4, C[1] + 3], 0.8, 0.8, 10); } }
    const d = [-0.7071, -0.7071], at = (s, y, o = 0) => [C[0] + d[0] * s - d[1] * o, y, C[1] + d[1] * s + d[0] * o]; L.box([C[0], top + 2, C[1]], [9, 5, 9], Math.PI / 4, 7); L.box(at(5, top - 3, 6), [5, 5, 5], Math.PI / 4, 11);
    L.beam(at(-38, top + 5), at(158, top + 5), 1.4, 1.4, 10); for (const o of [-3, 3]) L.beam(at(-38, top, o), at(158, top, o), 1.4, 1.4, 10); for (let s = -36; s < 156; s += 12) { L.beam(at(s, top, -3), at(s + 6, top + 5), 0.7, 0.7, 10); L.beam(at(s + 6, top + 5), at(s + 12, top, 3), 0.7, 0.7, 10); L.beam(at(s, top, -3), at(s, top, 3), 0.7, 0.7, 10); }
    L.box([C[0], top + 14, C[1]], [2, 22, 2], 0, 10); for (const s of [-34, 70, 130]) L.beam([C[0], top + 25, C[1]], at(s, top + 5), 0.5, 0.5, 3); L.box(at(-32, top - 5), [9, 9, 9], Math.PI / 4, 1); L.ball([C[0], top + 27, C[1]], 2, 14);
    target('Crane', [J[0], top - 62 + 0.8 + 1.28, J[1]], 0.78, 3, { mover: L.movers.length }); L.movers.push({ type: 'swing', c: [J[0], top, J[1]], len: 62, amp: 0.42, period: 10, yaw: Math.PI / 4, size: [13, 1.6, 13], mat: 14 }); L.box([J[0], top - 1, J[1]], [8, 2.4, 8], Math.PI / 4, 7);
    // half a house: floors on columns, one tank inside
    const hx = ex + 70, hz = ez - 66, b = L.heightAt(hx, hz) - 1; for (let f = 0; f < 5; f++) { const y = b + 15 * f + 14, w = f > 3 ? 26 : 48; L.box([hx - (48 - w) / 2, y, hz], [w, 1.6, 44], 0, 1, { t: 6 }); for (const x of [-21, 0, 21]) for (const z of [-19, 19]) if (f < 4 || x < 10) L.box([hx + x, y - 7, hz + z], [2.6, 14, 2.6], 0, 1); }
    stage([hx, b + 15 + 14 + 1.8, hz], 2, 10, 1); target('House', [hx, b + 32.08, hz], 1.57, 2); for (const f of [1, 2, 3]) gap([hx, b + 15 * f + 7.5, hz], [1, 0, 0], 6.5);
    const py = L.heightAt(ex - 62, ez + 74); L.pipe([[ex - 92, py + 13, ez + 60], [ex - 50, py + 12, ez + 76], [ex - 8, py + 10, ez + 78]], 7, 9, { sides: 12, step: 14 }); gap([ex - 50, py + 12, ez + 76], [1, 0, 0.2], 7); for (const x of [-74, -28]) L.box([ex + x, py - 1, ez + 72], [5, 10, 14], 0, 8);
    const R = rng(5); for (let i = 0; i < 9; i++) { const x = ex - 78 + (i % 3) * 13, z = ez - 84 + (i / 3 | 0) * 9, y = L.heightAt(x, z), k = 1 + (R() * 2.6 | 0); for (let j = 0; j < k; j++) L.box([x, y + 2.4 + j * 5, z], [11, 4.8, 5], (R() - 0.5) * 0.12, [9, 10, 3, 7][(i + j) % 4]); }
  }
  // the valley with the viaduct: hoops, each smaller than the one before, through under the arches
  start('Viaduct', 0, 205, Math.PI);
  L.viaduct([[-180, 60, 420], [-60, 60, 420], [60, 60, 420], [180, 60, 420]], { w: 11, span: 45, pier: 5, base: -8, rail: false }); L.movers.push({ type: 'train', a: [-212, 60.4, 420], b: [216, 60.4, 420], cars: 6, len: 17, w: 7, h: 8, speed: 30, phase: 0.2, wait: 60 });
  { const G = [[0, 30, 262, 13], [-16, 36, 318, 10.5], [10, 32, 372, 8.5], [22, 32, 470, 7], [0, 42, 518, 5.2]]; G.forEach(([x, y, z, r], i) => { const n = G[Math.min(4, i + 1)], o = G[Math.max(0, i - 1)], g = L.heightAt(x, z); ring([x, y, z], [n[0] - o[0], (n[1] - o[1]) * 0.3, n[2] - o[2]], r, i > 2 ? 18 : 17); L.box([x, (y - r - 1.5 + g - 3) / 2, z], [2.2, y - r + 1.5 - g, 2.2], 0, 3); }); }
  stand('Valley', -12, 572, 0.1, 1, 14, 13); cave('Siding', 206, 69, 478, 0.3, 3, 9);
  // what is left of an older line: a viaduct over the creek with its middle gone, and the carriages that were on it
  L.viaduct([[-122, 36, -84], [-124, 36, -24]], { w: 9, span: 30, pier: 5, base: -8, rail: true }); L.viaduct([[-126, 36, 62], [-125, 36, 93]], { w: 9, span: 31, pier: 5, base: -8, rail: true }); L.box([-125, 4, 20], [8, 26, 5], 0.06, 1); L.box([-125, 17.5, 20], [8.6, 1, 6], 0.06, 6); gap([-125, 24, 0], [1, 0, 0], 13, 'BROKEN BRIDGE'); gap([-125, 24, 42], [1, 0, 0], 13, 'BROKEN BRIDGE');
  for (const [x, z, yaw, t, m] of [[-122, -6, 1.25, 2, 9], [-141, 36, 0.35, 1.2, 9]]) { const y = L.heightAt(x, z); L.box([x, y + t + 1.4, z], [6.4, 6, 17], yaw, m); L.box([x, y + t + 4.7, z], [5.4, 0.8, 16], yaw, 3); }
  // the old halt on the ridge: walls without a roof, windows wide enough for whoever dares
  { const hx = 112, hz = 236, b = Math.min(...[[-20, -10], [20, -10], [20, 10], [-20, 10]].map(([a, c]) => L.heightAt(hx + a, hz + c))), top = L.heightAt(hx, hz) + 21, W = (x0, x1, y0, y1, z, dz = 2.4) => L.box([hx + (x0 + x1) / 2, (y0 + y1) / 2, hz + z], [x1 - x0, y1 - y0, dz], 0, 1, { t: 6 });
    const g = top - 19; for (const z of [-11, 11]) { W(-24, 24, b - 4, g + 2, z); for (const x of [-24, -6.5, 11, 19.5]) W(x, x + 4.5, g + 2, z < 0 ? top - (x > 5 ? 0 : 4) : top - (x < 5 ? 0 : 8), z); W(-24, 2, top - 6, top - 3, z); for (const x of [-10.8, 6.7]) if (z < 0 || x < 0) gap([hx + x - 0, g + 8, hz + z], [0, 0, 1], 6, 'WINDOW'); }
    L.box([hx - 23, (b + top) / 2 - 3, hz], [2.4, top - b - 6, 22], 0, 1, { t: 6 }); L.box([hx + 20, g + 0.6, hz + 16], [9, 3, 4], 0.4, 1); L.box([hx + 9, g + 0.4, hz - 17], [7, 3, 4], -0.6, 1); L.box([hx - 5, top - 1, hz - 11], [1.6, 9, 1.6], 0, 3); }
  // the shaft: lamps all the way down
  start('Tunnel', -66, 80, 2.4); start('Shaft', sx + 66, sz - 20, 1.3);
  for (let i = 0; i < 6; i++) ring([sx, 38 - i * 28, sz], [0, 1, 0], 20.5, i % 2 ? 11 : 18, { t: 1.2, k: 16, pay: i === 1 || i === 4 });
  for (const [c, n, p] of [[[-172, 11, 185], [-1, -0.3, 1], 1], [[-231, -24, 284], [-0.4, -0.35, 1], 0], [[-350, -70, 318], [-0.6, -0.3, -1], 1], [[-296, -108, 222], [1, -0.25, 0.1], 0], [[-262, -129, 306], [-0.4, -0.2, 1], 1]]) ring(c, n, 11.6, 11, { t: 0.9, k: 14, pay: !!p });
  { const y = floor(sx, -130, sz); stage([sx, y + 2, sz], 3, 13, 5); target('Shaft', [sx, y + 3.28, sz], 0.3, 3); }
  // lake
  const [lx, lz] = LAKE; start('Lake', lx + 205, lz - 40, 1.5); target('Raft', [lx + 30, 21.08, lz - 70], 1.57, 2, { mover: L.movers.length });
  L.movers.push({ type: 'slide', a: [lx + 30, 18.6, lz - 70], b: [lx + 30, 18.6, lz + 34], size: [15, 2.4, 15], period: 11, mat: 16 }, { type: 'slide', a: [lx + 84, 8, lz + 10], b: [lx + 84, 52, lz + 10], size: [20, 3, 20], period: 9, mat: 7 });
  gap([-420, 28, 98], [0.35, 0, 1], 15, 'ROCK GATE'); ring([-572, 16.5, 95], [1, 0, 0], 9.5); cave('Grotto', -645, 20, 160, -2, 2);
  // bowl
  const [bx, bz] = BOWL; start('Bowl', bx + 118, bz + 142, 0.7); { const x = bx - 62, z = bz - 50; stand('Bowl', x, z, 0.8, 1, 1.5, 13); }
  for (const [x, z, y, n] of [[-262, -236, 59, [0.65, 0, 0.75]], [-402, -192, 50, [-0.4, 0, 1]]]) ring([x, y + 4, z], n, 12); ring([bx, 78, bz], [0, 1, 0], 20, 18, { t: 2, k: 18 }); // at the two ways out, and one above the middle

  // ---- woods on the hills in between
  const R = rng(17), T = [], free = (x, z) => Math.hypot(x, z) > 72 && WAYS.every(g => way(g.p, x, z)[0] > g.w + 5) && Math.hypot(x - 112, z - 236) > 42 && Math.hypot(x + 125, z - 20) > 60 && far(BOWL, x, z) > 205 && far(SITE, x, z) > 160 && far(LAKE, x, z) > 175 && far(SPIRES, x, z) > 150 && far(SHAFT, x, z) > 95 && far(PEAK, x, z) > 60 && flat(CANYON, x, z) > 34 && flat(BRANCH, x, z) > 32 && flat(VALLEY, x, z) > 46 && L.arena.starts.every(s => Math.hypot(s.p[0] - x, s.p[2] - z) > 40) && L.arena.targets.every(s => Math.hypot(s.p[0] - x, s.p[2] - z) > 26) && Math.hypot(x - 236, z - 22) > 50 && Math.hypot(x + 120, z - 135) > 40 && far([250, -452], x, z) > 40 && (Math.abs(x - 410) > 30 || z > -160 || z < -300);
  for (let i = 0; i < 5000 && T.length < 260; i++) {
    const x = (R() - 0.5) * (i % 3 ? 1240 : 420), z = (R() - 0.5) * (i % 3 ? 1240 : 420); if (noise3(x * 0.011, 5, z * 0.011) < 0.12 || !free(x, z) || T.some(t => Math.hypot(t[0] - x, t[1] - z) < 13)) continue;
    const y = L.heightAt(x, z); if (y > 120 || Math.abs(L.heightAt(x + 5, z) - y) > 4 || Math.abs(L.heightAt(x, z + 5) - y) > 4) continue; T.push([x, z]); const h = 7 + R() * 7, r = 4.5 + R() * 3;
    L.cyl([x, y - 2, z], [x, y + h, z], 1, 0.7, 8, 5, false); L.ball([x, y + h + r * 0.5, z], r, 12, r * 0.95, x, 6, 4);
  }
  L.buildWater();
});
