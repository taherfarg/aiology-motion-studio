// Offline-style renderer on WebGL: every frame averages many instants, each with its own time, lens point and light
// direction. That one loop gives motion blur, depth of field, soft shadows, ambient occlusion and antialiasing.
import * as THREE from 'three';
import { fitK } from '../fit';

export const W = 1080, H = 1920;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const seg = (f: number, a: number, b: number) => cl((f - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const outQ = (t: number, p = 4) => 1 - (1 - cl(t)) ** p;
export const inQ = (t: number, p = 3) => cl(t) ** p;
export const whip = (t: number, p = 2.4) => { const u = cl(t), a = u ** p; return a / (a + (1 - u) ** p); };
export const rnd = (i: number, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + 74.7) * 43758.5453; return s - Math.floor(s); };
export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const lin3 = (hex: string) => { const c = new THREE.Color(hex); return new THREE.Vector3(c.r, c.g, c.b); }; // three converts sRGB hex to linear

// ---------------------------------------------------------------- look: one set of light per world
export type Look = {
  bg0: string; bg1: string; bgAt: [number, number]; bgR: number; // glow colour, far colour, where the glow sits (0..1), its reach
  envLo: string; envHi: string; boxes: { dir: [number, number, number]; size: [number, number]; col: string; k: number }[];
  key: [number, number, number]; keyCol: string; keyK: number; keySoft: number; dome: string; domeK: number;
  fog: number; expo: number; bloom: number; sh: { c: [number, number, number]; r: number };
};
export type Cam = { p: THREE.Vector3; t: THREE.Vector3; fov: number; roll?: number; focus?: number; ap?: number; up?: THREE.Vector3; near?: number; far?: number };

const COMMON = /* glsl */ `
precision highp float; precision highp sampler2D;
uniform vec3 uBg0,uBg1,uEnvLo,uEnvHi,uKey,uKeyCol,uDome,uDomeCol,uEye; uniform vec2 uBgAt,uRes; uniform float uBgR,uFog,uT;
uniform vec3 uBoxD[4],uBoxU[4],uBoxV[4],uBoxC[4]; uniform vec2 uBoxS[4];
uniform sampler2D uShK,uShD; uniform mat4 uMK,uMD; uniform float uShTexel;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 backdrop(vec2 uv){ vec2 d=(uv-uBgAt)*vec2(uRes.x/uRes.y,1.); float r=length(d)/uBgR; return mix(uBg0,uBg1,smoothstep(0.,1.,r)); }
vec3 env(vec3 r,float rough){ vec3 c=mix(uEnvLo,uEnvHi,smoothstep(-.5-rough*.4,.8+rough*.4,r.y)); float w=.02+rough*.9;
  for(int i=0;i<4;i++){ float t=dot(r,uBoxD[i]); if(t<=.02) continue; vec2 p=abs(vec2(dot(r,uBoxU[i]),dot(r,uBoxV[i]))/t)-uBoxS[i]; float e=(1.-smoothstep(-w*.5,w,p.x))*(1.-smoothstep(-w*.5,w,p.y)); c+=uBoxC[i]*e/(1.+rough*3.); } return c; }
float sh1(sampler2D m,mat4 M,vec3 p,float b){ vec4 q=M*vec4(p,1.); vec3 s=q.xyz/q.w*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z>1.) return 1.; vec2 f=fract(s.xy/uShTexel-.5), o=(floor(s.xy/uShTexel-.5)+.5)*uShTexel; float z=s.z-b;
  float a=step(z,texture2D(m,o).r),c=step(z,texture2D(m,o+vec2(uShTexel,0.)).r),d=step(z,texture2D(m,o+vec2(0.,uShTexel)).r),e=step(z,texture2D(m,o+vec2(uShTexel)).r); return mix(mix(a,c,f.x),mix(d,e,f.x),f.y); }
vec3 lit(vec3 P,vec3 N,vec3 V,vec3 base,float rough,float metal,float sheen){
  float nl=max(dot(N,uKey),0.), nd=max(dot(N,uDome),0.); float sk=nl>0.?sh1(uShK,uMK,P+N*.002*length(P-uEye),.0012):0.; float sd=nd>0.?sh1(uShD,uMD,P+N*.002*length(P-uEye),.0016):0.;
  vec3 R=reflect(-V,N); float nv=max(dot(N,V),0.); vec3 f0=mix(vec3(.045),base,metal); vec3 F=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.);
  vec3 dif=base*(1.-metal)*(uKeyCol*nl*sk+uDomeCol*nd*sd*2.); vec3 hv=normalize(uKey+V); float a=max(rough*rough,.012); float nh=max(dot(N,hv),0.); float D=a*a/(3.14159*pow(nh*nh*(a*a-1.)+1.,2.)); vec3 spc=F*D*.25*nl*sk*uKeyCol*min(1.,.4+rough);
  float occ=mix(.45,1.,sd); return dif+min(spc,vec3(6.))+F*env(R,rough)*occ*(1.+sheen); }
vec3 fogged(vec3 c,vec3 P){ float d=length(P-uEye); float k=1.-exp(-pow(d*uFog,1.6)); return mix(c,backdrop(gl_FragCoord.xy/uRes),k); }
`;
const shared: Record<string, THREE.IUniform> = {
  uBg0: { value: v3(0, 0, 0) }, uBg1: { value: v3(0, 0, 0) }, uEnvLo: { value: v3(0, 0, 0) }, uEnvHi: { value: v3(0, 0, 0) }, uKey: { value: v3(0, 1, 0) }, uKeyCol: { value: v3(1, 1, 1) }, uDome: { value: v3(0, 1, 0) }, uDomeCol: { value: v3(1, 1, 1) }, uEye: { value: v3(0, 0, 0) },
  uBgAt: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2(W, H) }, uBgR: { value: 1 }, uFog: { value: 0 }, uT: { value: 0 },
  uBoxD: { value: [0, 1, 2, 3].map(() => v3(0, 1, 0)) }, uBoxU: { value: [0, 1, 2, 3].map(() => v3(1, 0, 0)) }, uBoxV: { value: [0, 1, 2, 3].map(() => v3(0, 0, 1)) }, uBoxC: { value: [0, 1, 2, 3].map(() => v3(0, 0, 0)) }, uBoxS: { value: [0, 1, 2, 3].map(() => new THREE.Vector2(0.1, 0.1)) },
  uShK: { value: null }, uShD: { value: null }, uMK: { value: new THREE.Matrix4() }, uMD: { value: new THREE.Matrix4() }, uShTexel: { value: 1 / 1536 },
};
type Uni = Record<string, THREE.IUniform>;

