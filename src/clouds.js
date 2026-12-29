// Shared by all explosions: small helpers and the clouds of fire and smoke.
import * as THREE from 'three';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = (a = 1, b = -a) => b + Math.random() * (a - b), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), UP = V(0, 1, 0), DOWN = V(0, -1, 0), SOOT = new THREE.Color('#5d5852');
export const ease = (a, b, t) => { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---- clouds: fire that cools into smoke, drawn as ragged discs of a few hard pixels. One draw call, nothing see-through to sort
export class Clouds {
  constructor(scene, cam, u, n) {
    this.cam = cam; this.n = n; this.k = 0; this.p = Array.from({ length: n }, () => ({})); this.ceil = 1e9; this.at = V();
    const g = this.g = new THREE.InstancedBufferGeometry(), f = (s, k) => { const x = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(s, x); return x; };
    g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); this.a = f('a0', 4); this.b = f('a1', 3); this.c = f('a2', 3); g.instanceCount = 0;
    this.u = { uHaze: u.uHaze, uFog: u.uFog, uSun: { value: V() }, uLit: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() } };
    const mat = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: `attribute vec4 a0; attribute vec3 a1,a2; varying vec2 vP; varying vec3 vA,vC; varying float vS,vD;
      void main(){ vP=position.xy; vA=a1; vC=a2; vS=a0.w; vec4 p=viewMatrix*vec4(a0.xyz,1.); vD=-p.z; p.xy+=position.xy*a0.w; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `varying vec2 vP; varying vec3 vA,vC; varying float vS,vD; uniform vec3 uHaze,uSun,uLit,uAmb; uniform float uFog;
      float h(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x*7.); }
      float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){
        float G=clamp(floor(vS*7.),3.,vA.z>3.?26.:13.); vec2 p=(floor(vP*G)+.5)/G; float age=vA.x, d=length(p); if(vA.z>3.) d+=.42-.62*pow(abs(cos(atan(p.y,p.x)*3.5+vA.y*6.)),11.);
        float k=ns(p*2.1+vA.y*61.+vec2(0.,-age*1.6))*.62+ns(p*4.7+vA.y*37.)*.38;
        float body=1.-d+(k-.5)*(vA.z>3.?.25:.85); if(body<.16+age*age*.62) discard;
        vec3 N=normalize(vec3(p+(k-.5)*.7,sqrt(max(.06,1.-d*d)))); float l=floor(clamp(dot(N,uSun)*.5+.5,0.,.99)*4.)/3.;
        float t=vA.z+(k-.5)*.55+(body-.55)*.35*min(1.,vA.z*2.); vec3 s=vC*(.78+.4*vA.y)*(uAmb*(.75+.5*floor(N.y*2.+.5)*.5)+uLit*l);
        vec3 o=t>1.05?vec3(1.,.95,.72):t>.8?vec3(1.,.72,.10):t>.56?vec3(1.,.38,.02):t>.36?vec3(.93,.13,.01):t>.2?vec3(.36,.035,.01):s+vec3(.16,.035,.004)*smoothstep(0.,.2,t);
        o=mix(o,uHaze,1.-exp(-pow(vD/uFog,1.35))); gl_FragColor=vec4(o,1.);
        #include <colorspace_fragment>
      }` });
    this.m = new THREE.Mesh(g, mat); this.m.frustumCulled = false; scene.add(this.m);
  }
  // heat 1 burns, below 0.2 it is smoke; cool: heat lost per second; w: how strongly it rises
  add(x, y, z, vx, vy, vz, s0, s1, life, heat = 0, cool = 0, col = SOOT, o) {
    let p; if (this.k < this.n) p = this.p[this.k++]; else { p = this.p[this.next = ((this.next || 0) + 1) % this.n]; }
    p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.s0 = s0; p.s1 = s1; p.life = life; p.heat = heat; p.cool = cool; p.t = 0; p.seed = Math.random(); p.r = col.r; p.g = col.g; p.b = col.b; p.drag = o?.drag ?? 2.5; p.up = o?.up ?? 0; p.grow = o?.grow ?? 0.5; p.low = o?.low ?? -1e9;
  }
  update(dt) {
    const P = this.p, A = this.a.array, B = this.b.array, C = this.c.array, e = this.cam.position; let k = this.k;
    for (let i = 0; i < k; i++) { const p = P[i]; if ((p.t += dt) >= p.life) { k--; P[i] = P[k]; P[k] = p; i--; } } this.k = k;
    for (let i = 0; i < k; i++) {
      const p = P[i], d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d + p.up * dt; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.heat -= p.cool * dt;
      const u = p.t / p.life; let s = p.s0 + (p.s1 - p.s0) * Math.pow(u, p.grow); if (p.y < p.low) { p.y = p.low; p.vy = 0; }
      const top = this.ceil - s * 0.5; if (p.y > top) { p.y = top; if (p.vy > 0) { const l = Math.hypot(p.x - this.at.x, p.z - this.at.z) || 1; p.vx += (p.x - this.at.x) / l * p.vy * 0.5; p.vz += (p.z - this.at.z) / l * p.vy * 0.5; p.vy = 0; } }
      const near = Math.hypot(p.x - e.x, p.y - e.y, p.z - e.z) - s * 0.6; if (near < 5) s *= clamp((near - 1.6) / 3.4, 0, 1); // never blocks the view
      const j = i * 4, l = i * 3; A[j] = p.x; A[j + 1] = p.y; A[j + 2] = p.z; A[j + 3] = s; B[l] = u; B[l + 1] = p.seed; B[l + 2] = p.heat; C[l] = p.r; C[l + 1] = p.g; C[l + 2] = p.b;
    }
    this.g.instanceCount = k; this.m.visible = k > 0; for (const x of [this.a, this.b, this.c]) { x.clearUpdateRanges(); x.addUpdateRange(0, k * x.itemSize); x.needsUpdate = true; }
  }
}
