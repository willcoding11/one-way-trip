// Fires every level and leaves the controls alone: nothing may go wrong in the first moments. Also with the motor held from the start. node tools/starts.mjs [id ...]
import fs from 'node:fs';
import { load } from './bot.mjs';
import { Sim, DT } from '../src/sim.js';
const ids = process.argv[2] ? process.argv.slice(2) : fs.readdirSync(new URL('../assets/levels/', import.meta.url)).filter(f => f.endsWith('.bin')).map(f => f.slice(0, -4)); let bad = 0;
for (const id of ids) {
  const { meta, world } = load(id), out = [];
  for (const go of [false, true]) {
    const s = new Sim(world, meta), clear = world.closest(s.pos, 6)?.distance ?? 6; let hit = 0, end = 0; s.launch();
    while (s.time < 6 && !end) { s.step({ x: 0, y: 0, go }); for (const e of s.ev.splice(0)) { if (!hit && (e.type === 'bump' || e.type === 'land')) hit = s.time; if (e.type === 'crash') end = `${s.time.toFixed(2)} s (${e.reason})`; } }
    if (end && parseFloat(end) < 1.2) bad++; out.push(`${go ? 'burning' : 'hands off'}: ${hit ? `touches at ${hit.toFixed(2)} s, ` : ''}${end ? `crash at ${end}` : 'flies 6 s'}${go ? '' : `, muzzle ${clear.toFixed(1)} m clear`}`);
  }
  console.log(id.padEnd(16), out.join(' | '));
}
process.exitCode = bad ? 1 : 0;
