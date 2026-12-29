// Levels 1 to 10 for thrust-only flight; 11 to 20 are in levels2.mjs. Forward is -Z. path = [x, y, z, clearance]; valley = [x, floorY, z, half width].
// Rule of thumb for widths: a turn at speed v needs about v * v / 75 m to stop the old direction plus v * 0.35 m to swing the nose.
// So a hard turn wants 25 m each side for 30 m/s, 60 m for 55 m/s. Early levels give the second, late ones the first.
import { Level, noise3, ridge, smooth, lerp, sdBox, sdCap, smin } from './kit.mjs';

const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const valley = ({ wall = 40, run = 45, rough = 3, hills = 26, seed = 0, terrace = 0, bump = 1.2 } = {}) => (p, c) => {
  const e = c.d + noise3(p[0] * 0.021 + seed, 3.7, p[2] * 0.021) * 7;
  let k = smooth(c.w, c.w + run, e);
  if (terrace) { const q = k * terrace, i = Math.floor(q); k = (i + smooth(0.25, 0.75, q - i)) / terrace; }
  const far = smooth(c.w + run * 0.5, c.w + run + 90, e);
  const h = c.y + wall * k + far * (ridge(p[0] * 0.009 + seed, 1.3, p[2] * 0.009, 4) * hills) + noise3(p[0] * 0.06, seed, p[2] * 0.06) * bump;
  const n = rough ? noise3(p[0] * 0.075 + seed, p[1] * 0.1, p[2] * 0.075) * rough * smooth(0.02, 0.3, k) + noise3(p[0] * 0.19, p[1] * 0.24, p[2] * 0.19) * rough * 0.35 * smooth(0.1, 0.4, k) : 0;
  return (p[1] - h) * 0.62 + n;
};
// standing room: levels the ground under a slab. top = y of the slab
const slab = (L, x, top, z, s = 18, mark = false) => {
  const r = s / 2 + 2; L.solid(p => sdBox(p, [x, top - 12.5, z], [r, 9, r]) - 2, [[x - r - 12, top - 40, z - r - 12], [x + r + 12, top + 8, z + r + 12]], 5);
  L.carve(p => sdBox(p, [x, top + 9, z], [r - 1, 8.4, r - 1]) - 1, [[x - r - 8, top - 4, z - r - 8], [x + r + 8, top + 26, z + r + 8]], 2, 0);
  (L.slabs ??= []).push([x, top, z, s, mark]);
};
// free-standing pad to rest on, on its own pillar
const perch = (L, x, top, z, foot, s = 13) => { L.box([x, top - 0.8, z], [s, 1.6, s], 0, 1, { t: 1 }); L.box([x, top - 0.3, z], [s + 0.9, 0.5, s + 0.9], 0, 7); L.pillar(x, z, 5.5, foot, top - 1.6); };
const bridge = L => (x, y, z, yaw, w = 5, h = 1.4) => {
  const c = Math.cos(yaw), s = Math.sin(yaw), end = q => { let r = 20; while (r < 90 && L.inside([x + q * c * r, y, z - q * s * r]) > -2.5) r++; if (r > 89) console.log('open bridge end', L.id, x, z, q); return r; }, a = end(-1), b = end(1);
  L.deck([[x - c * a, y, z + s * a], [x, y, z], [x + c * b, y, z - s * b]], { w, th: h, bed: 1 });
};
const hill = (L, a, b, r, k = 14, wob = 5) => L.solid(p => sdCap(p, a, b, r) + noise3(p[0] * 0.05, p[1] * 0.06, p[2] * 0.05) * wob, [[0, 1, 2].map(i => Math.min(a[i], b[i]) - r - 24), [0, 1, 2].map(i => Math.max(a[i], b[i]) + r + 24)], k);

export const LEVELS = [];
export { rng, valley, slab, perch, bridge, hill };
export const def = (id, o, build) => LEVELS.push({ id, make() {
  const L = new Level({ id, clearR: 9, ceil: 60, range: 110, cell: 4.5, pad: 125, ...o }), a = L.path[0], b = L.path.at(-1); slab(L, a[0], a[1] - 3, a[2]); if (o.onRoof) L.slabs.push([b[0], b[1] - 2.5, b[2], 18]); else slab(L, b[0], b[1] - 2.5, b[2]);
  build(L); L.buildTerrain(); (L.after || (() => {}))(L);
  for (const [x, y, z, s, m] of L.slabs) { L.box([x, y - 1.8, z], [s, 3.6, s], 0, 1, { t: 1 }); L.box([x, y - 0.35, z], [s + 0.8, 0.5, s + 0.8], 0, m ? 7 : 6); }
  if (o.skirt !== false) { const [x, y, z] = b, t = y - 2.55, q = (r, h) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([u, w]) => [x + u, h, z + w]); L.hexa([...q(34, t - 6), ...q(9.2, t)], 1); } // sloping sides: no edge to trip over just before the tank
  L.buildWater(); return L;
} });

