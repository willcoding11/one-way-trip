// The rules of tag and the bots, without a browser. First the rules with reports made by hand, then bots play rounds on every freestyle map. node tools/tag.mjs
import { Vector3 } from 'three';
import { load } from './bot.mjs';
import { Judge, TAG, heldOf } from '../src/tag.js';
import { Bot, BOT } from '../src/bots.js';
const V = (...a) => new Vector3(...a), man = slot => ({ slot, racing: true, away: false, held: 0, safe: 0 }), room = n => ({ level: 'open-country', tag: true, it: -1, itT: 0, by: -1, tags: 0, members: [...Array(n).keys()].map(man) });
let bad = 0; const ok = (what, x) => { console.log(x ? 'ok ' : 'NO ', what); if (!x) bad++; };
const rep = (slot, t, p, v = V(), st = 1) => { const b = new DataView(new ArrayBuffer(36)); b.setUint8(0, slot); b.setUint8(1, st); b.setFloat32(4, t); p.toArray().forEach((x, i) => b.setFloat32(8 + 4 * i, x)); v.toArray().forEach((x, i) => b.setInt16(20 + 2 * i, Math.round(x * 100))); b.setInt8(27, 127); return b.buffer; };
// two players on straight lines, reported 20 times a second, the second one late by `late` seconds: when is the tag?
function lines({ from = 10, to = 20, late = 0, sees, pa = t => V(0, 0, 0), pb, safe = 0, R = room(2) }) {
  const j = new Judge(sees); R.it = 0; R.members[1].safe = safe; const mail = [], tags = []; for (let t = from; t < to; t += 0.05) { mail.push([t, 0, t, pa(t)], [t + 0.02 + late, 1, t + 0.02, pb(t + 0.02)]); } mail.sort((a, b) => a[0] - b[0]);
  const vel = f => t => f(t + 0.01).sub(f(t - 0.01)).divideScalar(0.02), va = vel(pa), vb = vel(pb); for (const [at, s, t, p] of mail) { const n = R.tags; j.feed(R, s, rep(s, t, p, (s ? vb : va)(t))); if (R.tags !== n) tags.push({ at, t: R.itT, it: R.it }); } return { tags, R };
}
const fast = off => t => V((t - 12) * 80, off, 0);
ok('a pass at 80 m/s, 7 m away, is a tag', lines({ pb: fast(7) }).tags.length === 1);
ok('11 m away is none', !lines({ pb: fast(11) }).tags.length);
{ const a = lines({ pb: fast(7) }).tags[0], b = lines({ pb: fast(7), late: 0.25 }).tags[0]; ok(`the same moment on a line 250 ms slower (${a.t.toFixed(2)} and ${b.t.toFixed(2)} s, decided ${(b.at - a.at).toFixed(2)} s later)`, Math.abs(a.t - b.t) < 0.05); }
ok('not through a wall', !lines({ pb: fast(7), sees: () => false }).tags.length);
ok('not while protected', !lines({ pb: fast(7), safe: 13 }).tags.length);
ok('not in the head start', !lines({ from: 0, to: TAG.head - 0.1, pb: () => V(3, 0, 0) }).tags.length);
{ const { tags, R } = lines({ pb: () => V(3, 0, 0), to: 30 }), gap = tags.slice(1).map((x, i) => x.t - tags[i].t); ok(`side by side: no tag back before ${TAG.safe} s (${gap.map(x => x.toFixed(2)).join(' ')})`, tags.length > 4 && gap.every(x => x >= TAG.safe - 0.01)); ok('the times add up', Math.abs(heldOf(R, R.members[0], 30) + heldOf(R, R.members[1], 30) - 30) < 0.05); }
{ const R = room(3), j = new Judge(); R.it = 0; for (const s of [0, 1, 2]) for (let t = 9; t < 10; t += 0.05) j.feed(R, s, rep(s, t, V(s * 100, 0, 0))); j.drop(R, R.members[0], 10); R.members.shift(); ok('it leaves: somebody else is it', j.tick(R, 10.1, 0.25) && R.it > 0 && R.itT > 10); const m = man(5); R.members.push(m); j.join(R, m, 30); ok(`comes in later with the average time (${m.held.toFixed(1)} s) and protected`, m.held > 5 && m.safe === 30 + TAG.join); }
{ const R = room(3), j = new Judge(); R.it = 0; for (const s of [0, 1, 2]) for (let t = 9; t < (s ? 20 : 10); t += 0.05) j.feed(R, s, rep(s, t, V(s * 100, 0, 0))); ok('it sleeps: somebody else is it', j.tick(R, 19.9, 0.25) && R.it > 0); }
{ const R = room(2), j = new Judge(); R.it = 0; for (let t = 9; t < 12; t += 0.05) { j.feed(R, 0, rep(0, t, V(200, 0, 0))); j.feed(R, 1, rep(1, t, V(), V(), t > 10 && t < 11 ? 2 : 1)); } ok('protected after a crash', R.members[1].safe > 12.9 && R.members[1].safe < 13.1); }

for (const id of ['open-country', 'sky-islands', 'mine-cavern']) for (const n of [2, 4]) {
  const { world, meta } = load(id), R = { ...room(n), level: id }, j = new Judge((a, b) => { const d = b.clone().sub(a), l = d.length(); return !world.ray(a, d.divideScalar(l || 1), l); }); j.begin(R); const B = R.members.map(m => new Bot(world, meta, m.slot)); let crashes = 0, rays = 0, sp = 0, k = 0; const ray = world.ray; world.ray = function (...a) { rays++; return ray.apply(this, a); }; const t0 = performance.now();
  for (const b of B) { const c = b.crash; b.crash = function () { crashes++; c.call(this); }; }
  for (let T = -1; T < TAG.round; T += 1 / 60) { const all = B.map(b => ({ slot: b.slot, p: b.p, v: b.v, fly: b.state === 'fly', safe: R.members[b.slot].safe > T })); for (const b of B) { b.tick(T, all, R.it, (s, r) => j.feed(R, s, r)); sp += b.v.length(); k++; } }
  const ms = performance.now() - t0; world.ray = ray; j.end(R, 999); console.log(`${id}, ${n} bots: ${R.tags - 1} tags, ${crashes} crashes, ${(sp / k).toFixed(0)} m/s, it for ${R.members.map(m => m.held.toFixed(0)).join(' ')} s, ${(ms / 60 / TAG.round * 1000).toFixed(0)} us and ${(rays / 60 / TAG.round).toFixed(1)} rays a frame`); if (!(R.tags > 1)) bad++;
}
if (bad) { console.log(bad, 'wrong'); process.exit(1); }
