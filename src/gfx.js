// Renderer, level material, sky, haze, movers. Everything is drawn at a few hundred lines and scaled up hard-edged.
import * as THREE from 'three';
import { THEMES, LEVELS } from './data.js';
import { moverBoxes, arcState } from './movers.js';
import { PAINT } from './themes4.js';
import { fbm } from './noise.js';
import { STEPS } from './quality.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const C = s => new THREE.Color(s);
// paints, by number: the second byte of materials 20 to 24
const PAL = [[0.807, 0.716, 0.527], [0.462, 0.036, 0.023], [0.694, 0.162, 0.023], [0.694, 0.397, 0.025], [0.05, 0.205, 0.076], [0.014, 0.212, 0.238], [0.024, 0.102, 0.332], [0.016, 0.03, 0.078], [0.791, 0.791, 0.745], [0.202, 0.223, 0.246], [0.023, 0.025, 0.03], [0.195, 0.068, 0.023], [0.485, 0.254, 0.098], [0.584, 0.188, 0.254], [0.815, 0.68, 0.381], [0.323, 0.072, 0.04], [0.651, 0.323, 0.072], [0.254, 0.188, 0.392], [0.644, 0.352, 0.042], [0.527, 0.117, 0.045], [0.159, 0.162, 0.051], [0.397, 0.624, 0.745], [0.112, 0.014, 0.021], [0.014, 0.036, 0.03]];
export class Gfx {
  constructor(canvas) {
    this.canvas = canvas;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
    r.toneMapping = THREE.NoToneMapping; r.debug.checkShaderErrors = false; // asking for errors waits for every shader
    this.q = STEPS[0]; this.cheap = false; this.mats = new Set();
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(70, 1, 0.2, 3200);
    this.u = { uTime: { value: 0 }, uMoss: { value: 0 }, uBias: { value: 0 }, uFog: { value: 400 }, uEase: { value: 0 }, uHaze: { value: C('#fff') }, uTop: { value: C('#fff') }, uMid: { value: C('#fff') }, uLow: { value: C('#fff') }, uSun: { value: new THREE.Vector3() }, uGrass: { value: C('#fff') }, uGrass2: { value: C('#fff') }, uRock: { value: C('#fff') }, uDrip: { value: C('#fff') }, uDirt: { value: C('#fff') }, uStone: { value: C('#fff') }, uBed: { value: C('#fff') }, uWater: { value: C('#fff') }, uWater2: { value: C('#fff') }, uGrid: { value: 0.2 }, uSnow: { value: 60 }, uGreen: { value: 1 }, uStars: { value: 0 }, uLava: { value: 0 }, uCalm: { value: 0 }, uShade: { value: 0 }, uBand: { value: 0 }, uPaint: { value: PAL.map(c => new THREE.Vector3(...c)) }, uPal: { value: Object.values(PAINT).map(C) }, uLn: { value: 0 }, uLp: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, uLc: { value: Array.from({ length: 8 }, () => new THREE.Color()) }, uLightC: { value: C('#fff') } };
    this.sun = new THREE.DirectionalLight('#fff', 3); this.sun.castShadow = true; this.scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight('#fff', '#555', 1); this.scene.add(this.hemi);
    this.flame = new THREE.PointLight('#ff8a30', 0, 26, 1.6); this.scene.add(this.flame);
    this.mat = this.levelMaterial(); this.glass = this.levelMaterial(); Object.assign(this.glass, { transparent: true, opacity: 0.2, depthWrite: false }); this.level = null; this.movers = [];
    this.scene.add(this.sky = this.makeSky()); this.lines = 372; this.theme = 'day';
    addEventListener('resize', () => this.resize()); this.resize();
  }
  // box: [width, height, pixels across, pixels down] while the picture is not as large as the window
  get vw() { return this.box?.[0] ?? innerWidth; }
  get vh() { return this.box?.[1] ?? innerHeight; }
  get tall() { return this.vh > this.vw; }
  // the graphics chip, as far as the browser tells
  name() { const g = this.r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); }
  resize() {
    this.stale = true; // has to be drawn again
    const w = this.vw, h = this.vh, k = Math.min(1, this.lines / Math.min(w, h) * (h > w ? 1.12 : 1)) * (this.lines > 372 ? this.q.k ** 2 : this.q.k);
    this.r.setPixelRatio(1); this.r.setSize(this.box?.[2] ?? Math.round(w * k), this.box?.[3] ?? Math.round(h * k), false);
    this.cam.aspect = w / h; this.baseFov = w > h ? 68 : Math.min(84, 66 + (h / w - 1) * 17); this.cam.fov = this.baseFov; this.cam.updateProjectionMatrix();
  }
  hazeGLSL() {
    return `uniform vec3 uHaze,uTop,uMid,uLow,uSun,uLightC; uniform float uFog,uTime,uStars;
    vec3 skyCol(vec3 d){ float h=d.y; vec3 c=mix(uLow,uMid,smoothstep(0.0,0.22,h)); c=mix(c,uTop,smoothstep(0.15,0.75,h)); c=mix(uHaze,c,smoothstep(-0.05,0.09,h)); float s=max(0.,dot(d,uSun)); c+=uLightC*(pow(s,9.)*.13+pow(s,90.)*.2); return c; }
    vec3 haze(vec3 c, vec3 wp){ vec3 v=wp-cameraPosition; float d=length(v); float f=1.-exp(-pow(d/uFog,1.35)); vec3 k=mix(uHaze,skyCol(normalize(vec3(v.x,abs(v.y)*.4,v.z))),.45); return mix(c,k,f); }`;
  }
  // name: whoever adds to this shader gives it a name of its own
  levelMaterial(name = 'level') {
    const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); this.mats.add(m); m.addEventListener('dispose', () => this.mats.delete(m)); m.name = name; m.customProgramCacheKey = () => this.key(name);
    m.onBeforeCompile = (s, cheap = this.cheap) => {
      if (typeof cheap !== 'boolean') cheap = this.cheap; // three.js gives the renderer here
      Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aMat; uniform float uBias; varying vec3 vW; varying vec3 vN; varying vec4 vM;`)
        .replace('#include <project_vertex>', `#include <project_vertex>
      gl_Position.z+=projectionMatrix[3][2]*aMat.x*uBias; // where two materials lie in one plane, always the same one is in front`)
        .replace('#include <fog_vertex>', `vW=(modelMatrix*vec4(position,1.)).xyz; vN=mat3(modelMatrix)*normal; vM=vec4(aMat.x,aMat.yzw/255.);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; varying vec3 vN; varying vec4 vM; ${this.hazeGLSL()}
      uniform vec3 uGrass,uGrass2,uRock,uDrip,uDirt,uStone,uBed,uWater,uWater2; uniform float uGrid,uSnow,uGreen,uMoss,uLava,uCalm,uEase,uShade,uBand; uniform vec3 uPal[${Object.keys(PAINT).length}]; uniform int uLn; uniform vec4 uLp[8]; uniform vec3 uLc[8];
      ${cheap ? `#define CHEAP
uniform highp sampler2D uNoise;` : ''}
      float h3(vec3 p){ p=fract(p*vec3(.1031,.11369,.13787)); p+=dot(p,p.yzx+19.19); return fract((p.x+p.y)*p.z); }
      #ifdef CHEAP
      float n3(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f); vec2 c=textureLod(uNoise,(i.xy+mod(i.z,256.)*vec2(37.,17.)+f.xy+.5)/256.,0.).rg; return mix(c.r,c.g,f.z); } // the same kind of noise out of a small picture: green is the layer above red. No 3D picture, weak drivers crash on it
      #else
      float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
      #endif
      float ln(float x,float w){ float f=fwidth(x); float d=abs(fract(x-.5)-.5); return (1.-smoothstep(w,w+f*1.1,d))*clamp(1.-f*2.6,0.,1.); }
      uniform vec3 uPaint[24];
      vec2 face(vec3 p,vec3 n){ vec3 a=abs(n); return a.y>a.x&&a.y>a.z?p.xz:(a.x>a.z?p.zy:p.xy); }`)
        .replace('#include <color_fragment>', `
      float id=floor(vM.x+.5), ao=vM.w, glow=0.; vec3 gn=normalize(vN); if(!gl_FrontFacing) gn=-gn; vec3 col; vec2 fc=face(vW,gn); float dist=length(vW-cameraPosition);
      float big=n3(vW*.045), mid=n3(vW*.17+7.), fine=n3(vW*vec3(.9,.55,.9)), ez=uEase*smoothstep(60.,320.,dist); if(ez>0.){ mid=mix(mid,n3(vW*.03+3.)*.7+.15,ez); fine=mix(fine,.5,ez); } // ease: seen from far away the patches are larger
      float gl=0.;
      if(id<.5){
        float up=gn.y+((mid-.5)*.34+(big-.5)*.2)*(1.-uCalm*.75);
        vec3 g=mix(uGrass,uGrass2,smoothstep(.35,.8,big*.7+mid*.35))*(.86+.28*fine);
        vec3 r=uRock*(.72+.4*mid+.16*fine); r*=mix(.9+.16*smoothstep(.45,.55,fract(vW.y*.11+(mid*1.4+big)*(1.-uCalm*.75))),.97,ez);
        float st=n3(vec3(vW.x*.42,vW.y*.045,vW.z*.42)); if(ez>0.) st=mix(st,n3(vec3(vW.x*.06,vW.y*.02,vW.z*.06)),ez); r=mix(r,uDrip,smoothstep(.54,.7,st+(vW.y-uSnow)*.012)*smoothstep(-34.,12.,vW.y-uSnow+big*24.)*.6);
        float gk=smoothstep(.60,.70,up)*uGreen*(1.-vM.z)*(1.-smoothstep(uSnow-8.,uSnow+30.,vW.y+mid*20.));
        col=mix(r,g,gk);
        float streak=smoothstep(.40,.62,up)*(1.-gk); col=mix(col,g,streak*mix(smoothstep(.45,.6,st)*.75,1.,uCalm)*(1.-vM.z));
        float d=smoothstep(.42,.62,vM.y+(mid-.5)*.5*(1.-uCalm*.7))*(1.-vM.z*.75); col=mix(col,uDirt*(.7+.6*mid),d);
        if(uBand>0.){ float w=vW.y*.62+big*3.5+mid*1.2+vW.x*.03-vW.z*.02; col=mix(col,uDrip,uBand*(.55*smoothstep(-.1,.95,sin(w))+.35*smoothstep(.6,1.,sin(w*3.7+1.)))); col*=1.-uBand*.3*smoothstep(.75,1.,sin(w*1.9+2.)); }
        col*=mix(1.,.8,vM.z);
        // caves: warm rock upstairs, cold rock downstairs, with patches of glowing moss
        if(uMoss>0.){ float hi=smoothstep(20.,52.,vW.y+(big-.5)*10.), cv=vM.z*uMoss; col*=mix(vec3(1.),mix(vec3(.62,1.02,1.12),vec3(1.42,1.02,.66),hi),cv);
          float mo=smoothstep(.66,.74,n3(vW*.075+21.)*.72+fine*.3)*cv; col=mix(col,mix(vec3(.12,.62,.55),vec3(.86,.6,.14),hi),mo*.85); glow=mo*.55; }
        float gg=max(ln(fc.x*.25,.006),ln(fc.y*.25,.006)); if(dist<120.&&gg>0.) gl=gg*smoothstep(.42,.6,n3(vec3(fc*.13,3.)));
      } else if(id<4.5){
        vec3 b=id<1.5?uStone:id<2.5?uBed:id<3.5?vec3(.13,.125,.13):uStone*.8;
        float jt=max(ln(fc.x*.2,.008),ln(fc.y*.333,.01));
        col=b*(.8+.3*mid+.12*fine); col*=1.-.25*jt*step(id,1.5);
        if(id<1.5||id>3.5){ float st=n3(vec3(vW.x*.5,vW.y*.06,vW.z*.5)); col*=1.-.34*smoothstep(.52,.75,st)*(1.-abs(gn.y)); }
        gl=max(ln(fc.x*.5,.012),ln(fc.y*.5,.012))*(id>1.5&&id<2.5?.9:.35)*smoothstep(.3,.6,mid);
      } else if(id<5.5){ // water
        float sh=(vM.y*255.-128.)/8.; vec2 p=vW.xz; float w=n3(vec3(p*.16,uTime*.35))+n3(vec3(p*.4+9.,uTime*.6))*.5;
        col=mix(uWater2,uWater,smoothstep(0.,7.,sh+w)); vec3 V=normalize(vW-cameraPosition); float fr=pow(1.-abs(V.y),4.); col=mix(col,skyCol(vec3(V.x,abs(V.y)+.05,V.z)),fr*.55);
        col+=.10*smoothstep(1.02,1.12,w)*vec3(1.);
        float foam=smoothstep(.12,.05,abs(sh-.5-.22*sin(uTime*.9+big*9.)+(mid-.5)*.4))*.5; foam=max(foam,1.-smoothstep(.05,.22,sh)); col=mix(col,mix(uWater,vec3(.86,.9,.88),.8),foam*.8*(1.-.5*uStars)); glow=.35;
        if(uLava>0.){ float c=n3(vec3(p*.09,uTime*.12))*.65+n3(vec3(p*.33+4.,uTime*.2))*.35; float hot=smoothstep(.62,.34,abs(c-.5)*4.); col=mix(uWater2,uWater,hot)*(.7+.5*w); glow=.5+1.3*hot; }
      } else if(id<6.5) col=uStone*1.42*(.82+.3*mid)*(1.-.18*fine);
      else if(id<7.5){ float s=step(.5,fract((fc.x+fc.y)*.28)); col=mix(vec3(.09),vec3(.92,.52,.06),s)*(.8+.3*mid); glow=.12; }
      else if(id<8.5) col=vec3(.34,.2,.1)*(.7+.6*mid);
      else if(id<10.5){ col=id<9.5?vec3(.40,.09,.07):vec3(.75,.42,.05); float wy=vM.y; }
      else if(id<11.5){ col=vec3(1.,.72,.32); glow=2.2; }
      else if(id>29.5&&id<34.5){ if(id<31.5) col=mix(id<30.5?vec3(.95,.34,.52):vec3(1.,.62,.72),vec3(1.,.80,.84),smoothstep(.35,.75,mid*.6+fine*.4)*.8)*(.72+.45*fine); else col=mix(vec3(.30,.05,.85),vec3(.05,.50,.95),big); glow=id<31.5?.2:.8+.3*sin(uTime*1.3+big*20.); } // blossom, crystal
      else if(id>19.5&&id<24.5){ // 20 plain, 21 corrugated sheet, 22 masonry, 23 rusty plates, 24 leaded glass with light behind it
        col=uPaint[int(clamp(floor(vM.y*255.+.5),0.,23.))]; float near=1.-smoothstep(40.,130.,dist);
        if(id<20.5) col*=.8+.24*mid+.14*fine;
        else if(id<21.5){ float k=abs(fract(fc.x*.62)-.5)*2.; col*=(.84+.24*mid)*mix(.86,.68+.36*smoothstep(.25,.75,k),near); col=mix(col,vec3(.16,.07,.035),smoothstep(.66,.8,n3(vec3(fc*vec2(.5,.16),4.)))*.6); }
        else if(id<22.5){ float r=floor(fc.y*.5); vec2 q=vec2(fc.x*.28+r*.5,fc.y*.5); float t=h3(vec3(floor(q),2.)); col*=.76+.2*mid+.22*t*near; col*=1.-.34*max(ln(q.x,.016),ln(q.y,.03)); }
        else if(id<23.5){ float t=n3(vec3(fc.x*.24,fc.y*.07,3.))*.65+mid*.35; col=mix(col*(.8+.3*fine),mix(vec3(.23,.085,.035),vec3(.09,.042,.03),fine),smoothstep(.38,.62,t)); col*=1.-.38*max(ln(fc.x*.14,.006),ln(fc.y*.2,.008)); }
        else { float t=max(ln((fc.x+fc.y)*.3,.05),ln((fc.x-fc.y)*.3,.05)); col*=(.8+.5*n3(vec3(floor(fc*.42),5.)))*(1.-.85*t); glow=1.25; }
      }
      else if(id>24.5){ // painted, lit, cloth, polished, electric
        col=uPal[int(vM.y*255.+.5)];
        if(id<25.5) col*=.86+.2*mid+.06*fine; else if(id<26.5) glow=1.9; else if(id<27.5) col*=.62+.4*sin(fc.x*2.1+mid*2.5)+.2*mid;
        else if(id<28.5){ vec3 R=reflect(normalize(vW-cameraPosition),gn); col*=.5+.55*smoothstep(-.5,.6,R.y+(mid-.5)*.3); col+=vec3(.3)*col*smoothstep(.9,1.,sin(R.x*7.+R.y*9.)); }
        else { col=mix(vec3(.45,.6,1.),vec3(1.),step(.4,fract(uTime*17.+vW.y*.3))); glow=3.; } }
      else if(id>15.5){ col=id<16.5?vec3(1.,.62,.04):id<17.5?vec3(.03,.27,1.):id<18.5?vec3(1.,.08,.62):vec3(.1,1.,.1); glow=1.9; }
      else if(id>14.5) col=vec3(.80,.62,.25)*(.72+.3*fine+.25*mid);
      else if(id>12.5){ col=id<13.5?vec3(.22,1.,.5):vec3(1.,.1,.05); glow=1.5; }
      else { col=mix(uGrass,uGrass2,smoothstep(.3,.7,mid*.6+fine*.4))*(.75+.6*fine); glow=.12; }
      col*=1.+uShade*(gn.x*.16+gn.z*.09);
      col=mix(col,mix(vec3(.8,.82,.72),uHaze,.3),gl*uGrid*(1.-smoothstep(25.,120.,dist)));
      diffuseColor.rgb=col*mix(.45,1.,ao);`)
        .replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*glow; vec3 lt=vec3(0.); for(int i=0;i<8;i++){ if(i>=uLn) break; vec3 q=uLp[i].xyz-vW; float d=length(q), k=max(0.,1.-d/uLp[i].w); lt+=uLc[i]*k*k*(.3+.7*max(0.,dot(gn,q/max(d,.01)))); } outgoingLight+=diffuseColor.rgb*lt/(1.+.75*max(lt.r,max(lt.g,lt.b))); outgoingLight=haze(outgoingLight,vW);
      #include <opaque_fragment>`);
      if (cheap) { s.uniforms.uNoise = { value: noise2() }; s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', THREE.ShaderChunk.shadowmap_pars_fragment.replace(PCF, 'shadow = texture( shadowMap, shadowCoord.xyz );')); } // one look at the shadow map instead of five
    };
    return m;
  }
  key(name, cheap = this.cheap) { return name + (cheap ? '-cheap' : ''); }
  // draw as in this step of quality.js. The other shaders are made ready in the background first, so that the change does not stop the picture
  async use(q) {
    this.q = q; this.resize(); const n = this.turn = (this.turn || 0) + 1, on = () => { this.stale = true; this.cheap = q.cheap; for (const m of this.mats) m.needsUpdate = true; }; if (q.cheap === this.cheap) return; if (!this.level) return on();
    const S = new THREE.Scene(), twins = [...this.mats].map(m => { const t = new THREE.MeshLambertMaterial({ side: m.side, transparent: m.transparent, opacity: m.opacity, depthWrite: m.depthWrite }), name = m.name; t.onBeforeCompile = s => m.onBeforeCompile(s, q.cheap); t.customProgramCacheKey = () => this.key(name, q.cheap); S.add(new THREE.Mesh(this.level.children[0].geometry, t)); return t; });
    await this.r.compileAsync(S, this.cam, this.scene).catch(() => {}); if (n === this.turn) on(); setTimeout(() => { for (const t of twins) t.dispose(); }, 2000);
  }
  // makes the shader of a material ready before it is seen
  warm(m) { const S = new THREE.Scene(), o = new THREE.Mesh(this.level.children[0].geometry, m); S.add(o); return Promise.race([this.r.compileAsync(S, this.cam, this.scene).catch(() => {}), new Promise(r => setTimeout(r, 8000))]); }
  makeSky() {
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
      fragmentShader: `varying vec3 vD; ${this.hazeGLSL()}
      float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 d=normalize(vD); vec3 c=skyCol(d); float s=dot(d,uSun); c=mix(c,mix(uLightC,vec3(1.),.6),smoothstep(.9988,.9991,s));
      if(d.y>.02){ vec2 p=d.xz/(d.y+.12)*1.6+uTime*.004; float n=n2(p)*.55+n2(p*2.1)*.3+n2(p*4.3)*.15; c=mix(c,mix(uLow,vec3(1.),.25),smoothstep(.56,.66,n)*smoothstep(.02,.25,d.y)*.42*(1.-uStars*.7)); }
      if(uStars>.5){ vec2 q=floor(vec2(atan(d.x,d.z)*90.,d.y*110.)); c+=step(.988,h2(q))*smoothstep(.08,.4,d.y)*vec3(.7,.75,.85); }
      gl_FragColor=vec4(c,1.); #include <colorspace_fragment>
      }`.replace('gl_FragColor=vec4(c,1.); #include', 'gl_FragColor=vec4(c,1.);\n#include') });
    const s = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), m); s.frustumCulled = false; s.renderOrder = 10; return s;
  }
  setTheme(name) {
    const t = typeof name === 'object' ? { ...THEMES.day, ...name } : THEMES[name] || THEMES.day, u = this.u; this.theme = name; // a freestyle map brings its own
    u.uFog.value = t.fog; u.uGrid.value = t.grid; u.uSnow.value = t.snow; u.uGreen.value = t.green; u.uMoss.value = t.moss || 0; u.uStars.value = t.stars || 0; u.uLava.value = t.lava || 0; u.uCalm.value = t.calm || 0; u.uEase.value = t.ease || 0; u.uShade.value = t.shade || 0; u.uBand.value = t.band || 0;
    for (const [k, v] of [['uHaze', 'haze'], ['uTop', 'top'], ['uMid', 'mid'], ['uLow', 'low'], ['uGrass', 'grass'], ['uGrass2', 'grass2'], ['uRock', 'rock'], ['uDrip', 'drip'], ['uDirt', 'dirt'], ['uStone', 'stone'], ['uBed', 'bed'], ['uWater', 'water'], ['uWater2', 'water2'], ['uLightC', 'light']]) u[k].value.set(t[v]);
    u.uSun.value.set(...t.sun).normalize(); this.sun.color.set(t.light); this.sun.intensity = t.power; this.hemi.color.set(t.amb); this.hemi.groundColor.set(t.ground); this.ambP = t.ambP; this.lift = 0;
  }
  setLevel(meta, geo) {
    if (this.level) { this.scene.remove(this.level, this.ring); this.level.traverse(o => o.geometry?.dispose()); this.ring.geometry.dispose(); for (const m of this.movers) { this.scene.remove(m.g); m.g.traverse(o => o.geometry?.dispose()); } }
    this.setTheme(meta.theme); this.u.uBias.value = LEVELS.findIndex(l => l.id === meta.id) > 9 ? 3e-4 : 0;
    const m = this.level = this.pieces(geo, meta.arena ? meta.arena.chunk : 160); this.scene.add(m);
    this.scene.add(this.ring = this.makeRing(meta));
    // one sun shadow map stretched over the whole level, drawn once
    const [a, b] = meta.box.map(v => new THREE.Vector3(...v)), c = a.clone().add(b).multiplyScalar(0.5), S = this.u.uSun.value, cam = this.sun.shadow.camera, away = meta.arena ? Math.max(900, a.distanceTo(b)) : 900;
    this.sun.target.position.copy(c); this.sun.position.copy(c).addScaledVector(S, away); this.sun.target.updateMatrixWorld(); this.sun.updateMatrixWorld();
    const M = new THREE.Matrix4().lookAt(this.sun.position, c, new THREE.Vector3(0, 1, 0)).setPosition(this.sun.position).invert(), B = new THREE.Box3();
    const P = geo.attributes.position, V = new THREE.Vector3(); for (let i = 0; i < P.count; i += 3) B.expandByPoint(V.fromBufferAttribute(P, i).applyMatrix4(M));
    Object.assign(cam, { left: B.min.x - 4, right: B.max.x + 4, bottom: B.min.y - 4, top: B.max.y + 4, near: Math.max(1, -B.max.z - 10), far: -B.min.z + 10 }); cam.updateProjectionMatrix();
    const w = cam.right - cam.left, h = cam.top - cam.bottom, mx = Math.min(this.q.shadow, this.r.capabilities.maxTextureSize), px = Math.max(w, h) / mx;
    this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; this.sun.shadow.mapSize.set(Math.max(512, Math.round(w / px)), Math.max(512, Math.round(h / px)));
    this.sun.shadow.bias = -0.0012; this.sun.shadow.normalBias = 0.35; this.r.shadowMap.needsUpdate = true;
    this.movers = (meta.movers || []).map(m => { const swing = m.type === 'swing' && !m.parts && moverBoxes(m, 0), n = swing ? 3 : m.type === 'train' ? m.cars : m.type === 'arc' ? 4 : m.type === 'roll' ? Math.ceil(m.path.slice(1).reduce((s, p, i) => s + Math.hypot(...p.map((v, k) => v - m.path[i][k])), 0) / m.gap) : m.parts?.length || m.arms || 1, g = new THREE.Group(), parts = []; for (let i = 0; i < n; i++) { const o = swing ? new THREE.Mesh(this.boxGeo(swing[i].h.map(v => v * 2), swing[i].m ?? 7), this.mat) : m.type === 'arc' ? this.bolt(m, i) : m.type === 'roll' ? this.boulder(m, i) : m.skin || m.at ? this.skin(m) : m.type === 'train' ? this.car(m, i === 0, i === n - 1) : m.look === 'clock' ? this.clockArm(m) : new THREE.Mesh(this.boxGeo(m.parts?.[i].size || m.size, (m.parts?.[i] || m).mat ?? 7, m.mat === 5 ? 200 : (m.parts?.[i] || m).tone), this.mat); o.matrixAutoUpdate = false; g.add(o); parts.push(o); } this.scene.add(g); return { m, g, parts }; });
    this.lamps = (meta.lamps || []).map(l => ({ p: new THREE.Vector3(...l), r: l[3], c: C(Object.values(PAINT)[l[4]]).multiplyScalar(l[5] || 2), d: 0 }));
    this.updateMovers(0);
    for (const d of this.doors || []) { this.scene.remove(d.g); d.g.geometry.dispose(); }
    this.doors = (meta.doors || []).map(d => { const g = this.shutter(d); g.visible = false; this.scene.add(g); return { g, k: 0, a: d.grow[0] }; });
  }
  // a map is too big to draw as a whole: pieces of size metres that share the points. Only those in the picture are drawn, the near ones first, so that what they hide costs nothing
  pieces(geo, size = 250) {
    const I = geo.index.array, P = geo.attributes.position, A = P.array, M = new Map(), g = new THREE.Group(), S = 1 / 3 / size, n = I.length / 3, of = new Uint16Array(n), L = [];
    for (let t = 0, i = 0; t < n; t++, i += 3) {
      const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, k = (Math.floor((A[a] + A[b] + A[c]) * S) + 512) * 1048576 + (Math.floor((A[a + 1] + A[b + 1] + A[c + 1]) * S) + 512) * 1024 + Math.floor((A[a + 2] + A[b + 2] + A[c + 2]) * S) + 512;
      let l = M.get(k); if (l === undefined) { M.set(k, l = L.length); L.push({ n: 0, at: 0 }); } of[t] = l; L[l].n += 3;
    }
    for (const l of L) l.i = P.count > 65535 ? new Uint32Array(l.n) : new Uint16Array(l.n); for (let t = 0, i = 0; t < n; t++) { const l = L[of[t]]; l.i[l.at++] = I[i++]; l.i[l.at++] = I[i++]; l.i[l.at++] = I[i++]; }
    for (const { i: l } of L) {
      const q = new THREE.BufferGeometry(); for (const k in geo.attributes) q.setAttribute(k, geo.attributes[k]); q.setIndex(new THREE.BufferAttribute(l, 1));
      const B = new THREE.Box3(), V = new THREE.Vector3(); for (const i of l) B.expandByPoint(V.fromBufferAttribute(P, i)); q.boundingBox = B; q.boundingSphere = B.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(q, this.mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; g.add(m);
    }
    return g;
  }
  // heavy, dark and striped. Its origin is the end it rolls out from
  shutter(d) {
    const [a, e] = d.grow, b = 3 - a, L = d.size[a], W = d.size[0], T = d.size[b], n = Math.round(L / 3), G = [];
    const add = (w, l, th, x, u, mat) => { const s = [w, 0, 0], p = [x, 0, 0]; s[a] = l; s[b] = th; p[a] = -e * u; G.push(this.boxGeo(s, mat).translate(...p)); };
    add(W, L, T * 0.6, 0, L / 2, 3); for (let i = 0; i < n; i++) add(W, L / n - 0.5, T, 0, (i + 0.5) * L / n, 3);
    for (const u of [1.2, L / 2, L - 1.2]) add(W, 2.4, T + (u < 2 && a === 1 ? 2.4 : 0.3), 0, u, 7); for (const s of [-1, 1]) add(2.4, L, T + (a === 1 ? 2.3 : 0.24), s * (W / 2 - 1.2), L / 2, 7); // over the lit frame: what is shut is dark
    const o = new THREE.Mesh(mergeGeometries(G), this.mat); o.position.set(...d.c); o.position.setComponent(a, d.c[a] + e * L / 2); return o;
  }
  updateDoors(doors, dt) {
    this.doors.forEach((d, i) => { const to = doors.shut(i) ? 1 : 0; d.k += Math.max(-dt * 4, Math.min(dt * 4, to - d.k)); d.g.visible = d.k > 0.01; d.g.scale.setComponent(d.a, Math.max(0.01, d.k)); });
  }
  // a moving thing made of parts: skin = [size, or the radius of a ball, or 'ring' and a radius; place, material, turn about z]. bare: only those are drawn. Arms of their own turn as one piece
  skin(m) {
    const G = (m.bare ? [] : m.at || []).map(([a, r, l, w]) => this.boxGeo([l, w, m.size[2]], m.mat).translate(r + l / 2, 0, 0).rotateZ((m.flat ? -1 : 1) * (a - m.at[0][0])));
    for (const [s, p, mat, a] of m.skin || []) { const g = s > 0 ? this.tag(new THREE.SphereGeometry(s, 20, 14), mat) : s[0] === 'ring' ? this.tag(new THREE.TorusGeometry(s[1], s[1] * 0.13, 3, 28).scale(1, 1, 0.25).rotateX(0.35), mat) : this.boxGeo(s, mat); if (a) g.rotateZ(a); G.push(g.translate(...p)); } return new THREE.Mesh(mergeGeometries(G), this.mat);
  }
  // 0 to 2: the bolt, three shapes that take turns. 3: the thin one that warns
  bolt(m, k) {
    const L = Math.hypot(...m.a.map((v, i) => v - m.b[i])), n = Math.max(4, Math.round(L / 2.2)), G = [], w = k > 2 ? 0.1 : 0.42; let q = [0, 0, -L / 2];
    for (let i = 1; i <= n; i++) { const r = i < n ? (k > 2 ? 0.5 : 1.1) : 0, p = [Math.sin(i * 7.3 + k * 5) * r, Math.cos(i * 4.7 + k * 9) * r, (i / n - 0.5) * L], d = new THREE.Vector3(...p).sub(new THREE.Vector3(...q)), g = this.boxGeo([w, w, d.length() + w * 0.6], 29); G.push(g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().normalize())).translate(...p.map((v, j) => (v + q[j]) / 2))); q = p; }
    return new THREE.Mesh(mergeGeometries(G), this.mat);
  }
  boulder(m, k) {
    const g = new THREE.IcosahedronGeometry(m.r, 2), P = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); v.multiplyScalar(1 + (fbm(v.x * 0.3 + k * 9, v.y * 0.3, v.z * 0.3, 2) - 0.5) * 0.24); P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
    const o = new THREE.Mesh(this.tag(g, m.mat ?? 6), this.mat); if (m.band) for (const a of [0, 1]) { const t = new THREE.TorusGeometry(m.r * 0.93, m.r * 0.16, 4, 14); if (a) t.rotateY(Math.PI / 2); o.add(new THREE.Mesh(this.tag(t, m.band), this.mat)); } return o;
  }
  tag(g, mat, tint = 0) { if (mat > 99) { tint = mat % 100; mat = 24 + (mat / 100 | 0); } const n = g.attributes.position.count, a = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = mat; a[i * 4 + 1] = tint; a[i * 4 + 3] = 255; } g.setAttribute('aMat', new THREE.BufferAttribute(a, 4)); return g; }
  boxGeo(s, mat, tint = 0) { return this.tag(new THREE.BoxGeometry(...s), mat, tint); }
  car(m, front, last) {
    const G = [], add = (s, p, mat, a = 0) => { G.push(this.boxGeo(s, mat).rotateZ(a).translate(...p)); }, L = m.len - 0.7, W = m.w, H = m.h;
    add([W, H * 0.68, L], [0, H * 0.1, 0], front ? 10 : 9); add([W * 0.86, H * 0.12, L - 0.6], [0, H * 0.5 - 0.1, 0], 3); add([W * 0.8, H * 0.2, L - 1.4], [0, -H * 0.38, 0], 3);
    for (const s of [-1, 1]) { add([0.08, H * 0.05, L], [s * (W / 2 + 0.03), -H * 0.05, 0], 6); for (let i = 0; i < 5; i++) add([0.1, H * 0.2, L * 0.12], [s * (W / 2 + 0.03), H * 0.2, (i - 2) * L * 0.18], front ? 3 : 11); }
    if (front) { add([W * 0.8, H * 0.22, 0.12], [0, H * 0.24, L / 2 + 0.05], 3); for (const s of [-1, 1]) add([0.6, 0.6, 0.16], [s * W * 0.32, -H * 0.1, L / 2 + 0.06], 11); }
    if (m.tail) this.tail(m, add, last); else if (last) for (const s of [-1, 1]) add([0.4, 0.4, 0.1], [s * W * 0.32, -H * 0.1, -L / 2 - 0.04], 7);
    return new THREE.Mesh(mergeGeometries(G), this.mat); // one piece per car: a long train is dozens of boxes each
  }
  // rear end of a goods train: frame, door, windows, lamps, buffers. A lit edge along the roof shows the gap above
  tail(m, add, last) {
    const L = m.len - 0.7, W = m.w, H = m.h, z = -L / 2, top = H * 0.44;
    add([W * 0.94, H * 0.24, L - 0.4], [0, -H * 0.36, 0], 3); for (const s of [-1, 1]) add([0.3, 0.35, L], [s * (W / 2 - 0.1), top + 0.1, 0], 11); if (!last) return;
    add([W + 0.3, 2.2, 0.5], [0, top - 0.8, z - 0.1], 3); add([W + 0.3, 0.4, 0.9], [0, top + 0.4, z], 13); // green: over the roof is the way past
    for (const x of [-7.4, -3.7, 0, 3.7, 7.4]) for (const s of [-1, 1]) add([1.7, 0.45, 0.3], [x + s * 0.55, top - 0.8, z - 0.4], 13, -s * 0.8);
    add([W + 0.3, 1.1, 0.5], [0, -H * 0.24, z - 0.1], 7); for (const s of [-1, 1]) add([0.9, H * 0.68, 0.4], [s * (W / 2 - 0.4), H * 0.1, z - 0.08], 6);
    add([4.4, 6.9, 0.3], [0, 0.2, z - 0.1], 6); add([3.5, 6.2, 0.3], [0, 0.1, z - 0.2], 3); add([2.3, 2.1, 0.3], [0, 1.5, z - 0.3], 11); add([0.3, 0.9, 0.4], [1.3, -0.6, z - 0.35], 6);
    for (const s of [-1, 1]) {
      add([4.1, 3.4, 0.3], [s * 5.1, 1.5, z - 0.1], 6); add([3.3, 2.6, 0.3], [s * 5.1, 1.5, z - 0.2], 11); add([0.3, 2.6, 0.3], [s * 5.1, 1.5, z - 0.3], 3);
      add([2.1, 2.1, 0.4], [s * 7, -1.5, z - 0.2], 3); add([1.5, 1.5, 0.4], [s * 7, -1.5, z - 0.35], 14);
      add([1, 1, 1.3], [s * 5.6, -H * 0.34, z - 0.6], 3); add([2.3, 2.3, 0.4], [s * 5.6, -H * 0.34, z - 1.3], 6);
    }
    add([1.2, 1.2, 1.4], [0, -H * 0.34, z - 0.7], 6);
  }
  // one arm of a big clock wheel, an iron grille with glass in it, and its share of the toothed rims that turn with it. Local x runs outwards, z upwards
  clockArm(m) {
    const [L, W, H] = m.size, R = m.r0 + L / 2, G = [], box = (s, p, mat, a = 0, axis = 'z') => { const g = this.boxGeo(s, mat); if (a) g[axis === 'z' ? 'rotateZ' : 'rotateY'](a); G.push(g.translate(...p)); };
    box([L, W + 0.6, 1.8], [0, 0, H / 2 - 0.9], 10); box([L, W + 0.6, 1.8], [0, 0, 0.9 - H / 2], 7); box([1.6, W + 0.4, H - 3.6], [L / 2 - 0.8, 0, 0], 7);
    const X = 4, Z = 5, w = (L - 1.6) / X, h = (H - 3.6) / Z, z0 = 1.8 - H / 2; for (let i = 0; i < X; i++) box([0.7, 1.2, H - 3.6], [i * w - L / 2 + 0.35, 0, 0], 10); for (let j = 1; j < Z; j++) box([L - 1.6, 1, 0.6], [-0.8, 0, z0 + j * h], 10);
    for (let i = 0; i < X; i++) for (let j = 0; j < Z; j++) box([Math.hypot(w, h), 0.5, 0.35], [(i + 0.5) * w - L / 2, 0, z0 + (j + 0.5) * h], 3, (i + j) % 2 ? Math.atan2(h, w) : -Math.atan2(h, w), 'y');
    const rim = (r, wide, z, high, n, teeth, mat) => { const A = Math.PI * 2 / m.arms; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n - 0.5) * A; box([wide, 2 * (r + wide / 2) * Math.tan(A / n / 2) + 0.05, high], [Math.cos(a) * r - R, Math.sin(a) * r, z], mat, a); } for (let i = 0; i < teeth; i++) { const a = ((i + 0.5) / teeth - 0.5) * A, q = r + wide / 2 + 0.6; box([1.4, A * q / teeth * 0.5, high * 0.8], [Math.cos(a) * q - R, Math.sin(a) * q, z], mat, a); } };
    rim(29.5, 2.4, H / 2 + 1.2, 1.8, 8, 12, 10); rim(10.5, 5, H / 2 + 1.2, 2.2, 4, 5, 6); rim(15.5, 1.8, -H / 2 - 0.35, 0.4, 5, 8, 10); rim(23, 1.2, -H / 2 - 0.35, 0.36, 6, 10, 6);
    const o = new THREE.Mesh(mergeGeometries(G), this.mat), p = new THREE.Mesh(this.boxGeo([L - 1.6, 0.3, H - 3.6], 6), this.glass); p.position.x = -0.8; o.add(p); return o;
  }
  updateMovers(t) {
    for (const o of this.movers) {
      if (o.m.type === 'arc') { const s = arcState(o.m, t), n = s > 1 ? (t * 22 | 0) % 3 : s && (t * 14 | 0) % 2 ? 3 : -1; if (!o.set) { o.set = true; const [q] = moverBoxes({ ...o.m, phase: 0 }, 0); o.parts.forEach(p => { p.matrix.makeBasis(X.set(...q.q[0]), Y.set(...q.q[1]), Z.set(...q.q[2])).setPosition(...q.c); p.matrixWorldNeedsUpdate = true; }); } o.parts.forEach((p, i) => { p.visible = i === n; }); continue; }
      const b = moverBoxes(o.m, t), one = o.m.at && o.m.c;
      o.parts.forEach(p => { p.visible = false; });
      b.forEach((q, k) => { // trains skip cars outside the line; the loco is material 10
        let i = q.i ?? k; if (o.m.type === 'train') i = b.length - k > o.parts.length ? k : (b[0].m === 10 ? k : o.parts.length - b.length + k);
        const p = o.parts[i]; if (!p) return; p.visible = true; p.matrix.makeBasis(X.set(...q.q[0]), Y.set(...q.q[1]), Z.set(...q.q[2])).setPosition(...(one || q.c)); p.matrixWorldNeedsUpdate = true;
      });
    }
  }
  makeRing(meta) { // far mountains, never reachable
    const [a, b] = meta.box, cx = (a[0] + b[0]) / 2, cz = (a[2] + b[2]) / 2, rx = (b[0] - a[0]) / 2, rz = (b[2] - a[2]) / 2, pos = [], nor = [], mat = [], idx = [], N = 128, rings = [[-14, -0.25], [40, 0.3], [190, 0.75], [330, 1.15], [430, 0.1]];
    const midY = meta.path.reduce((s, p) => s + p[1], 0) / meta.path.length, low = Math.min(...meta.path.map(p => p[1]));
    for (const [out, hgt] of rings) for (let i = 0; i < N; i++) { const t = i / N * 6.28319, c = Math.cos(t), s = Math.sin(t), q = Math.pow(Math.pow(Math.abs(c), 6) + Math.pow(Math.abs(s), 6), -1 / 6), n = fbm(c * 6 + out * 0.01, 2.2, s * 6 + rz * 0.01, 4), y = hgt <= 0 ? (hgt < 0 ? a[1] : low - 20) : lerpY(low, midY, 0.5) + hgt * (72 + n * 150); pos.push(cx + c * q * (rx + out), y, cz + s * q * (rz + out)); nor.push(0, 0, 0); mat.push(0, 0, 0, 235); }
    for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < N; i++) { const p = r * N + i, q = r * N + (i + 1) % N; idx.push(p, p + N, q, q, p + N, q + N); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('aMat', new THREE.Uint8BufferAttribute(mat, 4));
    const m = new THREE.Mesh(g, this.mat); m.frustumCulled = false; return m;
  }
  // the eight lamps that matter from here. The next in line fades in, so none of them pops
  light() {
    const l = this.lamps || [], u = this.u, at = X.set(0, 0, -24).applyQuaternion(this.cam.quaternion).add(this.cam.position); for (const q of l) q.d = Math.max(0, q.p.distanceTo(at) - q.r * 0.7); if (l.length > 8) l.sort((a, b) => a.d - b.d);
    const n = u.uLn.value = Math.min(8, l.length), far = l[8]?.d ?? 1e9; for (let i = 0; i < n; i++) { const q = l[i]; u.uLp.value[i].set(q.p.x, q.p.y, q.p.z, q.r); u.uLc.value[i].copy(q.c).multiplyScalar(Math.min(1, (far - q.d) / 14)); }
  }
  // light steps leave out what the haze hides anyway. By layers: visible belongs to the looks. Not while the shadows are drawn, they need everything
  reach() {
    const far = this.q.far && !this.r.shadowMap.needsUpdate ? this.q.far * this.u.uFog.value : 0; if (!far && !this.short) return; this.short = far > 0;
    for (const c of this.level?.children || []) { const s = c.geometry.boundingSphere; c.layers.mask = far && s.center.distanceTo(this.cam.position) - s.radius > far ? 2 : 1; }
  }
  render(t) { this.light(); this.reach(); this.u.uTime.value = t; this.hemi.intensity = this.ambP * (1 + this.lift); this.r.render(this.stage || this.scene, this.cam); }
}
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), PCF = /shadow = \([^;]*\) \* 0\.2;/;
let noise; // 256 x 256 chance values, for the light shaders
const noise2 = () => { if (noise) return noise; const n = 256, d = new Uint8Array(n * n * 2); let s = 7; for (let i = 0; i < n * n; i++) { s = s * 16807 % 2147483647; d[i * 2] = s >> 8; } for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[(y * n + x) * 2 + 1] = d[((y + 17) % n * n + (x + 37) % n) * 2]; noise = new THREE.DataTexture(d, n, n, THREE.RGFormat); noise.minFilter = noise.magFilter = THREE.LinearFilter; noise.wrapS = noise.wrapT = THREE.RepeatWrapping; noise.unpackAlignment = 1; noise.needsUpdate = true; return noise; };
const lerpY = (a, b, t) => a + (b - a) * t;