// 1 ── stop in time: long inviting straights, wide corners, a pad behind each corner to catch you
def('green-halt', {
  name: 'Green Halt', theme: 'day', ceil: 75, range: 130, pad: 140,
  path: [[0, 15, 30, 4], [0, 26, -40, 9], [0, 26, -150, 10], [0, 25, -250, 10], [-45, 24, -305, 10], [-130, 22, -320, 10], [-240, 20, -325, 10], [-292, 20, -372, 10], [-300, 20, -460, 10], [-300, 19, -580, 10], [-300, 13, -680, 4]],
  valley: [[0, 11, 110, 44], [0, 10, -250, 46], [-45, 9, -305, 50], [-130, 5, -320, 48], [-240, 3, -325, 50], [-292, 3, -372, 50], [-300, 5, -460, 44], [-300, 9, -680, 42], [-300, 9, -780, 40]], checkpoints: [0, 345, 640]
}, L => {
  L.terrain = valley({ wall: 48, run: 58, rough: 2.4, hills: 34, seed: 2 }); L.water(4.4, [-250, -400, -120, -270]);
  L.after = () => {
    L.viaduct([[-161, 62, -140], [161, 62, -140]], { span: 46, base: -4, w: 10 });
    L.viaduct([[-185, 56, -482], [-185, 56, -167]], { span: 45, base: -14, w: 10, skip: [] });
    L.viaduct([[-461, 58, -540], [-139, 58, -540]], { span: 46, base: -6, w: 10 });
    perch(L, 18, 16, -318, -4); perch(L, -322, 13, -338, -6);
  };
});

// 2 ── sideways: the valley is blocked left and right in turn, the only way on is across, through the arches
def('long-barrow', {
  name: 'Long Barrow', theme: 'noon', ceil: 30, range: 95, pad: 130,
  path: [[-34, 9, 30, 4], [-34, 20, -30, 9], [-34, 20, -130, 9], [0, 20, -185, 9], [34, 20, -240, 9], [34, 20, -268, 9], [0, 20, -323, 9], [-34, 20, -378, 9], [-34, 20, -406, 9], [0, 20, -461, 9], [34, 20, -516, 9], [34, 20, -544, 9], [0, 20, -599, 9], [-30, 20, -650, 9], [-6, 20, -740, 10], [0, 18, -800, 10], [0, 18, -900, 10], [0, 16, -960, 9], [0, 11, -1030, 4]],
  valley: [[0, 5, 110, 66], [0, 4, -640, 66], [-8, 5, -740, 46], [0, 6, -800, 36], [0, 6, -900, 36], [0, 7, -1130, 36]], checkpoints: [0, 250, 560, 830]
}, L => {
  L.terrain = valley({ wall: 50, run: 34, rough: 3, hills: 24, seed: 5 }); hill(L, [-140, 4, -850], [140, 4, -850], 62);
  L.tunnel([[0, 18, -778], [0, 18, -850], [0, 18, -922]], 13.5, { floor: -8.6 });
  L.after = () => {
    L.viaduct([[0, 48, -24], [0, 48, -668]], { span: 46, base: -8, w: 8 });
    // blank walls with one small hole each, in line: thread them and you never have to cross at all
    for (const [s, z] of [[-1, -208], [1, -346], [-1, -484], [1, -622]]) { L.gate([s * 62, 20, z], 0, { w: 124, h: 58, d: 5, hole: 6.6, down: 26 }); L.box([s * 62, 52.4, z], [124, 1.6, 6.4], 0, 6); }
  };
});

