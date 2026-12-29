// Start places for a race: a rack of tubes, four wide and two high, around the single-player start.
import { Vector3 } from 'three';
const COL = [-1.2, 1.2, -3.6, 3.6], STEP = 2.4;
export function lane(world, meta, slot) {
  const s = meta.start, r = new Vector3(Math.cos(s.yaw), 0, -Math.sin(s.yaw)), p = new Vector3(...s.p).addScaledVector(r, COL[slot % 4]);
  for (let i = 0; i < 12; i++) { const c = world.closest(p, 0.95); if (!c) break; p.y += 0.2; } // clear of the ground on sloping pads
  p.y += Math.floor(slot / 4) * STEP;
  return { ...s, p: p.toArray() };
}
