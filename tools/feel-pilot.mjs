import { Vector3 } from 'three';
import { at } from '../src/route.js';
import { DT } from '../src/feel/sim.js';
// wants a velocity along the route, points the nose at the push that is missing and taps
export function pilot(sim, speed = 24) {
  const want = new Vector3(), u = new Vector3(); let go = false;
  return () => {
    const s = at(sim.route, sim.progS + 10 + sim.vel.length() * 0.35), end = sim.pos.distanceTo(sim.target);
    want.set(...s.p); if (end < 30) want.copy(sim.target); want.sub(sim.pos); const d = want.length(); want.setLength(Math.min(speed, 5 + d * 1.4)).sub(sim.vel).multiplyScalar(2.6); want.y += sim.tune.gravity;
    const need = want.length(); want.divideScalar(need || 1); u.crossVectors(sim.side, sim.nose);
    const r = want.dot(sim.side), b = want.dot(u), f = want.dot(sim.nose), dead = sim.tune.turn * DT * 0.8, k = q => f < 0 && Math.abs(q) < dead ? 1 : Math.abs(q) < dead ? 0 : Math.sign(q);
    go = f > 0.8 && need * f > sim.tune.thrust * (go ? 0.25 : 0.55); return sim.landed ? { x: 0, y: 0, go: true } : { x: Math.abs(r) > Math.abs(b) * 0.15 ? k(r) : 0, y: k(b), go };
  };
}