// 3 ── fall and catch: four cliffs, with a bridge low enough that you have to fall most of the way
def('weir-street', {
  name: 'Weir Street', theme: 'day', ceil: 46, range: 75, cell: 4, pad: 95,
  path: [[0, 171, 30, 4], [0, 182, -30, 9], [0, 182, -110, 9], [0, 170, -152, 9], [0, 140, -172, 9], [0, 130, -215, 9], [26, 130, -275, 9], [90, 130, -300, 9], [130, 118, -302, 9], [150, 84, -304, 9], [195, 76, -306, 9], [246, 76, -330, 9], [262, 76, -392, 9], [262, 62, -432, 9], [262, 24, -452, 9], [256, 16, -505, 9], [215, 16, -556, 9], [150, 16, -572, 9], [112, 2, -574, 9], [92, -42, -578, 9], [48, -48, -590, 9], [10, -48, -640, 8], [6, -57.5, -715, 4]],
  valley: [[0, 166, 110, 27], [0, 166, -138, 25], [0, 114, -160, 26], [0, 114, -215, 27], [26, 114, -275, 28], [118, 114, -301, 24], [140, 60, -303, 26], [195, 60, -306, 27], [246, 60, -330, 28], [262, 60, -416, 24], [262, 0, -440, 26], [256, 0, -505, 27], [215, 0, -556, 27], [124, 0, -573, 24], [102, -64, -576, 28], [48, -64, -590, 30], [8, -63, -650, 30], [6, -62, -820, 30]], checkpoints: [0, 262, 505, 775]
}, L => {
  L.terrain = valley({ wall: 46, run: 20, rough: 4, hills: 16, seed: 9, bump: 0.8 });
  L.bore([[214, 15, -556], [196, 9, -582], [110, -22, -630], [22, -50, -668]], 7.6, 1.5, 1, 0.8); // the drain: past the last cliff, into a hard right turn
  L.after = () => {
    const span = bridge(L); span(0, 150, -205, 0, 6, 2); span(190, 97, -306, Math.PI / 2, 6, 2); span(262, 36, -480, 0, 6, 2); span(66, -30, -585, Math.PI / 2 - 0.25, 6, 2);
    for (const [x, y, z, yaw] of [[0, 164.4, -137, 0], [117, 112.4, -301, Math.PI / 2], [262, 58.4, -415, 0], [125, -1.6, -573, Math.PI / 2]]) { L.box([x, y + 1.9, z], [50, 0.7, 5], yaw, 6); for (const s of [-19, 19]) L.box([x + Math.cos(yaw) * s, y + 5, z - Math.sin(yaw) * s], [3, 7, 5], yaw, 1); }
  };
});

// 4 ── S-bends: a swing left, a swing right, and slits near the middle, a little left, a little right, for whoever dares
def('pier-nineteen', {
  name: 'Pier Nineteen', theme: 'fog', ceil: 40, range: 95, pad: 120,
  path: [[0, 12, 30, 4], [0, 20, -30, 9], [44, 20, -129, 9], [-44, 20, -255, 9], [44, 20, -375, 9], [-44, 20, -489, 9], [44, 20, -597, 9], [-40, 20, -703, 9], [0, 18, -790, 9], [0, 10.5, -860, 4]],
  valley: [[0, 7, 110, 60], [0, 4, -60, 76], [0, 3, -400, 80], [0, 4, -760, 74], [0, 6, -960, 52]], checkpoints: [0, 285, 566, 830]
}, L => {
  const T = valley({ wall: 60, run: 30, rough: 3.4, hills: 20, seed: 13, bump: 2 }); L.terrain = (p, c) => T(p, c) - noise3(p[0] * 0.025, 8.8, p[2] * 0.025) * 1.6;
  L.water(3.2, [-130, -800, 130, -70]);
  L.after = () => {
    for (const x of [-44, 0, 44]) L.deck([[x, 62, 170], [x, 62, -420], [x, 62, -1020]], { w: 13, th: 2.4, step: 12 });
    const rows = [[-129, 1, 15], [-255, -1, 14.5], [-375, 1, 14], [-489, -1, 13.5], [-597, 1, 13], [-703, -1, 12.5]], Y = (a, b, z) => b - a > 0.5 && L.box([(a + b) / 2, 22, z], [b - a, 77, 5], 0, 1);
    for (const [z, s, g] of rows) { // opening at s * 44, slit in the middle
      const c = s * 44, m = -s * 9, xs = [[-118, m - 4.8], [m + 4.8, 118]]; for (let [a, b] of xs) { if (c - g > a && c + g < b) { Y(a, c - g, z); Y(c + g, b, z); } else Y(a, b, z); }
      for (const q of [-1, 1]) { L.box([c + q * (g + 0.6), 22, z], [1.4, 77, 6.4], 0, 6); L.box([m + q * 5.2, 22, z], [1.2, 77, 6.4], 0, 7); } L.box([c, 5, z], [g * 2, 1.2, 6], 0, 6);
    }
    perch(L, -4, 9, -436, -14, 16); perch(L, -26, 9, -217, -14, 14);
    const near = (x, z, m) => L.route.some(q => Math.hypot(q[0] - x, q[2] - z) < m), R = rng(19);
    for (let z = 130; z > -960; z -= 42) for (const x of [-66, -44, -22, 0, 22, 44, 66]) { const X = x + (R() - 0.5) * 8, Z = z + (R() - 0.5) * 8; if (rows.some(r => Math.abs(r[0] - Z) < 20) || near(X, Z, 19) || Math.abs(X) < 19 && Z < 0 || R() < 0.35) continue; L.pillar(X, Z, 4.4 + R() * 2, -14, 60); }
  };
});

