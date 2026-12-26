// A phone among blocks. Pull back and the blocks are a city: the same object at two scales.
import * as THREE from 'three';
import { Block, Boxes, Cam, canvasTex, cl, H, lin3, Look, mix, outQ, rnd, seg, Shot, smooth, solid, v3, W, whip, write } from './gl';
import { T, track } from './time';

export const PW = 7.2, PL = 15.2;
export const roundRect = (w: number, h: number, r: number) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false); return s; };
const SW = 1296, SH = 2736; // screen texture
const caret = { value: 1 }, rip = { value: -1 }, tex = { value: null as THREE.Texture | null }, tex2 = { value: null as THREE.Texture | null }, swapU = { value: 0 }, power = { value: 1 };
export const ANSWER = ['احسبها', 'الأول،', 'والقرار', 'ليك.'];
const askScreen = () => canvasTex(SW, SH, (c) => {
  const g = c.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, '#1B0D0B'); g.addColorStop(1, '#0C0606'); c.fillStyle = g; c.fillRect(0, 0, SW, SH);
  write(c, 'أسيب', SW - 130, 900, 350, '#FFFFFF', 'right'); write(c, 'شغلي؟', SW - 130, 1310, 350, '#FFFFFF', 'right');
  c.fillStyle = '#FF6B4A'; c.beginPath(); c.arc(SW / 2, 2130, 215, 0, 7); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 40; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(SW / 2, 2222); c.lineTo(SW / 2, 2040); c.moveTo(SW / 2 - 82, 2120); c.lineTo(SW / 2, 2036); c.lineTo(SW / 2 + 82, 2120); c.stroke();
});
export const chatScreen = (n: number, hot = 0) => (c: CanvasRenderingContext2D) => {
  const g = c.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, '#1B0D0B'); g.addColorStop(1, '#0C0606'); c.fillStyle = g; c.fillRect(0, 0, SW, SH);
  c.globalAlpha = 0.5; write(c, 'أسيب شغلي؟', SW - 120, 660, 128, '#FFFFFF', 'right'); c.globalAlpha = 1; c.fillStyle = '#FF6B4A'; c.fillRect(SW - 300, 742, 180, 10);
  const L: [string, number][] = [['احسبها', 1090], ['الأول،', 1450], ['والقرار', 1810], ['ليك.', 2170]]; L.forEach(([w, y], i) => { if (i < n) write(c, w, SW - 110, y, 330, i === n - 1 && hot > 0 ? '#FF8A6B' : '#FFFFFF', 'right'); });
};
export const riverX = (z: number) => 230 + 110 * Math.sin(z / 330 + 0.6) + 34 * Math.sin(z / 120);

const RIP = `uniform sampler2D uTex,uTex2; uniform float uRipple,uSwap,uCaret,uPower;`;
const screenSkin = `vec2 q=vec2(vL.x/${(PW - 0.36).toFixed(3)}+.5,vL.y/${(PL - 0.36).toFixed(3)}+.5); vec3 a=texture2D(uTex,q).rgb; vec3 b=texture2D(uTex2,q).rgb; vec3 s=mix(a,b,uSwap);
  vec2 bp=vec2((q.x-.5)*${(PW / PL).toFixed(4)},q.y-.2215); float d=length(bp); if(uRipple>=0.){ float R=uRipple*1.25; float w=exp(-pow((d-R)*16.,2.))*(1.-uRipple*.6); s=mix(s,s*vec3(.12),smoothstep(R,R-.12,d)); s+=vec3(1.,.42,.26)*w*5.+vec3(1.)*exp(-pow((d-R)*46.,2.))*6.*(1.-uRipple); }
  float cx=step(abs(q.x-.05),.005)*step(abs(q.y-.548),.043); s+=vec3(1.,.42,.29)*cx*uCaret*1.6; base=vec3(.004); rough=.06; emit=s*1.15*uPower;`;
