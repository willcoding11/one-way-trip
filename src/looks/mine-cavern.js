// The look of the mine: every cave in its own light. The light was worked out while the map was built (tools/cavebake.mjs) and is one small 3D picture,
// so hundreds of lamps cost nothing. Rock, timber, crystals and mist in the distance take it from there. Caves that cannot be seen are not drawn.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const bytes = s => { const t = atob(s), a = new Uint8Array(t.length); for (let i = 0; i < a.length; i++) a[i] = t.charCodeAt(i); return a; }, READY = new WeakMap(), MATS = new WeakMap();
const G3 = `uniform highp sampler3D uCave; uniform vec3 uC0,uC1; uniform float uC2;
  vec3 lit(vec3 p){ vec3 c=texture(uCave,((p-uC0)/uC2+.5)/uC1).rgb; return c*c*2.5; }`;

function prepare(meta) {
  let c = READY.get(meta); if (c) return c; const q = meta.arena.cave, tex = bytes(q.tex), t = new THREE.Data3DTexture(tex, ...q.size); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
  c = { ...q, data: tex, sees: new Uint32Array(bytes(q.see).buffer), u: { uCave: { value: t }, uC0: { value: new THREE.Vector3(...q.min) }, uC1: { value: new THREE.Vector3(...q.size) }, uC2: { value: q.cell }, uHue: { value: q.hue.map(h => new THREE.Vector3(...h)) } } };
  const near = (p, cell, size) => { let i = 0; for (let k = 2; k >= 0; k--) i = i * size[k] + Math.max(0, Math.min(size[k] - 1, Math.round((p[k] - q.min[k]) / cell))); return i; };
  c.zone = p => tex[near(p, q.cell, q.size) * 4 + 3]; c.sight = p => c.sees[near(p, q.view, q.vs)]; c.light = (p, o) => { const i = near(p, q.cell, q.size) * 4, f = k => (tex[i + k] / 255) ** 2 * 2.5; return o.setRGB(f(0), f(1), f(2)); };
  READY.set(meta, c); return c;
}

// the material of all levels with this cave's light and its own surfaces
function material(gfx, cave) {
  const m = gfx.levelMaterial('mine-cavern'), base = m.onBeforeCompile;
  m.onBeforeCompile = (s, cheap) => {
    base(s, cheap); Object.assign(s.uniforms, cave.u);
    s.fragmentShader = s.fragmentShader.replace('varying vec3 vW;', `varying vec3 vW; ${G3} uniform vec3 uHue[8];`)
      .replace('diffuseColor.rgb=col*mix(.45,1.,ao);', `
      vec3 V=normalize(cameraPosition-vW); int hue=int(vM.y*255.+.5); hue=hue>7?7:hue;
      if(id<.5){
        float up=smoothstep(.55,.78,gn.y+(mid-.5)*.25), lay=vW.y*.15+(big*1.6+mid*.5); float s=fract(lay), band=smoothstep(.0,.08,s)*smoothstep(1.,.86,s);
        vec3 wall=uRock*(.74+.36*mid+.2*fine)*mix(.72,1.08,band)*mix(vec3(1.06,1.,.94),vec3(.92,1.,1.08),step(.5,fract(lay*.5)));
        col=mix(wall,mix(uGrass,uGrass2,mid)*(.8+.3*fine),up); col*=1.-.22*smoothstep(-.35,-.8,gn.y); glow=0.;
        float gr=max(ln(fc.x*.1,.006),ln(fc.y*.1,.006)); col=mix(col,col*1.45,gr*.5*(1.-smoothstep(30.,140.,dist)));
      } else if(id>34.5){
        vec3 H=uHue[hue]; float rim=1.-abs(dot(V,gn)); glow=0.;
        if(id<35.5){ col=H*mix(vec3(1.),H,.35); glow=1.3+.25*rim; }
        else if(id<36.5){ float f=smoothstep(.35,.8,n3(vW*.35+gn*7.)); col=mix(H*.75,mix(H,vec3(1.),.55),rim*rim*.8+f*.25); glow=.42+.5*rim*rim+.9*step(.985,h3(floor(vW*1.5)))*(.5+.5*sin(uTime*3.+big*40.)); }
        else if(id<37.5){ float g=n3(vec3(fc.x*.5,fc.y*1.7,3.)); col=mix(vec3(.40,.25,.14),vec3(.80,.56,.33),.35*g+.45*fine+.25*mid); }
        else if(id<38.5){ col=mix(vec3(.30,.32,.35),vec3(.55,.30,.16),smoothstep(.45,.7,mid*.6+fine*.45)); col+=.25*pow(rim,3.); }
        else if(hue==5){ float sp=smoothstep(.62,.7,n3(vW*.33)); col=mix(vec3(.10,.55,.32),vec3(.75,1.,.55),sp); glow=.45+.8*sp+.3*rim; }
        else col=vec3(.72,.78,.66)*(.7+.4*fine);
      }
      diffuseColor.rgb=col*mix(.5,1.,ao);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { vec3 a=lit(vW+gn*9.), b=lit(vW+gn*22.); float sh=.74+.26*dot(gn,normalize(vec3(.35,.8,.45))); reflectedLight.indirectDiffuse=diffuseColor.rgb*(max(a,b*.8)*sh*1.75+.08)*(abs(id-35.)<.5?.12:1.); }`)
      .replace('outgoingLight=haze(outgoingLight,vW);', `{ vec3 v=vW-cameraPosition; float d=length(v), f=.82*(1.-exp(-pow(d/uFog,1.25))); vec3 k=lit(vW-v*(10./d))*.42+lit(cameraPosition+v*.6)*.2+vec3(.035,.04,.05); outgoingLight=mix(outgoingLight,k,f); }`);
  };
  return m;
}