// 5 ── against gravity: up a shaft from ledge to ledge, then two hundred metres straight down with one chance to stop
def('the-chimney', {
  name: 'The Chimney', theme: 'alpine', ceil: 60, range: 56, pad: 125, y0: -45, y1: 290,
  path: [[0, 11, 40, 4], [0, 22, -30, 9], [-4, 20, -120, 9], [0, 20, -200, 10], [2, 24, -262, 10], [5, 50, -276, 10], [8, 90, -279, 10], [10, 135, -284, 10], [6, 185, -292, 10], [0, 222, -314, 10], [-4, 232, -362, 11], [-6, 222, -404, 12], [-8, 170, -436, 12], [-10, 100, -460, 12], [-10, 45, -490, 12], [-8, 24, -550, 11], [0, 20, -640, 10], [0, 12.5, -720, 4]],
  valley: [[0, 6, 120, 28], [0, 6, -100, 28], [0, 6, -300, 28], [0, 6, -480, 46], [-4, 6, -560, 42], [0, 7, -820, 32]], checkpoints: [0, 262, 552, 850]
}, L => {
  const base = valley({ wall: 40, run: 50, rough: 3, hills: 34, seed: 21 });
  L.terrain = (p, c) => {
    const dx = p[0] - 2, dz = p[2] + 312, r = Math.hypot(dx * 0.92, dz) + noise3(p[0] * 0.018, 1, p[2] * 0.018) * 16 * smooth(30, 90, Math.hypot(dx, dz)), y = 214 - smooth(33, 84, r) * 64 - smooth(60, 170, r) * 150 - Math.max(0, r - 165) * 0.5;
    const m = (p[1] - y) * 0.5 + (noise3(p[0] * 0.05, p[1] * 0.055, p[2] * 0.05) * 7 + noise3(p[0] * 0.13, p[1] * 0.16, p[2] * 0.13) * 2.5) * (0.2 + 0.8 * smooth(34, 80, Math.hypot(dx, p[1] - 214, dz + 24))); return smin(base(p, c), m, 14);
  };
  slab(L, -4, 214, -350, 20);
  L.bore([[-2, 20, -140], [0, 20, -200], [2, 25, -262], [5, 50, -276], [8, 90, -279], [10, 135, -284], [6, 185, -292], [0, 224, -314]], 21, 2, 1, 3);
  L.bore([[0, 222, -314], [-4, 234, -362]], 24, 3, 0.4, 3);
  L.bore([[-6, 222, -404], [-8, 170, -436], [-10, 100, -462], [-10, 45, -492]], 26, 3, 0.4, 4);
  L.after = () => { // ledges: each takes half of the shaft, from the other side every time
    for (const [x, y, z, a] of [[5, 58, -277, 0], [8, 92, -279, 1], [10, 126, -283, 0], [8, 160, -288, 1], [5, 194, -297, 0]]) { const s = a ? 1 : -1; L.box([x + s * 21, y, z], [30, 2.4, 48], 0, 1, { t: 1 }); L.box([x + s * 6.4, y, z], [1.2, 2.9, 48], 0, 7); }
    for (const s of [-1, 1]) L.box([s * 22, 22, -146], [5, 42, 5], 0, 1); L.box([0, 43, -146], [52, 5, 5], 0, 6);
  };
});

