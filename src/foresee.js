// Where another player's missile is now, judged from its last report: the same three forces as in the flight itself.
import { Vector3 } from 'three';
const n = new Vector3(), v = new Vector3(), ax = new Vector3(), STEP = 1 / 60;
export const AHEAD = 0.4;

// r: { p, v, nose, turn (rad/s, world axes), on (thrust), landed }, f: { thrust, gravity, drag }, k: seconds since the report
export function foresee(r, f, k, p, nose) {
  k = Math.max(0, Math.min(AHEAD, k)); p.copy(r.p); n.copy(r.nose); if (r.landed) { nose?.copy(n); return p; }
  v.copy(r.v); const w = r.turn.length(); if (w > 0.05) ax.copy(r.turn).divideScalar(w);
  for (let t = 0; t < k; t += STEP) {
    const d = Math.min(STEP, k - t); if (w > 0.05 && t < 0.15) n.applyAxisAngle(ax, w * d); // nobody holds a turn for long
    if (r.on) v.addScaledVector(n, f.thrust * d); v.y -= f.gravity * d; v.multiplyScalar(1 - f.drag * v.length() * d); p.addScaledVector(v, d);
  }
  nose?.copy(n); return p;
}