// ---------------------------------------------------------------- boxes: thousands of blocks with true rounded edges
const boxGeo = (round: boolean) => {
  const corner: number[] = [], dir: number[] = [], idx: number[] = []; const F: [number[], number[], number[]][] = [[[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]];
  const g = round ? [[-1, -1], [-1, 0], [1, 0], [1, 1]] : [[-1, 0], [1, 0]], n = g.length;
  F.forEach(([N, U, V]) => { const s = corner.length / 3; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) corner.push(N[k] + U[k] * g[i][0] + V[k] * g[j][0]); const d = [0, 1, 2].map((k) => N[k] + U[k] * g[i][1] + V[k] * g[j][1]), l = Math.hypot(...d); dir.push(...d.map((q) => q / l)); } for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = s + j * n + i; idx.push(a, a + 1, a + n + 1, a, a + n + 1, a + n); } });
  return { corner: new Float32Array(corner), dir: new Float32Array(dir), idx };
};
const BOX_V = /* glsl */ `
attribute vec3 corner,dir,iPos,iSize,iCol; attribute vec4 iPar; attribute vec4 iRot; attribute float iId; varying vec3 vN,vP,vL,vS,vC; varying vec4 vPar; varying float vId; varying vec3 vNL;
uniform float uT; vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){ vec3 hs=iSize*.5; float r=min(iPar.w,min(hs.x,min(hs.y,hs.z))); vec3 l=corner*(hs-r)+dir*r; vNL=dir; vN=rot(iRot,dir); vP=iPos+rot(iRot,l); vL=l; vS=iSize; vC=iCol; vPar=iPar; vId=iId; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const VARY = `varying vec3 vN,vP,vL,vS,vC; varying vec4 vPar; varying float vId; varying vec3 vNL;`;
export type Block = { p: [number, number, number]; s: [number, number, number]; c: THREE.Vector3; rough?: number; metal?: number; glow?: number; r?: number; q?: THREE.Quaternion };
/** `skin` is GLSL that may change: base, rough, metal, emit (all in scope), using vL (local), vS (size), vNL (local normal), vId. */
export class Boxes {
  mesh: THREE.Mesh; geo: THREE.InstancedBufferGeometry; n: number; pos: Float32Array; size: Float32Array; col: Float32Array; par: Float32Array; rot: Float32Array;
  constructor(list: Block[], o: { round?: boolean; skin?: string; uni?: Uni; defs?: string } = {}) {
    const b = boxGeo(o.round ?? true), n = (this.n = list.length); this.geo = new THREE.InstancedBufferGeometry(); this.geo.instanceCount = n; this.geo.setAttribute('position', new THREE.BufferAttribute(b.corner, 3)); this.geo.setAttribute('corner', new THREE.BufferAttribute(b.corner, 3)); this.geo.setAttribute('dir', new THREE.BufferAttribute(b.dir, 3)); this.geo.setIndex(b.idx);
    this.pos = new Float32Array(n * 3); this.size = new Float32Array(n * 3); this.col = new Float32Array(n * 3); this.par = new Float32Array(n * 4); this.rot = new Float32Array(n * 4); const id = new Float32Array(n);
    list.forEach((k, i) => { this.pos.set(k.p, i * 3); this.size.set(k.s, i * 3); this.col.set(k.c.toArray(), i * 3); this.par.set([k.rough ?? 0.5, k.metal ?? 0, k.glow ?? 0, k.r ?? 0.05], i * 4); this.rot.set(k.q ? k.q.toArray() : [0, 0, 0, 1], i * 4); id[i] = i; });
    ([['iPos', this.pos, 3], ['iSize', this.size, 3], ['iCol', this.col, 3], ['iPar', this.par, 4], ['iRot', this.rot, 4], ['iId', id, 1]] as const).forEach(([k, a, s]) => this.geo.setAttribute(k, new THREE.InstancedBufferAttribute(a, s)));
    const uni = { ...shared, ...(o.uni ?? {}) };
    const main = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: BOX_V, fragmentShader: `${COMMON}${VARY}${o.defs ?? ''} void main(){ vec3 N=normalize(vN),V=normalize(uEye-vP),base=vC,emit=vC*vPar.z; float rough=vPar.x,metal=vPar.y; ${o.skin ?? ''} gl_FragColor=vec4(fogged(lit(vP,N,V,base,rough,metal,0.)+emit,vP),1.); }` });
    const depth = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: BOX_V, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(this.geo, main); this.mesh.frustumCulled = false; this.mesh.userData = { main, depth };
  }
  touch(...k: string[]) { (k.length ? k : ['iPos', 'iSize', 'iCol', 'iPar', 'iRot']).forEach((a) => { (this.geo.getAttribute(a) as THREE.BufferAttribute).needsUpdate = true; }); }
}

// ---------------------------------------------------------------- any other mesh, with the same light
const SOLID_V = /* glsl */ `varying vec3 vN,vP,vL,vNL; varying vec2 vUv; void main(){ vUv=uv; vL=position; vNL=normal; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
export const solid = (geo: THREE.BufferGeometry, o: { col: string | THREE.Vector3; rough?: number; metal?: number; skin?: string; defs?: string; uni?: Uni; shadow?: boolean; blend?: boolean; double?: boolean; add?: boolean; raw?: boolean }) => {
  const c = typeof o.col === 'string' ? lin3(o.col) : o.col, uni = { ...shared, uCol: { value: c }, ...(o.uni ?? {}) };
  const main = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: SOLID_V, transparent: !!(o.blend || o.add), blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !(o.blend || o.add), side: o.double ? THREE.DoubleSide : THREE.FrontSide,
    fragmentShader: `${COMMON} varying vec3 vN,vP,vL,vNL; varying vec2 vUv; uniform vec3 uCol; ${o.defs ?? ''} void main(){ vec3 N=normalize(vN),V=normalize(uEye-vP),base=uCol,emit=vec3(0.); float rough=${(o.rough ?? 0.5).toFixed(3)},metal=${(o.metal ?? 0).toFixed(3)},alpha=1.; if(!gl_FrontFacing) N=-N; ${o.skin ?? ''} ${o.raw ? 'gl_FragColor=vec4(emit,alpha);' : 'gl_FragColor=vec4(fogged(lit(vP,N,V,base,rough,metal,0.)+emit,vP),alpha);'} }` });
  const depth = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: SOLID_V, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, main); m.frustumCulled = false; m.userData = { main, depth: o.shadow === false || o.blend || o.add ? null : depth }; return m;
};

