// Start places for a race: standing on the ground around the single-player start, the nearest free ones first.
import { Vector3 } from 'three';
const STEP = 2.4, STAND = 1.45, WATER = 5, DOWN = new Vector3(0, -1, 0), found = new WeakMap();
// the same list in every browser: it only depends on the level
export function lanes(world, meta) {
  if (found.has(world)) return found.get(world); const s = meta.start, side = new Vector3(Math.cos(s.yaw), 0, -Math.sin(s.yaw)), back = new Vector3(Math.sin(s.yaw), 0, Math.cos(s.yaw)), o = new Vector3(...s.p), all = [], out = [];
  const floor = p => { const h = world.ray(p.clone().setY(o.y + 1.5), DOWN, 60); return h && h.normal.y > 0.9 && h.mat !== WATER ? h.point.y : null; }, y0 = floor(o) ?? o.y - STAND;
  for (let b = -3; b <= 5; b++) for (let a = -5; a <= 5; a++) all.push({ x: a - 0.5, b, d: Math.abs(a - 0.5) + (b < 0 ? 1.5 - b * 2 : b * 1.6) });
  all.sort((p, q) => p.d - q.d || p.x - q.x);
  for (const steep of [0.6, 4]) for (const c of all) {
    if (out.length === 8) break; const p = o.clone().addScaledVector(side, c.x * STEP).addScaledVector(back, c.b * STEP), y = floor(p); if (y === null || Math.abs(y - y0) > steep) continue; p.y = y + STAND;
    if (out.some(q => q.distanceTo(p) < STEP - 0.1) || world.closest(p, 0.8) || world.closest(p.clone().setY(p.y + 1), 0.8) || world.ray(p, new Vector3(0, 1, 0), 12)) continue;
    const way = p.clone().sub(o), l = way.length(); if (l > 0.1 && world.ray(o.clone().setY(y0 + STAND + 0.4), way.setY(0).normalize(), l)) continue; out.push(p); // not on the other side of a wall
  }
  while (out.length < 8) out.push(o.clone().setY(y0 + STAND)); // no room: they share the start, knocks begin after take-off
  found.set(world, out); return out;
}
export const lane = (world, meta, slot) => ({ ...meta.start, p: lanes(world, meta)[slot].toArray() });
