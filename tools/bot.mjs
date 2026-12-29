// Flies levels with the real simulation through the same inputs a player has. node tools/bot.mjs [id] [-v]
import fs from 'node:fs'; import zlib from 'node:zlib';
import { parseLevel, World } from '../src/world.js';
import { Sim, DT } from '../src/sim.js';
import { makePilot } from './pilot.mjs';
export const load = id => { const b = zlib.gunzipSync(fs.readFileSync(new URL(`../assets/levels/${id}.bin`, import.meta.url))); const { meta, geos } = parseLevel(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); return { meta, world: new World(geos.solid) }; };
export function run(id, skill = 1, verbose = false) {
  const { meta, world } = load(id), sim = new Sim(world, meta), pilot = makePilot(sim, skill); let dead = 0; const crashes = [], trace = [];
  while (sim.time < 120 && sim.state !== 'done') {
    sim.step(pilot());
    if (sim.tick % 6 === 0) trace.push([sim.pos.x, sim.pos.y, sim.pos.z, sim.vel.length()]);
    for (const e of sim.ev.splice(0)) { if (e.type === 'crash') crashes.push(`${e.reason}@${sim.pos.toArray().map(Math.round)} t${sim.time.toFixed(1)} v${Math.round(e.speed)}`); if (verbose && !['bump', 'style'].includes(e.type)) console.log(sim.time.toFixed(2), e.type, e.reason || ''); }
    if (sim.state === 'dead' && ++dead > 0.7 / DT) { dead = 0; if (crashes.length > 8) break; sim.respawn(); }
  }
  return { id, done: sim.state === 'done', time: +sim.time.toFixed(2), crashes, style: sim.style, top: Math.round(sim.topSpeed), avg: Math.round(meta.length / sim.time), log: sim.log, trace, len: meta.length };
}
if (process.argv[1]?.endsWith('bot.mjs')) {
  const only = process.argv.slice(2).filter(a => a[0] !== '-'), ids = only.length ? only : fs.readdirSync(new URL('../assets/levels/', import.meta.url)).filter(f => f.endsWith('.bin')).map(f => f.slice(0, -4));
  for (const id of ids) for (const k of [0, 1]) { const r = run(id, k, process.argv.includes('-v')); console.log(id.padEnd(16), 'skill', k, r.done ? 'OK  ' : 'FAIL', r.time, 's  len', r.len, 'avg', r.avg, 'top', r.top, 'style', r.style, 'crashes', r.crashes.length, r.crashes.slice(0, 4).join(' | ')); }
}
