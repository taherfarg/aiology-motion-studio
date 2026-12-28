// An X-ray machine. Every mesh is closed, so along any ray (distance to the back faces) - (distance to the front faces)
// is exactly how much material the ray crossed. Four kinds of material add up in one float picture, order never matters,
// and Beer's law turns the sum into the colours of an airport scanner.
import * as THREE from 'three';
import { G } from '../lie/engine';
import { DEN } from './stuff';

export type V = THREE.Vector3; export type M4 = THREE.Matrix4;
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** move, turn (degrees, x then y then z), scale */
export const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((rx * Math.PI) / 180, (ry * Math.PI) / 180, (rz * Math.PI) / 180, 'ZYX')), v3(s, s, s));

/** Geometry gathered into one mesh. Each vertex knows its material and the one or two joints that carry it. */
export class Kit {
  p: number[] = []; a: number[] = []; i: number[] = []; box = new THREE.Box3();
  add(g: THREE.BufferGeometry, mat: number, m?: M4 | null, o: { j?: number; neg?: boolean; skin?: (v: V) => [number, number, number] } = {}) {
    const P = g.getAttribute('position'), n0 = this.p.length / 3, v = v3(), flip = (m ? m.determinant() < 0 : false) !== !!o.neg;
    for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k); if (m) v.applyMatrix4(m); this.p.push(v.x, v.y, v.z); this.box.expandByPoint(v); const s = o.skin ? o.skin(v) : [o.j ?? 0, o.j ?? 0, 0]; this.a.push(mat, s[0], s[1], s[2]); }
    const I = g.index, c = I ? I.count : P.count; for (let k = 0; k < c; k += 3) { const q = [0, 1, 2].map((e) => (I ? I.getX(k + e) : k + e) + n0); if (flip) this.i.push(q[0], q[2], q[1]); else this.i.push(q[0], q[1], q[2]); }
    g.dispose(); return this;
  }
  /** everything another kit holds, placed by m */
  put(k: Kit, m: M4, j?: number) { const n0 = this.p.length / 3, v = v3(), flip = m.determinant() < 0; for (let q = 0; q < k.p.length; q += 3) { v.set(k.p[q], k.p[q + 1], k.p[q + 2]).applyMatrix4(m); this.p.push(v.x, v.y, v.z); this.box.expandByPoint(v); } for (let q = 0; q < k.a.length; q += 4) this.a.push(k.a[q], j ?? k.a[q + 1], j ?? k.a[q + 2], k.a[q + 3]); for (let q = 0; q < k.i.length; q += 3) this.i.push(k.i[q] + n0, k.i[q + (flip ? 2 : 1)] + n0, k.i[q + (flip ? 1 : 2)] + n0); return this; }
}
export type Mesh = { vao: WebGLVertexArrayObject; n: number; tris: number; c: V; r: number };
export type Print = { t: WebGLTexture };
export type Look = { gain?: number; alert?: number; joints?: M4[] };
export type Cam = { p: V; t: V; fov: number; up?: V; roll?: number; /** the slab of the world that is dense: fades in over n0..n1, out over f0..f1 */ win?: [number, number, number, number] };

