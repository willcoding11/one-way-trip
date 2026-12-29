// Flies levels with the real simulation through the same inputs a player has. node tools/bot.mjs [id ...] [-v] [-c=28,40,52] [-p=0.5]
import fs from 'node:fs'; import zlib from 'node:zlib';
import { parseLevel, World } from '../src/world.js';
import { Sim, DT } from '../src/sim.js';
import { at } from '../src/route.js';
import { Vector3 } from 'three';
import { makePilot } from './pilot.mjs';
export const load = id => { const b = zlib.gunzipSync(fs.readFileSync(new URL(`../assets/levels/${id}.bin`, import.meta.url))); const { meta, geos } = parseLevel(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); return { meta, world: new World(geos.solid) }; };
export function run(id, skill = 1, o = {}) {
  const { meta, world } = o.level || load(id), sim = new Sim(world, meta), pilot = makePilot(sim, skill, o); let dead = 0; const crashes = [], trace = [];
  while (sim.tick < 150 / DT && sim.state !== 'done') {
    sim.step(pilot()); if (sim.tick % 6 === 0) trace.push([sim.pos.x, sim.pos.y, sim.pos.z, sim.vel.length()]);
    for (const e of sim.ev.splice(0)) { if (e.type === 'crash') crashes.push(`${e.reason}@${sim.pos.toArray().map(Math.round)} s${Math.round(sim.progS)} v${Math.round(e.speed)}`); if (o.verbose && !['burn', 'style'].includes(e.type)) console.log(sim.time.toFixed(2), e.type, e.reason || '', sim.pos.toArray().map(Math.round).join()); }
    if (sim.state === 'dead' && ++dead > 0.5 / DT) { dead = 0; if (crashes.length > 5) break; sim.respawn(); }
  }
  return { id, done: sim.state === 'done', time: +sim.time.toFixed(2), crashes, style: sim.style, top: Math.round(sim.topSpeed), avg: Math.round(meta.length / sim.time), log: sim.log, trace, len: meta.length, at: Math.round(sim.progS) };
}
// what a level must offer: a dry level start wide enough for a race, and ground to stand on under every checkpoint
export function check({ meta, world }) {
  const bad = [], down = new Vector3(0, -1, 0), s = meta.start, c = Math.cos(s.yaw), k = Math.sin(s.yaw), y0 = world.ray(new Vector3(...s.p), down, 40)?.point.y;
  for (const x of [-4.5, 0, 4.5]) for (const z of [-1, 2.4, 4]) { const p = new Vector3(s.p[0] + x * c + z * k, s.p[1], s.p[2] - x * k + z * c), h = world.ray(p, down, 40); if (!h || Math.abs(h.point.y - y0) > 0.15 || h.mat === 5 || world.ray(p, new Vector3(0, 1, 0), 25)) bad.push(`start ${x},${z}`); }
  meta.checkpoints.forEach((q, i) => { const p = at(meta.route, q).p, h = world.ray(new Vector3(...p), down, 120); if (!h || h.mat === 5 || h.normal.y < 0.7) bad.push(`checkpoint ${i} (${h ? `mat ${h.mat} ny ${h.normal.y.toFixed(2)}` : 'nothing below'}) at ${p.map(Math.round)}`); });
  let tight = 99, where = 0; for (const r of meta.route) { const w = world.closest(new Vector3(r[0], r[1], r[2]), 20), d = w ? w.distance : 20; if (r.s > 20 && r.s < meta.length - 20 && d < tight) { tight = d; where = Math.round(r.s); } } if (tight < 4) bad.push(`route only ${tight.toFixed(1)} m clear at s${where}`);
  return bad;
}
if (process.argv[1]?.endsWith('bot.mjs')) {
  const arg = process.argv.slice(2), only = arg.filter(a => a[0] !== '-'), opt = k => arg.find(a => a.startsWith(`-${k}=`))?.slice(3), ids = only.length ? only : fs.readdirSync(new URL('../assets/levels/', import.meta.url)).filter(f => f.endsWith('.bin')).map(f => f.slice(0, -4)); let fail = 0;
  for (const id of ids) {
    const level = load(id); if (level.meta.arena) { console.log(id, 'is a freestyle map: node tools/checkarena.mjs', id); continue; } const bad = check(level); if (bad.length) { fail++; console.log(id, 'CHECK', bad.join(' | ')); }
    const list = opt('c') ? opt('c').split(',').map(c => [1, { cruise: +c, push: +(opt('p') || 0.5) }]) : [[0, {}], [1, {}]];
    for (const [k, o] of list) { const r = run(id, k, { ...o, level, verbose: arg.includes('-v') }); if (!r.done) fail++; console.log(id.padEnd(16), o.cruise ? `cruise ${o.cruise}` : `skill ${k}`, r.done ? 'OK  ' : 'FAIL', r.time, 's  len', r.len, 'avg', r.avg, 'top', r.top, 'style', r.style, r.done ? '' : `reached ${r.at}`, 'crashes', r.crashes.length, r.crashes.slice(0, 4).join(' | ')); }
  }
  process.exitCode = fail ? 1 : 0;
}
