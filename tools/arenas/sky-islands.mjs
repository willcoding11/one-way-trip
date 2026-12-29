// Sky Islands: a big island in the middle, others far above and below it, and a sea of storm clouds under all of them that nothing comes back from.
// North the Eye, then clockwise the drifting shards, the Horn (highest) with the Drop down to the Basin (lowest), the rock bridges, the Stairs, the Mills, the Tree, the Hollow and the Temple.
// Under the middle: the Well, the Heart, the Gallery, the ledge below the rim and the Teeth, which stand in the clouds.
import { noise3, clamp, smooth } from '../kit.mjs';
import { rng } from '../levels.mjs';
import { arena, flat } from '../arenakit.mjs';
import { THEMES } from '../../src/data.js';

const SIZE = 640, TAU = Math.PI * 2, BLOOM = 30, BLOOM2 = 31, CRYSTAL = 32, CLOUDS = 12; // materials of this map, height where the clouds kill
const HOLLOW = [-430, 330, -190], TREE = [-395, 236, 255], EYE = [0, 352, -470], HORN = [335, 566, -350], BASIN = [420, 92, -235], MILL = [20, 408, 445], TEMPLE = [-255, 468, -450], AXIS = [385, 330];
const STAIR = [0, 1, 2, 3].map(k => { const a = 2.4 + k * 1.7; return [AXIS[0] + Math.cos(a) * 30, 478 - k * 80, AXIS[1] + Math.sin(a) * 30]; });