// 6 ── rooms above and below each other: drop through the floor, cross, rise through the ceiling
def('rootworks', {
  name: 'Rootworks', theme: 'cave', ceil: 70, range: 90, cell: 3.6, pad: 80, y0: -45, y1: 150, simplify: 0.3,
  path: [[0, 56, 45, 4], [0, 68, -20, 9], [0, 66, -90, 9], [6, 64, -160, 9], [22, 56, -194, 9], [28, 30, -204, 9], [26, 10, -218, 9], [4, 8, -262, 9], [-34, 10, -318, 9], [-46, 24, -350, 9], [-47, 48, -358, 9], [-40, 68, -374, 9], [-10, 68, -430, 9], [28, 66, -492, 9], [40, 54, -518, 9], [42, 28, -526, 9], [36, 10, -546, 9], [14, 12, -620, 9], [0, 16, -700, 9], [0, 10.5, -770, 4]],
  valley: [[0, 51, 130, 26], [0, 51, -44, 24], [0, 5, -150, 20], [0, 5, -640, 24], [0, 6, -860, 28]], checkpoints: [0, 262, 455, 738]
}, L => {
  const out = valley({ wall: 40, run: 40, rough: 3.4, hills: 18, seed: 31 });
  L.terrain = (p, c) => { const z = p[2], in_ = Math.min(smooth(-46, -82, z), smooth(-664, -628, z)), top = 116 + noise3(p[0] * 0.02, 5, z * 0.02) * 10, m = (p[1] - lerp(-35, top, in_)) * 0.45 + noise3(p[0] * 0.06, p[1] * 0.07, z * 0.06) * 5; return smin(out(p, c), m, 8); };
  const room = (x, y, z, r, h = r * 0.72) => L.carve(p => { const dx = (p[0] - x) / r, dy = (p[1] - y) / h, dz = (p[2] - z) / r, q = Math.hypot(dx, dy, dz); return (q - 1) * h + noise3(p[0] * 0.1, p[1] * 0.1, p[2] * 0.1) * 3; }, [[x - r - 8, y - h - 8, z - r - 8], [x + r + 8, y + h + 8, z + r + 8]], 6, 1);
  L.bore([[0, 68, -30], [0, 66, -90], [6, 65, -150]], 16, 2, 1, 3);
  room(10, 66, -176, 37); L.bore([[22, 58, -194], [28, 30, -204], [28, 12, -210]], 13, 2, 1, 2);
  room(22, 9, -224, 38, 32); L.bore([[12, 11, -250], [-20, 12, -300]], 14, 2, 1, 3);
  room(-38, 14, -330, 33); L.bore([[-46, 18, -348], [-47, 45, -358], [-46, 62, -364]], 12.5, 2, 1, 2);
  room(-36, 70, -380, 36); L.bore([[-24, 68, -408], [10, 68, -466]], 13, 2, 1, 3);
  room(30, 68, -500, 33); L.bore([[40, 58, -516], [42, 30, -526], [42, 14, -530]], 12, 2, 1, 2);
  room(34, 10, -550, 36, 31); L.bore([[26, 11, -572], [22, 12, -590]], 19, 3, 1, 2); L.bore([[22, 13, -585], [12, 13, -625], [4, 16, -680]], 15.5, 2, 1, 2);
  L.bore([[4, 60, -196], [-16, 38, -258], [-36, 16, -318]], 6.7, 1.5, 1, 0.8); // the flue: straight from the first room into the third
  L.root([[-8, 30, -168, 6], [-9, 60, -170, 2.4], [-12, 98, -166, 6]], 3, 6); L.root([[46, 34, -186, 6], [40, 64, -184, 2.2], [44, 98, -186, 6]], 3, 6); L.root([[-60, 40, -392, 6], [-52, 70, -394, 2.4], [-58, 104, -396, 6]], 3, 6); L.root([[4, -16, -226, 5], [6, 12, -228, 2], [2, 42, -230, 5]], 2.5, 5); L.root([[14, 38, -508, 5], [16, 68, -506, 2.2], [12, 100, -508, 5]], 2.5, 5); L.root([[52, -14, -556, 5], [50, 12, -556, 2], [54, 40, -556, 5]], 2.5, 5);
});

