// What every freestyle map needs, on top of the level kit. A map is one file in tools/arenas/: it builds its scenery and says where
// the start places, tanks and rings are. The game reads all of that from the level file, nothing about a map is written down in src/ but its name.
import { Level, clamp } from './kit.mjs';
import { LEVELS } from './levels.mjs';

export const GLOW = [0, 13, 16, 14], PTS = [0, 100, 250, 500]; // by difficulty: green, yellow, red
const r1 = v => +v.toFixed(2);

// o: options of Level, and
//   sky: colours and light, like an entry of THEMES in src/data.js
//   box: [[x, y, z], [x, y, z]] where one can fly. Beyond it the air pushes back, softly: never put it where scenery already stops you
//   kill: below this height the missile blows up: clouds, lava
//   chunk: size of the pieces it is drawn in, metres (250)
//   edge: how far the scenery goes on behind that
//   cut: height the map picture is taken from, everything above it is left out (a roof, for example)
export function arena(id, { box, kill, chunk, cut = 9999, edge = 0, mid = 0, sky, ...o }, build) {
  LEVELS.push({ id, arena: true, make() {
    const A = { box, kill, chunk, cut, starts: [], targets: [], rings: [] }, m = box.map((v, i) => v.map((x, k) => k === 1 ? x : x + (i ? 1 : -1) * edge));
    const L = new Level({ id, theme: sky, path: [[0, 0, 30], [0, 0, 10], [0, 0, -10], [0, 0, -30]].map(([x, , z]) => [x, mid, z]), pad: 0, extra: m, clear: false, simplify: 0.5, checkpoints: [0], ceil: 9999, range: 9999, arena: A, ...o });
    build(L, help(L, A)); L.start = { p: A.starts[0].p, yaw: A.starts[0].yaw, pitch: 0 }; return L;
  } });
}

function help(L, A) {
  const H = {
    // a hoop to fly through. n: the way through it. pay: counts as a trick, better the smaller it is
    ring(c, n, r, mat = 17, { pay = true, t = 1.5, k = 14 } = {}) {
      const l = Math.hypot(...n); n = n.map(v => v / l); const a = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], X = [a[1] * n[2] - a[2] * n[1], a[2] * n[0] - a[0] * n[2], a[0] * n[1] - a[1] * n[0]], x = X.map(v => v / Math.hypot(...X)), y = [n[1] * x[2] - n[2] * x[1], n[2] * x[0] - n[0] * x[2], n[0] * x[1] - n[1] * x[0]];
      const P = i => c.map((v, j) => v + (x[j] * Math.cos(i / k * 6.28319) + y[j] * Math.sin(i / k * 6.28319)) * (r + t / 2));
      for (let i = 0; i < k; i++) L.beam(P(i), P(i + 1.02), t, t, mat); if (pay) H.gap(c, n, r);
    },
    // the same without a hoop: an opening that is there anyway. name: what the trick is called
    gap(c, n, r, name) { const l = Math.hypot(...n); A.rings.push({ name, c: c.map(r1), n: n.map(v => +(v / l).toFixed(4)), r }); },
    // a start place: flat, 24 m wide, room for eight launchers. y: only if it does not simply stand on the ground
    start(name, x, z, yaw, { y, s = 24, mat = 17 } = {}) {
      if (y === undefined) y = Math.max(...Array.from({ length: 25 }, (_, i) => L.heightAt(x + (i % 5 - 2) * s * 0.3, z + ((i / 5 | 0) - 2) * s * 0.3))) + 1.2;
      const c = Math.cos(yaw), k = Math.sin(yaw), h = s / 2; L.box([x, y - 8, z], [s, 16, s], yaw, 1, { t: 6 });
      for (const q of [-1, 1]) { L.box([x + c * q * (h + 0.4), y - 0.4, z - k * q * (h + 0.4)], [0.8, 1.1, s + 1.6], yaw, mat); L.box([x + k * q * (h + 0.4), y - 0.4, z + c * q * (h + 0.4)], [s, 1.1, 0.8], yaw, mat); }
      A.starts.push({ name, p: [x, r1(y + 1.45), z], yaw }); return y;
    },
    // a tank. p: its middle, 1.28 above what it stands on. level: 1 to 3. mover: it stands on L.movers[mover], p is where at time 0. secret: only marked once it was found
    target(name, p, yaw, level, o = {}) { A.targets.push({ name, p: p.map(r1), yaw, level, pts: PTS[level], ...o }); },
    // what a tank stands on, with an edge in the colour of its difficulty. c: middle of the top
    stage(c, level, s = 13, h = 2, yaw = 0) { L.box([c[0], c[1] - h / 2, c[2]], [s, h, s], yaw, 1, { t: 6 }); L.box([c[0], c[1] - Math.min(h / 2, 1), c[2]], [s + 1, 0.8, s + 1], yaw, GLOW[level]); },
    // a tank on the ground, or up metres over it
    stand(name, x, z, yaw, level, up = 1, s = 13, o = {}) { const y = L.heightAt(x, z) + up; H.stage([x, y, z], level, s, up + 6); H.target(name, [x, y + 1.28, z], yaw, level, o); return y; },
    // the floor of a cave below y
    floor(x, y, z) { while (L.inside([x, y, z]) > 0 && y > L.min[1]) y -= 0.5; return y; }
  };
  return H;
}
// distance to a line of points, seen from above
export const flat = (pts, x, z) => {
  let m = 1e9;
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); }
  return m;
};
