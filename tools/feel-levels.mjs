// The two places on the flight test page. node tools/feel-levels.mjs
import { Level, ready, noise3, ridge, smooth, sdBox } from './kit.mjs';
await ready;
const hills = ({ wall, run, seed, high = 24 }) => (p, c) => {
  const e = c.d + noise3(p[0] * 0.021 + seed, 3.7, p[2] * 0.021) * 7, k = smooth(c.w, c.w + run, e), far = smooth(c.w + run * 0.5, c.w + run + 90, e);
  const h = c.y + wall * k + far * ridge(p[0] * 0.009 + seed, 1.3, p[2] * 0.009, 4) * high + noise3(p[0] * 0.05, seed, p[2] * 0.05) * 0.9;
  return (p[1] - h) * 0.62 + noise3(p[0] * 0.075 + seed, p[1] * 0.1, p[2] * 0.075) * 3 * smooth(0.02, 0.3, k);
};
const pad = (L, x, y, z, s = 14, mark = true) => { L.box([x, y - 0.8, z], [s, 1.6, s], 0, 1, { t: 1 }); L.box([x, y - 0.3, z], [s + 0.9, 0.5, s + 0.9], 0, mark ? 7 : 6); };
// level ground around a point
const flat = (L, x, y, z, r = 13) => {
  L.solid(p => sdBox(p, [x, y - 13, z], [r, 10, r]) - 2, [[x - r - 12, y - 40, z - r - 12], [x + r + 12, y + 8, z + r + 12]], 5);
  L.carve(p => sdBox(p, [x, y + 9, z], [r - 2, 8, r - 2]) - 1, [[x - r - 8, y - 4, z - r - 8], [x + r + 8, y + 26, z + r + 8]], 2, 0);
};

// Practice: a wide floor with things to fly around, through, over and onto
const Y = new Level({ id: 'yard', name: 'Practice', theme: 'day', cell: 4.5, pad: 170, y0: -40, y1: 150, clear: false,
  path: [[0, 4, 60, 4], [0, 14, -40, 6], [0, 14, -200, 6], [0, 3, -300, 4]], valley: [[0, 0, 70, 105], [0, 0, -310, 105]], checkpoints: [0] });
Y.terrain = hills({ wall: 46, run: 50, seed: 3 }); flat(Y, 0, 1.2, 60); flat(Y, 0, 1.2, -300);
Y.buildTerrain();
pad(Y, 0, 1.6, 60, 18, false); pad(Y, 0, 1.6, -300, 18, false);
for (const [x, y, z, s] of [[-46, 12, 10, 14], [52, 26, -30, 14], [-58, 44, -150, 12]]) { pad(Y, x, y, z, s); Y.pillar(x, z, 6, -8, y - 1.6); }
for (const [x, z] of [[14, -20], [-14, -60], [14, -100], [-14, -140], [14, -180]]) Y.pillar(x, z, 5, -8, 40); // slalom
Y.viaduct([[-133, 40, -232], [171, 40, -232]], { span: 38, base: -8, w: 9 });
Y.gate([62, 22, -110], Math.PI / 2, { w: 44, h: 44, hole: 10, down: 26 }); Y.gate([-70, 20, -70], Math.PI / 2, { w: 40, h: 40, hole: 9, down: 24 });
console.log('yard', Y.write(new URL('../feel/yard.bin', import.meta.url)));

// Counter Burn: a long straight that asks for speed, then a hard right, a U-turn, a drop
const C = new Level({ id: 'counter', name: 'Counter Burn', theme: 'gold', cell: 4.5, pad: 120, y0: -75, y1: 150, clearR: 9,
  path: [[0, 34, 30, 4], [0, 46, -30, 9], [0, 46, -150, 10], [0, 46, -270, 10], [28, 46, -325, 10], [95, 46, -335, 10], [180, 48, -335, 10], [222, 50, -372, 10], [205, 52, -425, 10], [130, 54, -440, 10], [50, 54, -440, 10], [0, 50, -470, 10], [-18, 30, -510, 10], [-18, -6, -545, 10], [-18, -14, -610, 9], [-18, -23, -665, 4]],
  valley: [[0, 30, 90, 30], [0, 28, -270, 28], [28, 28, -328, 28], [95, 28, -338, 24], [180, 30, -335, 28], [222, 32, -372, 28], [205, 34, -425, 26], [130, 36, -440, 24], [50, 36, -440, 24], [4, 34, -468, 24], [-16, 28, -500, 26], [-18, -26, -528, 30], [-18, -28, -610, 34], [-18, -28, -740, 34]], checkpoints: [0, 335, 590, 800] });
C.terrain = hills({ wall: 44, run: 28, seed: 11, high: 18 }); flat(C, 0, 30, 30, 11); flat(C, -18, -26, -665, 12);
C.buildTerrain();
pad(C, 0, 31, 30, 18, false); pad(C, -18, -25.5, -665, 18, false);
for (const z of [-90, -190]) C.viaduct([[-90, 76, z], [90, 76, z]], { span: 40, base: 10, w: 9 });
C.gate([112, 48, -336], Math.PI / 2, { w: 90, h: 70, hole: 13, down: 34 }); C.gate([90, 54, -440], Math.PI / 2, { w: 90, h: 66, hole: 11, down: 34 });
C.pillar(-30, -585, 6, -40, 8); C.pillar(-4, -615, 6, -40, 8);
console.log('counter', C.write(new URL('../feel/counter.bin', import.meta.url)));
