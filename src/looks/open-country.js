// Open Country: the waterfall into the lake, with the way into the grotto behind it. Nothing to bump into.
import * as THREE from 'three';
export default function ({ group, gfx }) {
  const g = new THREE.PlaneGeometry(26, 62, 10, 12), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, -Math.max(0, P.getY(i) - 12) * 0.32 + Math.sin(P.getX(i) * 0.7) * 0.8);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: gfx.u.uTime },
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vU; uniform float uTime; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ float s=n(vec2(vU.x*26.,vU.y*5.+uTime*2.6))*.6+n(vec2(vU.x*60.,vU.y*9.+uTime*4.))*.4, e=smoothstep(0.,.16,vU.x+(s-.5)*.12)*smoothstep(1.,.84,vU.x-(s-.5)*.12), f=smoothstep(.12,0.,vU.y); vec3 c=mix(vec3(.16,.38,.5),vec3(.86,.94,.96),smoothstep(.38,.68,s+f*.5)); gl_FragColor=vec4(c,e*(.62+.3*s+f*.3)); }` });
  const w = new THREE.Mesh(g, m); w.position.set(-566, 38, 95); w.rotation.y = Math.PI / 2; group.add(w);
  return { update() {}, dispose() { g.dispose(); m.dispose(); } };
}