// what moves: more than the plain box it is for the collision, never bigger than it
function shape(gfx, m) {
  const [x, y, z] = m.size, P = [], add = (s, p, mat, tint = 0) => P.push(gfx.boxGeo(s, mat, tint).translate(...p)), G = 35, W = 37, I = 38;
  if (m.look === 'cart') {
    add([x, y * 0.62, z - 1], [0, y * 0.08, 0], I); add([x * 0.7, y * 0.2, z * 0.9], [0, -y * 0.3, 0], W); for (const s of [-1, 1]) { add([0.3, 0.5, z], [s * (x / 2 - 0.1), y * 0.36, 0], G, 7); for (const e of [-1, 1]) add([0.6, 1.8, 1.8], [s * x * 0.36, 0.9 - y / 2, e * z * 0.3], I); }
    if (m.arms === 1) add([x, 0.5, z], [0, y / 2 - 0.25, 0], W); else { add([x * 0.8, 0.9, z * 0.75], [0, y * 0.42, 0], 0); add([1.6, 1.3, 1.6], [x * 0.15, y * 0.4, 1], 36, 1); add([1.3, 1.2, 1.3], [-x * 0.2, y * 0.4, -1.6], 36, 2); }
    add([1.2, 1.2, 0.5], [0, 0.4, z / 2 - 0.3], G, 7);
  } else if (m.look === 'cage') {
    for (const e of [-1, 1]) { add([x, 1, z], [0, e * (y / 2 - 0.5), 0], e > 0 ? G : W, 7); for (const s of [-1, 1]) add([1, y, 1], [s * (x / 2 - 0.5), 0, e * (z / 2 - 0.5)], I); }
    for (const e of [-1, 0, 1]) for (const s of [-1, 1]) { add([0.4, y, 0.4], [s * (x / 2 - 0.4), 0, e * z * 0.25], I); add([0.4, y, 0.4], [e * x * 0.25, 0, s * (z / 2 - 0.4)], I); } add([3, 2, 3], [0, y * 0.3, 0], G, 7);
  } else if (m.look === 'wheel') { add([x, y * 0.7, z * 0.5], [0, 0, 0], I); add([1.6, x * 1.12, z], [x / 2 - 0.8, 0, 0], I); add([0.5, x * 1.12, z * 0.5], [x / 2, 0, 0], G, 7); }
  else if (m.look === 'mill') { add([x, y, z * 0.3], [0, 0, z * 0.32], W); add([x, y, z * 0.3], [0, 0, -z * 0.32], W); for (const k of [-0.3, 0.05, 0.38]) add([2, y * 0.9, z], [x * k, 0, 0], I); add([2.4, x * 1.02, 2], [x / 2 - 1.2, 0, z * 0.32], I); add([2.4, x * 1.02, 2], [x / 2 - 1.2, 0, -z * 0.32], I); }
  else if (m.look === 'paddle') { add([x, y * 0.5, z], [0, 0, 0], W); for (const e of [-1, 1]) add([x * 0.7, y, 1.2], [0, 0, e * (z / 2 - 0.6)], I); add([0.6, y * 0.5, z], [x / 2 - 0.2, 0, 0], G, 4); }
  else if (m.look === 'jaw') { add([x * 0.8, y, z], [0, 0, 0], I); for (let i = 0; i < 5; i++) add([x, y * 0.1, z], [0, (i - 2) * y * 0.2, 0], 7); for (const e of [-1, 1]) add([x, 0.7, z + 0.2], [0, e * (y / 2 - 0.4), 0], G, 4); }
  else if (m.look === 'raft') { for (let i = 0; i < 5; i++) add([x * 0.19, y, z], [(i - 2) * x * 0.2, 0, 0], W); for (const e of [-1, 1]) add([x, 0.4, 0.8], [0, y / 2 - 0.2, e * (z / 2 - 0.4)], G, 5); }
  else if (m.look === 'hang') { add([x, y, z], [0, 0, 0], W); for (const e of [-1, 1]) { add([x + 0.1, 0.6, 0.6], [0, 0, e * z / 2], G, 4); add([0.5, 17, 0.5], [e * (x / 2 - 0.3), 8.5, 0], I); } add([x, 0.6, 1], [0, 17, 0], I); }
  else return null;
  return mergeGeometries(P);
}

