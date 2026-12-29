// Water: who it carries and who sinks, on real levels. node tools/skim.mjs
import { load } from './bot.mjs';
import { Sim, DT, T, WET } from '../src/sim.js';
import { moverBoxes } from '../src/movers.js';
const L = {}; let bad = 0;
// from p at `speed` with the flight `down` degrees below level, nose `nose` degrees above it, the motor on for `burn` seconds
function fly(id, p, yaw, speed, down, { burn = 0, nose = 0, t = 0, secs = 6 } = {}) {
  const l = L[id] ||= load(id), s = new Sim(l.world, l.meta), a = down * Math.PI / 180, b = nose * Math.PI / 180, x = -Math.sin(yaw), z = -Math.cos(yaw); s.launch(); s.time = t; s.shot = -9; s.barrel = false; s.pos.set(...p); s.along = () => {};
  s.vel.set(x * Math.cos(a), -Math.sin(a), z * Math.cos(a)).multiplyScalar(speed); s.nose.set(x * Math.cos(b), Math.sin(b), z * Math.cos(b)); s.side.set(Math.cos(yaw), 0, -Math.sin(yaw)); s.view = yaw; let wet = 0, skips = 0, high = -99, end = '';
  for (let i = 0; i < secs / DT && !end; i++) { s.step({ x: 0, y: 0, go: i * DT < burn }); if (s.wet > 0) wet += DT; if (skips) high = Math.max(high, s.pos.y); for (const e of s.ev.splice(0)) { if (e.type === 'skip') skips++; if (e.type === 'crash') end = `${e.reason} at ${e.speed.toFixed(1)}`; } }
  return { end: end || 'flies', wet: +wet.toFixed(2), skips, high: +high.toFixed(1), v: +s.vel.length().toFixed(1), at: s.pos.toArray().map(Math.round).join(), style: s.log['WATER SKIM'] || 0, secs: +(s.time - t).toFixed(2) };
}
const is = (name, r, ok) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', name.padEnd(44), JSON.stringify(r)); };
export { fly };
if (process.argv[1]?.endsWith('skim.mjs')) {
  const C = ['hydro', [-66, 68, -332], Math.PI]; let r;
  r = fly(...C, 45, 5); is('shallow, 45 m/s, no motor', r, r.wet > 1 && r.end.startsWith('water'));
  r = fly(...C, 45, 5, { burn: 2, secs: 2 }); is('shallow, 45 m/s, burning', r, r.wet > 1.5 && r.end === 'flies');
  r = fly('hydro', [-66, 69.5, -332], Math.PI, 45, 20); is('20 degrees down', r, r.skips > 0 && r.wet > 0.3);
  r = fly('hydro', [-66, 71.5, -332], Math.PI, 45, 33); is('33 degrees down', r, r.wet === 0 && r.end.startsWith('water'));
  r = fly(...C, 36, 3); is('36 m/s', r, r.wet > 0.2); r = fly(...C, 30, 3); is('30 m/s sinks', r, r.wet === 0 && r.end.startsWith('water')); r = fly(...C, 22, 3); is('22 m/s sinks', r, r.wet === 0 && r.end.startsWith('water'));
  const S = load('cinder'), lv = [0, 212, -640]; r = fly('cinder', lv, 0, 45, 5); is('lava', r, r.wet === 0 && r.end.startsWith('water') && S.meta.theme === 'lava');
  // rising and falling water, at every moment of its tide
  const m = load('undercroft').meta.movers.find(q => q.mat === 5); let n = 0, sunk = 0; for (let t = 0; t < 16; t += 0.25) { const b = moverBoxes(m, t)[0], y = b.c[1] + b.h[1]; r = fly('undercroft', [0, y + 1.6, -58], 0, 45, 4, { t, burn: 0.9, secs: 0.9 }); n++; if (r.end.startsWith('water')) { sunk++; console.log('    ', t, JSON.stringify(r)); } } is('undercroft, rising and falling', { starts: n, sunk }, !sunk);
  console.log(bad ? `${bad} BAD` : 'all as it should be', JSON.stringify(WET)); process.exitCode = bad ? 1 : 0;
}