// ---------------------------------------------------------------- the renderer
const FS_V = `varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const fsq = (frag: string, uniforms: Uni, blending: THREE.Blending = THREE.NoBlending) => { const m = new THREE.ShaderMaterial({ vertexShader: FS_V, fragmentShader: 'precision highp float; varying vec2 vUv;' + frag, uniforms, depthTest: false, depthWrite: false, blending, transparent: blending !== THREE.NoBlending }); const s = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return { s, m }; };
const halton = (i: number, b: number) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };

export type Shot = { scene: THREE.Scene; cam: Cam; look: Look };
export type Grade = { expo?: number; bloom?: number; flash?: number; sat?: number };
export class Offline {
  r: THREE.WebGLRenderer; a: THREE.WebGLRenderTarget; acc: THREE.WebGLRenderTarget; shK: THREE.WebGLRenderTarget; shD: THREE.WebGLRenderTarget; blooms: THREE.WebGLRenderTarget[] = [];
  add; down; up; fin; bgq; cam = new THREE.PerspectiveCamera(); sc = new THREE.OrthographicCamera(); w: number; h: number;
  constructor(canvas: HTMLCanvasElement, scale = 1, S = 1536) {
    shared.uShTexel.value = 1 / S;
    this.w = Math.round(W * scale); this.h = Math.round(H * scale); this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); this.r.setPixelRatio(1); this.r.setSize(this.w, this.h, false); this.r.autoClear = false; this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.toneMapping = THREE.NoToneMapping;
    const rt = (w: number, h: number, depth: boolean) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: depth, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.a = rt(this.w, this.h, true); this.acc = rt(this.w, this.h, false); const sm = () => { const t = new THREE.WebGLRenderTarget(S, S, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); t.depthTexture = new THREE.DepthTexture(S, S, THREE.UnsignedIntType); return t; }; this.shK = sm(); this.shD = sm();
    for (let i = 1; i <= 6; i++) this.blooms.push(rt(Math.max(2, this.w >> i), Math.max(2, this.h >> i), false));
    this.add = fsq('uniform sampler2D t; uniform float k; void main(){ vec3 c=min(texture2D(t,vUv).rgb,vec3(24.)); gl_FragColor=vec4(c*k,1.);}', { t: { value: null }, k: { value: 1 } }, THREE.CustomBlending); Object.assign(this.add.m, { blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation });
    this.down = fsq('uniform sampler2D t; uniform vec2 px; uniform float th; void main(){ vec3 c=vec3(0.); c+=texture2D(t,vUv+px*vec2(-1.,-1.)).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb+texture2D(t,vUv+px).rgb; c=c*.18+texture2D(t,vUv).rgb*.28; float l=max(c.r,max(c.g,c.b)); c*=mix(1.,smoothstep(th*.6,th*1.8,l),step(.001,th)); gl_FragColor=vec4(c,1.);}', { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.up = fsq('uniform sampler2D t; uniform vec2 px; uniform float k; void main(){ vec3 c=texture2D(t,vUv).rgb*.25; for(int i=0;i<4;i++){ float a=float(i)*1.5708; vec2 d=vec2(cos(a),sin(a))*px; c+=texture2D(t,vUv+d).rgb*.125+texture2D(t,vUv+vec2(d.x-d.y,d.x+d.y)*.75).rgb*.0625;} gl_FragColor=vec4(c*k,1.);}', { t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } }, THREE.CustomBlending); Object.assign(this.up.m, { blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation });
    this.fin = fsq(`uniform sampler2D t,b; uniform float expo,bl,seed,flash,sat; uniform vec2 res; float h(vec2 p){p=fract(p*vec2(123.34,456.21)+seed);p+=dot(p,p+45.32);return fract(p.x*p.y);} vec3 tone(vec3 x){ x=max(x,vec3(0.)); float l=dot(x,vec3(.2126,.7152,.0722)); vec3 c=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14); float ll=l*(2.51*l+.03)/(l*(2.43*l+.59)+.14); vec3 hue=x*(ll/max(l,1e-4)); return clamp(mix(c,hue,.25),0.,1.);} void main(){ vec2 q=vUv-.5; float ca=dot(q,q)*.0035; vec3 c=vec3(texture2D(t,vUv+q*ca).r,texture2D(t,vUv).g,texture2D(t,vUv-q*ca).b); c+=texture2D(b,vUv).rgb*bl; c*=expo*(1.-dot(q,q)*.42); c=tone(c); c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,sat); c=mix(c,vec3(1.),flash); c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c)); c+=(h(gl_FragCoord.xy)-.5)*.022*(1.-flash); gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b: { value: null }, expo: { value: 1 }, bl: { value: 0.1 }, seed: { value: 0 }, flash: { value: 0 }, sat: { value: 1.08 }, res: { value: new THREE.Vector2(this.w, this.h) } });
    this.bgq = fsq(COMMON.replace('precision highp float; precision highp sampler2D;', '') + 'void main(){ gl_FragColor=vec4(backdrop(gl_FragCoord.xy/uRes),1.);}', shared); (shared.uRes.value as THREE.Vector2).set(this.w, this.h);
  }
  private swap(s: THREE.Scene, k: 'main' | 'depth') { s.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; if (m.userData[k]) { m.material = m.userData[k]; m.layers.enable(0); m.userData.hid && (m.visible = true); m.userData.hid = false; } else if (k === 'depth' && m.visible) { m.visible = false; m.userData.hid = true; } }); if (k === 'main') s.traverse((o) => { if (o.userData.hid) { o.visible = true; o.userData.hid = false; } }); }
  private light(d: THREE.Vector3, L: Look, rt: THREE.WebGLRenderTarget, M: THREE.Matrix4, s: THREE.Scene) { const c = v3(...L.sh.c), R = L.sh.r, o = this.sc; o.left = o.bottom = -R; o.right = o.top = R; o.near = 0.01; o.far = R * 6; o.position.copy(c).addScaledVector(d, R * 3); o.up.set(0, 0, -1); if (Math.abs(d.z) > 0.95) o.up.set(1, 0, 0); o.lookAt(c); o.updateMatrixWorld(true); o.updateProjectionMatrix(); this.r.setRenderTarget(rt); this.r.clear(true, true, true); this.r.render(s, o); M.multiplyMatrices(o.projectionMatrix, o.matrixWorldInverse); }
  begin() { this.r.setRenderTarget(this.acc); this.r.setClearColor(0, 1); this.r.clear(); }
  /** One instant, weighted. i,n choose this instant's lens point and light directions. */
  sample(shot: Shot, i: number, n: number, weight: number, salt = 0) {
    const L = shot.look, S = shared, set = (k: string, h: string, m = 1) => (S[k].value as THREE.Vector3).copy(lin3(h)).multiplyScalar(m); set('uBg0', L.bg0); set('uBg1', L.bg1); set('uEnvLo', L.envLo); set('uEnvHi', L.envHi); set('uKeyCol', L.keyCol, L.keyK); set('uDomeCol', L.dome, L.domeK); (S.uBgAt.value as THREE.Vector2).set(...L.bgAt); S.uBgR.value = L.bgR; S.uFog.value = L.fog;
    for (let b = 0; b < 4; b++) { const x = L.boxes[b], D = S.uBoxD.value[b] as THREE.Vector3, U = S.uBoxU.value[b] as THREE.Vector3, V = S.uBoxV.value[b] as THREE.Vector3; if (!x) { (S.uBoxC.value[b] as THREE.Vector3).set(0, 0, 0); continue; } D.set(...x.dir).normalize(); U.set(0, 1, 0).cross(D); if (U.lengthSq() < 0.01) U.set(1, 0, 0); U.normalize(); V.copy(D).cross(U); (S.uBoxC.value[b] as THREE.Vector3).copy(lin3(x.col)).multiplyScalar(x.k); (S.uBoxS.value[b] as THREE.Vector2).set(...x.size); }
    const j = i + 1 + salt, u1 = halton(j, 2), u2 = halton(j, 3), u3 = halton(j, 5), u4 = halton(j, 7), K0 = v3(...L.key).normalize(), t1 = v3(0.3, 0.1, 1).cross(K0).normalize(), t2 = K0.clone().cross(t1), a = u1 * Math.PI * 2, rr = Math.sqrt(u2) * L.keySoft, key = K0.clone().addScaledVector(t1, Math.cos(a) * rr).addScaledVector(t2, Math.sin(a) * rr).normalize();
    const da = ((i + 0.5) * 2.399963 + salt) % (Math.PI * 2), dy = 0.22 + 0.78 * Math.sqrt((i + 0.5) / n), dr = Math.sqrt(Math.max(0, 1 - dy * dy)), dome = v3(Math.cos(da) * dr, dy, Math.sin(da) * dr);
    (S.uKey.value as THREE.Vector3).copy(key); (S.uDome.value as THREE.Vector3).copy(dome); this.swap(shot.scene, 'depth'); S.uShK.value = null; S.uShD.value = null; this.light(key, L, this.shK, S.uMK.value as THREE.Matrix4, shot.scene); this.light(dome, L, this.shD, S.uMD.value as THREE.Matrix4, shot.scene); this.swap(shot.scene, 'main'); S.uShK.value = this.shK.depthTexture; S.uShD.value = this.shD.depthTexture;
    const c = shot.cam, k = this.cam, f = v3(0, 0, 0).copy(c.t).sub(c.p), dist = f.length(); f.normalize(); const right = f.clone().cross(c.up ?? v3(0, 1, 0)).normalize(), upv = right.clone().cross(f); if (c.roll) { const q = new THREE.Quaternion().setFromAxisAngle(f, c.roll); right.applyQuaternion(q); upv.applyQuaternion(q); }
    const la = u3 * Math.PI * 2, lr = Math.sqrt(u4) * (c.ap ?? 0), foc = c.focus ?? dist, lens = right.clone().multiplyScalar(Math.cos(la) * lr).addScaledVector(upv, Math.sin(la) * lr); k.fov = c.fov; k.aspect = this.w / this.h; k.near = c.near ?? 0.05; k.far = c.far ?? 4000; k.position.copy(c.p).add(lens); k.up.copy(upv); k.lookAt(c.p.clone().addScaledVector(f, foc)); k.setViewOffset(this.w, this.h, halton(j, 11) - 0.5, halton(j, 13) - 0.5, this.w, this.h); k.updateProjectionMatrix(); k.updateMatrixWorld(true); (S.uEye.value as THREE.Vector3).copy(k.position);
    this.r.setRenderTarget(this.a); this.r.clear(true, true, true); this.r.render(this.bgq.s, quadCam); this.r.clearDepth(); this.r.render(shot.scene, k);
    this.add.m.uniforms.t.value = this.a.texture; this.add.m.uniforms.k.value = weight * L.expo; this.r.setRenderTarget(this.acc); this.r.render(this.add.s, quadCam);
  }
  end(g: Grade, seed: number) {
    let src = this.acc; this.blooms.forEach((b, i) => { this.down.m.uniforms.t.value = src.texture; (this.down.m.uniforms.px.value as THREE.Vector2).set(1 / src.width, 1 / src.height); this.down.m.uniforms.th.value = i ? 0 : 1.5; this.r.setRenderTarget(b); this.r.clear(); this.r.render(this.down.s, quadCam); src = b; });
    for (let i = this.blooms.length - 1; i > 0; i--) { this.up.m.uniforms.t.value = this.blooms[i].texture; (this.up.m.uniforms.px.value as THREE.Vector2).set(1.6 / this.blooms[i].width, 1.6 / this.blooms[i].height); this.up.m.uniforms.k.value = 0.9; this.r.setRenderTarget(this.blooms[i - 1]); this.r.render(this.up.s, quadCam); }
    const u = this.fin.m.uniforms; u.t.value = this.acc.texture; u.b.value = this.blooms[0].texture; u.expo.value = g.expo ?? 1; u.bl.value = g.bloom ?? 0.16; u.seed.value = (seed * 0.6180339) % 1; u.flash.value = g.flash ?? 0; u.sat.value = g.sat ?? 1.08; this.r.setRenderTarget(null); this.r.render(this.fin.s, quadCam);
  }
}

// ---------------------------------------------------------------- textures and Arabic
export const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const c = k.getContext('2d')!; draw(c); const t = new THREE.CanvasTexture(k); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
export const write = (c: CanvasRenderingContext2D, t: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'center', weight = 700) => { c.font = `${weight} ${size}px Cairo`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.direction = /[\u0600-\u06ff]/.test(t) ? 'rtl' : 'ltr'; c.fillStyle = color; const k = fitK(t, (q) => c.measureText(q).width); if (k < 1) c.font = `${weight} ${size * k}px Cairo`; c.fillText(t, x, y); };