// 7 ── U-turns: five hairpins, with windows blown through the walls between them
const S = ([x, y, z, w]) => [x * 1.2, y, z * 1.3, w];
def('switchbacks', {
  name: 'Switchbacks', theme: 'gold', ceil: 28, range: 75, cell: 4.5, pad: 110,
  path: [[-150, 13, 0, 4], [-100, 25, -2, 9], [20, 22, -4, 9], [92, 22, -8, 9], [128, 22, -46, 9], [96, 22, -88, 9], [20, 22, -94, 9], [-84, 23, -98, 9], [-122, 23, -104, 9], [-156, 23, -144, 9], [-124, 23, -186, 9], [-60, 22, -192, 9], [30, 20, -194, 9], [92, 20, -200, 9], [128, 20, -240, 9], [96, 20, -282, 9], [20, 22, -288, 9], [-60, 20, -292, 9], [-110, 18, -296, 9], [-160, 8.5, -298, 4]].map(S),
  valley: [[-230, 8, 2, 20], [-100, 8, -2, 20], [20, 7, -4, 19], [92, 7, -8, 21], [128, 7, -46, 23], [96, 7, -88, 21], [20, 7, -94, 18], [-84, 8, -98, 18], [-122, 8, -104, 20], [-156, 8, -144, 22], [-124, 8, -186, 20], [-60, 7, -192, 17], [30, 6, -194, 17], [92, 5, -200, 19], [128, 5, -240, 21], [96, 5, -282, 19], [20, 6, -288, 16], [-60, 6, -292, 16], [-110, 5, -296, 18], [-250, 4, -300, 18]].map(S), checkpoints: [0, 420, 850, 1290]
}, L => {
  L.terrain = valley({ wall: 66, run: 17, rough: 3.6, hills: 8, seed: 41, terrace: 3 });
  const win = [[60, 22, -10, 52, 22, -90], [-88, 24, -101, -80, 23, -188], [58, 20, -198, 50, 21, -284]].map(w => [...S(w.slice(0, 3)).slice(0, 3), ...S(w.slice(3)).slice(0, 3)]);
  for (const w of win) L.bore([[w[0], w[1], w[2]], [(w[0] + w[3]) / 2, (w[1] + w[4]) / 2 + 1, (w[2] + w[5]) / 2], [w[3], w[4], w[5]]], 9.4, 1.5, 1, 1.5);
  L.after = () => {
    for (const w of win) { const k = 0.35, x = w[0] + (w[3] - w[0]) * k, y = w[1] + 0.8, z = w[2] + (w[5] - w[2]) * k; L.gate([x, y, z], Math.atan2(w[0] - w[3], w[2] - w[5]), { w: 20, h: 20, hole: 7.4, d: 3 }); }
    const span = bridge(L); for (const [x, y, z] of [[-24, 38, -4], [-24, 38, -121], [0, 35, -250], [-36, 36, -378]]) span(x, y, z, Math.PI / 2, 7);
    for (const [x, z] of [[128, -46], [-156, -144], [128, -240]].map(q => [q[0] * 1.2, q[1] * 1.3])) L.pillar(x - Math.sign(x) * 30, z, 5, -5, 34);
  };
});

// 8 ── fast, then exact: open water that begs for full speed, and one round hole at the end of it
def('hydro', {
  name: 'Hydro', theme: 'overcast', ceil: 28, range: 100, pad: 115,
  path: [[36, 77, 50, 4], [36, 84, -20, 9], [30, 80, -140, 10], [0, 76, -270, 10], [0, 76, -340, 8], [0, 74, -384, 8], [0, 52, -412, 8], [0, 26, -424, 8], [6, 17, -452, 8], [30, 18, -520, 9], [30, 20, -640, 9], [30, 20, -730, 8], [10, 20, -812, 9], [-40, 20, -860, 9], [-52, 20, -930, 9], [-52, 20, -1030, 8], [-52, 11.5, -1120, 4]],
  valley: [[0, 71, 130, 54], [0, 70, 20, 54], [0, 52, -60, 62], [0, 48, -310, 60], [0, 42, -340, 54], [0, 6, -400, 44], [30, 5, -520, 36], [30, 5, -730, 36], [10, 5, -812, 40], [-40, 5, -860, 40], [-52, 5, -930, 34], [-52, 7, -1220, 32]], checkpoints: [0, 321, 520, 900]
}, L => {
  L.terrain = valley({ wall: 60, run: 36, rough: 3.2, hills: 24, seed: 51 }); L.water(66, [-150, -332, 150, 10], 6); L.water(7.4, [-70, -900, 110, -560]);
  L.after = () => {
    // the dam: the round hole with the pipe, and beside it a small one, out into the open and down
    L.gate([0, 76, -338], 0, { w: 40, h: 110, d: 9, hole: 9, down: 84 }); L.gate([37.5, 79, -338], 0, { w: 35, h: 110, d: 9, hole: 5, down: 87 }); for (const [a, b] of [[-100, -20], [55, 100]]) L.box([(a + b) / 2, 47, -338], [b - a, 110, 9], 0, 1);
    L.deck([[-100, 103.5, -338], [0, 103.5, -338], [100, 103.5, -338]], { w: 12, bed: 1 });
    for (const x of [-76, -50, -25, 25, 50, 76]) { L.box([x, 46, -346], [5, 110, 12], 0, 1); L.box([x, 86, -331], [3, 32, 4], 0, 6); }
    for (const s of [-1, 1]) L.box([s * 24, 91, -328], [9, 9, 5], 0, 7);
    L.pipe([[0, 76, -344], [0, 75, -380], [0, 58, -409], [0, 42, -418]], 11.5); L.pipe([[30, 20, -636], [30, 20, -680], [30, 20, -724]], 9.5);
    perch(L, 0, 69, -270, 40, 16); perch(L, 10, 11, -812, -4, 16);
    for (const z of [-650, -710]) L.box([30, -2, z], [8, 22, 5], 0, 1);
    L.gate([30, 20, -640], 0, { w: 130, h: 66, d: 4, hole: 9.6, down: 28 });
    L.gate([-52, 20, -956], 0, { w: 120, h: 60, d: 4, hole: 12, down: 26, round: false }); L.gate([-52, 20, -1030], 0, { w: 120, h: 60, d: 4, hole: 8.5, down: 26 });
  };
  L.movers.push({ type: 'slide', a: [-52, 44, -953], b: [-52, 27, -953], size: [26, 22, 1.6], period: 4.6, phase: 0.1, snap: 1.6, yaw: 0, mat: 7 });
});

