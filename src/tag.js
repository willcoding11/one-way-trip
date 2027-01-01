// Tag in freestyle: one player is it, and whoever it comes close to is it from then on. Shortest time as it wins.
// The rules only, no picture and no sound: the host's browser runs this on the reports of all players, the others show what it decided (R.it and so on).
import { Vector3 } from 'three';
import { foresee } from './foresee.js';
import { T as FLIGHT } from './sim.js';
import { isArena } from './data.js';

// everything to tune, in metres and seconds
export const TAG = {
  radius: 9, // this close is a tag: a close pass at 40 to 60 m/s, not a collision
  round: 180,
  head: 6, // head start: nobody can be tagged before that
  wait: 1, // a new it tags nobody for so long
  safe: 3, // whoever got rid of it cannot be tagged for so long
  back: 2, every: 8, // the same after a crash, but not again within so many seconds
  join: 4, // and for somebody who comes in later
  gone: 1.5, still: 6 // it has left, or its browser sleeps: after so long somebody else is it
};
export const tagOf = R => !!R?.tag && isArena(R.level);
// how long somebody was it until T, seconds since the start of the round
export const heldOf = (R, m, T) => m.held + (m.slot === R.it ? Math.max(0, Math.min(T, TAG.round) - Math.max(0, R.itT)) : 0);

const LATE = 0.3, STEP = 0.05, KEEP = 12, n = new Vector3(), a0 = new Vector3(), a1 = new Vector3(), b0 = new Vector3(), b1 = new Vector3(), d0 = new Vector3(), d1 = new Vector3();
const settle = (R, T) => { const m = R.members.find(x => x.slot === R.it); if (m) m.held = heldOf(R, m, T); };
const pass = (R, m, T, by) => { settle(R, T); R.it = m.slot; R.itT = Math.max(0, T); R.by = by; R.tags++; m.safe = 0; };