export const phoneModel = () => {
  const g = new THREE.Group(), geo = new THREE.ExtrudeGeometry(roundRect(PW - 0.16, PL - 0.16, 1.12), { depth: 0.62, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 4, curveSegments: 20 }); geo.translate(0, 0, -0.7);
  g.add(solid(geo, { col: '#B9A79E', rough: 0.24, metal: 1 })); const glass = new THREE.ShapeGeometry(roundRect(PW - 0.12, PL - 0.12, 1.12), 24); glass.translate(0, 0, 0.011); g.add(solid(glass, { col: '#050303', rough: 0.05, shadow: false }));
  const s = new THREE.ShapeGeometry(roundRect(PW - 0.36, PL - 0.36, 1.0), 24); s.translate(0, 0, 0.018); g.add(solid(s, { col: '#050303', rough: 0.06, shadow: false, defs: RIP, skin: screenSkin, uni: { uTex: tex, uTex2: tex2, uRipple: rip, uSwap: swapU, uCaret: caret, uPower: power } }));
  for (const [y, l] of [[3.6, 1.1], [1.9, 1.1]]) { const b = new THREE.BoxGeometry(0.08, l, 0.24); b.translate(PW / 2 + 0.03, y, -0.38); g.add(solid(b, { col: '#B9A79E', rough: 0.3, metal: 1 })); }
  return g;
};
export const WINDOWS = `if(abs(vNL.y)<.5&&vS.y>3.){ vec2 w=vec2(abs(vNL.x)>.5?vL.z:vL.x,vL.y+vS.y*.5); vec2 cs=vec2(2.3,3.1),id=floor(w/cs),fq=fract(w/cs); float on=step(.74,h21(id+vId*.731+floor(vNL.xz*2.)*7.)); float m=step(.24,fq.x)*step(fq.x,.76)*step(.22,fq.y)*step(fq.y,.74); float edge=step(.7,w.y); base*=mix(1.,.55,m*edge); rough=mix(rough,.12,m*edge); emit+=uWinC*on*m*edge*uWin*(.35+.65*h21(id*1.7+vId)); } else if(vNL.y>.9&&vS.y>3.){ vec2 e=vS.xz*.5-abs(vL.xz); float b=min(e.x,e.y); base*=mix(1.,.72,step(.55,b)); }`;