// 9 ── stop and go: trains cut across every gate, so come to rest, wait, and burst through
def('rush-hour', {
  name: 'Rush Hour', theme: 'dusk', ceil: 30, range: 95, pad: 115,
  path: [[0, 11, 30, 4], [0, 20, -40, 9], [0, 19, -130, 9], [0, 19, -190, 9], [-14, 20, -268, 9], [-70, 20, -306, 9], [-150, 19, -310, 9], [-215, 19, -310, 9], [-280, 20, -326, 9], [-314, 20, -380, 9], [-316, 19, -450, 9], [-316, 19, -520, 9], [-316, 18, -590, 9], [-316, 18, -680, 9], [-312, 19, -760, 9], [-270, 20, -806, 9], [-200, 19, -812, 9], [-140, 19, -812, 9], [-60, 10.5, -812, 4]],
  valley: [[0, 6, 130, 36], [0, 6, -190, 38], [-14, 6, -268, 40], [-70, 6, -306, 38], [-215, 6, -310, 36], [-280, 6, -326, 38], [-314, 6, -380, 38], [-316, 6, -520, 36], [-316, 6, -700, 36], [-312, 6, -760, 38], [-270, 6, -806, 36], [40, 6, -812, 34]], checkpoints: [0, 250, 500, 720, 1006]
}, L => {
  L.terrain = valley({ wall: 50, run: 30, rough: 3, hills: 22, seed: 61 }); hill(L, [-440, 6, -640], [-190, 6, -640], 52);
  L.tunnel([[-316, 18, -584], [-316, 18, -640], [-316, 18, -696]], 14, { floor: -7.5, w: 22 });
  L.after = () => {
    // a wall with an opening on each side of the line, trains run between the two walls
    const cross = (x, z, yaw, lines, hole = 11, cars = 5) => {
      const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b) => [x + a * c + b * s, z - a * s + b * c], d = 5 + lines * 4;
      for (const b of [-d, d]) { const [X, Z] = P(0, b); L.gate([X, 19, Z], yaw, { w: 118, h: 60, d: 3, hole, down: 26, round: false }); }
      const A = P(-59, 0), B = P(59, 0); L.deck([[A[0], 9.4, A[1]], [x, 9.4, z], [B[0], 9.4, B[1]]], { rail: false, w: d * 2 - 3, th: 3 });
      for (let i = 0; i < lines; i++) { const o = lines > 1 ? (i ? 4.4 : -4.4) : 0, a = P(-58, o), b = P(58, o), q = i % 2 ? [b, a] : [a, b]; L.movers.push({ type: 'train', a: [q[0][0], 9.45, q[0][1]], b: [q[1][0], 9.45, q[1][1]], speed: 38, cars, len: 13, w: 4.4, h: 17, wait: lines > 1 ? 85 : 52, phase: 0.35 * i + 0.1 }); }
    };
    cross(0, -160, 0, 1, 11, 6); cross(-180, -310, Math.PI / 2, 1, 11, 6); cross(-316, -485, 0, 2); cross(-158, -812, Math.PI / 2, 1, 11.5);
    for (const [x, z] of [[-26, -118], [26, -118], [-292, -430], [-340, -430]]) { L.box([x, 16, z], [1, 22, 1], 0, 3); L.box([x, 27, z], [2.4, 4, 1], 0, 7); }
  };
  L.movers.push({ type: 'train', a: [-316, 10.55, -720], b: [-316, 10.55, -560], speed: 30, cars: 5, len: 13, w: 4.4, h: 5.2, wait: 90, phase: 0.3 });
});

