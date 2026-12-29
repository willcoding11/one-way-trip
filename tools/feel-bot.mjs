// Flies the test page with the same keys a player has. node tools/feel-bot.mjs [-v]
import fs from 'node:fs'; import zlib from 'node:zlib'; 
import { parseLevel, World } from '../src/world.js';
import { FeelSim, TUNES, DT } from '../src/feel/sim.js';
import { pilot } from './feel-pilot.mjs';
const load = id => { const b = zlib.gunzipSync(fs.readFileSync(new URL(`../feel/${id}.bin`, import.meta.url))); const { meta, geos } = parseLevel(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); return { meta, world: new World(geos.solid) }; };
for (const id of ['yard', 'counter']) for (const T of TUNES) for (const speed of [20, 34]) {
  const { meta, world } = load(id), sim = new FeelSim(world, meta); sim.tune = T; sim.reset(); const p = pilot(sim, speed), dead = []; let on = 0, n = 0, wait = 0;
  while (n < 120 / DT && sim.state !== 'done' && dead.length < 6) {
    sim.step(p()); n++; if (sim.thrusting) on++;
    for (const e of sim.ev.splice(0)) if (e.type === 'crash') dead.push(`${e.reason}@${sim.pos.toArray().map(Math.round)} v${Math.round(e.speed)}`); else if (process.argv.includes('-v')) console.log(sim.time.toFixed(2), e.type);
    if (sim.state === 'dead' && ++wait > 60) { wait = 0; sim.respawn(); }
  }
  console.log(id.padEnd(8), T.name.padEnd(15), 'cruise', speed, sim.state, sim.time.toFixed(1), 's top', Math.round(sim.topSpeed), 'duty', (on / n).toFixed(2), 'taps', sim.burns, 'mean tap', (on * DT / sim.burns).toFixed(2), dead.join(' | '));
}
// what the numbers mean, per tuning
if (process.argv.includes('-n')) for (const T of TUNES) { let v = 0, x = 0, t = 0; const s = []; while (t < 1) { v += (T.thrust - T.drag * v * v) * DT; x += v * DT; t += DT; if (Math.abs(t - 0.1) < DT / 2 || Math.abs(t - 0.5) < DT / 2) s.push(v.toFixed(0)); } console.log(T.name, 'after 0.1/0.5/1 s:', ...s, v.toFixed(0), 'm/s,', x.toFixed(0), 'm; top', Math.sqrt(T.thrust / T.drag).toFixed(0), 'hover duty', (T.gravity / T.thrust).toFixed(2), '90 deg in', (Math.PI / 2 / T.turn).toFixed(2), 's, stop from 60 level:', (60 ** 2 / 2 / Math.sqrt(T.thrust ** 2 - T.gravity ** 2)).toFixed(0), 'm'); }