export const buildCity = () => {
  tex.value = askScreen(); tex2.value = canvasTex(SW, SH, chatScreen(0)); const scene = new THREE.Scene(), near: Block[] = [], far: Block[] = []; const pal = ['#E0694A', '#E97F5F', '#D05A3D', '#EF9474', '#C24F35'].map(lin3), px = 10.4, pz = 18.6;
  for (let i = -92; i <= 92; i++) for (let j = -66; j <= 66; j++) {
    if (!i && !j) continue; const ax = i * px + Math.floor((i + 400) / 4) * 5 - 500, az = j * pz + Math.floor((j + 400) / 3) * 7 - 931, x0 = i * px + Math.sign(i) * Math.floor(Math.abs(i) / 4) * 6, z0 = j * pz + Math.sign(j) * Math.floor(Math.abs(j) / 3) * 9; void ax; void az; const d = Math.hypot(x0, z0); if (d > 1050) continue; const rv = Math.abs(x0 - riverX(z0)); if (rv < 46 || (rnd(i, j) < 0.045 && d > 60)) continue;
    const grow = smooth(seg(d, 26, 190)), hill = 0.55 + 0.45 * Math.sin(x0 / 170 + 1) * Math.cos(z0 / 210), base = mix(0.7, 7 + 30 * hill * rnd(i, j + 9) ** 1.6 + (rnd(i + 3, j) > 0.94 ? 40 * hill + 14 : 0), grow) * (1 - 0.6 * smooth(seg(d, 600, 1050)));
    const split = d > 34 && rnd(i, j + 31) > 0.45 ? 2 : 1; for (let k = 0; k < split; k++) { const w = PW * (d < 34 ? 1 : 0.86 + rnd(i, j + k * 5) * 0.3), l = (PL * (d < 34 ? 1 : 0.84 + rnd(j, i + k) * 0.24)) / split - (split > 1 ? 0.8 : 0), h = Math.max(0.5, base * (split > 1 ? 0.55 + rnd(i * 3 + k, j) * 0.8 : 1)); const bl: Block = { p: [x0, h / 2, z0 + (split > 1 ? (k - 0.5) * (PL / 2 + 0.4) : 0)], s: [w, h, l], c: pal[Math.floor(rnd(i * 5 + k, j * 3) * 5)], rough: 0.42 + rnd(i, j + 77) * 0.3, r: d < 34 ? 0.34 : 0.18 }; (d < 150 ? near : far).push(bl); if (h > 26 && rnd(i, j + 5) > 0.4) (d < 150 ? near : far).push({ p: [x0, h + 2.4, bl.p[2]], s: [w * 0.5, 4.8, l * 0.5], c: bl.c, rough: 0.5, r: 0.1 }); }
  }
  const win = { value: 0 }, winC = { value: lin3('#FFD9A0').multiplyScalar(3.2) }, o = { defs: 'uniform float uWin; uniform vec3 uWinC;', skin: WINDOWS, uni: { uWin: win, uWinC: winC } }; const A = new Boxes(near, o), B = new Boxes(far, { ...o, round: false }); scene.add(A.mesh, B.mesh);
  const gr = new THREE.PlaneGeometry(6000, 6000); gr.rotateX(-Math.PI / 2); const ground = solid(gr, { col: '#CC5638', rough: 0.55, skin: `float rx=230.+110.*sin(vP.z/330.+.6)+34.*sin(vP.z/120.); float w=smoothstep(43.,41.,abs(vP.x-rx)); base=mix(base,vec3(.09,.012,.006),w); rough=mix(rough,.07,w); N=normalize(N+w*vec3(sin(vP.x*.7+vP.z*.3+uT*2.),0.,cos(vP.z*.8-vP.x*.2+uT*1.6))*.03);` }); scene.add(ground);
  const phone = phoneModel(); phone.rotation.x = -Math.PI / 2; phone.position.y = 0.72; scene.add(phone);
  const mote = solid(new THREE.SphereGeometry(1, 24, 16), { col: '#FFFFFF', raw: true, shadow: false, skin: 'emit=vec3(1.,.93,.86)*16.;' }); scene.add(mote);
  const mac: Look = { bg0: '#E8694A', bg1: '#7A2412', bgAt: [0.5, 0.62], bgR: 0.8, envLo: '#2A0603', envHi: '#C4492B', boxes: [{ dir: [-0.62, 0.8, -0.5], size: [0.1, 1.1], col: '#FFF3E8', k: 2.6 }, { dir: [0.9, 0.5, 0.2], size: [0.12, 0.8], col: '#FFC9A6', k: 2.4 }], key: [-0.8, 0.62, -0.5], keyCol: '#FFF3E8', keyK: 1.75, keySoft: 0.1, dome: '#FFD9CB', domeK: 0.24, fog: 0.00001, expo: 0.92, bloom: 0.1, sh: { c: [0, 0, 0], r: 26 } };
  const town: Look = { ...mac, bg0: '#FFC596', bg1: '#B24A2E', bgAt: [0.72, 0.98], bgR: 0.95, envLo: '#3A0C04', envHi: '#E8803F', key: [-0.9, 0.42, -0.5], keyCol: '#FFE6C6', keyK: 2.6, keySoft: 0.04, dome: '#FFC9B4', domeK: 0.26, fog: 0.00115 };
  const alt = (f: number) => Math.exp(track(f, [[0, Math.log(19.6)], [T.press - 6, Math.log(18.4)], [T.lift, Math.log(17.8)], [T.lift + 26, Math.log(64), 2], [T.lift + 40, Math.log(78)], [T.lift + 66, Math.log(420), 2], [T.lift + 80, Math.log(520)], [T.globe - 2, Math.log(9000), 1.9]]));
  // the way home: down out of the sky onto the phone, where the answer is being written
  const screens = [0, 1, 2, 3, 4].map((n) => canvasTex(SW, SH, chatScreen(n, 1))); const wordAt = [T.home, T.w2, T.w3, T.w4];
  const homeShot = (f: number): Shot => {
    const h = Math.exp(track(f, [[T.home - 22, Math.log(9000)], [T.home + 3, Math.log(23), 1.7], [T.w4 + 16, Math.log(21)], [T.off, Math.log(20)], [T.line1 - 4, Math.log(30), 2]])), g = smooth(seg(Math.log(h), Math.log(24), Math.log(300))), up = smooth(seg(Math.log(h), Math.log(620), Math.log(3000))), tilt = mix(mix(0.3, 0.8, g), 0.02, up), yaw = mix(-0.16 + (f - T.home) * 0.0021, -0.7, g), dir = v3(Math.sin(yaw) * Math.sin(tilt), Math.cos(tilt), Math.cos(yaw) * Math.sin(tilt)), t = v3(0, 0.6, mix(-2.1, 0, g)); mote.visible = false; caret.value = 0; rip.value = -1; swapU.value = 1;
    const n = wordAt.filter((w) => f >= w).length; tex2.value = screens[n]; const last = wordAt[Math.max(0, n - 1)]; power.value = (1 + 0.7 * Math.exp(-Math.max(0, f - last) * 0.28)) * (1 - smooth(seg(f, T.off, T.off + 8))); win.value = smooth(seg(Math.log(h), Math.log(50), Math.log(160))); const k = smooth(seg(Math.log(h), Math.log(24), Math.log(150))), L = lerpLook(mac, town, k); L.sh = { c: [0, 0, 0], r: cl(h * 1.55, 24, 1100) }; L.fog = mix(0.00001, 0.4 / h, k) * (1 - 0.75 * up);
    return { scene, cam: { t, p: t.clone().addScaledVector(dir, h), fov: 40, ap: h * mix(0.009, 0.004, g), focus: h * 0.985, near: h * 0.03, far: h * 12 + 3000, roll: 0.05 * (1 - g) }, look: L };
  };
  return { scene, homeShot, shot: (f: number): Shot => {
    const h = alt(f), g = smooth(seg(Math.log(h), Math.log(20), Math.log(120))), up = smooth(seg(Math.log(h), Math.log(620), Math.log(3000))), tilt = mix(mix(0.36, 0.86, g), 0.02, up), yaw = mix(0.1, 0.62, g) + (f - T.lift) * 0.0022, dir = v3(Math.sin(yaw) * Math.sin(tilt), Math.cos(tilt), Math.cos(yaw) * Math.sin(tilt)), t = v3(0, 0.6, mix(0.25, 0, g)); const cam: Cam = { t, p: t.clone().addScaledVector(dir, h), fov: 40, ap: h * mix(0.011, 0.004, g), focus: h * 0.985, near: h * 0.03, far: h * 12 + 3000, roll: -0.05 + 0.05 * g };
    caret.value = f < T.press && Math.floor(f / 9) % 2 === 0 ? 1 : 0; mote.visible = true; rip.value = f < T.press ? -1 : cl((f - T.press) / 26); swapU.value = 0; power.value = 1 - 0.7 * seg(f, T.press + 14, T.press + 30); win.value = smooth(seg(Math.log(h), Math.log(50), Math.log(160))); shUt(f);
    const rise = outQ(seg(f, T.press + 1, T.press + 20), 2), D = h * mix(0.995, 0.62, rise), off = v3(0, 0, 4.1 * (1 - rise)); mote.position.copy(cam.p).addScaledVector(dir, -D).add(off); const s = h * 0.0052 * smooth(seg(f, T.press, T.press + 5)); mote.scale.setScalar(Math.max(1e-4, s)); mote.visible = f > T.press;
    const k = smooth(seg(Math.log(h), Math.log(24), Math.log(150))); const L = lerpLook(mac, town, k); L.sh = { c: [0, 0, 0], r: mix(22, 1000, smooth(seg(Math.log(h), Math.log(20), Math.log(900)))) * 1 }; L.sh.r = cl(h * 1.55, 24, 1100); L.fog = mix(0.00001, 0.46 / h, k) * (1 - 0.75 * up); return { scene, cam, look: L };
  } };
};
let _t: ((f: number) => void) | null = null; export const onTime = (fn: (f: number) => void) => { _t = fn; }; const shUt = (f: number) => _t?.(f);
const lerpHex = (a: string, b: string, t: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
export const lerpLook = (a: Look, b: Look, t: number): Look => ({ ...a, bg0: lerpHex(a.bg0, b.bg0, t), bg1: lerpHex(a.bg1, b.bg1, t), bgAt: [mix(a.bgAt[0], b.bgAt[0], t), mix(a.bgAt[1], b.bgAt[1], t)], bgR: mix(a.bgR, b.bgR, t), envLo: lerpHex(a.envLo, b.envLo, t), envHi: lerpHex(a.envHi, b.envHi, t), key: [0, 1, 2].map((i) => mix(a.key[i], b.key[i], t)) as [number, number, number], keyCol: lerpHex(a.keyCol, b.keyCol, t), keyK: mix(a.keyK, b.keyK, t), keySoft: mix(a.keySoft, b.keySoft, t), dome: lerpHex(a.dome, b.dome, t), domeK: mix(a.domeK, b.domeK, t), fog: mix(a.fog, b.fog, t), expo: mix(a.expo, b.expo, t), bloom: mix(a.bloom, b.bloom, t) });
void H; void W; void whip;
