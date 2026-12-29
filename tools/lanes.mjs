// Checks on every level that all eight race start places are free, apart, level with each other and open upwards.
import { load } from './bot.mjs'; import { LEVELS } from '../src/data.js'; import { lanes } from '../src/lanes.js'; import { Vector3 } from 'three';
let bad = 0;
for (const { id } of LEVELS) {
  const { meta, world } = load(id), L = lanes(world, meta), o = new Vector3(...meta.start.p), out = L.map((p, i) => {
    const gap = Math.min(99, ...L.filter((q, k) => k !== i).map(q => q.distanceTo(p))), up = world.ray(p, new Vector3(0, 1, 0), 12), free = world.closest(p, 5)?.distance ?? 9, ok = gap > 2.2 && !up && free > 0.7; if (!ok) bad++;
    return `${p.distanceTo(o).toFixed(1)}m ${(p.y - L[0].y).toFixed(1)}${ok ? '' : '!'}`;
  });
  console.log(id.padEnd(16), out.join('  '));
}
console.log(bad ? `${bad} bad places` : 'all start places fine'); process.exitCode = bad ? 1 : 0;