export class Judge {
  // sees(a, b): nothing in between, so nobody is tagged through a mountain
  constructor(sees) { this.sees = sees; this.reset(); }
  reset() { this.h = new Map(); this.done = {}; this.back = {}; this.goneT = null; }
  // a report of a player, as it came over the line. True when that changed the round
  feed(R, slot, buf) {
    const m = R.members.find(x => x.slot === slot), v = new DataView(buf); if (!m?.racing) return false;
    const f = v.getUint8(1), r = { t: v.getFloat32(4), st: f & 3, on: !!(f & 4), landed: !!(f & 16), p: new Vector3(v.getFloat32(8), v.getFloat32(12), v.getFloat32(16)), v: new Vector3(v.getInt16(20), v.getInt16(22), v.getInt16(24)).multiplyScalar(0.01), nose: new Vector3(v.getInt8(26), v.getInt8(27), v.getInt8(28)).normalize(), turn: new Vector3(v.getInt8(32), v.getInt8(33), v.getInt8(34)).multiplyScalar(0.04) };
    if (![r.t, r.p.x, r.p.y, r.p.z].every(Number.isFinite)) return false; let h = this.h.get(slot); if (!h) this.h.set(slot, h = []); const q = h.at(-1); if (q && r.t <= q.t) { if (q.t - r.t > 1) h.length = 0; return false; }
    // in the air again after a crash, or suddenly somewhere else: a new flight, protected for a moment
    let news = false; if (q && r.t > 1 && r.st === 1 && (q.st !== 1 || r.p.distanceTo(q.p) > (r.v.length() + q.v.length()) * (r.t - q.t) + 25)) { h.length = 0; if (slot !== R.it && !(r.t - this.back[slot] < TAG.every)) { this.back[slot] = r.t; if (m.safe < r.t + TAG.back) { m.safe = r.t + TAG.back; news = true; } } }
    h.push(r); if (h.length > KEEP) h.shift();
    for (const x of slot === R.it ? R.members : [m]) if (x.slot !== R.it && x.racing && this.close(R, x)) return true;
    return news;
  }
  // where a player was at the time t: between two reports, or foreseen from the last one
  at(h, t, out) {
    let i = h.length - 1; while (i > 0 && h[i].t > t) i--; const a = h[i], b = h[i + 1]; if (a.st !== 1 || b && b.st !== 1) return false;
    if (b) out.lerpVectors(a.p, b.p, Math.max(0, (t - a.t) / (b.t - a.t))); else foresee(a, FLIGHT, t - a.t, out); return true;
  }
  // has it come close to m since the last look? Judged for a moment both have reported, so a slow line makes the answer late, not wrong
  close(R, m) {
    const A = this.h.get(R.it), B = this.h.get(m.slot); if (!A?.length || !B?.length) return false; const ta = A.at(-1).t, tb = B.at(-1).t, end = Math.min(TAG.round, Math.max(Math.min(ta, tb), Math.max(ta, tb) - LATE));
    let t = Math.max(this.done[m.slot] ?? -1e9, end - 0.6, A[0].t, B[0].t, R.itT + TAG.wait, TAG.head, m.safe); if (t >= end) return false; this.done[m.slot] = end;
    let ok = this.at(A, t, a0) && this.at(B, t, b0);
    while (t < end) {
      const u = Math.min(end, t + STEP), good = this.at(A, u, a1) && this.at(B, u, b1);
      if (ok && good) { // the closest moment of this step
        d0.copy(a0).sub(b0); d1.copy(a1).sub(b1).sub(d0); const l = d1.lengthSq(), k = l > 1e-9 ? Math.max(0, Math.min(1, -d0.dot(d1) / l)) : 0;
        if (n.copy(d0).addScaledVector(d1, k).length() < TAG.radius && (!this.sees || this.sees(a0.lerp(a1, k), b0.lerp(b1, k)))) { const old = R.members.find(x => x.slot === R.it), at = t + (u - t) * k; pass(R, m, at, R.it); if (old) old.safe = at + TAG.safe; this.done = {}; return true; }
      }
      ok = good; a0.copy(a1); b0.copy(b1); t = u;
    }
    return false;
  }
  // a new round: somebody is it
  begin(R) { this.reset(); for (const m of R.members) m.held = m.safe = 0; const l = R.members.filter(m => m.racing); R.it = -1; R.itT = 0; if (l.length) pass(R, l[Math.random() * l.length | 0], 0, -1); }
  // somebody came in during the round: it for as long as the others on average, or whoever comes last would win
  join(R, m, T) { const l = R.members.filter(x => x.racing && x !== m); m.held = l.length ? l.reduce((s, x) => s + heldOf(R, x, T), 0) / l.length : 0; m.safe = Math.max(0, T) + TAG.join; }
  // somebody leaves for good
  drop(R, m, T) { if (m.slot === R.it) { settle(R, T); this.goneT = -1e9; } this.h.delete(m.slot); delete this.done[m.slot]; delete this.back[m.slot]; }
  // a few times a second. True when that changed the round
  tick(R, T, dt) {
    if (T < 0 || T > TAG.round) return false; const late = m => { const h = this.h.get(m.slot); return h?.length ? T - h.at(-1).t : 0; }, here = R.members.filter(m => m.racing && !m.away), it = here.find(m => m.slot === R.it), fit = here.filter(m => m !== it && late(m) < 2);
    for (const m of R.members) if (m.racing && m.slot !== R.it && late(m) > 3) m.held += dt; // hiding behind another window does not win
    if (it && late(it) < TAG.still) { this.goneT = null; return false; } this.goneT ??= T; if (!fit.length || !it && T - this.goneT < TAG.gone) return false;
    this.goneT = null; pass(R, fit[Math.random() * fit.length | 0], T, -1); this.done = {}; return true;
  }
  end(R, T) { settle(R, T); R.it = -1; }
}