arena('sky-islands', {
  name: 'Sky Islands', mid: 300, cut: 700, edge: 30, kill: CLOUDS, cell: 5, y0: -40, y1: 672, simplify: 0.45,
  sky: { ...THEMES.day, calm: 0.45, moss: 0.6, fog: 2500, snow: 590, green: 1, grid: 0.13, top: '#2f7fd6', mid: '#79bdf0', low: '#f3dfd2', haze: '#c3cdf0', sun: [0.62, 0.95, 0.42], light: '#fff0d0', power: 3, amb: '#cfe0f4', ground: '#b39ed6', ambP: 1.9, grass: '#3f8a22', grass2: '#7aa82c', rock: '#b08c72', drip: '#e4dccb', dirt: '#7a4a26', stone: '#b9b3a6', water: '#1788a0', water2: '#54c6cc' },
  box: [[-SIZE, -300, -SIZE], [SIZE, 740, SIZE]]
}, (L, { ring, gap, start, target, stage }) => {
  const isles = [], falls = L.arena.falls = [];
  // an island: flat-ish on top, a lip of earth, and rock hanging below it in lobes. relief: extra height at x, z from its middle, q: 0 in the middle, 1 at the rim
  const isle = ([x, y, z], R, depth, { lip = 9, seed = x * 0.013 + z * 0.007, bump = 3, relief = () => 0, lobes = 0.2, k = 10, rough = 3.2 } = {}) => {
    const rim = (dx, dz, r) => R * (1 + lobes * 1.5 * noise3(dx / (r || 1) * 1.5 + seed, 1.7, dz / (r || 1) * 1.5 + seed)), up = Math.max(16, relief.high || 0) + 12, b = R * (1 + lobes) + 14; isles.push({ x, y, z, R, lip });
    return L.solid(p => {
      const dx = p[0] - x, dz = p[2] - z, r = Math.hypot(dx, dz), rr = rim(dx, dz, r), q = r / rr, w = Math.max(0, 1 - q * q);
      const top = y + noise3(dx * 0.022 + seed, 4, dz * 0.022) * bump + relief(dx, dz, q), hang = noise3(p[0] * 0.034 + seed, 2, p[2] * 0.034) * 0.5 + 0.5, low = y - lip - depth * Math.pow(w, 0.9) * (0.45 + 0.85 * hang);
      return Math.max((p[1] - top) * 0.75, (low - p[1]) * 0.5, (r - rr) * 0.8) + noise3(p[0] * 0.07, p[1] * 0.085, p[2] * 0.07) * rough * smooth(y + 1, y - 7, p[1]);
    }, [[x - b, y - depth * 1.35 - lip - 14, z - b], [x + b, y + up, z + b]], k);
  };
  const oval = (c, r, k = 5, moss = 1) => L.carve(p => (Math.hypot((p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]) - 1) * Math.min(...r) + noise3(p[0] * 0.06, p[1] * 0.07, p[2] * 0.06) * 3, [c.map((v, i) => v - r[i] - 12), c.map((v, i) => v + r[i] + 12)], k, moss);
  const shaft = (x, z, r, y0, y1, flare = 0) => L.carve(p => Math.hypot(p[0] - x, p[2] - z) - r - Math.max(0, p[1] - y1 + 26) * flare + noise3(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05) * 2.5, [[x - r - 26, y0, z - r - 26], [x + r + 26, y1 + 14, z + r + 26]], 4, 0.6);
  const surf = (x, z, y) => { while (y > 0 && L.inside([x, y, z]) > 0) y -= 0.5; return y; }, roof = (x, z, y) => { while (y < 660 && L.inside([x, y, z]) > 0) y += 0.5; return y; };

  // ---- the island in the middle
  const hill = (dx, dz) => { const a = Math.hypot(dx + 92, dz + 98); return 92 * Math.pow(smooth(82, 3, a), 1.15) * (1 + noise3(dx * 0.03, 6, dz * 0.03) * 0.4) - 26 * Math.pow(1 - Math.abs(noise3(dx * 0.045 + 3, 9, dz * 0.045)), 3) * smooth(66, 34, a) * smooth(3, 22, a) + 12 * smooth(60, 20, Math.hypot(dx - 128, dz - 28)); }; hill.high = 120;
  isle([0, 300, 0], 208, 128, { lip: 14, bump: 4, relief: hill, lobes: 0.17, seed: 3.1, rough: 4.5 });
  const LAKE = [72, 98], POND = [[-66, 301, -26], [-34, 300.5, 40], [14, 300, 80]]; // a spring at the foot of the hill, a stream round the pad, a lake, and over the edge
  L.carve(p => Math.hypot((p[0] - LAKE[0]) / 1.25, (p[1] - 303) * 1.6, p[2] - LAKE[1]) - 31, [[20, 270, 50], [125, 322, 145]], 4, 0.3);
  L.bore([[LAKE[0], 302, LAKE[1]], [84, 301, 150], [92, 300, 238]], 9, 3, 0.4, 1); L.bore(POND.concat([[LAKE[0] - 20, 300, LAKE[1]]]), 7, 3, 0.4, 0.6);
  L.water(297.6, [-84, -40, 136, 240], 4);
  L.solid(p => (Math.hypot((p[0] - 56) / 92, (p[1] - 216) / 62, (p[2] + 36) / 84) - 1) * 62 + noise3(p[0] * 0.035, p[1] * 0.03, p[2] * 0.035) * 16, [[-60, 130, -145], [172, 292, 72]], 16); // a belly that holds the Heart
  for (const [x, z, r, y] of [[-120, -62, 15, 168], [-150, 40, 13, 190], [-78, 98, 14, 176], [136, 62, 15, 160], [150, -96, 13, 176], [-30, -128, 16, 150], [96, 96, 11, 176], [-60, -20, 17, 140], [118, 6, 12, 128], [20, -92, 13, 124]]) L.root([[x, 262, z, r * 1.7], [x + 3, (262 + y) / 2, z - 3, r], [x + 1, y, z + 4, r * 0.25]], r, 8, 4); // rocks hanging below
  shaft(100, -72, 19, 214, 306, 0.35); // the Well
  oval([62, 214, -40], [58, 34, 50]); oval([20, 222, -10], [36, 24, 30]); // the Heart
  L.bore([[60, 200, -20], [38, 172, 30], [16, 138, 78]], 19, 4, 1, 2); // the way out below
  L.bore([[-240, 262, 20], [-150, 258, 34], [-70, 246, 26], [20, 226, -10], [62, 218, -40], [130, 238, -48], [235, 254, -30]], 14.5, 3, 1, 2); // the Gallery
  L.bore([[-150, 330, -20], [-112, 334, -72], [-84, 336, -118], [-60, 330, -180]], 11, 3, 1, 1.5); // through the hill
  L.root([[-172, 292, 82, 17], [-214, 332, 112, 11], [-212, 338, 150, 9], [-176, 316, 176, 10], [-138, 288, 168, 16]], 10, 8, 3); // the arch over the south-west rim
  L.solid(p => Math.max(Math.hypot(p[0] + 28, p[2] - 168) - 27 + noise3(p[0] * 0.09, 1, p[2] * 0.09) * 4, Math.abs(p[1] - 211) - 5), [[-66, 196, 130], [10, 226, 206]], 7); // the ledge under the rim
  L.root([[-28, 212, 160, 8], [-26, 240, 128, 13]], 9, 7, 2);

  // ---- the Teeth, standing in the clouds below it
  const TEETH = [[-20, -130, 17, 118], [58, -98, 12, 82], [-92, -72, 14, 96], [-40, -18, 11, 74], [96, -10, 15, 104], [38, 92, 12, 66], [-74, 62, 16, 112], [-150, 10, 11, 80], [-8, 152, 14, 98], [120, 96, 10, 76], [-128, 138, 12, 70]];
  for (const [x, z, r, y] of TEETH) L.root([[x, -36, z, r * 1.75], [x + 3, y * 0.5, z - 2, r], [x - 2, y - 4, z + 2, r * 0.62]], r, 5, 3);

  // ---- the Eye: a ring of rock standing on its own island
  isle([0, 278, -470], 62, 74, { seed: 7.2 });
  L.solid(p => { const a = Math.atan2(p[1] - EYE[1], p[0]), t = 17 + 5 * noise3(Math.cos(a) * 1.6 + 2, 3, Math.sin(a) * 1.6) + 5 * Math.max(0, -Math.sin(a)); return Math.hypot(Math.hypot(p[0], p[1] - EYE[1]) - 72, p[2] - EYE[2]) - t + noise3(p[0] * 0.07, p[1] * 0.07, p[2] * 0.07) * 3.5; }, [[-108, 244, -505], [108, 460, -435]], 9);

  // ---- the Horn, highest of all, and far below it the Basin
  const horn = (dx, dz) => 74 * Math.pow(smooth(58, 2, Math.hypot(dx + 16, dz + 20)), 1.3) * (1 + 0.35 * noise3(dx * 0.05, 2, dz * 0.05)); horn.high = 100;
  isle(HORN, 82, 150, { relief: horn, seed: 11.4, lip: 12, rough: 4.5 });
  L.bore([[HORN[0] - 100, 548, HORN[2] + 20], [HORN[0] - 40, 546, HORN[2] + 2], [HORN[0] + 10, 540, HORN[2] - 26], [HORN[0] + 40, 536, HORN[2] - 100]], 13, 3, 1, 1.5); oval([HORN[0] - 12, 544, HORN[2] - 10], [28, 19, 27]);
  isle(BASIN, 92, 80, { seed: 5.5, relief: (dx, dz, q) => 13 * smooth(0.5, 0.8, q) * smooth(1.08, 0.86, q) }); L.carve(p => Math.hypot(p[0] - BASIN[0], (p[1] - BASIN[1] - 16) * 1.35, p[2] - BASIN[2]) - 50, [[360, 40, -295], [480, 130, -175]], 5, 0.8);
  L.bore([[BASIN[0] + 12, 84, BASIN[2] + 14], [BASIN[0] + 26, 70, BASIN[2] + 30], [BASIN[0] + 50, 64, BASIN[2] + 50], [BASIN[0] + 96, 60, BASIN[2] + 100]], 12, 3, 1, 1);

  // ---- rock bridges to the east
  isle([312, 292, 24], 50, 62, { seed: 1.9 }); isle([468, 262, 76], 66, 82, { seed: 9.1, relief: (dx, dz) => 16 * smooth(46, 10, Math.hypot(dx - 10, dz)) });
  L.root([[178, 291, 10, 15], [224, 305, 14, 9], [258, 303, 20, 8.5], [292, 288, 24, 15]], 9, 9, 2.2); L.root([[335, 288, 34, 14], [372, 299, 46, 8], [404, 288, 56, 7.5], [440, 260, 68, 15]], 8, 8, 2.2); L.root([[338, 268, 8, 13], [380, 244, 2, 7], [420, 238, 26, 8], [448, 240, 52, 13]], 8, 7, 2);
  L.bore([[468, 238, -20], [470, 240, 40], [462, 238, 84], [470, 234, 170]], 13, 3, 1, 1.5); oval([466, 240, 76], [30, 20, 28]);

  // ---- the Stairs: four islands over each other, each pours onto the next, one hole goes straight down through all of them
  const step = k => { const c = STAIR[k], n = STAIR[k + 1] || [AXIS[0] - 60, 0, AXIS[1] - 60], l = Math.hypot(n[0] - c[0], n[2] - c[2]); return [(n[0] - c[0]) / l, (n[2] - c[2]) / l]; };
  STAIR.forEach((c, k) => { isle(c, 63, 30, { seed: 2 + k * 3.3, lobes: 0.1 }); shaft(AXIS[0], AXIS[1], 14.5, c[1] - 62, c[1], 0.15); });
  STAIR.forEach((c, k) => { // a pool on the far side of the hole and a stream from it over the rim
    const u = step(k), s = [-u[1], u[0]], x = c[0] + s[0] * 36, z = c[2] + s[1] * 36, y = c[1]; L.carve(p => Math.hypot(p[0] - x, (p[1] - y - 2) * 1.7, p[2] - z) - 13, [[x - 24, y - 20, z - 24], [x + 24, y + 14, z + 24]], 3, 0.4);
    L.bore([[x, y + 2, z], [x + u[0] * 30, y + 1.5, z + u[1] * 30], [x + u[0] * 80, y, z + u[1] * 80]], 6, 2.5, 0.4, 0.5); L.water(y - 2.2, [c[0] - 72, c[2] - 72, c[0] + 72, c[2] + 72], 4);
  });
  const S2 = STAIR[2], w2 = step(2), v2 = [-w2[1], w2[0]], cave = [S2[0] + v2[0] * 36 + w2[0] * 22, S2[1] - 27, S2[2] + v2[1] * 36 + w2[1] * 22]; // a cave behind one of the falls
  L.solid(p => Math.hypot(p[0] - cave[0], (p[1] - cave[1]) * 1.15, p[2] - cave[2]) - 25, [cave.map(v => v - 38), cave.map(v => v + 38)], 8); L.bore([[cave[0] + w2[0] * 44, cave[1] + 2, cave[2] + w2[1] * 44], [cave[0] + w2[0] * 16, cave[1] + 1, cave[2] + w2[1] * 16], [cave[0] - w2[0] * 4, cave[1], cave[2] - w2[1] * 4]], 11.5, 3, 1, 0.8); shaft(AXIS[0], AXIS[1], 14.5, S2[1] - 62, S2[1], 0.15);

  // ---- the Mills, the Temple
  isle(MILL, 88, 78, { seed: 4.4, relief: (dx, dz) => 9 * smooth(30, 8, Math.hypot(dx + 40, dz + 12)) + 7 * smooth(30, 8, Math.hypot(dx - 42, dz + 24)) }); L.bore([[MILL[0] - 110, 384, MILL[2] + 10], [MILL[0], 376, MILL[2]], [MILL[0] + 110, 386, MILL[2] - 10]], 15, 3, 1, 1.5);
  isle(TEMPLE, 94, 100, { seed: 8.8, bump: 1.5 });

  // ---- the Hollow: a shell with four ways in and a rock hanging in the middle
  {
    const [x, y, z] = HOLLOW; isles.push({ x, y: y + 60, z, R: 1, lip: 0, bare: true });
    L.solid(p => Math.hypot(p[0] - x, (p[1] - y) * 1.08, p[2] - z) - 92 + noise3(p[0] * 0.035, p[1] * 0.04, p[2] * 0.035) * 9 + noise3(p[0] * 0.09, p[1] * 0.1, p[2] * 0.09) * 3, [[x - 112, y - 108, z - 112], [x + 112, y + 108, z + 112]], 4); L.carve(p => Math.hypot(p[0] - x, (p[1] - y) * 1.08, p[2] - z) - 66 + noise3(p[0] * 0.05, p[1] * 0.05, p[2] * 0.05) * 5, [[x - 84, y - 80, z - 84], [x + 84, y + 80, z + 84]], 4, 1);
    for (const [d, r] of [[[1, 0.12, 0.2], 21], [[-0.45, 0.05, 1], 17], [[0.05, 1, 0], 23], [[0.3, -0.75, -0.75], 15]]) { const l = Math.hypot(...d); L.bore([0.45, 0.8, 1.3].map(k => [x, y, z].map((v, i) => v + d[i] / l * 92 * k)), r, 5, 1, 1.5); }
    isle([x, y - 6, z], 19, 20, { lip: 5, k: 1, seed: 6, bump: 1, rough: 1.5 }); isles.at(-1).bare = true;
  }

  // ---- the Tree
  isle(TREE, 96, 46, { seed: 3.9, relief: (dx, dz) => 9 * smooth(62, 14, Math.hypot(dx, dz)) });
  // ---- stepping stones in between
  const SMALL = [[-196, 372, -330, 24], [-300, 300, -60, 21], [-228, 236, 150, 26], [-150, 350, 330, 24], [190, 372, 330, 26], [205, 210, 205, 28], [290, 172, -110, 27], [150, 330, -270, 22], [-560, 420, -20, 27], [540, 400, -40, 26], [250, 440, 520, 24], [-230, 170, -300, 30], [530, 170, 250, 27], [-420, 420, 470, 28], [-120, 120, 330, 26], [560, 330, -480, 26]];
  for (const [x, y, z, r] of SMALL) isle([x, y, z], r, r * 1.25, { lip: 5, bump: 1.4, rough: 2 });
  L.buildTerrain();
  for (let i = 0; i < L.v.length / 3; i++) if (Math.hypot(...HOLLOW.map((v, k) => L.v[i * 3 + k] - v)) < 38) L.m[i * 4 + 2] = 0; // daylight on the rock in the Hollow
  // the lip of earth under the grass
  for (let i = 0; i < L.v.length / 3; i++) {
    const x = L.v[i * 3], y = L.v[i * 3 + 1], z = L.v[i * 3 + 2]; if (L.n[i * 3 + 1] > 0.75) continue;
    for (const o of isles) { const dy = o.y - y, r = Math.hypot(x - o.x, z - o.z); if (dy > -4 && dy < o.lip + 4 && r > o.R * 0.6 && r < o.R * 1.4) { L.m[i * 4 + 1] = Math.max(L.m[i * 4 + 1], 255 * smooth(o.lip + 3, o.lip * 0.4, dy)); break; } }
  }

  // ---- start places and tanks. First the middle
  const on = (name, x, z, from, yaw, level, o = {}, s = 12, h = 1.6) => { const y = surf(x, z, from) + h; stage([x, y, z], level, s, h + 5); target(name, [x, y + 1.28, z], yaw, level, o); return y; };
  start('Pad', 0, 0, 0, { y: 303.6, s: 46 }); on('Meadow', 34, -146, 330, 0.4, 1);
  for (const [y, m] of [[290, 17], [250, 18]]) ring([100, y, -72], [0, 1, 0], 14, m, { t: 1.3 }); on('Heart', 74, -34, 214, -0.6, 2);
  ring([-196, 260, 27], [1, 0, 0.1], 11.5); ring([196, 248, -38], [1, 0, 0.2], 11.5); gap([-70, 246, 26], [1, -0.1, 0], 14); gap([26, 155, 54], [0.3, 0.6, -0.8], 18); ring([-86, 336, -115], [0.3, 0, -1], 9, 16, { t: 1.2 }); gap([-206, 312, 128], [1, 0, 0.35], 17);
  on('Ledge', -28, 178, 226, 0.2, 3, {}, 10, 1.4);
  { const [x, z, , y] = TEETH[6], g = surf(x - 2, z + 2, y + 20); stage([x - 2, g + 2, z + 2], 3, 10, 7); target('Teeth', [x - 2, g + 3.28, z + 2], 1, 3); } ring([-6, 62, -72], [1, 0, 0.3], 11, 18); ring([66, 58, 40], [0.3, 0, 1], 11, 18);
  // an old aqueduct, and a village round the first tank
  L.viaduct([[176, 324, 18], [126, 324, 152]], { w: 7, span: 36, base: 292, rise: 13, rail: false, ballast: false, bed: 1 }); for (const t of [0.375, 0.625]) gap([176 - 50 * t, 311, 18 + 134 * t], [134, 0, 50], 9);
  const hut = (x, z, yaw, w = 8, d = 10, h = 5) => { const y = surf(x, z, 330) - 1.5, c = Math.cos(yaw), k = Math.sin(yaw), q = (a, b, e) => [x + a * c + e * k, y + b, z - a * k + e * c], A = w / 2 + 0.9, D = d / 2 + 0.8, H = h + 1.5; L.box([x, y + H / 2, z], [w, H, d], yaw, 6); L.hexa([q(-A, H, -D), q(A, H, -D), q(A, H, D), q(-A, H, D), q(-0.2, H + w * 0.55, -D), q(0.2, H + w * 0.55, -D), q(0.2, H + w * 0.55, D), q(-0.2, H + w * 0.55, D)], 9); L.box(q(0, 3.2, d / 2), [1.8, 3.4, 0.3], yaw, 8); for (const a of [-1, 1]) L.box(q(a * w / 2, 4, 0), [0.3, 1.6, 2], yaw, 11); L.box(q(w * 0.25, H + w * 0.42, d * 0.2), [1.3, 3.4, 1.3], yaw, 1); };
  const HUTS = [[4, -170, 0.3], [18, -122, 1.2], [58, -166, -0.5], [62, -136, 1.9, 7, 8], [-12, -142, 1.5, 9, 12, 6], [32, -178, 0.1, 7, 8]]; for (const h of HUTS) hut(...h);
  // the Eye
  ring([0, 358, -470], [0, 0, 1], 24, 16, { t: 2, k: 20 }); on('Eye', 0, -440, 330, 0, 1);
  // the Horn and the Drop: rings all the way down
  start('Horn', HORN[0] + 38, HORN[2] + 40, -2.45, { y: surf(HORN[0] + 38, HORN[2] + 40, 640) + 2.4 }); on('Horn', HORN[0] - 12, HORN[2] - 8, 545, 0.8, 2, {}, 11);
  for (let i = 0; i < 5; i++) ring([410 + i * 2.5, 500 - i * 82, -262 + i * 7], [0, 1, 0], 17 - i * 1.6, i > 2 ? 18 : 17, { t: 1.6, k: 16 });
  on('Basin', BASIN[0] - 10, BASIN[2] - 8, 110, 2.4, 2, {}, 13); { const x = BASIN[0] + 40, z = BASIN[2] + 42, y = surf(x, z, 66); stage([x, y + 1.2, z], 3, 9, 4); target('Drain', [x, y + 2.48, z], 0.8, 3, { secret: 1 }); }
  start('Basin', BASIN[0] - 62, BASIN[2] + 42, -1, { y: surf(BASIN[0] - 62, BASIN[2] + 42, 140) + 3.8, s: 20 });
  // the bridges
  start('Bridges', 312, 24, -1.75, { y: 297.3 }); on('Bridge cave', 464, 78, 244, 0.1, 2, {}, 11); gap([372, 270, 28], [0, 0, 1], 16); ring([252, 276, 18], [0.1, 0, 1], 11); ring([470, 239, 14], [0, 0, 1], 10.5);
  // the Stairs
  for (let k = 0; k < 4; k++) ring([AXIS[0], STAIR[k][1] - 12, AXIS[1]], [0, 1, 0], 11.5, k > 1 ? 18 : 17, { t: 1.2 });
  const back = k => { const u = step(k); return [STAIR[k][0] + u[1] * 34, STAIR[k][2] - u[0] * 34]; }; start('Stairs', ...back(0), 0.9, { y: STAIR[0][1] + 3, s: 20 });
  on('Stairs', ...back(3), STAIR[3][1] + 20, 0.6, 1); { const y = surf(...[cave[0], cave[2], cave[1]]); stage([cave[0], y + 1.2, cave[2]], 2, 9, 4, Math.atan2(w2[0], w2[1])); target('Behind the fall', [cave[0], y + 2.48, cave[2]], Math.atan2(w2[0], w2[1]), 2, { secret: 1 }); }
  // the Mills
  start('Mills', MILL[0] + 4, MILL[2] + 46, 0.1, { y: surf(MILL[0] + 4, MILL[2] + 46, 440) + 2.6 });
  for (const [dx, dz, h, w, s, yaw] of [[-42, -14, 52, 32, 0.75, 3.0], [42, -26, 44, 27, -0.9, 3.35]]) {
    const x = MILL[0] + dx, z = MILL[2] + dz, g = surf(x, z, 460) - 3, y = g + h, a = [Math.sin(yaw), Math.cos(yaw)]; L.cyl([x, g, z], [x, y, z], 9, 5.6, 6, 10); for (const q of [0.3, 0.62]) L.cyl([x, g + h * q, z], [x, g + h * q + 2, z], 9.6 - 3.4 * q, 9.4 - 3.4 * q, 9, 10); L.cyl([x, y, z], [x, y + 8, z], 7, 0.6, 9, 10); L.beam([x, y - 1, z], [x + a[0] * 11, y - 1, z + a[1] * 11], 2, 2, 8);
    L.movers.push({ type: 'spin', c: [x + a[0] * 10.5, y - 1, z + a[1] * 10.5], arms: 4, size: [w, 6, 1], r0: 2, speed: s, yaw, mat: s > 0 ? 6 : 10 });
  }
  on('Mills', MILL[0] - 2, MILL[2] - 62, 440, 3.1, 2); ring([MILL[0], 377, MILL[2]], [1, 0, 0], 11.5);
  L.movers.push({ type: 'spin', c: [MILL[0] + 62, 381.5, MILL[2] - 6], arms: 2, size: [10, 4, 2], r0: 1, speed: 1.3, yaw: Math.PI / 2, mat: 7 }); gap([MILL[0] + 62, 381.5, MILL[2] - 6], [1, 0, 0], 14);
  // the Temple: a round of columns, some fallen
  {
    const [x, y, z] = TEMPLE, n = 10, P = (i, h, r = 40) => [x + Math.cos(i / n * TAU) * r, h, z + Math.sin(i / n * TAU) * r], up = [30, 30, 30, 30, 12, 30, 30, 19, 30, 30];
    L.cyl([x, y - 5, z], [x, y + 2.4, z], 47, 45, 6, 20);
    for (let i = 0; i < n; i++) { const [a, , c] = P(i, 0); L.cyl([a, y, c], [a, y + up[i], c], 3.2, 2.6, 6, 8); L.box([a, y + 3.2, c], [8, 2, 8], -i / n * TAU, 1); if (up[i] > 25) { L.box([a, y + 30.6, c], [8, 2, 8], -i / n * TAU, 1); if (up[(i + 1) % n] > 25) L.beam(P(i, y + 34), P(i + 1, y + 34), 6, 5, 6); } }
    for (const i of [1.5, 5.5]) gap(P(i, y + 17), [Math.cos(i / n * TAU), 0, Math.sin(i / n * TAU)], 10); L.beam(P(4, y + 5, 52), P(4.6, y + 4, 64), 5, 5, 6);
    ring([x, y + 40, z], [0, 1, 0], 17, 16, { t: 1.4, k: 18 }); stage([x, y + 5, z], 1, 13, 4); target('Temple', [x, y + 6.28, z], 0.6, 1); start('Temple', x + 68, z + 16, -2.6, { y: surf(x + 68, z + 16, y + 20) + 2.6, s: 20 });
  }
  // crystals on the walls of a cave round c, no further away than r
  const gems = (R, c, r, n, low, long) => {
    for (let i = 0, k = 0; i < 400 && k < n; i++) { const a = R() * TAU, e = low + R() * (1 - low), s = Math.sqrt(1 - e * e), d = [Math.cos(a) * s, e, Math.sin(a) * s]; let t = r * 0.3; while (t <= r + 1 && L.inside(d.map((v, j) => c[j] + v * t)) > 0) t++; if (t > r) continue; const l = Math.min(t * 0.4, 5 + R() * long); for (const [u, w] of [[1, 1], [0.62, 0.7], [0.5, 0.6]]) { const o = [0, 0, 0].map(() => (R() - 0.5) * (u < 1 ? 7 : 1)); L.cyl(d.map((v, j) => c[j] + v * (t + 3) + o[j] * 0.4), d.map((v, j) => c[j] + v * (t - l * u) + o[j]), (1.7 + R() * 1.6) * w, 0.2, CRYSTAL, 5, false); } k++; }
  };
  { const [x, y, z] = HOLLOW; on('Hollow', x, z, y + 14, 0.4, 2, {}, 11, 1.2); ring([x + 84, y + 11, z + 17], [1, 0.12, 0.2], 15, 18); ring([x, y + 80, z], [0, 1, 0], 17, 18); gap([x - 33, y + 4, z + 74], [-0.45, 0, 1], 16); gap([x + 25, y - 60, z - 62], [0.3, -0.75, -0.75], 14); gems(rng(4), HOLLOW, 78, 26, -0.95, 13); start('Hollow', -300, -60, 0.86, { y: surf(-300, -60, 330) + 2, s: 22 }); }
  { const R = rng(9); for (const [c, r, n] of [[[62, 214, -40], 64, 16], [[-120, 254, 30], 22, 6], [[150, 242, -46], 22, 5], [[466, 240, 76], 34, 8], [[323, 544, -360], 32, 8], [[20, 377, 445], 22, 5]]) gems(R, c, r, n, -0.6, 7); }

  // ---- the Tree: legs one can fly through, a crown, and roots hanging far below its island
  {
    const [x, , z] = TREE, g = TREE[1] + 9, R = rng(12), W = (a, b, r, s) => L.cyl(a, b, r, s, 8, 8, false);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.5, c = Math.cos(a), s = Math.sin(a), f = surf(x + c * 34, z + s * 34, g + 20); W([x + c * 37, f - 5, z + s * 37], [x + c * 24, g + 20, z + s * 24], 6.5, 5); W([x + c * 24, g + 20, z + s * 24], [x + c * 5, g + 44, z + s * 5], 5.2, 6.5); }
    W([x, g + 38, z], [x + 3, g + 84, z - 2], 11, 8); gap([x, g + 17, z], [Math.cos(0.5 + Math.PI / 4), 0, Math.sin(0.5 + Math.PI / 4)], 13);
    const crown = [[0, 112, 0, 34], [36, 98, 10, 27], [-34, 100, 14, 28], [8, 96, -38, 27], [-12, 98, 38, 26], [30, 118, -26, 23], [-28, 122, -22, 24], [56, 84, -18, 18], [-56, 86, -8, 19], [12, 132, 14, 25], [-40, 82, 42, 16], [34, 82, 44, 17]];
    crown.forEach(([a, h, c, r], i) => { L.ball([x + a, g + h, z + c], r, i % 3 === 1 ? BLOOM2 : BLOOM, r * 0.72, i * 3.1, 10, 7); if (i) W([x + 2, g + 66 + (i % 3) * 5, z], [x + a * 0.9, g + h - r * 0.4, z + c * 0.9], 3.6, 1.8); });
    for (let i = 0; i < 26; i++) { // roots
      const a = i * 2.4, r = 16 + 11.5 * Math.sqrt(i), X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, y = roof(X, Z, 120); if (y > 300 || Math.hypot(X - x + 14, Z - z - 10) < 20) continue; let p = [X, y + 6, Z], w = 2.6 + R() * 2.2; const n = 3 + (R() * 2 | 0);
      for (let k = 0; k < n; k++) { const q = [p[0] + (R() - 0.5) * 17, p[1] - 17 - R() * 12, p[2] + (R() - 0.5) * 17]; if (q[1] < 45) break; W(p, q, w, w * 0.72); w *= 0.72; p = q; }
    }
    const kx = x - 14, kz = z + 10, ky = 128; for (const [a, b] of [[-9, -9], [9, -9], [9, 9], [-9, 9]]) W([kx + a * 1.4, roof(kx + a * 1.4, kz + b * 1.4, ky + 4) + 5, kz + b * 1.4], [kx + a * 0.8, ky - 2, kz + b * 0.8], 1.5, 1.1); stage([kx, ky, kz], 3, 13, 2.4); target('Roots', [kx, ky + 1.28, kz], 0.9, 3);
    on('Tree', x, z, g + 12, 0.8, 1); start('Tree', x + 66, z - 34, 1.1, { y: surf(x + 66, z - 34, 270) + 2.4, s: 20 });
    { const a = [x - 46, g + 63, z - 48]; W([x, g + 60, z], [a[0], a[1] - 5, a[2]], 4, 2.6); L.cyl([a[0], a[1] - 3, a[2]], a, 6, 8.5, 8, 10); target('Nest', [a[0], a[1] + 1.28, a[2]], 2.4, 3, { secret: 1 }); }
    for (const [h, a] of [[150, 0.3], [110, 2.1]]) ring([x + Math.cos(a) * 44, h, z + Math.sin(a) * 44], [-Math.sin(a), 0, Math.cos(a)], 9, 18);
  }

  // ---- what moves: drifting shards, one with a tank, and a balloon. src/looks/sky-islands.js gives them their shape
  const drift = (a, b, period, r, tank) => { const y = r * 0.42; if (tank) target(tank, [a[0], a[1] + y / 2 + 1.28, a[2]], 0.5, 3, { mover: L.movers.length }); L.movers.push({ type: 'slide', a, b, size: [r * 2, y, r * 2], period, mat: 0, look: 'isle' }); const d = v => [v[0], v[1] - y * 1.2, v[2]]; L.movers.push({ type: 'slide', a: d(a), b: d(b), size: [r * 1.1, y * 1.5, r * 1.1], period, mat: 0, look: 'none' }); };
  drift([98, 438, -478], [98, 474, -478], 13, 13); drift([176, 486, -446], [204, 486, -470], 17, 14); drift([252, 530, -432], [252, 500, -404], 15, 12); drift([166, 420, -376], [120, 440, -392], 21, 12, 'Shard'); drift([-540, 306, 60], [-500, 340, 100], 24, 15); drift([-330, 250, 20], [-330, 290, 20], 16, 13);
  { const a = [180, 452, 150], b = [120, 512, 90], up = v => [v[0], v[1] + 34, v[2]], o = { type: 'slide', period: 26 }; target('Balloon', [a[0], a[1] + 2.28, a[2]], 0.4, 3, { mover: L.movers.length }); L.movers.push({ ...o, a, b, size: [11, 2, 11], mat: 8, look: 'balloon' }, { ...o, a: up(a), b: up(b), size: [25, 27, 25], mat: 9, look: 'none' }); }
  on('Far rock', -420, 470, 440, 0.4, 2, { secret: 1 }, 11);

  // ---- waterfalls: [from, to, width], drawn by the look
  const fall = (a, b, w) => falls.push([a.map(Math.round), b.map(Math.round), w]);
  { let z = 238; while (z > 150 && L.inside([92, 286, z]) > 0) z--; fall([92, 297, z + 1], [97, 5, z + 14], 15); }
  STAIR.forEach((c, k) => { const u = step(k), X = c[0] - u[1] * 36, Z = c[2] + u[0] * 36; let t = 86; while (t > 10 && L.inside([X + u[0] * t, c[1] - 9, Z + u[1] * t]) > 0) t--; const n = STAIR[k + 1]; fall([X + u[0] * (t - 1), c[1] - 2, Z + u[1] * (t - 1)], [X + u[0] * (t + 8), n ? surf(X + u[0] * (t + 8), Z + u[1] * (t + 8), c[1] - 20) || 5 : 5, Z + u[1] * (t + 8)], 9); });
  for (const [x, z, a, y] of [[0, 0, 3.6, 300], [0, 0, 5.1, 300], [TEMPLE[0], TEMPLE[2], 2.6, TEMPLE[1]], [468, 76, 0.7, 262], [TREE[0], TREE[2], 3.3, TREE[1]]]) { let t = 260; const c = Math.cos(a), s = Math.sin(a); while (t > 20 && L.inside([x + c * t, y - 7, z + s * t]) > 0) t--; fall([x + c * (t + 1), y - 5, z + s * (t + 1)], [x + c * (t + 11), 5, z + s * (t + 11)], 7); }

  // ---- woods, rocks, and green hanging over the rims
  const R = rng(23), T = [], A = L.arena, far = (x, y, z) => A.starts.every(s => Math.hypot(s.p[0] - x, s.p[2] - z) > (s.name === 'Pad' ? 44 : 24) || Math.abs(s.p[1] - y) > 60) && A.targets.every(s => Math.hypot(s.p[0] - x, s.p[2] - z) > 17 || Math.abs(s.p[1] - y) > 50) && A.rings.every(s => Math.hypot(s.c[0] - x, s.c[2] - z) > s.r + 9 || Math.abs(s.c[1] - y) > 40);
  const near = (x, z, c, r) => Math.hypot(x - c[0], z - c[1]) < r, wet = (x, y, z) => L.waters.some(w => Math.abs(w.y - y) < 6 && y < w.y + 1.4 && x > w.box[0] && x < w.box[2] && z > w.box[1] && z < w.box[3]);
  for (let i = 0; i < 6000 && T.length < 190; i++) {
    const o = isles[Math.pow(R(), 1.7) * isles.length | 0], a = R() * TAU, q = Math.sqrt(R()) * 0.88, x = o.x + Math.cos(a) * q * o.R, z = o.z + Math.sin(a) * q * o.R;
    if (o.bare || o.y === TREE[1] && q < 0.62 || near(x, z, [TEMPLE[0], TEMPLE[2]], 52) || near(x, z, [HORN[0], HORN[2]], 90) && o.y > 500 || o.y === 300 && (HUTS.some(h => near(x, z, h, 12)) || flat([[176, 18], [126, 152]], x, z) < 12) || near(x, z, [MILL[0], MILL[2] - 10], 62) || T.some(t => Math.hypot(t[0] - x, t[2] - z) < 8.5 && Math.abs(t[1] - o.y) < 40)) continue;
    const y = surf(x, z, o.y + 100); if (y < o.y - 5 || y > o.y + 34 || !far(x, y, z) || Math.abs(surf(x + 4, z, y + 12) - y) > 3 || Math.abs(surf(x, z + 4, y + 12) - y) > 3 || wet(x, y, z)) continue; T.push([x, y, z]);
    if (R() < 0.16) { L.ball([x, y + 0.6, z], 2 + R() * 2.6, 0, 2 + R() * 2, x, 7, 4); continue; }
    const h = 5 + R() * 6, r = 3.4 + R() * 2.8, m = R() < 0.09 ? BLOOM : 12; L.cyl([x, y - 2, z], [x, y + h, z], 0.9, 0.6, 8, 5, false); L.ball([x, y + h + r * 0.5, z], r, m, r * 0.95, x, 6, 4); if (R() < 0.45) L.ball([x + r * 0.7, y + h - r * 0.1, z + r * 0.4], r * 0.62, m, r * 0.55, z, 6, 4);
  }
  for (const o of isles) if (!o.bare) for (let i = 0, n = Math.round(o.R / 5); i < n; i++) {
    const a = (i + R() * 0.8) / n * TAU, c = Math.cos(a), s = Math.sin(a); let t = o.R * 1.4; while (t > 5 && L.inside([o.x + c * t, o.y - 5, o.z + s * t]) > 0) t -= 0.7;
    const X = o.x + c * (t + 0.7), Z = o.z + s * (t + 0.7), l = 7 + R() * 17; if (falls.some(f => Math.hypot(f[0][0] - X, f[0][2] - Z) < 13)) continue; L.cyl([X - c * 1.5, o.y - 1, Z - s * 1.5], [X + c * 1.6, o.y - 5 - l, Z + s * 1.6], 1.7, 0.2, 12, 4, false);
  }
  // roots under the middle island, to weave through on the way to the ledge
  for (let i = 0; i < 30; i++) {
    const a = 0.9 + i * 0.2 + R() * 0.12, r = 70 + R() * 95, x = Math.cos(a) * r, z = Math.sin(a) * r, y = roof(x, z, 130); if (y > 292 || Math.hypot(x + 28, z - 178) < 27 || Math.hypot(x - 16, z - 78) < 30) continue;
    let p = [x, y + 5, z], w = 1.8 + R() * 1.8; for (let k = 0; k < 3; k++) { const q = [p[0] + (R() - 0.5) * 13, p[1] - 11 - R() * 12, p[2] + (R() - 0.5) * 13]; L.cyl(p, q, w, w * 0.65, 8, 6, false); w *= 0.65; p = q; }
  }
  for (const { y, box: [x0, z0, x1, z1], c } of L.waters) { // like L.buildWater(), but only where there is ground below: not out in the air past a rim
    const X = Math.ceil((x1 - x0) / c), Z = Math.ceil((z1 - z0) / c), W = X + 1, D = [], G = [], V = new Map();
    for (let z = 0; z <= Z; z++) for (let x = 0; x <= X; x++) { const p = [x0 + x * c, y, z0 + z * c], d = L.inside(p); D.push(d); G.push(d < 0 || [3, 6, 9, 12, 15].some(h => L.inside([p[0], y - h, p[2]]) < 0)); }
    const vtx = k => { if (!V.has(k)) { V.set(k, L.v.length / 3); L.v.push(x0 + k % W * c, y, z0 + (k / W | 0) * c); L.n.push(0, 1, 0); L.m.push(5, clamp(128 + D[k] * 8, 0, 255), 0, 255); } return V.get(k); };
    for (let z = 0; z < Z; z++) for (let x = 0; x < X; x++) { const k = x + z * W, q = [k, k + 1, k + W, k + W + 1]; if (Math.max(...q.map(i => D[i])) < -0.3 || !q.every(i => G[i])) continue; const [a, b, d, e] = q.map(vtx); L.i.push(a, d, b, b, d, e); }
  }
});