// 10 ── all of it at night: gate at speed, the long drop, S-bends, a U-turn, the climb, a moving gate, the tunnel
def('end-of-the-line', {
  name: 'End of the Line', theme: 'night', ceil: 30, range: 90, pad: 110,
  path: [[0, 113, 40, 4], [0, 122, -30, 9], [0, 120, -130, 9], [0, 120, -210, 8], [0, 112, -254, 9], [0, 76, -278, 9], [0, 30, -302, 9], [10, 20, -345, 9], [36, 20, -408, 9], [-36, 20, -504, 9], [34, 20, -592, 9], [48, 20, -660, 9], [92, 20, -704, 9], [144, 20, -690, 9], [170, 20, -636, 9], [172, 20, -570, 9], [173, 40, -528, 10], [174, 82, -510, 10], [176, 118, -496, 10], [204, 126, -462, 9], [268, 122, -446, 9], [340, 120, -446, 9], [408, 120, -458, 9], [440, 120, -510, 9], [442, 119, -580, 9], [442, 119, -700, 9], [442, 118, -780, 9], [442, 111, -860, 4]],
  valley: [[0, 108, 150, 26], [0, 106, -238, 24], [0, 6, -270, 34], [10, 5, -345, 56], [0, 4, -500, 62], [48, 5, -660, 44], [92, 5, -704, 40], [144, 5, -690, 36], [170, 5, -636, 28], [172, 5, -536, 24], [175, 104, -498, 25], [204, 107, -462, 26], [268, 107, -446, 22], [340, 107, -446, 22], [408, 106, -458, 26], [440, 106, -510, 26], [442, 106, -700, 24], [442, 107, -970, 28]], checkpoints: [0, 380, 689, 1000, 1330, 1535]
}, L => {
  L.terrain = valley({ wall: 48, run: 24, rough: 3.6, hills: 18, seed: 71 }); hill(L, [360, 100, -680], [524, 100, -680], 50);
  L.bore([[172, 26, -556], [173, 45, -526], [174, 84, -508], [176, 120, -494]], 19, 3, 0.6, 3); L.tunnel([[442, 119, -616], [442, 119, -680], [442, 119, -744]], 12.5, { floor: -9.4 }); L.water(4.4, [-90, -610, 90, -330]);
  L.after = () => {
    L.gate([0, 120, -205], 0, { w: 110, h: 64, d: 4, hole: 9.5, down: 28 }); const span = bridge(L); span(0, 137, -95, 0, 6); span(0, 41, -334, 0, 6, 2); span(306, 138, -446, Math.PI / 2, 6);
    perch(L, -2, 9, -550, -6, 16);
    const Y = (a, b, z) => L.box([(a + b) / 2, 20, z], [b - a, 66, 4.5], 0, 1);
    for (const [z, s, g] of [[-408, 1, 13], [-504, -1, 12.5], [-592, 1, 12]]) { const c = s * 36; Y(-105, c - g, z); Y(c + g, 105, z); for (const q of [-1, 1]) L.box([c + q * (g + 0.6), 20, z], [1.4, 66, 6], 0, 11); }
    L.pillar(92, -664, 6, -8, 46); L.gate([362, 121, -447], -Math.PI / 2 + 0.05, { w: 100, h: 60, d: 4, hole: 10, down: 26, round: false });
    for (const [z, s] of [[-650, 1], [-684, -1], [-718, 1]]) L.box([442 + s * 10, 119, z], [6, 25, 3], 0, 7);
    for (const s of [-1, 1]) for (let z = -775; z > -850; z -= 25) { L.box([442 + s * 20, 114, z], [2, 18, 2], 0, 3); L.box([442 + s * 20, 124, z], [3, 2, 3], 0, 11); }
  };
  L.movers.push({ type: 'slide', a: [359, 142, -447], b: [359, 128, -447], size: [22, 20, 1.6], period: 4.2, phase: 0.2, snap: 1.6, yaw: -Math.PI / 2, mat: 7 });
});
