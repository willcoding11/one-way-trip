// Several real flights racing each other over a made-up line, without a browser: how close the shown missiles are to the real ones, and what knocks do.
// npx esbuild tools/knocks.mjs --bundle --platform=node --format=esm --outfile=tools/_k.mjs, then node tools/_k.mjs [level] [missiles] [delay ms] [loss] [speed] [-v: list the knocks] [-x: two missiles meet in the air again and again]
const any = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k === Symbol.iterator ? function* () {} : any(), set: () => true, apply: () => any(), construct: () => any() });
let wall = 0; for (const k of ['document', 'window', 'localStorage', 'sessionStorage', 'location', 'history']) Object.defineProperty(globalThis, k, { value: any(), configurable: true, writable: true }); globalThis.innerWidth = 900; globalThis.innerHeight = 600; globalThis.addEventListener = () => {}; performance.now = () => wall * 1000;
const { Vector3, PerspectiveCamera, Scene } = await import('three'), { Race, Ghost } = await import('../src/race.js'), { Sim } = await import('../src/sim.js'), { load } = await import('./bot.mjs'), { lane } = await import('../src/lanes.js'), { makePilot } = await import('./pilot.mjs');
const [id = 'green-halt', N = 2, ms = 60, loss = 0.02, speed = 40] = process.argv.slice(2), { meta, world } = load(id), DT = 1 / 120, mail = [], log = [], stat = { off: [], jump: [], knocks: [], crash: 0, after: 0 };
let seed = 11; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, room = { race: 1, t0: 3, phase: 'race', members: [], fins: [] }; for (let i = 0; i < N; i++) room.members.push({ slot: i, pid: 'p' + i, name: 'P' + i, skin: 0, racing: true });
let met = 0; const cross = process.argv.includes('-x');
const crews = room.members.map((m, i) => {
  const start = lane(world, meta, i), sim = new Sim(world, { ...meta, start }); const cam = new PerspectiveCamera(), r = Object.create(Race.prototype), self = { slot: i, pid: m.pid };
  const send = (f, solid) => crews.forEach((o, k) => { if (k !== i && (solid || R() > loss)) mail.push({ at: wall + ms / 1000 * (0.85 + R() * 0.4), o, f }); });
  const c = { sim, level: { world, meta }, rp: sim.pos.clone(), acc: 0, gfx: { scene: new Scene(), cam }, input: { touch: false }, missile: { stop() {}, emote: null }, snd: { play() {} }, fx: any(), GAIN: {}, pan: () => 0, shake() {}, msg() {}, far() {} };
  Object.assign(r, { c, on: true, loaded: true, even: 0, ghosts: new Map(), buf: new ArrayBuffer(38), safe: 2.5, last: 'ready', waits: true, sentT: 0, count: 9, seq: 0, landT: 0, note() {}, net: { self, R: room, now: () => wall, tell: x => send(o => o.r.hit({ ...x, from: i }), true), snap: b => { const v = new DataView(b.slice(2)); send(o => o.r.ghosts.get(i).read(v, o.r.T, wall)); } } });
  return { i, r, c, sim, fly: cross ? () => ({}) : makePilot(sim, 1, { cruise: speed - i * 0.7, push: 0.5 }), knock: -9, pp: sim.pos.clone() };
});
for (const a of crews) for (const b of crews) if (a !== b) { const g = new Ghost(a.c, room.members[b.i]); g.place(lane(world, meta, b.i)); a.r.ghosts.set(b.i, g); }
const shove = Race.prototype.shove; Race.prototype.shove = function (d, j, g) { const o = crews[this.net.self.slot]; o.knock = wall; stat.knocks.push(j); log.push(`${(wall - 3).toFixed(2)} P${o.i} knocked by P${g.slot} ${j.toFixed(1)} m/s at ${o.sim.vel.length().toFixed(0)} m/s`); shove.call(this, d, j, g); };
for (let f = 0; f < 60 * 75; f++) {
  if (cross && f % 120 === 0 && f > 400) { // high above the route: two missiles meet at right angles or head-on, sometimes a little apart
    const u = Math.random() * 3, w = [Math.PI, Math.PI / 2, 0.5][f / 120 % 3], [a, b] = crews.map(o => o.sim), v = new Vector3(1, 0, 0), q = new Vector3(Math.cos(w), 0, Math.sin(w)), m = new Vector3(...meta.start.p).setY(400); met++;
    for (const [x, d, o] of [[a, v, 0], [b, q, u * 0.4]]) { x.state = 'fly'; x.landed = false; x.shieldT = 0; x.vel.copy(d).multiplyScalar(speed); x.pos.copy(m).addScaledVector(d, -speed * 0.7); x.pos.y += o; x.nose.copy(d); }
  }
  wall = f / 60; for (let k = 0; k < mail.length; k++) if (mail[k].at <= wall) { const q = mail.splice(k--, 1)[0]; q.f(q.o); }
  for (const o of crews) {
    const { sim: s, c, r } = o; if (s.state === 'ready' && r.T > 0.001) { s.launch(); s.time = r.T - 1 / 60; } o.pp.copy(c.rp);
    if (s.state !== 'ready' && s.state !== 'done') for (let k = 0; k < 2; k++) s.step(o.fly()); if (s.state === 'dead' && (o.dead = (o.dead || 0) + 1 / 60) > 0.6) { o.dead = 0; s.respawn(); }
    for (const e of s.ev.splice(0)) { if (e.type === 'crash') { stat.crash++; if (wall - o.knock < 1.5) stat.after++; log.push(`${(wall - 3).toFixed(2)} P${o.i} crashed (${e.reason}), ${(wall - o.knock).toFixed(1)} s after a knock`); } if (e.type === 'win') log.push(`${s.time.toFixed(2)} P${o.i} home`); }
    c.rp.copy(s.pos); c.gfx.cam.position.copy(s.pos); r.frame(1 / 60, wall);
  }
  for (const a of crews) for (const b of crews) if (a !== b && b.sim.state === 'fly' && !b.sim.landed) { const g = a.r.ghosts.get(b.i); if (!g.shown || g.state !== 1) continue; stat.off.push(g.pos.distanceTo(b.sim.pos)); stat.jump.push(g.pos.clone().sub(g.prev).sub(b.sim.pos.clone().sub(b.pp)).length()); }
}
const pc = a => { a.sort((x, y) => x - y); return [0.5, 0.95, 0.99, 0.9999].map(k => (a[a.length * k | 0] ?? 0).toFixed(2)).join(' / '); };
if (process.argv.includes('-v')) console.log(log.join(String.fromCharCode(10)));
console.log(`${id}, ${N} missiles, ${ms} ms, ${loss * 100}% lost, ${speed} m/s: off ${pc(stat.off)} m, uneven per frame ${pc(stat.jump)} m (50 / 95 / 99 / worst %), ${stat.knocks.length} knocks (${pc(stat.knocks)} m/s), ${stat.crash} crashes, ${stat.after} within 1.5 s of a knock`);
if (cross) console.log(`${met} meetings`);