const WIN = `uniform vec4 uW; float I(float a,float b,float d){ float t=clamp((d-a)/(b-a),0.,1.); return (b-a)*(t*t*t-.5*t*t*t*t)+max(d-b,0.); } float D(float d){ return I(uW.x,uW.y,d)-I(uW.z,uW.w,d); }`;
const VS = `#version 300 es
in vec3 p; in vec4 a; uniform mat4 uV,uP,uM,uJ[24]; uniform vec4 uD[${DEN.length}]; uniform vec2 uL; out vec3 q; flat out vec4 den;
void main(){ vec4 s=vec4(p,1.); vec4 w=uJ[int(a.y)]*s; if(a.w>0.) w=mix(w,uJ[int(a.z)]*s,a.w); vec4 e=uV*(uM*w); q=e.xyz; den=uD[int(a.x)]; gl_Position=uP*e; }`;
const FS = `#version 300 es
precision highp float; in vec3 q; flat in vec4 den; out vec4 o; uniform vec2 uL; uniform float u0; ${WIN}
void main(){ float L=length(q); if(!(L>0.&&L<1e4)){ o=vec4(0.); return; } /* a sliver seen edge-on can come out as not-a-number, and one of those blackens its pixel for good */ float d=D(L)-u0; vec4 k=mix(den,vec4(0.,0.,0.,min((abs(den.x)+abs(den.y)+abs(den.z))*1.7,2.4)*sign(den.x+den.y+den.z)),uL.y)*uL.x; o=k*(gl_FrontFacing?-d:d); }`;
const PV = `#version 300 es
in vec2 p; uniform mat4 uV,uP,uM; uniform vec2 uS; out vec3 q; out vec2 uv; flat out vec3 n; void main(){ uv=vec2(p.x,1.-p.y); vec4 e=uV*(uM*vec4((p-.5)*uS,0.,1.)); q=e.xyz; n=normalize((uV*(uM*vec4(0.,0.,1.,0.))).xyz); gl_Position=uP*e; }`;
const PF = `#version 300 es
precision highp float; in vec3 q; in vec2 uv; flat in vec3 n; out vec4 o; uniform sampler2D uT; uniform vec4 uK; uniform vec2 uL; ${WIN}
void main(){ float d=length(q); float w=(D(d+.05)-D(d-.05))/.1; vec4 k=mix(uK,vec4(0.,0.,0.,(abs(uK.x)+abs(uK.y)+abs(uK.z))*1.15),uL.y)*uL.x; o=k*texture(uT,uv).r*w/max(abs(dot(n,normalize(q))),.3); }`;
const SF = `#version 300 es
precision highp float; in vec3 q; in vec2 uv; flat in vec3 n; out vec4 o; uniform sampler2D uT; uniform vec2 uL; uniform float red; ${WIN}
void main(){ float d=length(q); float w=(D(d+.05)-D(d-.05))/.1; o=texture(uT,vec2(uv.x,1.-uv.y))*vec4(1.,1.,1.,red)*uL.x*w; }`;
const QV = `#version 300 es
in vec2 p; out vec2 v; void main(){ v=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
// the picture: positive multiplies whatever lies under it, negative glows over it; left of the beam things are still just things
const QF = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform vec4 uB; uniform float neg,edge,seed,all,side,dim;
float h(vec2 p){p=fract(p*vec2(123.34,456.21)+seed);p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){ vec4 c=texture(t,v),n1=texture(t,v+vec2(px.x,0.)),n2=texture(t,v-vec2(px.x,0.)),n3=texture(t,v+vec2(0.,px.y)),n4=texture(t,v-vec2(0.,px.y)); vec4 hi=max(max(n1,n2),max(n3,n4)),lo=min(min(n1,n2),min(n3,n4)); c=clamp(c,lo-.12,hi+.12); vec4 ha=max(n1,n2)+1.5,la=min(n1,n2)-1.5,hb=max(n3,n4)+1.5,lb=min(n3,n4)-1.5; if(any(greaterThan(c,ha))||any(lessThan(c,la))) c=clamp(c,la+1.5,ha-1.5); else if(any(greaterThan(c,hb))||any(lessThan(c,lb))) c=clamp(c,lb+1.5,hb-1.5); vec4 b=clamp((n1+n2+n3+n4)*.25,c-1.5,c+1.5); vec4 s=max(c+clamp((c-b)*edge,-.35,.35),0.);
 float y=(v.x-.5)*uB.x+(.5-v.y)*uB.y-uB.z; if(side*y<0.) discard; float solid=all>.5?1.:smoothstep(.5,-.5,y*uB.w)*step(.0001,abs(uB.w))*step(abs(side),.5);
 s*=1.+(h(floor(v/px*.5))-.5)*.10;
 vec3 m=s.x*vec3(.07,.46,1.30)+s.y*vec3(1.05,.20,.62)+s.z*vec3(1.55,.78,.24)+s.w*vec3(.02,1.45,1.30);
 if(neg>.5){ vec3 e=s.x*vec3(1.15,.42,.08)+s.y*vec3(.10,.95,.62)+s.z*vec3(.10,.42,1.35)+s.w*vec3(1.5,.10,.12); e=1.-exp(-e*.62); e+=vec3(.75)*(1.-exp(-max(s.x+s.y+s.z-3.,0.)*.12)); e=mix(e,vec3(1.,.09,.05),smoothstep(2.6,6.5,s.w)); e=mix(e,vec3(.02)*step(.004,c.x+c.y+c.z+c.w),solid); o=vec4(min(e*dim,1.),1.); }
 else { const float S=3.4; m=S*(1.-exp(-m/S)); vec3 T=exp(-m); float k=1.-exp(-(c.x+c.y+c.z+c.w)*60.); T=mix(T,vec3(1.-k*.985),solid); o=vec4(mix(vec3(1.),T,dim),1.); } }`;

