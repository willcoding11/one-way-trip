// Sky Islands: the sea of storm clouds, waterfalls, islets on the horizon, and the shapes of what drifts. Only to look at, the collision knows none of it.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm } from '../noise.js';

const TAU = Math.PI * 2;
export default function skyIslands({ group, meta, gfx }) {
  const mats = [], shade = (o, vs, fs) => { const m = new THREE.ShaderMaterial({ ...o, uniforms: { ...gfx.u, ...o.uniforms }, vertexShader: vs, fragmentShader: fs }); mats.push(m); return m; };
  const add = (g, m) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; group.add(o); return o; };
  const NOISE = 'float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }';
  const END = '\n#include <colorspace_fragment>\n}';

  // the clouds: rings of points round the camera, close together near it. They lie round the height that kills
  const flash = { value: new THREE.Vector4() }, pos = [], idx = [], N = 96, M = 54;
  for (let r = 0; r <= M; r++) for (let i = 0; i < N; i++) { const d = r === 0 ? 0 : 9 * r + 2700 * Math.pow(r / M, 3.4), a = (i + (r & 1) / 2) / N * TAU; pos.push(Math.cos(a) * d, 0, Math.sin(a) * d); }
  for (let r = 0; r < M; r++) for (let i = 0; i < N; i++) { const p = r * N + i, q = r * N + (i + 1) % N; idx.push(p, q, p + N, q, q + N, p + N); }
  const sea = new THREE.BufferGeometry(); sea.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sea.setIndex(idx);
  const clouds = add(sea, shade({ uniforms: { uFlash: flash, uKill: { value: meta.arena.kill } }, side: THREE.DoubleSide }, `uniform float uTime,uKill; varying vec3 vW; varying float vH; ${NOISE}
    void main(){ vec3 p=(modelMatrix*vec4(position,1.)).xyz; vec2 q=p.xz+uTime*vec2(2.2,1.1); float a=1.-abs(n2(q*.011)*2.-1.), b=1.-abs(n2(q*.027+7.)*2.-1.); vH=a*.65+b*.35; p.y=uKill-9.+vH*vH*26.; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  `varying vec3 vW; varying float vH; uniform vec4 uFlash; ${gfx.hazeGLSL()} ${NOISE}
    void main(){ vec2 q=vW.xz+uTime*vec2(2.2,1.1); float n=n2(q*.05+uTime*.05)*.5+n2(q*.13)*.3+n2(q*.31)*.2, h=vH+(n-.5)*.55; h=floor(h*9.+n)/9.*.6+h*.4;
    vec3 c=mix(vec3(.018,.010,.05),vec3(.10,.05,.20),smoothstep(.2,.52,h)); c=mix(c,vec3(.27,.15,.38),smoothstep(.5,.76,h)); c=mix(c,vec3(.62,.36,.52),smoothstep(.76,1.04,h));
    float l=exp(-distance(vW.xz,uFlash.xy)/170.)*uFlash.z; c+=vec3(1.,.55,1.)*l*(1.3-h); c+=vec3(.95,.05,.28)*smoothstep(.46,.12,h)*(.55+.45*sin(uTime*1.7+n2(q*.01)*20.))*.8;
    gl_FragColor=vec4(haze(c,vW),1.);${END}`));

  // waterfalls: two crossed ribbons each, wider and thinner on the way down, and a skirt of spray at the foot
  const P = [], U = [], I = [], rib = (at, n, w) => { const b = P.length / 3; for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const t = i / n, q = at(t, s); P.push(q[0], q[1], q[2]); U.push(s, t, w, q[3]); } for (let i = 0; i < n; i++) { const p = b + i * 2; I.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); } };
  for (const [a, b, w] of meta.arena.falls) {
    const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, H = a[1] - b[1], S = [-dz / l, dx / l], F = [dx / l, dz / l];
    const at = (t, s, d, k) => { const o = Math.sqrt(Math.min(1, t * 3)), r = w / 2 * (1 + t * 0.7) * k; return [a[0] + dx * o + d[0] * s * r, a[1] - H * t, a[2] + dz * o + d[1] * s * r, H * t]; };
    const n = Math.max(6, Math.round(H / 22)); rib((t, s) => at(t, s, S, 1), n, w); rib((t, s) => at(t, s, [F[0] * 0.7 + S[0] * 0.7, F[1] * 0.7 + S[1] * 0.7], 0.75), n, w); rib((t, s) => at(t, s, [F[0] * 0.7 - S[0] * 0.7, F[1] * 0.7 - S[1] * 0.7], 0.75), n, w);
    for (let k = 0; k < 3; k++) { const c = Math.cos(k * 1.05), e = Math.sin(k * 1.05), b0 = P.length / 3; for (const [s, t] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { P.push(b[0] + c * s * w * 1.6, b[1] - 4 + t * w * 1.7, b[2] + e * s * w * 1.6); U.push(s, t, -1, k * 7); } I.push(b0, b0 + 1, b0 + 2, b0 + 1, b0 + 3, b0 + 2); }
  }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); wg.setAttribute('aU', new THREE.Float32BufferAttribute(U, 4)); wg.setIndex(I);
  add(wg, shade({ transparent: true, depthWrite: false, side: THREE.DoubleSide }, 'attribute vec4 aU; varying vec4 vU; varying vec3 vW; void main(){ vU=aU; vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
    `varying vec4 vU; varying vec3 vW; ${gfx.hazeGLSL()} ${NOISE}
    void main(){ float x=vU.x, a; vec3 c;
      if(vU.z<0.){ float n=n2(vec2(x*2.+vU.w,vU.y*2.-uTime*.7))*.6+n2(vec2(x*5.,vU.y*5.-uTime*1.4+vU.w))*.4; a=smoothstep(1.,.1,length(vec2(x,vU.y*1.15-.25)))*smoothstep(.25,.7,n)*.8; c=vec3(.93,.95,1.); }
      else { float s=x*vU.z*.5, y=vU.w-uTime*34.; float n=n2(vec2(s*.9,y*.035))*.6+n2(vec2(s*2.3+4.,y*.08))*.4; a=smoothstep(1.,.72+.2*n,abs(x)+(n-.5)*.35*vU.y)*mix(.94,.62,vU.y); a*=smoothstep(.12,.42,n+(1.-vU.y)*.3); c=mix(vec3(.32,.70,.86),vec3(.96,.99,1.),smoothstep(.34,.62,n)); }
      if(a<.02) discard; gl_FragColor=vec4(haze(c,vW),a);${END}`));

  // plain colours by corner, lit by the same sun: for what moves, where the pattern of the ground would slide over it
  const plain = shade({}, 'attribute vec3 aC; varying vec3 vC; varying vec3 vN; varying vec3 vW; void main(){ vC=aC; vN=mat3(modelMatrix)*normal; vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }',
    `varying vec3 vC; varying vec3 vN; varying vec3 vW; ${gfx.hazeGLSL()}
    void main(){ vec3 n=normalize(vN); float d=max(0.,dot(n,uSun)); gl_FragColor=vec4(haze(vC*(mix(vec3(.42,.38,.62),vec3(.72,.80,.95),n.y*.5+.5)*.75+uLightC*d*.85),vW),1.);${END}`);
  const paint = (g, f) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3), C = new THREE.Color(); for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; C.set(f(y, n.getY(i), i)); for (let k = 0; k < 3; k++) c.set([C.r, C.g, C.b], (i + k) * 3); } g.setAttribute('aC', new THREE.BufferAttribute(c, 3)); return g; };
  // as wide as its boxes: a slab, and a lump below it
  const shard = ([s, h]) => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 16, 6), p = g.attributes.position, low = h * 1.95, r = s / 2;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), t = 0.5 - p.getY(i), a = Math.atan2(z, x), q = Math.pow(Math.pow(Math.abs(Math.cos(a)), 5) + Math.pow(Math.abs(Math.sin(a)), 5), -0.2), e = Math.hypot(x, z) < 0.01 ? 0 : 1, n = fbm(Math.cos(a) * 2 + s, t * 4, Math.sin(a) * 2, 2); const w = t < 0.35 ? 1 - t * 0.25 : 0.91 - (t - 0.35) * 1.15; p.setXYZ(i, Math.cos(a) * q * r * w * e * (1 + n * 0.12), h / 2 - low * t * (1 + (e ? 0 : 0.35) * t), Math.sin(a) * q * r * w * e * (1 + n * 0.12)); }
    return paint(g, (y, n, i) => n > 0.6 ? '#6aa52b' : y > h * 0.1 ? '#8a5730' : i % 2 ? '#a48f80' : '#8f7b70');
  };
  const balloon = ([s, h]) => {
    const b = 34, B = paint(new THREE.SphereGeometry(13.6, 16, 12).translate(0, b, 0), () => '#fff'), c = B.attributes.aC, p = B.attributes.position, C = [new THREE.Color('#e8443a'), new THREE.Color('#fff1d6')];
    for (let i = 0; i < p.count; i += 3) { const a = Math.atan2(p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2), p.getX(i) + p.getX(i + 1) + p.getX(i + 2)), k = C[Math.floor((a / TAU + 1) * 8) & 1]; for (let j = 0; j < 3; j++) c.setXYZ(i + j, k.r, k.g, k.b); }
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) - b; if (y < 0) { const k = 1 + y / 13.6 * 0.42; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } B.computeVertexNormals();
    const G = [B, paint(new THREE.BoxGeometry(s, h, s), () => '#8a5a2c')]; for (const x of [-1, 1]) for (const z of [-1, 1]) G.push(paint(new THREE.CylinderGeometry(0.16, 0.16, 25, 4).rotateZ(x * 0.03).translate(x * 5, 13, z * 5), () => '#4a3522')); return mergeGeometries(G);
  };
  for (const m of gfx.movers) if (m.m.look && m.m.look !== 'clock') for (const p of m.parts) { p.geometry.dispose(); if (m.m.look === 'none') p.geometry = new THREE.BufferGeometry(); else { p.geometry = m.m.look === 'isle' ? shard(m.m.size) : balloon(m.m.size); p.material = plain; } }

  // islets on the horizon instead of mountains
  gfx.ring.visible = false; const far = [];
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * TAU + Math.sin(i * 9.1) * 0.12, d = 1050 + 750 * (0.5 + 0.5 * Math.sin(i * 5.3)), r = 45 + 65 * (0.5 + 0.5 * Math.sin(i * 3.7)), y = 90 + 480 * (0.5 + 0.5 * Math.sin(i * 7.9 + 1)), g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k), n = fbm(X * 1.6 + i, Y * 1.6, Z * 1.6, 3); p.setXYZ(k, X * r * (1 + n * 0.5), Y > 0 ? Y * r * (i % 3 ? 0.14 : 0.8 * Y * (1 + n)) : Y * r * (1.3 + n * 1.6), Z * r * (1 + n * 0.5)); }
    g.translate(Math.cos(a) * d, y, Math.sin(a) * d); g.deleteAttribute('uv'); g.computeVertexNormals(); const q = new Uint8Array(p.count * 4); for (let k = 0; k < p.count; k++) q[k * 4 + 3] = 240; g.setAttribute('aMat', new THREE.BufferAttribute(q, 4)); far.push(g);
  }
  const isles = add(mergeGeometries(far), gfx.mat); for (const g of far) g.dispose();

  let next = 2;
  return {
    update(t, cam) {
      clouds.position.set(Math.round(cam.position.x / 9) * 9, 0, Math.round(cam.position.z / 9) * 9);
      const f = flash.value; if (t > next || next > t + 9) { next = t + 0.9 + Math.random() * 2.6; const a = Math.random() * TAU, d = 60 + Math.random() * 600; f.set(cam.position.x + Math.cos(a) * d, cam.position.z + Math.sin(a) * d, 0, t); }
      const k = t - f.w; f.z = k < 0 || k > 0.7 ? 0 : (k < 0.08 || k > 0.16 ? 1 : 0.25) * (1 - k / 0.7) * 1.5;
    },
    dispose() { gfx.ring.visible = true; for (const o of [...group.children]) { group.remove(o); o.geometry.dispose(); } for (const m of mats) m.dispose(); }
  };
}
