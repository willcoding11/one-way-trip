// Checks that all eight race start places are free and lead into the route on every level.
import { load } from './bot.mjs'; import { LEVELS } from '../src/data.js'; import { lane } from '../src/lanes.js'; import { Sim } from '../src/sim.js'; import { makePilot } from './pilot.mjs'; import { Vector3 } from 'three';
let bad = 0;
for (const { id } of LEVELS) {
  const { meta, world } = load(id), out = [], pts = [];
  for (let i = 0; i < 8; i++) {
    const st = lane(world, meta, i), p = new Vector3(...st.p), c = world.closest(p, 5)?.distance ?? 9, sim = new Sim(world, { ...meta, start: st }), fly = makePilot(sim, i % 2); let ev = '';
    while (sim.time < 4 && sim.state !== 'dead') { sim.step(fly()); for (const e of sim.ev.splice(0)) if (e.type === 'crash' || (e.type === 'bump' && e.vn > 3 && sim.time < 1)) ev += `${e.type}@${sim.time.toFixed(1)} `; }
    const gap = Math.min(...pts.map(q => q.distanceTo(p)), 99); pts.push(p); const ok = !ev && gap > 2.3 && c > 0.7; if (!ok) bad++;
    out.push(`${c.toFixed(1)}^${(st.p[1] - meta.start.p[1]).toFixed(1)}${ok ? '' : `!${ev}gap${gap.toFixed(1)}`}`);
  }
  console.log(id.padEnd(16), out.join('  '));
}
console.log(bad ? `${bad} bad places` : 'all start places fine'); process.exitCode = bad ? 1 : 0;