export class Ray {
  private g: WebGL2RenderingContext; private P: Record<string, { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null }> = {}; private T: WebGLTexture; private F: WebGLFramebuffer; private quad: WebGLVertexArrayObject;
  private pv = new THREE.Matrix4(); private c = new THREE.PerspectiveCamera(); private win = [0, 0.01, 9000, 9001]; private J = new Float32Array(24 * 16);
  constructor(private G: G) {
    const g = (this.g = G.gl); g.getExtension('EXT_color_buffer_float'); const fb = g.getExtension('EXT_float_blend'); g.getExtension('OES_texture_float_linear'); if (!fb) console.log('warn: no float blending, using half floats');
    const mk = (n: string, vs: string, fs: string, names: string[]) => { const p = g.createProgram()!; ([[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]] as [number, string][]).forEach(([t, s]) => { const h = g.createShader(t)!; g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.log('error shader ' + n + ' ' + g.getShaderInfoLog(h)); g.attachShader(p, h); }); names.forEach((q, i) => g.bindAttribLocation(p, i, q)); g.linkProgram(p); const m = new Map<string, WebGLUniformLocation | null>(); this.P[n] = { p, u: (q) => { if (!m.has(q)) m.set(q, g.getUniformLocation(p, q)); return m.get(q)!; } }; };
    mk('mesh', VS, FS, ['p', 'a']); mk('print', PV, PF, ['p']); mk('film', QV, QF, ['p']); mk('scan', PV, SF, ['p']);
    this.quad = g.createVertexArray()!; g.bindVertexArray(this.quad); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.bindVertexArray(null);
    this.T = g.createTexture()!; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.T); g.texStorage2D(g.TEXTURE_2D, 1, fb ? g.RGBA32F : g.RGBA16F, G.w, G.h); [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER].forEach((q) => g.texParameteri(g.TEXTURE_2D, q, g.NEAREST)); [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T].forEach((q) => g.texParameteri(g.TEXTURE_2D, q, g.CLAMP_TO_EDGE)); this.F = g.createFramebuffer()!; g.bindFramebuffer(g.FRAMEBUFFER, this.F); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.T, 0); if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) console.log('error: float target');
  }
  mesh(k: Kit): Mesh { const g = this.g, vao = g.createVertexArray()!; g.bindVertexArray(vao); const put = (i: number, n: number, d: number[]) => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), g.STATIC_DRAW); g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, g.FLOAT, false, 0, 0); }; put(0, 3, k.p); put(1, 4, k.a); const e = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, e); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint32Array(k.i), g.STATIC_DRAW); g.bindVertexArray(null); const c = k.box.getCenter(v3()); return { vao, n: k.i.length, tris: k.i.length / 3, c, r: k.box.max.distanceTo(k.box.min) / 2 }; }
  /** something printed in dense ink: white on black in the canvas */
  print(c: HTMLCanvasElement): Print { const g = this.g, t = g.createTexture()!; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); const x = g.getExtension('EXT_texture_filter_anisotropic'); if (x) g.texParameterf(g.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); return { t }; }
  /** Start one instant of the scan. Uses the engine's own jitter, so edges come out clean. */
  begin(o: Cam) { const g = this.g, c = this.c; c.fov = o.fov; c.aspect = this.G.w / this.G.h; c.near = 0.05; c.far = 9000; c.position.copy(o.p); c.up.copy(o.up ?? v3(0, 1, 0)); c.lookAt(o.t); if (o.roll) c.rotateZ((o.roll * Math.PI) / 180); c.updateMatrixWorld(); c.updateProjectionMatrix(); const e = c.projectionMatrix.elements; e[8] -= this.G.jit[0] / 540; e[9] += this.G.jit[1] / 960; this.pv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.win = o.win ?? [0, 0.01, 9000, 9001];
    g.bindFramebuffer(g.FRAMEBUFFER, this.F); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.clearColor(0, 0, 0, 1); g.blendFunc(g.ONE, g.ONE); }
  private common(p: { u: (n: string) => WebGLUniformLocation | null }, m: M4, o: Look) { const g = this.g; g.uniformMatrix4fv(p.u('uV'), false, this.c.matrixWorldInverse.elements); g.uniformMatrix4fv(p.u('uP'), false, this.c.projectionMatrix.elements); g.uniformMatrix4fv(p.u('uM'), false, m.elements); g.uniform4fv(p.u('uW'), this.win); g.uniform2f(p.u('uL'), o.gain ?? 1, o.alert ?? 0); }
  private slab(d: number) { const I = (a: number, b: number) => { const t = Math.min(1, Math.max(0, (d - a) / (b - a))); return (b - a) * (t ** 3 - 0.5 * t ** 4) + Math.max(d - b, 0); }, w = this.win; return I(w[0], w[1]) - I(w[2], w[3]); }
  draw(k: Mesh, m: M4, o: Look = {}) { if ((o.gain ?? 1) <= 0.002) return; const s = m.getMaxScaleOnAxis(), c = k.c.clone().applyMatrix4(m), d0 = c.distanceTo(this.c.position), R = k.r * s * 1.6; if (d0 - R > this.win[3] || d0 + R < this.win[0]) return; { const e = c.clone().applyMatrix4(this.c.matrixWorldInverse); if (e.z > R) return; const h = Math.tan((this.c.fov * Math.PI) / 360) * Math.max(0.1, -e.z), hw = h * this.c.aspect; if (Math.abs(e.x) - R * 1.3 > hw || Math.abs(e.y) - R * 1.3 > h) return; }
    const g = this.g, p = this.P.mesh; g.useProgram(p.p); this.common(p, m, o); /* a mirrored thing is inside out */ if (m.determinant() < 0) g.uniform2f(p.u('uL'), -(o.gain ?? 1), o.alert ?? 0); g.uniform1f(p.u('u0'), d0 > R + 0.1 ? this.slab(d0) : 0); for (let j = 0; j < 24; j++) { const q = o.joints?.[j]; if (q) this.J.set(q.elements, j * 16); else { this.J.fill(0, j * 16, j * 16 + 16); this.J[j * 16] = this.J[j * 16 + 5] = this.J[j * 16 + 10] = this.J[j * 16 + 15] = 1; } } g.uniformMatrix4fv(p.u('uJ[0]'), false, this.J); g.uniform4fv(p.u('uD[0]'), DEN.flat()); g.bindVertexArray(k.vao); g.drawElements(g.TRIANGLES, k.n, g.UNSIGNED_INT, 0); g.bindVertexArray(null); }
  stamp(t: Print, w: number, h: number, m: M4, den: number[], o: Look = {}) { if ((o.gain ?? 1) <= 0.002) return; const g = this.g, p = this.P.print; g.useProgram(p.p); this.common(p, m, o); g.uniform2f(p.u('uS'), w, h); g.uniform4fv(p.u('uK'), den); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t.t); g.uniform1i(p.u('uT'), 0); g.bindVertexArray(this.quad); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.bindVertexArray(null); }
  /** Lay the scan over what the engine has drawn so far. `beam`: things on one side of the line x*cos+y*sin=at are still opaque. */
  end(o: { neg?: boolean; edge?: number; seed?: number; solid?: boolean; dim?: number; side?: number; beam?: { a: number; at: number; soft?: number } } = {}) { const g = this.g, p = this.P.film; g.bindFramebuffer(g.FRAMEBUFFER, (this.G.A as { f: WebGLFramebuffer }).f); g.useProgram(p.p); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.T); g.uniform1i(p.u('t'), 0); g.uniform2f(p.u('px'), 1 / this.G.w, 1 / this.G.h); g.uniform1f(p.u('neg'), o.neg ? 1 : 0); g.uniform1f(p.u('edge'), o.edge ?? 1.1); g.uniform1f(p.u('seed'), o.seed ?? 0); g.uniform1f(p.u('all'), o.solid ? 1 : 0); g.uniform1f(p.u('side'), o.side ?? 0); g.uniform1f(p.u('dim'), o.dim ?? 1); const b = o.beam; if (b) g.uniform4f(p.u('uB'), 1080 * Math.cos(b.a), 1920 * Math.sin(b.a), b.at, 1 / (b.soft ?? 1)); else g.uniform4f(p.u('uB'), 0, 0, 0, 0); if (o.neg) g.blendFunc(g.ONE, g.ONE_MINUS_SRC_COLOR); else g.blendFunc(g.DST_COLOR, g.ZERO); g.bindVertexArray(this.quad); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.bindVertexArray(null); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); }
  /** a finished scan kept as a picture of thickness, w x h centimetres seen from far away; scans of it add up just like the thing itself */
  keep(w: number, h: number, px: number, dist: number, draw: () => void): WebGLTexture { const g = this.g, tw = Math.round(w * px), th = Math.round(h * px), t = g.createTexture()!, f = g.createFramebuffer()!, F = this.F; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, Math.floor(Math.log2(Math.max(tw, th))) + 1, g.RGBA16F, tw, th); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.viewport(0, 0, tw, th); this.F = f; const jit = this.G.jit; this.G.jit = [0, 0]; const fov = (Math.atan(h / 2 / dist) * 360) / Math.PI; const a = this.c; this.begin({ p: v3(0, 0, dist), t: v3(), fov }); a.aspect = w / h; a.updateProjectionMatrix(); draw(); this.F = F; this.G.jit = jit; g.deleteFramebuffer(f); g.viewport(0, 0, this.G.w, this.G.h); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.generateMipmap(g.TEXTURE_2D); return t; }
  scan(t: WebGLTexture, w: number, h: number, m: M4, o: Look & { red?: number } = {}) { if ((o.gain ?? 1) <= 0.002) return; const g = this.g, p = this.P.scan; g.useProgram(p.p); this.common(p, m, o); g.uniform2f(p.u('uS'), w, h); g.uniform1f(p.u('red'), o.red ?? 1); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(p.u('uT'), 0); g.bindVertexArray(this.quad); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.bindVertexArray(null); }
  /** where a point of the world falls in the picture, in the engine's coordinates */
  px(v: V): [number, number] { const q = v.clone().applyMatrix4(this.c.matrixWorldInverse).applyMatrix4(this.c.projectionMatrix); return [q.x * 540, -q.y * 960]; }
}
