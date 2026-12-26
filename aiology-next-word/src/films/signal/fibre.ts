// Strands of glass with light running in their cores; the lens flies beside one, then goes inside it.
import * as THREE from 'three';
import { cl, Look, mix, rnd, seg, Shot, smooth, solid, v3, whip } from './gl';
import { T } from './time';
const cx = (k: number, z: number) => (k ? Math.cos(k * 2.4) * (3.1 + 1.45 * Math.sqrt(k)) : 0) + 1.5 * Math.sin(z * 0.013 + k * 0.05), cy = (k: number, z: number) => (k ? Math.sin(k * 2.4) * (3.1 + 1.45 * Math.sqrt(k)) : 0) + 1.2 * Math.cos(z * 0.011 + k * 0.04) + (k ? 0.5 * Math.sin(z * 0.02 + k) : 0);
class Strand extends THREE.Curve<THREE.Vector3> { constructor(public k: number) { super(); } getPoint(t: number, o = v3(0, 0, 0)) { const z = -80 + t * 900; return o.set(cx(this.k, z), cy(this.k, z), z); } }
export const buildFibre = () => {
  const s = new THREE.Scene(), zq = { value: 0 }, tm = { value: 0 }, inn = { value: 0 };
  const skin = `vec3 Vp=normalize(vec3(V.xy,0.)); vec3 Np=normalize(vec3(N.xy,0.)); float c=dot(Np,Vp); float core=smoothstep(.86,.985,c); float body=pow(1.-max(c,0.),2.2);
    float s1=fract((vP.z-uTm*9.)*.011+uK*.37); float s2=fract((vP.z-uTm*8.2)*.019+uK*.61); float pl=exp(-(1.-s1)*22.)*1.6+exp(-(1.-s2)*34.);
    base=vec3(.004,.03,.035); rough=.05; vec3 Rf=reflect(-V,N); emit+=env(Rf,.08)*(.10+.5*pow(1.-max(dot(N,V),0.),3.)); emit+=vec3(.05,.55,.55)*body*.35+vec3(.10,.85,.80)*core*(.16+pl*5.); emit+=vec3(.02,.20,.21)*smoothstep(.55,.9,c)*(1.-core)*.7; if(uK<.5){ float d=(uZ-vP.z); float q=d<0.?exp(d*.9):exp(-d*.045); emit+=(vec3(1.,.42,.26)*core*7.+vec3(1.,.30,.18)*smoothstep(.2,.95,c)*.7)*q; }`;
  for (let k = 0; k < 26; k++) s.add(solid(new THREE.TubeGeometry(new Strand(k), 200, k ? 0.62 + rnd(k) * 0.55 : 1.25, 26), { col: '#0A3B40', rough: 0.04, defs: 'uniform float uTm,uZ,uK;', uni: { uTm: tm, uZ: zq, uK: { value: k } }, skin }));
  s.add(solid(new THREE.TubeGeometry(new Strand(0), 200, 1.18, 40), { col: '#fff', raw: true, shadow: false, double: true, defs: 'uniform float uTm,uIn;', uni: { uTm: tm, uIn: inn }, skin: `if(gl_FrontFacing||uIn<.02) discard; float a=vUv.y*64.; float id=floor(a); float n=h21(vec2(id,3.)); float st=smoothstep(.5,.1,abs(fract(a)-.5))*step(.45,n); float r=fract(vP.z*(.012+.02*n)-uTm*(.10+.12*n)+n*7.); float far=1.-exp(-length(vP-uEye)*.018); emit=mix(vec3(.0,.10,.11),vec3(.25,1.,.92)*3.4,st*pow(r,3.)); emit=mix(emit,vec3(1.,.72,.30)*5.,far*far); emit*=.25+.75*uIn;` }));
  const look: Look = { bg0: '#0FA3A0', bg1: '#02222A', bgAt: [0.5, 0.52], bgR: 0.62, envLo: '#01161B', envHi: '#0E7F80', boxes: [{ dir: [-0.6, 0.7, 0.2], size: [0.14, 1.6], col: '#E9FFFB', k: 3.4 }, { dir: [0.9, 0.1, 0.2], size: [0.1, 1.4], col: '#8FF0E2', k: 2 }, { dir: [0.1, -1, 0.1], size: [0.3, 1.2], col: '#0FA3A0', k: 0.8 }], key: [-0.4, 0.85, -0.2], keyCol: '#DFFFF9', keyK: 0.8, keySoft: 0.1, dome: '#5FD8CC', domeK: 0.2, fog: 0.0095, expo: 1, bloom: 0.16, sh: { c: [0, 0, 0], r: 26 } };
  return { scene: s, shot: (f: number): Shot => {
    const u = f - T.fibre, z = -46 + u * 3.3 + 0.022 * Math.max(0, u - 40) ** 2, enter = whip(seg(f, T.hall - 34, T.hall - 12), 2.2), a = mix(2.3, 0.75, smooth(seg(f, T.fibre - 6, T.hall - 34))) , off = mix(mix(10, 4.4, whip(seg(f, T.fibre - 14, T.fibre + 26), 1.7)), 0, enter); tm.value = f; inn.value = smooth(seg(f, T.hall - 24, T.hall - 12));
    zq.value = z + mix(17, 60, smooth(seg(f, T.hall - 44, T.hall - 20))); const zt = z + 22, p = v3(cx(0, z) + Math.cos(a) * off, cy(0, z) + Math.sin(a) * off, z), t = v3(cx(0, zt) + Math.cos(a) * off * 0.18, cy(0, zt) + Math.sin(a) * off * 0.18, zt); return { scene: s, look: { ...look, sh: { c: [p.x, p.y, z + 20], r: 26 } }, cam: { p, t, fov: mix(52, 74, enter), ap: 0.045 * (1 - enter), focus: 17, near: 0.08, far: 700, roll: 0.2 - 0.5 * seg(f, T.fibre, T.hall) } };
  } };
}; void cl;
