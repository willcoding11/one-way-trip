// Deterministic value noise, shared by the level builder and the renderer.
const h = (x, y, z) => {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};
const s = t => t * t * t * (t * (t * 6 - 15) + 10);
const l = (a, b, t) => a + (b - a) * t;
export function noise3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  const u = s(x - X), v = s(y - Y), w = s(z - Z);
  return l(
    l(l(h(X, Y, Z), h(X + 1, Y, Z), u), l(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), u), v),
    l(l(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), u), l(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), u), v), w) * 2 - 1;
}
export function fbm(x, y, z, o = 4) {
  let a = 0.5, r = 0;
  for (let i = 0; i < o; i++) { r += a * noise3(x, y, z); x = x * 2.03 + 17.1; y = y * 2.03 + 5.3; z = z * 2.03 - 9.7; a *= 0.5; }
  return r;
}
export function ridge(x, y, z, o = 4) {
  let a = 0.5, r = 0;
  for (let i = 0; i < o; i++) { r += a * (1 - Math.abs(noise3(x, y, z)) * 2); x = x * 2.1 + 3.1; y *= 2.1; z = z * 2.1 + 7.7; a *= 0.5; }
  return r;
}
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lerp = l;
