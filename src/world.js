// Level file loading plus the collision queries (one BVH over exactly the triangles that are drawn).
import { BufferGeometry, BufferAttribute, Vector3, Ray, DoubleSide, Triangle } from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { sampleRoute } from './route.js';

export function parseLevel(buf) {
  const dv = new DataView(buf), n = dv.getUint32(0, true);
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  let o = 4 + n; o += (4 - o % 4) % 4;
  const geos = {};
  for (const g of meta.groups) {
    const q = new Int16Array(buf, o, g.v * 3); o += g.v * 6; o += (4 - o % 4) % 4;
    const nor = new Int8Array(buf, o, g.v * 4); o += g.v * 4;
    const mat = new Uint8Array(buf, o, g.v * 4); o += g.v * 4;
    const idx = g.v > 65535 ? new Uint32Array(buf, o, g.i) : new Uint16Array(buf, o, g.i); o += g.i * (g.v > 65535 ? 4 : 2); o += (4 - o % 4) % 4;
    const pos = new Float32Array(g.v * 3);
    for (let i = 0; i < pos.length; i++) pos[i] = q[i] * g.scale + g.origin[i % 3];
    const b = new BufferGeometry();
    b.setAttribute('position', new BufferAttribute(pos, 3));
    b.setAttribute('normal', new BufferAttribute(nor, 4, true));
    b.setAttribute('aMat', new BufferAttribute(mat, 4, false));
    b.setIndex(new BufferAttribute(idx, 1));
    geos[g.name] = b;
  }
  meta.route = sampleRoute(meta.path);
  return { meta, geos };
}

const ray = new Ray(), tri = new Triangle();
export class World {
  constructor(geo) {
    this.geo = geo; this.bvh = new MeshBVH(geo, { indirect: true, maxLeafSize: 8 });
    this.ix = geo.index.array; this.pos = geo.attributes.position; this.mat = geo.attributes.aMat.array;
    this.h = { point: new Vector3(), normal: new Vector3(), distance: 0, mat: 0 };
    this.c = { point: new Vector3(), normal: new Vector3(), distance: 0, mat: 0 };
    this.tmp = {};
  }
  info(o, face, dir) {
    tri.setFromAttributeAndIndices(this.pos, this.ix[face * 3], this.ix[face * 3 + 1], this.ix[face * 3 + 2]); tri.getNormal(o.normal);
    if (dir && o.normal.dot(dir) > 0) o.normal.negate();
    o.mat = this.mat[this.ix[face * 3] * 4];
  }
  ray(p, d, max) {
    ray.origin.copy(p); ray.direction.copy(d);
    const h = this.bvh.raycastFirst(ray, DoubleSide, 0, max);
    if (!h) return null;
    this.h.point.copy(h.point); this.h.distance = h.distance; this.info(this.h, h.faceIndex, d); return this.h;
  }
  closest(p, max) {
    const h = this.bvh.closestPointToPoint(p, this.tmp, 0, max);
    if (!h || h.distance > max) return null;
    this.c.point.copy(h.point); this.c.distance = h.distance; this.info(this.c, h.faceIndex); return this.c;
  }
}