const NOISE = 'float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }';
const DUST = `${G3} uniform float uTime; varying vec4 vC;
  void main(){ vec3 p=mod(position+vec3(uTime*.6,-uTime*.4,0.)-cameraPosition,90.)-45.; vC=vec4(lit(cameraPosition+p)*.8+.15,smoothstep(45.,25.,length(p))*smoothstep(4.,9.,length(p))*.55); vec4 q=viewMatrix*vec4(cameraPosition+p,1.); gl_Position=projectionMatrix*q; gl_PointSize=clamp(46./-q.z,1.,3.); }`;

function shared(gfx, cave) { let mat = MATS.get(gfx); if (!mat || mat.cave !== cave) { mat?.m.dispose(); MATS.set(gfx, mat = { cave, m: material(gfx, cave) }); } return mat; }
// behind the loading screen: its shader is long, without this the first picture stands still
look.warm = (gfx, meta) => gfx.warm(shared(gfx, prepare(meta)).m);

export default function look({ group, meta, gfx, chunks }) {
  const cave = prepare(meta), all = [...chunks], mat = shared(gfx, cave);
  // each piece of scenery knows which caves it is part of
  for (const c of all) {
    c.material = mat.m; c.castShadow = c.receiveShadow = false; if (c.userData.mine !== undefined) continue; const I = c.geometry.index.array, P = c.geometry.attributes.position; let z = 0;
    for (let i = 0; i < I.length; i += 3) z |= 1 << cave.zone([P.getX(I[i]), P.getY(I[i]), P.getZ(I[i])]); c.userData.mine = z >>> 0;
  }
  for (const o of gfx.movers) for (const p of o.parts) { p.material = mat.m; const g = !p.userData.mine && shape(gfx, o.m); if (g) { p.geometry.dispose(); p.geometry = g; } p.userData.mine = true; }
  gfx.sky.visible = gfx.ring.visible = false;
  const own = [], u = { ...cave.u, uTime: gfx.u.uTime }, put = (geo, frag, blending) => {
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending, uniforms: u, vertexShader: 'varying vec2 vU; varying vec3 vW,vN; void main(){ vU=uv; vW=position; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 vU; varying vec3 vW,vN; uniform float uTime; ${NOISE} void main(){ ${frag} }` }), q = new THREE.Mesh(geo, m); group.add(q); own.push(q);
  };
  // the waterfall, and the daylight through the hole in the roof
  for (const [x, y, z, w, y1] of cave.falls) { const g = new THREE.PlaneGeometry(w, y - y1, 12, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, -Math.cos(P.getX(i) / w * 3) * 5); put(g.translate(x, (y + y1) / 2, z), 'float s=n(vec2(vU.x*26.,vU.y*7.+uTime*2.6))*.6+n(vec2(vU.x*60.,vU.y*16.+uTime*4.))*.4; float e=smoothstep(0.,.08,vU.x)*smoothstep(1.,.92,vU.x); gl_FragColor=vec4(mix(vec3(.12,.5,.66),vec3(.85,.97,1.),smoothstep(.4,.75,s)),e*(.55+.4*s));', THREE.NormalBlending); }
  { const [x, y, z, r, y1] = cave.beam; put(new THREE.CylinderGeometry(r, r * 1.9, y - y1, 24, 1, true).translate(x, (y + y1) / 2, z), 'vec3 V=normalize(cameraPosition-vW); float f=pow(abs(dot(normalize(vN.xz+1e-4),normalize(V.xz+1e-4))),2.); gl_FragColor=vec4(vec3(1.,.88,.62),f*(.03+.11*vU.y)*(.8+.3*n(vec2(vU.x*30.,uTime*.2))));', THREE.AdditiveBlending); }
  // dust in the air: near specks that show how fast it goes
  const D = new THREE.BufferGeometry(), A = new Float32Array(780); for (let i = 0; i < A.length; i++) A[i] = Math.abs(Math.sin(i * 78.233) * 43758.5453 % 1) * 90; D.setAttribute('position', new THREE.BufferAttribute(A, 3));
  const dust = new THREE.Points(D, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: DUST, fragmentShader: 'varying vec4 vC; void main(){ gl_FragColor=vC; }' })); dust.frustumCulled = false; group.add(dust); own.push(dust);
  const at = new THREE.Color(), now = new THREE.Color(0.6, 0.6, 0.6); let last = 0;
  return {
    update(t, cam) {
      const p = cam.position.toArray(), m = cave.sight(p), k = 1 - Math.exp(-Math.min(0.2, Math.abs(t - last)) * 4); last = t;
      for (const c of all) c.visible = !m || (c.userData.mine & m) !== 0; // inside the rock: everything
      if (m) for (const o of gfx.movers) for (const q of o.parts) if (q.visible) { const e = q.matrix.elements; if (!(1 << cave.zone([e[12], e[13], e[14]]) & m)) q.visible = false; }
      now.lerp(cave.light(p, at), k); const f = (o, a, b) => o.setRGB(now.r * a + b, now.g * a + b, now.b * a + b); f(gfx.hemi.color, 0.8, 0.35); f(gfx.hemi.groundColor, 0.45, 0.2); f(gfx.u.uHaze.value, 0.4, 0.03);
    },
    dispose() { gfx.sky.visible = true; for (const o of own) { o.geometry.dispose(); o.material.dispose(); } }
  };
}
